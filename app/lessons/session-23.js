// Session 23. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Python code stands between ` marks. Keep the spaces at the start of each line: Python needs them.
lesson({
  id: 23, lang: 'python',
  title: 'Conditions',
  case: 'Which deposits need Bayu?',
  goal: 'let your code decide what to do, and put the checks in the right order.',

  story: {
    from: 'Bayu', role: 'Compliance',
    text: 'I must look at large deposits, and at every deposit from a new account. Today I read all of them, which takes hours. Can your script sort them, so that I only read the ones that matter?',
    thanks: 'I tested three amounts on the border myself. All of them were right. I will use it.',
  },

  learn: [
    { type: 'text', md: `Today's concept is **if**: run some lines only when a condition is true. It is the CASE WHEN of Python.` },
    { type: 'example', title: 'Sort a deposit into a level', lang: 'python',
      code: `amount = 12000000

if amount >= 50000000:
    level = "high"
elif amount >= 10000000:
    level = "medium"
else:
    level = "low"

print(level)`,
      steps: [
        ['if amount >= 50000000:', 'Is this true? Then run the indented line, and skip all the rest.'],
        ['elif …:', 'Short for "else if". Python checks it only if everything above was false.'],
        ['else:', 'Everything that is left. It has no condition.'],
      ] },
    { type: 'visual', spec: { kind: 'steps', title: 'Python stops at the first match',
      code: `amounts = [60, 12, 3]
for amount in amounts:
    if amount >= 50:
        level = "high"
    elif amount >= 10:
        level = "medium"
    else:
        level = "low"
    print(amount, level)`,
      notes: { 3: 'First check.', 5: 'Python gets here only if the first check was False.' } } },
    { type: 'text', md: `**Comparing**

- [[==]] equal, [[!=]] not equal
- [[<]] and [[>]], [[<=]] and [[>=]]
- [[in]]: is it in the list? [[status in ["failed", "pending"]]]

One = saves a value. Two == ask a question.

**Combining:** [[and]] needs both, [[or]] needs at least one, [[not]] turns it around. As in SQL, use brackets when you mix and with or.

CODE
if status == "completed" and (amount >= 50000000 or is_new):
    print("Please review")
ENDCODE

**Nothing is called None.** It is Python's NULL. Ask for it with [[if method is None:]]. Unlike NULL in SQL, None == None is true, but "is None" is the usual way to write it.` },
    { type: 'whatif', title: 'the amount or the order changes?', lang: 'python',
      ask: 'With "small check first", try 60 million. Why does nobody ever reach the level "high"?',
      template: `amount = {{a}} * 1000000

{{o}}

print(level)`,
      controls: [
        { name: 'a', label: 'Deposit, in million rupiah', type: 'range', min: 1, max: 80, step: 1, value: 12, unit: 'number' },
        { name: 'o', label: 'Order of the checks', type: 'choice', value: 'if amount >= 50000000:\n    level = "high"\nelif amount >= 10000000:\n    level = "medium"\nelse:\n    level = "low"', options: [
          { label: 'large check first', value: 'if amount >= 50000000:\n    level = "high"\nelif amount >= 10000000:\n    level = "medium"\nelse:\n    level = "low"' },
          { label: 'small check first', value: 'if amount >= 10000000:\n    level = "medium"\nelif amount >= 50000000:\n    level = "high"\nelse:\n    level = "low"' }] },
      ] },
    { type: 'work', md: `Rules like "medium from 10 million" are business decisions. Put the limits in variables at the top, with a clear name. Then Bayu can read them, and change them, without understanding the rest of the script.` },
  ],

  practice: [
    { id: 's23-e1', skill: 'pybasics', level: 'guided', title: 'Pass or fail',
      prompt: `If [[score]] is 80 or more, save "passed" as [[result]]. Otherwise save "try again". Your code must work for any score.`,
      starter: `score = 80
if ____:
    result = "passed"
____:
    result = "try again"
print(result)`,
      solution: `score = 80
if score >= 80:
    result = "passed"
else:
    result = "try again"
print(result)`,
      tests: `check("score 80", result, "passed")
def _try(n):
    e = {}
    exec(_code.replace("score = 80", f"score = {n}", 1), e)
    return e["result"]
check("score 79", _try(79), "try again")
check("score 95", _try(95), "passed")`,
      hints: ['"80 or more" includes 80 itself.', 'Use >= in the condition. The word for "otherwise" is else, with a colon.', 'CODE\nif score >= …:\n    result = "passed"\nelse:\n    …'],
      why: 'The number exactly on the border is where most mistakes happen. Always test it.',
      wrong: [{ code: 'score = 80\nif score > 80:\n    result = "passed"\nelse:\n    result = "try again"\nprint(result)', note: 'leaves out 80 itself' }],
      similar: { prompt: 'If [[days]] is 7 or less, save "in time" as [[label]]. Otherwise save "late". It must work for any number.', starter: 'days = 7\n', solution: 'days = 7\nif days <= 7:\n    label = "in time"\nelse:\n    label = "late"', tests: `check("7 days", label, "in time")
def _try(n):
    e = {}
    exec(_code.replace("days = 7", f"days = {n}", 1), e)
    return e["label"]
check("8 days", _try(8), "late")
check("0 days", _try(0), "in time")`, why: '"7 or less" is <= 7.', wrong: [{ code: 'days = 7\nif days < 7:\n    label = "in time"\nelse:\n    label = "late"', note: 'leaves out 7 itself' }] } },

    { id: 's23-e2', skill: 'pybasics', level: 'guided', title: 'Only the completed ones',
      prompt: `Two lists belong together: each amount has a status. Add up only the **completed** amounts in [[total]].`,
      starter: `amounts = [500000, 250000, 900000, 100000]
statuses = ["completed", "failed", "completed", "pending"]
total = 0
for amount, status in zip(amounts, statuses):
    if ____:
        ____
print(total)`,
      solution: `amounts = [500000, 250000, 900000, 100000]
statuses = ["completed", "failed", "completed", "pending"]
total = 0
for amount, status in zip(amounts, statuses):
    if status == "completed":
        total = total + amount
print(total)`,
      tests: 'check("total", total, 1400000)',
      hints: ['What must be true before an amount may be added?', 'Compare the status with the text "completed", using two = signs. Then add to the total as in session 22.', 'CODE\n    if status == "…":\n        total = total + …'],
      why: 'This is WHERE status = \'completed\' and SUM(amount), written as steps.',
      wrong: [{ code: 'amounts = [500000, 250000, 900000, 100000]\nstatuses = ["completed", "failed", "completed", "pending"]\ntotal = 0\nfor amount, status in zip(amounts, statuses):\n    if status != "failed":\n        total = total + amount\nprint(total)', note: 'pending is also counted' }],
      similar: { prompt: 'Count how many of the statuses are "failed" **or** "pending". Save the number as [[open_cases]].', starter: 'statuses = ["completed", "failed", "completed", "pending", "failed"]\n', solution: 'statuses = ["completed", "failed", "completed", "pending", "failed"]\nopen_cases = 0\nfor status in statuses:\n    if status in ["failed", "pending"]:\n        open_cases = open_cases + 1', tests: 'check("open_cases", open_cases, 3)', why: 'To count, add 1 each time.', wrong: [{ code: 'statuses = ["completed", "failed", "completed", "pending", "failed"]\nopen_cases = 0\nfor status in statuses:\n    if status == "failed" or "pending":\n        open_cases = open_cases + 1', note: 'a text alone always counts as true' }] } },

    { id: 's23-e3', skill: 'pybasics', level: 'supported', title: 'Three sizes',
      prompt: `Make a list [[sizes]] with one word for each amount: "small" below 1,000,000, "medium" from 1,000,000 and below 5,000,000, and "large" from 5,000,000.`,
      starter: `amounts = [250000, 1000000, 7500000, 4999999, 5000000]
sizes = []
`,
      solution: `amounts = [250000, 1000000, 7500000, 4999999, 5000000]
sizes = []
for amount in amounts:
    if amount < 1000000:
        sizes.append("small")
    elif amount < 5000000:
        sizes.append("medium")
    else:
        sizes.append("large")`,
      tests: 'check("sizes", sizes, ["small", "medium", "large", "medium", "large"])',
      hints: ['A loop, and inside it if, elif and else. You did the same with CASE in session 7.', 'Start with the smallest group. In elif, you do not need to repeat "from 1,000,000": Python already knows that the first check was false.', 'CODE\nfor amount in amounts:\n    if amount < 1000000:\n        sizes.append("small")\n    elif amount < …:\n        …\n    else:\n        …'],
      why: 'The lines inside the if need 8 spaces: 4 for the loop and 4 for the if.',
      wrong: [{ code: 'amounts = [250000, 1000000, 7500000, 4999999, 5000000]\nsizes = []\nfor amount in amounts:\n    if amount <= 1000000:\n        sizes.append("small")\n    elif amount <= 5000000:\n        sizes.append("medium")\n    else:\n        sizes.append("large")', note: 'the borders are in the wrong group' }],
      similar: { prompt: 'Make a list [[parts]] with "morning" for hours below 12, "afternoon" for 12 to 17, and "evening" from 18.', starter: 'hours = [9, 12, 17, 18, 23]\nparts = []\n', solution: 'hours = [9, 12, 17, 18, 23]\nparts = []\nfor h in hours:\n    if h < 12:\n        parts.append("morning")\n    elif h < 18:\n        parts.append("afternoon")\n    else:\n        parts.append("evening")', tests: 'check("parts", parts, ["morning", "afternoon", "afternoon", "evening", "evening"])', why: 'Test the borders: 12, 17 and 18.', wrong: [{ code: 'hours = [9, 12, 17, 18, 23]\nparts = []\nfor h in hours:\n    if h < 12:\n        parts.append("morning")\n    elif h < 17:\n        parts.append("afternoon")\n    else:\n        parts.append("evening")', note: '17 is in the evening' }] } },

    { id: 's23-e4', skill: 'pybasics', level: 'fix', title: 'Nobody is ever "high"',
      says: { from: 'Bayu', text: 'It ran without an error and would have missed the serious cases. This is why I check everything.' },
      prompt: `Bayu's levels are: "high" from 50,000,000, "medium" from 10,000,000, otherwise "low". In the result, 75 million is only "medium". Fix it.`,
      starter: `amounts = [75000000, 20000000, 400000]
levels = []
for amount in amounts:
    if amount >= 10000000:
        levels.append("medium")
    elif amount >= 50000000:
        levels.append("high")
    else:
        levels.append("low")
print(levels)`,
      solution: `amounts = [75000000, 20000000, 400000]
levels = []
for amount in amounts:
    if amount >= 50000000:
        levels.append("high")
    elif amount >= 10000000:
        levels.append("medium")
    else:
        levels.append("low")
print(levels)`,
      tests: `check("levels", levels, ["high", "medium", "low"])
_e = {}
exec(_code.replace("75000000, 20000000, 400000", "50000000, 49999999, 10000000, 9999999", 1), _e)
check("The borders", _e["levels"], ["high", "medium", "medium", "low"])`,
      hints: ['Follow 75 million through the checks, one line at a time. Where does it stop?', 'It is already caught by the first check. Which check must come first?', 'CODE\n    if amount >= 50000000:\n        levels.append("high")\n    elif …'],
      why: 'With >=, put the largest limit first. The code ran without any error, and Bayu would have missed exactly the cases that matter most.',
      wrong: [{ code: 'amounts = [75000000, 20000000, 400000]\nlevels = []\nfor amount in amounts:\n    if amount >= 10000000:\n        levels.append("medium")\n    if amount >= 50000000:\n        levels.append("high")\n    else:\n        levels.append("low")\nprint(levels)', note: 'two separate ifs give two answers' }],
      similar: { prompt: 'The discount is 20% from 100 trades, 10% from 50 trades, otherwise 0. But everybody with 50 or more gets 10. Fix it.', starter: 'trades = [120, 60, 10]\ndiscounts = []\nfor n in trades:\n    if n >= 50:\n        discounts.append(10)\n    elif n >= 100:\n        discounts.append(20)\n    else:\n        discounts.append(0)\nprint(discounts)', solution: 'trades = [120, 60, 10]\ndiscounts = []\nfor n in trades:\n    if n >= 100:\n        discounts.append(20)\n    elif n >= 50:\n        discounts.append(10)\n    else:\n        discounts.append(0)\nprint(discounts)', tests: 'check("discounts", discounts, [20, 10, 0])', why: 'The strictest check comes first.', wrong: [{ code: 'trades = [120, 60, 10]\ndiscounts = []\nfor n in trades:\n    if n >= 50:\n        discounts.append(20)\n    elif n >= 100:\n        discounts.append(10)\n    else:\n        discounts.append(0)\nprint(discounts)', note: 'swaps the values, not the checks' }] } },

    { id: 's23-e5', skill: 'pybasics', level: 'supported', title: 'and, or, brackets',
      prompt: `Bayu reviews a deposit if it is **completed**, and it is **either** 50,000,000 or more **or** from an account younger than 7 days.

Save True or False as [[review]]. Your code must work for other values too.`,
      starter: `amount = 2000000
status = "failed"
account_days = 3
review = ____
print(review)`,
      solution: `amount = 2000000
status = "failed"
account_days = 3
review = status == "completed" and (amount >= 50000000 or account_days < 7)
print(review)`,
      tests: `check("small, failed, new account", review, False)
def _try(a, s, d):
    lines = _code.split("\\n")
    lines = [f"amount = {a}" if l.startswith("amount =") else f"status = '{s}'" if l.startswith("status =") else f"account_days = {d}" if l.startswith("account_days =") else l for l in lines]
    e = {}
    exec("\\n".join(lines), e)
    return e["review"]
check("small, completed, new account", _try(2000000, "completed", 3), True)
check("large, completed, old account", _try(60000000, "completed", 200), True)
check("large, failed, old account", _try(60000000, "failed", 200), False)
check("small, completed, 7 days old", _try(2000000, "completed", 7), False)`,
      hints: ['One condition must always be true. Of the other two, one is enough.', 'Write: completed and (large or new). A comparison already gives True or False, so you do not need an if.', 'CODE\nreview = status == "completed" and (amount >= … or account_days < …)'],
      why: 'Without the brackets, Python reads "(completed and large) or new", and a failed deposit from a new account lands on Bayu\'s list. It is the same trap as in SQL.',
      wrong: [{ code: 'amount = 2000000\nstatus = "failed"\naccount_days = 3\nreview = status == "completed" and amount >= 50000000 or account_days < 7\nprint(review)', note: 'the brackets are missing' }],
      similar: { prompt: 'Send a reminder if the user is **approved**, has **not** deposited, and it is 3 days or more since sign-up. Save True or False as [[send]].', starter: 'approved = True\ndeposited = False\ndays = 2\nsend = ____', solution: 'approved = True\ndeposited = False\ndays = 2\nsend = approved and not deposited and days >= 3', tests: `check("after 2 days", send, False)
def _try(a, b, d):
    lines = [f"approved = {a}" if l.startswith("approved =") else f"deposited = {b}" if l.startswith("deposited =") else f"days = {d}" if l.startswith("days =") else l for l in _code.split("\\n")]
    e = {}
    exec("\\n".join(lines), e)
    return e["send"]
check("after 3 days", _try(True, False, 3), True)
check("already deposited", _try(True, True, 5), False)
check("not approved", _try(False, False, 5), False)`, why: 'approved is already True or False. You do not need == True.', wrong: [{ code: 'approved = True\ndeposited = False\ndays = 2\nsend = approved and not deposited or days >= 3', note: 'or instead of and' }] } },
  ],

  apply: {
    exercise: { id: 's23-a1', skill: 'pybasics', level: 'independent', title: "Bayu's reading list",
      says: { from: 'Bayu', text: 'Three instead of five. With a full list, that is a free afternoon.' },
      prompt: `Each deposit has an amount and the age of the account in days. Bayu's rules, with "high" first:

- **high**: 50,000,000 or more
- **medium**: 10,000,000 or more, **or** an account younger than 7 days
- **low**: everything else

Print one line for each deposit that is **not** low, such as [[Rp60,000,000: high]]. Count them in [[to_read]].`,
      starter: `amounts = [60000000, 1500000, 12000000, 300000, 800000]
ages = [400, 2, 90, 250, 7]
`,
      solution: `amounts = [60000000, 1500000, 12000000, 300000, 800000]
ages = [400, 2, 90, 250, 7]
to_read = 0
for amount, age in zip(amounts, ages):
    if amount >= 50000000:
        level = "high"
    elif amount >= 10000000 or age < 7:
        level = "medium"
    else:
        level = "low"
    if level != "low":
        print(f"Rp{amount:,}: {level}")
        to_read = to_read + 1`,
      tests: `check("The lines", _lines, ["Rp60,000,000: high", "Rp1,500,000: medium", "Rp12,000,000: medium"])
check("to_read", to_read, 3)`,
      hints: ['Two steps for each deposit: first find the level, then decide whether to print.', 'Loop with zip. Find the level with if, elif and else. After that, a second if checks that the level is not low.', 'CODE\nto_read = 0\nfor amount, age in zip(amounts, ages):\n    if amount >= 50000000:\n        level = "high"\n    elif … or …:\n        level = "medium"\n    else:\n        level = "low"\n    if level != "low":\n        …'],
      why: 'Bayu reads 3 deposits instead of 5. With real numbers, this saves hours, and the rules are written down for everybody to see.',
      wrong: [{ code: 'amounts = [60000000, 1500000, 12000000, 300000, 800000]\nages = [400, 2, 90, 250, 7]\nto_read = 0\nfor amount, age in zip(amounts, ages):\n    if amount >= 50000000:\n        level = "high"\n    elif amount >= 10000000 and age < 7:\n        level = "medium"\n    else:\n        level = "low"\n    if level != "low":\n        print(f"Rp{amount:,}: {level}")\n        to_read = to_read + 1', note: 'and instead of or' }],
      similar: { prompt: 'For each user, print [[Send to user 2]] if they are approved and have 0 deposits. Count them in [[sent]].', starter: 'users = [1, 2, 3, 4]\nstatuses = ["rejected", "approved", "approved", "approved"]\ndeposits = [0, 0, 5, 0]\n', solution: 'users = [1, 2, 3, 4]\nstatuses = ["rejected", "approved", "approved", "approved"]\ndeposits = [0, 0, 5, 0]\nsent = 0\nfor user, status, n in zip(users, statuses, deposits):\n    if status == "approved" and n == 0:\n        print(f"Send to user {user}")\n        sent = sent + 1', tests: `check("The lines", _lines, ["Send to user 2", "Send to user 4"])
check("sent", sent, 2)`, why: 'zip works with three lists as well.', wrong: [{ code: 'users = [1, 2, 3, 4]\nstatuses = ["rejected", "approved", "approved", "approved"]\ndeposits = [0, 0, 5, 0]\nsent = 0\nfor user, status, n in zip(users, statuses, deposits):\n    if status == "approved":\n        print(f"Send to user {user}")\n        sent = sent + 1', note: 'deposits not checked' }] } },
    explain: {
      prompt: `Bayu asks: "How do I know that your script does not miss a case?" Answer in 2 or 3 sentences. Mention the order of the checks and the borders.`,
      model: `The script checks the strictest rule first, so a deposit of 60 million is "high" before any other rule can catch it. Everything that fits no rule falls into "low", so no deposit is lost without a level. I tested the amounts exactly on the borders, such as 50,000,000 and an account of 7 days, and the rules are at the top, so you can check them yourself.` },
  },

  recall: [
    { id: 's23-r1', skill: 'pybasics', q: 'What is the difference between = and ==?', options: ['None', '= saves a value, == compares two values', '= compares, == saves'], answer: 1, why: 'In an if, you almost always need ==.' },
    { id: 's23-r2', skill: 'pybasics', q: 'After one elif is true, what happens to the checks below it?', options: ['Python checks them too', 'Python skips them'], answer: 1, why: 'Only the first match counts, as in CASE.' },
    { id: 's23-r3', skill: 'pybasics', q: 'Your checks use >=. Which limit comes first?', options: ['The smallest', 'The largest', 'It does not matter'], answer: 1, why: 'Otherwise the small limit catches the large values too.' },
    { id: 's23-r4', skill: 'pybasics', q: 'Which one is right for "failed or pending"?', options: ['[[status == "failed" or "pending"]]', '[[status in ["failed", "pending"]]]', '[[status = "failed", "pending"]]'], answer: 1, why: 'In the first one, "pending" stands alone, and a text alone always counts as true.' },
    { id: 's23-r5', skill: 'pybasics', q: 'What is Python\'s word for NULL?', options: ['NULL', 'None', 'Empty'], answer: 1, why: 'Check it with "is None".' },
  ],

  facts: [],

  cheats: [
    { title: 'if, elif, else', code: 'if amount >= 50000000:\n    level = "high"\nelif amount >= 10000000:\n    level = "medium"\nelse:\n    level = "low"', note: 'Only the first match runs. With >=, start with the largest limit.' },
    { title: 'Conditions', code: 'x == 5            x != 5\nx in ["a", "b"]   x is None\na and b           a or b      not a', note: 'Use brackets when you mix and with or.' },
    { title: 'Count what fits', code: 'n = 0\nfor status in statuses:\n    if status == "failed":\n        n = n + 1', note: '' },
  ],
});
