// Session 22. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Python code stands between ` marks. Keep the spaces at the start of each line: Python needs them.
lesson({
  id: 22, lang: 'python',
  title: 'Lists and loops',
  case: 'Forty rows by hand',
  goal: 'keep many values in one list, and do something with each of them.',

  story: {
    from: 'Sari', role: 'Finance',
    text: 'Your Monday message is great. Now I have a list of deposits from the bank, and I need the fee for each one, plus the total. Last month I did this by hand for 40 rows, and I made two mistakes.',
    thanks: '"Fill it down the whole column." That I understand. Please keep the list, I will send you the next one on Friday.',
  },

  learn: [
    { type: 'text', md: `One variable holds one value. For many values, use a **list**: values in square brackets, with commas between them.

Today's concept is the **for loop**: "for each item in this list, do these steps".` },
    { type: 'example', title: 'A fee for every deposit', lang: 'python',
      code: `deposits = [500000, 750000, 200000]
total_fee = 0

for amount in deposits:
    fee = amount * 0.0015
    total_fee = total_fee + fee
    print(f"Rp{amount:,} has a fee of Rp{fee:,.0f}")

print(f"All fees together: Rp{total_fee:,.0f}")`,
      steps: [
        ['deposits = [ … ]', 'A list with three numbers.'],
        ['total_fee = 0', 'An empty box for the total. We fill it in the loop.'],
        ['for amount in deposits:', 'Take each number in turn and call it amount. Do not forget the colon.'],
        ['4 spaces', 'The indented lines belong to the loop. They run once for each item.'],
        ['last line', 'No spaces at the start, so it runs once, after the loop.'],
      ] },
    { type: 'visual', spec: { kind: 'steps', title: 'Watch the total grow',
      code: `deposits = [500, 750, 200]
total = 0
for amount in deposits:
    total = total + amount
print(total)`,
      notes: { 4: 'The right side uses the old total. The result becomes the new total.' } } },
    { type: 'text', md: `**Positions start at 0**

CODE
deposits = [500, 750, 200]
deposits[0]      # 500, the first item
deposits[2]      # 200, the third item
deposits[-1]     # 200, the last item
deposits[0:2]    # [500, 750], positions 0 and 1
ENDCODE

A list with 3 items has positions 0, 1 and 2. Position 3 does not exist, and Python stops with an IndexError.

In [[deposits[0:2]]], the second number is **not** included. This is called a **slice**.

**Useful functions:** [[len(deposits)]] counts the items, and [[sum(deposits)]], [[max(deposits)]] and [[min(deposits)]] do what they say. [[deposits.append(900)]] adds an item at the end.` },
    { type: 'whatif', title: 'you change the slice?', lang: 'python',
      ask: 'Before you move a control, say which items you expect. How do you get exactly the last two?',
      template: `months = ["Jan", "Feb", "Mar", "Apr", "May"]

print(months[{{a}}:{{b}}])
print(len(months[{{a}}:{{b}}]), "items")`,
      controls: [
        { name: 'a', label: 'Start at position', type: 'range', min: 0, max: 5, step: 1, value: 0, unit: 'number' },
        { name: 'b', label: 'Stop before position', type: 'range', min: 0, max: 5, step: 1, value: 2, unit: 'number' },
      ] },
    { type: 'text', md: `**Building a new list**

Start with an empty list, and append in the loop:

CODE
fees = []
for amount in deposits:
    fees.append(amount * 0.0015)
ENDCODE

You will also see this written in one line. It is called a **list comprehension** and does exactly the same:

CODE
fees = [amount * 0.0015 for amount in deposits]` },
    { type: 'work', md: `A loop treats row 4,000 exactly like row 1. It does not get tired and skip one. If the rule is right for three rows that you checked by hand, it is right for all rows of the same kind.` },
  ],

  practice: [
    { id: 's22-e1', skill: 'pybasics', level: 'guided', title: 'First, last, how many',
      prompt: `From this list of fees, save the first one as [[first]], the last one as [[last]], and the number of items as [[n]].`,
      starter: `fees = [750, 300, 1125, 90, 450]
first = fees[____]
last = fees[____]
n = ____`,
      solution: `fees = [750, 300, 1125, 90, 450]
first = fees[0]
last = fees[-1]
n = len(fees)`,
      tests: `check("first", first, 750)
check("last", last, 450)
check("n", n, 5)`,
      hints: ['Which number does Python use for the first position?', 'The first is 0. For the last, count from the end with -1. A function counts the items.', 'CODE\nfirst = fees[0]\nlast = fees[-…]\nn = len(…)'],
      why: 'fees[4] also gives the last one, but only while the list has 5 items. fees[-1] always works.',
      wrong: [{ code: 'fees = [750, 300, 1125, 90, 450]\nfirst = fees[1]\nlast = fees[-1]\nn = len(fees)', note: 'starts counting at 1' }, { code: 'fees = [750, 300, 1125, 90, 450]\nfirst = fees[0]\nlast = fees[5]\nn = len(fees)', note: 'position 5 does not exist', error: true }],
      similar: { prompt: 'Save the **second** city as [[second]], and the **last two** cities (as a list) as [[last_two]].', starter: 'cities = ["Jakarta", "Medan", "Bandung", "Surabaya"]\n', solution: 'cities = ["Jakarta", "Medan", "Bandung", "Surabaya"]\nsecond = cities[1]\nlast_two = cities[-2:]', tests: `check("second", second, "Medan")
check("last_two", last_two, ["Bandung", "Surabaya"])`, why: 'With nothing after the colon, the slice goes to the end.', wrong: [{ code: 'cities = ["Jakarta", "Medan", "Bandung", "Surabaya"]\nsecond = cities[2]\nlast_two = cities[2:]', note: 'the third city' }] } },

    { id: 's22-e2', skill: 'pybasics', level: 'guided', title: 'Your first loop',
      prompt: `Print one line for each city, exactly like this:

CODE
Report for Jakarta
Report for Medan
Report for Bandung`,
      starter: `cities = ["Jakarta", "Medan", "Bandung"]
for ____ in ____:
    print(f"Report for {____}")`,
      solution: `cities = ["Jakarta", "Medan", "Bandung"]
for city in cities:
    print(f"Report for {city}")`,
      tests: `check("The lines", _lines, ["Report for Jakarta", "Report for Medan", "Report for Bandung"])`,
      hints: ['Read it as a sentence: for each city in the list cities, print a line.', 'After "for" comes a name that you choose for one item. After "in" comes the list.', 'CODE\nfor city in …:\n    print(f"Report for {city}")'],
      why: 'With 30 cities in the list, you would still need only these two lines.',
      wrong: [{ code: 'cities = ["Jakarta", "Medan", "Bandung"]\nfor city in cities:\n    print(f"Report for {cities}")', note: 'prints the whole list each time' }],
      similar: { prompt: 'Print one line for each month, exactly like this: [[2026-10 is done]], then the same for 2026-11 and 2026-12.', starter: 'months = ["2026-10", "2026-11", "2026-12"]\n', solution: 'months = ["2026-10", "2026-11", "2026-12"]\nfor month in months:\n    print(f"{month} is done")', tests: 'check("The lines", _lines, ["2026-10 is done", "2026-11 is done", "2026-12 is done"])', why: 'The name after "for" is your choice. Use the singular of the name of the list.', wrong: [{ code: 'months = ["2026-10", "2026-11", "2026-12"]\nfor month in months:\n    print("month is done")', note: 'prints the word month' }] } },

    { id: 's22-e3', skill: 'pybasics', level: 'supported', title: 'A total in a loop',
      prompt: `Trades cost a fee of 0.15% of their value. With a loop, add up the fees of all trades in [[total_fee]]. Print nothing.`,
      starter: `values = [1200000, 350000, 8000000, 640000]
total_fee = 0
`,
      solution: `values = [1200000, 350000, 8000000, 640000]
total_fee = 0
for value in values:
    total_fee = total_fee + value * 0.0015`,
      tests: 'check("total_fee", round(total_fee, 6), 15285)',
      hints: ['The box total_fee is ready. What should happen for each value?', 'In the loop, take the old total, add the fee of this trade, and save it as the new total.', 'CODE\nfor value in values:\n    total_fee = total_fee + value * …'],
      why: 'You will also see [[total_fee += value * 0.0015]]. It is a shorter way to write the same.',
      wrong: [{ code: 'values = [1200000, 350000, 8000000, 640000]\ntotal_fee = 0\nfor value in values:\n    total_fee = value * 0.0015', note: 'replaces the total each time' }, { code: 'values = [1200000, 350000, 8000000, 640000]\nfor value in values:\n    total_fee = 0\n    total_fee = total_fee + value * 0.0015', note: 'the total starts at 0 in every round' }],
      similar: { prompt: 'With a loop, add up the value of all purchases in [[total]]. Each value in [[shares]] is a number of shares, and each share costs Rp1,500.', starter: 'shares = [10, 4, 25]\ntotal = 0\n', solution: 'shares = [10, 4, 25]\ntotal = 0\nfor n in shares:\n    total = total + n * 1500', tests: 'check("total", total, 58500)', why: 'Start at 0 before the loop, and add inside it.', wrong: [{ code: 'shares = [10, 4, 25]\ntotal = 0\nfor n in shares:\n    total = total + n', note: 'counts shares, not rupiah' }] } },

    { id: 's22-e4', skill: 'pybasics', level: 'supported', title: 'From one list to another',
      prompt: `Sari's bank sends amounts in thousands: 500 means Rp500,000. Make a new list [[rupiah]] with the real amounts, in the same order.`,
      starter: `thousands = [500, 1250, 75, 3000]
rupiah = []
`,
      solution: `thousands = [500, 1250, 75, 3000]
rupiah = []
for t in thousands:
    rupiah.append(t * 1000)`,
      tests: `check("rupiah", rupiah, [500000, 1250000, 75000, 3000000])
check("The old list has not changed", thousands, [500, 1250, 75, 3000])`,
      hints: ['Go through the old list, and put each new value in the new list.', 'append adds one item at the end of a list.', 'CODE\nfor t in thousands:\n    rupiah.append(…)'],
      why: 'In one line, it would be [[rupiah = [t * 1000 for t in thousands]]]. Both are fine. Use the one that you can read.',
      wrong: [{ code: 'thousands = [500, 1250, 75, 3000]\nrupiah = thousands * 1000', note: 'repeats the list 1,000 times' }],
      similar: { prompt: 'Make a list [[labels]] with "Q1", "Q2", "Q3" and "Q4" from the list of numbers.', starter: 'numbers = [1, 2, 3, 4]\nlabels = []\n', solution: 'numbers = [1, 2, 3, 4]\nlabels = []\nfor n in numbers:\n    labels.append(f"Q{n}")', tests: 'check("labels", labels, ["Q1", "Q2", "Q3", "Q4"])', why: 'An f-string can be saved like any other text.', wrong: [{ code: 'numbers = [1, 2, 3, 4]\nlabels = []\nfor n in numbers:\n    labels.append("Qn")', note: 'the letter n, not its value' }] } },

    { id: 's22-e5', skill: 'pybasics', level: 'fix', title: 'One month is missing',
      says: { from: 'Tito', text: 'Everybody makes this mistake, for a whole career. The first and the last item, always.' },
      prompt: `This should calculate the change from each month to the next. [[range(1, 5)]] gives the numbers 1, 2, 3, 4, and [[i]] is used as a position.

But the result starts at the wrong place and has only two changes instead of three. Run it, compare with the list, and fix it.

[[changes]] should be the change to Feb, to Mar and to Apr.`,
      starter: `# deposits in Jan, Feb, Mar, Apr (in millions)
deposits = [44, 108, 183, 233]
changes = []
for i in range(2, 4):
    changes.append(deposits[i] - deposits[i - 1])
print(changes)`,
      solution: `# deposits in Jan, Feb, Mar, Apr (in millions)
deposits = [44, 108, 183, 233]
changes = []
for i in range(1, 4):
    changes.append(deposits[i] - deposits[i - 1])
print(changes)`,
      tests: `check("changes", changes, [64, 75, 50])`,
      hints: ['Which position does February have? Write the positions under the numbers.', 'February is at position 1, because counting starts at 0. range also stops **before** its second number.', 'CODE\nfor i in range(…, 4):'],
      why: 'This is called an **off-by-one** mistake, one of the most common in programming. Always check the first and the last item by hand.',
      wrong: [{ code: 'deposits = [44, 108, 183, 233]\nchanges = []\nfor i in range(0, 4):\n    changes.append(deposits[i] - deposits[i - 1])\nprint(changes)', note: 'compares January with April, because position -1 is the last item' }, { code: 'deposits = [44, 108, 183, 233]\nchanges = []\nfor i in range(1, 5):\n    changes.append(deposits[i] - deposits[i - 1])', note: 'position 4 does not exist', error: true }],
      similar: { prompt: 'This should add up the **first three** months, but the result is 291. Fix it.', starter: 'deposits = [44, 108, 183, 233]\nfirst_quarter = sum(deposits[1:3])\nprint(first_quarter)', solution: 'deposits = [44, 108, 183, 233]\nfirst_quarter = sum(deposits[0:3])\nprint(first_quarter)', tests: 'check("first_quarter", first_quarter, 335)', why: 'From position 0 up to, but not including, position 3.', wrong: [{ code: 'deposits = [44, 108, 183, 233]\nfirst_quarter = sum(deposits[0:2])\nprint(first_quarter)', note: 'only two months' }] } },

    { id: 's22-e6', skill: 'pybasics', level: 'independent', title: 'A numbered top list',
      prompt: `Print the channels with their place, exactly like this:

CODE
1. organic
2. paid_social
3. referral
ENDCODE

[[enumerate(channels, start=1)]] gives you the number and the item together: [[for place, channel in enumerate(channels, start=1):]]`,
      starter: `channels = ["organic", "paid_social", "referral"]
`,
      solution: `channels = ["organic", "paid_social", "referral"]
for place, channel in enumerate(channels, start=1):
    print(f"{place}. {channel}")`,
      tests: 'check("The lines", _lines, ["1. organic", "2. paid_social", "3. referral"])',
      hints: ['Copy the for line from the question, and print one line in the loop.', 'You have two names in the loop: place and channel. Use both in an f-string.', 'CODE\nfor place, channel in enumerate(channels, start=1):\n    print(f"{…}. {…}")'],
      why: 'Without start=1, the first place would be 0.',
      wrong: [{ code: 'channels = ["organic", "paid_social", "referral"]\nfor place, channel in enumerate(channels):\n    print(f"{place}. {channel}")', note: 'starts at 0' }],
      similar: { prompt: 'Two lists belong together: the first name has the first number. Print [[android: 2125]] and [[ios: 875]]. [[zip(names, counts)]] pairs them: [[for name, count in zip(names, counts):]]', starter: 'names = ["android", "ios"]\ncounts = [2125, 875]\n', solution: 'names = ["android", "ios"]\ncounts = [2125, 875]\nfor name, count in zip(names, counts):\n    print(f"{name}: {count}")', tests: 'check("The lines", _lines, ["android: 2125", "ios: 875"])', why: 'zip walks through two lists at the same time.', wrong: [{ code: 'names = ["android", "ios"]\ncounts = [2125, 875]\nfor name in names:\n    print(f"{name}: {counts}")', note: 'prints the whole second list' }] } },
  ],

  apply: {
    exercise: { id: 's22-a1', skill: 'pybasics', level: 'independent', title: "Sari's 40 rows",
      says: { from: 'Sari', text: 'Forty fees and the total, without a mistake. Last month this took me an hour.' },
      prompt: `Here is a short version of Sari's bank list. The fee is 0.15% of each deposit.

- Print one line per deposit: [[Rp2,500,000 -> fee Rp3,750]]
- Save all fees in a list called [[fees]]
- Save the sum of the fees as [[total_fee]], and print it at the end: [[Total: Rp17,250]]`,
      starter: `deposits = [2500000, 1000000, 6000000, 2000000]
`,
      solution: `deposits = [2500000, 1000000, 6000000, 2000000]
fees = []
for amount in deposits:
    fee = amount * 0.0015
    fees.append(fee)
    print(f"Rp{amount:,} -> fee Rp{fee:,.0f}")
total_fee = sum(fees)
print(f"Total: Rp{total_fee:,.0f}")`,
      tests: `check("fees", [round(x, 6) for x in fees], [3750, 1500, 9000, 3000])
check("total_fee", round(total_fee, 6), 17250)
check("First line", _lines[0] if _lines else "", "Rp2,500,000 -> fee Rp3,750")
check("Number of lines", len(_lines), 5)
check("Last line", _lines[-1] if _lines else "", "Total: Rp17,250")`,
      hints: ['Before the loop: an empty list. In the loop: three steps. After the loop: the total.', 'In the loop, calculate the fee, append it, and print a line. After it, use sum on the list.', 'CODE\nfees = []\nfor amount in deposits:\n    fee = …\n    fees.append(…)\n    print(…)\ntotal_fee = sum(…)\nprint(…)'],
      why: 'Replace the list with 4,000 real rows, and the script stays the same.',
      wrong: [{ code: 'deposits = [2500000, 1000000, 6000000, 2000000]\nfees = []\nfor amount in deposits:\n    fee = amount * 0.0015\n    fees.append(fee)\n    print(f"Rp{amount:,} -> fee Rp{fee:,.0f}")\n    total_fee = sum(fees)\n    print(f"Total: Rp{total_fee:,.0f}")', note: 'the total is printed in every round' }],
      similar: { prompt: 'For each number of new users, print a line like [[Week 1: 84]]. Then print the average with one decimal: [[Average: 92.5]]. Save the average as [[average]].', starter: 'users = [84, 96, 101, 89]\n', solution: 'users = [84, 96, 101, 89]\nfor week, n in enumerate(users, start=1):\n    print(f"Week {week}: {n}")\naverage = sum(users) / len(users)\nprint(f"Average: {average:.1f}")', tests: `check("average", average, 92.5)
check("The lines", _lines, ["Week 1: 84", "Week 2: 96", "Week 3: 101", "Week 4: 89", "Average: 92.5"])`, why: 'The average is the sum divided by the number of items.', wrong: [{ code: 'users = [84, 96, 101, 89]\nfor week, n in enumerate(users):\n    print(f"Week {week}: {n}")\naverage = sum(users) / len(users)\nprint(f"Average: {average:.1f}")', note: 'starts at week 0' }] } },
    explain: {
      prompt: `How would you explain a loop to Sari? She knows spreadsheets well. Use 2 or 3 sentences.`,
      model: `A loop is like writing a formula once and filling it down the whole column. I say what should happen to one deposit, and Python repeats it for every deposit in the list. The difference is that the rule is written in one place, so it cannot be broken in row 27.` },
  },

  recall: [
    { id: 's22-r1', skill: 'pybasics', q: 'Which position has the first item of a list?', options: ['0', '1', '-1'], answer: 0, why: 'Python starts counting at 0. -1 is the last item.' },
    { id: 's22-r2', skill: 'pybasics', q: 'What does [[range(1, 4)]] give?', options: ['1, 2, 3, 4', '1, 2, 3', '0, 1, 2, 3'], answer: 1, why: 'It stops before the second number.' },
    { id: 's22-r3', skill: 'pybasics', q: 'Which lines belong to a loop?', options: ['All lines after it', 'The indented lines after it', 'Only the next line'], answer: 1, why: 'The spaces at the start show Python what belongs together.' },
    { id: 's22-r4', skill: 'pybasics', q: 'Your total is only the last value. What is wrong?', options: ['The list is too short', 'You replace the total and do not add to it', 'The print is missing'], answer: 1, why: 'It must be total = total + amount, and it must start at 0 before the loop.' },
    { id: 's22-r5', skill: 'pybasics', q: 'A list has 5 items. What does [[items[5]]] do?', options: ['Gives the last item', 'Stops with an IndexError', 'Gives nothing'], answer: 1, why: 'The positions are 0 to 4.' },
    { id: 's22-r6', skill: 'pybasics', q: 'How do you add an item to a list?', options: ['[[items.append(x)]]', '[[items + x]]', '[[items = x]]'], answer: 0, why: 'append puts it at the end.' },
  ],

  facts: [
    { sql: "SELECT count(*) FROM users WHERE device = 'android'", is: 2125 },
    { sql: "SELECT count(*) FROM users WHERE device = 'ios'", is: 875 },
    { sql: "SELECT round(sum(amount) / 1000000) FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 AND strftime(created_at + INTERVAL 7 HOUR, '%m') = '01'", is: 44 },
    { sql: "SELECT round(sum(amount) / 1000000) FROM deposits WHERE status = 'completed' AND currency = 'IDR' AND amount <> 999999999 AND strftime(created_at + INTERVAL 7 HOUR, '%m') = '04'", is: 233 },
  ],

  cheats: [
    { title: 'A loop with a total', code: 'total = 0\nfor amount in deposits:\n    total = total + amount\nprint(total)', note: 'Start at 0 before the loop. Four spaces inside it.' },
    { title: 'List positions', code: 'x[0]     # first\nx[-1]    # last\nx[0:3]   # positions 0, 1, 2\nlen(x)   # how many', note: 'The second number of a slice is not included.' },
    { title: 'Build a new list', code: 'fees = []\nfor a in deposits:\n    fees.append(a * 0.0015)\n\n# the same in one line\nfees = [a * 0.0015 for a in deposits]', note: '' },
  ],
});
