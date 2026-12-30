// Session 32. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Python code stands between ` marks. Keep the spaces at the start of each line: Python needs them.
lesson({
  id: 32, lang: 'python',
  title: 'Merging tables',
  case: 'Two totals, one file',
  goal: 'join two tables in pandas, and let pandas stop you when the join would multiply rows.',

  files: {
    'small_deposits.csv': `deposit_id,user_id,amount
1,7,500
2,8,200
3,9,300
`,
    'small_kyc.csv': `user_id,status
7,rejected
7,approved
8,approved
`,
  },

  story: {
    from: 'Sari', role: 'Finance',
    text: 'Two people sent me the deposit total. One says Rp3.66 billion, the other says Rp4.15 billion, and both used the same file. Which one is right, and how do I stop this from happening again?',
    thanks: 'I have sent your three sentences to both of them. The script with the check is the only one we use now.',
  },

  learn: [
    { type: 'text', md: `A JOIN is called **merge** in pandas. Everything you know about joins still holds, and so does the trap: if the key repeats in the other table, your rows multiply.

pandas has something that SQL does not have. You can say what you expect, and it checks that for you.` },
    { type: 'example', title: 'Add the city to each deposit', lang: 'python',
      code: `import pandas as pd
deposits = pd.read_csv("deposits.csv")
users = pd.read_csv("users.csv")

both = deposits.merge(
    users[["user_id", "city"]],
    on="user_id",
    how="left",
    validate="many_to_one",
)
print(len(deposits), len(both))
both.head(3)`,
      steps: [
        ['deposits.merge(…)', 'deposits is the left table.'],
        ['users[["user_id", "city"]]', 'The right table, with only the columns that you need: the key and the city.'],
        ['on="user_id"', 'The key that connects them. It must have the same name in both tables.'],
        ['how="left"', 'Keep every deposit. Without this line, merge does an INNER JOIN.'],
        ['validate="many_to_one"', 'Many deposits, one user. If a user appears twice on the right, pandas stops.'],
        ['print(len(…), len(…))', 'The number of rows before and after. In a left join to a unique key, they are equal.'],
      ] },
    { type: 'visual', spec: { kind: 'steps', title: 'How 1,000 becomes 1,500',
      code: `import pandas as pd
dep = pd.read_csv("small_deposits.csv")
kyc = pd.read_csv("small_kyc.csv")
new = dep.merge(kyc, on="user_id", how="left")
before = dep["amount"].sum()
after = new["amount"].sum()`,
      notes: { 3: 'User 7 has two rows here.', 4: 'Deposit 1 now appears twice. Deposit 3 has no match, so its status is empty.', 6: 'The 500 of user 7 is counted twice.' } } },
    { type: 'text', md: `**Today's concept: write down what you expect**

- [[validate="many_to_one"]]: the key is unique in the **right** table. You need this one most often.
- [[validate="one_to_one"]]: the key is unique in both.
- [[validate="one_to_many"]]: the key is unique in the left table.

If it is not true, you get a MergeError. That is good news: you found the problem before Sari did. Then make the right table unique (drop_duplicates, or a filter), and merge again.

**What did not match?**

[[indicator=True]] adds a column [[_merge]] with "both", "left_only" or "right_only".` },
    { type: 'whatif', title: 'you merge another way?', lang: 'python',
      ask: 'Which choice gives the correct total of 1,000? Why does "approved only" with an inner join lose money?',
      template: `import pandas as pd
dep = pd.read_csv("small_deposits.csv")
kyc = pd.read_csv("small_kyc.csv"){{r}}

both = dep.merge(kyc, on="user_id", how="{{h}}")
print(both)
print("Total:", both["amount"].sum())`,
      controls: [
        { name: 'h', label: 'how', type: 'choice', value: 'left', options: [{ label: 'left', value: 'left' }, { label: 'inner', value: 'inner' }] },
        { name: 'r', label: 'Rows from kyc', type: 'choice', value: '', options: [{ label: 'all', value: '' }, { label: 'approved only', value: '\nkyc = kyc[kyc["status"] == "approved"]' }, { label: 'one per user', value: '\nkyc = kyc.drop_duplicates("user_id", keep="last")' }] },
      ] },
    { type: 'work', md: `Three habits make your merges safe: print the number of rows before and after, write validate, and compare the total before and after. Together they take ten seconds.` },
  ],

  practice: [
    { id: 's32-e1', skill: 'pandasmerge', level: 'guided', title: 'Names for the campaigns',
      prompt: `Add the campaign [[name]] to each row of [[push_sends]]. Keep every send, and let pandas check that a campaign appears only once.

Save [[send_id]] and [[name]] as [[result]].`,
      starter: `import pandas as pd
sends = pd.read_csv("push_sends.csv")
campaigns = pd.read_csv("push_campaigns.csv")

both = sends.merge(
    campaigns[["campaign_id", "name"]],
    on=____,
    how=____,
    validate=____,
)
result = both[["send_id", "name"]]
print(len(sends), len(result))`,
      solution: `import pandas as pd
sends = pd.read_csv("push_sends.csv")
campaigns = pd.read_csv("push_campaigns.csv")

both = sends.merge(
    campaigns[["campaign_id", "name"]],
    on="campaign_id",
    how="left",
    validate="many_to_one",
)
result = both[["send_id", "name"]]
print(len(sends), len(result))`,
      table: 'result',
      tests: 'check("It uses validate", "validate=" in _code.replace(" ", ""), True)',
      hints: ['Which column is in both tables? Which table must keep all its rows?', 'The key is campaign_id. Many sends belong to one campaign.', 'CODE\n    on="campaign_id",\n    how="left",\n    validate="many_to_…",'],
      why: 'The number of rows is the same before and after. That is what you want to see.',
      wrong: [{ code: 'import pandas as pd\nsends = pd.read_csv("push_sends.csv")\ncampaigns = pd.read_csv("push_campaigns.csv")\nboth = campaigns.merge(sends, on="campaign_id", how="left").head(100)\nresult = both[["send_id", "name"]]', note: 'only a part, and no check' }],
      similar: { prompt: 'Add the [[ticker]] to each trade, with [[instrument_id]] as the key. Keep every trade, and use validate. Save [[trade_id]] and [[ticker]] as [[result]].', starter: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\ninstruments = pd.read_csv("instruments.csv")\n', solution: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\ninstruments = pd.read_csv("instruments.csv")\nboth = trades.merge(instruments[["instrument_id", "ticker"]], on="instrument_id", how="left", validate="many_to_one")\nresult = both[["trade_id", "ticker"]]', table: 'result', tests: 'check("It uses validate", "validate=" in _code.replace(" ", ""), True)', why: 'KOPI has two instrument_ids. With the id as the key, nothing is multiplied.', wrong: [{ code: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\ninstruments = pd.read_csv("instruments.csv")\nboth = trades.merge(instruments[["instrument_id", "ticker"]], on="instrument_id", how="left")\nresult = both[["trade_id", "ticker"]]', note: 'without validate' }] } },

    { id: 's32-e2', skill: 'pandasmerge', level: 'supported', title: 'Who has never deposited?',
      prompt: `Find the users **without any row** in [[deposits]]. Save their [[user_id]] and [[email]] as [[result]].

Use a left merge with [[indicator=True]], or another way that you know.`,
      starter: `import pandas as pd
users = pd.read_csv("users.csv")
deposits = pd.read_csv("deposits.csv")

`,
      solution: `import pandas as pd
users = pd.read_csv("users.csv")
deposits = pd.read_csv("deposits.csv")

payers = deposits[["user_id"]].drop_duplicates()
both = users.merge(payers, on="user_id", how="left", indicator=True, validate="one_to_one")
result = both[both["_merge"] == "left_only"][["user_id", "email"]]
result`,
      table: 'result',
      hints: ['In SQL you used LEFT JOIN and IS NULL. What shows you here that there was no match?', 'With indicator=True, the column _merge says "left_only" for users without a deposit. Merge with the list of user_ids from deposits.', 'CODE\nboth = users.merge(deposits[["user_id"]].drop_duplicates(), on="user_id", how="left", indicator=True)\nresult = both[both["_merge"] == "…"][["user_id", "email"]]'],
      why: '[[users[~users["user_id"].isin(deposits["user_id"])]]] gives the same answer and is shorter. The indicator is useful when you also want to see the matches.',
      wrong: [{ code: 'import pandas as pd\nusers = pd.read_csv("users.csv")\ndeposits = pd.read_csv("deposits.csv")\nresult = users[users["user_id"].isin(deposits["user_id"])][["user_id", "email"]]', note: 'the users with a deposit' }],
      similar: { prompt: 'Find the instruments that nobody has traded. Save [[instrument_id]] and [[ticker]] as [[result]]. (Perhaps there are very few.)', starter: 'import pandas as pd\ninstruments = pd.read_csv("instruments.csv")\ntrades = pd.read_csv("trades.csv")\n', solution: 'import pandas as pd\ninstruments = pd.read_csv("instruments.csv")\ntrades = pd.read_csv("trades.csv")\nresult = instruments[~instruments["instrument_id"].isin(trades["instrument_id"])][["instrument_id", "ticker"]]', table: 'result', why: 'The old listing of KOPI is not active any more. Checks like this find such rows.', wrong: [{ code: 'import pandas as pd\ninstruments = pd.read_csv("instruments.csv")\ntrades = pd.read_csv("trades.csv")\nresult = instruments[instruments["instrument_id"].isin(trades["instrument_id"])][["instrument_id", "ticker"]]', note: 'the ones that were traded' }] } },

    { id: 's32-e3', skill: 'pandasmerge', level: 'fix', title: 'Rp4.15 billion',
      says: { from: 'Tito', text: 'One small word, validate, and this would have stopped on the first day.' },
      prompt: `This is the script behind the higher number. It wants the total of deposits from users who have sent an identity check, but the result is too high.

Add [[validate="many_to_one"]] to see the problem. Then fix the script, so that every deposit counts once. Save the sum as [[total]].`,
      starter: `import pandas as pd
deposits = pd.read_csv("deposits.csv")
kyc = pd.read_csv("kyc.csv")
completed = deposits[(deposits["status"] == "completed") & (deposits["currency"] == "IDR") & (deposits["amount"] != 999999999)]

both = completed.merge(kyc, on="user_id")
total = both["amount"].sum()
print(f"Rp{total:,}")`,
      solution: `import pandas as pd
deposits = pd.read_csv("deposits.csv")
kyc = pd.read_csv("kyc.csv")
completed = deposits[(deposits["status"] == "completed") & (deposits["currency"] == "IDR") & (deposits["amount"] != 999999999)]

checked = kyc[["user_id"]].drop_duplicates()
both = completed.merge(checked, on="user_id", validate="many_to_one")
total = both["amount"].sum()
print(f"Rp{total:,}")`,
      tests: 'check("total", total, 3662200000)',
      hints: ['How many rows can one user have in kyc? What happens to their deposits in the merge?', 'You only want to know if the user is in kyc. So take only the column user_id, and remove the duplicates before you merge.', 'CODE\nchecked = kyc[["user_id"]].drop_duplicates()\nboth = completed.merge(checked, on="user_id", validate="…")'],
      why: 'Some users tried the identity check two or three times, so their deposits were counted two or three times. validate would have stopped the script on the first day.',
      wrong: [{ code: 'import pandas as pd\ndeposits = pd.read_csv("deposits.csv")\nkyc = pd.read_csv("kyc.csv")\ncompleted = deposits[(deposits["status"] == "completed") & (deposits["currency"] == "IDR") & (deposits["amount"] != 999999999)]\nboth = completed.merge(kyc, on="user_id").drop_duplicates(["user_id", "amount"])\ntotal = both["amount"].sum()', note: 'removes real deposits with equal amounts' }],
      similar: { prompt: 'This counts deposits per experiment group, but a user in both groups appears twice. Fix it: leave out users who are in more than one [[variant]]. Save [[variant]] and [[users]] as [[result]].', starter: 'import pandas as pd\na = pd.read_csv("experiment_assignments.csv")\na = a[a["experiment_id"] == 2]\n\nresult = a.groupby("variant", as_index=False).agg(users=("user_id", "nunique"))\nprint(result["users"].sum(), "but there are only", a["user_id"].nunique(), "users")', solution: 'import pandas as pd\na = pd.read_csv("experiment_assignments.csv")\na = a[a["experiment_id"] == 2]\n\nper_user = a.groupby("user_id", as_index=False).agg(variants=("variant", "nunique"))\ngood = per_user[per_user["variants"] == 1]\na = a[a["user_id"].isin(good["user_id"])]\nresult = a.groupby("variant", as_index=False).agg(users=("user_id", "nunique"))', table: 'result', why: 'Ten users saw both versions, so they cannot tell us which one worked. You will need this in the capstone.', wrong: [{ code: 'import pandas as pd\na = pd.read_csv("experiment_assignments.csv")\na = a[a["experiment_id"] == 2]\na = a.drop_duplicates("user_id")\nresult = a.groupby("variant", as_index=False).agg(users=("user_id", "nunique"))', note: 'keeps them in one group' }] } },

    { id: 's32-e4', skill: 'pandasmerge', level: 'supported', title: 'Different names for the key',
      prompt: `[[accounts]] comes from another system, and its key is called [[id]]. Merge it with [[orders]], where the key is called [[user_id]]. Keep every order.

With different names, write [[left_on="…", right_on="…"]] instead of on. Save [[user_id]], [[amount]] and [[country]] as [[result]].`,
      starter: `import pandas as pd
orders = pd.DataFrame({"user_id": [7, 8, 8, 9], "amount": [500, 200, 100, 300]})
accounts = pd.DataFrame({"id": [7, 8], "country": ["ID", "SG"]})

`,
      solution: `import pandas as pd
orders = pd.DataFrame({"user_id": [7, 8, 8, 9], "amount": [500, 200, 100, 300]})
accounts = pd.DataFrame({"id": [7, 8], "country": ["ID", "SG"]})

both = orders.merge(accounts, left_on="user_id", right_on="id", how="left", validate="many_to_one")
result = both[["user_id", "amount", "country"]]
result`,
      table: 'result',
      hints: ['Which table is on the left? Its key belongs to left_on.', 'orders is on the left, so left_on="user_id" and right_on="id". To keep every order, choose how.', 'CODE\nboth = orders.merge(accounts, left_on="user_id", right_on="…", how="…", validate="…")\nresult = both[[…]]'],
      why: 'User 9 has no account in the other system, so the country is missing. In an inner merge, the order of 300 would disappear.',
      wrong: [{ code: 'import pandas as pd\norders = pd.DataFrame({"user_id": [7, 8, 8, 9], "amount": [500, 200, 100, 300]})\naccounts = pd.DataFrame({"id": [7, 8], "country": ["ID", "SG"]})\nboth = orders.merge(accounts, left_on="user_id", right_on="id")\nresult = both[["user_id", "amount", "country"]]', note: 'loses user 9' }],
      similar: { prompt: 'The key is text in one table ("7") and a number in the other (7), so merge stops. Turn [[id]] into a whole number with [[.astype(int)]], and merge. Keep every order. Save [[user_id]] and [[level]] as [[result]].', starter: 'import pandas as pd\norders = pd.DataFrame({"user_id": [7, 8, 9]})\nlevels = pd.DataFrame({"id": ["7", "9"], "level": ["gold", "basic"]})\n', solution: 'import pandas as pd\norders = pd.DataFrame({"user_id": [7, 8, 9]})\nlevels = pd.DataFrame({"id": ["7", "9"], "level": ["gold", "basic"]})\nlevels["id"] = levels["id"].astype(int)\nboth = orders.merge(levels, left_on="user_id", right_on="id", how="left")\nresult = both[["user_id", "level"]]', table: 'result', why: 'Check the types of both keys with .dtypes when a merge stops or finds nothing.', wrong: [{ code: 'import pandas as pd\norders = pd.DataFrame({"user_id": [7, 8, 9]})\nlevels = pd.DataFrame({"id": ["7", "9"], "level": ["gold", "basic"]})\nboth = orders.merge(levels, left_on="user_id", right_on="id", how="left")\nresult = both[["user_id", "level"]]', note: 'text and number do not match', error: true }] } },
  ],

  apply: {
    exercise: { id: 's32-a1', skill: 'pandasmerge', level: 'independent', title: 'Fees by market',
      says: { from: 'Sari', text: 'Fees by market, and the total still matches. That is how I like it.' },
      prompt: `Sari wants the trade fees for each [[market]] and [[asset_type]], without test accounts.

- Merge [[trades]] with [[instruments]], and check that the key is unique.
- Leave out trades of users whose email ends in "@kancil.test".
- Save [[market]], [[asset_type]], [[trades]] (the number) and [[fees]] (the sum of [[fee_idr]]) as [[result]].
- Add an [[assert]] line that the number of rows did not change in the merge.`,
      starter: `import pandas as pd
trades = pd.read_csv("trades.csv")
instruments = pd.read_csv("instruments.csv")
users = pd.read_csv("users.csv")

`,
      solution: `import pandas as pd
trades = pd.read_csv("trades.csv")
instruments = pd.read_csv("instruments.csv")
users = pd.read_csv("users.csv")

both = trades.merge(instruments[["instrument_id", "market", "asset_type"]], on="instrument_id", how="left", validate="many_to_one")
assert len(both) == len(trades)

test_users = users[users["email"].str.endswith("@kancil.test")]
real = both[~both["user_id"].isin(test_users["user_id"])]
result = real.groupby(["market", "asset_type"], as_index=False, dropna=False).agg(
    trades=("trade_id", "size"),
    fees=("fee_idr", "sum"),
)
result`,
      table: 'result',
      tests: 'check("It uses validate", "validate=" in _code.replace(" ", ""), True)\ncheck("It has an assert line", any(l.strip().startswith("assert ") for l in _code.split("\\n")), True)',
      hints: ['Three parts: merge and check, remove the test accounts, summarise.', 'For the test accounts, make a small table of them and use isin with ~. For two keys, give groupby a list.', 'CODE\nboth = trades.merge(instruments[[…]], on="…", how="left", validate="…")\nassert len(both) == len(trades)\ntest_users = users[…]\nreal = both[~both["user_id"].isin(…)]\nresult = real.groupby(["market", "asset_type"], as_index=False).agg(…)'],
      why: 'You brought in only three columns of instruments. Both tables have a column called price or name more often than you think, and pandas would call them name_x and name_y.',
      wrong: [{ code: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\ninstruments = pd.read_csv("instruments.csv")\nboth = trades.merge(instruments, on="instrument_id", how="left", validate="many_to_one")\nassert len(both) == len(trades)\nresult = both.groupby(["market", "asset_type"], as_index=False).agg(trades=("trade_id", "size"), fees=("fee_idr", "sum"))', note: 'test accounts are included' }],
      similar: { prompt: 'For each campaign [[goal]], calculate [[sends]] and [[opened]] (the number of sends that were opened). Merge [[push_sends]] with [[push_campaigns]], use validate, and add an assert on the number of rows. Save it as [[result]].', starter: 'import pandas as pd\nsends = pd.read_csv("push_sends.csv")\ncampaigns = pd.read_csv("push_campaigns.csv")\n', solution: 'import pandas as pd\nsends = pd.read_csv("push_sends.csv")\ncampaigns = pd.read_csv("push_campaigns.csv")\nboth = sends.merge(campaigns[["campaign_id", "goal"]], on="campaign_id", how="left", validate="many_to_one")\nassert len(both) == len(sends)\nresult = both.groupby("goal", as_index=False, dropna=False).agg(sends=("send_id", "size"), opened=("opened_at", "count"))', table: 'result', tests: 'check("It uses validate", "validate=" in _code.replace(" ", ""), True)\ncheck("It has an assert line", any(l.strip().startswith("assert ") for l in _code.split("\\n")), True)', why: 'Merge, check, summarise. The order is always the same.', wrong: [{ code: 'import pandas as pd\nsends = pd.read_csv("push_sends.csv")\ncampaigns = pd.read_csv("push_campaigns.csv")\nboth = sends.merge(campaigns[["campaign_id", "goal"]], on="campaign_id", how="left", validate="many_to_one")\nassert len(both) == len(sends)\nresult = both.groupby("goal", as_index=False).agg(sends=("send_id", "size"), opened=("opened_at", "size"))', note: 'every send counts as opened' }] } },
    explain: {
      prompt: `Answer Sari in 3 short sentences: which total is right, why was the other one too high, and what stops it next time?`,
      model: `Rp3.66 billion is the right one of the two. The other script joined each deposit to every identity check of the user, so if somebody tried twice, their money was counted twice. From now on, the script states that a user may appear only once in the second table, and it stops with an error if that is not true. (One more thing: 39 payments are recorded twice in the file itself. Without these copies, the total is Rp3.61 billion.)` },
  },

  recall: [
    { id: 's32-r1', skill: 'pandasmerge', q: 'What kind of join does [[merge]] do if you do not write how=?', options: ['Left join', 'Inner join', 'Full join'], answer: 1, why: 'Rows without a match disappear, so write how="left" when you want to keep them.' },
    { id: 's32-r2', skill: 'pandasmerge', q: 'What does [[validate="many_to_one"]] check?', options: ['That the key is unique in the right table', 'That the key is unique in the left table', 'That all rows match'], answer: 0, why: 'Then your rows cannot multiply.' },
    { id: 's32-r3', skill: 'pandasmerge', q: 'You get a MergeError from validate. What is the right next step?', options: ['Remove validate', 'Find and fix the duplicates in the right table', 'Use an inner join'], answer: 1, why: 'The error found a real problem.' },
    { id: 's32-r4', skill: 'pandasmerge', q: 'How do you see which rows found no match?', options: ['[[indicator=True]]', '[[validate=True]]', '[[on=None]]'], answer: 0, why: 'It adds the column _merge.' },
    { id: 's32-r5', skill: 'pandasmerge', q: '2,537 rows before a left merge, 2,893 after. What happened?', options: ['Nothing, that is normal', 'Some keys appear more than once in the right table', 'Some rows had no match'], answer: 1, why: 'A left merge never loses rows. If there are more, the right key repeats.' },
  ],

  facts: [
    { sql: "SELECT round(sum(amount) / 1e9, 2)::DOUBLE FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999", is: 3.66 },
    { sql: "SELECT round(sum(d.amount) / 1e9, 2)::DOUBLE FROM deposits d JOIN kyc k USING (user_id) WHERE d.status = 'completed' AND d.currency = 'IDR' AND d.amount <> 999999999", is: 4.15 },
    { sql: "SELECT round(sum(amount) / 1e9, 2)::DOUBLE FROM (SELECT DISTINCT reference, amount FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999)", is: 3.61 },
    { py: 'import pandas as pd\nlen(pd.read_csv("deposits.csv").merge(pd.read_csv("kyc.csv"), on="user_id", how="left"))', is: 2893 },
    { sql: 'SELECT count(*) FROM (SELECT user_id FROM experiment_assignments WHERE experiment_id = 2 GROUP BY 1 HAVING count(DISTINCT variant) > 1)', is: 10 },
  ],

  cheats: [
    { title: 'A safe merge', code: 'both = deposits.merge(\n    users[["user_id", "city"]],\n    on="user_id", how="left", validate="many_to_one",\n)\nassert len(both) == len(deposits)', note: 'validate stops you if a key repeats in the right table.' },
    { title: 'What did not match?', code: 'both = a.merge(b, on="id", how="left", indicator=True)\nboth[both["_merge"] == "left_only"]', note: '' },
    { title: 'Different key names', code: 'a.merge(b, left_on="user_id", right_on="id", how="left")', note: 'Both keys need the same type. Check with .dtypes.' },
  ],
});
