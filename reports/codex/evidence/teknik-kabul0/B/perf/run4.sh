#!/bin/bash
S=/tmp/claude-0/s/200774718855/scratchpad; P=$S/tk/perf; cd /home/user/Star
PUB=reports/codex/evidence/fed-harita-ticaret-ux0/SON/perf/publish-abba.cjs
step(){ echo "$1 $2" >> $P/done4.txt; }
node $PUB $S/k113 $S/k114x s500 16 30 > $P/pub-113-114x-s500.json 2>&1; step p113_114x $?
node $PUB $S/k114x $S/k114 s500 16 30 > $P/pub-114x-114-s500.json 2>&1; step p114x_114 $?
node $PUB $S/k118 $S/kH ulu 16 30 > $P/publish-ulu-3.json 2>&1; step pubulu3 $?
step DONE4 0
