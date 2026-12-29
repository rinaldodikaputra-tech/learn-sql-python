import { describe, expect, test } from 'vitest';
import { checkSql } from '../src/checker/sql.ts';
import { checkChoice } from '../src/checker/choice.ts';
import { guardSql } from '../src/checker/statement.ts';
import { explainPyError, explainSqlError } from '../src/checker/explain.ts';

const t = (columns: string[], ...rows: any[][]) => ({ columns, rows });

describe('result checker', () => {
  const want = t(['city', 'n'], ['Jakarta', 3], ['Medan', 1], [null, 2]);
  test('row order is ignored unless asked', () => {
    const got = t(['city', 'n'], [null, 2], ['Medan', 1], ['Jakarta', 3]);
    expect(checkSql(got, want).pass).toBe(true);
    const r = checkSql(got, want, { ordered: true });
    expect(r.pass).toBe(false);
    expect(r.messages[0]).toMatch(/order/);
  });
  test('column names are free unless asked, and swapped columns line up', () => {
    expect(checkSql(t(['x', 'y'], ...want.rows), want).pass).toBe(true);
    expect(checkSql(t(['x', 'y'], ...want.rows), want, { checkNames: true }).pass).toBe(false);
    expect(checkSql(t(['N', 'city'], [3, 'Jakarta'], [1, 'Medan'], [2, null]), want).pass).toBe(true);
  });
  test('shows missing, extra and different rows', () => {
    const r = checkSql(t(['city', 'n'], ['Jakarta', 4], ['Medan', 1], ['Bali', 9]), want);
    expect(r.different).toEqual([{ row: ['Jakarta', 4], expected: ['Jakarta', 3], cells: [1] }]);
    expect(r.missing).toEqual([[null, 2]]);
    expect(r.extra).toEqual([['Bali', 9]]);
  });
  test('duplicate rows count', () => {
    expect(checkSql(t(['a'], [1], [1]), t(['a'], [1])).extra).toEqual([[1]]);
    expect(checkSql(t(['a'], [1]), t(['a'], [1], [1])).missing).toEqual([[1]]);
  });
  test('small rounding differences pass, real ones do not', () => {
    expect(checkSql(t(['a'], [0.3333]), t(['a'], [1 / 3])).pass).toBe(true);
    expect(checkSql(t(['a'], [0.05]), t(['a'], [0.0499999])).pass).toBe(true);
    expect(checkSql(t(['a'], [0.35]), t(['a'], [0.33])).pass).toBe(false);
  });
  test('NULL is not zero, empty text or the word null', () => {
    for (const v of [0, '', 'null', false]) expect(checkSql(t(['a'], [v]), t(['a'], [null])).pass).toBe(false);
  });
  test('wrong number of columns', () => {
    expect(checkSql(t(['city'], ['Jakarta']), want).messages.join(' ')).toMatch(/2 columns.*n\./s);
  });
});

describe('read-only guard', () => {
  test('allows normal queries', () => {
    for (const q of ['SELECT 1', 'with a as (select 1) select * from a;', "-- drop table\nSELECT 'a;b'", '(SELECT 1)', 'DESCRIBE users']) expect(guardSql(q)).toBeNull();
  });
  test('stops changes, several queries and empty input', () => {
    for (const q of ['DROP TABLE users', 'SELECT 1; DELETE FROM users', '', '-- only a note', 'update users set city = 1']) expect(guardSql(q)).toBeTruthy();
  });
});

describe('plain error messages', () => {
  test('double quotes around text', () => {
    const raw = 'Binder Error: Referenced column "Jakarta" not found in FROM clause!\nCandidate bindings: "city"\n\nLINE 1: ...';
    expect(explainSqlError(raw, 'select * from users where city = "Jakarta"').help).toMatch(/single quotes/);
    expect(explainSqlError(raw, 'select Jakarta from users').title).toMatch(/no column called Jakarta/);
  });
  test('syntax error names the place', () => {
    const e = explainSqlError('Parser Error: syntax error at or near "FROM"\n\nLINE 2: FROM users', '');
    expect(e.title).toMatch(/before FROM/);
    expect(e.line).toBe(2);
  });
  test('python', () => {
    expect(explainPyError({ type: 'TypeError', message: "unsupported operand type(s) for +: 'int' and 'str'", line: 2 }).help).toMatch(/text and a number/);
  });
  test('the most common Python and pandas mistakes', () => {
    const cases: [string, string, RegExp][] = [
      ['SyntaxError', "expected ':'", /colon/],
      ['SyntaxError', "'(' was never closed", /not closed/],
      ['ValueError', 'The truth value of a Series is ambiguous. Use a.empty', /& and \|/],
      ['ValueError', "invalid literal for int() with base 10: '1.250'", /Remove dots/],
      ['TypeError', "unsupported operand type(s) for +: 'NoneType' and 'int'", /return/],
      ['TypeError', 'list indices must be integers or slices, not str', /list of dictionaries/],
      ['MergeError', 'Merge keys are not unique in right dataset; not a one-to-one merge', /unique/],
      ['KeyError', "'amout'", /df\.columns/],
      ['HTTPError', '404 Client Error: Not Found for url: x', /address does not exist/],
      ['AssertionError', 'A fee is missing', /The check says: A fee is missing/],
    ];
    for (const [type, message, help] of cases) expect(explainPyError({ type, message, line: 1 }).help, `${type}: ${message}`).toMatch(help);
  });
});

describe('tick-the-right-ones questions', () => {
  test('needs exactly the right options, in any order', () => {
    expect(checkChoice('2,0', '0,2').pass).toBe(true);
    expect(checkChoice('0', '0,2').message).toMatch(/1 is missing/);
    expect(checkChoice('0,1,2', '0,2').message).toMatch(/1 should not be ticked/);
    expect(checkChoice('', '0,2').pass).toBe(false);
  });
});
describe('dates in results', () => {
  test('a day equals the same day at midnight, but not another time', () => {
    const want = t(['month'], ['2026-03-01']);
    expect(checkSql(t(['month'], ['2026-03-01 00:00:00']), want).pass).toBe(true);
    expect(checkSql(t(['month'], ['2026-03-01 07:00:00']), want).pass).toBe(false);
  });
});
