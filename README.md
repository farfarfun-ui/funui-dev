# funui-dev

`farfarfun-ui` 前端基础库与 Vue 3 组件生态编排工作区（`funbuild` 多子模块工作区），统一管理所有 `@farfarfun-ui/*` 包的工程规范、联调测试与发版。

## 子包清单

| 子模块 | npm 包名 | 核心功能 | 文档 |
| --- | --- | --- | --- |
| `apps/funui-utils` | `@farfarfun-ui/utils` | TypeScript 通用工具（类型守卫、字符串、精度运算、树结构、DOM/颜色/下载）与 Vue 3 Composables（`useDark` / `useECharts` / `useWatermark` 等） | [README](apps/funui-utils/README.md) |
| `apps/funui-storage` | `@farfarfun-ui/storage` | Vue 3 响应式 `localStorage` 插件（`$storage` 双向持久化 + 命名空间隔离） | [README](apps/funui-storage/README.md) |
| `apps/funui-table` | `@farfarfun-ui/table` | 配置式 Element Plus 表格（`PureTable`）与表头工具栏（`PureTableBar`：列显隐、拖拽排序、密度、全屏） | [README](apps/funui-table/README.md) |
| `apps/funui-dialog` | `@farfarfun-ui/dialog` | 命令式弹窗（`ReDialog` / `addDialog`）、抽屉（`ReDrawer` / `addDrawer`）与统一消息提示（`message`） | [README](apps/funui-dialog/README.md) |
| `apps/funui-directives` | `@farfarfun-ui/directives` | Vue 3 指令与权限控制（`v-copy` / `v-longpress` / `v-optimize` / `v-ripple` / `createAuthDirective` / `createAuthComponent`） | [README](apps/funui-directives/README.md) |
| `apps/funui-icon` | `@farfarfun-ui/icon` | Iconify 离线/在线渲染、`FontIcon`、`useRenderIcon` 统一工厂与可视化 `IconSelect` | [README](apps/funui-icon/README.md) |
| `apps/funui-crud` | `@farfarfun-ui/crud` | 通用 CRUD UI 原语（`ButtonOperation`、`AddOrEditForm`、`DetailData`、`usePublicHooks` 及辅助工具） | [README](apps/funui-crud/README.md) |
| `apps/funui-components` | `@farfarfun-ui/components` | 通用基础 UI 组件集（`ReSegmented`、`ReCol`、`ReText`、`ReQrcode`、`ReImageVerify`、`ReAnimateSelector`、`ReCropper`） | [README](apps/funui-components/README.md) |
| `.agents` | `farfarfun-ui/funui-agents` | AI Agent 配置、参考文档与仓库级 Skills（工程标准与发版流程） | [README](.agents/README.md) |

## 在业务项目中安装使用

先将 `@farfarfun-ui` scope 指向私仓（`~/.npmrc` 或项目 `.npmrc`）：

```ini
@farfarfun-ui:registry=https://farfarfun-cn-hangzhou.devops.aliyuncs.com/packages/api/protocol/npm/funnpm/
```

使用 `pnpm 12` 时在 `pnpm-workspace.yaml` 放行内部 scope 的最小发布年龄限制：

```yaml
minimumReleaseAgeExclude:
  - '@farfarfun-ui/*'
```

按需安装并引入样式：

```bash
pnpm add @farfarfun-ui/utils @farfarfun-ui/table @farfarfun-ui/dialog @farfarfun-ui/components
```

## 工作区开发与发版

```bash
# 拉取编排仓与全部子模块
git clone --recurse-submodules git@github.com:farfarfun-ui/funui-dev.git

# 仅跑规范门禁与全量 8 包 build / typecheck / test
bash scripts/build.sh --check-only

# 一键创建符合组织标准的新子包骨架（--type=vue 或 --type=ts）
node scripts/create-package.mjs <short-name> --type=vue

# 全部检查通过后通过 funbuild 统一发版
bash scripts/build.sh
```

> 组织级目录规范与 Agent 工作流详见 [AGENTS.md](AGENTS.md) 与 [.agents/skills/package-standard/SKILL.md](.agents/skills/package-standard/SKILL.md)。
