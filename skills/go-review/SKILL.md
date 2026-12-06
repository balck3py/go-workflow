---
name: go-review
description: >
  “go”工作流代码审查阶段的快捷入口，涵盖规格与设计一致性和 Ponytail
  质量与安全审查。当用户调用 /go-review、/go:review 或 “go review” 时使用。
license: MIT
---

# `go-review` 代码审查快捷入口

1. 找到相邻的 `go` 技能目录，即相对于此 `SKILL.md` 的 `../go/`。
2. 读取 `../go/SKILL.md` 和 `../go/references/review.md`。
3. 运行 `node "../go/scripts/go-cli.mjs" probe`，找到待审查的活跃任务。
4. 分别检查设计一致性和 Ponytail 质量、安全性，更新 `state.json`。审查通过或明确跳过后，提醒用户运行必需的 `/go-archive`。
