// Runs the browser tests side by side, a few at a time so that they do not slow each other down.
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
const sessions = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => String(from + i));
const lessons = [[1, 20], [21, 26], [27, 30], [31, 33], [34, 36], [37, 40], [41, 46]].map(([a, b]) => ['lessons', ...sessions(a, b)]);
const jobs = [['python'], ...lessons, ['packages'], ['journey'], ['exams'], ['safety', 'sql'], ['safety', 'python']];
const one = ([name, ...args]) => new Promise((done) => {
  let out = '';
  const p = spawn(process.execPath, [`tests/browser/${name}.mjs`, ...args]);
  p.stdout.on('data', (d) => (out += d)); p.stderr.on('data', (d) => (out += d));
  p.on('close', (code) => { console.log(`\n== ${name} ${args.join(' ')}\n${out.trim()}`); done(code); });
});
let failed = false;
const lane = async () => { for (let j = jobs.shift(); j; j = jobs.shift()) if (await one(j)) failed = true; };
await Promise.all(Array.from({ length: Math.max(2, Math.min(4, availableParallelism())) }, lane));
console.log(failed ? '\nSOME BROWSER TESTS FAILED' : '\nAll browser tests passed');
process.exitCode = failed ? 1 : 0;
