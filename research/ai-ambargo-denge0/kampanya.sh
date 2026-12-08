#!/bin/bash
# AI-AMBARGO-DENGE.0 (PR #98 kopyası) kampanya kolları (doğal; oyuncu girdisi yok, dışarıdan trust/ambargo/oy zorlaması yok).
# Kullanım: research/ai-otomatik-ambargo-olcum0/kampanya.sh <çıkış dizini> "<kol> <kök> <boyut> <ai> <tohum> <ay> <obs|bare> [etiket]" ...
# Kök = git archive sabit kopyası (K0 = PR #103 a654a61, aday = çalışma ağacının git archive kopyası); çalışma ağacına bağ DEĞİL.
set -e
out=$1;shift;mkdir -p "$out"
here=$(cd "$(dirname "$0")" && pwd)
for c in "$@"; do set -- $c
 f="$out/$1-$3-$4-$5-$7${8:+-$8}.json"
 [ -s "$f" ] && continue
 while [ $(jobs -r | wc -l) -ge ${JOBS:-4} ]; do wait -n; done
 node "$here/kampanya.cjs" "$2" $3 $4 $5 $6 "$f" $7 > "${f%.json}.log" 2>&1 &
done; wait
