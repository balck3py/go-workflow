# go

**一套精简、节省令牌、可跨代理使用的工程工作流，面向实际交付。**

`go` 将规格驱动开发、结构化头脑风暴、隔离的子代理执行、极简工程实践、基于代码图谱的分析和批量工具调用整合成一套技能。它精简了各阶段的流程，并让任务能在会话、模型和编码代理之间接续。

---

## 目录

- [目标与理念](#目标与理念)
- [架构与生命周期](#架构与生命周期)
- [安装](#安装)
- [使用](#使用)
- [工作区文件](#工作区文件)
- [约束与任务接续](#约束与任务接续)
- [CLI 参考](#cli-参考)
- [验证与更新日志](#验证与更新日志)

---

## 目标与理念

代理工作流常在两个极端失效。**缺少结构**会导致上下文丢失、架构脱离现状、遗漏审查，或退回过时假设。**流程过重**则会引入十余个必经步骤、冗长提示词和重复的工具往返，消耗令牌和时间。

`go` 为日常软件工程提供一套统一规范。

| 原则 | `go` 的做法 | 避免的问题 |
| :--- | :--- | :--- |
| **聚焦探索** | 根据环境探查空仓库、现有代码库或多项目工作区，按决策树先问上游问题，每问给出推荐默认答案，最多 3 轮，并对 2–4 个方案排序。 | 无休止的头脑风暴，以及忽略现有架构的重写。 |
| **强制设计审批** | 在名称不超过 10 个单词的英文 kebab-case 主题目录中写简洁的 `design.md`，用 `[Irreversible]` 标记难以撤销的决策，修改代码前取得用户明确批准。 | 悄悄扩大范围和过早实现。 |
| **极简交付** | 交付最小且完整的改动，复用现有模块，按 `S / M / L` 调整流程。先实现，再做边界测试。只有涉及后端领域层时才加载 `references/ddd.md`。 | 推测性抽象、测试先行的样板代码、不必要的依赖，以及把后端 DDD 规则套用于前端和脚本。 |
| **低令牌执行** | 通过 `go-cli.mjs` 一次探查工作区，按阶段加载参考资料，批量并行读取，按需分级查询 CodeGraph。 | 预加载大量用不到的指令，以及逐一轮询工具。 |
| **无损接续** | 使用机器可读的 `state.json`、已脱敏的 `Resume Snapshot` 和 `Dead Ends`，支持中途 `/go handoff`，并强制归档、记录演进沿革（`A -> A1 -> A2`）和维护目录级 `MEMORY.md`。 | 切换会话、模型或代理时丢失进度，重复已排除的方案，或退回已被替代的设计。 |

---

## 架构与生命周期

每个任务经过五个阶段。所有工作流状态均保存在磁盘的 `.go/` 下，代理可直接接续彼此的工作。

```text
  /go（或 /go-new）
    │
    ├─ 1. 探查与预检（单次调用，检查未归档任务、仓库模式、CodeGraph、MEMORY.md、DECISIONS.md）
    ├─ 2. 头脑风暴与设计（最多 3 轮，对 2–4 个方案排序 → .go/active/<topic>/design.md）
    │       └─ [强制审批] 给出 design.md 路径，等待用户明确批准
    ├─ 3. 规划与执行（plan.md + Resume Snapshot，主会话批量执行或并行子代理，逐任务保存进度）
    ├─ 4. 代码审查（设计一致性与质量、安全审查，只有用户明确要求才可跳过）
    └─ 5. 强制归档（SUMMARY.md → 在 DECISIONS.md 顶部添加记录 → 移到 .go/archive/ → 更新 MEMORY.md）
```

### 自适应任务规模

| 规模 | 典型任务 | 流程调整 |
| :---: | :--- | :--- |
| **S** | 局部缺陷修复或小调整 | 将简洁设计、`Resume Snapshot` 和任务清单合并到 `design.md`，在主会话中批量调用工具执行。 |
| **M** | 新增功能或修改模块 | 进行 1–2 轮澄清，对 2–4 个方案排序，分别撰写 `design.md` 和 `plan.md`，根据任务独立性选择主会话执行或并行子代理。 |
| **L** | 从零搭建项目或设计跨模块架构 | 最多 3 轮澄清，在空目录中做在线调研，或使用代码图谱分析现有仓库，再并行执行并完成完整审查。 |

---

## 安装

### 环境要求

- **Node.js 18+**（`skills/go/scripts/go-cli.mjs` 无外部运行时依赖）。

### 1. 通过 `skills` CLI 通用安装（推荐）

支持 **Antigravity、Claude Code、Cursor、Codex CLI、Gemini CLI、Windsurf 和 GitHub Copilot**。

```bash
# 全局安装，可在所有工作区使用
npx skills add https://github.com/balck3py/go-workflow/tree/main-cn --skill '*' -g

# 仅在当前仓库安装
npx skills add https://github.com/balck3py/go-workflow/tree/main-cn --skill '*'
```

也可以指定代理。

```bash
npx skills add https://github.com/balck3py/go-workflow/tree/main-cn --skill '*' -g -a antigravity
npx skills add https://github.com/balck3py/go-workflow/tree/main-cn --skill '*' -g -a claude-code
npx skills add https://github.com/balck3py/go-workflow/tree/main-cn --skill '*' -g -a cursor
```

### 2. 从本地安装（发布前）

从本地克隆目录直接安装。

```bash
npx skills add /path/to/go --skill '*' -g
```

### 3. 原生插件安装

仓库提供 `plugin.json`（Antigravity）和 `.claude-plugin/plugin.json`（Claude Code）。

- **Antigravity**：将此仓库放在或链接到全局的 `~/.gemini/config/plugins/go` 或当前工作区的 `.agents/plugins/go`。
- **Claude Code**：作为插件安装后，可使用带命名空间的命令（`/go:new`、`/go:run`、`/go:review`、`/go:archive`、`/go:status`）。

### 4. 可选加速工具

`go` 无需第三方插件，检测到以下工具时会自动配合使用。

- **CodeGraph**（`codegraph` CLI）：由 `go-cli.mjs probe` 自动检测。按需用于跨文件符号查找、调用者和被调用者追踪以及变更影响分析。已知路径、配置和字面量搜索直接使用原生工具，未安装时也自动回退。
- **批量 MCP 工具**（例如 `agy-fast`）：可配合 `go` 的单次探查和批量读取流程。

---

## 使用

### 命令参考

| 命令 | 插件别名 | 用途 |
| :--- | :--- | :--- |
| `/go` | `/go` | 智能入口，检查未归档任务，恢复现有任务或启动新工作流。 |
| `/go-new` | `/go:new` | 运行预检、开展聚焦的头脑风暴，生成 `design.md` 后停在审批处。 |
| `/go-run` | `/go:run` | 为 `M` 或 `L` 任务创建 `plan.md`，跨会话、模型和代理执行或恢复，并在每个子任务后保存进度。 |
| `/go-review` | `/go:review` | 分别审查规格一致性，以及代码质量、边缘情况、安全性和改动是否精简。 |
| `/go-archive` | `/go:archive` | 强制归档，写入 `SUMMARY.md`，更新 `.go/DECISIONS.md`，将文件移到 `.go/archive/` 并检查 `.go/MEMORY.md`。 |
| `/go handoff` | `/go handoff` | 任务进行中，将脱敏后的状态、`Dead Ends` 和下一步操作写入 `Resume Snapshot`，供切换会话、模型或代理时接续。 |
| `/go-status` | `/go:status` | 输出根项目和子项目中所有活跃和未归档任务的简要状态表。 |
| `/go remember <rule>` | `/go remember <rule>` | 将长期有效的项目别名、领域术语、工作区规则或环境注意事项写入 `.go/MEMORY.md`。 |

### 完整使用流程

1. **启动任务**
   用 `/go-new` 提出初步想法或描述缺陷。`go` 一次调用即可探查工作区，提醒尚未归档的旧任务，检查 `.go/MEMORY.md` 和 `.go/DECISIONS.md`，查看代码库（空目录则在线调研），并对 2–4 个方案排序。
2. **批准设计**
   选定方案后，`go` 写入 `.go/active/<topic>/design.md` 并暂停。沿给出的路径查看文件，提出调整或批准设计。
3. **执行并随时恢复**
   调用 `/go-run`。每完成一个子任务，就更新 `plan.md`、`## Resume Snapshot` 和 `state.json`。关闭会话、更换模型或切换到其他代理后，再次调用 `/go-run` 即可从磁盘恢复。
4. **审查改动**
   执行结束后，`go` 将任务标记为 `pending_review` 并提示调用 `/go-review`。处理严重或重要问题，也可以明确要求跳过审查。
5. **归档（必需）**
   调用 `/go-archive`。即使没有聊天记录，`go` 也会根据磁盘文件和 `git diff` 还原结果，写入 `SUMMARY.md`（含 `Background`、`Approach`、`Conclusion` 和 `Supersedes`），在 `.go/DECISIONS.md` 顶部添加演进记录，并将目录移到 `.go/archive/YYYY-MM-DD-<topic>/`。

---

## 工作区文件

所有运行时状态都保存在 `.go/` 内，支持单个仓库和**多项目父目录**。

```text
.go/
├── MEMORY.md                        # 长期目录级记忆（项目别名、规则、注意事项）
├── DECISIONS.md                     # 按时间倒序排列的演进记录（A2 -> A1 -> A）
├── active/
│   └── <english-kebab-topic>/       # 主题目录（1–10 个单词）
│       ├── state.json               # 机器可读的阶段、规模、审查状态和进度
│       ├── design.md                # 已批准的设计（S 任务内嵌 Resume Snapshot 和清单）
│       ├── plan.md                  # Resume Snapshot 和可验证的子任务（M/L 任务）
│       └── SUMMARY.md               # 必需的归档摘要（Background / Approach / Conclusion）
└── archive/
    └── YYYY-MM-DD-<topic>/          # 不可变的归档记录
```

### `MEMORY.md` 与 `DECISIONS.md`

- **`.go/MEMORY.md`** 保存**稳定的工作区信息**，例如多项目目录别名（`api -> ./backend-service`）、约定的领域术语（`## Project Aliases & Terms`）、构建和测试命令、团队约定及常见环境问题。按父目录、根目录和子目录分层查找。
- **`.go/DECISIONS.md`** 保存**按时间排列的变更历史**。最新归档项放在顶部，明确记录 `Supersedes` 并保留 `[Irreversible]` 标记，后续迭代可以沿用最新版本 `A1`。

> **版本控制**：可提交 `.go/` 以在团队中共享架构记忆，也可通过 `.gitignore` 或 `.git/info/exclude` 在本地忽略。

---

## 约束与任务接续

- **审查只能明确跳过**：执行结束后任务停在 `pending_review`。`go-cli.mjs archive` 仅在 `reviewStatus` 为 `passed` 或明确标为 `skipped_by_user` 时允许归档。
- **强制归档**：缺陷修复也必须归档。新工作流预检会提醒此前未归档的任务。
- **无上下文归档**：只需依靠磁盘文件（`state.json`、`design.md`、`plan.md` 和 `git diff`），新会话或代理也能完成收尾。
- **实现之后做边界测试**：先按 `design.md` 实现，再从公开接口和契约验证行为。禁止测试先行、推测性测试、照抄实现公式或过度模拟私有内部细节。
- **按需应用后端 DDD**：`skills/go/references/ddd.md` 介绍 `Api -> Application -> Domain` 分层边界、聚合和统一语言，仅在后端领域工作中加载。前端、UI、脚本和配置变更跳过。
- **脱敏红线**：任何 `.go/` 文件写入前，必须移除密钥、令牌、密码、连接字符串和敏感个人或客户数据。
- **按需加载**：核心 `SKILL.md` 保持精简，`skills/go/references/` 下的说明仅在进入相应阶段时读取。

---

## CLI 参考

代理会自动调用内置引擎（`skills/go/scripts/go-cli.mjs`），也可直接运行。

```bash
# 单次调用探查工作区、CodeGraph、记忆、决策和活跃任务（JSON 或表格）
node skills/go/scripts/go-cli.mjs probe [--root <dir>] [--table]

# 简明 Markdown 状态表（也可用 --json）
node skills/go/scripts/go-cli.mjs status [--root <dir>] [--json]

# 初始化活跃主题（校验小写 kebab-case，最多 10 个单词）
node skills/go/scripts/go-cli.mjs init <topic> [--size S|M|L] [--project <rel>] [--supersedes <prev>]

# 原子更新 state.json
node skills/go/scripts/go-cli.mjs update <topic> [--phase <phase>] [--review pending|passed|skipped_by_user] [--done N] [--total N]

# 校验审查状态和 SUMMARY.md，在 DECISIONS.md 顶部添加记录并移到 .go/archive/
node skills/go/scripts/go-cli.mjs archive <topic> [--supersedes <prev>] [--force]

# 查看分层的 .go/MEMORY.md 或向其中追加规则
node skills/go/scripts/go-cli.mjs memory show [--root <dir>]
node skills/go/scripts/go-cli.mjs memory add --section "<section>" --text "<rule>" [--root <dir>]
```

---

## 验证与更新日志

使用 Node 自带的测试运行器执行零依赖测试。

```bash
node --test test/go-cli.test.mjs
```

完整版本历史见[更新日志](./CHANGELOG.md)。

## 许可证

本项目以 [MIT 许可证](./LICENSE)发布。另附[中文译文](./LICENSE.zh-CN.md)。
