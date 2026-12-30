// The Python part, clicked through like a learner would: step visual, exercises, script mode, SQL in every warm-up, last catch-up days.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { finish, ok, openApp } from './open.mjs';
const { browser, page, errors, url } = await openApp();
page.setDefaultTimeout(45_000); // Python and pandas start slowly when all tests run side by side
const text = () => page.locator('body').innerText();
const done = (n, extra = {}) => ({ ...Object.fromEntries(Array.from({ length: n }, (_, i) => [`s${i + 1}`, '2027-01-05'])), ...extra });
const load = async (d, hash, more = {}) => {
  const p = { app: 'kancil-coach', version: 1, settings: { start: '2026-12-29', skip: [], theme: 'system' }, done: d, sessions: {}, exercises: {}, recall: {}, notes: [], playground: { sql: 'SELECT 1', python: 'x = 1' }, backedUpAt: 100, targets: {}, tests: {}, ...more };
  await page.evaluate((v) => { window.addEventListener('pagehide', () => localStorage.setItem('kancil-coach', JSON.stringify(v))); }, p);
  await page.goto('about:blank'); await page.goto(url + hash);
  await page.waitForFunction(() => window.__tests && document.querySelector('#root main'));
};
const type = async (label, t) => { await page.getByLabel(label).first().click(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.insertText(t); };
const c2 = { c1: '2027-01-14', c2: '2027-01-29' };

// Every warm-up from session 21 has a short SQL question, whatever the learner did before
const missing = await page.evaluate(() => {
  const { pickWarmup, getState, lessons, exercisesOf } = window.__tests, bad = [], base = getState();
  const all = [...lessons.values()].flatMap((l) => exercisesOf(l).flatMap((e) => [e.id, `${e.id}~similar`]));
  const states = { new: base, 'everything solved': { ...base, exercises: Object.fromEntries(all.map((id) => [id, { attempts: 1, hints: 0, solved: true, revealed: false }])) }, 'Python owed': { ...base, targets: { pandas: 2, pybasics: 2 } }, 'SQL owed': { ...base, targets: { joins: 2 } } };
  const isSql = (id) => { for (const l of lessons.values()) for (const e of exercisesOf(l)) if (id === `code:${e.id}` || id === `code:${e.id}~similar`) { const c = id.endsWith('~similar') ? { lang: e.lang, ...e.similar } : e; return (c.lang ?? 'sql') === 'sql' && l.id < 21; } return false; };
  for (const [name, s] of Object.entries(states)) for (const l of lessons.values()) if (l.id >= 21 && !pickWarmup(s, l.id).some(isSql)) bad.push(`${name}: ${l.id}`);
  return bad;
});
ok(!missing.length, 'every warm-up from session 21 has a short SQL question', missing.join(', '));

// Step visual
const at = (n) => ({ [n]: { step: 1, item: 0, briefed: true, board: 1, startedAt: '2027-02-01T00:00:00Z', secondsLeft: 3000, warmup: [] } });
await load(done(21, c2), '#/session/22', { sessions: at(22) });
const v = page.getByTestId('visual').first(); await v.locator('.stepper').waitFor();
const frame = () => v.getAttribute('data-frame').then(Number);
await v.getByRole('button', { name: 'Play' }).click(); await page.waitForTimeout(2600);
await v.getByRole('button', { name: 'Pause' }).click(); const f = await frame(); await page.waitForTimeout(2500);
ok(f >= 1 && f === await frame(), 'the step visual plays and pauses');
ok(await v.locator('.lines .on').count() === 1 && await v.locator('.vars dt').count() > 0, 'it marks one line and shows the variables');
await v.getByRole('button', { name: 'Skip to end' }).click(); const end = await frame();
await v.getByRole('button', { name: 'Replay' }).click(); ok(end > 3 && await frame() <= 1, 'the step visual skips to the end and replays');

// A Python exercise: wrong, then an error, then right
const ex = await page.evaluate(() => { const e = window.__tests.lessons.get(28).practice[0]; return { solution: e.solution, table: e.table, wrong: e.wrong.find((w) => !w.error).code }; });
await load(done(27, c2), '#/session/28', { sessions: { 28: { ...at(28)[28], step: 2 } } });
await page.getByLabel('Python editor').first().waitFor();
const check = async (code) => { await type('Python editor', code); await page.getByRole('button', { name: 'Check answer' }).click(); };
await check(ex.wrong); await page.getByTestId('feedback').waitFor();
ok((await page.getByTestId('feedback').innerText()).length > 20, 'a wrong Python answer says what is different');
await check('print(total)'); await page.getByText('Python does not know total').waitFor();
ok(true, 'a Python error is explained in plain words, with the line');
await check(ex.solution); await page.getByTestId('passed').waitFor(); ok(true, 'the right Python answer passes');

// Script mode in the Playground
const dir = mkdtempSync(path.join(os.tmpdir(), 'kancil-'));
const p = (n) => path.join(dir, n);
writeFileSync(p('sales.csv'), 'shop,amount\r\nMedan,100\r\nBogor,250\r\n');
writeFileSync(p('report.py'), 'import pandas as pd\r\ndf = pd.read_csv("sales.csv")\r\nprint("Total:", df["amount"].sum())\r\ndf.to_excel("out.xlsx", index=False)\r\n');
await load(done(35, c2), '#/playground');
await page.getByRole('tab', { name: 'Python' }).click();
await page.getByTestId('open-files').setInputFiles([p('sales.csv'), p('report.py')]);
await page.getByRole('button', { name: 'Replace' }).click();
const run = () => page.locator('.question').getByRole('button', { name: 'Run', exact: true }).click();
await run(); await page.getByText('Total: 350').waitFor(); ok(true, 'a script from the laptop runs with a CSV from the laptop');
let [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save to my laptop' }).click()]);
await file.saveAs(p('out.xlsx')); ok(file.suggestedFilename() === 'out.xlsx' && readFileSync(p('out.xlsx')).subarray(0, 2).toString() === 'PK', 'the Excel file it wrote can be saved');
await page.getByTestId('open-files').setInputFiles([p('out.xlsx')]);
await type('Python playground editor', 'import pandas as pd\nprint("Rows:", len(pd.read_excel("out.xlsx")))\nopen("users.csv", "w").write("broken")\nopen("sales.csv", "w").write("broken")');
await run(); await page.getByText('Rows: 2').waitFor(); ok(true, 'the saved Excel file can be opened again');
await type('Python playground editor', 'print("Users:", len(open("users.csv").readlines()), "Sales:", len(open("sales.csv").readlines()))');
await run(); await page.getByText('Users: 3001 Sales: 3').waitFor(); ok(true, 'code cannot break the practice data or an opened file');
[file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save script' }).click()]);
await file.saveAs(p('script.py')); ok(readFileSync(p('script.py'), 'utf8').startsWith('print("Users:"'), 'the script can be saved');
await page.getByRole('button', { name: 'Remove sales.csv' }).click(); ok(await page.getByRole('button', { name: 'Remove sales.csv' }).count() === 0, 'an opened file can be removed');
rmSync(dir, { recursive: true });

// The last two catch-up days, with a weak Python topic
for (const [n, before, extra] of [[3, 30, c2], [4, 40, { ...c2, c3: '2027-02-16' }]]) {
  await load(done(before, extra), `#/catchup/${n}`, { targets: { pandas: 2 } });
  await page.getByRole('button', { name: 'Mark this day as done' }).waitFor();
  const t = await text(); await page.getByRole('button', { name: 'Practise weaker topics' }).click(); await page.getByLabel('Python editor').waitFor(); ok(t.includes('Practice for your weaker topics'), `catch-up day ${n} practises the weak Python topic`);
  await page.getByRole('button', { name: 'Overview' }).click(); await page.getByRole('button', { name: 'Mark this day as done' }).click(); await page.getByText('Done for today').waitFor(); ok((await text()).includes('Next up:'), `catch-up day ${n} can be finished`);
}
ok(errors.length === 0, 'no page errors', errors.join(' | '));
await browser.close();
finish();
