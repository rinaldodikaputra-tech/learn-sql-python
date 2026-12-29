import { useEffect, useRef, useState } from 'react';
import { getState, sessionState, updateSession } from '../store.ts';

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
export function Timer({ session }: { session: number }) {
  const [left, setLeft] = useState(() => sessionState(getState(), session).secondsLeft);
  const [running, setRunning] = useState(true);
  const now = useRef(left);
  now.current = left;
  const save = () => updateSession(session, () => ({ secondsLeft: now.current }));
  useEffect(() => {
    if (!running) { save(); return; }
    const end = Date.now() + now.current * 1000;
    const t = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      now.current = s; setLeft(s);
      if (s % 10 === 0) save();
      if (s === 0) setRunning(false);
    }, 1000);
    return () => { clearInterval(t); save(); };
  }, [running]);
  return <div className="timer" role="timer" aria-label="Time left">
    <span className="time" data-testid="time">{clock(left)}</span>
    {left > 0 ? <button className="btn" onClick={() => setRunning(!running)}>{running ? 'Pause' : 'Resume'}</button>
      : <span className="quiet small">That was an hour. Stop here or carry on: your place is saved.</span>}
  </div>;
}
