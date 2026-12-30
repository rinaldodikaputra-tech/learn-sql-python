// Session 28. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Python code stands between ` marks. Keep the spaces at the start of each line: Python needs them.
lesson({
  id: 28, lang: 'python',
  title: 'Tables in Python',
  case: 'What Tito uses every day',
  goal: 'load a table with pandas, look at it, and pick the rows and columns that you need.',

  files: { 'mini.csv': `user_id,amount,status
4,800000,completed
9,250000,failed
4,300000,completed
7,1200000,completed
9,90000,pending
` },

  story: {
    from: 'Tito', role: 'Data team',
    text: 'You now write loops to do what SQL does in one line. Time to meet pandas: tables inside Python. Almost every analyst here works with it every day.',
    thanks: 'Your colleague came to me and asked for pandas lessons. I said that you are the right person.',
  },

  learn: [
    { type: 'text', md: `**pandas** is a **library**: a set of tools that other people wrote for Python. It gives you the **DataFrame**, which is a table with columns and rows.

One column of a DataFrame is called a **Series**.` },
    { type: 'example', title: 'Load a table and look at it', lang: 'python',
      code: `import pandas as pd

deposits = pd.read_csv("deposits.csv")

print(deposits.shape)
print(deposits.dtypes)
deposits.head()`,
      steps: [
        ['import pandas as pd', 'Load pandas, with the short name pd. Everybody uses this name.'],
        ['pd.read_csv(…)', 'Read a CSV file into a DataFrame. pandas also guesses which columns are numbers.'],
        ['.shape', 'The size: rows, then columns.'],
        ['.dtypes', 'The type of each column: int64 is a whole number, float64 has decimals, str is text.'],
        ['.head()', 'The first 5 rows. The last line of your code is shown as a table, without print.'],
      ] },
    { type: 'text', md: `**The index**

On the left of a printed DataFrame, you see numbers without a name: 0, 1, 2. This is the **index**, the label of each row. It is not a column of your data. After a filter, the rows keep their old labels, so you may see 0, 7, 12. That is normal.

**Pick columns**

CODE
deposits["amount"]                  # one column (a Series)
deposits[["user_id", "amount"]]     # several columns: double brackets
ENDCODE

The inner brackets are a normal list of names.` },
    { type: 'text', md: `**Pick rows**

Today's concept: a filter has two steps. First, a comparison gives True or False **for every row**. Then the square brackets keep the rows with True.` },
    { type: 'visual', spec: { kind: 'steps', title: 'A filter in two steps',
      code: `import pandas as pd
df = pd.read_csv("mini.csv")
is_done = df["status"] == "completed"
done = df[is_done]
total = done["amount"].sum()`,
      notes: { 3: 'One True or False for each row.', 4: 'Only the rows with True stay. Look at the index: the old labels are kept.' } } },
    { type: 'text', md: `**More than one condition**

CODE
big = deposits[(deposits["status"] == "completed") & (deposits["amount"] >= 1000000)]
ENDCODE

- Use [[&]] for "and", [[|]] for "or", and [[~]] for "not". The words and, or, not do not work here.
- Put **every** condition in its own brackets.
- For a list of values: [[deposits["method"].isin(["e_wallet", "bank_transfer"])]]` },
    { type: 'whatif', title: 'you change the filter?', lang: 'python',
      ask: 'Before you change the sign to "or", say if the number of rows will go up or down.',
      template: `import pandas as pd
deposits = pd.read_csv("deposits.csv")

result = deposits[
    (deposits["status"] == "{{s}}") {{op}}
    (deposits["amount"] >= {{a}})
]
print(len(result), "rows")`,
      controls: [
        { name: 's', label: 'Status', type: 'choice', value: 'completed', options: [{ label: 'completed', value: 'completed' }, { label: 'failed', value: 'failed' }, { label: 'pending', value: 'pending' }] },
        { name: 'op', label: 'Sign', type: 'choice', value: '&', options: [{ label: '& (and)', value: '&' }, { label: '| (or)', value: '|' }] },
        { name: 'a', label: 'Amount from', type: 'range', min: 0, max: 5000000, step: 250000, value: 1000000, unit: 'number' },
      ] },
    { type: 'terms', items: [
      ['WHERE', 'df[df["status"] == "failed"]'],
      ['ORDER BY … DESC', 'df.sort_values("amount", ascending=False)'],
      ['LIMIT 10', '.head(10)'],
      ['COUNT(*)', 'len(df)'],
      ['SUM, AVG', 'df["amount"].sum(), df["amount"].mean()'],
    ] },
    { type: 'work', md: `When should you use SQL, and when pandas? As a rule: let SQL do the heavy work on the large tables, then use pandas for the smaller result, for cleaning, for files that are not in the database, and for charts.` },
  ],

  practice: [
    { id: 's28-e1', skill: 'pandas', level: 'guided', title: 'Load and measure',
      prompt: `Load [[trades.csv]] as [[trades]]. Save the number of rows as [[n_rows]] and the average of the column [[quantity]] as [[avg_quantity]].`,
      starter: `import pandas as pd

trades = ____
n_rows = ____
avg_quantity = trades[____].____()
print(n_rows, avg_quantity)`,
      solution: `import pandas as pd

trades = pd.read_csv("trades.csv")
n_rows = len(trades)
avg_quantity = trades["quantity"].mean()
print(n_rows, avg_quantity)`,
      tests: `check("n_rows", n_rows, 3208)
check("avg_quantity", round(float(avg_quantity), 2), 1211.81)`,
      hints: ['Three small steps. The first one is almost the same as in the example.', 'len counts the rows. Take the column by its name in square brackets, then use .mean().', 'CODE\ntrades = pd.read_csv("trades.csv")\nn_rows = len(…)\navg_quantity = trades["quantity"].…()'],
      why: 'Look at the size first, every time. If you expect 3,000 rows and see 300, you can stop right there.',
      wrong: [{ code: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\nn_rows = trades.shape[1]\navg_quantity = trades["quantity"].mean()', note: 'counts the columns' }],
      similar: { prompt: 'Load [[users.csv]] as [[users]]. Save the number of rows as [[n_rows]] and the number of **columns** as [[n_cols]].', starter: '', solution: 'import pandas as pd\nusers = pd.read_csv("users.csv")\nn_rows, n_cols = users.shape', tests: 'check("n_rows", n_rows, 3000)\ncheck("n_cols", n_cols, 7)', why: 'shape gives rows and columns together. len(users.columns) also works.', wrong: [{ code: 'import pandas as pd\nusers = pd.read_csv("users.csv")\nn_cols, n_rows = users.shape', note: 'mixed up' }] } },

    { id: 's28-e2', skill: 'pandas', level: 'guided', title: 'Failed e-wallet deposits',
      prompt: `Dewi wants to see the deposits that **failed** and used the method **e_wallet**. Save them as [[result]], with only the columns [[deposit_id]], [[user_id]] and [[amount]].`,
      starter: `import pandas as pd
deposits = pd.read_csv("deposits.csv")

rows = deposits[(deposits["status"] == ____) & (____)]
result = rows[[____]]
result`,
      solution: `import pandas as pd
deposits = pd.read_csv("deposits.csv")

rows = deposits[(deposits["status"] == "failed") & (deposits["method"] == "e_wallet")]
result = rows[["deposit_id", "user_id", "amount"]]
result`,
      table: 'result',
      hints: ['First the rows, then the columns. The starter code has one line for each.', 'The second condition has the same form as the first. The list of columns is three names in quotes, with commas.', 'CODE\nrows = deposits[(deposits["status"] == "failed") & (deposits["…"] == "…")]\nresult = rows[["deposit_id", "…", "…"]]'],
      why: 'In SQL: SELECT three columns, FROM deposits, WHERE two conditions.',
      wrong: [{ code: 'import pandas as pd\ndeposits = pd.read_csv("deposits.csv")\nrows = deposits[(deposits["status"] == "failed") | (deposits["method"] == "e_wallet")]\nresult = rows[["deposit_id", "user_id", "amount"]]', note: 'or instead of and' }, { code: 'import pandas as pd\ndeposits = pd.read_csv("deposits.csv")\nresult = deposits[(deposits["status"] == "failed") & (deposits["method"] == "e_wallet")]', note: 'all the columns' }],
      similar: { prompt: 'From [[users.csv]], save the users in **Bandung** with an **ios** device as [[result]], with the columns [[user_id]] and [[signup_channel]].', starter: 'import pandas as pd\nusers = pd.read_csv("users.csv")\n', solution: 'import pandas as pd\nusers = pd.read_csv("users.csv")\nrows = users[(users["city"] == "Bandung") & (users["device"] == "ios")]\nresult = rows[["user_id", "signup_channel"]]', table: 'result', why: 'It misses "bandung" and "BANDUNG". You clean that in the next session.', wrong: [{ code: 'import pandas as pd\nusers = pd.read_csv("users.csv")\nrows = users[users["city"] == "Bandung"]\nresult = rows[["user_id", "signup_channel"]]', note: 'every device' }] } },

    { id: 's28-e3', skill: 'pandas', level: 'fix', title: 'Missing brackets',
      says: { from: 'Tito', text: 'Count the brackets first. I still do that, and I have used pandas for years.' },
      prompt: `This should show the large sells: [[side]] is "sell" **and** [[quantity]] is 3000 or more. It stops with a confusing error. Fix it, and keep the name [[result]].`,
      starter: `import pandas as pd
trades = pd.read_csv("trades.csv")

result = trades[trades["side"] == "sell" & trades["quantity"] >= 3000]
print(len(result))`,
      solution: `import pandas as pd
trades = pd.read_csv("trades.csv")

result = trades[(trades["side"] == "sell") & (trades["quantity"] >= 3000)]
print(len(result))`,
      table: 'result',
      hints: ['Compare the line with the example in the lesson. What stands around each condition there?', 'Python calculates & before == and >=. So it first tries "sell" & trades["quantity"], which makes no sense. Brackets change the order.', 'CODE\nresult = trades[(trades["side"] == "sell") & (…)]'],
      why: 'Every pandas user makes this mistake. When you see a strange error in a filter, count the brackets first.',
      wrong: [{ code: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\nresult = trades[(trades["side"] == "sell") | (trades["quantity"] >= 3000)]', note: 'or instead of and' }, { code: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\nresult = trades[(trades["side"] == "sell") and (trades["quantity"] >= 3000)]', note: 'the word and does not work here', error: true }],
      similar: { prompt: 'This should show rejected submissions with the reason "blurry_photo". Fix it, and keep the name [[result]].', starter: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\n\nresult = kyc[(kyc["status"] == "rejected") and (kyc["reject_reason"] == "blurry_photo")]\nprint(len(result))', solution: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\n\nresult = kyc[(kyc["status"] == "rejected") & (kyc["reject_reason"] == "blurry_photo")]\nprint(len(result))', table: 'result', why: '"and" asks for one True or False. & compares row by row.', wrong: [{ code: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\nresult = kyc[kyc["status"] == "rejected"]', note: 'one condition is missing' }] } },

    { id: 's28-e4', skill: 'pandas', level: 'supported', title: 'The five largest',
      prompt: `From the **completed** deposits in **IDR** below 999,999,999 (that amount belongs to test accounts), show the **5 largest**, largest first.

If two amounts are equal, the smaller [[deposit_id]] comes first. Save [[deposit_id]], [[user_id]] and [[amount]] as [[result]].`,
      starter: `import pandas as pd
deposits = pd.read_csv("deposits.csv")

`,
      solution: `import pandas as pd
deposits = pd.read_csv("deposits.csv")

rows = deposits[(deposits["status"] == "completed") & (deposits["currency"] == "IDR") & (deposits["amount"] < 999999999)]
rows = rows.sort_values(["amount", "deposit_id"], ascending=[False, True])
result = rows[["deposit_id", "user_id", "amount"]].head(5)
result`,
      table: 'result', ordered: true,
      hints: ['Four steps: filter, sort, pick the columns, take the first five.', 'sort_values takes a list of columns, and ascending takes a list of True or False in the same order.', 'CODE\nrows = deposits[(…) & (…) & (…)]\nrows = rows.sort_values(["amount", "deposit_id"], ascending=[False, …])\nresult = rows[[…]].head(…)'],
      why: 'Many steps, each with a name. You can print rows after every step to check it.',
      wrong: [{ code: 'import pandas as pd\ndeposits = pd.read_csv("deposits.csv")\nrows = deposits[(deposits["status"] == "completed") & (deposits["currency"] == "IDR") & (deposits["amount"] < 999999999)]\nresult = rows[["deposit_id", "user_id", "amount"]].head(5)', note: 'not sorted' }, { code: 'import pandas as pd\ndeposits = pd.read_csv("deposits.csv")\nrows = deposits[(deposits["status"] == "completed") & (deposits["currency"] == "IDR")]\nrows = rows.sort_values(["amount", "deposit_id"], ascending=[False, True])\nresult = rows[["deposit_id", "user_id", "amount"]].head(5)', note: 'test accounts are included' }],
      similar: { prompt: 'Show the 3 trades with the highest [[fee_idr]], highest first, as [[result]] with [[trade_id]] and [[fee_idr]]. For equal fees, the smaller [[trade_id]] comes first.', starter: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\n', solution: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\nresult = trades.sort_values(["fee_idr", "trade_id"], ascending=[False, True])[["trade_id", "fee_idr"]].head(3)', table: 'result', ordered: true, why: 'sort_values puts missing values at the end, so they do not get in the way here.', wrong: [{ code: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\nresult = trades.sort_values("fee_idr")[["trade_id", "fee_idr"]].head(3)', note: 'the lowest fees' }] } },

    { id: 's28-e5', skill: 'pandas', level: 'supported', title: 'A new column',
      prompt: `Add a column [[value]] to [[trades]]: [[quantity]] times [[price]]. You write it like a dictionary: [[trades["value"] = …]]

Then save the trades of [[user_id]] 15 as [[result]], with [[trade_id]], [[side]] and [[value]].`,
      starter: `import pandas as pd
trades = pd.read_csv("trades.csv")

`,
      solution: `import pandas as pd
trades = pd.read_csv("trades.csv")

trades["value"] = trades["quantity"] * trades["price"]
result = trades[trades["user_id"] == 15][["trade_id", "side", "value"]]
result`,
      table: 'result',
      hints: ['pandas calculates with whole columns. You do not need a loop.', 'Multiply the two columns, save them under a new name, then filter and pick the columns.', 'CODE\ntrades["value"] = trades["quantity"] * …\nresult = trades[trades["user_id"] == …][["trade_id", …]]'],
      why: 'One line calculates 3,208 values. Remember that some trades are in US dollars, so do not add up this column yet.',
      wrong: [{ code: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\ntrades["value"] = trades["quantity"] + trades["price"]\nresult = trades[trades["user_id"] == 15][["trade_id", "side", "value"]]', note: 'plus instead of times' }],
      similar: { prompt: 'Add a column [[millions]] to [[deposits]]: the amount divided by 1,000,000. Save the rows of [[user_id]] 4 as [[result]], with [[deposit_id]] and [[millions]].', starter: 'import pandas as pd\ndeposits = pd.read_csv("deposits.csv")\n', solution: 'import pandas as pd\ndeposits = pd.read_csv("deposits.csv")\ndeposits["millions"] = deposits["amount"] / 1000000\nresult = deposits[deposits["user_id"] == 4][["deposit_id", "millions"]]', table: 'result', why: 'The number is used for every row.', wrong: [{ code: 'import pandas as pd\ndeposits = pd.read_csv("deposits.csv")\ndeposits["millions"] = deposits["amount"] / 1000\nresult = deposits[deposits["user_id"] == 4][["deposit_id", "millions"]]', note: 'thousands' }] } },
  ],

  apply: {
    exercise: { id: 's28-a1', skill: 'pandas', level: 'independent', title: 'A list for Bayu',
      says: { from: 'Bayu', text: 'A good list. I see that dollars and rupiah are mixed at the bottom, so I will read those with care.' },
      prompt: `Bayu wants to look at completed deposits that are **either** in **USD**, **or** 10,000,000 and more. Leave out the test amount 999,999,999.

Save [[deposit_id]], [[user_id]], [[amount]] and [[currency]] as [[result]], with the largest amount first. Then print how many there are: [[N deposits to review]], with the real number.`,
      starter: `import pandas as pd
deposits = pd.read_csv("deposits.csv")

`,
      solution: `import pandas as pd
deposits = pd.read_csv("deposits.csv")

completed = deposits[(deposits["status"] == "completed") & (deposits["amount"] != 999999999)]
review = completed[(completed["currency"] == "USD") | (completed["amount"] >= 10000000)]
result = review.sort_values("amount", ascending=False)[["deposit_id", "user_id", "amount", "currency"]]
print(f"{len(result)} deposits to review")
result`,
      table: 'result',
      tests: `check("Sorted by amount, largest first", list(result["amount"]) == sorted(result["amount"], reverse=True), True)
check("The printed line", _lines[0] if _lines else "", f"{len(result)} deposits to review")`,
      hints: ['Two filters, one after the other, are easier to read than one long filter.', 'First keep the completed ones without the test amount. From those, keep USD or large. Then sort, pick the columns and print.', 'CODE\ncompleted = deposits[(…) & (…)]\nreview = completed[(completed["currency"] == "USD") | (…)]\nresult = review.sort_values(…)[[…]]\nprint(f"{len(result)} deposits to review")'],
      why: 'With two steps, you cannot make the bracket mistake with "and" and "or". Note that 500 dollars stands at the bottom of the list, because pandas compares the numbers and not the money.',
      wrong: [{ code: 'import pandas as pd\ndeposits = pd.read_csv("deposits.csv")\nreview = deposits[(deposits["status"] == "completed") & (deposits["currency"] == "USD") | (deposits["amount"] >= 10000000)]\nresult = review.sort_values("amount", ascending=False)[["deposit_id", "user_id", "amount", "currency"]]\nprint(f"{len(result)} deposits to review")', note: 'and/or without brackets, and test amounts' }],
      similar: { prompt: 'From [[instruments.csv]], save the active instruments that are **either** an "etf" **or** in the sector "technology" as [[result]], with [[ticker]], [[asset_type]] and [[sector]]. The column [[is_active]] is already True or False.', starter: 'import pandas as pd\ninstruments = pd.read_csv("instruments.csv")\n', solution: 'import pandas as pd\ninstruments = pd.read_csv("instruments.csv")\nactive = instruments[instruments["is_active"]]\nrows = active[(active["asset_type"] == "etf") | (active["sector"] == "technology")]\nresult = rows[["ticker", "asset_type", "sector"]]', table: 'result', why: 'A column of True and False can be used as a filter directly.', wrong: [{ code: 'import pandas as pd\ninstruments = pd.read_csv("instruments.csv")\nrows = instruments[(instruments["asset_type"] == "etf") & (instruments["sector"] == "technology")]\nresult = rows[["ticker", "asset_type", "sector"]]', note: 'no fund has a sector' }] } },
    explain: {
      to: 'a colleague',
      prompt: `A colleague knows Excel filters. Explain in 2 or 3 sentences how a filter in pandas works, and why every condition needs brackets.`,
      model: `pandas first asks the question for every row, and writes down True or False, like a helper column in Excel. Then it keeps only the rows with True. The brackets make sure that each question is answered on its own before pandas combines the answers. Without them, it tries to combine the wrong pieces.` },
  },

  recall: [
    { id: 's28-r1', skill: 'pandas', q: 'What is a DataFrame?', options: ['A chart', 'A table with rows and columns', 'A file'], answer: 1, why: 'One column of it is a Series.' },
    { id: 's28-r2', skill: 'pandas', q: 'How do you pick two columns?', options: ['[[df["a", "b"]]]', '[[df[["a", "b"]]]]', '[[df("a", "b")]]'], answer: 1, why: 'The inner brackets make a list of names.' },
    { id: 's28-r3', skill: 'pandas', q: 'Which signs combine conditions in pandas?', options: ['and, or', '&, |', '+, -'], answer: 1, why: 'And each condition stands in its own brackets.' },
    { id: 's28-r4', skill: 'pandas', q: 'What does [[df["amount"] > 100]] give on its own?', options: ['The rows over 100', 'True or False for each row', 'One number'], answer: 1, why: 'You need df[ … ] around it to keep the rows.' },
    { id: 's28-r5', skill: 'pandas', q: 'After a filter, the numbers on the left are 0, 2, 3. What happened?', options: ['Rows were lost by mistake', 'Nothing bad: the rows keep their old labels', 'The table is sorted'], answer: 1, why: 'These numbers are the index.' },
    { id: 's28-r6', skill: 'pandas', q: 'Which matches ORDER BY amount DESC LIMIT 5?', options: ['[[df.sort_values("amount", ascending=False).head(5)]]', '[[df.head(5).sort_values("amount")]]'], answer: 0, why: 'Sort first. Otherwise, you only sort five random rows.' },
  ],

  facts: [
    { sql: 'SELECT count(*) FROM trades', is: 3208 },
    { py: 'import pandas as pd\nd = pd.read_csv("deposits.csv")\nlen(d[(d["currency"] == "USD") & (d["amount"] == 500)]) > 0', is: true },
  ],

  cheats: [
    { title: 'Load and look', code: 'import pandas as pd\ndf = pd.read_csv("deposits.csv")\ndf.shape      # rows, columns\ndf.dtypes     # types\ndf.head()     # first 5 rows', note: '' },
    { title: 'Filter rows', code: 'df[(df["status"] == "completed") & (df["amount"] >= 1000000)]\ndf[df["method"].isin(["e_wallet", "bank_transfer"])]\ndf[~(df["status"] == "failed")]', note: '& is and, | is or, ~ is not. Brackets around every condition.' },
    { title: 'Columns and sorting', code: 'df[["user_id", "amount"]]\ndf["value"] = df["quantity"] * df["price"]\ndf.sort_values(["amount", "id"], ascending=[False, True]).head(5)', note: '' },
  ],
});
