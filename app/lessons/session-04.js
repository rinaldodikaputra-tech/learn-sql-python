// Session 4. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Formatting inside text: **bold**, [[code]], a blank line starts a new paragraph, "- " starts a list item.
lesson({
  id: 4,
  title: 'Empty values',
  case: '187 missing users',
  goal: 'find empty values, and stop them from silently disappearing from your results.',

  story: {
    from: 'Maya', role: 'Growth',
    text: 'I pay for social media ads. 773 users came from them and 2,040 did not. That makes 2,813, but we have 3,000 users. Where are the other 187?',
    thanks: 'So they were there all the time, and nobody had labelled them. I will show "unknown" as its own line from now on.',
  },

  learn: [
    { type: 'text', md: `An empty cell in a table is called **NULL**. It means "**we do not know**". It is not zero, and it is not an empty text.

In [[users]], the [[signup_channel]] is NULL when we could not tell how the user found us.` },
    { type: 'text', md: `**Why NULLs disappear**

Think of a sealed envelope. Is the paper inside blue? You cannot say yes, and you cannot say no. The answer is **unknown**.

SQL thinks the same way. Any comparison with NULL gives "unknown", and WHERE keeps only rows that answer **true**. So rows with NULL drop out, without any warning.` },
    { type: 'visual', spec: { kind: 'filter', title: 'A NULL answers neither true nor false', table: 'users',
      rowsSql: 'SELECT user_id, signup_channel FROM users WHERE user_id IN (1, 2, 4, 5) OR user_id IN (SELECT min(user_id) FROM users WHERE signup_channel IS NULL) ORDER BY user_id',
      conditions: [{ label: "signup_channel <> 'paid_social'", sql: "signup_channel <> 'paid_social'" }], keepSql: "signup_channel <> 'paid_social'", keepLabel: 'keep?' } },
    { type: 'text', md: `**Three tools**

- [[method IS NULL]] is true when the value is empty.
- [[method IS NOT NULL]] is true when there is a value.
- [[COALESCE(method, 'unknown')]] returns the first value that is not empty. Say it "koh-a-less".` },
    { type: 'example', title: 'Show empty methods as "unknown"', lang: 'sql',
      code: `SELECT deposit_id, amount,
  COALESCE(method, 'unknown') AS method
FROM deposits
WHERE status = 'completed'
LIMIT 50`,
      steps: [
        ['COALESCE(method, …)', 'Look at method first. If it has a value, use it.'],
        ["'unknown'", 'Used only when method is NULL.'],
        ['AS method', 'Gives the new column a tidy name.'],
      ] },
    { type: 'text', md: `**NULLs in calculations**

A calculation with an unknown number is unknown too: [[500 + NULL]] is NULL, not 500. If an empty fee really means "no fee", say so: [[COALESCE(fee_idr, 0)]].

Be careful with that "if". Zero means "we know it was nothing". NULL means "we do not know". Ask before you turn one into the other.` },
    { type: 'whatif', title: 'you change the test on method?',
      ask: 'Try all five. Which two add up to every deposit? What does "= NULL" find?',
      template: 'SELECT deposit_id, method, amount\nFROM deposits\nWHERE method {{test}}',
      controls: [{ name: 'test', label: 'Test', type: 'choice', value: "= 'e_wallet'", options: [{ label: "= 'e_wallet'", value: "= 'e_wallet'" }, { label: "<> 'e_wallet'", value: "<> 'e_wallet'" }, { label: 'IS NULL', value: 'IS NULL' }, { label: 'IS NOT NULL', value: 'IS NOT NULL' }, { label: '= NULL', value: '= NULL' }] }] },
    { type: 'work', md: `"Everyone except X" is a common request, and it is where NULLs bite. The people you know least about are the ones you lose. When you use [[<>]], ask: could this column be empty? If yes, add [[OR column IS NULL]], or tell your reader how many are unknown.` },
    { type: 'bigquery', md: `NULLs, IS NULL and COALESCE work the same way in BigQuery. Two differences:

- **Sorting.** From small to large, BigQuery puts NULLs **first**. Here they come last. You can write [[NULLS FIRST]] or [[NULLS LAST]] after the column in both.
- You may also see [[IFNULL(method, 'unknown')]]. It does the same as COALESCE with two values.` },
  ],

  practice: [
    { id: 's4-e1', skill: 'nulls', level: 'guided', title: 'Find the empty ones',
      prompt: 'Show [[deposit_id]] and [[amount]] for deposits where the [[method]] is empty.',
      starter: 'SELECT deposit_id, amount\nFROM deposits\nWHERE method ____ ____',
      solution: 'SELECT deposit_id, amount\nFROM deposits\nWHERE method IS NULL',
      hints: ['An equals sign does not work with NULL.', 'Use the two words that mean "is empty".', 'CODE\nWHERE method IS …'],
      why: '62 deposits have no method. Now you know they exist, you can decide what to do with them.',
      wrong: [{ code: 'SELECT deposit_id, amount FROM deposits WHERE method = NULL', note: 'never true' }, { code: "SELECT deposit_id, amount FROM deposits WHERE method = ''", note: 'empty text is not NULL' }],
      similar: { prompt: 'Show [[trade_id]] and [[quantity]] for trades where the fee ([[fee_idr]]) is empty.', starter: '', solution: 'SELECT trade_id, quantity FROM trades WHERE fee_idr IS NULL', why: 'IS NULL works for numbers as well as text.', wrong: [{ code: 'SELECT trade_id, quantity FROM trades WHERE fee_idr = 0', note: 'zero is not NULL' }] } },

    { id: 's4-e2', skill: 'nulls', level: 'guided', title: 'Find the filled ones',
      prompt: `In [[push_sends]], the column [[opened_at]] is empty when the user never opened the notification.

Show [[send_id]], [[user_id]] and [[opened_at]] for notifications that **were opened**.`,
      starter: 'SELECT send_id, user_id, opened_at\nFROM push_sends\nWHERE opened_at ____',
      solution: 'SELECT send_id, user_id, opened_at\nFROM push_sends\nWHERE opened_at IS NOT NULL',
      hints: ['"Opened" means that there is a time in opened_at.', 'It is the opposite of IS NULL.', 'CODE\nWHERE opened_at IS … NULL'],
      why: 'An empty value can carry meaning. Here it means "it did not happen". 927 notifications were opened.',
      wrong: [{ code: 'SELECT send_id, user_id, opened_at FROM push_sends', note: 'no filter' }, { code: 'SELECT send_id, user_id, opened_at FROM push_sends WHERE opened_at IS NULL', note: 'the opposite' }],
      similar: { prompt: 'Show [[kyc_id]] and [[reject_reason]] for identity checks that **have** a reject reason.', starter: '', solution: 'SELECT kyc_id, reject_reason FROM kyc WHERE reject_reason IS NOT NULL', why: 'IS NOT NULL keeps every row that has a value.', wrong: [{ code: 'SELECT kyc_id, reject_reason FROM kyc WHERE reject_reason <> NULL', note: 'never true' }] } },

    { id: 's4-e3', skill: 'nulls', level: 'supported', title: 'Give the empty ones a name',
      prompt: `Maya wants a list with no blanks. Show [[user_id]] and a column called [[channel]]: the [[signup_channel]], or the word [[unknown]] when it is empty.`,
      starter: '',
      solution: "SELECT user_id, COALESCE(signup_channel, 'unknown') AS channel\nFROM users",
      checkNames: true,
      hints: ['One function takes two values and returns the first one that is not empty.', 'Put the column first, then the replacement text in single quotes. Name the result with AS.', "CODE\nSELECT user_id, COALESCE(…, '…') AS channel"],
      why: 'All 3,000 users are still there, and the unknown ones now have a visible label.',
      wrong: [{ code: 'SELECT user_id, signup_channel AS channel FROM users', note: 'blanks are still there' }, { code: "SELECT user_id, COALESCE('unknown', signup_channel) AS channel FROM users", note: 'wrong way round' }],
      similar: { prompt: 'Funds have no sector. Show [[ticker]] and a column called [[sector]]: the sector, or the word [[fund]] when it is empty.', starter: '', checkNames: true, solution: "SELECT ticker, COALESCE(sector, 'fund') AS sector FROM instruments", why: 'The replacement is only used where the value is NULL.', wrong: [{ code: 'SELECT ticker, sector FROM instruments', note: 'blanks are still there' }] } },

    { id: 's4-e4', skill: 'nulls', level: 'supported', title: 'A total that must not vanish',
      prompt: `For trades in **instrument 2**, show [[trade_id]] and a column called [[total_idr]]: quantity times price, plus the fee.

Finance confirmed: an empty [[fee_idr]] means that no fee was charged, so count it as 0.`,
      starter: '',
      solution: 'SELECT trade_id, quantity * price + COALESCE(fee_idr, 0) AS total_idr\nFROM trades\nWHERE instrument_id = 2',
      checkNames: true,
      hints: ['What is 1,000,000 plus "unknown"?', 'Replace an empty fee with 0 before you add it.', 'CODE\nquantity * price + COALESCE(…, 0) AS total_idr'],
      why: 'Without COALESCE, 2 of the 287 totals would be empty. Small enough to miss, and big enough to make your numbers disagree with finance.',
      wrong: [{ code: 'SELECT trade_id, quantity * price + fee_idr AS total_idr FROM trades WHERE instrument_id = 2', note: 'empty totals' }, { code: 'SELECT trade_id, quantity * price + fee_idr AS total_idr FROM trades WHERE instrument_id = 2 AND fee_idr IS NOT NULL', note: 'rows dropped' }],
      similar: { prompt: 'Do the same for **instrument 15**: [[trade_id]] and [[total_idr]], counting an empty fee as 0.', starter: '', checkNames: true, solution: 'SELECT trade_id, quantity * price + COALESCE(fee_idr, 0) AS total_idr FROM trades WHERE instrument_id = 15', why: 'Replace first, then add.', wrong: [{ code: 'SELECT trade_id, quantity * price + fee_idr AS total_idr FROM trades WHERE instrument_id = 15', note: 'empty totals' }] } },

    { id: 's4-e5', skill: 'nulls', level: 'fix', title: 'The query that finds nothing',
      says: { from: 'Tito', text: 'It ran, it was empty, and it was wrong. Always ask an empty result if it is really true.' },
      prompt: `This should list **completed** deposits with **no method**. It runs without an error, but returns no rows at all.

A colleague says: "Great, so there are none." Fix the query and check.`,
      starter: "SELECT deposit_id, user_id, method\nFROM deposits\nWHERE status = 'completed'\n  AND method = NULL",
      solution: "SELECT deposit_id, user_id, method\nFROM deposits\nWHERE status = 'completed'\n  AND method IS NULL",
      hints: ['"No rows" can mean "none exist". It can also mean "the test can never be true".', 'What does any comparison with NULL give?', 'CODE\n  AND method IS …'],
      why: 'There are 56. An empty result is a claim, so check it like any other number.',
      wrong: [{ code: 'SELECT deposit_id, user_id, method FROM deposits WHERE method IS NULL', note: 'status forgotten' }, { code: "SELECT deposit_id, user_id, method FROM deposits WHERE status = 'completed' AND method = 'NULL'", note: "the word 'NULL' is just text" }],
      similar: { prompt: 'This should list users **with** a known channel, on an iPhone. It returns nothing. Fix it.', starter: "SELECT user_id, signup_channel\nFROM users\nWHERE device = 'ios'\n  AND signup_channel <> NULL", solution: "SELECT user_id, signup_channel FROM users WHERE device = 'ios' AND signup_channel IS NOT NULL", why: 'Both = NULL and <> NULL give "unknown" for every row.', wrong: [{ code: "SELECT user_id, signup_channel FROM users WHERE device = 'ios'", note: 'unknown channels included' }] } },

    { id: 's4-e6', skill: 'nulls', level: 'independent', title: 'Everything except e-wallet',
      prompt: `Show [[deposit_id]] and [[method]] for **completed** deposits that were **not known to be e-wallet** deposits. Deposits with an empty method belong in the list too.`,
      starter: '',
      solution: "SELECT deposit_id, method\nFROM deposits\nWHERE status = 'completed'\n  AND (method <> 'e_wallet' OR method IS NULL)",
      hints: ['There are two ways for a method to belong: it is another method, or it is empty.', 'Join those two tests with OR. Then remember what you learned about AND and OR in session 2.', "CODE\nWHERE status = '…'\n  AND (method <> '…' OR method IS …)"],
      why: 'You get 1,336 deposits. With [[<>]] alone you get 1,280, and lose 56 without a warning.',
      wrong: [{ code: "SELECT deposit_id, method FROM deposits WHERE status = 'completed' AND method <> 'e_wallet'", note: 'empty methods lost' }, { code: "SELECT deposit_id, method FROM deposits WHERE status = 'completed' AND method <> 'e_wallet' OR method IS NULL", note: 'brackets missing' }],
      similar: { prompt: 'Show [[ticker]] and [[sector]] for **US** instruments that are **not** in the [[technology]] sector. This time, include the funds, which have no sector.', starter: '', solution: "SELECT ticker, sector FROM instruments WHERE market = 'US' AND (sector <> 'technology' OR sector IS NULL)", why: 'In session 2 the funds were missing from this list. Now you know why, and how to bring them back.', wrong: [{ code: "SELECT ticker, sector FROM instruments WHERE market = 'US' AND sector <> 'technology'", note: 'funds lost' }] } },
  ],

  apply: {
    exercise: { id: 's4-a1', skill: 'nulls', level: 'independent', title: 'Everyone outside paid social',
      says: { from: 'Maya', text: '659, and not 608. I would have left out 51 people without knowing it.' },
      prompt: `Maya wants to know who did **not** come from paid social ads, including people we know nothing about. Start with **iPhone** users ([[ios]]).

Show [[user_id]] and a column called [[channel]], with the word [[unknown]] instead of a blank.`,
      starter: '',
      solution: "SELECT user_id, COALESCE(signup_channel, 'unknown') AS channel\nFROM users\nWHERE device = 'ios'\n  AND (signup_channel <> 'paid_social' OR signup_channel IS NULL)",
      checkNames: true,
      hints: ['You need two tools: one in SELECT for the label, one in WHERE for the filter.', 'In WHERE, keep other channels OR empty channels, inside brackets.', "CODE\nSELECT user_id, COALESCE(…) AS channel\nFROM users\nWHERE device = 'ios'\n  AND (… OR …)"],
      why: 'This finds 659 users. The version without IS NULL finds 608, so Maya would have missed 51 people. [[COALESCE(signup_channel, \'unknown\') <> \'paid_social\']] also works.',
      wrong: [{ code: "SELECT user_id, signup_channel AS channel FROM users WHERE device = 'ios' AND signup_channel <> 'paid_social'", note: 'unknown users lost' }, { code: "SELECT user_id, COALESCE(signup_channel, 'unknown') AS channel FROM users WHERE device = 'ios' AND signup_channel <> 'paid_social'", note: 'label added, but the filter still drops them' }],
      similar: { prompt: 'Do the same for **android** users who did not come from [[referral]]: [[user_id]] and [[channel]], with [[unknown]] instead of a blank.', starter: '', checkNames: true, solution: "SELECT user_id, COALESCE(signup_channel, 'unknown') AS channel FROM users WHERE device = 'android' AND (signup_channel <> 'referral' OR signup_channel IS NULL)", why: 'COALESCE in SELECT changes what you see. It does not change what WHERE keeps.', wrong: [{ code: "SELECT user_id, COALESCE(signup_channel, 'unknown') AS channel FROM users WHERE device = 'android' AND signup_channel <> 'referral'", note: 'unknown users lost' }] } },
    explain: {
      prompt: `Answer Maya in 2 or 3 sentences: where were the 187 missing users? Use the word "unknown".`,
      model: `Those 187 users have no signup channel in our data: the value is NULL, which means unknown. When SQL checks whether an unknown channel is different from paid social, the answer is also unknown, so they fall out of both lists. I now include them on purpose and label them "unknown", so the numbers add up to 3,000.` },
  },

  recall: [
    { id: 's4-r1', skill: 'nulls', q: 'What does NULL mean?', options: ['Zero', 'An empty text', 'We do not know the value'], answer: 2, why: 'Zero and empty text are known values. NULL is the absence of one.' },
    { id: 's4-r2', skill: 'nulls', q: 'Which test finds empty values?', options: ['[[method = NULL]]', '[[method IS NULL]]', "[[method = '']]"], answer: 1, why: 'Any comparison with NULL using = gives "unknown", so it never keeps a row.' },
    { id: 's4-r3', skill: 'nulls', q: "Does [[channel <> 'referral']] keep users whose channel is NULL?", options: ['Yes', 'No'], answer: 1, why: 'The answer is "unknown", and WHERE keeps only "true". Add OR channel IS NULL.' },
    { id: 's4-r4', skill: 'nulls', q: 'What is [[100 + NULL]]?', options: ['100', 'NULL', '0'], answer: 1, why: 'Adding an unknown number gives an unknown total.' },
    { id: 's4-r5', skill: 'nulls', q: "What does [[COALESCE(city, 'unknown')]] do?", options: ['Deletes rows without a city', 'Shows the city, or "unknown" when it is empty', 'Replaces every city with "unknown"'], answer: 1, why: 'It returns the first value that is not NULL. No rows are removed.' },
    { id: 's4-r6', skill: 'nulls', q: 'When is it right to replace an empty fee with 0?', options: ['Always', 'Only when someone confirms that empty means "no fee"', 'Never'], answer: 1, why: 'Zero says "we know it was nothing". Check before you claim that.' },
  ],

  facts: [
    { sql: "SELECT count(*) FROM users WHERE signup_channel = 'paid_social'", is: 773 },
    { sql: "SELECT count(*) FROM users WHERE signup_channel <> 'paid_social'", is: 2040 },
    { sql: 'SELECT count(*) FROM users WHERE signup_channel IS NULL', is: 187 },
    { sql: 'SELECT count(*) FROM users', is: 3000 },
    { sql: 'SELECT count(*) FROM deposits WHERE method IS NULL', is: 62 },
    { sql: 'SELECT count(*) FROM push_sends WHERE opened_at IS NOT NULL', is: 927 },
    { sql: 'SELECT count(*) FROM trades WHERE instrument_id = 2', is: 287 },
    { sql: 'SELECT count(*) FROM trades WHERE instrument_id = 2 AND fee_idr IS NULL', is: 2 },
    { sql: "SELECT count(*) FROM deposits WHERE status = 'completed' AND method IS NULL", is: 56 },
    { sql: "SELECT count(*) FROM deposits WHERE status = 'completed' AND method <> 'e_wallet'", is: 1280 },
    { sql: "SELECT count(*) FROM deposits WHERE status = 'completed' AND (method <> 'e_wallet' OR method IS NULL)", is: 1336 },
    { sql: "SELECT count(*) FROM users WHERE device = 'ios' AND (signup_channel <> 'paid_social' OR signup_channel IS NULL)", is: 659 },
    { sql: "SELECT count(*) FROM users WHERE device = 'ios' AND signup_channel <> 'paid_social'", is: 608 },
  ],

  cheats: [
    { title: 'Find or skip empty values', code: 'WHERE method IS NULL\nWHERE method IS NOT NULL', note: 'Never = NULL. It finds nothing.' },
    { title: 'Replace empty values', code: "COALESCE(signup_channel, 'unknown') AS channel", note: 'Uses the first value that is not empty.' },
    { title: 'Everyone except…', code: "WHERE (channel <> 'referral' OR channel IS NULL)", note: 'Without IS NULL, unknown rows vanish.' },
  ],
});
