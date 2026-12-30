// Session 29. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Python code stands between ` marks. Keep the spaces at the start of each line: Python needs them.
lesson({
  id: 29, lang: 'python',
  title: 'Cleaning data',
  case: 'Three times Jakarta',
  goal: 'find and fix missing values, wrong types, untidy text and duplicates, and say what you changed.',

  files: {
    'mini.csv': `reference,amount,method
PAY-1,250000,e_wallet
PAY-2,,bank_transfer
PAY-2,,bank_transfer
PAY-3,800000,
PAY-4,150000,e_wallet
`,
    'survey.csv': `user_id,age,score
12,31,8
15,not given,9
21,45,
30,28,10
33,,6
` },

  story: {
    from: 'Maya', role: 'Growth',
    text: 'I sent a report with "Jakarta" in it three times, and the CEO noticed. Please make me a clean table before I send the next one, and tell me what you changed.',
    thanks: 'One Jakarta! And your note explains what changed, so I can answer when the CEO asks.',
  },

  learn: [
    { type: 'text', md: `You know these problems from SQL: missing values, test accounts, duplicates. In pandas, you solve them with one line each.

First **look**, then **decide**, then **clean**. And always write down how many rows you changed.` },
    { type: 'example', title: 'Look before you clean', lang: 'python',
      code: `import pandas as pd
deposits = pd.read_csv("deposits.csv")

print(deposits.isna().sum())
print(deposits["method"].value_counts(dropna=False))
print(deposits.duplicated("reference").sum(), "repeated references")`,
      steps: [
        ['.isna().sum()', 'isna gives True for every missing value. sum counts the True values, for each column.'],
        ['.value_counts(…)', 'Counts each different value, like GROUP BY with COUNT(*). dropna=False also shows the missing ones.'],
        ['.duplicated("reference")', 'True for each row whose reference appeared before.'],
      ] },
    { type: 'text', md: `**Missing values**

pandas shows a missing value as **NaN**. It means "not a number", but it is used for text too. It behaves like NULL: sum and mean skip it.

CODE
df.dropna(subset=["method"])           # remove the rows without a method
df["method"].fillna("unknown")         # give them a label
df[df["method"].isna()]                # look at them

Today's concept: **filling in is a decision, not a cleaning step.** For text, "unknown" is honest. For a number, 0 is almost always wrong, because 0 says "we know that it is zero".` },
    { type: 'whatif', title: 'you fill the missing fees?', lang: 'python',
      ask: 'Which way changes the average the most? Which number would you send to Sari?',
      template: `import pandas as pd
trades = pd.read_csv("trades.csv")
fee = trades["fee_idr"]

print("missing:", fee.isna().sum(), "of", len(fee))
fee = {{f}}
print(f"average fee: Rp{fee.mean():,.0f}")`,
      controls: [{ name: 'f', label: 'What to do with missing fees', type: 'choice', value: 'fee', options: [{ label: 'leave them out', value: 'fee' }, { label: 'fill with 0', value: 'fee.fillna(0)' }, { label: 'fill with the largest fee', value: 'fee.fillna(fee.max())' }] }] },
    { type: 'visual', spec: { kind: 'steps', title: 'Clean a small table',
      code: `import pandas as pd
df = pd.read_csv("mini.csv")
df = df.drop_duplicates("reference")
df["method"] = df["method"].fillna("unknown")
known = df["amount"].mean()
wrong = df["amount"].fillna(0).mean()`,
      notes: { 2: 'Two rows have the reference PAY-2.', 3: 'The second PAY-2 is gone.', 5: 'The average of the three known amounts.', 6: 'With 0 for the missing one, the average drops.' } } },
    { type: 'text', md: `**Untidy text**

[[.str]] uses a text tool on every value of a column. You can chain them:

CODE
users["city"] = users["city"].str.strip().str.title()
ENDCODE

[[strip]] removes spaces at both ends, and [[title]] makes "JAKARTA" into "Jakarta".

**Wrong types**

A single word in a column of numbers turns the whole column into text. This makes numbers again, and turns everything that is not a number into NaN:

CODE
df["age"] = pd.to_numeric(df["age"], errors="coerce")
ENDCODE

Count the missing values before and after. The difference is what you lost.

**Duplicates**

CODE
df.sort_values("loaded_at").drop_duplicates("reference", keep="last")
ENDCODE

It keeps one row for each reference. Sort first, so that you decide **which** row stays. It is ROW_NUMBER from session 13.` },
    { type: 'work', md: `Add a short note to every clean table: "39 repeated payments removed, 62 without a method shown as unknown". It takes one minute. It also saves you when somebody else gets a different number.` },
  ],

  practice: [
    { id: 's29-e1', skill: 'pandas', level: 'guided', title: 'How bad is it?',
      prompt: `For [[users.csv]], find:

- [[missing]]: the number of users without a [[signup_channel]]
- [[spellings]]: the number of **different** values in [[city]] ([[.nunique()]] counts them)`,
      starter: `import pandas as pd
users = pd.read_csv("users.csv")

missing = users["signup_channel"].____().sum()
spellings = users[____].nunique()
print(missing, spellings)`,
      solution: `import pandas as pd
users = pd.read_csv("users.csv")

missing = users["signup_channel"].isna().sum()
spellings = users["city"].nunique()
print(missing, spellings)`,
      tests: `check("missing", missing, 187)
check("spellings", spellings, 39)`,
      hints: ['Which function gives True for a missing value?', 'isna gives True or False for each row, and sum counts the True values.', 'CODE\nmissing = users["signup_channel"].isna().sum()\nspellings = users["…"].nunique()'],
      why: '39 spellings for only 10 cities. Without cleaning, a report by city would have 39 lines.',
      wrong: [{ code: 'import pandas as pd\nusers = pd.read_csv("users.csv")\nmissing = users["signup_channel"].count()\nspellings = users["city"].count()', note: 'counts the values that are there' }],
      similar: { prompt: 'For [[kyc.csv]], find [[waiting]]: the number of rows without a [[reviewed_at]], and [[people]]: the number of different [[user_id]] values.', starter: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\n', solution: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\nwaiting = kyc["reviewed_at"].isna().sum()\npeople = kyc["user_id"].nunique()', tests: 'check("waiting", waiting, 75)\ncheck("people", people, 2562)', why: 'nunique is COUNT(DISTINCT …).', wrong: [{ code: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\nwaiting = kyc["reviewed_at"].isna().sum()\npeople = len(kyc)', note: 'counts rows, not people' }] } },

    { id: 's29-e2', skill: 'pandas', level: 'guided', title: 'One name for each city',
      prompt: `Clean the column [[city]] in [[users]]: no spaces at the ends, and written like "Jakarta". Then save the number of users for each city as [[result]], with value_counts.`,
      starter: `import pandas as pd
users = pd.read_csv("users.csv")

users["city"] = users["city"].str.____().str.____()
result = users["city"].____()
result`,
      solution: `import pandas as pd
users = pd.read_csv("users.csv")

users["city"] = users["city"].str.strip().str.title()
result = users["city"].value_counts()
result`,
      table: 'result',
      hints: ['Two text tools: one for spaces, one for capital letters.', 'strip removes the spaces, title writes the first letter large. value_counts counts.', 'CODE\nusers["city"] = users["city"].str.strip().str.…()\nresult = users["city"].value_counts()'],
      why: 'Do not forget to save the result back into the column. users["city"].str.strip() alone changes nothing in the table.',
      wrong: [{ code: 'import pandas as pd\nusers = pd.read_csv("users.csv")\nusers["city"].str.strip().str.title()\nresult = users["city"].value_counts()', note: 'the clean column is not saved' }, { code: 'import pandas as pd\nusers = pd.read_csv("users.csv")\nusers["city"] = users["city"].str.title()\nresult = users["city"].value_counts()', note: 'the spaces are still there' }],
      similar: { prompt: 'Make the column [[device]] in capital letters ([[.str.upper()]]), and save the count for each device as [[result]].', starter: 'import pandas as pd\nusers = pd.read_csv("users.csv")\n', solution: 'import pandas as pd\nusers = pd.read_csv("users.csv")\nusers["device"] = users["device"].str.upper()\nresult = users["device"].value_counts()', table: 'result', why: 'Every text tool of Python also works on a whole column, with .str in front.', wrong: [{ code: 'import pandas as pd\nusers = pd.read_csv("users.csv")\nresult = users["device"].value_counts()', note: 'not in capital letters' }] } },

    { id: 's29-e3', skill: 'pandas', level: 'fix', title: 'Zero is not "unknown"',
      says: { from: 'Sari', text: 'A missing fee is not a free trade. Thank you for not writing 0 in my books.' },
      prompt: `Sari wants the average trade fee. A colleague "cleaned" the missing fees with 0, and now the average is too low.

Fix it. [[avg_fee]] should be the average of the **known** fees, and [[missing]] the number of trades without a fee.`,
      starter: `import pandas as pd
trades = pd.read_csv("trades.csv")

trades["fee_idr"] = trades["fee_idr"].fillna(0)
avg_fee = trades["fee_idr"].mean()
missing = trades["fee_idr"].isna().sum()
print(avg_fee, missing)`,
      solution: `import pandas as pd
trades = pd.read_csv("trades.csv")

avg_fee = trades["fee_idr"].mean()
missing = trades["fee_idr"].isna().sum()
print(avg_fee, missing)`,
      tests: `check("avg_fee", round(float(avg_fee), 1), 19538.5)
check("missing", missing, 68)`,
      hints: ['How many missing fees does the script report? Is that true?', 'The line with fillna hides the missing values before anybody counts them. What happens if you remove it?', 'CODE\navg_fee = trades["fee_idr"].mean()\nmissing = trades["fee_idr"].isna().sum()'],
      why: 'mean leaves missing values out by itself, like AVG in SQL. Send both numbers: "Rp19,539 on average, 68 trades have no fee recorded".',
      wrong: [{ code: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\nmissing = trades["fee_idr"].isna().sum()\ntrades["fee_idr"] = trades["fee_idr"].fillna(0)\navg_fee = trades["fee_idr"].mean()', note: 'the average still includes the zeros' }],
      similar: { prompt: 'In [[survey.csv]], some people gave no [[score]]. This code gives an average that is too low. Fix [[avg_score]].', starter: 'import pandas as pd\nsurvey = pd.read_csv("survey.csv")\n\navg_score = survey["score"].sum() / len(survey)\nprint(avg_score)', solution: 'import pandas as pd\nsurvey = pd.read_csv("survey.csv")\n\navg_score = survey["score"].mean()\nprint(avg_score)', tests: 'check("avg_score", avg_score, 8.25)', why: 'len counts all 5 people, also the one who did not answer.', wrong: [{ code: 'import pandas as pd\nsurvey = pd.read_csv("survey.csv")\navg_score = survey["score"].fillna(0).mean()', note: 'the same mistake in another form' }] } },

    { id: 's29-e4', skill: 'pandas', level: 'supported', title: 'Words in a number column',
      prompt: `Look at [[survey.csv]]: somebody wrote "not given" as an [[age]], so the whole column is text.

Turn [[age]] into numbers. Then save the average age as [[avg_age]] and the number of missing ages as [[missing]].`,
      starter: `import pandas as pd
survey = pd.read_csv("survey.csv")
print(survey["age"].dtype)

`,
      solution: `import pandas as pd
survey = pd.read_csv("survey.csv")
print(survey["age"].dtype)

survey["age"] = pd.to_numeric(survey["age"], errors="coerce")
avg_age = survey["age"].mean()
missing = survey["age"].isna().sum()`,
      tests: `check("avg_age", round(float(avg_age), 3), 34.667)
check("missing", missing, 2)`,
      hints: ['Which function turns text into numbers, and gives NaN for the rest?', 'pd.to_numeric with errors="coerce". "Coerce" means "force": what does not fit becomes missing.', 'CODE\nsurvey["age"] = pd.to_numeric(survey["age"], errors="…")\navg_age = …\nmissing = …'],
      why: 'One age was empty, and "not given" became the second missing one. If the number had jumped from 1 to 500, something else would be wrong with the file.',
      wrong: [{ code: 'import pandas as pd\nsurvey = pd.read_csv("survey.csv")\nsurvey["age"] = pd.to_numeric(survey["age"], errors="coerce").fillna(0)\navg_age = survey["age"].mean()\nmissing = survey["age"].isna().sum()', note: 'filled with 0' }, { code: 'import pandas as pd\nsurvey = pd.read_csv("survey.csv")\nsurvey["age"] = survey["age"].astype(int)\navg_age = survey["age"].mean()\nmissing = survey["age"].isna().sum()', note: 'astype stops at the word', error: true }],
      similar: { prompt: 'Turn the list into numbers. Save the sum of the valid ones as [[total]], and the number of values that could not be read as [[bad]].', starter: 'import pandas as pd\nvalues = pd.Series(["100", "250", "n/a", "75", "-"])\n', solution: 'import pandas as pd\nvalues = pd.Series(["100", "250", "n/a", "75", "-"])\nnumbers = pd.to_numeric(values, errors="coerce")\ntotal = numbers.sum()\nbad = numbers.isna().sum()', tests: 'check("total", total, 425)\ncheck("bad", bad, 2)', why: 'pd.Series makes a column from a list. It is handy for small tests.', wrong: [{ code: 'import pandas as pd\nvalues = pd.Series(["100", "250", "n/a", "75", "-"])\nnumbers = pd.to_numeric(values, errors="coerce")\ntotal = numbers.sum()\nbad = len(numbers)', note: 'counts all values' }] } },

    { id: 's29-e5', skill: 'pandas', level: 'supported', title: 'The right copy',
      prompt: `[[fx_rates]] has two USD rates for 15 June: one was wrong, and it was corrected later the same day.

Keep **one row for each date and currency**: the one with the **latest** [[published_at]]. Save [[rate_date]], [[currency]] and [[rate_to_idr]] as [[result]].`,
      starter: `import pandas as pd
fx = pd.read_csv("fx_rates.csv")

`,
      solution: `import pandas as pd
fx = pd.read_csv("fx_rates.csv")

fx = fx.sort_values("published_at")
fx = fx.drop_duplicates(["rate_date", "currency"], keep="last")
result = fx[["rate_date", "currency", "rate_to_idr"]]
result`,
      table: 'result',
      hints: ['What identifies one rate? It is not only the date.', 'Sort by published_at, so that the correction comes last. Then drop duplicates of date and currency together, and keep the last.', 'CODE\nfx = fx.sort_values("…")\nfx = fx.drop_duplicates(["rate_date", "…"], keep="…")\nresult = …'],
      why: 'Without keep="last", pandas keeps the first row. It is the wrong rate, ten times too small.',
      wrong: [{ code: 'import pandas as pd\nfx = pd.read_csv("fx_rates.csv")\nfx = fx.sort_values("published_at")\nfx = fx.drop_duplicates(["rate_date", "currency"])\nresult = fx[["rate_date", "currency", "rate_to_idr"]]', note: 'keeps the wrong rate' }, { code: 'import pandas as pd\nfx = pd.read_csv("fx_rates.csv")\nfx = fx.sort_values("published_at")\nfx = fx.drop_duplicates("rate_date", keep="last")\nresult = fx[["rate_date", "currency", "rate_to_idr"]]', note: 'loses one currency for each day' }],
      similar: { prompt: 'Keep the **latest** submission of each user in [[kyc]] (by [[submitted_at]]). Save [[user_id]] and [[status]] as [[result]].', starter: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\n', solution: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\nkyc = kyc.sort_values("submitted_at").drop_duplicates("user_id", keep="last")\nresult = kyc[["user_id", "status"]]', table: 'result', why: 'Dates written as year-month-day sort correctly, even as text.', wrong: [{ code: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\nkyc = kyc.sort_values("submitted_at").drop_duplicates("user_id")\nresult = kyc[["user_id", "status"]]', note: 'the first submission' }] } },
  ],

  apply: {
    exercise: { id: 's29-a1', skill: 'pandas', level: 'independent', title: 'A clean deposits table',
      says: { from: 'Maya', text: 'One row for each payment and no strange spellings. I am sending this one without fear.' },
      prompt: `Make a clean table that everybody can use. From [[deposits.csv]]:

- keep one row for each [[reference]], the one that was loaded **first** ([[loaded_at]])
- keep only **completed** deposits in **IDR**, without the test amount 999,999,999
- replace a missing [[method]] with "unknown"

Save it as [[clean]] with [[reference]], [[user_id]], [[amount]] and [[method]]. Then print the number of rows and the total: [[2,069 rows, Rp3,607,150,000]].`,
      starter: `import pandas as pd
deposits = pd.read_csv("deposits.csv")

`,
      solution: `import pandas as pd
deposits = pd.read_csv("deposits.csv")

one_each = deposits.sort_values("loaded_at").drop_duplicates("reference", keep="first")
clean = one_each[(one_each["status"] == "completed") & (one_each["currency"] == "IDR") & (one_each["amount"] != 999999999)]
clean = clean[["reference", "user_id", "amount", "method"]]
clean["method"] = clean["method"].fillna("unknown")
print(f"{len(clean):,} rows, Rp{clean['amount'].sum():,}")
clean.head()`,
      table: 'clean',
      tests: `check("The printed line", _lines[0] if _lines else "", "2,069 rows, Rp3,607,150,000")`,
      hints: ['Do it in the order of the list. Print len(clean) after each step.', 'sort_values and drop_duplicates, then one filter with three conditions, then the four columns, then fillna.', 'CODE\none_each = deposits.sort_values("loaded_at").drop_duplicates("reference", keep="…")\nclean = one_each[(…) & (…) & (…)]\nclean = clean[[…]]\nclean["method"] = clean["method"].fillna("…")\nprint(f"{len(clean):,} rows, Rp{clean[\'amount\'].sum():,}")'],
      why: 'These are the same 2,069 deposits as in session 13. Two tools, one number: that is a real check. You compare SQL and pandas like this again in session 34.',
      wrong: [{ code: 'import pandas as pd\ndeposits = pd.read_csv("deposits.csv")\nclean = deposits[(deposits["status"] == "completed") & (deposits["currency"] == "IDR") & (deposits["amount"] != 999999999)]\nclean = clean[["reference", "user_id", "amount", "method"]]\nclean["method"] = clean["method"].fillna("unknown")\nprint(f"{len(clean):,} rows, Rp{clean[\'amount\'].sum():,}")', note: 'the repeated payments are still there' }, { code: 'import pandas as pd\ndeposits = pd.read_csv("deposits.csv")\ndeposits = deposits.dropna(subset=["method"]).drop_duplicates("reference")\nclean = deposits[(deposits["status"] == "completed") & (deposits["currency"] == "IDR") & (deposits["amount"] != 999999999)]\nclean = clean[["reference", "user_id", "amount", "method"]]\nprint(f"{len(clean):,} rows, Rp{clean[\'amount\'].sum():,}")', note: 'throws away deposits without a method' }],
      similar: { prompt: 'Make a clean users table as [[clean]]: no emails that end in "@kancil.test" ([[users["email"].str.endswith("@kancil.test")]] finds them), tidy [[city]] names, and "unknown" for a missing [[signup_channel]]. Keep [[user_id]], [[city]] and [[signup_channel]].', starter: 'import pandas as pd\nusers = pd.read_csv("users.csv")\n', solution: 'import pandas as pd\nusers = pd.read_csv("users.csv")\nclean = users[~users["email"].str.endswith("@kancil.test")]\nclean = clean[["user_id", "city", "signup_channel"]]\nclean["city"] = clean["city"].str.strip().str.title()\nclean["signup_channel"] = clean["signup_channel"].fillna("unknown")', table: 'clean', why: 'The sign ~ turns True into False, so you keep everybody else.', wrong: [{ code: 'import pandas as pd\nusers = pd.read_csv("users.csv")\nclean = users[~users["is_test"]]\nclean = clean[["user_id", "city", "signup_channel"]]\nclean["city"] = clean["city"].str.strip().str.title()\nclean["signup_channel"] = clean["signup_channel"].fillna("unknown")', note: 'is_test misses some test accounts' }] } },
    explain: {
      to: 'the reader',
      prompt: `Write the note that goes with your clean deposits table: what did you remove, what did you change, and why? Use 3 short sentences.`,
      model: `I kept one row for each payment reference, because 39 payments were recorded twice. The table has only completed deposits in rupiah, and I left out the Rp999,999,999 deposits of test accounts. Some deposits have no payment method, so I show them as "unknown" and did not remove them, because the money did arrive.` },
  },

  recall: [
    { id: 's29-r1', skill: 'pandas', q: 'What does [[mean()]] do with missing values?', options: ['Counts them as 0', 'Leaves them out', 'Stops with an error'], answer: 1, why: 'Like AVG in SQL.' },
    { id: 's29-r2', skill: 'pandas', q: 'Why is [[fillna(0)]] dangerous for amounts?', options: ['It is slow', 'It says "we know that it is zero", and lowers the average', 'It deletes rows'], answer: 1, why: 'Unknown is not the same as zero.' },
    { id: 's29-r3', skill: 'pandas', q: 'What does [[pd.to_numeric(x, errors="coerce")]] do with the word "n/a"?', options: ['Makes it 0', 'Makes it missing (NaN)', 'Stops'], answer: 1, why: 'Count the missing values afterwards, so you know what you lost.' },
    { id: 's29-r4', skill: 'pandas', q: 'Why sort before [[drop_duplicates]]?', options: ['It is faster', 'To decide which copy stays', 'It is not necessary'], answer: 1, why: 'keep="first" and keep="last" depend on the order.' },
    { id: 's29-r5', skill: 'pandas', q: 'You run [[users["city"].str.strip()]] and nothing changes. Why?', options: ['strip does not work on text', 'You did not save the result back into the column', 'The file is locked'], answer: 1, why: 'users["city"] = users["city"].str.strip()' },
    { id: 's29-r6', skill: 'pandas', q: 'How do you see missing values in [[value_counts]]?', options: ['They are always shown', 'With dropna=False', 'It is not possible'], answer: 1, why: 'Without it, they disappear without a word.' },
  ],

  facts: [
    { sql: 'SELECT count(*) - count(DISTINCT reference) FROM deposits', is: 39 },
    { sql: 'SELECT count(*) FROM deposits WHERE method IS NULL', is: 62 },
    { sql: 'SELECT count(*) FROM trades WHERE fee_idr IS NULL', is: 68 },
    { sql: 'SELECT CAST(round(avg(fee_idr)) AS INTEGER) FROM trades', is: 19539 },
    { sql: 'SELECT count(DISTINCT lower(trim(city))) FROM users', is: 10 },
    { sql: "SELECT count(DISTINCT reference) FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999", is: 2069 },
  ],

  cheats: [
    { title: 'Look for problems', code: 'df.isna().sum()\ndf["city"].value_counts(dropna=False)\ndf.duplicated("reference").sum()', note: 'Look first, then decide.' },
    { title: 'Missing values', code: 'df["method"] = df["method"].fillna("unknown")\ndf = df.dropna(subset=["user_id"])\ndf["age"] = pd.to_numeric(df["age"], errors="coerce")', note: 'Do not fill amounts with 0.' },
    { title: 'Tidy text and duplicates', code: 'df["city"] = df["city"].str.strip().str.title()\ndf = df.sort_values("loaded_at").drop_duplicates("reference", keep="last")', note: 'Save the result back, and sort before you drop.' },
  ],
});
