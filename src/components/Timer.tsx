import { useEffect, useRef, useState } from 'react';
import { getState, sessionState, updateSession } from '../store.ts';

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
interface Props { from: number; save: (left: number) => void; onZero?: () => void; label: string; done?: string }
/** Counts down, can be paused, and saves its place. */
export function Countdown({ from, save, onZero, label, done }: Props) {
  const [left, setLeft] = useState(from);
  const [running, setRunning] = useState(from > 0);
  const now = useRef(left);
  now.current = left;
  const cb = useRef({ save, onZero });
  cb.current = { save, onZero };
  useEffect(() => {
    if (!running) { cb.current.save(now.current); return; }
    const end = Date.now() + now.current * 1000;
    const t = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      now.current = s; setLeft(s);
      if (s % 10 === 0) cb.current.save(s);
      if (s === 0) { setRunning(false); cb.current.onZero?.(); }
    }, 1000);
    return () => { clearInterval(t); cb.current.save(now.current); };
  }, [running]);
  return <div className="timer" role="timer" aria-label={label}>
    <span className="time" data-testid="time">{clock(left)}</span>
    {left > 0 ? <button className="btn" onClick={() => setRunning(!running)}>{running ? 'Pause' : 'Resume'}</button>
      : done && <span className="quiet small">{done}</span>}
  </div>;
}
export function Timer({ session }: { session: number }) {
  return <Countdown label="Time left" from={sessionState(getState(), session).secondsLeft} save={(s) => updateSession(session, () => ({ secondsLeft: s }))}
    done="That was an hour. Stop here or carry on: your place is saved." />;
}
