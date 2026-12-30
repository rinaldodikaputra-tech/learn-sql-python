// Session 17. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Formatting inside text: **bold**, [[code]], a blank line starts a new paragraph, "- " starts a list item.
lesson({
  id: 17,
  title: 'Cohorts and retention',
  case: 'Did December go wrong?',
  goal: 'compare groups of users fairly, and avoid judging a group before its time is up.',

  story: {
    from: 'Maya', role: 'Growth',
    text: 'Bad news. Of the people who signed up in October, 31.3% made a deposit within 30 days. For December it is only 21.6%. My boss wants to stop our new campaign. Did December really go wrong?',
    thanks: 'My boss read it twice and said: "Fine, we wait until the end of January." You saved the campaign!',
  },

  learn: [
    { type: 'text', md: `A **cohort** is a group of people who started in the same period, such as everyone who signed up in October.

**Retention** means: how many of them come back later?

Cohorts are only fair if every group gets **the same amount of time**. Someone who joined in January had all year to make a deposit. Someone who joined last week had a few days.` },
    { type: 'text', md: `**Two rules for a fair comparison**

1. **Same window.** Count what each person did within, for example, 30 days after sign-up.
2. **Finished window.** Leave out cohorts whose 30 days are not over yet.

Our data ends on **31 December 2026**. Someone who signed up on 20 December has been here for only 11 days.` },
    { type: 'visual', spec: { kind: 'filter', title: 'Did this user already have 30 days?', table: 'users',
      rowsSql: "SELECT user_id, strftime(signed_up_at + INTERVAL 7 HOUR, '%-d %b') AS signed_up, date_diff('day', CAST(signed_up_at + INTERVAL 7 HOUR AS DATE), DATE '2026-12-31') AS days_until_31_dec FROM users WHERE user_id IN (2423, 2607, 2657, 2790, 2984) ORDER BY user_id",
      conditions: [{ label: '30 days or more', sql: 'days_until_31_dec >= 30' }], keepSql: 'days_until_31_dec >= 30', keepLabel: 'fair to judge?' } },
    { type: 'example', title: 'Deposits within 30 days, for each cohort', lang: 'sql',
      code: `WITH first_deposit AS (
  SELECT user_id, MIN(created_at) AS first_at
  FROM deposits
  WHERE status = 'completed'
  GROUP BY user_id
)
SELECT DATE_TRUNC('month', u.signed_up_at + INTERVAL 7 HOUR) AS cohort,
  COUNT(*) AS users,
  SUM(CASE WHEN f.first_at < u.signed_up_at + INTERVAL 30 DAY
      THEN 1 ELSE 0 END) AS depositors
FROM users AS u
LEFT JOIN first_deposit AS f ON f.user_id = u.user_id
GROUP BY cohort
ORDER BY cohort`,
      steps: [
        ['first_deposit', 'One row per person, as in session 16.'],
        ['AS cohort', 'The month in which the person signed up, in Jakarta time.'],
        ['signed_up_at + INTERVAL 30 DAY', 'The end of this person\'s own 30 days.'],
        ['CASE WHEN … < …', 'Counts 1 only if the first deposit came before that moment.'],
      ] },
    { type: 'whatif', title: 'you change the window?',
      ask: 'Set it to 60 days. Which cohorts have not had 60 days yet? Then set it to 7. Does December still look bad?',
      template: "WITH first_deposit AS (\n  SELECT user_id, MIN(created_at) AS first_at\n  FROM deposits\n  WHERE status = 'completed'\n  GROUP BY user_id\n)\nSELECT CAST(DATE_TRUNC('month', u.signed_up_at + INTERVAL 7 HOUR) AS DATE) AS cohort,\n  COUNT(*) AS users,\n  ROUND(100.0 * SUM(CASE WHEN f.first_at < u.signed_up_at + INTERVAL {{n}} DAY\n    THEN 1 ELSE 0 END) / COUNT(*), 1) AS rate\nFROM users AS u\nLEFT JOIN first_deposit AS f ON f.user_id = u.user_id\nGROUP BY cohort\nORDER BY cohort",
      controls: [{ name: 'n', label: 'Days after sign-up', type: 'range', min: 1, max: 60, step: 1, value: 30, unit: 'number' }] },
    { type: 'text', md: `**Late records**

There is a second reason why new numbers look weak. Some records reach the database days after they happened. In [[deposits]], [[created_at]] is when it happened, and [[loaded_at]] is when we received it. Until the late ones arrive, the last few days look too low.` },
    { type: 'work', md: `"The newest group is the worst" is one of the most common false alarms in a growth team. Before anyone stops a campaign, ask two questions: did this group have the same time as the others? And has all of its data arrived?` },
    { type: 'bigquery', md: `The logic is the same in BigQuery. To count days between two dates, the order is different:

- BigQuery: [[DATE_DIFF(end_date, start_date, DAY)]]. The end comes first.
- Here: [[date_diff('day', start_date, end_date)]]. The start comes first.

If your day counts come out negative, you mixed these two up.` },
  ],

  practice: [
    { id: 's17-e1', skill: 'funnel', level: 'guided', title: 'Which cohort does each user belong to?',
      prompt: 'Show each [[user_id]] and its [[cohort]]: the first day of the month in which the user signed up, in Jakarta time.',
      starter: "SELECT user_id,\n  DATE_TRUNC('____', signed_up_at + ____) AS cohort\nFROM users",
      solution: "SELECT user_id,\n  DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS cohort\nFROM users",
      hints: ['You did this in session 8 for sign-ups per month.', 'Convert to Jakarta time, then cut back to the month.', "CODE\n  DATE_TRUNC('month', signed_up_at + INTERVAL … HOUR) AS cohort"],
      why: 'A person has one cohort forever, whatever they do later.',
      wrong: [{ code: "SELECT user_id, DATE_TRUNC('month', signed_up_at) AS cohort FROM users", note: 'UTC months' }],
      similar: { prompt: "A cohort can also start with a first trade. Show each [[user_id]] who traded and its [[cohort]]: the month of the **first trade**. ([[traded_at]] is in Jakarta time.)", starter: '', solution: "SELECT user_id, DATE_TRUNC('month', MIN(traded_at)) AS cohort FROM trades GROUP BY user_id", why: 'Find the first moment for each person, then cut it to the month.', wrong: [{ code: "SELECT DISTINCT user_id, DATE_TRUNC('month', traded_at) AS cohort FROM trades", note: 'one row for every active month' }] } },

    { id: 's17-e2', skill: 'funnel', level: 'guided', title: 'The first 7 days',
      prompt: `For each [[cohort]], show the number of [[users]], and how many made their first completed deposit **within 7 days** after sign-up, called [[depositors]].`,
      starter: "WITH first_deposit AS (\n  SELECT user_id, MIN(created_at) AS first_at\n  FROM deposits\n  WHERE status = 'completed'\n  GROUP BY user_id\n)\nSELECT DATE_TRUNC('month', u.signed_up_at + INTERVAL 7 HOUR) AS cohort,\n  COUNT(*) AS users,\n  SUM(CASE WHEN ____ THEN 1 ELSE 0 END) AS depositors\nFROM users AS u\nLEFT JOIN first_deposit AS f ON f.user_id = u.user_id\nGROUP BY cohort",
      solution: "WITH first_deposit AS (\n  SELECT user_id, MIN(created_at) AS first_at\n  FROM deposits\n  WHERE status = 'completed'\n  GROUP BY user_id\n)\nSELECT DATE_TRUNC('month', u.signed_up_at + INTERVAL 7 HOUR) AS cohort,\n  COUNT(*) AS users,\n  SUM(CASE WHEN f.first_at < u.signed_up_at + INTERVAL 7 DAY THEN 1 ELSE 0 END) AS depositors\nFROM users AS u\nLEFT JOIN first_deposit AS f ON f.user_id = u.user_id\nGROUP BY cohort",
      hints: ['Each person has their own deadline: sign-up plus 7 days.', 'Compare the time of the first deposit with that deadline.', 'CODE\n  SUM(CASE WHEN f.first_at < u.signed_up_at + INTERVAL … DAY\n    THEN 1 ELSE 0 END) AS depositors'],
      why: 'Both times are in UTC, so you can compare them directly. The Jakarta shift is only needed to decide the month.',
      wrong: [{ code: "WITH first_deposit AS (SELECT user_id, MIN(created_at) AS first_at FROM deposits WHERE status = 'completed' GROUP BY user_id) SELECT DATE_TRUNC('month', u.signed_up_at + INTERVAL 7 HOUR) AS cohort, COUNT(*) AS users, COUNT(f.first_at) AS depositors FROM users AS u LEFT JOIN first_deposit AS f ON f.user_id = u.user_id GROUP BY cohort", note: 'deposits at any time, so old cohorts win' }],
      similar: { prompt: 'Do the same with trades: for each [[cohort]], show [[users]] and how many made their first **trade** within **14 days** after sign-up, called [[traders]]. Remember that [[traded_at]] is in Jakarta time.', starter: '', solution: "WITH first_trade AS (SELECT user_id, MIN(traded_at) - INTERVAL 7 HOUR AS first_at FROM trades GROUP BY user_id) SELECT DATE_TRUNC('month', u.signed_up_at + INTERVAL 7 HOUR) AS cohort, COUNT(*) AS users, SUM(CASE WHEN f.first_at < u.signed_up_at + INTERVAL 14 DAY THEN 1 ELSE 0 END) AS traders FROM users AS u LEFT JOIN first_trade AS f ON f.user_id = u.user_id GROUP BY cohort", why: 'Bring the trade time to UTC before you compare it with sign-up.', wrong: [{ code: "WITH first_trade AS (SELECT user_id, MIN(traded_at) - INTERVAL 7 HOUR AS first_at FROM trades GROUP BY user_id) SELECT DATE_TRUNC('month', u.signed_up_at + INTERVAL 7 HOUR) AS cohort, COUNT(*) AS users, COUNT(f.first_at) AS traders FROM users AS u LEFT JOIN first_trade AS f ON f.user_id = u.user_id GROUP BY cohort", note: 'no time limit' }] } },

    { id: 's17-e3', skill: 'funnel', level: 'fix', title: 'The false alarm about December',
      says: { from: 'Maya', text: 'It is not bad, it is not finished! I was ready to write a very sad email.' },
      prompt: `This is the report that Maya's boss saw: the share of each cohort with a deposit within 30 days. December looks terrible.

Keep only cohorts in which **everyone** has already had 30 days. Our data ends on 31 December 2026.`,
      starter: "WITH first_deposit AS (\n  SELECT user_id, MIN(created_at) AS first_at\n  FROM deposits\n  WHERE status = 'completed'\n  GROUP BY user_id\n)\nSELECT DATE_TRUNC('month', u.signed_up_at + INTERVAL 7 HOUR) AS cohort,\n  COUNT(*) AS users,\n  ROUND(100.0 * SUM(CASE WHEN f.first_at < u.signed_up_at + INTERVAL 30 DAY\n    THEN 1 ELSE 0 END) / COUNT(*), 1) AS rate\nFROM users AS u\nLEFT JOIN first_deposit AS f ON f.user_id = u.user_id\nGROUP BY cohort\nORDER BY cohort",
      solution: "WITH first_deposit AS (\n  SELECT user_id, MIN(created_at) AS first_at\n  FROM deposits\n  WHERE status = 'completed'\n  GROUP BY user_id\n)\nSELECT DATE_TRUNC('month', u.signed_up_at + INTERVAL 7 HOUR) AS cohort,\n  COUNT(*) AS users,\n  ROUND(100.0 * SUM(CASE WHEN f.first_at < u.signed_up_at + INTERVAL 30 DAY\n    THEN 1 ELSE 0 END) / COUNT(*), 1) AS rate\nFROM users AS u\nLEFT JOIN first_deposit AS f ON f.user_id = u.user_id\nWHERE u.signed_up_at + INTERVAL 7 HOUR < '2026-12-01'\nGROUP BY cohort\nORDER BY cohort",
      ordered: true,
      hints: ['Someone signed up on 30 November. When are their 30 days over? And someone from 15 December?', 'Which is the last month in which everyone has had 30 days? Filter on the sign-up time in Jakarta.', "CODE\nWHERE u.signed_up_at + INTERVAL 7 HOUR < '2026-…-01'\nGROUP BY cohort"],
      why: 'November is the last complete cohort. December is not worse. It is **unfinished**: most of its people have not had 30 days. We can judge it at the end of January.',
      wrong: [{ code: "WITH first_deposit AS (SELECT user_id, MIN(created_at) AS first_at FROM deposits WHERE status = 'completed' GROUP BY user_id) SELECT DATE_TRUNC('month', u.signed_up_at + INTERVAL 7 HOUR) AS cohort, COUNT(*) AS users, ROUND(100.0 * SUM(CASE WHEN f.first_at < u.signed_up_at + INTERVAL 30 DAY THEN 1 ELSE 0 END) / COUNT(*), 1) AS rate FROM users AS u LEFT JOIN first_deposit AS f ON f.user_id = u.user_id WHERE u.signed_up_at + INTERVAL 7 HOUR < '2026-11-01' GROUP BY cohort ORDER BY cohort", note: 'November is complete and should stay' }],
      similar: { prompt: 'This shows, for each cohort, the share of users who traded within **60 days** after sign-up. Fix it: keep only cohorts in which everyone has had 60 days. Our data ends on 31 December 2026.', starter: "WITH first_trade AS (\n  SELECT user_id, MIN(traded_at) - INTERVAL 7 HOUR AS first_at\n  FROM trades GROUP BY user_id\n)\nSELECT DATE_TRUNC('month', u.signed_up_at + INTERVAL 7 HOUR) AS cohort,\n  ROUND(100.0 * SUM(CASE WHEN f.first_at < u.signed_up_at + INTERVAL 60 DAY\n    THEN 1 ELSE 0 END) / COUNT(*), 1) AS rate\nFROM users AS u\nLEFT JOIN first_trade AS f ON f.user_id = u.user_id\nGROUP BY cohort", solution: "WITH first_trade AS (SELECT user_id, MIN(traded_at) - INTERVAL 7 HOUR AS first_at FROM trades GROUP BY user_id) SELECT DATE_TRUNC('month', u.signed_up_at + INTERVAL 7 HOUR) AS cohort, ROUND(100.0 * SUM(CASE WHEN f.first_at < u.signed_up_at + INTERVAL 60 DAY THEN 1 ELSE 0 END) / COUNT(*), 1) AS rate FROM users AS u LEFT JOIN first_trade AS f ON f.user_id = u.user_id WHERE u.signed_up_at + INTERVAL 7 HOUR < '2026-11-01' GROUP BY cohort", why: 'A user from 31 October reaches 60 days on 30 December. A longer window means fewer finished cohorts.', wrong: [{ code: "WITH first_trade AS (SELECT user_id, MIN(traded_at) - INTERVAL 7 HOUR AS first_at FROM trades GROUP BY user_id) SELECT DATE_TRUNC('month', u.signed_up_at + INTERVAL 7 HOUR) AS cohort, ROUND(100.0 * SUM(CASE WHEN f.first_at < u.signed_up_at + INTERVAL 60 DAY THEN 1 ELSE 0 END) / COUNT(*), 1) AS rate FROM users AS u LEFT JOIN first_trade AS f ON f.user_id = u.user_id WHERE u.signed_up_at + INTERVAL 7 HOUR < '2026-12-01' GROUP BY cohort", note: 'November has not had 60 days' }] } },

    { id: 's17-e4', skill: 'funnel', level: 'supported', title: 'Who came back the next month?',
      prompt: `Now retention. For each [[cohort]], show the number of [[users]], and [[active_next_month]]: how many of them made at least one trade in the calendar month **after** their sign-up month.

The two steps are ready.`,
      starter: "WITH cohorts AS (\n  SELECT user_id,\n    DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS cohort\n  FROM users\n),\nactive AS (\n  SELECT DISTINCT user_id,\n    DATE_TRUNC('month', traded_at) AS month\n  FROM trades\n)\n",
      solution: "WITH cohorts AS (\n  SELECT user_id,\n    DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS cohort\n  FROM users\n),\nactive AS (\n  SELECT DISTINCT user_id,\n    DATE_TRUNC('month', traded_at) AS month\n  FROM trades\n)\nSELECT c.cohort,\n  COUNT(*) AS users,\n  COUNT(a.user_id) AS active_next_month\nFROM cohorts AS c\nLEFT JOIN active AS a\n  ON a.user_id = c.user_id\n  AND a.month = c.cohort + INTERVAL 1 MONTH\nGROUP BY c.cohort",
      hints: ['Keep all users of the cohort, and look for one particular month of activity.', 'LEFT JOIN with two conditions: the same user, and the month right after the cohort month.', 'CODE\nFROM cohorts AS c\nLEFT JOIN active AS a\n  ON a.user_id = c.user_id\n  AND a.month = c.cohort + INTERVAL 1 MONTH\nGROUP BY c.cohort'],
      why: 'In the step [[active]], a person has one row for each month, however often they traded. So the join finds at most one row per person, and nothing multiplies.',
      wrong: [{ code: "WITH cohorts AS (SELECT user_id, DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS cohort FROM users), active AS (SELECT DISTINCT user_id, DATE_TRUNC('month', traded_at) AS month FROM trades) SELECT c.cohort, COUNT(*) AS users, COUNT(a.user_id) AS active_next_month FROM cohorts AS c LEFT JOIN active AS a ON a.user_id = c.user_id GROUP BY c.cohort", note: 'any month, and rows multiply' }, { code: "WITH cohorts AS (SELECT user_id, DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS cohort FROM users), active AS (SELECT DISTINCT user_id, DATE_TRUNC('month', traded_at) AS month FROM trades) SELECT c.cohort, COUNT(*) AS users, COUNT(a.user_id) AS active_next_month FROM cohorts AS c LEFT JOIN active AS a ON a.user_id = c.user_id AND a.month = c.cohort GROUP BY c.cohort", note: 'the sign-up month itself' }],
      similar: { prompt: 'For each [[cohort]], show [[users]] and [[active_month_3]]: how many made a trade in the **third** month after their sign-up month.', starter: "WITH cohorts AS (\n  SELECT user_id,\n    DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS cohort\n  FROM users\n),\nactive AS (\n  SELECT DISTINCT user_id,\n    DATE_TRUNC('month', traded_at) AS month\n  FROM trades\n)\n", solution: "WITH cohorts AS (SELECT user_id, DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS cohort FROM users), active AS (SELECT DISTINCT user_id, DATE_TRUNC('month', traded_at) AS month FROM trades) SELECT c.cohort, COUNT(*) AS users, COUNT(a.user_id) AS active_month_3 FROM cohorts AS c LEFT JOIN active AS a ON a.user_id = c.user_id AND a.month = c.cohort + INTERVAL 3 MONTH GROUP BY c.cohort", why: 'October, November and December show 0, because their third month has not happened yet. Zero is not always bad news.', wrong: [{ code: "WITH cohorts AS (SELECT user_id, DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS cohort FROM users), active AS (SELECT DISTINCT user_id, DATE_TRUNC('month', traded_at) AS month FROM trades) SELECT c.cohort, COUNT(*) AS users, COUNT(a.user_id) AS active_month_3 FROM cohorts AS c LEFT JOIN active AS a ON a.user_id = c.user_id AND a.month = c.cohort + INTERVAL 2 MONTH GROUP BY c.cohort", note: 'the second month' }] } },

    { id: 's17-e5', skill: 'funnel', level: 'independent', title: 'How late is our data?',
      prompt: `For each [[method]], show the number of [[deposits]], and how many were [[late]]: loaded **2 days or more** after they were made. Use [[created_at]] and [[loaded_at]].`,
      starter: '',
      solution: 'SELECT method,\n  COUNT(*) AS deposits,\n  SUM(CASE WHEN loaded_at >= created_at + INTERVAL 2 DAY THEN 1 ELSE 0 END) AS late\nFROM deposits\nGROUP BY method',
      hints: ['Each row has its own deadline: created_at plus 2 days.', 'Count the late ones with CASE, and group by method.', 'CODE\n  SUM(CASE WHEN loaded_at >= created_at + INTERVAL … DAY\n    THEN 1 ELSE 0 END) AS late'],
      why: '68 of 2,537 records came late, some by more than 8 days. So yesterday\'s total can still grow. For a daily report, wait, or mark the last days as "not final".',
      wrong: [{ code: 'SELECT method, COUNT(*) AS deposits, SUM(CASE WHEN loaded_at > created_at THEN 1 ELSE 0 END) AS late FROM deposits GROUP BY method', note: 'every record takes some minutes' }],
      similar: { prompt: 'For each [[status]] in [[kyc]], show the number of [[checks]], and how many were [[slow]]: reviewed **1 day or more** after they were submitted.', starter: '', solution: 'SELECT status, COUNT(*) AS checks, SUM(CASE WHEN reviewed_at >= submitted_at + INTERVAL 1 DAY THEN 1 ELSE 0 END) AS slow FROM kyc GROUP BY status', why: 'Pending checks have no review time, so CASE sends them to ELSE and counts 0.', wrong: [{ code: 'SELECT status, COUNT(*) AS checks, COUNT(reviewed_at) AS slow FROM kyc GROUP BY status', note: 'every reviewed check' }] } },
  ],

  apply: {
    exercise: { id: 's17-a1', skill: 'funnel', level: 'independent', title: 'A fair cohort table',
      says: { from: 'Maya', text: 'A table I can show without explaining for ten minutes. Thank you.' },
      prompt: `Make a table that Maya can trust. For each [[cohort]] whose **next month is complete**, show:

- [[users]]
- [[active_next_month]]: users with a trade in the month after sign-up
- [[retention]]: that number as a percentage of users, 1 decimal

Sort by cohort.`,
      starter: '',
      solution: "WITH cohorts AS (\n  SELECT user_id,\n    DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS cohort\n  FROM users\n),\nactive AS (\n  SELECT DISTINCT user_id,\n    DATE_TRUNC('month', traded_at) AS month\n  FROM trades\n)\nSELECT c.cohort,\n  COUNT(*) AS users,\n  COUNT(a.user_id) AS active_next_month,\n  ROUND(100.0 * COUNT(a.user_id) / COUNT(*), 1) AS retention\nFROM cohorts AS c\nLEFT JOIN active AS a\n  ON a.user_id = c.user_id\n  AND a.month = c.cohort + INTERVAL 1 MONTH\nWHERE c.cohort < '2026-12-01'\nGROUP BY c.cohort\nORDER BY c.cohort",
      ordered: true,
      hints: ['Take exercise 4 and add the rate.', 'The month after December is January, and we have no data for it. Which cohort must go?', "CODE\n  ROUND(100.0 * COUNT(a.user_id) / COUNT(*), 1) AS retention\n…\nWHERE c.cohort < '…'\nGROUP BY c.cohort"],
      why: 'Without the filter, December would show 0.0%, and someone would call an emergency meeting. An empty future is not a failure.',
      wrong: [{ code: "WITH cohorts AS (SELECT user_id, DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS cohort FROM users), active AS (SELECT DISTINCT user_id, DATE_TRUNC('month', traded_at) AS month FROM trades) SELECT c.cohort, COUNT(*) AS users, COUNT(a.user_id) AS active_next_month, ROUND(100.0 * COUNT(a.user_id) / COUNT(*), 1) AS retention FROM cohorts AS c LEFT JOIN active AS a ON a.user_id = c.user_id AND a.month = c.cohort + INTERVAL 1 MONTH GROUP BY c.cohort ORDER BY c.cohort", note: 'December is still there' }],
      similar: { prompt: 'Make the same table for the **second** month after sign-up: [[cohort]], [[users]], [[active_month_2]] and [[retention]], only for cohorts whose second month is complete. Sort by cohort.', starter: '', ordered: true, solution: "WITH cohorts AS (SELECT user_id, DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS cohort FROM users), active AS (SELECT DISTINCT user_id, DATE_TRUNC('month', traded_at) AS month FROM trades) SELECT c.cohort, COUNT(*) AS users, COUNT(a.user_id) AS active_month_2, ROUND(100.0 * COUNT(a.user_id) / COUNT(*), 1) AS retention FROM cohorts AS c LEFT JOIN active AS a ON a.user_id = c.user_id AND a.month = c.cohort + INTERVAL 2 MONTH WHERE c.cohort < '2026-11-01' GROUP BY c.cohort ORDER BY c.cohort", why: "October's second month is December, and that is complete.", wrong: [{ code: "WITH cohorts AS (SELECT user_id, DATE_TRUNC('month', signed_up_at + INTERVAL 7 HOUR) AS cohort FROM users), active AS (SELECT DISTINCT user_id, DATE_TRUNC('month', traded_at) AS month FROM trades) SELECT c.cohort, COUNT(*) AS users, COUNT(a.user_id) AS active_month_2, ROUND(100.0 * COUNT(a.user_id) / COUNT(*), 1) AS retention FROM cohorts AS c LEFT JOIN active AS a ON a.user_id = c.user_id AND a.month = c.cohort + INTERVAL 2 MONTH WHERE c.cohort < '2026-12-01' GROUP BY c.cohort ORDER BY c.cohort", note: 'November has no second month yet' }] } },
    explain: {
      to: 'Maya\'s boss',
      prompt: `Write the message to Maya's boss in 3 sentences: should they stop the campaign because of the 21.6%? Use the word "cohort".`,
      model: `The December cohort is not finished: most of these people signed up less than 30 days ago, so they have not had the same chance to deposit as the October cohort. The 21.6% can still go up, and some December records may still arrive late. I suggest that we do not decide on this number, and compare again at the end of January, when everyone has had 30 days.` },
  },

  recall: [
    { id: 's17-r1', skill: 'funnel', q: 'What is a cohort?', options: ['A type of join', 'A group of people who started in the same period', 'The last month of data'], answer: 1, why: 'For example: everyone who signed up in October.' },
    { id: 's17-r2', skill: 'funnel', q: 'The newest cohort looks worst. What do you check first?', options: ['Whether everyone in it has had the full window', 'Whether the campaign was too expensive', 'Whether the column names are right'], answer: 0, why: 'People who joined last week cannot have 30 days of history.' },
    { id: 's17-r3', skill: 'funnel', q: 'Why use "within 30 days" and not "ever"?', options: ['It is easier to write', 'Older cohorts had more time, so "ever" is unfair', '"Ever" does not work in SQL'], answer: 1, why: 'Give everyone the same window.' },
    { id: 's17-r4', skill: 'funnel', q: '[[loaded_at]] is 5 days after [[created_at]]. What does it mean?', options: ['The deposit took 5 days', 'The record reached our database late', 'The record is a duplicate'], answer: 1, why: 'Until then, the total for that day was too low.' },
    { id: 's17-r5', skill: 'funnel', q: 'Which order does BigQuery use?', options: ['[[DATE_DIFF(start, end, DAY)]]', '[[DATE_DIFF(end, start, DAY)]]'], answer: 1, why: 'The end comes first. In DuckDB, the start comes first.' },
  ],

  facts: [
    { sql: "SELECT round(100.0 * count(*) FILTER (f < signed_up_at + INTERVAL 30 DAY) / count(*), 1) FROM users LEFT JOIN (SELECT user_id, min(created_at) AS f FROM deposits WHERE status = 'completed' GROUP BY 1) USING (user_id) WHERE strftime(signed_up_at + INTERVAL 7 HOUR, '%m') = '10'", is: 31.3 },
    { sql: "SELECT round(100.0 * count(*) FILTER (f < signed_up_at + INTERVAL 30 DAY) / count(*), 1) FROM users LEFT JOIN (SELECT user_id, min(created_at) AS f FROM deposits WHERE status = 'completed' GROUP BY 1) USING (user_id) WHERE strftime(signed_up_at + INTERVAL 7 HOUR, '%m') = '12'", is: 21.6 },
    { sql: 'SELECT count(*) FROM deposits WHERE loaded_at >= created_at + INTERVAL 2 DAY', is: 68 },
    { sql: 'SELECT count(*) FROM deposits', is: 2537 },
    { sql: 'SELECT max(loaded_at - created_at) > INTERVAL 8 DAY FROM deposits', is: true },
    { sql: "SELECT CAST(CAST(max(created_at) + INTERVAL 7 HOUR AS DATE) AS VARCHAR) FROM deposits", is: '2026-12-31' },
    { sql: "SELECT count(*) FROM users WHERE strftime(signed_up_at + INTERVAL 7 HOUR, '%m') = '12' AND CAST(signed_up_at + INTERVAL 7 HOUR AS DATE) > DATE '2026-12-01'", is: 355 },
    { sql: "SELECT date_diff('day', DATE '2026-12-20', DATE '2026-12-31')", is: 11 },
    { sql: "SELECT date_diff('day', DATE '2026-10-31', DATE '2026-12-30')", is: 60 },
  ],

  cheats: [
    { title: 'Within 30 days of sign-up', code: 'SUM(CASE WHEN f.first_at < u.signed_up_at + INTERVAL 30 DAY\n    THEN 1 ELSE 0 END) AS depositors', note: 'Leave out cohorts that have not had 30 days yet.' },
    { title: 'Active one month later', code: 'LEFT JOIN active AS a\n  ON a.user_id = c.user_id\n  AND a.month = c.cohort + INTERVAL 1 MONTH', note: 'active has one row per person per month.' },
    { title: 'Days between two dates', code: "date_diff('day', start_date, end_date)", note: 'BigQuery: DATE_DIFF(end_date, start_date, DAY).' },
  ],
});
