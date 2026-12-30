import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Challenge, Lang, PracticeItem } from '../lessons.ts';
import { checkAnswer, runCode, type Verdict } from '../run.ts';
import { exerciseState, updateExercise, useProgress } from '../store.ts';
import { Says } from '../world/People.tsx';
import { Choice, choiceText } from './Choice.tsx';
import { Editor } from './Editor.tsx';
import { Markdown } from './Markdown.tsx';
import { FeedbackView, OutputView, type RunOutput } from './Output.tsx';
import { Lookup } from './Schema.tsx';

const LEVEL = { guided: 'Guided', supported: 'With a little help', independent: 'On your own', fix: 'Fix the mistake' } as const;
const tidy = (s: string) => s.replace(/\s+/g, ' ').trim().replace(/;$/, '').trim().toLowerCase();
interface Props { ex: PracticeItem; onSolved?: () => void; tabs?: ReactNode; foot?: ReactNode }

/** Left: a screen with the question, the editor and hints. Right: the desk, where results and answers arrive on paper. */
export function ExerciseView({ ex, onSolved, tabs, foot }: Props) {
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
  const [turn, setTurn] = useState(0); // counts runs, so each one gets its own response on the desk
  const alive = useRef(true);
  const desk = useRef<HTMLDivElement>(null);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => { setOut(null); setVerdict(null); }, [id]);
  useEffect(() => { desk.current?.scrollTo(0, 0); }, [turn]);

  const draft = (v: string) => updateExercise(id, () => ({ draft: v }));
  const show = (o: RunOutput, v: Verdict | null) => { if (!alive.current) return; setOut(o); setVerdict(v); setBusy(false); setTurn((n) => n + 1); };
  const run = async () => {
    if (lang === 'choose') return;
    setBusy(true);
    show(await runCode(lang as Lang, code, { files: ch.files, setup: ch.setup, filesOut: true }), null);
  };
  const check = async () => {
    setBusy(true);
    const v = await checkAnswer(ch, code);
    // A real attempt is code that changed from the starting code and from the last try.
    const real = tidy(code) !== '' && tidy(code) !== tidy(ch.starter ?? '') && tidy(code) !== tidy(st.lastTried ?? '');
    updateExercise(id, (e) => ({ attempts: e.attempts + (real && !e.solved ? 1 : 0), lastTried: real ? code : e.lastTried, solved: e.solved || v.pass }));
    if (v.pass && !st.solved) onSolved?.();
    show(v.out, v);
  };
  const left = Math.max(0, 2 - main.attempts);
  const passed = verdict?.pass;
  const jam = out && (out.kind === 'error' || out.kind === 'stopped' || out.kind === 'note');
  const mood = busy ? 'busy' : !out ? 'idle' : jam ? 'jam' : passed ? 'right' : verdict ? 'wrong' : 'ran';

  return <div className={`ex ${mood}`}>
    <section className="screen" aria-label="Question and code">
      {tabs}
      <div className="ask">
        <h2>{ex.title}</h2>
        {ex.level && <p className="level">{LEVEL[ex.level]}{onSimilar && ', similar question'}</p>}
        <Markdown md={ch.prompt} />
      </div>
      <div className="code-area">
        {lang === 'choose' ? <Choice key={id} name={id} options={ch.options!} value={code} single={!ch.solution.includes(',')} onChange={draft} />
          : <Editor key={id} value={code} lang={lang} label={`${lang === 'sql' ? 'SQL' : 'Python'} editor`} onChange={draft} onRun={run} />}
      </div>
      <div className="row toolbar">
        {lang !== 'choose' && <button className="btn" onClick={run} disabled={busy}>Run</button>}
        <button className="btn primary" onClick={check} disabled={busy}>Check answer</button>
        {lang !== 'choose' && <span className="quiet small">{busy ? 'Running…' : 'Ctrl or ⌘ + Enter runs it'}</span>}
        {st.draft !== undefined && st.draft !== (ch.starter ?? '') && <button className="btn quiet-btn end" onClick={() => draft(ch.starter ?? '')}>Reset code</button>}
      </div>
      {jam && <div className="jammed" key={turn}><OutputView out={out} /></div>}
      {!onSimilar && <div className="help">
        <div className="row">
          {ex.hints && main.hints < 3 && <button className="btn note-btn" onClick={() => updateExercise(ex.id, (e) => ({ hints: e.hints + 1 }))}>Show hint {main.hints + 1} of 3</button>}
          {!main.revealed && <button className="btn quiet-btn" disabled={left > 0} onClick={() => updateExercise(ex.id, () => ({ revealed: true }))}>Show solution</button>}
          {!main.revealed && left > 0 && !main.solved && <span className="quiet small">The solution opens after {left} more {left === 1 ? 'try' : 'tries'}.</span>}
        </div>
        {main.hints > 0 && <div className="stickies">{ex.hints?.slice(0, main.hints).map((h, i) => <div className="hint" key={i}><strong>{['Nudge', 'Approach', 'Partial code'][i]}</strong><Markdown md={h} /></div>)}</div>}
      </div>}
      {!onSimilar && main.revealed && <div className="solution">
        <strong>One way to solve it</strong>
        {ex.lang === 'choose' ? <Markdown md={choiceText(ex.options!, ex.solution)} /> : <pre className="code">{ex.solution}</pre>}
        {ex.why && <Markdown md={ex.why} />}
        {ex.similar && <button className="btn primary" onClick={() => setOnSimilar(true)}>Try a similar question</button>}
      </div>}
      {onSimilar && <button className="btn quiet-btn" onClick={() => setOnSimilar(false)}>Back to the first question</button>}
      <Lookup ch={ch} />
    </section>
    <section className="tray" aria-label="Results">
      <div className="printer" aria-hidden="true"><i /></div>
      <div className="out" ref={desk}>
        <div key={turn}>
          {passed && <div className="panel good memo" role="status" data-testid="passed"><b className="stamp" aria-hidden="true">{ex.level === 'fix' ? 'Bug found' : 'Checks out'}</b><Markdown md={`**Correct.** ${ch.why ?? ''}`} /></div>}
          {passed && !onSimilar && ex.says && <Says from={ex.says.from} mood={ex.level === 'fix' ? 'happy' : 'calm'}>{ex.says.text}</Says>}
          {verdict?.feedback && <FeedbackView fb={verdict.feedback} />}
          {out && !jam && <OutputView out={out} paper={{ clip: onSimilar ? undefined : ex.clip, passed }} />}
          {!out && lang !== 'choose' && <p className="empty">{busy ? '' : 'Your results print here.'}</p>}
          {jam && <p className="empty">Nothing was printed. The message is under your code.</p>}
        </div>
      </div>
      {foot && <div className="row foot">{foot}</div>}
    </section>
  </div>;
}
