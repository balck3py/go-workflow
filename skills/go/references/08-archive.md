# 阶段 8：交付摘要、强制归档与提炼工作区记忆

**归档是必需步骤**，快速修复和明确跳过审查的任务也适用。归档将活跃任务状态整理为清楚的演进沿革，让以后可从 `A1` 继续迭代。

## 1. 无上下文还原（支持任意会话、模型和代理）

即使没有先前对话记录，也可按以下步骤执行。

1. 读取 `.go/active/<topic>/state.json`、`design.md` 和 `plan.md`（如果存在）。
2. 如果在 Git 仓库中，运行 `git status --short` 和 `git diff --stat`。如果已经提交，也运行 `git log -n 5 --oneline`，核实实际落地的改动。
3. 如果改动可能引入了 `shortcut:` 注释，运行 `node "<SKILL_DIR>/scripts/go-cli.mjs" debt`。
4. 检查 `state.json` 的条件。
   - 如果 `verifyStatus === "pending"`，暂停并询问是否先运行阶段 6 验证。
   - 如果 `reviewStatus === "pending"`，暂停，提醒用户运行 `/go-review` 或明确确认 `--review skipped_by_user`。
   - 如果仍有 `- [ ]` 未完成任务，列出它们，请用户确认是继续完成，还是带着明确说明归档。

## 2. 可选的 Git 交付协助（由用户发起）

用户要求协助交付分支时，可以在归档前执行以下步骤。提交、合并或推送均须用户授权。

- 建议清晰的 Conventional Commits 提交主题（`<type>: <message>`、祈使语气、小写、不加 scope 或 AI 尾注），或提供 PR 摘要。
- 如果阶段 4 创建了专用 Git 工作树，提醒用户确认满意后合并改动并清理工作树。

## 3. 编写 `.go/active/<topic>/SUMMARY.md`（必需，须脱敏）

`SUMMARY.md` 要简洁、准确并严格脱敏，通常 15–35 行，禁止写入密钥和令牌。

```markdown
# Archive Summary: <标题>

- **Topic**: `<topic>` | **Track**: `<feature|bugfix|quick>` | **Date**: `<YYYY-MM-DD>`
- **Verify**: `<passed>` | **Review**: `<passed|skipped_by_user>`
- **Supersedes / Builds On**: `<prev-topic or none>`

## Background
说明为什么开展此项工作，以及系统此前的状态。如果是 A -> A1 的演进，补上上一轮背景。

## Approach
写明选定的设计、复用的模块以及关键取舍，保留 [Irreversible] 标记和理由。

## Conclusion
写明实际落地的代码或配置改动、验证命令及结果、关键修改文件，以及 shortcut: 标记的技术债或后续注意事项。
```

## 4. 通过 CLI 执行归档

```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" archive "<topic>" [--supersedes <prev-topic>]
```

CLI 会按固定规则执行以下操作。

1. 验证 `verifyStatus !== "pending"`、`reviewStatus !== "pending"`、`SUMMARY.md` 必需章节和密钥模式脱敏要求。
2. 将 `state.json` 的 `phase` 设为 `"archived"`，记录时间戳和归档路径。
3. 将 `.go/active/<topic>/` 移到 `.go/archive/YYYY-MM-DD-<topic>/`。
4. 在 `.go/DECISIONS.md` 顶部添加沿革条目，按时间倒序排列，并保留 `[Irreversible]` 和 `Supersedes` 标记。

## 5. 提炼长期工作区记忆（`.go/MEMORY.md`）

检查此次任务是否发现了值得持久写入 `.go/MEMORY.md` 的**长期目录级信息**。`DECISIONS.md` 用于记录任务沿革，所有写入内容都应严格脱敏。

- 多项目父目录中的项目别名或约定的领域术语（`## Project Aliases & Terms`）
- 构建、测试或部署约定（`## Workspace Rules`）
- 环境问题或反复出现的注意事项（`## Environment & Gotchas`）

如有，建议 1–3 条简洁条目。用户确认或已提出要求时，用以下命令保存。

```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" memory add \
  --section "<Project Aliases & Terms|Workspace Rules|Environment & Gotchas>" \
  --text "<concise rule>"
```

最后确认可点击的归档路径，并给出已更新的 `.go/DECISIONS.md` 链接。
