# 更新日志

本文件记录项目的所有重要变更。

本文件采用[如何维护更新日志](https://keepachangelog.com/en/1.1.0/)的格式，项目遵循[语义化版本](https://semver.org/spec/v2.0.0.html)。

## [未发布]

## [2.0.0-alpha.1] - 2026-12-06

### 新增

- **三条自适应路线与八个独立阶段**（`v2/workflow-redesign` 分支）。
  - `feature` 经过全部 8 个阶段。`bugfix` 采用系统化根因诊断，`quick` 是适合 `S` 任务的快速路线。
  - `skills/go/references/` 下有按需读取的编号指南 `01-probe.md`、`02-discover.md`、`03-design.md`、`04-plan.md`、`05-execute.md`、`06-verify.md`、`07-review.md` 和 `08-archive.md`，以及按条件加载的 `ddd.md`。
- **新增三个快捷技能**。`go-debug` 用于系统化诊断缺陷，`go-plan` 用于构建任务 DAG 并划分互不重叠的文件归属，`go-handoff` 用于脱敏后的中途交接。技能总数增至 9 个（`go` 加 8 个快捷技能）。
- **升级 `go-cli.mjs` v2 引擎**。
  - 新增 `--track feature|bugfix|quick`，并在 `state.json`（`schemaVersion: 2`）中追踪 `verifyStatus`（`pending` 或 `passed`）。
  - 新增 `handoff` 命令，将 `nextStep` 和去重后的 `deadEnds` 直接写入 `state.json`。
  - 新增 `debt` 命令，扫描工作区中的 `shortcut:` 延后处理注释。
  - 新增按固定模式识别密钥的检查（`assertSanitized`），防止令牌、私钥、API 密钥和带凭据的连接字符串写入 `MEMORY.md`、`SUMMARY.md` 或 `state.json` 的交接记录。拦截时退出码为 `4`。
  - 归档前新增 `verifyStatus !== "pending"` 要求，同时继续检查 `reviewStatus`、`SUMMARY.md` 结构和脱敏情况，并在 `DECISIONS.md` 元数据中标记 `[Irreversible]` 条目。

### 变更

- 将各阶段参考文档重组为带编号的单一职责指南（`01-probe.md` 至 `08-archive.md`）。
- 将任务 DAG 规划（`04-plan.md`，含并行分组内互不重叠的 `Owned Files` 和可选 Git 工作树说明）与执行（`05-execute.md`）、实现后的边界验证（`06-verify.md`）拆分。
- 重写 `README.md` 以集中介绍 v2 架构，更新 `plugin.json` 和 `.claude-plugin/plugin.json`（`2.0.0-alpha.1`），并扩展 `test/go-cli.test.mjs`。

## [1.1.0] - 2026-12-06

### 新增

- **按需加载的后端 DDD 指南**（`skills/go/references/ddd.md`），仅在处理后端领域层时约束统一语言、`Api -> Application -> Domain` 分层边界以及聚合与接口设计。前端、UI、脚本及配置工作跳过。
- 在 `SKILL.md` 和 `references/execute.md` 中加入任务中途的 **`/go handoff` 入口**，并在 `## Resume Snapshot` 中用 **`Dead Ends`** 记录已排除的路径，后续会话和模型可避免重复尝试。
- 在 `SKILL.md`、`references/execute.md`、`references/archive.md` 和默认 `MEMORY.md` 模板中加入**强制脱敏要求**，禁止在 `.go/` 文件中保存密钥、令牌、凭据或敏感数据。
- 在 `references/brainstorm.md` 和 `references/archive.md` 中用 **`[Irreversible]` 标记决策**，让难以撤销的架构决策保留在 `SUMMARY.md` 和 `DECISIONS.md` 中，无需单独新增 ADR 文件。

### 变更

- **按决策树进行头脑风暴**（`references/brainstorm.md`）。优先处理影响后续的上游分岔，为每个问题给出明确的推荐默认答案，总轮数仍最多为 3。
- **先实现，再做边界测试**（`references/execute.md`、`references/review.md`）。先按 `design.md` 实现，再围绕公开接口补充有针对性的测试。禁止实现前写测试、推测性测试、照抄实现或恒真的测试，以及脆弱的内部模拟。
- **统一记录别名和领域术语**（`skills/go/scripts/go-cli.mjs`、`references/archive.md`）。将 `MEMORY.md` 中的 `## Project Aliases` 扩充为 `## Project Aliases & Terms`，无需新增术语表文件。
- 更新 `README.md` 和 `.claude-plugin/plugin.json`（`1.1.0`），补充新增功能和约束。

## [1.0.2] - 2026-12-05

### 变更

- 为 `https://github.com/balck3py/go-workflow` 配置 `README.md` 中的安装命令和 `plugin.json` 中的插件元数据。

## [1.0.1] - 2026-12-05

### 新增

- 创建 `CHANGELOG.md`，记录仓库的全部版本和改动。

### 变更

- 重写根目录的 `README.md`，作为统一参考，涵盖项目目标、架构原则、`S/M/L` 自适应规模、跨代理安装、完整使用流程、`.go/MEMORY.md` 和 `.go/DECISIONS.md` 各自的用途、约束及 CLI 参考。

## [1.0.0] - 2026-12-05

### 新增

- **核心 `go` 工作流技能**（`skills/go/SKILL.md`），按需加载各阶段的参考指南。
  - `references/brainstorm.md`。探查空目录、单项目或多项目环境，最多澄清 3 轮，对 2–4 个方案排序，按 `S/M/L` 划分规模，提供 `design.md` 模板并要求审批。
  - `references/execute.md`。包含 `Resume Snapshot` 的 `plan.md`、自适应选择主会话批量执行或并行子代理、Ponytail 极简原则、分级使用 CodeGraph 及自动回退、逐子任务保存进度，以及执行后的审查和归档提醒。
  - `references/review.md`。分别审查规格一致性和质量、安全性，只有用户明确要求才可跳过。
  - `references/archive.md`。无需对话上下文的强制归档，必需的 `SUMMARY.md`（`Background`、`Approach`、`Conclusion`、`Supersedes`），按时间倒序记录 `.go/DECISIONS.md` 中的演进沿革，并更新 `.go/MEMORY.md`。
- **零依赖状态引擎**（`skills/go/scripts/go-cli.mjs`），实现 `probe`、`status`、`init`、`update`、`archive` 和 `memory` 命令，在 Windows 和 Unix 上使用 `where` 或 `which` 检测 CodeGraph，避免 Shell 弃用警告。
- **五个轻量快捷技能**。`go-new`、`go-run`、`go-review`、`go-archive` 和 `go-status`。
- **跨宿主插件清单**。Antigravity 的 `plugin.json` 和 Claude Code 的 `.claude-plugin/plugin.json`。
- **自动化单元测试**（`test/go-cli.test.mjs`），覆盖空工作区探查、主题名称格式和最多 10 个单词的校验、归档审查和摘要约束、`A -> A1` 沿革排序、多项目工作区发现及分层查找 `MEMORY.md`。
- MIT `LICENSE` 和 `.gitignore`。
