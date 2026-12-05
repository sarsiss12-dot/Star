"""Compare completed natural campaigns with the archived P60 reference."""
import gzip
import json
from pathlib import Path
import sys


def read(path):
    with (gzip.open(path, "rt") if path.suffix == ".gz" else path.open()) as handle:
        return json.load(handle)


def public_outcome(observer, day):
    votes = [row for row in observer["votes"] if row[0] <= day]
    receipts = [row for row in observer["trips"] if row[9] <= day]
    terminal = [row for row in receipts if row[7] == "delivered"]
    openings = [row[0] for row in votes if row[1] == "borsaKur" and row[5]]
    opened = observer["borsa"]
    if opened and opened > day:
        opened = None
    signed = [row for row in observer["accepts"] if row[0] <= day and row[-2:] == [1, 1]]
    types = {}
    for row in votes:
        counts = types.setdefault(row[1], [0, 0])
        counts[0 if row[5] else 1] += 1
    return {
        "councilDay": observer["council"],
        "marketDay": opened,
        "marketVoteDays": openings,
        "votes": votes,
        "byLawPassReject": types,
        "signedAiAi": len(signed),
        "firstPost": next((row[0] for row in observer["posts"] if row[0] <= day), None),
        "firstAcceptedAiAi": signed[0][0] if signed else None,
        "firstLoadWithResult": min((row[8] for row in receipts if row[8] is not None), default=None),
        "firstDelivery": terminal[0][9] if terminal else None,
        "delivered": len(terminal),
        "lost": len(receipts) - len(terminal),
        "resources": {
            key: round(sum(row[6] for row in terminal if row[4] == key), 3)
            for key in ("ene", "min", "yiy", "ala", "tuk")
        },
        "wars": sum(row[0] <= day and row[3] == 1 for row in observer["wars"]),
    }


def economy(month):
    states = [s for s in month["states"] if s["id"] != 0]
    return {
        "day": month["day"],
        "netEnergy": round(sum(s["inc"][0] for s in states), 2),
        "netAlloys": round(sum(s["inc"][3] for s in states), 2),
        "energyDeficit": sum(s["inc"][0] < 0 for s in states),
        "shortages": sum(s["shortage"] for s in states),
        "crises": sum(bool(s["crisis"]) for s in states),
        "ships": sum(s["ships"] for s in states),
        "colonies": sum(s["colonies"] for s in states),
        "techs": sum(s["techs"] for s in states),
    }


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[2]
    comparison = read(root / "reports/codex/evidence/p60-borsa-dogal-kabul0/kampanya/kampanya.json.gz")
    directory = Path(sys.argv[1])
    rows = []
    for size in ("ulu", "s500"):
        for seed in (11, 23, 42, 123, 404):
            case = f"{size}-{seed}"
            source = directory / f"{case}.json"
            if not source.exists():
                source = source.with_suffix(".json.gz")
            if not source.exists():
                continue
            trial = read(source)
            if len(trial["months"]) < 240 and not trial["endReason"]:
                continue
            assert trial["p60"]["forced"] is None
            baseline = comparison["nc2"].get(case, comparison["nc"][case])
            common = min(len(trial["months"]), baseline["months"])
            day = trial["months"][common - 1]["day"]
            observed = trial["councilAudit"]
            row = {
                "case": case,
                "source": trial["source"],
                "months": [baseline["months"], len(trial["months"])],
                "endReason": [baseline["endReason"], trial["endReason"]],
                "commonMonth": common,
                "p60": public_outcome(baseline["obs"], day),
                "p61": public_outcome(trial["p60"], day),
                "p61Natural": public_outcome(trial["p60"], trial["months"][-1]["day"]),
                "p61UnrelatedRemovals": sum(
                    any(key != session["choice"] for key in session.get("removed", []))
                    for session in observed["sessions"]
                ),
                "p61DuplicateVotes": sum(
                    len(v["yes"] + v["no"]) != len(set(v["yes"] + v["no"]))
                    for v in observed["ballots"]
                ),
                "economy": [
                    {"month": int(m), "p60": economy(data), "p61": economy(trial["months"][int(m) - 1])}
                    for m, data in baseline["keyMonths"].items() if int(m) <= common
                ],
            }
            rows.append(row)
    print(json.dumps(rows, ensure_ascii=False, indent=2))
