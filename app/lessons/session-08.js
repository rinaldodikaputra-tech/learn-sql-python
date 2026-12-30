// Session 8. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Formatting inside text: **bold**, [[code]], a blank line starts a new paragraph, "- " starts a list item.
lesson({
  id: 8,
  title: 'Dates and Jakarta time',
  case: 'Rp600,000 apart',
  goal: 'group by day and month, and put every event on the right day in Jakarta.',

  story: {
    from: 'Sari', role: 'Finance',
    text: 'For 5 November, our report shows Rp16,000,000 in deposits. The bank says Rp16,600,000 for the same day. The bank uses Jakarta time. Who is right?',
    thanks: 'It matches the bank to the rupiah. I will write "Jakarta time" at the top of the report, so nobody has to ask again.',
  },

  learn: [
    { type: 'text', md: `Most databases store times in **UTC**, one shared clock for the whole world. Jakarta is **7 hours ahead** of it.

So a deposit made at 01:29 on 5 November in Jakarta is stored as 18:29 on **4 November**. Count days without converting, and it lands on the wrong day.` },
    { type: 'terms', items: [
      ['DATE', 'A day, such as 2026-11-05.'],
      ['TIMESTAMP', 'A day and a time, such as 2026-11-05 01:29:26.'],
      ['UTC', 'The shared world clock. Jakarta time is UTC + 7 hours, all year.'],
    ] },
    { type: 'visual', spec: { kind: 'filter', title: 'Which day does this deposit belong to?', table: 'deposits',
      rowsSql: "SELECT deposit_id, strftime(created_at, '%-d Nov %H:%M') AS utc, strftime(created_at + INTERVAL 7 HOUR, '%-d Nov %H:%M') AS jakarta FROM deposits WHERE deposit_id IN (1926, 1928, 1930, 1933, 1940, 1941) ORDER BY deposit_id",
      conditions: [{ label: '5 Nov in UTC', sql: "utc LIKE '5 Nov%'" }, { label: '5 Nov in Jakarta', sql: "jakarta LIKE '5 Nov%'" }],
      keepSql: "jakarta LIKE '5 Nov%'", keepLabel: "in the bank's total?" } },
    { type: 'example', title: 'Deposits per day in Jakarta', lang: 'sql',
      code: `SELECT CAST(created_at + INTERVAL 7 HOUR AS DATE) AS day,
  COUNT(*) AS deposits
FROM deposits
GROUP BY day
ORDER BY day
LIMIT 31`,
      steps: [
        ['created_at + INTERVAL 7 HOUR', 'Move the clock from UTC to Jakarta. Do this first.'],
        ['CAST(… AS DATE)', 'Cut off the time and keep the day. CAST changes one type of value into another.'],
        ['GROUP BY day', 'One row for each Jakarta day.'],
      ] },
    { type: 'text', md: `**Months and hours**

- [[DATE_TRUNC('month', signed_up_at)]] turns every time in a month into the first day of that month. ("Trunc" is short for "truncate": to cut short.)
- [[EXTRACT(HOUR FROM signed_up_at)]] takes out one part: a number from 0 to 23.

**Choosing a period**

For timestamps, use "from the start, until just before the next start":

CODE
WHERE created_at >= '2026-06-01'
  AND created_at < '2026-07-01'

Do not write [[BETWEEN '2026-06-01' AND '2026-06-30']]. A day without a time means midnight, so it stops at the very start of 30 June and loses that whole day.` },
    { type: 'whatif', title: 'you forget to add 7 hours?',
      ask: 'Move the slider from 7 to 0 and watch 5 November. Deposits move between days, but how does the total for the week change?',
      template: "SELECT CAST(created_at + INTERVAL {{h}} HOUR AS DATE) AS day,\n  COUNT(*) AS deposits\nFROM deposits\nWHERE CAST(created_at + INTERVAL {{h}} HOUR AS DATE)\n  BETWEEN '2026-11-02' AND '2026-11-08'\nGROUP BY day\nORDER BY day",
      controls: [{ name: 'h', label: 'Hours to add', type: 'range', min: 0, max: 7, step: 1, value: 7, unit: 'number' }] },
    { type: 'work', md: `Before you use any time column, ask: **in which timezone is it stored?** In our data, almost everything is in UTC, but [[trades.traded_at]] is already in Jakarta time. Adding 7 hours to it would be a mistake too. The column notes under "Look up a table" tell you.` },
    { type: 'bigquery', md: `This is where BigQuery differs most. The idea is the same, but the words change:

- Jakarta day: [[DATE(created_at, 'Asia/Jakarta')]]. BigQuery converts and cuts in one step.
- Start of the month: [[DATE_TRUNC(DATE(created_at, 'Asia/Jakarta'), MONTH)]]. The value comes first, and MONTH has no quotes.
- Jakarta hour: [[EXTRACT(HOUR FROM created_at AT TIME ZONE 'Asia/Jakarta')]].
- [[CAST(x AS DATE)]] and [[INTERVAL 7 HOUR]] exist in both.` },
  ],

  practice: [
    { id: 's8-e1', skill: 'dates', level: 'guided', title: 'All of March',
      prompt: 'Show [[deposit_id]] and [[created_at]] for deposits made in **March 2026**. Use the stored UTC time for now.',
      starter: "SELECT deposit_id, created_at\nFROM deposits\nWHERE created_at >= '2026-03-01'\n  AND created_at ____ '____'",
      solution: "SELECT deposit_id, created_at\nFROM deposits\nWHERE created_at >= '2026-03-01'\n  AND created_at < '2026-04-01'",
      hints: ['The period ends just before the next month starts.', 'Use "less than" with the first day of April.', "CODE\n  AND created_at < '2026-…-01'"],
      why: 'This pattern never loses the last day, and you do not need to know how many days the month has.',
      wrong: [{ code: "SELECT deposit_id, created_at FROM deposits WHERE created_at BETWEEN '2026-03-01' AND '2026-03-31'", note: 'loses 31 March' }, { code: "SELECT deposit_id, created_at FROM deposits WHERE created_at >= '2026-03-01'", note: 'no end' }],
      similar: { prompt: 'Show [[deposit_id]] and [[created_at]] for deposits made in **June 2026** (UTC).', starter: '', solution: "SELECT deposit_id, created_at FROM deposits WHERE created_at >= '2026-06-01' AND created_at < '2026-07-01'", why: "BETWEEN '2026-06-01' AND '2026-06-30' would lose 10 deposits made on 30 June.", wrong: [{ code: "SELECT deposit_id, created_at FROM deposits WHERE created_at BETWEEN '2026-06-01' AND '2026-06-30'", note: 'loses 30 June' }] } },

    { id: 's8-e2', skill: 'dates', level: 'guided', title: 'Move the clock',
      prompt: 'For the deposits of **user 11**, show [[deposit_id]], [[created_at]] and a column called [[jakarta_time]] with the same moment in Jakarta.',
      starter: 'SELECT deposit_id, created_at,\n  created_at ____ AS jakarta_time\nFROM deposits\nWHERE user_id = 11',
      solution: 'SELECT deposit_id, created_at,\n  created_at + INTERVAL 7 HOUR AS jakarta_time\nFROM deposits\nWHERE user_id = 11',
      checkNames: true,
      hints: ['Is Jakarta ahead of UTC, or behind it?', 'Add 7 hours. An amount of time is written with the word INTERVAL.', 'CODE\n  created_at + INTERVAL … HOUR AS jakarta_time'],
      why: 'Jakarta is ahead, so you add. It has no summer time, so 7 hours is right all year.',
      wrong: [{ code: 'SELECT deposit_id, created_at, created_at - INTERVAL 7 HOUR AS jakarta_time FROM deposits WHERE user_id = 11', note: 'wrong direction' }, { code: 'SELECT deposit_id, created_at, created_at AS jakarta_time FROM deposits WHERE user_id = 11', note: 'not converted' }],
      similar: { prompt: 'Trades are stored in Jakarta time. For the trades of **user 15**, show [[trade_id]] and a column called [[utc_time]] with the same moment in UTC.', starter: '', checkNames: true, solution: 'SELECT trade_id, traded_at - INTERVAL 7 HOUR AS utc_time FROM trades WHERE user_id = 15', why: 'Going the other way, you take 7 hours off.', wrong: [{ code: 'SELECT trade_id, traded_at + INTERVAL 7 HOUR AS utc_time FROM trades WHERE user_id = 15', note: 'wrong direction' }] } },

    { id: 's8-e3', skill: 'dates', level: 'fix', title: 'Deposits on the wrong day',
      says: { from: 'Tito', text: 'Three came in and one went out. That is why two wrong days can look so normal.' },
      prompt: `This should list the deposits of **5 November in Jakarta**. It returns 11 rows, but the bank has 13.

Fix it. Keep showing the original [[created_at]].`,
      starter: "SELECT deposit_id, created_at\nFROM deposits\nWHERE CAST(created_at AS DATE) = '2026-11-05'",
      solution: "SELECT deposit_id, created_at\nFROM deposits\nWHERE CAST(created_at + INTERVAL 7 HOUR AS DATE) = '2026-11-05'",
      hints: ['In which timezone is created_at? On which day would someone in Jakarta see 18:29 UTC?', 'Convert to Jakarta time first. Only then cut off the time.', 'CODE\nWHERE CAST(created_at + … AS DATE) = …'],
      why: 'Three deposits from the early morning came in, and one from after midnight went out. Two wrong days can still look like a normal number.',
      wrong: [{ code: "SELECT deposit_id, created_at FROM deposits WHERE CAST(created_at AS DATE) + INTERVAL 7 HOUR = '2026-11-05'", note: 'converted after the time was cut off' }, { code: "SELECT deposit_id, created_at FROM deposits WHERE CAST(created_at - INTERVAL 7 HOUR AS DATE) = '2026-11-05'", note: 'wrong direction' }],
      similar: { prompt: 'This should list identity checks submitted on **1 July 2026 in Jakarta**. Fix it.', starter: "SELECT kyc_id, submitted_at\nFROM kyc\nWHERE CAST(submitted_at AS DATE) = '2026-07-01'", solution: "SELECT kyc_id, submitted_at FROM kyc WHERE CAST(submitted_at + INTERVAL 7 HOUR AS DATE) = '2026-07-01'", why: 'Convert first, then cut.', wrong: [{ code: "SELECT kyc_id, submitted_at FROM kyc WHERE CAST(submitted_at - INTERVAL 7 HOUR AS DATE) = '2026-07-01'", note: 'wrong direction' }] } },

    { id: 's8-e4', skill: 'dates', level: 'supported', title: 'A week, day by day',
      prompt: `For **1 to 7 June 2026 in Jakarta time**, show each [[day]] and its number of [[deposits]], whatever their status. Sort by day.`,
      starter: '',
      solution: "SELECT CAST(created_at + INTERVAL 7 HOUR AS DATE) AS day,\n  COUNT(*) AS deposits\nFROM deposits\nWHERE CAST(created_at + INTERVAL 7 HOUR AS DATE) BETWEEN '2026-06-01' AND '2026-06-07'\nGROUP BY day\nORDER BY day",
      ordered: true,
      hints: ['You need the Jakarta day in two places: to show it, and to filter on it.', 'Once a value is a DATE without a time, BETWEEN is safe.', "CODE\nWHERE CAST(created_at + INTERVAL 7 HOUR AS DATE)\n  BETWEEN '…' AND '…'\nGROUP BY day"],
      why: 'After CAST there is no time left, so BETWEEN includes all of the last day.',
      wrong: [{ code: "SELECT CAST(created_at AS DATE) AS day, COUNT(*) AS deposits FROM deposits WHERE CAST(created_at AS DATE) BETWEEN '2026-06-01' AND '2026-06-07' GROUP BY day ORDER BY day", note: 'UTC days' }],
      similar: { prompt: 'For **1 to 7 June 2026**, show each [[day]] and its number of [[trades]], sorted by day. Check the timezone of [[traded_at]] first.', starter: '', ordered: true, solution: "SELECT CAST(traded_at AS DATE) AS day, COUNT(*) AS trades FROM trades WHERE CAST(traded_at AS DATE) BETWEEN '2026-06-01' AND '2026-06-07' GROUP BY day ORDER BY day", why: 'Trades are already in Jakarta time, so there is nothing to add.', wrong: [{ code: "SELECT CAST(traded_at + INTERVAL 7 HOUR AS DATE) AS day, COUNT(*) AS trades FROM trades WHERE CAST(traded_at + INTERVAL 7 HOUR AS DATE) BETWEEN '2026-06-01' AND '2026-06-07' GROUP BY day ORDER BY day", note: 'converted twice' }] } },

    { id: 's8-e5', skill: 'dates', level: 'supported', title: 'Sign-ups per month',
      prompt: 'Show each [[month]] (as its first day) and the number of new [[users]], in **Jakarta time**. Sort by month.',
      starter: '',
      solution: "SELECT DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS month,\n  COUNT(*) AS users\nFROM users\nGROUP BY month\nORDER BY month",
      ordered: true,
      hints: ['One function turns any time into the first day of its month.', "Use DATE_TRUNC with 'month'. Convert to Jakarta time inside the brackets.", "CODE\nSELECT DATE_TRUNC('month', signed_up_at + …) AS month"],
      why: 'December has 365 new users in Jakarta time, but 364 in UTC. The difference is small, and it is exactly the kind of gap that makes two reports disagree.',
      wrong: [{ code: "SELECT DATE_TRUNC('month', signed_up_at) AS month, COUNT(*) AS users FROM users GROUP BY month ORDER BY month", note: 'UTC months' }],
      similar: { prompt: 'Show each [[month]] and the number of [[trades]], sorted by month. Trades are stored in Jakarta time.', starter: '', ordered: true, solution: "SELECT DATE_TRUNC('month', traded_at) AS month, COUNT(*) AS trades FROM trades GROUP BY month ORDER BY month", why: 'Know the timezone of each column before you convert.', wrong: [{ code: "SELECT DATE_TRUNC('month', traded_at + INTERVAL 7 HOUR) AS month, COUNT(*) AS trades FROM trades GROUP BY month ORDER BY month", note: 'converted twice' }] } },

    { id: 's8-e6', skill: 'dates', level: 'independent', title: 'When do people sign up?',
      prompt: `Maya wants to know the best time to send messages. Show the **3 hours of the day** with the most sign-ups, in Jakarta time: [[hour]] and [[users]], the busiest first.`,
      starter: '',
      solution: 'SELECT EXTRACT(HOUR FROM signed_up_at + INTERVAL 7 HOUR) AS hour,\n  COUNT(*) AS users\nFROM users\nGROUP BY hour\nORDER BY users DESC\nLIMIT 3',
      ordered: true,
      hints: ['You need one part of the time: the hour.', 'Use EXTRACT, and convert to Jakarta time inside it. Then group, sort and limit.', 'CODE\nSELECT EXTRACT(HOUR FROM signed_up_at + …) AS hour, COUNT(*) AS users'],
      why: 'The evening is busiest: 21:00, 19:00 and 20:00. Without converting, you would have said 14:00, 12:00 and 13:00, and Maya would have sent messages in the middle of the workday.',
      wrong: [{ code: 'SELECT EXTRACT(HOUR FROM signed_up_at) AS hour, COUNT(*) AS users FROM users GROUP BY hour ORDER BY users DESC LIMIT 3', note: 'UTC hours' }],
      similar: { prompt: 'Show the **3 hours of the day** with the most **trades**, busiest first: [[hour]] and [[trades]].', starter: '', ordered: true, solution: 'SELECT EXTRACT(HOUR FROM traded_at) AS hour, COUNT(*) AS trades FROM trades GROUP BY hour ORDER BY trades DESC LIMIT 3', why: 'traded_at is already in Jakarta time.', wrong: [{ code: 'SELECT EXTRACT(HOUR FROM traded_at + INTERVAL 7 HOUR) AS hour, COUNT(*) AS trades FROM trades GROUP BY hour ORDER BY trades DESC LIMIT 3', note: 'converted twice' }] } },
  ],

  apply: {
    exercise: { id: 's8-a1', skill: 'dates', level: 'independent', title: "The report that matches the bank",
      says: { from: 'Sari', text: 'Rp16,600,000 on 5 November, the same as the bank. At last.' },
      prompt: `Build Sari's daily report for **2 to 8 November 2026 in Jakarta time**: [[day]], [[deposits]] and [[total_idr]], sorted by day.

Include only **completed rupiah** deposits, without the 999,999,999 test deposits.`,
      starter: '',
      solution: "SELECT CAST(created_at + INTERVAL 7 HOUR AS DATE) AS day,\n  COUNT(*) AS deposits,\n  SUM(amount) AS total_idr\nFROM deposits\nWHERE status = 'completed'\n  AND currency = 'IDR'\n  AND amount <> 999999999\n  AND CAST(created_at + INTERVAL 7 HOUR AS DATE) BETWEEN '2026-11-02' AND '2026-11-08'\nGROUP BY day\nORDER BY day",
      ordered: true,
      hints: ['Take the query from exercise 4. Change the dates, and add the total.', 'Then add the three filters you know: status, currency and test amount.', "CODE\nWHERE status = '…'\n  AND currency = '…'\n  AND amount <> …\n  AND CAST(…) BETWEEN '…' AND '…'"],
      why: '5 November now shows Rp16,600,000, exactly what the bank says. Our report used UTC days.',
      wrong: [{ code: "SELECT CAST(created_at AS DATE) AS day, COUNT(*) AS deposits, SUM(amount) AS total_idr FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 AND CAST(created_at AS DATE) BETWEEN '2026-11-02' AND '2026-11-08' GROUP BY day ORDER BY day", note: 'UTC days' }, { code: "SELECT CAST(created_at + INTERVAL 7 HOUR AS DATE) AS day, COUNT(*) AS deposits, SUM(amount) AS total_idr FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND CAST(created_at + INTERVAL 7 HOUR AS DATE) BETWEEN '2026-11-02' AND '2026-11-08' GROUP BY day ORDER BY day", note: 'test deposits included' }],
      similar: { prompt: 'Make the same report for **5 to 11 October 2026**.', starter: '', ordered: true, solution: "SELECT CAST(created_at + INTERVAL 7 HOUR AS DATE) AS day, COUNT(*) AS deposits, SUM(amount) AS total_idr FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 AND CAST(created_at + INTERVAL 7 HOUR AS DATE) BETWEEN '2026-10-05' AND '2026-10-11' GROUP BY day ORDER BY day", why: 'A good query needs only new dates.', wrong: [{ code: "SELECT CAST(created_at AS DATE) AS day, COUNT(*) AS deposits, SUM(amount) AS total_idr FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 AND CAST(created_at AS DATE) BETWEEN '2026-10-05' AND '2026-10-11' GROUP BY day ORDER BY day", note: 'UTC days' }] } },
    explain: {
      prompt: `Answer Sari in 2 or 3 sentences: why did our report show less than the bank for 5 November? Use the words UTC and Jakarta.`,
      model: `Our report counted days in UTC, and the bank counts days in Jakarta time, which is 7 hours ahead. A deposit made early on 5 November in Jakarta was still 4 November in UTC, so it went to the wrong day in our report. After converting to Jakarta time first, both show Rp16,600,000.` },
  },

  recall: [
    { id: 's8-r1', skill: 'dates', q: 'It is 20:00 UTC on 9 May. What day is it in Jakarta?', options: ['9 May', '10 May', '8 May'], answer: 1, why: '20:00 plus 7 hours is 03:00 on the next day.' },
    { id: 's8-r2', skill: 'dates', q: 'Which filter gets all of June from a timestamp column?', options: ["[[t BETWEEN '2026-06-01' AND '2026-06-30']]", "[[t >= '2026-06-01' AND t < '2026-07-01']]", "[[t > '2026-06-01' AND t < '2026-06-30']]"], answer: 1, why: 'A date without a time means midnight, so BETWEEN loses almost all of 30 June.' },
    { id: 's8-r3', skill: 'dates', q: 'What do you do first: add 7 hours, or cut off the time?', options: ['Add 7 hours', 'Cut off the time', 'It makes no difference'], answer: 0, why: 'After cutting, the hours are gone and you cannot tell which day is right.' },
    { id: 's8-r4', skill: 'dates', q: "What does [[DATE_TRUNC('month', …)]] give for 17 August 2026?", options: ['8', '2026-08-01', '2026-08-31'], answer: 1, why: 'It cuts every date back to the first day of its month.' },
    { id: 's8-r5', skill: 'dates', q: 'Which column in our data is already in Jakarta time?', options: ['[[deposits.created_at]]', '[[trades.traded_at]]', '[[users.signed_up_at]]'], answer: 1, why: 'Adding 7 hours to traded_at would convert it twice.' },
    { id: 's8-r6', skill: 'dates', q: 'How do you get the Jakarta day in BigQuery?', options: ["[[DATE(created_at, 'Asia/Jakarta')]]", "[[JAKARTA(created_at)]]", "[[DATE(created_at) + 7]]"], answer: 0, why: 'BigQuery converts and cuts in one step when you name the timezone.' },
  ],

  facts: [
    { sql: "SELECT sum(amount) FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND CAST(created_at AS DATE) = '2026-11-05'", is: 16000000 },
    { sql: "SELECT sum(amount) FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND CAST(created_at + INTERVAL 7 HOUR AS DATE) = '2026-11-05'", is: 16600000 },
    { sql: "SELECT count(*) FROM deposits WHERE CAST(created_at AS DATE) = '2026-11-05'", is: 11 },
    { sql: "SELECT count(*) FROM deposits WHERE CAST(created_at + INTERVAL 7 HOUR AS DATE) = '2026-11-05'", is: 13 },
    { sql: "SELECT count(*) FROM deposits WHERE CAST(created_at + INTERVAL 7 HOUR AS DATE) = '2026-11-05' AND CAST(created_at AS DATE) = '2026-11-04'", is: 3 },
    { sql: 'SELECT CAST(created_at AS VARCHAR) FROM deposits WHERE deposit_id = 1928', is: '2026-11-04 18:29:26' },
    { sql: "SELECT (SELECT count(*) FROM deposits WHERE created_at >= '2026-06-01' AND created_at < '2026-07-01') - (SELECT count(*) FROM deposits WHERE created_at BETWEEN '2026-06-01' AND '2026-06-30')", is: 10 },
    { sql: "SELECT count(*) FROM users WHERE signed_up_at + INTERVAL 7 HOUR >= '2026-12-01'", is: 365 },
    { sql: "SELECT count(*) FROM users WHERE signed_up_at >= '2026-12-01'", is: 364 },
    { sql: "SELECT string_agg(h, ',') FROM (SELECT extract(hour FROM signed_up_at + INTERVAL 7 HOUR) AS h, count(*) AS n FROM users GROUP BY 1 ORDER BY 2 DESC LIMIT 3)", is: '21,19,20' },
  ],

  cheats: [
    { title: 'Jakarta day', code: 'CAST(created_at + INTERVAL 7 HOUR AS DATE)', note: "BigQuery: DATE(created_at, 'Asia/Jakarta'). Trades are already in Jakarta time." },
    { title: 'One whole month', code: "WHERE created_at >= '2026-06-01'\n  AND created_at < '2026-07-01'", note: 'Safer than BETWEEN for timestamps.' },
    { title: 'Month and hour', code: "DATE_TRUNC('month', t)\nEXTRACT(HOUR FROM t)", note: 'BigQuery: DATE_TRUNC(d, MONTH).' },
  ],
});
