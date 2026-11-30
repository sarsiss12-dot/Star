"""Sabit ortak ay, ilk RNG/iş ayrışması ve ödemeli fiziksel kargo muhasebesi."""
from collections import Counter
import gzip
import importlib.util
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
HISTORY = ROOT / 'reports/codex/evidence/ticaret-temas0/kampanya'
tmp = Path(sys.argv[1])
sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location('temas', ROOT / 'research/ticaret-temas0/ozet.py')
temas = importlib.util.module_from_spec(spec)
spec.loader.exec_module(temas)


def read(filename):
    if not filename.exists():
        filename = filename.with_suffix(filename.suffix + '.gz')
        if not filename.exists():
            return None
    reader = gzip.open if filename.suffix == '.gz' else open
    with reader(filename, 'rt') as file:
        return json.load(file)


def cargo_effects(data, cutoff):
    details = []
    for day, lower, upper, code, payload in data['notes']:
        if code != 'trade-urgent-cargo' or day > cutoff:
            continue
        choice = json.loads(payload)
        offer = choice['offer']
        contract = next((x for x in data['deals'] if x.get('id') is not None and
                         (x['day'], x['from'], x['to'], x['give'], x['want']) ==
                         (day, offer['from'], offer['to'], offer['give'], offer['want'])), None)
        assert contract is not None
        receipts = [r for r in data['receipts'] if r.get('contract') == contract['id'] and r['day'] <= cutoff]
        details.append({'contract': contract, 'choice': choice, 'receipts': receipts,
                        'timely': any(r['status'] == 'delivered' and r['day'] < day + choice['deadline'] for r in receipts)})
    return details


def compare(size, seed, months):
    file = f'{size}-{seed}.json'
    roots = {
        'p57': HISTORY / 'ham' / f'kontrol-{file}.gz',
        'pr85': HISTORY / 'ham' / f'aday-{file}.gz',
    }
    if size == 's500' and seed == 11 and months == 132:
        roots = {arm: HISTORY / 'uzatma' / f'{prefix}-{file}.gz'
                 for arm, prefix in [('p57', 'kontrol'), ('pr85', 'aday')]}
    roots.update({arm: tmp / arm / file for arm in ('koruma', 'dar', 'liman', 'aday')})
    arms = {}
    for arm, root in roots.items():
        row = read(root)
        if row and (len(row['months']) >= months or row['endReason']):
            arms[arm] = row
    n = min((len(x['months']) for x in arms.values()), default=0)
    if not n:
        return {'size': size, 'seed': seed, 'requested': months, 'status': 'NOT RUN'}
    result = {'size': size, 'seed': seed, 'requested': months, 'common': min(n, months), 'arms': {}}
    control = arms.get('liman') or arms['p57']
    for arm, row in arms.items():
        count = result['common']
        cutoff = row['months'][count-1]['day']
        s = temas.summarize(row, count)
        s['endMonth'] = len(row['months'])
        s['naturalEnd'] = row['endReason']
        s['scienceCauses'] = Counter(e['why'] for e in row['contactAudit']['scienceLosses'] if e['day'] <= cutoff)
        s['urgentCargo'] = cargo_effects(row, cutoff)
        s['rngFirstVsLiman'] = next((a['day'] for a,b in zip(row['months'][:count], control['months'][:count])
                                    if a['rng'] != b['rng']), None)
        s['checkpointVsLiman'] = [{'day': a['day'], 'saveEqual': a['save'] == b['save'], 'rngEqual': a['rng'] == b['rng']}
                                  for a,b in zip(row['months'][:count], control['months'][:count]) if a.get('save') and b.get('save')]
        result['arms'][arm] = s
    if 'aday' in arms:
        left, right = arms['p57'], arms['aday']
        limit = min(months, len(left['months']), len(right['months']))
        result['direct'] = {'common': limit, **{key: temas.summarize(row, limit)
                                               for key, row in [('p57', left), ('aday', right)]}}
    if 'aday' in arms and 'liman' in arms:
        left, right = arms['liman'], arms['aday']
        result['economicSameEnd'] = left['end'] == right['end']
        result['economicSameMonthlyRng'] = [(m['day'], m['rng']) for m in left['months']] == [
            (m['day'], m['rng']) for m in right['months']]
    return result


matrix = [('s500', 11, 120), ('s500', 11, 132), ('s500', 23, 120), ('s500', 404, 120),
          ('ulu', 11, 240), ('ulu', 99, 240), ('ulu', 404, 240)]
print(json.dumps([compare(*cell) for cell in matrix], ensure_ascii=False, indent=2))
