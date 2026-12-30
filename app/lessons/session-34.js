// Session 34. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Python code stands between ` marks. Keep the spaces at the start of each line: Python needs them.
lesson({
  id: 34, lang: 'python',
  title: 'Charts and cross-checks',
  case: 'One chart for the board',
  goal: 'draw a chart that tells the truth, and prove your number with a second method.',

  files: {
    'from_sql.csv': `month,sql_total
2026-08,321.9
2026-09,432.95
2026-10,531.25
2026-11,425.5
`,
    'from_pandas.csv': `month,py_total
2026-08,321.9
2026-09,432.95
2026-10,531.25
2026-11,428.95
`,
  },

  story: {
    from: 'Sari', role: 'Finance',
    text: 'The board meets on Thursday. I need one chart of our deposits, and I need to know that the numbers in it are right. Last quarter, the chart and the table on the same page did not match.',
    thanks: 'The chart and the table show the same number, and I can say why. That is all I wanted for Thursday.',
  },

  learn: [
    { type: 'text', md: `**matplotlib** is the library for charts. You make an empty chart, put bars or lines on it, and add text.` },
    { type: 'example', title: 'Sign-ups by device', lang: 'python',
      code: `import pandas as pd
import matplotlib.pyplot as plt

users = pd.read_csv("users.csv")
counts = users["device"].value_counts()

fig, ax = plt.subplots(figsize=(6, 3.5))
ax.bar(counts.index, counts.values)
ax.set_title("Most users have an Android phone")
ax.set_ylabel("Users")
plt.show()`,
      steps: [
        ['plt.subplots(…)', 'An empty chart. ax is the area that you draw on. figsize is the width and height.'],
        ['ax.bar(names, values)', 'Bars. Use ax.plot(…) for a line and ax.barh(…) for horizontal bars.'],
        ['ax.set_title(…)', 'Write what the reader should see, not only the topic.'],
        ['ax.set_ylabel(…)', 'What is measured, and in which unit.'],
        ['plt.show()', 'Show the chart.'],
      ] },
    { type: 'text', md: `**Which chart?**

- **Line**: something over time.
- **Bars**: compare groups. Sort them, largest first.
- **A table or one number**: when there are only two or three values.

**Bars must start at 0.** People compare the length of bars. If the axis starts at 400, a small difference looks huge. A line may start higher, if you say so.` },
    { type: 'whatif', title: 'the axis does not start at 0?', lang: 'python',
      ask: 'The numbers never change. How large does the difference between September and October look?',
      template: `import matplotlib.pyplot as plt
months = ["Aug", "Sep", "Oct", "Nov"]
totals = [322, 433, 531, 426]

fig, ax = plt.subplots(figsize=(5, 2.6))
ax.bar(months, totals)
ax.set_ylim({{b}}, 560)
ax.set_title("Deposits, million rupiah")
plt.show()`,
      controls: [{ name: 'b', label: 'The axis starts at', type: 'range', min: 0, max: 300, step: 50, value: 0, unit: 'number' }] },
    { type: 'text', md: `**Today's concept: the cross-check**

One method can be wrong without any sign. Two **independent** methods that give the same number are strong evidence. So calculate the important numbers twice: once in SQL, once in pandas.

If they differ, do not choose the nicer one. Compare them piece by piece, by month or by status, until you find **where** the difference starts. Then the reason is usually one of five:

- duplicates
- test accounts
- status, for example failed deposits
- the timezone
- the currency` },
    { type: 'visual', spec: { kind: 'steps', title: 'Find the month that differs',
      code: `import pandas as pd
a = pd.read_csv("from_sql.csv")
b = pd.read_csv("from_pandas.csv")
both = a.merge(b, on="month")
both["diff"] = both.py_total - both.sql_total
bad = both[both["diff"].abs() > 0.01]`,
      notes: { 3: 'The two totals differ by 3.45 million. But where?', 5: 'Only November is different.', 6: 'Now you search in one month, not in the whole year.' } } },
    { type: 'work', md: `Write the check into the script, as an assert line with the number from SQL. If somebody changes the data or the code next month, the script stops before a wrong chart reaches the board.` },
  ],

  practice: [
    { id: 's34-e1', skill: 'charts', level: 'guided', title: 'A line over time',
      prompt: `Draw the new users of each month as a **line**. Add the title "New users by month" and the y label "Users".`,
      starter: `import pandas as pd
import matplotlib.pyplot as plt

users = pd.read_csv("users.csv", parse_dates=["signed_up_at"])
local = users["signed_up_at"] + pd.Timedelta(hours=7)
monthly = local.dt.strftime("%Y-%m").value_counts().sort_index()

fig, ax = plt.subplots(figsize=(8, 3.5))
ax.____(monthly.index, monthly.values)
ax.set_title(____)
ax.set_ylabel(____)
ax.tick_params(axis="x", rotation=45)
plt.show()`,
      solution: `import pandas as pd
import matplotlib.pyplot as plt

users = pd.read_csv("users.csv", parse_dates=["signed_up_at"])
local = users["signed_up_at"] + pd.Timedelta(hours=7)
monthly = local.dt.strftime("%Y-%m").value_counts().sort_index()

fig, ax = plt.subplots(figsize=(8, 3.5))
ax.plot(monthly.index, monthly.values)
ax.set_title("New users by month")
ax.set_ylabel("Users")
ax.tick_params(axis="x", rotation=45)
plt.show()`,
      tests: `c = _chart()
check("One line", len(c["lines"]), 1)
check("The values of the line", (c["lines"] or [[]])[0], [163, 159, 179, 206, 213, 218, 246, 312, 288, 336, 315, 365])
check("Title", c["title"], "New users by month")
check("Y label", c["ylabel"], "Users")`,
      hints: ['Which function draws a line? It is in the list of steps of the example.', 'ax.plot draws a line. The two texts go in quotes.', 'CODE\nax.plot(monthly.index, monthly.values)\nax.set_title("New users by month")\nax.set_ylabel("…")'],
      why: 'sort_index puts the months in order. value_counts alone would sort by size, and the line would jump back and forth.',
      wrong: [{ code: 'import pandas as pd\nimport matplotlib.pyplot as plt\nusers = pd.read_csv("users.csv", parse_dates=["signed_up_at"])\nlocal = users["signed_up_at"] + pd.Timedelta(hours=7)\nmonthly = local.dt.strftime("%Y-%m").value_counts()\nfig, ax = plt.subplots(figsize=(8, 3.5))\nax.plot(monthly.index, monthly.values)\nax.set_title("New users by month")\nax.set_ylabel("Users")', note: 'the months are not in order' }],
      similar: { prompt: 'Draw the number of trades of each month as a line, with the title "Trades by month" and the y label "Trades". [[traded_at]] is already in Jakarta time.', starter: 'import pandas as pd\nimport matplotlib.pyplot as plt\n\ntrades = pd.read_csv("trades.csv", parse_dates=["traded_at"])\n', solution: 'import pandas as pd\nimport matplotlib.pyplot as plt\n\ntrades = pd.read_csv("trades.csv", parse_dates=["traded_at"])\nmonthly = trades["traded_at"].dt.strftime("%Y-%m").value_counts().sort_index()\nfig, ax = plt.subplots(figsize=(8, 3.5))\nax.plot(monthly.index, monthly.values)\nax.set_title("Trades by month")\nax.set_ylabel("Trades")\nplt.show()', tests: 'import pandas as pd\nc = _chart()\nwant = pd.read_csv("trades.csv")["traded_at"].str[:7].value_counts().sort_index()\ncheck("The values of the line", (c["lines"] or [[]])[0], [float(x) for x in want])\ncheck("Title", c["title"], "Trades by month")\ncheck("Y label", c["ylabel"], "Trades")', why: 'Data first, chart second. Print the data before you draw it.', wrong: [{ code: 'import pandas as pd\nimport matplotlib.pyplot as plt\ntrades = pd.read_csv("trades.csv", parse_dates=["traded_at"])\nmonthly = trades["traded_at"].dt.strftime("%Y-%m").value_counts().sort_index()\nfig, ax = plt.subplots()\nax.plot(monthly.index, monthly.values)', note: 'no title and no label' }] } },

    { id: 's34-e2', skill: 'charts', level: 'supported', title: 'Bars, largest first',
      prompt: `Draw the number of users for each [[signup_channel]] as **bars**, largest first. Show the missing channel as "unknown". Add a title and the y label "Users".`,
      starter: `import pandas as pd
import matplotlib.pyplot as plt

users = pd.read_csv("users.csv")
`,
      solution: `import pandas as pd
import matplotlib.pyplot as plt

users = pd.read_csv("users.csv")
counts = users["signup_channel"].fillna("unknown").value_counts()

fig, ax = plt.subplots(figsize=(8, 3.5))
ax.bar(counts.index, counts.values)
ax.set_title("Organic and paid social bring the most users")
ax.set_ylabel("Users")
plt.show()`,
      tests: `c = _chart()
check("The bars", c["bars"], [823, 773, 653, 346, 218, 187])
check("The axis starts at 0", c["bottom"], 0)
check("It has a title", c["title"] != "", True)
check("Y label", c["ylabel"], "Users")`,
      hints: ['First the numbers: fill the missing channel, then count. value_counts already sorts.', 'After that, the four lines from the lesson: subplots, bar, title, label.', 'CODE\ncounts = users["signup_channel"].fillna("unknown").value_counts()\nfig, ax = plt.subplots(figsize=(8, 3.5))\nax.bar(counts.index, …)\nax.set_title("…")\nax.set_ylabel("Users")'],
      why: 'The title says what the reader should see. It does not say why, because the chart cannot prove that.',
      wrong: [{ code: 'import pandas as pd\nimport matplotlib.pyplot as plt\nusers = pd.read_csv("users.csv")\ncounts = users["signup_channel"].value_counts()\nfig, ax = plt.subplots()\nax.bar(counts.index, counts.values)\nax.set_title("Channels")\nax.set_ylabel("Users")', note: 'the unknown channel is missing' }],
      similar: { prompt: 'Draw the number of deposits for each [[status]] as bars, largest first, with a title and the y label "Deposits".', starter: 'import pandas as pd\nimport matplotlib.pyplot as plt\n\ndeposits = pd.read_csv("deposits.csv")\n', solution: 'import pandas as pd\nimport matplotlib.pyplot as plt\n\ndeposits = pd.read_csv("deposits.csv")\ncounts = deposits["status"].value_counts()\nfig, ax = plt.subplots(figsize=(6, 3.5))\nax.bar(counts.index, counts.values)\nax.set_title("Most deposits are completed")\nax.set_ylabel("Deposits")\nplt.show()', tests: 'c = _chart()\ncheck("The bars", c["bars"], [2243, 200, 94])\ncheck("It has a title", c["title"] != "", True)\ncheck("Y label", c["ylabel"], "Deposits")', why: 'Bars from largest to smallest are easy to read.', wrong: [{ code: 'import pandas as pd\nimport matplotlib.pyplot as plt\ndeposits = pd.read_csv("deposits.csv")\ncounts = deposits["status"].value_counts().sort_index()\nfig, ax = plt.subplots()\nax.bar(counts.index, counts.values)\nax.set_ylabel("Deposits")', note: 'no title' }] } },

    { id: 's34-e3', skill: 'charts', level: 'fix', title: 'A chart that exaggerates',
      says: { from: 'Sari', text: 'The first version looked better and said less. I will take the honest one.' },
      prompt: `Somebody made this for the board. The numbers are correct, but October looks **four times** as high as September. In fact it is 23% higher.

Fix the axis. Then change the title, so that it says how much higher October is: it must contain [[23%]].`,
      starter: `import matplotlib.pyplot as plt
months = ["Sep", "Oct"]
totals = [433, 531]   # million rupiah

fig, ax = plt.subplots(figsize=(5, 3.5))
ax.bar(months, totals)
ax.set_ylim(400, 540)
ax.set_title("Deposits explode in October!")
ax.set_ylabel("Million rupiah")
plt.show()`,
      solution: `import matplotlib.pyplot as plt
months = ["Sep", "Oct"]
totals = [433, 531]   # million rupiah

fig, ax = plt.subplots(figsize=(5, 3.5))
ax.bar(months, totals)
ax.set_ylim(0, 600)
ax.set_title("Deposits were 23% higher in October")
ax.set_ylabel("Million rupiah")
plt.show()`,
      tests: `c = _chart()
check("The axis starts at 0", c["bottom"], 0)
check("The bars", c["bars"], [433, 531])
check("The title contains 23%", "23%" in c["title"], True)`,
      hints: ['Where does the axis start? What does the reader compare?', 'Set the lower limit to 0, or remove the line: bars start at 0 by default.', 'CODE\nax.set_ylim(0, 600)\nax.set_title("Deposits were … higher in October")'],
      why: 'Your reader believes the picture before they read the axis. An honest chart also protects you, because somebody will do the calculation.',
      wrong: [{ code: 'import matplotlib.pyplot as plt\nfig, ax = plt.subplots()\nax.bar(["Sep", "Oct"], [433, 531])\nax.set_ylim(300, 540)\nax.set_title("Deposits were 23% higher in October")', note: 'still not at 0' }],
      similar: { prompt: 'The deposit rate went from 38% to 40%, but the chart makes it look like a jump. Fix the axis, so that it goes from 0 to 100.', starter: 'import matplotlib.pyplot as plt\n\nfig, ax = plt.subplots(figsize=(5, 3.5))\nax.bar(["Before", "After"], [38, 40])\nax.set_ylim(37.5, 40.5)\nax.set_title("Deposit rate")\nax.set_ylabel("Percent")\nplt.show()', solution: 'import matplotlib.pyplot as plt\n\nfig, ax = plt.subplots(figsize=(5, 3.5))\nax.bar(["Before", "After"], [38, 40])\nax.set_ylim(0, 100)\nax.set_title("Deposit rate")\nax.set_ylabel("Percent")\nplt.show()', tests: 'import matplotlib.pyplot as plt\nc = _chart()\ncheck("The axis starts at 0", c["bottom"], 0)\ncheck("The axis ends at 100", float(plt.gca().get_ylim()[1]), 100)', why: 'If the small difference matters, say it in words: "2 points higher".', wrong: [{ code: 'import matplotlib.pyplot as plt\nfig, ax = plt.subplots()\nax.bar(["Before", "After"], [38, 40])\nax.set_ylim(30, 100)', note: 'starts at 30' }] } },

    { id: 's34-e4', skill: 'charts', level: 'supported', lang: 'sql', title: 'Method 1: SQL',
      prompt: `Now the cross-check. This one is **SQL**, to keep it fresh.

Calculate the total of completed IDR deposits in **November 2026, in Jakarta time**. Leave out the amount 999,999,999, and count each [[reference]] once. Call it [[total]].`,
      starter: `SELECT SUM(amount) AS total
FROM (
  SELECT DISTINCT reference, amount
  FROM deposits
  WHERE status = 'completed'
    AND ____
    AND ____
)`,
      solution: `SELECT SUM(amount) AS total
FROM (
  SELECT DISTINCT reference, amount
  FROM deposits
  WHERE status = 'completed'
    AND currency = 'IDR' AND amount <> 999999999
    AND created_at + INTERVAL 7 HOUR >= '2026-11-01'
    AND created_at + INTERVAL 7 HOUR < '2026-12-01'
)`,
      hints: ['The subquery already removes the copies. Which conditions are missing in WHERE?', 'You need the currency, the test amount, and two date conditions on created_at + INTERVAL 7 HOUR.', "CODE\nAND currency = 'IDR' AND amount <> 999999999\nAND created_at + INTERVAL 7 HOUR >= '2026-11-01'\nAND created_at + INTERVAL 7 HOUR < '…'"],
      why: 'Keep this number: 425,500,000. In the next exercise, pandas must give the same.',
      wrong: [{ code: "SELECT SUM(amount) AS total FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 AND created_at + INTERVAL 7 HOUR >= '2026-11-01' AND created_at + INTERVAL 7 HOUR < '2026-12-01'", note: 'the copies are counted twice' }, { code: "SELECT SUM(amount) AS total FROM (SELECT DISTINCT reference, amount FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 AND created_at >= '2026-11-01' AND created_at < '2026-12-01')", note: 'November in UTC' }],
      similar: { prompt: 'The same for **October 2026**: completed, IDR, no test amount, Jakarta time, each reference once. Call it [[total]].', starter: '', solution: "SELECT SUM(amount) AS total\nFROM (\n  SELECT DISTINCT reference, amount\n  FROM deposits\n  WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999\n    AND created_at + INTERVAL 7 HOUR >= '2026-10-01'\n    AND created_at + INTERVAL 7 HOUR < '2026-11-01'\n)", why: 'Only the two dates change.', wrong: [{ code: "SELECT SUM(amount) AS total FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 AND created_at + INTERVAL 7 HOUR >= '2026-10-01' AND created_at + INTERVAL 7 HOUR < '2026-11-01'", note: 'the copies are counted twice' }] } },

    { id: 's34-e5', skill: 'charts', level: 'fix', title: 'Method 2: pandas disagrees',
      prompt: `SQL says **425,500,000** for November. This script does not agree. There are **two** reasons. Find both, and fix [[total]].`,
      starter: `import pandas as pd
d = pd.read_csv("deposits.csv", parse_dates=["created_at"])

d = d[(d["status"] == "completed") & (d["currency"] == "IDR") & (d["amount"] != 999999999)]
nov = d[d["created_at"].dt.strftime("%Y-%m") == "2026-11"]
total = nov["amount"].sum()
print(f"pandas: {total:,}")
print(f"SQL:    {425500000:,}")`,
      solution: `import pandas as pd
d = pd.read_csv("deposits.csv", parse_dates=["created_at"])

d = d.sort_values("loaded_at").drop_duplicates("reference")
d = d[(d["status"] == "completed") & (d["currency"] == "IDR") & (d["amount"] != 999999999)]
d["local"] = d["created_at"] + pd.Timedelta(hours=7)
nov = d[d["local"].dt.strftime("%Y-%m") == "2026-11"]
total = nov["amount"].sum()
print(f"pandas: {total:,}")
print(f"SQL:    {425500000:,}")`,
      tests: `check("total", total, 425500000)
check("The number is calculated, not typed", "total = 425500000" not in _code.replace("_", ""), True)`,
      hints: ['Go through the list of five usual reasons. Which ones does the script already deal with?', 'Status, currency and test accounts are fine. Duplicates and the timezone are missing.', 'CODE\nd = d.drop_duplicates("reference")\nd["local"] = d["created_at"] + pd.Timedelta(hours=…)\nnov = d[d["local"]…]'],
      why: 'Fix one thing at a time, and look at the difference after each step. If it gets smaller, you are on the right way.',
      wrong: [{ code: 'import pandas as pd\nd = pd.read_csv("deposits.csv", parse_dates=["created_at"])\nd = d.drop_duplicates("reference")\nd = d[(d["status"] == "completed") & (d["currency"] == "IDR") & (d["amount"] != 999999999)]\nnov = d[d["created_at"].dt.strftime("%Y-%m") == "2026-11"]\ntotal = nov["amount"].sum()', note: 'the timezone is still wrong' }, { code: 'import pandas as pd\nd = pd.read_csv("deposits.csv", parse_dates=["created_at"])\nd = d[(d["status"] == "completed") & (d["currency"] == "IDR") & (d["amount"] != 999999999)]\nd["local"] = d["created_at"] + pd.Timedelta(hours=7)\ntotal = d[d["local"].dt.strftime("%Y-%m") == "2026-11"]["amount"].sum()', note: 'the copies are still there' }],
      similar: { prompt: 'SQL says that **2,969** real users signed up in 2026. This script says 2,985. Fix [[n]].', starter: 'import pandas as pd\nusers = pd.read_csv("users.csv")\n\nreal = users[~users["is_test"]]\nn = len(real)\nprint(n)', solution: 'import pandas as pd\nusers = pd.read_csv("users.csv")\n\nreal = users[~users["email"].str.endswith("@kancil.test")]\nn = len(real)\nprint(n)', tests: 'check("n", n, 2969)\ncheck("The number is calculated, not typed", "n = 2969" not in _code, True)', why: 'The flag misses 16 test accounts. The email finds them all.', wrong: [{ code: 'import pandas as pd\nusers = pd.read_csv("users.csv")\nreal = users[~users["is_test"]].dropna()\nn = len(real)', note: 'removes other people' }] } },
  ],

  apply: {
    exercise: { id: 's34-a1', skill: 'charts', level: 'independent', title: 'The chart for the board',
      says: { from: 'Sari', text: 'Rp3,607,150,000 in the chart, in the table and in my books.' },
      prompt: `Make the chart for Sari: the deposits of each month of 2026, in **million rupiah**.

- Clean data: each [[reference]] once, completed, IDR, without 999,999,999. Months in Jakarta time.
- Save the totals in **rupiah** as [[monthly]], a table with [[month]] and [[total]].
- Add an assert that the sum of all months is 3,607,150,000, the number from SQL.
- Draw **bars** with the totals in millions, a title, and the y label "Million rupiah".`,
      starter: `import pandas as pd
import matplotlib.pyplot as plt

d = pd.read_csv("deposits.csv", parse_dates=["created_at"])
`,
      solution: `import pandas as pd
import matplotlib.pyplot as plt

d = pd.read_csv("deposits.csv", parse_dates=["created_at"])
d = d.sort_values("loaded_at").drop_duplicates("reference")
d = d[(d["status"] == "completed") & (d["currency"] == "IDR") & (d["amount"] != 999999999)]
d["month"] = (d["created_at"] + pd.Timedelta(hours=7)).dt.strftime("%Y-%m")
monthly = d.groupby("month", as_index=False).agg(total=("amount", "sum"))
assert monthly["total"].sum() == 3607150000

fig, ax = plt.subplots(figsize=(8, 3.5))
ax.bar(monthly["month"].str[5:], monthly["total"] / 1000000)
ax.set_title("Deposits in 2026 were highest in October")
ax.set_ylabel("Million rupiah")
plt.show()`,
      table: 'monthly',
      tests: `c = _chart()
check("12 bars", len(c["bars"]), 12)
check("October, in millions", round(c["bars"][9], 2) if len(c["bars"]) == 12 else None, 531.25)
check("The axis starts at 0", c["bottom"], 0)
check("It has a title", c["title"] != "", True)
check("Y label", c["ylabel"], "Million rupiah")
check("It has an assert line", any(l.strip().startswith("assert ") for l in _code.split("\\n")), True)`,
      hints: ['Four parts: clean, group by month, check, draw. Run after every part.', 'The cleaning is the same as in exercise 5. Divide by 1,000,000 only in the line that draws the bars.', 'CODE\nd = d.drop_duplicates("reference")\nd = d[…]\nd["month"] = (d["created_at"] + pd.Timedelta(hours=7)).dt.strftime("%Y-%m")\nmonthly = d.groupby("month", as_index=False).agg(total=("amount", "sum"))\nassert monthly["total"].sum() == …\nfig, ax = plt.subplots(figsize=(8, 3.5))\nax.bar(monthly["month"], monthly["total"] / 1000000)\n…'],
      why: 'The chart, the table and SQL now show the same number, and the script proves it every time.',
      wrong: [{ code: 'import pandas as pd\nimport matplotlib.pyplot as plt\nd = pd.read_csv("deposits.csv", parse_dates=["created_at"])\nd = d.sort_values("loaded_at").drop_duplicates("reference")\nd = d[(d["status"] == "completed") & (d["currency"] == "IDR") & (d["amount"] != 999999999)]\nd["month"] = d["created_at"].dt.strftime("%Y-%m")\nmonthly = d.groupby("month", as_index=False).agg(total=("amount", "sum"))\nassert monthly["total"].sum() == 3607150000\nfig, ax = plt.subplots()\nax.bar(monthly["month"], monthly["total"] / 1000000)\nax.set_title("Deposits")\nax.set_ylabel("Million rupiah")', note: 'the year is right, but the months are in UTC' }],
      similar: { prompt: 'Draw the new real users (no email ending in "@kancil.test") of each month in Jakarta time as bars. Save [[monthly]] with [[month]] and [[new_users]], and add an assert that they sum to 2,969. Add a title and the y label "Users".', starter: 'import pandas as pd\nimport matplotlib.pyplot as plt\n', solution: 'import pandas as pd\nimport matplotlib.pyplot as plt\n\nu = pd.read_csv("users.csv", parse_dates=["signed_up_at"])\nu = u[~u["email"].str.endswith("@kancil.test")].copy()\nu["month"] = (u["signed_up_at"] + pd.Timedelta(hours=7)).dt.strftime("%Y-%m")\nmonthly = u.groupby("month", as_index=False).agg(new_users=("user_id", "size"))\nassert monthly["new_users"].sum() == 2969\n\nfig, ax = plt.subplots(figsize=(8, 3.5))\nax.bar(monthly["month"].str[5:], monthly["new_users"])\nax.set_title("New users grew through 2026")\nax.set_ylabel("Users")\nplt.show()', table: 'monthly', tests: 'c = _chart()\ncheck("12 bars", len(c["bars"]), 12)\ncheck("It has a title", c["title"] != "", True)\ncheck("Y label", c["ylabel"], "Users")', why: 'The sum catches missing rows, but not rows in the wrong month. For that, compare month by month.', wrong: [{ code: 'import pandas as pd\nimport matplotlib.pyplot as plt\nu = pd.read_csv("users.csv", parse_dates=["signed_up_at"])\nu["month"] = (u["signed_up_at"] + pd.Timedelta(hours=7)).dt.strftime("%Y-%m")\nmonthly = u.groupby("month", as_index=False).agg(new_users=("user_id", "size"))\nfig, ax = plt.subplots()\nax.bar(monthly["month"], monthly["new_users"])\nax.set_title("x")\nax.set_ylabel("Users")', note: 'test accounts are included' }] } },
    explain: {
      prompt: `Sari asks: "How do you know that this chart is right?" Answer in 3 sentences: what you checked, how, and what could still be wrong.`,
      model: `I calculated the total in SQL and again in pandas, and both give Rp3,607,150,000. Each payment is counted once, test accounts and failed deposits are out, and the months follow Jakarta time. What can still change: some deposits reach our table a few days late, so the last days of December may grow a little, and deposits in US dollars are not in this chart.` },
  },

  recall: [
    { id: 's34-r1', skill: 'charts', q: 'Which chart fits "deposits by month"?', options: ['A pie chart', 'A line or bars in time order', 'Bars, largest first'], answer: 1, why: 'Time goes from left to right.' },
    { id: 's34-r2', skill: 'charts', q: 'Where must the axis of a bar chart start?', options: ['At 0', 'At the smallest value', 'It does not matter'], answer: 0, why: 'People compare the length of the bars.' },
    { id: 's34-r3', skill: 'charts', q: 'SQL and pandas give different totals. What do you do first?', options: ['Use the higher one', 'Compare them by month or status, to find where they differ', 'Take the average'], answer: 1, why: 'A small area is easier to search.' },
    { id: 's34-r4', skill: 'charts', q: 'Two methods give the same number. Is it proven?', options: ['Yes, always', 'It is strong evidence, if the methods are independent'], answer: 1, why: 'If you copy the same wrong rule into both, both are wrong.' },
    { id: 's34-r5', skill: 'charts', q: 'What makes a good chart title?', options: ['The name of the table', 'What the reader should see, with the number', 'The date'], answer: 1, why: '"Deposits were 23% higher in October" says more than "Deposits".' },
  ],

  facts: [
    { sql: "SELECT sum(amount)::BIGINT::DOUBLE FROM (SELECT DISTINCT reference, amount FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 AND strftime(created_at + INTERVAL 7 HOUR, '%m') = '11')", is: 425500000 },
    { sql: "SELECT sum(amount)::BIGINT::DOUBLE FROM (SELECT DISTINCT reference, amount FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999)", is: 3607150000 },
    { py: 'round(100 * (531.25 / 432.95 - 1))', is: 23 },
    { sql: "SELECT count(*) FROM users WHERE email LIKE '%@kancil.test' AND NOT is_test", is: 16 },
  ],

  cheats: [
    { title: 'A chart', code: 'import matplotlib.pyplot as plt\nfig, ax = plt.subplots(figsize=(8, 3.5))\nax.bar(names, values)      # or ax.plot(x, y)\nax.set_title("What the reader should see")\nax.set_ylabel("Unit")\nplt.show()', note: 'Bars start at 0. Time goes from left to right.' },
    { title: 'Cross-check', code: 'assert monthly["total"].sum() == 3607150000   # from SQL', note: 'If two methods differ, check: duplicates, test accounts, status, timezone, currency.' },
  ],
});
