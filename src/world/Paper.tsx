// Results on paper. A small result comes out as slips: one row is one slip. A large one is a printed list.
import { useEffect, useRef, useState } from 'react';
import type { Table, Value } from '../checker/sql.ts';
import { CellView, ResultTable } from '../components/ResultTable.tsx';
import { calm, useGlide } from './move.ts';

export const fitsSlips = (t: Table) => t.rows.length > 0 && t.rows.length <= 30 && t.columns.length <= 4;
let preferTable = false; // remembered until the app is closed

interface Props { table: Table; clip?: string; passed?: boolean }
export function Paper({ table, clip, passed }: Props) {
  const [asTable, setAsTable] = useState(preferTable);
  if (!fitsSlips(table)) return <ResultTable table={table} />;
  const flip = () => { preferTable = !asTable; setAsTable(!asTable); };
  return <>{asTable ? <ResultTable table={table} /> : <Slips table={table} clip={passed ? clip : undefined} />}
    <button className="btn quiet-btn swap" onClick={flip}>{asTable ? 'Show as slips' : 'Show as a table'}</button></>;
}

function Slips({ table, clip }: { table: Table; clip?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [clipped, setClipped] = useState(false);
  const col = clip ? table.columns.indexOf(clip) : -1;
  // The rows are complete and readable at once. A moment later, equal values find each other.
  useEffect(() => { setClipped(false); if (col < 0) return; const t = setTimeout(() => setClipped(true), calm() ? 0 : 420); return () => clearTimeout(t); }, [table, col]);
  useGlide(box, clipped);
  const groups = new Map<Value, number[]>();
  if (clipped && col >= 0) table.rows.forEach((r, i) => groups.set(r[col], [...(groups.get(r[col]) ?? []), i]));
  const twins = [...groups.values()].filter((g) => g.length > 1).sort((a, b) => Number(table.rows[a[0]][col]) - Number(table.rows[b[0]][col]));
  const paired = new Set(twins.flat());
  const text = (v: Value) => (v === null ? 'NULL' : typeof v === 'number' ? v.toLocaleString('en-US') : String(v)).length;
  const widest = Math.max(...table.columns.map((c, j) => c.length * 7.4 + Math.max(...table.rows.map((r) => text(r[j]))) * 9.6 + 34));
  const slip = (i: number, twin = false) => <dl key={i} data-key={i} className={`slip c${i % 3} ${twin ? 'twin' : twins.length ? 'rest' : ''}`} style={{ '--i': i, '--tilt': `${(((i * 47) % 9) - 4) * .35}deg` } as React.CSSProperties}>
    {table.columns.map((c, j) => <div key={j} className={twin && j === col ? 'same' : undefined}><dt>{c}</dt><dd><CellView v={table.rows[i][j]} /></dd></div>)}</dl>;
  return <div className="slips" ref={box} role="group" aria-label="Result, one slip for each row" style={{ '--w': `${(Math.min(290, Math.max(112, widest)) / 17).toFixed(1)}rem` } as React.CSSProperties}>
    {twins.map((g) => <div key={`g${g[0]}`} className="clipped" style={{ '--n': g.length } as React.CSSProperties}>{g.map((i) => slip(i, true))}</div>)}
    {table.rows.map((_, i) => !paired.has(i) && slip(i))}
  </div>;
}
