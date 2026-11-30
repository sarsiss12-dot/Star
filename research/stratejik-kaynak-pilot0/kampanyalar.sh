#!/usr/bin/env bash
set -euo pipefail
out=$(realpath -m "$1")
repo=$(cd "$(dirname "$0")/../.." && pwd)
mkdir -p "$out"
export STARS_FAST_CAMPAIGN=1 STARS_SOURCE="$(git -C "$repo" rev-parse HEAD)"
cp "$repo/research/stratejik-kaynak-pilot0/gozlem.js" "$out/acik.js"
{ printf 'STRATEGIC_AI_ENABLED=false;\n'; cat "$out/acik.js"; } > "$out/kapali.js"
run_case(){
  local size seed months count arm
  read -r size seed months count <<< "$1"
  for arm in kapali acik; do
    local result="$out/$arm-$size-$seed"
    STARS_OBSERVER="$out/$arm.js" node "$repo/research/ticaret-kok-neden0/campaign.cjs" "$seed" "$months" "$result.json" "$repo" "$size" "$count" > "$result.log" 2>&1
    cat "$result.log"
  done
}
failed=0
for scenario in 'ulu 11 240 9' 'ulu 99 120 9' 'ulu 404 120 9' 's500 11 120 16' 's500 23 120 16' 's500 404 120 16'; do
  run_case "$scenario" &
  if [ "$(jobs -pr | wc -l)" -ge "${STARS_PILOT_WORKERS:-2}" ]; then wait -n || failed=1; fi
done
while [ "$(jobs -pr | wc -l)" -gt 0 ]; do wait -n || failed=1; done
exit "$failed"
