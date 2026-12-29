// Runs every answer in every lesson through the real engine and the real checker.
import { finish, ok, openApp } from './open.mjs';
const { browser, page, errors } = await openApp();
const report = await page.evaluate(async () => {
  const { lessons, lessonErrors, curriculum, checkAnswer, runSql, ISSUES } = window.__tests;
  const out = [];
  const add = (pass, name, detail = '') => out.push([Boolean(pass), name, detail]);
  add(lessonErrors.size === 0, 'every lesson file loads', JSON.stringify([...lessonErrors]));
  add(lessons.size === curriculum().sessions.filter((s) => s.ready).length, 'every session marked ready has a lesson');
  const ids = new Set();
  let answers = 0, wrongs = 0;
  const test = async (id, ch) => {
    const good = await checkAnswer(ch, ch.solution);
    add(good.pass, `${id}: the solution passes`, JSON.stringify(good.feedback ?? good.out).slice(0, 300)); answers++;
    if (good.out.kind === 'sql') add(good.out.result.rows.length > 0, `${id}: the solution returns rows`);
    add(ch.wrong?.length > 0, `${id}: has a common wrong answer`);
    for (const w of ch.wrong ?? []) { const v = await checkAnswer(ch, w.code); add(!v.pass && v.out.kind !== 'error', `${id}: fails as it should (${w.note})`, JSON.stringify(v.out).slice(0, 200)); wrongs++; }
    if (ch.starter) add(!(await checkAnswer(ch, ch.starter)).pass, `${id}: the starting code does not pass`);
  };
  for (const l of lessons.values()) {
    const all = [...l.practice, l.apply.exercise];
    add(l.practice.length >= 4 && l.practice.length <= 6, `session ${l.id}: 4 to 6 exercises`);
    add(l.practice.some((e) => e.level === 'fix'), `session ${l.id}: has broken code to fix`);
    for (const e of all) {
      add(!ids.has(e.id) && curriculum().skills[e.skill], `${e.id}: unique id and known skill`); ids.add(e.id);
      await test(e.id, e); await test(e.id + ' similar', e.similar);
    }
    for (const r of [...l.recall, ...(l.warmup ?? [])]) { add(!ids.has(r.id) && r.options[r.answer] !== undefined && curriculum().skills[r.skill], `${r.id}: recall question is complete`); ids.add(r.id); }
    for (const f of l.facts ?? []) { const v = (await runSql(f.sql)).rows[0][0]; add(v === f.is, `session ${l.id} fact: ${f.is}`, `got ${v}`); }
    for (const b of l.learn) {
      if (b.type === 'example' && b.lang === 'sql') add((await runSql(b.code)).rows.length > 0, `session ${l.id}: the example runs`);
      if (b.type === 'whatif') add((await runSql(b.template.replace(/\{\{(\w+)\}\}/g, (_, n) => b.controls.find((c) => c.name === n).value))).rows.length > 0, `session ${l.id}: the what-if runs`);
    }
  }
  for (const i of ISSUES) { const n = (await runSql(i.sql)).rows[0][0]; add(n >= i.min, `data problem ${i.id} is present`, `found ${n}, need ${i.min}`); }
  // Different correct ways to write the same answer must pass.
  const ex = (id) => { for (const l of lessons.values()) for (const e of [...l.practice, l.apply.exercise]) if (e.id === id) return e; };
  for (const [id, code] of [
    ['s1-e2', 'select city, user_id, device from users;'],
    ['s2-e3', "SELECT user_id, city FROM users WHERE city = 'Medan' OR city = 'Surabaya' OR city = 'Bandung' ORDER BY user_id DESC"],
    ['s2-e4', "SELECT deposit_id, amount, status FROM deposits WHERE status = 'completed' AND amount >= 1000000 AND amount <= 2000000"],
    ['s2-e5', "SELECT deposit_id, method, status FROM deposits WHERE status IN ('failed','pending') AND method = 'e_wallet'"],
    ['s2-e6', "SELECT kyc_id, user_id, reject_reason FROM kyc WHERE reject_reason IN ('name_mismatch', 'expired_id')"],
  ]) add((await checkAnswer(ex(id), code)).pass, `${id}: a different correct answer passes`);
  return { out, answers, wrongs };
});
for (const [pass, name, detail] of report.out) if (!pass) ok(false, name, detail);
ok(report.out.every((x) => x[0]), `${report.out.length} lesson checks: ${report.answers} solutions pass, ${report.wrongs} wrong answers fail`);
ok(errors.length === 0, 'no page errors', errors.join(' | '));
await browser.close();
finish();
