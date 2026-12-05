"""Donmuş ve kesintisiz koşuların ham karşılaştırmasını çıkarır."""
import argparse
from collections import Counter
import gzip
import json
from pathlib import Path
from statistics import median


def read(path):
    with (gzip.open(path, 'rt') if path.suffix == '.gz' else path.open()) as handle:
        return json.load(handle)


def monthly(data):
    return {row['day']: row for row in data['months'] if row['tag'] == 'month'}


def summarize(data):
    rows = monthly(data)
    fronts = [f for f in data['final']['fronts'] if 5400 < f['opened'] <= 6150]
    last = rows[max(rows)]
    live_ai = [e for e in last.get('states', []) if e['ai'] and not (e.get('dead') or e.get('wild') or e.get('crisisSide'))]
    events = data.get('trace', {}).get('events', [])
    return {
        'source': data['source'], 'mode': data['mode'], 'initial': data['initial'], 'load': data['load'],
        'second': data.get('second'), 'months': len(rows), 'end': data['final']['day'],
        'fronts180_205': len(fronts), 'frontTypes180_205': dict(Counter(f['entryKind'] for f in fronts)),
        'fronts204': [f for f in fronts if f['opened'] == 6120],
        'goalsPaid180_205': sum(e['paid'] for e in events if e['type'] == 'goal' and 5400 < e['day'] <= 6150),
        'shipsEnd': sum(e['military'][0] for e in live_ai) if live_ai else None,
        'negativeEnergyEnd': [e['id'] for e in live_ai if e['net']['ene'] < 0] if live_ai else None,
        'savedRows': [{k: row[k] for k in ('day', 'rng', 'save')} for row in rows.values() if row['day'] >= 5400],
    }


def first_month(a, b):
    left, right = monthly(a), monthly(b)
    overlap = sorted(left.keys() & right.keys())
    results = {}
    for key in ('rng', 'save', 'council', 'fronts', 'states', 'commerce', 'feds'):
        points = [d for d in overlap if key in left[d] and key in right[d]]
        results[key] = next((d for d in points if left[d][key] != right[d][key]), None)
    return {'jointMonths':len(overlap), 'firstDay':results}


def first_phase(a, b):
    left = {(r['day'], r['tag']): r for r in a.get('trace', {}).get('fine', [])}
    right = {(r['day'], r['tag']): r for r in b.get('trace', {}).get('fine', [])}
    points = [key for key in left if key in right]
    comparable_progress = a.get('fleetProgress') and b.get('fleetProgress')
    def value(row, field):
        v = row[field]
        if field == 'fleets' and not comparable_progress:
            return [f[:4] + f[5:] for f in v]
        return v
    first = {}
    for field in ('rng', 'stocks', 'fleets', 'war', 'nextFleet'):
        key = next((key for key in points if value(left[key], field) != value(right[key], field)), None)
        if key is not None:
            before, after = value(left[key], field), value(right[key], field)
            if isinstance(before, list):
                fields = [i for i, (x, y) in enumerate(zip(before, after)) if x != y]
                before, after = [[i, before[i]] for i in fields[:5]], [[i, after[i]] for i in fields[:5]]
            first[field] = {'day':key[0], 'phase':key[1], 'left':before, 'right':after}
    return {'jointPhases':len(points), 'first':first}


def perf(*paths):
    for path in paths:
        for name, row in read(path).items():
            samples = row['samples']
            pairs = {arm:[(a['cpuMs'] / b['cpuMs'] - 1) * 100
                          for a, b in zip(samples[arm], samples['k0'])] for arm in ('k1', 'k2', 'aa')}
            yield {'run':path.name, 'name':name, 'N':row['n'], 'metrics':row['metrics'], 'deltaP95':row['changes'],
                   'pairedMedian':{arm:median(values) for arm, values in pairs.items()},
                   'candidateAboveBaseline':sum(x > 0 for x in pairs['k1']),
                   'sameRng':samples['k0'][0]['rng'] == samples['k1'][0]['rng'],
                   'sameSave':samples['k0'][0]['save'] == samples['k1'][0]['save']}


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('directory', type=Path)
    parser.add_argument('perf', type=Path, nargs='*')
    args = parser.parse_args()
    runs = {p.parent.name:read(p) for p in sorted(args.directory.glob('*/son.json.gz'))}
    pairs = [(f'{arm}-{left}', f'{arm}-{right}') for arm in ('k0', 'k1', 'k2')
             for left, right in (('n', 'r'), ('n', 'n-bare'), ('r', 'r-bare'), ('n', 'h'), ('r', 'h'))]
    pairs += [('k1-common', 'k1-common-bare'), ('k1-common', 'k1-r'), ('k1-common', 'k1-common-r2'),
              ('k0-common', 'k1-common'), ('k1-common', 'k2-common'), ('k1-n', 'k2-n')]
    results = {'runs':{key:summarize(value) for key,value in runs.items()},
               'pairs': {a+'/'+b:{'monthly':first_month(runs[a], runs[b]), 'phase':first_phase(runs[a], runs[b])}
                         for a,b in pairs if a in runs and b in runs}, 'perf':list(perf(*args.perf))}
    print(json.dumps(results, ensure_ascii=False, indent=2))
