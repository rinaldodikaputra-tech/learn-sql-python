// Session 41. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Python code stands between ` marks. Keep the spaces at the start of each line: Python needs them.
lesson({
  id: 41, lang: 'python',
  title: 'A/B test basics',
  case: 'Seven points worse, for a week',
  goal: 'read a test that compares two groups, and say if the difference could be chance.',

  story: {
    from: 'Dewi', role: 'Product',
    text: 'In spring we tested a shorter sign-up form. After three weeks it looked seven points worse, and I almost stopped the test. Before you look at the deposit reminder, can you use this old test to show me how to read one?',
    thanks: 'So in week three I was looking at noise. I am glad I waited. Now do the same for the reminder, please.',
  },

  learn: [
    { type: 'text', md: `Did the reminder work? You cannot see it by comparing November with July. The ads, the season and the users changed too.

An **A/B test** solves this. New users are split into two groups **at the same time** and **by chance**. Only one group gets the new thing.` },
    { type: 'terms', items: [
      ['Control group', 'The people for whom nothing changes. They show what would have happened anyway.'],
      ['Treatment group', 'The people who get the new thing. Our table calls the two groups variants.'],
      ['Random assignment', 'Chance decides who goes into which group. So the groups are alike, apart from the new thing.'],
    ] },
    { type: 'visual', spec: { kind: 'steps', title: 'A difference made by chance alone',
      code: `import random
random.seed(5)
people = ["yes"] * 4 + ["no"] * 4
random.shuffle(people)
group_a = people[:4]
group_b = people[4:]
yes_a = group_a.count("yes")
yes_b = group_b.count("yes")
gap = yes_a - yes_b`,
      notes: { 3: 'Eight people. Four of them will say yes, whatever we do.', 4: 'Chance puts them in a new order. Nobody gets anything different.', 9: 'The groups differ, although we did nothing at all.' } } },
    { type: 'text', md: `**Today's concept: could it be chance?**

Two groups are never exactly equal. So the question is not "is there a difference?" but "**how often would chance alone make a difference this large?**"

You can try it out. Put everybody in one pile, shuffle, and deal two new groups. Do this 2,000 times and count.

The answer is called the **p-value**. Under 5% (0.05), people usually say that the result is **statistically significant**: hard to explain by chance alone.` },
    { type: 'example', title: 'Shuffle 2,000 times', lang: 'python',
      code: `import numpy as np
rng = np.random.default_rng(1)

# 200 people in each group: 40 and 56 said yes
real = 56 / 200 - 40 / 200
people = np.array([1] * 96 + [0] * 304)

as_large = 0
for i in range(2000):
    rng.shuffle(people)
    gap = people[:200].mean() - people[200:].mean()
    if abs(gap) >= abs(real):
        as_large = as_large + 1

print("Real difference:", round(100 * real, 1), "points")
print("Chance does this in", as_large / 2000, "of the tries")`,
      steps: [
        ['np.random.default_rng(1)', 'numpy is a library for numbers. This makes random numbers. With the same start number (1), you get the same ones each time.'],
        ['[1] * 96 + [0] * 304', 'One pile: 96 people said yes (1), and 304 said no (0).'],
        ['people[:200].mean()', 'The mean of ones and zeros is the share of yes.'],
        ['abs(gap)', 'The size without the minus. A gap in either direction counts.'],
      ] },
    { type: 'text', md: `**Points and percent**

From 20% to 28% is **8 percentage points** more. It is also **40% higher**, because 8 is 40% of 20. Both are true, and 40% sounds much better. Always give the two rates and the points.

**Group size**

In small groups, chance makes large differences. That is why a good test is planned: how many people do we need to see the smallest change that would matter to us?` },
    { type: 'whatif', title: 'the groups are larger?', lang: 'python',
      ask: 'Here both groups are the same: 30% say yes. How large a gap can chance alone make with 50 people? And with 5,000?',
      template: `import numpy as np
rng = np.random.default_rng(1)
people_per_group = {{n}}

a = rng.binomial(people_per_group, 0.30, 2000) / people_per_group
b = rng.binomial(people_per_group, 0.30, 2000) / people_per_group
gaps = np.sort(abs(a - b))

print("In 19 of 20 tests, the gap is smaller than")
print(round(100 * gaps[1900], 1), "points")`,
      controls: [{ name: 'n', label: 'People in each group', type: 'choice', value: '50', options: [{ label: '50', value: '50' }, { label: '300', value: '300' }, { label: '1,000', value: '1000' }, { label: '5,000', value: '5000' }] }] },
    { type: 'text', md: `**The trap: stopping early**

You look every week and stop as soon as the difference looks large. It feels careful. But each look is a new chance for noise to fool you.

Decide **before** the test when it ends. Look at the result once, on that day.` },
    { type: 'whatif', title: 'you look more often?', lang: 'python',
      ask: 'In these 1,000 tests, the new thing does nothing. How often do you announce a winner anyway?',
      template: `import numpy as np
rng = np.random.default_rng(1)
looks = {{k}}          # how often you check the result
false_alarms = 0

for test in range(1000):
    a = (rng.random(1200) < 0.30).cumsum()
    b = (rng.random(1200) < 0.30).cumsum()
    for look in range(1, looks + 1):
        n = 1200 * look // looks
        gap = abs(a[n - 1] - b[n - 1]) / n
        if gap > 1.96 * (2 * 0.30 * 0.70 / n) ** 0.5:
            false_alarms = false_alarms + 1
            break

print("Tests with a false winner:", round(false_alarms / 10), "%")`,
      controls: [{ name: 'k', label: 'You look', type: 'choice', value: '1', options: [{ label: 'once, at the end', value: '1' }, { label: '4 times', value: '4' }, { label: 'every week, 12 times', value: '12' }] }] },
    { type: 'text', md: `**Write this down before a test starts**

- The **one** number that decides
- The smallest change that matters, and how many people you need to see it
- The end date
- The **guardrails**: numbers that must not get worse, such as people who switch off notifications` },
    { type: 'work', md: `When somebody shows you a test result, ask three questions. How many people were in each group? Was the end date fixed before the start? What got worse? You will hear the quality of the test in the answers.` },
  ],

  practice: [
    { id: 's41-e1', skill: 'abtest', level: 'guided', lang: 'sql', title: 'The two groups of the old test',
      says: { from: 'Dewi', text: '87.4 against 85.7. That is much closer than what I saw in week three.' },
      prompt: `Start with **SQL**. Experiment 1 is the short sign-up form. For each [[variant]], show:

- [[people]]: real users (no test emails)
- [[submitted]]: how many sent in their identity check (they are in [[kyc]])
- [[pct]]: the share in percent, rounded to 1 decimal`,
      starter: "WITH submitted AS (\n  SELECT DISTINCT user_id FROM kyc\n)\nSELECT a.variant,\n  COUNT(*) AS people,\n  COUNT(____) AS submitted,\n  ROUND(100.0 * COUNT(____) / COUNT(*), 1) AS pct\nFROM experiment_assignments AS a\nJOIN users AS u ON u.user_id = a.user_id\n____ JOIN submitted AS s ON s.user_id = a.user_id\nWHERE a.experiment_id = ____\n  AND u.email NOT LIKE '%@kancil.test'\nGROUP BY a.variant",
      solution: "WITH submitted AS (\n  SELECT DISTINCT user_id FROM kyc\n)\nSELECT a.variant,\n  COUNT(*) AS people,\n  COUNT(s.user_id) AS submitted,\n  ROUND(100.0 * COUNT(s.user_id) / COUNT(*), 1) AS pct\nFROM experiment_assignments AS a\nJOIN users AS u ON u.user_id = a.user_id\nLEFT JOIN submitted AS s ON s.user_id = a.user_id\nWHERE a.experiment_id = 1\n  AND u.email NOT LIKE '%@kancil.test'\nGROUP BY a.variant",
      hints: ['Everyone in the test must stay in the result, also people who sent in nothing. Which join does that?', 'LEFT JOIN keeps everyone. COUNT of a column from the joined table skips the people without a match.', "CODE\n  COUNT(s.user_id) AS submitted,\n…\nLEFT JOIN submitted AS s ON s.user_id = a.user_id\nWHERE a.experiment_id = 1"],
      why: 'Control: 125 of 143, or 87.4%. Short form: 96 of 112, or 85.7%. The short form is 1.7 points lower. Is that real, or chance? You will find out at the end of this session.',
      wrong: [{ code: "WITH submitted AS (SELECT DISTINCT user_id FROM kyc) SELECT a.variant, COUNT(*) AS people, COUNT(s.user_id) AS submitted, ROUND(100.0 * COUNT(s.user_id) / COUNT(*), 1) AS pct FROM experiment_assignments AS a JOIN users AS u ON u.user_id = a.user_id JOIN submitted AS s ON s.user_id = a.user_id WHERE a.experiment_id = 1 AND u.email NOT LIKE '%@kancil.test' GROUP BY a.variant", note: 'the inner join makes both rates 100%' }, { code: "SELECT a.variant, COUNT(*) AS people, COUNT(k.user_id) AS submitted, ROUND(100.0 * COUNT(k.user_id) / COUNT(*), 1) AS pct FROM experiment_assignments AS a JOIN users AS u ON u.user_id = a.user_id LEFT JOIN kyc AS k ON k.user_id = a.user_id WHERE a.experiment_id = 1 AND u.email NOT LIKE '%@kancil.test' GROUP BY a.variant", note: 'people with several checks count several times' }],
      similar: { prompt: 'For the same test, show for each [[variant]] the [[people]] (real users) and [[deposited]]: how many ever made a **completed** deposit.', starter: '', solution: "WITH d AS (SELECT DISTINCT user_id FROM deposits WHERE status = 'completed') SELECT a.variant, COUNT(*) AS people, COUNT(d.user_id) AS deposited FROM experiment_assignments AS a JOIN users AS u ON u.user_id = a.user_id LEFT JOIN d ON d.user_id = a.user_id WHERE a.experiment_id = 1 AND u.email NOT LIKE '%@kancil.test' GROUP BY a.variant", why: 'One row for each person first, then LEFT JOIN.', wrong: [{ code: "SELECT a.variant, COUNT(*) AS people, COUNT(d.user_id) AS deposited FROM experiment_assignments AS a JOIN users AS u ON u.user_id = a.user_id LEFT JOIN deposits AS d ON d.user_id = a.user_id AND d.status = 'completed' WHERE a.experiment_id = 1 AND u.email NOT LIKE '%@kancil.test' GROUP BY a.variant", note: 'one row for each deposit' }] } },

    { id: 's41-e2', skill: 'abtest', level: 'supported', title: 'Points, not percent',
      prompt: `Write a function [[points(yes_a, all_a, yes_b, all_b)]]. It returns the difference between the two rates in **percentage points**: rate B minus rate A, rounded to 1 decimal.

For example, 40 of 200 and 56 of 200 give [[8.0]].`,
      starter: `def points(yes_a, all_a, yes_b, all_b):
    rate_a = ____
    rate_b = ____
    return round(____, 1)

print(points(40, 200, 56, 200))`,
      solution: `def points(yes_a, all_a, yes_b, all_b):
    rate_a = 100 * yes_a / all_a
    rate_b = 100 * yes_b / all_b
    return round(rate_b - rate_a, 1)

print(points(40, 200, 56, 200))`,
      tests: `check("points(40, 200, 56, 200)", points(40, 200, 56, 200), 8.0)
check("The sign-up form: points(125, 143, 96, 112)", points(125, 143, 96, 112), -1.7)
check("No difference: points(5, 50, 10, 100)", points(5, 50, 10, 100), 0.0)`,
      hints: ['A rate in percent is 100 times the part, divided by the whole.', 'Calculate the two rates first, one on each line. Then subtract A from B.', 'CODE\n    rate_a = 100 * yes_a / all_a\n    rate_b = 100 * yes_b / all_b\n    return round(rate_b - …, 1)'],
      why: 'Round only at the end. If you round the two rates first, the difference can be off by 0.1.',
      wrong: [{ code: 'def points(yes_a, all_a, yes_b, all_b):\n    rate_a = yes_a / all_a\n    rate_b = yes_b / all_b\n    return round(100 * (rate_b - rate_a) / rate_a, 1)', note: 'this is percent, not points' }, { code: 'def points(yes_a, all_a, yes_b, all_b):\n    return round(100 * yes_a / all_a - 100 * yes_b / all_b, 1)', note: 'A minus B, so the sign is wrong' }],
      similar: { prompt: 'Write [[percent_higher(rate_a, rate_b)]]: how many **percent** higher rate B is than rate A, as a whole number. From 20 to 28 gives [[40]].', starter: '', solution: 'def percent_higher(rate_a, rate_b):\n    return round(100 * (rate_b - rate_a) / rate_a)', tests: 'check("From 20 to 28", percent_higher(20, 28), 40)\ncheck("From 10 to 15", percent_higher(10, 15), 50)\ncheck("From 50 to 40", percent_higher(50, 40), -20)', why: 'The same change can be called 8 points or 40 percent. Now you can check which one somebody used.', wrong: [{ code: 'def percent_higher(rate_a, rate_b):\n    return round(rate_b - rate_a)', note: 'these are points' }] } },

    { id: 's41-e3', skill: 'abtest', level: 'supported', title: 'Which test is fair?', lang: 'choose',
      prompt: `Four plans to find out if a reminder brings more deposits. Tick the ones where the **only** difference between the groups is the reminder.`,
      options: ['Users in Jakarta get it, users in Medan do not', 'Each new user is put in one of the two groups by chance', 'Everybody gets it in September, and we compare with August', 'People who open the reminder are compared with people who do not', 'Users are split by chance, with 1 in 10 in the control group'],
      solution: '1,4',
      hints: ['For each plan, ask: are the two groups different in any other way?', 'City, month and interest in our messages can all change how people deposit.', 'Two plans let chance decide. The groups do not have to be equally large.'],
      why: 'People who **open** a message are more interested to begin with. That comparison looks like a test, but it is not one. Unequal groups are fine, as long as chance decides.',
      wrong: [{ code: '1', note: 'the groups may have different sizes' }, { code: '1,3,4', note: 'people who open are different people' }],
      similar: { lang: 'choose', prompt: 'We test a reminder push. Tick the numbers that make sense as **guardrails**: they must not get worse.', options: ['People who switch off our notifications', 'Deposits that are taken back within a week', 'The number of reminders that we send', 'Complaints to customer support'], solution: '0,1,3', why: 'A guardrail shows harm to users or to the business. The number of reminders is only what we did.', wrong: [{ code: '0', note: 'there are more' }, { code: '0,1,2,3', note: 'sending more is not harm by itself' }] } },

    { id: 's41-e4', skill: 'abtest', level: 'fix', title: 'The test that stopped too soon',
      says: { from: 'Dewi', text: 'That was me, in week three. I would have thrown away a form that is just as good.' },
      prompt: `This script reads the sign-up form test week by week. Each pair is (people, submitted), **counted from the start** of the test.

It stops as soon as the difference is larger than 5 points, and reports a loser. The plan said **six weeks**. Fix the script, so that [[diff]] is the result at the planned end.`,
      starter: `control = [(18, 14), (37, 32), (61, 53), (86, 73), (114, 99), (143, 125)]
short_form = [(22, 18), (38, 31), (54, 43), (68, 54), (86, 71), (112, 96)]
PLANNED_WEEKS = 6

for week in range(PLANNED_WEEKS):
    people_c, yes_c = control[week]
    people_s, yes_s = short_form[week]
    diff = round(100 * yes_s / people_s - 100 * yes_c / people_c, 1)
    print("Week", week + 1, "difference:", diff)
    if abs(diff) > 5:
        break

print("Result:", diff, "points")`,
      solution: `control = [(18, 14), (37, 32), (61, 53), (86, 73), (114, 99), (143, 125)]
short_form = [(22, 18), (38, 31), (54, 43), (68, 54), (86, 71), (112, 96)]
PLANNED_WEEKS = 6

week = PLANNED_WEEKS - 1
people_c, yes_c = control[week]
people_s, yes_s = short_form[week]
diff = round(100 * yes_s / people_s - 100 * yes_c / people_c, 1)

print("Result:", diff, "points")`,
      tests: `check("diff at the end of week 6", diff, -1.7)`,
      hints: ['Run it first. In which week does it stop, and why?', 'The two lines with if and break end the loop early. What happens without them?', 'Remove these two lines, and the loop goes on to week 6:\n\nCODE\n    if abs(diff) > 5:\n        break'],
      why: 'Week 1: 4 points better. Week 3: 7.3 points worse. Week 6: 1.7 points worse. Small groups jump around. You can read the weeks to see if something is broken, but not to pick a winner.',
      wrong: [{ code: 'control = [(18, 14), (37, 32), (61, 53), (86, 73), (114, 99), (143, 125)]\nshort_form = [(22, 18), (38, 31), (54, 43), (68, 54), (86, 71), (112, 96)]\nfor week in range(6):\n    people_c, yes_c = control[week]\n    people_s, yes_s = short_form[week]\n    diff = round(100 * yes_s / people_s - 100 * yes_c / people_c, 1)\n    if abs(diff) > 7:\n        break', note: 'a higher limit is still stopping early' }],
      similar: { prompt: 'This reports the **best** week of a test as the result. The numbers are counted from the start, so the result is the **last** one. Fix it, and save it as [[result]].', starter: 'diffs = [2.1, 9.4, 6.0, 3.8, 3.1]   # points, at the end of each week\n\nresult = max(diffs)\nprint("The new page is", result, "points better")', solution: 'diffs = [2.1, 9.4, 6.0, 3.8, 3.1]   # points, at the end of each week\n\nresult = diffs[-1]\nprint("The new page is", result, "points better")', tests: 'check("result", result, 3.1)', why: 'Picking the best week is stopping early with a different name.', wrong: [{ code: 'diffs = [2.1, 9.4, 6.0, 3.8, 3.1]\nresult = round(sum(diffs) / len(diffs), 1)', note: 'the average counts the first weeks again and again' }] } },

    { id: 's41-e5', skill: 'abtest', level: 'independent', title: 'How many people do we need?',
      prompt: `A rule of thumb for the size of **each** group:

[[16 × rate × (1 − rate) ÷ change²]]

Both numbers are shares, not percent: 28% is [[0.28]], and 10 points are [[0.10]].

Write [[people_needed(rate, change)]]. Round **up** to a whole person with [[math.ceil]].`,
      starter: `import math

def people_needed(rate, change):
    

print(people_needed(0.28, 0.10))
print(people_needed(0.28, 0.05))`,
      solution: `import math

def people_needed(rate, change):
    return math.ceil(16 * rate * (1 - rate) / change ** 2)

print(people_needed(0.28, 0.10))
print(people_needed(0.28, 0.05))`,
      tests: `check("people_needed(0.28, 0.10)", people_needed(0.28, 0.10), 323)
check("people_needed(0.28, 0.05)", people_needed(0.28, 0.05), 1291)
check("people_needed(0.87, 0.05)", people_needed(0.87, 0.05), 724)`,
      hints: ['It is one line. Which part of the formula must be calculated before you divide?', 'In Python, change² is change ** 2. Put everything inside math.ceil( … ).', 'CODE\n    return math.ceil(16 * rate * (1 - rate) / …)'],
      why: 'To see a change of 10 points, you need about 323 people in each group. For 5 points, you need **four times** as many. Dewi had 143 and 112 people, so a small change could never show up in that test.',
      wrong: [{ code: 'import math\ndef people_needed(rate, change):\n    return math.ceil(16 * rate * (1 - rate) / change)', note: 'the change is not squared' }, { code: 'def people_needed(rate, change):\n    return int(16 * rate * (1 - rate) / change ** 2)', note: 'rounds down' }],
      similar: { prompt: 'Write [[weeks_needed(per_group, new_per_week)]]: how many full weeks a test must run. The new users are shared between **two** groups. Round up.', starter: 'import math\n', solution: 'import math\n\ndef weeks_needed(per_group, new_per_week):\n    return math.ceil(2 * per_group / new_per_week)', tests: 'check("weeks_needed(323, 52)", weeks_needed(323, 52), 13)\ncheck("weeks_needed(100, 50)", weeks_needed(100, 50), 4)', why: 'With 52 new approved users each week, a change of 10 points needs about 13 weeks. Now you know the end date before you start.', wrong: [{ code: 'import math\ndef weeks_needed(per_group, new_per_week):\n    return math.ceil(per_group / new_per_week)', note: 'only one group' }] } },
  ],

  apply: {
    exercise: { id: 's41-a1', skill: 'abtest', level: 'independent', title: 'Was it the form, or chance?',
      says: { from: 'Tito', text: 'Chance makes a gap like this most of the time. So this test says: no difference that we can see.' },
      prompt: `Answer Dewi's question. At the end, 125 of 143 people with the old form and 96 of 112 with the short form sent in their check.

1. Put all 255 people in one pile of ones and zeros.
2. Shuffle it 2,000 times. Each time, deal the first 143 to one group and the rest to the other.
3. Save as [[share]] how often the gap is **at least as large** as the real one, in either direction (a number from 0 to 1).`,
      starter: `import numpy as np
rng = np.random.default_rng(1)

real = 96 / 112 - 125 / 143
`,
      solution: `import numpy as np
rng = np.random.default_rng(1)

real = 96 / 112 - 125 / 143
people = np.array([1] * 221 + [0] * 34)

as_large = 0
for i in range(2000):
    rng.shuffle(people)
    gap = people[143:].mean() - people[:143].mean()
    if abs(gap) >= abs(real):
        as_large = as_large + 1

share = as_large / 2000
print(share)`,
      tests: `check("share is a number from 0 to 1", isinstance(float(share), float) and 0 <= share <= 1, True)
check("share is close to 0.7 (chance moves it a little)", 0.6 < share < 0.85, True)`,
      hints: ['The example in the lesson has all the parts. Which numbers change?', 'Together, 125 + 96 = 221 people sent it in, and 34 did not. The first group has 143 people.', 'CODE\npeople = np.array([1] * 221 + [0] * 34)\nas_large = 0\nfor i in range(2000):\n    rng.shuffle(people)\n    gap = people[143:].mean() - people[:143].mean()\n    if abs(gap) >= abs(real):\n        …'],
      why: 'In about 7 of 10 tries, chance alone makes a gap of this size or more. So the test does not show that the short form is worse. It also does not **prove** that the two forms are equal: with these small groups, only a large difference could have been seen.',
      wrong: [{ code: 'import numpy as np\nreal = 96 / 112 - 125 / 143\npeople = np.array([1] * 221 + [0] * 34)\nas_large = 0\nfor i in range(2000):\n    gap = people[143:].mean() - people[:143].mean()\n    if abs(gap) >= abs(real):\n        as_large = as_large + 1\nshare = as_large / 2000', note: 'it never shuffles' }, { code: 'import numpy as np\nrng = np.random.default_rng(1)\nreal = 96 / 112 - 125 / 143\npeople = np.array([1] * 221 + [0] * 34)\nas_large = 0\nfor i in range(2000):\n    rng.shuffle(people)\n    gap = people[143:].mean() - people[:143].mean()\n    if gap <= real:\n        as_large = as_large + 1\nshare = as_large / 2000', note: 'counts only one direction' }],
      similar: { prompt: 'Another test: 40 of 200 people in the control group said yes, and 62 of 200 in the treatment group. Calculate [[share]] in the same way.', starter: 'import numpy as np\nrng = np.random.default_rng(1)\n', solution: 'import numpy as np\nrng = np.random.default_rng(1)\nreal = 62 / 200 - 40 / 200\npeople = np.array([1] * 102 + [0] * 298)\nas_large = 0\nfor i in range(2000):\n    rng.shuffle(people)\n    gap = people[200:].mean() - people[:200].mean()\n    if abs(gap) >= abs(real):\n        as_large = as_large + 1\nshare = as_large / 2000', tests: 'check("share is close to 0.015 (chance moves it a little)", 0.003 < share < 0.035, True)', why: 'Chance does this in about 1 or 2 of 100 tries. That is hard to explain by chance alone.', wrong: [{ code: 'import numpy as np\nrng = np.random.default_rng(1)\nreal = 62 / 200 - 40 / 200\npeople = np.array([1] * 102 + [0] * 298)\nas_large = 0\nfor i in range(2000):\n    gap = people[200:].mean() - people[:200].mean()\n    if abs(gap) >= abs(real):\n        as_large = as_large + 1\nshare = as_large / 2000', note: 'it never shuffles' }] } },
    explain: {
      prompt: `Explain to Dewi in 3 or 4 sentences: is the short form worse? And why was it right not to stop in week three?`,
      model: `We cannot say that the short form is worse. At the end it was 1.7 points lower, 85.7% against 87.4%, and chance alone makes a gap of that size in about 7 of 10 tries. In week three there were only about 60 people in each group, so a few people could move the result by several points. If we stop whenever the gap looks large, we will often announce a winner or a loser that does not exist. For the next test, let us fix the end date and the group size before we start.` },
  },

  recall: [
    { id: 's41-r1', skill: 'abtest', q: 'What is the control group for?', options: ['It shows what would have happened anyway', 'It checks the data for errors', 'It gets the better version'], answer: 0, why: 'Without it, you cannot know what the new thing changed.' },
    { id: 's41-r2', skill: 'abtest', q: 'A rate goes from 20% to 25%. What is right?', options: ['5 percent higher', '5 percentage points higher', '20 percentage points higher'], answer: 1, why: 'It is also 25 percent higher, because 5 is a quarter of 20.' },
    { id: 's41-r3', skill: 'abtest', q: 'A test has a p-value of 0.70. What does this mean?', options: ['The new version is 70% better', 'Chance alone often makes a difference this large', 'The test is 70% finished'], answer: 1, why: 'So the test shows no clear difference.' },
    { id: 's41-r4', skill: 'abtest', q: 'In week 2 of 8, the new version is far ahead. What do you do?', options: ['Stop and announce the winner', 'Wait for the planned end', 'Add more people to the winning group'], answer: 1, why: 'Early results jump around. Each extra look is a chance to be fooled.' },
    { id: 's41-r5', skill: 'abtest', q: 'What is a guardrail?', options: ['A number that must not get worse', 'The number that decides the test', 'The end date of the test'], answer: 0, why: 'For example: people who switch off notifications.' },
    { id: 's41-r6', skill: 'abtest', q: 'You want to see a change that is half as large. How many people do you need?', options: ['Half as many', 'Twice as many', 'About four times as many'], answer: 2, why: 'The change is squared in the formula.' },
  ],

  facts: [
    { sql: "SELECT count(*) FROM experiment_assignments JOIN users USING (user_id) WHERE experiment_id = 1 AND variant = 'control' AND email NOT LIKE '%@kancil.test'", is: 143 },
    { sql: "SELECT count(*) FROM experiment_assignments JOIN users USING (user_id) WHERE experiment_id = 1 AND variant = 'treatment' AND email NOT LIKE '%@kancil.test'", is: 112 },
    { sql: "SELECT count(*) FROM experiment_assignments JOIN users USING (user_id) WHERE experiment_id = 1 AND variant = 'control' AND email NOT LIKE '%@kancil.test' AND user_id IN (SELECT user_id FROM kyc)", is: 125 },
    { sql: "SELECT count(*) FROM experiment_assignments JOIN users USING (user_id) WHERE experiment_id = 1 AND variant = 'treatment' AND email NOT LIKE '%@kancil.test' AND user_id IN (SELECT user_id FROM kyc)", is: 96 },
    { sql: "SELECT count(*) FROM experiment_assignments JOIN users USING (user_id) WHERE experiment_id = 1 AND variant = 'control' AND email NOT LIKE '%@kancil.test' AND assigned_at < TIMESTAMP '2026-03-22 17:00'", is: 61 },
    { sql: "SELECT count(*) FROM experiment_assignments JOIN users USING (user_id) WHERE experiment_id = 1 AND variant = 'treatment' AND email NOT LIKE '%@kancil.test' AND assigned_at < TIMESTAMP '2026-03-22 17:00' AND user_id IN (SELECT user_id FROM kyc)", is: 43 },
  ],

  cheats: [
    { title: 'Before an A/B test', code: '# 1. The one number that decides\n# 2. The smallest change that matters\n# 3. People in each group:\nimport math\nmath.ceil(16 * rate * (1 - rate) / change ** 2)\n# 4. The end date. Look once, at the end\n# 5. Guardrails that must not get worse', note: 'rate and change are shares: 28% is 0.28, 10 points are 0.10.' },
    { title: 'Could it be chance?', code: 'import numpy as np\nrng = np.random.default_rng(1)\nfor i in range(2000):\n    rng.shuffle(people)            # ones and zeros, both groups in one pile\n    gap = people[n:].mean() - people[:n].mean()\n    if abs(gap) >= abs(real):\n        as_large = as_large + 1\nas_large / 2000                    # the p-value', note: 'Under 0.05: hard to explain by chance alone.' },
  ],
});
