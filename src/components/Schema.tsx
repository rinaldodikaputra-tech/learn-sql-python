import type { ReactNode } from 'react';
import type { Challenge } from '../lessons.ts';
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

/** What a question works with: the practice tables, and any extra files of the lesson. */
export function Lookup({ ch }: { ch: Challenge }) {
  if (ch.lang === 'choose') return null;
  const sql = (ch.lang ?? 'sql') === 'sql';
  const text = `${ch.prompt} ${ch.starter ?? ''} ${ch.solution}`;
  const files = Object.entries(ch.files ?? {}).filter(([n]) => text.includes(n));
  const tables = sql || TABLES.some((t) => text.includes(`${t.name}.csv`)) || text.includes('duckdb');
  return <>
    {files.map(([n, v]) => <details className="lookup" key={n}><summary>Look at {n}</summary><pre className="code">{v.split('\n').slice(0, 30).join('\n')}</pre></details>)}
    {tables && <details className="lookup"><summary>Look up a table</summary><Schema /></details>}
  </>;
}
