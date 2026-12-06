# 阶段 6：强制归档、演进沿革与工作区记忆

**归档是必需步骤**，快速修复和跳过审查的任务也适用。将临时任务目录整理成可检索的项目记忆，让后续改动能沿用 `A1`。

## 1. 无上下文归档

即使对话已重置、模型已切换或由另一个代理处理，也必须能够完成此阶段。按以下步骤从磁盘还原信息。

1. 读取 `.go/active/<topic>/state.json`、`design.md` 和 `plan.md`（如果存在）。
2. 如果在 Git 仓库中，运行 `git status --short` 和 `git diff --stat`，或查看 `git log -n 5 --oneline`，核实实际改动。
3. 检查 `state.json`。
   - 如果 `reviewStatus === "pending"`，**暂停并提醒用户**，由用户决定先运行 `/go-review`，还是明确确认跳过审查（`--review skipped_by_user`）。
   - 如果 `plan.md` 仍有未完成任务 `- [ ]`，列出它们，请用户选择完成后再归档，或直接归档并注明现状。

## 2. 编写 `SUMMARY.md`（记录后续沿革所必需）

创建 `.go/active/<topic>/SUMMARY.md`。使用下面的固定章节，简明记录事实，通常为 15–30 行。

```markdown
# Archive Summary: <标题>

- **Topic**: `<topic>` | **Date**: `<YYYY-MM-DD>` | **Review**: `<passed|skipped_by_user>`
- **Supersedes / Builds On**: `<prev-topic or none>`

## Background
说明改动的原因和系统此前的状态。如果是 A → A1 的演进，补上上一轮背景。

## Approach
写明选定的设计、关键取舍与决策，以及复用的模块。保留所有 [Irreversible] 标记和理由。

## Conclusion
列明代码或配置的实际改动、已验证的结果、关键变更文件、shortcut: 延后处理的限制，以及后续注意事项。
```

## 3. 通过 CLI 执行归档

运行以下命令。

```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" archive "<topic>" [--supersedes <prev-topic>]
```

CLI 会自动完成以下操作。

1. 要求 `reviewStatus !== "pending"`，并验证 `SUMMARY.md` 包含 `Background`、`Approach` 和 `Conclusion`。
2. 将 `state.json` 的 `phase` 设为 `"archived"`，记录时间戳和归档路径。
3. 将 `.go/active/<topic>/` 移到 `.go/archive/YYYY-MM-DD-<topic>/`。
4. 在 `.go/DECISIONS.md` **顶部**添加简短的沿革记录，最新项在前，保留 `A → A1 → A2` 的演进顺序。

## 4. 检查工作区记忆（`.go/MEMORY.md`）

除了在 `DECISIONS.md` 中记录任务变更，也要检查此次任务是否发现了值得写进 `.go/MEMORY.md` 的**长期目录级信息**。严格脱敏，禁止保存密钥、令牌或凭据。

- 新项目别名或约定的领域术语，尤其是多项目父目录和采用后端 DDD 的代码库。
- 新的构建、测试、部署规则或环境注意事项。
- 实现或审查过程中发现的团队或用户约定。

如有，建议 1–3 条简洁条目。用户确认或已经要求记住时，用以下命令保存。

```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" memory add --section "<Project Aliases & Terms|Workspace Rules|Environment & Gotchas>" --text "<concise rule>"
```

最后确认归档路径，并给出已更新的 `.go/DECISIONS.md` 链接。
