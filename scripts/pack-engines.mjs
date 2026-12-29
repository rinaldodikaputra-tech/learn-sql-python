// Packs the SQL and Python engines into plain script files.
// Pages opened by double-click cannot fetch files, but they can load <script> files,
// so each engine file is compressed and stored as text inside a script.
import { build } from 'vite';
import { gzipSync } from 'node:zlib';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'app/engine');
// Files are overwritten in place; dataset.js is written by build-data.mjs.
mkdirSync(out, { recursive: true });

const sizes = [];
function pack(name, bytes) {
  const b64 = gzipSync(bytes, { level: 9 }).toString('base64');
  const file = `${name.replace(/[^\w.-]/g, '_')}.js`;
  writeFileSync(path.join(out, file), `(window.__ENGINE=window.__ENGINE||{})[${JSON.stringify(name)}]="${b64}";\n`);
  sizes.push([file, (b64.length / 1e6).toFixed(1) + ' MB']);
  return file;
}
const nm = (p) => readFileSync(path.join(root, 'node_modules', p));

// --- DuckDB ---
pack('duckdb.wasm', nm('@duckdb/duckdb-wasm/dist/duckdb-eh.wasm'));
pack('duckdb.worker', Buffer.concat([
  readFileSync(path.join(root, 'src/engines/duckdb-shim.js')), Buffer.from('\n'),
  nm('@duckdb/duckdb-wasm/dist/duckdb-browser-eh.worker.js'),
]));

// --- Pyodide ---
const result = await build({
  root, configFile: false, logLevel: 'error', publicDir: false,
  plugins: [{
    // The worker is loaded from memory, so it has no real address. Give it a fixed one.
    name: 'fixed-address', enforce: 'pre',
    transform: (code, id) => id.endsWith('pyodide.asm.mjs')
      ? code.replaceAll('import.meta.url', '"https://engine.invalid/pyodide.asm.mjs"') : null,
  }],
  build: {
    write: false, minify: true, target: 'es2022',
    lib: { entry: path.join(root, 'src/engines/python.worker.js'), formats: ['iife'], name: 'PythonWorker', fileName: () => 'python.worker.js' },
  },
});
const chunks = (Array.isArray(result) ? result[0] : result).output.filter((o) => o.type === 'chunk');
if (chunks.length !== 1) throw new Error('Expected one worker file, got ' + chunks.length);
pack('python.worker', Buffer.from(chunks[0].code));
pack('pyodide.asm.wasm', nm('pyodide/pyodide.asm.wasm'));
pack('python_stdlib.zip', nm('pyodide/python_stdlib.zip'));
pack('pyodide-lock.json', nm('pyodide/pyodide-lock.json'));

// --- Optional extras, present once scripts/fetch-extras.mjs has been run ---
const manifest = { wheels: [], extensions: [] };
for (const [dir, key] of [['wheels', 'wheels'], ['duckdb-ext', 'extensions']]) {
  const d = path.join(root, 'vendor', dir);
  if (!existsSync(d)) continue;
  for (const f of readdirSync(d).sort()) { pack(f, readFileSync(path.join(d, f))); manifest[key].push(f); }
}
writeFileSync(path.join(out, 'manifest.js'), `window.__ENGINE_MANIFEST=${JSON.stringify(manifest)};\n`);
console.table(sizes);
