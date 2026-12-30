import { useRef, useState } from 'react';
import { Editor } from '../components/Editor.tsx';
import { OutputView, saveFile, type RunOutput } from '../components/Output.tsx';
import { Schema } from '../components/Schema.tsx';
import { toBase64 } from '../engines/python.ts';
import type { Lang } from '../lessons.ts';
import { runCode } from '../run.ts';
import { update, useProgress } from '../store.ts';

/** Files opened from the laptop. They stay in this tab and are gone after a refresh. */
let openFiles: Record<string, Uint8Array> = {};

export function PlaygroundScreen() {
  const s = useProgress();
  const [lang, setLang] = useState<Lang>('sql');
  const [out, setOut] = useState<Record<Lang, RunOutput | null>>({ sql: null, python: null });
  const [busy, setBusy] = useState(false);
  const [files, setFiles] = useState(openFiles);
  const [script, setScript] = useState<{ name: string; text: string } | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const code = s.playground[lang];
  const set = (v: string) => update((x) => ({ playground: { ...x.playground, [lang]: v } }));
  const result = out[lang];
  const jam = result && (result.kind === 'error' || result.kind === 'stopped' || result.kind === 'note');
  const keep = (f: typeof openFiles) => { openFiles = f; setFiles(f); };
  const run = async (text = code) => { setBusy(true); const o = await runCode(lang, text, { files, filesOut: true }); setOut((x) => ({ ...x, [lang]: o })); setBusy(false); };
  const peek = (t: string) => { const q = `SELECT *\nFROM ${t}\nLIMIT 10`; set(q); void run(q); };
  const open = async (list: FileList | null) => {
    const data = { ...files };
    for (const f of list ?? []) {
      if (f.name.toLowerCase().endsWith('.py')) setScript({ name: f.name, text: (await f.text()).replace(/^\uFEFF/, '').replace(/\r\n/g, '\n') });
      else data[f.name] = new Uint8Array(await f.arrayBuffer());
    }
    keep(data);
  };
  return <main className="world">
    <h1 className="sr">Free practice</h1>
    <div className="scene investigate"><div className={`ex ${busy ? 'busy' : ''}`}>
      <section className="question" aria-label="Code">
        <div className="row"><div className="tabs" role="tablist">{(['sql', 'python'] as const).map((l) => <button key={l} role="tab" aria-selected={lang === l} onClick={() => setLang(l)}>{l === 'sql' ? 'SQL' : 'Python'}</button>)}</div>
          <span className="quiet small">Try anything. The practice data cannot be broken.</span></div>
        {lang === 'python' && script && <div className="panel info row"><span>Replace the code in the editor with <code>{script.name}</code>?</span><button className="btn primary" onClick={() => { set(script.text); setScript(null); }}>Replace</button><button className="btn" onClick={() => setScript(null)}>Keep my code</button></div>}
        <Editor key={lang} value={code} lang={lang} label={`${lang === 'sql' ? 'SQL' : 'Python'} playground editor`} onChange={set} onRun={() => run()} />
        <div className="row toolbar"><button className="btn primary" onClick={() => run()} disabled={busy}>Run</button>
          {lang === 'python' && <button className="btn" onClick={() => saveFile({ name: 'script.py', b64: toBase64(code) })}>Save script</button>}
          <span className="quiet small">{busy ? (lang === 'python' ? 'Running… Python needs a few seconds the first time.' : 'Running…') : 'Ctrl or ⌘ + Enter runs it. Anything over 10 seconds is stopped.'}</span></div>
        {jam && <div className="jammed"><OutputView out={result} /></div>}
        {lang === 'python' && <section className="myfiles"><h2>Your files</h2>
          <p className="quiet small">Open a script (.py), CSV or Excel file from your laptop. It stays in this browser tab, and nothing is uploaded. Do not use real company or customer data.</p>
          <input ref={picker} type="file" multiple hidden data-testid="open-files" accept=".py,.csv,.tsv,.txt,.json,.html,.xlsx" onChange={(e) => { void open(e.target.files).then(() => { if (picker.current) picker.current.value = ''; }); }} />
          <button className="btn" onClick={() => picker.current?.click()}>Open files</button>
          <ul>{Object.entries(files).map(([n, b]) => <li key={n}><code>{n}</code> <span className="quiet small">{Math.max(1, Math.round(b.length / 1024)).toLocaleString('en-US')} KB</span> <button className="link" aria-label={`Remove ${n}`} onClick={() => { const { [n]: _, ...rest } = files; keep(rest); }}>Remove</button></li>)}</ul>
        </section>}
        <section className="tables"><h2>Tables</h2>
          <Schema extra={(t) => (lang === 'sql' ? <button className="btn" onClick={() => peek(t.name)}>See 10 rows</button> : <p className="quiet small">In Python this is the file <code>{t.name}.csv</code>.</p>)} /></section>
      </section>
      <section className="results" aria-label="Results">
        <div className="progress" aria-hidden="true" />
        <div className="out">{result && !jam ? <OutputView out={result} rows={{}} /> : <p className="empty">{jam ? 'No result. The message is under your code.' : busy ? '' : 'Results appear here.'}</p>}</div>
      </section>
    </div></div>
  </main>;
}
