set -x
P=research/ticaret-teslim-degeri0/perf-abba.cjs
N=16 OUT=/tmp/claude-0/s/200774718855/scratchpad/a1perf/ulu-k-1.json node $P /tmp/claude-0/s/200774718855/scratchpad/k0 /tmp/claude-0/s/200774718855/scratchpad/a1cand /tmp/claude-0/s/200774718855/scratchpad/perf/k0-ulu-11.sav
N=16 OUT=/tmp/claude-0/s/200774718855/scratchpad/a1perf/ulu-k0.json node $P /tmp/claude-0/s/200774718855/scratchpad/k1 /tmp/claude-0/s/200774718855/scratchpad/a1cand /tmp/claude-0/s/200774718855/scratchpad/perf/k0-ulu-11.sav
N=16 OUT=/tmp/claude-0/s/200774718855/scratchpad/a1perf/ulu-aa.json node $P /tmp/claude-0/s/200774718855/scratchpad/a1cand /tmp/claude-0/s/200774718855/scratchpad/a1cand /tmp/claude-0/s/200774718855/scratchpad/perf/k0-ulu-11.sav
N=8 OUT=/tmp/claude-0/s/200774718855/scratchpad/a1perf/s500-k-1.json node $P /tmp/claude-0/s/200774718855/scratchpad/k0 /tmp/claude-0/s/200774718855/scratchpad/a1cand /tmp/claude-0/s/200774718855/scratchpad/perf/k0-s500-11.sav
N=8 OUT=/tmp/claude-0/s/200774718855/scratchpad/a1perf/s500-k0.json node $P /tmp/claude-0/s/200774718855/scratchpad/k1 /tmp/claude-0/s/200774718855/scratchpad/a1cand /tmp/claude-0/s/200774718855/scratchpad/perf/k0-s500-11.sav
N=8 OUT=/tmp/claude-0/s/200774718855/scratchpad/a1perf/s500-aa.json node $P /tmp/claude-0/s/200774718855/scratchpad/a1cand /tmp/claude-0/s/200774718855/scratchpad/a1cand /tmp/claude-0/s/200774718855/scratchpad/perf/k0-s500-11.sav
echo BITTI
