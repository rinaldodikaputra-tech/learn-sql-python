// Runs Python in a background worker, with a time limit.
import type { Table } from '../checker/sql.ts';
import { asset, getDataset, getManifest, StatusSource, StoppedError } from './assets.ts';

export const PY_TIME_LIMIT = 10_000;
export interface PyTest { name: string; ok: boolean; actual: string; expected: string }
/** A DataFrame or Series shown as a table. "size" is the full number of rows and columns. */
export interface PyTable extends Table { size?: [number, number] }
export interface PyFile { name: string; b64: string; size: number }
export interface PyVar { name: string; kind: string; text?: string; table?: PyTable }
/** One step of a traced run: which line ran, and what the variables were afterwards. */
export interface PyStep { line: number; scopes: { name: string; vars: PyVar[] }[]; out: string; test?: [string, boolean]; loop?: boolean; returns?: string; back?: string; calls?: string }
export interface PyResult {
  stdout: string; value: string | null; error: { type: string; kinds: string[]; message: string; line: number | null } | null; tests: PyTest[];
  table?: PyTable; got?: PyTable | null; images?: string[]; files?: PyFile[]; steps?: PyStep[];
}
export interface PyOptions {
  tests?: string;
  /** Extra files next to the practice tables: name to text, or to bytes. */
  files?: Record<string, string | Uint8Array>;
  /** Python that prepares practice files and practice websites before the code runs. */
  setup?: string;
  /** Send back this variable as a table. */
  get?: string;
  /** Record every step, for the step-through visual. */
  trace?: boolean;
  /** Send back the files that the code wrote. */
  filesOut?: boolean;
  timeout?: number;
}

/** Packages are loaded when the code first needs them, so plain Python starts quickly. */
const PACKAGES: { needs: RegExp; wheels: string[]; imports: string }[] = [
  { needs: /pandas|numpy|duckdb|matplotlib|zoneinfo/, wheels: ['numpy', 'python_dateutil', 'pytz', 'six', 'tzdata', 'pandas'], imports: 'pandas' },
  { needs: /matplotlib|\.plot\b/, wheels: ['contourpy', 'cycler', 'fonttools', 'kiwisolver', 'matplotlib', 'packaging', 'pillow', 'pyparsing'], imports: 'matplotlib.pyplot' },
  { needs: /openpyxl|excel/i, wheels: ['openpyxl', 'et_xmlfile'], imports: 'openpyxl' },
  { needs: /\bbs4\b/, wheels: ['beautifulsoup4', 'soupsieve', 'typing_extensions'], imports: 'bs4' },
  { needs: /\brequests\b/, wheels: ['requests', 'charset_normalizer', 'idna', 'urllib3', 'certifi'], imports: 'requests' },
  { needs: /\bduckdb\b/, wheels: ['duckdb'], imports: 'duckdb' },
];

export const pyStatus = new StatusSource();
let boot: Promise<void> | null = null;
let worker: Worker | null = null;
let nextId = 1;
const opened = new Set<string>();
const waiting = new Map<number, { resolve: (v: any) => void; reject: (e: Error) => void }>();

function send(msg: Record<string, unknown>): Promise<any> {
  const id = nextId++;
  return new Promise((resolve, reject) => { waiting.set(id, { resolve, reject }); worker!.postMessage({ ...msg, id }); });
}
async function start() {
  pyStatus.set('loading');
  const names = ['pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'];
  const [code, data, ...blobs] = await Promise.all([asset('python.worker'), getDataset(), ...names.map(asset)] as const) as [Blob, Record<string, string>, ...Blob[]];
  const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
  worker = new Worker(url);
  worker.onmessage = ({ data: m }) => {
    const w = waiting.get(m.id);
    waiting.delete(m.id);
    if (m.ok) w?.resolve(m); else w?.reject(new Error(m.error));
  };
  worker.onerror = (e) => { for (const w of waiting.values()) w.reject(new Error(e.message || 'Python could not start.')); waiting.clear(); };
  await send({ type: 'init', files: Object.fromEntries(names.map((n, i) => [n, blobs[i]])), data: Object.fromEntries(Object.entries(data).map(([k, v]) => [`${k}.csv`, v])) });
  URL.revokeObjectURL(url);
  pyStatus.set('ready');
}
export function startPython() {
  boot ??= start().catch((e) => { stopPython(); pyStatus.set('failed'); throw e; });
  return boot;
}
export function stopPython() {
  worker?.terminate();
  worker = null; boot = null; opened.clear();
  for (const w of waiting.values()) w.reject(new StoppedError('Stopped.'));
  waiting.clear();
}
/** Opening a package takes a few seconds the first time, so it does not count towards the time limit. */
async function openPackages(text: string) {
  const { wheels } = await getManifest();
  for (const p of PACKAGES) {
    if (opened.has(p.imports) || !p.needs.test(text)) continue;
    pyStatus.set('loading');
    const names = p.wheels.map((w) => { const f = wheels.find((x) => x.startsWith(`${w}-`)); if (!f) throw new Error(`The package ${w} is missing from the app folder.`); return f; });
    const files = Object.fromEntries(await Promise.all(names.map(async (n) => [n, await asset(n)] as const)));
    await send({ type: 'packages', files, imports: p.imports });
    opened.add(p.imports);
  }
}
export function toBase64(v: string | Uint8Array): string {
  const bytes = typeof v === 'string' ? new TextEncoder().encode(v) : v;
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

let queue: Promise<unknown> = Promise.resolve();
export function runPython(code: string, o: PyOptions = {}): Promise<PyResult> {
  const timeout = o.timeout ?? PY_TIME_LIMIT;
  const job = async () => {
    await startPython();
    await openPackages(`${code}\n${o.tests ?? ''}\n${o.setup ?? ''}`);
    pyStatus.set('running');
    let timer = 0;
    const stop = new Promise<never>((_, reject) => {
      timer = window.setTimeout(() => {
        reject(new StoppedError(`I stopped this code after ${timeout / 1000} seconds.`));
        stopPython();
      }, timeout);
    });
    try {
      const files = Object.fromEntries(Object.entries(o.files ?? {}).map(([k, v]) => [k, toBase64(v)]));
      const work = send({ type: 'run', request: { code, tests: o.tests ?? '', setup: o.setup ?? '', files, get: o.get, trace: o.trace, files_out: o.filesOut } });
      work.catch(() => {});
      return (await Promise.race([work, stop])).result as PyResult;
    } finally {
      clearTimeout(timer);
      if (boot) pyStatus.set('ready'); else void startPython().catch(() => {});
    }
  };
  const p = queue.then(job, job);
  queue = p.catch(() => {});
  return p;
}
