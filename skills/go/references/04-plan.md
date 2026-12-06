# 阶段 4：任务 DAG、文件归属与隔离计划

将 `M` 或 `L` 任务已获批的 `design.md` 拆成无歧义、无冲突的执行图，支持并行子代理和跨代理恢复。

*`S` 任务的清单已写入 `design.md` 时，跳过此阶段。*

## 1. 预检

1. 确认 `state.json` 显示已批准，或用户已明确批准 `design.md`。
2. 从磁盘重新读取 `.go/active/<topic>/design.md`，因为用户可能已经编辑。
3. 更新阶段。

   ```bash
   node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase planning
   ```

## 2. 检查是否需要 Git 工作树隔离

- 对于规模为 `L` 的大型、高风险重构，或在活跃分支上的并行工作，建议在执行前通过独立 Git 分支或 `git worktree` 隔离。告知用户后再采用此选项。
- 对于工作区干净的功能分支上的常规 `M` 任务，可直接在当前工作区执行。

## 3. 编写 `.go/active/<topic>/plan.md`

在任务图中为同一 `parallel-group` 的任务划分**严格互不重叠的文件归属**，避免并行派发时出现合并冲突。

```markdown
# Plan: <标题>

## Resume Snapshot
- **Current Phase**: planning
- **Next Task**: T1
- **Files Modified**: 暂无
- **Dead Ends**: 暂无
- **Rulings & Notes**: 暂无
- **Verification Evidence**: pending

## Task DAG
- [ ] **T1** (`parallel-group: A` | `depends: none`): <简短的任务标题>
  - **Owned Files**: `<path1>`, `<path2>`
  - **Scope**: <用 1–2 行明确要实现的行为>
  - **Check**: `<有针对性的构建、代码检查或冒烟测试>`
- [ ] **T2** (`parallel-group: A` | `depends: none`): <简短的任务标题>
  - **Owned Files**: `<path3>`（与 T1 的归属不得重叠）
  - **Scope**: …
  - **Check**: …
- [ ] **T3** (`parallel-group: B` | `depends: T1, T2`): 模块集成与连接
  - **Owned Files**: `<path4>`
  - **Scope**: …
  - **Check**: …
- [ ] **T4** (`stage: verify` | `depends: T3`): 实现后的边界测试和完整验证
  - **Owned Files**: `<test-path>`
  - **Scope**: 针对已实现行为添加公开接口的边界测试，禁止推测性或照抄实现式测试，并运行完整验证套件。
  - **Check**: `<确切的测试或构建命令>`
```

## 4. 保存任务数量并继续

```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase executing --done 0 --total <N>
```

- 用户明确调用 `/go-plan` 时，给出 `plan.md` 的可点击链接及任务摘要，等待 `/go-run`。
- 用户批准 `design.md` 后调用 `/go-run` 时，直接进入 [05-execute.md](./05-execute.md)。
