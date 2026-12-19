"""Eşleştirilmiş Chromium JSONL bloklarından yeniden üretilebilir CPU özeti."""
import json
import math
import statistics
import sys
from pathlib import Path


def stats(values):
    return dict(n=len(values), minimum=min(values), median=statistics.median(values),
                p95=sorted(values)[math.ceil(len(values) * .95) - 1], maximum=max(values))


for file in map(Path, sys.argv[1:]):
    rows = [json.loads(line) for line in file.read_text().splitlines()]
    for size in dict.fromkeys(r["size"] for r in rows):
        selected = [r for r in rows if r["size"] == size and r["order"] != "AAAA"]
        if not selected:
            continue
        by_arm = {a: [r for r in selected if r["arm"] == a] for a in "AB"}
        fields = {}
        for field in ("dailyCpuMs", "monthCpuMs"):
            a, b = ([row[field] for row in by_arm[arm]] for arm in "AB")
            order = {}
            for label in ("ABBA", "BAAB"):
                ratios = []
                for block in sorted({r["block"] for r in selected if r["order"] == label}):
                    groups = [[r[field] for r in by_arm[arm] if r["block"] == block] for arm in "AB"]
                    if all(groups):
                        ratios.append(statistics.median(groups[1]) / statistics.median(groups[0]))
                order[label] = ratios
            result = {"A": stats(a), "B": stats(b), "ratio": statistics.median(b) / statistics.median(a),
                      "pairedRatios": order}
            fields[field] = result
        print(json.dumps({"run": file.stem, "size": size, **fields,
                          "sameStart": len({r["startHash"] for r in selected}) == 1,
                          "sameEnd": len({r["endHash"] for r in selected}) == 1,
                          "sameRng": len({(r["daily"]["rng"], r["month"]["rng"]) for r in selected}) == 1}))
