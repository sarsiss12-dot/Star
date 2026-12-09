#!/bin/sh
# TİCARET-ACİL-EKSİKLER.0 doğal kampanya: K0 (STARS_K0) ve aday (bu ağaç), 3 yapılandırma × 120 ay, 3 paralel.
# Kullanım: STARS_K0=<git archive f42cf8d3> sh research/ticaret-acil-eksikler0/kampanya.sh <çıkış dizini> [ay]
set -e;OUT=${1:?çıkış};M=${2:-120};R=$(cd "$(dirname "$0")/../.." && pwd);mkdir -p "$OUT"
for cfg in "orta 6 11" "orta 5 22" "ulu 9 404";do set -- $cfg
 for arm in K0 aday;do root=$R;[ $arm = K0 ] && root=$STARS_K0
  echo "node $R/research/ticaret-acil-eksikler0/kampanya.cjs $root $1 $2 $3 $M $OUT/$arm-$1-$2-s$3.json";done;done | xargs -P 3 -I{} sh -c '{}' 2>/dev/null
