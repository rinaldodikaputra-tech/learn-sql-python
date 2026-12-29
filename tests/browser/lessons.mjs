// Runs every answer in every lesson through the real engine and the real checker.
import { finish, ok, openApp } from './open.mjs';
const { browser, page, errors } = await openApp();
// Give session numbers to check only those: node tests/browser/lessons.mjs 3 4
const report = await page.evaluate(async (only) => {
  const { lessons, lessonErrors, curriculum, checkAnswer, runSql, runPython, runCode, ISSUES, visualQueries, exercisesOf } = window.__tests;
  const out = [];
  const add = (pass, name, detail = '') => out.push([Boolean(pass), name, detail]);
  add(lessonErrors.size === 0, 'every lesson file loads', JSON.stringify([...lessonErrors]));
  add(lessons.size === curriculum().sessions.filter((s) => s.ready).length, 'every session marked ready has a lesson');
  const every = [...lessons.values()].flatMap((l) => [...(l.test ?? []), ...exercisesOf(l), ...l.recall].map((x) => x.id));
  add(new Set(every).size === every.length, 'no two questions share an id', every.filter((x, i) => every.indexOf(x) !== i).join(', '));
  const ids = new Set();
  let answers = 0, wrongs = 0;
  const test = async (id, ch) => {
    const good = await checkAnswer(ch, ch.solution);
    add(good.pass, `${id}: the solution passes`, JSON.stringify(good.feedback ?? good.out).slice(0, 300)); answers++;
    if (good.out.kind === 'sql') add(good.out.result.rows.length > 0, `${id}: the solution returns rows`);
    add(ch.wrong?.length > 0, `${id}: has a common wrong answer`);
    for (const w of ch.wrong ?? []) { const v = await checkAnswer(ch, w.code); add(!v.pass && (v.out.kind !== 'error' || w.error), `${id}: fails as it should (${w.note})`, JSON.stringify(v.out).slice(0, 200)); if (ch.lang === 'python' && !v.pass && v.out.kind === 'python') add(v.feedback, `${id}: says what is wrong (${w.note})`); wrongs++; }
    if (ch.lang === 'choose') add(ch.options?.length >= 3 && ch.solution.split(',').every((n) => ch.options[Number(n)] !== undefined), `${id}: the options are complete`);
    if (ch.starter && ch.lang !== 'choose') add(!(await checkAnswer(ch, ch.starter)).pass, `${id}: the starting code does not pass`);
  };
  const chosen = [...lessons.values()].filter((l) => !only.length || only.includes(l.id));
  for (const l of chosen) {
    const all = exercisesOf(l);
    const entry = curriculum().sessions.find((s) => s.id === l.id);
    add(Boolean(entry.test) === (l.kind === 'test') && entry.title === l.title, `session ${l.id}: matches the curriculum`);
    if (l.kind === 'test') {
      add(l.test.length >= 8, `session ${l.id}: enough questions`);
      for (const t of l.test) {
        add(!ids.has(t.id) && curriculum().skills[t.skill] && t.session < l.id && t.why, `${t.id}: complete test question`); ids.add(t.id);
        await test(t.id, t);
      }
    } else {
    add(l.practice.length >= 4 && l.practice.length <= 6, `session ${l.id}: 4 to 6 exercises`);
    add(l.practice.some((e) => e.level === 'fix'), `session ${l.id}: has broken code to fix`);
    add(l.learn.some((b) => b.type === 'visual') && (l.lang === 'python' || l.learn.some((b) => b.type === 'bigquery')) && l.learn.some((b) => b.type === 'work'), `session ${l.id}: has a visual, a BigQuery note and why it matters`);
    add(l.recall.length >= 5, `session ${l.id}: has recall questions`);
    }
    for (const e of all) {
      add(!ids.has(e.id) && curriculum().skills[e.skill], `${e.id}: unique id and known skill`); ids.add(e.id);
      await test(e.id, e); await test(e.id + ' similar', e.similar);
    }
    for (const r of [...l.recall, ...(l.warmup ?? [])]) { add(!ids.has(r.id) && r.options[r.answer] !== undefined && curriculum().skills[r.skill], `${r.id}: recall question is complete`); ids.add(r.id); }
    for (const f of l.facts ?? []) { const v = f.py ? await runPython(f.py, { files: l.files, setup: l.setup }).then((r) => (r.error ? r.error.message : JSON.parse(r.value.replace(/^'(.*)'$/s, '"$1"').replace(/^True$/, 'true').replace(/^False$/, 'false'))), String) : (await runSql(f.sql)).rows[0][0]; add(v === f.is, `session ${l.id} fact: ${f.is}`, `got ${v}`); }
    for (const b of l.learn ?? l.review) {
      if (b.type === 'visual' && b.spec.kind === 'steps') { const r = await runPython(b.spec.code, { trace: true, files: b.spec.files, setup: b.spec.setup }); add(!r.error && r.steps.length > 3 && r.steps.length <= 40, `session ${l.id}: the steps of "${b.spec.title}" run`, JSON.stringify(r.error ?? r.steps.length)); add(b.spec.code.split('\n').every((x) => x.length <= 46), `session ${l.id}: the code of "${b.spec.title}" fits`); }
      if (b.type === 'visual') for (const q of visualQueries(b.spec)) { const n = (await runSql(q)).rows.length; add(n > 1 && n < 16, `session ${l.id}: the visual "${b.spec.title}" has a readable number of rows`, `${n} rows`); }
      if (b.type === 'example' && b.lang === 'sql') add((await runSql(b.code)).rows.length > 0, `session ${l.id}: the example runs`);
      if (b.lang === 'python') { for (const code of b.type === 'example' ? [b.code] : b.controls.flatMap((c) => (c.options ? c.options.map((o) => o.value) : [c.min, c.max])).map((_, i, all) => b.template.replace(/\{\{(\w+)\}\}/g, (_m, n) => { const c = b.controls.find((x) => x.name === n); const vs = c.options ? c.options.map((o) => o.value) : [c.min, c.max]; return vs[i % vs.length]; }))) { const o = await runCode('python', code, { files: b.files, setup: b.setup }); add(o.kind === 'python', `session ${l.id}: the ${b.type} runs`, JSON.stringify(o).slice(0, 300)); } continue; }
      if (b.type === 'whatif') add((await runSql(b.template.replace(/\{\{(\w+)\}\}/g, (_, n) => b.controls.find((c) => c.name === n).value))).rows.length > 0, `session ${l.id}: the what-if runs`);
    }
  }
  if (!only.length) for (const i of ISSUES) { const n = (await runSql(i.sql)).rows[0][0]; add(n >= i.min, `data problem ${i.id} is present`, `found ${n}, need ${i.min}`); }
  // Different correct ways to write the same answer must pass.
  const ex = (id) => { for (const l of lessons.values()) for (const e of exercisesOf(l)) if (e.id === id) return e; };
  for (const [id, code] of [
    ['s1-e2', 'select city, user_id, device from users;'],
    ['s2-e3', "SELECT user_id, city FROM users WHERE city = 'Medan' OR city = 'Surabaya' OR city = 'Bandung' ORDER BY user_id DESC"],
    ['s2-e4', "SELECT deposit_id, amount, status FROM deposits WHERE status = 'completed' AND amount >= 1000000 AND amount <= 2000000"],
    ['s2-e5', "SELECT deposit_id, method, status FROM deposits WHERE status IN ('failed','pending') AND method = 'e_wallet'"],
    ['s2-e6', "SELECT kyc_id, user_id, reject_reason FROM kyc WHERE reject_reason IN ('name_mismatch', 'expired_id')"],
  ]) add((await checkAnswer(ex(id), code)).pass, `${id}: a different correct answer passes`);
  return { out, answers, wrongs };
}, process.argv.slice(2).map(Number));
for (const [pass, name, detail] of report.out) if (!pass) ok(false, name, detail);
ok(report.out.every((x) => x[0]), `${report.out.length} lesson checks: ${report.answers} solutions pass, ${report.wrongs} wrong answers fail`);
ok(errors.length === 0, 'no page errors', errors.join(' | '));
await browser.close();
finish();
