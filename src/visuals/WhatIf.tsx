// "What if" controls: change a value and the real query runs again straight away.
import { useEffect, useRef, useState } from 'react';
import { ResultTable } from '../components/ResultTable.tsx';
import { OutputView, type RunOutput } from '../components/Output.tsx';
import { runCode } from '../run.ts';
import { runSql, type SqlResult } from '../engines/sql.ts';
import type { Block, Control } from '../lessons.ts';

const show = (c: Control, v: number | string) => (c.unit === 'idr' ? `Rp${Number(v).toLocaleString('en-US')}` : typeof v === 'number' ? v.toLocaleString('en-US') : v);

export function WhatIf({ block }: { block: Extract<Block, { type: 'whatif' }> }) {
  const [values, setValues] = useState<Record<string, number | string>>(() => Object.fromEntries(block.controls.map((c) => [c.name, c.value])));
  const [result, setResult] = useState<SqlResult | null>(null);
  const [error, setError] = useState('');
  const [out, setOut] = useState<RunOutput | null>(null);
  const python = block.lang === 'python';
  const latest = useRef(0);
  const parts = block.template.split(/(\{\{\w+\}\})/g);
  const fill = (p: string) => (p.startsWith('{{') ? String(values[p.slice(2, -2)]) : p);
  const sql = parts.map(fill).join('');
  useEffect(() => {
    const mine = ++latest.current;
    const t = setTimeout(() => {
      if (python) { runCode('python', sql, { files: block.files, setup: block.setup }).then((o) => { if (mine === latest.current) setOut(o); }); return; }
      runSql(sql).then((r) => { if (mine === latest.current) { setResult(r); setError(''); } }, (e) => { if (mine === latest.current) setError(String(e.message ?? e)); });
    }, python ? 200 : 60);
    return () => clearTimeout(t);
  }, [sql]);
  return <section className="whatif" data-testid="whatif">
    <h3>What if: {block.title}</h3>
    <p>{block.ask}</p>
    {block.controls.map((c) => <div className="control" key={c.name}>
      <label htmlFor={`wi-${c.name}`}>{c.label}{c.type === 'range' && <output>{show(c, values[c.name])}</output>}</label>
      {c.type === 'range'
        ? <input id={`wi-${c.name}`} type="range" min={c.min} max={c.max} step={c.step} value={values[c.name]} onChange={(e) => setValues({ ...values, [c.name]: Number(e.target.value) })} />
        : <select id={`wi-${c.name}`} value={values[c.name]} onChange={(e) => setValues({ ...values, [c.name]: e.target.value })}>{c.options!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>}
    </div>)}
    <pre className="code">{parts.map((p, i) => (p.startsWith('{{') ? <mark key={i}>{fill(p)}</mark> : p))}</pre>
    {python ? (out ? <OutputView out={out} /> : <p className="quiet">Starting Python…</p>) : error ? <p className="panel bad">{error}</p> : result && <>
      <p className="meta"><strong data-testid="whatif-count">{result.rows.length.toLocaleString('en-US')}</strong> {result.rows.length === 1 ? 'row' : 'rows'} in the result{result.rows.length > 5 ? ', first 5 shown' : ''}</p>
      <ResultTable table={result} show={5} caption="What-if result" />
    </>}
  </section>;
}
