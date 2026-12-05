"""K0, K1 ve K2 doğal koşularını ortak oyun ufkunda karşılaştır."""
import argparse
import importlib.util
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
EVIDENCE = ROOT / "reports/codex/evidence"
SPEC = importlib.util.spec_from_file_location(
    "p61_ozet", ROOT / "research/p61-konsey-borsa0/ozet.py"
)
P61 = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(P61)


def full(path):
    if not path:
        return None
    for f in (path, path.with_suffix(".json.gz")):
        if f.exists():
            data = P61.read(f)
            if len(data["months"]) >= 240 or data["endReason"]:
                return data
    return None


def normalize(data, original):
    if not data:
        return {"obs": original["obs"], "duration": original["months"],
                "end": original["endReason"], "snapshots": original["keyMonths"],
                "audit": {}, "source": "8efcd52d14960c2a22788056c6d0a45e716faa3c"}
    assert data["p60"]["forced"] is None
    return {"obs": data["p60"], "duration": len(data["months"]), "end": data["endReason"],
            "snapshots": {str(i): v for i, v in enumerate(data["months"], 1)},
            "audit": data["councilAudit"], "source": data["source"], "genesisSave": data["start"],
            "ledger": data.get("p62")}


def metrics(arm, finish):
    day = min(arm["duration"], finish) * 30
    observed = P61.public_outcome(arm["obs"], day)
    observed["fee"] = sum(row[3] for row in arm["obs"]["feeAt"] if row[0] <= day)
    observed["marketMonths"] = round((day - observed["marketDay"]) / 30, 3) if observed["marketDay"] else 0
    observed["deliveriesPerActiveMonth"] = (
        round(observed["delivered"] / observed["marketMonths"], 3) if observed["marketMonths"] else None
    )
    if observed["marketMonths"] and observed["marketDay"]:
        months = range(observed["marketDay"] // 30 + 1, min(arm["duration"], finish) + 1)
        samples = [len(arm["snapshots"][str(m)]["states"]) for m in months if str(m) in arm["snapshots"]]
        observed["aiMonthSamples"] = len(samples)
        observed["deliveriesPerAiMonth"] = (
            round(observed["delivered"] / sum(samples), 4) if len(samples) == len(months) and sum(samples) else None
        )
    observed["instantGoods"] = arm["obs"]["instantGoods"]
    return observed


def run(args):
    p60 = P61.read(EVIDENCE / "p60-borsa-dogal-kabul0/kampanya/kampanya.json.gz")
    wide_archive = EVIDENCE / "p61-konsey-borsa-oncelik0/dogal"
    rows = []
    for size in ("ulu", "s500"):
        for seed in (11, 23, 42, 123, 404):
            case = f"{size}-{seed}.json"
            narrow = full(args.k1 / case)
            wide = full(args.k2 / case) if args.k2 else None
            wide = wide or full(wide_archive / case)
            if not narrow or not wide:
                continue
            base = p60["nc2"].get(case[:-5], p60["nc"][case[:-5]])
            raw = [full(args.k0 / case) if args.k0 else None, narrow, wide]
            arms = [normalize(data, base) for data in raw]
            common = min(a["duration"] for a in arms)
            row = {"case": case[:-5], "commonMonth": common}
            for label, a in zip(("k0", "k1", "k2"), arms):
                row[label] = {k: a.get(k) for k in ("source", "genesisSave", "duration", "end")}
                row[label]["throughOwnEnd"] = metrics(a, a["duration"])
                row[label]["throughCommonEnd"] = metrics(a, common)
                row[label]["economy"] = {m: P61.economy(a["snapshots"][m]) for m in map(str, (60, 120, 168, 180, 240))
                    if int(m) <= common and m in a["snapshots"]}
                row[label]["campaigns"] = a["audit"].get("sessions", [])
                row[label]["ledger"] = a.get("ledger")
                row[label]["warEvents"] = [w for w in a["obs"]["wars"] if w[0] <= common * 30 and w[3] == 1]
            rows.append(row)
    print(json.dumps(rows, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("k1", type=Path)
    ap.add_argument("--k0", type=Path)
    ap.add_argument("--k2", type=Path)
    run(ap.parse_args())
