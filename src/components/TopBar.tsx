// The two bars of the app: one for a case, a test or a catch-up day, and one for the places around the desk.
import type { ReactNode } from 'react';
import { update, useProgress } from '../store.ts';

interface Step { name: string; minutes?: number }
export function TopBar({ title, steps, at, go, label, locked, children }: { title: string; steps: Step[]; at: number; go: (i: number) => void; label: string; locked?: boolean; children?: ReactNode }) {
  return <header className="top">
    <a className="btn quiet-btn" href="#/today">Back to my desk</a>
    <h1>{title}</h1>
    <nav className="line" aria-label={label}>{steps.map(({ name, minutes }, i) =>
      <button key={name} className={i === at ? 'on' : ''} aria-current={i === at ? 'step' : undefined} disabled={locked} title={minutes ? `About ${minutes} minutes` : undefined} onClick={() => i !== at && go(i)}>{name}</button>)}</nav>
    {children}
  </header>;
}

export const PLACES = [['curriculum', 'Cases'], ['playground', 'Free practice'], ['notes', 'Notes'], ['progress', 'Progress']] as const;
export function PlacesBar({ here }: { here?: string }) {
  const { theme } = useProgress().settings;
  return <header className="top places-bar">
    <strong>Kancil</strong>
    <nav className="line" aria-label="Main"><a href="#/today">My desk</a>{PLACES.map(([id, name]) => <a key={id} href={`#/${id}`} className={here === id ? 'on' : ''} aria-current={here === id ? 'page' : undefined}>{name}</a>)}</nav>
    <label className="theme"><span className="quiet">Colours</span><select value={theme} onChange={(e) => update((s) => ({ settings: { ...s.settings, theme: e.target.value as typeof theme } }))}>
      <option value="system">Like my laptop</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
  </header>;
}
