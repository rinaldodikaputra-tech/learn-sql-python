// Loads engine files that were packed as scripts (see scripts/pack-engines.mjs).
declare global {
  interface Window {
    __ENGINE?: Record<string, string>;
    __ENGINE_MANIFEST?: { wheels: string[]; extensions: string[] };
  }
}

export function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => { s.remove(); resolve(); };
    s.onerror = () => { s.remove(); reject(new Error(`Could not open ${src}. Check that the whole app folder was unzipped.`)); };
    document.head.append(s);
  });
}

const cache = new Map<string, Promise<Blob>>();
export function asset(name: string): Promise<Blob> {
  let p = cache.get(name);
  if (!p) {
    p = (async () => {
      await loadScript(`engine/${name.replace(/[^\w.-]/g, '_')}.js`);
      const text = window.__ENGINE![name];
      delete window.__ENGINE![name];
      const bytes = Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
      return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).blob();
    })();
    p.catch(() => cache.delete(name));
    cache.set(name, p);
  }
  return p;
}
export const assetText = async (name: string) => (await asset(name)).text();
export const assetBytes = async (name: string) => new Uint8Array(await (await asset(name)).arrayBuffer());

let manifest: Promise<NonNullable<Window['__ENGINE_MANIFEST']>> | null = null;
export const getManifest = () => (manifest ??= loadScript('engine/manifest.js').then(() => window.__ENGINE_MANIFEST!));

let data: Promise<Record<string, string>> | null = null;
/** The practice tables as CSV text, by table name. */
export const getDataset = () => (data ??= assetText('dataset').then((t) => JSON.parse(t)));

export type EngineStatus = 'idle' | 'loading' | 'ready' | 'running' | 'failed';
export class StatusSource {
  status: EngineStatus = 'idle';
  private listeners = new Set<() => void>();
  set(s: EngineStatus) { this.status = s; this.listeners.forEach((f) => f()); }
  subscribe = (f: () => void) => { this.listeners.add(f); return () => { this.listeners.delete(f); }; };
  get = () => this.status;
}
export class StoppedError extends Error {}
