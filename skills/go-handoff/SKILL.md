---
name: go-handoff
description: >
  “go” v2 中途交接的快捷入口。将当前状态、已验证事实、Dead Ends 和确切的下一步
  压缩写入脱敏的 Resume Snapshot 和 state.json，供其他会话、模型或代理接续。
  用户调用 /go-handoff、/go:handoff 或 “go handoff” 时使用。
license: MIT
---

# `go-handoff` 脱敏的中途交接

1. 找到相邻的 `go` 技能目录（`../go/`）。
2. 读取 `../go/SKILL.md` 和 `../go/references/05-execute.md` 第 5 节。
3. 将当前进度、修改的文件、`Dead Ends` 和确切的下一步写入 `## Resume Snapshot`。严格脱敏，禁止写入任何密钥或令牌。
4. 运行 `node "../go/scripts/go-cli.mjs" handoff "<topic>" --next "<next step>" [--dead-end "<path>"]`，输出 3 行交接摘要，并附上可点击的文件链接。
