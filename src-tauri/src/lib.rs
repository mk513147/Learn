/// Code Odyssey has no Rust commands of its own: everything runs in the webview's sandbox.
/// There are two native capabilities, both official plugins:
/// - the updater checks one fixed HTTPS endpoint (configured in tauri.conf.json) and
///   installs only updates signed with the project's private key;
/// - the opener opens the AI assistant the learner chose for "Ask my AI", limited to
///   the addresses listed in capabilities/default.json. Its automatic link handling is off.
/// Intentionally no `invoke_handler`.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            #[cfg(desktop)]
            app.handle().plugin(tauri_plugin_updater::Builder::new().build())?;
            #[cfg(desktop)]
            app.handle().plugin(tauri_plugin_opener::Builder::new().open_js_links_on_click(false).build())?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Code Odyssey");
}
