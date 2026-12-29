// Compares query results, never the text of the query, so any correct solution passes.
export type Value = string | number | boolean | null;
export interface Table { columns: string[]; types?: string[]; rows: Value[][] }
export interface CheckOptions { ordered?: boolean; checkNames?: boolean }
export interface CellDiff { row: Value[]; expected: Value[]; cells: number[] }
export interface CheckResult {
  pass: boolean;
  /** What is wrong, in plain language. Empty when it passes. */
  messages: string[];
  columns: string[];
  missing: Value[][];
  extra: Value[][];
  different: CellDiff[];
}

const EMPTY = { missing: [], extra: [], different: [] };

/** A day and the same day at midnight are the same answer. */
const day = (v: Value): Value => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2} 00:00:00$/.test(v) ? v.slice(0, 10) : v);
export function sameValue(a: Value, b: Value): boolean {
  if (a === b || day(a) === day(b)) return true;
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= Math.max(0.005, Math.abs(b) * 1e-6);
  return false;
}
const sameRow = (a: Value[], b: Value[]) => a.length === b.length && a.every((v, i) => sameValue(v, b[i]));
// Rough key for speed. Rows whose numbers fall on a rounding edge are matched one by one afterwards.
const rowKey = (row: Value[]) => row.map((v) => (typeof v === 'number' ? 'n' + (Math.abs(v) < 1e6 ? v.toFixed(1) : v.toPrecision(5)) : typeof v + String(day(v)))).join('\u0001');
const plural = (n: number, w: string) => `${n.toLocaleString('en-US')} ${w}${n === 1 ? '' : 's'}`;
const lower = (xs: string[]) => xs.map((x) => x.toLowerCase());

/** If the column names match but sit in another order, line them up. */
function align(actual: Table, expected: Table): Table {
  const a = lower(actual.columns), e = lower(expected.columns);
  if (new Set(a).size !== a.length || a.join() === e.join() || [...a].sort().join() !== [...e].sort().join()) return actual;
  const order = e.map((name) => a.indexOf(name));
  return { columns: order.map((i) => actual.columns[i]), rows: actual.rows.map((r) => order.map((i) => r[i])) };
}

export function checkSql(actualIn: Table, expected: Table, opts: CheckOptions = {}): CheckResult {
  const nCols = expected.columns.length;
  if (actualIn.columns.length !== nCols) {
    const have = lower(actualIn.columns), want = lower(expected.columns);
    const missing = expected.columns.filter((c) => !have.includes(c.toLowerCase()));
    const extra = actualIn.columns.filter((c) => !want.includes(c.toLowerCase()));
    const messages = [`The answer needs ${plural(nCols, 'column')}. Yours has ${actualIn.columns.length}.`];
    if (missing.length) messages.push(`Not in your result: ${missing.join(', ')}.`);
    if (extra.length) messages.push(`Not needed: ${extra.join(', ')}.`);
    return { pass: false, messages, columns: expected.columns, ...EMPTY };
  }
  const actual = align(actualIn, expected);
  const base = { columns: expected.columns };
  if (opts.checkNames && lower(actual.columns).join() !== lower(expected.columns).join()) {
    const bad = expected.columns.filter((c, i) => actual.columns[i].toLowerCase() !== c.toLowerCase());
    return { pass: false, messages: [`This question also asks for column names. Check: ${bad.join(', ')}.`], ...base, ...EMPTY };
  }

  // Match rows regardless of order; duplicates count.
  const buckets = new Map<string, number[]>();
  expected.rows.forEach((r, i) => { const k = rowKey(r); buckets.get(k)?.push(i) ?? buckets.set(k, [i]); });
  const used = new Array<boolean>(expected.rows.length).fill(false);
  let extra: Value[][] = [];
  for (const row of actual.rows) {
    const bucket = buckets.get(rowKey(row));
    const at = bucket?.findIndex((i) => !used[i] && sameRow(row, expected.rows[i])) ?? -1;
    if (at >= 0) { used[bucket![at]] = true; bucket!.splice(at, 1); } else extra.push(row);
  }
  let missing = expected.rows.filter((_, i) => !used[i]);
  if (extra.length && missing.length && extra.length * missing.length < 4e6) {
    extra = extra.filter((row) => {
      const i = missing.findIndex((m) => sameRow(row, m));
      if (i < 0) return true;
      missing.splice(i, 1);
      return false;
    });
  }

  if (!extra.length && !missing.length) {
    if (opts.ordered && !actual.rows.every((r, i) => sameRow(r, expected.rows[i]))) {
      return { pass: false, messages: ['You have the right rows, but not in the order the question asks for.'], ...base, ...EMPTY };
    }
    return { pass: true, messages: [], ...base, ...EMPTY };
  }

  // Pair rows that share most of their values: those are "different", not "missing" plus "extra".
  const different: CellDiff[] = [];
  if (nCols > 1 && extra.length <= 500 && missing.length <= 500) {
    extra = extra.filter((row) => {
      let best = -1, score = 0;
      missing.forEach((m, i) => { const s = m.filter((v, c) => sameValue(row[c], v)).length; if (s > score) { score = s; best = i; } });
      if (best < 0 || score < Math.ceil(nCols / 2)) return true;
      const [m] = missing.splice(best, 1);
      different.push({ row, expected: m, cells: m.flatMap((v, c) => (sameValue(row[c], v) ? [] : [c])) });
      return false;
    });
  }
  const messages: string[] = [];
  if (actual.rows.length !== expected.rows.length) messages.push(`Your result has ${plural(actual.rows.length, 'row')}. The answer has ${expected.rows.length.toLocaleString('en-US')}.`);
  if (missing.length) messages.push(`${plural(missing.length, 'row')} missing.`);
  if (extra.length) messages.push(`${plural(extra.length, 'row')} should not be there.`);
  if (different.length) messages.push(`${plural(different.length, 'row')} with a different value.`);
  return { pass: false, messages, ...base, missing, extra, different };
}
