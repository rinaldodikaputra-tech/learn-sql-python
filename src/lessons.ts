// The shape of lesson files, and the code that loads them from app/lessons.
import { loadScript } from './engines/assets.ts';
import type { Progress } from './store.ts';

export type Lang = 'sql' | 'python';
export interface Challenge {
  prompt: string; lang?: Lang; starter?: string; solution: string;
  /** SQL: row order matters / column names matter. */
  ordered?: boolean; checkNames?: boolean;
  /** Python: hidden tests that call check(name, actual, expected). */
  tests?: string;
  /** Shown after a correct answer. */
  why?: string;
  /** Common wrong answers. Automated tests confirm that each one fails. */
  wrong: { code: string; note: string }[];
}
export interface Exercise extends Challenge { id: string; skill: string; level: 'guided' | 'supported' | 'independent' | 'fix'; title: string; hints: [string, string, string]; similar: Challenge }
export type Recall = { id: string; skill: string; q: string; options: string[]; answer: number; why: string };
export interface Control { name: string; label: string; type: 'range' | 'choice'; min?: number; max?: number; step?: number; value: number | string; options?: { label: string; value: string }[]; unit?: 'idr' | 'number' }
export type VisualSpec =
  | { kind: 'select'; title: string; table: string; rowsSql: string; keep: string[]; rename?: Record<string, string>; limit?: number }
  | { kind: 'filter'; title: string; table: string; rowsSql: string; conditions: { label: string; sql: string }[]; keepSql: string; keepLabel: string };
export type Block =
  | { type: 'text'; md: string }
  | { type: 'terms'; items: [string, string][] }
  | { type: 'example'; title: string; lang: Lang; code: string; steps: [string, string][] }
  | { type: 'visual'; spec: VisualSpec }
  | { type: 'whatif'; title: string; ask: string; template: string; controls: Control[] }
  | { type: 'bigquery'; md: string }
  | { type: 'work'; md: string };
export interface Lesson {
  id: number; title: string; goal: string;
  story: { from: string; role: string; text: string };
  /** Only for session 1, which has nothing to recall yet. */
  warmup?: Recall[];
  learn: Block[];
  practice: Exercise[];
  apply: { exercise: Exercise; explain: { prompt: string; model: string } };
  recall: Recall[];
  /** Numbers quoted in the lesson text. Automated tests run each query to prove the number. */
  facts?: { sql: string; is: number | string }[];
  cheats: { title: string; code: string; note: string }[];
}
export interface CurriculumEntry { id: number; title: string; topic: string; block: string; test?: boolean; ready?: boolean }
export interface Curriculum { blocks: { id: string; title: string }[]; skills: Record<string, string>; sessions: CurriculumEntry[] }

declare global { interface Window { curriculum?: (c: Curriculum) => void; lesson?: (l: Lesson) => void } }

export let curriculum: Curriculum;
export const lessons = new Map<number, Lesson>();
/** Session number -> what is wrong with its file. */
export const lessonErrors = new Map<number, string>();

export function validateLesson(l: Lesson, id: number): string | null {
  if (l?.id !== id) return `the id inside the file should be ${id}`;
  if (!l.title || !l.story?.text || !l.learn?.length || !l.practice?.length || !l.apply?.exercise || !l.apply.explain || !l.recall?.length) return 'a required part is missing (title, story, learn, practice, apply or recall)';
  for (const e of [...l.practice, l.apply.exercise]) {
    if (!e.id || !e.prompt || !e.solution) return `an exercise is missing its id, prompt or solution (${e.id ?? 'no id'})`;
    if (e.hints?.length !== 3) return `exercise ${e.id} needs exactly 3 hints`;
    if (!e.similar?.solution) return `exercise ${e.id} needs a similar question`;
  }
  return null;
}
const file = (id: number) => `lessons/session-${String(id).padStart(2, '0')}.js`;

export async function loadLessons() {
  window.curriculum = (c) => { curriculum = c; };
  await loadScript('lessons/curriculum.js');
  if (!curriculum) throw new Error('The file lessons/curriculum.js has a mistake in it. Undo your last change to it, then refresh.');
  let current = 0;
  window.lesson = (l) => {
    const problem = validateLesson(l, current);
    if (problem) lessonErrors.set(current, problem); else lessons.set(current, l);
  };
  for (const s of curriculum.sessions.filter((x) => x.ready)) {
    current = s.id;
    try { await loadScript(file(s.id)); } catch { lessonErrors.set(s.id, 'the file is missing'); }
    if (!lessons.has(s.id) && !lessonErrors.has(s.id)) lessonErrors.set(s.id, 'the browser cannot read it. Often this is a missing quote, comma or bracket');
  }
}
export const lessonFile = file;

/** Five recall questions from earlier sessions. Wrong answers and weak skills come first. */
export function pickWarmup(s: Progress, session: number, count = 5): Recall[] {
  const own = lessons.get(session)?.warmup;
  if (own) return own;
  const earlier = [...lessons.values()].filter((l) => l.id < session);
  const weak = new Set<string>();
  for (const l of earlier) for (const e of [...l.practice, l.apply.exercise]) {
    const x = s.exercises[e.id];
    if (x && (x.revealed || x.attempts > 2)) weak.add(e.skill);
  }
  const score = (r: Recall, id: number) => {
    const h = s.recall[r.id];
    return (h?.lastWrong ? 100 : 0) + (weak.has(r.skill) ? 30 : 0) + (h ? 0 : 15) - (h?.right ?? 0) * 10 + id / 10;
  };
  return earlier.flatMap((l) => l.recall.map((r) => ({ r, p: score(r, l.id) }))).sort((a, b) => b.p - a.p).slice(0, count).map((x) => x.r);
}
export const findRecall = (id: string): Recall | undefined => {
  for (const l of lessons.values()) { const r = [...l.recall, ...(l.warmup ?? [])].find((x) => x.id === id); if (r) return r; }
};

export interface SkillReport { id: string; name: string; score: number | null; label: 'Not started' | 'Needs practice' | 'Getting there' | 'Solid'; answered: number }
export function skillReport(s: Progress): SkillReport[] {
  return Object.entries(curriculum.skills).map(([id, name]) => {
    const marks: number[] = [];
    for (const l of lessons.values()) {
      for (const e of [...l.practice, l.apply.exercise]) {
        const x = s.exercises[e.id];
        if (e.skill !== id || !x || (!x.attempts && !x.revealed)) continue;
        marks.push(x.revealed ? 0.3 : x.solved ? Math.max(0.5, 1 - 0.1 * (x.attempts - 1) - 0.15 * x.hints) : 0.2);
      }
      for (const r of l.recall) {
        const h = s.recall[r.id];
        if (r.skill === id && h) marks.push(h.lastWrong ? 0.2 : h.right / (h.right + h.wrong));
      }
    }
    const score = marks.length ? marks.reduce((a, b) => a + b, 0) / marks.length : null;
    return { id, name, score, answered: marks.length, label: score === null ? 'Not started' : score < 0.6 ? 'Needs practice' : score < 0.85 ? 'Getting there' : 'Solid' };
  });
}
