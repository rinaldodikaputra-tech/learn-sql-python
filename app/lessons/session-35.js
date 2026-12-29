// Session 35: a test. You can edit this file in Notepad. "session" says where each topic was taught.
lesson({
  id: 35, kind: 'test', lang: 'python',
  title: 'Review and test 7',
  goal: 'check what stuck from sessions 28 to 34: pandas from loading to charts.',
  files: { 'people.csv': `user_id,city,spent
1, medan,500
2,Medan ,none
3,BOGOR,300
4,Bogor,100
` },
  story: { from: 'Tito', role: 'Data team', text: 'You have now built the same numbers in SQL and in pandas, and they matched. Show me that you can do it without hints, and next week you get files that nobody has cleaned.' },

  review: [
    { type: 'text', md: `**The usual order of a pandas script**

1. Load, and look: shape, dtypes, isna
2. Clean: duplicates, test accounts, status, text, types
3. Merge, with validate
4. Group and summarise
5. Check against a second number, then draw

**Four silent traps**

- A merge without validate can multiply rows.
- groupby drops missing keys.
- fillna(0) changes averages.
- UTC and Jakarta time are 7 hours apart.` },
    { type: 'text', md: `**SQL and pandas side by side**

CODE
WHERE a = 1 AND b > 2     df[(df["a"] == 1) & (df["b"] > 2)]
COUNT(DISTINCT user_id)   df["user_id"].nunique()
GROUP BY city             df.groupby("city", dropna=False)
LEFT JOIN                 a.merge(b, on="id", how="left")
ORDER BY x DESC           df.sort_values("x", ascending=False)
COALESCE(x, 'unknown')    df["x"].fillna("unknown")` },
    { type: 'whatif', title: 'you skip one cleaning step?', lang: 'python',
      ask: 'The correct total is 3,607,150,000. How far away is it with each mistake?',
      template: `import pandas as pd
d = pd.read_csv("deposits.csv")
d = d[(d["currency"] == "IDR") & (d["amount"] != 999999999)]
{{a}}
{{b}}
print(f"Rp{d['amount'].sum():,}")`,
      controls: [
        { name: 'a', label: 'Copies', type: 'choice', value: 'd = d.drop_duplicates("reference")', options: [{ label: 'removed', value: 'd = d.drop_duplicates("reference")' }, { label: 'forgotten', value: '# copies are still there' }] },
        { name: 'b', label: 'Status', type: 'choice', value: 'd = d[d["status"] == "completed"]', options: [{ label: 'completed only', value: 'd = d[d["status"] == "completed"]' }, { label: 'forgotten', value: '# all statuses' }] },
      ] },
  ],

  test: [
    { id: 't35-1', skill: 'pandas', session: 28, title: 'Fix the filter',
      prompt: 'This should show the **buy** trades with a [[quantity]] below 10. It stops with an error. Fix it, and keep the name [[result]].',
      starter: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\nresult = trades[trades["side"] == "buy" & trades["quantity"] < 10]', solution: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\nresult = trades[(trades["side"] == "buy") & (trades["quantity"] < 10)]', table: 'result', why: 'Every condition needs its own brackets.',
      wrong: [{ code: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\nresult = trades[(trades["side"] == "buy") & (trades["quantity"] <= 10)]', note: 'includes exactly 10' }] },
    { id: 't35-2', skill: 'pandas', session: 28, title: 'Filter, sort, choose',
      prompt: 'From [[deposits]], take the **pending** ones in **IDR**. Save [[deposit_id]] and [[amount]] of the **5 largest** as [[result]], largest first. For equal amounts, the smaller [[deposit_id]] comes first.',
      starter: 'import pandas as pd\ndeposits = pd.read_csv("deposits.csv")\n', solution: 'import pandas as pd\ndeposits = pd.read_csv("deposits.csv")\nrows = deposits[(deposits["status"] == "pending") & (deposits["currency"] == "IDR")]\nresult = rows.sort_values(["amount", "deposit_id"], ascending=[False, True])[["deposit_id", "amount"]].head(5)', table: 'result', ordered: true, why: 'Filter, sort, pick the columns, then take the first five.',
      wrong: [{ code: 'import pandas as pd\ndeposits = pd.read_csv("deposits.csv")\nrows = deposits[(deposits["status"] == "pending") & (deposits["currency"] == "IDR")]\nresult = rows[["deposit_id", "amount"]].head(5)', note: 'not sorted' }] },
    { id: 't35-3', skill: 'pandas', session: 29, title: 'Clean a small file',
      prompt: 'In [[people.csv]], [[city]] is untidy, and [[spent]] contains the word "none". Save the cleaned table as [[clean]]: tidy city names ("Medan"), and [[spent]] as a number, missing where it is not a number.',
      starter: 'import pandas as pd\nclean = pd.read_csv("people.csv")\n', solution: 'import pandas as pd\nclean = pd.read_csv("people.csv")\nclean["city"] = clean["city"].str.strip().str.title()\nclean["spent"] = pd.to_numeric(clean["spent"], errors="coerce")', table: 'clean', why: 'strip and title for the text, to_numeric for the numbers.',
      wrong: [{ code: 'import pandas as pd\nclean = pd.read_csv("people.csv")\nclean["city"] = clean["city"].str.strip().str.title()\nclean["spent"] = pd.to_numeric(clean["spent"], errors="coerce").fillna(0)', note: 'the unknown value became 0' }] },
    { id: 't35-4', skill: 'pandas', session: 29, title: 'Which average?', lang: 'choose',
      prompt: 'A column has the values 10, 20, and one missing value. What are [[x.mean()]] and [[x.fillna(0).mean()]]?',
      options: ['15 and 15', '15 and 10', '10 and 15', 'Both give an error'], solution: '1', why: 'mean leaves the missing value out: 30 / 2. With 0 filled in, it is 30 / 3.', wrong: [{ code: '0', note: 'thinks that 0 changes nothing' }] },
    { id: 't35-5', skill: 'pandas', session: 31, title: 'A summary without gaps',
      prompt: 'For each [[method]] in [[deposits]], calculate [[deposits]] (rows) and [[users]] (different users). A missing method must appear as "unknown". Save it as [[result]].',
      starter: 'import pandas as pd\nd = pd.read_csv("deposits.csv")\n', solution: 'import pandas as pd\nd = pd.read_csv("deposits.csv")\nd["method"] = d["method"].fillna("unknown")\nresult = d.groupby("method", as_index=False).agg(deposits=("deposit_id", "size"), users=("user_id", "nunique"))', table: 'result', why: 'Without fillna, 62 deposits would disappear.',
      wrong: [{ code: 'import pandas as pd\nd = pd.read_csv("deposits.csv")\nresult = d.groupby("method", as_index=False).agg(deposits=("deposit_id", "size"), users=("user_id", "nunique"))', note: 'the missing method is gone' }] },
    { id: 't35-6', skill: 'pandas', session: 31, title: 'A rate for each device',
      prompt: 'For each [[device]], calculate [[deposit_pct]]: the percentage of users with at least one **completed** deposit. Use all the users. Save [[device]] and [[deposit_pct]] as [[result]].',
      starter: 'import pandas as pd\nusers = pd.read_csv("users.csv")\ndeposits = pd.read_csv("deposits.csv")\n', solution: 'import pandas as pd\nusers = pd.read_csv("users.csv")\ndeposits = pd.read_csv("deposits.csv")\ncompleted = deposits[deposits["status"] == "completed"]\nusers["deposited"] = users["user_id"].isin(completed["user_id"])\nresult = users.groupby("device", as_index=False).agg(deposit_pct=("deposited", "mean"))\nresult["deposit_pct"] = 100 * result["deposit_pct"]', table: 'result', why: 'isin gives True or False for each user, and the mean of that is a share.',
      wrong: [{ code: 'import pandas as pd\nusers = pd.read_csv("users.csv")\ndeposits = pd.read_csv("deposits.csv")\nusers["deposited"] = users["user_id"].isin(deposits["user_id"])\nresult = users.groupby("device", as_index=False).agg(deposit_pct=("deposited", "mean"))\nresult["deposit_pct"] = 100 * result["deposit_pct"]', note: 'failed deposits count too' }] },
    { id: 't35-7', skill: 'pandasmerge', session: 32, title: 'Fix the multiplied total',
      prompt: 'This should be the total [[fee_idr]] of trades by users who have an **approved or rejected** row in [[kyc]]. Users with several rows are counted several times. Fix [[total]].',
      starter: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\nkyc = pd.read_csv("kyc.csv")\n\nreviewed = kyc[kyc["status"].isin(["approved", "rejected"])]\nboth = trades.merge(reviewed, on="user_id")\ntotal = both["fee_idr"].sum()\nprint(total)', solution: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\nkyc = pd.read_csv("kyc.csv")\n\nreviewed = kyc[kyc["status"].isin(["approved", "rejected"])][["user_id"]].drop_duplicates()\nboth = trades.merge(reviewed, on="user_id", validate="many_to_one")\ntotal = both["fee_idr"].sum()\nprint(total)',
      tests: 'import pandas as pd\n_t = pd.read_csv("trades.csv"); _k = pd.read_csv("kyc.csv")\ncheck("total", float(total), float(_t[_t["user_id"].isin(_k[_k["status"].isin(["approved", "rejected"])]["user_id"])]["fee_idr"].sum()))', why: 'Make the key unique before the merge, or use isin.',
      wrong: [{ code: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\nkyc = pd.read_csv("kyc.csv")\ntotal = trades.merge(kyc, on="user_id")["fee_idr"].sum()', note: 'still multiplied' }] },
    { id: 't35-8', skill: 'pandasmerge', session: 32, title: 'Merge and summarise',
      prompt: 'For each [[sector]], calculate the number of trades as [[trades]]. Bring in the sector from [[instruments]], keep every trade, and show a missing sector as "fund". Save it as [[result]].',
      starter: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\ninstruments = pd.read_csv("instruments.csv")\n', solution: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\ninstruments = pd.read_csv("instruments.csv")\nboth = trades.merge(instruments[["instrument_id", "sector"]], on="instrument_id", how="left", validate="many_to_one")\nboth["sector"] = both["sector"].fillna("fund")\nresult = both.groupby("sector", as_index=False).agg(trades=("trade_id", "size"))', table: 'result', why: 'Merge on the id, fill in the label, then group.',
      wrong: [{ code: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\ninstruments = pd.read_csv("instruments.csv")\nboth = trades.merge(instruments, on="instrument_id", how="left")\nresult = both.groupby("sector", as_index=False).agg(trades=("trade_id", "size"))', note: 'the funds are missing' }] },
    { id: 't35-9', skill: 'dates', session: 33, title: 'Months in Jakarta time',
      prompt: 'Count the KYC submissions of each month in **Jakarta time** ([[submitted_at]] is in UTC). Save [[month]] (such as "2026-01") and [[submissions]] as [[result]].',
      starter: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv", parse_dates=["submitted_at"])\n', solution: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv", parse_dates=["submitted_at"])\nlocal = kyc["submitted_at"].dt.tz_localize("UTC").dt.tz_convert("Asia/Jakarta")\nkyc["month"] = local.dt.strftime("%Y-%m")\nresult = kyc.groupby("month", as_index=False).agg(submissions=("kyc_id", "size"))', table: 'result', why: 'Label as UTC, convert, then take the month.',
      wrong: [{ code: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv", parse_dates=["submitted_at"])\nkyc["month"] = kyc["submitted_at"].dt.strftime("%Y-%m")\nresult = kyc.groupby("month", as_index=False).agg(submissions=("kyc_id", "size"))', note: 'months in UTC' }] },
    { id: 't35-10', skill: 'charts', session: 34, title: 'Fix the chart',
      prompt: 'The bars exaggerate the difference, and nobody knows what the numbers mean. Let the axis start at 0, add any title, and set the y label to "Users".',
      starter: 'import matplotlib.pyplot as plt\n\nfig, ax = plt.subplots(figsize=(5, 3.5))\nax.bar(["Sep", "Oct"], [288, 336])\nax.set_ylim(280, 340)\nplt.show()', solution: 'import matplotlib.pyplot as plt\n\nfig, ax = plt.subplots(figsize=(5, 3.5))\nax.bar(["Sep", "Oct"], [288, 336])\nax.set_title("New users rose in October")\nax.set_ylabel("Users")\nplt.show()', tests: 'c = _chart()\ncheck("The bars", c["bars"], [288, 336])\ncheck("The axis starts at 0", c["bottom"], 0)\ncheck("It has a title", c["title"] != "", True)\ncheck("Y label", c["ylabel"], "Users")', why: 'Bars start at 0 by default, so you only had to remove the line with set_ylim.',
      wrong: [{ code: 'import matplotlib.pyplot as plt\nfig, ax = plt.subplots()\nax.bar(["Sep", "Oct"], [288, 336])\nax.set_ylim(280, 340)\nax.set_title("New users")\nax.set_ylabel("Users")', note: 'the axis is still cut' }] },
    { id: 't35-11', skill: 'charts', session: 34, title: 'Two totals', lang: 'choose',
      prompt: 'SQL gives 350 trades for March, and pandas gives 362. In every other month, both agree. What is the best next step?',
      options: ['Report the SQL number, because databases are more reliable', 'List the March rows that are in one result but not in the other', 'Report about 356', 'Run both again and hope that they agree'], solution: '1', why: 'You already know where the difference is. Now look at the rows themselves: they usually show the reason in a minute.', wrong: [{ code: '0', note: 'trusts one tool' }] },
  ],
  recall: [],
  facts: [
    { sql: "SELECT sum(amount)::BIGINT::DOUBLE FROM (SELECT DISTINCT reference, amount FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999)", is: 3607150000 },
    { sql: 'SELECT count(*) FROM deposits WHERE method IS NULL', is: 62 },
  ],
  cheats: [],
});
