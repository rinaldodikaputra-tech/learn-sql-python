// Everything the learner has done, kept in the browser and in backup files.
import { useSyncExternalStore } from 'react';
import { DEFAULT_SKIP, DEFAULT_START, localToday, UNITS, type UnitId } from './schedule/schedule.ts';

export interface ExerciseState { draft?: string; attempts: number; lastTried?: string; hints: number; solved: boolean; revealed: boolean }
export interface SessionState { step: number; item: number; startedAt: string; completedAt?: string; secondsLeft: number; warmup?: string[]; explain?: string }
export interface Note { id: string; session: number | null; title: string; text: string; updatedAt: string }
export interface Progress {
  app: 'kancil-coach'; version: 1;
  settings: { start: string; skip: string[]; theme: 'system' | 'light' | 'dark' };
  done: Partial<Record<UnitId, string>>;
  sessions: Record<number, SessionState>;
  exercises: Record<string, ExerciseState>;
  recall: Record<string, { right: number; wrong: number; lastWrong: boolean }>;
  notes: Note[];
  playground: { sql: string; python: string };
  /** Number of finished sessions when the last backup was made. */
  backedUpAt: number;
}
export const SESSION_SECONDS = 60 * 60;
const KEY = 'kancil-coach';

export const fresh = (): Progress => ({
  app: 'kancil-coach', version: 1,
  settings: { start: DEFAULT_START, skip: [...DEFAULT_SKIP], theme: 'system' },
  done: {}, sessions: {}, exercises: {}, recall: {}, notes: [],
  playground: { sql: 'SELECT *\nFROM users\nLIMIT 10', python: 'print("Hello")' }, backedUpAt: 0,
});

/** Accepts a saved or imported file only if it looks right. Returns null otherwise. */
export function parseProgress(text: string): Progress | null {
  try {
    const p = JSON.parse(text);
    const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
    const isDate = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(x));
    if (!isObj(p) || p.app !== 'kancil-coach' || p.version !== 1) return null;
    if (![p.settings, p.done, p.sessions, p.exercises, p.recall, p.playground].every(isObj) || !Array.isArray(p.notes)) return null;
    const s = p.settings as Record<string, unknown>;
    if (!isDate(s.start) || !Array.isArray(s.skip) || !s.skip.every(isDate)) return null;
    if (!Object.entries(p.done as object).every(([k, v]) => UNITS.includes(k as UnitId) && isDate(v))) return null;
    if (!p.notes.every((n: unknown) => isObj(n) && typeof n.id === 'string' && typeof n.text === 'string' && typeof n.title === 'string')) return null;
    return { ...fresh(), ...p } as Progress;
  } catch { return null; }
}

let state: Progress = fresh();
export let saveFailed = false;
const listeners = new Set<() => void>();
export function loadProgress() {
  const saved = localStorage.getItem(KEY);
  if (saved) {
    const p = parseProgress(saved);
    if (p) state = p; else localStorage.setItem(KEY + '-unreadable', saved); // never throw away data we cannot read
  }
}
export const getState = () => state;
export function setState(next: Progress) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); saveFailed = false; } catch { saveFailed = true; }
  listeners.forEach((f) => f());
}
export const update = (f: (s: Progress) => Partial<Progress>) => setState({ ...state, ...f(state) });
export const useProgress = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, getState);

const blankExercise: ExerciseState = { attempts: 0, hints: 0, solved: false, revealed: false };
export const exerciseState = (s: Progress, id: string) => s.exercises[id] ?? blankExercise;
export const updateExercise = (id: string, f: (e: ExerciseState) => Partial<ExerciseState>) =>
  update((s) => ({ exercises: { ...s.exercises, [id]: { ...exerciseState(s, id), ...f(exerciseState(s, id)) } } }));

export const sessionState = (s: Progress, n: number): SessionState => s.sessions[n] ?? { step: 0, item: 0, startedAt: '', secondsLeft: SESSION_SECONDS };
export const updateSession = (n: number, f: (e: SessionState) => Partial<SessionState>) =>
  update((s) => {
    const cur = sessionState(s, n);
    return { sessions: { ...s.sessions, [n]: { ...cur, startedAt: cur.startedAt || new Date().toISOString(), ...f(cur) } } };
  });
export const markDone = (id: UnitId) => update((s) => ({ done: { ...s.done, [id]: s.done[id] ?? localToday() } }));
export const sessionsDone = (s: Progress) => Object.keys(s.done).filter((k) => k[0] === 's').length;
export const backupDue = (s: Progress) => sessionsDone(s) - s.backedUpAt >= 5;

export function saveNote(note: Omit<Note, 'updatedAt'>) {
  update((s) => {
    const full = { ...note, updatedAt: new Date().toISOString() };
    const exists = s.notes.some((n) => n.id === note.id);
    return { notes: exists ? s.notes.map((n) => (n.id === note.id ? full : n)) : [full, ...s.notes] };
  });
}
export function exportBackup() {
  update((s) => ({ backedUpAt: sessionsDone(s) }));
  const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `learning-backup-${localToday()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
