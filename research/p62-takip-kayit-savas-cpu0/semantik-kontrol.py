"""Aynı 180. ay Save8'inden ilk aylık enerji ve Etki devamı eşit olmalı."""
import argparse
from pathlib import Path

from ozet import read


parser = argparse.ArgumentParser()
parser.add_argument('directory', type=Path)
args = parser.parse_args()
npath = args.directory / 'k1-n'
rpath = args.directory / 'k1-r'
n = read(npath / 'son.json.gz')
r = read(rpath / 'son.json.gz')
n180 = next(x for x in n['months'] if x['day'] == 5400)
assert n180['save'] == r['initial'], 'Kesit SHA eşitliği sağlanmadı'
assert n180['rng'] == r['months'][0]['rng'], 'İlk RNG eşitliği sağlanmadı'
n181 = next(x for x in n['months'] if x['day'] == 5430)
r181 = next(x for x in r['months'] if x['day'] == 5430)
for resource in ('ene','etk'):
    a = n181['states'][2]['stock'][resource]
    b = r181['states'][2]['stock'][resource]
    assert abs(a - b) < 1e-9, f'Gün 5430 devlet 2 kaynak {resource}, N={a}, R={b}'
