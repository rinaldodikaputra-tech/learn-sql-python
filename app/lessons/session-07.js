// Session 7. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Formatting inside text: **bold**, [[code]], a blank line starts a new paragraph, "- " starts a list item.
lesson({
  id: 7,
  title: 'Filtering groups and making rates',
  case: 'The best campaign?',
  goal: 'sort rows into categories, calculate rates, and filter whole groups.',

  story: {
    from: 'Dewi', role: 'Product',
    text: 'We ran ten push campaigns this year. Everyone says that the deposit reminder was the best one, because so many people opened it. Is that true, and did any campaign annoy people so much that they switched notifications off?',
    thanks: 'So people looked, and some of them left. Now I want to know if it made anyone deposit. That is our next big question.',
  },

  learn: [
    { type: 'text', md: `Today's concept is the **rate**: a part divided by the whole. An open rate is "opened notifications, out of all notifications sent".

A count alone can mislead. 286 opens sounds better than 122 opens, until you know how many were sent.` },
    { type: 'text', md: `**CASE sorts rows into categories**

[[CASE]] reads tests from top to bottom and uses the first one that is true:

CODE
CASE
  WHEN amount < 500000 THEN 'small'
  WHEN amount < 5000000 THEN 'medium'
  ELSE 'large'
END AS size

It starts with CASE and finishes with END. ELSE covers everything that is left.

**CASE can also count**

Give a row 1 when it matters and 0 when it does not. Then SUM counts the ones that matter:

CODE
SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) AS failed` },
    { type: 'example', title: 'Failure rate for each method', lang: 'sql',
      code: `SELECT method,
  COUNT(*) AS deposits,
  ROUND(100.0 * SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) / COUNT(*), 1) AS failed_pct
FROM deposits
GROUP BY method
HAVING COUNT(*) >= 100`,
      steps: [
        ['SUM(CASE …)', 'The part: how many deposits failed.'],
        ['/ COUNT(*)', 'The whole: all deposits in the group.'],
        ['100.0 *', 'Turns 0.08 into 8, a percentage.'],
        ['ROUND(…, 1)', 'Keeps one number after the decimal point.'],
        ['HAVING COUNT(*) >= 100', 'Keeps only groups with 100 deposits or more. Small groups give shaky rates.'],
      ] },
    { type: 'text', md: `**WHERE or HAVING?**

- [[WHERE]] filters **rows**, before grouping.
- [[HAVING]] filters **groups**, after grouping. It can use COUNT, SUM and the other aggregates. WHERE cannot, because the groups do not exist yet.` },
    { type: 'visual', spec: { kind: 'group', title: 'HAVING looks at finished groups', table: 'deposits',
      rowsSql: 'SELECT deposit_id, user_id, amount FROM deposits WHERE user_id IN (2, 4, 11, 25) ORDER BY deposit_id',
      by: 'user_id', aggs: [{ label: 'COUNT(*)', sql: 'COUNT(*)' }], having: { label: 'COUNT(*) >= 2', sql: 'COUNT(*) >= 2' } } },
    { type: 'whatif', title: 'you ask for more active depositors?',
      ask: 'How quickly does the list shrink? Where would you draw the line for a "loyal" customer?',
      template: "SELECT user_id, COUNT(*) AS deposits\nFROM deposits\nWHERE status = 'completed'\nGROUP BY user_id\nHAVING COUNT(*) >= {{min}}\nORDER BY deposits DESC, user_id",
      controls: [{ name: 'min', label: 'At least this many deposits', type: 'range', min: 1, max: 14, step: 1, value: 5, unit: 'number' }] },
    { type: 'work', md: `Always show the size of the group next to its rate. A campaign sent to 20 people can have a 20% open rate because of four people. Would you spend money on that?` },
    { type: 'bigquery', md: `CASE, HAVING and ROUND work the same way in BigQuery. BigQuery also has two shortcuts that do not exist here:

- [[COUNTIF(status = 'failed')]] instead of the long SUM(CASE …).
- [[SAFE_DIVIDE(failed, deposits)]] gives NULL when the whole is 0. With a plain [[/]], BigQuery stops with a "division by zero" error. Here you get [[Infinity]] instead.` },
  ],

  practice: [
    { id: 's7-e1', skill: 'case', level: 'guided', title: 'Small, medium, large',
      prompt: `For **completed rupiah** deposits, show [[deposit_id]], [[amount]] and a column called [[size]]:

- [[small]] below 500,000
- [[medium]] from 500,000 up to, but not including, 5,000,000
- [[large]] for everything else`,
      starter: "SELECT deposit_id, amount,\n  CASE\n    WHEN amount < 500000 THEN '____'\n    WHEN amount < ____ THEN 'medium'\n    ELSE '____'\n  END AS size\nFROM deposits\nWHERE status = 'completed'\n  AND currency = 'IDR'",
      solution: "SELECT deposit_id, amount,\n  CASE\n    WHEN amount < 500000 THEN 'small'\n    WHEN amount < 5000000 THEN 'medium'\n    ELSE 'large'\n  END AS size\nFROM deposits\nWHERE status = 'completed'\n  AND currency = 'IDR'",
      hints: ['CASE stops at the first test that is true.', 'The second test only sees amounts that failed the first one, so it needs just the upper limit.', "CODE\n    WHEN amount < 500000 THEN 'small'\n    WHEN amount < 5000000 THEN '…'\n    ELSE '…'"],
      why: 'Order matters. If the "medium" test came first, small deposits would be called medium.',
      wrong: [{ code: "SELECT deposit_id, amount, CASE WHEN amount < 5000000 THEN 'medium' WHEN amount < 500000 THEN 'small' ELSE 'large' END AS size FROM deposits WHERE status = 'completed' AND currency = 'IDR'", note: 'tests in the wrong order' }, { code: "SELECT deposit_id, amount, CASE WHEN amount <= 500000 THEN 'small' WHEN amount < 5000000 THEN 'medium' ELSE 'large' END AS size FROM deposits WHERE status = 'completed' AND currency = 'IDR'", note: 'exactly 500,000 is medium' }],
      similar: { prompt: 'Show [[trade_id]], [[quantity]] and a column called [[size]] for all trades: [[small]] below 10, [[medium]] from 10 up to but not including 1,000, and [[large]] for the rest.', starter: '', solution: "SELECT trade_id, quantity, CASE WHEN quantity < 10 THEN 'small' WHEN quantity < 1000 THEN 'medium' ELSE 'large' END AS size FROM trades", why: 'Start from the smallest limit and work up.', wrong: [{ code: "SELECT trade_id, quantity, CASE WHEN quantity < 1000 THEN 'medium' WHEN quantity < 10 THEN 'small' ELSE 'large' END AS size FROM trades", note: 'tests in the wrong order' }] } },

    { id: 's7-e2', skill: 'case', level: 'guided', title: 'Only the busy ones',
      prompt: 'Show [[user_id]] and the number of **completed** deposits, for users with **10 or more**.',
      starter: "SELECT user_id, COUNT(*) AS deposits\nFROM deposits\nWHERE status = 'completed'\nGROUP BY user_id\n____ COUNT(*) >= ____",
      solution: "SELECT user_id, COUNT(*) AS deposits\nFROM deposits\nWHERE status = 'completed'\nGROUP BY user_id\nHAVING COUNT(*) >= 10",
      hints: ['You are filtering groups, not rows.', 'The word for filtering groups goes after GROUP BY.', 'CODE\nHAVING COUNT(*) >= …'],
      why: 'Only 21 of our depositors did this 10 times or more. The status is a fact about one row, so it belongs in WHERE. The count is a fact about the group, so it belongs in HAVING.',
      wrong: [{ code: "SELECT user_id, COUNT(*) AS deposits FROM deposits WHERE status = 'completed' GROUP BY user_id HAVING COUNT(*) > 10", note: 'exactly 10 left out' }, { code: 'SELECT user_id, COUNT(*) AS deposits FROM deposits GROUP BY user_id HAVING COUNT(*) >= 10', note: 'failed deposits counted' }],
      similar: { prompt: 'Show [[instrument_id]] and the number of trades, for instruments with **150 trades or more**.', starter: '', solution: 'SELECT instrument_id, COUNT(*) AS trades FROM trades GROUP BY instrument_id HAVING COUNT(*) >= 150', why: 'A test on a count always goes in HAVING.', wrong: [{ code: 'SELECT instrument_id, COUNT(*) AS trades FROM trades GROUP BY instrument_id', note: 'groups not filtered' }] } },

    { id: 's7-e3', skill: 'case', level: 'supported', title: 'Count only some rows',
      prompt: 'For each [[campaign_id]] in [[push_sends]], show the number of notifications as [[sends]], and how many users turned notifications off afterwards as [[opt_outs]]. The column [[opted_out]] is true or false.',
      starter: '',
      solution: 'SELECT campaign_id,\n  COUNT(*) AS sends,\n  SUM(CASE WHEN opted_out THEN 1 ELSE 0 END) AS opt_outs\nFROM push_sends\nGROUP BY campaign_id',
      checkNames: true,
      hints: ['One count needs all rows. The other needs only some of them.', 'Give 1 to rows with opted_out and 0 to the others, then add them up.', 'CODE\n  SUM(CASE WHEN opted_out THEN 1 ELSE 0 END) AS opt_outs'],
      why: 'A filter in WHERE would have removed the other rows, and you would have lost the number of sends. CASE lets you count both at once.',
      wrong: [{ code: 'SELECT campaign_id, COUNT(*) AS sends, COUNT(*) AS opt_outs FROM push_sends WHERE opted_out GROUP BY campaign_id', note: 'WHERE removes the other sends' }, { code: 'SELECT campaign_id, COUNT(*) AS sends, COUNT(opted_out) AS opt_outs FROM push_sends GROUP BY campaign_id', note: 'COUNT also counts false' }],
      similar: { prompt: 'For each [[device]] in [[users]], show the number of [[users]], and how many came from [[paid_social]] as [[from_ads]].', starter: '', checkNames: true, solution: "SELECT device, COUNT(*) AS users, SUM(CASE WHEN signup_channel = 'paid_social' THEN 1 ELSE 0 END) AS from_ads FROM users GROUP BY device", why: 'The part and the whole, side by side.', wrong: [{ code: "SELECT device, COUNT(*) AS users, COUNT(signup_channel) AS from_ads FROM users GROUP BY device", note: 'counts every known channel' }] } },

    { id: 's7-e4', skill: 'case', level: 'supported', title: 'The open rate',
      prompt: `For each [[campaign_id]], show [[sends]] and [[open_rate]]: the percentage of notifications that were opened, rounded to 1 decimal.

Remember: [[opened_at]] is empty when a notification was not opened.`,
      starter: '',
      solution: 'SELECT campaign_id,\n  COUNT(*) AS sends,\n  ROUND(100.0 * COUNT(opened_at) / COUNT(*), 1) AS open_rate\nFROM push_sends\nGROUP BY campaign_id',
      checkNames: true,
      hints: ['A rate is the part divided by the whole.', 'COUNT(opened_at) skips empty values, so it counts the opened ones.', 'CODE\n  ROUND(100.0 * COUNT(…) / COUNT(*), 1) AS open_rate'],
      why: 'Campaign 10 has the most opens, 286, but its open rate is only 19.2%. Campaign 8, the deposit reminder, reached 40.8%.',
      wrong: [{ code: 'SELECT campaign_id, COUNT(*) AS sends, ROUND(1.0 * COUNT(opened_at) / COUNT(*), 1) AS open_rate FROM push_sends GROUP BY campaign_id', note: 'not a percentage' }, { code: 'SELECT campaign_id, COUNT(*) AS sends, COUNT(opened_at) AS open_rate FROM push_sends GROUP BY campaign_id', note: 'a count, not a rate' }],
      similar: { prompt: 'For each [[method]] in [[deposits]], show the number of [[deposits]] and [[success_rate]]: the percentage with status [[completed]], rounded to 1 decimal.', starter: '', checkNames: true, solution: "SELECT method, COUNT(*) AS deposits, ROUND(100.0 * SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) / COUNT(*), 1) AS success_rate FROM deposits GROUP BY method", why: 'Here the part needs CASE, because status is never empty.', wrong: [{ code: 'SELECT method, COUNT(*) AS deposits, ROUND(100.0 * COUNT(status) / COUNT(*), 1) AS success_rate FROM deposits GROUP BY method', note: 'always 100%' }] } },

    { id: 's7-e5', skill: 'case', level: 'fix', title: 'WHERE does not know groups',
      says: { from: 'Tito', text: 'Exactly. First the rows, then the groups. The database works in that order too.' },
      prompt: `This should show users with **8 or more completed** deposits. It stops with an error. Fix it.`,
      starter: "SELECT user_id, COUNT(*) AS deposits\nFROM deposits\nWHERE status = 'completed'\n  AND COUNT(*) >= 8\nGROUP BY user_id",
      solution: "SELECT user_id, COUNT(*) AS deposits\nFROM deposits\nWHERE status = 'completed'\nGROUP BY user_id\nHAVING COUNT(*) >= 8",
      hints: ['Read the error message. Which part of the query does it complain about?', 'When WHERE runs, nothing is grouped yet, so there is no count to test. Move one test to another place.', "CODE\nWHERE status = 'completed'\nGROUP BY user_id\nHAVING …"],
      why: 'Facts about one row go in WHERE. Facts about a group go in HAVING.',
      wrong: [{ code: 'SELECT user_id, COUNT(*) AS deposits FROM deposits GROUP BY user_id HAVING COUNT(*) >= 8', note: 'status forgotten' }],
      similar: { prompt: 'This should show campaigns with **more than 500** sends. Fix it.', starter: 'SELECT campaign_id, COUNT(*) AS sends\nFROM push_sends\nWHERE COUNT(*) > 500\nGROUP BY campaign_id', solution: 'SELECT campaign_id, COUNT(*) AS sends FROM push_sends GROUP BY campaign_id HAVING COUNT(*) > 500', why: 'A count can only be tested after grouping.', wrong: [{ code: 'SELECT campaign_id, COUNT(*) AS sends FROM push_sends GROUP BY campaign_id HAVING COUNT(*) < 500', note: 'wrong direction' }] } },

    { id: 's7-e6', skill: 'case', level: 'independent', title: 'Count your own categories',
      prompt: `How many **completed rupiah** deposits are [[small]] (below 500,000), [[medium]] (below 5,000,000) and [[large]] (the rest)?

Show [[size]] and [[deposits]], one row for each size.`,
      starter: '',
      solution: "SELECT\n  CASE\n    WHEN amount < 500000 THEN 'small'\n    WHEN amount < 5000000 THEN 'medium'\n    ELSE 'large'\n  END AS size,\n  COUNT(*) AS deposits\nFROM deposits\nWHERE status = 'completed'\n  AND currency = 'IDR'\nGROUP BY size",
      hints: ['You already wrote this CASE in exercise 1. Now group by its result.', 'You can use the new column name in GROUP BY.', 'CODE\nSELECT CASE … END AS size, COUNT(*) AS deposits\nFROM deposits\nWHERE …\nGROUP BY size'],
      why: 'Categories that you make yourself can be grouped like any other column.',
      wrong: [{ code: "SELECT CASE WHEN amount < 500000 THEN 'small' WHEN amount < 5000000 THEN 'medium' ELSE 'large' END AS size, COUNT(*) AS deposits FROM deposits WHERE currency = 'IDR' GROUP BY size", note: 'failed deposits counted' }],
      similar: { prompt: 'How many **trades** are [[small]] (quantity below 10), [[medium]] (below 1,000) and [[large]] (the rest)? Show [[size]] and [[trades]].', starter: '', solution: "SELECT CASE WHEN quantity < 10 THEN 'small' WHEN quantity < 1000 THEN 'medium' ELSE 'large' END AS size, COUNT(*) AS trades FROM trades GROUP BY size", why: 'Label the rows first, then count the labels.', wrong: [{ code: "SELECT CASE WHEN quantity < 10 THEN 'small' ELSE 'large' END AS size, COUNT(*) AS trades FROM trades GROUP BY size", note: 'one category missing' }] } },
  ],

  apply: {
    exercise: { id: 's7-a1', skill: 'case', level: 'independent', title: 'Which campaign was best?',
      says: { from: 'Dewi', text: 'The best and the worst at the same time? I did not expect that from one campaign.' },
      prompt: `Make Dewi's table. For campaigns with **at least 100 sends**, show:

- [[campaign_id]]
- [[sends]]
- [[open_rate]]: percentage opened, 1 decimal
- [[opt_out_rate]]: percentage that turned notifications off, 1 decimal

Sort by [[open_rate]], highest first. If rates are equal, the lower [[campaign_id]] comes first.`,
      starter: '',
      solution: 'SELECT campaign_id,\n  COUNT(*) AS sends,\n  ROUND(100.0 * COUNT(opened_at) / COUNT(*), 1) AS open_rate,\n  ROUND(100.0 * SUM(CASE WHEN opted_out THEN 1 ELSE 0 END) / COUNT(*), 1) AS opt_out_rate\nFROM push_sends\nGROUP BY campaign_id\nHAVING COUNT(*) >= 100\nORDER BY open_rate DESC, campaign_id',
      ordered: true, checkNames: true,
      hints: ['You have written both parts already: exercise 3 for opt-outs, exercise 4 for the open rate.', 'Filter the groups with HAVING, then sort.', 'CODE\n  ROUND(100.0 * SUM(CASE WHEN opted_out THEN 1 ELSE 0 END) / COUNT(*), 1) AS opt_out_rate\nFROM push_sends\nGROUP BY campaign_id\nHAVING …\nORDER BY …'],
      why: 'The deposit reminder (campaign 8) has the highest open rate, 40.8%. It also has the highest opt-out rate, 3.0%. The next highest is 1.5%. Good news and bad news from the same campaign. Keep this in mind for your final recommendation.',
      wrong: [{ code: 'SELECT campaign_id, COUNT(*) AS sends, ROUND(100.0 * COUNT(opened_at) / COUNT(*), 1) AS open_rate, ROUND(100.0 * COUNT(opted_out) / COUNT(*), 1) AS opt_out_rate FROM push_sends GROUP BY campaign_id HAVING COUNT(*) >= 100 ORDER BY open_rate DESC, campaign_id', note: 'opt-out rate is always 100%' }, { code: 'SELECT campaign_id, COUNT(*) AS sends, ROUND(100.0 * COUNT(opened_at) / COUNT(*), 1) AS open_rate, ROUND(100.0 * SUM(CASE WHEN opted_out THEN 1 ELSE 0 END) / COUNT(*), 1) AS opt_out_rate FROM push_sends GROUP BY campaign_id ORDER BY open_rate DESC, campaign_id', note: 'small campaigns included' }],
      similar: { prompt: 'For each [[signup_channel]] with **at least 200 users**, show [[users]] and [[ios_rate]]: the percentage on an iPhone, 1 decimal.', starter: '', checkNames: true, solution: "SELECT signup_channel, COUNT(*) AS users, ROUND(100.0 * SUM(CASE WHEN device = 'ios' THEN 1 ELSE 0 END) / COUNT(*), 1) AS ios_rate FROM users GROUP BY signup_channel HAVING COUNT(*) >= 200", why: 'Same shape: group, part, whole, minimum size.', wrong: [{ code: "SELECT signup_channel, COUNT(*) AS users, ROUND(100.0 * SUM(CASE WHEN device = 'ios' THEN 1 ELSE 0 END) / COUNT(*), 1) AS ios_rate FROM users GROUP BY signup_channel", note: 'small groups included' }] } },
    explain: {
      prompt: `Dewi says: "So the deposit reminder won, right?" Answer in 3 sentences. What do the two rates say, and what do they **not** tell us yet?`,
      model: `The reminder was opened far more often than any other campaign: 40.8% of the time. But 3.0% of the people who got it turned notifications off, twice as many as the next campaign, so it also annoyed people. Neither rate tells us whether more people made a deposit because of it, and that is the question that matters.` },
  },

  recall: [
    { id: 's7-r1', skill: 'case', q: 'Where do you put a test on [[COUNT(*)]]?', options: ['WHERE', 'HAVING', 'ORDER BY'], answer: 1, why: 'Counts exist only after grouping, and HAVING runs after grouping.' },
    { id: 's7-r2', skill: 'case', q: 'In CASE, two tests are true for the same row. Which one counts?', options: ['The first one', 'The last one', 'Both'], answer: 0, why: 'CASE stops at the first true test, so the order matters.' },
    { id: 's7-r3', skill: 'case', q: 'A campaign has a 20% open rate from 20 sends. What should you think?', options: ['It is a proven success', 'The group is too small to trust the rate', 'The rate is calculated wrongly'], answer: 1, why: 'Four people decided that number. Always show the size next to the rate.' },
    { id: 's7-r4', skill: 'case', q: 'Which one counts failed deposits without losing the others?', options: ["[[WHERE status = 'failed']]", "[[SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END)]]", '[[COUNT(status)]]'], answer: 1, why: 'WHERE removes the other rows, so you cannot count the whole any more.' },
    { id: 's7-r5', skill: 'case', q: 'What does BigQuery offer instead of SUM(CASE …)?', options: ['[[COUNTIF]]', '[[COUNTCASE]]', '[[SUMIF]]'], answer: 0, why: "COUNTIF(status = 'failed') counts the rows where the test is true." },
    { id: 's7-r6', skill: 'case', q: '[[status = \'completed\']] is a test on…', options: ['one row, so it goes in WHERE', 'a group, so it goes in HAVING'], answer: 0, why: 'Every deposit row has its own status.' },
  ],

  facts: [
    { sql: 'SELECT count(*) FROM push_campaigns', is: 10 },
    { sql: 'SELECT count(opened_at) FROM push_sends WHERE campaign_id = 10', is: 286 },
    { sql: 'SELECT count(opened_at) FROM push_sends WHERE campaign_id = 8', is: 122 },
    { sql: 'SELECT max(n) FROM (SELECT count(opened_at) AS n FROM push_sends GROUP BY campaign_id)', is: 286 },
    { sql: 'SELECT round(100.0 * count(opened_at) / count(*), 1) FROM push_sends WHERE campaign_id = 10', is: 19.2 },
    { sql: 'SELECT round(100.0 * count(opened_at) / count(*), 1) FROM push_sends WHERE campaign_id = 8', is: 40.8 },
    { sql: 'SELECT max(r) FROM (SELECT round(100.0 * count(opened_at) / count(*), 1) AS r FROM push_sends GROUP BY campaign_id)', is: 40.8 },
    { sql: 'SELECT round(100.0 * sum(CASE WHEN opted_out THEN 1 ELSE 0 END) / count(*), 1) FROM push_sends WHERE campaign_id = 8', is: 3 },
    { sql: 'SELECT max(r) FROM (SELECT round(100.0 * sum(CASE WHEN opted_out THEN 1 ELSE 0 END) / count(*), 1) AS r FROM push_sends WHERE campaign_id <> 8 GROUP BY campaign_id)', is: 1.5 },
    { sql: "SELECT name FROM push_campaigns WHERE campaign_id = 8", is: 'deposit_reminder' },
    { sql: "SELECT count(*) FROM (SELECT user_id FROM deposits WHERE status = 'completed' GROUP BY user_id HAVING count(*) >= 10)", is: 21 },
    { sql: 'SELECT count(*) FROM push_sends WHERE campaign_id = 1', is: 20 },
    { sql: 'SELECT count(opened_at) FROM push_sends WHERE campaign_id = 1', is: 4 },
  ],

  cheats: [
    { title: 'Make categories', code: "CASE\n  WHEN amount < 500000 THEN 'small'\n  WHEN amount < 5000000 THEN 'medium'\n  ELSE 'large'\nEND AS size", note: 'The first true test wins.' },
    { title: 'A rate', code: "ROUND(100.0 * SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END)\n  / COUNT(*), 1) AS failed_pct", note: "BigQuery: 100 * SAFE_DIVIDE(COUNTIF(status = 'failed'), COUNT(*))" },
    { title: 'Filter groups', code: 'SELECT user_id, COUNT(*) AS deposits\nFROM deposits\nGROUP BY user_id\nHAVING COUNT(*) >= 10', note: 'WHERE filters rows. HAVING filters groups.' },
  ],
});
