// The lesson, one board at a time: text on the left, something to try on the right.
import { useState } from 'react';
import type { Block, NormalLesson } from '../lessons.ts';
import { runCode } from '../run.ts';
import { exerciseState, updateExercise, useProgress } from '../store.ts';
import { Says } from '../world/People.tsx';
import { BlockView } from './Blocks.tsx';
import { Editor } from './Editor.tsx';
import { inline } from './Markdown.tsx';
import { OutputView, type RunOutput } from './Output.tsx';

type Example = Extract<Block, { type: 'example' }>;
const hands = (b: Block) => b.type === 'example' || b.type === 'visual' || b.type === 'whatif';
/** Each board holds some text and one thing to try. The last board is about work and BigQuery. */
export function boardsOf(blocks: Block[]): Block[][] {
  const boards: Block[][] = [];
  let now: Block[] = [];
  for (const b of blocks) { now.push(b); if (hands(b)) { boards.push(now); now = []; } }
  if (now.length) boards.push(now);
  return boards;
}
export function Board({ lesson, blocks, first }: { lesson: NormalLesson; blocks: Block[]; first: boolean }) {
  const right = blocks.filter(hands);
  const left = blocks.filter((b) => !hands(b));
  const ex = right[0]?.type === 'example' ? right[0] : null;
  return <div className={`board-body ${right.length ? '' : 'last'} ${left.length || ex ? '' : 'alone'}`}>
    {(left.length > 0 || ex) && <div className="words">
      {first && <Says from="Tito">After this session you can {inline(lesson.goal)}</Says>}
      {left.map((b, i) => <BlockView key={i} b={b} />)}
      {ex && <dl className="explain">{ex.steps.map(([c, d], i) => <div key={i}><dt><code>{c}</code></dt><dd>{inline(d)}</dd></div>)}</dl>}
      {!right.length && <Says from="Tito">That is all you need for this one. {lesson.story.from === 'Tito' ? 'The case' : `${lesson.story.from}'s case`} is on your screen.</Says>}
    </div>}
    {right.length > 0 && <div className="try">{ex ? <TryExample lesson={lesson} b={ex} /> : <BlockView b={right[0]} />}</div>}
  </div>;
}

/** A worked example that runs, so it can be changed and run again. */
function TryExample({ lesson, b }: { lesson: NormalLesson; b: Example }) {
  const progress = useProgress();
  const nth = lesson.learn.filter((x) => x.type === 'example').indexOf(b);
  const id = `s${lesson.id}-scratch${nth ? nth + 1 : ''}`;
  const code = exerciseState(progress, id).draft ?? b.code;
  const [out, setOut] = useState<RunOutput | null>(null);
  const [busy, setBusy] = useState(false);
  const run = async () => { setBusy(true); setOut(await runCode(b.lang, code, { files: b.files, setup: b.setup, filesOut: true })); setBusy(false); };
  return <section className="example" data-testid="example">
    <div className="screen">
      <h3>{b.title}</h3>
      <Editor value={code} lang={b.lang} label="Example editor" onChange={(v) => updateExercise(id, () => ({ draft: v }))} onRun={run} />
      <div className="row toolbar"><button className="btn primary" onClick={run} disabled={busy}>Run</button>
        <span className="quiet small">{busy ? 'Running…' : 'Run it, change something, run it again. Nothing here can break.'}</span>
        {code !== b.code && <button className="btn quiet-btn end" onClick={() => updateExercise(id, () => ({ draft: b.code }))}>Reset code</button>}</div>
    </div>
    {out && <div className="paper out-paper"><OutputView out={out} /></div>}
  </section>;
}
