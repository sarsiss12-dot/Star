#!/bin/bash
S=/tmp/claude-0/s/200774718855/scratchpad; P=$S/tk/perf; cd /home/user/Star
T=research/ticaret-teslim-degeri0/perf-abba.cjs; PUB=reports/codex/evidence/fed-harita-ticaret-ux0/SON/perf/publish-abba.cjs
N=16 OUT=$P/abba-100-ulu11.json node $T $S/k118 $S/kH $S/hk/sav/candC-ulu-11.sav > $P/abba-100-ulu11.log 2>&1; echo "abba100 $?" >> $P/done.txt
N=16 OUT=$P/aa-100-ulu11.json node $T $S/k118 $S/k118 $S/hk/sav/candC-ulu-11.sav > $P/aa-100-ulu11.log 2>&1; echo "aa100 $?" >> $P/done.txt
N=8 OUT=$P/abba-500-s500404.json node $T $S/k118 $S/kH $S/hk/sav/candC-s500-404.sav > $P/abba-500.log 2>&1; echo "abba500 $?" >> $P/done.txt
N=8 OUT=$P/aa-500-s500404.json node $T $S/k118 $S/k118 $S/hk/sav/candC-s500-404.sav > $P/aa-500.log 2>&1; echo "aa500 $?" >> $P/done.txt
node $PUB $S/k118 $S/kH ulu 16 30 > $P/publish-ulu.json 2> $P/publish-ulu.err; echo "pubulu $?" >> $P/done.txt
node $PUB $S/k118 $S/kH s500 16 30 > $P/publish-s500.json 2> $P/publish-s500.err; echo "pubs500 $?" >> $P/done.txt
echo PERFDONE >> $P/done.txt
