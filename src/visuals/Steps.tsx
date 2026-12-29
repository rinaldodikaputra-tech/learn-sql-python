// Runs short Python code line by line and shows how the variables change.
import { useEffect, useState } from 'react';
import { ResultTable } from '../components/ResultTable.tsx';
import { runPython, type PyStep, type PyVar } from '../engines/python.ts';
import type { VisualSpec } from '../lessons.ts';
import { Player } from './Player.tsx';

type Spec = Extract<VisualSpec, { kind: 'steps' }>;
const key = (v: PyVar) => v.text ?? JSON.stringify(v.table);
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

/** Names of variables that are new or different after a step. */
function changes(steps: PyStep[], i: number): Set<string> {
  const before = new Map(steps[i - 1]?.scopes.flatMap((s) => s.vars.map((v) => [`${s.name}/${v.name}`, key(v)])) ?? []);
  return new Set(steps[i].scopes.flatMap((s) => s.vars.filter((v) => before.get(`${s.name}/${v.name}`) !== key(v)).map((v) => `${s.name}/${v.name}`)));
}

function describe(steps: PyStep[], i: number): string {
  const s = steps[i], changed = changes(steps, i);
  const printed = s.out.slice(steps[i - 1]?.out.length ?? 0).trim();
  const parts: string[] = [];
  const news = s.scopes.flatMap((x) => x.vars.filter((v) => changed.has(`${x.name}/${v.name}`)).map((v) => (v.text !== undefined ? `${v.name} is now ${v.text}` : `${v.name} is a table with ${v.table!.size?.[0] ?? v.table!.rows.length} rows`)));
  if (s.returns !== undefined) return `Line ${s.line}: the function hands back ${s.returns}.`;
  if (s.back) parts.push(`back from ${s.back}()`);
  if (s.calls) parts.push(`call ${s.calls}`);
  if (s.test) parts.push(`${s.test[0]} is ${s.test[1] ? 'True, so go inside' : 'False, so skip this part'}`);
  if (s.loop) parts.push(news.length ? 'take the next item' : 'no items left, so the loop ends');
  if (news.length) parts.push(list(news));
  if (printed) parts.push(`it prints ${printed.replace(/\n/g, ', ')}`);
  return `Line ${s.line}: ${parts.length ? parts.join('; ') : 'done'}.`;
}

export function StepsVisual({ spec }: { spec: Spec }) {
  const [steps, setSteps] = useState<PyStep[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    setSteps(null); setError('');
    runPython(spec.code, { trace: true, files: spec.files, setup: spec.setup }).then((r) => {
      if (!live) return;
      if (r.steps?.length) setSteps(r.steps); else setError(r.error?.message ?? 'Nothing ran.');
    }, (e) => live && setError(String(e.message ?? e)));
    return () => { live = false; };
  }, [spec]);
  if (error) return <div className="panel bad">This visual could not load. {error}</div>;
  if (!steps) return <div className="visual loading"><p className="quiet">Starting Python for this visual…</p></div>;
  const lines = spec.code.split('\n');
  return <Player title={spec.title} frames={steps.length + 1} speed={2200}
    caption={(f) => (f === 0 ? 'Python reads from top to bottom, one line at a time. The marked line is the one that just ran.' : [describe(steps, f - 1), spec.notes?.[steps[f - 1].line]].filter(Boolean).join(' '))}>{(f) => {
      const s = f ? steps[f - 1] : null;
      const changed = f ? changes(steps, f - 1) : new Set<string>();
      const scopes = s?.scopes.filter((x) => x.vars.length || x.name) ?? [];
      return <div className="stepper">
        <pre className="code lines">{lines.map((l, i) => <span key={i} className={s?.line === i + 1 ? 'on' : ''}><i>{i + 1}</i>{l || ' '}{'\n'}</span>)}</pre>
        <div className="vars">
          <h4>Variables</h4>
          {!scopes.length && <p className="quiet small">Nothing yet.</p>}
          {scopes.map((x) => <div key={x.name} className={x.name ? 'scope' : ''}>
            {x.name && <p className="quiet small">Inside {x.name}()</p>}
            <dl>{x.vars.map((v) => <div key={v.name} className={`${changed.has(`${x.name}/${v.name}`) ? 'new' : ''} ${v.table && v.table.columns.length > 2 ? 'wide' : ''}`}>
              <dt><code>{v.name}</code> <span className="quiet small">{v.kind}</span></dt>
              <dd>{v.table ? <ResultTable table={v.table} show={8} caption={v.name} python /> : <code>{v.text}</code>}</dd></div>)}</dl>
          </div>)}
          {s?.out && <><h4>Printed</h4><pre className="stdout">{s.out}</pre></>}
        </div>
      </div>;
    }}</Player>;
}
