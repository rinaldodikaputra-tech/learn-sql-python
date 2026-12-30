// Session 37. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Python code stands between ` marks. Keep the spaces at the start of each line: Python needs them.
lesson({
  id: 37, lang: 'python',
  title: 'JSON and APIs',
  case: 'Only ten payouts?',
  goal: 'ask another system for data, collect every page, and deal with errors, keys and limits.',

  // The practice API. It behaves like a real one, but it lives inside the app and needs no internet.
  setup: `import requests
PAYOUTS = [{"id": i, "partner": ["Merpati", "Elang", "Kutilang"][i % 3], "amount": 50000 * (i % 7 + 1), "status": "failed" if i % 5 == 0 else "paid"} for i in range(1, 24)]
RATES = [{"date": f"2026-03-{d:02d}", "usd": 16200 + 10 * d} for d in range(2, 8)]
last = {"time": -100.0}

def api(path, params, headers):
    if path == "/v1/status":
        return 200, {}, {"status": "ok", "version": "1.4"}
    if path == "/v1/rates":
        return 200, {}, {"base": "IDR", "rates": RATES}
    if path in ("/v1/payouts", "/v1/limited/payouts"):
        if path == "/v1/limited/payouts":
            if headers.get("authorization") != "Bearer demo-key":
                return 401, {}, {"error": "missing or wrong key"}
            if web.clock - last["time"] < 1:
                return 429, {"Retry-After": "1"}, {"error": "too many requests, wait 1 second"}
            last["time"] = web.clock
        page = int(params.get("page", 1))
        part = PAYOUTS[(page - 1) * 10: page * 10]
        return 200, {}, {"page": page, "next_page": page + 1 if page * 10 < len(PAYOUTS) else None, "total": len(PAYOUTS), "data": part}
    if path == "/v1/partners":
        if headers.get("authorization") != "Bearer demo-key":
            return 401, {}, {"error": "missing or wrong key"}
        return 200, {}, {"data": [{"name": "Merpati", "contact": {"city": "Bandung"}}, {"name": "Elang", "contact": {"city": "Medan"}}, {"name": "Kutilang", "contact": None}]}
    return 404, {}, {"error": "not found"}

web.site("api.kancil.test", api)`,

  story: {
    from: 'Tito', role: 'Data team',
    text: 'Our partners stopped sending files. Now there is an API with all the payouts. Last week somebody pulled the data and reported ten payouts. There were more than twenty.',
    thanks: 'Good answer. A result that looks complete is the hardest one to doubt.',
  },

  learn: [
    { type: 'text', md: `An **API** is a door for programs. A person opens a web page. A program sends a **request** to an address and gets data back, the **response**.

The data usually comes as **JSON**: text that looks almost like Python lists and dictionaries.

CODE
{
  "page": 1,
  "next_page": 2,
  "data": [
    {"id": 1, "partner": "Elang", "amount": 100000},
    {"id": 2, "partner": "Kutilang", "amount": 150000}
  ]
}
ENDCODE

In Python this becomes a dictionary, and [[answer["data"][0]["partner"]]] is "Elang". Read it from left to right: take data, then the first item, then its partner.` },
    { type: 'example', title: 'One request', lang: 'python',
      code: `import requests

url = "https://api.kancil.test/v1/payouts"
r = requests.get(url, params={"page": 1}, timeout=10)

print(r.status_code)
r.raise_for_status()

answer = r.json()
print(answer.keys())
print(answer["total"], "payouts in total")
print(len(answer["data"]), "on this page")`,
      steps: [
        ['requests.get(url, …)', 'Send a request. This practice API lives inside the app, so it works offline.'],
        ['params={"page": 1}', 'Extra wishes. They end up in the address: …/payouts?page=1'],
        ['timeout=10', 'Give up after 10 seconds. Without it, a script can wait forever.'],
        ['r.status_code', 'A number that says how it went. 200 means OK.'],
        ['r.raise_for_status()', 'Stop with an error if it did not go well.'],
        ['r.json()', 'Turn the JSON text into dictionaries and lists.'],
      ] },
    { type: 'terms', items: [
      ['200', 'OK'],
      ['401 or 403', 'Your key is missing or wrong, or you are not allowed to see this.'],
      ['404', 'This address does not exist.'],
      ['429', 'Too many requests. Wait, and go more slowly.'],
      ['500 and above', 'Something is broken on their side. Try again later.'],
    ] },
    { type: 'text', md: `**Today's concept: pages**

An API rarely gives everything at once. It sends page 1 and tells you where the next page is. You ask again and again, until there is no next page. If you stop after the first one, you get no error, only too little data.` },
    { type: 'visual', spec: { kind: 'steps', title: 'Ask until there is no next page',
      code: `import requests
url = "https://api.kancil.test/v1/payouts"
n = 0
page = 1
while page is not None:
    r = requests.get(f"{url}?page={page}")
    n = n + len(r.json()["data"])
    page = r.json()["next_page"]
print(n)`,
      notes: { 5: 'while repeats the indented lines as long as the condition is true.', 8: 'The API tells us which page comes next. On the last page, it says None.' } } },
    { type: 'whatif', title: 'the request is different?', lang: 'python',
      ask: 'Which address and which key give 200? What do the other codes tell you?',
      template: `import requests

url = "https://api.kancil.test/v1/{{p}}"
r = requests.get(url, headers={{k}})
print(r.status_code)
print(r.text[:80])`,
      controls: [
        { name: 'p', label: 'Address', type: 'choice', value: 'status', options: [{ label: '/v1/status', value: 'status' }, { label: '/v1/partners', value: 'partners' }, { label: '/v1/partner (typing mistake)', value: 'partner' }] },
        { name: 'k', label: 'Key', type: 'choice', value: '{}', options: [{ label: 'no key', value: '{}' }, { label: 'demo-key', value: '{"Authorization": "Bearer demo-key"}' }, { label: 'wrong key', value: '{"Authorization": "Bearer abc"}' }] },
      ] },
    { type: 'text', md: `**Keys**

Many APIs want to know who is asking. You get a **key**, a kind of password, and send it in the **headers** of your request:

CODE
headers = {"Authorization": "Bearer demo-key"}
r = requests.get(url, headers=headers, timeout=10)
ENDCODE

Treat a real key like a password: never put it into a chat, an email, a screenshot, or a script that you share. Ask your data team where keys are kept.

**Limits**

A **rate limit** says how often you may ask, for example once per second. Wait between requests: [[time.sleep(1)]]. In this app, the waiting is only simulated, so you do not lose time.` },
    { type: 'work', md: `Compare what you collected with the number that the API itself reports, such as "total". It costs one line, and it catches the most common API mistake.` },
  ],

  practice: [
    { id: 's37-e1', skill: 'apis', level: 'guided', title: 'Find your way in JSON',
      prompt: `This text came from an API. Turn it into Python with [[json.loads]], and save:

- [[city]]: the city of the user
- [[first_amount]]: the amount of the first deposit
- [[n]]: the number of deposits`,
      starter: `import json

text = '{"user": {"id": 7, "city": "Medan"}, "deposits": [{"amount": 500000}, {"amount": 200000}]}'
answer = json.loads(text)

city = answer["user"][____]
first_amount = answer["deposits"][____][____]
n = ____`,
      solution: `import json

text = '{"user": {"id": 7, "city": "Medan"}, "deposits": [{"amount": 500000}, {"amount": 200000}]}'
answer = json.loads(text)

city = answer["user"]["city"]
first_amount = answer["deposits"][0]["amount"]
n = len(answer["deposits"])`,
      tests: `check("city", city, "Medan")
check("first_amount", first_amount, 500000)
check("n", n, 2)`,
      hints: ['Curly brackets are dictionaries: use a key. Square brackets are lists: use a position.', 'answer["user"] is a dictionary, and answer["deposits"] is a list. The first item of a list has position 0.', 'CODE\ncity = answer["user"]["city"]\nfirst_amount = answer["deposits"][0]["…"]\nn = len(answer["…"])'],
      why: 'When you get lost, print one level at a time: first answer.keys(), then the next part.',
      wrong: [{ code: 'import json\ntext = \'{"user": {"id": 7, "city": "Medan"}, "deposits": [{"amount": 500000}, {"amount": 200000}]}\'\nanswer = json.loads(text)\ncity = answer["user"]["city"]\nfirst_amount = answer["deposits"][1]["amount"]\nn = len(answer)', note: 'the second deposit, and the number of keys' }],
      similar: { prompt: 'Save the name of the **last** partner as [[last_name]], and its city as [[last_city]].', starter: 'import json\n\ntext = \'{"partners": [{"name": "Elang", "place": {"city": "Medan"}}, {"name": "Merpati", "place": {"city": "Bandung"}}]}\'\nanswer = json.loads(text)\n', solution: 'import json\n\ntext = \'{"partners": [{"name": "Elang", "place": {"city": "Medan"}}, {"name": "Merpati", "place": {"city": "Bandung"}}]}\'\nanswer = json.loads(text)\nlast = answer["partners"][-1]\nlast_name = last["name"]\nlast_city = last["place"]["city"]', tests: 'check("last_name", last_name, "Merpati")\ncheck("last_city", last_city, "Bandung")', why: 'Give the part in the middle a name. It makes the rest shorter.', wrong: [{ code: 'import json\ntext = \'{"partners": [{"name": "Elang", "place": {"city": "Medan"}}, {"name": "Merpati", "place": {"city": "Bandung"}}]}\'\nanswer = json.loads(text)\nlast = answer["partners"][0]\nlast_name = last["name"]\nlast_city = last["place"]["city"]', note: 'the first partner' }] } },

    { id: 's37-e2', skill: 'apis', level: 'guided', title: 'From an API to a table',
      prompt: `The address [[https://api.kancil.test/v1/rates]] gives exchange rates. The list is under the key [[rates]]. Load it into a DataFrame called [[rates]].`,
      starter: `import requests
import pandas as pd

r = requests.get(____, timeout=10)
r.raise_for_status()
rates = pd.DataFrame(r.json()[____])
rates`,
      solution: `import requests
import pandas as pd

r = requests.get("https://api.kancil.test/v1/rates", timeout=10)
r.raise_for_status()
rates = pd.DataFrame(r.json()["rates"])
rates`,
      table: 'rates',
      hints: ['The address is text, so it needs quotes. What is the name of the key with the list?', 'pd.DataFrame turns a list of dictionaries into a table: each dictionary is one row.', 'CODE\nr = requests.get("https://api.kancil.test/v1/rates", timeout=10)\nr.raise_for_status()\nrates = pd.DataFrame(r.json()["…"])'],
      why: 'A list of dictionaries is a table. That is why JSON and pandas fit so well together.',
      wrong: [{ code: 'import requests\nimport pandas as pd\nr = requests.get("https://api.kancil.test/v1/rates", timeout=10)\nrates = pd.DataFrame(r.json())', note: 'the whole answer, not only the list' }],
      similar: { prompt: 'Load **page 3** of [[https://api.kancil.test/v1/payouts]] (the list is under [[data]]) into a DataFrame called [[page3]].', starter: 'import requests\nimport pandas as pd\n', solution: 'import requests\nimport pandas as pd\nr = requests.get("https://api.kancil.test/v1/payouts", params={"page": 3}, timeout=10)\nr.raise_for_status()\npage3 = pd.DataFrame(r.json()["data"])', table: 'page3', why: 'params builds the address for you.', wrong: [{ code: 'import requests\nimport pandas as pd\nr = requests.get("https://api.kancil.test/v1/payouts", timeout=10)\npage3 = pd.DataFrame(r.json()["data"])', note: 'page 1' }] } },

    { id: 's37-e3', skill: 'apis', level: 'fix', title: 'Only ten payouts?',
      says: { from: 'Tito', text: '23 of 23. The check at the end is worth more than all the lines above it.' },
      prompt: `This is the script from last week. It reports 10 payouts, but the API says that there are more. Fix it, so that [[rows]] has the payouts of **all** pages.`,
      starter: `import requests

url = "https://api.kancil.test/v1/payouts"
rows = []
r = requests.get(url, params={"page": 1}, timeout=10)
r.raise_for_status()
rows.extend(r.json()["data"])

print(len(rows), "of", r.json()["total"])`,
      solution: `import requests

url = "https://api.kancil.test/v1/payouts"
rows = []
page = 1
while page is not None:
    r = requests.get(url, params={"page": page}, timeout=10)
    r.raise_for_status()
    rows.extend(r.json()["data"])
    page = r.json()["next_page"]

print(len(rows), "of", r.json()["total"])`,
      table: 'rows',
      hints: ['Watch the visual in the lesson again. Which lines repeat?', 'Start with page = 1. Repeat while page is not None, and at the end of each round, take next_page from the answer.', 'CODE\npage = 1\nwhile page is not None:\n    r = requests.get(url, params={"page": page}, timeout=10)\n    …\n    page = r.json()["…"]'],
      why: '[[extend]] adds all the items of a list, while append would add the list itself as one item. And the last line shows that you have 23 of 23.',
      wrong: [{ code: 'import requests\nurl = "https://api.kancil.test/v1/payouts"\nrows = []\nfor page in [1, 2]:\n    r = requests.get(url, params={"page": page}, timeout=10)\n    rows.extend(r.json()["data"])', note: 'two pages, typed in' }],
      similar: { prompt: 'This loop reads all pages, but it keeps only the last one. Fix it, so that [[rows]] has all 23 payouts.', starter: 'import requests\n\nurl = "https://api.kancil.test/v1/payouts"\npage = 1\nwhile page is not None:\n    rows = []\n    r = requests.get(url, params={"page": page}, timeout=10)\n    rows.extend(r.json()["data"])\n    page = r.json()["next_page"]\nprint(len(rows))', solution: 'import requests\n\nurl = "https://api.kancil.test/v1/payouts"\nrows = []\npage = 1\nwhile page is not None:\n    r = requests.get(url, params={"page": page}, timeout=10)\n    rows.extend(r.json()["data"])\n    page = r.json()["next_page"]\nprint(len(rows))', table: 'rows', why: 'The empty list belongs before the loop. You know this from the total in session 22.', wrong: [{ code: 'import requests\nurl = "https://api.kancil.test/v1/payouts"\nr = requests.get(url, params={"page": 1}, timeout=10)\nrows = r.json()["data"]', note: 'only the first page' }] } },

    { id: 's37-e4', skill: 'apis', level: 'supported', title: 'Show your key',
      prompt: `[[https://api.kancil.test/v1/partners]] needs the key [[demo-key]]. The list is under [[data]].

Make a dictionary [[cities]] with the city of each partner: name → city. The city is inside [[contact]]. If a partner has no contact (None), use "unknown".`,
      starter: `import requests

headers = ____
r = requests.get("https://api.kancil.test/v1/partners", headers=headers, timeout=10)
r.raise_for_status()

cities = {}
`,
      solution: `import requests

headers = {"Authorization": "Bearer demo-key"}
r = requests.get("https://api.kancil.test/v1/partners", headers=headers, timeout=10)
r.raise_for_status()

cities = {}
for p in r.json()["data"]:
    if p["contact"] is None:
        cities[p["name"]] = "unknown"
    else:
        cities[p["name"]] = p["contact"]["city"]
print(cities)`,
      tests: `check("cities", cities, {"Merpati": "Bandung", "Elang": "Medan", "Kutilang": "unknown"})`,
      hints: ['The lesson shows the form of the headers. Print r.json() to see the partners.', 'Loop over the list. For each partner, first check if contact is None. Otherwise go one level deeper.', 'CODE\nheaders = {"Authorization": "Bearer demo-key"}\n…\nfor p in r.json()["data"]:\n    if p["contact"] is None:\n        cities[p["name"]] = "…"\n    else:\n        cities[p["name"]] = p["contact"]["…"]'],
      why: 'In JSON, missing parts are normal. A script that works for ten partners can stop at the eleventh, so think about None from the start.',
      wrong: [{ code: 'import requests\nr = requests.get("https://api.kancil.test/v1/partners", headers={"Authorization": "Bearer demo-key"}, timeout=10)\ncities = {}\nfor p in r.json()["data"]:\n    if p["contact"] is not None:\n        cities[p["name"]] = p["contact"]["city"]', note: 'one partner is missing' }],
      similar: { prompt: 'Write a function [[check_address(path)]]. It asks [["https://api.kancil.test" + path]] and returns the text "ok" for status 200, "no access" for 401, and "error" for everything else. Send no key.', starter: 'import requests\n', solution: 'import requests\n\ndef check_address(path):\n    r = requests.get("https://api.kancil.test" + path, timeout=10)\n    if r.status_code == 200:\n        return "ok"\n    if r.status_code == 401:\n        return "no access"\n    return "error"', tests: 'check("/v1/status", check_address("/v1/status"), "ok")\ncheck("/v1/partners", check_address("/v1/partners"), "no access")\ncheck("/v1/nothing", check_address("/v1/nothing"), "error")', why: 'Here you look at the status code yourself, so you do not use raise_for_status.', wrong: [{ code: 'import requests\ndef check_address(path):\n    r = requests.get("https://api.kancil.test" + path, timeout=10)\n    if r.status_code == 200:\n        return "ok"\n    return "error"', note: 'no difference for 401' }] } },
  ],

  apply: {
    exercise: { id: 's37-a1', skill: 'apis', level: 'independent', title: 'All payouts, politely',
      says: { from: 'Tito', text: 'All the pages, and you were polite to their server. They will not block us.' },
      prompt: `The real address is [[https://api.kancil.test/v1/limited/payouts]]. It needs the key [[demo-key]], and allows **one request per second**.

- Collect the payouts of all pages. Wait 1 second between two requests.
- Check with an assert that you have as many rows as [[total]] says.
- For the payouts with the status "paid", save [[partner]] and [[amount]] (the sum) as [[result]].`,
      starter: `import time
import requests
import pandas as pd

url = "https://api.kancil.test/v1/limited/payouts"
`,
      solution: `import time
import requests
import pandas as pd

url = "https://api.kancil.test/v1/limited/payouts"
headers = {"Authorization": "Bearer demo-key"}
rows = []
page = 1
while page is not None:
    r = requests.get(url, params={"page": page}, headers=headers, timeout=10)
    r.raise_for_status()
    answer = r.json()
    rows.extend(answer["data"])
    page = answer["next_page"]
    time.sleep(1)
assert len(rows) == answer["total"]

payouts = pd.DataFrame(rows)
paid = payouts[payouts["status"] == "paid"]
result = paid.groupby("partner", as_index=False).agg(amount=("amount", "sum"))
result`,
      table: 'result',
      tests: `times = [x["time"] for x in _web.log]
check("At least 1 second between two requests", all(b - a >= 1 for a, b in zip(times, times[1:])), True)
check("It has an assert line", any(l.strip().startswith("assert ") for l in _code.split("\\n")), True)`,
      hints: ['Take the loop from exercise 3. Two things are new: the headers, and the waiting.', 'Send headers with every request, and put time.sleep(1) at the end of the loop. Then pd.DataFrame(rows), a filter, and groupby.', 'CODE\nheaders = {…}\nrows = []\npage = 1\nwhile page is not None:\n    r = requests.get(url, params={"page": page}, headers=headers, timeout=10)\n    r.raise_for_status()\n    …\n    time.sleep(1)\nassert len(rows) == …\npayouts = pd.DataFrame(rows)\n…'],
      why: 'All pages, a check against the total, and polite to the other side. This is the skeleton of almost every API script.',
      wrong: [{ code: 'import time\nimport requests\nimport pandas as pd\nurl = "https://api.kancil.test/v1/limited/payouts"\nheaders = {"Authorization": "Bearer demo-key"}\nr = requests.get(url, headers=headers, timeout=10)\npayouts = pd.DataFrame(r.json()["data"])\nassert len(payouts) == 10\nresult = payouts[payouts["status"] == "paid"].groupby("partner", as_index=False).agg(amount=("amount", "sum"))', note: 'only page 1' }, { code: 'import requests\nimport pandas as pd\nurl = "https://api.kancil.test/v1/limited/payouts"\nheaders = {"Authorization": "Bearer demo-key"}\nrows = []\npage = 1\nwhile page is not None:\n    r = requests.get(url, params={"page": page}, headers=headers, timeout=10)\n    r.raise_for_status()\n    rows.extend(r.json()["data"])\n    page = r.json()["next_page"]\nresult = pd.DataFrame(rows)', note: 'does not wait, so it gets 429', error: true }],
      similar: { prompt: 'From the same address (with key, 1 second between requests, all pages), save the number of **failed** payouts as [[n_failed]], and the total number of payouts as [[n_all]].', starter: 'import time\nimport requests\n\nurl = "https://api.kancil.test/v1/limited/payouts"\n', solution: 'import time\nimport requests\n\nurl = "https://api.kancil.test/v1/limited/payouts"\nheaders = {"Authorization": "Bearer demo-key"}\nrows = []\npage = 1\nwhile page is not None:\n    r = requests.get(url, params={"page": page}, headers=headers, timeout=10)\n    r.raise_for_status()\n    rows.extend(r.json()["data"])\n    page = r.json()["next_page"]\n    time.sleep(1)\nn_all = len(rows)\nn_failed = 0\nfor x in rows:\n    if x["status"] == "failed":\n        n_failed = n_failed + 1', tests: 'check("n_all", n_all, 23)\ncheck("n_failed", n_failed, 4)', why: 'For one small count, you do not even need pandas.', wrong: [{ code: 'import requests\nurl = "https://api.kancil.test/v1/limited/payouts"\nr = requests.get(url, headers={"Authorization": "Bearer demo-key"}, timeout=10)\nrows = r.json()["data"]\nn_all = len(rows)\nn_failed = sum(x["status"] == "failed" for x in rows)', note: 'only page 1' }] } },
    explain: {
      prompt: `Tito asks: "Why did last week's report have only ten payouts, and why did nobody notice?" Answer in 2 or 3 sentences, and say how you prevent it.`,
      model: `The API sends ten payouts at a time, and the script asked only for the first page. There was no error, because the first page was perfectly fine, so the table looked complete. My script asks for the next page until there is none, and stops with an error if the number of rows is not the same as the total that the API reports.` },
  },

  recall: [
    { id: 's37-r1', skill: 'apis', q: 'What does the status code 429 mean?', options: ['The address does not exist', 'Too many requests', 'All is well'], answer: 1, why: 'Wait, and ask more slowly.' },
    { id: 's37-r2', skill: 'apis', q: 'You get exactly 100 rows from an API. What do you check?', options: ['Nothing, it is a nice number', 'Whether there are more pages', 'The spelling of the key'], answer: 1, why: 'A round number often means "first page only".' },
    { id: 's37-r3', skill: 'apis', q: 'What does [[r.raise_for_status()]] do?', options: ['Repeats the request', 'Stops with an error if the request failed', 'Prints the status'], answer: 1, why: 'Without it, your script goes on with an error message instead of data.' },
    { id: 's37-r4', skill: 'apis', q: 'Where does an API key belong?', options: ['In a script that you share', 'In a safe place, as agreed with the data team', 'In the title of the file'], answer: 1, why: 'A key is a password.' },
    { id: 's37-r5', skill: 'apis', q: 'In [[answer["data"][0]["amount"]]], what is 0?', options: ['The amount', 'The first item of a list', 'The page'], answer: 1, why: 'Square brackets in JSON are a list, so you use a position.' },
  ],

  facts: [],

  cheats: [
    { title: 'One request', code: 'r = requests.get(url, params={"page": 1}, headers=headers, timeout=10)\nr.raise_for_status()\nanswer = r.json()', note: '200 is OK, 401 is no access, 404 is a wrong address, 429 is too fast.' },
    { title: 'All pages', code: 'rows = []\npage = 1\nwhile page is not None:\n    r = requests.get(url, params={"page": page}, timeout=10)\n    r.raise_for_status()\n    rows.extend(r.json()["data"])\n    page = r.json()["next_page"]\n    time.sleep(1)\ndf = pd.DataFrame(rows)', note: 'Every API names its pages differently. Read its documentation.' },
  ],
});
