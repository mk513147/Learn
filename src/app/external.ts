/** Opens an AI assistant outside the app. The desktop shell only accepts the addresses in capabilities/default.json. */
export async function openExternal(url: string): Promise<void> {
  if ('__TAURI_INTERNALS__' in window) {
    const { invoke } = await import('@tauri-apps/api/core');
    await invoke('plugin:opener|open_url', { url });
    return;
  }
  window.open(url, '_blank', 'noopener');
}

/** Copies text, with a fallback for web views that refuse the clipboard API. Resolves false if both fail. */
export async function copyText(text: string, holder: HTMLElement = document.body): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    // Inside an open modal dialog only the dialog's own elements can be selected.
    holder.appendChild(area);
    area.select();
    try {
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      area.remove();
    }
  }
}
