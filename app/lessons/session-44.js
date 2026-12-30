// Session 44. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Python code stands between ` marks. Keep the spaces at the start of each line: Python needs them.
lesson({
  id: 44, lang: 'python',
  title: 'Analysing the result',
  case: 'Yes or no?',
  goal: 'measure the effect of a test in Python, say how sure you are, and show it in one honest chart.',

  // Hidden code that runs first. It writes experiment.csv (the table from session 43) and raw_export.csv.
  setup: `import pandas as _pd
_a = _pd.read_csv("experiment_assignments.csv", parse_dates=["assigned_at"])
_u = _pd.read_csv("users.csv")
_d = _pd.read_csv("deposits.csv", parse_dates=["created_at"])
_f = _d[_d["status"] == "completed"].groupby("user_id")["created_at"].min().rename("first_deposit_at").reset_index()
_t = _a[_a["experiment_id"] == 2].merge(_u[["user_id", "email", "device"]], on="user_id").merge(_f, on="user_id", how="left")
_t["converted"] = ((_t["first_deposit_at"] >= _t["assigned_at"]) & (_t["first_deposit_at"] < _t["assigned_at"] + _pd.Timedelta(days=7))).astype(int)
_cols = ["user_id", "variant", "device", "assigned_at", "first_deposit_at", "converted"]
_t[["user_id", "email", "variant", "device", "converted"]].to_csv("raw_export.csv", index=False)
_t = _t[~_t["email"].str.endswith("@kancil.test") & ~_t["user_id"].duplicated(keep=False)]
_t[_cols].sort_values("user_id").to_csv("experiment.csv", index=False)`,

  story: {
    from: 'Maya', role: 'Growth',
    text: 'Tito says that your table is ready. So: did the reminder work, yes or no? I have a slide with a big arrow on it, and I only need to know if it points up.',
    thanks: 'A range is not what I hoped for, but I understand it. I will take the arrow off the slide and put your two numbers on it.',
  },

  learn: [
    { type: 'text', md: `The file [[experiment.csv]] is the table that you built in session 43: one row for each of the 622 people.

Start with the plain comparison. [[converted]] is 1 or 0, so its **sum** is the number of people who deposited, and its **mean** is the rate.` },
    { type: 'example', title: 'The two groups', lang: 'python',
      code: `import pandas as pd

test = pd.read_csv("experiment.csv")

groups = test.groupby("variant").agg(
    users=("user_id", "size"),
    converted=("converted", "sum"),
)
groups`,
      steps: [
        ['groupby("variant")', 'One row for control, and one for treatment.'],
        ['"size"', 'All people in the group.'],
        ['"sum"', 'Adding ones and zeros counts the ones.'],
      ] },
    { type: 'text', md: `**Today's concept: a range, not one number**

Your test used 622 people. With 622 other people, the difference would come out a little different. So a single number sounds more exact than it is.

The **95% confidence interval** is a range around the difference. If we repeated the test many times and made such a range each time, about 95 of 100 ranges would contain the true effect.

- The range does **not** include 0: hard to explain by chance.
- The range **includes** 0: the test cannot tell. That is not the same as "no effect".` },
    { type: 'example', title: 'The range, step by step', lang: 'python',
      code: `# 200 people in each group: 40 and 56 said yes
rate_a = 40 / 200
rate_b = 56 / 200

# how much each rate can move by chance
wobble_a = rate_a * (1 - rate_a) / 200
wobble_b = rate_b * (1 - rate_b) / 200
margin = 1.96 * (wobble_a + wobble_b) ** 0.5

diff = rate_b - rate_a
print("Difference:", round(100 * diff, 1), "points")
print("From", round(100 * (diff - margin), 1), "to", round(100 * (diff + margin), 1))`,
      steps: [
        ['rate * (1 - rate) / n', 'The usual formula for how much a rate moves by chance. More people make it smaller.'],
        ['** 0.5', 'The square root.'],
        ['1.96', 'The number that belongs to 95%. You do not need to remember why.'],
        ['diff - margin', 'The low end of the range. Here it is just below 0, so this test cannot tell.'],
      ] },
    { type: 'whatif', title: 'the same rates came from more people?', lang: 'python',
      ask: 'The two rates never change: 20% and 28%. How many people do you need, so that the range no longer includes 0?',
      template: `n = {{n}}          # people in each group
rate_a, rate_b = 0.20, 0.28

margin = 1.96 * (rate_a * (1 - rate_a) / n + rate_b * (1 - rate_b) / n) ** 0.5
diff = rate_b - rate_a

print("Difference: 8.0 points")
print("From", round(100 * (diff - margin), 1), "to", round(100 * (diff + margin), 1))`,
      controls: [{ name: 'n', label: 'People in each group', type: 'range', min: 50, max: 1000, step: 50, value: 100, unit: 'number' }] },
    { type: 'text', md: `**The trap: small slices**

After the main result, people always ask: "And on iPhones? And in Medan?" Each slice has fewer people, so its range is much wider. If you cut often enough, one slice will look great by chance, and another one terrible.

Slices give you **questions for the next test**, not answers.` },
    { type: 'visual', spec: { kind: 'steps', title: 'A smaller group, a wider range',
      code: `def margin(rate, n):
    wobble = 2 * rate * (1 - rate) / n
    return round(196 * wobble ** 0.5, 1)
everyone = margin(0.33, 311)
iphones = margin(0.33, 98)
one_city = margin(0.33, 20)`,
      notes: { 4: 'All 622 people, 311 in each group: plus or minus 7.4 points.', 5: 'Only iPhones, about 98 in each group: the range is almost twice as wide.', 6: 'One small city: almost any result is possible.' } } },
    { type: 'work', md: `"Did it work?" has three parts: how large is the difference, how sure are we, and is it worth it? Give the first two together, always: "9.9 points, probably between 2.5 and 17.3". You will do the third part in the last session.` },
  ],

  practice: [
    { id: 's44-e1', skill: 'abtest', level: 'guided', title: 'The two rates',
      says: { from: 'Maya', text: '38 against 28! So the arrow points up?' },
      prompt: `From [[experiment.csv]], make the table [[result]] with one row for each [[variant]]: [[users]], [[converted]] and [[rate]], the share in percent, rounded to 1 decimal.`,
      starter: `import pandas as pd
test = pd.read_csv("experiment.csv")

result = test.groupby("variant", as_index=False).agg(
    users=("user_id", ____),
    converted=("converted", ____),
)
result["rate"] = (____).round(1)
result`,
      solution: `import pandas as pd
test = pd.read_csv("experiment.csv")

result = test.groupby("variant", as_index=False).agg(
    users=("user_id", "size"),
    converted=("converted", "sum"),
)
result["rate"] = (100 * result["converted"] / result["users"]).round(1)
result`,
      table: 'result',
      hints: ['Two gaps are the names of functions, in quotes. They are in the example.', 'The rate is 100 times one column divided by another column of result.', 'CODE\n    users=("user_id", "size"),\n    converted=("converted", "sum"),\n)\nresult["rate"] = (100 * result["converted"] / result[…]).round(1)'],
      why: 'Control: 93 of 327, or 28.4%. With the reminder: 113 of 295, or 38.3%. That is 9.9 points more. The next question is always: could it be chance?',
      wrong: [{ code: 'import pandas as pd\ntest = pd.read_csv("experiment.csv")\nresult = test.groupby("variant", as_index=False).agg(users=("first_deposit_at", "count"), converted=("converted", "sum"))\nresult["rate"] = (100 * result["converted"] / result["users"]).round(1)', note: 'divides by the depositors, not by everyone' }],
      similar: { prompt: 'The same table, but for each [[device]] in place of the variant. Save it as [[result]].', starter: 'import pandas as pd\ntest = pd.read_csv("experiment.csv")\n', solution: 'import pandas as pd\ntest = pd.read_csv("experiment.csv")\nresult = test.groupby("device", as_index=False).agg(users=("user_id", "size"), converted=("converted", "sum"))\nresult["rate"] = (100 * result["converted"] / result["users"]).round(1)', table: 'result', why: 'Both devices are close to 33%. This compares devices, not the reminder.', wrong: [{ code: 'import pandas as pd\ntest = pd.read_csv("experiment.csv")\nresult = test.groupby("device", as_index=False).agg(users=("user_id", "size"), converted=("converted", "size"))\nresult["rate"] = (100 * result["converted"] / result["users"]).round(1)', note: 'size counts the zeros too' }] } },

    { id: 's44-e2', skill: 'abtest', level: 'supported', title: 'A function for the range',
      prompt: `Write [[likely_range(yes_a, all_a, yes_b, all_b)]]. It returns two numbers: the low and the high end of the 95% range for **rate B minus rate A**, in points, each rounded to 1 decimal.

Then use it for the reminder test. (To return two numbers, write [[return low, high]].)`,
      starter: `def likely_range(yes_a, all_a, yes_b, all_b):
    rate_a = yes_a / all_a
    rate_b = yes_b / all_b
    margin = ____
    low = ____
    high = ____
    return round(100 * low, 1), round(100 * high, 1)

print(likely_range(93, 327, 113, 295))`,
      solution: `def likely_range(yes_a, all_a, yes_b, all_b):
    rate_a = yes_a / all_a
    rate_b = yes_b / all_b
    margin = 1.96 * (rate_a * (1 - rate_a) / all_a + rate_b * (1 - rate_b) / all_b) ** 0.5
    low = rate_b - rate_a - margin
    high = rate_b - rate_a + margin
    return round(100 * low, 1), round(100 * high, 1)

print(likely_range(93, 327, 113, 295))`,
      tests: `check("The reminder test", tuple(likely_range(93, 327, 113, 295)), (2.5, 17.3))
check("The example: 40 and 56 of 200", tuple(likely_range(40, 200, 56, 200)), (-0.3, 16.3))
check("The sign-up form", tuple(likely_range(125, 143, 96, 112)), (-10.2, 6.8))`,
      hints: ['The second example calculates everything for 200 people in each group. Which numbers must become variables?', 'Each rate has its own group size: rate_a goes with all_a, and rate_b with all_b.', 'CODE\n    margin = 1.96 * (rate_a * (1 - rate_a) / all_a + rate_b * (1 - rate_b) / all_b) ** 0.5\n    low = rate_b - rate_a - margin\n    high = …'],
      why: 'For the reminder: from 2.5 to 17.3 points. The whole range is above 0, so chance alone is a poor explanation. But the effect can be small or large: the test cannot say more. For the sign-up form, the range goes from −10.2 to 6.8 and includes 0.',
      wrong: [{ code: 'def likely_range(yes_a, all_a, yes_b, all_b):\n    rate_a = yes_a / all_a\n    rate_b = yes_b / all_b\n    margin = 1.96 * (rate_a * (1 - rate_a) / all_a + rate_b * (1 - rate_b) / all_b)\n    return round(100 * (rate_b - rate_a - margin), 1), round(100 * (rate_b - rate_a + margin), 1)', note: 'the square root is missing, so the range is far too narrow' }],
      similar: { prompt: 'Write [[can_tell(low, high)]]. It returns [[True]] if the range does **not** include 0, and otherwise [[False]].', starter: '', solution: 'def can_tell(low, high):\n    return low > 0 or high < 0', tests: 'check("From 2.5 to 17.3", can_tell(2.5, 17.3), True)\ncheck("From -10.2 to 6.8", can_tell(-10.2, 6.8), False)\ncheck("From -9 to -1", can_tell(-9, -1), True)', why: 'A range that is completely below 0 also tells you something: the new thing did harm.', wrong: [{ code: 'def can_tell(low, high):\n    return low > 0', note: 'misses a clear loss' }] } },

    { id: 's44-e3', skill: 'pandas', level: 'fix', title: 'The wrong file',
      says: { from: 'Tito', text: 'The first file was only an export for me. Always look at who is in a file before you calculate a rate.' },
      prompt: `A colleague used Tito's first export, [[raw_export.csv]]. It has 651 rows: with test accounts, and with the ten people who are in both groups.

Clean [[raw]] before the calculation, so that [[result]] is right:

1. Leave out emails that end in [[@kancil.test]].
2. Leave out **every** row of a person who appears more than once.`,
      starter: `import pandas as pd
raw = pd.read_csv("raw_export.csv")


result = raw.groupby("variant", as_index=False).agg(
    users=("user_id", "size"),
    converted=("converted", "sum"),
)
result`,
      solution: `import pandas as pd
raw = pd.read_csv("raw_export.csv")

raw = raw[~raw["email"].str.endswith("@kancil.test")]
raw = raw[~raw["user_id"].duplicated(keep=False)]

result = raw.groupby("variant", as_index=False).agg(
    users=("user_id", "size"),
    converted=("converted", "sum"),
)
result`,
      table: 'result',
      hints: ['Two filters, each in its own line. The sign ~ turns a condition around: "not".', 'For the emails: .str.endswith(…). For the people: .duplicated(keep=False) marks all copies, not only the second one.', 'CODE\nraw = raw[~raw["email"].str.endswith("@kancil.test")]\nraw = raw[~raw["user_id"].duplicated(keep=…)]'],
      why: '[[duplicated()]] alone keeps the first copy, so the ten people would stay in one of the two groups. With [[keep=False]], all copies are marked. In SQL, this was HAVING COUNT(DISTINCT variant) = 1.',
      wrong: [{ code: 'import pandas as pd\nraw = pd.read_csv("raw_export.csv")\nraw = raw[~raw["email"].str.endswith("@kancil.test")]\nraw = raw.drop_duplicates(subset=["user_id"])\nresult = raw.groupby("variant", as_index=False).agg(users=("user_id", "size"), converted=("converted", "sum"))', note: 'the ten people stay in one group' }, { code: 'import pandas as pd\nraw = pd.read_csv("raw_export.csv")\nraw = raw[~raw["user_id"].duplicated(keep=False)]\nresult = raw.groupby("variant", as_index=False).agg(users=("user_id", "size"), converted=("converted", "sum"))', note: 'test accounts are still in' }],
      similar: { prompt: 'In [[kyc.csv]], some users have several checks. Save as [[once]] the number of users who have **exactly one** check.', starter: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\n', solution: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\nonce = int((~kyc["user_id"].duplicated(keep=False)).sum())', tests: 'import pandas as pd\ncheck("once", once, int((pd.read_csv("kyc.csv")["user_id"].value_counts() == 1).sum()))', why: 'keep=False marks everyone with a second row.', wrong: [{ code: 'import pandas as pd\nkyc = pd.read_csv("kyc.csv")\nonce = kyc["user_id"].nunique()', note: 'also people with several checks' }] } },

    { id: 's44-e4', skill: 'charts', level: 'supported', title: 'One honest chart',
      prompt: `Draw the two rates as **bars**, control first. Use these names under the bars: "No reminder" and "Reminder".

The axis must start at 0. Add the y label "Deposited within 7 days, %" and a title with both rates, [[28.4%]] and [[38.3%]].`,
      starter: `import pandas as pd
import matplotlib.pyplot as plt

test = pd.read_csv("experiment.csv")
rates = (100 * test.groupby("variant")["converted"].mean()).round(1)

fig, ax = plt.subplots(figsize=(6, 3.5))
`,
      solution: `import pandas as pd
import matplotlib.pyplot as plt

test = pd.read_csv("experiment.csv")
rates = (100 * test.groupby("variant")["converted"].mean()).round(1)

fig, ax = plt.subplots(figsize=(6, 3.5))
ax.bar(["No reminder", "Reminder"], [rates["control"], rates["treatment"]])
ax.set_ylabel("Deposited within 7 days, %")
ax.set_title("With a reminder, 38.3% deposited. Without it, 28.4%")
plt.show()`,
      tests: `c = _chart()
check("The bars, control first", c["bars"], [28.4, 38.3])
check("The axis starts at 0", c["bottom"], 0)
check("The title has both rates", "28.4%" in c["title"] and "38.3%" in c["title"], True)
check("Y label", c["ylabel"], "Deposited within 7 days, %")`,
      hints: ['Print rates first. How do you take one value out of it?', 'rates["control"] gives the first bar. ax.bar needs a list of names and a list of values.', 'CODE\nax.bar(["No reminder", "Reminder"], [rates["control"], rates[…]])\nax.set_ylabel("…")\nax.set_title("…")\nplt.show()'],
      why: 'The reader sees both rates, the unit and the window. "Control" and "treatment" are words for analysts. In a chart, say what people got.',
      wrong: [{ code: 'import pandas as pd\nimport matplotlib.pyplot as plt\ntest = pd.read_csv("experiment.csv")\nrates = (100 * test.groupby("variant")["converted"].mean()).round(1)\nfig, ax = plt.subplots()\nax.bar(["No reminder", "Reminder"], [rates["control"], rates["treatment"]])\nax.set_ylim(25, 40)\nax.set_ylabel("Deposited within 7 days, %")\nax.set_title("28.4% and 38.3%")', note: 'the axis starts at 25, so the reminder looks four times as good' }],
      similar: { prompt: 'Draw the number of **people** in each group as bars (control first), with the title "People in each group" and the y label "People".', starter: 'import pandas as pd\nimport matplotlib.pyplot as plt\ntest = pd.read_csv("experiment.csv")\n', solution: 'import pandas as pd\nimport matplotlib.pyplot as plt\ntest = pd.read_csv("experiment.csv")\ncounts = test["variant"].value_counts()\nfig, ax = plt.subplots()\nax.bar(["No reminder", "Reminder"], [counts["control"], counts["treatment"]])\nax.set_title("People in each group")\nax.set_ylabel("People")\nplt.show()', tests: 'c = _chart()\ncheck("The bars, control first", c["bars"], [327, 295])\ncheck("Title", c["title"], "People in each group")\ncheck("Y label", c["ylabel"], "People")', why: '327 and 295. Is such a split normal? You check that in the next session.', wrong: [{ code: 'import pandas as pd\nimport matplotlib.pyplot as plt\ntest = pd.read_csv("experiment.csv")\ncounts = test.groupby("variant")["converted"].sum()\nfig, ax = plt.subplots()\nax.bar(["No reminder", "Reminder"], [counts["control"], counts["treatment"]])\nax.set_title("People in each group")\nax.set_ylabel("People")', note: 'these are the people who deposited' }] } },

    { id: 's44-e5', skill: 'abtest', level: 'independent', title: 'Could it be chance?',
      prompt: `Check the range with a second method: the shuffle from session 41.

Calculate from [[experiment.csv]] how often chance alone makes a gap **at least as large** as the real one, in either direction. Use 2,000 tries, and save the answer as [[share]].`,
      starter: `import numpy as np
import pandas as pd
rng = np.random.default_rng(1)

test = pd.read_csv("experiment.csv")
people = test["converted"].to_numpy().copy()   # 622 ones and zeros
in_control = 327
`,
      solution: `import numpy as np
import pandas as pd
rng = np.random.default_rng(1)

test = pd.read_csv("experiment.csv")
people = test["converted"].to_numpy().copy()   # 622 ones and zeros
in_control = 327
real = 113 / 295 - 93 / 327

as_large = 0
for i in range(2000):
    rng.shuffle(people)
    gap = people[in_control:].mean() - people[:in_control].mean()
    if abs(gap) >= abs(real):
        as_large = as_large + 1

share = as_large / 2000
print(share)`,
      tests: `check("share is close to 0.01 (chance moves it a little)", 0.002 < share < 0.022, True)`,
      hints: ['You need the real gap first. Then the loop from session 41, with other numbers.', 'The first 327 people are one group, people[:in_control]. The rest is the other group.', 'CODE\nreal = 113 / 295 - 93 / 327\nas_large = 0\nfor i in range(2000):\n    rng.shuffle(people)\n    gap = people[in_control:].mean() - people[:in_control].mean()\n    if …:\n        as_large = as_large + 1'],
      why: 'About 1 in 100. Two methods agree: the range is above 0, and chance rarely makes such a gap. So we can say that the reminder very probably helped.',
      wrong: [{ code: 'import numpy as np\nimport pandas as pd\nrng = np.random.default_rng(1)\ntest = pd.read_csv("experiment.csv")\npeople = test["converted"].to_numpy().copy()\nreal = 113 / 295 - 93 / 327\nas_large = 0\nfor i in range(2000):\n    rng.shuffle(people)\n    gap = people[327:].mean() - people[:327].mean()\n    if gap < real:\n        as_large = as_large + 1\nshare = as_large / 2000', note: 'counts the small gaps' }],
      similar: { prompt: 'Now only for **iPhones**: 34 of 105 people deposited without the reminder, and 29 of 90 with it. Calculate [[share]] in the same way.', starter: 'import numpy as np\nrng = np.random.default_rng(1)\n', solution: 'import numpy as np\nrng = np.random.default_rng(1)\nreal = 29 / 90 - 34 / 105\npeople = np.array([1] * 63 + [0] * 132)\nas_large = 0\nfor i in range(2000):\n    rng.shuffle(people)\n    gap = people[105:].mean() - people[:105].mean()\n    if abs(gap) >= abs(real):\n        as_large = as_large + 1\nshare = as_large / 2000', tests: 'check("share is close to 1", share > 0.8, True)', why: 'Almost always. On iPhones, this test shows no difference at all. Is that the truth, or are there too few people? That is your last exercise.', wrong: [{ code: 'import numpy as np\nrng = np.random.default_rng(1)\nreal = 29 / 90 - 34 / 105\npeople = np.array([1] * 63 + [0] * 132)\nas_large = 0\nfor i in range(2000):\n    rng.shuffle(people)\n    gap = people[105:].mean() - people[:105].mean()\n    if gap <= real:\n        as_large = as_large + 1\nshare = as_large / 2000', note: 'counts only one direction' }] } },
  ],

  apply: {
    exercise: { id: 's44-a1', skill: 'abtest', level: 'independent', title: '"It only works on Android!"',
      says: { from: 'Dewi', text: 'So iPhone is a question, not an answer. I had already told my team to skip iPhones. I will take that back.' },
      prompt: `Maya cut the data by device and says: "On Android it is great, on iPhone it does nothing. Let us skip iPhones."

Make a table [[devices]] with one row for each [[device]] (android and ios), and the columns [[points]] (reminder minus control), [[low]] and [[high]] (the 95% range). Round everything to 1 decimal.`,
      starter: `import pandas as pd
test = pd.read_csv("experiment.csv")

def likely_range(yes_a, all_a, yes_b, all_b):
    rate_a, rate_b = yes_a / all_a, yes_b / all_b
    margin = 1.96 * (rate_a * (1 - rate_a) / all_a + rate_b * (1 - rate_b) / all_b) ** 0.5
    diff = rate_b - rate_a
    return round(100 * diff, 1), round(100 * (diff - margin), 1), round(100 * (diff + margin), 1)

rows = []
for device in ["android", "ios"]:
    part = test[test["device"] == device]
    `,
      solution: `import pandas as pd
test = pd.read_csv("experiment.csv")

def likely_range(yes_a, all_a, yes_b, all_b):
    rate_a, rate_b = yes_a / all_a, yes_b / all_b
    margin = 1.96 * (rate_a * (1 - rate_a) / all_a + rate_b * (1 - rate_b) / all_b) ** 0.5
    diff = rate_b - rate_a
    return round(100 * diff, 1), round(100 * (diff - margin), 1), round(100 * (diff + margin), 1)

rows = []
for device in ["android", "ios"]:
    part = test[test["device"] == device]
    a = part[part["variant"] == "control"]["converted"]
    b = part[part["variant"] == "treatment"]["converted"]
    points, low, high = likely_range(a.sum(), len(a), b.sum(), len(b))
    rows.append({"device": device, "points": points, "low": low, "high": high})

devices = pd.DataFrame(rows)
devices`,
      table: 'devices',
      hints: ['Inside the loop, split part into the two variants. What does the function need from each?', 'For each variant: the sum of converted, and the number of people. The function gives back three numbers.', 'CODE\n    a = part[part["variant"] == "control"]["converted"]\n    b = part[part["variant"] == "treatment"]["converted"]\n    points, low, high = likely_range(a.sum(), len(a), …, …)\n    rows.append({"device": device, "points": points, "low": low, "high": high})\n\ndevices = pd.DataFrame(rows)'],
      why: 'Android: 14.4 points, from 5.5 to 23.3. iPhone: −0.2 points, from **−13.3 to 13.0**. The iPhone range includes 0, but it also includes 9.9, the result for everyone. So the test does not show that the reminder fails on iPhones. There are only 195 people with an iPhone in it.',
      wrong: [{ code: 'import pandas as pd\ntest = pd.read_csv("experiment.csv")\nrows = []\nfor device in ["android", "ios"]:\n    part = test[test["device"] == device]\n    a = part[part["variant"] == "control"]["converted"]\n    b = part[part["variant"] == "treatment"]["converted"]\n    d = round(100 * (b.mean() - a.mean()), 1)\n    rows.append({"device": device, "points": d, "low": round(d - 7.4, 1), "high": round(d + 7.4, 1)})\ndevices = pd.DataFrame(rows)', note: 'uses the margin of the whole test for each half' }],
      similar: { prompt: 'How many people with an iPhone would a test need in **each** group, to see 10 points? Use the rule from session 41, with the rate of the iPhone control group (34 of 105). Save it as [[needed]], rounded up.', starter: 'import math\n', solution: 'import math\nrate = 34 / 105\nneeded = math.ceil(16 * rate * (1 - rate) / 0.10 ** 2)', tests: 'check("needed", needed, 351)', why: '351 in each group. We had 105 and 90. So the test was never large enough to answer this question.', wrong: [{ code: 'import math\nrate = 34 / 105\nneeded = math.ceil(16 * rate * (1 - rate) / 0.10)', note: 'the change is not squared' }] } },
    explain: {
      prompt: `Answer Maya in 4 or 5 sentences: did the reminder work, how sure are we, and what do you say about iPhones?`,
      model: `Yes, the reminder very probably helped. In the first 7 days, 38.3% of the people with the reminder made a deposit, against 28.4% without it. That is 9.9 points more, and the true effect is probably between 2.5 and 17.3 points, so it could be small or large. Chance alone makes a gap like this in only about 1 of 100 tries. Please do not skip iPhones: there were only 195 people with an iPhone in the test, too few to see an effect or to rule it out.` },
  },

  recall: [
    { id: 's44-r1', skill: 'abtest', q: 'The 95% range of a difference goes from −3 to 12 points. What do you say?', options: ['It works: the middle is above 0', 'The test cannot tell', 'It has no effect'], answer: 1, why: 'The range includes 0. That is not proof of "no effect" either.' },
    { id: 's44-r2', skill: 'abtest', q: 'What makes the range narrower?', options: ['More people in the test', 'More decimals', 'A longer report'], answer: 0, why: 'Four times as many people make it half as wide.' },
    { id: 's44-r3', skill: 'abtest', q: 'In one small city, the effect is three times as large. What do you do?', options: ['Start there first', 'Treat it as a question for the next test', 'Report only this city'], answer: 1, why: 'With many small slices, one always looks great by chance.' },
    { id: 's44-r4', skill: 'pandas', q: 'What does duplicated(keep=False) mark?', options: ['Only the second copy', 'All copies', 'Nothing'], answer: 1, why: 'Useful when a person who appears twice must go completely.' },
    { id: 's44-r5', skill: 'pandasmerge', q: 'A column has only ones and zeros. What is its mean?', options: ['The number of ones', 'The share of ones', 'Always 0.5'], answer: 1, why: 'And its sum is the number of ones.' },
  ],

  facts: [
    { py: 'import pandas as pd\nint(len(pd.read_csv("raw_export.csv")))', is: 651 },
    { py: 'import pandas as pd\nint(len(pd.read_csv("experiment.csv")))', is: 622 },
    { py: 'import pandas as pd\nt = pd.read_csv("experiment.csv")\nint(t[t["variant"] == "control"]["converted"].sum())', is: 93 },
    { py: 'import pandas as pd\nt = pd.read_csv("experiment.csv")\nint(t[t["variant"] == "treatment"]["converted"].sum())', is: 113 },
    { py: 'import pandas as pd\nt = pd.read_csv("experiment.csv")\nint((t["device"] == "ios").sum())', is: 195 },
    { py: 'import pandas as pd\nt = pd.read_csv("experiment.csv")\nint(t[(t["device"] == "ios") & (t["variant"] == "control")]["converted"].sum())', is: 34 },
    { py: 'import pandas as pd\nt = pd.read_csv("experiment.csv")\nint(t[(t["device"] == "ios") & (t["variant"] == "treatment")]["converted"].sum())', is: 29 },
    { py: 'round(196 * (2 * 0.33 * 0.67 / 311) ** 0.5, 1)', is: 7.4 },
  ],

  cheats: [
    { title: 'The effect of a test, with a range', code: 'rate_a, rate_b = yes_a / all_a, yes_b / all_b\nmargin = 1.96 * (rate_a * (1 - rate_a) / all_a\n               + rate_b * (1 - rate_b) / all_b) ** 0.5\ndiff = rate_b - rate_a\nlow, high = diff - margin, diff + margin', note: 'The range includes 0: the test cannot tell. Always give the range with the number.' },
    { title: 'Remove everyone who appears twice', code: 'df = df[~df["user_id"].duplicated(keep=False)]', note: 'drop_duplicates would keep the first copy.' },
  ],
});
