// Opens the app the way the learner does: straight from the folder, with the network off.
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const url = pathToFileURL(path.join(root, 'app/index.html')).href;

export async function openApp({ hash = '', now, ...context } = {}) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ offline: true, viewport: { width: 1366, height: 768 }, acceptDownloads: true, ...context });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.setDefaultTimeout(20_000);
  if (now) await page.clock.setFixedTime(new Date(now));
  await page.goto(url + hash);
  await page.waitForFunction(() => window.__tests && document.querySelector('#root main'));
  return { browser, ctx, page, errors, url };
}
let failed = 0;
export function ok(cond, name, detail = '') { console.log(`${cond ? 'pass' : 'FAIL'}  ${name}${cond ? '' : '  ' + detail}`); if (!cond) failed++; }
export function finish() { console.log(failed ? `${failed} failed` : 'all passed'); process.exitCode = failed ? 1 : 0; }
