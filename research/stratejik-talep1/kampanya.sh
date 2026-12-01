#!/bin/bash
# STRATEJİK-TALEP.1 doğal kampanya kolları. Kullanım:
#   research/stratejik-talep1/kampanya.sh <çıkış dizini> <kök dizini> "tohum ay boyut ai" ...
# Kök = sabit kopya (git archive / cp), çalışma ağacına bağ DEĞİL. Gözlemci: kaynak-pilot gozlem.js + huni.js (salt okunur).
# Örnek: kampanya.sh out/p2 /kök/p2 "23 180 s500 16" "404 180 s500 16" "11 120 s500 16" "11 240 ulu 9" "99 120 ulu 9" "404 120 ulu 9"
set -e
out=$1;root=$2;shift 2;mkdir -p "$out"
here=$(cd "$(dirname "$0")"/../.. && pwd)
obs=$(mktemp);cat "$here/research/stratejik-kaynak-pilot0/gozlem.js" "$here/research/stratejik-talep1/huni.js" > "$obs"
export STARS_FAST_CAMPAIGN=1 STARS_OBSERVER=$obs
for c in "$@"; do set -- $c
 [ -s "$out/$3-$1.json" ] && continue
 while [ $(jobs -r | wc -l) -ge ${JOBS:-4} ]; do wait -n; done
 node "$here/research/ticaret-kok-neden0/campaign.cjs" $1 $2 "$out/$3-$1.json" "$root" $3 $4 > "$out/$3-$1.log" 2>&1 &
done; wait
