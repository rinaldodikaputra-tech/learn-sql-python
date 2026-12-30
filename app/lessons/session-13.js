// Session 13. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Formatting inside text: **bold**, [[code]], a blank line starts a new paragraph, "- " starts a list item.
lesson({
  id: 13,
  title: 'Ranking and removing duplicates',
  case: '39 payments, sent twice',
  goal: 'number rows inside groups, find the first or largest of each, and remove duplicates.',

  story: {
    from: 'Sari', role: 'Finance',
    text: 'Our payment partner had a problem this year and sent some payments twice. You found 39 of them. I need each payment only once, and then the correct total for the year.',
    thanks: 'The auditor has read your explanation and has no more questions. That does not happen often.',
  },

  learn: [
    { type: 'text', md: `GROUP BY squashes rows. Sometimes you want to **keep every row** and add information about its group: "this is the user's third trade", "this is the second copy of a payment".

A **window function** does that. "Window" means the set of rows that it looks at.` },
    { type: 'example', title: "Number each user's trades", lang: 'sql',
      code: `SELECT trade_id, user_id, traded_at,
  ROW_NUMBER() OVER (
    PARTITION BY user_id
    ORDER BY traded_at
  ) AS trade_number
FROM trades
ORDER BY user_id, trade_number
LIMIT 50`,
      steps: [
        ['ROW_NUMBER()', 'Give rows the numbers 1, 2, 3 and so on.'],
        ['OVER ( … )', 'This word makes it a window function. The brackets describe the window.'],
        ['PARTITION BY user_id', 'A separate list for each user. The numbers start again at 1 for every list.'],
        ['ORDER BY traded_at', 'The order inside each list: the earliest trade gets number 1.'],
      ] },
    { type: 'visual', spec: { kind: 'window', title: 'Number the copies, keep number 1', table: 'deposits',
      rowsSql: "SELECT deposit_id, reference, strftime(loaded_at, '%m-%d %H:%M') AS loaded_at FROM deposits WHERE reference IN ('PAY-100011', 'PAY-100045', 'PAY-100008')",
      partition: 'reference', order: 'loaded_at', label: 'ROW_NUMBER()', sql: 'ROW_NUMBER() OVER (PARTITION BY reference ORDER BY loaded_at)', uses: 'rank',
      keepFirst: 'Keep only the rows with number 1. Each payment is left exactly once.' } },
    { type: 'text', md: `**The recipe for removing duplicates**

1. Decide what makes two rows "the same". That goes in PARTITION BY.
2. Decide which copy to keep. That goes in ORDER BY, with the best copy first.
3. Number the rows in a named step, then keep number 1.

CODE
WITH numbered AS (
  SELECT *,
    ROW_NUMBER() OVER (
      PARTITION BY reference ORDER BY loaded_at
    ) AS copy_number
  FROM deposits
)
SELECT deposit_id, reference, amount
FROM numbered
WHERE copy_number = 1

You need the step, because WHERE runs before window functions. It cannot see copy_number in the same query.` },
    { type: 'whatif', title: 'two deposits have the same amount?',
      ask: 'Look at the equal amounts. Which function gives them the same number? Which one skips numbers afterwards?',
      template: "SELECT deposit_id, amount,\n  {{f}}() OVER (ORDER BY amount DESC) AS position\nFROM deposits\nWHERE status = 'completed'\n  AND currency = 'IDR'\n  AND amount <> 999999999\nORDER BY position\nLIMIT 12",
      controls: [{ name: 'f', label: 'Function', type: 'choice', value: 'ROW_NUMBER', options: [{ label: 'ROW_NUMBER', value: 'ROW_NUMBER' }, { label: 'RANK', value: 'RANK' }, { label: 'DENSE_RANK', value: 'DENSE_RANK' }] }] },
    { type: 'text', md: `So: [[ROW_NUMBER]] always gives different numbers, [[RANK]] gives equal values the same place and then skips, and [[DENSE_RANK]] does not skip. To remove duplicates, use ROW_NUMBER, so that exactly one row gets number 1.` },
    { type: 'work', md: `"Which copy is right?" is a business question, not a SQL question. For a payment sent twice, the first copy is fine. For a corrected exchange rate, you want the **last** one. Ask, then write your choice down next to the number.` },
    { type: 'bigquery', md: `Window functions work the same way in BigQuery. Both databases also have a shortcut, [[QUALIFY]], which filters on a window function without a separate step:

CODE
SELECT deposit_id, reference, amount
FROM deposits
WHERE TRUE
QUALIFY ROW_NUMBER() OVER (
  PARTITION BY reference ORDER BY loaded_at) = 1

You will see it often in BigQuery queries written by data teams.` },
  ],

  practice: [
    { id: 's13-e1', skill: 'window', level: 'guided', title: 'First try, second try',
      prompt: `Users can submit their identity check more than once. Show [[kyc_id]], [[user_id]], [[submitted_at]] and [[attempt]]: 1 for a user's first submission, 2 for the second, and so on.`,
      starter: 'SELECT kyc_id, user_id, submitted_at,\n  ROW_NUMBER() OVER (\n    PARTITION BY ____\n    ORDER BY ____\n  ) AS attempt\nFROM kyc',
      solution: 'SELECT kyc_id, user_id, submitted_at,\n  ROW_NUMBER() OVER (\n    PARTITION BY user_id\n    ORDER BY submitted_at\n  ) AS attempt\nFROM kyc',
      hints: ['For whom does the numbering start again at 1?', 'One list per user, from the earliest to the latest submission.', 'CODE\n    PARTITION BY user_id\n    ORDER BY …'],
      why: 'All 2,916 submissions are still there. A window function adds a column and never removes rows.',
      wrong: [{ code: 'SELECT kyc_id, user_id, submitted_at, ROW_NUMBER() OVER (ORDER BY submitted_at) AS attempt FROM kyc', note: 'no PARTITION BY' }, { code: 'SELECT kyc_id, user_id, submitted_at, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY submitted_at DESC) AS attempt FROM kyc', note: 'latest gets number 1' }],
      similar: { prompt: "Show [[trade_id]], [[instrument_id]], [[traded_at]] and [[n]]: the position of the trade within its **instrument**, earliest first.", starter: '', solution: 'SELECT trade_id, instrument_id, traded_at, ROW_NUMBER() OVER (PARTITION BY instrument_id ORDER BY traded_at, trade_id) AS n FROM trades', why: 'The word after "within its" tells you what to PARTITION BY.', wrong: [{ code: 'SELECT trade_id, instrument_id, traded_at, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY traded_at) AS n FROM trades', note: 'wrong list' }] } },

    { id: 's13-e2', skill: 'window', level: 'guided', title: 'Rank the channels',
      prompt: 'Show each [[signup_channel]], its number of [[users]], and its [[place]]: 1 for the channel with the most users.',
      starter: 'WITH per_channel AS (\n  SELECT signup_channel, COUNT(*) AS users\n  FROM users\n  GROUP BY signup_channel\n)\nSELECT signup_channel, users,\n  RANK() OVER (____) AS place\nFROM per_channel',
      solution: 'WITH per_channel AS (\n  SELECT signup_channel, COUNT(*) AS users\n  FROM users\n  GROUP BY signup_channel\n)\nSELECT signup_channel, users,\n  RANK() OVER (ORDER BY users DESC) AS place\nFROM per_channel',
      hints: ['There is one list with all channels, so you do not need PARTITION BY.', 'Only the order goes in the brackets. The most users must come first.', 'CODE\n  RANK() OVER (ORDER BY … DESC) AS place'],
      why: 'Without PARTITION BY, the window is the whole table.',
      wrong: [{ code: 'WITH per_channel AS (SELECT signup_channel, COUNT(*) AS users FROM users GROUP BY signup_channel) SELECT signup_channel, users, RANK() OVER (ORDER BY users) AS place FROM per_channel', note: 'smallest gets place 1' }],
      similar: { prompt: 'Show each [[instrument_id]], its number of [[trades]] and its [[place]]: 1 for the most trades. Equal numbers share a place, so use RANK.', starter: '', solution: 'WITH per_instrument AS (SELECT instrument_id, COUNT(*) AS trades FROM trades GROUP BY instrument_id) SELECT instrument_id, trades, RANK() OVER (ORDER BY trades DESC) AS place FROM per_instrument', why: 'Count in a step, then rank the counts.', wrong: [{ code: 'WITH per_instrument AS (SELECT instrument_id, COUNT(*) AS trades FROM trades GROUP BY instrument_id) SELECT instrument_id, trades, RANK() OVER (ORDER BY trades) AS place FROM per_instrument', note: 'fewest gets place 1' }] } },

    { id: 's13-e3', skill: 'window', level: 'supported', title: 'The very first trade',
      prompt: `What do people buy first? Show [[user_id]], [[trade_id]] and [[instrument_id]] for the **first trade of every user**.`,
      starter: '',
      solution: 'WITH numbered AS (\n  SELECT user_id, trade_id, instrument_id,\n    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY traded_at) AS n\n  FROM trades\n)\nSELECT user_id, trade_id, instrument_id\nFROM numbered\nWHERE n = 1',
      hints: ['Number the trades of each user in a named step. Then keep number 1.', 'The step looks like the lesson example.', 'CODE\nWITH numbered AS (\n  SELECT user_id, trade_id, instrument_id,\n    ROW_NUMBER() OVER (PARTITION BY … ORDER BY …) AS n\n  FROM trades\n)\nSELECT …\nFROM numbered\nWHERE n = 1'],
      why: '756 rows: one for each trader. MIN(traded_at) finds the time, but only this pattern brings the other columns of that same row.',
      wrong: [{ code: 'SELECT user_id, MIN(trade_id) AS trade_id, MIN(instrument_id) AS instrument_id FROM trades GROUP BY user_id', note: 'mixes values from different rows' }, { code: 'WITH numbered AS (SELECT user_id, trade_id, instrument_id, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY traded_at DESC) AS n FROM trades) SELECT user_id, trade_id, instrument_id FROM numbered WHERE n = 1', note: 'the last trade' }],
      similar: { prompt: 'Show [[user_id]], [[kyc_id]] and [[status]] for the **first** identity check of every user.', starter: '', solution: 'WITH numbered AS (SELECT user_id, kyc_id, status, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY submitted_at) AS n FROM kyc) SELECT user_id, kyc_id, status FROM numbered WHERE n = 1', why: 'Number, then keep number 1.', wrong: [{ code: 'SELECT user_id, MIN(kyc_id) AS kyc_id, MIN(status) AS status FROM kyc GROUP BY user_id', note: 'mixes values from different rows' }] } },

    { id: 's13-e4', skill: 'window', level: 'supported', title: 'Each payment once',
      prompt: `Do what Sari asked. Show [[deposit_id]], [[reference]] and [[amount]] with **one row for each reference**. When there are two copies, keep the one that was **loaded first** ([[loaded_at]]).

Include every status for now.`,
      starter: '',
      solution: 'WITH numbered AS (\n  SELECT deposit_id, reference, amount,\n    ROW_NUMBER() OVER (PARTITION BY reference ORDER BY loaded_at) AS copy_number\n  FROM deposits\n)\nSELECT deposit_id, reference, amount\nFROM numbered\nWHERE copy_number = 1',
      hints: ['What makes two rows the same payment? Which copy do you want first?', 'PARTITION BY the reference, ORDER BY the loading time, and keep number 1.', 'CODE\nROW_NUMBER() OVER (\n  PARTITION BY reference\n  ORDER BY …\n) AS copy_number'],
      why: '2,498 rows, exactly the number of different references you counted in session 11. Always check that the two numbers agree.',
      wrong: [{ code: 'SELECT DISTINCT deposit_id, reference, amount FROM deposits', note: 'the copies have different deposit_ids' }, { code: 'WITH numbered AS (SELECT deposit_id, reference, amount, ROW_NUMBER() OVER (PARTITION BY reference ORDER BY loaded_at DESC) AS copy_number FROM deposits) SELECT deposit_id, reference, amount FROM numbered WHERE copy_number = 1', note: 'keeps the second copy' }],
      similar: { prompt: 'The ticker KOPI was listed twice. Show [[ticker]], [[instrument_id]] and [[name]] with **one row for each ticker**, keeping the **highest** [[instrument_id]].', starter: '', solution: 'WITH numbered AS (SELECT ticker, instrument_id, name, ROW_NUMBER() OVER (PARTITION BY ticker ORDER BY instrument_id DESC) AS n FROM instruments) SELECT ticker, instrument_id, name FROM numbered WHERE n = 1', why: 'DESC puts the newest listing first.', wrong: [{ code: 'WITH numbered AS (SELECT ticker, instrument_id, name, ROW_NUMBER() OVER (PARTITION BY ticker ORDER BY instrument_id) AS n FROM instruments) SELECT ticker, instrument_id, name FROM numbered WHERE n = 1', note: 'keeps the old listing' }] } },

    { id: 's13-e5', skill: 'window', level: 'fix', title: 'The wrong copy survives',
      says: { from: 'Tito', text: 'The number of rows was perfect and the value was wrong. Count, and then look.' },
      prompt: `On 15 June, the US dollar rate was published wrong and corrected a few hours later. This query should give **one USD rate for each day in June 2026**, but it says that a dollar cost Rp1,620.80 that day.

Fix it so that the **corrected** rate stays.`,
      starter: "WITH numbered AS (\n  SELECT rate_date, rate_to_idr,\n    ROW_NUMBER() OVER (\n      PARTITION BY rate_date\n      ORDER BY published_at\n    ) AS n\n  FROM fx_rates\n  WHERE currency = 'USD'\n    AND rate_date BETWEEN '2026-06-01' AND '2026-06-30'\n)\nSELECT rate_date, rate_to_idr\nFROM numbered\nWHERE n = 1",
      solution: "WITH numbered AS (\n  SELECT rate_date, rate_to_idr,\n    ROW_NUMBER() OVER (\n      PARTITION BY rate_date\n      ORDER BY published_at DESC\n    ) AS n\n  FROM fx_rates\n  WHERE currency = 'USD'\n    AND rate_date BETWEEN '2026-06-01' AND '2026-06-30'\n)\nSELECT rate_date, rate_to_idr\nFROM numbered\nWHERE n = 1",
      hints: ['Which of the two rates was published first: the wrong one or the corrected one?', 'The row that you want must get number 1. Change the order inside the window.', 'CODE\n      ORDER BY published_at …'],
      why: 'The number of rows was right all along: one per day. Only the value was wrong, ten times too small. Counting rows is not enough. Look at which copy you kept.',
      wrong: [{ code: "SELECT DISTINCT rate_date, rate_to_idr FROM fx_rates WHERE currency = 'USD' AND rate_date BETWEEN '2026-06-01' AND '2026-06-30'", note: 'both rates stay' }, { code: "SELECT rate_date, AVG(rate_to_idr) AS rate_to_idr FROM fx_rates WHERE currency = 'USD' AND rate_date BETWEEN '2026-06-01' AND '2026-06-30' GROUP BY rate_date", note: 'an average of right and wrong is wrong' }],
      similar: { prompt: 'This should show the **latest** identity check of every user, but it shows the first. Fix it.', starter: 'WITH numbered AS (\n  SELECT user_id, status,\n    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY submitted_at) AS n\n  FROM kyc\n)\nSELECT user_id, status\nFROM numbered\nWHERE n = 1', solution: 'WITH numbered AS (SELECT user_id, status, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY submitted_at DESC) AS n FROM kyc) SELECT user_id, status FROM numbered WHERE n = 1', why: '456 users failed their first check, but only 224 are still rejected in their latest one. One word, DESC, makes that difference.', wrong: [{ code: 'SELECT user_id, MAX(status) AS status FROM kyc GROUP BY user_id', note: 'MAX of a text is the last in the alphabet' }] } },

    { id: 's13-e6', skill: 'window', level: 'independent', title: 'Top 2 of each method',
      prompt: `Show [[method]], [[deposit_id]] and [[amount]] for the **2 largest** deposits of **each** method. If amounts are equal, the lower [[deposit_id]] comes first.

Use completed rupiah deposits without test deposits. Deposits with an empty method form their own group.`,
      starter: '',
      solution: "WITH numbered AS (\n  SELECT method, deposit_id, amount,\n    ROW_NUMBER() OVER (PARTITION BY method ORDER BY amount DESC, deposit_id) AS n\n  FROM deposits\n  WHERE status = 'completed'\n    AND currency = 'IDR'\n    AND amount <> 999999999\n)\nSELECT method, deposit_id, amount\nFROM numbered\nWHERE n <= 2",
      hints: ['ORDER BY with LIMIT 2 gives two rows in total, not two for each method.', 'Number the deposits within each method, largest first. Keep numbers 1 and 2.', 'CODE\nROW_NUMBER() OVER (\n  PARTITION BY method\n  ORDER BY amount DESC, deposit_id\n) AS n\n…\nWHERE n <= …'],
      why: '"Top N for each group" is one of the most useful things that window functions do.',
      wrong: [{ code: "SELECT method, deposit_id, amount FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 ORDER BY amount DESC, deposit_id LIMIT 2", note: 'two rows in total' }, { code: "WITH numbered AS (SELECT method, deposit_id, amount, ROW_NUMBER() OVER (PARTITION BY method ORDER BY amount DESC, deposit_id) AS n FROM deposits WHERE status = 'completed' AND currency = 'IDR') SELECT method, deposit_id, amount FROM numbered WHERE n <= 2", note: 'test deposits included' }],
      similar: { prompt: 'Show [[side]], [[trade_id]] and [[quantity]] for the **3 largest** trades of each side. If quantities are equal, the lower [[trade_id]] comes first.', starter: '', solution: 'WITH numbered AS (SELECT side, trade_id, quantity, ROW_NUMBER() OVER (PARTITION BY side ORDER BY quantity DESC, trade_id) AS n FROM trades) SELECT side, trade_id, quantity FROM numbered WHERE n <= 3', why: 'Partition by the group, order by what "largest" means, keep the first N.', wrong: [{ code: 'WITH numbered AS (SELECT side, trade_id, quantity, ROW_NUMBER() OVER (ORDER BY quantity DESC, trade_id) AS n FROM trades) SELECT side, trade_id, quantity FROM numbered WHERE n <= 3', note: 'no PARTITION BY' }] } },
  ],

  apply: {
    exercise: { id: 's13-a1', skill: 'window', level: 'independent', title: 'The correct total for the year',
      says: { from: 'Sari', text: 'Rp3,607,150,000. I can finally put one number in the books and leave it there.' },
      prompt: `Give Sari the year's total. In one row, show the number of [[deposits]] and [[total_idr]] for **completed rupiah** deposits, without test deposits, counting **each payment once**.

Use two parts: a step that numbers the copies, then the total.`,
      starter: '',
      solution: "WITH numbered AS (\n  SELECT *,\n    ROW_NUMBER() OVER (PARTITION BY reference ORDER BY loaded_at) AS copy_number\n  FROM deposits\n)\nSELECT COUNT(*) AS deposits, SUM(amount) AS total_idr\nFROM numbered\nWHERE copy_number = 1\n  AND status = 'completed'\n  AND currency = 'IDR'\n  AND amount <> 999999999",
      hints: ['Reuse the step from exercise 4, with SELECT * so that all columns are available.', 'In the main query, add all filters: copy number, status, currency and test amount.', "CODE\nSELECT COUNT(*) AS deposits, SUM(amount) AS total_idr\nFROM numbered\nWHERE copy_number = 1\n  AND …"],
      why: 'The total drops from Rp3,662,200,000 to Rp3,607,150,000. 31 of the 39 double payments were in this group, together worth Rp55,050,000.',
      wrong: [{ code: "SELECT COUNT(*) AS deposits, SUM(amount) AS total_idr FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999", note: 'copies counted' }, { code: "SELECT COUNT(DISTINCT reference) AS deposits, SUM(DISTINCT amount) AS total_idr FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999", note: 'equal amounts counted once' }],
      similar: { prompt: 'Some people got the same push twice. In one row, show the number of [[sends]] and the number of [[opened]] notifications, counting only the **first** send for each user and campaign.', starter: '', solution: 'WITH numbered AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY campaign_id, user_id ORDER BY sent_at) AS n FROM push_sends) SELECT COUNT(*) AS sends, COUNT(opened_at) AS opened FROM numbered WHERE n = 1', why: 'A list can be defined by two columns together.', wrong: [{ code: 'SELECT COUNT(*) AS sends, COUNT(opened_at) AS opened FROM push_sends', note: 'second sends counted' }] } },
    explain: {
      to: 'the auditor',
      prompt: `Sari's auditor asks: "How did you decide which copy to delete?" Answer in 2 or 3 sentences. Say what makes two rows the same, and which one you kept.`,
      model: `Two rows are the same payment when they have the same payment reference. I numbered the copies of each reference by the time they reached our database, and kept the first one. The copies have the same amount and status, so this choice does not change the total. I did not delete anything from the database.` },
  },

  recall: [
    { id: 's13-r1', skill: 'window', q: 'What does PARTITION BY do?', options: ['Sorts the result', 'Makes a separate list for each value, so the numbers start again', 'Squashes rows into one'], answer: 1, why: 'GROUP BY squashes. PARTITION BY keeps every row.' },
    { id: 's13-r2', skill: 'window', q: 'You want each user\'s LATEST login as number 1. What goes in the window?', options: ['[[ORDER BY login_at]]', '[[ORDER BY login_at DESC]]', '[[PARTITION BY login_at]]'], answer: 1, why: 'The row you want must come first, and DESC puts the latest first.' },
    { id: 's13-r3', skill: 'window', q: 'Two rows are equal. Which function still gives them different numbers?', options: ['[[RANK]]', '[[DENSE_RANK]]', '[[ROW_NUMBER]]'], answer: 2, why: 'That is why ROW_NUMBER is right for removing duplicates.' },
    { id: 's13-r4', skill: 'window', q: 'Why does removing duplicates need a CTE or QUALIFY?', options: ['WHERE runs before window functions', 'ROW_NUMBER is slow', 'It does not'], answer: 0, why: 'WHERE cannot see a number that does not exist yet.' },
    { id: 's13-r5', skill: 'window', q: 'You removed duplicates and the row count is right. Are you done?', options: ['Yes', 'No, check that you kept the right copy'], answer: 1, why: 'The wrong dollar rate also gave exactly one row per day.' },
    { id: 's13-r6', skill: 'window', q: 'How do you get the top 3 of EACH city?', options: ['[[ORDER BY … LIMIT 3]]', 'ROW_NUMBER with [[PARTITION BY city]], then keep 1 to 3', '[[GROUP BY city LIMIT 3]]'], answer: 1, why: 'LIMIT counts rows of the whole result.' },
  ],

  facts: [
    { sql: 'SELECT count(*) FROM (SELECT reference FROM deposits GROUP BY 1 HAVING count(*) > 1)', is: 39 },
    { sql: 'SELECT count(*) FROM (SELECT reference FROM deposits GROUP BY 1 HAVING count(DISTINCT amount) > 1 OR count(DISTINCT status) > 1)', is: 0 },
    { sql: 'SELECT count(*) FROM kyc', is: 2916 },
    { sql: 'SELECT count(DISTINCT user_id) FROM trades', is: 756 },
    { sql: 'SELECT count(DISTINCT reference) FROM deposits', is: 2498 },
    { sql: "SELECT min(rate_to_idr) FROM fx_rates WHERE currency = 'USD' AND rate_date = '2026-06-15'", is: 1620.8 },
    { sql: "SELECT max(rate_to_idr) / min(rate_to_idr) FROM fx_rates WHERE currency = 'USD' AND rate_date = '2026-06-15'", is: 10 },
    { sql: "SELECT count(*) FROM (SELECT status, row_number() OVER (PARTITION BY user_id ORDER BY submitted_at) AS n FROM kyc) WHERE n = 1 AND status = 'rejected'", is: 456 },
    { sql: "SELECT count(*) FROM (SELECT status, row_number() OVER (PARTITION BY user_id ORDER BY submitted_at DESC) AS n FROM kyc) WHERE n = 1 AND status = 'rejected'", is: 224 },
    { sql: "SELECT sum(amount) FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999", is: 3662200000 },
    { sql: "SELECT sum(amount) FROM (SELECT *, row_number() OVER (PARTITION BY reference ORDER BY loaded_at) AS n FROM deposits) WHERE n = 1 AND status = 'completed' AND currency = 'IDR' AND amount <> 999999999", is: 3607150000 },
    { sql: "SELECT sum(amount) FROM (SELECT *, row_number() OVER (PARTITION BY reference ORDER BY loaded_at) AS n FROM deposits) WHERE n > 1 AND status = 'completed' AND currency = 'IDR' AND amount <> 999999999", is: 55050000 },
    { sql: "SELECT count(*) FROM (SELECT *, row_number() OVER (PARTITION BY reference ORDER BY loaded_at) AS n FROM deposits) WHERE n > 1 AND status = 'completed' AND currency = 'IDR' AND amount <> 999999999", is: 31 },
  ],

  cheats: [
    { title: 'Remove duplicates', code: 'WITH numbered AS (\n  SELECT *,\n    ROW_NUMBER() OVER (\n      PARTITION BY reference   -- what makes rows the same\n      ORDER BY loaded_at       -- which copy to keep first\n    ) AS n\n  FROM deposits\n)\nSELECT * FROM numbered\nWHERE n = 1', note: 'Add DESC to keep the latest copy.' },
    { title: 'Top 3 of each group', code: 'ROW_NUMBER() OVER (\n  PARTITION BY method\n  ORDER BY amount DESC, deposit_id\n) AS n\n-- then keep n <= 3', note: 'LIMIT cannot do this.' },
    { title: 'Shortcut: QUALIFY', code: 'SELECT *\nFROM deposits\nWHERE TRUE\nQUALIFY ROW_NUMBER() OVER (\n  PARTITION BY reference ORDER BY loaded_at) = 1', note: 'Works here and in BigQuery.' },
  ],
});
