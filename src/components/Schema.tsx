import type { ReactNode } from 'react';
import { TABLES, type TableInfo } from '../data/schema.ts';
const KIND = { INTEGER: 'number', BIGINT: 'number', DOUBLE: 'number', VARCHAR: 'text', BOOLEAN: 'true/false', DATE: 'date', TIMESTAMP: 'date and time' } as const;

/** Every table with its columns. Used in the playground and next to exercises. */
export function Schema({ extra }: { extra?: (t: TableInfo) => ReactNode }) {
  return <div className="schema">{TABLES.map((t) => <details key={t.name}><summary>{t.name}</summary>
    <p>{t.about} <strong>{t.grain}</strong></p>
    <dl>{t.columns.map((c) => <div key={c.name}><dt><code>{c.name}</code> <span className="quiet small">{KIND[c.type]}</span></dt><dd>{c.about}</dd></div>)}</dl>
    {extra?.(t)}
  </details>)}</div>;
}
