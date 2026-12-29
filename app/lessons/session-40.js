// Session 40: a test. You can edit this file in Notepad. "session" says where each topic was taught.
lesson({
  id: 40, kind: 'test', lang: 'python',
  title: 'Review and test 8',
  goal: 'check what stuck from sessions 36 to 39, together with skills from the whole course.',

  files: {
    'cabang.csv': `Laporan cabang
Dicetak 05/03/2026
Cabang;Tanggal;Jumlah
Medan;03/02/2026;1.500.000,00
Bogor;04/02/2026;250.000,50
Medan;11/02/2026;700.000,00
Total;;2.450.000,50
`,
    'shops.html': `<html><body>
<div class="shop"><b class="title">Toko Satu</b><i class="price">Rp12.000</i></div>
<div class="shop"><b class="title">Toko Dua</b><i class="price">Rp9.500</i></div>
<div class="shop"><b class="title">Toko Tiga</b></div>
</body></html>
`,
  },
  setup: `import requests
ORDERS = [{"id": i, "city": ["Medan", "Bogor"][i % 2], "amount": 10000 * i} for i in range(1, 13)]

def api(path, params, headers):
    if path != "/orders":
        return 404, {}, {"error": "not found"}
    if headers.get("authorization") != "Bearer test-key":
        return 401, {}, {"error": "missing or wrong key"}
    page = int(params.get("page", 1))
    return 200, {}, {"total": len(ORDERS), "next_page": page + 1 if page * 5 < len(ORDERS) else None, "orders": ORDERS[(page - 1) * 5: page * 5]}

web.site("api.toko.test", api)`,

  story: { from: 'Maya', role: 'Growth', text: 'Next week we answer the big question: should the deposit-reminder push go to every new user? You will do it from the first request to the last page. This test shows if your tools are ready.' },

  review: [
    { type: 'text', md: `**Getting data: what can go wrong without an error**

- **CSV and Excel**: a total row that is counted, dots read as decimals, day and month mixed up
- **APIs**: only the first page
- **Scripts**: a file that is saved without a check
- **Web pages**: a new layout, and a column that is suddenly empty

The cure is always the same: compare with a number that you know, before you use the result.` },
    { type: 'text', md: `**Skeletons to remember**

CODE
# an Indonesian file
pd.read_csv("x.csv", sep=";", skiprows=2, thousands=".", decimal=",")

# all pages of an API
page = 1
while page is not None:
    r = requests.get(url, params={"page": page}, headers=headers, timeout=10)
    r.raise_for_status()
    rows.extend(r.json()["data"])
    page = r.json()["next_page"]

# SQL from Python
df = duckdb.sql("SELECT * FROM 'users.csv'").df()` },
    { type: 'whatif', title: 'you load the file with other rules?', lang: 'python',
      ask: 'The bank says that the total is 2,450,000.50. Which rules give this number?',
      template: `import pandas as pd
df = pd.read_csv("cabang.csv", sep=";", skiprows=2{{n}})
{{t}}
print(df["Jumlah"].tolist())
print("Sum:", df["Jumlah"].sum())`,
      controls: [
        { name: 'n', label: 'Numbers', type: 'choice', value: ', thousands=".", decimal=","', options: [{ label: 'Indonesian rules', value: ', thousands=".", decimal=","' }, { label: 'no rules', value: '' }] },
        { name: 't', label: 'Total row', type: 'choice', value: 'df = df[df["Cabang"] != "Total"]', options: [{ label: 'removed', value: 'df = df[df["Cabang"] != "Total"]' }, { label: 'still there', value: '# nothing removed' }] },
      ] },
  ],

  test: [
    { id: 't40-1', skill: 'files', session: 36, title: 'Load the branch report',
      prompt: 'Load [[cabang.csv]] (open "Look at cabang.csv" first). Remove the total row, turn [[Tanggal]] into a real date (day first), and save the table as [[df]].',
      starter: 'import pandas as pd\n', solution: 'import pandas as pd\ndf = pd.read_csv("cabang.csv", sep=";", skiprows=2, thousands=".", decimal=",")\ndf = df[df["Cabang"] != "Total"].copy()\ndf["Tanggal"] = pd.to_datetime(df["Tanggal"], format="%d/%m/%Y")', table: 'df', why: 'Separator, lines above the header, number format, total row, date format: five small rules.',
      wrong: [{ code: 'import pandas as pd\ndf = pd.read_csv("cabang.csv", sep=";", skiprows=2, thousands=".", decimal=",")\ndf = df[df["Cabang"] != "Total"].copy()\ndf["Tanggal"] = pd.to_datetime(df["Tanggal"], format="%m/%d/%Y")', note: 'day and month are mixed up' }] },
    { id: 't40-2', skill: 'files', session: 36, title: 'What happened to the number?', lang: 'choose',
      prompt: 'A file contains 1.204 and means one thousand two hundred four. You load it with [[pd.read_csv("x.csv")]] and nothing else. What do you get?',
      options: ['1204', '1.204, a little more than one', 'An error', 'A missing value'], solution: '1', why: 'pandas reads the dot as a decimal point and does not warn you. You need thousands=".".', wrong: [{ code: '0', note: 'trusts pandas to know' }] },
    { id: 't40-3', skill: 'apis', session: 37, title: 'Fix: only the first page',
      prompt: 'This collects orders from an API, but only 5 of 12. Fix it, so that [[rows]] has all of them.',
      starter: 'import requests\n\nurl = "https://api.toko.test/orders"\nheaders = {"Authorization": "Bearer test-key"}\nr = requests.get(url, params={"page": 1}, headers=headers, timeout=10)\nr.raise_for_status()\nrows = r.json()["orders"]\nprint(len(rows), "of", r.json()["total"])', solution: 'import requests\n\nurl = "https://api.toko.test/orders"\nheaders = {"Authorization": "Bearer test-key"}\nrows = []\npage = 1\nwhile page is not None:\n    r = requests.get(url, params={"page": page}, headers=headers, timeout=10)\n    r.raise_for_status()\n    rows.extend(r.json()["orders"])\n    page = r.json()["next_page"]\nprint(len(rows), "of", r.json()["total"])', table: 'rows', why: 'Go on until next_page is None.',
      wrong: [{ code: 'import requests\nurl = "https://api.toko.test/orders"\nheaders = {"Authorization": "Bearer test-key"}\nrows = []\nfor page in [1, 2]:\n    rows.extend(requests.get(url, params={"page": page}, headers=headers).json()["orders"])', note: 'one page is missing' }] },
    { id: 't40-4', skill: 'apis', session: 37, title: 'Read the status', lang: 'choose',
      prompt: 'Your script worked yesterday. Today, every request gives the status code **401**. What do you check first?',
      options: ['The spelling of the address', 'Your key: is it still valid, and is it sent?', 'How fast you send requests', 'The internet connection'], solution: '1', why: '401 means that the other side does not know who you are. A wrong address gives 404, and too many requests give 429.', wrong: [{ code: '0', note: 'that would be 404' }] },
    { id: 't40-5', skill: 'apis', session: 37, title: 'Into the JSON',
      prompt: 'Save the **total** of the amounts in this answer as [[total]], and the name of the shop as [[shop]].',
      starter: 'import json\n\ntext = \'{"shop": {"name": "Toko Satu"}, "sales": [{"amount": 500}, {"amount": 120}, {"amount": 80}]}\'\nanswer = json.loads(text)\n', solution: 'import json\n\ntext = \'{"shop": {"name": "Toko Satu"}, "sales": [{"amount": 500}, {"amount": 120}, {"amount": 80}]}\'\nanswer = json.loads(text)\nshop = answer["shop"]["name"]\ntotal = 0\nfor s in answer["sales"]:\n    total = total + s["amount"]', tests: 'check("shop", shop, "Toko Satu")\ncheck("total", total, 700)', why: 'A dictionary in a dictionary, and a list of dictionaries.',
      wrong: [{ code: 'import json\nanswer = json.loads(\'{"shop": {"name": "Toko Satu"}, "sales": [{"amount": 500}, {"amount": 120}, {"amount": 80}]}\')\nshop = answer["shop"]\ntotal = answer["sales"][0]["amount"]', note: 'only the first amount' }] },
    { id: 't40-6', skill: 'files', session: 38, title: 'A script that checks',
      prompt: 'With SQL from Python, get [[reference]] and [[amount]] of the completed **USD** deposits, each reference once, as [[df]]. Add an assert that no [[reference]] is duplicated. Then save it as [[usd.csv]].',
      starter: 'import duckdb\n', solution: 'import duckdb\n\ndf = duckdb.sql("""\nSELECT DISTINCT reference, amount\nFROM \'deposits.csv\'\nWHERE status = \'completed\' AND currency = \'USD\'\n""").df()\nassert not df["reference"].duplicated().any(), "Duplicates"\ndf.to_csv("usd.csv", index=False)', table: 'df', tests: 'import os\ncheck("The file usd.csv exists", os.path.exists("usd.csv"), True)\ncheck("It has an assert line", any(l.strip().startswith("assert") for l in _code.split("\\n")), True)', why: 'Get, check, save.',
      wrong: [{ code: 'import duckdb\ndf = duckdb.sql("SELECT DISTINCT reference, amount FROM \'deposits.csv\' WHERE status = \'completed\' AND currency = \'USD\'").df()\ndf.to_csv("usd.csv", index=False)', note: 'no check' }] },
    { id: 't40-7', skill: 'scraping', session: 39, title: 'Read a page',
      prompt: 'From [[shops.html]], make a table [[shops]] with [[title]] and [[price]] (a number, such as 12000). One shop has no price: it must be in the table, with a missing price.',
      starter: 'from bs4 import BeautifulSoup\nimport pandas as pd\n\npage = BeautifulSoup(open("shops.html").read(), "html.parser")\n', solution: 'from bs4 import BeautifulSoup\nimport pandas as pd\n\npage = BeautifulSoup(open("shops.html").read(), "html.parser")\nrows = []\nfor card in page.select(".shop"):\n    tag = card.select_one(".price")\n    price = None\n    if tag is not None:\n        price = int(tag.text.replace("Rp", "").replace(".", ""))\n    rows.append({"title": card.select_one(".title").text, "price": price})\nshops = pd.DataFrame(rows)', table: 'shops', why: 'select_one gives None if there is no match. Check for it before you use .text.',
      wrong: [{ code: 'from bs4 import BeautifulSoup\nimport pandas as pd\npage = BeautifulSoup(open("shops.html").read(), "html.parser")\ntitles = [t.text for t in page.select(".title")]\nprices = [int(p.text.replace("Rp", "").replace(".", "")) for p in page.select(".price")]\nshops = pd.DataFrame({"title": titles[:2], "price": prices})', note: 'the shop without a price is gone' }] },
    { id: 't40-8', skill: 'scraping', session: 39, title: 'The rules', lang: 'choose',
      prompt: 'A colleague wants the names and phone numbers of 500 sellers from a public marketplace, "just for one campaign". What do you say?',
      options: ['Fine, if the script waits 2 seconds between requests', 'Fine, because the page is public', 'Not without asking compliance: this is personal data', 'Fine, if robots.txt does not block the page'], solution: '2', why: 'Names and phone numbers are personal data. Speed and robots.txt do not change that.', wrong: [{ code: '1', note: 'public is not the same as free to collect' }] },
    { id: 't40-9', skill: 'pandasmerge', session: 32, title: 'Mixed: a merge that must not multiply',
      prompt: 'Add the [[currency]] of the instrument to each trade ([[instruments.csv]], key [[instrument_id]]), and check with [[validate]]. Then save the number of trades for each [[currency]] as [[result]], with [[currency]] and [[trades]].',
      starter: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\ninstruments = pd.read_csv("instruments.csv")\n', solution: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\ninstruments = pd.read_csv("instruments.csv")\nboth = trades.merge(instruments[["instrument_id", "currency"]], on="instrument_id", how="left", validate="many_to_one")\nresult = both.groupby("currency", as_index=False, dropna=False).agg(trades=("trade_id", "size"))', table: 'result', tests: 'check("It uses validate", "validate=" in _code.replace(" ", ""), True)', why: 'Many trades, one instrument.',
      wrong: [{ code: 'import pandas as pd\ntrades = pd.read_csv("trades.csv")\ninstruments = pd.read_csv("instruments.csv")\nboth = trades.merge(instruments, on="instrument_id", how="left")\nresult = both.groupby("currency", as_index=False).agg(trades=("trade_id", "size"))', note: 'without validate' }] },
    { id: 't40-10', skill: 'dates', session: 33, title: 'Mixed: fix the day',
      prompt: '[[opened_at]] is in **UTC**, so this counts the opened pushes for each day in UTC. Fix it, so that [[day]] is the day in **Jakarta**. Keep the names.',
      starter: 'import pandas as pd\nsends = pd.read_csv("push_sends.csv", parse_dates=["opened_at"])\n\nopened = sends.dropna(subset=["opened_at"]).copy()\nopened["day"] = opened["opened_at"].dt.strftime("%Y-%m-%d")\nresult = opened.groupby("day", as_index=False).agg(opens=("send_id", "size"))\nresult', solution: 'import pandas as pd\nsends = pd.read_csv("push_sends.csv", parse_dates=["opened_at"])\n\nopened = sends.dropna(subset=["opened_at"]).copy()\nlocal = opened["opened_at"].dt.tz_localize("UTC").dt.tz_convert("Asia/Jakarta")\nopened["day"] = local.dt.strftime("%Y-%m-%d")\nresult = opened.groupby("day", as_index=False).agg(opens=("send_id", "size"))\nresult', table: 'result', why: 'Label as UTC, convert, then take the day.',
      wrong: [{ code: 'import pandas as pd\nsends = pd.read_csv("push_sends.csv", parse_dates=["opened_at"])\nopened = sends.dropna(subset=["opened_at"]).copy()\nlocal = opened["opened_at"].dt.tz_localize("Asia/Jakarta")\nopened["day"] = local.dt.strftime("%Y-%m-%d")\nresult = opened.groupby("day", as_index=False).agg(opens=("send_id", "size"))', note: 'the clock does not move' }] },
    { id: 't40-11', skill: 'window', session: 13, lang: 'sql', title: 'Mixed: SQL',
      prompt: 'Write **SQL**: for each user, the **first completed** deposit. Show [[user_id]], [[deposit_id]] and [[amount]]. If two have the same [[created_at]], take the smaller [[deposit_id]].',
      starter: '', solution: "SELECT user_id, deposit_id, amount\nFROM deposits\nWHERE status = 'completed'\nQUALIFY ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at, deposit_id) = 1", why: 'Filter first, number the rows of each user, keep number 1.',
      wrong: [{ code: 'SELECT user_id, deposit_id, amount FROM deposits QUALIFY ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at, deposit_id) = 1', note: 'failed deposits count too' }] },
  ],
  recall: [],
  facts: [
    { py: 'import pandas as pd\nd = pd.read_csv("cabang.csv", sep=";", skiprows=2, thousands=".", decimal=",")\nfloat(d[d["Cabang"] != "Total"]["Jumlah"].sum())', is: 2450000.5 },
  ],
  cheats: [],
});
