import { store, useAppState } from '../../app/store';
import { formatBytes, updater, useUpdater, type UpdaterState } from '../../app/updater';

/** Release notes are plain text written by us; "- " lines become a list. Never rendered as HTML. */
function Notes({ text }: { text?: string }) {
  const lines = (text ?? '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) return null;
  const items = lines.filter((l) => l.startsWith('- ') || l.startsWith('* '));
  const other = lines.filter((l) => !(l.startsWith('- ') || l.startsWith('* ')));
  return (
    <div className="update-notes">
      {other.map((l, i) => <p key={i}>{l.replace(/^#+\s*/, '')}</p>)}
      {items.length > 0 && <ul>{items.map((l, i) => <li key={i}>{l.slice(2)}</li>)}</ul>}
    </div>
  );
}

function Progress({ s }: { s: UpdaterState }) {
  if (s.phase === 'restart-needed') return <p className="form-ok" role="status">Update installed. Quit Code Odyssey and open it again to start the new version.</p>;
  if (s.phase === 'installing') return <p className="muted small" role="status">Starting the installer… Code Odyssey will close and reopen by itself.</p>;
  const pct = s.total ? Math.min(100, Math.round((s.downloaded / s.total) * 100)) : undefined;
  return (
    <div className="update-progress" role="status">
      <div className="meter" role="progressbar" aria-label="Downloading update" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
        <span style={{ width: `${pct ?? 30}%` }} className={pct === undefined ? 'indeterminate' : undefined} />
      </div>
      <span className="muted small">
        Downloading… {formatBytes(s.downloaded)}{s.total ? ` of ${formatBytes(s.total)}` : ''}
      </span>
    </div>
  );
}

/** Shown under the top bar when a new version is found (until "Later"). */
export function UpdateBanner() {
  const s = useUpdater((x) => x);
  const busy = s.phase === 'downloading' || s.phase === 'installing' || s.phase === 'restart-needed';
  if (!s.update || !(s.phase === 'available' || busy)) return null;
  if (s.phase === 'available' && s.dismissedVersion === s.update.version) return null;
  return (
    <section className="update-banner" aria-label="Update available" data-testid="update-banner">
      <div className="update-banner-text">
        <strong>Version {s.update.version} is available</strong>
        <span className="muted small"> (you have {s.update.currentVersion})</span>
        <Notes text={s.update.notes} />
        {busy ? <Progress s={s} /> : <p className="muted small">Your progress is saved first and stays on this computer.</p>}
      </div>
      {!busy && (
        <div className="button-row">
          <button className="btn primary" onClick={() => void updater.install()}>Update now</button>
          <button className="btn" onClick={updater.dismiss}>Later</button>
        </div>
      )}
    </section>
  );
}

/** The "Updates" card on the Settings screen. */
export function UpdatesCard() {
  const s = useUpdater((x) => x);
  const auto = useAppState((x) => x.settings.checkForUpdates);
  const supported = s.phase !== 'unsupported';
  const busy = s.phase === 'checking' || s.phase === 'downloading' || s.phase === 'installing' || s.phase === 'restart-needed';
  return (
    <section className="card" data-testid="updates-card">
      <h2>Updates</h2>
      <p>
        You have version <strong>{__APP_VERSION__}</strong>.
      </p>
      {!supported ? (
        <p className="muted">Updates are delivered through the desktop app. This browser version cannot update itself.</p>
      ) : (
        <>
          <label className="field check">
            <input type="checkbox" checked={auto} onChange={(e) => store.updateSettings({ checkForUpdates: e.target.checked })} />
            Check for updates when the app starts
          </label>
          <p className="muted small">
            The check asks GitHub, where new versions are published, whether there is a newer one. It sends no progress or personal data, only the
            normal details any web request includes, such as your IP address. When you are offline it is skipped.
          </p>
          <div className="button-row">
            <button className="btn" disabled={busy} onClick={() => void updater.check()}>
              {s.phase === 'checking' ? 'Checking…' : 'Check for updates now'}
            </button>
          </div>
          <div role="status" aria-live="polite">
            {s.phase === 'up-to-date' && <p className="form-ok">You have the latest version.</p>}
            {s.phase === 'error' && <p className="form-warning">{s.error}</p>}
            {(s.phase === 'available' || s.phase === 'downloading' || s.phase === 'installing' || s.phase === 'restart-needed') && s.update && (
              <div className="callout">
                <strong>Version {s.update.version} is available.</strong>
                <Notes text={s.update.notes} />
                {s.phase === 'available' ? (
                  <div className="button-row">
                    <button className="btn primary" onClick={() => void updater.install()}>Update now</button>
                  </div>
                ) : (
                  <Progress s={s} />
                )}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
