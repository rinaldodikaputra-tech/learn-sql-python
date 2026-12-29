// Session 25: a test. You can edit this file in Notepad. "session" says where each topic was taught.
lesson({
  id: 25, kind: 'test', lang: 'python',
  title: 'Review and test 5',
  goal: 'check what stuck from sessions 21 to 24: variables, lists, loops, conditions and dictionaries.',
  story: { from: 'Tito', role: 'Data team', text: 'Four sessions ago you had never written a line of Python. Before we start to build reusable tools, let us see which parts are solid and which need another round.' },

  review: [
    { type: 'text', md: `**Four building blocks**

- A **variable** is a name for a value. One = saves, two == compare.
- A **list** holds many values. Positions start at 0, and -1 is the last one.
- A **loop** repeats the indented lines, once for each item.
- A **dictionary** finds a value by its key. [[.get(key, 0)]] allows for a missing key.` },
    { type: 'text', md: `**The pattern behind most small scripts**

CODE
result = {}                      # 1. an empty box
for d in deposits:               # 2. go through the rows
    if d["status"] == "completed":   # 3. keep what you need
        m = d["method"]
        result[m] = result.get(m, 0) + d["amount"]   # 4. add up
ENDCODE

In SQL, these are SELECT, FROM, WHERE, and GROUP BY with SUM.` },
    { type: 'whatif', title: 'you change the condition?', lang: 'python',
      ask: 'Say what you expect before you look. Which condition keeps two of the three deposits?',
      template: `deposits = [
    {"amount": 500, "status": "completed"},
    {"amount": 900, "status": "failed"},
    {"amount": 200, "status": "completed"},
]
total = 0
for d in deposits:
    if {{c}}:
        total = total + d["amount"]
print(total)`,
      controls: [{ name: 'c', label: 'Keep a deposit if', type: 'choice', value: 'd["status"] == "completed"', options: [
        { label: 'completed', value: 'd["status"] == "completed"' },
        { label: 'over 400', value: 'd["amount"] > 400' },
        { label: 'completed and over 400', value: 'd["status"] == "completed" and d["amount"] > 400' },
        { label: 'completed or over 400', value: 'd["status"] == "completed" or d["amount"] > 400' }] }] },
  ],

  test: [
    { id: 't25-1', skill: 'pybasics', session: 21, title: 'What is printed?', lang: 'choose',
      prompt: `CODE
a = "4"
b = 2
print(a * b)`,
      options: ['8', '44', '42', 'An error'], solution: '1', why: 'a is text. Text times 2 repeats the text. Only text plus a number gives an error.', wrong: [{ code: '0', note: 'treats the text as a number' }] },
    { id: 't25-2', skill: 'pybasics', session: 21, title: 'A sentence with a rate',
      prompt: 'Calculate the percentage of [[sent]] pushes that were [[opened]], save it as [[rate]], and print exactly: [[Open rate: 25.6%]]',
      starter: 'sent = 520\nopened = 133\n', solution: 'sent = 520\nopened = 133\nrate = 100 * opened / sent\nprint(f"Open rate: {rate:.1f}%")',
      tests: 'check("rate", round(rate, 3), 25.577)\ncheck("It prints", _stdout.strip(), "Open rate: 25.6%")', why: 'Part divided by whole, times 100. Round only when you print.',
      wrong: [{ code: 'sent = 520\nopened = 133\nrate = opened / sent\nprint(f"Open rate: {rate:.1f}%")', note: 'not times 100' }] },
    { id: 't25-3', skill: 'pybasics', session: 21, title: 'Fix: a number that is text',
      prompt: 'This should print [[Total: 850000]], but it stops with an error. Fix it, and leave the first line as it is.',
      starter: 'first = "600000"\nsecond = 250000\ntotal = first + second\nprint(f"Total: {total}")', solution: 'first = "600000"\nsecond = 250000\ntotal = int(first) + second\nprint(f"Total: {total}")',
      tests: 'check("total", total, 850000)\ncheck("It prints", _stdout.strip(), "Total: 850000")', why: 'int() turns the text into a whole number.',
      wrong: [{ code: 'first = "600000"\nsecond = 250000\ntotal = first + str(second)\nprint(f"Total: {total}")', note: 'glues two texts' }] },
    { id: 't25-4', skill: 'pybasics', session: 22, title: 'Which items?', lang: 'choose',
      prompt: `CODE
x = [10, 20, 30, 40, 50]
print(x[1:3])`,
      options: ['[10, 20, 30]', '[20, 30]', '[20, 30, 40]', '[10, 20]'], solution: '1', why: 'Start at position 1 (the second item), and stop before position 3.', wrong: [{ code: '2', note: 'includes the last position' }] },
    { id: 't25-5', skill: 'pybasics', session: 22, title: 'A new list',
      prompt: 'Each trade has a value in rupiah. Make a list [[fees]] with the fee of each trade. The fee is 0.2% of the value.',
      starter: 'values = [1000000, 250000, 4000000]\n', solution: 'values = [1000000, 250000, 4000000]\nfees = []\nfor v in values:\n    fees.append(v * 0.002)',
      tests: 'check("fees", [round(f, 6) for f in fees], [2000, 500, 8000])', why: 'Start with an empty list, and append one fee in each round.',
      wrong: [{ code: 'values = [1000000, 250000, 4000000]\nfees = []\nfor v in values:\n    fees.append(v * 0.2)', note: '20% instead of 0.2%' }] },
    { id: 't25-6', skill: 'pybasics', session: 22, title: 'Fix the running total',
      prompt: '[[total]] should be the sum of all amounts, but it is only the last one. Fix it.',
      starter: 'amounts = [300, 150, 700]\nfor a in amounts:\n    total = 0\n    total = total + a\nprint(total)', solution: 'amounts = [300, 150, 700]\ntotal = 0\nfor a in amounts:\n    total = total + a\nprint(total)',
      tests: 'check("total", total, 1150)', why: 'total = 0 must stand before the loop. Inside, it empties the box in every round.',
      wrong: [{ code: 'amounts = [300, 150, 700]\ntotal = 0\nfor a in amounts:\n    total = a\nprint(total)', note: 'replaces the total' }] },
    { id: 't25-7', skill: 'pybasics', session: 23, title: 'Risk levels',
      prompt: 'Make a list [[levels]] with "high" from 50, "medium" from 10 (and below 50), and "low" for the rest.',
      starter: 'amounts = [10, 80, 9, 50, 49]\n', solution: 'amounts = [10, 80, 9, 50, 49]\nlevels = []\nfor a in amounts:\n    if a >= 50:\n        levels.append("high")\n    elif a >= 10:\n        levels.append("medium")\n    else:\n        levels.append("low")',
      tests: 'check("levels", levels, ["medium", "high", "low", "high", "medium"])', why: 'The largest limit comes first, and "from 50" includes 50 itself.',
      wrong: [{ code: 'amounts = [10, 80, 9, 50, 49]\nlevels = []\nfor a in amounts:\n    if a > 50:\n        levels.append("high")\n    elif a > 10:\n        levels.append("medium")\n    else:\n        levels.append("low")', note: 'the borders are wrong' }] },
    { id: 't25-8', skill: 'pybasics', session: 23, title: 'Fix the reminder list',
      prompt: 'A user gets a reminder if they are **approved** and have either **0 deposits** or a **last deposit more than 60 days ago**. A rejected user is on the list too. Fix the condition. [[to_remind]] should be [2, 3].',
      starter: `users = [
    {"id": 1, "status": "rejected", "deposits": 1, "days_ago": 90},
    {"id": 2, "status": "approved", "deposits": 0, "days_ago": 0},
    {"id": 3, "status": "approved", "deposits": 4, "days_ago": 75},
    {"id": 4, "status": "approved", "deposits": 2, "days_ago": 5},
]
to_remind = []
for u in users:
    if u["status"] == "approved" and u["deposits"] == 0 or u["days_ago"] > 60:
        to_remind.append(u["id"])
print(to_remind)`,
      solution: `users = [
    {"id": 1, "status": "rejected", "deposits": 1, "days_ago": 90},
    {"id": 2, "status": "approved", "deposits": 0, "days_ago": 0},
    {"id": 3, "status": "approved", "deposits": 4, "days_ago": 75},
    {"id": 4, "status": "approved", "deposits": 2, "days_ago": 5},
]
to_remind = []
for u in users:
    if u["status"] == "approved" and (u["deposits"] == 0 or u["days_ago"] > 60):
        to_remind.append(u["id"])
print(to_remind)`,
      tests: 'check("to_remind", to_remind, [2, 3])', why: 'Without brackets, Python reads "(approved and no deposits) or long ago".',
      wrong: [{ code: 'users = [{"id": 1, "status": "rejected", "deposits": 1, "days_ago": 90}, {"id": 2, "status": "approved", "deposits": 0, "days_ago": 0}, {"id": 3, "status": "approved", "deposits": 4, "days_ago": 75}, {"id": 4, "status": "approved", "deposits": 2, "days_ago": 5}]\nto_remind = []\nfor u in users:\n    if u["status"] == "approved" and u["deposits"] == 0 and u["days_ago"] > 60:\n        to_remind.append(u["id"])', note: 'asks for everything at once' }] },
    { id: 't25-9', skill: 'pybasics', session: 24, title: 'Count by channel',
      prompt: 'Count how often each channel appears, in the dictionary [[counts]].',
      starter: 'channels = ["organic", "referral", "organic", "paid_social", "organic"]\n', solution: 'channels = ["organic", "referral", "organic", "paid_social", "organic"]\ncounts = {}\nfor c in channels:\n    counts[c] = counts.get(c, 0) + 1',
      tests: 'check("counts", counts, {"organic": 3, "referral": 1, "paid_social": 1})', why: 'The count so far, or 0, plus 1.',
      wrong: [{ code: 'channels = ["organic", "referral", "organic", "paid_social", "organic"]\ncounts = {}\nfor c in channels:\n    counts[c] = 1', note: 'always 1' }] },
    { id: 't25-10', skill: 'pybasics', session: 24, title: 'Fix the missing rate',
      prompt: 'This stops at "AUD". Fix it: currencies that are not in [[rates]] go into the list [[missing]], and the others into [[total]] (in rupiah) as before.',
      starter: 'rates = {"USD": 16000, "IDR": 1}\npayments = [("USD", 5), ("AUD", 20), ("IDR", 30000)]\ntotal = 0\nmissing = []\nfor currency, amount in payments:\n    total = total + amount * rates[currency]\nprint(total, missing)', solution: 'rates = {"USD": 16000, "IDR": 1}\npayments = [("USD", 5), ("AUD", 20), ("IDR", 30000)]\ntotal = 0\nmissing = []\nfor currency, amount in payments:\n    if currency in rates:\n        total = total + amount * rates[currency]\n    else:\n        missing.append(currency)\nprint(total, missing)',
      tests: 'check("total", total, 110000)\ncheck("missing", missing, ["AUD"])', why: 'Ask first with "in". Then nothing disappears without a trace.',
      wrong: [{ code: 'rates = {"USD": 16000, "IDR": 1}\npayments = [("USD", 5), ("AUD", 20), ("IDR", 30000)]\ntotal = 0\nmissing = []\nfor currency, amount in payments:\n    total = total + amount * rates.get(currency, 0)\nprint(total, missing)', note: 'the missing currency is not reported' }] },
    { id: 't25-11', skill: 'pybasics', session: 24, title: 'All together',
      prompt: 'Add up the [[amount]] of the **completed** deposits for each [[method]], in the dictionary [[totals]].',
      starter: `deposits = [
    {"method": "e_wallet", "amount": 200, "status": "completed"},
    {"method": "bank_transfer", "amount": 900, "status": "failed"},
    {"method": "e_wallet", "amount": 50, "status": "completed"},
    {"method": "bank_transfer", "amount": 400, "status": "completed"},
]
`,
      solution: `deposits = [
    {"method": "e_wallet", "amount": 200, "status": "completed"},
    {"method": "bank_transfer", "amount": 900, "status": "failed"},
    {"method": "e_wallet", "amount": 50, "status": "completed"},
    {"method": "bank_transfer", "amount": 400, "status": "completed"},
]
totals = {}
for d in deposits:
    if d["status"] == "completed":
        totals[d["method"]] = totals.get(d["method"], 0) + d["amount"]`,
      tests: 'check("totals", totals, {"e_wallet": 250, "bank_transfer": 400})', why: 'Filter first, then group and add up.',
      wrong: [{ code: 'deposits = [{"method": "e_wallet", "amount": 200, "status": "completed"}, {"method": "bank_transfer", "amount": 900, "status": "failed"}, {"method": "e_wallet", "amount": 50, "status": "completed"}, {"method": "bank_transfer", "amount": 400, "status": "completed"}]\ntotals = {}\nfor d in deposits:\n    totals[d["method"]] = totals.get(d["method"], 0) + d["amount"]', note: 'the failed deposit is counted too' }] },
  ],
  recall: [],
  facts: [],
  cheats: [],
});
