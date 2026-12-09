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

const EXPECTED_REGISTRY =
  "https://farfarfun-cn-hangzhou.devops.aliyuncs.com/packages/api/protocol/npm/funnpm/";

// Cross-check scripts/funbuild.toml build-order & scripts/build.sh
const funbuildTomlPath = resolve(root, "scripts/funbuild.toml");
if (existsSync(funbuildTomlPath)) {
  const toml = readFileSync(funbuildTomlPath, "utf8");
  const m = toml.match(/build-order\s*=\s*\[([^\]]+)\]/);
  if (m) {
    const ordered = [...m[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
    const missing = apps.filter(a => !ordered.includes(a));
    if (missing.length > 0) {
      errors.push(
        `funui-dev: scripts/funbuild.toml build-order missing: ${missing.join(", ")}`
      );
    }
  }
}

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

  const hasTsup = existsSync(resolve(dir, "tsup.config.ts"));
  const hasVite = existsSync(resolve(dir, "vite.config.ts"));
  if (!hasTsup && !hasVite) {
    errors.push(
      `${app}: missing bundler config (tsup.config.ts or vite.config.ts)`
    );
  }
  if (hasVite && !existsSync(resolve(dir, "tsconfig.build.json"))) {
    errors.push(`${app}: Vite library must provide 'tsconfig.build.json'`);
  }

  // Require at least one *.test.* file under test/
  const testDir = resolve(dir, "test");
  if (existsSync(testDir)) {
    const testFiles = readdirSync(testDir).filter(f =>
      /\.test\.(ts|tsx|js)$/.test(f)
    );
    if (testFiles.length === 0) {
      errors.push(`${app}: test/ must contain at least one *.test.{ts,tsx,js} file`);
    }
  }

  // README quality check
  const readmePath = resolve(dir, "README.md");
  if (existsSync(readmePath)) {
    const readme = readFileSync(readmePath, "utf8");
    if (!readme.includes(`@farfarfun-ui/${shortName}`)) {
      errors.push(`${app}: README.md must mention '@farfarfun-ui/${shortName}'`);
    }
    if (!readme.includes("```")) {
      errors.push(`${app}: README.md must include usage code examples`);
    }
  }

  // pnpm-workspace.yaml check
  const wsPath = resolve(dir, "pnpm-workspace.yaml");
  if (existsSync(wsPath)) {
    const ws = readFileSync(wsPath, "utf8");
    if (!ws.includes("@farfarfun-ui/*")) {
      errors.push(
        `${app}: pnpm-workspace.yaml must exclude '@farfarfun-ui/*' from minimumReleaseAge`
      );
    }
  }

  // CI workflow consistency
  const ciPath = resolve(dir, ".github/workflows/ci.yml");
  if (existsSync(ciPath)) {
    const ci = readFileSync(ciPath, "utf8");
    for (const cmd of [
      "pnpm install --frozen-lockfile",
      "pnpm run build",
      "pnpm run typecheck",
      "pnpm run test"
    ]) {
      if (!ci.includes(cmd)) {
        errors.push(`${app}: .github/workflows/ci.yml missing '${cmd}'`);
      }
    }
  }

  const pkgPath = resolve(dir, "package.json");
  if (existsSync(pkgPath)) {
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
    const expectedName = `@farfarfun-ui/${shortName}`;
    if (pkg.name !== expectedName) {
      errors.push(`${app}: package.json name '${pkg.name}' !== '${expectedName}'`);
    }
    if (pkg.type !== "module") {
      errors.push(`${app}: package.json type must be 'module'`);
    }
    if (pkg.private !== false) {
      errors.push(`${app}: package.json private must be false`);
    }
    if (pkg.license !== "MIT") {
      errors.push(`${app}: package.json license must be 'MIT'`);
    }
    if (pkg.packageManager !== "pnpm@12.26.0") {
      errors.push(
        `${app}: packageManager '${pkg.packageManager}' !== 'pnpm@12.26.0'`
      );
    }
    if (pkg.publishConfig?.registry !== EXPECTED_REGISTRY) {
      errors.push(
        `${app}: publishConfig.registry must point to Aliyun funnpm`
      );
    }
    const repoUrl = pkg.repository?.url || "";
    if (!repoUrl.includes(`farfarfun-ui/${app}`)) {
      errors.push(`${app}: repository.url must reference 'farfarfun-ui/${app}'`);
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
      errors.push(
        `${app}: package.json exports must expose './package.json' or './*'`
      );
    }
    if (pkg.style && !exp["./style.css"] && !exp["./*"]) {
      errors.push(
        `${app}: package defines 'style' (${pkg.style}) so exports must expose './style.css' or './*'`
      );
    }
    if (!Array.isArray(pkg.files) || !pkg.files.includes("dist")) {
      errors.push(`${app}: package.json files must include 'dist'`);
    }
    if (Array.isArray(pkg.files) && (pkg.files.includes("src") || pkg.files.includes("test"))) {
      errors.push(`${app}: package.json files must not publish 'src' or 'test'`);
    }
    if (!pkg.funbuild || !Array.isArray(pkg.funbuild["latest-packages"])) {
      errors.push(`${app}: package.json must declare funbuild["latest-packages"] array`);
    }
  }
}

if (errors.length > 0) {
  console.error("farfarfun-ui standard check FAILED:");
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(
  `farfarfun-ui standard check PASSED (${apps.length} packages: ${apps.join(", ")})`
);
