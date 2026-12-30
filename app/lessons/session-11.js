// Session 11. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Formatting inside text: **bold**, [[code]], a blank line starts a new paragraph, "- " starts a list item.
lesson({
  id: 11,
  title: 'Join traps',
  case: 'A part bigger than the whole',
  goal: 'notice when a join has multiplied your rows, and get the right total anyway.',

  story: {
    from: 'Maya', role: 'Growth',
    text: 'Great news! I joined deposits with our push notifications, and people we messaged put in Rp7.1 billion. But Sari says that the whole company received only Rp3.66 billion. How can a part be bigger than the whole?',
    thanks: 'I had already told two people about the 7.1 billion. I am calling them now, and this time I can explain it.',
  },

  learn: [
    { type: 'text', md: `Today's concept is **grain**: what one row of a table stands for.

- In [[users]], one row is one account.
- In [[deposits]], one row is one deposit record.
- In [[push_sends]], one row is one notification sent to one user.

A join can **change the grain**. If a user has 2 deposits and 3 notifications, joining the two tables on [[user_id]] gives 2 × 3 = 6 rows. Every deposit now appears 3 times, and SUM counts it 3 times.` },
    { type: 'visual', spec: { kind: 'join', title: 'Two deposits and three trades make six rows', type: 'inner',
      left: { name: 'deposits', sql: 'SELECT deposit_id, user_id, amount FROM deposits WHERE user_id IN (4, 25) ORDER BY deposit_id' },
      right: { name: 'trades', sql: 'SELECT trade_id, user_id, side FROM trades WHERE user_id IN (4, 25) ORDER BY trade_id' },
      leftKey: 'user_id', rightKey: 'user_id', keep: { left: ['deposit_id', 'user_id', 'amount'], right: ['trade_id'] },
      ending: 'Each deposit of user 25 is there three times, and user 4 is gone. A total made from this result is wrong twice.' } },
    { type: 'text', md: `**When is a join safe?**

A join cannot add rows if the key is **unique** in the table you bring in: each value appears only once there. [[users.user_id]] is unique. [[trades.user_id]] is not.

Check it before you join. If both numbers are equal, the key is unique:

CODE
SELECT COUNT(*) AS all_rows,
  COUNT(DISTINCT user_id) AS different_users
FROM trades` },
    { type: 'example', title: 'Deposits from people who trade, counted once', lang: 'sql',
      code: `SELECT COUNT(*) AS deposits, SUM(amount) AS total_idr
FROM deposits
WHERE status = 'completed'
  AND currency = 'IDR'
  AND amount <> 999999999
  AND user_id IN (SELECT user_id FROM trades)`,
      steps: [
        ['(SELECT user_id FROM trades)', 'A query inside brackets. It makes a list of everyone who has traded.'],
        ['user_id IN (…)', 'Is this user on the list? The answer is yes or no, however often they appear in it.'],
        ['SUM(amount)', 'Nothing was joined, so each deposit is still one row and counts once.'],
      ] },
    { type: 'text', md: `Use this rule of thumb:

- Need a **column** from the other table? Join.
- Only need to know **whether** a match exists? Use [[IN (SELECT …)]].` },
    { type: 'whatif', title: 'you join another table to deposits?',
      ask: 'Real deposits stay almost the same. Which tables multiply the rows? Which one is safe, and why?',
      template: "SELECT COUNT(*) AS rows_now,\n  COUNT(DISTINCT d.deposit_id) AS real_deposits,\n  SUM(d.amount) AS total_idr\nFROM deposits AS d\nJOIN {{table}} AS x ON x.user_id = d.user_id\nWHERE d.status = 'completed'\n  AND d.currency = 'IDR'\n  AND d.amount <> 999999999",
      controls: [{ name: 'table', label: 'Table to join', type: 'choice', value: 'users', options: [{ label: 'users', value: 'users' }, { label: 'kyc', value: 'kyc' }, { label: 'trades', value: 'trades' }, { label: 'push_sends', value: 'push_sends' }] }] },
    { type: 'work', md: `This is one of the most common reasons for wrong numbers at work, and SQL never warns you. Build one habit: **count the rows before and after every join.** If the number went up and you did not expect it, stop.` },
    { type: 'bigquery', md: `The trap is exactly the same in BigQuery. There it also costs time: a join that multiplies millions of rows makes a query very slow. After a run, open the "Execution details" tab. It shows how many rows went into and came out of each step.` },
  ],

  practice: [
    { id: 's11-e1', skill: 'jointraps', level: 'guided', title: 'Is this key unique?',
      prompt: 'Each payment has a [[reference]]. In one row, show how many rows [[deposits]] has, and how many **different** references.',
      starter: 'SELECT COUNT(*) AS all_rows,\n  COUNT(____ reference) AS different_references\nFROM deposits',
      solution: 'SELECT COUNT(*) AS all_rows,\n  COUNT(DISTINCT reference) AS different_references\nFROM deposits',
      hints: ['You need to count each value once.', 'It is the word you used to count people in session 6.', 'CODE\n  COUNT(DISTINCT …) AS different_references'],
      why: '2,537 rows, but only 2,498 references. The key is not unique: 39 payments were recorded twice.',
      wrong: [{ code: 'SELECT COUNT(*) AS all_rows, COUNT(reference) AS different_references FROM deposits', note: 'counts rows with a value' }],
      similar: { prompt: 'Is [[ticker]] unique in [[instruments]]? Show the number of rows and the number of different tickers.', starter: '', solution: 'SELECT COUNT(*) AS all_rows, COUNT(DISTINCT ticker) AS different_tickers FROM instruments', why: '30 rows and 29 tickers: KOPI appears twice. Joining on ticker would double its trades. Join on instrument_id.', wrong: [{ code: 'SELECT COUNT(*) AS all_rows, COUNT(ticker) AS different_tickers FROM instruments', note: 'counts rows with a value' }] } },

    { id: 's11-e2', skill: 'jointraps', level: 'guided', title: 'Which keys repeat?',
      prompt: 'Show every [[reference]] in [[deposits]] that appears **more than once**, with the number of [[copies]].',
      starter: 'SELECT reference, COUNT(*) AS copies\nFROM deposits\nGROUP BY ____\nHAVING ____',
      solution: 'SELECT reference, COUNT(*) AS copies\nFROM deposits\nGROUP BY reference\nHAVING COUNT(*) > 1',
      hints: ['Make one group for each reference.', 'Then keep only groups with more than one row. That is a test on a group.', 'CODE\nGROUP BY reference\nHAVING COUNT(*) > …'],
      why: 'This is the standard query for finding duplicates. You will use it all your working life.',
      wrong: [{ code: 'SELECT reference, COUNT(*) AS copies FROM deposits GROUP BY reference', note: 'groups not filtered' }],
      similar: { prompt: 'In [[fx_rates]] there should be one row for each day and currency. Show every combination of [[rate_date]] and [[currency]] that appears more than once, with the number of [[copies]].', starter: '', solution: 'SELECT rate_date, currency, COUNT(*) AS copies FROM fx_rates GROUP BY rate_date, currency HAVING COUNT(*) > 1', why: 'A key can be made of two columns together. One day was published twice.', wrong: [{ code: 'SELECT rate_date, MIN(currency), COUNT(*) AS copies FROM fx_rates GROUP BY rate_date HAVING COUNT(*) > 1', note: 'two currencies on one day is normal' }] } },

    { id: 's11-e3', skill: 'jointraps', level: 'supported', title: 'Count before and after',
      prompt: `Join [[users]] to [[kyc]] on [[user_id]]. In one row, show the number of rows after the join as [[joined_rows]], and the number of different users as [[users]].`,
      starter: '',
      solution: 'SELECT COUNT(*) AS joined_rows,\n  COUNT(DISTINCT u.user_id) AS users\nFROM users AS u\nJOIN kyc AS k ON k.user_id = u.user_id',
      hints: ['First write the join. Then replace the columns with two counts.', 'One count is for all rows, one for different people.', 'CODE\nSELECT COUNT(*) AS joined_rows, COUNT(DISTINCT …) AS users\nFROM users AS u\nJOIN kyc AS k ON …'],
      why: '2,916 rows for 2,562 people, because some users submitted more than once. When these two numbers differ, SUM and COUNT(*) are no longer about people.',
      wrong: [{ code: 'SELECT COUNT(*) AS joined_rows, COUNT(u.user_id) AS users FROM users AS u JOIN kyc AS k ON k.user_id = u.user_id', note: 'users counted more than once' }],
      similar: { prompt: 'Join [[users]] to [[trades]] on [[user_id]]. Show the number of rows after the join, and the number of different users.', starter: '', solution: 'SELECT COUNT(*) AS joined_rows, COUNT(DISTINCT u.user_id) AS users FROM users AS u JOIN trades AS t ON t.user_id = u.user_id', why: 'The grain changed from one row per user to one row per trade.', wrong: [{ code: 'SELECT COUNT(*) AS joined_rows, COUNT(u.user_id) AS users FROM users AS u JOIN trades AS t ON t.user_id = u.user_id', note: 'users counted more than once' }] } },

    { id: 's11-e4', skill: 'jointraps', level: 'supported', title: 'Sent, or reached?',
      prompt: `For each push campaign, show the campaign [[name]], the number of notifications as [[sends]], and the number of different people as [[people]].

Which campaign was sent twice to some people?`,
      starter: '',
      solution: 'SELECT c.name,\n  COUNT(*) AS sends,\n  COUNT(DISTINCT s.user_id) AS people\nFROM push_sends AS s\nJOIN push_campaigns AS c ON c.campaign_id = s.campaign_id\nGROUP BY c.name',
      hints: ['The name is in push_campaigns. Its campaign_id is unique, so this join is safe.', 'Group by the name. Then count rows, and count people once.', 'CODE\nSELECT c.name, COUNT(*) AS sends, COUNT(DISTINCT …) AS people\nFROM push_sends AS s\nJOIN push_campaigns AS c ON …\nGROUP BY …'],
      why: 'Only [[payday_may]] differs: 520 sends to 458 people. Its open rate from session 7 was a rate per notification, not per person.',
      wrong: [{ code: 'SELECT c.name, COUNT(*) AS sends, COUNT(s.user_id) AS people FROM push_sends AS s JOIN push_campaigns AS c ON c.campaign_id = s.campaign_id GROUP BY c.name', note: 'people counted more than once' }],
      similar: { prompt: 'For each [[sector]] of [[instruments]], show the number of [[trades]] and the number of different [[traders]].', starter: '', solution: 'SELECT i.sector, COUNT(*) AS trades, COUNT(DISTINCT t.user_id) AS traders FROM trades AS t JOIN instruments AS i ON i.instrument_id = t.instrument_id GROUP BY i.sector', why: 'instrument_id is unique in instruments, so the join adds no rows.', wrong: [{ code: 'SELECT i.sector, COUNT(*) AS trades, COUNT(t.user_id) AS traders FROM trades AS t JOIN instruments AS i ON i.instrument_id = t.instrument_id GROUP BY i.sector', note: 'traders counted more than once' }] } },

    { id: 's11-e5', skill: 'jointraps', level: 'fix', title: 'A total that is almost five times too high',
      says: { from: 'Tito', text: 'Now you have seen the most expensive mistake in SQL. It gives no error, only a wonderful number.' },
      prompt: `This should show the total of **completed rupiah** deposits (without test deposits) made by **users who have traded**. It returns Rp13.3 billion, while the whole company received Rp3.66 billion.

Find the cause and fix it.`,
      starter: "SELECT SUM(d.amount) AS total_idr\nFROM deposits AS d\nJOIN trades AS t ON t.user_id = d.user_id\nWHERE d.status = 'completed'\n  AND d.currency = 'IDR'\n  AND d.amount <> 999999999",
      solution: "SELECT SUM(amount) AS total_idr\nFROM deposits\nWHERE status = 'completed'\n  AND currency = 'IDR'\n  AND amount <> 999999999\n  AND user_id IN (SELECT user_id FROM trades)",
      hints: ['A user made one deposit and ten trades. How often is that deposit in the joined result?', 'You do not need a column from trades. You only need to know whether the user is in it.', 'CODE\nFROM deposits\nWHERE …\n  AND user_id IN (SELECT … FROM trades)'],
      why: 'The right total is Rp2,807,650,000. [[SUM(DISTINCT amount)]] looks like a quick fix, but it is wrong too: two real deposits of 100,000 would count as one.',
      wrong: [{ code: "SELECT SUM(DISTINCT d.amount) AS total_idr FROM deposits AS d JOIN trades AS t ON t.user_id = d.user_id WHERE d.status = 'completed' AND d.currency = 'IDR' AND d.amount <> 999999999", note: 'equal amounts counted once' }, { code: "SELECT SUM(amount) AS total_idr FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999", note: 'everyone, not only traders' }],
      similar: { prompt: 'This should show the total [[fee_idr]] paid by users who **opened at least one push**. It is too high. Fix it.', starter: 'SELECT SUM(t.fee_idr) AS fees\nFROM trades AS t\nJOIN push_sends AS s ON s.user_id = t.user_id\nWHERE s.opened_at IS NOT NULL', solution: 'SELECT SUM(fee_idr) AS fees FROM trades WHERE user_id IN (SELECT user_id FROM push_sends WHERE opened_at IS NOT NULL)', why: 'The query inside the brackets can have its own WHERE.', wrong: [{ code: 'SELECT SUM(fee_idr) AS fees FROM trades WHERE user_id IN (SELECT user_id FROM push_sends)', note: 'includes users who never opened one' }] } },

    { id: 's11-e6', skill: 'jointraps', level: 'independent', title: 'The join that loses rows',
      prompt: `To turn dollars into rupiah, you join deposits to [[fx_rates]] on the day and the currency. But some days have no rate.

Show [[deposit_id]] and [[created_at]] for **USD** deposits (any status) that find **no rate**. Match [[rate_date]] with [[CAST(created_at AS DATE)]].`,
      starter: '',
      solution: "SELECT d.deposit_id, d.created_at\nFROM deposits AS d\nLEFT JOIN fx_rates AS r\n  ON r.currency = d.currency\n  AND r.rate_date = CAST(d.created_at AS DATE)\nWHERE d.currency = 'USD'\n  AND r.rate_date IS NULL",
      hints: ['"No match" was the last pattern of session 9.', 'Use LEFT JOIN with two conditions in ON: same currency and same day. Then keep rows without a rate.', "CODE\nLEFT JOIN fx_rates AS r\n  ON r.currency = d.currency\n  AND r.rate_date = CAST(d.created_at AS DATE)\nWHERE d.currency = 'USD'\n  AND r.rate_date IS …"],
      why: '27 of our 100 USD deposits were made at a weekend, when no rate is published. A normal JOIN would drop them all, and the dollar total would be too low. The usual fix is to use the last rate before the weekend.',
      wrong: [{ code: "SELECT d.deposit_id, d.created_at FROM deposits AS d JOIN fx_rates AS r ON r.currency = d.currency AND r.rate_date = CAST(d.created_at AS DATE) WHERE d.currency = 'USD'", note: 'the ones that do have a rate' }, { code: 'SELECT d.deposit_id, d.created_at FROM deposits AS d LEFT JOIN fx_rates AS r ON r.currency = d.currency AND r.rate_date = CAST(d.created_at AS DATE) WHERE r.rate_date IS NULL', note: 'rupiah deposits included' }],
      similar: { prompt: 'Show [[user_id]] for users with an **approved** identity check and **no deposit record**.', starter: '', solution: "SELECT k.user_id FROM kyc AS k LEFT JOIN deposits AS d ON d.user_id = k.user_id WHERE k.status = 'approved' AND d.user_id IS NULL", why: 'Each user has at most one approved check, so nobody appears twice.', wrong: [{ code: 'SELECT k.user_id FROM kyc AS k LEFT JOIN deposits AS d ON d.user_id = k.user_id WHERE d.user_id IS NULL', note: 'rejected and pending checks included' }] } },
  ],

  apply: {
    exercise: { id: 's11-a1', skill: 'jointraps', level: 'independent', title: "Maya's real number",
      says: { from: 'Maya', text: 'Rp3,091,100,000. Less exciting, but Sari will not laugh at me.' },
      prompt: `Give Maya the right numbers for **people who received at least one push**. In one row, show:

- [[depositors]]: how many different people made a deposit
- [[total_idr]]: how much they put in

Use **completed rupiah** deposits without the 999,999,999 test deposits.`,
      starter: '',
      solution: "SELECT COUNT(DISTINCT user_id) AS depositors,\n  SUM(amount) AS total_idr\nFROM deposits\nWHERE status = 'completed'\n  AND currency = 'IDR'\n  AND amount <> 999999999\n  AND user_id IN (SELECT user_id FROM push_sends)",
      hints: ['Do you need a column from push_sends, or only a yes or no?', 'Keep one row per deposit. Use a list of user_ids in WHERE.', 'CODE\n  AND user_id IN (SELECT user_id FROM …)'],
      why: '705 people put in Rp3,091,100,000. Maya\'s Rp7.1 billion counted each deposit once for every push its owner received. Note the words: these people received a push **and** deposited. We have not shown that the push was the reason.',
      wrong: [{ code: "SELECT COUNT(DISTINCT d.user_id) AS depositors, SUM(d.amount) AS total_idr FROM deposits AS d JOIN push_sends AS s ON s.user_id = d.user_id WHERE d.status = 'completed' AND d.currency = 'IDR' AND d.amount <> 999999999", note: 'deposits multiplied by pushes' }],
      similar: { prompt: 'In one row, show the number of [[trades]] and the total [[fees]] for users who came from [[referral]].', starter: '', solution: "SELECT COUNT(*) AS trades, SUM(fee_idr) AS fees FROM trades WHERE user_id IN (SELECT user_id FROM users WHERE signup_channel = 'referral')", why: 'Here a join with users is safe as well, because user_id is unique in users.', wrong: [{ code: 'SELECT COUNT(*) AS trades, SUM(fee_idr) AS fees FROM trades', note: 'all users' }] } },
    explain: {
      prompt: `Explain to Maya in 3 sentences how her total became bigger than the company's. Use the word "row".`,
      model: `Each push notification is one row, and many people received several. When you join deposits to pushes, a deposit is repeated once for every push that person got, so someone with one deposit and six pushes has six rows. The sum then counted the same money six times.` },
  },

  recall: [
    { id: 's11-r1', skill: 'jointraps', q: 'What is the grain of a table?', options: ['Its number of rows', 'What one row stands for', 'Its first column'], answer: 1, why: 'For example: one row is one deposit record.' },
    { id: 's11-r2', skill: 'jointraps', q: 'A user has 3 deposits and 4 trades. You join the two tables on user_id. How many rows for this user?', options: ['4', '7', '12'], answer: 2, why: 'Every deposit is paired with every trade: 3 × 4.' },
    { id: 's11-r3', skill: 'jointraps', q: 'When can a join NOT add rows?', options: ['When the key is unique in the table you bring in', 'When both tables are small', 'When you use LEFT JOIN'], answer: 0, why: 'One match at most means one row at most. LEFT JOIN can multiply rows too.' },
    { id: 's11-r4', skill: 'jointraps', q: 'You only need to know whether a user has traded. What is safest?', options: ['JOIN trades', '[[user_id IN (SELECT user_id FROM trades)]]', '[[SUM(DISTINCT …)]]'], answer: 1, why: 'It answers yes or no, and never repeats a row.' },
    { id: 's11-r5', skill: 'jointraps', q: 'Why is [[SUM(DISTINCT amount)]] a bad fix for doubled deposits?', options: ['It is slow', 'Two real deposits with the same amount would count once', 'It returns text'], answer: 1, why: 'Many people deposit round numbers such as 100,000.' },
    { id: 's11-r6', skill: 'jointraps', q: 'What do you check before and after every join?', options: ['The number of rows', 'The column names', 'The sorting'], answer: 0, why: 'More rows than expected means multiplied. Fewer means lost.' },
  ],

  facts: [
    { sql: "SELECT round(sum(amount) / 1e9, 1) FROM deposits d JOIN push_sends s USING (user_id) WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999", is: 7.1 },
    { sql: "SELECT round(sum(amount) / 1e9, 2) FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999", is: 3.66 },
    { sql: "SELECT round(sum(amount) / 1e9, 1) FROM deposits d JOIN trades t USING (user_id) WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999", is: 13.3 },
    { sql: "SELECT sum(amount) FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 AND user_id IN (SELECT user_id FROM trades)", is: 2807650000 },
    { sql: "SELECT sum(amount) FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 AND user_id IN (SELECT user_id FROM push_sends)", is: 3091100000 },
    { sql: "SELECT count(DISTINCT user_id) FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 AND user_id IN (SELECT user_id FROM push_sends)", is: 705 },
    { sql: 'SELECT count(DISTINCT reference) FROM deposits', is: 2498 },
    { sql: 'SELECT count(*) FROM (SELECT reference FROM deposits GROUP BY 1 HAVING count(*) > 1)', is: 39 },
    { sql: 'SELECT max(n) FROM (SELECT count(*) AS n FROM deposits GROUP BY reference)', is: 2 },
    { sql: 'SELECT count(DISTINCT ticker) FROM instruments', is: 29 },
    { sql: 'SELECT count(*) FROM users JOIN kyc USING (user_id)', is: 2916 },
    { sql: 'SELECT count(DISTINCT user_id) FROM kyc', is: 2562 },
    { sql: "SELECT count(DISTINCT user_id) FROM push_sends JOIN push_campaigns USING (campaign_id) WHERE name = 'payday_may'", is: 458 },
    { sql: "SELECT count(*) FROM push_sends JOIN push_campaigns USING (campaign_id) WHERE name = 'payday_may'", is: 520 },
    { sql: "SELECT count(*) FROM deposits WHERE currency = 'USD'", is: 100 },
    { sql: "SELECT count(*) FROM deposits WHERE currency = 'USD' AND CAST(created_at AS DATE) NOT IN (SELECT rate_date FROM fx_rates WHERE currency = 'USD')", is: 27 },
    { sql: "SELECT count(*) FROM deposits WHERE currency = 'USD' AND CAST(created_at AS DATE) NOT IN (SELECT rate_date FROM fx_rates WHERE currency = 'USD') AND isodow(created_at) < 6", is: 0 },
    { sql: "SELECT max(n) FROM (SELECT count(*) AS n FROM kyc WHERE status = 'approved' GROUP BY user_id)", is: 1 },
  ],

  cheats: [
    { title: 'Is a key unique?', code: 'SELECT COUNT(*) AS all_rows,\n  COUNT(DISTINCT user_id) AS different\nFROM trades', note: 'Equal numbers: safe to join on. Different: rows will multiply.' },
    { title: 'Find duplicates', code: 'SELECT reference, COUNT(*) AS copies\nFROM deposits\nGROUP BY reference\nHAVING COUNT(*) > 1', note: 'Works for any key.' },
    { title: 'Filter by another table', code: 'WHERE user_id IN (SELECT user_id FROM trades)', note: 'Answers yes or no, so it never multiplies rows.' },
  ],
});
