// A catch-up day: finish what is open, practise what is weak, or take the day off.
import { useState } from 'react';
import { ExerciseView } from '../components/Exercise.tsx';
import { Timer } from '../components/Timer.tsx';
import { TopBar } from '../components/TopBar.tsx';
import { caseName, curriculum, exercisesOf, lessons, pickPractice, skillReport } from '../lessons.ts';
import { buildPlan, formatDate, localToday, type UnitId } from '../schedule/schedule.ts';
import { doneCases, markDone, payTarget, useProgress } from '../store.ts';
import { CityWindow } from '../world/City.tsx';
import { moveTo } from '../world/move.ts';
import { lightAt, useNow } from '../world/time.ts';

export function CatchupScreen({ n }: { n: number }) {
  const s = useProgress();
  const light = lightAt(useNow().getHours());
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
  const [view, setView] = useState(0);
  const go = (to: number) => moveTo(() => { setView(to); scrollTo(0, 0); });
  const onTrack = !open.length && !unsolved.length && !weak.length;
  const done = s.done[id];
  return <main className="world" data-time={light}>
    <TopBar title={`Catch-up day after case ${last}`} label="Parts of this day" steps={items.length ? [{ name: 'Overview' }, { name: 'Practice' }] : [{ name: 'Overview' }]} at={view} go={go}>{!done && <Timer session={1000 + n} />}</TopBar>
    {view === 0 ? <section className="scene split-view">
      <div className="side catchup">
        <h1>{done ? 'Done for today' : onTrack ? 'Today is yours' : 'Catch-up day'}</h1>
        <p>{done ? `Next up: ${plan.next ? formatDate(plan.next.date, true) : 'nothing, you finished everything'}.`
          : onTrack ? 'You are on track. Take the day off, or do some practice.' : 'Use this hour for whatever helps most. You do not have to do all of it.'}</p>
        {done ? <div className="row"><a className="btn primary" href="#/today">Back to my desk</a></div>
          : <div className="row">
            {items.length > 0 && <button className={onTrack ? 'btn' : 'btn primary'} onClick={() => go(1)}>{weak.length ? 'Practise weaker topics' : 'Do some practice'}</button>}
            <button className={onTrack || !items.length ? 'btn primary' : 'btn'} onClick={() => markDone(id)}>{onTrack ? 'Take the day off' : 'Mark this day as done'}</button></div>}
        {weak.length > 0 && <section><h2>Practice for your weaker topics</h2><p>{weak.map((k) => k.name).join(', ')}.</p></section>}
        {open.length > 0 && <section><h2>Cases to finish</h2><ul>{open.map((l) => <li key={l.id}><a href={`#/session/${l.id}`}>Case {l.id}: {caseName(l.id)}</a></li>)}</ul></section>}
        {unsolved.length > 0 && <section><h2>Exercises still open</h2><ul>{unsolved.slice(0, 5).map(({ l, e }) => <li key={e.id}><a href={`#/session/${l.id}`}>{e.title}</a> <span className="quiet">case {l.id}</span></li>)}</ul>{unsolved.length > 5 && <p className="quiet">And {unsolved.length - 5} more.</p>}</section>}
      </div>
      <CityWindow done={doneCases(s)} next={plan.next?.id[0] === 's' ? Number(plan.next.id.slice(1)) : undefined} />
    </section>
      : <section className="scene investigate"><ExerciseView key={items[i].id} ex={items[i]} onSolved={() => payTarget(items[i].skill)}
        tabs={<nav className="dots" aria-label="Practice questions">{items.map((p, j) => <button key={p.id} className={`${s.exercises[p.id]?.solved ? 'solved' : ''} ${i === j ? 'on' : ''}`} aria-current={i === j ? 'true' : undefined} aria-label={`Question ${j + 1}: ${curriculum.skills[p.skill]}`} onClick={() => setI(j)}>{j + 1}</button>)}</nav>}
        foot={<>{i > 0 && <button className="btn" onClick={() => setI(i - 1)}>Previous</button>}
          {i < items.length - 1 ? <button className={s.exercises[items[i].id]?.solved ? 'btn primary' : 'btn'} onClick={() => setI(i + 1)}>Next question</button> : <button className="btn" onClick={() => go(0)}>Back to the overview</button>}</>} /></section>}
  </main>;
}
