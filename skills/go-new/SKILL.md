---
name: go-new
description: >
  “go”工作流头脑风暴与设计阶段的快捷入口。用户调用 /go-new、/go:new、
  “go new” 或 “go propose” 时使用，用于探查工作区、检查未归档任务、
  讨论并排序 2–4 个方案，以及生成 design.md。
license: MIT
---

# `go-new` 头脑风暴与设计快捷入口

1. 找到相邻的 `go` 技能目录，即相对于此 `SKILL.md` 的 `../go/`。
2. 读取 `../go/SKILL.md` 和 `../go/references/brainstorm.md`。
3. 先运行 `node "../go/scripts/go-cli.mjs" probe`，检查未归档任务、工作区模式（空目录、单项目或多项目）、CodeGraph 可用性、`.go/MEMORY.md` 和 `.go/DECISIONS.md`。
4. 严格遵循 `brainstorm.md`。用户批准 `.go/active/<topic>/design.md` 后方可修改项目源代码。
