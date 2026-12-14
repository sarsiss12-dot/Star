#!/bin/bash
S=/tmp/claude-0/s/200774718855/scratchpad; M=$S/tk/mem; cd /home/user/Star
( for r in k118 kH; do node --expose-gc research/teknik-kabul0/bellek.cjs $S/$r $S/tk/c/ck/h500-404/ay240.sav.gz 12 > $M/mem-$r-500.json 2>&1; echo "mem $r $?" >> $M/done.txt; done ) &
( OBS=1 node research/teknik-kabul0/kampanya.cjs $S/kH 404:ulu:9 12 $M/obs1.json > $M/obs1.log 2>&1; echo "obs1 $?" >> $M/done.txt
  OBS=0 node research/teknik-kabul0/kampanya.cjs $S/kH 404:ulu:9 12 $M/obs0.json > $M/obs0.log 2>&1; echo "obs0 $?" >> $M/done.txt ) &
wait; echo DONEM >> $M/done.txt
