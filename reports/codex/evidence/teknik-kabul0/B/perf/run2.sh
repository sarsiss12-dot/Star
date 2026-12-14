#!/bin/bash
S=/tmp/claude-0/s/200774718855/scratchpad; P=$S/tk/perf; cd /home/user/Star
T=research/ticaret-teslim-degeri0/perf-abba.cjs; W=research/teknik-kabul0/perf-pencere.cjs; PUB=reports/codex/evidence/fed-harita-ticaret-ux0/SON/perf/publish-abba.cjs
step(){ echo "$1 $2" >> $P/done.txt; }
N=16 OUT=$P/abba-100-candC.json node $T $S/k118 $S/kH $S/hk/sav/candC-ulu-11.sav > $P/abba-100-candC.log 2>&1; step abba100 $?
N=16 OUT=$P/aa-100-candC.json node $T $S/k118 $S/k118 $S/hk/sav/candC-ulu-11.sav > $P/aa-100-candC.log 2>&1; step aa100 $?
N=8 W=6 OUT=$P/win-100-candC.json node $W $S/k118 $S/kH $S/hk/sav/candC-ulu-11.sav > $P/win-100-candC.log 2>&1; step win100 $?
N=8 W=6 OUT=$P/winaa-100-candC.json node $W $S/k118 $S/k118 $S/hk/sav/candC-ulu-11.sav > $P/winaa-100-candC.log 2>&1; step winaa100 $?
N=16 OUT=$P/abba-100-hay180.json node $T $S/k118 $S/kH $P/h100-11-ay180.sav > $P/abba-100-hay180.log 2>&1; step abba100h $?
N=8 OUT=$P/abba-500-candC.json node $T $S/k118 $S/kH $S/hk/sav/candC-s500-404.sav > $P/abba-500-candC.log 2>&1; step abba500 $?
N=8 OUT=$P/aa-500-candC.json node $T $S/k118 $S/k118 $S/hk/sav/candC-s500-404.sav > $P/aa-500-candC.log 2>&1; step aa500 $?
N=6 W=4 OUT=$P/win-500-candC.json node $W $S/k118 $S/kH $S/hk/sav/candC-s500-404.sav > $P/win-500-candC.log 2>&1; step win500 $?
N=8 OUT=$P/abba-500-hay240.json node $T $S/k118 $S/kH $P/h500-404-ay240.sav > $P/abba-500-hay240.log 2>&1; step abba500h $?
node $PUB $S/k118 $S/kH ulu 16 30 > $P/publish-ulu.json 2> $P/publish-ulu.err; step pubulu $?
node $PUB $S/k118 $S/kH s500 16 30 > $P/publish-s500.json 2> $P/publish-s500.err; step pubs500 $?
node $PUB $S/k118 $S/k118 s500 16 30 > $P/publish-s500-aa.json 2> $P/publish-s500-aa.err; step pubs500aa $?
step PERFDONE 0
