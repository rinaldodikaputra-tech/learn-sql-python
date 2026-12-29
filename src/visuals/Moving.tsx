// Visuals where rows move: sorting, grouping, joining and window functions.
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import type { Value } from '../checker/sql.ts';
import { CellView } from '../components/ResultTable.tsx';
import type { SqlResult } from '../engines/sql.ts';
import type { VisualSpec } from '../lessons.ts';
import { Player } from './Player.tsx';

type Of<K extends VisualSpec['kind']> = Extract<VisualSpec, { kind: K }>;
interface Row { key: string; cells: ReactNode[]; className?: string }

/** A table whose rows slide to their new place when the order changes. */
function MovingTable({ columns, rows, marks = [], num = [] }: { columns: ReactNode[]; rows: Row[]; marks?: number[]; num?: boolean[] }) {
  const body = useRef<HTMLTableSectionElement>(null);
  const old = useRef(new Map<string, number>());
  const order = rows.map((r) => r.key).join('|');
  useLayoutEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const next = new Map<string, number>();
    for (const tr of body.current!.rows) {
      const key = tr.dataset.key!, top = tr.offsetTop, from = old.current.get(key);
      next.set(key, top);
      if (from !== undefined && from !== top && !calm) tr.animate([{ transform: `translateY(${from - top}px)` }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.4,0,.2,1)' });
    }
    old.current = next;
  }, [order]);
  return <div className="table-wrap"><table className="data anim">
    <thead><tr>{columns.map((c, i) => <th key={i} className={`${num[i] ? 'num' : ''} ${marks.includes(i) ? 'pick' : ''}`}>{c}</th>)}</tr></thead>
    <tbody ref={body}>{rows.map((r) => <tr key={r.key} data-key={r.key} className={r.className}>{r.cells.map((c, i) => <td key={i} className={num[i] ? 'num' : ''}>{c}</td>)}</tr>)}</tbody>
  </table></div>;
}
const cells = (r: Value[]) => r.map((v, i) => <CellView key={i} v={v} />);
const numeric = (d: SqlResult) => d.types.map((t) => t === 'number');
const say = (v: Value) => (v === null ? 'NULL' : typeof v === 'number' ? v.toLocaleString('en-US') : v);
const compare = (a: Value, b: Value) => (a === b ? 0 : a === null ? 1 : b === null ? -1 : typeof a === 'number' && typeof b === 'number' ? a - b : String(a) < String(b) ? -1 : 1);

export function SortVisual({ spec, data }: { spec: Of<'sort'>; data: SqlResult }) {
  const at = spec.by.map((b) => ({ i: data.columns.indexOf(b.col), ...b }));
  const sorted = (n: number) => data.rows.map((r, k) => ({ r, k })).sort((a, b) => { for (const x of at.slice(0, n)) { const c = compare(a.r[x.i], b.r[x.i]) * (x.desc ? -1 : 1); if (c) return c; } return a.k - b.k; });
  const steps = ['start', ...spec.by.flatMap((_, i) => [`look${i}`, `move${i}`]), ...(spec.limit ? ['limit'] : [])];
  const caption = (f: number) => {
    const s = steps[f];
    if (s === 'start') return `${data.rows.length} rows from ${spec.table}, in the order they happen to be stored.`;
    if (s === 'limit') return `LIMIT ${spec.limit} comes last, so it keeps the first ${spec.limit} rows of the sorted list.`;
    const b = spec.by[Number(s.slice(4))], first = s.endsWith('0');
    if (s.startsWith('look')) return first ? `ORDER BY ${b.col}${b.desc ? ' DESC' : ''}: compare the values in this column.` : `Some rows have the same ${spec.by[0].col}. ${b.col} decides their order.`;
    return b.desc ? 'DESC puts the largest first. Whole rows move, so each row keeps its own values.' : 'Smallest first, or A to Z. Whole rows move, so each row keeps its own values.';
  };
  return <Player title={spec.title} frames={steps.length} caption={caption}>{(f) => {
    const n = steps.slice(0, f + 1).filter((s) => s.startsWith('move')).length;
    const look = steps.slice(0, f + 1).filter((s) => s.startsWith('look')).length;
    return <MovingTable columns={data.columns} num={numeric(data)} marks={at.slice(0, look).map((x) => x.i)}
      rows={sorted(n).map(({ r, k }, pos) => ({ key: String(k), cells: cells(r), className: steps[f] === 'limit' ? (pos >= spec.limit! ? 'dim' : 'kept') : '' }))} />;
  }}</Player>;
}

export function GroupVisual({ spec, data, groups }: { spec: Of<'group'>; data: SqlResult; groups: SqlResult }) {
  const by = data.columns.indexOf(spec.by);
  const names = groups.rows.map((g) => g[0]);
  const n = names.length;
  const shade = (v: Value) => `g${names.indexOf(v) % 5}`;
  const together = data.rows.map((r, k) => ({ r, k })).sort((a, b) => names.indexOf(a.r[by]) - names.indexOf(b.r[by]) || a.k - b.k);
  const frames = 3 + n + (spec.having ? 1 : 0);
  const width = 1 + spec.aggs.length;
  const kept = (g: Value[]) => g[width] === true;
  const caption = (f: number) => {
    if (f === 0) return `${data.rows.length} rows from ${spec.table}.`;
    if (f === 1) return `GROUP BY ${spec.by}: rows with the same ${spec.by} belong together. There are ${n} groups.`;
    if (f === 2) return 'Each group is one pile of rows.';
    if (f < 3 + n) { const g = groups.rows[f - 3]; return `The ${say(g[0])} group becomes one row: ${spec.aggs.map((a, i) => `${a.label} is ${say(g[i + 1])}`).join(', ')}.`; }
    return `HAVING ${spec.having!.label} checks each finished group. ${groups.rows.filter(kept).length} of ${n} groups stay.`;
  };
  return <Player title={spec.title} frames={frames} caption={caption} speed={1900}>{(f) => <div className="two">
    <MovingTable columns={data.columns} num={numeric(data)} marks={f ? [by] : []} rows={(f >= 2 ? together : data.rows.map((r, k) => ({ r, k }))).map(({ r, k }) => ({ key: String(k), cells: cells(r),
      className: f === 0 ? '' : f >= 3 && f < 3 + n && r[by] !== names[f - 3] ? `${shade(r[by])} dim` : shade(r[by]) }))} />
    <div className="table-wrap"><table className="data anim"><thead><tr>{[spec.by, ...spec.aggs.map((a) => a.label)].map((c, i) => <th key={i} className={i ? 'num' : ''}>{c}</th>)}</tr></thead>
      <tbody>{groups.rows.map((g, i) => <tr key={i} className={`${shade(g[0])} ${i > f - 3 ? 'unseen' : ''} ${f === 3 + n && !kept(g) ? 'struck' : ''}`}>{g.slice(0, width).map((v, j) => <td key={j} className={j ? 'num' : ''}><CellView v={v} /></td>)}</tr>)}</tbody></table></div>
  </div>}</Player>;
}

export function JoinVisual({ spec, left, right }: { spec: Of<'join'>; left: SqlResult; right: SqlResult }) {
  const lk = left.columns.indexOf(spec.leftKey), rk = right.columns.indexOf(spec.rightKey);
  const lc = spec.keep.left.map((c) => left.columns.indexOf(c)), rc = spec.keep.right.map((c) => right.columns.indexOf(c));
  const matches = left.rows.map((l) => right.rows.flatMap((r, j) => (l[lk] !== null && l[lk] === r[rk] ? [j] : [])));
  // Each left row gives one output row per match, or one row with NULLs in a LEFT JOIN.
  const out = left.rows.map((_, i) => (matches[i].length ? matches[i].map((j) => ({ i, j })) : spec.type === 'left' ? [{ i, j: -1 }] : []));
  const n = left.rows.length, total = out.flat().length;
  const caption = (f: number) => {
    if (f === 0) return `${spec.left.name} has ${n} rows here. ${spec.right.name} has ${right.rows.length}. They are matched on ${spec.leftKey === spec.rightKey ? spec.leftKey : `${spec.leftKey} and ${spec.rightKey}`}.`;
    if (f === n + 1) return `${n} rows from ${spec.left.name} became ${total}. ${spec.ending}`;
    const m = matches[f - 1].length, v = say(left.rows[f - 1][lk]);
    if (m === 0) return `${spec.leftKey} ${v} has no match. ${spec.type === 'left' ? 'LEFT JOIN keeps it, with NULL on the right.' : 'INNER JOIN leaves it out.'}`;
    return m === 1 ? `${spec.leftKey} ${v} has one match, so it makes one row.` : `${spec.leftKey} ${v} has ${m} matches, so it makes ${m} rows. Its own values are repeated ${m} times.`;
  };
  return <Player title={spec.title} frames={n + 2} caption={caption} speed={2100}>{(f) => {
    const now = f >= 1 && f <= n ? f - 1 : -1;
    return <><div className="two">
      <div><p className="quiet small tname">{spec.left.name}</p><MovingTable columns={left.columns} num={numeric(left)} marks={[lk]} rows={left.rows.map((r, i) => ({ key: String(i), cells: cells(r), className: i === now ? 'now' : now >= 0 ? 'dim' : '' }))} /></div>
      <div><p className="quiet small tname">{spec.right.name}</p><MovingTable columns={right.columns} num={numeric(right)} marks={[rk]} rows={right.rows.map((r, j) => ({ key: String(j), cells: cells(r), className: now >= 0 ? (matches[now].includes(j) ? 'now' : 'dim') : '' }))} /></div>
    </div>
      <p className="quiet small tname">Result: {out.slice(0, f).flat().length} rows</p>
      <div className="table-wrap" data-testid="join-result"><table className="data anim"><thead><tr>{[...spec.keep.left, ...spec.keep.right].map((c, i) => <th key={i} className={(i < lc.length ? left.types[lc[i]] : right.types[rc[i - lc.length]]) === 'number' ? 'num' : ''}>{c}</th>)}</tr></thead>
        <tbody>{out.flatMap((rows, i) => rows.map(({ j }, k) => <tr key={`${i}-${j}`} className={i > f - 1 ? 'unseen' : i === now ? 'now' : rows.length > 1 && f === n + 1 ? 'repeat' : ''}>
          {lc.map((c) => <td key={'l' + c} className={left.types[c] === 'number' ? 'num' : ''}><span className={k > 0 && i <= f - 1 ? 'copy' : ''}><CellView v={left.rows[i][c]} /></span></td>)}
          {rc.map((c) => <td key={'r' + c} className={right.types[c] === 'number' ? 'num' : ''}><CellView v={j < 0 ? null : right.rows[j][c]} /></td>)}</tr>))}</tbody></table></div></>;
  }}</Player>;
}

export function WindowVisual({ spec, data }: { spec: Of<'window'>; data: SqlResult }) {
  // The query already returns rows in their final order. Start from the order of the first column, usually an id.
  const final = data.rows.map((r, k) => ({ r, k }));
  const start = [...final].sort((a, b) => compare(a.r[0], b.r[0]));
  const w = data.columns.length - 1, p = spec.partition ? data.columns.indexOf(spec.partition) : -1, o = data.columns.indexOf(spec.order);
  const parts = [...new Set(final.map(({ r }) => (p < 0 ? 'all' : r[p])))];
  const part = (r: Value[]) => (p < 0 ? 'all' : r[p]);
  const n = final.length, frames = 2 + n + (spec.keepFirst ? 1 : 0);
  const posIn = (k: number) => final.slice(0, k).filter((x) => part(x.r) === part(final[k].r)).length;
  const used = (k: number, now: number) => {
    if (part(final[k].r) !== part(final[now].r) || k > now) return false;
    return spec.uses === 'so-far' ? true : spec.uses === 'previous' ? k === now - 1 : spec.uses === 'rank' ? false : k > now - spec.uses;
  };
  const caption = (f: number) => {
    if (f === 0) return `${n} rows from ${spec.table}. A window function adds a column and keeps every row.`;
    if (f === 1) return `${p >= 0 ? `PARTITION BY ${spec.partition}: a separate list for each ${spec.partition}. ` : ''}ORDER BY ${spec.order}${spec.desc ? ' DESC' : ''}: the order inside ${p >= 0 ? 'each list' : 'the list'}.`;
    if (f === n + 2) return spec.keepFirst!;
    const k = f - 2, v = say(final[k].r[w]), first = posIn(k) === 0;
    if (spec.uses === 'rank') return first ? `First row of ${p >= 0 ? `the ${say(final[k].r[p])} list` : 'the list'}, so it gets ${v}.` : `Next row in the same list: ${v}.`;
    if (spec.uses === 'previous') return first ? 'There is no row before this one in its list, so the answer is NULL.' : `Look one row back: ${v}.`;
    if (first) return `First row of ${p >= 0 ? `the ${say(final[k].r[p])} list` : 'the list'}: start again. The result is ${v}.`;
    return spec.uses === 'so-far' ? `All rows of this list up to here: ${v}.` : `This row and up to ${spec.uses - 1} rows before it: ${v}.`;
  };
  return <Player title={spec.title} frames={frames} caption={caption} speed={1700}>{(f) => {
    const now = f >= 2 && f < 2 + n ? f - 2 : -1;
    return <MovingTable columns={[...data.columns.slice(0, w), spec.label]} num={numeric(data)} marks={f ? [p, o].filter((x) => x >= 0) : []}
      rows={(f === 0 ? start : final).map(({ r, k }) => ({ key: String(k), cells: r.map((v, i) => (i === w && (f < 2 || (now >= 0 && k > now)) ? '' : <CellView key={i} v={v} />)),
        className: f === 0 ? '' : `g${parts.indexOf(part(r)) % 5} ${f === n + 2 ? (r[w] === 1 ? '' : 'struck') : k === now ? 'now' : now >= 0 && used(k, now) ? 'used' : ''}` }))} />;
  }}</Player>;
}
