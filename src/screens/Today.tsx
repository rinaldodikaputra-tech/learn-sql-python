// Today is the learner's place at the window on floor 23: the next case on one side, Jakarta on the other.
import { clock } from '../components/Timer.tsx';
import { caseName, curriculum, lessons } from '../lessons.ts';
import { buildPlan, formatDate, localToday } from '../schedule/schedule.ts';
import { backupDue, exportBackup, markDone, sessionsDone, sessionState, useProgress } from '../store.ts';
import { CityWindow } from '../world/City.tsx';
import { personOf, Says } from '../world/People.tsx';
import { lightAt, useNow } from '../world/time.ts';
import { doneCases } from './Session.tsx';

const LINKS = [['curriculum', 'Cases'], ['playground', 'Free practice'], ['notes', 'Notes'], ['progress', 'Progress']] as const;
const short = (d: string) => formatDate(d, true).replace(/ \d{4}$/, '');

export function TodayScreen() {
  const s = useProgress();
  const light = lightAt(useNow().getHours());
  const today = localToday();
  const plan = buildPlan({ ...s.settings, done: s.done, today });
  const next = plan.next;
  const n = next && next.id[0] === 's' ? Number(next.id.slice(1)) : null;
  const entry = n ? curriculum.sessions[n - 1] : null;
  const lesson = n ? lessons.get(n) : undefined;
  const done = doneCases(s);
  // The last case closed today, so its colleague can still answer.
  const justClosed = done.filter((d) => s.done[`s${d}`] === today).sort((a, b) => b - a).map((d) => lessons.get(d)).find((l) => l && l.kind !== 'test');
  const started = n ? Boolean(sessionState(s, n).startedAt) : false;
  const ready = Boolean(lesson || entry?.ready);
  return <main className="world" data-time={light}>
    <section className="scene split-view full desk">
      <div className="side">
        <nav className="places" aria-label="Main"><strong>Kancil</strong>{LINKS.map(([id, name]) => <a key={id} href={`#/${id}`}>{name}</a>)}</nav>
        <div className="case">
          {!next && <><h1>All 46 cases are closed</h1><p>Free practice and your notes stay here whenever you need them.</p></>}
          {next && n && entry && <>
            <p className="quiet">{entry.test ? `Case ${n}, a review and test` : `Case ${n} of 46`}</p>
            <h1>{caseName(n)}</h1>
            <p>{lesson?.case ? `${entry.title}. ` : ''}{entry.topic}.</p>
            {!ready && <p>This case has not been written yet. Until then, use free practice.</p>}
            {ready && <div className="row"><a className="btn primary big" href={`#/session/${n}`}>{!lesson ? 'See what is wrong with this file' : `${started ? 'Resume' : 'Open'} case ${n}`}</a>
              <span className="quiet">{next.date === today || started ? `${clock(sessionState(s, n).secondsLeft)} on the timer` : `Planned for ${short(next.date)}. You can start early.`}</span></div>}
          </>}
          {next && !n && <>
            <h1>Catch-up day</h1><p>Use this hour for anything unfinished or shaky. If you are on track, take the day off.</p>
            <div className="row"><a className="btn primary big" href={`#/catchup/${next.id.slice(1)}`}>Open catch-up day</a><button className="btn big" onClick={() => markDone(next.id)}>Take the day off</button></div>
          </>}
        </div>
        {justClosed ? <Says from={justClosed.story.from}>{justClosed.story.thanks ?? personOf(justClosed.story.from).thanks}</Says>
          : lesson && <Says from={lesson.story.from}>{personOf(lesson.story.from).hello}</Says>}
        <footer>
          <p>Projected finish <strong data-testid="finish">{formatDate(plan.finish, true)}</strong></p>
          {backupDue(s) && <p>{sessionsDone(s) - s.backedUpAt} cases since your last backup. <button className="link" onClick={exportBackup}>Export backup</button></p>}
        </footer>
      </div>
      <CityWindow done={done} next={n ?? undefined} />
    </section>
  </main>;
}
