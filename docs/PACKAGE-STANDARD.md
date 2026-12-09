# farfarfun-ui 子包工程规范

所有 `farfarfun-ui/funui-*` 仓库遵循统一目录布局与构建约定，由 `scripts/check-standard.mjs` 在发版前自动校验。

## 1. 命名规则

- **GitHub 组织**：`farfarfun-ui`
- **编排仓**：`farfarfun-ui/funui-dev`
- **子包仓库名**：`farfarfun-ui/funui-<name>`（挂载在 `funui-dev/apps/funui-<name>`）
- **npm 包名**：`@farfarfun-ui/<name>`（统一使用 `@farfarfun-ui/*` scope）

## 2. 统一目录布局

```text
funui-<name>/
├── .github/workflows/ci.yml        # CI：pnpm install --frozen-lockfile + build + typecheck + test
├── .editorconfig                   # UTF-8 / LF / 2 spaces
├── .gitignore                      # 统一忽略规则
├── LICENSE                         # MIT
├── README.md
├── package.json
├── pnpm-lock.yaml                  # 唯一锁文件（禁止提交 package-lock.json / yarn.lock）
├── pnpm-workspace.yaml             # allowBuilds + minimumReleaseAgeExclude
├── tsconfig.json                   # IDE 与测试类型检查配置
├── tsconfig.build.json             # Vue/Vite 库专用：仅 emitDeclarationOnly 输出 dist/*.d.ts
├── tsup.config.ts | vite.config.ts # 纯 TS 库用 tsup；Vue SFC/TSX 组件库用 vite
├── src/                            # 唯一源码目录，入口固定为 src/index.ts（禁止 packages/）
│   └── index.ts
└── test/                           # 唯一测试目录（禁止 __tests__/ 与根目录 vitest.config.ts）
    ├── vitest.config.ts
    ├── setup.ts                    # 可选
    └── *.test.{ts,tsx}
```

## 3. `package.json` 强制约定

- `"type": "module"`、`"private": false`、`"license": "MIT"`
- `"packageManager": "pnpm@12.26.0"`、`"engines": { "node": ">=20", "pnpm": ">=12" }`
- `"scripts"` 必须包含：`build`、`typecheck`、`test`（通过 `vitest run -c test/vitest.config.ts`）、`prepack`（`pnpm run build`）
- `"files"` 仅发布构建产物与声明文件（`dist`、`LICENSE`、`README.md` 及必要的 `volar.d.ts`），绝不打包 `test/` 或源码
- `"exports"` 必须导出 `.` 及 `./package.json`（或 `./*`）
- `"publishConfig.registry"` 指向阿里云 `funnpm` 私仓
