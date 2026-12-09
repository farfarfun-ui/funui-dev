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

run_checks() {
  step "standard check"
  node scripts/check-standard.mjs
  for app in funui-utils funui-storage funui-table funui-dialog funui-directives funui-icon funui-crud funui-components; do
    step "${app}: build + typecheck + test"
    (cd "apps/${app}" && pnpm run build && pnpm run typecheck && pnpm run test)
  done
}

if [[ "${skip_checks}" -eq 0 ]]; then
  run_checks
  printf '\n全部检查通过。\n'
fi

if [[ "${check_only}" -eq 1 ]]; then
  exit 0
fi

exec funbuild build "${args[@]}"
