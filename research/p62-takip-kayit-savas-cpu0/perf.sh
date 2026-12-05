#!/usr/bin/env bash
set -euo pipefail
roots=$(realpath "$1")
out=$(realpath -m "$2")
repo=$(cd "$(dirname "$0")/../.." && pwd)
mkdir -p "$out"
p62="$repo/reports/codex/evidence/p62-konsey-dar-kabul0/perf"
p61="$repo/reports/codex/evidence/p61-konsey-borsa-oncelik0/perf/girdi"
queue="$out/500-180-savas-kuyruk6.save"
dense="$out/s500-123-m180-64.save"
gzip -dc "$p62/500-180-savas-kuyruk6.save.gz" > "$queue"
gzip -dc "$p61/s500-123-m180-64.save.gz" > "$dense"
{
  date -u
  uname -sr
  node -v
  cat /sys/fs/cgroup/cpu.max
  cat /sys/fs/cgroup/cpu.stat
  cat /proc/loadavg
  lscpu | awk -F: '/Model name|Hypervisor vendor/{print}'
  sha256sum "$queue" "$dense"
} > "$out/ortam.log"
unset STARS_SENSOR_PROFILE STARS_P59_LEGACY_OFF
for order in x y; do
  if [[ "$order" = x ]]; then
    first=$queue; second=$dense
  else
    first=$dense; second=$queue
  fi
  printf '%s %s %s\n' "$order" "$first" "$second" >> "$out/ortam.log"
  taskset -c 0 node "$repo/research/p62-konsey-dar-kabul0/perf.cjs" \
    "$roots/k0" "$roots/k1" "$roots/k2" "$out/abba-$order.json" \
    "72=$first" "72=$second" | tee "$out/abba-$order.log"
  cat /sys/fs/cgroup/cpu.stat >> "$out/ortam.log"
done
for file in "$queue" "$dense"; do
  for arm in k0 k1 k2; do
    n=1
    [[ "$file" != "$queue" ]] || n=4
    taskset -c 0 node "$repo/research/p62-konsey-dar-kabul0/profil.cjs" \
      "$roots/$arm" "$file" "$n" > "$out/profil-$arm-$(basename "$file" .save).json"
  done
done
date -u >> "$out/ortam.log"
