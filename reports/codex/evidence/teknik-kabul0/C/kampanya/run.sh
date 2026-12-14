#!/bin/bash
# kullanım: run.sh <ad> <kök> <kaynak> <ay>
cd /home/user/Star; S=/tmp/claude-0/s/200774718855/scratchpad
node research/teknik-kabul0/kampanya.cjs $2 $3 $4 $S/tk/c/$1.json $S/tk/c/ck/$1 > $S/tk/c/$1.log 2>&1; echo "$1 EXIT $? $(date +%T)" >> $S/tk/c/done.txt
