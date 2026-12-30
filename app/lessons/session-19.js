// Session 19. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Formatting inside text: **bold**, [[code]], a blank line starts a new paragraph, "- " starts a list item.
lesson({
  id: 19,
  title: 'Writing a data request',
  case: 'A quick number',
  goal: 'ask a data team for exactly what you need, and check what you get back.',

  story: {
    from: 'Maya', role: 'Growth',
    text: 'Quick one! I need the number of new users who converted after the reminder. Can you ask Tito for it today? I promised my boss a number.',
    thanks: 'I read your request, and now I understand why Tito never liked mine. My boss can wait one more day.',
  },

  learn: [
    { type: 'text', md: `Maya's sentence sounds clear. But try to count it. What does "converted" mean? After how many days? Do our test accounts count?

Today's concept: **a data request is a definition, not a question.** If two people can read it in two ways, you will get a number that answers someone else's question.` },
    { type: 'whatif', title: '"converted" means something else?',
      ask: 'The same 299 people got the reminder. Try the choices. How far apart are the smallest and the largest answer?',
      template: "SELECT COUNT(DISTINCT s.user_id) AS converted\nFROM push_sends AS s\nJOIN deposits AS d ON d.user_id = s.user_id\nWHERE s.campaign_id = 8\n  {{status}}\n  {{time}}",
      controls: [
        { name: 'status', label: 'Which deposits', type: 'choice', value: '', options: [{ label: 'any deposit record', value: '' }, { label: 'only completed', value: "AND d.status = 'completed'" }] },
        { name: 'time', label: 'When', type: 'choice', value: '', options: [{ label: 'at any time', value: '' }, { label: 'after the reminder', value: 'AND d.created_at > s.sent_at' }, { label: 'within 7 days after it', value: 'AND d.created_at > s.sent_at\n  AND d.created_at < s.sent_at + INTERVAL 7 DAY' }] },
      ] },
    { type: 'text', md: `157, 139 or 94. Every one of these numbers is "correct". Only one of them answers Maya's question, and Tito cannot know which.` },
    { type: 'terms', items: [
      ['Purpose', 'The decision that depends on the number. It helps the data team to spot a wrong request.'],
      ['Metric definition', 'Exactly what is counted, from which moment, and within how much time.'],
      ['Grain', 'What one row of the result stands for: one user, one day, one campaign.'],
      ['Filters', 'Which period, in which timezone, and who is left out.'],
      ['Source tables', 'Where you think the data is. "I think" is fine.'],
      ['Edge cases', 'Unusual situations, and what should happen with them: duplicates, empty values, people in two groups.'],
      ['Checks', 'How you will know that the result is right.'],
    ] },
    { type: 'visual', spec: { kind: 'filter', title: 'Who converted? The definition decides', table: 'people who got the reminder (campaign 8)',
      rowsSql: "SELECT s.user_id, strftime(s.sent_at, '%m-%d %H:%M') AS reminder, strftime(f.first_at, '%m-%d %H:%M') AS first_deposit FROM push_sends s LEFT JOIN (SELECT user_id, min(created_at) AS first_at FROM deposits WHERE status = 'completed' GROUP BY 1) f ON f.user_id = s.user_id WHERE s.campaign_id = 8 AND s.user_id IN (1397, 1398, 1399, 1405, 1411, 1418) ORDER BY s.user_id",
      conditions: [{ label: 'after it?', sql: 'first_deposit > reminder' }, { label: 'in 7 days?', sql: "strptime('2026-' || first_deposit, '%Y-%m-%d %H:%M') < strptime('2026-' || reminder, '%Y-%m-%d %H:%M') + INTERVAL 7 DAY" }],
      keepSql: "first_deposit > reminder AND strptime('2026-' || first_deposit, '%Y-%m-%d %H:%M') < strptime('2026-' || reminder, '%Y-%m-%d %H:%M') + INTERVAL 7 DAY", keepLabel: 'converted?' } },
    { type: 'text', md: `**From vague to clear**

Vague: "new users who converted after the reminder"

Clear: "The number of **people** who received campaign 8 and made their **first completed deposit within 7 days** (168 hours) after [[sent_at]]. Leave out emails ending in @kancil.test."

Test your sentence: could two people write two different queries for it? If yes, it is not finished.` },
    { type: 'work', md: `A good request takes you 15 minutes and often saves several days of messages back and forth. It also protects you: when somebody asks "how was this counted?", the answer is already written down.` },
    { type: 'bigquery', md: `Name tables in full in a request: [[project.dataset.table]]. The same table name can exist in several datasets, for example one for tests and one for real data. And ask which **timezone** a day has in the result, because [[DATE(created_at)]] in BigQuery cuts days in UTC.` },
  ],

  practice: [
    { id: 's19-e1', skill: 'request', level: 'guided', title: 'Five gaps', lang: 'choose',
      prompt: `Here is Maya's request again: "the number of new users who converted after the reminder".

Tick the **five** things that Tito must know before he can count anything.`,
      options: ['What "converted" means: a deposit, a completed deposit, or a trade', 'How long after the reminder still counts', 'Which reminder: which campaign and which dates', 'Whether test accounts should be left out', 'Which font Maya uses in her slides', 'What "new user" means', 'Which SQL functions he should use'],
      solution: '0,1,2,3,5',
      hints: ['For each option, ask: would a different answer change the number?', 'Two options would not change the number at all.', 'How Tito writes the SQL is his own business. The look of the slide does not matter either.'],
      why: 'Every ticked gap changes the number. Say **what** you need. Leave **how** to the data team.',
      wrong: [{ code: '0,1,2,3', note: '"new user" is also unclear' }, { code: '0,1,2,3,5,6', note: 'the method is not your job' }],
      similar: { lang: 'choose', prompt: 'A colleague writes: "Send me last month\'s active users." Tick the gaps that would change the number.', options: ['What "active" means: opened the app, or traded', 'Whether the month is in Jakarta time or UTC', 'Whether test accounts count', 'Whether the file is called report.csv'], solution: '0,1,2', why: '"Active" is one of the least clear words in any company.', wrong: [{ code: '0', note: 'two more gaps' }, { code: '0,1,2,3', note: 'a file name does not change a number' }] } },

    { id: 's19-e2', skill: 'request', level: 'guided', title: 'From a sentence to a number',
      prompt: `Turn this definition into a query with one number, [[converted]]:

"The number of **people** who received campaign 8 and made at least one **completed** deposit **after** the reminder ([[sent_at]]), at any later time."`,
      starter: 'SELECT COUNT(DISTINCT s.user_id) AS converted\nFROM push_sends AS s\nJOIN deposits AS d ON d.user_id = s.user_id\nWHERE s.campaign_id = 8\n  AND ____\n  AND ____',
      solution: "SELECT COUNT(DISTINCT s.user_id) AS converted\nFROM push_sends AS s\nJOIN deposits AS d ON d.user_id = s.user_id\nWHERE s.campaign_id = 8\n  AND d.status = 'completed'\n  AND d.created_at > s.sent_at",
      hints: ['Two words in the definition are in bold and not yet in the query.', 'One condition is about the status, and one compares two times.', "CODE\n  AND d.status = '…'\n  AND d.created_at > …"],
      why: '139 people. Each part of the sentence became one line of the query. That is how you know that a definition is precise enough.',
      wrong: [{ code: "SELECT COUNT(DISTINCT s.user_id) AS converted FROM push_sends AS s JOIN deposits AS d ON d.user_id = s.user_id WHERE s.campaign_id = 8 AND d.status = 'completed'", note: 'deposits before the reminder also count' }, { code: "SELECT COUNT(*) AS converted FROM push_sends AS s JOIN deposits AS d ON d.user_id = s.user_id WHERE s.campaign_id = 8 AND d.status = 'completed' AND d.created_at > s.sent_at", note: 'counts deposits, not people' }],
      similar: { prompt: 'Now this definition, again with one number called [[converted]]: "The number of **people** who received campaign 3 and made at least one **trade** after the notification." Remember that [[traded_at]] is in Jakarta time and [[sent_at]] is in UTC.', starter: '', solution: 'SELECT COUNT(DISTINCT s.user_id) AS converted FROM push_sends AS s JOIN trades AS t ON t.user_id = s.user_id WHERE s.campaign_id = 3 AND t.traded_at - INTERVAL 7 HOUR > s.sent_at', why: 'A good request also names the timezone of each column.', wrong: [{ code: 'SELECT COUNT(DISTINCT s.user_id) AS converted FROM push_sends AS s JOIN trades AS t ON t.user_id = s.user_id WHERE s.campaign_id = 3', note: 'trades before it also count' }] } },

    { id: 's19-e3', skill: 'request', level: 'supported', title: 'What is one row?', lang: 'choose',
      prompt: `You want to make a line chart with **one line for each channel** and **one point for each week**. Which grain do you ask for?`,
      options: ['One row for each user', 'One row for each week', 'One row for each channel and week', 'One row for each deposit'],
      solution: '2',
      hints: ['Think of the points in the chart. What does each point stand for?', 'You need enough detail for every point, and no more.', 'A point is one channel in one week.'],
      why: 'One row for each point in the chart. With one row per week, the channels would already be added together, and you cannot split them again.',
      wrong: [{ code: '1', note: 'the channels are gone' }, { code: '0', note: 'far more detail than needed' }],
      similar: { lang: 'choose', prompt: 'You want to call people who are approved but have not deposited. Which grain do you ask for?', options: ['One row for each user', 'One row for each identity check', 'One row for each city'], solution: '0', why: 'You call a person once. With one row per check, someone with two checks would get two calls.', wrong: [{ code: '1', note: 'people can have several checks' }] } },

    { id: 's19-e4', skill: 'request', level: 'fix', title: 'The query does not match the request',
      says: { from: 'Tito', text: 'Three mistakes, found without asking anyone. That is what a precise request is good for.' },
      prompt: `The request says: "For each [[method]], the number of **people** with at least one completed deposit in **November 2026, Jakarta time**, **without test accounts**."

A colleague sent this query. It breaks the request in three places. Fix it, and keep the column names [[method]] and [[people]].`,
      starter: "SELECT d.method, COUNT(*) AS people\nFROM deposits AS d\nJOIN users AS u ON u.user_id = d.user_id\nWHERE d.status = 'completed'\n  AND d.created_at >= '2026-11-01'\n  AND d.created_at < '2026-12-01'\nGROUP BY d.method",
      solution: "SELECT d.method, COUNT(DISTINCT d.user_id) AS people\nFROM deposits AS d\nJOIN users AS u ON u.user_id = d.user_id\nWHERE d.status = 'completed'\n  AND d.created_at + INTERVAL 7 HOUR >= '2026-11-01'\n  AND d.created_at + INTERVAL 7 HOUR < '2026-12-01'\n  AND u.email NOT LIKE '%@kancil.test'\nGROUP BY d.method",
      hints: ['Compare the three bold parts of the request with the query, one at a time.', 'People need COUNT(DISTINCT …). Jakarta time needs 7 hours. Test accounts need a filter on the email.', "CODE\nSELECT d.method, COUNT(DISTINCT …) AS people\n…\n  AND d.created_at + INTERVAL 7 HOUR >= '2026-11-01'\n  …\n  AND u.email NOT LIKE '…'"],
      why: 'For e-wallets, the colleague reported 104 "people". The right number is 94. Because the request was precise, you could find all three mistakes without asking anyone.',
      wrong: [{ code: "SELECT d.method, COUNT(DISTINCT d.user_id) AS people FROM deposits AS d JOIN users AS u ON u.user_id = d.user_id WHERE d.status = 'completed' AND d.created_at >= '2026-11-01' AND d.created_at < '2026-12-01' AND u.email NOT LIKE '%@kancil.test' GROUP BY d.method", note: 'still UTC' }, { code: "SELECT d.method, COUNT(DISTINCT d.user_id) AS people FROM deposits AS d JOIN users AS u ON u.user_id = d.user_id WHERE d.status = 'completed' AND d.created_at + INTERVAL 7 HOUR >= '2026-11-01' AND d.created_at + INTERVAL 7 HOUR < '2026-12-01' GROUP BY d.method", note: 'test accounts still in' }],
      similar: { prompt: 'The request says: "For each [[side]], the number of **people** who traded in December 2026, without test accounts." Fix the query. ([[traded_at]] is in Jakarta time already.)', starter: "SELECT t.side, COUNT(*) AS people\nFROM trades AS t\nJOIN users AS u ON u.user_id = t.user_id\nWHERE t.traded_at >= '2026-12-01'\nGROUP BY t.side", solution: "SELECT t.side, COUNT(DISTINCT t.user_id) AS people FROM trades AS t JOIN users AS u ON u.user_id = t.user_id WHERE t.traded_at >= '2026-12-01' AND u.email NOT LIKE '%@kancil.test' GROUP BY t.side", why: 'Read the request again after you write the query, word by word.', wrong: [{ code: "SELECT t.side, COUNT(DISTINCT t.user_id) AS people FROM trades AS t JOIN users AS u ON u.user_id = t.user_id WHERE t.traded_at >= '2026-12-01' GROUP BY t.side", note: 'test accounts still in' }] } },

    { id: 's19-e5', skill: 'request', level: 'independent', title: 'Which checks are real?', lang: 'choose',
      prompt: `Tito will send a table with **one row per person** who got the reminder, and a column that says if they converted. Tick the checks that could really show a mistake.`,
      options: ['The number of rows equals the number of different users', 'The number of rows equals the people that campaign 8 was sent to, minus test accounts', 'The file opens without an error', 'The result looks good for our campaign', 'No first deposit in the table is earlier than the reminder for someone marked "converted"'],
      solution: '0,1,4',
      hints: ['A real check compares the result with something that you know from another place.', 'Ask of each one: if the data were wrong, would this check fail?', 'A file with wrong numbers opens fine. And a number that you like can still be wrong.'],
      why: 'The first finds duplicates, the second finds missing people, and the third finds a wrong definition. A number that looks good deserves **more** checking, not less.',
      wrong: [{ code: '0,1,2,4', note: 'wrong data also opens' }, { code: '0,1', note: 'the time check is missing' }],
      similar: { lang: 'choose', prompt: 'You receive deposit totals for each month. Tick the checks that could show a mistake.', options: ['The sum of the months equals the total for the year from Finance', 'All 12 months are there', 'The numbers have no decimals', 'The table has a nice layout'], solution: '0,1', why: 'Compare with a second source, and look for gaps.', wrong: [{ code: '0', note: 'missing months would stay hidden' }] } },
  ],

  apply: {
    exercise: { id: 's19-a1', skill: 'request', level: 'independent', title: 'Test your own definition',
      says: { from: 'Tito', text: '93 of 297. Keep that number. When mine is ready, we compare the two.' },
      prompt: `Before you send the request, count it yourself, so that you can compare. In one row, for **real users** (no test emails) who received campaign 8, show:

- [[reached]]: the number of people
- [[converted]]: people whose **first** completed deposit came after the reminder, and **within 7 days** of it

Tip: make a step with each person's first completed deposit, and LEFT JOIN it.`,
      starter: '',
      solution: "WITH first_deposit AS (\n  SELECT user_id, MIN(created_at) AS first_at\n  FROM deposits\n  WHERE status = 'completed'\n  GROUP BY user_id\n)\nSELECT COUNT(DISTINCT s.user_id) AS reached,\n  COUNT(DISTINCT CASE WHEN f.first_at > s.sent_at\n    AND f.first_at < s.sent_at + INTERVAL 7 DAY\n    THEN s.user_id END) AS converted\nFROM push_sends AS s\nJOIN users AS u ON u.user_id = s.user_id\nLEFT JOIN first_deposit AS f ON f.user_id = s.user_id\nWHERE s.campaign_id = 8\n  AND u.email NOT LIKE '%@kancil.test'",
      hints: ['You know the step [[first_deposit]] from session 17. Everyone who was reached must stay in the result.', 'Count everybody, and count with CASE those whose first deposit lies between the reminder and 7 days later.', 'CODE\nSELECT COUNT(*) AS reached,\n  SUM(CASE WHEN f.first_at > s.sent_at\n    AND f.first_at < s.sent_at + INTERVAL 7 DAY\n    THEN 1 ELSE 0 END) AS converted\nFROM push_sends AS s\nJOIN users AS u ON …\nLEFT JOIN first_deposit AS f ON …\nWHERE …'],
      why: '93 of 297 people. Now you have a number to compare with. But careful: this does not prove that the reminder **caused** the deposits. Some of these people would have deposited anyway. For that, you need the group without the reminder.',
      wrong: [{ code: "WITH first_deposit AS (SELECT user_id, MIN(created_at) AS first_at FROM deposits WHERE status = 'completed' GROUP BY user_id) SELECT COUNT(*) AS reached, SUM(CASE WHEN f.first_at > s.sent_at AND f.first_at < s.sent_at + INTERVAL 7 DAY THEN 1 ELSE 0 END) AS converted FROM push_sends AS s LEFT JOIN first_deposit AS f ON f.user_id = s.user_id WHERE s.campaign_id = 8", note: 'test accounts still in' }, { code: "WITH first_deposit AS (SELECT user_id, MIN(created_at) AS first_at FROM deposits WHERE status = 'completed' GROUP BY user_id) SELECT COUNT(*) AS reached, SUM(CASE WHEN f.first_at > s.sent_at AND f.first_at < s.sent_at + INTERVAL 7 DAY THEN 1 ELSE 0 END) AS converted FROM push_sends AS s JOIN users AS u ON u.user_id = s.user_id JOIN first_deposit AS f ON f.user_id = s.user_id WHERE s.campaign_id = 8 AND u.email NOT LIKE '%@kancil.test'", note: 'people without a deposit are gone' }],
      similar: { prompt: 'Split your result by [[device]]: show [[device]], [[reached]] and [[converted]], with the same definition.', starter: '', solution: "WITH first_deposit AS (SELECT user_id, MIN(created_at) AS first_at FROM deposits WHERE status = 'completed' GROUP BY user_id) SELECT u.device, COUNT(*) AS reached, SUM(CASE WHEN f.first_at > s.sent_at AND f.first_at < s.sent_at + INTERVAL 7 DAY THEN 1 ELSE 0 END) AS converted FROM push_sends AS s JOIN users AS u ON u.user_id = s.user_id LEFT JOIN first_deposit AS f ON f.user_id = s.user_id WHERE s.campaign_id = 8 AND u.email NOT LIKE '%@kancil.test' GROUP BY u.device", why: 'The definition stays the same. Only the grain changed.', wrong: [{ code: "WITH first_deposit AS (SELECT user_id, MIN(created_at) AS first_at FROM deposits WHERE status = 'completed' GROUP BY user_id) SELECT u.device, COUNT(*) AS reached, SUM(CASE WHEN f.first_at > s.sent_at THEN 1 ELSE 0 END) AS converted FROM push_sends AS s JOIN users AS u ON u.user_id = s.user_id LEFT JOIN first_deposit AS f ON f.user_id = s.user_id WHERE s.campaign_id = 8 AND u.email NOT LIKE '%@kancil.test' GROUP BY u.device", note: 'the 7 days are missing' }] } },
    explain: {
      to: 'Tito',
      prompt: `Now write the request to Tito. Fill in the form. Each part needs only one or two sentences. You can reuse this form at work.`,
      template: `Purpose (which decision needs this?):

Metric definition:

Grain (one row is…):

Filters (period, timezone, who is left out):

Source tables (as far as I know):

Edge cases (and what to do with them):

Checks (how we will know it is right):

Needed by:
`,
      model: `**Purpose:** Growth will decide if the deposit reminder should go to every new user.

**Metric definition:** Converted = the person's first completed deposit was made after the reminder ([[sent_at]]) and within 7 days (168 hours) of it.

**Grain:** One row for each person who received the reminder, with user_id, sent_at, time of the first completed deposit, and converted (yes or no).

**Filters:** Only campaign 8 (deposit_reminder), sent from August to October 2026. All times in UTC. Leave out emails that end in @kancil.test, because the column is_test is not complete.

**Source tables:** push_sends, deposits, users.

**Edge cases:** People who had already deposited before the reminder stay in the table and count as not converted. Ignore failed and pending deposits. If someone got the reminder twice, use the first one.

**Checks:** 297 rows, and 297 different users. My own count is 93 converted. If yours is different, let us compare one user together.

**Needed by:** Thursday. A first version without the last column on Wednesday would already help.` },
  },

  recall: [
    { id: 's19-r1', skill: 'request', q: 'What must a metric definition contain?', options: ['What is counted, from which moment, and within how much time', 'The SQL query', 'The name of the person who asks'], answer: 0, why: 'Two people should end up with the same number.' },
    { id: 's19-r2', skill: 'request', q: 'What is the grain of a result?', options: ['The number of rows', 'What one row stands for', 'The first column'], answer: 1, why: 'For example: one row for each user, or one for each channel and week.' },
    { id: 's19-r3', skill: 'request', q: 'What is an edge case?', options: ['An unusual situation that needs a rule', 'The last row of a table', 'An error in the SQL'], answer: 0, why: 'For example: someone who got the reminder twice.' },
    { id: 's19-r4', skill: 'request', q: 'Why write the purpose in a request?', options: ['To be polite', 'The data team can notice if the request does not fit the decision', 'It makes the query faster'], answer: 1, why: 'They often know a better way to answer the real question.' },
    { id: 's19-r5', skill: 'request', q: 'Which one is a real check?', options: ['The file opens', 'The number of rows equals the number of people we sent it to', 'My manager likes the number'], answer: 1, why: 'A real check would fail if the data were wrong.' },
    { id: 's19-r6', skill: 'request', q: '93 people deposited after the reminder. Did the reminder cause it?', options: ['Yes', 'We cannot say without comparing with people who did not get it'], answer: 1, why: 'Some of them would have deposited anyway.' },
  ],

  facts: [
    { sql: 'SELECT count(DISTINCT user_id) FROM push_sends WHERE campaign_id = 8', is: 299 },
    { sql: 'SELECT count(DISTINCT user_id) FROM push_sends JOIN deposits USING (user_id) WHERE campaign_id = 8', is: 157 },
    { sql: "SELECT count(DISTINCT s.user_id) FROM push_sends s JOIN deposits d ON d.user_id = s.user_id WHERE campaign_id = 8 AND d.status = 'completed' AND d.created_at > s.sent_at", is: 139 },
    { sql: "SELECT count(DISTINCT s.user_id) FROM push_sends s JOIN deposits d ON d.user_id = s.user_id WHERE campaign_id = 8 AND d.status = 'completed' AND d.created_at > s.sent_at AND d.created_at < s.sent_at + INTERVAL 7 DAY", is: 94 },
    { sql: "SELECT count(*) FROM push_sends JOIN users USING (user_id) WHERE campaign_id = 8 AND email NOT LIKE '%@kancil.test'", is: 297 },
    { sql: "SELECT count(*) FROM push_sends s JOIN users USING (user_id) JOIN (SELECT user_id, min(created_at) AS f FROM deposits WHERE status = 'completed' GROUP BY 1) USING (user_id) WHERE campaign_id = 8 AND email NOT LIKE '%@kancil.test' AND f > sent_at AND f < sent_at + INTERVAL 7 DAY", is: 93 },
    { sql: "SELECT count(*) FROM deposits WHERE method = 'e_wallet' AND status = 'completed' AND created_at >= '2026-11-01' AND created_at < '2026-12-01'", is: 104 },
    { sql: "SELECT count(DISTINCT user_id) FROM deposits JOIN users USING (user_id) WHERE method = 'e_wallet' AND status = 'completed' AND created_at + INTERVAL 7 HOUR >= '2026-11-01' AND created_at + INTERVAL 7 HOUR < '2026-12-01' AND email NOT LIKE '%@kancil.test'", is: 94 },
  ],

  cheats: [
    { title: 'Data request form', code: 'Purpose:            which decision needs this?\nMetric definition:  what counts, from when, within how long\nGrain:              one row is…\nFilters:            period, timezone, who is left out\nSource tables:      as far as I know\nEdge cases:         duplicates, empty values, two groups\nChecks:             how we will know it is right\nNeeded by:', note: 'Test it: could two people read it in two ways?' },
    { title: 'Checks for any result', code: '-- 1. rows = different keys (no duplicates)\n-- 2. total = a number from another source\n-- 3. no missing days, months or groups\n-- 4. follow one user by hand', note: 'A good check would fail if the data were wrong.' },
  ],
});
