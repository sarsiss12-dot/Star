#!/usr/bin/env bash
set -euo pipefail
runtime=$(realpath "$1")
result=$(realpath -m "$2")
source=$3
shift 3
repo=$(cd "$(dirname "$0")/../.." && pwd)
mkdir -p "$result"
cat "$repo/research/ticaret-ai-sonkabul0/gunluk-ekonomi.js" "$repo/research/ticaret-temas0/temas-gozlemi.js" > "$result/gozlem.js"
export STARS_FAST_CAMPAIGN=1 STARS_SOURCE=$source STARS_OBSERVER="$result/gozlem.js"
run_case(){
  local size seed months count
  read -r size seed months count <<< "$1"
  node "$repo/research/ticaret-kok-neden0/campaign.cjs" "$seed" "$months" "$result/$size-$seed.json" "$runtime" "$size" "$count" > "$result/$size-$seed.log" 2>&1
  cat "$result/$size-$seed.log"
}
failed=0
for scenario in "$@"; do
  run_case "$scenario" &
  if [ "$(jobs -pr | wc -l)" -ge "${STARS_KORIDOR_WORKERS:-1}" ]; then wait -n || failed=1; fi
done
while [ "$(jobs -pr | wc -l)" -gt 0 ]; do wait -n || failed=1; done
exit "$failed"
