import { useState } from 'react';
import { curriculum, lessonErrors, lessons } from '../lessons.ts';
import { buildPlan, DEFAULT_SKIP, formatDate, localToday } from '../schedule/schedule.ts';
import { update, useProgress } from '../store.ts';

export function CurriculumScreen() {
  const s = useProgress();
  const plan = buildPlan({ ...s.settings, done: s.done, today: localToday() });
  return <main className="page wide">
    <h1>Curriculum</h1>
    <p className="lead">46 sessions and 4 catch-up days. Dates move forward by themselves if you miss a day.</p>
    {curriculum.blocks.map((b) => <section key={b.id} className="block"><h2>{b.title}</h2><ol className="sessions">
      {curriculum.sessions.filter((x) => x.block === b.id).flatMap((x) => {
        const u = plan.units.find((p) => p.id === `s${x.id}`)!;
        const status = u.done ? 'Finished' : s.sessions[x.id]?.startedAt ? 'In progress' : lessonErrors.has(x.id) ? 'File needs fixing' : lessons.has(x.id) ? 'Ready' : 'Not written yet';
        const open = lessons.has(x.id) || lessonErrors.has(x.id);
        const body = <><span className="n">{x.id}</span><span className="t"><strong>{x.title}</strong><span className="quiet">{x.topic}</span></span>
          <span className={`status ${u.done ? 'ok' : ''}`}>{status}</span><span className="date">{formatDate(u.date)}</span></>;
        const rows = [<li key={x.id}>{open ? <a href={`#/session/${x.id}`}>{body}</a> : <div>{body}</div>}</li>];
        if (x.id % 10 === 0) {
          const c = plan.units.find((p) => p.id === `c${x.id / 10}`)!;
          rows.push(<li key={'c' + x.id} className="catchup"><a href={`#/catchup/${x.id / 10}`}><span className="n" /><span className="t"><strong>Catch-up day</strong><span className="quiet">Unfinished or weak topics, or a day off</span></span><span className={`status ${c.done ? 'ok' : ''}`}>{c.done ? 'Finished' : ''}</span><span className="date">{formatDate(c.date)}</span></a></li>);
        }
        return rows;
      })}</ol></section>)}
    <Dates />
  </main>;
}

function Dates() {
  const s = useProgress();
  const [d, setD] = useState('');
  const { skip, start } = s.settings;
  const set = (p: Partial<typeof s.settings>) => update((x) => ({ settings: { ...x.settings, ...p } }));
  const plan = buildPlan({ ...s.settings, done: s.done, today: localToday() });
  return <section className="block dates" id="dates">
    <h2>Study dates</h2>
    <p>Weekends are always free. Add any other day you cannot study. Projected finish: <strong>{formatDate(plan.finish, true)}</strong>.</p>
    <div className="row"><label htmlFor="start">Start date</label><input id="start" type="date" value={start} onChange={(e) => e.target.value && set({ start: e.target.value })} /></div>
    <h3>Days off</h3>
    <ul className="chips">{[...skip].sort().map((x) => <li key={x}>{formatDate(x)} {x.slice(0, 4)}<button aria-label={`Remove ${formatDate(x, true)}`} onClick={() => set({ skip: skip.filter((y) => y !== x) })}>×</button></li>)}</ul>
    <form className="row" onSubmit={(e) => { e.preventDefault(); if (d && !skip.includes(d)) set({ skip: [...skip, d].sort() }); setD(''); }}>
      <label htmlFor="skip">Add a day off</label><input id="skip" type="date" value={d} onChange={(e) => setD(e.target.value)} /><button className="btn">Add</button>
      <button type="button" className="btn quiet-btn" onClick={() => set({ skip: [...DEFAULT_SKIP] })}>Restore the original list</button>
    </form>
  </section>;
}
