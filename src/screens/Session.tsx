// A session is one case, told in five scenes: Arrive, Briefing, Learn, Investigate, Deliver. Then the case is closed and its window lights up.
import { useEffect, useState } from 'react';
import { Board, boardsOf } from '../components/Boards.tsx';
import { ExerciseView } from '../components/Exercise.tsx';
import { inline, Markdown } from '../components/Markdown.tsx';
import { Timer } from '../components/Timer.tsx';
import { WarmupCards } from '../components/Warmup.tsx';
import { startPython } from '../engines/python.ts';
import { caseName, lessonErrors, lessonFile, lessons, pickWarmup, type NormalLesson } from '../lessons.ts';
import { buildPlan, formatDate, localToday, type UnitId } from '../schedule/schedule.ts';
import { exerciseState, getState, markDone, saveNote, sessionState, updateSession, useProgress } from '../store.ts';
import { CityWindow } from '../world/City.tsx';
import { moveTo } from '../world/move.ts';
import { personOf, Portrait, Says } from '../world/People.tsx';
import { greeting, lightAt, useNow } from '../world/time.ts';
import { TestSession } from './Test.tsx';

const SCENES = [['Arrive', 5], ['Briefing', 0], ['Learn', 15], ['Investigate', 30], ['Deliver', 10]] as const;

export function SessionScreen({ id }: { id: number }) {
  const lesson = lessons.get(id);
  if (!lesson) return <main className="page"><h1>Session {id}</h1>
    {lessonErrors.has(id)
      ? <div className="panel bad"><strong>This lesson file has a mistake in it.</strong><p>Open <code>app/{lessonFile(id)}</code>: {lessonErrors.get(id)}. Undo your last change, then refresh. Your progress is safe.</p></div>
      : <p>This session has not been written yet.</p>}
    <a className="btn" href="#/curriculum">Back to the curriculum</a></main>;
  return lesson.kind === 'test' ? <TestSession key={id} lesson={lesson} /> : <Session key={id} lesson={lesson} />;
}

/** Saved progress keeps its old shape: step 0 to 3. The briefing sits between step 0 and step 1. */
type Place = { scene: number; item?: number };
const toSaved = ({ scene, item = 0 }: Place) => ({ step: [0, 1, 1, 2, 3][scene], item, ...(scene === 1 ? { briefed: false } : scene > 1 ? { briefed: true } : {}) });

function Session({ lesson }: { lesson: NormalLesson }) {
  const progress = useProgress();
  const st = sessionState(progress, lesson.id);
  const scene = st.step === 0 ? 0 : st.step === 1 ? (st.briefed ? 2 : 1) : st.step + 1;
  const light = lightAt(useNow().getHours());
  useEffect(() => { if (!st.warmup) updateSession(lesson.id, () => ({ warmup: pickWarmup(getState(), lesson.id) })); }, []);
  useEffect(() => { if (lesson.lang === 'python') startPython().catch(() => {}); }, []); // so Python is ready after the warm-up
  const go = (to: number, item = 0) => moveTo(() => { updateSession(lesson.id, () => toSaved({ scene: to, item })); scrollTo(0, 0); });
  const closed = scene === 4 && st.item === 2 && Boolean(progress.done[`s${lesson.id}`]);
  if (closed) return <CaseClosed lesson={lesson} onReread={() => go(4, 1)} />;
  return <main className={`world at-${SCENES[scene][0].toLowerCase()}`} data-time={light}>
    <header className="top">
      <a className="btn quiet-btn" href="#/today">Back to my desk</a>
      <h1>Case {lesson.id}: {lesson.case ?? lesson.title}</h1>
      <nav className="line" aria-label="Scenes of this case">{SCENES.map(([name, min], i) =>
        <button key={name} className={i < scene ? 'past' : i === scene ? 'on' : ''} aria-current={i === scene ? 'step' : undefined} title={min ? `About ${min} minutes` : undefined} onClick={() => i !== scene && go(i)}>{name}</button>)}</nav>
      <Timer session={lesson.id} />
    </header>
    {scene === 0 && <Arrive lesson={lesson} ids={st.warmup ?? []} onDone={() => go(1)} />}
    {scene === 1 && <Briefing lesson={lesson} onDone={() => go(2)} />}
    {scene === 2 && <Learn lesson={lesson} onDone={() => go(3)} />}
    {scene === 3 && <Investigate lesson={lesson} item={st.item} go={go} />}
    {scene === 4 && <Deliver lesson={lesson} item={st.item} go={go} />}
  </main>;
}

function Arrive({ lesson, ids, onDone }: { lesson: NormalLesson; ids: string[]; onDone: () => void }) {
  const now = useNow();
  const done = doneCases(useProgress());
  const [{ behind, total, wide }, set] = useState({ behind: 0, total: 1, wide: false });
  return <section className={`scene ${wide ? 'wide' : 'split-view'}`}>
    <div className="side">
      <div className="hello"><h2>{greeting(now.getHours())}</h2>{behind < total && <button className="btn quiet-btn" onClick={onDone}>Skip to the briefing</button>}</div>
      {behind === 0 && <p className="quiet">A short warm-up from memory. What you get wrong comes back another day.</p>}
      <WarmupCards ids={ids} onAt={(d, t, w) => set({ behind: d, total: t, wide: w })} end={<button className="btn primary" onClick={onDone}>See what {lesson.story.from} needs</button>} />
    </div>
    {!wide && <CityWindow done={done} next={lesson.id} />}
  </section>;
}
export const doneCases = (s: { done: Record<string, unknown> }) => Object.keys(s.done).filter((k) => k[0] === 's').map((k) => Number(k.slice(1)));

function Briefing({ lesson, onDone }: { lesson: NormalLesson; onDone: () => void }) {
  const progress = useProgress();
  const { from, role, text } = lesson.story;
  const before = [...lessons.values()].filter((l) => l.id < lesson.id && l.story.from === from && l.kind !== 'test' && progress.done[`s${l.id}`]).at(-1);
  return <section className="scene briefing">
    <div>
      <h2>{lesson.case ?? lesson.title}</h2>
      <blockquote>{inline(text)}</blockquote>
      <button className="btn primary big" onClick={onDone}>Take the case</button>
    </div>
    <aside><Portrait name={from} /><p><strong>{from}, {role}</strong></p><p>{personOf(from).about}</p>{before && <p>You closed case {before.id} for {from}: {before.case ?? before.title}</p>}</aside>
  </section>;
}

function Learn({ lesson, onDone }: { lesson: NormalLesson; onDone: () => void }) {
  const progress = useProgress();
  const boards = boardsOf(lesson.learn);
  const at = Math.min(sessionState(progress, lesson.id).board ?? 0, boards.length - 1);
  const go = (n: number) => moveTo(() => { updateSession(lesson.id, () => ({ board: n })); scrollTo(0, 0); });
  return <section className="scene learn">
    <div className="board"><Board key={at} lesson={lesson} blocks={boards[at]} first={at === 0} /></div>
    <nav className="pager" aria-label="Pages of this lesson">
      <span className="quiet">Page {at + 1} of {boards.length}</span>
      {at > 0 && <button className="btn" onClick={() => go(at - 1)}>Previous page</button>}
      {at < boards.length - 1 ? <button className="btn primary" onClick={() => go(at + 1)}>Next page</button> : <button className="btn primary" onClick={onDone}>Start investigating</button>}
    </nav>
  </section>;
}

function Investigate({ lesson, item, go }: { lesson: NormalLesson; item: number; go: (s: number, i?: number) => void }) {
  const progress = useProgress();
  const n = lesson.practice.length;
  const i = Math.min(item, n - 1);
  const state = (id: string) => { const e = exerciseState(progress, id); return e.solved ? 'solved' : e.revealed ? 'seen' : e.attempts ? 'tried' : ''; };
  const words = { solved: 'solved', seen: 'solution seen', tried: 'tried', '': 'not started' } as Record<string, string>;
  const solved = exerciseState(progress, lesson.practice[i].id).solved;
  return <section className="scene investigate">
    <ExerciseView key={lesson.practice[i].id} ex={lesson.practice[i]}
      tabs={<nav className="dots" aria-label="Exercises">{lesson.practice.map((e, j) => <button key={e.id} className={`${state(e.id)} ${i === j ? 'on' : ''}`} aria-current={i === j ? 'true' : undefined}
        aria-label={`Exercise ${j + 1}, ${words[state(e.id)]}`} onClick={() => i !== j && go(3, j)}>{j + 1}</button>)}</nav>}
      foot={<>{i > 0 && <button className="btn" onClick={() => go(3, i - 1)}>Previous</button>}
        <button className={solved ? 'btn primary' : 'btn'} onClick={() => (i < n - 1 ? go(3, i + 1) : go(4))}>{i < n - 1 ? 'Next exercise' : `Report to ${lesson.story.from}`}</button></>} />
  </section>;
}

function Deliver({ lesson, item, go }: { lesson: NormalLesson; item: number; go: (s: number, i?: number) => void }) {
  const progress = useProgress();
  const st = sessionState(progress, lesson.id);
  const { exercise, explain } = lesson.apply;
  const { from, thanks } = lesson.story;
  const noteId = `explain-${lesson.id}`;
  const saved = progress.notes.find((n) => n.id === noteId);
  const [text, setText] = useState(st.explain ?? saved?.text ?? explain.template ?? '');
  if (item === 0) return <section className="scene investigate deliver">
    <ExerciseView ex={exercise} foot={<button className={exerciseState(progress, exercise.id).solved ? 'btn primary' : 'btn'} onClick={() => go(4, 1)}>Write to {from}</button>} />
  </section>;
  const close = () => moveTo(() => { markDone(`s${lesson.id}` as UnitId); updateSession(lesson.id, () => toSaved({ scene: 4, item: 2 })); scrollTo(0, 0); });
  return <section className="scene reply">
    <div className={`letter ${explain.template ? 'long' : ''}`}>
      <h2>To {from}</h2>
      <Markdown md={explain.prompt} />
      <textarea aria-label="Your explanation" rows={explain.template ? 16 : 6} value={text} onChange={(e) => { setText(e.target.value); updateSession(lesson.id, () => ({ explain: e.target.value })); }} />
      <div className="row"><button className={saved ? 'btn' : 'btn primary'} disabled={!text.trim()} onClick={() => saveNote({ id: noteId, session: lesson.id, title: `Session ${lesson.id}: ${lesson.title}`, text: text.trim() })}>{saved ? 'Send again' : `Send to ${from}`}</button>
        <span className="quiet small">{saved ? 'Sent, and saved in your notes.' : 'Your message is also saved in your notes.'}</span>
        <button className="btn quiet-btn end" onClick={() => go(4, 0)}>Back to the sample</button></div>
    </div>
    <div className="answer">
      {saved ? <>
        <Says from={from}>{thanks ?? personOf(from).thanks}</Says>
        <div className="model" data-testid="model"><strong>A model answer to compare with</strong><Markdown md={explain.model} /><p className="quiet small">This is not graded. Look for one idea you missed and add it to your message.</p></div>
        <button className="btn primary" onClick={close}>Close the case</button>
      </> : <><p className="quiet">{from}'s reply and a model answer appear here after you send your message.</p><button className="btn" onClick={close}>Close the case without writing</button></>}
    </div>
  </section>;
}

function CaseClosed({ lesson, onReread }: { lesson: NormalLesson; onReread: () => void }) {
  const s = useProgress();
  const plan = buildPlan({ ...s.settings, done: s.done, today: localToday() });
  const done = doneCases(s);
  const next = plan.next, n = next && next.id[0] === 's' ? Number(next.id.slice(1)) : null;
  return <main className="world" data-time="dusk">
    <section className="scene split-view full">
      <div className="side" data-testid="closed">
        <p className="quiet">{lesson.case ?? lesson.title}</p>
        <h1>Case {lesson.id} is closed</h1>
        <p>You can now {inline(lesson.goal)}</p>
        <p>{next ? <>{n ? <>Next is case {n}, {caseName(n).replace(/[.?]$/, '')},</> : <>Next is a catch-up day</>} on <strong>{formatDate(next.date, true)}</strong>. Your projected finish is {formatDate(plan.finish, true)}.</> : 'That was the last one.'}</p>
        <div className="row"><a className="btn primary" href="#/today">Back to my desk</a><button className="btn" onClick={onReread}>Read my message again</button></div>
        <p className="quiet small tower-note">Each closed case lights a window in the tower: {done.length} of 46. The top one is the question they all lead to: should the deposit reminder go to every new user?</p>
      </div>
      <CityWindow done={done} fresh={lesson.id} />
    </section>
  </main>;
}
