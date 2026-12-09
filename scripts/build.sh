#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "${ROOT}"

skip_checks=0
check_only=0
args=()
for arg in "$@"; do
  case "${arg}" in
    --skip-checks) skip_checks=1 ;;
    --check-only) check_only=1 ;;
    *) args+=("${arg}") ;;
  esac
done

step() { printf '\n== %s ==\n' "$*"; }

# Read build-order dynamically from scripts/funbuild.toml so adding a new package requires updating one place only.
read_build_order() {
  node -e '
    const fs = require("node:fs");
    const toml = fs.readFileSync("scripts/funbuild.toml", "utf8");
    const m = toml.match(/build-order\s*=\s*\[([^\]]+)\]/);
    if (!m) process.exit(1);
    for (const [, name] of m[1].matchAll(/"([^"]+)"/g)) console.log(name);
  '
}

run_checks() {
  step "standard check"
  node scripts/check-standard.mjs
  while IFS= read -r app; do
    [[ -z "${app}" ]] && continue
    step "${app}: build + typecheck + test"
    (cd "apps/${app}" && pnpm run build && pnpm run typecheck && pnpm run test)
  done < <(read_build_order)
}

if [[ "${skip_checks}" -eq 0 ]]; then
  run_checks
  printf '\n全部检查通过。\n'
fi

if [[ "${check_only}" -eq 1 ]]; then
  exit 0
fi

exec funbuild build "${args[@]}"
