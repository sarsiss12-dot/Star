"""Özdeş pilot dağılımlarında aynı ayı ve ilk ayrışmayı raporlar."""
from collections import Counter
import gzip
import json
from math import ceil
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT / 'reports/codex/evidence/ticaret-temas0/kampanya/ham'
DATA = Path(sys.argv[1])
RARE = {'nul', 'aet'}


def load(path):
    if not path.exists() and path.suffix == '.json':
        path = path.with_suffix('.json.gz')
    with (gzip.open(path, 'rt') if path.suffix == '.gz' else path.open()) as src:
        return json.load(src)


def summarize(run, through):
    months = run['months'][:through]
    last = months[-1]
    seen = {r: {k: {} for k in ('known', 'extract', 'apply', 'mines', 'made', 'stock')} for r in ('nul', 'aet')}
    for month in months:
        for e in month['states']:
            for row in e.get('strategic', []):
                target = seen[row['key']]
                for metric, events in target.items():
                    if row[metric]:
                        events.setdefault(e['id'], month['day'])
    rare_loads = [x for x in run['loads'] if x['day'] <= last['day'] and x['r'] in RARE]
    rare_receipts = [x for x in run['receipts'] if x['day'] <= last['day'] and x['r'] in RARE]
    return dict(day=last['day'], months=through, rng=last['rng'], endDays=len(run['months']),
                naturalEnd=run['endReason'], firstByResource=seen,
                loads=rare_loads, receipts=rare_receipts,
                classicLoads=sum(x['day'] <= last['day'] and x['r'] not in RARE for x in run['loads']),
                classicDeliveries=sum(x['day'] <= last['day'] and x['r'] not in RARE and x['status']=='delivered' for x in run['receipts']),
                colonies=sum(x['colonies'] for x in last['states']), ships=sum(x['ships'] for x in last['states']),
                technology=sum(x['techs'] for x in last['states']),
                reserves={k:round(sum(e['stocks'][i] for e in last['states']),2) for i,k in enumerate(('ene','min','yiy','ala','tuk'))},
                wars=sum(x.get('wars',0) for x in last['states']) if any('wars' in x for x in last['states']) else None,
                federalTypes=dict(Counter(f[0] for f in last['feds'])), alive=len(last['states']),
                shortageMonths=sum(x['shortage'] for m in months for x in m['states']),
                crisisMonths=dict(Counter(x['crisis'] for m in months for x in m['states'] if x['crisis'])),
                portalBlocks=dict(Counter(x[3] for x in run['notes'] if x[0]<=last['day'])))


def sampled_supply(run):
    """Monthly upper bounds; the trace does not prove willingness, live intel or a route."""
    result = {}
    for key, required in [('nul', 4), ('aet', 3)]:
        counts = dict(producerMonths=0, producerMonthsWithOrderStock=0,
                      externalBuyerPairMonths=0, externalBuyerPairMonthsWithPorts=0,
                      externalBuyerPairMonthsWithRecordedPact=0)
        for month in run['months']:
            states = [(e, next(r for r in e['strategic'] if r['key'] == key))
                      for e in month['states'] if e['id'] != 0]
            for seller, stock in states:
                if not stock['mines']:
                    continue
                counts['producerMonths'] += 1
                if stock['stock'] < 1:
                    continue
                counts['producerMonthsWithOrderStock'] += stock['stock'] >= required
                for buyer, demand in states:
                    missing = ceil(required - demand['stock'])
                    if seller['id'] == buyer['id'] or demand['mines'] or not demand['apply']:
                        continue
                    if not 0 < missing <= stock['stock']:
                        continue
                    counts['externalBuyerPairMonths'] += 1
                    if not seller['ports'] or not buyer['ports']:
                        continue
                    counts['externalBuyerPairMonthsWithPorts'] += 1
                    pair = '_'.join(map(str, sorted((seller['id'], buyer['id']))))
                    if run['pairDates'].get(pair, float('inf')) <= month['day']:
                        counts['externalBuyerPairMonthsWithRecordedPact'] += 1
        result[key] = counts
    return result


rows=[]
for size, seed in [('ulu', 11), ('ulu', 99), ('ulu', 404), ('s500', 11), ('s500', 23), ('s500', 404)]:
    prefix=f'{size}-{seed}'
    off,on=(load(DATA / f'{mode}-{prefix}.json') for mode in ('kapali','acik'))
    assert off['deposits']==on['deposits'] and off['start']==on['start'], prefix
    n=min(len(off['months']),len(on['months']))
    old=load(BASE/f'kontrol-{prefix}.json.gz')
    classicThrough=min(n,len(old['months']))
    rows.append(dict(size=size,seed=seed,source=on['source'],deposits=on['deposits'],common=n,
                     off=summarize(off,n), on=summarize(on,n), onNatural=summarize(on,len(on['months'])),
                     naturalSupply=sampled_supply(on),
                     classicCommon=classicThrough, p57=summarize(old,classicThrough), onVsP57=summarize(on,classicThrough),
                     firstSampledSaveDifference=next((a['day'] for a,b in zip(off['months'],on['months']) if a.get('save')!=b.get('save')),None),
                     firstRng=next((a['day'] for a,b in zip(off['months'],on['months']) if a['rng']!=b['rng']),None),
                     sameEnd=off['end']==on['end']))
print(json.dumps(rows,ensure_ascii=False,indent=2))
