import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.FileVisitResult;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.SimpleFileVisitor;
import java.nio.file.StandardCopyOption;
import java.nio.file.attribute.BasicFileAttributes;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.HexFormat;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Stream;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import javax.xml.parsers.DocumentBuilderFactory;
import org.w3c.dom.Element;
import org.w3c.dom.Node;
import org.w3c.dom.NodeList;

/**
 * "Check my project": copies a learner's Maven project, adds the checks of a lesson and runs them.
 * Started by src-tauri/src/project.rs (and by scripts/project-runner.mjs) in a folder of its own:
 *
 *   job.txt        project=..., cache=..., own=true|false, limit=milliseconds for the tests,
 *                  postgres=... (optional: where the checks keep their database)
 *   checks/        files to add to the copy, such as src/test/java/.../BooksCheck.java
 *   bugs/          optional: files with a mistake in them. The learner's own tests must notice it
 *   progress.txt   written here: what is happening right now
 *   result.json    written here: the outcome
 *
 * The learner's folder is only read. When standard input closes, the app wants to stop (or is
 * gone), so everything that was started is ended.
 */
public class Project {
    static final String MAVEN = "3.10.2";
    static final String MAVEN_SHA512 = "a24007fbf26eb885de8ba07c54fa05bb12e97082d16bfcd37283708b9db60232768435a0165ef0ed7c1309af843c11bf797f9959b9ca0a7343b055a165d8761c";
    static final String MAVEN_URL = "https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/" + MAVEN + "/apache-maven-" + MAVEN + "-bin.zip";
    /** Never copied: results of a build, the history, and what editors and other tools keep. */
    static final Set<String> SKIP = Set.of("target", "build", "out", "bin", "node_modules", "data", ".git", ".mvn", ".idea", ".vscode", ".settings", ".gradle");
    static final int MAX_FILES = 3_000;
    static final long MAX_BYTES = 60_000_000;
    static final long GIVE_UP_MS = 25 * 60_000; // the first check downloads a lot
    static final List<String> FAST = List.of("-XX:TieredStopAtLevel=1", "-XX:+UseSerialGC", "-Dfile.encoding=UTF-8", "-Duser.language=en", "-Duser.country=US");

    static final Path HERE = Path.of("").toAbsolutePath();
    static final Path COPY = HERE.resolve("project");
    static Path cache;
    static Path postgres;
    static volatile Process maven;
    /** Every PostgreSQL that the tests started. It goes on when the tests are ended, so it is ended by itself. */
    static final Set<ProcessHandle> databases = java.util.concurrent.ConcurrentHashMap.newKeySet();

    record CompileError(String file, int line, int column, String message) {}
    record TestResult(String type, String method, String status, String message, String place) {}
    /** One run of Maven. ended: finished, timeout. */
    record Build(String ended, List<String> log, List<TestResult> tests) {}

    static class Problem extends Exception {
        static final long serialVersionUID = 1;
        final String status;
        Problem(String status, String message) { super(message); this.status = status; }
    }

    public static void main(String[] args) throws Exception {
        Thread.ofPlatform().daemon().start(() -> {
            try { while (System.in.read() != -1) { /* nothing is ever sent */ } } catch (IOException e) { /* closed */ }
            endEverything();
            Runtime.getRuntime().halt(3);
        });
        Map<String, String> job = new HashMap<>();
        for (String line : Files.readAllLines(Path.of("job.txt"))) {
            int at = line.indexOf('=');
            if (at > 0) job.put(line.substring(0, at), line.substring(at + 1));
        }
        cache = Path.of(job.get("cache"));
        postgres = job.containsKey("postgres") ? Path.of(job.get("postgres")) : cache.resolve("postgres");
        String result;
        try {
            result = check(Path.of(job.get("project")), job.get("own").equals("true"), Long.parseLong(job.get("limit")));
        } catch (Problem p) {
            result = json(p.status, p.getMessage(), List.of(), List.of(), List.of(), null, List.of());
        } catch (IOException e) {
            result = json("failed", "A file could not be read or written: " + e, List.of(), List.of(), List.of(), null, List.of());
        }
        endEverything();
        Files.writeString(Path.of("result.json.part"), result);
        Files.move(Path.of("result.json.part"), Path.of("result.json"), StandardCopyOption.REPLACE_EXISTING);
        System.exit(0);
    }

    static String check(Path project, boolean own, long limit) throws IOException, Problem {
        progress("copy");
        if (!Files.isRegularFile(project.resolve("pom.xml"))) throw new Problem("no-pom", "There is no pom.xml in this folder.");
        copy(project, own);
        List<String> classes = overlay(Path.of("checks"));
        List<String> run = new ArrayList<>(classes);
        if (own) run.addAll(List.of("*Test", "*Tests"));
        Path home = maven();

        Build first = build(home, run, limit);
        List<CompileError> errors = compileErrors(first.log);
        List<TestResult> tests = first.tests;
        String status = first.ended.equals("timeout") ? "timeout" : !errors.isEmpty() ? "compile" : tests.isEmpty() ? explain(first.log) : "done";
        List<TestResult> withBug = List.of();
        boolean allPassed = status.equals("done") && tests.stream().noneMatch(t -> t.status.equals("failed"));
        if (allPassed && own && Files.isDirectory(Path.of("bugs"))) {
            overlay(Path.of("bugs"));
            delete(COPY.resolve("target"));
            Build second = build(home, List.of("*Test", "*Tests"), limit);
            withBug = second.tests;
            if (withBug.isEmpty()) return json("failed", "The second run, with a mistake put into the code, gave no result.", errors, tests, withBug, null, second.log);
        }
        return json(status, null, errors, tests, withBug, startProblem(first.log), first.log);
    }

    /* ---------------- files ---------------- */

    static void progress(String text) {
        try { Files.writeString(HERE.resolve("progress.txt"), text); } catch (IOException e) { /* only information */ }
    }

    /** Copies the project. Links are not followed, so nothing outside the folder is read. */
    static void copy(Path from, boolean own) throws IOException, Problem {
        long[] seen = new long[2];
        Path tests = from.resolve("src").resolve("test").resolve("java");
        Files.walkFileTree(from, new SimpleFileVisitor<>() {
            @Override public FileVisitResult preVisitDirectory(Path dir, BasicFileAttributes a) {
                boolean skip = !dir.equals(from) && (dir.getParent().equals(from) || dir.getFileName().toString().startsWith(".")) && SKIP.contains(dir.getFileName().toString());
                // Without the learner's own tests, a mistake in one of them cannot get in the way.
                return skip || (!own && dir.equals(tests)) ? FileVisitResult.SKIP_SUBTREE : FileVisitResult.CONTINUE;
            }
            @Override public FileVisitResult visitFile(Path file, BasicFileAttributes a) throws IOException {
                if (!a.isRegularFile()) return FileVisitResult.CONTINUE;
                seen[0]++;
                seen[1] += a.size();
                if (seen[0] > MAX_FILES || seen[1] > MAX_BYTES) return FileVisitResult.TERMINATE;
                Path to = COPY.resolve(from.relativize(file).toString());
                Files.createDirectories(to.getParent());
                Files.copy(file, to);
                return FileVisitResult.CONTINUE;
            }
            @Override public FileVisitResult visitFileFailed(Path file, IOException e) { return FileVisitResult.CONTINUE; }
        });
        if (seen[0] > MAX_FILES || seen[1] > MAX_BYTES) throw new Problem("too-big", "This folder has too many files to be one small project.");
    }

    /** Puts the files of a folder over the copy. Gives back the names of the check classes among them. */
    static List<String> overlay(Path from) throws IOException {
        List<String> classes = new ArrayList<>();
        try (Stream<Path> all = Files.walk(from)) {
            for (Path file : all.filter(Files::isRegularFile).sorted().toList()) {
                Path to = COPY.resolve(from.relativize(file).toString());
                Files.createDirectories(to.getParent());
                Files.copy(file, to, StandardCopyOption.REPLACE_EXISTING);
                String name = file.getFileName().toString();
                if (name.endsWith("Check.java")) classes.add(name.substring(0, name.length() - 5));
            }
        }
        return classes;
    }

    static void delete(Path dir) throws IOException {
        if (!Files.exists(dir)) return;
        try (Stream<Path> all = Files.walk(dir)) {
            for (Path p : all.sorted(Comparator.reverseOrder()).toList()) Files.deleteIfExists(p);
        }
    }

    /* ---------------- Maven ---------------- */

    /** Maven itself, downloaded once and compared with its known fingerprint. */
    static Path maven() throws IOException, Problem {
        Path home = cache.resolve("apache-maven-" + MAVEN);
        if (Files.isRegularFile(home.resolve("bin").resolve("m2.conf"))) return home;
        progress("maven");
        Files.createDirectories(cache);
        byte[] zip;
        try (HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(20)).followRedirects(HttpClient.Redirect.NORMAL).build()) {
            HttpResponse<byte[]> answer = client.send(HttpRequest.newBuilder(URI.create(MAVEN_URL)).timeout(Duration.ofMinutes(10)).build(), HttpResponse.BodyHandlers.ofByteArray());
            if (answer.statusCode() != 200) throw new Problem("offline", "Maven could not be downloaded (answer " + answer.statusCode() + ").");
            zip = answer.body();
        } catch (IOException e) {
            throw new Problem("offline", "Maven could not be downloaded.");
        } catch (InterruptedException e) {
            throw new Problem("failed", "The download was interrupted.");
        }
        try {
            if (!HexFormat.of().formatHex(MessageDigest.getInstance("SHA-512").digest(zip)).equals(MAVEN_SHA512)) throw new Problem("failed", "The downloaded Maven is not the expected file, so it was not used.");
        } catch (java.security.NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
        Path part = cache.resolve("maven-part-" + ProcessHandle.current().pid()).normalize();
        delete(part);
        try (ZipInputStream in = new ZipInputStream(new java.io.ByteArrayInputStream(zip))) {
            for (ZipEntry e; (e = in.getNextEntry()) != null;) {
                Path to = part.resolve(e.getName()).normalize();
                if (!to.startsWith(part)) throw new IOException("Unexpected path in the Maven file: " + e.getName());
                if (e.isDirectory()) Files.createDirectories(to);
                else { Files.createDirectories(to.getParent()); Files.copy(in, to); }
            }
        }
        delete(home);
        Files.move(part.resolve("apache-maven-" + MAVEN), home);
        delete(part);
        return home;
    }

    static final Pattern DOWNLOADED = Pattern.compile("^(\\[INFO] )?(Downloading|Downloaded|Progress)\\b.*");

    static Build build(Path home, List<String> classes, long limit) throws IOException, Problem {
        Path launcher;
        try (Stream<Path> boot = Files.list(home.resolve("boot"))) {
            launcher = boot.filter(p -> p.getFileName().toString().matches("plexus-classworlds-.*\\.jar")).findFirst().orElseThrow(() -> new IOException("Maven is not complete"));
        }
        String m = home.toString();
        List<String> command = new ArrayList<>(List.of(Path.of(System.getProperty("java.home"), "bin", "java").toString()));
        command.addAll(FAST);
        command.addAll(List.of("-Xmx512m", "-Djava.net.useSystemProxies=true", "-cp", launcher.toString(),
            "-Dclassworlds.conf=" + home.resolve("bin").resolve("m2.conf"), "-Dmaven.home=" + m, "-Dmaven.multiModuleProjectDirectory=" + COPY,
            "org.codehaus.plexus.classworlds.launcher.Launcher",
            "-B", "-Dstyle.color=never", "-Dmaven.test.failure.ignore=true", "-Dsurefire.failIfNoSpecifiedTests=false", "-Dsurefire.trimStackTrace=false",
            "-Dmaven.test.skip=false", "-DskipTests=false", "-Dtest=" + String.join(",", classes),
            "-DargLine=-Xmx512m -Xshare:auto " + String.join(" ", FAST), "test"));
        ProcessBuilder builder = new ProcessBuilder(command).directory(COPY.toFile()).redirectErrorStream(true).redirectInput(ProcessBuilder.Redirect.from(HERE.resolve("job.txt").toFile()));
        Map<String, String> env = builder.environment();
        env.keySet().removeIf(k -> k.toUpperCase().startsWith("SPRING_") || k.toUpperCase().startsWith("MAVEN_") || Set.of("CLASSPATH", "JAVA_TOOL_OPTIONS", "JDK_JAVA_OPTIONS", "SERVER_PORT").contains(k.toUpperCase()));
        env.put("JAVA_HOME", System.getProperty("java.home"));
        env.put("CODE_ODYSSEY_POSTGRES", postgres.toString());

        progress("build");
        List<String> log = new ArrayList<>();
        long started = System.currentTimeMillis();
        long[] testing = {0};
        boolean[] late = {false};
        Process process = builder.start();
        maven = process;
        Thread guard = Thread.ofPlatform().daemon().start(() -> {
            while (process.isAlive()) {
                if (testing[0] > 0) process.descendants().filter(Project::isPostgres).forEach(databases::add);
                long now = System.currentTimeMillis();
                if ((testing[0] > 0 && now - testing[0] > limit) || now - started > GIVE_UP_MS) {
                    late[0] = true;
                    endEverything();
                    return;
                }
                try { Thread.sleep(200); } catch (InterruptedException e) { return; }
            }
        });
        int files = 0;
        try (var lines = process.inputReader(StandardCharsets.UTF_8)) {
            for (String line; (line = lines.readLine()) != null;) {
                if (DOWNLOADED.matcher(line).matches()) {
                    if (line.contains("Downloaded") && line.contains(".jar")) progress("download " + ++files);
                    continue;
                }
                if (line.contains(":testCompile") || line.contains(":compile")) progress("build");
                if (line.contains(" T E S T S")) { testing[0] = System.currentTimeMillis(); progress("test"); }
                if (log.size() < 40_000) log.add(line);
            }
        } catch (IOException e) {
            if (!late[0]) throw e;
        }
        try { process.waitFor(); guard.interrupt(); } catch (InterruptedException e) { /* the result is read anyway */ }
        maven = null;
        return new Build(late[0] ? "timeout" : "finished", log, late[0] ? List.of() : reports());
    }

    /** Maven, the tests it started, and a PostgreSQL that a test left running. */
    static void endEverything() {
        Process p = maven;
        if (p != null) {
            List<ProcessHandle> all = p.descendants().toList();
            p.destroyForcibly();
            all.forEach(ProcessHandle::destroyForcibly);
        }
        for (ProcessHandle h : databases) endDatabase(h);
        databases.clear();
        if (postgres == null) return;
        try {
            Path pidFile = postgres.resolve("data").resolve("postmaster.pid");
            if (!Files.exists(pidFile)) return;
            ProcessHandle.of(Long.parseLong(Files.readAllLines(pidFile).getFirst().strip()))
                .filter(Project::isPostgres)
                .ifPresent(Project::endDatabase);
        } catch (IOException | RuntimeException e) { /* the next check starts with a new database folder */ }
    }

    static boolean isPostgres(ProcessHandle h) {
        return h.info().command().map(c -> Path.of(c).getFileName().toString().matches("postgres(\\.exe)?")).orElse(false);
    }

    static void endDatabase(ProcessHandle h) {
        if (!h.isAlive()) return;
        List<ProcessHandle> parts = h.descendants().toList();
        h.destroyForcibly();
        parts.forEach(ProcessHandle::destroyForcibly);
        h.onExit().orTimeout(5, java.util.concurrent.TimeUnit.SECONDS).exceptionally(e -> null).join();
    }

    /* ---------------- reading what happened ---------------- */

    static final Pattern COMPILE_ERROR = Pattern.compile("^\\[ERROR] (.+?\\.java):\\[(\\d+)(?:,(\\d+))?] (.*)$");

    static List<CompileError> compileErrors(List<String> log) {
        Set<CompileError> found = new LinkedHashSet<>();
        for (int i = 0; i < log.size(); i++) {
            Matcher m = COMPILE_ERROR.matcher(log.get(i));
            if (!m.matches()) continue;
            StringBuilder message = new StringBuilder(m.group(4).strip());
            for (int j = i + 1; j < log.size() && log.get(j).matches("^(\\[ERROR] )?\\s+(symbol|location|required|found|reason):.*"); j++) message.append('\n').append(log.get(j).replaceFirst("^\\[ERROR] ", "").strip());
            found.add(new CompileError(inProject(m.group(1)), Integer.parseInt(m.group(2)), m.group(3) == null ? 0 : Integer.parseInt(m.group(3)), message.toString()));
        }
        // Maven lists the same errors twice, the second time sometimes without the details.
        Map<String, CompileError> best = new java.util.LinkedHashMap<>();
        for (CompileError e : found) best.merge(e.file + ":" + e.line + ":" + e.column, e, (a, b) -> b.message.length() > a.message.length() ? b : a);
        return best.values().stream().limit(20).toList();
    }

    static String inProject(String path) {
        String p = path.replace('\\', '/');
        int at = p.lastIndexOf("/project/src/");
        return at < 0 ? p : p.substring(at + "/project/".length());
    }

    /** No test ran, and nothing failed to compile. */
    static String explain(List<String> log) {
        String all = String.join("\n", log);
        if (Pattern.compile("Could not transfer artifact|Unknown host|UnknownHostException|Connection (timed out|refused|reset)|Network is unreachable").matcher(all).find()) return "offline";
        if (Pattern.compile("Non-parseable POM|Malformed POM|problems were encountered while processing the POMs|Could not find artifact|Could not resolve dependencies|'dependencies\\.dependency").matcher(all).find()) return "pom";
        return "failed";
    }

    /** Spring's own explanation of why an app did not start. */
    static String[] startProblem(List<String> log) {
        for (int i = 0; i < log.size(); i++) {
            if (!log.get(i).strip().equals("APPLICATION FAILED TO START")) continue;
            StringBuilder[] parts = {new StringBuilder(), new StringBuilder()};
            int part = -1;
            for (int j = i + 1; j < log.size() && j < i + 60; j++) {
                String line = log.get(j);
                if (line.equals("Description:")) { part = 0; continue; }
                if (line.equals("Action:")) { part = 1; continue; }
                if (part == 1 && !parts[1].isEmpty() && (line.isBlank() || line.matches("^(\\d{4}-|\\[).*"))) break;
                if (part >= 0 && !(line.isBlank() && parts[part].isEmpty())) parts[part].append(line).append('\n');
            }
            return new String[] {parts[0].toString().strip(), parts[1].toString().strip()};
        }
        return null;
    }

    static List<TestResult> reports() throws IOException, Problem {
        Path dir = COPY.resolve("target").resolve("surefire-reports");
        if (!Files.isDirectory(dir)) return List.of();
        Set<String> sources = new HashSet<>();
        try (Stream<Path> all = Files.walk(COPY.resolve("src"))) {
            all.map(p -> p.getFileName().toString()).filter(n -> n.endsWith(".java") && !n.endsWith("Check.java") && !n.equals("CheckDatabase.java")).forEach(sources::add);
        }
        List<TestResult> out = new ArrayList<>();
        try (Stream<Path> files = Files.list(dir)) {
            for (Path f : new TreeSet<>(files.filter(p -> p.getFileName().toString().matches("TEST-.*\\.xml")).toList())) {
                try (InputStream in = Files.newInputStream(f)) {
                    DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
                    factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
                    NodeList cases = factory.newDocumentBuilder().parse(in).getElementsByTagName("testcase");
                    for (int i = 0; i < cases.getLength(); i++) out.add(testResult((Element) cases.item(i), sources));
                } catch (javax.xml.parsers.ParserConfigurationException | org.xml.sax.SAXException e) {
                    throw new Problem("failed", "The results of the tests could not be read: " + e.getMessage());
                }
            }
        }
        // Spring tries to start the app once. The other tests only say that it gave up, so they get the first reason.
        String why = out.stream().map(TestResult::message).filter(m -> m != null && m.startsWith("Your app did not start: ")).findFirst().orElse(null);
        return out.stream().map(t -> why != null && t.message != null && t.message.contains("ApplicationContext failure threshold") ? new TestResult(t.type, t.method, t.status, why, t.place) : t).toList();
    }

    static final Pattern FRAME = Pattern.compile("\\((\\w+\\.java):(\\d+)\\)");

    static TestResult testResult(Element test, Set<String> sources) {
        String type = test.getAttribute("classname");
        String method = test.getAttribute("name").replaceFirst("[({\\[].*$", "");
        for (Node n = test.getFirstChild(); n != null; n = n.getNextSibling()) {
            String kind = n.getNodeName();
            if (kind.equals("skipped")) return new TestResult(type, method, "skipped", null, null);
            if (!kind.equals("failure") && !kind.equals("error")) continue;
            String trace = n.getTextContent().strip();
            String place = null;
            Matcher frame = FRAME.matcher(trace);
            while (frame.find()) if (sources.contains(frame.group(1))) { place = frame.group(1) + ":" + frame.group(2); break; }
            return new TestResult(type, method, "failed", reason(trace), place);
        }
        return new TestResult(type, method, "passed", null, null);
    }

    /** What went wrong, without the long list of calls: the message, and the last cause when there is one. */
    static String reason(String trace) {
        StringBuilder head = new StringBuilder();
        String cause = null;
        boolean inHead = true;
        List<String> lines = trace.lines().toList();
        for (int i = 0; i < lines.size(); i++) {
            String line = lines.get(i);
            if (line.matches("^\\s+at .*") || line.startsWith("Caused by: ") || line.matches("^\\s+Suppressed: .*")) inHead = false;
            if (inHead) head.append(line).append('\n');
            if (line.startsWith("Caused by: ")) {
                StringBuilder c = new StringBuilder(line.substring(11));
                for (int j = i + 1; j < lines.size() && !lines.get(j).matches("^\\s+(at .*|\\.\\.\\. \\d+ more)"); j++) c.append('\n').append(lines.get(j));
                cause = c.toString();
            }
        }
        String first = head.toString().strip().replaceFirst("^(org\\.opentest4j\\.|java\\.lang\\.)?(AssertionFailedError|AssertionError|MultipleFailuresError):\\s*", "");
        boolean start = first.contains("ApplicationContext");
        String text = cause == null ? first : start ? "Your app did not start: " + cause.strip() : first + "\nCaused by: " + cause.strip();
        return text.length() > 2_000 ? text.substring(0, 2_000) + "…" : text;
    }

    /* ---------------- result ---------------- */

    static String json(String status, String message, List<CompileError> errors, List<TestResult> tests, List<TestResult> withBug, String[] start, List<String> log) {
        StringBuilder b = new StringBuilder("{\"status\":").append(quote(status)).append(",\"message\":").append(quote(message)).append(",\"compileErrors\":[");
        String sep = "";
        for (CompileError e : errors) {
            b.append(sep).append("{\"file\":").append(quote(e.file)).append(",\"line\":").append(e.line).append(",\"column\":").append(e.column).append(",\"message\":").append(quote(e.message)).append('}');
            sep = ",";
        }
        b.append("],\"tests\":").append(tests(tests)).append(",\"withBug\":").append(tests(withBug)).append(",\"startProblem\":");
        if (start == null) b.append("null");
        else b.append("{\"description\":").append(quote(start[0])).append(",\"action\":").append(quote(start[1])).append('}');
        List<String> tail = log.subList(Math.max(0, log.size() - 250), log.size());
        String text = String.join("\n", tail);
        return b.append(",\"log\":").append(quote(text.length() > 40_000 ? text.substring(text.length() - 40_000) : text)).append('}').toString();
    }

    static String tests(List<TestResult> tests) {
        StringBuilder b = new StringBuilder("[");
        for (TestResult t : tests) {
            if (b.length() > 1) b.append(',');
            b.append("{\"type\":").append(quote(t.type)).append(",\"method\":").append(quote(t.method)).append(",\"status\":").append(quote(t.status))
                .append(",\"message\":").append(quote(t.message)).append(",\"place\":").append(quote(t.place)).append('}');
        }
        return b.append(']').toString();
    }

    static String quote(String s) {
        if (s == null) return "null";
        StringBuilder b = new StringBuilder("\"");
        for (char c : s.toCharArray()) {
            if (c == '"' || c == '\\') b.append('\\').append(c);
            else if (c == '\n') b.append("\\n");
            else if (c < 0x20 || Character.isSurrogate(c)) b.append("\\u%04x".formatted((int) c));
            else b.append(c);
        }
        return b.append('"').toString();
    }
}
