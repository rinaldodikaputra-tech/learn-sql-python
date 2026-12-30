// Session 16. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Formatting inside text: **bold**, [[code]], a blank line starts a new paragraph, "- " starts a list item.
lesson({
  id: 16,
  title: 'Funnels',
  case: 'Where do they give up?',
  goal: 'measure how many people reach each step, in the right order, and find the biggest drop.',

  story: {
    from: 'Dewi', role: 'Product',
    text: 'A new user must sign up, pass the identity check, make a deposit, and only then trade. Many give up on the way, but we do not know where. Which step should my team fix first?',
    thanks: 'So we know where, and not yet why. I will talk to ten people who stopped there. Then we have both.',
  },

  learn: [
    { type: 'text', md: `Today's concept is the **funnel**: a list of steps, and how many people reach each one. It is wide at the top and narrow at the bottom.

A funnel has three rules:

- Count **people**, not events.
- The steps must happen **in order**.
- Everyone counts, also people who stopped at step 1. So you need LEFT JOIN.` },
    { type: 'text', md: `**The recipe**

1. For each step, make a small table with **one row for each person** who reached it, and the first time they did.
2. Start from all users, and LEFT JOIN each step.
3. Count. COUNT(column) skips NULLs, so it counts exactly the people who reached the step.` },
    { type: 'example', title: 'From sign-up to first deposit', lang: 'sql',
      code: `WITH real_users AS (
  SELECT user_id FROM users
  WHERE email NOT LIKE '%@kancil.test'
),
approved AS (
  SELECT DISTINCT user_id FROM kyc
  WHERE status = 'approved'
),
deposited AS (
  SELECT user_id, MIN(created_at) AS first_deposit
  FROM deposits
  WHERE status = 'completed'
  GROUP BY user_id
)
SELECT COUNT(*) AS signed_up,
  COUNT(a.user_id) AS approved,
  COUNT(d.user_id) AS deposited
FROM real_users AS u
LEFT JOIN approved AS a ON a.user_id = u.user_id
LEFT JOIN deposited AS d ON d.user_id = u.user_id`,
      steps: [
        ['real_users', 'Everyone except our own test accounts. This is the top of the funnel.'],
        ['approved', 'One row for each person who passed the identity check.'],
        ['MIN(created_at)', 'The first deposit of each person. One row each, so the joins are safe.'],
        ['LEFT JOIN', 'Keep all users. Those who did not reach a step get NULL.'],
        ['COUNT(a.user_id)', 'Counts only people who are not NULL there: they reached the step.'],
      ] },
    { type: 'visual', spec: { kind: 'filter', title: 'Reached the step, and in the right order?', table: 'a table with one row per user',
      rowsSql: `SELECT u.user_id,
        (SELECT strftime(min(created_at), '%m-%d %H:%M') FROM deposits d WHERE d.user_id = u.user_id AND status = 'completed') AS first_deposit,
        (SELECT strftime(min(traded_at) - INTERVAL 7 HOUR, '%m-%d %H:%M') FROM trades t WHERE t.user_id = u.user_id) AS first_trade
        FROM users u WHERE u.user_id IN (1, 9, 11, 15, 34, 56) ORDER BY u.user_id`,
      conditions: [{ label: 'traded?', sql: 'first_trade IS NOT NULL' }, { label: 'after deposit?', sql: 'first_trade > first_deposit' }],
      keepSql: 'first_trade > first_deposit', keepLabel: 'step 4?' } },
    { type: 'text', md: `Users 34 and 56 traded, but **before** their first deposit. Perhaps they received a gift from us. They did not walk through the funnel, so they do not count in step 4.

**Two kinds of percentage**

- **Of the step before:** where do people drop out?
- **Of the top:** how much is left overall?

Say which one you use. They answer different questions.` },
    { type: 'whatif', title: 'you look at one channel?',
      ask: 'Compare referral with influencer. At which step do the two channels differ most?',
      template: "WITH approved AS (\n  SELECT DISTINCT user_id FROM kyc WHERE status = 'approved'\n),\ndeposited AS (\n  SELECT DISTINCT user_id FROM deposits WHERE status = 'completed'\n)\nSELECT COUNT(*) AS signed_up,\n  ROUND(100.0 * COUNT(a.user_id) / COUNT(*), 1) AS approved_pct,\n  ROUND(100.0 * COUNT(d.user_id) / COUNT(a.user_id), 1) AS deposited_pct_of_approved\nFROM users AS u\nLEFT JOIN approved AS a ON a.user_id = u.user_id\nLEFT JOIN deposited AS d ON d.user_id = u.user_id\nWHERE u.email NOT LIKE '%@kancil.test'\n  AND u.signup_channel = '{{c}}'",
      controls: [{ name: 'c', label: 'Channel', type: 'choice', value: 'referral', options: [{ label: 'referral', value: 'referral' }, { label: 'partner', value: 'partner' }, { label: 'organic', value: 'organic' }, { label: 'paid social', value: 'paid_social' }, { label: 'influencer', value: 'influencer' }] }] },
    { type: 'work', md: `A funnel shows **where** people stop. It does not show **why**. Use it to choose where to look, and then talk to users or run a test. Also write your step definitions down: "deposited" can mean tried, completed, or completed within 30 days.` },
    { type: 'bigquery', md: `The same query runs in BigQuery. For counting steps, you will often see [[COUNTIF(first_trade > first_deposit)]]. Remember to bring all times to one timezone before you compare them. In BigQuery, a TIMESTAMP is always a moment in UTC, but a DATETIME has no timezone, so check the column type.` },
  ],

  practice: [
    { id: 's16-e1', skill: 'funnel', level: 'guided', title: 'One row for each person',
      prompt: 'Make the building block for the deposit step: show each [[user_id]] with the time of their **first completed deposit**, called [[first_deposit]].',
      starter: "SELECT user_id, ____(created_at) AS first_deposit\nFROM deposits\nWHERE status = '____'\nGROUP BY ____",
      solution: "SELECT user_id, MIN(created_at) AS first_deposit\nFROM deposits\nWHERE status = 'completed'\nGROUP BY user_id",
      hints: ['The first moment is the smallest time.', 'Use MIN, one group per user.', "CODE\nSELECT user_id, MIN(…) AS first_deposit"],
      why: 'Now user_id is unique, so joining this to users cannot multiply rows.',
      wrong: [{ code: 'SELECT user_id, MIN(created_at) AS first_deposit FROM deposits GROUP BY user_id', note: 'failed deposits count' }, { code: "SELECT user_id, created_at AS first_deposit FROM deposits WHERE status = 'completed'", note: 'one row per deposit' }],
      similar: { prompt: 'Make the block for the trade step: each [[user_id]] with the time of their first trade **in UTC**, called [[first_trade]]. ([[traded_at]] is in Jakarta time.)', starter: '', solution: 'SELECT user_id, MIN(traded_at) - INTERVAL 7 HOUR AS first_trade FROM trades GROUP BY user_id', why: 'Convert it here, so that all steps use one timezone.', wrong: [{ code: 'SELECT user_id, MIN(traded_at) AS first_trade FROM trades GROUP BY user_id', note: 'still Jakarta time' }] } },

    { id: 's16-e2', skill: 'funnel', level: 'guided', title: 'Count the steps',
      prompt: `The three steps are ready. In one row, show how many people [[signed_up]], were [[approved]], and [[deposited]].`,
      starter: "WITH real_users AS (\n  SELECT user_id FROM users WHERE email NOT LIKE '%@kancil.test'\n),\napproved AS (\n  SELECT DISTINCT user_id FROM kyc WHERE status = 'approved'\n),\ndeposited AS (\n  SELECT DISTINCT user_id FROM deposits WHERE status = 'completed'\n)\nSELECT COUNT(*) AS signed_up,\n  COUNT(____) AS approved,\n  COUNT(____) AS deposited\nFROM real_users AS u\n____ approved AS a ON a.user_id = u.user_id\n____ deposited AS d ON d.user_id = u.user_id",
      solution: "WITH real_users AS (\n  SELECT user_id FROM users WHERE email NOT LIKE '%@kancil.test'\n),\napproved AS (\n  SELECT DISTINCT user_id FROM kyc WHERE status = 'approved'\n),\ndeposited AS (\n  SELECT DISTINCT user_id FROM deposits WHERE status = 'completed'\n)\nSELECT COUNT(*) AS signed_up,\n  COUNT(a.user_id) AS approved,\n  COUNT(d.user_id) AS deposited\nFROM real_users AS u\nLEFT JOIN approved AS a ON a.user_id = u.user_id\nLEFT JOIN deposited AS d ON d.user_id = u.user_id",
      hints: ['People who stopped early must stay in the result. Which join keeps them?', 'After the join, a person who did not reach a step has NULL there. Which COUNT skips NULLs?', 'CODE\n  COUNT(a.user_id) AS approved,\n  COUNT(d.…) AS deposited\nFROM real_users AS u\nLEFT JOIN approved AS a …'],
      why: '2,969 signed up, 2,232 were approved, and 891 deposited. The numbers can only get smaller. If one grows, something is wrong.',
      wrong: [{ code: "WITH real_users AS (SELECT user_id FROM users WHERE email NOT LIKE '%@kancil.test'), approved AS (SELECT DISTINCT user_id FROM kyc WHERE status = 'approved'), deposited AS (SELECT DISTINCT user_id FROM deposits WHERE status = 'completed') SELECT COUNT(*) AS signed_up, COUNT(a.user_id) AS approved, COUNT(d.user_id) AS deposited FROM real_users AS u JOIN approved AS a ON a.user_id = u.user_id JOIN deposited AS d ON d.user_id = u.user_id", note: 'JOIN keeps only people who finished every step' }],
      similar: { prompt: 'Make a funnel for push notifications. In one row, show how many real users [[signed_up]] (no test emails), how many [[received]] at least one push, and how many [[opened]] at least one.', starter: '', solution: "WITH real_users AS (SELECT user_id FROM users WHERE email NOT LIKE '%@kancil.test'), received AS (SELECT DISTINCT user_id FROM push_sends), opened AS (SELECT DISTINCT user_id FROM push_sends WHERE opened_at IS NOT NULL) SELECT COUNT(*) AS signed_up, COUNT(r.user_id) AS received, COUNT(o.user_id) AS opened FROM real_users AS u LEFT JOIN received AS r ON r.user_id = u.user_id LEFT JOIN opened AS o ON o.user_id = u.user_id", why: 'The recipe works for any list of steps.', wrong: [{ code: "SELECT COUNT(*) AS signed_up, COUNT(p.user_id) AS received, COUNT(p.opened_at) AS opened FROM users AS u LEFT JOIN push_sends AS p ON p.user_id = u.user_id WHERE u.email NOT LIKE '%@kancil.test'", note: 'counts notifications, not people' }] } },

    { id: 's16-e3', skill: 'funnel', level: 'supported', title: 'Where is the biggest drop?',
      prompt: `Turn the counts into step rates. In one row, show:

- [[approved_pct]]: approved, as a percentage of signed up
- [[deposited_pct]]: deposited, as a percentage of **approved**

Round both to 1 decimal.`,
      starter: "WITH real_users AS (\n  SELECT user_id FROM users WHERE email NOT LIKE '%@kancil.test'\n),\napproved AS (\n  SELECT DISTINCT user_id FROM kyc WHERE status = 'approved'\n),\ndeposited AS (\n  SELECT DISTINCT user_id FROM deposits WHERE status = 'completed'\n)\n",
      solution: "WITH real_users AS (\n  SELECT user_id FROM users WHERE email NOT LIKE '%@kancil.test'\n),\napproved AS (\n  SELECT DISTINCT user_id FROM kyc WHERE status = 'approved'\n),\ndeposited AS (\n  SELECT DISTINCT user_id FROM deposits WHERE status = 'completed'\n)\nSELECT ROUND(100.0 * COUNT(a.user_id) / COUNT(*), 1) AS approved_pct,\n  ROUND(100.0 * COUNT(d.user_id) / COUNT(a.user_id), 1) AS deposited_pct\nFROM real_users AS u\nLEFT JOIN approved AS a ON a.user_id = u.user_id\nLEFT JOIN deposited AS d ON d.user_id = u.user_id",
      hints: ['Use the same joins as in exercise 2. Only SELECT changes.', 'Divide each step by the step before it.', 'CODE\nSELECT ROUND(100.0 * COUNT(a.user_id) / COUNT(*), 1) AS approved_pct,\n  ROUND(100.0 * COUNT(…) / COUNT(…), 1) AS deposited_pct'],
      why: '75.2% pass the identity check, but only 39.9% of those people deposit. That is the biggest drop, and it is where the deposit reminder tries to help.',
      wrong: [{ code: "WITH real_users AS (SELECT user_id FROM users WHERE email NOT LIKE '%@kancil.test'), approved AS (SELECT DISTINCT user_id FROM kyc WHERE status = 'approved'), deposited AS (SELECT DISTINCT user_id FROM deposits WHERE status = 'completed') SELECT ROUND(100.0 * COUNT(a.user_id) / COUNT(*), 1) AS approved_pct, ROUND(100.0 * COUNT(d.user_id) / COUNT(*), 1) AS deposited_pct FROM real_users AS u LEFT JOIN approved AS a ON a.user_id = u.user_id LEFT JOIN deposited AS d ON d.user_id = u.user_id", note: 'divided by the top, not by the step before' }],
      similar: { prompt: 'For the push funnel of real users, show in one row: [[received_pct]] (received a push, of signed up) and [[opened_pct]] (opened one, of **received**), 1 decimal.', starter: '', solution: "WITH real_users AS (SELECT user_id FROM users WHERE email NOT LIKE '%@kancil.test'), received AS (SELECT DISTINCT user_id FROM push_sends), opened AS (SELECT DISTINCT user_id FROM push_sends WHERE opened_at IS NOT NULL) SELECT ROUND(100.0 * COUNT(r.user_id) / COUNT(*), 1) AS received_pct, ROUND(100.0 * COUNT(o.user_id) / COUNT(r.user_id), 1) AS opened_pct FROM real_users AS u LEFT JOIN received AS r ON r.user_id = u.user_id LEFT JOIN opened AS o ON o.user_id = u.user_id", why: 'Each step is divided by the one before it.', wrong: [{ code: "WITH real_users AS (SELECT user_id FROM users WHERE email NOT LIKE '%@kancil.test'), received AS (SELECT DISTINCT user_id FROM push_sends), opened AS (SELECT DISTINCT user_id FROM push_sends WHERE opened_at IS NOT NULL) SELECT ROUND(100.0 * COUNT(r.user_id) / COUNT(*), 1) AS received_pct, ROUND(100.0 * COUNT(o.user_id) / COUNT(*), 1) AS opened_pct FROM real_users AS u LEFT JOIN received AS r ON r.user_id = u.user_id LEFT JOIN opened AS o ON o.user_id = u.user_id", note: 'divided by the top' }] } },

    { id: 's16-e4', skill: 'funnel', level: 'fix', title: 'Traders who never walked the funnel',
      says: { from: 'Dewi', text: '104 people found another way in? I want to know how they did that.' },
      prompt: `This counts the last two steps: people who [[deposited]], and people who [[traded]]. But step 4 also counts people whose first trade came **before** their first deposit, or who never deposited.

Fix it: count someone in [[traded]] only if their first trade came **after** their first deposit. (first_trade is already converted to UTC.)`,
      starter: "WITH deposited AS (\n  SELECT user_id, MIN(created_at) AS first_deposit\n  FROM deposits WHERE status = 'completed'\n  GROUP BY user_id\n),\ntraded AS (\n  SELECT user_id, MIN(traded_at) - INTERVAL 7 HOUR AS first_trade\n  FROM trades\n  GROUP BY user_id\n)\nSELECT COUNT(d.user_id) AS deposited,\n  COUNT(t.user_id) AS traded\nFROM users AS u\nLEFT JOIN deposited AS d ON d.user_id = u.user_id\nLEFT JOIN traded AS t ON t.user_id = u.user_id\nWHERE u.email NOT LIKE '%@kancil.test'",
      solution: "WITH deposited AS (\n  SELECT user_id, MIN(created_at) AS first_deposit\n  FROM deposits WHERE status = 'completed'\n  GROUP BY user_id\n),\ntraded AS (\n  SELECT user_id, MIN(traded_at) - INTERVAL 7 HOUR AS first_trade\n  FROM trades\n  GROUP BY user_id\n)\nSELECT COUNT(d.user_id) AS deposited,\n  SUM(CASE WHEN t.first_trade > d.first_deposit THEN 1 ELSE 0 END) AS traded\nFROM users AS u\nLEFT JOIN deposited AS d ON d.user_id = u.user_id\nLEFT JOIN traded AS t ON t.user_id = u.user_id\nWHERE u.email NOT LIKE '%@kancil.test'",
      hints: ['Both times are in the steps already. Which comparison says "in the right order"?', 'Count with CASE: 1 if the trade is later than the deposit, 0 otherwise.', 'CODE\n  SUM(CASE WHEN t.first_trade > … THEN 1 ELSE 0 END) AS traded'],
      why: 'The number falls from 734 to 630. The other 104 people did trade, but not as step 4 of this funnel: 45 traded first, and 59 have no completed deposit at all. How is that possible? That is a good question for Dewi.',
      wrong: [{ code: "WITH deposited AS (SELECT user_id, MIN(created_at) AS first_deposit FROM deposits WHERE status = 'completed' GROUP BY user_id), traded AS (SELECT user_id, MIN(traded_at) - INTERVAL 7 HOUR AS first_trade FROM trades GROUP BY user_id) SELECT COUNT(d.user_id) AS deposited, SUM(CASE WHEN d.user_id IS NOT NULL AND t.user_id IS NOT NULL THEN 1 ELSE 0 END) AS traded FROM users AS u LEFT JOIN deposited AS d ON d.user_id = u.user_id LEFT JOIN traded AS t ON t.user_id = u.user_id WHERE u.email NOT LIKE '%@kancil.test'", note: 'both steps, but order not checked' }],
      similar: { prompt: 'This counts people who got the deposit reminder (campaign 8) and people who [[deposited]]. Fix it so that [[deposited]] counts only people whose **first** completed deposit came **after** the reminder. Keep test accounts in for this one.', starter: "WITH reminded AS (\n  SELECT user_id, sent_at FROM push_sends WHERE campaign_id = 8\n),\ndeposited AS (\n  SELECT user_id, MIN(created_at) AS first_deposit\n  FROM deposits WHERE status = 'completed'\n  GROUP BY user_id\n)\nSELECT COUNT(*) AS reminded,\n  COUNT(d.user_id) AS deposited\nFROM reminded AS r\nLEFT JOIN deposited AS d ON d.user_id = r.user_id", solution: "WITH reminded AS (SELECT user_id, sent_at FROM push_sends WHERE campaign_id = 8), deposited AS (SELECT user_id, MIN(created_at) AS first_deposit FROM deposits WHERE status = 'completed' GROUP BY user_id) SELECT COUNT(*) AS reminded, SUM(CASE WHEN d.first_deposit > r.sent_at THEN 1 ELSE 0 END) AS deposited FROM reminded AS r LEFT JOIN deposited AS d ON d.user_id = r.user_id", why: 'Some people had already deposited before the reminder arrived. A reminder cannot cause something that happened earlier.', wrong: [{ code: "WITH reminded AS (SELECT user_id, sent_at FROM push_sends WHERE campaign_id = 8), deposited AS (SELECT user_id, MIN(created_at) AS first_deposit FROM deposits WHERE status = 'completed' GROUP BY user_id) SELECT COUNT(*) AS reminded, SUM(CASE WHEN d.first_deposit < r.sent_at THEN 1 ELSE 0 END) AS deposited FROM reminded AS r LEFT JOIN deposited AS d ON d.user_id = r.user_id", note: 'the wrong direction' }] } },

    { id: 's16-e5', skill: 'funnel', level: 'independent', title: 'Who is stuck?',
      prompt: `Dewi wants to call some people who are stuck. Show [[user_id]] and [[city]] for **real** users (no test emails) who are **approved** but have **no completed deposit**.`,
      starter: '',
      solution: "SELECT u.user_id, u.city\nFROM users AS u\nJOIN kyc AS k\n  ON k.user_id = u.user_id\n  AND k.status = 'approved'\nLEFT JOIN deposits AS d\n  ON d.user_id = u.user_id\n  AND d.status = 'completed'\nWHERE u.email NOT LIKE '%@kancil.test'\n  AND d.user_id IS NULL",
      hints: ['They must be in one step, and must not be in the next one.', 'JOIN for the step they reached. LEFT JOIN plus IS NULL for the step they did not reach.', "CODE\nJOIN kyc AS k ON … AND k.status = 'approved'\nLEFT JOIN deposits AS d ON … AND d.status = 'completed'\nWHERE … AND d.user_id IS NULL"],
      why: '1,341 people are ready to deposit and have not done it. That is the group behind the 39.9%. You could also write it with [[user_id IN (…)]] and [[user_id NOT IN (…)]].',
      wrong: [{ code: "SELECT u.user_id, u.city FROM users AS u JOIN kyc AS k ON k.user_id = u.user_id AND k.status = 'approved' LEFT JOIN deposits AS d ON d.user_id = u.user_id WHERE u.email NOT LIKE '%@kancil.test' AND d.user_id IS NULL", note: 'misses people whose deposit failed' }, { code: "SELECT u.user_id, u.city FROM users AS u LEFT JOIN deposits AS d ON d.user_id = u.user_id AND d.status = 'completed' WHERE u.email NOT LIKE '%@kancil.test' AND d.user_id IS NULL", note: 'includes people who are not approved' }],
      similar: { prompt: 'Show [[user_id]] and [[device]] for real users with a **completed deposit** who have **never traded**.', starter: '', solution: "SELECT u.user_id, u.device FROM users AS u WHERE u.email NOT LIKE '%@kancil.test' AND u.user_id IN (SELECT user_id FROM deposits WHERE status = 'completed') AND u.user_id NOT IN (SELECT user_id FROM trades)", why: 'In one step, not in the next. Each person appears once.', wrong: [{ code: "SELECT u.user_id, u.device FROM users AS u JOIN deposits AS d ON d.user_id = u.user_id AND d.status = 'completed' LEFT JOIN trades AS t ON t.user_id = u.user_id WHERE u.email NOT LIKE '%@kancil.test' AND t.user_id IS NULL", note: 'one row per deposit, so people repeat' }] } },
  ],

  apply: {
    exercise: { id: 's16-a1', skill: 'funnel', level: 'independent', title: 'The funnel for each channel',
      says: { from: 'Dewi', text: 'The same step, but so different for each channel. One message for everybody will not work.' },
      prompt: `Build Dewi's table for **real users**. For each [[signup_channel]], show:

- [[signed_up]]
- [[approved]]
- [[deposited]] (at least one completed deposit)
- [[deposit_rate]]: deposited, as a percentage of **approved**, 1 decimal

Sort by [[deposit_rate]], highest first.`,
      starter: '',
      solution: "WITH approved AS (\n  SELECT DISTINCT user_id FROM kyc WHERE status = 'approved'\n),\ndeposited AS (\n  SELECT DISTINCT user_id FROM deposits WHERE status = 'completed'\n)\nSELECT u.signup_channel,\n  COUNT(*) AS signed_up,\n  COUNT(a.user_id) AS approved,\n  COUNT(d.user_id) AS deposited,\n  ROUND(100.0 * COUNT(d.user_id) / COUNT(a.user_id), 1) AS deposit_rate\nFROM users AS u\nLEFT JOIN approved AS a ON a.user_id = u.user_id\nLEFT JOIN deposited AS d ON d.user_id = u.user_id\nWHERE u.email NOT LIKE '%@kancil.test'\nGROUP BY u.signup_channel\nORDER BY deposit_rate DESC",
      ordered: true,
      hints: ['It is the funnel from exercise 2, with one row per channel.', 'Add the channel to SELECT and to GROUP BY. Then add the rate from exercise 3.', 'CODE\nSELECT u.signup_channel, COUNT(*) AS signed_up, …\nFROM users AS u\nLEFT JOIN approved AS a ON …\nLEFT JOIN deposited AS d ON …\nWHERE …\nGROUP BY …\nORDER BY …'],
      why: 'The drop is there in every channel, but its size differs a lot: 56.3% of approved referral users deposit, against 23.4% of influencer users. One message for everybody may not be the answer.',
      wrong: [{ code: "WITH approved AS (SELECT DISTINCT user_id FROM kyc WHERE status = 'approved'), deposited AS (SELECT DISTINCT user_id FROM deposits WHERE status = 'completed') SELECT u.signup_channel, COUNT(*) AS signed_up, COUNT(a.user_id) AS approved, COUNT(d.user_id) AS deposited, ROUND(100.0 * COUNT(d.user_id) / COUNT(a.user_id), 1) AS deposit_rate FROM users AS u LEFT JOIN approved AS a ON a.user_id = u.user_id LEFT JOIN deposited AS d ON d.user_id = u.user_id GROUP BY u.signup_channel ORDER BY deposit_rate DESC", note: 'test accounts included' }, { code: "SELECT u.signup_channel, COUNT(*) AS signed_up, COUNT(k.user_id) AS approved, COUNT(d.user_id) AS deposited, ROUND(100.0 * COUNT(d.user_id) / COUNT(k.user_id), 1) AS deposit_rate FROM users AS u LEFT JOIN kyc AS k ON k.user_id = u.user_id AND k.status = 'approved' LEFT JOIN deposits AS d ON d.user_id = u.user_id AND d.status = 'completed' WHERE u.email NOT LIKE '%@kancil.test' GROUP BY u.signup_channel ORDER BY deposit_rate DESC", note: 'deposits multiply the rows' }],
      similar: { prompt: 'Make the same table for each [[device]].', starter: '', solution: "WITH approved AS (SELECT DISTINCT user_id FROM kyc WHERE status = 'approved'), deposited AS (SELECT DISTINCT user_id FROM deposits WHERE status = 'completed') SELECT u.device, COUNT(*) AS signed_up, COUNT(a.user_id) AS approved, COUNT(d.user_id) AS deposited, ROUND(100.0 * COUNT(d.user_id) / COUNT(a.user_id), 1) AS deposit_rate FROM users AS u LEFT JOIN approved AS a ON a.user_id = u.user_id LEFT JOIN deposited AS d ON d.user_id = u.user_id WHERE u.email NOT LIKE '%@kancil.test' GROUP BY u.device ORDER BY deposit_rate DESC", ordered: true, why: 'One recipe, any group.', wrong: [{ code: "WITH approved AS (SELECT DISTINCT user_id FROM kyc WHERE status = 'approved'), deposited AS (SELECT DISTINCT user_id FROM deposits WHERE status = 'completed') SELECT u.device, COUNT(*) AS signed_up, COUNT(a.user_id) AS approved, COUNT(d.user_id) AS deposited, ROUND(100.0 * COUNT(d.user_id) / COUNT(*), 1) AS deposit_rate FROM users AS u LEFT JOIN approved AS a ON a.user_id = u.user_id LEFT JOIN deposited AS d ON d.user_id = u.user_id WHERE u.email NOT LIKE '%@kancil.test' GROUP BY u.device ORDER BY deposit_rate DESC", note: 'divided by signed up' }] } },
    explain: {
      prompt: `Answer Dewi in 3 or 4 sentences. Which step should the team look at first, and what does the funnel **not** tell you?`,
      model: `Look at the step from approved to first deposit. About three in four people pass the identity check, but only 39.9% of them make a deposit, so 1,341 approved people are waiting there. The gap is largest for users who came from influencers. The funnel shows where people stop, not why, so I would ask some of these users, and test a change on one group before giving it to everyone.` },
  },

  recall: [
    { id: 's16-r1', skill: 'funnel', q: 'What do you count in a funnel?', options: ['Events', 'People', 'Money'], answer: 1, why: 'Someone with five deposits reached the step once.' },
    { id: 's16-r2', skill: 'funnel', q: 'Why LEFT JOIN for each step?', options: ['To keep people who stopped early', 'It is faster', 'To remove duplicates'], answer: 0, why: 'With JOIN, only people who finished every step would be left.' },
    { id: 's16-r3', skill: 'funnel', q: 'A person traded before their first deposit. Are they in the step "traded" after "deposited"?', options: ['Yes', 'No'], answer: 1, why: 'Steps must happen in order. Count them separately and ask why it happened.' },
    { id: 's16-r4', skill: 'funnel', q: '500 signed up, 400 approved, 100 deposited. The deposit rate of the step before is…', options: ['20%', '25%', '80%'], answer: 1, why: '100 out of 400 approved. 20% would be the share of the top.' },
    { id: 's16-r5', skill: 'funnel', q: 'What can a funnel tell you?', options: ['Where people stop', 'Why people stop', 'Both'], answer: 0, why: 'For the why, talk to users or run a test.' },
  ],

  facts: [
    { sql: "SELECT count(*) FROM users WHERE email NOT LIKE '%@kancil.test'", is: 2969 },
    { sql: "SELECT count(*) FROM users WHERE email NOT LIKE '%@kancil.test' AND user_id IN (SELECT user_id FROM kyc WHERE status = 'approved')", is: 2232 },
    { sql: "SELECT count(*) FROM users WHERE email NOT LIKE '%@kancil.test' AND user_id IN (SELECT user_id FROM deposits WHERE status = 'completed')", is: 891 },
    { sql: "SELECT count(*) FROM users WHERE email NOT LIKE '%@kancil.test' AND user_id IN (SELECT user_id FROM trades)", is: 734 },
    { sql: "SELECT count(*) FROM (SELECT user_id, min(created_at) AS d FROM deposits WHERE status = 'completed' GROUP BY 1) JOIN (SELECT user_id, min(traded_at) - INTERVAL 7 HOUR AS t FROM trades GROUP BY 1) USING (user_id) JOIN users USING (user_id) WHERE t > d AND email NOT LIKE '%@kancil.test'", is: 630 },
    { sql: "SELECT count(*) FROM (SELECT user_id, min(created_at) AS d FROM deposits WHERE status = 'completed' GROUP BY 1) JOIN (SELECT user_id, min(traded_at) - INTERVAL 7 HOUR AS t FROM trades GROUP BY 1) USING (user_id) JOIN users USING (user_id) WHERE t < d AND email NOT LIKE '%@kancil.test'", is: 45 },
    { sql: "SELECT count(*) FROM users WHERE email NOT LIKE '%@kancil.test' AND user_id IN (SELECT user_id FROM trades) AND user_id NOT IN (SELECT user_id FROM deposits WHERE status = 'completed')", is: 59 },
    { sql: "SELECT count(*) FROM users WHERE email NOT LIKE '%@kancil.test' AND user_id IN (SELECT user_id FROM kyc WHERE status = 'approved') AND user_id NOT IN (SELECT user_id FROM deposits WHERE status = 'completed')", is: 1341 },
    { sql: 'SELECT round(100.0 * 2232 / 2969, 1)', is: 75.2 },
    { sql: 'SELECT round(100.0 * 891 / 2232, 1)', is: 39.9 },
    { sql: "SELECT count(*) FROM deposits WHERE status = 'completed' AND user_id NOT IN (SELECT user_id FROM kyc WHERE status = 'approved')", is: 0 },
    { sql: "SELECT round(100.0 * count(*) FILTER (user_id IN (SELECT user_id FROM deposits WHERE status = 'completed')) / count(*), 1) FROM users WHERE email NOT LIKE '%@kancil.test' AND signup_channel = 'referral' AND user_id IN (SELECT user_id FROM kyc WHERE status = 'approved')", is: 56.3 },
    { sql: "SELECT round(100.0 * count(*) FILTER (user_id IN (SELECT user_id FROM deposits WHERE status = 'completed')) / count(*), 1) FROM users WHERE email NOT LIKE '%@kancil.test' AND signup_channel = 'influencer' AND user_id IN (SELECT user_id FROM kyc WHERE status = 'approved')", is: 23.4 },
  ],

  cheats: [
    { title: 'Funnel recipe', code: "WITH approved AS (\n  SELECT DISTINCT user_id FROM kyc WHERE status = 'approved'\n),\ndeposited AS (\n  SELECT DISTINCT user_id FROM deposits WHERE status = 'completed'\n)\nSELECT COUNT(*) AS signed_up,\n  COUNT(a.user_id) AS approved,\n  COUNT(d.user_id) AS deposited\nFROM users AS u\nLEFT JOIN approved AS a ON a.user_id = u.user_id\nLEFT JOIN deposited AS d ON d.user_id = u.user_id", note: 'One row per person in each step, then LEFT JOIN from all users.' },
    { title: 'Steps in order', code: 'SUM(CASE WHEN t.first_trade > d.first_deposit\n  THEN 1 ELSE 0 END) AS traded', note: 'Bring both times to the same timezone first.' },
  ],
});
