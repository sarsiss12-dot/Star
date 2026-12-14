#!/bin/bash
S=/tmp/claude-0/s/200774718855/scratchpad; F=$S/tk/fr; cd /home/user/Star; export STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium
B=research/perf1/scripts/browser-frames.cjs
i=0
for sv in h500-404-240 h100-11-180; do
 for r in k118 kH kH k118; do i=$((i+1)); node $B $S/$r $F/$sv.sav $F/$sv-$i-$r.json 8 > $F/$sv-$i-$r.log 2>&1; echo "$sv $i $r $?" >> $F/done.txt; done
done
echo DONEFR >> $F/done.txt
