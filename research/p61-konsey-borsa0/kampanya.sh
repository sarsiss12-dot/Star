#!/usr/bin/env bash
set -euo pipefail
out=$(realpath -m "$1")
root=$(realpath "$2")
source_sha=$3
shift 3
repo=$(cd "$(dirname "$0")/../.." && pwd)
mkdir -p "$out"
cat "$repo/research/p60-borsa-dogal-kabul0/gozlem.js" "$repo/research/p61-konsey-borsa0/gozlem.js" > "$out/gozlem.js"
export STARS_FAST_CAMPAIGN=1 STARS_OBSERVER="$out/gozlem.js" STARS_SOURCE="$source_sha"
limit=${STARS_P61_WORKERS:-2}
pids=()
for scenario in "$@"; do
  read -r seed months size ai <<< "$scenario"
  while (("${#pids[@]}" >= limit)); do
    wait "${pids[0]}"
    pids=("${pids[@]:1}")
  done
  node "$repo/research/ticaret-kok-neden0/campaign.cjs" "$seed" "$months" "$out/$size-$seed.json" "$root" "$size" "$ai" > "$out/$size-$seed.log" 2>&1 &
  pids+=("$!")
done
for pid in "${pids[@]}"; do wait "$pid"; done
