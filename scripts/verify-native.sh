#!/usr/bin/env bash
# Run the native CLI from an isolated tracked snapshot. No packages, inference or CI.
set -euo pipefail
repo=$(git rev-parse --show-toplevel)
commit=$(git -C "$repo" rev-parse --verify "${1:-HEAD}^{commit}")
# Require an explicitly selected, task-admitted scratch root. Never fall back to /tmp.
scratch=${AIVALUE_SCRATCH_ROOT:?Set AIVALUE_SCRATCH_ROOT to an approved scratch directory}
scratch=$(realpath -e -- "$scratch")
case "$scratch" in /tmp|/tmp/*) echo 'Refusing /tmp scratch' >&2; exit 2;; esac
test -d "$scratch" && test -w "$scratch"
tmp=$(mktemp -d -- "$scratch/aivalue-native.XXXXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
export TMPDIR="$tmp" TMP="$tmp" TEMP="$tmp"
git -C "$repo" archive --format=tar "$commit" | tar -xf - -C "$tmp"
cd "$tmp"
printf 'source_commit=%s\nnode_version=%s\n' "$commit" "$(node --version)"
day=$(node -p 'JSON.parse(require("fs").readFileSync("registry/meta.json","utf8")).snapshot')
run() {
  printf 'RUN %s\n' "$*"
  timeout 30s node scripts/registry.mjs "$@"
}
json() {
  printf 'RUN %s\n' "$*"
  timeout 30s node scripts/registry.mjs "$@" > "$tmp/native-output.json"
  node -e 'JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"))' "$tmp/native-output.json"
  printf 'JSON_OK\n'
}
run validate
run test
run check
json fields linked "$day"
json quota examples/quota-openkodo.json
for f in examples/criteria/*.json; do
  if [[ "$f" == examples/criteria/infrastructure-*.json ]]; then json infra "$f"; else json decide "$f"; fi
done
json query --as-of "$day" --zdr --no-training
json due "$day"
json decide examples/venice-cache-heavy.json
json decide examples/hetzner-eu-zdr.json
printf 'RUN bounded manual refresh receipt\n'
for input in examples/refresh-2026-12-16.json examples/refresh-hetzner-2026-12-16.json; do
  timeout 30s node scripts/refresh.mjs "$input" > "$tmp/native-output.json"
node -e 'const o=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));if(o.automatic_promotion!==false||o.results.length!==4||!o.results.every(r=>r.retrieval_status==="retrieved"&&r.status==="retrieved_uncompared"&&r.advance_verified===false&&r.raw_bytes===null))throw Error("refresh receipt semantic mismatch")' "$tmp/native-output.json"
printf 'REFRESH_RECEIPT_OK\n'
done
json measurements examples/evaluation-fixture.json "$day"
fixture=aivalue-native-verify-fixture
test ! -e "registry/providers/$fixture.json"
run new-provider "$fixture" "Native verification fixture" https://example.com/
cp "registry/providers/$fixture.json" "$tmp/fixture-before.json"
if timeout 30s node scripts/registry.mjs new-provider "$fixture" "Must not overwrite" https://example.com/ >"$tmp/duplicate.log" 2>&1; then
  echo 'FAIL duplicate provider accepted' >&2
  exit 1
fi
grep -q EEXIST "$tmp/duplicate.log"
cmp "$tmp/fixture-before.json" "registry/providers/$fixture.json"
echo 'PASS duplicate provider rejected without mutation'
run generate
run check
echo "NATIVE_CLI_ACCEPTANCE_PASS $commit"
