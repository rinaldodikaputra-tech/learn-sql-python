// Runs Python in a background worker, with a time limit.
import { asset, getDataset, getManifest, StatusSource, StoppedError } from './assets.ts';

export const PY_TIME_LIMIT = 10_000;
export interface PyTest { name: string; ok: boolean; actual: string; expected: string }
export interface PyResult { stdout: string; value: string | null; error: { type: string; message: string; line: number | null } | null; tests: PyTest[] }

export const pyStatus = new StatusSource();
let boot: Promise<void> | null = null;
let worker: Worker | null = null;
let nextId = 1;
/** Big packages already opened. The first import is slow, so it does not count towards the time limit. */
const opened = new Set<string>();
const waiting = new Map<number, { resolve: (v: any) => void; reject: (e: Error) => void }>();

function send(msg: Record<string, unknown>): Promise<any> {
  const id = nextId++;
  return new Promise((resolve, reject) => { waiting.set(id, { resolve, reject }); worker!.postMessage({ ...msg, id }); });
}
async function start() {
  pyStatus.set('loading');
  const names = ['pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'];
  const [code, manifest, data] = await Promise.all([asset('python.worker'), getManifest(), getDataset()]);
  const files: Record<string, Blob> = {};
  for (const n of [...names, ...manifest.wheels]) files[n] = await asset(n);
  const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
  worker = new Worker(url);
  worker.onmessage = ({ data: m }) => {
    const w = waiting.get(m.id);
    waiting.delete(m.id);
    if (m.ok) w?.resolve(m); else w?.reject(new Error(m.error));
  };
  worker.onerror = (e) => { for (const w of waiting.values()) w.reject(new Error(e.message || 'Python could not start.')); waiting.clear(); };
  await send({ type: 'init', files, wheels: manifest.wheels, data: Object.fromEntries(Object.entries(data).map(([k, v]) => [`${k}.csv`, v])) });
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

let queue: Promise<unknown> = Promise.resolve();
export function runPython(code: string, tests = '', timeout = PY_TIME_LIMIT): Promise<PyResult> {
  const job = async () => {
    await startPython();
    for (const name of ['pandas', 'matplotlib.pyplot']) {
      if (!code.includes(name.split('.')[0]) || opened.has(name)) continue;
      pyStatus.set('loading');
      await send({ type: 'run', code: `import ${name}` });
      opened.add(name);
    }
    pyStatus.set('running');
    let timer = 0;
    const stop = new Promise<never>((_, reject) => {
      timer = window.setTimeout(() => {
        reject(new StoppedError(`I stopped this code after ${timeout / 1000} seconds.`));
        stopPython();
      }, timeout);
    });
    try {
      const work = send({ type: 'run', code, tests });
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
