# examples/preset/ — 论衡分档 preset bundle

> 版本：v19.27.27（本目录是**可安装的 bundle**，不再是可以「复制到 preset 根」的旧式 preset 目录）

本目录把论衡的三档 subagent 工具（`subagent_retrieval` / `subagent_strong` / `subagent_audit`）
收进一个独立的 agent preset。装不装都不影响主包：主包 `cordis.patch.yml` 的三行是 profile 全局的，
本 preset 只是把同样的三行**收窄到 preset 作用域**（nearest scope wins），并可选开 per-call 选模型。

## 安装（当前 DSH 契约）

> ⚠️ 本目录**不直接可装**：随包发布时不能带嵌套 `package.json`（打包门 `pack-smoke` 明令禁止：
> 嵌套 manifest 在 bundle 形态下无意义），故清单以 `package.template.json` 命名。装法是复制到
> 你自己的 bundle 目录并改名——这一步是**创建你自己的 bundle**，不是旧的「复制到 preset 根」。

1. 确认已装主包 `lunheng-article-pipeline`（三档工具与技能都在主包里）。
2. 把本目录复制到任意工作目录，并把 `package.template.json` 改名为 `package.json`：

   ```powershell
   Copy-Item -Recurse <本包>/examples/preset <你的目录>/lunheng-preset-tiered
   Rename-Item <你的目录>/lunheng-preset-tiered/package.template.json package.json
   ```

3. 用插件管理器安装这个目录（`target` 指向**绝对路径**）：

   - 有 `plugin_manager` 工具：`action: install_bundle`，`target: <你的目录>/lunheng-preset-tiered`；
   - 无该工具：按你部署的 bundle 安装流程引入（`package.json` 已声明
     `dsh.bundle.patch → ./agent.cordis.yml`）。

4. 安装后在新会话里选择 `论衡分档` 这个 preset；三档工具此时只在选了它的会话里出现。

> ⚠️ **不要再把本目录复制或软链到 `~/.dsh/.agent-presets/`**：DSH 0.2.2 线起目录式 preset 发现
> 已被移除（官方原文「Nothing reads that directory any more」），照做不会加载且没有诊断。

## 它做了什么

- 三个 `@deepseek-ai/dsh-tool-subagent` 行，`toolName` 分别为检索 / 强推理 / 顶配三档，
  `modelSelection: true`（接受显式模型路由选择；旧键 `modelSelectionSettings` 自 0.2.1-rc.1 起被替代）。
  旧键 `backgroundMode` 已移除（0.2.1-rc.2 起 tool-subagent Config 不再有它），续聊能力由 `spawn`
  provider 的 `continuable` 声明自动提供（0.3.0-rc.2 实测）；模型发现工具 `list_subagent_models`
  由宿主 Web/Desktop 预设提供。
- 行级 `disabled` 与 `agentOptions` 表达式**与主包 `cordis.patch.yml` 逐字同源**：
  未设任何 `LUNHENG_*` 时三行不装载；设任一档 `*_PROVIDER` / `*_MODEL` 自动装载；
  `LUNHENG_TIERING=on` 强制装载；`LUNHENG_TIERING=off` 强制不装载（优先级最高）。
- **不携带技能**：技能始终由主包入口 `ctx.skills.register()` 注册（runtime rank 250），
  收进 preset 会与 `customSkillDirs`（rank 300）产生「低 rank 静默顶替」并可能版本漂移。

## 角色 ↔ 档位（真源）

| 档 | 工具 | 角色 |
|---|---|---|
| 检索 | `subagent_retrieval` | T1 文献 / T2 数据 / T3 案例 |
| 强推理 | `subagent_strong` | T4 分析 / T5 写作 |
| 顶配 | `subagent_audit` | T6 批判 / T7 审计 / T9 审稿 / G14 检测 |

## 边界（如实）

- `!!js` 由宿主在**加载期**求值（早于 agent 沙箱与审批）；这些表达式只读 `process.env` 与
  `Object.assign`，不发网络、不写盘。
- preset **只在会话空白期可切**，长跑中途换不了。
- 本目录随主包发布（`files` 含 `examples`），但主包**不会**自动把它注册为 preset——
  必须显式安装本 bundle。
- 改 env 后需**重载插件行**（`!!js` 是加载期求值，不是每轮读取）。
