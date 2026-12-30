// The shape of lesson files, and the code that loads them from app/lessons.
import { loadScript } from './engines/assets.ts';
import type { Progress } from './store.ts';

export type Lang = 'sql' | 'python';
/** Extra practice files (name to text), and Python that prepares Excel files or practice websites. Set for a whole lesson or for one question. */
export interface Extras { files?: Record<string, string>; setup?: string }
export interface Challenge extends Extras {
  prompt: string;
  /** 'choose' is a tick-the-right-ones question. Its answers are option numbers from 0, such as '0,2'. */
  lang?: Lang | 'choose'; options?: string[];
  starter?: string; solution: string;
  /** SQL: row order matters / column names matter. */
  ordered?: boolean; checkNames?: boolean;
  /** Python: hidden tests that call check(name, actual, expected). */
  tests?: string;
  /** Python: the variable to compare with the solution's, row by row. */
  table?: string;
  /** Shown after a correct answer. */
  why?: string;
  /** Common wrong answers. Automated tests confirm that each one fails. */
  wrong: { code: string; note: string }[];
}
export interface Exercise extends Challenge { id: string; skill: string; level: 'guided' | 'supported' | 'independent' | 'fix'; title: string; hints: [string, string, string]; similar: Challenge; says?: Says; clip?: string }
/** A colleague reacts to a right answer. */
export interface Says { from: string; text: string }
/** A question that can be shown on its own. Hints and the similar question are optional here. */
export type PracticeItem = Challenge & { id: string; skill: string; title: string; level?: Exercise['level']; hints?: [string, string, string]; similar?: Challenge; says?: Says; /** After a right answer, rows with the same value in this column move together. */ clip?: string };
/** A test question. "session" is where the topic was taught. */
export type TestItem = Challenge & { id: string; skill: string; title: string; session: number };
export type Recall = { id: string; skill: string; q: string; options: string[]; answer: number; why: string };
export interface Control { name: string; label: string; type: 'range' | 'choice'; min?: number; max?: number; step?: number; value: number | string; options?: { label: string; value: string }[]; unit?: 'idr' | 'number' }
export type VisualSpec =
  | { kind: 'select'; title: string; table: string; rowsSql: string; keep: string[]; rename?: Record<string, string>; limit?: number }
  | { kind: 'filter'; title: string; table: string; rowsSql: string; conditions: { label: string; sql: string }[]; keepSql: string; keepLabel: string }
  | { kind: 'sort'; title: string; table: string; rowsSql: string; by: { col: string; desc?: boolean }[]; limit?: number }
  | { kind: 'group'; title: string; table: string; rowsSql: string; by: string; aggs: { label: string; sql: string }[]; having?: { label: string; sql: string } }
  | { kind: 'join'; title: string; type: 'inner' | 'left'; left: { name: string; sql: string }; right: { name: string; sql: string }; leftKey: string; rightKey: string; keep: { left: string[]; right: string[] }; ending: string }
  | { kind: 'window'; title: string; table: string; rowsSql: string; partition?: string; order: string; desc?: boolean; label: string; sql: string; uses: 'so-far' | 'previous' | 'rank' | number; keepFirst?: string }
  /** Runs Python code line by line. "notes" adds a sentence to a line number. */
  | ({ kind: 'steps'; title: string; code: string; notes?: Record<number, string> } & Extras);
export type Block =
  | { type: 'text'; md: string }
  | { type: 'terms'; items: [string, string][] }
  | ({ type: 'example'; title: string; lang: Lang; code: string; steps: [string, string][] } & Extras)
  | { type: 'visual'; spec: VisualSpec }
  | ({ type: 'whatif'; title: string; ask: string; lang?: Lang; template: string; controls: Control[] } & Extras)
  | { type: 'bigquery'; md: string }
  | { type: 'work'; md: string };
interface Common extends Extras {
  /** The language of every question that does not name one. */
  lang?: Lang;
  id: number; title: string; goal: string;
  /** The name of the case, and what the colleague writes back when it is closed. Both are optional. */
  case?: string;
  story: { from: string; role: string; text: string; thanks?: string };
  recall: Recall[];
  /** Numbers quoted in the lesson text. Automated tests run each query to prove the number. */
  facts?: { sql?: string; py?: string; is: number | string | boolean }[];
  cheats: { title: string; code: string; note: string }[];
}
export interface TestLesson extends Common { kind: 'test'; review: Block[]; test: TestItem[] }
export interface NormalLesson extends Common {
  kind?: undefined;
  /** Only for session 1, which has nothing to recall yet. */
  warmup?: Recall[];
  learn: Block[];
  practice: Exercise[];
  /** "template" fills the text box to start with. "to" is who the message is for, if it is not the person who sent the case. */
  apply: { exercise: Exercise; explain: { prompt: string; model: string; template?: string; to?: string } };
}
export type Lesson = NormalLesson | TestLesson;
export const TEST_SECONDS = 35 * 60;
export const PASS_MARK = 0.8;
/** All exercises of a normal session. Test sessions have none. */
export const exercisesOf = (l: Lesson): Exercise[] => (l.kind === 'test' ? [] : [...l.practice, l.apply.exercise]);
export interface CurriculumEntry { id: number; title: string; topic: string; block: string; test?: boolean; ready?: boolean }
export interface Curriculum { blocks: { id: string; title: string }[]; skills: Record<string, string>; sessions: CurriculumEntry[] }

declare global { interface Window { curriculum?: (c: Curriculum) => void; lesson?: (l: Lesson) => void } }

export let curriculum: Curriculum;
export const lessons = new Map<number, Lesson>();
/** Session number -> what is wrong with its file. */
export const lessonErrors = new Map<number, string>();

export function validateLesson(l: Lesson, id: number): string | null {
  if (l?.id !== id) return `the id inside the file should be ${id}`;
  if (l.kind === 'test') {
    if (!l.title || !l.story?.text || !l.review?.length || !l.test?.length) return 'a required part is missing (title, story, review or test)';
    const bad = l.test.find((t) => !t.id || !t.prompt || !t.solution);
    return bad ? `a test question is missing its id, prompt or solution (${bad.id ?? 'no id'})` : null;
  }
  if (!l.title || !l.story?.text || !l.learn?.length || !l.practice?.length || !l.apply?.exercise || !l.apply.explain || !l.recall?.length) return 'a required part is missing (title, story, learn, practice, apply or recall)';
  for (const e of [...l.practice, l.apply.exercise]) {
    if (!e.id || !e.prompt || !e.solution) return `an exercise is missing its id, prompt or solution (${e.id ?? 'no id'})`;
    if (e.hints?.length !== 3) return `exercise ${e.id} needs exactly 3 hints`;
    if (!e.similar?.solution) return `exercise ${e.id} needs a similar question`;
  }
  return null;
}
const file = (id: number) => `lessons/session-${String(id).padStart(2, '0')}.js`;

/** Gives every question and example the language and practice files of its lesson. */
function shareExtras(l: Lesson) {
  const give = (x: Extras & { lang?: string }) => { x.lang ??= l.lang; if (l.files) x.files = { ...l.files, ...x.files }; x.setup ??= l.setup; };
  if (l.kind === 'test') l.test.forEach(give);
  for (const e of exercisesOf(l)) {
    give(e);
    e.similar.lang ??= e.lang; e.similar.files ??= e.files; e.similar.setup ??= e.setup;
  }
  for (const b of l.kind === 'test' ? l.review : l.learn) { if (b.type === 'example' || b.type === 'whatif') give(b); if (b.type === 'visual' && b.spec.kind === 'steps') give(b.spec as Extras); }
}

export async function loadLessons() {
  window.curriculum = (c) => { curriculum = c; };
  await loadScript('lessons/curriculum.js');
  if (!curriculum) throw new Error('The file lessons/curriculum.js has a mistake in it. Undo your last change to it, then refresh.');
  let current = 0;
  window.lesson = (l) => {
    const problem = validateLesson(l, current);
    if (problem) { lessonErrors.set(current, problem); return; }
    shareExtras(l);
    lessons.set(current, l);
  };
  for (const s of curriculum.sessions.filter((x) => x.ready)) {
    current = s.id;
    try { await loadScript(file(s.id)); } catch { lessonErrors.set(s.id, 'the file is missing'); }
    if (!lessons.has(s.id) && !lessonErrors.has(s.id)) lessonErrors.set(s.id, 'the browser cannot read it. Often this is a missing quote, comma or bracket');
  }
}
export const lessonFile = file;

/** Skills where an exercise needed the solution or many tries. */
function weakSkills(s: Progress, before: number): Set<string> {
  const weak = new Set<string>(Object.keys(s.targets).filter((k) => s.targets[k] > 0));
  for (const l of lessons.values()) if (l.id < before) for (const e of exercisesOf(l)) {
    const x = s.exercises[e.id];
    if (x && (x.revealed || x.attempts > 2)) weak.add(e.skill);
  }
  return weak;
}
/** Extra questions from sessions before this one: the "similar" question of each exercise. */
export function practicePool(before: number): PracticeItem[] {
  return [...lessons.values()].filter((l) => l.id < before).flatMap((l) => exercisesOf(l).map((e) => ({ ...e.similar, id: `${e.id}~similar`, skill: e.skill, title: e.title })));
}
export const findPractice = (id: string) => practicePool(Infinity).find((p) => p.id === id);
/** Unsolved questions first, and skills that need work before the others. */
export function pickPractice(s: Progress, before: number, count: number, skills?: Set<string>): PracticeItem[] {
  const weak = weakSkills(s, before);
  const score = (p: PracticeItem) => (s.exercises[p.id]?.solved ? -100 : 0) + (s.targets[p.skill] ? 50 : 0) + (weak.has(p.skill) ? 20 : 0);
  return practicePool(before).filter((p) => !skills || skills.has(p.skill)).map((p) => ({ p, n: score(p) })).sort((a, b) => b.n - a.n).slice(0, count).map((x) => x.p);
}

/** Warm-up questions from earlier sessions, as ids. Wrong answers and weak skills come first. */
export function pickWarmup(s: Progress, session: number): string[] {
  const own = lessons.get(session);
  if (own && own.kind !== 'test' && own.warmup) return own.warmup.map((r) => r.id);
  const earlier = [...lessons.values()].filter((l) => l.id < session);
  const weak = weakSkills(s, session);
  const targets = new Set(Object.keys(s.targets).filter((k) => s.targets[k] > 0));
  // One short query: after a failed test, and always from session 21 so that SQL stays fresh.
  const code = targets.size ? pickPractice(s, session, 1, targets) : [];
  if (session >= 21 && !code.some((c) => c.lang !== 'python' && c.lang !== 'choose')) {
    const short = pickPractice(s, 21, Infinity).filter((c) => (c.lang ?? 'sql') === 'sql' && c.solution.length <= 200);
    // Start at a different place each session, so the same question does not come back every day.
    const fresh = short.filter((c) => !s.exercises[c.id]?.solved);
    code.push(...(fresh.length ? fresh.slice(0, 1) : short.length ? [short[(session * 7) % short.length]] : []));
  }
  const score = (r: Recall, id: number) => {
    const h = s.recall[r.id];
    return (h?.lastWrong ? 100 : 0) + (targets.has(r.skill) ? 60 : 0) + (weak.has(r.skill) ? 30 : 0) + (h ? 0 : 15) - (h?.right ?? 0) * 10 + id / 10;
  };
  const recall = earlier.flatMap((l) => l.recall.map((r) => ({ r, p: score(r, l.id) }))).sort((a, b) => b.p - a.p).slice(0, code.length > 1 ? 2 : code.length ? 3 : 5);
  return [...recall.map((x) => x.r.id), ...code.map((c) => `code:${c.id}`)];
}
export const findRecall = (id: string): Recall | undefined => {
  for (const l of lessons.values()) { const r = [...l.recall, ...((l.kind !== 'test' && l.warmup) || [])].find((x) => x.id === id); if (r) return r; }
};

export interface SkillReport { id: string; name: string; score: number | null; label: 'Not started' | 'Needs practice' | 'Getting there' | 'Solid'; answered: number }
export function skillReport(s: Progress): SkillReport[] {
  return Object.entries(curriculum.skills).map(([id, name]) => {
    const marks: number[] = [];
    for (const l of lessons.values()) {
      for (const e of exercisesOf(l)) {
        const x = s.exercises[e.id];
        if (e.skill !== id || !x || (!x.attempts && !x.revealed)) continue;
        marks.push(x.revealed ? 0.3 : x.solved ? Math.max(0.5, 1 - 0.1 * (x.attempts - 1) - 0.15 * x.hints) : 0.2);
      }
      if (l.kind === 'test') for (const t of l.test) {
        const r = s.tests[l.id]?.results;
        if (t.skill === id && r) marks.push(r[t.id] ? 1 : 0.2);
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

/** The name of a case: its own name, or the title of the session. */
export const caseName = (n: number) => lessons.get(n)?.case ?? curriculum.sessions[n - 1]?.title ?? `Case ${n}`;
