// Added in front of the DuckDB worker. Pages opened by double-click cannot fetch files,
// so the engine files are handed over in memory and served from here instead.
(() => {
  const BASE = 'https://engine.invalid/';
  const files = new Map();
  self.addEventListener('message', (e) => {
    if (!e.data || !e.data.__files) return;
    for (const [k, v] of Object.entries(e.data.__files)) files.set(k, v);
    e.stopImmediatePropagation();
  });
  const find = (url) => {
    const u = String(url);
    if (u.startsWith(BASE)) return files.get(u.slice(BASE.length));
    if (u.includes('duckdb_extension')) return files.get(u.split('?')[0].split('/').pop());
    return undefined;
  };
  const realFetch = self.fetch.bind(self);
  self.fetch = (input, init) => {
    const url = typeof input === 'string' ? input : input.url ?? String(input);
    const bytes = find(url);
    if (!bytes) return realFetch(input, init);
    const type = url.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream';
    return Promise.resolve(new Response(bytes, { headers: { 'Content-Type': type } }));
  };
  // Extensions are loaded with a synchronous XMLHttpRequest.
  const Real = self.XMLHttpRequest;
  self.XMLHttpRequest = class extends Real {
    open(method, url, ...rest) {
      this.__bytes = find(url);
      if (!this.__bytes) super.open(method, url, ...rest);
    }
    setRequestHeader(...a) { if (!this.__bytes) super.setRequestHeader(...a); }
    send(...a) { if (!this.__bytes) super.send(...a); }
    get status() { return this.__bytes ? 200 : super.status; }
    get readyState() { return this.__bytes ? 4 : super.readyState; }
    get response() { return this.__bytes ? this.__bytes.slice().buffer : super.response; }
    getResponseHeader(n) {
      if (!this.__bytes) return super.getResponseHeader(n);
      return n.toLowerCase() === 'content-length' ? String(this.__bytes.length) : null;
    }
  };
})();
