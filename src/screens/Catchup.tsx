// A catch-up day: finish what is open, practise what is weak, or take the day off.
import { useState } from 'react';
import { ExerciseView } from '../components/Exercise.tsx';
import { Timer } from '../components/Timer.tsx';
import { curriculum, exercisesOf, lessons, pickPractice, skillReport } from '../lessons.ts';
import { buildPlan, formatDate, localToday, type UnitId } from '../schedule/schedule.ts';
import { markDone, payTarget, useProgress } from '../store.ts';

export function CatchupScreen({ n }: { n: number }) {
  const s = useProgress();
  const id = `c${n}` as UnitId;
  const last = n * 10;
  const plan = buildPlan({ ...s.settings, done: s.done, today: localToday() });
  const past = [...lessons.values()].filter((l) => l.id <= last);
  const open = past.filter((l) => !s.done[`s${l.id}`]);
  const unsolved = past.flatMap((l) => exercisesOf(l).filter((e) => !s.exercises[e.id]?.solved && !s.exercises[`${e.id}~similar`]?.solved).map((e) => ({ l, e }))).filter(({ l }) => s.done[`s${l.id}`]);
  const weak = skillReport(s).filter((k) => k.label === 'Needs practice' || s.targets[k.id] > 0);
  const [items] = useState(() => {
    const skills = new Set(weak.map((k) => k.id));
    const first = skills.size ? pickPractice(s, last + 1, 6, skills) : [];
    return first.length ? first : pickPractice(s, last + 1, 6);
  });
  const [i, setI] = useState(0);
  const onTrack = !open.length && !unsolved.length && !weak.length;
  const done = s.done[id];
  return <main className="session">
    <header className="session-head"><div><p className="quiet small">After session {last}</p><h1>Catch-up day</h1></div>{!done && <Timer session={1000 + n} />}</header>
    <p className="lead">{done ? `Done. Next up: ${plan.next ? formatDate(plan.next.date, true) : 'nothing, you finished everything'}.`
      : onTrack ? 'You are on track, so today is yours. Take the day off, or do some optional practice below.' : 'Use this hour for whatever helps most. You do not have to do all of it.'}</p>
    {!done && <button className={onTrack ? 'btn primary' : 'btn'} onClick={() => markDone(id)}>{onTrack ? 'Take the day off' : 'Mark this day as done'}</button>}
    {open.length > 0 && <section className="block"><h2>Sessions to finish</h2><ul>{open.map((l) => <li key={l.id}><a href={`#/session/${l.id}`}>Session {l.id}: {l.title}</a></li>)}</ul></section>}
    {unsolved.length > 0 && <section className="block"><h2>Exercises still open</h2><ul>{unsolved.slice(0, 8).map(({ l, e }) => <li key={e.id}><a href={`#/session/${l.id}`}>{e.title}</a> <span className="quiet">session {l.id}</span></li>)}</ul>{unsolved.length > 8 && <p className="quiet">And {unsolved.length - 8} more.</p>}</section>}
    <section className="block"><h2>{weak.length ? 'Practice for your weaker topics' : 'Optional practice'}</h2>
      {weak.length > 0 && <p>{weak.map((k) => k.name).join(', ')}.</p>}
      {items.length > 0 && <>
        <nav className="dots" aria-label="Practice questions">{items.map((p, j) => <button key={p.id} className={`${s.exercises[p.id]?.solved ? 'solved' : ''} ${i === j ? 'on' : ''}`} aria-label={`Question ${j + 1}: ${curriculum.skills[p.skill]}`} onClick={() => setI(j)}>{j + 1}</button>)}</nav>
        <ExerciseView key={items[i].id} ex={items[i]} onSolved={() => payTarget(items[i].skill)} />
      </>}
    </section>
  </main>;
}
