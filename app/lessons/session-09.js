// Session 9. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Formatting inside text: **bold**, [[code]], a blank line starts a new paragraph, "- " starts a list item.
lesson({
  id: 9,
  title: 'Joining two tables',
  case: 'Nobody left to remind',
  goal: 'combine two tables, and choose whether rows without a match stay or go.',

  story: {
    from: 'Maya', role: 'Growth',
    text: 'I want to remind people who signed up but never made a deposit. I asked for "users with their deposits", and everyone on the list has already deposited. Where are the people I am looking for?',
    thanks: 'Oh, I asked for the wrong list! Now I have the people I was looking for, and I can plan the reminder.',
  },

  learn: [
    { type: 'text', md: `Users are in one table and deposits in another. A **join** puts them side by side.

To match rows, you need a column that both tables share. Here it is [[user_id]]. A column used for matching is called a **key**.` },
    { type: 'example', title: 'Each deposit with the city of its user', lang: 'sql',
      code: `SELECT d.deposit_id, u.city, d.amount
FROM deposits AS d
JOIN users AS u ON u.user_id = d.user_id
LIMIT 50`,
      steps: [
        ['FROM deposits AS d', 'Start with deposits, and give the table a short name: d.'],
        ['JOIN users AS u', 'Bring in the second table, called u.'],
        ['ON u.user_id = d.user_id', 'The matching rule: rows belong together when the user_id is the same.'],
        ['d.amount', 'The amount from deposits. The short name says which table a column comes from.'],
      ] },
    { type: 'text', md: `**Two kinds of join**

- [[JOIN]] (or [[INNER JOIN]], the same thing) keeps only rows that have a match in **both** tables.
- [[LEFT JOIN]] keeps **every** row of the first table. When there is no match, the columns from the second table are NULL.` },
    { type: 'visual', spec: { kind: 'join', title: 'INNER JOIN leaves out users without a deposit', type: 'inner',
      left: { name: 'users', sql: 'SELECT user_id, device FROM users WHERE user_id IN (1, 2, 4, 25) ORDER BY user_id' },
      right: { name: 'deposits', sql: 'SELECT deposit_id, user_id, amount FROM deposits WHERE user_id IN (1, 2, 4, 25) ORDER BY deposit_id' },
      leftKey: 'user_id', rightKey: 'user_id', keep: { left: ['user_id', 'device'], right: ['deposit_id', 'amount'] },
      ending: 'User 1 has disappeared, and nothing warns you.' } },
    { type: 'visual', spec: { kind: 'join', title: 'LEFT JOIN keeps everyone', type: 'left',
      left: { name: 'users', sql: 'SELECT user_id, device FROM users WHERE user_id IN (1, 2, 4, 25) ORDER BY user_id' },
      right: { name: 'deposits', sql: 'SELECT deposit_id, user_id, amount FROM deposits WHERE user_id IN (1, 2, 4, 25) ORDER BY deposit_id' },
      leftKey: 'user_id', rightKey: 'user_id', keep: { left: ['user_id', 'device'], right: ['deposit_id', 'amount'] },
      ending: 'User 1 is still here, with NULL for the deposit.' } },
    { type: 'text', md: `**Finding what is missing**

A LEFT JOIN marks missing matches with NULL. So you can ask for exactly those rows:

CODE
FROM users AS u
LEFT JOIN deposits AS d ON d.user_id = u.user_id
WHERE d.user_id IS NULL

**One trap with LEFT JOIN**

A test on the second table in WHERE removes the NULL rows again, because NULL is never equal to anything. If you want "all users, with their completed deposits", put the test in ON:

CODE
LEFT JOIN deposits AS d
  ON d.user_id = u.user_id
  AND d.status = 'completed'` },
    { type: 'whatif', title: 'you switch the type of join?',
      ask: 'There are 156 users written as "Denpasar". Which join gives fewer different users, and why does LEFT JOIN still give more than 156 rows?',
      template: "SELECT u.user_id, d.deposit_id, d.amount\nFROM users AS u\n{{join}} deposits AS d ON d.user_id = u.user_id\nWHERE u.city = '{{city}}'",
      controls: [
        { name: 'join', label: 'Join', type: 'choice', value: 'JOIN', options: [{ label: 'JOIN', value: 'JOIN' }, { label: 'LEFT JOIN', value: 'LEFT JOIN' }] },
        { name: 'city', label: 'City', type: 'choice', value: 'Denpasar', options: [{ label: 'Denpasar', value: 'Denpasar' }, { label: 'Medan', value: 'Medan' }, { label: 'Bandung', value: 'Bandung' }] },
      ] },
    { type: 'work', md: `Growth questions are often about people who did **not** do something: no deposit, no trade, no visit. They are missing from the action table, so only a LEFT JOIN that starts from [[users]] can show them.` },
    { type: 'bigquery', md: `Joins work the same way in BigQuery. Two practical notes:

- Table names are long there, such as [[\`project.dataset.users\`]], so short names like [[AS u]] matter even more.
- When both key columns have the same name, both databases accept [[USING (user_id)]] instead of [[ON u.user_id = d.user_id]].` },
  ],

  practice: [
    { id: 's9-e1', skill: 'joins', level: 'guided', title: 'Put a name to the number',
      prompt: `The [[trades]] table only has an [[instrument_id]]. Show [[trade_id]], [[ticker]] and [[quantity]] for every trade.`,
      starter: 'SELECT t.trade_id, i.ticker, t.quantity\nFROM trades AS t\nJOIN instruments AS i ON ____ = ____',
      solution: 'SELECT t.trade_id, i.ticker, t.quantity\nFROM trades AS t\nJOIN instruments AS i ON i.instrument_id = t.instrument_id',
      hints: ['Which column exists in both tables?', 'Write the key twice, once with each short name.', 'CODE\nJOIN instruments AS i ON i.instrument_id = t.…'],
      why: 'Still 3,208 rows, one per trade. Every trade has exactly one instrument, so no rows appeared or disappeared.',
      wrong: [{ code: 'SELECT t.trade_id, i.ticker, t.quantity FROM trades AS t JOIN instruments AS i ON i.instrument_id = t.trade_id', note: 'wrong key' }],
      similar: { prompt: 'Show [[send_id]], the campaign [[name]] and [[user_id]] for every row in [[push_sends]].', starter: '', solution: 'SELECT s.send_id, c.name, s.user_id FROM push_sends AS s JOIN push_campaigns AS c ON c.campaign_id = s.campaign_id', why: 'The key here is campaign_id.', wrong: [{ code: 'SELECT s.send_id, c.name, s.user_id FROM push_sends AS s JOIN push_campaigns AS c ON c.campaign_id = s.send_id', note: 'wrong key' }] } },

    { id: 's9-e2', skill: 'joins', level: 'guided', title: 'Join, then filter',
      prompt: 'Show [[deposit_id]], [[city]] and [[amount]] for **completed USD** deposits.',
      starter: "SELECT d.deposit_id, u.city, d.amount\nFROM deposits AS d\n____ users AS u ON ____\nWHERE d.currency = '____'\n  AND d.status = '____'",
      solution: "SELECT d.deposit_id, u.city, d.amount\nFROM deposits AS d\nJOIN users AS u ON u.user_id = d.user_id\nWHERE d.currency = 'USD'\n  AND d.status = 'completed'",
      hints: ['The city is in users. Everything else is in deposits.', 'JOIN comes after FROM. WHERE comes after the join.', 'CODE\nJOIN users AS u ON u.user_id = d.user_id'],
      why: 'Every deposit has a user, so JOIN loses nothing here.',
      wrong: [{ code: "SELECT d.deposit_id, u.city, d.amount FROM deposits AS d JOIN users AS u ON u.user_id = d.user_id WHERE d.currency = 'USD'", note: 'status forgotten' }],
      similar: { prompt: 'Show [[kyc_id]], [[city]] and [[reject_reason]] for **rejected** identity checks.', starter: '', solution: "SELECT k.kyc_id, u.city, k.reject_reason FROM kyc AS k JOIN users AS u ON u.user_id = k.user_id WHERE k.status = 'rejected'", why: 'Start from the table with the rows you want, then bring in the extra column.', wrong: [{ code: 'SELECT k.kyc_id, u.city, k.reject_reason FROM kyc AS k JOIN users AS u ON u.user_id = k.user_id', note: 'not filtered' }] } },

    { id: 's9-e3', skill: 'joins', level: 'supported', title: 'Everyone, with or without a deposit',
      prompt: 'For users whose city is written as [[Denpasar]], show [[user_id]] and [[deposit_id]]. Users **without** a deposit must appear too, with an empty deposit_id.',
      starter: '',
      solution: "SELECT u.user_id, d.deposit_id\nFROM users AS u\nLEFT JOIN deposits AS d ON d.user_id = u.user_id\nWHERE u.city = 'Denpasar'",
      hints: ['Which table has everyone? Start from that one.', 'Use the join that keeps every row of the first table.', 'CODE\nFROM users AS u\nLEFT JOIN deposits AS d ON …\nWHERE u.city = …'],
      why: 'There are 238 rows for 156 users: some users have several deposits, so they appear several times. With JOIN you would see only 134 rows.',
      wrong: [{ code: "SELECT u.user_id, d.deposit_id FROM users AS u JOIN deposits AS d ON d.user_id = u.user_id WHERE u.city = 'Denpasar'", note: 'users without a deposit are lost' }, { code: "SELECT u.user_id, d.deposit_id FROM deposits AS d LEFT JOIN users AS u ON d.user_id = u.user_id WHERE u.city = 'Denpasar'", note: 'started from the wrong table' }],
      similar: { prompt: 'For users who came from [[partner]], show [[user_id]] and [[trade_id]]. Users without a trade must appear too.', starter: '', solution: "SELECT u.user_id, t.trade_id FROM users AS u LEFT JOIN trades AS t ON t.user_id = u.user_id WHERE u.signup_channel = 'partner'", why: 'Start from the table that has everyone.', wrong: [{ code: "SELECT u.user_id, t.trade_id FROM users AS u JOIN trades AS t ON t.user_id = u.user_id WHERE u.signup_channel = 'partner'", note: 'users without a trade are lost' }] } },

    { id: 's9-e4', skill: 'joins', level: 'supported', title: 'Join, then group',
      prompt: 'For each [[asset_type]] ([[stock]] or [[etf]]), show the number of [[trades]] and the number of different [[traders]].',
      starter: '',
      solution: 'SELECT i.asset_type,\n  COUNT(*) AS trades,\n  COUNT(DISTINCT t.user_id) AS traders\nFROM trades AS t\nJOIN instruments AS i ON i.instrument_id = t.instrument_id\nGROUP BY i.asset_type',
      hints: ['The asset type is in instruments. The trades are in trades.', 'Join first, then GROUP BY as in session 6. People need DISTINCT.', 'CODE\nSELECT i.asset_type, COUNT(*) AS trades, COUNT(DISTINCT …) AS traders\nFROM trades AS t\nJOIN instruments AS i ON …\nGROUP BY …'],
      why: 'After a join, you can group by a column from either table.',
      wrong: [{ code: 'SELECT i.asset_type, COUNT(*) AS trades, COUNT(t.user_id) AS traders FROM trades AS t JOIN instruments AS i ON i.instrument_id = t.instrument_id GROUP BY i.asset_type', note: 'traders counted more than once' }],
      similar: { prompt: 'For each [[market]] (ID or US), show the number of [[trades]] and the total [[fee_idr]] as [[total_fees]].', starter: '', solution: 'SELECT i.market, COUNT(*) AS trades, SUM(t.fee_idr) AS total_fees FROM trades AS t JOIN instruments AS i ON i.instrument_id = t.instrument_id GROUP BY i.market', why: 'Join to get the label, then group by it.', wrong: [{ code: 'SELECT i.market, COUNT(*) AS trades, AVG(t.fee_idr) AS total_fees FROM trades AS t JOIN instruments AS i ON i.instrument_id = t.instrument_id GROUP BY i.market', note: 'average instead of total' }] } },

    { id: 's9-e5', skill: 'joins', level: 'fix', title: 'The people who are not on the list',
      says: { from: 'Tito', text: 'Good. The people who did nothing are often the most interesting ones, and a normal join hides them.' },
      prompt: `This should show every user from [[partner]] with their number of deposits, **including users with 0**. The zeros are missing. Fix it.`,
      starter: "SELECT u.user_id, COUNT(*) AS deposits\nFROM users AS u\nJOIN deposits AS d ON d.user_id = u.user_id\nWHERE u.signup_channel = 'partner'\nGROUP BY u.user_id",
      solution: "SELECT u.user_id, COUNT(d.deposit_id) AS deposits\nFROM users AS u\nLEFT JOIN deposits AS d ON d.user_id = u.user_id\nWHERE u.signup_channel = 'partner'\nGROUP BY u.user_id",
      hints: ['There are two problems. First: which join keeps users without a deposit?', 'Second: such a user has one row, with an empty deposit. What does COUNT(*) say about one row? Which COUNT skips NULLs?', 'CODE\nSELECT u.user_id, COUNT(d.…) AS deposits\nFROM users AS u\nLEFT JOIN …'],
      why: 'INNER JOIN hides people who did nothing. After a LEFT JOIN, count a column from the second table, or everyone without a deposit gets a 1.',
      wrong: [{ code: "SELECT u.user_id, COUNT(*) AS deposits FROM users AS u LEFT JOIN deposits AS d ON d.user_id = u.user_id WHERE u.signup_channel = 'partner' GROUP BY u.user_id", note: 'zeros are counted as 1' }, { code: "SELECT u.user_id, COUNT(d.deposit_id) AS deposits FROM users AS u JOIN deposits AS d ON d.user_id = u.user_id WHERE u.signup_channel = 'partner' GROUP BY u.user_id", note: 'users without a deposit are lost' }],
      similar: { prompt: 'This should show every **instrument** with its number of trades, including instruments with 0. Fix it.', starter: 'SELECT i.instrument_id, COUNT(*) AS trades\nFROM instruments AS i\nJOIN trades AS t ON t.instrument_id = i.instrument_id\nGROUP BY i.instrument_id', solution: 'SELECT i.instrument_id, COUNT(t.trade_id) AS trades FROM instruments AS i LEFT JOIN trades AS t ON t.instrument_id = i.instrument_id GROUP BY i.instrument_id', why: 'One old listing has no trades at all. Now you can see it.', wrong: [{ code: 'SELECT i.instrument_id, COUNT(*) AS trades FROM instruments AS i LEFT JOIN trades AS t ON t.instrument_id = i.instrument_id GROUP BY i.instrument_id', note: 'zero is counted as 1' }] } },

    { id: 's9-e6', skill: 'joins', level: 'independent', title: "Maya's reminder list",
      prompt: 'Show [[user_id]] and [[signup_channel]] for users who have **no deposit record at all**.',
      starter: '',
      solution: 'SELECT u.user_id, u.signup_channel\nFROM users AS u\nLEFT JOIN deposits AS d ON d.user_id = u.user_id\nWHERE d.user_id IS NULL',
      hints: ['Keep every user first. Then ask who has no match.', 'After a LEFT JOIN, users without a deposit have NULL in every column of deposits.', 'CODE\nFROM users AS u\nLEFT JOIN deposits AS d ON …\nWHERE d.user_id IS …'],
      why: 'That is 2,008 of our 3,000 users. This pattern, LEFT JOIN plus IS NULL, answers every "who has not…" question.',
      wrong: [{ code: 'SELECT u.user_id, u.signup_channel FROM users AS u JOIN deposits AS d ON d.user_id = u.user_id WHERE d.user_id IS NULL', note: 'finds nobody' }, { code: 'SELECT u.user_id, u.signup_channel FROM users AS u LEFT JOIN deposits AS d ON d.user_id = u.user_id', note: 'everyone is still there' }],
      similar: { prompt: 'Show [[user_id]] and [[device]] for users who have **never traded**.', starter: '', solution: 'SELECT u.user_id, u.device FROM users AS u LEFT JOIN trades AS t ON t.user_id = u.user_id WHERE t.user_id IS NULL', why: 'Same pattern, other table.', wrong: [{ code: 'SELECT u.user_id, u.device FROM users AS u LEFT JOIN trades AS t ON t.user_id = u.user_id WHERE t.user_id IS NOT NULL', note: 'the opposite' }] } },
  ],

  apply: {
    exercise: { id: 's9-a1', skill: 'joins', level: 'independent', title: 'Which channel brings depositors?',
      says: { from: 'Maya', text: 'I pay for the two channels that do worst? I need to sit down for a moment.' },
      prompt: `For each [[signup_channel]], show:

- [[users]]: all users from that channel
- [[depositors]]: users with at least one **completed** deposit
- [[rate]]: the percentage of users who are depositors, 1 decimal

All users must count, also those without a deposit.`,
      starter: '',
      solution: "SELECT u.signup_channel,\n  COUNT(DISTINCT u.user_id) AS users,\n  COUNT(DISTINCT d.user_id) AS depositors,\n  ROUND(100.0 * COUNT(DISTINCT d.user_id) / COUNT(DISTINCT u.user_id), 1) AS rate\nFROM users AS u\nLEFT JOIN deposits AS d\n  ON d.user_id = u.user_id\n  AND d.status = 'completed'\nGROUP BY u.signup_channel",
      hints: ['Start from users and keep everyone. Where must the test on status go?', 'A user with five deposits has five rows now, so both counts need DISTINCT.', "CODE\nFROM users AS u\nLEFT JOIN deposits AS d\n  ON d.user_id = u.user_id\n  AND d.status = '…'\nGROUP BY …"],
      why: 'Referral is best at 43.0%. Paid social reaches 22.9% and influencers 17.6%. Maya pays for the two channels that do worst. That is worth a conversation, but not yet a conclusion: these people may simply be different.',
      wrong: [{ code: "SELECT u.signup_channel, COUNT(DISTINCT u.user_id) AS users, COUNT(DISTINCT d.user_id) AS depositors, ROUND(100.0 * COUNT(DISTINCT d.user_id) / COUNT(DISTINCT u.user_id), 1) AS rate FROM users AS u LEFT JOIN deposits AS d ON d.user_id = u.user_id WHERE d.status = 'completed' GROUP BY u.signup_channel", note: 'the test in WHERE removes users without a deposit' }, { code: "SELECT u.signup_channel, COUNT(*) AS users, COUNT(DISTINCT d.user_id) AS depositors, ROUND(100.0 * COUNT(DISTINCT d.user_id) / COUNT(*), 1) AS rate FROM users AS u LEFT JOIN deposits AS d ON d.user_id = u.user_id AND d.status = 'completed' GROUP BY u.signup_channel", note: 'rows counted as users' }],
      similar: { prompt: 'For each [[device]], show [[users]], [[buyers]] (users with at least one trade where [[side]] is [[buy]]) and [[rate]] (percentage, 1 decimal). All users must count.', starter: '', solution: "SELECT u.device, COUNT(DISTINCT u.user_id) AS users, COUNT(DISTINCT t.user_id) AS buyers, ROUND(100.0 * COUNT(DISTINCT t.user_id) / COUNT(DISTINCT u.user_id), 1) AS rate FROM users AS u LEFT JOIN trades AS t ON t.user_id = u.user_id AND t.side = 'buy' GROUP BY u.device", why: 'A condition on the second table goes in ON, so that nobody disappears.', wrong: [{ code: "SELECT u.device, COUNT(DISTINCT u.user_id) AS users, COUNT(DISTINCT t.user_id) AS buyers, ROUND(100.0 * COUNT(DISTINCT t.user_id) / COUNT(DISTINCT u.user_id), 1) AS rate FROM users AS u JOIN trades AS t ON t.user_id = u.user_id AND t.side = 'buy' GROUP BY u.device", note: 'everyone is a buyer' }] } },
    explain: {
      prompt: `Explain to Maya in 2 or 3 sentences why "users with their deposits" showed nobody she could remind. Use the words INNER JOIN and LEFT JOIN.`,
      model: `The first list used an INNER JOIN, which keeps only users who have a match in the deposits table. The people you want have no deposit, so there is nothing to match and they drop out. A LEFT JOIN that starts from users keeps everyone, and then I select the users whose deposit is empty.` },
  },

  recall: [
    { id: 's9-r1', skill: 'joins', q: 'You need all users, also those without a trade. Which join?', options: ['[[users JOIN trades]]', '[[users LEFT JOIN trades]]', '[[trades LEFT JOIN users]]'], answer: 1, why: 'LEFT JOIN keeps every row of the first table, so users must come first.' },
    { id: 's9-r2', skill: 'joins', q: 'After a LEFT JOIN, what do you see when there is no match?', options: ['0', 'NULL', 'The row is gone'], answer: 1, why: 'The columns from the second table are empty.' },
    { id: 's9-r3', skill: 'joins', q: 'How do you find users who never deposited?', options: ['JOIN, then WHERE amount = 0', 'LEFT JOIN, then WHERE d.user_id IS NULL', "WHERE status = 'never'"], answer: 1, why: 'Keep everyone first, then ask who has no match.' },
    { id: 's9-r4', skill: 'joins', q: "[[LEFT JOIN deposits d … WHERE d.status = 'completed']]: what happens to users without a deposit?", options: ['They stay, with NULL', 'They are removed'], answer: 1, why: 'NULL is not equal to completed. Put the test in ON to keep them.' },
    { id: 's9-r5', skill: 'joins', q: 'After a LEFT JOIN, which count gives 0 for users without a deposit?', options: ['[[COUNT(*)]]', '[[COUNT(d.deposit_id)]]'], answer: 1, why: 'COUNT(*) counts the row itself, so it gives 1. COUNT of a column skips NULL.' },
    { id: 's9-r6', skill: 'joins', q: 'What is a key?', options: ['The first column of a table', 'A column used to match rows between tables', 'A password'], answer: 1, why: 'For example user_id, which appears in users, deposits and trades.' },
  ],

  facts: [
    { sql: 'SELECT count(*) FROM trades t JOIN instruments i USING (instrument_id)', is: 3208 },
    { sql: "SELECT count(*) FROM users WHERE city = 'Denpasar'", is: 156 },
    { sql: "SELECT count(*) FROM users u LEFT JOIN deposits d USING (user_id) WHERE u.city = 'Denpasar'", is: 238 },
    { sql: "SELECT count(*) FROM users u JOIN deposits d USING (user_id) WHERE u.city = 'Denpasar'", is: 134 },
    { sql: 'SELECT count(*) FROM users u LEFT JOIN deposits d ON d.user_id = u.user_id WHERE d.user_id IS NULL', is: 2008 },
    { sql: 'SELECT count(*) FROM instruments i LEFT JOIN trades t USING (instrument_id) WHERE t.trade_id IS NULL', is: 1 },
    { sql: "SELECT round(100.0 * count(DISTINCT d.user_id) / count(DISTINCT u.user_id), 1) FROM users u LEFT JOIN deposits d ON d.user_id = u.user_id AND d.status = 'completed' WHERE signup_channel = 'referral'", is: 43 },
    { sql: "SELECT round(100.0 * count(DISTINCT d.user_id) / count(DISTINCT u.user_id), 1) FROM users u LEFT JOIN deposits d ON d.user_id = u.user_id AND d.status = 'completed' WHERE signup_channel = 'paid_social'", is: 22.9 },
    { sql: "SELECT round(100.0 * count(DISTINCT d.user_id) / count(DISTINCT u.user_id), 1) FROM users u LEFT JOIN deposits d ON d.user_id = u.user_id AND d.status = 'completed' WHERE signup_channel = 'influencer'", is: 17.6 },
    { sql: 'SELECT count(*) FROM deposits WHERE user_id = 1', is: 0 },
  ],

  cheats: [
    { title: 'Join two tables', code: 'SELECT d.deposit_id, u.city\nFROM deposits AS d\nJOIN users AS u ON u.user_id = d.user_id', note: 'Keeps only rows with a match in both.' },
    { title: 'Keep everyone', code: "FROM users AS u\nLEFT JOIN deposits AS d\n  ON d.user_id = u.user_id\n  AND d.status = 'completed'", note: 'Tests on the second table go in ON, not in WHERE.' },
    { title: 'Who has not…', code: 'FROM users AS u\nLEFT JOIN deposits AS d ON d.user_id = u.user_id\nWHERE d.user_id IS NULL', note: 'Users without any deposit.' },
  ],
});
