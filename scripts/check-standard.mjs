#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const appsDir = resolve(root, "apps");
const apps = readdirSync(appsDir, { withFileTypes: true })
  .filter(d => d.isDirectory() && d.name.startsWith("funui-"))
  .map(d => d.name)
  .sort();

const errors = [];

const REQUIRED_FILES = [
  ".editorconfig",
  ".gitignore",
  ".github/workflows/ci.yml",
  "LICENSE",
  "README.md",
  "package.json",
  "pnpm-lock.yaml",
  "pnpm-workspace.yaml",
  "tsconfig.json",
  "src/index.ts",
  "test/vitest.config.ts"
];

const FORBIDDEN_ROOT_ENTRIES = [
  "packages",
  "__tests__",
  "vitest.config.ts",
  "vitest.setup.ts",
  "package-lock.json",
  "yarn.lock"
];

for (const app of apps) {
  const dir = resolve(appsDir, app);
  const shortName = app.replace(/^funui-/, "");

  for (const rel of REQUIRED_FILES) {
    if (!existsSync(resolve(dir, rel))) {
      errors.push(`${app}: missing required file '${rel}'`);
    }
  }

  for (const forbidden of FORBIDDEN_ROOT_ENTRIES) {
    if (existsSync(resolve(dir, forbidden))) {
      errors.push(`${app}: forbidden legacy path '${forbidden}' exists`);
    }
  }

  const hasBundler =
    existsSync(resolve(dir, "tsup.config.ts")) ||
    existsSync(resolve(dir, "vite.config.ts"));
  if (!hasBundler) {
    errors.push(`${app}: missing bundler config (tsup.config.ts or vite.config.ts)`);
  }

  const pkgPath = resolve(dir, "package.json");
  if (existsSync(pkgPath)) {
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
    const expectedName = `@farfarfun-ui/${shortName}`;
    if (pkg.name !== expectedName) {
      errors.push(`${app}: package.json name '${pkg.name}' !== '${expectedName}'`);
    }
    if (pkg.packageManager !== "pnpm@12.26.0") {
      errors.push(`${app}: packageManager '${pkg.packageManager}' !== 'pnpm@12.26.0'`);
    }
    for (const s of ["build", "typecheck", "test", "prepack"]) {
      if (!pkg.scripts?.[s]) {
        errors.push(`${app}: missing script '${s}' in package.json`);
      }
    }
    if (pkg.scripts?.test && !pkg.scripts.test.includes("test/vitest.config.ts")) {
      errors.push(`${app}: scripts.test must reference 'test/vitest.config.ts'`);
    }
    const exp = pkg.exports || {};
    if (!exp["."]) {
      errors.push(`${app}: package.json exports missing '.'`);
    }
    if (!exp["./package.json"] && !exp["./*"]) {
      errors.push(`${app}: package.json exports must expose './package.json' or './*'`);
    }
  }
}

if (errors.length > 0) {
  console.error("farfarfun-ui standard check FAILED:");
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(`farfarfun-ui standard check PASSED (${apps.length} packages: ${apps.join(", ")})`);
