// The main journey, clicked through like a learner would: folder opened directly, network off.
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { finish, ok, openApp } from './open.mjs';
const { browser, ctx, page, errors, url } = await openApp();
const type = async (label, text) => { await page.getByLabel(label).click(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.insertText(text); };
const answer = async (text) => { await type('SQL editor', text); await page.getByRole('button', { name: 'Check answer' }).click(); await page.waitForFunction(() => !document.body.innerText.includes('Running…')); };
const text = () => page.locator('body').innerText();

// Today -> warm-up
await page.getByRole('link', { name: 'Start session 1' }).click();
ok((await text()).includes('Maya, Growth'), 'the session opens with the story');
const options = page.locator('.recall > li:first-child .options button');
await options.nth(1).click();
ok((await page.locator('.why').innerText()).startsWith('Not quite'), 'a wrong warm-up answer explains itself');

// Timer
await page.getByRole('button', { name: 'Pause' }).first().click();
const t1 = await page.getByTestId('time').innerText(); await page.waitForTimeout(1600);
ok(t1 === await page.getByTestId('time').innerText(), 'the timer pauses');
await page.getByRole('button', { name: 'Resume' }).click(); await page.waitForTimeout(1600);
ok(t1 !== await page.getByTestId('time').innerText(), 'the timer resumes');

// Learn: visual, what-if, example
await page.getByRole('button', { name: 'Go to the lesson' }).click();
const v = page.getByTestId('visual');
const frame = () => v.getAttribute('data-frame').then(Number);
await v.getByRole('button', { name: 'Play' }).click(); await page.waitForTimeout(1700);
await v.getByRole('button', { name: 'Pause' }).click(); const f1 = await frame(); await page.waitForTimeout(1700);
ok(f1 >= 1 && f1 === await frame(), 'the visual plays and pauses');
await v.getByRole('button', { name: 'Skip to end' }).click();
await page.waitForTimeout(700); // the fade takes under half a second
ok(await v.locator('tbody tr:visible').count() === 5 && (await v.locator('thead').innerText()).includes('customer'), 'the visual skips to the end: 5 rows, renamed column');
await v.getByRole('button', { name: 'Replay' }).click(); ok(await frame() <= 1, 'the visual replays');
const count = page.getByTestId('whatif-count');
await count.filter({ hasText: /^5$/ }).waitFor();
await page.getByLabel(/^Rows/).fill('12'); await count.filter({ hasText: /^12$/ }).waitFor();
ok(true, 'the what-if control updates the result');
await page.locator('.sticky').getByRole('button', { name: 'Run' }).click(); await page.getByTestId('row-count').waitFor();
ok((await page.getByTestId('row-count').innerText()) === '5 rows', 'the example runs');

// Practice: wrong, error, right
await page.getByRole('button', { name: 'Start practice' }).click();
await answer('SELECT * FROM users LIMIT 3');
ok((await page.getByTestId('feedback').innerText()).includes('The answer needs 8 columns'), 'a wrong answer says what is wrong');
await answer('SELECT * FROM instrument');
ok((await text()).includes('There is no table called instrument'), 'an error is explained in plain language');
await answer('SELECT * FROM instruments');
ok(await page.getByTestId('passed').isVisible(), 'a right answer passes');

// Hints and solution
await page.getByRole('button', { name: 'Next exercise' }).click();
const solution = page.getByRole('button', { name: 'Show solution' });
ok(await solution.isDisabled(), 'the solution is closed at first');
for (const n of [1, 2, 3]) await page.getByRole('button', { name: `Show hint ${n} of 3` }).click();
ok(await page.locator('.help .hint').count() === 3, 'three hints open one by one');
await answer('SELECT user_id FROM users'); await page.getByRole('button', { name: 'Check answer' }).click(); await page.waitForTimeout(300);
ok(await solution.isDisabled(), 'checking the same code again is not a second try');
await answer('SELECT city FROM users');
ok(await solution.isEnabled(), 'the solution opens after 2 real tries');
await solution.click(); await page.getByRole('button', { name: 'Try a similar question' }).click();
await answer('SELECT ticker, market, currency FROM instruments');
ok(await page.getByTestId('passed').isVisible(), 'a similar question follows the solution');

// Rows: missing and extra
await page.getByRole('button', { name: 'Exercise 3' }).click();
await answer('SELECT deposit_id, amount, status FROM deposits LIMIT 7');
ok(/2 rows should not be there/.test(await page.getByTestId('feedback').innerText()), 'extra rows are shown');

// Apply, note, model answer, finish
await page.locator('.steps button').nth(3).click();
await page.getByLabel('Your explanation').fill('One row is a deposit, not a person.');
ok(await page.getByTestId('model').count() === 0, 'the model answer waits until the note is saved');
await page.getByRole('button', { name: 'Save to my notes' }).click();
ok(await page.getByTestId('model').isVisible(), 'the model answer appears next to the note, with no grade');
await page.getByRole('button', { name: 'Finish session 1' }).click();
ok((await text()).includes('Session 1 is finished'), 'the session can be finished');

// Close and reopen
await page.close();
const again = await ctx.newPage(); again.on('pageerror', (e) => errors.push(e.message));
await again.goto(url); await again.getByRole('link', { name: 'Start session 2' }).waitFor();
ok(true, 'after closing and reopening, session 2 is next');
await again.getByRole('link', { name: 'Notes' }).click();
await again.getByLabel('Search notes and cheat sheet').fill('not a person');
ok((await again.locator('body').innerText()).includes('Session 1: Reading a table'), 'the note is saved and can be searched');
await again.goto(url + '#/session/2');
await again.locator('.recall > li').first().waitFor();
ok(await again.locator('.recall > li').count() === 5, 'the session 2 warm-up asks 5 questions from session 1');

// Backup
await again.getByRole('link', { name: 'Progress' }).click();
const [dl] = await Promise.all([again.waitForEvent('download'), again.getByRole('button', { name: 'Export backup' }).click()]);
const dir = mkdtempSync(path.join(os.tmpdir(), 'backup-')); const file = path.join(dir, 'b.json'); await dl.saveAs(file);
ok(JSON.parse(readFileSync(file, 'utf8')).done.s1, 'the backup file holds the progress');
const other = await browser.newContext({ offline: true }); const p2 = await other.newPage(); await p2.goto(url + '#/progress');
const bad = path.join(dir, 'bad.json'); writeFileSync(bad, '{"app":"something else"}');
await p2.getByTestId('import').setInputFiles(bad); await p2.getByText('is not a backup from this app').waitFor(); ok(true, 'a wrong file is refused');
await p2.getByTestId('import').setInputFiles(file); await p2.getByRole('button', { name: 'Replace with this backup' }).click();
ok((await p2.locator('.facts').innerText()).includes('1 of 46'), 'importing the backup restores the progress');
rmSync(dir, { recursive: true });

// Missed day and edited days off, seen on screen
const late = await browser.newContext({ offline: true }); const p3 = await late.newPage();
await p3.clock.setFixedTime(new Date(2026, 11, 30, 9)); await p3.goto(url);
await p3.getByTestId('finish').waitFor();
ok((await p3.getByTestId('finish').innerText()) === 'Monday, 22 March 2027', 'one missed day moves the finish to 22 March', await p3.getByTestId('finish').innerText());
await p3.goto(url + '#/curriculum'); await p3.getByLabel('Add a day off').fill('2027-02-01'); await p3.getByRole('button', { name: 'Add', exact: true }).click();
ok((await p3.locator('#dates').innerText()).includes('Tuesday, 23 March 2027'), 'a new day off moves the finish by one more day');

ok(errors.length === 0, 'no page errors', errors.join(' | '));
await browser.close();
finish();
