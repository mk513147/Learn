import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.PrintStream;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.net.URL;
import java.net.URLClassLoader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Stream;
import javax.tools.Diagnostic;
import javax.tools.DiagnosticCollector;
import javax.tools.JavaCompiler;
import javax.tools.JavaFileObject;
import javax.tools.StandardJavaFileManager;
import javax.tools.ToolProvider;

/**
 * Compiles and runs one Java exercise with the learner's own JDK.
 *
 * Started as `java Harness.java <mainClass or -> <timeoutMs>` in a temporary
 * folder that the app has filled:
 *   src/...        the learner's files (and read-only helper files)
 *   checks/N.txt   one Java expression per check, or a { block } that returns a boolean
 *   input.txt      what the program reads from the keyboard
 * It writes one JSON object to result.json and always stops itself: a watchdog
 * ends the whole program after timeoutMs, even if the app has been closed.
 */
public class Harness {
    static final int MAX_OUTPUT = 64 * 1024;
    static final Path OUT = Path.of("out");
    static final Path CHECK_SRC = Path.of("check-src");

    // Everything the result file needs. Guarded by the class lock.
    static final List<String> compileErrors = new ArrayList<>();
    static final List<String> checkResults = new ArrayList<>();
    static String mainOutput = "";
    static String mainError = "null";
    static String phase = "compile";
    static boolean written = false;
    static final long started = System.nanoTime();

    public static void main(String[] args) throws Exception {
        String mainClass = args[0];
        long timeoutMs = Long.parseLong(args[1]);
        System.setIn(Keyboard.INSTANCE);
        PrintStream screen = new PrintStream(Screen.INSTANCE, true, StandardCharsets.UTF_8);
        System.setOut(screen);
        System.setErr(screen);
        // The learner's program may call System.exit: still report what happened so far.
        Runtime.getRuntime().addShutdownHook(new Thread(() -> finish("exit")));

        JavaCompiler compiler = ToolProvider.getSystemJavaCompiler();
        Files.createDirectories(OUT);
        List<Path> sources = javaFiles(Path.of("src"));
        List<Diagnostic<? extends JavaFileObject>> errors = compile(compiler, sources);
        if (!errors.isEmpty()) {
            synchronized (Harness.class) {
                for (var d : errors.subList(0, Math.min(errors.size(), 10))) compileErrors.add(diagnostic(d));
            }
            end("compile");
        }

        Thread watchdog = new Thread(() -> {
            try { Thread.sleep(timeoutMs); } catch (InterruptedException e) { return; }
            end("timeout");
        });
        watchdog.setDaemon(true);
        watchdog.setPriority(Thread.MAX_PRIORITY);
        phase = "run";
        watchdog.start();

        if (!mainClass.equals("-")) {
            Keyboard.INSTANCE.load(Files.readString(Path.of("input.txt")));
            Screen.INSTANCE.clear();
            try (URLClassLoader loader = loader()) {
                Throwable failure = runMain(loader, mainClass);
                waitForThreads();
                synchronized (Harness.class) {
                    mainOutput = Screen.INSTANCE.text();
                    if (failure != null) mainError = error(failure);
                }
            }
        }
        phase = "checks";
        runChecks(compiler);
        end("done");
    }

    /* ---------------- compiling ---------------- */

    static List<Path> javaFiles(Path root) throws Exception {
        try (Stream<Path> s = Files.walk(root)) {
            return s.filter(p -> p.toString().endsWith(".java")).sorted().toList();
        }
    }

    static List<Diagnostic<? extends JavaFileObject>> compile(JavaCompiler compiler, List<Path> files) throws Exception {
        DiagnosticCollector<JavaFileObject> found = new DiagnosticCollector<>();
        try (StandardJavaFileManager fm = compiler.getStandardFileManager(found, Locale.ENGLISH, StandardCharsets.UTF_8)) {
            boolean ok = compiler.getTask(null, fm, found,
                    List.of("-d", OUT.toString(), "-cp", OUT.toString(), "-proc:none", "-g", "-Xlint:none"),
                    null, fm.getJavaFileObjectsFromPaths(files)).call();
            if (ok) return List.of();
            return found.getDiagnostics().stream().filter(d -> d.getKind() == Diagnostic.Kind.ERROR).toList();
        }
    }

    static String fileOf(Diagnostic<? extends JavaFileObject> d) {
        if (d.getSource() == null) return "";
        String name = d.getSource().getName().replace('\\', '/');
        int at = name.indexOf("src/");
        return at < 0 ? name : name.substring(at + 4);
    }

    static String diagnostic(Diagnostic<? extends JavaFileObject> d) {
        return "{\"file\":" + json(fileOf(d)) + ",\"line\":" + d.getLineNumber() + ",\"column\":" + d.getColumnNumber()
                + ",\"message\":" + json(d.getMessage(Locale.ENGLISH)) + "}";
    }

    /* ---------------- running ---------------- */

    static URLClassLoader loader() throws Exception {
        return new URLClassLoader(new URL[] { OUT.toUri().toURL() }, ClassLoader.getPlatformClassLoader());
    }

    /** Runs a program's main method in any form Java allows. Gives back the exception that stopped it, or null. */
    static Throwable runMain(ClassLoader loader, String name) {
        try {
            Class<?> c = Class.forName(name, true, loader);
            Method m;
            boolean withArgs = true;
            try {
                m = c.getDeclaredMethod("main", String[].class);
            } catch (NoSuchMethodException e) {
                withArgs = false;
                try {
                    m = c.getDeclaredMethod("main");
                } catch (NoSuchMethodException none) {
                    return new NoSuchMethodException("The class " + name + " has no main method, so Java does not know where to start.");
                }
            }
            m.setAccessible(true);
            Object self = null;
            if (!Modifier.isStatic(m.getModifiers())) {
                var constructor = c.getDeclaredConstructor();
                constructor.setAccessible(true);
                self = constructor.newInstance();
            }
            if (withArgs) m.invoke(self, (Object) new String[0]); else m.invoke(self);
            return null;
        } catch (InvocationTargetException e) {
            return e.getCause();
        } catch (ExceptionInInitializerError e) {
            return e.getCause() == null ? e : e.getCause();
        } catch (Throwable e) {
            return e;
        }
    }

    /** Java waits for a program's own threads before it ends, so do the same. */
    static void waitForThreads() throws InterruptedException {
        Thread[] all = new Thread[64];
        int n = Thread.currentThread().getThreadGroup().enumerate(all);
        for (int i = 0; i < n; i++) if (all[i] != Thread.currentThread() && !all[i].isDaemon()) all[i].join();
    }

    static boolean ours(StackTraceElement f) {
        String c = f.getClassName();
        return c.startsWith("Harness") || c.startsWith("Check") || c.startsWith("jdk.internal.reflect") || c.startsWith("java.lang.reflect")
                || c.startsWith("com.sun.tools.javac.launcher");
    }

    /** The message Java itself would print, without the lines that belong to this harness. */
    static String trace(Throwable t) {
        StringBuilder sb = new StringBuilder();
        Set<Throwable> seen = new HashSet<>();
        for (Throwable e = t; e != null && seen.add(e); e = e.getCause()) {
            if (e != t) sb.append("\nCaused by: ");
            sb.append(e);
            int shown = 0;
            for (StackTraceElement f : e.getStackTrace()) {
                if (ours(f)) continue;
                if (shown++ == 12) { sb.append("\n\t... more lines like these"); break; }
                sb.append("\n\tat ").append(f);
            }
        }
        return sb.toString();
    }

    static String error(Throwable t) {
        String file = "";
        int line = 0;
        for (StackTraceElement f : t.getStackTrace()) {
            if (ours(f) || f.getFileName() == null || !Files.exists(sourceOf(f))) continue;
            file = sourceOf(f).toString().replace('\\', '/').substring(4);
            line = f.getLineNumber();
            break;
        }
        return "{\"name\":" + json(t.getClass().getName()) + ",\"message\":" + json(t.getMessage()) + ",\"file\":" + json(file)
                + ",\"line\":" + line + ",\"trace\":" + json("Exception in thread \"main\" " + trace(t)) + "}";
    }

    static Path sourceOf(StackTraceElement f) {
        String c = f.getClassName();
        int dot = c.lastIndexOf('.');
        return Path.of("src", (dot < 0 ? "" : c.substring(0, dot).replace('.', '/') + "/") + f.getFileName());
    }

    /* ---------------- checks ---------------- */

    static void runChecks(JavaCompiler compiler) throws Exception {
        Files.createDirectories(CHECK_SRC);
        Path helper = CHECK_SRC.resolve("Check.java");
        Files.writeString(helper, CHECK_HELPER);
        List<Path> files = new ArrayList<>(List.of(helper));
        int count = 0;
        for (; Files.exists(Path.of("checks", count + ".txt")); count++) {
            String body = Files.readString(Path.of("checks", count + ".txt")).strip();
            if (!body.startsWith("{")) body = "{ return (" + body + "); }";
            Path f = CHECK_SRC.resolve("Check__" + count + ".java");
            Files.writeString(f, "import java.util.*; import java.util.function.*; import java.util.stream.*;\n"
                    + "public class Check__" + count + " { public static boolean test() throws Throwable " + body + " }\n");
            files.add(f);
        }
        // A check that does not fit the learner's code must fail alone, not stop the others.
        String[] broken = new String[count];
        while (count > 0) {
            var errors = compile(compiler, files);
            if (errors.isEmpty()) break;
            int before = files.size();
            for (var d : errors) {
                String name = fileOf(d).replaceAll(".*Check__(\\d+)\\.java", "$1");
                if (!name.matches("\\d+")) continue;
                int i = Integer.parseInt(name);
                if (broken[i] == null) broken[i] = d.getMessage(Locale.ENGLISH).strip().replaceAll("\\s+", " ");
                files.remove(CHECK_SRC.resolve("Check__" + i + ".java"));
            }
            if (files.size() == before) throw new IllegalStateException(errors.get(0).toString());
        }
        for (int i = 0; i < count; i++) {
            boolean ok = false;
            String message = null;
            if (broken[i] != null) {
                message = "This check could not use your code: " + broken[i];
            } else {
                Screen.INSTANCE.clear();
                Keyboard.INSTANCE.load("");
                try (URLClassLoader loader = loader()) {
                    try {
                        ok = (Boolean) Class.forName("Check__" + i, true, loader).getMethod("test").invoke(null);
                    } catch (InvocationTargetException e) {
                        message = "Your code stopped with " + firstLines(trace(e.getCause()), 3);
                    } catch (Throwable e) {
                        message = "Your code stopped with " + firstLines(trace(e), 3);
                    }
                    if (!ok && message == null) message = (String) Class.forName("Check", true, loader).getMethod("note").invoke(null);
                }
            }
            synchronized (Harness.class) {
                checkResults.add("{\"passed\":" + ok + ",\"message\":" + json(ok ? null : message) + "}");
            }
        }
    }

    static String firstLines(String s, int n) {
        return String.join("\n", s.lines().limit(n).toList());
    }

    /** What the checks can call. Loaded together with the learner's classes, so every check starts fresh. */
    static final String CHECK_HELPER = """
            import java.lang.reflect.Method;
            import java.math.BigDecimal;
            import java.nio.file.*;
            import java.util.*;

            public class Check {
                public interface Action { void run() throws Throwable; }
                private static String note;
                public static String note() { return note; }

                /** Compares, and explains the difference to the learner. */
                public static boolean same(Object expected, Object actual) {
                    boolean ok = expected instanceof Number a && actual instanceof Number b ? sameNumber(a, b)
                            : Objects.deepEquals(expected, actual);
                    if (!ok && note == null) note = "Expected " + show(expected) + " but got " + show(actual) + ".";
                    return ok;
                }
                private static boolean sameNumber(Number a, Number b) {
                    double x = a.doubleValue(), y = b.doubleValue();
                    if (Double.isNaN(x) || Double.isInfinite(x) || Double.isNaN(y) || Double.isInfinite(y)) return Double.compare(x, y) == 0;
                    if (a instanceof Double || a instanceof Float || b instanceof Double || b instanceof Float) return Math.abs(x - y) < 1e-6;
                    return new BigDecimal(a.toString()).compareTo(new BigDecimal(b.toString())) == 0;
                }
                private static String show(Object o) {
                    if (o instanceof String s) return "\\"" + s + "\\"";
                    if (o instanceof Object[] a) return Arrays.deepToString(a);
                    if (o instanceof int[] a) return Arrays.toString(a);
                    if (o instanceof double[] a) return Arrays.toString(a);
                    return String.valueOf(o);
                }

                /** Runs a whole program with this keyboard input. Gives back what it printed, without spaces at line ends. */
                public static String run(String mainClass, String... inputLines) throws Throwable {
                    ClassLoader platform = ClassLoader.getSystemClassLoader();
                    Method m = Class.forName("Harness", true, HARNESS()).getDeclaredMethod("runForCheck", ClassLoader.class, String.class, String.class);
                    m.setAccessible(true);
                    try {
                        return (String) m.invoke(null, Check.class.getClassLoader(), mainClass, String.join("\\n", inputLines) + (inputLines.length > 0 ? "\\n" : ""));
                    } catch (java.lang.reflect.InvocationTargetException e) { throw e.getCause(); }
                }
                private static ClassLoader HARNESS() { return Thread.currentThread().getContextClassLoader(); }

                /** What a piece of code prints. */
                public static String prints(Action a) throws Throwable {
                    Object screen = Class.forName("Harness$Screen", true, HARNESS()).getEnumConstants()[0];
                    Method clear = screen.getClass().getDeclaredMethod("clear"); clear.setAccessible(true);
                    Method text = screen.getClass().getDeclaredMethod("text"); text.setAccessible(true);
                    clear.invoke(screen);
                    a.run();
                    return tidy((String) text.invoke(screen));
                }
                public static String tidy(String s) { return String.join("\\n", s.lines().map(String::stripTrailing).toList()).strip(); }

                /** Does this code stop with this kind of exception? */
                public static boolean throwsA(Class<? extends Throwable> type, Action a) {
                    try { a.run(); } catch (Throwable t) {
                        if (type.isInstance(t)) return true;
                        note = "Expected " + type.getSimpleName() + " but got " + t + ".";
                        return false;
                    }
                    note = "Expected " + type.getSimpleName() + ", but nothing was thrown.";
                    return false;
                }

                /** A file of the learner's code, without comments. */
                public static String source(String file) throws Exception {
                    return Files.readString(Path.of("src", file)).replaceAll("(?s)/\\\\*.*?\\\\*/", "").replaceAll("(?m)//[^\\\\n]*", "");
                }
            }
            """;

    static String runForCheck(ClassLoader loader, String mainClass, String input) throws Throwable {
        Keyboard.INSTANCE.load(input);
        Screen.INSTANCE.clear();
        Throwable failure = runMain(loader, mainClass);
        waitForThreads();
        if (failure != null) throw failure;
        return String.join("\n", Screen.INSTANCE.text().lines().map(String::stripTrailing).toList()).strip();
    }

    /* ---------------- reporting ---------------- */

    static void end(String status) {
        finish(status);
        Runtime.getRuntime().halt(0);
    }

    static synchronized void finish(String status) {
        if (written) return;
        written = true;
        if (phase.equals("run")) mainOutput = Screen.INSTANCE.text();
        String result = "{\"status\":" + json(status) + ",\"phase\":" + json(phase) + ",\"java\":" + json(System.getProperty("java.version"))
                + ",\"compileErrors\":[" + String.join(",", compileErrors) + "],\"output\":" + json(mainOutput) + ",\"error\":" + mainError
                + ",\"checks\":[" + String.join(",", checkResults) + "],\"ms\":" + (System.nanoTime() - started) / 1_000_000 + "}";
        try {
            Files.writeString(Path.of("result.json"), result);
        } catch (Exception e) {
            // Without a result file the app reports that Java stopped unexpectedly.
        }
    }

    static String json(String s) {
        if (s == null) return "null";
        StringBuilder sb = new StringBuilder("\"");
        for (char c : s.toCharArray()) {
            switch (c) {
                case '"' -> sb.append("\\\"");
                case '\\' -> sb.append("\\\\");
                case '\n' -> sb.append("\\n");
                case '\r' -> { }
                case '\t' -> sb.append("\\t");
                default -> { if (c < 0x20 || Character.isSurrogate(c)) sb.append(String.format("\\u%04x", (int) c)); else sb.append(c); }
            }
        }
        return sb.append('"').toString();
    }

    /** Collects what a program prints, up to a limit, so an endless print loop cannot fill the memory. */
    enum Screen {
        INSTANCE_HOLDER;
        static final Buffer INSTANCE = new Buffer();
        void clear() { INSTANCE.clear(); }
        String text() { return INSTANCE.text(); }

        static final class Buffer extends OutputStream {
            private final ByteArrayOutputStream bytes = new ByteArrayOutputStream();
            private boolean cut;
            @Override public synchronized void write(int b) { if (bytes.size() < MAX_OUTPUT) bytes.write(b); else cut = true; }
            @Override public synchronized void write(byte[] b, int off, int len) {
                int room = Math.min(len, MAX_OUTPUT - bytes.size());
                if (room > 0) bytes.write(b, off, room);
                if (room < len) cut = true;
            }
            synchronized void clear() { bytes.reset(); cut = false; }
            synchronized String text() { return bytes.toString(StandardCharsets.UTF_8) + (cut ? "\n... (too much output: the rest is not shown)" : ""); }
        }
    }

    /** Gives a program its keyboard input one line at a time, as a person would type it. */
    static final class Keyboard extends InputStream {
        static final Keyboard INSTANCE = new Keyboard();
        private byte[] data = new byte[0];
        private int at = 0;
        synchronized void load(String text) { data = text.getBytes(StandardCharsets.UTF_8); at = 0; }
        @Override public synchronized int read() { return at < data.length ? data[at++] & 0xff : -1; }
        @Override public synchronized int read(byte[] b, int off, int len) {
            if (len == 0) return 0;
            if (at >= data.length) return -1;
            int n = 0;
            while (n < len && at < data.length) {
                byte c = data[at++];
                b[off + n++] = c;
                if (c == '\n') break;
            }
            return n;
        }
        // Readers must not look ahead: input kept back by one run would leak into the next.
        @Override public int available() { return 0; }
    }
}
