---
name: go-debug
description: >
  “go” v2 缺陷修复路线（阶段 1–3）的快捷入口。探查工作区，依据真实证据
  和 CodeGraph 调用方开展系统化根因诊断，记录已排除的路径，并编写最小修复设计
  等待审批。用户调用 /go-debug、/go:debug、“go debug” 或 “go fix” 时使用。
license: MIT
---

# `go-debug` 系统化诊断与最小修复审批

1. 找到相邻的 `go` 技能目录（`../go/`）。
2. 读取 `../go/SKILL.md`、`../go/references/01-probe.md`、`../go/references/02-discover.md`（路线 B）和 `../go/references/03-design.md`。
3. 先运行 `node "../go/scripts/go-cli.mjs" probe`，然后复现问题并定位根因，再设计最小修复（`--track bugfix`）。
4. 写完 `.go/active/<topic>/design.md` 后暂停，等待明确批准。
