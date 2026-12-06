---
name: go-archive
description: >
  “go”工作流强制归档阶段的快捷入口，支持无上下文归档、
  在 DECISIONS.md 中记录演进沿革，以及更新工作区 MEMORY.md。
  当用户调用 /go-archive、/go:archive 或 “go archive” 时使用。
license: MIT
---

# `go-archive` 强制归档快捷入口

1. 找到相邻的 `go` 技能目录，即相对于此 `SKILL.md` 的 `../go/`。
2. 读取 `../go/SKILL.md` 和 `../go/references/archive.md`。
3. 运行 `node "../go/scripts/go-cli.mjs" probe`，找到需要归档的活跃任务。
4. 如有需要，从磁盘（`state.json`、`design.md`、`plan.md`、`git diff`）还原进展，写入 `SUMMARY.md`（`Background`、`Approach`、`Conclusion` 和 `Supersedes` 沿革），运行 `go-cli.mjs archive`。如果发现适合长期保留的信息，建议补入 `.go/MEMORY.md`。
