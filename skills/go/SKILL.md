---
name: go
description: >
  精简、省令牌、可恢复的开发工作流，整合结构化头脑风暴、简洁的设计审批、
  Ponytail 极简原则、CodeGraph 分级搜索、批量执行或子代理、代码审查、
  记录演进沿革的强制归档和目录级工作区记忆。用户调用 /go（或 go:new、
  go:run、go:review、go:archive、go:status），启动功能、缺陷修复或设计工作流，
  跨会话、模型或代理恢复工作，或管理项目的工作流状态与记忆时使用。
license: MIT
---

# `go` 精简、可恢复的开发工作流

五个精简阶段依次是**头脑风暴 → 设计（需审批）→ 规划与执行 → 代码审查 → 强制归档**。
流程简洁、令牌开销低，支持跨会话、模型和代理恢复。

## 0. 首个动作（始终只调用一次）

运行随技能提供的零依赖探查脚本。将 `<SKILL_DIR>` 替换为此 `SKILL.md` 所在的目录。

```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" probe
```

一次调用返回工作区模式（空目录、单项目或多项目）、CodeGraph 可用性、各层级的 `.go/MEMORY.md`、近期 `.go/DECISIONS.md` 演进记录，以及 `.go/active/` 下所有未归档任务。

- **存在 `.go/MEMORY.md` 时**（父目录、根目录或目标子项目），立即读取并遵守其中的项目别名、工作区规则和注意事项。
- **存在 `.go/DECISIONS.md` 时**，提出变更前先浏览顶部记录，确保沿用最新版本 `A1`。
- 如开始新工作时**还有未归档任务**，先简要展示状态，并让用户选择**恢复现有任务**、**先归档旧任务**或**确认并行开启新任务**。

## 1. 按阶段加载指南

**只读取**当前阶段的参考文档。

| 意图或快捷命令 | 阶段 | 仅读取或执行 |
| :--- | :--- | :--- |
| `/go new`、`/go-new`、`/go:new`，新增想法、缺陷或功能 | 头脑风暴与设计 | [references/brainstorm.md](./references/brainstorm.md) |
| `/go run`、`/go-run`、`/go:run`，规划、实现或恢复 | 规划与执行 | [references/execute.md](./references/execute.md) |
| `/go review`、`/go-review`、`/go:review`，审查代码 | 代码审查 | [references/review.md](./references/review.md) |
| `/go archive`、`/go-archive`、`/go:archive`，完成并归档 | 强制归档 | [references/archive.md](./references/archive.md) |
| `/go handoff`，暂停或中途切换模型、代理 | 中途交接 | 阅读 [references/execute.md](./references/execute.md) 第 6 节，将脱敏的快照与已排除路径写入磁盘 |
| `/go status`、`/go-status`、`/go:status`，查看进度 | 状态快照 | 运行 `go-cli.mjs status` 并直接回复 |
| `/go remember <note>`，保存别名、术语或工作区规则 | 工作区记忆 | 运行 `go-cli.mjs memory add --text "<note>" --section "<section>"` |

用户仅调用 `/go` 时，根据活跃任务数量处理。

- 有 1 个任务时，建议从其当前阶段恢复。
- 有多个任务时，展示 `go-cli.mjs status`，询问要恢复或归档哪个任务，或是否开始新任务。
- 没有活跃任务时，进入头脑风暴与设计阶段。

## 2. 必须遵守的约束

1. **Ponytail 极简原则**。实现能解决任务的最小完整改动。优先复用代码库已有模块和模式，避免推测性抽象、未要求的选项和留待将来使用的脚手架。用 `shortcut: <limit>, <when to upgrade>` 标记有意延后的已知限制。
2. **分级使用 CodeGraph 并自动回退**。
   - 如果 `probe` 返回 `codegraph.available: true`，使用 `codegraph` 查找跨文件符号、追踪调用链（`callers`、`callees`）、分析影响或探索不熟悉的模块。未初始化时运行 `init`，仅在代码改动时运行 `sync`。
   - 对于已知文件路径、配置、文档或字面量搜索，跳过 `codegraph`。
   - 未安装 `codegraph` 时自动回退到原生搜索工具。
3. **批量调用（`agy-fast` 原则）**。将相互独立的只读检查（文件、探查和验证）在同一轮并行调用。回复简短易读。
4. **设计审批**。给出 `design.md` 的可点击路径，用户批准后方可修改项目源代码。
5. **完成审查和归档**。
   - 执行结束后，将状态变为 `pending_review` 并提示运行 `/go-review`。只有用户明确要求时才可用 `--review skipped_by_user` 跳过审查。
   - **归档是必需步骤**，缺陷修复也适用。实现和审查结束后始终提示运行 `/go-archive`。
6. **跨会话、跨代理接续**。用 `go-cli.mjs update` 将阶段变更保存到 `.go/active/<topic>/state.json`，持续更新 `plan.md` 中的 `## Resume Snapshot`（含 `Dead Ends`）。`S` 任务则在 `design.md` 中更新。新会话、模型或代理可直接从磁盘恢复或归档。
7. **脱敏红线**。禁止将密钥、令牌、API 密钥、密码、连接字符串及敏感个人或客户数据写入任何 `.go/` 文件（`state.json`、`design.md`、`plan.md`、`SUMMARY.md`、`DECISIONS.md`、`MEMORY.md`），写入前始终脱敏。
8. **按需应用后端 DDD**。只在后端领域或服务架构（`Api -> Application -> Domain`）工作中加载 [references/ddd.md](./references/ddd.md)。前端、UI、脚本和配置任务跳过。
