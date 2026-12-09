#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const args = process.argv.slice(2);
const rawName = args.find(a => !a.startsWith("-"));
const modeFlag = args.find(a => a.startsWith("--type="))?.split("=")[1] ?? "vue";

if (!rawName || !/^[a-z][a-z0-9-]*$/.test(rawName)) {
  console.error(
    "Usage: node scripts/create-package.mjs <short-name> [--type=vue|ts]\n" +
      "Example: node scripts/create-package.mjs http --type=ts"
  );
  process.exit(1);
}

if (modeFlag !== "vue" && modeFlag !== "ts") {
  console.error(`Invalid --type=${modeFlag}. Expected 'vue' or 'ts'.`);
  process.exit(1);
}

const root = resolve(import.meta.dirname, "..");
const shortName = rawName.replace(/^funui-/, "");
const repoName = `funui-${shortName}`;
const pkgName = `@farfarfun-ui/${shortName}`;
const pascalName =
  "FarfarfunUi" +
  shortName
    .split("-")
    .map(s => s.charAt(0).toUpperCase() + s.slice(1))
    .join("");
const targetDir = resolve(root, "apps", repoName);

if (existsSync(targetDir)) {
  console.error(`Target directory already exists: ${targetDir}`);
  process.exit(1);
}

const versionMatch = readFileSync(resolve(root, "scripts/funbuild.toml"), "utf8").match(
  /version\s*=\s*"([^"]+)"/
);
const baseVersion = versionMatch?.[1] ?? "0.1.0";

const write = (rel, content) => {
  const full = resolve(targetDir, rel);
  mkdirSync(resolve(full, ".."), { recursive: true });
  writeFileSync(full, content, "utf8");
};

const templateFrom = (srcPkg, rel) =>
  readFileSync(resolve(root, "apps", srcPkg, rel), "utf8");

write(".editorconfig", templateFrom("funui-dialog", ".editorconfig"));
write(".gitignore", templateFrom("funui-dialog", ".gitignore"));
write(".github/workflows/ci.yml", templateFrom("funui-dialog", ".github/workflows/ci.yml"));
write("LICENSE", templateFrom("funui-dialog", "LICENSE"));
write("pnpm-workspace.yaml", templateFrom("funui-dialog", "pnpm-workspace.yaml"));

if (modeFlag === "ts") {
  write(
    "package.json",
    JSON.stringify(
      {
        name: pkgName,
        version: baseVersion,
        private: false,
        type: "module",
        description: `${pkgName} library for farfarfun-ui`,
        keywords: ["farfarfun-ui", shortName, "typescript"],
        license: "MIT",
        repository: {
          type: "git",
          url: `git+https://github.com/farfarfun-ui/${repoName}.git`
        },
        homepage: `https://github.com/farfarfun-ui/${repoName}#readme`,
        bugs: { url: `https://github.com/farfarfun-ui/${repoName}/issues` },
        publishConfig: {
          registry:
            "https://farfarfun-cn-hangzhou.devops.aliyuncs.com/packages/api/protocol/npm/funnpm/",
          access: "restricted"
        },
        main: "dist/index.cjs",
        module: "dist/index.mjs",
        types: "dist/index.d.ts",
        exports: {
          ".": {
            import: { types: "./dist/index.d.ts", default: "./dist/index.mjs" },
            require: { types: "./dist/index.d.cts", default: "./dist/index.cjs" }
          },
          "./package.json": "./package.json"
        },
        files: ["dist", "LICENSE", "README.md"],
        sideEffects: false,
        engines: { node: ">=20", pnpm: ">=12" },
        packageManager: "pnpm@12.26.0",
        scripts: {
          build: "tsup",
          dev: "tsup --watch",
          typecheck: "tsc --noEmit",
          test: "vitest run -c test/vitest.config.ts",
          prepack: "pnpm run build"
        },
        devDependencies: {
          "@types/node": "^22.0.0",
          jsdom: "^26.0.0",
          tsup: "^8.5.0",
          typescript: "^5.9.3",
          vitest: "^3.2.4"
        },
        funbuild: { "latest-packages": [] }
      },
      null,
      2
    ) + "\n"
  );

  write(
    "tsup.config.ts",
    `import { defineConfig } from "tsup";

export default defineConfig({
  entry: { index: "src/index.ts" },
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  minify: true,
  sourcemap: false,
  outDir: "dist",
  outExtension({ format }) {
    return { js: format === "esm" ? ".mjs" : ".cjs" };
  }
});
`
  );

  write(
    "tsconfig.json",
    JSON.stringify(
      {
        compilerOptions: {
          target: "ESNext",
          module: "ESNext",
          moduleResolution: "bundler",
          lib: ["DOM", "ESNext"],
          skipLibCheck: true,
          isolatedModules: true,
          resolveJsonModule: true,
          noEmit: true
        },
        include: ["src/**/*.ts", "test/**/*.ts", "tsup.config.ts"],
        exclude: ["node_modules", "dist"]
      },
      null,
      2
    ) + "\n"
  );

  write(
    "test/vitest.config.ts",
    `import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    clearMocks: true,
    environment: "jsdom",
    include: ["test/**/*.test.{ts,tsx,js}"]
  }
});
`
  );
} else {
  write(
    "package.json",
    JSON.stringify(
      {
        name: pkgName,
        version: baseVersion,
        private: false,
        type: "module",
        description: `${pkgName} Vue 3 component library for farfarfun-ui`,
        keywords: ["farfarfun-ui", shortName, "vue3", "element-plus", "typescript"],
        license: "MIT",
        repository: {
          type: "git",
          url: `git+https://github.com/farfarfun-ui/${repoName}.git`
        },
        homepage: `https://github.com/farfarfun-ui/${repoName}#readme`,
        bugs: { url: `https://github.com/farfarfun-ui/${repoName}/issues` },
        publishConfig: {
          registry:
            "https://farfarfun-cn-hangzhou.devops.aliyuncs.com/packages/api/protocol/npm/funnpm/",
          access: "restricted"
        },
        main: "dist/index.umd.js",
        module: "dist/index.es.js",
        types: "dist/index.d.ts",
        exports: {
          ".": {
            types: "./dist/index.d.ts",
            import: "./dist/index.es.js",
            require: "./dist/index.umd.js"
          },
          "./package.json": "./package.json"
        },
        files: ["dist", "LICENSE", "README.md"],
        sideEffects: false,
        engines: { node: ">=20", pnpm: ">=12" },
        packageManager: "pnpm@12.26.0",
        scripts: {
          build: "vite build && vue-tsc -p tsconfig.build.json",
          typecheck: "vue-tsc --noEmit -p tsconfig.build.json",
          test: "vitest run -c test/vitest.config.ts",
          prepack: "pnpm run build"
        },
        peerDependencies: {
          "element-plus": "^2.0.0",
          vue: "^3.4.0"
        },
        dependencies: {
          "@farfarfun-ui/utils": `^${baseVersion}`
        },
        devDependencies: {
          "@types/node": "^22.0.0",
          "@vitejs/plugin-vue": "^6.0.0",
          "@vue/test-utils": "^2.4.6",
          "element-plus": "^2.14.0",
          jsdom: "^26.0.0",
          typescript: "^5.9.3",
          vite: "^7.3.1",
          vitest: "^3.2.4",
          vue: "^3.5.13",
          "vue-tsc": "^3.2.5"
        },
        funbuild: { "latest-packages": ["@farfarfun-ui/utils"] }
      },
      null,
      2
    ) + "\n"
  );

  write(
    "vite.config.ts",
    `import { resolve } from "node:path";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [vue()],
  publicDir: false,
  build: {
    lib: {
      entry: resolve(import.meta.dirname, "src/index.ts"),
      name: "${pascalName}",
      fileName: format => \`index.\${format}.js\`
    },
    rollupOptions: {
      treeshake: true,
      external: ["vue", "element-plus", "@farfarfun-ui/utils"],
      output: {
        globals: {
          vue: "Vue",
          "element-plus": "ElementPlus",
          "@farfarfun-ui/utils": "FarfarfunUiUtils"
        },
        exports: "named"
      }
    }
  }
});
`
  );

  write("tsconfig.json", templateFrom("funui-dialog", "tsconfig.json"));
  write("tsconfig.build.json", templateFrom("funui-dialog", "tsconfig.build.json"));
  write("test/vitest.config.ts", templateFrom("funui-dialog", "test/vitest.config.ts"));
}

write("src/index.ts", `export const PACKAGE_NAME = "${pkgName}";\n`);
write(
  `test/${shortName}.test.ts`,
  `import { describe, expect, it } from "vitest";
import { PACKAGE_NAME } from "../src";

describe("${pkgName}", () => {
  it("exports package identifier", () => {
    expect(PACKAGE_NAME).toBe("${pkgName}");
  });
});
`
);

write(
  "README.md",
  `# ${pkgName}

TODO: 简述本包的定位与核心能力（无业务耦合）。

## 安装

\`\`\`bash
pnpm add ${pkgName}
\`\`\`

## 使用示例

\`\`\`ts
import { PACKAGE_NAME } from "${pkgName}";
console.log(PACKAGE_NAME);
\`\`\`

## 开发与校验

\`\`\`bash
pnpm run build
pnpm run typecheck
pnpm run test
\`\`\`

## License

MIT
`
);

console.log(`Scaffolded ${pkgName} at apps/${repoName} (type=${modeFlag}).`);
console.log("Next steps:");
console.log(`  1. cd apps/${repoName} && pnpm install --no-frozen-lockfile && pnpm run build && pnpm run test`);
console.log(`  2. gh repo create farfarfun-ui/${repoName} --public && push initial commit`);
console.log(`  3. Register as submodule in funui-dev and add '${repoName}' to scripts/funbuild.toml`);
