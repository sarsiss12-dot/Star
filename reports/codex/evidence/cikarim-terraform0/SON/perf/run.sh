set -x
cd /home/user/Star
P=research/ticaret-teslim-degeri0/perf-abba.cjs
N=16 OUT=/tmp/claude-0/s/200774718855/scratchpad/sonperfC/ulu-k0.json node $P /tmp/claude-0/s/200774718855/scratchpad/k2 /tmp/claude-0/s/200774718855/scratchpad/kC /tmp/claude-0/s/200774718855/scratchpad/perf/k0-ulu-11.sav
N=16 OUT=/tmp/claude-0/s/200774718855/scratchpad/sonperfC/ulu-aa.json node $P /tmp/claude-0/s/200774718855/scratchpad/kC /tmp/claude-0/s/200774718855/scratchpad/kC /tmp/claude-0/s/200774718855/scratchpad/perf/k0-ulu-11.sav
N=8 OUT=/tmp/claude-0/s/200774718855/scratchpad/sonperfC/s500-k0.json node $P /tmp/claude-0/s/200774718855/scratchpad/k2 /tmp/claude-0/s/200774718855/scratchpad/kC /tmp/claude-0/s/200774718855/scratchpad/perf/k0-s500-11.sav
N=8 OUT=/tmp/claude-0/s/200774718855/scratchpad/sonperfC/s500-aa.json node $P /tmp/claude-0/s/200774718855/scratchpad/kC /tmp/claude-0/s/200774718855/scratchpad/kC /tmp/claude-0/s/200774718855/scratchpad/perf/k0-s500-11.sav
echo BITTI
