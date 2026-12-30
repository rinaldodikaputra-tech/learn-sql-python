// Session 18. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Formatting inside text: **bold**, [[code]], a blank line starts a new paragraph, "- " starts a list item.
lesson({
  id: 18,
  title: 'Reading a schema',
  case: 'Tables without a guide',
  goal: 'find the right table in a database you do not know, check it, and avoid expensive queries.',

  story: {
    from: 'Tito', role: 'Data team',
    text: 'Maya says you will look into the deposit reminder. I can give you access to the experiment tables, but I have no time to explain them. Can you find your own way around, without a query that reads the whole database?',
    thanks: 'Good description. I will put it next to the table, and the next new colleague will not have to guess.',
  },

  learn: [
    { type: 'text', md: `A **schema** is the plan of a database: which tables there are, which columns they have, and what type each column has. Until now, the app showed it to you. At work, you often have to find it yourself.

Today's concept: **look before you query.** Three questions, always in this order:

1. **Where?** Which table has the columns I need?
2. **What is one row?** (You called this the grain in session 11.)
3. **Can I trust it?** Are there empty, repeated or strange values?` },
    { type: 'example', title: 'Ask the database what it contains', lang: 'sql',
      code: `SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'main'
  AND column_name LIKE '%user%'
ORDER BY table_name`,
      steps: [
        ['information_schema.columns', 'A built-in table that describes your tables. It has one row for each column of each table.'],
        ['table_schema = \'main\'', 'Only our own tables. "main" is the name of the default folder for tables here.'],
        ['LIKE \'%user%\'', 'Search in the column names, as you would search in text.'],
      ] },
    { type: 'whatif', title: 'you search for another word?',
      ask: 'Which tables know something about money? Which ones store a time? Look at the ending of the names, too: [[_at]] is a moment, and [[_date]] is a day.',
      template: "SELECT table_name, column_name, data_type\nFROM information_schema.columns\nWHERE table_schema = 'main'\n  AND column_name LIKE '%{{w}}%'\nORDER BY table_name, column_name",
      controls: [{ name: 'w', label: 'Column name contains', type: 'choice', value: 'campaign', options: [{ label: 'campaign', value: 'campaign' }, { label: 'currency', value: 'currency' }, { label: 'status', value: 'status' }, { label: '_at', value: '_at' }, { label: 'date', value: 'date' }] }] },
    { type: 'text', md: `**A name is only a promise**

[[users]] has a column [[is_test]]. It sounds perfect for removing test accounts. Check it first: 31 users have an email that ends in [[@kancil.test]], but only 15 of them have [[is_test]] set to true. The column is not wrong by design. Somebody just stopped filling it in.

So check an important column with a small count before you build on it.

**What a query costs**

BigQuery stores every column separately, and by default you pay for the **amount of data that a query reads**, not for the rows that it returns.` },
    { type: 'visual', spec: { kind: 'select', title: 'BigQuery reads only the columns that you name', table: 'push_sends', rowsSql: 'SELECT send_id, campaign_id, user_id, sent_at, opened_at, opted_out FROM push_sends ORDER BY send_id LIMIT 6', keep: ['user_id', 'opened_at'] } },
    { type: 'bigquery', md: `**Finding columns.** The same idea, with the project and dataset in front. (A **dataset** is a folder of tables.)

CODE
SELECT table_name, column_name, data_type
FROM project.dataset.INFORMATION_SCHEMA.COLUMNS

In the BigQuery screen, you can also click a table and open the tabs **Schema** and **Preview**. Preview is free. Use it instead of [[SELECT * … LIMIT 10]].

**Before you run a query**, look at the top right of the editor: "This query will process 2.1 GB when run". That is the amount it reads.

**What makes it smaller:**
- Name the columns that you need. No [[SELECT *]].
- Filter on the **partition** column. Large tables are often split into one part per day, and a date filter lets BigQuery skip the other parts.

**What does not help:** LIMIT. It shortens the result, but BigQuery normally still reads the full columns.` },
    { type: 'work', md: `Data teams notice people who run [[SELECT *]] on a huge table. They also notice people who write "I checked: the table has one row per user and variant, and 10 users appear twice". The second kind gets access more easily.` },
  ],

  practice: [
    { id: 's18-e1', skill: 'schema', level: 'guided', title: 'What is in this table?',
      prompt: 'Tito mentioned a table called [[experiment_assignments]]. Show the [[column_name]] and [[data_type]] of each of its columns.',
      starter: "SELECT ____, ____\nFROM information_schema.columns\nWHERE table_name = '____'",
      solution: "SELECT column_name, data_type\nFROM information_schema.columns\nWHERE table_name = 'experiment_assignments'",
      hints: ['The example in Learn shows three columns of the built-in table. Which two do you need?', 'Choose the name and the type, and filter on the name of the table.', "CODE\nSELECT column_name, …\nFROM information_schema.columns\nWHERE table_name = '…'"],
      why: 'Four columns: which experiment, which user, which variant, and when. A **variant** is the version that a person gets, such as "with reminder" or "without".',
      wrong: [{ code: "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'experiments'", note: 'a different table' }],
      similar: { prompt: 'Show the [[column_name]] and [[data_type]] of each column in [[fx_rates]].', starter: '', solution: "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'fx_rates'", why: 'DOUBLE is a number with decimals. BigQuery calls it FLOAT64.', wrong: [{ code: "SELECT table_name, column_name FROM information_schema.columns WHERE table_name = 'fx_rates'", note: 'the type is missing' }] } },

    { id: 's18-e2', skill: 'schema', level: 'guided', title: 'Which tables can you join?',
      prompt: 'You can join two tables if they share a key. Show the [[table_name]] of every table that has a column called [[user_id]].',
      starter: '',
      solution: "SELECT table_name\nFROM information_schema.columns\nWHERE column_name = 'user_id'",
      hints: ['The built-in table has one row for each column. Which rows do you keep?', 'Filter on column_name this time, not on table_name.', "CODE\nSELECT table_name\nFROM information_schema.columns\nWHERE … = 'user_id'"],
      why: 'Six tables. They all connect to users. The others, such as instruments, connect through a different key.',
      wrong: [{ code: "SELECT table_name FROM information_schema.columns WHERE table_name = 'users'", note: 'the columns of users' }],
      similar: { prompt: 'Show the [[table_name]] of every table that has a column called [[campaign_id]] **or** [[instrument_id]], each table once.', starter: '', solution: "SELECT DISTINCT table_name FROM information_schema.columns WHERE column_name IN ('campaign_id', 'instrument_id')", why: 'Tables that share a key are the ones that you can join.', wrong: [{ code: "SELECT DISTINCT table_name FROM information_schema.columns WHERE column_name = 'campaign_id'", note: 'only one of the keys' }] } },

    { id: 's18-e3', skill: 'schema', level: 'supported', title: 'Choose the tables', lang: 'choose',
      prompt: `Maya asks: "How many **ios** users opened the push notification from the campaign named **etf_week**?"

Which tables do you need? Tick all of them, and no others. Use "Look up a table" if you like.`,
      options: ['[[users]]', '[[push_sends]]', '[[push_campaigns]]', '[[experiments]]', '[[trades]]'],
      solution: '0,1,2',
      hints: ['Underline three things in the question: ios, opened, etf_week. Where is each one stored?', 'The device belongs to a person. Opening belongs to one notification. A name belongs to a campaign.', 'Look for the columns [[device]], [[opened_at]] and [[name]] (next to [[campaign_id]]).'],
      why: 'device is in users, opened_at is in push_sends, and the name is in push_campaigns. You do not need trades, although the campaign was about trading.',
      wrong: [{ code: '0,1', note: 'the campaign name is missing' }, { code: '0,1,2,4', note: 'trades is not needed' }],
      similar: { lang: 'choose', prompt: 'Which tables do you need for: "How much **fee** did people from **Bandung** pay on trades in **ETFs**?"', options: ['[[users]]', '[[trades]]', '[[instruments]]', '[[deposits]]', '[[fx_rates]]'], solution: '0,1,2', why: 'The city is in users, the fee in trades, and asset_type in instruments. The fee is already in rupiah, so you need no exchange rate.', wrong: [{ code: '0,1', note: 'asset_type is missing' }] } },

    { id: 's18-e4', skill: 'schema', level: 'supported', title: 'Do not trust the name',
      prompt: `Check the claim from Learn yourself. In one row, for users whose email ends in [[@kancil.test]], show:

- [[test_emails]]: how many there are
- [[marked]]: how many of them have [[is_test]] = TRUE`,
      starter: '',
      solution: "SELECT COUNT(*) AS test_emails,\n  SUM(CASE WHEN is_test THEN 1 ELSE 0 END) AS marked\nFROM users\nWHERE email LIKE '%@kancil.test'",
      hints: ['First keep only the users with a test email. Then count two things.', 'COUNT(*) for all of them. A CASE inside SUM for the marked ones.', "CODE\nSELECT COUNT(*) AS test_emails,\n  SUM(CASE WHEN is_test THEN 1 ELSE 0 END) AS marked\nFROM users\nWHERE …"],
      why: '31 and 15. If you use is_test to remove test accounts, 16 of them stay in your numbers. Filter on the email instead, and tell Tito.',
      wrong: [{ code: 'SELECT COUNT(*) AS test_emails, SUM(CASE WHEN is_test THEN 1 ELSE 0 END) AS marked FROM users WHERE is_test', note: 'looks only at marked users' }, { code: 'SELECT COUNT(*) AS test_emails, SUM(CASE WHEN is_test THEN 1 ELSE 0 END) AS marked FROM users', note: 'all users' }],
      similar: { prompt: 'Does an empty [[reviewed_at]] in [[kyc]] always mean "pending"? In one row, for checks without a review time, show [[not_reviewed]] (how many there are) and [[pending]] (how many of them have status pending).', starter: '', solution: "SELECT COUNT(*) AS not_reviewed, SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending FROM kyc WHERE reviewed_at IS NULL", why: 'The numbers are equal, so this column keeps its promise.', wrong: [{ code: "SELECT COUNT(*) AS not_reviewed, SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending FROM kyc", note: 'all checks' }] } },

    { id: 's18-e5', skill: 'schema', level: 'fix', title: 'The expensive query',
      says: { from: 'Tito', text: 'Thank you. I pay attention to that bill, and most people never think about it.' },
      prompt: `A colleague needs the fees of all trades **from 1 December 2026** on. They read the whole table, take the first 1,000 rows, and plan to do the rest in a spreadsheet.

The result is wrong as well as expensive. Rewrite it so that it returns only [[trade_id]] and [[fee_idr]], only for trades from 1 December on, and **all** of them.`,
      starter: 'SELECT *\nFROM trades\nLIMIT 1000',
      solution: "SELECT trade_id, fee_idr\nFROM trades\nWHERE traded_at >= '2026-12-01'",
      hints: ['Three things are wrong: the columns, the rows, and LIMIT.', 'Name the two columns, filter on traded_at, and remove LIMIT.', "CODE\nSELECT trade_id, …\nFROM trades\nWHERE traded_at >= '…'"],
      why: 'Two of eight columns and one month of twelve. In BigQuery, that would read a small part of the data. And LIMIT did not only fail to save money. It also gave an incomplete answer without a warning.',
      wrong: [{ code: "SELECT trade_id, fee_idr FROM trades WHERE traded_at >= '2026-12-01' LIMIT 100", note: 'LIMIT cuts the answer' }, { code: "SELECT * FROM trades WHERE traded_at >= '2026-12-01'", note: 'still every column' }],
      similar: { prompt: 'Improve this query in the same way. It should return only [[user_id]] and [[opened_at]] for sends of campaign 8.', starter: 'SELECT *\nFROM push_sends\nLIMIT 500', solution: 'SELECT user_id, opened_at FROM push_sends WHERE campaign_id = 8', why: 'Only the columns and rows that you need.', wrong: [{ code: 'SELECT * FROM push_sends WHERE campaign_id = 8', note: 'still every column' }] } },

    { id: 's18-e6', skill: 'schema', level: 'independent', title: 'What makes it cheaper?', lang: 'choose',
      prompt: `In BigQuery, a table with app events is huge and split into one part per day (**partitioned** on [[event_date]]). This query reads all of it:

CODE
SELECT * FROM app_events

Which changes make it read **less** data? Tick all.`,
      options: ['Add [[LIMIT 10]]', 'Name only the two columns you need', 'Add [[WHERE event_date = \'2026-12-01\']]', 'Add [[ORDER BY event_date]]', 'Use the Preview tab when you only want to see some rows'],
      solution: '1,2,4',
      hints: ['Think about what is **read**, not about what comes back.', 'Which changes let BigQuery skip whole columns or whole days?', 'LIMIT and ORDER BY work on data that has already been read.'],
      why: 'Fewer columns, fewer days, or a free preview. LIMIT and ORDER BY only change the result.',
      wrong: [{ code: '0,1,2,4', note: 'LIMIT does not help' }, { code: '1,2', note: 'Preview is missing' }],
      similar: { lang: 'choose', prompt: 'Where do you see, **before** you run a query, how much data BigQuery will read?', options: ['In the message at the top of the editor: "This query will process …"', 'In the number of rows of the result', 'You can only see it afterwards'], solution: '0', why: 'Make it a habit: look at that number before you click Run.', wrong: [{ code: '2', note: 'the estimate is there before' }] } },
  ],

  apply: {
    exercise: { id: 's18-a1', skill: 'schema', level: 'independent', title: 'Get to know the experiment table',
      says: { from: 'Tito', text: 'You found the 10 people who are in both groups. I hoped that you would.' },
      prompt: `Now check the table that you will need for the deposit reminder. For each [[experiment_id]] in [[experiment_assignments]], show:

- [[assignments]]: the number of rows
- [[users]]: the number of different users
- [[first_day]] and [[last_day]]: the earliest and latest [[assigned_at]]

What do you notice about experiment 2?`,
      starter: '',
      solution: 'SELECT experiment_id,\n  COUNT(*) AS assignments,\n  COUNT(DISTINCT user_id) AS users,\n  MIN(assigned_at) AS first_day,\n  MAX(assigned_at) AS last_day\nFROM experiment_assignments\nGROUP BY experiment_id',
      hints: ['One row for each experiment, with four calculations.', 'Rows and different users are two different counts. Session 6 shows both.', 'CODE\nSELECT experiment_id, COUNT(*) AS assignments, COUNT(DISTINCT …) AS users,\n  MIN(…) AS first_day, MAX(…) AS last_day\nFROM experiment_assignments\nGROUP BY …'],
      why: 'Experiment 1 has 257 rows and 257 users. Experiment 2 has 651 rows but only 641 users, so 10 people appear twice. They are in **both** groups: with reminder and without. Remember this for the capstone.',
      wrong: [{ code: 'SELECT experiment_id, COUNT(*) AS assignments, COUNT(user_id) AS users, MIN(assigned_at) AS first_day, MAX(assigned_at) AS last_day FROM experiment_assignments GROUP BY experiment_id', note: 'rows counted twice, not different users' }],
      similar: { prompt: 'Do the same check for [[push_sends]]: for each [[campaign_id]], show [[sends]], [[users]], and the first and last [[sent_at]] as [[first_sent]] and [[last_sent]].', starter: '', solution: 'SELECT campaign_id, COUNT(*) AS sends, COUNT(DISTINCT user_id) AS users, MIN(sent_at) AS first_sent, MAX(sent_at) AS last_sent FROM push_sends GROUP BY campaign_id', why: 'Campaign 6 has more sends than users, so some people got it twice.', wrong: [{ code: 'SELECT campaign_id, COUNT(*) AS sends, COUNT(user_id) AS users, MIN(sent_at) AS first_sent, MAX(sent_at) AS last_sent FROM push_sends GROUP BY campaign_id', note: 'not different users' }] } },
    explain: {
      to: 'a new colleague',
      prompt: `Describe the table [[experiment_assignments]] to a new colleague in 3 or 4 sentences. What is one row? What is in it? What should they watch out for?`,
      model: `One row says that one user was put into one variant of one experiment, and when. It has two experiments: the short sign-up form in March and April, and the deposit reminder from August to October. You can join it to the other tables with user_id. Watch out: in experiment 2, 10 users are in both variants, so do not count rows as people, and decide what to do with these users before you compare the groups.` },
  },

  recall: [
    { id: 's18-r1', skill: 'schema', q: 'What is a schema?', options: ['A backup of the data', 'The plan of a database: its tables, columns and types', 'A kind of chart'], answer: 1, why: 'Read it before you write a query.' },
    { id: 's18-r2', skill: 'schema', q: 'Does LIMIT 10 make a BigQuery query cheap?', options: ['Yes', 'Normally not, it still reads the full columns'], answer: 1, why: 'LIMIT shortens the result, not the reading.' },
    { id: 's18-r3', skill: 'schema', q: 'What is the quickest free way to see some rows in BigQuery?', options: ['[[SELECT *]]', 'The Preview tab of the table'], answer: 1, why: 'Preview does not run a query.' },
    { id: 's18-r4', skill: 'schema', q: 'A column is called [[is_test]]. What do you do before you use it?', options: ['Trust it, the name is clear', 'Compare it with another sign, such as the email', 'Delete it'], answer: 1, why: 'Only 15 of 31 test accounts were marked.' },
    { id: 's18-r5', skill: 'schema', q: 'A table is partitioned by date. What should your query have?', options: ['A filter on that date', 'An ORDER BY on that date', 'Nothing special'], answer: 0, why: 'Then BigQuery can skip the other days.' },
  ],

  facts: [
    { sql: "SELECT count(*) FROM users WHERE email LIKE '%@kancil.test'", is: 31 },
    { sql: "SELECT count(*) FROM users WHERE email LIKE '%@kancil.test' AND is_test", is: 15 },
    { sql: "SELECT count(*) FROM users WHERE email LIKE '%@kancil.test' AND NOT is_test", is: 16 },
    { sql: "SELECT count(*) FROM information_schema.columns WHERE table_schema = 'main' AND column_name = 'user_id'", is: 6 },
    { sql: "SELECT count(*) FROM information_schema.columns WHERE table_schema = 'main' AND table_name = 'trades'", is: 8 },
    { sql: "SELECT count(*) FROM information_schema.columns WHERE table_schema = 'main' AND table_name = 'experiment_assignments'", is: 4 },
    { sql: 'SELECT count(*) FROM experiment_assignments WHERE experiment_id = 1', is: 257 },
    { sql: 'SELECT count(DISTINCT user_id) FROM experiment_assignments WHERE experiment_id = 1', is: 257 },
    { sql: 'SELECT count(*) FROM experiment_assignments WHERE experiment_id = 2', is: 651 },
    { sql: 'SELECT count(DISTINCT user_id) FROM experiment_assignments WHERE experiment_id = 2', is: 641 },
    { sql: 'SELECT count(*) FROM (SELECT user_id FROM experiment_assignments WHERE experiment_id = 2 GROUP BY 1 HAVING count(DISTINCT variant) = 2)', is: 10 },
    { sql: "SELECT count(*) FROM kyc WHERE reviewed_at IS NULL AND status <> 'pending'", is: 0 },
  ],

  cheats: [
    { title: 'Find a column', code: "SELECT table_name, column_name, data_type\nFROM information_schema.columns\nWHERE table_schema = 'main'\n  AND column_name LIKE '%user%'", note: 'BigQuery: FROM project.dataset.INFORMATION_SCHEMA.COLUMNS, without the table_schema line.' },
    { title: 'First look at a new table', code: 'SELECT COUNT(*) AS all_rows,\n  COUNT(DISTINCT user_id) AS users,\n  MIN(assigned_at) AS first_one,\n  MAX(assigned_at) AS last_one\nFROM experiment_assignments', note: 'Rows, people and period in one query.' },
    { title: 'Cheaper BigQuery queries', code: "-- 1. Name the columns, no SELECT *\n-- 2. Filter on the partition date\n-- 3. Read 'This query will process …' first\n-- 4. Use Preview to look at rows", note: 'LIMIT does not make a query cheaper.' },
  ],
});
