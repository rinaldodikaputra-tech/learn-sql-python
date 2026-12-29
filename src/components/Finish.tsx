import { buildPlan, formatDate, localToday, type UnitId } from '../schedule/schedule.ts';
import { markDone, useProgress } from '../store.ts';

export function Finish({ id }: { id: number }) {
  const progress = useProgress();
  const unit: UnitId = `s${id}`;
  const plan = buildPlan({ ...progress.settings, done: progress.done, today: localToday() });
  return <section className="finish">
    {progress.done[unit] ? <><h2>Session {id} is finished</h2>
      <p>{plan.next ? <>Next: {plan.next.id[0] === 's' ? `session ${plan.next.id.slice(1)}` : 'a catch-up day'} on {formatDate(plan.next.date, true)}. Projected finish: {formatDate(plan.finish, true)}.</> : 'That was the last one.'}</p>
      <a className="btn primary" href="#/today">Back to Today</a></>
      : <><p>Finish whenever you are ready. Anything left open stays available.</p>
        <button className="btn primary" onClick={() => markDone(unit)}>Finish session {id}</button></>}
  </section>;
}
