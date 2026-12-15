#!/bin/bash
# SON-DÜZELTME-TİCARET5A B koşuları: olgun kayıtlardan kısa doğal devam (gözlemci açık) + gözlemci kapalı A/A.
# Kullanım: bash research/son-duzeltme-ticaret5a/kos.sh  (çalışma ağacının kökünden)
K=reports/codex/evidence/teknik-kabul0/C/kampanya/kayit; E=reports/codex/evidence/son-duzeltme-ticaret5a/b; G=research/son-duzeltme-ticaret5a/gozlem.cjs
mkdir -p $E
run(){ "$@" >> $E/kos.log 2>&1; }
( run node $G . $K/h500-123-ay300.sav.gz 12 $E/h500-123-obs1.json ) &
( run node $G . $K/h500-404-ay300.sav.gz 12 $E/h500-404-obs1.json ) &
( OBS=0 run node $G . $K/h500-123-ay300.sav.gz 12 $E/h500-123-obs0.json ) &
( for s in 11 123 404; do run node $G . $K/h100-$s-ay240.sav.gz 24 $E/h100-$s-obs1.json; done; OBS=0 run node $G . $K/h100-11-ay240.sav.gz 24 $E/h100-11-obs0.json; OBS=0 run node $G . $K/h100-404-ay240.sav.gz 24 $E/h100-404-obs0.json ) &
wait
