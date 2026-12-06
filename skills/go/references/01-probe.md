# 阶段 1：接收任务、探查与选择路线

通过**一次工具调用**收集完整的工作区上下文，为用户选择足以完成任务的最精简路线。

## 1. 运行单次探查

```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" probe
```

一次检查返回的 JSON。

- **`activeTasks`** 为根项目和子项目中尚未归档的工作。
- **`isEmpty`、`isMultiProject`、`projects`** 用于区分从零搭建、单仓库和多项目父目录。
- **`codegraph`** 返回 `{ available, initialized }`，用于决定如何分级搜索。
- **`memory`** 指向父目录、根目录及子目录中已有的 `.go/MEMORY.md`。
- **`decisions`** 提供 `.go/DECISIONS.md` 中最近 5 条归档记录。

## 2. 检查未归档任务

- **用户直接调用 `/go`** 时，根据活跃任务数量处理。
  - 有 1 个任务，展示其当前阶段（`phase`、`tasks`、`nextStep`），并建议从当前阶段立即恢复。
  - 有多个任务，显示 `go-cli.mjs status` 表格，询问要恢复或归档哪个任务，或者是否新开任务。
  - 没有活跃任务，按下文对请求分类。
- **如果 `activeTasks` 非空且要开始新任务**。
  - 首先提示停留在 `pending_review` 或 `pending_archive` 的任务。
  - 提供三个选择，即**先归档已完成的旧任务**、**恢复旧任务**或**同时开启新任务**。

## 3. 批量并行读取长期上下文

在同一轮读取以下内容。

1. 父目录、根目录和目标子项目中所有相关的 `.go/MEMORY.md`。
2. 如果新请求涉及 `decisions.recent` 中的某个主题，读取**最新**匹配的 `.go/archive/YYYY-MM-DD-<topic>/SUMMARY.md`，让本次改动沿 `A1 -> A2` 继续演进。

## 4. 划分路线和规模

| 任务特征 | 路线 | 规模 | 下一阶段 |
| :--- | :--- | :---: | :--- |
| 缺陷、崩溃、错误输出、回归或不稳定的测试 | `bugfix` | `S` 或 `M` | 阶段 2B（[02-discover.md](./02-discover.md)） |
| 范围清楚的小型局部改动（1–2 个文件，无架构决策） | `quick` | `S` | 阶段 3（[03-design.md](./03-design.md)） |
| 新功能、跨模块重构、架构变更或空仓库 | `feature` | `M` 或 `L` | 阶段 2A（[02-discover.md](./02-discover.md)） |

如果是多项目父目录（`isMultiProject: true`），先利用 `.go/MEMORY.md` 中的别名确认目标子项目。只有存在歧义时才询问一次。
