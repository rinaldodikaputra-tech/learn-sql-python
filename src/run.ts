// Runs learner code and checks answers. Used by the screens and by the automated lesson tests.
import { checkChoice } from './checker/choice.ts';
import { checkSql } from './checker/sql.ts';
import { explainPyError, explainSqlError } from './checker/explain.ts';
import { guardSql } from './checker/statement.ts';
import type { Feedback, RunOutput } from './components/Output.tsx';
import { StoppedError } from './engines/assets.ts';
import { runPython } from './engines/python.ts';
import { runSql } from './engines/sql.ts';
import type { Challenge, Lang } from './lessons.ts';

export async function runCode(lang: Lang, code: string, tests = ''): Promise<RunOutput> {
  try {
    if (lang === 'sql') {
      const blocked = guardSql(code);
      if (blocked) return { kind: 'note', message: blocked };
      return { kind: 'sql', result: await runSql(code) };
    }
    if (!code.trim()) return { kind: 'note', message: 'There is no code to run yet.' };
    const result = await runPython(code, tests);
    return result.error ? { kind: 'error', error: explainPyError(result.error) } : { kind: 'python', result };
  } catch (e) {
    if (e instanceof StoppedError) return { kind: 'stopped', message: e.message };
    const raw = e instanceof Error ? e.message : String(e);
    return { kind: 'error', error: lang === 'sql' ? explainSqlError(raw, code) : { title: 'Python could not start', help: 'Refresh the page. If it keeps happening, check that the whole app folder was unzipped.', raw } };
  }
}

export interface Verdict { out: RunOutput; pass: boolean; feedback?: Feedback }
export async function checkAnswer(ch: Challenge, code: string): Promise<Verdict> {
  if (ch.lang === 'choose') {
    const result = checkChoice(code, ch.solution);
    return { out: { kind: 'choose' }, pass: result.pass, feedback: result.pass ? undefined : { kind: 'choose', message: result.message } };
  }
  const lang = ch.lang ?? 'sql';
  const out = await runCode(lang, code, ch.tests);
  if (out.kind === 'sql') {
    if (out.result.cut) return { out, pass: false };
    const check = checkSql(out.result, await runSql(ch.solution), ch);
    return { out, pass: check.pass, feedback: check.pass ? undefined : { kind: 'sql', check } };
  }
  if (out.kind === 'python') {
    const pass = out.result.tests.length > 0 && out.result.tests.every((t) => t.ok);
    return { out, pass, feedback: pass ? undefined : { kind: 'python', tests: out.result.tests } };
  }
  return { out, pass: false };
}
