import { useEffect, useMemo, useRef } from 'react';
import { modules } from '../../content/curriculum';
import { topics } from '../../content/registry';
import { activityKey } from '../../engine/progress/engine';
import { navigate } from '../../app/router';
import { useAppState } from '../../app/store';
import { MapControls } from './MapScreen';
import { ProjectPanel } from './ProjectPanel';
import { buildProjectMap, nextProjectNode, projectName, projectNodeState, stepsDone, type ProjectMap, type ProjectNode } from './projects';
import { SkillMap, type SkillMapHandle } from './SkillMap';

let mapCache: ProjectMap | null = null;
const getProjectMap = (): ProjectMap =>
  (mapCache ??= buildProjectMap(topics.filter((t) => t.moduleId === 'proj'), modules.find((m) => m.id === 'proj')!.hue));

/** A map of the guided projects only: every project with all its steps. */
export function ProjectsScreen({ topicId, activityId }: { topicId?: string; activityId?: string }) {
  const map = getProjectMap();
  const mapRef = useRef<SkillMapHandle>(null);
  const progress = useAppState((s) => s.progress);
  const preview = useAppState((s) => s.settings.previewMode);
  const showMinimap = useAppState((s) => s.settings.showMinimap);

  const wanted = topicId && (activityId ? activityKey(topicId, activityId) : topicId);
  const selected = wanted ? map.nodeById.get(wanted) : undefined;
  const go = (n: ProjectNode | undefined, replace: boolean) => navigate({ name: 'projects', topicId: n?.project.id, activityId: n?.step?.id }, { replace });
  const select = (id: string) => go(map.nodeById.get(id), Boolean(selected));
  const close = () => go(undefined, true);

  useEffect(() => {
    if (wanted && !selected) close();
    else if (selected) mapRef.current?.reveal(selected.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted]);

  const states = useMemo(() => new Map(map.nodes.map((n) => [n.id, projectNodeState(progress, n, preview)])), [map, progress, preview]);
  const here = nextProjectNode(progress, map, preview);
  const projects = map.nodes.filter((n) => !n.step);
  const finished = projects.filter((n) => states.get(n.id) === 'mastered').length;

  return (
    <div className="map-screen">
      <SkillMap
        ref={mapRef}
        name="Projects map"
        nodeNoun="projects and steps"
        viewportKey="code-odyssey:projects-viewport"
        className="projects-map"
        layout={map.layout}
        states={states}
        fractionOf={(id) => {
          const n = map.nodeById.get(id)!;
          if (n.step) return progress.activities[id]?.bestScore ?? 0;
          const { done, total } = stepsDone(progress, map, n.project);
          return done / Math.max(1, total);
        }}
        hereId={here?.id}
        startRegionId={here?.project.id}
        selectedId={selected?.id}
        onSelect={select}
        showMinimap={showMinimap}
        coveredLeft={350}
      />

      <div className="map-hud top-left">
        <div className="projects-hud">
          <h1>Projects</h1>
          <p aria-live="polite"><b>{finished}</b> of {projects.length} finished</p>
          {here ? (
            <button className="btn primary wide" onClick={() => { mapRef.current?.flyTo(here.id); select(here.id); }}>
              {here.step ? `Continue: ${projectName(here.project)}` : `Start: ${projectName(here.project)}`}
            </button>
          ) : (
            <p className="muted">
              {finished === projects.length
                ? 'You finished every project. Well done!'
                : 'The next project opens when you finish the lessons it needs. Choose its big circle to see them.'}
            </p>
          )}
        </div>
      </div>

      <MapControls map={mapRef}><ProjectsLegend /></MapControls>

      {selected && <ProjectPanel key={selected.id} map={map} node={selected} states={states} onClose={close} onJump={(id) => { mapRef.current?.flyTo(id); select(id); }} />}
    </div>
  );
}

function ProjectsLegend() {
  return (
    <div className="legend" aria-label="Legend">
      <span className="legend-item"><i className="dot state-locked" /> Locked</span>
      <span className="legend-item"><i className="dot state-available" /> Open</span>
      <span className="legend-item"><i className="dot state-in-progress" /> Tried</span>
      <span className="legend-item"><i className="dot state-mastered" /> Done</span>
    </div>
  );
}
