#!/bin/bash
S=/tmp/claude-0/s/200774718855/scratchpad
R=$S/tk/c/run.sh
$R f500-11 $S/kF 11:s500:16 240 & $R f500-404 $S/kF 404:s500:16 240 & $R f500-123 $S/kF 123:s500:16 240 & wait
$R f100-11 $S/kF 11:ulu:9 240 & $R f100-404 $S/kF 404:ulu:9 240 & $R f100-123 $S/kF 123:ulu:9 240 & wait
$R g500-123 $S/kF $S/tk/c/ck/f500-123/ay240.sav.gz 60 & $R g500-404 $S/kF $S/tk/c/ck/f500-404/ay240.sav.gz 60 &
(cd /home/user/Star; for s in 11 404; do node research/teknik-kabul0/savunma.cjs $S/kF $S/tk/c/ck/f500-$s/ay180.sav.gz 60 $S/tk/sv/f500-$s.json; done) > $S/tk/sv/f.log 2>&1 &
wait
echo Q4DONE >> $S/tk/c/done.txt
