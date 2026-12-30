// Session 42. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Formatting inside text: **bold**, [[code]], a blank line starts a new paragraph, "- " starts a list item.
lesson({
  id: 42,
  title: 'The data request',
  case: 'Three meanings of one word',
  goal: 'define a test result so clearly that two people calculate the same number.',

  story: {
    from: 'Tito', role: 'Data team',
    text: 'I can prepare the reminder test for you. But for Maya, "conversion" is any deposit, for Dewi it is a deposit in the first week, and for Sari it is money that has arrived. Send me one definition, and I will start.',
    thanks: 'This is the first request in months that I do not have to answer with a question. Thank you.',
  },

  learn: [
    { type: 'text', md: `In session 19 you wrote a request about people who **got** the reminder. Now there are **two** groups, and one of them never got anything. That breaks the old definition.

Look at the first two tables of the visual: when does the clock start for somebody without a reminder?` },
    { type: 'visual', spec: { kind: 'join', title: 'Four people in the test, and their reminders', type: 'left',
      left: { name: 'people in the test', sql: 'SELECT user_id, variant, assigned_at FROM (SELECT user_id, variant, strftime(assigned_at, \'%m-%d %H:%M\') AS assigned_at FROM experiment_assignments WHERE experiment_id = 2 AND user_id IN (1397, 1398, 1400, 1401)) ORDER BY user_id' },
      right: { name: 'reminders (campaign 8)', sql: "SELECT user_id, strftime(sent_at, '%m-%d %H:%M') AS sent_at FROM push_sends WHERE campaign_id = 8 AND user_id IN (1397, 1398, 1400, 1401) ORDER BY user_id" },
      leftKey: 'user_id', rightKey: 'user_id', keep: { left: ['user_id', 'variant', 'assigned_at'], right: ['sent_at'] },
      ending: 'The control group has no sent_at. A definition that starts at sent_at can never count these people.' } },
    { type: 'text', md: `**Today's concept: the same clock for both groups**

The clock must start at a moment that **everyone** in the test has. That is [[assigned_at]]: the moment when a person was put into a group.

And count **everyone** in the group, also people who never opened the reminder. If you keep only the openers, you compare interested people with everybody.` },
    { type: 'terms', items: [
      ['Window', 'How long after the start a deposit still counts. For example: 7 days.'],
      ['Primary metric', 'The one number that decides the test. Everything else is background.'],
    ] },
    { type: 'whatif', title: 'you define "conversion" differently?',
      ask: 'Only the control group is shown here. How far apart are the smallest and the largest answer?',
      template: "SELECT COUNT(DISTINCT a.user_id) AS people,\n  COUNT(DISTINCT d.user_id) AS converted,\n  ROUND(100.0 * COUNT(DISTINCT d.user_id) / COUNT(DISTINCT a.user_id), 1) AS pct\nFROM experiment_assignments AS a\nJOIN users AS u ON u.user_id = a.user_id\nLEFT JOIN deposits AS d ON d.user_id = a.user_id\n  AND d.created_at >= a.assigned_at\n  {{status}}\n  {{window}}\nWHERE a.experiment_id = 2 AND a.variant = 'control'\n  AND u.email NOT LIKE '%@kancil.test'",
      controls: [
        { name: 'status', label: 'Which deposits', type: 'choice', value: '', options: [{ label: 'any deposit record', value: '' }, { label: 'only completed', value: "AND d.status = 'completed'" }] },
        { name: 'window', label: 'Window', type: 'choice', value: '', options: [{ label: 'no limit', value: '' }, { label: '30 days', value: 'AND d.created_at < a.assigned_at + INTERVAL 30 DAY' }, { label: '7 days', value: 'AND d.created_at < a.assigned_at + INTERVAL 7 DAY' }] },
      ] },
    { type: 'text', md: `From 28.8% to 41.5%, for the same people.

**Why only the control group?** Because we have not chosen the definition yet. If you see both groups while you choose, you will choose the definition that makes the reminder win, even if you do not want to. So the order is:

1. Write the definition.
2. Then look at the result, once.

The table [[experiments]] helps: it has the question that was written down **before** the test began.` },
    { type: 'bigquery', md: `[[a.assigned_at + INTERVAL 7 DAY]] works there too. Be careful with functions that count days: [[DATE_DIFF(d1, d2, DAY)]] counts how often midnight passes, so 23:59 to 00:01 is "1 day". [[TIMESTAMP_DIFF(t1, t2, DAY)]] counts full periods of 24 hours. In a request, write "7 days (168 hours)", and nobody has to guess.` },
    { type: 'work', md: `Most arguments about test results are arguments about definitions, held too late. If the definition, the window and the rules for strange cases are written down before anybody sees a number, there is little left to argue about.` },
  ],

  practice: [
    { id: 's42-e1', skill: 'abtest', level: 'guided', title: 'What did we promise to measure?',
      prompt: `Before you write a new definition, read the old one. Show the [[name]], [[question]], [[started_on]] and [[ended_on]] of experiment 2.`,
      starter: 'SELECT ____\nFROM ____\nWHERE ____',
      solution: 'SELECT name, question, started_on, ended_on\nFROM experiments\nWHERE experiment_id = 2',
      hints: ['One table has one row for each experiment. Its name is in the text above.', 'Four columns from [[experiments]], and one condition on [[experiment_id]].', 'CODE\nSELECT name, question, started_on, ended_on\nFROM experiments\nWHERE …'],
      why: '"…help new users make a first deposit **within 7 days**." So the window was fixed before the test. We keep it, also if 30 days would look nicer.',
      wrong: [{ code: 'SELECT name, question, started_on, ended_on FROM experiments', note: 'both experiments' }],
      similar: { prompt: 'Now look up the reminder itself: show [[campaign_id]], [[name]] and [[goal]] of the campaign with the name [[deposit_reminder]].', starter: '', solution: "SELECT campaign_id, name, goal FROM push_campaigns WHERE name = 'deposit_reminder'", why: 'Campaign 8 belongs to experiment 2. Nothing in the data says so. A good request does.', wrong: [{ code: 'SELECT campaign_id, name, goal FROM push_campaigns', note: 'all campaigns' }] } },

    { id: 's42-e2', skill: 'abtest', level: 'guided', title: 'Did the groups get what they should?',
      prompt: `For each [[variant]] of experiment 2, count the [[people]], and how many of them were [[reminded]] (they are in [[push_sends]] with campaign 8). Look closely at the result.`,
      starter: 'SELECT a.variant,\n  COUNT(DISTINCT a.user_id) AS people,\n  COUNT(DISTINCT s.user_id) AS reminded\nFROM experiment_assignments AS a\nLEFT JOIN push_sends AS s ON ____\n  AND ____\nWHERE a.experiment_id = 2\nGROUP BY a.variant',
      solution: 'SELECT a.variant,\n  COUNT(DISTINCT a.user_id) AS people,\n  COUNT(DISTINCT s.user_id) AS reminded\nFROM experiment_assignments AS a\nLEFT JOIN push_sends AS s ON s.user_id = a.user_id\n  AND s.campaign_id = 8\nWHERE a.experiment_id = 2\nGROUP BY a.variant',
      hints: ['Two conditions for the join: the same person, and the right campaign.', 'If the campaign stands in WHERE, everyone without a reminder disappears. Put it in ON.', 'CODE\nLEFT JOIN push_sends AS s ON s.user_id = a.user_id\n  AND s.campaign_id = …'],
      why: 'Not perfect: 2 people in the control group were reminded, and 8 in the treatment group were not. Do you remember session 18? Ten people are in **both** groups. Your request needs a rule for them.',
      wrong: [{ code: 'SELECT a.variant, COUNT(DISTINCT a.user_id) AS people, COUNT(DISTINCT s.user_id) AS reminded FROM experiment_assignments AS a LEFT JOIN push_sends AS s ON s.user_id = a.user_id WHERE a.experiment_id = 2 AND s.campaign_id = 8 GROUP BY a.variant', note: 'people without a reminder are gone' }, { code: 'SELECT a.variant, COUNT(DISTINCT a.user_id) AS people, COUNT(DISTINCT s.user_id) AS reminded FROM experiment_assignments AS a LEFT JOIN push_sends AS s ON s.user_id = a.user_id WHERE a.experiment_id = 2 GROUP BY a.variant', note: 'reminded by any campaign' }],
      similar: { prompt: 'Find the ten people: show the [[user_id]] of everyone who is in **more than one** variant of experiment 2.', starter: '', solution: 'SELECT user_id FROM experiment_assignments WHERE experiment_id = 2 GROUP BY user_id HAVING COUNT(DISTINCT variant) > 1', why: 'HAVING filters groups. You need this again in the next session.', wrong: [{ code: 'SELECT user_id FROM experiment_assignments WHERE experiment_id = 2 GROUP BY user_id HAVING COUNT(DISTINCT user_id) > 1', note: 'counts people instead of variants, so nobody is found' }] } },

    { id: 's42-e3', skill: 'request', level: 'supported', title: 'A rule for the ten people', lang: 'choose',
      prompt: `Ten people are in both groups. Which rule is **fair**, so that the result does not depend on what these people did?`,
      options: ['Leave them out of both groups, and write how many there were', 'Keep them where the result looks better', 'Keep them only if they made a deposit', 'Count them in both groups', 'Leave them out only from the treatment group'],
      solution: '0',
      hints: ['A fair rule treats both groups in the same way, and does not look at the deposits.', 'Counting a person twice lets one deposit count for both sides.', 'Only one rule is the same for both groups, and is honest about the number.'],
      why: 'Ten of 641 people is a small loss. Say it in the report. And tell Tito, because the cause can still be there in the next test.',
      wrong: [{ code: '0,3', note: 'one deposit would count for both groups' }, { code: '4', note: 'the groups are treated differently' }],
      similar: { lang: 'choose', prompt: 'Somebody was put into the test and made a deposit two hours later, before the reminder went out (it is sent one day after). What do you do with this person?', options: ['Count the deposit, in both groups in the same way', 'Leave the person out of the treatment group', 'Move the person to the control group'], solution: '0', why: 'The control group has such people too. If you remove them on one side only, the groups are not alike any more.', wrong: [{ code: '1', note: 'the control group would keep these fast people' }] } },

    { id: 's42-e4', skill: 'request', level: 'fix', title: 'The control group has disappeared',
      says: { from: 'Tito', text: 'I wrote that draft too fast. A test without its control group is just a list of people.' },
      prompt: `Tito's first draft counts the real people in each [[variant]]. But the control group has almost disappeared, and some test accounts are still in.

Fix the query, so that it counts **all** real people in both groups. Leave out emails that end in [[@kancil.test]]. (People in both groups may stay for now.)`,
      starter: 'SELECT a.variant,\n  COUNT(DISTINCT a.user_id) AS people\nFROM experiment_assignments AS a\nJOIN push_sends AS s ON s.user_id = a.user_id\n  AND s.campaign_id = 8\nJOIN users AS u ON u.user_id = a.user_id\nWHERE a.experiment_id = 2\n  AND NOT u.is_test\nGROUP BY a.variant',
      solution: "SELECT a.variant,\n  COUNT(DISTINCT a.user_id) AS people\nFROM experiment_assignments AS a\nJOIN users AS u ON u.user_id = a.user_id\nWHERE a.experiment_id = 2\n  AND u.email NOT LIKE '%@kancil.test'\nGROUP BY a.variant",
      hints: ['Which join keeps only people who got a reminder? Does this count need that table at all?', 'Remove the join with push_sends. Then look at the filter for test accounts: the column is_test is not complete.', "CODE\nFROM experiment_assignments AS a\nJOIN users AS u ON u.user_id = a.user_id\nWHERE a.experiment_id = 2\n  AND u.email NOT LIKE '…'"],
      why: '337 in the control group and 305 in the treatment group. An inner join is also a filter, even if nobody calls it one.',
      wrong: [{ code: 'SELECT a.variant, COUNT(DISTINCT a.user_id) AS people FROM experiment_assignments AS a JOIN users AS u ON u.user_id = a.user_id WHERE a.experiment_id = 2 AND NOT u.is_test GROUP BY a.variant', note: 'four test accounts are still in' }, { code: "SELECT a.variant, COUNT(DISTINCT a.user_id) AS people FROM experiment_assignments AS a JOIN push_sends AS s ON s.user_id = a.user_id AND s.campaign_id = 8 JOIN users AS u ON u.user_id = a.user_id WHERE a.experiment_id = 2 AND u.email NOT LIKE '%@kancil.test' GROUP BY a.variant", note: 'the control group is still missing' }],
      similar: { prompt: 'This should show, for each [[variant]] of experiment 2, how many [[people]] there are and how many ever made a completed deposit ([[deposited]]). But both numbers are the same. Fix it. (Test accounts may stay.)', starter: "SELECT a.variant, COUNT(DISTINCT a.user_id) AS people, COUNT(DISTINCT d.user_id) AS deposited\nFROM experiment_assignments AS a\nJOIN deposits AS d ON d.user_id = a.user_id AND d.status = 'completed'\nWHERE a.experiment_id = 2 AND a.variant = 'control'\nGROUP BY a.variant", solution: "SELECT a.variant, COUNT(DISTINCT a.user_id) AS people, COUNT(DISTINCT d.user_id) AS deposited FROM experiment_assignments AS a LEFT JOIN deposits AS d ON d.user_id = a.user_id AND d.status = 'completed' WHERE a.experiment_id = 2 AND a.variant = 'control' GROUP BY a.variant", why: 'If a rate is exactly 100%, look for an inner join.', wrong: [{ code: "SELECT a.variant, COUNT(DISTINCT a.user_id) AS people, COUNT(DISTINCT d.user_id) AS deposited FROM experiment_assignments AS a LEFT JOIN deposits AS d ON d.user_id = a.user_id WHERE a.experiment_id = 2 AND a.variant = 'control' AND d.status = 'completed' GROUP BY a.variant", note: 'the filter in WHERE turns it back into an inner join' }] } },

    { id: 's42-e5', skill: 'request', level: 'independent', title: 'The definition, in SQL',
      prompt: `Test your definition on the **control group** of experiment 2, without test emails. Show one row:

- [[people]]: everyone in the group
- [[converted]]: people whose **first completed** deposit was made within 7 days after [[assigned_at]]

People in both groups may stay for now.`,
      starter: '',
      solution: "WITH first_deposit AS (\n  SELECT user_id, MIN(created_at) AS first_at\n  FROM deposits\n  WHERE status = 'completed'\n  GROUP BY user_id\n)\nSELECT COUNT(*) AS people,\n  SUM(CASE WHEN f.first_at >= a.assigned_at\n    AND f.first_at < a.assigned_at + INTERVAL 7 DAY\n    THEN 1 ELSE 0 END) AS converted\nFROM experiment_assignments AS a\nJOIN users AS u ON u.user_id = a.user_id\nLEFT JOIN first_deposit AS f ON f.user_id = a.user_id\nWHERE a.experiment_id = 2\n  AND a.variant = 'control'\n  AND u.email NOT LIKE '%@kancil.test'",
      hints: ['It is the same shape as your query at the end of session 19. Which column starts the clock now?', 'A step with the first completed deposit of each person, a LEFT JOIN, and a CASE that checks the 7 days after assigned_at.', "CODE\nSELECT COUNT(*) AS people,\n  SUM(CASE WHEN f.first_at >= a.assigned_at\n    AND f.first_at < a.assigned_at + INTERVAL 7 DAY\n    THEN 1 ELSE 0 END) AS converted\nFROM experiment_assignments AS a\nJOIN users AS u ON …\nLEFT JOIN first_deposit AS f ON …\nWHERE …"],
      why: '97 of 337, about 29%. So roughly 3 in 10 people deposit in the first week **without** any reminder. The reminder has to beat this, not zero.',
      wrong: [{ code: "WITH first_deposit AS (SELECT user_id, MIN(created_at) AS first_at FROM deposits GROUP BY user_id) SELECT COUNT(*) AS people, SUM(CASE WHEN f.first_at >= a.assigned_at AND f.first_at < a.assigned_at + INTERVAL 7 DAY THEN 1 ELSE 0 END) AS converted FROM experiment_assignments AS a JOIN users AS u ON u.user_id = a.user_id LEFT JOIN first_deposit AS f ON f.user_id = a.user_id WHERE a.experiment_id = 2 AND a.variant = 'control' AND u.email NOT LIKE '%@kancil.test'", note: 'failed deposits count too' }, { code: "WITH first_deposit AS (SELECT user_id, MIN(created_at) AS first_at FROM deposits WHERE status = 'completed' GROUP BY user_id) SELECT COUNT(*) AS people, SUM(CASE WHEN f.first_at >= a.assigned_at AND f.first_at < a.assigned_at + INTERVAL 7 DAY THEN 1 ELSE 0 END) AS converted FROM experiment_assignments AS a JOIN users AS u ON u.user_id = a.user_id JOIN first_deposit AS f ON f.user_id = a.user_id WHERE a.experiment_id = 2 AND a.variant = 'control' AND u.email NOT LIKE '%@kancil.test'", note: 'only people with a deposit are left' }],
      similar: { prompt: 'The same row for the same people, but with a window of **30 days**.', starter: '', solution: "WITH f AS (SELECT user_id, MIN(created_at) AS first_at FROM deposits WHERE status = 'completed' GROUP BY user_id) SELECT COUNT(*) AS people, SUM(CASE WHEN f.first_at >= a.assigned_at AND f.first_at < a.assigned_at + INTERVAL 30 DAY THEN 1 ELSE 0 END) AS converted FROM experiment_assignments AS a JOIN users AS u ON u.user_id = a.user_id LEFT JOIN f ON f.user_id = a.user_id WHERE a.experiment_id = 2 AND a.variant = 'control' AND u.email NOT LIKE '%@kancil.test'", why: '118 people. A longer window always gives a larger number. That does not make it a better one.', wrong: [{ code: "WITH f AS (SELECT user_id, MIN(created_at) AS first_at FROM deposits WHERE status = 'completed' GROUP BY user_id) SELECT COUNT(*) AS people, SUM(CASE WHEN f.first_at >= a.assigned_at THEN 1 ELSE 0 END) AS converted FROM experiment_assignments AS a JOIN users AS u ON u.user_id = a.user_id LEFT JOIN f ON f.user_id = a.user_id WHERE a.experiment_id = 2 AND a.variant = 'control' AND u.email NOT LIKE '%@kancil.test'", note: 'no limit at all' }] } },
  ],

  apply: {
    exercise: { id: 's42-a1', skill: 'request', level: 'independent', title: 'How many rows should Tito send?',
      says: { from: 'Tito', text: '622. If my table has any other number of rows, something is wrong. That is a check that I can use.' },
      prompt: `The best check in a request is a number that you know already. Count the people in experiment 2 and show one row with four columns:

- [[all_people]]: different people in the test
- [[test_accounts]]: people with an email ending in @kancil.test
- [[in_both]]: people in more than one variant
- [[left_over]]: what is left when you take both away (no person is in both of these lists)`,
      starter: '',
      solution: "WITH per_person AS (\n  SELECT a.user_id,\n    COUNT(DISTINCT a.variant) AS variants,\n    MAX(CASE WHEN u.email LIKE '%@kancil.test' THEN 1 ELSE 0 END) AS is_test_email\n  FROM experiment_assignments AS a\n  JOIN users AS u ON u.user_id = a.user_id\n  WHERE a.experiment_id = 2\n  GROUP BY a.user_id\n)\nSELECT COUNT(*) AS all_people,\n  SUM(is_test_email) AS test_accounts,\n  SUM(CASE WHEN variants > 1 THEN 1 ELSE 0 END) AS in_both,\n  SUM(CASE WHEN variants = 1 AND is_test_email = 0 THEN 1 ELSE 0 END) AS left_over\nFROM per_person",
      hints: ['First make a step with one row for each person. What do you need to know about each person?', 'For each person: how many different variants, and whether the email is a test email. In the second step, count with SUM(CASE …).', "CODE\nWITH per_person AS (\n  SELECT a.user_id, u.email,\n    COUNT(DISTINCT a.variant) AS variants\n  FROM … JOIN …\n  WHERE a.experiment_id = 2\n  GROUP BY a.user_id, u.email\n)\nSELECT COUNT(*) AS all_people,\n  SUM(CASE WHEN email LIKE '%@kancil.test' THEN 1 ELSE 0 END) AS test_accounts,\n  …"],
      why: '641 − 9 − 10 = 622. When the pieces add up to the whole, you know that nobody is lost and nobody is counted twice.',
      wrong: [{ code: "SELECT COUNT(*) AS all_people, SUM(CASE WHEN u.email LIKE '%@kancil.test' THEN 1 ELSE 0 END) AS test_accounts, 10 AS in_both, COUNT(*) - 19 AS left_over FROM experiment_assignments AS a JOIN users AS u ON u.user_id = a.user_id WHERE a.experiment_id = 2", note: 'counts rows, so ten people are counted twice' }, { code: "WITH p AS (SELECT a.user_id, u.is_test, COUNT(DISTINCT a.variant) AS v FROM experiment_assignments AS a JOIN users AS u ON u.user_id = a.user_id WHERE a.experiment_id = 2 GROUP BY a.user_id, u.is_test) SELECT COUNT(*) AS all_people, SUM(CASE WHEN is_test THEN 1 ELSE 0 END) AS test_accounts, SUM(CASE WHEN v > 1 THEN 1 ELSE 0 END) AS in_both, SUM(CASE WHEN v = 1 AND NOT is_test THEN 1 ELSE 0 END) AS left_over FROM p", note: 'is_test does not know all test accounts' }],
      similar: { prompt: 'The same idea for all of [[deposits]]: show [[all_rows]], [[not_completed]] (failed or pending), [[test_amounts]] (completed, with an amount of 999999999) and [[left_over]].', starter: '', solution: "SELECT COUNT(*) AS all_rows, SUM(CASE WHEN status <> 'completed' THEN 1 ELSE 0 END) AS not_completed, SUM(CASE WHEN status = 'completed' AND amount = 999999999 THEN 1 ELSE 0 END) AS test_amounts, SUM(CASE WHEN status = 'completed' AND amount <> 999999999 THEN 1 ELSE 0 END) AS left_over FROM deposits", why: 'A small table like this belongs in every report: what was there, what was removed, what is left.', wrong: [{ code: "SELECT COUNT(*) AS all_rows, SUM(CASE WHEN status <> 'completed' THEN 1 ELSE 0 END) AS not_completed, SUM(CASE WHEN amount = 999999999 THEN 1 ELSE 0 END) AS test_amounts, SUM(CASE WHEN status = 'completed' AND amount <> 999999999 THEN 1 ELSE 0 END) AS left_over FROM deposits", note: 'the pieces overlap, so they do not add up' }] } },
    explain: {
      prompt: `Write the full request to Tito for the reminder test. Use the form from session 19. Think of both groups in every line.`,
      template: `Purpose (which decision needs this?):

Metric definition (what counts, from when, within how long):

Guardrails (what must not get worse):

Grain (one row is…):

Filters (period, timezone, who is left out):

Source tables (as far as I know):

Edge cases (and what to do with them):

Checks (how we will know it is right):

Needed by:
`,
      model: `**Purpose:** Growth decides if the deposit reminder goes to every new user.

**Metric definition:** Converted = the person's **first completed deposit** was made within 7 days (168 hours) after [[assigned_at]]. The clock is the same for both groups, because the control group has no reminder. The window comes from the question in the table [[experiments]].

**Guardrails:** People who switched off notifications after campaign 8 ([[opted_out]]).

**Grain:** One row for each person in the test, with user_id, variant, device, assigned_at, time of the first completed deposit (empty if there is none), and converted (1 or 0).

**Filters:** Only experiment 2, assigned from 3 August to 25 October 2026 (Jakarta time). All times in the table in UTC. Leave out emails that end in @kancil.test.

**Source tables:** experiment_assignments, users, deposits, push_sends (campaign 8).

**Edge cases:** Leave out the 10 people who are in both groups. Keep people without a deposit, with converted = 0. Keep people who never opened the reminder. If somebody deposits before the reminder was sent, it still counts, as in the control group.

**Checks:** 622 rows and 622 different people. 641 people in the test, minus 9 test accounts, minus 10 in both groups.

**Needed by:** Tuesday. The result goes into the meeting on Friday.` },
  },

  recall: [
    { id: 's42-r1', skill: 'request', q: 'When does the clock start in a test with two groups?', options: ['When the reminder is sent', 'At a moment that both groups have, such as assigned_at', 'When the person signs up'], answer: 1, why: 'The control group never gets a reminder.' },
    { id: 's42-r2', skill: 'abtest', q: 'Why define the metric before you see the result?', options: ['It is faster', 'Otherwise you choose the definition that gives the nicest answer', 'The database needs it'], answer: 1, why: 'It happens to honest people too.' },
    { id: 's42-r3', skill: 'abtest', q: 'Can you compare only the people who opened the reminder with the control group?', options: ['Yes, the others did not see it', 'No, openers are more interested to begin with'], answer: 1, why: 'Count everyone who was put into the group.' },
    { id: 's42-r4', skill: 'request', q: 'What is a fair rule for people who are in both groups?', options: ['Count them in both', 'Leave them out of both, and say how many', 'Keep those who deposited'], answer: 1, why: 'The same rule for both sides, whatever these people did.' },
    { id: 's42-r5', skill: 'request', q: 'Which check is best in a request?', options: ['"Please make sure it is correct"', '"622 rows, and 622 different people"', '"The result should be positive"'], answer: 1, why: 'It fails if something is wrong, and it does not say which result you want.' },
  ],

  facts: [
    { sql: "SELECT count(DISTINCT user_id) FROM experiment_assignments WHERE experiment_id = 2", is: 641 },
    { sql: "SELECT count(DISTINCT user_id) FROM experiment_assignments JOIN users USING (user_id) WHERE experiment_id = 2 AND email LIKE '%@kancil.test'", is: 9 },
    { sql: "SELECT count(DISTINCT user_id) FROM experiment_assignments JOIN push_sends USING (user_id) WHERE experiment_id = 2 AND campaign_id = 8 AND variant = 'control'", is: 2 },
    { sql: "SELECT count(DISTINCT user_id) FROM experiment_assignments WHERE experiment_id = 2 AND variant = 'treatment' AND user_id NOT IN (SELECT user_id FROM push_sends WHERE campaign_id = 8)", is: 8 },
    { sql: "SELECT count(*) FROM experiment_assignments JOIN users USING (user_id) WHERE experiment_id = 2 AND variant = 'control' AND email NOT LIKE '%@kancil.test'", is: 337 },
    { sql: "SELECT count(*) FROM experiment_assignments JOIN users USING (user_id) WHERE experiment_id = 2 AND variant = 'treatment' AND email NOT LIKE '%@kancil.test'", is: 305 },
    { sql: "SELECT count(DISTINCT a.user_id) FROM experiment_assignments a JOIN users USING (user_id) JOIN deposits d ON d.user_id = a.user_id AND d.created_at >= a.assigned_at WHERE experiment_id = 2 AND variant = 'control' AND email NOT LIKE '%@kancil.test'", is: 140 },
    { sql: "SELECT count(DISTINCT a.user_id) FROM experiment_assignments a JOIN users USING (user_id) JOIN deposits d ON d.user_id = a.user_id AND d.created_at >= a.assigned_at AND d.status = 'completed' AND d.created_at < a.assigned_at + INTERVAL 7 DAY WHERE experiment_id = 2 AND variant = 'control' AND email NOT LIKE '%@kancil.test'", is: 97 },
  ],

  cheats: [
    { title: 'Define a test result', code: 'Counts:   first completed deposit\nFrom:     assigned_at (the same clock for both groups)\nWithin:   7 days (168 hours)\nWho:      everyone in the group, not only openers\nLeft out: test accounts, people in both groups\nCheck:    rows = different people = a number you know', note: 'Write it before you see the result.' },
    { title: 'People in both groups', code: 'SELECT user_id\nFROM experiment_assignments\nWHERE experiment_id = 2\nGROUP BY user_id\nHAVING COUNT(DISTINCT variant) > 1', note: 'Leave them out of both groups, and report how many.' },
  ],
});
