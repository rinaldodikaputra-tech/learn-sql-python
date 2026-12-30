// Session 6. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Formatting inside text: **bold**, [[code]], a blank line starts a new paragraph, "- " starts a list item.
lesson({
  id: 6,
  title: 'Totals and groups',
  case: '2,243 customers on a slide',
  goal: 'count, add up and average rows, for a whole table or for each group.',

  story: {
    from: 'Sari', role: 'Finance',
    text: 'A slide in the board deck says that 2,243 customers have put money in. I have paid the fees for those deposits, and that number feels far too high. Can you check it before Thursday?',
    thanks: '922. I have corrected the slide before Thursday, and I put "customers" and "deposits" on separate lines.',
  },

  learn: [
    { type: 'text', md: `So far, every row you kept appeared in the result. Today you **squash many rows into one number**.

A function that does this is called an **aggregate function** ("aggregate" means "put together").` },
    { type: 'terms', items: [
      ['COUNT(*)', 'How many rows.'],
      ['COUNT(column)', 'How many rows have a value in that column. NULLs are not counted.'],
      ['COUNT(DISTINCT column)', 'How many different values.'],
      ['SUM, AVG', 'The total, and the average. Both skip NULLs.'],
      ['MIN, MAX', 'The smallest and the largest.'],
    ] },
    { type: 'example', title: 'Trades and fees for buys and sells', lang: 'sql',
      code: `SELECT side,
  COUNT(*) AS trades,
  COUNT(DISTINCT user_id) AS traders,
  SUM(fee_idr) AS total_fees
FROM trades
GROUP BY side`,
      steps: [
        ['GROUP BY side', 'Put rows with the same side together. Two sides, so two groups.'],
        ['COUNT(*)', 'How many trades are in each group.'],
        ['COUNT(DISTINCT user_id)', 'How many different people. Someone who bought 20 times counts once.'],
        ['SUM(fee_idr)', 'The fees of the group, added up.'],
      ] },
    { type: 'visual', spec: { kind: 'group', title: 'GROUP BY turns each pile into one row', table: 'deposits',
      rowsSql: 'SELECT deposit_id, method, amount FROM deposits WHERE deposit_id IN (1, 3, 5, 6, 7, 9, 10, 15) ORDER BY deposit_id',
      by: 'method', aggs: [{ label: 'COUNT(*)', sql: 'COUNT(*)' }, { label: 'SUM(amount)', sql: 'SUM(amount)' }] } },
    { type: 'text', md: `**The rule of GROUP BY**

Every column in SELECT must either be in GROUP BY, or sit inside an aggregate function. Ask for [[side]] and [[user_id]] while grouping only by [[side]], and SQL stops: a group has many users, so which one should it show?

**The order of a query now**

CODE
SELECT … FROM … WHERE … GROUP BY … ORDER BY … LIMIT …

WHERE runs first. Rows it removes never reach a group.` },
    { type: 'whatif', title: 'you count something else, or group another way?',
      ask: 'Switch from "deposits" to "people". Why does the number drop so much? Then change the group.',
      template: "SELECT {{group}}, {{what}} AS answer\nFROM deposits\nWHERE status = 'completed'\nGROUP BY {{group}}\nORDER BY answer DESC",
      controls: [
        { name: 'what', label: 'Count', type: 'choice', value: 'COUNT(*)', options: [{ label: 'deposits', value: 'COUNT(*)' }, { label: 'people', value: 'COUNT(DISTINCT user_id)' }, { label: 'rows with a method', value: 'COUNT(method)' }] },
        { name: 'group', label: 'One row for each', type: 'choice', value: 'method', options: [{ label: 'method', value: 'method' }, { label: 'currency', value: 'currency' }] },
      ] },
    { type: 'work', md: `"How many customers?" and "how many deposits?" sound alike and give very different numbers. Before you count, say out loud what one row is. If a person can appear twice, COUNT(*) does not count people.` },
    { type: 'bigquery', md: `Everything here works the same way in BigQuery. Only the error message is different. If you forget a column in GROUP BY, BigQuery says that it "references a column which is neither grouped nor aggregated". It is the same rule.` },
  ],

  practice: [
    { id: 's6-e1', skill: 'aggregate', level: 'guided', title: 'All users, and users with a known channel',
      prompt: `In one row, show two numbers from [[users]]: how many users there are, called [[users]], and how many have a known [[signup_channel]], called [[known_channel]].`,
      starter: 'SELECT\n  COUNT(____) AS users,\n  COUNT(____) AS known_channel\nFROM users',
      solution: 'SELECT\n  COUNT(*) AS users,\n  COUNT(signup_channel) AS known_channel\nFROM users',
      checkNames: true,
      hints: ['One of the two counts must skip empty values.', 'COUNT(*) counts every row. COUNT with a column name skips NULLs.', 'CODE\n  COUNT(*) AS users,\n  COUNT(…) AS known_channel'],
      why: 'The gap between 3,000 and 2,813 is the 187 unknown users from session 4. Comparing these two counts is the fastest check for empty values.',
      wrong: [{ code: 'SELECT COUNT(*) AS users, COUNT(*) AS known_channel FROM users', note: 'NULLs counted' }, { code: 'SELECT COUNT(*) AS users, COUNT(DISTINCT signup_channel) AS known_channel FROM users', note: 'counts different channels' }],
      similar: { prompt: 'In one row, show how many [[trades]] there are, called [[trades]], and how many have a fee, called [[with_fee]].', starter: '', checkNames: true, solution: 'SELECT COUNT(*) AS trades, COUNT(fee_idr) AS with_fee FROM trades', why: 'Two counts side by side show how much is missing.', wrong: [{ code: 'SELECT COUNT(*) AS trades, SUM(fee_idr) AS with_fee FROM trades', note: 'SUM adds up, it does not count' }] } },

    { id: 's6-e2', skill: 'aggregate', level: 'guided', title: 'Users per channel',
      prompt: 'Show each [[signup_channel]] and its number of users. Sort by the number of users, largest first.',
      starter: 'SELECT signup_channel, COUNT(*) AS users\nFROM users\nGROUP BY ____\nORDER BY ____ DESC',
      solution: 'SELECT signup_channel, COUNT(*) AS users\nFROM users\nGROUP BY signup_channel\nORDER BY users DESC',
      ordered: true,
      hints: ['You want one row for each channel.', 'Group by the column you show. Sort by the name you gave to the count.', 'CODE\nGROUP BY signup_channel\nORDER BY … DESC'],
      why: 'NULL gets its own group. GROUP BY does not drop empty values, but it does not explain them either.',
      wrong: [{ code: 'SELECT signup_channel, COUNT(signup_channel) AS users FROM users GROUP BY signup_channel ORDER BY users DESC', note: 'the NULL group counts 0' }, { code: 'SELECT signup_channel, COUNT(*) AS users FROM users GROUP BY signup_channel ORDER BY users', note: 'smallest first' }],
      similar: { prompt: 'Show each [[status]] in [[kyc]] and its number of submissions, largest first.', starter: '', ordered: true, solution: 'SELECT status, COUNT(*) AS submissions FROM kyc GROUP BY status ORDER BY submissions DESC', why: 'One row for each different status.', wrong: [{ code: 'SELECT status, COUNT(DISTINCT user_id) AS submissions FROM kyc GROUP BY status ORDER BY submissions DESC', note: 'counts people, not submissions' }] } },

    { id: 's6-e3', skill: 'aggregate', level: 'fix', title: 'The number on the board slide',
      says: { from: 'Sari', text: '922. That fits the fees I paid. I knew that the other number was too high.' },
      prompt: `This query is behind the board slide: "2,243 customers have put money in".

Find out what it really counts, then fix it so that it counts **customers with a completed deposit**.`,
      starter: "SELECT COUNT(*) AS customers\nFROM deposits\nWHERE status = 'completed'",
      solution: "SELECT COUNT(DISTINCT user_id) AS customers\nFROM deposits\nWHERE status = 'completed'",
      hints: ['What is one row in deposits? One customer, or one deposit?', 'Someone who deposited 14 times is counted 14 times. Count each user once.', 'CODE\nSELECT COUNT(DISTINCT …) AS customers'],
      why: 'It is 922, not 2,243. The query counted deposits. The board would have believed in more than twice as many customers.',
      wrong: [{ code: "SELECT COUNT(user_id) AS customers FROM deposits WHERE status = 'completed'", note: 'still counts rows' }, { code: 'SELECT COUNT(DISTINCT user_id) AS customers FROM deposits', note: 'failed and pending included' }],
      similar: { prompt: 'A slide says "913 people have sold something". This is the query. Fix it so that it counts people.', starter: "SELECT COUNT(*) AS sellers\nFROM trades\nWHERE side = 'sell'", solution: "SELECT COUNT(DISTINCT user_id) AS sellers FROM trades WHERE side = 'sell'", why: 'One person can sell many times. Counting people needs DISTINCT.', wrong: [{ code: "SELECT COUNT(user_id) AS sellers FROM trades WHERE side = 'sell'", note: 'still counts rows' }] } },

    { id: 's6-e4', skill: 'aggregate', level: 'supported', title: 'Money by method',
      prompt: `For **completed rupiah** deposits, show each [[method]] with the number of deposits and the total amount. Sort by the total, largest first.

Leave out the test deposits of exactly 999,999,999.`,
      starter: '',
      solution: "SELECT method, COUNT(*) AS deposits, SUM(amount) AS total_idr\nFROM deposits\nWHERE status = 'completed'\n  AND currency = 'IDR'\n  AND amount <> 999999999\nGROUP BY method\nORDER BY total_idr DESC",
      ordered: true,
      hints: ['Start with the filter. You wrote the same one in session 3.', 'Then group by method, count the rows and add up the amounts.', 'CODE\nSELECT method, COUNT(*) AS deposits, SUM(…) AS total_idr\nFROM deposits\nWHERE …\nGROUP BY …\nORDER BY total_idr DESC'],
      why: 'WHERE runs before GROUP BY, so failed and test deposits never reach the totals.',
      wrong: [{ code: "SELECT method, COUNT(*) AS deposits, SUM(amount) AS total_idr FROM deposits WHERE status = 'completed' AND currency = 'IDR' GROUP BY method ORDER BY total_idr DESC", note: 'test deposits included' }, { code: "SELECT method, COUNT(*) AS deposits, SUM(amount) AS total_idr FROM deposits WHERE status = 'completed' AND amount <> 999999999 GROUP BY method ORDER BY total_idr DESC", note: 'USD added to IDR' }],
      similar: { prompt: 'For each [[instrument_id]], show the number of trades and the total [[fee_idr]]. Sort by total fees, largest first.', starter: '', ordered: true, solution: 'SELECT instrument_id, COUNT(*) AS trades, SUM(fee_idr) AS total_fees FROM trades GROUP BY instrument_id ORDER BY total_fees DESC', why: 'SUM skips the empty fees. COUNT(*) still counts those trades.', wrong: [{ code: 'SELECT instrument_id, COUNT(fee_idr) AS trades, SUM(fee_idr) AS total_fees FROM trades GROUP BY instrument_id ORDER BY total_fees DESC', note: 'trades without a fee not counted' }] } },

    { id: 's6-e5', skill: 'aggregate', level: 'supported', title: 'How 56 rows spoil an average',
      prompt: `Sari heard that the average deposit is Rp27.7 million. In one row, show the **average** and the **largest** amount of completed rupiah deposits, without the test deposits of 999,999,999.`,
      starter: '',
      solution: "SELECT AVG(amount) AS average_idr, MAX(amount) AS largest_idr\nFROM deposits\nWHERE status = 'completed'\n  AND currency = 'IDR'\n  AND amount <> 999999999",
      hints: ['One row for the whole table means no GROUP BY.', 'Put two aggregate functions in SELECT, with a comma between them.', 'CODE\nSELECT AVG(…) AS average_idr, MAX(…) AS largest_idr'],
      why: 'The real average is about Rp1.74 million. Only 56 test rows made it look 16 times higher. When an average surprises you, look at the largest value.',
      wrong: [{ code: "SELECT AVG(amount), MAX(amount) FROM deposits WHERE status = 'completed' AND currency = 'IDR'", note: 'test deposits included' }, { code: "SELECT SUM(amount), MAX(amount) FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999", note: 'total instead of average' }],
      similar: { prompt: 'In one row, show the **average** and the **smallest** amount of completed **USD** deposits.', starter: '', solution: "SELECT AVG(amount) AS average_usd, MIN(amount) AS smallest_usd FROM deposits WHERE status = 'completed' AND currency = 'USD'", why: 'No GROUP BY: the whole filtered table is one group.', wrong: [{ code: "SELECT AVG(amount) AS average_usd, MIN(amount) AS smallest_usd FROM deposits WHERE currency = 'USD'", note: 'status forgotten' }] } },

    { id: 's6-e6', skill: 'aggregate', level: 'independent', title: 'Two columns, one group',
      prompt: 'How many deposits are there for each **combination** of [[status]] and [[currency]]? Show the status, the currency and the number of deposits.',
      starter: '',
      solution: 'SELECT status, currency, COUNT(*) AS deposits\nFROM deposits\nGROUP BY status, currency',
      hints: ['A group can be made from more than one column.', 'Every column in SELECT that is not a calculation must be in GROUP BY.', 'CODE\nGROUP BY …, …'],
      why: 'Three statuses and two currencies give six groups. This kind of table is a good first look at any new data.',
      wrong: [{ code: 'SELECT status, MAX(currency), COUNT(*) FROM deposits GROUP BY status', note: 'currencies mixed together' }],
      similar: { prompt: 'Show each combination of [[asset_type]] and [[market]] in [[instruments]], with the number of instruments.', starter: '', solution: 'SELECT asset_type, market, COUNT(*) AS instruments FROM instruments GROUP BY asset_type, market', why: 'One row for each combination that exists.', wrong: [{ code: 'SELECT asset_type, MIN(market), COUNT(*) FROM instruments GROUP BY asset_type', note: 'markets mixed together' }] } },
  ],

  apply: {
    exercise: { id: 's6-a1', skill: 'aggregate', level: 'independent', title: "Sari's method table",
      says: { from: 'Sari', text: 'This is the table I need. And I will not add up the customers column, I promise.' },
      prompt: `Make the table that goes into the board deck. For **completed rupiah** deposits, without the 999,999,999 test deposits, show:

- [[method]], with [[unknown]] when it is empty
- [[customers]]: how many different people
- [[deposits]]: how many deposits
- [[total_idr]]: the total amount`,
      starter: '',
      solution: "SELECT COALESCE(method, 'unknown') AS method,\n  COUNT(DISTINCT user_id) AS customers,\n  COUNT(*) AS deposits,\n  SUM(amount) AS total_idr\nFROM deposits\nWHERE status = 'completed'\n  AND currency = 'IDR'\n  AND amount <> 999999999\nGROUP BY method",
      checkNames: true,
      hints: ['You have all the parts: the filter from exercise 4, COALESCE from session 4, and three aggregates.', 'Customers need DISTINCT. Deposits do not.', "CODE\nSELECT COALESCE(method, '…') AS method,\n  COUNT(DISTINCT …) AS customers,\n  COUNT(*) AS deposits,\n  SUM(…) AS total_idr"],
      why: 'Do not add up the customers column. Someone who used two methods is in two rows, so the sum is higher than the real number of customers.',
      wrong: [{ code: "SELECT COALESCE(method, 'unknown') AS method, COUNT(user_id) AS customers, COUNT(*) AS deposits, SUM(amount) AS total_idr FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 GROUP BY method", note: 'customers counted twice' }, { code: "SELECT method, COUNT(DISTINCT user_id) AS customers, COUNT(*) AS deposits, SUM(amount) AS total_idr FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 GROUP BY method", note: 'blank method' }],
      similar: { prompt: 'From [[trades]], show for each [[side]]: [[traders]] (different people), [[trades]] (rows) and [[average_quantity]].', starter: '', checkNames: true, solution: 'SELECT side, COUNT(DISTINCT user_id) AS traders, COUNT(*) AS trades, AVG(quantity) AS average_quantity FROM trades GROUP BY side', why: 'People, rows and averages are three different questions.', wrong: [{ code: 'SELECT side, COUNT(*) AS traders, COUNT(*) AS trades, AVG(quantity) AS average_quantity FROM trades GROUP BY side', note: 'traders counted twice' }] } },
    explain: {
      prompt: `Sari asks: "How did we get 2,243 customers on that slide?" Answer in 2 or 3 sentences. Say what one row stands for.`,
      model: `In the deposits table, one row is one deposit, not one customer. The old query used COUNT(*), so it counted 2,243 completed deposits, and a customer with ten deposits was counted ten times. Counting each user once with COUNT(DISTINCT user_id) gives 922 customers.` },
  },

  recall: [
    { id: 's6-r1', skill: 'aggregate', q: 'Which one counts different people in [[deposits]]?', options: ['[[COUNT(*)]]', '[[COUNT(user_id)]]', '[[COUNT(DISTINCT user_id)]]'], answer: 2, why: 'The first two count rows. A person with five deposits would count five times.' },
    { id: 's6-r2', skill: 'aggregate', q: '[[COUNT(*)]] is 100 and [[COUNT(method)]] is 94. What does that tell you?', options: ['There are 94 different methods', '6 rows have no method', '6 rows are duplicates'], answer: 1, why: 'COUNT of a column skips NULLs.' },
    { id: 's6-r3', skill: 'aggregate', q: 'You select [[city]] and [[COUNT(*)]]. What else do you need?', options: ['[[GROUP BY city]]', '[[ORDER BY city]]', '[[DISTINCT city]]'], answer: 0, why: 'A column next to an aggregate must be in GROUP BY.' },
    { id: 's6-r4', skill: 'aggregate', q: 'An average looks far too high. What do you check first?', options: ['The spelling of AVG', 'The largest values', 'The number of columns'], answer: 1, why: 'A few extreme rows, such as test deposits, can pull an average up.' },
    { id: 's6-r5', skill: 'aggregate', q: 'What does AVG do with NULLs?', options: ['Counts them as 0', 'Skips them', 'Returns an error'], answer: 1, why: 'It divides by the number of rows that have a value. That may or may not be what you want.' },
    { id: 's6-r6', skill: 'aggregate', q: 'When does WHERE run?', options: ['Before the rows are grouped', 'After the rows are grouped'], answer: 0, why: 'Rows removed by WHERE never reach a group.' },
  ],

  facts: [
    { sql: "SELECT count(*) FROM deposits WHERE status = 'completed'", is: 2243 },
    { sql: "SELECT count(DISTINCT user_id) FROM deposits WHERE status = 'completed'", is: 922 },
    { sql: 'SELECT count(signup_channel) FROM users', is: 2813 },
    { sql: "SELECT max(n) FROM (SELECT count(*) AS n FROM deposits WHERE status = 'completed' GROUP BY user_id)", is: 14 },
    { sql: "SELECT count(*) FROM trades WHERE side = 'sell'", is: 913 },
    { sql: "SELECT count(*) FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount = 999999999", is: 56 },
    { sql: "SELECT round(avg(amount) / 1e6, 1) FROM deposits WHERE status = 'completed' AND currency = 'IDR'", is: 27.7 },
    { sql: "SELECT round(avg(amount) / 1e6, 2) FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999", is: 1.74 },
    { sql: "SELECT round(avg(amount) / avg(amount) FILTER (amount <> 999999999)) FROM deposits WHERE status = 'completed' AND currency = 'IDR'", is: 16 },
  ],

  cheats: [
    { title: 'Count rows, values or people', code: 'COUNT(*)                  -- rows\nCOUNT(method)             -- rows with a method\nCOUNT(DISTINCT user_id)   -- different people', note: 'Text after -- is a comment. SQL ignores it.' },
    { title: 'One row per group', code: "SELECT method, COUNT(*) AS deposits, SUM(amount) AS total\nFROM deposits\nWHERE status = 'completed'\nGROUP BY method\nORDER BY total DESC", note: 'Every plain column in SELECT must also be in GROUP BY.' },
  ],
});
