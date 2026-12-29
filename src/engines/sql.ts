// Runs SQL in a background worker, with a time limit and a row limit.
import * as duckdb from '@duckdb/duckdb-wasm';
import { DataType, type RecordBatch } from 'apache-arrow';
import type { Table, Value } from '../checker/sql.ts';
import { TABLES } from '../data/schema.ts';
import { asset, assetBytes, getDataset, getManifest, StatusSource, StoppedError } from './assets.ts';

export const SQL_TIME_LIMIT = 10_000;
export const MAX_ROWS = 20_000;
export interface SqlResult extends Table { types: string[]; ms: number; /** true if the result was longer than the row limit */ cut: boolean }

export const sqlStatus = new StatusSource();
let boot: Promise<duckdb.AsyncDuckDB> | null = null;
let worker: Worker | null = null;
let conn: duckdb.AsyncDuckDBConnection | null = null;

async function start(): Promise<duckdb.AsyncDuckDB> {
  sqlStatus.set('loading');
  const [code, wasm, data, manifest] = await Promise.all([asset('duckdb.worker'), assetBytes('duckdb.wasm'), getDataset(), getManifest()]);
  const files: Record<string, Uint8Array> = { 'duckdb.wasm': wasm };
  for (const f of manifest.extensions) files[f] = await assetBytes(f);
  const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
  worker = new Worker(url);
  URL.revokeObjectURL(url);
  worker.postMessage({ __files: files });
  const db = new duckdb.AsyncDuckDB(new duckdb.VoidLogger(), worker);
  await db.instantiate('https://engine.invalid/duckdb.wasm');
  await db.open({ query: { castBigIntToDouble: true, castDecimalToDouble: true } });
  conn = await db.connect();
  for (const f of manifest.extensions) await conn.query(`LOAD ${f.split('.')[0]}`);
  for (const t of TABLES) {
    await db.registerFileText(`${t.name}.csv`, data[t.name]);
    const columns = t.columns.map((c) => `'${c.name}': '${c.type}'`).join(', ');
    await conn.query(`CREATE TABLE ${t.name} AS SELECT * FROM read_csv('${t.name}.csv', header = true, columns = {${columns}})`);
    await db.dropFile(`${t.name}.csv`);
  }
  sqlStatus.set('ready');
  return db;
}
export function startSql() {
  boot ??= start().catch((e) => { boot = null; sqlStatus.set('failed'); throw e; });
  return boot;
}
export function stopSql() {
  worker?.terminate();
  worker = null; conn = null; boot = null;
}

const pad = (n: number, w = 2) => String(n).padStart(w, '0');
function fmtTime(ms: number, withTime: boolean) {
  const d = new Date(ms);
  const date = `${pad(d.getUTCFullYear(), 4)}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  return withTime ? `${date} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}` : date;
}
function convert(v: unknown, type: DataType): Value {
  if (v === null || v === undefined) return null;
  if (DataType.isDate(type)) return fmtTime(Number(v), false);
  if (DataType.isTimestamp(type)) return fmtTime(Number(v), true);
  if (typeof v === 'bigint') return Number(v);
  if (typeof v === 'number') return Number.isFinite(v) ? v : String(v);
  if (typeof v === 'string' || typeof v === 'boolean') return v;
  return String(v);
}
function typeName(t: DataType) {
  if (DataType.isDate(t)) return 'date';
  if (DataType.isTimestamp(t)) return 'date and time';
  if (DataType.isBool(t)) return 'true/false';
  if (DataType.isInt(t) || DataType.isFloat(t) || DataType.isDecimal(t)) return 'number';
  return 'text';
}

async function execute(sql: string, limit: number): Promise<SqlResult> {
  const t0 = performance.now();
  const reader = await conn!.send(sql, true);
  const rows: Value[][] = [];
  let columns: string[] = [], types: string[] = [], cut = false;
  const readSchema = (fields: { name: string; type: DataType }[]) => { columns = fields.map((f) => f.name); types = fields.map((f) => typeName(f.type)); };
  for await (const batch of reader as AsyncIterable<RecordBatch>) {
    readSchema(batch.schema.fields);
    const cols = batch.schema.fields.map((f, i) => ({ v: batch.getChildAt(i)!, type: f.type as DataType }));
    for (let r = 0; r < batch.numRows; r++) {
      if (rows.length >= limit) { cut = true; break; }
      rows.push(cols.map(({ v, type }) => convert(v.get(r), type)));
    }
    if (cut) break;
  }
  if (!columns.length && reader.schema) readSchema(reader.schema.fields as { name: string; type: DataType }[]);
  if (cut) await conn!.cancelSent();
  return { columns, types, rows, ms: performance.now() - t0, cut };
}

let queue: Promise<unknown> = Promise.resolve();
/** Runs one query. Queries wait for each other, so results never mix. */
export function runSql(sql: string, opts: { limit?: number; timeout?: number } = {}): Promise<SqlResult> {
  const job = async () => {
    await startSql();
    sqlStatus.set('running');
    let timer = 0;
    const stop = new Promise<never>((_, reject) => {
      timer = window.setTimeout(() => {
        stopSql();
        reject(new StoppedError(`I stopped this query after ${(opts.timeout ?? SQL_TIME_LIMIT) / 1000} seconds.`));
      }, opts.timeout ?? SQL_TIME_LIMIT);
    });
    try {
      const work = execute(sql.trim().replace(/;\s*$/, ''), opts.limit ?? MAX_ROWS);
      work.catch(() => {});
      return await Promise.race([work, stop]);
    } finally {
      clearTimeout(timer);
      if (boot) sqlStatus.set('ready'); else void startSql().catch(() => {});
    }
  };
  const p = queue.then(job, job);
  queue = p.catch(() => {});
  return p;
}
