// A result, where one row is one thing that can move. After a right answer, rows with the same value can find each other.
import { useEffect, useRef, useState } from 'react';
import type { Table, Value } from '../checker/sql.ts';
import { ResultTable } from '../components/ResultTable.tsx';
import { calm, useGlide } from './move.ts';

export function Rows({ table, clip, passed }: { table: Table; clip?: string; passed?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [paired, setPaired] = useState(false);
  const col = clip && passed ? table.columns.indexOf(clip) : -1;
  // The rows are complete and readable at once. A moment later, equal values move together.
  useEffect(() => { setPaired(false); if (col < 0) return; const t = setTimeout(() => setPaired(true), calm() ? 0 : 420); return () => clearTimeout(t); }, [table, col]);
  useGlide(box, paired);
  if (!paired || col < 0) return <div className="rows" ref={box}><ResultTable table={table} keys={table.rows.map((_, i) => i)} /></div>;
  const groups = new Map<Value, number[]>();
  table.rows.forEach((r, i) => groups.set(r[col], [...(groups.get(r[col]) ?? []), i]));
  const twins = [...groups.values()].filter((g) => g.length > 1).sort((a, b) => Number(table.rows[a[0]][col]) - Number(table.rows[b[0]][col]));
  const first = new Set(twins.map((g) => g[0])), together = twins.flat(), same = new Set(together);
  const keys = [...together, ...table.rows.map((_, i) => i).filter((i) => !same.has(i))];
  return <div className="rows" ref={box}><ResultTable table={{ ...table, rows: keys.map((i) => table.rows[i]) }} keys={keys}
    rowClass={(i) => (same.has(keys[i]) ? `same ${first.has(keys[i]) ? 'first' : ''}` : same.size ? 'rest' : '')} /></div>;
}
