---
name: go-run
description: >
  “go”工作流规划与执行阶段的快捷入口，支持跨会话、跨模型和跨代理恢复。
  当用户调用 /go-run、/go:run、“go run”、“go apply” 或 “go resume” 时使用。
license: MIT
---

# `go-run` 规划、执行与恢复快捷入口

1. 找到相邻的 `go` 技能目录，即相对于此 `SKILL.md` 的 `../go/`。
2. 读取 `../go/SKILL.md` 和 `../go/references/execute.md`。
3. 运行 `node "../go/scripts/go-cli.mjs" probe`，找到活跃任务并加载 `.go/MEMORY.md`。
4. 从 `.go/active/<topic>/state.json`、`design.md` 和 `plan.md`（`## Resume Snapshot`）恢复，每完成一个子任务就保存进度，完成后提示调用 `/go-review` 和必需的 `/go-archive`。
