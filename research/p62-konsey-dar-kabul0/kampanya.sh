#!/usr/bin/env bash
set -euo pipefail
out=$(realpath -m "$1")
root=$(realpath "$2")
source=$3
shift 3
repo=$(cd "$(dirname "$0")/../.." && pwd)
mkdir -p "$out"
cat "$repo"/research/{p60-borsa-dogal-kabul0/gozlem.js,p61-konsey-borsa0/gozlem.js,p62-konsey-dar-kabul0/ek-gozlem.js} > "$out/gozlem.js"
export STARS_FAST_CAMPAIGN=1 STARS_OBSERVER="$out/gozlem.js" STARS_SOURCE="$source"
for scenario in "$@"; do
  read -r seed months size ai <<< "$scenario"
  node "$repo/research/ticaret-kok-neden0/campaign.cjs" "$seed" "$months" "$out/$size-$seed.json" "$root" "$size" "$ai" > "$out/$size-$seed.log" 2>&1
done
