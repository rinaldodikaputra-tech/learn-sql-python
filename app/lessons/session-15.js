// Session 15: a test. You can edit this file in Notepad. "session" says where each topic was taught.
lesson({
  id: 15, kind: 'test',
  title: 'Review and test 3',
  goal: 'check what stuck from sessions 11 to 14: join traps, steps and window functions.',
  story: { from: 'Dewi', role: 'Product', text: 'Next week we start on the path from sign-up to first trade, and it needs everything you have learned so far. Take today to find out which parts are solid.' },

  review: [
    { type: 'text', md: `**Three tools, three jobs**

- **GROUP BY** squashes rows into one row for each group.
- **A window function** keeps every row and adds information from other rows.
- **A CTE** gives a step a name, so the next step can use it.

**Before every join, ask:** is the key unique in the table I bring in? If not, group that table first, or use [[IN (SELECT …)]].` },
    { type: 'text', md: `**How to read a window**

CODE
ROW_NUMBER() OVER (
  PARTITION BY user_id     -- a new list for each user
  ORDER BY traded_at       -- the order inside the list
)

Say it as a sentence: "for each user, number the trades from first to last".` },
    { type: 'whatif', title: 'you change the window?',
      ask: 'Say each window as a sentence before you look at the result. When does the number start again at 1?',
      template: 'SELECT trade_id, user_id, side, quantity,\n  ROW_NUMBER() OVER (\n    {{p}}\n    ORDER BY {{o}}\n  ) AS n\nFROM trades\nWHERE user_id IN (15, 25, 77)\nORDER BY user_id, trade_id',
      controls: [
        { name: 'p', label: 'A new list for each', type: 'choice', value: 'PARTITION BY user_id', options: [{ label: 'user', value: 'PARTITION BY user_id' }, { label: 'user and side', value: 'PARTITION BY user_id, side' }, { label: 'nothing (one list)', value: '' }] },
        { name: 'o', label: 'Order', type: 'choice', value: 'trade_id', options: [{ label: 'first trade first', value: 'trade_id' }, { label: 'largest first', value: 'quantity DESC, trade_id' }] },
      ] },
  ],

  test: [
    { id: 't15-1', skill: 'jointraps', session: 11, title: 'How many rows?', lang: 'choose',
      prompt: 'A user has **3 deposits** and **5 push notifications**. You join [[deposits]] to [[push_sends]] on [[user_id]]. How many rows does this user get?',
      options: ['3', '5', '8', '15'], solution: '3', why: 'Every deposit is paired with every notification: 3 × 5.', wrong: [{ code: '2', note: 'added instead of multiplied' }] },
    { id: 't15-2', skill: 'jointraps', session: 11, title: 'Find the repeated keys',
      prompt: 'Show every [[user_id]] that appears **more than twice** in [[kyc]], with the number of [[submissions]].',
      starter: '', solution: 'SELECT user_id, COUNT(*) AS submissions FROM kyc GROUP BY user_id HAVING COUNT(*) > 2', why: 'Group by the key, then keep groups with too many rows.',
      wrong: [{ code: 'SELECT user_id, COUNT(*) AS submissions FROM kyc GROUP BY user_id HAVING COUNT(*) >= 2', note: 'includes exactly two' }] },
    { id: 't15-3', skill: 'jointraps', session: 11, title: 'Fix the multiplied fees',
      prompt: 'This should show the total [[fee_idr]] paid by users who have an **approved or rejected** row in [[kyc]]. Some users have several rows there, so the total is too high. Fix it.',
      starter: "SELECT SUM(t.fee_idr) AS fees\nFROM trades AS t\nJOIN kyc AS k ON k.user_id = t.user_id\nWHERE k.status IN ('approved', 'rejected')",
      solution: "SELECT SUM(fee_idr) AS fees FROM trades WHERE user_id IN (SELECT user_id FROM kyc WHERE status IN ('approved', 'rejected'))", why: 'IN answers yes or no, so each trade counts once.',
      wrong: [{ code: "SELECT SUM(DISTINCT t.fee_idr) AS fees FROM trades AS t JOIN kyc AS k ON k.user_id = t.user_id WHERE k.status IN ('approved', 'rejected')", note: 'equal fees counted once' }] },
    { id: 't15-4', skill: 'cte', session: 12, title: 'Average fees per trader',
      prompt: 'What does one trader pay in fees, on average? First add up [[fee_idr]] for each user, then show the average of those totals.',
      starter: '', solution: 'WITH per_user AS (SELECT user_id, SUM(fee_idr) AS fees FROM trades GROUP BY user_id) SELECT AVG(fees) AS average_fees FROM per_user', why: 'Two steps: totals first, then the average.',
      wrong: [{ code: 'SELECT AVG(fee_idr) AS average_fees FROM trades', note: 'average per trade, not per trader' }] },
    { id: 't15-5', skill: 'cte', session: 12, title: 'Below average',
      prompt: 'Show [[trade_id]] and [[price]] for trades in **instrument 2** with a price **below the average price of instrument 2**.',
      starter: '', solution: 'SELECT trade_id, price FROM trades WHERE instrument_id = 2 AND price < (SELECT AVG(price) FROM trades WHERE instrument_id = 2)', why: 'The subquery needs its own filter. Otherwise you compare with the average of all instruments.',
      wrong: [{ code: 'SELECT trade_id, price FROM trades WHERE instrument_id = 2 AND price < (SELECT AVG(price) FROM trades)', note: 'average of all instruments' }] },
    { id: 't15-6', skill: 'window', session: 13, title: 'The first deposit',
      prompt: 'Show [[user_id]], [[deposit_id]] and [[amount]] for the **first completed deposit** of every user. If two have the same [[created_at]], the lower [[deposit_id]] is first.',
      starter: '', solution: "WITH numbered AS (SELECT user_id, deposit_id, amount, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at, deposit_id) AS n FROM deposits WHERE status = 'completed') SELECT user_id, deposit_id, amount FROM numbered WHERE n = 1", why: 'Number the deposits of each user, keep number 1.',
      wrong: [{ code: 'WITH numbered AS (SELECT user_id, deposit_id, amount, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at, deposit_id) AS n FROM deposits) SELECT user_id, deposit_id, amount FROM numbered WHERE n = 1', note: 'status forgotten' }, { code: "SELECT user_id, MIN(deposit_id) AS deposit_id, MIN(amount) AS amount FROM deposits WHERE status = 'completed' GROUP BY user_id", note: 'mixes values from different rows' }] },
    { id: 't15-7', skill: 'window', session: 13, title: 'Which copy stays?',
      prompt: 'This should keep **one USD rate for each day**: the one that was **published last**. Fix it.',
      starter: "WITH numbered AS (\n  SELECT rate_date, rate_to_idr,\n    ROW_NUMBER() OVER (PARTITION BY currency ORDER BY published_at) AS n\n  FROM fx_rates\n  WHERE currency = 'USD'\n)\nSELECT rate_date, rate_to_idr\nFROM numbered\nWHERE n = 1",
      solution: "WITH numbered AS (SELECT rate_date, rate_to_idr, ROW_NUMBER() OVER (PARTITION BY rate_date ORDER BY published_at DESC) AS n FROM fx_rates WHERE currency = 'USD') SELECT rate_date, rate_to_idr FROM numbered WHERE n = 1", why: 'A new list for each day, and DESC so that the last published rate gets number 1.',
      wrong: [{ code: "WITH numbered AS (SELECT rate_date, rate_to_idr, ROW_NUMBER() OVER (PARTITION BY rate_date ORDER BY published_at) AS n FROM fx_rates WHERE currency = 'USD') SELECT rate_date, rate_to_idr FROM numbered WHERE n = 1", note: 'keeps the first one' }] },
    { id: 't15-8', skill: 'window', session: 14, title: 'Buys so far',
      prompt: 'For **buy** trades, show each [[month]], the number of [[trades]], and [[so_far]]: the running total. ([[traded_at]] is in Jakarta time.)',
      starter: '', solution: "WITH monthly AS (SELECT DATE_TRUNC('month', traded_at) AS month, COUNT(*) AS trades FROM trades WHERE side = 'buy' GROUP BY month) SELECT month, trades, SUM(trades) OVER (ORDER BY month) AS so_far FROM monthly", why: 'Months first, then a window with ORDER BY.',
      wrong: [{ code: "WITH monthly AS (SELECT DATE_TRUNC('month', traded_at) AS month, COUNT(*) AS trades FROM trades WHERE side = 'buy' GROUP BY month) SELECT month, trades, SUM(trades) OVER () AS so_far FROM monthly", note: 'grand total on every row' }] },
    { id: 't15-9', skill: 'window', session: 14, title: 'Change per method',
      prompt: 'The table below counts deposits per [[method]] and month. Add [[change]]: the difference from the month before **of the same method**.',
      starter: "WITH monthly AS (\n  SELECT method, DATE_TRUNC('month', created_at) AS month, COUNT(*) AS deposits\n  FROM deposits\n  WHERE method IS NOT NULL\n  GROUP BY method, month\n)\nSELECT method, month, deposits\nFROM monthly",
      solution: "WITH monthly AS (SELECT method, DATE_TRUNC('month', created_at) AS month, COUNT(*) AS deposits FROM deposits WHERE method IS NOT NULL GROUP BY method, month) SELECT method, month, deposits, deposits - LAG(deposits) OVER (PARTITION BY method ORDER BY month) AS change FROM monthly", why: 'PARTITION BY method keeps the methods apart.',
      wrong: [{ code: "WITH monthly AS (SELECT method, DATE_TRUNC('month', created_at) AS month, COUNT(*) AS deposits FROM deposits WHERE method IS NOT NULL GROUP BY method, month) SELECT method, month, deposits, deposits - LAG(deposits) OVER (ORDER BY method, month) AS change FROM monthly", note: 'no PARTITION BY' }] },
    { id: 't15-10', skill: 'window', session: 13, title: 'True or not?', lang: 'choose',
      prompt: 'Tick every true statement.',
      options: ['A window function removes rows', 'PARTITION BY starts a new list for each value', 'WHERE can filter on ROW_NUMBER in the same query', 'RANK gives equal values the same number', 'LEFT JOIN can also multiply rows'],
      solution: '1,3,4', why: 'Window functions keep every row, and WHERE runs before them. Any join multiplies rows when the key is not unique.', wrong: [{ code: '1,3', note: 'one missing' }, { code: '0,1,3,4', note: 'one too many' }] },
  ],
  recall: [], facts: [], cheats: [],
});
