# 阶段 3–4：规划、执行与任务接续

将获批的 `design.md` 落实为经过验证的最小改动，持续保存进度，方便任意会话、模型或代理接手。

## 1. 冷启动与跨代理恢复流程

无论首次进入还是从其他会话、模型或代理恢复，均执行以下步骤。

1. 读取 `.go/active/<topic>/state.json`。
2. 如果 `phase === "awaiting_approval"` 且用户尚未批准 `design.md`，给出可点击的 `design.md` 路径并先请求批准。
3. 读取 `.go/active/<topic>/design.md`、`.go/MEMORY.md` 和已有的 `.go/active/<topic>/plan.md`，特别是 `## Resume Snapshot`。
4. 以磁盘文件为唯一事实来源，避免依据过时的对话记忆。

## 2. 创建 `plan.md`（已经在 `design.md` 规划的 `S` 任务可跳过）

如果 `M` 或 `L` 任务还没有 `plan.md`，编写 `.go/active/<topic>/plan.md`。

```markdown
# Plan: <标题>

## Resume Snapshot
- **Current Phase**: planned
- **Next Task**: T1
- **Files Modified**: 暂无
- **Dead Ends**: 暂无（记录已放弃的方案和易踩的坑，供后续模型或会话避开）
- **Rulings & Notes**: 暂无

## Tasks
- [ ] **T1** (`parallel-group: A`): <简要的任务标题>
  - **Files**: `<path1>`, `<path2>`
  - **Scope**: <用 1–2 行写清具体行为>
  - **Verify**: `<验证命令或自检>`
- [ ] **T2** (`parallel-group: A`): …
- [ ] **T3** (`depends: T1, T2`): …
```

更新状态。

```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase executing --done 0 --total <N>
```

## 3. 自适应执行模式

在保障质量的前提下，采用开销最低的方式。

- **主会话批量执行**，适用于 `S` 任务、1–2 个紧密耦合的任务或缺少子代理工具的宿主。
  - 在主会话中直接执行，批量并行进行独立的读写操作（`agy-fast` 原则）。
- **子代理执行**，适用于包含至少 3 个基本独立子任务的 `M` 或 `L` 任务，且宿主提供子代理工具。
  - 为独立任务分派隔离的实现子代理。同一 `parallel-group` 下的任务可以批量并行。
  - **只传入**子代理所需的内容，即 `plan.md` 中对应的任务块、`design.md` 中相关的章节、`MEMORY.md` 中的工作区规则和 Ponytail 极简要求。避免传入完整对话历史。
  - 主代理负责协调、验证结果并保存进度。

## 4. 执行中的编码约束

- **Ponytail 与先实现后测试**。
  - 实现最小且完整的可用改动，先复用现有帮助函数和模式。
  - 覆盖每个受影响的调用方、测试、夹具和配置。
  - 保留边界校验、防止数据丢失的错误处理、安全检查和用户要求的行为。
  - **先实现，再测试**。禁止在实现之前写测试，禁止推测性或假设性测试。先按批准的 `design.md` 实现，再为非平凡逻辑补充有针对性的测试。
  - **围绕公开接口与行为契约测试**。用具体输入输出或不变量验证可观察的契约。避免照抄实现公式计算期望值，避免模拟私有内部细节。
  - **按需应用后端 DDD**。实现后端领域层或应用层时，遵循 [ddd.md](./ddd.md)，将不变量留在领域层，并保持 `Api -> Application -> Domain` 边界。前端、UI 和脚本跳过。
  - 用 `shortcut: <limit>, <when to upgrade>` 标记有意延后的限制。
- **使用 CodeGraph**。
  - 在支持 CodeGraph 的现有仓库中修复缺陷或修改共享符号时，先运行 `codegraph callers` 或 `impact` 再修改共享接口。如果需要，在编辑完成后运行一次 `codegraph sync`。
- **减少决策停顿**。
  - 只有遇到破坏性或不可逆操作、安全敏感决策、产生外部影响的操作（推送、发布或部署），或规格有问题时，才停下来询问用户。
  - 在 `## Resume Snapshot` 中记录次要实现决定（`Ruling: <事项> — <原因>`）。

## 5. 必须在每个子任务后保存进度

每个子任务完成并通过相应验证后，立即执行以下步骤。

1. 在 `plan.md`（`S` 任务则在 `design.md`）中标为 `- [x]`。
2. 更新 `## Resume Snapshot`，记录下一任务、修改文件列表、`Dead Ends`、决定和注意事项，并**脱敏移除密钥、令牌和凭据**。
3. 更新 `state.json`。

   ```bash
   node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase executing --done <D> --total <N>
   ```

## 6. 中途交接（`/go handoff`）

用户调用 `/go handoff`，或希望暂停、在任务中途切换会话、模型或代理时，执行以下步骤。

1. 将当前状态压缩写入 `plan.md` 的 `## Resume Snapshot`。仍在头脑风暴阶段或为 `S` 任务时写入 `design.md`。记录当前子任务和进度、已验证事实、**`Dead Ends`**（已排除的路径）、修改的文件和确切的下一条命令或动作。
2. **严格脱敏**，检查写入内容中没有密钥、令牌、密码或连接字符串。
3. 使用 `go-cli.mjs update` 同步 `state.json`，保持当前 `phase` 和任务计数，并输出 3 行交接确认，附上可点击的文件路径。

## 7. 执行完成后的交接

所有任务均为 `[x]` 且通过最终验证后，执行以下步骤。

1. 更新状态为 `pending_review`。

   ```bash
   node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase pending_review --done <N> --total <N>
   ```

2. 更新 `## Resume Snapshot` 中的 `Current Phase: pending_review` 和验证证据。
3. 简要说明修改和验证结果，**明确提示**下一步运行 `/go-review`（推荐），如需跳过则请用户明确说明，随后运行必需的 `/go-archive`。
