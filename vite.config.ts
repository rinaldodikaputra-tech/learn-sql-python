import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// The app is opened by double-click, so it must be one plain script and one stylesheet, not modules.
export default defineConfig({
  base: './',
  plugins: [react(), {
    name: 'plain-script', enforce: 'post',
    transformIndexHtml: (html) => html
      .replace(/Almost there\..*?<\/a>\./, 'Opening…')
      .replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/, '<script defer src="$1"></script>')
      .replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/, '<link rel="stylesheet" href="$1">'),
  }],
  build: {
    outDir: 'app', emptyOutDir: false, assetsInlineLimit: 200_000, modulePreload: false, chunkSizeWarningLimit: 4000,
    rollupOptions: { output: { format: 'iife', entryFileNames: 'app.js', assetFileNames: 'app.[ext]' } },
  },
  test: { include: ['tests/*.test.ts'] },
});
