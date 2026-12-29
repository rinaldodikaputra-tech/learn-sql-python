import ast, base64, contextlib, datetime, io, json, math, os, sys, time, types, warnings

os.environ["MPLBACKEND"] = "agg"
FILE = "your_code.py"
WORK = "/work"
DATA = "/data"  # the practice tables, never changed
os.makedirs(WORK, exist_ok=True)
os.chdir(WORK)
_real_sleep = time.sleep


# ---- the practice web: the real requests library, but answered by lesson content ----
class Web:
    def __init__(self):
        self.sites, self.log, self.clock = {}, [], 0.0

    def site(self, host, handler):
        """handler(path, params, headers) returns (status, headers, body). A dict or list body becomes JSON."""
        self.sites[host] = handler

    def sleep(self, seconds):
        self.clock += seconds


def _open_web(web):
    import requests
    from urllib.parse import parse_qsl, urlsplit

    def send(self, request, **kwargs):
        parts = urlsplit(request.url)
        handler = web.sites.get(parts.netloc)
        if handler is None:
            raise requests.exceptions.ConnectionError(f"Cannot reach {parts.netloc}. This app works offline and only knows its practice sites.")
        web.log.append({"time": web.clock, "url": request.url, "path": parts.path, "params": dict(parse_qsl(parts.query)), "headers": dict(request.headers)})
        status, headers, body = handler(parts.path, dict(parse_qsl(parts.query)), {k.lower(): v for k, v in request.headers.items()})
        r = requests.Response()
        r.status_code, r.url, r.request, r.encoding = status, request.url, request, "utf-8"
        r.reason = requests.status_codes._codes.get(status, ("",))[0].replace("_", " ").title()
        if not isinstance(body, str):
            body, headers = json.dumps(body), {"Content-Type": "application/json", **headers}
        r.headers = requests.structures.CaseInsensitiveDict(headers)
        r._content = body.encode()
        return r

    requests.adapters.HTTPAdapter.send = send
    time.sleep = web.sleep if web.sites else _real_sleep


# ---- turning Python values into tables ----
def _cell(v):
    if v is None or isinstance(v, (bool, str)):
        return v
    if hasattr(v, "item") and not hasattr(v, "isoformat"):
        try:
            v = v.item()
        except Exception:
            return str(v)
    if isinstance(v, (bool, int, str)):
        return v
    if isinstance(v, float):
        return None if math.isnan(v) else v if math.isfinite(v) else str(v)
    if hasattr(v, "isoformat"):
        text = str(v)
        return None if text == "NaT" else text.split(".")[0] if isinstance(v, datetime.datetime) and v.tzinfo is None else text
    if type(v).__name__ in ("NAType", "NaTType"):
        return None
    return str(v)


def _table(obj, name="value", limit=20000):
    """A DataFrame, Series, list, dictionary or single value as columns and rows."""
    pd = sys.modules.get("pandas")
    if pd is not None and isinstance(obj, (list, tuple)) and obj and all(isinstance(x, dict) for x in obj):
        obj = pd.DataFrame(list(obj))
    if pd is not None and isinstance(obj, pd.Series):
        obj = obj.to_frame(obj.name if obj.name is not None else name)
    if pd is not None and isinstance(obj, pd.DataFrame):
        ix = obj.index
        plain = not isinstance(ix, pd.MultiIndex) and ix.name is None and pd.api.types.is_integer_dtype(ix.dtype)
        df = obj.iloc[:limit]
        cols = [" ".join(str(x) for x in c if str(x)) if isinstance(c, tuple) else str(c) for c in df.columns]
        data = [[_cell(v) for v in df.iloc[:, i]] for i in range(len(cols))]
        if not plain:
            names = [("" if n is None else str(n)) for n in ix.names]
            levels = [[_cell(v) for v in df.index.get_level_values(i)] for i in range(ix.nlevels)]
            cols, data = names + cols, levels + data
        for i, col in enumerate(data):  # like pandas, hide the time when every value is a whole day
            days = [v for v in col if v is not None]
            if days and all(isinstance(v, str) and len(v) == 19 and v.endswith(" 00:00:00") for v in days):
                data[i] = [v and v[:10] for v in col]
        return {"columns": cols, "rows": [list(r) for r in zip(*data)] if data else [], "size": [len(obj), len(obj.columns)]}
    if isinstance(obj, dict):
        return {"columns": ["key", "value"], "rows": [[_cell(k), _cell(v)] for k, v in obj.items()]}
    if isinstance(obj, (list, tuple, set)):
        return {"columns": [name], "rows": [[_cell(v)] for v in obj]}
    return {"columns": [name], "rows": [[_cell(obj)]]}


def _is_table(v):
    pd = sys.modules.get("pandas")
    return pd is not None and isinstance(v, (pd.DataFrame, pd.Series))


KINDS = {"str": "text", "int": "whole number", "float": "decimal number", "bool": "true or false", "list": "list", "dict": "dictionary", "tuple": "tuple", "NoneType": "nothing", "set": "set"}


def _plain(v):
    """A number from pandas as a normal Python number, because np.int64(5) only confuses here."""
    np = sys.modules.get("numpy")
    return v.item() if np is not None and isinstance(v, (np.number, np.bool_)) else v


def _short(v, n=90):
    text = repr(_plain(v))
    return text if len(text) <= n else text[: n - 1] + "…"


# ---- step by step ----
class Tracer:
    LIMIT = 80

    def __init__(self, code, env, out):
        self.tree, self.env, self.out, self.steps, self.last = ast.parse(code), env, out, [], None
        self.tests = {n.test.lineno: n.test for n in ast.walk(self.tree) if isinstance(n, (ast.If, ast.While))}
        self.loops = {n.lineno for n in ast.walk(self.tree) if isinstance(n, ast.For)}
        self.stack = []

    def vars(self, scope):
        found = []
        for k, v in scope.items():
            if k.startswith("_") or isinstance(v, (types.ModuleType, types.FunctionType, type)):
                continue
            item = {"name": k, "kind": "table" if _is_table(v) else KINDS.get(type(_plain(v)).__name__, type(v).__name__)}
            if _is_table(v):
                item["table"] = _table(v, k, 8)
            else:
                item["text"] = _short(v)
            found.append(item)
        return found

    def close(self):
        """Fill in what the last step changed."""
        if self.steps and "scopes" not in self.steps[-1]:
            scopes = [{"name": "", "vars": self.vars(self.env)}]
            for f in self.stack[-1:]:
                scopes.append({"name": f.f_code.co_name, "vars": self.vars(f.f_locals)})
            self.steps[-1].update(scopes=scopes, out=self.out.getvalue())

    def add(self, line, frame=None, **extra):
        self.close()
        if len(self.steps) >= self.LIMIT:
            raise RuntimeError("This example has too many steps to show.")
        step = {"line": line, **extra}
        if frame is not None and line in self.tests:
            test = self.tests[line]
            step["test"] = [ast.unparse(test), bool(eval(compile(ast.Expression(test), "test", "eval"), frame.f_globals, dict(frame.f_locals)))]
        if line in self.loops:
            step["loop"] = True
        self.steps.append(step)

    def __call__(self, frame, event, arg):
        if frame.f_code.co_filename != FILE or frame.f_code.co_name.startswith("<") and frame.f_code.co_name != "<module>":
            return None
        inside = frame.f_code.co_name != "<module>"
        if event == "call" and inside:
            self.close()
            self.steps[-1]["calls"] = f"{frame.f_code.co_name}({', '.join(_short(frame.f_locals[n], 40) for n in frame.f_code.co_varnames[:frame.f_code.co_argcount])})"
            self.stack.append(frame)
        elif event == "line":
            self.add(frame.f_lineno, frame)
        elif event == "return" and inside:
            last = self.steps[-1]
            if last["line"] == frame.f_lineno and "scopes" not in last and "calls" not in last:
                last["returns"] = _short(arg)
            else:
                self.add(frame.f_lineno, returns=_short(arg))
            self.close()
            self.stack.pop()
            self.add(frame.f_back.f_lineno, back=frame.f_code.co_name)
        return self


# ---- files ----
def _reset_files(files):
    base = {}
    for n in os.listdir(WORK):
        p = os.path.join(WORK, n)
        if os.path.isfile(p):
            os.remove(p)
    for n in os.listdir(DATA):
        with open(os.path.join(DATA, n), "rb") as f:
            base[n] = f.read()
    for n, b64 in files.items():
        base[n] = base64.b64decode(b64)
    for n, b in base.items():
        with open(os.path.join(WORK, n), "wb") as f:
            f.write(b)


def _read_files():
    found = {}
    for n in sorted(os.listdir(WORK)):
        p = os.path.join(WORK, n)
        if os.path.isfile(p):
            with open(p, "rb") as f:
                found[n] = f.read()
    return found


def _same(a, b):
    """Equal, allowing for tiny rounding differences in decimals."""
    a, b = (x.item() if hasattr(x, "item") and getattr(x, "size", 2) == 1 else x for x in (a, b))
    if isinstance(a, bool) != isinstance(b, bool):
        return False
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return a == b or math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-9)
    if isinstance(a, (list, tuple)) and type(a) is type(b):
        return len(a) == len(b) and all(_same(x, y) for x, y in zip(a, b))
    if isinstance(a, dict) and isinstance(b, dict):
        return a.keys() == b.keys() and all(_same(a[k], b[k]) for k in a)
    return bool(a == b)


def _error(exc, filename):
    line = getattr(exc, "lineno", None) if isinstance(exc, SyntaxError) else None
    tb = exc.__traceback__
    while tb:
        if tb.tb_frame.f_code.co_filename == filename:
            line = tb.tb_lineno
        tb = tb.tb_next
    kinds = [c.__name__ for c in type(exc).__mro__]
    return {"type": kinds[0], "kinds": kinds, "message": str(exc), "line": line}


def _run(request):
    """Run the learner's code, then the hidden tests, and return a JSON report."""
    q = json.loads(request)
    code, tests = q["code"], q.get("tests", "")
    out = io.StringIO()
    env = {"__name__": "__main__"}
    report = {"stdout": "", "value": None, "error": None, "tests": []}
    web = Web()
    _reset_files(q.get("files", {}))
    if "requests" in sys.modules:
        if q.get("setup"):
            exec(compile(q["setup"], "setup.py", "exec"), {"web": web, "__name__": "setup"})
        _open_web(web)
    elif q.get("setup"):
        exec(compile(q["setup"], "setup.py", "exec"), {"web": web, "__name__": "setup"})
    before = _read_files() if q.get("files_out") else None
    plt = sys.modules.get("matplotlib.pyplot")
    if plt:
        plt.close("all")
        plt.show = lambda *a, **k: None
    if "pandas" in sys.modules:
        sys.modules["pandas"].set_option("display.width", 100, "display.max_columns", 20)

    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
        value = None
        try:
            if q.get("trace"):
                tracer = Tracer(code, env, out)
                program = compile(code, FILE, "exec")
                sys.settrace(tracer)
                try:
                    exec(program, env)
                finally:
                    sys.settrace(None)
                tracer.close()
                report["steps"] = tracer.steps
            else:
                tree = ast.parse(code, FILE)
                last = tree.body.pop() if tree.body and isinstance(tree.body[-1], ast.Expr) else None
                exec(compile(tree, FILE, "exec"), env)
                if last is not None:
                    value = eval(compile(ast.Expression(last.value), FILE, "eval"), env)
        except BaseException as exc:
            report["error"] = _error(exc, FILE)
        plt = sys.modules.get("matplotlib.pyplot")
        if value is not None and _is_table(value):
            report["table"] = _table(value, limit=100)
            if "size" not in report["table"]:
                report["table"]["size"] = [len(value), 1]
        elif value is not None and not (plt and type(value).__module__.startswith("matplotlib")) and "matplotlib" not in repr(type(value)):
            text = repr(value)
            if "<matplotlib" not in text and "<Axes" not in text and "BarContainer" not in text:
                report["value"] = text[:20000]
        ok = report["error"] is None
        if ok and q.get("get"):
            name = q["get"]
            report["got"] = _table(env[name], name) if name in env else None
        if ok and tests:
            stdout, results = out.getvalue(), []

            def check(name, actual, expected):
                results.append({"name": name, "ok": _same(actual, expected), "actual": _short(actual, 300), "expected": _short(expected, 300)})

            def chart():
                """What the learner's first chart shows."""
                if not plt or not plt.get_fignums():
                    return {"bars": [], "lines": [], "title": "", "xlabel": "", "ylabel": "", "bottom": None}
                ax = plt.figure(plt.get_fignums()[0]).axes[0]
                side = bool(ax.patches) and len({round(p.get_height(), 6) for p in ax.patches}) == 1 and len({round(p.get_width(), 6) for p in ax.patches}) > 1
                return {
                    "bars": [float(p.get_width() if side else p.get_height()) for p in ax.patches],
                    "lines": [[float(y) for y in l.get_ydata()] for l in ax.lines],
                    "title": ax.get_title(), "xlabel": ax.get_xlabel(), "ylabel": ax.get_ylabel(),
                    "bottom": float((ax.get_xlim() if side else ax.get_ylim())[0]),
                }

            helpers = {"check": check, "_chart": chart, "_stdout": stdout, "_lines": stdout.strip().splitlines(), "_web": web, "_code": code, "_has": lambda n: n in env}
            try:
                exec(compile(tests, "tests.py", "exec"), {**env, **helpers})
            except NameError as exc:
                results.append({"name": f"Your code creates something called {exc.name}", "ok": False, "actual": "nothing with that name", "expected": str(exc.name)})
            except BaseException as exc:
                results.append({"name": "Your code could be checked", "ok": False, "actual": f"{type(exc).__name__}: {exc}", "expected": "no error"})
            report["tests"] = results
        if ok and plt:
            report["images"] = []
            for n in plt.get_fignums()[:4]:
                f = io.BytesIO()
                with warnings.catch_warnings():
                    warnings.simplefilter("ignore")
                    plt.figure(n).savefig(f, format="png", dpi=110, bbox_inches="tight")
                report["images"].append(base64.b64encode(f.getvalue()).decode())
    if before is not None:
        report["files"] = [{"name": n, "b64": base64.b64encode(b).decode(), "size": len(b)} for n, b in _read_files().items() if before.get(n) != b]
    report["stdout"] = out.getvalue()[:20000]
    return json.dumps(report)


_run
