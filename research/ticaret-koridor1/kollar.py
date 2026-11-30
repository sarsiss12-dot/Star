"""PR85'in C (keşif) ve D (canlı liman tanıma) kararlarını ayrı köklere çıkarır."""
import gzip
import json
from pathlib import Path
import subprocess
import sys

BASE = '12d42a2ea5f0ea96d6ba391ecbfd19067fc78702'
P57 = 'ec0fa3b72c65b2a2a7cd1f8143da6e99fbd4cb28'
out = Path(sys.argv[1]).resolve()


def git_file(commit, filename):
    return subprocess.check_output(['git', 'show', f'{commit}:{filename}'])


def restore_sections(current, old, sections):
    for start, end in sections:
        current = current[:current.index(start)] + old[old.index(start):old.index(end)] + current[current.index(end):]
    return current


for filename in json.loads(git_file(BASE, 'RELEASE-MANIFEST.json'))['files']:
    data = git_file(BASE, filename)
    for arm in ('abak', 'dar', 'koruma', 'liman'):
        target = out / arm / filename
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
main = restore_sections((out / 'abak/main.js').read_text(), git_file(P57, 'main.js').decode(), [
    ('function explorationContext(', '/* One observer contract'),
    ('function explorationRoute(', 'function explorationReservations('),
    ('function autoExploreTick(', 'function restoreExploration('),
])
main = (main.replace(',exploreSensors=new Map()', '')
        .replace('explorationContext(eMove,exploreSensors)', 'explorationContext(eMove)')
        .replace('explorationContext(e,new Map())', 'explorationContext(e)'))
(out / 'liman/main.js').write_text(main)
(out / 'koruma/main.js').write_text(main[:main.index('function sharedSensorCoverage(')] + main[main.index('// A recipient'):])
commerce = restore_sections((out / 'abak/commerce.js').read_text(), git_file(P57, 'commerce.js').decode(), [
    (' identifiedPort(', ' relay('),
    (' aiTick(){', ' aiPartnerOffers('),
])
(out / 'koruma/commerce.js').write_text(commerce)
patch = Path('reports/codex/evidence/ticaret-temas0/kampanya/kontrollu/dar-deney.patch.gz')
subprocess.run(['patch', '-s', '-d', str(out / 'dar'), '-p1'], input=gzip.decompress(patch.read_bytes()), check=True)

# A moving scout from an older save can have no exploration reservation.
draft = out / "dar/main.js"
draft.write_text(draft.read_text().replace("f.explore.sharedContact", "f.explore?.sharedContact"))
