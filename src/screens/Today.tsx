// Today is the learner's desk on floor 23. Things on the desk are the way to everything else.
import { useEffect, useRef, useState } from 'react';
import { clock } from '../components/Timer.tsx';
import { curriculum, lessons } from '../lessons.ts';
import { buildPlan, formatDate, localToday, type UnitId } from '../schedule/schedule.ts';
import { backupDue, exportBackup, markDone, sessionsDone, sessionState, useProgress } from '../store.ts';
import { CaseWall, caseName } from '../world/CaseWall.tsx';
import { City } from '../world/City.tsx';
import { calm } from '../world/move.ts';
import { personOf, Portrait } from '../world/People.tsx';
import { LIGHTS, lightAt, useNow } from '../world/time.ts';
import { signOf } from './Session.tsx';

/** Fills the window like a photo, and keeps the desk itself in view. */
function useFit() {
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const fit = () => {
      const w = document.documentElement.clientWidth, h = innerHeight, k = Math.max(w / 1600, Math.min(h / 900, (w / 1600) * 1.08));
      stage.current?.style.setProperty('--k', String(k));
      stage.current?.style.setProperty('--y', `${h > 900 * k ? h - 900 * k : (h - 900 * k) * .6}px`);
    };
    fit(); addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, []);
  return stage;
}

export function TodayScreen() {
  const s = useProgress();
  const now = useNow();
  const stage = useFit();
  const [other, setOther] = useState(0);
  const today = localToday();
  const plan = buildPlan({ ...s.settings, done: s.done, today });
  const next = plan.next;
  const n = next && next.id[0] === 's' ? Number(next.id.slice(1)) : null;
  const entry = n ? curriculum.sessions[n - 1] : null;
  const lesson = n ? lessons.get(n) : undefined;
  const isToday = next?.date === today;
  const count = sessionsDone(s);
  const done = Object.keys(s.done).filter((k) => k[0] === 's').map((k) => Number(k.slice(1)));
  const real = lightAt(now.getHours());
  const light = LIGHTS[(LIGHTS.indexOf(real) + other) % 4];
  // The last case closed today, so its colleague can still be on the phone.
  const justClosed = done.filter((d) => s.done[`s${d}`] === today).sort((a, b) => b - a).map((d) => lessons.get(d)).find((l) => l && l.kind !== 'test');
  const started = n ? Boolean(sessionState(s, n).startedAt) : false;
  const from = justClosed?.story.from ?? lesson?.story.from ?? 'Tito';
  const lines = justClosed ? [justClosed.story.thanks ?? personOf(from).thanks]
    : lesson ? [firstLine(lesson.story.text), personOf(from).hello] : next ? ['Catch-up day today. Use it for anything unfinished or shaky.', 'If you are on track, take the day off.'] : ['46 cases. Every one closed.', 'The wall is yours. Come back whenever you need the tools.'];
  const look = (e: React.PointerEvent) => { if (calm()) return; stage.current?.style.setProperty('--mx', String(e.clientX / innerWidth - .5)); stage.current?.style.setProperty('--my', String(e.clientY / innerHeight - .5)); };

  return <main className="world desk" data-time={light} onPointerMove={look}>
    <div className="stage" ref={stage}>
      <div className="far"><City view="0 -120 1700 720" align="xMinYMax" sign={lesson ? signOf(lesson) : String(count).padStart(2, '0')} train /></div>
      <Room closed={count} />
      <svg className="steam" viewBox="40 -40 44 68" aria-hidden="true"><path d="M50 24q-10-14 0-26t0-26M74 22q-10-12 0-24t-2-22" stroke="#fff" strokeWidth="4" fill="none" opacity=".25" strokeLinecap="round" /></svg>
      <button className="clock" onClick={() => setOther(other + 1)} title="See the city at another time of day"><b>{now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</b><span>{formatDate(today, true).replace(/ \d{4}$/, '')}</span></button>

      <section className="phone" aria-label={`Messages from ${from}`}><div>
        <p className="who"><span className="face"><Portrait name={from} mood={justClosed ? 'happy' : 'calm'} /></span><span><b>{from}</b><br />{lessons.get(done.at(-1) ?? 0) && justClosed ? justClosed.story.role : personOf(from).role}</span></p>
        {lines.map((l) => <p className="msg" key={l}>{l}</p>)}
      </div></section>

      <section className="mon">
        {!next && <><h1>All 46 cases are closed</h1><p>Free practice and your notes stay here whenever you need them.</p></>}
        {next && n && entry && <>
          <p>{entry.test ? 'Review and test' : started ? `Case ${n} is open` : justClosed ? `Case ${justClosed.id} is closed. Next is case ${n}` : `Case ${n} of 46`}</p>
          <h1 className={caseName(n).length > 22 ? 'long' : ''}>{caseName(n)}</h1>
          <p>{lesson?.case ? `${entry.title}. ` : ''}{entry.topic}.</p>
          {!lesson && !entry.ready && <p>This case has not been written yet. Until then, use free practice.</p>}
          <div className="go">
            {(lesson || entry.ready) && <a className="btn primary big" href={`#/session/${n}`}>{!lesson ? 'See what is wrong with this file' : `${started ? 'Resume' : 'Open'} case ${n}`}</a>}
            <span>{isToday || started ? `${clock(sessionState(s, n).secondsLeft)} on the timer` : <>Planned for {formatDate(next.date, true).replace(/ \d{4}$/, '')}.<br />You can start early.</>}</span>
          </div></>}
        {next && !n && <Catchup id={next.id} />}
      </section>

      <a className="hot wall-link" href="#/curriculum"><h2>Case wall</h2><CaseWall done={done} mini /></a>
      <a className="hot cal" href="#/progress"><span>Projected finish</span><b>{Number(plan.finish.slice(8))}</b><span data-testid="finish" data-date={plan.finish}>{formatDate(plan.finish, true).replace(/^(\w+), \d+ /, '$1, ')}</span></a>
      <a className="hot keys" href="#/playground">Free practice</a>
      <a className="hot book" href="#/notes">My notes</a>
      {backupDue(s) && <div className="backup"><p>{count - s.backedUpAt} cases since your last backup. Save a copy in case the browser is cleared.</p><button className="btn" onClick={exportBackup}>Export backup</button></div>}
    </div>
  </main>;
}
const firstLine = (t: string) => t.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? t;

function Catchup({ id }: { id: UnitId }) {
  return <>
    <p>No new case today</p><h1>Catch-up day</h1>
    <p>Use this hour for anything unfinished or shaky. If you are on track, take the day off.</p>
    <div className="go"><a className="btn primary big" href={`#/catchup/${id.slice(1)}`}>Open catch-up day</a><button className="btn" onClick={() => markDone(id)}>Take the day off</button></div>
  </>;
}

const BINDERS = ['#1d6f78', '#c2452f', '#f0b429', '#e8e4d4', '#274b6d', '#7a3b52'];
/** Everything that is drawn and not clicked. The shelf and the plant grow with each closed case. */
function Room({ closed }: { closed: number }) {
  const leaf = (x: number, h: number, a: number, c: string, k: number) => closed >= k && <path key={k} d={`M${x} 0q${-h * .32} ${-h * .5} 0 ${-h} ${h * .32} ${h * .5} 0 ${h}Z`} fill={c} transform={`rotate(${a} ${x} 0)`} />;
  return <svg className="room" viewBox="0 0 1600 900" aria-hidden="true">
    <defs><linearGradient id="dk" x2="0" y2="1"><stop className="d1" /><stop className="d2" offset="1" /></linearGradient><radialGradient id="pool" cx=".5" cy=".2" r=".7"><stop stopColor="#ffdd96" stopOpacity=".85" /><stop offset="1" stopColor="#ffdd96" stopOpacity="0" /></radialGradient></defs>
    <g fill="var(--room)"><path d="M-200-900H1800V66H-200Z" /><path d="M500 60h16v560h-16ZM-200 60H22V620H-200Z" /></g><path d="M518 66V600M0 68H1600" stroke="var(--wallc)" strokeWidth="4" opacity=".55" />
    <path d="M1178-900H1900V640H1178Z" fill="var(--wallc)" /><path d="M1178-900h22V640h-22Z" fill="#000" opacity=".22" />
    <path d="M-200 590H1800V1300H-200Z" fill="url(#dk)" /><path d="M-200 590H1800V604H-200Z" fill="#fff" opacity=".13" />
    <g stroke="#000" opacity=".12" strokeWidth="2" fill="none"><path d="M0 660Q700 650 1600 668M0 742Q800 756 1600 738M0 830Q600 818 1600 836" /></g>
    <g className="beam"><path d="M40 604H470L330 900H-240Z" opacity=".3" /><path d="M560 604H1140L1240 900H470Z" opacity=".17" /></g>
    <ellipse className="pool" cx="880" cy="770" rx="520" ry="150" fill="url(#pool)" />
    <g><path d="M1212 548h360l10 12h-370Z" fill="#000" opacity=".28" /><path d="M1206 536h366v12h-366Z" fill="#6f4a2c" /><path d="M1206 536h366v3h-366Z" fill="#fff" opacity=".25" />
      {Array.from({ length: closed }, (_, i) => { const h = 50 + ((i * 7) % 4) * 4; return <g key={i}><path d={`M${1214 + i * 7.6} 536v-${h}h7v${h}Z`} fill={BINDERS[i % 6]} /><path d={`M${1216 + i * 7.6} ${536 - h + 8}h3v12h-3Z`} fill="#fff" opacity=".7" /></g>; })}</g>
    <path d="M1172 640 1164 400 1118 214" stroke="#141a1a" strokeWidth="9" fill="none" strokeLinejoin="round" /><circle cx="1164" cy="400" r="10" fill="#ffb52e" /><path d="M1140 196 1096 176 1010 226l74 44Z" fill="#141a1a" /><path className="bulb" d="M1010 226l74 44q-50 14-74-44Z" fill="#ffdd96" /><ellipse cx="1172" cy="650" rx="52" ry="11" fill="#141a1a" />
    <path className="cone" d="M1010 226 1084 270 1300 900H420Z" fill="#ffdd96" />
    <ellipse cx="835" cy="716" rx="215" ry="17" fill="#000" opacity=".35" /><path d="M790 640h90l10 62h-110Z" fill="#1a2222" /><path d="M700 700h270l14 13H686Z" fill="#2a3434" /><rect x="527" y="282" width="616" height="382" rx="9" fill="#070c0d" /><path d="M527 291q0-9 9-9h598q9 0 9 9v3H527Z" fill="#39484a" />
    <Kancil />
    <g transform="translate(52 586)"><ellipse cx="62" cy="150" rx="66" ry="13" fill="#000" opacity=".3" /><path d="M14 36H110l-8 104q-40 16-80 0Z" fill="#d7dcd2" /><path d="M14 36H110l-1 14H15Z" fill="#fff" opacity=".6" /><ellipse cx="62" cy="36" rx="48" ry="11" fill="#e9ede4" /><ellipse cx="62" cy="38" rx="41" ry="8" fill="#3a1e10" /><path d="M108 60q34-4 30 26-3 26-37 24" fill="none" stroke="#d7dcd2" strokeWidth="10" /><path d="M36 92q26-22 52 0-26 22-52 0Z" fill="none" stroke="#12616a" strokeWidth="3" /><circle cx="62" cy="92" r="5" fill="#12616a" /></g>
    <g transform="translate(905 742)"><path d="M6 14h208l18 56H-14Z" fill="#171e1e" /><path d="M6 14h208l2 6H4Z" fill="#46544f" />{[0, 1, 2].map((r) => <path key={r} d={`M${8 - r * 5} ${28 + r * 13}h${206 + r * 10}`} stroke="#33403d" strokeWidth="8" strokeDasharray="13 4" />)}</g>
    <g transform="translate(1198 556)"><path d="M14 128h176l14 14H6Z" fill="#000" opacity=".3" /><path d="M12 0h180l8 132H4Z" fill="#d8341f" /><path d="M16 26h172l6 102H10Z" fill="#fafaf4" /></g>
    <g transform="rotate(4 1300 765)"><path d="M1192 724h232v112H1192Z" fill="#000" opacity=".3" /><rect x="1180" y="714" width="240" height="112" rx="4" fill="#1f4f63" /><path d="M1180 718q0-4 4-4h16v112h-16q-4 0-4-4Z" fill="#153947" /><path d="M1398 714v112" stroke="#e5b04a" strokeWidth="5" /><path d="M1420 720l6 3v98l-6 3Z" fill="#f1ead6" /></g>
    <g transform="translate(1450 640)"><g transform="translate(60 112)">{leaf(0, 46, -28, '#3c8262', 0)}{leaf(0, 52, 24, '#2f6b50', 0)}{leaf(4, 88, 4, '#3c8262', 1)}{leaf(-6, 78, -48, '#25573f', 3)}{leaf(6, 84, 46, '#2f6b50', 6)}{leaf(-4, 122, -20, '#2f6b50', 10)}{leaf(6, 128, 22, '#25573f', 15)}{leaf(0, 150, 2, '#4a9a75', 21)}{leaf(-10, 96, -72, '#3c8262', 27)}{leaf(10, 100, 70, '#4a9a75', 33)}{leaf(0, 176, -10, '#3c8262', 40)}{closed >= 46 && <circle cx="-4" cy="-186" r="14" fill="#ff6a3d" />}</g>
      <path d="M10 120h100l-10 92H20Z" fill="#c4623a" /><path d="M4 108h112v20H4Z" fill="#d9794f" /></g>
  </svg>;
}
/** The mouse-deer from the old stories, who counts crocodiles and wins by thinking. */
const Kancil = () => <g transform="translate(588 200)"><g stroke="#7d4320" strokeWidth="4" strokeLinecap="round"><path d="M34 58 32 82M42 60 43 82M74 58 78 82M68 60 66 82" /></g><path d="M28 48Q34 30 58 30q26-1 28 18 0 16-16 17-22 4-36-1-8-6-6-16Z" fill="#a8602f" /><path d="M30 52 21 30l16-8 9 14Z" fill="#a8602f" /><path d="M-4 24Q4 8 20 8q18 0 19 14 0 12-14 13Q8 36-1 29q-4-2-3-5Z" fill="#b76d38" /><path d="M24 10Q30-8 40-4q2 10-8 18Z" fill="#8a4d25" /><path d="M17 9Q18-8 27-9q5 9-2 19Z" fill="#c9803f" /><path d="M27 37 33 58q12 8 30 8-18-6-26-32Z" fill="#f4e1c1" /><path d="M-1 29Q9 36 20 34q-8-8-20-7Z" fill="#f4e1c1" /><circle cx="-2" cy="24" r="3" fill="#1b0f08" /><circle cx="15" cy="20" r="4" fill="#1b0f08" /><circle cx="16.500" cy="18.500" r="1.300" fill="#fff" /><path d="M84 40q9-4 11 4-2 8-11 8Z" fill="#f4e1c1" /></g>;
