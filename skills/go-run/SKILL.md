---
name: go-run
description: >
  “go” v2 阶段 5–6（执行、恢复与边界验证）的快捷入口。支持跨会话、模型和代理恢复，
  可在主会话中执行或使用并行子代理，在实现后添加边界测试并保存真实的验证证据。
  用户调用 /go-run、/go:run、“go run”、“go apply” 或 “go resume” 时使用。
license: MIT
---

# `go-run` 执行、恢复与验证

1. 找到相邻的 `go` 技能目录（`../go/`）。
2. 读取 `../go/SKILL.md`、`../go/references/05-execute.md` 和 `../go/references/06-verify.md`。
3. 运行 `node "../go/scripts/go-cli.mjs" probe`，找到活跃任务并加载 `.go/MEMORY.md`。
4. 先按 `design.md` 实现，禁止测试先行和推测性测试。逐子任务保存进度，进行阶段 6 的边界验证并保存真实命令输出，再提示用户运行 `/go-review` 和必需的 `/go-archive`。
