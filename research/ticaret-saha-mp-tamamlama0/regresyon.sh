#!/bin/bash
# TİCARET-SAHA-MP-TAMAMLAMA.0 Chromium regresyonları — SIRAYLA (aynı anda tek tarayıcı testi).
# Kullanım: bash research/ticaret-saha-mp-tamamlama0/regresyon.sh <kanıt dizini> [senaryo...]
set -u
cd "$(dirname "$0")/../.."
OUT=$(realpath -m "$1");shift;mkdir -p "$OUT"
while [ -f "$OUT/.bekle" ]; do sleep 10; done   # isteğe bağlı bekletme: kanıt dizininde .bekle varken başlamaz
export STARS_CHROMIUM_PATH=${STARS_CHROMIUM_PATH:-/opt/pw-browsers/chromium}
LIST=${*:-"TE TE500 SPTAE AM AM500 LH LH500 DA DB N R J BS BI BZ TI CB BP I PWA SPAMB SPLHS SPBSP SPBIS SPTT SPTSE SPTM5 SPP59 SPBPY SPUV2 SPUT2"}
for s in $LIST;do
  case $s in
    TEK0) cmd="env MP8_SCEN=TE STARS_RELAY_ROOT=${K0:?K0 kökü} STARS_OUTPUT=$OUT/TEK0 node tests/browser-mp8.cjs";;
    TE500) cmd="env MP8_SCEN=TE MP8_TE500=1 STARS_OUTPUT=$OUT/TE500 node tests/browser-mp8.cjs";;
    SPTAE) cmd="env STARS_OUTPUT=$OUT/sp-ticaret-acil-eksikler node tests/browser-ticaret-acil-eksikler0-sp.cjs";;
    AMK0) cmd="env MP8_SCEN=AM STARS_RELAY_ROOT=${K0:?K0 kökü} STARS_OUTPUT=$OUT/AMK0 node tests/browser-mp8.cjs";;
    AM500) cmd="env MP8_SCEN=AM MP8_AM500=1 STARS_OUTPUT=$OUT/AM500 node tests/browser-mp8.cjs";;
    SPAMB) cmd="env STARS_OUTPUT=$OUT/sp-ambargo node tests/browser-ai-ambargo-denge0-sp.cjs";;
    SPLHS) cmd="env STARS_OUTPUT=$OUT/sp-liman-harita node tests/browser-liman-harita-secim0-sp.cjs";;
    SPBSP) cmd="env STARS_OUTPUT=$OUT/sp-borsa-sade node tests/browser-borsa-sade-panel0-sp.cjs";;
    SPBIS) cmd="env STARS_OUTPUT=$OUT/sp-borsa-ilan-suresiz node tests/browser-borsa-ilan-suresiz0-sp.cjs";;
    SPTT) cmd="env STARS_OUTPUT=$OUT/sp-ticaret-tamamlama node tests/browser-ticaret-tamamlama0-sp.cjs";;
    SPTSE) cmd="env STARS_OUTPUT=$OUT/sp-ticaret-son-eksikler node tests/browser-ticaret-son-eksikler0-sp.cjs";;
    SPTM5) cmd="env STARS_OUTPUT=$OUT/sp-ticaret-menzil5 node tests/browser-ticaret-menzil5-sp.cjs";;
    SPP59) cmd="env STARS_OUTPUT=$OUT/sp-p59-borsa node tests/browser-p59-borsa-sp.cjs";;
    LHK0) cmd="env MP8_SCEN=LH STARS_RELAY_ROOT=${K0:?K0 kökü} STARS_OUTPUT=$OUT/LHK0 node tests/browser-mp8.cjs";;
    LH500) cmd="env MP8_SCEN=LH MP8_LH500=1 STARS_OUTPUT=$OUT/LH500 node tests/browser-mp8.cjs";;
    R) cmd="env MP8_SCEN=R MP8_MONTHS=6 STARS_OUTPUT=$OUT/R node tests/browser-mp8.cjs";;
    I) cmd="env MP8_SCEN=I MP8_I_MIN=8 STARS_OUTPUT=$OUT/I node tests/browser-mp8.cjs";;
    SPBPY) cmd="env STARS_OUTPUT=$OUT/sp-bilim-panel node tests/browser-bilim-panel-yenileme0-sp.cjs";;
    SPUV2) cmd="env SP_DPR=2 SP_VIEWS=800x360,844x390,915x412 STARS_OUTPUT=$OUT/sp-son-eksikler-dpr2 node tests/browser-ticaret-son-eksikler0-sp.cjs";;
    SPUT2) cmd="env SP_DPR=2 SP_VIEWS=800x360,844x390,915x412 STARS_OUTPUT=$OUT/sp-tamamlama-dpr2 node tests/browser-ticaret-tamamlama0-sp.cjs";;
    BR500) cmd="env MP8_SCEN=BR MP8_BR500=1 STARS_OUTPUT=$OUT/BR500 node tests/browser-mp8.cjs";;
    TD500) cmd="env MP8_SCEN=TD MP8_TD500=1 STARS_OUTPUT=$OUT/TD500 node tests/browser-mp8.cjs";;
    PWA) cmd="env STARS_OUTPUT=$OUT/pwa-96h10 node tests/browser-96h10.cjs";;
    *) cmd="env MP8_SCEN=$s STARS_OUTPUT=$OUT/$s node tests/browser-mp8.cjs";;
  esac
  f=$OUT/$s.txt;case $s in SP*) f=$OUT/sp-$s.txt;; esac;[ "$s" = PWA ] && f=$OUT/pwa-96h10.txt
  echo "=== $s $(date -u +%FT%TZ) $cmd" > "$f"
  timeout 3600 $cmd >> "$f" 2>&1;echo "EXIT $?" >> "$f"
  echo "BITTI $s $(grep -E 'GEÇEN' "$f" | tail -1) $(tail -1 "$f")"
done
echo HEPSI-BITTI
