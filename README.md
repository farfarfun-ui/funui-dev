# funui-dev

`farfarfun-ui` 前端基础库编排工作区（`funbuild` 子模块工作区）。

## 子包清单

| 子模块 | Git 仓库 | npm 包名 | 说明 |
| --- | --- | --- | --- |
| `apps/funui-utils` | `farfarfun-ui/funui-utils` | `@farfarfun-ui/utils` | 通用工具与 Vue 3 Composables（MIT 承接 `@pureadmin/utils@2.6.4`） |
| `apps/funui-storage` | `farfarfun-ui/funui-storage` | `@farfarfun-ui/storage` | Vue 3 响应式本地存储（MIT 承接 `responsive-storage@2.2.0`） |
| `apps/funui-table` | `farfarfun-ui/funui-table` | `@farfarfun-ui/table` | 配置式 Element Plus 表格（MIT 承接 `@pureadmin/table@3.3.0`） |
| `apps/funui-dialog` | `farfarfun-ui/funui-dialog` | `@farfarfun-ui/dialog` | 命令式弹窗与抽屉（`ReDialog` / `ReDrawer` + `addDialog` / `addDrawer`） |

## 常用命令

```bash
# 仅跑全量构建与单测检查
bash scripts/build.sh --check-only

# 检查通过后统一发版（按 build-order: funui-utils -> funui-storage -> funui-table）
bash scripts/build.sh
```
