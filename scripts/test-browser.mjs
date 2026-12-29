// Runs the browser tests side by side.
import { spawn } from 'node:child_process';
const jobs = [['lessons'], ['journey'], ['exams'], ['packages'], ['safety', 'sql'], ['safety', 'python']];
const codes = await Promise.all(jobs.map(([name, ...args]) => new Promise((done) => {
  let out = '';
  const p = spawn(process.execPath, [`tests/browser/${name}.mjs`, ...args]);
  p.stdout.on('data', (d) => (out += d)); p.stderr.on('data', (d) => (out += d));
  p.on('close', (code) => { console.log(`\n== ${name} ${args.join(' ')}\n${out.trim()}`); done(code); });
})));
process.exitCode = codes.some(Boolean) ? 1 : 0;
