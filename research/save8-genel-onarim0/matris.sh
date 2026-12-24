#!/bin/bash
# SAVE8-GENEL-ONARIM.0 E2 matrisi: her kesit × kayıt anı (ay sonu +0 / +15,5 gün) → N/R/R2.
# matris.sh <kök> <çıkış dizini> <sonrakiGün> <kesit...>   (GOZLEM ortamı nr.cjs'e geçer)
root=$1; out=$2; post=$3; shift 3; mkdir -p "$out"
for f in "$@"; do b=$(basename "$f" .save.gz)
  for pre in 0 15.5; do node "$(dirname "$0")/nr.cjs" "$root" "$f" $pre $post "$out/$b-p$pre.json" | sed "s/^/$b p$pre /"; done
done
