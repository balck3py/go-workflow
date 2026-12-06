---
name: go-review
description: >
  “go” v2 第 7 阶段（双重代码审查与修复）的快捷入口。检查设计一致性、
  按需检查后端 DDD 边界，并检查 Ponytail 极简原则、安全性和测试可靠性，
  拒绝照抄实现或推测性测试。用户调用 /go-review、/go:review 或 “go review” 时使用。
license: MIT
---

# `go-review` 双重代码审查与修复

1. 找到相邻的 `go` 技能目录（`../go/`）。
2. 读取 `../go/SKILL.md` 和 `../go/references/07-review.md`。
3. 运行 `node "../go/scripts/go-cli.mjs" probe`，找到待审查任务。
4. 先审查规格和架构，再审查质量、安全性和测试可靠性。如有需要，最多修复 2 轮。更新 `state.json`，提醒用户执行必需的 `/go-archive`。
