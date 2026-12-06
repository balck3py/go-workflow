---
name: go-status
description: >
  以较少的令牌即时显示当前工作区和子项目的任务状态（路线、阶段、验证及审查状态、
  任务进度，以及可选的 shortcut: 技术债清单）。
  用户调用 /go-status、/go:status、“go status” 或 “go ls” 时使用。
license: MIT
---

# `go-status` 即时查看状态和技术债

1. 找到相邻的 `go` 技能目录（`../go/`）。
2. 运行以下命令。

   ```bash
   node "../go/scripts/go-cli.mjs" status
   ```

   如果用户也询问延后处理的技术债或简化处理，运行 `node "../go/scripts/go-cli.mjs" debt`。
3. 简要展示返回的表格，突出等待设计审批、验证、审查或强制归档的任务。
