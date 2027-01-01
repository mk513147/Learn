import { Component, lazy, Suspense, useEffect, type ErrorInfo, type ReactNode } from 'react';
import { MapScreen } from '../features/map/MapScreen';
import { ProjectsScreen } from '../features/map/ProjectsScreen';
import { LessonScreen } from '../features/lesson/LessonScreen';
import { levelFromXp } from '../engine/progress/engine';
import { mapRoute, navigate, parseRoute, useHash, type Route } from './router';
import { store, useAppState } from './store';
import { themeScheme } from './settings';
import { usePrefersReducedMotion } from '../ui/motion';
import { UpdateBanner } from '../features/updates/UpdateViews';

// Secondary screens are split out so the map (the first screen) loads fast.
const ActivityScreen = lazy(() => import('../features/activities/ActivityScreen').then((m) => ({ default: m.ActivityScreen })));
const ProfileScreen = lazy(() => import('../features/profile/ProfileScreen').then((m) => ({ default: m.ProfileScreen })));
const SettingsScreen = lazy(() => import('../features/settings/SettingsScreen').then((m) => ({ default: m.SettingsScreen })));

export function App() {
  const hash = useHash();
  const route = parseRoute(hash);
  const theme = useAppState((s) => s.settings.theme);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.scheme = themeScheme(theme);
    document.documentElement.dataset.motion = reduced ? 'reduced' : 'full';
  }, [theme, reduced]);

  // Warn before closing while a save is still pending or failing.
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (store.hasUnsavedChanges()) e.preventDefault();
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, []);

  return (
    <div className="app">
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
      <TopBar route={route} />
      <UpdateBanner />
      <Notices />
      <div id="main" className="app-main" tabIndex={-1}>
        <ScreenBoundary key={routeKey(route)}>
          <Suspense fallback={<div className="loading">Loading…</div>}>
            <Screen route={route} />
          </Suspense>
        </ScreenBoundary>
      </div>
    </div>
  );
}

function routeKey(r: Route): string {
  return r.name === 'activity' ? `${r.name}:${r.topicId}:${r.activityId}` : r.name === 'lesson' ? `${r.name}:${r.topicId}` : r.name;
}

function Screen({ route }: { route: Route }) {
  switch (route.name) {
    case 'map':
      return <MapScreen topicId={route.topicId} />;
    case 'projects':
      return <ProjectsScreen topicId={route.topicId} activityId={route.activityId} />;
    case 'lesson':
      return <LessonScreen topicId={route.topicId} />;
    case 'activity':
      return <ActivityScreen topicId={route.topicId} activityId={route.activityId} />;
    case 'profile':
      return <ProfileScreen />;
    case 'settings':
      return <SettingsScreen />;
    case 'not-found':
      return (
        <div className="center-message">
          <h1>Page not found</h1>
          <p className="muted">There is nothing at “{route.path}”.</p>
          <button className="btn primary" onClick={() => navigate({ name: 'map' })}>Go to the map</button>
        </div>
      );
  }
}

function TopBar({ route }: { route: Route }) {
  const xp = useAppState((s) => s.progress.xp);
  const saveStatus = useAppState((s) => s.saveStatus);
  const saveError = useAppState((s) => s.saveError);
  const storageKind = useAppState((s) => s.storageKind);
  const preview = useAppState((s) => s.settings.previewMode);
  const { level, intoLevel, levelSize } = levelFromXp(xp);
  // A lesson or activity belongs to the map it is shown on.
  const here = route.name === 'lesson' || route.name === 'activity' ? mapRoute(route.topicId).name : route.name;
  const tab = (name: Route['name'], label: string, target: Route) => (
    <button className={`nav-tab${here === name ? ' active' : ''}`} onClick={() => navigate(target)} aria-current={route.name === name ? 'page' : undefined}>
      {label}
    </button>
  );
  return (
    <header className="top-bar">
      <button className="brand" onClick={() => navigate({ name: 'map' })} aria-label="Code Odyssey — go to map">
        <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="8" cy="22" r="4" className="brand-dot a" />
          <circle cx="16" cy="10" r="5" className="brand-dot b" />
          <circle cx="25" cy="20" r="3.5" className="brand-dot c" />
          <path d="M8 22 L16 10 L25 20" className="brand-line" />
        </svg>
        <span>Code Odyssey</span>
      </button>
      <nav className="nav-tabs" aria-label="Main">
        {tab('map', 'Knowledge map', { name: 'map' })}
        {tab('projects', 'Projects', { name: 'projects' })}
        {tab('profile', 'Journey', { name: 'profile' })}
        {tab('settings', 'Settings', { name: 'settings' })}
      </nav>
      <div className="top-bar-right">
        {preview && (
          <button className="preview-badge" onClick={() => navigate({ name: 'settings' })} title="Every topic is open for testing. Turn it off in Settings.">
            Preview mode
          </button>
        )}
        <div className="level" title={`${xp} XP total`}>
          <span className="level-badge">Lv {level}</span>
          <div className="meter xp-meter" role="progressbar" aria-label="Progress to next level" aria-valuemin={0} aria-valuemax={levelSize} aria-valuenow={intoLevel}>
            <span style={{ width: `${(intoLevel / levelSize) * 100}%` }} />
          </div>
          <span className="xp-text">{xp} XP</span>
        </div>
        <SaveIndicator status={storageKind === 'memory' ? 'error' : saveStatus} error={storageKind === 'memory' ? 'Storage unavailable' : saveError} />
      </div>
    </header>
  );
}

function SaveIndicator({ status, error }: { status: string; error?: string }) {
  const label = status === 'saved' ? 'Saved' : status === 'saving' || status === 'unsaved' ? 'Saving…' : 'Not saved';
  return (
    <span className={`save-indicator ${status}`} role="status" title={error ?? 'Progress is saved locally on this computer'}>
      <i aria-hidden="true" />
      {label}
      {status === 'error' && error !== 'Storage unavailable' && (
        <button className="link-button" onClick={store.retrySave}>Retry</button>
      )}
    </span>
  );
}

function Notices() {
  const notices = useAppState((s) => s.notices);
  if (notices.length === 0) return null;
  return (
    <div className="notices" aria-live="polite">
      {notices.map((n) => (
        <div key={n.id} className={`notice tone-${n.tone}${n.toast ? ' toast' : ''}`} role={n.tone === 'error' ? 'alert' : 'status'}>
          <div>
            <strong>{n.title}</strong>
            {n.body && <p>{n.body}</p>}
          </div>
          <button className="icon-button" onClick={() => store.dismiss(n.id)} aria-label="Dismiss notification">×</button>
        </div>
      ))}
    </div>
  );
}

/** Contains rendering failures to one screen; the rest of the app keeps working. */
class ScreenBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Screen crashed', error, info.componentStack);
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="center-message">
        <h1>Something went wrong on this screen</h1>
        <p className="muted">Your progress is safe — it is saved separately. Error: {this.state.error.message}</p>
        <div className="button-row center">
          <button className="btn primary" onClick={() => { this.setState({ error: null }); navigate({ name: 'map' }); }}>Back to the map</button>
          <button className="btn" onClick={() => this.setState({ error: null })}>Try again</button>
        </div>
      </div>
    );
  }
}
