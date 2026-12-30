// Session 38. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Python code stands between ` marks. Keep the spaces at the start of each line: Python needs them.
lesson({
  id: 38, lang: 'python',
  title: 'SQL from Python',
  case: 'What the auditors received',
  goal: 'run a query from Python, and write one complete script that checks its result before it saves it.',

  files: { 'mini.csv': `reference,user_id,amount
PAY-1,7,500
PAY-2,8,200
PAY-2,8,200
PAY-3,7,300
` },

  story: {
    from: 'Sari', role: 'Finance',
    text: 'I love the monthly report. But last month the file had twelve payments in it twice, and I sent it to the auditors. Can the script refuse to save a file that is wrong?',
    thanks: 'A script that says no. I trust it more than one that always says yes.',
  },

  learn: [
    { type: 'text', md: `So far, SQL and Python were two separate tools. Today you use them **together**: SQL picks the data, and Python checks it, finishes it and saves it.

Here you use **DuckDB**, the same database that runs your SQL in this app. It can read CSV files directly: the file name in quotes takes the place of the table name.` },
    { type: 'example', title: 'A query inside Python', lang: 'python',
      code: `import duckdb

sql = """
SELECT method, COUNT(*) AS deposits, SUM(amount) AS total
FROM 'deposits.csv'
WHERE status = 'completed' AND currency = 'IDR'
GROUP BY method
ORDER BY total DESC
"""
df = duckdb.sql(sql).df()
df`,
      steps: [
        ['"""…"""', 'Three quotes start and end a text with several lines.'],
        ["FROM 'deposits.csv'", 'The file is the table.'],
        ['duckdb.sql(sql)', 'Run the query.'],
        ['.df()', 'Give me the result as a pandas DataFrame.'],
      ] },
    { type: 'text', md: `**At work, with BigQuery**

Only the lines around the SQL change. Ask your data team how you get access:

CODE
from google.cloud import bigquery
client = bigquery.Client()
df = client.query(sql).to_dataframe()
ENDCODE

The table name also changes, for example [[FROM \`project.dataset.deposits\`]]. Remember that BigQuery charges for the data that a query reads, so select only the columns you need.` },
    { type: 'text', md: `**Values that change**

Do not build the query by gluing a value into the text. Put a [[?]] in the SQL, and give the value separately. It is safer, and quotes and dates come out right:

CODE
sql = "SELECT * FROM 'users.csv' WHERE city = ?"
df = duckdb.execute(sql, ["Medan"]).df()
ENDCODE

This is called a **parameter**. In BigQuery you write [[@city]] in place of the question mark.` },
    { type: 'text', md: `**Today's concept: check before you save**

A complete script has four parts, always in this order:

1. **Settings** at the top: the month, the file names
2. **Get** the data, with SQL
3. **Check** it. If something is wrong, stop
4. **Save** the file

An assert can say what is wrong. The text after the comma is shown when it stops:

CODE
assert not df["reference"].duplicated().any(), "The same payment appears twice"` },
    { type: 'visual', spec: { kind: 'steps', title: 'Three checks before saving',
      code: `import duckdb
sql = "SELECT DISTINCT * FROM 'mini.csv'"
df = duckdb.sql(sql).df()
twice = df["reference"].duplicated().any()
empty = df["amount"].isna().any()
rows = len(df)
assert not twice
assert not empty
assert rows > 0
df.to_csv("clean.csv", index=False)`,
      notes: { 3: 'DISTINCT removed the second PAY-2.', 7: 'All is well, so nothing happens and the script goes on.', 10: 'Python gets here only if every check passed.' } } },
    { type: 'whatif', title: 'the query forgets DISTINCT?', lang: 'python',
      ask: 'When does the script refuse to save? Would you have noticed the mistake without the check?',
      template: `import duckdb
df = duckdb.sql("SELECT {{d}} * FROM 'mini.csv'").df()

{{c}}
df.to_csv("clean.csv", index=False)
print("Saved", len(df), "rows, total", df["amount"].sum())`,
      controls: [
        { name: 'd', label: 'Query', type: 'choice', value: 'DISTINCT', options: [{ label: 'with DISTINCT', value: 'DISTINCT' }, { label: 'without', value: '' }] },
        { name: 'c', label: 'Check', type: 'choice', value: 'if df["reference"].duplicated().any():\n    raise SystemExit("Not saved: a payment appears twice")', options: [{ label: 'stop if a payment appears twice', value: 'if df["reference"].duplicated().any():\n    raise SystemExit("Not saved: a payment appears twice")' }, { label: 'no check', value: '# no check' }] },
      ] },
    { type: 'work', md: `Good checks are boring: is the key unique? Are there rows? Is anything missing? Is the total close to last month's? Four lines, once, and they work every month, also when you are on holiday.` },
  ],

  practice: [
    { id: 's38-e1', skill: 'files', level: 'guided', title: 'Your first query from Python',
      prompt: `With SQL, count the users for each [[device]], as [[users]]. Save the result as the DataFrame [[df]].`,
      starter: `import duckdb

sql = """
SELECT ____, ____ AS users
FROM '____'
GROUP BY ____
"""
df = duckdb.sql(____).df()
df`,
      solution: `import duckdb

sql = """
SELECT device, COUNT(*) AS users
FROM 'users.csv'
GROUP BY device
"""
df = duckdb.sql(sql).df()
df`,
      table: 'df',
      hints: ['The SQL is the same as in session 6. What stands in the place of the table name?', "The file name goes in single quotes: 'users.csv'. Then give the variable sql to duckdb.sql.", "CODE\nSELECT device, COUNT(*) AS users\nFROM 'users.csv'\nGROUP BY …\n…\ndf = duckdb.sql(sql).df()"],
      why: 'From here on, df is a normal pandas table.',
      wrong: [{ code: 'import duckdb\ndf = duckdb.sql("SELECT device, city, COUNT(*) AS users FROM \'users.csv\' GROUP BY device, city").df()', note: 'grouped by city too' }],
      similar: { prompt: 'With SQL, calculate the number of trades and the sum of [[fee_idr]] for each [[side]], as [[trades]] and [[fees]]. Save the result as [[df]].', starter: 'import duckdb\n', solution: 'import duckdb\nsql = """\nSELECT side, COUNT(*) AS trades, SUM(fee_idr) AS fees\nFROM \'trades.csv\'\nGROUP BY side\n"""\ndf = duckdb.sql(sql).df()', table: 'df', why: 'Any SQL that you know works here too.', wrong: [{ code: 'import duckdb\ndf = duckdb.sql("SELECT side, COUNT(fee_idr) AS trades, SUM(fee_idr) AS fees FROM \'trades.csv\' GROUP BY side").df()', note: 'skips trades without a fee' }] } },

    { id: 's38-e2', skill: 'files', level: 'supported', title: 'A function with a parameter',
      prompt: `Write a function [[users_in(city)]]. It returns the **number** of users whose [[city]] is exactly this text. Use a [[?]] in the SQL.

A result with one value: [[duckdb.execute(sql, [city]).fetchone()[0]]] gives the value itself.`,
      starter: `import duckdb

def users_in(city):
    sql = "SELECT COUNT(*) FROM 'users.csv' WHERE ____"
    return ____

print(users_in("Medan"))`,
      solution: `import duckdb

def users_in(city):
    sql = "SELECT COUNT(*) FROM 'users.csv' WHERE city = ?"
    return duckdb.execute(sql, [city]).fetchone()[0]

print(users_in("Medan"))`,
      tests: `check('users_in("Medan")', users_in("Medan"), 255)
check('users_in("Denpasar")', users_in("Denpasar"), 156)
check("A name with a quote does not break it", users_in("Ma'rang"), 0)
check("It uses a ?", "?" in _code, True)`,
      hints: ['Where does the ? stand, and where does the value come from?', 'Write WHERE city = ? without quotes around the question mark. The list [city] fills it.', "CODE\n    sql = \"SELECT COUNT(*) FROM 'users.csv' WHERE city = ?\"\n    return duckdb.execute(sql, [city]).…"],
      why: "With an f-string, a name such as Ma'rang would break the query, and a stranger could even slip in SQL of their own. That attack has a name: SQL injection. Parameters prevent it.",
      wrong: [{ code: 'import duckdb\ndef users_in(city):\n    # ?\n    return duckdb.sql(f"SELECT COUNT(*) FROM \'users.csv\' WHERE city = \'{city}\'").fetchone()[0]', note: 'a quote in the name breaks it' }],
      similar: { prompt: 'Write [[large_deposits(limit)]]. It returns the number of **completed** deposits in **IDR** with an [[amount]] of at least [[limit]]. Use a [[?]].', starter: 'import duckdb\n', solution: 'import duckdb\n\ndef large_deposits(limit):\n    sql = "SELECT COUNT(*) FROM \'deposits.csv\' WHERE status = \'completed\' AND currency = \'IDR\' AND amount >= ?"\n    return duckdb.execute(sql, [limit]).fetchone()[0]', tests: 'import pandas as pd\n_d = pd.read_csv("deposits.csv")\n_d = _d[(_d["status"] == "completed") & (_d["currency"] == "IDR")]\nfor n in (1000000, 10000000):\n    check(f"large_deposits({n})", large_deposits(n), int((_d["amount"] >= n).sum()))\ncheck("It uses a ?", "?" in _code, True)', why: 'Numbers work in the same way. The database takes care of the type.', wrong: [{ code: 'import duckdb\ndef large_deposits(limit):\n    sql = "SELECT COUNT(*) FROM \'deposits.csv\' WHERE amount >= ?"\n    return duckdb.execute(sql, [limit]).fetchone()[0]', note: 'every status and currency' }] } },

    { id: 's38-e3', skill: 'files', level: 'fix', title: 'The file for the auditors',
      says: { from: 'Sari', text: 'So it would have stopped before I sent anything. I wish we had had this last month.' },
      prompt: `This script saves the completed IDR deposits of November (Jakarta time) to [[november.csv]], without looking at them. Some payments are in it twice.

1. Add an **assert** before the last line, that no [[reference]] is duplicated. Run it: the script now stops.
2. Fix the **query**, so that the check passes. All copies are identical in the four columns.`,
      starter: `import duckdb

sql = """
SELECT reference, user_id, amount, method
FROM 'deposits.csv'
WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999
  AND strftime(created_at + INTERVAL 7 HOUR, '%Y-%m') = '2026-11'
"""
df = duckdb.sql(sql).df()

df.to_csv("november.csv", index=False)
print(len(df), "rows saved")`,
      solution: `import duckdb

sql = """
SELECT DISTINCT reference, user_id, amount, method
FROM 'deposits.csv'
WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999
  AND strftime(created_at + INTERVAL 7 HOUR, '%Y-%m') = '2026-11'
"""
df = duckdb.sql(sql).df()
assert not df["reference"].duplicated().any(), "The same payment appears twice"

df.to_csv("november.csv", index=False)
print(len(df), "rows saved")`,
      table: 'df',
      tests: `import os
check("The file november.csv exists", os.path.exists("november.csv"), True)
_lines_of_code = [l.strip() for l in _code.split("\\n")]
check("It has an assert about duplicates", any(l.startswith("assert") and ("duplicated" in l or "nunique" in l or "is_unique" in l) for l in _lines_of_code), True)
_a = [i for i, l in enumerate(_lines_of_code) if l.startswith("assert")]
_s = [i for i, l in enumerate(_lines_of_code) if "to_csv" in l]
check("The assert comes before saving", bool(_a and _s and _a[0] < _s[0]), True)`,
      hints: ['The lesson has the assert line that you need. Where must it stand, so that a wrong file is never saved?', 'After df is ready and before to_csv. For the query: one word after SELECT removes identical rows.', 'CODE\nSELECT DISTINCT reference, user_id, amount, method\n…\nassert not df["reference"].duplicated().any(), "The same payment appears twice"'],
      why: 'First you made the problem visible, then you fixed it. The check stays in the script for next month.',
      wrong: [{ code: 'import duckdb\nsql = "SELECT DISTINCT reference, user_id, amount, method FROM \'deposits.csv\' WHERE status = \'completed\' AND currency = \'IDR\' AND amount <> 999999999 AND strftime(created_at + INTERVAL 7 HOUR, \'%Y-%m\') = \'2026-11\'"\ndf = duckdb.sql(sql).df()\ndf.to_csv("november.csv", index=False)\nassert not df["reference"].duplicated().any()', note: 'checks only after saving' }, { code: 'import duckdb\nsql = "SELECT reference, user_id, amount, method FROM \'deposits.csv\' WHERE status = \'completed\' AND currency = \'IDR\' AND amount <> 999999999 AND strftime(created_at + INTERVAL 7 HOUR, \'%Y-%m\') = \'2026-11\'"\ndf = duckdb.sql(sql).df()\nassert not df["reference"].duplicated().any()\ndf.to_csv("november.csv", index=False)', note: 'the query is not fixed, so the script stops', error: true }],
      similar: { prompt: 'This saves one row for each user in [[kyc]], but users with several submissions appear several times. Add an assert that [[user_id]] is not duplicated, and fix the query: keep the **latest** submission ([[QUALIFY ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY submitted_at DESC) = 1]]).', starter: 'import duckdb\n\nsql = """\nSELECT user_id, status\nFROM \'kyc.csv\'\n"""\ndf = duckdb.sql(sql).df()\n\ndf.to_csv("latest_kyc.csv", index=False)', solution: 'import duckdb\n\nsql = """\nSELECT user_id, status\nFROM \'kyc.csv\'\nQUALIFY ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY submitted_at DESC) = 1\n"""\ndf = duckdb.sql(sql).df()\nassert not df["user_id"].duplicated().any(), "A user appears twice"\n\ndf.to_csv("latest_kyc.csv", index=False)', table: 'df', tests: 'check("It has an assert line", any(l.strip().startswith("assert") for l in _code.split("\\n")), True)', why: 'DISTINCT would not help here, because the rows of one user differ.', wrong: [{ code: 'import duckdb\ndf = duckdb.sql("SELECT DISTINCT user_id, status FROM \'kyc.csv\'").df()\nassert len(df) > 0\ndf.to_csv("latest_kyc.csv", index=False)', note: 'users with two different statuses are still there twice' }] } },

    { id: 's38-e4', skill: 'files', level: 'supported', title: 'SQL first, pandas after',
      prompt: `Do the heavy part in SQL: one row for each [[user_id]] in [[trades]], with [[trades]] (the number of trades).

Then, in pandas, add a column [[group]]: "one" for exactly 1 trade, and "several" for more. Save the number of users in each group as [[result]], with [[group]] and [[users]].`,
      starter: `import duckdb

per_user = duckdb.sql("""

""").df()
`,
      solution: `import duckdb

per_user = duckdb.sql("""
SELECT user_id, COUNT(*) AS trades
FROM 'trades.csv'
GROUP BY user_id
""").df()

per_user["group"] = "several"
per_user.loc[per_user["trades"] == 1, "group"] = "one"
result = per_user.groupby("group", as_index=False).agg(users=("user_id", "size"))
result`,
      table: 'result',
      hints: ['Two parts. Print per_user after the first one: it should have one row for each user.', 'First set the whole column to "several". Then change the rows with one trade: per_user.loc[condition, "group"] = "one".', 'CODE\nper_user["group"] = "several"\nper_user.loc[per_user["trades"] == 1, "group"] = "one"\nresult = per_user.groupby("group", as_index=False).agg(users=(…))'],
      why: '[[.loc[rows, column]]] changes only the chosen rows. You could also do all of it in SQL with CASE. Use the tool that you can read more easily.',
      wrong: [{ code: 'import duckdb\nper_user = duckdb.sql("SELECT user_id, COUNT(*) AS trades FROM \'trades.csv\' GROUP BY user_id").df()\nper_user["group"] = "several"\nper_user.loc[per_user["trades"] <= 2, "group"] = "one"\nresult = per_user.groupby("group", as_index=False).agg(users=("user_id", "size"))', note: 'two trades count as one' }],
      similar: { prompt: 'With SQL, count the submissions of each user in [[kyc]] as [[n]]. In pandas, save the number of users with more than one submission as [[repeaters]].', starter: 'import duckdb\n', solution: 'import duckdb\nper_user = duckdb.sql("SELECT user_id, COUNT(*) AS n FROM \'kyc.csv\' GROUP BY user_id").df()\nrepeaters = len(per_user[per_user["n"] > 1])', tests: 'import pandas as pd\ncheck("repeaters", repeaters, int((pd.read_csv("kyc.csv")["user_id"].value_counts() > 1).sum()))', why: 'One row for each user, then a filter.', wrong: [{ code: 'import duckdb\nper_user = duckdb.sql("SELECT user_id, COUNT(*) AS n FROM \'kyc.csv\' GROUP BY user_id").df()\nrepeaters = per_user["n"].sum()', note: 'counts submissions' }] } },
  ],

  apply: {
    exercise: { id: 's38-a1', skill: 'files', level: 'independent', title: 'The complete monthly report',
      says: { from: 'Tito', text: 'This is a real tool now. Save it, and next month you only press Run.' },
      prompt: `Write the whole script for Sari, with the four parts.

1. **Settings**: [[MONTH = "2026-10"]] at the top.
2. **Get**: with SQL and a parameter, the completed IDR deposits of that month in Jakarta time, without 999,999,999, each reference once. Save [[method]] (missing: "unknown"), [[deposits]] and [[total]] for each method as [[report]].
3. **Check**: assert that [[report]] has rows, and that no [[method]] is missing.
4. **Save**: the file must have the month in its name: [[report_2026-10.csv]].

The rest of the script must work for another month, too.`,
      starter: `import duckdb

# 1. Settings
MONTH = "2026-10"

# 2. Get

# 3. Check

# 4. Save
`,
      solution: `import duckdb

# 1. Settings
MONTH = "2026-10"

# 2. Get
sql = """
WITH one_each AS (
  SELECT DISTINCT reference, method, amount
  FROM 'deposits.csv'
  WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999
    AND strftime(created_at + INTERVAL 7 HOUR, '%Y-%m') = ?
)
SELECT COALESCE(method, 'unknown') AS method, COUNT(*) AS deposits, SUM(amount) AS total
FROM one_each
GROUP BY 1
"""
report = duckdb.execute(sql, [MONTH]).df()

# 3. Check
assert len(report) > 0, "No deposits in this month"
assert report["method"].notna().all(), "A method is missing"

# 4. Save
report.to_csv(f"report_{MONTH}.csv", index=False)
print(f"Saved report_{MONTH}.csv, total Rp{report['total'].sum():,.0f}")`,
      table: 'report',
      tests: `import os
check("The file report_2026-10.csv exists", os.path.exists("report_2026-10.csv"), True)
check("At least two assert lines", sum(l.strip().startswith("assert") for l in _code.split("\\n")) >= 2, True)
_e = {}
exec(_code.replace('"2026-10"', '"2026-03"', 1), _e)
check("With March, the total changes too", int(_e["report"]["total"].sum()), 181900000)
check("With March, the file has another name", os.path.exists("report_2026-03.csv"), True)`,
      hints: ['Start with part 2, and look at report before you go on. You have every piece from this session.', 'A CTE with SELECT DISTINCT removes the copies. The second query groups it. The month is the ? in the first one.', "CODE\nWITH one_each AS (\n  SELECT DISTINCT reference, method, amount\n  FROM 'deposits.csv'\n  WHERE … AND strftime(created_at + INTERVAL 7 HOUR, '%Y-%m') = ?\n)\nSELECT COALESCE(method, 'unknown') AS method, COUNT(*) AS deposits, SUM(amount) AS total\nFROM one_each GROUP BY 1"],
      why: 'October is 531,250,000, the same as in your chart from session 34. To use the script like a real one, copy it into the Playground and choose "Save script". Next time, open the file there and change the month.',
      wrong: [{ code: 'import duckdb\nMONTH = "2026-10"\nsql = "SELECT COALESCE(method, \'unknown\') AS method, COUNT(*) AS deposits, SUM(amount) AS total FROM \'deposits.csv\' WHERE status = \'completed\' AND currency = \'IDR\' AND amount <> 999999999 AND strftime(created_at + INTERVAL 7 HOUR, \'%Y-%m\') = ? GROUP BY 1"\nreport = duckdb.execute(sql, [MONTH]).df()\nassert len(report) > 0\nassert report["method"].notna().all()\nreport.to_csv(f"report_{MONTH}.csv", index=False)', note: 'the copies are counted twice' }, { code: 'import duckdb\nMONTH = "2026-10"\nsql = "WITH o AS (SELECT DISTINCT reference, method, amount FROM \'deposits.csv\' WHERE status = \'completed\' AND currency = \'IDR\' AND amount <> 999999999 AND strftime(created_at + INTERVAL 7 HOUR, \'%Y-%m\') = \'2026-10\') SELECT COALESCE(method, \'unknown\') AS method, COUNT(*) AS deposits, SUM(amount) AS total FROM o GROUP BY 1"\nreport = duckdb.sql(sql).df()\nassert len(report) > 0\nassert report["method"].notna().all()\nreport.to_csv("report_2026-10.csv", index=False)', note: 'the month is typed in, so it works only for October' }],
      similar: { prompt: 'Write a script with [[CAMPAIGN = 8]] at the top. With SQL and a parameter, count [[sends]] and [[opened]] for this [[campaign_id]] in [[push_sends]], as [[report]] (one row). Assert that there is at least one send, and save [[campaign_8.csv]], with the number from CAMPAIGN in the name.', starter: 'import duckdb\n\nCAMPAIGN = 8\n', solution: 'import duckdb\n\nCAMPAIGN = 8\n\nsql = """\nSELECT COUNT(*) AS sends, COUNT(opened_at) AS opened\nFROM \'push_sends.csv\'\nWHERE campaign_id = ?\n"""\nreport = duckdb.execute(sql, [CAMPAIGN]).df()\nassert report["sends"][0] > 0, "No sends for this campaign"\nreport.to_csv(f"campaign_{CAMPAIGN}.csv", index=False)', table: 'report', tests: 'import os\ncheck("The file campaign_8.csv exists", os.path.exists("campaign_8.csv"), True)\n_e = {}\nexec(_code.replace("CAMPAIGN = 8", "CAMPAIGN = 6", 1), _e)\ncheck("With campaign 6", int(_e["report"]["sends"][0]), 520)', why: 'Without the assert, a wrong number would give you a tidy file with 0 in it.', wrong: [{ code: 'import duckdb\nCAMPAIGN = 8\nreport = duckdb.sql("SELECT COUNT(*) AS sends, COUNT(opened_at) AS opened FROM \'push_sends.csv\' WHERE campaign_id = 8").df()\nreport.to_csv("campaign_8.csv", index=False)', note: 'works only for campaign 8' }] } },
    explain: {
      prompt: `Tell Sari in 3 sentences what your script does before it saves the file, and what she will see if something is wrong.`,
      model: `Before it saves anything, the script checks that there are deposits in the month, that each payment appears only once, and that no payment method is missing. If one of these is not true, it stops and says which one, and there is no new file. So if you receive a file, it has passed all the checks, and if you do not, you know what to ask me.` },
  },

  recall: [
    { id: 's38-r1', skill: 'files', q: 'Where do the checks belong in a script?', options: ['After saving', 'Before saving', 'In another file'], answer: 1, why: 'So that a wrong file is never written.' },
    { id: 's38-r2', skill: 'files', q: 'What does .df() do after duckdb.sql(…)?', options: ['Deletes the file', 'Gives the result as a pandas DataFrame', 'Draws a chart'], answer: 1, why: 'In BigQuery it is .to_dataframe().' },
    { id: 's38-r3', skill: 'files', q: 'Why a ? in the SQL, and not an f-string?', options: ['It is shorter', 'It is safer, and quotes and dates come out right', 'f-strings do not work with SQL'], answer: 1, why: 'The value can never change the query itself.' },
    { id: 's38-r4', skill: 'files', q: 'Why put the month at the top of the script?', options: ['Python requires it', 'You change one line, and the rest follows', 'It runs faster'], answer: 1, why: 'And a reader sees at once what can be changed.' },
    { id: 's38-r5', skill: 'files', q: 'The assert stops your script. What now?', options: ['Remove the assert', 'Find out why it is not true, and fix the cause', 'Run it again'], answer: 1, why: 'It is doing its job.' },
  ],

  facts: [
    { sql: "SELECT sum(amount)::BIGINT::DOUBLE FROM (SELECT DISTINCT reference, amount FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 AND strftime(created_at + INTERVAL 7 HOUR, '%m') = '10')", is: 531250000 },
  ],

  cheats: [
    { title: 'SQL from Python', code: 'import duckdb\ndf = duckdb.sql("SELECT * FROM \'users.csv\'").df()\ndf = duckdb.execute("SELECT * FROM \'users.csv\' WHERE city = ?", ["Medan"]).df()', note: 'BigQuery: client.query(sql).to_dataframe(), with @city as the parameter.' },
    { title: 'A complete script', code: '# 1. Settings\n# 2. Get the data\n# 3. Check it\nassert len(df) > 0, "No rows"\nassert not df["reference"].duplicated().any(), "Duplicates"\n# 4. Save it\ndf.to_csv(f"report_{MONTH}.csv", index=False)', note: 'Check before you save.' },
  ],
});
