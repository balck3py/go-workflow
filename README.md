# go（v2）

**一套精简令牌开销、可跨代理使用的八阶段开发工作流，提供三条自适应路线。**

`go` v2 将功能探索、系统化调试、架构设计、无冲突的任务 DAG 规划、实现、实现后的边界验证、双重代码审查和记录演进沿革的强制归档拆分为**八个职责独立的阶段**，按 **三条自适应路线**（`feature`、`bugfix`、`quick`）运行。小修复可以快速完成，复杂功能有充分的验证。即使会话重置、模型升级或切换代理，任务状态也能接续。

---

## 目录

- [为什么需要 v2](#为什么需要-v2)
- [三条自适应路线和八个独立阶段](#三条自适应路线和八个独立阶段)
- [设计原则](#设计原则)
- [安装](#安装)
- [使用](#使用)
- [工作区文件](#工作区文件)
- [CLI 参考](#cli-参考)
- [验证与更新日志](#验证与更新日志)

---

## 为什么需要 v2

压缩到四五步的工作流容易把不同的工作混在一起，例如构思功能与定位生产故障、编写代码与验证公开边界、划分文件归属与执行任务。十五步的流程则会增加日常变更的令牌和时间开销。

`go` v2 将**八个职责独立的阶段**和**三条自适应路线**结合，并按需加载每个阶段的说明。

- **缺陷修复直接进入根因诊断**。先在 `路线 B（bugfix）` 中收集证据定位根因，再设计最小修复。
- **并行子代理各自负责不同文件**。阶段 4 规划明确的任务 DAG，并为同一并行组分配互不重叠的 `Owned Files`。
- **审查前必须验证**。阶段 6 要求先实现再做边界测试，并记录实际的命令输出。
- **CLI 强制执行脱敏检查**。`go-cli.mjs` 根据固定模式拦截常见密钥，避免写入 `.go/` 文件。
- **有意延后的改动可以审计**。`go-cli.mjs debt` 一次调用即可扫描工作区中的 `shortcut:` 注释。

---

## 三条自适应路线和八个独立阶段

```text
1. 探查并接收任务（单次 CLI 调用）
   检查未归档任务、仓库模式和 CodeGraph，读取 MEMORY.md 与 DECISIONS.md，选择路线
   ├─ 路线 F（feature，M/L）→ 2A. 头脑风暴（按决策树提问，最多 3 轮，对 2–4 个方案排序）
   ├─ 路线 B（bugfix，S/M） → 2B. 系统化诊断（复现、CodeGraph callers、根因、Dead Ends）
   └─ 路线 Q（quick，S）   → 跳过第 2、4 阶段
                  ↓
3. 设计审批（必须暂停）
   .go/active/<topic>/design.md，主题名最多 10 个单词
   标记 [Irreversible]，等待用户明确批准
                  ↓
4. 任务 DAG 与文件归属（M/L 任务，路线 Q 跳过）
   plan.md、并行分组、Resume Snapshot，可选 Git 工作树隔离
                  ↓
5. 自适应执行
   主会话批量执行（S）或并行子代理（M/L），遵循 Ponytail 极简原则，逐任务保存进度
   可随时使用 /go-handoff 交接
                  ↓
6. 边界验证与证据
   实现后测试公开接口，禁止测试先行和照抄实现式测试，须提供真实构建、检查或测试输出
                  ↓
7. 双重代码审查与修复
   第一轮检查设计、范围和 DDD，第二轮检查质量，审计测试可靠性，仅可明确跳过
                  ↓
8. 交付、归档和工作区记忆
   无需对话上下文的强制归档，写入 SUMMARY.md，在 DECISIONS.md 顶部追加沿革，提炼 MEMORY.md
```

### 各阶段指南（仅按需加载）

| 阶段 | 指南 | 职责 | 完成条件 |
| :---: | :--- | :--- | :--- |
| 1 | `references/01-probe.md` | 单次探查工作区、检查未归档任务、读取记忆和沿革、选择路线 | 确认路线和范围 |
| 2 | `references/02-discover.md` | 路线 F 按决策树头脑风暴并对 2–4 个方案排序，路线 B 诊断根因 | 选定方案或证实根因 |
| 3 | `references/03-design.md` | 编写简洁的 `design.md`，记录复用模块、排除范围和 `[Irreversible]` 标记 | **暂停，等待用户明确批准** |
| 4 | `references/04-plan.md` | 在 `plan.md` 中编写任务 DAG，划分互不重叠的文件归属，可选工作树，并写入 `Resume Snapshot` | `M` 或 `L` 任务的任务图已保存 |
| 5 | `references/05-execute.md` | 主会话批量执行或并行子代理、Ponytail 极简原则、逐任务保存进度、`/go-handoff` | 所有实现任务均为 `[x]` |
| 6 | `references/06-verify.md` | 实现后验证公开边界，运行真实构建或测试命令 | `verifyStatus: passed` 且有证据 |
| 7 | `references/07-review.md` | 分两轮审查（规格与 DDD，质量、安全性和测试可靠性），修复最多 2 轮 | `reviewStatus: passed` 或明确标为 `skipped_by_user` |
| 8 | `references/08-archive.md` | 可选 Git 交付操作、脱敏的 `SUMMARY.md`、在 `DECISIONS.md` 顶部添加记录、检查 `MEMORY.md` | 已移动至 `.go/archive/YYYY-MM-DD-<topic>/` |
| 按需 | `references/ddd.md` | `Api -> Application -> Domain` 分层边界、聚合不变量和统一语言 | 仅在后端领域工作中加载 |

---

## 设计原则

1. **按需加载**。核心 `SKILL.md` 保持精简，进入相应阶段时才读取带编号的指南。
2. **单次探查与批量读取**。`go-cli.mjs probe` 一次零依赖调用即可判断空目录、单项目或多项目模式，检查 CodeGraph 状态，读取各层 `MEMORY.md`、`DECISIONS.md` 并扫描活跃任务。
3. **Ponytail 极简与优先复用**。交付最小且完整的差异，先复用现有模块。用 `shortcut: <limit>, <when to upgrade>` 标记有意延后的限制，并通过 `go-cli.mjs debt` 审计。
4. **实现之后做边界测试**。先按 `design.md` 实现，再围绕公开接口和契约添加聚焦测试。禁止测试先行、推测性测试、恒真或照抄实现式测试，以及过度模拟私有内部细节。
5. **按需应用后端 DDD**。`references/ddd.md` 仅适用于后端服务和领域工作。前端、UI、脚本及配置改动跳过。
6. **无损接续与脱敏**。`state.json`、`Resume Snapshot`（含 `Dead Ends`）、`/go-handoff` 和基于固定模式的密钥拦截支持跨会话、模型和代理安全交接。

---

## 安装

### 环境要求

- **Node.js 18+**（无外部运行时依赖）。

### 从当前分支安装（`v2/workflow-redesign-cn`）

```bash
# 从 v2 中文分支全局安装全部 9 个技能
npx skills add "https://github.com/balck3py/go-workflow.git#v2/workflow-redesign-cn" --skill '*' -g

# 也可以先克隆到本地，再从磁盘安装
git clone -b v2/workflow-redesign-cn https://github.com/balck3py/go-workflow.git
npx skills add ./go-workflow --skill '*' -g
```

### 从 `main-cn` 安装（v1 中文稳定版）

```bash
npx skills add https://github.com/balck3py/go-workflow/tree/main-cn --skill '*' -g
```

### 原生插件安装

仓库提供 `plugin.json`（Antigravity）和 `.claude-plugin/plugin.json`（Claude Code）。

- **Antigravity**：将此仓库放在或链接到全局的 `~/.gemini/config/plugins/go` 或当前工作区的 `.agents/plugins/go`。
- **Claude Code**：作为插件安装后，可使用带命名空间的命令（`/go:new`、`/go:debug`、`/go:plan`、`/go:run`、`/go:review`、`/go:archive`、`/go:handoff`、`/go:status`）。

### 可选加速工具

- **CodeGraph**（`codegraph` CLI）：由 `go-cli.mjs probe` 自动检测，按需用于查找符号、`callers`、`callees` 和 `impact`。未安装时自动回退到原生搜索。
- **批量 MCP 工具**（例如 `agy-fast`）：可配合 `go` 的批量读取流程。

---

## 使用

### 命令参考（一个核心技能和八个快捷技能）

| 命令 | 插件别名 | 阶段 | 用途 |
| :--- | :--- | :---: | :--- |
| `/go` | `/go` | 自动 | 检查未归档任务，恢复当前工作，或为新任务选择路线。 |
| `/go-new` | `/go:new` | 1–3 | 探索新功能或从零搭建，按决策树进行头脑风暴，在 `design.md` 完成后等待批准。 |
| `/go-debug` | `/go:debug` | 1–3 | 系统化修复缺陷，复现问题，通过 CodeGraph 定位根因，记录 `Dead Ends`，并对最小修复方案进行审批。 |
| `/go-plan` | `/go:plan` | 4 | 将获批的 `design.md` 拆解为无冲突的任务 DAG（`plan.md`），划分文件归属。 |
| `/go-run` | `/go:run` | 5–6 | 跨会话、模型和代理执行或恢复任务，进行边界验证并收集真实证据。 |
| `/go-review` | `/go:review` | 7 | 分两轮进行代码审查（规格与 DDD，质量、安全性和测试可靠性），修复最多 2 轮。 |
| `/go-archive` | `/go:archive` | 8 | 可选交付摘要，无需对话上下文的强制归档，记录 `DECISIONS.md` 沿革并检查 `MEMORY.md`。 |
| `/go-handoff` | `/go:handoff` | 5 | 写入脱敏后的任务状态、`Dead Ends` 和确切的下一步，便于中途切换模型或代理。 |
| `/go-status` | `/go:status` | — | 即时查看路线、阶段、验证、审查和任务进度，可选查看 `shortcut:` 技术债清单。 |
| `/go remember <rule>` | `/go remember <rule>` | — | 将项目别名、领域术语、工作区规则或注意事项记入 `.go/MEMORY.md`。 |

---

## 工作区文件

所有运行时状态都保存在 `.go/` 下，适用于单个仓库和**多项目父目录**。

```text
.go/
├── MEMORY.md                        # 长期目录级记忆（别名、术语、规则和注意事项）
├── DECISIONS.md                     # 按时间倒序排列的演进记录（A2 -> A1 -> A）
├── active/
│   └── <english-kebab-topic>/       # 主题目录（1–10 个单词）
│       ├── state.json               # track、phase、size、verifyStatus、reviewStatus、deadEnds、handoff
│       ├── design.md                # 已批准的设计（S 任务内嵌 Resume Snapshot 和清单）
│       ├── plan.md                  # Resume Snapshot 和任务 DAG，Owned Files 互不重叠（M/L 任务）
│       └── SUMMARY.md               # 脱敏的归档摘要（Background / Approach / Conclusion）
└── archive/
    └── YYYY-MM-DD-<topic>/          # 不可变的归档记录
```

---

## CLI 参考

`skills/go/scripts/go-cli.mjs` 无外部依赖。

```bash
# 单次调用探查工作区、CodeGraph、记忆、决策和活跃任务
node skills/go/scripts/go-cli.mjs probe [--root <dir>] [--table]

# 简明 Markdown 状态表（也可用 --json）
node skills/go/scripts/go-cli.mjs status [--root <dir>] [--json]

# 初始化活跃主题（校验 kebab-case，最多 10 个单词）
node skills/go/scripts/go-cli.mjs init <topic> [--track feature|bugfix|quick] [--size S|M|L] [--project <rel>] [--supersedes <prev>]

# 原子更新 state.json
node skills/go/scripts/go-cli.mjs update <topic> [--phase <phase>] [--verify pending|passed] [--review pending|passed|skipped_by_user] [--done N] [--total N]

# 记录脱敏的中途交接和已排除的路径
node skills/go/scripts/go-cli.mjs handoff <topic> --next "<exact next step>" [--dead-end "<ruled-out path>"]

# 检查 verifyStatus、reviewStatus、脱敏情况和 SUMMARY.md，在 DECISIONS.md 顶部添加记录并归档
node skills/go/scripts/go-cli.mjs archive <topic> [--supersedes <prev>] [--force]

# 查看分层的 .go/MEMORY.md 或追加条目（含密钥检查）
node skills/go/scripts/go-cli.mjs memory show [--root <dir>]
node skills/go/scripts/go-cli.mjs memory add --section "<section>" --text "<rule>" [--root <dir>]

# 扫描工作区中标记延后处理事项的 "shortcut:" 注释
node skills/go/scripts/go-cli.mjs debt [--root <dir>] [--json]
```

---

## 验证与更新日志

运行零依赖测试套件。

```bash
node --test test/go-cli.test.mjs
```

完整版本历史见[更新日志](./CHANGELOG.md)。

## 许可证

本项目以 [MIT 许可证](./LICENSE)发布。另附[中文译文](./LICENSE.zh-CN.md)。
