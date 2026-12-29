// Runs learner code and checks answers. Used by the screens and by the automated lesson tests.
import { checkChoice } from './checker/choice.ts';
import { checkSql, type Table } from './checker/sql.ts';
import { explainPyError, explainSqlError } from './checker/explain.ts';
import { guardSql } from './checker/statement.ts';
import type { Feedback, RunOutput } from './components/Output.tsx';
import { StoppedError } from './engines/assets.ts';
import { runPython, type PyOptions } from './engines/python.ts';
import { runSql } from './engines/sql.ts';
import type { Challenge, Lang } from './lessons.ts';

export async function runCode(lang: Lang, code: string, o: PyOptions = {}): Promise<RunOutput> {
  try {
    if (lang === 'sql') {
      const blocked = guardSql(code);
      if (blocked) return { kind: 'note', message: blocked };
      return { kind: 'sql', result: await runSql(code) };
    }
    if (!code.trim()) return { kind: 'note', message: 'There is no code to run yet.' };
    const result = await runPython(code, o);
    return result.error ? { kind: 'error', error: explainPyError(result.error), printed: result.stdout } : { kind: 'python', result };
  } catch (e) {
    if (e instanceof StoppedError) return { kind: 'stopped', message: e.message };
    const raw = e instanceof Error ? e.message : String(e);
    return { kind: 'error', error: lang === 'sql' ? explainSqlError(raw, code) : { title: 'Python could not start', help: 'Refresh the page. If it keeps happening, check that the whole app folder was unzipped.', raw } };
  }
}

export interface Verdict { out: RunOutput; pass: boolean; feedback?: Feedback }
/** The model solution always gives the same result, so it runs once per question. A failed run is not kept. */
const wanted = new WeakMap<Challenge, Promise<Table>>();
function expected(ch: Challenge, run: () => Promise<Table>): Promise<Table> {
  let p = wanted.get(ch);
  if (!p) { p = run(); wanted.set(ch, p); p.catch(() => wanted.delete(ch)); }
  return p;
}

export async function checkAnswer(ch: Challenge, code: string): Promise<Verdict> {
  if (ch.lang === 'choose') {
    const result = checkChoice(code, ch.solution);
    return { out: { kind: 'choose' }, pass: result.pass, feedback: result.pass ? undefined : { kind: 'choose', message: result.message } };
  }
  const lang = ch.lang ?? 'sql';
  const extras = { files: ch.files, setup: ch.setup };
  const out = await runCode(lang, code, { ...extras, tests: ch.tests, get: ch.table, filesOut: true });
  if (out.kind === 'sql') {
    if (out.result.cut) return { out, pass: false };
    const check = checkSql(out.result, await expected(ch, () => runSql(ch.solution)), ch);
    return { out, pass: check.pass, feedback: check.pass ? undefined : { kind: 'sql', check } };
  }
  if (out.kind === 'python') {
    const testsPass = out.result.tests.every((t) => t.ok);
    if (ch.table) {
      if (!out.result.got) return { out, pass: false, feedback: { kind: 'choose', message: `Save your answer in a variable called ${ch.table}, exactly like that.` } };
      const want = await expected(ch, async () => (await runPython(ch.solution, { ...extras, get: ch.table })).got!);
      const check = checkSql(out.result.got, want, ch);
      if (!check.pass) return { out, pass: false, feedback: { kind: 'sql', check, python: true } };
    }
    const pass = testsPass && (Boolean(ch.table) || out.result.tests.length > 0);
    return { out, pass, feedback: pass ? undefined : { kind: 'python', tests: out.result.tests } };
  }
  return { out, pass: false };
}
