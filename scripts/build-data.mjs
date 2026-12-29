// Generates the practice data and writes it into the app folder.
import { gzipSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generate, toCsv } from '../src/data/generate.ts';
import { ISSUES } from '../src/data/issues.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = generate();
const csv = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, toCsv(k, v)]));
const b64 = gzipSync(JSON.stringify(csv), { level: 9 }).toString('base64');
mkdirSync(path.join(root, 'app/engine'), { recursive: true });
writeFileSync(path.join(root, 'app/engine/dataset.js'), `(window.__ENGINE=window.__ENGINE||{})["dataset"]="${b64}";\n`);

const md = `# Deliberate problems in the practice data

The data is fictional and always generated the same way. These problems are there on purpose, so lessons and tests can use them.
This file is written by \`scripts/build-data.mjs\`. To change it, edit \`src/data/issues.ts\`.

| ID | Table | Problem | Why it is a trap | What to do |
|---|---|---|---|---|
${ISSUES.map((i) => `| ${i.id} | ${i.table} | ${i.title} | ${i.trap} | ${i.fix} |`).join('\n')}

## Queries that find each problem

${ISSUES.map((i) => `**${i.id}**\n\n\`\`\`sql\n${i.sql}\n\`\`\``).join('\n\n')}
`;
writeFileSync(path.join(root, 'data/ISSUES.md'), md);
for (const [k, v] of Object.entries(data)) console.log(k.padEnd(24), v.length);
