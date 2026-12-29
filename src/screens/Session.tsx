import { useEffect, useRef, useState } from 'react';
import { Finish } from '../components/Finish.tsx';
import { Editor } from '../components/Editor.tsx';
import { ExerciseView } from '../components/Exercise.tsx';
import { inline, Markdown } from '../components/Markdown.tsx';
import { OutputView, type RunOutput } from '../components/Output.tsx';
import { Timer } from '../components/Timer.tsx';
import { Warmup } from '../components/Warmup.tsx';
import { BlockView } from '../components/Blocks.tsx';
import { lessonErrors, lessonFile, lessons, pickWarmup, type NormalLesson } from '../lessons.ts';
import { startPython } from '../engines/python.ts';
import { runCode } from '../run.ts';
import { exerciseState, getState, saveNote, sessionState, updateExercise, updateSession, useProgress } from '../store.ts';
import { TestSession } from './Test.tsx';

const STEPS = [['Warm-up', 5], ['Learn', 15], ['Practice', 30], ['Apply', 10]] as const;

export function SessionScreen({ id }: { id: number }) {
  const lesson = lessons.get(id);
  if (!lesson) return <main className="page"><h1>Session {id}</h1>
    {lessonErrors.has(id)
      ? <div className="panel bad"><strong>This lesson file has a mistake in it.</strong><p>Open <code>app/{lessonFile(id)}</code>: {lessonErrors.get(id)}. Undo your last change, then refresh. Your progress is safe.</p></div>
      : <p>This session has not been written yet.</p>}
    <a className="btn" href="#/curriculum">Back to the curriculum</a></main>;
  return lesson.kind === 'test' ? <TestSession key={id} lesson={lesson} /> : <Session key={id} lesson={lesson} />;
}

function Session({ lesson }: { lesson: NormalLesson }) {
  const progress = useProgress();
  const st = sessionState(progress, lesson.id);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!st.warmup) updateSession(lesson.id, () => ({ warmup: pickWarmup(getState(), lesson.id) })); }, []);
  useEffect(() => { if (lesson.lang === 'python') startPython().catch(() => {}); }, []); // so Python is ready after the warm-up
  const go = (step: number, item = 0) => { updateSession(lesson.id, () => ({ step, item })); top.current?.scrollIntoView(); };
  return <main className="session" ref={top}>
    <header className="session-head">
      <div><p className="quiet small">Session {lesson.id}</p><h1>{lesson.title}</h1></div>
      <Timer session={lesson.id} />
    </header>
    <nav className="steps" aria-label="Parts of this session">{STEPS.map(([name, min], i) =>
      <button key={name} className={i === st.step ? 'on' : ''} aria-current={i === st.step ? 'step' : undefined} onClick={() => go(i)}>{name} <span className="quiet">{min} min</span></button>)}</nav>
    <p className="story"><strong>{lesson.story.from}, {lesson.story.role}:</strong> {inline(lesson.story.text)}</p>
    {st.step === 0 && <Warmup ids={st.warmup ?? []}><button className="btn primary" onClick={() => go(1)}>Go to the lesson</button></Warmup>}
    {st.step === 1 && <Learn lesson={lesson} onDone={() => go(2)} />}
    {st.step === 2 && <Practice lesson={lesson} item={st.item} go={go} />}
    {st.step === 3 && <Apply lesson={lesson} />}
  </main>;
}

function Learn({ lesson, onDone }: { lesson: NormalLesson; onDone: () => void }) {
  const progress = useProgress();
  const example = lesson.learn.find((b) => b.type === 'example');
  const id = `s${lesson.id}-scratch`;
  const lang = example?.lang ?? 'sql';
  const code = exerciseState(progress, id).draft ?? example?.code ?? '';
  const [out, setOut] = useState<RunOutput | null>(null);
  const [busy, setBusy] = useState(false);
  const run = async () => { setBusy(true); setOut(await runCode(lang, code, { files: example?.files, setup: example?.setup, filesOut: true })); setBusy(false); };
  return <div className="split learn">
    <div className="pane read">
      <p className="goal"><strong>After this session you can:</strong> {inline(lesson.goal)}</p>
      {lesson.learn.map((b, i) => <BlockView key={i} b={b} />)}
      <button className="btn primary" onClick={onDone}>Start practice</button>
    </div>
    <div className="pane work sticky">
      <h3>Try the example</h3>
      <p className="quiet small">Run it, then change something and run it again. Nothing here can break.</p>
      <Editor value={code} lang={lang} label="Example editor" onChange={(v) => updateExercise(id, () => ({ draft: v }))} onRun={run} />
      <div className="row toolbar"><button className="btn primary" onClick={run} disabled={busy}>Run</button><span className="quiet small">{busy ? 'Running…' : 'Ctrl or ⌘ + Enter runs it'}</span></div>
      {out && <OutputView out={out} />}
    </div>
  </div>;
}

function Practice({ lesson, item, go }: { lesson: NormalLesson; item: number; go: (s: number, i?: number) => void }) {
  const progress = useProgress();
  const n = lesson.practice.length;
  const i = Math.min(item, n - 1);
  const state = (id: string) => { const e = exerciseState(progress, id); return e.solved ? 'solved' : e.revealed ? 'seen' : e.attempts ? 'tried' : ''; };
  const words = { solved: 'solved', seen: 'solution seen', tried: 'tried', '': 'not started' } as Record<string, string>;
  return <>
    <nav className="dots" aria-label="Exercises">{lesson.practice.map((e, j) => <button key={e.id} className={`${state(e.id)} ${i === j ? 'on' : ''}`} aria-current={i === j ? 'true' : undefined}
      aria-label={`Exercise ${j + 1}, ${words[state(e.id)]}`} onClick={() => go(2, j)}>{j + 1}</button>)}</nav>
    <ExerciseView key={lesson.practice[i].id} ex={lesson.practice[i]} />
    <div className="row foot">
      {i > 0 && <button className="btn" onClick={() => go(2, i - 1)}>Previous</button>}
      <button className={exerciseState(progress, lesson.practice[i].id).solved ? 'btn primary' : 'btn'} onClick={() => (i < n - 1 ? go(2, i + 1) : go(3))}>{i < n - 1 ? 'Next exercise' : 'Go to Apply'}</button>
    </div>
  </>;
}

function Apply({ lesson }: { lesson: NormalLesson }) {
  const progress = useProgress();
  const st = sessionState(progress, lesson.id);
  const { exercise, explain } = lesson.apply;
  const noteId = `explain-${lesson.id}`;
  const saved = progress.notes.find((n) => n.id === noteId);
  const [text, setText] = useState(st.explain ?? saved?.text ?? explain.template ?? '');
  return <>
    <ExerciseView ex={exercise} />
    <section className="explain-box">
      <h2>In your own words</h2>
      <Markdown md={explain.prompt} />
      <textarea aria-label="Your explanation" rows={explain.template ? 16 : 5} value={text} onChange={(e) => { setText(e.target.value); updateSession(lesson.id, () => ({ explain: e.target.value })); }} />
      <button className="btn primary" disabled={!text.trim()} onClick={() => saveNote({ id: noteId, session: lesson.id, title: `Session ${lesson.id}: ${lesson.title}`, text: text.trim() })}>{saved ? 'Update my note' : 'Save to my notes'}</button>
      {saved && <div className="hint" data-testid="model"><strong>A model answer to compare with</strong><Markdown md={explain.model} /><p className="quiet small">This is not graded. Look for one idea you missed and add it to your note.</p></div>}
    </section>
    <Finish id={lesson.id} />
  </>;
}
