// The bundled packages work offline: pandas, charts, Excel, web page reading and SQL timezones.
import { finish, ok, openApp } from './open.mjs';
const { browser, page, errors } = await openApp({ hash: '#/playground' });
const sql = (q) => page.evaluate((s) => window.__tests.runSql(s).then((r) => r.rows, (e) => 'ERROR ' + e.message), q);
const py = (code, tests) => page.evaluate(([solution, t]) => window.__tests.checkAnswer({ lang: 'python', solution, tests: t }, solution), [code, tests]);
const rows = await sql(`SELECT CAST(TIMESTAMPTZ '2026-01-01 20:00:00+00' AT TIME ZONE 'Asia/Jakarta' AS TIMESTAMP)`);
ok(JSON.stringify(rows) === '[["2026-01-02 03:00:00"]]', 'sql: UTC to Jakarta time', JSON.stringify(rows));
const plain = await sql(`SELECT TIMESTAMP '2026-01-01 20:00:00' AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Jakarta', DATE_TRUNC('month', signed_up_at) FROM users LIMIT 1`);
ok(JSON.stringify(plain) === '[["2026-01-02 03:00:00","2026-01-01 00:00:00"]]', 'sql: plain UTC timestamps convert too', JSON.stringify(plain));
const t0 = Date.now();
const cases = {
  'pandas reads the practice data': ['import pandas as pd\ndf = pd.read_csv("deposits.csv")', 'check("rows", len(df), 2537)'],
  'matplotlib draws a chart': ['import io\nimport matplotlib\nmatplotlib.use("agg")\nimport matplotlib.pyplot as plt\nplt.bar(["a", "b"], [1, 2])\nf = io.BytesIO()\nplt.savefig(f)', 'check("png", f.getvalue()[1:4], b"PNG")'],
  'Excel files can be written and read': ['import pandas as pd\npd.DataFrame({"a": [1, 2]}).to_excel("x.xlsx", index=False)\nback = pd.read_excel("x.xlsx")', 'check("sum", int(back.a.sum()), 3)'],
  'web pages can be read': ['from bs4 import BeautifulSoup\nt = BeautifulSoup("<p>Hi</p>", "html.parser").p.text', 'check("text", t, "Hi")'],
  'DuckDB runs SQL on the practice files': ['import duckdb\nn = duckdb.sql("SELECT count(*) FROM \'users.csv\'").fetchone()[0]', 'check("n", n, 3000)'],
  'timezones work': ['import pandas as pd\nt = pd.Timestamp("2026-01-01 20:00", tz="UTC").tz_convert("Asia/Jakarta").strftime("%d %H:%M")', 'check("t", t, "02 03:00")'],
};
for (const [name, [code, tests]] of Object.entries(cases)) { const v = await py(code, tests); ok(v.pass, `python: ${name}`, JSON.stringify(v).slice(0, 400)); }
const run = (code, o) => page.evaluate(([c, x]) => window.__tests.runPython(c, x), [code, o ?? {}]);
const setup = 'web.site("api.x.test", lambda path, params, headers: (200, {}, {"page": params.get("page")}))';
const r = await run('import requests, time\nr = requests.get("https://api.x.test/a", params={"page": 2}, timeout=5)\ntime.sleep(60)\nprint(r.json()["page"])', { setup });
ok(r.stdout.trim() === '2', 'python: a practice website answers, and waiting costs no time', JSON.stringify(r).slice(0, 300));
const away = await run('import requests\nrequests.get("https://example.com", timeout=5)', { setup });
ok(away.error?.type === 'ConnectionError', 'python: other websites cannot be reached', JSON.stringify(away.error));
const chart = await run('import matplotlib.pyplot as plt\nplt.bar(["a"], [1])\nplt.show()');
ok(chart.images?.length === 1 && chart.stdout === '', 'python: a chart is shown as one picture', JSON.stringify({ n: chart.images?.length, out: chart.stdout }));
console.log(`      Python with all packages: ${((Date.now() - t0) / 1000).toFixed(1)} s`);
ok(errors.length === 0, 'no page errors', errors.join(' | '));
await browser.close();
finish();
