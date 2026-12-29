// Runs Python in a background thread so user code can never freeze the page.
import './classic-worker.js';
import { loadPyodide } from 'pyodide/pyodide.mjs';
import createPyodideModule from 'pyodide/pyodide.asm.mjs';
import harness from './harness.py?raw';

const BASE = 'https://engine.invalid/';
const files = new Map();
const realFetch = self.fetch.bind(self);
// Engine files come from memory, not the network.
self.fetch = (input, init) => {
  const url = typeof input === 'string' ? input : input.url ?? String(input);
  if (!url.startsWith(BASE)) return realFetch(input, init);
  const name = decodeURIComponent(url.slice(BASE.length));
  const blob = files.get(name);
  if (!blob) return Promise.resolve(new Response('missing ' + name, { status: 404 }));
  const type = name.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream';
  return Promise.resolve(new Response(blob, { status: 200, headers: { 'Content-Type': type } }));
};

let py;
let run;
async function init(msg) {
  for (const [k, v] of Object.entries(msg.files)) files.set(k, v);
  const lock = JSON.parse(await files.get('pyodide-lock.json').text());
  py = await loadPyodide({ indexURL: BASE, packageBaseUrl: BASE, lockFileContents: lock, createPyodideModule });
  py.FS.mkdirTree('/data');
  for (const [name, text] of Object.entries(msg.data ?? {})) py.FS.writeFile('/data/' + name, text);
  run = py.runPython(harness);
}

self.onmessage = async ({ data: msg }) => {
  try {
    if (msg.type === 'init') { await init(msg); self.postMessage({ id: msg.id, ok: true, version: py.version }); return; }
    if (msg.type === 'run') {
      self.postMessage({ id: msg.id, ok: true, result: JSON.parse(run(JSON.stringify(msg.request))) });
    }
    if (msg.type === 'packages') {
      for (const [k, v] of Object.entries(msg.files)) files.set(k, v);
      await py.loadPackage(Object.keys(msg.files).map((w) => BASE + w), { messageCallback() {}, checkIntegrity: false });
      py.runPython('import importlib; importlib.invalidate_caches()\nimport ' + msg.imports);
      self.postMessage({ id: msg.id, ok: true });
    }
  } catch (e) {
    self.postMessage({ id: msg.id, ok: false, error: String(e?.message ?? e) });
  }
};
