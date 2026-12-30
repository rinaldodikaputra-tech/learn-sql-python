// Session 21. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Python code stands between ` marks. Keep the spaces at the start of each line: Python needs them.
lesson({
  id: 21, lang: 'python',
  title: 'First steps in Python',
  case: 'The same numbers every Monday',
  goal: 'save values in variables, calculate with them, print a clear sentence, and read an error message.',

  story: {
    from: 'Tito', role: 'Data team',
    text: 'Every Monday, Sari asks for the same numbers, and every Monday somebody builds them again by hand. A small Python script could do it in a second. Shall we get you to the point where you can write it?',
    thanks: 'Sari liked your explanation, and wants to try it too. Let us go one step further next time.',
  },

  learn: [
    { type: 'text', md: `**Python** is a language for telling a computer what to do, step by step. A **script** is a file with these steps.

SQL and Python do different jobs. In SQL, you describe the result that you want. In Python, you write each step in order, and the computer follows them from top to bottom.

Today's concept is the **variable**: a name for a value, so that you can use it again.` },
    { type: 'example', title: 'What do we earn from one deposit?', lang: 'python',
      code: `deposit = 500000
fee_rate = 0.0015
fee = deposit * fee_rate
print(fee)
print(f"The fee is Rp{fee:,.0f}")`,
      steps: [
        ['deposit = 500000', 'Save a number under the name deposit. In Python, = means "save this", not "is equal to".'],
        ['fee = deposit * fee_rate', 'Python first works out the right side, then saves the result as fee.'],
        ['print(fee)', 'Show a value on the screen. Without print, Python keeps quiet.'],
        ['f"… {fee:,.0f}"', 'An f-string: text with values inside { }. The part ,.0f adds commas and hides decimals.'],
      ] },
    { type: 'visual', spec: { kind: 'steps', title: 'A variable can change',
      code: `price = 1000
shares = 3
total = price * shares
price = 1200
print(total)`,
      notes: { 4: 'Look at total. It does not change, because Python worked it out earlier, on line 3.' } } },
    { type: 'terms', items: [
      ['str', 'Text, always in quotes: "Jakarta". Short for "string".'],
      ['int', 'A whole number: 3. Short for "integer".'],
      ['float', 'A number with decimals: 0.0015'],
      ['bool', 'True or False, with a capital letter.'],
    ] },
    { type: 'text', md: `**Types matter.** "250" in quotes is text, and 250 is a number. With text, + puts pieces together:

CODE
"250" + "100"   # gives "250100"
250 + 100       # gives 350
ENDCODE

You can convert: [[int("250")]] makes a number, and [[str(250)]] makes text. [[type(x)]] tells you what x is. Everything after a # is a **comment**, a note for people. Python ignores it.

**Errors are normal.** When Python stops, look at two things: the **line number**, and the **last line** of the message. It names the problem, such as NameError: name 'totl' is not defined. That is only a typing mistake.` },
    { type: 'whatif', title: 'the numbers change?', lang: 'python',
      ask: 'Change the deposit and the fee. The code stays the same, and only the values at the top change. That is why we use variables.',
      template: `deposit = {{d}}
fee_rate = {{r}}

fee = deposit * fee_rate
left = deposit - fee
print(f"Fee: Rp{fee:,.0f}")
print(f"Left: Rp{left:,.0f}")`,
      controls: [
        { name: 'd', label: 'Deposit', type: 'range', min: 100000, max: 5000000, step: 100000, value: 500000, unit: 'idr' },
        { name: 'r', label: 'Fee rate', type: 'choice', value: '0.0015', options: [{ label: '0.15%', value: '0.0015' }, { label: '0.3%', value: '0.003' }, { label: '1%', value: '0.01' }] },
      ] },
    { type: 'work', md: `If you put the values that change at the top of a script, next week's report needs one edit and no rebuilding. In a spreadsheet, the same change can hide in twenty cells.` },
  ],

  practice: [
    { id: 's21-e1', skill: 'pybasics', level: 'guided', title: 'Your first variables',
      prompt: `Someone buys 4 shares for Rp2,350 each. Save the number of shares as [[shares]] and the price as [[price]]. Then calculate [[cost]] and print it.

Write numbers without commas: 2350, not 2,350.`,
      starter: `shares = ____
price = ____
cost = ____
print(cost)`,
      solution: `shares = 4
price = 2350
cost = shares * price
print(cost)`,
      tests: `check("shares", shares, 4)
check("price", price, 2350)
check("cost", cost, 9400)
check("It prints the cost", _stdout.strip(), "9400")`,
      hints: ['Replace each ____. The first two are the numbers from the text.', 'cost is the number of shares times the price. The sign for "times" is *.', 'CODE\nshares = 4\nprice = …\ncost = shares * …\nprint(cost)'],
      why: 'You could also type 4 * 2350. But with names, a reader knows what the numbers mean.',
      wrong: [{ code: 'shares = 4\nprice = 2350\ncost = shares + price\nprint(cost)', note: 'plus instead of times' }, { code: 'shares = 4\nprice = 2350\ncost = shares * price', note: 'nothing is printed' }],
      similar: { prompt: 'A user deposits Rp750,000 and spends Rp420,000. Save them as [[deposit]] and [[spent]], calculate [[left]], and print it.', starter: '', solution: `deposit = 750000
spent = 420000
left = deposit - spent
print(left)`, tests: `check("left", left, 330000)
check("It prints what is left", _stdout.strip(), "330000")`, why: 'Good names make a comment unnecessary.', wrong: [{ code: 'deposit = 750000\nspent = 420000\nleft = spent - deposit\nprint(left)', note: 'the wrong way round' }] } },

    { id: 's21-e2', skill: 'pybasics', level: 'guided', title: 'A sentence for Sari',
      prompt: `Print exactly this sentence, using the two variables in an f-string:

CODE
891 of 2232 users made a deposit.`,
      starter: `depositors = 891
approved = 2232
print("____")`,
      solution: `depositors = 891
approved = 2232
print(f"{depositors} of {approved} users made a deposit.")`,
      tests: `check("The sentence", _stdout.strip(), "891 of 2232 users made a deposit.")
check("It uses the variables", "{depositors}" in _code.replace(" ", "") and "{approved}" in _code.replace(" ", ""), True)`,
      hints: ['An f-string starts with the letter f, directly before the quote.', 'Write the sentence, and put each variable name in curly brackets { }.', 'CODE\nprint(f"{depositors} of … users made a deposit.")'],
      why: 'If the numbers change next Monday, the sentence changes with them.',
      wrong: [{ code: 'depositors = 891\napproved = 2232\nprint("{depositors} of {approved} users made a deposit.")', note: 'the f is missing' }, { code: 'depositors = 891\napproved = 2232\nprint("891 of 2232 users made a deposit.")', note: 'the numbers are typed in' }],
      similar: { prompt: `Print exactly this, with the variables in an f-string:

CODE
October: 105 depositors`, starter: 'month = "October"\ndepositors = 105\n', solution: 'month = "October"\ndepositors = 105\nprint(f"{month}: {depositors} depositors")', tests: `check("The sentence", _stdout.strip(), "October: 105 depositors")
check("It uses the variables", "{month}" in _code.replace(" ", "") and "{depositors}" in _code.replace(" ", ""), True)`, why: 'Text and numbers can both go inside the curly brackets.', wrong: [{ code: 'month = "October"\ndepositors = 105\nprint("{month}: {depositors} depositors")', note: 'the f is missing' }] } },

    { id: 's21-e3', skill: 'pybasics', level: 'supported', title: 'A rate with one decimal',
      prompt: `Calculate the deposit rate from exercise 2 as a percentage, and save it as [[rate]]. Do not round [[rate]] itself.

Then print it with **one decimal**, exactly like this: [[Deposit rate: 39.9%]]

Inside an f-string, [[{x:.1f}]] shows x with one decimal.`,
      starter: `depositors = 891
approved = 2232
`,
      solution: `depositors = 891
approved = 2232
rate = 100 * depositors / approved
print(f"Deposit rate: {rate:.1f}%")`,
      tests: `check("rate", round(rate, 3), 39.919)
check("It prints", _stdout.strip(), "Deposit rate: 39.9%")`,
      hints: ['A percentage is part divided by whole, times 100. The sign for "divided by" is /.', 'Make the variable rate first. Then print an f-string with {rate:.1f} followed by a % sign.', 'CODE\nrate = 100 * depositors / …\nprint(f"Deposit rate: {…:.1f}%")'],
      why: 'Python keeps all the decimals in rate and rounds only what you see. Round at the very end, never in the middle.',
      wrong: [{ code: 'depositors = 891\napproved = 2232\nrate = 100 * approved / depositors\nprint(f"Deposit rate: {rate:.1f}%")', note: 'divided the wrong way round' }, { code: 'depositors = 891\napproved = 2232\nrate = depositors / approved\nprint(f"Deposit rate: {rate:.1f}%")', note: 'not times 100' }],
      similar: { prompt: 'Of 299 people who got a push, 122 opened it. Save the percentage as [[open_rate]], and print it like this: [[Open rate: 40.8%]]', starter: '', solution: 'sent = 299\nopened = 122\nopen_rate = 100 * opened / sent\nprint(f"Open rate: {open_rate:.1f}%")', tests: `check("open_rate", round(open_rate, 2), 40.8)
check("It prints", _stdout.strip(), "Open rate: 40.8%")`, why: 'The same three steps: values, calculation, sentence.', wrong: [{ code: 'open_rate = 122 / 299\nprint(f"Open rate: {open_rate:.1f}%")', note: 'not times 100' }] } },

    { id: 's21-e4', skill: 'pybasics', level: 'fix', title: 'Text plus a number',
      says: { from: 'Tito', text: 'Python stopped you, and that is a favour. The quiet mistakes are the dangerous ones.' },
      prompt: `This should add a new deposit to the balance and print [[New balance: 1250000]]. Run it, read the error, and fix it.

Leave the first line as it is. Values that come from a file or a form are often text like this.`,
      starter: `balance = "1000000"
deposit = 250000
new_balance = balance + deposit
print(f"New balance: {new_balance}")`,
      solution: `balance = "1000000"
deposit = 250000
new_balance = int(balance) + deposit
print(f"New balance: {new_balance}")`,
      tests: `check("new_balance", new_balance, 1250000)
check("It prints", _stdout.strip(), "New balance: 1250000")`,
      hints: ['Look at the quotes in line 1. What type is balance?', 'Python cannot add text and a number. Turn the text into a whole number with int( ).', 'CODE\nnew_balance = int(…) + deposit'],
      why: 'Python stopped, and that is good. If both were text, it would have given "1000000250000" without any warning.',
      wrong: [{ code: 'balance = "1000000"\ndeposit = 250000\nnew_balance = balance + str(deposit)\nprint(f"New balance: {new_balance}")', note: 'glues two texts together' }],
      similar: { prompt: 'This should print [[Total fee: 450]], but it prints something strange. Fix it. Leave the first two lines as they are.', starter: 'fee = "150"\ntrades = 3\ntotal = fee * trades\nprint(f"Total fee: {total}")', solution: 'fee = "150"\ntrades = 3\ntotal = int(fee) * trades\nprint(f"Total fee: {total}")', tests: `check("total", total, 450)
check("It prints", _stdout.strip(), "Total fee: 450")`, why: 'Text times 3 repeats the text three times. There was no error, only a wrong number.', wrong: [{ code: 'fee = "150"\ntrades = 3\ntotal = fee + str(trades)\nprint(f"Total fee: {total}")', note: 'glues the texts together' }] } },

    { id: 's21-e5', skill: 'pybasics', level: 'fix', title: 'Three typing mistakes',
      prompt: `A colleague's script has **three** small mistakes. Python shows only the first one. Fix it, run again, and you see the next one.

It should print [[Users in Bandung: 412]].`,
      starter: `city = "Bandung
users = 412
print(f"Users in {City}: {users}"`,
      solution: `city = "Bandung"
users = 412
print(f"Users in {city}: {users}")`,
      tests: `check("It prints", _stdout.strip(), "Users in Bandung: 412")`,
      hints: ['Read the title of the error and the line number. Fix only that, then run again.', 'Look for a quote that is not closed, a bracket that is not closed, and a capital letter.', 'CODE\ncity = "Bandung"\nusers = 412\nprint(f"Users in {…}: {users}")'],
      why: 'For Python, city and City are two different names. Everybody makes these mistakes every day, and the message tells you where to look.',
      wrong: [{ code: 'city = "Bandung"\nusers = 412\nprint(f"Users in {City}: {users}")', note: 'one mistake left', error: true }],
      similar: { prompt: 'Three mistakes again. It should print [[Trades: 58]].', starter: 'buys = 40\nsells == 18\ntrades = buys + sell\nPrint(f"Trades: {trades}")', solution: 'buys = 40\nsells = 18\ntrades = buys + sells\nprint(f"Trades: {trades}")', tests: 'check("It prints", _stdout.strip(), "Trades: 58")', why: 'One = saves a value. Two == compare two values. More about that in session 23.', wrong: [{ code: 'buys = 40\nsells = 18\ntrades = buys + sell\nprint(f"Trades: {trades}")', note: 'one mistake left', error: true }] } },

    { id: 's21-e6', skill: 'pybasics', level: 'independent', title: 'Dollars to rupiah',
      prompt: `A user sends 80 US dollars. One dollar is 16250 rupiah, and we keep a fee of 1%.

Calculate [[rupiah]] (before the fee), [[fee]] (in rupiah), and [[received]] (what the user gets). Then print, with commas: [[You receive Rp1,287,000]]`,
      starter: '',
      solution: `dollars = 80
rate = 16250
rupiah = dollars * rate
fee = rupiah * 0.01
received = rupiah - fee
print(f"You receive Rp{received:,.0f}")`,
      tests: `check("rupiah", rupiah, 1300000)
check("fee", fee, 13000)
check("received", received, 1287000)
check("It prints", _stdout.strip(), "You receive Rp1,287,000")`,
      hints: ['Start with the values from the text, each with a good name. Then one line for each calculation.', '1% is 0.01. The format from the lesson example shows commas and no decimals.', 'CODE\nrupiah = 80 * …\nfee = rupiah * …\nreceived = … - …\nprint(f"You receive Rp{received:,.0f}")'],
      why: 'Every step has a name, so you can check each one. If the last number looks strange, print the steps before it.',
      wrong: [{ code: 'rupiah = 80 * 16250\nfee = 0.01\nreceived = rupiah - fee\nprint(f"You receive Rp{received:,.0f}")', note: 'takes away 0.01 rupiah' }],
      similar: { prompt: 'Someone sells 12 shares for Rp4,800 each and pays a fee of 0.2%. Calculate [[value]], [[fee]] and [[received]]. Then print: [[You receive Rp57,485]]', starter: '', solution: 'value = 12 * 4800\nfee = value * 0.002\nreceived = value - fee\nprint(f"You receive Rp{received:,.0f}")', tests: `check("value", value, 57600)
check("fee", round(fee, 2), 115.2)
check("received", round(received, 2), 57484.8)
check("It prints", _stdout.strip(), "You receive Rp57,485")`, why: '0.2% is 0.002. Percentages are where most mistakes happen, so check one by hand.', wrong: [{ code: 'value = 12 * 4800\nfee = value * 0.2\nreceived = value - fee\nprint(f"You receive Rp{received:,.0f}")', note: '20% instead of 0.2%' }] } },
  ],

  apply: {
    exercise: { id: 's21-a1', skill: 'pybasics', level: 'independent', title: "Sari's Monday message",
      says: { from: 'Sari', text: 'I changed two numbers and got a new message. Is it really that easy?' },
      prompt: `Write a script that prints Sari's message for last week. She will change the numbers at the top every Monday.

Start with [[this_week]] = 128500000 and [[last_week]] = 119000000 (deposits in rupiah). Calculate [[change]] and [[change_pct]] (percentage of last week), then print these two lines:

CODE
Deposits this week: Rp128,500,000
Change: Rp9,500,000 (8.0%)`,
      starter: '',
      solution: `this_week = 128500000
last_week = 119000000

change = this_week - last_week
change_pct = 100 * change / last_week

print(f"Deposits this week: Rp{this_week:,}")
print(f"Change: Rp{change:,} ({change_pct:.1f}%)")`,
      tests: `check("change", change, 9500000)
check("change_pct", round(change_pct, 3), 7.983)
check("Line 1", _lines[0] if _lines else "", "Deposits this week: Rp128,500,000")
check("Line 2", _lines[1] if len(_lines) > 1 else "", "Change: Rp9,500,000 (8.0%)")`,
      hints: ['Three parts: the two values, two calculations, two print lines.', 'You know the growth formula from session 14: divide by the old value.', 'CODE\nchange = this_week - …\nchange_pct = 100 * change / …\nprint(f"Deposits this week: Rp{this_week:,}")\nprint(f"Change: Rp{change:,} ({…:.1f}%)")'],
      why: 'Next Monday, only the first two lines change. This is your first useful script.',
      wrong: [{ code: 'this_week = 128500000\nlast_week = 119000000\nchange = this_week - last_week\nchange_pct = 100 * change / this_week\nprint(f"Deposits this week: Rp{this_week:,}")\nprint(f"Change: Rp{change:,} ({change_pct:.1f}%)")', note: 'divided by the new value' }],
      similar: { prompt: 'The same for new users: [[this_week]] = 84, [[last_week]] = 96. Calculate [[change]] and [[change_pct]], then print [[New users: 84]] and [[Change: -12 (-12.5%)]] on two lines.', starter: '', solution: 'this_week = 84\nlast_week = 96\nchange = this_week - last_week\nchange_pct = 100 * change / last_week\nprint(f"New users: {this_week}")\nprint(f"Change: {change} ({change_pct:.1f}%)")', tests: `check("change_pct", change_pct, -12.5)
check("The two lines", _lines, ["New users: 84", "Change: -12 (-12.5%)"])`, why: 'A negative change gets its minus sign by itself.', wrong: [{ code: 'this_week = 84\nlast_week = 96\nchange = last_week - this_week\nchange_pct = 100 * change / last_week\nprint(f"New users: {this_week}")\nprint(f"Change: {change} ({change_pct:.1f}%)")', note: 'the wrong way round' }] } },
    explain: {
      to: 'Sari',
      prompt: `Sari asks: "What is a variable, and why not just type the number?" Answer in 2 or 3 sentences, without technical words.`,
      model: `A variable is a name for a value, like a label on a box. If I use the name everywhere, I only have to change the number in one place, at the top, and the rest of the script follows. It also makes the calculation readable: "change divided by last week" says more than two long numbers.` },
  },

  recall: [
    { id: 's21-r1', skill: 'pybasics', q: 'What does [[x = 5]] do in Python?', options: ['Asks if x is 5', 'Saves 5 under the name x', 'Shows 5 on the screen'], answer: 1, why: 'One = saves. Two == compare.' },
    { id: 's21-r2', skill: 'pybasics', q: 'What is [["20" + "5"]]?', options: ['25', '[["205"]]', 'An error'], answer: 1, why: 'With text, + puts the pieces together.' },
    { id: 's21-r3', skill: 'pybasics', q: 'What is [["20" + 5]]?', options: ['25', '[["205"]]', 'An error'], answer: 2, why: 'Python does not mix text and numbers. Convert one of them first.' },
    { id: 's21-r4', skill: 'pybasics', q: 'What makes [[f"Total: {total}"]] special?', options: ['Python puts the value of total into the text', 'It is printed faster', 'It is a file name'], answer: 0, why: 'Without the f, you would see {total} itself.' },
    { id: 's21-r5', skill: 'pybasics', q: 'NameError: name \'totl\' is not defined. What is most likely?', options: ['Python is broken', 'A typing mistake in the name', 'A missing file'], answer: 1, why: 'Look for the line number, and compare the spelling.' },
    { id: 's21-r6', skill: 'pybasics', q: 'a = 2, then b = a * 10, then a = 3. What is b now?', options: ['20', '30'], answer: 0, why: 'Python worked out b when it reached that line. It does not go back, unlike a spreadsheet.' },
  ],

  facts: [
    { sql: "SELECT count(*) FROM users WHERE email NOT LIKE '%@kancil.test' AND user_id IN (SELECT user_id FROM kyc WHERE status = 'approved')", is: 2232 },
    { sql: "SELECT count(*) FROM users WHERE email NOT LIKE '%@kancil.test' AND user_id IN (SELECT user_id FROM deposits WHERE status = 'completed')", is: 891 },
    { sql: 'SELECT count(opened_at) FROM push_sends WHERE campaign_id = 8', is: 122 },
    { sql: 'SELECT count(*) FROM push_sends WHERE campaign_id = 8', is: 299 },
  ],

  cheats: [
    { title: 'Variables and printing', code: 'deposit = 500000\nfee = deposit * 0.0015\nprint(f"The fee is Rp{fee:,.0f}")', note: '= saves a value. The f before the quotes puts values into text.' },
    { title: 'Number formats in f-strings', code: 'f"{x:,}"      # 1,250,000\nf"{x:,.0f}"   # commas, no decimals\nf"{x:.1f}"    # one decimal', note: 'The value itself does not change, only how it looks.' },
    { title: 'Change the type', code: 'int("250")     # text to whole number\nfloat("2.5")   # text to decimal number\nstr(250)       # number to text\ntype(x)        # what is x?', note: 'Values from files and forms are often text.' },
  ],
});
