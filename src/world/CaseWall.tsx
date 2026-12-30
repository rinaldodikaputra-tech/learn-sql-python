// 46 cases on one thread that leads to one question. Small on the desk, large when a case is closed.
import { curriculum, lessons } from '../lessons.ts';

export const caseName = (n: number) => lessons.get(n)?.case ?? curriculum.sessions[n - 1]?.title ?? `Case ${n}`;
const W = 1300, H = 640;
/** The middle of the pin of each case, in a 1300 by 640 space. */
const spot = (i: number) => { const row = Math.floor(i / 9), c = i % 9, wob = ((i * 37) % 11) - 5; return { x: 72 + (row % 2 ? 8 - c : c) * 121 + wob, y: 74 + row * 118 + ((i * 53) % 13) - 6, tilt: (((i * 29) % 9) - 4) * .7 }; };
const END = { x: 1206, y: 300 };
const at = (i: number) => (i === 45 ? END : spot(i));
const thread = (from: number, to: number) => {
  let d = '';
  for (let i = from; i < to; i++) { const a = at(i), b = at(i + 1); d += `M${a.x} ${a.y - 34}Q${(a.x + b.x) / 2} ${Math.max(a.y, b.y) - 16} ${b.x} ${b.y - 34}`; }
  return d;
};
export function CaseWall({ done, fresh, mini }: { done: number[]; fresh?: number; mini?: boolean }) {
  const closed = new Set(done);
  const last = done.length ? Math.max(...done) : 0;
  return <div className={`wall ${mini ? 'mini' : ''}`}>
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true"><path d={thread(Math.max(0, last - 1), 45)} className="later" /><path d={thread(0, Math.max(0, last - 1))} className="thread" />
      {fresh && fresh < 46 && <path d={thread(fresh - 1, fresh)} className="thread new" pathLength="1" />}</svg>
    {Array.from({ length: 45 }, (_, i) => { const p = spot(i), n = i + 1, ok = closed.has(n);
      return <div key={n} className={`card ${ok ? 'closed' : ''} ${fresh === n ? 'fresh' : ''}`} style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%`, rotate: `${p.tilt}deg` }}>
        <b>{n}</b>{!mini && ok && <span>{caseName(n)}</span>}{fresh === n && <i>Closed</i>}</div>; })}
    <div className={`card end ${closed.has(46) ? 'closed' : ''}`} style={{ left: `${(END.x / W) * 100}%`, top: `${(END.y / H) * 100}%` }}><b>?</b>{!mini && <span>Should the reminder go to every new user?</span>}</div>
  </div>;
}
