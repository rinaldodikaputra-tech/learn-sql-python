import { useState, type ReactNode } from 'react';
import { findPractice, findRecall, type Recall } from '../lessons.ts';
import { payTarget, update } from '../store.ts';
import { ExerciseView } from './Exercise.tsx';
import { inline } from './Markdown.tsx';

/** Recall questions, and sometimes one short query. Button(s) to move on are passed in. */
export function Warmup({ ids, title = 'Warm-up', children }: { ids: string[]; title?: string; children?: ReactNode }) {
  const items = ids.map(findRecall).filter((r): r is Recall => Boolean(r));
  const code = ids.filter((i) => i.startsWith('code:')).map((i) => findPractice(i.slice(5))).filter((p) => p !== undefined);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const answer = (r: Recall, i: number) => {
    if (answers[r.id] !== undefined) return;
    setAnswers({ ...answers, [r.id]: i });
    const ok = i === r.answer;
    update((s) => { const h = s.recall[r.id] ?? { right: 0, wrong: 0, lastWrong: false }; return { recall: { ...s.recall, [r.id]: { right: h.right + (ok ? 1 : 0), wrong: h.wrong + (ok ? 0 : 1), lastWrong: !ok } } }; });
  };
  return <><div className="narrow">
    <h2>{title}</h2>
    <p className="quiet">Answer from memory. A wrong answer is useful: that question comes back first next time.</p>
    <ol className="recall">{items.map((r) => { const a = answers[r.id]; return <li key={r.id}>
      <p className="q">{inline(r.q)}</p>
      <div className="options">{r.options.map((o, i) => <button key={i} disabled={a !== undefined} onClick={() => answer(r, i)}
        className={a === undefined ? '' : i === r.answer ? 'right' : i === a ? 'wrong' : 'other'}>{inline(o)}</button>)}</div>
      {a !== undefined && <p className="why" role="status"><strong>{a === r.answer ? 'Correct.' : 'Not quite.'}</strong> {inline(r.why)}</p>}
    </li>; })}</ol>
  </div>
    {code.map((p) => <section key={p.id} className="extra"><h2>One short query</h2><ExerciseView ex={p} onSolved={() => payTarget(p.skill)} /></section>)}
    {children && <div className="row foot">{children}</div>}
  </>;
}
