import { type ReactNode } from 'react';
import { caseName, type Lesson } from '../lessons.ts';
import { buildPlan, formatDate, localToday } from '../schedule/schedule.ts';
import { doneCases, useProgress } from '../store.ts';
import { CityWindow } from '../world/City.tsx';

/** The end of every case: its window lights up. */
export function CaseClosed({ lesson, children, again, onAgain }: { lesson: Lesson; children: ReactNode; again: string; onAgain: () => void }) {
  const s = useProgress();
  const plan = buildPlan({ ...s.settings, done: s.done, today: localToday() });
  const done = doneCases(s);
  const next = plan.next, n = next && next.id[0] === 's' ? Number(next.id.slice(1)) : null;
  return <main className="world" data-time="dusk">
    <section className="scene split-view full">
      <div className="side" data-testid="closed">
        <p className="quiet">{caseName(lesson.id)}</p>
        <h1>Case {lesson.id} is closed</h1>
        <p>{children}</p>
        <p>{next ? <>{n ? <>Next is case {n}, {caseName(n).replace(/[.?]$/, '')},</> : <>Next is a catch-up day</>} on <strong>{formatDate(next.date, true)}</strong>. Your projected finish is {formatDate(plan.finish, true)}.</> : 'That was the last case. Your page, your notes and every exercise stay here.'}</p>
        <div className="row"><a className="btn primary" href="#/today">Back to my desk</a><button className="btn" onClick={onAgain}>{again}</button></div>
        <p className="quiet small tower-note">{done.length === 46 ? 'All 46 windows in the tower are lit.' : `Each closed case lights a window in the tower: ${done.length} of 46. The top one is the question they all lead to: should the deposit reminder go to every new user?`}</p>
      </div>
      <CityWindow done={done} fresh={lesson.id} />
    </section>
  </main>;
}
