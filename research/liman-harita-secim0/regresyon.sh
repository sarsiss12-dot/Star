#!/bin/bash
# LİMAN-HARİTA-SEÇİM.0 Chromium regresyonları — SIRAYLA (aynı anda tek tarayıcı testi).
# Kullanım: bash research/liman-harita-secim0/regresyon.sh <kanıt dizini> [senaryo...]
set -u
cd "$(dirname "$0")/../.."
OUT=$(realpath -m "$1");shift;mkdir -p "$OUT"
export STARS_CHROMIUM_PATH=${STARS_CHROMIUM_PATH:-/opt/pw-browsers/chromium}
LIST=${*:-"LH500 DA DB N R J BP I BS BI BZ TI CB PWA"}
for s in $LIST;do
  case $s in
    LHK0) cmd="env MP8_SCEN=LH STARS_RELAY_ROOT=${K0:?K0 kökü} STARS_OUTPUT=$OUT/LHK0 node tests/browser-mp8.cjs";;
    LH500) cmd="env MP8_SCEN=LH MP8_LH500=1 STARS_OUTPUT=$OUT/LH500 node tests/browser-mp8.cjs";;
    R) cmd="env MP8_SCEN=R MP8_MONTHS=6 STARS_OUTPUT=$OUT/R node tests/browser-mp8.cjs";;
    I) cmd="env MP8_SCEN=I MP8_I_MIN=8 STARS_OUTPUT=$OUT/I node tests/browser-mp8.cjs";;
    PWA) cmd="env STARS_OUTPUT=$OUT/pwa-96h10 node tests/browser-96h10.cjs";;
    *) cmd="env MP8_SCEN=$s STARS_OUTPUT=$OUT/$s node tests/browser-mp8.cjs";;
  esac
  f=$OUT/$s.txt;[ "$s" = PWA ] && f=$OUT/pwa-96h10.txt
  echo "=== $s $(date -u +%FT%TZ) $cmd" > "$f"
  timeout 3600 $cmd >> "$f" 2>&1;echo "EXIT $?" >> "$f"
  echo "BITTI $s $(grep -E 'GEÇEN' "$f" | tail -1) $(tail -1 "$f")"
done
echo HEPSI-BITTI
