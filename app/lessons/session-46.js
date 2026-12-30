// Session 46, the last one. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Python code stands between ` marks. Keep the spaces at the start of each line: Python needs them.
lesson({
  id: 46, lang: 'python',
  title: 'The recommendation',
  case: 'Should everyone get the reminder?',
  goal: 'turn an analysis into one page that helps people to decide, and that says no more than the data shows.',

  // Hidden code that runs first. It writes experiment.csv, the table from session 43.
  setup: `import pandas as _pd
_a = _pd.read_csv("experiment_assignments.csv", parse_dates=["assigned_at"])
_u = _pd.read_csv("users.csv")
_d = _pd.read_csv("deposits.csv", parse_dates=["created_at"])
_f = _d[_d["status"] == "completed"].groupby("user_id")["created_at"].min().rename("first_deposit_at").reset_index()
_t = _a[_a["experiment_id"] == 2].merge(_u[["user_id", "email", "device"]], on="user_id").merge(_f, on="user_id", how="left")
_t["converted"] = ((_t["first_deposit_at"] >= _t["assigned_at"]) & (_t["first_deposit_at"] < _t["assigned_at"] + _pd.Timedelta(days=7))).astype(int)
_t = _t[~_t["email"].str.endswith("@kancil.test") & ~_t["user_id"].duplicated(keep=False)]
_t[["user_id", "variant", "device", "assigned_at", "first_deposit_at", "converted"]].sort_values("user_id").to_csv("experiment.csv", index=False)`,

  story: {
    from: 'Maya', role: 'Growth',
    text: 'The meeting is tomorrow, and everybody will be there: Dewi, Sari, Bayu and Tito. They will read one page, and then we decide if the deposit reminder goes to every new user. Will you write that page?',
    thanks: 'We decided in ten minutes, and nobody argued about a number. On your first day you told me that 2,537 rows are not 2,537 people. Today you told a whole room what we know, and what we do not. The reminder starts on Monday. Thank you.',
  },

  learn: [
    { type: 'text', md: `Most people read the first three lines of a page. So the order is the opposite of your work: **the answer comes first**, and the method comes last.

1. **Recommendation**: what should we do?
2. **Result**: the numbers that decide, with their range
3. **What we do not know**, and what could go wrong
4. **Next steps**: who does what, and when do we look again?
5. **How it was counted**: definition, who was left out, checks` },
    { type: 'visual', spec: { kind: 'steps', title: 'From points to people',
      code: `pts = {"low": 2.5, "mid": 9.9, "high": 17.3}
extra = {}
for k in pts:
    extra[k] = round(250 * pts[k] / 100)
line = f"about {extra['mid']} more"`,
      notes: { 1: 'The range from your analysis, in points.', 4: 'About 250 people are approved each month.', 5: 'Easier to picture than 9.9 points. Keep the range: 6 to 43.' } } },
    { type: 'text', md: `**Today's concept: say no more than the data shows**

Each sentence on your page is a claim. Ask of each one: which number supports it?

- **"The reminder raised the rate from 28% to 38%."** Yes: people were put into the groups by chance.
- **"The reminder brings 38% of people to deposit."** No: 28% come without it.
- **"People like the reminder."** No: we did not measure that.
- **"This will also work for other messages."** No: we tested one message.` },
    { type: 'example', title: 'What would have happened anyway?', lang: 'python',
      code: `# another test: 400 people got a new message, 120 of them bought
# without the message, 25% buy
got_message = 400
bought = 120
rate_without = 0.25

anyway = got_message * rate_without
extra = bought - anyway

print("Bought:", bought)
print("Would have bought anyway: about", round(anyway))
print("Because of the message: about", round(extra))`,
      steps: [
        ['rate_without', 'The rate of the control group.'],
        ['anyway', 'What you expect from these people without the message.'],
        ['extra', 'Only the rest belongs to the message. Here it is 20 people, not 120.'],
      ] },
    { type: 'text', md: `**Is it worth it?**

A clear effect can still be too small to matter, and a good effect can cost too much. So put the gain next to the cost, in the same unit: people each month.

And use the **low end** of the range as a test: if the effect were only that large, would we still do it? If yes, the decision is easy.` },
    { type: 'whatif', title: 'the effect is smaller than we think?', lang: 'python',
      ask: 'Each month, about 250 people are approved. At which effect would you no longer send the reminder?',
      template: `new_people = {{n}}
effect = {{p}}             # points

extra = new_people * effect / 100
print("Extra people who deposit, each month:", round(extra))
print("In a year:", round(12 * extra))
print("Reminders sent for one extra person:", round(100 / effect))`,
      controls: [
        { name: 'p', label: 'The true effect', type: 'choice', value: '9.9', options: [{ label: 'low end: 2.5 points', value: '2.5' }, { label: 'our result: 9.9 points', value: '9.9' }, { label: 'high end: 17.3 points', value: '17.3' }] },
        { name: 'n', label: 'New approved people each month', type: 'range', min: 100, max: 500, step: 50, value: 250, unit: 'number' },
      ] },
    { type: 'text', md: `**After the decision**

"Send it to everyone" does not have to mean 100%. Keep a small control group, for example 1 in 10 people, for some more weeks. It costs little, and it shows if the effect is still there.` },
    { type: 'work', md: `At work, write the page before the meeting and send it to one person who will disagree. Every question that this person asks is a sentence that is missing. And write "we do not know" where it is true: it makes people believe the rest.` },
  ],

  practice: [
    { id: 's46-e1', skill: 'abtest', level: 'guided', title: 'Which sentences are allowed?', lang: 'choose',
      prompt: `These sentences are in the first draft of the page. Tick the ones that our test supports.`,
      options: ['In the first 7 days, 38.3% of the people with the reminder deposited, and 28.4% without it', 'The reminder does not work on iPhones', 'The true effect is probably between 2.5 and 17.3 points', 'The reminder brought us 113 new depositors', 'The reminder will also bring people back who stopped using the app'],
      solution: '0,2',
      hints: ['For each sentence, ask which number of the test supports it.', 'Session 44 answered the iPhone question. And think about people who would have come anyway.', 'Two sentences are allowed: one has the two rates, and one has the range.'],
      why: 'iPhone: too few people to say. 113: most of them would have deposited anyway. People who stopped using the app were not in the test at all.',
      wrong: [{ code: '0,2,3', note: 'credits the reminder with everyone' }, { code: '0,1,2', note: '"cannot tell" is not "does not work"' }],
      similar: { lang: 'choose', prompt: 'The sign-up form test ended with 85.7% for the short form and 87.4% for the old one, with a range from −10.2 to 6.8 points. Which sentence may you write?', options: ['The short form is worse', 'The test cannot tell which form is better', 'Both forms are equally good'], solution: '1', why: 'A range that includes 0 supports neither "worse" nor "equal".', wrong: [{ code: '2', note: '"cannot tell" is not "equal"' }] } },

    { id: 's46-e2', skill: 'abtest', level: 'fix', title: 'The sentence with 113',
      says: { from: 'Sari', text: '29 is a smaller number than 113, and I like it much better. This one I can defend.' },
      prompt: `The draft says: "The reminder brought us 113 new depositors." But many of these people would have deposited anyway.

Fix the calculation of [[extra]]: the people **beyond** what we expect from the rate of the control group. Round it to a whole number.`,
      starter: `import pandas as pd
test = pd.read_csv("experiment.csv")
control = test[test["variant"] == "control"]["converted"]
reminder = test[test["variant"] == "treatment"]["converted"]

extra = int(reminder.sum())
print("The reminder brought us", extra, "new depositors")`,
      solution: `import pandas as pd
test = pd.read_csv("experiment.csv")
control = test[test["variant"] == "control"]["converted"]
reminder = test[test["variant"] == "treatment"]["converted"]

anyway = len(reminder) * control.mean()
extra = round(reminder.sum() - anyway)
print("The reminder brought us about", extra, "new depositors")`,
      tests: `check("extra", int(extra), 29)`,
      hints: ['The example has the same problem with other numbers. What would these 295 people have done without the reminder?', 'Multiply the number of people with the reminder by the rate of the control group. Take this away from 113.', 'CODE\nanyway = len(reminder) * control.mean()\nextra = round(reminder.sum() - …)'],
      why: 'About 84 of the 113 would have come anyway. The reminder added about **29**. Whenever a team reports "our campaign brought X customers", ask what would have happened without it.',
      wrong: [{ code: 'import pandas as pd\ntest = pd.read_csv("experiment.csv")\ncontrol = test[test["variant"] == "control"]["converted"]\nreminder = test[test["variant"] == "treatment"]["converted"]\nextra = int(reminder.sum() - control.sum())', note: '113 − 93 ignores that the groups have different sizes' }],
      similar: { prompt: 'A report says: "500 people got our email, and 90 bought. The email brought 90 sales." In the control group, 60 of 400 people bought. Fix [[extra]].', starter: 'got_email = 500\nbought = 90\n\nextra = bought\nprint(extra)', solution: 'got_email = 500\nbought = 90\n\nextra = round(bought - got_email * 60 / 400)\nprint(extra)', tests: 'check("extra", int(extra), 15)', why: '75 of the 90 would have bought anyway.', wrong: [{ code: 'extra = 90 - 60', note: 'the groups have different sizes' }] } },

    { id: 's46-e3', skill: 'dates', level: 'supported', title: 'Only faster, or really more?',
      says: { from: 'Dewi', text: 'Good. I was afraid that we only move the same deposits forward by a few days.' },
      prompt: `Dewi asks: does the reminder bring **more** depositors, or do the same people only deposit **earlier**? If it is only earlier, the groups are equal again after a month.

Calculate the share of people whose first deposit came within **30 days** after [[assigned_at]]. Save [[variant]] and [[rate_30]] (percent, 1 decimal) as [[result]].`,
      starter: `import pandas as pd
test = pd.read_csv("experiment.csv", parse_dates=["assigned_at", "first_deposit_at"])

test["in_30"] = ____
result = test.groupby("variant", as_index=False).agg(rate_30=("in_30", ____))
result["rate_30"] = (100 * result["rate_30"]).round(1)
result`,
      solution: `import pandas as pd
test = pd.read_csv("experiment.csv", parse_dates=["assigned_at", "first_deposit_at"])

test["in_30"] = test["first_deposit_at"] < test["assigned_at"] + pd.Timedelta(days=30)
result = test.groupby("variant", as_index=False).agg(rate_30=("in_30", "mean"))
result["rate_30"] = (100 * result["rate_30"]).round(1)
result`,
      table: 'result',
      hints: ['in_30 is True or False: a comparison of the first deposit with a moment 30 days after the start.', 'pd.Timedelta(days=30) is a length of time that you can add. The mean of True and False is the share of True.', 'CODE\ntest["in_30"] = test["first_deposit_at"] < test["assigned_at"] + pd.Timedelta(days=30)\nresult = test.groupby("variant", as_index=False).agg(rate_30=("in_30", "…"))'],
      why: '34.9% and 44.4%. The gap is still 9.5 points after a month, so the reminder does not only move deposits forward. An empty first deposit gives False here, which is what we want.',
      wrong: [{ code: 'import pandas as pd\ntest = pd.read_csv("experiment.csv", parse_dates=["assigned_at", "first_deposit_at"])\ntest = test.dropna(subset=["first_deposit_at"])\ntest["in_30"] = test["first_deposit_at"] < test["assigned_at"] + pd.Timedelta(days=30)\nresult = test.groupby("variant", as_index=False).agg(rate_30=("in_30", "mean"))\nresult["rate_30"] = (100 * result["rate_30"]).round(1)', note: 'people who never deposited are gone' }],
      similar: { prompt: 'Before you use a window of 30 days, check that it is **over** for everyone. The data ends on 31 December 2026. Save as [[days_left]] the number of full days between the **last** [[assigned_at]] and the start of 31 December.', starter: 'import pandas as pd\ntest = pd.read_csv("experiment.csv", parse_dates=["assigned_at"])\nend = pd.Timestamp("2026-12-31")\n', solution: 'import pandas as pd\ntest = pd.read_csv("experiment.csv", parse_dates=["assigned_at"])\nend = pd.Timestamp("2026-12-31")\ndays_left = (end - test["assigned_at"].max()).days', tests: 'check("days_left", int(days_left), 66)', why: '66 days, so 30 days are over for everyone. In session 17, the newest cohort looked bad only because its time was not over yet.', wrong: [{ code: 'import pandas as pd\ntest = pd.read_csv("experiment.csv", parse_dates=["assigned_at"])\nend = pd.Timestamp("2026-12-31")\ndays_left = (end - test["assigned_at"].min()).days', note: 'the first person, not the last' }] } },

    { id: 's46-e4', skill: 'jointraps', level: 'supported', lang: 'sql', title: 'Reminders that nobody needed',
      prompt: `Now with **SQL**. Bayu does not like messages without a reason. How many **real** people (no test emails) got the reminder, although they had **already made** their first completed deposit?

Show one row: [[reminded]] (everyone who got campaign 8) and [[already_deposited]].`,
      starter: '',
      solution: "WITH first_deposit AS (\n  SELECT user_id, MIN(created_at) AS first_at\n  FROM deposits\n  WHERE status = 'completed'\n  GROUP BY user_id\n)\nSELECT COUNT(*) AS reminded,\n  SUM(CASE WHEN f.first_at <= s.sent_at THEN 1 ELSE 0 END) AS already_deposited\nFROM push_sends AS s\nJOIN users AS u ON u.user_id = s.user_id\nLEFT JOIN first_deposit AS f ON f.user_id = s.user_id\nWHERE s.campaign_id = 8\n  AND u.email NOT LIKE '%@kancil.test'",
      hints: ['Start from push_sends: one row for each reminder. What do you need to know about each person?', 'The first completed deposit, from a step with one row for each person. Compare it with sent_at in a CASE.', "CODE\nWITH first_deposit AS (…)\nSELECT COUNT(*) AS reminded,\n  SUM(CASE WHEN f.first_at <= s.sent_at THEN 1 ELSE 0 END) AS already_deposited\nFROM push_sends AS s\nJOIN users AS u ON …\nLEFT JOIN first_deposit AS f ON …\nWHERE s.campaign_id = 8 AND …"],
      why: '21 of 297, about 7%. An easy improvement for your page: check for a deposit just before sending, and skip these people.',
      wrong: [{ code: "WITH f AS (SELECT user_id, MIN(created_at) AS first_at FROM deposits WHERE status = 'completed' GROUP BY user_id) SELECT COUNT(*) AS reminded, SUM(CASE WHEN f.first_at <= s.sent_at THEN 1 ELSE 0 END) AS already_deposited FROM push_sends AS s JOIN users AS u ON u.user_id = s.user_id JOIN f ON f.user_id = s.user_id WHERE s.campaign_id = 8 AND u.email NOT LIKE '%@kancil.test'", note: 'reminded people without a deposit are gone' }, { code: "SELECT COUNT(*) AS reminded, SUM(CASE WHEN d.created_at <= s.sent_at THEN 1 ELSE 0 END) AS already_deposited FROM push_sends AS s JOIN users AS u ON u.user_id = s.user_id LEFT JOIN deposits AS d ON d.user_id = s.user_id AND d.status = 'completed' WHERE s.campaign_id = 8 AND u.email NOT LIKE '%@kancil.test'", note: 'one row for each deposit' }],
      similar: { prompt: 'Campaign 5 asked people to finish their identity check. How many [[reminded]] people were there, and how many were [[already_approved]]: a check with the status approved and [[reviewed_at]] before or at [[sent_at]]? Test accounts may stay.', starter: '', solution: "WITH ok AS (SELECT user_id, MIN(reviewed_at) AS ok_at FROM kyc WHERE status = 'approved' GROUP BY user_id) SELECT COUNT(*) AS reminded, SUM(CASE WHEN ok.ok_at <= s.sent_at THEN 1 ELSE 0 END) AS already_approved FROM push_sends AS s LEFT JOIN ok ON ok.user_id = s.user_id WHERE s.campaign_id = 5", why: 'Most of them were approved long ago. That message annoyed people for nothing.', wrong: [{ code: "SELECT COUNT(*) AS reminded, COUNT(k.user_id) AS already_approved FROM push_sends AS s LEFT JOIN (SELECT DISTINCT user_id FROM kyc WHERE status = 'approved') AS k ON k.user_id = s.user_id WHERE s.campaign_id = 5", note: 'also people who were approved after the message' }] } },

    { id: 's46-e5', skill: 'case', level: 'independent', lang: 'sql', title: 'What does it cost?',
      prompt: `The guardrail, with **SQL**. Compare how often people switch off notifications after the reminder, and after all other messages. From all rows of [[push_sends]], show two rows:

- [[message]]: "reminder" for campaign 8, and "other" for the rest
- [[sends]]: the number of messages
- [[pct_off]]: the share with [[opted_out]] in percent, rounded to 1 decimal`,
      starter: '',
      solution: "SELECT CASE WHEN campaign_id = 8 THEN 'reminder' ELSE 'other' END AS message,\n  COUNT(*) AS sends,\n  ROUND(100.0 * SUM(CASE WHEN opted_out THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct_off\nFROM push_sends\nGROUP BY message",
      hints: ['You need two groups that are not a column yet. How do you make a column from a condition?', 'CASE makes "reminder" or "other". A second CASE counts the people who switched off.', "CODE\nSELECT CASE WHEN campaign_id = 8 THEN 'reminder' ELSE 'other' END AS message,\n  COUNT(*) AS sends,\n  ROUND(100.0 * SUM(CASE WHEN opted_out THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct_off\nFROM push_sends\nGROUP BY …"],
      why: '3.0% against 1.2%. It looks worse, but be careful: it is only 9 people, and the other messages went to other people at other times. This is not a fair comparison, so it is a **warning to watch**, not a result.',
      wrong: [{ code: "SELECT CASE WHEN campaign_id = 8 THEN 'reminder' ELSE 'other' END AS message, COUNT(*) AS sends, ROUND(100.0 * COUNT(opted_out) / COUNT(*), 1) AS pct_off FROM push_sends GROUP BY message", note: 'COUNT also counts false, so it is 100%' }],
      similar: { prompt: 'Show the same three columns, but call a message "payday" if the [[name]] of the campaign starts with [[payday]], and otherwise "other". The name is in [[push_campaigns]].', starter: '', solution: "SELECT CASE WHEN c.name LIKE 'payday%' THEN 'payday' ELSE 'other' END AS message, COUNT(*) AS sends, ROUND(100.0 * SUM(CASE WHEN s.opted_out THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct_off FROM push_sends AS s JOIN push_campaigns AS c ON c.campaign_id = s.campaign_id GROUP BY message", why: 'Join, CASE, GROUP BY and a rate: you could not read this when you started.', wrong: [{ code: "SELECT CASE WHEN c.name = 'payday' THEN 'payday' ELSE 'other' END AS message, COUNT(*) AS sends, ROUND(100.0 * SUM(CASE WHEN s.opted_out THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct_off FROM push_sends AS s JOIN push_campaigns AS c ON c.campaign_id = s.campaign_id GROUP BY message", note: 'no campaign has exactly this name' }] } },
  ],

  apply: {
    exercise: { id: 's46-a1', skill: 'abtest', level: 'independent', title: 'The numbers for the page',
      says: { from: 'Tito', text: 'Every number on the page comes out of one script. Nobody typed anything by hand. That is how it should be.' },
      prompt: `Calculate every number for the page from [[experiment.csv]], so that nothing is typed by hand. Save them in a dictionary with the name [[page]] and these keys:

- [[people]]: everyone in the test
- [[without]] and [[with_reminder]]: the two rates in percent
- [[points]], [[low]] and [[high]]: the difference and its 95% range, in points
- [[extra_per_month]]: extra depositors for 250 new people a month, as a whole number

Round the rates and points to 1 decimal, and only at the end. If the result shows [[np.float64(28.4)]], that is simply the number 28.4: pandas wraps its numbers. Write [[float(a.mean())]] if you want the plain number.`,
      starter: `import pandas as pd
test = pd.read_csv("experiment.csv")
a = test[test["variant"] == "control"]["converted"]
b = test[test["variant"] == "treatment"]["converted"]

`,
      solution: `import pandas as pd
test = pd.read_csv("experiment.csv")
a = test[test["variant"] == "control"]["converted"]
b = test[test["variant"] == "treatment"]["converted"]

rate_a, rate_b = float(a.mean()), float(b.mean())
diff = rate_b - rate_a
margin = 1.96 * (rate_a * (1 - rate_a) / len(a) + rate_b * (1 - rate_b) / len(b)) ** 0.5

page = {
    "people": len(test),
    "without": round(100 * rate_a, 1),
    "with_reminder": round(100 * rate_b, 1),
    "points": round(100 * diff, 1),
    "low": round(100 * (diff - margin), 1),
    "high": round(100 * (diff + margin), 1),
    "extra_per_month": round(250 * diff),
}
page`,
      tests: `check("people", int(page.get("people", 0)), 622)
check("without", float(page.get("without", 0)), 28.4)
check("with_reminder", float(page.get("with_reminder", 0)), 38.3)
check("points", float(page.get("points", 0)), 9.9)
check("low", float(page.get("low", 0)), 2.5)
check("high", float(page.get("high", 0)), 17.3)
check("extra_per_month", int(page.get("extra_per_month", 0)), 25)`,
      hints: ['You have all the parts from session 44. First the two rates, then the difference, then the margin.', 'a.mean() is the rate, and len(a) is the number of people. For 250 people, multiply 250 by the difference (as a share, not in points).', 'CODE\nrate_a, rate_b = a.mean(), b.mean()\ndiff = rate_b - rate_a\nmargin = 1.96 * (rate_a * (1 - rate_a) / len(a) + …) ** 0.5\n\npage = {\n    "people": len(test),\n    "without": round(100 * rate_a, 1),\n    …\n    "extra_per_month": round(250 * diff),\n}'],
      why: 'These seven numbers carry the whole page. If somebody finds a mistake tomorrow, you change one line, run it again, and every number is right.',
      wrong: [{ code: 'import pandas as pd\ntest = pd.read_csv("experiment.csv")\na = test[test["variant"] == "control"]["converted"]\nb = test[test["variant"] == "treatment"]["converted"]\nra, rb = a.mean(), b.mean()\nd = rb - ra\nm = 1.96 * (ra * (1 - ra) / len(a) + rb * (1 - rb) / len(b)) ** 0.5\npage = {"people": len(test), "without": round(100 * ra, 1), "with_reminder": round(100 * rb, 1), "points": round(100 * d, 1), "low": round(100 * (d - m), 1), "high": round(100 * (d + m), 1), "extra_per_month": round(250 * rb)}', note: 'counts everyone who deposits, not the extra people' }],
      similar: { prompt: 'Another test: 60 of 400 people bought without the email, and 90 of 500 with it. Make [[page]] with the keys [[without]], [[with_email]] and [[points]], in percent and points, with 1 decimal.', starter: '', solution: 'page = {"without": round(100 * 60 / 400, 1), "with_email": round(100 * 90 / 500, 1), "points": round(100 * 90 / 500 - 100 * 60 / 400, 1)}', tests: 'check("without", float(page.get("without", 0)), 15.0)\ncheck("with_email", float(page.get("with_email", 0)), 18.0)\ncheck("points", float(page.get("points", 0)), 3.0)', why: 'With so few people, you would also need the range before you say anything.', wrong: [{ code: 'page = {"without": 15.0, "with_email": 18.0, "points": round(100 * (90 / 500) / (60 / 400) - 100, 1)}', note: 'percent, not points' }] } },
    explain: {
      prompt: `Write the page for the meeting. Everyone reads the first part, and only some read to the end. Keep it to one page: about 250 words are enough.`,
      template: `Recommendation:

Result (the two rates, the difference and its range):

What it means in people:

What we do not know:

What could go wrong, and how we watch it:

Next steps (who, and when we look again):

How it was counted (definition, who was left out, checks):
`,
      model: `**Recommendation:** Send the deposit reminder to new users one day after their identity check is approved. Skip people who have already deposited. Keep 1 in 10 people without a reminder for the next 8 weeks.

**Result:** In the first 7 days, 38.3% of the people with the reminder made a deposit, against 28.4% without it. That is 9.9 points more. The true effect is probably between 2.5 and 17.3 points. After 30 days the gap is still there: 44.4% against 34.9%.

**What it means in people:** With about 250 newly approved people each month, we expect about 25 more depositors a month. It could be as few as 6 or as many as 43.

**What we do not know:** The test had 622 people. That is too few to say anything about iPhones, single cities or channels. We did not measure how much people deposit over a year.

**What could go wrong:** 3.0% switched off notifications after the reminder, against 1.2% after our other messages. This is only 9 people, and not a fair comparison, but we should watch it. If it goes above 5% in a month, we stop and look.

**Next steps:** Dewi's team adds the check for earlier deposits. Maya starts the reminder on Monday. I compare the two groups again after 8 weeks, on a date that we fix today.

**How it was counted:** Converted means a first completed deposit within 7 days after joining the test. I left out 9 test accounts and 10 people who were in both groups by mistake. SQL and Python give the same numbers. The 93 people in Tito's earlier count start the clock one day later. The query and the script are attached.` },
  },

  recall: [
    { id: 's46-r1', skill: 'abtest', q: 'What comes first on the page?', options: ['How you counted', 'The recommendation', 'The history of the project'], answer: 1, why: 'Many people read only the first lines.' },
    { id: 's46-r2', skill: 'abtest', q: '113 of 295 people with the reminder deposited. How many did the reminder bring?', options: ['113', 'Only those beyond what the control group rate predicts, about 29', '295'], answer: 1, why: 'About 84 would have deposited anyway.' },
    { id: 's46-r3', skill: 'abtest', q: 'Why keep a small control group after the decision?', options: ['To save messages', 'To see if the effect is still there', 'Because the law requires it'], answer: 1, why: 'Without it, you can never measure the effect again.' },
    { id: 's46-r4', skill: 'request', q: 'You do not know if it works on iPhones. What do you write?', options: ['Nothing, it weakens the page', 'That the test had too few people to say', 'That it does not work'], answer: 1, why: 'Readers trust a page that names its limits.' },
    { id: 's46-r5', skill: 'request', q: 'Which sentence is a good next step?', options: ['"We should keep an eye on it"', '"I compare the two groups again on 17 May"', '"More data is needed"'], answer: 1, why: 'A person, an action and a date.' },
  ],

  facts: [
    { py: 'import pandas as pd\nt = pd.read_csv("experiment.csv", parse_dates=["assigned_at", "first_deposit_at"])\nc = t[t["variant"] == "control"]\nround(float(100 * (c["first_deposit_at"] < c["assigned_at"] + pd.Timedelta(days=30)).mean()), 1)', is: 34.9 },
    { py: 'import pandas as pd\nt = pd.read_csv("experiment.csv", parse_dates=["assigned_at", "first_deposit_at"])\nc = t[t["variant"] == "treatment"]\nround(float(100 * (c["first_deposit_at"] < c["assigned_at"] + pd.Timedelta(days=30)).mean()), 1)', is: 44.4 },
    { sql: "SELECT count(*) FROM (SELECT user_id, min(reviewed_at) AS r FROM kyc WHERE status = 'approved' GROUP BY 1) WHERE r >= '2026-11-01' AND r < '2026-12-01'", is: 228 },
    { sql: "SELECT count(*) FROM (SELECT user_id, min(reviewed_at) AS r FROM kyc WHERE status = 'approved' GROUP BY 1) WHERE r >= '2026-12-01'", is: 275 },
    { sql: "SELECT count(*) FROM push_sends JOIN users USING (user_id) JOIN (SELECT user_id, min(created_at) AS f FROM deposits WHERE status = 'completed' GROUP BY 1) USING (user_id) WHERE campaign_id = 8 AND email NOT LIKE '%@kancil.test' AND f <= sent_at", is: 21 },
    { sql: 'SELECT count(*) FROM deposits', is: 2537 },
  ],

  cheats: [
    { title: 'One page for a decision', code: '1. Recommendation\n2. Result: both rates, the difference, its range\n3. What it means in people\n4. What we do not know\n5. What could go wrong, and how we watch it\n6. Next steps: who, what, when\n7. How it was counted', note: 'The answer comes first. The method comes last.' },
    { title: 'What did it really bring?', code: 'anyway = people_with_it * rate_without_it\nextra = converted_with_it - anyway', note: 'Only the extra people belong to the campaign.' },
  ],
});
