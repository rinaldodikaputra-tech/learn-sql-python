// Timed tests, extra practice after a fail, and catch-up days, clicked through like a learner would.
import { finish, ok, openApp } from './open.mjs';
const { browser, page, errors, url } = await openApp();
await page.clock.setSystemTime(new Date('2027-01-06T02:00:00Z')); // a clock that keeps running
const text = () => page.locator('body').innerText();
const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('kancil-coach')));
const load = async (progress, hash) => {
  await page.goto('about:blank'); await page.goto(url);
  await page.evaluate((p) => { window.addEventListener('pagehide', () => localStorage.setItem('kancil-coach', JSON.stringify(p))); localStorage.setItem('kancil-coach', JSON.stringify(p)); }, progress);
  await page.goto('about:blank'); await page.goto(url + hash);
  await page.waitForFunction(() => window.__tests && document.querySelector('#root main'));
};
const questions = (id) => page.evaluate((n) => window.__tests.lessons.get(n).test.map(({ id, lang, solution, starter }) => ({ id, lang, solution, starter })), id);
const done = (n, extra = {}) => ({ ...Object.fromEntries(Array.from({ length: n }, (_, i) => [`s${i + 1}`, '2027-01-05'])), ...extra });
// Written like a backup from phase 1, which had no tests or targets.
const old = (d, more = {}) => ({ app: 'kancil-coach', version: 1, settings: { start: '2026-12-29', skip: ['2027-01-01', '2027-01-05'], theme: 'system' }, done: d, sessions: {}, exercises: {}, recall: {}, notes: [{ id: 'n1', session: 1, title: 'Old note', text: 'kept', updatedAt: '2026-12-29T00:00:00Z' }], playground: { sql: 'SELECT 1', python: '' }, backedUpAt: 0, ...more });
const answer = async (q) => {
  if (q.lang === 'choose') { for (const n of q.solution.split(',')) await page.locator('.question .choice input').nth(Number(n)).check(); return; }
  await page.getByLabel('Test editor').click(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.insertText(q.solution);
};

// A failed test
await load(old(done(4)), '#/today');
await page.getByRole('link', { name: 'Open case 5' }).click();
ok(true, 'progress saved by the first version still opens, and session 5 is next');
await page.getByRole('button', { name: 'Go to the test' }).click(); await page.getByRole('button', { name: 'Start the test' }).waitFor();
ok((await text()).includes('35 minutes'), 'the rules are shown before the test starts');
await page.getByRole('button', { name: 'Start the test' }).click();
const t0 = await page.getByTestId('time').innerText(); await page.waitForTimeout(2200);
ok(/^3[45]:/.test(t0) && t0 !== await page.getByTestId('time').innerText(), 'the 35-minute clock starts and runs');
ok(await page.getByRole('button', { name: /hint/i }).count() === 0, 'there are no hints in the test');
await page.getByRole('button', { name: 'Pause' }).click();
const t = await page.getByTestId('time').innerText(); await page.waitForTimeout(1500);
ok(t === await page.getByTestId('time').innerText(), 'the test clock can be paused');
const five = await questions(5);
for (const q of five.slice(0, 3)) { await answer(q); await page.getByRole('button', { name: 'Next question' }).click(); }
await page.reload(); await page.getByRole('button', { name: 'Question 1, answered' }).waitFor();
ok(await page.getByRole('button', { name: /answered$/ }).count() === 3, 'answers survive a refresh');
await page.getByRole('button', { name: 'Hand in the test' }).click();
ok((await text()).includes(`${five.length - 3} questions have no answer yet`), 'open questions are pointed out');
await page.getByRole('button', { name: 'Hand in anyway' }).click();
await page.getByTestId('score').waitFor();
ok((await page.getByTestId('score').innerText()).startsWith(`3 of ${five.length} right`), 'the score is right', await page.getByTestId('score').innerText());
ok((await text()).includes('You can move on'), 'a fail explains the extra practice and does not block');
await page.getByRole('button', { name: 'Compare my answer' }).first().click();
ok((await text()).includes('One right answer'), 'a mistake shows a right answer');
const owed = (await saved()).targets;
ok(Object.values(owed).length > 0 && Object.values(owed).every((n) => n === 2), 'extra practice is planned for the missed skills', JSON.stringify(owed));
await page.getByRole('button', { name: 'Close case 5' }).click();
ok((await page.getByTestId('closed').innerText()).includes('Case 5 is closed'), 'a test closes like every other case');
await page.getByRole('link', { name: 'Back to my desk' }).click();
await page.getByRole('link', { name: 'Open case 6' }).click();
for (;;) { // one recall question at a time, then the extra query
  await page.locator('.recall.one, .extra').waitFor(); if (await page.locator('.extra').count()) break;
  await page.locator('.recall.one .options button').first().click(); await page.getByRole('button', { name: 'Next question' }).click();
}
ok(true, 'the next warm-up has an extra query on a missed skill');
const code = (await saved()).sessions['6'].warmup.find((x) => x.startsWith('code:')).slice(5);
const extra = await page.evaluate((id) => {
  for (const l of window.__tests.lessons.values()) for (const e of window.__tests.exercisesOf(l)) if (`${e.id}~similar` === id) return { ...e.similar, skill: e.skill };
}, code);
await page.getByLabel('SQL editor').click(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.insertText(extra.solution);
await page.getByRole('button', { name: 'Check answer' }).click(); await page.getByTestId('passed').waitFor();
ok((await saved()).targets[extra.skill] === 1, 'solving it counts towards the extra practice');

// A passed test, then the catch-up day with weak topics
await load(old(done(9), { targets: { joins: 2 } }), '#/session/10');
await page.getByRole('button', { name: 'Go to the test' }).click(); await page.getByRole('button', { name: 'Start the test' }).click();
const ten = await questions(10);
for (const [i, q] of ten.entries()) { await answer(q); if (i < ten.length - 1) await page.getByRole('button', { name: 'Next question' }).click(); }
await page.getByRole('button', { name: 'Hand in the test' }).click(); await page.getByTestId('score').waitFor();
ok((await page.getByTestId('score').innerText()).includes('100%') && (await text()).includes('You passed.'), 'all right answers give 100%', await page.getByTestId('score').innerText());
await page.getByRole('button', { name: 'Close case 10' }).click(); await page.getByRole('link', { name: 'Back to my desk' }).click();
await page.locator('a[href="#/catchup/1"]').first().click();
await page.getByRole('button', { name: 'Mark this day as done' }).waitFor();
ok((await text()).includes('Practice for your weaker topics') && (await text()).includes('Joining tables'), 'the catch-up day practises the weak topic');
await page.getByRole('button', { name: 'Practise weaker topics' }).click();
await page.getByRole('button', { name: 'Question 1: Joining tables' }).waitFor(); await page.getByLabel('SQL editor').waitFor();
ok(true, 'the practice is about that topic');
await page.getByRole('button', { name: 'Overview' }).click();
await page.getByRole('button', { name: 'Mark this day as done' }).click(); await page.getByText('Done for today').waitFor();
ok((await text()).includes('Next up:'), 'the catch-up day can be finished');

// On track: a day off is offered
const all = await page.evaluate(() => [...window.__tests.lessons.values()].filter((l) => l.id <= 10).flatMap((l) => window.__tests.exercisesOf(l).map((e) => e.id)));
await load(old(done(10), { exercises: Object.fromEntries(all.map((id) => [id, { attempts: 1, hints: 0, solved: true, revealed: false }])) }), '#/catchup/1');
ok((await text()).includes('You are on track') && await page.getByRole('button', { name: 'Do some practice' }).isVisible(), 'on track, optional practice or a day off is offered');
await page.getByRole('button', { name: 'Take the day off' }).click(); await page.goto(url + '#/today');
await page.locator('.desk').waitFor();
ok(await page.getByRole('link', { name: 'Open case 11' }).isVisible(), 'after the day off, session 11 is next');

// Time runs out
await load(old(done(14, { c1: '2027-01-14' }), { sessions: { 15: { step: 1, item: 0, startedAt: '2027-01-21T00:00:00Z', secondsLeft: 2700, warmup: [] } }, tests: { 15: { answers: {}, item: 0, secondsLeft: 2, started: true } }, targets: {} }), '#/session/15');
await page.getByTestId('score').waitFor();
ok((await page.getByTestId('score').innerText()).startsWith('0 of 10'), 'when the time is up, the test is handed in by itself');

// The last case, on the planned finish date
await page.clock.setSystemTime(new Date('2027-03-19T02:00:00Z'));
const rests = { c1: '2027-01-14', c2: '2027-01-29', c3: '2027-02-16', c4: '2027-03-03' };
await load(old(done(45, rests), { sessions: { 46: { step: 3, board: 0, item: 0, briefed: true, startedAt: '2027-03-19T00:00:00Z', secondsLeft: 600, warmup: [] } } }), '#/session/46');
await page.getByRole('button', { name: 'Write to Maya' }).click();
await page.locator('textarea').last().fill('Send the reminder to new users.');
await page.getByRole('button', { name: /^Send/ }).click();
ok((await text()).includes('Keep 1 in 10 people'), 'the last case shows a model page to compare with');
await page.getByRole('button', { name: 'Close the case', exact: true }).click();
const end = await page.getByTestId('closed').innerText();
ok(end.includes('Case 46 is closed') && end.includes('That was the last case') && end.includes('All 46 windows'), 'the last case closes the course', end);
await page.getByRole('link', { name: 'Back to my desk' }).click();
await page.getByRole('heading', { name: 'All 46 cases are closed' }).waitFor();
ok((await text()).includes('Finished on Friday, 19 March 2027') && (await text()).includes('Thank you'), 'the desk shows the finish date and Maya\'s answer', await text());
ok((await saved()).notes.some((n) => n.session === 46), 'the page is saved in the notes');

ok(errors.length === 0, 'no page errors', errors.join(' | '));
await browser.close();
finish();
