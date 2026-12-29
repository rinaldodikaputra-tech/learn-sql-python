import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { expect, test } from 'vitest';
import { generate, toCsv } from '../src/data/generate.ts';
import { TABLES } from '../src/data/schema.ts';

const csv = (seed?: number) => Object.fromEntries(Object.entries(generate(seed)).map(([k, v]) => [k, toCsv(k, v)]));

test('the data is the same every time', () => {
  expect(csv()).toEqual(csv());
  expect(csv(1)).not.toEqual(csv());
});
test('the packed file in the app matches the generator', () => {
  const b64 = readFileSync('app/engine/dataset.js', 'utf8').match(/="([^"]+)"/)![1];
  expect(JSON.parse(gunzipSync(Buffer.from(b64, 'base64')).toString())).toEqual(csv());
});
test('every table has the described columns and is small enough for a browser', () => {
  const d = generate();
  expect(Object.keys(d).sort()).toEqual(TABLES.map((t) => t.name).sort());
  for (const t of TABLES) for (const row of d[t.name]) expect(row).toHaveLength(t.columns.length);
  expect(Object.values(csv()).join('').length).toBeLessThan(3e6);
});
test('only made-up contact details', () => {
  for (const u of generate().users) expect(u[1]).toMatch(/@(example\.com|kancil\.test)$/);
});
