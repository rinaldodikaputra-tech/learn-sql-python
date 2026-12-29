import { describe, expect, test } from 'vitest';
import { buildPlan, DEFAULT_SKIP, DEFAULT_START, isStudyDay, UNITS, type UnitId } from '../src/schedule/schedule.ts';

const base = { start: DEFAULT_START, skip: DEFAULT_SKIP };
const dateOf = (p: ReturnType<typeof buildPlan>, id: UnitId) => p.units.find((u) => u.id === id)!.date;
/** Marks the first n units as done on their planned dates. */
const doneFirst = (n: number) => {
  const p = buildPlan({ ...base, done: {}, today: DEFAULT_START });
  return Object.fromEntries(p.units.slice(0, n).map((u) => [u.id, u.date])) as Partial<Record<UnitId, string>>;
};

describe('schedule', () => {
  test('50 study days: 46 sessions and 4 catch-up days after 10, 20, 30, 40', () => {
    expect(UNITS).toHaveLength(50);
    for (const n of [1, 2, 3, 4]) expect(UNITS[UNITS.indexOf(`c${n}`) - 1]).toBe(`s${n * 10}`);
  });
  test('starts 29 Dec 2026 and finishes 19 Mar 2027', () => {
    const p = buildPlan({ ...base, done: {}, today: DEFAULT_START });
    expect(p.units[0].date).toBe('2026-12-29');
    expect(p.finish).toBe('2027-03-19');
    expect(p.originalFinish).toBe('2027-03-19');
  });
  test('never uses weekends or skipped dates', () => {
    const p = buildPlan({ ...base, done: {}, today: DEFAULT_START });
    for (const u of p.units) {
      expect(DEFAULT_SKIP).not.toContain(u.date);
      expect([0, 6]).not.toContain(new Date(u.date + 'T00:00:00Z').getUTCDay());
    }
    expect(new Set(p.units.map((u) => u.date)).size).toBe(50);
    expect(isStudyDay('2027-01-01', DEFAULT_SKIP)).toBe(false);
    expect(dateOf(p, 's4')).toBe('2027-01-04');
    expect(dateOf(p, 's5')).toBe('2027-01-06');
    expect(dateOf(p, 'c1')).toBe('2027-01-14');
    expect(dateOf(p, 's43')).toBe('2027-03-16');
  });
  test('a missed day moves everything forward and drops nothing', () => {
    // Sessions 1-3 done, then Monday 4 Jan is missed. It is now Wednesday 6 Jan (5 Jan is skipped).
    const p = buildPlan({ ...base, done: doneFirst(3), today: '2027-01-06' });
    expect(p.next).toMatchObject({ id: 's4', date: '2027-01-06' });
    expect(p.units).toHaveLength(50);
    expect(p.finish).toBe('2027-03-22');
    expect(p.originalFinish).toBe('2027-03-19');
  });
  test('after finishing today, the next unit is for the next study day', () => {
    const p = buildPlan({ ...base, done: doneFirst(3), today: '2026-12-31' });
    expect(p.next).toMatchObject({ id: 's4', date: '2027-01-04' });
    expect(p.finish).toBe('2027-03-19');
  });
  test('editing the skip list changes the finish date', () => {
    const more = buildPlan({ ...base, skip: [...DEFAULT_SKIP, '2027-02-01'], done: {}, today: DEFAULT_START });
    expect(more.finish).toBe('2027-03-22');
    const fewer = buildPlan({ ...base, skip: DEFAULT_SKIP.filter((d) => d !== '2027-01-01'), done: {}, today: DEFAULT_START });
    expect(fewer.finish).toBe('2027-03-18');
  });
  test('studying on a weekend or doing two in a day pulls the finish earlier', () => {
    const p = buildPlan({ ...base, done: { ...doneFirst(3), s4: '2027-01-02' }, today: '2027-01-04' });
    expect(p.next).toMatchObject({ id: 's5', date: '2027-01-04' });
    expect(p.finish).toBe('2027-03-18');
  });
  test('everything done', () => {
    const p = buildPlan({ ...base, done: doneFirst(50), today: '2027-03-20' });
    expect(p.next).toBeNull();
    expect(p.finish).toBe('2027-03-19');
  });
});
