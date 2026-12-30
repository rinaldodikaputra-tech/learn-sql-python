// Session 33. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Python code stands between ` marks. Keep the spaces at the start of each line: Python needs them.
lesson({
  id: 33, lang: 'python',
  title: 'Dates in pandas',
  case: 'Seven hours in the way',
  goal: 'turn text into dates, change the timezone, and make weekly and monthly totals.',

  files: { 'mini.csv': `id,created_at,amount
1,2026-01-31 10:00:00,500
2,2026-01-31 18:30:00,200
3,2026-02-01 02:00:00,300
` },

  story: {
    from: 'Dewi', role: 'Product',
    text: 'I want to know how long it takes from the first deposit to the first trade. Somebody gave me a list, and seven hours keep getting in the way. You solved this in SQL once. Can you do it in Python?',
    thanks: 'Now I look for the gap in every list of times. Thank you, this was bothering me for weeks.',
  },

  learn: [
    { type: 'text', md: `In a CSV file, a date is only text. Before you can calculate with it, turn it into a real date with [[pd.to_datetime]]. pandas calls such a value a **timestamp**: a date with a time.` },
    { type: 'example', title: 'Deposits by month, in Jakarta time', lang: 'python',
      code: `import pandas as pd
d = pd.read_csv("deposits.csv")
d = d[(d["status"] == "completed") & (d["currency"] == "IDR") & (d["amount"] != 999999999)]

utc = pd.to_datetime(d["created_at"]).dt.tz_localize("UTC")
d["local"] = utc.dt.tz_convert("Asia/Jakarta").dt.tz_localize(None)
d["month"] = d["local"].dt.strftime("%Y-%m")

d.groupby("month", as_index=False).agg(total=("amount", "sum"))`,
      steps: [
        ['pd.to_datetime(…)', 'From text to timestamps.'],
        ['.dt', 'The door to all date tools of a column, like .str for text.'],
        ['.tz_localize("UTC")', 'A label: "these times are in UTC". The clock time does not change.'],
        ['.tz_convert("Asia/Jakarta")', 'The same moment on a clock in Jakarta: 7 hours later.'],
        ['.tz_localize(None)', 'Take the label off again. A plain time is easier to work with.'],
        ['.strftime("%Y-%m")', 'Write the date as text: year and month.'],
      ] },
    { type: 'visual', spec: { kind: 'steps', title: 'One deposit moves to February',
      code: `import pandas as pd
df = pd.read_csv("mini.csv")
t = pd.to_datetime(df["created_at"])
t = t.dt.tz_localize("UTC")
t = t.dt.tz_convert("Asia/Jakarta")
df["month"] = t.dt.strftime("%Y-%m")
s = df.groupby("month")["amount"].sum()`,
      notes: { 4: 'Only the label +00:00 is new.', 5: 'Now the clock moves. Look at the second row: it is already 1 February in Jakarta.', 7: 'In UTC, January would have 700.' } } },
    { type: 'text', md: `**Today's concept: label first, convert second.**

[[tz_localize]] says which timezone the data **is in**. [[tz_convert]] shows it in **another** timezone. If you localize to "Asia/Jakarta" directly, nothing moves, and every value is 7 hours wrong.

Jakarta has no summer time, so [[+ pd.Timedelta(hours=7)]] gives the same result here. For New York or London it would not.

**Useful pieces**

CODE
d["local"].dt.day_name()        # Monday
d["local"].dt.hour              # 0 to 23
d["local"].dt.normalize()       # the day, at 00:00
d["local"].dt.to_period("W").dt.start_time    # the Monday of that week
ENDCODE

**The time between two dates**

Subtract them. The result is a **Timedelta**, a length of time:

CODE
wait = df["traded"] - df["deposited"]
wait.dt.days                       # whole days
wait.dt.total_seconds() / 3600     # hours, with decimals` },
    { type: 'whatif', title: 'you label the time differently?', lang: 'python',
      ask: 'A deposit at 18:30 UTC. Which choice gives the correct day in Jakarta, and which one only looks correct?',
      template: `import pandas as pd
t = pd.Series(pd.to_datetime(["2026-03-31 {{h}}:30"]))

t = {{w}}
print(t[0])
print("Month:", t.dt.strftime("%Y-%m")[0])`,
      controls: [
        { name: 'h', label: 'Hour in UTC', type: 'range', min: 10, max: 23, step: 1, value: 18, unit: 'number' },
        { name: 'w', label: 'What to do', type: 'choice', value: 't.dt.tz_localize("UTC").dt.tz_convert("Asia/Jakarta")', options: [
          { label: 'label as UTC, then convert', value: 't.dt.tz_localize("UTC").dt.tz_convert("Asia/Jakarta")' },
          { label: 'label as Jakarta', value: 't.dt.tz_localize("Asia/Jakarta")' },
          { label: 'do nothing', value: 't' }] },
      ] },
    { type: 'work', md: `The last week in a chart is almost never complete. It looks like a crash, and somebody will call you about it. Leave the running week out, or write "until Wednesday" next to it.` },
  ],

  practice: [
    { id: 's33-e1', skill: 'dates', level: 'guided', title: 'Which day of the week?',
      prompt: `The sign-up times are in UTC. Turn them into Jakarta time, and count the sign-ups for each day name. Save the counts as [[result]].`,
      starter: `import pandas as pd
users = pd.read_csv("users.csv")

utc = pd.to_datetime(users["signed_up_at"]).dt.tz_localize(____)
local = utc.dt.____("Asia/Jakarta")
result = local.dt.day_name().value_counts()
result`,
      solution: `import pandas as pd
users = pd.read_csv("users.csv")

utc = pd.to_datetime(users["signed_up_at"]).dt.tz_localize("UTC")
local = utc.dt.tz_convert("Asia/Jakarta")
result = local.dt.day_name().value_counts()
result`,
      table: 'result',
      hints: ['In which timezone is the data now? In which one do you want it?', 'Label with the timezone of the data. Then use the function that changes the clock.', 'CODE\nutc = pd.to_datetime(users["signed_up_at"]).dt.tz_localize("UTC")\nlocal = utc.dt.tz_…("Asia/Jakarta")'],
      why: 'Someone who signs up on Sunday evening at 18:00 UTC does it on Monday morning in Jakarta.',
      wrong: [{ code: 'import pandas as pd\nusers = pd.read_csv("users.csv")\nlocal = pd.to_datetime(users["signed_up_at"]).dt.tz_localize("Asia/Jakarta")\nresult = local.dt.day_name().value_counts()', note: 'the clock does not move' }],
      similar: { prompt: 'Count the KYC submissions ([[submitted_at]], in UTC) for each **hour** in Jakarta time. Save the counts as [[result]].', starter: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\n', solution: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\nlocal = pd.to_datetime(kyc["submitted_at"]).dt.tz_localize("UTC").dt.tz_convert("Asia/Jakarta")\nresult = local.dt.hour.value_counts()', table: 'result', why: 'You can write the whole chain in one line when you know it well.', wrong: [{ code: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\nresult = pd.to_datetime(kyc["submitted_at"]).dt.hour.value_counts()', note: 'hours in UTC' }] } },

    { id: 's33-e2', skill: 'dates', level: 'supported', title: 'New users by month',
      prompt: `Count the users who signed up in each month, in **Jakarta time**. Save [[month]] (such as "2026-01") and [[new_users]] as [[result]].`,
      starter: `import pandas as pd
users = pd.read_csv("users.csv")

`,
      solution: `import pandas as pd
users = pd.read_csv("users.csv")

local = pd.to_datetime(users["signed_up_at"]).dt.tz_localize("UTC").dt.tz_convert("Asia/Jakarta")
users["month"] = local.dt.strftime("%Y-%m")
result = users.groupby("month", as_index=False).agg(new_users=("user_id", "size"))
result`,
      table: 'result',
      hints: ['Three steps: the local time, the month as a new column, then groupby.', 'strftime("%Y-%m") gives text such as 2026-01. Use it as the group.', 'CODE\nlocal = pd.to_datetime(…).dt.tz_localize("UTC").dt.tz_convert("…")\nusers["month"] = local.dt.strftime("…")\nresult = users.groupby("month", as_index=False).agg(new_users=(…))'],
      why: 'Compare it with your SQL from session 8: 163 sign-ups in January and 159 in February.',
      wrong: [{ code: 'import pandas as pd\nusers = pd.read_csv("users.csv")\nusers["month"] = users["signed_up_at"].str[:7]\nresult = users.groupby("month", as_index=False).agg(new_users=("user_id", "size"))', note: 'months in UTC' }],
      similar: { prompt: 'The column [[traded_at]] is **already in Jakarta time**. Count the trades of each month. Save [[month]] and [[trades]] as [[result]].', starter: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\n', solution: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\ntrades["month"] = pd.to_datetime(trades["traded_at"]).dt.strftime("%Y-%m")\nresult = trades.groupby("month", as_index=False).agg(trades=("trade_id", "size"))', table: 'result', why: 'Before you convert, always ask which timezone the column is in.', wrong: [{ code: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\nlocal = pd.to_datetime(trades["traded_at"]).dt.tz_localize("UTC").dt.tz_convert("Asia/Jakarta")\ntrades["month"] = local.dt.strftime("%Y-%m")\nresult = trades.groupby("month", as_index=False).agg(trades=("trade_id", "size"))', note: 'converted twice' }] } },

    { id: 's33-e3', skill: 'dates', level: 'fix', title: 'Trades before deposits?',
      says: { from: 'Tito', text: 'Nobody trades before they have money. When the data says so, look at the clock first.' },
      prompt: `Dewi's list has the hours between the first completed deposit and the first trade. But [[created_at]] is in **UTC**, and [[traded_at]] is in **Jakarta time**, so every value is wrong.

Fix the script: put the deposit times into Jakarta time first. Keep the names.`,
      starter: `import pandas as pd
deposits = pd.read_csv("deposits.csv", parse_dates=["created_at"])
trades = pd.read_csv("trades.csv", parse_dates=["traded_at"])
completed = deposits[deposits["status"] == "completed"]

first_dep = completed.groupby("user_id", as_index=False).agg(deposited=("created_at", "min"))
first_trade = trades.groupby("user_id", as_index=False).agg(traded=("traded_at", "min"))

result = first_dep.merge(first_trade, on="user_id", validate="one_to_one")
result["hours"] = (result["traded"] - result["deposited"]).dt.total_seconds() / 3600
result = result[["user_id", "hours"]]
print(result["hours"].median())`,
      solution: `import pandas as pd
deposits = pd.read_csv("deposits.csv", parse_dates=["created_at"])
trades = pd.read_csv("trades.csv", parse_dates=["traded_at"])
completed = deposits[deposits["status"] == "completed"]

first_dep = completed.groupby("user_id", as_index=False).agg(deposited=("created_at", "min"))
first_dep["deposited"] = first_dep["deposited"].dt.tz_localize("UTC").dt.tz_convert("Asia/Jakarta").dt.tz_localize(None)
first_trade = trades.groupby("user_id", as_index=False).agg(traded=("traded_at", "min"))

result = first_dep.merge(first_trade, on="user_id", validate="one_to_one")
result["hours"] = (result["traded"] - result["deposited"]).dt.total_seconds() / 3600
result = result[["user_id", "hours"]]
print(result["hours"].median())`,
      table: 'result',
      hints: ['Which of the two columns must move, and in which direction?', 'After first_dep is ready, convert its column deposited: label it as UTC, convert, and take the label off, so that both columns are plain times.', 'CODE\nfirst_dep["deposited"] = first_dep["deposited"].dt.tz_localize("UTC").dt.tz_convert("…").dt.tz_localize(None)'],
      why: '[[parse_dates]] turns columns into dates while loading. If you forget the last tz_localize(None), pandas refuses to subtract, because one side has a timezone and the other does not. That is a useful error.',
      wrong: [{ code: 'import pandas as pd\ndeposits = pd.read_csv("deposits.csv", parse_dates=["created_at"])\ntrades = pd.read_csv("trades.csv", parse_dates=["traded_at"])\ncompleted = deposits[deposits["status"] == "completed"]\nfirst_dep = completed.groupby("user_id", as_index=False).agg(deposited=("created_at", "min"))\nfirst_trade = trades.groupby("user_id", as_index=False).agg(traded=("traded_at", "min"))\nresult = first_dep.merge(first_trade, on="user_id")\nresult["traded"] = result["traded"] + pd.Timedelta(hours=7)\nresult["hours"] = (result["traded"] - result["deposited"]).dt.total_seconds() / 3600\nresult = result[["user_id", "hours"]]', note: 'moves the wrong column, now 14 hours off' }],
      similar: { prompt: 'This table has [[opened]] in Jakarta time and [[sent]] in UTC. The minutes between them should be 5 and 30. Fix [[minutes]].', starter: 'import pandas as pd\ndf = pd.DataFrame({\n    "sent": pd.to_datetime(["2026-05-01 03:00", "2026-05-01 03:00"]),\n    "opened": pd.to_datetime(["2026-05-01 10:05", "2026-05-01 10:30"]),\n})\n\ndf["minutes"] = (df["opened"] - df["sent"]).dt.total_seconds() / 60\nminutes = list(df["minutes"])\nprint(minutes)', solution: 'import pandas as pd\ndf = pd.DataFrame({\n    "sent": pd.to_datetime(["2026-05-01 03:00", "2026-05-01 03:00"]),\n    "opened": pd.to_datetime(["2026-05-01 10:05", "2026-05-01 10:30"]),\n})\n\ndf["sent"] = df["sent"].dt.tz_localize("UTC").dt.tz_convert("Asia/Jakarta").dt.tz_localize(None)\ndf["minutes"] = (df["opened"] - df["sent"]).dt.total_seconds() / 60\nminutes = list(df["minutes"])\nprint(minutes)', tests: 'check("minutes", minutes, [5, 30])', why: '425 minutes is 7 hours and 5 minutes. When you see 7 extra hours, think of the timezone.', wrong: [{ code: 'import pandas as pd\ndf = pd.DataFrame({"sent": pd.to_datetime(["2026-05-01 03:00", "2026-05-01 03:00"]), "opened": pd.to_datetime(["2026-05-01 10:05", "2026-05-01 10:30"])})\ndf["sent"] = df["sent"].dt.tz_localize("Asia/Jakarta").dt.tz_localize(None)\nminutes = list((df["opened"] - df["sent"]).dt.total_seconds() / 60)', note: 'only a label, the clock does not move' }] } },

    { id: 's33-e4', skill: 'dates', level: 'supported', title: 'Weekly trades',
      prompt: `Count the trades for each week. Save [[week]] (the Monday, as a date) and [[trades]] as [[result]].

[[traded_at]] is already in Jakarta time. The lesson shows how to get the Monday of a week.`,
      starter: `import pandas as pd
trades = pd.read_csv("trades.csv", parse_dates=["traded_at"])

`,
      solution: `import pandas as pd
trades = pd.read_csv("trades.csv", parse_dates=["traded_at"])

trades["week"] = trades["traded_at"].dt.to_period("W").dt.start_time
result = trades.groupby("week", as_index=False).agg(trades=("trade_id", "size"))
result`,
      table: 'result',
      hints: ['First a new column with the Monday, then groupby as usual.', 'to_period("W") finds the week, and start_time gives its first moment, Monday at 00:00.', 'CODE\ntrades["week"] = trades["traded_at"].dt.to_period("W").dt.…\nresult = trades.groupby("week", as_index=False).agg(…)'],
      why: 'The last week starts on 28 December and has only four days in our data. Do not call it a drop.',
      wrong: [{ code: 'import pandas as pd\ntrades = pd.read_csv("trades.csv", parse_dates=["traded_at"])\ntrades["week"] = trades["traded_at"].dt.normalize()\nresult = trades.groupby("week", as_index=False).agg(trades=("trade_id", "size"))', note: 'days, not weeks' }],
      similar: { prompt: 'Count the trades for each **day** in December 2026. Save [[day]] and [[trades]] as [[result]]. [[.dt.normalize()]] gives the day.', starter: 'import pandas as pd\ntrades = pd.read_csv("trades.csv", parse_dates=["traded_at"])\n', solution: 'import pandas as pd\ntrades = pd.read_csv("trades.csv", parse_dates=["traded_at"])\ndec = trades[trades["traded_at"] >= "2026-12-01"].copy()\ndec["day"] = dec["traded_at"].dt.normalize()\nresult = dec.groupby("day", as_index=False).agg(trades=("trade_id", "size"))', table: 'result', why: 'You can compare a date column directly with a text such as "2026-12-01".', wrong: [{ code: 'import pandas as pd\ntrades = pd.read_csv("trades.csv", parse_dates=["traded_at"])\ntrades["day"] = trades["traded_at"].dt.normalize()\nresult = trades.groupby("day", as_index=False).agg(trades=("trade_id", "size"))', note: 'every month' }] } },

    { id: 's33-e5', skill: 'dates', level: 'independent', title: 'Records that arrive late',
      prompt: `Some deposits reach our table days after they were made. Find the deposits where [[loaded_at]] is **2 days or more** after [[created_at]].

Save [[deposit_id]] and [[days_late]] (whole days) as [[result]].`,
      starter: `import pandas as pd

`,
      solution: `import pandas as pd
d = pd.read_csv("deposits.csv", parse_dates=["created_at", "loaded_at"])

d["days_late"] = (d["loaded_at"] - d["created_at"]).dt.days
result = d[d["days_late"] >= 2][["deposit_id", "days_late"]]
result`,
      table: 'result',
      hints: ['Load both columns as dates. Then you can subtract them.', 'The difference has .dt.days for the whole days. Both columns are in UTC, so nothing needs to move.', 'CODE\nd = pd.read_csv("deposits.csv", parse_dates=["created_at", "…"])\nd["days_late"] = (d["loaded_at"] - d["created_at"]).dt.…\nresult = d[d["days_late"] >= …][[…]]'],
      why: 'So the last days of any report are still filling up. Bayu and Sari should know that.',
      wrong: [{ code: 'import pandas as pd\nd = pd.read_csv("deposits.csv", parse_dates=["created_at", "loaded_at"])\nd["days_late"] = (d["loaded_at"] - d["created_at"]).dt.days\nresult = d[d["days_late"] > 2][["deposit_id", "days_late"]]', note: 'more than 2 days' }],
      similar: { prompt: 'For the reviewed KYC rows ([[reviewed_at]] is not missing), calculate the hours between [[submitted_at]] and [[reviewed_at]]. Save the **median** as [[median_hours]].', starter: 'import pandas as pd\n', solution: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv", parse_dates=["submitted_at", "reviewed_at"])\nhours = (kyc["reviewed_at"] - kyc["submitted_at"]).dt.total_seconds() / 3600\nmedian_hours = hours.median()', tests: 'import pandas as pd\n_k = pd.read_csv("kyc.csv", parse_dates=["submitted_at", "reviewed_at"])\ncheck("median_hours", float(median_hours), float(((_k["reviewed_at"] - _k["submitted_at"]).dt.total_seconds() / 3600).median()))', why: 'The **median** is the value in the middle. A few very slow reviews do not change it much. Missing values are left out by themselves.', wrong: [{ code: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv", parse_dates=["submitted_at", "reviewed_at"])\nmedian_hours = ((kyc["reviewed_at"] - kyc["submitted_at"]).dt.total_seconds() / 60).median()', note: 'minutes' }] } },
  ],

  apply: {
    exercise: { id: 's33-a1', skill: 'dates', level: 'independent', title: 'Who trades within a day?',
      says: { from: 'Dewi', text: 'So the quick ones really are quick. Good, then the first day matters most.' },
      prompt: `Dewi's real question: of the users with a completed deposit **and** a later or equal first trade, how many made that first trade **within 24 hours** of their first completed deposit?

- Deposit times are in UTC, trade times are in Jakarta time.
- Leave out users whose first trade came before their first completed deposit.
- "Within 24 hours" means less than 24 hours.

Save the number of users as [[users]], how many were within a day as [[fast]], and the percentage as [[fast_pct]].`,
      starter: `import pandas as pd
deposits = pd.read_csv("deposits.csv", parse_dates=["created_at"])
trades = pd.read_csv("trades.csv", parse_dates=["traded_at"])

`,
      solution: `import pandas as pd
deposits = pd.read_csv("deposits.csv", parse_dates=["created_at"])
trades = pd.read_csv("trades.csv", parse_dates=["traded_at"])

completed = deposits[deposits["status"] == "completed"]
first_dep = completed.groupby("user_id", as_index=False).agg(deposited=("created_at", "min"))
first_dep["deposited"] = first_dep["deposited"].dt.tz_localize("UTC").dt.tz_convert("Asia/Jakarta").dt.tz_localize(None)
first_trade = trades.groupby("user_id", as_index=False).agg(traded=("traded_at", "min"))

both = first_dep.merge(first_trade, on="user_id", validate="one_to_one")
both["hours"] = (both["traded"] - both["deposited"]).dt.total_seconds() / 3600
both = both[both["hours"] >= 0]

users = len(both)
fast = int((both["hours"] < 24).sum())
fast_pct = 100 * fast / users
print(f"{fast} of {users} users ({fast_pct:.0f}%)")`,
      tests: `check("users", users, 650)
check("fast", fast, 128)
check("fast_pct", round(float(fast_pct), 2), 19.69)`,
      hints: ['You fixed almost the same script in exercise 3. What is new?', 'Build first_dep and first_trade, merge them, and calculate the hours. Then filter hours >= 0, and count hours < 24.', 'CODE\nfirst_dep = …   # in Jakarta time\nfirst_trade = …\nboth = first_dep.merge(first_trade, on="user_id")\nboth["hours"] = …\nboth = both[both["hours"] >= 0]\nusers = len(both)\nfast = (both["hours"] < 24).sum()\nfast_pct = …'],
      why: 'Without the timezone fix, you would find fewer fast users, because every trade looks 7 hours later than it was.',
      wrong: [{ code: 'import pandas as pd\ndeposits = pd.read_csv("deposits.csv", parse_dates=["created_at"])\ntrades = pd.read_csv("trades.csv", parse_dates=["traded_at"])\ncompleted = deposits[deposits["status"] == "completed"]\nfirst_dep = completed.groupby("user_id", as_index=False).agg(deposited=("created_at", "min"))\nfirst_trade = trades.groupby("user_id", as_index=False).agg(traded=("traded_at", "min"))\nboth = first_dep.merge(first_trade, on="user_id")\nboth["hours"] = (both["traded"] - both["deposited"]).dt.total_seconds() / 3600\nboth = both[both["hours"] >= 0]\nusers = len(both)\nfast = int((both["hours"] < 24).sum())\nfast_pct = 100 * fast / users', note: 'UTC and Jakarta time are mixed' }],
      similar: { prompt: 'Of all sends with an [[opened_at]] in [[push_sends]], which percentage was opened within 1 hour of [[sent_at]]? Both are in UTC. Save it as [[quick_pct]].', starter: 'import pandas as pd\nsends = pd.read_csv("push_sends.csv", parse_dates=["sent_at", "opened_at"])\n', solution: 'import pandas as pd\nsends = pd.read_csv("push_sends.csv", parse_dates=["sent_at", "opened_at"])\nopened = sends[sends["opened_at"].notna()]\nhours = (opened["opened_at"] - opened["sent_at"]).dt.total_seconds() / 3600\nquick_pct = 100 * (hours <= 1).mean()', tests: 'import pandas as pd\n_s = pd.read_csv("push_sends.csv", parse_dates=["sent_at", "opened_at"]).dropna(subset=["opened_at"])\ncheck("quick_pct", float(quick_pct), float(100 * ((_s["opened_at"] - _s["sent_at"]) <= pd.Timedelta(hours=1)).mean()))', why: 'If you forget to remove the unopened ones, the percentage is of all sends, which is another question.', wrong: [{ code: 'import pandas as pd\nsends = pd.read_csv("push_sends.csv", parse_dates=["sent_at", "opened_at"])\nhours = (sends["opened_at"] - sends["sent_at"]).dt.total_seconds() / 3600\nquick_pct = 100 * (hours <= 1).mean()', note: 'percentage of all sends' }] } },
    explain: {
      prompt: `Explain to Dewi in 2 or 3 sentences where the seven hours came from, and how you can see such a mistake in a list of numbers.`,
      model: `Our deposits are saved in UTC, and our trades in Jakarta time, which is 7 hours ahead. If you subtract them directly, every waiting time is 7 hours too long. You can see it when no value is smaller than about 7 hours, although some people surely trade a few minutes after they deposit.` },
  },

  recall: [
    { id: 's33-r1', skill: 'dates', q: 'What does [[tz_localize("UTC")]] do?', options: ['Moves the clock to UTC', 'Says that the times are in UTC, without moving the clock', 'Removes the timezone'], answer: 1, why: 'It is only a label. tz_convert moves the clock.' },
    { id: 's33-r2', skill: 'dates', q: 'Data in UTC, report in Jakarta time. What is the right order?', options: ['Convert, then localize', 'Localize to UTC, then convert to Asia/Jakarta', 'Localize to Asia/Jakarta'], answer: 1, why: 'Label first, convert second.' },
    { id: 's33-r3', skill: 'dates', q: 'What do you get if you subtract two date columns?', options: ['A number of days', 'A Timedelta, a length of time', 'An error'], answer: 1, why: 'Use .dt.days or .dt.total_seconds() to get a number.' },
    { id: 's33-r4', skill: 'dates', q: 'The last week in your chart falls by half. What do you check first?', options: ['Whether the week is complete', 'The colours', 'The number of columns'], answer: 0, why: 'An unfinished week always looks like a crash.' },
    { id: 's33-r5', skill: 'dates', q: 'Which table is in Jakarta time already?', options: ['deposits', 'trades', 'users'], answer: 1, why: 'traded_at is in Jakarta time. The others are in UTC.' },
  ],

  facts: [
    { sql: "SELECT count(*) FROM users WHERE strftime(signed_up_at + INTERVAL 7 HOUR, '%m') = '01'", is: 163 },
    { sql: "SELECT count(*) FROM users WHERE strftime(signed_up_at + INTERVAL 7 HOUR, '%m') = '02'", is: 159 },
    { sql: "SELECT dayname(DATE '2026-12-28')", is: 'Monday' },
  ],

  cheats: [
    { title: 'UTC to Jakarta time', code: 'utc = pd.to_datetime(df["created_at"]).dt.tz_localize("UTC")\ndf["local"] = utc.dt.tz_convert("Asia/Jakarta").dt.tz_localize(None)', note: 'Label first, convert second. trades are already in Jakarta time.' },
    { title: 'Month, week, day', code: 'df["local"].dt.strftime("%Y-%m")\ndf["local"].dt.to_period("W").dt.start_time\ndf["local"].dt.normalize()\ndf["local"].dt.day_name()', note: '' },
    { title: 'Time between two dates', code: 'wait = df["traded"] - df["deposited"]\nwait.dt.days\nwait.dt.total_seconds() / 3600', note: 'Both sides must be in the same timezone.' },
  ],
});
