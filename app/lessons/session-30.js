// Session 30: a test. You can edit this file in Notepad. "session" says where each topic was taught.
lesson({
  id: 30, kind: 'test', lang: 'python',
  title: 'Review and test 6',
  goal: 'check what stuck from sessions 26 to 29: functions, files, and the first steps in pandas.',
  files: {
    'refunds.csv': `reference,amount,reason
R-1,50000,late
R-2,,late
R-3,120000,wrong amount
R-4,80000,late
`,
    'visits.csv': `user_id,city,minutes
1,Jakarta ,12
2,jakarta,none
2,jakarta,none
3,MEDAN,7
4,Medan,20
`,
  },
  story: { from: 'Sari', role: 'Finance', text: 'Your fee function is now in three scripts, and nobody has complained. Let us see if the parts behind it are solid, before you work with larger tables next week.' },

  review: [
    { type: 'text', md: `**Functions**: inputs go in, [[return]] gives the result back. [[print]] only shows it.

**Files**: in a CSV file, everything is text. Convert with int() before you compare or calculate, and check for the empty text first.

**pandas**

CODE
df = pd.read_csv("deposits.csv")
df[(df["status"] == "completed") & (df["amount"] > 100000)]
df["method"] = df["method"].fillna("unknown")
df = df.sort_values("loaded_at").drop_duplicates("reference", keep="first")
ENDCODE

**The order for cleaning**: look, decide, clean, and write down what you changed.` },
    { type: 'whatif', title: 'the function forgets to return?', lang: 'python',
      ask: 'Both versions show 1500 on the screen. What does the last line get?',
      template: `def fee(value):
    result = value * 0.0015
    {{x}}

answer = fee(1000000)
print("answer is", answer)`,
      controls: [{ name: 'x', label: 'Last line of the function', type: 'choice', value: 'return result', options: [{ label: 'return', value: 'return result' }, { label: 'print', value: 'print(result)' }] }] },
  ],

  test: [
    { id: 't30-1', skill: 'pyfunctions', session: 26, title: 'What is x?', lang: 'choose',
      prompt: `CODE
def double(n):
    print(n * 2)

x = double(5)`,
      options: ['10', 'None', '5', 'An error'], solution: '1', why: 'The function prints 10 but returns nothing, so x is None.', wrong: [{ code: '0', note: 'mixes up print and return' }] },
    { id: 't30-2', skill: 'pyfunctions', session: 26, title: 'A conversion rate',
      prompt: 'Write [[conversion(done, total)]]. It returns the percentage: conversion(30, 120) is 25.0. If [[total]] is 0, it returns None.',
      starter: '', solution: 'def conversion(done, total):\n    if total == 0:\n        return None\n    return 100 * done / total', tests: 'check("conversion(30, 120)", conversion(30, 120), 25)\ncheck("conversion(0, 10)", conversion(0, 10), 0)\ncheck("conversion(5, 0)", conversion(5, 0), None)', why: 'Deal with the special case first.',
      wrong: [{ code: 'def conversion(done, total):\n    if total == 0:\n        return 0\n    return 100 * done / total', note: '0 is not "no answer"' }] },
    { id: 't30-3', skill: 'pyfunctions', session: 26, title: 'Fix the early return',
      prompt: '[[total_of(amounts)]] should add up the whole list, but it returns only the first amount. Fix it.',
      starter: 'def total_of(amounts):\n    total = 0\n    for a in amounts:\n        total = total + a\n        return total\n\nprint(total_of([100, 50, 25]))', solution: 'def total_of(amounts):\n    total = 0\n    for a in amounts:\n        total = total + a\n    return total\n\nprint(total_of([100, 50, 25]))', tests: 'check("total_of([100, 50, 25])", total_of([100, 50, 25]), 175)\ncheck("total_of([])", total_of([]), 0)', why: 'return ends the function. It must stand after the loop, with fewer spaces.',
      wrong: [{ code: 'def total_of(amounts):\n    for a in amounts:\n        total = 0\n        total = total + a\n    return total\ntotal_of([1])', note: 'the total starts again in every round' }] },
    { id: 't30-4', skill: 'files', session: 27, title: 'Add up a file',
      prompt: 'Read [[refunds.csv]] with the csv module (not with pandas). Add up the amounts of the refunds with the reason "late" in [[total]]. One amount is empty: leave it out.',
      starter: 'import csv\n', solution: 'import csv\n\ntotal = 0\nwith open("refunds.csv") as f:\n    for row in csv.DictReader(f):\n        if row["reason"] == "late" and row["amount"] != "":\n            total = total + int(row["amount"])', tests: 'check("total", total, 130000)', why: 'Check for the empty text, then convert.',
      wrong: [{ code: 'import csv\ntotal = 0\nwith open("refunds.csv") as f:\n    for row in csv.DictReader(f):\n        if row["amount"] != "":\n            total = total + int(row["amount"])', note: 'every reason' }] },
    { id: 't30-5', skill: 'files', session: 27, title: 'Text or number?', lang: 'choose',
      prompt: 'You read a CSV file with DictReader. In one row, [[row["amount"]]] shows 95, and in another one 1200. You compare them directly. Which one does Python call larger?',
      options: ['1200, because it is the larger number', '95, because text is compared letter by letter', 'It stops with an error'], solution: '1', why: 'The values are text, and "9" comes after "1". Python gives no warning.', wrong: [{ code: '0', note: 'forgets that they are text' }] },
    { id: 't30-6', skill: 'files', session: 27, title: 'Write a result',
      prompt: 'Write [[result.csv]] with the header [[team,score]] and one line for each entry of the dictionary.',
      starter: 'import csv\n\nscores = {"growth": 7, "finance": 9}\n', solution: 'import csv\n\nscores = {"growth": 7, "finance": 9}\nwith open("result.csv", "w", newline="") as f:\n    writer = csv.writer(f)\n    writer.writerow(["team", "score"])\n    for team, score in scores.items():\n        writer.writerow([team, score])', tests: 'import os\ncheck("The file", open("result.csv").read().split() if os.path.exists("result.csv") else "no file", ["team,score", "growth,7", "finance,9"])', why: 'Open with "w", write the header, then one row in each round.',
      wrong: [{ code: 'import csv\nscores = {"growth": 7, "finance": 9}\nwith open("result.csv", "w", newline="") as f:\n    writer = csv.writer(f)\n    for team, score in scores.items():\n        writer.writerow([team, score])', note: 'no header' }] },
    { id: 't30-7', skill: 'pandas', session: 28, title: 'Two conditions',
      prompt: 'From [[users]], save the users from the channel "referral" with an "android" [[device]] as [[result]], with only [[user_id]] and [[city]].',
      starter: 'import pandas as pd\nusers = pd.read_csv("users.csv")\n', solution: 'import pandas as pd\nusers = pd.read_csv("users.csv")\nrows = users[(users["signup_channel"] == "referral") & (users["device"] == "android")]\nresult = rows[["user_id", "city"]]', table: 'result', why: 'Rows first, then columns, with double brackets.',
      wrong: [{ code: 'import pandas as pd\nusers = pd.read_csv("users.csv")\nrows = users[(users["signup_channel"] == "referral") | (users["device"] == "android")]\nresult = rows[["user_id", "city"]]', note: 'or instead of and' }] },
    { id: 't30-8', skill: 'pandas', session: 28, title: 'The oldest pending checks',
      prompt: 'From [[kyc]], take the rows with the status "pending". Save [[kyc_id]] and [[submitted_at]] of the **5 oldest** as [[result]], oldest first.',
      starter: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\n', solution: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\nresult = kyc[kyc["status"] == "pending"].sort_values("submitted_at")[["kyc_id", "submitted_at"]].head(5)', table: 'result', ordered: true, why: 'Ascending is the default, so the oldest comes first.',
      wrong: [{ code: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\nresult = kyc[kyc["status"] == "pending"].sort_values("submitted_at", ascending=False)[["kyc_id", "submitted_at"]].head(5)', note: 'the newest' }] },
    { id: 't30-9', skill: 'pandas', session: 29, title: 'Clean the visits',
      prompt: 'Clean [[visits.csv]]: one row for each [[user_id]], tidy city names ("Jakarta"), and [[minutes]] as a number, missing where it is not a number. Save the table as [[clean]].',
      starter: 'import pandas as pd\nclean = pd.read_csv("visits.csv")\n', solution: 'import pandas as pd\nclean = pd.read_csv("visits.csv")\nclean = clean.drop_duplicates("user_id")\nclean["city"] = clean["city"].str.strip().str.title()\nclean["minutes"] = pd.to_numeric(clean["minutes"], errors="coerce")', table: 'clean', why: 'Three small steps, and each one is saved back.',
      wrong: [{ code: 'import pandas as pd\nclean = pd.read_csv("visits.csv")\nclean = clean.drop_duplicates("user_id")\nclean["city"].str.strip().str.title()\nclean["minutes"] = pd.to_numeric(clean["minutes"], errors="coerce")', note: 'the city is not saved back' }] },
    { id: 't30-10', skill: 'pandas', session: 29, title: 'Fix the average',
      prompt: 'The average fee is too low, because the missing fees became 0. Fix [[avg_fee]] for the **sell** trades.',
      starter: 'import pandas as pd\ntrades = pd.read_csv("trades.csv").fillna(0)\n\nsells = trades[trades["side"] == "sell"]\navg_fee = sells["fee_idr"].mean()\nprint(avg_fee)', solution: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\n\nsells = trades[trades["side"] == "sell"]\navg_fee = sells["fee_idr"].mean()\nprint(avg_fee)', tests: 'import pandas as pd\n_t = pd.read_csv("trades.csv")\ncheck("avg_fee", float(avg_fee), float(_t[_t["side"] == "sell"]["fee_idr"].mean()))', why: 'mean leaves missing values out by itself.',
      wrong: [{ code: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\navg_fee = trades["fee_idr"].mean()', note: 'buys are included' }] },
    { id: 't30-11', skill: 'pandas', session: 29, title: 'The latest check of each user',
      prompt: 'Keep only the **latest** row of each user in [[kyc]] (by [[submitted_at]]). Then count the users with the status "rejected" in [[n]].',
      starter: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\n', solution: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\nlatest = kyc.sort_values("submitted_at").drop_duplicates("user_id", keep="last")\nn = len(latest[latest["status"] == "rejected"])', tests: 'check("n", n, 224)', why: 'First one row for each user, then the filter. The other way round, you count users who were approved later.',
      wrong: [{ code: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\nrejected = kyc[kyc["status"] == "rejected"]\nn = rejected["user_id"].nunique()', note: 'includes users who were approved later' }] },
  ],
  recall: [],
  facts: [],
  cheats: [],
});
