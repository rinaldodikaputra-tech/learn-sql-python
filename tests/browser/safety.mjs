// Runaway code must be stopped, and the page must stay usable the whole time.
import { finish, ok, openApp } from './open.mjs';
const lang = process.argv[2];
const { browser, page, errors } = await openApp({ hash: '#/playground' });
if (lang === 'python') await page.getByRole('tab', { name: 'Python' }).click();
const run = async (code) => { await page.getByLabel(/playground editor/).click(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.insertText(code); await page.locator('.question').getByRole('button', { name: 'Run' }).click(); };
await run(lang === 'python' ? 'print("Hello")' : 'SELECT count(*) AS n FROM users');
await page.getByText(lang === 'python' ? 'Hello' : '3000', { exact: true }).last().waitFor();
ok(true, `${lang}: normal code runs`);
await run(lang === 'python' ? 'n = 0\nwhile True:\n    n = n + 1' : 'SELECT sum((a.deposit_id + b.user_id * c.user_id) % 7) FROM deposits a, deposits b, deposits c');
await page.waitForTimeout(2000);
const gap = await page.evaluate(() => new Promise((r) => { let last = performance.now(), worst = 0, n = 0; const f = () => { const t = performance.now(); worst = Math.max(worst, t - last); last = t; ++n < 60 ? requestAnimationFrame(f) : r(worst); }; requestAnimationFrame(f); }));
ok(gap < 250, `${lang}: the page keeps moving while the code runs`, `longest pause ${Math.round(gap)} ms`);
await page.getByText('I stopped this').waitFor({ timeout: 11_000 });
ok(true, `${lang}: the code is stopped after 10 seconds`);
ok((await page.getByLabel(/playground editor/).innerText()).includes(lang === 'python' ? 'while True' : 'sum('), `${lang}: the code is still in the editor`);
await run(lang === 'python' ? 'print(2 + 3)' : 'SELECT count(*) + 1 AS n FROM users');
await page.getByText(lang === 'python' ? '5' : '3001', { exact: true }).last().waitFor();
ok(true, `${lang}: normal code runs again afterwards`);
if (lang === 'sql') {
  await run('SELECT * FROM deposits a, users b'); await page.getByText('More than 20,000 rows').waitFor(); ok(true, 'sql: a huge result is cut short');
  await run('DROP TABLE users'); await page.getByText('read-only').waitFor(); ok(true, 'sql: the data cannot be changed');
}
ok(errors.length === 0, `${lang}: no page errors`, errors.join(' | '));
await browser.close();
finish();
