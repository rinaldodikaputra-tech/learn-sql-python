import ast, contextlib, io, json, sys, traceback


def _run(code, tests):
    """Run the learner's code, then the hidden tests, and return a JSON report."""
    out = io.StringIO()
    env = {"__name__": "__main__"}
    report = {"stdout": "", "value": None, "error": None, "tests": []}

    def error_info(exc, filename):
        line = getattr(exc, "lineno", None) if isinstance(exc, SyntaxError) else None
        for frame in traceback.extract_tb(exc.__traceback__):
            if frame.filename == filename:
                line = frame.lineno
        return {"type": type(exc).__name__, "message": str(exc), "line": line}

    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
        try:
            tree = ast.parse(code, "your_code.py")
            last = tree.body.pop() if tree.body and isinstance(tree.body[-1], ast.Expr) else None
            exec(compile(tree, "your_code.py", "exec"), env)
            if last is not None:
                value = eval(compile(ast.Expression(last.value), "your_code.py", "eval"), env)
                if value is not None:
                    report["value"] = repr(value)
        except BaseException as exc:
            report["error"] = error_info(exc, "your_code.py")
        if tests and report["error"] is None:
            env["_stdout"] = out.getvalue()
            env["_tests"] = []

            def check(name, actual, expected):
                ok = bool(actual == expected)
                env["_tests"].append({"name": name, "ok": ok, "actual": repr(actual), "expected": repr(expected)})

            env["check"] = check
            try:
                exec(compile(tests, "tests.py", "exec"), env)
            except BaseException as exc:
                info = error_info(exc, "tests.py")
                env["_tests"].append({"name": "Your code could be checked", "ok": False,
                                      "actual": f"{info['type']}: {info['message']}", "expected": "no error"})
            report["tests"] = env["_tests"]
    report["stdout"] = out.getvalue()[:20000]
    return json.dumps(report)


_run
