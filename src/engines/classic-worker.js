// Browsers only allow "classic" workers on pages opened by double-click. Pyodide refuses those
// because it normally imports more files later. Everything is already bundled, so hide that check.
// This file must be imported before Pyodide.
self.importScripts = () => { throw new Error('not available'); };
