// Session 24. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Python code stands between ` marks. Keep the spaces at the start of each line: Python needs them.
lesson({
  id: 24, lang: 'python',
  title: 'Dictionaries',
  case: 'Why identity checks fail',
  goal: 'store values under a name, look them up, and count things by group.',

  story: {
    from: 'Dewi', role: 'Product',
    text: 'I have a list of the reasons why identity checks failed. I want to know how often each reason appears. And by the way, some new checks use reasons that are not on my old list.',
    thanks: 'That helps. When I ask you for something, I will say if I want to look something up or go through everything.',
  },

  learn: [
    { type: 'text', md: `In a list, you find a value by its **position**. In a **dictionary**, you find it by its **name**, called the **key**. Think of a price list: you look up the product, not "line 4".` },
    { type: 'example', title: 'Look up an exchange rate', lang: 'python',
      code: `rates = {"USD": 16250, "SGD": 12500, "EUR": 17800}

print(rates["USD"])
rates["JPY"] = 108
print(len(rates))

for currency, rate in rates.items():
    print(f"1 {currency} = Rp{rate:,}")`,
      steps: [
        ['{"USD": 16250, … }', 'Pairs of key and value, in curly brackets. A colon stands between key and value.'],
        ['rates["USD"]', 'Give me the value for this key.'],
        ['rates["JPY"] = 108', 'Add a new key. If the key already exists, this replaces its value.'],
        ['rates.items()', 'Go through all pairs. You get the key and the value together.'],
      ] },
    { type: 'text', md: `**A key that does not exist**

[[rates["AUD"]]] stops with a KeyError. You have three ways to deal with it:

- [[rates.get("AUD")]] gives None and does not stop.
- [[rates.get("AUD", 0)]] gives 0, a value that you choose.
- [[if "AUD" in rates:]] asks first.

Choose with care. If a rate is missing, 0 is a dangerous answer: the user would receive nothing.

Today's concept is **counting by group** with a dictionary. For each item, take the count so far (or 0), and add 1.` },
    { type: 'visual', spec: { kind: 'steps', title: 'Counting by group',
      code: `devices = ["ios", "android", "ios"]
counts = {}
for d in devices:
    counts[d] = counts.get(d, 0) + 1
print(counts)`,
      notes: { 4: 'get(d, 0) means: the count so far, or 0 if this is the first time.' } } },
    { type: 'text', md: `**A list of dictionaries is a table**

Each dictionary is one row, and the keys are the column names. Data from websites and APIs almost always looks like this:

CODE
deposits = [
    {"user": 7, "amount": 500000, "status": "completed"},
    {"user": 9, "amount": 200000, "status": "failed"},
]
for d in deposits:
    print(d["user"], d["amount"])` },
    { type: 'whatif', title: 'the currency is not in the list?', lang: 'python',
      ask: 'Try AUD with each way. Which one hides the problem? Which one tells you about it?',
      template: `rates = {"USD": 16250, "SGD": 12500}
currency = "{{c}}"

rate = {{w}}
print("Rate:", rate)`,
      controls: [
        { name: 'c', label: 'Currency', type: 'choice', value: 'USD', options: [{ label: 'USD', value: 'USD' }, { label: 'SGD', value: 'SGD' }, { label: 'AUD (not in the list)', value: 'AUD' }] },
        { name: 'w', label: 'How to look it up', type: 'choice', value: 'rates.get(currency)', options: [{ label: 'get', value: 'rates.get(currency)' }, { label: 'get, or 0', value: 'rates.get(currency, 0)' }] },
      ] },
    { type: 'work', md: `Dictionaries are good for small lookup tables: a code and its label, a currency and its rate, a campaign and its owner. One clear list at the top of the script replaces a long chain of if and elif.` },
  ],

  practice: [
    { id: 's24-e1', skill: 'pybasics', level: 'guided', title: 'Look up and change',
      prompt: `[[fees]] holds our fees in percent.

- Save the fee for "stock" as [[stock_fee]].
- Add a new key "bond" with the value 0.1.
- Change the fee for "etf" to 0.05.`,
      starter: `fees = {"stock": 0.15, "etf": 0.1}
stock_fee = fees[____]
fees[____] = ____
fees[____] = ____
print(fees)`,
      solution: `fees = {"stock": 0.15, "etf": 0.1}
stock_fee = fees["stock"]
fees["bond"] = 0.1
fees["etf"] = 0.05
print(fees)`,
      tests: `check("stock_fee", stock_fee, 0.15)
check("fees", fees, {"stock": 0.15, "etf": 0.05, "bond": 0.1})`,
      hints: ['The key goes in square brackets, and it is text, so it needs quotes.', 'Adding and changing look the same: fees["key"] = value.', 'CODE\nstock_fee = fees["stock"]\nfees["bond"] = …\nfees["…"] = 0.05'],
      why: 'If the key exists, its value is replaced. If not, it is added. So a typing mistake in the key creates a new entry without a warning.',
      wrong: [{ code: 'fees = {"stock": 0.15, "etf": 0.1}\nstock_fee = fees["stock"]\nfees["bond"] = 0.1\nfees["ETF"] = 0.05\nprint(fees)', note: 'ETF is a new key' }],
      similar: { prompt: 'Save the label for the code "bt" as [[label]]. Then add the code "va" with the label "Virtual account".', starter: 'methods = {"bt": "Bank transfer", "ew": "E-wallet"}\n', solution: 'methods = {"bt": "Bank transfer", "ew": "E-wallet"}\nlabel = methods["bt"]\nmethods["va"] = "Virtual account"', tests: `check("label", label, "Bank transfer")
check("methods", methods, {"bt": "Bank transfer", "ew": "E-wallet", "va": "Virtual account"})`, why: 'The key finds the value. It does not work the other way round.', wrong: [{ code: 'methods = {"bt": "Bank transfer", "ew": "E-wallet"}\nlabel = "bt"\nmethods["va"] = "Virtual account"', note: 'saves the code, not the label' }] } },

    { id: 's24-e2', skill: 'pybasics', level: 'guided', title: "Dewi's reasons",
      prompt: `Count how often each reason appears. Save the result in the dictionary [[counts]].`,
      starter: `reasons = ["blurry_photo", "expired_id", "blurry_photo", "name_mismatch", "blurry_photo"]
counts = {}
for reason in reasons:
    counts[____] = counts.get(____, ____) + 1
print(counts)`,
      solution: `reasons = ["blurry_photo", "expired_id", "blurry_photo", "name_mismatch", "blurry_photo"]
counts = {}
for reason in reasons:
    counts[reason] = counts.get(reason, 0) + 1
print(counts)`,
      tests: 'check("counts", counts, {"blurry_photo": 3, "expired_id": 1, "name_mismatch": 1})',
      hints: ['Which key do you want to change in each round of the loop?', 'The key is the reason itself. If it is not there yet, the count so far is 0.', 'CODE\n    counts[reason] = counts.get(reason, …) + 1'],
      why: 'This is GROUP BY reason with COUNT(*), written as steps. A reason that Dewi has never seen gets its own line, without any change to the code.',
      wrong: [{ code: 'reasons = ["blurry_photo", "expired_id", "blurry_photo", "name_mismatch", "blurry_photo"]\ncounts = {}\nfor reason in reasons:\n    counts[reason] = 1\nprint(counts)', note: 'always sets 1' }],
      similar: { prompt: 'Count how often each city appears, in the dictionary [[per_city]].', starter: 'cities = ["Medan", "Jakarta", "Jakarta", "Medan", "Jakarta"]\n', solution: 'cities = ["Medan", "Jakarta", "Jakarta", "Medan", "Jakarta"]\nper_city = {}\nfor city in cities:\n    per_city[city] = per_city.get(city, 0) + 1', tests: 'check("per_city", per_city, {"Medan": 2, "Jakarta": 3})', why: 'Start empty, then count each one.', wrong: [{ code: 'cities = ["Medan", "Jakarta", "Jakarta", "Medan", "Jakarta"]\nper_city = {"total": 0}\nfor city in cities:\n    per_city["total"] = per_city["total"] + 1', note: 'counts everything together' }] } },

    { id: 's24-e3', skill: 'pybasics', level: 'supported', title: 'A total for each method',
      prompt: `Each deposit is a dictionary. Add up the **amounts** for each method in the dictionary [[totals]].`,
      starter: `deposits = [
    {"method": "e_wallet", "amount": 200000},
    {"method": "bank_transfer", "amount": 1500000},
    {"method": "e_wallet", "amount": 350000},
]
totals = {}
`,
      solution: `deposits = [
    {"method": "e_wallet", "amount": 200000},
    {"method": "bank_transfer", "amount": 1500000},
    {"method": "e_wallet", "amount": 350000},
]
totals = {}
for d in deposits:
    method = d["method"]
    totals[method] = totals.get(method, 0) + d["amount"]`,
      tests: 'check("totals", totals, {"e_wallet": 550000, "bank_transfer": 1500000})',
      hints: ['It is the counting pattern, but you add something else than 1.', 'Take the method of the deposit as the key, and add the amount of the deposit.', 'CODE\nfor d in deposits:\n    method = d["method"]\n    totals[method] = totals.get(method, 0) + …'],
      why: 'GROUP BY with SUM. You now know what a database does behind the words.',
      wrong: [{ code: 'deposits = [{"method": "e_wallet", "amount": 200000}, {"method": "bank_transfer", "amount": 1500000}, {"method": "e_wallet", "amount": 350000}]\ntotals = {}\nfor d in deposits:\n    method = d["method"]\n    totals[method] = totals.get(method, 0) + 1', note: 'counts, does not add up' }, { code: 'deposits = [{"method": "e_wallet", "amount": 200000}, {"method": "bank_transfer", "amount": 1500000}, {"method": "e_wallet", "amount": 350000}]\ntotals = {}\nfor d in deposits:\n    totals[d["method"]] = d["amount"]', note: 'keeps only the last amount' }],
      similar: { prompt: 'Add up the [[quantity]] for each [[ticker]] in the dictionary [[shares]].', starter: 'trades = [\n    {"ticker": "KOPI", "quantity": 100},\n    {"ticker": "LAUT", "quantity": 40},\n    {"ticker": "KOPI", "quantity": 25},\n]\n', solution: 'trades = [\n    {"ticker": "KOPI", "quantity": 100},\n    {"ticker": "LAUT", "quantity": 40},\n    {"ticker": "KOPI", "quantity": 25},\n]\nshares = {}\nfor t in trades:\n    shares[t["ticker"]] = shares.get(t["ticker"], 0) + t["quantity"]', tests: 'check("shares", shares, {"KOPI": 125, "LAUT": 40})', why: 'The same pattern again. It is worth learning by heart.', wrong: [{ code: 'trades = [{"ticker": "KOPI", "quantity": 100}, {"ticker": "LAUT", "quantity": 40}, {"ticker": "KOPI", "quantity": 25}]\nshares = {}\nfor t in trades:\n    shares[t["ticker"]] = t["quantity"]', note: 'keeps only the last quantity' }] } },

    { id: 's24-e4', skill: 'pybasics', level: 'fix', title: 'The missing key',
      says: { from: 'Dewi', text: 'A reason I have never seen, and your script did not hide it. Good, I will find out what it means.' },
      prompt: `This makes a readable list of the reasons. It stops, because the last code has no label.

Fix it so that [[readable]] contains the label if there is one, and otherwise the text [[unknown: too_dark]] with the code itself in it.`,
      starter: `labels = {"blurry_photo": "Photo not sharp", "expired_id": "ID card expired"}
codes = ["blurry_photo", "expired_id", "too_dark"]
readable = []
for code in codes:
    readable.append(labels[code])
print(readable)`,
      solution: `labels = {"blurry_photo": "Photo not sharp", "expired_id": "ID card expired"}
codes = ["blurry_photo", "expired_id", "too_dark"]
readable = []
for code in codes:
    readable.append(labels.get(code, f"unknown: {code}"))
print(readable)`,
      tests: `check("readable", readable, ["Photo not sharp", "ID card expired", "unknown: too_dark"])
_e = {}
exec(_code.replace('"too_dark"', '"glare"'), _e)
check("With another new code", _e["readable"][-1], "unknown: glare")`,
      hints: ['Which way to look something up does not stop when the key is missing?', 'Use .get with a second value. That second value can be an f-string with the code in it.', 'CODE\n    readable.append(labels.get(code, f"unknown: {…}"))'],
      why: 'The unknown code stays visible, so Dewi can add a label for it. If you had written only "unknown", nobody would know what to look for.',
      wrong: [{ code: 'labels = {"blurry_photo": "Photo not sharp", "expired_id": "ID card expired"}\ncodes = ["blurry_photo", "expired_id", "too_dark"]\nreadable = []\nfor code in codes:\n    readable.append(labels.get(code))\nprint(readable)', note: 'gives None' }, { code: 'labels = {"blurry_photo": "Photo not sharp", "expired_id": "ID card expired", "too_dark": "unknown: too_dark"}\ncodes = ["blurry_photo", "expired_id", "too_dark"]\nreadable = []\nfor code in codes:\n    readable.append(labels[code])\nprint(readable)', note: 'works only for this one code' }],
      similar: { prompt: 'This should convert each amount to rupiah. It stops at AUD. Fix it: skip a currency that is not in [[rates]], and add it to the list [[skipped]].', starter: 'rates = {"USD": 16000, "SGD": 12000}\npayments = [("USD", 10), ("AUD", 50), ("SGD", 5)]\nrupiah = []\nskipped = []\nfor currency, amount in payments:\n    rupiah.append(amount * rates[currency])\nprint(rupiah, skipped)', solution: 'rates = {"USD": 16000, "SGD": 12000}\npayments = [("USD", 10), ("AUD", 50), ("SGD", 5)]\nrupiah = []\nskipped = []\nfor currency, amount in payments:\n    if currency in rates:\n        rupiah.append(amount * rates[currency])\n    else:\n        skipped.append(currency)\nprint(rupiah, skipped)', tests: `check("rupiah", rupiah, [160000, 60000])
check("skipped", skipped, ["AUD"])`, why: 'Skipping is fine if you say what you skipped.', wrong: [{ code: 'rates = {"USD": 16000, "SGD": 12000}\npayments = [("USD", 10), ("AUD", 50), ("SGD", 5)]\nrupiah = []\nskipped = []\nfor currency, amount in payments:\n    rupiah.append(amount * rates.get(currency, 0))\nprint(rupiah, skipped)', note: '50 dollars become 0 rupiah' }] } },

    { id: 's24-e5', skill: 'pybasics', level: 'supported', title: 'The most common reason',
      prompt: `Go through [[counts]] with a loop, and find the reason with the highest count. Save its name as [[top_reason]] and its count as [[top_count]].`,
      starter: `counts = {"expired_id": 12, "blurry_photo": 31, "name_mismatch": 19}
top_reason = None
top_count = 0
`,
      solution: `counts = {"expired_id": 12, "blurry_photo": 31, "name_mismatch": 19}
top_reason = None
top_count = 0
for reason, n in counts.items():
    if n > top_count:
        top_reason = reason
        top_count = n`,
      tests: `check("top_reason", top_reason, "blurry_photo")
check("top_count", top_count, 31)`,
      hints: ['Remember the best one so far. When do you replace it?', 'Loop over the pairs with .items(). If this count is higher than the highest so far, save both the name and the count.', 'CODE\nfor reason, n in counts.items():\n    if n > top_count:\n        top_reason = …\n        top_count = …'],
      why: 'There is also a short way: [[max(counts, key=counts.get)]] gives the key with the largest value.',
      wrong: [{ code: 'counts = {"expired_id": 12, "blurry_photo": 31, "name_mismatch": 19}\ntop_reason = None\ntop_count = 0\nfor reason, n in counts.items():\n    top_reason = reason\n    top_count = n', note: 'ends with the last one' }],
      similar: { prompt: 'Find the channel with the **lowest** rate. Save its name as [[worst]].', starter: 'rates = {"referral": 56.3, "influencer": 23.4, "organic": 40.4}\n', solution: 'rates = {"referral": 56.3, "influencer": 23.4, "organic": 40.4}\nworst = None\nlowest = 100\nfor channel, rate in rates.items():\n    if rate < lowest:\n        worst = channel\n        lowest = rate', tests: 'check("worst", worst, "influencer")', why: 'For the lowest, start with a number that is higher than every value.', wrong: [{ code: 'rates = {"referral": 56.3, "influencer": 23.4, "organic": 40.4}\nworst = None\nlowest = 0\nfor channel, rate in rates.items():\n    if rate < lowest:\n        worst = channel\n        lowest = rate', note: 'nothing is lower than 0' }] } },
  ],

  apply: {
    exercise: { id: 's24-a1', skill: 'pybasics', level: 'independent', title: 'A small report for Dewi',
      says: { from: 'Dewi', text: 'Short and clear. I can see at once which reason we should fix first.' },
      prompt: `Each check is a dictionary. For the **rejected** checks only, count the reasons in the dictionary [[counts]]. If the reason is None, count it under the key "no reason given".

Then print one line for each reason, such as [[blurry_photo: 2]].`,
      starter: `checks = [
    {"status": "rejected", "reason": "blurry_photo"},
    {"status": "approved", "reason": None},
    {"status": "rejected", "reason": "expired_id"},
    {"status": "rejected", "reason": None},
    {"status": "rejected", "reason": "blurry_photo"},
]
`,
      solution: `checks = [
    {"status": "rejected", "reason": "blurry_photo"},
    {"status": "approved", "reason": None},
    {"status": "rejected", "reason": "expired_id"},
    {"status": "rejected", "reason": None},
    {"status": "rejected", "reason": "blurry_photo"},
]
counts = {}
for check_row in checks:
    if check_row["status"] == "rejected":
        reason = check_row["reason"]
        if reason is None:
            reason = "no reason given"
        counts[reason] = counts.get(reason, 0) + 1
for reason, n in counts.items():
    print(f"{reason}: {n}")`,
      tests: `check("counts", counts, {"blurry_photo": 2, "expired_id": 1, "no reason given": 1})
check("The lines", sorted(_lines), ["blurry_photo: 2", "expired_id: 1", "no reason given: 1"])`,
      hints: ['Three questions for each check: is it rejected? Does it have a reason? How many so far?', 'Loop, then an if for the status. Take the reason, and replace None. Then use the counting pattern. A second loop prints.', 'CODE\ncounts = {}\nfor c in checks:\n    if c["status"] == "…":\n        reason = c["reason"]\n        if reason is None:\n            reason = "…"\n        counts[reason] = …\nfor reason, n in counts.items():\n    print(…)'],
      why: 'A loop, a condition and a dictionary: with these three, you can already answer many real questions. From session 28, pandas does the same in one line.',
      wrong: [{ code: 'checks = [{"status": "rejected", "reason": "blurry_photo"}, {"status": "approved", "reason": None}, {"status": "rejected", "reason": "expired_id"}, {"status": "rejected", "reason": None}, {"status": "rejected", "reason": "blurry_photo"}]\ncounts = {}\nfor c in checks:\n    reason = c["reason"]\n    if reason is None:\n        reason = "no reason given"\n    counts[reason] = counts.get(reason, 0) + 1\nfor reason, n in counts.items():\n    print(f"{reason}: {n}")', note: 'approved checks are counted too' }],
      similar: { prompt: 'For the **buy** trades only, add up the [[value]] for each [[market]] in the dictionary [[totals]]. Then print lines such as [[ID: 700]].', starter: 'trades = [\n    {"side": "buy", "market": "ID", "value": 500},\n    {"side": "sell", "market": "ID", "value": 900},\n    {"side": "buy", "market": "US", "value": 300},\n    {"side": "buy", "market": "ID", "value": 200},\n]\n', solution: 'trades = [\n    {"side": "buy", "market": "ID", "value": 500},\n    {"side": "sell", "market": "ID", "value": 900},\n    {"side": "buy", "market": "US", "value": 300},\n    {"side": "buy", "market": "ID", "value": 200},\n]\ntotals = {}\nfor t in trades:\n    if t["side"] == "buy":\n        totals[t["market"]] = totals.get(t["market"], 0) + t["value"]\nfor market, total in totals.items():\n    print(f"{market}: {total}")', tests: `check("totals", totals, {"ID": 700, "US": 300})
check("The lines", sorted(_lines), ["ID: 700", "US: 300"])`, why: 'Filter, group, add up.', wrong: [{ code: 'trades = [{"side": "buy", "market": "ID", "value": 500}, {"side": "sell", "market": "ID", "value": 900}, {"side": "buy", "market": "US", "value": 300}, {"side": "buy", "market": "ID", "value": 200}]\ntotals = {}\nfor t in trades:\n    totals[t["market"]] = totals.get(t["market"], 0) + t["value"]\nfor market, total in totals.items():\n    print(f"{market}: {total}")', note: 'sells are counted too' }] } },
    explain: {
      prompt: `When do you use a list, and when a dictionary? Give one example of each from your work, in 2 or 3 sentences. (No real names or numbers.)`,
      model: `I use a list when I have many values of the same kind and go through all of them, such as the deposits of one day. I use a dictionary when I want to look something up by name, such as the fee for each product, or when I count something for each group. A list answers "what is at position 3", and a dictionary answers "what belongs to this name".` },
  },

  recall: [
    { id: 's24-r1', skill: 'pybasics', q: 'How do you find a value in a dictionary?', options: ['By its position', 'By its key', 'By its size'], answer: 1, why: 'The key is the name in front of the colon.' },
    { id: 's24-r2', skill: 'pybasics', q: 'What does [[d.get("x", 0)]] give if "x" is not in d?', options: ['An error', '0', 'None'], answer: 1, why: 'The second value is used when the key is missing.' },
    { id: 's24-r3', skill: 'pybasics', q: 'KeyError: \'Jakarta \' What should you look at?', options: ['The space at the end of the key', 'The internet connection', 'The number of rows'], answer: 0, why: '"Jakarta" and "Jakarta " are two different keys.' },
    { id: 's24-r4', skill: 'pybasics', q: 'An exchange rate is missing. Is [[.get(currency, 0)]] a good idea?', options: ['Yes, the code does not stop', 'No, the amount becomes 0 without a warning'], answer: 1, why: 'An error that you see is better than a wrong number that you do not see.' },
    { id: 's24-r5', skill: 'pybasics', q: 'What is a list of dictionaries most like?', options: ['A chart', 'A table: each dictionary is one row', 'A function'], answer: 1, why: 'The keys are the column names.' },
    { id: 's24-r6', skill: 'pybasics', q: 'Which SQL does the pattern [[counts[x] = counts.get(x, 0) + 1]] match?', options: ['WHERE', 'GROUP BY with COUNT(*)', 'ORDER BY'], answer: 1, why: 'One count for each different value.' },
  ],

  facts: [],

  cheats: [
    { title: 'Dictionary basics', code: 'rates = {"USD": 16250, "SGD": 12500}\nrates["USD"]           # look up\nrates["JPY"] = 108     # add or replace\nrates.get("AUD", 0)    # 0 if missing\n"AUD" in rates         # True or False', note: 'A missing key with [ ] stops with a KeyError.' },
    { title: 'Count by group', code: 'counts = {}\nfor x in items:\n    counts[x] = counts.get(x, 0) + 1', note: 'Add an amount instead of 1 to get a sum by group.' },
    { title: 'Go through a dictionary', code: 'for key, value in rates.items():\n    print(key, value)', note: '' },
  ],
});
