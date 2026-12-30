// A test session: review, timed test without hints, then going through the mistakes.
import { useEffect, useRef, useState } from 'react';
import type { UnitId } from '../schedule/schedule.ts';
import { BlockView } from '../components/Blocks.tsx';
import { Choice, choiceText } from '../components/Choice.tsx';
import { CaseClosed } from '../components/CaseClosed.tsx';
import { Editor } from '../components/Editor.tsx';
import { inline, Markdown } from '../components/Markdown.tsx';
import { FeedbackView, OutputView, type RunOutput } from '../components/Output.tsx';
import { Lookup } from '../components/Schema.tsx';
import { Countdown, Timer } from '../components/Timer.tsx';
import { TopBar } from '../components/TopBar.tsx';
import { WarmupCards } from '../components/Warmup.tsx';
import { curriculum, lessons, PASS_MARK, pickWarmup, TEST_SECONDS, type Lang, type TestItem, type TestLesson } from '../lessons.ts';
import { checkAnswer, runCode, type Verdict } from '../run.ts';
import { doneCases, getState, markDone, sessionState, testState, update, updateSession, updateTest, useProgress } from '../store.ts';
import { CityWindow } from '../world/City.tsx';
import { moveTo } from '../world/move.ts';
import { Says } from '../world/People.tsx';
import { lightAt, useNow } from '../world/time.ts';

const STEPS = [{ name: 'Review', minutes: 15 }, { name: 'Test', minutes: 35 }, { name: 'Mistakes', minutes: 10 }];
const isSingle = (t: TestItem) => !t.solution.includes(',');

export function TestSession({ lesson }: { lesson: TestLesson }) {
  const progress = useProgress();
  const st = sessionState(progress, lesson.id);
  const test = testState(progress, lesson.id);
  const light = lightAt(useNow().getHours());
  const [wide, setWide] = useState(false);
  const [marking, setMarking] = useState(0);
  const busy = useRef(false);
  useEffect(() => { if (!st.warmup) updateSession(lesson.id, () => ({ warmup: pickWarmup(getState(), lesson.id) })); }, []);
  const go = (step: number, item = 0) => moveTo(() => { updateSession(lesson.id, () => ({ step, item })); scrollTo(0, 0); });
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

  const close = () => moveTo(() => { markDone(`s${lesson.id}` as UnitId); updateSession(lesson.id, () => ({ step: 2, item: 1 })); scrollTo(0, 0); });
  if (step === 2 && st.item === 1 && progress.done[`s${lesson.id}`]) return <CaseClosed lesson={lesson} again="See my mistakes again" onAgain={() => go(2)}>{test.results ? `You had ${Math.round((test.score ?? 0) * 100)}% right.` : 'You can still take the test on another day.'}</CaseClosed>;
  return <main className="world" data-time={light}>
    <TopBar title={`Case ${lesson.id}: ${lesson.title}`} label="Parts of this session" steps={STEPS} at={step} go={(i) => go(i)} locked={marking > 0}>
      {step === 1 ? test.started && !test.results && !marking && <Countdown key={`test-${test.started}`} label="Test time left" from={test.secondsLeft} save={(s) => updateTest(lesson.id, () => ({ secondsLeft: s }))} onZero={handIn} />
        : <Timer key={`s-${step}`} session={lesson.id} />}
    </TopBar>
    {step === 0 && <section className={`scene learn ${wide ? 'wide-check' : ''}`}>
      <div className="board"><div className="board-body even">
        <div className="words"><Says from={lesson.story.from}>{inline(lesson.story.text)}</Says>{lesson.review.map((b, i) => <BlockView key={i} b={b} />)}</div>
        <div className="check"><h2>Quick check</h2><WarmupCards ids={st.warmup ?? []} onAt={(_, __, w) => setWide(w)} end={<p className="quiet">That was the check. Go to the test when you are ready.</p>} /></div>
      </div></div>
      <nav className="pager" aria-label="Next part"><span className="quiet">Read, answer the quick check, then take the test.</span><button className="btn primary" onClick={() => go(1)}>Go to the test</button></nav>
    </section>}
    {step === 1 && (test.started && !test.results && !marking ? <section className="scene investigate"><Questions lesson={lesson} onHandIn={handIn} /></section>
      : <section className="scene split-view"><div className="side">
        {marking > 0 ? <><h1>Marking</h1><p role="status">Question {marking} of {lesson.test.length}</p></>
          : test.results ? <><h1>Handed in</h1><p>You have handed this test in.</p><div className="row"><button className="btn primary" onClick={() => go(2)}>See the result</button></div></>
            : <><h1>{lesson.test.length} questions, 35 minutes</h1><ul className="rules"><li>You can pause the clock.</li><li>Run your code as often as you like, and look up tables.</li><li>There are no hints. You see what was right after you hand it in.</li><li>The pass mark is 80%. Below that, you get extra practice, and you still move on.</li></ul>
              <div className="row"><button className="btn primary big" onClick={() => updateTest(lesson.id, () => ({ started: true }))}>Start the test</button></div></>}
      </div><CityWindow done={doneCases(progress)} next={lesson.id} /></section>)}
    {step === 2 && <Mistakes lesson={lesson} onClose={close} />}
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
  const run = async () => { setBusy(true); const o = await runCode((t.lang ?? 'sql') as Lang, value, { files: t.files, setup: t.setup, filesOut: true }); setOut(o); setBusy(false); };
  const last = i === lesson.test.length - 1;
  return <div className={`ex ${busy ? 'busy' : ''}`}>
    <section className="question" aria-label="Question and code" key={t.id}>
      <nav className="dots" aria-label="Questions">{lesson.test.map((x, j) => <button key={x.id} className={`${answered(x) ? 'filled' : ''} ${i === j ? 'on' : ''}`} aria-current={i === j ? 'true' : undefined} aria-label={`Question ${j + 1}, ${answered(x) ? 'answered' : 'open'}`} onClick={() => go(j)}>{j + 1}</button>)}</nav>
      <div className="ask"><h2>{t.title}</h2><Markdown md={t.prompt} /></div>
      {t.lang === 'choose' ? <Choice name={t.id} options={t.options!} value={value} single={isSingle(t)} onChange={set} />
        : <Editor value={value} lang={t.lang ?? 'sql'} label="Test editor" onChange={set} onRun={run} />}
      <div className="row toolbar">{t.lang !== 'choose' && <button className="btn" onClick={run} disabled={busy}>Run</button>}<span className="quiet small">{busy ? 'Running…' : 'Your answer is saved as you go.'}</span></div>
      <Lookup ch={t} />
    </section>
    <section className="results" aria-label="Results">
      <div className="progress" aria-hidden="true" />
      <div className="out">{out ? <OutputView out={out} rows={{}} /> : t.lang !== 'choose' && <p className="empty">{busy ? '' : 'Results appear here.'}</p>}</div>
      {asking && <div className="panel warn row"><span>{open} {open === 1 ? 'question has' : 'questions have'} no answer yet.</span><button className="btn" onClick={onHandIn}>Hand in anyway</button><button className="btn quiet-btn" onClick={() => setAsking(false)}>Keep working</button></div>}
      <div className="row foot">
        <button className={last ? 'btn primary' : 'btn quiet-btn'} onClick={() => (open ? setAsking(true) : onHandIn())}>Hand in the test</button>
        {i > 0 && <button className="btn" onClick={() => go(i - 1)}>Previous</button>}
        {!last && <button className="btn primary" onClick={() => go(i + 1)}>Next question</button>}
      </div>
    </section>
  </div>;
}

function Mistakes({ lesson, onClose }: { lesson: TestLesson; onClose: () => void }) {
  const progress = useProgress();
  const test = testState(progress, lesson.id);
  const wrong = test.results ? lesson.test.filter((t) => !test.results![t.id]) : [];
  const right = lesson.test.length - wrong.length;
  const passed = (test.score ?? 0) >= PASS_MARK;
  const skills = [...new Set(wrong.map((t) => curriculum.skills[t.skill]))];
  return <section className="scene reply mistakes">
    <div className="score">
      {test.results ? <>
        <h2 data-testid="score">{right} of {lesson.test.length} right: {Math.round((test.score ?? 0) * 100)}%</h2>
        <p>{passed ? 'You passed.' : `The pass mark is 80%. Your next warm-ups and your catch-up day now include extra practice on: ${skills.join(', ')}. You can move on.`}</p>
      </> : <><h2>No result yet</h2><p>Your mistakes appear here after you hand in the test.</p></>}
      <button className="btn primary" onClick={onClose}>Close case {lesson.id}</button>
    </div>
    <div>{wrong.map((t) => <Mistake key={t.id} t={t} n={lesson.test.indexOf(t) + 1} answer={test.answers[t.id] ?? ''} />)}
      {test.results && !wrong.length && <p className="quiet">There is nothing to go through. Every answer was right.</p>}</div>
  </section>;
}

function Mistake({ t, n, answer }: { t: TestItem; n: number; answer: string }) {
  const [v, setV] = useState<Verdict | null>(null);
  const [open, setOpen] = useState(false);
  const show = async () => { setOpen(true); if (answer.trim() && !v) setV(await checkAnswer(t, answer)); };
  const code = (s: string) => (t.lang === 'choose' ? <Markdown md={choiceText(t.options!, s) || 'No answer'} /> : <pre className="code">{s.trim() || 'No answer'}</pre>);
  return <article className="entry mistake"><h3>{n}. {t.title}</h3><Markdown md={t.prompt} />
    {!open ? <button className="btn" onClick={show}>Compare my answer</button> : <>
      <h4>Your answer</h4>{code(answer)}
      {v?.feedback && <FeedbackView fb={v.feedback} />}
      {v && (v.out.kind === 'error' || v.out.kind === 'note' || v.out.kind === 'stopped') && <OutputView out={v.out} />}
      <h4>One right answer</h4>{code(t.solution)}
      {t.why && <Markdown md={t.why} />}
      {lessons.has(t.session) && <p><a href={`#/session/${t.session}`}>Look again at case {t.session}: {lessons.get(t.session)!.title}</a></p>}
    </>}
  </article>;
}
