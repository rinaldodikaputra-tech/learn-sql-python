// Session 45. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Python code stands between ` marks. Keep the spaces at the start of each line: Python needs them.
lesson({
  id: 45, lang: 'python',
  title: 'Checking the numbers',
  case: 'One reminder, two totals',
  goal: 'find out why two numbers disagree, person by person, and write checks that stop a wrong table.',

  // Hidden code that runs first. It writes experiment.csv (the table from session 43) and tito.csv (the 93 people from session 19).
  setup: `import pandas as _pd
_a = _pd.read_csv("experiment_assignments.csv", parse_dates=["assigned_at"])
_u = _pd.read_csv("users.csv")
_d = _pd.read_csv("deposits.csv", parse_dates=["created_at"])
_s = _pd.read_csv("push_sends.csv", parse_dates=["sent_at"])
_f = _d[_d["status"] == "completed"].groupby("user_id")["created_at"].min().rename("first_deposit_at").reset_index()
_week = _pd.Timedelta(days=7)
_t = _a[_a["experiment_id"] == 2].merge(_u[["user_id", "email", "device"]], on="user_id").merge(_f, on="user_id", how="left")
_t["converted"] = ((_t["first_deposit_at"] >= _t["assigned_at"]) & (_t["first_deposit_at"] < _t["assigned_at"] + _week)).astype(int)
_t = _t[~_t["email"].str.endswith("@kancil.test") & ~_t["user_id"].duplicated(keep=False)]
_t[["user_id", "variant", "device", "assigned_at", "first_deposit_at", "converted"]].sort_values("user_id").to_csv("experiment.csv", index=False)
_r = _s[_s["campaign_id"] == 8].merge(_u[["user_id", "email"]], on="user_id").merge(_f, on="user_id")
_r = _r[~_r["email"].str.endswith("@kancil.test") & (_r["first_deposit_at"] > _r["sent_at"]) & (_r["first_deposit_at"] < _r["sent_at"] + _week)]
_r[["user_id", "sent_at", "first_deposit_at"]].sort_values("user_id").to_csv("tito.csv", index=False)`,

  story: {
    from: 'Sari', role: 'Finance',
    text: 'I have two numbers for the same reminder. In January, Tito and you both counted 93 people who deposited after it. Now your table says 113. Before one of them goes on a page with my name on it, tell me which one is wrong.',
    thanks: 'So neither was wrong. They answered two different questions, and I can see all 22 people behind the difference. Now I can sign.',
  },

  learn: [
    { type: 'text', md: `When two numbers disagree, do not argue about them. Get the two **lists of people** behind the numbers, and compare the lists.

Python has a tool for this: a **set**. It is a collection in which everything appears only once, and you can subtract one set from another.` },
    { type: 'visual', spec: { kind: 'steps', title: 'Subtract one list from the other',
      code: `ours = {11, 12, 13, 14}
tito = {12, 13, 14, 15}
only_ours = ours - tito
only_tito = tito - ours
check = len(tito) - len(only_tito)
check = check + len(only_ours)`,
      notes: { 3: 'The minus takes away everyone who is also in the other set.', 6: 'It must end at the size of our list, 4.' } } },
    { type: 'text', md: `**Today's concept: the bridge**

A **bridge** explains the way from one number to the other, piece by piece, with a reason for each piece:

- Tito's number
- plus the people who are only on our list, **because** …
- minus the people who are only on Tito's list, **because** …
- equals our number

If the bridge ends at the right number and each piece has a reason, the question is closed. If one person is left over, you have found a bug.` },
    { type: 'example', title: 'Two lists of people', lang: 'python',
      code: `import pandas as pd

test = pd.read_csv("experiment.csv")
tito = pd.read_csv("tito.csv")

got_it = test[test["variant"] == "treatment"]
ours = set(got_it[got_it["converted"] == 1]["user_id"])
his = set(tito["user_id"])

print("Ours:", len(ours))
print("Tito:", len(his))
print("On both lists:", len(ours & his))`,
      steps: [
        ['tito.csv', 'The people from session 19: the first completed deposit came after the reminder, within 7 days of it.'],
        ['set(…)', 'Turns a column into a set.'],
        ['ours & his', 'The people who are on both lists.'],
      ] },
    { type: 'text', md: `**The usual reasons**

You know them all by now. Go through this list when a number looks wrong:

- another **definition**: clock, window, status
- **duplicates**, or a join that multiplied rows
- **test accounts**
- people **lost** in a join
- the **timezone**: in our data, [[traded_at]] is in Jakarta time, and everything else is in UTC
- records that arrived **late**` },
    { type: 'whatif', title: 'you forget the timezone?', lang: 'python',
      ask: 'How many people made their first trade within 7 days? The control group hardly changes. What happens to the reminder group?',
      template: `import pandas as pd
test = pd.read_csv("experiment.csv", parse_dates=["assigned_at"])
trades = pd.read_csv("trades.csv", parse_dates=["traded_at"])

trades["at"] = trades["traded_at"] - pd.Timedelta(hours={{h}})
first = trades.groupby("user_id")["at"].min().rename("first_trade").reset_index()

both = test.merge(first, on="user_id", how="left")
both["traded"] = both["first_trade"] < both["assigned_at"] + pd.Timedelta(days=7)
both.groupby("variant")["traded"].sum()`,
      controls: [{ name: 'h', label: 'Subtract', type: 'choice', value: '0', options: [{ label: '0 hours (mixed timezones)', value: '0' }, { label: '7 hours (all in UTC)', value: '7' }] }] },
    { type: 'bigquery', md: `To compare two lists in SQL, use [[EXCEPT DISTINCT]]: [[SELECT user_id FROM a EXCEPT DISTINCT SELECT user_id FROM b]] shows who is in a but not in b. In BigQuery the word DISTINCT is required. In DuckDB, plain [[EXCEPT]] also works.` },
    { type: 'work', md: `People forgive a number that changes with a reason. They stop trusting you when it changes without one. A bridge of three lines, sent **before** anybody asks, is worth more than a perfect chart.` },
  ],

  practice: [
    { id: 's45-e1', skill: 'files', level: 'guided', title: 'The same number, a second way',
      prompt: `Count the people who converted once more, this time with SQL and from the original files. Complete the query, so that [[from_sql]] has [[variant]] and [[converted]].

The last lines put your number next to the one from [[experiment.csv]].`,
      starter: `import duckdb
import pandas as pd

from_sql = duckdb.sql("""
WITH people AS (
  SELECT a.user_id, MIN(a.variant) AS variant, MIN(a.assigned_at) AS assigned_at
  FROM 'experiment_assignments.csv' AS a
  JOIN 'users.csv' AS u ON u.user_id = a.user_id
  WHERE a.experiment_id = 2 AND u.email NOT LIKE '%@kancil.test'
  GROUP BY a.user_id
  HAVING ____
)
SELECT p.variant, COUNT(____) AS converted
FROM people AS p
JOIN 'deposits.csv' AS d ON d.user_id = p.user_id
WHERE d.status = 'completed'
  AND d.created_at >= p.assigned_at
  AND d.created_at < ____
GROUP BY p.variant
""").df()

test = pd.read_csv("experiment.csv")
from_pandas = test.groupby("variant", as_index=False).agg(in_our_table=("converted", "sum"))
both = from_sql.merge(from_pandas, on="variant")
both`,
      solution: `import duckdb
import pandas as pd

from_sql = duckdb.sql("""
WITH people AS (
  SELECT a.user_id, MIN(a.variant) AS variant, MIN(a.assigned_at) AS assigned_at
  FROM 'experiment_assignments.csv' AS a
  JOIN 'users.csv' AS u ON u.user_id = a.user_id
  WHERE a.experiment_id = 2 AND u.email NOT LIKE '%@kancil.test'
  GROUP BY a.user_id
  HAVING COUNT(DISTINCT a.variant) = 1
)
SELECT p.variant, COUNT(DISTINCT p.user_id) AS converted
FROM people AS p
JOIN 'deposits.csv' AS d ON d.user_id = p.user_id
WHERE d.status = 'completed'
  AND d.created_at >= p.assigned_at
  AND d.created_at < p.assigned_at + INTERVAL 7 DAY
GROUP BY p.variant
""").df()

test = pd.read_csv("experiment.csv")
from_pandas = test.groupby("variant", as_index=False).agg(in_our_table=("converted", "sum"))
both = from_sql.merge(from_pandas, on="variant")
both`,
      table: 'both',
      hints: ['Three gaps: people in one variant only, people and not deposits, and the end of the window.', 'This query joins every deposit, so one person can have several rows. What do you count then?', 'CODE\n  HAVING COUNT(DISTINCT a.variant) = 1\n…\nSELECT p.variant, COUNT(DISTINCT p.user_id) AS converted\n…\n  AND d.created_at < p.assigned_at + INTERVAL 7 DAY'],
      why: '93 and 113, both ways. This query works differently: it has no "first deposit" step at all. When two different ways give the same number, a mistake is unlikely.',
      wrong: [{ code: 'import duckdb\nimport pandas as pd\nfrom_sql = duckdb.sql("""\nWITH people AS (SELECT a.user_id, MIN(a.variant) AS variant, MIN(a.assigned_at) AS assigned_at FROM \'experiment_assignments.csv\' AS a JOIN \'users.csv\' AS u ON u.user_id = a.user_id WHERE a.experiment_id = 2 AND u.email NOT LIKE \'%@kancil.test\' GROUP BY a.user_id HAVING COUNT(DISTINCT a.variant) = 1)\nSELECT p.variant, COUNT(*) AS converted FROM people AS p JOIN \'deposits.csv\' AS d ON d.user_id = p.user_id WHERE d.status = \'completed\' AND d.created_at >= p.assigned_at AND d.created_at < p.assigned_at + INTERVAL 7 DAY GROUP BY p.variant""").df()\ntest = pd.read_csv("experiment.csv")\nboth = from_sql.merge(test.groupby("variant", as_index=False).agg(in_our_table=("converted", "sum")), on="variant")', note: 'counts deposits: 98 and 114' }],
      similar: { prompt: 'Count the **completed** deposits twice: with SQL as [[a]], and with pandas as [[b]]. Both must be whole numbers.', starter: 'import duckdb\nimport pandas as pd\n', solution: 'import duckdb\nimport pandas as pd\na = duckdb.sql("SELECT COUNT(*) FROM \'deposits.csv\' WHERE status = \'completed\'").fetchone()[0]\nd = pd.read_csv("deposits.csv")\nb = int((d["status"] == "completed").sum())', tests: 'check("a", a, 2243)\ncheck("b", b, 2243)', why: 'Two tools, one number.', wrong: [{ code: 'import duckdb\nimport pandas as pd\na = duckdb.sql("SELECT COUNT(*) FROM \'deposits.csv\'").fetchone()[0]\nb = len(pd.read_csv("deposits.csv"))', note: 'they agree, but both forget the status' }] } },

    { id: 's45-e2', skill: 'abtest', level: 'supported', title: 'Who is only on one list?',
      prompt: `Make two sets of user ids: [[only_ours]], the people who are only on our list, and [[only_tito]], the people who are only on Tito's list.`,
      starter: `import pandas as pd
test = pd.read_csv("experiment.csv")
tito = pd.read_csv("tito.csv")

got_it = test[test["variant"] == "treatment"]
ours = set(got_it[got_it["converted"] == 1]["user_id"])
his = set(tito["user_id"])

only_ours = ____
only_tito = ____
print(len(only_ours), "only on our list")
print(len(only_tito), "only on Tito's list")`,
      solution: `import pandas as pd
test = pd.read_csv("experiment.csv")
tito = pd.read_csv("tito.csv")

got_it = test[test["variant"] == "treatment"]
ours = set(got_it[got_it["converted"] == 1]["user_id"])
his = set(tito["user_id"])

only_ours = ours - his
only_tito = his - ours
print(len(only_ours), "only on our list")
print(len(only_tito), "only on Tito's list")`,
      tests: `check("People only on our list", len(only_ours), 21)
check("People only on Tito's list", len(only_tito), 1)
check("They come from the right list", only_ours <= ours and only_tito <= his, True)`,
      hints: ['Look at the two lines of the visual that make only_ours and only_tito.', 'The minus takes away: ours without his, and his without ours.', 'CODE\nonly_ours = ours - his\nonly_tito = his - …'],
      why: '93 − 1 + 21 = 113. The bridge ends at the right number. Now each piece needs a reason. The totals differ by 20, but **22** people are different: the totals alone hide that.',
      wrong: [{ code: 'import pandas as pd\ntest = pd.read_csv("experiment.csv")\ntito = pd.read_csv("tito.csv")\ngot_it = test[test["variant"] == "treatment"]\nours = set(got_it[got_it["converted"] == 1]["user_id"])\nhis = set(tito["user_id"])\nonly_ours = his - ours\nonly_tito = ours - his', note: 'the wrong way around' }],
      similar: { prompt: 'Make a set [[never]]: the users in [[users.csv]] who have **no row at all** in [[kyc.csv]].', starter: 'import pandas as pd\nusers = pd.read_csv("users.csv")\nkyc = pd.read_csv("kyc.csv")\n', solution: 'import pandas as pd\nusers = pd.read_csv("users.csv")\nkyc = pd.read_csv("kyc.csv")\nnever = set(users["user_id"]) - set(kyc["user_id"])', tests: 'import pandas as pd\n_k = set(pd.read_csv("kyc.csv")["user_id"])\ncheck("How many", len(never), sum(1 for i in pd.read_csv("users.csv")["user_id"] if i not in _k))', why: 'In SQL, this is a LEFT JOIN with IS NULL.', wrong: [{ code: 'import pandas as pd\nusers = pd.read_csv("users.csv")\nkyc = pd.read_csv("kyc.csv")\nnever = set(users["user_id"]) & set(kyc["user_id"])', note: 'these are in both' }] } },

    { id: 's45-e3', skill: 'dates', level: 'supported', title: 'Why are they different?',
      says: { from: 'Sari', text: 'They paid before the reminder arrived! So your number counts them, and the old one does not.' },
      prompt: `Look at the people on our list again, now with the time of their reminder. Save as [[early]] the rows of [[mine]] in which the first deposit came **before or at** [[sent_at]].`,
      starter: `import pandas as pd
test = pd.read_csv("experiment.csv", parse_dates=["assigned_at", "first_deposit_at"])
sends = pd.read_csv("push_sends.csv", parse_dates=["sent_at"])

reminders = sends[sends["campaign_id"] == 8][["user_id", "sent_at"]]
mine = test[test["converted"] == 1].merge(reminders, on="user_id", validate="one_to_one")

early = 
print(len(early), "of", len(mine))
early.head()`,
      solution: `import pandas as pd
test = pd.read_csv("experiment.csv", parse_dates=["assigned_at", "first_deposit_at"])
sends = pd.read_csv("push_sends.csv", parse_dates=["sent_at"])

reminders = sends[sends["campaign_id"] == 8][["user_id", "sent_at"]]
mine = test[test["converted"] == 1].merge(reminders, on="user_id", validate="one_to_one")

early = mine[mine["first_deposit_at"] <= mine["sent_at"]]
print(len(early), "of", len(mine))
early.head()`,
      table: 'early',
      hints: ['It is a normal filter, but it compares two columns.', 'mine[ condition ], where the condition compares first_deposit_at with sent_at.', 'CODE\nearly = mine[mine["first_deposit_at"] <= mine[…]]'],
      why: 'Exactly 21: the first piece of the bridge has its reason. The reminder is sent one day after [[assigned_at]], and these people were faster. We count them, because the control group has fast people too, and there we also count them.',
      wrong: [{ code: 'import pandas as pd\ntest = pd.read_csv("experiment.csv", parse_dates=["assigned_at", "first_deposit_at"])\nsends = pd.read_csv("push_sends.csv", parse_dates=["sent_at"])\nreminders = sends[sends["campaign_id"] == 8][["user_id", "sent_at"]]\nmine = test[test["converted"] == 1].merge(reminders, on="user_id")\nearly = mine[mine["first_deposit_at"] > mine["sent_at"]]', note: 'the people who paid after it' }],
      similar: { prompt: 'And the one person who is only on Tito\'s list? In [[tito.csv]], find the row in which the first deposit came **more than 7 days after [[assigned_at]]**. Merge with [[test]] to get [[assigned_at]]. Save [[user_id]], [[assigned_at]] and [[first_deposit_at]] as [[late]].', starter: 'import pandas as pd\ntito = pd.read_csv("tito.csv", parse_dates=["first_deposit_at"])\ntest = pd.read_csv("experiment.csv", parse_dates=["assigned_at"])\n\nboth = tito[["user_id", "first_deposit_at"]].merge(test[["user_id", "assigned_at"]], on="user_id")\n', solution: 'import pandas as pd\ntito = pd.read_csv("tito.csv", parse_dates=["first_deposit_at"])\ntest = pd.read_csv("experiment.csv", parse_dates=["assigned_at"])\n\nboth = tito[["user_id", "first_deposit_at"]].merge(test[["user_id", "assigned_at"]], on="user_id")\nlate = both[both["first_deposit_at"] >= both["assigned_at"] + pd.Timedelta(days=7)][["user_id", "assigned_at", "first_deposit_at"]]', table: 'late', why: 'The clock of the reminder starts one day later, so its 7 days also end one day later. One person fell into that day.', wrong: [{ code: 'import pandas as pd\ntito = pd.read_csv("tito.csv", parse_dates=["first_deposit_at"])\ntest = pd.read_csv("experiment.csv", parse_dates=["assigned_at"])\nboth = tito[["user_id", "first_deposit_at"]].merge(test[["user_id", "assigned_at"]], on="user_id")\nlate = both[both["first_deposit_at"] >= both["assigned_at"] + pd.Timedelta(days=1)][["user_id", "assigned_at", "first_deposit_at"]]', note: 'one day, so almost everyone' }] } },

    { id: 's45-e4', skill: 'dates', level: 'fix', title: 'Seven hours too late',
      says: { from: 'Tito', text: 'That one column in Jakarta time has cost this company many hours. It is on my list.' },
      prompt: `Maya wants a second number: how many people made their **first trade** within 7 days after [[assigned_at]]?

This code gives 61 and 70. But [[traded_at]] is in **Jakarta time**, and [[assigned_at]] is in UTC. Fix it, and keep the columns [[variant]] and [[traded]].`,
      starter: `import pandas as pd
test = pd.read_csv("experiment.csv", parse_dates=["assigned_at"])
trades = pd.read_csv("trades.csv", parse_dates=["traded_at"])

first = trades.groupby("user_id", as_index=False).agg(first_trade=("traded_at", "min"))
both = test.merge(first, on="user_id", how="left", validate="one_to_one")
both["traded"] = both["first_trade"] < both["assigned_at"] + pd.Timedelta(days=7)
result = both.groupby("variant", as_index=False).agg(traded=("traded", "sum"))
result`,
      solution: `import pandas as pd
test = pd.read_csv("experiment.csv", parse_dates=["assigned_at"])
trades = pd.read_csv("trades.csv", parse_dates=["traded_at"])

trades["traded_at"] = trades["traded_at"] - pd.Timedelta(hours=7)   # now in UTC
first = trades.groupby("user_id", as_index=False).agg(first_trade=("traded_at", "min"))
both = test.merge(first, on="user_id", how="left", validate="one_to_one")
both["traded"] = both["first_trade"] < both["assigned_at"] + pd.Timedelta(days=7)
result = both.groupby("variant", as_index=False).agg(traded=("traded", "sum"))
result`,
      table: 'result',
      hints: ['Jakarta is 7 hours ahead of UTC. So is the UTC time earlier or later?', 'Change trades["traded_at"] once, directly after loading, with pd.Timedelta(hours=7).', 'CODE\ntrades["traded_at"] = trades["traded_at"] - pd.Timedelta(hours=…)'],
      why: '62 and 76. Six people with the reminder traded in the last hours of their window, and the mixed timezones pushed them out of it. In the control group it was only one. So this mistake would have changed the comparison.',
      wrong: [{ code: 'import pandas as pd\ntest = pd.read_csv("experiment.csv", parse_dates=["assigned_at"])\ntrades = pd.read_csv("trades.csv", parse_dates=["traded_at"])\ntrades["traded_at"] = trades["traded_at"] + pd.Timedelta(hours=7)\nfirst = trades.groupby("user_id", as_index=False).agg(first_trade=("traded_at", "min"))\nboth = test.merge(first, on="user_id", how="left")\nboth["traded"] = both["first_trade"] < both["assigned_at"] + pd.Timedelta(days=7)\nresult = both.groupby("variant", as_index=False).agg(traded=("traded", "sum"))', note: '7 hours in the wrong direction' }],
      similar: { prompt: 'This counts the trades that were made on **1 December 2026 in Jakarta**. But somebody subtracted 7 hours, although [[traded_at]] is already in Jakarta time. Fix it.', starter: 'import pandas as pd\ntrades = pd.read_csv("trades.csv", parse_dates=["traded_at"])\n\nday = (trades["traded_at"] - pd.Timedelta(hours=7)).dt.strftime("%Y-%m-%d")\ncount = int((day == "2026-12-01").sum())\nprint(count)', solution: 'import pandas as pd\ntrades = pd.read_csv("trades.csv", parse_dates=["traded_at"])\n\nday = trades["traded_at"].dt.strftime("%Y-%m-%d")\ncount = int((day == "2026-12-01").sum())\nprint(count)', tests: 'import pandas as pd\ncheck("count", count, int((pd.read_csv("trades.csv")["traded_at"].str[:10] == "2026-12-01").sum()))', why: 'Converting twice is as wrong as not converting. Write the timezone of each column into your notes.', wrong: [{ code: 'import pandas as pd\ntrades = pd.read_csv("trades.csv", parse_dates=["traded_at"])\nday = (trades["traded_at"] + pd.Timedelta(hours=7)).dt.strftime("%Y-%m-%d")\ncount = int((day == "2026-12-01").sum())', note: 'converted in the other direction' }] } },

    { id: 's45-e5', skill: 'abtest', level: 'independent', title: 'Is 327 to 295 a fair split?',
      prompt: `The groups should be half and half, but they have 327 and 295 people. If something in the app dropped people from one group, the whole test would be useless.

Play it with coins: 622 people, each put into a group by chance. Repeat this 2,000 times. Save as [[share]] how often the two groups differ by **32 or more** people.`,
      starter: `import numpy as np
rng = np.random.default_rng(1)

# 2,000 tests: how many of the 622 people land in group A?
group_a = rng.binomial(622, 0.5, 2000)
group_b = 622 - group_a
`,
      solution: `import numpy as np
rng = np.random.default_rng(1)

# 2,000 tests: how many of the 622 people land in group A?
group_a = rng.binomial(622, 0.5, 2000)
group_b = 622 - group_a

share = (abs(group_a - group_b) >= 32).mean()
print(share)`,
      tests: `check("share is close to 0.21 (chance moves it a little)", 0.15 < share < 0.27, True)`,
      hints: ['group_a and group_b are lists of 2,000 numbers. You can subtract them in one step.', 'abs(…) gives the size of each difference. A comparison gives True or False, and the mean of that is the share of True.', 'CODE\nshare = (abs(group_a - group_b) >= …).mean()'],
      why: 'About 1 in 5. Coins often do this, so the split looks normal. If the answer were 1 in 1,000, you would stop here and look for a bug in the assignment, before you read any result.',
      wrong: [{ code: 'import numpy as np\nrng = np.random.default_rng(1)\ngroup_a = rng.binomial(622, 0.5, 2000)\ngroup_b = 622 - group_a\nshare = (group_a >= 327).mean()', note: 'counts only one direction' }],
      similar: { prompt: 'Another test has 2,000 people: 1,080 in one group and 920 in the other. Calculate [[share]] in the same way (a difference of 160 or more).', starter: 'import numpy as np\nrng = np.random.default_rng(1)\n', solution: 'import numpy as np\nrng = np.random.default_rng(1)\na = rng.binomial(2000, 0.5, 2000)\nshare = (abs(a - (2000 - a)) >= 160).mean()', tests: 'check("share is almost 0", share < 0.01, True)', why: 'Coins almost never do this. Something is wrong with this test, whatever its result says.', wrong: [{ code: 'import numpy as np\nrng = np.random.default_rng(1)\na = rng.binomial(2000, 0.5, 2000)\nshare = (abs(a - (2000 - a)) < 160).mean()', note: 'counts the small differences' }] } },
  ],

  apply: {
    exercise: { id: 's45-a1', skill: 'files', level: 'independent', title: 'A guard for the table',
      says: { from: 'Bayu', text: 'A table that can say no. If you had shown me this first, I would have asked half as many questions.' },
      prompt: `Write the function [[check_table(df)]]. It stops with an **assert** if the table is wrong, and prints "All checks passed" if everything is fine. It must notice each of these four problems:

1. a [[user_id]] appears more than once
2. a [[variant]] is not "control" or "treatment", or it is missing
3. somebody has [[converted]] = 1, but no [[first_deposit_at]]
4. a [[first_deposit_at]] is earlier than [[assigned_at]]`,
      starter: `import pandas as pd

def check_table(df):
    assert ____, "A person appears twice"
    

test = pd.read_csv("experiment.csv", parse_dates=["assigned_at", "first_deposit_at"])
check_table(test)`,
      solution: `import pandas as pd

def check_table(df):
    assert not df["user_id"].duplicated().any(), "A person appears twice"
    assert df["variant"].isin(["control", "treatment"]).all(), "Unknown or missing variant"
    converted = df[df["converted"] == 1]
    assert converted["first_deposit_at"].notna().all(), "Converted without a deposit"
    assert not (df["first_deposit_at"] < df["assigned_at"]).any(), "A deposit before the test began"
    print("All checks passed")

test = pd.read_csv("experiment.csv", parse_dates=["assigned_at", "first_deposit_at"])
check_table(test)`,
      tests: `import pandas as pd
_good = pd.read_csv("experiment.csv", parse_dates=["assigned_at", "first_deposit_at"])
def _stops(df):
    try:
        check_table(df)
    except AssertionError:
        return True
    return False
check("The good table passes", _stops(_good), False)
check("It notices a person who appears twice", _stops(pd.concat([_good, _good.head(1)], ignore_index=True)), True)
_b = _good.copy(); _b.loc[_b.index[3], "variant"] = "test"
check("It notices an unknown variant", _stops(_b), True)
_b = _good.copy(); _b.loc[_b.index[3], "variant"] = None
check("It notices a missing variant", _stops(_b), True)
_b = _good.copy(); _b.loc[_b[_b["converted"] == 1].index[0], "first_deposit_at"] = pd.NaT
check("It notices converted without a deposit", _stops(_b), True)
_b = _good.copy(); _i = _b[_b["first_deposit_at"].notna()].index[0]; _b.loc[_i, "first_deposit_at"] = _b.loc[_i, "assigned_at"] - pd.Timedelta(days=1)
check("It notices a deposit before the test", _stops(_b), True)`,
      hints: ['One assert line for each problem. Which tests give True or False for a whole column?', 'duplicated().any(), isin([…]).all(), notna().all(), and a comparison of two columns with .any(). "not" turns one around.', 'CODE\n    assert not df["user_id"].duplicated().any(), "A person appears twice"\n    assert df["variant"].isin(["control", "treatment"]).all(), "Unknown variant"\n    converted = df[df["converted"] == 1]\n    assert converted["first_deposit_at"].…\n    assert not (df["first_deposit_at"] < df["assigned_at"]).any(), "…"'],
      why: 'The hidden tests broke the table in five ways, and your function noticed each one. That is how you test a check: give it something broken.',
      wrong: [{ code: 'import pandas as pd\ndef check_table(df):\n    assert len(df) == 622, "Wrong number of rows"\n    print("All checks passed")\ntest = pd.read_csv("experiment.csv", parse_dates=["assigned_at", "first_deposit_at"])\ncheck_table(test)', note: 'the number of rows alone misses four of the five' }, { code: 'import pandas as pd\ndef check_table(df):\n    assert not df["user_id"].duplicated().any()\n    assert df["variant"].nunique() == 2\n    assert df[df["converted"] == 1]["first_deposit_at"].notna().all()\n    assert not (df["first_deposit_at"] < df["assigned_at"]).any()\n    print("All checks passed")\ntest = pd.read_csv("experiment.csv", parse_dates=["assigned_at", "first_deposit_at"])\ncheck_table(test)', note: 'nunique does not count missing values' }],
      similar: { prompt: 'Write [[check_rates(df)]] for a table with [[variant]], [[users]] and [[converted]]. It must stop if a group has more [[converted]] than [[users]], or if a group has no users.', starter: '', solution: 'def check_rates(df):\n    assert (df["users"] > 0).all(), "A group is empty"\n    assert (df["converted"] <= df["users"]).all(), "More converted than users"', tests: 'import pandas as pd\ndef _stops(u, c):\n    try:\n        check_rates(pd.DataFrame({"variant": ["control", "treatment"], "users": u, "converted": c}))\n    except AssertionError:\n        return True\n    return False\ncheck("A good table passes", _stops([327, 295], [93, 113]), False)\ncheck("More converted than users", _stops([327, 100], [93, 113]), True)\ncheck("An empty group", _stops([0, 295], [0, 113]), True)', why: 'Impossible values are the cheapest check there is.', wrong: [{ code: 'def check_rates(df):\n    assert df["converted"].sum() <= df["users"].sum()', note: 'the sum hides a problem in one group' }] } },
    explain: {
      prompt: `Explain to Sari in 4 or 5 sentences why there are two numbers, 93 and 113. Give her the bridge, and say which number belongs on the page.`,
      model: `Both numbers are right, but they answer different questions. The 93 are people who deposited within 7 days **after the reminder was sent**. The 113 are people who deposited within 7 days **after they joined the test**, which is one day earlier. The bridge is: 93, plus 21 people who paid before their reminder arrived, minus 1 person who paid on the day after our window closed, gives 113. On the page we need 113 of 295, because only this definition also works for the group without a reminder. I checked it a second time with a separate query, and it gave the same numbers.` },
  },

  recall: [
    { id: 's45-r1', skill: 'files', q: 'Two totals disagree. What do you compare first?', options: ['The two charts', 'The two lists of people behind them', 'The two queries, word by word'], answer: 1, why: 'The people who are only on one list usually show the reason.' },
    { id: 's45-r2', skill: 'pybasics', q: 'What is {1, 2, 3} - {2, 3, 4} in Python?', options: ['{1}', '{4}', '{2, 3}'], answer: 0, why: 'Everything from the first set that is not in the second.' },
    { id: 's45-r3', skill: 'files', q: 'What is a bridge?', options: ['A join of two tables', 'The way from one number to another, with a reason for each piece', 'A backup of a table'], answer: 1, why: 'For example: 93 + 21 − 1 = 113.' },
    { id: 's45-r4', skill: 'dates', q: 'In our data, which column is in Jakarta time?', options: ['created_at in deposits', 'traded_at in trades', 'assigned_at in the experiments'], answer: 1, why: 'Subtract 7 hours before you compare it with the others.' },
    { id: 's45-r5', skill: 'abtest', q: 'A half-and-half test ends with 1,080 and 920 people. What do you do first?', options: ['Compare the rates', 'Find out why the groups are so unequal', 'Remove 160 people from the larger group'], answer: 1, why: 'Chance almost never does this. A broken split makes the result useless.' },
    { id: 's45-r6', skill: 'files', q: 'How do you test a check?', options: ['Run it on a good table', 'Give it a broken table and see if it stops', 'Read it twice'], answer: 1, why: 'A check that never fails tells you nothing.' },
  ],

  facts: [
    { py: 'import pandas as pd\nint(len(pd.read_csv("tito.csv")))', is: 93 },
    { py: 'import pandas as pd\nt = pd.read_csv("experiment.csv")\nint(t[t["variant"] == "treatment"]["converted"].sum())', is: 113 },
    { sql: "SELECT count(*) FROM (SELECT user_id, min(assigned_at) AS s FROM experiment_assignments JOIN users USING (user_id) WHERE experiment_id = 2 AND email NOT LIKE '%@kancil.test' GROUP BY 1 HAVING count(DISTINCT variant) = 1 AND min(variant) = 'control') p JOIN deposits d ON d.user_id = p.user_id AND status = 'completed' AND created_at < s + INTERVAL 7 DAY", is: 98 },
    { sql: "SELECT count(*) FROM (SELECT user_id, min(assigned_at) AS s FROM experiment_assignments JOIN users USING (user_id) WHERE experiment_id = 2 AND email NOT LIKE '%@kancil.test' GROUP BY 1 HAVING count(DISTINCT variant) = 1 AND min(variant) = 'treatment') p JOIN deposits d ON d.user_id = p.user_id AND status = 'completed' AND created_at < s + INTERVAL 7 DAY", is: 114 },
    { py: 'import pandas as pd\nt = pd.read_csv("experiment.csv", parse_dates=["assigned_at"])\nf = pd.read_csv("trades.csv", parse_dates=["traded_at"]).groupby("user_id")["traded_at"].min().rename("f").reset_index()\nb = t[t["variant"] == "treatment"].merge(f, on="user_id")\nint((b["f"] < b["assigned_at"] + pd.Timedelta(days=7)).sum())', is: 70 },
    { py: 'import pandas as pd\nt = pd.read_csv("experiment.csv", parse_dates=["assigned_at"])\nf = pd.read_csv("trades.csv", parse_dates=["traded_at"]).groupby("user_id")["traded_at"].min().rename("f").reset_index()\nb = t[t["variant"] == "control"].merge(f, on="user_id")\nint((b["f"] < b["assigned_at"] + pd.Timedelta(days=7)).sum())', is: 61 },
  ],

  cheats: [
    { title: 'Compare two lists of people', code: 'ours = set(a["user_id"])\nhis = set(b["user_id"])\nours - his     # only on our list\nhis - ours     # only on the other list\nours & his     # on both', note: 'BigQuery: SELECT user_id FROM a EXCEPT DISTINCT SELECT user_id FROM b' },
    { title: 'When two numbers disagree', code: '1. Definition: clock, window, status\n2. Duplicates, or a join that multiplied rows\n3. Test accounts\n4. People lost in a join\n5. Timezone\n6. Late records', note: 'Then write the bridge: 93 + 21 - 1 = 113, with a reason for each piece.' },
  ],
});
