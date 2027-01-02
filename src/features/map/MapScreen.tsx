import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { modules as allModules } from '../../content/curriculum';
import { getModule, getTopic, topics as allTopics } from '../../content/registry';
import { mapRoute, navigate } from '../../app/router';
import { useAppState } from '../../app/store';
import { activityKey, dueReviews, isReviewDue, nodeState } from '../../engine/progress/engine';
import { curriculum } from '../../app/store';
import { SkillMap, type SkillMapHandle } from './SkillMap';
import { TopicPanel } from './TopicPanel';
import { computeLayout, type MapLayout } from './layout';

/** The guided projects have a map of their own, behind the Projects tab. */
const modules = allModules.filter((m) => m.id !== 'proj');
const topics = allTopics.filter((t) => t.moduleId !== 'proj');
const onThisMap = (id: string) => topics.some((t) => t.id === id);

let layoutCache: MapLayout | null = null;
const getLayout = (): MapLayout => (layoutCache ??= computeLayout(modules, topics));

export function MapScreen({ topicId }: { topicId?: string }) {
  const mapRef = useRef<SkillMapHandle>(null);
  const showMinimap = useAppState((s) => s.settings.showMinimap);
  const progress = useAppState((s) => s.progress);
  const preview = useAppState((s) => s.settings.previewMode);
  const selected = topicId && onThisMap(topicId) ? topicId : undefined;

  const select = (id: string) => navigate({ name: 'map', topicId: id }, { replace: Boolean(selected) });
  const close = () => navigate({ name: 'map' }, { replace: true });

  useEffect(() => {
    if (!topicId || selected) return;
    if (getTopic(topicId)) navigate(mapRoute(topicId), { replace: true });
    else close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicId]);

  // Deep links (e.g. "See what unlocked") and selections from outside the visible
  // area bring the topic into view; clicking a node that is already visible does not move the map.
  useEffect(() => {
    if (selected) mapRef.current?.reveal(selected);
  }, [selected]);

  const states = useMemo(() => new Map(topics.map((t) => [t.id, nodeState(progress, t, preview)])), [progress, preview]);
  const now = useMemo(() => new Date(), [progress]);
  const fractionOf = (id: string) => {
    const required = getTopic(id)?.lesson?.masteryRequires ?? [];
    return required.filter((a) => progress.activities[activityKey(id, a)]?.passed).length / Math.max(1, required.length);
  };

  const stats = useMemo(() => {
    let mastered = 0;
    let available = 0;
    for (const s of states.values()) {
      if (s === 'mastered') mastered++;
      else if (s !== 'locked') available++;
    }
    return { mastered, available, reviews: dueReviews(progress, curriculum, new Date()).length };
  }, [progress, states]);

  return (
    <div className="map-screen">
      <SkillMap
        ref={mapRef}
        name="Knowledge map"
        nodeNoun="topics"
        viewportKey="code-odyssey:viewport"
        layout={getLayout()}
        states={states}
        fractionOf={fractionOf}
        reviewDue={(id) => isReviewDue(progress, id, now)}
        selectedId={selected}
        onSelect={select}
        showMinimap={showMinimap}
      />

      <div className="map-hud top-left">
        <MapSearch onPick={(id) => { mapRef.current?.flyTo(id); select(id); }} />
        <div className="map-stats" aria-live="polite">
          <span><b>{stats.mastered}</b> mastered</span>
          <span><b>{stats.available}</b> open</span>
          {stats.reviews > 0 && (
            <button className="link-button review-link" onClick={() => navigate({ name: 'profile' })}>
              <b>{stats.reviews}</b> review{stats.reviews > 1 ? 's' : ''} due
            </button>
          )}
        </div>
      </div>

      <MapControls map={mapRef}><Legend /></MapControls>

      {selected && (
        <TopicPanel
          key={selected}
          topicId={selected}
          onClose={close}
          onJump={(id) => { mapRef.current?.flyTo(id); select(id); }}
        />
      )}
    </div>
  );
}

/** The zoom buttons, with the legend of the map beside them. */
export function MapControls({ map, children }: { map: RefObject<SkillMapHandle | null>; children: ReactNode }) {
  return (
    <div className="map-hud bottom-left map-controls" role="toolbar" aria-label="Map controls">
      <button className="icon-button" onClick={() => map.current?.zoomBy(1.25)} aria-label="Zoom in" title="Zoom in (+)">+</button>
      <button className="icon-button" onClick={() => map.current?.zoomBy(0.8)} aria-label="Zoom out" title="Zoom out (−)">−</button>
      <button className="icon-button" onClick={() => map.current?.fit()} aria-label="Fit whole map" title="Fit whole map (0)">⤢</button>
      {children}
    </div>
  );
}

function Legend() {
  return (
    <div className="legend" aria-label="Legend">
      <span className="legend-item"><i className="dot state-locked" /> Locked</span>
      <span className="legend-item"><i className="dot state-available" /> Available</span>
      <span className="legend-item"><i className="dot state-in-progress" /> In progress</span>
      <span className="legend-item"><i className="dot state-mastered" /> Mastered</span>
      <span className="legend-item"><i className="dot outline" /> Outline only</span>
    </div>
  );
}

function MapSearch({ onPick }: { onPick(id: string): void }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return topics
      .map((t) => {
        const title = t.title.toLowerCase();
        const score = title.startsWith(q) ? 3 : title.includes(q) ? 2 : t.summary.toLowerCase().includes(q) ? 1 : 0;
        return { t, score };
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score || a.t.title.localeCompare(b.t.title))
      .slice(0, 8)
      .map((r) => r.t);
  }, [query]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) && !(e.target as HTMLElement)?.isContentEditable) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const pick = (id: string) => {
    onPick(id);
    setQuery('');
  };

  return (
    <div className="map-search" role="search">
      <input
        ref={inputRef}
        type="search"
        placeholder="Search topics…  ( / )"
        aria-label="Search topics"
        aria-controls="search-results"
        aria-expanded={results.length > 0}
        aria-activedescendant={results[active] ? `sr-${results[active]!.id}` : undefined}
        role="combobox"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActive((a) => Math.min(results.length - 1, a + 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => Math.max(0, a - 1));
          } else if (e.key === 'Enter' && results[active]) {
            pick(results[active]!.id);
          } else if (e.key === 'Escape') {
            setQuery('');
          }
        }}
      />
      {query.trim().length >= 2 && (
        <ul id="search-results" className="search-results" role="listbox">
          {results.length === 0 && <li className="search-empty">No topics match “{query}”.</li>}
          {results.map((t, i) => (
            <li
              key={t.id}
              id={`sr-${t.id}`}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'active' : ''}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(t.id);
              }}
            >
              <span className="sr-title">{t.title}</span>
              <span className="sr-module">{getModule(t.moduleId)?.shortTitle}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
