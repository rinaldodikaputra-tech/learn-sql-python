import { useEffect, useRef, useState, type ReactNode } from 'react';
import { findPractice, findRecall, type Recall } from '../lessons.ts';
import { payTarget, update } from '../store.ts';
import { ExerciseView } from './Exercise.tsx';
import { inline } from './Markdown.tsx';

const split = (ids: string[]) => ({
  items: ids.map(findRecall).filter((r): r is Recall => Boolean(r)),
  code: ids.filter((i) => i.startsWith('code:')).map((i) => findPractice(i.slice(5))).filter((p) => p !== undefined),
});
function useAnswers() {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const answer = (r: Recall, i: number) => {
    if (answers[r.id] !== undefined) return;
    setAnswers({ ...answers, [r.id]: i });
    const ok = i === r.answer;
    update((s) => { const h = s.recall[r.id] ?? { right: 0, wrong: 0, lastWrong: false }; return { recall: { ...s.recall, [r.id]: { right: h.right + (ok ? 1 : 0), wrong: h.wrong + (ok ? 0 : 1), lastWrong: !ok } } }; });
  };
  return { answers, answer };
}
function Question({ r, a, answer }: { r: Recall; a: number | undefined; answer: (r: Recall, i: number) => void }) {
  return <>
    <p className="q">{inline(r.q)}</p>
    <div className="options">{r.options.map((o, i) => <button key={i} disabled={a !== undefined} onClick={() => answer(r, i)}
      className={a === undefined ? '' : i === r.answer ? 'right' : i === a ? 'wrong' : 'other'}>{inline(o)}</button>)}</div>
    {a !== undefined && <p className="why" role="status"><strong>{a === r.answer ? 'Correct.' : 'Not quite.'}</strong> {inline(r.why)}</p>}
  </>;
}

/** All recall questions in one list, and sometimes one short query. Button(s) to move on are passed in. */
export function Warmup({ ids, title = 'Warm-up', children }: { ids: string[]; title?: string; children?: ReactNode }) {
  const { items, code } = split(ids);
  const { answers, answer } = useAnswers();
  return <><div className="narrow">
    <h2>{title}</h2>
    <p className="quiet">Answer from memory. A wrong answer is useful: that question comes back first next time.</p>
    <ol className="recall">{items.map((r) => <li key={r.id}><Question r={r} a={answers[r.id]} answer={answer} /></li>)}</ol>
  </div>
    {code.map((p) => <section key={p.id} className="extra"><h2>One short query</h2><ExerciseView ex={p} onSolved={() => payTarget(p.skill)} /></section>)}
    {children && <div className="row foot">{children}</div>}
  </>;
}

/** The same questions one at a time. "onAt" says how many are behind you, "end" is shown when they are all done. */
export function WarmupCards({ ids, onAt, end }: { ids: string[]; onAt: (done: number, total: number, wide: boolean) => void; end: ReactNode }) {
  const { items, code } = split(ids);
  const { answers, answer } = useAnswers();
  const [at, setAt] = useState(0);
  const card = useRef<HTMLDivElement>(null);
  const total = items.length + code.length;
  const r = items[at], p = code[at - items.length];
  const answered = r && answers[r.id] !== undefined;
  useEffect(() => { onAt(at + (answered ? 1 : 0), total, Boolean(p)); }, [at, answered, total]);
  const next = () => { setAt(at + 1); card.current?.focus({ preventScroll: true }); };
  return <div className="cards" ref={card} tabIndex={-1}>
    {r && <div className="recall one" key={r.id}>
      <p className="quiet small count">Question {at + 1} of {total}</p>
      <Question r={r} a={answers[r.id]} answer={answer} />
      {answered && at + 1 < total && <button className="btn primary" onClick={next}>Next question</button>}
    </div>}
    {p && <section className="extra" key={p.id}><h2>One short query</h2><ExerciseView ex={p} onSolved={() => payTarget(p.skill)} foot={at + 1 < total ? <button className="btn" onClick={next}>Next question</button> : end} /></section>}
    {(!total || (answered && at + 1 === total)) && !p && <div className="row foot">{end}</div>}
  </div>;
}
