import { useRef, useState } from 'react';
import { caseName, exercisesOf, lessons, PASS_MARK, skillReport, type SkillReport } from '../lessons.ts';
import { buildPlan, formatDate, localToday } from '../schedule/schedule.ts';
import { exportBackup, parseProgress, sessionsDone, setState, useProgress, type Progress } from '../store.ts';

const GROUPS: [SkillReport['label'], string][] = [['Needs practice', 'These come back in your warm-ups and on your catch-up days.'], ['Getting there', 'Mostly right, sometimes with a hint or a second try.'], ['Solid', 'Right at the first try, almost every time.'], ['Not started', 'These come later in the plan.']];

export function ProgressScreen() {
  const s = useProgress();
  const plan = buildPlan({ ...s.settings, done: s.done, today: localToday() });
  const skills = skillReport(s);
  const started = skills.some((k) => k.score !== null);
  const tests = Object.entries(s.tests).filter(([, t]) => t.results);
  const home = (id: string) => [...lessons.values()].find((x) => exercisesOf(x).some((e) => e.skill === id));
  return <main className="world"><div className="sheet progress-page">
    <h1>Progress</h1>
    <div className="columns">
      <div>
        {!started && <p className="intro">Your skills sort themselves into groups as you answer questions.</p>}
        {GROUPS.map(([label, about]) => { const list = skills.filter((k) => k.label === label); return list.length > 0 && <section key={label} className="group"><div><h2>{label}</h2><p className="quiet small">{about}</p></div>
          <ul>{list.map((k) => { const l = home(k.id); return <li key={k.id}>{l && label !== 'Not started' ? <a href={`#/session/${l.id}`}>{k.name}</a> : k.name}{k.answered > 0 && <span className="quiet small">{k.answered} {k.answered === 1 ? 'answer' : 'answers'}</span>}</li>; })}</ul></section>; })}
        {started && <p className="quiet small">Based on how many tries and hints each exercise took, and on your warm-up answers.</p>}
      </div>
      <aside>
        <dl className="facts">
          <div><dt>Cases closed</dt><dd>{sessionsDone(s)} of 46</dd></div>
          <div><dt>{plan.next ? 'Projected finish' : 'Finished on'}</dt><dd>{formatDate(plan.finish, true)}</dd></div>
          <div><dt>First plan</dt><dd>{formatDate(plan.originalFinish, true)}</dd></div>
        </dl>
        {tests.length > 0 && <section><h2>Tests</h2><dl className="facts">
          {tests.map(([k, t]) => <div key={k}><dt><a href={`#/session/${k}`}>{caseName(Number(k))}</a></dt><dd>{Math.round((t.score ?? 0) * 100)}%, {(t.score ?? 0) >= PASS_MARK ? 'passed' : 'extra practice added'}</dd></div>)}</dl></section>}
        <Backup />
      </aside>
    </div>
  </div></main>;
}

function Backup() {
  const s = useProgress();
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Progress | null>(null);
  const [msg, setMsg] = useState('');
  const read = async (f?: File) => {
    if (!f) return;
    const p = parseProgress(await f.text());
    setPending(p);
    setMsg(p ? '' : 'That file is not a backup from this app, or it is damaged. Nothing was changed.');
    if (input.current) input.current.value = '';
  };
  return <section id="backup">
    <h2>Backup</h2>
    <p>Your progress lives in this browser only. Export a file now and then, and keep it somewhere safe.</p>
    <div className="row"><button className="btn primary" onClick={exportBackup}>Export backup</button><button className="btn" onClick={() => input.current?.click()}>Import backup</button>
      <input ref={input} type="file" accept=".json,application/json" hidden data-testid="import" onChange={(e) => read(e.target.files?.[0])} /></div>
    {pending && <div className="panel warn"><p>This backup has {sessionsDone(pending)} closed cases and {pending.notes.length} notes. Importing replaces what is here now: {sessionsDone(s)} closed cases and {s.notes.length} notes.</p>
      <div className="row"><button className="btn primary" onClick={() => { setState(pending); setPending(null); setMsg('Backup imported.'); }}>Replace with this backup</button><button className="btn" onClick={() => setPending(null)}>Cancel</button></div></div>}
    {msg && <p role="status">{msg}</p>}
  </section>;
}
