---
name: go-archive
description: >
  “go” v2 第 8 阶段（交付摘要、强制归档和提炼工作区记忆）的快捷入口。
  支持无上下文归档，在 SUMMARY.md 中保留沿革，在 DECISIONS.md 顶部添加记录，
  并更新长期有效的 MEMORY.md。用户调用 /go-archive、/go:archive 或 “go archive” 时使用。
license: MIT
---

# `go-archive` 强制归档与提炼工作区记忆

1. 找到相邻的 `go` 技能目录（`../go/`）。
2. 读取 `../go/SKILL.md` 和 `../go/references/08-archive.md`。
3. 运行 `node "../go/scripts/go-cli.mjs" probe`，找到需要归档的活跃任务。
4. 如有需要，从磁盘（`state.json`、`design.md`、`plan.md`、`git diff`）还原进展，写入已脱敏的 `SUMMARY.md`，运行 `go-cli.mjs archive`。如果发现适合长期保留的信息，建议更新 `.go/MEMORY.md`。
