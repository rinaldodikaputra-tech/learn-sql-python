// Session 31. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Python code stands between ` marks. Keep the spaces at the start of each line: Python needs them.
lesson({
  id: 31, lang: 'python',
  title: 'Group and summarise',
  case: 'Channels that do not add up',
  goal: 'turn many rows into a short summary with groupby, without losing a group on the way.',

  files: { 'mini.csv': `channel,user_id,amount
organic,1,500
referral,2,200
organic,3,100
,4,900
referral,2,300
` },

  story: {
    from: 'Maya', role: 'Growth',
    text: 'I need one table for the board: for each channel, how many people signed up and how many of them deposited. Last month my channel numbers did not add up to the total, and I could not explain why.',
    thanks: 'The "unknown" line is on the board table now. Someone asked about it, and I had the answer ready!',
  },

  learn: [
    { type: 'text', md: `You know GROUP BY. In pandas it is called [[groupby]], and the idea is the same: **split** the rows into groups, **calculate** something for each group, and **put the results together**.` },
    { type: 'example', title: 'Deposits by method', lang: 'python',
      code: `import pandas as pd
deposits = pd.read_csv("deposits.csv")
completed = deposits[(deposits["status"] == "completed") & (deposits["currency"] == "IDR")]

summary = completed.groupby("method", as_index=False, dropna=False).agg(
    deposits=("deposit_id", "size"),
    users=("user_id", "nunique"),
    total=("amount", "sum"),
)
summary`,
      steps: [
        ['.groupby("method", …)', 'One group for each different method.'],
        ['as_index=False', 'Keep method as a normal column. Without it, method becomes the index on the left.'],
        ['dropna=False', 'Keep the group without a method. Without it, these rows disappear.'],
        ['users=("user_id", "nunique")', 'New column = (old column, what to calculate). nunique is COUNT(DISTINCT …).'],
      ] },
    { type: 'terms', items: [
      ['COUNT(*)', '"size"'],
      ['COUNT(column)', '"count", which skips missing values'],
      ['COUNT(DISTINCT column)', '"nunique"'],
      ['SUM, AVG, MIN, MAX', '"sum", "mean", "min", "max"'],
      ['HAVING', 'a normal filter on the summary afterwards'],
    ] },
    { type: 'visual', spec: { kind: 'steps', title: 'Where did 900 go?',
      code: `import pandas as pd
df = pd.read_csv("mini.csv")
all_rows = df["amount"].sum()
g = df.groupby("channel")["amount"].sum()
in_groups = g.sum()
lost = all_rows - in_groups`,
      notes: { 2: 'One row has no channel.', 4: 'Only two groups. The row without a channel is not there.', 6: 'pandas gave no error and no warning.' } } },
    { type: 'text', md: `**Today's concept: check that the groups add up to the total.**

SQL keeps NULL as its own group. pandas **drops** it unless you write [[dropna=False]]. That is one of the most important differences between the two.

A line like this belongs under every summary:

CODE
assert summary["total"].sum() == completed["amount"].sum()` },
    { type: 'whatif', title: 'you group by something else?', lang: 'python',
      ask: 'Watch the last line. When do the groups not add up to 3,000 users?',
      template: `import pandas as pd
users = pd.read_csv("users.csv")

s = users.groupby("{{k}}", dropna={{d}}, as_index=False).agg(users=("user_id", "size"))
print(s)
print("sum of groups:", s["users"].sum())`,
      controls: [
        { name: 'k', label: 'Group by', type: 'choice', value: 'signup_channel', options: [{ label: 'channel', value: 'signup_channel' }, { label: 'device', value: 'device' }] },
        { name: 'd', label: 'Missing values', type: 'choice', value: 'True', options: [{ label: 'drop (the default)', value: 'True' }, { label: 'keep', value: 'False' }] },
      ] },
    { type: 'text', md: `**Rates**

The average of True and False is the share of True. So you can calculate a rate for each group directly:

CODE
kyc["approved"] = kyc["status"] == "approved"
kyc.groupby("user_id")["approved"].mean()
ENDCODE

**Two keys**

Give a list to group by a combination: [[df.groupby(["device", "signup_channel"])]].` },
    { type: 'work', md: `"The numbers do not add up" is the fastest way to lose the trust of a room. Show the group "unknown", even if it looks untidy. Somebody will ask about it, and that is good.` },
  ],

  practice: [
    { id: 's31-e1', skill: 'pandas', level: 'guided', title: 'Users by device',
      prompt: `For each [[device]] in [[users]], calculate the number of users ([[users]]) and the first sign-up ([[first_signup]], the smallest [[signed_up_at]]). Save it as [[result]].`,
      starter: `import pandas as pd
users = pd.read_csv("users.csv")

result = users.groupby(____, as_index=False).agg(
    users=("user_id", ____),
    first_signup=(____, "min"),
)
result`,
      solution: `import pandas as pd
users = pd.read_csv("users.csv")

result = users.groupby("device", as_index=False).agg(
    users=("user_id", "size"),
    first_signup=("signed_up_at", "min"),
)
result`,
      table: 'result',
      hints: ['Say it as a sentence: for each …, count …, and take the smallest ….', 'The part before = is the new name. In the brackets: the old column, then the calculation.', 'CODE\nresult = users.groupby("device", as_index=False).agg(\n    users=("user_id", "size"),\n    first_signup=("…", "min"),\n)'],
      why: 'You can add as many lines as you like inside agg. Each one becomes a column.',
      wrong: [{ code: 'import pandas as pd\nusers = pd.read_csv("users.csv")\nresult = users.groupby("device", as_index=False).agg(users=("user_id", "size"), first_signup=("signed_up_at", "max"))', note: 'the last sign-up' }],
      similar: { prompt: 'For each [[side]] in [[trades]], calculate the number of trades ([[trades]]) and the largest [[quantity]] ([[largest]]). Save it as [[result]].', starter: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\n', solution: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\nresult = trades.groupby("side", as_index=False).agg(trades=("trade_id", "size"), largest=("quantity", "max"))', table: 'result', why: 'The same form with other names.', wrong: [{ code: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\nresult = trades.groupby("side", as_index=False).agg(trades=("trade_id", "size"), largest=("quantity", "sum"))', note: 'the sum' }] } },

    { id: 's31-e2', skill: 'pandas', level: 'supported', title: 'Campaign results',
      prompt: `For each [[campaign_id]] in [[push_sends]], calculate:

- [[sends]]: the number of rows
- [[people]]: the number of different users
- [[opened]]: the number of sends that were opened ([[opened_at]] is not missing)

Save it as [[result]].`,
      starter: `import pandas as pd
sends = pd.read_csv("push_sends.csv")

`,
      solution: `import pandas as pd
sends = pd.read_csv("push_sends.csv")

result = sends.groupby("campaign_id", as_index=False).agg(
    sends=("send_id", "size"),
    people=("user_id", "nunique"),
    opened=("opened_at", "count"),
)
result`,
      table: 'result',
      hints: ['Three lines in agg, with three different ways to count.', '"size" counts rows, "nunique" counts different values, "count" counts values that are not missing.', 'CODE\nresult = sends.groupby("campaign_id", as_index=False).agg(\n    sends=("send_id", "size"),\n    people=("user_id", "…"),\n    opened=("…", "count"),\n)'],
      why: 'In campaign 6, sends and people are different: 520 sends to 458 people. Some users got it twice.',
      wrong: [{ code: 'import pandas as pd\nsends = pd.read_csv("push_sends.csv")\nresult = sends.groupby("campaign_id", as_index=False).agg(sends=("send_id", "size"), people=("user_id", "nunique"), opened=("opened_at", "size"))', note: 'counts every send as opened' }, { code: 'import pandas as pd\nsends = pd.read_csv("push_sends.csv")\nresult = sends.groupby("campaign_id", as_index=False).agg(sends=("send_id", "size"), people=("user_id", "size"), opened=("opened_at", "count"))', note: 'sends, not people' }],
      similar: { prompt: 'For each [[status]] in [[kyc]], calculate [[submissions]] (rows), [[people]] (different users) and [[with_reason]] (rows with a [[reject_reason]]). Save it as [[result]].', starter: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\n', solution: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\nresult = kyc.groupby("status", as_index=False).agg(submissions=("kyc_id", "size"), people=("user_id", "nunique"), with_reason=("reject_reason", "count"))', table: 'result', why: 'size, nunique, count: choose the one that matches the question.', wrong: [{ code: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\nresult = kyc.groupby("status", as_index=False).agg(submissions=("kyc_id", "size"), people=("user_id", "count"), with_reason=("reject_reason", "count"))', note: 'counts rows as people' }] } },

    { id: 's31-e3', skill: 'pandas', level: 'fix', title: 'The numbers do not add up',
      says: { from: 'Tito', text: 'The rows were not lost. They were left out politely, and nobody was told.' },
      prompt: `This is Maya's table from last month. The sum should be 3,000 users, but it is lower. Find out why, and fix it.

The missing channel should appear as the text "unknown" in [[result]].`,
      starter: `import pandas as pd
users = pd.read_csv("users.csv")

result = users.groupby("signup_channel", as_index=False).agg(users=("user_id", "size"))
print("Total:", result["users"].sum())
result`,
      solution: `import pandas as pd
users = pd.read_csv("users.csv")

users["signup_channel"] = users["signup_channel"].fillna("unknown")
result = users.groupby("signup_channel", as_index=False).agg(users=("user_id", "size"))
print("Total:", result["users"].sum())
result`,
      table: 'result',
      hints: ['Which users can have no group? You counted them in session 29.', 'pandas drops missing keys. Give them a name before you group. fillna does that.', 'CODE\nusers["signup_channel"] = users["signup_channel"].fillna("…")\nresult = …'],
      why: '187 people had no channel. With dropna=False they would appear as NaN, and "unknown" is easier to read. Here fillna is right, because it is only a label.',
      wrong: [{ code: 'import pandas as pd\nusers = pd.read_csv("users.csv")\nusers["signup_channel"] = users["signup_channel"].fillna("organic")\nresult = users.groupby("signup_channel", as_index=False).agg(users=("user_id", "size"))', note: 'counts them as organic' }],
      similar: { prompt: 'The sum of this table should be 2,537 deposits. Fix it, and show the missing method as "unknown" in [[result]].', starter: 'import pandas as pd\ndeposits = pd.read_csv("deposits.csv")\n\nresult = deposits.groupby("method", as_index=False).agg(n=("deposit_id", "size"))\nprint("Total:", result["n"].sum())', solution: 'import pandas as pd\ndeposits = pd.read_csv("deposits.csv")\n\ndeposits["method"] = deposits["method"].fillna("unknown")\nresult = deposits.groupby("method", as_index=False).agg(n=("deposit_id", "size"))\nprint("Total:", result["n"].sum())', table: 'result', why: 'Compare the sum of the groups with the number of rows every time.', wrong: [{ code: 'import pandas as pd\ndeposits = pd.read_csv("deposits.csv").dropna(subset=["method"])\nresult = deposits.groupby("method", as_index=False).agg(n=("deposit_id", "size"))', note: 'still without the missing ones' }] } },

    { id: 's31-e4', skill: 'pandas', level: 'supported', title: 'A rate for each group',
      prompt: `For each [[method]], calculate the share of deposits that **failed**, as a percentage: [[failed_pct]]. Leave out deposits without a method.

Save [[method]] and [[failed_pct]] as [[result]].`,
      starter: `import pandas as pd
deposits = pd.read_csv("deposits.csv")

deposits["failed"] = ____
`,
      solution: `import pandas as pd
deposits = pd.read_csv("deposits.csv")

deposits["failed"] = deposits["status"] == "failed"
result = deposits.groupby("method", as_index=False).agg(failed_pct=("failed", "mean"))
result["failed_pct"] = 100 * result["failed_pct"]
result`,
      table: 'result',
      hints: ['First make a column with True for failed deposits and False for the others.', 'The mean of True and False is a share between 0 and 1. Multiply the new column by 100 afterwards.', 'CODE\ndeposits["failed"] = deposits["status"] == "failed"\nresult = deposits.groupby("method", as_index=False).agg(failed_pct=("failed", "…"))\nresult["failed_pct"] = 100 * …'],
      why: 'It is the pandas way of AVG(CASE WHEN … THEN 1 ELSE 0 END).',
      wrong: [{ code: 'import pandas as pd\ndeposits = pd.read_csv("deposits.csv")\ndeposits["failed"] = deposits["status"] == "failed"\nresult = deposits.groupby("method", as_index=False).agg(failed_pct=("failed", "sum"))', note: 'a count, not a rate' }, { code: 'import pandas as pd\ndeposits = pd.read_csv("deposits.csv")\ndeposits["failed"] = deposits["status"] != "completed"\nresult = deposits.groupby("method", as_index=False).agg(failed_pct=("failed", "mean"))\nresult["failed_pct"] = 100 * result["failed_pct"]', note: 'pending counts as failed' }],
      similar: { prompt: 'For each [[campaign_id]], calculate the percentage of sends that were opened, as [[open_pct]]. Save it as [[result]].', starter: 'import pandas as pd\nsends = pd.read_csv("push_sends.csv")\n', solution: 'import pandas as pd\nsends = pd.read_csv("push_sends.csv")\nsends["opened"] = sends["opened_at"].notna()\nresult = sends.groupby("campaign_id", as_index=False).agg(open_pct=("opened", "mean"))\nresult["open_pct"] = 100 * result["open_pct"]', table: 'result', why: 'notna is the opposite of isna.', wrong: [{ code: 'import pandas as pd\nsends = pd.read_csv("push_sends.csv")\nsends["opened"] = sends["opened_at"].isna()\nresult = sends.groupby("campaign_id", as_index=False).agg(open_pct=("opened", "mean"))\nresult["open_pct"] = 100 * result["open_pct"]', note: 'the ones that were not opened' }] } },

    { id: 's31-e5', skill: 'pandas', level: 'independent', title: 'Frequent traders',
      prompt: `Find the users with **15 or more** trades. Save [[user_id]], [[trades]] (the number) and [[fees]] (the sum of [[fee_idr]]) as [[result]], with the most trades first. For equal numbers, the smaller [[user_id]] comes first.`,
      starter: `import pandas as pd
trades = pd.read_csv("trades.csv")

`,
      solution: `import pandas as pd
trades = pd.read_csv("trades.csv")

per_user = trades.groupby("user_id", as_index=False).agg(
    trades=("trade_id", "size"),
    fees=("fee_idr", "sum"),
)
result = per_user[per_user["trades"] >= 15].sort_values(["trades", "user_id"], ascending=[False, True])
result`,
      table: 'result', ordered: true,
      hints: ['Three steps: summarise, filter the summary, sort.', 'pandas has no HAVING. After agg you have a normal table, so filter it like any other table.', 'CODE\nper_user = trades.groupby("user_id", as_index=False).agg(trades=(…), fees=(…))\nresult = per_user[per_user["trades"] >= …].sort_values([…], ascending=[…])'],
      why: 'WHERE and HAVING are the same thing in pandas: a filter, before or after you group.',
      wrong: [{ code: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\nper_user = trades.groupby("user_id", as_index=False).agg(trades=("trade_id", "size"), fees=("fee_idr", "sum"))\nresult = per_user[per_user["trades"] > 15].sort_values(["trades", "user_id"], ascending=[False, True])', note: 'leaves out exactly 15' }],
      similar: { prompt: 'Find the users with more than **2** rows in [[kyc]]. Save [[user_id]] and [[submissions]] as [[result]].', starter: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\n', solution: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\nper_user = kyc.groupby("user_id", as_index=False).agg(submissions=("kyc_id", "size"))\nresult = per_user[per_user["submissions"] > 2]', table: 'result', why: 'Summarise, then filter.', wrong: [{ code: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\nper_user = kyc.groupby("user_id", as_index=False).agg(submissions=("kyc_id", "size"))\nresult = per_user[per_user["submissions"] >= 2]', note: 'exactly two is included' }] } },
  ],

  apply: {
    exercise: { id: 's31-a1', skill: 'pandas', level: 'independent', title: "Maya's board table",
      says: { from: 'Maya', text: 'It adds up. I checked it three times, because last month I did not.' },
      prompt: `For each [[signup_channel]], calculate:

- [[users]]: the number of users
- [[depositors]]: how many of them have at least one **completed** deposit
- [[deposit_pct]]: depositors as a percentage of users

Leave out emails that end in "@kancil.test", and show a missing channel as "unknown". Save it as [[result]].

New tool: [[users["user_id"].isin(some_table["user_id"])]] gives True if the user appears in the other table.`,
      starter: `import pandas as pd
users = pd.read_csv("users.csv")
deposits = pd.read_csv("deposits.csv")

`,
      solution: `import pandas as pd
users = pd.read_csv("users.csv")
deposits = pd.read_csv("deposits.csv")

completed = deposits[deposits["status"] == "completed"]
users = users[~users["email"].str.endswith("@kancil.test")].copy()
users["signup_channel"] = users["signup_channel"].fillna("unknown")
users["deposited"] = users["user_id"].isin(completed["user_id"])

result = users.groupby("signup_channel", as_index=False).agg(
    users=("user_id", "size"),
    depositors=("deposited", "sum"),
)
result["deposit_pct"] = 100 * result["depositors"] / result["users"]
result`,
      table: 'result',
      hints: ['Prepare the users table first: no test accounts, a label for missing channels, and a column that says who deposited. Then group.', 'The sum of True and False counts the True values. Calculate the percentage after agg, from the two columns.', 'CODE\ncompleted = deposits[…]\nusers = users[~users["email"].str.endswith("…")]\nusers["signup_channel"] = users["signup_channel"].fillna(…)\nusers["deposited"] = users["user_id"].isin(completed["…"])\nresult = users.groupby(…).agg(\n    users=(…),\n    depositors=("deposited", "sum"),\n)\nresult["deposit_pct"] = …'],
      why: 'isin answers yes or no for each user, so nobody is counted twice, no matter how many deposits they have. The groups add up to 2,969 real users.',
      wrong: [{ code: 'import pandas as pd\nusers = pd.read_csv("users.csv")\ndeposits = pd.read_csv("deposits.csv")\nusers = users[~users["email"].str.endswith("@kancil.test")]\nusers["signup_channel"] = users["signup_channel"].fillna("unknown")\nusers["deposited"] = users["user_id"].isin(deposits["user_id"])\nresult = users.groupby("signup_channel", as_index=False).agg(users=("user_id", "size"), depositors=("deposited", "sum"))\nresult["deposit_pct"] = 100 * result["depositors"] / result["users"]', note: 'failed deposits count too' }, { code: 'import pandas as pd\nusers = pd.read_csv("users.csv")\ndeposits = pd.read_csv("deposits.csv")\ncompleted = deposits[deposits["status"] == "completed"]\nusers = users[~users["email"].str.endswith("@kancil.test")]\nusers["deposited"] = users["user_id"].isin(completed["user_id"])\nresult = users.groupby("signup_channel", as_index=False).agg(users=("user_id", "size"), depositors=("deposited", "sum"))\nresult["deposit_pct"] = 100 * result["depositors"] / result["users"]', note: 'the unknown channel is missing' }],
      similar: { prompt: 'For each [[device]], calculate [[users]], [[traders]] (users with at least one trade) and [[trade_pct]]. Use all the users. Save it as [[result]].', starter: 'import pandas as pd\nusers = pd.read_csv("users.csv")\ntrades = pd.read_csv("trades.csv")\n', solution: 'import pandas as pd\nusers = pd.read_csv("users.csv")\ntrades = pd.read_csv("trades.csv")\nusers["traded"] = users["user_id"].isin(trades["user_id"])\nresult = users.groupby("device", as_index=False).agg(users=("user_id", "size"), traders=("traded", "sum"))\nresult["trade_pct"] = 100 * result["traders"] / result["users"]', table: 'result', why: 'A yes-or-no column, then size and sum.', wrong: [{ code: 'import pandas as pd\nusers = pd.read_csv("users.csv")\ntrades = pd.read_csv("trades.csv")\nboth = users.merge(trades, on="user_id")\nresult = both.groupby("device", as_index=False).agg(users=("user_id", "nunique"), traders=("trade_id", "size"))\nresult["trade_pct"] = 100 * result["traders"] / result["users"]', note: 'counts trades, and only users who traded' }] } },
    explain: {
      prompt: `Explain to Maya why her numbers did not add up last month, and how you prevent it now. Use 2 or 3 sentences.`,
      model: `187 people have no sign-up channel in our data, and pandas leaves out rows without a group name, without any warning. So the channels added up to less than the total. Now I show them as their own line, "unknown", and my script checks that the lines add up to the total number of users before I send anything.` },
  },

  recall: [
    { id: 's31-r1', skill: 'pandas', q: 'What does pandas do with a missing group name by default?', options: ['Makes its own group', 'Drops the rows', 'Stops with an error'], answer: 1, why: 'Use dropna=False, or fillna first. SQL keeps NULL as a group.' },
    { id: 's31-r2', skill: 'pandas', q: 'Which one is COUNT(DISTINCT user_id)?', options: ['[["count"]]', '[["size"]]', '[["nunique"]]'], answer: 2, why: '"n unique" is the number of different values.' },
    { id: 's31-r3', skill: 'pandas', q: 'What is the mean of a column with True and False?', options: ['An error', 'The share of True', 'The number of True'], answer: 1, why: 'And the sum is the number of True.' },
    { id: 's31-r4', skill: 'pandas', q: 'How do you do HAVING in pandas?', options: ['With .having()', 'With a normal filter on the summary', 'It is not possible'], answer: 1, why: 'After agg, you have a normal table.' },
    { id: 's31-r5', skill: 'pandas', q: 'How do you check a summary quickly?', options: ['The sum of the groups must match the total before grouping', 'Look at the first row', 'Run it twice'], answer: 0, why: 'You can put it in an assert line.' },
  ],

  facts: [
    { sql: 'SELECT count(*) FROM users WHERE signup_channel IS NULL', is: 187 },
    { sql: 'SELECT count(*) FROM users', is: 3000 },
    { sql: 'SELECT count(*) FROM deposits', is: 2537 },
    { sql: "SELECT count(*) FROM users WHERE email NOT LIKE '%@kancil.test'", is: 2969 },
    { sql: 'SELECT count(*) FROM push_sends WHERE campaign_id = 6', is: 520 },
    { sql: 'SELECT count(DISTINCT user_id) FROM push_sends WHERE campaign_id = 6', is: 458 },
  ],

  cheats: [
    { title: 'Group and summarise', code: 'df.groupby("method", as_index=False, dropna=False).agg(\n    n=("deposit_id", "size"),\n    users=("user_id", "nunique"),\n    total=("amount", "sum"),\n)', note: 'Without dropna=False, rows without a method disappear.' },
    { title: 'A rate for each group', code: 'df["failed"] = df["status"] == "failed"\ndf.groupby("method")["failed"].mean()', note: 'The mean of True and False is a share.' },
    { title: 'Is it in the other table?', code: 'users["deposited"] = users["user_id"].isin(deposits["user_id"])', note: 'Yes or no, so nobody is counted twice.' },
  ],
});
