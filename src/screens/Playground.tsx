import { useState } from 'react';
import { Editor } from '../components/Editor.tsx';
import { OutputView, type RunOutput } from '../components/Output.tsx';
import { TABLES } from '../data/schema.ts';
import type { Lang } from '../lessons.ts';
import { runCode } from '../run.ts';
import { update, useProgress } from '../store.ts';

export function PlaygroundScreen() {
  const s = useProgress();
  const [lang, setLang] = useState<Lang>('sql');
  const [out, setOut] = useState<Record<Lang, RunOutput | null>>({ sql: null, python: null });
  const [busy, setBusy] = useState(false);
  const code = s.playground[lang];
  const set = (v: string) => update((x) => ({ playground: { ...x.playground, [lang]: v } }));
  const run = async (text = code) => { setBusy(true); const o = await runCode(lang, text); setOut((x) => ({ ...x, [lang]: o })); setBusy(false); };
  const peek = (t: string) => { const q = `SELECT *\nFROM ${t}\nLIMIT 10`; set(q); void run(q); };
  return <main className="page wide">
    <h1>Playground</h1>
    <p className="lead">Try anything. The practice data cannot be changed or broken. Do not paste real company or customer data here.</p>
    <div className="split play">
      <aside className="pane schema"><h2>Tables</h2>
        {TABLES.map((t) => <details key={t.name}><summary>{t.name}</summary>
          <p>{t.about} <strong>{t.grain}</strong></p>
          <dl>{t.columns.map((c) => <div key={c.name}><dt><code>{c.name}</code> <span className="quiet small">{({ INTEGER: 'number', BIGINT: 'number', DOUBLE: 'number', VARCHAR: 'text', BOOLEAN: 'true/false', DATE: 'date', TIMESTAMP: 'date and time' })[c.type]}</span></dt><dd>{c.about}</dd></div>)}</dl>
          {lang === 'sql' ? <button className="btn" onClick={() => peek(t.name)}>See 10 rows</button> : <p className="quiet small">In Python this is the file <code>{t.name}.csv</code>.</p>}
        </details>)}
      </aside>
      <div className="pane work">
        <div className="tabs" role="tablist">{(['sql', 'python'] as const).map((l) => <button key={l} role="tab" aria-selected={lang === l} onClick={() => setLang(l)}>{l === 'sql' ? 'SQL' : 'Python'}</button>)}</div>
        <Editor key={lang} value={code} lang={lang} label={`${lang === 'sql' ? 'SQL' : 'Python'} playground editor`} onChange={set} onRun={() => run()} />
        <div className="row toolbar"><button className="btn primary" onClick={() => run()} disabled={busy}>Run</button><span className="quiet small">{busy ? (lang === 'python' ? 'Running… Python needs a few seconds the first time.' : 'Running…') : 'Ctrl or ⌘ + Enter runs it. Anything over 10 seconds is stopped.'}</span></div>
        {out[lang] && <OutputView out={out[lang]!} />}
      </div>
    </div>
  </main>;
}
