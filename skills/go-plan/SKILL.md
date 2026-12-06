---
name: go-plan
description: >
  “go” v2 第 4 阶段的快捷入口。将获批的 design.md 转为明确的任务 DAG，
  划分互不重叠的文件归属，设置并行分组、可选工作树隔离和 Resume Snapshot。
  用户调用 /go-plan、/go:plan 或 “go plan” 时使用。
license: MIT
---

# `go-plan` 任务 DAG 与文件归属规划

1. 找到相邻的 `go` 技能目录（`../go/`）。
2. 读取 `../go/SKILL.md` 和 `../go/references/04-plan.md`。
3. 运行 `node "../go/scripts/go-cli.mjs" probe`，找到已获批的任务。
4. 编写 `.go/active/<topic>/plan.md`，为同一并行组分配互不重叠的 `Owned Files`，加入 `## Resume Snapshot`，然后更新 `state.json`。
