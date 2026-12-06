---
name: go-new
description: >
  “go” v2 新功能或从零搭建路线（阶段 1–3）的快捷入口。探查工作区，
  检查未归档任务，按决策树进行头脑风暴（对 2–4 个方案排序），生成 design.md，
  然后等待审批。用户调用 /go-new、/go:new、“go new” 或 “go propose” 时使用。
license: MIT
---

# `go-new` 功能探索与设计审批

1. 找到相邻的 `go` 技能目录（`../go/`）。
2. 读取 `../go/SKILL.md`、`../go/references/01-probe.md`、`../go/references/02-discover.md`（路线 F）和 `../go/references/03-design.md`。
3. 先运行 `node "../go/scripts/go-cli.mjs" probe`。
4. 只在后端领域或服务架构工作时加载 `../go/references/ddd.md`。写完 `.go/active/<topic>/design.md` 后暂停，等待明确批准。
