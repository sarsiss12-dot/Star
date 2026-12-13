set -x
cd /home/user/Star
P=research/ticaret-teslim-degeri0/perf-abba.cjs
O=/tmp/claude-0/s/200774718855/scratchpad/sonperf
N=16 OUT=$O/ulu-k-1.json node $P /tmp/claude-0/s/200774718855/scratchpad/k0 /tmp/claude-0/s/200774718855/scratchpad/final /tmp/claude-0/s/200774718855/scratchpad/perf/k0-ulu-11.sav
N=16 OUT=$O/ulu-k0.json node $P /tmp/claude-0/s/200774718855/scratchpad/k1 /tmp/claude-0/s/200774718855/scratchpad/final /tmp/claude-0/s/200774718855/scratchpad/perf/k0-ulu-11.sav
N=16 OUT=$O/ulu-aa.json node $P /tmp/claude-0/s/200774718855/scratchpad/final /tmp/claude-0/s/200774718855/scratchpad/final /tmp/claude-0/s/200774718855/scratchpad/perf/k0-ulu-11.sav
N=8 OUT=$O/s500-k-1.json node $P /tmp/claude-0/s/200774718855/scratchpad/k0 /tmp/claude-0/s/200774718855/scratchpad/final /tmp/claude-0/s/200774718855/scratchpad/perf/k0-s500-11.sav
N=8 OUT=$O/s500-k0.json node $P /tmp/claude-0/s/200774718855/scratchpad/k1 /tmp/claude-0/s/200774718855/scratchpad/final /tmp/claude-0/s/200774718855/scratchpad/perf/k0-s500-11.sav
N=8 OUT=$O/s500-aa.json node $P /tmp/claude-0/s/200774718855/scratchpad/final /tmp/claude-0/s/200774718855/scratchpad/final /tmp/claude-0/s/200774718855/scratchpad/perf/k0-s500-11.sav
node reports/codex/evidence/fed-harita-ticaret-ux0/SON/perf/publish-abba.cjs /tmp/claude-0/s/200774718855/scratchpad/k1 /tmp/claude-0/s/200774718855/scratchpad/final ulu > $O/publish-ulu.json 2> $O/publish-ulu.err
node reports/codex/evidence/fed-harita-ticaret-ux0/SON/perf/publish-abba.cjs /tmp/claude-0/s/200774718855/scratchpad/k1 /tmp/claude-0/s/200774718855/scratchpad/final s500 > $O/publish-s500.json 2> $O/publish-s500.err
echo BITTI
