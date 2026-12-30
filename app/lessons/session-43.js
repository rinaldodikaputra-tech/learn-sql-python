// Session 43. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Formatting inside text: **bold**, [[code]], a blank line starts a new paragraph, "- " starts a list item.
lesson({
  id: 43,
  title: 'Extracting the data',
  case: '622 rows, no more and no less',
  goal: 'build one clean table for an analysis, step by step, and prove that each step is right.',

  story: {
    from: 'Tito', role: 'Data team',
    text: 'Your request is clear. So clear that you do not need me: my queue is three weeks long, and you know these tables by now. Write the query yourself. I will review it like the work of any colleague.',
    thanks: 'Reviewed. One row for each person, and every rule is written down. I changed nothing.',
  },

  learn: [
    { type: 'text', md: `An **extraction** is a query that prepares the data for an analysis. It answers no question yet. It makes one clean table that you can trust, and everything after it is easy.

**Today's concept: build it in steps, and count after each step.** Your request already has the number: 622 people. If a step changes this number, you see it at once, and you know which step it was.` },
    { type: 'visual', spec: { kind: 'filter', title: 'Who stays in the test?', table: 'people in experiment 2',
      rowsSql: "SELECT a.user_id, u.email, count(DISTINCT a.variant) AS variants FROM experiment_assignments a JOIN users u USING (user_id) WHERE a.experiment_id = 2 AND a.user_id IN (1400, 1405, 1411, 1469, 1533, 1566) GROUP BY ALL ORDER BY a.user_id",
      conditions: [{ label: 'one variant?', sql: 'variants = 1' }, { label: 'real email?', sql: "email NOT LIKE '%@kancil.test'" }], keepSql: "variants = 1 AND email NOT LIKE '%@kancil.test'", keepLabel: 'in the table?' } },
    { type: 'text', md: `**The plan for our table**

1. [[people]]: one row for each real person in exactly one variant
2. [[first_deposit]]: one row for each person with a completed deposit
3. LEFT JOIN the second to the first, and add [[converted]]

Each step has **one row for each person**. Then a join can never multiply the rows.` },
    { type: 'example', title: 'Step 1, with its check', lang: 'sql',
      code: `WITH people AS (
  SELECT user_id,
    MIN(variant) AS variant,
    MIN(assigned_at) AS assigned_at
  FROM experiment_assignments
  WHERE experiment_id = 2
  GROUP BY user_id
  HAVING COUNT(DISTINCT variant) = 1
)
SELECT COUNT(*) AS all_rows,
  COUNT(DISTINCT user_id) AS people
FROM people`,
      steps: [
        ['GROUP BY user_id', 'One row for each person.'],
        ['MIN(variant)', 'After GROUP BY you must say which value you want. There is only one variant here, so MIN simply takes it.'],
        ['HAVING … = 1', 'Keeps only people who are in exactly one variant.'],
        ['the last SELECT', 'The check. 631 rows and 631 people: 641 minus the 10 in both groups. The 9 test accounts are still in.'],
      ] },
    { type: 'whatif', title: 'you join the deposits directly?',
      ask: 'The table must have 622 rows. Which choice keeps it that way? What happens to the control group and the reminder group in the others?',
      template: `WITH people AS (
  SELECT a.user_id, MIN(a.variant) AS variant
  FROM experiment_assignments AS a
  JOIN users AS u ON u.user_id = a.user_id
  WHERE a.experiment_id = 2 AND u.email NOT LIKE '%@kancil.test'
  GROUP BY a.user_id
  HAVING COUNT(DISTINCT a.variant) = 1
)
SELECT p.variant,
  COUNT(*) AS all_rows,
  COUNT(DISTINCT p.user_id) AS people
FROM people AS p
{{j}}
GROUP BY p.variant`,
      controls: [{ name: 'j', label: 'Join with', type: 'choice', value: "LEFT JOIN deposits AS d ON d.user_id = p.user_id", options: [
        { label: 'all deposits', value: "LEFT JOIN deposits AS d ON d.user_id = p.user_id" },
        { label: 'one row for each person', value: "LEFT JOIN (SELECT user_id, MIN(created_at) AS first_at\n  FROM deposits WHERE status = 'completed'\n  GROUP BY user_id) AS d ON d.user_id = p.user_id" },
        { label: 'the same, but JOIN', value: "JOIN (SELECT user_id, MIN(created_at) AS first_at\n  FROM deposits WHERE status = 'completed'\n  GROUP BY user_id) AS d ON d.user_id = p.user_id" },
      ] }] },
    { type: 'bigquery', md: `The same query works in BigQuery if you write the full table names. Two habits help there. First, save the result as a table of your own with [[CREATE TABLE my_dataset.reminder_test AS SELECT …]]: later steps then read a small table and cost almost nothing. Ask your data team where you may do this. Second, [[ANY_VALUE(variant)]] says more clearly than MIN that every value is the same.` },
    { type: 'work', md: `Write one comment line above each step: what is one row, and how many rows do you expect? A comment in SQL starts with [[--]]. Your reviewer reads these lines first, and so will you, half a year from now.` },
  ],

  practice: [
    { id: 's43-e1', skill: 'cte', level: 'guided', title: 'Step 1: the people',
      prompt: `Build the first step. Show [[user_id]], [[variant]] and [[assigned_at]] for every **real** person (no test emails) who is in **exactly one** variant of experiment 2. One row for each person.`,
      starter: "SELECT a.user_id,\n  MIN(a.variant) AS variant,\n  MIN(a.assigned_at) AS assigned_at\nFROM experiment_assignments AS a\nJOIN users AS u ON u.user_id = a.user_id\nWHERE a.experiment_id = 2\n  AND ____\nGROUP BY ____\nHAVING ____",
      solution: "SELECT a.user_id,\n  MIN(a.variant) AS variant,\n  MIN(a.assigned_at) AS assigned_at\nFROM experiment_assignments AS a\nJOIN users AS u ON u.user_id = a.user_id\nWHERE a.experiment_id = 2\n  AND u.email NOT LIKE '%@kancil.test'\nGROUP BY a.user_id\nHAVING COUNT(DISTINCT a.variant) = 1",
      hints: ['Three gaps: one for test accounts, one for the grain, and one for people in both groups.', 'The email goes into WHERE. The number of variants can only be checked after grouping, so it goes into HAVING.', "CODE\n  AND u.email NOT LIKE '%@kancil.test'\nGROUP BY a.user_id\nHAVING COUNT(DISTINCT a.variant) = …"],
      why: 'Look above your result: 622 rows. That is the number you promised to Tito.',
      wrong: [{ code: "SELECT a.user_id, MIN(a.variant) AS variant, MIN(a.assigned_at) AS assigned_at FROM experiment_assignments AS a JOIN users AS u ON u.user_id = a.user_id WHERE a.experiment_id = 2 AND u.email NOT LIKE '%@kancil.test' GROUP BY a.user_id", note: 'the ten people are silently put into the control group' }, { code: "SELECT a.user_id, MIN(a.variant) AS variant, MIN(a.assigned_at) AS assigned_at FROM experiment_assignments AS a JOIN users AS u ON u.user_id = a.user_id WHERE a.experiment_id = 2 AND NOT u.is_test GROUP BY a.user_id HAVING COUNT(DISTINCT a.variant) = 1", note: 'four test accounts are left' }],
      similar: { prompt: 'Build the same step for **experiment 1**: [[user_id]], [[variant]] and [[assigned_at]] of the real people in exactly one variant.', starter: '', solution: "SELECT a.user_id, MIN(a.variant) AS variant, MIN(a.assigned_at) AS assigned_at FROM experiment_assignments AS a JOIN users AS u ON u.user_id = a.user_id WHERE a.experiment_id = 1 AND u.email NOT LIKE '%@kancil.test' GROUP BY a.user_id HAVING COUNT(DISTINCT a.variant) = 1", why: 'Nobody is in both groups here. Keep the rule anyway: it costs nothing, and it protects you.', wrong: [{ code: "SELECT user_id, variant, assigned_at FROM experiment_assignments WHERE experiment_id = 1", note: 'test accounts are still in' }] } },

    { id: 's43-e2', skill: 'cte', level: 'supported', title: 'Step 2: the first deposit',
      prompt: `Build the second step. For every person with at least one **completed** deposit, show [[user_id]] and [[first_deposit_at]], the time of the first one. One row for each person.`,
      starter: 'SELECT user_id,\n  \nFROM deposits\n',
      solution: "SELECT user_id,\n  MIN(created_at) AS first_deposit_at\nFROM deposits\nWHERE status = 'completed'\nGROUP BY user_id",
      hints: ['You have written this step several times. What is the earliest value of a column?', 'MIN of the time, a filter for the status, and one group for each person.', "CODE\n  MIN(created_at) AS first_deposit_at\nFROM deposits\nWHERE status = '…'\nGROUP BY …"],
      why: 'Duplicated payments do no harm here: the copies have almost the same time, and MIN takes only one.',
      wrong: [{ code: 'SELECT user_id, MIN(created_at) AS first_deposit_at FROM deposits GROUP BY user_id', note: 'a failed deposit can be the first one' }, { code: "SELECT user_id, MIN(loaded_at) AS first_deposit_at FROM deposits WHERE status = 'completed' GROUP BY user_id", note: 'loaded_at is when the record arrived, not when it happened' }],
      similar: { prompt: 'Now the same for trades: [[user_id]] and [[first_trade_at]] in **UTC**. ([[traded_at]] is in Jakarta time, 7 hours ahead.)', starter: '', solution: 'SELECT user_id, MIN(traded_at) - INTERVAL 7 HOUR AS first_trade_at FROM trades GROUP BY user_id', why: 'Convert inside the step. Then nobody can forget it later.', wrong: [{ code: 'SELECT user_id, MIN(traded_at) AS first_trade_at FROM trades GROUP BY user_id', note: 'still Jakarta time' }] } },

    { id: 's43-e3', skill: 'jointraps', level: 'fix', title: 'Almost the right number of rows',
      says: { from: 'Tito', text: '600 looks close to 622, so nobody asked. But it was only 271 people, and many of them were there several times.' },
      prompt: `A colleague already tried. This should be one row for each of the **622** people, with [[user_id]], [[variant]] and [[first_deposit_at]] (empty for people without a completed deposit).

It returns 600 rows. That looks close, but two bugs hide each other: some people are there several times, and others are missing. Fix both.`,
      starter: "WITH people AS (\n  SELECT a.user_id, MIN(a.variant) AS variant\n  FROM experiment_assignments AS a\n  JOIN users AS u ON u.user_id = a.user_id\n  WHERE a.experiment_id = 2\n    AND u.email NOT LIKE '%@kancil.test'\n  GROUP BY a.user_id\n  HAVING COUNT(DISTINCT a.variant) = 1\n)\nSELECT p.user_id, p.variant,\n  d.created_at AS first_deposit_at\nFROM people AS p\nLEFT JOIN deposits AS d ON d.user_id = p.user_id\nWHERE d.status = 'completed'",
      solution: "WITH people AS (\n  SELECT a.user_id, MIN(a.variant) AS variant\n  FROM experiment_assignments AS a\n  JOIN users AS u ON u.user_id = a.user_id\n  WHERE a.experiment_id = 2\n    AND u.email NOT LIKE '%@kancil.test'\n  GROUP BY a.user_id\n  HAVING COUNT(DISTINCT a.variant) = 1\n),\nfirst_deposit AS (\n  SELECT user_id, MIN(created_at) AS first_deposit_at\n  FROM deposits\n  WHERE status = 'completed'\n  GROUP BY user_id\n)\nSELECT p.user_id, p.variant,\n  f.first_deposit_at\nFROM people AS p\nLEFT JOIN first_deposit AS f ON f.user_id = p.user_id",
      hints: ['How many deposits can one person have? And what does WHERE do with a person who has none?', 'Make a second step with one row for each person, and put the status filter in there. Then LEFT JOIN that step.', "CODE\n),\nfirst_deposit AS (\n  SELECT user_id, MIN(created_at) AS first_deposit_at\n  FROM deposits\n  WHERE status = 'completed'\n  GROUP BY user_id\n)\nSELECT p.user_id, p.variant, f.first_deposit_at\nFROM people AS p\nLEFT JOIN …"],
      why: 'Joining the raw deposits gives one row for each **deposit**. And a filter on the right table in WHERE removes everyone without a match. With the small step, both problems are gone.',
      wrong: [{ code: "WITH people AS (SELECT a.user_id, MIN(a.variant) AS variant FROM experiment_assignments AS a JOIN users AS u ON u.user_id = a.user_id WHERE a.experiment_id = 2 AND u.email NOT LIKE '%@kancil.test' GROUP BY a.user_id HAVING COUNT(DISTINCT a.variant) = 1) SELECT p.user_id, p.variant, MIN(d.created_at) AS first_deposit_at FROM people AS p LEFT JOIN deposits AS d ON d.user_id = p.user_id WHERE d.status = 'completed' GROUP BY p.user_id, p.variant", note: 'people without a deposit are still missing' }, { code: "WITH people AS (SELECT a.user_id, MIN(a.variant) AS variant FROM experiment_assignments AS a JOIN users AS u ON u.user_id = a.user_id WHERE a.experiment_id = 2 AND u.email NOT LIKE '%@kancil.test' GROUP BY a.user_id HAVING COUNT(DISTINCT a.variant) = 1) SELECT p.user_id, p.variant, d.created_at AS first_deposit_at FROM people AS p LEFT JOIN deposits AS d ON d.user_id = p.user_id AND d.status = 'completed'", note: 'one row for each deposit' }],
      similar: { prompt: 'This should show every **approved** user once, with the time of the first trade ([[first_trade]], empty if there is none). It has one row for each trade. Fix it.', starter: "SELECT k.user_id, t.traded_at AS first_trade\nFROM (SELECT DISTINCT user_id FROM kyc WHERE status = 'approved') AS k\nLEFT JOIN trades AS t ON t.user_id = k.user_id", solution: "SELECT k.user_id, t.first_trade FROM (SELECT DISTINCT user_id FROM kyc WHERE status = 'approved') AS k LEFT JOIN (SELECT user_id, MIN(traded_at) AS first_trade FROM trades GROUP BY user_id) AS t ON t.user_id = k.user_id", why: 'First make it one row for each person, then join.', wrong: [{ code: "SELECT k.user_id, MIN(t.traded_at) AS first_trade FROM (SELECT DISTINCT user_id FROM kyc WHERE status = 'approved') AS k JOIN trades AS t ON t.user_id = k.user_id GROUP BY k.user_id", note: 'people without a trade are gone' }] } },

    { id: 's43-e4', skill: 'abtest', level: 'independent', title: 'The guardrail',
      prompt: `Your request has a guardrail: people who switched off notifications after the reminder.

For the **real** people in exactly one variant of experiment 2, show one row for each [[variant]] with [[people]], [[reminded]] (they have a row in [[push_sends]] with campaign 8) and [[opted_out]] (they switched off, so [[opted_out]] is true in that row).`,
      starter: "WITH people AS (\n  SELECT a.user_id, MIN(a.variant) AS variant\n  FROM experiment_assignments AS a\n  JOIN users AS u ON u.user_id = a.user_id\n  WHERE a.experiment_id = 2\n    AND u.email NOT LIKE '%@kancil.test'\n  GROUP BY a.user_id\n  HAVING COUNT(DISTINCT a.variant) = 1\n)\n",
      solution: "WITH people AS (\n  SELECT a.user_id, MIN(a.variant) AS variant\n  FROM experiment_assignments AS a\n  JOIN users AS u ON u.user_id = a.user_id\n  WHERE a.experiment_id = 2\n    AND u.email NOT LIKE '%@kancil.test'\n  GROUP BY a.user_id\n  HAVING COUNT(DISTINCT a.variant) = 1\n)\nSELECT p.variant,\n  COUNT(*) AS people,\n  COUNT(s.user_id) AS reminded,\n  SUM(CASE WHEN s.opted_out THEN 1 ELSE 0 END) AS opted_out\nFROM people AS p\nLEFT JOIN push_sends AS s ON s.user_id = p.user_id\n  AND s.campaign_id = 8\nGROUP BY p.variant",
      hints: ['Campaign 8 was sent once to each person, so this join does not multiply. Where does the campaign filter belong?', 'LEFT JOIN with the campaign in ON. Count the matched rows, and use SUM(CASE …) for opted_out.', 'CODE\nSELECT p.variant,\n  COUNT(*) AS people,\n  COUNT(s.user_id) AS reminded,\n  SUM(CASE WHEN s.opted_out THEN 1 ELSE 0 END) AS opted_out\nFROM people AS p\nLEFT JOIN push_sends AS s ON … AND …\nGROUP BY p.variant'],
      why: 'Now the groups are clean: all 295 people in the treatment group were reminded, and nobody in the control group. 9 people switched off their notifications. Keep this number for the recommendation.',
      wrong: [{ code: "WITH people AS (SELECT a.user_id, MIN(a.variant) AS variant FROM experiment_assignments AS a JOIN users AS u ON u.user_id = a.user_id WHERE a.experiment_id = 2 AND u.email NOT LIKE '%@kancil.test' GROUP BY a.user_id HAVING COUNT(DISTINCT a.variant) = 1) SELECT p.variant, COUNT(*) AS people, COUNT(s.user_id) AS reminded, SUM(CASE WHEN s.opted_out THEN 1 ELSE 0 END) AS opted_out FROM people AS p LEFT JOIN push_sends AS s ON s.user_id = p.user_id GROUP BY p.variant", note: 'all campaigns, so the rows multiply' }, { code: "WITH people AS (SELECT a.user_id, MIN(a.variant) AS variant FROM experiment_assignments AS a JOIN users AS u ON u.user_id = a.user_id WHERE a.experiment_id = 2 AND u.email NOT LIKE '%@kancil.test' GROUP BY a.user_id HAVING COUNT(DISTINCT a.variant) = 1) SELECT p.variant, COUNT(*) AS people, COUNT(s.user_id) AS reminded, COUNT(s.opted_out) AS opted_out FROM people AS p LEFT JOIN push_sends AS s ON s.user_id = p.user_id AND s.campaign_id = 8 GROUP BY p.variant", note: 'COUNT also counts false' }],
      similar: { prompt: 'How does this compare with our other messages? Over **all** rows of [[push_sends]], show [[campaign_id]], [[sends]] and [[opted_out]] for each campaign.', starter: '', solution: 'SELECT campaign_id, COUNT(*) AS sends, SUM(CASE WHEN opted_out THEN 1 ELSE 0 END) AS opted_out FROM push_sends GROUP BY campaign_id', why: 'Campaign 8: 9 of 299, about 3%. No other campaign is above 1.6%.', wrong: [{ code: 'SELECT campaign_id, COUNT(*) AS sends, COUNT(opted_out) AS opted_out FROM push_sends GROUP BY campaign_id', note: 'COUNT also counts false' }] } },
  ],

  apply: {
    exercise: { id: 's43-a1', skill: 'cte', level: 'independent', title: 'The complete table',
      says: { from: 'Tito', text: '622 rows, 622 people. I ran it myself and got the same table. You can start the analysis.' },
      prompt: `Put it all together. One row for each of the 622 people, with exactly these columns:

[[user_id]], [[variant]], [[device]], [[assigned_at]], [[first_deposit_at]] and [[converted]]

[[converted]] is 1 if the first completed deposit was made within 7 days after [[assigned_at]], and otherwise 0. [[first_deposit_at]] is empty for people who never deposited.`,
      starter: '-- people: one row for each real person in one variant, 622 rows\nWITH people AS (\n\n),\n-- first_deposit: one row for each person with a completed deposit\nfirst_deposit AS (\n\n)\nSELECT ',
      solution: "-- people: one row for each real person in one variant, 622 rows\nWITH people AS (\n  SELECT a.user_id, MIN(a.variant) AS variant,\n    MIN(u.device) AS device, MIN(a.assigned_at) AS assigned_at\n  FROM experiment_assignments AS a\n  JOIN users AS u ON u.user_id = a.user_id\n  WHERE a.experiment_id = 2\n    AND u.email NOT LIKE '%@kancil.test'\n  GROUP BY a.user_id\n  HAVING COUNT(DISTINCT a.variant) = 1\n),\n-- first_deposit: one row for each person with a completed deposit\nfirst_deposit AS (\n  SELECT user_id, MIN(created_at) AS first_deposit_at\n  FROM deposits\n  WHERE status = 'completed'\n  GROUP BY user_id\n)\nSELECT p.user_id, p.variant, p.device, p.assigned_at, f.first_deposit_at,\n  CASE WHEN f.first_deposit_at >= p.assigned_at\n    AND f.first_deposit_at < p.assigned_at + INTERVAL 7 DAY\n    THEN 1 ELSE 0 END AS converted\nFROM people AS p\nLEFT JOIN first_deposit AS f ON f.user_id = p.user_id",
      hints: ['You have written every piece today. Start with step 1 from exercise 1. Which column is missing there?', 'The device comes from users. Take it with MIN(u.device), or add it to GROUP BY. For converted, use the CASE from session 42.', "CODE\nSELECT p.user_id, p.variant, p.device, p.assigned_at, f.first_deposit_at,\n  CASE WHEN f.first_deposit_at >= p.assigned_at\n    AND f.first_deposit_at < p.assigned_at + INTERVAL 7 DAY\n    THEN 1 ELSE 0 END AS converted\nFROM people AS p\nLEFT JOIN first_deposit AS f ON …"],
      why: 'This is the table for the rest of the capstone. In the next sessions you find it as a file with the name [[experiment.csv]].',
      wrong: [{ code: "WITH people AS (SELECT a.user_id, MIN(a.variant) AS variant, MIN(u.device) AS device, MIN(a.assigned_at) AS assigned_at FROM experiment_assignments AS a JOIN users AS u ON u.user_id = a.user_id WHERE a.experiment_id = 2 AND u.email NOT LIKE '%@kancil.test' GROUP BY a.user_id HAVING COUNT(DISTINCT a.variant) = 1), f AS (SELECT user_id, MIN(created_at) AS first_deposit_at FROM deposits WHERE status = 'completed' GROUP BY user_id) SELECT p.user_id, p.variant, p.device, p.assigned_at, f.first_deposit_at, CASE WHEN f.first_deposit_at IS NOT NULL THEN 1 ELSE 0 END AS converted FROM people AS p LEFT JOIN f ON f.user_id = p.user_id", note: 'deposits after more than 7 days count too' }, { code: "WITH people AS (SELECT a.user_id, MIN(a.variant) AS variant, MIN(u.device) AS device, MIN(a.assigned_at) AS assigned_at FROM experiment_assignments AS a JOIN users AS u ON u.user_id = a.user_id WHERE a.experiment_id = 2 AND u.email NOT LIKE '%@kancil.test' GROUP BY a.user_id HAVING COUNT(DISTINCT a.variant) = 1), f AS (SELECT user_id, MIN(created_at) AS first_deposit_at FROM deposits WHERE status = 'completed' GROUP BY user_id) SELECT p.user_id, p.variant, p.device, p.assigned_at, f.first_deposit_at, CASE WHEN f.first_deposit_at >= p.assigned_at AND f.first_deposit_at < p.assigned_at + INTERVAL 7 DAY THEN 1 END AS converted FROM people AS p LEFT JOIN f ON f.user_id = p.user_id", note: 'empty instead of 0, because ELSE is missing' }],
      similar: { prompt: 'The same kind of table for **experiment 1**: [[user_id]], [[variant]] and [[submitted]] (1 if the person is in [[kyc]], otherwise 0), for real people in exactly one variant.', starter: '', solution: "WITH people AS (SELECT a.user_id, MIN(a.variant) AS variant FROM experiment_assignments AS a JOIN users AS u ON u.user_id = a.user_id WHERE a.experiment_id = 1 AND u.email NOT LIKE '%@kancil.test' GROUP BY a.user_id HAVING COUNT(DISTINCT a.variant) = 1), checks AS (SELECT DISTINCT user_id FROM kyc) SELECT p.user_id, p.variant, CASE WHEN c.user_id IS NOT NULL THEN 1 ELSE 0 END AS submitted FROM people AS p LEFT JOIN checks AS c ON c.user_id = p.user_id", why: 'The same pattern works for every A/B test: people, event, LEFT JOIN, 1 or 0.', wrong: [{ code: "SELECT a.user_id, a.variant, CASE WHEN k.user_id IS NOT NULL THEN 1 ELSE 0 END AS submitted FROM experiment_assignments AS a JOIN users AS u ON u.user_id = a.user_id LEFT JOIN kyc AS k ON k.user_id = a.user_id WHERE a.experiment_id = 1 AND u.email NOT LIKE '%@kancil.test'", note: 'people with several checks appear several times' }] } },
    explain: {
      prompt: `Write 4 or 5 sentences to Tito, so that he can review your query: what is one row, who is left out and why, how is "converted" defined, and how did you check it?`,
      model: `One row is one person in experiment 2, and there are 622 rows for 622 different people. I left out 9 test accounts, using the email because is_test is not complete, and 10 people who were in both groups. "Converted" is 1 if the first completed deposit came within 7 days after assigned_at, and 0 for everyone else, also for people who never deposited. I counted after each step: 641 people in the test, 622 after the two rules, and still 622 after the join. Please look especially at the join with deposits, because that is where rows can multiply.` },
  },

  recall: [
    { id: 's43-r1', skill: 'cte', q: 'Why count the rows after each step?', options: ['To see which step changes the number', 'To make the query faster', 'BigQuery asks for it'], answer: 0, why: 'A mistake is much easier to find in one step than in the whole query.' },
    { id: 's43-r2', skill: 'jointraps', q: 'Your table should have 622 rows, but it has 951. What happened, most likely?', options: ['A join found several rows for one person', 'A filter was too strict', 'The table has NULLs'], answer: 0, why: 'Make the right side one row for each person before you join.' },
    { id: 's43-r3', skill: 'jointraps', q: 'After a LEFT JOIN with deposits, you write WHERE d.status = \'completed\'. What happens to people without a deposit?', options: ['They stay, with NULL', 'They disappear', 'They get 0'], answer: 1, why: 'NULL is not equal to \'completed\'. Put the filter into the step or into ON.' },
    { id: 's43-r4', skill: 'abtest', q: 'What does HAVING COUNT(DISTINCT variant) = 1 do?', options: ['Keeps people who are in exactly one group', 'Keeps one variant', 'Removes test accounts'], answer: 0, why: 'People in both groups would blur the comparison.' },
    { id: 's43-r5', skill: 'cte', q: 'What is an extraction?', options: ['A chart', 'A query that prepares one clean table for an analysis', 'A backup'], answer: 1, why: 'It answers no question yet. It makes the answer easy.' },
  ],

  facts: [
    { sql: "SELECT count(*) FROM (SELECT user_id FROM experiment_assignments WHERE experiment_id = 2 GROUP BY 1 HAVING count(DISTINCT variant) = 1)", is: 631 },
    { sql: "SELECT count(*) FROM (SELECT user_id FROM experiment_assignments JOIN users USING (user_id) WHERE experiment_id = 2 AND email NOT LIKE '%@kancil.test' GROUP BY 1 HAVING count(DISTINCT variant) = 1)", is: 622 },
    { sql: "SELECT count(*) FROM (SELECT user_id FROM experiment_assignments JOIN users USING (user_id) WHERE experiment_id = 2 AND email NOT LIKE '%@kancil.test' GROUP BY 1 HAVING count(DISTINCT variant) = 1) p LEFT JOIN deposits d ON d.user_id = p.user_id AND status = 'completed'", is: 951 },
    { sql: "SELECT count(*) FROM (SELECT user_id FROM experiment_assignments JOIN users USING (user_id) WHERE experiment_id = 2 AND email NOT LIKE '%@kancil.test' GROUP BY 1 HAVING count(DISTINCT variant) = 1) p JOIN (SELECT DISTINCT user_id FROM deposits WHERE status = 'completed') d USING (user_id)", is: 271 },
    { sql: "SELECT count(*) FROM (SELECT user_id FROM experiment_assignments JOIN users USING (user_id) WHERE experiment_id = 2 AND email NOT LIKE '%@kancil.test' GROUP BY 1 HAVING count(DISTINCT variant) = 1) p JOIN deposits d ON d.user_id = p.user_id AND status = 'completed'", is: 600 },
    { sql: 'SELECT count(*) FROM (SELECT campaign_id FROM push_sends WHERE campaign_id <> 8 GROUP BY 1 HAVING avg(CAST(opted_out AS INTEGER)) > 0.016)', is: 0 },
    { sql: 'SELECT count(*) FROM push_sends WHERE campaign_id = 8 AND opted_out', is: 9 },
    { sql: 'SELECT count(*) FROM push_sends WHERE campaign_id = 8', is: 299 },
  ],

  cheats: [
    { title: 'A clean table for an A/B test', code: "WITH people AS (\n  SELECT a.user_id, MIN(a.variant) AS variant,\n    MIN(a.assigned_at) AS assigned_at\n  FROM experiment_assignments AS a\n  JOIN users AS u ON u.user_id = a.user_id\n  WHERE a.experiment_id = 2\n    AND u.email NOT LIKE '%@kancil.test'\n  GROUP BY a.user_id\n  HAVING COUNT(DISTINCT a.variant) = 1\n),\nfirst_deposit AS (\n  SELECT user_id, MIN(created_at) AS first_at\n  FROM deposits WHERE status = 'completed'\n  GROUP BY user_id\n)\nSELECT p.*, f.first_at\nFROM people AS p\nLEFT JOIN first_deposit AS f ON f.user_id = p.user_id", note: 'Every step has one row for each person. Then a join cannot multiply.' },
  ],
});
