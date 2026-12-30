// Session 26. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Python code stands between ` marks. Keep the spaces at the start of each line: Python needs them.
lesson({
  id: 26, lang: 'python',
  title: 'Functions',
  case: 'One rule, five scripts',
  goal: 'give a calculation a name, use it many times, and test it.',

  story: {
    from: 'Sari', role: 'Finance',
    text: 'I found the fee rule in five different scripts, and one of them is wrong. Can we write it once, check it properly, and let everybody use the same one?',
    thanks: 'I calculated three trades by hand, and your function gave the same fees. You may delete the other five.',
  },

  learn: [
    { type: 'text', md: `A **function** is a named piece of code. You have used some already: [[print]], [[len]], [[sum]]. Today you write your own.

Something goes in (the **inputs**), the function works, and something comes out (the **return value**).` },
    { type: 'example', title: 'One rule, one place', lang: 'python',
      code: `def trade_fee(value, rate=0.0015):
    """Fee in rupiah, at least Rp1,000."""
    fee = value * rate
    if fee < 1000:
        fee = 1000
    return fee

print(trade_fee(5000000))
print(trade_fee(200000))
print(trade_fee(5000000, rate=0.001))`,
      steps: [
        ['def trade_fee(…):', 'Define a function. Nothing runs yet. You only give Python the recipe.'],
        ['value, rate=0.0015', 'The inputs. rate has a **default**: it is used if you do not give another one.'],
        ['"""…"""', 'A short description for people. It is called a docstring.'],
        ['return fee', 'Hand the result back to the line that called the function. The function ends here.'],
        ['trade_fee(200000)', 'Call the function. 0.15% would be Rp300, so the minimum of Rp1,000 is used.'],
      ] },
    { type: 'visual', spec: { kind: 'steps', title: 'Into the function and back',
      code: `def fee(value):
    result = value * 0.002
    return result

a = fee(500000)
b = fee(2000000)
print(a + b)`,
      notes: { 1: 'Python remembers the recipe, but does not run it.', 2: 'result exists only inside the function.' } } },
    { type: 'text', md: `**print is not return**

Today's concept: [[print]] shows a value to **you**. [[return]] gives the value to **the rest of the code**.

CODE
def fee_a(value):
    print(value * 0.002)

def fee_b(value):
    return value * 0.002

x = fee_a(500000)   # shows 1000.0, but x is None
y = fee_b(500000)   # shows nothing, and y is 1000.0
ENDCODE

A function without return gives back None, which means "nothing". The mistake appears later, when you calculate with it.` },
    { type: 'whatif', title: 'you change the inputs?', lang: 'python',
      ask: 'From which trade value does the minimum fee no longer matter? Then change the minimum.',
      template: `def trade_fee(value, minimum={{m}}):
    fee = value * 0.0015
    return max(fee, minimum)

fee = trade_fee({{v}})
print(f"Fee: Rp{fee:,.0f}")`,
      controls: [
        { name: 'v', label: 'Trade value', type: 'range', min: 100000, max: 3000000, step: 100000, value: 500000, unit: 'idr' },
        { name: 'm', label: 'Minimum fee', type: 'choice', value: '1000', options: [{ label: 'Rp500', value: '500' }, { label: 'Rp1,000', value: '1000' }, { label: 'Rp2,500', value: '2500' }] },
      ] },
    { type: 'text', md: `**Test your function**

Try values where you know the answer. [[assert]] stops the script if something is not true:

CODE
assert trade_fee(5000000) == 7500
assert trade_fee(200000) == 1000    # the minimum
ENDCODE

If nothing happens, all checks passed. Good test values are a normal one, one exactly on the border, and 0.` },
    { type: 'work', md: `When a rule exists in one place, a change is one edit. When it exists in five scripts, somebody will forget one. The same holds for metric definitions: one tested function for "active user" ends many discussions.` },
  ],

  practice: [
    { id: 's26-e1', skill: 'pyfunctions', level: 'guided', title: 'Your first function',
      prompt: `Write a function [[to_rupiah]] that takes [[dollars]] and [[rate]], and returns the amount in rupiah. Then use it for 20 dollars at 16250, and save the result as [[amount]].`,
      starter: `def to_rupiah(dollars, rate):
    return ____

amount = ____
print(amount)`,
      solution: `def to_rupiah(dollars, rate):
    return dollars * rate

amount = to_rupiah(20, 16250)
print(amount)`,
      tests: `check("to_rupiah(20, 16250)", to_rupiah(20, 16250), 325000)
check("to_rupiah(3, 10000)", to_rupiah(3, 10000), 30000)
check("amount", amount, 325000)`,
      hints: ['What must the function give back? Use the names from the first line, not the numbers.', 'Return dollars times rate. Then call the function with the two numbers, in the same order.', 'CODE\ndef to_rupiah(dollars, rate):\n    return dollars * …\n\namount = to_rupiah(20, …)'],
      why: 'Inside the function, dollars and rate are only names. Each call fills them with new values.',
      wrong: [{ code: 'def to_rupiah(dollars, rate):\n    return 20 * 16250\n\namount = to_rupiah(20, 16250)', note: 'always gives the same answer' }],
      similar: { prompt: 'Write a function [[average]] that takes a [[total]] and a [[count]], and returns the average. Save the average of 900000 over 4 as [[result]].', starter: '', solution: 'def average(total, count):\n    return total / count\n\nresult = average(900000, 4)', tests: 'check("average(900000, 4)", average(900000, 4), 225000)\ncheck("average(10, 5)", average(10, 5), 2)\ncheck("result", result, 225000)', why: 'The order of the inputs matters: average(4, 900000) would be something else.', wrong: [{ code: 'def average(total, count):\n    return count / total\n\nresult = average(900000, 4)', note: 'the wrong way round' }] } },

    { id: 's26-e2', skill: 'pyfunctions', level: 'supported', title: 'A safe percentage',
      prompt: `Write [[percent(part, whole)]]. It returns the percentage, for example 25.0 for 1 of 4. If [[whole]] is 0, it returns None, because there is no answer.`,
      starter: `def percent(part, whole):
    `,
      solution: `def percent(part, whole):
    if whole == 0:
        return None
    return 100 * part / whole`,
      tests: `check("percent(1, 4)", percent(1, 4), 25)
check("percent(891, 2232)", round(percent(891, 2232), 2), 39.92)
check("percent(0, 5)", percent(0, 5), 0)
check("percent(3, 0)", percent(3, 0), None)`,
      hints: ['Two cases: whole is 0, or it is not. Deal with the special case first.', 'After "if whole == 0:", return None. A return ends the function, so the next line only runs in the normal case.', 'CODE\ndef percent(part, whole):\n    if whole == …:\n        return None\n    return 100 * …'],
      why: 'It does the same as NULLIF(whole, 0) in SQL. With None, the reader sees "no answer" and not a wrong 0%.',
      wrong: [{ code: 'def percent(part, whole):\n    if whole == 0:\n        return 0\n    return 100 * part / whole', note: '0% is not the same as "no answer"' }, { code: 'def percent(part, whole):\n    return 100 * part / whole', note: 'stops at 0' }],
      similar: { prompt: 'Write [[growth(old, new)]]. It returns the change in percent of the old value: growth(200, 250) is 25.0. If [[old]] is 0, return None.', starter: '', solution: 'def growth(old, new):\n    if old == 0:\n        return None\n    return 100 * (new - old) / old', tests: 'check("growth(200, 250)", growth(200, 250), 25)\ncheck("growth(100, 80)", growth(100, 80), -20)\ncheck("growth(0, 10)", growth(0, 10), None)', why: 'The brackets matter: first the difference, then the division.', wrong: [{ code: 'def growth(old, new):\n    if old == 0:\n        return None\n    return 100 * (new - old) / new', note: 'divided by the new value' }] } },

    { id: 's26-e3', skill: 'pyfunctions', level: 'fix', title: 'It prints, but the total fails',
      says: { from: 'Tito', text: 'Printing is showing, returning is giving. When that is clear, functions are easy.' },
      prompt: `This script shows the right fee and then stops. Run it, read the error, and fix the **function**. [[total]] should be 9750.`,
      starter: `def fee(value):
    print(value * 0.0015)

total = fee(5000000) + fee(1500000)
print(total)`,
      solution: `def fee(value):
    return value * 0.0015

total = fee(5000000) + fee(1500000)
print(total)`,
      tests: `check("fee(5000000)", fee(5000000), 7500)
check("total", total, 9750)`,
      hints: ['The numbers appear on the screen. But what does the line "total = …" receive?', 'A function without return hands back None. None + None does not work.', 'CODE\ndef fee(value):\n    … value * 0.0015'],
      why: 'print is for people, return is for code. A good function returns its result and lets the caller decide what to print.',
      wrong: [{ code: 'def fee(value):\n    print(value * 0.0015)\n    return value\n\ntotal = fee(5000000) + fee(1500000)\nprint(total)', note: 'returns the wrong thing' }],
      similar: { prompt: 'This should save "Jakarta: 12" as [[line]], but [[line]] is None. Fix the function.', starter: 'def make_line(city, n):\n    text = f"{city}: {n}"\n\nline = make_line("Jakarta", 12)\nprint(line)', solution: 'def make_line(city, n):\n    text = f"{city}: {n}"\n    return text\n\nline = make_line("Jakarta", 12)\nprint(line)', tests: 'check("line", line, "Jakarta: 12")\ncheck("another city", make_line("Medan", 3), "Medan: 3")', why: 'The variable text exists only inside the function. Without return, it is lost.', wrong: [{ code: 'def make_line(city, n):\n    return "Jakarta: 12"\n\nline = make_line("Jakarta", 12)', note: 'always the same line' }] } },

    { id: 's26-e4', skill: 'pyfunctions', level: 'supported', title: 'A default value',
      prompt: `Bayu wants [[risk_level(amount, high=50000000)]]: "high" if the amount is at least [[high]], otherwise "normal".

If somebody gives another limit, the function uses it.`,
      starter: `def risk_level(amount, ____):
    `,
      solution: `def risk_level(amount, high=50000000):
    if amount >= high:
        return "high"
    return "normal"`,
      tests: `check("risk_level(60000000)", risk_level(60000000), "high")
check("risk_level(50000000)", risk_level(50000000), "high")
check("risk_level(20000000)", risk_level(20000000), "normal")
check("risk_level(20000000, high=10000000)", risk_level(20000000, high=10000000), "high")`,
      hints: ['How did the example give rate a default value?', 'Write high=50000000 in the brackets of def. In the function, compare with high, not with the number.', 'CODE\ndef risk_level(amount, high=…):\n    if amount >= …:\n        return "high"\n    return …'],
      why: 'The normal case is short to write, and the exception is still possible.',
      wrong: [{ code: 'def risk_level(amount, high=50000000):\n    if amount >= 50000000:\n        return "high"\n    return "normal"', note: 'does not use the other limit' }],
      similar: { prompt: 'Write [[label(n, unit="users")]] that returns text such as "12 users". With another unit, [[label(3, unit="trades")]] returns "3 trades".', starter: '', solution: 'def label(n, unit="users"):\n    return f"{n} {unit}"', tests: 'check("label(12)", label(12), "12 users")\ncheck("label(3, unit=\\"trades\\")", label(3, unit="trades"), "3 trades")', why: 'You can write the name of the input in the call. It makes the line easier to read.', wrong: [{ code: 'def label(n, unit="users"):\n    return f"{n} users"', note: 'ignores the unit' }] } },

    { id: 's26-e5', skill: 'pyfunctions', level: 'independent', title: 'A function for a whole list',
      prompt: `Write [[completed_total(deposits)]]. It takes a list of dictionaries with [[amount]] and [[status]], and returns the sum of the completed amounts. For an empty list, it returns 0.`,
      starter: `sample = [
    {"amount": 500000, "status": "completed"},
    {"amount": 900000, "status": "failed"},
    {"amount": 100000, "status": "completed"},
]

`,
      solution: `sample = [
    {"amount": 500000, "status": "completed"},
    {"amount": 900000, "status": "failed"},
    {"amount": 100000, "status": "completed"},
]

def completed_total(deposits):
    total = 0
    for d in deposits:
        if d["status"] == "completed":
            total = total + d["amount"]
    return total

print(completed_total(sample))`,
      tests: `check("the sample", completed_total(sample), 600000)
check("an empty list", completed_total([]), 0)
check("another list", completed_total([{"amount": 5, "status": "pending"}, {"amount": 7, "status": "completed"}]), 7)`,
      hints: ['You know all the parts: a total, a loop and an if. Now they go inside a function.', 'Start with total = 0 inside the function. After the loop, return the total. Look carefully at the spaces before return.', 'CODE\ndef completed_total(deposits):\n    total = 0\n    for d in deposits:\n        if d["status"] == "completed":\n            …\n    return …'],
      why: 'Use the name deposits inside the function, not sample. Then it works for every list.',
      wrong: [{ code: 'sample = [{"amount": 500000, "status": "completed"}, {"amount": 900000, "status": "failed"}, {"amount": 100000, "status": "completed"}]\ndef completed_total(deposits):\n    total = 0\n    for d in deposits:\n        if d["status"] == "completed":\n            total = total + d["amount"]\n        return total', note: 'return inside the loop ends it after the first row' }, { code: 'sample = [{"amount": 500000, "status": "completed"}, {"amount": 900000, "status": "failed"}, {"amount": 100000, "status": "completed"}]\ndef completed_total(deposits):\n    total = 0\n    for d in sample:\n        if d["status"] == "completed":\n            total = total + d["amount"]\n    return total', note: 'always uses the sample' }],
      similar: { prompt: 'Write [[count_by(rows, key)]]. It returns a dictionary with the number of rows for each value of [[key]]: [[count_by([{"city": "Medan"}, {"city": "Medan"}], "city")]] returns [[{"Medan": 2}]].', starter: '', solution: 'def count_by(rows, key):\n    counts = {}\n    for row in rows:\n        value = row[key]\n        counts[value] = counts.get(value, 0) + 1\n    return counts', tests: 'check("by city", count_by([{"city": "Medan"}, {"city": "Medan"}, {"city": "Bogor"}], "city"), {"Medan": 2, "Bogor": 1})\ncheck("by device", count_by([{"device": "ios"}], "device"), {"ios": 1})', why: 'The name of the column is an input too. One function now counts by anything.', wrong: [{ code: 'def count_by(rows, key):\n    counts = {}\n    for row in rows:\n        value = row["city"]\n        counts[value] = counts.get(value, 0) + 1\n    return counts', note: 'works only for city', }] } },
  ],

  apply: {
    exercise: { id: 's26-a1', skill: 'pyfunctions', level: 'independent', title: "Sari's fee rule, once and for all",
      says: { from: 'Sari', text: 'One rule, in one place. If the fee changes, I know who to ask.' },
      prompt: `The official rule for the trade fee:

- Buying costs 0.15% of the value, selling costs 0.25%.
- The fee is at least Rp1,000 and at most Rp500,000.

Write [[trade_fee(value, side)]] with side "buy" or "sell". Then add at least **two assert lines** that check your function.`,
      starter: `def trade_fee(value, side):
    `,
      solution: `def trade_fee(value, side):
    """Trade fee in rupiah: 0.15% to buy, 0.25% to sell, between 1,000 and 500,000."""
    if side == "buy":
        fee = value * 0.0015
    else:
        fee = value * 0.0025
    if fee < 1000:
        fee = 1000
    if fee > 500000:
        fee = 500000
    return fee

assert trade_fee(10000000, "buy") == 15000
assert trade_fee(100000, "buy") == 1000
assert trade_fee(900000000, "sell") == 500000`,
      tests: `check("buy 10 million", trade_fee(10000000, "buy"), 15000)
check("sell 10 million", trade_fee(10000000, "sell"), 25000)
check("buy 100,000: the minimum", trade_fee(100000, "buy"), 1000)
check("sell 900 million: the maximum", trade_fee(900000000, "sell"), 500000)
check("At least two assert lines", sum(l.strip().startswith("assert ") for l in _code.split("\\n")) >= 2, True)`,
      hints: ['Three steps: find the fee for the side, apply the minimum, apply the maximum.', 'Use an if for the side, then two separate ifs for the limits. Return at the very end.', 'CODE\ndef trade_fee(value, side):\n    if side == "buy":\n        fee = …\n    else:\n        fee = …\n    if fee < 1000:\n        fee = …\n    if fee > …:\n        …\n    return fee\n\nassert trade_fee(…, "buy") == …'],
      why: 'With min and max, the limits fit in one line: [[max(1000, min(fee, 500000))]]. The asserts stay in the script and check the rule every time it runs.',
      wrong: [{ code: 'def trade_fee(value, side):\n    fee = value * 0.0015\n    if fee < 1000:\n        fee = 1000\n    if fee > 500000:\n        fee = 500000\n    return fee\nassert True\nassert True', note: 'the same rate for both sides' }, { code: 'def trade_fee(value, side):\n    if side == "buy":\n        fee = value * 0.0015\n    else:\n        fee = value * 0.0025\n    return fee\nassert True\nassert True', note: 'no limits' }],
      similar: { prompt: 'Write [[reminder_due(status, deposits, days)]]. It returns True if the status is "approved", deposits is 0, and days (since sign-up) is from 3 to 30, both included. Otherwise it returns False. Add two asserts.', starter: '', solution: 'def reminder_due(status, deposits, days):\n    return status == "approved" and deposits == 0 and 3 <= days <= 30\n\nassert reminder_due("approved", 0, 3) == True\nassert reminder_due("approved", 0, 31) == False', tests: 'check("day 3", reminder_due("approved", 0, 3), True)\ncheck("day 30", reminder_due("approved", 0, 30), True)\ncheck("day 31", reminder_due("approved", 0, 31), False)\ncheck("has a deposit", reminder_due("approved", 1, 5), False)\ncheck("rejected", reminder_due("rejected", 0, 5), False)\ncheck("At least two assert lines", sum(l.strip().startswith("assert ") for l in _code.split("\\n")) >= 2, True)', why: 'Python understands 3 <= days <= 30, as you would write it on paper.', wrong: [{ code: 'def reminder_due(status, deposits, days):\n    return status == "approved" and deposits == 0 and 3 < days < 30\nassert True\nassert True', note: 'leaves out the borders' }] } },
    explain: {
      prompt: `Explain to Sari, in 2 or 3 sentences, why the fee rule should be a function, and how she can trust it.`,
      model: `The rule is written once, so every script gives the same fee, and a change is one edit in one place. The function comes with small checks for a normal trade, the minimum and the maximum, and the script stops if one of them is wrong. You can give me three trades that you calculated by hand, and I will add them as checks.` },
  },

  recall: [
    { id: 's26-r1', skill: 'pyfunctions', q: 'What does a function give back if it has no return?', options: ['0', 'None', 'The last printed value'], answer: 1, why: 'None means "nothing".' },
    { id: 's26-r2', skill: 'pyfunctions', q: 'What is the difference between print and return?', options: ['None', 'print shows it to people, return gives it to the code', 'return shows it to people'], answer: 1, why: 'To calculate further, you need return.' },
    { id: 's26-r3', skill: 'pyfunctions', q: 'When does the code inside def run?', options: ['When Python reads the def line', 'When you call the function'], answer: 1, why: 'def only saves the recipe.' },
    { id: 's26-r4', skill: 'pyfunctions', q: 'In [[def fee(value, rate=0.0015)]], what is 0.0015?', options: ['The highest rate', 'The default, used if you give no other rate', 'A mistake'], answer: 1, why: 'fee(100) uses 0.0015. fee(100, 0.002) uses 0.002.' },
    { id: 's26-r5', skill: 'pyfunctions', q: 'What does assert do if the condition is false?', options: ['It prints False', 'It stops the script', 'Nothing'], answer: 1, why: 'If the condition is true, you see nothing.' },
    { id: 's26-r6', skill: 'pyfunctions', q: 'A return stands inside a loop. What happens?', options: ['The function ends in the first round that reaches it', 'All results are collected'], answer: 0, why: 'To collect results, append to a list, and return after the loop.' },
  ],

  facts: [],

  cheats: [
    { title: 'A function', code: 'def percent(part, whole):\n    """Percentage, or None if whole is 0."""\n    if whole == 0:\n        return None\n    return 100 * part / whole\n\npercent(1, 4)   # 25.0', note: 'return gives the result back. Without it, you get None.' },
    { title: 'Check your function', code: 'assert percent(1, 4) == 25\nassert percent(3, 0) is None', note: 'Nothing happens if all is well. Test a normal value, the borders, and 0.' },
  ],
});
