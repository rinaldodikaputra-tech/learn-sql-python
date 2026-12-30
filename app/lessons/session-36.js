// Session 36. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Python code stands between ` marks. Keep the spaces at the start of each line: Python needs them.
lesson({
  id: 36, lang: 'python',
  title: 'Messy CSV and Excel files',
  case: 'A morning of copy and paste',
  goal: 'load files that people made by hand, and turn them into a table that you can trust.',

  files: {
    'bank.csv': `Bank Nusa - Transaction report
Printed: 02/03/2026

Tanggal;Keterangan;Jumlah
01/02/2026;Setoran PAY-A1;1.250.000,00
02/02/2026;Setoran PAY-A2;300.000,50
03/02/2026;Biaya admin;-6.500,00
05/02/2026;Setoran PAY-A3;2.000.000,00
Total;;3.543.500,50
`,
    'partner.csv': `Partner list March
name;joined;users;payout
Merpati;15/01/2026;1.204;3.612.000
Elang;03/02/2026;87;261.000
Kutilang;28/02/2026;2.310;6.930.000
`,
    'us.csv': `date,amount
02/01/2026,"1,250.75"
02/03/2026,"980.00"
`,
  },
  // Makes the Excel file partner_report.xlsx: a cover sheet, a sheet with the header on row 3, and one more sheet.
  setup: `import openpyxl
wb = openpyxl.Workbook()
ws = wb.active
ws.title = "Cover"
ws["A1"] = "Partner report 2026"
ws["A2"] = "Please use the other sheets"
for name, rows in {
    "Feb": [("Merpati", 410, 1230000), ("Elang", 52, 156000), ("Kutilang", 790, 2370000)],
    "Mar": [("Merpati", 1204, 3612000), ("Elang", 87, 261000), ("Kutilang", 2310, 6930000), ("Merak", 5, None)],
}.items():
    ws = wb.create_sheet(name)
    ws.append(["Report for " + name])
    ws.append([])
    ws.append(["Partner", "New users", "Payout"])
    for r in rows:
        ws.append(list(r))
    ws.append(["Total", sum(r[1] for r in rows), sum(r[2] or 0 for r in rows)])
wb.save("partner_report.xlsx")`,

  story: {
    from: 'Sari', role: 'Finance',
    text: 'The bank sends a CSV file, and our partners send an Excel file with a nice cover page. Nice for people, not for you. Every month I spend a morning on copying them into one sheet.',
    thanks: 'The partners said yes to your rules. One of them even said thank you.',
  },

  learn: [
    { type: 'text', md: `Files from a system are usually tidy. Files that people made are not. This is [[bank.csv]]:

CODE
Bank Nusa - Transaction report
Printed: 02/03/2026

Tanggal;Keterangan;Jumlah
01/02/2026;Setoran PAY-A1;1.250.000,00
02/02/2026;Setoran PAY-A2;300.000,50
03/02/2026;Biaya admin;-6.500,00
05/02/2026;Setoran PAY-A3;2.000.000,00
Total;;3.543.500,50
ENDCODE

Four problems: text above the header, semicolons between the columns, Indonesian numbers, and a total at the bottom.` },
    { type: 'text', md: `**Today's concept: look at the raw text first, then tell pandas the rules.**

CODE
with open("bank.csv") as f:
    print(f.read()[:300])    # the first 300 characters` },
    { type: 'example', title: 'Give pandas the rules', lang: 'python',
      code: `import pandas as pd

bank = pd.read_csv(
    "bank.csv",
    sep=";",
    skiprows=3,
    thousands=".",
    decimal=",",
)
bank = bank[bank["Tanggal"] != "Total"].copy()
bank["Tanggal"] = pd.to_datetime(bank["Tanggal"], format="%d/%m/%Y")

print(bank.dtypes)
bank`,
      steps: [
        ['sep=";"', 'The sign between the columns.'],
        ['skiprows=3', 'Leave out the first 3 lines. The next line is the header.'],
        ['thousands=".", decimal=","', 'In Indonesia, 1.250.000,50 means one million two hundred fifty thousand, and a half.'],
        ['bank["Tanggal"] != "Total"', 'The total is not a transaction. If you keep it, every sum is doubled.'],
        ['format="%d/%m/%Y"', 'Day first. Without it, 02/03 can become 3 February.'],
      ] },
    { type: 'visual', spec: { kind: 'steps', title: 'The total that counts itself',
      code: `import pandas as pd
df = pd.read_csv("partner.csv", sep=";",
    skiprows=1, thousands=".")
a = df["payout"].sum()
df.loc[3] = ["Total", None, 3601, a]
b = df["payout"].sum()
df = df[df["name"] != "Total"]
c = df["payout"].sum()`,
      notes: { 5: 'Now the table has a total row, as many Excel files do.', 6: 'The sum is twice as high.', 8: 'Without the total row, it is right again.' } } },
    { type: 'whatif', title: 'pandas guesses the date?', lang: 'python',
      ask: 'The file says 02/03/2026, and it means 2 March. Which choice reads it wrongly, without any error?',
      template: `import pandas as pd
dates = pd.Series(["02/03/2026", "05/03/2026"])

d = pd.to_datetime(dates{{f}})
print(d.dt.strftime("%d %B %Y").tolist())`,
      controls: [{ name: 'f', label: 'Rule for the date', type: 'choice', value: ', format="%d/%m/%Y"', options: [{ label: 'day first', value: ', format="%d/%m/%Y"' }, { label: 'let pandas guess', value: '' }, { label: 'month first', value: ', format="%m/%d/%Y"' }] }] },
    { type: 'text', md: `**Excel files**

An Excel file (.xlsx) can have several sheets. First see their names:

CODE
pd.ExcelFile("partner_report.xlsx").sheet_names
ENDCODE

Then load one sheet. [[header=2]] says that the header is in row 3, because Python counts from 0:

CODE
mar = pd.read_excel("partner_report.xlsx", sheet_name="Mar", header=2)
ENDCODE

**Saving an Excel file**

CODE
result.to_excel("result.xlsx", index=False)
ENDCODE

[[index=False]] leaves out the row numbers.` },
    { type: 'text', md: `**On your own laptop**

In the Playground, choose Python and then "Open files". You can open a CSV or Excel file from your laptop, and use its name in [[pd.read_csv]] or [[pd.read_excel]]. The file stays in the browser tab. Nothing is uploaded.

Even so, **do not open real company or customer files here** without permission. Use files that you made up, or public data.` },
    { type: 'work', md: `Write the rules of each file into your script, with a comment. When the bank changes its format next year, the script stops or your check fails, and you know at once where to look.` },
  ],

  practice: [
    { id: 's36-e1', skill: 'files', level: 'guided', title: 'The partner file',
      prompt: `Look at [[partner.csv]] (open "Look at partner.csv" below the question). Load it as [[partners]], so that [[users]] and [[payout]] are numbers.`,
      starter: `import pandas as pd

partners = pd.read_csv("partner.csv", sep=____, skiprows=____, thousands=____)
print(partners.dtypes)
partners`,
      solution: `import pandas as pd

partners = pd.read_csv("partner.csv", sep=";", skiprows=1, thousands=".")
print(partners.dtypes)
partners`,
      table: 'partners',
      hints: ['Three questions: which sign separates the columns? How many lines stand above the header? Which sign separates the thousands?', 'A semicolon, one line, and a dot.', 'CODE\npartners = pd.read_csv("partner.csv", sep=";", skiprows=…, thousands="…")'],
      why: 'Always print dtypes after loading. Without the rule for thousands, 1.204 users would be read as 1.2 users, and pandas would not complain.',
      wrong: [{ code: 'import pandas as pd\npartners = pd.read_csv("partner.csv", sep=";", skiprows=1)', note: '1.204 becomes 1.204 and the payout is text' }],
      similar: { prompt: 'Load [[us.csv]] as [[us]]. This one uses commas for thousands and a dot for decimals. [[amount]] must be a number.', starter: 'import pandas as pd\n', solution: 'import pandas as pd\nus = pd.read_csv("us.csv", thousands=",")', table: 'us', why: 'The amounts stand in quotes, so the comma inside does not start a new column.', wrong: [{ code: 'import pandas as pd\nus = pd.read_csv("us.csv", thousands=".", decimal=",")', note: 'the Indonesian rules' }] } },

    { id: 's36-e2', skill: 'files', level: 'supported', title: 'One sheet from Excel',
      prompt: `Load the sheet [[Mar]] from [[partner_report.xlsx]]. The header is in **row 3**, and the last row is a total. Save the table **without the total row** as [[mar]].`,
      starter: `import pandas as pd

mar = pd.read_excel("partner_report.xlsx", sheet_name=____, header=____)
mar = mar[____]
mar`,
      solution: `import pandas as pd

mar = pd.read_excel("partner_report.xlsx", sheet_name="Mar", header=2)
mar = mar[mar["Partner"] != "Total"]
mar`,
      table: 'mar',
      hints: ['Python counts from 0. Which number is row 3?', 'header=2. Then keep the rows where the column Partner is not "Total".', 'CODE\nmar = pd.read_excel("partner_report.xlsx", sheet_name="Mar", header=2)\nmar = mar[mar["Partner"] != "…"]'],
      why: 'Merak has no payout yet, so the value is missing. Ask the partner team, and do not fill in 0.',
      wrong: [{ code: 'import pandas as pd\nmar = pd.read_excel("partner_report.xlsx", sheet_name="Mar", header=2)', note: 'the total row is still there' }, { code: 'import pandas as pd\nmar = pd.read_excel("partner_report.xlsx", sheet_name="Mar", header=2).dropna()\nmar = mar[mar["Partner"] != "Total"]', note: 'loses the partner without a payout' }],
      similar: { prompt: 'Save the names of all the sheets as the list [[names]]. Then load the sheet [[Feb]] without its total row as [[feb]].', starter: 'import pandas as pd\n', solution: 'import pandas as pd\nnames = pd.ExcelFile("partner_report.xlsx").sheet_names\nfeb = pd.read_excel("partner_report.xlsx", sheet_name="Feb", header=2)\nfeb = feb[feb["Partner"] != "Total"]', table: 'feb', tests: 'check("names", list(names), ["Cover", "Feb", "Mar"])', why: 'Without sheet_name, pandas reads the first sheet, and that is only the cover.', wrong: [{ code: 'import pandas as pd\nnames = pd.ExcelFile("partner_report.xlsx").sheet_names\nfeb = pd.read_excel("partner_report.xlsx", sheet_name="Feb", header=2)', note: 'the total row is still there' }] } },

    { id: 's36-e3', skill: 'files', level: 'fix', title: 'Twice as much money',
      says: { from: 'Sari', text: 'The total row was counted as a payment? I would never have looked there.' },
      prompt: `This script adds up [[bank.csv]]. The result should be Rp3,543,500.50, the total that the bank printed at the bottom, but the script says Rp7,087,001.

Also, the first date became **2 January** and not 1 February. Fix both. Keep the names [[bank]] and [[total]].`,
      starter: `import pandas as pd

bank = pd.read_csv("bank.csv", sep=";", skiprows=3, thousands=".", decimal=",")
bank["Tanggal"] = pd.to_datetime(bank["Tanggal"], format="%m/%d/%Y", errors="coerce")
total = bank["Jumlah"].sum()
print(f"Rp{total:,.2f}")
bank`,
      solution: `import pandas as pd

bank = pd.read_csv("bank.csv", sep=";", skiprows=3, thousands=".", decimal=",")
bank = bank[bank["Tanggal"] != "Total"].copy()
bank["Tanggal"] = pd.to_datetime(bank["Tanggal"], format="%d/%m/%Y")
total = bank["Jumlah"].sum()
print(f"Rp{total:,.2f}")
bank`,
      table: 'bank',
      tests: 'check("total", float(total), 3543500.5)',
      hints: ['Look at the last row of the table. Then compare the format of the date with the raw file.', 'Remove the total row before you convert the dates. In the format, the day must come first.', 'CODE\nbank = bank[bank["Tanggal"] != "…"].copy()\nbank["Tanggal"] = pd.to_datetime(bank["Tanggal"], format="%d/…/%Y")'],
      why: 'errors="coerce" hid the problem: "Total" is not a date and quietly became missing. Use it only when you count the missing values afterwards. The total from the bank is also a free check for your sum.',
      wrong: [{ code: 'import pandas as pd\nbank = pd.read_csv("bank.csv", sep=";", skiprows=3, thousands=".", decimal=",")\nbank["Tanggal"] = pd.to_datetime(bank["Tanggal"], format="%m/%d/%Y", errors="coerce")\nbank = bank.dropna(subset=["Tanggal"])\ntotal = bank["Jumlah"].sum()', note: 'the dates are still month first' }],
      similar: { prompt: 'In [[partner.csv]], the dates are day first. This code lets pandas read them as month first and loses two of them. Fix it, so that [[joined]] is right for all three partners. Keep the name [[partners]].', starter: 'import pandas as pd\npartners = pd.read_csv("partner.csv", sep=";", skiprows=1, thousands=".")\npartners["joined"] = pd.to_datetime(partners["joined"], format="%m/%d/%Y", errors="coerce")\npartners', solution: 'import pandas as pd\npartners = pd.read_csv("partner.csv", sep=";", skiprows=1, thousands=".")\npartners["joined"] = pd.to_datetime(partners["joined"], format="%d/%m/%Y")\npartners', table: 'partners', why: 'There is no month 15, so 15/01 became missing. But 03/02 was read as 2 March, which is worse: it looks fine.', wrong: [{ code: 'import pandas as pd\npartners = pd.read_csv("partner.csv", sep=";", skiprows=1, thousands=".")', note: 'the dates are still text' }] } },

    { id: 's36-e4', skill: 'files', level: 'supported', title: 'Two sheets, one table',
      prompt: `Put [[Feb]] and [[Mar]] under each other in one table, with a column [[month]] ("Feb" or "Mar") and without the total rows. Save it as [[both]].

[[pd.concat([a, b])]] stacks tables with the same columns, like UNION ALL.`,
      starter: `import pandas as pd

parts = []
for month in ["Feb", "Mar"]:
    df = pd.read_excel("partner_report.xlsx", sheet_name=____, header=2)
    
both = pd.concat(parts)
both`,
      solution: `import pandas as pd

parts = []
for month in ["Feb", "Mar"]:
    df = pd.read_excel("partner_report.xlsx", sheet_name=month, header=2)
    df = df[df["Partner"] != "Total"].copy()
    df["month"] = month
    parts.append(df)
both = pd.concat(parts)
both`,
      table: 'both',
      hints: ['What must happen to each sheet before it goes into the list parts?', 'In the loop: load the sheet, remove the total, add the column month, append to parts.', 'CODE\n    df = pd.read_excel("partner_report.xlsx", sheet_name=month, header=2)\n    df = df[df["Partner"] != "Total"].copy()\n    df["month"] = …\n    parts.append(…)'],
      why: 'With 12 sheets, only the list in the first line gets longer. Without the column month, you could not tell the rows apart any more.',
      wrong: [{ code: 'import pandas as pd\nparts = []\nfor month in ["Feb", "Mar"]:\n    df = pd.read_excel("partner_report.xlsx", sheet_name=month, header=2)\n    df["month"] = month\n    parts.append(df)\nboth = pd.concat(parts)', note: 'the total rows are included' }],
      similar: { prompt: 'Stack the two tables, and add a column [[source]] with "app" or "web". Save the result as [[all_rows]].', starter: 'import pandas as pd\napp = pd.DataFrame({"user_id": [1, 2], "amount": [100, 250]})\nweb = pd.DataFrame({"user_id": [3], "amount": [80]})\n', solution: 'import pandas as pd\napp = pd.DataFrame({"user_id": [1, 2], "amount": [100, 250]})\nweb = pd.DataFrame({"user_id": [3], "amount": [80]})\napp["source"] = "app"\nweb["source"] = "web"\nall_rows = pd.concat([app, web])', table: 'all_rows', why: 'One value for a whole column is enough: pandas repeats it.', wrong: [{ code: 'import pandas as pd\napp = pd.DataFrame({"user_id": [1, 2], "amount": [100, 250]})\nweb = pd.DataFrame({"user_id": [3], "amount": [80]})\nall_rows = app.merge(web, on="user_id", how="outer")', note: 'a merge puts them side by side' }] } },
  ],

  apply: {
    exercise: { id: 's36-a1', skill: 'files', level: 'independent', title: "Sari's free morning",
      says: { from: 'Sari', text: 'Three match and one needs a phone call. My morning is free again.' },
      prompt: `Compare the payouts in the partner's **CSV** ([[partner.csv]]) with the sheet **Mar** in the **Excel** file.

- Merge both on the partner name. Keep every partner from the Excel file.
- Save [[Partner]], [[payout]] (from the CSV), [[Payout]] (from Excel) and [[same]] (True if both are equal) as [[result]].
- Write [[result]] to [[check_mar.xlsx]] without the row numbers.

Then save the file on your laptop, and open it in Excel.`,
      starter: `import pandas as pd

`,
      solution: `import pandas as pd

csv_file = pd.read_csv("partner.csv", sep=";", skiprows=1, thousands=".")
excel = pd.read_excel("partner_report.xlsx", sheet_name="Mar", header=2)
excel = excel[excel["Partner"] != "Total"]

both = excel.merge(csv_file, left_on="Partner", right_on="name", how="left", validate="one_to_one")
both["same"] = both["payout"] == both["Payout"]
result = both[["Partner", "payout", "Payout", "same"]]
result.to_excel("check_mar.xlsx", index=False)
result`,
      table: 'result',
      tests: `import os, pandas as pd
check("The file check_mar.xlsx exists", os.path.exists("check_mar.xlsx"), True)
check("Its columns", list(pd.read_excel("check_mar.xlsx").columns) if os.path.exists("check_mar.xlsx") else [], ["Partner", "payout", "Payout", "same"])`,
      hints: ['You have loaded both files already, in exercises 1 and 2. What is left?', 'Merge with left_on and right_on, because the names of the keys differ. A comparison of two columns gives True or False for each row.', 'CODE\nboth = excel.merge(csv_file, left_on="Partner", right_on="name", how="left")\nboth["same"] = both["payout"] == both["…"]\nresult = both[[…]]\nresult.to_excel("check_mar.xlsx", index=…)'],
      why: 'Three partners match, and Merak is only in the Excel file, without a payout. This is what Sari needs: not two files, but the one line that needs a phone call.',
      wrong: [{ code: 'import pandas as pd\ncsv_file = pd.read_csv("partner.csv", sep=";", skiprows=1, thousands=".")\nexcel = pd.read_excel("partner_report.xlsx", sheet_name="Mar", header=2)\nboth = excel.merge(csv_file, left_on="Partner", right_on="name")\nboth["same"] = both["payout"] == both["Payout"]\nresult = both[["Partner", "payout", "Payout", "same"]]\nresult.to_excel("check_mar.xlsx", index=False)', note: 'an inner merge hides the missing partner' }],
      similar: { prompt: 'From [[bank.csv]], keep only the deposits (the text in [[Keterangan]] starts with "Setoran": [[.str.startswith("Setoran")]]). Save [[Tanggal]] as a real date, [[Keterangan]] and [[Jumlah]] as [[result]], and write it to [[setoran.csv]] without the row numbers.', starter: 'import pandas as pd\n', solution: 'import pandas as pd\nbank = pd.read_csv("bank.csv", sep=";", skiprows=3, thousands=".", decimal=",")\nbank = bank[bank["Tanggal"] != "Total"]\nresult = bank[bank["Keterangan"].str.startswith("Setoran")].copy()\nresult["Tanggal"] = pd.to_datetime(result["Tanggal"], format="%d/%m/%Y")\nresult.to_csv("setoran.csv", index=False)', table: 'result', tests: 'import os\ncheck("The file setoran.csv exists", os.path.exists("setoran.csv"), True)', why: 'Remove the total row first: its description is empty, and a filter on an empty value stops with an error.', wrong: [{ code: 'import pandas as pd\nbank = pd.read_csv("bank.csv", sep=";", skiprows=3, thousands=".", decimal=",")\nresult = bank[bank["Tanggal"] != "Total"].copy()\nresult["Tanggal"] = pd.to_datetime(result["Tanggal"], format="%d/%m/%Y")\nresult.to_csv("setoran.csv", index=False)', note: 'the bank fee is included' }] } },
    explain: {
      to: 'the partners',
      prompt: `Write a short message to the partners: how should they send the file, so that a script can read it? Give 3 or 4 simple rules, and say why.`,
      model: `Please send the data as one simple table: the column names in the first row, one partner per row, and no total at the bottom. Please write dates as 2026-03-15 and numbers without dots or commas for thousands. Keep the column names and the sheet names the same every month. Then our script can read the file directly, and nobody has to copy numbers by hand, which is where mistakes happen.` },
  },

  recall: [
    { id: 's36-r1', skill: 'files', q: 'What do you do first with an unknown file?', options: ['Load it with pandas', 'Look at the raw text', 'Rename it'], answer: 1, why: 'You see the separator, the header and the number format at once.' },
    { id: 's36-r2', skill: 'files', q: 'A file says 1.204 and means one thousand two hundred four. What do you add?', options: ['[[decimal="."]]', '[[thousands="."]]', '[[sep="."]]'], answer: 1, why: 'Otherwise pandas reads about 1.2.' },
    { id: 's36-r3', skill: 'files', q: 'The header is in row 3 of an Excel sheet. What do you write?', options: ['[[header=3]]', '[[header=2]]', '[[header=1]]'], answer: 1, why: 'Python counts from 0.' },
    { id: 's36-r4', skill: 'files', q: 'Why remove the total row of a file?', options: ['It looks untidy', 'Otherwise your sums count everything twice', 'pandas cannot read it'], answer: 1, why: 'But use its number to check your own sum.' },
    { id: 's36-r5', skill: 'files', q: '03/02/2026 in an Indonesian file. How do you load it safely?', options: ['Let pandas guess', 'With format="%d/%m/%Y"', 'As text'], answer: 1, why: 'A wrong guess gives no error, only a wrong date.' },
  ],

  facts: [
    { py: 'import pandas as pd\nb = pd.read_csv("bank.csv", sep=";", skiprows=3, thousands=".", decimal=",")\nfloat(b[b["Tanggal"] != "Total"]["Jumlah"].sum())', is: 3543500.5 },
    { py: 'import pandas as pd\nb = pd.read_csv("bank.csv", sep=";", skiprows=3, thousands=".", decimal=",")\nfloat(b["Jumlah"].sum())', is: 7087001 },
  ],

  cheats: [
    { title: 'An Indonesian CSV file', code: 'pd.read_csv("bank.csv", sep=";", skiprows=3,\n            thousands=".", decimal=",")\npd.to_datetime(df["Tanggal"], format="%d/%m/%Y")', note: 'Look at the raw text first.' },
    { title: 'Excel', code: 'pd.ExcelFile("report.xlsx").sheet_names\npd.read_excel("report.xlsx", sheet_name="Mar", header=2)\ndf.to_excel("result.xlsx", index=False)', note: 'header=2 is row 3.' },
    { title: 'Stack tables', code: 'both = pd.concat([feb, mar])', note: 'Like UNION ALL. Add a column first that says where each row came from.' },
  ],
});
