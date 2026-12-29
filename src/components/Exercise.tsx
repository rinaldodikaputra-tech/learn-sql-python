import { useEffect, useRef, useState } from 'react';
import type { Challenge, Lang, PracticeItem } from '../lessons.ts';
import { checkAnswer, runCode, type Verdict } from '../run.ts';
import { exerciseState, updateExercise, useProgress } from '../store.ts';
import { Choice, choiceText } from './Choice.tsx';
import { Editor } from './Editor.tsx';
import { Markdown } from './Markdown.tsx';
import { FeedbackView, OutputView, type RunOutput } from './Output.tsx';
import { Schema } from './Schema.tsx';

const LEVEL = { guided: 'Guided', supported: 'With a little help', independent: 'On your own', fix: 'Fix the mistake' } as const;
const tidy = (s: string) => s.replace(/\s+/g, ' ').trim().replace(/;$/, '').trim().toLowerCase();

/** Left side: the question, hints and solution. Right side: editor, results and feedback. */
export function ExerciseView({ ex, onSolved }: { ex: PracticeItem; onSolved?: () => void }) {
  const progress = useProgress();
  const main = exerciseState(progress, ex.id);
  const similarId = `${ex.id}~similar`;
  const similar = exerciseState(progress, similarId);
  const [onSimilar, setOnSimilar] = useState(Boolean(ex.similar) && main.revealed && !main.solved);
  const id = onSimilar ? similarId : ex.id;
  const st = onSimilar ? similar : main;
  const ch: Challenge = onSimilar && ex.similar ? ex.similar : ex;
  const lang = ch.lang ?? 'sql';
  const code = st.draft ?? ch.starter ?? '';
  const [out, setOut] = useState<RunOutput | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [busy, setBusy] = useState(false);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => { setOut(null); setVerdict(null); }, [id]);

  const draft = (v: string) => updateExercise(id, () => ({ draft: v }));
  const run = async () => {
    if (lang === 'choose') return;
    setBusy(true); setVerdict(null);
    const o = await runCode(lang as Lang, code);
    if (alive.current) { setOut(o); setBusy(false); }
  };
  const check = async () => {
    setBusy(true);
    const v = await checkAnswer(ch, code);
    // A real attempt is code that changed from the starting code and from the last try.
    const real = tidy(code) !== '' && tidy(code) !== tidy(ch.starter ?? '') && tidy(code) !== tidy(st.lastTried ?? '');
    updateExercise(id, (e) => ({ attempts: e.attempts + (real && !e.solved ? 1 : 0), lastTried: real ? code : e.lastTried, solved: e.solved || v.pass }));
    if (v.pass && !st.solved) onSolved?.();
    if (alive.current) { setOut(v.out); setVerdict(v); setBusy(false); }
  };
  const left = Math.max(0, 2 - main.attempts);
  const passed = verdict?.pass;

  return <div className="split">
    <div className="pane read">
      {ex.level && <p className="tag">{LEVEL[ex.level]}{onSimilar && ' · similar question'}</p>}
      <h2>{ex.title}</h2>
      <Markdown md={ch.prompt} />
      {!onSimilar && <div className="help">
        {ex.hints?.slice(0, main.hints).map((h, i) => <div className="hint" key={i}><strong>{['Nudge', 'Approach', 'Partial code'][i]}</strong><Markdown md={h} /></div>)}
        <div className="row">
          {ex.hints && main.hints < 3 && <button className="btn" onClick={() => updateExercise(ex.id, (e) => ({ hints: e.hints + 1 }))}>Show hint {main.hints + 1} of 3</button>}
          {!main.revealed && <button className="btn" disabled={left > 0} onClick={() => updateExercise(ex.id, () => ({ revealed: true }))}>Show solution</button>}
        </div>
        {!main.revealed && left > 0 && !main.solved && <p className="quiet small">The solution opens after {left} more {left === 1 ? 'try' : 'tries'}.</p>}
      </div>}
      {!onSimilar && main.revealed && <div className="hint">
        <strong>One way to solve it</strong>
        {ex.lang === 'choose' ? <Markdown md={choiceText(ex.options!, ex.solution)} /> : <pre className="code">{ex.solution}</pre>}
        {ex.why && <Markdown md={ex.why} />}
        {ex.similar && <button className="btn primary" onClick={() => setOnSimilar(true)}>Try a similar question</button>}
      </div>}
      {onSimilar && <button className="btn quiet-btn" onClick={() => setOnSimilar(false)}>Back to the first question</button>}
      {lang === 'sql' && <details className="lookup"><summary>Look up a table</summary><Schema /></details>}
    </div>
    <div className="pane work">
      {lang === 'choose' ? <Choice key={id} name={id} options={ch.options!} value={code} single={!ch.solution.includes(',')} onChange={draft} />
        : <Editor key={id} value={code} lang={lang} label={`${lang === 'sql' ? 'SQL' : 'Python'} editor`} onChange={draft} onRun={run} />}
      <div className="row toolbar">
        {lang !== 'choose' && <button className="btn" onClick={run} disabled={busy}>Run</button>}
        <button className="btn primary" onClick={check} disabled={busy}>Check answer</button>
        {lang !== 'choose' && <span className="quiet small">{busy ? 'Running…' : 'Ctrl or ⌘ + Enter runs it'}</span>}
        {st.draft !== undefined && st.draft !== (ch.starter ?? '') && <button className="btn quiet-btn end" onClick={() => draft(ch.starter ?? '')}>Reset code</button>}
      </div>
      {passed && <div className="panel good" role="status" data-testid="passed"><strong>Correct.</strong>{ch.why && <Markdown md={ch.why} />}</div>}
      {verdict?.feedback && <FeedbackView fb={verdict.feedback} />}
      {out && <OutputView out={out} />}
    </div>
  </div>;
}
