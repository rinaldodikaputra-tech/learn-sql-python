// Session 12. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Formatting inside text: **bold**, [[code]], a blank line starts a new paragraph, "- " starts a list item.
lesson({
  id: 12,
  title: 'Building a query in steps',
  case: 'The average customer',
  goal: 'break a hard question into small named steps that you can check one at a time.',

  story: {
    from: 'Sari', role: 'Finance',
    text: 'The average deposit is Rp1.74 million, so a colleague wrote that "an average customer puts in Rp1.74 million". That does not sound right, because many customers deposit more than once. What does one customer really put in?',
    thanks: 'Two averages, two questions. I will write the question next to the number, so nobody mixes them up again.',
  },

  learn: [
    { type: 'text', md: `Some questions need **two steps**. "What does one customer put in, on average?" means:

1. Add up the deposits of each customer.
2. Take the average of those totals.

One GROUP BY cannot do both. You need a query that uses the result of another query.` },
    { type: 'terms', items: [
      ['Subquery', 'A query inside another query, in brackets.'],
      ['CTE', 'A subquery with a name, written first. CTE is short for "common table expression". Think of it as a named step.'],
    ] },
    { type: 'example', title: 'Step 1, then step 2', lang: 'sql',
      code: `WITH per_customer AS (
  SELECT user_id, SUM(amount) AS total_idr
  FROM deposits
  WHERE status = 'completed'
    AND currency = 'IDR'
    AND amount <> 999999999
  GROUP BY user_id
)
SELECT COUNT(*) AS customers,
  AVG(total_idr) AS average_per_customer
FROM per_customer`,
      steps: [
        ['WITH per_customer AS (', 'Start a step and give it a name. It works like a small table that exists only in this query.'],
        ['GROUP BY user_id', 'In this step, one row is one customer.'],
        ['FROM per_customer', 'The main query reads from the step, as if it were a table.'],
        ['AVG(total_idr)', 'The average of the customer totals, not of the single deposits.'],
      ] },
    { type: 'visual', spec: { kind: 'group', title: 'Step 1: one row for each customer', table: 'deposits',
      rowsSql: "SELECT deposit_id, user_id, amount FROM deposits WHERE user_id IN (4, 11, 25, 77) AND currency = 'IDR' ORDER BY deposit_id",
      by: 'user_id', aggs: [{ label: 'total_idr', sql: 'SUM(amount)' }] } },
    { type: 'text', md: `Step 2 then reads only the small table on the right.

**More than one step**

Write WITH once. Separate the steps with commas. A later step can use an earlier one:

CODE
WITH first_step AS (
  SELECT …
),
second_step AS (
  SELECT … FROM first_step
)
SELECT … FROM second_step

**A subquery that returns one number**

You can compare each row with a number that another query works out:

CODE
WHERE quantity > (SELECT AVG(quantity) FROM trades)` },
    { type: 'whatif', title: 'you look only at loyal customers?',
      ask: 'Raise the smallest number of deposits. What happens to the number of customers, and to what they put in?',
      template: "WITH per_customer AS (\n  SELECT user_id,\n    COUNT(*) AS deposits,\n    SUM(amount) AS total_idr\n  FROM deposits\n  WHERE status = 'completed'\n    AND currency = 'IDR'\n    AND amount <> 999999999\n  GROUP BY user_id\n)\nSELECT COUNT(*) AS customers,\n  ROUND(AVG(total_idr)) AS average_per_customer\nFROM per_customer\nWHERE deposits >= {{min}}",
      controls: [{ name: 'min', label: 'At least this many deposits', type: 'range', min: 1, max: 12, step: 1, value: 1, unit: 'number' }] },
    { type: 'work', md: `Long queries go wrong in the middle, where nobody looks. With named steps you can check each one: change the last line to [[SELECT * FROM per_customer LIMIT 20]], look at the rows, and continue only when they make sense. It also makes your query easier for a colleague to review.` },
    { type: 'bigquery', md: `WITH works the same way in BigQuery. One difference matters for cost: if you use the same step **twice** in one query, BigQuery may run it twice and read the data twice. For a big table that you need again and again, ask the data team for a saved table.` },
  ],

  practice: [
    { id: 's12-e1', skill: 'cte', level: 'guided', title: 'How often does a customer deposit?',
      prompt: 'What is the **average number of completed deposits** for a user who has at least one? Finish the main query.',
      starter: "WITH per_user AS (\n  SELECT user_id, COUNT(*) AS deposits\n  FROM deposits\n  WHERE status = 'completed'\n  GROUP BY user_id\n)\nSELECT ____ AS average_deposits\nFROM ____",
      solution: "WITH per_user AS (\n  SELECT user_id, COUNT(*) AS deposits\n  FROM deposits\n  WHERE status = 'completed'\n  GROUP BY user_id\n)\nSELECT AVG(deposits) AS average_deposits\nFROM per_user",
      hints: ['The step per_user has two columns: user_id and deposits.', 'Take the average of the deposits column, and read from the step.', 'CODE\nSELECT AVG(…) AS average_deposits\nFROM per_user'],
      why: 'About 2.4 deposits for each customer. That is why "average deposit" and "average customer" are different numbers.',
      wrong: [{ code: "WITH per_user AS (SELECT user_id, COUNT(*) AS deposits FROM deposits WHERE status = 'completed' GROUP BY user_id) SELECT COUNT(deposits) AS average_deposits FROM per_user", note: 'counts users' }],
      similar: { prompt: 'What is the **average number of trades** for a user who has traded? Use a step called [[per_user]].', starter: '', solution: 'WITH per_user AS (SELECT user_id, COUNT(*) AS trades FROM trades GROUP BY user_id) SELECT AVG(trades) AS average_trades FROM per_user', why: 'First one row per user, then the average.', wrong: [{ code: 'SELECT COUNT(*) / COUNT(DISTINCT side) AS average_trades FROM trades', note: 'divided by the wrong thing' }] } },

    { id: 's12-e2', skill: 'cte', level: 'guided', title: 'Above average',
      prompt: 'Show [[trade_id]] and [[quantity]] for trades with a quantity **above the average** quantity of all trades.',
      starter: 'SELECT trade_id, quantity\nFROM trades\nWHERE quantity > (____)',
      solution: 'SELECT trade_id, quantity\nFROM trades\nWHERE quantity > (SELECT AVG(quantity) FROM trades)',
      hints: ['Between the brackets goes a full query that returns one number.', 'Which query gives the average quantity of all trades?', 'CODE\nWHERE quantity > (SELECT AVG(…) FROM …)'],
      why: 'You cannot write [[WHERE quantity > AVG(quantity)]], because WHERE looks at one row at a time. The subquery works out the average first.',
      wrong: [{ code: 'SELECT trade_id, quantity FROM trades WHERE quantity > 1000', note: 'a guessed number' }, { code: 'SELECT trade_id, quantity FROM trades WHERE quantity < (SELECT AVG(quantity) FROM trades)', note: 'below average' }],
      similar: { prompt: 'Show [[trade_id]] and [[fee_idr]] for trades with a fee **above the average** fee.', starter: '', solution: 'SELECT trade_id, fee_idr FROM trades WHERE fee_idr > (SELECT AVG(fee_idr) FROM trades)', why: 'The number is always up to date, because the query works it out each time.', wrong: [{ code: 'SELECT trade_id, fee_idr FROM trades WHERE fee_idr > (SELECT MIN(fee_idr) FROM trades)', note: 'above the smallest fee' }] } },

    { id: 's12-e3', skill: 'cte', level: 'supported', title: 'Our biggest customers',
      prompt: `Show [[user_id]] and [[total_idr]] for customers whose **total** is **20,000,000 or more**.

Use completed rupiah deposits without test deposits. Add up in a step called [[per_customer]], then filter in the main query.`,
      starter: '',
      solution: "WITH per_customer AS (\n  SELECT user_id, SUM(amount) AS total_idr\n  FROM deposits\n  WHERE status = 'completed'\n    AND currency = 'IDR'\n    AND amount <> 999999999\n  GROUP BY user_id\n)\nSELECT user_id, total_idr\nFROM per_customer\nWHERE total_idr >= 20000000",
      hints: ['The step is the same as in the lesson example.', 'In the main query, total_idr is an ordinary column, so WHERE can test it.', 'CODE\nWITH per_customer AS (\n  …\n)\nSELECT user_id, total_idr\nFROM per_customer\nWHERE total_idr >= …'],
      why: 'There are 23 of them. HAVING gives the same answer in one step. A CTE is easier when more steps follow.',
      wrong: [{ code: "SELECT user_id, amount AS total_idr FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 AND amount >= 20000000", note: 'tests single deposits, not totals' }, { code: "WITH per_customer AS (SELECT user_id, SUM(amount) AS total_idr FROM deposits WHERE status = 'completed' AND currency = 'IDR' GROUP BY user_id) SELECT user_id, total_idr FROM per_customer WHERE total_idr >= 20000000", note: 'test deposits included' }],
      similar: { prompt: 'Show [[user_id]] and [[total_fees]] for users who paid **300,000 or more** in trading fees in total.', starter: '', solution: 'WITH per_user AS (SELECT user_id, SUM(fee_idr) AS total_fees FROM trades GROUP BY user_id) SELECT user_id, total_fees FROM per_user WHERE total_fees >= 300000', why: 'Add up first, then filter the totals.', wrong: [{ code: 'SELECT user_id, fee_idr AS total_fees FROM trades WHERE fee_idr >= 300000', note: 'tests single trades, not totals' }] } },

    { id: 's12-e4', skill: 'cte', level: 'supported', title: 'Two totals, one safe join',
      prompt: `In session 11, joining deposits to trades multiplied the rows. Now do it safely.

Show [[user_id]], [[deposits]] (number of **completed** deposits) and [[trades]] (number of trades) for users who have both.`,
      starter: "WITH d AS (\n  SELECT user_id, COUNT(*) AS deposits\n  FROM deposits\n  WHERE status = 'completed'\n  GROUP BY user_id\n),\nt AS (\n  ____\n)\nSELECT d.user_id, d.deposits, t.trades\nFROM d\nJOIN t ON ____",
      solution: "WITH d AS (\n  SELECT user_id, COUNT(*) AS deposits\n  FROM deposits\n  WHERE status = 'completed'\n  GROUP BY user_id\n),\nt AS (\n  SELECT user_id, COUNT(*) AS trades\n  FROM trades\n  GROUP BY user_id\n)\nSELECT d.user_id, d.deposits, t.trades\nFROM d\nJOIN t ON t.user_id = d.user_id",
      hints: ['The second step does the same as the first, but for trades.', 'After both steps, each user has one row on each side. Is the join safe now?', 'CODE\nt AS (\n  SELECT user_id, COUNT(*) AS trades\n  FROM trades\n  GROUP BY …\n)'],
      why: '"Group first, then join" is the best cure for multiplied rows. In each step the key is unique.',
      wrong: [{ code: "SELECT d.user_id, COUNT(*) AS deposits, COUNT(*) AS trades FROM deposits AS d JOIN trades AS t ON t.user_id = d.user_id WHERE d.status = 'completed' GROUP BY d.user_id", note: 'joined first, so both counts are multiplied' }],
      similar: { prompt: 'Show [[user_id]], [[submissions]] (rows in [[kyc]]) and [[pushes]] (rows in [[push_sends]]) for users who have both.', starter: '', solution: 'WITH k AS (SELECT user_id, COUNT(*) AS submissions FROM kyc GROUP BY user_id), p AS (SELECT user_id, COUNT(*) AS pushes FROM push_sends GROUP BY user_id) SELECT k.user_id, k.submissions, p.pushes FROM k JOIN p ON p.user_id = k.user_id', why: 'One row per user on both sides, then join.', wrong: [{ code: 'SELECT k.user_id, COUNT(*) AS submissions, COUNT(*) AS pushes FROM kyc AS k JOIN push_sends AS p ON p.user_id = k.user_id GROUP BY k.user_id', note: 'joined first, so both counts are multiplied' }] } },

    { id: 's12-e5', skill: 'cte', level: 'fix', title: 'The mistake in the middle',
      says: { from: 'Tito', text: 'You see why I like to give every step a name. A mistake has nowhere to hide.' },
      prompt: `A colleague wrote this to find the average total for each customer, for **completed rupiah deposits without test deposits**. The brackets are correct and it runs, but the answer is wrong.

Find what the inner query lets through, and fix it.`,
      starter: "SELECT AVG(total_idr) AS average_per_customer\nFROM (\n  SELECT user_id, SUM(amount) AS total_idr\n  FROM (\n    SELECT user_id, amount\n    FROM deposits\n    WHERE status <> 'failed'\n      AND amount <> 999999999\n  )\n  GROUP BY user_id\n)",
      solution: "WITH clean AS (\n  SELECT user_id, amount\n  FROM deposits\n  WHERE status = 'completed'\n    AND currency = 'IDR'\n    AND amount <> 999999999\n),\nper_customer AS (\n  SELECT user_id, SUM(amount) AS total_idr\n  FROM clean\n  GROUP BY user_id\n)\nSELECT AVG(total_idr) AS average_per_customer\nFROM per_customer",
      hints: ['Run only the innermost query and add the columns status and currency. What do you see?', 'There are two problems. "Not failed" is not the same as "completed", and one filter is missing.', "CODE\n    WHERE status = '…'\n      AND currency = '…'\n      AND amount <> 999999999"],
      why: 'Pending deposits and dollars slipped in. Try writing it with two named steps, called [[clean]] and [[per_customer]]. The mistake is much easier to see when each step has a name.',
      wrong: [{ code: "SELECT AVG(total_idr) FROM (SELECT user_id, SUM(amount) AS total_idr FROM deposits WHERE status = 'completed' AND amount <> 999999999 GROUP BY user_id)", note: 'dollars still included' }, { code: "SELECT AVG(amount) FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999", note: 'average deposit, not average customer' }],
      similar: { prompt: 'This should show the average number of **sells** for a user who has sold something. It counts too much. Fix it.', starter: 'SELECT AVG(n) AS average_sells\nFROM (\n  SELECT user_id, COUNT(*) AS n\n  FROM trades\n  WHERE side IS NOT NULL\n  GROUP BY user_id\n)', solution: "SELECT AVG(n) AS average_sells FROM (SELECT user_id, COUNT(*) AS n FROM trades WHERE side = 'sell' GROUP BY user_id)", why: 'Read a nested query from the inside out.', wrong: [{ code: "SELECT AVG(n) AS average_sells FROM (SELECT user_id, SUM(CASE WHEN side = 'sell' THEN 1 ELSE 0 END) AS n FROM trades GROUP BY user_id)", note: 'includes users who never sold' }] } },

    { id: 's12-e6', skill: 'cte', level: 'independent', title: 'How many customers deposit once, twice, …?',
      prompt: `Show each [[number_of_deposits]] and how many [[customers]] made exactly that many **completed** deposits. Sort by the number of deposits.`,
      starter: '',
      solution: "WITH per_user AS (\n  SELECT user_id, COUNT(*) AS number_of_deposits\n  FROM deposits\n  WHERE status = 'completed'\n  GROUP BY user_id\n)\nSELECT number_of_deposits, COUNT(*) AS customers\nFROM per_user\nGROUP BY number_of_deposits\nORDER BY number_of_deposits",
      ordered: true,
      hints: ['Step 1: count the deposits of each user. What is one row now?', 'Step 2: group those users by their count.', 'CODE\nWITH per_user AS (\n  … GROUP BY user_id\n)\nSELECT number_of_deposits, COUNT(*) AS customers\nFROM per_user\nGROUP BY …'],
      why: '433 of 922 depositing customers did it only once. Getting a second deposit may matter as much as getting the first.',
      wrong: [{ code: "SELECT user_id, COUNT(*) AS customers FROM deposits WHERE status = 'completed' GROUP BY user_id ORDER BY user_id", note: 'only step 1' }],
      similar: { prompt: 'Show each [[number_of_trades]] and how many [[users]] made exactly that many trades, sorted by the number of trades.', starter: '', ordered: true, solution: 'WITH per_user AS (SELECT user_id, COUNT(*) AS number_of_trades FROM trades GROUP BY user_id) SELECT number_of_trades, COUNT(*) AS users FROM per_user GROUP BY number_of_trades ORDER BY number_of_trades', why: 'Two groupings need two steps.', wrong: [{ code: 'SELECT user_id, COUNT(*) AS users FROM trades GROUP BY user_id ORDER BY user_id', note: 'only step 1' }] } },
  ],

  apply: {
    exercise: { id: 's12-a1', skill: 'cte', level: 'independent', title: 'What is a customer worth, by channel?',
      says: { from: 'Sari', text: 'Referral brings many people, and each one brings less. That will be an interesting talk with Maya.' },
      prompt: `For each [[signup_channel]], show the number of depositing [[customers]] and [[average_idr]]: the average **total** that one customer put in.

Use completed rupiah deposits without test deposits. Sort by the average, highest first.`,
      starter: '',
      solution: "WITH per_customer AS (\n  SELECT user_id, SUM(amount) AS total_idr\n  FROM deposits\n  WHERE status = 'completed'\n    AND currency = 'IDR'\n    AND amount <> 999999999\n  GROUP BY user_id\n)\nSELECT u.signup_channel,\n  COUNT(*) AS customers,\n  AVG(p.total_idr) AS average_idr\nFROM per_customer AS p\nJOIN users AS u ON u.user_id = p.user_id\nGROUP BY u.signup_channel\nORDER BY average_idr DESC",
      ordered: true,
      hints: ['Step 1 is the one you have written several times today. The channel is in another table.', 'Join per_customer to users. Is user_id unique on both sides? Then group by channel.', 'CODE\nFROM per_customer AS p\nJOIN users AS u ON u.user_id = p.user_id\nGROUP BY u.signup_channel\nORDER BY …'],
      why: 'Referral brings the most depositors, 271, but with the lowest average, about Rp3.8 million. So "best channel" depends on what you ask. Decide the question before you look at the ranking.',
      wrong: [{ code: "SELECT u.signup_channel, COUNT(DISTINCT u.user_id) AS customers, AVG(d.amount) AS average_idr FROM deposits AS d JOIN users AS u ON u.user_id = d.user_id WHERE d.status = 'completed' AND d.currency = 'IDR' AND d.amount <> 999999999 GROUP BY u.signup_channel ORDER BY average_idr DESC", note: 'average deposit, not average customer' }],
      similar: { prompt: 'For each [[device]], show the number of [[traders]] and [[average_trades]]: the average number of trades for one trader.', starter: '', solution: 'WITH per_user AS (SELECT user_id, COUNT(*) AS trades FROM trades GROUP BY user_id) SELECT u.device, COUNT(*) AS traders, AVG(p.trades) AS average_trades FROM per_user AS p JOIN users AS u ON u.user_id = p.user_id GROUP BY u.device', why: 'One row per trader first, then the average.', wrong: [{ code: 'SELECT u.device, COUNT(*) AS traders, AVG(t.quantity) AS average_trades FROM trades AS t JOIN users AS u ON u.user_id = t.user_id GROUP BY u.device', note: 'averages quantities over trades' }] } },
    explain: {
      prompt: `Explain to Sari in 3 sentences why "average deposit" and "average per customer" differ. Mention the two steps.`,
      model: `The average deposit, Rp1.74 million, treats every deposit as one item. For the average per customer, I first add up all deposits of each customer, and then take the average of those totals, which gives about Rp4.2 million. A few very large customers pull that number up: half of our customers put in Rp1.9 million or less.` },
  },

  recall: [
    { id: 's12-r1', skill: 'cte', q: 'What is a CTE?', options: ['A saved table in the database', 'A named step that exists only inside one query', 'A type of join'], answer: 1, why: 'You write it first with WITH … AS (…), and read from it like a table.' },
    { id: 's12-r2', skill: 'cte', q: 'You need the average of customer totals. How many steps?', options: ['One GROUP BY', 'Two: first the totals, then the average'], answer: 1, why: 'AVG(amount) with one GROUP BY gives the average deposit, not the average customer.' },
    { id: 's12-r3', skill: 'cte', q: 'How do you write a second step?', options: ['WITH again', 'A comma, then name AS (…)', 'A semicolon'], answer: 1, why: 'WITH appears once. Steps are separated by commas.' },
    { id: 's12-r4', skill: 'cte', q: 'What cures multiplied rows when you need totals from two tables?', options: ['Group each table first, then join', 'Join first, then use DISTINCT', 'Use ORDER BY'], answer: 0, why: 'After grouping, each key appears once on both sides.' },
    { id: 's12-r5', skill: 'cte', q: 'How do you check a step in the middle of a long query?', options: ['Read it again', 'Select * from that step and look at the rows', 'Delete the other steps'], answer: 1, why: 'Change only the last line, look, and change it back.' },
    { id: 's12-r6', skill: 'cte', q: 'Why does [[WHERE quantity > AVG(quantity)]] fail?', options: ['AVG only works on text', 'WHERE looks at one row at a time, so there is no average yet', 'You need ORDER BY'], answer: 1, why: 'Work out the average in a subquery: [[> (SELECT AVG(quantity) FROM trades)]].' },
  ],

  facts: [
    { sql: "SELECT round(avg(amount) / 1e6, 2) FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999", is: 1.74 },
    { sql: "SELECT round(avg(t) / 1e6, 1) FROM (SELECT sum(amount) AS t FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 GROUP BY user_id)", is: 4.2 },
    { sql: "SELECT median(t) FROM (SELECT sum(amount) AS t FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 GROUP BY user_id)", is: 1900000 },
    { sql: "SELECT round(avg(n), 1) FROM (SELECT count(*) AS n FROM deposits WHERE status = 'completed' GROUP BY user_id)", is: 2.4 },
    { sql: "SELECT count(*) FROM (SELECT user_id FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 GROUP BY user_id HAVING sum(amount) >= 20000000)", is: 23 },
    { sql: "SELECT count(*) FROM (SELECT user_id FROM deposits WHERE status = 'completed' GROUP BY user_id HAVING count(*) = 1)", is: 433 },
    { sql: "SELECT count(DISTINCT user_id) FROM deposits WHERE status = 'completed'", is: 922 },
    { sql: "SELECT count(DISTINCT user_id) FROM deposits JOIN users USING (user_id) WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 AND signup_channel = 'referral'", is: 271 },
    { sql: "SELECT round(avg(t) / 1e6, 1) FROM (SELECT user_id, sum(amount) AS t FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 GROUP BY user_id) JOIN users USING (user_id) WHERE signup_channel = 'referral'", is: 3.8 },
  ],

  cheats: [
    { title: 'Named steps (CTE)', code: "WITH per_user AS (\n  SELECT user_id, SUM(amount) AS total\n  FROM deposits\n  WHERE status = 'completed'\n  GROUP BY user_id\n)\nSELECT AVG(total)\nFROM per_user", note: 'Check a step with SELECT * FROM per_user LIMIT 20.' },
    { title: 'Compare with one number', code: 'WHERE quantity > (SELECT AVG(quantity) FROM trades)', note: 'The subquery in brackets must return one value.' },
    { title: 'Group first, then join', code: 'WITH d AS (… GROUP BY user_id),\n     t AS (… GROUP BY user_id)\nSELECT …\nFROM d JOIN t ON t.user_id = d.user_id', note: 'Stops a join from multiplying rows.' },
  ],
});
