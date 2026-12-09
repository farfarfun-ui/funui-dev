# funui-dev

`farfarfun-ui` 前端基础库编排工作区（`funbuild` 子模块工作区）。

## 子包清单

| 子模块 | Git 仓库 | npm 包名 | 说明 |
| --- | --- | --- | --- |
| `apps/funui-utils` | `farfarfun-ui/funui-utils` | `@farfarfun-ui/utils` | 通用工具与 Vue 3 Composables（MIT 承接 `@pureadmin/utils@2.6.4`） |
| `apps/funui-storage` | `farfarfun-ui/funui-storage` | `@farfarfun-ui/storage` | Vue 3 响应式本地存储（MIT 承接 `responsive-storage@2.2.0`） |
| `apps/funui-table` | `farfarfun-ui/funui-table` | `@farfarfun-ui/table` | 配置式 Element Plus 表格与工具栏（`PureTable` + `PureTableBar`） |
| `apps/funui-dialog` | `farfarfun-ui/funui-dialog` | `@farfarfun-ui/dialog` | 命令式弹窗、抽屉与消息提示（`ReDialog` / `ReDrawer` / `message`） |
| `apps/funui-directives` | `farfarfun-ui/funui-directives` | `@farfarfun-ui/directives` | Vue 3 常用指令与权限包装（`copy` / `longpress` / `optimize` / `ripple` / `createAuth*`） |
| `apps/funui-icon` | `farfarfun-ui/funui-icon` | `@farfarfun-ui/icon` | Iconify 离线/在线渲染、`FontIcon`、`useRenderIcon` 与 `IconSelect` |
| `apps/funui-crud` | `farfarfun-ui/funui-crud` | `@farfarfun-ui/crud` | 通用 CRUD UI 原语与工具（`ButtonOperation`、`AddOrEditForm`、`DetailData`、`usePublicHooks`） |
| `apps/funui-components` | `farfarfun-ui/funui-components` | `@farfarfun-ui/components` | 通用 UI 组件集（`ReSegmented`、`ReCol`、`ReText`、`ReQrcode`、`ReImageVerify`、`ReAnimateSelector`、`ReCropper`） |
| `.agents` | `farfarfun-ui/funui-agents` | - | AI Agent 配置、参考文档与仓库级 Skills（含工程规范与发版流程） |

## 常用命令

```bash
# 仅跑规范门禁与全量构建/单测检查
bash scripts/build.sh --check-only

# 检查通过后统一发版
bash scripts/build.sh
```

> 工程规范与 Agent 工作流已沉淀至 [AGENTS.md](AGENTS.md) 与 [.agents/skills/package-standard/SKILL.md](.agents/skills/package-standard/SKILL.md)。
