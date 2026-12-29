import { clock } from '../components/Timer.tsx';
import { inline } from '../components/Markdown.tsx';
import { curriculum, lessons } from '../lessons.ts';
import { addDays, buildPlan, formatDate, localToday, nextStudyDay, type UnitId } from '../schedule/schedule.ts';
import { backupDue, exportBackup, markDone, sessionsDone, sessionState, useProgress } from '../store.ts';

export function TodayScreen() {
  const s = useProgress();
  const today = localToday();
  const plan = buildPlan({ ...s.settings, done: s.done, today });
  const next = plan.next;
  const n = next && next.id[0] === 's' ? Number(next.id.slice(1)) : null;
  const entry = n ? curriculum.sessions[n - 1] : null;
  const lesson = n ? lessons.get(n) : undefined;
  const st = n ? sessionState(s, n) : null;
  const isToday = next?.date === today;
  return <main className="page today">
    <p className="quiet">{formatDate(today, true)}</p>
    {!next && <><h1>You finished all 46 sessions.</h1><p>The playground and your notes stay here whenever you need them.</p></>}
    {next && entry && <>
      <h1>{entry.title}</h1>
      <p className="lead">Session {n} of 46. {entry.topic}</p>
      {lesson && <p className="story"><strong>{lesson.story.from}, {lesson.story.role}:</strong> {inline(lesson.story.text)}</p>}
      {lesson
        ? <div className="row start"><a className="btn primary big" href={`#/session/${n}`}>{st?.startedAt ? 'Resume' : 'Start'} session {n}</a><span className="quiet">{clock(st!.secondsLeft)} on the timer. You can pause it.</span></div>
        : entry.ready ? <div className="row start"><a className="btn" href={`#/session/${n}`}>This lesson file needs fixing. See what is wrong</a></div>
          : <p className="panel info">This session has not been written yet. Until then, practise in the <a href="#/playground">playground</a> or repeat an earlier session from the <a href="#/curriculum">curriculum</a>.</p>}
      {!isToday && <p className="quiet">This is planned for {formatDate(next.date, true)}. You can also start early.</p>}
    </>}
    {next && !entry && <Catchup id={next.id} />}
    <section className="facts">
      <div><span className="quiet">Sessions finished</span><strong>{sessionsDone(s)} of 46</strong></div>
      <div><span className="quiet">Projected finish</span><strong data-testid="finish">{formatDate(plan.finish, true)}</strong></div>
      <div><span className="quiet">After this one</span><strong>{next ? formatDate(nextStudyDay(addDays(next.date, 1), s.settings.skip)) : 'Done'}</strong></div>
    </section>
    {backupDue(s) && <div className="panel info row"><span>You have finished {sessionsDone(s) - s.backedUpAt} sessions since your last backup. Save a copy in case the browser is cleared.</span><button className="btn primary end" onClick={exportBackup}>Export backup</button></div>}
  </main>;
}

function Catchup({ id }: { id: UnitId }) {
  return <>
    <h1>Catch-up day</h1>
    <p className="lead">Use this hour for anything unfinished or shaky. If you are on track, take the day off.</p>
    <div className="row start"><a className="btn primary big" href={`#/catchup/${id.slice(1)}`}>Open catch-up day</a><button className="btn big" onClick={() => markDone(id)}>Take the day off</button></div>
  </>;
}
