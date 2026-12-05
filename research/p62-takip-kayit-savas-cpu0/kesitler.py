"""Aylık ham izlerden enerji, Etki ve askerî durum tablosu üretir."""
import argparse
from collections import Counter
import csv
from pathlib import Path
import sys

from ozet import read


MONTHS = {180, 188, 190, 201, 203, 204, 205, 240}
ARMS = ('k0-n', 'k0-r', 'k1-n', 'k1-r', 'k1-h', 'k2-n', 'k2-r', 'k0-common', 'k1-common', 'k2-common')
COLUMNS = ('kol ay gün devlet stok_enerji net_enerji koloni_enerji_net üretim_satırları ticaret_ağı_enerji '
           'filo_bakım stok_etki ödenen_hedef_etki koloniler gemiler filo_gücü hareketli_filo '
           'federasyon senyör müttefikler savaşlar kriz_enerji').split()


def active_ids(flags):
    return ','.join(sorted((str(key) for key, active in flags.items() if active), key=int))


def rounded(number):
    return round(number, 6)


def rows(arm, run):
    costs = Counter()
    for event in run['trace']['events']:
        if event['type'] == 'goal':
            costs[event['day'], event['actor']] += event['paid']

    for month in run['months']:
        day = month['day']
        if day % 30 or day // 30 not in MONTHS:
            continue
        feds = {member: fed['id'] for fed in month['feds'] if fed for member in fed['members']}
        for state in month['states']:
            empire = state['id']
            parts = state['incomeParts']
            net_colony = sum(row['n'] for row in parts if row['system'] is not None)
            production = sum(row['n'] for row in parts if
                             row['name'] == 'Nüfus taban üretimi' or row['name'].startswith('Bina üretimi'))
            trade = sum(row['n'] for row in parts if row['name'] == 'Ticaret ağı üretim katkısı')
            yield [arm, day // 30, day, empire, rounded(state['stock']['ene']), rounded(state['net']['ene']),
                   rounded(net_colony), rounded(production), rounded(trade), rounded(state['fleetMaintenance'] or 0),
                   rounded(state['stock']['etk']), rounded(costs[day, empire]), len(state['colonies']),
                   *map(rounded, state['military']), feds.get(empire, ''), state.get('lord', ''),
                   active_ids(state['allies']), active_ids(state['war']), state.get('crisis') == 'enerji']


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('directory', type=Path)
    args = parser.parse_args()
    writer = csv.writer(sys.stdout, delimiter='\t', lineterminator='\n')
    writer.writerow(COLUMNS)
    for arm in ARMS:
        writer.writerows(rows(arm, read(args.directory / arm / 'son.json.gz')))
