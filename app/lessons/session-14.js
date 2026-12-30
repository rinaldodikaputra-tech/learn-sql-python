// Session 14. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Formatting inside text: **bold**, [[code]], a blank line starts a new paragraph, "- " starts a list item.
lesson({
  id: 14,
  title: 'Running totals and changes',
  case: 'The line that only goes up',
  goal: 'show how a number grows, compare each month with the one before, and smooth out noise.',

  story: {
    from: 'Sari', role: 'Finance',
    text: 'The board wants to see the year month by month: what came in, the total so far, and the change from the month before. In a spreadsheet I would drag a formula down. Can SQL do that?',
    thanks: 'The board now sees both columns, the total and the change. The discussion got better in five minutes.',
  },

  learn: [
    { type: 'text', md: `Today's concept: a window function can look at **other rows in order**. That gives you three classic calculations:

- a **running total**: everything up to this row
- the **change** from the row before
- a **moving average**: the average of the last few rows` },
    { type: 'example', title: 'New users: this month, and so far', lang: 'sql',
      code: `WITH monthly AS (
  SELECT DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS month,
    COUNT(*) AS users
  FROM users
  GROUP BY month
)
SELECT month, users,
  SUM(users) OVER (ORDER BY month) AS users_so_far,
  LAG(users) OVER (ORDER BY month) AS month_before
FROM monthly
ORDER BY month`,
      steps: [
        ['WITH monthly AS', 'First make one row for each month. You know this step from session 8.'],
        ['SUM(users) OVER (ORDER BY month)', 'Add up all months from the start to this one. That is a running total.'],
        ['LAG(users) OVER (ORDER BY month)', 'Take the value from one row back. To "lag" means to be behind.'],
      ] },
    { type: 'visual', spec: { kind: 'window', title: 'A running total starts again for each method', table: 'a table with deposits per month and method',
      rowsSql: "SELECT strftime(created_at, '%Y-%m') AS month, method, COUNT(*) AS deposits FROM deposits WHERE method IN ('e_wallet', 'bank_transfer') AND created_at < '2026-05-01' GROUP BY ALL",
      partition: 'method', order: 'month', label: 'so far', sql: 'SUM(deposits) OVER (PARTITION BY method ORDER BY month)', uses: 'so-far' } },
    { type: 'visual', spec: { kind: 'window', title: 'LAG looks one row back', table: 'a table with new users per month',
      rowsSql: "SELECT strftime(signed_up_at + INTERVAL 7 HOUR, '%Y-%m') AS month, COUNT(*) AS users FROM users WHERE signed_up_at < '2026-05-31' GROUP BY ALL",
      order: 'month', label: 'month before', sql: 'LAG(users) OVER (ORDER BY month)', uses: 'previous' } },
    { type: 'text', md: `**The change**

Take the value from before away from the value now:

CODE
users - LAG(users) OVER (ORDER BY month) AS change

The first row has nothing before it, so its change is NULL. That is correct: we do not know it.

**The moving average**

Daily numbers jump up and down. The average of the last 7 days is calmer. You say exactly which rows to use:

CODE
AVG(deposits) OVER (
  ORDER BY day
  ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
)

"6 preceding and current row" means the six rows before, plus this one: seven in total.` },
    { type: 'whatif', title: 'you average over more days?',
      ask: 'Compare the column "deposits" with "average". At how many days does the trend become easy to see? What do you lose?',
      template: "WITH daily AS (\n  SELECT CAST(created_at + INTERVAL 7 HOUR AS DATE) AS day,\n    COUNT(*) AS deposits\n  FROM deposits\n  WHERE created_at >= '2026-10-01'\n    AND created_at < '2026-12-01'\n  GROUP BY day\n)\nSELECT day, deposits,\n  ROUND(AVG(deposits) OVER (\n    ORDER BY day\n    ROWS BETWEEN {{n}} PRECEDING AND CURRENT ROW\n  ), 1) AS average\nFROM daily\nORDER BY day",
      controls: [{ name: 'n', label: 'Days before today to include', type: 'range', min: 0, max: 13, step: 1, value: 6, unit: 'number' }] },
    { type: 'work', md: `A running total almost always goes up, so it makes every year look good. Show the monthly change next to it. And before you explain a drop, check whether the month is complete.` },
    { type: 'bigquery', md: `[[SUM … OVER]], [[LAG]] and [[ROWS BETWEEN]] work the same way in BigQuery. Only the month step is different: [[DATE_TRUNC(DATE(signed_up_at, 'Asia/Jakarta'), MONTH)]], as you saw in session 8.` },
  ],

  practice: [
    { id: 's14-e1', skill: 'window', level: 'guided', title: 'Trades so far',
      prompt: 'Show each [[month]], the number of [[trades]], and [[trades_so_far]]: all trades from January up to that month. Sort by month.',
      starter: "WITH monthly AS (\n  SELECT DATE_TRUNC('month', traded_at) AS month,\n    COUNT(*) AS trades\n  FROM trades\n  GROUP BY month\n)\nSELECT month, trades,\n  SUM(____) OVER (ORDER BY ____) AS trades_so_far\nFROM monthly\nORDER BY month",
      solution: "WITH monthly AS (\n  SELECT DATE_TRUNC('month', traded_at) AS month,\n    COUNT(*) AS trades\n  FROM trades\n  GROUP BY month\n)\nSELECT month, trades,\n  SUM(trades) OVER (ORDER BY month) AS trades_so_far\nFROM monthly\nORDER BY month",
      ordered: true,
      hints: ['What do you add up, and in which order?', 'Add up the monthly trades, from the earliest month to this one.', 'CODE\n  SUM(trades) OVER (ORDER BY …) AS trades_so_far'],
      why: 'December ends at 3,208, the number of all trades. The last running total must equal the grand total. That is a free check.',
      wrong: [{ code: "WITH monthly AS (SELECT DATE_TRUNC('month', traded_at) AS month, COUNT(*) AS trades FROM trades GROUP BY month) SELECT month, trades, SUM(trades) OVER () AS trades_so_far FROM monthly ORDER BY month", note: 'no order, so every row shows the grand total' }],
      similar: { prompt: 'Do the same for sign-ups in Jakarta time: [[month]], [[users]] and [[users_so_far]], sorted by month.', starter: '', ordered: true, solution: "WITH monthly AS (SELECT DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS month, COUNT(*) AS users FROM users GROUP BY month) SELECT month, users, SUM(users) OVER (ORDER BY month) AS users_so_far FROM monthly ORDER BY month", why: 'One step for the months, one window for the total so far.', wrong: [{ code: "SELECT DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS month, COUNT(*) AS users, COUNT(*) AS users_so_far FROM users GROUP BY month ORDER BY month", note: 'the month, not the total so far' }] } },

    { id: 's14-e2', skill: 'window', level: 'guided', title: 'Compared with last month',
      prompt: 'Show each [[month]], the number of [[trades]], and [[change]]: this month minus the month before. Sort by month.',
      starter: "WITH monthly AS (\n  SELECT DATE_TRUNC('month', traded_at) AS month,\n    COUNT(*) AS trades\n  FROM trades\n  GROUP BY month\n)\nSELECT month, trades,\n  trades - ____ OVER (ORDER BY month) AS change\nFROM monthly\nORDER BY month",
      solution: "WITH monthly AS (\n  SELECT DATE_TRUNC('month', traded_at) AS month,\n    COUNT(*) AS trades\n  FROM trades\n  GROUP BY month\n)\nSELECT month, trades,\n  trades - LAG(trades) OVER (ORDER BY month) AS change\nFROM monthly\nORDER BY month",
      ordered: true,
      hints: ['You need the value from one row back.', 'The function is LAG, with the name of the column in brackets.', 'CODE\n  trades - LAG(…) OVER (ORDER BY month) AS change'],
      why: 'January has no change, because there is nothing before it. Do not replace that NULL with 0. Zero would mean "nothing changed".',
      wrong: [{ code: "WITH monthly AS (SELECT DATE_TRUNC('month', traded_at) AS month, COUNT(*) AS trades FROM trades GROUP BY month) SELECT month, trades, LAG(trades) OVER (ORDER BY month) - trades AS change FROM monthly ORDER BY month", note: 'the wrong way round' }],
      similar: { prompt: 'Do the same for sign-ups in Jakarta time: [[month]], [[users]] and [[change]], sorted by month.', starter: '', ordered: true, solution: "WITH monthly AS (SELECT DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS month, COUNT(*) AS users FROM users GROUP BY month) SELECT month, users, users - LAG(users) OVER (ORDER BY month) AS change FROM monthly ORDER BY month", why: 'Now minus before: a positive number means growth.', wrong: [{ code: "WITH monthly AS (SELECT DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS month, COUNT(*) AS users FROM users GROUP BY month) SELECT month, users, LAG(users) OVER (ORDER BY month) AS change FROM monthly ORDER BY month", note: 'the old value, not the change' }] } },

    { id: 's14-e3', skill: 'window', level: 'supported', title: 'Growth in percent',
      prompt: `Show each [[month]], the number of new [[users]] (Jakarta time), and [[growth_pct]]: the change from the month before **as a percentage of the month before**, rounded to 1 decimal. Sort by month.`,
      starter: "WITH monthly AS (\n  SELECT DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS month,\n    COUNT(*) AS users\n  FROM users\n  GROUP BY month\n),\nwith_before AS (\n  SELECT month, users,\n    LAG(users) OVER (ORDER BY month) AS before\n  FROM monthly\n)\n",
      solution: "WITH monthly AS (\n  SELECT DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS month,\n    COUNT(*) AS users\n  FROM users\n  GROUP BY month\n),\nwith_before AS (\n  SELECT month, users,\n    LAG(users) OVER (ORDER BY month) AS before\n  FROM monthly\n)\nSELECT month, users,\n  ROUND(100.0 * (users - before) / before, 1) AS growth_pct\nFROM with_before\nORDER BY month",
      ordered: true,
      hints: ['Both numbers are ready in the step with_before. You only need the main query.', 'Growth is the change divided by the old value, times 100.', 'CODE\nSELECT month, users,\n  ROUND(100.0 * (users - …) / …, 1) AS growth_pct\nFROM with_before\nORDER BY month'],
      why: 'Always divide by the old value. From 246 in July to 312 in August is 66 more, which is 26.8% growth.',
      wrong: [{ code: "WITH monthly AS (SELECT DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS month, COUNT(*) AS users FROM users GROUP BY month), with_before AS (SELECT month, users, LAG(users) OVER (ORDER BY month) AS before FROM monthly) SELECT month, users, ROUND(100.0 * (users - before) / users, 1) AS growth_pct FROM with_before ORDER BY month", note: 'divided by the new value' }],
      similar: { prompt: 'Do the same for trades: [[month]], [[trades]] and [[growth_pct]] (1 decimal), sorted by month.', starter: '', ordered: true, solution: "WITH monthly AS (SELECT DATE_TRUNC('month', traded_at) AS month, COUNT(*) AS trades FROM trades GROUP BY month), with_before AS (SELECT month, trades, LAG(trades) OVER (ORDER BY month) AS before FROM monthly) SELECT month, trades, ROUND(100.0 * (trades - before) / before, 1) AS growth_pct FROM with_before ORDER BY month", why: 'A second step for the old value keeps the formula short.', wrong: [{ code: "WITH monthly AS (SELECT DATE_TRUNC('month', traded_at) AS month, COUNT(*) AS trades FROM trades GROUP BY month), with_before AS (SELECT month, trades, LAG(trades) OVER (ORDER BY month) AS before FROM monthly) SELECT month, trades, trades - before AS growth_pct FROM with_before ORDER BY month", note: 'the change, not the percentage' }] } },

    { id: 's14-e4', skill: 'window', level: 'supported', title: 'Smooth the line',
      prompt: `For each [[month]], show the number of [[trades]] and [[average_3]]: the average of this month and the **two months before**, rounded to 1 decimal. Sort by month.`,
      starter: '',
      solution: "WITH monthly AS (\n  SELECT DATE_TRUNC('month', traded_at) AS month,\n    COUNT(*) AS trades\n  FROM trades\n  GROUP BY month\n)\nSELECT month, trades,\n  ROUND(AVG(trades) OVER (\n    ORDER BY month\n    ROWS BETWEEN 2 PRECEDING AND CURRENT ROW\n  ), 1) AS average_3\nFROM monthly\nORDER BY month",
      ordered: true,
      hints: ['Three months in total: this row, plus how many rows before it?', 'Use AVG as a window function, and say which rows with ROWS BETWEEN.', 'CODE\n  ROUND(AVG(trades) OVER (\n    ORDER BY month\n    ROWS BETWEEN … PRECEDING AND CURRENT ROW\n  ), 1) AS average_3'],
      why: 'January and February have fewer than three months, so they use what is there. Remember this when the start of a chart looks strange.',
      wrong: [{ code: "WITH monthly AS (SELECT DATE_TRUNC('month', traded_at) AS month, COUNT(*) AS trades FROM trades GROUP BY month) SELECT month, trades, ROUND(AVG(trades) OVER (ORDER BY month ROWS BETWEEN 3 PRECEDING AND CURRENT ROW), 1) AS average_3 FROM monthly ORDER BY month", note: 'four months' }, { code: "WITH monthly AS (SELECT DATE_TRUNC('month', traded_at) AS month, COUNT(*) AS trades FROM trades GROUP BY month) SELECT month, trades, ROUND(AVG(trades) OVER (ORDER BY month), 1) AS average_3 FROM monthly ORDER BY month", note: 'average of all months so far' }],
      similar: { prompt: 'For sign-ups in Jakarta time, show [[month]], [[users]] and [[average_2]]: the average of this month and the **one month before**, rounded to 1 decimal. Sort by month.', starter: '', ordered: true, solution: "WITH monthly AS (SELECT DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS month, COUNT(*) AS users FROM users GROUP BY month) SELECT month, users, ROUND(AVG(users) OVER (ORDER BY month ROWS BETWEEN 1 PRECEDING AND CURRENT ROW), 1) AS average_2 FROM monthly ORDER BY month", why: 'The number before PRECEDING is one less than the size of the window.', wrong: [{ code: "WITH monthly AS (SELECT DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS month, COUNT(*) AS users FROM users GROUP BY month) SELECT month, users, ROUND(AVG(users) OVER (ORDER BY month ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 1) AS average_2 FROM monthly ORDER BY month", note: 'three months' }] } },

    { id: 's14-e5', skill: 'window', level: 'fix', title: 'Two phones, one total',
      says: { from: 'Tito', text: 'Every iPhone and every Android in one long line. PARTITION BY is a small word with a large effect.' },
      prompt: `This should show the sign-ups so far **for each device separately**. But the numbers for android and ios are mixed together. Fix it.`,
      starter: "WITH monthly AS (\n  SELECT device,\n    DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS month,\n    COUNT(*) AS users\n  FROM users\n  GROUP BY device, month\n)\nSELECT device, month, users,\n  SUM(users) OVER (ORDER BY month) AS users_so_far\nFROM monthly\nORDER BY device, month",
      solution: "WITH monthly AS (\n  SELECT device,\n    DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS month,\n    COUNT(*) AS users\n  FROM users\n  GROUP BY device, month\n)\nSELECT device, month, users,\n  SUM(users) OVER (PARTITION BY device ORDER BY month) AS users_so_far\nFROM monthly\nORDER BY device, month",
      hints: ['Look at January. Why do android and ios show the same total?', 'The window has one list with both devices. Each device needs its own list.', 'CODE\n  SUM(users) OVER (PARTITION BY … ORDER BY month)'],
      why: 'The last ios value is now 875, all iPhone users. Before the fix it said 3,000. Without PARTITION BY, a window function does not know about your groups, and nothing warns you.',
      wrong: [{ code: "WITH monthly AS (SELECT device, DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS month, COUNT(*) AS users FROM users GROUP BY device, month) SELECT device, month, users, SUM(users) OVER (PARTITION BY month ORDER BY device) AS users_so_far FROM monthly", note: 'separate lists for months, not devices' }],
      similar: { prompt: 'This should show the change from the month before **for buys and sells separately**. Fix it.', starter: "WITH monthly AS (\n  SELECT side, DATE_TRUNC('month', traded_at) AS month, COUNT(*) AS trades\n  FROM trades\n  GROUP BY side, month\n)\nSELECT side, month, trades,\n  trades - LAG(trades) OVER (ORDER BY side, month) AS change\nFROM monthly", solution: "WITH monthly AS (SELECT side, DATE_TRUNC('month', traded_at) AS month, COUNT(*) AS trades FROM trades GROUP BY side, month) SELECT side, month, trades, trades - LAG(trades) OVER (PARTITION BY side ORDER BY month) AS change FROM monthly", why: 'Without PARTITION BY, the first sell month was compared with the last buy month. Only one row was wrong, so it was easy to miss.', wrong: [{ code: "WITH monthly AS (SELECT side, DATE_TRUNC('month', traded_at) AS month, COUNT(*) AS trades FROM trades GROUP BY side, month) SELECT side, month, trades, trades - LAG(trades) OVER (ORDER BY month) AS change FROM monthly", note: 'still one list' }] } },

    { id: 's14-e6', skill: 'window', level: 'independent', title: 'How long until the next trade?',
      prompt: `For every trade, show [[trade_id]], [[user_id]], [[traded_at]] and [[previous_trade_at]]: the time of **the same user's** trade before this one. It is empty for a user's first trade.`,
      starter: '',
      solution: 'SELECT trade_id, user_id, traded_at,\n  LAG(traded_at) OVER (PARTITION BY user_id ORDER BY traded_at) AS previous_trade_at\nFROM trades',
      hints: ['You need a value from one row back, but only within the same user.', 'LAG also works on times. Use both PARTITION BY and ORDER BY.', 'CODE\n  LAG(…) OVER (PARTITION BY … ORDER BY …) AS previous_trade_at'],
      why: 'With both times in one row, you can measure the gap between them. That is how people find customers who are drifting away.',
      wrong: [{ code: 'SELECT trade_id, user_id, traded_at, LAG(traded_at) OVER (ORDER BY traded_at) AS previous_trade_at FROM trades', note: "another user's trade" }],
      similar: { prompt: "For every identity check, show [[kyc_id]], [[user_id]], [[status]] and [[previous_status]]: the status of the same user's check before this one.", starter: '', solution: 'SELECT kyc_id, user_id, status, LAG(status) OVER (PARTITION BY user_id ORDER BY submitted_at) AS previous_status FROM kyc', why: 'LAG works for text, numbers and times.', wrong: [{ code: 'SELECT kyc_id, user_id, status, LAG(status) OVER (ORDER BY submitted_at) AS previous_status FROM kyc', note: "another user's check" }] } },
  ],

  apply: {
    exercise: { id: 's14-a1', skill: 'window', level: 'independent', title: 'The board table',
      says: { from: 'Sari', text: 'November fell, and I can see it at once. The old chart never showed me that.' },
      prompt: `Build the table for the board. For each [[month]] in Jakarta time, show:

- [[total_idr]]: deposits in that month
- [[so_far]]: the running total
- [[change]]: the difference from the month before

Use completed rupiah deposits without test deposits. Leave the double payments in for today. Sort by month.`,
      starter: '',
      solution: "WITH monthly AS (\n  SELECT DATE_TRUNC('month', created_at + INTERVAL 7 HOUR) AS month,\n    SUM(amount) AS total_idr\n  FROM deposits\n  WHERE status = 'completed'\n    AND currency = 'IDR'\n    AND amount <> 999999999\n  GROUP BY month\n)\nSELECT month, total_idr,\n  SUM(total_idr) OVER (ORDER BY month) AS so_far,\n  total_idr - LAG(total_idr) OVER (ORDER BY month) AS change\nFROM monthly\nORDER BY month",
      ordered: true,
      hints: ['Step 1: one row per month, with the usual three filters.', 'Main query: one window with SUM, one with LAG.', 'CODE\nSELECT month, total_idr,\n  SUM(…) OVER (ORDER BY month) AS so_far,\n  total_idr - LAG(…) OVER (ORDER BY month) AS change\nFROM monthly'],
      why: 'November fell by Rp140,400,000 after a very strong October. The running total hides that drop completely.',
      wrong: [{ code: "WITH monthly AS (SELECT DATE_TRUNC('month', created_at) AS month, SUM(amount) AS total_idr FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 GROUP BY month) SELECT month, total_idr, SUM(total_idr) OVER (ORDER BY month) AS so_far, total_idr - LAG(total_idr) OVER (ORDER BY month) AS change FROM monthly ORDER BY month", note: 'UTC months' }, { code: "WITH monthly AS (SELECT DATE_TRUNC('month', created_at + INTERVAL 7 HOUR) AS month, SUM(amount) AS total_idr FROM deposits WHERE status = 'completed' AND currency = 'IDR' GROUP BY month) SELECT month, total_idr, SUM(total_idr) OVER (ORDER BY month) AS so_far, total_idr - LAG(total_idr) OVER (ORDER BY month) AS change FROM monthly ORDER BY month", note: 'test deposits included' }],
      similar: { prompt: 'Make the same table for trading fees: [[month]], [[fees]], [[so_far]] and [[change]], sorted by month. [[traded_at]] is in Jakarta time.', starter: '', ordered: true, solution: "WITH monthly AS (SELECT DATE_TRUNC('month', traded_at) AS month, SUM(fee_idr) AS fees FROM trades GROUP BY month) SELECT month, fees, SUM(fees) OVER (ORDER BY month) AS so_far, fees - LAG(fees) OVER (ORDER BY month) AS change FROM monthly ORDER BY month", why: 'The same three parts work for any number over time.', wrong: [{ code: "WITH monthly AS (SELECT DATE_TRUNC('month', traded_at) AS month, SUM(fee_idr) AS fees FROM trades GROUP BY month) SELECT month, fees, SUM(fees) OVER () AS so_far, fees - LAG(fees) OVER (ORDER BY month) AS change FROM monthly ORDER BY month", note: 'grand total on every row' }] } },
    explain: {
      to: 'the board',
      prompt: `A board member says: "The line goes up all year, so deposits are always growing." Answer in 2 or 3 sentences.`,
      model: `The line is a running total, which adds every month to the ones before. It goes up even in a weak month, as long as some money comes in. The monthly numbers show that deposits fell from October to November, so growth was not constant.` },
  },

  recall: [
    { id: 's14-r1', skill: 'window', q: 'What does [[SUM(x) OVER (ORDER BY month)]] give?', options: ['The grand total on every row', 'The total up to and including this month', 'The total of the last two months'], answer: 1, why: 'With ORDER BY inside the window, SUM becomes a running total.' },
    { id: 's14-r2', skill: 'window', q: 'What does LAG return for the first row?', options: ['0', 'NULL', 'An error'], answer: 1, why: 'There is no row before it, so the value is unknown.' },
    { id: 's14-r3', skill: 'window', q: 'Growth from 200 to 250 is…', options: ['20%', '25%', '50%'], answer: 1, why: 'The change is 50. Divide by the old value: 50 / 200.' },
    { id: 's14-r4', skill: 'window', q: 'Which window gives a 7-day average?', options: ['[[ROWS BETWEEN 7 PRECEDING AND CURRENT ROW]]', '[[ROWS BETWEEN 6 PRECEDING AND CURRENT ROW]]'], answer: 1, why: 'Six rows before plus the current row makes seven.' },
    { id: 's14-r5', skill: 'window', q: 'A running total per country mixes all countries. What is missing?', options: ['[[GROUP BY country]]', '[[PARTITION BY country]]', '[[ORDER BY country]]'], answer: 1, why: 'PARTITION BY gives each country its own list.' },
    { id: 's14-r6', skill: 'window', q: 'What is a quick check for a running total?', options: ['The last value equals the grand total', 'The first value is 0', 'All values are different'], answer: 0, why: 'If the last row does not match the total, rows are missing or counted twice.' },
  ],

  facts: [
    { sql: 'SELECT count(*) FROM trades', is: 3208 },
    { sql: "SELECT count(*) FROM users WHERE device = 'ios'", is: 875 },
    { sql: 'SELECT count(*) FROM users', is: 3000 },
    { sql: "SELECT count(*) FROM users WHERE strftime(signed_up_at + INTERVAL 7 HOUR, '%Y-%m') = '2026-07'", is: 246 },
    { sql: "SELECT count(*) FROM users WHERE strftime(signed_up_at + INTERVAL 7 HOUR, '%Y-%m') = '2026-08'", is: 312 },
    { sql: 'SELECT round(100.0 * (312 - 246) / 246, 1)', is: 26.8 },
    { sql: "SELECT sum(CASE WHEN m = '2026-10' THEN amount ELSE -amount END) FROM (SELECT amount, strftime(created_at + INTERVAL 7 HOUR, '%Y-%m') AS m FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999) WHERE m IN ('2026-10', '2026-11')", is: 140400000 },
  ],

  cheats: [
    { title: 'Running total', code: 'SUM(total) OVER (ORDER BY month) AS so_far', note: 'Add PARTITION BY method for a separate total per method.' },
    { title: 'Change from the row before', code: 'total - LAG(total) OVER (ORDER BY month) AS change\n\nROUND(100.0 * (total - before) / before, 1) AS growth_pct', note: 'Divide by the old value.' },
    { title: '7-day moving average', code: 'AVG(deposits) OVER (\n  ORDER BY day\n  ROWS BETWEEN 6 PRECEDING AND CURRENT ROW\n)', note: 'Six rows before, plus this one.' },
  ],
});
