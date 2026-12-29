// Session 10: a test. You can edit this file in Notepad. "session" says where each topic was taught.
lesson({
  id: 10, kind: 'test',
  title: 'Review and test 2',
  goal: 'check what stuck from sessions 1 to 9, with extra weight on groups, dates and joins.',
  story: { from: 'Sari', role: 'Finance', text: 'The board meets this week, and more people will ask you for numbers. Take half an hour to test yourself first. Nobody else sees the result.' },

  review: [
    { type: 'text', md: `**The full query, in order**

CODE
SELECT   columns and calculations
FROM     first table
JOIN     second table ON matching rule
WHERE    which rows
GROUP BY one row for each…
HAVING   which groups
ORDER BY in what order
LIMIT    how many` },
    { type: 'text', md: `**Ask these questions before you trust a number**

- What is one row? Am I counting people or events?
- Did I leave out failed, pending and test deposits (999,999,999)?
- Did I mix rupiah and dollars?
- Is this time in UTC or in Jakarta time?
- Who disappeared because they had no match, or an empty value?` },
    { type: 'whatif', title: 'you change what counts?',
      ask: 'Say what you expect before each change. Which switch moves the result most?',
      template: "SELECT u.device,\n  COUNT(DISTINCT u.user_id) AS users,\n  COUNT(DISTINCT d.user_id) AS depositors\nFROM users AS u\n{{join}} deposits AS d\n  ON d.user_id = u.user_id\n  {{status}}\nGROUP BY u.device",
      controls: [
        { name: 'join', label: 'Join', type: 'choice', value: 'LEFT JOIN', options: [{ label: 'LEFT JOIN', value: 'LEFT JOIN' }, { label: 'JOIN', value: 'JOIN' }] },
        { name: 'status', label: 'Deposits', type: 'choice', value: "AND d.status = 'completed'", options: [{ label: 'completed only', value: "AND d.status = 'completed'" }, { label: 'any status', value: '' }] },
      ] },
  ],

  test: [
    { id: 't10-1', skill: 'where', session: 2, title: 'Filter with a list',
      prompt: 'Show [[deposit_id]], [[method]] and [[status]] for **pending or failed** deposits made by [[bank_transfer]].',
      starter: '', solution: "SELECT deposit_id, method, status FROM deposits WHERE status IN ('pending', 'failed') AND method = 'bank_transfer'", why: 'IN, or OR with brackets.',
      wrong: [{ code: "SELECT deposit_id, method, status FROM deposits WHERE status = 'pending' OR status = 'failed' AND method = 'bank_transfer'", note: 'no brackets' }] },
    { id: 't10-2', skill: 'nulls', session: 4, title: 'Nobody left out',
      prompt: 'Show [[user_id]] and [[signup_channel]] for **ios** users who did not come from [[organic]]. Users with an unknown channel belong in the list.',
      starter: '', solution: "SELECT user_id, signup_channel FROM users WHERE device = 'ios' AND (signup_channel <> 'organic' OR signup_channel IS NULL)", why: 'Without IS NULL, unknown users vanish.',
      wrong: [{ code: "SELECT user_id, signup_channel FROM users WHERE device = 'ios' AND signup_channel <> 'organic'", note: 'unknown users lost' }] },
    { id: 't10-3', skill: 'aggregate', session: 6, title: 'People, not rows',
      prompt: 'A slide says "3,208 people have traded". Fix the query so that it counts people.',
      starter: 'SELECT COUNT(*) AS traders\nFROM trades', solution: 'SELECT COUNT(DISTINCT user_id) AS traders FROM trades', why: '756 people made 3,208 trades.',
      wrong: [{ code: 'SELECT COUNT(user_id) AS traders FROM trades', note: 'still counts rows' }] },
    { id: 't10-4', skill: 'aggregate', session: 6, title: 'Fees by side',
      prompt: 'For each [[side]] in [[trades]], show the number of trades and the total [[fee_idr]].',
      starter: '', solution: 'SELECT side, COUNT(*) AS trades, SUM(fee_idr) AS fees FROM trades GROUP BY side', why: 'One row for each side.',
      wrong: [{ code: 'SELECT side, COUNT(fee_idr) AS trades, SUM(fee_idr) AS fees FROM trades GROUP BY side', note: 'trades without a fee not counted' }] },
    { id: 't10-5', skill: 'case', session: 7, title: 'Filter the groups',
      prompt: 'Show [[user_id]] and the number of trades, for users with **15 trades or more**.',
      starter: '', solution: 'SELECT user_id, COUNT(*) AS trades FROM trades GROUP BY user_id HAVING COUNT(*) >= 15', why: 'A test on a count belongs in HAVING.',
      wrong: [{ code: 'SELECT user_id, COUNT(*) AS trades FROM trades GROUP BY user_id HAVING COUNT(*) > 15', note: 'exactly 15 left out' }] },
    { id: 't10-6', skill: 'case', session: 7, title: 'A rejection rate',
      prompt: 'In one row, show the percentage of [[kyc]] submissions with status [[rejected]], rounded to 1 decimal.',
      starter: '', solution: "SELECT ROUND(100.0 * SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) / COUNT(*), 1) AS rejected_pct FROM kyc", why: 'The part divided by the whole, times 100.',
      wrong: [{ code: "SELECT ROUND(100.0 * COUNT(status) / COUNT(*), 1) AS rejected_pct FROM kyc", note: 'always 100%' }] },
    { id: 't10-7', skill: 'dates', session: 8, title: 'The right day',
      prompt: 'Show [[user_id]] and [[signed_up_at]] for users who signed up on **17 August 2026 in Jakarta time**. ([[signed_up_at]] is stored in UTC.)',
      starter: '', solution: "SELECT user_id, signed_up_at FROM users WHERE CAST(signed_up_at + INTERVAL 7 HOUR AS DATE) = '2026-08-17'", why: 'Convert first, then cut off the time.',
      wrong: [{ code: "SELECT user_id, signed_up_at FROM users WHERE CAST(signed_up_at AS DATE) = '2026-08-17'", note: 'UTC day' }] },
    { id: 't10-8', skill: 'dates', session: 8, title: 'Deposits per month',
      prompt: 'For **completed** deposits, show each [[month]] (its first day, in Jakarta time) and the number of deposits.',
      starter: '', solution: "SELECT DATE_TRUNC('month', created_at + INTERVAL 7 HOUR) AS month, COUNT(*) AS deposits FROM deposits WHERE status = 'completed' GROUP BY month", why: 'Add 7 hours inside DATE_TRUNC.',
      wrong: [{ code: "SELECT DATE_TRUNC('month', created_at) AS month, COUNT(*) AS deposits FROM deposits WHERE status = 'completed' GROUP BY month", note: 'UTC months' }] },
    { id: 't10-9', skill: 'joins', session: 9, title: 'Join and group',
      prompt: 'For each [[sector]] in [[instruments]], show the number of trades. Only instruments that were traded need to appear.',
      starter: '', solution: 'SELECT i.sector, COUNT(*) AS trades FROM trades AS t JOIN instruments AS i ON i.instrument_id = t.instrument_id GROUP BY i.sector', why: 'The sector is in instruments, the trades are in trades.',
      wrong: [{ code: 'SELECT sector, COUNT(*) AS trades FROM instruments GROUP BY sector', note: 'counts instruments, not trades' }] },
    { id: 't10-10', skill: 'joins', session: 9, title: 'Who never got a push?',
      prompt: 'Show [[user_id]] for users who have **no row** in [[push_sends]].',
      starter: '', solution: 'SELECT u.user_id FROM users AS u LEFT JOIN push_sends AS p ON p.user_id = u.user_id WHERE p.user_id IS NULL', why: 'LEFT JOIN keeps everyone. IS NULL finds those without a match.',
      wrong: [{ code: 'SELECT u.user_id FROM users AS u JOIN push_sends AS p ON p.user_id = u.user_id', note: 'the opposite' }] },
  ],
  recall: [],
  facts: [{ sql: 'SELECT count(*) FROM trades', is: 3208 }, { sql: 'SELECT count(DISTINCT user_id) FROM trades', is: 756 }],
  cheats: [],
});
