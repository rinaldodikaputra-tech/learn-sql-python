// Session 1. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Formatting inside text: **bold**, [[code]], a blank line starts a new paragraph, "- " starts a list item.
lesson({
  id: 1,
  title: 'Reading a table',
  case: '2,537 people?',
  goal: 'open any table, choose the columns you need, and say what one row stands for.',

  story: {
    from: 'Maya', role: 'Growth',
    text: 'Welcome to Kancil! The deposits table has 2,537 rows, so I told the team that 2,537 people have deposited. Someone just asked if I am sure. Can you look at the table and tell me?',
    thanks: 'Thank you! I will tell the team that 2,537 counts deposits, not people. Next time I will ask what one row is before I share a number.',
  },

  warmup: [
    { id: 's1-w1', skill: 'select', q: 'There is nothing to remember yet, so these are guesses. In a spreadsheet of customers, what does one row usually hold?', options: ['One customer', 'One column of numbers', 'The whole file'], answer: 0, why: 'A row is one thing, and the columns describe it. Database tables work the same way.' },
    { id: 's1-w2', skill: 'select', q: 'A table called [[deposits]] lists every deposit. One person deposits three times. How many rows does that person have?', options: ['One', 'Three', 'It depends on the amount'], answer: 1, why: 'Each deposit gets its own row, so one person can appear many times. Keep this in mind for Maya.' },
    { id: 's1-w3', skill: 'select', q: 'You want 3 of the 9 columns in a table. What would you expect to tell the database?', options: ['The names of the 3 columns', 'The names of the 6 columns to hide', 'Nothing, it will guess'], answer: 0, why: 'You name what you want. That is most of what you will do today.' },
  ],

  learn: [
    { type: 'text', md: `Company data lives in a **database**: an organised store of tables that many people can use at once.

A **table** looks like a spreadsheet tab. Each **column** holds one kind of information, such as an amount. Each **row** is one record, such as one deposit.

To get data out, you write a **query**: a question in a language called **SQL** (often said "sequel"). You say what you want. The database works out how to fetch it.` },
    { type: 'example', title: 'Your first query', lang: 'sql',
      code: `SELECT user_id, amount, status
FROM deposits
LIMIT 5`,
      steps: [
        ['SELECT', 'The columns you want, with a comma between them.'],
        ['FROM', 'The table they come from.'],
        ['LIMIT 5', 'Stop after 5 rows. Useful for a first look at a big table.'],
      ] },
    { type: 'text', md: `Capital letters are a habit, not a rule: [[select]] works too. Capitals just make the SQL words easy to spot.

Two more things you will use all the time:

- [[SELECT *]] means "every column". The star is good for a first look.
- [[AS]] gives a column a new heading in your result: [[amount AS deposit_amount]].` },
    { type: 'visual', spec: { kind: 'select', title: 'What SELECT does to a table', table: 'deposits',
      rowsSql: 'SELECT deposit_id, reference, user_id, amount, currency, status FROM deposits LIMIT 7',
      keep: ['user_id', 'amount', 'status'], rename: { user_id: 'customer' }, limit: 5 } },
    { type: 'text', md: `**What does one row stand for?**

Ask this about every table you open. The answer is called the **grain** of the table. In [[users]], one row is one account. In [[deposits]], one row is one deposit record, so the same user can appear many times.

Counting rows only counts people when one row is one person.` },
    { type: 'whatif', title: 'you change the table and the number of rows?',
      ask: 'Watch the columns change with the table. For each one, ask yourself: what does one row stand for?',
      template: 'SELECT *\nFROM {{table}}\nLIMIT {{rows}}',
      controls: [
        { name: 'table', label: 'Table', type: 'choice', value: 'deposits', options: [{ label: 'deposits', value: 'deposits' }, { label: 'users', value: 'users' }, { label: 'kyc', value: 'kyc' }, { label: 'instruments', value: 'instruments' }] },
        { name: 'rows', label: 'Rows', type: 'range', min: 1, max: 40, step: 1, value: 5 },
      ] },
    { type: 'work', md: `Many wrong numbers in meetings start here: someone counts rows and calls them users. Before you share a count, say out loud what one row is.` },
    { type: 'bigquery', md: `**BigQuery** is Google's database service, and it is what your data team uses. What you learn today works there, with two differences:

- Table names are longer and sit inside backticks: [[FROM \`project.dataset.deposits\`]]. The backtick key is usually at the top left of the keyboard.
- You pay for the data a query reads. [[SELECT *]] reads every column, and on most tables [[LIMIT]] does **not** make it cheaper. Name only the columns you need.` },
  ],

  practice: [
    { id: 's1-e1', skill: 'select', level: 'guided', title: 'Open a table',
      prompt: `Maya wants to know what people can buy on Kancil.

Show **every column** of the [[instruments]] table. An instrument is anything you can invest in, such as a stock. Replace the blank.`,
      starter: 'SELECT *\nFROM ____',
      solution: 'SELECT *\nFROM instruments',
      hints: ['The word after FROM is always the name of a table.', 'You already have SELECT and the star. Only the table name is missing.', 'CODE\nSELECT *\nFROM instr…'],
      why: 'There are 30 rows: 30 things to invest in. The star returned every column.',
      wrong: [{ code: 'SELECT ticker FROM instruments', note: 'only one column' }, { code: 'SELECT * FROM users', note: 'wrong table' }],
      similar: { prompt: 'Show **every column** of the [[push_campaigns]] table. A push campaign is a set of phone notifications.', starter: '', solution: 'SELECT * FROM push_campaigns', why: 'Same pattern, different table.', wrong: [{ code: 'SELECT name FROM push_campaigns', note: 'only one column' }] } },

    { id: 's1-e2', skill: 'select', level: 'guided', title: 'Choose your columns',
      prompt: `Maya only needs three columns from [[users]]: [[user_id]], [[city]] and [[device]].

Show them for every user.`,
      starter: 'SELECT user_id, ____, ____\nFROM users',
      solution: 'SELECT user_id, city, device\nFROM users',
      hints: ['List the column names after SELECT, exactly as they are spelled in the question.', 'Put a comma between names, but not after the last one.', 'CODE\nSELECT user_id, city, …\nFROM users'],
      why: 'You get 3,000 rows, one per account. Choosing columns never changes the number of rows.',
      wrong: [{ code: 'SELECT * FROM users', note: 'all columns' }, { code: 'SELECT user_id, city FROM users', note: 'a column is missing' }],
      similar: { prompt: 'From [[instruments]], show [[ticker]], [[market]] and [[currency]] for every row. A ticker is the short code of a stock.', starter: '', solution: 'SELECT ticker, market, currency FROM instruments', why: 'Three names, two commas.', wrong: [{ code: 'SELECT ticker, market FROM instruments', note: 'a column is missing' }] } },

    { id: 's1-e3', skill: 'select', level: 'supported', title: 'Take a small look',
      prompt: `You want a quick look at deposits without loading the whole table.

Show [[deposit_id]], [[amount]] and [[status]] for the **first 5 rows** of [[deposits]].`,
      starter: '',
      solution: 'SELECT deposit_id, amount, status\nFROM deposits\nLIMIT 5',
      hints: ['You need three parts: what, from where, and how many.', 'The order is always SELECT, then FROM, then LIMIT.', 'CODE\nSELECT deposit_id, …, …\nFROM deposits\nLIMIT …'],
      why: 'These are the first 5 rows as stored. That does **not** make them the newest or the biggest. Sorting comes in session 3.',
      wrong: [{ code: 'SELECT deposit_id, amount, status FROM deposits', note: 'no LIMIT' }, { code: 'SELECT deposit_id, amount FROM deposits LIMIT 5', note: 'a column is missing' }],
      similar: { prompt: 'Show [[trade_id]], [[side]] and [[quantity]] for the **first 8 rows** of [[trades]].', starter: '', solution: 'SELECT trade_id, side, quantity FROM trades LIMIT 8', why: 'LIMIT always comes last.', wrong: [{ code: 'SELECT trade_id, side, quantity FROM trades LIMIT 5', note: 'wrong number of rows' }] } },

    { id: 's1-e4', skill: 'select', level: 'supported', title: 'Clear headings',
      prompt: `Maya will paste this into a slide, so the headings must make sense.

From [[push_campaigns]], show [[name]] with the heading [[campaign]], [[goal]] as it is, and [[send_date]] with the heading [[sent_on]].`,
      starter: '', checkNames: true,
      solution: 'SELECT name AS campaign, goal, send_date AS sent_on\nFROM push_campaigns',
      hints: ['One word lets you give a column a new heading. You saw it in the lesson.', 'Write the real column name first, then AS, then the new heading.', 'CODE\nSELECT name AS …, goal, send_date AS …\nFROM push_campaigns'],
      why: 'AS changes the heading in your result only. The table keeps its own names.',
      wrong: [{ code: 'SELECT name, goal, send_date FROM push_campaigns', note: 'not renamed' }, { code: 'SELECT name AS campaign, goal, send_date FROM push_campaigns', note: 'one heading missing' }],
      similar: { prompt: 'From [[experiments]], show [[name]] with the heading [[experiment]] and [[started_on]] with the heading [[first_day]].', starter: '', checkNames: true, solution: 'SELECT name AS experiment, started_on AS first_day FROM experiments', why: 'Real name, AS, new heading.', wrong: [{ code: 'SELECT name, started_on FROM experiments', note: 'not renamed' }] } },

    { id: 's1-e5', skill: 'select', level: 'fix', title: 'One column is missing',
      says: { from: 'Tito', text: 'Good eye. There was no error at all, and that is why this one fools people.' },
      prompt: `A colleague wanted the [[ticker]] and the [[name]] of every instrument. The query runs without an error, but the result is wrong.

Run it, look closely at the heading, then fix it.`,
      starter: 'SELECT ticker name\nFROM instruments',
      solution: 'SELECT ticker, name\nFROM instruments',
      hints: ['How many columns did you expect? How many came back?', 'Without a comma, SQL reads the second word as a new heading for the first column. The word AS is optional.', 'CODE\nSELECT ticker… name\nFROM instruments'],
      why: 'A missing comma turned [[name]] into a heading for the ticker column. No error, wrong data. This is why you always look at the result.',
      wrong: [{ code: 'SELECT ticker AS name FROM instruments', note: 'same problem, written in full' }, { code: 'SELECT name FROM instruments', note: 'the other column is lost' }],
      similar: { prompt: 'This should show [[user_id]], [[city]] and [[device]] for every user. Fix it.', starter: 'SELECT user_id, city device\nFROM users', solution: 'SELECT user_id, city, device\nFROM users', why: 'Count your columns, then count your commas: there is always one comma fewer.', wrong: [{ code: 'SELECT user_id, city AS device FROM users', note: 'a comma is still missing' }] } },

    { id: 's1-e6', skill: 'select', level: 'independent', title: 'Is one row one user?', clip: 'user_id',
      says: { from: 'Maya', text: 'Oh. The same people, twice! So I told everyone a number of deposits.' },
      prompt: `Time to test Maya's claim. You want to see whether the same user appears more than once in [[deposits]].

Show [[user_id]] and [[deposit_id]] for the **first 25 rows**. Then look for a user number that repeats.`,
      starter: '',
      solution: 'SELECT user_id, deposit_id\nFROM deposits\nLIMIT 25',
      hints: ['You have already written a query with this shape in this session.', 'Two columns, one table, and a limit.', 'CODE\nSELECT …, …\nFROM deposits\nLIMIT …'],
      why: 'Users 11, 14 and 49 each appear twice in just 25 rows. So a row is a deposit, not a person, and Maya\'s 2,537 is a count of deposits.',
      wrong: [{ code: 'SELECT deposit_id FROM deposits LIMIT 25', note: 'cannot see users' }, { code: 'SELECT user_id, deposit_id FROM deposits', note: 'no LIMIT' }],
      similar: { prompt: 'Do the same check on [[kyc]], the identity checks. Show [[user_id]], [[kyc_id]] and [[status]] for the **first 10 rows**. Does a user repeat?', starter: '', solution: 'SELECT user_id, kyc_id, status FROM kyc LIMIT 10', why: 'User 5 appears twice: rejected first, then approved. One row is one submission, not one user.', wrong: [{ code: 'SELECT user_id, kyc_id, status FROM kyc LIMIT 25', note: 'wrong number of rows' }] } },
  ],

  apply: {
    exercise: { id: 's1-a1', skill: 'select', level: 'independent', title: 'A sample for Maya',
      says: { from: 'Maya', text: 'Perfect, I can put this in front of the team. Can you also write me what it means?' },
      prompt: `Maya wants to show the team what a deposit record looks like.

From [[deposits]], show the **first 15 rows** with these headings, in this order: [[customer]] (the user's number), [[reference]], [[amount]], [[status]].`,
      starter: '', checkNames: true,
      solution: 'SELECT user_id AS customer, reference, amount, status\nFROM deposits\nLIMIT 15',
      hints: ['It combines three things you did today: columns, a new heading and a limit.', 'Only one column needs a new heading.', 'CODE\nSELECT user_id AS …, …, …, …\nFROM deposits\nLIMIT …'],
      why: 'Look at the second row: an amount of 999,999,999. That is odd. Remember it, because we will come back to it.',
      wrong: [{ code: 'SELECT user_id, reference, amount, status FROM deposits LIMIT 15', note: 'heading not changed' }, { code: 'SELECT user_id AS customer, reference, amount, status FROM deposits', note: 'no LIMIT' }],
      similar: { prompt: 'From [[trades]], show the **first 12 rows** with [[user_id]] under the heading [[customer]], then [[side]] and [[quantity]].', starter: '', checkNames: true, solution: 'SELECT user_id AS customer, side, quantity FROM trades LIMIT 12', why: 'Same three ideas together.', wrong: [{ code: 'SELECT user_id, side, quantity FROM trades LIMIT 12', note: 'heading not changed' }] } },
    explain: {
      prompt: `Write 2 or 3 sentences to Maya. Is it right to say that 2,537 people have deposited? Say what one row in [[deposits]] stands for.`,
      model: `Not quite. The deposits table has one row for each deposit record, not one row for each person, so 2,537 is the number of records. In the first 25 rows, users 11, 14 and 49 already appear twice. The number of people must be lower, and I will count it properly once I know how to count each user only once.` },
  },

  recall: [
    { id: 's1-r1', skill: 'select', q: 'Which word says which table to read?', options: ['SELECT', 'FROM', 'LIMIT', 'AS'], answer: 1, why: 'SELECT names the columns. FROM names the table.' },
    { id: 's1-r2', skill: 'select', q: 'What does the star do in [[SELECT *]]?', options: ['Returns every row', 'Returns every column', 'Returns the best rows'], answer: 1, why: 'The star is about columns. Without LIMIT or a filter you always get every row anyway.' },
    { id: 's1-r3', skill: 'select', q: '[[SELECT city device FROM users]] runs. What do you get?', options: ['Two columns: city and device', 'One column of cities, with the heading device', 'An error'], answer: 1, why: 'The comma is missing, so [[device]] is read as a new heading for [[city]].' },
    { id: 's1-r4', skill: 'select', q: 'What does "grain" mean?', options: ['How many rows a table has', 'What one row stands for', 'How detailed the column names are'], answer: 1, why: 'In [[deposits]] the grain is one deposit record. Say the grain before you count.' },
    { id: 's1-r5', skill: 'select', q: 'You run [[LIMIT 5]] on deposits without sorting. What do you have?', options: ['The 5 newest deposits', 'The 5 largest deposits', 'Some 5 rows, in no promised order'], answer: 2, why: 'LIMIT only stops early. It does not choose the best or newest rows.' },
    { id: 's1-r6', skill: 'select', q: 'In BigQuery, does adding [[LIMIT 10]] to [[SELECT *]] usually make the query cheaper?', options: ['Yes, it reads only 10 rows', 'No, it still reads every column in full'], answer: 1, why: 'Cost depends on the columns read. Name fewer columns to pay less.' },
  ],

  facts: [
    { sql: 'SELECT count(*) FROM deposits', is: 2537 },
    { sql: 'SELECT count(*) FROM users', is: 3000 },
    { sql: 'SELECT count(*) FROM instruments', is: 30 },
    { sql: "SELECT string_agg(user_id, ',' ORDER BY user_id) FROM (SELECT user_id FROM (SELECT user_id FROM deposits LIMIT 25) GROUP BY 1 HAVING count(*) = 2)", is: '11,14,49' },
    { sql: 'SELECT amount FROM deposits LIMIT 1 OFFSET 1', is: 999999999 },
    { sql: "SELECT string_agg(status, ',' ORDER BY kyc_id) FROM (SELECT * FROM kyc LIMIT 10) WHERE user_id = 5", is: 'rejected,approved' },
  ],

  cheats: [
    { title: 'Look at a table', code: 'SELECT *\nFROM deposits\nLIMIT 10', note: 'Every column, first 10 rows, in no promised order.' },
    { title: 'Choose and rename columns', code: 'SELECT user_id AS customer, amount\nFROM deposits', note: 'Comma between columns. AS gives a new heading.' },
    { title: 'Grain', code: 'One row = one …?', note: 'Finish this sentence for every table before you count anything.' },
  ],
});
