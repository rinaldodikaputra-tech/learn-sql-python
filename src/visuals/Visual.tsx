// Draws lesson visuals. Lesson files say which rows and conditions to use; the real SQL engine works out the result.
import { useEffect, useState } from 'react';
import type { Value } from '../checker/sql.ts';
import { CellView } from '../components/ResultTable.tsx';
import { runSql, type SqlResult } from '../engines/sql.ts';
import type { VisualSpec } from '../lessons.ts';
import { GroupVisual, JoinVisual, SortVisual, WindowVisual } from './Moving.tsx';
import { Player } from './Player.tsx';
import { StepsVisual } from './Steps.tsx';

type Of<K extends VisualSpec['kind']> = Extract<VisualSpec, { kind: K }>;

type OneTable = Exclude<VisualSpec, { kind: 'join' | 'steps' }>;
function queryFor(spec: OneTable) {
  if (spec.kind === 'filter') return `SELECT *, ${spec.conditions.map((c, i) => `(${c.sql}) AS __c${i}`).join(', ')}, (${spec.keepSql}) AS __keep FROM (${spec.rowsSql})`;
  if (spec.kind === 'window') return `SELECT *, (${spec.sql}) AS __w FROM (${spec.rowsSql}) ORDER BY ${spec.partition ? spec.partition + ', ' : ''}${spec.order}${spec.desc ? ' DESC' : ''}`;
  return spec.rowsSql;
}
/** The queries behind a visual. The lesson tests run these too. */
export function visualQueries(spec: VisualSpec): string[] {
  if (spec.kind === 'steps') return [];
  if (spec.kind === 'join') return [spec.left.sql, spec.right.sql];
  if (spec.kind === 'group') return [spec.rowsSql, `SELECT ${spec.by}, ${spec.aggs.map((a, i) => `${a.sql} AS a${i}`).join(', ')}${spec.having ? `, (${spec.having.sql}) AS __keep` : ''} FROM (${spec.rowsSql}) GROUP BY ${spec.by} ORDER BY ${spec.by} NULLS LAST`];
  return [queryFor(spec)];
}

export function Visual({ spec }: { spec: VisualSpec }) {
  const [data, setData] = useState<SqlResult[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    setData(null); setError('');
    Promise.all(visualQueries(spec).map((q) => runSql(q))).then((d) => live && setData(d), (e) => live && setError(String(e.message ?? e)));
    return () => { live = false; };
  }, [spec]);
  if (error) return <div className="panel bad">This visual could not load. {error}</div>;
  if (!data) return <div className="visual loading"><p className="quiet">Loading the visual…</p></div>;
  switch (spec.kind) {
    case 'select': return <SelectVisual spec={spec} data={data[0]} />;
    case 'filter': return <FilterVisual spec={spec} data={data[0]} />;
    case 'sort': return <SortVisual spec={spec} data={data[0]} />;
    case 'group': return <GroupVisual spec={spec} data={data[0]} groups={data[1]} />;
    case 'join': return <JoinVisual spec={spec} left={data[0]} right={data[1]} />;
    case 'steps': return <StepsVisual spec={spec} />;
    case 'window': return <WindowVisual spec={spec} data={data[0]} />;
  }
}

function SelectVisual({ spec, data }: { spec: Of<'select'>; data: SqlResult }) {
  const names = spec.keep.join(', ');
  const steps = ['all', 'pick', 'keep', ...(spec.rename ? ['rename'] : []), ...(spec.limit ? ['limit'] : [])];
  const at = (f: number, s: string) => steps.indexOf(s) !== -1 && f >= steps.indexOf(s);
  const renames = Object.entries(spec.rename ?? {}).map(([a, b]) => `${a} becomes ${b}`).join(', ');
  const text: Record<string, string> = {
    all: `FROM ${spec.table}: start with the whole table. Here are its first ${data.rows.length} rows.`,
    pick: `SELECT ${names}: find the columns you named.`,
    keep: 'The other columns are left out of the result. The table itself does not change.',
    rename: `AS changes the heading in the result: ${renames}.`,
    limit: `LIMIT ${spec.limit}: keep only ${spec.limit} rows and stop.`,
  };
  return <Player title={spec.title} frames={steps.length} caption={(f) => text[steps[f]]}>{(f) =>
    <div className="table-wrap"><table className="data anim">
      <thead><tr>{data.columns.map((c) => <th key={c} className={(spec.keep.includes(c) ? (at(f, 'pick') ? 'pick' : '') : at(f, 'keep') ? 'gone' : at(f, 'pick') ? 'dim' : '')}>
        {at(f, 'rename') && spec.rename?.[c] ? spec.rename[c] : c}</th>)}</tr></thead>
      <tbody>{data.rows.map((r, i) => <tr key={i} className={at(f, 'limit') && i >= spec.limit! ? 'gone' : ''}>{r.map((v, j) => {
        const kept = spec.keep.includes(data.columns[j]);
        return <td key={j} className={kept ? (at(f, 'pick') ? 'pick' : '') : at(f, 'keep') ? 'gone' : at(f, 'pick') ? 'dim' : ''}><CellView v={v} /></td>;
      })}</tr>)}</tbody>
    </table></div>}
  </Player>;
}

const Answer = ({ v }: { v: Value }) => v === true ? <span className="yes">true</span> : v === false ? <span className="no">false</span> : <span className="unknown">unknown</span>;

function FilterVisual({ spec, data }: { spec: Of<'filter'>; data: SqlResult }) {
  const nc = spec.conditions.length;
  const width = data.columns.length - nc - 1;
  const n = data.rows.length;
  const keep = (r: Value[]) => r[r.length - 1] === true;
  const kept = data.rows.filter(keep).length;
  const caption = (f: number) => {
    if (f === 0) return `${n} rows from ${spec.table}. WHERE checks them one at a time.`;
    if (f === n + 1) return `${kept} of ${n} rows are left. Rows that did not answer "true" are gone from the result.`;
    const r = data.rows[f - 1];
    const word = (v: Value) => (v === null ? 'unknown' : String(v));
    const parts = spec.conditions.map((c, i) => `${c.label} is ${word(r[width + i])}`).join('; ');
    return `Row ${f}: ${parts}. ${keep(r) ? 'Keep it.' : 'Leave it out.'}`;
  };
  return <Player title={spec.title} frames={n + 2} caption={caption} speed={1700}>{(f) =>
    <div className="table-wrap"><table className="data anim">
      <thead><tr>{data.columns.slice(0, width).map((c) => <th key={c}>{c}</th>)}{spec.conditions.map((c) => <th key={c.label} className="cond">{c.label}</th>)}<th className="cond">{spec.keepLabel}</th></tr></thead>
      <tbody>{data.rows.map((r, i) => {
        const seen = i < f;
        const state = f === n + 1 && !keep(r) ? 'gone' : i === f - 1 ? 'now' : seen ? (keep(r) ? 'kept' : 'dim') : '';
        return <tr key={i} className={state}>{r.slice(0, width).map((v, j) => <td key={j} className={typeof v === 'number' ? 'num' : ''}><CellView v={v} /></td>)}
          {spec.conditions.map((_, j) => <td key={'c' + j} className="cond">{seen && <Answer v={r[width + j]} />}</td>)}
          <td className="cond">{seen && (keep(r) ? <span className="yes">keep</span> : <span className="no">leave out</span>)}</td></tr>;
      })}</tbody>
    </table></div>}
  </Player>;
}
