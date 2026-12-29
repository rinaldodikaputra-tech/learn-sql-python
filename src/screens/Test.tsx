// A test session: review, timed test without hints, then going through the mistakes.
import { useEffect, useRef, useState } from 'react';
import { BlockView } from '../components/Blocks.tsx';
import { Choice, choiceText } from '../components/Choice.tsx';
import { Editor } from '../components/Editor.tsx';
import { Finish } from '../components/Finish.tsx';
import { inline, Markdown } from '../components/Markdown.tsx';
import { FeedbackView, OutputView, type RunOutput } from '../components/Output.tsx';
import { Schema } from '../components/Schema.tsx';
import { Countdown, Timer } from '../components/Timer.tsx';
import { Warmup } from '../components/Warmup.tsx';
import { curriculum, lessons, PASS_MARK, pickWarmup, TEST_SECONDS, type Lang, type TestItem, type TestLesson } from '../lessons.ts';
import { checkAnswer, runCode, type Verdict } from '../run.ts';
import { getState, sessionState, testState, update, updateSession, updateTest, useProgress } from '../store.ts';

const STEPS = [['Review', 15], ['Test', 35], ['Mistakes', 10]] as const;
const isSingle = (t: TestItem) => !t.solution.includes(',');

export function TestSession({ lesson }: { lesson: TestLesson }) {
  const progress = useProgress();
  const st = sessionState(progress, lesson.id);
  const test = testState(progress, lesson.id);
  const top = useRef<HTMLDivElement>(null);
  const [marking, setMarking] = useState(0);
  const busy = useRef(false);
  useEffect(() => { if (!st.warmup) updateSession(lesson.id, () => ({ warmup: pickWarmup(getState(), lesson.id) })); }, []);
  const go = (step: number) => { updateSession(lesson.id, () => ({ step })); top.current?.scrollIntoView(); };
  const step = Math.min(st.step, 2);

  const handIn = async () => {
    if (busy.current) return;
    busy.current = true;
    const { answers } = testState(getState(), lesson.id);
    const results: Record<string, boolean> = {};
    for (const [i, t] of lesson.test.entries()) {
      setMarking(i + 1);
      const a = answers[t.id] ?? '';
      results[t.id] = a.trim() !== '' && (await checkAnswer(t, a)).pass;
    }
    const score = Object.values(results).filter(Boolean).length / lesson.test.length;
    const left = testState(getState(), lesson.id).secondsLeft;
    updateTest(lesson.id, () => ({ results, score }));
    // The test counts towards the hour.
    updateSession(lesson.id, (e) => ({ secondsLeft: Math.max(0, e.secondsLeft - (TEST_SECONDS - left)) }));
    if (score < PASS_MARK) {
      const missed = lesson.test.filter((t) => !results[t.id]).map((t) => t.skill);
      update((s) => ({ targets: { ...s.targets, ...Object.fromEntries(missed.map((k) => [k, 2])) } }));
    }
    setMarking(0); busy.current = false;
    go(2);
  };

  return <main className="session" ref={top}>
    <header className="session-head">
      <div><p className="quiet small">Session {lesson.id}</p><h1>{lesson.title}</h1></div>
      {step === 1 ? test.started && !test.results && !marking && <Countdown key={`test-${test.started}`} label="Test time left" from={test.secondsLeft} save={(s) => updateTest(lesson.id, () => ({ secondsLeft: s }))} onZero={handIn} />
        : <Timer key={`s-${step}`} session={lesson.id} />}
    </header>
    <nav className="steps" aria-label="Parts of this session">{STEPS.map(([name, min], i) =>
      <button key={name} className={i === step ? 'on' : ''} aria-current={i === step ? 'step' : undefined} disabled={marking > 0} onClick={() => go(i)}>{name} <span className="quiet">{min} min</span></button>)}</nav>
    {step === 0 && <>
      <p className="story"><strong>{lesson.story.from}, {lesson.story.role}:</strong> {inline(lesson.story.text)}</p>
      <div className="narrow">{lesson.review.map((b, i) => <BlockView key={i} b={b} />)}</div>
      <Warmup ids={st.warmup ?? []} title="Quick check"><button className="btn primary" onClick={() => go(1)}>Go to the test</button></Warmup>
    </>}
    {step === 1 && (marking > 0 ? <p className="panel info" role="status">Marking question {marking} of {lesson.test.length}…</p>
      : test.results ? <div className="narrow"><p>You have handed this test in.</p><button className="btn primary" onClick={() => go(2)}>See the result</button></div>
        : test.started ? <Questions lesson={lesson} onHandIn={handIn} />
          : <div className="narrow"><h2>Before you start</h2><ul><li>{lesson.test.length} questions, 35 minutes. You can pause.</li><li>You can run your code as often as you like, and look up tables.</li><li>No hints. You see what was right after you hand it in.</li><li>The pass mark is 80%. Below that, you get extra practice, and you still move on.</li></ul>
            <button className="btn primary" onClick={() => updateTest(lesson.id, () => ({ started: true }))}>Start the test</button></div>)}
    {step === 2 && (test.results ? <Mistakes lesson={lesson} /> : <div className="narrow"><p>Your mistakes appear here after you hand in the test.</p></div>)}
    {step === 2 && <Finish id={lesson.id} />}
  </main>;
}

function Questions({ lesson, onHandIn }: { lesson: TestLesson; onHandIn: () => void }) {
  const progress = useProgress();
  const test = testState(progress, lesson.id);
  const [out, setOut] = useState<RunOutput | null>(null);
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const i = Math.min(test.item, lesson.test.length - 1);
  const t = lesson.test[i];
  const value = test.answers[t.id] ?? t.starter ?? '';
  const answered = (x: TestItem) => { const a = test.answers[x.id]?.trim(); return Boolean(a) && a !== (x.starter ?? '').trim(); };
  const open = lesson.test.filter((x) => !answered(x)).length;
  const set = (v: string) => updateTest(lesson.id, (s) => ({ answers: { ...s.answers, [t.id]: v } }));
  const go = (n: number) => { setOut(null); setAsking(false); updateTest(lesson.id, () => ({ item: n })); };
  const run = async () => { setBusy(true); const o = await runCode((t.lang ?? 'sql') as Lang, value); setOut(o); setBusy(false); };
  return <>
    <nav className="dots" aria-label="Questions">{lesson.test.map((x, j) => <button key={x.id} className={`${answered(x) ? 'filled' : ''} ${i === j ? 'on' : ''}`} aria-current={i === j ? 'true' : undefined} aria-label={`Question ${j + 1}, ${answered(x) ? 'answered' : 'open'}`} onClick={() => go(j)}>{j + 1}</button>)}</nav>
    <div className="split" key={t.id}>
      <div className="pane read"><h2>{t.title}</h2><Markdown md={t.prompt} />
        {t.lang !== 'choose' && <details className="lookup"><summary>Look up a table</summary><Schema /></details>}</div>
      <div className="pane work">
        {t.lang === 'choose' ? <Choice name={t.id} options={t.options!} value={value} single={isSingle(t)} onChange={set} />
          : <><Editor value={value} lang={t.lang ?? 'sql'} label="Test editor" onChange={set} onRun={run} />
            <div className="row toolbar"><button className="btn" onClick={run} disabled={busy}>Run</button><span className="quiet small">{busy ? 'Running…' : 'Your answer is saved as you type.'}</span></div></>}
        {out && <OutputView out={out} />}
      </div>
    </div>
    <div className="row foot">
      {i > 0 && <button className="btn" onClick={() => go(i - 1)}>Previous</button>}
      {i < lesson.test.length - 1 && <button className="btn primary" onClick={() => go(i + 1)}>Next question</button>}
      <button className={i === lesson.test.length - 1 ? 'btn primary' : 'btn'} onClick={() => (open ? setAsking(true) : onHandIn())}>Hand in the test</button>
    </div>
    {asking && <div className="panel warn row"><span>{open} {open === 1 ? 'question has' : 'questions have'} no answer yet.</span><button className="btn" onClick={onHandIn}>Hand in anyway</button><button className="btn quiet-btn" onClick={() => setAsking(false)}>Keep working</button></div>}
  </>;
}

function Mistakes({ lesson }: { lesson: TestLesson }) {
  const progress = useProgress();
  const test = testState(progress, lesson.id);
  const wrong = lesson.test.filter((t) => !test.results![t.id]);
  const right = lesson.test.length - wrong.length;
  const passed = (test.score ?? 0) >= PASS_MARK;
  const skills = [...new Set(wrong.map((t) => curriculum.skills[t.skill]))];
  return <div className="narrow">
    <h2 data-testid="score">{right} of {lesson.test.length} right: {Math.round((test.score ?? 0) * 100)}%</h2>
    <p>{passed ? 'You passed.' : `The pass mark is 80%. Your next warm-ups and your catch-up day now include extra practice on: ${skills.join(', ')}. You can move on.`}</p>
    {wrong.length > 0 && <h2>Go through what went wrong</h2>}
    {wrong.map((t) => <Mistake key={t.id} t={t} n={lesson.test.indexOf(t) + 1} answer={test.answers[t.id] ?? ''} />)}
  </div>;
}

function Mistake({ t, n, answer }: { t: TestItem; n: number; answer: string }) {
  const [v, setV] = useState<Verdict | null>(null);
  const [open, setOpen] = useState(false);
  const show = async () => { setOpen(true); if (answer.trim() && !v) setV(await checkAnswer(t, answer)); };
  const code = (s: string) => (t.lang === 'choose' ? <Markdown md={choiceText(t.options!, s) || 'No answer'} /> : <pre className="code">{s.trim() || 'No answer'}</pre>);
  return <article className="card mistake"><h3>{n}. {t.title}</h3><Markdown md={t.prompt} />
    {!open ? <button className="btn" onClick={show}>Compare my answer</button> : <>
      <h4>Your answer</h4>{code(answer)}
      {v?.feedback && <FeedbackView fb={v.feedback} />}
      {v && (v.out.kind === 'error' || v.out.kind === 'note' || v.out.kind === 'stopped') && <OutputView out={v.out} />}
      <h4>One right answer</h4>{code(t.solution)}
      {t.why && <Markdown md={t.why} />}
      {lessons.has(t.session) && <p><a href={`#/session/${t.session}`}>Look again at session {t.session}: {lessons.get(t.session)!.title}</a></p>}
    </>}
  </article>;
}
