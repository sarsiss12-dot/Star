#!/bin/bash
S=/tmp/claude-0/s/200774718855/scratchpad; P=$S/tk/perf; cd /home/user/Star
PUB=reports/codex/evidence/fed-harita-ticaret-ux0/SON/perf/publish-abba.cjs
step(){ echo "$1 $2" >> $P/done3.txt; }
node $PUB $S/k113 $S/k114 s500 16 30 > $P/pub-113-114-s500.json 2> $P/pub-113-114-s500.err; step p113_114 $?
node $PUB $S/k113 $S/k118 s500 16 30 > $P/pub-113-118-s500.json 2> $P/pub-113-118-s500.err; step p113_118 $?
node $PUB $S/k113 $S/kH s500 16 30 > $P/pub-113-H-s500.json 2> $P/pub-113-H-s500.err; step p113_H $?
node $PUB $S/k118 $S/kH ulu 16 30 > $P/publish-ulu-2.json 2> $P/publish-ulu-2.err; step pubulu2 $?
node $PUB $S/k118 $S/k118 ulu 16 30 > $P/publish-ulu-aa.json 2> $P/publish-ulu-aa.err; step pubuluaa $?
step DONE3 0
