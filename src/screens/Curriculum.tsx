// All 46 cases. The small window next to each one is its window in the tower.
import { useState } from 'react';
import { caseName, curriculum, lessonErrors, lessons } from '../lessons.ts';
import { buildPlan, DEFAULT_SKIP, formatDate, localToday } from '../schedule/schedule.ts';
import { doneCases, update, useProgress } from '../store.ts';
import { CityWindow } from '../world/City.tsx';
import { lightAt, useNow } from '../world/time.ts';

export function CurriculumScreen() {
  const s = useProgress();
  const plan = buildPlan({ ...s.settings, done: s.done, today: localToday() });
  const done = doneCases(s);
  const next = plan.next?.id[0] === 's' ? Number(plan.next.id.slice(1)) : undefined;
  return <main className="world" data-time={lightAt(useNow().getHours())}>
    <section className="scene split-view cases">
      <div className="side">
        <header><h1>46 cases</h1>
          <p>{done.length ? `${done.length} closed so far.` : 'Each case you close lights a window in the tower.'} {plan.next && 'If you miss a day, the dates move forward by themselves. '}<button className="link" onClick={() => document.getElementById('dates')?.scrollIntoView()}>Change my study dates</button></p></header>
        {curriculum.blocks.map((b) => <section key={b.id}><h2>{b.title}</h2><ol className="index">
          {curriculum.sessions.filter((x) => x.block === b.id).flatMap((x) => {
            const u = plan.units.find((p) => p.id === `s${x.id}`)!;
            const open = lessons.has(x.id) || lessonErrors.has(x.id);
            const status = u.done ? 'Closed' : lessonErrors.has(x.id) ? 'File needs fixing' : !open ? 'Not written yet' : s.sessions[x.id]?.startedAt ? 'In progress' : '';
            const body = <><span className={`window ${u.done ? 'lit' : x.id === next ? 'next' : ''}`} aria-hidden="true" /><span className="n">{x.id}</span>
              <span className="t"><strong>{caseName(x.id)}</strong><span className="quiet">{lessons.get(x.id)?.case ? x.title : x.topic}</span></span>
              <span className="when"><span>{formatDate(u.date)}</span>{status && <span className={u.done ? 'sr' : 'quiet'}>{status}</span>}</span></>;
            const rows = [<li key={x.id}>{open ? <a href={`#/session/${x.id}`}>{body}</a> : <div>{body}</div>}</li>];
            if (x.id % 10 === 0) {
              const c = plan.units.find((p) => p.id === `c${x.id / 10}`)!;
              rows.push(<li key={'c' + x.id}><a href={`#/catchup/${x.id / 10}`}><span /><span /><span className="t"><strong>Catch-up day</strong><span className="quiet">Unfinished or weak topics, or a day off</span></span><span className="when"><span>{formatDate(c.date)}</span>{c.done && <span className="quiet">Done</span>}</span></a></li>);
            }
            return rows;
          })}</ol></section>)}
        <Dates />
      </div>
      <CityWindow done={done} next={next} />
    </section>
  </main>;
}

function Dates() {
  const s = useProgress();
  const [d, setD] = useState('');
  const { skip, start } = s.settings;
  const set = (p: Partial<typeof s.settings>) => update((x) => ({ settings: { ...x.settings, ...p } }));
  const plan = buildPlan({ ...s.settings, done: s.done, today: localToday() });
  return <section className="dates" id="dates">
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
