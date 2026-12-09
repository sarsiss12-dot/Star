#!/bin/bash
# TİCARET-SAHA-MP-TAMAMLAMA.0 Kapı A: TE / TE500 tekrarları (sırayla, gerçek relay + 3 Chromium). Kullanım:
#   te-tekrar.sh <çıkış dizini> <etiket> <tohum> <N> [500]
# Her koşu ayrı günlük: <çıkış>/<etiket>-s<tohum>-<i>.txt ; özet satırı <çıkış>/ozet.txt
OUT=$1; TAG=$2; SEED=$3; N=$4; BIG=${5:-}
mkdir -p "$OUT"; cd "$(dirname "$0")/../.."
export STARS_CHROMIUM_PATH=${STARS_CHROMIUM_PATH:-/opt/pw-browsers/chromium}
for i in $(seq 1 $N); do
  F="$OUT/$TAG-s$SEED-$i.txt"; T0=$(date +%s)
  if [ -n "$BIG" ]; then E="MP8_TE500=1"; else E=""; fi
  env MP8_SCEN=TE $E MP8_SEED=$SEED STARS_OUTPUT="$OUT/$TAG-s$SEED-$i" timeout 1500 node tests/browser-mp8.cjs > "$F" 2>&1; RC=$?
  echo "$TAG s$SEED #$i rc=$RC $(grep -o 'GEÇEN: [0-9]* KALAN: [0-9]*' "$F" | tail -1) $(( $(date +%s)-T0 ))s fark=$(grep -c 'TE4 SAVE8 FARK' "$F")" >> "$OUT/ozet.txt"
done
