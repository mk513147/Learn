import { useMemo } from 'react';
import { modules } from '../../content/curriculum';
import { achievements, getActivity, getTopic, topics } from '../../content/registry';
import { navigate } from '../../app/router';
import { curriculum, useAppState } from '../../app/store';
import { dueReviews, levelFromXp, nodeState, weakTopics } from '../../engine/progress/engine';

/** Learning dashboard: what you know, what is fading, and where you struggle. */
export function ProfileScreen() {
  const progress = useAppState((s) => s.progress);
  const now = new Date();
  const level = levelFromXp(progress.xp);
  const reviews = dueReviews(progress, curriculum, now);
  const weak = weakTopics(progress, curriculum);

  const perModule = useMemo(
    () =>
      modules.map((m) => {
        const list = topics.filter((t) => t.moduleId === m.id);
        const mastered = list.filter((t) => nodeState(progress, t) === 'mastered').length;
        return { m, mastered, total: list.length, authored: list.filter((t) => t.lesson).length };
      }),
    [progress],
  );

  const upcoming = Object.entries(progress.topics)
    .filter(([, t]) => t.review && new Date(t.review.dueAt) > now)
    .sort(([, a], [, b]) => a.review!.dueAt.localeCompare(b.review!.dueAt))
    .slice(0, 6);

  const recentMistakes = [...progress.wrongAnswers].reverse().slice(0, 12);
  const notes = Object.entries(progress.topics).filter(([, t]) => t.note?.trim());
  const totalAttempts = Object.values(progress.activities).reduce((s, a) => s + a.attempts, 0);
  const hintsUsed = Object.values(progress.activities).reduce((s, a) => s + a.hintsUsed, 0);

  return (
    <div className="page profile">
      <header className="page-header">
        <h1>Your journey</h1>
        <p className="muted">Progress reflects demonstrated understanding: topics are mastered only by passing their practical work and assessments.</p>
      </header>

      <section className="stat-row" aria-label="Summary">
        <div className="stat"><span className="stat-value">{level.level}</span><span className="stat-label">Level</span><div className="meter"><span style={{ width: `${(level.intoLevel / level.levelSize) * 100}%` }} /></div><span className="muted small">{level.intoLevel}/{level.levelSize} XP to next</span></div>
        <div className="stat"><span className="stat-value">{progress.xp}</span><span className="stat-label">Total XP</span></div>
        <div className="stat"><span className="stat-value">{perModule.reduce((s, x) => s + x.mastered, 0)}</span><span className="stat-label">Skill points (topics mastered)</span></div>
        <div className="stat"><span className="stat-value">{totalAttempts}</span><span className="stat-label">Attempts</span></div>
        <div className="stat"><span className="stat-value">{hintsUsed}</span><span className="stat-label">Hints used</span></div>
      </section>

      <div className="profile-grid">
        <section className="card">
          <h2>Reviews due {reviews.length > 0 && <span className="badge">{reviews.length}</span>}</h2>
          {reviews.length === 0 ? (
            <p className="muted">Nothing due. Spaced reviews are scheduled after mastery (1, 3, 7, 16, 35 and 90 days); a failed review starts the cycle again.</p>
          ) : (
            <ul className="link-list">
              {reviews.map((t) => (
                <li key={t.id}>
                  <button className="link-button" onClick={() => navigate({ name: 'lesson', topicId: t.id })}>{t.title}</button>
                  <span className="muted"> — re-take its assessment</span>
                </li>
              ))}
            </ul>
          )}
          {upcoming.length > 0 && (
            <>
              <h3>Coming up</h3>
              <ul className="link-list">
                {upcoming.map(([id, t]) => (
                  <li key={id}>{getTopic(id)?.title} <span className="muted">— {new Date(t.review!.dueAt).toLocaleDateString()}</span></li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="card">
          <h2>Weak spots</h2>
          {weak.length === 0 ? (
            <p className="muted">No weak topics detected yet. They appear when you repeatedly answer wrongly, fail a review, or need the worked solution.</p>
          ) : (
            <ul className="link-list">
              {weak.slice(0, 8).map(({ topic, reasons }) => (
                <li key={topic.id}>
                  <button className="link-button" onClick={() => navigate({ name: 'lesson', topicId: topic.id })}>{topic.title}</button>
                  <span className="muted"> — {reasons.join('; ')}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card wide">
          <h2>Modules</h2>
          <ul className="module-progress">
            {perModule.map(({ m, mastered, total, authored }) => (
              <li key={m.id} style={{ ['--hue' as string]: m.hue }}>
                <span className="module-name">{m.order}. {m.title}</span>
                <div className="meter"><span style={{ width: `${(mastered / total) * 100}%` }} /></div>
                <span className="muted small">{mastered}/{total} mastered · {authored} authored</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card wide">
          <h2>Mistake journal</h2>
          {recentMistakes.length === 0 ? (
            <p className="muted">Wrong answers are recorded here so you can revisit them. None yet.</p>
          ) : (
            <table className="data-table">
              <thead><tr><th>When</th><th>Topic</th><th>Activity</th><th>Your answer</th></tr></thead>
              <tbody>
                {recentMistakes.map((w, i) => (
                  <tr key={i}>
                    <td>{new Date(w.at).toLocaleString()}</td>
                    <td>{getTopic(w.topicId)?.title ?? w.topicId}</td>
                    <td>{getActivity(w.topicId, w.activityId)?.title ?? w.activityId} · {w.questionId}</td>
                    <td><code>{w.answer}</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="card wide">
          <h2>Achievements</h2>
          <ul className="achievement-grid">
            {achievements.map((a) => {
              const at = progress.achievements[a.id];
              return (
                <li key={a.id} className={at ? 'earned' : 'locked'}>
                  <span className="achievement-icon" aria-hidden="true">{a.icon}</span>
                  <strong>{a.title}</strong>
                  <span className="muted small">{a.description}</span>
                  <span className="small">{at ? `Earned ${new Date(at).toLocaleDateString()}` : 'Not yet earned'}</span>
                </li>
              );
            })}
          </ul>
        </section>

        {notes.length > 0 && (
          <section className="card wide">
            <h2>My notes</h2>
            {notes.map(([id, t]) => (
              <article key={id} className="note-preview">
                <h3><button className="link-button" onClick={() => navigate({ name: 'lesson', topicId: id })}>{getTopic(id)?.title ?? id}</button></h3>
                <p>{t.note!.slice(0, 400)}{t.note!.length > 400 ? '…' : ''}</p>
              </article>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
