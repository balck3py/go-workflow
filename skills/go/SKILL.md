---
name: go
description: >
  精简令牌开销、可恢复的八阶段 AI 开发工作流，内含新功能、缺陷修复或调试、
  快速调整三条自适应路线。整合决策树探索、系统化调试、强制设计审批、
  带文件归属的任务 DAG 规划、Ponytail 极简原则、CodeGraph 分级搜索、
  实现后边界验证、双重代码审查、脱敏的中途交接、记录演进沿革的强制归档，
  以及分层工作区记忆。
license: MIT
---

# `go`（v2）可恢复的八阶段开发工作流

提供**新功能、缺陷修复和快速调整**三条自适应路线，按**八个职责独立的阶段**开展工程工作，减少不必要的流程和令牌开销。

## 0. 首个动作（始终只调用一次）

将 `<SKILL_DIR>` 替换为此 `SKILL.md` 所在的目录，并运行以下命令。

```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" probe
```

一次调用返回工作区模式（空目录、单项目或多项目）、CodeGraph 就绪状态、各层 `.go/MEMORY.md`、近期 `.go/DECISIONS.md` 演进沿革（`A -> A1 -> A2`），以及 `.go/active/` 下全部未归档任务。

- 立即加载发现的 `.go/MEMORY.md`，依次查看父目录、根目录和目标子项目。
- 提出变更前浏览 `.go/DECISIONS.md` 顶部记录，确保沿用最新版本 `A1`。
- 如开始工作时存在未归档任务，显示简要状态表，请用户选择**恢复现有任务**、**先归档旧任务**或**同时启动新任务**。

## 1. 自适应路线

| 路线 | 适用场景 | 经过的阶段 |
| :--- | :--- | :--- |
| **`feature`**（`M` 或 `L`） | 新功能、重构、从零搭建 | 1 探查 → 2 头脑风暴 → 3 设计审批 → 4 任务 DAG 规划 → 5 执行 → 6 验证 → 7 审查 → 8 归档 |
| **`bugfix`**（`S` 或 `M`） | 缺陷、回归、生产故障 | 1 探查 → 2 系统化诊断 → 3 修复设计审批 → 4 规划（仅 `M`）→ 5 执行 → 6 验证 → 7 审查 → 8 归档 |
| **`quick`**（`S`） | 局部调整、定义清楚的小改动 | 1 探查 → 3 精简设计和规划并审批 → 5 执行 → 6 验证 → 7 轻量审查 → 8 归档 |

## 2. 按阶段加载指南

**只读取**当前阶段对应的文档。

| 快捷命令或意图 | 阶段 | 参考文件 |
| :--- | :--- | :--- |
| `/go`（智能入口） | 自动选择 | [references/01-probe.md](./references/01-probe.md) |
| `/go-new`、`/go:new` | 1–3，功能探索与设计审批 | [references/02-discover.md](./references/02-discover.md) → [references/03-design.md](./references/03-design.md) |
| `/go-debug`、`/go:debug` | 1–3，系统化诊断与修复审批 | [references/02-discover.md](./references/02-discover.md) → [references/03-design.md](./references/03-design.md) |
| `/go-plan`、`/go:plan` | 4，任务 DAG、文件归属与隔离 | [references/04-plan.md](./references/04-plan.md) |
| `/go-run`、`/go:run` | 5–6，执行、恢复与边界验证 | [references/05-execute.md](./references/05-execute.md) → [references/06-verify.md](./references/06-verify.md) |
| `/go-review`、`/go:review` | 7，双重代码审查与修复 | [references/07-review.md](./references/07-review.md) |
| `/go-archive`、`/go:archive` | 8，交付、强制归档与记忆 | [references/08-archive.md](./references/08-archive.md) |
| `/go-handoff`、`/go handoff` | 脱敏的中途交接 | [references/05-execute.md](./references/05-execute.md) 第 5 节 |
| `/go-status`、`/go:status` | 即时查看状态和技术债 | 直接运行 `go-cli.mjs status`，用户要求时也运行 `debt` |
| `/go remember <note>` | 持久化工作区记忆 | 运行 `go-cli.mjs memory add --text "<note>" --section "<section>"` |

## 3. 必须遵守的约束

1. **Ponytail 极简原则**。交付最小且完整的差异，优先复用现有模块，禁止推测性抽象和未经要求的功能。用 `shortcut: <limit>, <when to upgrade>` 标记有意延后的限制。
2. **分级使用 CodeGraph 并自动回退**。如果 `codegraph.available: true`，使用 `codegraph` 查找跨文件符号、`callers`、`callees` 和 `impact`。只需初始化一次（`init`），仅在改动代码后同步（`sync`）。已知路径、配置、文档和字面量搜索跳过 CodeGraph。未安装时自动回退到原生搜索。
3. **批量调用（`agy-fast` 原则）**。在同一轮并行提交相互独立的只读检查。回复应便于快速浏览。
4. **强制设计审批**。给出 `.go/active/<topic>/design.md` 的可点击链接，得到用户批准后方可编辑源代码。
5. **实现之后做边界测试**。先按 `design.md` 实现，再根据公开接口与契约添加聚焦测试。**禁止实现前写测试、推测性测试和恒真或照抄实现式测试**。
6. **验证结论须有证据**。必须在阶段 6 运行测试、构建或检查并记录实际输出，才能报告通过。
7. **按需应用后端 DDD**。仅在后端服务或领域（`Api -> Application -> Domain`）工作时加载 [references/ddd.md](./references/ddd.md)。前端、UI、脚本和配置任务跳过。
8. **完成审查和归档**。只有用户明确确认时才可跳过阶段 7 的审查（`--review skipped_by_user`）。**阶段 8 归档是必需步骤。**
9. **脱敏红线**。禁止把密钥、令牌、密码、API 密钥、连接字符串和敏感客户信息写入任何 `.go/` 文件。`go-cli.mjs` 会根据固定模式拦截常见密钥。
