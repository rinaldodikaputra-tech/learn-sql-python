// The one player behind every animation: play, pause, step, replay and skip.
import { useEffect, useState, type ReactNode } from 'react';

interface Props { title: string; frames: number; caption: (i: number) => string; children: (frame: number) => ReactNode; speed?: number }
export function Player({ title, frames, caption, children, speed = 1500 }: Props) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = frames - 1;
  useEffect(() => {
    if (!playing) return;
    if (i >= last) { setPlaying(false); return; }
    const t = setTimeout(() => setI((x) => x + 1), speed);
    return () => clearTimeout(t);
  }, [playing, i, last, speed]);
  const go = (n: number) => { setPlaying(false); setI(Math.min(last, Math.max(0, n))); };
  return <figure className="visual" data-frame={i} data-testid="visual">
    <figcaption><strong>{title}</strong></figcaption>
    {children(i)}
    <p className="caption" aria-live="polite">{caption(i)}</p>
    <div className="row controls">
      {i === last && !playing
        ? <button className="btn primary" onClick={() => { setI(0); setPlaying(true); }}>Replay</button>
        : <button className="btn primary" onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>}
      <button className="btn" onClick={() => go(i - 1)} disabled={i === 0}>Back</button>
      <button className="btn" onClick={() => go(i + 1)} disabled={i === last}>Next</button>
      <button className="btn quiet-btn" onClick={() => go(last)} disabled={i === last}>Skip to end</button>
      <span className="quiet small end">Step {i + 1} of {frames}</span>
    </div>
  </figure>;
}
