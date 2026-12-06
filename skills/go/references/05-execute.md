# 阶段 5：自适应执行、进度保存与中途交接

以最小且完整的可用改动执行获批的设计和计划，减少无用往返，并确保意外中断或更换代理后可恢复。

## 1. 冷启动与跨代理恢复流程

在当前会话继续或从其他模型、代理接手时，均执行以下步骤。

1. 在一轮内批量并行读取 `.go/active/<topic>/state.json`、`design.md`、`.go/MEMORY.md` 和已有的 `plan.md`，尤其是 `## Resume Snapshot`。
2. 如果 `phase === "awaiting_approval"` 且用户尚未批准 `design.md`，暂停并先请求批准。
3. 如果 `size !== "S"` 且 `plan.md` 尚不存在，先按 [04-plan.md](./04-plan.md) 规划。
4. 以磁盘上的状态为准，立即查看 `Dead Ends`，避免重复已排除的路径。

## 2. 选择执行模式

- **主会话批量执行**，适用于 `quick` 或 `S` 任务、1–2 个紧密耦合的任务，或宿主没有子代理工具时。
  - 在主会话中直接执行，批量并行进行独立的读取和编辑（`agy-fast` 原则）。
- **并行子代理执行**，适用于 `M` 或 `L` 任务有至少 3 个独立子任务、文件归属互不重叠且宿主提供子代理工具时。
  - 为每个任务派一个隔离的实现子代理，或按 `parallel-group` 分批并行派发。
  - 严格限制上下文，只提供 `plan.md` 中的任务块、`design.md` 相关章节、`.go/MEMORY.md` 中的工作区规则、`Dead Ends` 和 Ponytail 规则。后端领域工作还需提供 `ddd.md`。避免传入完整会话历史。
  - 主代理逐一核对各子代理的差异是否超出其 `Owned Files`，并保存进度。

## 3. 实现约束

- **Ponytail 极简原则**。交付最小且完整的可用差异，优先复用现成的帮助函数和模式，更新每个受影响的调用方、夹具和配置，保留信任边界校验、安全检查和防止数据丢失的错误处理。
- **先实现，禁止测试先行和推测性测试**。先按照 `design.md` 实现生产代码的行为，到阶段 6（[06-verify.md](./06-verify.md)）再编写专门的边界测试。
- **分级使用 CodeGraph**。如果 `codegraph.available` 为真，修改共享符号或修复共享代码根因前，检查 `codegraph callers` 或 `impact`，避免遗漏调用方。只有代码实际改动时才运行 `codegraph sync`。
- **按需应用后端 DDD**。修改后端领域层、应用层或 API 层代码时遵循 [ddd.md](./ddd.md)。前端、UI 和脚本跳过。
- **标记延后处理的技术债**。任何有意保留的已知限制用 `// shortcut: <limit>, <when to upgrade>` 标记，可通过 `go-cli.mjs debt` 查找。
- **就地决定次要事项**。以 `design.md` 为依据处理小歧义，在 `## Resume Snapshot` 中用 `Ruling: <事项> — <原因>` 记录。只有遇到破坏性或不可逆操作、安全敏感决策、有外部影响的操作（推送、发布或部署），或规格确有问题时，才停下来询问用户。

## 4. 每个实现子任务结束后必须保存进度

1. 在 `plan.md` 中标为 `- [x]`。`S` 任务则在 `design.md` 中标记。
2. 更新 `## Resume Snapshot` 中的 `Next Task`、`Files Modified`、`Dead Ends` 和 `Rulings & Notes`，并严格脱敏。
3. 同步 `state.json`。

   ```bash
   node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase executing --done <D> --total <N>
   ```

所有实现子任务结束后，切换到阶段 6。

```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase verifying --done <D> --total <N>
```

随后立即读取并执行 [06-verify.md](./06-verify.md)。

## 5. 中途交接（`/go-handoff` 或 `/go handoff`）

用户希望暂停、压缩上下文或中途切换模型、代理时，执行以下步骤。

1. 将确切的当前进度、已验证事实、修改的文件、**`Dead Ends`** 和下一条确切命令写入 `plan.md` 的 `## Resume Snapshot`。没有 `plan.md` 时写入 `design.md`。
2. 严格脱敏，移除所有密钥、令牌和凭据。
3. 将交接元数据存入 `state.json`。CLI 也会根据固定模式检测密钥。

   ```bash
   node "<SKILL_DIR>/scripts/go-cli.mjs" handoff "<topic>" \
     --next "<exact next step>" \
     [--dead-end "<ruled-out path>"]
   ```

4. 回复 3 行交接摘要，附上 `state.json` 和 `plan.md` 或 `design.md` 的可点击链接。
