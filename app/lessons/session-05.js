// Session 5: a test. You can edit this file in Notepad. "session" says where each topic was taught.
lesson({
  id: 5, kind: 'test',
  title: 'Review and test 1',
  goal: 'check what stuck from sessions 1 to 4.',
  story: { from: 'Maya', role: 'Growth', text: 'Before you join the reminder project, I would like to see you work alone for half an hour. Mistakes are fine: they tell us what to practise next.' },

  review: [
    { type: 'text', md: `**The order of a query**

Every query you have written follows the same order. Read it from top to bottom before you start.

CODE
SELECT   which columns, or calculations
FROM     which table
WHERE    which rows
ORDER BY in what order
LIMIT    how many` },
    { type: 'text', md: `**Four habits that catch most mistakes**

- Text needs single quotes, and capitals must match: [['completed']].
- AND and OR together need brackets.
- A "top 10" needs ORDER BY before LIMIT.
- [[<>]] drops empty values. Add [[OR column IS NULL]] when you want them.` },
    { type: 'whatif', title: 'you change the filter and the order?',
      ask: 'Before each change, say what you expect: more rows, fewer rows, or the same number in another order. Then check.',
      template: "SELECT deposit_id, method, status, amount\nFROM deposits\nWHERE amount >= {{min}}\n  AND {{method}}\nORDER BY amount {{dir}}\nLIMIT 200",
      controls: [
        { name: 'min', label: 'Smallest amount', type: 'range', min: 0, max: 20000000, step: 1000000, value: 10000000, unit: 'idr' },
        { name: 'method', label: 'Method', type: 'choice', value: "method = 'e_wallet'", options: [{ label: 'e-wallet', value: "method = 'e_wallet'" }, { label: 'not e-wallet', value: "method <> 'e_wallet'" }, { label: 'empty', value: 'method IS NULL' }] },
        { name: 'dir', label: 'Order', type: 'choice', value: 'DESC', options: [{ label: 'largest first', value: 'DESC' }, { label: 'smallest first', value: '' }] },
      ] },
  ],

  test: [
    { id: 't5-1', skill: 'select', session: 1, title: 'Choose and rename columns',
      prompt: 'From [[instruments]], show the [[ticker]], and the [[name]] with the new column name [[company]].',
      starter: '', checkNames: true, solution: 'SELECT ticker, name AS company FROM instruments', why: 'AS gives a column a new name in the result only. The table does not change.',
      wrong: [{ code: 'SELECT ticker, name FROM instruments', note: 'not renamed' }] },
    { id: 't5-2', skill: 'select', session: 1, title: 'What is one row?', lang: 'choose',
      prompt: 'The table [[deposits]] has 2,537 rows. What can you say for certain?',
      options: ['2,537 users made a deposit', 'There are 2,537 deposit records', '2,537 deposits were completed', 'Every user has at least one deposit'],
      solution: '1', why: 'One row is one deposit record. A user can have many, some failed, and some were recorded twice.', wrong: [{ code: '0', note: 'rows are not users' }] },
    { id: 't5-3', skill: 'where', session: 2, title: 'Two conditions',
      prompt: 'Show [[trade_id]], [[user_id]] and [[quantity]] for **buy** trades with a quantity of **2,000 or more**.',
      starter: '', solution: "SELECT trade_id, user_id, quantity FROM trades WHERE side = 'buy' AND quantity >= 2000", why: '"Or more" means >=.',
      wrong: [{ code: "SELECT trade_id, user_id, quantity FROM trades WHERE side = 'buy' AND quantity > 2000", note: 'leaves out exactly 2,000' }, { code: 'SELECT trade_id, user_id, quantity FROM trades WHERE quantity >= 2000', note: 'side forgotten' }] },
    { id: 't5-4', skill: 'where', session: 2, title: 'AND meets OR',
      prompt: 'Show [[user_id]], [[city]] and [[device]] for **android** users whose city is written as [[Medan]] or [[Makassar]].',
      starter: '', solution: "SELECT user_id, city, device FROM users WHERE device = 'android' AND city IN ('Medan', 'Makassar')", why: 'IN avoids the bracket problem. With OR, you need brackets around the two cities.',
      wrong: [{ code: "SELECT user_id, city, device FROM users WHERE device = 'android' AND city = 'Medan' OR city = 'Makassar'", note: 'no brackets' }] },
    { id: 't5-5', skill: 'where', session: 2, title: 'Fix the range',
      prompt: 'This should show completed deposits **from 500,000 to 1,000,000, including both ends**. Fix it.',
      starter: "SELECT deposit_id, amount\nFROM deposits\nWHERE status = 'completed'\n  AND amount > 500000\n  AND amount < 1000000",
      solution: "SELECT deposit_id, amount FROM deposits WHERE status = 'completed' AND amount BETWEEN 500000 AND 1000000", why: 'BETWEEN includes both ends. So do >= and <=.',
      wrong: [{ code: "SELECT deposit_id, amount FROM deposits WHERE status = 'completed' AND amount >= 500000 AND amount < 1000000", note: 'one end missing' }] },
    { id: 't5-6', skill: 'sort', session: 3, title: 'A real top 5',
      prompt: 'Show [[trade_id]] and [[fee_idr]] for the **5 highest fees**, highest first. If fees are equal, the lower [[trade_id]] comes first. Leave out trades with an empty fee.',
      starter: '', ordered: true, solution: 'SELECT trade_id, fee_idr FROM trades WHERE fee_idr IS NOT NULL ORDER BY fee_idr DESC, trade_id LIMIT 5', why: 'Filter, sort, then limit. The second column breaks ties.',
      wrong: [{ code: 'SELECT trade_id, fee_idr FROM trades WHERE fee_idr IS NOT NULL LIMIT 5', note: 'not sorted' }, { code: 'SELECT trade_id, fee_idr FROM trades WHERE fee_idr IS NOT NULL ORDER BY fee_idr LIMIT 5', note: 'lowest first' }] },
    { id: 't5-7', skill: 'sort', session: 3, title: 'Untidy text',
      prompt: 'Show [[user_id]] and [[city]] for **every** user in Surabaya, whatever the capitals or extra spaces.',
      starter: '', solution: "SELECT user_id, city FROM users WHERE lower(trim(city)) = 'surabaya'", why: 'lower handles capitals, trim handles spaces.',
      wrong: [{ code: "SELECT user_id, city FROM users WHERE city = 'Surabaya'", note: 'other spellings lost' }] },
    { id: 't5-8', skill: 'nulls', session: 4, title: 'No blanks, please',
      prompt: 'For deposits with status [[failed]], show [[deposit_id]] and a column called [[method]] with the word [[unknown]] instead of a blank.',
      starter: '', checkNames: true, solution: "SELECT deposit_id, COALESCE(method, 'unknown') AS method FROM deposits WHERE status = 'failed'", why: 'COALESCE takes the first value that is not empty.',
      wrong: [{ code: "SELECT deposit_id, method FROM deposits WHERE status = 'failed'", note: 'blanks are still there' }] },
    { id: 't5-9', skill: 'nulls', session: 4, title: 'Fix the missing rows',
      prompt: 'This should show every identity check that was **not** rejected for a blurry photo, including checks with **no** reject reason. Rows are missing. Fix it.',
      starter: "SELECT kyc_id, status, reject_reason\nFROM kyc\nWHERE reject_reason <> 'blurry_photo'",
      solution: "SELECT kyc_id, status, reject_reason FROM kyc WHERE reject_reason <> 'blurry_photo' OR reject_reason IS NULL", why: 'Comparing NULL with anything gives "unknown", so those rows were dropped.',
      wrong: [{ code: 'SELECT kyc_id, status, reject_reason FROM kyc WHERE reject_reason IS NULL', note: 'other reasons lost' }] },
    { id: 't5-10', skill: 'nulls', session: 4, title: 'Which statements are true?', lang: 'choose',
      prompt: 'Think about NULL in SQL. Tick every true statement.',
      options: ['[[amount = NULL]] never keeps a row', 'NULL is the same as 0', '[[200 + NULL]] is NULL', '[[COALESCE(method, \'unknown\')]] removes rows', '[[IS NOT NULL]] keeps rows that have a value'],
      solution: '0,2,4', why: 'NULL means unknown. COALESCE changes what you see, and never removes rows.', wrong: [{ code: '0,1,2,4', note: 'NULL is not zero' }, { code: '0,4', note: 'one missing' }] },
  ],
  recall: [],
  facts: [{ sql: 'SELECT count(*) FROM deposits', is: 2537 }],
  cheats: [],
});
