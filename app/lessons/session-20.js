// Session 20: a test. You can edit this file in Notepad. "session" says where each topic was taught.
lesson({
  id: 20, kind: 'test',
  title: 'Review and test 4',
  goal: 'use all your SQL together, and find numbers that cannot be right.',
  story: { from: 'Tito', role: 'Data team', text: 'Good request, by the way. I wish everyone wrote them like that. Before I open more tables for you: can you spot a wrong number when nobody tells you that it is wrong?' },

  review: [
    { type: 'text', md: `**Five questions for every number**

1. **What is one row?** People, payments or events?
2. **Did a join multiply rows?** Compare the row count before and after.
3. **What is missing?** NULLs, late records, people removed by a JOIN.
4. **Who should not be there?** Test accounts, test amounts, failed payments, second copies.
5. **Which day is it?** UTC or Jakarta time? And is the last month complete?` },
    { type: 'text', md: `**Which tool for which question?**

- "How many per …" → GROUP BY
- "The first, the last or the top 3 per …" → ROW_NUMBER in a step, then filter
- "So far" or "compared with last month" → SUM or LAG with OVER
- "Of these people, how many also …" → LEFT JOIN with one row per person
- "Is this person in that list?" → [[IN (SELECT …)]]` },
    { type: 'whatif', title: 'you forget one filter?',
      ask: 'Turn the filters off one at a time. Which one changes the total the most? Would you notice it if you saw only the wrong number?',
      template: "WITH numbered AS (\n  SELECT *,\n    ROW_NUMBER() OVER (PARTITION BY reference ORDER BY loaded_at) AS copy_number\n  FROM deposits\n)\nSELECT COUNT(*) AS deposits,\n  SUM(amount) AS total_idr\nFROM numbered\nWHERE currency = 'IDR'\n  {{a}}\n  {{b}}\n  {{c}}",
      controls: [
        { name: 'a', label: 'Only completed', type: 'choice', value: "AND status = 'completed'", options: [{ label: 'on', value: "AND status = 'completed'" }, { label: 'off', value: '' }] },
        { name: 'b', label: 'No test amounts', type: 'choice', value: 'AND amount <> 999999999', options: [{ label: 'on', value: 'AND amount <> 999999999' }, { label: 'off', value: '' }] },
        { name: 'c', label: 'Each payment once', type: 'choice', value: 'AND copy_number = 1', options: [{ label: 'on', value: 'AND copy_number = 1' }, { label: 'off', value: '' }] },
      ] },
  ],

  test: [
    { id: 't20-1', skill: 'nulls', session: 4, title: 'Everyone except paid social',
      prompt: 'In one row, show the number of [[users]] who did **not** come from [[paid_social]]. Users with an unknown channel count too.',
      starter: '', solution: "SELECT COUNT(*) AS users FROM users WHERE signup_channel <> 'paid_social' OR signup_channel IS NULL", why: 'NULL <> \'paid_social\' is not true, so you must ask for the empty ones yourself.',
      wrong: [{ code: "SELECT COUNT(*) AS users FROM users WHERE signup_channel <> 'paid_social'", note: 'unknown channels are lost' }] },
    { id: 't20-2', skill: 'aggregate', session: 6, title: 'An average that is far too high',
      prompt: 'This says that the average completed **rupiah** deposit is about 26.6 million. Finance says that this is impossible. The query has **two** mistakes. Show the right [[average_idr]].\n\nTip: test deposits have the amount 999,999,999.',
      starter: "SELECT AVG(amount) AS average_idr\nFROM deposits\nWHERE status = 'completed'",
      solution: "SELECT AVG(amount) AS average_idr FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999", why: 'Dollar amounts pulled the average down, and test deposits pulled it far up. Two mistakes in opposite directions are hard to see.',
      wrong: [{ code: "SELECT AVG(amount) AS average_idr FROM deposits WHERE status = 'completed' AND amount <> 999999999", note: 'dollars still mixed in' }, { code: "SELECT AVG(amount) AS average_idr FROM deposits WHERE status = 'completed' AND currency = 'IDR'", note: 'test deposits still in' }] },
    { id: 't20-3', skill: 'case', session: 7, title: 'Opt-out rate',
      prompt: 'For each [[campaign_id]] with **more than 300 sends**, show [[opt_out_pct]]: the percentage of sends with [[opted_out]] = TRUE, rounded to 1 decimal.',
      starter: '', solution: 'SELECT campaign_id, ROUND(100.0 * SUM(CASE WHEN opted_out THEN 1 ELSE 0 END) / COUNT(*), 1) AS opt_out_pct FROM push_sends GROUP BY campaign_id HAVING COUNT(*) > 300', why: 'CASE counts the opt-outs, and HAVING filters the groups.',
      wrong: [{ code: 'SELECT campaign_id, ROUND(100.0 * SUM(CASE WHEN opted_out THEN 1 ELSE 0 END) / COUNT(*), 1) AS opt_out_pct FROM push_sends GROUP BY campaign_id', note: 'small campaigns included' }, { code: 'SELECT campaign_id, SUM(CASE WHEN opted_out THEN 1 ELSE 0 END) AS opt_out_pct FROM push_sends GROUP BY campaign_id HAVING COUNT(*) > 300', note: 'a number, not a percentage' }] },
    { id: 't20-4', skill: 'dates', session: 8, title: 'The first week of December',
      prompt: 'Show each [[day]] **in Jakarta time** and the number of **completed** deposits ([[deposits]]), from 1 to 7 December 2026. ([[created_at]] is in UTC.)',
      starter: '', solution: "SELECT CAST(created_at + INTERVAL 7 HOUR AS DATE) AS day, COUNT(*) AS deposits FROM deposits WHERE status = 'completed' AND created_at + INTERVAL 7 HOUR >= '2026-12-01' AND created_at + INTERVAL 7 HOUR < '2026-12-08' GROUP BY day", why: 'Convert in both places: in the filter and in the day.',
      wrong: [{ code: "SELECT CAST(created_at AS DATE) AS day, COUNT(*) AS deposits FROM deposits WHERE status = 'completed' AND created_at >= '2026-12-01' AND created_at < '2026-12-08' GROUP BY day", note: 'UTC days' }] },
    { id: 't20-5', skill: 'jointraps', session: 11, title: 'Fees that grew by themselves',
      prompt: 'This should show the total [[fees]] for each [[device]], for users who have an **approved** row in [[kyc]]. The totals are too high, because some users have several rows there. Fix it.',
      starter: 'SELECT u.device, SUM(t.fee_idr) AS fees\nFROM trades AS t\nJOIN users AS u ON u.user_id = t.user_id\nJOIN kyc AS k ON k.user_id = t.user_id\nGROUP BY u.device',
      solution: "SELECT u.device, SUM(t.fee_idr) AS fees FROM trades AS t JOIN users AS u ON u.user_id = t.user_id WHERE t.user_id IN (SELECT user_id FROM kyc WHERE status = 'approved') GROUP BY u.device", why: 'You need only a yes or no from kyc, so do not join it. A join with the filter on approved also works here, because nobody has two approved rows.',
      wrong: [{ code: 'SELECT u.device, SUM(DISTINCT t.fee_idr) AS fees FROM trades AS t JOIN users AS u ON u.user_id = t.user_id JOIN kyc AS k ON k.user_id = t.user_id GROUP BY u.device', note: 'equal fees counted once' }] },
    { id: 't20-6', skill: 'window', session: 13, title: 'Each payment once',
      prompt: 'For each [[method]], show the number of **completed** deposits ([[deposits]]), counting every [[reference]] only once. Deposits with an empty method form their own group.',
      starter: '', solution: "WITH numbered AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY reference ORDER BY loaded_at) AS n FROM deposits) SELECT method, COUNT(*) AS deposits FROM numbered WHERE n = 1 AND status = 'completed' GROUP BY method", why: 'COUNT(DISTINCT reference) also gives the right answer here. For a sum of amounts, you need the numbered step.',
      wrong: [{ code: "SELECT method, COUNT(*) AS deposits FROM deposits WHERE status = 'completed' GROUP BY method", note: 'copies counted' }] },
    { id: 't20-7', skill: 'window', session: 14, title: 'Identity checks by month',
      prompt: 'For each [[month]] (UTC, by [[submitted_at]]), show the number of KYC submissions ([[checks]]), and the [[change]] from the month before.',
      starter: '', solution: "WITH monthly AS (SELECT DATE_TRUNC('month', submitted_at) AS month, COUNT(*) AS checks FROM kyc GROUP BY month) SELECT month, checks, checks - LAG(checks) OVER (ORDER BY month) AS change FROM monthly", why: 'One step for the months, then LAG. The first month has no change.',
      wrong: [{ code: "WITH monthly AS (SELECT DATE_TRUNC('month', submitted_at) AS month, COUNT(*) AS checks FROM kyc GROUP BY month) SELECT month, checks, LAG(checks) OVER (ORDER BY month) AS change FROM monthly", note: 'the old value, not the change' }] },
    { id: 't20-8', skill: 'funnel', session: 16, title: 'How many ever traded?',
      prompt: 'For each [[device]], show how many real users [[signed_up]] (no emails ending in [[@kancil.test]]), and how many of them [[traded]] at least once.',
      starter: '', solution: "WITH traders AS (SELECT DISTINCT user_id FROM trades) SELECT u.device, COUNT(*) AS signed_up, COUNT(t.user_id) AS traded FROM users AS u LEFT JOIN traders AS t ON t.user_id = u.user_id WHERE u.email NOT LIKE '%@kancil.test' GROUP BY u.device", why: 'One row per trader, and LEFT JOIN to keep everyone else.',
      wrong: [{ code: "SELECT u.device, COUNT(*) AS signed_up, COUNT(t.user_id) AS traded FROM users AS u LEFT JOIN trades AS t ON t.user_id = u.user_id WHERE u.email NOT LIKE '%@kancil.test' GROUP BY u.device", note: 'trades multiply the users' }] },
    { id: 't20-9', skill: 'funnel', session: 17, title: 'Who can we judge?', lang: 'choose',
      prompt: 'Our data ends on 31 December 2026. You want the share of people who deposit **within 7 days** after sign-up. Which December sign-ups can you use?',
      options: ['All of December', '1 to 24 December', 'Only 1 to 7 December', 'None of them'], solution: '1', why: 'Someone who signed up on 24 December reaches 7 days on 31 December. Later people had less time.', wrong: [{ code: '0', note: 'the last week is unfinished' }] },
    { id: 't20-10', skill: 'schema', session: 18, title: 'A cheaper query', lang: 'choose',
      prompt: 'A BigQuery table is partitioned on [[event_date]]. Which query reads the **least** data?',
      options: ["[[SELECT * FROM events WHERE event_date = '2026-12-01']]", '[[SELECT user_id FROM events LIMIT 10]]', "[[SELECT user_id FROM events WHERE event_date = '2026-12-01']]", '[[SELECT * FROM events LIMIT 10]]'], solution: '2', why: 'One column and one day. LIMIT does not reduce what is read.', wrong: [{ code: '1', note: 'reads that column for every day' }] },
    { id: 't20-11', skill: 'jointraps', session: 11, title: 'Which numbers cannot be right?', lang: 'choose',
      prompt: 'You read a report about Kancil. Tick every statement that **must** contain a mistake.',
      options: ['3,000 people signed up, and 3,208 people traded', '2,232 people were approved, and 891 of them deposited', 'A running total of deposits: May 799 million, June 712 million', 'The deposit rate of one channel is 112%', 'November was lower than October'], solution: '0,2,3',
      why: 'More traders than users means that trades were counted. A running total of deposits cannot fall. A share of people cannot be more than 100%. But a weaker month is normal.', wrong: [{ code: '0,3', note: 'a running total cannot fall' }, { code: '0,2,3,4', note: 'months can fall' }] },
    { id: 't20-12', skill: 'request', session: 19, title: 'The best definition', lang: 'choose',
      prompt: 'Which definition would give the same number to two different people?',
      options: ['Users who became active after the campaign', 'The number of people who received campaign 3 and made a first trade within 14 days after [[sent_at]], without test accounts', 'All good users from campaign 3', 'People who reacted to campaign 3 quickly'], solution: '1', why: 'It says who, what, from when, how long, and who is left out.', wrong: [{ code: '0', note: '"active" and "after" are unclear' }] },
  ],
  recall: [], cheats: [],
  facts: [
    { sql: 'SELECT count(*) FROM users', is: 3000 },
    { sql: 'SELECT count(*) FROM trades', is: 3208 },
    { sql: "SELECT round(avg(amount) / 1000000, 1) FROM deposits WHERE status = 'completed'", is: 26.6 },
    { sql: "SELECT count(*) FROM (SELECT user_id FROM kyc WHERE status = 'approved' GROUP BY 1 HAVING count(*) > 1)", is: 0 },
  ],
});
