fn main() {
    // Listing the app's own commands makes each one need a permission in capabilities/default.json.
    let commands = tauri_build::AppManifest::new().commands(&[
        "java_check", "java_run", "java_stop",
        "project_folder", "project_pick", "project_create", "project_show", "project_check", "project_progress",
    ]);
    tauri_build::try_build(tauri_build::Attributes::new().app_manifest(commands)).expect("failed to run tauri-build");
}
