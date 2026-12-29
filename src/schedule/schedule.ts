// Turns "which units are done" into dates. Nothing is ever dropped: if a day is missed,
// everything after it moves to the next free study day.

export const DEFAULT_START = '2026-12-29';
export const DEFAULT_SKIP = [
  '2027-01-01', '2027-01-05', '2027-02-05',
  '2027-03-08', '2027-03-09', '2027-03-10', '2027-03-11', '2027-03-12',
  '2027-03-15', '2027-03-25', '2027-03-26',
];

/** 's1'..'s46' are sessions; 'c1'..'c4' are catch-up days after sessions 10, 20, 30 and 40. */
export type UnitId = `s${number}` | `c${number}`;
export const UNITS: UnitId[] = [];
for (let s = 1; s <= 46; s++) {
  UNITS.push(`s${s}`);
  if (s % 10 === 0) UNITS.push(`c${s / 10}`);
}

// Dates are plain YYYY-MM-DD text, so timezones cannot shift them.
const toUtc = (d: string) => Date.parse(d + 'T00:00:00Z');
export const addDays = (d: string, n: number) => new Date(toUtc(d) + n * 86_400_000).toISOString().slice(0, 10);
export const weekday = (d: string) => new Date(toUtc(d)).getUTCDay();
export function localToday(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function isStudyDay(d: string, skip: readonly string[]): boolean {
  const w = weekday(d);
  return w !== 0 && w !== 6 && !skip.includes(d);
}
export function nextStudyDay(from: string, skip: readonly string[]): string {
  let d = from;
  while (!isStudyDay(d, skip)) d = addDays(d, 1);
  return d;
}

export interface PlanInput { start: string; skip: readonly string[]; done: Partial<Record<UnitId, string>>; today: string }
export interface PlannedUnit { id: UnitId; date: string; done: boolean }
export interface Plan { units: PlannedUnit[]; next: PlannedUnit | null; finish: string; originalFinish: string; studyDaysLeft: number }

function lay(units: UnitId[], from: string, skip: readonly string[]): Map<UnitId, string> {
  const out = new Map<UnitId, string>();
  let d = nextStudyDay(from, skip);
  for (const u of units) { out.set(u, d); d = nextStudyDay(addDays(d, 1), skip); }
  return out;
}

export function buildPlan({ start, skip, done, today }: PlanInput): Plan {
  const open = UNITS.filter((u) => !done[u]);
  // If something was finished today, the next unit is for the next study day.
  const doneToday = UNITS.some((u) => done[u] === today);
  const base = today < start ? start : doneToday ? addDays(today, 1) : today;
  const dates = lay(open, base, skip);
  const units = UNITS.map((id) => ({ id, date: done[id] ?? dates.get(id)!, done: Boolean(done[id]) }));
  const original = lay(UNITS, start, skip);
  const lastOpen = open.at(-1);
  return {
    units,
    next: units.find((u) => !u.done) ?? null,
    finish: lastOpen ? dates.get(lastOpen)! : units.map((u) => u.date).sort().at(-1)!,
    originalFinish: original.get('s46')!,
    studyDaysLeft: open.length,
  };
}

export function formatDate(d: string, long = false): string {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: long ? 'long' : 'short', day: 'numeric', month: long ? 'long' : 'short', ...(long ? { year: 'numeric' } : {}) }).format(toUtc(d));
}
