// Session 27. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Python code stands between ` marks. Keep the spaces at the start of each line: Python needs them.
lesson({
  id: 27, lang: 'python',
  title: 'Files',
  case: 'A file for Excel',
  goal: 'read a CSV file line by line, turn text into numbers, and write a result to a new file.',

  // Extra practice files for this session. The practice tables (users.csv, kyc.csv and so on) are always there too.
  files: {
    'payments.csv': `reference,method,amount,status
PAY-1,e_wallet,250000,completed
PAY-2,bank_transfer,1500000,completed
PAY-3,e_wallet,90000,failed
PAY-4,virtual_account,,pending
PAY-5,bank_transfer,600000,completed
`,
    'targets.csv': `team,target,actual
growth,900,1100
product,1000,950
finance,200,210
`,
    'notes.txt': `Call Sari about the March report
Ask Bayu for the review list
Send Dewi the reasons
`,
  },

  story: {
    from: 'Bayu', role: 'Compliance',
    text: 'You counted the rejection reasons from a short list. The real list is a file with thousands of rows, and I need the counts back as a file that I can open in Excel.',
    thanks: 'I see. The file does not know what a number is, so somebody has to say it. Thank you for the plain words.',
  },

  learn: [
    { type: 'text', md: `A **file** has a name and contents. Before your code can use the contents, it must **open** the file.

A **CSV** file is plain text: one line per row, with commas between the values. CSV stands for "comma-separated values". Excel can open it, and almost every system can export it. This is [[payments.csv]]:

CODE
reference,method,amount,status
PAY-1,e_wallet,250000,completed
PAY-2,bank_transfer,1500000,completed
PAY-3,e_wallet,90000,failed
PAY-4,virtual_account,,pending
PAY-5,bank_transfer,600000,completed` },
    { type: 'example', title: 'Add up the completed payments', lang: 'python',
      code: `import csv

total = 0
with open("payments.csv") as f:
    for row in csv.DictReader(f):
        if row["status"] == "completed":
            total = total + int(row["amount"])

print(f"Rp{total:,}")`,
      steps: [
        ['import csv', 'Python has many extra tools, called **modules**. import makes one available.'],
        ['with open(…) as f:', 'Open the file and call it f. with closes it again after the indented lines.'],
        ['csv.DictReader(f)', 'Gives one dictionary per row. The keys come from the first line of the file.'],
        ['int(row["amount"])', 'Everything in a CSV file is text, so turn the amount into a number.'],
      ] },
    { type: 'visual', spec: { kind: 'steps', title: 'One row at a time',
      code: `import csv
total = 0
with open("targets.csv") as f:
    for row in csv.DictReader(f):
        n = int(row["actual"])
        total = total + n
print(total)`,
      notes: { 5: 'Look at the quotes: in the row it is text, and in n it is a number.' } } },
    { type: 'text', md: `**Today's concept: a CSV file has no types.** Every value is text, also "250000". Text behaves differently from numbers, and Python does not always warn you:

CODE
"900" > "1000"      # True! Text is compared letter by letter, and 9 comes after 1
900 > 1000          # False
max(["90", "250"])  # "90"
ENDCODE

An empty value is the text [[""]], and [[int("")]] stops with a ValueError. So first check that there is something.` },
    { type: 'whatif', title: 'you compare text or numbers?', lang: 'python',
      ask: 'When do text and numbers give the same answer, and when not? Try 900 and 1000, then 100 and 900.',
      template: `a = "{{a}}"
b = "{{b}}"

print("As text:   ", a, ">", b, "is", a > b)
print("As numbers:", a, ">", b, "is", int(a) > int(b))`,
      controls: [
        { name: 'a', label: 'First value', type: 'range', min: 100, max: 1500, step: 100, value: 900, unit: 'number' },
        { name: 'b', label: 'Second value', type: 'range', min: 100, max: 1500, step: 100, value: 1000, unit: 'number' },
      ] },
    { type: 'text', md: `**Writing a file**

The letter "w" means "write". Careful: it **replaces** a file with the same name.

CODE
import csv

with open("result.csv", "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["method", "total"])     # the header
    writer.writerow(["e_wallet", 250000])    # one row
ENDCODE

[[newline=""]] prevents empty lines between the rows on Windows. In this app, a file that your code writes appears below the result, with a button to save it on your laptop.` },
    { type: 'work', md: `Never write over the original file. Read [[payments.csv]], and write [[payments_summary.csv]]. If your script has a mistake, the original is still there.

In the next session you meet pandas, which does most of this in one line. But when something looks strange, it helps to know what is really in the file.` },
  ],

  practice: [
    { id: 's27-e1', skill: 'files', level: 'guided', title: 'Count the lines',
      prompt: `[[notes.txt]] is a plain text file. A loop over an open file gives one line at a time. Count the lines in [[n]], and print each line.

[[line.strip()]] removes the invisible line break at the end.`,
      starter: `n = 0
with open(____) as f:
    for line in ____:
        n = ____
        print(line.strip())`,
      solution: `n = 0
with open("notes.txt") as f:
    for line in f:
        n = n + 1
        print(line.strip())`,
      tests: `check("n", n, 3)
check("First line", _lines[0] if _lines else "", "Call Sari about the March report")
check("Number of printed lines", len(_lines), 3)`,
      hints: ['open needs the name of the file, as text. What is the name of the open file after "as"?', 'The name goes in quotes. The loop goes over f. To count, add 1 each time.', 'CODE\nwith open("notes.txt") as f:\n    for line in f:\n        n = n + …'],
      why: 'This works for any text file, and it never needs the whole file in memory.',
      wrong: [{ code: 'n = 0\nwith open("notes.txt") as f:\n    for line in f:\n        n = 1\n        print(line.strip())', note: 'does not count on' }],
      similar: { prompt: 'Count the lines of [[payments.csv]] in [[n]], including the header. Print nothing.', starter: '', solution: 'n = 0\nwith open("payments.csv") as f:\n    for line in f:\n        n = n + 1', tests: 'check("n", n, 6)', why: '6 lines, but only 5 payments. The header is a line too.', wrong: [{ code: 'n = 0\nwith open("notes.txt") as f:\n    for line in f:\n        n = n + 1', note: 'another file' }] } },

    { id: 's27-e2', skill: 'files', level: 'guided', title: 'One column',
      prompt: `Read [[payments.csv]] and collect the [[reference]] of every payment that is **not** completed, in the list [[open_refs]].`,
      starter: `import csv

open_refs = []
with open("payments.csv") as f:
    for row in csv.DictReader(f):
        if ____:
            open_refs.append(____)
print(open_refs)`,
      solution: `import csv

open_refs = []
with open("payments.csv") as f:
    for row in csv.DictReader(f):
        if row["status"] != "completed":
            open_refs.append(row["reference"])
print(open_refs)`,
      tests: 'check("open_refs", open_refs, ["PAY-3", "PAY-4"])',
      hints: ['Each row is a dictionary. Which key do you need for the condition, and which one for the list?', 'Compare row["status"] with !=, and append row["reference"].', 'CODE\n        if row["status"] != "…":\n            open_refs.append(row["…"])'],
      why: 'DictReader takes the column names from the first line. If somebody adds a column in the middle, your code still works.',
      wrong: [{ code: 'import csv\nopen_refs = []\nwith open("payments.csv") as f:\n    for row in csv.DictReader(f):\n        if row["status"] == "failed":\n            open_refs.append(row["reference"])', note: 'forgets the pending one' }],
      similar: { prompt: 'From [[targets.csv]], collect the names of the teams in the list [[teams]], in capital letters. [[text.upper()]] gives capital letters.', starter: '', solution: 'import csv\n\nteams = []\nwith open("targets.csv") as f:\n    for row in csv.DictReader(f):\n        teams.append(row["team"].upper())', tests: 'check("teams", teams, ["GROWTH", "PRODUCT", "FINANCE"])', why: 'Every value is text, so you can use .upper() and .strip() on it directly.', wrong: [{ code: 'import csv\nteams = []\nwith open("targets.csv") as f:\n    for row in csv.DictReader(f):\n        teams.append(row["team"])', note: 'not in capital letters' }] } },

    { id: 's27-e3', skill: 'files', level: 'fix', title: 'Growth missed its target?',
      says: { from: 'Bayu', text: 'A wrong answer without any warning. I will ask every script about this from now on.' },
      prompt: `This script lists the teams that reached their target. In the file, growth has a target of 900 and reached 1,100. But the script says that growth missed it, and that product, with 950 of 1,000, reached it.

There is no error message. Find the reason and fix it.`,
      starter: `import csv

reached = []
with open("targets.csv") as f:
    for row in csv.DictReader(f):
        if row["actual"] >= row["target"]:
            reached.append(row["team"])
print(reached)`,
      solution: `import csv

reached = []
with open("targets.csv") as f:
    for row in csv.DictReader(f):
        if int(row["actual"]) >= int(row["target"]):
            reached.append(row["team"])
print(reached)`,
      tests: 'check("reached", reached, ["growth", "finance"])',
      hints: ['Print type(row["actual"]) inside the loop. What do you see?', 'Text is compared letter by letter, so "1100" comes before "900". Turn both sides into numbers.', 'CODE\n        if int(row["actual"]) >= …:'],
      why: 'This is the most dangerous kind of mistake: a wrong answer without an error. When a value comes from a file, convert it before you compare or calculate.',
      wrong: [{ code: 'import csv\nreached = []\nwith open("targets.csv") as f:\n    for row in csv.DictReader(f):\n        if row["actual"] <= row["target"]:\n            reached.append(row["team"])\nprint(reached)', note: 'turns the sign around instead' }],
      similar: { prompt: 'This should find the largest **completed** payment in [[payments.csv]], which is 1500000. It finds "600000". Fix it, so that [[largest]] is a number.', starter: 'import csv\n\namounts = []\nwith open("payments.csv") as f:\n    for row in csv.DictReader(f):\n        if row["status"] == "completed":\n            amounts.append(row["amount"])\nlargest = max(amounts)\nprint(largest)', solution: 'import csv\n\namounts = []\nwith open("payments.csv") as f:\n    for row in csv.DictReader(f):\n        if row["status"] == "completed":\n            amounts.append(int(row["amount"]))\nlargest = max(amounts)\nprint(largest)', tests: 'check("largest", largest, 1500000)', why: 'In a list of texts, "6…" comes after "1…".', wrong: [{ code: 'import csv\namounts = []\nwith open("payments.csv") as f:\n    for row in csv.DictReader(f):\n        if row["status"] == "completed":\n            amounts.append(row["amount"])\nlargest = int(max(amounts))\nprint(largest)', note: 'converts too late' }] } },

    { id: 's27-e4', skill: 'files', level: 'supported', title: 'An empty amount',
      prompt: `Add up **all** amounts in [[payments.csv]], for every status, in [[total]]. One amount is empty. Leave it out of the sum, and count how many are empty in [[empty]].`,
      starter: `import csv

total = 0
empty = 0
`,
      solution: `import csv

total = 0
empty = 0
with open("payments.csv") as f:
    for row in csv.DictReader(f):
        if row["amount"] == "":
            empty = empty + 1
        else:
            total = total + int(row["amount"])`,
      tests: `check("total", total, 2440000)
check("empty", empty, 1)`,
      hints: ['What does an empty value look like when it comes from a CSV file?', 'It is the text "" with nothing between the quotes. Check for it first, and convert only in the else part.', 'CODE\nwith open("payments.csv") as f:\n    for row in csv.DictReader(f):\n        if row["amount"] == "":\n            empty = …\n        else:\n            total = total + int(…)'],
      why: 'Always say what you left out: "Rp2,440,000 from 4 payments, 1 without an amount".',
      wrong: [{ code: 'import csv\ntotal = 0\nempty = 0\nwith open("payments.csv") as f:\n    for row in csv.DictReader(f):\n        if row["status"] != "completed":\n            empty = empty + 1\n        else:\n            total = total + int(row["amount"])', note: 'filters by status' }, { code: 'import csv\ntotal = 0\nempty = 0\nwith open("payments.csv") as f:\n    for row in csv.DictReader(f):\n        total = total + int(row["amount"])', note: 'stops at the empty amount', error: true }],
      similar: { prompt: 'The practice file [[deposits.csv]] has a column [[method]] that is sometimes empty. Count the empty ones in [[no_method]].', starter: '', solution: 'import csv\n\nno_method = 0\nwith open("deposits.csv") as f:\n    for row in csv.DictReader(f):\n        if row["method"] == "":\n            no_method = no_method + 1\nprint(no_method)', tests: 'check("no_method", no_method, 62)', why: 'The same 62 that you know as NULL from SQL. In the file, they are empty texts.', wrong: [{ code: 'import csv\nno_method = 0\nwith open("deposits.csv") as f:\n    for row in csv.DictReader(f):\n        if row["method"] is None:\n            no_method = no_method + 1', note: 'an empty text is not None' }] } },

    { id: 's27-e5', skill: 'files', level: 'supported', title: 'Write a file',
      prompt: `The totals are ready. Write them to [[summary.csv]], with the header [[method,total]] and one line for each method.`,
      starter: `import csv

totals = {"e_wallet": 250000, "bank_transfer": 2100000}

`,
      solution: `import csv

totals = {"e_wallet": 250000, "bank_transfer": 2100000}

with open("summary.csv", "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["method", "total"])
    for method, total in totals.items():
        writer.writerow([method, total])`,
      tests: `import os
check("The file summary.csv exists", os.path.exists("summary.csv"), True)
check("Its lines", open("summary.csv").read().split() if os.path.exists("summary.csv") else [], ["method,total", "e_wallet,250000", "bank_transfer,2100000"])`,
      hints: ['Open the file with "w", make a writer, write the header, then one row in each round of a loop.', 'Look at the example in the lesson. The loop goes over totals.items().', 'CODE\nwith open("summary.csv", "w", newline="") as f:\n    writer = csv.writer(f)\n    writer.writerow(["method", "total"])\n    for method, total in totals.items():\n        writer.writerow([…, …])'],
      why: 'Below the result, there is a button to save the file on your laptop. Try to open it in Excel.',
      wrong: [{ code: 'import csv\ntotals = {"e_wallet": 250000, "bank_transfer": 2100000}\nwith open("summary.csv", "w", newline="") as f:\n    writer = csv.writer(f)\n    for method, total in totals.items():\n        writer.writerow([method, total])', note: 'the header is missing' }],
      similar: { prompt: 'Write the three cities to [[cities.csv]], with the header [[city]], one city per line.', starter: 'import csv\n\ncities = ["Jakarta", "Medan", "Bogor"]\n', solution: 'import csv\n\ncities = ["Jakarta", "Medan", "Bogor"]\nwith open("cities.csv", "w", newline="") as f:\n    writer = csv.writer(f)\n    writer.writerow(["city"])\n    for city in cities:\n        writer.writerow([city])', tests: 'import os\ncheck("Its lines", open("cities.csv").read().split() if os.path.exists("cities.csv") else "no file", ["city", "Jakarta", "Medan", "Bogor"])', why: 'writerow always needs a list, also for one value. Without the square brackets, it writes J,a,k,a,r,t,a.', wrong: [{ code: 'import csv\ncities = ["Jakarta", "Medan", "Bogor"]\nwith open("cities.csv", "w", newline="") as f:\n    writer = csv.writer(f)\n    writer.writerow("city")\n    for city in cities:\n        writer.writerow(city)', note: 'commas between the letters' }] } },
  ],

  apply: {
    exercise: { id: 's27-a1', skill: 'files', level: 'independent', title: "Bayu's file",
      says: { from: 'Bayu', text: 'It opened in Excel, and the counts are right. I checked.' },
      prompt: `Read the practice file [[kyc.csv]]. For the rows with the status **rejected**, count each [[reject_reason]] in the dictionary [[counts]].

Then write [[reject_reasons.csv]] with the header [[reason,count]] and one line for each reason.`,
      starter: `import csv

`,
      solution: `import csv

counts = {}
with open("kyc.csv") as f:
    for row in csv.DictReader(f):
        if row["status"] == "rejected":
            reason = row["reject_reason"]
            counts[reason] = counts.get(reason, 0) + 1

with open("reject_reasons.csv", "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["reason", "count"])
    for reason, n in counts.items():
        writer.writerow([reason, n])`,
      tests: `import os
check("counts", counts, {"blurry_photo": 276, "expired_id": 163, "name_mismatch": 139})
lines = open("reject_reasons.csv").read().split() if os.path.exists("reject_reasons.csv") else ["no file"]
check("The header of the file", lines[0], "reason,count")
check("The rows of the file", sorted(lines[1:]), ["blurry_photo,276", "expired_id,163", "name_mismatch,139"])`,
      hints: ['Two parts: read and count, then write. Finish and check the first part before you start the second.', 'Part 1 is the counting pattern from session 24 inside a DictReader loop. Part 2 is exercise 5.', 'CODE\ncounts = {}\nwith open("kyc.csv") as f:\n    for row in csv.DictReader(f):\n        if row["status"] == "…":\n            reason = row["…"]\n            counts[reason] = …\n\nwith open("reject_reasons.csv", "w", newline="") as f:\n    …'],
      why: 'Reading 2,916 rows took less than a second. Next month, Bayu gives you a new file, and you press Run.',
      wrong: [{ code: 'import csv\ncounts = {}\nwith open("kyc.csv") as f:\n    for row in csv.DictReader(f):\n        reason = row["reject_reason"]\n        counts[reason] = counts.get(reason, 0) + 1\nwith open("reject_reasons.csv", "w", newline="") as f:\n    writer = csv.writer(f)\n    writer.writerow(["reason", "count"])\n    for reason, n in counts.items():\n        writer.writerow([reason, n])', note: 'the empty reasons of the other rows are counted too' }],
      similar: { prompt: 'Read [[users.csv]] and count the users for each [[device]] in the dictionary [[counts]]. Write [[devices.csv]] with the header [[device,users]].', starter: '', solution: 'import csv\n\ncounts = {}\nwith open("users.csv") as f:\n    for row in csv.DictReader(f):\n        counts[row["device"]] = counts.get(row["device"], 0) + 1\n\nwith open("devices.csv", "w", newline="") as f:\n    writer = csv.writer(f)\n    writer.writerow(["device", "users"])\n    for device, n in counts.items():\n        writer.writerow([device, n])', tests: 'import os\ncheck("counts", counts, {"android": 2125, "ios": 875})\nlines = open("devices.csv").read().split() if os.path.exists("devices.csv") else ["no file"]\ncheck("The file", [lines[0]] + sorted(lines[1:]), ["device,users", "android,2125", "ios,875"])', why: 'Read, count, write: the same skeleton for many small jobs.', wrong: [{ code: 'import csv\ncounts = {}\nwith open("users.csv") as f:\n    for row in csv.DictReader(f):\n        counts[row["device"]] = counts.get(row["device"], 0) + 1', note: 'no file written' }] } },
    explain: {
      prompt: `Bayu asks: "Excel shows the numbers correctly. Why did your script say 900 is more than 1000?" Explain it in 2 or 3 sentences, without technical words.`,
      model: `A CSV file contains only text, and it does not say which columns are numbers. Excel guesses that for you when it opens the file, but Python does not guess. So my script compared the values like words in a dictionary, where everything that starts with 9 comes after everything that starts with 1, until I told it to read them as numbers.` },
  },

  recall: [
    { id: 's27-r1', skill: 'files', q: 'Which type do values have when you read a CSV file with DictReader?', options: ['Numbers and text', 'Always text', 'It depends on the column'], answer: 1, why: 'Convert them with int() or float().' },
    { id: 's27-r2', skill: 'files', q: 'What is [["90" > "250"]] in Python?', options: ['True', 'False', 'An error'], answer: 0, why: 'Text is compared letter by letter, and 9 comes after 2.' },
    { id: 's27-r3', skill: 'files', q: 'What does [[open("a.csv", "w")]] do if the file already exists?', options: ['Adds to it', 'Replaces it', 'Stops with an error'], answer: 1, why: 'So never use "w" with the name of your original file.' },
    { id: 's27-r4', skill: 'files', q: 'What does [[int("")]] do?', options: ['Gives 0', 'Gives None', 'Stops with an error'], answer: 2, why: 'Check for the empty text first.' },
    { id: 's27-r5', skill: 'files', q: 'Why use "with open(…)"?', options: ['It is faster', 'It closes the file afterwards', 'It turns text into numbers'], answer: 1, why: 'A file that stays open can block other programs, or lose the last lines.' },
  ],

  facts: [
    { sql: 'SELECT count(*) FROM kyc', is: 2916 },
    { sql: "SELECT count(*) FROM deposits WHERE method IS NULL", is: 62 },
    { sql: "SELECT count(*) FROM kyc WHERE reject_reason = 'blurry_photo'", is: 276 },
  ],

  cheats: [
    { title: 'Read a CSV file', code: 'import csv\nwith open("payments.csv") as f:\n    for row in csv.DictReader(f):\n        amount = int(row["amount"])', note: 'Every value is text. Convert it before you compare or calculate.' },
    { title: 'Write a CSV file', code: 'with open("result.csv", "w", newline="") as f:\n    writer = csv.writer(f)\n    writer.writerow(["method", "total"])\n    writer.writerow(["e_wallet", 250000])', note: '"w" replaces a file with the same name.' },
  ],
});
