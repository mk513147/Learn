mod java;
mod project;

/// Almost everything runs in the webview's sandbox. The native parts are:
/// - the updater (official plugin) checks one fixed HTTPS endpoint (configured in
///   tauri.conf.json) and installs only updates signed with the project's private key;
/// - the opener (official plugin) opens the AI assistant the learner chose for "Ask my AI"
///   and the Java download page, limited to the addresses listed in
///   capabilities/default.json. Its automatic link handling is off;
/// - commands of our own run Java exercises (java.rs) and check the learner's Spring projects
///   (project.rs) with the JDK on this computer. build.rs lists them, so they too need a
///   permission in capabilities/default.json;
/// - the dialog (official plugin) shows the system's "choose a folder" window. Only project.rs
///   uses it: web pages have no permission for it.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            #[cfg(desktop)]
            app.handle().plugin(tauri_plugin_updater::Builder::new().build())?;
            #[cfg(desktop)]
            app.handle().plugin(tauri_plugin_opener::Builder::new().open_js_links_on_click(false).build())?;
            #[cfg(desktop)]
            app.handle().plugin(tauri_plugin_dialog::init())?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            java::java_check, java::java_run, java::java_stop,
            project::project_folder, project::project_pick, project::project_create,
            project::project_show, project::project_check, project::project_progress
        ])
        .build(tauri::generate_context!())
        .expect("error while running Code Odyssey")
        .run(|_, event| {
            if let tauri::RunEvent::Exit = event {
                java::clean_up();
            }
        });
}
