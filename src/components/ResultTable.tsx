import type { Table, Value } from '../checker/sql.ts';

export function CellView({ v, python }: { v: Value; python?: boolean }) {
  if (v === null) return <span className="null">{python ? 'NaN' : 'NULL'}</span>;
  if (python && typeof v === 'boolean') return <>{v ? 'True' : 'False'}</>;
  if (typeof v === 'number') return <>{Number.isInteger(v) ? v.toLocaleString('en-US', { useGrouping: Math.abs(v) >= 10000 }) : v.toLocaleString('en-US', { maximumFractionDigits: 4 })}</>;
  return <>{String(v)}</>;
}
interface Props { table: Table; show?: number; marks?: Map<number, number[]>; caption?: string; python?: boolean; /** Names for the rows, so they can move. */ keys?: number[]; rowClass?: (i: number) => string }
export function ResultTable({ table, show = 100, marks, caption, python, keys, rowClass }: Props) {
  const numeric = table.columns.map((_, i) => table.rows.some((r) => typeof r[i] === 'number') && table.rows.every((r) => r[i] === null || typeof r[i] === 'number'));
  return <div className="table-wrap" tabIndex={0} role="region" aria-label={caption ?? 'Result table'}>
    <table className="data">
      <thead><tr>{table.columns.map((c, i) => <th key={i} className={numeric[i] ? 'num' : ''}>{c}</th>)}</tr></thead>
      <tbody>{table.rows.slice(0, show).map((r, i) => <tr key={keys?.[i] ?? i} data-key={keys?.[i]} className={rowClass?.(i)}>{r.map((v, j) =>
        <td key={j} className={(numeric[j] ? 'num ' : '') + (marks?.get(i)?.includes(j) ? 'mark' : '')}><CellView v={v} python={python} /></td>)}</tr>)}</tbody>
    </table>
    {table.rows.length === 0 && <p className="quiet pad">No rows.</p>}
  </div>;
}
