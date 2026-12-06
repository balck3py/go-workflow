# 阶段 3：架构设计与强制审批

在简洁的 `design.md` 中明确范围、排除项、复用的模块和难以撤销的决策，然后**暂停，等待用户明确批准**。

## 1. 初始化主题目录

选用清楚的英文 **kebab-case** 主题名，**1–10 个单词**，最好为 2–5 个，例如 `fix-dicom-cache-eviction` 或 `add-oauth-token-rotation`。

```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" init "<topic>" \
  --track <feature|bugfix|quick> \
  --size <S|M|L> \
  [--project <relpath>] \
  [--supersedes <prev-topic>]
```

## 2. 编写 `.go/active/<topic>/design.md`

`design.md` 应简洁、准确并严格脱敏，禁止写入密钥或令牌。

```markdown
# Design: <标题>

- **Topic**: `<topic>` | **Track**: `<feature|bugfix|quick>` | **Size**: `<S|M|L>`
- **Project**: `<根或子项目路径>` | **Supersedes**: `<prev-topic or none>`

## 问题与目标
用 2–4 行说明出现的问题或需要的能力，以及为什么是现在。
（`bugfix` 路线应包含已确认的根因和复现证据。）

## 选定方案
说明选用的方案，以及它优于其他方案的原因。

## 复用的现有模块
- `<path/symbol>`，说明如何复用或扩展已有代码和模式。

## 范围与行为变化
- 写明受影响的文件或模块及可观察到的行为变化。
- 如涉及后端 DDD，说明领域聚合、不变量以及 `Api -> Application -> Domain` 的边界。

## 明确排除的范围（Ponytail 约束）
- 列出本次明确排除的功能、重构或抽象。

## 关键决策与假设
- 写明探索阶段已经确定的决策。
- 用 [Irreversible] 标记难以撤销的决策（如数据结构、公共契约、鉴权或存储），并用一行说明理由。

## 验证策略
- 列出用来证明正确性的具体边界测试和真实构建或测试命令，待实现后执行。
```

### 精简快速路线（`quick` 路线或 `S` 规模）

`S` 任务直接在 `design.md` 底部加上 `## Resume Snapshot` 和简短的 `## Tasks` 清单，即可跳过阶段 4，省去重复的 `plan.md`。

## 3. 更新状态并暂停等待审批

```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase awaiting_approval
```

**立即暂停。**

- 给出 `.go/active/<topic>/design.md` 的可点击链接。
- 用 3–5 行概括方案、复用的模块和 `[Irreversible]` 决策。
- 请用户批准后再进入阶段 4（`/go-plan`），`S` 任务则进入阶段 5（`/go-run`）。
- **明确批准前禁止编辑项目源代码。**
