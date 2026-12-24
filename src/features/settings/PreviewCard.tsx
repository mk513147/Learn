import { useState } from 'react';
import { checkPreviewPassword, previewPasswordIsSet } from '../../app/preview';
import { store, useAppState } from '../../app/store';

/** Testing feature: a password turns on preview mode, which opens every topic. */
export function PreviewCard() {
  const on = useAppState((s) => s.settings.previewMode);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const unlock = async () => {
    setError(null);
    setChecking(true);
    try {
      if (await checkPreviewPassword(password)) {
        setPassword('');
        store.updateSettings({ previewMode: true });
        store.notify({ tone: 'success', title: 'Preview mode on', body: 'Every topic in every module is now open.', toast: true });
      } else {
        setError('That password is not right.');
      }
    } catch {
      setError('The password could not be checked.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <section className="card">
      <h2>Preview mode</h2>
      {on ? (
        <>
          <p>Preview mode is on: every topic is open, even ones whose earlier topics are not mastered yet. Your progress is not changed.</p>
          <button
            className="btn"
            onClick={() => {
              store.updateSettings({ previewMode: false });
              store.notify({ tone: 'info', title: 'Preview mode off', body: 'Topics lock again until their earlier topics are mastered.', toast: true });
            }}
          >
            Turn off preview mode
          </button>
        </>
      ) : !previewPasswordIsSet() ? (
        <p className="muted">No preview password is set for this build.</p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void unlock();
          }}
        >
          <p className="muted">For testers: opens every topic in every module without changing your progress.</p>
          <label className="field">
            <span>Password</span>
            <input type="password" autoComplete="off" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <p className="form-warning" role="alert">{error}</p>}
          <div className="button-row">
            <button className="btn primary" type="submit" disabled={checking || !password}>
              {checking ? 'Checking…' : 'Unlock all topics'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
