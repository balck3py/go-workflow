---
name: go-status
description: >
  以较少的令牌即时显示当前工作区及子项目中所有活跃或未归档的 “go” 工作流任务。
  当用户调用 /go-status、/go:status、“go status” 或 “go ls” 时使用。
license: MIT
---

# `go-status` 即时状态快捷入口

1. 找到相邻的 `go` 技能目录，即相对于此 `SKILL.md` 的 `../go/`。
2. 运行以下命令。

   ```bash
   node "../go/scripts/go-cli.mjs" status
   ```

3. 简要展示返回的表格，突出等待审批、代码审查或强制归档的任务。
