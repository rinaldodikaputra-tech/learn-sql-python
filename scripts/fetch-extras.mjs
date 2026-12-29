// Downloads pandas, matplotlib and friends (from Pyodide's site), Excel support (from PyPI)
// and DuckDB's timezone support. Only needed when versions change; the results are packed into app/engine.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lock = JSON.parse(readFileSync(path.join(root, 'node_modules/pyodide/pyodide-lock.json')));
const version = JSON.parse(readFileSync(path.join(root, 'node_modules/pyodide/package.json'))).version;
const DUCKDB = 'v1.5.4'; // must match SELECT version() in the packed engine
// curl follows the machine's proxy settings, which Node's fetch does not.
const get = (url) => execFileSync('curl', ['-fsSL', '--retry', '3', url], { maxBuffer: 2 ** 28 });

const wheels = path.join(root, 'vendor/wheels'), ext = path.join(root, 'vendor/duckdb-ext');
mkdirSync(wheels, { recursive: true }); mkdirSync(ext, { recursive: true });

const need = new Set();
const add = (name) => { const p = lock.packages[name]; if (!p) throw new Error('not in Pyodide: ' + name); if (!need.has(name)) { need.add(name); p.depends.forEach(add); } };
['pandas', 'matplotlib', 'beautifulsoup4', 'duckdb', 'requests', 'tzdata'].forEach(add);
for (const name of need) {
  const p = lock.packages[name], file = path.join(wheels, p.file_name);
  if (existsSync(file)) continue;
  const bytes = get(`https://cdn.jsdelivr.net/pyodide/v${version}/full/${p.file_name}`);
  if (createHash('sha256').update(bytes).digest('hex') !== p.sha256) throw new Error('checksum does not match: ' + p.file_name);
  writeFileSync(file, bytes); console.log(p.file_name, bytes.length);
}
for (const [name, v] of [['openpyxl', '3.1.5'], ['et-xmlfile', '2.0.0']]) {
  const info = JSON.parse(get(`https://pypi.org/pypi/${name}/${v}/json`)).urls.find((u) => u.filename.endsWith('none-any.whl'));
  const file = path.join(wheels, info.filename);
  if (existsSync(file)) continue;
  const bytes = get(info.url);
  if (createHash('sha256').update(bytes).digest('hex') !== info.digests.sha256) throw new Error('checksum does not match: ' + name);
  writeFileSync(file, bytes); console.log(info.filename, bytes.length);
}
const icu = path.join(ext, 'icu.duckdb_extension.wasm');
if (!existsSync(icu)) {
  let bytes = get(`https://extensions.duckdb.org/${DUCKDB}/wasm_eh/icu.duckdb_extension.wasm`);
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) bytes = gunzipSync(bytes);
  writeFileSync(icu, bytes); console.log('icu', bytes.length);
}
