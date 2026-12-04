#!/bin/bash
# P60-BORSA-DOĞAL-KABUL.0 kampanya kolları. Kullanım:
#   research/p60-borsa-dogal-kabul0/kampanya.sh <çıkış dizini> <kök dizini> "tohum ay boyut ai" ...
# Kök = sabit kopya (git archive), çalışma ağacına bağ DEĞİL. Gözlemci research/p60-borsa-dogal-kabul0/gozlem.js (salt okunur).
# P59_FORCE_BORSA=<ay> verilirse KONTROLLÜ kol (Konsey + borsaKur o ay zorla açılır); verilmezse doğal kol.
set -e
out=$1;root=$2;shift 2;mkdir -p "$out"
here=$(cd "$(dirname "$0")"/../.. && pwd)
export STARS_FAST_CAMPAIGN=1 STARS_OBSERVER=$here/research/p60-borsa-dogal-kabul0/gozlem.js
for c in "$@"; do set -- $c
 [ -s "$out/$3-$1.json" ] && grep -q '"end"' "$out/$3-$1.json" && [ -s "$out/$3-$1.log" ] && continue
 while [ $(jobs -r | wc -l) -ge ${JOBS:-2} ]; do wait -n; done
 node "$here/research/ticaret-kok-neden0/campaign.cjs" $1 $2 "$out/$3-$1.json" "$root" $3 $4 > "$out/$3-$1.log" 2>&1 &
done; wait
