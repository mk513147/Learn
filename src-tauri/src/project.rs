//! "Check my project": runs the checks of a lesson against a Maven project of the learner.
//!
//! The project is copied to the temp folder, the checks are added to the copy, and Maven builds
//! and tests it with the learner's own JDK (java/Project.java). The learner's folder is only read.
//!
//! What this can touch is kept small, on top of the rules in java.rs:
//! - every command needs the pass of java_check;
//! - the web side never sends a path of a folder. The learner chooses one in a window of the
//!   system, and it is remembered here under a short key;
//! - creating a project writes a fixed kind of files into a new folder, and never over an old one.

use std::collections::BTreeMap;
use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::sync::atomic::Ordering;
use std::sync::Mutex;
use std::time::{Duration, Instant};

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};
use tauri_plugin_dialog::DialogExt;
use tauri_plugin_opener::OpenerExt;

use crate::java::{self, exe, io, is_word, quiet, SourceFile, NEXT_RUN, RUNNING, STOP};

const HELPER: &str = include_str!("../java/Project.java");
/// The official Maven wrapper and the .gitignore of start.spring.io, for new projects.
const NEW_PROJECT: [(&str, &str); 4] = [
    ("mvnw", include_str!("../java/wrapper/mvnw")),
    ("mvnw.cmd", include_str!("../java/wrapper/mvnw.cmd")),
    (".mvn/wrapper/maven-wrapper.properties", include_str!("../java/wrapper/maven-wrapper.properties")),
    (".gitignore", include_str!("../java/wrapper/project.gitignore")),
];
const MAX_FILES: usize = 60;
const MAX_BYTES: usize = 1_000_000;

/// The folder of the check that is running, to read its progress.
static CURRENT: Mutex<Option<PathBuf>> = Mutex::new(None);
/// Guards the file with the chosen folders.
static FOLDERS: Mutex<()> = Mutex::new(());

#[derive(Serialize, Debug, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Folder {
    path: String,
    exists: bool,
    has_pom: bool,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CheckRequest {
    checks: Vec<SourceFile>,
    bugs: Vec<SourceFile>,
    own_tests: bool,
    limit_ms: u64,
}

fn allowed(pass: &str) -> Result<(), String> {
    if java::pass_is(pass) { Ok(()) } else { Err("This page may not check projects.".into()) }
}

/// The folder chosen earlier, if any.
#[tauri::command(async)]
pub fn project_folder(app: AppHandle, pass: String, key: String) -> Result<Option<Folder>, String> {
    allowed(&pass)?;
    Ok(read_folders(&store(&app)?).get(&key).map(|p| describe(Path::new(p))))
}

/// Lets the learner choose the folder of a project. None: they closed the window.
#[tauri::command(async)]
pub fn project_pick(app: AppHandle, pass: String, key: String) -> Result<Option<Folder>, String> {
    allowed(&pass)?;
    valid_key(&key)?;
    let Some(folder) = ask(&app, "Choose the folder of your project (the one with pom.xml in it)") else { return Ok(None) };
    remember(&store(&app)?, &key, &folder)?;
    Ok(Some(describe(&folder)))
}

/// Lets the learner choose a place, and makes a new project folder there.
#[tauri::command(async)]
pub fn project_create(app: AppHandle, pass: String, key: String, name: String, files: Vec<SourceFile>) -> Result<Option<Folder>, String> {
    allowed(&pass)?;
    valid_key(&key)?;
    valid_key(&name)?;
    valid_files(&files)?;
    let Some(parent) = ask(&app, "Choose where to put the new project folder") else { return Ok(None) };
    let folder = create(&parent, &name, &files)?;
    remember(&store(&app)?, &key, &folder)?;
    Ok(Some(describe(&folder)))
}

/// Opens the chosen folder in Explorer or Finder.
#[tauri::command(async)]
pub fn project_show(app: AppHandle, pass: String, key: String) -> Result<(), String> {
    allowed(&pass)?;
    let folders = read_folders(&store(&app)?);
    let folder = folders.get(&key).map(Path::new).filter(|p| p.is_dir()).ok_or("This folder is not there any more.")?;
    // Shown inside its parent folder, so nothing in it can be started by mistake.
    app.opener().reveal_item_in_dir(folder).map_err(|e| e.to_string())
}

/// Gives back the helper's result as JSON text.
#[tauri::command(async)]
pub fn project_check(app: AppHandle, pass: String, key: String, request: CheckRequest) -> Result<String, String> {
    allowed(&pass)?;
    valid_files(&request.checks)?;
    valid_files(&request.bugs)?;
    let folder = read_folders(&store(&app)?).get(&key).map(PathBuf::from).ok_or("Choose the folder of your project first.")?;
    let cache = app.path().app_local_data_dir().map_err(|e| e.to_string())?.join("projects");
    if RUNNING.swap(true, Ordering::SeqCst) {
        return Err("Another Java program is still running.".into());
    }
    STOP.store(false, Ordering::SeqCst);
    let result = check(&folder, &cache, &request);
    *CURRENT.lock().unwrap_or_else(|e| e.into_inner()) = None;
    RUNNING.store(false, Ordering::SeqCst);
    result
}

/// What the check is doing: copy, maven, download 12, build or test.
#[tauri::command(async)]
pub fn project_progress() -> String {
    let current = CURRENT.lock().unwrap_or_else(|e| e.into_inner()).clone();
    current.and_then(|d| fs::read_to_string(d.join("progress.txt")).ok()).unwrap_or_default()
}

/* ---------------- folders ---------------- */

fn store(app: &AppHandle) -> Result<PathBuf, String> {
    Ok(app.path().app_local_data_dir().map_err(|e| e.to_string())?.join("project-folders.json"))
}

fn read_folders(file: &Path) -> BTreeMap<String, String> {
    fs::read_to_string(file).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default()
}

fn remember(file: &Path, key: &str, folder: &Path) -> Result<(), String> {
    let _guard = FOLDERS.lock().unwrap_or_else(|e| e.into_inner());
    let path = folder.to_str().filter(|p| !p.contains(['\n', '\r'])).ok_or("The name of this folder has letters that cannot be used here.")?;
    let mut all = read_folders(file);
    all.insert(key.into(), path.into());
    java::write(file.into(), &serde_json::to_string_pretty(&all).map_err(|e| e.to_string())?)
}

fn describe(folder: &Path) -> Folder {
    Folder { path: folder.display().to_string(), exists: folder.is_dir(), has_pom: folder.join("pom.xml").is_file() }
}

fn ask(app: &AppHandle, title: &str) -> Option<PathBuf> {
    let mut dialog = app.dialog().file().set_title(title);
    if let Some(window) = app.get_webview_window("main") {
        dialog = dialog.set_parent(&window);
    }
    dialog.blocking_pick_folder().and_then(|f| f.into_path().ok())
}

fn create(parent: &Path, name: &str, files: &[SourceFile]) -> Result<PathBuf, String> {
    let folder = (1..100)
        .map(|n| parent.join(if n == 1 { name.to_string() } else { format!("{name}-{n}") }))
        .find(|p| !p.exists())
        .ok_or("There are too many folders with this name already.")?;
    fs::create_dir(&folder).map_err(|e| format!("The folder could not be made here: {e}"))?;
    let given = files.iter().map(|f| (f.name.as_str(), f.source.as_str()));
    for (name, text) in NEW_PROJECT.into_iter().chain(given) {
        java::write(folder.join(name), text)?;
    }
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let _ = fs::set_permissions(folder.join("mvnw"), fs::Permissions::from_mode(0o755));
    }
    Ok(folder)
}

/* ---------------- what the web side may send ---------------- */

/// Lower-case letters, digits and dashes: also safe as a folder name on every system.
fn valid_key(key: &str) -> Result<(), String> {
    let ok = key.len() <= 40 && key.starts_with(|c: char| c.is_ascii_lowercase()) && key.chars().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-');
    if ok { Ok(()) } else { Err(format!("\"{key}\" is not a name that can be used here.")) }
}

/// pom.xml, README.md, compose.yaml, Dockerfile, or a source file below src. Never "..", a drive or an absolute path.
fn valid_name(name: &str) -> bool {
    if ["pom.xml", "README.md", "compose.yaml", "Dockerfile"].contains(&name) {
        return true;
    }
    let Some(inside) = name.strip_prefix("src/main/").or(name.strip_prefix("src/test/")) else { return false };
    if let Some(java) = inside.strip_prefix("java/") {
        return java.strip_suffix(".java").is_some_and(|stem| stem.split('/').all(is_word));
    }
    let Some(resource) = inside.strip_prefix("resources/") else { return false };
    let plain = |s: &str| s.starts_with(|c: char| c.is_ascii_alphabetic()) && s.chars().all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '-');
    resource.rsplit_once('.').is_some_and(|(stem, extension)| ["properties", "sql", "json", "txt", "html"].contains(&extension) && stem.split('/').all(plain))
}

fn valid_files(files: &[SourceFile]) -> Result<(), String> {
    if files.len() > MAX_FILES || files.iter().map(|f| f.source.len()).sum::<usize>() > MAX_BYTES {
        return Err("The project is too big.".into());
    }
    match files.iter().find(|f| !valid_name(&f.name)) {
        Some(f) => Err(format!("\"{}\" is not a file name that can be used here.", f.name)),
        None => Ok(()),
    }
}

/* ---------------- running the checks ---------------- */

/// The folder with the compiled helper. Compiled once per session.
fn prepare() -> Result<(PathBuf, PathBuf), String> {
    let (home, dir) = java::prepare()?;
    if !dir.join("Project.class").is_file() {
        java::write(dir.join("Project.java"), HELPER)?;
        let out = quiet(Command::new(home.join("bin").join(exe("javac"))).args(["-encoding", "UTF-8", "Project.java"]).current_dir(&dir)).output().map_err(io)?;
        if !out.status.success() {
            return Err(format!("Java could not prepare the check: {}", String::from_utf8_lossy(&out.stderr)));
        }
    }
    Ok((home, dir))
}

fn check(folder: &Path, cache: &Path, r: &CheckRequest) -> Result<String, String> {
    let (home, helper) = prepare()?;
    let dir = java::session_dir().join(format!("project-{}", NEXT_RUN.fetch_add(1, Ordering::SeqCst)));
    fs::create_dir_all(dir.join("checks")).map_err(io)?;
    *CURRENT.lock().unwrap_or_else(|e| e.into_inner()) = Some(dir.clone());
    let result = check_in(&dir, folder, cache, &home, &helper, r);
    // Windows needs a moment before the files of an ended program can be removed.
    for _ in 0..10 {
        if fs::remove_dir_all(&dir).is_ok() || !dir.exists() {
            break;
        }
        std::thread::sleep(Duration::from_millis(200));
    }
    result
}

fn check_in(dir: &Path, folder: &Path, cache: &Path, home: &Path, helper: &Path, r: &CheckRequest) -> Result<String, String> {
    for (place, files) in [("checks", &r.checks), ("bugs", &r.bugs)] {
        for f in files {
            java::write(dir.join(place).join(&f.name), &f.source)?;
        }
    }
    let job = format!("project={}\ncache={}\nown={}\nlimit={}\n", folder.display(), cache.display(), r.own_tests, r.limit_ms.clamp(10_000, 300_000));
    java::write(dir.join("job.txt"), &job)?;
    let problems = fs::File::create(dir.join("java-errors.txt")).map_err(io)?;
    let class_path = Path::new("..").join(helper.file_name().unwrap_or_default());
    let mut child = quiet(
        Command::new(home.join("bin").join(exe("java")))
            .args(["-Xmx256m", "-XX:+UseSerialGC", "-XX:TieredStopAtLevel=1", "-Dfile.encoding=UTF-8", "-cp"])
            .arg(class_path)
            .arg("Project")
            .current_dir(dir),
    )
    .stdin(Stdio::piped()) // closing it tells the helper to end everything it started
    .stdout(Stdio::null())
    .stderr(problems)
    .spawn()
    .map_err(io)?;

    let mut lifeline = child.stdin.take();
    let mut stopping: Option<Instant> = None;
    while child.try_wait().map_err(io)?.is_none() {
        if stopping.is_none() && STOP.load(Ordering::SeqCst) {
            if let Some(mut pipe) = lifeline.take() {
                let _ = pipe.flush();
            }
            stopping = Some(Instant::now());
        }
        if stopping.is_some_and(|s| s.elapsed() > Duration::from_secs(15)) {
            let _ = child.kill();
            let _ = child.wait();
            break;
        }
        std::thread::sleep(Duration::from_millis(50));
    }
    if stopping.is_some() {
        return Err("java-stopped".into());
    }
    fs::read_to_string(dir.join("result.json")).map_err(|_| {
        let text = fs::read_to_string(dir.join("java-errors.txt")).unwrap_or_default();
        format!("The check ended without a result. {}", text.chars().take(1_000).collect::<String>())
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn file(name: &str) -> SourceFile {
        SourceFile { name: name.into(), source: "x".into() }
    }

    #[test]
    fn only_project_files() {
        for ok in ["pom.xml", "src/main/java/com/example/library/Book.java", "src/test/java/BooksCheck.java", "src/main/resources/application-dev.properties", "src/main/resources/db/migration/V1__create_books.sql"] {
            assert!(valid_name(ok), "{ok}");
        }
        for bad in ["../pom.xml", "/pom.xml", "C:/pom.xml", "pom.xml/x", "src/main/java/../../../x.java", "src\\main\\java\\A.java", "src/main/java/.java", "src/main/java//A.java", "src/main/resources/run.cmd", "src/main/resources/../a.sql", "mvnw.cmd", ".mvn/extensions.xml", ".mvn/jvm.config", "x.java"] {
            assert!(!valid_name(bad), "{bad}");
        }
        assert!(valid_files(&[file("pom.xml"), file("run.bat")]).is_err());
        for bad in ["", "..", "A", "a/b", "a.b", "-a", "a b"] {
            assert!(valid_key(bad).is_err(), "{bad}");
        }
        assert!(valid_key("spring-library2").is_ok());
    }

    #[test]
    fn never_writes_over_a_folder() {
        let base = std::env::temp_dir().join(format!("code-odyssey-test-{}", std::process::id()));
        fs::create_dir_all(&base).unwrap();
        let first = create(&base, "library", &[file("pom.xml"), file("src/main/java/com/example/A.java")]).unwrap();
        assert_eq!(first, base.join("library"));
        fs::write(first.join("pom.xml"), "mine").unwrap();
        let second = create(&base, "library", &[file("pom.xml")]).unwrap();
        assert_eq!(second, base.join("library-2"));
        assert_eq!(fs::read_to_string(first.join("pom.xml")).unwrap(), "mine");
        assert!(second.join("mvnw.cmd").is_file() && second.join(".mvn/wrapper/maven-wrapper.properties").is_file());

        let store = base.join("folders.json");
        remember(&store, "a", &first).unwrap();
        remember(&store, "b", &second).unwrap();
        let all = read_folders(&store);
        assert_eq!(describe(Path::new(&all["a"])), Folder { path: first.display().to_string(), exists: true, has_pom: true });
        fs::remove_dir_all(&base).unwrap();
        assert!(!describe(Path::new(&all["b"])).exists);
    }

    #[test]
    fn a_stranger_is_refused() {
        assert_eq!(allowed("guess"), Err("This page may not check projects.".into()));
    }
}
