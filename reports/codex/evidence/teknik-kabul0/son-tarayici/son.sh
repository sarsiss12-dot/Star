#!/bin/bash
cd /home/user/Star; export STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium; S=/tmp/claude-0/s/200774718855/scratchpad; O=$S/tk/son
sp(){ name=$1; f=$2; echo "== $name $(date +%T)" >> $O/son.txt; STARS_OUTPUT=$O/$name timeout 1800 node $f > $O/$name.log 2>&1; echo "$name EXIT $? $(grep -E 'GEÇEN' $O/$name.log | tail -1)" >> $O/son.txt; }
run(){ name=$1; shift; echo "== $name $(date +%T)" >> $O/son.txt; env "$@" STARS_OUTPUT=$O/$name timeout 1800 node tests/browser-mp8.cjs > $O/$name.log 2>&1; echo "$name EXIT $? $(grep -E 'GEÇEN' $O/$name.log | tail -1)" >> $O/son.txt; }
sp tksp tests/browser-teknik-kabul0-sp.cjs
sp hksp tests/browser-habitat-kultur-hazirlik0-sp.cjs
run hk100 MP8_SCEN=HK
run hk500 MP8_SCEN=HK MP8_HK500=1
run ua100 MP8_SCEN=UA
run ua500 MP8_SCEN=UA MP8_UA500=1
run ct100 MP8_SCEN=CT
run ctt100 MP8_SCEN=CTT
run ctt500 MP8_SCEN=CTT MP8_CTT500=1
run fh100 MP8_SCEN=FH
run fq100 MP8_SCEN=FQ
run r100 MP8_SCEN=R MP8_MONTHS=6
run n100 MP8_SCEN=N
run da MP8_SCEN=DA
run db MP8_SCEN=DB
echo ALLDONE >> $O/son.txt
