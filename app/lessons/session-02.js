// Session 2. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Formatting inside text: **bold**, [[code]], a blank line starts a new paragraph, "- " starts a list item.
lesson({
  id: 2,
  title: 'Keeping only the rows you need',
  case: 'The list nobody trusts',
  goal: 'filter a table with one or several conditions, and check that the filter did what you meant.',

  story: {
    from: 'Bayu', role: 'Compliance',
    text: 'I review large deposits every week. The list I was given mixes failed payments with real ones, so I cannot trust it. Can you build me a list with only the deposits I need to check?',
    thanks: 'Clear. I have thrown the old list away. Next time a list looks wrong, I will ask to see the brackets.',
  },

  learn: [
    { type: 'text', md: `Yesterday you chose **columns**. Today you choose **rows**.

[[WHERE]] holds a **condition**: a test that is either true or false for each row. The database checks every row and keeps only the ones where the answer is true.` },
    { type: 'example', title: 'Large deposits that really arrived', lang: 'sql',
      code: `SELECT deposit_id, user_id, amount, status
FROM deposits
WHERE amount >= 1000000
  AND status = 'completed'`,
      steps: [
        ['WHERE', 'Starts the filter. It comes after FROM and before LIMIT.'],
        ['amount >= 1000000', '1,000,000 or more. Write numbers without commas or dots.'],
        ['AND', 'Both tests must be true.'],
        ["status = 'completed'", 'Text goes inside single quotes, and capitals must match exactly.'],
      ] },
    { type: 'visual', spec: { kind: 'filter', title: 'WHERE checks one row at a time', table: 'deposits',
      rowsSql: 'SELECT deposit_id, amount, status FROM deposits WHERE deposit_id IN (1, 3, 4, 6, 9, 10)',
      conditions: [{ label: 'amount >= 1000000', sql: 'amount >= 1000000' }, { label: "status = 'completed'", sql: "status = 'completed'" }],
      keepSql: "amount >= 1000000 AND status = 'completed'", keepLabel: 'both true?' } },
    { type: 'text', md: `**The tests you will use most**

- [[=]] equal, [[<>]] not equal
- [[>]] more than, [[>=]] this number or more, and the same with [[<]] and [[<=]]
- [[city IN ('Medan', 'Bandung')]] matches any value in the list
- [[amount BETWEEN 100000 AND 500000]] includes both ends

**Joining tests together**

- [[AND]]: every test must be true, so you usually get fewer rows.
- [[OR]]: one true test is enough, so you usually get more rows.` },
    { type: 'whatif', title: 'you move the limit or change the status?',
      ask: 'Move the slider and watch the number of rows. Then switch AND to OR. Can you explain the jump?',
      template: "SELECT deposit_id, user_id, amount, status\nFROM deposits\nWHERE amount >= {{min}}\n  {{join}} status = '{{status}}'",
      controls: [
        { name: 'min', label: 'Smallest amount', type: 'range', min: 0, max: 20000000, step: 500000, value: 1000000, unit: 'idr' },
        { name: 'join', label: 'Join the tests with', type: 'choice', value: 'AND', options: [{ label: 'AND', value: 'AND' }, { label: 'OR', value: 'OR' }] },
        { name: 'status', label: 'Status', type: 'choice', value: 'completed', options: [{ label: 'completed', value: 'completed' }, { label: 'failed', value: 'failed' }, { label: 'pending', value: 'pending' }] },
      ] },
    { type: 'text', md: `**When you mix AND and OR, use brackets**

SQL works out AND before OR, like multiplying before adding. So this:

CODE
WHERE status = 'failed' OR status = 'pending' AND method = 'e_wallet'

means "every failed deposit, plus pending e-wallet deposits". Brackets say what you really mean:

CODE
WHERE (status = 'failed' OR status = 'pending') AND method = 'e_wallet'` },
    { type: 'work', md: `A filter that is slightly wrong gives a number that looks fine. After every filter, do two quick checks: read a few rows, and ask whether the row count went up or down as you expected.` },
    { type: 'bigquery', md: `Everything in this lesson works the same way in BigQuery, with one difference:

- BigQuery accepts text in single **or** double quotes. Here, double quotes mean "column name", so [[status = "completed"]] gives an error. Use single quotes and your query works in both places.` },
  ],

  practice: [
    { id: 's2-e1', skill: 'where', level: 'guided', title: 'One condition on text',
      prompt: `Bayu starts with a warm-up. Show [[user_id]], [[city]] and [[device]] for users on an iPhone, which is stored as [[ios]].`,
      starter: "SELECT user_id, city, device\nFROM users\nWHERE device = ____",
      solution: "SELECT user_id, city, device\nFROM users\nWHERE device = 'ios'",
      hints: ['The value you compare with is text, not a number.', 'Text needs single quotes around it, and must match the stored value exactly.', "CODE\nWHERE device = '…'"],
      why: 'You went from 3,000 users to 875. Fewer rows, same columns: that is what a filter does.',
      wrong: [{ code: 'SELECT user_id, city, device FROM users', note: 'no filter' }, { code: "SELECT user_id, city, device FROM users WHERE device = 'iOS'", note: 'capitals do not match' }],
      similar: { prompt: 'From [[instruments]], show [[ticker]], [[name]] and [[market]] for instruments in the US market, stored as [[US]].', starter: '', solution: "SELECT ticker, name, market FROM instruments WHERE market = 'US'", why: 'Same shape: column, equals sign, text in single quotes.', wrong: [{ code: "SELECT ticker, name, market FROM instruments WHERE market = 'us'", note: 'capitals do not match' }] } },

    { id: 's2-e2', skill: 'where', level: 'guided', title: 'This much or more',
      prompt: `Compliance checks deposits of **5,000,000 or more**.

Show [[deposit_id]], [[user_id]] and [[amount]] for these deposits, whatever their status.`,
      starter: 'SELECT deposit_id, user_id, amount\nFROM deposits\nWHERE amount ____ ____',
      solution: 'SELECT deposit_id, user_id, amount\nFROM deposits\nWHERE amount >= 5000000',
      hints: ['"Or more" means that exactly 5,000,000 counts too.', 'You need the sign for "more than or equal to". Write the number without commas.', 'CODE\nWHERE amount >= …'],
      why: 'Just one deposit is exactly 5,000,000, and [[>]] would lose it. In a compliance check, one missing row matters.',
      wrong: [{ code: 'SELECT deposit_id, user_id, amount FROM deposits WHERE amount > 5000000', note: 'leaves out exactly 5,000,000' }, { code: 'SELECT deposit_id, user_id, amount FROM deposits WHERE amount <= 5000000', note: 'wrong direction' }],
      similar: { prompt: 'From [[trades]], show [[trade_id]], [[user_id]] and [[quantity]] for trades with a quantity of **1,000 or more**.', starter: '', solution: 'SELECT trade_id, user_id, quantity FROM trades WHERE quantity >= 1000', why: '"Or more" always means >=.', wrong: [{ code: 'SELECT trade_id, user_id, quantity FROM trades WHERE quantity > 1000', note: 'leaves out exactly 1,000' }] } },

    { id: 's2-e3', skill: 'where', level: 'supported', title: 'Any value in a list',
      prompt: `Bayu's team covers three cities.

Show [[user_id]] and [[city]] for users in **Surabaya, Bandung or Medan**.`,
      starter: '',
      solution: "SELECT user_id, city\nFROM users\nWHERE city IN ('Surabaya', 'Bandung', 'Medan')",
      hints: ['There is a short way to say "matches any of these".', 'Use IN with brackets. Each city needs its own quotes, with commas between them.', "CODE\nWHERE city IN ('Surabaya', '…', '…')"],
      why: 'Three tests joined with OR give the same result. A few users typed their city in a different way, such as [[bandung]], and this filter misses them. You will learn to catch those in session 3.',
      wrong: [{ code: "SELECT user_id, city FROM users WHERE city = 'Surabaya' AND city = 'Bandung' AND city = 'Medan'", note: 'no user is in three cities at once' }, { code: "SELECT user_id, city FROM users WHERE city IN ('Surabaya', 'Bandung')", note: 'one city missing' }],
      similar: { prompt: 'Show [[user_id]] and [[signup_channel]] for users who came from [[referral]] or [[partner]].', starter: '', solution: "SELECT user_id, signup_channel FROM users WHERE signup_channel IN ('referral', 'partner')", why: 'A list in brackets, each value in quotes.', wrong: [{ code: "SELECT user_id, signup_channel FROM users WHERE signup_channel = 'referral'", note: 'one channel missing' }] } },

    { id: 's2-e4', skill: 'where', level: 'supported', title: 'A range and a status',
      prompt: `Show [[deposit_id]], [[amount]] and [[status]] for **completed** deposits from **1,000,000 to 2,000,000**, including both ends.`,
      starter: '',
      solution: "SELECT deposit_id, amount, status\nFROM deposits\nWHERE amount BETWEEN 1000000 AND 2000000\n  AND status = 'completed'",
      hints: ['There are two separate tests here. Both must be true.', 'Use BETWEEN for the range, then AND for the status.', "CODE\nWHERE amount BETWEEN … AND …\n  AND status = '…'"],
      why: 'The first AND belongs to BETWEEN. The second one joins your two tests. You could also write [[amount >= 1000000 AND amount <= 2000000]].',
      wrong: [{ code: 'SELECT deposit_id, amount, status FROM deposits WHERE amount BETWEEN 1000000 AND 2000000', note: 'status forgotten' }, { code: "SELECT deposit_id, amount, status FROM deposits WHERE amount > 1000000 AND amount < 2000000 AND status = 'completed'", note: 'both ends left out' }],
      similar: { prompt: 'Show [[deposit_id]], [[amount]] and [[status]] for **failed** deposits from **100,000 to 500,000**, including both ends.', starter: '', solution: "SELECT deposit_id, amount, status FROM deposits WHERE amount BETWEEN 100000 AND 500000 AND status = 'failed'", why: 'BETWEEN includes both ends.', wrong: [{ code: "SELECT deposit_id, amount, status FROM deposits WHERE amount BETWEEN 100000 AND 500000 OR status = 'failed'", note: 'OR instead of AND' }] } },

    { id: 's2-e5', skill: 'where', level: 'fix', title: 'The list that Bayu does not trust',
      says: { from: 'Bayu', text: 'From 246 rows to 128. So almost half of my reading was for nothing.' },
      prompt: `This should list **e-wallet** deposits that **failed or are still pending**. It runs, but Bayu spotted bank transfers in it.

Run it, find the wrong rows, then fix the filter.`,
      starter: "SELECT deposit_id, method, status\nFROM deposits\nWHERE status = 'failed' OR status = 'pending' AND method = 'e_wallet'",
      solution: "SELECT deposit_id, method, status\nFROM deposits\nWHERE (status = 'failed' OR status = 'pending')\n  AND method = 'e_wallet'",
      hints: ['Look at the rows that are not e_wallet. What status do they all have?', 'AND is worked out before OR. Show SQL which two tests belong together.', "CODE\nWHERE (… OR …)\n  AND method = 'e_wallet'"],
      why: 'The list drops from 246 rows to 128. Without brackets, every failed deposit got in, whatever its method. [[status IN (\'failed\', \'pending\')]] also works and needs no brackets around OR.',
      wrong: [{ code: "SELECT deposit_id, method, status FROM deposits WHERE status = 'failed' OR (status = 'pending' AND method = 'e_wallet')", note: 'brackets in the wrong place' }, { code: "SELECT deposit_id, method, status FROM deposits WHERE status = 'failed' AND method = 'e_wallet'", note: 'pending is lost' }],
      similar: { prompt: 'This should list **iPhone** users who came from [[referral]] or [[partner]]. Fix it.', starter: "SELECT user_id, device, signup_channel\nFROM users\nWHERE signup_channel = 'referral' OR signup_channel = 'partner' AND device = 'ios'", solution: "SELECT user_id, device, signup_channel FROM users WHERE (signup_channel = 'referral' OR signup_channel = 'partner') AND device = 'ios'", why: 'Whenever AND and OR meet, add brackets.', wrong: [{ code: "SELECT user_id, device, signup_channel FROM users WHERE signup_channel = 'referral' AND device = 'ios'", note: 'partner is lost' }] } },

    { id: 's2-e6', skill: 'where', level: 'independent', title: 'Everything except one reason',
      prompt: `KYC means "know your customer": the identity check every user must pass. Blurry photos are handled by another team.

From [[kyc]], show [[kyc_id]], [[user_id]] and [[reject_reason]] for submissions that were **rejected** for any reason **except** [[blurry_photo]].`,
      starter: '',
      solution: "SELECT kyc_id, user_id, reject_reason\nFROM kyc\nWHERE status = 'rejected'\n  AND reject_reason <> 'blurry_photo'",
      hints: ['There are two tests: one about the status, one about the reason.', 'The sign for "not equal" is <>.', "CODE\nWHERE status = '…'\n  AND reject_reason <> '…'"],
      why: 'Listing the reasons you want with IN also works today. But if a new reason appears tomorrow, [[<>]] still catches it.',
      wrong: [{ code: "SELECT kyc_id, user_id, reject_reason FROM kyc WHERE status = 'rejected'", note: 'blurry photos still there' }, { code: "SELECT kyc_id, user_id, reject_reason FROM kyc WHERE status = 'rejected' OR reject_reason <> 'blurry_photo'", note: 'OR lets blurry photos in' }],
      similar: { prompt: 'From [[instruments]], show [[ticker]], [[market]] and [[sector]] for **US** instruments in any sector **except** [[technology]]. (Funds have no sector, so they will not appear. Session 4 explains why.)', starter: '', solution: "SELECT ticker, market, sector FROM instruments WHERE market = 'US' AND sector <> 'technology'", why: 'Two tests, both true.', wrong: [{ code: "SELECT ticker, market, sector FROM instruments WHERE sector <> 'technology'", note: 'market forgotten' }] } },
  ],

  apply: {
    exercise: { id: 's2-a1', skill: 'where', level: 'independent', title: 'The weekly review list',
      says: { from: 'Bayu', text: 'Good. Every row on this list has a reason to be there. I will start reading today.' },
      prompt: `Build the list Bayu asked for. Show [[deposit_id]], [[user_id]], [[amount]] and [[method]] for deposits that are:

- completed
- in rupiah ([[currency]] is [[IDR]])
- 10,000,000 or more
- made by [[bank_transfer]] or [[virtual_account]]`,
      starter: '',
      solution: "SELECT deposit_id, user_id, amount, method\nFROM deposits\nWHERE status = 'completed'\n  AND currency = 'IDR'\n  AND amount >= 10000000\n  AND method IN ('bank_transfer', 'virtual_account')",
      hints: ['Write one test per line, in the same order as the list.', 'Join them all with AND. For the two methods, IN is safer than OR.', "CODE\nWHERE status = '…'\n  AND currency = '…'\n  AND amount >= …\n  AND method IN ('…', '…')"],
      why: 'The list has 90 deposits. Several are exactly 999,999,999. Do those look like real customers to you?',
      wrong: [{ code: "SELECT deposit_id, user_id, amount, method FROM deposits WHERE currency = 'IDR' AND amount >= 10000000 AND method IN ('bank_transfer', 'virtual_account')", note: 'failed and pending still there' }, { code: "SELECT deposit_id, user_id, amount, method FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount >= 10000000 AND method = 'bank_transfer' OR method = 'virtual_account'", note: 'OR without brackets' }],
      similar: { prompt: 'Show [[trade_id]], [[user_id]], [[side]] and [[quantity]] for trades that are **sells**, with a quantity of **1,000 or more**, in instrument **2 or 28**.', starter: '', solution: "SELECT trade_id, user_id, side, quantity FROM trades WHERE side = 'sell' AND quantity >= 1000 AND instrument_id IN (2, 28)", why: 'One test per line keeps long filters readable.', wrong: [{ code: "SELECT trade_id, user_id, side, quantity FROM trades WHERE side = 'sell' AND quantity >= 1000 AND instrument_id = 2 OR instrument_id = 28", note: 'OR without brackets' }] } },
    explain: {
      prompt: `Bayu asks: "Why was the old list wrong, when the query ran without an error?" Answer in 2 or 3 sentences. Use the words AND, OR and brackets.`,
      model: `The query ran because it was valid SQL. It just asked a different question. SQL works out AND before OR, so the old filter meant "every failed deposit, plus pending e-wallet deposits". With brackets around the OR part, both statuses are grouped first, and then only e-wallet deposits are kept.` },
  },

  recall: [
    { id: 's2-r1', skill: 'where', q: 'Which filter finds deposits of 500,000 or more?', options: ['[[amount > 500000]]', '[[amount >= 500000]]', '[[amount >= 500,000]]'], answer: 1, why: '"Or more" includes the number itself, and numbers in SQL have no commas.' },
    { id: 's2-r2', skill: 'where', q: 'Which one works both here and in BigQuery?', options: ["[[city = 'Medan']]", '[[city = "Medan"]]', '[[city = Medan]]'], answer: 0, why: 'Single quotes always mean text. Here, double quotes mean a column name.' },
    { id: 's2-r3', skill: 'where', q: 'You add a second test with AND. What happens to the number of rows?', options: ['It stays the same or goes down', 'It stays the same or goes up', 'It always doubles'], answer: 0, why: 'AND asks for more, so fewer rows can pass. OR does the opposite.' },
    { id: 's2-r4', skill: 'where', q: 'What does [[A OR B AND C]] mean without brackets?', options: ['(A or B), and also C', 'A, or (both B and C)', 'SQL gives an error'], answer: 1, why: 'AND is worked out first. Add brackets whenever you mix the two.' },
    { id: 's2-r5', skill: 'where', q: 'Does [[amount BETWEEN 10 AND 20]] include 20?', options: ['Yes', 'No'], answer: 0, why: 'BETWEEN includes both ends.' },
    { id: 's2-r6', skill: 'where', q: "Why does [[city = 'Medan' AND city = 'Bandung']] return no rows?", options: ['One user cannot have two cities in one row', 'Those cities are not in the data', 'IN is missing its brackets'], answer: 0, why: 'WHERE checks one row at a time. You want OR, or [[IN]].' },
  ],

  facts: [
    { sql: "SELECT count(*) FROM users WHERE device = 'ios'", is: 875 },
    { sql: 'SELECT count(*) FROM deposits WHERE amount = 5000000', is: 1 },
    { sql: "SELECT count(*) FROM deposits WHERE status = 'failed' OR status = 'pending' AND method = 'e_wallet'", is: 246 },
    { sql: "SELECT count(*) FROM deposits WHERE status IN ('failed', 'pending') AND method = 'e_wallet'", is: 128 },
    { sql: "SELECT count(*) FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount >= 10000000 AND method IN ('bank_transfer', 'virtual_account')", is: 90 },
    { sql: "SELECT count(*) > 0 FROM users WHERE city = 'bandung'", is: true },
  ],

  cheats: [
    { title: 'Filter rows', code: "SELECT deposit_id, amount\nFROM deposits\nWHERE status = 'completed'\n  AND amount >= 1000000", note: 'Text in single quotes. Numbers without commas.' },
    { title: 'Match a list or a range', code: "WHERE city IN ('Medan', 'Bandung')\nWHERE amount BETWEEN 100000 AND 500000", note: 'BETWEEN includes both ends.' },
    { title: 'Mixing AND and OR', code: "WHERE (status = 'failed' OR status = 'pending')\n  AND method = 'e_wallet'", note: 'AND is worked out before OR, so always add brackets.' },
  ],
});
