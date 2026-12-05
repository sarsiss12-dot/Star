"""İki bitmiş ham Node koşusunun paket, hata ve adaptör farkını çıkar."""
import json
import re
import sys
from collections import Counter
from pathlib import Path

FIELDS = ("status", "pass", "fail", "exitCode", "timedOut")
FAILURE = re.compile(r"^\s*(?:✗|FAIL |AssertionError|ReferenceError|TypeError)")


def read(directory):
    data = json.loads((directory / "summary.json").read_text())
    rows = {r["name"]: {k: r[k] for k in FIELDS} for r in data["results"]}
    failures = {}
    for name, row in rows.items():
        if row["status"] in ("FAIL", "TIMEOUT"):
            content = (directory / (name + ".log")).read_text(encoding="utf8")
            failures[name] = [line.strip() for line in content.splitlines() if FAILURE.match(line)]
    return {"suites": data["suites"], "pass": data["pass"], "fail": data["fail"],
            "durMs": data["durationMs"], "workers": data["concurrency"],
            "status": Counter(r["status"] for r in rows.values()),
            "skipped": data["skipped"], "rows": rows, "failures": failures}


def legacy(directory):
    return {row["f"]: row for row in json.loads((directory / "legacy.json").read_text())}


if __name__ == "__main__":
    p0, p1 = map(Path, sys.argv[1:])
    a, b = read(p0), read(p1)
    before, after = a.pop("rows"), b.pop("rows")
    a_fail, b_fail = a.pop("failures"), b.pop("failures")
    keys = sorted(before.keys() | after.keys())
    mode_a, mode_b = legacy(p0), legacy(p1)
    report = {"k0": a, "k1": b,
              "packageDelta": [{"name": name, "k0": before.get(name), "k1": after.get(name)}
                               for name in keys if before.get(name) != after.get(name)],
              "failureTextDelta": [{"name": n, "k0": a_fail.get(n), "k1": b_fail.get(n)}
                                   for n in sorted(a_fail.keys() | b_fail.keys()) if a_fail.get(n) != b_fail.get(n)],
              "notRun": [n for n in keys if after.get(n, {}).get("status") == "NOT RUN"],
              "legacyPackages": [len(mode_a), len(mode_b)],
              "legacyDelta": [n for n in sorted(mode_a.keys() | mode_b.keys()) if mode_a.get(n) != mode_b.get(n)]}
    print(json.dumps(report, ensure_ascii=False, indent=2))
