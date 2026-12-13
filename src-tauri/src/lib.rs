/// Code Odyssey has no Rust commands of its own: everything runs in the webview's sandbox.
/// The only native capability is the official updater plugin, which checks one fixed
/// HTTPS endpoint (configured in tauri.conf.json) and installs only updates signed
/// with the project's private key. Intentionally no `invoke_handler`.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            #[cfg(desktop)]
            app.handle().plugin(tauri_plugin_updater::Builder::new().build())?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Code Odyssey");
}
