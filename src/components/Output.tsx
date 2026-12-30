// Everything that appears under the editor: results, plain-language errors and answer feedback.
import type { CheckResult } from '../checker/sql.ts';
import type { PlainError } from '../checker/explain.ts';
import { MAX_ROWS, type SqlResult } from '../engines/sql.ts';
import type { PyResult, PyTable } from '../engines/python.ts';
import { Paper } from '../world/Paper.tsx';
import { ResultTable } from './ResultTable.tsx';

export type RunOutput =
  | { kind: 'sql'; result: SqlResult }
  | { kind: 'python'; result: PyResult }
  | { kind: 'error'; error: PlainError; printed?: string }
  | { kind: 'stopped'; message: string }
  | { kind: 'choose' }
  | { kind: 'note'; message: string };

const count = (n: number, w: string) => `${n.toLocaleString('en-US')} ${w}${n === 1 ? '' : 's'}`;
const size = ({ size: s, rows }: PyTable) => `${count(s?.[0] ?? rows.length, 'row')}, ${count(s?.[1] ?? 1, 'column')}${(s?.[0] ?? 0) > rows.length ? ` (showing the first ${rows.length})` : ''}`;
export function saveFile(f: { name: string; b64: string }) {
  const url = URL.createObjectURL(new Blob([Uint8Array.from(atob(f.b64), (c) => c.charCodeAt(0))]));
  const a = document.createElement('a');
  a.href = url; a.download = f.name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** "paper" prints small SQL results as slips. */
export function OutputView({ out, paper }: { out: RunOutput; paper?: { clip?: string; passed?: boolean } }) {
  if (out.kind === 'choose') return null;
  if (out.kind === 'note') return <div className="panel warn" role="status">{out.message}</div>;
  if (out.kind === 'stopped') return <div className="panel warn" role="status"><strong>{out.message}</strong><p>Your code is still in the editor. It was probably doing far more work than needed: look for a loop that never ends or a join without a matching condition.</p></div>;
  if (out.kind === 'error') return <div className="panel bad" role="status">
    <strong>{out.error.title}{out.error.line ? ` (line ${out.error.line})` : ''}</strong>
    <p>{out.error.help}</p>
    <details><summary>Original message</summary><pre>{out.error.raw}</pre></details>
    {out.printed && <details><summary>Printed before the error</summary><pre>{out.printed}</pre></details>}
  </div>;
  if (out.kind === 'python') return <div className="result">
    {out.result.stdout && <pre className="stdout">{out.result.stdout}</pre>}
    {out.result.value !== null && <pre className="stdout">{out.result.value}</pre>}
    {out.result.table && <><p className="quiet meta" data-testid="row-count">{size(out.result.table)}</p><ResultTable table={out.result.table} python /></>}
    {out.result.images?.map((b, i) => <img key={i} className="chart" src={`data:image/png;base64,${b}`} alt="Chart drawn by your code" />)}
    {(out.result.files?.length ?? 0) > 0 && <div className="files"><p className="quiet small">{out.result.files!.length === 1 ? 'Your code wrote this file:' : 'Your code wrote these files:'}</p>{out.result.files!.map((f) => <div className="row" key={f.name}><code>{f.name}</code><button className="btn" onClick={() => saveFile(f)}>Save to my laptop</button></div>)}</div>}
    {!out.result.stdout && out.result.value === null && !out.result.table && !out.result.images?.length && !out.result.files?.length && <p className="quiet">It ran and printed nothing.</p>}
  </div>;
  const n = out.result.rows.length;
  return <div className="result">
    <p className="quiet meta" data-testid="row-count">{out.result.cut ? `More than ${MAX_ROWS.toLocaleString('en-US')} rows. Add LIMIT or a filter.` : `${n.toLocaleString('en-US')} ${n === 1 ? 'row' : 'rows'}`}{n > 100 ? ' (showing the first 100)' : ''}</p>
    {paper ? <Paper table={out.result} {...paper} /> : <ResultTable table={out.result} />}
  </div>;
}

export type Feedback = { kind: 'sql'; check: CheckResult; python?: boolean } | { kind: 'python'; tests: PyResult['tests'] } | { kind: 'choose'; message: string };
export function FeedbackView({ fb }: { fb: Feedback }) {
  if (fb.kind === 'choose') return <div className="panel bad" role="status" data-testid="feedback"><strong>Not yet.</strong> {fb.message}</div>;
  if (fb.kind === 'python') return <div className="panel bad" role="status" data-testid="feedback"><strong>Not yet.</strong>
    <ul className="tests">{fb.tests.map((t, i) => <li key={i} className={t.ok ? 'ok' : 'no'}>{t.name}{!t.ok && <>: got <code>{t.actual}</code>, expected <code>{t.expected}</code></>}</li>)}</ul>
  </div>;
  const { check: c, python } = fb;
  const part = (title: string, rows: CheckResult['missing']) => rows.length > 0 && <section>
    <h4>{title}{rows.length > 5 && <span className="quiet"> (first 5 of {rows.length.toLocaleString('en-US')})</span>}</h4>
    <ResultTable table={{ columns: c.columns, rows }} show={5} caption={title} python={python} />
  </section>;
  return <div className="panel bad" role="status" data-testid="feedback">
    <strong>Not yet.</strong> {c.messages.join(' ')}
    {part('Missing from your result', c.missing)}
    {part('In your result but should not be', c.extra)}
    {c.different.length > 0 && <section>
      <h4>Different values{c.different.length > 5 && <span className="quiet"> (first 5 of {c.different.length})</span>}</h4>
      <p className="quiet">Yours</p>
      <ResultTable table={{ columns: c.columns, rows: c.different.slice(0, 5).map((d) => d.row) }} marks={new Map(c.different.map((d, i) => [i, d.cells]))} caption="Your rows" python={python} />
      <p className="quiet">Expected</p>
      <ResultTable table={{ columns: c.columns, rows: c.different.slice(0, 5).map((d) => d.expected) }} marks={new Map(c.different.map((d, i) => [i, d.cells]))} caption="Expected rows" python={python} />
    </section>}
  </div>;
}
