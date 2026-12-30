// Session 3. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Formatting inside text: **bold**, [[code]], a blank line starts a new paragraph, "- " starts a list item.
lesson({
  id: 3,
  title: 'Sorting and calculating',
  case: 'The wrong top ten',
  goal: 'put rows in order, find the real top 10, and calculate new columns.',

  story: {
    from: 'Bayu', role: 'Compliance',
    text: 'Your review list helped. Now I need the ten biggest deposits. A colleague sent me ten, but I keep finding bigger ones that are not on the list. What went wrong?',
    thanks: 'Understood. A top ten without sorting is only ten rows. I will send that sentence to my colleague.',
  },

  learn: [
    { type: 'text', md: `A table has **no order of its own**. Without instructions, the database may return rows in any order it likes.

[[ORDER BY]] sorts the result. It goes after WHERE and before LIMIT.` },
    { type: 'example', title: 'The five largest trades', lang: 'sql',
      code: `SELECT trade_id, user_id, quantity
FROM trades
ORDER BY quantity DESC, trade_id
LIMIT 5`,
      steps: [
        ['ORDER BY quantity', 'Compare rows by their quantity.'],
        ['DESC', 'Short for "descending": largest first. Without it, you get smallest first, or A to Z for text.'],
        [', trade_id', 'A tie-breaker. When two trades have the same quantity, the lower trade_id comes first.'],
        ['LIMIT 5', 'Runs last, so it keeps the first five rows of the sorted list.'],
      ] },
    { type: 'visual', spec: { kind: 'sort', title: 'ORDER BY moves whole rows', table: 'deposits',
      rowsSql: 'SELECT deposit_id, method, amount FROM deposits WHERE deposit_id IN (1, 3, 5, 6, 9, 17, 18) ORDER BY deposit_id',
      by: [{ col: 'method' }, { col: 'amount', desc: true }], limit: 3 } },
    { type: 'text', md: `**Calculating a new column**

You can do arithmetic inside SELECT with [[+]], [[-]], [[*]] (times) and [[/]] (divided by). Give the answer a name with AS:

CODE
SELECT trade_id, quantity * price AS trade_value

**Removing repeats**

[[SELECT DISTINCT city]] shows each different value once.

**Searching inside text**

[[LIKE]] compares text with a pattern. The sign [[%]] stands for "anything, or nothing".

- [[name LIKE 'Kopi%']] starts with Kopi
- [[name LIKE '%Fund']] ends with Fund
- [[name LIKE '%an%']] contains "an" somewhere

**Tidying text**

[[lower(city)]] turns letters into small letters. [[trim(city)]] removes spaces at the start and end. Together, [[lower(trim(city))]] makes [["BANDUNG"]] and [["Bandung "]] the same.` },
    { type: 'whatif', title: 'you sort another way, or forget to sort?',
      ask: 'Choose "no sorting" first. Would you call those the top deposits? Then sort by amount and switch the direction.',
      template: 'SELECT deposit_id, user_id, amount\nFROM deposits\n{{sort}}\nLIMIT {{n}}',
      controls: [
        { name: 'sort', label: 'Order', type: 'choice', value: '', options: [{ label: 'no sorting', value: '' }, { label: 'largest first', value: 'ORDER BY amount DESC' }, { label: 'smallest first', value: 'ORDER BY amount' }] },
        { name: 'n', label: 'Rows to keep', type: 'range', min: 5, max: 50, step: 5, value: 10 },
      ] },
    { type: 'work', md: `"Top 10" lists end up in board slides. A list made without ORDER BY looks just like a real one, because nothing on the page says "these ten are random". Always check: is there an ORDER BY above the LIMIT?` },
    { type: 'bigquery', md: `ORDER BY, DISTINCT, LIKE, lower and trim work the same way in BigQuery.

- DuckDB, the database inside this app, also has [[ILIKE]], which ignores capitals. BigQuery does not. Write [[lower(name) LIKE '%fund%']] and it works in both.
- In BigQuery, ORDER BY on a very large result is slow. Add a LIMIT when you only need the top rows.` },
  ],

  practice: [
    { id: 's3-e1', skill: 'sort', level: 'guided', title: 'A to Z',
      prompt: `Show [[ticker]] and [[name]] from [[instruments]], sorted by [[name]] from A to Z.

(A **ticker** is the short code of a stock, such as BMBU.)`,
      starter: 'SELECT ticker, name\nFROM instruments\n____ ____ name',
      solution: 'SELECT ticker, name\nFROM instruments\nORDER BY name',
      ordered: true,
      hints: ['Two words tell SQL to sort.', 'A to Z is the normal direction, so you do not need DESC.', 'CODE\nORDER BY …'],
      why: 'Text sorts A to Z unless you add DESC.',
      wrong: [{ code: 'SELECT ticker, name FROM instruments', note: 'not sorted' }, { code: 'SELECT ticker, name FROM instruments ORDER BY name DESC', note: 'Z to A' }],
      similar: { prompt: 'Show [[name]] and [[send_date]] from [[push_campaigns]], **newest first**.', starter: '', ordered: true, solution: 'SELECT name, send_date FROM push_campaigns ORDER BY send_date DESC', why: 'For dates, DESC means newest first.', wrong: [{ code: 'SELECT name, send_date FROM push_campaigns ORDER BY send_date', note: 'oldest first' }] } },

    { id: 's3-e2', skill: 'sort', level: 'guided', title: 'Every different city',
      prompt: `How did users write their city? Show every **different** value of [[city]] in [[users]], once each.

Then look closely at the list.`,
      starter: 'SELECT ____ city\nFROM users\nORDER BY city',
      solution: 'SELECT DISTINCT city\nFROM users\nORDER BY city',
      hints: ['You want each value once, not once per user.', 'One extra word goes straight after SELECT.', 'CODE\nSELECT DISTINCT …'],
      why: 'There are 39 different values, but far fewer real cities. [[Bandung]], [[bandung]] and [[BANDUNG]] count as three. You will fix that in exercise 5.',
      wrong: [{ code: 'SELECT city FROM users', note: 'one row per user' }],
      similar: { prompt: 'Show every different pair of [[method]] and [[currency]] in [[deposits]]. DISTINCT looks at the two columns together.', starter: '', solution: 'SELECT DISTINCT method, currency FROM deposits', why: 'With two columns, DISTINCT keeps each different combination.', wrong: [{ code: 'SELECT method, currency FROM deposits', note: 'one row per deposit' }] } },

    { id: 's3-e3', skill: 'sort', level: 'supported', title: 'How much was each trade worth?',
      prompt: `Look at trades in **instrument 2** (Kopi Senja).

Show [[trade_id]] and a new column called [[trade_value]]: the quantity times the price. Keep only the **5 largest** values, largest first.`,
      starter: '',
      solution: 'SELECT trade_id, quantity * price AS trade_value\nFROM trades\nWHERE instrument_id = 2\nORDER BY trade_value DESC\nLIMIT 5',
      ordered: true, checkNames: true,
      hints: ['Build it in order: filter, calculate, sort, then limit.', 'Multiply two columns with *, name the result with AS, and use that name in ORDER BY.', 'CODE\nSELECT trade_id, … * … AS trade_value\nFROM trades\nWHERE instrument_id = 2\nORDER BY … DESC\nLIMIT …'],
      why: 'You can sort by a column you have just calculated, using its new name.',
      wrong: [{ code: 'SELECT trade_id, quantity * price AS trade_value FROM trades WHERE instrument_id = 2 ORDER BY trade_value LIMIT 5', note: 'smallest first' }, { code: 'SELECT trade_id, quantity * price AS trade_value FROM trades WHERE instrument_id = 2 ORDER BY quantity DESC LIMIT 5', note: 'sorted by quantity, not value' }],
      similar: { prompt: 'Do the same for **instrument 8** (Mentari Bank): [[trade_id]] and [[trade_value]], the 5 largest first.', starter: '', ordered: true, checkNames: true, solution: 'SELECT trade_id, quantity * price AS trade_value FROM trades WHERE instrument_id = 8 ORDER BY trade_value DESC LIMIT 5', why: 'Same recipe: filter, calculate, sort, limit.', wrong: [{ code: 'SELECT trade_id, quantity * price AS trade_value FROM trades WHERE instrument_id = 8 LIMIT 5', note: 'not sorted' }] } },

    { id: 's3-e4', skill: 'sort', level: 'fix', title: 'The top 10 that is not a top 10',
      says: { from: 'Bayu', text: 'The same amount, ten times. I do not believe in that kind of customer.' },
      prompt: `This is the query Bayu's colleague used for "the ten biggest deposits". It runs, but the list is wrong.

Fix it: the **10 largest completed rupiah deposits**, largest first. If amounts are equal, the lower [[deposit_id]] comes first.`,
      starter: "SELECT deposit_id, user_id, amount\nFROM deposits\nWHERE status = 'completed'\n  AND currency = 'IDR'\nLIMIT 10",
      solution: "SELECT deposit_id, user_id, amount\nFROM deposits\nWHERE status = 'completed'\n  AND currency = 'IDR'\nORDER BY amount DESC, deposit_id\nLIMIT 10",
      ordered: true,
      hints: ['Read the query aloud. Which line says "biggest"?', 'Sort before LIMIT. You need the amount from large to small, then a tie-breaker.', 'CODE\nORDER BY amount …, deposit_id\nLIMIT 10'],
      why: 'All ten are exactly 999,999,999. Real customers do not deposit that amount ten times. Next, find out who these users are.',
      wrong: [{ code: "SELECT deposit_id, user_id, amount FROM deposits WHERE status = 'completed' AND currency = 'IDR' ORDER BY amount, deposit_id LIMIT 10", note: 'smallest first' }, { code: "SELECT deposit_id, user_id, amount FROM deposits WHERE status = 'completed' AND currency = 'IDR' ORDER BY deposit_id LIMIT 10", note: 'sorted by the wrong column' }],
      similar: { prompt: 'This should show the **5 largest trades by quantity**, largest first, with the lower [[trade_id]] first when quantities are equal. Fix it.', starter: 'SELECT trade_id, user_id, quantity\nFROM trades\nORDER BY quantity, trade_id\nLIMIT 5', ordered: true, solution: 'SELECT trade_id, user_id, quantity FROM trades ORDER BY quantity DESC, trade_id LIMIT 5', why: 'Without DESC you get the smallest. DESC belongs to one column only, so trade_id still goes up.', wrong: [{ code: 'SELECT trade_id, user_id, quantity FROM trades ORDER BY quantity DESC, trade_id DESC LIMIT 5', note: 'tie-breaker in the wrong direction' }] } },

    { id: 's3-e5', skill: 'sort', level: 'supported', title: 'One city, many spellings',
      prompt: `Show [[user_id]] and [[city]] for **every** user in Bandung, whatever the capitals or extra spaces.`,
      starter: '',
      solution: "SELECT user_id, city\nFROM users\nWHERE lower(trim(city)) = 'bandung'",
      hints: ['Tidy the text first, then compare.', 'Use lower and trim together on the left of the equals sign. What must the right side look like then?', "CODE\nWHERE lower(trim(city)) = '…'"],
      why: 'You find 394 users. The plain filter [[city = \'Bandung\']] finds only 368, and nothing warns you about the other 26.',
      wrong: [{ code: "SELECT user_id, city FROM users WHERE city = 'Bandung'", note: 'other spellings are lost' }, { code: "SELECT user_id, city FROM users WHERE lower(city) = 'bandung'", note: 'spaces are still there' }],
      similar: { prompt: 'Show [[user_id]] and [[city]] for every user in **Medan**, whatever the capitals or extra spaces.', starter: '', solution: "SELECT user_id, city FROM users WHERE lower(trim(city)) = 'medan'", why: 'After lower, compare with small letters.', wrong: [{ code: "SELECT user_id, city FROM users WHERE city = 'Medan'", note: 'other spellings are lost' }] } },

    { id: 's3-e6', skill: 'sort', level: 'independent', title: 'Who made those huge deposits?',
      prompt: `Users 14, 111 and 208 appear in Bayu's top 10. Their email addresses all end with [[@kancil.test]].

Show [[user_id]], [[email]] and [[is_test]] for **every** user with that ending.`,
      starter: '',
      solution: "SELECT user_id, email, is_test\nFROM users\nWHERE email LIKE '%@kancil.test'",
      hints: ['You are matching part of a text, not all of it.', 'Use LIKE. Where does the % go if the ending is fixed and the start can be anything?', "CODE\nWHERE email LIKE '%…'"],
      why: 'There are 31 test accounts, made by our own team. Look at [[is_test]]: only 15 of them are marked. Filtering on that column alone would miss 16. Remember this for every total you make.',
      wrong: [{ code: 'SELECT user_id, email, is_test FROM users WHERE is_test', note: 'the flag misses some' }, { code: "SELECT user_id, email, is_test FROM users WHERE email LIKE '@kancil.test'", note: 'no % sign', }],
      similar: { prompt: 'Show [[ticker]], [[name]] and [[market]] for instruments whose name **contains** the word [[Fund]].', starter: '', solution: "SELECT ticker, name, market FROM instruments WHERE name LIKE '%Fund%'", why: 'A % on both sides means "anywhere in the text".', wrong: [{ code: "SELECT ticker, name, market FROM instruments WHERE name LIKE 'Fund%'", note: 'only names that start with Fund' }] } },
  ],

  apply: {
    exercise: { id: 's3-a1', skill: 'sort', level: 'independent', title: 'The real top 10',
      says: { from: 'Bayu', text: 'Rp20,000,000. That I can believe. Thank you for checking who was on the list first.' },
      prompt: `Give Bayu the ten biggest deposits from **real** customers. Every test deposit is exactly 999,999,999, so leave that amount out.

Show [[deposit_id]], [[user_id]] and [[amount]] for the **10 largest completed rupiah deposits**, largest first. If amounts are equal, the lower [[deposit_id]] comes first.`,
      starter: '',
      solution: "SELECT deposit_id, user_id, amount\nFROM deposits\nWHERE status = 'completed'\n  AND currency = 'IDR'\n  AND amount <> 999999999\nORDER BY amount DESC, deposit_id\nLIMIT 10",
      ordered: true,
      hints: ['Start from the query you fixed in exercise 4.', 'Add one more test to WHERE. The sign for "not equal" is <>.', 'CODE\n  AND amount <> …\nORDER BY … DESC, …\nLIMIT 10'],
      why: 'The largest real deposit is Rp20,000,000. That is a very different story from Rp999,999,999.',
      wrong: [{ code: "SELECT deposit_id, user_id, amount FROM deposits WHERE status = 'completed' AND currency = 'IDR' ORDER BY amount DESC, deposit_id LIMIT 10", note: 'test deposits still there' }, { code: "SELECT deposit_id, user_id, amount FROM deposits WHERE amount <> 999999999 ORDER BY amount DESC, deposit_id LIMIT 10", note: 'failed and pending deposits included' }],
      similar: { prompt: 'Show [[deposit_id]], [[user_id]] and [[amount]] for the **5 largest completed USD deposits**, largest first, with the lower [[deposit_id]] first when amounts are equal.', starter: '', ordered: true, solution: "SELECT deposit_id, user_id, amount FROM deposits WHERE status = 'completed' AND currency = 'USD' ORDER BY amount DESC, deposit_id LIMIT 5", why: 'Never mix currencies in one top list: 600 USD is worth far more than 600 rupiah.', wrong: [{ code: "SELECT deposit_id, user_id, amount FROM deposits WHERE status = 'completed' AND currency = 'USD' LIMIT 5", note: 'not sorted' }] } },
    explain: {
      prompt: `Bayu asks: "Why did the first list miss the biggest deposits?" Answer in 2 or 3 sentences. Use the words ORDER BY and LIMIT.`,
      model: `The first query had LIMIT 10 but no ORDER BY. A table has no order of its own, so LIMIT simply kept ten rows that came first, not the ten largest. With ORDER BY amount DESC before LIMIT, the rows are sorted first, and the top ten really are the top ten.` },
  },

  recall: [
    { id: 's3-r1', skill: 'sort', q: 'You want the 10 largest deposits. What must the query have?', options: ['[[LIMIT 10]] only', '[[ORDER BY amount DESC]] and then [[LIMIT 10]]', '[[LIMIT 10]] and then [[ORDER BY amount DESC]]'], answer: 1, why: 'Sort first, then keep ten. SQL also expects them in that order.' },
    { id: 's3-r2', skill: 'sort', q: 'What does DESC do?', options: ['Sorts from large to small', 'Sorts from small to large', 'Describes the table'], answer: 0, why: 'DESC is short for descending. For dates it means newest first.' },
    { id: 's3-r3', skill: 'sort', q: 'Which pattern finds names that END with "Fund"?', options: ["[['Fund%']]", "[['%Fund']]", "[['Fund']]"], answer: 1, why: 'The % stands for anything, so it goes where the text can vary: at the start.' },
    { id: 's3-r4', skill: 'sort', q: 'Which filter also finds "MEDAN" and "medan "?', options: ["[[city = 'Medan']]", "[[lower(trim(city)) = 'medan']]", "[[trim(city) = 'Medan']]"], answer: 1, why: 'lower handles capitals and trim handles spaces. You need both.' },
    { id: 's3-r5', skill: 'sort', q: 'Why add a second column to ORDER BY?', options: ['To decide the order when the first column has equal values', 'To make the query faster', 'SQL needs at least two'], answer: 0, why: 'Without a tie-breaker, equal rows can swap places each time you run the query.' },
    { id: 's3-r6', skill: 'sort', q: 'What does [[SELECT DISTINCT city]] return?', options: ['The number of cities', 'Each different city once', 'One row per user'], answer: 1, why: 'It lists different values. It does not tidy them: Bandung and bandung are still two.' },
  ],

  facts: [
    { sql: 'SELECT count(DISTINCT city) FROM users', is: 39 },
    { sql: "SELECT count(*) FROM users WHERE lower(trim(city)) = 'bandung'", is: 394 },
    { sql: "SELECT count(*) FROM users WHERE city = 'Bandung'", is: 368 },
    { sql: "SELECT count(*) FROM users WHERE email LIKE '%@kancil.test'", is: 31 },
    { sql: 'SELECT count(*) FROM users WHERE is_test', is: 15 },
    { sql: "SELECT count(*) FROM users WHERE is_test AND email NOT LIKE '%@kancil.test'", is: 0 },
    { sql: "SELECT min(amount) FROM (SELECT amount FROM deposits WHERE status = 'completed' AND currency = 'IDR' ORDER BY amount DESC LIMIT 10)", is: 999999999 },
    { sql: "SELECT max(amount) FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999", is: 20000000 },
    { sql: "SELECT count(*) FROM deposits d JOIN users u ON u.user_id = d.user_id WHERE (d.amount = 999999999) <> (u.email LIKE '%@kancil.test')", is: 0 },
  ],

  cheats: [
    { title: 'Top 10', code: 'SELECT deposit_id, amount\nFROM deposits\nORDER BY amount DESC, deposit_id\nLIMIT 10', note: 'No ORDER BY, no top 10. The second column breaks ties.' },
    { title: 'Calculate a column', code: 'SELECT trade_id, quantity * price AS trade_value\nFROM trades', note: 'Name it with AS, then you can sort by that name.' },
    { title: 'Different values', code: 'SELECT DISTINCT city\nFROM users', note: 'Each value once.' },
    { title: 'Search and tidy text', code: "WHERE name LIKE '%Fund%'\nWHERE lower(trim(city)) = 'medan'", note: '% means anything. lower and trim fix capitals and spaces.' },
  ],
});
