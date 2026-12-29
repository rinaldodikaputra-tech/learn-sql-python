import { useRef, useState } from 'react';
import { exercisesOf, lessons, PASS_MARK, skillReport } from '../lessons.ts';
import { buildPlan, formatDate, localToday } from '../schedule/schedule.ts';
import { exportBackup, parseProgress, sessionsDone, setState, useProgress, type Progress } from '../store.ts';

export function ProgressScreen() {
  const s = useProgress();
  const plan = buildPlan({ ...s.settings, done: s.done, today: localToday() });
  const skills = skillReport(s);
  const weak = skills.filter((k) => k.label === 'Needs practice');
  const started = skills.some((k) => k.score !== null);
  return <main className="page">
    <h1>Progress</h1>
    <section className="facts">
      <div><span className="quiet">Sessions finished</span><strong>{sessionsDone(s)} of 46</strong></div>
      <div><span className="quiet">Projected finish</span><strong>{formatDate(plan.finish, true)}</strong></div>
      <div><span className="quiet">First plan</span><strong>{formatDate(plan.originalFinish, true)}</strong></div>
    </section>
    <h2>Worth another look</h2>
    {weak.length ? <ul className="weak">{weak.map((k) => { const l = [...lessons.values()].find((x) => exercisesOf(x).some((e) => e.skill === k.id)); return <li key={k.id}>{l ? <a href={`#/session/${l.id}`}>{k.name}</a> : k.name}</li>; })}</ul>
      : <p className="quiet">{started ? 'Nothing right now. Weak topics appear here and come back in your warm-ups.' : 'Weak topics appear here once you have answered some questions.'}</p>}
    {Object.keys(s.tests).some((k) => s.tests[Number(k)].results) && <><h2>Tests</h2><table className="skills"><tbody>
      {Object.entries(s.tests).filter(([, t]) => t.results).map(([k, t]) => <tr key={k}><td><a href={`#/session/${k}`}>{lessons.get(Number(k))?.title ?? `Session ${k}`}</a></td><td>{Math.round((t.score ?? 0) * 100)}%, {(t.score ?? 0) >= PASS_MARK ? 'passed' : 'extra practice added'}</td></tr>)}
    </tbody></table></>}
    <h2>Skill by skill</h2>
    <table className="skills"><thead><tr><th>Skill</th><th>How it is going</th><th className="num">Answers so far</th></tr></thead><tbody>
      {skills.map((k) => <tr key={k.id}><td>{k.name}</td><td><span className="bar" aria-hidden="true"><span style={{ width: `${Math.round((k.score ?? 0) * 100)}%` }} /></span>{k.label}</td><td className="num">{k.answered || ''}</td></tr>)}
    </tbody></table>
    <p className="quiet small">Based on how many tries and hints each exercise took, and on your warm-up answers.</p>
    <Backup />
  </main>;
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
  return <section className="block" id="backup">
    <h2>Backup</h2>
    <p>Your progress lives in this browser only. Export a file now and then, and keep it somewhere safe.</p>
    <div className="row"><button className="btn primary" onClick={exportBackup}>Export backup</button><button className="btn" onClick={() => input.current?.click()}>Import backup</button>
      <input ref={input} type="file" accept=".json,application/json" hidden data-testid="import" onChange={(e) => read(e.target.files?.[0])} /></div>
    {pending && <div className="panel warn"><p>This backup has {sessionsDone(pending)} finished sessions and {pending.notes.length} notes. Importing replaces what is here now: {sessionsDone(s)} finished sessions and {s.notes.length} notes.</p>
      <div className="row"><button className="btn primary" onClick={() => { setState(pending); setPending(null); setMsg('Backup imported.'); }}>Replace with this backup</button><button className="btn" onClick={() => setPending(null)}>Cancel</button></div></div>}
    {msg && <p role="status">{msg}</p>}
  </section>;
}
