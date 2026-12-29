// Builds the fictional Kancil dataset. The same seed always gives exactly the same data.
import { TABLES } from './schema.ts';

export type Cell = string | number | boolean | null;
export type Dataset = Record<string, Cell[][]>;

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;
const YEAR_START = Date.UTC(2026, 0, 1) - 7 * HOUR; // midnight 1 Jan in Jakarta
const YEAR_END = Date.UTC(2026, 11, 31, 16, 59, 59); // last second of 31 Dec in Jakarta
const ts = (ms: number) => new Date(ms).toISOString().slice(0, 19).replace('T', ' ');
const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export function generate(seed = 20261229): Dataset {
  const r = rng(seed);
  const int = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  const chance = (p: number) => r() < p;
  const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];
  const weighted = <T,>(xs: readonly (readonly [T, number])[]): T => {
    let x = r() * xs.reduce((s, [, w]) => s + w, 0);
    for (const [v, w] of xs) if ((x -= w) < 0) return v;
    return xs[xs.length - 1][0];
  };
  /** A moment on the given Jakarta day, busier in the evening. */
  const moment = (jakartaMidnight: number) =>
    jakartaMidnight + weighted([[int(0, 6), 1], [int(7, 11), 4], [int(12, 17), 5], [int(18, 23), 7]] as const) * HOUR + int(0, 59) * MIN + int(0, 59) * 1000;

  // ---- instruments ----
  const instruments: Cell[][] = [];
  const idNames: [string, string, string][] = [
    ['KOPI', 'Kopi Senja', 'consumer'], ['BMBU', 'Bambu Raya', 'materials'], ['LAUT', 'Laut Biru Logistik', 'transport'], ['PADI', 'Padi Makmur', 'consumer'],
    ['BTIK', 'Batik Digital', 'technology'], ['GNTR', 'Guntur Energi', 'energy'], ['MNTR', 'Mentari Bank', 'finance'], ['RIMB', 'Rimba Hijau', 'materials'],
    ['TNUN', 'Tenun Media', 'technology'], ['SAWH', 'Sawah Agro', 'consumer'], ['KRNG', 'Karang Medika', 'health'], ['ANGN', 'Angin Timur Power', 'energy'],
    ['PLNG', 'Pelangi Ritel', 'consumer'], ['WYNG', 'Wayang Studio', 'technology'], ['BUKT', 'Bukit Properti', 'property'], ['MELA', 'Melati Farma', 'health'],
  ];
  const usNames: [string, string, string][] = [
    ['ORBT', 'Orbit Lantern', 'technology'], ['PNCK', 'Pinecrest Foods', 'consumer'], ['HLIO', 'Heliograph Labs', 'technology'], ['MSON', 'Mason Quay Bank', 'finance'],
    ['VLTR', 'Voltern Motors', 'transport'], ['CRSP', 'Crispwater Health', 'health'], ['NMBS', 'Nimbus Harbor', 'technology'], ['GRZL', 'Grizzle Outdoor', 'consumer'],
    ['TRBN', 'Turbine Row', 'energy'], ['QLLT', 'Quillton Media', 'technology'],
  ];
  const basePrice: number[] = [0];
  const add = (ticker: string, name: string, type: string, market: string, sector: string | null, price: number, active = true) => {
    instruments.push([instruments.length + 1, ticker, name, type, market, market === 'ID' ? 'IDR' : 'USD', sector, active]);
    basePrice.push(price);
  };
  // Issue M10: KOPI was listed again, so the ticker appears twice.
  add('KOPI', 'Kopi Senja (old listing)', 'stock', 'ID', 'consumer', 1180, false);
  for (const [t, n, s] of idNames) add(t, n, 'stock', 'ID', s, int(8, 90) * 100);
  for (const [t, n, s] of usNames) add(t, n, 'stock', 'US', s, int(1800, 32000) / 100);
  add('XIDN', 'Kancil Indonesia 30 Fund', 'etf', 'ID', null, 1500);
  add('XUSA', 'Broad America Fund', 'etf', 'US', null, 96.4);
  add('XTEK', 'World Tech Fund', 'etf', 'US', null, 58.25);
  const popular = instruments.map((x, i) => [i + 1, i === 0 ? 0 : x[1] === 'KOPI' ? 9 : x[3] === 'etf' ? 7 : 1 + (i % 5)] as const);

  // ---- fx ----
  const fx_rates: Cell[][] = [];
  let usd = 16350, sgd = 12520;
  for (let d = Date.UTC(2026, 0, 1); d <= Date.UTC(2026, 11, 31); d += DAY) {
    const wd = new Date(d).getUTCDay();
    if (wd === 0 || wd === 6) continue; // Issue M08: no weekend rates
    usd += int(-55, 58); sgd += int(-38, 40);
    // Issue M09: the USD rate for 15 Jun was first published ten times too small, then corrected.
    if (day(d) === '2026-06-15') fx_rates.push([day(d), 'USD', usd / 10, ts(d + 2 * HOUR)]);
    fx_rates.push([day(d), 'USD', usd, ts(d + (day(d) === '2026-06-15' ? 9 : 2) * HOUR)]);
    fx_rates.push([day(d), 'SGD', sgd, ts(d + 2 * HOUR)]);
  }

  // ---- experiments and campaigns ----
  const experiments: Cell[][] = [
    [1, 'short_signup_form', 'Do more people finish signing up with a shorter form?', '2026-03-02', '2026-04-12'],
    [2, 'deposit_reminder_push', 'Does a reminder push help new users make a first deposit within 7 days?', '2026-08-03', '2026-10-25'],
  ];
  const E1 = [Date.UTC(2026, 2, 2) - 7 * HOUR, Date.UTC(2026, 3, 13) - 7 * HOUR];
  const E2 = [Date.UTC(2026, 7, 3) - 7 * HOUR, Date.UTC(2026, 9, 26) - 7 * HOUR];
  const campaignList: [string, string, string][] = [
    ['new_year_goals', 'first deposit', '2026-01-08'], ['payday_january', 'repeat deposit', '2026-01-28'], ['us_stocks_launch', 'first trade', '2026-02-18'],
    ['ramadan_saver', 'repeat deposit', '2026-03-04'], ['finish_your_kyc', 'KYC completed', '2026-04-15'], ['payday_may', 'repeat deposit', '2026-05-28'],
    ['etf_week', 'first trade', '2026-06-22'], ['deposit_reminder', 'first deposit', '2026-08-03'], ['payday_september', 'repeat deposit', '2026-09-28'], ['year_end_review', 'return to app', '2026-12-10'],
  ];
  const push_campaigns: Cell[][] = campaignList.map(([n, g, d], i) => [i + 1, n, g, d]);
  const push_sends: Cell[][] = [];
  const REMINDER = 8, TWICE = 6; // campaign ids

  // ---- users and everything they do ----
  const users: Cell[][] = [], kyc: Cell[][] = [], deposits: Cell[][] = [], trades: Cell[][] = [], experiment_assignments: Cell[][] = [];
  const cities = [['Jakarta', 34], ['Surabaya', 14], ['Bandung', 13], ['Medan', 9], ['Semarang', 7], ['Makassar', 6], ['Yogyakarta', 6], ['Denpasar', 5], ['Palembang', 4], ['Balikpapan', 2]] as const;
  const channels = [['organic', 30], ['referral', 22], ['paid_social', 27], ['influencer', 13], ['partner', 8]] as const;
  const channelQuality: Record<string, number> = { organic: 1, referral: 1.35, paid_social: 0.72, influencer: 0.6, partner: 1.1 };

  // Later days bring more sign-ups.
  const signups: number[] = [];
  const growth = 2.4; // sign-ups per day at the end of the year compared with the start
  for (let i = 0; i < 3000; i++) {
    const x = (Math.sqrt(1 + (growth * growth - 1) * r()) - 1) / (growth - 1);
    signups.push(moment(YEAR_START + Math.min(364, Math.floor(365 * x)) * DAY));
  }
  signups.sort((a, b) => a - b);

  const rawDeposits: { t: number; loaded: number; row: Cell[] }[] = [];
  const rawTrades: { t: number; row: Cell[] }[] = [];
  const rawKyc: { t: number; row: Cell[] }[] = [];
  const rawPush: { t: number; row: Cell[] }[] = [];
  let ref = 100000;

  signups.forEach((t0, i) => {
    const id = i + 1;
    const isTestAccount = i % 97 === 13;
    const flagged = isTestAccount && i % 194 !== 13; // Issue M03: half of the test accounts are not flagged
    const channel = weighted(channels);
    let city: string = weighted(cities);
    if (chance(0.05)) city = pick([city.toLowerCase(), city.toUpperCase(), city + ' ']); // Issue M07
    users.push([id, isTestAccount ? `qa${id}@kancil.test` : `user${id}@example.com`, city,
      chance(0.06) ? null : channel, chance(0.71) ? 'android' : 'ios', ts(t0), flagged]);

    // Experiment 1: assigned at sign-up. It made no real difference.
    if (t0 >= E1[0] && t0 < E1[1]) experiment_assignments.push([1, id, chance(0.5) ? 'treatment' : 'control', ts(t0)]);

    // KYC: up to three attempts.
    let approvedAt: number | null = null;
    if (isTestAccount || chance(0.86)) {
      let t = t0 + int(3, 60 * 40) * MIN;
      for (let a = 0; a < 3 && t < YEAR_END; a++) {
        const reviewed = t + int(20, 60 * 30) * MIN;
        const ok = isTestAccount || chance(a === 0 ? 0.8 : 0.66);
        if (reviewed > YEAR_END || (!isTestAccount && chance(0.02))) { rawKyc.push({ t, row: [id, 'pending', ts(t), null, null] }); break; }
        rawKyc.push({ t, row: [id, ok ? 'approved' : 'rejected', ts(t), ts(reviewed), ok ? null : pick(['blurry_photo', 'name_mismatch', 'expired_id', 'blurry_photo'])] });
        if (ok) { approvedAt = reviewed; break; }
        if (chance(0.35)) break;
        t = reviewed + int(60, 60 * 24 * 6) * MIN;
      }
    }
    if (approvedAt === null) return;

    // Experiment 2: users are placed in a group when KYC is approved.
    let boost = 1;
    let reminded = false;
    if (approvedAt >= E2[0] && approvedAt < E2[1]) {
      const v = chance(0.5) ? 'treatment' : 'control';
      experiment_assignments.push([2, id, v, ts(approvedAt)]);
      if (i % 61 === 7) experiment_assignments.push([2, id, v === 'control' ? 'treatment' : 'control', ts(approvedAt + int(5, 600) * MIN)]); // Issue M12
      if (v === 'treatment') {
        boost = 1.2; reminded = true;
        const sent = approvedAt + DAY + int(0, 90) * MIN;
        rawPush.push({ t: sent, row: [REMINDER, id, ts(sent), chance(0.41) ? ts(sent + int(1, 600) * MIN) : null, chance(0.031)] });
      }
    }

    // Deposits.
    const depositor = isTestAccount || chance(Math.min(0.95, 0.44 * channelQuality[channel] * boost));
    const dep = (t: number) => {
      if (t > YEAR_END) return;
      const inUsd = chance(0.04);
      const amount = isTestAccount ? 999999999 : inUsd ? int(2, 60) * 10 : weighted([[int(1, 9) * 50000, 6], [int(5, 30) * 100000, 5], [int(4, 40) * 500000, 1]] as const);
      const late = chance(0.03);
      const loaded = t + (late ? int(2 * 24 * 60, 9 * 24 * 60) : int(1, 25)) * MIN; // Issue M05
      const row: Cell[] = [`PAY-${++ref}`, id, amount, isTestAccount || !inUsd ? 'IDR' : 'USD', chance(0.03) ? null : weighted([['bank_transfer', 4], ['e_wallet', 5], ['virtual_account', 3]] as const),
        weighted([['completed', 90], ['failed', 7], ['pending', 3]] as const), ts(t)];
      rawDeposits.push({ t, loaded, row });
      if (chance(0.015)) rawDeposits.push({ t: t + 1, loaded: loaded + int(1, 180) * MIN, row }); // Issue M01
    };
    if (!depositor) return;
    const firstWithin7 = reminded ? 0.85 : 0.8;
    let t = approvedAt + (chance(firstWithin7) ? int(30, 6 * 24 * 60) : int(8 * 24 * 60, 40 * 24 * 60)) * MIN;
    const active = isTestAccount ? 2 : weighted([[1, 5], [int(2, 4), 5], [int(5, 14), 2]] as const);
    const first = t;
    for (let k = 0; k < active; k++) { dep(t); t = moment(Math.floor((t + 7 * HOUR) / DAY) * DAY - 7 * HOUR + int(4, 45) * DAY); }

    // Trades, always after the first deposit.
    if (chance(0.76)) {
      let tt = first + int(10, 60 * 24 * 5) * MIN;
      const n = isTestAccount ? 1 : weighted([[int(1, 3), 6], [int(4, 10), 4], [int(11, 30), 1]] as const);
      for (let k = 0; k < n && tt <= YEAR_END; k++) {
        const inst = weighted(popular);
        const usInst = instruments[inst - 1][5] === 'USD';
        const drift = 1 + int(-18, 26) / 100;
        const price = usInst ? Math.round(basePrice[inst] * drift * 100) / 100 : Math.max(50, Math.round(basePrice[inst] * drift / 5) * 5);
        const qty = usInst ? int(1, 12) : int(1, 40) * 100;
        const valueIdr = price * qty * (usInst ? 16500 : 1);
        rawTrades.push({ t: tt, row: [id, inst, chance(k === 0 ? 0.02 : 0.36) ? 'sell' : 'buy', qty, price,
          chance(0.02) ? null : Math.max(1000, Math.round(valueIdr * 0.0015)), ts(tt + 7 * HOUR)] }); // Issue M06: Jakarta time
        tt += int(60, 60 * 24 * 24) * MIN;
      }
    }
  });

  // Other campaigns go to a random part of the users who already exist.
  campaignList.forEach(([, , d], idx) => {
    const cid = idx + 1;
    if (cid === REMINDER) return;
    const at = Date.parse(d + 'T03:00:00Z');
    signups.forEach((t0, i) => {
      if (t0 >= at || !chance(0.55)) return;
      const sent = at + int(0, 50) * MIN;
      const row = (s: number): Cell[] => [cid, i + 1, ts(s), chance(0.18) ? ts(s + int(1, 1400) * MIN) : null, chance(0.012)];
      rawPush.push({ t: sent, row: row(sent) });
      if (cid === TWICE && chance(0.12)) rawPush.push({ t: sent + 2 * HOUR, row: row(sent + 2 * HOUR) }); // Issue M11
    });
  });

  const byTime = (a: { t: number }, b: { t: number }) => a.t - b.t;
  rawKyc.sort(byTime).forEach((x, i) => kyc.push([i + 1, ...x.row]));
  rawDeposits.sort(byTime).forEach((x, i) => deposits.push([i + 1, ...x.row, ts(x.loaded)]));
  rawTrades.sort(byTime).forEach((x, i) => trades.push([i + 1, ...x.row]));
  rawPush.sort(byTime).forEach((x, i) => push_sends.push([i + 1, ...x.row]));

  return { users, kyc, deposits, trades, instruments, fx_rates, push_campaigns, push_sends, experiments, experiment_assignments };
}

export function toCsv(table: string, rows: Cell[][]): string {
  const cols = TABLES.find((t) => t.name === table)!.columns.map((c) => c.name);
  const cell = (v: Cell) => v === null ? '' : /[",\n]/.test(String(v)) || (typeof v === 'string' && v !== v.trim()) ? `"${String(v).replaceAll('"', '""')}"` : String(v);
  return [cols.join(','), ...rows.map((row) => row.map(cell).join(','))].join('\n') + '\n';
}
