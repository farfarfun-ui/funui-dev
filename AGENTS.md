# AGENTS.md

This file is the entry point for AI coding agents working in the `funui-dev` workspace. Keep it small: detailed guidance lives under `.agents/`, and discoverable repo skills live under `.agents/skills/*/SKILL.md`.

## Workspace Layout

Development happens from this root (`funui-dev`), which orchestrates `farfarfun-ui` repositories as Git submodules:

- `apps/funui-utils/`: `@farfarfun-ui/utils` (`tsup`, TypeScript utilities & Vue 3 composables).
- `apps/funui-storage/`: `@farfarfun-ui/storage` (`tsup`, reactive Vue 3 storage plugin).
- `apps/funui-table/`: `@farfarfun-ui/table` (`vite` + `vue-tsc`, Element Plus `PureTable` & `PureTableBar`).
- `apps/funui-dialog/`: `@farfarfun-ui/dialog` (`vite` + `vue-tsc`, imperative `ReDialog` / `ReDrawer`).
- `apps/funui-directives/`: `@farfarfun-ui/directives` (`vite` + `vue-tsc`, Vue 3 directives).
- `apps/funui-icon/`: `@farfarfun-ui/icon` (`vite` + `vue-tsc`, Iconify / FontIcon renderers & `IconSelect`).
- `apps/funui-crud/`: `@farfarfun-ui/crud` (`vite` + `vue-tsc`, CRUD UI primitives & helpers).
- `apps/funui-components/`: `@farfarfun-ui/components` (`vite` + `vue-tsc`, reusable UI components).
- `.agents/`: `farfarfun-ui/funui-agents` submodule containing reference docs and repo skills.

## Start Here

Read these files before making changes:

- [.agents/project.md](.agents/project.md): organization naming, package inventory, build order, and toolchain versions.
- [.agents/commands.md](.agents/commands.md): workspace checks, single-package commands, and downstream cache reset.
- [.agents/rules.md](.agents/rules.md): directory standard, pnpm 12 config, component decoupling, and Git rules.
- [.agents/skills.md](.agents/skills.md): index of repo-scoped skills in `.agents/skills/`.

## Highest Priority Rules

- Every `apps/funui-*` repo must use `src/index.ts` as its sole source root (never `packages/`) and `test/` as its sole test directory (never `__tests__/` or root `vitest.config.ts`).
- `pnpm-lock.yaml` is the only allowed lockfile (`pnpm@12.26.0`); put pnpm 12 settings (`allowBuilds`, `minimumReleaseAgeExclude`, `shamefullyHoist`, etc.) in `pnpm-workspace.yaml`.
- Keep components decoupled from host apps (no mandatory `vue-i18n`, `~icons/*`, or app router/store).
- Before reporting a change done, run `bash scripts/build.sh --check-only` (which runs `node scripts/check-standard.mjs` plus every package's `build`, `typecheck`, and `test`).
- Push via SSH (`git@github.com:farfarfun-ui/...`), commit and push child submodules before updating pointers in `funui-dev`, and never add a `Co-authored-by` agent trailer or leak registry credentials.

## Repo Skills

Use repo skills from `.agents/skills/` when a task matches their descriptions:

- `package-standard`: creating, migrating, or restructuring `funui-*` packages and keeping them compliant with organization standards.
- `release-workflow`: verifying, publishing via `funbuild` to Aliyun `funnpm`, and upgrading downstream repos.
