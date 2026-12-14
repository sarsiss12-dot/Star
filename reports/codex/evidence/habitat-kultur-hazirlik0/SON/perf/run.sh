set -x
cd /home/user/Star
P=research/ticaret-teslim-degeri0/perf-abba.cjs
# K0 = /tmp/claude-0/s/200774718855/scratchpad/k117 (cd082eb0), aday = /tmp/claude-0/s/200774718855/scratchpad/kF (1dd807ff; çalışma zamanı = son teslim)
N=16 OUT=/tmp/claude-0/s/200774718855/scratchpad/sonperfH/ulu-k0.json node $P /tmp/claude-0/s/200774718855/scratchpad/k117 /tmp/claude-0/s/200774718855/scratchpad/kF /tmp/claude-0/s/200774718855/scratchpad/perf/k0-ulu-11.sav
N=16 OUT=/tmp/claude-0/s/200774718855/scratchpad/sonperfH/ulu-aa.json node $P /tmp/claude-0/s/200774718855/scratchpad/kF /tmp/claude-0/s/200774718855/scratchpad/kF /tmp/claude-0/s/200774718855/scratchpad/perf/k0-ulu-11.sav
N=8 OUT=/tmp/claude-0/s/200774718855/scratchpad/sonperfH/s500-k0.json node $P /tmp/claude-0/s/200774718855/scratchpad/k117 /tmp/claude-0/s/200774718855/scratchpad/kF /tmp/claude-0/s/200774718855/scratchpad/perf/k0-s500-11.sav
N=8 OUT=/tmp/claude-0/s/200774718855/scratchpad/sonperfH/s500-aa.json node $P /tmp/claude-0/s/200774718855/scratchpad/kF /tmp/claude-0/s/200774718855/scratchpad/kF /tmp/claude-0/s/200774718855/scratchpad/perf/k0-s500-11.sav
echo BITTI
