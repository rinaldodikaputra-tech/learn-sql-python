// Session 39. You can edit this file in Notepad: change the text between the quotes, save, refresh the app.
// Python code stands between ` marks. Keep the spaces at the start of each line: Python needs them.
lesson({
  id: 39, lang: 'python',
  title: 'Reading web pages',
  case: 'May we copy this?',
  goal: 'know when you may collect data from a website, and read a simple page politely and safely.',

  files: {
    'funds.html': `<html>
<body>
  <h1>Fund fees</h1>
  <div class="fund">
    <h3 class="name">Rimba Shares</h3>
    <span class="type">shares</span>
    <span class="fee">1.50%</span>
    <a href="/fund/rimba">Details</a>
  </div>
  <div class="fund">
    <h3 class="name">Laut Bonds</h3>
    <span class="type">bonds</span>
    <span class="fee">0.75%</span>
    <a href="/fund/laut">Details</a>
  </div>
  <div class="fund">
    <h3 class="name">Awan Money</h3>
    <span class="type">money market</span>
    <span class="fee">0.40%</span>
    <a href="/fund/awan">Details</a>
  </div>
</body>
</html>
`,
    'funds_new.html': `<html>
<body>
  <h1>Fund fees</h1>
  <div class="fund">
    <h3 class="name">Rimba Shares</h3>
    <span class="annual-fee">1.60%</span>
  </div>
  <div class="fund">
    <h3 class="name">Laut Bonds</h3>
    <span class="annual-fee">0.75%</span>
  </div>
</body>
</html>
`,
    'robots.txt': `User-agent: *
Disallow: /members/
Disallow: /reviews
Crawl-delay: 2
`,
    'terms.txt': `Terms of the practice site "Pasar Dana"
1. You may collect the public fund fees with a program, for your own analysis.
2. Please wait at least 2 seconds between two requests.
3. Do not collect names, emails or reviews of our members.
4. Do not publish a copy of our pages.
`,
  },
  // The practice website. It lives inside the app and needs no internet.
  setup: `FUNDS = [("Rimba Shares", "shares", "1.50%"), ("Laut Bonds", "bonds", "0.75%"), ("Awan Money", "money market", "0.40%"),
         ("Bukit Shares", "shares", "2.00%"), ("Padi Shares", "shares", "1.25%"), ("Batu Bonds", "bonds", "0.90%"),
         ("Kabut Money", "money market", "0.35%"), ("Sungai Bonds", "bonds", "1.05%")]

def site(path, params, headers):
    if path == "/robots.txt":
        return 200, {"Content-Type": "text/plain"}, open("robots.txt").read()
    if path == "/funds":
        page = int(params.get("page", 1))
        part = FUNDS[(page - 1) * 3: page * 3]
        if not part:
            return 404, {}, "<html><body>No such page</body></html>"
        cards = "".join('<div class="fund"><h3 class="name">' + n + '</h3><span class="type">' + t + '</span><span class="fee">' + f + "</span></div>" for n, t, f in part)
        more = '<a class="next" href="/funds?page=' + str(page + 1) + '">Next</a>' if page * 3 < len(FUNDS) else ""
        return 200, {"Content-Type": "text/html"}, "<html><body><h1>Fund fees</h1>" + cards + more + "</body></html>"
    if path == "/reviews":
        return 200, {"Content-Type": "text/html"}, "<html><body>Private</body></html>"
    return 404, {}, "<html><body>Not found</body></html>"

web.site("pasar.kancil.test", site)`,

  story: {
    from: 'Dewi', role: 'Product',
    text: 'Our competitors publish their fund fees on their websites, and I type them into a sheet every quarter. Can a script do that? Bayu says that we have to check the rules first, and he is right.',
    thanks: 'Bayu read your note and said yes, so we can go ahead. No more typing for me every quarter!',
  },

  learn: [
    { type: 'text', md: `Reading data from web pages with a program is called **scraping**. It is the last choice, not the first. Ask in this order:

1. Can I download the data as a file?
2. Is there an API?
3. Can I simply ask the owner for it?
4. Only then: may I read the page with a program?` },
    { type: 'text', md: `**Four rules before any real website**

- **Site terms.** Look for "terms of use". If they forbid automatic collection, do not do it.
- **robots.txt.** A file on almost every site, for example example.com/robots.txt. It says which addresses programs should stay away from, and sometimes how long to wait (**Crawl-delay**).
- **Rate limits.** Wait between requests, a few seconds at least. A script that asks 100 times per second can bring a small site down.
- **Personal data.** Names, emails, photos and reviews are personal data, even when everybody can see them. In Indonesia, the personal data law (UU PDP) protects them. Collect only what you need for the question.

At work, one more rule stands above the others: **ask your compliance team first**.` },
    { type: 'text', md: `**What is a web page?**

A page is text in **HTML**. It is made of **tags**, such as [[<h3>…</h3>]], one inside the other. A **class** gives a tag a label:

CODE
<div class="fund">
  <h3 class="name">Rimba Shares</h3>
  <span class="fee">1.50%</span>
</div>
ENDCODE

In your browser, right-click on a value and choose "Inspect" to see its tag and class.` },
    { type: 'example', title: 'From a page to a table', lang: 'python',
      code: `from bs4 import BeautifulSoup
import pandas as pd

with open("funds.html") as f:
    page = BeautifulSoup(f.read(), "html.parser")

rows = []
for card in page.select(".fund"):
    rows.append({
        "name": card.select_one(".name").text.strip(),
        "fee": card.select_one(".fee").text.strip(),
    })

funds = pd.DataFrame(rows)
funds`,
      steps: [
        ['BeautifulSoup(…)', 'A library that understands HTML and lets you search in it.'],
        ['page.select(".fund")', 'All tags with the class "fund". The dot means class. The result is a list.'],
        ['card.select_one(".name")', 'The first match inside this card, or None if there is none.'],
        ['.text.strip()', 'Only the text, without the tags and without spaces at the ends.'],
      ] },
    { type: 'visual', spec: { kind: 'steps', title: 'One card at a time',
      code: `from bs4 import BeautifulSoup
html = open("funds.html").read()
page = BeautifulSoup(html, "html.parser")
fees = []
for card in page.select(".fund"):
    name = card.select_one(".name").text
    fee = card.select_one(".fee").text
    fees.append(float(fee.strip("%")))
del html, page, card`,
      notes: { 5: 'Take the next card. Its content is a small piece of HTML.', 8: 'strip("%") removes the sign, and float makes a number.', 9: 'Remove what we do not need any more.' } } },
    { type: 'text', md: `**Today's concept: pages change without telling you.**

An API has a contract. A web page has none. If the owner renames a class, your script may find nothing, and quietly save an empty column.

So check what you found, every time: the number of rows, no missing values, and numbers in a sensible range.` },
    { type: 'whatif', title: 'the page gets a new layout?', lang: 'python',
      ask: 'The new page calls the fee "annual-fee". Which combination loses the data without an error?',
      template: `from bs4 import BeautifulSoup
page = BeautifulSoup(open("{{p}}").read(), "html.parser")

fees = []
for card in page.select(".fund"):
    tag = card.select_one("{{c}}")
    fees.append(tag.text if tag else None)
print(fees)`,
      controls: [
        { name: 'p', label: 'Page', type: 'choice', value: 'funds.html', options: [{ label: 'old page', value: 'funds.html' }, { label: 'new page', value: 'funds_new.html' }] },
        { name: 'c', label: 'Search for', type: 'choice', value: '.fee', options: [{ label: '.fee', value: '.fee' }, { label: '.annual-fee', value: '.annual-fee' }] },
      ] },
    { type: 'text', md: `**Optional: a real page, later**

This app works offline, and a page in your browser is not allowed to read other websites. To try a real one, you can use **Google Colab**, a free service that runs Python on a computer at Google (colab.research.google.com).

**Only do this if your company allows it.** Never put company or customer data into Colab.

The site quotes.toscrape.com was made for practising scraping:

CODE
import time
import requests
from bs4 import BeautifulSoup

rows = []
for number in [1, 2, 3]:
    url = f"https://quotes.toscrape.com/page/{number}/"
    r = requests.get(url, timeout=10)
    r.raise_for_status()
    page = BeautifulSoup(r.text, "html.parser")
    for card in page.select(".quote"):
        rows.append(card.select_one(".author").text)
    time.sleep(2)
print(len(rows), rows[:5])
ENDCODE

Before you run it, open the site in your browser and compare the classes with "Inspect".` },
    { type: 'work', md: `Write down where the numbers come from and on which day: "fees from the public price page, 1 March 2027". A page can change tomorrow, and then your note is the only proof.` },
  ],

  practice: [
    { id: 's39-e1', skill: 'scraping', level: 'guided', lang: 'choose', title: 'May I, or may I not?',
      prompt: `You want data from the practice site "Pasar Dana". Its [[robots.txt]] says:

CODE
User-agent: *
Disallow: /members/
Disallow: /reviews
Crawl-delay: 2
ENDCODE

Its terms allow you to collect the public fund fees for your own analysis, but no names, emails or reviews. Which **two** plans are fine?`,
      options: ['Read the pages under /funds, with 3 seconds between requests', 'Read the names of the reviewers under /reviews, because everybody can see them', 'Read 50 pages under /funds at the same time, to be quick', 'Ask the owner whether they can send you a file with the fees'],
      solution: '0,3',
      hints: ['Check each plan against four things: the terms, robots.txt, the speed, and personal data.', 'One plan touches a blocked address and personal data. One plan ignores the crawl delay.', 'CODE\nTwo plans are left: a slow one, and one without any scraping.'],
      why: 'Public does not mean free to collect. And a friendly email is often quicker than a script.',
      wrong: [{ code: '0,1', note: 'personal data on a blocked page' }, { code: '0', note: 'asking is allowed too' }],
      similar: { prompt: 'A competitor\'s terms say: "Automatic collection of our prices is not allowed." The prices are public, and robots.txt does not mention them. What do you do?', options: ['Collect them slowly, because robots.txt does not forbid it', 'Do not collect them with a program, and ask compliance about other ways', 'Collect them at night'], solution: '1', why: 'robots.txt is only one of the rules. The terms are clear here.', wrong: [{ code: '0', note: 'looks only at robots.txt' }] } },

    { id: 's39-e2', skill: 'scraping', level: 'guided', title: 'All the types',
      prompt: `From [[funds.html]], collect the **type** of each fund (class "type") in the list [[types]].`,
      starter: `from bs4 import BeautifulSoup

page = BeautifulSoup(open("funds.html").read(), "html.parser")

types = []
for tag in page.select(____):
    types.append(____)
print(types)`,
      solution: `from bs4 import BeautifulSoup

page = BeautifulSoup(open("funds.html").read(), "html.parser")

types = []
for tag in page.select(".type"):
    types.append(tag.text.strip())
print(types)`,
      tests: 'check("types", types, ["shares", "bonds", "money market"])',
      hints: ['How do you search for a class? Which part of a tag do you want?', 'A class starts with a dot, in quotes. .text gives the text of a tag.', 'CODE\nfor tag in page.select(".type"):\n    types.append(tag.…)'],
      why: 'select always gives a list, also if it finds only one tag or none at all.',
      wrong: [{ code: 'from bs4 import BeautifulSoup\npage = BeautifulSoup(open("funds.html").read(), "html.parser")\ntypes = []\nfor tag in page.select("type"):\n    types.append(tag.text)', note: 'without the dot, it looks for a tag called type and finds nothing' }],
      similar: { prompt: 'Collect the address of each "Details" link in the list [[links]]. Links are [[a]] tags (without a dot), and [[tag["href"]]] gives the address.', starter: 'from bs4 import BeautifulSoup\n\npage = BeautifulSoup(open("funds.html").read(), "html.parser")\n', solution: 'from bs4 import BeautifulSoup\n\npage = BeautifulSoup(open("funds.html").read(), "html.parser")\nlinks = []\nfor tag in page.select("a"):\n    links.append(tag["href"])', tests: 'check("links", links, ["/fund/rimba", "/fund/laut", "/fund/awan"])', why: 'A tag works like a dictionary for its extra information.', wrong: [{ code: 'from bs4 import BeautifulSoup\npage = BeautifulSoup(open("funds.html").read(), "html.parser")\nlinks = []\nfor tag in page.select("a"):\n    links.append(tag.text)', note: 'the text, not the address' }] } },

    { id: 's39-e3', skill: 'scraping', level: 'supported', title: 'A clean table',
      prompt: `Make a table [[funds]] from [[funds.html]] with the columns [[name]], [[type]] and [[fee]]. The [[fee]] must be a **number**, such as 1.5.`,
      starter: `from bs4 import BeautifulSoup
import pandas as pd

page = BeautifulSoup(open("funds.html").read(), "html.parser")

rows = []
for card in page.select(".fund"):
    `,
      solution: `from bs4 import BeautifulSoup
import pandas as pd

page = BeautifulSoup(open("funds.html").read(), "html.parser")

rows = []
for card in page.select(".fund"):
    rows.append({
        "name": card.select_one(".name").text.strip(),
        "type": card.select_one(".type").text.strip(),
        "fee": float(card.select_one(".fee").text.strip().strip("%")),
    })
funds = pd.DataFrame(rows)
funds`,
      table: 'funds',
      hints: ['The lesson example has two of the three columns. What must happen to the fee?', 'Take the text, remove the % sign with .strip("%"), and turn it into a number with float.', 'CODE\n    rows.append({\n        "name": card.select_one(".name").text.strip(),\n        "type": …,\n        "fee": float(card.select_one(".fee").text.strip("%")),\n    })\nfunds = pd.DataFrame(rows)'],
      why: 'Search inside each card, and not three times in the whole page. Then the name, type and fee of one fund always stay together.',
      wrong: [{ code: 'from bs4 import BeautifulSoup\nimport pandas as pd\npage = BeautifulSoup(open("funds.html").read(), "html.parser")\nrows = []\nfor card in page.select(".fund"):\n    rows.append({"name": card.select_one(".name").text, "type": card.select_one(".type").text, "fee": card.select_one(".fee").text})\nfunds = pd.DataFrame(rows)', note: 'the fee is still text' }],
      similar: { prompt: 'From [[funds.html]], save the name of the fund with the **lowest** fee as [[cheapest]].', starter: 'from bs4 import BeautifulSoup\n\npage = BeautifulSoup(open("funds.html").read(), "html.parser")\n', solution: 'from bs4 import BeautifulSoup\n\npage = BeautifulSoup(open("funds.html").read(), "html.parser")\ncheapest = None\nlowest = 100\nfor card in page.select(".fund"):\n    fee = float(card.select_one(".fee").text.strip("%"))\n    if fee < lowest:\n        lowest = fee\n        cheapest = card.select_one(".name").text', tests: 'check("cheapest", cheapest, "Awan Money")', why: 'The pattern from session 24: remember the best one so far.', wrong: [{ code: 'from bs4 import BeautifulSoup\npage = BeautifulSoup(open("funds.html").read(), "html.parser")\ncheapest = page.select(".name")[0].text', note: 'the first one' }] } },

    { id: 's39-e4', skill: 'scraping', level: 'fix', title: 'An empty column',
      says: { from: 'Dewi', text: 'An empty column, and no error? I would have reported that nobody charges a fee.' },
      prompt: `The site has a new layout, saved in [[funds_new.html]]. This script still runs without an error, but every fee is missing.

1. Find the new class of the fee, and fix the script.
2. Add an **assert** before the last line, that no [[fee]] is missing, so that you notice the next change at once.`,
      starter: `from bs4 import BeautifulSoup
import pandas as pd

page = BeautifulSoup(open("funds_new.html").read(), "html.parser")
rows = []
for card in page.select(".fund"):
    tag = card.select_one(".fee")
    rows.append({
        "name": card.select_one(".name").text,
        "fee": float(tag.text.strip("%")) if tag else None,
    })
funds = pd.DataFrame(rows)

funds`,
      solution: `from bs4 import BeautifulSoup
import pandas as pd

page = BeautifulSoup(open("funds_new.html").read(), "html.parser")
rows = []
for card in page.select(".fund"):
    tag = card.select_one(".annual-fee")
    rows.append({
        "name": card.select_one(".name").text,
        "fee": float(tag.text.strip("%")) if tag else None,
    })
funds = pd.DataFrame(rows)
assert funds["fee"].notna().all(), "Some fees are missing: did the page change?"

funds`,
      table: 'funds',
      tests: 'check("It has an assert about missing fees", any(l.strip().startswith("assert") and ("notna" in l or "isna" in l or "isnull" in l or "notnull" in l or "count()" in l) for l in _code.split("\\n")), True)',
      hints: ['Open "Look at funds_new.html" below the question. What is the class of the fee now?', 'It is called annual-fee. For the assert, notna gives True for each value that is there, and all() asks if every one is True.', 'CODE\n    tag = card.select_one(".annual-fee")\n…\nassert funds["fee"].notna().…(), "Some fees are missing"'],
      why: '"if tag else None" protects the script from stopping, and that is exactly what hid the problem. If you allow missing values, count them.',
      wrong: [{ code: 'from bs4 import BeautifulSoup\nimport pandas as pd\npage = BeautifulSoup(open("funds_new.html").read(), "html.parser")\nrows = []\nfor card in page.select(".fund"):\n    tag = card.select_one(".annual-fee")\n    rows.append({"name": card.select_one(".name").text, "fee": float(tag.text.strip("%")) if tag else None})\nfunds = pd.DataFrame(rows)', note: 'no assert' }],
      similar: { prompt: 'This looks for the class "product", but the page [[funds.html]] calls it "fund". The result is an empty list, without an error. Fix it, and add an assert that at least one name was found. Keep [[names]].', starter: 'from bs4 import BeautifulSoup\n\npage = BeautifulSoup(open("funds.html").read(), "html.parser")\nnames = [card.select_one(".name").text for card in page.select(".product")]\nprint(names)', solution: 'from bs4 import BeautifulSoup\n\npage = BeautifulSoup(open("funds.html").read(), "html.parser")\nnames = [card.select_one(".name").text for card in page.select(".fund")]\nassert len(names) > 0, "No funds found"\nprint(names)', tests: 'check("names", names, ["Rimba Shares", "Laut Bonds", "Awan Money"])\ncheck("It has an assert line", any(l.strip().startswith("assert") for l in _code.split("\\n")), True)', why: 'A loop over an empty list does nothing, and says nothing.', wrong: [{ code: 'names = ["Rimba Shares", "Laut Bonds", "Awan Money"]', note: 'typed in, without a check' }] } },
  ],

  apply: {
    exercise: { id: 's39-a1', skill: 'scraping', level: 'independent', title: "Dewi's fee table",
      says: { from: 'Dewi', text: 'All the fees in one table, and Bayu is happy too. I did not think I would get both.' },
      prompt: `Collect the fees from the practice site [[https://pasar.kancil.test/funds]], politely.

- The pages are [[?page=1]], [[?page=2]] and [[?page=3]].
- Wait at least **2 seconds** between two requests, as robots.txt says.
- Save [[name]], [[type]] and [[fee]] (a number) of all funds as [[funds]].
- Assert that there are 8 funds, and that no fee is missing.
- Then save the average fee for each [[type]] as [[result]], with [[type]] and [[avg_fee]].`,
      starter: `import time
import requests
import pandas as pd
from bs4 import BeautifulSoup

rows = []
`,
      solution: `import time
import requests
import pandas as pd
from bs4 import BeautifulSoup

rows = []
for number in [1, 2, 3]:
    r = requests.get("https://pasar.kancil.test/funds", params={"page": number}, timeout=10)
    r.raise_for_status()
    page = BeautifulSoup(r.text, "html.parser")
    for card in page.select(".fund"):
        rows.append({
            "name": card.select_one(".name").text,
            "type": card.select_one(".type").text,
            "fee": float(card.select_one(".fee").text.strip("%")),
        })
    time.sleep(2)

funds = pd.DataFrame(rows)
assert len(funds) == 8, "The number of funds has changed"
assert funds["fee"].notna().all(), "A fee is missing"

result = funds.groupby("type", as_index=False).agg(avg_fee=("fee", "mean"))
result`,
      table: 'result',
      tests: `times = [x["time"] for x in _web.log]
check("At least 2 seconds between two requests", all(b - a >= 2 for a, b in zip(times, times[1:])), True)
check("It only reads the pages under /funds", {x["path"] for x in _web.log} <= {"/funds", "/robots.txt"}, True)
check("funds has 8 rows", len(funds), 8)
check("At least two assert lines", sum(l.strip().startswith("assert") for l in _code.split("\\n")) >= 2, True)`,
      hints: ['Combine two things that you know: a loop over pages from session 37, and a loop over cards from exercise 3.', 'The outer loop asks for a page and waits. The inner loop collects the cards. The table, the checks and groupby come after both loops.', 'CODE\nfor number in [1, 2, 3]:\n    r = requests.get("https://pasar.kancil.test/funds", params={"page": number}, timeout=10)\n    r.raise_for_status()\n    page = BeautifulSoup(r.text, "html.parser")\n    for card in page.select(".fund"):\n        rows.append({…})\n    time.sleep(…)\nfunds = pd.DataFrame(rows)\nassert …\nresult = …'],
      why: 'You took only fees, no names of people. You asked three times in a few seconds, and the script tells you if the page changes.',
      wrong: [{ code: 'import requests\nimport pandas as pd\nfrom bs4 import BeautifulSoup\nrows = []\nfor number in [1, 2, 3]:\n    r = requests.get("https://pasar.kancil.test/funds", params={"page": number}, timeout=10)\n    page = BeautifulSoup(r.text, "html.parser")\n    for card in page.select(".fund"):\n        rows.append({"name": card.select_one(".name").text, "type": card.select_one(".type").text, "fee": float(card.select_one(".fee").text.strip("%"))})\nfunds = pd.DataFrame(rows)\nassert len(funds) == 8\nassert funds["fee"].notna().all()\nresult = funds.groupby("type", as_index=False).agg(avg_fee=("fee", "mean"))', note: 'does not wait between requests' }],
      similar: { prompt: 'Python can read robots.txt for you. Fill in the rest: save as [[allowed]] a dictionary that says True or False for the paths "/funds", "/reviews" and "/members/list". Use [[rules.can_fetch("*", address)]] with the full address.', starter: 'import requests\nfrom urllib.robotparser import RobotFileParser\n\nbase = "https://pasar.kancil.test"\nr = requests.get(base + "/robots.txt", timeout=10)\nrules = RobotFileParser()\nrules.parse(r.text.splitlines())\n\nallowed = {}\n', solution: 'import requests\nfrom urllib.robotparser import RobotFileParser\n\nbase = "https://pasar.kancil.test"\nr = requests.get(base + "/robots.txt", timeout=10)\nrules = RobotFileParser()\nrules.parse(r.text.splitlines())\n\nallowed = {}\nfor path in ["/funds", "/reviews", "/members/list"]:\n    allowed[path] = rules.can_fetch("*", base + path)\nprint(allowed)', tests: 'check("allowed", allowed, {"/funds": True, "/reviews": False, "/members/list": False})', why: 'The star means "any program". rules.crawl_delay("*") gives the waiting time, here 2.', wrong: [{ code: 'allowed = {"/funds": True, "/reviews": True, "/members/list": False}', note: 'misses one rule' }] } },
    explain: {
      to: 'Bayu',
      prompt: `Bayu asks you to write down, in 3 or 4 sentences, how your script respects the rules. Mention the terms, robots.txt, the speed and personal data.`,
      model: `The terms of the site allow us to collect the public fund fees for our own analysis, and robots.txt does not block the pages under /funds. The script waits 2 seconds between requests, as the site asks, and reads only three pages. It stores fund names, types and fees, but no names, emails or reviews of people. We use the numbers only inside the company, and note the day on which we collected them.` },
  },

  recall: [
    { id: 's39-r1', skill: 'scraping', q: 'What is the first question before scraping?', options: ['Which library do I use?', 'Is there a file or an API, and am I allowed?', 'How many pages are there?'], answer: 1, why: 'Scraping is the last choice.' },
    { id: 's39-r2', skill: 'scraping', q: 'A page with names and emails is public. May you collect them?', options: ['Yes, public is public', 'Not without a good legal reason: it is personal data', 'Yes, if robots.txt allows it'], answer: 1, why: 'Personal data stays protected, even when everybody can see it.' },
    { id: 's39-r3', skill: 'scraping', q: 'What does robots.txt tell you?', options: ['The password of the site', 'Which addresses programs should stay away from', 'The number of visitors'], answer: 1, why: 'Sometimes also how long to wait.' },
    { id: 's39-r4', skill: 'scraping', q: 'What does [[page.select(".fee")]] give if nothing matches?', options: ['An error', 'An empty list', 'None'], answer: 1, why: 'So your script goes on without data. Check the number of rows.' },
    { id: 's39-r5', skill: 'scraping', q: 'Your script worked for months. Today a column is empty. What is most likely?', options: ['Python changed', 'The page has a new layout', 'The internet is slow'], answer: 1, why: 'Look at the page with "Inspect", and compare the class.' },
  ],

  facts: [],

  cheats: [
    { title: 'Before you scrape', code: '1. Is there a file or an API?\n2. What do the terms say?\n3. What does robots.txt say?\n4. Wait between requests\n5. No personal data\n6. Ask compliance', note: '' },
    { title: 'Read a page', code: 'from bs4 import BeautifulSoup\npage = BeautifulSoup(r.text, "html.parser")\nfor card in page.select(".fund"):\n    name = card.select_one(".name").text.strip()', note: 'A dot means class. select gives a list, select_one gives one tag or None.' },
    { title: 'Check what you found', code: 'assert len(funds) > 0, "Nothing found"\nassert funds["fee"].notna().all(), "A fee is missing"', note: 'Pages change without telling you.' },
  ],
});
