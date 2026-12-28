//! Java exercises: finds a JDK on this computer and runs one exercise at a time with it.
//!
//! A Java program is a normal program with the learner's own rights, not a sandboxed one.
//! So the surface is kept small:
//! - the commands here and in project.rs are allowed only for the main window (capabilities/default.json);
//! - a run needs the pass that java_check gives to the page. On Windows, Tauri also puts its bridge
//!   into the sandboxed frames. Their calls get no answer, so they can never learn the pass;
//! - no command line, path or option comes from the web side, only file contents, checked
//!   file names, keyboard input and a time limit;
//! - everything is written to a fresh folder in the temp directory, removed afterwards;
//! - the harness (java/Harness.java) stops itself when time is up, and a second timer here
//!   ends the process if that ever fails.

use std::ffi::OsStr;
use std::fs;
use std::hash::{BuildHasher, RandomState};
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::sync::atomic::{AtomicBool, AtomicU32, Ordering};
use std::sync::{LazyLock, Mutex};
use std::time::{Duration, Instant, SystemTime};

use serde::{Deserialize, Serialize};

const HARNESS: &str = include_str!("../java/Harness.java");
/// Lessons use Java 25 features, such as short programs without a class.
const MIN_VERSION: u32 = 25;
/// Keep in step with scripts/java-runner.mjs.
const JAVA_OPTIONS: [&str; 7] = [
    "-Xmx256m",
    "-XX:+UseSerialGC",
    "-XX:TieredStopAtLevel=1",
    "-Dfile.encoding=UTF-8",
    "-Dstdin.encoding=UTF-8",
    "-Duser.language=en",
    "-Duser.country=US",
];
const MAX_FILES: usize = 30;
const MAX_BYTES: usize = 1_000_000;

/// The compiled harness, kept until the app closes so that only the first run waits for it.
static READY: Mutex<Option<(PathBuf, PathBuf)>> = Mutex::new(None);
/// Random for every start of the app.
static PASS: LazyLock<String> = LazyLock::new(|| (0..4).map(|i| format!("{:016x}", RandomState::new().hash_one(i))).collect());
pub static RUNNING: AtomicBool = AtomicBool::new(false);
pub static STOP: AtomicBool = AtomicBool::new(false);
pub static NEXT_RUN: AtomicU32 = AtomicU32::new(0);

#[derive(Serialize, Clone, Debug)]
pub struct JavaStatus {
    /// ready, old (a JDK below MIN_VERSION), no-compiler (runs Java but cannot compile it) or missing.
    status: &'static str,
    version: Option<String>,
    home: Option<String>,
}

#[derive(Serialize)]
pub struct CheckAnswer {
    #[serde(flatten)]
    java: JavaStatus,
    pass: &'static str,
}

#[derive(Deserialize)]
pub struct SourceFile {
    pub name: String,
    pub source: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RunRequest {
    files: Vec<SourceFile>,
    checks: Vec<String>,
    main_class: Option<String>,
    input: String,
    timeout_ms: u64,
}

pub fn pass_is(pass: &str) -> bool {
    pass == *PASS
}

#[tauri::command(async)]
pub fn java_check() -> CheckAnswer {
    CheckAnswer { java: describe(&find_homes()), pass: &PASS }
}

/// Gives back the harness's result as JSON text.
#[tauri::command(async)]
pub fn java_run(pass: String, request: RunRequest) -> Result<String, String> {
    if !pass_is(&pass) {
        return Err("This page may not run Java.".into());
    }
    validate(&request)?;
    if RUNNING.swap(true, Ordering::SeqCst) {
        return Err("Another Java program is still running.".into());
    }
    STOP.store(false, Ordering::SeqCst);
    let result = run(&request);
    RUNNING.store(false, Ordering::SeqCst);
    result
}

#[tauri::command]
pub fn java_stop() {
    STOP.store(true, Ordering::SeqCst);
}

/// Removes this session's folder. Called when the app closes.
pub fn clean_up() {
    STOP.store(true, Ordering::SeqCst);
    let _ = fs::remove_dir_all(session_dir());
}

/// Folders left behind by earlier sessions that were ended abruptly.
fn clean_up_old_sessions() {
    let day = Duration::from_secs(24 * 60 * 60);
    for entry in fs::read_dir(std::env::temp_dir()).into_iter().flatten().flatten() {
        let ours = entry.file_name().to_str().is_some_and(|n| n.strip_prefix("code-odyssey-java-").is_some_and(|id| id.parse::<u32>().is_ok()));
        let age = entry.metadata().and_then(|m| m.modified()).ok().and_then(|t| SystemTime::now().duration_since(t).ok());
        if ours && age.is_some_and(|a| a > day) {
            let _ = fs::remove_dir_all(entry.path());
        }
    }
}

/* ---------------- finding Java ---------------- */

struct Home {
    path: PathBuf,
    version: String,
    feature: u32,
    compiler: bool,
}

pub fn exe(name: &str) -> String {
    if cfg!(windows) { format!("{name}.exe") } else { name.into() }
}

/// "25.0.1" is 25; old versions were written "1.8.0_402", which is 8.
fn feature_version(v: &str) -> u32 {
    let mut parts = v.split(|c: char| !c.is_ascii_digit()).map(|p| p.parse::<u32>().unwrap_or(0));
    match (parts.next().unwrap_or(0), parts.next()) {
        (1, Some(n)) => n,
        (n, _) => n,
    }
}

/// Reads a Java folder's own "release" file, so nothing has to be started to look at it.
fn inspect(path: &Path) -> Option<Home> {
    let bin = path.join("bin");
    if !bin.join(exe("java")).is_file() {
        return None;
    }
    let release = fs::read_to_string(path.join("release")).ok()?;
    let version = release
        .lines()
        .find_map(|l| l.strip_prefix("JAVA_VERSION="))?
        .trim()
        .trim_matches('"')
        .to_string();
    Some(Home { path: path.into(), feature: feature_version(&version), version, compiler: bin.join(exe("javac")).is_file() })
}

fn find_homes() -> Vec<Home> {
    let mut candidates: Vec<PathBuf> = std::env::var_os("JAVA_HOME").map(PathBuf::from).into_iter().collect();
    let user = std::env::var_os(if cfg!(windows) { "USERPROFILE" } else { "HOME" }).map(PathBuf::from);
    let mut parents: Vec<PathBuf> = Vec::new();
    if cfg!(windows) {
        for var in ["ProgramFiles", "ProgramFiles(x86)"] {
            if let Some(p) = std::env::var_os(var).map(PathBuf::from) {
                for vendor in ["Java", "Eclipse Adoptium", "Microsoft", "Amazon Corretto", "Zulu", "BellSoft", "OpenJDK"] {
                    parents.push(p.join(vendor));
                }
            }
        }
        if let Some(p) = std::env::var_os("LOCALAPPDATA").map(PathBuf::from) {
            parents.push(p.join("Programs").join("Eclipse Adoptium"));
            parents.push(p.join("Programs").join("Microsoft"));
        }
    } else {
        parents.push("/Library/Java/JavaVirtualMachines".into());
        parents.push("/usr/lib/jvm".into());
        for brew in ["/opt/homebrew/opt", "/usr/local/opt"] {
            for name in ["openjdk", "openjdk@25"] {
                candidates.push(Path::new(brew).join(name).join("libexec/openjdk.jdk/Contents/Home"));
            }
        }
    }
    if let Some(u) = &user {
        parents.push(u.join(".jdks")); // IntelliJ IDEA downloads Java here
        parents.push(u.join(".sdkman/candidates/java"));
        parents.push(u.join("Library/Java/JavaVirtualMachines"));
    }
    for parent in parents {
        for entry in fs::read_dir(parent).into_iter().flatten().flatten() {
            candidates.push(entry.path().join("Contents").join("Home"));
            candidates.push(entry.path());
        }
    }
    let mut homes: Vec<Home> = candidates.iter().filter_map(|p| inspect(p)).collect();
    // Anything else on the PATH. Not on a Mac: there /usr/bin/java is a stand-in that opens a window.
    if cfg!(not(target_os = "macos")) && !homes.iter().any(|h| h.compiler && h.feature >= MIN_VERSION) {
        homes.extend(home_on_path().and_then(|p| inspect(&p)));
    }
    homes
}

fn home_on_path() -> Option<PathBuf> {
    let out = quiet(Command::new(exe("java")).args(["-XshowSettings:properties", "-version"])).output().ok()?;
    let text = String::from_utf8_lossy(&out.stderr).into_owned();
    text.lines().find_map(|l| l.trim().strip_prefix("java.home = ")).map(PathBuf::from)
}

/// The newest JDK that can compile; otherwise the best explanation of what is there instead.
fn best(homes: &[Home]) -> Option<&Home> {
    homes.iter().max_by_key(|h| (h.compiler, h.feature))
}

fn describe(homes: &[Home]) -> JavaStatus {
    match best(homes) {
        None => JavaStatus { status: "missing", version: None, home: None },
        Some(h) => JavaStatus {
            status: if !h.compiler { "no-compiler" } else if h.feature < MIN_VERSION { "old" } else { "ready" },
            version: Some(h.version.clone()),
            home: Some(h.path.display().to_string()),
        },
    }
}

/* ---------------- running one exercise ---------------- */

pub fn is_word(s: &str) -> bool {
    s.starts_with(|c: char| c.is_ascii_alphabetic()) && s.chars().all(|c| c.is_ascii_alphanumeric() || c == '_')
}

/// Main.java, shop/Item.java, or a data file such as scores.txt. Never "..", a drive or an absolute path.
fn valid_name(name: &str) -> bool {
    let Some((stem, extension)) = name.rsplit_once('.') else { return false };
    let words = stem.split('/').all(is_word);
    match extension {
        "java" => words,
        "txt" | "csv" => words && !stem.contains('/') && !stem.eq_ignore_ascii_case("input"),
        _ => false,
    }
}

fn validate(r: &RunRequest) -> Result<(), String> {
    let bytes = r.files.iter().map(|f| f.source.len()).sum::<usize>() + r.checks.iter().map(String::len).sum::<usize>() + r.input.len();
    if r.files.len() > MAX_FILES || r.checks.len() > MAX_FILES || bytes > MAX_BYTES {
        return Err("The program is too big to run here.".into());
    }
    if let Some(f) = r.files.iter().find(|f| !valid_name(&f.name)) {
        return Err(format!("\"{}\" is not a file name that can be used here.", f.name));
    }
    if r.main_class.as_deref().is_some_and(|m| !m.split('.').all(is_word)) {
        return Err("The name of the main class is not valid.".into());
    }
    Ok(())
}

pub fn session_dir() -> PathBuf {
    std::env::temp_dir().join(format!("code-odyssey-java-{}", std::process::id()))
}

/// No console window, no settings from outside, and nothing connected to this app.
pub fn quiet(c: &mut Command) -> &mut Command {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        c.creation_flags(0x0800_0000); // CREATE_NO_WINDOW
    }
    c.env_remove("CLASSPATH").env_remove("JAVA_TOOL_OPTIONS").env_remove("JDK_JAVA_OPTIONS").stdin(Stdio::null())
}

/// Finds Java and compiles the harness, once per session.
pub fn prepare() -> Result<(PathBuf, PathBuf), String> {
    let mut ready = READY.lock().unwrap_or_else(|e| e.into_inner());
    if let Some((home, harness)) = ready.as_ref() {
        if inspect(home).is_some() && harness.join("Harness.class").is_file() {
            return Ok((home.clone(), harness.clone()));
        }
    }
    let homes = find_homes();
    let home = match best(&homes) {
        Some(h) if h.compiler && h.feature >= MIN_VERSION => h.path.clone(),
        _ => return Err("java-missing".into()),
    };
    clean_up_old_sessions();
    let dir = session_dir().join("harness");
    fs::create_dir_all(&dir).map_err(io)?;
    fs::write(dir.join("Harness.java"), HARNESS).map_err(io)?;
    let out = quiet(Command::new(home.join("bin").join(exe("javac"))).args(["-encoding", "UTF-8", "Harness.java"]).current_dir(&dir))
        .output()
        .map_err(io)?;
    if !out.status.success() {
        return Err(format!("Java could not prepare the exercise: {}", String::from_utf8_lossy(&out.stderr)));
    }
    *ready = Some((home.clone(), dir.clone()));
    Ok((home, dir))
}

pub fn io(e: std::io::Error) -> String {
    format!("The app could not use its temporary folder or start Java: {e}")
}

pub fn write(path: PathBuf, text: &str) -> Result<(), String> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(io)?;
    }
    fs::write(path, text).map_err(io)
}

fn run(r: &RunRequest) -> Result<String, String> {
    let (home, harness) = prepare()?;
    let dir = session_dir().join(format!("run-{}", NEXT_RUN.fetch_add(1, Ordering::SeqCst)));
    fs::create_dir_all(dir.join("src")).map_err(io)?;
    let result = run_in(&dir, &home, &harness, r);
    let _ = fs::remove_dir_all(&dir);
    result
}

fn run_in(dir: &Path, home: &Path, harness: &Path, r: &RunRequest) -> Result<String, String> {
    for f in &r.files {
        let base = if f.name.ends_with(".java") { dir.join("src") } else { dir.to_path_buf() };
        write(base.join(&f.name), &f.source)?;
    }
    for (i, check) in r.checks.iter().enumerate() {
        write(dir.join("checks").join(format!("{i}.txt")), check)?;
    }
    write(dir.join("input.txt"), &r.input)?;
    let limit = r.timeout_ms.clamp(1_000, 30_000);
    let problems = fs::File::create(dir.join("java-errors.txt")).map_err(io)?;
    // A relative class path: Java on Windows cannot read every letter in an absolute one.
    let class_path = Path::new("..").join(harness.file_name().unwrap_or(OsStr::new("harness")));
    let mut child = quiet(
        Command::new(home.join("bin").join(exe("java")))
            .args(JAVA_OPTIONS)
            .arg("-cp")
            .arg(class_path)
            .args(["Harness", r.main_class.as_deref().unwrap_or("-"), &limit.to_string()])
            .current_dir(dir),
    )
    .stdout(Stdio::null())
    .stderr(problems)
    .spawn()
    .map_err(io)?;

    let started = Instant::now();
    let give_up = Duration::from_millis(limit) + Duration::from_secs(30); // compiling is not part of the limit
    loop {
        if child.try_wait().map_err(io)?.is_some() {
            break;
        }
        let stopped = STOP.load(Ordering::SeqCst);
        if stopped || started.elapsed() > give_up {
            let _ = child.kill();
            let _ = child.wait();
            return Err(if stopped { "java-stopped".into() } else { "Java did not answer, so it was stopped.".into() });
        }
        std::thread::sleep(Duration::from_millis(15));
    }
    fs::read_to_string(dir.join("result.json")).map_err(|_| {
        let text = fs::read_to_string(dir.join("java-errors.txt")).unwrap_or_default();
        format!("Java stopped without a result. {}", text.chars().take(1_000).collect::<String>())
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn versions() {
        assert_eq!(feature_version("25.0.1"), 25);
        assert_eq!(feature_version("25"), 25);
        assert_eq!(feature_version("26-ea"), 26);
        assert_eq!(feature_version("1.8.0_402"), 8);
        assert_eq!(feature_version("?"), 0);
    }

    #[test]
    fn only_plain_file_names() {
        for ok in ["Main.java", "shop/Item.java", "org/junit/jupiter/api/Test.java", "scores.txt"] {
            assert!(valid_name(ok), "{ok}");
        }
        for bad in ["../Main.java", "/Main.java", "C:/Main.java", "a\\b.java", "Main.exe", "Main", ".java", "a/../b.java", "input.txt", "src/x.txt", "Main.java/", "a b.java"] {
            assert!(!valid_name(bad), "{bad}");
        }
    }

    #[test]
    fn explains_what_is_installed() {
        let home = |feature: u32, compiler| Home { path: "x".into(), version: feature.to_string(), feature, compiler };
        assert_eq!(describe(&[]).status, "missing");
        assert_eq!(describe(&[home(26, false)]).status, "no-compiler");
        assert_eq!(describe(&[home(17, true), home(26, false)]).status, "old");
        assert_eq!(describe(&[home(17, true), home(25, true)]).status, "ready");
    }

    /// Runs real Java when this computer has it.
    #[test]
    fn runs_a_program() {
        if describe(&find_homes()).status != "ready" {
            eprintln!("skipped: no JDK {MIN_VERSION} here");
            return;
        }
        let request = |source: &str, timeout_ms| RunRequest {
            files: vec![SourceFile { name: "Main.java".into(), source: source.into() }],
            checks: vec!["Check.same(5, Main.add(2, 3))".into()],
            main_class: Some("Main".into()),
            input: "Ann\n".into(),
            timeout_ms,
        };
        let stranger = java_run("guess".into(), request("", 1_000));
        assert_eq!(stranger, Err("This page may not run Java.".into()));
        let ok = java_run(PASS.clone(), request("public class Main { static int add(int a, int b) { return a + b; } public static void main(String[] a) { IO.println(\"Hi \" + IO.readln()); } }", 5_000)).unwrap();
        assert!(ok.contains("\"output\":\"Hi Ann\\n\"") && ok.contains("\"passed\":true"), "{ok}");
        let endless = java_run(PASS.clone(), request("public class Main { static int add(int a, int b) { return 0; } public static void main(String[] a) { while (true) { } } }", 1_000)).unwrap();
        assert!(endless.contains("\"status\":\"timeout\""), "{endless}");
        assert_eq!(fs::read_dir(session_dir()).unwrap().count(), 1, "only the harness stays");
        clean_up();
        assert!(!session_dir().exists());
    }
}
