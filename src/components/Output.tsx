// Everything that appears under the editor: results, plain-language errors and answer feedback.
import type { CheckResult } from '../checker/sql.ts';
import type { PlainError } from '../checker/explain.ts';
import { MAX_ROWS, type SqlResult } from '../engines/sql.ts';
import type { PyResult } from '../engines/python.ts';
import { ResultTable } from './ResultTable.tsx';

export type RunOutput =
  | { kind: 'sql'; result: SqlResult }
  | { kind: 'python'; result: PyResult }
  | { kind: 'error'; error: PlainError }
  | { kind: 'stopped'; message: string }
  | { kind: 'choose' }
  | { kind: 'note'; message: string };

export function OutputView({ out }: { out: RunOutput }) {
  if (out.kind === 'choose') return null;
  if (out.kind === 'note') return <div className="panel warn" role="status">{out.message}</div>;
  if (out.kind === 'stopped') return <div className="panel warn" role="status"><strong>{out.message}</strong><p>Your code is still in the editor. It was probably doing far more work than needed: look for a loop that never ends or a join without a matching condition.</p></div>;
  if (out.kind === 'error') return <div className="panel bad" role="status">
    <strong>{out.error.title}{out.error.line ? ` (line ${out.error.line})` : ''}</strong>
    <p>{out.error.help}</p>
    <details><summary>Original message</summary><pre>{out.error.raw}</pre></details>
  </div>;
  if (out.kind === 'python') return <div className="result">
    {out.result.stdout && <pre className="stdout">{out.result.stdout}</pre>}
    {out.result.value !== null && <pre className="stdout">{out.result.value}</pre>}
    {!out.result.stdout && out.result.value === null && <p className="quiet">It ran and printed nothing.</p>}
  </div>;
  const n = out.result.rows.length;
  return <div className="result">
    <p className="quiet meta" data-testid="row-count">{out.result.cut ? `More than ${MAX_ROWS.toLocaleString('en-US')} rows. Add LIMIT or a filter.` : `${n.toLocaleString('en-US')} ${n === 1 ? 'row' : 'rows'}`}{n > 100 ? ' (showing the first 100)' : ''}</p>
    <ResultTable table={out.result} />
  </div>;
}

export type Feedback = { kind: 'sql'; check: CheckResult } | { kind: 'python'; tests: PyResult['tests'] } | { kind: 'choose'; message: string };
export function FeedbackView({ fb }: { fb: Feedback }) {
  if (fb.kind === 'choose') return <div className="panel bad" role="status" data-testid="feedback"><strong>Not yet.</strong> {fb.message}</div>;
  if (fb.kind === 'python') return <div className="panel bad" role="status"><strong>Not yet.</strong>
    <ul className="tests">{fb.tests.map((t, i) => <li key={i} className={t.ok ? 'ok' : 'no'}>{t.name}{!t.ok && <>: got <code>{t.actual}</code>, expected <code>{t.expected}</code></>}</li>)}</ul>
  </div>;
  const { check: c } = fb;
  const part = (title: string, rows: CheckResult['missing']) => rows.length > 0 && <section>
    <h4>{title}{rows.length > 5 && <span className="quiet"> (first 5 of {rows.length.toLocaleString('en-US')})</span>}</h4>
    <ResultTable table={{ columns: c.columns, rows }} show={5} caption={title} />
  </section>;
  return <div className="panel bad" role="status" data-testid="feedback">
    <strong>Not yet.</strong> {c.messages.join(' ')}
    {part('Missing from your result', c.missing)}
    {part('In your result but should not be', c.extra)}
    {c.different.length > 0 && <section>
      <h4>Different values{c.different.length > 5 && <span className="quiet"> (first 5 of {c.different.length})</span>}</h4>
      <p className="quiet">Yours</p>
      <ResultTable table={{ columns: c.columns, rows: c.different.slice(0, 5).map((d) => d.row) }} marks={new Map(c.different.map((d, i) => [i, d.cells]))} caption="Your rows" />
      <p className="quiet">Expected</p>
      <ResultTable table={{ columns: c.columns, rows: c.different.slice(0, 5).map((d) => d.expected) }} marks={new Map(c.different.map((d, i) => [i, d.cells]))} caption="Expected rows" />
    </section>}
  </div>;
}
