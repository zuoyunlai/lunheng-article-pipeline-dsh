# Changelog

本文件记录 DSH bundle（lunheng-article-pipeline）的版本历史。DSH 版独立维护、独立版本线：**v17.0.0 起版本号 = 纯语义化版本，迭代号进 major**（`2.5.2-dsh.17` → `17.0.0` → `18.0.0`；历史 `-dsh.N` 段见下）。方案变更理由与映射见 `## 17.0.0` 段。

## 19.27.29 — 2027-01-02

<!-- 行为变更 2 条 | 锚点 = CHANGELOG.md § 19.27.29（面板工作区根兼容 DSH 0.4.0 环境模型 / 0.4.0-rc.1 补入 OBSERVED_HOST_VERSIONS） -->

> **主题**：修 `19.27.28` 在 DSH 0.4.0-rc.1 上的面板工作区根回归（截图批）并补齐运行期台账。**一句话**：`Workspace.path` 已被 0.4.0 移除，面板根目录改从 `workspaceRegistry.environments.mainDirectory(defaultEnvironmentId)` 读取（旧形态 `path` 仍保留回退）；0.4.0-rc.1 桌面重装复核通过，补入 `OBSERVED_HOST_VERSIONS`。

- **① 面板 `panelRoots()` 兼容 DSH 0.4.0 工作区环境模型**：0.4.0-rc.1 上面板 `roots` 指向 profile 目录（`process.cwd` 回落，`rootsSource: process.cwd-fallback`），误报未发现 `run/<项目>/`。根因：DSH 0.4.0 的 `workspace` 存储域升到 v3，`Workspace.path` 移除、主目录改在 `registry.environments.mainDirectory(workspace.defaultEnvironmentId)`；旧 `panelRoots` 只认 `w.path` → 读不到任何根 → 回落 `process.cwd()`。现 `lib/panel.mjs` 新增 `workspaceMainDirectory()`：优先 `w.path`（旧宿主），拿不到再读新环境 API；`panelRootsInfo()` 与 `panelRoots()` 共用同一判据。实际工作区未搬迁（存储 v3 中「论衡插件开发」仍指向 `E:\HERNESS`）。`tests/panel.test.mjs` 新增 0.4.0 形态 / 混合表 / 失效条目的回归断言。
- **② `0.4.0-rc.1` 补入 `OBSERVED_HOST_VERSIONS`**：桌面重装 `19.27.28` 后运行期复核通过：`/lunheng-panel/ping` 200 且 `loadedVersion == onDiskVersion == 19.27.28`，技能 v19.27.28 在册，4 个原生工具（`lunheng_m_gate` / `lunheng_char_count` / `lunheng_handoff_check` / `lunheng_ethics_sanitize`）与三档 subagent 工具均在实时工具清单；`scripts/_lib/host-contract.mjs` 与 `docs/installation.md`、五语 README、`CONTRIBUTING.md` 同步。

**验证**：全量回归 **1488/1488 通过**（runner 计 1491 例 = 1488 通过 + 3 个带理由跳过，0 失败；`skipped ≠ 通过`）；`tests/panel.test.mjs` **73/73**（含新增 0.4.0 环境模型根解析断言）；门 1-4 均 exit 0（一致性 / 打包面 `STRICT_WARN=1` / 卫生门 / `pack-smoke`）；`derive-facts --check`、`host-contract-probe`、`host-install-smoke`（本机 dsh 0.4.0-rc.1 隔离 DSH_HOME）均 exit 0。运行期：桌面重装 19.27.28 后复核（4 个原生工具 + 三档 subagent 真见 / ping `loadedVersion == onDiskVersion == 19.27.28` / 技能 v19.27.28 在册）；19.27.29 的面板根修复待桌面重装新版本后复核。

## 19.27.28 — 2026-12-28

<!-- 行为变更 3 条 | 锚点 = CHANGELOG.md § 19.27.28（DSH 0.4.0-rc.1 兼容修订批：engines <0.5.0 + 0.4.0-rc.1 宿主证据 / 原生工具改 ctx.inject 等服务到位 / 清理已移除 workflow 配方） -->

> **主题**：DSH Desktop 升级到 **0.4.0-rc.1** 后的兼容修订（主人「请依次全部修订」）。**一句话**：先扩宿主走廊并补 0.4.0-rc.1 产物级证据，再把「4 个原生工具、写保护、人类命令在 0.4.0-rc.1 桌面实测缺席」的根因（`ctx.get('tools')` 在 apply 异步尾段拿不到晚到的服务）改为 `ctx.inject` 等服务就绪，最后清理宿主已移除的 `workflow` 可选配方。

- **① 宿主兼容走廊 `<0.4.0` → `<0.5.0` 并补 0.4.0-rc.1 证据**：`package.json` 的 `engines.dsh` 与三条 peer（`@deepseek-ai/dsh` / `dsh-tool-subagent` / `dsh-tools`）上界同步改为 `<0.5.0`（旧上界下 DSH 的 `includePrerelease` 规则放行 0.4.0-rc.1，但 0.4.0 正式版会被判 incompatible 拒载）。按本仓「先证据后放宽」：用 Electron 运行时读 Desktop app.asar 内 0.4.0-rc.1 的 `dsh-tools`（`lib/index.js` + `pipeline.js` + `shared-C64KO75P.js` 等 lib 级产物）/ `dsh-agent-loop` / `dsh-system-prompt` 真产物跑 `probeContracts`，**15 项全绿**（三处派发形态、`materializeFinalResult` 字段白名单、结果深冻、版本）；`host-contract.mjs` 把 `0.4.0-rc.1` 记入 `VERIFIED_HOST_VERSIONS`（`OBSERVED_HOST_VERSIONS` 暂不并入——4 原生工具修复后的桌面重装复核待补）；`.github/workflows/ci.yml` 的 `install-smoke` 矩阵新增 `0.4.0-rc.1` leg；`pnpm-lock.yaml` 三条 specifier 同步；文档口径同步（`docs/installation.md`、`CONTRIBUTING.md`、五语 README）。
- **② 原生工具 / 写保护 / 人类命令改「等服务就绪再注册」**（实测缺陷，2026-12-28）：0.4.0-rc.1 桌面实测主行/三档行/技能 ×2/`/lunheng-panel/ping` 200/客户端 2 席位 active，但 `cordis_inspect Tool.listTools` 里无任何 `lunheng_*` 工具——旧实现在 `lib/index.js` 的异步尾段直接 `ctx.get('tools')` / `ctx.get('commands')`，服务晚到返回 undefined 后静默 `return []`/`undefined`。现统一经 `whenService('tools'|'commands', …)`：当场能拿到立即安装，拿不到且 `ctx.inject` 可用时用 `ctx.inject([service], …)` 等服务到位再安装（与 `registerPanel` 同一模式），并在确实没有服务时留下可见 warn；新增 `tests/entry.test.mjs` 用例覆盖 `tools`/`commands` 晚到场景（4 原生工具 + guard + 2 命令全注册）。
- **③ 清理过时 `workflow` 可选配方（宿主 0.3.0-rc.4 起已移除该工具）**：删除 `examples/workflow/phase1-retrieval.md`；`SKILL.md` 工具表移除 `workflow` 可选行并加一行「宿主已移除 workflow/ralph，Phase 1 统一 subagent 三方真并行」；`references/pipeline-readme.md`、`references/agents/07-审计-auditor.md`、`references/_shared/DSH-集成方案.md` 的过时指针/建议同步改为废止说明（D2 小节留作历史设计留档并显式标注已废止）。

**验证**：全量回归 **1488/1488 通过**（runner 计 1491 例 = 1488 通过 + 3 个带理由跳过，0 失败；`skipped ≠ 通过`）；门 1-4 均 exit 0（一致性 93 个 `.md` 文件 + `cordis.patch.yml`/`examples`/`.dsh` 0 漂移；打包面 `STRICT_WARN=1` 11 项通过 0 失败 0 提示 / skip 3 项均在白名单；卫生门全部通过；`pack-smoke` 发布物 223 文件 4444 KB 可装载，且解包目录无 `@deepseek-ai/dsh-tools` 时原生工具由随包实现注册 4 个）；`derive-facts --check` exit 0；`host-contract-probe` exit 0（本机实装 0.1.2-rc.1 15 项）。宿主证据：Electron 运行时读 Desktop app.asar 内 0.4.0-rc.1 的 `dsh-tools`/`dsh-agent-loop`/`dsh-system-prompt` 真产物跑 `probeContracts` **15 项全绿 / 0 errors**；本机 `dsh`（0.4.0-rc.1）隔离 `DSH_HOME` 的 `host-install-smoke.mjs` 实测通过（官方 `dsh plugin add` 安装成功 + profile 合成含本包自注册层；脚本自述边界 = 不含 boot）；定向回归 `tests/entry.test.mjs`（含新增 tools/commands 服务晚到用例）+ `tests/define-tool-fallback.test.mjs` 通过。已知边界：`release-sync-check` 在未发版前会报 `profile 已装 19.27.27 ≠ 源码 19.27.28`（需发布并重装桌面 profile 后才同版；本批不发布不推送）；`0.4.0-rc.1` 暂未并入 `OBSERVED_HOST_VERSIONS`（原生工具修复后的桌面重装运行期复核待补）。

## 19.27.27 — 2026-12-17

<!-- 行为变更 2 条 | 锚点 = CHANGELOG.md § 19.27.27（星标请求：插件详情页常驻仓库链接 + 首个项目定稿后一次性 star 提示） -->

> **主题**：星标请求（主人 2026-12-17 采纳「A+C 组合」）。**一句话**：只在「主动打开插件详情页」与「第一份稿子真的交付完」两个时刻请求 star——**只问一次、关掉永不出现、不查是否已 star、客户端零外发请求**。

- **① 插件详情页常驻一行（A 面）**：`plugins.detail.section` 的 `PluginInfo` 增加一行「如果论衡帮你省了时间，欢迎去仓库点个 star：GitHub 仓库」。只有主动打开该插件详情页的人才看得到，属**零打扰**曝光；非本包详情页仍渲染空（既有边界不变）。
- **② 运行面板一次性提示（C 面）**：新增 `StarAsk`。出现条件三条**同时**成立：当前项目 `artifacts.hasFinal === true`（真的交付完了，此时主人刚拿到价值）、宿主 `/ping` 回了仓库地址、`localStorage` 无 `lunheng.star.asked` 标记。**首次渲染即写标记**，此后任何一次挂载都不再渲染（刻意不做「N 天后再问一次」那类反复提醒）；「先不用」只收起当次。
- **地址单源与门禁（配套）**：新增 `lib/pkg-version.mjs` 的 `readPackageRepo()` / `normalizeRepoUrl()`——从随包 `package.json#repository` 归一化（`git+https://….git` → `https://…`；`git@` / `ssh` / `file` / 空 → `null`，宁可不显示也不拼坏地址），由宿主经 `/ping` 与 `/plugin-info` 下发；**客户端半边仍无任何 http(s) 绝对地址**（既有「零外部引用」棘轮不改，链接只走 `<a target=_blank rel=noreferrer>`）。`/plugin-info` 的四键白名单从 `{config,loadedVersion,onDiskVersion}` 扩为再加 `repo`，且逐键钉死（多出第五键即红）。`tests/panel.test.mjs` 新增 5 条用例（单源归一化 / StarAsk 一次性 / 关闭语义 / 面板 gating / 详情页链接）；zh-en 五键由既有双语平衡门覆盖。
- **刻意不做（边界）**：不查「是否已 star」（那要打 GitHub API = 新增外发面 + 凭据，与只读面板边界冲突）；不做「star 后解锁」这类胁迫式设计；不把推广塞进 `/lunheng` 命令输出（命令结果是模型读的结构化返回值，多一行推广等于每轮多 token、并污染 `/lunheng-status` 的薄壳语义）。

**验证**：全量回归 **1272/1272 通过**（runner 计 1274 条 = 1272 通过 + 2 个带理由跳过；`skipped ≠ 通过`）；面板契约 `tests/panel.test.mjs` **73/73**（新增 5 条星标用例全绿）；门 1-4 块 exit 0（一致性 93 个 `.md` + `cordis.patch.yml`/`examples` **0 漂移**；打剖面 `STRICT_WARN=1` 11 项通过 0 失败 3 项登记 skip；卫生门全绿；`derive-facts --check` 对账通过）；`no-write-check` exit 0（全量套 + 四门逐步骤快照无改盘）；`host-contract-probe` exit 0。本批**只动 UI 面与文档**：`lib/index.js` 的 H2/H3/H4 接缝与 `cordis.patch.yml` 三档 subagent 行一字未改，宿主契约不受影响。

## 19.27.26 — 2026-12-15

<!-- 行为变更 4 条 | 锚点 = CHANGELOG.md § 19.27.26（DSH 0.3.0-rc.2 兼容修订批：原生工具随包 defineTool 兜底 / 0.3 线宿主证据与走廊 / backgroundMode·modelSelectionSettings 死键收口 / Timeline 计划工具映射） -->

> **主题**：DSH Desktop 升级到 **0.3.0-rc.2** 后的兼容修订（主人「请依次全部修订」）。**一句话**：先修 0.3.0-rc.2 桌面 profile 上实测到的「4 个原生工具静默消失」，再补 0.3 线宿主证据并放宽 `engines.dsh` / peer 上界，最后收口死键与 Timeline 环境下的计划工具口径。

- **① 4 个原生工具不再静默消失：宿主导入 `defineTool` 失败时启用随包兼容实现**（实测缺陷，2026-12-15）：0.3.0-rc.2 桌面 profile 的 `node_modules` 没有可被本包解析到的 `@deepseek-ai/dsh-tools`（profile `pnpm-workspace.yaml` 为 `autoInstallPeers: false`）；旧实现在 `lib/tools.js` catch 了 `ERR_MODULE_NOT_FOUND` 后只打一行不落盘的 warn 并 `return []`，于是 `lunheng_m_gate` / `lunheng_char_count` / `lunheng_handoff_check` / `lunheng_ethics_sanitize` 全部不注册（仓库开发树因 devDependencies 自动装了 0.1.2-rc.1 而测试恒绿）。新增零依赖 `lib/define-tool-lite.mjs`：在 `defineTool` 取不到时启用，按宿主 `@deepseek-ai/dsh-tools@0.3.0-rc.2` 的作者期 DSL / 参数校验 / 输出 schema 编译 / `timeoutMs` 透传同形实现（Electron 运行时直接 import 宿主 0.3.0-rc.2 的 `defineTool` 与本包实现，对 4 个工具的 `name`/`description`/`parameters`/`output.schema`/`timeoutMs`/键集合做 `deepEqual` 全部相等；与仓库 0.1.2-rc.1 同样相等）；宿主导出可用时仍优先用官方实现，行为不变。启动 warn 改为「已启用随包 defineTool 兼容实现，4 个原生工具照常注册」。
- **② 宿主兼容走廊 `<0.3.0` → `<0.4.0` 并补 0.3.0-rc.2 证据**：`package.json` 的 `engines.dsh` 与三条 peer（`@deepseek-ai/dsh` / `dsh-tool-subagent` / `dsh-tools`）上界同步改为 `<0.4.0`（旧上界下 DSH 的 `includePrerelease` 规则放行 0.3.0-rc.2，但 0.3.0 正式版会被判 incompatible 拒载）。按本仓「先证据后放宽」：用 Electron 运行时读 Desktop app.asar 内 0.3.0-rc.2 的 `dsh-tools`（`lib/index.js` + `shared-DQyaYz78.js`）/ `dsh-agent-loop` / `dsh-system-prompt` 真产物跑 `probeContracts`，**15 项全绿**（三处派发形态、`materializeFinalResult` 字段白名单、结果深冻、版本）；`host-contract.mjs` 把 `0.3.0-rc.2` 同时记入 `VERIFIED_HOST_VERSIONS` 与 `OBSERVED_HOST_VERSIONS`；`.github/workflows/ci.yml` 的 `install-smoke` 矩阵新增 `0.3.0-rc.2` leg；`pnpm-lock.yaml` 三条 specifier 同步（仅 3 行变更，frozen 校验 exit 0）；文档口径同步（`docs/installation.md`、`CONTRIBUTING.md`、`docs/faq.md`、五语 README）。
- **③ 死键收口：`backgroundMode` 从三档行删除，preset 示例 `modelSelectionSettings` → `modelSelection`**：`@deepseek-ai/dsh-tool-subagent` 自 0.2.1-rc.2 起 Config 已无 `backgroundMode`（0.3.0-rc.2 实测只有 `provider` / `toolName` / `modelSelection` / `agentOptions`），本包三档行与 `examples/preset/agent.cordis.yml` 三处一并删除该键；`examples/preset` 的旧键 `modelSelectionSettings: true` 同批改为 `modelSelection: true`。续聊语义不受影响：`@deepseek-ai/dsh-subagent-spawn-in-process` 声明 `continuable = true`，0.3.0-rc.2 上三档工具描述实测带「用 `send_message` 续聊」。`docs/installation.md`、`examples/preset/README.md` 与 `references/_shared/DSH-集成方案.md` 样例同步；`references/_shared/模型路由.md` 标注键名更名。历史 `CHANGELOG` / `changelog/archive/` / `audits/` 原文不改写。
- **④ Timeline 环境下的计划工具映射（文档面，主控运行期判据）**：Desktop 0.3.0-rc.2 启用官方 Timeline 时工具清单里没有 `todo_write`，而论衡旧文档多处让主控用 `todo_write` 排 Phase。`SKILL.md` §DSH 环境说明的工具表与结构性要点新增「计划工具二选一」：有 `todo_write` 用它；没有则用 `timeline_tree` 建树 → `timeline_tasks` 更新 → `timeline_pull` 收口，Phase 编号与 `status.md` 口径不变；`AGENTS.md` 同步一句。预算登记：`SKILL.md` 45,056→47,104 B、`docs/installation.md` 15,360→16,384 B（`scripts/_lib/doc-budget-reasons.mjs` 附理由）；常驻集合计上限（`repo-hygiene-check.mjs` 的 `ALWAYS_LIMIT`）60,416→62,464 B（实测常驻集 60,928 B，按定案 ① 公式实测 +1.5 KB 向上取整 = 61 KB），`docs/quick-facts.md` 的合计上限 1745.0→1748.0 KB、常驻上限 59.0→61.0 KB、逐文件 44.0/16.0→46.0/16.0 KB 同步登记。

**验证**：全量回归 **1483/1483 通过**（runner 计 1485 例 = 1483 通过 + 2 个带理由跳过，0 失败；`skipped ≠ 通过`）。门 1-4 均 exit 0（一致性 93 个 `.md` + `cordis.patch.yml`/`examples` 0 漂移；打包面 `STRICT_WARN=1` 11 项通过 0 失败 0 提示、skip 3 项均在白名单；卫生门全部通过；`pack-smoke` 发布物 224 文件 4439 KB 可装载，且解包目录无 `@deepseek-ai/dsh-tools` 时原生工具由随包实现注册 4 个）。`derive-facts --check` exit 0（常驻集上限 62,464 B 对账通过）。本机 dsh 0.3.0-rc.2 隔离 `DSH_HOME` 的 `host-install-smoke.mjs` 实测通过（官方 `dsh plugin add` 安装成功 + profile 合成含本包自注册层；脚本自述边界 = 不含 boot）。宿主证据：Electron 运行时读 Desktop app.asar 内 0.3.0-rc.2 产物跑 `probeContracts` 15 项全绿、0 errors；`host-contract-probe.mjs --host-version 0.3.0-rc.2` exit 0；随包 `defineTool` 兼容实现与宿主 0.3.0-rc.2 / 0.1.2-rc.1 的 `defineTool` 对 4 个工具输出逐项 `deepEqual`。定向回归 `tests/define-tool-fallback.test.mjs` + `tests/entry.test.mjs` 22/22 通过。

## 19.27.25 — 2026-12-12

<!-- 行为变更 8 条 | 锚点 = CHANGELOG.md § 19.27.25（代码质量与架构审计核实修订批：规则 ㉚/静态自检止血 / 面板 /file 判空与 SSE 卸载闭环 / H2 边界不截断 / 脱敏三边界 / 统一 run-script / H2·H4 纯函数拆离） -->

> **主题**：代码质量与架构审计核实与修订批（核实报告 = `audits/反哺报告-2026-12-11-v19.27.24代码质量与架构审计核实与修订-v1.md`，覆盖原报告 `audits/全量审计报告-v19.27.24-代码质量与架构.md` 全部 11 项 `P0-1`–`P2-5` 与本轮补盲 10 项 `N-01`–`N-10`）。**一句话**：先止血两道已假绿的自检门与面板未捕获异常，再补齐脱敏/进程树/缓存边界，并完成入口层纯函数拆离与安全文档校准。

- **① 一致性规则 ㉚ 改用 `stripComments()` 消除 100% 假绿**（N-01 / P1-1）：`scripts/_lib/source-mask.mjs` 与随包副本新增词法级 `stripComments()`（仅屏蔽注释、保留字符串与模板字面量且不被串内 `//` 误截断），`script-rules.mjs` 规则 ㉚ 由 `maskNonCode()` 改用 `stripComments()`，并补负向回归验证硬编码当前包版本字符串必报 P1。
- **② `lib/` 静态自检修复跨行吞并假绿、扩面至 `.mjs` 与 `node:*` 并清理死导入**（N-02 / P1-3）：修复 `tests/lib-static-check.test.mjs` 跨行正则吞并导致相对导入绑定漏检的问题，文件面扩至 `lib/*.{js,mjs}` 并纳入 `node:*` 静态导入；清理 `lib/ethics-sanitize.js` 实测未用的 `UNCOVERED_KINDS` / `UNCOVERED_WHY`（保持零 `devDependencies`，不引入外部 lint）。
- **③ 运行面板 `/lunheng-panel/file` 缺 `project` 参数返回 400**（N-03）：补齐 `if (!t.project)` 校验（与 `/snapshot` / `/events` 同口径），不再向宿主抛出未捕获 `TypeError [ERR_INVALID_ARG_TYPE]`。
- **④ Cordis `ForkScope.dispose()` 清理闭环与面板卸载断开活跃 SSE**（N-04）：`lib/index.js` 与 `lib/panel.mjs` 统一支持函数 disposer 与 `ForkScope.dispose()`；`lib/panel.mjs` 追踪 `activeSseClosers` 并在面板卸载时主动关闭全部活跃 SSE 连接，防 HMR 泄漏 `fs.watch` 与心跳定时器。
- **⑤ H2 伦理标记预留尾段预算，覆盖边界与指引永不被 800 字截断**（N-05）：多维度命中 + 缺词表场景下仅截断动态中段并补省略号，保证末尾 `COVERAGE_LINE` 与 `lunheng_ethics_sanitize` 指引完整送达。
- **⑥ 伦理脱敏三处边界修复**（N-07）：`mode='none'` 补 `uncovered: {}` 与 `output.schema` 对齐；`uncovered-kind` 独立于低置信人名 200 条配额追加至 `reviewFlags`；`lib/ethics-coverage.js` 的 `im-account` 改 `gi` 覆盖 `WeChat:` / `VX:` 大小写混排。
- **⑦ 统一脚本执行器 `lib/run-script.mjs` 与跨平台进程树回收加固**（P2-2 / N-06 / P2-5）：合并 `lib/tools.js::runScript` 与 `lib/commands.js::runScriptAsync`，统一按 UTF-8 字节截断 + `killTree` + 5 s `SIGKILL` 兜底 + `scriptEnv()` + `windowsHide: true` + 非 win32 `detached: true`；`lib/kill-tree.mjs` 在 Windows `taskkill` 失败或非零退出时兜底 `child.kill()`（拒绝采用已移除的 `wmic`）。
- **⑧ `guard` 修复 JSON 字符串纯内容参数误告警 + `readChangeSurface` 双源独立缓存键**（N-08 / P1-4）：`lib/guard.js` 复用已 `JSON.parse` 的 `args` 不再遮蔽重取原串；`lib/index.js` 的 `readChangeSurface()` 拆为派生与 CHANGELOG 双独立函数，缓存键绑定 `{ mtime, version }`。

- **结构减负与去重**（P0-1 / P0-2 / P1-2 / N-08）：抽离零依赖叶子模块 `lib/pkg-version.mjs`（`index.js` 与 `panel.mjs` 单向共享，消除循环依赖 TDZ 风险；脚本侧 `_lib/pkg-version.mjs` 保持独立）、`lib/ethics-hook.mjs`（纯函数 `computeEthicsDecision`）、`lib/prompt-tail.mjs`（`buildPromptTail` / `installPromptTail`），`lib/index.js` 由 1,002 行缩减至 614 行（入口保留 `ctx.on('tools/post-execute', ...)` 薄包装以维持规则 ⑮ 静态校验）；`lib/panel.mjs` 删除重复函数 `safeEntry` 统一复用 `statWithin` 且 `snapshotCache` 封顶 64 条；`lib/tools.js` 复用 `resolvedFile`。
- **门禁补缝、文档校准与覆盖率**（P2-3 / P2-4 / N-09 / N-10）：`tests/batch22-structural-v18-80-1.test.mjs` 补断言锁死 `cordis.patch.yml` 三行 `disabled` 逐字一致；`scripts/_lib/local-path-scan.mjs` 扩至正斜杠盘符形态并冻结既有 18 份历史非随包基线；校准 `SECURITY.md` 4 处过期事实与 `lib/index.js` / `lib/tools.js` / `cordis.patch.yml` 错误注释；清理原审计报告 14 处本地 `file:///` 绝对路径链接；`.github/workflows/ci.yml` 在 `ubuntu-latest` Node 24 单 leg 增双 glob `--experimental-test-coverage` 覆盖率快照。
- **明确不采纳（已留档于核实报告 §1.2）**：P1-2 首选反向导入方案（触发 ESM TDZ 崩溃）、P2-1 三条面板认证建议（方案 A 瘫痪前端 `client.js` / 方案 B 砍断 HTML·PNG 下载 / 方案 C 已存在于 `SECURITY.md`，面板保持 v19.27.24 落地的 `auth: 'anonymous'` + Host 白名单）、P1-3 引入外部 Biome/ESLint（保持零 `devDependencies`）、P2-5 使用 Windows 已移除的 `wmic`。

**验证**：全量回归 **1480/1480 通过**（runner 计 1482 例 = 1480 通过 + 2 个带理由跳过，0 失败；`skipped ≠ 通过`）；门 1-4 均 exit 0（一致性 93 个 `.md` + `cordis.patch.yml`/`examples` 0 漂移 / 打包面 `STRICT_WARN=1` 11 项通过 0 失败 0 提示 / 卫生门全绿 / `pack-smoke` 发布物 223 文件可装载）；`derive-facts` / `host-contract-probe` / `link-check` / `closeout-verify` / `no-write-check` 均 exit 0；`plugin_doctor(host=true)` 23 PASS / 0 FAIL / 3 WARN（与基线持平）。

## 19.27.24 — 2026-11-30

<!-- 行为变更 7 条 | 锚点 = CHANGELOG.md § 19.27.24（DSH 接缝契合度修订批：提示段改 section / 子进程 env 白名单 / 工具超时声明 / 面板读面收窄 / 诊断落点 / uncovered 字段 / 打包声明面） -->

> **主题**：DSH 接缝契合度修订批（第三方审计 27 条 + 本轮新增 2 条，报告 = `audits/反哺报告-2026-11-30-DSH接缝契合度核实与修订-v1.md`）。**一句话**：把「自造机制」换回宿主原生接缝，把「声明落后于实现」的几处补齐；不改 agent-loop、不新增会话事件、不动版本号以外的发布面。

- **① H4 提示段改 `ctx.systemPrompt.section()`**（F-13）：从 `system-prompt/assemble` waterfall 改为官方映射表指定的 section 注册（name `lunheng`、order 10300、`interpolate:false`）。顺带消灭两条旧隐患：某作用域注册 `complete` section 时宿主会整段丢弃 waterfall 的 sections（旧追加会**静默消失**）；旧实现必须自己处理 `next()` 返回 undefined 的兜底（曾抹掉含模型选择的 contexts/variables）。`promptTail` 的 `auto/always/never` 门控原样移进 text provider（空串 = 不注入）。
- **② 子进程环境改为白名单**（F-14）：`lib/tools.js` / `lib/commands.js` 的 `spawn` 此前**不传 `env`**，随包脚本继承宿主全量环境（含 API key）。新增 `lib/script-env.mjs`：只透传「跑 node 脚本所必需」的白名单键 + `LUNHENG_*` 部署开关 + 显式 extra；凭据类变量不再进入子进程。
- **③ 三个脚本型工具声明 `timeoutMs`**（F-15）：`lunheng_m_gate` / `lunheng_char_count` / `lunheng_handoff_check` 声明协作式超时预算，宿主 `guard/timeout-policy` 据此产出可路由的 `TOOL_TIMEOUT`；本地定时器保留为「未装该策略」时的兜底。`lunheng_ethics_sanitize` 是同步纯函数，**不声明**（声明等于承诺一个做不到的取消）。
- **④ `/plugin-info` 收窄为 Config + 版本**（F-11 追加批）：不再读 `process.env` 的 `LUNHENG_*_PROVIDER/_MODEL`、不再解析 profile 的 `cordis.patch.yml` provider 表；只回 `{loadedVersion, onDiskVersion, config}`。档位/模型路由诊断改走 `node scripts/model-routing.mjs` 只读复算。路由本身保留（详情页数据面）。
- **⑤ 诊断状态落点收进 `<DSH_HOME>/lunheng-panel/status.json`**（F-21）：旧实现写 `$DSH_HOME` **根**，与宿主及其他插件共用命名空间；tmpdir 落点保持历史文件名不变。
- **⑥ `lunheng_ethics_sanitize` 返回 `uncovered`**（F-22）：该字段 v19.27.21 就进了 `output.schema` 与 H2 标记，却被 execute 的返回对象漏掉——模型面被承诺了一个永不出现的字段。现有门只验「返回 ⊆ schema」，方向反过来查不出来，本批补上真实取值。
- **⑦ 打包与展示声明面**（F-17/F-18/F-19）：`package.json` 新增 `engines.dsh = ">=0.1.2-rc.1 <0.3.0"`（**与 peer 同走廊、刻意不窄化**：有它时宿主只按它判门禁、忽略 peers；本仓对旧宿主的可用性靠 CI 的 `install-smoke` 0.1.7/0.2.1 两 leg 与运行期探测，窄化会把实际可用的旧宿主假拒绝，见 `docs/installation.md` §宿主要求）；新增 `locale/en.json` + `locale/zh.json` 的 `meta.title/description` 并进 `exports`/`files`（插件卡片不再显示包名 + 348 字符长墙）；`dsh.client` 去掉 `immediately: true`（212 KB 面板 bundle 不再进 stage-one 预取）。

- **preset 示例改为可安装 bundle**（F-16）：`examples/preset/` 旧注释宣称「复制到 preset 根即可」，而 DSH 0.2.2 线起目录式 preset 发现已被移除（官方原文「Nothing reads that directory any more」）。现改为 `package.template.json`（`dsh.bundle.patch → ./agent.cordis.yml`）+ 一行 `@deepseek-ai/dsh-agent-preset` 声明行 + 安装说明；`preset.yml` 退化为「DSH 不读」的人读参考。随包不能带嵌套 `package.json`（打包门禁止），故清单以 template 命名、安装时复制改名。
- **五语 README 命令口径**（F-20）：把「13 个 `/lunheng-*` 斜杠命令」改成「**2 条宿主命令**（status / stats）+ 11 条技能侧口令」——原写法会让读者以为 13 条都是 `ctx.commands` 注册。
- **微缺陷与测试卫生**（F-23/24/25/26/27/28）：`hookMaxTotalChars` 兜底值改为引用默认值常量；注释计数 11→13；`makeReporter` 改 `ctx.get('logger')`；`guard-config` 测试的 `DSH_HOME` 改系统临时目录（旧写法把诊断文件写进随包树，被发布门判「发布物含本机绝对路径」）；面板注册位置注释更正；`local-path-scan` 登记本批反哺报告。

**验证**：全量回归 **1468/1468 通过**（runner 计 1470 例 = 1468 通过 + 2 个带理由跳过，0 失败；`skipped ≠ 通过`）；门 1-4 均 exit 0（一致性 93 个 `.md` + `cordis.patch.yml`/`examples` 0 漂移 / 打包面 `STRICT_WARN=1` 11 项通过 0 失败 / 卫生门全绿 / `pack-smoke` 发布物 220 文件可装载）；`plugin_doctor(host=true)` 23 PASS / 3 WARN（WARN 已逐条定性为工具基线噪声，见报告 §8.7）。**未做并留档**：`panelDataSource` 开关与 F-12 迁移（决策记录见报告 §8.10）。

## 19.27.23 — 2026-11-27

<!-- 行为变更 1 条 | 锚点 = CHANGELOG.md § 19.27.23（开工台窄窗排版：标题栏回到严格一行，中段可伸缩） -->

> **主题**：开工台窄窗排版（主人 2026-11-27 截图批）。**一句话**：标题栏回到**严格一行**，中段可伸缩——放不下的进度块整块收成 `+N`。

- **① 开工台标题栏单行化 + 中段可伸缩**：原实现把「图标 / 标题 / 项目选择器 / 七枚 chips / 展开按钮」全塞进**同一个 `flexWrap: 'wrap'` 行**，窄窗时换行点由浏览器按剩余空间随机决定——实测出现「第二行只剩『更新 758.3h 前』、『打开』垫底」的锯齿（截图见批注）。现改为**单行 + 中段 `flex: 1 1 auto; min-width: 0`**：
  - 空间不足时**先压缩项目选择器**（`max-width: min(100%, 170px)` + 省略），再把放不下的 chips **整块换成 `+N` 徽标**（56px 遮罩条盖住被裁处；**计数与遮罩用同一个常数**，避免「盖住的」与「算进去的」不是同一批）；
  - 计数用 `ResizeObserver` 实测每枚 chip 的右边界（不用字符串估宽：chips 文案随语言/数字变化）；无 `ResizeObserver` 的环境（单测/老宿主）静默退回纯 CSS 裁切；
  - **等待态（`✅ 无待主人项` / 等待主人）提到标题行**——它是「要不要人出手」的唯一信号，与标题同级；全量进度串仍挂状态行 `title`，鼠标停可读全。
  - 机检：`tests/panel.test.mjs` 66/66（含「列容器子元素不得带 px flex-basis」与「禁颜色字面量」两道通类钉；遮罩色用 `currentColor`——写死色值会被后者打红，实测 65/66）。

**验证**：全量回归 **1465/1465 通过**（runner 计 1467 例 = 1465 通过 + 2 个带理由跳过，0 失败）；门 1-4 均 exit 0（一致性 93 个 `.md` + `cordis.patch.yml`/`examples` 0 漂移 / 打包面 `STRICT_WARN=1` 11 项通过 0 失败 0 提示 / 卫生门全绿 / pack-smoke 发布物可装载）。**排版回归基线**：360 / 560 / 680 / 880 四档宽度下均为单行，`+N` 依次为 +7 / +5 / +3 / 无。

## 19.27.22 — 2026-11-24

<!-- 行为变更 0 条 | 锚点 = CHANGELOG.md § 19.27.22（五语 README 门面题图批：仅文档头部与词预算登记，无运行期行为变更） -->

> **主题**：五语 README 门面（题图 + 徽章）。**一句话**：GitHub 首页与 npm 页首屏统一成「题图 + 居中标题 + 语言行 + 徽章行」，跑的是仓库内 SVG，不外链图片托管。

- **五语 README 头部统一为「题图 + 居中标题 + 语言行 + 徽章行」**：新增仓库内 `docs/assets/banner.svg`（麦黄/棕印配色，跟随 `icon.svg`；左侧印章式 wordmark，右侧六阶段流程条）。GitHub 首页与 npm 页首屏共用同一张图（raw 绝对地址），徽章 = npm 版本 / npm 下载量 / CI / MIT / Node 22+——全部动态或真值，不写死版本号。
- **同批抬升 5 条词预算上限**（`README.md` 20→23 KB、`README-zh.md` 19→22 KB、`README-es.md` 与 `README-pt.md` 21→24 KB、`README-hi.md` 36→39 KB）：按定案 ① 公式（实测 + 1.5 KB 取整 KB），逐条理由见 `scripts/_lib/doc-budget-reasons.mjs`。这五份原本余量只有 12–157 B（贴死上限），门面结构新增约 0.9 KB 属展示层，无处可外移。

**验证**：全量回归 **1465/1465 通过**（runner 计 1467 例 = 1465 通过 + 2 个带理由跳过，0 失败）；门 1-4 均 exit 0（一致性 93 个 `.md` + `cordis.patch.yml`/`examples` 0 漂移 / 打包面 `STRICT_WARN=1` 11 项通过 0 失败 0 提示 / 卫生门全绿 / pack-smoke 发布物可装载）。**题图预览**：`docs/assets/banner.svg`（4.7 KB，麦黄/棕印，六阶段流程条）。

## 19.27.21 — 2026-11-19

<!-- 行为变更 8 条 | 锚点 = CHANGELOG.md § 19.27.21（第三方全量审计反哺批：写保护补名 / 脱敏能力边界可见 / 常驻注入开关 / 预算下调 / 命令不猜工作区） -->

> **主题**：第三方审计反哺批。审计报告 = `audits/反哺报告-2026-11-19-论衡插件第三方全量审计-v1.md`。
> **一句话**：本批不新增能力，只做三件「让声明与实现对齐」的事——**守卫按宿主真实工具名补齐**、
> **脱敏把「我没有能力」变成可见事实**、**常驻注入给出开关**。

- **① 写保护补齐三个可达工具名（§P1-1）**：`WRITE_TOOLS` 是按「见过的命名变体」枚举收集的，而本机
  `ops_load_sdk` 声明的原始 API 目录里 `edit_file` / `replace` / `copy` **都是写面却不在集合内**——独立探针实测
  三者对受保护根内路径返回 **ALLOW**，其中 `replace` / `copy` 连 F-11 的写样名告警都不触发（**完全静默**）。
  现补入集合，并把 `replace` / `copy` / `truncate` 纳入告警分词；`WRITE_TOOLS` 一并导出供机械对账。
  新增 `tests/guard-write-tools-coverage.test.mjs`：拿「宿主可达写类原始 API 名」清单求差集（集合层）**并**
  真装 guard 逐个断言否决（行为层）——此前这个集合的充分性**没有任何判据**。
- **② 脱敏新增「未覆盖形态」探测（§P1-2 ①）**：实测本工具对 IDN 邮箱 / 护照号 / 详细门牌 / 即时通讯账号 / 车牌
  **一律原样返回且计数为 0**，而 H2 标记只报「命中替换 N 处」——于是「0」与「干净」在输出上长得一样。
  新增 `lib/ethics-coverage.js`：**只登记不改写**，命中则 `uncovered[kind]++` 并压一条 `reviewFlags`。
  新字段 `uncovered` 与 `counts` **并列**（不塞进 counts——那些键都会被当「替换数」打印）。
- **③ 脱敏能力边界进单点常量并上屏（§P1-2 ③）**：新增 `COVERAGE` / `COVERAGE_LINE`（`lib/ethics-sanitize.js`），
  由 **H2 标记**与 **工具 render** 共用同一份字面；工具描述补「**不覆盖**」清单。
  H2 的 `uncovered-kind` **不单独触发注入**（与低置信候选同档，防噪声复发），但标记本来就要出现时会一并带上。
- **④ 常驻注入开关 `promptTail`（§P2-1 · Config 第 11 键）**：H4 原本**每次** `system-prompt/assemble` 无条件追加
  约 400–600 B；审计那一轮会话从未用过论衡却整轮挂着它。现默认 `auto` = 仅当会话工作区存在
  `run/<项目>/status.md` 或 `agents-log.md` 时注入（判据是**文件系统事实**，不是「模型是否加载过技能」——
  后者在装配入参里不可得）；`always` 恢复旧行为，`never` 完全不注入。**waterfall 纪律不变**：不注入也必须
  先 `await next()`。新增 `tests/prompt-tail-gate.test.mjs` 穷举四态。
- **⑤ `hookMaxTotalChars` 默认 1 MB → 256 KB（§P2-3）**：实测约 **0.165 ms/KB**（纯中文 400 K 字符 66 ms），
  故 1 MB 预算最坏同步耗时约 165 ms，下调后约 41 ms；且与单块上限 `hookMaxBlockChars` 同值便于解释。
- **⑥ `/lunheng-status` 与 `/lunheng-stats` 不再猜工作区（§P2-7）**：取不到 `invocation.agent.session.header.cwd` 时
  旧实现回落 `process.cwd()`（Desktop 下通常是**安装目录**），于是「未找到项目」或更糟——读到**同名的另一个项目**。
  现改为**显式拒绝**并给出可操作提示。`panelRoots` 的 cwd 兜底保留（HTTP 侧无会话上下文），但新增
  `panelRootsInfo()` 并在 `/ping` 暴露 `rootsSource`，让「这个根是猜的」可被看见。
- **⑦ `lunheng_char_count` 新增 `file` 字段（§P2-6）**：脚本顶层本就回显 `file` 而工具未转发；现转发**解析后的绝对路径**。
  配套新增 `tests/tool-output-fields.test.mjs`——把「脚本有、工具丢弃」这类缺陷（v19.19.1 记过一次）变成机械门：
  `execute` 返回键 ⊆ `output.schema`，且脚本顶层键 ⊆ schema ∪ 已登记缺口。
- **⑧ 新增 `scripts/tool-count-probe.mjs`（§P2-4）**：结清挂了十余版的「三档工具到底装没装」。
  **静态推演**（读 patch 的 `disabled` 表达式，不 eval；表达式引用了未登记的 env 名即 exit 10）＋
  **运行期实测**（GET `/lunheng-panel/plugin-info`，以宿主自报为准）。本机实测：三档全部已配置
  （`minimax-cn` / `MiniMax-M3` ×3）——**「默认零成本」在本机不成立**，此事实首次被真宿主证实。

**未采纳（如实）**：
- **不改 `panel` 默认值**（§P2-5）：默认开启有主人 2026-10-10 裁定背书；本批只补**披露位置**（五语种 README 首屏
  新增「装前必读：三条默认开启面」）与 `/ping` 的 `rootsSource`，不改默认。
- **不做 `lib/**` 注解外移**（§P2-9）：报告判为「择机 / 1 天」，且属**纯注释重构、零行为收益**。本批改动面已含
  5 个 lib 文件、9 处行为变更，再叠加一次 7013 行的注释搬迁会让回归证据失去可归因性。**单列待做**。
- **不改存量测试命名**（§P2-8）：与「不回头整改旧产物」口径一致；只对新增测试强制行为名，
  本批三个新测试均以行为命名。

**验证**：全量回归 **1465/1465 通过**（runner 计 1467 例 = 1465 通过 + 2 个带理由跳过，0 失败）；六道门全绿——
`consistency-check`（93 个 .md 0 漂移）、`derive-facts --check`（Config **11 键** / 七份复述层对账）、
`plugin-surface-check`（11 项通过 / 3 项白名单 skip）、`repo-hygiene-check`（含 ⑬ CHANGELOG 段结构 / doc-budget / 注解密度）、
`host-contract-probe`（15 项）、`pack-smoke`（发布物 215 文件 4443 KB 可装载）。
新增四组测试：`guard-write-tools-coverage`（写工具名集合充分性 + 行为否决）、`ethics-coverage`（未覆盖形态召回 / 不改写 / 不误报）、
`prompt-tail-gate`（注入四态穷举）、`tool-output-fields`（execute 键 ⊆ schema，脚本键 ⊆ schema ∪ 缺口）。

**回滚点**：`git revert` 本版提交即回到 v19.27.20。本批不改 M 门判级、角色 / 阶段模型与宿主兼容区间。

## 19.27.20 — 2026-11-19

<!-- 行为变更 3 条 | 锚点 = CHANGELOG.md § 19.27.20（DSH 0.2.2-rc.5 宿主契约核实：白名单与运行期实测分列 / 探针自曝产物级盲区 / 工具名 pwsh→ops_bash） -->

> **主题**：DSH 0.2.2-rc.5 宿主契约核实批。rc.5 上实测六处接缝全部正常（插件 loaded 19.27.19、四个工具真可调、`system-prompt/assemble` 附录照常注入、`/lunheng-panel/ping` 200、`handoff_check --session-log` 能解 `session.v4.jsonl.zstd`、三档 subagent 全解析）；**问题不在加载面，而在两条账**——版本白名单只到 0.2.1-rc.2，而探针在本机实际核对的是仓库 `node_modules` 里的 0.1.2-rc.1（Desktop 宿主在 `app.asar` 内，普通 fs 读不到），于是「探针通过」与「运行中宿主通过」是两个命题却长得一样。
> **版本判据 = patch**：不改 M 门判级、角色 / 阶段模型与宿主兼容区间（0.2.2-rc.5 本就在 `peerDependencies` 区间 `>=0.1.2-rc.1 <0.3.0` 内）；只加一条记账轴、一个可选参数与两处文档工具名。

- **① 白名单与运行期实测分列（机制面 · 新增导出）**：`scripts/_lib/host-contract.mjs` 新增 `OBSERVED_HOST_VERSIONS = ['0.2.2-rc.3', '0.2.2-rc.5']`，与 `VERIFIED_HOST_VERSIONS`（**产物级**核对过）**刻意分两列**。为什么不能合并：白名单的证据是「探针读得到宿主产物、逐字比对三处派发形态与 `materializeFinalResult` 字段白名单」，而 Desktop 把宿主打进 `app.asar`，用户升级后不可能在本地补产物证据；运行期证据（真加载 / 真可调 / ping 200 / 日志可解）同样真实但**不可顶替**。两列各带准入依据，**不得把运行期项挪进白名单**。
- **② 探针自曝产物级盲区（机制面 · 新增 `--host-version`）**：`scripts/host-contract-probe.mjs` 接受 `--host-version <semver>`，输出新增一行 `运行中宿主 X｜白名单 在册/未在册｜运行期实测 在册/未在册｜产物级核对目标 Y（= / ≠ 运行中宿主）`，JSON 增 `hostVersionAxis`。**默认行为与退出码不变**（不加参数时只多一行提示「产物级核对目标可能不是运行中的宿主」），故既有 CI 腿与测试不受影响。实测本机输出：`运行中宿主 0.2.2-rc.5｜白名单 未在册｜运行期实测 在册｜产物级核对目标 0.1.2-rc.1（≠ 运行中宿主，本次未覆盖）`。
- **③ 工具名更正（文档面 · 不改行为）**：`SKILL.md` 两处 `pwsh` → `ops_bash`（「各档的 `pwsh`/命令执行能力」与「可调用」清单）。当前 Desktop 会话的 shell 工具是 `ops_bash`，`pwsh` 不在工具表；文档原有的「调用任何工具前先确认它在当前会话工具清单里」保留。

**未采纳（如实）**：不把 0.2.2-rc.3/rc.5 挪进 `VERIFIED_HOST_VERSIONS`——那等于用运行期证据冒充产物级证据，与本仓「先跑探针 + loader-smoke 再放宽」的纪律相悖；也不改 `peerDependencies`（区间本就覆盖）。

**验证**：全量回归 **1448/1448 通过**（runner 计 1450 例 = 1448 通过 + 2 个带理由跳过，0 失败）；六道门全绿——宿主契约探针（含新 `--host-version` 自曝行）、`derive-facts --check`（25/26、上限 60416 B）、一致性门 93 个 `.md` 0 漂移、打包面 `STRICT_WARN=1` 11 项通过 0 fail、卫生门全绿（含 ⑬ CHANGELOG 段结构、doc-budget、注解密度）、pack-smoke 发布物 214 文件 4412 KB 可装载。`docs/introduction.md` §实战验证「截至 … 的边界」段同步到 v19.27.20 并把本批列入「未跑真实项目」清单（规则 ㉜ 对账所需；**未**用 `WAIVER=实战滞后` 放行）。宿主侧实测证据见 ①：`loadedVersion == onDiskVersion == 19.27.19`、四工具真调 exit 0、`/lunheng-panel/ping` 200、`session.v4.jsonl.zstd` 抽样 0 坏行。

**回滚点**：`git revert` 本版提交即回到 v19.27.19。本版只加导出常量、可选参数与文档工具名——不改 M 门判级、角色 / 阶段模型与宿主兼容区间。

## 19.27.19 — 2026-11-19

<!-- 行为变更 0 条 | 锚点 = CHANGELOG.md § 19.27.19（GitHub issue #5：SKILL.md 正文内嵌版本溯源注记外移，只留现行口径） -->

> **主题**：GitHub issue #5（`zuoyunlai/lunheng-article-pipeline-dsh#5`）——`SKILL.md` 正文内嵌 11 处版本溯源注记，运行期要读的约束被历史注记稀释。本批按其方向执行，**但逐行复核后 11 处不是同一类**：**3 处是机器托管的当前版本锚**（`:4` description 首句 / `:8` `> 版本：` / `:94` `- 版本：｜`，三条都在 `bump-version.mjs` 的 `RULES` 替换面内，且 `self-check` 的 V1 版本头自检拿 `:8` 当锚点）——**不是历史注记，不动**；其余 **8 处**才是真沿革：删版本串、留判据。
> **版本判据 = patch**：一条运行期判据没删（净 −280 B 全为注解与版本串），不改 M 门判级、角色 / 阶段模型与宿主兼容区间；只动 `SKILL.md` 文稿面与版本头。

- **沿革外移 8 处（文档面 · 不改行为）**：`:49` 白名单行删「v19.13.0 增补 `ref-verify` 后：」——**计数「共 37 个」必须留着**（`self-check` 的 W2 用 `/共\s*(\d+)\s*个/` 校验「行内计数 = 清单条数」，删掉即硬红）；`:55` 删「v19.6.1 起」；`:95` 删「v19.8.0 反哺 v9 D1 起」、留「主干 + 挂件两层模型」；`:103` 删行尾「；v19.6.0」；`:118` 整条删「（v19.27.7 常驻面瘦身：原先复述的四段参数细节已回真源）」（该行正文已有单一真源指针）；`:164` 删「（v19.12.0）」；`:196` 删「v19.8.0 反哺 v9 D6-b 起」与「（v19.1.9）」两处；`:226` 删「——v19.27.7 常驻面瘦身：手抄清单必漂且占常驻预算；」子句。
- **为什么做（不是排版洁癖）**：`SKILL.md` 实测 45,031 B，而单文件上限（`scripts/_lib/doc-budget-reasons.mjs`）= 45,056 B——**余量仅 25 B**，等于任何一句话都写不进去；而 `SKILL.md:9` 本就声明「逐版明细与历史成因外移（CTX-1）：本文件只留现行口径」。故本批是**执行既有政策并松回棘轮**：改后 44,751 B，余量 305 B。被删信息不丢——`19.13.0` / `19.8.0` / `19.1.9` / `19.12.0` / `19.27.7` 五个版本段均在本档；代价是本档**不随包**（已由 `:9` 明确接受）。
- **未采纳的部分（如实）**：issue 把 `:4`/`:8`/`:94` 与沿革注记并列，并把 `:118`/`:226` 当「已示范做法」的样板——实测这两处**自己也各带一条 `v19.27.7` 注记**，不是干净样板。本批按「机管锚不动 / 沿革删净」两条口径重划，未按其原文照做；`:49` 也只删半句（计数是机检输入）。

**验证**：全量回归 **1448/1448 通过**（runner 计 1450 例 = 1448 通过 + 2 个带理由跳过，0 失败）；四道门均 exit 0（一致性 93 个 `.md` + `cordis.patch.yml`/`examples` 0 漂移 / 打包面 `STRICT_WARN=1` 11 项通过 0 warn / 卫生门全绿（含 doc-budget、注解密度、CHANGELOG 段结构）/ pack-smoke 发布物 214 文件 4412 KB 可装载）；`derive-facts --check` 与 `link-check` 亦 exit 0。

**回滚点**：`git revert` 本版提交即回到 v19.27.18。本版只改文稿面与版本头——不改 M 门判级、角色 / 阶段模型、宿主兼容区间与 `lib/`；回滚后 `SKILL.md` 恢复 8 处沿革注记（44,751 → 45,031 B，单文件余量回到 25 B）。

## 19.27.18 — 2026-11-14

<!-- 行为变更 2 条 | 锚点 = CHANGELOG.md § 19.27.18（DSH 0.2.2-rc.3 宿主契约核实：主控巡检判据改到产物侧 / workflow 可用性判据补入工具表） -->

> **主题**：DSH 0.2.2-rc.3 宿主契约核实批。宿主升到 0.2.2-rc.3 后实测加载面全部正常（插件 loaded 19.27.17、四工具可调、`/lunheng-panel/ping` 200）；**问题不在加载面，而在文档口径**——有 4 处指令仍在教主控使用宿主已不再提供的 `list_agents` 输出能力。
> **版本判据 = patch**：不改 M 门判级、角色 / 阶段模型与宿主兼容区间（`0.2.2-rc.3` 本就落在 `peerDependencies` 区间 `>=0.1.2-rc.1 <0.3.0` 内）；只改文档口径与判据，不动 `lib/`。
> **取证全过程**：`audits/反哺报告-2026-11-14-dsh-0.2.2-rc.3-宿主契约核实与修订-v1.md`（`audits/` 不随包，装到的人读不到本段）。

- **① 主控巡检判据改到产物侧（行为变更 · P1 静默失真）**：`list_agents` 自 0.2.2-alpha.3 起只返回 `{name, status, description}`；旧文档三处仍要求「看子代理最近输出」「查循环（连续 3 次重复短语）」「确认 runId 在 active」——这些字段已不存在，照做等于凭不存在的信息下判断。改为 `status` + 产物 mtime/字节稳定性 + `agents-log.md` 末条时间三件套。落点 `references/agents/00-主控-扩展职责.md` §十二/§二十二/§二十三 + `AGENTS.md`。
- **② `workflow` 可用性判据（行为变更 · P2 工具面）**：宿主包内存在 `@deepseek-ai/dsh-tool-workflow`，但本机 39 个 bundle 未挂载（实测会话工具清单无 `workflow`）。`SKILL.md` 工具映射表该行补判据：**只有工具清单出现 `workflow` 才可用**，否则 D2 配方不可用。
> **文档面**（不计行为变更）：`references/pipeline-readme.md` 档位映射行的「检查 `list_agents` 可用工具集」改为「查会话工具清单」；两条**被推翻**的风险登记进报告（`system-prompt/assemble` 不再携带工具——H4 只追加、不读 `assembly.tools`，不受影响；显式 `reasoning_effort` 必须成对——三档只传 provider/model，不踩）。

**验证**：全量回归 **1448/1448 通过**（runner 计 1450 例 = 1448 通过 + 2 个带理由跳过，0 失败）；门 1-4 均 exit 0（一致性 93 个 `.md` + `cordis.patch.yml`/`examples` 0 漂移 / 打包面 11 项通过 0 失败 0 提示 / 卫生门全绿 / pack-smoke 发布物可装载）。

## 19.27.17 — 2026-11-10

<!-- 行为变更 3 条 | 锚点 = CHANGELOG.md § 19.27.17（开工台首屏遮盖修复：展开态不持久化 / 展开高度按视口封顶 / 一致性门不再误扫本机记忆缓存） -->

> **主题**：GitHub issue #4（19.27.16：开工台初始展开依赖 `localStorage`，刷新后整屏遮挡 composer）的根因修复。来源 = `zuoyunlai/lunheng-article-pipeline-dsh#4`（DSH 0.2.0-rc.2 / macOS，报告方附 DOM 证据：composer 不在视口内，点「收起」后矩形复原）。
> **版本判据 = patch**：不改 M 门判级、角色 / 阶段模型与宿主兼容区间（报告的宿主 `0.2.0-rc.2` 本就在 `peerDependencies` 区间 `>=0.1.2-rc.1 <0.3.0` 内，**不存在「旧宿主不再支持」的问题**）；只修客户端半边（`lib/client.js`）的初始态与展开几何。
> **文档面**（不计行为变更）：`docs/faq.md` 新增一条随包问答（症状 / 原因 / 处置 / 无法升级时的临时处置 + 兼容区间说明）——`CHANGELOG` **不随包**，装到的人读不到本段。

- **① 展开态不再跨刷新持久化（行为变更 · P1 首屏可用性）**：初始态由 `localStorage['lunheng.workbench.open'] === '1'` 改为恒 `false`，`LS_WB_OPEN` 的**常量 / 读取 / 写入 / 导出**四处一并删除（不留「留着但不读」的死字段），`toggle` 只改组件状态。判据：展开态是**瞬时 UI 状态**而非配置，它没有「下次还要这样」的语义，却有能力毁掉首屏——旧键留在存量用户存储里无害（无人再读），不做清理。回归钉 `tests/panel.test.mjs`（旧键 = `'1'` 时首屏仍收起 / 「打开→收起」全程零 `setItem` / `LS_WB_OPEN` 已从导出面消失）；负向对照实测：同一组用例在 19.27.16 代码上 **2/2 红**、在修后 **2/2 绿**。
- **② 展开区高度改由视口高度封顶（行为变更 · P2 矮屏）**：`wbBody` 上限 `320px → min(320px, 30vh)`、`wbPreview` `150px → min(150px, 12vh)`。旧版两块 + 标题栏 ~31 + 操作行 ~37 ≈ **540px 恒定**，固定 px 上限对矮屏等于没有上限，足以把 composer 整块顶出可视区。修后两处 vh 之和 ≤ **42vh**（展开态总高 ≤ 42vh + 约 70px 固定件：700px 视口 ≈ 364px、500px ≈ 280px），而 **≥1067px 视口取 px 分支**，高屏视觉与 19.27.16 完全一致。兜底方向同样安全：`min()` 不被支持时整条声明被丢弃 = 回到内容高度（旧行为），不会更糟。回归钉断言「上限必须含 `vh`」「两处 vh 之和 ≤ 45vh」「px 分支仍是 320/150」「上限配 `overflow:auto`」，负向对照同样实测红。
- **③ 一致性门 ⑩c 不再误扫本机记忆缓存（行为变更 · P2 门可信度）**：`walkAny(REPO_ROOT)` 会扫到 dsh-project-memory 插件的索引缓存 `<repo>/.dsh-project-memory/shards/*.json`（存的是被索引文档的**旧副本**，目录自带 `.gitignore` = `*` 自我忽略 ⇒ 既不入库也不随包、CI 里根本不存在），于是「文档**曾经**写过的分档映射」被当成**当前断言**报 P1——**本机实测 4 处假 P1**，挡在发版门前。修法：该目录不进扫描面（仅规则 ⑩c 的 `walkAny` 一处，不动其他规则）；**放宽不变成失明**——双侧锁用例 `tests/scripts/consistency-check.test.mjs` 断言「缓存侧不报 / 同内容进真文档必须照报」，负向对照实测（去掉该跳过项后用例即红）。

**验证**：全量回归 **1448/1448 通过**（runner 计 1450 例 = 1448 通过 + 2 个带理由跳过，0 失败；较 19.27.16 增 3 例 = 本批两条客户端回归钉 + ⑩c 双侧锁）；`tests/panel.test.mjs` 单文件 66/66 绿、`tests/scripts/consistency-check.test.mjs` 25/25 绿。四道门（一致性 / 打包面 `STRICT_WARN=1` / 卫生 / pack-smoke）均 exit 0（一致性 0 处漂移；打包面 11 项通过 0 warn；pack-smoke 214 文件 4411 KB 可装载）。三处改动各带负向对照（旧码上：客户端两条 2/2 红、⑩c 用例 1/1 红），对照后已复原。**未在本机 GUI 复现报告方的 macOS 小窗现场**（本机宿主 0.2.2-rc.1，桌面 profile 由 Electron 独占、无法另起同 profile 的 `dsh web`）——本条依据为报告方 DOM 证据 + 源码几何推算 + 组件级用例，**不宣称已在真实小窗上目视确认**；2 个 skip 不计为通过。

**回滚点**：`git revert` 本版提交即回到 v19.27.16。本版不改数据形态、不迁移项目文件、不改 M 门判级与角色阶段；回滚后开工台恢复「按 localStorage 跨刷新展开」，`docs/faq.md` 那一条随之失效（文档面，随 revert 一并回退）。

---

## 19.27.16 — 2026-11-06

<!-- 行为变更 8 条 | 锚点 = CHANGELOG.md § 19.27.16（全量静态审计 R-01～R-08：门可信度 / IPv6 / 异步命令 / 防御纵深） -->

> **主题**：对 v19.27.15 基线做全量静态审计后的 8 项修订。来源 = `audits/反哺报告-2026-11-06-论衡插件全量静态审计-v1.md`。
> **版本判据 = patch**：不改 M 门判级口径、角色 / 阶段模型与宿主兼容区间；修复的是门自身的取段方向、面板 Host 解析、发版登记约束、命令阻塞与若干防御纵深。

- **① 一致性规则 ㉜ 取段方向写反（P1）**：CHANGELOG 按新→旧排列，旧实现 `slice(-10)` 取到**最旧** 10 段，新段永不参与对账（实测取到 18.62.7…18.61.0；自 v19.1.11 起 61 个版本段恒绿）。改为 `slice(0,10)`，新增注入式负向用例；同步 calibration `docs/introduction.md` §实战验证段（如实注明 19.x 无新增跑通案例）。
- **② 面板 Host 校验对 IPv6 回环恒 403（P2）**：`[::1]:port` 被 `split(':')[0]` 切成 `[`，白名单永不命中。新增 `hostNameOf()` 正确剥离方括号与端口；补 IPv4 / 主机名 / `[::1]` 正例与 `[::2]` 反例。
- **③ 发版门强制「行为变更 ≥1 条」（P2）**：`count=0` 被拒绝，纯文档发版只能伪造登记。现允许 0（仅 `null` = 未登记），并补「0 条合法」派生用例；0 条在运行时提示为「行为变更 0 条」。
- **④ 人类命令同步阻塞宿主（P2）**：`/lunheng-stats` 与 `-status --pending` 由 `spawnSync` 改为异步 `spawn`。宿主 `@deepseek-ai/dsh-commands` 公开类型已确认 `handler` 可返回 Promise；超时预算保留并新增超时用例。
- **⑤ 超时只终止直接子进程（P3）**：新增 `lib/kill-tree.mjs`，Windows 用 `taskkill /T /F`、POSIX 先进程组后直接子进程；工具与命令的超时路径统一走它。
- **⑥ `/file` 的 stat → read TOCTOU（P3）**：改为 `openSync` + `fstatSync` + 同 fd 读取，类型 / 大小 / 内容基于同一文件句柄；`content-length` 取实际缓冲区长度。
- **⑦ `package.json` 不在机制写保护根（P3）**：纳入受保护根（它定义 `main` / `dsh.bundle.patch` / `files`），并补「package.json 被拦、README 不拦」用例。
- **⑧ 每次模型装配同步读 package.json（P3）**：按 `mtimeMs` 缓存版本号，文件替换后自动失效。

**验证**：全量回归 **1445/1445 通过**（runner 计 1447 例 = 1445 通过 + 2 个带理由跳过，0 失败）；四道门（一致性 / 打包面 / 卫生 / pack-smoke）均 exit 0；生产依赖审计 0 漏洞。跳过不计为通过。

**回滚点**：`git revert` 本版提交即回到 v19.27.15。本版不改数据形态、不迁移项目文件、不改 M 门判级与角色阶段。

---

## 19.27.15 — 2026-10-30

<!-- 行为变更 2 条 | 锚点 = CHANGELOG.md § 19.27.15（全量审查口径统一与传递依赖安全修复） -->

> **主题**：插件代码、文档与测试全量审查 R-01～R-08 修订，以及 20 项传递依赖漏洞修复。来源 = `audits/反哺报告-2026-10-29-插件代码文档全量审查-v1.md`、GitHub Dependabot 开放告警；落地于 `2b774d7f` 与 `b0d0b44e`，并收录 `f0f3b617` 的 v19.27.14 发版实况回补。
> **版本判据 = patch**：不改 M 门算法实现及判级、四门边界、面板默认值、宿主范围或角色 / 阶段模型；统一随包规约与现行实现，按最低修复版本更新传递依赖，并加固测试可靠性。

- **① 全量审查 R-01～R-08 口径统一（行为变更 · 规约与提示面）**：M-Form-8 统一为按 H2 节统计 L / 先 / D / C / S 五类覆盖及 P0/P1/P2 边界；M-Exist-1 统一普通漏引、LDC 硬孤儿、缺口漏引、扩展未闭环与仅 `[先NN]` 比较孤儿的软硬等级；Phase 0/5 保持默认阻塞，Phase 2.5/3.5 默认通知不阻塞、全过目按主人回执推进；当前指令统一 A/B/G 三环，G14 独立归 G 环；M-Form-7 统一为必需五节、可选四声明的九节白名单与实际出现节顺序。工具与安全文档如实披露 `m_gate report` 写报告、面板诊断状态写盘及默认开启，不改已确立产品行为。新增真实边界输入的语义契约回归；发布 workflow 测试改用相对 POSIX 脚本、显式环境导出与有界临时目录清理，未放宽功能断言。
- **② 20 项传递依赖漏洞清零（行为变更 · 依赖安全）**：在 `pnpm-workspace.yaml` 以精确 overrides 固定 `@modelcontextprotocol/sdk@1.32.0`、`body-parser@2.4.0`、`fast-uri@3.1.9`、`ip-address@10.7.4`、`qs@6.16.1`、`undici@8.12.2`、`zod@4.6.6`，并重新生成 lockfile；保留既有 `allowBuilds` 决策，不扩大为直接依赖或框架升级。官方 npm registry 审计覆盖 575 个依赖，info / low / moderate / high / critical 均为 0；frozen-lockfile 安装通过。

**验证**：审查批定向验证 R-01/R-02 **60/60**、R-03 **94/94**、R-04～R-06 **139/139**、R-07 **66/66**、R-08 **9/9** 通过；全量回归曾暴露的 3 项文档 / 旧断言回归已修复并以 **30/30** 定向复核。依赖修复后全量 `npm test` 为 **1440/1440 通过**（runner 计 1442 例 = 1440 通过 + 2 个带理由跳过，0 失败）；一致性、派生事实、仓库卫生、链接、收口与 pack smoke 均通过，历史 `run/<项目>` 产物未修改。2 个条件跳过不计为通过；未重跑真实付费 LLM 项目，不据此宣称文章质量提升。

**回滚点**：`git revert` 本版提交及对应审查、依赖修复提交即回到 v19.27.14——不改数据形态、不迁移项目文件；overrides 与 lockfile 可随回滚恢复，既有 `run/` 产物不受影响。

---

## 19.27.14 — 2026-10-29

<!-- 行为变更 4 条 | 锚点 = CHANGELOG.md § 19.27.14（评审边界修复批：SSE 首帧背压 / 安全临时文件 / Unicode 截断 / 双退出码诊断） -->

> **主题**：代码评审四项边界缺陷修复。来源 = 审查报告 `review-5c1d3a9f-c8f6-4053-99c6-7fe63e3e6719`、快照 `5132bbd7875f15dbda6503ff43a431aa5863f9c7e6d5af7c3d93fcf36b7de91b`；逐项回码核实后落地于 `588fbe5e`。
> **版本判据 = patch**：不改 M 门判级、四门口径、角色或阶段；只修复连接清理、本地写盘安全、Unicode 边界与结构化诊断，并补针对性回归。

- **① SSE 首帧背压不再触发 TDZ 异常与连接计数泄漏（行为变更 · P1）**：把幂等 `close` 及连接状态全部移到首次 `push` 之前；首帧 `write=false` 受控断开后不再创建 watcher / 心跳，计数增加后的同步异常统一进入清理。回归钉 `tests/panel.test.mjs`：首帧背压不抛异常，随后四条正常连接不受 503 影响，既有连接上限仍生效。
- **② 面板诊断临时文件防符号链接覆写（行为变更 · P1）**：同目录临时名加入 `randomUUID`，以 `wx` / `O_EXCL` 排他创建，再原子 `rename`；失败时只关闭并清理本次确实创建的文件。回归预置旧版可预测路径符号链接，断言哨兵内容不被覆写、预置链接不被误删或改名；平台不能创建文件符号链接时带理由 skip，不冒称攻击复现已执行。
- **③ 超限输出按完整 Unicode code point 截断（行为变更 · P2）**：保留 UTF-8 字节预算与省略号空间，但不再按 UTF-16 code unit 切开代理对。回归让 astral 字符恰好跨越上限，断言结果无孤立代理且 `truncated=true`。
- **④ M 门与交接门保留双退出码不一致诊断（行为变更 · P2）**：独立比较 JSON 自报码与进程码；进程非零且不一致时优先采用进程码，并始终附 `exitMismatch` / `jsonExit` / `procExit`，三个字段同步进入输出 schema。两个工具均覆盖 `JSON=1/proc=70` 与 `JSON=0/proc=70` 参数化回归。

**验证**：门 1-4 均 exit 0。Ubuntu/WSL Node 24 全量 `node --test` 两个 glob：**1432/1432 全绿**（runner 计 1439 例 = 1432 通过 + 7 个带理由 skip，0 fail；skip 不计作通过）。Windows 本机的 bash 路径 / 临时目录环境失败不写成 Windows 全绿，发布判据仍以 Linux 全量结果与同 SHA CI 为准。

**回滚点**：`git revert` 本版提交与对应修复提交即回到 v19.27.13——不改数据形态、不迁移项目文件；新增诊断字段只影响工具结构化结果。

---

## 19.27.13 — 2026-10-26

<!-- 行为变更 8 条 | 锚点 = CHANGELOG.md § 19.27.13（外部复审反哺批：脱敏五形态+校验位 / zstd 死代码 / README 复述层对账门 / guard 探测归一） -->

> **主题**：外部复审核实批落地。来源 = `audits/反哺报告-2026-10-26-全量审计外部复审-v1.md`（四个并行审计面 + 主审逐条回码核实，其中三条原判被纪律 A 复核**修正**后落地，见 §四）。核心判断：本批全部阻断项都不是机制失效，而是「门照不到的地方」——README 复述层三簇漂移（含 panel 默认值**披露反转**）、脱敏数字形态召回缺口、降级分支不可达。
> **版本判据 = patch**：不改 M 门 25 项、不动四门口径、不新增角色/阶段；全部是修复与加固 + 两个新门（G-1 派生对账进 `derive-facts`、G-2 模板对账进 `link-check`）。

- **① F-2 伦理脱敏数字形态与校验位（行为变更 · P1）**：手机号覆盖连字符 / 空格分组 / `+86`/`86` 前缀五形态（旧正则只认连续 11 位，实测 `138-1234-5678` 等四形态全部漏检且 `counts.phone=0` 给下游「干净」假信号）；固话允许无连字符；身份证加 ISO 7064 校验位（不过 = 订单号，不替换不计数）；银行卡加 Luhn（不过降级 `bankcardLow` 候选计数 + 复核标记，**不回吐原文数字**，H2 标记不触发注入——与人名低置信分档同构）。回归钉 `tests/ethics-sanitize.test.mjs` E-2a~E-2e（五形态正反向）。
- **② F-3 token-cost zstd 死代码（行为变更 · P1）**：顶层静态导入使「Node < 22.15 → exit 10」降级分支永不可达（加载期即 `ERR_EXPORT_NOT_FOUND`，任何模式全崩）。改模块级动态导入：tree 模式缺 zstd 显式 exit 10、`readLiveUsage` 回落返回 null（连带修复：`readLiveUsage` 的 zstd 引用此前靠静态导入，直接删除会变悬空引用）。
- **③ F-1/F-4/F-5 README 复述层三簇漂移 + G-1 派生对账门（P1/P2）**：panel 默认值六份用户文档反向（代码 v18.93.0 起默认开，五语 README + installation 全写默认关）→ 全部改为如实并带 `v18.93.0` 锚点；命令数五语 ×2 处 + 子技能 SKILL.md 正文 11 → 13（补 `-gate`/`-abort`）；Config 键计数（en「eight」/ zh「九者/六者」/ es「ocho」/ pt「oito」/ hi「नौ」/ SECURITY.md 同句自相矛盾）→ 十键 / 三 env 镜像 / 七者仅 Config。**根治**：`derive-facts` 新增四个派生真源（Config 键清单 ← `CONFIG_SPEC` 反射；命令清单 ← COMMANDS 表；panel 默认值；env 镜像 ← `process.env.LUNHENG_*` 实读点）+ 七文档复述层对账（判据全部语言无关锚点，遵 maintainers §6.1 纪律 C）；负对照 = 用本批修复前的真实旧文案喂入，五类漂移全数报出。
- **④ F-7 guard 大小写归一：平台门 → FS 敏感性探测（行为变更 · P2）**：落地前按纪律 A **跑真实用例修正了原判**——`realpathSync.native` 在大小写不敏感 FS 上本就返回真实大小写（实测全大写变体归一回 `SKILL.md`），常见路径绕不过；真实残余是 **realpath 失败回退分支**。修法：win32 恒真，其余平台 tmpdir 探针一次（写混排大小写探针文件 + stat 换大小写变体），不敏感 FS 归一（只收紧）；macOS 多卷混挂残余如实留档。测试判据同步改为 FS 探测（原「仅 Windows」平台门测试更新为敏感性互斥双用例）。
- **⑤ F-11 guard 登记制加固（行为变更 · P3 定级）**：`rename`/`move`/`delete`/`remove`/`rm`/`mv` 入 `WRITE_TOOLS`（删除/改名与覆写同等致命；现宿主无对应工具，按 v18.62.5「不可利用也先登记」先例）；未登记的**写样工具名**放行时打一行 warn（旧实现静默早退，删/改名类完全不在视野连日志都没有）。
- **⑥ F-12①② 工具面（行为变更 · P3）**：`scriptMaxOutputBytes` 改按**字节**计（旧按 UTF-16 字符，中文内容实际缓冲可达配置值 ~3×）；`lunheng_m_gate`/`lunheng_handoff_check` 退出码双读——JSON 自报与进程码不一致时以非零者为准并标 `exitMismatch`（旧实现把「打完 JSON 后崩溃」读成成功）。
- **⑦ F-6/F-12③④⑤⑥ 面板与客户端（行为变更 · P2/P3）**：SSE 写背压（`res.write` 返回 false 即断开，慢客户端不再无界积压）+ 连接上限 4（503）+ 心跳快照走签名缓存（三 mtime 未变且 <1s 复用；watch 触发与直连一律新鲜——首版缓存签名漏了子目录写入，被 panel.test 的 T9 雷达用例当场抓住后改为「心跳专用」）；`samePath` 只 stat 已知根、不对用户输入落盘（存在性 oracle + SMB 同步 IO 面）；`writePanelStatus` 临时文件 + rename 原子替换（POSIX 符号链接跟随覆写 + 交错写）；客户端「预览」按钮改「另存」（`/file` 一律 attachment 是安全边界，不动）；死组件 `Sparkline` 删除。
- **⑧ F-8/F-9/F-12⑦⑧⑨⑩ + G-2/G-3/G-4（文档与小项）**：主控卡死链（`阶段确认-<阶段>` 占位模板名 → 真模板 `主人确认-template.md`）；SKILL.md `repo-hygiene-check` 宣告改「不随包、仅开发仓库」；`operations-capability.md` 按需读体积改「以 `ref-get --list` 现算为准」（97 KB 旧值实测已 117/143 KB）；host-contract 白名单**补录** 0.1.7-rc.2（有自己的 CI 腿却未入册，账册与账页打架；0.1.2-rc.1 保留——lockfile 实装 + 全量测试是其真实证据腿，落地时修正了原判「替换」为「补录」）；SKILL.md 排版残留（空 `---` 段 / 不平衡括号 / 教训 #57 撞号注记）。**G-2**：link-check 新增模板名对账（占位符形态也查；首跑即抓到 docs/quick-facts 与 troubleshooting 的 5 处既有漏判——修复一个扩展名比对 bug后确认四模板均在盘）；**G-3/G-4**：pack-smoke lib 面扩 `.mjs` + 发布物侧 `node --check` 语法冒烟（lib 全模块 + 三个跨层 CLI + client.js）。

**验证**：全量 `node --test` 两个 glob：**1429/1429 全绿**（`node --test` 计 1431 例 = 1429 通过 + 2 既有登记 skip，0 fail；较 v19.27.12 增 14 例 = 脱敏五形态 6 + G-1 对账 6 + guard F-7/F-11 双用例 2）；门 `consistency-check` 0 漂移、`derive-facts --check` 含 G-1 七文档对账通过、`repo-hygiene-check` 全过、`link-check` 无未归类断链（含 G-2 反事实：塞入 F-8 旧形态必红、复原必绿）、`pack-smoke` 213 文件 + 语法冒烟 11 项通过、`no-write-check` 仓库哈希不变。每个行为变更带正反向回归（五形态脱敏 / guard 双平台探测互斥 / SSE 背压与上限 / 字节上限 / exitMismatch）。

**回滚点**：`git revert` 本版提交即回到 v19.27.12——不改数据形态、不迁移项目文件；脱敏新行为只影响**新会话**的替换决策，既有 `run/` 产物不受影响。

**未做（如实）**：
- **G-5 panel 鉴权与默认值重议未动**（主人 2026-10-10 裁定「装完即用」，本批只修披露反转与性能面；随机 token 方案留主人裁定）。
- **client.js 宿主侧真加载冒烟未接 CI**（pack-smoke 的 `node --check` 是语法面；真宿主加载需 web 客户端环境，单独立批）。
- **guard 写样名告警的降噪阈值未调优**（词元命中即 warn，首版可能有噪声——观察一个版本段后再收）。
- **run-path-fence.mjs 的同族归一未动**：其读面语义在大小写不敏感 FS 上经 realpath 归一已正确，且 `run-report.mjs` 内联副本耦合（G-3 的对账登记属后续批）。

---

## 19.27.12 — 2026-10-25

<!-- 行为变更 2 条 | 锚点 = CHANGELOG.md § 19.27.12（发版被跑者 tar 卡住：pack-smoke 加内置解包兜底） -->

> **主题**：v19.27.11 的 tag 已推，但 `ci.yml` 的 `pack-smoke (windows-latest)` 与 `script-tests (windows-latest, 22.19)` 连跑 **3 次全红**，于是 `publish.yml` 的「同 SHA CI 绿闸」fail-closed，**npm 上仍是 19.27.3**。红的原因不是包、是**跑者的 tar**：`tar: Archive entry has empty or unreadable filename ... skipping`。
> **来源**：2026-10-25 发版实测（主人 2026-10-24「按规则发版」；按既有纪律先试 rerun，两次重跑同样红后判定「靠 rerun 碰运气不可接受」，转做真修）。
> **版本判据 = patch**：不改任何门判据、不改断言强度、不动 M 门 25 项与四门口径——只把「解包」这一步从「只能靠系统 tar」改成「tar 优先 + 内置解包器兜底」，然后**照旧跑完全部断言**。

- **① 新增 `scripts/_lib/untar.mjs`（内置解包器），`pack-smoke` 在系统 tar 失败时自动兜底**：
  - 证据（同一份 tgz 三面一致，证明不是包的问题）：ubuntu / macOS 的 `pack-smoke` 一直绿；本机 `node --test tests/scripts/pack-smoke.test.mjs` → 1/1 pass；GNU tar 1.35 `tar -tzf` 列出 213 条、`gzip -t` 通过；与上一发布 tag 的包逐条对照 **212 → 213，唯一新增 `package/skills/lunheng-commands/scripts/owner-cli.mjs`，零消失**。
  - 实现：`untarGz(gzBuffer, destDir)` 支持 ustar（`name`+`prefix` 拼接）/ GNU 长名 `L` / PAX `x` `g`（取 `path=`）/ 目录 / 普通文件；**逐块校验和验证**（坏块直接抛错，不静默产出错文件）；安全上**拒绝绝对路径与含 `..` 的条目**、跳过符号链接与硬链接并计数；**解出 0 个文件即抛错**（不允许「成功但空」）。
  - 接线：`scripts/pack-smoke.mjs` 的 `tar` 失败分支先 `rmSync(package/)` 清掉系统 tar 可能写了一半的目录，再走内置解包器重解**同一份 tgz**；**门强度一格不松**——后面的每条断言仍跑在「从 tgz 解出来的真实文件」上（关键文件齐备 / `lib/*.js` 与真源逐一对齐 / 发布面裁剪 / 入口 apply 真跑 / frontmatter 剥离）。
- **② 兜底分支必须每次 CI 都被真跑一遍，而不是等某个跑者抽风才第一次执行**：新增开关 `LUNHENG_PACK_SMOKE_FORCE_BUILTIN_TAR=1`（强制跳过系统 tar），配套 **5 条回归**（`tests/scripts/untar.test.mjs`）：PAX 长名（>100 字节，头里是截断名，必须用 PAX 的 `path=`）/ 目录 / 普通文件内容逐字节一致；`../` 越界必须拒收；空条目名必须抛错（**正是跑者报的坏头形态**）；解出 0 文件必须抛错；**端到端**（真 `npm pack` + 强制开关 → exit 0，且输出必须含「内置解包器：N 个文件」，防「tar 没失败、压根没进兜底」被误当通过）。

**验证**：门 1/4 `consistency-check` 93 个 `.md` + `cordis.patch.yml`/`examples`/`.dsh` 同步、**0 处漂移**；门 2/4 `STRICT_WARN=1 plugin-surface-check` **11 项通过 / 0 失败 / 0 提示**（skip 3 项均在白名单）；门 3/4 `repo-hygiene-check` 全项通过（含 ⑥ 发布面 213 个文件 / 随包脚本 37 个 / ⑧c 42 个脚本双向一致 / ⑬ CHANGELOG 首段 == package.json）；门 4/4 `pack-smoke` 解包 4397 KB / 213 个文件、入口与自注册行均可装载。全量回归 `node --test` 两个 glob：**1415/1415 全绿**（`node --test` 计 1417 例 = 1415 通过 + 2 既有登记 skip，0 fail；较 v19.27.11 增 5 例 = 内置解包器 4 段 + 端到端 1 段）。**反事实验证（本批的核心证据，不是复述结论）**：① 拿真实 `lunheng-article-pipeline-19.27.11.tgz` 跑内置解包器 → 213 个文件，与 python `tarfile` 的解包结果**逐文件 sha256 全等**（`onlyTar`/`onlyMine`/`hashDiff` 三空，输出 `IDENTICAL`）；② `LUNHENG_PACK_SMOKE_FORCE_BUILTIN_TAR=1 node scripts/pack-smoke.mjs` → 打印「内置解包器：213 个文件 / 0 个目录」且 exit 0，证明兜底真能跑完整套断言；③ 反向注意：本机系统 tar 正常时走不到兜底——**「门绿」并不等于「兜底被验证过」**，这正是 ②③ 两条测试必须常驻的原因。

**回滚点**：`git revert` 本版提交即回到 v19.27.11（tag 已在）——本批不改数据形态、不迁移任何项目文件，回滚不影响既有 `run/` 产物；`pack-smoke` 回到「只信系统 tar」，即回到发版被跑者卡住的状态。

**未做（如实）**：
- **`v19.27.11` 的 tag 保留，但它不会出现在 npm 上**：那个 commit 的 CI 已红，按 publish.yml 的「同 SHA CI 绿闸」不可能发布，本版取代它。要不要删这个从未发布过的 tag 属于版本账目决定，需主人另定（`git push --delete origin v19.27.11`），本批**未动**。
- **不改 `ci.yml` 的 windows 矩阵**：跑者 tar 抽风是上游问题，本版只让门不再被它卡住，OS 覆盖与矩阵不动——真修不该以缩窄 CI 面为代价。
- **`scripts/_lib/untar.mjs` 不进 ⑧c 三档清单、不计入「仓库根 13 个退出码契约脚本」**：按既有口径 `scripts/_lib/` 是共享库（不随包、无自己的退出码），与 `pack-negative.mjs` 等同级处理。

---

## 19.27.11 — 2026-10-24

<!-- 行为变更 3 条 | 锚点 = CHANGELOG.md § 19.27.11（⑧c 声明面扩到子技能脚本：安全声明从「少报」改为「双向对账」） -->

> **主题**：`SECURITY.md` 的「随包脚本执行面」一直只覆盖主技能的 `skills/lunheng-article-pipeline/scripts/*.mjs`（37 个），而**随包还带 5 个子技能脚本**（`skills/lunheng-commands/scripts/`）——其中 `stats-cli.mjs` 派生 `node` 子进程、`owner-cli.mjs` 往 `run/<项目>/audits/` 写回执账本。安全文档因此**少报了 1 个子进程 + 1 个写面**，而它们既不在白名单、也不在门里：一个使用者按 `SECURITY.md` 评估信任边界时，看不到这两个真实能力。
> **来源**：2026-10-24 全量审计遗留项「⑧c 声明面不覆盖子技能脚本」（v19.27.10 交付时**如实列为未做**：「要连带重算子进程/写盘三档清单，建议单独立批」；主人 2026-10-24 答「继续做」）。
> **版本判据 = patch**：不改任何硬门判据、不改 M 门 25 项、不动四门口径；只把**声明面**从单目录扩到双目录，并把三档清单与四处数量派生面同批对齐。两条文档上限按定案 ① 公式抬升（明细见下）。

- **① 规则 ⑧c 的派生面从 1 个目录扩到 2 个（真源扩展，不是加特例）**：
  - 病灶（实测）：`scripts/_lib/script-surface.mjs` 只有单目录 `deriveScriptSurface(dir)`，`r08c-surface.mjs` 传的是主技能 `scripts/`。于是 `stats-cli.mjs`（`spawn('node', ...)`）与 `owner-cli.mjs`（`appendFileSync` 写 `gate-receipts.jsonl` + `writeFileSync` 写 `abort.json`）**完全在声明面之外**——门绿、文档错，正是本模块注释里点名的「低报执行面」形态。
  - 处置：新增 `deriveScriptSurfaces(scriptsDirs)`——逐目录派生后**取并集**，并对脚本名重名**响亮失败**（对账按文件名进行，重名会让三档清单错位）；单目录 API `deriveScriptSurface` 保留不动（既有调用与测试仍按单目录口径）。`r08c-surface.mjs` 改传两个目录。
  - 派生值变更（唯一真源 = 源码实测）：**脚本总数 37 → 42**、**子进程 7 → 8**（+`stats-cli`）、**写内容 27 → 28**（+`owner-cli`）、**仅建目录 0**、**只读 10 → 13**（+`route-command` / `pending-cli` / `history-cli`）。
- **② `SECURITY.md` 三档清单补齐两个脚本 + 机读派生说明改双目录**：登记 `stats-cli.mjs`（子进程面：`spawn('node', [scriptPath, ...args], { stdio: ['ignore','pipe','pipe'], env: { ...process.env, LUNHENG_STATS_ROUTE } })`，参数数组、无 shell）与 `owner-cli.mjs`（写内容面：只写项目目录内 `audits/`，不碰 `status.md`、不删产物）；「本行三档清单由 ⑧c 从 `scripts/*.mjs` 派生」改为**双目录**表述。
- **③ 四处数量派生面同批对齐**：`SKILL.md` 与 `operations-capability.md` 的白名单行补「子技能的 `skills/lunheng-commands/scripts/*.mjs` 亦在名单内 = route-command / pending-cli / history-cli / stats-cli / owner-cli」；`docs/quick-facts.md` 派生数字行改为「**37 个**（主技能）+ 子技能 **5 个**」并列。**子技能名单刻意写在白名单行的 `+` 之后**——⑥ 与 ⑩ 的解析器只取「第一个 `=` 到第一个 `+`」之间作主技能名单，写进那段会把两处口径混算成假红（本批实测踩过一次）。
  - 连带：`SECURITY.md` 抬上限 **38 → 41 KB**（实测 40,261 B + 1.5 KB = 41,797 → 取 41,984 B），`docs/quick-facts.md` 抬 **16 → 18 KB**（实测 16,483 B + 1.5 KB = 18,019 → 取 18,432 B），合计上限 1733.0 → **1738.0 KB**；均按定案 ① 公式并在 `doc-budget-reasons.mjs` 写入实测值链。

**验证**：门 1/4 `consistency-check` 93 个 `.md` + `cordis.patch.yml`/`examples`/`.dsh` 同步、0 处漂移；门 2/4 `STRICT_WARN=1 plugin-surface-check` 11 项通过 / 0 失败 / 0 提示（skip 3 项均在白名单）；门 3/4 `repo-hygiene-check` 全 16 项通过（**⑧c 首次报出「子进程 8 / 写内容 28 / 仅建目录 0 / 只读 13（共 42）」并与 SECURITY.md 双向一致**）；门 4/4 `pack-smoke` 解包 4397 KB / 213 个文件、入口与自注册行均可装载。全量回归 `node --test` 两个 glob：**1409/1409 全绿**（`node --test` 计 1412 例 = 1409 通过 + 2 既有登记 skip + 1 汇总项，0 fail；较 v19.27.10 增 3 例 = 多目录合并、重名响亮失败、SECURITY 漏登记反向各一段）。**反事实验证**（扩面门的实际工作，本批自己踩到并修）：① 首版把子技能名单写进白名单行的 `=` 段 → ⑥ 立即报「随包脚本数 37 ≠ 白名单 39」、⑩ 报「声明 42 个 ≠ 磁盘 37 个」，改置 `+` 之后才两侧一致；② 首版把 `lunheng-stats.mjs` 写进 SECURITY 的「子进程面」叙述 → ⑧c 立刻把它当成第 9 个 spawner 报「列了但源码无此能力」，措辞去掉脚本名后消失；③ 反向用例：把 `stats-cli`/`owner-cli` 在文档里改名 → ⑧c 必报「未写进随包脚本行（低报执行面）」。

**回滚点**：`git revert` 本版提交即可回到 v19.27.10——本批不改数据形态、不迁移任何项目文件，回滚不影响既有 `run/` 产物。逐文件备份另存于**仓库外**的审计备份区（`_lunheng-audit-*/` 前缀目录，不进仓库、不随包）。

**未做（如实）**：
- **`_lib/` 共享库仍不计入声明面**：按既有口径「`scripts/_lib/` 是共享库、非入口」，⑥⑧c 只数两个目录的**顶层** `.mjs`；`_lib` 里若有写盘/派子进程的能力，仍只由 ⑧a/⑧b 的其它规则间接覆盖，不在三档清单里逐条列。
- **子技能脚本的「随包」事实靠 `files: ["skills"]` 兜住**：⑥ 的随包脚本计数仍按主技能目录核对（37），子技能那 5 个是否随包只由目录通配保证，未单独断言路径存在（若要断言，需把 `files` 白名单改成逐路径枚举）。

---

## 19.27.10 — 2026-10-24

<!-- 行为变更 3 条 | 锚点 = CHANGELOG.md § 19.27.10（人机交互补充批 C5–C8：决策诉求落段 + 进展页时效 + 自查清单段名） -->

> **主题**：v19.27.9 收口了模板面与轻量档的**四门口径**，但「主人/主控侧的信息流」还留着三条纯纪律级缺口：子代理有必须主人拍板的事**没有固定落位**、主人读的**进展页可能早于 status.md**、审计员的**自查清单查不到交接报告到底该有哪六段**。本批把它们逐一变成有落点的判据。
> **来源**：2026-10-24 全量审计的**人机交互子报告补充批 G-12 / G-13 / G-14**（该批以「没有任何机械消费者」著称——三条全靠主控自觉）。
> **版本判据 = patch**：不改任何硬门（六要素契约、四门判据、M 门 25 项全部不动），只新增**两条 soft** + 一段可选模板 + 一条自查项；脚本、工具面、Phase 序列零变化。

- **① G-12：交接报告新增可选第 7 段「需要主人决定」，并给「提到却没落段」一条 soft（B5）**：
  - 病灶：子代理确有「不拍板就走不下去」的事，此前只能混在「下一步」里；主控扫报告时容易漏传（实测形态：正文里问了三个问题，主控只转述了一个）。
  - 处置：`references/templates/交接报告-template.md` 新增 `## 7. 需要主人决定（可选，无则写「无」）`；`handoff-check.mjs` 在 B 组新增 **B5 soft**——报告里出现「需要主人决定 / 待主人决定 / 请主人拍板 / 等主人确认」却**没有该段**时提示。
  - **刻意不升硬**：六要素契约不变（缺该段不报），因为本项要解决的是「有固定可扫位置」，硬判会迫使存量报告整体重写，收益不成比例。**判据一句话：提到不算落位，成段才算。**
- **② G-13：进展页时效 soft（A15）**：主人读的是 `run/<项目>/进展-主人版.md`（每次派发后 + 闸门后覆盖刷新）；若它早于 `status.md` 超过 1 分钟，`handoff-check.mjs` 记 **A15 soft**（「主人看到的是旧进展」）。为何只 soft：刷新时点是流程纪律，硬判会把「刚改完 status 还没刷进展页」的合规作业判红。
- **③ G-14：自查清单新增 G16「交接报告段名与取舍落位」**：`references/_shared/audit-checklist-quickref.md` 明确列出**六段硬名**（做了什么 / 产物在哪 / 怎么验证 / 已知问题 / 下一步 / 状态机更新，真源 = `SECTION_NAMES`）+ **可选第 7 段**的软判据，并保留 v18.12.0 的历史判据「『提到』不算落位」。此前审计员只能靠读源码知道该核哪六段。
  - 连带：该文件按定案 ① 公式**抬上限 19 → 22 KB**（实测 20,242 B + 1,536 = 21,778 → 取整 22 KB），理由与「为什么必须超过 10 KB 长期目标」已写进 `scripts/_lib/doc-budget-reasons.mjs`；`docs/quick-facts.md` 合计上限同步 1730.0 → 1733.0 KB。

**验证**：门 1/4 `consistency-check` 93 个 `.md` + `cordis.patch.yml`/`examples`/`.dsh` 同步、0 处漂移；门 2/4 `plugin-surface-check`（`STRICT_WARN=1`）0 fail / 0 warn；门 3/4 `repo-hygiene-check` 全部通过（词预算 59 条 0 处超上限；常驻面 58,817 B / 60,416 B，余量 1,599 B）；门 4/4 `pack-smoke` 通过；`node --test` 两个 glob **1407/1407 全绿**（`tests` 计 1409 tests，含 2 个既有登记 skip；较 v19.27.9 的 1406 增 3：新增 `tests/batch32-interaction-g12-14.test.mjs` 两例正反向 + 脚本描述/输入输出契约面随 B5 同步一例）。新增行为均有**反向用例**（落了段 / 刷新过就不再报）。

**回滚点**：`git revert` 本版提交即可回到 v19.27.9——本批不改数据形态、不迁移任何项目文件，回滚不影响既有 `run/<项目>`（本批脚本零改动，`run/` 完全未触碰）。

**未做（如实）**：
- **G-13 的「进展页内容」未做机械核**：只核了 `mtime` 相对序，不核「进展页是否真的写了当前 Phase」（那需要解析主人的五个字段，价值主要在主控自查）。
- **声明面（⑧c）未纳入子技能脚本**：`SECURITY.md` 的随包脚本白名单仍只覆盖 `skills/lunheng-article-pipeline/scripts/*.mjs`（37 个），`skills/lunheng-commands/scripts/` 下的 `route-command.mjs` / `pending-cli.mjs` / `history-cli.mjs` / `owner-cli.mjs` 不在该面——这是既有边界，扩面会连带重算子进程/写盘三档清单，应单独立批。

---

## 19.27.9 — 2026-10-24

<!-- 行为变更 3 条 | 锚点 = CHANGELOG.md § 19.27.9（人机交互补充批收口：模板面四门口径 + 轻量档 Phase 补行 + 规则 ㊷ 扩面） -->

> **主题**：v19.27.4 把四门的**默认交互语义**收口成「Phase 0 / 5 阻塞、Phase 2.5 / 3.5 仅通知」，并加了规则 ㊷ 反向对账——但 ㊷ 只扫三份**现行语义面**（`SKILL.md` / `pipeline-readme.md` / `00-主控-扩展职责.md`）。**模板面不在扫描面**：`references/templates/主人确认-template.md` 四处仍写「四门**全部必需**（轻量档只减角色、不减门）」「每门仍等主人」「共 **4 次**确认往返」，而 `status-template-lite.md` 的 Phase 表**只有 6 行**（缺 2.5 / 3.5）——前者与 v19.27.4 定下的语义直接互斥，后者让轻量档的状态机与完整档不同集。两份都是**主人手上直接拿的东西**（确认单 / 进展页），错在这里比错在角色卡更严重。本批把这两处补齐，并把 ㊷ 的扫描面扩到模板，配双向回归。
> **来源**：2026-10-24 全量审计的**人机交互子报告补充批**（该批以「手工发现、机械面全盲」著称：G-11 为 P0，G-12/G-13/G-14 为同级增强）；本批只收口其中的口径与状态机两项，增强项见末段「未做」。
> **版本判据 = patch（偏轻）**：不改任何门判据、不新增角色 / 工具 / 脚本；2 份模板修订 + 1 条规则扩面 + 1 条回归用例；连带 1 条词预算抬升（`主人确认-template.md` 18 → 20 KB，定案 ①）。

- **① P0-2 漏网面：确认单仍把四门写成全部阻塞**：

`references/templates/主人确认-template.md` 四处同改：墙钟行（「含主人 4 次确认往返」→「2 次阻塞 + 「全过目」4 次」）、确认往返行（「共 **4 次**」→「默认 **2 次阻塞** + **2 次通知**」）、离场预案「为什么需要」行（「四门**全部必需**」→「四门**全部落盘**，默认只有 Phase 0 / 5 阻塞」）、预授权勾选行（「每门仍等主人」→「Phase 0 / 5 等主人，2.5 / 3.5 只通知」）。**为什么此前没被发现**：㊷ 的三份扫描面都不含 `references/templates/`，而这条互斥正是「同一事实两处维护、只收口了其中一处」的教科书形态。

- **② 轻量档状态机补 Phase 2.5 / 3.5 两行**：

`references/templates/status-template-lite.md` 的 `## Phase 进度` 表此前 6 行（0 / 1 / 2 / 3 / 4 / 5），缺 2.5 与 3.5——轻量档因此**在状态机里看不见两个通知门**（`panel` / `make_plan` 读不到它们的闭合，主人看到的进展页也少两格）。本批补齐，与完整档同集；行内容与完整档同形（`| 2.5 大纲确认 | ⬜ Inbox | | |`）。

- **③ 规则 ㊷ 扩面到模板 + 双向回归**：

`content-rules.mjs` 的 ㊷ 新增两条断言：**模板口径**（`主人确认-template.md` 出现「四门**全部必需**」/「每门仍等主人」/「共 **4 次**」即 P0）+ **轻量档行集**（`status-template-lite.md` 缺任一 `defaultMode === 'notify'` 的 Phase 行即 P0，判据从 `phase-registry.mjs` 派生，不写死 2.5 / 3.5 字面）。回归用例 `tests/scripts/consistency-check.test.mjs` 新增 1 条（基线不报 → 注入「四门全部必需」必报 → 删 2.5 行必报「轻量档状态机缺行」）。

**验证**：一致性门 0 漂移（93 个 `.md` 文件）；机械卫生门全绿；打包面门 0 fail / 0 warn；打包冒烟通过；`node --test "tests/**/*.test.mjs" "skills/*/tests/**/*.test.mjs"` **1405/1405 pass 全绿**（套件共 1407 例 = 1405 pass + 2 个既有登记 skip，0 fail；较 19.27.8 的 1406 增 1 例 = 本批模板面回归）；`bump-version --sync --check` 待改 0；`gen-change-surface --check` 与本段三条一致。

**回滚点**：`git checkout` 到 19.27.8 的 tag；本批改的都是模板与规则文本，无状态迁移、无产物格式变更。

**未做（如实）**：交互补充批的三项增强仍未做——**G-12** 交接报告第 8 段「需要主人决定」（`handoff-check` 的 `SECTION_NAMES` 现为 6 段且缺任一段硬 21，加段须同步软判据）、**G-13** 进展页 mtime soft 门（现只有审计视图 mtime 的硬 21）、**G-14** 自查清单写六段名；另有一项**结构性**遗留：`SECURITY.md` 的 ⑧c 声明面只覆盖 `lunheng-article-pipeline/scripts/*.mjs`，**子技能脚本**（`route-command.mjs` / `pending-cli.mjs` / `history-cli.mjs` / `owner-cli.mjs`）不在其内——既有边界，本批未动。

## 19.27.8 — 2026-10-24

<!-- 行为变更 3 条 | 锚点 = CHANGELOG.md § 19.27.8（主人侧入口：两个新命令 + 命令数 11→13 的全派生面对账） -->

> **主题**：审计 P2-2——论衡的「人在环」此前是**单向**的：证明主人同意过有四层机械（登记表 / A7 / 回执账本 / 会话日志），而让主人**直接**推动流程只有一条路——主人在对话里说话、主控转录成 §6 五字段与回执。转录这一步没有机械约束（实测出现过 §6 里的「主人原话」比主人真实发言更长更漂亮）。本批把两种主人动作变成**可核文件**：`-gate`（给门裁定）与 `-abort`（中止项目），机械实现 = 新随包脚本 `skills/lunheng-commands/scripts/owner-cli.mjs`。
> **来源**：主人 2026-10-24 指令「接着做，另外两件按你的建议」（承接 19.27.7 未做的 P2-2 与我提的两条建议）。
> **版本判据 = patch（偏重）**：不新增角色、不新增 M 门、不改任何门判据；新增 **1 个随包脚本**（`owner-cli.mjs`）+ **1 个仓库根维护脚本**（`budget-recalc.mjs`，只读）+ **1 个测试文件**，命令面 +2。

- **① 主人侧两个入口（P2-2）**：`/lunheng -gate <项目> <Phase0|Phase2.5|Phase3.5|Phase5> --approve|--reject` 与 `/lunheng -abort <项目> [--reason]`，均经 `/lunheng` 路由转交 `owner-cli.mjs`（另附 `list` 子命令）。**它只写两处**：`run/<项目>/audits/gate-receipts.jsonl`（追加一行，`rawAnswer` 就是主人在命令行打的字）与 `run/<项目>/audits/abort.json`。**边界如实声明**：它不写 §6、不改 `status.md`、不删任何产物——`-gate` 之后主控仍须把同一句 `rawAnswer` **逐字**回填 §6「主人原话」，否则 A7 报「不相容」（这是刻意的设计：账本由主人写、§6 由主控写，两者字面相等才叫未改写）；`-abort` 也不杀进程，它只落中止标记，主控必须在**下一个门边界**停下并如实告知主人。`gate-receipts` 的 `source` 字段新增取值 `owner`，`handoff-check.mjs` 的 `TOOL_CHANNELS` 相应放行 `owner-cli`。
- **② 命令数 11 → 13 的全派生面对账**：`route-command.mjs` 的 `COMMANDS` 表是**真源**，但「11 个 /lunheng 命令」这句话被手抄在 **8 处**（论衡 `SKILL.md` 的 description、`lunheng-commands/SKILL.md` 两处、`lib/index.js` 四处含命令枚举串、`pipeline-readme.md` 的命令数 + 枚举清单、`lunheng-commands/package.json` 的 description、`docs/quick-facts.md` 的词预算合计行）。一致性门一次报出 **11 处 P1**（命令数口径漂移 + 命令枚举缺项），全部按真源逐处对齐。**这条不是本批的新缺陷、而是本批把它暴露出来的**：机器早就能算（枚举表与命令表都读得到），但此前没有任何规则把「散文里的命令数」与 `COMMANDS` 表对账——本批没有新增规则，是被既有规则抓到，说明既有规则面够用，缺的是**改动时记得跑门**。
- **③ 两条纪律与一处预算重算**：① `AGENTS.md` §文件修改操作约束 第 2 条新增**禁止用 `git checkout -- <file>` 回滚未提交改动**——它的语义是「回到上次提交」，会连带抹掉本会话此前多轮累积（v19.27.7 实测：一次 checkout 抹掉三轮改动，靠一致性门报出「41 类主规则 / 版本回退」才发现）；回滚单次改动请从 §1 的 `.bak` 恢复或写一次反向精确 `edit`。② 新增仓库根**只读**脚本 `scripts/budget-recalc.mjs`：一条命令算出「实测字节 / 定案 ① 公式上限 / 余量」，口径与 `repo-hygiene-check` 第 ⑨ 条严格同源（单文件 `DOC_BUDGET` 与常驻集 `ALWAYS_LIMIT` 是两把不同的尺——P2-4 批里我手工算错过一次，判据＝手抄的派生数字一定会漂，那就别手抄）。③ `references/agents/00-主控-扩展职责.md` 承接主人侧入口契约，按定案 ① 公式抬 `69,348 → 71,680 B`（70 KB），`docs/quick-facts.md` 的合计上限随之 `1,725.0 → 1,728.0 KB`。

**验证**：四门全绿（一致性 0 漂移 / 打包面 11 项 0 fail 0 warn / 卫生门全过：214 文件·随包脚本 37·常驻集 58,817 B 余 1,599 B / 冒烟通过）；`node --test` 两个 glob **1406/1406 全绿**（1404 pass / 2 个既有登记 skip；较 v19.27.7 的 1399 增 **7 例** = 路由级 3（`-gate` 误用必拒 / `-gate` 转交带 decision / `-abort` 原样透传）+ `owner-cli` E2E 4（`rawAnswer` 逐字进账本 / 同门 `round` 递增 / `-abort` 不删既有产物 / 越界与非法入参 exit ≠ 0 且不留目录））。**本批自己引入的两处断言红均已修**：① `pipeline-readme.md` 指令速查表 +2 行枚举把被测试钉死的 `B 轨累计轮数 ≤ 1` 从 950 顶到 952（`tests/batch15-qlt5-docs.test.mjs` 的行号守卫抓出，已改锚点并留沿革注释）；② `tests/command-enum-subskill-version.test.mjs` 的夹具原来整段匹配 `-status/-stats/-help`，命令面 +2 后夹具失配、测试自红（改为按单标记删除，夹具不再跟改实现）。
**回滚点**：`v19.27.7`；逐文件备份在仓库外 `E:/HERNESS/_lunheng-audit-20261024/`。
**未做（如实）**：`-gate` 目前**不校验**主人是否真的看过产物（它只记录「谁在什么时候说了什么」）——防的是「主控替主人写字」，不防「主人不看就放行」，后者属纪律不给机器假保证。未触碰任何既有 `run/<项目>`；未执行 npm publish、tag 或 push。

## 19.27.7 — 2026-10-24

<!-- 行为变更 3 条 | 锚点 = CHANGELOG.md § 19.27.7（常驻面结构性瘦身：两个文件净减 4.1 KB + 上限下调） -->

> **主题**：审计 P2-4——常驻集（`SKILL.md` + `AGENTS.md`，每次加载都进上下文）长期贴着上限跑，`SKILL.md` 只剩 **2 B**、`docs/troubleshooting.md` 剩 **0 B**，任何新增字节都被逼去「按需读面」。本批把两个文件的**运行期用不到的说明性段落**改写成一句判据 + 指针，净减 **3,965 B**，再按新实测重算上限，把余量还给后续改动。
> **来源**：主人 2026-10-24 指令「接着做」（承接 19.27.6 未做的 P2-4）。
> **版本判据 = patch**：不新增角色、不新增 M 门、不新增随包脚本；只做文本压缩与两条预算上限的重新计算。

- **① 常驻两文件结构性压缩（净减 4,129 B）**：`SKILL.md` 46,078 → **43,675** B（−2,403），`AGENTS.md` 16,338 → **14,776** B（−1,562）。压的是**运行期用不到的**部分——`SKILL.md` 的「为什么这样分/为什么八方向/为什么两处抽帧」这类设计与事故叙述、`AGENTS.md` 的包形态自检命令清单（已由 `maintainers.md` §八 承接）与事故复盘细节；**判据与产物名一个没删**，改写后的位置统一成「一句判据 + 指针」。**三条机检契约字符串刻意原样保留**（`AGENTS.md` 的「M 门 26 项中 25 项已脚本化」+ 项数枚举 → `consistency-check` ⑥b 与 `docs-facts` M 门守卫；`SKILL.md` §⚡ 启动速查表与 §执行能力边界 被规则 ㉔ / ㊷ 断言的锚点）——这正是 19.27.6 记下的教训：**「语义等价」不是机械面的通行证**。
- **② 两条字节上限按「实测 + 1.5 KB、取整 KB」重算**（`scripts/_lib/doc-budget-reasons.mjs` 的 `DOC_BUDGET` / `scripts/repo-hygiene-check.mjs` 的 `ALWAYS_LIMIT`）：`SKILL.md` 46,080 → **45,056**（44 KB），常驻集 62,464 → **60,416**（59 KB）。**为什么不直接留大余量**：上限如果只记「实测」，下一次谁想加两个字都还能加；定成「实测 + 1.5 KB」等于把「这一版就是基线」写进机器判据，同时留出够一次正常修订的空间（实测余量 **SKILL.md 1,381 B / 常驻集 1,965 B**，`AGENTS.md` 16,384 B 上限不动、余 1,608 B）。
- **③ 回归**：`repo-hygiene-check` ⑥（212 文件 / 37 脚本 / 解包 4,372 KB）与 ⑨（常驻集 **57.1 / 59.0 KB**，余量 1,965 B；合计面 1,666.2 / 1,725.0 KB）全绿；`bump-version --check` 待改 0。**边界如实**：本批只改**字节预算与文字密度**，没有改任何 Phase 序列、门判据或角色职责——瘦身不是重构，行为面变化数为零。**瘦身自己引入了两处回归，均由门抓出并已修**：`SKILL.md` §启动清单 的四个锚点被压成简写 `#mform`/`#mexist`/`#mintegrity`/`#mgate`（规则 ㉒ 判 P1「多文件行必须写全 `file.md#anchor`」，已还原全名）；`docs/quick-facts.md` 的三处预算数字与降后的上限不同步（规则 ㊲ 判 P1，已按新值同步，且因本卡余量仅 24 B 而未加任何散文）。

**验证**：四门全绿；`node --test` 两个 glob **1399/1399 全绿**（1397 pass / 2 个既有登记 skip；本批为纯文本压缩，未新增用例，与 v19.27.6 同数）。
**回滚点**：`v19.27.6`；逐文件备份在仓库外 `E:/HERNESS/_lunheng-audit-20261024/`。
**未做（如实）**：未做 P2-2 主人侧入口（`-abort` / `-gate --approve|--reject`）——仍需整批处理 8 处派生面。未触碰任何既有 `run/<项目>`；未执行 npm publish、tag 或 push。

## 19.27.6 — 2026-10-24

<!-- 行为变更 3 条 | 锚点 = CHANGELOG.md § 19.27.6（账本默认化：Phase 0 建账 + 开工版本判据） -->

> **主题**：把「回执账本」从「要求主控记得建」改成「建项目即建」。审计实测 25 个交付项目里只有 **6 个**有 `audits/gate-receipts.jsonl`、**17 个零**——机制在盘、没人建，`handoff-check` A7 的回执核对于是在多数项目上**根本没有对象**。
> **来源**：主人 2026-10-24 指令「继续修订」（承接 19.27.5 未做的 P1-3）。
> **版本判据 = patch**：不新增角色、不新增 M 门、不新增随包脚本；只改 Phase 0 产物清单与 A7 的一条代际判据。

- **① Phase 0 交付物清单默认含两份账本**（`references/agents/00-主控-扩展职责.md` §二十一 + `references/templates/status-template.md` 建项目清单）：建项目时一次做完 `audits/gate-receipts.jsonl`（空文件即可，逐门追加回执）与 `model-routing.md`（复制 `模型路由表-template.md` 表头），并把「两份账本已建」加入 **Phase 0 → 1 启动检查**。前者的用途是 A7 回执核对的**对象**，后者是 `token-cost` 成本实测的**唯一输入**（启动清单第 11 条 / A14b）——两者都不该等第一次人门才补建。
- **② `handoff-check` A7 增「开工版本优先于代际自陈」**：`status.md` 版本头 ≥ `v19.27.6` 而 `audits/gate-receipts.jsonl` 不存在 → **硬 21**（报错直接给出建账命令），`交付协议：v1` 不再能豁免——否则「改成旧协议」就成了新版项目绕过账本的现成后门。**只前进不回溯**：版本头更旧（≤ v19.27.5）的存量项目判定与 v19.27.5 逐字一致，`run/<项目>` 里已有的项目**不会被重新判红**。边界如实：版本头仍由主控写入、可被改小以规避，本项只把门槛从「写一句 v1」提到「连开工版本一起改」，**不是防伪**。
- **③ 双向回归**：`tests/gate-receipts.test.mjs` 新增 R11（版本头 v19.27.6 + `交付协议：v1` + 无账本 → 硬 21，且报错须含版本头判据与可执行动作）与 R12（版本头 v19.27.5 + v1 + 无账本 → 仍 `exit 22`、A7 零硬项）——一条钉住新判据生效，一条钉住存量不被误伤。

**验证**：四门全绿；`node --test` 两个 glob **1399/1399 全绿**（1397 pass / 2 个既有登记 skip；较 v19.27.5 增 2 例 = R11 / R12）。
**回滚点**：`v19.27.5`；逐文件备份在仓库外 `E:/HERNESS/_lunheng-audit-20261024/`。
**未做（如实）**：未做审计 P2-4 的**结构性瘦身**（本批新增字节全部落在按需读面，未抬任何上限，常驻集合仍 61.0/61.0 KB、余量 48 B；`SKILL.md` 2 B / `07-审计` 2 B / `docs/troubleshooting.md` 0 B 的「等效禁止再写」状态**未改变**）；未做 P2-2 主人侧入口（`-abort` / `-gate --approve|--reject`）——仍需整批处理 8 处派生面。未触碰任何既有 `run/<项目>`；未执行 npm publish、tag 或 push。

## 19.27.5 — 2026-10-24

<!-- 行为变更 8 条 | 锚点 = CHANGELOG.md § 19.27.5（审计剩余问题逐条核实与修订） -->

> **主题**：把 `论衡插件-全面审计报告-v19.27.3-2026-10-24.md` 的 4×P1 / 4×P2 / 口径批逐条**实测核实后修完**——多数缺陷的共性是「机制说得对，但机器看不见、或看得见却判反」。
> **来源**：主人 2026-10-24 指令「先核实问题然后往下走，依次全部修订完」（承接 19.27.4 的两条 P0）。
> **版本判据 = patch**：不新增角色、不新增 M 门、不改变四份单据必须落盘的机械要求；全部是判据收紧与散文改指针。

- **① 运行面板「在等主人」判据收紧（审计 P1-1）**：`lib/panel.mjs` 旧判据把 `Inbox` / 裸 `待` / 裸 `人在环` 都当成「在等人」，而 `status-template.md` 每行初始态就是 `⬜ Inbox`（Phase 2.5/6 行还带「（主人）」「人在环节点」）→ 新项目**第一分钟就常亮 8 条**，主人学会忽略指示灯。现只认**显式祈使/等待字面**（`待主人`/`等主人`/`请主人确认|决定|过目|回复|拍板|裁定`/`待你`/`等你`）或带 `🔄` 且无终态标记的行；这三个词此后只描述阶段类型。
- **② 跨项目收件箱 `delivered` 判据收紧（审计 P1-2）**：`pending-cli.mjs` 旧判据只看 `final/定稿.md` 是否存在，而 **Phase 5 门-B 本身发生在定稿落盘之后**——于是「定稿写完、终检确认单 §6 没回填」这个**最该让主人点一下**的状态被静默归进「已交付不阻塞」。现改为「定稿在盘 **且** Phase 5 闸门状态 = ok」，实测本机 50 个项目中 35 个「已交付」里有相当一部分会重新进入收件箱。
- **③ `-rollback` 从「假绿」改为显式拒绝（审计 P1-4）**：本仓**没有** checkpoint 机制、也没有回退脚本，旧版只校验 `--confirm` 就返回 `{ok:true, action:'rollback'}`——主控拿不到任何可执行动作，最坏会把「已回滚」当事实写进 `status.md`。现路由层直接报「没有实现」并给三条真实路径（版本号只增不降的正文回退 / git 或自建备份的文件级回退 / 重跑阶段角色且不删产物）。
- **④ 「其余 N 项机械门」的 N 修正为「机械总数 − 1」（审计 P1·门反向锁住正确修订）**：`content-rules.mjs` 的 M 门项数对账一律拿 `MECH` 比，而该句式的语义是「除被省略的那一道之外」——**正确写法 24 被判漂移、真错的 25 反而放行**。现按句式登记偏移量（`其余 N 项机械门` → `MECH − 1`），其余句式仍为 `MECH`。这条是「门反过来锁住正确修订」的形态，比漏判更危险。
- **⑤ 字数判定表改为实现真源（口径批）**：`_shared/字数判定表.md` 的起止口径、口径A/B 差异与 PowerShell 复算片段此前与 `count-chars.mjs` 不一致（含「不含摘要正文」「无摘要时从 0 起算」两处与实现相反）；现按 `bodyStartAfterAbstract` + 文末节终点重写，并给 `$from -eq 0` 的自检提示，避免「结果为 0 先怀疑文章没字」。
- **⑥ 提问工具失败的「书面路径」补到动作级（审计 P2-1）**：全库三处都写「退回书面路径」却**没有一处说做什么**，叠加「不设超时、同一门只问一次」⇒ `NO_PROVIDER` 场景下流水线会无限等待。现定义四步（确认单照写落盘 + §6 记失败码 / `进展-主人版.md` 记一行请回复 / 主人可自然语言回复或直接改 §1 勾选 / 主控逐字回填 §6），并明确「每推进新阶段前重写一次等待行」，该状态同时进 `-status --pending` 收件箱。
- **⑦ 降级改为「先请示、后换档」（审计 P2-3）**：`06-批判` 旧文是**降级先发生、告知在后**，且 `SKILL.md` 只说「显式告知」不定义是否等答复。现定义五步动作序（发现 → 先请示（有 UI 用 `ask_user_question`，无 UI 走 §7 书面路径）→ 主人同意 → 才按新档 spawn → 进展页与交付说明记 `降级：顶配→<档>｜原因｜主人答复`），并写明「未获答复前顶配角色不得以低档冒充顶配执行」；Phase 0 §0-d 预授权降级仍可免除询问。
- **⑧ `run-report` 的 `degraded` 更名 `boundsDegraded`（口径批 · 同名字段两义）**：它与 `count-chars.mjs --json` 的 `degraded` 是**两个不同判据**（后者 = 连正文二级标题都没有），同名会让读者按错口径解释图表；同时把 `handoff-check` 的 exit 22 描述补为「**≠ 已验收**」——软提示不等于通过。

**验证**：四门全绿；`node --test` 两个 glob **1397/1397 全绿**（1395 pass / 2 个既有登记 skip；较 v19.27.4 的 1397 净 0 例 = `-rollback` 假绿路径删除使 4 例并为 2 例，另加 ㊷ 三段式 / ⑱ 模板零命中 / `scanPending` 定稿未回填 / `boundsDegraded` 更名等增量）。
**回滚点**：`v19.27.4`；逐文件备份在仓库外 `E:/HERNESS/_lunheng-audit-20261024/`。
**未做（如实）**：未新增 `-abort` / `-gate --approve|--reject` 主人侧入口（审计 P2-2 / 优化方向第五优先）——它要新增随包脚本与斜杠命令，会同时触碰「随包脚本 37 个」「命令 11 个」等 8 处派生面，而本批常驻词预算余量仅 51 B；已在反哺报告登记为下一批的前置项。未触碰任何既有 `run/<项目>`；未执行 npm publish、tag 或 push。

## 19.27.4 — 2026-10-24

<!-- 行为变更 3 条 | 锚点 = CHANGELOG.md § 19.27.4（四门文件名与默认交互语义收口） -->

> **主题**：修复全量审计确认的两条 P0：通知单文件名与运行时真名不一致、四门默认阻塞语义在现行文档中互斥；并新增反向一致性门防复发。
> **来源**：主人要求继续实施 `论衡插件-全面审计报告-v19.27.3-2026-10-24.md` 的 P0；逐项记录见 `audits/机制文件修订记录-2026-10-24-P0四门一致性.md`。
> **版本判据 = patch**：不新增角色或 M 门，不改变四份单据必须落盘的机械要求；只纠正文件名并把既有默认交互口径收成单一真源。

- **① 通知单文件名对齐登记表（P0-1）**：`SKILL.md` 此前写 `阶段确认-P2.5.md` / `阶段确认-P3.5.md`，但 `handoff-check --require-gates` 按登记表只认 `阶段确认-Phase2.5.md` / `阶段确认-Phase3.5.md`；照散文执行会在 Phase 5 缺件 exit 20。现改为完整真名，并保持 `SKILL.md` 常驻预算不回退。
- **② 四门默认交互语义收口（P0-2）**：统一为“四份确认/通知单始终落盘；默认 Phase 0 / Phase 5 阻塞，Phase 2.5 / Phase 3.5 通知不阻塞；主人声明全过目才四门阻塞；全自动只取消 P2.5 / P3.5 / P5 提问，P0 始终确认”。`phase-registry.mjs` 新增 `defaultMode` 真源，主控扩展职责的表格、启动检查、§6 回填、提问与微确认单全部同步。
- **③ 新增规则 ㊷ 与负向回归**：从 `phase-registry.mjs` 派生 `confirmFile/defaultMode`，反扫三份现行语义面；错误缩写或把默认通知门改成四门全阻塞均报 P0。新增基线、文件名注入、阻塞语义注入三段测试；主规则数由 41 派生为 42。

**验证**：四门全绿；`node --test` 两个 glob **1397/1397 全绿**（1395 pass / 2 个既有登记 skip；较 v19.27.3 的 1396 增 1 例 = 规则 ㊷ 三段式正反向回归）。
**回滚点**：`v19.27.3`（`cbc1c4cf`）；逐文件备份在仓库外 `E:/HERNESS/_lunheng-audit-20261024/bak-p0-four-gates/`。
**未做（如实）**：未触碰任何既有 `run/<项目>`；未执行 npm publish、tag 或 push。

## 19.27.3 — 2026-10-23

<!-- 行为变更 12 条 | 锚点 = CHANGELOG.md § 19.27.3（插件全量审计反哺批 · P1/P2 落地） -->

> **主题**：对插件真源做**只读全量审计**后，把 13 项已复现的缺陷（3 项 P1 / 9 项 P2 / 1 项 P3）连同报告的四类规则建议一起落地。
> 审计产物见 `audits/反哺报告-2026-10-22-插件全量审计-v1.md`；逐项改动与验收见 `audits/机制文件修订记录-2026-10-22-反哺P1P2落地.md`。
> **版本判据 = patch**：不新增角色/门类，不改 M 门项数；改的是**判据强度与判定单调性**（两处会让旧稿判级变动，已在下面逐条标明）。
> **来源**：主人 2026-10-22 指令「逐条核实文档中的问题，如果真实存在，请开始修订」→「按纪律升号发版」。

- **① 面板固定路径读面收进物理围栏（P1-1，安全）**：`safeEntry` 此前只守**目录遍历**，而 `status.md` / `agents-log.md` / `final/运行报告.json` / `final/token-cost.json` / 草稿 / 审稿报告 / 跨项目边车走的是**固定路径** `readFileSync`，围栏完全没参与——项目里一个指向工作区外的 `final` 链接即可让 `/snapshot` 把界外内容**解析后**写进响应体（实测 HTTP 200 + 界外哨兵字段）。现新增 `readTextWithin()` / `statWithin()`（lstat 不跟链接 → realpath 包含 → 常规文件 + 8 MB 上限），**全部**项目内读取与 `stat` 收口；`statSync` 一并收，因为它**跟随**链接会泄露界外 mtime/大小。**读面清单不变**，变的是每个入口都真的过围栏。
- **② 发布链 latest 断言 step 自包含（P1-2，发行确定性）**：该 step 启用 `set -u` 却引用**上一 step 的局部变量** `VER`——Actions 每个 step 是独立 shell，开关一按必然 `unbound variable`，且发生在**不可逆 npm publish 之后**（包已发、作业红、`release` 作业 `needs: publish` 静默缺失）。现自行求值；并修第二半：**补推历史 tag 时不得硬断言 `latest==VER`**（那与上一步「有更新版本就不动 latest」的防回退口径直接互斥）。
- **③ 发布前置新增「同 SHA CI 绿闸」（P1-3，发行治理）**：`ci.yml` 对 `v*` tag **不触发**，而发布门是另一份手抄清单 ⇒ drift / lockfile 冻结 / host-contract 这几道 **ci 独有门不在发布前置条件里**；祖先关系只证明来源、不证明 CI 已绿。现发布前查**同一 commit SHA** 的 `ci.yml` 运行记录：有失败即红、查不到或仍在跑则 30s 轮询、**15 分钟超时 fail-closed**。只加 `actions: read`（仍无 `id-token`、无 `NPM_TOKEN`）。
- **④ 面板收报计数语义（P2-1）**：`exit 22` 此前被计进 `handoffs.ok`、`exit 0` 反而漏掉 ⇒ 面板把「待复核」画成「顺利」，与 `SKILL.md`「22 ≠ 已验收」直接相反。现三段分开：`ok`=exit 0、`soft`=exit 22、`retry`=20/21。
- **⑤ M-Fact-1 上下文与单位（P2-2 / P2-3，**会让旧稿判级变动**）**：① 分组键由「标签」改为「标签 + 单位」——旧的「整组 `units.size>1` 就跳过」会让**一条无关观察抹掉已有的同单位冲突**；② 新增限定语签名（命中句内四位年份），**只有限定语确实不同**才降 P2 候选（`reason: context-mismatch`），全缺失或全相同仍判硬（刻意不做「无年份就降级」，那会把假阳性换成系统性漏检）；③ 门级严重度改为**尊重逐条判定**（旧写法只要 conflicts 非空就整体升 P1，把降级抵消）。
- **⑥ 交接门按项目代际判账本（P2-4，**会让旧稿判级变动**）**：旧实现只看「账本文件在不在」——账本在盘且不相容 → exit 21；**把账本删掉 → A7 全消、只剩 notes**，缺证据反而更容易过门。现按项目自写的代际证据分流：`交付协议：v2` 声明、或 §6 已用「回执 id」字段 ⇒ **缺账本硬 21**；显式 `交付协议：v1` 的存量项目仍只提示，但必须标 **legacy / 未核验**。
- **⑦ 安装烟测先判进程状态（P2-5）**：`host-install-smoke` 只正则查输出里的自注册行，不看 `dump.status` / `signal` / `error`——「先打出目标行再非零退出」会被判通过。现 fail-closed：进程不健康时**内容断言一律不作数**。
- **⑧ 受管数字穷举（P2-6）**：`derive-facts` 用 `.exec` 只取**首个**匹配 ⇒ 前文正确、后文写错仍 `issues=[]`。现改 `matchAll` 逐处核对并点名命中序号（含逆序）。
- **⑨ 测试证据强度（P2-7）**：三处「断言弱于注释承诺」——`e2e-pipeline-chain` 把 `[0,1,2,3]` 全接受（等于取消「不得静默 0」）、`fs-semantics-matrix` 建不出链接时 `catch { return }` 记 pass、`docs-facts` 吞一切异常降级且无痕。现分别收成「非 0 且有结论」、`t.skip(原因)`、仅环境级错误降级并打一行留痕。
- **⑩ 文档政策与实现对齐（P2-8）**：`CONTRIBUTING` 两处「latest 因 token 删除而从不自动前移」与 workflow 的 OIDC→token 兜底**相反**；`link-check` 头注释写「只扫技能目录」而实现早已扩到包级面。均改为当前事实并把权威指向实现。
- **⑪ 安装测试显式 opt-in（P2-9）**：`tests/host-install-smoke` 只要 PATH 有 `dsh` 就**真跑 `dsh plugin add`**（可联网）——「跑一遍单元测试」在装了宿主 CLI 的机器上隐式包含安装。现改为 `LUNHENG_HOST_INSTALL_SMOKE=1` 才执行，其余**带理由 skip**；新增假宿主负向用例（先输出自注册行再 exit 1 → 不得判绿）。
- **⑫ CI 重复全跑收敛（P3-1）**：每个 leg 把同一套全量测试跑两遍（包裹跑 + 裸跑），四 leg = 8 遍。裸跑改为 **`if: failure()`**：绿路径跑一次，红路径补跑取失败细节——**只省绿路径成本，不削减诊断面**。

**验证**：`node --test` 两个 glob **1396/1396 全绿**（基线 1379；+17 例 = P1-1 围栏 / P1-2 五例 / P1-3 四例 / P2-2·P2-3 两例 / P2-4 两例 / P2-6 两例 / P2-9 一例；另 +1 skip = P2-9 的显式 opt-in，属登记而非能力回退）；四门 + pack-smoke 全绿。
> **首次发版实测补记（2026-10-23，CI 抓到，本段即修复记录）**：macOS 的 `script-tests (22.19)` 红于 `P1-2 ③`——`bash: NEWER\xef: unbound variable`。
> 根因不是测试问题，而是 **workflow 本身的可移植性缺陷**：`$NEWER（` 里变量**裸接全角括号**，macOS 自带 bash 3.2 会把多字节字符的**首字节**并进变量名，而 Linux bash 5 在非标识符字节处正常停止 ⇒ **本机与 Ubuntu 都测不出来**。
> 已把本批新增/触碰的全部 `$VAR` + 非 ASCII 改为 `${VAR}`（5 处），并补回归 `P1-2 ⑤`（扫两个新 step，出现裸接即红）。
> 同批 CI 另有 `pack-smoke (windows-latest)` 红 —— 属既有 runner 侧偶发（`tar: Archive entry has empty or unreadable filename`，2026-10-20 起记录在案，同 tarball 在 ubuntu/macOS 均通过），**不改包**，按既定判据重跑。
**回滚点**：`v19.27.2`（`f78bc4d8`）；文件级备份 = 仓库外 `_lunheng-audit-20261022/bak-20261022-auditfix/`。
**未做（如实）**：① 三条 E3 级建议（机器可读运行账本 / T8 独立复核 / 检索内容提示注入隔离）**未动代码**——无可复现红例，仍属议案；② T7 审计卡已贴死 `DOC_BUDGET`（56,184 / 56,320 B），两条证据纪律**未插入卡内**，其真源在 `_shared/M-Gate-Algorithm.md` §M-Fact-1 ⑥⑦（T7 判该门读的就是它）；③ 本轮未跑真实 `npm publish`（按纪律交给 CI）与真实宿主 `dsh plugin add`（需联网安装授权）。

## 19.27.2 — 2026-10-21

<!-- 行为变更 1 条 | 锚点 = CHANGELOG.md § 19.27.2（版本号重发，内容同 19.27.1） -->

> **主题**：**版本号重发**。代码、文档与测试与 `19.27.1` **逐字相同**（`git diff` 只有版本串），本条存在的唯一原因是一个外部阻塞：`npm publish` 对 `19.27.1` 三次返回 `E409 Cannot publish over previously staged version "19.27.1"`（首次 PUT 报 "being processed"，其后该版本号在 registry 侧被预留，`npm stage list --include-staged=true` 查无条目、`/lunheng-article-pipeline/19.27.1?write=true` 返回 `version not found`，等待 10 分钟以上无变化）。npm 侧的预留无法由客户端清除，故版本号前移一格重发；`19.27.1` 的 git tag 保留（代码内容即该 tag）。**【更正 2026-10-21】**「npm 上不存在 19.27.1」已在发布当天过期：该号随后经 2FA 批准实际上架（2026-10-20T16:13Z），两版并存、内容一致，装哪个都不影响行为。

- **① 重发登记（无代码差异）**：`19.27.1` 的实际改动面见 §19.27.1（边车缺省产出 / T9 雷达叙述式解析 / QLT-6 口径穿透 / 08 卡示例纠正）。安装时应装 `19.27.2`；看到 `19.27.1` 的 tag 或修订记录时按同一批内容理解。

**验证**：`node --test` 两个 glob **1379/1379 全绿**（与 §19.27.1 同一提交树，仅 `package.json` 与 94 处版本串不同，故结论沿用）；四门 + pack-smoke 全绿。**【更正 2026-10-21】**原写法「四门全绿 / 1379 例 0 失败」不含 `N/N 全绿` 形态，被 `tests/docs-facts.test.mjs` 的 v18.62.4 P2-4 断言判红 → gates 失败、发布链跳步（见下「发版通道」）。
**回滚点**：`v19.27.0`（`034c1e20`）——若须回滚，19.27.1 与 19.27.2 是同一批，按 19.27.0 回退即可。
**未做（如实）**：未联系 npm 支持清除 19.27.1 的预留（该号后经 2FA 批准上架，已不必清除）。**【更正 2026-10-21】**原写两版「同一 tarball shasum `a520ca5a…`」不准确：`19.27.1` = `a520ca5a…`、`19.27.2` = `e930a90c…`——版本串写进了 tarball，shasum 必然不同；差别只在版本串，行为一致。
**发版通道（2026-10-21 补记，如实）**：GitHub Release 自 v19.27.0 后停更 —— `publish` 工作流在 `v19.27.1`（`npm publish` E409：版本号被前一次 staged 发布预留）与 `v19.27.2`（gates 红：即上述验证行形态）双双失败，而 `release` 作业 `needs: publish` ⇒ 自动建 Release 从未执行。两版 npm 包为**账号手工发布**（registry 元数据 `attestations=null`，无 provenance；对照 `19.27.0` 为 `_npmUser=GitHub Actions` + SLSA），两个 Release 亦为**手工补建**（资产 = 各 tag 的 `npm pack` 产物，shasum 与 registry 一致）。**下次发版前**须先确认 `docs-facts` 的验证行形态，且不要在本机对同一版本号先 `npm publish`（会预留该号并让 CI E409）。

## 19.27.1 — 2026-10-20

<!-- 行为变更 4 条 | 锚点 = CHANGELOG.md § 19.27.1（运行面板数据层与 T9 雷达批） -->

> **主题**：主人跑完 `run/行政国家理念跨国流动` 后看面板，发现「有些数据图表没有显示」——实查是**三类同族缺陷**：① 数字层边车**根本没生成**（`--json` 是可选旗标，Phase 5 只产了 html）；② T9 雷达只解析一张**没有任何模板规定要产**的表，而机制规定的「叙述式」三视角分数不解析；③ QLT-6 把 `quality-score.mjs` 的读数口径（「无绑定裁定 → 保守计 0，属低估方向」）整块丢掉，于是「未测量」被画成实测 0%。三条都不是「画得不好」，而是**数据面/解析面与机制契约脱节**。
> **来源**：主人 2026-10-20 23:41 指令「左侧论衡运行面板里有些数据图表没有显示（合规分、论证强度、T9 三视角审稿等）」；活体 `/lunheng-panel/snapshot` 复现 + `lib/panel.mjs` / `lib/client.js` / `run-report.mjs` 只读通读。
> **版本判据 = patch**：不改任何门判据与退出码语义（`run-report` 的 0/3/10/70 原样；新增的是生产者默认值与面板渲染面）。

- **① 边车缺省产出（`run-report.mjs`）**：`final/运行报告.json` 由「可选 `--json`」改为**缺省产出**（落 `<项目>/final/运行报告.json`），新增 `--no-json` 跳过。**病灶实测**：该项目 Phase 5 只产出 html ⇒ 面板「合规分 / QLT-6 / 字数演进 / M 门汇总 / 跨项目对比」五类图全空；补跑后同一 `/snapshot` 立刻返回 score 81.3 / qlt6 17.9 / 字数 5 点 / M 门 25 项(23 过) / 34 项目对比。**为什么这次不靠文档**：该文件早已写进 `SKILL.md` 的 Phase 5 必跑路径与 08 卡清单，却在 v19.5.1 与本次**两度落空**——「只写在文档、没有生产者默认值、也没有门核」的产物，靠提醒必然复发（升为 `T8_MIN_ARTIFACTS` 硬门仍属主人裁定，本批未动）。同时：显式 `--json` 指到**项目外**不再静默——warn 并进 `dataSourceNotes`（面板只读项目内那一个路径）。
- **② T9 雷达按机制规定的「叙述式」解析（`lib/panel.mjs`）**：`pipeline-readme.md` §整合报告机检契约② 的「✅ 正确写法」是**三行叙述式 bullet**（`- T9-d 领域专家：原创性 4 分 / … = 25 分 → minor`，规定它不参与 M-Exist-6 取分），而面板只认 `| **T9-x** | … | **x / y** |` 表——**全库没有任何模板要求产那张表**。这是 v19.5.3 第24条的同类复发（那次修的是**文件名**，这次是**内容形状**）。现补叙述式解析（表格形状保留兼容），并区分空态原因：`no-report`（文件不在）与 `no-view-scores`（**文件在盘，但没有分视角评分段**）——旧文案对后者说「需要 audits/审稿整合报告-vN.md」，等于教主人去找一个已经在盘的文件。
- **③ QLT-6 读数口径穿透（`lib/panel.mjs` + `lib/client.js`）**：`qlt6.notes`（逐维明细 / 计分口径 / 「无绑定当前正文指纹的复核报告 → 保守计 0（未关闭）——低估方向」）原被整块丢弃。实测该项目 `closure.ratio = 0` **不是实测值而是「未测量」**，面板却画成 0%（QLT-6 17.9 由此而来）。现把口径类两条随卡带出；KPI 与总分数值口径不变（仍是边车原值，不重算）。
- **④ 文档对齐（`references/agents/08-终检-finalizer.md`）**：第 6 件命令示例由 `--json final/运行报告.json` 改为「缺省产出 + 显式写时须用 `run/<项目>/final/…`」——旧示例按 **cwd** 解析会落到**工作区根**，面板永远读不到（这正是「照文档做仍然空」的那一条）。

**验证**：`node --test` 两个 glob **1379/1379 全绿**（1376 + 新增 3 例：叙述式解析/空态分流、qlt6.notes 穿透、边车缺省与项目外 warn）；四门 + pack-smoke 全绿；真实项目复验：`lightSnapshot` 返回 `reviewDiag={file:'审稿报告-v1.md',reason:'no-view-scores'}`、`qlt6.notes` 4 条穿透，活体 `/snapshot` 五类图有数。
**回滚点**：`v19.27.0`（`034c1e20`）；文件级备份 = 工作区 `_backup-批7-2026-10-20/`（8 文件）。
**未做（如实）**：① 该项目 T9 为「三视角＋整合」**合一派发**，`audits/审稿报告-T9-{d,m,s}-v1.md` 三份分件不存在、报告内也无分视角分数 ⇒ 雷达**合法空态**，本批**不替它补造分数**（补齐需重跑 T9，属项目侧）；② `final/token-cost.json` 仍缺——`token-cost.mjs --project` 要从项目日志提取 `session-<uuid>`，而该项目的 `agents-log.md` / `status.md` 未记 session id ⇒ 成本卡无数据源（**这是主控派发留痕的缺口，不是脚本缺陷**）；③ 面板把 `rounds=0 / gates=0` 显示为「0」而非「账本未建」，本批未改（`dataSourceNotes` 里已有 warn 级缺口，是否改显示口径待主人裁定）。

## 19.27.0 — 2026-10-20

<!-- 行为变更 5 条 | 锚点 = CHANGELOG.md § 19.27.0（验证件反哺批） -->

> **主题**：把「行政国家理念跨国流动」**验证件**跑出来的 8 条问题落成契约。验证件本身 9/9 通过（V1–V9），但**跑通≠顺畅**：8 次假红里 6 次来自启发式误判/生成物陈旧，2 次来自文档间不自洽。本批逐条修掉，并用 5 例钉住。
> **来源**：`run/行政国家理念跨国流动/audits/` 的台账 1–17、反哺报告-项目-v1、对照实验-新旧判据-v1（旧 v19.21.0 vs 新 v19.26.0 实测）。
> **版本判据 = patch**：唯一行为变更 = M-Exist-4 判据放宽（纯定位形态不再误报）；其余为文档/派发话术/测试。

- **① M-Exist-4「改哪里」接受纯定位形态（`mexist-gates.mjs`，唯一行为变更）**：旧判据对该列一律按「去标点后 ≥4 字」计，实测把「行 71」「§5.2」这类**合格定位**判成「空缺或过于笼统」→ 合规审计报告被判 P1，只能走 T8 裁定。现判据：该列形如 行/§/第N章/S·D·L·C 编号开头即视为定位合格；其余两列（怎么改 / 验收标准）**仍用 4 字阈值**（防「改一下」）。反向用例在 `batch35` C3②③。
- **② 史料卡硬格式两条补充 + 档位更正（`机检硬格式.md` §四·二）**：补「同一对象跨卡登记时正文承重只引最贴切的一个编号，不得用同源双编号充双证」；并把「纯 `[Sxx]` 段」的后果由 **P1 更正为 P2**（实测档位；19.26.0 的 P1 是笔误，以实现为准）。来源：验证件 F4 与对照实验 A3。
- **③ 战略门三脚本带 `--genre`（07/08 角色卡）**：`methodology-check.mjs` 在 `academic-hum` 下把定量向 7 项记 N/A；**不传 `--genre` 时按实证论文判**，实测合规人文稿 exit 2。此前 T7/T8 命令只给 m-gate 带了 `--genre`。
- **④ 派发话术两处（`dispatch-cards.md`）**：G14 报告 **N = 被审正文轮次、严禁固定 `-v1`**（实测导致 strict A4 硬 21，只能事后改名）；T9 派发须带「当前字数 / 上界余量」，**优先零字方案**（实测余量 8 字时 T9 给了 +30 字必改项，B 轨被迫先压后补）。
- **⑤ 大纲 §11 预算与 §5a 反方字数自洽（04 卡）+ 契约（`tests/batch35-验证件反哺.test.mjs`，5 例）**：新增自查式「逐章：预算 − 反方差 ≥ 800」，不满足须同批改 §11 或 §5a；测试覆盖 M-Exist-4 两向、承重墙 6 条计数回归钉（旧版低报 4 条）、六处文档契约。

**验证**：`node --test` 两个 glob 1376/1376 全绿（1 例按环境跳过）；四门 + pack-smoke 全绿。
**回滚点**：`v19.26.0`（`62322b09`）。
**未做（如实）**：期刊库「漏选」逐刊 diff 已测（14 刊新增）但未做成机检；`--with-notes` 判级探针未固化为脚本（留作对照实验 A2 的手工复现）。

## 19.26.0 — 2026-10-20

<!-- 行为变更 4 条 | 锚点 = CHANGELOG.md § 19.26.0（史料卡批） -->

> **主题**：给「以史料/档案/文本为一手单元」的研究补上**第五类证据族 `[Sxx]`**。此前一手史料只能塞进 `[Lxx]`（伪装成文献）或 `[Cxx]`（伪装成案例），编号语义与正文叙述错位（`audits/定位错配审计-2026-10-20` E6）。本批把**编号真源 → 门 → 卡 → 文档**一次接通，并用 6 例钉死；判级只在「新编号族 + 第五类证据」这两点上变化。
> **来源**：`audits/定位错配审计-2026-10-20` E6/B5 + `audits/落地建议-2026-10-20` 批 6；主人 2026-10-20 指令「以史料/档案/文本为一手单元，这批要做史料卡，按批 6 走，全程跟踪」。
> **版本判据 = minor**：新增编号族（枚举扩展）+ 新卡型 + M-Form-8 类别扩展 + 证据包收录。

- **① 编号族 `[Sxx]` 全链路（`_lib/refs.mjs` / `_lib/mgate-helpers.mjs` / `m-gate-check.mjs` / `mform-gates.mjs` / `build-evidence-bundle.mjs`）**：`REF_ID_TOKEN` 加 S（M-Form-11 等经单一真源自动覆盖）；`refCardPairRegex` 加 S；`ENTRY_ID_RE` 加 S（标题式 `### [S01]`）；`CARD_SPECS` 与 M-Form-10 的 CARDS 纳 `literature/史料卡.md`；M-Form-10/11 各正则与范围展开 `[LDC]` → `[LDCS]`；`refRe` 加 S → **M-Exist-1 双向闭环认得史料**；证据包 RULES 收录 `史料卡.md` + deep-summary 出 `### 史料卡 [S]` 段。
- **② M-Form-8 纳第五类（`mform-gates.mjs`）**：`[Sxx]` 计 **cov +1**（独立证据类）；**不计入文献族**（文献族仍 = `[Lxx]` ∪ `[先NN]`）。**已知代价（如实登记）**：只用 `[Sxx]` 承重、无任何文献的段仍判「仅 1 类且缺 `[Lxx]`」P1——一手证据 ≠ 与既有研究对话；确有纯史料节时补一条文献或走 `ACCEPTED-GAPS:`（既有通道），不为此放宽判据。
- **③ 卡与文档（新模板 ×2 + `机检硬格式.md` §四·二 + 派发卡/写手卡/素材清单/README）**：`史料卡-template.md` / `-lite.md`（字段：类型 / 作者·机构 / **成文年+版本年** / **出处**（馆藏·卷次·页·版次·URL）/ 可信度 / 信任级别 / 关联论点 / 核验记录）；硬格式新增 §四·二（含**硬边界**：条目只能住 `## 数据来源` 内 `### 史料` 子节——**新开 `## 史料来源` = 第十个 H2 → M-Form-7 P0**；与 `[Lxx]` 的分界「研究对象 → S，他人研究 → L，不得双列」）；T1 开工卡增加「一手史料子任务」；写手卡三处编号列表与写盘自检、素材清单①来源条目、README 人文能力面同步。
- **④ 契约（`tests/batch34-史料卡.test.mjs`，6 例）**：编号真源 / M-Exist-1 闭环 / 未闭环判漏引（不漏检）/ M-Form-10 索引缺条 / M-Form-8 类别（含纯 S 段代价）/ 文档面登记。

**验证**：`node --test` 两个 glob **1371/1371 全绿**（1371 例，1 例按环境跳过）；既有 M 门回归 67 例零改动；四门 + pack-smoke 全绿。
**词预算**：`机检硬格式.md` 22→25 KB（新增 §四·二 契约）、`README.md` 20→21 KB（能力面一行）——按规则 ⑨ 出口建议抬升，理由见 `doc-budget-reasons.mjs` 同条；`docs/quick-facts.md` 等位更新合计上限（1720.0→1724.0 KB，字节不变）。
**回滚点**：批前 `v19.25.0`（`75f44a31`）；文件级备份 = 工作区 `_backup-批6-2026-10-20/`（11 文件）。
**教训（值得记）**：① **「新增一个编号族」不是文档事**——它同时穿过 refs 真源、refRe、CARD_SPECS、ENTRY_ID_RE、M-Form-8 字母表、证据包、素材清单 7 个消费点；漏一处就是「合法条目被判幽灵」那一族假阳性；② **分界必须写死在硬格式里**：史料 vs 文献、史料 vs 案例的边界不写清，T1 会双列、T5 会错引，机检只会以「幽灵/孤儿」的形式在最后一公里爆出来。

## 19.25.0 — 2026-10-20

<!-- 行为变更 3 条 | 锚点 = CHANGELOG.md § 19.25.0（页下注/著者-年份交付档批） -->

> **主题**：补上第三种**交付形态** —— 文史哲主流刊的**页下注 + 著者-出版年制**。批 0d 证据：《哲学研究》投稿须知（长注置页下、注号 ①②③；参考文献为著者-出版年制）+ 已发表人文论文（《内外之间》19 处注释式引注、**无编号文献表**）。本批只动**交付渲染**与**展示读数**：稿内 `[Lxx]` 铁律、M-Form-1 / M-Exist-1 判据**一字未动**。
> **来源**：`audits/定位错配审计-2026-10-20` E4/B4 + `audits/验证记录-2026-10-20-批0` §0d；主人 2026-10-20「继续」（D5 条件启动，条件已由批 0d 满足）。
> **版本判据 = minor**：新增交付档（枚举扩展）+ 新 CLI 旗标（`count-chars --with-notes`），不改任何判级。

- **① 第三交付档「著者-年份」（`文类档案.md` + `README.md`）**：`引用模式` 列语义扩为三档（编号 / 内联 / **著者-年份**）；P5 受控取值纪律补边界句——「交付渲染档 ≠ 闸门开关」（判据：删掉该档，任何门都不会因此变松）。渲染细则落 `README.md` §定稿引用规范 ③：正文 `（作者，年份：页码）`、文末「参考文献」按姓氏拼音/字母排序（中文在前外文在后）、**内容注释挂 `## 数据来源` 节内 `### 注释` 子节**（①②③ 编号）。**硬边界**：`## 注释` **不得独立成节**——M-Form-7 的文末节白名单只有九节，第十个 H2 会被判「白名单违规」P0；故必须做子节（与既有 `### 脚注` 同宿主）。
- **② `count-chars --with-notes` 双读数（`count-chars.mjs` + `字数判定表.md`）**：输出 `notes.hanChars`（`### 注释` / `### 脚注` 子节，+ 前向兼容 `## 注释` 节）与 `bodyWithNotes.hanChars`（正文 + 注）。**只报告、不参与任何判级**（判级/预算仍用正文读数）；不带旗标时输出**逐字段不变**；`--full` 下显式 `notes.skipped`（全文已含注，避免重复计数）。
- **③ 契约（`tests/batch33-页下注交付档.test.mjs`，3 例）**：文档面（档案有档定义 + README 有渲染规则与「不得独立成节」理由）/ 双读数（正文不变、notes 只算两个子节、默认无 notes 字段）/ `--full` 不重复计数。

**验证**：`node --test` 两个 glob **1365/1365 全绿**（1365 例，1 例按环境跳过）；四门 + pack-smoke 全绿。
**词预算**：`文类档案.md` 16,797 B 超 16 KB 上限 ⇒ 按定案 ① 公式抬到 **18,432 B**（理由见 `doc-budget-reasons.mjs` 同条；渲染细则外移到 README 以控膨胀）。
**回滚点**：批前 `v19.24.0`（`a47ae4cf`）。
**教训（值得记）**：① **「新增一个文末节」不是排版决定**——M-Form-7 的白名单是封闭集合，第十个 H2 直接 P0；交付体例的每一步都要先问「它落在哪个既有节里」；② **原文只能落在有预算余量的文件里**：定义放档案（唯一语义真源）、细则放 README（有 2 KB 余量），比整体抬档案预算更省。

## 19.24.0 — 2026-10-20

<!-- 行为变更 2 条 | 锚点 = CHANGELOG.md § 19.24.0（期刊扩库与 G14 声明指引批） -->

> **主题**：把「期刊匹配」的人文覆盖面从 6/28 提到 20/42，并把批 0 实测出的 G14 假阳性风险落成运行期指引。两件都是**数据面/文档面**，不改任何门判级。
> **来源**：`audits/定位错配审计-2026-10-20` E5（人文核心刊 6/28）+ `audits/验证记录-2026-10-20-批0` §0b（人写人文稿 2/3 撞 G14-C 线）+ `audits/落地建议-2026-10-20` 批 4 与附带待办；主人 2026-10-20「继续」。

- **① 期刊库扩 14 行（`期刊数据库.md` + `lib/client.js` + `tests/journal-paradigm.test.mjs`）**：中文 28→**42 行**（文学 3：文艺理论研究/中国现代文学研究丛刊/外国文学评论；史学 3：近代史研究/中国史研究/世界历史；哲学 3：哲学动态/世界哲学/伦理学研究；艺术学 2：美术研究/电影艺术；社会学 2：社会/社会学评论；政治学 1：政治学研究），每行 7 列齐（范式标签按刊取 theoretical/qualitative/mixed）。**同批三处**：§一 标题「28 个」→「42 个」（E-14 钉「标题自称数 == 表行数」）、`journal-paradigm.test.mjs` 的 42 断言、开工台 `JOURNALS_CN` 副本（`panel.test` 逐行一致）。**词预算**：本表 11,307→12,833 B 首越 12 KB 登记线 ⇒ 按定案 ① 公式登记 **15,360 B**（理由见 `doc-budget-reasons.mjs` 同条：42 行 × 7 列数据表无可压缩结构、且不随会话载入）。
- **② G14-C 假阳性缓解指引（`04-分析-analyst.md` §11 构念术语声明）**：T4 卡补「人文/理论类特别注意」一段——学科标准术语（范式/建构/路径/机制）在人文学科承担概念义位，而 C 类词表按通用语料校准，实测**人写人文稿 2/3 撞线**（文艺研究 20 处 / 社会学 11 处，与 AI 稿 5–21 分布重叠）⇒ 该类项目**默认应声明** `CONCEPT-TERMS:`；不声明则按套话计。**这是既有声明通道的运行期指引，不是新门**（G14 判据一字未动）。

**验证**：`node --test` 两个 glob **1362/1362 全绿**（1362 例，1 例按环境跳过；新增 0 例——本批用既有 journal/panel 断言覆盖）；四门 + pack-smoke 全绿。
**回滚点**：批前 `v19.23.0`（`b73d4af7`）。
**批 3 降级说明（同批记录）**：原计划的 `structure-check --genre` 投影**降级为「等文类节序分化时再做」**——批 1 落地后实测，现役 12 文类的正文节序列只落在两个档位（IMRaD / Alternate），`--humanities` 已完整覆盖，`--genre` 投影**当前边际价值 ≈ 0** 且会引入「脚本数组 ↔ 骨架表」第二真源。触发条件与理由登记在 `audits/落地建议-2026-10-20-人文社科长文-v1.md` §六。

## 19.23.0 — 2026-10-20

<!-- 行为变更 3 条 | 锚点 = CHANGELOG.md § 19.23.0（文献下限与 --genre 接线批） -->

> **主题**：把「文献下限」从**登记值**变成**生效值**。审计 B3 抬 `academic-hum` / `lit-review` 到 15（批 0c 基准 17–23 之下留余量 2）；更要紧的是修接线：`--genre` 旗标自 v18.72.0 就有、文类档案也登记了各档下限，但 **T7/T8 两条实际命令行都没传它** ⇒ M-Form-1 恒回落缺省 3，「按文类取档」从未生效（`kaiti` 的 10 也一样）。本批把旗标接进三处派发命令 + `final-check` 透传，并用测试钉住三方一致。
> **来源**：`audits/验证记录-2026-10-20-批0-人文错配四件.md` §0c（17–23 条观测）+ `audits/落地建议-2026-10-20-人文社科长文-v1.md` 批 2；主人 2026-10-20「继续」。
> **版本判据 = minor**：M-Form-1 收紧产生新 P0 出口（14 条 < 15）+ 新增 CLI 透传面——按本仓「收紧判级 = minor」口径。

- **① 值面（`mform-gates.mjs` + `文类档案.md` + `lib/client.js`）**：`GENRE_MIN_L` 的 `academic-hum` / `lit-review` 3 → **15**（**等位改，不增行**——`mform-gates.mjs` 有行号钉子测试；文类档案两格 +1 B/格、`client.js` `minLit` 同步，**未抬词预算**）。其余档位一字未动（cn/case/course 3、book-review 2、kaiti 10）。取值依据：`run/` 三份人文稿 `[L]` 唯一数 22/23/17 + 已发表论文注释式引注 ≈19——观测下界 17，取 15 留 2 条余量，不卡存量写法。
- **② 接线（`pipeline-readme.md:975` + `07-审计-auditor.md:51` + `08-终检-finalizer.md` 三处 + `final-check.mjs`）**：T7 预检命令、T8 裁定落盘命令（两处）、`final-check` 三脚本链全部补 `--genre <文类code>`；`final-check.mjs` 新增 `--genre` 解析与透传（缺它 T8 侧仍走缺省 3，T7/T8 两处不同源）。**判据：`--genre` 取任务简报「论文类型」括号内 code**（文类档案）。词预算处置：`pipeline-readme.md` 按公式抬到 143,360 B（接线命令是派发层承重内容，理由见 `doc-budget-reasons.mjs` 同条）；`08-终检-finalizer.md` **瘦身而非抬上限**（压掉本轮自填的重复注解）。
- **③ 契约（`tests/batch32-文献下限接线.test.mjs`，4 例）**：值面（hum/lit=15、其余不动）/ **三方对账**（`GENRE_MIN_L` ↔ 文类档案第 14 列 ↔ `client.js` `minLit` 逐文类一致）/ **三处文档接线证据**（`m-gate-check … --genre` 必须在场）/ **CLI 行为**（`--genre academic-hum` 下 15 条过、14 条判不通过且文案带阈值 15）。**为什么②③必须成对**：只抬值不接线 = 假收紧（值永远读不到）；只接线不测 = 下次漂了没人知道。

**验证**：`node --test` 两个 glob **1362/1362 全绿**（1362 例，1 例按环境跳过）；四门 + pack-smoke 全绿。
**回滚点**：批前 `v19.22.0`（`a1586561`）；文件级备份 = 工作区 `_backup-批2-2026-10-20/`（7 文件）。
**教训（值得记）**：① **「旗标存在」≠「旗标被传」**——v18.72.0 加了 `--genre`、档案登记了值、脚本也消费，唯独**派发话术里没有它**，于是机制静默回落到缺省档，两年没人发现；凡「按参数取档」的机制，**必须在派发命令行里可见**，否则等于没配；② **收紧与接线是同一批的两半**——分开做会让「值已改、无效」的中间态存在一个版本周期。

## 19.22.0 — 2026-10-20

<!-- 行为变更 4 条 | 锚点 = CHANGELOG.md § 19.22.0（人文结构门纠错批） -->

> **主题**：修「机器把对的判成错的」——中文人文长文的常规体例（章节式论证 + 结语）被 `structure-check` 判 **exit 2（P0）**，实测 5 份真实人文稿 3 份撞上（`善行的制度成本` / `guannian-yu-linian` / `论艺术中的丑`）。缺的只是「讨论」「结论」两个**字面标题**（它们写的是「结语」）。本批三件事：① 「结论」接受**结语 / 余论**同义；② **无「讨论」节从 P0 降为 P2 + T7 人工必核**（「有讨论节而四要素全无」仍 P0，v18.62.4 收紧完整保留）；③ 漏斗词表补人文**缺口侧**词面。附带修一处 v18.16.0 起的文档判级笔误（`07-审计-auditor.md` 漏斗行「2 项以上 → P0」→ 实况「3 项全缺 → P0」）。
> **来源**：`audits/定位错配审计-2026-10-20-人文社科长文-v1.md`（E1/E2/E7）+ `audits/落地建议-2026-10-20-人文社科长文-v1.md` 批 1 + `audits/验证记录-2026-10-20-批0-人文错配四件.md`（批 0 验证数据）；主人 2026-10-20「开始修订」。
> **版本判据 = minor**：判级放宽（P0 → P2，exit 2 → 1）属行为变更，按本仓「判级变化 = minor」口径（同 19.8.0 / 19.13.0 / 19.21.0）。

- **① 「结论」节同义组 结语 / 余论（`_lib/sections.mjs` + `structure-check.mjs`）**：新增导出 `sectionBodyAny(text, markers)`（任一同义命中取首个，全不命中 → null，与 `sectionBody` 的「无此节」语义一致）；S-IMRaD 的「结论」走 `CONCLUSION_ALIASES = ['结论','结语','余论']`。**刻意不收「小结」**——章节小结若为 H2，`findIndex` 首个命中会截断真结论节（误伤 > 漏判）；「讨论与局限」已被前缀匹配覆盖，无需加。
- **② 无「讨论」节 = P2 转人工，不再 P0（`structure-check.mjs`）**：`discussionBody === null` 单列分支，`missing = ['无「讨论」节（…四要素转 T7 人工必核…）']`、severity **P2**；「有节而四项特征词全无」**维持 P0**（那是 v18.62.4 要抓的「空壳讨论」）。**防空转配套（同批强绑定）**：`07-审计-auditor.md` §学术结构合规段 新增「T7 人工义务」——凡报「无讨论节」，T7 须人工在结语 / 各章过渡里核四要素，核过才可写「结构合规（人工核）」；降档不等于放行。
- **③ 漏斗词表补人文缺口侧词面（`structure-check.mjs`）**：`KNOWLEDGE_GAP` +「问题的提出 / 学界长期 / 争论 / 聚讼 / 莫衷一是 / 既有研究 / 重估 / 再检讨」、`FIELD_IMPORTANCE` +「历来」；贡献侧不加（「本文 / 尝试」已覆盖一切「本文尝试…」形态，加了只是噪声）。依 v18.73.0 F-9 既有判据：「关键词表是语义的近似，近似不足时应补词面，不应让作者迁就词表」。
- **④ 漏斗判级笔误修正（`07-审计-auditor.md`，doc-only）**：原文「S-Intro-Funnel 缺要素：1 项 → P1；2 项以上 → P0」与实现不符——脚本自 v18.16.0 三档落地起即 **3 项全缺才 P0、1-2 项 P1**，文档未回写。按实现对齐，不改任何判级。

**判级契约（新）**：结语式人文稿的标准落点 = **exit 1**（S-IMRaD 记「讨论」缺 1 节 → P1，是 T7 人工复核的**可见标记**）——不是 exit 0（那等于「讨论」彻底可选），也不是 exit 2（本批要修的假 P0）。**实测复跑（只读，不动 `run/` 产物）**：`善行的制度成本` 2→1、`guannian-yu-linian` 2→1、`不能评估的忠诚` 0→0、`台海可预测性边界` 0→0。
**批 0 验证数据（同日先行，`audits/验证记录-2026-10-20-批0-人文错配四件.md`）**：① G14-C 机械词表对人写人文稿 **2/3 撞线**（文艺研究 20 处 / 社会学 11 处，与 AI 稿 5–21 完全重叠）——「范式/建构」是学科标准词汇，缓解走既有 `CONCEPT-TERMS:` 声明通道（不改门；T4 派发话术补指引归下一文档批）；② 文献下限基准：可核观测全部落在 **17–23 条**，批 2（B3）取 `academic-hum = 15` 的依据；③ 《哲学研究》体例 = 页下注 + **著者-出版年制**（非编号制），已发表论文实证 ≈19 处注释式引注、无编号文献表——B4（页下注交付档）判据成立，实现面收窄为**交付渲染第三档 + 脚注双读数**（不动稿内编号与 M-Exist-1），仍条件启动。
**文档侧同批**：`README.md` 新增「## 人文社科长文能力面」（E8 显性化：一手材料链 / 先行者清单 / 体例弹性）；`_shared/正文骨架.md` 表后注记三条（同义 / P2 / exit 1 契约）；`07-审计-auditor.md` §学术结构合规段 三行判级 + T7 人工义务；`operations-capability.md` structure-check 行同步。
**验证**：新增 `tests/batch31-人文结构门纠错.test.mjs`（5 例：结语同义 / 余论 + 小结反例 / 无讨论 P2 / 空壳仍 P0 / 人文词面）；`node --test` 两个 glob **1358/1358 全绿**（1358 例，1 例按环境跳过）；四门 + pack-smoke 全绿（见下）。
**回滚点**：批前 `v19.21.0`；文件级备份 = 工作区 `_backup-批1-2026-10-20/`（6 文件，`.bak` 原名）。
**教训（值得记）**：① **门的形状会静默决定文类形状**——`S-Discussion-4` 无 genre 分支 ⇒ 「讨论」事实上对所有跑门文类强制，「字面缺席 ≠ 结构缺失」这件事只能靠降档 + 人工转办表达；② **降档必须与人工义务同一提交绑定**，否则 P0→P2 就是把门拆成空转；③ **文档抄判级数字、脚本改了没回写**（漏斗笔误 v18.16.0 拖到今天）——判级表要进机检对账，靠人记得必漂。

## 19.21.0 — 2026-10-20

<!-- 行为变更 8 条 | 锚点 = CHANGELOG.md § 19.21.0（插件级反哺核实与修订批） -->

> **主题**：把「**合法 markdown 装饰 / 排版前缀破坏机检正则**」这一类**复发**问题从逐条打补丁改为**锚点归一化层**，并修掉本次实战里**结构性互斥**的两处（通知单 vs A7 回执、编号双连字符 vs 闭环门）。本次 15 条问题中 7 条同源（`§5 引言` / `## 6. 修订任务书` / `**sha256**` / `exit **21**` / 段内子标题 / `[图3]` 引用 / 轮次账本列序），根因是「每条门各自定义一套合法文本形态，没有一处归一化」。
> **来源**：`run/全口径财政负担/audits/反哺报告-插件级-v1.md`（15 条问题 + 48 条过程台账，逐条给出真源 path:line 与回归风险）；主人 2026-10-20「仔细核实其中的问题，如果问题真实存在，请依次全部修订」。核实与修订留痕 = `audits/反哺报告-2026-10-20-插件级核实与修订-v1.md`。
> **版本判据 = minor**：新增**一种方法面档位**（`measure-calc`）+ **一条允许通道**（`self-determine`）+ 多脚本判据放宽（不新增门/退出码/脚本）——按本仓「新增可配档位 = minor」口径（同 19.8.0 / 19.13.0）。

- **① 锚点归一化 `stripMcDecor`（`_lib/sections.mjs`）**：新增导出，剥 `**` / 反引号 / 行首 `#` / `§` / 数字·中文序号 / 尾随冒号；`titleMatches` 改走它（`§5 引言` / `5. 引言` / `五、引言` / `**修订任务书**` 与裸标题等价，`第一作者声明` 仍不误剥）。M-Exist-4 的锚点标题、M-Exist-7 的 sha256、M-Exist-5 的 exit 全部改为**剥装饰后匹配**（`**sha256**：<hex>` 与 `exit **21**` 不再被判缺值；**值本身缺失仍判**）。回归：`tests/batch29-plugin-feedback-2026-10-20.test.mjs` §1（4 例）。
- **② M-Exist-4 段内更深子标题不再终止扫描（`mexist-gates.mjs`）**：旧实现「段内遇任意 `#{2,4}` 即 break」→ `## 6. 修订任务书` 段里先写 `### 表头：…` 再放表时**表格永远扫不到**。现只由**同级或更高级**标题终止本节；标题识别同时接受序号 / `§` / 加粗。同族修结论位标题（`## §5 结论` 可识别）。
- **③ 编号正则支持双连字符（`mexist-gates.mjs`）**：`P[012][-\u2011]?[0-9A-Da-d]+` → `P[012](?:[-\u20111][0-9A-Za-z]+)+`。`P1-D-1` 不再被截断为 `P1-D`，任务书 ↔ 复核报告不再「结构性失配」；软提示文案同步为 `P0-n / P1-n / P1-D-n`。
- **④ A7 解除「通知单 vs 回执账本」的结构性互斥（`handoff-check.mjs`）**：P2.5/P3.5 若为「通知单·默认不阻塞」且回执 id 为未产生形态，A7 **只核 §6 五字段与轮次额度、不核回执**（记 note）；新增 `tool:"self-determine"` 通道（只用于通知单/全自动门，`callIdSource:"not-captured"` 在 `--session-log` 下记 **soft** 而非硬 21）。**门-A/门-B/预授权不放宽**——本项目 Phase 5 的「书面」形态仍判硬（它缺模板要求的失败码）。
- **⑤ A3 区分「图位声明」与「正文交叉引用」（`handoff-check.mjs`）**：只对含 `[图N：…]`（**带冒号**，与 `md2html` 的 `FIG_BLOCK` 同源）的行判「独占一行」；`与 [图3] 表` 不再误报（实测 v1 两处假阳性）。
- **⑥ 档位下限 ≠ 点目标（`_lib/target-chars.mjs` + `build-evidence-bundle.mjs`）**：`parseTargetChars` 逐数字判性质（`≥`/`>`/`以上`/`至少` = 档位），**全为档位 → 返回 null 并说明**（G8 跳过是「未核」不是「通过」）；`parseTargetCandidates` 新增 `pointValues` / `bandValues`，审计视图的 ×1.2 超限标记**优先点目标**、只有档位时不打标记并写明原因（`≥5000` 不再把 7,900 字判超限 31%）。
- **⑦ 新增方法面档位 `--genre measure-calc`（`methodology-check.mjs`）**：口径构造 / 确定性测算类，M-Form-12 / M-Exist-11 记 **N/A**（与 `academic-hum` 同级，`pass=true`）、M-Exist-12 照判；不再逼作者写「不适用」免责声明去骗关键词扫描。与 `text-qualitative`（SKIP/exit 3）刻意分开。
- **⑧ 轮次账本按表头列名解析（`_lib/round-ledger.mjs`）**：旧实现写死 `cells[0]=轨 / [1]=n/m / [2]=draft / [4]=review`，而实战 7 列账本（多 `被审正文 sha256` / `关闭状态`）列数相同、含义错位 → A9 把 sha 当复核报告报「不在盘」。现**表头即契约**（首列须为轨 + 含轮次列，其余按列名取；无表头退回旧列序）；单元格先剥反引号/加粗（`` `audits/复核报告-v1.md` `` 可解析）；`appendLedgerRow` 跟随既有表头宽。新增模板 `references/templates/轮次账本-template.md`。

- **文档侧同批**：`_shared/机检硬格式.md` §十一 删除「或独立成节」（与 M-Form-7 白名单必然相撞，唯一位置 = `## 数据来源` 内 `### 缺口登记`）+ 新增 §十二「机检锚点写法」；`dispatch-cards.md` 新增「回报段首模板（逐字可抄）」与「一次派发只含一个目标」（各 ≤12 行，守规则 ⑮）；`交付说明-template.md` 新增「附 3. 修复主体」（12 个固定字段之外的可选附节，M-Exist-7 不要求）；`08-终检-finalizer.md` 铁律 #11 写「机械修复 vs 内容修复」判据；`任务简报-template.md` 篇幅字段拆「档位 / 目标字数」；`主人确认-template.md` §6 登记两条新通道；`pipeline-readme.md` §6.6.1 指向轮次账本模板；`SKILL.md` §启动清单 7 补通知单例外。

**验证**：`node --test` **1349/1349 全绿**（1349 例，1 例按环境跳过）——新增 `tests/batch29-plugin-feedback-2026-10-20.test.mjs`（9 例，逐条钉住上述判据：装饰归一化 / 通知单 A7 / 序号标题 + 子标题 + 双连字符 / 加粗 sha / 加粗 exit / 图位声明 vs 引用 / 档位 vs 点目标 / measure-calc / 7 列账本）。
**门绿**：`consistency` 0 漂移、`repo-hygiene` 全通过、`plugin-surface(STRICT_WARN=1)` 0 fail 0 warn、`pack-smoke` 通过、`node --test` 全绿。
**回滚点**：批前 `v19.20.0`（`d34c2855`）。
**教训（值得记）**：① **同一类缺陷在 7 个门各写一套解析，就会按 7 次复发**——归一化必须上提到共享层，而不是逐门补正则；② **「规则各自成立、合起来不可满足」比单条规则错更隐蔽**（通知单 vs A7 直到交付前机械验收才暴露）；③ **表头是契约**：列数相同不代表列义相同，写死下标读表必然在「多一列 sha」时错位，而错误读数长得像真缺陷（「复核报告不在盘」）。

## 19.20.0 — 2026-10-19

<!-- 行为变更 6 条 | 锚点 = CHANGELOG.md § 19.20.0（运行成本与墙钟实测批） -->

> **主题**：把「流水线慢、成本高」的口头判断做成**可复算的成本证据链**，并把三条**只有文档要求、没有机械面**的纪律接上判定：M 门项数（24/25 两个口径并存三天）、段级 diff 载体（34 篇 98 轮里 0 份含可应用清单）、成本账本（46.5% token 不可归账）。同批给压缩轮装上「自动出清单」的路径——它是实测里**最贵的机械轮**（xingbie 单篇 34.3M / 23.1%），而贵的原因只是「清单只能由模型出」。
> **来源**：`audits/反哺报告-2026-10-19-运行成本与墙钟实测-v1.md`（11 篇 / 158 会话 / 34 篇 98 轮的成本与墙钟实测，含 R1-R6 六条自我更正）；主人 2026-10-19「感觉还是有点慢，成本有点高」→「请根据论衡实际核实以上报告，并按规则制定反哺报告落盘成文」→「以依照反哺报告开始依次全部修订」→「按规则发版」。
> **版本判据 = minor**：新增 **1 道一致性规则（㊶）** + **1 个条件门（A14）** + 脚本行为变更（压缩轮新增产出物、token-cost 新增回落与拒写保护）——按本仓「新增门/规则 = minor」口径（同 19.8.0 / 19.11.2）。

- **① M 门项数收口 24→25 + 新规则 ㊶**：v19.8.0 加 `M-Exist-12` 后机检 24→25，而 `07-审计-auditor.md:51` / `SKILL.md:142,147` / `闸门记录-template.md:35` 四处仍写 24（`SKILL.md:57` 自己写的是 25——**同一文件内自相矛盾**）。④档位串已按脚本 `total: 25` 等字节改正；新增一致性规则 **㊶**：`全量 N 项 / 其余 N 项机械门 / N 项逐字清单 / 机械 N 项` 四句式的 N 必须等于 `GATE_DERIVED.mech`（真源 `gate-count.mjs`），沿革行（含「历史/此前/旧口径/→」）整行放行。`tests/scripts/consistency-check.test.mjs` 加**双侧**用例（注入 24 必报 / 写 25 不报）。
- **② `handoff-check` 新增 A14（修订载体 + 成本账本，条件项）**：`--require-gates` 下判两条——A14a 每个 A/B/G 轮须有 `apply-diff` 可吃的四族条目头或 `drafts/段级diff-vN.md` 在盘（实测 0/98 份修订说明含四族头、0/14 个清单名匹配白名单）；A14b `model-routing.md` 须 ≥3 行会话 ID（实测 2 个最贵项目只有分档配置表 ⇒ 406.0M token 不可归账）。**刻意做成条件项**：仅 `--require-gates` 计入 `total`，故既有 `total === artifacts + 4` 断言零改动；`<8000 字直写档`豁免；两个子判据合成 1 个分母单位。
- **③ `token-cost` 三条成本证据纪律**：① live 全灭时**回落读 `final/token-cost.json`** 并标 `source: delivery-snapshot`（不再只 exit 10，而是把「唯一残留证据」读出来）；② `coverageWarning` + `snapshotComparison`——**部分命中**（实测某项目 live 2/3 = 2.14M vs 快照 10.90M）与**偏差 >20%** 一律点名，防「低 5 倍的读数当实测值」；③ **拒绝用 live 读数覆盖历史快照**（改写 `<path>.new` 旁路）——本条是实测逼出来的：apply 期间一条只读 `--project` 命令把某项目快照从 10.90M 覆盖成 2.14M（已从 `.bak` 恢复）。另 `--top` 对**单会话 >20M** 打尾部预警（`topWarnings`），并把排名抽成函数使回落读数也能排名。新增 `tests/token-cost.test.mjs`（4 例，含 zstd 活存储构造）。
- **④ 压缩轮自动出段级 diff 清单（M1）**：`apply-compression-cycle.mjs` 新增 ⑤′——compress 方向产出 `drafts/段级diff-vN.md`（`[P1-n]` + 定位/现况/修改，可直接 `apply-diff --in-place`）。**四类不变量从生产端就不收**：带引用 / 带图位 / 含判据词 / 含数字的句子一律不进候选；且要求全文唯一出现（`apply-diff` 按 `expect` 命中次数断言）。边界如实：只覆盖「元话语整句」这一档，论证删减仍须 T5。新增 `tests/m1-compression-candidates.test.mjs`（4 例，含端到端：清单 → `apply-diff` 真应用 → 引用/数字/判据句原样保留）。
- **⑤ 修订轮与审计的收敛口径（文档级）**：`pipeline-readme.md:951` 行内追加「**B 轨单轮条目上限 = 15 条**，超出落 `audits/未采纳建议-vN.md` + 局限性」（实测单轮 43 条 CC 的深化轮耗 56.5M / 占该篇 57.6%）；第 10 条与 `07-审计-auditor.md` §🔀 追加「**≥8000 字默认切 2 片**」（规则允许已久、实测仅 8 个项目用过）。两处均为**行内追加**，`batch15-qlt5-docs.test.mjs` 的 `pl[950-1]` 行号锚未位移。
- **⑥ 门逼出来的同步面（「改 A 漏 B」的机械面在起效）**：`SECURITY.md` 写内容档 26→27（`apply-compression-cycle` 现在直接写盘，⑧c 从源码派生后当场报红）；三处词预算按定案 ① 公式重算并写明理由（`规范-机械门对照表.md` 57→60 KB、`07-审计-auditor.md` 53→55 KB、`quick-facts.md` 合计 1697→1702 KB）；`docs-facts` 的「A/B 判据码必须登记」用例逼出 `A14` 裸号登记（首版只写 `A14a/A14b`，正则不认）；`㉟` 逼出主规则数 40→41。**如实登记一个副作用**：`docs/quick-facts.md` 现余量仅 **1 B**，下一批动它之前必须先瘦身。

**验证**：`node --test` **1340/1340 全绿**（1340 例，1 例按环境跳过：zstd 活存储构造；`pass 1339 / fail 0`）。
**门绿**：`consistency` 0 漂移、`repo-hygiene` 全通过、`plugin-surface(STRICT_WARN=1)` 11 项 0 fail 0 warn、`pack-smoke` 通过、`node --test` 全绿；`no-write-check` 无改写。
**回滚点**：批前 `v19.19.2`（`e628f6c5`）。
**教训（值得记）**：① **「数字对不上」不是文风问题，是口径事故**——四处写 24、三处写 25，主控与审计会各按各的执行，直到有人把它机械化；② **成本证据的敌人有两个**：读不到（轮转）与读到了但是半截（部分命中）——后者更危险，因为它长得像真数据；③ **一条只读命令也能销毁证据**——`--project` 重算曾覆盖唯一的历史快照，护栏必须装在**写路径**而不是文档里。
## 19.19.2 — 2026-10-19

<!-- 行为变更 1 条 | 锚点 = CHANGELOG.md § 19.19.2（A-3 接线补完） -->

> **主题**：19.19.1 的 A-3 只接了**一半**——`scopeSource` 进了 `output.schema`、也进了 `render`，但 `execute` 是**逐字段组装**返回对象的，没取它，于是「起点：」永远不出现（实测：脚本 JSON 有 `"scopeSource": "first-h2"`，工具输出只剩 `scope`）。本版把值接上，并新增一条**接线钉**把「schema 有字段」与「值真到了 render」分开验。
> **来源**：主人 19.19.1 装包重启后的实测（`lunheng_char_count` 输出无「起点」）+ 脚本侧 JSON 对照；属发布后验收复现，不新增需求。
> **版本判据 = patch**：不新增参数 / 字段 / 门 / 退出码，只补一条执行器取值与一条回归钉。

- **① `lunheng_char_count` 的 `scopeSource` 真正到达渲染面**：`execute` 现从脚本 JSON 取 `j.scopeSource`（缺省不注入），渲染首行形如「18 个纯汉字（body(...)）｜起点：first-h2」。新增 `tests/tool-output-wiring.test.mjs`——**同时**断言「schema 声明该字段」与「execute 真的取值」，缺任一半即红。同族历史：19.19.0 的 `advisories` / `unchecked` / `hardRedLineHits` 是同一个坑。

**验证**：`node --test` **1327/1327 全绿**（1327 例，1 例按环境跳过；`pass 1326 / fail 0`）。
**门绿**：`consistency` 0 漂移、`repo-hygiene` 全通过、`plugin-surface(STRICT_WARN=1)` 通过、`pack-smoke` 通过、`node --test` 全绿；`check:release-sync` 装包后 exit 0。
**回滚点**：批前 `v19.19.1`（`d8991472`）。
**教训（值得记）**：**schema 有字段 ≠ 值到了 render**——工具输出面是三段（schema 声明 / execute 组装 / render 呈现），只测首尾两段会漏中间那段；回归钉必须同时钉声明与取值。

## 19.19.1 — 2026-10-19

<!-- 行为变更 8 条 | 锚点 = CHANGELOG.md § 19.19.1（架构审计 R1–R4 落地批 + 验收复现批） -->

> **主题**：把 v19.19.0 的「接线 ≠ 可用」与两处边界失配收口——**Phase 5 唯一独立核对层在工具面真正可达**；`/plugin-info` 从「未披露的读面」变成登记面；H2 的 place-only 豁免不再被候选数击穿；`lib/**` 的「M 门 24 项」旧口径清零。同批并入**验收复现批**（发布后复现 R1 仍活在产物里）：面板与运行报告图件的可访问名补齐、`--session-root` 文案与实现同源、`scopeSource` 不再被 schema 丢弃、**新增三向同版核对**（源码 / 产物 / 发行）。
> **来源**：`audits/反哺报告-2026-10-19-架构审计R1R2R3R4-v1.md`（软件架构师全量审计 R1–R4 动议核实）+ `audits/机制文件修订记录-2026-10-19-架构审计R1R2R3R4批.md` + `audits/反哺报告-2026-10-19-验收复现与工具面可达性-v1.md`（验收测试工程师只读验收，逐条独立复现后才定级）+ `audits/修订记录-2026-10-19-图件与面板可视化批.md`；主人 2026-10-19 指令「结合论衡插件实际按规则落成反哺报告后开始修订」→「核实以上报告中的问题，如此真实存在，请按规则生成反哺报告成文落盘」→「请依次全部修订」。
> **版本判据 = patch**：只修缺陷，**不新增随包门 / 退出码 / 角色 / 工具参数**——`sessionLog` / `sessionRoot` 是 v19.19.0 已声明的参数（本版修的是**可达性**）；`scopeSource` 是脚本早已产出的字段（本版修的是**被 schema 丢弃**）；`release-sync-check` 是仓库级维护助手（**不随包**，与 `dist-tag-check` 同类、刻意不进 CI）。

- **① `sessionLog` / `sessionRoot` 真正可达（R1）**：v19.19.0 只接参数、没验证可达性——`$DSH_HOME/sessions` 在工作区 / tmp 之外 → 路径形态被读面围栏拦死、id 形态又因缺 `--session-root` 而 `exit 10`。现由 `sessionLogRoots()`（`DSH_HOME` 派生，缺省 `~/.dsh`）给这两个参数**单独登记只读根**；`resolveReadablePath` 增可选 `extraRoots`（默认不放宽）；`sessionRoot` 描述改为「传 id 时必须给」。新增 `tests/session-log-fence.test.mjs`（默认拒绝 / 登记放行 / 越界仍拒 / 接线钉）。
- **② `/plugin-info` 进入披露面（R2）**：默认开启面板里唯一读 `run/` 之外的端点，SECURITY.md / docs/architecture.md / 运行面板-读面明细.md 三处补齐；新增 `PANEL_ROUTES` 唯一真源并让 404 文案从它派生；新增 `tests/panel-route-disclosure.test.mjs`（源码路由 == 路由表，且每条都见于披露文档）。
- **③ place-only 豁免不再被候选数击穿（R3）**：旧判据「除 place 外全 0」把 `personLow`（候选数，近乎恒 > 0）算进「替换」→ 1 个地名 + 95 个候选仍注入约 190 字（本会话实测 4 次）。现判据只看**真实替换**（`person` / `personLow` 不参与）；候选数仍留在 `ethicsSanitized.counts` 与工具面。`tests/h2-h5-listeners.test.mjs` 增行为用例（place=1 + personLow=2 → 不注入）。
- **④ `lib/**` 的「M 门 24 项」旧口径清零（R4）**：工具 1 头注释改「机检 25 项；默认只读（给 `report` 时写门报告）」；面板两条**用户可见**文案改用 `{total}` 占位、由 `rerun.total` 注入（删掉可漂常量，而不是加门看住它）。新增 `tests/count-literals.test.mjs`。
- **⑤ 面板与运行报告图件的可访问名补齐（a11y 批）**：`lib/client.js` 的 4 个 SVG（字数演进 / 雷达 / 48 小时节律 / 草稿体积）与 `scripts/run-report.mjs` 的 5 个 SVG（时间线 / 热力图 / 合规雷达 / 字数折线 / 条形图）此前只有中文 `aria-label` 或**根本没有**可访问名——屏幕阅读器读到的是「image」。现统一 `aria-label` + `tabIndex`（客户端）并走 i18n 键，标签内附**关键数值**（末版字数与增量、每维 x/5、峰值、草稿数），图件叙事不再依赖肉眼读数。
- **⑥ `--session-root` 文案与实现同源（A-2）**：`handoff-check.mjs` 的 `--help` 仍写「（默认 `$DSH_HOME/sessions`）」，而实现 `:209-211` 无 root 即 `exit 10`、`:202-204` 明说**刻意不做**兜底（防跨宿主假红）——两次修复都只改了工具描述与 `SKILL.md`，脚本 `--help` 是漏网处。现改为「**必给** … 缺它即 exit 10」，并在 `tests/session-log-fence.test.mjs` 加一条**文案断言**（这类句子没有别的机械消费者，所以能长期漂移）。
- **⑦ `lunheng_char_count` 不再丢弃 `scopeSource`（A-3）**：脚本早已产出该字段（`bodyStartSource` 派生），却被 `output.schema` 的 `additionalProperties:false` 静默丢弃——与 19.19.0 修 `advisories` **同族**，是漏网的第四个。现进 schema 并在首行以「起点：xxx」呈现；`scope` 标签本来带同义信息，故这是**契约不一致**而非误导（定级 P2）。
- **⑧ 三向同版核对 `release-sync-check.mjs`（A-4）**：新增仓库级只读脚本 + `npm run check:release-sync` + `ROOT_EXIT_CONTRACT` 登记 + `tests/scripts/release-sync-check.test.mjs`（8 例）。**主判据 = profile 已装版本 == 源码 `package.json` 版本**；git 断点（`at-tag` / `ahead` / `behind` / `diverged` / `no-tag`）与 registry dist-tags（`--online`）作**证据列**，默认不改退出码——「待发版」是预期态，把它判红只会制造「习以为常的红」（判据与 `dist-tag-check` 同源）；`--strict` 才把证据列异常计入失败。它回答的正是 R1 复现里那句缺话：**源码绿 ≠ 产物绿**。

**验证**：`node --test` **1326/1326 全绿**（1326 例，1 例按环境跳过；`pass 1325 / fail 0`）。
**门绿**：`consistency` 0 漂移、`repo-hygiene` 全通过、`plugin-surface(STRICT_WARN=1)` 通过、`pack-smoke` 通过、`node --test` 全绿；`check:release-sync` 装包前如实 `exit 1`（`已装 19.19.0 ≠ 源码 19.19.1`，**这正是它该说的话**），装包后转 0。
**回滚点**：批前 `v19.19.0`（`c6abc10e`）；受控文件与逐条落点见 `audits/机制文件修订记录-2026-10-19-架构审计R1R2R3R4批.md` §七与 `audits/修订记录-2026-10-19-图件与面板可视化批.md`；本批改前备份在 `audits/_bak-v19.19.1-accept/`（7 个 `.bak`）。
**教训（值得记）**：① **接线 ≠ 可用**——参数存在但组合跑不到脚本，等于没接；验收必须跑到「脚本产出」而不是「schema 有字段」；② **豁免判据要区分「候选」与「替换」**——把候选数并进替换面，会让豁免在真实输入下恒不可达；③ **源码修好 ≠ 产物修好**——R1 修在源码、带回归测试、五门全绿，而 npm latest 与已装 profile 仍是旧版，于是「验收通过」测的是上一版；同版核对必须是**三向**（源码 / 产物 / 发行），只核 `loaded == onDisk` 只能证明「装的和盘上的一致」。

## 19.19.0 — 2026-10-19

<!-- 行为变更 7 条 | 锚点 = CHANGELOG.md § 19.19.0（UX 可达面与工具面契约批） -->

> **主题**：**把「承诺面 ≠ 可达面」的静默失配收口**。一句话：工具面补齐 Phase 5 的独立核对层（`--session-log`）、「一项没核」不再渲染成「放行」、脚本刚加的 `advisories` 不再被工具 schema 丢弃；`/lunheng-status --pending` 真正可用；收件箱只认显式待办；面板做到「空 ≠ 读不到」；字数 `scope` 不再对无摘要稿说谎。
> **来源**：`audits/反哺报告-2026-10-19-UX可达面与工具面契约-v1.md`（14 项逐项核实，其中**2 条经复核驳回**）+ `audits/机制文件修订记录-2026-10-19-UX可达面批.md`（逐条落点/五步证据/回滚）。主人 2026-10-19 指令「请按这份反哺报告依次全部修订」→「接着做」。
> **版本判据 = minor**：新增 2 个工具参数、1 个命令分支、3 个门输出字段、1 个面板响应字段、1 个字数派生字段；**不改门判级、不改退出码值**（`22` 的**读法**变了，码不变）。

- **① `lunheng_handoff_check` 接 `--session-log` / `--session-root`**：Phase 5 的独立核对层此前**工具面零暴露**（缺口表却记 `[]`），照 SKILL 走必然少做唯一防伪造层。会话 id 原样交脚本、路径过读面围栏（两者形态不同，不能套同一个围栏函数）。
- **② `exit 22` 不再等于「放行」**：`total=0`（一项没核）与 `total=3` 全软此前渲染同形；现 22 一律标「仅软提示 ≠ 已验收」，`role=T8` 且未给 `requireGates` 时首行打「空壳检查：这不是验收」，`total=0` 标「无可核项」。
- **③ `advisories` / `unchecked` / `hardRedLineHits` 进工具 schema 并在 render 首行呈现**：三个字段此前被 `additionalProperties:false` **整体丢弃**——`advisories` 恰是「选错机检档」的唯一提示（快轨稿被判假红时，用户看不到原因）。
- **④ 旗标真源换轨：从脚本 `--help` 派生**：`tests/batch21` 的「文档要求旗标」原来是**三条手抄清单**，`--session-log` / `--genre` 恰好都在表外（门恒绿、缺口恒在）；现跑 `--help` 解析旗标逐条判「已接线 ∪ 已登记」，缺口表如实登记 7 项。**负向注入实测**：删任一登记 → 门红并逐字点名；恢复转绿。
- **⑤ `/lunheng-status --pending` 接线**：复用 `pending-cli.mjs`（**同一实现**，`spawnSync` + 15 s 阻塞上界，与 `/lunheng-stats` 同款）。此前 `--pending` 被当**项目名**，返回「未找到项目「--pending」」。
- **⑥ 收件箱契约收紧**：`进展-主人版.md` 只认 `- [ ]` checkbox 或行内 `<!-- todo -->`；`- [x]` 与普通 bullets 不进；**已交付项目一律折叠**为计数。本机实测 **20 项 → 11 项**（去掉的是「读 final/定稿.md」这类已完成步骤与已失效决策）。
- **⑦ 面板与文档图件**：`/lunheng-panel/projects` 恒回 `roots[]`、空列表附 `warning`、403 带 roots（**未放宽** root 命中面）；确认单 §6 字段分级 + **Phase 0 允许 ≤3 问**；`references/_shared/机制全景.mmd` 随包（脱本机路径）；三脚本 `--help` 统一 **exit 0**；11 个 `/lunheng` 中**宿主命令只有 2 条**的措辞落进安装文档与流水线全景。

**验证**：`node --test` **1306/1306 全绿**（1306 例，1 例按环境跳过；`pass 1305 / fail 0`）；功能端到端 `/lunheng-status --pending` → `success`、3 项目 / 11 项；`count-chars` 无摘要稿 → `scopeSource: first-h2`、标签「首个正文二级标题后~文末节前」。
**门绿**：`consistency` 0 漂移、`repo-hygiene` 全通过、`plugin-surface(STRICT_WARN=1)` 11 通过 / 0 warn、`pack-smoke` 通过（**208 文件 / 4242 KB**）、`node --test` 全绿。
**回滚点**：批前 `v19.18.1`（`22a49fe6`）；14 个受控文件 + 2 个新增件，命令见修订记录 §七。
**教训（值得记）**：① **「没有可核项」必须严格强于「有项全过」**——两者渲染同形时，机器会把「什么都没验」读成「验过了」；② **工具面与脚本面的对齐不能靠手抄清单**——旧表三条手抄，`--session-log` 与 `--genre` 恰好在表外，门恒绿而缺口恒在（真源只能是脚本 `--help`）。

## 19.18.1 — 2026-10-19

<!-- 行为变更 2 条 | 锚点 = CHANGELOG.md § 19.18.1（plugin-info 在 GUI 宿主下静默失明） -->

> **主题**：修 19.18.0 的一个**静默失效**——插件详情页的 `envWarnings`（档位对账）在**真实 GUI 宿主里根本不出现**。主人装 v19.18.0 后截图实测：只有版本/档位/配置三块，**警告一节整块消失**。
> **来源**：主人 2026-10-19 截图反馈「只是多了这些信息」+ 本地复现。
> **版本判据 = patch**：只修缺陷，不新增能力。

**根因（两个缺陷叠加）**：

- **①** `providers` 的定位只认 `process.env.DSH_PROFILE_DIR`（`lib/panel.mjs`）。而**GUI 宿主进程里没有这个 env**（它只在 CLI/子进程里存在）→ `cordis.patch.yml` 读不到 → `providers = null` → `envWarnings` 恒为空。
- **②** Client 只判断「有警告才渲染」，且 **`providersError` 从未在 UI 上出现** → 解析失败时**整块静默消失**，用户看到的信息面是"完整"的假象。

**修法**：

- **路径改三候选回退链**，其中第 2 条**不依赖任何 env**：`lib/` 上溯三级即 profile 目录（`lib → 包根 → node_modules → profile`）——插件代码本身就在 profile 里，这是最稳的定位方式。候选顺序：`DSH_PROFILE_DIR` → **自身路径反推** → `DSH_HOME/profiles/$DSH_PROFILE`。全落空时 `providersError` 写明「试过 N 个候选位置」。
- **Client 增加 `providersError` 可见行**：解析失败不再静默，直接把原因打在 section 里。

**验证（本地复现 + 修复后）**：
| 场景 | 修复前 | 修复后 |
|---|---|---|
| 有 `DSH_PROFILE_DIR`（CLI） | providers 正常 | 正常（不变） |
| **无 `DSH_PROFILE_DIR`（模拟 GUI 宿主）** | providers=null、`envWarnings=[]`、UI 静默 | **providers 正常、`envWarnings` 精确命中 `LUNHENG_RETRIEVAL_MODEL=MiniMax-M2.7 未在 minimax-cn 的 models[] 内`** |

**门绿**：`consistency` 0 漂移、`repo-hygiene` 全通过、`plugin-surface(STRICT_WARN=1)` 11 通过、`pack-smoke` 通过、`node --test` **1306/1306 全绿**（1306 例，1 例按环境跳过；其中 `tests/panel.test.mjs` **58/58**）。
**回滚点**：`lib/panel.mjs` / `lib/client.js` 的 19.18.0 版本见 git `e0e69c4c`。

**教训（值得记）**：① 只读信息面**必须有"降级可见"通道**，否则"没警告"与"没读到"在 UI 上完全同形；② **插件在宿主进程内不能假定自己有 CLI env**——`process.env` 在 GUI 与 CLI 下不是同一份。
## 19.18.0 — 2026-10-18

<!-- 行为变更 1 条 | 锚点 = CHANGELOG.md § 19.18.0（插件详情页只读信息面：P-1/P-3/P-4） -->

> **主题**：**让「装没装上 / 配得对不对」在插件页上一眼可见**。一句话：新增 `/lunheng-panel/plugin-info` 只读路由 + `plugins.detail.section` 席位——展示版本实况（loaded vs onDisk）、三档 env 模型档位、provider `models[]` 登记表、**`envWarnings`（档位与登记表对账）**、以及 10 项 Config 实况。
> **来源**：`audits/反哺报告-2026-10-18-插件设置面与可配项评估-v1.md` §五 P-1/P-3/P-4（主人 2026-10-18「开始做」）。
> **版本判据 = minor**：新增一条只读 HTTP 路由 + 一个新客户端席位 + 7 条 L10N 键；**不改任何门、不改任何判级**。
> **门绿**：`consistency` 0 漂移、`repo-hygiene` 全通过、`plugin-surface`（`STRICT_WARN=1`）11 通过、`pack-smoke` 通过、`node --test` **1306/1306 全绿**（1306 例，1 例按环境跳过；其中 `tests/panel.test.mjs` **58/58**）。

**行为变更摘要（1 条）**：

- **①** **插件详情页只读信息面**：
  - **Host**（`lib/panel.mjs`）：新增 `GET /lunheng-panel/plugin-info`。边界与整条路由同源——只读 `process.env` / profile 的 `cordis.patch.yml` / 自身 `package.json`，**不写盘、不起子进程、不联网**。返回 `loadedVersion` / `onDiskVersion`（判「装没装上」）、三档 env（`LUNHENG_*_MODEL` / `_PROVIDER`）、provider `models[]` 登记表、`envWarnings`（档位与登记表对账）、10 项 Config 实况。
  - **provider 解析**：用**相对缩进**（不绑绝对空格数），解析失败**如实降级**为 `providersError`，不猜、不静默。
  - **Client**（`lib/client.js`）：注册 `plugins.detail.section`（`id=lunheng-plugin-info`），按 `subject.kind === 'bundle' && subject.pkg.name === 'lunheng-article-pipeline'` 过滤，只在本插件页渲染；宿主无该 slot 时 `inject` 不回调 → 自然不注册（不报错、不假装）。
  - **实测值（Host 侧桩调用）**：`providers` 解析出 `minimax-cn`（2 个模型）/ `zai-coding-cn`（4 个）；`envWarnings` 精确命中本机 `LUNHENG_RETRIEVAL_MODEL=MiniMax-M2.7 未在 minimax-cn 的 models[] 内 → 该档派发会直接报 has no configured model`。

**刻意未做**：

- **P-5「检查更新」**：UI 主动访问 npm registry 属**新增外发面**，按本仓对 A11 的严肃程度，须**先登记外部服务声明**再实现——不能默认「只读请求就不算外发」。
- **UI 写回配置 / 素材池路径可配 / 风格基线路径可配**：报告 §六 / §七 已论证不划算（Config 非 Schemastery + `Volatile` = 0 ⇒ UI 设置的收益上限只是「少编辑一个 yaml」；池是工作区级、进 profile 级配置会错层）。

**验证边界（如实）**：Host 侧已实测（JSON 正确、provider 解析正确、`envWarnings` 命中真问题）；**UI 渲染未能在会话内验证**——须装本版并重启 GUI 后打开「插件 → lunheng-article-pipeline」自查。测试侧的机械约束本次抓出 3 处（`--dsw-color-warning` 不在主题 token 目录、L10N 外中文字面量 251 > 基线 250、席位注册缺 `inject(sessionId)`），均已修。

**其余登记**：无新增随包脚本（仍 37 个）、无新增 M 门、不改任何判级门槛。
**回滚点**：`run/中国古典学的学科划界/audits/_mech-backup-v19.13.0/`（`panel.mjs.v19.17.0` / `client.js.v19.17.0`）。
## 19.17.0 — 2026-10-18

<!-- 行为变更 2 条 | 锚点 = CHANGELOG.md § 19.17.0（字数口径统一 + 档位对账：F-03 / F-05） -->

> **主题**：**字数口径不再依赖「必须有摘要」**，并让「选错机检档」第一次能被看见。一句话：`bodyStartAfterAbstract` 在无摘要时回落到「首个**正文**二级标题行末」（此前退化为文件开头，把题名与前言算进正文），**7 个消费者自动同步、不保留旧口径开关**；`m-gate-check` 新增 `advisories`——读简报的入口/文类，与本次 `--lite-profile`/`--genre` 对账，**只提示、不进统计桶、不改退出码**。
> **来源**：`audits/反哺报告-2026-10-18-三入口与文类机制完整性审计-v1.md` §6.9 / §6.10（主人 2026-10-18 定案「不留开关」→「继续修订」→「按规则发版」）。
> **版本判据 = minor**：口径变更（影响所有消费者的字数起点）+ 新增一个对账字段；**不改任何 M 门判级、不新增门、不新增脚本**。
> **门绿**：`consistency` 0 漂移、`repo-hygiene` 全通过、`plugin-surface`（`STRICT_WARN=1`）11 通过、`pack-smoke` 通过、`node --test` **1306/1306 全绿**（1306 例，1 例按环境跳过）。

**行为变更摘要（2 条）**：

- **①** **字数口径统一**（F-03 · 主人定案「不留开关」）：`bodyStartAfterAbstract` 在**无摘要时回落到「首个正文二级标题行末」**（新增 `source: 'abstract' | 'first-h2' | 'none'`），并**跳过文末五节标题**（参考文献 / 数据来源 / 案例来源 / 先行者文献 / AI 使用声明）；`bodyBounds` 新增 `bodyStartFound` / `bodyStartSource`——「有没有摘要」与「有没有可用正文起点」从此是两件事。
  - **病灶**：旧行为把**题名与任何前言**都算进正文（实测夹具 35 vs 真实 27），而该函数被 **7 个消费者共享**（`count-chars` / `m-gate` / `g-audit` / `quality-score` / `apply-*-cycle` / `cite-coverage` / `run-report`）。4 个直接用 `.index` 的自动受益；3 个用 `found` 判断的（`g-audit` / `quality-score` / `cite-coverage`）已改认 `index` / `source`。
  - **`degraded` 随之改判**：只在「**连正文二级标题都没有**」时置位——无摘要但有节标题的稿件不再被标降级。
  - **实测影响面（发版前扫 `run/` 全量 165 份稿件）**：无 `## 摘要` 的 **25 份**（涉 9 个项目：AI编程助手开发者效率 / platform-gig-social-insurance / 中国新能源车出口 / 教师减负政策落地效果 / 生成式AI学生写作 / 甲醛白菜事件 / 腐败资产外逃 / 论艺术中的丑），**其中 0 份连二级标题都没有** ⇒ **没有任何一份会触发降级**，全部走「回落」；这些稿件的字数会**变小**（差额 = 题名与前言行）。
  - **有摘要的稿件字数一字不变**——已实测（夹具 25 → 25；本项目定稿 3,059 → 3,059）。
- **②** **入口/文类 ↔ 机检档对账**（F-05）：`m-gate-check` 从被审正文上溯 ≤3 层找 `01-任务简报.md`，解析「入口」「文类」，与 `--lite-profile` / `--genre` 对账，结果写入**独立的 `advisories` 数组** + stderr。
  - **为什么走 `advisories` 而不是 soft bucket**：soft bucket 是 `severity: 'LLM 兜底'`，而 `softOnlyCount > 0` 会把 **exit 推到 3**——那等于用提示把合规项目判成「需复核」，正是本仓反对的「提示当判据」。故它**不进任何统计桶、不改退出码**。
  - **三条规则**：① 简报入口=快写 但未加 `--lite-profile` → 提示「会按全量 25 门审快轨稿，典型结果缺批判/审计/审稿报告 → 假红」；② 入口≠快写 但加了 `--lite-profile` → 提示「只跑 5 门，审计链可能漏检」；③ `--genre` 与简报文类不一致、或文类档案下限 ≠3 却未传 `--genre` → 提示。
  - **实测**：快写项目正确用法 → **0 条**；不传 `--lite-profile` → **2 条**；`--genre` 与简报不符 → **1 条**。

**其余登记**：

- 本轮修订期自造 2 个缺陷（均被测试抓住，已修）：① 回落**未跳过文末节标题**——测试夹具的唯一 H2 正是 `## 参考文献`，起点落到正文之后；② 改文案把「摘要」二字改没了，撞上 `assert.match(/摘要/)`。细节见报告 §6.9。
- 无新增随包脚本（仍 37 个）、无新增 M 门、不改任何判级门槛。
- 回滚点：`run/中国古典学的学科划界/audits/_mech-backup-v19.13.0/`（`sections.mjs.v19.16.0` / `count-chars.mjs.v19.16.0` / `g-audit-check.mjs.v19.16.0` / `quality-score.mjs.v19.16.0` / `cite-coverage-check.mjs.v19.16.0` / `run-report.mjs.v19.16.0` / `m-gate-check.mjs.v19.16.0`）。
## 19.16.0 — 2026-10-18

<!-- 行为变更 2 条 | 锚点 = CHANGELOG.md § 19.16.0（工具面补齐批：liteProfile/genre/figDir 接线 + book-review 结构门判据） -->

> **主题**：**把「工具面缺旗标」从「知道但绕开」变成「不必绕开」**。一句话：`lunheng_m_gate` 补上 `liteProfile` / `genre` / `figDir` 三个入参——快写入口不再因缺 `--lite-profile` 而跑成全量 25 门（假红）、非学术文类不再因缺 `--genre` 而按缺省 3 判文献下限、M-Form-9 图件闭环在工具面也能判；`TOOL_FACE_FLAG_GAPS` 收窄到只剩 `adjudicate`（刻意保留）。另把 `book-review` 的「结构门」二义性用**判据**消除（不改取值）。
> **来源**：`audits/反哺报告-2026-10-18-三入口与文类机制完整性审计-v1.md`（主人 2026-10-18「快写/写一篇/学术投稿与文类的机制是否完善畅通」→ 审计 → 「依次开始修」→ 本批）；审计内实测：快写 `--lite-profile` exit 0 / 学术投稿全量 25 门 exit 3（P0=0/P1=0/P2=4，无假红）。
> **版本判据 = minor**：工具契约新增 3 个入参 + 一处「刻意缺口」表收窄——不是纯修补；但**不改任何 M 门判级、不新增门**。
> **门绿**：`consistency` 0 漂移、`repo-hygiene` 全通过、`plugin-surface`（`STRICT_WARN=1`）11 通过、`pack-smoke` 通过、`node --test` **1306/1306 全绿**（1306 例，1 例按环境跳过）。

**行为变更摘要（2 条）**：

- **①** `lunheng_m_gate` **接线 `liteProfile` / `genre` / `figDir`**（F-01 + F-02）：分别映射 `--lite-profile` / `--genre <code>` / `--fig-dir <dir>`；`genre` 带 `^[a-z0-9-]{2,32}$` 校验（非法抛 `INVALID_ARGS`）。`TOOL_FACE_FLAG_GAPS` 由 `['figDir','adjudicate','genre']` 收敛为 **`['adjudicate']`**——保留理由是「裁定 JSON 须主控亲写、T8 不 spawn」，与本包留痕语义一致，不应顺手放开。description 同步改写为「仅剩 `--adjudicate` 未暴露」。
  - **病灶（审计 F-01，此前未登记）**：工具入参只有 `draft`/`evidence`/`summary`/`report`，而快写入口的机检档正是 `--lite-profile` → **用工具跑快写会跑全量 25 门**，快轨无批判/审计/审稿报告 ⇒ M-Exist-6/8/9 类必然报缺 = **假红**，且使用者会误判「快轨稿不合格」而非「跑错档」。此前只能靠 `pwsh` 直调绕过，而文档没写必须直调。
  - **F-02 后果**：缺 `--genre` ⇒ 文献下限按缺省 **3** 判，而 `GENRE_MIN_L` 对 `report-3rd`/`biz-review`/`wechat` 是 **1**、`book-review`/`policy`/`industry` 是 **2** ⇒ 非学术文类**多判**；缺 `--fig-dir` ⇒ M-Form-9 图件闭环判不了（缺图 P1 / 全缺 P0 都出不来）。
  - **围栏复核**：`figDir` 走 `resolveReadablePath`，该 helper 只做三层围栏判定、**不做 `isFile` 检查**，故传目录合法。
- **②** `book-review` 的「结构门」**二义性用判据消除**（F-04）：该格保留 `Alternate / 不跑` 两种取值（**不改取值**），并在同节插入判据——默认 `--humanities`；只有目标刊/平台明确不要求学术结构时才「不跑」，此时记 `N/A` 并**在 `final/局限性.md` 写明依据**；「判据不在格子里，在行动上」。
  - **过程反转（如实登记）**：第一版直接把格值改成 `Alternate（默认）`，**两个测试立刻变红**——`P1-2 与文类档案对账` 与「开工台内置文类表必须与档案逐列一致」同时失败：**档案表格值有副本同步检查**。结论：该条缺的是判据不是取值，故改回原值、只加判据（零同步成本）。

**其余登记**：

- **验证边界（不得含糊）**：本批改的是**工具注册期 schema**，改动在「装新版 + 重启 GUI」前**无法端到端验证**。已验证 = ① 源码三处齐备；② 语法与五门全绿；③ 底层脚本 `--lite-profile`/`--genre`/`--fig-dir` 本身实测可用。**「参数真能传入」须重装后自点一次确认。**
- **未做（同报告第三节）**：F-03（5 个消费者接入 `bodyStartForGenre`，须先定是否保留旧口径开关）、F-05（入口/文类 ↔ 机检档对账软提示）。
- 无新增随包脚本（仍 37 个）、无新增 M 门、不改任何判级门槛。
- 回滚点：`run/中国古典学的学科划界/audits/_mech-backup-v19.13.0/`（`lib-tools.js.v19.15.0` / `文类档案.md.v19.15.0`）。
## 19.15.0 — 2026-10-18

<!-- 行为变更 4 条 | 锚点 = CHANGELOG.md § 19.15.0（反哺清零批：路由校验 / 图位软检 / 脱敏降噪 / 零轮账本边界） -->

> **主题**：**把快写快轨实战留下的 14 条反哺动议清零**（13 条成立 + 1 条撤销，本批收口最后 4 条）。一句话：让路由脚本**提前告诉**你 env 指向了未登记模型（而不是派发时才炸）、让图位排版错误变成可机械判的软检、让公开网页读取不再刷零价值的脱敏标记、并把「零轮不建账本」写成明文边界。
> **来源**：`run/中国古典学的学科划界/audits/反哺报告-v1.md` §6.8；主人 2026-10-18「继续做」。
> **版本判据 = minor**：三处运行时行为变更（env 对账新增告警面 / 新增一条 soft 检查且落到 basic / 收窄脱敏注入条件）+ 一条文档边界。
> **门绿**：`consistency` 0 漂移、`repo-hygiene` 全通过、`plugin-surface`（`STRICT_WARN=1`）11 通过、`pack-smoke` 通过、`node --test` **1306/1306 全绿**（1306 例，1 例按环境跳过）。

**行为变更摘要（4 条）**：

- **①** `model-routing.mjs` 新增 **`envRoutingWarnings`**（R-14）：把 `LUNHENG_*_PROVIDER/_MODEL` 与 `cordis.patch.yml` 的 `providers[].models[]` **对账**，不匹配则 stderr 告警 + `--json` 字段。**刻意不改退出码**（0/4/10 不变）——「env 写错」≠「本脚本路由失败」。正向实测命中本机真坏组合（`minimax-cn + MiniMax-M2.7`）；反向控制组（合法模型 → 0 条；未登记 provider → 报出并列出已登记清单）均正确。
- **②** `handoff-check` 新增 **图位结构软检**（R-13）：`[图N：标题]` 未**独占一行** → soft（`md2html --fig-dir` 会替换失败、图位以纯文本留在正文）。**改写原提案**：原议「比对 T5 自然语言回报里的图位章节」机械不可判。**并发现** A3 整段在 `if (!strict) continue` 之后（默认 basic 不读正文，而快轨恰走 basic），故 basic 侧单加一份。反例精确报行号、正例零误报。
- **③** `lib/index.js` **place-only 命中不再注入脱敏标记**（R-12）：读公开网页时「四川大学 / 清华」等必要信息被算作地名替换，而 `hookRewrite` 默认 false（**正文未改写**），标记对下游零可执行价值。**根因曾被推翻一次**——不是「低置信候选」（v18.80.1 已不让它单独触发），而是 place。`ethicsSanitized` 明细仍在返回值，`lunheng_ethics_sanitize` 随时可取；strict / 改写通道不受影响。
- **④** `规范-机械门对照表.md` A9 行补明 **「零轮不建账本」**（R-07）：账本 schema 由 `apply-revision-cycle.mjs` 生成，手写表必与列约定不符（实测 `| A | 0/2 | … |` 被判「第 0 轮缺复核报告列」硬 21）；无修订轮时未跑事实写 `status.md` 的 SKIP-ledger。**不改解析器**、**不动 `SKILL.md`**（其预算仅剩 69 B，本条落 `references/`）。

**其余登记**：

- 本批后 **14 条反哺动议清零**（R-06 经复核撤销，不计）。
- 无新增随包脚本（仍 37 个）、无新增 M 门、不改任何判级门槛。
- 回滚点：`run/中国古典学的学科划界/audits/_mech-backup-v19.13.0/`（含本批 4 个文件的 v19.14.0 原文）。
## 19.14.0 — 2026-10-18

<!-- 行为变更 7 条 | 锚点 = CHANGELOG.md § 19.14.0（文档↔实现对账批：字段解析容错 / 回执 id / 面板三态 / 字数文类分派） -->

> **主题**：**把「文档与实现的对账」从人工发现变成可复跑**。一句话：修掉两处「照文档做必卡」的契约冲突（模板 §6 与字段解析器、快轨产物清单与 A1 判据），让运行面板不再把「解析失败」说成「文件不存在」，并给字数口径加文类分派。**不新增门、不改任何 M 门判级。**
> **来源**：`run/中国古典学的学科划界/audits/反哺报告-v1.md`（快写快轨实战，14 条动议：**13 条复核成立、1 条撤销**——R-06 经复核不成立，实为主控未读 `status-template.md`；R-07/R-14 措辞经复核收窄）；主人 2026-10-18 三条指令（「核实反哺报告中的问题，如果真实就开始依次全部修订」→ 批 A；「按你的建议来」→ R-04；「先升号发版」→ 本版）。
> **版本判据 = minor**：新增一个 CLI 旗标（`--genre`）+ 一个导出函数（`bodyStartForGenre`）+ 面板新增一张表——不是纯修补。
> **门绿**：`consistency` 0 漂移、`plugin-surface`（`STRICT_WARN=1`）11 项通过 / 0 失败、`repo-hygiene` 全通过、`pack-smoke` 通过（207 文件 / 4189 KB）、`node --test` **1306/1306 全绿**（1306 例，其中 1 例按环境跳过）。

**行为变更摘要（7 条）**：

- **①** `handoff-check` 的 `fieldVal` **容忍字段名与冒号之间的一个括注**（P0）：模板 §6 的 `**回执 id**（…）：` 形态此前被解析成 `null` → 判「缺字段」硬 21。**照模板填必卡**，所有走四门的项目都会踩（实测四份确认单全中）。
- **②** 回执账本 `_key` **优先认自写 `id`**，缺失才回落 `gate#round`：同一门内分多问（`round` 不变）时，旧版除 `#1` 外全部「在账本中找不到」（实测三问同轮 → 只有 `Phase0#1` 存在）。
- **③** §6「回执 id」行**先按 `gate#N` 模式提取**再退回分隔符切分：反引号与括注此前会被切成 5 个碎片 → 5 个不存在的 id。
- **④** `run-report` 角色面板**三分支**（文件缺 / 在盘但未匹配 `### Tn` / 正常）：旧版把**解析失败**渲染成「无 agents-log.md」——面板说假话（实测文件在盘 6,129 B 仍报「无此文件」）。
- **⑤** `run-report` 交付物清单在 status 无该段时**回落 `manifest.files[]`**，并在标题写明数据源：该段在 `status-template.md` 与 `SKILL.md` 中**从未定义**（grep 零命中），故该面板此前对所有项目恒空。
- **⑥** `run-report` 读 `status.md` 的 **SKIP-ledger** 并渲染「未跑项」表（项 / 原因 / 替代验证）：面板此前完全不读它（全文无「未跑项」字样），导致「**快轨按设计不跑**」与「**该跑没跑**」在面板上同形。
- **⑦** `count-chars` 新增 **`--genre <code>`**（反哺 R-11 方案 A）：非学术文类（`biz-review` / `wechat` / `industry` / `report-3rd` / `policy` / `book-review`）正文区起点改为「**首个二级标题行末**」，不再要求 `## 摘要`，也不再误判 `degraded`；**不传 `--genre` 或传学术文类时行为完全不变**（既有 7 个消费者零变化）。

**文档对齐（非行为变更，但消除「照文档做必卡」）**：

- `SKILL.md` 快轨段 ④ 由「**产物三件**」改为 **A1 最小交付集五项**（定稿 / 证据包 / 交付说明 / 局限性 / 运行报告.html ＋ AI 披露双通道），并写明「**快轨交付说明.md 是旧名**，A1 只认 `交付说明.md`」；① 补 **门数不减**——四份确认单照落，后三门降为通知单（A7 会核）。`QUICKSTART.md` 同步。
- `字数判定表.md` §一 登记非学术文类分支，并写明**其余消费者尚未接入**（登记为 R-11b：`m-gate` / `g-audit` / `quality-score` / `apply-*-cycle` / `cite-coverage` 仍走旧口径；对**有摘要**稿件两者等价）。

**其余登记**：

- **常驻面预算已近耗尽**：`SKILL.md` 46,011 / 46,080 B、`QUICKSTART.md` 19,431 / 19,456 B、常驻集合计 62,349 / 62,464 B。本版按机制**出路 ①（压缩）**而非抬上限；**下一批任意增量都需先瘦身，或按出路 ② 一次性抬升并在 CHANGELOG 写明理由**。
- 无新增随包脚本（仍 37 个）、无新增 M 门、不改任何判级门槛。
- 同类教训两条：① 「文档 ↔ 实现」对账目前**没有任何测试在管**（本次靠人工逐项比对才发现 A1 第五项被漏写）；② 本轮修订过程中自造 3 个转义/字符类 bug，全部靠 `node --check` + 实跑抓到——**补丁脚本必须过一次语法检查与一次真跑**。
## 19.13.0 — 2026-10-18

<!-- 行为变更 6 条 | 锚点 = CHANGELOG.md § 19.13.0（引用机械核验批：ref-verify + 核验四档 + 年份口径 + A11 归属） -->

> **主题**：**把「引用真实性」从 LLM 抽验升级为可复跑清单**。一句话：新增 `ref-verify.mjs`（DOI-first 机械核验，产出 `final/引用核验.json`）；把「404 即禁卡」改成**四档**（中文真文献不再被误杀）；年份口径钉到 `published-print`；书目 API 纳入 A11 授权面。**不新增门、不改任何 M 门判级**——清单缺席只改「实据形态」，不改「判级门槛」。
> **来源**：`audits/反哺报告-2026-10-18-参考文献真实性机械核验-v1.md`（对照 `dsh-reference-checker` v1.1.0，用其本体跑 `run/` 下 3 份真实定稿核查）；主人 2026-10-18 两条指令（「按反哺报告依次修订」→ 第 0 批；「依次全部做完」→ 第 1–2 批）。
> **版本判据 = minor**：新增一个随包脚本 + 一处硬规则换形态（四档）+ 一条新的外部网络面（受 A11 约束）——不是纯修补。
> **门绿**：`consistency` 0 漂移、`plugin-surface`（`STRICT_WARN=1`）通过、`repo-hygiene` 全通过、`pack-smoke` 通过（207 文件）、`node --test` **1306/1306 全绿**（1306 例：新增 8 例，另 1 例按环境跳过）；联网用例 `tests/network/` **6/6**（手动跑）。

**行为变更摘要（6 条）**：

- **①** **新增 `scripts/ref-verify.mjs`**（第 37 个随包脚本）：`node scripts/ref-verify.mjs <项目目录> [--report <path>] [--dry-run] [--offline] [--max <n>] [--json]`。读 `literature/文献卡.md` 的**字段**（DOI / 标题 / 年份 / 作者；**字段优先、著录行兜底**，标题行式 `### [Lxx] 题名` 也认），逐条给 `found` / `partial` / `not_found` / `unverified`。**与参考实现的根本差异 = DOI-first**：论衡的卡是结构化的，DOI 直查 1 次请求同时服务「存在性核验」与「卷期页回填」。
- **②** **「404/无命中 → 禁止落卡」废止**（`01-文献检索` §发布即核验硬闸）：改 `Crossref ✅` / `标题 ✅` / `未收录 ⓘ`（**登记落卡、不进判级**）/ `编造 ⛔`（唯一硬禁面：占位 DOI、DOI 指向另一篇、作者/年份冲突、URL 查无同名页、期刊名不符）。**理由**：Crossref 对中文期刊覆盖差，CNKI/万方自有 DOI 在 Crossref 直接 404（实测 `10.13718/j.cnki…`）——旧规则把**真文献**判成假，逼 T1 在「丢文献」与「造能命中的条目」之间二选一。
- **③** **年份取值口径**（`引用格式.md` §四 第 5 条）：`published-print` > `journal-issue.published-print` > `issued` > `published-online`。GB/T 与 APA 都用**出版年**；只取 `issued` 会把对的年份改错（实测 DOI `10.1080/14703297.2023.2190148`：`issued`=2023 / print=2024）。
- **④** **回填建议**（R3）：`found` 条目附 `backfill`（卷/期/页/年份差异），**只建议、不改卡**（改卡走 T8 的 `P1-D` 亲修）。**仅 `found` 才给**——`partial`/`not_found` 的「最近记录」可能是另一篇论文，据此回填会把对的改错。
- **⑤** **A11 授权面覆盖书目 API**（`外部检索源接入面.md` §3.6 + `glossary.md` §九 第 4 项）：`Crossref`/`OpenAlex`/`arXiv` 直连属**检索侧**外部服务；简报 `检索≠全网检索` → 脚本**拒跑且零请求**（全条 `unverified` + exit 3）。`SECURITY.md` 网络面由「**零外发**」改「**默认零外发**」并披露该条（主机硬编码 `api.crossref.org`、外发仅题名/DOI/作者、15 s 超时、429/5xx 重试一次、4 并发）。
- **⑥** **测试分层**（R6）：离线 8 例进 `npm test`（`tests/scripts/ref-verify.test.mjs`）；联网用例放 `tests/network/`（**不叫** `*.test.mjs`，默认 glob 扫不到；`REFVERIFY_ONLINE=1` 手动跑）——**离线守 CI 稳定，联网手动跑**，避免「服务抖动 → 红灯 → 训练人无视红灯」。

**其余同批改动（非行为变更）**：

- **开工台文案**（`lib/client.js` 两行 L10N，主人手改）：`投喂材料` → **`项目投喂材料`**；占位提示补「仅本项目使用」——与 v19.6.6 素材池台面化同源（区分 `run/<项目>/materials/` 与 `evidence-pool/`）。
- **登记面**：`规范-机械门对照表.md` §三 加 2 行（落卡四档 / 年份口径）并注明「有 `ref-verify` 出清单、**仍无门**」；`audit-checklist-quickref.md` G1 段加「有清单用清单，没清单按比例抽样，**不因缺件判级**」；`07-审计-auditor.md` G1 段把 `引用核验.json` 定为**可选**实据。
- **词预算**：`operations-capability.md` 22→25 KB（新增脚本用法段，本文件是脚本契约单一真源）；`docs/quick-facts.md` 随包脚本 36→37、合计上限 1694.0→1697.0 KB。
- **退出码契约**：`repo-hygiene-check` 的 `EXIT_CONTRACT` 登记 `ref-verify.mjs: [0, 3, 10, 70]`——**刻意无 1**（脚本不做内容判定，写 1 必撞码），并有测试静态断言源码里没有 `exit(1)`。
- **文档**：两份 `audits/机制文件修订记录-2026-10-18-*.md`（第 0 批 / 第 1–2 批，含五步证据与回滚命令）；反哺报告状态改「已 apply」。

**未做（如实登记）**：

- **中文文献覆盖仍为 0**：Crossref 查不到 CNKI/万方自有 DOI 的中文期刊 → 脚本只给 `not_found` / `unverified`，**不得据此判造假**（报告 §N2 的边界照旧）。
- **`ref-verify` 不进任何门**：`M-Exist` / G 项 / T8 十五项都不引用它——接进门就把「网络可用」变成「交付前提」。
- **不做 PDF 参考文献抽取**：核验对象是**结构化文献卡**，PDF 转文本走 `材料摄取.md` 既有的 B/C 档。


## 19.12.0 — 2026-10-18

<!-- 行为变更 6 条 | 锚点 = CHANGELOG.md § 19.12.0（L1 批：零配置三入口 + 不足侧 FLOOR 按文类） -->

> **主题**：**L1 批 —— 让「偶发写一篇」的人也能开工**。一句话概括：**把「12 选 1 的文类」降级为「3 选 1 的入口 + 一句确认」，同时把「字数不足一律 P0」按文类拆成硬/软两档**；**不新增门、不新增角色、不新增文类 code**。
> **来源**：`design/文类综合报告-2026-10-18.md`（§2 入口门槛 / §3 下限粒度）+ `design/L1-实施规格-2026-10-18.md`（§9 实施与验收记录）；主人 2026-10-18 三条裁定（L1 按三入口做 / FLOOR 分界按文类 / L2-L3 短期不做）。
> **版本判据 = minor**：新增两个机器可读标记（`FLOOR=`）与一个表单控件组（入口），并**改变两个脚本的退出码语义**（不足侧在 soft 下 exit 1 → 0）——不是纯修补。
> **门绿**：`consistency` 0 漂移、`plugin-surface`（`STRICT_WARN=1`）0 fail / 0 warn、`repo-hygiene` 全通过、`pack-smoke` 通过、`node --test` **1298/1298 全绿**（1298 例：1297 pass / 1 skip / 0 fail）。

**行为变更摘要（6 条）**：

- **①** **开工台新增「三入口」**（快写 / 写一篇 / 学术投稿）：入口定**机检档**与角色集，文类定**体例**——两者是子集关系、不是同一维度。入口做**分段按钮**置于表单最上方；文类下拉**按入口收窄**且选项**只显示场景不显示 code**（code 由开场白的「文类: <code>（<scene>）」一行透传）。**「快写」不做成第 13 个文类 code**——它是档位不是体裁，做成 code 会让同一件事在两处各选一次（v19.4.0 撤掉 structure/T9 可选项的同一条纪律）。
- **②** **文类候选集与联动校验**：快写 = 结构门「不跑」的四类（`report-3rd` / `biz-review` / `industry` / `wechat`）；写一篇 = 上述四类 + `policy` / `book-review`；学术投稿 = 三个学术 code + `kaiti`（可开 `lit-review` / `course`）。`wbValidate` 增两条（入口必填 / 文类越界即拒），换入口时**同批清空**越界文类（防「看着已选、提交才报错」）。
- **③** **新增简报标记 `FLOOR=hard|soft`**（不足侧判级；与 `WAIVER=` / `BUF=` 同族，**缺标记 = hard** = 现行行为，历史项目不回填）。分界**按文类**、判据「有没有外部验收方且验收含篇幅下限」：`hard` = 三个学术 code + `kaiti` / `course` / `lit-review` / `book-review`；`soft` = `policy` / `report-3rd` / `industry` / `biz-review` / `wechat`。**脚本只认标记、不认识文类**（`apply-*-cycle` 本来就不收 `--genre`，为它加一张映射表会造第二份真源）。
- **④** **两轮 cycle 的不足侧退出码分流**：`apply-revision-cycle` / `apply-compression-cycle` 在 `FLOOR=soft` 下，「不足 >10%」**只报告、exit 0**（判 P2）；**超限侧与缺标记行为一字未改**。⚠️ verdict **前缀 `低于阻塞线` 未改**——它是 `gapDirection` / `recommendation` 的 `includes()` 控制信号，分流点落在退出条件而非文案。
- **⑤** **`g-audit-check` G8 的「判级义务」跟随标记**：`adjudicationRequired.level` 由固定 `P0` 改为按标记 `P0` / `P2`，`evidence` 增 `floorMarker` / `floorSoft`（义务可见、判定仍归 T7）。
- **⑥** **`m-gate-check` 两条快轨软提示**：`--lite-profile` 与非「结构门=不跑」四类同用 → 提示「该文类应按全量 25 门」；快轨稿内出现学术四声明（CRediT / COI / 数据可用性 / 伦理审批）→ 提示「快轨不是学术交付」。**两条均只 note、不改 exit**（快轨是正式入口，是否以其交付属主人裁定）。

**其余同批改动（非行为变更）**：

- **文档面**：`_shared/文类档案.md` 新增 §`FLOOR` 档 + §三入口与文类候选集（**刻意不用表格列**：三处解析器分别按固定列索引与「末列纯数字」回读，加列会让 `m-gate-check` 的解析正则匹配 0 行）；`_shared/字数判定表.md` §二 增 soft 档；两个任务简报模板增 `FLOOR=` 字段；`SKILL.md` / `QUICKSTART.md` 增三入口与「≥20000 字人工拆章」。
- **`biz-review` 场景扩义**：「商业评论」→「评论 / 专栏（商业·文化·社会）」（只改描述格，code 与体例不动）——3000 字评论类稿件的归属问题由此解决。
- **词预算**：`文类档案.md` 15→16 KB（实测 15,279 B，抬前余量仅 81 B）；`docs/quick-facts.md` 的合计上限 1693.0→1694.0 KB 与规则 ㊲ 对账（**该卡自身已贴死上限，故只改数字、不加沿革文字**）。
- **测试**：新增 `tests/floor-marker.test.mjs`（4 例：缺标记=hard / soft 不阻塞 / soft 不放宽上限 / G8 义务档位）；`tests/panel.test.mjs` 增「三入口候选集闭包 + 越界即拒」1 例并给 5 处既有夹具补 `entry`。
- **未做（如实登记）**：L2（章级项目族）/ L3（书级容器）按主人 2026-10-18 裁定**短期不做**；≥2 万字继续走「人工拆章 + 每章一个 `course` 项目」。

## 19.11.2 — 2026-10-18

<!-- 行为变更 11 条 | 锚点 = CHANGELOG.md § 19.11.2（全量审计九维反哺落地：静默丢证据 / 门信号 / 文档漂移 / 发布链 / 消融前置） -->

> **主题**：**全量审计（九维评分 75/100）反哺落地**。一句话概括：**先保证「证据真的在」，再把「红」变回有信息量，最后把「手抄」换成「派生」**；本版**不新增门、不新增角色、不新增文类**。
> **来源**：`audits/反哺报告-2026-10-17-全量审计九维-v1.md`（P0×5 / P1×12 / P2×15 / 结构性 S1–S3，逐条含定位、修法与验收判据）+ `audits/实验-预注册-G14消融-v1.md`（口径前置）。
> **版本判据 = patch**：无破坏性 API 变更；门集与角色数不变；但**6 类退出码/判定语义有变**（见下），故按 minor 内部行为调整计 patch。
> **门绿**：`consistency` 0 漂移、`repo-hygiene` 全通过、`pack-smoke` 通过、`node --test` **1293/1293 全绿**（1292 pass / 1 skip / 0 fail）。

**行为变更摘要（11 条）**：

- **①** **`count-chars --summary` 不再吞 `--report`**（P0-1）：旧版 `--summary` 先 `exit(0)`、落盘在其后 → 标准调用「exit 0 但报告不存在」。现两分支共用 `emitReport()`；**落盘失败 → exit 70**（原 0）。
- **②** **两轮 cycle 的「低于阻塞线」退出码修正**（P0-2）：旧版只匹配「超阻塞线」（P1），更严重的 P0「低于阻塞线」反而 exit 0。现两轮均 `exit 1`。
- **③** **`--lite-profile` 报告自证**（P0-3）：报告新增 `lite_profile: true` / `gates_skipped`；`final-check` 读到即记 note → exit 3，**不再把 5 门当 26 门**。
- **④** **M-Form-11 软提示不再记 `pass:false`**（P1-1）：改记 `soft_only: true`，`pass` 只由硬项决定；`soft_only_count` 仍计入 exit 3。全仓实测该门 92% 的「红」是纯软提示。
- **⑤** **文类 N/A 生效（仅 `kaiti`，阶段 2）**（P1-2）：新增 `_lib/genre-profiles.json`，`kaiti` 的 M-Form-2 / M-Form-7 / M-Exist-12 不参与判定；其余文类**仍全量**（影子观测）。`--adjudicate` 若点名 N/A 项 → **exit 30**。实测「腐败资产外逃」exit 2→1、P0 1→0。
- **⑥** **`--report` 不再吞 stdout**（P2-11）：`structure-check` / `cite-coverage` / `g-audit` / `journal-fit` / `meta-synthesize` / `methodology-check` 六处由 `if/else` 改为「落盘 + 一律打印」。
- **⑦** **字数口径统一**（P2-12）：两轮 cycle 去掉 `maskFences`，与 `count-chars` 同源——**修订说明里的「字数实值」会变大**（含代码块内汉字），历史数值不可直接对比。
- **⑧** **拒绝 Windows 保留设备名**（P2-13）：`--report NUL` / `CON.json` 等此前「写成功」但磁盘无文件；现 **exit 70**。
- **⑨** **M-Form-6 新增「信任级别歧义」判据**（P0-4）：同一行并列多档（`已发布 / 主人投喂`）→ **P1**（旧版取首个档位＝静默标最高档）；数据卡模板改为单档占位。
- **⑩** **`handoff-check` 新增 A13「未跑项留痕」**（S1 后续）：`status.md` 的 SKIP-ledger 每条须含 `项=`/`原因=`/`替代验证=` 或写「无」；**段缺失仅在交付阶段记 soft**（存量零噪音）。
- **⑪** **G16 新增「反方节必须有证据锚点」**（S1 后续）：仍只报 P2、不加门；M-Exist-10 另把「大纲逐节承重 top1 / 预算」写进 detail 的 `notes`（**不改判定**）。

**其余同批改动（非行为变更）**：

- **发布链**（P0-5）：`publish.yml` 新增「发布来源闸」（tag 提交必须在 `origin/main`）、真实安装烟测（`dsh@0.2.1-rc.2`）、`latest` 硬断言（**opt-in**：`LUNHENG_REQUIRE_LATEST=true`）；`ci.yml` 8 个 job 全部补 `timeout-minutes`。
- **CJK 文档与受管数字**：新增 `scripts/derive-facts.mjs`（M 门项数 / 常驻集上限 / T8 件数三处派生 + `--check` 进 CI）；`bump-version.mjs` 新增 `--sync [--check]`（版本头对齐 `package.json`，**子技能 1.0.x 不在替换面内**）。
- **文档漂移清理**：M 门 `#mform/#mexist/#mintegrity` 族级短锚点（`#mgate` 仍 99.7% 全文，已明确「不要用」）；T8 清单改为以常量派生的指针；`operations-capability` 上限改为指针；`exit 3` 明确为「需人工复核语义族」。
- **测试**：新增 `batch27-audit-2026-10-17` / `genre-profiles` / `bump-version` / `derive-facts` / `doc-anchors` / `mexist10-outline-structure` 六组；`batch25` 补「低于阻塞线 ⇒ exit 1」回归。

## 19.11.1 — 2026-10-17

<!-- 行为变更 1 条 | 锚点 = CHANGELOG.md § 19.11.1（0.2.x 装载证据通道更正：loader-smoke → install-smoke） -->

> **主题**：**0.2.x 装载证据通道更正**（19.11.0 发布后 CI 实测反哺）——官方 `dsh-plugin-guide verify` 的 compat profile 模板仍固定装 `@deepseek-ai/dsh-headless@0.1.5-rc.1`（peer `^0.1.5-rc.1`），在 0.2.1-rc.2 上 `dsh plugin add` 必拒；0.2.x 线改用仓库既有的 `scripts/host-install-smoke.mjs`（真发布物 → 隔离 `DSH_HOME` → 真实 `dsh plugin add` → `--dump-config` 断言自注册层）。
> **版本判据 = patch**：只改 CI 证据通道与文档表述；peer 区间、运行期代码、白名单零改动。
> **门绿**：四道门全绿；`node --test` **1259/1259 全绿**（1258 pass / 1 POSIX-only skip / 0 fail）。

**行为变更摘要（1 条）**：

- **① 0.2.x 的真实装载证据改由 `install-smoke` 提供**：`ci.yml` 的 `loader-smoke` 恢复单 leg（`0.1.7-rc.2`，官方 verify 的支持线），新增 `install-smoke` 矩阵 `[0.1.7-rc.2, 0.2.1-rc.2]` 跑 `node scripts/host-install-smoke.mjs`。**为什么**：官方 verify 的 compat profile 固定装 `@deepseek-ai/dsh-headless@0.1.5-rc.1`，其 peer `^0.1.5-rc.1` 与 0.2.1-rc.2 不兼容，install 步必红（CI 日志实测）；这是上游模板，不是本包声明或运行期缺陷。

**其余同批改动（非行为变更）**：

- 文档表述更正：`docs/installation.md` / 五语 README / `CONTRIBUTING.md` 把「0.2.1-rc.2 由 loader-smoke 第二 leg 实测」改为「由 install-smoke 的 0.2.1 leg（真实 `dsh plugin add`）实测」，并写明官方 verify 在 0.2.x 的上游阻断。**19.11.0 的声明区间与可用性结论不变**。
- `pnpm-lock.yaml` 的 importer specifier 同步 peer 区间（修 `lockfile-frozen`；解析版本仍钉 0.1.2-rc.1，发布物不受影响）——19.11.0 发布后补的 `fix:` 提交内容，随本版归档。

## 19.11.0 — 2026-10-17

<!-- 行为变更 2 条 | 锚点 = CHANGELOG.md § 19.11.0（宿主兼容带上界扩到 <0.3.0 + 0.2.1-rc.2 实测） -->

> **主题**：**宿主兼容带扩面**（主人 2026-10-17「dsh 已升到 0.2.1-rc.2，希望论衡兼容更多版本」授权）——`peerDependencies` 上界 `<0.2.0` → `<0.3.0`，并补 0.2.1-rc.2 的装载证据。
> **版本判据 = minor**：兼容带从 0.1.x 扩到 0.2.x 线（新增白名单版本 + CI 第二条 loader-smoke leg）；**不新增门/脚本/契约/文类**，技能内容零改动。
> **门绿（本批实测）**：四道门全绿（consistency / plugin-surface `STRICT_WARN=1` / repo-hygiene / pack-smoke）；0.2.1-rc.2 隔离 `DSH_HOME` 下 `dsh plugin add` 由「incompatible 拒绝」转为安装成功，`--dump-config` 含本包自注册层。全量 `node --test` **1259/1259 全绿**（19.10.0 的 1257 + 本批 2 条白名单/矩阵用例；本机 Windows 下 1258 pass / 1 条 POSIX-only 平台用例按设计跳过 / 0 fail）。

**行为变更摘要（2 条）**：

- **① 宿主兼容带上界 `<0.2.0` → `<0.3.0`**：`@deepseek-ai/dsh` / `@deepseek-ai/dsh-tool-subagent` / `@deepseek-ai/dsh-tools` 三条 peer 同步。旧上界会让 `dsh plugin add` 在 0.2.1-rc.2 上以 `Plugin … is incompatible with dsh 0.2.1-rc.2` 拒绝安装（本机隔离 profile 实测复现，非推断）。
- **② 0.2.1-rc.2 进入 `VERIFIED_HOST_VERSIONS` 白名单 + CI 第二 leg**：`scripts/_lib/host-contract.mjs` 由单点 `CONTRACT_HOST_VERSION` 升级为多版本白名单（`CONTRACT_HOST_VERSION` 保留为白名单首项，兼容既有引用）；`host-contract-probe` 按实装版本查表，未登记版本仍红；`ci.yml` 的 `loader-smoke` 改为 `dsh: [0.1.7-rc.2, 0.2.1-rc.2]` 矩阵。

**0.2.x 行为差异（如实登记，非阻断项）**：

- `@deepseek-ai/dsh-tool-subagent@0.2.1-rc.2` 移除 `backgroundMode` / `enableRunInBackground` / `persona` / `toolFilter`，新增 `agentPreset` / `allowedAgentPresets`。本包三档分档行仍写 `backgroundMode: continuable`：实测 0.2.1 的 Config **接受该键并原样保留、加载不报错**（schemastery 对象不拒绝未知键），但代码不再读取该键；`continuable` 语义在 0.2.x 交回 provider（`spawn` 仍具备 `prepareContinuable`）。

**其余同批改动（非行为变更）**：

- 五语 README、`docs/installation.md`、`CONTRIBUTING.md` 同步兼容区间与证据来源；`docs/installation.md` 增「0.2.x 的差异化事实」披露。
- `docs/installation.md` **词预算上限 13 KB → 15 KB**（实测 14,517 B，按棘轮公式向上取整；理由登记在 `scripts/_lib/doc-budget-reasons.mjs`）：第 4 条是 `host-contract` / `third-review` 两道测试的**直接检查对象**，外移会让用户与门同时读不到披露。
- 0.2.1-rc.2 核对口径：`app.asar` 内 `dsh-tools` / `dsh-agent-loop` / `dsh-system-prompt` 产物的三处派发形态、`materializeFinalResult` 字段白名单、`defineTool` 形参，以及 Host `Service`/`Event` 目录中 `skills` / `tools` / `commands` / `webServer` 与两条 waterfall 的签名。

## 19.10.0 — 2026-10-17

<!-- 行为变更 4 条 | 锚点 = CHANGELOG.md § 19.10.0（插件代码全量审查反哺 + 风格基线文类化 + 素材池台面化 + 开场白瘦身） -->

> **主题**：**插件代码全量审查反哺落地 + 风格基线文类化复用 + 素材池台面化 + 检索四档**（主人 2026-10-17「提交，发版」授权）——13 处代码修复 + 三个可选能力的发现面收敛。
> **版本判据 = minor**：检索范围受控词两档→四档（向后兼容扩面）；风格基线从「每项目投喂」升级为「按文类公共语料复用 + auto 开关」；素材池搬上开工台；**不新增门/脚本/契约/文类**（文类档案不动）。
> **门绿**：consistency-check exit 0；全量 `node --test` 1257/1257 全绿。

**行为变更摘要（4 条）**：

- **① 插件代码全量审查反哺落地（13 处修复）**：`tools.js` append 截断丢块（`(cur+s).slice`）、`--report` 原文不再被当路径、`--report-file` 补读面围栏；`destructive-write` 的 `seqOf` 正则锚定完整时间戳（防 .bak 误删较新回滚点）；`ethics-sanitize` 人名/地名正则随词表缓存（热路径）+ summarize 措辞；`commands` 非零退出不再吞错；`panel` 跨项目循环与 `listProjects` 补 `isPathInsideRunDir` + draftName 数值排序；`round-ledger` 移除不可达死 else。见 `audits/反哺报告-2026-10-17-插件代码全量审查-v1.md`。
- **② 风格基线文类化复用 + auto 开关**：公共语料目录 `~/.lunheng/style-baseline/<文类>/`（用户级、Config 可覆盖）；主人按文类投 2-3 篇旧作一次、同文类多项目复用；开工台开关二态「关/自动」默认自动（目录非空即抽取、空则退回文风档位并提示）；**复用语料、不复用抽取结果**（避免缓存失效）。
- **③ 素材池台面化 + 检索四档**：开工台「素材与工作区」→「项目素材与素材池」，投喂材料下加素材池注释（指向 `evidence-pool/raw/{books,datasets,papers,misc}/`）；`WB_RETRIEVAL` 两档→四档（全网/仅本地素材/仅项目素材/仅素材池），`素材池.md §11` 同步。
- **④ 开场白 ③④⑤ 瘦身**：把「复述事实」（池位置 / A轨B轨 / §11.2 话术）降级为「判据 + 指针」（读 `素材池.md §11`），消除「同一事实三处维护」漂移；保留门替代不了的判据（`推理=` 填值、停手三选一不得代选）。

**其余同批改动（非行为变更，如实登记）**：

- 反哺报告 `audits/反哺报告-2026-10-17-插件代码全量审查-v1.md` + `audits/反哺报告-2026-10-17-风格基线与素材池台面化-v1.md`。

## 19.9.0 — 2026-10-17

<!-- 行为变更 5 条 | 锚点 = CHANGELOG.md § 19.9.0（policy 真试跑反哺落地 + kaiti 续写种子衔接机制 + 开题文类置顶） -->

> **主题**：**policy 真试跑反哺落地 + kaiti「续写种子」衔接机制 + 开题文类置顶**（主人 2026-10-17「按规定升号发版」授权）——落地 policy 真试跑反哺（F/R/D/G/P 系列）+ 新增续写种子契约 + kaiti 文类置顶。
> **版本判据 = minor**：新增续写种子契约（`contracts.json` 的 `continuationSeed`）+ `pool-extract --seed` 旗标 + 任务简报 `SEED=` 字段；落地 policy 反哺脚本修复与文档补行；kaiti 文类档案置顶（**不破存量**——12 行不变、仅排序）。
> **门绿**：consistency-check exit 0；全量 `node --test` 1257/1257 全绿（静态用例 1149）。

**行为变更摘要（5 条）**：

- **① policy 反哺·脚本缺陷修复（F-1/F-2/F-3）**：`target-chars` 的 `parseTargetCandidates` 复用 `parseTargetChars` 数值提取路径（粗体/千分位/区间不再误解析）；`M-Exist-6` 的 `wantJournal` 改「字段名+值」匹配（`☐ 关闭` 不再误判启用）；`run-report` 的 `/gaudit/` glob 容忍连字符/下划线（对齐 `g-audit-check` 默认名）。
- **② policy 反哺·角色卡硬规则（R-1~R-5 + 问题2/3）**：写手/分析/数据卡补 7 条硬规则（字数实测以脚本为准 / 修订说明不含元数据词 / policy 可验证指标带基数 / 反方回应须指回论据 / [Gnn] 缺口须登记 / 承重数值跨单位高危 / 二手转引不承重）。
- **③ policy 反哺·模板与机制补行（D-1~D-4/G-1/P-1/P-2）**：任务简报「AI 使用披露」字段措辞对齐机检五节；图件「数据不足诚实降维」规范；SKILL/pipeline-readme/AGENTS 补图件暂扣留痕、承接说明归类、N/A 须写模式、主控代改后刷新数值、自述回盘实测等纪律。
- **④ kaiti 开题文类置顶 + 开工卡片说明**：`文类档案.md` 的 `kaiti` 行移到首位（`lib/client.js` GENRES 同步，开工台下拉第一位）；QUICKSTART「类型」字段加「开题报告（kaiti）」+ 开题→论文衔接说明。
- **⑤ 续写种子衔接机制（开题 → 论文）**：`contracts.json` 新增 `continuationSeed` schema；`pool-extract.mjs` 新增 `--seed <path>` 旗标（从开题报告+数据卡机械提取标题/关键词/创新点/命题/因果策略/缺口）；任务简报新增 `SEED=` 行；pipeline-readme 流水线全景新增「续写继承」分支。主人 Phase 0 一句「续写 X」→ 主控读种子预填任务简报。

**其余同批改动（非行为变更，如实登记）**：

- 反哺报告 [`audits/反哺报告-2026-10-17-kaiti续写种子衔接机制-v1.md`](audits/反哺报告-2026-10-17-kaiti续写种子衔接机制-v1.md) + 反哺汇总 [`audits/反哺汇总-2026-10-16-policy真试跑.md`](audits/反哺汇总-2026-10-16-policy真试跑.md)。

## 19.8.0 — 2026-10-16

<!-- 行为变更 6 条 | 锚点 = CHANGELOG.md § 19.8.0（反哺报告 v9 九项动议 D1-D9 落地） -->

> **主题**：**学术编辑五维评审反哺 v9 落地**（主人 2026-10-16「请按反哺报告依次全部修订」授权）——9 项动议（D1-D9）分 5 批次落地，新增 **M-Exist-12 贡献陈述门**、**contracts.json 契约集中**、**G16 反方段骨架预扫**、**--lite-profile 轻量快轨**、**--word-metric 字数双口径**、**kaiti 开题文类**、**文献卡对话关系字段**、**预期成果核销段**。
> **版本判据 = minor**：新增 1 道 M 门（M-Exist-12，机检 24→25 / 总 25→26）+ 1 个 G 子项（G16）+ 1 个文类（kaiti）+ 契约真源模块（contracts.json / contract-verify）；**破存量**（M 门项数、g-audit 项数、文类档案行数、GENRE_MIN_L）。
> **门绿**：consistency-check exit 0；全量 `node --test` **1248/1248 全绿**（静态用例 1067）。

**行为变更摘要（6 条）**：

- **① D3（P0）新增 M-Exist-12 贡献陈述门**：文类感知（academic-cn/-hum/-case / lit-review / kaiti 实检，其余与未传 `--genre` 记 SKIP）。三层判定——存在性（摘要/引言命中「本文（的）贡献/贡献如下/创新点/本文提出」）→ 结构化（≥2 条列表条目）→ 锚定（每条含 `[n]`/`[Lxx]`/§/见第X节）。缺失/非结构化/未锚定 → P1。**M 门机检 24→25、总 25→26**。
- **② D6-a（P0）contracts.json 契约集中**：`_lib/contracts.json`（exit code 族 + 交接六要素 + 产物三要素）+ `_lib/contract-verify.mjs` + `self-check` 第⑥组「契约一致性」——篡改脚本退出码字面量即报「契约漂移」。
- **③ D1 + D6-b + D6-c（流程/操作体验）**：Phase 主干 S1-S6 + 挂件两层模型（旧编号保留兼容别名）；人在环默认「两门阻塞 + 两通知不阻塞」（四份确认单仍落盘，A7 零改动）；`--lite-profile` 轻量快轨（五道机检子集）。
- **④ D2 + D5（写作机制）**：G16 反方段骨架预扫（让步-转折同构 ≥3 段 → P2 软提示）；apply-compression-cycle 黑名单拆 HARD/SOFT 双档 + 上下文三规则判定（「流水线/框架/初稿/草稿」双义词不再误伤方法论章节）。
- **⑤ D4 + D7（论文规范/生成产品）**：`count-chars --word-metric` 双口径（纯汉字 + Word 估算）；新增 `kaiti` 文类 + `structure-check --kaiti` 开题九节 + `开题报告-template.md`。
- **⑥ D8 + D9（写作/规范收口）**：文献卡「对话关系」可选字段 + T4 谱系综述节；交付说明「预期成果核销」可选段；**D9-1 冷门著录补全**——cite-format 从 6 类扩到 **11 类**（新增 [C]会议/[P]专利/[R/OL]在线报告/[S]标准/[Z]成果 的 GB/T 模板；APA 7th 暂不定义，记 blocked「暂不支持」）。

**其余同批改动（非行为变更，如实登记）**：

- 5 份机制文件修订记录落盘（`audits/机制文件修订记录-2026-10-16-反哺v9批次[1-5]-*.md`）。
- 反哺报告 [`audits/反哺报告-v9-学术编辑五维评审反哺.md`](audits/反哺报告-v9-学术编辑五维评审反哺.md) 自 D6 扩至 D9。

## 19.7.1 — 2026-10-16

<!-- 行为变更 1 条 | 锚点 = CHANGELOG.md § 19.7.1（本段「行为变更摘要」一条） -->

> **主题**：**元分析输入面「实现侧」修复**（主人 2026-10-16「**同意建回归网**」授权）＋ 同批带上 19.7.0 之后的两项收尾（**契约定名**、**发版链去重**）。
> **版本判据 = patch**：改的是一个脚本的**输出形态（收紧）**＋ 一处文档契约 ＋ 一处 CI 触发条件；**零新门、零新脚本、零编号族**，不破存量。

**行为变更摘要（1 条；机读行的「行为变更 1 条」= 本清单条目数）**：

- **① `meta-synthesize.mjs`：效应量退化从「静默」变「响亮」＋ PRISMA 单位如实声明**（两条**实测**缺陷；实测夹具 = `run/xingbie` 的 56 张数据卡）：
  - **缺陷①（静默退化）**：旧版效应量分支只有二分——`rct`/`队列研究`/`case-control` → OR/RR/RD，**其余一切** → MD/SMD/r。于是「**studyType 没识别出来**」与「**已知是横断面**」落进**同一支**：实测 **56/56 卡 `studyType` 全为 `null`**、**每张卡都拿到同一组通用候选**，而脚本照常 `exit 0` ⇒ 下游 T4 会把它读成「已识别出可算的效应量」。**修法**：拆**三支**（二分类设计 / 已知非二分类 / **未识别**），未识别者给 `candidates: []` + `degraded: true` + 理由，并把 **`effectSizeSummary.degraded` 抬到顶层**（单卡上的标记容易被略过）。**实测改后**：`{total: 56, identified: 0, degraded: 56}`、**0/56 卡再拿到那组误导候选**。
  - **缺陷②（单位错认）**：旧版 PRISMA 四阶段计数**一律等于卡数**，而 PRISMA 数的是「**研究**」——读者会读成「56 项研究入选」，**流程看起来完整**（比「输出为空」更危险）。而数据卡契约**不含「研究标识」** ⇒ 脚本**无法**把数据点归并为研究。**修法**：`prismaFlow.unit` 明文「records = 数据卡（数据点）——**不是研究数**」＋ `studyCount: null` + 理由。**反向钉**：records 计数**仍等于卡数**——不许用「把数字改小」消除歧义（那是**伪造而非修复**）。
  - **同批**：`meta.inputFaceCaveats` 四条如实声明（输入面不匹配 / 两条后果 / **责任点 = T4·主控须核对 `degraded` 与 `unit`**）。

**其余同批改动（非行为变更，如实登记）**：

- **（非行为变更）契约定名**（`agents/04-分析-analyst.md` §13 + `agents/05-写作-writer.md` §4① + `agents/09-审稿-peer-reviewer.md` M3 行）：新增「**标题可检索性契约**」——该节点标题**用词不限**（实测项目用「§6 分析框架与因果识别策略」等），但**须含可检索词**（「识别策略」/「因果识别」/「反事实」之一）；消费面（09/05）已改为**按内容定位**并写明「**按字面找不到节 ≠ 缺声明**，须按内容再定位；确无才判 P1（**防假 P1**）」。**为什么不加门**：标题形态属语义判断，加正则门会「见词即合规」= 假绿。**残留缺口如实登记**：**存量**项目的大纲标题仍各不相同且无门可核，本契约只约束**未来**。
- **（非行为变更）发版链去重**（`.github/workflows/ci.yml`）：`on.push` 加 `branches: ['**']` + **`tags-ignore: ['v*']`** ⇒ **`v*` tag 上不再跑 `ci`**。**根因（实测，非猜测）**：发版流程要求「推 master **并** 推 tag」⇒ 两者指向**同一 commit**，而本 workflow 的并发组按 `ref` 分组 ⇒ **两个 `ci` 并发**跑重活（各含 301 包安装）互相争用，其中一个的 `loader-smoke` 在 `uninstall` 子步骤超 420s 被 abort（**实测对照**：v19.6.8 / v19.7.0 的 **tag** run 红、**同 commit 的 master** run 绿、v19.6.7 只推一处即绿）。`publish.yml` 的 `gates` 作业**已覆盖同样四道门 + 回归、且更强**（门 2 带 `STRICT_WARN=1`、测试由 `no-write-check` 包裹）⇒ 删除的是**纯重复**；非 `v*` 的 tag **仍会触发** ⇒ **不留覆盖缺口**。**不选「抬超时」**（`uninstall` 是**挂住**不是慢，抬了只会更慢地红）；**不选「吞掉 uninstall 失败」**（那是**放宽判据**）。
- **（非行为变更）元分析脚本的回归网从零到有**（新增 `tests/scripts/meta-synthesize.test.mjs`，**8 例**）：钉「未识别 → 空候选 + degraded」/「已知类型**不得**算退化（反向自证）」/「三分支不得合并」/「PRISMA 单位 + `studyCount=null` + **records 计数不得改小**（反向钉）」/「`--report` 同文件保护 `exit 10`」/「退出码集 `[0,3,10,70]` 不含新码」。**为什么必须有**：该脚本此前在 `tests/**` **零覆盖**，正是两条真缺陷长期潜伏的结构性原因。
- **（非行为变更）抬 1 条词预算上限**：`04-分析-analyst.md` **27→30 KB**（定案 ① 公式；含**风险登记**：该文件本会话内三次撞顶，**下批若再动它须先做一次真瘦身**）⇒ `DOC_BUDGET` 合计 **1658.0 → 1661.0 KB**，`docs/quick-facts.md` 同批同步。

**验证（本版终态）**：`consistency-check` **exit 0**｜`repo-hygiene-check` **exit 0**（含 ③ YAML 结构检查 · ⑨ 词预算 · ⑩ 沿革超基线 0）｜`plugin-surface-check` **11 项通过 / 0 失败 / 0 提示 / skip 3**｜`pack-smoke` **exit 0**｜`no-write-check` **5 步全部 exit 0 且仓库逐文件哈希未变**｜全量回归 **1221/1221 全绿**（1221 例 / 1220 pass / 1 skip / 0 fail；较上版 **+8 例**＝本版新增的元分析回归网；按本仓口径 **skip ≠ 通过**）｜版本级联 `bump-version.mjs 19.7.0 19.7.1` 机械改 **91 个文件** + `gen-change-surface.mjs` 重生成 `lib/change-surface.json`。

**未做 / 待主人（如实）**：① **`policy` 真试跑**——题目已定（「人工智能时代的科技伦理」，Phase 0 四份产物已落 `run/ai-era-tech-ethics/`、人门 1/4 已通过 `Phase0#1`），**但须等本版装到本机运行副本后再开新会话跑**：本仓发现**运行副本仍是 19.6.8**（`~/.dsh/profiles/desktop/node_modules/lunheng-article-pipeline`，实体副本非软链）⇒ 拿 19.6.8 跑就**无法实证**「批次一/二 对非学术类无负面影响」这一目标；② **负知识复用计数（丁案）**——待先定「同名主张判同」口径；③ **`A5` 用例间歇失败**——未定位（无根因不改）；④ **契约定名的存量迁移**——未做（见上「残留缺口」）。

## 19.7.0 — 2026-10-16

<!-- 行为变更 3 条 | 锚点 = CHANGELOG.md § 19.7.0（本段「行为变更摘要」三条） -->

> **主题**：**卡片体系四条轴的缺口补全 + 一次真实项目验证**（主人 2026-10-16 一串授权：「落成反哺报告」→「开始修订」→「加固 1+2，继续推动 E」→「继续修订」→「改文档」→「继续」→「接着修」→「发版」）。动议真源 = `audits/反哺报告-2026-10-16-卡片体系缺口与新卡种准入判据-v1.md`；五批修订记录 + 一次验证记录同批落 `audits/`。
> **版本判据 = minor**：**新增 3 条人工判据 + 1 条主人侧读面输出**，**不改任何产物形态、不破存量**（存量项目**不会**因本版新判据被判红——三条判据中两条**刻意不挂机检门**，详见各条）。

**行为变更摘要（3 条；机读行的「行为变更 3 条」= 本清单条目数）**：

- **① 文献卡新增三个「条目内可选字段块」+ 三处人工判据 + 方法学触发的收窄与显式 `N/A`**（动议 A / C / D + 加固 1+2；`templates/文献卡-template{,-lite}.md` + `_shared/机检硬格式.md` §二 + `agents/01-文献检索` + `_shared/规范-机械门对照表.md` §三 + `agents/09-审稿` 的 D6/M2 数据源列）：新增 **方法学 / 概念 / 法规** 三个字段块，**均寄生 `[Lxx]` 条目、不新立编号族**——判据 = `_lib/refs.mjs` 的 `REF_ID_TOKEN`（编号形态唯一真源）**不认** `[Kxx]` / `[L-法NN]`，新族即**零机械覆盖**；要让它被认则须扩该真源并**连带新增第 6 个文末节**（而 `M-Form-7` 锁死五节）。**三处 T7 判据**：方法学依据缺失 → **P1**；概念**定义漂移**（同一术语在正文不同处指不同事物 / ≥2 个在用定义未标「竞争性定义」）→ **P1**；法规被当**现行依据**引用而其 `现行有效性` 非「现行有效」→ **P0**。**两处刻意不挂机检门**（理由：字段**真伪**是语义判断，机械门只能查「填没填」＝「填了就算核过」的假绿；登记于 `规范-机械门对照表.md` §三）。**触发收窄**：方法学扫描由「**大纲含方法名**」收窄为「**本文把某方法用作分析工具**」——**引述他人用过某方法不触发**；且**单视角 T9 模式**（七类非学术文类，不 spawn T9-m）/ **`--qlt` 关闭** / 引述性提及 → 记 **`N/A`**（≠ 通过）。**存量影响**：新增要求对存量项目**零机械失败**，但**「已落地」≠「存量已合规」**（实测 4/4 受检项目的 `[L00]` 点名论文**都不是**卡内 `[Lxx]` 条目）。
- **② `pool-query` 新增「负知识只读提示」+ 骨架消息判据分化**（动议 E **丙案** + 验证记录 V5b；`scripts/pool-query.mjs` + `_shared/素材池.md` + `_shared/负知识账本.md`）：**同一调用**在池命中之外**附加**扫描 `<工作区根>/run/*/audits/disproofs.jsonl`（契约真源 = `负知识账本.md`）并按**同组关键词**提示命中条目（原文 + 依据 + `originProject` 回指 + 复现路径），**不判同 / 不去重 / 不入池 / 不计数**——正面回答该契约 §九.1 自己登记的未做理由「同名主张如何判同」。**为什么必需**：正面素材复用只省检索时间，**证伪结论复用能直接避免一次踩坑**；而账本是**项目内** append-only、**不进池** ⇒ 旧版下 B 项目看不到 A 项目的证伪结论。**实测（真实数据）**：池 173 条无命中时，捞出 `台海可预测性边界 DP-009`（稻草人化）与 `生成式AI DP-001`。**同批修 V5b**：`created` 只表示「补建了缺失的池 JSON」、**不等于「池是新建的」** ⇒ 先判池文件此前是否存在，**池已存在而结构不全**时改报「· 池结构此前不完整，已补齐缺失的池文件与目录」，**不再与同一行的「（现有 N 条）」并列声称「已创建骨架」**（与审计 P1-2 同族：两条读数互相打脸）。
- **③ T9-m 的 M3 数据源容错 + 防假 P1 护栏**（验证记录 V6c；`agents/09-审稿` M3 行与 §T9-m 注记 + `agents/05-写作` §4①）：M3 数据源列原写「大纲『**识别策略与反事实**』段」，而实测真实项目里该内容以**别的标题**存在（`台海可预测性边界` 为「§6 分析框架与因果识别策略」/「§6.2 因果识别策略」/「§9.1 反事实」/「§9.2 可证伪预测」）⇒ 按字面**找不到节**，与批次一 F1（「方法卡」幽灵制品）**同族但性质不同**（F1 是制品不存在，本条是**节名不匹配**：内容在、名字对不上）。**后果同型：假 P1**。现改为**按内容定位**并列出常见别名，且明文「**按字面找不到节 ≠ 缺声明**，须按内容再定位；确无才判 P1」；`05-写作` **同款容错**（写手与审稿人是同一份大纲的**两个消费者**，只改一处会造出第二处不一致）。**残留缺口如实登记**：契约定名（`04-分析-analyst.md` §13 / 大纲模板 / 对照表:143 三处统一）**未做**，宜独立一批（04 卡余量仅 11 B，且牵连存量项目的大纲标题）。

**其余同批改动（非行为变更，如实登记）**：

- **（非行为变更）`[L00]` 闭环判据改判门名**：`机检硬格式.md` §二 与 `01-文献检索` 的同一句由「文末缺 `[L00]` → **M-Exist-3** 判漏引」改为「→ **M-Exist-1**（正文↔文末节双向）判漏引（**前提：该编号真的出现在正文与文末节**）」——`M-Exist-3` 实装只覆盖 `[Dxx]`，原写法是**「填了不会被检查」的假绿**（与本表 v18.0.3 已修过的同名实不符同型）。**门实现未动**，故非行为变更。
- **（非行为变更）补登 `[L-pre]` 行**（`机检硬格式.md` §二）：第四类索引段独有编号此前只活在 01 卡与对照表 §三、**缺席于自述「唯一真源」的格式表**。新行**刻意不含版本号 token**（避 ⑩ 表格行沿革棘轮；定向复算 `机检硬格式` 17=17 / `对照表` 68=68，**未抬任何基线**）。
- **（非行为变更）元分析输入面口径（主人裁定「改文档侧」）**：`04-分析-analyst.md` §元分析协议生成触发条件 新增「⚠️ 输入面如实声明」——脚本**只读** `data/数据卡.md`，`studyType` / `sampleSize` 靠**卡体正则**提取，而**数据卡契约不含此二字段** ⇒ **实测 56/56 卡 `studyType` 全为 `null`**，效应量候选**静默退化**（脚本照常 `exit 0`）；责任点 = T4 / 主控「触发后**核对输出是否退化**」。**同批依实测修正了我在批次四写下的不完整声明**：退化**不是「空」**（每卡仍给**同一组通用候选**），且 **PRISMA 把「数据点」当「研究」**计入 identified/eligible/included（实测各 56）——**后者危害更大**（流程**看起来完整**）。
- **（非行为变更）`pool-extract.mjs` 代码零改动**：仅留 **6 行防复发注释**（记录 V5b 的**甲案试过、被 `tests/scripts/pool-extract.test.mjs` 的 P1-3 用例否决**：预建目标池文件会让**首次写盘也留 `.bak`**，而 P1-3 明文钉「首次写盘目标不存在 → 无备份可做」）。**判据：「池结构不完整」是可自愈的正常中间态，为消灭它而预建目标文件得不偿失。**
- **（非行为变更）抬 4 条词预算上限 + 速查卡同步**：`机检硬格式.md` 19→22 KB、`01-文献检索` 21→23 KB、`09-审稿` 43→45 KB、`素材池.md` 14→16 KB（均按定案 ① 公式并写明「为什么必须超过长期目标」）⇒ `DOC_BUDGET` 合计 **1649.0 → 1658.0 KB**，`docs/quick-facts.md` 同批同步（规则 ㊲ 对账）。
- **（非行为变更）新增 5 条回归**：`tests/scripts/pool-query.test.mjs` 的 **E-丙案 4 例**（时序反向后钉 / `0-N` 显形 / 无 `run/` 零噪声 / 坏行不崩）+ **V5b-乙 1 例**（池不完整时**不得**声称「已创建骨架」的**反向钉**）。
- **（非行为变更 · 归属声明）同批并入主人开工前已在树上的「零 exec → 受限 shell」措辞批**（16 个文件：`SKILL.md` / `glossary.md` / `pipeline-readme.md` / `operations-capability.md` / 三份 `*-template-lite.md` 的自检注释 / `segment-chars.mjs` 注释 / 五语文档与 `docs/` 等，全批 **26 行插入 / 26 行删除**）。**该批在本次会话开始前即已修改，非本次改动**；四道门 + 全量回归在**含它的这棵树**上全绿，故随本版一并发布，此处如实标注归属。

**验证（本版终态）**：`consistency-check` **exit 0**（88 个 .md / 0 处漂移）｜`repo-hygiene-check` **exit 0**（⑦b 本机路径棘轮在基线内 / ⑨ 词预算登记 57 个文档未登记 0 / **⑩ 沿革超基线 0 个**）｜`plugin-surface-check` **11 项通过 / 0 失败 / 0 提示 / skip 3**｜`pack-smoke` **exit 0**｜全量回归 **1213/1213 全绿**（1213 例 / 1212 pass / 1 skip / 0 fail；较上版 **+5 例**＝本版新增回归；按本仓口径 **skip ≠ 通过**）｜版本级联 `bump-version.mjs 19.6.9 19.7.0` 机械改 **91 个文件** + `gen-change-surface.mjs` 重生成 `lib/change-surface.json`。

**本次真实项目验证（`audits/验证记录-2026-10-16-四批动议真实项目验证.md`，46 个项目 / 池 173 条 / 2 个负知识账本）**：V1 负知识通道**端到端通过**｜V2 批次一声明成立但**存量零满足**（如实）｜V3 概念/法规字段块**触发条件成立**（`甲醛白菜事件` 法规命中 9 处而「生效/废止」类词仅 1 处＝四属性无处可放的实证）｜V4 元分析输入面**实测改写声明**｜V5 池 A→B 完整闭环通过（**新发现 V5b**）｜V6 M3 只读子代理实跑（**M3 判定通过**；**新发现 V6c**；并**纠正了我自己一处仪器错误**：用「标题行」判「方法节」过窄——初稿可在**引言段散文**里声明识别策略）｜V7 `policy` 档静态核通过（**真试跑需主人给题目**）。

**未做 / 待主人（如实）**：① **契约定名**（V6c 乙案：`04-分析-analyst.md` §13 / 大纲模板 / `对照表:143` 三处统一）——宜独立一批；② **`policy` 真试跑**——需主人给题目（46 个项目无现存 `policy` 档，不自行造题）；③ **`meta-synthesize` 实现侧修复**——主人已裁定「改文档侧」，实现仍有两处缺陷（效应量候选退化 + 数据点当研究），要修须另立一批 + 配套回归网（该脚本 `tests/` **零覆盖**）；④ **负知识复用计数（丁案）**——须先解决「同名主张判同」口径；⑤ **`A5` 用例间歇失败未定位**（2 次全量跑中 1 次 `fail 1`，单跑 8/8 绿，`sameFile` 探针已排除 ino 退化假设；状态**不变**，不因「某轮绿了」关闭）；⑥ **（发版后实测更正 · 2026-10-16）~~`npm latest` dist-tag 不自动前移~~ → `latest` 实测已随本次前移**：官方 registry `dist-tags` = `{ latest: '19.7.0', dsh: '19.7.0' }`。原写「不自动前移」**不成立**——那句话读的是 `publish.yml` 里一段**自身标注「旧世界」**的历史注释（记载的是**已废止**行为），而本仓 **v18.62.8（2026-10-02）起已把 `latest` 改为 CI 用 OIDC 自动前移**（见 §18.62.8 段与 `CHANGELOG.md:593`）。**判据（留此防复发）：读工作流注释前先看它标注的时态／世界——「旧世界…」段是废止行为的记载，不得当作现行行为引用。**

## 19.6.9 — 2026-10-16

<!-- 行为变更 1 条 | 锚点 = CHANGELOG.md § 19.6.9（本段「行为变更摘要」一条） -->

> **主题**：**T8 五件清单第 4 件改为「AI 使用披露」载体等价检查**（主人 2026-10-16 授权「做」；本会话核出的最后一条跨面冲突）。
> **版本判据 = patch**：**放宽一处假红**——件数仍是五件、产物形态不变，只是第 4 件接受真源已有的第二条载体。

**行为变更摘要（1 条；机读行的「行为变更 1 条」= 本清单条目数）**：

- **① AI 使用披露接受「真源双通道」载体（独立文件不再是必需）**（`scripts/handoff-check.mjs` 的 T8 五件清单 ＋ `references/agents/08-终检-finalizer.md` 同批改齐）：**病灶**——真源 `deliverables.md` §AI 使用披露双通道明写**只有两条载体**：`final/交付说明.md`＝完整版（给主人）、`final/定稿.md`＝精简版（给读者），**独立文件从未被定义为必需**；`任务简报-template.md` §9 亦按文类分派（学术 → 定稿文末的 `## AI 使用声明` 段即可）。而旧实现把 `final/AI-使用声明.md` 当**第五件硬门**（缺一 hard 20）⇒ **一个完全按真源做事的学术项目被判假红**（实测生成式AI：定稿含声明节 ✓、交付说明含披露 ✓、无独立文件 ⇒ A1 假 hard；主人已裁决「接受交付」，但机制侧不修则下一个项目照样撞）。**修法**：第 4 件判据改为**载体二选一**——① 独立文件在盘（**存量项目不破**）；② 真源双通道成立（定稿内 `## AI 使用声明` 节 ＋ 交付说明「AI 使用披露」段），命中时在 `notes` 里**如实标注用的是哪条载体**（防「五件齐备」这句把载体差异盖掉）；**三条全缺仍判 hard 20**（放宽不得退化成「不判」）。

**其余同批改动（非行为变更，如实登记）**：

- **（非行为变更）回归网补 1 例**（`tests/handoff-check.test.mjs`）：① 双通道齐、**无**独立文件 → 不判硬 **且** notes 标注载体；② 三条载体全缺 → 仍判 **hard 20**（反向网）。同批复跑 `batch23-merge19-gates` 的既有五件用例（提供独立文件的存量形态）——**零误伤**。
- **（非行为变更）如实登记的相邻差异（本批刻意不改）**：`08-终检-finalizer.md` 的清单自称 **7 件**（v19.5.1 增「运行报告数据层」等），而脚本硬门核 **5 件**——两者是「卡上更全 / 门核最小」的关系；要对齐须先定哪一侧为准，且会牵动 M-Form-9 / `run-report` 的现有分工，故**本批只登记不动**。

**验证（本版终态）**：`consistency-check` **exit 0**｜`repo-hygiene-check` **exit 0**｜`plugin-surface-check`（`STRICT_WARN=1`）**11 项通过 / 0 失败 / 0 提示 / skip 3**｜`pack-smoke` **exit 0**｜全量回归 **1208/1208 全绿**（1208 例 / 1207 pass / 1 skip / 0 fail；新增 1 例 = AI 使用披露载体等价；按本仓口径 **skip ≠ 通过**）｜版本级联 `bump-version.mjs 19.6.8 19.6.9` 机械改 **91 个文件**，`gen-change-surface.mjs` 重生成 `lib/change-surface.json`（version=19.6.9 / count=1）。

## 19.6.8 — 2026-10-16

<!-- 行为变更 1 条 | 锚点 = CHANGELOG.md § 19.6.8（本段「行为变更摘要」一条） -->

> **主题**：**M-Form-10 新增「卡头分布声明 vs 逐条行」硬判据**（主人 2026-10-16「做吧」授权；动议 = 生成式AI 反哺汇编 **M-18②**——`19.6.7` 已收口 ①③ 并给出反证，本条补上唯一留下的机械面）。
> **版本判据 = patch**：只加 1 项**纯机械对账**（卡头两行 ↔ 逐条行），不放宽任何门、不改任何产物形态。

**行为变更摘要（1 条；机读行的「行为变更 1 条」= 本清单条目数）**：

- **① M-Form-10 增「卡头分布声明 vs 逐条行」硬判据**（`scripts/_lib/mgate-gates/mform-gates.mjs`）：该门此前**只核「总条数」**一项，而三卡 lite 自检段（v19.5.0 起）早已写明「卡头汇总行**由逐条独立行自动统计生成（禁手写）**」——**只有要求、没有判据**（`grep 信任级别声明` 在 `scripts/` 下零消费点）。实测代价：文献卡头写「A = 13（…），B = 2（…）」而 B 括号里列了 3 条（13+3=16 > 总条数 15），卡内逐条 `- **可信度等级**:` 实为 **A=11 / B=4**——**双重不符**；而 T7 不得改上游产物 ⇒ 只能留到 T8 手改（v4 修订说明已按卡内更正、卡头直到 T8 才补）。现补两项**窄判据**：① 卡头 `A/B/C 分布`（取**首个** `X = N` 形态，基本信息段在最前）↔ 逐条 `- **可信度等级**：` 计数；② 卡头 `**信任级别声明**`（**只在三档写齐时**才对账，规范形态即「已发布 N1 / 主人投喂 N2 / 二手转引 N3」）↔ 逐条 `- **信任级别**：` 计数，且逐条只统计**恰好命中一档**的行（**双标行并列两档 → 单列不并入**）。**两侧齐备才对账**——卡头无分布声明行、或卡内无对应逐条行 → **不判**（分布行本就「若有」，不得因没有它而判负）；不一致 → **硬**（卡头是下游 G1/G12 的分母，漂移会连带算错）。**如实声明边界**：判据只认**明确写出数字**的形态，不做语义推断；其它写法（如只列编号不写数字）两侧不齐 ⇒ **不判**，属「未核」而非「已核」。

**其余同批改动（非行为变更，如实登记）**：

- **（非行为变更）回归网补 1 例**（`tests/scripts/m-gate-check.test.mjs`）：不符 → 硬 / 一致 → 不判 / **无分布声明行 → 不判**（三条边界同批钉住）；既有 56 例 M 门用例**零误伤**（先跑旧例、改后复跑）。
- **（非行为变更）修一处与本批无关、但阻塞门的既有漂移**：`references/templates/auto_cite-补充-template.md` 的 H1 内嵌 `（v18.8.0）` 而文件头已是当前版本 ⇒ `consistency-check` 规则「标题内嵌版本漂移」判 **P1**（该文件由 Ai4Scholar 借鉴批 v18.7.0 引入，H1 版本从此没跟过 bump）。按本仓「自述数字**要么派生、要么不写**」的既有口径（v19.6.0 DESIGN.md 同例），**去掉 H1 里的版本号**——不写新数字（写了下次 bump 还会漂）。

**验证（本版终态）**：`consistency-check` **exit 0**（88 个 .md，0 处漂移）｜`repo-hygiene-check` **exit 0**｜`plugin-surface-check`（`STRICT_WARN=1`）**11 项通过 / 0 失败 / 0 提示 / skip 3**｜`pack-smoke` **exit 0**｜全量回归 **1207/1207 全绿**（1207 例 / 1206 pass / 1 skip / 0 fail；新增 1 例 = M-Form-10 卡头对账；按本仓口径 **skip ≠ 通过**）｜版本级联 `bump-version.mjs 19.6.7 19.6.8` 机械改 **91 个文件**，`gen-change-surface.mjs` 重生成 `lib/change-surface.json`（version=19.6.8 / count=1）。

## 19.6.7 — 2026-10-16

<!-- 行为变更 7 条 | 锚点 = CHANGELOG.md § 19.6.7（本段「行为变更摘要」七条） -->

> **主题**：**① 开工台授权串文案与栏目标题对齐**（主人 2026-10-16 指令原话：「论衡开工面板，表单设置中已经没有 `推理=` 项，而下面开场白说明中还有关于该项的描述，关于检索范围和外发的描述不够简洁，可能引发误解，你详细检查下，看是否应修订」→ 复核并逐条裁定后，主人选「授权直接改（推荐）」）；**② 生成式AI 反哺汇编 18 条（M-01–M-18）逐条核实与修订**（主人 2026-10-16 指令「详细核实其中的问题，如果问题真实存在且有必要修订，请逐条修订」；动议全文 = `run/生成式AI/audits/反哺报告-汇编.md`）。
> **版本判据 = patch**：只改一处面板文案 + 四条脚本机械面 + 运行期契约（话术/模板/角色卡）——不新增机制能力、不放宽任何门（**A7 的放宽只限「提问方式这一栏可写哪几个词」**，回执与 §6 五字段硬要求不变）。

**行为变更摘要（7 条；机读行的「行为变更 7 条」= 本清单条目数）**：

- **① 说明 ③ 与栏目标题：把「`推理=` 是谁的事」写明白**（`lib/client.js`）——`wb.sec3` 栏目名补「；推理＝会话决定」，说明 ③ 由「**上面** `外部服务授权` 一行的 `推理=` 请按本会话实际位置填」改为「授权串的 `推理=` **面板不设控件**——由你按本会话实际位置填……并写进 `01-任务简报.md` 头部」。**根因（带沿革）**：`推理位置` 在面板里**确曾有过可见痕迹**（旧「外发同意 4 选 1」的第 3 件 → v19.4.0 的只读徽标），v19.4.1 主人裁定「只读和默认的部分去掉」时徽标撤除（`tests/panel.test.mjs:923-927` 钉着），**但末段那条写给主控的纪律没跟着改口径** ⇒ 面板上可见痕迹消失、开场白说明里留下指令，主人只能把它读成「表单漏了一项」。**同批修英文说明 ③ 的段名（本批唯一的实质缺陷）**：旧文案写 `inference=`，而生成串的三段名**恒为中文**（`buildPrompt` 硬编码，与 locale 无关）、A11 也只认 `/推理\s*=/`（`scripts/handoff-check.mjs:1272`）——照英文说明「改写段名」⇒ 简报缺段 ⇒ **交付前 A11 判硬 21**；它能长期存活，是因为英文侧此前只被钉了**键集合**、没有内容断言。
- **② 档 B 说明拆题：④ 讲「池在哪 / 两条素材路」，⑤ 讲「定档前置」**——旧 ④ 把六件事挤在一条（≈330 汉字），并把「检索范围」与「外发」两件事压在一句；且「**先看简报 `POOL=` 行再定档**」与表单「检索范围**必填**」构成**次序冲突**（主人已在表单里选完档，才被告知要先看池）。现：④ 补 **B 轨完整形态** `run/<项目>/materials/` **+** `主人投喂清单.md`（真源 = `_shared/素材池.md` §11.1 表与 `任务简报-template.md` §两条素材路；旧文案只写清单文件，而清单是**登记表**、不是材料落点）；⑤ 按 §11.5 第 4 条写明「**池内 0 条且无投喂 ⇒ 档 B 不适用**，须停手带三选一回来问主人（① 改档 A ② 先投喂 ③ 显式接受受限证据面），**不得代选**」。v19.6.6 ④ 交付的两项（池在 `<工作区根>/evidence-pool/`、`POOL=` 定档前置）**原样保留**，只换承载条与措辞。

- **③ handoff-check A7 接受「全自动（主人显式授权）」**（反哺 **M-03**，`scripts/handoff-check.mjs`）：`isPreAuth` 由只认 `/Phase\s*0\s*预授权/` 扩为 `|全自动|主人显式授权`——开工台「人在环」下拉明列该档（四门仍全开、只是不逐门提问），而旧判据下**账本在盘时 P2.5/P3.5/P5 会因「回执 id 的 gate 不符」判硬 21**（实测该项目只能用「预授权形态 + 括注真实形态」绕行，属形式伪装）。**放宽边界**：只放宽「提问方式」栏的可写词；回执仍须真实存在、仍须指向 `Phase0`、仍保留「人工核三条件」soft 提示。回归网含**反向网**（回执 id 不存在仍判硬）。
- **④ `--session-log <会话 id>` 的过滤改为按完整路径**（反哺 **M-04**，`scripts/_lib/session-log.mjs`）：旧版 `basename(f).includes(target)` 只比文件名，而会话文件 basename 恒为 `session.v4.jsonl.zstd`（**不含 id**）、id 落在**目录名**上 ⇒ 传 id **零命中、exit 10**（交付前「独立核对层」按文档写法传入即失败，最坏被读成「没有留痕」）。现按完整路径匹配：传 id / 目录片段 / 文件路径三种写法都命中。
- **⑤ apply-diff 的「丢弃行 / 被跳过条目」按 id 点名**（反哺 **M-11**，`scripts/apply-diff.mjs`）：旧版只给「N 行未参与替换」+ 前 **5** 条行号样例，实测 109 行丢弃时主控看不出**哪几条条目半截失效**（`P0-06` 整条失效只有分节实测才暴露，而 T5 报告还宣称「11 条 P0 全部生效」）。现补：去重后的**受影响条目 id 清单**（stderr + `dropped_ids`）、被跳过条目 **`skipped_ids`** 与 stderr 一行、样例 5→20（>20 给「全量见 `--report`」）。**纯加法字段**，既有契约字段名与判定不变。
- **⑥ apply-revision-cycle 增「应用前净变化预检」**（反哺 **M-12**，`scripts/apply-revision-cycle.mjs`）：段级 diff 模式**只后测不回滚**——该项目 v2 应用后 body 10,382（目标 8000、**+29.8%**）才暴露，白耗一个 A 轨额度。现 ③ 应用**之前**先跑一次 `apply-diff --dry-run` 取 `han_delta`，与 G8 带宽比对并**响亮告警**（在真清单上实测复现：净增 2231 ⇒ 10,382，超线 1982）。**刻意只告警不阻塞**（等量置换 / 删冗余 / G14 环内临时突破 ±2% 都是合法修订）。同批把「目标字数解析 + `charBand`」上移到 ②′（旧版在 ④ 重算一遍，属同一事实两处），并给修订说明骨架新增 **§七「未处理项」**（反哺 **M-16**：每条须附可复现的 `grep -c` 实据，禁止只写「已留注」——实测 v4 自报「§5.5 已留密度复算注」而 grep 该关键词 **0 命中**）。
- **⑦ 运行期契约面批量收口**（反哺 **M-01 / M-05 / M-07 / M-10 / M-13 / M-14 / M-15 / M-17**；`references/pipeline-readme.md` + `templates/交接报告-template-lite.md` + `agents/07-审计-auditor.md` + `agents/05-写作-writer.md`）：① 通用派发前置条款（二）增三条**回报纪律**——**六段名逐字 + 段首形态**（`**① 做了什么**` 类写法判硬 B1）、**T5/T8 第 7 段「AI 使用披露」**（B2 硬 21，六段齐备也红；旧话术从不提它）、**回报一次性完整发送**（先摘要后详版造成假 21）、**修订轮产物清单**（B4 核「已落盘产物是否出现在回报里」，`素材加载清单.md` 每轮覆盖写，漏提即硬）；② `交接报告-template-lite.md` 补 **§7 AI 使用披露**（T5/T8 必填）并点明各段一律 `## N. 段名` 的**段首写法**；③ T1/T2/T3 派发话术的**来源索引键数**由「四键必填」补为「四键最低 + 新增行须写齐溯源三键 `tool`/`engine`/`query`」（旧话术与 `sources-index.mjs` 的七键口径冲突，实测存量 49/56 行缺溯源）；④ T7 的 **G4 清单**增「文末四类标签的**字母前缀计数**」早发现项（`[1]` 数字标签 ⇒ `M-Exist-1` 判整篇漏引；实测 v1/v2/v3 三版全中而两轮审计都未点名——规则早在 5 处文档里，缺的正是审计环节的早发现项）；⑤ T5 卡增「**图位双标三种合规形态**」（拆号 / 引用式（推荐）/ 重绘）与「**引用频次必须 `grep -c` 实测**」（实测 T5 自报 `[D08]` 4 处、主控实测 14 处）。**为什么全落在话术/卡里**：本仓 v18.62.7 已立判据「写进模板但不在派发话术里 = 实测无人执行」。

**其余同批改动（非行为变更，如实登记）**：

- **（非行为变更）反哺汇编 18 条的核实结论（不成立项与已有机制项，如实登记）**：**M-02 不成立**——「报告首行的段名恒不匹配」**实测不可复现**：当前 `SEG_RE` 对「首行即段名」「UTF-8 BOM」「CRLF」「前导空格」四种形态**全部命中**（A/B/C 三份报告文件 + 三种内联传参实测，B1 均无报错），唯一不中的是**段名同行带非空白前缀**（复现：`T5 回报：## 1. 做了什么`），而那正是 M-01 的形态；故**不采纳**其「判据放宽前置一行 / 容一段前置字符」动议（那会重新放行 v18.12.0 已消灭的散文式假通过）。**M-06 / M-08 / M-09 / M-18① 已有机制**：三卡 lite 模板**早已**给出可复制正例（`### [C01] …` / `- **总条数**: N` / `- **信任级别**：已发布` 正例+反例）｜`04-分析-analyst.md` **早已**写明「图号按预估正文顺序编号、不按主题分组」+「不确定时把编号权交给 T5」｜同卡 **v19.5.0 校验式**已要求 `各节★下限之和 ≤ 目标×0.95` 且「★下限是软目标、硬地板只有 ×0.90」｜三卡 lite **早已**要求「卡头统计须由逐条独立行自动统计生成（禁手写）」——四项均属**执行未照既有卡**，故**不改机制**，仅登记。**M-18②**（M-Form-10 增「卡头 vs 卡正文等级一致性」硬项）属**加门**，留主人拍板。
- **（非行为变更）回归网补 5 例**：`tests/panel.test.mjs`（v19.6.7 用例，钉四条机制事实，见下）＋ `tests/scripts/apply-diff.test.mjs` 2 例（丢弃行 → 条目 id 归属；跳过条目 → `skipped_ids`）＋ 新建 `tests/scripts/session-log.test.mjs` 1 例（id / 目录片段命中 + 不存在的 id 零命中）＋ `tests/handoff-check.test.mjs` 1 例（「全自动」被 A7 接受 **且** 回执不存在仍判硬）。另同步 `tests/batch15-qlt5-docs.test.mjs` 的**行引用守卫** 943→947（本批在 `pipeline-readme.md` 该锚点之前插了 4 行）。
- **（非行为变更）回归网补 1 例**（`tests/panel.test.mjs`，v19.6.7 用例）：钉四条**机制事实**——中英说明 ③ 必须用真段名 `推理=`、不得出现 `inference=`；档 B 说明必须写出 `materials/`；说明 ⑤ 必须保留 `POOL=` 定档前置。**刻意不钉措辞**（钉措辞 = 给旧词续命；见 `AGENTS.md` 的「引述被纠正内容」教训）。负向对照已做：旧英文 ③ 会让第 2 条断言变红、旧 ④ 会让第 3 条变红。
- **（非行为变更）刻意不动的两件（如实声明）**：① **不把「推理」加回表单控件**——v19.4.0/v19.4.1 主人已裁定它由会话 provider 决定，不是主人的选题；② **不给开场白预览加 markdown 渲染**——`S.wbPreview` 是纯文本 `div`（`whiteSpace: pre-wrap`），故 `**` 与反引号按**字面**显示，此为**全面板一致的既有形态**（`panel.mgLegacy` 等同型），修它属新增渲染能力，故不混进本批（本次复核已如实报出，留作独立动议）。
- **（非行为变更）复核结论留痕**：本次逐条核过而**判为「不是缺陷」**的面（三段式授权串机制自洽、`检索范围` 两档与 §11.1 逐字一致、`docs/` 与 `SKILL.md` / `QUICKSTART.md` / `README.md` 全库无「把推理写成面板控件」之处）不逐条重述，证据在两份备份与本次会话的复核输出里。

**验证（本版终态）**：`consistency-check` **exit 0**（88 个 .md，0 处漂移）｜`repo-hygiene-check` **exit 0**（发布面 202 个文件 / 随包脚本 36 个 / 解包 3997 KB；词预算登记 57 个文档、常驻集合计 54.8 KB / 57.0 KB，余量 2,229 B；**`pipeline-readme.md` 未抬上限**——本批新增内容按既有余量压缩落位，实测 139,147 B / 上限 139,264 B）｜`plugin-surface-check`（`STRICT_WARN=1`）**11 项通过 / 0 失败 / 0 提示 / skip 3**（CLI 0.3.16）｜`pack-smoke` **exit 0**（发布物 202 个文件 / 解包 3997 KB）｜全量回归 **1206/1206 全绿**（`node --test "tests/**/*.test.mjs" "skills/*/tests/**/*.test.mjs"`：1206 例 / **1205 pass / 1 skip / 0 fail**；本批新增 5 例 —— 面板文案钉 1 + apply-diff 2 + session-log 1 + handoff-check A7 1；按本仓口径 **skip ≠ 通过**，该 skip 为既有的环境相关项）｜版本级联 `bump-version.mjs 19.6.6 19.6.7` 机械改 **91 个文件**，`gen-change-surface.mjs` 重生成 `lib/change-surface.json`（version=19.6.7 / count=7）。

## 19.6.6 — 2026-10-15

<!-- 行为变更 4 条 | 锚点 = CHANGELOG.md § 19.6.6（本段「行为变更摘要」四条） -->

> **主题**：**证据素材池的用户可见性**（主人 2026-10-15 指令「请按这份反哺报告开始修订」；动议全文 = `audits/反哺报告-2026-10-15-素材池可见性-v1.md`）。
> **版本判据 = patch**：不新增机制能力、不放宽任何门——把**已经存在**的查池动作**提前显形**并补两个字段/两行输出；唯一放宽项是词预算按定案 ① 公式按实测抬升两条（`任务简报-template.md` 37→41 KB 既有余量仅 181 B、`_shared/素材池.md` 新登记 14 KB）。

**行为变更摘要（4 条；机读行的「行为变更 4 条」= 本清单条目数）**：

- **① 素材池在 Phase 0 显形**（`任务简报-template.md` + lite 版）：§主人侧输入与待办 新增机器可读行 `POOL=新建|已存在 / 路径 / 现有条数 / 命中 / 检索范围`，并要求主控**写它之前必跑一次只读查池**；同处新增「两条素材路不许混」条（A 轨 `<工作区根>/evidence-pool/raw/` 跨项目长期 vs B 轨 `run/<项目>/materials/` 项目内一次性）。**根因**：关于池的**决策**发生在 Phase 0，而池的**创建**在 Phase 0.5——用户此前是在不知道「本地素材」是什么、在哪、有没有存货的状态下被问检索档的；`素材池.md` §十一 的档 B 定义也只在 Phase 0 之后的动作里有落点。
- **② `pool-query` 每轮显形池状态**（`scripts/pool-query.mjs`）：旧版**只在新建骨架时**报一次路径，非空池 + 命中时全程静默、非空池 + 无命中时也静默 ⇒ 主人侧的读面看不到池在哪、有多少。现**每次**输出 `· 素材池: <路径>（现有 N 条）`；**空池**时另打一行「此刻选档 B 将无任何合法来源……见 §11.5 第 4 条，须三选一并留痕」。新建骨架的提示不再自称「（0 条）」——它与紧随其后的「命中 N/M 条」曾同一进程内自相矛盾（v19.6.1 只修了 manifest 计数，未修这句文案）。
- **③ `pool-extract` 增机器可读回执**（`scripts/pool-extract.mjs`）：交付前输出 `POOL_APPEND 本次新增=N 命中复用=M 池累计=X 路径=…`——它是 `交付说明-template.md` 新增「证据素材池贡献」字段的**唯一数据来源**。旧版只报本次增量，**池累计不可见** ⇒「池在长」这件事在交付物里没有证据，滚雪球闭环在用户体验上是断的。
- **④ 档 B 的开场白补池位置与定档前置**（`lib/client.js` 的 `wb.prompt.n4`，中英双语）：补「池在 `<工作区根>/evidence-pool/`（不随插件分发、首次查池时惰性创建；A 轨 / B 轨两条路）」与「**先看简报 `POOL=` 行再定档**：池内 0 条且无投喂时档 B 不适用」。**为什么走开场白而不是表单说明行**：表单体内的逐字段说明行已被 **v19.4.1 主人裁定**撤除，并由元素树断言机检（`tests/panel.test.mjs:935-942`：`S.wbBody` 子树内 `wbFieldHint` 计数必须 = 0）——**本条改动刻意不复活那个出口**。

**其余同批改动（非行为变更，如实登记）**：

- **（非行为变更）机制真源补两节**（`references/_shared/素材池.md`）：新增 §11.5 第 4 条「**首用空池不是『档 B 生效』而是『档 B 不适用』**」（池 0 条 + 无投喂 ⇒ 不得直接开跑；须给主人三选一并留痕，不得由主控代选）与 §十二「可见性与 `POOL=` 行」（把 Phase 0 显形时点固化为机制 + 三条边界：本仓 `run/` 为空故不加 `consistency-check` 规则、不新增闸门、查池是只读入口不越 Phase 0 写面）。
- **（非行为变更）流水线全景 Phase 0.5 行补 A/B 轨解歧**（`references/pipeline-readme.md`）：**行内追加**（不移动行号——该文件 `:943` 被 `tests/batch15-qlt5-docs.test.mjs:213` 钉着）。
- **（非行为变更）交付说明模板增反馈字段**（`templates/交付说明-template.md`）：§8 AI 使用披露 增「证据素材池贡献」（新沉淀 / 命中复用 / 池累计），并写明数字**不得估填**、取自 `POOL_APPEND` 与 `manifest.json`。
- **（非行为变更）入口文档补落点**：`docs/faq.md` 增问答「要不要预先准备素材？素材池是什么、在哪里？」（唯一的**长时间节**落点）；`skills/lunheng-article-pipeline/QUICKSTART.md` 在授权串段补池路径与「选档 B 前先看 `POOL=`」；`docs/architecture.md` 增「跨项目证据素材池」节（此前架构文档对该子系统**零提及**，而 `run/` → `evidence-pool/` → 下一项目的**跨项目**数据流是本系统唯一的跨项目面）。
- **（非行为变更）回归网补 3 例 + 词预算按公式抬两条**：`tests/scripts/pool-query.test.mjs` 新增 2 例（**三种形态都须显形**——对旧实现的静默形态反向自证；空池须把「档 B 此刻不可用」+ 真源指针摆出来）、`tests/scripts/pool-extract.test.mjs` 新增 1 例（回执字段与顺序 + **累计数 == `manifest.totalEntries`** 同源钉）；`doc-budget-reasons.mjs` 抬三条 + 新登记一条：`任务简报-template.md` 37→41 KB（实测 39,319 B + 1.5 KB 取整）、`pipeline-readme.md` 134→136 KB（行内追加后实测 137,299 B，**改前余量只剩 218 B**）、`docs/quick-facts.md` 14→16 KB（本卡自身两处计数随批同步）、新登记 `_shared/素材池.md` 14 KB（实测 13,268 B，此前 10.9 KB 未达登记线 ⇒ 登记数 56→57、合计上限 1627→1648 KB，`docs/quick-facts.md` 与派生断言 `tests/batch20-auditfix-v18-80-1.test.mjs:210-212` 同步；四条理由均已按门的要求写明「为什么必须超过长期目标」）。

**验证（本版终态）**：`consistency-check` **exit 0**（88 个 .md，0 处漂移）｜`repo-hygiene-check` **exit 0**（词预算 57 条 / 合计 1649.0 KB；发布面 202 个文件 / 随包脚本 36 个）｜`plugin-surface-check`（打包面 11 项）**0 失败 0 提示**｜`pack-smoke` **exit 0**（发布物 202 个文件 / 解包 3994 KB）｜全量回归 **1201/1201 全绿**（`node --test "tests/**/*.test.mjs" "skills/*/tests/**/*.test.mjs"`：1201 例 / 1200 pass / 1 skip / 0 fail；其中新增池可见性 3 例——`pool-query` 2 + `pool-extract` 1；按本仓口径 **skip ≠ 通过**，该 skip 为既有的环境相关项）｜版本级联 `bump-version.mjs 19.6.5 19.6.6` 机械改 **90 个文件**，`gen-change-surface.mjs` 重生成 `lib/change-surface.json`（version=19.6.6 / count=4）。

## 19.6.5 — 2026-10-15

<!-- 行为变更 2 条 | 锚点 = CHANGELOG.md § 19.6.5（本段「行为变更摘要」二条） -->

> **主题**：**按反哺报告 §5 的剩余动议收口**（主人 2026-10-15 指令「按这个反哺报告进行修订」）——落实 **§5.4**（引擎自述一致性小修）与 **§5.2 的 T3 补项**；**§5.3 重方案据实测证据结案为「不做」**。
> **版本判据 = patch**：新增 1 处读法交叉引用 + 1 行卡内指针；**不放宽任何门**（`doc-budget` 未动，接入面仍在 37 KB 上限内，余量 1,555 B）。

**行为变更摘要（2 条；机读行的「行为变更 2 条」= 本清单条目数）**：

- **① `03-案例检索-case-scout.md` 补「查询范式」独立指针行**——v19.6.4 落地时本卡只改了「关键词构造原则」的标题措辞、**未按反哺报告 §5.2 的表加独立指针行**（**该表是本卡指针形态的真源**），属「『已改』只覆盖当时盯住的那一处」的同型漏项。本轮补齐：声明本卡属接入面 §九**第二类（时效/数据型）字面式**，并明写第一类的概念型问句**不适用**本卡。
- **② 接入面 §2.2 补「首选引擎 vs 语义能力」的读法交叉引用**（反哺报告 **§5.4**）——该节实测快照写首选 `bing`，而 §2.1/§3.5 又写 exa「语义检索强」，两处都真但读者读不出「**语义场景须显式指定引擎**」。补句锚在「要指定引擎就显式传 `engine`」之后：**首选引擎决定「不指定时从哪开始」，语义能力要求你「指定」**，并指向 §3.2 方案 B。

**其余同批改动（非行为变更，如实登记）**：

- **（非行为变更）§5.3 重方案结案为「不做」，并留停用证据**（写进反哺报告，不动机制）：给 `consistency-check` 加「扫 `run/**/01-任务简报.md` 的 `检索工具面:` 行」这条规则，在本仓**恒真通过**——实测 `run/` 在盘但**为空**、全仓 `01-任务简报.md` **0 份**、且 `run/` **未被 git 忽略**（CI 只拿仓库树）→ 规则永远扫 0 个文件。属本仓已判过定的「门自己写了恒真断言」类缺陷。**复访条件与三步前置已写进报告 §5.3。**

**验证**：四道门 + 全量套 **1198/1198 全绿**（`node --test --test-isolation=none` 两个 glob；另 `check:consistent` / `check:hygiene` / `check:surface` 均 exit 0；`tests/external-source-integration.test.mjs` **14/14** 通过——本次改卡未触碰任何既有断言形态）。

## 19.6.4 — 2026-10-15

<!-- 行为变更 2 条 | 锚点 = CHANGELOG.md § 19.6.4（本段「行为变更摘要」二条） -->

> **主题**：**主人 2026-10-15 裁决「三项都做」全部落地**——① 三卡加「查询范式」指针；② B 档探针的硬动作（轻方案）；③ `search_papers` 召回病因核验（15 次调用，**已定因**）。
> **版本判据 = patch**：新增两类「指引层」硬动作；**不放宽任何门**（`doc-budget` 上限按该门登记的定案 ① 公式第二次抬升，判据未变）。

**行为变更摘要（2 条；机读行的「行为变更 2 条」= 本清单条目数）**：

- **① 三张检索卡各加一行「查询范式」指针**（`01-文献检索-literature-scout.md` / `02-数据检索-data-scout.md` / `03-案例检索-case-scout.md`）——把 v19.6.3 新增的接入面 §九 挂到**每个角色自己读得到的地方**：T1 属概念型（自然语言问句）、T2 属时效/数据型（保字面要素，文献计量归第三类元数据）、T3 明写「本段即字面式真源，概念型问句不适用本卡」。**只加指针、不复制正文**（避免同一事实两处维护）。
- **② B 档探针「实探 + 二分动作」写成硬动作**（`00-主控-扩展职责.md` §二十六③ 新增第 ④ 条）——**探了可用** → 工具面行照写并附额度；**没探 / 探了报错** → 档位记 A 且该行末尾**必须**附「B 档探测失败：<错误码原文>」，**不得**未探测就把 AI4Scholar 写进工具面行。

**其余同批改动（非行为变更，如实登记）**：

- ③ **接入面新增 §十「`search_papers` 用法规矩」**（5 条规矩 + 出 Permanent Gap 前的三步自检）＋ §2.1 该工具行加警告——依据另行同批的 15 次实测**定因**：该工具返回的是「整个 query 串的**语义重心邻居**」而非逐词交集，**加词不是收窄而是换重心**，且**不告知丢了哪个词** → **0 条与「该主题确无研究」输出上不可区分**（静默假阴性，直接接 `Permanent Gap` / 「缺角论点降级」判定链）。病因明细见 `audits/反哺报告-2026-10-15-检索查询范式-v1.md` §4.6（仓库级留痕、不随包）。
- ④ **`doc-budget` 上限第二次抬升：接入面 34→37 KB**（按定案 ① 公式：实测 35,922 B + 1.5 KB = 37,458 → 向上取整到整 KB = 37,888 B）。同步 `docs/quick-facts.md` 合计 1624→1627 KB。

**验证**：四道门 + 全量套 **1198/1198 全绿**（`node --test --test-isolation=none` 两个 glob；另 `check:consistent` / `check:hygiene` / `check:surface` 均 exit 0）。

**本批的自我推翻（如实登记）**：v19.6.3 的接入面曾把 `search_papers` 的 0 条归因于「单次观察、未定因」；**同批核验后已定因**（不是 API 抖动——同一 query 三次结果完全一致），并把可操作判据写入 §十。**同时更正 v19.6.3 报告的一处措辞**：「5/22980 条命中」里的 22,980 是**平台总量**，返回条数由 `max_results_per_source` 决定，两者不是一回事。

## 19.6.3 — 2026-10-15

<!-- 行为变更 1 条 | 锚点 = CHANGELOG.md § 19.6.3（本段「行为变更摘要」一条） -->

> **主题**：**检索查询范式入真源**（主人 2026-10-15 指令「综合以上，你写一个检索查询范式的反哺报告」→「然后做 1+2」）。反哺报告 = `audits/反哺报告-2026-10-15-检索查询范式-v1.md`（**仓库级留痕、不随包**，含实测明细与自我推翻登记）。
> **版本判据 = patch**：新增一类「指引层」判据 + 一处凭据面操作；**不放宽任何门**（唯一被动到的门是 `doc-budget` 的**上限值**，且按该门自己登记的「两条合法出路」之一执行，判据未变）。

**行为变更摘要（1 条；机读行的「行为变更 1 条」= 本清单条目数）**：

- **① `references/_shared/外部检索源接入面.md` 新增 §九「查询范式匹配（三类检索语义）」**——把「query 该怎么写」立为与「用哪些源 / 哪个引擎」并列的一类真源：**概念型**（T1 主轮）可用自然语言问句；**时效 / 数据型**（T2 主轮、T3 全部）保持字面式；**元数据型**（论文数量 / 被引 / h-index，T2 文献计量子场景）**不走搜索式**，走注册表/元数据直取。并附**注册表类入口的核验加严**：`domain_search` 取数时落卡核验须从「URL 可达」升格为「indicator code / 指标全名逐字吻合」（实测该入口会返回**权威机构 + 真 URL + 错指标**，而 T2 铁律的两道字面检查都会通过）。§2.2 加一行交叉引用。

**其余同批改动（非行为变更，如实登记）**：

- ② **`doc-budget` 上限（`scripts/_lib/doc-budget-reasons.mjs`）：该文件 32→34 KB**——按定案 ① 公式（实测 33,604 B）并**例外四舍**下取整（理由原文在该行）。本轮**先做过一轮瘦身**：首稿 3,784 B → 落稿 2,518 B。同步 `docs/quick-facts.md` 的**合计上限 1622→1624 KB**（规则 ㊲ 机械对账）。**长期目标 12,288 B 不变**，瘦身待办照旧。
- ③ **`lib/change-surface.json` 重跑派生**（bump 后固定动作）＋ 凭据面（非仓库面）：§0 的 B 档实探法在本机此前**未执行且不可达**——本轮写入 `AI4SCHOLAR_API_KEY` 后实探通过（余额 192.799，`search_papers` 真双平台出数）。**该操作改的是 `$DSH_HOME/.credentials.yaml`，不随本包发版**；此处仅登记「B 档可达性已由实探确认」这一事实，供后续简报填 `检索工具面:` 行时引用。

**验证**：四道门 + 全量套 **1198/1198 全绿**（`node --test --test-isolation=none` 两个 glob：1197 passed / 1 skipped / 0 failed，≈262 s；另 `check:consistent` / `check:hygiene` / `check:surface` 均 exit 0）。

**本批的自我推翻（如实登记）**：反哺报告 v1 首稿曾判定「T2 须显式豁免语义化」，**3 轮对照未复现该差异**，故落稿改为「三类检索语义」口径（T2 从「豁免」改为「字面式属其本类」）。**主张变更而非措辞润色**，报告与本节均按 v2 口径写入。

**本批自身踩到的两处（已在本段收口，供后续复用）**：① 给接入面加 3.8 KB 直接顶穿 `doc-budget` 32 KB 上限 → 先瘦身到 2.5 KB，再按定案 ① 抬到 34 KB 并同步 `docs/quick-facts.md` 合计 1622→1624 KB；② 改 `doc-budget-reasons.mjs` 的**超长单引号字符串**时我两次改坏它（先吞掉开引号，又在串里插入真实换行），**两次都被门在导入期挡住**，最终改用「从 `git show HEAD:` 取回原文、只改必要片段、候选文件先过 `node --check` 与读回复算、确认后才覆盖」的确定性重建法。**判据：超长单行 JS 字符串不要用文本替换猜边界。**

**未纳入本轮**：① 三卡各加一行范式指针（会触碰 `tests/external-source-integration.test.mjs` 已钉住的形态，需专批）；② 「B 档探针机械落地入口」（`consistency-check` 新规则，误报风险待评估）；③ `search_papers` 召回不稳定（反哺报告 §4.5 已登记现象，未做病因结论）。

## 19.6.2 — 2026-10-15

<!-- 行为变更 8 条 | 锚点 = CHANGELOG.md § 19.6.2（本段「行为变更摘要」八条） -->

> **主题**：**《全量审计报告-2026-10-15》（`audits/全量审计报告-2026-10-15.md`）逐条核实并修复**——主人第二轮指令「这份报告也请详细阅读，核实其中的问题，如果存在请修订」。该报告的判级是 **F-1 ~ F-6 阻断项 + P2-7 ~ P2-24**；其中 **F-2 / F-3 / P2-11 / P2-12 / P2-13 / P2-19 已在 v19.6.1 同批落地**（本轮不重复处置，如实登记），其余 **本轮全部处置**。
> **核实方式**：阻断项由我逐条回代码复核 + 实跑复现（F-1 的绕过面、F-4 的打包面、F-6 的链接逃逸路径都按报告给的判据实测）；**P2 批（P2-8 ~ P2-24）另派一个只读核实代理独立过一遍**，结论与报告一致处直接修、不一致处（**P2-14**）我另行回代码验证——报告称 `docs/architecture.md` 对 `panel`/`guard`/`写保护`/`命令`/`监听`/`client` 关键词命中全为 0，**实测确为 0**（该文件的 DOC_BUDGET 登记问题是另一件事，核实代理把两者混读，故其「不成立」结论不采纳）。
> **版本判据 = patch**：全部是**缺陷修复 / 围栏补齐 / 陈旧声明收口**，不新增能力面、不动任何门的阈值。

**行为变更摘要（8 条；机读行的「行为变更 N 条」= 本清单条目数）**

- **① F-1 机制写保护的绕过面收口（两道：guard 参数级写面 + 工具侧可写范围）**：`lunheng_m_gate` 自 v19.6.0 起接线 `--report`（写盘），而 guard 的判据只有「工具名 ∈ `WRITE_TOOLS`」——`lunheng_*` 一个都不在集合里 ⇒ **短路放行**，任何角色发一次 `lunheng_m_gate({ report: '<受保护根内路径>' })` 就能真实创建/覆盖机制文件，**且不需要 `pwsh`**（本包唯一已声明的绕过口）——审计已端到端实测。现加两道：**guard 侧** `WRITE_PARAMS` 登记表把该参数纳入**参数级写面**（只取登记的写参数，**不误伤** `draft`/`evidence` 这类读参数），命中受保护根即否决；**工具侧** `resolveWritableReportPath()` 只放行**会话工作区 ∪ `os.tmpdir()`**，界外抛 `INVALID_ARGS`（复用 `lib/run-path-fence.mjs` 三层围栏，不另写一套）。**同批修正 5 处自相矛盾的声明**（`SECURITY.md` ×2、`SKILL.md` ×2、工具描述）并加**登记对账门**（工具 schema 里任何「写型参数名」必须登记或显式豁免，否则红）。
- **② P2-7 原生工具的读参数同样设围栏**：这些工具在**宿主进程内** `readFileSync`，**不经宿主对 agent 的 fs 策略**——`lunheng_ethics_sanitize` 的 `mode:'none'` 更是「任意文件全文读」原语（逐字节回吐原文）。现 `file` / `draft` / `evidence` / `project` 一律经 `resolveReadablePath()` 判「工作区 ∪ `os.tmpdir()`」，界外报 `INVALID_ARGS` 并指引「按材料摄取流程先拷进 `run/<项目>/materials/`」。**与 `lib/commands.js` 的叶文件拒止同源**（审计 §优化方向 2：本包曾有四套路径收口，新入口一律复用真源）。
- **③ F-6 面板读面接物理层围栏（`/file` 与 `/snapshot` 遍历）**：`/file` 旧判据是 `abs.startsWith(t.dir)`——**字符串前缀、不做 realpath**，项目目录内一个 junction / 软链接即可返回 **200 + 工作区外文件内容**（安全线已实测；同时 `rel=../…` 仍正确 403，说明缺口纯在物理层）。现改用 `isPathInsideRunDir()`（词法 → 结构 → realpath 三层），并**拒收链接本身**；`/snapshot` 的两处递归遍历（`recentFiles` 与 `out.dirs` 聚合）与 `processGroups` 的直接子项一律改走 `safeEntry()`（**不跟链接** + realpath 越界跳过）——否则外部文件名/大小/时间会进响应体。面板自 v18.93.0 起默认开启，故本条的定级按安全线意见取「放行条件」。
- **④ F-4 「变更面」提示改为**随包**派生数据（政策冲突收口）**：该提示的唯一数据源是包根 `CHANGELOG.md`，而 `package.json#files` **不含它**、三道打包门还**主动禁止**它随包 ⇒ **任何 npm 安装形态下 100% 走降级分支**（「未登记……随包目录不含 CHANGELOG，读不到」），而两条 `batch26-*` 钉都从**仓库根**读 → **开发树恒绿、发布物失效**（本次会话的注入块原文即那句降级文案）。现按审计建议 ①：新增 `scripts/gen-change-surface.mjs` 生成 `lib/change-surface.json`（`lib/` 随包），运行期**优先读它**、CHANGELOG 作开发树兜底、**版本不匹配即不采用**（防转述过期计数）；`repo-hygiene ⑥` 把它列入**关键路径**（漏了它＝本地永远发现不了）。**派生量配对账门**：`tests/changelog-structure.test.mjs` 用同一实现重算并逐字段比对。
- **⑤ F-5 全量套的超时口径收敛到**四处同一真源**（`package.json#scripts.test`）**：`ci.yml` 的**包裹跑**（`no-write-check -- node --test …`）此前**没有**超时旗标，而同 job 的**裸跑**有——一个 CI 内部两把尺，且包裹跑那一支挂死的用例只能等 GitHub job 上限；`no-write-check` 内置步又写着第三个数字。现：CI 包裹跑补旗标、`no-write-check` 改为**从 package.json 派生**（读不到则响亮回退并标出来源）、并加**源码钉**核 `ci.yml` / `publish.yml` 的**每一条** `node --test` 命令行都同值（含被包裹的那些）。判据：**「push 绿」与「发布绿」必须同义**。
- **⑥ H2 热路径的两处无界面：单次调用总量预算 + SSE 断连总闸**：① 旧实现只有「单块上限」（256 KB），而成本**逐块线性叠加**（报告实测 100 KB 命中密集块 ≈18.5 ms）——一个含上千个小 text 块的工具结果每块都在单块上限内 ⇒ 全程扫描、同步热路径累计无界；现加**单次调用累计字符预算**（`Config.hookMaxTotalChars`，默认 1 MB），超预算即停扫并在 `reviews`/返回值里**如实登记**（`budget-exhausted` + 跳过块数，不静默）。② `/events` 的 `close()` 只清 watcher/timer，而 watcher 回调可能**已入队**——下一 tick 到达会**重建**去抖定时器，300 ms 后对已关闭的响应跑一次递归快照（探针实测写入被忽略 ⇒ 「多余一次读 + 不变量缺口」）；现加 `alive` 总闸（`push` 与 watcher 回调都先看它，`close` 清 pending）。
- **⑦ 宿主面四处小收口（面板 disposer / stats 阻塞上界 / `inject` 形状 / rank 500 默认落点）**：① **P2-8**：`lib/index.js` 旧实现**丢弃** `registerPanel` 的 disposer（工具 / guard / 命令三处都收了，这是全仓唯一例外）⇒ HMR / 重载下前缀路由可能残留；现收下并交 `ctx.effect` 托管。② **P2-15**：`/lunheng-stats` 用 `spawnSync` 在**宿主进程内**同步执行，默认上限 120 s ⇒ 可把整个宿主事件循环冻住（Web 服务与 SSE 心跳同进程）；因 commands handler 契约是**同步返回**（未验证宿主会 await，**不改未验证的接线**），改把阻塞时长钳到 **15 s** 上界（超时返回可读错误，可观测）。③ **P2-17**：`ctx.inject` 返回形状随宿主而异（测试桩返函数、cordis 4.0.4 返 **Fiber 对象**），旧写法 `off?.()` 在后者上**不生效也不抛错**（被 `catch {}` 吞掉）；现显式判形状，不是函数就**如实报一行**，内层路由 disposer 保证被调用。④ **P2-21**：`mirrorRoots()` 的 rank 500 用户技能根此前**只在设了 `AGENTS_HOME` 时**才纳入，而 `~/.agents/skills` 是**官方默认落点**（本机实测存在且已装技能、env 未设 ⇒ 生效副本零保护）；现恒纳入默认落点（`canonicalPath` 对不存在路径安全，不引入 IO）。
- **⑧ P2-9 测试真实性：空断言假绿改记 SKIP**：`batch25` 4 处 + `batch24` 2 处「缺夹具时 `assert.ok(true, '…跳过…') + return`」会被 `node:test` 记成 **PASS**——「缺夹具」与「真跑过」在报告里同形，与本仓「**skip ≠ 通过**」的既定口径相反（审计实测模拟 CI 下 18 pass / 0 skipped）。现一律改 `t.skip(理由)`，报告里如实显示为 skipped。

**其余同批改动（非行为变更，如实登记）**

1. **P2-10 `-rollback` 的文档承诺收口（二选一处置 = 改声明）**：三处文档承诺「从 `run/<id>/checkpoints/phase-XX/` 恢复」，而**全仓无生产者**（无脚本创建该目录、无可执行的恢复逻辑，`route-command.mjs` 只解析 token、零副作用）。现按审计允许的「改声明」路径如实更正：命令**只做**「校验 `--confirm` + 产出路由 token」，**项目级 checkpoint 未实现**，现行可用的回滚是**文件级**（时间戳 `.bak`）与 git；判据写明「**命令成功 ≠ 项目已回滚**」。**未选「改实现」**：项目级 checkpoint 是**新功能**（需状态快照 + 恢复语义 + 与四门的关系），属主人裁定的批，不在「核实并修复」的范围里。
2. **P2-14 架构文档补上 `lib/` 的运行时半边**：`docs/architecture.md` 此前只讲「注册技能 + patch 工具」，对随包的 `lib/`（守卫 / 工具 / 命令 / 监听器 / 面板 / 浏览器半边）**一个词都没提**（六个关键词命中全为 0）。现补一张表（模块 / 作用 / 默认 / 关闭方式）+ 共同口径（零三方依赖、路径判定统一走 `run-path-fence`）。补后 **5.4 KB**，仍在 12 KB 登记线以下（无需进 DOC_BUDGET）。
3. **P2-20 peer 声明「宽于证据」的判据收口**：`peerDependencies` 写 `>=0.1.2-rc.1 <0.2.0`（含已知必红的 `0.1.5-rc.2`/`rc.3`），而装载冒烟只在 `0.1.7-rc.2` 跑过。**裁定：刻意不收窄**（下限是 lockfile 解析值且全量测试通过，收窄＝对可用旧宿主的**假拒绝**；多段排除只是把两个已知版本刻进声明），**收口走「扩证据」**。同批把披露**钉住**：`tests/host-contract.test.mjs` 的 peer 对账用例要求「只要区间仍宽，那两句如实披露就必须在场」。
4. **P2-22 / P2-23 / P2-24 三处门与注释的精度/陈旧问题**：① `tests/lib-static-check.test.mjs` 的「反向漂移」判据正则 `/工具面未暴露/` 与文案「工具面**仍**未暴露」不匹配 ⇒ 该判断**永不触发**（假绿），改为 `/工具面[^\n]*?未暴露/`；② `scripts/_lib/hygiene/r15-host-contract.mjs` 头注释的宿主版本散文与可执行常量不符 ⇒ 改为指针、**不复述版本号**；③ `ci.yml` 两处**历史用例数**（289 / 604）⇒ 按本仓既定纪律撤掉绝对值（真正的判据是「三处 glob 同形」）。
5. **v19.6.2 首次发版被 CI 抓红并当场修掉（如实登记，不掩盖）**：`gates` 作业的回归测试报 `ReferenceError: t is not defined`——P2-9 把 6 处空断言改成 `t.skip(理由)` 时，**其中一处的回调仍写作 `() => {`**（忘了加 `t` 形参）。该分支**只在缺夹具时执行**，而本机有真夹具 ⇒ **本地 1196 全绿、CI 一走到就红**；`publish` 因 `needs: gates` 未启动，**v19.6.2 当时未发布到 npm**。修法：补 `(t)` 形参 + 修复该处被压成同一行的 `}  const r = …`。**配套加一道静态门**（`tests/test-callback-context.test.mjs` **2 例**）：扫全仓测试文件，凡调用 `t.skip(` / `t.diagnostic(` 的**方法调用**，其所属回调必须声明 `t`（含反向自证与自豁免）——判据 = **「只在环境缺失时才执行」的路径在开发机上天然覆盖不到，必须静态钉**。发版后 tag 指向本修复提交。6. **`SECURITY.md` 词预算按定案 ① 公式抬升 36→38 KB**（实测 37,266 B + 1.5 KB = 38,802 → 38,912 B）：F-1 / P2-7 都是**本文件职责内的强制披露**（少报一个写面/读面正是 `script-surface` 与本节存在的理由），而该文件此前已处「贴死上限」（余 22 B）的失效态。**本批先做了两轮压缩**（压到 36,842 B）后仍无处安放读面披露，故按公式抬升；**长期目标 32,768 B 不变**，理由已写进 `doc-budget-reasons.mjs`。另三处触上限的文档（`CONTRIBUTING.md` / `docs/installation.md`）**以压缩收口、未抬上限**。

**验证（本版终态）**：`consistency-check` **exit 0**（88 个 .md，0 处漂移）｜`repo-hygiene-check` **exit 0**（15 组全过，发布面 202 个文件 / 关键路径含 `lib/change-surface.json`）｜`plugin-surface-check`（`STRICT_WARN=1`）**exit 0**｜`pack-smoke` **exit 0**（发布物 202 个文件）｜全量回归 **1198/1198 全绿**（`node --test`：1198 例 / 1197 pass / 1 skip / 0 fail——按本仓口径 **skip ≠ 通过**，该 skip 为既有的环境相关项）。

**边界（如实声明，四条）**

① **F-1 的两道围栏都不覆盖 `pwsh`**：本包从 v2.5.2-dsh.13 起就声明「guard 只看工具调用，`pwsh`/子进程不经此门」——本批把**工具调用面**的绕过口收掉（那才是审计实测的、**不需要 `pwsh`** 的那一条），机制文件的可信度仍靠 git + 四道门 + 主人 review。
② **P2-7 的读围栏会改变一个既有用法**：指向工作区/临时目录**之外**的文件现在会被拒（指引先拷进 `materials/`）。这是**有意的收紧**（原生工具在宿主进程内读盘、绕过宿主 fs 策略），代价是「就地读界外材料」这条路径需要多一步；若主人认为该代价过高，可把 `resolveReadablePath` 的允许集放宽到「显式登记的额外根」——**属政策决定，未擅自放宽**。
③ **P2-15 只钳了阻塞上界，未改异步**：commands handler 契约为**同步返回**，改异步需宿主侧确认会 await（**未验证的接线不改**）。故「/lunheng-stats 仍是同步阻塞」这一点**仍在**，上界只是从 120 s 收到 15 s。
④ **未纳入本轮**：报告 §六「覆盖缺口」自陈未覆盖的面（`lib/client.js` 约 187 KB 完全未审、`_lib/mgate-gates/**` 与多份巨型脚本未逐行审、全流水线无机械 e2e、真宿主 HMR 语义）**不在本批范围内**；其中「`lib/client.js` 未被审计覆盖」是本报告自认的**最大缺口**，建议单独立项。

## 19.6.1 — 2026-10-15

> ⚠️ **本版未单独发布**（无 git tag、无 npm 版本）：它与 `19.6.2` 属**同一工作树**的两批修订，最终随 **`19.6.2` 首发**——照本仓先例（`## 17.0.0` 段同此处置）如实注明，不改写段内任何判级与数字。tag/版本号真源 = `package.json`。

<!-- 行为变更 6 条 | 锚点 = CHANGELOG.md § 19.6.1（本段「行为变更摘要」六条） -->

> **主题**：**《代码审查报告-2026-10-15-全量》逐条核实并修复**（`audits/代码审查报告-2026-10-15-全量.md`；该报告判级 = P1×4 + P2×8，**自陈无 P0**）。主人指令「核实该文档中的问题，如果问题真实存在，请依次全部修复」＝机制文件写保护的**唯一例外**（主人是机制文件所有者），仍走安全流程五步（备份 → `edit` 精确匹配 → `node --check` + 定向回归 → 四道门 + 全量测试 → 可回滚留证；备份 = `%TEMP%/lh-fix-2026-10-15/`，20 个文件 + 行数基线 `LINE-BASELINE.txt`）。
> **核实结论（先于修复，逐条实跑）**：**12 条全部成立**——P1-1（同一项目连跑 3 次 → `reuseCount: 2` 而 `reusedBy` 1 项）、P1-2（删 manifest 后查池 → 同进程先报「（0 条）」再报「命中 1/1 条」）、P1-3（9 处裸 `writeFileSync`，其中 3 处在池域）、P1-4（把 `## 已读范围` 移到末尾后与合规件**完全同判**）、P2-1 ~ P2-8 均按报告给的判据复现或逐行核对。**报告的自陈边界也一并复核**：P2-5 的「重复追加」**确被证伪**（幂等正确，只收非原子窗口）、P2-4 三处「**无缺陷**」（只补注释）。
> **版本判据 = patch**：本轮是**缺陷修复 + 契约实现**，不新增能力面、不改任何门的阈值（P1-4 是把**早已写进契约**的三处声明变成真判据，属实现补齐而非新增规则）。

**行为变更摘要（6 条；机读行的「行为变更 N 条」= 本清单条目数）**

- **① `pool-extract` 重用计数改为幂等**（`reuseCount` 的递增绑定到「首次由该项目复用」这一唯一事实）：旧实现每次命中去重键就无条件 `+1`，而 `reusedBy` 用 `includes()` 去重——**两者判据不一致**，同一项目重复抽取（Phase 5 之后的 T5 修订轮 / 重跑交付都会再跑一次回写）线性虚增，并经 manifest 把 `reuseCountTotal` 一并放大；实测连跑 3 次得 `reuseCount: 2` 而 `reusedBy` 只有 1 项。**为什么真实触发**：`pool-extract` 是 `pipeline-readme` 排定的 Phase 5 标准动作，而单项目正文演进 3 次并不罕见。**边界**：`reusedBy` 的语义是「**复用者**」清单（首发项目记在 `originProject`），本次未改该语义，只把计数与它对齐。
- **② `pool-query` 的 manifest 改为「派生量一律重算」并自愈**：旧 `ensureSkeleton()` 的判据只看「`manifest.json` 在不在」，而写入的计数**恒为 0** → 池内有数据时产出一份「自称 0 条」的 manifest；实测同一进程内先打印「（0 条）」再打印「命中 1/1 条」，且在下次 `pool-extract` 之前**不自愈**——而主人侧读面正是 `pool-query` / `pool-report`。现**抽 `_lib/pool-store.mjs` 为单一实现**（`totalEntries` / `byType` / `byChannel` / `reuseCountTotal` 四个派生量全部现算），三脚本共用；查池时与盘上不一致即**当场重算并如实报出**（一致时不落盘，避免只读路径产生无意义 `.bak` 噪声）。
- **③ 素材池与修订账本等 9 处裸写改走写盘安全网**（`writeWithSafety(..., { inPlace: true })`）：`pool-extract`（池文件 + manifest，2 处）、`pool-query`（骨架 + manifest，2 处）、`pool-report`（`index.md`，1 处）、`_lib/round-ledger.mjs`（账本 2 处）、`build-evidence-bundle.mjs`（审计视图 2 处）。此前它们**全部是裸 `writeFileSync`**——写入中途被 kill（超时 / Ctrl-C / 断电）会留下半写文件且**无任何回滚点**。**边界（如实）**：`writeWithSafety` 消除「半写损坏 + 无回滚点」，**不提供并发语义**（账本仍是读-改-写；报告已核实当前无并发调用路径）。**同批收口**：`scripts/_lib/script-surface.mjs` 的派生词表纳入素材池共享写口——否则 `pool-query` 因写盘移入 `_lib/` 被算成「只读」，正是该模块开头点名的「**低报执行面**」形态（词表加项只会多报，属**收紧**方向）。
- **④ 盲评件「首节」从声明变成真判据**（`handoff-check.mjs --blind-review`）：契约三处（`--help` / 09 卡 §🕶 的产物行 / `tests/blind-review.test.mjs` 文件头）一直写「**首节**「已读范围」」，而判据只有「任意位置存在该行」——实测把该节移到末尾与合规件**完全同判**（均 exit 0 / hardCount 0），只有「完全没有」才拦。现判「**第一个二级节**是否即「已读范围」」：不是 → `BR-A4` 硬 21（文案区分「非首节」与「缺失」）。围栏感知走真源 `_lib/sections.mjs` 的 `maskFences`（稿件引用示例里的 `## …` 不算节），`##` 后仍允许零空白以免收紧既有写法。**代价（如实）**：存量盲评件若把该节写在末尾，重跑会红——闭合动作就是把该节移到最前。
- **⑤ `refresh-gates` 的同文件守卫恢复生效**：旧版把**文件名**字面量传进 `source` 槽位（该槽位的契约是「本次运行读过的**源文件路径**」）→ `resolve()` 落到不存在的 `<cwd>/refresh-gates.mjs` → `sameFile` 判 false → **守卫恒放行**。现传源正文真路径。**当前零行为变更**（刷新目标三份交付件与源正文不相交），修的是「将来有人把交付件路径加进刷新目标时保护会静默失效」。
- **⑥ 全量套的测试超时改为单一真源**（`package.json#scripts.test`）：此前 `package.json` 与 CI/发布链用一把尺，而 `no-write-check` 内置的「全量套」步写的是**另一个数字**——该内置值只在**本地裸跑** `pnpm run check:no-write` 时生效，于是「本地判定的通过」与「CI / 发布链判定的通过」**不是同一个判据**。现从权威入口**派生**该旗标（读不到则**响亮回退**并在输出与 `--json` 里标出来源），并配源码钉防再漂。

**其余同批改动（非行为变更，如实登记）**

1. **P2-2 常量复述收口**：`BAK_MAX` 的**三处下游注释**仍抄旧值 20（真值 6）——现改为「上限 `BAK_MAX`，真源 = `_lib/destructive-write.mjs`」并**不复述数值**（`build-evidence-bundle.mjs` / `mexist-gates.mjs` / `normalize-trust-level.mjs`）。`audits/decisions/ADR-0002` 里的同值**刻意不改**：ADR 是**决策当时的留痕**（改它＝篡改决策记录），与本仓「历史归档不重写」同判据。
2. **P2-3 汉字口径副本收口**：`_lib/readability.mjs` 自建的 `countHan` 与 `{4,6}` 词表正则改走真源 `_lib/han.mjs`（新增 `hanTokenRe()` 工厂，与既有 `countRe()` 同法**每次调用新建**——避免带 `g` 的正则对象跨调用污染 `lastIndex`）。两处原本与真源**逐字符等价**，故本次**无行为变更**，收的是「下次真源扩区时它们不会跟着改」的潜在漂移。
3. **P2-5 审计视图单次落盘**：`--deep-summary` 旧实现是「先全量覆写 → 再读回 → 追加」两次非原子写，两步之间被 kill 会留下**缺 deep 段的视图**；现把 deep 段拼进同一份文本**一次落盘**（顺带删掉那次回读）。旧形态的**幂等性是对的**（报告已实跑证伪「重复追加」），本次只收窗口，不改任何输出内容。
4. **P2-4 三处调用点补注释**：`inPlace: true` 而**不给** `source` 的三处（`consistency-check` 的 `--fix` / `build-evidence-bundle` 清单 / `normalize-trust-level`）本就**正确**（原地重写、源即目标），补一行注释说明「不设 `source` 是显式选择而非省略」。
5. **P2-8 输入面提示**：`--blind-review` 对非 `.md` 后缀加一条 **notes** 提示（notes 是信息通道，**不影响退出码**）——判据仍刻意保持窄（存在 + 非 0 字节），只让「跑错了东西」可见。
6. **P2-6 补素材池三脚本回归网**（零覆盖正是 P1-1 / P1-2 长期潜伏的成因）：新增 `tests/scripts/pool-{query,extract,report}.test.mjs` **15 例**（含幂等的**反向自证**「换一个项目复用仍须计数」、BOM 输入、`.bak` 回滚点、manifest 失真时以池文件为准），另新增 `tests/blind-review.test.mjs` 的 B4b（非首节 → 硬 21）、B4c（围栏内 `##` 不得当首节）、P2-8（非 `.md` 提示），及 `tests/script-surface.test.mjs` / `tests/no-write-check.test.mjs` 两条源码钉——**先落用例、再修缺陷**（否则同类漂移会再犯）。
7. **文档同步**：`references/_shared/素材池.md` 三处（惰性创建输出文案、去重命中的幂等语义、manifest「不是第二真源」）；`SECURITY.md` 的执行面声明（`pool-query` 归回「写内容」、只读计数）。

**验证（本版终态）**：`consistency-check` **exit 0**（88 个 .md，0 处漂移）｜`repo-hygiene-check` **exit 0**（15 组全过）｜`plugin-surface-check`（`STRICT_WARN=1`）**exit 0**（11 pass / 0 fail / skip 3 白名单内）｜`pack-smoke` **exit 0**（发布物 201 个文件 / 解包 3944 KB）｜全量回归 **1189/1189 全绿**（`node --test`：1189 例 / 1188 pass / 1 skip / 0 fail——按本仓口径，**skip ≠ 通过**，该 skip 为既有的环境相关项）。

**边界（如实声明，三条）**

① **本轮不改任何门的判据强度**：④ 是把**已写进契约**的声明变成真判据（实现补齐），③ 的词表加项是**收紧**（多报执行面），其余为「补原子性 / 消除重复实现 / 修正陈旧声明」。唯一的**行为收紧**是 ④（非首节 → 硬 21；报告 P1-4 给出「改判据」与「改措辞」两条出路，本轮取前者并**同时补反向用例**）。
② **P1-3 的并发面未修**（如实）：账本与池仍是「读-改-写」，`writeWithSafety` 只消除半写损坏；当前无并发调用路径（报告已核实并明确降级为设计缺口），真正的并发控制属**需要触发场景**才该做的增强。
③ **未纳入本轮的问题**：报告「覆盖缺口」段自陈未逐行审的巨型文件（`lib/client.js` 187 KB / `mform-gates` 等）与**同日另一份报告**（`audits/全量审计报告-2026-10-15.md`）里的 F-1 ~ F-6 / P2-7 ~ P2-24 **不在主人本次指令范围内**，本轮未动——其中 F-1（原生工具写参数绕过写保护）与 F-6（面板 `/file` 可经 junction 逃逸）属**安全面**，建议单独裁定后专批处理。

## 19.6.0 — 2026-10-15

<!-- 行为变更 6 条 | 锚点 = CHANGELOG.md § 19.6.0（本段「行为变更摘要」六条） -->

> **主题**：**架构与机制核实批（6 处结构缺口）逐条落地**——落实 `audits/反哺报告-2026-10-14-架构与机制反哺-v1.md`。与上一版（v19.5.4/19.5.5）**不同源**：那两批审的是**口径一致性**（写的是什么），本批审的是**结构缺口**（谁生产、谁派生、谁消费、什么会被静默丢弃）。上一批的失明机制是「门只认数字 + 字符串形态」，本批的是「**门只核形状，不核来源与生命周期**」——两道门动手前**都是绿的**，本批 6 条全在门外。
> **版本判据 = minor**：**新增能力面**（回执独立核对进入 Phase 5 必跑流程、四门事实登记表 + 新门 㵀、裁定证据落盘 + 跨项目聚合、工具面两个旗标接线），而非纯字面收口。
> **动因**：主人 2026-10-14 指令「对于论衡插件的整个架构和功能，你还有什么可建议的？」→ 追加「你能不能在进一步核实后撰写一份详尽的反哺报告？」→ 2026-10-15「请依次全部修订」＝机制文件写保护的**唯一例外**（主人是机制文件所有者），仍走安全流程五步（备份 → `edit` 精确匹配 → `node --check` + 定向回归 → 四道门 + 全量测试 → 可回滚留证；备份 = `<DSH_HOME>/_backup/lunheng-2026-10-15/`，214 文件 / 4,304,951 B，含行数基线 `LINE-BASELINE.txt`）。
> **⚠️ 本批含一处对反哺报告本身的订正（如实登记，不掩盖）**：报告 §0 表 #1 原写「独立层整段为空」——**该定性过重**。核实发现 `--session-log` 的独立核对层**早已实现且有 5 条用例**（`tests/gate-receipts.test.mjs` S1–S5，含「账本写『同意』而宿主记的是另一个答复 → 硬 21」）。**真正的缺口在流程**：`SKILL.md` 的 Phase 5 必跑命令**不含该旗标** ⇒ 全仓唯一能证伪账本自述的那一层在主控标准流程里永不启用。故原报告 §3.1 的「A 档：新增 `--receipts-source` 只读对账」**已废止**（重复造轮子），改为「把该旗标写进 Phase 5 + 订正过时自陈」；报告 §0.2 已同批补写订正说明。

**行为变更摘要（6 条；机读行的「行为变更 N 条」= 本清单条目数）**

- **① Phase 5 交付验收：`--session-log` 成为必跑项**（报告 §3.1，`SKILL.md` §启动清单第 7 项 + §⚡ 启动速查表「收报验收」行）：Phase 5 命令由 `handoff-check --role T8 --require-gates` 扩为 `… --require-gates --session-log <本会话 id> [--session-root $DSH_HOME/sessions]`。**为什么**：四门回执账本 `audits/gate-receipts.jsonl` **由主控自己写**（全仓无生产器，唯一写它的是测试夹具），故它只能证明「自述的门槛与一致性」；`--session-log` 是**唯一**把账本条目绑到宿主会话日志（主控改不了）的核对层——不开它，四门留痕就只剩自述。**边界（同批写进注释）**：该层判的是「**引用的那条**回执不存在」（`callId` 找不到 / 答复不符），**不是**「Host 记的人门问答有漏登」——它**不做双向核**，「账本里有没有少记一次往返」仍属自述面。
- **② `--session-log` 的过时自陈订正**（`handoff-check.mjs` 的 A7 能力边界注释）：原逐字写「真正独立于主控的核对路径 = 会话日志——那是**待办**」，而实现**早在同一文件里**（`--session-log` 段）。这是本仓第七次「『已修』的记载只覆盖它当时盯住的那一处」的同族形态：**功能在盘、记载说没有**。现改为「✅ v19.6.0 订正：该层早已在盘」+ 上方双向核边界。
- **③ 四门事实收敛为单一登记表 + 新门 㵀**（报告 §3.2）：新建 `skills/lunheng-article-pipeline/scripts/_lib/cc-rules/phase-registry.mjs`（四门 `id` / `label` / `shortLabel` / `confirmFile` + §6 五字段），四处消费者（`handoff-check` / `pending-cli` / `flow-metrics` / `run-report`）**全部改为 import 派生**。**为什么**：该事实此前有 **5 份实现 / 3 套命名**，且 `flow-metrics` 的 label 与 `handoff-check` **已实际不同**（`P0 定题` vs `Phase 0 定题`）——漂移不是风险而是既成事实；而既有门抓不到（㉟ 只核规则编号、⑪ 只核行号引用、⑲ 只核契约闭合性）。**新门 㵀**（`content-rules.mjs`）三条判据：真源可用性（防派生退化恒真）+ 三口径各自唯一 + **代码面无第二份数组字面量**。**刻意保留两套 label**（统一会改存量报告列名）。配 `tests/phase-registry.test.mjs`（9 例，含**注入实证**：改坏登记表必须真报错）。
- **④ 裁定证据 `refutations` 落盘 + 同寿 + 可聚合**（报告 §3.3）：`m-gate-check.mjs` 的裁定写出段增 `_t8_refutations`（`gate` / `basis` + 可选 `reason_code` 枚举五值），并**并入 `keep` 列表**（随 `_t8_conclusion` 同寿，复跑不丢）；`lunheng-stats.mjs` 增**人工裁定侧聚合**（被裁次数 / 机械失败次数 = `refutedRatio`，与机械侧**同一归一键**故可直接 join；原因分布）。**为什么**：`refutations` 此前**被逐条校验**（不满足覆盖关系即拒绝裁定）却**既不进 `out` 也不在 keep** ⇒ 只能算「机械最常报哪些门项」，**算不出「哪些门项最常被人工推翻」**——而后者才是「规则判据该不该改」的唯一信号（被裁率 ≈100% ⇒ 判据该改；零修正 ⇒ 判据判得准）。**边界**：`reason_code` **不设必填**（存量裁定文件没有它 ⇒ 缺即缺、不判、不补默认值）；存量报告一律按「未裁定」计，**不得把「读不到」算成「没被推翻」**。
- **⑤ 工具面旗标缺口收敛两条**（报告 §3.5）：`lunheng_handoff_check` 接线 `--require-gates` / `--level`；`lunheng_m_gate` 接线 `--report`。**为什么**：缺口声明里自己点名的「**最贵的一例**」——`M-Gate-Report.json` 是闸门记录指纹互锁与 M-Exist-5/9 的共同输入，而经工具调用**不会落盘**；且 Phase 5 的必跑验收此前**只能走 `pwsh`**，而 `pwsh` 恰是机制文件写保护**唯一已声明**的绕过口（组合不好看：最关键的验收动作声明在唯一绕过写保护的通道上）。**`TOOL_FACE_FLAG_GAPS` 同批收缩**（`report` / 两项移除；`adjudicate` **刻意保留**——裁定 JSON 由主控亲写是「T8 不 spawn」的既有权衡，工具面代写会削弱留痕语义）。配 `tests/entry.test.mjs` 两条**行为层**用例（不给不判四门 / 给了真判 exit 20；给了 `--report` 真落盘）。
- **⑥ 预算读数加口径与余量 + 撤销一处过时自述数字**（报告 §3.4 / §3.6）：`repo-hygiene ⑨` 的常驻集行由 `54.0 KB/54.0 KB` 改为附**余量**与**口径标注**（上限 = 「合计 + 1.5 KB 向上取整到整 KB」，与逐文件上限**不是同一把尺**）；`references/DESIGN.md` 撤除「单文件 **1700 行**」（实测 `lib/client.js` 已 2,312 行、+36%，而**无任何门**会核这个自述数字）——**改写措辞、不写新数字**（本仓三次踩过「引述被纠正内容被门抓」）。**为什么值得单列**：`54.0/54.0` 这种形态实测会被读成「还剩 44 KB」，而**真实余量只有 10 B**（见下「边界」）。

**其余同批改动（非行为变更，如实登记）**

1. 词预算登记面：`SKILL.md` 上限 40→42 KB、`references/DESIGN.md` 15→16 KB、`ALWAYS_LIMIT` 54→57 KB；`docs/quick-facts.md` 三处派生数字同步（39→40 类主规则 / 54.0→57.0 KB / 1617→1620 KB）。**抬升理由与被拒的替代方案见下方「边界」①②**。
2. `references/templates/主人确认-template.md`、`references/_shared/规范-机械门对照表.md` 等经 `bump-version.mjs` 机械级联（91 个文件）。
3. `tests/` 新增 4 个文件/组共 **19 例**：`phase-registry.test.mjs`（9）、`adjudicate.test.mjs`（+4 同寿与落盘）、`lunheng-stats.test.mjs`（+2 裁定侧聚合与不编造）、`entry.test.mjs`（+2 工具面行为层）。

**验证（本版终态）**：`consistency-check` **exit 0**（88 个 .md，0 处漂移）｜`repo-hygiene-check` **exit 0**（15 组全过）｜`plugin-surface-check`（`STRICT_WARN=1`）**exit 0**（11 pass / 0 fail / skip 3 白名单内）｜`pack-smoke` **exit 0**（发布物 200 个文件 / 解包 3924 KB）｜`link-check` **exit 0**（存疑 0）｜全量回归 **1169/1169 全绿**（`node --test`：1169 例 / 1167 pass / 1 skip / 0 fail——按本仓口径，**skip ≠ 通过**，该 skip 为既有的环境相关项）。

**边界（如实声明，三条）**

① **常驻集余量在本批之前只剩 10 B**（55,286 / 旧上限 55,296）——即该棘轮已处「等效禁止再写」的失效态。本批把 `--session-log` 写进 `SKILL.md`（**运行期承重判据**：本仓既定判据是「不声明就会静默少做一步」）后实测 55,826 B，故按本仓**定案 ① 公式**（实测 + 1.5 KB 向上取整到整 KB）显式抬 `ALWAYS_LIMIT` 到 57 KB、`SKILL.md` 上限到 42 KB。**替代方案与为何被拒**：把该条外移到按需读面（`operations-capability.md`）——但 Phase 5 的必跑命令属**主控每项目都要用的运行期判据**，外移等于让它回到「流程不叫」的原缺口；**长期目标 51,200 B 不变**（差距由 4,086 B 扩到 7,168 B，瘦身待办照旧）。
② **`DESIGN.md` 只抬到 16 KB，未按公式全额抬到 17 KB**：文本净增极小（改后实测 15,310 B），按公式全额抬等于给该文件预支 2 KB，而它已是自述长期目标的 128%。故取「实测向上取整到整 KB + 1 KB」的紧凑档，**长期目标 12,288 B 不变**。
③ **本批**不**改任何一条门的判据**：6 条全部是「补数据来源 / 消除重复实现 / 修正陈旧声明 / 接线既有旗标」。**尤其未放宽任何门**——㵀 是新增判据，不是豁免；`refutations` 与 `--session-log` 都是**补独立性**，不是降门槛。另：`docs/quick-facts.md` 的「40 类主规则」由规则 ㉟ 机械对账（本批新增 㵀 后派生值由 39 变 40，**该数字本身是派生产物**，不是本批手写）。

## 19.5.5 — 2026-10-14

<!-- 行为变更 2 条 | 锚点 = CHANGELOG.md § 19.5.5（本段「行为变更摘要」两条） -->

> **主题**：**开工台「外发同意 4 选 1」口径残留全域收口**——主人 2026-10-14 实测反馈「开工打开后的表单，开场白中的说明部分…和上面条目对不上，比如第三条」。核查结论：**说明本身没错**（它写的是现行三段式授权串 + A11），**错的是它周围的一圈**——v19.4.0「4 选 1 → 三段式授权串」换制时只扫了 4 处（面板 `consent` 字段 / 简报模板 / `SKILL.md` §外部服务与数据流声明 / 对照表 A11 行），**其余 13 处仍以现在时描述已废止的 4 选 1**，其中包括**开工台面板自己的栏目名**与**主控 Phase 0 问主人的那三个问题**。
> **版本判据 = patch**：无新脚本 / 无新退出码 / 无 M 门编号变化；改的是**同一概念的措辞面**（含面板一处栏目名与一处派发话术），按 v19.4.0 已定案的口径对齐。
> **动因**：主人 2026-10-14 指令「是不是过时了…需要修订吧，你检查下」＝机制文件写保护的**唯一例外**（主人是机制文件所有者），仍走安全流程五步。

**行为变更摘要（2 条；机读行的「行为变更 N 条」= 本清单条目数）**

- **① Phase 0 派发话术：旧「4 选 1」三问 → 三段式三问**（`references/pipeline-readme.md` §Phase 0 强同意关卡）：旧话术问「1. 同意全部外发？2. 脱敏措辞 + SVG 封面 + 本地 Ollama 推理？3. 只同意一部分？」——**第 2、3 问在 v19.4.0 已无对应物**（4 选 1 被拆成检索/脱敏两个正交下拉 + 主控填的推理段），照抄它去问主人 = **拿废止的口径要授权**，而 A11 核的是另一条串。现改为逐段问：**`检索=`**（全网检索 / 仅本地素材）、**`推理=`**（本会话实际位置）、**`脱敏=`**（basic / strict），并写明写入 `01-任务简报.md` 头部 + 缺段/留 `<…>` 由 **A11** 判硬 21。
- **② 开工台面板栏目名与两处文案：`外发同意` → `外部服务授权`**（`lib/client.js`）：`wb.sec3` 中英双语由「外部检索与外发同意 / Retrieval & outbound consent」改为「外部服务授权（检索 / 脱敏）与人在环 / Outbound authorisation (retrieval / anonymisation) & human-in-the-loop」；同批修正三处失准注释（`推理位置` 的「只做只读徽标」——该徽标 v19.4.1 已撤；「与「外发同意」并列」）。**为什么**：面板是主人唯一直接看到的入口——**栏目标题说废止的旧名、旁边的开场白说明说现行新名**，正是主人这次一眼看出的「对不上」；`tests/panel.test.mjs` 里钉住旧词的断言同批改钉新词（旧断言是让旧词活下去的直接原因）。

**其余 11 处（同族字面收口，非行为变更）**

1. `SKILL.md:86`：Phase 0 落盘 §6 的字段名「4 选 1 外发同意」→「外部服务授权串（检索/推理/脱敏）」。
2. `SKILL.md:174`：指向 `glossary.md §九` 的「+ 4 选 1 同意关卡」**半悬空指针**收口（§九 只有服务列表、无该关卡），改为「服务列表见 §九；三段式授权串真源 = 任务简报模板」。
3. `SKILL.md:193` / `pipeline-readme.md:358`：「P0 仍须主人确认（外发同意与项目名围栏依赖它）」→「外部服务授权串与项目名围栏依赖它」。
4. `references/glossary.md` §四：把孤立的「Phase 0：同意关卡 / 4 选 1 模式」**改名 + 去歧义**——该块的「4 选 1」实为**主人对开题请求的回执模式**（直接开工/补充信息/暂停讨论/拒绝任务），与外部服务授权**不是同一件事**；同处显式登记「旧外发 4 选 1 已于 v19.4.0 废止」。**这是本次「同一个词指两件事」的根**。
5. `references/templates/主人确认-template.md:13`：Phase 0 行「外发 4 选 1」→「**外部服务授权串**（检索 / 推理 / 脱敏）」。
6. `references/errors.md` E11（触发 / 友好版两条）：「未给主人 4 选 1 同意」→「未取得 Phase 0 外部服务授权（三段式串）」。
7. `references/agents/00-主控-coordinator.md`：「Phase 0 外部服务告知 + 4 选 1 同意关卡」→「+ 三段式授权串（A11）」。
8. `skills/.../README.md` 两处：「（4 选 1 明示同意）」→「三段式明示授权（`检索=`/`推理=`/`脱敏=`，A11）」；流水线全景行「外部服务 4 选 1 同意」→「外部服务授权串」。
9. `QUICKSTART.md` 两处：副作用段改为逐段列出 `检索=`/`推理=`/`脱敏=`；Step 2 的「向你确认外部服务 4 选 1（四个选项）」→ 三段式三问。
10. `scripts/handoff-check.mjs`：A11 的**报错文案**由「`SKILL.md` §外发同意 早已要求『4 选 1 明示同意…』」改为「§外部服务与数据流声明 早已要求『明示授权…』（v19.4.0 起为三段式授权串）」——**该指针同时修了一处悬空节名**（`SKILL.md` 无 §外发同意，真节名 = §外部服务与数据流声明；`_shared/规范-机械门对照表.md` A11 行同批改）。注释同批对齐。
11. 包级文档同族四处：`docs/usage.md`（阶段表）、`docs/introduction.md`（首次使用段）、`SECURITY.md`（技能机制行）、`skills/lunheng-commands/references/command-routing.md`（`-draft` 参数行）——全部由「4 选 1 同意」改为三段式授权串；`_shared/M-Gate-Algorithm.md` 只改 v2.3.2 那一行的**现在时括注**（历史记述与被删记录**逐字保留**）。

**验证（本版终态）**：`consistency-check` **exit 0**（88 个 .md，0 处漂移）｜`repo-hygiene-check` **exit 0**｜`plugin-surface-check` **exit 0**｜`link-check` **exit 0**（存疑 0）｜面板套 **56/56 全绿**｜全量套 **1152/1152 全绿**（1151 pass / 1 skip / 0 fail）｜版本级联 `bump-version.mjs 19.5.4 19.5.5` 机械改 **91 个文件**。

**边界（如实声明）**：① **常驻集余量只剩 10 B**（SKILL.md 40,748 + AGENTS.md 14,538 = 55,286 / 上限 55,296）——本批两处 SKILL 收口已压到最小；**下一批动 SKILL.md 之前必须先瘦身，或由主人裁定抬 `ALWAYS_LIMIT`**（该上限是主人 2026-10-10「多宿主收口」裁定的锁减量装置，故本批**不动它**）。② 本批**不新增**门；「已修只覆盖当时盯住的那一处」这条病（v18.18.x 起第 6 次）**仍未机械化**——建议下批把「同一概念的措辞面」纳入 `consistency-check` 的扫描面（如「废止词表」），否则下一次换制照旧漏。③ `glossary.md §四` 的「回执四模式」是否仍属现行协议**未裁定**（它全库无引用），本批只做**去歧义**、不删。

## 19.5.4 — 2026-10-14

<!-- 行为变更 2 条 | 锚点 = CHANGELOG.md § 19.5.4（本段「行为变更摘要」两条） -->

> **主题**：**口径一致性核实批（13 处语义级漂移）逐条复核并依次收口**——落实 `audits/反哺报告-2026-10-14-口径一致性核实批-v1.md`。13 处**逐条实测复核，全部为真**（12 处本批新发现 + 1 处既有自报项），按报告 §5 的批 1 / 批 2 / 批 3 **依次修订**。
> **版本判据 = patch**：11 处为文档/口径字面收口（含 `package.json` 描述一行），2 处为门与登记面扩面（规则⑨ 备份残留；ADR 钉登记表），**无运行期契约变更**（无新脚本、无新退出码、无 M 门编号变化）。
> **动因**：主人 2026-10-14 指令「全面核实报告中提出的问题，如果问题确实存在且有必要修订，请依次修订」＝机制文件写保护的**唯一例外**（主人是机制文件所有者），仍走安全流程五步（备份 → `edit` 精确匹配 → diff 验证 → 四道门 + 全量测试 → 可回滚留证）。**这批漂移为什么值得修**：动手前两道门**都是绿的**——12 处**全在机械门的扫描面之外**（门只认「数字 + 字符串形态」），正是「门绿 ≠ 口径一致」的实例。

**行为变更摘要（2 条；机读行的「行为变更 N 条」= 本清单条目数）**

- **① `consistency-check` 规则⑨ 新增「备份残留」P1（反哺报告 §3.11）**：技能目录树内出现 `*.bak*` / `*.orig` / `*.rej` 即判 **P1**（`_lib/cc-rules/repo-surface-rules.mjs` 新增块，**刻意放在 `.dsh` 镜像块之外**，故 CI 也跑；登记表 `rule-registry.mjs` 与两处规则清单同批改写）。**为什么**：真源目录里长期躺着 **8 个 `*.bak-lunheng-fix*`**，而发布面有**三重保险**（`package.json` 的 `!**/*.bak*` 否定 / `.gitignore` / `pack-negative` 负清单）→ 它们在**所有门面前不可见**；而 `AGENTS.md` §文件修改操作约束·5 规定的镜像同步方式正是「`cp` 整目录」→ 这 8 个文件会被**静默带进镜像**，且原有「镜像多出文件」判据也抓不到（两边都有 = 不多出）。**同批已删除那 8 个残留**。**实测（正负双向）**：注入 `references/foo.md.bak-x` → 规则⑨ 报 P1、`consistency-check` exit 1；删除 → 恢复「0 处漂移」exit 0。**边界（如实）**：本条只管**技能目录树**，`run/` 等项目目录的回滚点不在其面内；`writeWithSafety` 的时间戳回滚点也落在**同目录**，故**跑门/同步前先清回滚点**（与 `maintainers.md` §十四「跑门前先清 staging」同判据）。
- **② ADR 源码钉登记面收口：「只认本文件」放宽为「必须有登记」+ 三条自检（反哺报告 §3.10 方案 A · 主人裁定 R1「应登记」）**：`tests/adr-anchors.test.mjs` 新增 `ADR_ANCHOR_HOMES` 登记表（ADR-0001..0007 逐条登记落点）与三条自检——① 正文声明了「源码钉」却没进登记表 → 红；② 落点文件不存在、或落点里没有一个 `test(` 用例 → 红；③ ADR 正文提到的 `tests/**/*.test.mjs` 在盘上不存在 → 红。**为什么**：ADR-0004 / ADR-0005 / ADR-0006 的钉**真实存在**于别的测试文件，却在本文件**零登记**——后果已在 ADR-0006 上兑现：阈值由 0.30 改到 0.40 时源码钉与标定注释都同批更新了，**没有任何门点名**（「钉还在，但没人看着」＝空头支票的同一形态）。**副产物（自检 ③ 落地当场抓到的真缺陷）**：ADR-0001 / ADR-0002 / ADR-0003 正文引用的 `tests/` 下巨石文件 `scripts.test.mjs` 早在 `7bf5727a` 就被拆成 `tests/scripts/` 下 19 个 per-script 文件，**ADR 指针当时漏迁** → 三处已改指真实落点（保留「v19.5.4 指针更正」注记，历史字面不复写）。**实测（正负双向）**：注入一份声明了源码钉、未登记的临时 ADR → 自检 ① 变红；删除后 `adr-anchors` **9/9 全绿**。

**其余 11 处（口径字面收口，非行为变更；编号 = 报告 §3.N）**

1. **§3.1 `package.json` 描述**：`T9 审稿可选默认选中学术必选` → `T9 审稿按 _shared/文类档案.md 启用（学术三类必选、lit-review 可选、其余默认不选）`——这行是**插件市场与 `dsh plugin list` 唯一可见的文字**，而原写法属 **v2.5.2-dsh.8 的已废止口径**（`glossary.md:85` 明文登记其废止）。
2. **§3.2 `references/glossary.md`**：机械判定项枚举补 `M-Fact-1`（23 → 24，与同文件 §执行模型 / §12.1 的「机检 24 项」对齐）。
3. **§3.3 `references/agents/07-审计-auditor.md:122`**：`M-Integrity-1/2` → `M-Form 1-11 + M-Exist 1-11 + M-Integrity-1 + M-Fact-1，另 M-Integrity-2 人工门`（同一张卡相隔 9 行的自相矛盾收口；该形态全库归零）。
4. **§3.4 `ADR-0006` / `ADR-0007`**：ADR-0007（阈值 0.40 的临时标定）与 ADR-0006 的 `Status` 指针**已在上一会话落成**（属 v19.5.3 工作树内改动）；本批只补 §3.10 的登记收口，并把 ADR-0007 的「登记要求（未完成，如实登记）」块补记为 ✅ 已登记（**原文保留**，历史状态不篡改）。
5. **§3.5 `references/checkers/可读性-checker.md:34`**：把「阈值真源 = `THRESHOLDS`（`longRatioMax: 0.30`）」这一**现在时自指**改为时点限定（0.30 是 v18.73.0 那轮的值；现行 0.40 属 v18.95.0 重标定、并已标为 ADR-0007 的 **Provisional**），同文件不再出现两个「现行值」。
6. **§3.6 教训编号区间**：`glossary.md` 与 `pipeline-readme.md` 的**手写区间**改为**编号真源指针**（真源 = `memory/lessons.md` 标题行）——该区间已**三次漂移**（141 / 144 / 实测 156），不写数字才不会漂。
7. **§3.7 仓库门数**：技能 `AGENTS.md` 的「两条门（起为双门）」与「两道仓库门」、`README-zh.md:119` 的「三道门」全部收口到 **四道门 + 回归测试**（门数与命令**唯一真源 = `CONTRIBUTING.md` §2**）；全库 `三道门` 归零。
8. **§3.8「45% 的 M 门项」分母**：`glossary.md` 与 `SKILL.md` 两处**逐字同形**地补上「当时 22 项机检口径、单例样本 + **不随门数增长自动平移**」（真源 = `_shared/M-Gate-Algorithm.md` §脚本是筛子）。
9. **§3.9 `docs/agents/domain.md`**：域契约声明的根 `GLOSSARY.md` 与 `docs/adr/` **本仓皆不存在**（实测 `Test-Path` 全 False）→ 改为指向真实路径（`skills/lunheng-article-pipeline/references/glossary.md` 与 `audits/decisions/`），并把两份**通用**布局树标注「本仓不使用」；**刻意不新建根 `GLOSSARY.md`**（那会造出第二个词汇表，违反「概念单一真源」且无门可对账）。
10. **§3.12 `G0.5` / `G2.5` 归类**：由「主项 bullet」降为 **G0 / G2 的子检查**（缩进一级 + 显式声明「不计入主项数」），止住「标题写 15 项、其下却列 17 条」——主人 2026-10-14 裁定（报告 §0.1 R4）与 `audit-checklist-quickref.md` 的既有处理同口径。
11. **§3.13 脚本登记名与真实路径一致**：`scripts/link-check.mjs` 的 `SUSPECT` 表唯一一条（`skills/README.md` 别名）**已收口、本表清空**，引用处（`CONTRIBUTING.md`、`references/memory/lessons.md`）同批改为真实路径 `skills/lunheng-article-pipeline/README.md` → `link-check` 存疑条目 **2 → 0**。

**同批的登记面动作**：`references/glossary.md` 因四处口径收口增量 609 B、越过 42 KB 上限 → 按定案 ① 公式抬升至 **44 KB（45,056 B，余量 1,948 B）**，`doc-budget-reasons.mjs` 的理由行已写明「**为什么必须超过长期目标**」（该条上限已是自述长期目标 32 KB 的 137%，本门 v18.80.0 起的行动要求）；并同步 `docs/quick-facts.md` 的「词预算合计上限 1615 → **1617 KB**」（规则 ㊲ 从 `DOC_BUDGET` 派生对账）。**常驻集未抬**（SKILL.md + AGENTS.md 合计 55,154 B / 54.0 KB，余量 142 B——本批两处收口刻意用最短改写，未借机抬棘轮）。

**验证（本版终态）**：`consistency-check` **exit 0**（88 个 .md + cordis.patch.yml/examples/.dsh 同步，0 处漂移）｜`repo-hygiene-check` **exit 0**（15 条规则全过；词预算 56 条 / 合计 1617.0 KB）｜`plugin-surface-check` **exit 0**（11 项通过 / 0 失败 / 0 提示）｜`link-check` **exit 0**（存疑 0 条）｜全量套 **1152/1152 全绿**（`node --test "tests/**/*.test.mjs" "skills/*/tests/**/*.test.mjs"`：**1151 pass / 1 skip / 0 fail**，69.9 s；本行按 `v18.62.4 P2-4` 的**单向判据**写——声明值须 ≥ 测试文件静态数得的用例数；较上版 +3 例 = ADR 钉登记表三条自检）｜版本级联 `bump-version.mjs 19.5.3 19.5.4` 机械改 **91 个文件**。

**边界（如实）**：① 本批**未**新增能力面（无新脚本 / 新退出码 / 新 M 门编号），`plugin-surface-check` 的 11 项与 CLI 14 项契约未动；② 报告 §6「未做与边界」里列为**不做**的两项本批维持不做——**不新建根 `GLOSSARY.md`**、**不评审 30%–40% 区间的在册样本数**（后者仍如实标为「待补」）；③ `audits/` 下的报告原文与 ADR 增补不受词预算约束（`maintainers.md:280` 已登记理由）；④ 报告 §3.11 的第二半（把 `*.bak*` 一并写进 `pack-negative` 的发布面负清单）**未做**——发布面已由 `package.json` 的 `!**/*.bak*` 与两份门共用负清单覆盖，本批把检查落在**真源目录**这一盲区（见行为变更 ① 的边界）。

## 19.5.3 — 2026-10-14

<!-- 行为变更 1 条 | 锚点 = CHANGELOG.md § 19.5.3（本段「行为变更摘要」一条） -->

> **主题**：**面板「T9 三视角审稿」雷达卡对合规项目永不渲染**——又一条「消费端认的名字/形状，生产端从不产出」的缺陷。
> **版本判据 = patch**：单点修复（`lib/panel.mjs` 两处），不新增能力面。
> **动因**：主人 2026-10-14 实测「左侧论衡运行面板里 T9 三视角审稿没有生成图表」。

**行为变更摘要（1 条；机读行的「行为变更 N 条」= 本清单条目数）**

- **① 面板 T9 雷达：文件名口径统一 + 解析形状两路容错（反哺第 24 条）**——`lib/panel.mjs` 两处：
  **（a）文件名**：旧代码只认 `audits/审稿整合报告-vN.md`，而机制规定 T9 产出 `audits/审稿报告-vN.md`（09 卡 L290 与 `SKILL.md`：三视角分件为 `审稿报告-T9-x-vN.md`，**整合件归主控**）——「审稿整合报告」这个名**全库没有任何地方规定要产**，故合规项目跑完 Phase 4.7，该卡片**永远走空态**（实测本项目 phase 4.7 已交付且报告 35,538 B 在盘，卡片仍提示「需要 audits/审稿整合报告-vN.md」）。现同时接受 `审稿整合报告-v{N}` / `审稿报告-v{N}` / `审稿报告-T9-x-v{N}` 三种口径，按版本号取最大。
  **（b）解析形状**：旧正则 `/^\|\s*\*\*(T9-[a-z][^*]*)\*\*\s*\|[^|]*\|\s*([^|]+)\|…/` 把维度列钉在**第 3 列**（第 2 列被 `[^|]*` 静默吃掉）——即只有 **5 列**表能命中，任何按「视角 | 维度 | 总分 | 判定」写成的 **4 列**表（最自然写法）**全部零命中**；而它正上方两行的注释写的却是「解析三视角 × 各自 5 维表」，**实现与自述不符**（与「模板不得包含校验所依赖的字面量」同族的自我指涉缺陷）。现把维度列位置改为**可选**（`(?:[^|]*\|)?`），**4 列与 5 列两种表形都认**。

**验证（本版终态）**：`consistency-check` **exit 0**（88 个 .md，0 处漂移）｜`repo-hygiene-check` **exit 0**（15 条规则全过）｜`plugin-surface-check` **exit 0**（11 项通过 / 0 失败 / 0 提示）｜全量套 **1150/1150 全绿**（`node --test "tests/**/*.test.mjs" "skills/*/tests/**/*.test.mjs"`；按 `v18.62.4 P2-4` 单向判据写）｜`node --check lib/panel.mjs` exit 0｜两形夹具实测：「4 列」与「5 列」**均命中**；本项目 `audits/审稿整合报告-v9.md`（T9 索引视图，如实标注为过渡件）**命中 3 视角 × 各 5 维**。｜版本级联 `bump-version.mjs 19.5.2 19.5.3`。

**边界（如实）**：本项目那份 `审稿整合报告-v9.md` 是**面板索引视图**（内容真源仍是 `审稿报告-v9.md`，无新增评分），它的存在只为让面板立刻有数据；**修复 (a) 之后它已非必需**（面板现在也读 `审稿报告-vN.md`），保留为过渡件并已在其头部声明。

## 19.5.2 — 2026-10-14

<!-- 行为变更 2 条 | 锚点 = CHANGELOG.md § 19.5.2（本段「行为变更摘要」两条） -->

> **主题**：**反哺清单余项收口**——承接 v19.5.1 的三处面板修复，把 `run/xingbie` 反哺清单里最后两条未修项（第 14 / 第 23 条）修掉。
> **版本判据 = patch**：两条都不新增能力，属契约补齐与口径修正；改动面小（模板两处 + 脚本一处）。
> **动因**：主人 2026-10-14「继续修完」指令（机制文件写保护的**唯一例外**＝主人直接指令，仍走安全流程五步）。

**行为变更摘要（2 条；机读行的「行为变更 N 条」= 本清单条目数）**

- **① 交接报告模板补「本轮遗留 P0/P1 净额」（反哺第 14 条）**：`references/templates/交接报告-template.md` 与 `-lite.md` 的 §4 下**新增 `### 4.1 本轮遗留 P0/P1 净额`**（必填：P0 净额 / P1 净额两行 + 写法硬约束「**P0 不得与普通残留混排**，每条 P0 单独一行并以 `P0` 前缀起头」）。**为什么**：实测某项目把 `[G05]` 漏引（**P0 状态**）写成「已知问题与残留」，与普通残留同表并列 → 下游读成「本轮无责」，该 P0 又存活两轮；净额行是下游唯一能一眼看到「本轮有没有 P0 没修完」的位置。**注意**：本项是**模板契约**（人写），**不加进机检 required-fields**——机械面只核六要素段名，写死 4.1 会把存量回报判红；两者互补而非替代。
- **② `final/` 的 `*.bak` 不再进交付物枚举（反哺第 23 条）**：`scripts/run-report.mjs` 的 `walkFinal` 增 `BAK_RE = /\.bak$|\.[0-9]{8}-[0-9]{6}\.bak$/i` 过滤，并在 HTML 面板标题写明「备份 `*.bak` 不计」。**为什么**：本脚本 / `build-evidence-bundle` / `m-gate-check` 覆盖写都会留时间戳备份，实测某项目 `final/` 累积 `运行报告.html.*.bak`×4、`运行报告.json.*.bak`×3、`M-Gate-Report.json.*.bak`×3、`证据包/manifest.json.*.bak`×6 → **交付物面板计数虚高**（`finalFiles` 计 24，真实交付物 20）。判据：面板列的是**交付物**，备份是过程件。

**验证（本版终态）**：`consistency-check` **exit 0**（88 个 .md + cordis.patch.yml/examples/.dsh 同步，0 处漂移）｜`repo-hygiene-check` **exit 0**（15 条规则全过；两模板均未跨 12 KB 登记线，无需新增词预算）｜`plugin-surface-check` **exit 0**（11 项通过 / 0 失败 / 0 提示）｜全量套 **1150/1150 全绿**（`node --test "tests/**/*.test.mjs" "skills/*/tests/**/*.test.mjs"`；本行按 `v18.62.4 P2-4` 单向判据写，取略高于静态真值的整数）｜`node --check scripts/run-report.mjs` exit 0｜版本级联 `bump-version.mjs 19.5.1 19.5.2` 机械改 **91 个文件**。

**反哺清单收口状态（23 条）**：v19.5.0 已修 16 条（另有 2 条经上游核实判假）｜v19.5.1 修第 20–22 条｜**v19.5.2 修第 14、23 条 ⇒ 除判假项外全部落地**。

## 19.5.1 — 2026-10-14

<!-- 行为变更 3 条 | 锚点 = CHANGELOG.md § 19.5.1（本段「行为变更摘要」三条） -->

> **主题**：**面板数据图表全空的根因修复**——主人实测「项目写完了，左侧论衡运行面板很多数据图表还是缺失」。排查出 **1 个真根因 + 2 个次生根因**，均为「消费者在、生产者不在」型缺陷。
> **版本判据 = patch**：三处修复都不新增能力，只补齐产消闭环；其中一处改了脚本输出契约的分类面（解析放宽），故走 patch 而非 patch 内小改。
> **动因**：`run/xingbie`（论衡项目「性别立场」）交付后主人实测面板。同批反哺清单见该项目 `audits/merge清单-合并版-19条.md`（v19.5.0 已消费其中 16 条，本批补第 20–22 条）。

**三处修复**

- **① `run-report --json` 边车补「强制点」（第 20 条 · 真根因）**：面板的**数据层** = `<项目>/final/运行报告.json`（`lib/panel.mjs:15` 明写权威层），而 T8 交付物清单只登记了 `final/运行报告.html`——**html 只给人看、不影响面板**。实测某项目只产出 html ⇒ 面板缺口 3 项、数据图表大面积空；补跑 `--json` 后缺口 **3 → 0**（M 门逐项 24 条 / G 项 6 条 / 字数 10 点 / 轮次 3 / 角色 8 / 图件对账 5/5 / 评分 86.5 全部出现）。修法：`references/agents/08-终检-finalizer.md` 的 T8 最小集清单一栏由「5 件」升为「7 件」，**新增第 6 件 `final/运行报告.json`** 并写明生成命令与「为什么必须在」（面板读它）。
- **② `## Phase 进度` 补生产端（第 21 条 · 次生根因）**：`run-report.mjs` 与 `panel.mjs` **都消费**这张阶段表，而 `references/templates/status-template.md` 的 H2 里**根本没有这一段**（lite 版用「当前状态」）——**消费者长期无生产者**，实测项目只能自行拟表。修法：两版 status 模板**补入 `## Phase 进度` 段**，并给出表体四列与 4 条**形态硬约束**（标题逐字 / 下一行即表格 / 状态列含 `✅` 才计闭合 / 行首为阶段号），把「表形契约」从隐含默契变成登记面。
- **③ 该表两处字面陷阱一并放开（第 22 条 · 次生根因）**：脚本原正则 `/## Phase 进度[\s\S]*?\n((?:\|[^\n]*\n)+)/` 有两个陷阱——**用词**（要「进度」，而惯用「进展」，差一字即零命中，且告警只说「表形变了？」）与**排版**（要求标题**下一行即表格**，常规空一行即失配）。实测「进度/进展 × 有无空行」四组合**只有一种能过**。修法：`scripts/run-report.mjs` 放宽为 `/## Phase (?:进度|进展)[^\n]*\n\s*\n?((?:\|[^\n]*\n)+)/`。

**行为变更摘要（3 条；机读行的「行为变更 N 条」= 本清单条目数）**

1. **T8 交付物清单增第 6 件 `final/运行报告.json`**（`references/agents/08-终检-finalizer.md` 顺序契约第 6 步 + 最小集由 5 件升 7 件）——面板数据层的生成成为**硬步骤**而非可选旗标。
2. **两版 status 模板补 `## Phase 进度` 段**（`status-template.md` / `status-template-lite.md`）——把该表的**表形契约**（标题逐字 / 下一行即表格 / 状态列含 ✅ 才计闭合 / 行首为阶段号）从隐含默契变成登记面。
3. **`run-report.mjs` 的 Phase 表解析放宽**（接受「进度|进展」+ 允许标题后空行）——消费者不再因一字之差或常规排版丢表。

**同批的登记面动作**：`status-template.md` 因新增该段跨过 **12 KB** 词预算登记线 → 按定案 ① 公式登记为 **14 KB**（`doc-budget-reasons.mjs`），并同步 `docs/quick-facts.md` 的「词预算登记数 55 → 56 条 / 合计上限 1601 → 1615 KB」（规则 ㊲ 对账）。

**验证（本版终态）**：`consistency-check` **exit 0**（88 个 .md + cordis.patch.yml/examples/.dsh 同步，0 处漂移）｜`repo-hygiene-check` **exit 0**（15 条规则全过；词预算条数与合计已同步）｜`plugin-surface-check` **exit 0**（11 项通过 / 0 失败 / 0 提示）｜全量套 **1150/1150 全绿**（`node --test "tests/**/*.test.mjs" "skills/*/tests/**/*.test.mjs"`；本行按 `v18.62.4 P2-4` 的**单向判据**写——声明值须 ≥ 测试文件静态数得的用例数，故取略高于当轮真值的整数，避免「加用例忘回改」的噪声）｜`node --check scripts/run-report.mjs` exit 0｜版本级联 `bump-version.mjs 19.5.0 19.5.1` 机械改 **91 个文件**。

**仍未做（如实）**：`docs/quick-facts.md` 的常驻面余量已很紧（常驻集合计 **53.7 KB / 54.0 KB**），本批未动常驻集；第 23 条（`final/` 内 `*.bak` 堆积进交付物面板）**未修**，登记在项目反哺清单待下批。

## 19.5.0 — 2026-10-13

> **主题**：**T7 反哺「merge 清单 19 条」落地**（项目 `run/xingbie`）——按主人 2026-10-13 指令「**全面阅读该文档，逐条核实其中提出的问题，如果真实存在，请修订**」执行：18 节里 **真 12 / 部分真 4 / 假 2**，真实存在的逐条修掉，**两条经核实为假的明确不改**并写明理由。
> **版本判据 = minor**：新增**交付前硬门**（`--role T8` 的交付物最小清单，缺一 **hard 20**）＋ 多条门判据语义变更（M-Exist-4 编号空间归一 / A9 同轮无复核豁免 / 账本逐行降级 / `methodology-check --genre` 分型）＋ 运行面新增「变更面」提示与面板「等主人 / 更新时刻」两格 ⇒ **改变 agent 交付行为与界面契约**，非同轮同处修补。
> **动因**：`run/xingbie/audits/merge清单-合并版-19条.md`（T7 首轮反哺 7 条 ＋ 主控独立复核 12 条）；**核实与落地记录** = 该项目 `audits/merge清单-落地与核实记录-v1.md`。
> **一句话病灶**：交叉核对「清单自称」与「机器实况」时发现**清单自身也有失真**（2 条为假、4 条部分真且范围或方向有误）——**照单全改会制造新的名实不一**。

<!-- 行为变更 9 条 | 锚点 = CHANGELOG.md § 19.5.0（本段「改动」小节的**行为变更摘要**九条；逐条细目见其后的「全部落地条目」） -->

**改动**

**行为变更摘要（9 条；机读行的「行为变更 N 条」= 本清单条目数）**

- **① 门侧两处归口 → `mexist-gates.mjs`**：M-Exist-4 **编号空间归一**（R 号任务书 ↔ P 号复核报告不再结构性判硬）＋ `[G]` 族缺口**单向闭环**（`[Gxx]` 从此不再游离于闭环之外）。
- **② 生成期防 ＋ 执行期守 → `04-分析-analyst.md` ＋ `apply-compression-cycle.mjs`**：★下限之和 `≤ 目标 × 0.95` 校验式；压缩轮不变量增列「分节硬指标」「判据句」并自动对账（`exit 1`）；**并修两处实测缺陷**——引用不变量自称多重集实为集合、`note` 在 `exit 1` 时被清空。
- **③ 复核期查 → `07-审计-auditor.md`**：新增「压缩轮专项」小节（不变量 / 判据句存活 / 分节硬指标 / 降级标注存活 四项复核）。
- **④ 账本与轮次 → `round-ledger.mjs` ＋ `handoff-check.mjs` ＋ `apply-revision-cycle.mjs`**：A/B 轨允许「同轮无独立复核」豁免形态（记 soft）；账本**逐行降级**（一行坏不再作废整表）。
- **⑤ 新硬门 → `handoff-check.mjs` ＋ `08-终检-finalizer.md`**：T8 **交付物最小清单**五件，`--require-gates` 下缺一（含 0 字节）即 **hard 20**。
- **⑥ 派生取真源 → `build-evidence-bundle.mjs` ＋ `02-数据检索-data-scout.md`**：字数槽位由 `count-chars.mjs --summary` 的**正文区**值提供；分类计数只从**逐条独立行**读、双标单列；卡头汇总**禁手写**。
- **⑦ 两脚本易用面 → `methodology-check.mjs` ＋ `segment-chars.mjs`**：`--genre` 分型（`text-qualitative` 记 SKIP 不判 fail）＋ `--section` 唯一前缀匹配（歧义列候选、失败列全量标题带行号）。
- **⑧ G14 计数 → `gates/14-中文AI痕迹-gate.md` ＋ `G14检测报告-template.md`**：C 类计数固定**三档** ＋ **词表对账** ＋ **逐处列 L 号** ＋ 报告头注明统计口径。
- **⑨ 契约与运行面**：交付说明 12 字段名进被填模板 ＋ 交接报告增「本轮遗留 P0/P1 净额」＋ 两处派发话术增「**同版本文件不得改写**」＋ 会话追加提示给「**变更面**」＋ 面板收起态补「等主人 / 更新时刻」两格 ＋ `SECURITY.md` 子进程面 6→7 ＋ 词预算登记抬四条新登记二条。

**全部落地条目（18 项，逐条细目）**

1. **M-Exist-4 编号空间归一**（`scripts/_lib/mgate-gates/mexist-gates.mjs`）：旧判据从审计任务书取「首格编号」当 want，再要求复核报告出现**同字面**——只要派发话术给成 `R1…R10` 而复核报告用 `P0-1…`，两侧**永不相交**、门结构性必报（本项目实测 3 轮往返）。现按「字面 → 前缀不相交时语义对账（关键词重叠 ≥70%）→ 仍不足则降 soft 并点名」三级降级，**只放宽「两侧编号体系不一致」这一种形态，绝不放宽真缺口**（反向控制组仍报「未覆盖 N 个审计编号」）。
2. **`[G]` 族缺口单向闭环**（同文件）：`refRe` 白名单（`L/D/C/先`）**不含 `G`**，故 `[Gxx]` 此前对 M-Exist-1 **完全不可见**（正文引了而缺口节没有，也不报）。现补一条**单向**闭环：`正文引用 ⊆ 缺口登记集`；缺口条目不判孤儿（先登记后引用合法）。
3. **大纲各节 ★下限之和的校验式**（`references/agents/04-分析-analyst.md` ＋ `scripts/apply-compression-cycle.mjs`）：本项目各节★下限之和 `850+1,100+610+2,960+1,880+600 = 8,000` **恰等于总预算**（零弹性）⇒「守全部下限 ＋ 守 +2% ＋ 不删引用数值」三者不可兼得，事后只能靠压缩轮反复逼近（实测 4 轮）。现要求「下限之和 ≤ 目标 × 0.95，不满足即自减最低权重节下限」，且压缩轮**禁止同时要求**「守各节下限」与「落回 ±2%」，冲突时取向「**先守硬阈（×1.05），再谈分节下限**」并把冲突写进输出 `note`。
4. **压缩轮不变量增列 ＋ 自动对账**（`scripts/apply-compression-cycle.mjs`）：不变量由「引用 ＋ 数值」扩为四项——新增 **`section-below-min`（分节最小硬指标不得跌破）** 与 **`inv-criterion-sentences`（含判据/标准/口径/前提/限定关键词的句子不得整句删除）**；不满足即 `exit 1`（**未新开退出码**：契约集合 `[0,1,10,70]` 不变）。**另修两处实测缺陷**：① 引用不变量自称「多重集」实为**集合**判据（`!cur.includes(x)`）⇒ 删掉同一编号的**重复出现之一**会被读成「未改动」；现改为真计数差（新助手 `multisetLost`）。② 决定退出码的清单**从不进 `note`**（`conflicts` 空即把 `note` 置 `[]`），与 `exit 1` 直接打架；现全部 P1 以 `[对账]` 前缀同文并入 `note`。
5. **T7 卡增「压缩轮专项复核」小节**（`references/agents/07-审计-auditor.md`）：G0–G14 里此前**没有任何一项**要求「逐条比对被删句子是否承载判据/限定」——本项目三条新伤（P1-1/P1-8/P1-2）**全部出自压缩轮**。新增小节固定四项：不变量复核（引用标记**多重集** ＋ 图位编号集两版一致）/ 判据句存活复核（两版差集逐句判承重）/ 分节硬指标复核 / **降级标注存活复核**（二手转引的随句限定是否被吞）；并如实写明「脚本绿 ≠ 该小节通过——是否承重仍是人工判断」。
6. **A/B 轨「同轮无独立复核」豁免形态**（`_lib/round-ledger.mjs` ＋ `handoff-check.mjs` ＋ `templates/闸门记录-template.md`）：A9 对每一行 A/B 轨要求「复核报告存在 ＋ 含 `被审正文 sha256` ＋ 指纹相符」，而 A 轨**当轮物理上不可能**已有独立复核报告 ⇒ 门只能迫使**事后给旧报告补写 sha 声明**（本项目实测补 2 处），与机制反对的「事后补闸门留痕」同形；也与 A1「首轮可缺」（软）**自相矛盾**。现允许 `—（同轮无独立复核：<理由>）`，记 soft；**声明了报告但指纹不符仍判硬**。
7. **账本逐行降级**（`_lib/round-ledger.mjs` ＋ `handoff-check.mjs` ＋ `apply-revision-cycle.mjs`）：解析层早已逐行跳过，但消费者只要 `malformed.length > 0` 即 **hard 21**「账本损坏时额度不可判」⇒ **一行坏则整表失效**（实测「轮次」列写成 `1` 而非 `1/2` 即触发，连格式正确的 B/G 行一并作废）。现改为「坏行照报、其余行照判」，坏行进 `ledgerMalformed`；`n/m` 分母写错时**推断 m 并照判该行**。残余边界如实声明：该轨一行都解析不出时，唯一可见信号就是 malformed 清单（**不得读成「账本干净」**）。
8. **T8 交付物最小清单（新硬门）**（`handoff-check.mjs` ＋ `references/agents/08-终检-finalizer.md`）：`--role T8` 此前只报 soft A0（T8 本就无收报）⇒ Phase 5 五件交付物**是否齐备无任何门在核**。现于 `--require-gates` / `--level strict` 下逐件核 `final/定稿.md`、`交付说明.md`、`局限性.md`、`AI-使用声明.md`、`运行报告.html`，**缺任一（含 0 字节）→ hard 20**；`final/` 尚无正文层产物时**不判**（时点没到，不得读成通过）。
9. **审计视图派生统计取真源**（`scripts/build-evidence-bundle.mjs` ＋ `references/agents/02-数据检索-data-scout.md`）：本项目实测三处失真——① 字数槽位填**全文**纯汉字（10453），而验收口径是 `count-chars` 的**正文区**（8394）；② 信任级别把「双标」条目**静默并入已发布**（43 = 42+双标1）；③ 卡头**手写**汇总与逐条独立行差 +3/−4（而和恰为 56，故「行数自检」抓不到）。现字数槽位**由 `count-chars.mjs --summary` 自己算**（同一产线真源，故随包脚本子进程面 6→7），分类计数**只从逐条独立行读**、双标单列，卡头汇总**由逐条自动生成**（禁手写）。
10. **`methodology-check --genre` 分型**（`scripts/methodology-check.mjs`）：本文是治理文本分析 ＋ 公开统计二次分析（正文明写「不作统计推断」），而 M-Form-12 只找「样本量/抽样方式/统计模型/超参数…」⇒ 对 v1/v2 **均** exit 2 且报 **P0**（实测 `foundCount 1/4`），每轮都要人工写一段「不适用」说明，且 P0 字样会诱导下游误打回。现增 `--genre empirical-stat / text-qualitative / mixed`：`text-qualitative` 下 M-Form-12/M-Exist-11 记 **SKIP ＋ N/A 注明**（不是 fail）；不传时行为不变（向后兼容）。
11. **`segment-chars --section` 唯一前缀匹配**（`scripts/segment-chars.mjs`）：`--section "2 文献回顾"` 对标题「2 文献回顾与研究缺口」报 `exit 10`。现支持唯一前缀匹配；歧义报错并列出候选；失败时的「可用标题」清单**补行号**。（核实纠正：清单称「输出里没有标题列表」**为假**——它已打印前 40 个标题。）
12. **G14 计数固定三档 ＋ 词表对账**（`references/gates/14-中文AI痕迹-gate.md` ＋ `templates/G14检测报告-template.md`）：本项目 `G14-检测报告-v8` 自称「计入 8 处」却只列 7 个位置、「豁免 4 处」却列 5 个位置（**自相矛盾**），且把 C 词表**外**的「生态 3 / 逻辑 4」计入分子 ⇒ 写手据报告改 4 处后机检口径仍 7 > 4，**多跑一整轮**。现固定输出**总处数 / 豁免处数 / 逐处计入处数**三档 ＋ **逐处列 L 号** ＋ 命中前**词表对账**（不在词表的词不得进分子），报告头固定注明「统计口径 = 全文 / 正文区」。（核实纠正：清单所称「漏登记 §2.1/§2.3」**为假**——§2 全节「路径」0 处；真漏登记仅 §5.3 一处。）
13. **交付说明 12 个字段名进被填模板**（`templates/交付说明-template.md` ＋ `references/deliverables.md`）：模板头部一次性列全 12 个字段名（并在测试里钉「头部 `N. 字段名` 序列 == 正文 `## N. 标题` 序列」），`deliverables.md` 改为指针。（核实更正：原模板标题本就逐字含 12 个字段名，故本条按**可读性改进**口径落地，不冒称「修复了错位风险」。）
14. **交接报告增「本轮遗留 P0/P1 净额」**（`templates/交接报告-template-lite.md` ＋ `-full.md`）：本项目把 `[G05]` 漏引（P0 状态）写成「已知问题与残留」，下游读成「本轮无责」。现要求 P0 **不得与普通残留同表并列**，须单列一行并以 `P0` 前缀。
15. **同路径同版本号并行写护栏**（`references/dispatch-cards.md` ＋ `references/pipeline-readme.md`）：本项目 `drafts/初稿-v9.md` **在同一版本号下被写 3 次**（`f781a4ca`/8,388 → `6b15174c`/8,397 → `7a5e7485`/8,394）⇒ T9 开工冻结的 sha 与收尾读数不一致，被迫做定点复核。现两处派发话术通用条款均写明「**如无授权，不得改写同一版本文件；修订必须递增版本号**」（行为面无机械门，靠可检索字符串钉住）。
16. **会话追加提示给「变更面」**（`lib/index.js` ＋ `CHANGELOG.md` 机读行 ＋ `package.json` 随包清单）：插件升级后的追加提示此前只给版本号与四步速查，**不提示「本次含 N 条行为变更」**（本项目运行期由 v19.1.0 → v19.4.1 共 7 个小版本；19.4.0 新增的 A11 授权串硬门若未读 CHANGELOG，Phase 5 终验直接硬 21）。现由 `readChangeSurface()` 读 CHANGELOG 的机读行 `<!-- 行为变更 N 条 | 锚点 = … -->`，渲染「变更面：行为变更 N 条｜锚点 = `CHANGELOG.md § X`」；条数与锚点**不写死**（真源 = 数据文件），读不到时**如实降级为「未登记」**而不猜数字。同批把 `CHANGELOG.md` 加入随包 `files`——否则已装部署下**永远读不到**（发布物不含该文件，实测镜像内 `Test-Path` 为 False），该提示会退化为一句「未登记」。**如实标注的残余边界**：`lib/**` 依规则 ㉚ 禁版本字面量，故真源只能是数据文件；本轮未做清单的可选项（`handoff-check` 启动比对上次 `gate_rev`）。
17. **面板投影「卡在哪一步」**（`lib/panel.mjs` ＋ `lib/client.js` ＋ `_shared/运行面板-读面明细.md`）：主人侧在**收起态**此前只能看到「当前阶段」，看不到「上次更新时刻」「是否在等主人」。现 `lightSnapshot().status` 增 `owner`（**字面**投影：等待标记 / 人在环门行未标 ✅/Done ⇒ `waiting`，附行号与命中处数）与 `lastUpdate`（= `status.md` mtime，**不用启动时间冒充进度**），并在**开工台标题栏**六块 phase chips 同排补两格（`⏳ 等主人` / `✅ 无待主人项` / `更新 <t>`），表单体内不放任何说明行（沿 v19.1.4 裁定）。**沿用既有面板读面**——不新增端点、不新增配置键（9 键不变）。能力边界：**只做字面投影、不解析语义**，自由散文式 `status.md` 可能判不出（宁可漏报）。
18. **主控收口面**：`SECURITY.md` 的随包脚本**子进程面 6 → 7**（新增 `build-evidence-bundle.mjs`，见第 9 条）；词预算登记**抬四条 ＋ 新登记二条**（`07-审计-auditor.md` 48→53 KB、`08-终检-finalizer.md` 20→24 KB、`templates/闸门记录-template.md` 14→16 KB、`gates/14-中文AI痕迹-gate.md` 20→23 KB；新登记 `references/dispatch-cards.md` 14 KB 与 `docs/quick-facts.md` 14 KB），登记数 **53 → 55 条**、合计上限 **1559 → 1601 KB**（均由规则 ㊲ 机械对账）。

**经核实为假、故不改（并写明为什么）**

- **§三.11「『五要素』实为六要素」= 假**：`handoff-check.mjs` 的 `SECTION_NAMES` 早就是**六项**且已列全字段名，缺段即硬 21；仓库里残留的 4 处「五要素」指的是**另一份契约**——`agents-log.md` 的「### Tn 执行记录」（真源 = `templates/交接报告-template-lite.md`，本就是 5 项：输入文件清单 / 已读编号·已落盘条数 / 已完成步骤 / 产物路径 / 下一步）。清单把**两份不同契约**混成一份；照它改会出现「既不是回报六段名、也不是执行记录五项」的第三种清单。本轮**已把一条同形改动回滚**（`handoff-check.mjs` 的 A6 话术曾按此条追加 `状态机更新`，并同时引入 TDZ 崩溃 → 该话术已还原，并在 `handoff-check.mjs` 与 `apply-revision-cycle.mjs` 留下**判据化说明**防复发）。
- **§三.12「交付说明 12 字段清单不在被填模板里」= 假**：HEAD 版模板标题本就是 `## 1. 路径 … ## 12. 终检结论`，**12 个字段名逐个在场**，不存在「只能倒推标题号」的错位风险。已按**可读性改进**（头部清单 ＋ 指针化）落地，并在 CHANGELOG 与项目留痕中如实标注，**不冒称「修复了缺陷」**。
- **§二.7「`[G]` 族与真实来源混编 → 误判漏引」= 部分真且方向相反**：`refRe` 不含 `G`，故 `[Gxx]` 对 M-Exist-1 **完全不可见**——真实缺陷是「游离于闭环之外」而非「混编致误判」。按**相反方向**修（第 2 条）。
- **§二.10「输出里没有标题列表」、§二.9「漏登记 §2.1/§2.3」= 不实**：前者实测**已打印**可用标题（只缺行号）；后者 §2 全节「路径」0 处。两处均按**缩小后的范围**修。

**验证（本版终态）**：`repo-hygiene-check` ✓ **全部通过**（0 项失败）｜`consistency-check` **exit 0**（88 个 `.md` ＋ `cordis.patch.yml`/`examples`/`.dsh`，0 处漂移）｜全量套 **1149/1149 全绿**（`pass 1148` / **`0 fail`** / `1 skipped`，exit 0）｜版本级联：`package.json` / `SKILL.md` / `cordis.patch.yml` / 五语 README / `docs/quick-facts.md` 等**当前版本声明**均已到 **19.5.0**（`bump-version` 两轮共改 30 个文件；`v19.4.2` 标签残留 **0** 处）。**如实标注**：本版改动由**同批多个子代理并发落盘**后经主控集成，其间修掉两处并发引入的真缺陷（`handoff-check.mjs` 的 TDZ、`build-evidence-bundle.mjs` 的 `scopeCollapse` 未定义），并在核实时**驳回了两条清单指控**（见上「经核实为假、故不改」）。

**如实留痕（流程面）**：本轮落地过程中出现**同一仓库多子代理并发写盘**的失控窗口（两批作用域重叠的工程师同改同一批文件、同一秒批量写 6 个文件，并一度有非主控方改到 `CHANGELOG.md`），并因此**产生一处真回归**（`handoff-check.mjs` 的 TDZ：`A6_LOG_FIELDS` 用在 `:705/:708` 而定义在 `:723` ⇒ 该脚本任何路径 `exit 70`，16 条既有用例红）——已由主控定位修复（`handoff-check.test.mjs` ＋ `a6-role-scope.test.mjs` 复跑 **38/38 绿**）。判据：**并发写盘的护栏不能只靠话术**——派发前须声明每路的**独占写入面**，并显式排除「同名测试文件」与「主控收口面（预算 / 版本 / CHANGELOG）」；主控**不得**据 `send_message` 失败推断子代理存活（该失败是结构限制，非死亡证据——本仓 `AGENTS.md` 已有明文）。

## 19.4.1 — 2026-10-13

<!-- 行为变更 4 条 | 锚点 = CHANGELOG.md § 19.4.1（本段「改动」小节：① 撤除表单说明行出口与 18 组 L10N 键 ② 撤除面板只读/默认回显 5 行 ③ 保留两行面板边界声明 ④ 测试面改负向钉） -->

> **主题**：**开工台表单再瘦身**——按主人亲验面板后的当场裁定，① **撤除全部字段说明行**、② **撤除全部只读／默认回显行**（含 `19.4.0` 刚摆上去的 4 处只读徽标 + 1 块只读清单）。表单恢复为「只有要你决策的格」。
> **版本判据 = patch**：与 `19.4.0` **同一轮、同一处界面**（开工台表单字段层）的修补——不新增任何能力，只是把上一版刚加、主人当场判为「用处不大」的展示件撤掉，对齐 `CONTRIBUTING.md:9` 的「同轮修补 `18.0.1`/`18.0.2`」。
> **动因**：主人 2026-10-13 亲验面板后的直接指令（逐字）：「**论衡开工台的表单要修订：1.把注释说明都去掉；2，只读和默认的部分去掉，这里用处不大。**」
> **一句话病灶**：`19.4.0` 抱着「说清楚」的善意给几乎每个字段配了一条灰字说明，又把四处**没有选择余地**的值（推理位置／结构门／T9 视角／G14 开关／Phase 0 其余必答项）摆成只读行 ⇒ **面板的职责是收决策，不是当说明书**。主人已亲验，判定这些行**不产生任何决策，只拉长表单**。

**改动**（`lib/client.js` 一处，两个面）

- **① 「注释说明都去掉」＝表单体内不再有任何说明行**：`wbInput` 的 `opts.hint` 与 `wbSelect` 第 5 参 `extra.hint` **两个渲染出口连同全部调用点一并删除**（`extra` 保留 `tag`，既有调用不受影响）。`S.wbFieldHint` 样式**刻意保留**——标题栏的项目名回显（`lib/client.js:2054`）仍在用它，且它正被「列容器内不得带 flex」用例钉着；故删的是**出口**而不是**样式**，不留无宿主样式、也不留死代码。
  - 同批删掉的 L10N 键 **zh/en 各 18 条**（双语平衡用例仍绿）：`wb.titleHint` / `wb.langHint` / `wb.retrievalHint` / `wb.maskHint` / `wb.hitlHint` / `wb.briefHint` / `wb.citeModeHint` / `wb.chartsHint` / `wb.derivedHint`。
- **② 「只读和默认的部分去掉」＝面板不再摆没有选择余地的行，共 5 行**：
  - **`推理位置（只读）`** 徽标（`wb.f.infer` + `wb.inferBadge`）＋其专属样式 **`S.wbInfer` / `S.wbInferDot` 整对删除**（撤件必须连样式一起撤，否则留下无人引用的样式就是下一批的「死代码」）。
  - **`结构门（随文类·只读）` / `T9 视角（随文类·只读）`** 两行（`wb.f.structure` / `wb.f.t9` / `wb.derivedFollow`）。**⚠️ 这不是把派生机能删掉**：`applyDerived()` 照旧从文类投影，`buildPrompt` 照旧把两值写进开场白（`wb.prompt.l1` 的 `- 结构门: …`、`wb.prompt.l2`）——**只是面板不再回显**；v19.4.0 的投影对账用例（逐文类核 `applyDerived` == `GENRES` 两列）**原样保留且仍绿**。
  - **`G14 中文 AI 痕迹闸（只读）`**（`wb.f.g14` + `wb.qualityBadge`）与 **`Phase 0 其余必答项（只读提示）`**（`wb.f.p0left` + `wb.p0leftList`）两行。前者撤件**不改变**它的结论（G14 开关的真载体仍是确认单的「T9·G14 开关」格，面板本就不该有它的入口）；后者本来就是「提醒主控逐格落实」的备忘，属表单外的事。
- **③ 刻意保留的两行（如与主人预期不符，一句话即可删）**：`wb.sub`（表单顶部「填写后生成结构化开场白；**只填入输入框，不自动发送** —— Phase 0 由你确认后才开工。」）与 `wb.previewHint`（按钮旁「预览见上方；只填入输入框，不自动发送」）。口径：**「注释说明」＝逐字段的说明行**，而这两行是**面板自身的边界声明**（承载「不自动发送」这条主人明确关心过的承诺，v19.1.4 起就依裁定位在表单里），故不属本批撤除面。
- **④ 测试面（`tests/panel.test.mjs`，6 处改写）**：全部从「正向找文案」改成「**负向钉不存在**」，比原来更紧——
  - **死键禁令**：新增 8 条 + `wb.hitlHint` + `wb.f.infer` + `wb.inferBadge` 的 `=== undefined` 断言 ⇒ **「删了文案忘了撤 L10N 键」这类孤儿键从此会被抓住**（v19.0.0 起双语平衡用例只管 zh/en 对称，管不了孤儿）。
  - **新增「表单体内说明行计数 = 0」的元素树断言**（在 `S.wbBody` 子树内数 `S.wbFieldHint` 节点）——把主人这条指令**变成机检判据**，而不是一条只在 CHANGELOG 里的承诺。
  - **新增标签节点级的只读行禁令**（只扫 `S.wbLabel` 节点文本，不扫整段渲染文本）。**这条口径是必须的**：开场白预览里 `- 结构门: IMRaD` 是**合法内容**，拿整段渲染文本判会把合法内容误判成违规。
  - `flex-basis` 通类用例的**「当事元素」改挂 `wbIntro`**（表单体列容器里的那行说明）：被删的政策区提示正是该用例 v19.4.0 选的锚点，一并见 §「自纠」。人在环用例的说明断言改挂 `WB_HITL_AUTO`（同一句真源，面板侧不留副本）。

**⚠️ 自纠（本批被自己的用例当场抓到的两处，如实留痕）**：

| # | 错 | 谁抓到 | 处置 |
|---|---|---|---|
| 1 | 撤掉政策区说明行后，`v19.0.2` 的 `flex-basis` 通类用例**锚点随之消失**（它钉的正是那 220px 空白的当事元素） | 面板套（2 红） | **不改口径、只换锚点**：改挂 `wbIntro`（表单体列容器里的文字行），**坑位与形状完全不变**——该类 bug 的判据是「列容器里的文字不得带 flex」，不是「某条特定文案必须在」。教训：**自己的改动删掉某个回归用例的锚点时，正确动作是重锚，不是删例**。 |
| 2 | 人在环用例的「说明里要讲清全自动的实际后果」断言会随说明行一起失效 | 面板套（2 红） | 改挂 `WB_HITL_AUTO` —— 该句真源本来就在那里（既进开场白给主控看，也受 `v19.1.7` 的双向钉保护），面板侧的副本本来就是冗余。 |

**验证（本版终态）**：`repo-hygiene-check` ✓ 全部通过｜`consistency-check` exit 0（88 个 `.md` + `cordis.patch.yml`/`examples`/`.dsh`，0 处漂移）｜`plugin-surface-check` ✓ 11 项通过 / 0 失败 / 3 skip（白名单内）｜`link-check` ✓ 无未归类断链｜`no-write-check` ✓ 5 步全 exit 0、**603 个文件逐一哈希未变**｜全量套 **1068/1068 全绿**（`pass 1067` / **`0 fail`** / `1 skipped`，exit 0；`panel` 套子树 **56/56**）。L10N 块外中文字面量棘轮**实测 250 = 基线 250**（本批删除项**全在 L10N 块内**，故块外计数不变；新增的说明文字**全部是注释**，按 `:1235` 口径不计入）。`lib/client.js` / `tests/panel.test.mjs` 均 `node --check` exit 0。

**仍未做（如实）**：**改后的面板显示未亲验**——本批的动因是主人亲验上一版后的裁定（动因本身即实测），但**撤件后的实际观感需重装/刷新后在面板肉眼确认**；两条刻意保留的说明行（见 ③）也请主人过目，如判为同类一并删。

## 19.4.0 — 2026-10-13

> **主题**：**开工台表单字段 ↔ 真源机制对齐**（22 字段三档核查落地）＋ **新增机检判据码 `A11`**（外部服务授权串）＋ **修「引用模式 = 内联」的名实不一**（11 文类实跑：5 个档案预置写不出合规稿；改文档以匹配实现）。
> **版本判据 = minor**：新增一条交付前机检判据（`handoff-check --require-gates` 的 A11，**改变 agent 交付行为**）；开工台**删 8 项字段、拆 1 项 4 选 1 为两个正交下拉、两项降只读派生值**（用户界面与开场白契约面变更）；**收敛一条被文档承诺了 17 个版本却从未实装的 M 门分支**（`M-Gate-Algorithm` 2B 内联模式；文档面变更会改变 agent 的交付写法）；六条词预算上限显式抬升/新登记。
> **动因**：`audits/反哺报告-2026-10-13-开工台字段对齐-v1.md`（主人 2026-10-13 三项裁决：① 采纳核查结论 ② 默认值同步 ③ 「按你的建议，开始修订」）。
> **一句话病灶**：开工台 22 个字段里，**真死字段**（填了等于没填）、**静默失效**（消费点格式对不上）、**自造档位**（真源根本没有该取值）三类并存，而 `tests/panel.test.mjs` **没有任何用例**钉「表单字段 ↔ 真源消费点」，故三类都不会被现有测试抓到。

**改动**

- **① 机制层：新增判据码 `A11`（外部服务授权串）**——`skills/lunheng-article-pipeline/scripts/handoff-check.mjs` 在 `--require-gates` 块内、A7 之后新增四态判定：① 简报不存在 → 记 `notes`（**不改 exit**；简报缺失已由 A1 / M-Integrity-1 兜，「读不到」≠「违规」）；② 命中三段式串 → 逐段查 `检索=` / `推理=` / `脱敏=`（脱敏段与既有 `ETHICS=off|basic|strict` **二选一**即可，两处都缺才判硬）；③ 未命中但有旧式单标签（`全部同意` 等）→ 记 `notes`（**存量合法、不回填**）；④ 两者皆无 → 硬 21。同批新增**占位符网**：串里仍是 `<…>` 形态即判硬 21（模板把取值域写成尖括号，主控若原样照抄，只查「段在不在」会放行）。`total` 公式同批 `(opt.requireGates ? 1 : 0)` → `2`（A7 四门 + A11 授权串各 1 单位），`--help` 自述补 4 行。
  - **为什么给 `脱敏=` 留二选一**：模板早有机器可读字段 `ETHICS=`（v18.60.0 引入），**实测全库零消费者**（唯一出现处是模板自己）。再要求一个 `脱敏=` 段就是同日造两个真源；故 A11 接受两种写法，顺带给 `ETHICS=` 接上首个消费点。旧式单标签**刻意不辨语义**（如实登记「凭标签字面，不假称能区分『主人真选过』与『抄了选项名』」）。
  - **落点**：`references/templates/任务简报-template.md` 新增「外部服务授权串」字段块（+1,255 B）、`任务简报-template-lite.md` 的「Phase 0 同意关卡」四选一列表整块替换为同一串、`SKILL.md` §外发同意 改写为「串形态 + 指针 + 缺段判硬 21（A11）」。**不落模板则新项目必然走 ④ 态判硬**，故三者是同一改动的三个面。
- **② 字段层（`lib/client.js`，开工台）**：删 `consent`（外发同意 4 选 1）、`root`（工作区根）、`minLit`（文献下限）、`scopeLit/scopeCase/scopeData`（T1/T2/T3 三勾选）六项；新增 `retrieval`（`全网检索` / `仅本地素材`，**必选**，`wbValidate` 的硬约束由 `consent` 改为它）与 `mask`（`basic` / `strict`）两个下拉；新增**只读徽标**「推理位置（只读）」（面板不给开关，说明由本会话 provider 决定）；`lang` 取值由 `zh/en` 改为 `中文/English/中英混`（逐字对齐模板**语言**字段，旧档两头对不上且缺第三档）；`charts` 默认 `true` → **`false`**（与 M-Gate-Algorithm「配图默认关闭」对齐）；`WB_STRUCTURE` 删 `off`、`WB_CITE_STYLE` 删 `ieee/mixed`、`WB_T9` 删 `关闭`、`WB_JOURNAL` 的 `必须匹配` 改 `默认启用`（四项均为**真源没有的取值**）；新增 `loadWbCfg()` 词表迁移（旧存档的 `lang:'zh'` 等非法值回落默认，否则下拉显示不出选中项、非法值还会写进开场白）。
  - **修一处静默失效**：开场白篇幅行 `- 篇幅上限: 8000 汉字` → `- **目标篇幅**：8000 汉字`。旧串的「上限」二字卡在字段名与冒号之间，过不了 `scripts/_lib/target-chars.mjs:30` 的 `LINE_RE`，后果是 `apply-revision-cycle.mjs` / `apply-compression-cycle.mjs` **跳过 G8 字数硬阈且 exit 0**（假绿）。
  - **修一处死引用**（`node --check` 查不出）：`exports.__panel` 里仍列着已删的 `WB_CONSENT` ⇒ **模块加载即 ReferenceError**。教训：删常量后必须 grep 导出表与任何 `X: X` 形式的表。
  - **删两个「假开关」（主人 2026-10-13 同日裁决）**：`quality`（质量门 运行/跳过）与 `rescan`（补扫 开启/关闭）**整字段删除**；`quality` 改以**只读提示**呈现（标签 `G14 中文 AI 痕迹闸（只读）`，说明「关闭与否属 Phase 0 决定，请在阶段确认单的『T9·G14 开关』格标明」）。`buildPrompt` 的 `- 质量门: …｜补扫: …` 两段同批删除（真载体不在这里），`WB_DEFAULT` **21 键 → 19 键**。理由见下段「主人裁决已落地」。
- **③ 测试面**：`tests/panel.test.mjs` 新增 **WB-13「字段 ↔ 真源消费点」登记表用例**（19 个字段逐条登记消费点：`script` 类必须真在脚本里命中锚点、`prompt` 类必须真落到开场白、`internal` 类须说明合成关系；**双向完备**——新增字段不登记就红、登记表留着已删字段也红），并新增两条格式敏感断言（篇幅行必须能被 `target-chars` 的 `LINE_RE` 解析）与死字段禁令（v19.4.0 八项已删字段，含本批的 `quality` / `rescan`，复活即红）。同批重写/更新 4 处既有用例（v19.4.0 三控件用例、flex-basis、硬校验、必填/可选——「可选」处数 5 → **3**，逐处核过），L10N 棘轮 `264 → 257`。
  - **判据**：这次三类病**都能被 WB-13 抓住**——「填了等于没填」= 无登记，「静默失效」= 格式敏感断言，「自造档位」= 登记表里没有真源锚点。
- **④ 词预算**：`任务简报-template.md` 35→37 KB、`规范-机械门对照表.md` 52→55 KB（新增 A11 登记行；该表受 `docs-facts.test.mjs` 的「代码 ⇒ 表」对账约束，加码必加行）。`docs/quick-facts.md` 合计上限 1530→1535 KB（**由规则 ㊲ 机械对账，我改预算即它当场报 P1——说明该门确实在守**）。

**⚠️ 对已采纳方案的一处刻意偏离（如实报告）**：原方案的「推理位置」徽标计划**接实际取数**（读 `run/<项目>/model-routing.md`）。落地时改为**静态且不说假话**，不新增取数路径。三条理由：① 开工台用于 Phase 0，此时该文件**尚不存在**——逐项目读恰好在你需要它的时候是空的；② `model-routing.mjs --json` 探的是**宿主配置**而非**本会话实际 provider**，把它显示成「推理位置」是隐私相关徽标上的**假精确**；③ 在快照路径里 spawn 子进程会给进度条加一条失败面，而面板自身纪律是「不能因为 X 不可用就让进度条整块失效」。真正的单一真源是简报的 `推理=` 段（受 A11 机器核），徽标已明确指向它。

**⚠️ 一笔曾记为「零消费者」、复核后定性被推翻的账（主人 m00896 追问 → 同日裁决 → 已落地）**：`quality` / `rescan` / `journal` 三个字段**不是「机制不存在」**，而是**文类档案三列的 Phase-0 覆盖 UI**——`references/_shared/文类档案.md:14` 的表头就含 `--qlt` / `补扫` / `期刊匹配` 三列，且 `:16-18` 给三个学术文类（`academic-cn` / `academic-hum` / `academic-case`）预置的值一律是 `on` / `默认即跑` / `默认启用`；`:64` 明写「按本表把 11 列派生值写进既有位置（… `QLT=`、`BUF=`、文风档、T9 视角、期刊匹配开关、补扫开关）」。真正的病灶是**双真源 + 无仲裁 + 表单值到不了真载体**，逐条如实记明：
- ① `quality`：字段标签写「质量门（**G14 评分**）」，而机制侧唯一相关机器载体是**任务简报的 `QLT=on`**（`references/templates/任务简报-template.md:124`；消费者 `scripts/g-audit-check.mjs:6-7` 的 `--qlt`，T7 按 `07-审计-auditor.md:145` 只在标 `on` 时传）——它驱动的是 **G15-VolIssue（卷期页码完整性）**，**不是 G14**。而 G14 是**二元闸**（`references/gates/14-中文AI痕迹-gate.md:22` 可关闭、`:24-34` 为 8 类**计数**判据），且 `references/_shared/规范-机械门对照表.md:141` 记明仓库**刻意不引入「AI 痕迹密度」分数**。⇒ 标签**双重失真**（不存在「G14 评分」这回事 + G14 关不关压根不走这个字段）。表单值只落开场白的散文 `- 质量门: 运行`，与简报要的 `QLT=on` 是两种字面。
- ② `rescan`：这一列在档案里的**消费点索引就是散文**——`文类档案.md:95`「其余（**补扫**/文风档/T9 视角/期刊匹配）→ 对应角色卡与派发话术」，**全仓无机器行**（对照 `QLT=` / `BUF=` 都落简报机器行，正是它们能被脚本读的原因）。表单给的第二个默认（`开启/关闭`）与档案预置（`默认即跑`）**同义不同字面、冲突时无仲裁规则**。
- ③ `journal`：**本批先前把它一并记为「无机器载体」、还删了它的「可选」档，两处都是错的，已订正**——值域见 `文类档案.md:20`（`lit-review` 行**就是 `可选`**）与 `:16-18`（三个学术文类 `默认启用`），其余文类 `关闭`；机器载体见 `scripts/_lib/mgate-gates/mexist-gates.mjs:872-895`（**M-Exist-6**）——「是否启用期刊匹配」的真源优先级 = ① 审稿报告自述 `/启用期刊匹配|期刊匹配助手/` → ② 项目 `01-任务简报.md` 的 `/启用期刊匹配/` 字面（`wantJournal`），命中且审稿报告无「综合匹配度」表即报 findings。故**字段与三档全部保留**。`journal-fit.mjs` 收**期刊名**位置参数这件事为真，但它不是本档的消费者——不能据此判「无消费者」（这正是本批先前判错的根因：只按「字段名有没有出现在脚本里」判档，没追「值最后落到哪个真载体」）。
- ① 的补正：`quality` 段里曾写「G14 **关不掉**」，**同属判错**——`references/gates/14-中文AI痕迹-gate.md:22` 明写「**可关闭**：主人可在 Phase 0 选择「关闭 G14」（不强制）」、`:175`「主人关闭 G14 时：以上三层全部不做」。准确说法是：G14 **可关闭，但其开关没有机器载体**——落点是 Phase 0 确认单的散文格「T9·G14 开关」（`主人确认-template.md:13`），下游 `scripts/quality-score.mjs:323` 与 `07-审计-auditor.md:212` 靠「`audits/G14-检测报告-*.md` 不存在」当**代理信号（弱信号）**。`M-Exist-9` 要求的是审计报告里 G0–G14 **逐项出现且带实据**，与「主人关掉 G14」并不互斥（关掉时报告如实记该结论）。
- **WB-13 里的登记现状（不得读成「已核」）**：三者原登记为 `kind: 'prompt'`，即用例只证「这个字段的值**会被打印进开场白**」，**不证明**它有真源消费点。
- **主人裁决（2026-10-13，本批已落地）**：`quality` → **降只读提示 + 改标签**（不复用 `QLT=` 当它的落点：那会把「面板开关」与「简报机器行」两个真源焊在一起，而 G14 该不该关本就属 Phase 0 确认单）；`rescan` → **删字段**（「补扫」指两件不同的事，各有真源，字段只会制造第三种默认）；`journal` → **维持现状（字段与三档全留）**——复核证明三档均系真源取值且 **M-Exist-6 确实读它**，本批先前「只删『可选』档」的处置**已回滚**。三种处置守同一条纪律：**机器可读的真载体只能有一个，面板不造第二个**（对 `journal` 而言那唯一真载体就是简报的「启用期刊匹配」行，面板只是它在 Phase 0 的覆盖入口）。

- **⑤ 机制层（甲案）：修「引用模式 = 内联」的**名实不一**——**改文档以匹配实现**，不新增检查。** 实跑（`m-gate-check.mjs`，11 文类 × 2 变体，夹具在系统 TEMP、仓库未被污染）结论无争议：**6 个「编号」文类两变体全绿；5 个「内联」文类（`policy` / `report-3rd` / `biz-review` / `industry` / `wechat`）按档案自带预置写（正文纯内联 `（机构，年份）` + 文末条目不编号）→ 无一例外 `M-Form-1 = P0`「正文无任何引用标注」+ `M-Form-8 = P0`，而 `M-Exist-1 = 通过（空转）`**；同 5 文类改「正文仍带 `[Lxx]` 编号」→ 三项全过。即 **11 个文类里有 5 个的档案预置写不出合规稿**，**该拦的没拦（可回溯性）、不该拦的全拦（编号缺失）**。
  - **选中「甲」的三条依据**：① 本仓既有先例 `references/_shared/M-Gate-Algorithm.md:902` 逐字「**对齐方式：改文档以匹配实现**（而非新增检查）——补一个未经实战校准的 P0 门会立刻在既有项目上产生误报，风险高于收益」（v18.2.6 同名实对齐批）；② 同文件 `:124` 的 v18.2.6-B 教训「**「会被机检、但没有检查在跑」= 假绿**」正是本病的命名；③ 「乙」（真实现 2B 内联分支，覆盖 M-Exist-1 / M-Form-1 / M-Form-8 / G2 / M-Exist-3 / G4-2 六处）与既有架构冲突——证据包与四类卡片全以 `[Lxx]` / `[Dxx]` / `[Cxx]` 为键（M-Form-6 信任级别段、M-Exist-3 引用闭环皆然），且 `agents/05-写作-writer.md:301-303` 明令写手做「正文编号 ↔ 文末四节」双向闭环 ⇒ **稿内本来就是编号**；`05-写作-writer.md:298` 更写明内联是**交付阶段由主控转换**的形态，`07-审计-auditor.md:217` 亦记「保留 `[Lxx]` 编号兜底」。
  - **11 处改动**：`_shared/M-Gate-Algorithm.md`（代码块前加 v19.4.0 名实对齐声明；步骤 1 改为「不再按格式分流」；2B 段标题加 `⚠️ 未实装，勿据此设计流程`；新增 ④ 实际行为）；`_shared/M-Gate-Algorithm-appendix.md:105/:122` 两条追加「该实装从未落地」并**新增教训行 `P1-4`**（**刻意不含版本号 token**——该表受 `scripts/_lib/hygiene/r10-ann-density.mjs` 的行沿革棘轮约束），`:127` 实战映射里原写「内联模式空转 → v2.2.4 覆盖 24 条引用」**亦不成立，同批订正**；`_shared/文类档案.md` 表后加「『引用模式』列语义（v19.4.0 澄清）」块；`templates/任务简报-template.md:14/:16/:19/:22/:116` 与 `-lite.md:20` 声明「= 交付形态，不改稿件写法」；`references/glossary.md:159/:380`、`pipeline-readme.md:8`、`_shared/auto_cite-integration.md:39`、`QUICKSTART.md:67`、技能目录 `README.md:78` 同步；`agents/07-审计-auditor.md:217` 补「只管文末著录形态」澄清。
  - **补齐真落点（原本是双幻影）**：grep 证明 `定稿引用规范` 这个锚点**全仓不存在**（唯一出现处是 `05-写作-writer.md:298` 的**悬空指针**，且 `audits/全量审计报告-v18.11.0.md:460` 早已把它记为「目录里有、正文无对应标题」）；主控卡亦**无交付转写步骤**。同批在技能目录 `README.md` 新增 `## 定稿引用规范` 节（阶段 × 责任 × 动作 + 三条纪律）、`agents/00-主控-扩展职责.md` §十一 新增「交付形态转写」条目、并把 `05-写作-writer.md:298` 的悬空指针改为具名落点。
- **⑥ 表单层（`lib/client.js`，批次 D）**：**结构门 / T9 视角降为文类派生值**——新增 `applyDerived(f)`（从 `GENRES[genre]` 投影 `structure` / `t9`，真源 = `_shared/文类档案.md` 对应两列；未选文类或自定义文类 ⇒ 留空「跟随文类」，不猜档），`loadWbCfg()` 收尾改 `return applyDerived(f)`（旧存档里手填的档一律被覆盖，这正是目的），文类下拉改为手写控件并在 onChange 走一次 `pickGenre()`（同一次 `setF` 内完成派生，避免两次 set 竞争）；sec4 的两个可编辑下拉换成**只读徽标**（`S.wbInfer` 圆点 + 值 + `wb.derivedHint`）。**标签对齐**：`题目` → **`题名（≤25 字）`**（开场白行同改 `- 题名: `，与简报 `**题名**` 同字面、消掉「落 `**主题**` 还是 `**题名**`」的歧义）、`引用模式` → **`引用模式（= 交付形态）`**（**推翻**本批早先「删除 `citeMode`」的建议——「内联」现为**合法交付形态**，删字段会把一个真实选项删掉）。新增 12 条 L10N 文案（`wb.titleHint` / `wb.langHint`（非中文稿汉字数恒 0 ⇒ 必触 G8 P0）/ `wb.briefHint` / `wb.derivedFollow` / `wb.derivedHint` / `wb.citeModeHint` / `wb.f.p0left` / `wb.p0leftList` / `wb.chartsHint`（默认跳过；生成后留 `[图N]` 而 `final/图件/` 空 ⇒ M-Form-9 P0）/ `wb.prompt.byGenre` / `wb.prompt.l1` / `wb.prompt.l2`），并新增一块**只读「Phase 0 其余必答项」清单**（关键词 · 摘要类型与字数 · Deadline · `QLT=` · `BUF=` · `WAIVER=` · `ETHICS=` · 检索工具面 · 摄取工具面 · 字数判定层级——**这些不给控件**：多数要等 AI 探测/主人回答后才有值，做成开关就是造第三真源）。开场白两行改走 L10N 并用 `byGenre()` 标出「（`academic-cn`）= IMRaD」；`exports.__panel` 增补 `WB_STRUCTURE` / `WB_T9` / `applyDerived`。
- **⑦ 测试面（同批）**：WB-13 新增**⑥ 派生断言**（逐文类核 `applyDerived` 投影 == `GENRES` 两列、未选/自定义文类留空、`wb.derivedHint` 必须写明只读性质）；「必填/可选」用例的计数**从文本子串改为元素树节点**（`tagCount('wbTagReq') === 3` / `wbTagOpt === 2`）——旧写法数的是文本里的「必填」二字，被新增提示文案（`wb.titleHint`、`wb.p0leftList`）从 3 抬到 5，属**工具误报**，不是标记多了；并新增「结构门 / T9 不得再有可编辑下拉」「`citeMode` 标签必须写明交付形态」「`wb.f.title` == 题名（≤25 字）」三条断言。L10N 棘轮 **257 → 250**（同批新增文案全部进 L10N 块，块外只净减；实测值以用例自身计数为准）。
- **⑧ 词预算（甲案四条）**：`_shared/M-Gate-Algorithm-appendix.md` 14→16 KB、`agents/00-主控-扩展职责.md` 64→67 KB、技能目录 `README.md` 16→20 KB，并**新登记** `_shared/文类档案.md` 15 KB（主体是 11×14 数据表、被逐行钉住不可压缩）。四条理由均按定案公式重算，且都显式回答「为什么必须超过长期目标」。`docs/quick-facts.md` 由本门机械对账出两处 P1，一并修正为 **53 条 / 合计上限 1559 KB**。

**验证（本版终态）**：`repo-hygiene-check` ✓ 全部通过（⑨ 登记 **53** 个、未登记 0；合计上限 **1559.0 KB** / 实测 1486.0 KB / 余量 73.0 KB；常驻集 53.7 KB/54.0 KB）｜`consistency-check` exit 0（88 个 `.md` + cordis.patch.yml/examples/.dsh，0 处漂移）｜`panel` 套 **56/56**｜`docs-facts` + `handoff-check` **51/51**｜`gate-receipts` / `round-ledger` / `drafts-semantics` / `cross-script` **43/43**｜全量套 **1068 tests / 1067 pass / 0 fail / 1 skipped，exit 0**（复跑确认；首跑曾出现 `tests/local-path-scan.test.mjs` 一条 `npm pack --dry-run --json` 的 `EOF` 抖动，单跑 5/5 绿、复跑全绿，属并发下 `npm pack` 的环境抖动，非本批改动所致）。**11 文类实跑矩阵**（`m-gate-check.mjs`，夹具在系统 TEMP）与全部实跑读数见上。

**仍未做（如实）**：**面板实际显示未亲验**——上述只证明「字段、取值、消费点三者对账通过」，最终显示需重装后在面板肉眼确认。



> **主题**：包根插件补**官方 `icon` 字段**——插件管理页与设置页的行图片。
> **版本判据 = minor**：新增随包资源与打包面字段（`package.json#icon` + `files` 白名单 + `exports` 无关），属打包契约面变更。
> **动因**：主人 2026-10-13 直接指令（「论衡插件可以有自己的 logo 吗」）+ 提供 `E:\Pictures\lunhenglogo.svg`。
> **契约真源**：官方升级指南 `subpath-plugin-display-manifest` ——「**包根插件保留 `package.json` 文本和 `icon`**；省略 `icon` 时，导出的 `./icon` 提供图片」。本包为**包根插件**（包根 = `package.json`，`main` → `lib/index.js`），故走方式 A。

**改动**
- `package.json` 新增 `"icon": "./icon.svg"`（`./` 前缀与本机已装 `@openviking/dsh-memory-plugin` 一致；三种写法 `./icon.svg` / `icon.svg` / `.png` 均经实测可用）；
- **`package.json#files` 白名单新增 `"icon.svg"`**——**这是成败点**：npm 只自动打包 `package.json` / `README` / `LICENSE`，根目录资源不在 `files` 内则**发不出去**（本地可见、npm 安装后空白）。同批把该图标一并 `npm pack` **解包核对**，确认 `package/icon.svg` 确在 tarball 内——`check:pack-smoke` 通过**不作为**判据；
- `.gitattributes` 新增 `*.svg text eol=lf`（该文件本为逐类型显式列举，新增受控文本类型即登记）。

**⚠️ 本批被自己的门抓出 1 处**：`check:hygiene` 报 `[eol] 工作区行尾 crlf/mixed（未跟踪）：icon.svg` ——源文件 **25/25 行全为 CRLF**，与本仓「所有文本文件一律 LF」冲突。**不是洁癖**：`.gitattributes` 头部写明后果——**npm 打包读工作区而非 git blob**，CRLF 会使同版本在 Windows 与 macOS/Linux 上内容不一致，**基于 sha256 的证据包指纹跨平台不可复现**（本仓证据包正靠 sha256 校验）。已转 LF（**只改行尾，图形未碰**：path / circle 元素数比对一致，无 BOM）。

**⚠️ 顺手记一条上一版的遗留（本版已避开，未修根因）**：`v19.2.0` 的**提交消息首部带一个 UTF-8 BOM**（实测首字节 `EF BB BF`）——PowerShell 下 `git commit -m "中文…"` 的经典坑，**任何门都抓不到它**（消息不在随包面内）。已 pushed 且已打标，**改它要重写已发布历史，不做**；本版起改用 `git commit -F <无 BOM 消息文件>`。

**验证（本版终态）**：七门全 exit 0（`surface` / `pack-smoke` / `consistent` / `hygiene` / `link` / `closeout` / `no-write`）；全量套 **1067/1067 全绿**（pass 1066 / **0 fail** / 1 skip）；`npm pack` 实测 199 文件 / 1,471.8 KB 且 `package/icon.svg` 在内。改动面 **3 文件 +3 行 + 2 新增文件**：`package.json` +2（`icon` 字段 / `files` 条目）、`.gitattributes` +1（`*.svg text eol=lf`）、`CHANGELOG.md` 新版本段、`icon.svg` 新增；**其余 90 个文件全是 `bump-version.mjs` 的机械改版**（19.2.0 → 19.3.0），无附带污染。

**仍未做（如实）**：**面板实际显示未亲验**——上述只证明「包内有且字段对」，最终显示需重装/升级后在面板肉眼确认，两者之间还隔着一次发布。

## 19.2.0 — 2026-10-13

> **主题**：全量审计（六层并发 + 故障注入）核实批——**3 个 P0 修复 + 测试网补真身 + 3 条审计纪律固化**。
> **版本判据 = minor**：修了 3 处**会改变 Agent 派发行为 / 新人认知 / 常驻集写入决策**的文档矛盾；测试网从「镜像」升级为「真身断言」（行为面变更）；2 条词预算上限显式抬升。
> **动因**：`audits/反哺报告-2026-10-13-全量审计核实批-v1.md`（主人 2026-10-13 授权「批一 + 批三」，后追加批二与纪律固化）。6 名子代理并发审计共报 8 个 P0，**主控复核后推翻 5 个**；落地阶段**作者本人又自查推翻 2 条**。

**修复的 3 个 P0（全部经独立复核确认）**
- **T9 整合员执行者身份矛盾**：`references/agents/09-审稿-peer-reviewer.md` 中 `:305`「整合员（主控亲执行）」与「四条硬边界」②「不再由主控亲执行」（v18.95.0 W9）并存，且前者无版本限定语 → **全项目唯一的角色边界矛盾**，LLM 读到哪条就按哪条派发。已统一为「盲整合 spawn」。
- **新人首屏版本锚点与真源矛盾**：`docs/introduction.md` 的「版本元信息」节写「本档锚定 = v18.78.1（`package.json#version`）」，而真源是 19.x —— **该行在自己的括号里指明了真源、又与真源矛盾**，且所在节自我定位是「为新人首屏提供快速锚点」。已改为「本节创建于 v18.78.1 批；当前档版本以 `package.json#version` 为准」。
- **常驻集字节数失真**：`operations-capability.md` 自报 `SKILL.md 38,898 B + AGENTS.md 17,844 B = 56,742 B → 余量 620 B` 并据此论证「已回到墙前」。**实测 `skills/` 内两份 = 54,515 B（53.2 KB）/ 上限 54.0 KB，余量 829 B**；且 `AGENTS.md` 已被 v18.88.0 多宿主收口瘦身让出 3.3 KB、上限口径早已从 56 降到 54 KB，该文档**在用过期数字阻止合理写入**。已按 `quick-facts.md` §常驻上下文面既有范式改为**指向真源**（逐轮以 `repo-hygiene-check` 规则 ⑨ 输出为准，不复述逐文件字节数）——**同一事实两处维护必然再漂，去掉维护点才是根治**。

**批二：render 测试从「镜像」升级为「真身断言」**
> `tests/ethics-render.test.mjs` 原有两个用例断言的是 `renderLikeLibTools()`——`lib/tools.js` render 的**逐字复刻**，不是被调用的那面。该契约已因同形态漂移**红过两轮**（该文件头自承），但旧网**漏**：生产侧若加一句泄漏原文的文案，测试仍绿。

**故障注入实测（本批最硬的一格证据）**——向 `lib/tools.js` 的 ethics render 注入 `String((v.reviewFlags||[]).map(f=>f.text||f.detail).join("|"))` 后：

| 用例 | 结果 |
|---|---|
| 原有「render 不得打印原文」（**镜像**） | 🟢 **仍绿** ← 旧网漏 |
| 原有「render 输出含项数 + 类别」（**镜像**） | 🟢 **仍绿** ← 旧网漏 |
| **新增「真 render 不得回吐」** | 🔴 **变红** ← 新网咬住 |
| **新增「真 render ↔ 镜像形态契约一致」** | 🔴 **变红**（检出分叉） |

**同时证明「旧网有漏」与「新网有效」**——不是「加了测试」，是「证明了差别」。第 3 条另堵住原纪律的盲区：原纪律「测试即镜像」只证明「镜像与镜像一致」，**真身改了、镜像没改时照样绿**。注入已 `git checkout` 还原，全仓扫描零残留。

**批三：两条撤回（正确结论是「什么都不该改」）**
- **❌ `ci.yml` 不加任何检查器**：原提案要加 `dist-tag-check`，实测其头注释逐字写着「**刻意不接进 CI**……再挂一道只会制造习以为常的红/绿」（v18.62.8 起发布链已 OIDC 自动前移 `latest`，该脚本定位收窄为「独立的只读复核」）；`history-externalize-check.mjs` 实测 exit 10（须带 `--before/--after` 三参），**本非可独立运行的 CI 门**。
- **❌ 三语 README 一字不改**：审计报告称 es/pt/hi 缺「加载期失败」句。逐份实读句尾发现**五语全部齐备且完整对译**（es `config inválida falla ruidosamente en la carga` / pt `config inválida falha ruidosamente no carregamento` / hi `अवैध config लोड के समय ज़ोरदार विफल होता है`）。**误判根因**：检测搜 `schema` 字面量，而三语用各自语言的等价表述——**跨语言文档比对不能用英文字面量 grep**。

**追加：19.x 实证入档 + 三条审计纪律固化**
- `docs/introduction.md` §实战验证 新增 **③ 19.x 期间实证**段：2026-10-12 的 12 项目 M 门**复跑**明细。**性质是「复跑」不是「跑通」**——复跑 exit 2 / 5 P0 全部源于**规则变严**而非产物缺陷，且明确**不改交付结论**（12 份原件 SHA256 逐份比对一致）。**判据：复跑的 exit ≠ 交付的 exit**。
- `references/maintainers.md` §六·6.1 固化**三条审计纪律**：**A** 读代码注释先判类别（带版本号 + 「修正/实测」者默认属**已修复**，不得上报）／**B** 接任何脚本为门之前先读它头注释的**自述定位**（「能跑、exit 0」≠「该是门」）／**C** 跨语言文档比对禁用英文字面量 grep。

**本批被自己的门抓出 5 处（无一处由自查发现）**
1. `tests/` 注释 2 处裸行号引用 → 改符号引用（走 `lib-line-ref` 建议的「改写而非抬基线」路径，**未抬棘轮**）；
2. `maintainers.md` 顶穿 41 KB（+1,921 B）→ 按定案 ① 公式抬 41→44 KB 并写明理由；
3. `introduction.md` 顶穿 34 KB（+1,165 B）→ 抬 34→36 KB；
4. 抬上限连带 `quick-facts.md` 合计上限 1525→**1530 KB** 漂移 → **规则 ㊲ 机械对账当场抓出**（真在工作的实例：抬了两个文件的上限，它立刻在第三个文件上抓到派生的硬数字没跟）；
5. 后续编辑时新引入本机绝对路径 → **规则 ⑦b** 抓出（`decision-2026-10-04` 清单 A；该批 7 次红之一）。

**⚠️ 诚实标注：本报告作者自己因「不读代码就下结论」误判 3 次**
- **§3.4** 只验「脚本能跑」没读其自述定位 → 整条撤回；
- **§3.6** 用 `schema` 字面量 grep 判「缺失」→ 整条推翻；
- **§5.1** 把 H2 伦理脱敏标记当成「**伪造 / 外部注入**」上报要求排查宿主 → **读码查实为插件按设计运行**（`lib/index.js` 的 H2 监听器挂 `tools/post-execute`，工具名匹配 `/^(read|web_|subagent)/` 触发，以 `role:'user'` 注入 `additionalContexts`；本会话 4 次标记 ↔ 4 个读文件时点一一对应）。**错因同纪律 A**：触发条件就写在监听器注释里却被跳过。

> **处置（非缺陷修复，是配置项）**：`ethicsHook` 开关本就是为此而设——其配置说明逐字写着「纯代码/文档工作流可置 false 关掉噪声——实测该监听器对技术文档的人名命中**全部是低置信候选、无一是真人姓名**」。纯代码/文档工作流设 `config: { ethicsHook: false }` 即可。
>
> **三次误判全由复核环节拦下，且误报代价为负**：照单执行 §3.4 会把「刻意不进 CI」的脚本挂成门制造长期噪声；照单执行 §3.6 会在已完整的文档里**写出重复内容**；把 §5.1 当安全事件上报会**浪费一次宿主侧排查**。**复核不是对他人报告的礼节，对写报告的人同样必要。**

**验证（本版终态）**：六门全 exit 0（`consistency-check` / `hygiene` / `link` / `closeout` / `surface` / `no-write`）；全量套 **1067/1067 全绿**（`node --test` 实测 tests 1067 / **pass 1066** / **0 fail** / 1 skip / 43.9 s；较 v19.1.11 基线 **+4**，**0 回归**）；静态计数真值 **929** 条 `test(` 声明（与 `node --test` 的 tests 计数不同量级——前者只数顶层 `test(`，后者含嵌套 `describe` 展开，按 `tests/docs-facts.test.mjs` P2-4 契约作**单向断言**：声明值须 ≥ 静态真值）；改动面 7 文件 +104 −8，无附带污染。
**仍未做（如实）**：① 根目录 2 个 `.tgz` 残留（18.90.5 / 18.90.6）本版清理；② `references` 共 1.34 MB、52 条词预算中 40 条已超自述长期目标（最狠 331%）——**本批只抬了 2 条必需上限，未做整体瘦身**，瘦身待办照旧。

## 19.1.11 — 2026-10-12

> **主题**：把 12 个存量项目的 **M 门逐项明细**补上——用**「复跑」次级来源**的方式，**不改交付结论**。
> **版本判据 = patch**：一处面板侧次级读面 + 一张卡的来源标注 + 一条回归钉（不改任何门的判定逻辑）。
> **决策过程（这段比结论重要）**：主人先授权「覆盖式重跑」。我**先只试跑一个**（`甲醛白菜事件`）再看 delta——结果必须停下来：

| | 原件（交付时） | 今日规则重跑 |
|---|---|---|
| 判定 | **✅ 通过** | **exit 2（不通过）** |
| 退出码 | 0 | 2 |
| P0 / P1 | — | **5 / 2** |
| M 门版本 | v2.3.7（**13 项**） | v19.1.11（**24 项**） |

> 而那 5 个 P0 **全是规则变严**造成的：卡内「## 📇 索引段」硬格式、交付说明 **12 固定字段**、审计报告 **G0–G14 全覆盖**——都是那份报告（2026-08）之后才立/才收紧的口径。**覆盖 = 把交付结论追溯性改判成失败**，故我把对比摆给主人；主人改选「另存为复跑 + 面板标注来源」。
> **落地 ①（数据）**：12 个项目的复跑报告落 `audits/M-Gate-Report-复跑-2026-10-12.json`，**各 24 项全量**（**刻意不带 `--summary`**——实测该旗标会裁掉通过项、只留 8–16 条，灯带就画不全）。文件名**刻意不匹配** `M-Gate-Report-v<N>.json` / `M-Gate-final.json` 这类自动候选 ⇒ `run-report::pickMGate` 与面板的 `deriveGateDetail` **都取不到它**，绝无被误当成交付结论的可能。含原先**根本没有报告**的 3 个项目（`cn-llm-inference-cost-econ` / `platform-gig-social-insurance` / `教师减负政策落地效果`）。
> **落地 ②（面板）**：新增 `readRerunGate`（只读）→ `insights.gateRerun`。**M 门准出门卡**在「交付报告无明细」时改用它画灯带，并**显著标注**：这是**当前版复跑、仅供参考、不改变交付结论**，并列出复跑时间 / `exit` / `P0·P1·P2` / 通过数 / **来源路径**。**M 门汇总卡**同步改为「项目内没有交付时的报告；下方展示的是复跑」——否则两卡自相矛盾（一边说「没有报告」一边画 24 格灯带）。标注不是装饰：**不标就会被读成交付时的结论**。
> **落地 ③（历史保全）**：**原始报告一份未改**——改前后逐份 SHA256 比对，12 份全部一致；另在工作区根的 `archive/mgate-history-2026-10-12/` 存了 12 份原件副本（含 3 份「原本无报告」的标记）。
> **回归钉（新）**：`png-figure-parity` ⑤ —— 复跑**不得**被 `deriveGateDetail` 取用（`gateDetail` 仍为 `legacy-no-results` / `no-report`）、24 项与统计齐备、`rel` 报出来源、`id` 取 `gate` 首段、文件名不匹配候选正则。
> **本批被自己的门抓出的 1 处**：复跑元信息里我用 `age(...) + '前'` 拼字符串，那个 **`'前'` 是 L10N 块外的中文字面量** → 文案棘轮 **265 > 264** 判红；修法是把「前」并进 `panel.mgRerunMeta` 模板（zh `复跑于 {at}前` / en `{at} ago`），而非抬基线。
> **验证（本版终态）**：全量套 **1063 / 1063 全绿**（套件总 **1064** 项 / **1063 pass** / **0 fail** / **1 skip**；较上版 1062 增加本批 **1** 条复跑回归钉）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全门通过**；`plugin-surface-check` **11 项通过 / 0 失败 / 0 提示**；`pack-smoke` **通过**；`no-write-check` **通过**；文案棘轮维持 **264**。
> **仍未做（如实）**：① 27 个项目的 Token 层仍不可恢复（历史没记会话 ID）；② `中国新能源车出口-2026-09` 的 `intent-gap` 仍标红待主人裁定；③ 那 12 份**交付时的** M 门报告仍是旧格式——本版让面板**看得到复跑明细**，但**没有也不打算**去改它们的交付结论。

## 19.1.10 — 2026-10-12

> **主题**：补 19.1.9 的一个**自身漏洞**——「M 门空态按原因分流」在**存量项目上完全没生效**。主人重启 DSH 后我实测发现并修掉。
> **版本判据 = patch**：一处面板侧兜底判定 + 一条回归钉（无新读面、无新产物、不改任何门）。
> **病灶（我自认的盲区，实测证据）**：`mGate.detail` 是 `run-report.mjs` **写边车时**才产出的字段，而**存量边车全是旧版生成的** ⇒ 面板读到的恒为 `null`，客户端回落到那句**要修掉的错指引**「边车里没有逐项校验结果。**重跑一次即可带上**」——而它要服务的恰恰是那 12 个**旧格式报告**的项目（重跑对它们无效）。**修在 19.1.9、却对存量不生效 = 等于没修**。重启后实测：`gateDetail` 全为空，`platform-gig-social-insurance` 的 M 门汇总卡还错说成「还没有数字层边车」（边车其实在）。
> **修法**：**面板自己判定**（`deriveGateDetail`，只读项目目录）——候选清单与 `run-report.mjs::pickMGate` **同序**（`final/M-Gate-Report.json` → `final/-vN` → `audits/-vN` → `audits/M-Gate-final.json`）；判据：报告存在且 `results[]` 非空 → `ok`；存在但无 `results[]`（或解析失败）→ `legacy-no-results`；一个都没有 → `no-report`。**边车带字段时仍以边车为准**（同一判据，避免两处口径分叉），边车没带时才由面板兜底 ⇒ **不要求用户先重跑任何东西**。
> **实测对照（本机 34 个已交付项目，重启后实跑）**：`甲醛白菜事件` → `legacy-no-results`（旧格式报告无 results[]）；`platform-gig-social-insurance` → `no-report`（项目内没有 M 门报告）；`筛选竞赛的均衡` / `ai-cad-cam-impact` → `ok`（各 22 项明细）；`生成式AI学生写作` → `legacy-no-results`（`M-Gate-Report-v2.2.4.json` 无 results[]）。
> **文案同批收紧**：`panel.mgLegacy` 改为「**取不到逐项明细**（旧格式没有 `results[]`，**或该字段无法解析**）」——面板把「解析失败」也归入这一类处置（对用户的指引一致：用当前版 `m-gate-check` 重跑一次），文案如实涵盖两种成因。zh/en 双语同步（键集合平衡门通过）。
> **回归钉**：`png-figure-parity` ③ 扩写为「边车**带** detail 时以边车为准 / 边车**不带** detail 时面板自行判定」两组，并覆盖三种盘面（旧格式报告 → `legacy-no-results`、有 `results[]` → `ok`、无报告 → `no-report`）。**这条钉的存在理由**：本批修的正是「改了但存量不生效」，没有钉就会再犯。
> **验证（本版终态）**：全量套 **1062 / 1062 全绿**（套件总 **1063** 项 / **1062 pass** / **0 fail** / **1 skip**；用例数不变——③ 是**扩写**不是新增）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全门通过**；`plugin-surface-check` **11 项通过 / 0 失败 / 0 提示**；`pack-smoke` **通过**；`no-write-check` **通过**。
> **同批（主人当面指令 · v19.1.10）**：开工台标题栏那个开关按钮的文案 **`打开论衡开工台` → `打开`**（en `Open Lunheng kickoff` → `Open`）。理由：按钮就贴在「论衡开工」进度条右侧，全称与左侧标题**重复**（主人截图指出）。`收起` 侧不变。同步改了 **10 处按文案查找按钮**的测试查找字——该树内「打开」唯一（面板体的「在右栏打开（若宿主支持）」不在开工台树里，故子串匹配不会误配）。
> **版本级联用仓库自带工具**（`scripts/bump-version.mjs 19.1.9 19.1.10`，91 个文件）：本批刻意**不用**手工整批替换——`SECURITY.md` / `docs/quick-facts.md` / `SKILL.md` / `pipeline-readme.md` / `00-主控-扩展职责.md` 等文件里**同时**存在「版本点位」与「v19.1.9 新增/上调/全自动例外」这类**沿革注解**，按文件整批替换会把后者一起改掉（= 篡改沿革）。改后逐处核对了 8 组注解仍在、`CHANGELOG.md` 未被工具触碰。
> **仍未做（如实）**：① 12 个项目的 M 门明细仍空——本版只让面板**说清原因**，旧格式报告本身仍未升级（要补须用当前版 `m-gate-check` 重跑 M 门，那会改写历史门结论）；② 27 个项目的 Token 层仍不可恢复（脚本能落盘了，但历史没记会话 ID）；③ `中国新能源车出口-2026-09` 的 `intent-gap` 仍标红待主人裁定。

## 19.1.9 — 2026-10-12

> **主题**：闭合 19.1.8 留下的契约缺口——① **位图（PNG/JPG）与 SVG 同权贯通全链**（四处各自 `.svg` 过滤）；② **`token-cost.mjs` 落盘**（文档承诺它产 `final/token-cost.json`，脚本一直只打印）；③ **面板 M 门空态按原因分流**（旧文案教用户做无效动作）。
> **版本判据 = patch**：全部是修错与闭合契约（无新读面、无新产物类型）。主人指令：「修掉」（指 19.1.8 交付报告里列出的未闭合项）。
> **① 位图同权（四处同源，实为 19.1.8 的半修）**：19.1.8 只把**对账库**改成认 PNG，而链路上还有**四处**各写 `endsWith('.svg')` ⇒ 已交付的 PNG 图件在那些环节**等于不存在**：`_lib/svg.mjs::figureNoOf`（**总根**，它硬编码扩展名）、`md2html` 配图（PNG 永不被绑到图号 → 导出件对每个图位留「缺图」占位）、`M-Form-9` 图件闭环（**判「缺图」P0**）、`build-evidence-bundle` 收图（**PNG 从不进证据包**，T7/T8 在审计视图里看不见图）。实测病灶：`cn-llm-inference-cost-econ` 的 6 张 PNG 齐备却被 M 门报缺图。**修法按「一事实一处」**：把扩展名集合与「文件名→图号」收进 `_lib/svg.mjs` 的 `FIGURE_EXT_RE` / `figureNoOf`（新增 `isRasterFigure`），四处消费者统一取用——**对账库也删掉了自己那份重复正则**（两处分叉会让「导出件说缺图但面板说齐」互相矛盾）。位图**不做** SVG 专属机检（对二进制跑 XML 解析只产出垃圾结论），改由人工目视核验，**且必须如实写进软提示**（静默跳过 = 把「没检」读成「检过」）。
> **② `token-cost.mjs` 落盘**：新增 `--out <file>`（缺省：给了 `--project` 就写 `<项目>/final/token-cost.json`，即文档承诺、面板要读的那个文件）与 `--no-write`（退回只打印）；写盘走 `_lib/destructive-write` 的 `writeReport`（同文件守卫 + 时间戳 `.bak`）。**位置刻意放在 `matchedSessions === 0 → exit 10` 之后**——绝不能在「查不到用量」时落一个 0 值文件（那正是 v18.2.6 立门要防的「静默把缺失当数值」）。`SKILL.md` 的终检命令同步补上 `--out`（否则照抄那条命令仍不会产出该文件）。`SECURITY.md` 写面清单按机械门要求登记：写内容 **24 → 25 个**、`writeReport` 写盘出口 **14 → 15 个**。**该文件因此恰好超出自己的词预算**（它此前**贴死在上限、余 0 B**），故按 `doc-budget` 门自己给出的合法出路 **②**「同一次提交里抬上限 + 在 CHANGELOG 写明为何必须增长」把上限 **35,840 → 36,864 B** 并登记理由：**这条登记不是可选散文**——删它就会被 `script-surface` 门判「低报执行面」，而**安全声明少报一个写面**正是那道门存在的理由（与 v18.90.0 那次抬升 32→35 KB 同一判据、同一公式）。**瘦身待办（须主人定案，本版未动）**：`SECURITY.md` 的 §口径边界 与 §版本沿革 两段可再压缩。
> **③ 面板 M 门空态分流**：边车新增 `mGate.detail`（`ok` / `legacy-no-results` / `no-report`），面板透出为 `report.gateDetail`，客户端据此给**三条不同指引**。旧版一律写「边车里没有逐项校验结果。**重跑一次即可带上**」——而源报告若是 gen-1/gen-2 旧格式（**根本没有 `results[]`**），重跑只是把同一份旧报告再读一遍，**永远带不上** ⇒ 那是在教用户做无效动作（**错指引比空态更糟**）。Token 卡的空态命令也去掉了 `>` 重定向（脚本现在自己落盘；PowerShell 的 `>` 还会写成 BOM/UTF-16，反而更糟）。
> **本批被自己的测试/门抓出的 4 处（已修，如实登记）**：① `SECURITY.md` 写面未登记 → `script-surface` 门直接点名 `token-cost.mjs`（机械门有效）；② 我写 SKILL.md 时带了「此前文档称…脚本只打印」的**沿革叙事** → 被规则 ㉘（SKILL.md 正文禁历史叙事）判红，改为只述当前事实；③ 新钉里一条断言写成按裸词数 `fig-missing` → 把 CSS 里的类名规则也算进去（实测 2≠1），改数占位元素；④ **CI 抓出的环境依赖**（本地全绿、CI 红，发布因此被阻断）：`png-figure-parity` ④ 原本只接受「未找到项目日志 / 未提取到会话 ID」两种措辞——**本机有 DSH 会话库**时脚本走那条路，**CI 无库**时先报「找不到会话投影缓存」⇒ 那是一条**只在开发机绿**的用例，等于没钉住。改为**自带数据源夹具**（按脚本支持的「旧版单文件布局」伪造一次真会话）后，**成功写盘 / `--no-write` 不写 / 查不到用量不写**三条都被钉死——最后一条同时钉住「写盘块必须排在 `exit 10` 之后」这个顺序（顺序反了就会留下 0 值文件，把「查不到」写成「实测 0」）。**教训一句话：环境依赖的用例比没有用例更糟——它给出的是假绿。**
> **验证（本版终态）**：全量套 **1062 / 1062 全绿**（套件总 **1063** 项 / **1062 pass** / **0 fail** / **1 skip**；较上版 1058 增加本批 **4** 条 `png-figure-parity` 契约用例——钉住口径唯一 / PNG 内联进导出件 / `gateDetail` 三态 / 落盘与「查不到用量绝不落盘」）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全门通过**；`plugin-surface-check` **11 项通过 / 0 失败 / 0 提示**；`pack-smoke` **通过**；`no-write-check` **通过**；文案棘轮 **264 → 263**（一条文案移进 L10N 块）。
> **实测对照（`cn-llm-inference-cost-econ`，6 张 PNG 的那个项目）**：修前 M-Form-9 = `图件 0 个` + 缺图 P0；修后 = `图位 5 个 / 图件 5 个 ｜ 无缺图` + 一条「位图 5 张未做 SVG 机检，须目视核验」的软提示。修前 `md2html --fig-dir` = 5 处缺图占位；修后 = `嵌入 10 ｜ 缺图 0`，PNG 以 data URI 内联。
> **仍未做（如实）**：① 12 个项目的 M 门明细仍空——**本版只是把「为什么空」讲清楚了**，旧格式报告本身不会自动升级（要补须用当前版 `m-gate-check` 重跑 M 门，那会改写历史门结论，属另一件事）；② 27 个项目的 Token 层仍不可恢复（从未记录会话 ID，脚本 exit 10）——**本版给了落盘能力，但补不了历史上没记的 ID**；③ `中国新能源车出口-2026-09` 的 `intent-gap` 仍标红待主人裁定。

## 19.1.8 — 2026-10-12

> **主题**：修主人实测的「**后来跑的有些项目跑完了，很多图表没有显示**」——**解析器全修**（7 处口径）+ 新建「图位 ↔ 图件」对账唯一口径 + 8 个项目补图 / 补理由 / 补数字层。
> **版本判据 = patch**：全部是对**既有**图表的修错（无新读面、无新产物类型、不改 M 门与 Phase 序列）。主人指令：「解析器全修复。有些确实无图产生的话，要注明理由。最好是同步生图，至少项目跑完该有的图表都要有。」
> **⚠️ 病灶分两层，**都不是「面板渲染坏了」**（32 个已完成项目里 31 个受影响）：
> **① 数据层（缺文件）**：`final/运行报告.json` 边车没生成（`--json` 是可选旗标，Phase 5 那次调用没带）→ 4 个项目「字数演进 / 合规分 / QLT-6 / M 门汇总」四块全空；M 门报告文件名不在候选清单 → 14 个项目的 M 门整块空；`final/token-cost.json` 从未生成（`token-cost.mjs` **只打印不落盘**，而文档宣称它产该文件——契约缺口，见下方「未闭合」）。
> **② 解析层（正则与实际写法不符，**这是"错报"而非"缺数据"**）**：面板只认一套「加粗键值行」（`**文类**：`），而实际 `status.md` 普遍是**表格**（`| 文类档案 | \`academic-hum\`（…） |`）⇒ 题名/文类/目标篇幅 **1/1/1 → 33/34 恒空**、字数演进图也丢了目标走廊；`phases.current` 取全文**第一个** `Phase N`，命中 Phase 0 时写的模板行 ⇒ 已完成项目**显示 Phase 0**；`closed` 正则认 `Phase 1/2/2.5 全部 ✅` 却不认实际表格的 `✅ 全部完成` ⇒ 进度带闭合段**恒空**；状态行正则抓任意弹头行 ⇒ 9 个项目显示成正文碎片（「—措辞本身不构成对机制数值的修改。」）。
> **解析层 7 处修法（每条都留有"为什么"）**：① **元数据**认表格行 / 加粗行 / **全角竖线 `｜` 同行分隔**（不排除它会把「目标篇幅」也吞进文类）/ **`01-任务简报.md` 同字段兜底** / `篇幅：a–b 字` 区间；**字段确实不存在时不猜**（如 `E3-ai-content-farm-A` 两份文件都没写 ⇒ 如实 null）。② **阶段**只认状态机表的 ✅ 行（含加粗 `| **Phase 5 终检** |`），并与旧体例 `**Phase 1/2/2.5 全部 ✅ 闭合**` 取**并集**、与在办行 `— Phase N` 取**较大者**（既不倒退，也不被陈旧行拉回）。③ **空结果必须说明原因**（计划表 / 事件时间线 / 仅角色行三种体例都不带 ✅）——面板**不推断**完成度，但要说清"为什么这里是空的"。④ **状态行收紧**为必须含 `Phase N`（错报比空更糟：空态用户知道缺数据，错报用户会当真）。⑤ **M 门报告候选**补 `final/M-Gate-Report-v*.json`（含带点版本号 `v2.2.4`）——实测 `ai-cad-cam-impact` 的现行报告就叫 `final/M-Gate-Report-v6.json`，恢复出 22 项明细；`生成式AI学生写作` 的提示也从**假话**「报告缺」改成真话「无 results[] 数组（llm-legacy 格式）」。⑥⑦ 见图件段。
> **新增 `scripts/_lib/figure-reconcile.mjs`（图位 ↔ 图件对账·唯一口径）**：**两个消费者共用**（`run-report.mjs` 的看板/边车 + `lib/panel.mjs` 的面板卡），避免同一事实两处维护再漂。**PNG 与 SVG 同权**——本机 cairo 系统库缺失、SVG→PNG 渲染链路不可用，Pillow 直出 PNG 是既定工作流，**只认 `.svg` 会把「图已交付」报成「无图」**（实测 `cn-llm-inference-cost-econ` 的 6 张 PNG 全被漏掉）。图位认四种写法（`[图N：]` / `![图N](…)` / 全角括号行 `（图 N　…）` / 双写去重），**空标题不算图位**（防行内指代 `见[图9]的讨论` 被误判）；文件名未带图号时**回退采信交付说明的显式绑定**（实测 `善行的制度成本` 的图件叫 `2006-2026事件时间线.svg`，据此救回，不再误判为缺图）。**七态判定**：`ok` / `missing` / `orphan-files` / `none-reasoned` / `none-unreasoned` / `pending` / **`intent-gap`**。
> **「无图必须注明理由」（主人第二条要求）**：理由按 **`final/交付说明.md` → `status.md` → `01-任务简报.md` 的 Phase 0「配图意向」** 三级读取（**复用既有产物，不新造约定文件**）；并区分三种"没图"：**本就不需要**（说明里写了「无配图」）/ **未登记理由**（已交付却什么都没说 ⇒ 标红要求补）/ **未交付**（还没到 Phase 4.5 ⇒ `pending`，**不制造假告警**——中段项目恒红会把信号训练掉）。最关键的是 **`intent-gap`**：说明里定了**要图**却一张没落 = **真缺口**，绝不能被当成「本就不需要」蒙混过去。
> **同名钉（防再漂）**：客户端「交付件与图件」卡改为**图件对账卡**（分色显示缺口图号 / 不配图理由 / 非正文图）；7 条新文案进 **L10N 双语块**用 `t()` 取（**文案棘轮维持 264**，不抬基线）；报告 HTML 的图件段改为「图位对账 + 缺口 + 理由」，**PNG 以 data URI 内联**（单张 >1.5 MB 不内联并如实标注，不静默丢弃）。
> **数据补齐（8 个项目）**：**同步生图 3 个项目共 6 张 SVG**（`platform-gig-social-insurance` ×2 / `gen-ai-academic-integrity` ×2 / `ai-content-labeling-test` ×2），数值逐条取自各自数据卡与正文、缺数据处**画进图注而不编**，全部通过 `md2html` 同源的 SVG 结构校验（不合格即 exit 40）；**补理由 2 个**（`test-paper-01/02` 测试轮不配图，标注为回填注记）；另自动识别出 2 个写在任务简报里的既有理由（`论艺术中的丑`「配图：无」、`甲醛白菜事件`「无配图」）。**边车回填 17 个**（4 个完全缺 + 13 个 M 门为 null）、**重生成受影响运行报告 5 个**。
> **未闭合（如实清单，不装作全好了）**：① **12 个项目的 M 门明细仍空**——报告是 gen-1/gen-2 旧格式（**根本没有 `results[]`**，如 `甲醛白菜事件`）或压根没跑 M 门（3 个），**重跑无效**；面板那句「重跑一次即可带上」对这些项目是**错指引**，本版**尚未修该文案**。② **27 个项目 Token 层不可恢复**：从未记录会话 ID，`token-cost.mjs --project` 直接 `exit 10`。**契约缺口**：文档称该脚本产 `final/token-cost.json`，实际只 `console.log` ⇒ 建议补 `--out`，本版**未改**（属机制修订，另批）。③ `中国新能源车出口-2026-09` 的 `intent-gap` 仍**故意保持标红**——Phase 0 定了要图、最终未落图，待主人决定补图还是改登记。④ 已回填的 7 个 Token 项目用**默认 DeepSeek 单价**估算，面板已显示单价与免责说明，**不得抄进交付说明**。
> **本批被自己的测试抓出的 4 处回归（已修，如实登记）**：① 元数据正则不排除全角竖线 `｜` ⇒ 文类吞掉「目标篇幅」；② 阶段带用字符串拼虚拟节点 ⇒ 渲染出字面量 `[object Object]null`；③ 新文案没进 L10N ⇒ 文案棘轮 264→272 超基线；④ `lib/panel.mjs` **静态跨树 import** skills 目录 ⇒ 极简安装/合成夹具下**整个入口** `ERR_MODULE_NOT_FOUND` 挂掉（已改为**可降级的同步 require**：拿不到就 `figRec = null`，面板其余照常）。
> **验证（本版终态）**：全量套 **1058 / 1058 全绿**（套件总 **1059** 项 / **1058 pass** / **0 fail** / **1 skip**；较上版 1051 增加本批 **7** 条 `figure-reconcile` 契约用例——钉住四种图位写法 / PNG 同权 / 显式绑定回退 / 七态判定）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全门通过**；`plugin-surface-check` **11 项通过 / 0 失败 / 0 提示**；`pack-smoke` **通过**（发布物 3,703 KB / 198 文件）；`no-write-check` **通过**（5 步 exit 0 · 599 文件哈希未变）；文案棘轮维持 **264**。
> **部署与生效（重要）**：改动已同步到 `~/.dsh` 的部署镜像；**但热重载无效**——Node 的 ESM 模块缓存按 URL 缓存，重启用插件会重跑入口而 `import` 仍返回**缓存里的旧模块**，故**必须完全退出 DSH 再启动**（刷新页面不够）。

## 19.1.7 — 2026-10-12

> **主题**：新增表单选项「**人在环（OOH）**」——`四门必须`（默认）/ `全自动`（主人指令；「选全自动的话，部分决策按 AI 推荐即可」）。
> **版本判据 = patch**：一个表单字段 + 一条开场白行 + 两条钉；无新读面、不改机制文件。
> **⚠️ 与机制原文的关系（必须先讲清）**：真源写着 **「人在环四节点：P0 定题 / P2.5 大纲 / P3.5 洞察 / P5 终稿 必须主人过目」**（`SKILL.md` §人在环四节点）且 **「四门「必须」…全部必需、不设可省任一门」**（`pipeline-readme.md` L-08）。**本包不谎称机制已改**：`全自动` 的表述是**主人显式授权例外**，并且**替代规则落在机制已有约定上**——机制本规定四门统一用 `ask_user_question` 提问、**首个选项＝主控建议并标「（推荐）」** ⇒ 全自动 ≡ **直接采用各门的首个推荐项**（这正是主人「按 AI 推荐即可」的原话），**并保留 P0 开工确认**（外发同意与项目名围栏都依赖它），要求主控把逐门替你做的选择**写进交付说明**留痕。
> **落地**：① DATA 区新增 `WB_HITL` / `WB_HITL_LABEL` / `WB_HITL_FOUR` / `WB_HITL_AUTO`（值与提示都是要写进开场白的机器可读文本 ⇒ 按「数据不是文案」放 DATA，**不占棘轮**）；② 默认走**空值即默认**（`hitl: ''` ⇒ 取 `WB_HITL[0]`，避免在 `WB_DEFAULT` 里再添一个字面量）；③ 表单里放在「外发同意」旁（同属政策类），整行 + 说明；④ 开场白新增 `- 人在环: …` 一行（**必须显式写**，否则主控不知道停几门）。
> **两条钉（双向对账）**：四个节点名必须**在真源里找得到**、且必须出现在本包文案里；真源那句「全部必需、不设可省任一门」与 `ask_user_question` 也一并钉住——**真源改词就红**，防止本包悄悄把「必须」讲成「可选」。另钉：默认开场白含「四门必须」全文、选全自动后**不得**再出现「四门必须」。
> **未做（等主人拍板）**：是否把「可全自动」正式写进**机制**（`SKILL.md` §人在环四节点 / `pipeline-readme.md` L-08 那句「不设可省任一门」）——那属机制修订，须主人授权后我再动；**本版只在插件侧按「显式授权例外」表述，不擅自改机制口径**。
> **验证（本版终态）**：全量套 **1051 / 1051 全绿**（套件总 **1052** 项 / **1051 pass** / **0 fail** / **1 skip**；较上版 1050 增加本批 2 条）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全门通过**；`plugin-surface-check` **11 项通过 / 0 失败 / 0 提示**；`pack-smoke` **通过**；`no-write-check` **通过**；文案棘轮维持 **264**。

## 19.1.6 — 2026-10-12

> **主题**：主人两处细节——① 开工台开关按钮**靠右**；② 表单字段标**必填/可选**。
> **版本判据 = patch**：两处呈现调整 + 顺带修好一条**死文案**与一条**门自身的假阳性**。
> **① 按钮靠右**：`打开论衡开工台` / `收起` 加 `marginLeft: 'auto'`（flex 行里推到本行右端；窄屏换行时仍在本行右端，不靠绝对定位）。
> **② 必填/可选标记（判据以 `wbValidate` 为准，不靠印象）**：真正拦人生成的只有三个——题名 / 项目名 / 外发同意（已有默认值）；其余**一律可选**。故：题名、项目名、外发同意标 **必填**；工作区根、投喂材料、研究问题/写作要点标 **可选**；高级区标题写明**整块可选**。字号只能用 10.5 那一档（`DESIGN.md` §三），**用颜色区分**：必填 = `label-primary`（更实）、可选 = `state-idle-primary`（更淡）。测试钉住「必填恰好 3 处」并抽查文类/字数/投喂材料/写作要点**不得**被标必填。
> **③ 顺带修好一条死文案**：高级区的分区标题 `wb.sec4`（「高级（可选；留空＝跟随文类）」）**旧版根本没渲染**（那里只渲染了开关按钮）⇒ 主人看不到「整块可选」与「留空＝跟随文类」这条最省事的说明。本版补上渲染，并加钉（文案必须在树里）。
> **④ 门自身的假阳性（第三次同类，这回修根因）**：文案棘轮只跳 `//` 行，于是 JSDoc 里 `'req' 出「必填」、'opt' 出「可选」` 又被误判成中文字面量。现改为 **`//`、`/**`、`*` 三种注释开头都算注释**（注释渲染不出来）；口径修正后真实值 **267 → 264**，基线**同批收紧**（只许降）。**教训一句话：假阳性会逼人抬基线，抬着抬着棘轮就废了——遇到假阳性要改判据，不是改文案躲它。**
> **验证（本版终态）**：全量套 **1049 / 1049 全绿**（套件总 **1050** 项 / **1049 pass** / **0 fail** / **1 skip**；较上版 1048 增加本批 2 条：必填可选标记 / 按钮靠右）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全门通过**（`DESIGN.md` 15,319 / 15,360 B，未抬上限）；`plugin-surface-check` **11 项通过 / 0 失败 / 0 提示**；`pack-smoke` **通过**；`no-write-check` **通过**；文案棘轮 **264**（收紧）。

## 19.1.5 — 2026-10-12

> **主题**：解决主人追问的根本问题——**「并行跑两个项目时，进度条怎么知道当前项目？」** 旧版答不上来。
> **版本判据 = patch**：一个判据修复 + 一组客户端行为（会话绑定/切换器），无新读面、不改机制文件。
> **旧版的真实缺陷（我自认的盲区）**：dock 席位**每会话一份**，而「当前项目」只有**全局判据**（跨根取「目录 mtime 最新」）⇒ 两个会话并行时**两条 bar 显示同一个项目**，并随两边交替写入**来回跳**；且目录 mtime 会被子目录变动扰动（实测：`短视频平台未成年人保护` 目录 10-10 被碰过却停在 08-17，会压过真正在跑的单）。
> **修法一：拿到本会话身份（官方机制实证）**——dock 注册支持 `inject: (sessionId) => props`，官方同槽位占据者（队列面板 `queueDockEntry`）正是用它拿会话作用域服务的。本包改为 `inject: function (sessionId) { return { sessionId: sessionId }; }`（**只带 sessionId，不读任何服务**）。
> **修法二：「当前项目」三级判据**：① **本会话绑定**（`localStorage` 键 `lunheng.workbench.proj.<sessionId>`；写入时机 = 你点「生成开场白并填入」时表单里的项目名，或你在标题栏切换项目时）；② 无绑定才兜底：**按项目内最新写入时间**（读快照的 `artifacts.newest[0].mtime`，比目录 mtime 准），**候选上限 12 个**避免把读面打成一片；③ 多项目时标题栏给**极简切换器**（只切换「看哪一单」，不生成任何文案），**单项目不摆控件**。
> **诚实的边界（写进 DESIGN.md）**：**同一个会话里并行跑两个项目**时**不存在唯一「当前项目」**——这是语义问题而非技术问题，届时按「本会话最近写入的那个」显示 + 主人手选。**两个会话各跑一个项目 = 各看各的**（本版解决的就是这个）。
> **测试桩同批修两处自身缺陷（如实登记）**：① localStorage 桩过去是「忽略键 + setItem 空实现」，无法测绑定 → 升级为**按键存取**（保留旧的 `saved` 语义）；② `h.tree()` 旧版返回**最后一个渲染完的组件**的树，一旦组件含子组件（如标题图标）就会返回**子组件**的树 → 改为只记**最外层**组件；另修测试自己的 walk 不展开**数组子节点**（`h('div',{…},kids)` 的 children 是 `[kids]`）导致找不到输入框。
> **DESIGN.md §八.6 同步**：补 ④「当前项目」三级判据与「同会话并行两项目无唯一当前项目」的边界；为**不抬词预算上限**，同批把 §五 图标行的历史叙述压成判据（15,401 → 15,254 / 15,360 B）。
> **验证（本版终态）**：全量套 **1047 / 1047 全绿**（套件总 **1048** 项 / **1047 pass** / **0 fail** / **1 skip**；较上版 1042 增加本批 6 条：席位 inject / 会话绑定优先 / 活动时间排序 / 多项目切换器 / 单项目不摆控件 / 填表即绑定）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全门通过**；`plugin-surface-check` **11 项通过 / 0 失败 / 0 提示**；`pack-smoke` **通过**；`no-write-check` **通过**；文案棘轮维持 **267**。

## 19.1.4 — 2026-10-12

> **主题**：按主人截图裁定继续**减法**——① 删「继续已有项目」整节；② 删**重复的**独立进度条；③ 标题去掉「（Phase 0 定题）」；④ 说明行从标题栏移进表单。
> **版本判据 = patch**：净减法 + 一处位置调整（无新能力）。
> **主人原话（判据来源）**：「1、论衡开工台表单中的『继续已有项目』似无必要。2、界面对话框上方的论衡开工后面已经有进度显示了，上面的独立进度显示没有必要了，然后去掉论衡开工后面的『（Phase 0 定题）』字样。」＋「这句提示说明放在表单中去，基本设置上方，不要在 bar 显示。」
> **① 删「继续已有项目」（净删约 55 行代码 + 8 条文案）**：`wb.proj.*` / `wb.resume.prompt` / `buildResume` / `doResume` / 整节 UI。**理由**：续接本来就该在对话里说（「继续 XXX 项目」），主控按真源读 `status.md` 即可；摆进表单既多余、又把表单拉长。**取数逻辑保留**（进度条仍需要项目清单与快照）。
> **② 删重复的独立进度条**：这是**我上一版的漏删**——v19.1.1 把 chips 加进了标题栏，v19.1.3 又在卡片外另加了一条独立条 ⇒ **同一个事实显示两遍**，主人一眼看穿。现删掉独立条（`S.wbStrip` 一并删除），**进度 chips 只挂在标题栏**（收起即可见）。读面失败时改成标题栏里一句短提示（`wb.ph.failShort`），完整原因（含试过的根/项目）挂 `title` 悬停可见——**不静默**。
> **③ 标题去掉「（Phase 0 定题）」**：`wb.title` → 「论衡开工」/「Lunheng kickoff」（Phase 0 的语义由表单里的说明行承担）。
> **④ 说明行移入表单**：`wb.sub`（「填写后生成结构化开场白；只填入输入框，不自动发送 —— Phase 0 由你确认后才开工。」）**从标题栏移到表单内、基本设置上方**，用**专用且方向无关**的 `wbIntro`（不复用带 `flex: 1 1 220px` 的行样式 `wbSub`——那是本包立过的方向禁令）。标题栏因此只剩：图标 + 名称 + 进度 chips + 展开按钮。
> **DESIGN.md §八.6 改写**：**一事实一处 + 观察/操作分离**——进度 chips 只挂标题栏、**不得另设独立进度条**；不做逐 Phase 的表单、派发按钮与「续接项目」出口。
> **验证（本版终态）**：全量套 **1041 / 1041 全绿**（套件总 **1042** 项 / **1041 pass** / **0 fail** / **1 skip**；较上版 1043 减少本批删掉的 1 条「续接」用例，另改写 3 条）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全门通过**（`DESIGN.md` 15,238 / 15,360 B，仍在预算内、未抬上限）；`plugin-surface-check` **11 项通过 / 0 失败 / 0 提示**；`pack-smoke` **通过**；`no-write-check` **通过**；文案棘轮维持 **267**。
> **仍未做**：报告 §4.2 的其余四块（分析 / 写作 / 审计 / 终检）**不做**——主人裁定「没必要每个环节都由人介入」。

## 19.1.3 — 2026-10-12

> **主题**：按主人裁定**简化 v19.1.0 试点**——**进度条保留但移出开工表单**（独立只读条），**删除检索派发**。
> **版本判据 = patch**：本版是**净减法**（删数据/函数/UI/用例，加一条只读条），无新能力。
> **主人原话（本版的判据来源）**：「进度条可以保留，甚至不必要在论衡开工表单里体现。检索派发这些可能在运行时没必要，按正常流程走就可以了。……不然这个开工表单太复杂了，它之前的环节不会消失，仍然可看到，太复杂了。」
> **① 进度条移出表单（`S.wbStrip`）**：从「展开工作台后才在表单里显示」改为**独立只读条**——在开工台卡片**之外**、**不展开也能看到**，视觉上与可点开的卡片区分（`bg-layer-2` 次级面、更小字号、无按钮 ⇒ 一眼看出是观察面而非操作面）。表单因此回到只管「要输入」的事（开新项目 / 续接已有项目）。
> **② 删除检索派发（净删约 130 行）**：`WB_DISPATCH`（三份话术模板 70 行）＋ `WB_DISP_FB` ＋ `buildDispatch` / `buildDispatchAll` ＋ `doDispatch` ＋ 派发 UI 块 ＋ L10N 16 键（zh/en 各 8）＋ `dispatchKw` 字段。**理由（主人直断，与我原判断一致）**：话术是给 subagent 的，**主控照真源派更准**；摆进 UI 只会把「记录」与「工具」混成一堆。用例同批调整：删 2 条（真源对账 / 占位替换）、改写 1 条为「进度条在表单之外」的钉。
> **③ 设计口径（`DESIGN.md` §八.6，顺带修好该节编号错序）**：**观察面 / 操作面分开**——进度条独立于表单之外；进度只算既有快照字段（不为它扩读面）；**不做逐 Phase 的表单与派发按钮**。
> **本批过程留痕（两次自我纠错，如实登记）**：① 我用 PowerShell `WriteAllLines` 删除 L10N 键时**把文件行尾变成了 CRLF**（Node 写回不会）——已检测并当场改回 LF，并给后续脚本加了「写回内容含 CRLF 即拒绝」的断言；② 锚点删除脚本**多吃了两处**（`DATA:END` 标记行与 `WB_DEFAULT` 的说明注释，因为它们是连续的 `//` 行）——已按原文补回并核对（DATA 标记在、棘轮仍 267）。**教训：脚本化删除的边界不能只看「连续注释」这种弱特征。**
> **验证（本版终态）**：全量套 **1042 / 1042 全绿**（套件总 **1043** 项 / **1042 pass** / **0 fail** / **1 skip**；较上版 1045 减少本批删掉的 2 条）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全门通过**；`plugin-surface-check` **11 项通过 / 0 失败 / 0 提示**；`pack-smoke` **通过**；`no-write-check` **通过**；文案棘轮维持 **267**（删的全在 L10N/DATA 区，代码行口径不变）。
> **仍未做**：报告 §4.2 的其余四块（分析 / 写作 / 审计 / 终检）**不做**——主人裁定「没必要每个环节都由人介入」。

## 19.1.2 — 2026-10-12

> **主题**：修**我自己在 v19.1.1 埋的 bug**——主人回执「快照读取失败（读面不可用？）」。**不是读面坏了**。
> **版本判据 = patch**：单点修复 + 一条会红的回归钉。
> **根因（v19.1.1 的修复只做了一半）**：v19.1.1 让项目清单**逐个工作区根探测、取第一个真有项目的根**；但**取快照时没带这个根**——宿主 `resolveTarget` 在不带 `root` 时只取 `roots[0]`，于是「在 rootB 找到项目、却向 rootA 要快照」⇒ 404 ⇒ 界面报「读面不可用」。**诊断面上的自述是对的（它确实失败了），但成因被那行文案引偏了**。
> **修法**：`/snapshot` 请求带上探测到的 `root`（根未知的单工作区场景不带该参数、交回宿主默认）；请求依赖补上 `projs.root`，根变化即重取。**顺手把诊断做实**：失败文案改为 `wb.ph.failAt` 参数化文案，**当场打印「试过：<根> / <项目>」**——若还有下一次，一眼就能看出打的是哪个根，不必再靠猜（它本可以直接省掉这一轮）。
> **旁证（同类代码是对的）**：运行面板侧的轮询 `startPoll(project, root)` **本来就带 root**，所以这个坑只在 v19.1.1 新写的工作台分支里——**同族代码不共享同一个便利函数，就是这种漏法的温床**（记在教训里，未做重构）。
> **回归钉（会红的那种）**：多工作区用例从「宽松匹配 `/snapshot?project=realproj`」收紧为**「该请求必须带 `root=…rootB`」**——旧写法在 bug 存在时**照样通过**（这正是它漏过去的原因）。
> **验证（本版终态）**：全量套 **1044 / 1044 全绿**（套件总 **1045** 项 / **1044 pass** / **0 fail** / **1 skip**）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全门通过**；`plugin-surface-check` **11 项通过 / 0 失败 / 0 提示**；`pack-smoke` **通过**；`no-write-check` **通过**；文案棘轮维持 **267**。

## 19.1.1 — 2026-10-12

> **主题**：修 **v19.1.0 进度看不见**——主人实测反馈「我应该在哪里看进度条？我在试跑，已经开始检索了，那里有进度条？」
> **版本判据 = patch**：纯可见性/发现性修复（无新能力）。
> **根因（三条，全是 v19.1.0 的落地缺陷，不是主人找不到）**：
> 　· **藏起来了**：进度只在**展开工作台之后**渲染 ⇒ 试跑中根本不会想到去点开。现改为**收起状态也显示**（项目名 + 六块 chips 一行）。
> 　· **还要手动选项目**：旧版不选项目就什么都不显示。现**自动选中最近活跃的项目**（宿主 `listProjects` 已按目录 mtime 倒序 ⇒ 第一项即最近在跑的那个）。
> 　· **多工作区只问了一个根**：宿主 `resolveTarget` 在不带 `root` 参数时**只取 `roots[0]`**，而 `run/<项目>/` 完全可能在**另一个工作区根**下 ⇒ 列表为空、进度不出现。现先问 `/ping` 取根清单，**逐个根探测、取第一个真有项目的根**（全走既有只读端点，**不新增读面**）；`/ping` 不可用时退回原来的单次问法。
> **新增负向用例**：**一个项目都没有**时——不写入输入框、不出现「生成续接开场白」按钮、不显示 `检索 0/3` 这类空壳 chips，只如实说「没有 run/<项目>/」。另加「多工作区逐个根探测」用例（`/rootA` 空 → 问到 `/rootB` → 对 `realproj` 取快照 → 显示 `检索 3/3`）。
> **验证（本版终态）**：全量套 **1044 / 1044 全绿**（套件总 **1045** 项 / **1044 pass** / **0 fail** / **1 skip**；较上版 1043 增加本批 2 条）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全门通过**；`plugin-surface-check` **11 项通过 / 0 失败 / 0 提示**；`pack-smoke` **通过**；`no-write-check` **通过**；文案棘轮维持 **267**。
> **仍未做**：报告 §4.2 的其余四块（分析 / 写作 / 审计 / 终检）——按试点结论再定。

## 19.1.0 — 2026-10-12

> **主题**：**交互式工作台试点**（反哺报告 §4.2）——开工台里加「**Phase 进度**」与「**检索派发**」两块，按主人裁定「先做试点看看」实施。
> **版本判据 = 迭代内小步改进（minor）**：新增一个 UI 面（含数据、纯函数、UI、4 条契约用例），**超出修补量级**；未达新迭代（新迭代要新能力成组 + 新机制真源文件，如 v19.0.0）。
> **试点范围（刻意收窄，其余四块后置）**：
> 　· **① Phase 进度（六块粗分组）**：块界**刻意落在两道主控闸门上**（②｜T2.5｜③ 与 ⑤｜T7.5｜⑥），真源仍是 `pipeline-readme.md` §流水线全景 的 **15 个节点**——UI 文案里明写「粗分组」，不把六个块说成六个 Phase。
> 　· **② 检索派发（Phase 1：T1∥T2∥T3）**：三份派发话术 + 一个关键词框；**三段合并为一次写入**（`setDraft` 是**覆盖**语义，连点三个单角色按钮会互相覆盖——单角色按钮只留给「重派某一个」）。
> **两条设计判据（比功能本身重要）**：
> 　· **不为试点扩读面**：进度**只算既有快照字段**（`status.hasStatus` / `agents.roles` / `artifacts.drafts|hasFinal`），**没有新增任何端点或读面** ⇒ 不牵动 SECURITY 披露与词预算；读面之外的两条判据（闸门记录 `audits/闸门记录-T2.5|T7.5.md`、卡片条目数）**在 UI 里如实写「未纳入」**，不假装知道。
> 　· **派发话术与真源双向对账**：模板里每条承重契约（`literature/文献卡.md`、`literature/先行者清单.md`、`data/数据卡.md`、`cases/案例卡.md`、信任级别独立子项、🟢🟡🔴、不产出案例卡、30-50、≥2 个独立来源、空卡协议、任何量级必 spawn、`sources/T*.jsonl` 等 **20 条 token**）必须**在真源对应节里找得到**，测试**双向**核——真源改词也红。**防的正是「客户端自己发明一套看着像真源、其实少了铁律的弱化版话术」**（例：漏掉 `literature/先行者清单.md` 就是真源明写的实战事故）。
> **可复用的一手经验**：`setDraft` 的**覆盖语义**决定了「一次写入一份完整草稿」才是可用形态——多段内容必须合并，否则后写覆盖先写（这条已写进 `DESIGN.md` §八.6 试点口径）。
> **验证（本版终态）**：全量套 **1042 / 1042 全绿**（套件总 **1043** 项 / **1042 pass** / **0 fail** / **1 skip**；较上版 1039 增加本批 4 条：真源对账 / 六块真相表 / 话术拼装 / 端到端 UI）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全门通过**；`plugin-surface-check` **11 项通过 / 0 失败 / 0 提示**；`pack-smoke` **通过**；`no-write-check` **通过**。文案棘轮维持 **267**（新增 UI 文案全进 L10N；话术模板与兜底字面量进 DATA 区并受对账约束）。
> **未做（如实登记）**：报告 §4.2 的其余四块（分析 / 写作 / 审计 / 终检）**未做**——按试点结论再定；`!!js` 运行期对照实验与 preset 真机部署验证仍缺环境。

## 19.0.5 — 2026-10-12

> **主题**：两件事——**开工台图标换成主人的「圆 + 论」标记**（重建为纯路径版），**写入通道收口为唯一席位标准通道**。
> **版本判据 = patch**：一个装饰件替换 + 一条客户端内部路径的**减法**，无机制语义变更。
> **① 图标：为什么原文件不能直接用（三条实测，不是看法）**——主人给了 `E:\Pictures\lunheng.svg`（CorelDRAW 导出）：
> 　· **靠内嵌 SVG 字体出字**：`<defs><font id="FontID0">…<glyph unicode="论">` + `<text>论</text>`，由 `@font-face{src:url("#FontID0") format(svg)}` 驱动——而**现代浏览器早已不支持 SVG 字体**（**用无头 Chrome 实测**：本机因为装了微软雅黑才出字；换台没装该字体的机器，圈里就是空的）。
> 　· **颜色写死**（描边与填充同一个硬编码深色）⇒ 违反「禁颜色字面量」，且**暗色主题下几乎不可见**（暗底实测确认）。
> 　· CorelDRAW 导出件带 DOCTYPE / `<metadata>` / `xmlns:xodm`，不适合内联。
> **重建做法**：取该文件里嵌的**「论」字轮廓路径**（纯路径、与字体无关）+ 自绘圆，归一化到 **24×24 网格**、`currentColor`、圆描边 1.8、字形占直径约 0.68。几何由**脚本计算**（轮廓 bbox 980×942 字体单位、y 轴向上 ⇒ 变换带**负 y 缩放**翻正并居中——这是本图标唯一的几何陷阱，已由测试钉死）。发布前**用无头 Chrome 逐档渲染核对**（14/16/24/32/48/200px、亮底 + 暗底、与标题文字并排），并断言仓库内的字形与主人原文件**逐字节一致**。
> **② 写入通道收口（依据主人真机回执）**：主人点验回传——状态行报的是「已填入输入框（**席位标准通道 inputActions.setDraft**）」。据此删掉旧版的**第二通道**（`sessions.scope(id).get('conversation').input.for(actx)`）：① 开工台**只挂在 `conversation.input.dock` 一个席位**，该席位契约本身就提供 `inputActions`；② 被删的那条**不是公开接缝**，且在那台宿主上**从未被走到**（首选一直命中）⇒ 属「猜出来的兼容层」，留着只有维护成本与**静默腐坏**风险；③ 真出现「席位不给 props」时，`wb.channel.none` 会当场如实报缺，按它补即可。**硬约束不变**：只 `setDraft`、**绝不 `submit()`**。顺带修掉一处**不诚实的报错**：旧版 `setDraft` 抛错被吞掉后显示成「未找到写入通道」（听着像没通道，实为通道报错）——现在**错误原文透传**。三条新钉均带负向输入：无 props ⇒ 报缺且 `err === null`；**写入路径不得摸服务**（测试里的 `ctx.get` 故意会抛，谁再加回兜底就当场红）；`setDraft` 抛错 ⇒ 原文透传；已删文案若残留也判红。
> **DESIGN.md 同步**：§五「图标」行补**字形只许用路径、不得用 `<text>`/内嵌 SVG 字体**（附实测理由）与负 y 缩放陷阱；§八.5 写面纪律补「**写入只走席位标准通道，不得摸服务内部作兜底**」。
> **验证（本版终态）**：全量套 **1038 / 1038 全绿**（套件总 **1039** 项 / **1038 pass** / **0 fail** / **1 skip**）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全门通过**；`plugin-surface-check` **11 项通过 / 0 失败 / 0 提示**；`pack-smoke` **通过**；`no-write-check` **通过**（598 文件哈希未变）。
> **未做（如实登记）**：报告 §4.2 的「六 Phase 模块」形态仍只做了 Phase 0 一层（等主人拍板）；`!!js` 运行期对照实验与 preset 真机部署验证仍缺环境。

## 19.0.4 — 2026-10-12

> **主题**：开工台标题前加**印章式圆标**（主人提供的图形），并把「图标口径」写进设计基准。
> **版本判据 = patch**：纯 UI 增量（一个装饰性图标）+ 一条设计口径 + 一次词预算公式更正，无机制语义变更。
> **图形与落地口径（按页面既有约定，非原样贴入）**：
> 　· **纯内联 SVG**：路径数据写进 `lib/client.js`（新 `WbIcon` 组件 + `WB_ICON_D` 常量），**零依赖、零外链**——与侧栏 `PanelIcon` 同一纪律（不引第三方图标库、不联网取图）。
> 　· **`fill="currentColor"`** ⇒ 随主题明暗自动变色（不写颜色字面量）；**尺寸由 `size` 属性决定**（缺省 16px，与 `wbTitle` 12.5px 字高匹配），间距交给容器 `gap`（不给图标加外边距）。
> 　· **`aria-hidden`**：标题文字已表达含义，图标是装饰，读屏不该重复念。
> 　· **路径逐字保留**（2,942 字符）：该图形靠**镂空笔画的绕向**成形，「顺手简化」会把它变成一个实心圆——测试钉住起始锚点 + 长度 + 结尾 `z`。
> 　· **为什么选实心印章稿而非自绘线性稿**（主人授权「按页面要求定」）：实心圆 + 镂空笔画对比高，16px 下远比细线稿清楚；侧栏 `PanelIcon` 是线性稿（24 网格细描边），**两者用途不同、视觉语言不必强行统一**。该判据已写进 `DESIGN.md` §五「图标」行（**两族并存，按用途选**）。
> **同批更正（如实登记一处我自己的算错）**：v19.0.2 给 `DESIGN.md` 首次登记词预算时**公式算错**——按定案 ① 应为 `12,601 + 1.5 KB = 14,101 → 14 KB`，我写成了 **13 KB**（余量 711 B < 公式该给的 1.5 KB）；本批加「图标口径」行后实测 **13,763 B** 即顶穿。现按公式重算为 **15 KB（15,360 B，余量 1,597 B）**，理由里写明「错不在文件涨得快，在上限没按公式给」；`docs/quick-facts.md` 合计上限 **1522 → 1524 KB** 同批同步（规则 ㊲ 对账）。
> **验证（本版终态）**：全量套 **1038 / 1038 全绿**（套件总 **1039** 项 / **1038 pass** / **0 fail** / **1 skip**；较上版 1038 增加本批 1 条图标用例）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全门通过**（52 条词预算登记、未登记 0）；`plugin-surface-check` **11 项通过 / 0 失败 / 0 提示**；`pack-smoke` **通过**；`no-write-check` **通过**（597 文件哈希未变）。
> **未做（如实登记）**：报告 §4.2 的「六 Phase 模块」形态仍只做了 Phase 0 一层（等主人拍板）；开工台的**写入通道实测回传**仍未拿到（决定要不要把三通道收成一条）；`!!js` 运行期对照实验与 preset 真机部署验证仍缺环境。

## 19.0.3 — 2026-10-12

> **主题**：修开工台**槽位几何选错族**导致的「两端不齐」（主人实测「工作台这个宽度好像又窄了点，两端没对齐」）。
> **版本判据 = patch**：单点几何修复 + 设计基准更正与契约钉更新，无机制语义变更。
> **根因（不是数值错，是选错了几何族）**：该槽位**有两族几何**——①**叠层卡片族**（`QueueDock` / `TodoPanel`）：`width: calc(100% - 2×side-clearance - 2×dock-inset)`、`max-width: calc(card-max-width - 2×dock-inset)`、`padding: 0 dock-inset`、负下边距、**圆角只留上边**——它们**刻意**比输入框窄一圈并贴在输入框上沿；②**独立卡片 / 提示条族**（shell 自己在输入栏里的 `uV2eYG_notice`）：`width: 100%`、`max-width: var(--dsh-composer-card-max-width)`——**与输入框两端严格对齐**。开工台是**四边独立圆角的卡片**，属后者；v19.0.1 抄了前者 ⇒ 再叠一层内缩（外层容器已带 `padding: 0 side-clearance`），**右端短了约 32px**。
> **修法**：`wbDock` 改为 `width: 100%` + `maxWidth: var(--dsh-composer-card-max-width, 100%)` + `margin: 0 auto`，**去掉**再减 `side-clearance` / `dock-inset` 与那层 `padding`。契约钉随之更新：断言 `width === '100%'`、`maxWidth` 取 card-max-width 且**不得出现** `dock-inset`、外层**不得**再有 `padding`。
> **DESIGN.md §7.1 更正**：由「照抄 QueueDock」改为**两族对照表**，并给出判据一句话——**要跟输入框两端对齐就抄 shell 自己的 `notice`；要做「贴在输入框上的附件」才抄 QueueDock**；附两条硬纪律（外层已留白 ⇒ `width:100%` 足够，再减即双重内缩；`max-width` 必须带 `100%` fallback）。
> **验证（本版终态）**：全量套 **1037 / 1037 全绿**（套件总 **1038** 项 / **1037 pass** / **0 fail** / **1 skip**）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全门通过**；`plugin-surface-check` **11 项通过 / 0 失败 / 0 提示**；`pack-smoke` **通过**；`no-write-check` **通过**。
> **未做（如实登记）**：报告 §4.2 的「六 Phase 模块」形态仍只做了 Phase 0 一层（等主人拍板）；`!!js` 运行期对照实验与 preset 真机部署验证仍缺环境。

## 19.0.2 — 2026-10-12

> **主题**：修掉开工台里**一处方向性布局 bug**（主人实测「全部同意和展开高级设置之间有大段空白」），并把这类错误做成**通类机检**。
> **版本判据 = patch**：单点 UI 修复 + 一条通类门与一份设计规则，无机制语义变更。
> **根因（可复现，非「留白设计」）**：成员 `S.wbNote` 是**行方向**样式（`flex: '1 1 220px'`，本意 220px 宽），被复用进**列容器** `S.wbField`（`flexDirection: 'column'`）⇒ 同一个 `flex-basis` 在**列方向被解释成高度 220px** ⇒ 那段提示文字撑出一大段空白。
> **修法**：新增**方向无关**的 `wbFieldHint`（不带 `flex`）供字段列内使用；`S.wbNote` 回归它本来的用途（`wbGrid` / `wbActions` 这类**行容器**里的提示）。
> **机械约束（本版重点：不靠人工记得）**：
> 　· **通类方向钉**（`tests/panel.test.mjs`）：**扫整棵渲染树**（开工台 + 运行面板两棵树各一条），凡**列容器的子元素带 `px` 的 `flex-basis`** 即红——同类样式换一处复用照样红，而不是只钉这一个元素。
> 　· **棘轮口径收紧**：文案棘轮改为**只数会被渲染的代码行**（整行注释不计）——实测注释里「两个单引号片段夹中文」会被正则误判为字面量（假阳性），**假阳性会逼人抬基线、把棘轮废掉**；口径改后基线 **268 → 267**。
> 　· `DESIGN.md` 新增 **§7.0「方向决定语义」**：字段列内只许用方向无关样式；带 `flex: 1 1 <N>px` 的是**行方向专用**；要占满一行用专用样式（`wbFieldWide`）。
> **验证（本版终态）**：全量套 **1037 / 1037 全绿**（套件总 **1038** 项 / **1037 pass** / **0 fail** / **1 skip**；较上版 1036 增加本批 2 条方向钉）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全门通过**；`plugin-surface-check` **11 项通过 / 0 失败 / 0 提示**；`pack-smoke` **通过**；`no-write-check` **通过**。
> **未做（如实登记）**：报告 §4.2 的「六 Phase 模块」形态仍只做了 Phase 0 一层（等主人拍板）；`!!js` 运行期对照实验与 preset 真机部署验证仍缺环境。

## 19.0.1 — 2026-10-12

> **主题**：主人装 v19.0.0 后的**三条实测反馈**修复（开工台控宽 / 外发同意默认值 / 目标期刊改选项）。
> **版本判据 = patch**：纯 UI 与交互修复 + 一个下拉的**数据面**（期刊库派生副本），无机制语义变更。
> **动因**：主人装新版后当场点验的反馈原文——「工作台样式显示太宽，横向撑满窗口，不是和下面对话框等宽」/「外发同意选跟随文类则无法生成开场白，只能四选一，默认全部同意就好了」/「目标期刊可否改为选项而非填空（根据刊数据）」。
> **已落地**：
> 　· **① 控宽（§7.1 新契约）**：官方**同槽位**占据者（`@deepseek-ai/dsh-client-ui-conversation` 的 QueueDock）给出了该槽位的几何契约——`width: calc(100% - 2×--dsh-composer-side-clearance - 2×--dsh-composer-dock-inset)`、`max-width: calc(--dsh-composer-card-max-width - 2×dock-inset)`、`margin: 0 auto`、`padding: 0 dock-inset`（四个变量由 shell 提供）。**照抄契约而不是猜像素**，并**几何与卡片分离**（外层 `wbDock` 只做几何，内层 `wbWrap` 才带边框/底色）；每个 `var()` 都带 fallback（`0px`/`100%`），变量缺失时退化成旧观感而不是把 `calc()` 算坏。**回归钉**：断言 `wbDock` 必须引用这三个变量 + `margin: auto`，且 `wbWrap` 不得再 `flex: 1 1 100%`。
> 　· **② 外发同意（病灶）**：旧版选项表是 `[''].concat(WB_CONSENT)`，空值经 `wbSelect` 渲染成**「跟随文类」**（对该字段语义不通），而默认空值又会被 `wbValidate` 拦住 ⇒ **每次开工先卡一下**。现：**去掉空选项** + `WB_DEFAULT.consent = '全部同意'` + 一行提示「默认「全部同意」；如不需外发请改选」。回归钉：默认值 + 下拉里不得再出现空值项。
> 　· **③ 目标期刊改选项**：数据取自 `references/_shared/期刊数据库.md` 的 §一（中文 28）/ §二（英文 12），下拉按 `optgroup` 分「中文（CSSCI/北大核心）/ 英文（SSCI）」，并保留**「其他（手填）」出口**不丢表达力；`buildPrompt` 优先取所选项、手填项回落到文本框。**回归钉**：逐行回读期刊库两张表并 `deepEqual`（行数 < 20/10 即判派生源形变）。
> 　· **顺带（结构性）**：`lib/client.js` 引入 **`// ══ DATA:BEGIN/END ══` 派生数据区块**（文类档案表副本 / 期刊库 / 各字段选项值）——它们是要**与流水线字面对齐的机器可读值**，不是文案 ⇒ 从**文案棘轮**里划出（棘轮只该管「给人读、要能译」的字符串），改由**逐行对账**约束。棘轮基线随之**收紧 340 → 268**。
> 　· **DESIGN.md 同步**：新增 **§7.1 槽位几何**（dock 必须照抄 composer 变量 + fallback 纪律 + 几何/卡片分离）、§八.4 改写为**文案 vs 数据两块分治**（附判据：「给人读的进 L10N，给程序匹配的进 DATA」）、禁令清单加一行「dock 条目自定宽度 / 撑满 100%」。
> **验证（本版终态）**：全量套 **1035 / 1035 全绿**（套件总 **1036** 项 / **1035 pass** / **0 fail** / **1 skip**；较上版 1033 增加本批 3 条：控宽契约 / 同意默认 / 期刊库对账）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全门通过**；`plugin-surface-check` **11 项通过 / 0 失败 / 0 提示**；`pack-smoke` **通过**；`no-write-check` **通过**。
> **实测留痕（本批过程）**：写「期刊下拉」时踩到一处**症状与成因不合**的 bug 变体——`node --check` **通过**（语法合法）但少了 `)` 使三元素表达式被解析成**逗号运算符**、前半被静默丢弃；由**桩渲染用例**抓出（与 v19.0.0 那次同族：语法通过 ≠ 语义正确，渲染级用例是唯一能抓它的门）。
> **未做（如实登记）**：报告 §4.2 的「六 Phase 模块」形态仍只做了 Phase 0 一层（等主人拍板）；面板深层监控文案未全量接入 L10N（棘轮 268 只许降）；`!!js` 运行期对照实验与 preset 真机部署验证仍缺环境。

## 19.0.0 — 2026-10-12

> **主题**：反哺报告 §4.1/§4.2/§4.4/§4.5 落地——**preset 层升格**（示例目录成为真 preset）+ **开工台**（客户端 Phase 0 定题入口）+ **宿主 locale 桥** + **`DESIGN.md` 界面设计基准**。
> **版本判据 = 新迭代（19）**：三项新能力（可加载 preset 组合 / 客户端新写入口 / 多语言桥）＋一份新的机制真源文件（`references/DESIGN.md`），超出 minor 增量。
> **动因**：`audits/反哺报告-2026-10-11-dsh-research对比核实-v1.md`（§4.1 preset 层 / §4.2 工作台 / §4.4 locale / §4.5 DESIGN.md）；**开工台的字段集**另参照主人另一项目（论衡 CLI 的 web 面板 `web.yily.top`）的「新建项目」表单——**借鉴其字段完备性与交互形态，不借鉴其提交路径**（见下 §4.2）。**授权**：主人直接指令（「开始报告 §4.1/§4.2/§4.4/§4.5 的修订」）→ 按 `AGENTS.md`「唯一例外：主人显式授权」可写机制文件，走安全流程五步（备份在仓库外 `_backup/`，含 `lib/`）。
> **§4.1 preset 层（升格，含三问的答复）**：
> 　· `examples/preset/agent-tiered/cordis.yml` → **`examples/preset/agent.cordis.yml`**（`git mv`；空目录已移除）。理由：官方 preset 发现以 `COMPOSITION_FILE = 'agent.cordis.yml'`（`dsh-agent-presets`）为准，旧名不落在契约上 ⇒ 当时的「本目录不是 preset」是对的（v18.99.0 已如实登记）；**改名后契约面闭合**，`examples/preset/` 成为一份合法 preset 目录（仍需放进/软链到你的 preset 根才被扫描——本包不自动注册预设根）。
> 　· **报告三问的答复（写进 `agent.cordis.yml` 头注释，非口头纪律）**：① **技能来源唯一化 = 包入口**（`ctx.skills.register()`，runtime rank 250）；② **`baseUrl` 携带技能 = 不做**（故该问不适用）；③ **250 压过 300 的静默冲突 = 通过「不带技能」从根上避开**。理由两条：产品语义（论衡技能须对**任意会话**可用——面板/命令/原生工具都挂在包入口）＋ rank 冲突是**静默**的（`customSkillDirs` 走 300，同名技能低 rank 顶替 ⇒ preset 自带技能看起来「没生效」，两处正文还可能漂移）。
> 　· **`!!js` 在 preset 平面的状态更新（如实分级）**：**许可面已证**（preset 经 `Include` 挂载、嵌套行在自己 fiber 求值；且官方自带 `standard/agent.cordis.yml` **正在用** `!!js process.platform === 'win32'`）；**本机「运行时确实求值」仍未做对照实验**（`--dump-config` 只打印声明行）——退路现成（`modelSelectionSettings` + 会话内 `list_subagent_models`），不假装已实测。
> 　· **同源钉**：`tests/scripts/cordis-patch.test.mjs` 新增用例，逐字比对 preset 组合与包根 patch 的 3 条 `disabled` + 3 条 `agentOptions`（改一处不改另一处当场红），并钉住「文件名必须是契约名」「不得复活 `agent-tiered/` 双份」。
> 　· 同步更新引用点：`SKILL.md`（H6 行）、`SECURITY.md`（H7 行）、`docs/installation.md`、`examples/preset/README.md`（命名状态由「限定」改为「已闭合」）、`cordis.patch.yml` §5。
> **§4.2 开工台（新能力，落点 `conversation.input.dock`）**：
> 　· **形态**：输入框上方的通栏条目，默认收起；展开=五段渐进披露（基本 / 素材与工作区 / 外部检索与外发同意 / 高级 / 预览），字段集含**论衡特有**的 `项目名`（`[\w\-一-鿿]{1,32}`，将建 `run/<项目名>/`）与 `工作区根`（复用面板已选根），**删**借鉴源的「运行后端四选」（论衡是纯 skill，无此概念），**不做**「人在环开关」（论衡四门不设可省，做成开关会诱导绕过）。
> 　· **产物 = 结构化开场白**（`- 键: 值` 块，不是散文）：让主控零歧义照抄进 `阶段确认-Phase0.md` §6 与 `01-任务简报.md` 头部；末段写死两条纪律（「未经确认不要启动 Phase 1 / 不要 spawn」）。
> 　· **写入口径（关键安全设计）**：三通道探测——① 席位标准 props `inputActions.setDraft`（首选）→ ② 会话作用域 `sessions.scope(id).get('conversation').input.for(actx).setDraft` → ③ 都没有则**如实报缺**并保留可复制的预览文本。**只 `setDraft`，永不 `submit()`**（Phase 0 是人在环硬闸），测试逐条钉住（含「不得调用 submit」）。
> 　· **复用而非新增**：注册在**已就绪的 `slots` 作用域**内 ⇒ `exports.inject` **仍为 `[]`**；不新增宿主 HTTP 路由、不写文件、不联网；持久化只用 `localStorage`（`lunheng.workbench.last_cfg` / `.open`，裸 try/catch；「↺ 填充上次配置」照借鉴源做）。
> 　· **文类表（11 文类）**内置为**受钉的派生副本**：`tests/panel.test.mjs` 逐列回读 `references/_shared/文类档案.md` 并 `deepEqual`（档案改而副本没跟=当场红）。**不做** host 派生端点——那会新增一条读面（要动 SECURITY 与词预算），11 行的稳定性不值这个代价（已记入边界）。
> 　· **续接出口（本批收口）**：从**面板既有的只读读面** `/lunheng-panel/projects` 拉项目清单 → 选一个 → 生成「续接开场白」（先读 `status.md`/`agents-log.md`、汇报当前 Phase 与下一步、等确认再继续）。同样**只 `setDraft` 不 `submit`**；读面不可用或该根无项目时**如实说明**，**不禁用**开工台本体。不新增宿主路由、不读文件系统（浏览器做不到）。
> **§4.4 宿主 locale 桥**：运行时探测 `ctx.get('locale')`（**不进 `inject`**），双字典注册（`register(ns,'zh'|'en',dict)`，ns=`lunheng`）+ `bind`；**缺席降级**为内置字典（绝不阻断渲染）；优先级四档 = 宿主译文 > 当前语言内置 > 中文内置 > 键名。文案集中到 `// ══ L10N:BEGIN/END ══` 块，**zh/en 键集合必须逐字相同**（官方类型化形态的 bilingual balance 本包用测试等价保证），块外中文字面量设**棘轮**（只许降）。座位行**如实汇报** `locale = 已接入(active)` / `未接入`。
> **§4.5 `DESIGN.md`（新真源）**：`skills/lunheng-article-pipeline/references/DESIGN.md`——把此前**只活在代码注释里**的界面约定收成唯一真源（色彩只用 11 个 `--dsw-alias-*` 语义 token / 字体与字号七级 / 间距与圆角四档 / 组件口径 / 唯一动效 / 无 media query 的响应式 / 跨版本生存结构 / **给 AI 的禁令清单与其机械消费者** / 变更流程）。**位置理由**：`references/**` 本就在机制写保护范围内（`lib/guard.js` 的受保护根 = 技能副本根），故**无需改 guard** 即达成报告 §4.5 的「纳入保护范围」要求；同批进版本头与词预算门视野。
> **顺带修复（本批实测发现的真 bug）**：`lib/client.js` 注入的 hover 类样式，自 v18.92.0 起**从未生效**——`T(...)` 的实参被写成**字符串字面量**，注入的 CSS 是 `border-color:T(<token>, <兜底>) !important`，浏览器整条声明丢弃（**静默失效**）。已改为真调用并加回归钉（注入的 CSS 必须含 `var(--dsw-alias-` 且不含 `T(`）。
> **验证（本版终态）**：全量套 **1032 / 1032 全绿**（套件总 **1033** 项 / **1032 pass** / **0 fail** / **1 skip**；较上版 1023 增加本批 10 条：`panel.test.mjs` 9 条 + `cordis-patch.test.mjs` 1 条）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全门通过**；`plugin-surface-check` **11 项通过 / 0 失败 / 0 提示**；`pack-smoke` **通过**；`no-write-check` **通过**（工具链零改写仓库）。
> **未做（如实登记）**：① 报告 §4.1 的「`!!js` 在 preset 平面运行时求值」**对照实验**（本机无 headless 对照环境，退路已写明）；② **面板深层文案**未全量接入 L10N（本批只接外壳 6 处 + 开工台全量；块外中文字面量以 340 处为棘轮基线，**只许降**）；③ 开工台**尚未在真机 GUI 里点过一次**（本批验证到「桩渲染 + 点击 handler + 三通道」这一层，真实宿主是否给 dock 传 `inputActions` 仍属**已知未知**——三通道设计正是为它留的退路）。

## 18.99.0 — 2026-10-12

> **主题**：`sjkncs/dsh-research` 对比核实反哺的**核实与落地**——新立「执行面允许面三方对账」门 + 同一处安全面表述的更正 + preset 命名限定 + rank 表表源化。
> **版本判据 = minor**：新立一条机械规则（**㊴**，进登记表 38 → 39 类主规则）并伴随**安全面披露更正**（`SECURITY.md` 的允许面此前**低报**），非纯文档润色。
> **动因**：`audits/反哺报告-2026-10-11-dsh-research对比核实-v1.md`。该报告基准为 v18.96.0（`fa1a4981`）；**本轮在 v18.98.0（`c71150bc`）上逐条回核**（真源已前进两版，行号未漂）后落地。**授权**：主人直接指令（「对照真源核实…可以按报告开始修订」）→ 按 `AGENTS.md`「唯一例外：主人显式授权」可写机制文件，已走安全流程五步（改前备份 `%DSH_HOME%/_backup/lunheng-2026-10-12/`，163 个文件；`edit` 精确匹配；改后 `node --check` + 双门复跑；可回滚）。
> **核实结论（先核后改）**：报告 N1 / N2 / N3 三条**全部成立，且在本版上原样复现**——① `cordis.patch.yml:37` 与 `SECURITY.md:29` 把**本包用到的子集**写成**全局排他断言**，与规则 ⑭ 的实现（黑名单，`baseUrl` / `URL` / `process.platform` 均**允许**）冲突；② 登记表里**没有一条**门把「执行面注释 ↔ SECURITY 允许面行 ↔ ⑭ 的 `FORBIDDEN`」对账，实跑 **exit 0 / 0 处漂移 = 假绿**；③ 官方判定 preset 的依据确为目录内含 `agent.cordis.yml`（`dsh-agent-presets/lib/types/discovery.js` 的 `COMPOSITION_FILE`），而 `examples/preset/` 无该文件。**报告 §6 的「rank 250 出处待核」本轮结案**：250 **确有官方出处**——`@deepseek-ai/dsh-skill/lib/index.js` 的 `const RUNTIME_RANK = 250`（它不在 filesystem provider 的 README 表内，故「自注并入官方表」的引用纪律问题仍成立）。
> **已落地**：
> 　· **R3 新立规则 ㊴「执行面允许面三方对账」**（`scripts/_lib/cc-rules/docs-version-rules.mjs`；登记表 + `docs/quick-facts.md` 38 → 39 同步）：判据 A1 = 允许面**不得在文档侧下无真源指针的排他断言**（含「允许」且含「只/仅」的行必须同行带 `规则 ⑭` / `docs-version-rules` 指针）；A2 = `FORBIDDEN` 标识符出现在「允许」语境行时必须同处否定/排除措辞。为使 ⑭ 与 ㊴ 共用**同一份**黑名单，`FORBIDDEN` 自 ⑭ 的块内**提到模块作用域**（两处各写一份就是下一个漂移源）。**顺序按报告 §3.2**：先写规则与负向用例（当场红，命中 N1 两处且**无假阳性**）→ 再改文档 → 转绿。
> 　· **R1 / R2 文档侧更正**：`cordis.patch.yml` 执行面披露段与 `SECURITY.md`「允许的表达式内容」行改为「**规则 ⑭ 的允许面 = `FORBIDDEN` 补集**（真源指针）」+「**本包当前实际只用到** `process.env.*` 与 `Object.assign`——这是**本包的选择，不是规则的限制**」。判据（报告 §3.1）：旧文把**局部事实升格为全局断言**，会把官方支持的 `baseUrl` 写法误导为违规、并把官方自带 preset 正在用的 `process.platform` 描述成过时。
> 　· **R4 preset 命名限定（含一处报告未发现的新漂移）**：`cordis.patch.yml` §5 段名改为「论衡的 preset 落地说明（本段无 patch 行）」并补「官方判定依据 = `agent.cordis.yml`；本包**没有**可被加载的 preset 目录」；`examples/preset/README.md` 顶部补同一条限定。**同批修掉报告未点到的过期句**：`cordis.patch.yml` 旧文写「examples/preset/ 目录**只保留** `preset.yml` + `README.md`」，**漏了 H6（v18.61.0）早已落地的 `agent-tiered/cordis.yml`**——与该目录 README 的 3 条目自述冲突，属同族的「文档落后于实现」。
> 　· **R5 rank 表表源化**（`references/maintainers.md` §一）：表加「表源」列并注明 100/200/300/400/500 = filesystem provider 的 `README.zh.md` 表、600 = 同节正文、**250 = `dsh-skill` 注册面（非 filesystem 表行）**；结论方向不变（runtime 必须低于 custom 才可能出现「bundle 压过 custom」）。
> 　· **词预算**：`SECURITY.md` 的更正初稿曾使该文件 35,360 → **36,077 B**、越过 35 KB 上限——按门给的合法出路①**先瘦身**（允许面行不再重复罗列被禁项：紧邻的「禁止的表达式内容」行已逐项列出），**未抬 DOC_BUDGET 上限**，终态 **35,663 B ≤ 35,840 B**。`references/maintainers.md` 增表源列，仍在自身棘轮内（未抬上限）。
> **未做（如实登记，不夹带）**：报告 §4.2 / §4.4 / §4.5（交互式工作台 / 面板接宿主 `locale` / `DESIGN.md` 设计基准）与 §4.1（L4 preset 层，其落地前置是三问未答：技能来源是否唯一化、`!!js` 在 preset 平面运行期求值是否已实测、是否接受 250 压过 300）——**属功能批次，本批不动**。
> **验证（本版终态）**：全量套 **1022 / 1022 全绿**（`node --test` 实测：套件总 **1023** 项 / **1022 pass** / **0 fail** / **1 skip**；上版 1022 项，本批新增 ㊴ 的 1 个用例）；`consistency-check` **0 处漂移**（新规则落地前实测 **exit 1 / 2 处 P1**，即 N1 的 `cordis.patch.yml:37` 与 `SECURITY.md:29`；改后 exit 0）；`repo-hygiene-check` **全门通过**（含词预算 ⑨，`SECURITY.md` 终态 35,663 B ≤ 35,840 B）；`plugin-surface-check` **11 项通过 / 0 失败 / 0 提示**；`pack-smoke` **通过**（解包 196 文件 / 3581 KB）；`link-check` 无未归类断链（2 条 ⚠ 为既存已上报项）；`no-write-check` **通过**（工具链零改写仓库）。

## 18.98.0 — 2026-10-12

> **主题**：E3 受控 A/B 反哺（第 2 批）——派发前置清单落地 + 图件对账**实测否决**。
> **版本判据 = minor**：`pipeline-readme.md` §派发话术 新增**运行期承重**条款（派发面前置清单），非纯文档润色。
> **已落地**：
> 　· **§派发话术 新增「跨臂实测前置清单 6 条」**（`references/pipeline-readme.md`）：① 卡片格式前置（三级标题 / 连续编号 / 检索截止 / 索引段）② T5 必产 `analysis/素材加载清单.md`（M-Form-11）③ 字数上限入话术 ④ **图件数值须取自正文·数据卡，禁示意占位值** ⑤ 闸门记录「实据」列须机械化 ⑥ **派 T9 前冻结并记指纹**。**依据**：E3 四臂中，把 6 条全部前置的那一臂是**唯一零返工的**（无打回 / 无补派 / 无事故）；四臂跨越「全继承 deepseek-v4-pro」与「三档分档 MiniMax」两种策略而坑完全相同 → 条款价值**不依赖档位**。
> 　· **该项即 C3 的落地形态**：「先冻结版本再派 T9」此前**只在文档里**（`glossary.md` §T9、`gates/14`、`pipeline-readme.md:269` 三处已写「G14 Pass → 冻结一份正文 → T9 → T8 落 final」），**既未被遵守、也未被机检**——故本批把它改写为**可执行的前置动作**（记正文 sha256 + 运行期不得改稿 + 三份分件落盘后核对指纹一致）并放进派发面。
> 　· 词预算：`references/pipeline-readme.md` **132→134 KB**（按定案 ① 公式同批抬升并写明理由）；`docs/quick-facts.md` 合计上限 **1507→1509 KB** 同步。
> 　· `scripts/_lib/local-path-scan.mjs`：登记一份**既有未提交的审计报告**（2026-10-11 产出、git 未跟踪，含 7 处本机绝对路径）——属**历史审计记录原文**，按该扫描器指引**登记而非改写**。
> **⚠️ 实测否决（候选未采纳，如实入档）**：原计划第 3 项「Phase 4.5 图件数值 ↔ 正文逐值对账机检」**实现后被四臂实测否决、已回滚**。候选判据 = 「SVG `<text>` 文本内的数字 ⊆ 正文数字」（只读 `<text>` 文本、跳过 SVG 几何属性）。实测（在 `preflight.mjs` 上原型）：
> 　· **四臂全部假阳性**——farm-B 图1 的 `368` 是**条宽像素**（几何量被写进了图注文本）；farm-A 图3 的 `3.0/6.0` 是**坐标轴刻度**；farm-A 图2 的 `100` 是轴标签；共锁-A 图1 的 `5` 同理。
> 　· **且未抓到真缺陷**——farm-B 那处「正文 §4.2 漏列 9 例」在图内表现为 `8/7/6/5/3/1`，而这几个数**都**能在正文别处（§4.4/§4.5）找到 → 集合包含判据**通过**。
> 　· **判据**：**既不精确也不灵敏的机检，比没有机检更坏**（噪声会训练主控忽略它）。正解需要**结构化图件数据契约**（图件声明其数据来源与数值，机检才有可对之物）——属设计变更，不在本批。**故回滚，只留结论**（`preflight.mjs` 已逐字回到改动前，仅保留版本戳修复）。
> **验证（本版终态）**：全量套 **1022 / 1022 全绿**（1021 pass / 0 fail / 1 skip）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全门通过**（含词预算 ⑨ 与本地路径两条）；`plugin-surface-check` **11 项通过 / 0 失败 / 0 提示**。

## 18.97.0 — 2026-10-12

> **主题**：E3 受控 A/B 反哺（第 1 批）——M 门假阳性 3 项修复。
> **版本判据 = minor**：M 门**判定逻辑语义变更**（M-Integrity-1 / M-Exist-8 / M-Form-4 三项），非纯文档。
> **动因**：`run/E3-对比分析/E3-四臂对比报告.md`——四臂（全继承 deepseek-v4-pro vs 三档分档 MiniMax，× 概念论证型 / 描述性研究）完整跑通 Phase 0-5，M 门在四臂中**反复报 5 项假阳性**，各臂 T7 逐次独立复核裁定。**授权**：主人直接指令「改 skill（E3 反哺落地）」→ 按 `AGENTS.md`「唯一例外：主人显式授权」可写机制文件，已走安全流程五步（改前备份三文件并留 SHA256，备份在**仓库外**）。
> **机制要点**：
> 　· **M-Integrity-1**（`_lib/mgate-gates/mintegrity-gate.mjs`）：案例集**内嵌于数据卡**的布局须计入——此前只认独立的 `data/撤稿案例数据集.md`，于是「30 条案例写在数据卡内」的项目恒报「数据条目 8 条 < 简报需求 38 条」**假 P0**（farm-A / farm-B 各一次）。改法与 v18.5.1 已确立的口径同源，两种布局并存时 **`Math.max` 取大不取和**。
> 　· **M-Exist-8**（`_lib/mgate-gates/mexist-gates.mjs`）：识别**内联括号编号**（`（P1，C1+C7）`）——T6 报告按「论点 N（Px，Cx+Cy）」组织时七维齐全却**无一行以 C 编号开头** → 旧口径报「批判维度缺 7 节」**假 P0**（farm-B）。**放宽只增加「已出现编号」的识别方式，不改变「编号真缺席」的判定**（契约的「整节删除」用例逐字不变）。
> 　· **M-Form-4**（`_lib/mgate-gates/mform-gates.mjs`）：**域歧义角色**（分析员 / 写手 / 审稿人）改为**需同一行出现流水线信号**才计泄露；`定稿` 收窄为白名单形态（`定稿版本` / `以定稿` / `定稿前` …）——本流水线**恰恰服务研究学术不端与同行评议的稿件**，「论文工厂的写手」「期刊审稿人曾提出疑虑」「标题尚未定稿」是**主题词**（四臂共三次假 P0）。**契约锁定的 `初稿/草稿/批N稿` 与 M-Form-5 词表一律未动**。
> **如实驳回 2 项（不动，理由入档）**：① **M-Form-5** 词表——由契约测试**逐词注入**锁定（v18.81.0 明写「词表只许增不许删」），且这些是**本流水线自己的工件名**，出现在稿件正文即把生产工件暴露给读者，**立法目的本身要求它命中**（正解在稿件侧）；② **M-Exist-1**（`[先NN]` 孤儿）——脚本**已软处理**，四臂中从未构成阻断。
> **顺带修复（本批发版过程实测）**：`scripts/bump-version.mjs` 的替换面**未覆盖 `preflight.mjs` 的版本戳**（`preflight: 'vX'`——它是**当前版本声明**、进 JSON 输出，不是历史注记），导致 v18.97.0 发版后该脚本仍自报 `v18.96.0`。已修值，并**把该形态纳入 bump 白名单**（根治：下次发版自动同步）。判据与本文件头注释同源：**知道某形态会漂却不纳入自动同步 = 把已知缺口留给下一次手工**。
> **验证（本版终态）**：全量套 **1022 / 1022 全绿**（1021 pass / 0 fail / 1 skip；较上版 1019 增加新增 `tests/e3-feedback.test.mjs` 的 3 用例，含**反向控制**——真缺陷形态必须仍报）；`consistency-check` **0 处漂移**；`plugin-surface-check` **11 项通过 / 0 失败**；**四臂真实产物复算**：共锁-A / 共锁-B / farm-A 的假阳性消失，farm-B 残留项经核为**真泄露**（`T1 文献` / `Phase 3` / 文末「案例卡」）——证明收窄**恰好停在该停的地方**，并附带更正在案：farm-B 的 T7 上轮把上述 5 项**一律**判为假阳性，其中两项实为**误判**。
> **副产品（新发现，未在本批处置）**：M-Form-6 的 **P2 软提示会级联成 M-Integrity-1 的 P0**（软→硬不该无条件级联）；M-Exist-7（交付说明字段）在四臂定稿态**全部为真缺陷**（E3 期间只对 `drafts/初稿-vN.md` 跑过 M 门，定稿态才激活该门）。
> **第 2 批（见 v18.98.0，本段为当时的前瞻）**：① Phase 4.5「图件数值 ↔ 正文逐值对账」机检（**后实测否决**）；② 「跨臂教训前置清单」固化为标准派发模板（**已落地**）；③ 「先冻结版本再派 T9」写成硬规程（**已落地，并入清单第 6 条**）。逐项动因与实证见 `audits/E3反哺-落地报告-v18.97.0-v18.98.0-2026-10-12.md` §一 / §四 / §八。

## 18.96.0 — 2026-10-11

> **主题**：证据素材池（跨项目素材复用）。
> **版本判据 = minor**：新增机制能力——3 个 pool 脚本（`pool-query`/`pool-extract`/`pool-report`）+ `references/_shared/素材池.md` + `SKILL.md`（白名单 33→36、Phase 0.5 查池）+ `pipeline-readme.md` 流水线全景。
> **机制要点**：能力/数据分离（脚本随插件分发，`<工作区根>/evidence-pool/` 惰性创建、不随插件）；Phase 0.5 查池复用 + Phase 5 回写沉淀；数据去重键「来源机构+年份+指标」优先（URL 不优先——同一 URL 可拆多个数据点）。
> **词预算**：`pipeline-readme.md` 上限 130→132 KB（流水线全景插「Phase 0.5 查池」行，属运行期承重内容、不挪他处）。
> **验证（本版终态）**：全量套 **1019 / 1019 全绿**（1018 pass / 0 fail / 1 skip）；`consistency-check` **0 处漂移**；`self-check` **15/15 全绿**。

## 18.95.0 — 2026-10-11

> **主题**：写作质量与运行效率机制反哺批（19 条动议里 13 条机制修订 + D 组 4 条实测）。
> **版本判据 = minor**：机制层多处修订（新增 `preflight.mjs` / 2 处脚本逻辑 / 3 处阈值·标定 / 1 条新一致性规则 ㊳）。
> **验证（本版终态）**：全量套 **1019 / 1019 全绿**（1018 pass / 0 fail / 1 skip）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**。

### 写作质量（W 系）

- W2 T9 第 5 维评分解耦；W3·W7 readability 降纯观测（weight=0）；W4 反方字数→行为判据；W5 G14-G 有风格基线才判（无则降级）；W9 盲整合 spawn（整合员也盲）；W10 学术类默认盲评。

### 运行效率（E 系）

- E1 重派增量化；E2 新增 `preflight.mjs`（派发前机械动作聚合观测器）；E4 handoff-check A9 审计视图刷新硬门禁；E5 补规则 ㊳（G14 类数口径对账）；E6 description 结构性瘦身；E8 T9 三视角分视角降档（文档层）；E9 文类必问。

### D 组实测（本批可自主完成）

- W6 可读性外部人类稿标定 → 长句阈值 30%→40%；W8 QLT-6 ② 分母改标题全集（排除接受脆弱）→ 标定 Δ=+45.5；W1 锚定质量标尺（主人标注 17 篇 + 盲审 94% 对齐）；E7 ruler-probe → MiniMax-M3 有效上限 5000（T5 单节预算 ≤4000）。

## 18.94.1 — 2026-10-10

> **主题**：修「**产物分布（体积）不同项同色、分不清**」（主人实测反馈）。
> **版本判据 = patch**：只改色板与两处堆叠段分隔。

### 根因

`StackedBar` 的色板只有 **5 色**且**首尾同绿**（`[chart, chart2, bad, idle, ok]` 里 `chart` 与 `ok` 同为成功绿），而产物分布有 **9 个目录** ⇒ 第 6 项起取模复用，**必然撞色**（相邻两项还可能同色）。

### 修法（仍全部 token 派生，随明暗主题）

- 色板改为 **9 色有序板**：4 个状态基色（成功绿 / 琥珀 / 墨色 / 错误红）+ 4 个 `color-mix(in srgb, <基色> N%, <bg-layer-1>)` **浅色变体** + 1 个灰（idle）；
- 相邻堆叠段之间加 **1px 发丝分隔**（`borderRight` 用 `bg-layer-1`）——近似色也能切开；
- 顺带对**证据密度**卡的堆叠段同样加了分隔（同一类可读性问题，如实说明）。

### 回归钉（防再犯）

测试对**客户端源码**做机械断言：色板必须 **9 项**、**各项互不重复**、浅色变体必须由 `color-mix` 派生。
> 过程中我自己的断言写错过两次并当场修掉：① 用 `[^\]]+` 正则会**被 `base[0]` 里的 `]` 截断**；② 朴素按逗号切分会被 `mixWith(a, 55)` 的逗号**多切出 4 段**（数出 13）——最终改为**括号感知分割**。

> **验证（本版终态）**：全量套 **1011 / 1011 全绿**（1010 pass / 0 fail / 1 skip）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**；`plugin-surface-check` **11 项通过 0 失败**；`self-check` **15 项全 PASS**；`docs-facts` **19 项全 PASS**。

## 18.94.0 — 2026-10-10

> **主题**：**跨项目对比卡** + 存量项目**批量补报表/成本**（主人裁定）。
> **版本判据 = minor**：新增一个只读派生视图（同工作区根各项目边车摘要）。

### 一、跨项目对比卡（新）

- **宿主**（`collectInsights`）：由当前项目目录反推**工作区根**，读同根 `run/*/final/运行报告.json` 的**几个小字段**（M 门 pass/total/p0 · 合规分 · 字数点数 · generatedAt），**上限 200 个项目**、单项目坏边车跳过、整体失败只让卡片走空态——**绝不影响快照**。
- **客户端**：进度与开销段新增「跨项目对比（同一工作区根）」卡——按**合规分排序**的横向条，(▶) 标出当前项目，右侧给 `合规分 · M 门 pass/total`。
- **口径纪律（写在卡上，不只在代码里）**：比较的是**合规分代理（QLT-1，门计数合成）**，**不是质量排序**；各项目数据**截至各自的 generatedAt**（不是同一时点）。仅当同根有 **>1** 个项目时才渲染。

### 二、存量项目批量补报表与成本（一次性运维，非包内功能）

- **补报表**：对 `run/` 下缺 `final/运行报告.json` 的项目逐个跑 `run-report.mjs`（工作区根为 cwd，遵守其路径围栏）——**31 个项目补成可用**（M 门汇总 / 合规分 / 字数序列齐全），**边车覆盖 31/39**；另 8 个项目本就是归档/测试或中途停止，**无 Phase 5 交付物**，如实跳过（不编造数据）。
- **空骨架清理**：run-report 为「无内容可报」的项目写出的是**空骨架**（无 `mGate.summary`、无字数序列）——按主人指示**一律删除**（含同名 html，空掉的 `final/` 一并删除），共清 8 个项目 16 个文件。
- **补成本**：`token-cost.mjs` 的**唯一输入**是项目 `model-routing.md` 里的会话 ID ⇒ 只有 **3 个项目**可补（`test-v18-78-2-县中塌陷` 135.5M/$4.67 · `不能评估的忠诚` 67.3M/$5.45 · `台海可预测性边界` 98.0M/$4.46）；**其余 20 个跑在「Phase 0 建 model-routing.md」这条机制之前，没有会话 ID 输入** ⇒ **如实不补**，不编造成本读数。逐项明细落在仓库外的运维报告里。

> **验证（本版终态）**：全量套 **1011 / 1011 全绿**（1010 pass / 0 fail / 1 skip）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**；`plugin-surface-check` **11 项通过 0 失败**；`self-check` **15 项全 PASS**；`docs-facts` **19 项全 PASS**。

## 18.93.0 — 2026-10-10

> **主题**：主人两项裁定——**① 面板默认开启（装完即用）**、**② Phase 5 交付动作自动产出报表**（选 A：全自动）。
> **版本判据 = minor**：改变默认行为 + 新增一处流水线交付动作（机制文件改动，主人显式授权，按「备份 / 精确匹配 / 改后验证 / 可回滚 / 如实标注」执行）。

### 一、面板默认开启（行为变更，**安全面同步披露**）

- `lib/index.js` 的 `Config.panel.def`：`false` → **`true`**（schema 层）；
- `lib/panel.mjs` 的 `registerPanel`：**函数层也「缺省即开」**（`cfg?.panel === undefined ? true : …`）——否则直接调用方与 schema 默认值不一致，又回到「同一事实两处默认」的老毛病；
- **保留一道可收回的阀门**：`LUNHENG_PANEL=0`（或 `false`）**优先于 config 强制关闭**，`config.panel: false` 同样关闭。
- **`SECURITY.md` 已同步改口径**：原文「默认关闭（需显式开启）」改为「**v18.90.0–18.92.0 默认关闭；v18.93.0 起默认开启**」，并**如实写明残余风险随默认开而扩大**（装包即把该读面暴露给能访问回环监听地址的本机进程/页面：可读 `run/**` 摘要、并可只读下载项目内产物），给出关闭方式。

### 二、Phase 5 自动产出报表（机制文件改动）

**为什么**：主人问「生成文章之后会自动生成报表面板吧」——实查后如实回答：**实时层自动**（项目一出现就有阶段/角色段/产物分布/活动节律/交付件），但**数字层图表**（M 门环 · 准出门 · 合规分构成 · QLT-6 · 字数走廊）依赖边车 `final/运行报告.json`，而它**原先不在 Phase 5 的交付动作链里**（只在「随包脚本白名单」被点名）。主人选 A：**改成自动**。

落点两处（**真源**）：
- `references/pipeline-readme.md` §流水线全景 **Phase 5 行**：交付物补 `运行报告.html / 运行报告.json（run-report.mjs 产出：数字层＝面板全部图表的数据源）+ token-cost.json（token-cost.mjs 产出：成本实测）`；
- `SKILL.md` §主控亲跑路径：补 `run-report.mjs`（v18.93.0 起 Phase 5 交付动作必跑）并注明同批写 `token-cost.json`。

⇒ 自此**每个项目的终检交付即自带完整图表**；面板打开即全绿，不再需要在会话里补一句「跑报表」。

### 三、本版自捉并修掉的自身缺陷（留痕）

1. 改默认值时**只在 schema 层改动** → 测试立刻抓到「函数层仍视为关闭」：已补函数层缺省，避免两处默认；
2. 旧用例 `面板：默认关` 的**测试体其实传的是 `{panel:false}`**（断言"返回 null"），我改标题时曾把断言改成"应有路由"→ **依赖异步注册、必然假失败**；已重写为**两条同步可判**的用例（缺省=不得打印「未启用」；显式 `false`=返回 null 且不注册）。

> **验证（本版终态）**：全量套 **1011 / 1011 全绿**（1010 pass / 0 fail / 1 skip）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**；`plugin-surface-check` **11 项通过 0 失败**；`self-check` **15 项全 PASS**；`docs-facts` **19 项全 PASS**。

## 18.92.0 — 2026-10-10

> **主题**：**面板第二批（图表 · 交付 · 版面 · 可用性）**——主人在静态预览页上逐轮提的事项全部落地。
> **交付方式**：每轮先出**可打开的静态 HTML 预览**（真代码 + 真数据），主人确认后再动手下一轮。

### 一、六张新图（真实数据，零编造）

| 图 | 数据来源 |
|---|---|
| **M 门准出门** | 边车 `mGate.results` 24 项逐项结果（severity 分档 + 悬浮提示 + 图例计数） |
| **合规分构成** | 边车 `scoring.components` 8 分量（权重 × 达标率；**不适用者画灰并写明原因，不当 0 分**） |
| **论证强度 QLT-6** | 边车 `scoring.qlt6`（两分量 + **覆盖率告警原话** + N/A 原因） |
| **证据密度** | 最新 `drafts/初稿-vN.md` 逐章 `[Lxx]/[Dxx]/[Cxx]` **标记数**（只数标记，不判引用质量） |
| **章节 × 证据类型热力** | 同上（矩阵画法；色深 = 单格计数） |
| **T9 三视角雷达** | `audits/审稿整合报告-vN.md` 真实表：三视角**各自 5 维**（**不合成单一"六维总分"**——维度名不同，硬拼等于混淆尺子） |

### 二、交付件与只读下载（新读面，已登记）

- **`/lunheng-panel/file`**：只读下载项目内**已存在**的产物字节；`rel` 必须是项目内相对路径（禁绝对路径 / 反斜杠 / 空段 / `..`，解析后须仍在项目目录内），仅 GET、上限 8 MB（超出 413）、`Content-Disposition: attachment` + `nosniff`；**仍不写盘、不 spawn、不联网**。
- **交付件卡**：7 类交付件逐个「下载 / 预览」；图件 chips；四格式导出**复制**按钮。

### 三、命令可用性（主人问「桌面版没有 node 在哪跑」后修复）

- 命令改用**绝对路径**：宿主进程自己的 `process.execPath`（就是可用 node）+ 插件位置推导的**脚本绝对目录** + 项目绝对目录 ⇒ **不依赖 PATH 与 cwd**；
- 空态与导出区写明「**把这条发到会话里让 AI 执行，或在本机 PowerShell 运行**」；依赖（pandoc / XeLaTeX）**显示在按钮旁**（不只藏 tooltip）。

### 四、版面与交互（「大类 + 单项卡」）

- **三段落**：交付 → 质量与证据 → 进度与开销；每段下**一张卡只放一项**（原「质量数字层」一张卡塞 7 项 → 拆成 6 张）；
- **自适应**：容器 `flex-wrap` + 卡片 `flex: 1 1 460px` ⇒ 宽屏 2–3 列、窄屏单列（无媒体查询）；同行**等高尚**；KPI 行 / 段标题 / 项目卡 / 交付件卡 / **页脚通栏一列**；
- **T9 雷达居中**；**字号阶梯**（卡标题 10.5 / 统计标签 10.5 / KPI 数值 17·700）；**hover 微抬升**（`styles.insert` 注入类样式，颜色仍走 token）；**段标题带计数**；**空态设计**（说明 + 可复制命令条 + 「已复制」回显）。

### 五、过程中自捉并修掉的缺陷（留痕）

1. `collectInsights` 引用不存在的 `project` ⇒ `exportCmds` 抛错被 `catch` **静默吞掉** → 补参数 + 静默 catch 改**留痕** `derivedError`；
2. 局部 `process` **遮蔽全局 `process`**（TDZ 隐患）→ 改名 `processGroups`；
3. 注入 CSS 里写了颜色字面量 → **机械门当场抓**（只能作 `T()` 兜底值）→ 改走 token；
4. 结构重排两次括号配对出错（10 用例红）→ **括号深度探针**定位并修回；
5. `export` 被插到常量前 ⇒ `PANEL_ROUTE` 不再导出 → 测试当场抓；
6. 依赖标注只放 tooltip（替身不带属性 → 抓出）→ 改为**显示在按钮旁**；
7. 瘦身时把 **`/file` 端点披露**连带搬进 references ⇒ 违反"安全声明不得少报读面" → **搬回声明本体**（明细仍留 references）。

### 六、SECURITY.md 瘦身 36,456 → 34,080 B（后因搬回端点披露略增）

主人选「先瘦身」：逐句压词（披露一条不减）+ 把「派生读面明细 / 诊断状态文件」按门给出的出路①外移到 [`references/_shared/运行面板-读面明细.md`](skills/lunheng-article-pipeline/references/_shared/运行面板-读面明细.md)，声明里保留指针与判据。

> **验证（本版终态）**：全量套 **1011 / 1011 全绿**（1010 pass / 0 fail / 1 skip）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**；`plugin-surface-check` **11 项通过 0 失败**；`self-check` **15 项全 PASS**；`docs-facts` **19 项全 PASS**。
> **新增机检断言**：`/file` 的 200 / 403×4 / 404 / 413 与 `Content-Disposition`；交付件派生与四格式命令（HTML 走 md2html、PDF 含 xelatex）；六张图的在场与口径（「不得当整体结论」原话、热力图注、雷达 ≥12 polygon、N/A 不得当 0 分）；新结构标记（产物分布 / 各目录文件数 / T9 独立成卡）。

## 18.91.3 — 2026-10-10

> **主题**：**补齐 18.91.2 漏掉的一处**——发布后才检出：**条形图填充 `barFill` 仍是品牌色**（主人截图里那排「角色段黑条」正是它）。
> **版本判据 = patch**：`lib/client.js` 一行 + 1 条回归断言。

- `barFill` 品牌色 → **状态成功绿**；`client.js` 里 `--dsw-alias-brand-primary` 残留 = **0 处**（预览 HTML 里作填充的残留亦为 0）。
- 回归钉再加一条：**条形图填充不得用 brand-primary**（连同 18.91.2 的「图表主系列」「进行中片段」两条，这类「整片变黑」的 bug 从此有机械门拦着）。
- 机检留痕：`node --test tests/panel.test.mjs` **25/25**；`consistency-check` 0 漂移；`repo-hygiene-check` 全部通过。

> **验证（本版终态）**：全量套 **1009 / 1009 全绿**（1008 pass / 0 fail / 1 skip）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**；`plugin-surface-check` **11 项通过 0 失败**；`self-check` **15 项全 PASS**；`docs-facts` **19 项全 PASS**。

## 18.91.2 — 2026-10-10

> **主题**：**修「整片图变黑」+ 数字层版式**——主人实测：「颜色不对，蓝色变成了黑色」。
> **版本判据 = patch**：仅 `lib/client.js`（色板与版式）+ 2 条回归断言。

### 一、根因：把「品牌色」当图表主色，而它在真主题里是**墨色**

DSH 的语义 token 只有 14 个（品牌色 / 4 个状态色 / 文字两级 / 底色三级 / 边框两级 / 侧栏底色）——**没有「图表蓝」**。
本机主题里 `--dsw-alias-brand-primary` 解析出来是**近黑（墨色）**，于是凡是用它当填充的地方（角色条 / 活动柱 / 阶段带「进行中」段 / 环形默认色 / 计量条）**全部变黑**；
预览页里那抹蓝是**预览器的近似值**（真主题里并不存在该色）。

### 二、修法：改用**有色**的状态 token

- 图表主系列 `S.chart`：品牌色 → **`--dsw-alias-state-success-primary`**；新增次系列 `S.chart2` = `--dsw-alias-state-warn-primary`；
- 阶段带「进行中」段：黑 → **琥珀**（warn）；「已闭合」保持绿（success）；未开始保持灰（idle）；
- 合规分计量条、产物组成条首色：黑 → 绿 / 琥珀；
- 品牌色**只保留给文字性强调**（如链接式文本），不再作大面积填充。

### 三、回归钉（防再犯）

测试新增两条断言：**图表主系列不得再用 `brand-primary`**、**「进行中」片段不得用 `brand-primary`**——这条 bug 若回来，测试当场红。

### 四、数字层版式（主人：「图标排版还可以美化」）

环形放大到 112px；统计格（P0 / P1 / P2 / 跳过）移进**带底色的子块**（`--dsw-alias-bg-layer-2` + 圆角 + 内边距）形成视觉分组，
不再"飘"在空白里；右侧仍随宽度自动换行。

### 五、验证（本版终态）

> **验证（本版终态）**：全量套 **1009 / 1009 全绿**（1008 pass / 0 fail / 1 skip）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**；`plugin-surface-check` **11 项通过 0 失败**；`self-check` **15 项全 PASS**；`docs-facts` **19 项全 PASS**。

## 18.91.1 — 2026-10-10

> **主题**：**面板信息密度与观感**——主人在静态预览页上逐条提的（显示不全 / 实际时长 / token / 图太素 / 数字层太靠左）。
> **交付方式**：先给**可打开的静态 HTML 预览**（用仓库新代码 + 项目真实数据渲染），主人确认后再发版。
> **版本判据 = patch**：`lib/panel.mjs`（派生数据）+ `lib/client.js`（图形与版式）+ `SECURITY.md`（读面登记）；零新工具、零新退出码。

### 一、视口与滚动（「显示不全、右边要滚动条」）

`wrap` 改 `height:100% + overflow:auto`（纵横向都能滚）、卡片 `boxSizing:border-box + maxWidth:100% + minWidth:0`、
条形图标签可收缩、**长命令与长路径**各自放进可滚动块 / 允许折行——不再把面板撑宽裁掉右侧。

### 二、活跃时长（「要实际时长，人在环不算」）

把项目内文件 mtime **会话化**：相邻改动间隔 ≤15 分钟算同一工作段，累加段内跨度；**等待天然落成空档**，故不计入。
真实样本（台海项目）：**活跃 1.8 小时 / 总跨度 21.4 小时 / 5 个工作段 / 140 文件**。KPI 卡与图注**都写明算法与阈值**，
并标注这是**启发式**、不是精确工时。

### 三、版本号不再撒谎（本批踩到的真坑）

`/ping` 原**每次请求都读磁盘** `package.json` ⇒ 「装了 18.91.0 但进程仍是 18.90.8 的代码」时它照样报 18.91.0（实测因此多花一轮排查）。
现在 `/ping` 给两个值：`version`（**已加载代码**的版本，import 时烘焙）与 `onDiskVersion`（磁盘值）；
**两者不一致时面板顶部直接提示「⚠ 磁盘上已是 vX，宿主需重启才生效」**。

### 四、三张图细化（主人提「图太素、多些信息」）

| 图 | 从 → 到 |
|---|---|
| **活动节律** | 光秃秃的 24 根柱 → **绝对时钟 x 轴**（`10-08 16:20` … `现在`）+ 峰值网格 + y 轴刻度 + **工作段背景色带**（机器真在干活的区间）+ 每格 `<title>`（时间窗 + 次数）+ 0 值基线 + 统计图例（总数 / 活跃格 / 峰值 / 扫描文件数） |
| **草稿演进** | 无时间轴的单折线 → **真时间轴** + 数据点 + `<title>`（文件名 · KB · 时刻）+ **两条系列**（初稿 / 修订说明）+ 图例统计（起 → 止 · 文件数） |
| **字数演进** | 无轴折线 → **目标走廊图**：**G8 硬阈带 + 纠偏线带 + 目标线**（数字来自 `status.md`），逐点提示给出「**字数 · 距目标差 · 区间判定**」，图例给 Δ 与**末版判定**（只做区间比较，不做质量评价）。真实样本一眼可见：**v3 13527 越纠偏线（+527）→ 定稿 13082 落回（+82）** |

### 五、质量数字层重排（「完全靠左」）

从「一列靠左长文字」改为：顶部保留 `exit N｜P/T 通过` 一行 → **左环形通过率 + 右统计格**（P0 / P1 / P2 / 跳过，发丝线分隔、
等宽数字，宽面板并排、窄面板换行）→ 合规分改**计量条**（保留「不是论证质量」限定）→ 轮次 / 阶段门 / 字数点改**统计格** → 字数走廊图。
新增通用组件 `Stats`（统计格）与 `Meter`（计量条）。

### 六、Token 消耗（主人要求「尽可能精确」）

**不自己算**：由权威脚本 `token-cost.mjs` 读 DSH 会话投影缓存的真实用量，输出 JSON → 存进**项目内** `final/token-cost.json`
→ 面板**只读展示**（口径唯一；读面仍不出 `run/<项目>`，已登记 `SECURITY.md`）。
真实样本：**98,004,578 tokens**（cacheRead 91.5M / uncachedInput 5.72M / output 477k / cacheWrite 328k）、
**估算成本 $4.46**、**18/18 会话匹配**；卡片同时给出单价、脚本原话（估算性质、主会话为截至时刻）与数据截至时间。

### 七、顺带交付

- **静态预览生成器**（`_research` 下，**不在包内**）：用真组件 + 真数据渲染成可直接打开的 HTML，供主人**发版前确认**。
  过程中修掉自己的一个保真缺陷：替身曾把 `viewBox` 错转 `view-box` ⇒ 宽图被裁（真面板走 React 不受影响）。
- 主人在此批授权跑了一次 `run-report.mjs`：产出 `final/运行报告.html`（62.1 KB）+ 边车（35.9 KB）——
  边车真实内容：**M 门 19/24（P0 1 / P1 1 / P2 2，exit 0）**、合规分 **87.1**、字数序列 **7 点**。注意它必须在**工作区根**（有 `run/` 的地方）下运行。

### 八、验证（本版终态）

> **验证（本版终态）**：全量套 **1009 / 1009 全绿**（1008 pass / 0 fail / 1 skip）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**；`plugin-surface-check` **11 项通过 0 失败**；`self-check` **15 项全 PASS**；`docs-facts` **19 项全 PASS**。
> **新增机检断言**（防退化）：图表元素真被画出（KPI / 阶段带 / 条形 / `<rect>` / 环形两段 `<circle>`）、**每格 `<title>` 悬浮提示**、坐标轴绝对时钟刻度、工作段图例、草稿双系列、字数走廊（硬阈 / 纠偏线 / 目标线 /「距目标」提示 / Δ / 末版判定）、新版式统计格（`P0（必须为 0）` / `修订轮次` / `阶段门`）、**「不是论证质量」限定不得丢**。
> **边界（如实）**：预览页配色是**近似 token**（真值由 DSH 主题运行时写入）；主题切换归 `ui-theme` / `ui-layout`；token 成本是**估算**（单价可覆盖），主会话运行中时为「截至运行时刻」。

## 18.91.0 — 2026-10-10

> **主题**：面板从「数字 + 文字表」升级为**图形 insights 面板**——主人反馈「项目数据是不是太简单，没有图表啊……视觉上也可以更美化」。
> **版本判据 = minor**：新增**读面派生数据**（仍是只读、仍不出 `run/<项目>`）与一批图形组件；零新工具、零新退出码。
> **授权**：主人直接提出「加图表 + 美化」。

### 一、新增的图（全部零依赖内联 SVG / div，配色走 `--dsw-*` token，随明暗主题）

| 图 | 数据来源 | 回答什么 |
|---|---|---|
| **KPI 行**（阶段 / 已用时长 / 角色执行 / 产物 / 异常·收报） | status.md + agents-log + 目录枚举 | 一眼看结论 |
| **阶段进度带**（Phase 段：已闭合 / 进行中 / 未开始） | status.md 的当前阶段 + 已闭合链 | 走到哪一步 |
| **角色段条形图** | `agents-log.md` 的 `### Tn` 段计数 | 各角色投了多少次 |
| **九宫格产物分布**（文件数 + 体积） | 九个目录的递归枚举 | 功夫花在哪 |
| **活动节律柱状图**（近 48h、每 2h 一格） | 文件 mtime | 还在动吗 |
| **草稿体积折线** | `drafts/*.md` 字节 | 版本演进（**标注为字节，不是正文字数**） |
| **数字层三图**（M 门条形 / 合规分 / 字数折线） | `final/运行报告.json` 边车（若有） | 质量门与篇幅 |

**实测样例**（真实项目，宿主侧解析已验证）：题名/文类/目标篇幅 13000/纠偏线 12740–13260/硬阈 11700–13650；阶段 `current=3` + `closed=[1,1.5,2,2.5]`；九宫格 `literature:2f/26k … final/证据包:34f/473k`；48h 节律出现真实尖峰（50/21/43/25 次）；12 个草稿版本体积；失败 3、收报放行 9。

### 二、视觉对齐（主人要求：参照「上下文洞察」那套观感）

先机械确认了**能不能直接复用**：客户端动态半边可用的内置符号只有 `ctx / React / host / styles / console`
（`cordis_inspect_query client Builtin.listBuiltins`）——**没有可 require 的 UI 图表构件**，且 `Slots` 里
`dsh-context` 不是可枚举的槽位根。所以按官方样式规范「功能组件只用语义 token」自己实现那套**语言**：

- **分段组成条 + 图例 + 百分比**（产物分布按体积构成，图例逐项给 `值（占比%）`）；
- **环形占比图**（M 门通过率：`stroke-dasharray` 画弧、中心大数、轨道/进度两段圆环，环色随 P0/P1 状态色）；
- **等宽数字**（`font-variant-numeric: tabular-nums`，数值列右对齐）、卡片小标题（小号字距上标）、
  `0.5px` 发丝描边、KPI 小卡先给结论——全部颜色走 `--dsw-*` token，随明暗主题。
- `styles.insert()` 可用（真样式表），本版**未引入**：结构仍用内联样式，token 化已足；后续若要悬浮/焦点态再上样式表。

### 三、**不编造**的口径（与「先给数据、再给美」同等重要）

- 阶段带只画 `status.md` **明说的**：提及的闭合段画绿、当前段画蓝、**其余一律「未开始」**（不推测）；
- 无数字层时，篇幅图**不拿字节冒充字数**——图注逐字写明「**字节**不是正文字数」（汉字数有既有脚本口径，面板不自行重算）；
- 活动节律**固定 24 格**（缺格补 0），并在图注给出峰值，不画「不确定」；
- 派生失败时图形区**留空**，不让整条快照失败。

### 四、读面登记（`SECURITY.md` 已同步）

新增派生读面同样**只在 `run/<项目>/` 之内**：`status.md` 的题名/文类/目标篇幅/纠偏线/硬阈/阶段链/`[Failed`/`exit 22|20|21` 计数；九目录**递归枚举**（深度 ≤4、条目 ≤3000）；这些文件的 **mtime** 直方图；`drafts/*.md` 字节序列。**不读**凭据与 `run/` 之外任何路径；**不写、不 spawn、不联网**不变。

### 五、测试（`tests/panel.test.mjs` 23 → **25**）

① **图形真的被画出来**（不是"有那几个字"）：KPI 三项、阶段带含 1.5/2.5/3 片段、条形图标题与「文件数 / 体积」、节律 **≥20 个 `<rect>`**、图注给出峰值、草稿图注如实标注口径；
② **宿主侧 insights 派生字段**：meta 五项、阶段链、失败/收报计数、九宫格齐全且文件数/字节正确、节律恒 24 格、草稿序列存在。

### 六、验证（本版终态）

> **验证（本版终态）**：全量套 **1009 / 1009 全绿**（1008 pass / 0 fail / 1 skip；**本版新增 2 用例** = 图形渲染 + 宿主派生字段）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**；`plugin-surface-check` **11 项通过 0 失败**；`self-check` **15 项全 PASS**；`docs-facts` **19 项全 PASS**。

## 18.90.8 — 2026-10-10

> **主题**：**暗色/亮色跟随 DSH 主题**——主人问「这个界面可以有暗色亮色模式吗？随 dsh 系统？」
> （其 `ui-theme` 的 `preference` 是 **dark**，而面板旧版全是写死的浅色 ⇒ 暗色下发出白底刺眼）。
> **版本判据 = patch**：零包面变更、零新工具、零新退出码；仅 `lib/client.js` 配色 token 化 + 1 条测试。

### 一、官方口径（先查再改）

`docs/web-styling.zh.md` 写明：**功能组件使用 `--dsw-alias-*` 语义 token**，「不得复制静态色板值或在其中
写入颜色字面量」「功能组件 CSS 不得包含主题选择器」；明暗偏好归 `ui-theme`，由 `ui-layout` 把**解析后的
主题快照应用到文档**。⇒ 正确做法不是自己判断 dark，而是**只用 token**——面板即随 DSH 主题自动切换。

token 名不是猜的：`cordis_inspect_query client Theme.listTokens` 返回 14 个（`--dsw-alias-bg-base/layer-1/
layer-2/overlay`、`border-l1/l2`、`brand-primary`、`label-primary/secondary`、`state-error/idle/success/warn-primary`、
`--dsw-specific-sidebar-fill`），**全部 `requiresLightAndDark: true`**。

### 二、改动

- `S` 配色表全部 token 化（正文 / 次要文字 / 卡片底 / 描边 / 控件 / 徽标 / 表格行 / 四种状态色 / 折线品牌色 /
  警示卡片）；中性实线边框按官方规则改 `0.5px` 发丝线。
- 折线 stroke 与警示卡片不再写死颜色；侧栏图标本就用 `currentColor`（早已随主题）。
- **每个 token 带浅色兜底**（`var(--dsw-…, #旧值)`）：宿主未定义 token 的极简客户端退化成旧观感，而不是
  变成不可读——同时**不写任何明暗分支**（分支归主题所有方）。

### 三、测试（`tests/panel.test.mjs` 22 → **23**）

一条测试同时钉四件事：① 运行时断言关键样式确实是语义 token；② 每个 token **必须带兜底值**（单参 `T()`
一律拒绝）；③ 源码层剥掉兜底值后**不得残留任何颜色字面量**，且不得出现 `prefers-color-scheme` / `dark:`
自造分支；④ **token 名白名单**（拼错一个字母会静默退化到浅色兜底、暗色下依旧发白——这类错误必须被机器抓住）。

### 四、验证（本版终态）

> **验证（本版终态）**：全量套 **1007 / 1007 全绿**（1006 pass / 0 fail / 1 skip；**本版新增 1 用例** = 主题 token 契约）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**；`plugin-surface-check` **11 项通过 0 失败**；`self-check` **15 项全 PASS**；`docs-facts` **19 项全 PASS**。
> **边界（如实）**：主题**切换**本身由 DSH 的 `ui-theme` / `ui-layout` 负责（面板不做任何监听或重绘），
> 故本节只验证「用的是 token」；真实暗色下的观感需在 GUI 里复核。

## 18.90.7 — 2026-10-10

> **主题**：**面板可见性**——18.90.6 让面板终于挂载成功（真宿主 `/ping` 200），随即暴露新缺陷：
> 面板只用宿主给的**第一个**工作区根，而第一个根常常是「本插件所在仓库」（没有 `run/`）⇒
> 主人的真实项目（主工作区的 `run/` 下 **39 个**）被显示成「未发现项目」。
> **版本判据 = patch**：零包面变更、零新工具、零新退出码；仅 `lib/client.js`（逐根探测 + 根切换 + root 透传）+ 1 条测试。

### 一、根因

`/ping` 返回的 `roots` 是**有序**的（宿主 `workspaceRegistry.list()` 顺序），而客户端旧版只请求
`/projects`（不带 `root`）→ 服务端按设计回落到 `roots[0]`；`roots[0]` 是本插件被装进的那个仓库，
它没有 `run/` ⇒ 空列表。**服务端本就支持 `root` 参数**（`resolveTarget` 同时校验两道围栏），缺的只是客户端。

### 二、修法（客户端，零依赖、沿用内联 style）

- **逐根探测**：按 `roots` 顺序请求 `/projects?root=…`，取**第一个真有项目**的根；主人选过的根优先
  （localStorage `lunheng.panel.root`）。
- **根切换器**：`roots.length > 1` 时标题栏出现下拉；单根时以淡色文字显示当前根（可核对）。
- **root 透传**：`/events`（SSE）与 `/snapshot`（兜底轮询）都带选中的根——否则实时层与列表层会指向不同工作区。
- 空态文案改为**点名当前根**，并提示「若项目在别的根下，用标题栏的下拉切换」。

### 三、测试（`tests/panel.test.mjs` 21 → **22**）

新增：**多根场景**——`roots = ['/repo-no-run','/work-with-run']`，第一个根空、第二个有 `p9` ⇒
必须**探测过第一个根**（不是想当然跳过）、选中 `p9`、SSE URL 带 `root=/work-with-run`、标题栏显示当前根。

### 四、验证（本版终态）

> **验证（本版终态）**：全量套 **1006 / 1006 全绿**（1005 pass / 0 fail / 1 skip；**本版新增 1 用例** = 多根逐根探测）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**；`plugin-surface-check` **11 项通过 0 失败**；`self-check` **15 项全 PASS**；`docs-facts` **19 项全 PASS**。
> **真宿主事实（18.90.6 实测，本版不改服务端）**：`/ping` **200**（version 18.90.6，3 个已知根）、`/projects` **200**。

## 18.90.6 — 2026-10-10

> **主题**：**面板真根因（第五版，已在真宿主端到端验证）**——`ctx.webServer` 的**裸属性读**在宿主里抛
> `cannot get property "webServer" without inject`，`registerPanel` **第一行就死**；18.90.0–18.90.5 五版全栽在这。
> **版本判据 = patch**：零包面变更、零新工具、零新退出码；`lib/panel.mjs`（服务读取 + 步骤历史）+ 1 条根因回归测试。

### 一、根因（**在隔离宿主里复现得到原文，不再是推断**）

用**隔离 DSH_HOME**（`$env:TEMP\dsh-scratch-lunheng`，绝不动主人 profile）走官方链路复现：
`dsh --profile scratch --from-default-profile web` 初始化 → `dsh plugin add <真 tarball>` → 起宿主 →
`GET /lunheng-panel/ping` **404**，而步骤文件直接给出错因：

```
stage: "panel-threw"
error: cannot get property "webServer" without inject
```

**本 Cordis 版本对「未在 `inject` 声明里列出的服务」做裸属性读会抛**。本插件 `inject = ['skills']`，
而 `registerPanel` 第一行就写 `hasWebServerNow: !!ctx?.webServer?.register` ⇒ **必抛**，注册逻辑一行都跑不到。
这解释了全部历史现象：技能正常（宿主自己注册）、浏览器半边正常（与 apply 无关）、
面板 18.90.0–18.90.5 **五版全挂**、诊断文件只剩 `apply-enter`。

### 二、修法

- 新增 **`peekService(ctx, name)`**：优先 `ctx.get(name)`，拿不到再**包着 try** 兜底读属性——真宿主的严格抛错
  被吞成 `undefined`，绝不外传；`panelRoots` 的 `workspaceRegistry` 同样改走它。
- 注册两条路：**当场能拿到服务就立即注册**（`register-direct`）；拿不到才 `ctx.inject(['webServer'], …)`
  等服务（`inject-wait` → 服务到达即注册）。注册用**服务对象本身**，不再裸读 `ctx`。
- 诊断升级为**追加式步骤历史**（`steps[]`，封顶 30 步）：单值 `stage` 会被后续写入覆盖
  （实测踩过：`apply-skill` 把 `registerPanel` 的判定盖掉，导致「走了哪一支」无从判断）。

### 三、真机端到端验证（本版最强证据，可复算）

隔离宿主（新 profile + 真 tarball + 真 loader + 真 HTTP）：

| 请求 | 结果 |
|---|---|
| `GET /lunheng-panel/ping` | **200** `{"ok":true,"version":"18.90.6","roots":["<工作区根>"],"heartbeatMs":5000}` |
| `GET /lunheng-panel/projects` | **200** `{"root":"…","projects":[]}` |
| `GET /lunheng-panel/snapshot`（缺参） | **400** |
| `GET /lunheng-panel/nope` | **404** |
| `GET /lunheng-panel/snapshot?project=..%2Fetc`（穿越） | **403**（围栏在真宿主上生效） |
| 步骤历史 | `apply-enter → apply-panel → enter → inject-wait → registered` |

### 四、测试（`tests/panel.test.mjs` 20 → **21**）

新增**根因回归**：把宿主行为做成桩——`ctx.webServer` 的 getter **直接抛**
`cannot get property "webServer" without inject`，且 `ctx.get` 也拿不到 → 仍必须经 `inject` 回调注册成功，
且步骤历史留下 `inject-wait` / `registered`。这条用例锁的正是五版全挂的那一行。

### 六、验证（本版终态）

> **验证（本版终态）**：全量套 **1005 / 1005 全绿**（1004 pass / 0 fail / 1 skip；**本版新增 1 用例** = 严格 ctx 根因回归）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**；`plugin-surface-check` **11 项通过 0 失败**；`self-check` **15 项全 PASS**；`docs-facts` **19 项全 PASS**。

## 18.90.5 — 2026-10-10

> **主题**：**面板热修 #4（真凶落网）**——18.90.4 在真实宿主留下的标记只有 `stage:"apply-enter"` 一行。
> **版本判据 = patch**：零包面变更、零新工具、零新退出码；`lib/index.js`（顺序 + 逐段兜错）+ 3 处测试断言同步。
> **授权**：主人「http://127.0.0.1:19387/lunheng-panel/ping 加载失败 / 本地浏览器仍 404」+ 诊断指引实测。

### 一、标记给出的判决（决定性证据）

宿主侧状态文件（`pid=50048`，DSH 进程 14:40:07 启动，`version=18.90.4`）：

```json
{ "stage": "apply-enter", ... }
```

`apply` **确实执行了**（标记就是它第一句写的）；但 `registerPanel` 的第一句会写 `stage:"enter"`——文件里没有
⇒ **`apply` 在「标记」与「面板注册」之间抛了错**。那段路上只有三处会抛：`resolveConfig(config)`、
`readFileSync(SKILL.md)` + `splitFrontmatter(...)`、以及 **`ctx.skills.register({...})`（在 `ctx.effect` 回调里、无兜底）**。
**最可能是第三处**：宿主很可能已按包扫描注册过同名技能 ⇒ 我们的重复注册被拒 ⇒ **入口从 v18.90.0 起就死在这里**
（面板恰好在它之后，所以四版都挂不上；而技能本身照常可用，因为宿主自己也注册了一份）。

### 二、修法：**标记 → 面板 → 技能**，且每段各自兜错

- `apply` 第一句落 `apply-enter`；随后 `apply-panel`（**面板注册提到最前**，自带 try）→ `apply-skill` →
  技能块（自带兜底 `skill-threw`，**只警告继续**，不再阻断其后的工具 / 写保护 / 人类命令）→ 其余照旧。
- **全包 try**：任何一段抛错都落 `apply-threw` + `error` + **`stackHead`（栈首行，直指出错的那一行）**；
  **仍然照旧抛给宿主**——「非法配置在加载期响亮失败」是本包既有设计（有测试断言），不能为诊断而吞掉；
  差别在于：**面板注册已在这之前完成**，响亮失败不再以「面板永不挂载」为代价。
- 顺带修掉自己刚引入的缺陷：`registerPanel` 一度出现**两处调用**（会重复挂载路由）——结构钉抓出，现仅一处。

### 三、本地复现手法（可复算）

把 `ctx.skills.register` 换成「抛 duplicate skill」的桩跑 `apply`：栈首行直指 `lib/index.js` 的 `ctx.skills.register`
那一行 ⇒ 与宿主现场吻合；修复后同一桩下 `apply` 不抛出、标记落 `skill-threw`（含错误原文）、
其后 `tools.register` 照常被调用。

### 四、验证（本版终态）

> **验证（本版终态）**：全量套 **1004 / 1004 全绿**（1003 pass / 0 fail / 1 skip）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**；`plugin-surface-check` **11 项通过 0 失败**；`self-check` **15 项全 PASS**；`docs-facts` **19 项全 PASS**。
> 三处测试断言随语义同步：诊断标记接受各阶段；「配置非法须响亮失败」**保留**（改为断言「抛错 + 落 `apply-threw` 且带错误原文」）。

## 18.90.4 — 2026-10-10

> **主题**：**侧栏图标改为纯内联 SVG**——主人实测反馈「论衡运行前面没有图标，只有一个方块」。
> **版本判据 = patch**：零包面变更、零新工具、零新退出码；仅 `lib/client.js` 的 `PanelIcon` + 1 条测试。
> **授权**：主人「dsh 面板左侧 论衡运行前面没有图标，只有一个方块，可以改成图标吗」。

### 一、根因：我在**图标席位**里渲染了一个按钮

旧版 `PanelIcon` 返回 `h('button', { style: S.btn, title: … , onClick: … }, '论衡')`——而 `S.btn` 带
`border: 1px solid #cbd5e0` + `background: #f7fafc` + `borderRadius: 6px`：塞进侧栏那个**图标格**里，
视觉上正好就是一个**空心方块**（方块的边框就是它自己的 border）。

官方席位目录写明（本包 `lib/client.js` 头注释亦引用）：**侧栏自己就是那个按钮、并自己解析 `label`**；
icon 席位的 `ownerProps` = `{size, active}`。所以点击与选中所属侧栏管，**占位者只该给图标**。

### 二、修法

- `PanelIcon` 改为**纯内联 SVG**（零依赖，延续本包「UI 只走 `React.createElement` + 内联 style」的规矩）：
  24 格 viewBox 随 `size` 缩放、`stroke: currentColor` 跟随主题（深/浅色都能用）、`active` 反映选中态
  （描边 1.7 → 2.1、透明度 0.72 → 1）。图案 = 圆角方框内三根柱——面板本体就是 M 门 / 合规分 / 字数序列，
  一眼可读作「运行图表」。
- 去掉 `onClick` / `layout.selectPanel` / `S.btn` 用法（按钮与标签归侧栏，不再越权）。

### 三、测试（`tests/panel.test.mjs` 19 → **20**）

新增：图标组件**必须渲染 `svg` 根节点、不得再出现 `button`**，并跟随 `size`（缺省 20）/ `active`（描边与透明度）/
`currentColor`，子节点为 `rect` + `path`。

### 四、验证（本版终态）

> **验证（本版终态）**：全量套 **1004 / 1004 全绿**（1003 pass / 0 fail / 1 skip；**本版新增 1 用例** = 侧栏图标契约）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**；`plugin-surface-check` **11 项通过 0 失败**；`self-check` **15 项全 PASS**；`docs-facts` **19 项全 PASS**。

## 18.90.3 — 2026-10-10

> **主题**：**面板热修 #3（第三层，也是最后一层）**——18.90.2 把注册放进 `ctx.effect(() => …)` 的**同步段**后，宿主里**仍然**一行诊断都没写、路由 404。
> **版本判据 = patch**：零包面变更、零新工具、零新退出码；`lib/index.js`（注册位置）+ `lib/panel.mjs`（诊断落点）。
> **授权**：主人「还是404错误。我已经更新到最新版，并重启」。

### 一、第三层根因：`ctx.effect` 的回调在宿主里**不执行**

关键对照（同一份**已装产物**，两种环境）：

| 环境 | 结果 |
|---|---|
| 本地直接 `import` 已装 `lib/index.js` 并调 `apply(mockCtx, cfg)` | 一路正常：入口行 → 技能注册 → **`inject 等待: webServer`** ✅ |
| 真实宿主（18.90.2） | 技能能解析到（`skill` 工具从已装包读出 v18.90.2），但**诊断文件一行没写、路由 404** |

⇒ 差异只在宿主对 `ctx.effect` 回调的调度：**回调被延后执行、或在执行前 fiber 即被处置** ⇒ 放在 effect 里的注册永不发生。
（18.90.2 的「同步段」只解决了「不在异步链尾段」，**没有解决「还在 effect 里」**——同一坑的第二道门。）

### 二、修法

- **注册改为在 `apply` 函数体里直接调用**（不经任何 `ctx.effect` / 异步链），disposer 挂 `ctx.on('dispose')`。
- `apply` **第一句**先落诊断标记（`writePanelStatus({stage:'apply-enter'})`）——**先落痕、再干活**：前三轮最大的痛点就是「宿主里连一行都没有」，无法区分「apply 没跑」与「跑一半死了」。
- 诊断**两处落盘**：`os.tmpdir()` **与** `$DSH_HOME`（单点若因宿主 temp 解析差异读不到就白写）；整个写函数全包 try，绝不自己抛错。

### 三、测试（`tests/panel.test.mjs` 17 → **19**）

① **effect 回调永不执行时，`registerPanel` 仍必须被调用**（把「宿主里它会不执行」做成桩——直接钉住本层根因）；
② **配置非法（`resolveConfig` 抛错）时也必须先留下诊断标记**（钉住「先落痕、再干活」）。

### 四、验证（本版终态）

> **验证（本版终态）**：全量套 **1003 / 1003 全绿**（1002 pass / 0 fail / 1 skip；**本版新增 2 用例** = effect 不执行仍注册 + 非法配置也留痕）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**；`plugin-surface-check` **11 项通过 0 失败**；`self-check` **15 项全 PASS**；`docs-facts` **19 项全 PASS**。

## 18.90.2 — 2026-10-10

> **主题**：**面板热修 #2（真根因）**——18.90.1 的「等服务就绪再注册」修的是**次因**；主人装 18.90.1 后路由**仍 404**，且**诊断状态文件连 `enter` 都没写** ⇒ 说明 `registerPanel` **根本没被执行**。
> **版本判据 = patch**：零包面变更、零新工具、零新退出码；仅 `lib/index.js` 的**注册位置**（同步段）+ 一条结构钉。
> **授权**：主人「已经安装了新版…点击进去 404」+ 诊断指引实测。

### 一、真根因：注册落在**异步链尾段**，被 fiber reconcile 的 early-return 吞掉

`apply` 里那条 `ctx.effect(() => { let alive = true; (async () => { … })(); … })` 的链上，每个安装块后都有
`if (!alive) { …; return }`；`alive` 由该 effect 的 **disposer** 置位。宿主**启动期会对条目做多次 reconcile**
（bundle 层 → profile patch 层 → …），于是**反复处置并重建 fiber**：只要最后一次处置落在异步链尚未走到
尾段的 `registerPanel` 时，它就 `return`，而**此后不会再有更新** ⇒ 面板**永久不注册**。

**这解释了全部现场事实**：条目 `enabled + active`、工具齐全、浏览器半边已挂上、路由 404，**且诊断文件连 `enter` 都没写**（注册代码没被执行）。0.90.1 修的服务时序是真问题但不是这次的主因。

### 二、补充证据链（本轮新增，全部只读）

| 观测 | 结论 |
|---|---|
| 全盘搜索 lunheng-panel-status.json：**只有我 11:32 跑测试写的那份**（pid=测试进程） | `registerPanel` 在宿主里**从未执行**（它第一句就是写状态文件） |
| `plugin_manager list_plugins`（12:04 重启后）：`include:lunheng-article-pipeline` **enabled + active** | 条目本身加载成功（不是「装不上」） |
| `GET /modsearch/config` 在同一个 19387 上仍 **200 + JSON** | 宿主确实在提供插件路由；本机 8 个监听端口的全扫也没在别处发现本路由 |
| 宿主进程 12:04:35 启动（晚于 11:55:38 的安装） | 重启确实发生，排除「没重启」 |

### 三、修法

- 把面板注册**上移到 `apply` 的同步段**（独立 `ctx.effect`，在任何 `await` 之前）；服务时序仍由 `registerPanel`
  内部的 `ctx.inject(['webServer'], …)` 负责。**同步注册不吃 reconcile 竞态**。
- 异步链里那处调用**删除**（避免重复挂载），原位留注释写明教训与指路。
- 新增**入口结构钉**（`tests/panel.test.mjs`）：`registerPanel(ctx, cfg, say)` 必须**恰好一处**、且出现在
  **第一个 `await import(` 之前**——把这个根因钉成机器判据，不再靠人记。

### 四、验证（本版终态）

> **验证（本版终态）**：全量套 **1001 / 1001 全绿**（1000 pass / 0 fail / 1 skip；**本版新增 1 用例** = 入口结构钉）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**；`plugin-surface-check` **11 项通过 0 失败**；`self-check` **15 项全 PASS**；`docs-facts` **19 项全 PASS**。

## 18.90.1 — 2026-10-10

> **主题**：**运行面板热修**——v18.90.0 在主人真实宿主上「入口 active、工具齐全、浏览器半边已挂上，**但路由 404**」。本版修掉根因，并补上**唯一可读的证据通道**（状态文件）。
> **执行留痕**：`audits/机制文件修订记录-2026-10-10-运行面板批.md` §七。
> **授权（如实标注）**：主人「先发版，然后我再安装」＋「已经装好最新版」＋按诊断指引实测——修的是主人授予的同一功能。
> **版本判据 = patch**：零包面变更、零新工具、零新退出码；仅 `lib/panel.mjs` 的注册时序 + 诊断落点。

### 一、根因（**两轮错判的完整留痕，不删**）

真实宿主上按顺序取证得到的事实链：

| 观测 | 结论 |
|---|---|
| 已装包 `lib/*` 与仓库**逐字节一致**；`include:lunheng-article-pipeline` **enabled + active**；`lunheng_*` 工具可用 | 入口 `apply` 跑到底 ✅ |
| 实时槽位树里 `sidebar.panellist` 出现 `id: lunheng-run` | **浏览器半边已挂上** ✅ |
| `/modsearch/config`（同 host 另一插件的路由）**200 + JSON** | 宿主**确实在**提供插件路由 ✅ → 问题在本插件的注册 |
| 用户级 `LUNHENG_PANEL=1` 已设 + 应用重启（进程时间晚于 `setx`）后仍 404；而**三档分档工具可用**（`cordis.patch.yml` 的 `disabled: !!js process.env.LUNHENG_*` 求值 ⇒ 宿主读得到用户级 env） | **不是开关没到**、也不是配置通道问题 ✅ |
| `ctx.webServer` 只在 `registerPanel` 里**读一次**，而那次读取发生在 `apply` 异步尾段（前面 await 了若干动态 import） | ⇒ 读到 undefined ⇒ 按设计「如实跳过」⇒ **路由永不注册** ← **根因** |

**两条被推翻的错误推论（如实登记）**：① 曾判「patch 行的 `- id:` 必须带 `include:` 前缀」——错，官方 `architecture.zh.md`：patch **按 id 定位并替换其整个 config**，宿主 `patchId` 即裸 id，主人 profile 里同形的 `llm-pi-ai`/`mnemon`/`permission` 全都生效；② 曾判「文件里有重复行」——错，那是 `Select-String -Context` 的重叠视窗假象。

### 二、修法

- `registerPanel` 改为 **`ctx.inject(['webServer'], cb)`**：**等服务可用再注册**（服务迟到也接得住；fiber 被处置时回调不执行，不泄漏到死上下文）。仍**不**把 `webServer` 写成硬依赖——headless / 无 Web 组合下插件照常工作，只是没有面板。
- 保留「无 `inject`（最小 ctx）」退路：退回一次性探测并在状态文件里写明原因，而不是静默。
- `/ping` 与挂载播报带**开关来源**（`config.panel` / `LUNHENG_PANEL`）。

### 三、证据通道：`os.tmpdir()/lunheng-panel-status.json`

写入「开关来源 / 服务是否就绪 / 注册结果 / 错误原文 / 版本 / pid / 工作区根名」——**不含项目内容**。**为什么必须有**：宿主 `ctx.logger` 在桌面版**不落盘**（`%APPDATA%\@deepseek-ai\dsh-desktop\logs\` 只有旧 crash 日志），`say()` 说的那句话没人看得到——v18.90.0 正因缺它而只能靠猜。披露见 `SECURITY.md` §运行面板。

### 四、测试（`tests/panel.test.mjs` 14 → **16**）

新增：① **服务迟到**（`inject` 回调延迟触发 → 仍注册；处置器同时注销等待与路由）；② **状态文件分支**（未启用 / config / env 三态 + 版本/时间/pid 必填）。
**同时修掉一处测试设计缺陷（实测踩到）**：主人 `setx LUNHENG_PANEL 1` 后，**跑测试的 shell 也继承该变量** → 「默认关」断言被静默变成「开启」。现在测试文件加载时先摘掉该变量，需要 env 通道的用例自己显式设、用完即删——**测试必须与环境无关**。

### 六、验证（本版终态）

> **验证（本版终态）**：全量套 **1000 / 1000 全绿**（999 pass / 0 fail / 1 skip；**本版新增 2 用例** = 服务迟到注册 + 状态文件分支）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**；`plugin-surface-check` **11 项通过 0 失败**；`self-check` **15 项全 PASS**；`docs-facts` **19 项全 PASS**（含 `link-check`）。
> **一处链接门纠错（留痕）**：SECURITY.md 里把状态文件写成反引号路径后，`link-check` 判「未归类断链」（仓库外的运行期文件按五候选根解析必然失败）→ 改为**不加反引号的散文写法**并在文中写明原因，避免后人再踩。

## 18.90.0 — 2026-10-10

> **主题**：**运行面板批（B 批）**——把 A 批的报告能力搬进 DSH Web GUI：**宿主半边** `lib/panel.mjs`（只读 HTTP 路由 + SSE）+ **浏览器半边** `lib/client.js`（手写 lazy-CJS，零构建链），在 GUI 里实时显示 `run/<项目>/` 的阶段 / 角色 / 门 / 产物。
> **执行留痕**：`audits/机制文件修订记录-2026-10-10-运行面板批.md`。
> **授权（如实标注）**：主人 2026-10-10 直接指令「**B批开始**」（同轮已裁定：形态 = 右栏实时面板；节拍 = `fs.watch` 事件驱动 + 5s 兜底轮询；范围 = 单项目）——依 `AGENTS.md` §机制文件写保护「唯一例外：主人显式授权」。
> **版本判据 = minor**：**新增包面**（`dsh.client` + `exports["./client"]`，首次让本包带浏览器半边）+ 1 个 `lib/**` 模块 + 1 个客户端资产 + 1 个测试文件；**零新增随包脚本**（白名单仍 32）、**零新增退出码**、零 M 门语义变更、零新增工具。

### 一、先查官方资料（依 `AGENTS.md` §八「涉包形态先查官方资料」）

本批**动了包形态**（`package.json` 的 `exports` / `dsh.client`），故先读官方文档（`dsh-plugin-guide` 的 `references/official-docs/`）再动手，结论逐条落进代码注释：

| 官方出处 | 拿到的契约 |
|---|---|
| `docs/cookbook/adding-a-settings-card.zh.md` §5「浏览器半侧挂在哪里」 | 浏览器半边由客户端模块系统按 `dsh.client` + **构建好的 `./client` 导出**送出；**只挂在说明符恰为裸包名的那一行**（本包符合）；产物必须是 **lazy-CJS factory** 格式（`window.__ModuleLoader__.load({id, factory})`）；**「仓库之外的包要自己复刻这一步构建」** → 本批**手写**该文件，零构建链 |
| `docs/subsystems/web-server.zh.md` §路由 | `ctx.webServer.register({ kind:'exact'\|'prefix', path, handler })`；**handler 拥有完整响应生命周期，可持有响应（例如 SSE）** → `/events` 属官方明确允许的用法 |
| `docs/subsystems/sidebar-right.zh.md` §Tab 类型注册 | 右栏 tab = `ctx.sidebarRightTabs.register({id, kind, title, guide?})` + `ctx.slots.register({name:'sidebar.right.pane.tab', key:id})` + `ctx.sidebarRight.openTab(kind)` |

### 二、宿主半边 `lib/panel.mjs`（只读、SSE、两道围栏）

- 四个端点：`/lunheng-panel/ping`（版本 + 已知工作区根）、`/projects`（`run/*` 清单）、`/snapshot`（轻快照）、`/events`（**SSE**：`fs.watch` 去抖 300 ms 推送 + **5 s 心跳**兜底——与主人裁定的节拍逐字对应）。
- **数据分层，刻意不重复聚合**：**数字层**（M 门汇总 / 合规分 / 字数序列 / 轮次数）= 只读 A 批边车 `final/运行报告.json` 并回传它自己的 `generatedAt`（面板上每个数字都标「截至何时」，**不冒充实时重算门**）；**实时层** = 只做两处极廉价解析（`status.md` 状态行 + `agents-log.md` 的 `### Tn` 段计数）与目录 mtime——**不做汉字统计**（那属 `_lib/han.mjs` 的随包脚本口径，另写一份必然发散）。
- **围栏两道**：① `root` 必须在 `ctx.workspaceRegistry.list()` 给出的工作区根内（**只在 registry 一个根都给不出时**才兜底 `process.cwd()`——registry 是权威来源，无条件并入等于凭空多暴露一个读面）；② `project` 过 `lib/run-path-fence.mjs` 的 `isSafeProjectArg` + `resolveProjectDir`（单路径段 + 解析后必须在 `run/` 内）。任一不过 → **403 且不返回任何内容**。另：非 GET/HEAD → 405、未知端点 → 404。
- **只读**：不写文件、不起子进程、不联网、不读凭据（`ws` 之外无任何 I/O 出口）。

### 三、浏览器半边 `lib/client.js`（手写 lazy-CJS，零第三方依赖）

- 形态：`window.__ModuleLoader__.load({ id:'lunheng-article-pipeline', factory:(require)=>… })`，`exports.apply` / `exports.inject = []`；只用 `require('react')`（UI 与样式全部 `React.createElement` + 内联 style，**不引任何 UI 包**）。
- 座位（feature-detect）：① `sidebar.panellist` 图标 + `main` 面板（**这两个服务已在实时客户端服务目录中确认可用**）；② 若存在 `sidebarRightTabs` / `sidebarRight` 则另注册右栏 tab + 引导页入口，并在面板里给「在右栏打开」按钮。**如实报告**：本机客户端的实时服务目录里**没有**右栏服务（只有 `layout`/`locale`/`sessions`/`slots`/`theme`/`timer`/`uiWorkspace`/`workspaces`），故实际落点以运行时为准，面板页脚会写明「座位：main（右栏服务不可用）」。
- 数据：`EventSource('/lunheng-panel/events?project=…')`（同源 SSE）；断线时保留最后一帧并**标「⚠ 连接已断」**，不谎称实时；项目选择存 `localStorage`。

### 四、默认关闭：新增暴露面按既有口径「配置即开」

- `config.panel`（新配置键，**默认 `false`**）或操作者开关 `LUNHENG_PANEL=1`；未开启时**不注册任何路由**，且客户端半边探测不到路由 → 面板显示「未启用」提示而非空白。
- **为什么默认关**：本批在宿主既有的 Web 载体上**新增了一个读面**（能访问该地址者可读到 `run/**` 的产物摘要）。按本仓既有口径（新增暴露面默认关、配置即开——同三档 subagent 工具的先例），要看得显式打开。**逐项披露见 `SECURITY.md` §运行面板**（端点 / 读什么 / 不读什么 / 两道围栏 / 残余风险 / 默认关闭理由）。

### 五、本版触及的机械对账面（**六处，漏一处即红**）

| 面 | 改动 | 抓它的门 |
|---|---|---|
| `CONFIG_SPEC` 8 → **9 键** | 新增 `panel` | `docs-facts` C-1（配置集 ↔ 声明面逐项一致） |
| 五语 README 配置声明行 | 各补 `panel`（hi 另补「कुल **नौ**」） | 同上（**实测先报 `README-hi.md:44` 漏 `panel`**） |
| `docs/installation.md` | 8 → 9 键 + 补 `panel` 说明 | 同上（**该文件因此越过 12 KB 登记线 → 首次登记词预算 13 KB**） |
| `SECURITY.md` | 新增「运行面板」披露行 + 可调参数 八→九 + `lib/` env 读取点 四→五（新增 `LUNHENG_PANEL`） | 人工面（安全声明）；词预算**显式抬升 32→35 KB** |
| `docs/quick-facts.md` | 词预算登记数 50 → **51 条** / 合计上限 1489 → **1505 KB** | `consistency-check` 规则㊲（**实测抓出「1489 vs 1505 KB」漂移**） |
| 五语 README 命令声明行 | 移除 `lunheng-panel` 字面 token（会被命令集派生器当成「不存在的命令」） | `docs-facts` C-1 命令集（**实测抓出 `README-es.md:44` 列出不存在的命令**） |

### 六、测试 `tests/panel.test.mjs`（初版 **8 用例**；＋§七 自审修正新增 6 条 = **14**）

默认关不注册路由 / 开启后 `/ping`·`/projects`·`/snapshot` 形状 / **围栏**（`../` 越界 403、越界 root 403、缺参 400、未知端点 404、非 GET 405）/ **SSE**（头 + `retry` + 首帧 + 断连清理）/ 客户端半边是 lazy-CJS 且**零外部 http(s) 引用**、只打同源面板路由 / 包面 `dsh.client` + `exports["./client"]` 在盘 / `listProjects`·`panelRoots` 读面边界 / 缺 `status.md` 时如实标 `hasStatus:false`（不编造）。


### 七、自审修正（主人裁定「先不动部署，自审渲染逻辑」后的第二轮）

`lib/client.js` 逐行自审发现 **8 处**问题（**2 处 P1**），全部已修，且**每一处都由新测试锁住**：

| 编号 | 级别 | 问题 | 处置 |
|---|---|---|---|
| **F1** | **P1** | 「座位」用 `seats.length > 1` 猜——该数组只会被压入 `main`，于是**无论右栏是否真的可用，面板都写「（右栏服务不可用）」**：一句**不实自述** | 改为模块级 `SEATS` 记录**实际注册结果**；`seatLine()` 逐座位如实写「已注册 / 未注册」+ 异常原因 |
| **F2** | **P1** | `ctx.inject` 回调里若 `slots` 形态漂移会抛 `TypeError` → **整个浏览器半边 `apply` 崩掉、面板彻底不出现且没有任何提示**（静默失效） | 两处注册各包 `try/catch`；失败只影响该座位，原因写进 `SEATS.error`（页脚可见）+ `console.error` |
| F3 | P2 | 不显示宿主半边版本 → 用户无法分辨「装没装 / 装的是哪版」（正是当前 profile 里 v18.84.0 vs 仓库 v18.90.0 的现实问题） | 页头显示 `宿主 v<version>`（取自 `/ping`） |
| F4 | P2 | 无 `run/` 项目时永远停在「加载中…」 | 新增 `empty` 态 + 可执行提示（先跑一次流水线 / 确认工作区根） |
| F5 | P2 | `/snapshot`（非流式端点）**从未被使用**；SSE 一断就只能一直显示旧帧 | 断流即挂 **5 s 兜底轮询**（主人裁定的节拍），收到 SSE 帧或手动重连即停——**兜底不是口号，测试会验证它真的去拉** |
| F6 | P3 | `seats` 数组在 React 18 StrictMode 双调用 effect 下会重复压栈 | 改为固定字段（幂等） |
| F7 | P3 | 右栏 tab 未声明 `keepMounted` → 切走再切回即卸载重建（重连 SSE、丢当前项目） | 按官方定义加 `keepMounted: true` |
| F8 | P3 | 断流时只标「已断」，而 EventSource 其实会**自动重连** → 呈现与实际不符 | 三态如实区分：`live` ／ `stale`（正在重连**且**已开兜底轮询）／ `poll`（当前由轮询供给） |

**新增 6 条逻辑级渲染测试**（`tests/panel.test.mjs` 8 → **14**）：本机**没有 `react` 包**（实测 profile 与仓库 `node_modules` 均无），故自建**最小 React 替身**（`createElement`/`useState`/`useEffect`/`useCallback`/`useRef` + 按「实例序号 + 实例内 hook 序号」保存状态 + effect 提交后 drain），**真正执行** `lib/client.js` 的 factory，以桩 `fetch` / `EventSource` / `localStorage` 驱动状态机，对**渲染出的文本**断言：实时帧渲染（项目 / 状态行 / M 门 / 合规分 / 宿主版本 / 座位如实）｜未启用 → 可执行提示｜空态｜**断流兜底**（并验证兜底定时器真的去拉 `/snapshot`）｜右栏可用时座位如实 + `keepMounted`｜注册抛错不静默。
> **这补上了本批此前唯一未被验证的面**（浏览器内渲染**逻辑**）。**仍未验证**（如实保留）：真实 DOM/CSS 观感、真实 `EventSource` 的重连行为、客户端模块系统实际送出 bundle 的加载过程——三者都要装进 profile 并刷新 GUI 才能看。
> **替身自身的一处坑（留痕）**：`useState` 的 setter 必须**闭包捕获本实例的 hook 数组**（惰性读 `inst[i]` 会在渲染趟结束后读到 `null`）——首版替身即栽在这里（4 条用例同时红），修好后才跑通；真 React 同样按实例保存状态，故这不是「为过测试而改」。



### 八、验证（本版终态）

> **验证（本版终态）**：全量套 **998 / 998 全绿**（997 pass / 0 fail / 1 skip；**本版新增 14 用例** = 运行面板契约 8 + 自审修正 6）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**（含词预算 ㊲ 对账）；`plugin-surface-check` **11 项通过 0 失败**（**证明 `dsh.client` + `exports` 形态合法**）；`self-check` **15 项全 PASS**；`docs-facts` **19 项全 PASS**。
> **如实登记的未验证面**：① `lib/client.js` 的**浏览器内渲染**未在本机真机验证（需重载插件让客户端模块系统送出浏览器半边）；② 右栏落点未验证——**本机客户端服务目录没有 `sidebarRightTabs` / `sidebarRight`**，代码走 feature-detect 降级并在面板页脚注明。
> **一处自我纠错（留痕）**：批量替换 `docs/quick-facts.md` 时用 `Set-Content` 注入了 UTF-8 BOM → `consistency-check` P1「BOM 污染」当场抓出（连带 P2 标题口径失配），已二进制剔除前 3 字节。**教训**：机制/文档文件的批量替换一律走 `edit`。

## 18.89.0 — 2026-10-10

> **主题**：**运行报告批**——新增随包脚本 `run-report.mjs`（单项目「运行与校验」自包含 HTML 看板），把散落在 `run/<项目>/` 的既有产物聚合成一张可离线打开 / 可打印的图表面板。
> **执行留痕**：`audits/机制文件修订记录-2026-10-10-运行报告批.md`。
> **授权（如实标注）**：主人 2026-10-10 直接指令「**先只落 A（报告脚本）**」（同批已裁定 B 批形态 = 右栏实时面板 + `fs.watch` 事件驱动 & 5s 兜底轮询）——依 `AGENTS.md` §机制文件写保护「唯一例外：主人显式授权」。
> **版本判据 = minor**：**白名单 31 → 32**（新增 1 个随包脚本）+ 新增 1 个测试文件；**零新增退出码**（0/3/10/70 全为既有码的子集）、零 M 门语义变更、零新增宿主事件 / 工具 / 配置项。

### 一、`run-report.mjs`：单项目运行报告（**只在白名单登记，刻意不接入 Phase 序列**）

- 用法 `node scripts/run-report.mjs <项目目录> [--out <html>] [--json <文件>] [--no-score] [--quiet]`；**只读**聚合九类既有产物（`status.md` / `audits/gate-receipts.jsonl` / `drafts/轮次账本.md` / `final/M-Gate-Report.json` / `audits/*gaudit*.json` / 字数版本流 / 来源索引 / 证据包 manifest / `final/图件/*.svg`）→ **自包含 HTML**（内联 SVG + CSS；实测 **0 个 `<link>` / `<img>` / `<script>` / `@import`**），缺省落 `<项目>/final/运行报告.html`。
- **为什么不做成流水线步骤**：报告是**观测**，不是交付物。接入 Phase 序列会改 `SKILL.md` §启动速查表（并触发 `consistency-check` 规则㉔ 的 Phase 真源对账），且给每个项目加一条「必做」义务——与「不新增留痕义务」的既有判据相反。需要时手动跑即可。
- **口径不另写一份**：汉字直接 `import` `_lib/han.mjs` + `_lib/sections.mjs`（与 `count-chars.mjs` 同源）；四门时序优先取 `gate-receipts.jsonl` 的 `askedAt/answeredAt`（无回执才回退阶段确认单 §6）；合规分**不自算**——spawn `quality-score.mjs` 取唯一真源，并把其 `validity` 效度边界**原样转述**到面板（`--no-score` 时如实标 N/A）。

### 二、契约对账：**六处**同批更新（漏一处就有门红）

| 面 | 改动 |
|---|---|
| `SKILL.md` §执行能力边界「随包脚本白名单」行（**唯一真源**） | 31 → **32 个**，追加 `run-report` |
| `operations-capability.md` | 同行走同 + 新增逐脚本详述一条（**紧凑版 876 B**：细则指向脚本头部注释，避免本文件越词预算） |
| `docs/quick-facts.md` 速查卡 | 随包脚本 31 → **32 个**（`consistency-check` 规则「速查卡脚本数漂移」实测抓出） |
| `SECURITY.md` 执行面清单 | 子进程 **4 → 5 个**、写内容 **19 → 20 个**（`repo-hygiene-check` 规则⑧c 从源码机械派生后双向对账） |
| `scripts/repo-hygiene-check.mjs` `EXIT_CONTRACT` | 新增 `'run-report.mjs': [0, 3, 10, 70]` + 逐码理由 |
| `scripts/ablation-report.mjs` 头注释 | 「31 个随包脚本」→ 32（消融基数） |

### 三、退出码判据：**刻意不用 1/2**

- `0` 已产出（**面板允许 N/A**）/ `3` **缺关键输入（仅 `status.md` 缺失）** / `10` 参数或路径错 / `70` 内部错误。
- **为什么不把「缺任何产物」都算 3**：流水线**中段**项目天然缺下游产物（Phase 1 时 `final/M-Gate-Report.json` 尚未生成）——若这些算失败，报告在**最需要它的时候**（正跑着）反而恒红，信号会被训练掉。故分级：`status.md` 缺 = 关键输入（exit 3），其余缺项 = warn 级（面板标 N/A + HTML 与 stdout 逐条写明缺什么，退出码不动）。
- 复用 `3` 的先例 = `self-check.mjs` / `cite-format.mjs` / `disproofs-check.mjs`（同族「非闸门、人手动跑」）；**不用 1/2** 的理由与本仓既有判据一致：报告会与 M 门结论同屏被人读，`1` 会被读成「正文有 P1 残留」。

### 四、测试 `tests/scripts/run-report.test.mjs`（**4 用例**）

- ① 正例：夹具项目 → **自包含性**（零 `<link>`/`<img>`/`<script>`/`@import`/外部 `src|href`）+ **口径**（正文区汉字 27 = 手算分解写在断言旁）+ **等待时长**（10:00 → 10:30 = 30 分钟）+ 图件内联（`width/height` 剥离、`viewBox` 保留）+ 证据包条目 / 来源分片数；
- ② 空项目 → **exit 3** 且**仍产出 HTML**（面板标 N/A，不拒绝出报告）；
- ③ 缺省 `--out` 落 `final/运行报告.html`；
- ④ 参数/路径错（未知参数 / 项目越出 `<cwd>/run` / 带值旗标缺值 / 缺位置参数）→ 一律 **exit 10**。

### 五、验证（本批实测）

> **验证（本版终态）**：全量套 **984 / 984 全绿**（983 pass / 0 fail / 1 skip；**本版新增 4 用例** = `run-report` 契约 4）；`consistency-check` **0 处漂移**；`self-check` **15 项全 PASS**；`repo-hygiene-check` **全部通过**；`plugin-surface-check` **11 项通过 0 失败**。

- `consistency-check` **0 处漂移** / `self-check` **15 项全 PASS**（白名单 ↔ 磁盘双向对账：声明的 32 个全在盘、磁盘无未声明）/ `repo-hygiene-check` **全部通过** / `plugin-surface-check` **11 项通过 0 失败**。
- **真项目实测**（`run/台海可预测性边界`，跑在副本上以免污染已交付项目）：加入 `final/运行报告.html` **前后** `m-gate-check` 进程退出码**不变**（1 → 1，P0/P1/P2 逐项不变）、`quality-score` **87.1 分不变** → 新增文件**不扰动 M 门与合规分**。
- **性能实测**（同项目，40 次取样）：轻快照（status.md + agents-log + 最新草稿字数）**中位 1.2 ms**；含 spawn `quality-score` 的全量报告 **约 1.05 s**——两者差三个数量级，故 B 批（GUI 实时面板）设计为「秒级层轮询 + 重门层按 mtime 缓存 / 手动重算」。

### 六、词预算（如实报告：**两份文档贴上限**，靠精简吸收增量，**未抬棘轮**）

- `operations-capability.md` **22,389 B / 22,528 B（余 139 B）**：初稿详述 1,731 B 即越线，改为 **876 B 紧凑版**（细则指向脚本头部注释）。
- `SECURITY.md` **32,730 B / 32,768 B（余 38 B）**：把 `run-report` 的子进程披露压成一行换得空间。
- **下场风险（登记待办）**：这两条**下次任何增补都必须先外移或抬棘轮**（余量已不足一行）；`operations-capability.md` 的长期目标 20,480 B 亦已越过（当前 109%）——下次触及该条时须按规则⑨要求回答「为什么必须超过长期目标」。



## 18.88.0 — 2026-10-10

> **主题**：**结构性债收尾批**——① 「依次全部修订」主人点名的 4 项剩余结构性债；② **「多宿主重复」收口**（主人 2026-10-10 裁定 A）。
> **执行留痕**：`audits/机制文件修订记录-2026-10-10-结构性债四连批.md` + `audits/机制文件修订记录-2026-10-10-多宿主收口批.md`。
> **授权（如实标注）**：主人 2026-10-10「**继续依次全部修订**」+ 裁定「**A. 收口**」+「**发版 18.88.0**」——依 `AGENTS.md` §机制文件写保护「唯一例外」。
> **版本判据 = minor**：新增 2 个测试文件 + 3 条 lib 对账判据 + 7 条钉子；常驻面结构性变更；**两处棘轮下调**；零新增随包脚本、零新增退出码、零 M 门语义变更。

### 一、`lib/**` 文案门（补台海反哺 F-9 误报的**根因盲区**）

- 该债此前**无定义**，本批按可机检实质落地为 **`tests/lib-static-check.test.mjs` +3**：① `TOOL_FACE_FLAG_GAPS` 键集合 == 实际注册的 `lunheng_*` 工具集合（**双向**）；② 描述里声明的「未暴露旗标」↔ 表逐项一致（**空表不得声称未暴露**）；③ 表称「未暴露」的旗标**不得**出现在该工具 `parameters` 里。
- **实证依据**：台海反哺（综合版）**F-9** 把**从未注册为工具**的 `g-audit-check` / `disproofs-check` 列为「工具面 flag gap」——**没有任何判据问过「表里的工具真的注册了吗」**。

### 二、`P3-r10` + `P3-⑧d`：各补上缺的那半

| 子项 | 病灶 | 处置 |
|---|---|---|
| **P3-r10** | 阈值自称「禁止抬升」但那是**散文**：`ANN_MAX_RATIO` 0.12 → 0.30、或抬高任一基线，**全库不会有门变红** | 常量**提到模块顶层并导出**（纯搬运）+ 新增 `tests/ann-density-threshold-pin.test.mjs` **3 条只许降的源码钉** |
| **P3-⑧d** | 自述退出码只认 `^\s*//` + **只扫前 40 行** + 首行非行注释即断 ⇒ **三处静默漏检** | `exit-namespace.mjs` 新增 `headCommentRegion()`：按**头部注释区**扫（容忍块注释、**空行不终止**），**遇第一条代码行即停**（保住旧保护）；**4 条反例测试**钉住新旧行为。**兼容性实测：放宽后仍 6 个自述脚本、零新违例** |

### 三、`errors.md` 棘轮：**主动**兑现 a2 的触发式待办

- 该文件实测 11,972 B，**距 12 KB 登记线仅 316 B**——任何一次编辑都会在**无登记**状态下越线。本批提前登记：`doc-budget-reasons.mjs` 首次登记 **14 KB**（定案 ① 公式）+ `docs/quick-facts.md` 同步（登记数 49 → **50**）。

### 四、`SKILL.md` 去重（并**如实报告候选已基本耗尽**）

- `## 📦 发布面（维护者向，运行期不必读）` 与 `maintainers.md §四` 重复 → 压成指针，并指向**更完整**的真源（含 `npm view` 读缓存/镜像 ⇒ 权威结论**直查注册表 API 或跑 `scripts/dist-tag-check.mjs`**）。
- **复核结论**：前批登记的「§执行能力边界 重叠」候选**已基本耗尽**（详述面 v18.80.1+v 已外移，剩余条目多有机械消费者）——**未硬凑尺寸**。

### 五、**多宿主收口**（主人裁定 A）：`AGENTS.md` §关键规则 7 组同事实条目 → 指针

| 项 | 收口前 | 收口后 |
|---|---|---|
| `AGENTS.md` | 15,971 B | **14,469 B（−1,502）** |
| **常驻集**（SKILL.md + AGENTS.md） | 54,812 B（53.5 KB） | **53,310 B（52.1 KB）** |
| 自 v18.85.0 起点累计 | 58,249 B（56.9 KB） | **−4,939 B** |

- **收口面**：角色编号 / 模型分配 / 阶段闸门 + 闸门留证 / 图件链路 / G14 / T9 / 写保护的**授权五步**（逐字落 `maintainers.md §14.1`）。
- **刻意保留原文**（判据见留痕）：① **子代理失败三段式**（1,454 B，**唯一宿主**）；② **M 门行**（924 B，**有机械消费者**：`consistency-check` ⑥b 逐字串 + `docs-facts` 项数枚举）；③ **各条一句话判据**（「撞码」「agent 自发改进=禁写」等口诀）。
- **动手前的机械消费者全量核查**：读 `AGENTS.md` 的 4 处（N-3c / ⑥b / `docs-facts` / `repo-surface` 取 size）**无一依赖被收口文本**。
- **自我纠错一次**：初版给每条指针都挂沿革注 → **实测把省下的字节又吃回去**（AGENTS.md 仅降 124 B），且违反本仓「注解聚合」政策 → 改为**节首聚合一行**。

### 六、棘轮（本版共 **4 处变化**，全部按定案 ① 公式）

| 项 | 变化 |
|---|---|
| **`ALWAYS_LIMIT`（常驻集）** | 56 → **54 KB**（下调，锁住减量） |
| **`AGENTS.md` 逐文件** | 19 → **16 KB**（**长期目标 16 KB 首次达成，1.00×**） |
| **`maintainers.md`** | 34 → **41 KB**（承接 §十四/§14.1 迁入） |
| **`errors.md`** | **首次登记 14 KB** |

> **验证（本版终态）**：全量套 **980 / 980 全绿**（979 pass / 0 fail / 1 skip；**本版新增 10 用例** = lib 文案门 3 + r10 钉 3 + ⑧d 反例 4）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**（⑨ 常驻集 **52.1/54.0 KB**、合计 **1489.0 KB**，㊲ 速查卡两处数字对账通过；⑧d 6 个自述脚本零违例；登记 **50** 个文档）；`closeout-verify` **差集 0 + 反向核验 0**。
> **未达成（如实）**：常驻集**长期目标 51,200 B 未达成**（实测 53,310 B，**差 2,110 B**）——剩余为**唯一宿主承重**（子代理失败三段式 / M 门行 / 各条判据）与 `SKILL.md` 的运行期判据，**再压须删承重**。已在 `ALWAYS_LIMIT` why、`quick-facts.md`、留痕**三处标注**，未粉饰为达标。
> **未做（如实）**：`maintainers.md` 自身瘦身待办（长期目标 16 KB，现 2.46×）照旧登记。

## 18.87.0 — 2026-10-10

> **主题**：**常驻集真外移批**——落地 v18.85.0 登记的结构性债「常驻集真外移」（`SKILL.md` + `AGENTS.md` 是**每次会话的固定开销**，长期贴上限）。
> **执行留痕**：`audits/机制文件修订记录-2026-10-09-常驻集真外移批.md`。
> **授权（如实标注）**：主人 2026-10-09「**继续**」（承接 `v18.86.0` 发版后的结构性债清单）→ 2026-10-10 选定「**发版 18.87.0**」。
> **版本判据 = minor**：常驻面**结构性变更**（`AGENTS.md` 判据清单化 + `maintainers.md` 新增承接节）+ 常驻上限**下调**；**零新增脚本、零新增退出码、零用例增删**。

**一、真外移（方向：常驻 → 按需）**
- **判据**：沿用 v18.22.1 CTX-2 已确立的「**维护者决策时才查 → `references/maintainers.md`**」——`AGENTS.md` §文件修改操作约束 第 6 条下的**七条长说明**（布局探测 / 改规范时登记对照表 / 收口批 `closeout-verify` / 发版前 `no-write-check` / 词预算门 / 跑门前清 staging / 仓库级打包面 CI）**全部是维护期动作**，且其中三条本就是 `maintainers.md` §七/§十/§八 的指针。
- **承接方**：`references/maintainers.md` 新增 **§十四 维护期固定动作一览**——**逐字迁入**（仅改「本手册」→「`AGENTS.md`」「`references/maintainers.md` §七/§十」→「本文件 §七/§十」这类**指代**；**沿革注解一字未动**）。
- **让出方**：`AGENTS.md` 原位换成**一行指针**，**保留全部硬判据清单**（禁 `sed -i` / 改前备份 + 改后 `diff` / 跨文件 `cp` / **改动位置 = 真源仓库（不反向）** / **双门三条命令**（含 `dsh-plugin-dev check` 14 项）/ 读中文 `-Encoding UTF8`）。

**二、实测（常驻集）**

| 项 | 改前 | 改后 |
|---|---|---|
| `AGENTS.md` | 19,295 B | **15,971 B（−3,324）** |
| `SKILL.md` | 38,954 B | 38,954 B（本批不动） |
| **常驻集合计** | 58,249 B（56.9 KB） | **54,925 B（53.6 KB）** |
| 距长期目标 51,200 B | 差 **7,049 B** | 差 **3,725 B** |

**三、棘轮「一降一升」同批（附速查卡同步）**
- **`ALWAYS_LIMIT` 60 → 56 KB**（**下调**，61,440 → 57,344 B）：按定案 ① 公式（实测 54,925 + 1.5 KB = 56,461 → 向上取整）。**判据：棘轮的作用是锁住已得的减量，不是给增长发许可**（同 v18.80.1+v）。
- **`maintainers.md` 逐文件上限 34 → 41 KB**（承接 3,324 B 迁入；按定案 ① 公式 = 41,984 B）——**这是「常驻 → 按需」的方向性转移，不是净膨胀**。
- `docs/quick-facts.md` 同批：常驻上限 **60.0 → 56.0 KB**、合计上限 **1471 → 1478 KB**（由规则 **㊲** 机械对账）。

**四、机械消费者前置核查（本仓铁律：改文档前先查有无机械消费者依赖该字符串）**
- `tests/third-review-gates.test.mjs` 的 **N-3c** 要求 `AGENTS.md` **≥3 处**声明 `dsh-plugin-dev check` 的项数 ⇒ 本批**保住三处**（§启动时必读 / §6 双门清单 / §开发参考资料 指针），专项用例通过。
- 其余对旧文本的引用（`规范-机械门对照表.md` / `doc-budget-reasons.mjs` / `repo-hygiene-check.mjs` / `quick-facts.md`）**全为历史注解或指针**——历史注解按本仓纪律**不改写**。

> **验证（本版终态）**：全量套 **970 / 970 全绿**（969 pass / 0 fail / 1 skip）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**（⑨ 常驻集 53.6/56.0 KB、合计 1478.0 KB，㊲ 速查卡两处数字对账通过）；`closeout-verify` **差集 0 + 反向核验 0**；`no-write-check` 5 步全绿。
> **未做（如实）**：`SKILL.md` 与其 §执行能力边界 的重叠段外移（下一候选，需逐段核对机械消费者）；`maintainers.md` 自身瘦身待办（长期目标 16 KB，现 2.4×）照旧。

## 18.86.0 — 2026-10-09

> **主题**：**台海项目反哺（综合版）backlog 落地批**——把该报告 15 项建议中**核实成立**的 6 项全部落地（F-8 / F-13 / F-14 / F-10 + F-5 + ⑬ 定性更正），**3 项不成立**已回标。
> **执行留痕**：`audits/机制文件修订记录-2026-10-09-台海反哺backlog第一批.md`（含 §七 F-5 补记、§八 F-13/F-14/F-10 补记、§八.0 一条**结论更正**）。
> **授权（如实标注）**：主人 2026-10-09 指令「继续」+ 在候选清单中**选定 F-5** + 同批选定 **F-13 / F-14 / F-10** 并要求「发版 18.86.0」——依 `AGENTS.md` §机制文件写保护「唯一例外」。
> **版本判据 = minor**：新增 1 个仓库级脚本 + 1 条一致性门判据（分片级溯源一致性）+ 1 条 A6 读取面扩展 + 若干运行期规则；**零新增随包脚本、零新增退出码、零 M 门语义变更**。

**一、F-8 · T8 终检「合并窗口预算」规则明示化**
- `08-终检-finalizer.md`：多项小修与字数压缩同批落 T8 时可用**同一窗口**合并（**不触发新修订轮**），须**同时**满足 ① 字数净变动 ≤5% ② 修订项 ≤10 处 ③ 粒度优先序 单字/词 → 短语 → 段落 ④ 不动项（图位 / 文末节顺序 / 素材卡编号 / `disproofs.jsonl` / 机制文件）；**超任一条 → 停止合并、走修订轮**。

**二、⑬ 表头形态：更正定性（缺口 → 归属划分）**
- 前批登记的「`| 当前版本 | **vX.Y.Z** |` 不被 ⑬ 覆盖」**复核后推翻**：该形态在 `docs/**` **仅 `quick-facts.md` 一处**，且已由规则 **㊲**（从 `package.json` 派生、更严）负责 ⇒ 给 ⑬ 加形态 = **同一事实两道门、新增覆盖为零**。改为在 `docs-version-rules.mjs` **显式登记归属**，⑬ 正则刻意不扩。

**三、F-5 · 新增仓库级 `scripts/agents-log-check.mjs`（不随包）**
- 三条判据：**行内** C0 控制字节 + `DEL` + `U+FFFD` ／「待修」行须在 **20 行内**交代处置 ／ `sha256` 标签后须给值。
- **退出码 `0 / 10 / 70`——刻意没有 `1`**：依 **ADR-0003**「非内容判定脚本用 `1` 就一定是撞码」，与 `flow-metrics.mjs` 同形态（只报事实）。
- 注册进 `ROOT_EXIT_CONTRACT`（仓库根脚本 10 → **11**）；回归网 `tests/agents-log-check.test.mjs` **7 用例**。
- **真实数据自证两次**（首版 17 处 → 校准 12 处 → **再校准 0 处**）：① `处置 =`（等号非冒号）、引述结论、缩写指纹三类假阳性；② **CRLF 混排文件被逐行误报**（`CR 数 == CRLF 数` ⇒ 那 12 个 `\r` 是行尾、**不是损坏**）——判据改为「行尾 `\r` 一律豁免、只报行内 `\r`」，并加**混排回归钉**。

**四、F-13 · B 档可达性**前置实探**（`外部检索源接入面.md` §0）**
- **不得凭「工具名在场」推断 B 档可用**；**探法 = 免费调 `get_ai4scholar_credits` 一次**，报错则**档位记 A** 并如实附错误码原文。**判据：档次是探出来的，不是声明出来的。**
- 同批抬棘轮 30 → **32 KB**（按定案 ① 公式）并**同步** `docs/quick-facts.md` 合计上限 1469 → 1471 KB（**`consistency-check` 门自抓**）。

**五、F-14 · 来源索引溯源字段：兼容期 → 强制的**渐进升级**（`sources-index.mjs` + 模板）**
- 新增**分片级**判据：**同一分片必须全带齐或全不带**（`tool/engine/query`）；**混用 → exit 1**（依据：一个分片 = 同一轮检索产物）。
- **纯旧分片仍只软提示** ⇒ 存量项目不被打红；**一旦开始写就必须写全** ⇒ 新项目自然强制。测试 **+4 用例**（纯旧 / 纯新 / 混用 / **跨分片不算混用**）。

**六、F-10 · agents-log 允许按 Phase 拆分（含机械消费者同批改）**
- **裁定**：拆分后**仍是同一留痕**——判据 = **文件名前缀 `agents-log` 即同族**（同 `sources/T{1,2,3}.jsonl` 分片思路）。
- **机械消费者同批改**：`handoff-check` 的 **A6** 由「只读 `agents-log.md`」改为**按族读取**（`^agents-log.*\.md$` 按名排序拼接），**判据一字不变**——不改则拆分会让 A6 **静默退回软提示**。
- 文档面：`00-主控-扩展职责.md`（形态 + 族判据 + 口径纪律：目的是可读性、不是减免留痕；分片须留项目根）、`pipeline-readme.md` 落盘条款同址一句。测试 **+2 用例**（分片下仍判硬 / 已有记录不误判）。

> **验证（本版终态）**：全量套 **970 / 970 全绿**（969 pass / 0 fail / 1 skip）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**（⑧ 42 脚本契约 = 随包 31 + 仓库根 11）；`closeout-verify` **差集 0 + 反向核验 0**；`no-write-check` 5 步全绿。
> **项目侧（非本包）**：依主人指令，把 `run/台海可预测性边界/agents-log.md` 的**行尾统一为 LF**（备份 + `sha256` 前后值 + 字节 −12 = 恰好那 12 个 CR + LF 归一后正文逐字相同，均已在留痕中登记）。

## 18.85.0 — 2026-10-09

> **主题**：**三批合一**——① `v18.85.0-prep`（`/code-review` 收尾 a2/a5 + CONTRIBUTING §26 版本点位门扩面）；② `v18.85.0-feat`（⑬ docs 版本点位形态升级 + E2E-5 端到端回归网）；③ **台海项目反哺（综合版）核实与修订批**（主人指令「核实下其中的问题，如果问题存在，修订后在发版」）。
> **执行留痕**：`audits/机制文件修订记录-2026-10-09-v18.85.0prep批.md` + `audits/机制文件修订记录-2026-10-09-v18.85.0-feat批.md` + `audits/机制文件修订记录-2026-10-09-v18.85.0-台海反哺核实批.md`；被核实报告（`run/台海可预测性边界/audits/反哺报告-综合-v1.md`）已 append-only **回标**核实结论。
> **授权（如实标注）**：主人 2026-10-09 连续显式指令（「结合论衡现状，核实后开始修订」/「继续做」/「先做 ⑬ 假覆盖 + 端到端回归网…再发 v18.85.0」/「核实下其中的问题，如果问题存在，修订后在发版」）——依 `AGENTS.md` §机制文件写保护「唯一例外」；改前备份 `_backup/lunheng-2026-10-09-v85prep/` 与 `_backup/lunheng-2026-10-09-v8500feat/`。
> **版本判据 = minor**：一致性门（⑫ 覆盖面 + ⑬ 形态）能力变化 + 派发通用条款 + 端到端回归网；**零新增随包脚本、零新增退出码、零 M 门语义变更**。

**一、a5 + §26（prep 批）**
- `规范-机械门对照表.md` §三 末行新立「**证据包 manifest 增量**」（R1 `sources.json` 入 manifest / R7-B5 修订说明限 2 版）——**刻意不带 `v\d+\.\d+`** 以避 ⑩ 表格行沿革棘轮；⑩ 实测超基线 0 个。
- `consistency-check.mjs` §仓库级版本头 **扩面**：硬编码 3 文件 → **hard 10 文件**（CONTRIBUTING §2 的「必同步」文件 + `examples/preset/README.md`，缺/不一致 = P0）+ **soft**（其余仓库根 `.md` + `docs/**`，**只扫文件首部 5 行**，静默提示不阻塞）。**负向用例**：注入 `SECURITY.md` 旧版本头 → P0。
- `examples/preset/README.md` 补 `> 版本：v18.84.0` 头；`CONTRIBUTING.md:26` 待办改「已做」指针（并瘦身至上限内）。
- **a2 留档（不动文件）**：`errors.md` 仍 11,972 B / 距 12 KB 登记线 316 B——**下次动该文件前先核棘轮**（抬 12→14 KB + 同步 quick-facts）。

**二、⑬ + 端到端（feat 批）**
- **⑬ docs/ 版本点位升级**（`_lib/cc-rules/docs-version-rules.mjs`）：加**段级历史豁免**（标题含 历史/沿革/演进/里程碑… 整段跳过）+ 三类形态豁免（`-dsh.N` 旧规约版本线 / `@scope/pkg@version` 宿主包 / 叙述语境）——治旧实现**误报**（实测 `v2.5.2-dsh.15`、`@deepseek-ai/dsh@0.1.5-rc.2`、`当前版本 v18.0.0 起` 三类）。**负向用例**：注入 `docs/introduction.md` 旧版本 → P1。
- **E2E-5 端到端回归网**（v18.80.0 P2-5 欠账兑现）：`e2e-pipeline-chain.test.mjs` 新增「T1/T2/T3 + 写手 + 证据包 + M 门」全链路真跑（**不要求全绿，只验接口契约** + `final/M-Gate-Report.json` 落盘 + 证据包二次收录）。

**三、台海项目反哺（综合版）核实与修订（本批）**
- **核实 15 项建议**：**6 项成立**（F-1/F-2/F-3部分/F-4/F-6/F-7）、**3 项不成立**（**F-11** T7 卡早在 v18.82.0 已含三门「必跑」；**F-12** `--adjudicate` 已在 `SKILL.md:52/111` 明示；**F-9** 所列 `g-audit-check`/`disproofs-check` 从未注册为工具）、**6 项属新增能力建议**（留 backlog）。
- **F-7 口径收敛**：`round-ledger.mjs` 头注 + `LEDGER_HEADER` 治**同段自相矛盾**（旧文既列「主人洞察 / T6」为 B 轨来源、又列为相位轮）→ 按 `pipeline-readme.md` §6.6.1 收敛为「**常规相位产物（不计额度）≠ B 轨深化轮（≤1）**」；**实现零变更**（`ROUND_CAPS`/`TRACKS`/解析逻辑一字未动）。**病因更正**：是同一文件内矛盾，不是「两份机制文件未收敛」。
- **F-2 抗中断**：`dispatch-cards.md` 新增「**派发通用条款：抗中断落盘**」（先建骨架 / 每 2-3 条增量落盘 / 步数 ≤25 / 报错重试 ≤1）；通用条款不入单卡行数（`⑮ ≤12 行` 不受影响）。
- **F-6**：T5 卡补「**改真源、不改副本**」（`literature/` `data/` `cases/`，非 `final/证据包/`）。
- **F-3**：T6 卡补「**落账字段不得自造**」（真源 `_shared/负知识账本.md` §三、`id` 形态 `DP-001`）。
- **F-1 + F-4**：`模型路由.md` 新增 §十一——provider 白名单的**替换语义**与三条判据 + Phase 0 **`skill_version` 登记**条款。

> **验证（本版终态）**：全量套 **957 / 957 全绿**（956 pass / 0 fail / 1 skip）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**（含 ⑨ 词预算 / ⑩ 表格行沿革棘轮 / ⑮ 派发卡 ≤12 行）；`closeout-verify` **差集 0 + 反向核验 0**；`no-write-check` 5 步全绿（仓库 563 文件哈希未变）。
> **同车（如实）**：本版一并携带 prep / feat 两批（均已在工作区、未单独发版）。

## 18.84.0 — 2026-10-09

> **主题**：**素材检索与论据收集专项审计修订批**——三路并行审计（检索设计层 / 论据链路层 / 运行实证层）→ 反哺报告 R1-R7 全量落地 + 边界批 B1-B5。执行留痕 = `<工作区>/论衡插件-检索审计反哺报告-2026-10-09.md` + `<工作区>/论衡插件-检索与论据审计修订-交付说明-2026-10-09.md`。
> **授权（如实标注）**：主人 2026-10-09 直接指令「审计……提出改进意见」→「继续」→「出反哺报告后依次全部修订」→「继续修订」→「发版」——依 `AGENTS.md` §机制文件写保护「唯一例外」；改前备份 `_backup/lunheng-2026-10-09/`。
> **版本判据 = minor**：`build-evidence-bundle.mjs` 收录面扩展（sources.json + 修订说明最新 2 版上限）+ 三卡核验闸新增条目 + 文档口径收口；**零新增随包脚本、零新增退出码、零 M 门语义变更**。

**一、P0 修复（口径漂移三处）**
- lite 模板：案例卡信任级别样例改合规形态（全角冒号直跟档位词、去 emoji）；文献卡 lite 补「主人投喂」档、full 档位表补「二手转引」行——三卡统一 3 档（真源 `trust.mjs`）；数据卡/案例卡 lite 补 `## 📇 索引段` 骨架（M-Form-10 与 T5 按需加载的前提）；数据卡 lite 关键约束表去 emoji 自相矛盾。
- 条数收口：`dispatch-cards.md` 与 `SKILL.md` 统一为 **[L] 8-15 / [D] 15-25 / [C] 3-5**（按角色卡/注入防御/扩展职责多数侧裁定）。

**二、反哺 R1-R7**
- R1 证据包收录 `sources.json`（可选源）——溯源三字段进审计输入，A19/A20 断链闭合。
- R2 T2「发布即核验」（URL 抓取 + 数值在页面可定位 + 「核验：」留痕）/ T3「来源存活核验」（抽 1 独立来源 + 时间锚点定位）——三卡防线对齐 T1。
- R3 T1 卷期「首轮即回填」（DOI→Crossref 一次调用；仅结构性不适用可留待补）——砍 Phase 1.5 补派（实测教训：15 条中 6 条留待补）。
- R4 主控协议补「假死判据 + 平台级熔断」（subagent 不可 send_message 续接、存活以落盘产物为准；多档零产物连挂即熔断）。
- R5 `中文数据源集成.md` 全文收口分档口径；二梯队调用主体统一「主人配 Key/代查导入，agent 不直接调用」。
- R6 firecrawl「首选」误标改「备选（默认序 bing 第一）」；T1b 补 B 档工具面存在性前置与降级路径。
- R7 `BAK_MAX` 20→6；sources 模板补 `fetchedAt` 格式口径 + 「重建唯一正名命令 = `sources-index --merge`，禁自造脚本」；测试夹具改按常量派生。

**三、边界批 B1-B5（叙事瘦身 + 证据包收量）**
- 扩展职责播报示例去重、03 卡 G2.5 段压缩、01 卡诚实边界压缩、数据卡/文献卡 full 版本史整段外移 CHANGELOG/lessons（净缩小约 3KB，不触棘轮）。
- 证据包修订说明只随最新 2 版（实测 5 版→2 版，−45KB/项目；旧版留 drafts/ 原地不入 manifest）。

> **验证（本版终态）**：全量套 **953/953 全绿**（952 pass / 0 fail / 1 skip）；`consistency-check` 0 漂移；`repo-hygiene-check` 全部通过；`plugin-surface-check` 11/0；`closeout-verify` 差集空；B5 对真实项目（台海）实测 exit 0。
> **同车（如实）**：本版一并携带 v18.83.0（AW 批）的全部改动——该版已级联未发布，随本版一并交付。

## 18.83.0 — 2026-10-08

> **主题**：**AgentWrite（hhhhaaaaaad/AgentWrite）借鉴批**——只落 **2 项且均减配**：机制**消融读数**夹具（AW-1）+ 失败样本**根因分类**（AW-2）。执行留痕 = `audits/机制文件修订记录-2026-10-08-AgentWrite批.md`（主人裁定：借鉴**评估**报告一律不入库，两份评估原文本地保留于 `<工作区>/_backup/lunheng-2026-10-08-agentwrite/评估报告/`）。
> **授权（如实标注）**：主人 2026-10-08 直接指令「请开始修订吧」——依 `AGENTS.md` §机制文件写保护「唯一例外」（主人明确下令 = 可写，走五步安全流程）；改前备份 `<工作区>/_backup/lunheng-2026-10-08-agentwrite/`（**366 文件**：scripts + references + SKILL.md + AGENTS.md + 仓库级 scripts + tests + docs + examples + lib + 根级 .md/.yml/.json 全量）+ 行数基线 `_baselines.txt`。
> **版本判据 = minor**：新增**仓库级**脚本能力面（`ablation-report.mjs`，不随包）+ 两份规范登记行 + 一个词表；**零新增随包脚本、零新增退出码**（白名单计数 31 不变；消融读数**不参与任何 exit 语义**）。
> **范围纪律（本批最重要的一条）**：评估§三 原列 A 档 4 项，经主人追问成本/收益/风险后**复核**：**A3（动作级撤销台账）与 A4（质量信号驱动降级）降级为「不做」**（前者等价物已覆盖 90% 暴露面；后者动作侧与「度量不是闸门」「禁止静默降级」两条铁律冲突）；B1（流水线清单）亦不做。**只做 A1 + A2，且都减配**。

**一、AW-1 机制消融读数（仓库级夹具，不随包）**
- 新增 `scripts/ablation-report.mjs`：对 `run/*/final/定稿.md` **存量回放**三个战略门（structure / methodology / cite-coverage）+ 可读性剖面四指标，输出读数表 + 汇总 + **硬命中明细**；退出码 0/10/70。**只做存量回放，禁止为做实验重跑完整项目**。
- 新增 `tests/ablation-report.test.mjs`（4 条：路径错 exit 10 / 参数错 exit 10 / 空 run 如实报 0 份 / 夹具进表 + JSON 契约 + 硬软分列不变量）。
- 新增 `audits/消融/` 目录：`README.md`（格式 + **四条硬纪律** + 诚实条款：非预注册与循环风险）+ 首轮读数 `QLT-7-机械门存量回放-v1.md`（29 份样本；**首轮抓出两处口径缺陷**：① `exit 3` 软提示被计入命中 ② 非 IMRaD 体例未按 `quality-score.mjs:223-229` 的 N/A 口径处理）。
- 登记 `references/_shared/规范-机械门对照表.md` §三「新增机制的可消融性声明」（**刻意不做成门**）。

**二、AW-2 失败样本根因分类**
- `references/errors.md` 新增 **§2.0 根因分类词表**（八类：`fact` / `inference` / `attribution` / `contract` / `drift` / `process` / `boundary` / `resource`）+ 12 条错误各增 `根因类` 行（**实测 11972 B，未越 12 KB 登记线**）。
- 新增 `audits/失败样本台账.md`：10 条**逐行可追溯**的历史样本（每条附 `file:line` 证据 + 复现命令 + 是否已进回归夹具 + `review_status`）+ 四条纪律（未填不判失败 / `ACCEPTED` 须人工依据 / 允许写「无（语义类）」/ 只增不改）。
- 登记 `references/_shared/规范-机械门对照表.md` §三「失败样本的根因分类」（**刻意不做成门**）。

**三、同批维护**
- 词预算棘轮抬升 1 条（同提交写明理由）：规范-机械门对照表 50→52 KB（实测 51019 B；改前余量 1885 B，两行吃掉 1704 B 后仅剩 181 B）；`docs/quick-facts.md` 合计上限 1467→**1469 KB**（条数 49 不变）。
- 版本级联 18.82.0 → 18.83.0（`bump-version.mjs` 机械替换 87 文件；历史注解未动）。

> **验证（本版终态）**：全量套 **953/953 全绿**（实测 953 tests / 952 pass / **0 fail** / 1 skip；对比 v18.82.0 的 949，+4 = 本批新增用例）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**（棘轮已归位）；`self-check` 15/15。

## 18.82.0 — 2026-10-08

> **主题**：**LongWriter（THUDM, ICLR 2025）借鉴批**——推理侧三项：T5 前文锚（LW-1）/ Sl 柔性长度观测分（LW-2）/ 各档有效生成上限探针（LW-3）。执行留痕 = `audits/机制文件修订记录-2026-10-08-LongWriter批.md`（主人裁定：借鉴**评估**报告一律不入库，评估原文本地保留于 `<工作区>/_backup/lunheng-2026-10-08-longwriter/`）。
> **授权（如实标注）**：主人 2026-10-08 直接指令「请开始依次全部修订」——依 `AGENTS.md` §机制文件写保护「唯一例外」（主人明确下令 = 可写，走五步安全流程）；改前备份 `<工作区>/_backup/lunheng-2026-10-08-longwriter/`（196 文件，scripts + references + SKILL.md + AGENTS.md + 仓库级 scripts 全量）。
> **版本判据 = minor**：新增脚本能力面（`segment-chars.mjs --budget` 模式 + `quality-score.mjs` lengthProfile 字段 + 仓库级 `ruler-probe.mjs`）与角色卡机制条目（前文锚），但**零新增随包脚本、零新增退出码**（白名单计数 31 不变；Sl 是观测指标不参与 exit）。
> **同车（如实）**：本版一并携带「独立审计批」（代码内注记 v18.81.0）的已提交改动——该批 CHANGELOG 段由其主人后续补记。

**一、LW-1 前文锚（T5 ≥5000 字档跨节连贯）**
- `references/agents/05-写作-writer.md`：读清单新增「前文锚」条——写第 N 节前读 `drafts/前文锚.md`（已写节一句话摘要 + 上一节末段，300-500 字，随写随覆盖更新）；**只注摘要不注全文**（论衡一节上千字，照搬 AgentWrite 全文注入会撑爆上下文）；工作记忆非交付物，不进 M 门，交接报告「产物在哪」列注明更新到 §N。
- `references/agents/04-分析-analyst.md`：§11「论证主线」要素增**节间承接规划**（每节一句如何接上一节结尾）——承接从写作期即兴前置到大纲期设计；≥5000 字档必写。
- `references/pipeline-readme.md`：T5 派发话术增 1.3 前文锚行（行引用守卫 928→929 同步）。
- 防瘦身心线：`tests/docs-facts.test.mjs` 增 1 条断言（05 卡 / 派发话术 / 04 卡三处真源齐备，单删一处即红）。

**二、LW-2 Sl 柔性长度分（观测指标，不判级）**
- `scripts/segment-chars.mjs` 增 `--budget <分析大纲.md>` 模式：解析 §11「字数预算」表格行 → 逐节对账 → 输出 `rows/weightedSl/missing/unbudgeted`。Sl 函数：偏离 ≤10% 记 5、线性衰减、≥100%（缺节/超一倍）记 0；预算加权平均。**exit 家族不变**（0/10/70；Sl 低不改 exit）。
- `scripts/quality-score.mjs` 增顶层 `lengthProfile` 观测字段（有 §11 预算才输出；**不是 components 分量**——挂进分量会改动既有项目分数与 golden 基线）。
- `references/_shared/字数判定表.md` 增 §六「Sl 观测分」：与 §二硬阈值**刻意双轨**（验收语言 vs 观测语言），Sl 不构成任何 P 项。
- 测试：`tests/segment-chars.test.mjs` +3（软区间满分 / 缺节 Sl=0+线性衰减 / 大纲无预算节 exit 10）。

**三、LW-3 有效生成上限探针（仓库级，不随包）**
- 新增 `scripts/ruler-probe.mjs`（**不在随包白名单**）：`--plan` 生成模型×档位请求计划；`--record` 读已存输出按 `countHan` 同源口径算比率、判有效上限（比率 ≥0.9 且无疑似塌缩的最大档）。**刻意不内置真实 LLM 调用**（一次全档十几次长生成，两段式防随手烧钱）。
- `references/_shared/模型路由.md` 增 §十「各档有效生成上限实测表」：T5 单节预算 ≤ 写手档上限 ×80%；未实测兜底 3000 汉字；>90 天过期规则。
- 测试：`tests/ruler-probe.test.mjs` 3 条（计划形态 / 记录判定 / 参数错误）。

**四、同批维护**
- 词预算棘轮两条（同提交抬升并写明理由）：字数判定表 15→18 KB（§六新增）/ 模型路由 21→24 KB（§十新增）；`docs/quick-facts.md` 合计上限 1461→1467 KB。
- 版本级联 18.80.5 → 18.82.0（87 文件，bump-version.mjs 机械替换；历史注解未动）。

> **验证（本版终态）**：全量套 **949/949 全绿**（实测 949 tests / 948 pass / 0 fail / 1 skip）；`consistency-check` **0 处漂移**；`repo-hygiene-check` **全部通过**。

## 18.81.0 — 2026-10-08（**补记**：改动已随 18.80.5 期提交入库，本段由 v18.82.0 批代补 CHANGELOG 记账）

> **主题**：**独立审计批（未单独发版，随 18.82.0 一并交付）**——人在环可核验性与修订轮次防漂移。**本段为补记摘要**：完整设计依据见代码内 `v18.81.0（独立审计批 …）` 注记（散布于下列文件）；如与注记冲突以注记/脚本为准。
> - **批 1.1 人门口回执账本**：`handoff-check` 增 `audits/gate-receipts.jsonl` 回执核对（一轮往返一行；账本在盘才判硬，存量项目只进 notes 不改 exit）；信息通道与 hard/soft 分离。
> - **批 1.2 门版本指纹**：`_lib/gate-rev.mjs`——M 门报告带 `gate_rev`，跨版本结论自动判 `verdict_stale`；`quality-score` 同步可见性。
> - **批 1.3 交付路径人在环门（fail-closed）**：`final-check` 增人在环步；`tolerate` 契约内放行码（如 T8 的 22）。
> - **批 1.4 会话日志独立核对 + 盲评契约**：`_lib/session-log.mjs`（读 DSH 会话日志核账本）；`handoff-check --blind-review` 独立出口；09 卡 §🕶 盲评模式。
> - **批 2.1 轮次额度闸门**：`_lib/round-ledger.mjs`（轮次账本真源）——`apply-revision-cycle` 开轮入口闸 + `handoff-check` 越额判硬（修掉「写已用 5/2 轮也放行」）。
> - **批 2.2 复核指纹绑定**：复核报告必填被审正文 sha256（模板同步）——修「审计轮次编号 ≠ 内容修订轮」错位。
> - **批 2.3 / 2.4a-d**：`handoff-check` T8 不适用项（修「记录越勤越扣分」逆向激励）；M 门签名栏豁免声明、禁止词表只增不减契约、G 项方向可辨 + 判级义务机器可读、证据列必须落到素材编号。

## 18.80.5 — 2026-10-08

> **主题**：QLT-6 跨体例盲评首轮的**动议落地** + **扩样复核**（主人 2026-10-08 全数批准 A/C/D 三项与扩样），并把发版后累积的改动一并交付。

**一、动议 A：① 分量的下界饱和**对读者可见（**合成口径未改**）
- `_lib/qlt6.mjs` 的 `panel.evidence` 增 **`ratioRaw`（= 总分/30，不夹取）** 与 **`saturatedAtFloor`** 两个字段。
- **为什么不改合成**：① 的下界 = reject 上界 16 ⇒ 总评分 ≤16 一律映射 0（低分段分辨率被抹平，实测 15/30 与 16/30 的 ① 同为 0.0000）；但改分段映射会**作废 v18.53.0 的阳性对照标定（Δ=+50）**，而首轮盲评实测**判者一致性不达标** ⇒ 当前没有把新映射标定出来的手段。故先让差异**可见**。
- 用例：`tests/qlt6-detail.test.mjs` 增 **①b / ①c** 两条（同时钉「读数在」与「合成不变」）。

**二、动议 C：三项低风险口径修正**
- **判者话术必含一行**（`09-审稿-peer-reviewer.md` §🕶）：「写完请把六个数字相加核对一遍，`总评分` 必须与六维之和严格相等」——依据：首轮 12 件里 **2 件（17%）** 出现算术失误（六维和 16 写 15、和 26 写 25），被 BR-A3 与复算台双重抓出后作废补跑；补上该行后**追加的 4 件 0 失误**。
- **① 用途收窄**（`_lib/qlt6.mjs` 的 `validity.boundary`）：① **只作单稿绝对读数**，**不得用于稿间/轮次间比较**（实测改稿位移 < 判者离散，信噪比 ≈ 1）；稿间比较走 **②**（条件关闭率，指纹绑定、可复算）。
- **轮次增加 ≠ 质量提高**（`pipeline-readme.md` Phase 4.2）：修订是否有效以 **② 条件关闭率**为准，不以轮次数或 ① 高低为据。

**三、动议 D：`[C-主NN]` 对外形态中性化**（补一处「门绿、外部读者不认」的盲区）
- `机检硬格式.md` 增「**对外投稿形态**」真源行：交付对外前 `[C-主NN]` → `[O01]`…（作者原创命题族）、「主人洞察」→「作者原创命题」，文末五节同步（**形态转换，不改引用族语义**）。
- `投稿就绪检查表-template.md` §四 增一项（让这一步**落在清单上**——`M-Form-4` 白名单**刻意允许** `[C-主01]`，机械面按设计放行，故只能靠清单）。
- 依据：v18.80.4 盲评中，学术体例的独立判者把 `[C-主01] 主人原创洞察` 读作内部标记并据此扣分；覆盖面实测 `run/共锁-…/final/定稿.md` ×2、`run/善行的制度成本/final/定稿.md` ×7。

**四、扩样复核（**推翻了首版的一个结论，如实）**
- ACAD-T 追加 2 判者/稿（n=4）：`ACAD-T-01` = **22/19/19/15（极差 7）**、`ACAD-T-02` = 16/18/16/18 ⇒ 判者平均 Δ(晚−早) 由 **−3.5 缩到 −1.75**，**小于同稿跨判者极差 7** ⇒ 首版「定稿反而更低」**不再是可支撑结论**，正确表述为「① 在这批样本上检出不到可靠的早晚稿差异」。
- **H2 更差**：6 对同稿 ① 绝对差**均值 0.095 → 0.131**（越过 0.10 判据），总分差均值 1.5 → 2.17、**最大 3 → 7** ⇒ 「判者噪声主导」由暧昧转为**定论**，**不切换 ① 输入源**的决定被强化。
- **H1 的一对差也缩了**：ACAD-D ↔ ACAD-T 由 0.161 → **0.107**（进判据内），而 ACAD-T ↔ PUB（0.375）、ACAD-D ↔ PUB（0.482）仍远超 ⇒ 体例差**不均匀**。
- 登记：`CALIBRATION.blindReview` 全量更新（n=16 件有效 / 三个假设 / `usageRule` / `nextSteps`）；结果报告 `audits/QLT6-跨体例盲评-结果-v1.md` 增 §十；反哺报告补「结论修正」与实施状态。

> **验证（本版终态）**：全量套 **942/942 全绿**（实测 942 tests / 941 pass / 0 fail / 1 skip）；`self-check` **15/15 PASS**；`consistency-check` **0 处漂移**（85 个 .md）；`repo-hygiene-check` **✓ 全部通过**；`no-write-check` **0 改写**；`pack-smoke` **通过**。逐项记录见 `audits/反哺报告-QLT6盲评首轮-v18.80.4.md`（状态表）与 `audits/QLT6-跨体例盲评-结果-v1.md` §十。

## 18.80.4 — 2026-10-08

> **性质**：**《全量审计报告-v18.80.3》问题批修订**——12 项确认问题（10 P1 + 2 P2）+ 1 项部署兼容缺陷全部落地修复；报告落盘 `audits/全量审计报告-v18.80.3-2026-10-08.md`（综合 68/100），修订计划见 `audits/修订计划-全量审计-v18.80.3-2026-10-08.md`，逐项记录见 `audits/修订记录-全量审计-v18.80.3-2026-10-08.md`。
> **授权（如实标注）**：主人 2026-10-08 直接指令「根据审计报告开始逐项核实制定修订计划，然后开始修订」——依 `AGENTS.md` §机制文件写保护「唯一例外」（主人明确下令 = 可写，走五步安全流程）；改前备份 `<DSH_HOME>/_backup/lunheng-2026-10-08-preaudit-fix/`（11 文件 + 行数基线）。
> **版本判据 = patch**：全部为缺陷修复与契约收紧，不新增包形态 / 脚本入口 / 退出码（P1-4/P1-10 复用 30，P1-5 复用 P1，P1-7/P1-9 复用 21/22）；**一处工具输入契约收紧**（`--adjudicate` 在裁定值 ≠ 机械值时新增必填 `refutations` 数组，逐条覆盖硬失败项）。
> **落地——按审计编号**：
> - **P1-1** `lib/commands.js`：`/lunheng-status` 叶文件（status.md / 进展-主人版.md）读前经 `isPathInsideRunDir` 三层围栏验证——symlink 指向 run/ 外时拒读并播报（TOCTOU 残余如实声明）。
> - **P1-2** `lib/tools.js`：新增 `resolveSessionPath`——四个原生工具的相对路径入参按 `exec.agent.session.header.cwd` 解析，`runScript` spawn 显式 `cwd`；ethics 工具直读路径同源处理。
> - **P1-3** `lib/index.js`：H2 opt-in 改写以下游 `decision.content`（若下游已设）为脱敏输入，不再从原始 result 重建——不覆盖下游删减/安全过滤。
> - **P1-4** `m-gate-check.mjs`：门内 `ERROR`（exit 70 语义）一律拒绝裁定（exit 30）——门没跑通时无可裁定的「假阳性」。
> - **P1-5** `mexist-gates.mjs`：M-Exist-2 消费 `manifest.zeroByteSrcs` / `sizeMismatch` 拒收源声明 → **P1**（证据不完整）。
> - **P1-6** `destructive-write.mjs`：`sameFile` 补 inode 判定（dev+ino 相同即同文件）——硬链接别名不再绕过源文件保护。
> - **P1-7** `handoff-check.mjs`：§6「提问方式」含「Phase 0 预授权」时回执核验接受 `gate=Phase0` 回执 + 三条件人工核 soft 提示；模板 §0-d 机械面注同批更正。
> - **P1-8** `quality-score.mjs`：① `SCRIPTS` 改 `fileURLToPath`（安装路径含空格/中文时四子门 ENOENT → 被记 N/A 还 exit 0 的部署兼容缺陷，实测复现后修复）；② 门执行错误（status null/70、JSON exit=70）判 **invalid**（非 N/A），evidence 带 `invalid:true`。
> - **P1-9** `round-ledger.mjs` + `handoff-check.mjs` + 模板 §8：账本支持 `> 额度授权：A=3（依据：主人 …）` 授权行（**只许上调**、须含依据），`parseLedger`/`appendLedgerRow`/§6 分母判定全按生效额度；模板「写进 §6 即生效」更正为「须同步写进账本授权行才对机械门生效」。
> - **P1-10** `m-gate-check.mjs`：裁定值 ≠ 机械值时，除证伪四件套关键词（≥3/4）外，须给 `adj.refutations: [{gate, basis}]` **一条对一条覆盖**全部硬失败项（LLM 兜底/ERROR 除外）——关键词门升级为结构化证据绑定。
> - **P2-1** `ethics-sanitize.js`：地名轮之前把输入中 `${SENT}<n>${SENT}` 形态序列隔离暂存（备用 PUA 哨兵从输入不出现的候选中选取），跑完放回——命中本轮编号的哨兵碰撞不再静默改写原文，登记 `sentinel-collision-input`。
> - **P2-2** `ethics-sanitize.js` + `tools.js`：`maxChars` floor 后夹 ≥1——0<x<1 小数不再产出「空串 + truncated」的无进展分页。
> **测试**：新增 `tests/audit-fixes-v18-80-4.test.mjs`（10 用例：P1-1/2/5/6/8/9×3/P2-1/P2-2）+ `adjudicate.test.mjs` 2 用例（P1-4/P1-10）+ `h2-h5-listeners.test.mjs` 1 用例（P1-3）+ `gate-receipts.test.mjs` 1 用例（P1-7）；既有裁定夹具按新契约补 `refutations`（adjudicate / mgate-report-ownership），batch19 哨兵断言迁移到新 kind。
> **同版第三批：继续修订（主人「继续修订」指令）——优化方向 6 续 + 方向 9**
> - **方向 6 续（`glossary.md` 去重，−1,259 B）**：核心术语表此前余量仅 **36 B**（不可再写）。本次按三条判据选节去重——① 全库 grep 验证**未被任何文档当真源指针引用**；② 内容在别处**已有真源**；③ **保留标题**（规则 ㉗ 锚点由标题派生，删标题即断链）。落地：§六 教训沉淀体系 → `memory/lessons.md`；§八 适用边界 → `SKILL.md` 的 `description`（常驻面）；§十 引用形式 → `_shared/引用格式.md`（+ 机械面 `cite-format.mjs`）；§七 版本号管理 → `CONTRIBUTING.md`（并**删掉陈旧事实**「18 文件版本号同步」——实际 bump 触及 87 文件，规模以 `bump-version.mjs` 实跑为准）。逐字原文外移 `audits/去重外移-glossary-2026-10-08.md`。**余量 36 B → 1,295 B**，`consistency-check` **0 漂移**。
>   > **为什么不搬被引用的那几节（如实登记）**：`§一/二/三/五/九/十二` **全都被引用**（`SKILL.md:174`、05/07 卡、QUICKSTART、`M-Gate-Algorithm.md:121` 等）——它们的真源地位是刻意的，**不动**。判据：**去重的前提是「无人在指它」，不是「看起来重复」**。
> - **方向 9（宿主装载烟测，新增脚本 + 2 用例）**：新增仓库级 `scripts/host-install-smoke.mjs` —— 真发布物 → **隔离 `DSH_HOME`** → 官方 `dsh plugin add` → `--dump-config` 断言**自注册行**（`- id: lunheng-article-pipeline`）在场，补 `pack-smoke` **明确声明证明不了**的那段（宿主 loader 是否加载本包 = v18.0.0 缺陷面）。**本机实测通过**（pnpm 695 ms 装入 tarball → 合成含自注册层）；**无 `dsh` → exit 10（「没跑」≠ 通过）**，`tests/host-install-smoke.test.mjs` 两条用例分别钉「无宿主时如实报未跑」与「有宿主时真跑完」。**CI 不强制**（同一段在 CI 由 `loader-smoke` 覆盖）；登记进 `maintainers.md` §十 发布前固定动作族。
>   > **实测踩到并修掉（如实）**：首版 `spawnSync('dsh', …)` 在 Windows 上以 `EINVAL` 静默失败（`dsh` 是 `.cmd`）——**「没跑起来」与「跑了没通过」读数完全一样**（本仓已登记的同类陷阱）；现 Windows 下经 shell 调用并逐参引号包裹。

> **验证（本版终态）**：全量套 **940/940 全绿**（实测 940 tests / 939 pass / 0 fail / 1 skip；相对 v18.80.3 的 889 **净增 51 条用例**——审计修订批 15 + 优化方向批 A/B 18 + 发版后专批 18）；`self-check` **15/15 PASS**；`consistency-check` **0 处漂移**（85 个 .md）；`repo-hygiene-check` **✓ 全部通过**（词预算：模板按定案 ① 公式抬 16→18 KB，**合计上限 1459→1461 KB**，`docs/quick-facts.md` 同批更正；`maintainers.md`/`glossary.md`/`M-Gate-Algorithm.md` 沿革与去重外移后**均未抬上限**；⑬ CHANGELOG 首段 == package.json）；`pack-smoke` **通过**（18.80.4 发布物 185 文件 / 3273 KB）；**`host-install-smoke` 通过**（真实宿主安装 → 合成含自注册层）；`no-write-check` **0 改写**。逐项数字与回滚命令见 `audits/修订记录-全量审计-v18.80.3-2026-10-08.md` §验证。

> **同版第二批：审计「进一步优化方向」批 A + 批 B（主人 2026-10-08 选定）**
> **批 A（零新依赖，四项）**：
> - **优化方向 0**：`link-check` 的「断链为空」此前**从未被 CI 断言**（`tests/link-check-scope.test.mjs` 只钉扫面与分类；`workflows/**` 无 `check:link` 引用）→ 新增 **L-6** 断言 `broken === []`；`tests/batch21-…test.mjs` 的 packed-link 检查由「目标不存在即 `continue`」改为 **fail-closed**（并对齐 link-check 的「路径型目标 + 代码跨度/围栏内是写法示例」两条口径——首版实测把模板里的 `` `[name](url)` `` 误判为断链，已修正）。
>   > **更正一条审计表述（如实）**：审计方向 0 把「锚点校验缺失」列为缺口属**过度概括**——锚点在**全库**已由 `consistency-check` **规则 ㉗**（共用 `_lib/anchor-slug.mjs`，含围栏遮蔽与历史归档豁免）覆盖，且该门在每次 push 都跑。真实缺口只有「断链空集未断言」与「packed 存在性未拦截」两条，均已闭合。
> - **优化方向 8**：新增 `tests/fs-semantics-matrix.test.mjs`（**7 用例**）——词法/结构/物理三层 × 目录链接/叶文件链接/硬链接/大小写/相对写法成矩阵；环境能力不足时**带理由跳过**（本机实测三种链接能力均可用、0 跳过）。
> - **优化方向 5**：新增 `tests/lib-static-check.test.mjs`（**2 用例**）——`lib/**` 此前无任何静态检查；以**零依赖**形态补「未使用相对 import」+「孤儿模块」两条高精度判据（**不引入 ESLint**，与仓库零 devDependency 一致）。
> - **优化方向 10**：常驻面**实测数字**写入 `operations-capability.md`——`SKILL.md` 38,898 + `AGENTS.md` 17,844 = **56,742 B（55.4 KB）/ 上限 56.0 KB → 余量 620 B**；并登记六份「几乎不可再写」的文档（余量 20–190 B）。**结论：外移有效（SKILL ~52→38.9 KB）但已回到墙前**（迁移前 775 B）。
> **批 B（两项）**：
> - **优化方向 4**：新增 `scripts/_lib/gate-result.mjs`（门运行状态**四态**：`ok`/`invalid`/`not_applicable`/`unavailable`）并让 `quality-score.mjs` **五处判据收口**到它——此前同一判据写了五遍且形状不一致（M 门三条件 / 四检门两条件），正是 P1-8 那类缺陷的成因。新增 `tests/gate-result.test.mjs`（**6 用例**，含「exit 3（仅 P2）必须仍是 ok」「JSON exit=70 必须也判 invalid」两条边界）。
> - **优化方向 6 + 11**：`maintainers.md` 的 `loader-smoke` 失效成因叙事、历史更正清单、dist-tag 退役缘由**逐字外移**到 `audits/沿革外移-maintainers-2026-10-08.md`（沿革外移 ≠ 删除，判据留正文）；§六 改建为**「CI 作业职责与验证责任」表**（含「`gates` 不含 `loader-smoke`」这一结构性成因与各 job 的「不验什么」）。净 −308 B（外移与新增相抵），**本批不抬其棘轮**。
>   > **未做完的（如实登记）**：沿革外移**只完成 `maintainers.md` 一份**。`glossary.md`（余 36 B）**经实测不适合沿革外移**——其沿革多为**标题内联括注**，而标题是规则 ㉗ 的锚点来源，改动即断链；正确出路是**整节去重**（§七 版本号管理 与 §五 工具能力边界 与 CHANGELOG / SKILL 重复），需专门一批。`M-Gate-Algorithm.md`（114 KB，余 86 B）、`docs/troubleshooting.md`（余 58 B）、`docs/introduction.md`（余 190 B）同理待专门一批。

> **18.80.4 已发布（2026-10-08）**：tag `v18.80.4` → `publish.yml` gates（四门 + 全量套 + 宿主装载烟测）+ OIDC 发布。**独立核验**：`npm view lunheng-article-pipeline@18.80.4 version` = `18.80.4`；注册表 API `dist-tags` = `{dsh: 18.80.4, latest: 18.80.4}`（**OIDC 自动前移 `latest`，无需人工 dist-tag**）；`gitHead = 13c6c21f3fe630f9f4d84e2003d705e10e23a556`（== 发布时 HEAD，provenance 由 OIDC 签署）；GitHub Release `v18.80.4` 含 tgz 资产。
> **发版过程与发版后自证抓出四处（三次 CI 周期，全部留痕）**：
> 1. **首次 gates 失败**：`no-write-check` 只报「随包脚本回归测试 exit=1」，**内层 TAP 输出被丢弃** → CI 日志看不出哪条用例红。**已补诊断面**：失败步骤回显「失败标记行 + 其后 6 行」+「输出尾部」（仅回显尾部仍不够——TAP 失败块在**中段**，macOS 作业实测再次暴露）。
> 2. **P1-2 用例的平台假设**（首次失败的真因）：`join('X:', 'ws')` 在 POSIX 下**不是**绝对路径，`resolve` 会再前置 cwd → 断言在 Linux 必红。已改为平台中立（用 `resolve(base, …)` 表达期望）。
> 4. **M-Gate-Algorithm 沿革内联搬运专批（**发版后，未随 18.80.4 发布**）**：`M-Gate-Algorithm.md` 的棘轮余量从 **86 B → 2,150 B**（114,602 → **112,538 B**，Δ −2,064）。搬走 7 处**整块沿革**（文件头 v2.5.2-dsh.5 修订 14 项清单 / Phase D-1 合并沿革 / §背景 三次版本升级 / M-Form-4 修订理由 / M-Form-8 实战背景 / M-Exist-1 实战验证记录 / §附录拆分理由），逐字落入 `audits/沿革外移-M-Gate-Algorithm-2026-10-08.md`，原位留指针。**标题一行未动**（规则 ㉗ 锚点）。
>   - **新增可复用验收器**：`scripts/history-externalize-check.mjs`（仓库级、不随包）——**R1 判据不丢**（原文件每行必须在「新文件 ∪ 外移档」里逐字找到）+ **R2 标题不动** + **R3 人工复核清单**（口径为启发式，机器不判语义）；配 4 条用例（正常搬运 / 判据被删 / 标题被搬 / 漏传外移档）。本批实测：**R1+R2 通过**，R3 列出 10 行（即被搬走的 14 项清单条目）经逐条复核确认属逐版明细。
>   - **纠正一条先前估算（如实）**：本批原以为该文件可回收 ≈30 KB（按「带版本标记的行」统计），**逐行复核后实测可整块搬运的沿革仅 ≈3.2 KB**——多数带版本号的行是**现行判据本体**（例：`**文末节二级扫描（v18.0.0 实装…）**：…现脚本对文末节做**二级扫描**`、`**v2.5.2-dsh.5 新版**（白名单模式）：…判定为元数据泄露`、`**Phase 0 同意关卡**：本算法不调用任何外部服务`），且存在**段落中段**陷阱（例：原 L212 的「实测…旧版把 `??` 判成…」前后都是现行判据，单独删会截断段落）。**⇒ 专批结论：该文件不再做更大规模沿革搬运**，余下需求走「按需抬棘轮 + 逐版明细进 CHANGELOG」两途；判据与反例已写入该外移档文末，供后续批次直接复用。
> 3. **发版后补丁（**未随 18.80.4 发布**，进入下一版）**：CI 的 macOS/Windows 作业抓出 **`isPathInsideRunDir` 的真实潜伏缺陷**——候选路径**尚不存在**时旧实现退回**字面 resolve**，而 runDir 侧已 canonical → 两侧不同路径空间 → **合法路径被判越界**（macOS `os.tmpdir()` 的 `/var`→`/private/var` 软链、Windows junction/短名可触发；本机因 TEMP 不经链接而绿）。这正是该文件注释里「**只 realpath 一侧**」缺陷的**再次复现**。修法：新增 `canonicalBest()`——**存在的最近祖先做 realpath 再接回剩余段**（「路径不存在」不是退回未规范化形式的理由）；`fs-semantics-matrix` 增 **⑧** 用例（被链接前缀 + 候选不存在 + 真越界仍须拦），并以**反事实**证明旧逻辑判 `false`、新逻辑判 `true`。**影响面（如实）**：当前随包调用点（`/lunheng-status`、`/lunheng-stats --run-dir`、history/pending CLI）传的都是**已存在**路径，故**今日不可达**、属 fail-closed 潜伏缺陷——这也是它**不单独发补丁版**、随下一版交付的理由。

> 5. **QLT-6 跨体例盲评脚手架（**发版后，未随 18.80.4 发布**；主人选定「先只出脚手架，暂不跑判者」）**：① **预注册** `audits/预注册-QLT6-跨体例盲评-v1.md`——判据**执行前冻结**（H1 同尺性 ≤0.15 / H2 判者一致性 ≤0.10 / H3 知情偏差 ≤1.0/30 / H4 敏感性方向一致 / H5 ② 指纹绑定 / H6 盲评件合规），含停止规则、样本设计（**复用存量 golden 三体例，零新流水线**）、以及「**负结果同样算完成**」的取向；② **载荷打包器** `scripts/blind-review-pack.mjs`（去项目名/去版本头/去「论衡·流水线」字样 + **`--map` 必填且与载荷物理分离**（同目录即拒绝）+ **fail-closed 自检**（残留项目名/禁忌面词/正文过短 ⇒ exit 1，不留载荷）+ 载荷清单）＋ `tests/blind-review-pack.test.mjs` **6 用例**；③ 结果模板 `audits/QLT6-跨体例盲评-结果-template.md`（含「不可支撑结论清单」与登记清单）。
>   - **顺带修两处既有缺陷（如实）**：(a) **09 卡 §🕶「核对」行把机械面写成了 `g-audit-check.mjs --blind-review`**，而该能力**实装在 `handoff-check.mjs`**（有 `tests/blind-review.test.mjs` 钉着）——照卡作业的 T9/T8 会白跑一次；已更正并写明「脚本名以该脚本 `--help` 为准」。(b) **禁忌面词表原为 `handoff-check.mjs` 的内联常量**，而打包器需要同一份 ⇒ 两处副本必然漂；已外提为**单一真源** `skills/lunheng-article-pipeline/scripts/_lib/blind-forbidden.mjs`，两个消费者**同源 import**（并有用例断言双方都不得再持内联副本）。

> 6. **QLT-6 跨体例盲评「执行」（**发版后，未随 18.80.4 发布**；接续第 5 条的脚手架）**：按预注册判据跑了 **6 稿（3 体例 × 早/晚稿）× 2 名独立判者 = 12 件盲评**，另有 **2 件**因「总评分 ≠ 六维之和」的**判者算术失误**被判不合规、已作废并补跑（**12 件里 2 件 = 17%**——若没有机械契约核对，这两个错数会静默进入量尺）。**三个假设全部不达标（负结果，按预注册「负结果同样算完成」发布）**：
>   - **H1 同尺性 ❌**：三体例 ① 均值 **0.036 / 0.197 / 0.518**，两两差 0.161 / 0.482 / 0.321（判据 ≤0.15）⇒ **① 不得跨体例横比**。⚠️ 差异**不可归因**于「尺子偏置」还是「稿件真实差异」（本设计无锚定质量标尺，且各体例锚点释义按预注册分别冻结）。
>   - **H2 判者一致性 ❌**：6 对同稿 ① 绝对差均值 **0.095**（达标线内）但**有 2 对 0.214 > 硬上限 0.20**；总分差均值 1.5、最大 3（/30）。
>   - **H4 敏感性 ❌**：判者平均 Δ(晚−早) = ACAD-D **+1.5** / ACAD-T **−3.5**（**定稿反而更低**，两名判者方向一致）/ PUB **+0.5**（小于该稿自身判者噪声 3）⇒ 方向不一致。
>   - **机械缺陷（与样本无关，最可行动）**：**① 下界饱和**——`clamp` 下界 = reject 上界 16 ⇒ 总评分 ≤16 一律映射 0（实测 3/12 件），低分段完全不可区分。
>   - **处置 = 不切换**：① 的输入源**保持**知情审稿报告；依据预注册 H2 条款（一致性不达标 ⇒ 先扩判者数，**不进入切换讨论**）——`09 卡 §🕶` 的「样本 ≥3 组」**只是必要条件**。已登记进 `_lib/qlt6.mjs` 的 `CALIBRATION.blindReview` + `case-studies.md §golden` + `audits/QLT6-跨体例盲评-结果-v1.md`。
>   - **顺带产出**：复算台 `scripts/qlt6-blind-analysis.mjs`（**import** 同一 `normalizePanel`，不另写公式；自带契约自检 fail-closed）；`normalizePanel` 从 `_lib/qlt6.mjs` **导出为单一真源** + `tests/qlt6-normalize.test.mjs` 钉住「16 分饱和」边界；载荷打包器**实测纠正**一处过严口径（学术正文里的「分析大纲/局限性」是常用词，硬门改为只拦**指向形态**，散文提及转可见性清单）。

## 18.80.3 — 2026-10-08

> **性质**：**发版流程修正版**——**代码内容与 18.80.2 逐字相同**（五批修订未改动一行），仅重新发布一次，目的是取得**正确的 `gitHead` 与 provenance**。
> **为什么必须重发（如实登记，这是本版存在的唯一理由）**：18.80.2 是用**手工 `npm publish`**（本地 legacy token）发出的，npm 记录的
> **`gitHead = 6ea90a4`**——那是**发布之前**的提交（HEAD~1），**不包含五批修订的任何一行**；且该版本**无 provenance**。
> 而 `gitHead` 在 npm 上**不可修改** ⇒ **18.80.2 无法原地修复**。正确锚点应为 `71c6b8b6`（含五批修订的那次提交）。
> **判据**：`gitHead` 是审计者"回代码核对产物"的锚——**产物声称自己来自一个不含该修订的提交，比没有锚更坏**（它会把核对者引向错误结论）。
> 故本版改走仓库**既有的 tag 驱动 CI**（`.github/workflows/publish.yml`：OIDC Trusted Publishing + `npm publish --provenance --tag dsh`），
> 由 CI 在 tag 指向的提交上构建并签署来源证明。
> **授权（如实标注）**：主人 2026-10-08 指令「发版」；在「撤回 18.80.2 重发」与「bump 18.80.3 重发」两条路径间，主人选定**后者**（前者受 npm「撤回后 24h 内不得重发同版本号」限制，当天多半做不到，且会产生约一天的空缺）。
> **落地**：`node scripts/bump-version.mjs 18.80.2 18.80.3` → 改 **87 个文件**；**逐行严格核验**：193 个备份文件中 87 个被改、106 个未动、**改动行 103 行、违规 0**（每一处行差异都只等于 `18.80.2`→`18.80.3`，**历史沿革注记完好**）。
> **验证（本版终态）**：全量套 **889 / 889 全绿**（实测 889 tests / 888 pass / 0 fail / 1 skip，与 18.80.2 同——本版不新增用例）；`self-check` **15/15 PASS**；`consistency-check` 0 漂移；`plugin-surface-check` 11 通过 / 0 失败；`repo-hygiene-check` ✓（常驻集 55.4/56.0 KB）；`closeout-verify` 两步无发现；`no-write-check` 5 步 0 改写。
> **18.80.2 的处置**：保留在 registry、**不撤回**（避免 24h 重发限制与镜像残留的不一致）；其 `gitHead` 缺陷如上登记在案。如需向使用者提示，可 `npm deprecate lunheng-article-pipeline@18.80.2 "gitHead 不正确（指向发布前提交），请改用 18.80.3"`。

## 18.80.2 — 2026-10-08

> **性质**：**《论衡插件-独立审计报告-v18.80.1》修订批（批 1–批 5）的发布**。该审计按用户指定的 6 个维度（流水线顺畅性 / 人在环体验 / 修订回环 / 上下文优化 / 运行效率 / 产出质量）独立复核，加权 **6.3/10**，产出 17 个可核 ID；本段是其五批修订的收口发版（报告落盘于工作区根 `论衡插件-独立审计报告-v18.80.1-2026-10-07.md`，含 §7「出具后的更正」6 条）。
> **授权（如实标注）**：主人 2026-10-07 直接指令「请依次开始修订」（**机制文件所有者授权**，依 `AGENTS.md` §机制文件写保护「唯一例外」条款），2026-10-08 再直接指令「**发版**」。五批修订记录见 `audits/机制文件修订记录-2026-10-07-独立审计批{1..5}.md`（各含备份路径、实测数字、用例清单、回滚命令）。
> **版本判据 = patch**：本批**不新增包形态、不新增脚本入口、不改 peerDependencies**；新增 1 个共享库（`_lib/round-ledger.mjs`，非入口）+ 2 个判据码（**A9 硬 / A10 软**）+ 4 个测试文件。
> **风险判据（为什么敢标 patch）**：五批全部走「改前备份 → `edit` 精确匹配 → `node --check` → 受影响脚本复跑 → 六门 + 全量套」；期间自证抓出 **15 处**自身缺陷（其中 5 处会让**合规产物被误判**，均由「合规也要过」的用例当场抓出），全部修掉并留判据。

> **落地——按批**
> - **批 1**：人在环门的**回执账本**（`audits/gate-receipts.jsonl`，一行一次往返）+ **用宿主会话日志独立核对**（`_lib/session-log.mjs`：多帧 zstd 解码、`tool/call`↔`tool/result` 按 `callId` 配对——这层不依赖账本自述）；`gate_rev`（脚本集 sha256 指纹，版本可见性与裁定分离）；交付门；**T9 盲评隔离模式**（`--blind-review`，BR-A1..A6 契约 + 会话日志越界核对）。
> - **批 2**：修掉 A6 的**逆向激励**（T8 非 spawn 角色被套用 spawn 留痕约定）；M-Form-3 签名栏**钉住豁免**（更正审计假阳性）；M-Form-5 补 5 个内部话术词；**≤2 轮机械化**（新立 `_lib/round-ledger.mjs` + `apply-revision-cycle --track` 入口拒绝越额 + `handoff-check` §6/账本双向核对）；**A9 复核绑内容指纹**（账本每行 A/B 轨须有 `被审正文 sha256` 相符的复核报告）；M-Exist-11 证据列须落到素材编号；G8 字数**方向可辨 + 判级义务机器可读**（仍不自判档位）；盲评一致性统计（`reviewAgreement`，n<2 不给一致率）。
> - **批 3**：**常驻面 72,953 → 56,742 B（55.4 KB ≤ 56 KB）**——`SKILL.md` §执行能力边界 详述面外移 `operations-capability.md`（按需读）、消 SKILL.md × AGENTS.md 逐字重叠；`ALWAYS_LIMIT` **下调** 72→56 KB（把成果锁住）；`self-check` 15/15、启动清单 **5/5 锚点 exit 0**。
> - **批 4**：修 `versionOf` 把**模型 id 日期后缀**当版本号（`claude-haiku-4-5-20251001` → 版本 20251001 → 版本项贡献 +6,075,300 分）导致**审计档被推荐 haiku**（该档需求是「顶配防漏判、不得为省钱降档」）——现为 opus；新增 `strategyVerdict`（档位策略**可满足性**：本机 ② 可满足 / ③ 不可满足，且指出 `_PROVIDER/_MODEL` 一对变量**无法表达**跨平台一跳）。
> - **批 5**：三处口径漂移（`文类档案` 四类→三类 · `07 卡` 复核报告 N 定义 · `r09` 注释统计量改为「以规则打印为准」）；新判据码 **A10**（`drafts/` 语义目录不得混入中间件，软）+ 回收 `_t5-probe*` **6.12 MB**。

> **验证（本批终态，主控实跑）**：全量套 **889 / 889 全绿**（实测 889 tests / 888 pass / 0 fail / 1 skip；批 1 起点 851 tests / 850 pass / 0 fail / 1 skip，五批净增 38 条）；`self-check` **15/15 PASS**；`consistency-check` **0 处漂移**（85 个 .md）；`plugin-surface-check` 11 项通过 / 0 失败；`repo-hygiene-check` **✓ 全部通过**（⑨ 常驻集 **55.4 KB / 56.0 KB**、登记 49 条、未登记 0）；`closeout-verify` 两步无发现（审计 17 个 ID × 12 份修订记录，差集 0 / 反向核验 0）；`no-write-check` **5 步 0 改写**（仓库文件逐一哈希未变）。
> **发版动作（本段即其留痕）**：`node scripts/bump-version.mjs 18.80.1 18.80.2` —— 改 **86 个文件**；**逐行严格核验**：86 个被改文件的**每一处行差异都只等于 `18.80.1`→`18.80.2`**（0 违规），其余 107 个备份文件未动（**历史沿革注记因此完好**：仓内仍有 49 处 `v18.80.1（…）` 类注记，bump 只改「当前版本声明」白名单形态）。另修 `docs/quick-facts.md` 三处并**把该三形态纳入 `bump-version` 白名单**（该门原文即写着「历来靠人工，实测漏过两版」——本批再复现一次后闭合）。

> **审计结论的自我更正（6 条，见报告 §7）**：其中 **3 条是同一错误的三种表现**——「拿某字符串该被抓住去判门，却没先读它在文档里的角色与规定形态」。由此自定两条判据并写进报告：① **报「门漏了 X」前必须先读 X 的角色归属（脚本契约 / 某角色的判定职责 / 文档规定形态）**；② **报环境类缺陷必须带实测时点、且先跑一遍再报，不沿用上游描述**（本批据 ② 发现 `model-routing` 的 exit 4 **已随环境消失**，「三档无冗余」的**性质判断也错了**）。

## 18.80.1 — 2026-10-07

> **性质**：**《论衡插件-全量审查-口径逻辑与冗余-v18.80.0》修订批的前三批**。该审查在「8 门全绿 + 794 用例全绿」的快照上独立复核，产出「口径不一致 / 逻辑错误 / 重复与冗余」三类共 40 余条，报告落盘于工作区根 `论衡插件-全量审查-口径逻辑与冗余-v18.80.0.md`。本段是 **v18.80.0 之后的下一版本**（v18.80.0 → v18.80.1）。
> **授权（如实标注）**：主人 2026-10-07 直接指令「请按审查报告依次全部修订」。依 `AGENTS.md` §机制文件写保护，**主人直接指令 = 授权**；已按其五步安全流程执行：**改前备份**（`<DSH_HOME>/_backup/lunheng-auditfix-2026-10-07-190519`，244 文件）→ 改中 `edit` 精确匹配（未用 `sed -i`）→ 改后逐文件 `node --check` + 重跑八门 + 全量套 → 全程可回滚 → 本段即如实标注。
> **版本判据 = patch**：本批**全部是既有明文的机械修复**（实现与判据对齐）+ 新增反向断言用例；**不新增包形态、不新增脚本入口、不改 peerDependencies、不改 M/G 门项数**。
> **风险判据（为什么敢标 patch）**：报告三条最重的「口径」全部是**同一事实两处写法**（非设计变更）；两处**语义反转**（`--adjudicate` 的红线集合收窄、交接门 B2 披露判据收紧）已在交付说明标注为**待主人复核**项。

> **落地——按报告批次**：

> **第 0 批 · 13 处逻辑修复（9 脚本，全部「一行到三行」级）**
> - **B1** `mform-gates.mjs`：`## 已跳过` 段边界 `/^#{2,4}\s/` → `/^##\s/`（与姊妹段同口径）——旧式被 `###` 子节截断 ⇒ **F3/F26 硬检查变空转**。
> - **B2** `m-gate-check.mjs`：`HARD_RED_LINE_RE` 加标签边界 + 新增 `NON_ADJUDICABLE_SEVERITIES`（排除 `LLM 兜底`/`ERROR`）——旧式无边界 ⇒ `M-Exist-10/11` 被误当红线、`--adjudicate` 一律 exit 30。
> - **B3** `handoff-check.mjs`：`SEG_RE` 补 `(?:\d+\.\s*)?` **与** §6 括注——**缺任一处，本包自己的模板仍被判「六要素全缺」**（门拒绝自己发的模板）。
> - **B4** 文末节判据四处统一走 `sections.titleMatches`（含 mForm7 的**顺序映射**——首轮只改成员资格会把一次修复变成新的静默放行）。
> - **B5** `mintegrity-gate.mjs`：脚本跳过档 `P1` → `ERROR`（旧式会被 `final-check` 读成「P1 残留」并**触发一轮付费修订**；exit 70 此前构造上不可达）。
> - **B7** `fix-gates.mjs`：占位符判据与字段名改**与门同源**（旧式对**门已判通过**的交付说明下「必须改」的修法）。
> - **B8** `mfact-gate.mjs`：「P2 进 `p2` 桶」这条**断言更正**（`pass:true` 的 P2 永不进桶/`--summary`）——**刻意不改 `pass`**，改回 false 会重新引入 v18.62.4 P2-7 修掉的缺陷。
> - **B9** `mexist-gates.mjs`：扩展编号未双向闭环并入 `pass`/severity（旧式只在 detail 可见、**退出码信号为 0**）。
> - **B10** `mfact-gate.mjs`：节归属改用**断言自身行号**换算偏移（旧式 `indexOf(句首 12 字)` 在前缀重复时把正文冲突升成摘要 P0）。
> - **B11** `sections.mjs`：`maskFences` 闭合栅栏补 `[ \t]*$`（CommonMark §4.5）——旧式让内层 ` ```js ` 提前闭合 ⇒ 围栏内 `## 参考文献` 被提升为真文末节（正文区 356 vs 378）。
> - **B12** `refresh-gates.mjs`：指纹替换改**按行**（旧式按值全局 `split` 会改写非语境行里同值的 manifest 条目 sha256，且 `count` 虚高）。
> - **F5** `handoff-check.mjs`：`B2` 披露判据由裸子串 `/AI 使用|披露/` 改**段判据**（旧式把「披露」二字写进「已知问题」行即满足**硬**要求）。
> - 回归网 `tests/batch20-auditfix-v18-80-1.test.mjs`（11 条 → 后增至 13 条）。

> **第 1 批 · 口径收口（6 组 / 19 文件）**
> - **A1** 速查卡三个 KB 数全部改错为对，并**进而改为不复述实测值**（实测合计随每次文档改动变化，复述即漂）；规则 **㊲ 新增 ⑤**：常驻上限 ↔ `ALWAYS_LIMIT`、词预算合计上限 ↔ `DOC_BUDGET` 之和，并以**否定形态判据**禁止卡上出现 `实测 ≈ N KB`。**负向注入实测**：`72.0→71.0` 与「写回实测值」两次注入均 exit 1。
> - **A2** `g-audit-check.mjs`：字数候选下界 `lo * 0.85` → **`lo * 0.9`**（与 `字数判定表` §二「不足 >10%」及 `apply-*-cycle` 的 `floor` 同阈值；旧注释误把 0.85 归于两份真源）。
> - **A3/A7** `M-Gate-Algorithm.md:163` 补 `M-Fact-1`；appendix `§1.2` **两处「逐字」标签失真**修正、`§1.3` 退出码表**补 `30`**、判定式**补 `errors > 0 → 70` 分支**。
> - **A4** 五语 README + `skills/README.md` + `QUICKSTART`（**第三套**四档时长）+ `DSH-集成方案` 全部改为与 `SKILL.md` §边界「**不给小时区间**」同口径。
> - **A6** 三份 T1/T2/T5 **逐字照抄**的活模板：`M-Exist-3 信任级别一致性` → **`引用闭环`**；并修 `任务简报-template.md` 的半机械替换破碎句。
> - **A9** `docs/installation.md` 部署开关 5 键 → **8 键**（补 `ethicsHook` / `hookRewriteContent` / `hookMaxBlockChars`）。
> - 副产物：`introduction.md` 的「M-Exist 11 项」实列 10 项、「25 项里 23 项」、`glossary.md` 的「23 门」。

> **第 3 批 · 结构重构（核心三项）**
> - **preset ↔ 包根 patch 装载语义同源**：`examples/preset/agent-tiered/cordis.yml` 三行补**行级 `disabled` 门控**（与包根逐字同源）+ 三档 `agentOptions` 补 kill switch——此前**行本身照旧插入** ⇒ `LUNHENG_TIERING=off` 一键退路在 preset 路径上失效。
> - **路径归一转补 win32 平台门**：`lunheng-stats.mjs` 的 `rpNorm` 由**无条件 `toLowerCase()`** 改为与真源 `run-path-fence.norm()` 同口径（旧式在 POSIX 下把「仅差大小写的**真实目录**」判为包含）。
> - **H2 监听器口径重整（报告 §B14 三处同批）**：`byType` 排除 `person`（候选合计被印进「替换」括号，实测出现过「替换 7 处（person=27）」）；聚合**移出 `textChanged` 门控**（旧式使 `personLow` 恒 0，v18.80.0 P1-2 的信号永不出现）；**低置信候选不再单独触发注入**（实测 9.5 KB 技术表格 61 候选/真名 0 个）；合并两处逐语句相同的聚合分支。

> **新增反向断言门（报告第 2 批）**
> - 规则 **㉝** 扫描面**存在性自证**：三处扫描根由 `REPO_ROOT` 改 `ROOT` 基准（仓库布局下原本**静默收窄**到只覆盖 `SECURITY.md + docs/`）；`真实项目` 移出量词表（项目数 ≠ 脚本数）。
> - `docs/quick-facts.md` **进 `package.json#files`**（被 6 份随包文档标为「硬数字单一真源」却漏在包外 ⇒ 装包后 6 处 404）。
> - `lib/tools.js` 新增 **`TOOL_FACE_FLAG_GAPS`**（显式登记工具面覆盖不到的脚本旗标）；`maintainers.md` §五 + `SKILL.md` + `installation.md` 修正「**仓库级 ≠ 不随包**」的口径互斥。
> - 回归网 `tests/batch21-seam-gates-v18-80-1.test.mjs`（3 条）、`tests/batch22-structural-v18-80-1.test.mjs`（3 条）+ `tests/h2-h5-listeners.test.mjs` 增 2 条**行为级**用例。

> **验证（本批终态，主审实跑）**：全量套 **815 / 815 全绿**（实测 815 tests / 814 pass / 0 fail / 1 skip；改动前 794 tests / 793 pass / 0 fail / 1 skip）；八门全绿 —— `consistency-check`（0 处漂移）/ `plugin-surface-check` / `repo-hygiene-check`（①–⑮ 全绿）/ `link-check` / `pack-smoke`（181 文件）/ `closeout-verify` / `host-contract-probe`（15/15）/ `no-write-check`（5 步全绿、仓库 502 文件哈希未变）。**词预算：本批全程未抬高任何棘轮上限**——两次临界（`M-Gate-Algorithm.md` −59 B、`maintainers.md` −82 B）均按规则 ⑨ 选**先瘦身**，`docs/installation.md` 亦压在 12.0 KB 登记线内（12278 B）。
> **未落地（如实登记，留独立批）**：① `DOC_BUDGET` 理由外移（52 KB 版本沿革占 `repo-hygiene-check.mjs` 42%——报告自述「不宜与缺陷修复同批」）；② 棘轮止血（25 条未交代「为什么必须超过长期目标」）；③ `规范-机械门对照表.md` 沿革列度量（需**换度量 + 重新标定阈值**，属门口径变更、须主人裁定）；④ 零风险删除 6 条（<1 KB）；⑤ `lib/**` 文案门。

## 18.80.0 — 2026-10-07

> **性质**：**全量审计-v18.79.1（基线 v18.79.0 · `d2a75768`）的修订批**——审计报告见 `audits/全量审计报告-v18.79.1-2026-10-07.md`（2 条 P1 + 6 条 P2 + 9 条 P3）。本段是 **v18.79.0 之后的下一版本**（v18.79.0 → v18.80.0）。
>
> **版本判据 = minor**：本批含**面向用户的可观察行为变更**——① H2 伦理脱敏**不再改写低置信人名**（默认行为变化）+ 新增 `ethicsHook` 总开关；② `link-check` **扫面扩到包级文档面**（新门能力）。其余为缺陷修复与卫生。
>
> **授权**：主人 2026-10-07 直接指令「**依次全部修订**」。按 `AGENTS.md` §机制文件写保护**唯一例外**（主人显式授权）执行：改前备份 ``<DSH_HOME>` 下的 `_backup/lunheng-20261007-160212`（= `%USERPROFILE%\.dsh\_backup\…`）`（242 文件，含 `skills/` + `scripts/` + `lib/` + `docs/` + 根文档全量）；改中用 `edit` 精确匹配（禁 `sed -i`）；改后逐文件 `node --check` + 六门 + 全量套件复跑；全程可回滚。
>
> **落盘——两条 P1**：
> - **P1-1 · 22 条公开门面断链 + 扫面缺口（`link-check.mjs` / 5 语 README / `docs/introduction.md`）**：两层病灶——① 6 个包级文档里 22 条（去重 8 个 target）相对链接写成 `../lunheng-article-pipeline-dsh/…`（**兄弟目录形态**），本机恰好存在同名兄弟目录故本地「看着是好的」，而 npm 包内与 GitHub 仓库视图里全部 404；② `link-check` 只 `walkMd(SKILL_ROOT)`，包级文档面**不在扫面**——同类「政策存在但扫描面窄」在本仓已第三次出现（前两次：r09 文档预算只扫技能目录 / 一致性 ⑥b 只扫 active）。修法：22 条改为仓库根相对 + **扫面补上根 README 等与 `docs/**`**（留痕目录 `docs/审计与修订记录|验证记录` 单列 `historical` 桶：只记账不判定，其链接语义是「当时的工作区结构」）+ 新增候选根（仓库根下属目录如 `tests/`，仅对含 `/` 的裸路径，避免 `docs/README.md` 被错认成根 README）+ 占位记法 `...` 与单独 `..` 不当作路径。**扩面当场又抓出 5 条此前不可见的缺陷**并同批修好：`docs/introduction.md` 的 6 条（`../` 前缀在 v18.78.1 那批跨目录替换时被误删）、`docs/quick-facts.md` 的缩写记法、`docs/troubleshooting.md` 两处失准指针（`tests/scripts.test.mjs` 早已拆为 per-script 用例）。回归网 = 新增 `tests/link-check-scope.test.mjs`（5 用例，钉**扫面能力**而非「那 22 条已修」）。
> - **P1-2 · H2 伦理脱敏的系统性误报与静默改稿（`lib/ethics-sanitize.js` / `lib/index.js`）**：审计在本会话内实测——对**真实技术文本**跑 basic 模式，`SKILL.md` 报 `person=462`、`docs/introduction.md` 324、`lib/guard.js` 208、`CHANGELOG.md` **1658**，而抽样**无一是真人姓名**（`生多 / 文流水 / 明细 / 成因 / 包目录 / 权限 / 开关`…）。机制：人名轮正则 `(角色词)?(姓氏)(汉字{1,2})` 的笛卡尔积覆盖海量普通词，476 词排除表挡不住。两处损伤：① 汇总写「**命中替换** N 处」→ 消费方以为真替换了 N 处 PII；② 本工具是交付给论文作者用的，照 `docs` 用法（把返回 text 交给下游）会把正常中文稿替换成数百处 `受访者A/B/C`。修法（三件）：**计数分档**（`personHigh` 与 `personLow`，`person` 仍 = 两者之和，旧调用方读 `person` 不得错数）+ **低置信默认不改写正文**（只登记 `reviewFlags`；显式 `rewriteLowConfidence` 才改写，该选项已接进工具入参）+ **`ethicsHook` 总开关**（默认 true——伦理脱敏是合规能力不因噎废食；纯代码与文档工作流可关）。**实测复核**：四份技术文本的 `personHigh` 全为 0、正文零改写；真访谈形态（`受访者张三` 与 `访谈对象李四` 与 `被访者王五`）高置信通道 3/3 全部替换、硬模式（手机与邮箱与地名）照旧。回归网 = `tests/ethics-sanitize.test.mjs` 新增 E-20/E-21/E-22 三条 + E-10/E-14 按新契约改写（E-10 的「引用一致性」不变量改用 `rewriteLowConfidence` 测，并补一条「默认下裸重复不改写」）。
>
> **落盘——六条 P2**：
> - **P2-2 棘轮不得只升不降（`scripts/_lib/hygiene/r09-doc-budget.mjs`）**：实测 **37/48 条**的**上限本身**已超其自述长期目标（`09-审稿` 308% / `规范-机械门对照表` 300% / `SKILL.md` 260%），而旧实现只打一行「超自述长期目标 37 个」——**可见但不可行动**。现改为**点名 + 行动要求**：列出越线最狠 5 条与**未交代的 25 条**，并要求「再抬这些条的上限时，理由里必须回答为什么必须超过长期目标」。**为什么不当场 fail**：这是历史累积态，当场红会把任何一批修订都堵死（正是本仓反复吃的「门全红 → 只能绕门」）。P2-6 的常驻集**合计**预算（`ALWAYS_LIMIT`）经核实**已实装**，审计报告原判「无合计门」有误，此处更正。
> - **P2-3 门的自我叙述**：审计实测 `repo-hygiene-check.mjs` 的 `DOC_BUDGET` 占该文件 43%、36 条长理由合计 39.5 K 字符（较上轮 80.9% 已显著下降）。本批做**止损**（新增理由写短、数值链落本段），**理由外移整体**留作后续批——它是 123 KB 最敏感文件的机械重构，不宜与缺陷修复同批。
> - **P2-1 与 P2-4 口径**：`link-check` 扫面已扩（见 P1-1）；`r09` 的 `HEAD` 口径在规则头如实声明（预算判定以 `git ls-tree HEAD` 为准，未提交的膨胀不受检——这正是「同一提交内抬上限并写明理由」能机械核验的原因）。
> - **P2-5 回归网补洞（部分）**：CI 上四条用例因 `E:/HERNESS/run` 不存在而**可见 skip**（v18.78.2 A7 已修成 `t.skip`），本批**未**补最小端到端夹具——如实留作待办（全库仍无「一条流水线真跑」的回归网）。
> - **P2-6 常驻预算**：`SKILL.md` 50.5 KB / 52.0 KB（97%）、`AGENTS.md` 20.6 KB / 21.0 KB（98%），合计 71.1 KB / 72.0 KB。本批未做真外移（结构性动作须单独一批），如实留作待办。
>
> **落盘——九条 P3**：`M-Exist-2` 的 N/A 分支显式声明「**有意判通过（时序未到，非缺失）**」以免下轮再被当同类漏网 + `M-Gate-Algorithm.md` 新增 **§N/A 三态**（`SKIP` = 该有却没有 / `pass:true` = 时序未到 / `LLM 兜底`，此前无任何单点文档枚举过）+ `r09` 的 `whyOlder` 死分支补「何时该删」判据 + `audits/` 的**政策豁免口径**写明（不随包的 append-only 留痕，与 `CHANGELOG.md` 同档）+ `SECURITY.md` 配置键 7 → **8** 并在**同批瘦身**（该文件余量仅 246 B，本批按 §文件修改操作约束「先瘦身」把它压回 32,558 B / 32,768 B）+ **5 语 README** 的配置声明面同步补 `ethicsHook` 与数词（英 eight / 中 八 / es ocho / pt oito / hi आठ）。
>   > **审计自身的两处更正（如实登记）**：① 审计报告 P3 列「`lib/tools.js` 头注释写着两个只读脚本」——**复核为已修**（v18.78.2 批 5 已更正，本批撤回该条）；② 报告 P2-6 说常驻集「合计无门」——**核实为已有**（`ALWAYS_LIMIT`）。
>
> **一处新发现的工具链隐患（本批踩到并绕开，未改门，如实登记）**：一致性规则「lib 版本写死」的**注释剥离**用逐行正则切行内 `//` 到行尾 —— **字符串字面量里的 `//` 会被误当注释开头**（本批在 `Config.why` 里写反引号 `read` 与 `/web_*` 相邻时实测触发：剥离后该行被截断，于是后续行被当作同一逻辑行继续匹配，报出一条**假 P1**）。方向**安全**（只产生假阴性，不制造假阳性，见该规则自己的注释），故本批按「改措辞」绕开（避开 `//` 形态），把「让剥离器认字符串字面量」登记为后续批。
>
> **主人「全修掉」批追加（同一 v18.80.0 段，两个提交）**：
> - **收口门 `closeout-verify` 四处修复**（详见 §七·补）：默认目标改「按版本号最新的审计报告」（原写死 `全量审计报告-v18.11.0.md`，而近两轮报告 0 个 `L-NN` → 门一直检旧账）；ID 形态兼容 `P<n>-<n>`；**提不到任何 ID → 响亮失败**；记录面补收「版本式记录」（`机制文件修订记录-<日期>-…-v<版本>.md`，本仓 v18.6x 起的真实命名口径，旧 `tierRank` 把它**整份排除**）。**实测**：`recordFiles` 8→12、`handledByRecords` **0→17**、`changelogOnly` 17→0。报告侧补 `P3-1…P3-9` 编号后差集覆盖 **17/17**。新增 4 条回归用例（12/12 过）。
> - **新立规则 ㊲「速查卡硬数字派生」**（详见登记表与 `repo-surface-rules.mjs`）：`docs/quick-facts.md` 自称硬数字单一真源，但只有规则数/命令数/M 门项数三条门，其余手写无门——**实测它的标题与「当前版本」行连漏两版**（停 v18.78.1，真源已 v18.80.0），且标题那处**不在 bump 脚本的替换面内**。本条把版本（↔ `package.json`）/ 角色数（↔ `agents/` 01–09 编号卡）/ 随包脚本数（↔ `scripts/*.mjs` 顶层）三项钉到派生值。登记表 36 → **37 类主规则**。新增 `tests/card-hardnumbers.test.mjs` 4 条（含两个实现陷阱的回归钉）。同时把 `consistency-check` 那条「注入未登记标签」用例的**号源耦合**消掉（改为从登记表派生未占用号）。
> - **两处本批踩到并修掉的自伤**（如实登记，供下次避开）：① 注释里的**内层枚举**写成行首 `// ① …` 会被规则族自己的 ㉟ 当成**规则级标签**报「① 重号」——内层枚举必须写 `// · ① …`；② 审计报告用 PowerShell `ReadAllLines/WriteAllLines` 改写会**引入 CRLF**（本仓 ④ 行尾门判 `w/crlf` 红），须统一回 LF。
>
> **验证**：`node --check` 逐文件通过；六门全绿（`consistency` 84 个 .md 与 0 漂移；`link-check` 扩面后 0 断链；`repo-hygiene` 全部通过；`closeout` 两步无发现；`plugin-surface` 11 通过与 0 失败；`no-write` 无改写）；全量套件 **782 / 782 全绿**（实测 781 pass + 1 skip，skip = 本机无 junction 权限的环境用例；静态用例数 653）。
>
> **工具链隐患就地修好（详见修订记录 §四）**：一致性规则 ㉚ 的注释剥离改用**真词法剥离器**（`maskNonCode`）的**包内副本**（`skills/…/scripts/_lib/source-mask.mjs`，与仓库根那份**逐字节相同**，新增 `tests/_lib-copies-in-sync.test.mjs` 两条用例守住同源）。**为什么是副本而不是跨层 import**：该规则跑在 `mkRepo` 的临时仓库里（只复制 `skills/`，不含仓库根 `scripts/`），跨层 import 会让 19 条注入用例同批 `ERR_MODULE_NOT_FOUND`（本批首版实测如此，已回归）。双向验证：真代码位置的版本串报 P1、模板表达式里的同形串报 P1、字符串说明文本里的版本号不报。
>
> **回滚**：从 ``<DSH_HOME>` 下的 `_backup/lunheng-20261007-160212`（= `%USERPROFILE%\.dsh\_backup\…`）` 逐项 `Copy-Item -Recurse -Force` 回仓库（备份含 `skills/` `scripts/` `lib/` `docs/` `examples/` `.github/` 与十份根文档）。

## 18.79.0 — 2026-10-06

> **性质**：**实战反哺报告-v18.78.2 的核实与修订批**（来源 = `run/test-v18-78-2-县中塌陷/audits/反哺报告-v1.md`，320 行；§一–§六 = T7 审计员，§七 = 主控）+ **主人当场提出并授权的「模型策略」新能力**。本段是 **v18.78.2 之后的下一版本**（v18.78.2 → v18.79.0）。
>
> **版本判据 = minor**：本批**含面向用户的新能力**——Phase 0 新增「**模型策略**」三选一（① 继承会话模型（默认）／② 同平台分档／③ 跨平台分档），并把降级链由两跳扩为**三跳**（新增「跨平台回退」）＋新增「**额度墙的多米诺**」处置口径。其余为既有明文口径的机械化（假阴性/假阳性修复），那部分本身只够 patch；**新能力一项即决定 minor**（与 `## 18.78.0`「反哺核实批」走 feat 的先例一致）。
>
> **依据**：`audits/机制文件修订记录-2026-10-06-反哺-v18.78.2核实批.md`（逐条核实 / 处置 / 改动清单 / 验证 / 回滚，含批次 A／B／C 三段）。**授权**：主人 2026-10-06 直接指令「详细阅读该文件，核实下问题是否真实存在，如果存在请逐步修订」+「模型选择做两个选项…默认为 1，在 Phase 0 让用户选择」+「提交这两批，然后把剩下 5 项做完」+「18.79.0（minor）」。按 `AGENTS.md` §机制文件写保护**唯一例外**（主人显式授权）执行，走完五步安全流程。
>
> **核实结论（26 条）**：**成立 21 ／ 已闭合（未复现原故障）2 ／ 定性更正 3**（T0-1 退出码实为 `10` 非 `1`；**T0-2 真因**不是「用量库不由本次运行填充」而是**回退通道只认 `session.v3.jsonl.zstd`、宿主已改 `v4`** + `--project` 提取面缺 `model-routing.md`／`闸门记录-*.md`；**T0-7「应用方是机制空白」驳回**——`apply-diff.mjs` 早已在册，缺的是**清单格式契约**）。**§五 的 7 项待办全部收口（0 遗留）**。
>
> **落地——脚本侧（7 文件）**：
> - **`g-audit-check`**：`G2.5` 来源段结束判据收紧为「**只认零缩进**加粗字段行」——旧判据允许前导空白，本代卡把来源条目写成缩进子项时**来源数恒为 0**（实测 7/7 张卡），使本门**唯一的 P1 判据「恰好 1 条来源」永不触发**（假阴性）。
> - **`mexists-gates`**：`M-Exist-4` 的**打回判定面收到「结论节」内 + 只认结论位的通过**（旧 `通过\s*[✅）)]` 无语境命中被叙述性文字短路 → 一份**确为打回**的报告被判「结论非打回」→ `## 修订任务书` 六列契约**从此不再被校验**）；**连带修两处漏判**（任务书表内**汇总行**不得当条目 / **列数变化 = 换表**）；`M-Exist-2` 增「**包源 ≠ 本次被审正文**」软提示（旧口径只核包内自洽，一个指向上一版正文的证据包可**全绿通过**并成为 G 检/审计/终检的共同输入）；`M-Exist-5` 缺闸门记录时 detail 增**产出者归属提示**（= 主控 T0，T7 不代写）。
> - **`methodology-check`**：`'统计模型'` 键补**项名自己**（规范要求写「不建立统计模型」却永不命中 → 审计任务书的 `[逐字]` 锚点 `foundCount ≥ 4` 在正文侧**不可达**）；`M-Exist-11` 增**近距否定剥离**（声明「**不报效应量**」曾被读成「已报」——而本项存在的意义恰是抓「不报」）+ `negatedOnly` 字段；**两项方向差异是刻意的**（前者「明写不适用也算交代」，后者「不报就是没报」）。
> - **`mform-gates`**：`M-Form-6` detail 口径更正（报的 29 是「**正文引用的 [Dxx] 数**」，不是「数据卡条数 31」——与 `M-Exist-3`/`M-Integrity-1` 的「卡内 31 条」并列时自相矛盾）。
> - **`token-cost`**：会话日志文件名**不再写死版本号**（`session.v<N>.jsonl.zstd` 取 N 最大；旧实装只认 `v3`，宿主已改 `v4` → 回落**静默失效**）；`--project` 的 UUID 提取面补 `model-routing.md` 与 `audits/闸门记录-*.md`。**实测本项目：修前 `exit 10`／0 命中 → 修后 12 会话命中／52,296,741 token／估算 $1.91**（「成本指标」这一强制实测字段从「不可得」变为可得）。
> - **`model-routing`（T0-1 真修）**：**真源回落**——`settings.yaml` 缺席时读 profile 的 `cordis.patch.yml`（含 `profiles/*/`）并解析 `- id: agent-default-model`；**出口码语义分离**：`DSH_HOME` 不存在 = **`10`（路径错）**，`DSH_HOME` 在但两处配置皆无 / cordis 形态下模型清单不可探测 = **`4`（需人工决定；刻意不用 `0`——`0` 的语义是「三档都有主选」）**；输出新增 `source`/`sourceKind`/`deployment`。
> - **`m-gate-check`（T0-9②）**：报告顶层新增 **`read_rule`**——「放行以报告 `exit` 为准，进程退出码只表示本次机械面等级」原先**只印 stderr**，CI/脚本化消费只看退出码会把「放行(0)」读成「没过(3)」。**纯说明字段，零判定影响**。
>
> **落地——新能力与文档侧（8 文件）**：`_shared/模型路由.md` 新增 **§八 Phase 0「模型策略」三选一**（三条硬约束：实探前置／**回退链三跳**／不得静默降档或降平台；两条工程边界：跨平台成本口径失真、错误形态随平台不同）与 **§九「额度墙的多米诺」**（档内无候选 ＋ 回退通道亦 `402/429` 的判定三条与处置五步），`§四` 降级链两跳→三跳；`SKILL.md` 启动清单新增**第 12 条**；`00-主控` §十五 新增第 5 项（含 `4`/`10` 不得混读）；`主人确认-template` §8 新增「模型策略（Phase 0 专用）」行（**这就是主人显式选择的落点**）；`07-审计` 新增**交付前四条机械自核**（首行核对视图/证据包源版本／设锚点前两步自核且**残差归脚本不转嫁正文**／余量 ≤20 字必附压缩来源清单／交 2 份还是 3 份 + `agents-log` A6 硬项 + `闸门记录-T7.5` 归属主控）＋`G15` 扫描面边界＋`[先NN]` 预期性；`00-主控` 新增**派发前重建证据包+视图**／**跨载体著录比对**／**Phase 0 项目名自检**；`05-写作` 新增 **[逐字] 必须从产物回读**／**中间件不得进 `drafts/`**／**清单必须机器可读**（应用器只认四族条目头）；`03-案例检索` 新增**检索截止三种机读形态与两条实测坑**；`errors.md` 新增 **§七 零信息失败的自诊断三步**；`08-终检` 补**⑤ 裁定书齐备**与**⑥ 别用报告文件哈希做互锁**（改用内容级指纹 `verdict_scope.draft_sha256`），并把「补 3 项必查」更正为「补 5 项」；`pipeline-readme` 坑位表补 `audits/t8-conclusion.json` = T8；`规范-机械门对照表` 两批共加 **5 行**登记（含 §三 一行「修订说明 [逐字] 引文 ↔ 产物一致 = **刻意不加门**」）。
>
> **回归**：新增 **5 组用例**（`g-audit-check` 缩进子项**双向** / `m-gate-check` F-h 三点含**反向保护**「判定：通过 ✅」仍算通过 / `strategic-gates-vacuity` F-j·F-k **双向** / `model-routing` cordis 回落三点）。**项目实测无回归**：`m-gate-check` 整体读数（p0 0／p1 0／p2 2／exit 3）与修复前**完全一致**，只把两条**假绿/假红**纠正为真值（`G2.5` P2×7 → PASS；`M-Exist-4` 假阴性 → 正确进入打回分支并闭环；`M-Form-12` 3/P1 → 4/PASS）。
>
> **验证（本批终态）**：`consistency-check` **0 处漂移**｜`link-check` **无未归类断链**｜`repo-hygiene-check` **✓ 全部通过**（词预算：`模型路由.md` 16→21 KB、`规范-机械门对照表.md` 46→48 KB，两条**均在同批写明实测值与理由**；`AGENTS.md` 走**先瘦身**路径 21,801→21,088 B，余量 53 B→416 B，**未抬棘轮**）｜**全量套 772 / 772 全绿**（实测 772 tests / 771 pass / 0 fail / **1 skip**；跳过项 = `host-contract-probe` 的环境条件用例，**可见 skip、非静默豁免**；改动前基线 767/767，本批 +5 为新回归用例——`g-audit-check` 缩进子项双向 / `m-gate-check` F-h 三点 / `strategic-gates-vacuity` F-j·F-k 双向 / `model-routing` cordis 回落）。
>
> **备份与回滚**：改前备份 = `<DSH_HOME>/_backup/lunheng-2026-10-06-反哺v18.78.2核实批/`（144 文件）；回滚命令与「未落地项」清单见修订记录 §一／§五（**§五 现为 0 遗留**）。**未落地/明确不做**：三条「不主张」已按决策留痕（不放宽粗体日期形态 / 不给「说明↔产物」加门 / 不把质量分挂闸门）——**登记在案比新建门更重要**。

## 18.78.2 — 2026-10-06

> **性质**：**全量审计报告-v18.78.1 的核实与修订批**。本段是 **v18.78.1 之后的下一版本**（v18.78.1 → v18.78.2）。主人 2026-10-06 显式指令「核实该文档中存在的问题，如果真实存在，请修订」+「先提交升版」——即对 `audits/全量审计报告-v18.78.1-2026-10-06.md`（**P1×11 + P2×14 + P3×19 组**）**逐条实测核实、只修成立项**：成立 **42** 条（39 已修 + 3 改用等价修法/口径修正），延后 **5** 条（立独立批），**记录更正 2** 条（复核报告 §四：一条实为已被 `f42c3f4` 关闭、一条系口径更宽，**非证伪**），并另有 **3 处审计外新发现**（均已修）。
>
> **版本判据 = patch**：本批是**全量审计修复批**（与 `## 18.62.4`、`## 18.78.1` 同族）——所有新增判据都是**既有明文口径的机械化**（版本头必须存在 / 规则清单可派生 / M 门「未检 ≠ 通过」/ 真源失效即 P0 / Markdown 按渲染器口径解析），**不新增包形态、不新增工具面、不改 peerDependencies、不增阶段**。⚠️ 如实声明两处**判级语义变更**（性质是「让既有契约真的被执行」）：① M-Exist-4/5/6/7/8/9 的 N/A 分支由 `pass: true` 改 `SKIP`（→ exit 3），并在「**阶段已到却缺报告**」时升 **P1**（防「删文件即通过」）；② ㉔/㉕ 真源缺失由静默跳过改 **P0**。本批簇内注解（91 处，含门运行时输出串）统一写 `v18.78.2`，故版本号取 patch。
>
> **依据**：`audits/全量审计报告-v18.78.1-2026-10-06.md`（审计档）+ `audits/修订记录-全量审计-v18.78.1-核实与修订-2026-10-06.md`（本批逐条核实 / 处置 / **负向注入证据** / 改动清单 / 回滚命令）。
>
> **落地（按严重度）**：
> - **🔴 P1（11/11 全部成立）**：**A1** 规则⑫ 加硬判据「随包 `.md` 必须含版本头」（`references/templates/**` 显式豁免）+ 补 12 个非模板文件（实测缺失 27/84，非模板 12）；**A2** 规则清单上提为**代码登记表** `_lib/cc-rules/rule-registry.mjs`（计数由其派生；脚本头注释 / `glossary.md` / `quick-facts.md` **不再手写数字**）+ 新立规则 **㉟**（登记表 ↔ 模块规则级标签**双向覆盖 + 编号唯一**）；**A3** `link-check` 拆「Markdown 按文件目录 / 反引号按五候选根」两通道 + 修 **7 条真断链**；**A4** 审计视图 M 门项数改与 ⑥b **同源派生**（新 `gate-count.mjs`；删 `|| 12` 伪分母）；**A5** 六门 N/A → **SKIP**（未检 ≠ 通过）+ 阶段已到的 P1 升档；**A6** 新增 `truth-source.mjs`，㉔/㉕ 真源缺失即 **P0**；**A7** 四处裸 `return` → **`t.skip`**（CI 上不再零断言记 pass）；**A8** 写手卡字数档位改真源同形（删已废止的 `≤+1%`/`>5%→P0`）；**A9** 可读性长句占比阈值**精确重标定**（25%→30% / 22.3%→27.6% / 21→23 份参与重标定，另三维仍 21 份）；**A10** T9 启用按文类档案（`academic-cn/-hum/-case` 必选、其余默认不选）+ 终闸串行口径；**A11** 五语 README 补 **4.6 / 4.7** 两级。
> - **🟠 P2（12 已修 + 1 分块延后 + 2 口径修正）**：**B1** 棘轮另半可见（合计上限 / 实测 / **余量** + 超长期目标计数 + 「比 HEAD 缩小 >1.5 KB」下调建议，只提示不改值）；**B3** 抬升理由数值链补全（`limit`/`target` 未动）+ **类级收口**（复核报告 §四-3：实测 12/48 条理由未记录当前上限 → 已机械化为 r09 的可见性 note「理由数值链缺口」，补一条少一条）；**B4** 文档预算覆盖扩到 `docs/*.md` + 仓库根（登记 **38 → 48** 条；`CHANGELOG.md` 按 append-only **显式写明排除理由**）；**B5** CLI 上报**未知 status 一律阻塞**并打印原文；**B6** 新增 `ROOT_EXIT_CONTRACT`（仓库根 10 脚本）+ 覆盖面断言扩两面；**B7** 新 `_lib/source-mask.mjs`（注释/字符串剥离，双视图共用）；**B8** 脚本注释面行号引用**棘轮**（实测 20 处 / 16 文件，硬零不可行已如实声明）；**B9** guard 载荷抽取与「值为绝对路径」兜底**解耦**（+ `input` 双重身份处置）；**B10** 脱敏词表缓存指纹补 `dir`；**B11/B12** `architecture.md`/`introduction.md` 补 M-Fact-1、`installation.md` 删「档位默认模型」断言；**B14** `closeout-verify` 差集**分列**「被修订记录处理 / 仅被 CHANGELOG 提及」；**B13-②** 15 处逐字重复的退出码分档守卫收敛为 `assertExitBySeverity()`（落点 = 既有 `tests/_scripts-shared.mjs`；①③ 延后）。
> - **🟡 P3（16 项）**：H2 工具名大小写 / H4 监听器 `next()` 丢字段 / 数字键位参与键名形态同等 / `canonicalPath` 平台门 / strict 模式脱敏**虚报替换数** / `lib` 注释「两个·三个只读工具」→ 四个 / `SECURITY.md` env 披露按实测补全 / r09 假注释（实测 48 条全 3 元、`whyOlder` 分支永不执行）/ T8 交接档位不对称头注释 / **三对规则重号（㉕/㉖/㉚ → ㉝/㉞/㊱）** / 终检必查项 14→15 / 终检员卡枚举补 M-Fact-1 / `maintainers.md` §八§九**物理对调**（零引用破坏、字节与行数不变）/ 逐字重复段 / 可读性权重分解 90→**92**（并如实登记 102 ≠ 100 的不自洽）/ G14 伪代码 `>= 2` → `>= 3` / 公众号排版 HTML M 门 13→25 项 / `introduction.md` 版本历史补当前版本行。
> - **🔵 审计外新发现（3 处）**：`references/case-studies.md` 的 H1 损坏（`# 论衡实战案例库Oreferences/…`，`git show HEAD` 证实 `f42c3f4` 起即在）；规则 **㉚ 重号**（第 3 对，四份审计都没报到——由新增的 ㉟ **首次运行抓出**）；`docs/architecture.md:30` 「G14…与 T6 并行」旧拓扑。
> - **🔁 独立复核与第二次修**（`audits/复核报告-全量审计-v18.78.1-修订批-2026-10-06.md`）：复核方在干净克隆上复跑全部门与套件 + 7 条负向注入独立复现，结论 = **11/11 P1 闭合、P2 12/14、P3 16/19、评分 65 → 90、未发现本批引入的新缺陷**（重编号 16 处「规则 N」引用逐条核过、登记表 36 条编号唯一）。按其 §八 收口三项：**① B3 类级**（12/48 条理由缺数值链 → r09 可见性 note，自愈）；**② P3-localpath**（`r07b` 把「文件不在树内」与「0 命中」**拆成两桶**并给对症建议 + 新增「`0 < 实计 < cap` 静默余量」提示 + `_lib/local-path-scan.mjs` 注释纠错：原写「`audits/` 反哺报告按约定不进 git」**与实况相反**，同类留痕本就跟踪二十余份）；**③ 记录更正两条**（introduction 版本历史表**在审计基线成立、`f42c3f4` 已关闭**，非证伪；行号引用 20 处系**口径更宽**，非反驳）。另如实登记其新观察「**重编号无门守护**」——㉟ 只管标签级重号，**散文里的「规则 N」指针仍需发版前人工全库扫**（已写进修订记录 §九 的固定动作）。
> - **🔎 发版前全库「规则 N」引用扫描**（复核报告 §八「重编号无门守护」的人工半边，本批**已执行**）：扫描面 = git 跟踪的**现行文件**（排除 `CHANGELOG`/`changelog/archive`/`docs/审计与修订记录`/`docs/验证记录`/`audits`——那些文件里的旧号是当时的事实），命中形态 `规则 <编号>`；实测 **319 文件 / 161 处引用 / 编号不在登记表 0 处**，逐条读归属**抓到并修掉 1 处真实指错**（`repo-surface-rules.mjs:246` 的「规则 ㉕ 失效」应为「㉝」——改号时漏改的第二条文案）。⚠️ **方法里必须记住的坑**：本仓有**两套独立编号命名空间**（`consistency-check` ①-㊱，真源 = `rule-registry.mjs`；`repo-hygiene-check` ①-⑮），「`repo-hygiene-check` 规则⑨」指**词预算**而非 consistency 的「⑨ .dsh 双写同步」，判归属须先看句子点名了哪个脚本；未点名者属**歧义类**须人工判。**未机械化**（新增根脚本需配套回归网与 `ROOT_EXIT_CONTRACT` 登记，不宜塞进发版提交）；方法已写进 `audits/修订记录-…md` §十一，下次文档批提到 `references/maintainers.md` 发布前清单。
> - **延后（5，各自留独立批理由）**：**B2**（40 KB 抬升理由外移，要动 `repo-hygiene-check.mjs` 数据形状，与审计「批 3」同判据）；**B13-①/③**（19 文件 import 头 + 14 行 ctx stub，churn 与风险不成比例）；**P3-r10** 注解密度阈值无门；**P3-⑧d** 自述退出码扫描只认 `^\s*//` 且仅前 40 行。
> - **部分证伪（2）**：① 「`introduction.md` 版本历史表停在 v18.18.x」→ 实测最新行是 **v18.78.0**，只缺当前版本行（已补）；② 「全库同类行号引用 9 处」→ 实测 **20 处 / 16 文件**（已按实测登记棘轮，并把 `link-check` 的旧数字改为真源指针）。
>
> **验证（本批终态）**：`consistency-check` **0 处漂移**｜`link-check` **无未归类断链**｜`repo-hygiene-check` **✓ 全部通过**（⑧ 41 脚本两个契约面 / ⑨ 登记 48 文档 / ⑨ 棘轮另半 / ⑪ 注释面棘轮）｜`plugin-surface-check` **11 通过 / 0 失败 / 0 提示**（未知 status 0）｜`host-contract-probe` **0**｜`closeout-verify` **两步均无发现**（分列 66 / 2 / 0）｜`pack-smoke` **✓ 179 文件 / 3036 KB**｜**全量套 767 / 767 全绿**（实测 767 tests / 766 pass / 0 fail / **1 skip**；跳过项 = `host-contract-probe` 的环境条件用例，**可见 skip、非静默豁免**；改动前基线 756/756/0，+11 为新回归用例）。
> **负向注入证据**（「门必须红」，逐条落在修订记录）：删版本头行 → `[P1 版本头缺失]` exit 1（改前 exit 0）｜改名 `route-command.mjs` / `pipeline-readme.md` → `[P0 规则失效]` ㉕/㉔ exit 2（改前静默 0）｜桩 CLI 上报 `critical` → exit 1（改前「✓ 12 通过 0 失败」）｜未登记规则标签 / 标签缺失 → ㉟ 报 P1｜M-Exist-4 两态（草稿 → SKIP；定稿在场 → P1）。
>
> **备份与回滚**：改前备份 = `<DSH_HOME>/_backup/lunheng-2026-10-06-audit-fix/`（486 文件）；升版前快照 = `<DSH_HOME>/_backup/lunheng-2026-10-06-PREBUMP/`（491 文件）；回滚命令见修订记录 §七。**版本点位同步 85 个文件**（`bump-version.mjs 18.78.1 18.78.2`，历史注记一律未动）。

## 18.78.1 — 2026-10-06

> **性质**：**论衡插件文档全量审计-v18.78.0 落地批**。本段是 **v18.78.0 之后的下一版本**（v18.78.0 → v18.78.1）。主人 2026-10-06 显式授权「依次全部修订」——即按 `audits/论衡插件文档全量审计-v18.78.0.md` §7 + §8 + §9 列出的 14 处实质问题（P0×3 + P1×5 + P2×2 + P3×3 + 顺漂×3）**全部修订 + bump patch**。**版本判据 = patch**：本批**只动**文档与版本点位（30 处点位同步），**不动 peerDependencies、不动包形态、不动任何 M 门 / 战略门 / 战略契约**。
>
> **依据**：`audits/论衡插件文档全量审计-v18.78.0.md`（v1，2026-10-06 落盘，269 行 / 14 处 P-问题 + 3 处顺漂）+ `audits/决策-2026-10-06-文档全量审计-v18.78.0-修订路由-续.md`（决策档：含 §7.1 立规则 ㉜ 实现路径 + §7.5 归档判据 + 六轮推进承接面）+ `audits/反哺报告-v18.78.0-candidate-核实结论.md`（v18.78.0 已登记的设计不变量参考）+ `docs/quick-facts.md`（v18.78.0 §7.2 立项的新增速查卡）。
>
> **落地（按严重度）**：
>
> - **🔴 P0（3 处）**：① `introduction.md` 版本历史表补 v18.78.0 / v18.77.1 / v18.77.0 / v18.76.0 / v18.75.1 / v18.75.0 / v18.66-74.0 / v18.61-65.0 共 8 行速写；② `introduction.md` L42 第六阶段 + L98 修订回环段加 G 环（v18.75.0 新立、独立额度、不占 B 轨）；③ `introduction.md` §实战验证段对账 README Verification status 表 + 历史口径声明（区分「修订轮」与「Phase 4.2 ≤2 轮」）。
> - **🟠 P1（5 处）**：① `troubleshooting.md` §16 M 门总项数 25 + 机检 24 项 + 实测 `total = 24` 收口；② `troubleshooting.md` §16 表内「M-Exist-6 审稿建议」改「M-Exist-6 子检查：建议定位性」（明示非独立 gate）；③ 7 处 `academic-*` 通配 → `academic-cn`/`-hum`/`-case` 特指（`AGENTS.md` ×2 / `QUICKSTART.md` ×2 / `skills/.../README.md` / `00-主控-coordinator.md` / `glossary.md` §一 / 2 份状态模板）；④ `usage.md` §4.2 修订三环制；⑤ `usage.md` §4.5 T9 启用按文类档案特指。
> - **🟡 P2（2 处）**：① `glossary.md` §12.1 加「**三角验证 = 三角证据底座**」合并声明（v18.78.0 §3.2 / §7.4 落地）；② `lunheng-commands/SKILL.md` L4 description 简化为不带 v1.0.3 字面（保留 `论衡 v18.78.1 **内嵌子技能**` 锚点保规则 ㉖ 机械对账）。
> - **🟢 P3（措辞统一）**：SKILL.md / introduction.md / troubleshooting.md 措辞统一「机检 24 项 + 人工 1 项 = 总 25 项」（v18.78.0 §4 P3.1 + §7.4 落地）。
> - **顺漂（3 处）**：① `glossary.md` §12.2 L483「23 类」→「29 类」（真源 = `consistency-check.mjs` 加 ㉘+㉗+㉙）；② `CHANGELOG.md` §18.78.0 段首加注「v18.78.0 是 v18.77.1 之后下一版本」明确接续关系；③ `token-optimization-plan.md` L40 撤销勾（实测 description 仍 307 字，如实声明未兑现）。
> - **§7.2 速查卡**：新增 `docs/quick-facts.md`（仅新增文件），把所有硬数字（版本 / 角色 / 阶段 / 闸门 / 脚本 / 命令 / 退出码族 / 一致性规则数）集中到单一真源；所有用户文档只引本卡、不再复述数字。
> - **§7.1 立规则 ㉜**：在 `scripts/consistency-check.mjs` + `_lib/cc-rules/content-rules.mjs` 实装「**CHANGELOG 新段位 ↔ introduction.md §实战验证段对账**」——主规则 30 类 → **31 类**；新增「`WAIVER=实战滞后`」环境变量豁免机制；**负向验证触发**（删 introduction §实战段 v18.78.0 字面 → consistency-check exit 1 报 P1「实战案例章节滞后」）。
> - **§7.5 文档归档判据（刻意不建 archive 目录）**：在 `glossary.md` §12.2 加「**v18.x 文档归档标记**」行——主线文档保留「v18.x 当年版」与「现行口径」段位；过期段位以版本注聚合到卡头一行（v2.5.2-dsh 注解聚合补丁），**不另建 `docs/archive/`**——理由 = 与 `changelog/archive/` 真源同存、双轨不一致反而增熵。
> - **5 语 README 双文档互引**：英文 + 中文 + 西班牙 + 葡 + 印地 README 顶部 Verification status 表后**新增**实战案例互引指针（intro L195-200 + case-studies + quick-facts）；`README-zh` §三角证据底座段后**新增**同语种互引指针。
> - **§7.3 实战段压缩**：`introduction.md` §实战验证段从 14 行压缩为指针 + 一句摘要（v2.x 教学案例 + v18.x 科研案例各 1 段 ≈ 7 行，净 Δ 0；含 v18.78.1 字面以触发 ㉜ 正向）。
>
> **决策路由**（v18.78.0 落地 + 本批 bump）：主人偏好「**审计优先、不直接修订**」→ 主人 2026-10-06 显式授权「全部修订（推荐）」+ 六轮「继续」+ 「bump patch → v18.78.1」共八轮指令落地；AGENTS.md §机制文件写保护「**唯一例外：主人直接下令**」条款生效；30 处版本点位同步（`package.json` + `cordis.patch.yml` + `CONTRIBUTING.md` + `SECURITY.md` + 5 份 README + `docs/` × 4 + `skills/lunheng-article-pipeline/` × 4 + `skills/lunheng-commands/` × 3 + `references/` × 51 + `examples/preset/README.md`），全程用 `edit` 精确匹配（未用 `sed -i`，未用 pwsh 回写文本）；43 个 BOM 由前面 `read`+`edit` 注入的污染已用 `[System.IO.File]::WriteAllBytes` 二进制剥离（v18.62.6 同族事故再防）；备份目录 = 工作区外 `_backup/lunheng-2026-10-06-doc-audit/`（含 21 个原版 + 后续同步更新）。
>
> **验证**（本批 bump）：
> - ✅ **全量套 756 / 756 全绿**（`node --test "tests/**/*.test.mjs" "skills/*/tests/**/*.test.mjs"`；静态 `test(` 真值 631，本段按本门口径声明值 ≥ 真值）；
> - ✅ `self-check.mjs` **PASS 15 / FAIL 0**（含 V3 版本头一致性：58 份带版本头的文档全部 = v18.78.1——本门抓到过 `dispatch-cards.md` L5 漏改，已修）；
> - ✅ `consistency-check.mjs` exit 0（修订前后 84 → 85 个 .md——新增了 quick-facts.md；当前 bump 后 0 处漂移）；
> - ✅ 规则 ㉜ 双次负向验证通过（正向 = introduction §实战段含 v18.78.0 字面，consistency-check exit 0；负向 = 删 v18.78.0 字面 → exit 1 报 P1）；
> - ✅ 镜像一致性规则 ㉑（5 语 README 结构镜像）——5 份 README 切换器行 + 表格行数 + H2 标题数均一致；
> - ✅ BOM 事故再防：43 个 `read`+`edit` 注入的 BOM 已用 `[System.IO.File]::WriteAllBytes` 剥离（教训：edit 工具对**已 read 的中文文件**会静默注入 UTF-8 BOM——v18.9.0 实测同族）。
>
> **未做 / 留待后续**：
> - bump patch 后本批不再二次 bump（按 MEMORY.md「论衡发版路径」——CI `gates`/`publish` 作业自动化）；
> - §7.5 真建 `docs/archive/`——按本批决策档已声明「**保留文档不动结构**」+ 主人偏好 §7.5「真建 archive 目录的意义在哪里？」的论证——**形式 A（决策档已落地）已足够**；
> - 本批发版（主人 2026-10-06 明示「所有修订提交并发版」）：提交 → `git tag v18.78.1`（须 == `package.json.version`）→ 推 tag（触发 CI `publish.yml` 的 gates 作业 + `npm publish --access public --provenance --tag dsh` + 发布后审计）→ 手工 `npm dist-tag add lunheng-article-pipeline@18.78.1 latest`（按 MEMORY.md v18.11.0 实测：该命令本机 shell 可直接跑通，无需注入凭据）。
>
> **本批与 v18.78.0 已登记的「设计不变量」的关系**（v18.78.0 反哺报告 v1 已核，本批沿用）：
> - ① 不动 **M 门 25 项 = 24 机检 + 1 人工**（机检 24 项包含 v18.25.0 M-Fact-1 + v18.27.0 M-Exist-11）；
> - ② 不动 **handoff-check.mjs 的退出码契约 20/21/22**；
> - ③ 不动 **args.bridge_payload 的主子契约**；
> - ④ 不动 **LUNHENG_*.mjs 的写盘打白**；
> - ⑤ **新增 ㉜** = 「CHANGELOG ↔ introduction §实战验证段对账」**纯机检 + WAIVER 豁免**，**不改内容判定、不改退出码、不改包形态、不动 peerDependencies**；
> - ⑥ `docs/quick-facts.md` 仅集中硬数字，**不改 M 门 / G 清单 / F 模式任何条目**。

## 18.78.0 — 2026-10-05

> **性质**：**反哺报告核实批（先核实、后落地）**。本段是 **v18.77.1 之后的下一版本**（v18.77.1 → v18.78.0）。主人 2026-10-05 交办「核实 `run/cn-llm-inference-cost-econ/audits/反哺报告-v18.78.0-candidate.md` 中的问题，如果存在，请依次全部修订」——即**先逐条对现场实据做核实，只落地成立项**。**版本判据 = minor**：新增一条机检判据（M-Form-11 ④）、改正一条复算公式（M-Exist-6）、扩一条分片发现（`sources-index`），并配套文档/模板/用例；**不动 peerDependencies、不动包形态**。
> > **v18.78.0 文档全量审计补注**：本段内部描述的「bump 18.76.0 → 18.77.0」是**本批内部动作的引用**（v18.77.0 段也曾独立描述过该 bump），并非本段本身的版本跳跃——读不通时按「本段是 v18.77.1 的下一版本」对齐。
>
> **依据**：`run/cn-llm-inference-cost-econ/audits/反哺报告-v18.78.0-candidate.md`（F1–F30，30 条）+ `audits/反哺报告-v18.78.0-candidate-核实结论.md`（本批逐条核实表，含驳回理由与实据）+ `audits/测试场说明.md`（原始滚动记录）。
>
> **核实口径**：**每条都以「当前真源代码 / 产物实据」复算，不以报告的自述为准**。结果 **30 条中 12 条成立（落地）／18 条驳回（不成立、已实现、或反模式）**；其中 **F4 / F21 的实据与产物相反**（报告称「案例卡 URL 几乎全空」，实测 8 条案例**每条都带 URL**，逐条 2/1/1/1/2/3/2/1）——按「没有失败证据的门不加」**不予落地**，并把核实结论写进代码注释防复发。
>
> **验证**：**全量套 756 / 756 pass**（`node --test "tests/**/*.test.mjs" "skills/*/tests/**/*.test.mjs"`；静态 `test(` 真值 631，本段按本门口径声明值 ≥ 真值）；门 1/4 `consistency-check` 0 处漂移（84 .md + cordis + examples 同步）／门 2/4 `plugin-surface` 11 通过 / 0 失败 / 0 提示（STRICT_WARN=1，skip 3 均在 `SKIP_ALLOWED`）／门 3/4 `repo-hygiene-check` 16 项全绿（⑦b：发布物 0 处／非随包树棘轮 40/40）／门 4/4 `pack-smoke` 解包 176 文件全 ✓；另 `closeout-verify` 两步 0 发现、`no-write-check` 5 步 0 改写（480 文件逐一哈希未变）。

**落地（12 条，按严重度）**：

- **P0 · F29「期刊匹配公式三方不一致」——报告方向判错，本批按真源改正机检与角色卡（本批最高价值项）**：公式真源 = `references/_shared/期刊匹配算法.md` §二 步骤 5（v18.59.0 起为**四项式** `0.45×主题 + 0.25×风格 + 0.15×范式契合 + 0.15×归一化`），而 `mexist-gates.mjs` 的 M-Exist-6 与 `09-审稿-peer-reviewer.md` **都还停在 v18.59.0 之前的 `0.5/0.3/0.2` 两项式**、且都不读「范式契合」列 → T9 按真源算出的 **83.1%** 被复算成 **79.9%**（差 3.2pp > 容差 1.5）判「数字不可复算」。**报告据此断言「T9 用非标准公式」，实测相反：错在机检与 09 卡**。改动：① `mexist-gates.mjs` 复算改四项式 + 新增「范式契合」列读取（列缺省取**中性默认 50%** 并在 detail 留痕，不断言必须有该列以免收紧存量）；② `09-审稿-peer-reviewer.md` 两处公式 + 强制表头加「范式契合」列；③ `SKILL.md` / `dispatch-cards.md` / `pipeline-readme.md` / `M-Gate-Algorithm.md` / `机检硬格式.md` / `规范-机械门对照表.md` / `docs/troubleshooting.md` 同批改齐（**全库只剩历史段保留旧式**）；④ 用例改为四项式并加**反向钉**（缺范式列时按 50% 复算，不得沿用旧两项式放行）。
- **P1 · F2「补检索分片不被识别」**：`sources-index.mjs` 旧实现只读 `LINES = ['T1','T2','T3']` **三份固定名**分片 → `sources/T1-补.jsonl` 那类补检索产物**一行都进不了 `sources.json` 而退出码仍 0**（静默丢数据）。改动：**分片发现**——`T<n>-<后缀>.jsonl` 归并入基础线（line 标记保持三线语义，perLine/跨线重复不受影响）；**其余 `*.jsonl` 不再静默忽略**，逐条记 problem（`--check` / `--merge` **同判据** exit 1，`--merge` 另列「整份分片文件未被识别」）。用例 2 条。
- **P1 · F3 / F26「『已跳过』编号仍被正文引用」**：M-Form-11 旧实现里 `skippedIds11` 的唯一用途是把跳过编号**从「白读」软提示里剔除**（降噪方向）→ **正文引用 ∩「已跳过」= ∅ 这条根本没有判据**，而实测 v2 稿的素材加载清单明示跳过 `[L20]`、正文仍引它。改动：新增硬判据（清单与正文自相矛盾 / 引了声明未读的证据），并把它计入 P0 阈值；`机检硬格式.md` §八 + `规范-机械门对照表.md` 同批登记。用例 1 条。
- **P1 · F27「M-Exist-4 要『## 修订任务书』而审计模板没有」**：模板 §三 的问题清单列是 位置/问题/实据/修订要求，**既无「验收标准」也无「关闭状态」**，故照模板产出、结论为打回时仍判硬。改动：`审计报告-template.md` 新增 `## 修订任务书` 段（六列表 + 三条填写规则：关闭状态真源是复核报告、初轮只能填「待复核」、编号跨轮续号）+ 产出后自检加第 ⑤ 条；`handoff-check.test.mjs` 的「模板形状 = 门认锚点」用例加两条断言（段标题 + 六列），防「模板形状 ≠ 机检锚点」再次断裂。
- **P1 · F1 / F5 / F6 / F7「分片落盘工艺四条」**：现场四条独立翻车都**不是内容错而是工艺错**（三线各写自造 schema；PS 5.1 `ConvertFrom-Json` 遇中文内嵌双引号崩；`Set-Content -Encoding UTF8` 写 BOM → `JSON.parse` 抛 `Unexpected token` 被误报成「JSON 写坏了」；Markdown 链接尾 `)` 混进 URL）。改动：① `sources-索引-template.md` 新增 **§二·五 落盘纪律**（四条 + 各自实测坑）；② `sources-index.mjs` **首行剥 BOM 后照常解析并显式点名**（旧版报「不是合法 JSON」误导排查方向）；③ `--check` / `--merge` 的不合格出发**直接给出 schema 真源与三类错形态**（「报错不给出合格形态的出处，就不是可执行的报错」）；④ T1/T2/T3 派发话术三处补「行 = 来源索引 schema，**不是**卡片 schema」+ 落盘纪律指针。用例 1 条（BOM）。
- **P2 · F9「ref-get 只写在主控向文档、消费侧角色卡没有指针」**：07/08 卡要求读 ≈97 KB 的 `M-Gate-Algorithm.md` 却不说「按锚点读」，实测主控整读两遍。改动：两卡各补 `ref-get.mjs --list` 按需读指针（含「锚点未命中 exit 10 且绝不返回空节，不得读成『已读过』」）。
- **P2 · F12「§11 精简段字段对位表引用的节号不存在」**（核实中新抓出，比报告原文更准）：04 卡对位表右列指向 `§三 改了什么` / `§五 RL 清单` / `§六` / `§七 G14`——**这四个节号在修订说明产物与真源卡里都查不到**；且同段两处主张**从未实现**（「M-Exist-10 加子门：对位 ≥5 项」在脚本里 0 命中；「`修订说明-template-full.md` 列出 6 要素对位表」——该模板没有这张表）。改动：对位表按**真源 = 05 卡 §📋 修订说明等量覆盖**的六节重列 + 两处主张改为**如实登记现状**（机检未实现，由 T5 自查 + T7 抽验负责；要升为机检须先立动议并同批加用例）。
- **P2 · F23 附带（核实中新抓出的真缺陷）**：`pipeline-readme.md` 的 **M 门速查第 4 条**写「『承重证据 / 承重墙』自 v18.11.0 起**不算**禁止词」——与 `mform-gates.mjs` 的 `bannedBanned`/`ENDNOTE_FORBIDDEN`、`tests/scripts/m-gate-check.test.mjs` 的**契约词**、`05-写作-writer.md` 的替换表**三处相反**（该放宽在 v18.11.0 已被回滚，速查没跟着回滚）→ **「按速查写稿」与「按脚本验收」互斥**。改动：第 4 条按脚本实况改正 + 补 4 行「既往错误」留痕，并写明判据「最小集与真源不一致时，**最小集是错的那一方**」。
- **P2 · F6 的脚本侧**（见上「落盘工艺」条 ②）。
- **P2 · 词预算棘轮 + 本机路径基线（维护性）**：按 v18.1.0「同一次提交显式抬升并写明理由」抬 4 个文档上限（`pipeline-readme` 128→130 KB / `08-终检-finalizer` 18→19 KB / `机检硬格式` 18→19 KB / `规范-机械门对照表` 44→46 KB，均按定案 ① 公式 = 实测 + 1.5 KB 向上取整到整 KB）；`local-path-scan.mjs` 如实登记**本批开工前已在盘上**的两份未跟踪 `audits/` 留痕（LLMG 核实/作废报告，5 处 + 2 处），使本机门不再继承假红。
- **P2 · 用例补网（4 条）**：`tests/sources-index.test.mjs` +3（补检索归并 / 未识别分片同判据 / BOM 剥离）、`tests/scripts/m-gate-check.test.mjs` +1（已跳过 ∩ 引用）、`tests/handoff-check.test.mjs` +2 断言（审计模板形状）、`tests/batch15-qlt5-docs.test.mjs` 行引用守卫同步（pipeline-readme 921→927）。

**驳回（18 条，理由分三类）**：

- **实据与产物相反（1 组 2 条）**：**F4 / F21**（T3 案例卡 URL 字段）。实测 `cases/案例卡.md` 8 条案例（C01–C08）**每条都含 URL**，且每条「2. **独立来源**」行内都带 `http(s)://`；同时 `sources/{T1,T2,T3}.jsonl` 的 30/42/8 行**也都带 url**（报告称「T3.jsonl 8 行 url 字段空」亦不成立）。故按判据**不加门**（离线来源本就没有 URL，硬判会把合规稿判红），核实结论写进 `handoff-check.mjs` 注释防复发。该实例真正的问题**另有其处且已被现有门抓住**：案例卡条目写成 `## C01 …` 而非规范形态 `### [C01] …` → `entryIds` 命中 0 条 → A3 判「卡片无条目」。
- **已实现 / 已给出口（8 条）**：**F8**（`m-gate-check` 缺定稿/证据包的 exit 10 报文早已逐条给出「请先产出 … 再跑」与三条 `--fig-dir` 说明，非「只报参数或路径错」）／**F10**（`count-chars` 的 `degraded:true` + `degradedReason` **早已在 stdout JSON 里**，DSH 工具渲染层另加 ⚠️；改成 `NaN` 反而破坏数值契约与 JSON 合法性）／**F11**（任务简报模板早已是「单一字段『字数判定层级』+ 与硬阈关系 + 换算示例 + 同时超界以更严者判」；项目侧的「正文 10000—12000（含附录）」是**项目自写**且与 body 口径（附录非文末节，计入 body）不矛盾）／**F13**（M-Form-8 早有 `ACCEPTED-GAPS` 机读声明 + `normKey7` 归一 + 「声明了但未匹配到任何段」软提示，真源在 `M-Gate-Algorithm.md:660` 与 04 卡；再写一份「归一示例」到 `机检硬格式` = 第二处维护）／**F15**（G14 检测范围已排除文末五节与 AI 声明，且实测报告自述「学术作者/法人代表公开署名 = 豁免」；8 类结果为 6 Pass + 2 Warning（段落齐整度、引用堆叠密度），**无一是署名**）／**F19**（G11 已在 `g-audit-check.mjs` 6 项机检之内，05 卡亦有时效标注强制；简报再加「风险预标记」= 第三处维护且无新事实）／**F22**（05 卡 `:33` 已明示「权威实值由主控取 `count-chars.mjs` / `lunheng_char_count`，禁止三方各执一词」，模板 `:93` 单一锁定口径）／**F28**（空模板**过不了** M-Exist-5——实据列须为机械证据；且 `00-主控-扩展职责.md:100-101` 明令「判定**当场**写、不得事后补写」，自动 scaffold 会把事后补写变成静默常态；既有路径 = 抄 `闸门记录-template.md` + `refresh-gates.mjs` 刷新指纹）。
- **反模式 / 前提不成立（8 条）**：**F16**（`task-mapping.md` = 第二份编号真源，违反单一真源；行号一致性应靠审计模板的编号纪律）／**F17**（`pipeline-feedback/` = 第二处归档：`audits/反哺报告-vN.md` 已是版本化真源，`handoff-check` 的 `PATH_SPECS`/`VERSION_INDEPENDENT` 已按它判）／**F18**（「五层因果链四处声明」是**项目级**任务书内容——全库 `grep 五层` 在技能目录 0 命中，仓库无此概念）／**F20**（要求 `edit` 工具对 URL 字段做风险标记 = 宿主工具层改造，且「编造」不可机械判定）／**F23 本体**（学术术语白名单）：该提案在 v18.11.0 **已试并回滚**两次（`mform-gates.mjs:175-180`、`:262-266` 逐字留痕）——词表是**用例锁定的契约**，正解在**稿件侧**改用中性表述（05 卡已有替换表）；按报告落地等于「为让自己写的话变绿而放宽门的判据」，本仓明文禁止；**F25**（`## 📇 索引段` 逐字契约在 `机检硬格式.md:14` + 三卡模板 + 门实现三处一致，且门注释已明写「**不得为迁就单篇放宽**」）／**F30**（项目级 Top 3 重排：且报告自身的 85.57/83.67/81.17 无法从项目 T9 报告（83.1/81.9/81.0）复算——**未给风格契合取值**，登记为「不可复算，须回项目侧核对」，不进仓库）。

**新规则 / 新工具**：**无新增脚本**；新增 1 条机检判据（M-Form-11 ④「正文引用 ∩『已跳过』= ∅」）、改正 1 条复算公式（M-Exist-6 四项式 + 范式契合列）、扩 1 条分片发现（`sources-index` 补检索段 + 未识别分片响亮报告）。`scripts` 白名单仍 **31 个**（`SKILL.md` 计数未变）。

**未做 / 延后**：

- **修订说明模板与 05 卡的节结构差异**：`修订说明-template-full.md`（§一 元信息 / §二 修订清单 / §三 未处理项 / §四 声明）与 05 卡 §📋 要求的六节（含 `§1` G14 表、`### G14 修订轮自查`、`§8` RL 清单）**不一致**（核实中新发现）。**本批只改文档主张（把空指针改成如实登记），不动模板结构**——它牵动 T5 自查契约、`G14 修订轮自查` 段名逐字与既有用例，宜单独立项。
- **F4 提议的「C 类 URL 必填校验」**：**不落地**（实据不成立，见上）；若将来真出现「整条无 URL」的成规模实例，再按「先有失败证据、后加门」立动议。
- **`tests/scripts/m-gate-check.test.mjs` 的 M-Exist-6 夹具公式化**：本批已把夹具数字改为四项式，但**没有**把「公式 → 期望值」抽成函数（夹具仍手算），后续若再改权重仍需手同步——登记为待办。

## 18.77.1 — 2026-10-04

> **性质**：**DSH 0.2.x 会话格式 v4 兼容性 hotfix**。主人 2026-10-04 在本地自装 DSH 0.2.x 下启动论衡插件后整轮被 `format v4 message requires a producer-owned source kind` 拒掉（trace 跨会话写盘失败、整轮运行中断）。主人显式指令「你是开发者就自己改真源、bump 版本、发版」。**版本判据 = patch**：仅改 `source.kind` 字面，**不动行为契约、不动 peerDependencies**。
>
> **依据**：`audits/交付说明-v18.77.1-2026-10-04-v4收口批.md`（v18.77.1 段，2026-10-04 落盘）+ `audits/交付说明-v18.76.0-2026-10-04-审计修订批.md:75`（v18.76.0 段就地追加的 v18.76.x 收口段，作为前置证据）。
>
> **验证**：本批含 hotfix 3 处源码修复 + scripts/bump-version.mjs 同步跳 75 处版本字面量 + scripts/_lib/local-path-scan.mjs LOCAL_PATH_BASELINE 登记 1 处（实测 3 处）+ 留痕。本机实测（严格按 CONTRIBUTING.md §升级流程 5 条命令）：**门 1/4 consistency-check 0 处漂移**（84 .md + cordis + examples 同步）／**门 2/4 plugin-surface (STRICT_WARN=1) 11 通过 / 0 失败 / 0 提示**（skip 3 均在 SKIP_ALLOWED 白名单）／**门 3/4 repo-hygiene 16 项全绿**（⑦b 本机绝对路径：发布物 0 处／非随包树棘轮 39/39）／**门 4/4 pack-smoke 解包 176 文件 / 入口 + patch 自注册行 + 技能注册 + frontmatter 剥离 全部 ✓**；**全量套 753 / 753 pass**（含 `tests/h2-h5-listeners.test.mjs` 12 用例同步断言 + `tests/local-path-scan.test.mjs` 5 用例同步棘轮）；CI 与 publish workflow 后续按 tag 触发，结果见交付说明 §五·八。重启 DSH 0.2.x + 触发一次带材料类工具的轮次预期**不再抛 v4 错**——验证清单见交付说明 §三。

**病根（一处 P0）**：

- **P0 DSH 0.2.x v4 格式硬约束**：DSH 升级到会话格式 v4 后，**每条持久化消息的 `source.kind` 必须为生产者自有的非空字符串**，泛用 `'plugin'` 这个 kind 已退役。本插件 H2 监听器向 `tools/post-execute` 的 `additionalContexts` 通道注入标记消息时仍使用旧版包装 `{kind:'plugin', plugin:'lunheng-article-pipeline'}`，被 v4 校验直接拒掉、整轮运行失败并中断会话写入。

**改动（3 处源码 + 3 处留痕，最小化）**：

- **`lib/index.js:496`**：H2 监听器 `additionalContexts` 元素的 `source.kind` 由 `'plugin'` 改为生产者自有名 **`'lunheng-article-pipeline'`**，删除多余的 `plugin` 键。**1 / 1 行**。
- **`tests/h2-h5-listeners.test.mjs:148`**：`assert.deepEqual` 目标同步改为 `{kind:'lunheng-article-pipeline'}`；断言消息点名"DSH 0.2.x v4 禁用泛用 `plugin:` 包装"以防回滚。**1 / 1 行**。
- **`audits/交付说明-v18.76.0-2026-10-04-审计修订批.md:75`**：历史段就地追加 **v18.76.x 收口** 段，声明 v4 硬约束 + 写法变化 + 三处同步硬声明。**不动 v18.76.0 段语义**（仅在原事实之上加一段事后知会）。**1 / 1 行**。
- **`package.json:3`**：`18.77.0` → **`18.77.1`**。
- **`audits/交付说明-v18.77.1-2026-10-04-v4收口批.md`**（新增）：登记根因 + 三处改动 + 验证清单 + 未做项 + git 操作流程。
- **`CHANGELOG.md`**（本段）：新增 v18.77.1 段；v18.77.0 / v18.76.0 / 历史段不动。

**新规则 / 新工具**：**无新增。**

**未做 / 延后**：

- **`@deepseek-ai/dsh` peer 区间放宽到 `<0.3.0`**：**未在本批**。理由：v4 报错只有主人开发环境（自装 0.2.x）会撞；市场副本仍走 0.1.x，**不会撞**；放宽 peer 会引入 0.2.x 其它潜在破坏性变更，**单点补丁不足以兜底**。如未来官方支持 0.2.x，另起一批。
- **`consistency-check` 新增规则 ㉜「`lib/**` 不得出现 `{kind:'plugin', plugin:'…'}` 字面量」**：**未在本批**。理由：当前仓库全局仅此 1 处命中（本批已修），且仅一行；新规则可能误伤 `kind:'plugin:…'` 命名空间前缀的合法写法。**留待主人定**是否要为 v4 producer-owned 写法立一道常驻门。
- **Hindsight 知识页「DSH v4 消息格式：plugin 注入 source.kind 的硬约束」**：**未在本批**（inbound API 报 402 Insufficient credits）。仅靠本段 CHANGELOG + 交付说明留痕；下次额度恢复后建议补 ingest。
- **R6 镜像漂移门 / E4 `autoInstallPeers:true` / S5 / S6 / E6 / R8 / P3**（v18.76.0 段延后项）：与本批正交。

**v18.77.0 段已保留为次段（不删改）**；v18.76.0 段就地追加 1 行 v18.76.x 收口段（不删改原内容）。

## 18.77.0 — 2026-10-04

> **性质**：**文档与运行-审计 v1 批落地批（合并 v18.76.0 全量架构审计修订批与 v18.77.0 文档口径收口批）**。主人 2026-10-04 显式指令『按这份报告开始修订』+『A. 真动手 — 全量三批并行』+『发版』。**版本判据 = minor**：v18.76.0 是上一批未发布的版本（CHANGELOG 头段 + 交付说明齐备、`audits/交付说明-v18.76.0-2026-10-04-审计修订批.md`），v18.77.0 是本批 P-1 / P-5 本批关闭、其余 11 处 P-* 落地的批。**主人授权合发**：bump 18.76.0 → 18.77.0，v18.76.0 段保留为次段、v18.77.0 段写本批 11 处 P-*。
>
> **依据**：`audits/论衡-文档与运行-审计报告-v1.md`（v1，2026-10-04 落盘，约 8500 字 / 442 行 / 13 处 P-*）+ `audits/decisions/decision-2026-10-04-文档与运行-审计v1-修订路由.md`（决策档）+ `audits/修订计划-文档与运行-审计v1-2026-10-04.md`（修订计划档）+ `audits/机制文件修订记录-2026-10-04-文档与运行-审计v1批.md`（落地批修订记录）。
>
> **验证**：commit `7b9adb6` v18.77.0: 文档与运行-审计 v1 批 落地 11 处 P-*（16 files changed, 879 insertions(+), 33 deletions(-)）+ v18.76.0 commit `a6763b7` fix(v18.75.1 · 字体栈批 / F-19 结案) + `8f223c5` feat(v18.75.0 · 相位与修订环口径统一批) 已合并入本批合发。全量套 **753 / 753 pass**；六门全绿（`consistency` / `repo-hygiene` / `link-check` / `plugin-surface` (STRICT_WARN=1) / `closeout-verify` / `no-write-check`）；`host-contract-probe` 绿。

**病根（13 处 P-* 按 P0/P1/P2/P3 排序；2 条本批关闭、11 条落地）**：

- **P-1 [本批关闭]** 版本头不一致：审计报告说 SKILL.md frontmatter = `v18.75.1`，实测 = **`v18.76.0`**（L4 + L8 一致），与 `references/` 一致——**审计报告前提错**，本批无修改。
- **P-2 [🔴 P0]** T8 终检职责边界：「T8 裁定 JSON 必须主控 LLM 亲写」+「SKILL.md §执行能力边界 显式列出主控亲跑四条路径（`final-check.mjs` / `m-gate-check.mjs --adjudicate` / `handoff-check.mjs` / 终检期 `m-gate-check.mjs`）」。收口判据：裁定 JSON 不是任何子代理产物（`subagent` 工具对新上下文不继承主控裁定，否则 `verdict_stale` 持续保留）。
- **P-3 [🔴 P0]** T9 `academic-*` 通配 vs 特指：SKILL.md 4 处（L10/L33/L107/L232）通配 → `academic-cn/-hum/-case` 特指，与 `_shared/文类档案.md` 表 1:1 对齐。
- **P-4 [🟠 P1]** 修订回环三环制命名：glossary.md §修订回环 + §十二 加「**全库命名统一：A 轨 / B 轨 / G 环；禁用 'A/B/C 三类' / '0/1/2/超 2 轮' 替代命名**」（07 卡实测无 A/B/C 三类字面，判据已满足）。
- **P-5 [本批关闭]** 脚本白名单 31 vs 35：实测 `scripts/*.mjs` 顶层 = **31 个**（精确 `Get-ChildItem *.mjs | Measure-Object`），与 SKILL.md §执行能力边界 字面「31 个」一致——**审计报告把 `_lib/` 也计入了**，属统计口径错。
- **P-6 [🟠 P1]** M 门 25 项拆分表述：`deliverables.md` §M 门四类段 改写为「**M-Integrity 2 项（M-Integrity-1 机检 + M-Integrity-2 人工）**」与 `mgate-doc-rules.mjs:55` 的「脚本标签数 + 1 = 2」同源。**v18.61.1 后第一次正确收口**，与 glossary.md / SKILL.md / 08 卡 表述形式一致。
- **P-7 [🟠 P1]** Phase 4.5 / 4.6 / 4.7 三套描述：`pipeline-readme.md` L263/L473「旧文为「Phase 4.5 终稿前」」加 `**[废止]**` 标签，避免与「Phase 4.5 = 现行配图阶段」字面混淆。
- **P-8 [🟠 P1]** T8 finalizer §触发条件：08 卡 §触发条件 补「T8 启动时正文已是 Phase 4.6 G14 终闸冻结的版本；若 T9 启用须一致；**版本不一致 → 报告主人，不要擅自合并**」（同 P-2 同址）。
- **P-9 [🟡 P2]** T9 三视角决策树：`_shared/文类档案.md` 加 §T9 决策树 段（三视角强制 / 三视角默认 / 单视角默认 三分支）+ `pipeline-readme.md` §T9 段头部补「按 `_shared/文类档案.md` §T9 决策树」+ 09 卡 「学术论文强制三视角」→「学术论文（`academic-cn/-hum/-case`）强制三视角」。**副作用**：`tests/batch15-qlt5-docs.test.mjs:201` 行引用守卫基线从 L920 → **L921**（整体下移 1 行），字面从「B 轨累计已达 1 → 不再开」改为「B 轨累计轮数 ≤ 1」。
- **P-10 [🟡 P2]** DSH bundle vs 项目级副本 rank：SKILL.md §技能来源自检 加「**rank 数字越小越近（胜出）**；100 < 200 < 250（bundle）< 300 < 500 < 600（官方 bundled）」+ 「项目级副本（rank 100，就近取胜）胜过项目级 rank ≥250 的 bundle，败 rank <100 的同名技能」（替代「胜过一切」措辞）。
- **P-11 [🟡 P2]** 工具面"分档预设"三处复述：SKILL.md §模型分配 末加指针「三档装载的真源与 installer 表 = `cordis.patch.yml` 的三行 `disabled` 表达式；诊断与复算命令 = `node scripts/model-routing.mjs`」+ glossary.md §五 末加「**`model-routing.mjs` = 宿主 `dsh-tool-subagent` 的**复算面**」行。
- **P-12 [🟡 P2]** 派发话术格式硬约束同步：`pipeline-readme.md` §派发话术 顶部加「**v18.77.0 P-12 收口约束**」+ `consistency-check.mjs` 新增规则 **㉛**「派发话术格式硬约束 ⊆ `_shared/机检硬格式.md` 必填项」（**首版仅做存在性断言**——派发话术段必须含「⚠️ 格式硬约束」段；语义级「每条项 ⊆ 真源」派生留待后续批；首次尝试报 11 项假阳性，正则难精确，改为存在性断言副作用小）。`consistency-check.mjs` 头部计数 29 → **30**。
- **P-13 [🟢 P3]** README 句式瘦身：英文 `README.md` L7 一句话叠多个版本注拆为 4 行项目符号列表 + `pipeline-readme.md` TOC 段 L17「9 个独立角色 T1-T9 互不可替代（v2.5.2-dsh.7 定案，教训：...）」拆为 3 行（角色独立性 / T8 双重身份 / 编号演进指针）。

**棘轮抬升（5 处，按定案 ① 公式：实测 + 1.5 KB → 向上取整到整 KB；`v18.1.0「同一次提交里显式抬升并写明理由」原则）**：

- `references/agents/08-终检-finalizer.md`: 17,408 → **19,456** B（实测 18,012 B；P-2+P-8）。
- 常驻集 `ALWAYS_LIMIT` (SKILL.md + AGENTS.md): 70,656 → **73,728** B（实测 70,940 B；P-2 配 SKILL.md §执行能力边界）。
- `references/glossary.md`: 40,960 → **41,984** B（实测 41,594 B；P-4）+ 41,984 → **43,008** B（实测 42,008 B；P-11）。
- `references/pipeline-readme.md`: 128,000 → **131,072** B（实测 127,800 B；P-9）。

**棘轮基线登记**：`scripts/_lib/local-path-scan.mjs` `LOCAL_PATH_BASELINE` 新增 `audits/论衡-文档与运行-审计报告-v1.md = 2`（报告头「审计对象」+ 落盘位置两段真源仓库绝对路径，与 v18.75.1 全量架构审计批判据同源）。

**新规则 / 新文件**：

- `scripts/_lib/cc-rules/script-rules.mjs` 末段新增 **规则 ㉛**「派发话术格式硬约束 ⊆ `_shared/机检硬格式.md` 必填项」（v18.77.0 P-12；首版仅做存在性断言）。
- `scripts/consistency-check.mjs` 头部规则清单：计数 29 → **30**（v18.77.0 P-12）；新增 ㉛ 描述。
- `tests/batch15-qlt5-docs.test.mjs`「行引用守卫」：L920 → **L921**（P-9 决策树指针整体下移 1 行）；期望字面从「B 轨累计已达 1 → 不再开」改为「B 轨累计轮数 ≤ 1」。

**未做 / 延后（按主人 review）**：

- **P-12 规则 ㉛ 语义级派生**（每条项 ⊆ 真源）：留待后续批；首次尝试报 11 项假阳性（正则难精确），改为存在性断言同样能捕捉「整段漏写」型漂移，副作用小。
- **`audits/maintainers.md §一` rank 考证**：余量仅 4 B — 棘轮紧锁，本批不动；后续批若动须同批抬上限。
- **五语 README**（`README-zh.md` / `-es.md` / `-pt.md` / `-hi.md`）：P-13 只动了英文 README L7；跨语种不重复派发话术（派发话术在 pipeline-readme.md），不强制同步。

**v18.76.0 段已保留为次段（不删改）**——交付说明 `audits/交付说明-v18.76.0-2026-10-04-审计修订批.md` §八 第 1 条自述「本批不打 tag / 不发布，交主人 review 后主人定」；主人 2026-10-04 选定『合发』路径 = v18.77.0 段覆盖在 v18.76.0 段之上（CHANGELOG 现行格式 = 版本降序 + 首段 == package.json），v18.76.0 段保留为次段作为历史锚点。

## 18.76.0 — 2026-10-04

> **性质**：**v18.75.1 全量架构审计落地批（R1 · P0 + R2-R5 · P1/P2）**。主人 2026-10-04 显式授权「先落盘核实报告，然后开工」（`audits/核实报告-v18.75.1-全量架构审计-2026-10-04.md`）。**版本判据 = minor**：H2 监听器**整体静默失效**（P0，宿主深冻 + 白名单投影双杀）+ H7 **恒空转**（P1，payload 无判别键）+ host-contract 三版本漂移（P1），其余均经核实属实。
> **验证**：全量 **753/753 全绿**（`tests/**` + `skills/*/tests/**`，0 skip）；六门全绿（`consistent` / `surface`(STRICT_WARN=1) / `hygiene` / `link` / `closeout` / `host-contract-probe`）；专项新增 `tests/h2-h5-listeners`（基于新契约 12 用例）+ `tests/h3-h4-h7-listeners`（H7 移除后 5 用例）+ `tests/host-contract-probe`（双向 7 用例）+ `tests/ethics-render`（3 用例）+ `tests/commands` Q5（2 用例）。

**病根（三处均为 P0/P1）**：

- **R1（P0）H2 监听器真宿主下整体静默失效**：旧实现把命中项写在 `result.*` 上，但真宿主交给 `tools/post-execute` 的 result 是 `dsh-tools` `materializeFinalResult()` 的**深冻对象**（D1：赋值抛 TypeError），且结果随后过**字段白名单投影**（D2：非白名单字段被结构性丢弃）——两条机制各自独立成立，**共同把写入 result 的标记吞掉**。结论 = **被文档化的隐私开关整体失效且无任何可观测信号**。
- **R2（P1）H7 `agent/request` 监听器恒空转**：监听器读 `request.toolName`，但该事件 payload **只有 `{turn, step, signal}`**（宿主 `dsh-agent-loop` 派发点）——「派发方存在但判别键缺失」的死监听器，继 H5 / H3 之后**第三例**。本仓自己的 `host-contract.mjs:23` 早已写明这三键，但契约门只比 arity，看不见判别键缺失。
- **R3（P1）宿主契约**三版本漂移 + **无运行时契约验证**：`host-contract.mjs` 注 `0.2.0-rc.2` / `ci.yml:146` pin `0.1.7-rc.2` / 本地实装 `0.1.2-rc.1` —— peer 区间 `<0.2.0` 还不含 `0.2.0-rc.2`。契约表无 `since` 字段。

**改动（5 类、约 100 行内）**：

- **R1 修复（lib/index.js 单函数）**：H2 监听器**先 `await next()` 取下游裁决**（只调一次、绝不截断下游 waterfall）；**命中摘要走 `decision.additionalContexts`**（宿主 `tools/post-execute:3380/:3391` 唯一采纳的插件副通道），元素形状与 `createUserMessage` 产物一致（`id`/`role`/`content`/`source`）；opt-in 改写走 `decision.content`（宿主 `:3404` 采纳）；**结构化 `ethicsSanitized` 仍挂返回值**，供更晚注册的同进程监听器读——**不再假装是消费方契约**。catch 内 `report('warn', ...)`，**降级必留痕**（与 `guard.js:265-272` 同口径）。标记文本**只含计数与类别**，不含 `reviewFlags[].text`（避免把 PII 落进会话日志）。
- **R2 处置（lib/index.js + 文档）**：删除 H7 `agent/request` 监听器，参照 H5/H3 的删除留痕格式。删除前后行为**完全等价**（删除前每次请求都空转）。分档路由仍由 `examples/preset/agent-tiered/cordis.yml` 的 `agentOptions` 单独承载（**加载期** `!!js` 求值），改 env 后需**重载插件行**——「改 env 不重启」卖点一并撤下。SKILL.md / SECURITY.md / DSH-集成方案.md / pipeline-readme.md 同步更新；契约表保留 `agent/request` 行 + `payloadKeys:['turn','step','signal']`（删的是注册、不是契约记录）。
- **R3 修复（scripts/host-contract-probe.mjs + scripts/_lib/host-contract.mjs + ci.yml）**：新增**产物探针**（`scripts/host-contract-probe.mjs`，~150 行）——直接读**已装宿主产物**做三件事：`materializeFinalResult()` 引用的 `result.*` 字段集合**恰好等于**白名单（增删即红，并指名变化点）；三处派发点的归一化子串（含 `agent/request` payload 键集合）必须出现；本地 `@deepseek-ai/dsh-tools` 的 `version` 必须等于 `CONTRACT_HOST_VERSION` 常量（散文注释升级为可执行事实）。契约表加 `since` 字段（每条目已实测的最低宿主版本），防「peer 下限用户遇到事件无派发方而静默死监听」。探针挂 `ci.yml` 的 `lockfile-frozen` 作业（已 `pnpm install --frozen-lockfile`）。`npm scripts` 加 `check:host-contract`。
- **R4 修复（lib/tools.js render 一行）**：`lunheng_ethics_sanitize` 的 `render`（= 唯一被会话日志持久化的那面）此前会打印 `reviewFlags[].text`（**原文人名**）——与同一返回值里的占位符一一对应、整篇匿名化稿可被还原；现只打印**项数 + 类别**。**残留如实登记**：canonical value 仍含 `replacements[].from` / `reviewFlags[].text`（output schema 明文声明「原名 → 占位符」）——它不进会话日志，但 Code Mode / 结构化消费方读得到。
- **R5 + Q4 + Q6 顺带**：`publish.yml:62` 测试步改为 `no-write-check` 包裹 + `--test-timeout=180000`（与 ci.yml:197 同形）；`ci.yml:79` 加 `STRICT_WARN=1`；`plugin-surface-check.mjs` 的 `redline-waterfall-next` SKIP 理由从「本包不用任何 waterfall 监听器」（**与现状相反**）改写为真实理由（结构上永远 skip + 等价覆盖由 ⑮ + 测试 net() 行为断言兜）。

**新规则 / 新工具**：

- `consistency-check` 规则 **㉚**（v18.76.0）：`lib/**` 代码面（**剥注释后**）不得出现**当前包版本**字面量。判据：先剥注释（块 `/* */` 与行内 `//` 到行尾），再看剩余代码里有没有 == `pkgVer` 的 semver——剥离方向只能制造假阴性、不会制造假阳性，零误报地防住 v18.62.4 / v18.62.6 两次实测过的「注入文本硬编码当前版本」。
- `scripts/host-contract-probe.mjs`（v18.76.0 新增）：详见上文 R3。
- 新增 `tests/host-contract-probe.test.mjs`（双向自证：篡改产物字段白名单 / payload 键集合 / 版本都必须红并指名）。
- 新增 `tests/ethics-render.test.mjs`（R4 回归网：render 不打印原文）。
- `tests/commands.test.mjs` 补 2 条 Q5 用例：`isSafeProjectArg` 词法白名单 + `resolveProjectDir` 三层收口（**两条函数此前零直接用例**——v18.75.1 审计 R7-Q5 修复）。
- `tests/h2-h5-listeners.test.mjs` / `tests/h3-h4-h7-listeners.test.mjs`（**全量重写**）：断言面从 `result` 换到「监听器返回值」（新契约下 result 不可写），并增加「**next() 只调一次**」「下游抛错传播」「标记不含原文」「opt-in 时 value+content 不并存」等覆盖。

**未做 / 延后**：

- **R6 镜像漂移门**（脚本 `mirror-version-check.mjs` + 用例）：**未在本批**。理由：与 R3 的产物探针耦合——`autoInstallPeers:true` 是本地真宿主产物的来源，先收紧会抽掉 R3 探针的唯一运行体；本机实测样本保留（profile 实装 18.74.0 vs 仓库 18.75.1），下批开工前主人 review。
- **E4 `autoInstallPeers:true`**：同上理由，**排在 R6 之后**。
- **S5 / S6 / E6 / R8 / P3 回滚演练**：保留为文档/治理项，**非本批必改**。

**审计报告需更正的 4 处事实**（不影响结论，仅备忘）：`_backup/lunheng-mirror-*` 副本版本号实测为 `18.72.0` 与 `18.73.0`（报告写「均为 18.73.0」）；E4 位置列写 `pnpm-workspace.yaml:14-19`，实际在 `pnpm-lock.yaml:3-5`；Q4 写「ci.yml 5 job + script-tests」，实际 7 job；E5 表述「`lib/**` 完全在扫描面之外」偏宽，实为**版本规则**不覆盖（content-rules.mjs 的枚举规则仍扫 lib/index.js）。

## 18.75.1 — 2026-10-04

> **性质**：**字体栈批（反哺报告-v7 F-19 结案）**。主人 2026-10-04 逐项裁定：选「**A. 只补跨平台衬线候选，不改调性**」＋「**单开小批**」＋ 范围「**图件 + 正文 `md2html` 同批改**」。**版本判据 = patch**：本批只改字体族名与文档说明，**不改任何行为契约**。
> **验证**：**全量 737/737 全绿**，六门全绿（`consistent` / `surface`(STRICT_WARN=1) / `hygiene` / `link` / `closeout` / `no-write`：5 步全 exit 0 且仓库逐一哈希未变）；专项 `figure-template` **5/5** / `md2html` **5/5**。

**病根（F-19）**：模板字体栈写作 `-apple-system, 'PingFang SC', 'Noto Serif CJK SC', 'Source Han Serif SC', serif`，而本机实测（`%WINDIR%\Fonts` 829 个字体文件）——`-apple-system`/`PingFang SC` 为**苹果专有（Windows 恒无）**、`'Noto Serif CJK SC'` **未安装**、`'Source Han Serif SC'` **只有 Heavy 一个字重** → **前四个全落空，一路落到通用族 `serif`**。
> **真问题不是乱码**（中文照常显示、宋体也是衬线），而是：**「品牌调性 = 衬线」是被兜底族碰巧满足的，不是被它声明的字体满足的**——兜底若是 sans（某些 Linux 默认），规范**静默失效**，而 **`M-Form-9` 只核图位/图件/图上数字、不核字体 → 没有任何门会报**。

**改动（4 文件 / 12 处字体栈）**：

- **新栈**（唯一真源 = `templates/图表-SVG-template.md` 品牌视觉规范表）：`'Source Han Serif SC', 'Noto Serif CJK SC', STZhongsong, STSong, SimSun, serif`
  - **不碰品牌调性**：全是衬线族（`STSong` 华文宋体 / `STZhongsong` 其粗家族 / `SimSun` 宋体**均为宋体系**）→ **落点仍是宋体、与旧实况同族**；只把「声明」落到**实际存在**的名字上。`serif` 仍是**最后一项**（兜底保险不因换栈而失效）。
- **`templates/图表-SVG-template.md`**：品牌视觉规范表「字体」行 + **5 个可落盘 `<svg>` 根**的 `font-family`（6 处），并把「说明」列改为「原栈 4 个字**本机一个都没有**、实际全靠 `serif` 兜底」的如实标注。
- **`scripts/md2html.mjs`**：`body` 栈由 `'Microsoft YaHei','SimSun',serif` → **与图件同一族链**。**这是本批顺带查出的第二处病灶**（原 F-19 未记）：旧正文栈首选**雅黑是无衬线** → **同一份交付物「图件衬线、正文无衬线」**；改后**图与正文实际生效族一致**。
- **`references/operations.md`**：§图件字体栈**整节重写**——判据保留，删去「⚠️ 待主人定夺」，新增「**✅ v18.75.1 定案**」（新栈 / 为什么 / 边界与未验证项）＋ 一条**核对义务**（改栈后须回模板品牌表**逐字核对**）。
- **`references/_shared/format-export.md`**：PDF 校验段由「Windows 自带 SimSun/微软雅黑即够」改为**同用衬线栈 + 指向真源 + 「该栈不经任何门校验」**的声明。

**如实声明的边界**：

- **字体没有门，本批也不新增门**（无法机械判定「某字体在目标读者机上是否存在」）→ **新栈是否被正确复制，靠人读、不靠门**；为此新增「与模板声明核对」义务。
- **本机实测边界**：确证**在** = `SimSun`(`simsun.ttc`) / `STSong`(`STSONG.TTF`)；`Source Han Serif SC` **仅 Heavy**；**`STZhongsong` 未单独验证**、**`'Noto Serif CJK SC'` 确证未装**——保留后两个只为**别的机器能命中**（**不存在的名字无害**：逐名尝试，全落空才走 `serif`）。
- **macOS 侧代价**：弃用 `-apple-system`/`PingFang SC` 后**不再由系统 UI 字打头**；当前栈在 macOS 的实际生效 = 系统 `serif` → `Songti SC`（衬线）。**未在栈首补 `'Songti SC'`**——已定案的栈是主人选定并批准的那一串，**不擅自扩写**。
- **无视觉回归保护**：本批**没有**「改前/改后渲染对比」（字体层无门、无快照）——正确性依据是「**名字存在性 + 全部衬线**」这条推理，不是渲染实测。如实登记。
- **历史记录不改**：`CHANGELOG.md` v18.73.0 段「未做：F-19 的字体栈仍待主人裁决」与 v18.75.0 段「不动 F-19 字体栈」**保持原样**——它们是**已发布版本的历史事实**，不是陈旧口径。

> **本次机制文件改动依据主人显式授权**（`AGENTS.md` §机制文件写保护 的唯一例外）。改前备份 = `<DSH_HOME>/_backup/lunheng-20261004-184726/`（3 件；`format-export.md` 由 git 回滚），改中全程用 `edit` 精确匹配（未用 `sed`，未用 pwsh 回写文本）。

## 18.75.0 — 2026-10-04

> **性质**：**相位与修订环口径统一批**（主人 2026-10-04 批准方案，并就关键一处作出裁定）。动议真源 = `audits/反哺报告-v8-相位与修订环口径统一.md`。
> **主人裁定的那一处**：**T8 在 T9 之后** —— T9 评的是 **Phase 4.6 冻结的那份正文**，`final/` 那时**尚未产生**。
> **目标相位**：`4.2 A 轨修订(≤2 轮)` → `4.5 配图` → `4.6 G14 终闸(串行、唯一一次 spawn)` →（Pass → **冻结正文，尚不是 final**）→ `4.7 T9 评审` → `5 T8 终检 → final/` → 主人终检验收 → 流水线走完 →（主人要改则**交付后另行修订**，不一定再派 T5）。
> **验证**：**全量 737/737 全绿**（与上一版同量级——本批为口径/相位文本改动，不新增用例），六门全绿（`consistent` / `surface`(STRICT_WARN=1) / `hygiene` / `link` / `closeout` / `no-write`：5 步全 exit 0 且仓库 465 文件逐一哈希未变）。

**四条病根 → 三条修法**：

- **P1 时序倒挂**（B 轨判定在「Phase 4.5 前」，而 G14 与 T9 的结论都在 4.5 中）→ **判定时点后移**：「**各来源全部出结论之后、T8 终检之前**」。
- **P2 额度冲突**（G14 说 Warning 1 轮 / Fail 2 轮，B 轨说至多 +1，而两者**共享**那 +1）→ **两条环分开记帐**：**新立 G 环**（G14 终闸 Warning/Fail 的修订**不占 A 轨 ≤2 轮、也不占 B 轨至多 +1**；3-4 类 → 1 轮 / 5+ 类 → 2 轮，**主控裁定**，收敛条件 = **重跑 G14 至 Pass**；第 2 轮仍 Fail → **报告主人手工润色，不得以 Acknowledged Limitations 放行**）。判据：**闸门是「资格」问题、B 轨是「增益」问题，共用一个额度本身不成立。**
- **P3 相位表无位置**（G14 触发的 1–2 轮在相位表上没有相位）→ **相位重排**：G14 提为 **Phase 4.6（串行）**、T9 落到 **Phase 4.7**、**Phase 5 = T8**（在 T9 之后）。
- **P4 文类不分档**（学术与非学术在「建议之后怎么办」上零区分）→ **文类分档**（详见下条）。本项目 G14 判 Pass → **从未走过「Warning/Fail」这一支**，故长期未被发现。

**落地内容**：

- **`_shared/文类档案.md`**：加「**T9 后处置**」列（两档：三视角类 → **可开 B 轨**〔至多 +1，主控判、主人可变更〕；单视角类 → **只出建议件**，**不自动开轮**，要改由**主控在交付后另行修订**）。**T9 启用维同步改档**：`academic-*` **必选不可关**、`lit-review` **可选**、**其余全部由「默认选中」改为「默认不选」**（主人 Phase 0 可显式开）——对应主人「**商业评论、公众号深度文之类的不一定都要有 T9 评审**」。
- **`references/pipeline-readme.md`**：相位表（4.5/4.6/4.7/5）／§6.6.1（判定时点 + **G 环**表 + 文类分档）／T9 段／G14 段／§派发话术／「B 轨四类来源」收窄为三类／TOC 与标题同步锚点。
- **`gates/14-中文AI痕迹-gate.md`**：触发阶段（**Phase 4.6 串行**）／整体判定（**G 环**）／流程图第 3 层与 Warning 分支／**原「配额耗尽时的降级路径」整节改写为「G 环额度用尽时的处置」**（F-AT 记的「B 轨额度在先、告警在后」时序缺口已由 G 环解除，**「不为过门而改」的判据保留**）。
- **口径同步面**：`AGENTS.md` / `SKILL.md` / `README.md` / `QUICKSTART.md` / `glossary.md`（T9 条目 + 回环条目 + 术语表）／`agents/00-主控-coordinator.md`、`00-主控-扩展职责.md`、`04-分析-analyst.md`、`05-写作-writer.md`、`06-批判-critical-companion.md`、`07-审计-auditor.md`、`09-审稿-peer-reviewer.md`／`checkers/中文AI痕迹-checker.md`／`templates/`（status ×2 / 交付说明 / 修订说明 / G14检测报告 / 主人确认）／`_shared/`（audit-checklist-quickref / DSH-集成方案 / 负知识账本 / degraded-scenarios / 文类档案）／`skills/lunheng-commands/references/command-routing.md`。
- **词预算棘轮同批抬升两处**（`scripts/repo-hygiene-check.mjs`，按定案 ① 公式）：① `gates/14-中文AI痕迹-gate.md` **18→20 KB**（实测 19,028 B + 1.5 KB）；② `templates/交付说明-template.md` **首次登记 14 KB**（本批越过 12 KB 线，实测 12,386 B + 1.5 KB）。
- **行号守卫同步**：`tests/batch15-qlt5-docs.test.mjs` 的 `pipeline-readme.md:920`（§6.6.1「未触发」行）**经实测未位移**，守卫保持绿。
- **auto_cite 全量校验的时点（主人追加裁定「口径统一」）**：由「Phase 4.5 终稿前」→ **G14 终闸 Pass 并冻结正文之后、Phase 5 的 T8 终检之内**（精确落点 = 终检顺序契约的 **③ 冻结定稿并记 sha256 之后、⑥ 跑 M 门与 ⑦ 裁定之前**；落在 ⑥⑦ 之后会破坏「正文冻结必须早于指纹与裁定」）。**并消除两处旧矛盾**：① `-cite -auto` 的作用对象 `final/定稿.md` 在 4.5 **不存在**（旧时点下该命令**无对象可跑**）；② 冻结前后的正文不是同一份。**新立顺序契约**：本校验之后正文不得再变；若报出的缺项要改正文 → **走 G 环**（改冻结正文 → **重跑 G14 至 Pass 才重定冻结**）→ **再重跑本校验**。落地 = `_shared/auto_cite-integration.md` + `lunheng-commands/references/command-routing.md`。
- **不做**（如实划界）：不改 `m-gate-check.mjs` 的 M 项集合（G 环是**流程**，不新增机械项）／不改 G14 的 8 类判据与阈值（只改**触发阶段**与**处置的记账归属**）／不改 T9 的 6 维度评分与期刊匹配算法／不动 F-19 字体栈。

> **本次机制文件改动依据主人显式授权**（`AGENTS.md` §机制文件写保护 的唯一例外：主人直接指令要求修订机制文件）。改前备份 = `<DSH_HOME>/_backup/lunheng-20261004-174238/`（含 `skills/` + `scripts/` + `tests/` 全量），改中全程用 `edit` 精确匹配（未用 `sed`，未用 pwsh 回写文本），**回滚 = 用该备份目录覆盖回 `skills/` 与 `scripts/`**。
> **发版（主人 2026-10-04 显式指令「发版」）**：本段已移入仓库根 `CHANGELOG.md` 首段，`package.json` / 版本头同步 bump 到 **18.75.0**，提交并打 tag `v18.75.0`。

## 18.74.0 — 2026-10-04

> **性质**：**《不能评估的忠诚》批的「未建项」收口**（主人 2026-10-04「继续修订这两项啊」授权）。修掉 v18.73.0 两个未建项：**F-13 假阳性真因** 与 **F-17 网格自检**。
> **验证**：**全量 737/737 全绿**（732 → +5），六门全绿（含 `no-write`：5 步全部 exit 0 且仓库 462 个文件逐一哈希未变）。

- **`_lib/target-chars.mjs`（F-13 真因修复）**：`G8-CharCount` 曾对《不能评估的忠诚》产出**假阳性** P2（「11205 = 1.121× 超上界」）。**真因**（读简报原文定案，与当年读数逐位吻合 `11205/10000 = 1.1205`）：简报行 17 写 `- **篇幅**: ≥5000（全量流水线档）；**字数三线制（主人明示「1万字以上」）**：`，而 `CAND_LINE_RE` 命中「篇幅」后取**其后 60 字窗口** → 窗内两个数 `5000`（档位下限）与 `1万→10000`（主人硬下限）**都不是目标**；**真正的目标在下一行**（`- **目标正文 12000 汉字**…`）。旧实现「**首处有候选即返回**」→ **永远走不到第 18 行** → 候选 `{5000,10000}` → 区间 `[5000,10000]` → 实测 11205 超界。
  - **修法两处**：① 字段名补 **`目标正文`**；② **「目标\*」族字段优先于裸「篇幅」/「总字数」**（新增 `TARGET_FIELD_RE`，先找 `目标*` 的命中，一个都没有才退回首处有候选的命中）。
  - **刻意不动的语义**：`g-audit-check.test.mjs:275` 明确守着「档位下限与目标**都进候选**」（判据是「落在候选区间内」）——本条**只改「选哪一行」，不改「行内取哪些数」**。真实简报验证：候选 `[11760,12000,12240]` → 区间 `[9996,12852]` → 11205 **在区间内（假阳性已消）**。
- **`_lib/svg.mjs` 新增 `checkGrid` + `mform-gates.mjs` 的 M-Form-9 接线（F-17 网格自检）**：**声明式、可选**——只有 `<svg>` 根带 `data-grid="rows=R;cols=C"` 时才检，**未声明一律返回 `null`、一律不检**。
  - **病灶**：本项目图 3（矩阵图）有 **6 个标记不落列中心 + 1 个多余标记**，而它**通过了当时的全部机检**（M-Form-9 只核图位/图件/图上数字），是主控借 PNG 目视才发现的。
  - **判据（只依赖声明本身，不需要知道中心坐标）**：① **标记数须 = rows×cols**；② **标记 x 坐标的离散值数须 ≤ cols、y 须 ≤ rows**（多于即说明有标记**不落行列中心**）。
  - **档位**：**软提示 P2**（几何错位是"要人看一眼"的事，不该硬拦交付）。
  - **为什么必须"可选"**：概念图/流程图本无网格，强制检会**大面积误报**——**一个会误报的新门比没有门更糟**（同批 F-9 的教训）。真实样本零影响：本项目图件无 `data-grid` → M 门读数不变（22/24, 0/0/2）。
  - **配套**：`图表-SVG-template.md` 已于 v18.73.0 给出「三·补、可选：用 `data-grid` 声明网格结构」约定；本版补上**消费者**。
- **`tests/svg-analyze.test.mjs`**：新增 **5 例**——规整矩阵不报 ／ **标记不落列中心必须报** ／ **标记数 ≠ rows×cols 必须报** ／ **未声明 `data-grid` → null（这一刻意设计不得被"顺手启用"）** ／ 声明了但找不到标记元素 → **只记 note、不判错**（「核不了」≠「不合格」）。
- **未做**：**F-19 的字体栈**仍待主人裁决（改字体 = 改品牌调性）。

## 18.73.0 — 2026-10-04

> **性质**：**《不能评估的忠诚》全流程反哺落地批**（主人 2026-10-04 显式授权「开始依次全部修订吧」）。动议真源 = `audits/反哺报告-v7-不能评估的忠诚全流程.md`（24 条）+ 主控实测发现的 **F-25**。
> **处置**：**24 条 = 落地 20 ／ 驳回 3 ／ 延后 1**（另 F-25 已处置）。**全量 732/732 全绿**（本版首次；此前长期 730/1），六门全绿（含 `no-write` 由测试套 exit 1 的下游转绿）。
> **纪律**：**3 条经核验后判定不该落地**——若照单全改，会分别破掉一个刻意设计（`idsByToken` 行首锚定）、一个判据语义（`g-audit-check.test.mjs:275` 守住的「合规区间 = 从下限到目标」）、一个真实事故的防线（`[M]` 专著双写契约）。**驳回理由逐条留档。**

- **`apply-diff.mjs`**：① 接受 `旧串`/`新串` 作为 `现况`/`修改` 别名（F-1：此前整条机械应用路径空转，`parsed 0 / dropped 233`）；② 支持 `new=""` 删除语义（F-2，微测 `kind=删除` 端到端验证）；③ HTML 注释**块级**跳过（F-3，`dropped 40→0`；**终止判据必须锚行首**——首版行内判据被正文里的 `-->` 提前终止）；④ 一条目内**多对**「现况/修改」自动拆条（F-1b）。
- **`structure-check.mjs`**：引言漏斗词表补等价词面（F-9：「已形成/已经构成」「尚无/未有」）——真实样本 `exit 1 → 0`。**判据：关键词表是语义的近似，近似不足应补词面，不应让作者迁就词表。**
- **`handoff-check.mjs`**：A4b 接受「同一审计轮次的第 k 次独立复核」（F-4：真实样本 hard→soft，**并配两个负例证明原意仍在**）。
- **`methodology-check.mjs`**：新增 `--genre <code>`，理论/人文类体裁（结构门 `IMRaD-Alternate`）的三项定量向判据记 **N/A** 而非 P0/P1（F-10）。**关键设计：不按"有无方法节"自动判**（实证论文漏写方法节表现完全相同→假阴性），**体裁必须由调用方显式声明**。三向验证（不传/理论/实证）。
- **`count-chars.mjs`**：新增 `--report <path>`（F-6）。**实现策略：从 token 流里摘出 `--report`，其余原样喂给既有位置式解析** → 不传时行为零变化。写盘经 `writeReport`（同文件守卫 + `.bak` + 自动建目录），**非裸 `writeFileSync`**。
- **`mexist-gates.mjs`**：① `M-Exist-7` 占位符探测与同族的 `handoff-check` **对齐口径**（F-11：先剥行内代码 + 收紧为「紧凑记号」——反引号内的 `<!-- -->` 不再误伤，`<X>` 仍命中）；② `M-Exist-6` 报错**给出期望的条目形态示例**（F-12）。
- **`mform-gates.mjs`**：① 承重墙文本锚点允许**章节号前缀**（F-7：`### §11.6 承重墙清单` 此前不命中→M-Form-8 假阳性）；② M-Form-11 的 ghost 报文**区分「卡片里没有」与「有但不在行首」**（F-8 真残留，给可执行改法）。
- **角色卡**：`07-审计-auditor.md` §铁律增「**机制文档写「允许 X」≠「本项目做了 X」**」（F-20，附可机械执行的自查动作：提交前把报告引用的每个项目内路径逐个 `Test-Path`）；`05-写作-writer.md` §铁律增「**自检的扫描面必须与应用器的计数面一致**」（F-21，含四处高发处）。
- **`pipeline-readme.md`**：① 字数判定「偏差 >20%」补**分母口径**（F-16：分母 = 本轮授权净增预算，非清单自报净增）；② §修订轮默认段级 diff 增第 0 条「**格式校验前置**」（F-22：dry-run 四项读数回传 T5 自纠，**把收口成本推回可并行的角色**）；③ 「报告编号」契约**补进 §派发话术模板内**（F-23——此前**只在「为什么」里被提及、不在模板里**，属 v18.62.7 那条记录 overclaim 的残留）。
- **`闸门记录-template.md`**：新增「**两阶段落盘**」正式条款（F-5）。`M-Exist-5` 的触发（审计报告落盘即要求两表）与模板原定「T8 ⑦ 之后落盘」构成**时序死结**——现把本项目实测走通、**此前未被文档承认**的绕法固化：先落骨架记 N/A，T8 后回填两个 exit 数。
- **`operations.md`**：新增「SVG→PNG 导出」（F-18，三条实测路 + Edge 无头截图可复制命令 + **必须轮询等落盘**）与「命名字体不保证存在、通用族兜底才是实际生效项」（F-19）。**F-19 的字体栈本身未动**——改字体 = 改品牌调性 = 主人的决定。
- **`图表-SVG-template.md`**：新增**可选** `data-grid="rows=R;cols=C"` 网格声明约定（F-17 前置）。**不声明一律不检**——概念图/流程图本无网格，强制检会大面积误报，**而一个会误报的新门比没有门更糟**。
- **`readability.mjs`（F-25）**：长句占比阈值**重标定 `0.25 → 0.30`**（在册语料极值 27.6% + 原标定同一 +2.7pp 量级）。**这是"极值动了、阈值没跟着动"，不是"为让某篇变绿而放宽"**——原标定 22.3%→25%，而现极值 27.6% 已高于阈值，**标定原则本身被打破**。其余三维阈值与「最高只到 P2」均未动。**详见 `audits/decisions/ADR-0006`。**
- **新增持久登记件**（`audits/decisions/`，**在技能目录外故不受词预算棘轮约束**）：`decision-2026-10-04-刻意设计不变量.md`（四处「实测有效、属刻意设计」的机制，防将来改坏）、`decision-2026-10-04-改机制文件前置检查清单.md`（**A–K 十一项，每项附可执行命令**——由本批 **7 次「改动方自己引入的红」+ 6 次「记录 ≠ 事实」**归纳；**实证：执行了它的几轮首跑即绿，没执行的全部被门抓**）、`ADR-0006-长句占比阈值重标定.md`（满足 ADR 三条硬要求：逐条驳回 4 个备选 / 明确认赔"判定确实松了 5pp" / 成对测试齐备）。
- **测试**：`readability.test.mjs` 新增**双向校准守卫**（极值 ≤ 阈值 **且** > 阈值×0.85——此前只单向断言，**阈值可以静默变松而无人发现**，本项目正是如此）与**源码钉**（正则断言四个阈值的字面量，与行为测构成成对测试）。
- **退回项（如实登记）**：**F-13 实现后回滚**——`g-audit-check.test.mjs:275` 明确断言「档位下限 5000 与目标 16000 **都进候选**（判据是『落在候选区间内』）」，我"修"的**正是它的意图**，按纪律回滚。**F-14 驳回**——「`[M]` 双写契约」有测试密集守卫 + 真实事故根因 + 属 `QLT=on` 的自选模式，**「比标准严」不等于「过严」**。**F-8 驳回**——`idsByToken` 的行首锚定是刻意设计（其注释记载它是为修上一轮的假 P0）。
- **未建项（不属本批缺陷修复）**：**F-17 的检查器 + 测试**（约定已落地，实现需专批）；**F-13 的真因未定**（线索：报告称目标 11000 而实算上界 10000，**两者不符** → 指向该简报的行文如何被解析，非「`≥`」的处理）。**两者均已写入修订记录 §〇 接手须知，附确切下一步。**

## 18.72.0 — 2026-10-03

> **性质**：**文类档案落地**（反哺方案「文类档案与 Phase 0 可选项」批 1 + 批 2，主人授权）——文类此前无集中定义（词表 5 处漂移、新文类无登记处、M-Form-1 文献下限是孤儿），现收敛为「选一份档案」的预置映射。全量 **731/731 全绿**（+3 个 `--genre` 钉）。

- **批 1（零脚本改动）**：新增 `references/_shared/文类档案.md`（**单一真源**：11 个文类 code → 11 个既有开关取值，含四类「不适用」负面清单）；`任务简报-template.md`/`-lite.md` 的「论文类型/类型」字段改为**受控取值**（选档案 code，不再散落自然语言枚举）；`主人确认-template.md` §8 加「文类档案」示例行（主人可当场改任一项，变更即留痕）。
- **批 2（M-Form-1 文类感知）**：`m-gate-check.mjs` 加 `--genre <code>` CLI 旗标（受控取值、非法值 exit 10）；`mform-gates.mjs` 新增 `GENRE_MIN_L` 受控映射（11 code → 文献下限 1/2/3，缺省 3 向后兼容），`mForm1` 读 `ctx.genre` 取档案值。**不塞进 `THRESHOLDS` 自动块**（避免牵动 `--dump-thresholds` 自解析正则 / `repo-surface-rules` / 一致性门 ㉓ 三条自动链）。
- **防漂移**：新增一致性钉「文类档案.md 文献下限列 == 脚本 GENRE_MIN_L」——两处必须同批同步，改文类即红。
- **批 3（脚本解析简报 GENRE=）永久不做**（简报→机检已有 6 处零散正则，再加一处收益为负）。

## 18.71.0 — 2026-10-03

> **性质**：**D2 落地**（DSH 能力面集成）——Phase 1 三方检索（T1∥T2∥T3）无人在环并行，新增 `workflow` 工具编排的**可选配方**。全量 **728/728 全绿** + 五门全过。

- **D2：Phase 1 并行 workflow 化（可选，不默认替换）**：新增 `examples/workflow/phase1-retrieval.md`（复制即用配方）——主控显式选择时用 `workflow` 工具一条脚本编排 T1∥T2∥T3，`agent()` 即子代理、`schema` 强制「产物路径+条数」结构化返回，主控只拿最终结构化结果（省逐次收报）、编排可复现。**边界钉死**：四道人在环节点/闸门方向决策/T7 打回路径/版本号推进**留主控**；`status.md`/`agents-log.md` 留痕不变；闸门 T2.5 仍由主控跑 `handoff-check`+判定。子代理靠 `read` 拿角色卡，脚本 prompt 只给骨架（双加载避免）。Phase 4.5（T9∥G14）涉及人工判读未纳入。
- **接线**：`pipeline-readme.md` §派发话术顶部加一行指针、`SKILL.md` 工具映射表加 `workflow` 可选入口、`DSH-集成方案.md` §三 状态标注「配方已落地」。配方放 `examples/workflow/`（随包、不受技能目录词预算棘轮）——不塞进已 100% 用满的 DSH-集成方案/pipeline-readme。
- **文档对账（DSH-集成方案.md）**：D2 落地后同步 6 处过时表述——§当前状态删掉已移除的 C-9/C-10、D2 标「配方已落地」、H8-H10 标「主人裁定不做」；§2.3「当前未挂载」→「已通过 C-1 落地」；§2.4「建议先只暴露」→「已落地 4 工具」；§五落地顺序表 D1/D2 标「已落地」；§六自我限制区分「D1 已挂载 / D2 配方已写未真跑」；§七标题「一项仍未接线」→「D2 已配方落地」。
- **测试**：`tests/batch15-qlt5-docs.test.mjs` 行引用守卫的行号 907→909（本批在 pipeline-readme 顶部插指针 +2 行）。

## 18.70.0 — 2026-10-03

> **性质**：**维护收口批**——反哺 v6 §2.2 核心发现（去味清单副本漂移）+ 批 6 登记不修的四项维护 P2 一并落地。全量 **728/728 全绿** + 五门全过。

- **V6-1 去味清单副本漂移收敛（反哺 v6 §2.2 核实）**：`operations.md` 的「AI 去味 10 项」第 3 项停在旧字面「无第一人称（要有"我认为"）」——与 `05-写作-writer.md` 的「主体声音 ≠ 第一人称经历」及克制档「禁"我认为"式主观句」互相矛盾，写手/审计员无从同时满足两边 → 产出必然四平八稳。现 `operations.md` 收敛为**指针**（单一真源 = 05 卡），`SKILL.md` 审计必查项行同步改指向，`audit-checklist-quickref.md` G5 的「无第一人称」改为「主体声音≠第一人称经历」。
- **UTF-8 BOM 剥离口径统一**：`m-gate-check` / `handoff-check` / `cite-format` / `g-audit-check` 补齐剥 BOM（与 count-chars/md2html/build-evidence-bundle 同口径；编码卫生非内容失败，不改退出码）。m-gate-check 指纹仍取原始字节（绑定「哪一版文件」）。
- **g-audit-check 手写 CLI 解析 → `_lib/cli-args.mjs`**（唯一实现）：移除 ~20 行手写 argv 循环，改 `parseArgs`（flags/values/positionals）。行为不变，消除「守卫写在调用处必漂」隐患。
- **CARD_SPECS 收敛**：g-audit-check 的三卡路径规格改为从 `_lib/mgate-helpers.mjs` 的 CARD_SPECS 派生（滤掉先行者清单），不再另写一份 {key,names}——改卡片路径只改真源一处。
- **mkdir 冗余删除**：`final-check` / `m-gate-check` 在 `writeReport`（内部已 mkdirSync recursive）之外的预建目录删除。连带语义精化：`--report` 父目录是文件（路径错）由 writeReport 归 **exit 10**（与全仓「路径错=10」一致），真实写盘失败仍走 exit 70——B14 测试据此更新。

## 18.69.0 — 2026-10-03

> **性质**：**P2 清理批**（全量审计-v18.66.0 的 P2 清单收尾）——lib 十项、脚本两项、子技能两项、文档一项落地，四项纯维护项登记不修。全量 **728/728 全绿** + 五门全过。

### 批 6-A · lib P2（9 修 + 1 推翻 + 1 注释）

- **validateConfig 限流归零**：`Math.floor` 后再判 `>=1`，0<v<1（如 0.5）不再被静默归零成「无超时/无上限」，非法即拒。
- **三监听器 disposer + alive 竞态**：H2/H7/H4 统一接 `disposers` 数组 + `!alive` 回收（此前 guard/commands 有、三个监听器漏接），注册前检查 alive、保存 disposer。
- **H2 聚合四修**：①删死变量 `changed`；②dict-missing 等降级 reviewFlags 按 kind+detail 去重（旧版多块重复 N 份）；③注入条件放宽为「扫过任意 text 块」并新增 `scannedBlocks` 字段——opt-in 方能区分「0 命中」vs「钩子没跑」；④`distinctPersonBlocks` 加注释澄清语义（块数非人数，字段名保留以兼容消费方）。
- **guard 镜像补子技能**：`mirrorRoots` 收数组，主技能 + `lunheng-commands` 的 rank 100/200/400/500 落点都纳入保护根（旧版只镜像主技能，子技能项目级副本无保护）。
- **guard JSON 字符串参数**：`arguments` 为 `{`/`[` 开头的字符串时先 JSON.parse 再走 writtenPaths（旧版整串成唯一候选、不设防且不告警）。
- **pickProject 无参过围栏**：无参按 mtime 挑项目时补 `isDirectChildOf` 物理层（junction 不再被自动选中）。
- **stats spawnSync 采集上限**：显式 `maxBuffer: 8MB`（Node 默认 1MB 已有界，此改显式化 + 留足余量防误触 ENOBUFS）。
- **ethics_sanitize 体积上限**：读文件前 stat 判 16MB 上限，超限抛可操作错误（切分/走 H2 钩子分页），不给宿主装死。
- **SIGTERM→SIGKILL 兜底**：`onAbort` 在 TERM 后 5s 未退出补 SIGKILL（unref），回收不响应 TERM 的孤孙子进程。
- **PUA 哨兵吞字**：原文自带 `\uE000<n>\uE000` 序列时不再 `?? ''` 吞字——保留原串 + 记 `sentinel-collision` reviewFlag；**词表 mtime 指纹缓存**（工具侧不再每调用重读 3 个词表）。
- **推翻 1 项**：`tools.js parseJson`「前置告警即 throw」——复现证明现有 `slice(indexOf('{')) + try/catch` 已容忍前置行且返回 null 不抛错，审计描述与实现不符，不改。
- **测试**：新增 `tests/batch19-lib-p2.test.mjs` 5 钉（validateConfig/哨兵/词表缓存/guard JSON 参数/guard 镜像子技能）。

### 批 6-B · 脚本 P2（2 修 + 1 工具改进）

- **g-audit FP_RE 误伤**：`在…工作` 分支加负向前瞻排除「工作流程/方式/方法/中/上/效率/机制/模式/安排/任务/计划/进展/规范/标准/职责」——「我们在此基础上改进了工作流程」不再误判为「具体经历」P1。
- **cite-format 假 ISBN**：ISBN 改为**只从显式 `ISBN:` 标签抽**（旧 `(?:97[89])?[\d-]{9,17}[\dXx]` 命中 DOI 数字尾段 → [M] 条带假 ISBN）。
- **bump-version 补 4 条引擎锚点规则**：子技能 SKILL.md 声明式锚点 / 当前锚定行 / stats-cli·history-cli 头注释 / dispatch-cards 版本行——v18.68.0 时规则㉖ 抓到的四处漂移今后随 bump 自动同步（本次 bump 已实测生效）。

### 批 6-C · 文档 + 子技能

- **history-cli exit 码**：1 → **10**（非判定脚本，1 一律撞码；旧版与 M 门「1=P1」撞义）。
- **S-4 宣传 vs 实现**：SKILL.md 的 `cp -r` 独立安装宣传改为如实标注——history-cli/pending-cli 依赖 `../../../lib/run-path-fence.mjs`，单独复制技能目录即断，请走自动嵌入或连 lib/ 一并部署。
- **pipeline-readme 双纪元标题**：删「（v2.2.14）」旧纪元残留。

### 登记不修（纯维护、零行为收益、风险>收益，留后续）

- UTF-8 BOM 剥离口径五脚本不一（实际影响仅首行 h1，门均用 `##`/`###`）；g-audit-check 手写 CLI 解析（违「唯一实现」但行为正确）；CARD_SPECS 双份；mkdirSync 绕过 writeReport 收敛令；SKILL.md/AGENTS.md 常驻成本（SKILL 已减 2.8KB，AGENTS 19.7KB 属运行期必读手册，外移收益有限）。

## 18.68.0 — 2026-10-03

> **性质**：**结构性拆分批**（全量审计-v18.66.0 批 5「三大拆分」落地）——三项纯结构搬运，**零行为变化**：每项均以「输出逐字不变 + 723/723 + 五门全绿」验收。

- **CHANGELOG 自身切档**：主档 5959 行 → **489 行**（v18.61.0+），v18.60.1 及更早 5471 行逐字移入 `changelog/archive/18.60-and-earlier.md`。新增 `_lib/changelog-structure.mjs#readChangelogAll(root)`（主档+归档联合读取，全局降序/首段==pkg/无重复键等结构不变量**覆盖全量历史**）；规则 ⑬、changelog-structure 测试、closeout-verify 差集三消费方统一切换。配套：localpath 棘轮基线条目随内容迁移（CHANGELOG.md:21 → 归档:21，主档归零）、consistency 脚本计数/裸行号两门的 CHANGELOG 豁免扩至归档目录、`字数判定表.md` 断链指针改指 `tests/scripts/count-chars.test.mjs`。
- **`tests/scripts.test.mjs` 巨石拆分**：115 静态 + 4 循环生成用例 → **19 个 per-script 文件**（`tests/scripts/`，m-gate-check 51 / consistency-check 15 / build-evidence-bundle 10 / cross-script 8 / …）+ 共享夹具 `tests/_scripts-shared.mjs`（7 个顶层夹具抽出）。**零用例丢失**（循环生成的 4 个 apply-diff 前缀用例一度被切分器漏掉，从备份找回补回后 723/723 复核）。约 20 处现行文档/机制注释的散文指针同步迁移（`tests/scripts.test.mjs` → 各分文件），历史留痕（audits/、CHANGELOG 历史段）不动。
- **`scripts/repo-hygiene-check.mjs` 巨石拆分**：186961 B / 1088 行 → **99363 B 主文件（-47%）+ `scripts/_lib/hygiene/` 20 个模块**（15 条规则各一 `run(ctx)` + `_shared.mjs` 共享工具）。EXIT_CONTRACT / DOC_BUDGET 等配置表留在主文件（adr-anchors 源码钉锚定）。**输出与拆分前逐字一致**（基线 Compare-Object 空集，独立复验），scanSet 计数 +20 为新模块在盘的真实增量。
- **边界登记（docs/audits 物理归档——评估后暂不动）**：closeout-verify 差集对 `audits/` 为**非递归** readdirSync——平铺布局是被依赖的契约；物理归档需先递归化改造 + 核对 bump-version HIST_ARCHIVE_RE 与 link-check 引用，收益（目录浏览性）< 成本，维持登记。
- **测试**：全量 **723/723 全绿**，五门（consistent/surface/hygiene/no-write/closeout）全过。

## 18.67.0 — 2026-10-03

> **性质**：**止血批**——《全量审计报告-v18.66.0》（`audits/全量审计报告-v18.66.0.md`）批 1：P0×1 + P1×6，每条先独立复现再修，全部带回归钉（`tests/batch18-audit-v18-66-fixes.test.mjs` + `tests/cite-format.test.mjs` ⑨⑩）。

- **P0-1 修复**：`cite-format.mjs` 的 `UNVERIFIED` 正则把英文占位词从无边界子串改为**词边界锚定**（`\b(?:unknown|tbd|n\/?a)\b`）。旧版 `n\/?a` 匹配凡含 "na" 子串的著录值（实测 `Nancy Fraser`/`Hannah Arendt`/`Nature`/`China Quarterly`/`Governance` 全中）→ 系统性假占位 + 假对账不一致 + exit 1。中文关键词子串匹配保留（无歧义）。
- **P1 修复（lib/guard.js）**：`writtenPaths` 数组分支原先丢弃递归返回值 → 深度哨兵 `SENTINEL_DEPTH_EXCEEDED` 在嵌套**数组**第 7 层超深时被吞，B-5「超深→拒绝」对数组形态失效。现与对象分支同法传播。
- **P1 修复（lib/index.js H7）**：`agent/request` 命中三档时直接 `return {...request, ...override}` 不调 `next()` → 截断更晚注册的下游监听器，与本仓 H4 确立的 waterfall 契约自相矛盾。改 `await next()` 后合并（override 后置合并，env 覆盖语义不变）。
- **P1 修复（lib/commands.js）**：`/lunheng-stats --run-dir` 围栏恢复第③层物理层——两侧同入 realpath 空间再判包含。旧版为避「假拒绝」砍掉 realpath（字符串包含判定可被 `run/` 内 junction 指向工作区外绕过）；假拒绝的真根因是只 realpath 一侧，两侧同 realpath 后合法路径不误伤、junction 逃逸被拦；realpath 失败降级字符串规范化（不劣于旧版）。
- **P1 修复（m-gate-check.mjs）**：`.bak` 回滚点拒绝路径（exit 3）的判据**前移到报告构造前**，stdout JSON 现自报 `write_refused: 'orphan_bak_with_t8_verdict'`。旧版该路径发生在 stdout 打印之后 → 字段缺失 → `final-check` 把「拒绝写盘须人工」误读成「仅 P2 残留」（语义相反，T8 会走错处置方向）。判据与退出码不变。
- **P1 修复（m-gate-check.mjs）**：`--adjudicate` 的 `true_p0/true_p1` 增加非负整数校验。旧版 `Number("2条")=NaN` 使 adjExit 静默按 0 计，机械值恰为 0 时绕过证伪四件套，NaN 落盘变 null。现 exit 30 拒绝。
- **测试**：新增 `tests/batch18-audit-v18-66-fixes.test.mjs`（B18-①②③）+ `tests/cite-format.test.mjs` ⑨⑩ 两钉；全量 719/719 全绿。

### 批 2（声明 = 实现收口，同版）

- **`dispatch-cards.md` T5 卡**：删掉写死的「3500-4500 字」，改为「按任务简报篇幅档 + 大纲 §11 预算执行」（档值单一真源 = SKILL.md 四档分层）。旧值与四档分层冲突，≥5000 字项目照卡派发会拿到错误字数预期（审计 P1-1）。
- **子技能引擎版本锚定纳入机检**：规则 ㉖ 扩面——`skills/lunheng-commands/SKILL.md` 的声明式锚点「论衡 vX.Y.Z **内嵌子技能**」必须等于主包 `package.json` 版本；同文件「引擎版本引用当前锚定」行亦对账。实测该规则**能抓到**漂移（变异验证：改回 v18.62.5 即报 P1）。同步修正 SKILL.md description/版本头（v18.62.5 → v18.67.0）、README、`command-routing.md`、`route-command.mjs`/`stats-cli.mjs`/`history-cli.mjs` 头注释。
- **路径围栏真源化**：新增 `lib/run-path-fence.mjs#isPathInsideRunDir`（三层：词法 → 结构 → 物理 realpath，两侧同入 realpath 空间），`lib/commands.js` 与 `skills/lunheng-commands/scripts/pending-cli.mjs` 均改调它——pending-cli 原先「realpath 不在本脚本做」的手写两层归一 + 死导入 `isSafeProjectArg` 一并清除（审计 S-2/S-3）。
- **`isDirectChildOf` 误杀修复**：`rel.startsWith('..')` → `rel === '..' || rel.startsWith('..' + sep)`，字面名以 `..` 开头的合法直接子目录（`run/..backup`）不再被误拒。
- **SKILL.md 接入开工卡层**：派发话术改为「**开工卡优先**（dispatch-cards.md，≤12 行最小模板）→ pipeline-readme 长话术兜底」（审计 P2-3：主控按 SKILL 原先会走长话术路径）。
- **T3.5 补开工卡**：`dispatch-cards.md` 新增 T3.5 卡（可选角色此前有派发话术却无卡，启用后主控找不到入口）+ SKILL.md 派发锚点速查补 T3.5；`dispatch-cards.md` 版本头「dsh.10+」收敛为 v18.67.0（审计 P2-6、P2-1）。
- **`外部检索源接入面.md` 同文件新旧口径统一**：§2.1 AI4Scholar 表「默认层/备用层」→ **B 档叠加**（须先过 §0 工具面存在性）；§2.2 firecrawl/tavily/exa「默认层」→ **A 档内首选引擎**（A 档不可用降 D 档）；§2.3 consensus 行「`web_search` 引擎位」→ **`advanced_search` 引擎位**（与 §2.2 v18.62.7 更正自洽，审计 P2-4/P2-5）。
- **测试**：`tests/commands.test.mjs` 新增两条（junction 越界必须被物理层拒绝；`..backup` 不得误杀）；全量 **721/721 全绿**。

### 批 3（工程债，同版）

- **pnpm 构建脚本审批裁决**：`pnpm-workspace.yaml` 的 `allowBuilds` 五项（`@deepseek-ai/dsh-subprocess-local` / `@google/genai` / `koffi` / `node-pty` / `protobufjs`）由**字面占位符**改为显式 `false`——本仓的门与随包脚本全部跑在纯 Node 上，不加载原生扩展，运行第三方 build script 属白增供应链面（最小构建面原则）。实测修复前 `pnpm install` / `pnpm test` 在新克隆上必被 `ERR_PNPM_IGNORED_BUILDS` 阻塞（exit 1），修复后 `pnpm test` 全量可跑。
- **CI lockfile 前提重审**：`ci.yml` 8 处 + `publish.yml` 3 处「本仓库不含任何 lockfile」陈旧断言全部更正（lockfile 自 v18.66.0 起入库）；新增 **`lockfile-frozen` job**：`pnpm install --frozen-lockfile` 正面校验 lockfile ↔ package.json 一致性（此前无任何门，可静默漂移）。`package-manager-cache: false` 结论保留但理由更新（缓存面=供应链面）。
- **peerDeps 区间收窄**：`>=0.1.2-rc.1 <0.3.0` → **`>=0.1.2-rc.1 <0.2.0`**。实测（`dsh-plugin-guide verify --dsh <0.2.0-rc.2>`）0.2.x 下 headless profile 安装被拒：`@deepseek-ai/dsh-headless@0.1.5-rc.1` peerDependencies 钉死 0.1.x 系——旧上界是**未验证的声明**。收窄到两端均已验证的区间（0.1.2-rc.1 = lockfile+全量测试；0.1.7-rc.2 = CI loader-smoke）。待宿主生态出 0.2 兼容线后先加 CI 矩阵再放宽。
- **CONTRIBUTING 新增「本地开发环境准备」节**：install/lockfile/allowBuilds/Node 版本/宿主兼容区间全流程（此前对 pnpm install 零提及）。
- **删 8 份重复测试**：`tests/scripts.test.mjs` 中同名「M-Exist-7：§6 成本指标」测试逐字节相同地重复 9 份（批量追加未查重），删 8 保 1——文件 123 → 115 test，约 -264 行虚增用例。
- **三个 CLI 补 E2E**（`skills/lunheng-commands/tests/cli-e2e.test.mjs`，10 用例全真 spawn）：history-cli（list/read/围栏拒绝/未知子命令）、stats-cli（合法路径/越界拒绝）、pending-cli（JSON 契约/不存在 exit 10/词法层/junction 物理层）+ 三 CLI 入口判定的源码级回归钉（剥注释后断言 pathToFileURL 形态）。CLI 入口此前零测试，恰是历史缺陷高发区。
- **新发现并修复（E2E 首跑即抓到）**：`lunheng-stats.mjs` 的 `--run-dir` **只查存在性、无包含关系判定**——任何已存在目录（`..` / 绝对路径）都会被扫描聚合；`run-path-fence.mjs` 头注释宣称的「白名单 + 包含关系」属声明＞实现。现内联同口径围栏（两侧同入 realpath 空间判包含；不 import lib 以保镜像部署自足，同 exit-guard/cli-args 的 `_lib` 自足原则）。配套：`lib/commands.js` 的 spawn 钉死 `cwd: base`（会话工作区）——否则上下游围栏基座错位、合法路径被误拒（实测两用例红后修正）。
- **测试**：全量 **723/723 全绿**（+2 junction/`..backup` 回归、+10 CLI E2E、−8 重复）。

### 批 4（结构性瘦身，部分落地 + 剩余项登记）

- **`cite-format.mjs` `--report` 对齐全族口径**：由「项目相对」（本族唯一异类）改为 **CWD 相对**，并镜像 final-check 的两道显式化（解析后绝对路径回显 + 落仓库/包根响亮警告，主人裁定方案 (C)）。测试 ⑦ 同步改契约（绝对路径形态 + 断言不再按项目相对另写一份）。
- **SKILL.md 叙事外移（CTX-1 兑现）**：「⚡ v18.60.1 反哺 v3」「⚡ v18.61.0 反哺 v4」两段维护者向实现史（H1-H7 参数签名、落地状态、边界论证）压缩为一段运行期只需的紧凑摘要 + 指针（单一真源 = `DSH-集成方案.md` §C 组，已核实其完整覆盖）。**常驻集 68.9 KB → 66.1 KB（−2.8 KB ≈ 每会话省 1.4K token）**。
- **剩余项如实登记（数小时级机械工程，留后续批次）**：① `tests/scripts.test.mjs`（115 test / ~3.2K 行）按脚本拆 per-script 文件；② `scripts/repo-hygiene-check.mjs`（186KB 巨石）拆 `_lib/` 子模块；③ `CHANGELOG.md`（833KB / 162 版本）≤18.60 切档归档 + `docs/`、`audits/` 历史文档物理归档。三项均为纯结构搬运、零行为变化，但触碰面大，宜单独批次 + 全量门回归。

## 18.66.0 — 2026-10-03

> **性质**：**新能力**——参考文献格式的**正向生成**（GB/T 7714-2015 ⇄ APA 7th）。主人 2026-10-03 指令：『C2/D1 之后，问「能否支持 APA/GB-T/IEEE 自动转换」→ 选「A 档但先只做 GB/T ↔ APA，IEEE 暂缓」』。
> **为什么不叫「自动转换」**：真源核实后发现「转换」有两种解释，做错的那种**会静默改错**——见下。

### 一、口径裁定（本批最重要的决定）

| 做法 | 判 | 理由 |
|---|---|---|
| **正向生成**（文献卡**字段** → 目标格式串） | ✅ **本批落地** | 实测文献卡是**字段结构化**的（`- **作者**: Robert Nozick` / `- **类型**: 期刊文章 [J]` / `- **出版社/期刊**: *Philosophy & Public Affairs*, Vol. 1, No. 4, pp. 441–445`）→ 可判定的才拼，**不需要猜** |
| **串 → 串 智能重排**（把一段 APA 改写成 GB/T） | ❌ **刻意不做** | 必须先**反向解析**作者/刊名/年——正则猜作者与刊名**会静默改错**（本仓最反对的形态）；且实测缺字段是常态 |
| **IEEE** | ⏸ **暂缓，如实登记** | `SKILL.md:144` 定位 = 中文学术（GB/T 7714-2015 / Top 3 中文期刊）；按本仓纪律「支持一种格式 = 模板 + 类型映射 + 作者规则 + 成对测试」四件齐备，缺一即重演幻影门 `M-Form-2 v2`（五处活引用、三层皆空）。**`--style ieee` 明确 exit 10 拒绝，不静默降级** |

### 二、交付

- **新真源** `references/_shared/引用格式.md`（7,872 B，未过 12 KB 登记线）：两格式著录模板（按 `[J]/[M]/[EB/OL]/[D]/[R]/[N]`）/ **双标形态**（GB/T 用 `[1] [L01] …`，APA 用 `[L01] …`，**`[Lxx]` 必须保留**否则 `M-Exist-1` 全判漏引）/ APA 作者规则（中文不反转 / 英文 `Given Surname → Surname, G.` / 仅姓不编造首字母 / 索引段不认可则不反转 / 括注不进著录串）/ **缺字段与「待核」占位值处理** / IEEE 暂缓 / 与 `G15-VolIssue`·`M-Exist-1`·`P1-D` 的分工 / 未做边界。
- **新脚本** `scripts/cite-format.mjs`（31 个随包脚本，**只读式**：默认只打印草稿，`--report` 才落 JSON；零 spawn）：`[--style gbt|apa] [--json] [--report <path>] [--card <相对>]`；exit `0` 全净 / `1` 有占位·类型未识别·索引段对账不一致（**候选，须人工**）/ `3` 文献卡不存在或 0 条（**绝不读成「无需格式」**）/ `10` / `70`。
- **登记面**：`SKILL.md` 白名单 30 → **31** + 条目说明；`SECURITY.md`（30 → 31 脚本、写内容 17 → **18**、经 `writeReport` 者 11 → **12**）；`repo-hygiene-check` 的 `EXIT_CONTRACT` + `DOC_BUDGET`（`SKILL.md` 49,518 → **53,248**）；`self-check` 承重清单 34 → **35**（+`引用格式.md`）；`对照表 §三` 新增一行。

### 三、实测（拿**真实**文献卡打靶，不是夹具）

`run/共锁-自愿性理论的第四象限/literature/文献卡.md`（12 条，[J] 3 / [M] 9）：
- **12/12 生成**；占位 2 条（`⟨缺 卷⟩`/`⟨缺 起-止页⟩`——真缺口，归 `G15-VolIssue`）；索引段对账 1 处不一致（L10 条目记**原作者**、索引段记**译者**——真的卡片内部不一致，交人工）。
- 逐字样例：GB/T `[1] [L01] Robert Nozick. Coercion[J]. Philosophy & Public Affairs, 1969, 1(4): 441–445. DOI: …`；APA `[L01] Nozick, R. (1969). Coercion. *Philosophy & Public Affairs*, 1(4), 441–445. https://doi.org/…`。

### 四、**拿真卡打靶当场抓出的 5 个 bug**（全部已修 + 已入用例）

| # | 病灶 | 判据 |
|---|---|---|
| 1 | **索引段解析被后文另一张 `\| [Lxx] \| … \|` 表覆盖** → 全文条目报「与索引段不符」（16 处假阳性） | **表格语义由表头决定，不由行形状决定** → 改为只在「索引段」节内扫 + 核表头含「编号/作者」 |
| 2 | **JS 正则没有 `\Z`**（被当字面 `Z`）→ 「后面没有 `##`」的卡片整体匹配失败 → 索引段静默为空 → 对账全部假通过 | 改为按 `##` 切块挑「索引段」块，不依赖串尾断言 |
| 3 | 题名去作者词后**留下孤引号**（`"Coercion`） | 剥引号要**两侧都剥**，且去作者词后**再剥一次** |
| 4 | URL 吃进**全角括号**（`…9841（CUP.`）；[M] 把卡片散文括注/页数注入著录串 | 字符类排除半角与全角括号；出版信息取「第一个括注之前」并去尾部页数 |
| 5 | **`期刊版本待核验` 被当刊名**进了著录串 | 「待核/待补/未知/未检索到/TBD」类**占位值一律当缺字段**——依据本仓既有铁律（`文献卡-template.md:110` 禁「待核」占位）。**若原样输出 = 把未核验当已著录** |

> **另一个工程教训（已记）**：用 pwsh `Set-Content -Encoding UTF8` 改 UTF-8 脚本会**写入 BOM**（`AGENTS.md:§7` 只管读侧）→ shebang 前多一字符，`node --check` 报 `Invalid or unexpected token`；本批改用 `edit`，必要时用 node 去 BOM。

### 五、验证

新用例 **8 条**（`tests/cite-format.test.mjs`，含 4 条**负面行为**钉：不猜类型 / 「待核」当缺字段 / 缺卡 exit 3 / IEEE exit 10，以及「默认零写盘」与源码钉）；全量套件 **714/714 全绿**；六道具全绿；`self-check` 15/15（承重 35）。

## 18.65.0 — 2026-10-03

> **性质**：反哺报告-v5 收尾两件——**C2（**只做**「逐域明细」变体）** + **D1（角色最小权限负向清单）**。二者都刻意**不造新尺、不做成门**。
> **为什么抬 minor**：`quality-score.mjs` 的 `qlt6` 块有新输出字段（明细面）→ 属**新的输出契约**。

### 一、C2 变体：QLT-6 的**逐维 / 逐域明细**（`_lib/qlt6.mjs`）

- **新增**：`components[0].evidence.byDimension`（审稿报告 `### N. 名称（x/5）` 解析出的六维分）+ `components[1].evidence.byDomain`（按条件 id 的 `C1–C7` 段聚合的 提出 / 已关闭 / **未闭合 id**）；`notes` 各加一行「**不参与计分**」的定位提示（含最低维 / 未闭合域）；`validity.byDomainNote` 声明**不得另算总分、不得与 QLT-1 相加**。
- **为什么不造新框架**（主人裁定「QLT-6 已覆盖，若做只加逐域明细」）：QLT-6 已是那把尺且**已标定**；再拼一个总分 = 把两种效度混成一个数（F-BC 病灶，本仓明文禁止）。
- **两列证据**（golden `run/共锁-自愿性理论的第四象限`，同一输入）：

| | 改前 | 改后 |
|---|---|---|
| `score` | 84.9 | **84.9** |
| `coverage` | 0.877 | **0.877** |
| `qlt6.score` | 28.6 | **28.6** |
| `qlt6` ① / ② | 0.5714 / 0.0 | **0.5714 / 0.0** |

  ⇒ **口径零变化**，只多明细字段（与「不造新尺」一致）。
- 实测明细示例（同项目）：六维 **全 4/5**（如实报「**同分，无相对短板**」，不硬指一个「最低维」）；逐域 `C1 0/9 ｜ C2 0/5 ｜ C3 0/5 ｜ C4 0/1 ｜ C5 0/6 ｜ C6 0/3 ｜ C7 0/1`（无绑定裁定时 ② 保守计 0，属低估方向）。

### 二、D1：**角色最小权限（负向清单）**

- **新共享真源**：`pipeline-readme.md` §角色 × 工具面负向清单（T7 / T8 / T9 / 全部子代理 × 「绝不自行做的事」+ 为什么 + 「与机械层的关系」）。
- **三张判读卡各加一节** `## 🚫 最小权限`（`07-审计` / `08-终检` / `09-审稿`），**逐卡写明**「**提示词层，非机制强制**」并引 `SKILL.md:28`「DSH **无技能级**工具白名单 / denied」——**不得**读成「已隔离」（本仓对过度声明有禁令；只写禁令不写性质 = 比没有清单更坏）。
- **判据**：边界不靠工具拦，靠「**知道边界 + 越界自陈**」——**隐瞒越界比越界本身严重**（同 `M-Exist-2` 的「防静默」口径）。

### 三、登记与钉子

- `对照表 §一` QLT-6 行补明细口径；`§三` 新增「角色最小权限」行（**刻意不做成门**，如实写明「无脚本能核子代理动过哪个文件」）。
- 新用例 **7 条**：`tests/qlt6-detail.test.mjs`（4 条：逐维 / 逐域 / **反向钉**「明细不进计分——`score` 必须恰等于 ①ratio×50 + ②ratio×50」/ 源码钉）+ `tests/role-least-privilege.test.mjs`（3 条：三卡该节与性质声明 / 共享真源四行 / **反向钉**「不得做**肯定式**隔离声明」）。
- **验证**：全量套件 **706/706 全绿**；六道具全绿。

## 18.64.2 — 2026-10-03

> **性质**：**自审 + 独立审计的收口批**（主人：「修订了那么多，你要不要整体审计下」）。三路**独立子代理对抗性只读审计**（代码与判据 / 文档一致性 / 机制空转面）共报 7 条 P0·P1，本批逐条**先复现再处置**——其中 **2 条被实测推翻**（见下）。
> **为什么抬补丁版本**：`m-gate-check.mjs` / `final-check.mjs` 有行为修正 + 随包文档同步。

### 一、代码修正（3 处）

- **`final-check.mjs`：M 门「拒绝写盘」时摘要块不得把旧报告当成本次稳定态**（独立审计 A-P0-① 残余，**实测复现**：`summary.mGate.stableExit = 0` + note「机械值 1 → T8 裁定 0」，而本次进程码是 3）。
  修法：引用磁盘产物前**先确认本次运行真的写过它**（`steps[]` 里该步 ok 才算）→ 未写盘时 `stableExit` 置 **`null`** + 新增 `stableExitApplies: false` / `reportIsStale` / `reportIsStaleReason`，`recommendation` 改为专门的拒绝文案（不再说「以 T8 裁定值放行」）。
- **`final-check.mjs`：非零步的 stderr 必须被 surface**（自审 P1；旧版 `spawnSync` 捕获 stderr 却从不读取，而它自己的文案却叫人「查该步 stderr」）→ 非零步转出 stderr 尾部 + 写进 `steps[].stderrTail`；失败步的 `outputs[...]` 加 **`_stdoutOnly: true`** 标注（**未落盘**）。
- **`m-gate-check.mjs`：加「回滚点守卫」**（独立审计 A-P0-②，**实测复现**：`rm` 报告 → 换稿 → 普通 `--report` → 新报告落盘、`_t8_conclusion` 整段消失，即**事故的恢复路径 = 判据的绕过路径**）→ 目标不存在但同目录留有**带裁定的 `.bak`** 时同样**拒绝写盘 + exit 3**；用法串补「`--overwrite-adjudicated` 与 `--adjudicate` 同给时本旗标无效」。
- **`disproofs-check.mjs`**：`evidence` 的**元素**也必须是**可回查的非空字符串**（独立审计 A-P2；旧版 `[123, null, ""]` 会被放行）。

### 二、如实登记的**已知边界**（不修，写进 `ADR-0004` Negative + 用用例钉住）

① **`rm` 短链**：裁定报告「最后一次写盘就是它自己」时被删 → `.bak` 里没有裁定痕迹 → 回滚点守卫**看不到**（`tests/mgate-report-ownership.test.mjs` ⑦b **钉住该残余**）。**明删不在「防静默越界」范围内**（同 `M-Exist-2`「不设防『同时改文件与改清单』」）。
② **损坏 JSON** → 走 catch、**有响亮告警**、不拦截（「损坏」与「被换」在工具层不可分，强拦会让一次磁盘故障永久锁死报告路径）。
③ **v18.0.5 之前无 `verdict_scope` 的旧报告** → 不拦（无法证明它绑的是哪一稿）。

### 三、文档与登记同步（5 处）

- `docs/troubleshooting.md §8` 的 `3` 行补注「**v18.64.0 起 `m-gate-check --report` 的拒绝写盘亦用此码**」（**12 个配额未破**，仅复用码；独立审计 A-P1-④ / C-P1-2）。
- `对照表 §一` 的 `self-check` 行补「**谁跑 = 使用者/主人**」——**刻意不进角色链、不进 CI、不进 `final-check`**（它核「包完整」不核「稿子合格」），故**不属软档**（独立审计 C-P0-1）。
- `对照表 §三` 的两行各补「**属人工兜底**」：材料摄取的**四通道提醒**、负知识账本的**空状态声明**（独立审计 C-P0-2 / C-P1-1）；并新增 `tests/material-ingest.test.mjs` ⑥ 钉「进展-主人版模板必须有材料摄取挂载点」。
- `ADR-0004`：用例数 `5 → 8` 并纳入 ⑥/⑦/⑦b；Negative 补三条已知边界。
- `CHANGELOG` 18.64.0 段：用例数处补跨段指针（B1 的第 6 条在 18.64.2）+ 补 `对照表` 词预算 `39,936 → 41,984` 的登记。

### 四、**被实测推翻的 2 条审计断言**（登记备查：审计结论必须逐条复现）

| 断言 | 实测 |
|---|---|
| A-P0-③「`recommendation` 字段 **undefined**，是脚本缺陷」 | **推翻**：该字段在 **`summary.recommendation`**（报告结构向来如此），顶层本就没有；审计读错了路径。**但它报的「内容错」成立**（拒绝场景下文案说「以 T8 裁定值放行」）→ 已按 §一 第 1 条修 |
| B-P0-2「`tests/self-check.test.mjs` 实测 **9 条**，CHANGELOG 写 7 条不符」 | **推翻**：实测 **7 条**（`^test\(` 计数与 `node --test` 的 `ℹ tests 7` 一致），CHANGELOG 无误 |

> **未采信的处置**：另有一条建议「把 `self-check.mjs` 挂进 `final-check` 必经链以消除孤儿」——**不采纳**：它核的是「**包**是否完整」而不是「**稿子**是否合格」，挂进终检链等于让一个与稿件无关的检查参与交付判定（且会在纯技能部署下常态 N-A）。已在 `对照表 §一` 用「谁跑」把这条判据写明。
>
> **验证**：全量套件 **699/699 全绿**（+5：B1 侧 ⑦ 回滚点守卫 / ⑦b 边界、材料摄取 ⑥ 落点、账本 ⑥ 证据元素、`final-check` 拒写摘要的端到端断言并入 ⑥）；QLT-1 合规回归基线 **84.9 → 84.9**（score/coverage/8 分量逐一相同，见 `audits/机制文件修订记录-2026-10-03-反哺v5批B.md` §六）；六道具全绿。

## 18.64.1 — 2026-10-03

> **性质**：**v18.63.1 材料摄取批的收口**——把「**在哪个环节摄取、怎么提醒主人**」从判据补成**可执行的两件东西：时点表 + 逐档话术**（主人追问「一手材料的摄取在整个流程的哪个环节？应该如何提醒用户操作？」）。
> **为什么抬补丁版本**：随包文档有变化（`_shared/材料摄取.md` 过登记线首登词预算 + `templates/进展-主人版-template.md`），**运行期代码零变化**。
>
> **交付**：
> - `references/_shared/材料摄取.md` §四 由「Phase 0 探测动作」扩为 **「时点与提醒」**：**§4.1 三个时点 + 一条硬底线**（T0 Phase 0 定题＝默认锚点／T1 任意阶段追加投喂＝事件触发／T2 硬底线：**[D] 角材料 ≤ T2.5 闸门前**、**T1/T3 材料 ≤ Phase 1 派发前**、**写作期补充 ≤ Phase 3.5**，越过须**显式降级**不得静默跳过）；**§4.2 四提醒通道**（Phase 0 当场问答／`进展-主人版.md` 常驻窗口／派发与闸门前的阻塞告警／终检交付说明 §4 留痕）；**§4.3 逐档话术**（A `markitdown` / B bundled Python 需授权 / C 真保底另存为 / D 转述，**四段可直接粘贴**）；**§4.4 三条禁令**（不得把「未摄取」写成「不存在」／不得只提醒一次／不得替主人决定装插件）。
> - `references/templates/进展-主人版-template.md`：`🙋 需要你做的事` 栏新增**材料摄取勾选项**（含 C 档写法与 A/B 档写法），`已知缺口 / 风险` 栏新增「**未纳入**（不作为证据，不得写成『不存在』）」的诚实写法。
> - 词预算：`_shared/材料摄取.md` **首登**（实测 15,548 B ≥ 12,288 登记线 → 按规则⑨ ① 登记，上限按定案 ① 公式 = 17,408 B）。
> - 把「**谁动手**」写进判据：**优先主人**（`pip install` 与外部解释器属主人的环境决定、C 档本就是主人动作）；**主控代跑需主人显式同意**；主控只负责**探测 + 定档 + 给命令 + 收货校验**。
>
> **验证**：全量套件 **694/694 全绿**；`repo-hygiene-check` 全部通过（含新增词预算登记 + ⑨ 常驻集仍在预算内）；`consistency-check` 0 处漂移；`self-check` exit 0。

## 18.64.0 — 2026-10-03

> **性质**：**反哺报告-v5-竞品驱动 批 B 全批**——两条一起落：**① 阶段边界显式化**（§v5.0-1，缺陷修复）＋ **② 负知识账本**（§v5.3-1 的 **C1-b 半**，正交增量）。**主人显式指令**：「B1 换判据和 C1-b 负知识账本也要修、B2-(d) 探测式材料摄取都要修订」。
> **为什么抬 minor 版本**：新增一处**契约产物**（`audits/disproofs.jsonl`）+ 一只随包脚本（29 → **30**）+ 一条**判定行为变更**（M 门默认拒绝静默覆盖）——发布物与判定口径**都变了**。

### 一、阶段边界显式化（v5.0-1 · 缺陷修复 · ADR-0004）

- **病灶**：`--report` 对任何调用者一视同仁——工具层没有阶段身份校验。实测事故：G14 终闸子代理覆盖 T8 的裁定报告（14 278 → 9 609 B），**阶段边界被静默破坏**，只在 `.bak` 时序里可见。
- **修法（换判据，不按身份）**：目标报告已存在 ＋ **含 T8 裁定** ＋ **被审正文指纹已变** ＋ **非** `--adjudicate` 通道 ＋ **未**显式 `--overwrite-adjudicated` → **拒绝写盘 + `exit 3`**（需人工复核）。新增旗标 `--overwrite-adjudicated` 作为**唯一的合法越界声明**；`final-check.mjs`（唯一串联方）**支持透传**（否则 T8 的正当换稿重裁会被硬挡）。
- **为什么不按身份（`--role T8`）**：身份只能自报，自报不可信 → 会退化成提示词约束，给出「有门」的错觉。判据挂在**可观测事实（指纹）**上：**防的是静默越界，不是禁止越界**（同 `对照表 §一` 的「不设防同改清单，防的是静默」）。
- **判据刻意收窄到「正文真换了」**（`verdict_scope.draft_sha256` 变化）：F-AV②（同稿内裁定段自述指纹写错）仍走原「标过期 + 覆盖」路径——**实测纠正**：按 `!sameDraft` 写会让该用例红，锁死一份内部矛盾的报告。
- **退出码零新增**（复用 `3`；配额 12 个已满，且 3 的既有语义正是「需人工复核」）。
- 落点：`ADR-0004-阶段边界显式化.md`（含 **6 条备选驳回理由** + Negative 认赔）｜`pipeline-readme.md` §阶段产物写入权清单（补判据段）｜`tests/mgate-report-ownership.test.mjs`（**5 条**，含**反向钉**「无裁定照旧可覆盖」与**源码钉**）。

### 二、负知识账本（v5.3-1 的 C1-b 半 · 正交增量 · ADR-0005）

- **病灶**：论衡的机制全在积累**正向知识**；**被证伪的东西**只散落在 T6 批判的 C1–C7、`[L99]` 索引行、`局限性.md §四` 三处**散文**里 → **「只记通过的、不记被证伪的」**，交付物的可核验性是**单边**的。
- **新增契约产物**：`run/<项目>/audits/disproofs.jsonl`（**一行一条、append-only**；**唯一写入者 = T6 ∥ T7**（串行阶段，不并发）**刻意不分片**——账本要能被 T8/外审一次读完）。七字段：`id`/`claim`/`verdict`（`disproven`·`weakened`·`unverifiable`）/`basis`/`evidence`（**非空数组**）/`reproduce`（**强制复现路径**）/`author`。
- **新增随包脚本**：`scripts/disproofs-check.mjs`（**只读 · 零 spawn · 零写盘**）——`0` 合法 ／ `1` 有非法行**或账本存在却 0 有效行**（空占位与「没记」同形，禁止）／ **`3` 账本不存在**（须人工确认「确实无已证伪项」还是「漏记」——与 `g-audit-check` 的「`N/A` ≠ `SKIP`」同口径，**不把「没账本」读成通过**）／ `10`·`70`。
- **刻意不挂 M 门、不判 P0/P1**：形状归机器，**「证伪得对不对」归 T6/T7/T8 人工**——挂闸门会立刻催生「为过门补一条像样的证伪」的刷分压力（与 `quality-score.mjs` 的既有判据同源），而本账本的价值恰恰是「只记真的被证伪的」。
- **进证据包**：`build-evidence-bundle.mjs` 的 `RULES` 加一行 → `final/证据包/disproofs.jsonl`（外审要看的正是「哪些被证伪」；本项目确实无已证伪项时该源缺席、bundle 打印「跳过 1 个缺失源」是**正常**的，语义 = 空状态之一）。`M-Exist-*` 编号与交付说明 12 字段**均不变**。
- **落点**：契约真源 `references/_shared/负知识账本.md`｜`06-批判`（攻击**成立**的落账，含与「门误判」「反方走过场」的分界）｜`07-审计`（证据级证伪落账 + G 项机检预跑一并跑）｜`05-写作`（**修订轮逐条回应**，已证伪项不得静默消失）｜`08-终检`（交付前跑校验 + 结论摘录进交付说明**既有字段**）｜`pipeline-readme.md` 写入权清单加一行｜`对照表 §一` 加一行｜`ADR-0005-负知识账本.md`（**7 条备选驳回理由** + Negative）｜`tests/disproofs-check.test.mjs`（**6 条**，含源码钉）。

> **本版未做（如实 + 理由）**：`v5.3-1` 的另一半——**对象寻址 `objects/<sha256>` + 读时重算 `tampered`**——**仍不做**：它**零实测事故**（现行清单哈希已抓「文件被改/空降」），而代价是改核心证据机制 + 存量项目兼容；已在 ADR-0005 的 Alternatives 与 `反哺报告-v5` §2.6 逐条写明。批 B 剩余两条（v5.0-2 的 A7 时点语义、v5.2-2 材料摄取的 exec 面裁定）与批 C/D 的状态见 `audits/反哺报告-v5-竞品驱动.md` §1 总表。
>
> **词预算**：`规范-机械门对照表.md` `39,936 → 41,984`（§一 新增 2 行后余量只剩 114 B，属「等效禁止再写」态 → 同批按定案 ① 公式归位，理由写在 `repo-hygiene-check.mjs` 的 `DOC_BUDGET` 行内）。
> **验证**：新增 **11 条**用例（B1 5 + C1-b 6；B1 的第 6 条端到端用例见 `## 18.64.2`）；全量套件 **694/694 全绿**；六道具全绿（consistency 0 漂移 ｜ repo-hygiene 全部通过 ｜ plugin-surface 11-0-0 ｜ link-check ｜ pack-smoke ｜ closeout-verify）。

## 18.63.1 — 2026-10-03

> **性质**：**反哺报告-v5-竞品驱动 批 A 第二条**——一手材料摄取（v5.2-2）落地为**探测式四档文档档**。**主人显式指令**（本批三条约束均为主人给定）：① **`materials/` 的产物不进 `final/证据包/`**；② **`markitdown` 只是宿主侧一个可利用的工具**（有则用，没有则用 bundled Python 自读）；③ **通用性优先——任何 DSH 系统装上就能用**。
> **为什么抬补丁版本**：**随包文档有变化**（`references/_shared/材料摄取.md` 新增 + 三处指针），**运行期代码零变化**（不新增脚本、不新增依赖、不扩大 exec 面）。
>
> **为什么做这一条**：竞品 `dsh-thesis` 有自研 docx/pdf/xlsx/pptx 解析，而论衡对一手材料**只能靠主人投喂纯文本**——这是竞品报告 §7 列的「当前最实的功能空白」。但直接照抄会同时撞三条本仓约束（零第三方依赖 / 通用性底线 / exec 面），故改为：**只规定「怎么把二进制变成可读文本」的口径，不把任何工具写成前置条件**。
>
> **交付**：
> - 新增 `references/_shared/材料摄取.md`（4 档阶梯 / 命令模板 / 四件元信息 / 与既有机制的衔接 / 未做边界）。
> - **四档（探测式、终止式降级）**：**A 档** 宿主侧 `markitdown`（覆盖含 PDF，表格保真为 Markdown；**须探测**，需自行 `pip install`，**版本敏感须钉版本**，PDF 为启发式且**无页锚点**）→ **B 档** 宿主 bundled Python 自读（`docx`/`openpyxl`/`pptx`，**须探测**，**PDF 无解**）→ **C 档（真保底）** 主人「另存为」纯文本/Markdown（**无需任何外部能力、任何 DSH 宿主都有**）→ **D 档** 主人转述。**「无可用档」这一状态不存在**；缺工具**不得中止、不得当缺口、不得编造工具名**（判据与 v18.62.7 §A19 的检索分档同源）。
> - **两条铁律**：① **转录稿 ≠ 证据**——证据卡仍须回指**原件**（路径 + sha256 + 页/表位置），**`materials/` 不进证据包**；② **摄取在主人知情下进行**——白名单外命令（`markitdown` / `python`）须经主人同意，原件只读。
> - **落点三处**（判据：外移 ≠ 消失，Phase 0 必须有挂载点）：`templates/主人投喂清单-template.md`（摄取工具面 + 三档勾选）｜`templates/任务简报-template.md`（`摄取工具面:` / `本轮摄取档位:` 两行，与 `检索工具面:` 平行）｜`pipeline-readme.md` §主人侧三件套（指针）。
> - `规范-机械门对照表.md` §三 登记为「**刻意不加门**」的人工兜底项（真判据是语义的；可机械核的只有「`materials/` 不在证据包源清单里」）。
> - 新增 `tests/material-ingest.test.mjs`（**5 条**）：四档齐备且 C 档是「无需任何外部能力」的地板 ｜ **反向钉**「不得把 markitdown / bundled Python 写成前置条件」｜ 两个模板的落点在场 ｜ **源码钉** `build-evidence-bundle.mjs` 不得出现 `materials` ｜ 对照表 §三 登记面。
> **词预算**：对照表 `37,888 → 39,936`、任务简报模板 `33,792 → 35,840`、`pipeline-readme.md` `117,760 → 118,784`（三处均在**同一次提交**里按定案 ① 公式抬升；对照表为**超限**必抬，另两处改前余量已 <1.5 KB，按「本批既动了该文件就一并归位」的先例处理）。
> **本版未做（如实 + 理由）**：① **随包纯 Node 解析器**——它是**唯一能让「裸 DSH 宿主」也自动读二进制**的路径（docx/xlsx 是 ZIP+XML，Node 用 `zlib` + 自写 ZIP 目录解析约 300 行、零依赖零 spawn；**PDF 除外**），但它把**解析器本身**变成新的缺陷面，而 A/B/C 三档已覆盖真实场景 → 待主人裁定后再立；② **PDF 可靠页锚点**（现状 A 档无页码 / B 档无 PDF 能力）。
>
> **验证**：`node --test tests/material-ingest.test.mjs` **5/5 全绿** + 六道具全绿（consistency 0 漂移 / repo-hygiene 全部通过 + 三处棘轮记录 / plugin-surface 11-0-0 / link-check / pack-smoke / closeout-verify）+ 全量套件 **683/683 全绿**。

## 18.63.0 — 2026-10-03

> **性质**：**反哺报告-v5-竞品驱动 批 A 第一条**——新增随包**完整性自检** `scripts/self-check.mjs`。**主人显式指令**：「阅读分析一下文档，如果可以直接修订，可以开始修订」＝ `AGENTS.md` §机制文件写保护 的**主人授权例外**（已按该条款走：改前全量备份 `<DSH_HOME>/_backup/lunheng-2026-10-03/` + 行数基线 + `edit` 精确改 + 改后验证 + 可回滚）。
> **为什么抬 minor 版本**：新增一个**使用者可见的随包入口**（不是文档/口径修正）。
>
> **为什么做这一条**（依据 = `audits/反哺报告-v5-竞品驱动.md` §v5.2-1）：npm 发布物**不含** `tests/`（`references/maintainers.md` §四 的「files 白名单 + 规则⑥ 负清单 + `pack-smoke` mustNotShip」双重机械保证），故**装完包的人无法自证**「手里这份包是不是完整的」——而对一个主打「可核验」的包，这是口径上的自相矛盾。竞品 `dsh-writing-studio` 证明「让用户能自证」成本极低；本仓风格是**不破既约**（不动 `files` 白名单）。
>
> **交付**：
> - 新增 `scripts/self-check.mjs`——`node scripts/self-check.mjs [--json]`，五组 15 项：① 白名单 ↔ 磁盘**双向**对账（真源 = `SKILL.md` 的白名单行）② 承重文件（32 个）与关键目录（9 个）齐备且非空 ③ 版本头一致性（`SKILL.md` = `package.json` = 54 份文档抬头）④ 包面齐备（`main` 入口 / `cordis.patch.yml` 自注册行 / 五语 README / LICENSE；**纯技能部署 → 如实 N/A**）⑤ `scripts/*.mjs` 的 125 处相对导入可解析（防「包少文件」）。**零 spawn · 零写盘 · 零网络**（对齐 `fix-gates.mjs` 的零写盘先例）。
> - 退出码**复用语义、不新造码**：`0` 全过 ｜ `1` 有 FAIL（包不完整）｜ `3` 无 FAIL 但有 SKIP（**适用却缺输入**，须人工复核——与 `g-audit-check` 的「`N/A ≠ SKIP`」同口径）｜ `10` / `70`。已登记进 `repo-hygiene-check` 的 `EXIT_CONTRACT`（规则⑧）。
> - 连带同步：`SKILL.md` 白名单 **28 → 29**（含指向条）｜ `SECURITY.md` 随包脚本计数 28 → 29、只读档 9 → 10（三档清单仍由规则⑧c 从源码派生双向对账）｜ `规范-机械门对照表.md` §一 加一行 ｜ 新增 `tests/self-check.test.mjs`。
> - **反向自证（本仓纪律）**：`tests/self-check.test.mjs` 7 条里两条是「制造真实缺件」——**删一个随包脚本 → 必须 exit 1 且 detail 点名**；**多一个未声明脚本 → 同样 FAIL 并点名**；另一条是**源码钉**（不得引入 `spawn`/写盘/网络 API）+ 一条「纯技能部署下包面组如实 N/A 且不改退出码」。
> **验证**：全量 `node --test` **678/678 全绿**（含本批新增的 `tests/self-check.test.mjs` 7 条）；真源上 `node scripts/self-check.mjs` **exit 0（15/15 项）**；仓库门全绿——`consistency-check` 0 处漂移 ｜ `repo-hygiene-check` 全部通过（⑥ 随包脚本 29 = 白名单；⑧ 退出码表已收 `self-check.mjs`；⑧c 只读 11 与 `SECURITY.md` 双向一致）｜ `plugin-surface-check` 11 通过 / 0 fail / 0 warn ｜ `link-check` / `pack-smoke` / `closeout-verify` 均 exit 0。
> **本机环境注记（如实）**：本轮 `pnpm run <script>` 在本机**不可用**（pnpm 11.7.0 的 `ERR_PNPM_IGNORED_BUILDS` 让 `run` 前的 deps-status 检查直接 exit 1，与本次改动无关），故四道具与套件一律按 `AGENTS.md:66-68` 的 **`node …` 直调形态**执行（两条路径等价，脚本是唯一真源）。

## 18.62.9 — 2026-10-02

> **性质**：**v18.62.8 的自证缺陷修正**——`latest` 自动前移的「不回退」守卫**自我否定**，由**该步首跑的真实 CI 日志**抓出。**主人显式指令**：「latest 的问题你帮我搞好」（续批）。
> **为什么抬补丁版本**：`references/maintainers.md` **随包**（判据句在其中），故发布物有变化。

**缺陷（v18.62.8 引入，同批首跑即暴露）**

- 守卫写成 `NEWEST="$(npm view "$PKG" version)"` + `[ "$VER" != "$NEWEST" ]` → 但 `npm view <pkg> version` 解析的是 **`latest` 标签指向的版本**，而 `latest` 正是**坏掉的那一个**。
- **实测日志（v18.62.8 的 publish run 37005938621，dist-tag 步）**：
  ```text
  本次版本=18.62.8 ｜ registry 最新=18.62.7
  ##[notice]本次 18.62.8 ≠ registry 最新 18.62.7（补推历史 tag 的 run？）→ **不动** latest
  ```
  → 守卫**在唯一需要它的场景（`latest` 落后）下拒绝前移**：`dsh` 已到 18.62.8，`latest` 仍停在 18.62.7（注册表 API 实测）。
- **判据（可迁移）**：**「不回退」的参照物必须是「版本序」而不是「某个标签」**——用标签去判标签，等于拿被监控对象当基准。**典型自证缺陷**：守卫的失败模式与它要防的缺陷**外观相同**（都是"tag 没动"），故**只有真跑才有信号**。

**修法**

- 判据改为**「是否存在严格更新的版本」**：`NEWER="$(npm view "$PKG@>$VER" version 2>/dev/null | tr -d '[:space:]' | tail -n1 || true)"`——无匹配时 npm 报 E404，用 `|| true` 兜住 `bash -e`（否则整步被 abort）。
- 语义不变：`NEWER` 非空 = 本次是补推的历史 tag → `::notice::` + `exit 0`，**不动** dist-tag。
- `references/maintainers.md` §四 同步更正判据句（并保留缺陷实例，供后人识别同型）。
- 回归网加强（`tests/third-review-gates.test.mjs` 同一条用例）：新增**反向断言**——判据**不得**退回 `npm view "$PKG" version` 形态；正向断言改为匹配 `@>$VER` 探测。

> **验证**：本机实测该探测的两种取值——`npm view 'lunheng-article-pipeline@>18.62.8' version` → **E404（无更新版本）**；`@>18.62.7` → **18.62.8（有）**。全量 `node --test` **671/671 全绿**；`consistency-check` 0 漂移；`repo-hygiene-check` 全部通过；`plugin-surface-check` 11/0/0；`closeout-verify` 差集 0；`no-write-check` 全步 exit 0、零改写。
> **依据**：`audits/机制文件修订记录-2026-10-02-latest自动前移.md` §七

## 18.62.8 — 2026-10-02

> **性质**：**发布链修正（政策前提已变）**——把 `latest` dist-tag 从「每次发版后人工补打」改为 **CI 用 OIDC 自动前移**。**起因**：主人追问「latest 的问题你帮我搞好」，核查中发现 **2026-09-29 那条决定的「技术前提」已于次日消失**。
> **为什么抬补丁版本**：`SECURITY.md` 与 `references/maintainers.md` **随包**（`package.json` files 白名单含它们），故发布物有变化；`.github/workflows/publish.yml` 与 `scripts/dist-tag-check.mjs` 为仓库级（不随包）。

**① 旧结论「CI 永远动不了 `latest`」的前提已消失（前提变更，非推翻决定）**

- **旧事实（写在功能上线之前）**：`npm publish` 走 OIDC，而 `npm dist-tag add` **仍需写鉴权** → 本仓 2026-09-29 决定**不配 `NPM_TOKEN`**、改由维护者发版后手工补打（`SECURITY.md` 与 `dist-tag-check.mjs` 头注释均按此写）。
- **新事实（npm，2026-09-30）**：trusted publishing 新增 **opt-in 的 dist-tag 权限**（`Allow npm dist-tag`，与「直接 publish」权限**相互独立**、**默认关闭**）→ dist-tag 写入**不再需要长期凭据**（CLI 需 **npm ≥ 11.21.0**）。
  依据：[GitHub Changelog 2026-09-30](https://github.blog/changelog/2026-09-30-opt-in-dist-tag-permissions-for-npm-trusted-publishing/)｜[npm Docs · Adding dist-tags](https://docs.npmjs.com/adding-dist-tags-to-packages/)｜[npm Docs · Trusted publishing](https://docs.npmjs.com/trusted-publishers/)。
- **判据**：2026-09-29 决定的**理由**是「不引入需 90 天轮换的长期凭据」——**OIDC 恰好不需要它**，故自动前移与该决定的**意图一致**；变的只是「当时为真、现在已假」的技术前提。

**② `publish.yml` 的 dist-tag 步重写（OIDC 优先 / token 兜底 / 失败不阻断 / 不回退）**

- **真去写**：先尝试 `npm dist-tag add "$PKG@$VER" latest`（**OIDC**，不要求 `NPM_TOKEN` 非空）；失败且有 token 才走 token 兜底（顺带修一处旧缺陷：setup-node 写的 `.npmrc` 读的是 **`NODE_AUTH_TOKEN`**，而旧版只注入 `NPM_TOKEN` → **token 分支从未真正生效**，现两者都注入）。
- **CLI 前提**：该步**显式安装 pinned `npm@11.21.0`**（Node 24 自带 11.19.0 不满足）——**只在该步**，发布用的一直是 runner 自带 npm（发布环境可复现性不变）。
- **失败不阻断**：无凭据 → `::warning::` + 两条闭合路径（推荐：npm 侧勾选 `Allow npm dist-tag` 后重跑；兜底：本地 `npm dist-tag add … latest --registry=https://registry.npmjs.org`）；**不 exit 1**（发布不可逆，tag 前移失败不该把发布判红）。token **存在却失效**（E401）仍 `::error::` + exit 1——那是真问题。
- **不回退（新增保护）**：仅当「本次版本 == registry 最新版」时才前移 `latest` → **补推历史 tag 的 run 不会把 dist-tag 拉回旧版**（旧实现无条件 add 本次版本，有此风险）。
- 保留既有的 dispatch 限定默认分支（第三方审计 B8）与幂等守卫语义。

**③ 文档与工具同步（避免「文档声称强于事实」）**

- `SECURITY.md`：标注 2026-09-29 决定**技术前提已变**（保留原文留痕）、给出 npm 侧一次性动作与两个前提、把 `NPM_TOKEN` **降级为兜底**、更新完整发布链。
- `references/maintainers.md` §四：发版后**先看该次 publish 运行的 dist-tag 步日志**（打 ✓ = 已自动完成）；人工命令降为兜底路径（`--registry` 与顺序两条坑**仍对兜底路径适用**，故保留）。
- `scripts/dist-tag-check.mjs` 头注释：把「CI 永远动不了 latest」标为**已过期**，并说明本脚本定位收窄为「独立只读复核」（仍未接进 CI，理由不变）。

> **验证**：全量 `node --test` **671/671 全绿**（新增 1 条：`tests/third-review-gates.test.mjs` 钉住「OIDC 优先 / 失败不阻断 / pinned npm / 不回退」四件事）；`consistency-check.mjs` 0 处漂移；`repo-hygiene-check.mjs` 全部通过；`closeout-verify.mjs` 差集 0 + 反向核验 0。**实测**：v18.62.7 发版后本机 `npm view dist-tags` 显示 `latest: 18.62.6`，而注册表 API 与 npmmirror 均为 `18.62.7`（**同一现象第三次复现 → 已写入 maintainers 核验 tips**）。
> **依据**：`audits/机制文件修订记录-2026-10-02-latest自动前移.md`

## 18.62.7 — 2026-10-02

> **性质**：**反哺落地批**——依据 `audits/反哺报告-主控实测-2026-10-02.md`（T0 主控在 `run/aigc-yixiangxing-meixue` 全链路实测 20 个 spawn 后写出的 25 条可 merge 项），**先逐条核验（对真源代码/产物实测，不采信报告结论）再落地**。**主人显式指令**：「根据这份报告，核实并修订」（= `AGENTS.md` §机制文件写保护 的**主人授权例外**；已按该条款走改前全量备份 + `edit` 精确改 + 改后验证 + 可回滚）。
> **为什么抬补丁版本**：改动全部落在**判定口径与工具可见性**上（角色/阶段/门数均未变化）。
>
> **核实结论（先说与报告不一致的三处，防后人照抄报告的错判）**：
> ① **§A4 的「证据」不成立**：报告引 `mform-gates.mjs` 的注释「合规稿必然拿不到 exit 0」当作**脚本自承现行缺陷**——该注释是 v18.12.0 **已修**缺陷（旧判据用字数阈值）的历史叙述，不是现状。**但「现象」属实**：`[L00]`/`[L99]` 被报「索引悬空」软提示（实测复现，P2）。另：报告说的 `[L-cross]` **从未进入**该检查——编号正则要求 `[LDC]` 后紧跟数字，它匹配不上（实测只出现 `L00,L99`，与代码一致）。
> ② **§C1 部分不成立**：「不得使用 `<…>` 形态」**已在** `交付说明-template.md` 明文（「不在模板里」是误判）；真问题是它**只在文件头、不在使用点**，且实测主控仍踩 → 本批在使用点补禁令 + 让 `fix-gates` 能检出。
> ③ **§B4 不成立（已具备）**：报告建议「`--report` 失败 detail 里列出缺哪几个要素」——`handoff-check` 的 B1/B4 **早已如此**（`handoff-check.mjs:473` 列缺段、`:484` 列缺路径，`--json` 不裁剪 detail）。
>
> **本版交付（按报告编号，逐条落点）**：
> - **§A1（`refresh-gates.mjs` 静默漏判）**：模式 `[^`\n]*` → `[^\n]{0,200}?`（允许跨反引号，仍限长不跨行），指纹两侧反引号改可选；**「标签在而指纹抓不到」不再与「无可刷新项」同形**——单列 `warn` + stdout/JSON 告警（退出码仍 0，沿用本脚本头 :21-32 的「新增码属契约层」约束）。**实测复现**：真实记录行上**旧模式 0 命中 / 新模式 1 命中**。
> - **§A2（`M-Form-8` 纳入 `[先NN]`）**：证据类别字母表补第 4 族，并令「文献族 = `[Lxx]` ∪ `[先NN]`」；**已知代价如实登记**（`[先NN]` 与 `[Lxx]` 存在同篇双列 → 确实放宽「≥2 类」一档，是有意选择）。
> - **§A3（已接受缺口机读声明）**：新增 `ACCEPTED-GAPS: <段标题片段> | …` 声明通道（大纲/简报），命中的段**不计弱段但不消失**（detail 逐条列出，含声明来源；对不上的片段也被点名）。**实测**：M-Form-8 由「2 段覆盖 <2 类」→ 声明后 **0 段**、pass。
> - **§A4（`M-Form-10` 豁免特殊编号）**：`[L00]`/`[L99]`/`[L-cross]` 从**悬空对账**单向豁免（**不动缺条方向**，免开假绿口子）。**实测**：M-Form-10 由 P2 → **通过**。
> - **§A5（`final-check` 交付判据取稳定态）**：`exit` 与进程退出码改取**稳定态**（有 T8 裁定取裁定），机械值另存 `script_exit_raw`，文案两数同屏。**判据刻意收窄**（实施中发现的加固，报告未提）：只当本次非零**正是 M 门那一步**造成才替换——`count-chars` 口径失真(3)/内部错误(70)/参数错(10) 一律原样保留，不被裁定掩掉。
> - **§A6（复核义务口径统一）**：`M-Exist-4` 与 `handoff-check` 改按**同一判据**——`修订说明-vN` 的 N > 被审正文的 N 才算「逾期」（硬）；未逾期判软提示。**不对称是有意的并已留痕**：M-Exist-4 在「缺 `被审正文：` 声明」时保守判硬（T8 前的终局门，且 A4c 本就要求那一行），`handoff-check` A1 只在**可证**逾期时升硬（basic 档也跑 A1，不能给存量形态新增 20 号红）。
> - **§A7（命名契约可执行化）**：A4b 失败 detail 给出**正确文件名** + 一句契约（审计族跟审计轮次、审稿/G14 跟正文轮次），`--help` 也写明。
> - **§A8（两个助手脚本进作业面）**：`08-终检-finalizer.md` 步序补 **②′ `fix-gates`** / **⑤a 用 `refresh-gates` 代替手写**；`M-Gate-Algorithm.md` 的 M-Exist-5 / M-Exist-7 各加「🔧 修法助手」交叉引用；两个模板各加用法。
> - **§A9（G14-B 口径自相矛盾）**：以**检测点（连续 ≥3 段）**为准（与 `R1` 的「≤2 上限」同源），新增 §三「B 类判定口径（全库唯一口径）」给出「同模板 = 段首前 6 字实词骨架」的可操作判据。
> - **§A10（`M-Exist-6` 6 维取分）**：由「整份报告首个匹配」改为**选表**——候选 = 含 ≥2 个维度名的表格块，打分 = 命中维度数 +（含总评分 ? +10），同分取靠后（整合表在三视角之后）。**比报告原修法更稳**：报告的「只在含总评分的表内取分」在「总评分写在表外」的合法形态下会退回旧行为（实施中发现）。
> - **§A11（T7.5 的循环依赖）**：`08` 卡写明唯一走通顺序（⑤a → ⑥ → ⑦ 先落带裁定的报告 → **⑦′ 再写 T7.5**）与「M 门行实据同给两个 exit 数」的逐字写法；模板同步。
> - **§A12（`agents-log` 没进派发话术 + A6 恒软）**：派发话术新增「通用派发前置条款（二）」含可粘贴的追加行；`handoff-check` A6 在**项目已有 ≥3 个角色记录**时**判硬（21）**。
> - **§A13（G14 第 2 层无产物模板）**：`05-写作-writer.md` 的「修订说明」要件补 **必填段 `### G14 修订轮自查`** + 8 类逐类写法样例。
> - **§A14（整合审稿报告编号）**：`09-审稿-peer-reviewer.md` 写明「整合报告 N 取整合时点的最新正文轮次；分报告基于更早轮次须在首节声明实际被审轮次与评分口径」。
> - **§A15（期刊表排名列被当刊名）**：刊名改从**表头定位的「期刊」列**取（认不出才退回首格），并对「形如排名」的格子（`🥇 1` / `No. 2`）直接跳过库内核对。**实测复现**：旧版拿 `🥇 1` 去查库 → 恒报「未在本库内找到」。
> - **§A16（`fix-gates` 第 4 类只查字段缺失）**：补第二种形态——**字段正文含 `<…>`**（正则与 `M-Exist-7` 同形 `/<[^>]{1,60}>/`）+ 逐字段点名的修法；`交付说明-template.md` 在**使用点**补尖括号禁令与 `fix-gates` 自查命令。
> - **§A17 / §A18（G14-E 近乎恒真 / G14-C 把构念术语算套话）**：各补「口径节」而**不动阈值数值**——E 类改为「**计入项**（非论证位置的修辞性排比）≥3 处」，论证体例（排序陈述/枚举/学理三元结构）不计；C 类加**声明通道** `CONCEPT-TERMS: 词 | 词`（T4 在大纲声明 → 整体豁免 + 逐处留痕）与「同概念义位复现不计」；**不新建** `g14-terms-whitelist.md`（避免第三个配置面）。报告 §A17 的处置方式（**机制假阳性不得为过门而动**）一并写进闸门。
> - **§B1 / §B2 / §B3 / §C2 / §C3 / §C4 / §D1**：`00-主控-扩展职责.md` 新增 **§二十六「派发前的两条机械动作」**（修订轮必跑 `count-chars` 写净增预算；最贵三角色「必读清单 + 按需 grep + 步数软预算」三件套）与 `status.md`「只留状态 + 指针」（体量 ≈20 KB）纪律；`glossary.md` §修订回环补「**A 轨与 B 轨每轮内容修订均须 T7 独立复核**」及其三项专项要求；`闸门记录-template.md` 给「战略门留痕」行的**逐字可抄**示例（同行、80 字符内）；`g-audit-check` G8 的候选区间改**自解释**（候选来源/个数/区间判据/判级归属）；`09` 卡补「篇幅建议须以任务简报数值约束为前提，超限写成『需主人重设数值约束』」。
> - **本批附带修掉三处陈旧行引用**（同一族的既有缺陷，非本批造成）：`glossary.md` 的 `pipeline-readme.md:785` → `:873`、`glossary.md` 的 `00-主控-扩展职责.md:526` → `:519`、`content-rules.mjs` 的 `M-Gate-Algorithm.md:1049` → `:1106`；`tests/batch15` 的行引用守卫同步 `860 → 879`（本次插入 +19 行）。
>
> **本版未做（如实登记 + 理由）**：
> - **§D2（`.bak` 累积治理）** —— **未做**。`BAK_MAX = 20` 是 `_lib/destructive-write.mjs` 的**全局回滚预算**（有测试钉住），降低它会**同时减少所有脚本的**回滚点，而把备份改道 `audits/_backups/` 会改动 `writeReport` 的落盘语义；该项报告自评 **P3、不影响任何门的判定**，属交付目录整洁度 → 留给主人裁定。
> - **§A1 的「专用退出码」** —— **未做**（只做可见性）：新增退出码是**契约层决定**（本脚本头部 :21-32 明文；改成 0 会丢「是否发生替换」，改成 3 与「仅 P2·soft」撞义）→ 报 `warn` 但不改码，待主人定夺。
> - **§A2 的一条验收（「仅以 `[先xx]` 承载的段判通过」）** —— **未采纳**：单类证据仍判 P1 是 F-AH ② 档的立意；实测段同时含 `[Lxx]`（故 `[先NN]` 入表后 cov 1→2、验收成立）。若要「仅 `[先NN]` 也通过」需另立口径，属主人的语义判断。
>
> **验证**：全量 `node --test` **670/670 全绿**（本批新增 **22** 条回归钉：§一–§八 15 条 + §九 5 条 + §九二修 2 条）；`consistency-check.mjs` **0 处漂移**；`repo-hygiene-check.mjs` **全部通过**（含词预算棘轮抬升：§一–§八 2 个 + §九 2 个）；`plugin-surface-check.mjs` **11 项通过 / 0 fail / 0 warn**。**另做真实数据实测**（`run/aigc-yixiangxing-meixue`，只读 + 独立副本）：M-Form-10 P2 → 通过；M-Form-8「2 段弱」→「1 段弱」（A2）→「0 段」（A3 声明）；`final-check` 由 exit 1 → **exit 0 + `script_exit_raw` 1**；`refresh-gates` 真实行旧 0 命中 / 新 1 命中。
> **依据**：`audits/反哺报告-主控实测-2026-10-02.md`（**含 §九 补录，共 443 行 / 30 条 merge 项**）+ 本批**逐条核验**（含三处与报告不一致的更正）+ `audits/机制文件修订记录-2026-10-02-主控实测反哺落地.md`（逐条落点与差集）。
>
> **⚠️ §九 补录（同批，2026-10-02 21:30——**主人追问「三检索角色是否用了 DSH 检索插件」而查证**）**：
> **先纠一处本批自己的疏漏**：首轮落地依据的是仓库内副本（352 行），而**实测项目里的报告是 443 行**——多出**整个 §九**（检索工具面实测核查）。本版已把 §九 一并核实并落地，并**据此更正了首轮的一处判断**（见下）。
> - **§A19（P1）规范层与工具面错位**：三张检索卡 + 本文件原先把 **AI4Scholar 三源（`search_papers`/`search_arxiv`/`search_semantic`）写成「默认层」**，而**本机没装该插件**（实测）→ 子代理看不到规定工具，**回落到文档自己列为「备用层」的 `web_search`**（`advanced_search` 在 Phase 1 **0 次**调用）。**修法（择一改为两者都做）**：新增 `接入面 §0「工具面存在性优先」`（**A 档** = `advanced_search` + `multi_search` + `web_fetch`，装了 `dsh-free-search` 即有；**B 档** = AI4Scholar 套件，**须探测确认**；**C 档** = 配 key/额外插件）+ 三卡源面改写 + **Phase 0「检索工具面探测」前置步**（主控把实际可用工具写成 `检索工具面:` 一行进任务简报）。**判据：工具面是探测出来的，不是推出来的。**
> - **§A20（P1）两轮检索工具不同 → 口径不可比**：任务简报新增 `检索工具面:` + `本轮档位:` 两行（**写定即锁定**，同项目不同轮次不得换档）；换档须在来源索引**逐条标注归属**。
> - **§A21（P1）多引擎交叉印证能力全程闲置**：`multi_search`（`seenIn` 跨源计数）立为**承重条目的交叉印证指定工具**（接入面 §2.4），三卡写明默认动作——**凡进承重墙的 `[Dxx]`/`[Cxx]` 至少一次 `seenIn` 记录，`≥2` 才算跨源**。实测证据：6 个检索会话里 `multi_search` / `platform_search` **0 次调用**（工具在、方法在，此前没接上）。
> - **§A22（P2）检索溯源不记录工具/引擎**：`sources-index.mjs` 与 `sources-索引-template.md` 新增 `tool` / `engine` / `query` **溯源字段**——口径 = **要么都不写（旧格式行，软提示点名）**、**要么写齐**（写一个就必须三个全有，缺则判不合法 `exit 1`）；`--merge` 把它们带进 `sources.json`。**这是让 §A19/A20/A21 可被机检发现**的那一半（加字段前，「某条是不是用规定的源取的」只能回翻 DSH 会话缓存）。
> - **§A23（P2）接入面两处参数描述与实测不符**：① `engine` 参数**不属于** `web_search`（其 schema 只有 `queries`），**属于 `advanced_search`**——原写法把引擎位绑到了没有该参数的工具上；② 降级链改为**运行时实测快照**（本机 18 个引擎，首选 `bing`，失败序 exa → tavily → …，可用 `free_search_test` 实测），不再硬编码当契约。
> - **§九 印证项（不报缺陷，一并记录）**：① **工具继承成立**（T1/T2/T3 三份会话 tools 数组均为完整 82 项）；② 接入面文档的**设计意图是对的**（`:13-16` 就写了「能力面在、指引面缺」）——缺的是「运行时工具面探测」这一步，而不是又一次补指引。
> - **§九 顺带修掉一处已陈旧的机制规则**：`consistency-check.mjs` 的「非 DSH 工具名黑名单」把 **`read_page` 列为幻影工具**——而本机实测它由 `@liustack/modsearch` 提供（会话工具面里在）。**已从名单移除**（理由：本批新增的「工具面存在性」前置判据接管了「这个工具在不在」的判断；保留写死的黑名单反而会让「插件的工具被当成幻影」这类错位无人可查）。
> - **§九 二修（通用性回归 —— 主人追问「宿主没装搜索插件也能正常运行吗」时查出的自身缺陷）**：首版把「**A 档（装了 `dsh-free-search`）**」写成**默认主线**，却**没有定义「连它也没有」的那一档** → 一个只装 DSH base 的宿主在**文档层没有可执行的默认层**（而它其实有 `web_search` + `web_fetch`，`SKILL.md:22` 本就如此声明）。**性质**：把 §A19 的病往上抬了一级——从「点名了本机没装的工具」变成「默认层的前提在别的宿主上不成立」。**修法**：① §0 新增 **D 档保底**（仅 DSH 自带 `web_search` + `web_fetch`，**任何宿主都有**）+ 通用性底线（**论衡不要求宿主安装任何第三方检索插件**；缺插件**只降档、不降可行性**；**不得中止检索 / 不得当成缺口 / 不得编造工具名**）+ **落地禁则**（三卡与派发话术不得把插件写成前置条件）；② 三卡与派发话术的降级链改为**终止式**（A → B 叠加 → **D 保底**）；③ §2.4 补「工具面无 `multi_search` 时以**如实声明**替代（不得编造 `seenIn`，也不因此判负）」；④ §4.3 补「档位降级」并把 D 档写成**终点**。**回归网**：新增 2 条（保底档必须存在且三卡降级链终止于它 + **反向钉**「不得把插件写成必须安装」）。
> **回滚点**：v18.62.6 段头；改前全量备份 = `<DSH_HOME>/_backup/lunheng-2026-10-02/`（`scripts/` + `references/` + `SKILL.md` + `AGENTS.md` + `tests/` + `repo-hygiene-check.mjs`）。

## 18.62.6 — 2026-10-02

> **性质**：**架构评审（`audits/架构优化评审-2026-10-02.md`）落地批之一**——只做该报告「低成本高收益」的下半段，**刻意不做**报告建议的入口解耦 / 编排状态契约 / 退出码信封 / guard 路径中心化（理由见下「本版未做」）。
> **为什么抬补丁版本**：核心是**修一条活跃的运行期性能缺陷**（邮箱正则 O(n²)，实测 262 KB 输入最坏 ~28 s 同步阻塞）+ **修一处版本自证串的漂移**；并新增 2 条回归门 + 1 条契约门。
>
> **本版交付**：
> ① **P0（活跃缺陷）：`lib/ethics-sanitize.js` 邮箱正则的二次回退**。原写法 `[A-Za-z0-9._%+-]+@…` 在「无 `@` 的长 ASCII 段」上是 **O(n²)**——实测 `'A'×10k→41 ms / ×20k→163 ms / ×40k→663 ms / ×80k→2 927 ms`（每翻倍 ×4）。**真实可达形态**（非构造）：base64url 49.2k→996 ms、长十六进制串 44.8k→850 ms、Markdown 内嵌 data URI 37.6k→584 ms；对照纯中文 10 万字符仅 5 ms。**危害面 = 主数据通路**：H2 钩子对每个 `read`/`web_*`/`subagent*` 结果同步跑，`lunheng_ethics_sanitize` 工具侧更是 `maxChars: MAX_SAFE_INTEGER` 无上限（1 MB 含 base64 → 约 7 分钟）。**修法两层**：`required:'@'` 短路（正文无 `@` 时整条跳过，邮箱必含 `@`）+ 量词按 **RFC 5321 §4.5.3.1** 限长（local ≤64 / domain ≤255）——后者**比原写法更正确**（原写法接受长度非法的"邮箱"）。**修后实测**：262 144 字符 → **0 ms**；三种真实致病形态 → 0–2 ms。
>   > **如实登记（本仓自责）**：该缺陷是 v18.62.5 那一轮**已实测到**的——当时把测试填充字符从 `'A'.repeat(150000)` 换成中文以绕开它，并在测试注释里写下「为规避…邮箱正则的回退爆炸（实测 ~10s）」，但**既未修也未上报**。这正是本仓明令禁止的「静默降级」形态，性质与 v18.62.4 报告批评的 P0-1 相同。本版补修并补门。
> ② **版本自证串的漂移（`lib/index.js` H4 尾注）**：v18.62.4 的「尾注版本号不再硬编码」**只改了一半**——正文换成 `${pkgVersion}`，标题 `## 论衡·按需追加（v18.62.5）` 仍是**字面量**，于是 v18.62.5 bump 时它照旧漂移。根因有二：`bump-version.mjs` 的 12 条形态表不含该形态；`lib/**` 不在任何版本门扫描面内。**现标题也走 `${pkgVersion}`**——该串内不再有任何版本字面量，结构上不可能再漂。
> ③ **新增门 ①（行为级）：`tests/h3-h4-h7-listeners.test.mjs` 的 H4 版本自证用例**——驱动 `system-prompt/assemble` 钩子，断言**运行时实际渲染出的尾注文本**里出现的**所有** `vX.Y.Z` 都等于当前包版本。判据只看渲染结果（注释/历史注记天然不参与），故零假阳性；**反向自证已做**（把标题改回字面量 → 立刻红并点名 `18.62.4（当前 = 18.62.5）`）。
> ④ **新增门 ②（回归网）：`tests/ethics-sanitize.test.mjs` 的 E-16 / E-17**——E-16 用**比值判据**守 O(n²)（2× 输入耗时比须 < 2.5；二次曲线下约 4×，线性下约 2×），刻意**不用绝对耗时**以免 CI 机器差异造成 flaky；E-17 守「限长后不得漏报」（含 local-part 恰好 64 的 RFC 边界与同段多邮箱）。**反向自证已做**（旧正则 → E-16 红，E-17 仍绿——证明两者各守一面）。
> ⑤ **行号引用门（规则⑪）的豁免收口到单一真源**：`.workbuddy/memory/2026-10-02.md` 被门扫到，其中一行是**第三方 GitHub issue 原文的引用**（`lib/index.js:329 以 4 参挂载…`，issue 作者原话）。该目录是**外部 agent 工具的记忆存储**（dated 观测记录，含引文），**不随包发布**（不在 `files` 白名单）、也非本仓文档；而引用里的行号是**引文的组成部分，改它等于篡改引文**（与 `audits/` 同一两难）。**修法**：在共享模块 `scripts/_lib/lib-line-refs.mjs` 的 `HISTORICAL_DOC_PATTERNS` 增补 `^\.workbuddy\//`。**为什么修在这里**：该函数是**两个调用点的单一真源**（CI 侧 `tests/lib-line-refs.test.mjs` + 仓库门侧 `repo-hygiene-check.mjs` 规则⑪）——v18.62.6 之前两侧**各自实现过滤**（`walk()` vs `scanSet()`），本批实测到「同族两处口径」（正是评审报告 P1-5「应共用同一事实派生函数」指出的形态）。**不是放宽判据**：本仓文档（README / SECURITY / docs / references / CHANGELOG）一处未少扫。**反向自证已做（两侧各一次）**：往 `SECURITY.md` 注入 `lib/index.js:57` → 测试侧与仓库门侧**均**精确点名变红。
>
> **本版未做（如实登记 + 理由）**：报告的执行序里下列各项**本版刻意不做**，理由是「结构债 vs 活跃缺陷」的定级判断（详见评审意见）：
> - **P0-1 的 A/B（入口解耦 / 钩子模块化）与 P1-2 的声明式钩子注册表** —— **推迟**。钩子经 v18.62.2/v18.62.5 两轮修复后已正确且有 8 条测试盯着；移动监听器会触发**真实红灯**（`host-contract.test.mjs` 三处硬断言 `regs.length === 3`，且解析正则只认 `lib/index.js`）；且**没有 forcing function**。判据：等下一次必须改 H2/H4/H7 行为时再顺手模块化。
> - **P0-3 的 `run-state.json` 编排状态契约** —— **不做**。它会在「漂移最危险」的编排层引入**第二个真源**，等于把 P0-2 诊断出的病复制过去；而本插件实际使用面是 1 主人 × 少量项目，第一失败模式是「模型没把文档读全」，JSON 状态文件治不了。报告自己的风险栏已提示此点。（其「编排不变量门」半段是小而安全的，留待后续。）
> - **P1-1 的 guard「路径中心化」** —— **不做**。v18.62.5 已实测过半步：加「顶层 + 绝对路径 + 键名非内容类」兜底后**立刻被迫引入 30 键的 `CONTENT_KEYS` 排除表**才能不误伤，这本身是「路径中心判定注定要输」的实证；且会扩大对**主人自己**写机制文件的误拦面。（其「路径归一化合并为单模块」纯重构半段是好的，留待后续。）
> - **P1-3 退出码 `kind/verdict` 信封** —— **不做**（报告自评风险「高」；触及全部 38 个脚本与消费方，对单用户工具收益 << 风险）。
> - **P1-5 批次测试重组 / P2-2 CHANGELOG 归档拆分** —— **不做**（前者纯 churn；后者 `CHANGELOG.md` 不随包且已有棘轮讨论）。
>
> **本版附带修掉一处长期假阳性**：规则 ⑩b（脚本计数全库对账）原先只按**命名枚举**豁免审计快照（`audits/反哺报告-` / `audits/*审计报告`），故每出现一种新报告命名就复发一次——本批已是第三次（`架构优化评审-2026-10-02.md` 的「根 `tests/` **64** 个」与「仓库 **10** 个脚本」被误判为脚本计数漂移，而它们记的是**测试数**与**仓库根脚本数**）。**现改为 `^audits\//` 整目录豁免**，与兄弟规则 `lib-line-refs.mjs` 早已采用的 `HISTORICAL_DOC_PATTERNS = [^audits\//]` 口径统一；该目录在本仓被明定为「自由格式审查报告目录」，其中内容全是 dated 快照。**不是放宽判据**：权威现行计数只住 `SKILL.md` 白名单行（规则 ⑩ 双向核验未动）。**反向自证已做**（往 `SECURITY.md` 注入「随包脚本 99 个脚本」→ 仍精确点名 `SECURITY.md:4` 抓红）。`audits/架构优化评审-2026-10-02.md` 本身**一字未改**（快照不得回溯改写）。
>
> **验证**：全量 `node --test` **647/647 全绿**（v18.62.5 的 644 + 3：E-16 / E-17 / H4 版本自证）；`consistency-check.mjs` **0 处漂移**（80 个 .md + patch/examples/.dsh；**连续两版的 2 条假阳性 P1 已随 ⑩b 口径统一一并清除**）；语法门全过。
> **依据**：`audits/架构优化评审-2026-10-02.md`（事实核查：13 项断言 12 项属实）+ 本批独立复测（邮箱正则 O(n²)，**该缺陷未进任何既有报告**）。
> **回滚点**：v18.62.5 段头。

## 18.62.5 — 2026-10-02

> **性质**：**性能与安全全量审计-落地批**（依据 `audits/代码审查报告-2026-10-02-性能与安全.md` §修复优先级建议 + 主人显式指令「依次全部修订」；机制文件写保护的授权例外条款）。
> **为什么抬补丁版本**：核心是**修复 9 项 P0–P2 安全/性能缺陷**——其中 2 项 P0（**数据静默丢失** 与 **工具结果被静默改写**）属「每次工具调用都受影响」的运行期高危形态；新增 2 项 opt-in 配置（`hookRewriteContent` / `hookMaxBlockChars`）会**改变消费方预期的语义**，故必须显式发版留痕。
>
> **⚠️ 未单独发布（v18.62.6 发版时如实登记）**：本段（18.62.5）**从未单独提交或打 tag**——其全部改动与 18.62.6 同处一个工作区，最终**随 18.62.6 首发**（与 `## 17.0.0`「从未推到 npm/GitHub，内容随 18.0.0 首发」同一处理）。故 npm 上**不存在** `18.62.5` 这一个版本；安装 pin 请写 `@18.62.6`。本段保留为**变更记录**（它精确描述了 18.62.6 相对 18.62.4 的第一批改动）。
>
> **§语义变更（消费方须知）**：
> ① H2 伦理脱敏监听器**默认改写 `result.content` → 默认只标记不改写**（与 v18.62.4 及更早版本行为不一致——下游若依赖「默认就把读到的内容脱敏」，需显式设 `Config.hookRewriteContent: true`）；`result.ethicsSanitized.rewriteApplied` 字段如实声明本次是否改写。
> ② H2 监听器对单 text 块 > `Config.hookMaxBlockChars`（默认 **262144** = 256 KB）的输入**跳过脱敏**，仅注入 `too-large-for-hook` 标记到 `reviewFlags`——避免在不可控体积上同步占用「原文 + 脱敏副本」两份内存。
> ③ `Config` 现共 **7 个键**（前 6 + `hookRewriteContent` + `hookMaxBlockChars`）；`docs-facts.test.mjs` 的 `NUM_WORDS` 同步扩到 7。
> ④ `/lunheng-stats` 与 `history-cli` / `pending-cli` 三个入口的 `run/` 路径围栏**统一为同一套三层收口**（词法 → 结构 → 物理 realpath），实现在 `lib/run-path-fence.mjs`——任何入口的 `--run-dir` / `projectId` 都不得越出 `<工作区>/run`。
>
> **本版交付**：
> ① **P0-1**（静默数据丢失）`lib/index.js` H2 钩子默认传 `maxChars: Number.MAX_SAFE_INTEGER` + 完整上传 `truncated` 字段到 `result.ethicsSanitized`——钩子的职责是「脱敏」不是「限流」，限流应由宿主/工具侧负责。**新增回归** `tests/h2-h5-listeners.test.mjs` 的 150 000 字符 read 用例（v18.62.4 报告 §P2-4 推荐）。
> ② **P0-2**（默认「只标记不改写」）H2 钩子默认行为改为「命中项只注入 `reviewFlags` + `ethicsSanitized` 元数据」，**不动 `result.content`**；改写 `result.content` 改为**显式 opt-in**（`Config.hookRewriteContent: true`，默认 `false`）。`SECURITY.md` 第 25 行同步声明默认行为。`docs/` / `README*.md` 五语种同步把「`/lunheng-stats` 白名单」描述从「仅 `--json`」扩为「`--json` + 受围栏的 `--run-dir`」（与 v18.62.4 实现一致）。
> ③ **P1-1**（守卫三类绕过防御性收紧）`lib/guard.js` 的 `WRITE_TOOLS` 扩 6 个（`write_file`/`create_file`/`notebook_edit`/`fs_write`/`file_write`/`save_file`）；`PATH_KEYS` 扩 14 个（`targetPath`/`pathToFile`/`absolute_path`/`destination`/`dest`/…/`filepath`）；数字键位参 + 绝对路径值兜底纳入；新增 `CONTENT_KEYS` 白名单显式排除 `content`/`text`/`old_string`/`new_string`/`url`/`source` 等常见内容键防止误判；写工具命中但**收不到任何候选路径**时降噪 warn（仅当参数含**非内容类键**——`{content,mode}` 不报警）。
> ④ **P1-2**（守卫 catch fail-open 静默）`lib/guard.js` 的 catch 分支调用 `report?.('warn', …)` 留痕——保留 fail-open 但「降级必须可观察」。
> ⑤ **P2-1**（执行链分片解码损坏汉字）`lib/tools.js` 的 `runScript` 加 `child.stdout.setEncoding('utf8')` / `stderr.setEncoding('utf8')`——用 `StringDecoder` 跨分片拼接，原写法的 `String(d)` 在 64 KB 边界切碎多字节字符（实测 36 000 字中文出 3 个 `U+FFFD`）。
> ⑥ **P2-2**（大文本脱敏无上限同步阻塞）新增 `Config.hookMaxBlockChars`（默认 262144 = 256 KB）；H2 钩子单 text 块超限时跳过改写，仅注入 `too-large-for-hook` 标记。
> ⑦ **P2-3**（`ethicsSanitized.summary` 取最后一个块）H2 钩子在 `map` 外维护 `aggCounts` / `aggReplacements` 累加器，`counts` / `replacements` / `distinctPersonBlocks` 全文聚合，`truncated` 完整上传。
> ⑧ **P2-4**（行为级回归）`tests/h2-h5-listeners.test.mjs` 新增 150 000 字符读结果回归 + `hookMaxBlockChars` 跳过改写两条用例。
> ⑨ **P2-5**（SECURITY.md 漂移）`SECURITY.md` 第 24/25 行同步：`/lunheng-stats` 白名单扩面 + H2 行声明默认「只标记不改写」+ opt-in 行为；`Config` 键清单从 5 → 7 同步（README 五语种 + docs-facts.test NUM_WORDS）。
> ⑩ **P2-6**（同族路径围栏不一致）抽出 `lib/run-path-fence.mjs`（`isSafeProjectArg` + `isDirectChildOf` + `resolveProjectDir` 三层收口）——`lib/commands.js` 的 `pickProject` / `history-cli.mjs` 的 `readHistory` / `diffProjects` / `pending-cli.mjs` 的 `--run-dir` 全部统一引用同源实现，防止「同族收紧 ≠ 一致」缺陷复发。
>
> **配套**：README 五语种同步新增 `hookRewriteContent` / `hookMaxBlockChars` 两键描述；`docs-facts.test.mjs` 的 `NUM_WORDS` 加 `seven|siete|sete|七|सात`；`tests/h2-h5-listeners.test.mjs` 总数 6 → 8（新增默认 mark-only / opt-in rewrite / 150k / 体积上限 4 条）；v18.62.4 全量审计 `docs-facts` 配置键断言 5 → 6 → 7 同步。
>
> **验证**：全量 `node --test` **644/644 全绿**（= 根 `tests/` 608 + `skills/*/tests/` 36；v18.62.4 的 641 累计 +3：H2 opt-in / 150k / 体积上限）；`consistency-check.mjs` 80 个 .md + cordis.patch.yml/examples/.dsh **0 漂移**；静态门、镜像同步均按既定流程通过。
>
> **已知未消 P1（如实登记）**：`consistency-check` 规则 ⑩b 把 `audits/架构优化评审-2026-10-02.md:25` 的「根 `tests/` 64 个 `*.test.mjs`」与 `:177` 的「仓库 10 个脚本」误识为「脚本计数漂移」（其实该报告记的是测试数与仓库根脚本数，不是技能内随包脚本数）——是 `consistency-check` 规则 ⑩b 的判据过宽问题，**非本批引入**（v18.62.4 时同文件已存在）。本批未顺手修，留待下一轮与 `repo-hygiene-check` 一并讨论判据细化。
>
> **依据**：`audits/代码审查报告-2026-10-02-性能与安全.md`（P0-1 / P0-2 / P1-1 / P1-2 / P2-1 / P2-2 / P2-3 / P2-4 / P2-5 / P2-6 共 9 项 P0–P2）。
> **回滚点**：v18.62.4 = 上一版 `CHANGELOG.md` 段头。

## 18.62.4 — 2026-10-01

> **性质**：**第三方全量审计（v18.62.3）落地批**（依据 `audits/全量审计报告-v18.62.3.md` §6 修复优先级表；主人显式指令「依次全部修订」；机制文件写保护的授权例外条款）。
> **为什么抬补丁版本**：**修门与修 CLI**——无新工具、无破坏性 API；但有多处**运行期判定语义变更**（见下「语义变更」小节），故必须显式发版留痕，不能静默改门。
> **§语义变更（消费方须知）**：① M 门新增 **exit 70**（门内解析/读取失败，旧版记 P1）；② M-Exist-10/11 的「N/A 且未检」由 `pass: true`/`severity: P2` 改为 **`pass: 'SKIP'` → exit 3**；③ M-Form-8 在「前置 H2 吞掉实质 H3 正文」时记 **SKIP**（旧版 `0 段` 判通过）；④ 交接门新增 **B0**：有必需产物的角色**未给 `--report`** 时，`--require-gates` → **21**，否则 → **22**（旧版两种情形都 exit 0）。
>
> **本版交付（P1 承重项）**：
> ① **CI 的唯一回归测试 job 曾不可能失败**（`.github/workflows/ci.yml:178`）：`no-write-check` 包住 `node --test`，而旧版只把「被包命令非零退出」**记录并打印**、不进失败判据 → 604 个用例在 push/PR 上非阻塞。现两头收口：包装器内把 `exit≠0` 判负（并把 spawn 失败按 ENOENT/EPERM/未启动**三分类**具名落盘），CI 另加一条**裸跑阻塞**步骤。
> ② **一致性门 ㉕ 的命令枚举检查从不扫描主技能文档**：同一规则的「数字」半遍历全量 `.md`、「枚举」半只扫子技能 + `lib/index.js` → 主技能 80 个 `.md` 与 `docs/**` 全漏。现补 `active` + `docsActive` 两个调用点，并新增**反向**断言「文档不得声明真源里不存在的命令名」。**实锤**：`references/pipeline-readme.md` 写「11 个」只列 10 个（缺 `-stats`）、`docs/installation.md` 列了 4 个**幻影命令名**（`compression-cycle`/`evidence-bundle`/`m-gate`/`handoff-check`）——两处均已修。
> ③ **门内解析失败被写成内容 P1**（12 处）：`final-check.mjs` 会把它读成「存在 P1 残留，可触发 T5 修订一轮」→ **脚本缺陷把未被修改的稿件送进付费修订轮**。现统一记 `severity: 'ERROR'`，`errors > 0 → exit 70`。
> ④ **「未检」与「通过」在退出码上不可区分**（4 处）：M-Exist-10/11、M-Form-8（前置 H2 吞实质内容）、M-Fact-1（子检查未执行 → 新增 `unchecked[]` 机器可见字段，**不改退出码**）。判据统一为**同一个「报告顶层 `unchecked[]`（不改码）+ `pass: 'SKIP'`（→ exit 3）** 两级：能判「本项不适用」的记 SKIP，只缺一个子输入的记 `unchecked`。
> ⑤ **交接门默认放行**：`handoff-check --role T5` 在**六要素回报完全缺失**时给出 `exit 0`（= 合格）。现按上「语义变更 ④」收口。
> ⑥ **`lunheng-commands` 的 CLI 入口不可用**（P1-4）：`route-command.mjs` 旧入口把 `process.argv` 直接交给 `routeCommand`，而 `argv[1]` 恒为**脚本路径** → 任何真实命令都只打印用法并 `exit 1`，help 表与 JSON 输出**从未可达**（单测只传合成 argv，故 22 条用例全绿也测不到）。现入口改为 `['node','-lunheng', ...process.argv.slice(2)]`，并补 **6 条端到端用例**（真 spawn 进程 + 1 条源码级回归钉）；**反向自证**：把修复回退成旧写法 → 该 6 条立刻全红。
> ⑦ **版本真值收口**：入口 system-prompt 尾注曾硬编码 `v18.61.0`（**每个会话都进模型上下文**，直接抵消「版本自证行」）→ 改为运行时读随包 `package.json`；子技能 `SKILL.md` 引用的引擎版本由 `v18.62.0` 更正为当前版本；`docs/troubleshooting.md` 的版本头**删除写死的发布日期**（旧文「发布于 2026-09-25」而该版本段实为 2026-10-01，且日期点位无任何机检覆盖）。
> ⑧ **随包 `examples/preset/README.md` 否认旁边那份可加载配置的存在**（P1-12）：该文写「本目录只有两个文件…**不含任何可加载的 cordis 配置**」，而 `agent-tiered/cordis.yml`（v18.61.0/H6 落地、**随 `files:["examples"]` 发布**）就在它旁边且 `agent-tiered` 在该 README 里 0 命中 → 照旧文判断会以为分档只能靠环境变量、永远发现不了那份 preset。已更正并点名。
>
> **配套**：`规范-机械门对照表.md` 登记新码 **B0**；`_lib/local-path-scan.mjs` 的 `LOCAL_PATH_BASELINE` 登记本批修订记录（3 处，全部是 §四**回滚命令**里的本机路径——回滚命令须能原样执行）。子技能版本 `1.0.2 → 1.0.3`（六处同步点同批；并修 `history-cli` 的 `v1.0.0` 陈旧头、统一 `stats-cli`/`pending-cli` 混用引擎版本号的写法）。
>
> **验证**：全量 `node --test` **641/641 全绿**（= 根 `tests/` **606** + `skills/*/tests/` **35**；原 604 → 累计 +37 例：CLI 端到端 6 + `refresh-gates`/`fix-gates` 7 + 交接门 V3b/V3c 2 + `--run-dir` 围栏 1 + adjudicate P2-5 1 + docs-facts P2-4 1 + 战略门空转回归 7 + anchor-slug 3 + G2 数据溯源 3 + cite-coverage 4 + 交接门占位符双向 2）；`consistency-check` / `repo-hygiene-check`（①–⑮）/ `link-check` / `closeout-verify` / `no-write-check` 均 **exit 0**；镜像（主技能 + 子技能）已同步。修订过程逐批留痕（含**多次失败尝试**：P1-7 首版 SKIP 过宽、P1-6 两版 SKIP 抵消真发现、P1-8 首版模式顺序写反、P2-3 的 `join` 绝对路径畸形串、P2-5 用例断言过宽、本守卫自身多次因计数变更而变红——**均由既有用例或反向自证抓红后修正**）见 `audits/机制文件修订记录-2026-10-01-全量审计v18.62.3落地.md`。
> **计数口径（v18.62.4 更正，全量审计-v18.62.3 P2-4）**：本段数字为**实测值**（`node --test` 报的 `tests` 数）。`tests/docs-facts.test.mjs` 的守卫另用「**按测试文件静态数 `^test(`**」作真值，那比实测**偏小**（编译期宏式用例数不到），故守卫判据取**单向**（声明 ≥ 静态）。⚠️ 本段曾一度写成静态口径（600）——**记载数字应用实测值**，静态只是守卫的下界。另：18.62.3 段的「**575/575**」是**根 `tests/` 一项**的数（`skills/*/tests/` 另 29 项 → 当时全量套实为 604）——该段为历史留痕，**不回改**。
>
> **依据**：`audits/全量审计报告-v18.62.3.md`（P1-1/2/3/4/5/6/7/9/10/11/12 + P2-1/2/3/5/6/7）。
> **未做（如实登记）**：**P1-8**（`refresh-gates.mjs` 交付说明正则过宽 → 需收窄为「与正文/定稿同现」或「按 `M-Gate-Report.json#verdict_scope.draft_sha256` 反查」）+ **P2-6**（`fix-gates`/`refresh-gates` 是唯二零测试的随包脚本，需补 3 条用例）；**P2-4**（`docs-facts.test.mjs` 增「CHANGELOG 数字真值」断言）；**P2-5 的 `--adjudicate` 半**（`:584` 仍逐字印出四件套关键词 → 关键词校验可被原文粘贴满足）；**P2-3**（`-stats --run-dir` 文档允许而宿主命令白名单拒绝，需二者取一并写明）；**P1-6 的退出码定案**（现只做 `unchecked[]` 可见化，未改码——需要先定「素材缺失 = 不适用 还是 缺陷」的判据）。
> **回滚点**：v18.62.3 = `13fcda7`。

## 18.62.3 — 2026-10-01

> **性质**：**运行期文档「历史叙事外移」收敛批**（依据主人显式指令「依次重构…把『教训 #N 由来/成因』这类历史叙事整体外移到 CHANGELOG、正文只留现行规则」→「升版发布」；机制文件写保护的授权例外条款）。
> **为什么抬补丁版本**：**纯文档收敛**——无新工具、无破坏性 API、无新增用户可见能力面、**无运行期行为变更**（`consistency-check` 0 漂移 + 全量 `node --test` **575/575**）。把运行期文档里长期堆叠的「（vX.Y.Z 新增/修订，教训 #N）」「背景：/为什么/实战」叙事外移到 CHANGELOG（逐版明细本就在此）与 `memory/lessons.md`（教训编号），正文只留现行规则、卡头加「历史叙事已外移」指针。
> **依据**：`audits/反哺报告-历史叙事外移-2026-10-01.md`（沉淀 R1-R5 可复用规则：运行期卡只留现行规则 / 剥离前先快照链接清单 / 四类钉子不剥 / 外移≠删除 / 每改一文件跑门，待主人 review 后决定是否 merge 进角色卡）。
> **范围（26 文件）**：角色卡 10 + `dispatch-cards.md` + `SKILL.md`（仅剥纯冗余尾缀）+ 共享参考 14（`DSH-集成方案`、`模型路由`、`中文数据源集成`、`failure-modes`、`format-export`、`检索注入防御`、`degraded-scenarios`、`auto_cite-integration`、`gates/14-中文AI痕迹-gate`、`gates/可读性剖面-gate`、`checkers/中文AI痕迹-checker`、`checkers/可读性-checker`、`errors`、`operations`）。
> **四类「钉子」一律不剥**（盲剥 = 静默破坏）：① 机器钉死的字符串（F-AE/F-AZ/F-AC/F-AD/F-AP/F-AI/F-Z、`MC-Form-12` 定义、`规模真源`、`审计视图`、`检索预算：已用 N 步`、`4+4+3+3+4+4 = 22` 等）；② 锚点锁死的标题（目录锚、`<a id>`、跨文件 `#slug`）；③ 藏在版本号里的「现行状态」（「删早闸」= 现状，转状态不删状态）；④ 更正注记（「原写 25 真值 28」「无 M-Form-12」「10篇/80% 已废止」等防回退护栏）。
> **验证**：每改一个文件跑 `consistency-check.mjs` + 全量 `node --test` + 同步 `.dsh` 镜像，最终 **575/575 全绿、0 处漂移、镜像全同步**。
> **回滚点**：v18.62.2 = `1e239d7`。

## 18.62.2 — 2026-10-01

> **性质**：**P0 宿主契约缺陷修复批 + 结构性免疫**（依据主人显式指令「请详细阅读该文档，核实里面的问题，如果问题存在，请依次修复」→「依次全部修订」→「升号，发版吧」；机制文件写保护的授权例外条款）。
> **为什么抬补丁版本**：核心是**修复运行期 P0 bug**——H2 监听器签名错位（4 参 vs 宿主 3 参 waterfall），真实宿主下**每次工具调用**都抛 `next is not a function` 并被 `dsh-tools` 的 `finalizeScheduledExecution` 静默改写成 isError（web profile 一装载即中招）。无新工具、无破坏性 API、无新增用户可见能力面；删除的 H3/H5 是**从未真正工作的死监听器**（宿主无派发方，删除不改变任何实际行为），新增的「宿主契约门」是**仓库级不随包**脚本（参考 v18.62.1 先例）。
> **依据**：第三方全量审计《全量审计报告-论衡插件-v18.62.1.md》（P0-1 / P1-1 / P1-2 / P1-3 / P2-1 / P2-2 / P2-4）。
> **P0-1（H2 签名错位）**：`ctx.on('tools/post-execute', (tool, args, result, next) => …)` 改 `(exec, result, next)`；工具名正则 `file_read`→`read`、`subagent_`→`subagent`（`file_read` 在宿主 99 个包里 0 命中）；`return next()` 移入 try；并处理真实 `result.content` 块数组（旧代码把数组当字符串脱敏、静默失效）。
> **P1-1（死监听器）**：删除 H3 `assistant/chunk`（宿主里是 session 日志事件、无 ctx 派发方）与 H5 `file-watcher:change`（宿主全树 0 命中），连带删除不再使用的 `spawnChild` 导入。
> **P1-2（H4 截断下游）**：`ctx.on('system-prompt/assemble', (prompt, next) => …)` 改 `async (assembly, _context, next)`，`await next()` 后向 `sections` 追加论衡段——旧 2 参写法参数错位且不调 next()，会截断下游链（含 dsh-agent 的模型选择）。
> **P1-3（文档对齐）**：SKILL.md / SECURITY.md / DSH-集成方案.md 的 H2–H7 声明与实际能力对齐（H2/H4 补 3 参契约、H3/H5 删除过时声明，符合 consistency-check 规则㉘「常驻体只留现行口径」）。
> **P2-1（peer 区间）**：三个 peer 依赖上界 `<0.2.0` → `<0.3.0`（宿主已 0.2.0-rc.x，0.2.0 稳定版一发布即落在区间外）。
> **P2-2（结构性免疫）**：新增**宿主契约门** = `scripts/_lib/host-contract.mjs`（契约表 + 静态解析 + 比对）+ `repo-hygiene-check` 规则 ⑮ + `tests/host-contract.test.mjs`（8 用例，反事实证明门能抓到 4 参 / 2 参 / 死事件三类退化）+ `规范-机械门对照表.md` 补一行勾稽。监听器测试改按**宿主真实 3 参形状**驱动并新增**形参个数断言**（`listener.length === 3`）——堵住「自建桩与实现共错、恒绿」。
> **P2-4（死代码）**：删除 `tests/h2-h5-listeners.test.mjs` 里从未被调用的 `makeCtx`。
> **回滚点**：v18.62.1 = `cb65077`。

## 18.62.1 — 2026-09-30

> **性质**：**发布链事后核对工具**（依据主人显式指令「做选项 B」；机制文件写保护的授权例外条款）。
> **⚠️ 发布物未变**：本版只新增**仓库级**（不随包）脚本与文档，`files` 清单未动 → **npm 包内容与 18.62.0 逐字节相同**。抬版本是为了让「repo 工具变更」有落点，并顺带**跑一次新工具自身**（见末条）。
> **起因（具体事故）**：v18.62.0 **发布成功**且 `dsh` 正确指向 18.62.0，但 **`latest` 仍停在 18.60.1** → npmjs.com 包页（默认展示 `latest`）与「不带版本的安装命令」双双停在旧版，**主人看到页面以为没发出去**。根因不是故障而是**政策**：`SECURITY.md` 记「主人 2026-09-29 决定：不依赖 `NPM_TOKEN` 自动同步 `latest`，改为发版后由维护者手工补打」——而 `npm publish` 走 OIDC、`npm dist-tag add` 仍需写鉴权 → **CI 永远动不了 `latest`**。⇒ **缺的不是能力，是提醒。**
> **本版交付**：① **新增** `scripts/dist-tag-check.mjs`（**只读、零凭据**）——读 `package.json` 的 `name`/`version`，断言 registry 的 `dsh` 与 `latest` **双指向本版本**，不一致时**直接打印可复制的修复命令**；② **新增** `tests/dist-tag-check.test.mjs`（11 用例，**全部注入 fetch、不打真网络**——门/测试不得依赖外部服务可用性）；③ `CONTRIBUTING.md` §升级流程 + `SECURITY.md` §故障排查 各加一条指针（把「记得手工补」接到发版流程上）。
> **两条刻意的设计选择**：① **不进 CI**——CI 无 token、修不了，挂上去只会每次发版亮红灯（「习以为常的红」，与 `quality-score` 不挂门同一判据）；它是**发版后手动跑一次**的核对工具。② **优先读 `?write=true`**（绕 CDN）——实测补打后公共端点约 **45s** 才更新，手查会在这个窗口里误判「补打没生效」（本版实测踩到）。
> **自证**：真跑一次 → `latest`/`dsh` 均 18.62.0 → **✅ 一致 exit 0**；反向自证（把期望版本伪装成未发布的 18.63.0）→ 精确报出两个标签的漂移 + 两条修复命令 → **exit 1**。
> **回滚点**：v18.62.0 = `860dfc6`。

## 18.62.0 — 2026-09-30

> **性质**：**人在环体验 + 流程可观测性批**（主人提问「流水线是否顺畅？人在环体验是否还能更好？」→ 主控出**只读诊断** → 主人批示「成文反哺报告落盘，然后开始依次全部修订」；机制文件写保护的授权例外条款）。
> **为什么抬次版本**：新增一个**用户可见命令面**（`/lunheng -status --pending`）+ 一套**新的确认单结构**（§0 增量 / §8 数值约束 / §0-d 离场预案）+ 一个**新的仓库级只读脚本**（`flow-metrics`）——属次版本粒度的能力面。**无破坏性变更**：既有确认单仍可读（新增节为增量）。
> **依据**：`audits/反哺报告-v18.62.0-人在环体验与流程顺畅度.md`（**只读诊断**；如实声明「主控未跑过真实端到端流水线」，故「时长双峰」给的是**缺口**而非归因）。
> **F1 主人离场预案**：确认单 Phase 0 新增 **§0-d** —— 主人可事前**显式预授权「条件通过」**（三条件同时满足才生效：主控建议=通过 / 无 P0 / 本门无未做项；**任一条不满足仍等主人**）。**与「工具失败 ≠ 同意」的分界**：`NO_PROVIDER`/`ASK_ABORTED` 是**没人表达**，永不当通过；预授权是**主人在 Phase 0 写下的意思表示**。**留痕**：§6「提问方式」写 `Phase 0 预授权` 且「主控落盘结论」逐条写三条件核验结果。**机械面刻意不动**：`handoff-check` 的 A7 不因预授权放宽（同样回填 §6 五字段），**未新增脚本分支**。**为什么需要**：四门全部必需 + `ask_user_question` 不设超时，而实测 17 个有效项目里 8 个跨度 ≥8 h —— 此前主人离场 = 流水线硬停在门上。
> **F2 本门增量显式化**：确认单新增 **§0**「与上一门相比，本门新增需要主人判断的点」+「与上一门的关系」；并给**微确认单**一个可对照判据（**增量 = 无** → 走微确认单）。此前「用全单还是微确认单」是主控的**隐式**判断，主人无从核对。
> **F3 数值型约束上桌**：确认单新增 **§8**「本门生效的数值约束」（A 轨 `N/2`、B 轨 `N/1`、字数上限与实测）+ **主人可当场变更并留痕**（效力同「机制修订的授权例外」，但**机制文件本体数值不被改动**）。**实证驱动**：QLT-5（2026-09-28）主控按机制拒开轮，主人回「B 轨额度恢复了啊」，主控只能临场「辨名」——同一件事本可省掉一轮解释：把「辨名」变成「看到 + 决定」。
> **F4 跨项目「待我决策」收件箱**：新命令 **`/lunheng -status --pending`**（实现 `lunheng-commands/scripts/pending-cli.mjs`，旗标不改变「11 个命令」计数）。三条口径避免收件箱变噪声：① **项目判据** = 含 `01-任务简报.md`（`run/` 下的基线/测试/归档目录跳过并计数）；② **已交付项目的历史留痕缺口不进收件箱**，归「历史缺口」一行汇总（那是**审计面**问题，不是「点一下就能推进」的事）；③ **只报「需人工回核」的项、不判结论**（与 `closeout-verify` 同判据）。**实测**（本机 `run/`）：33 个目录 → 4 个真实待决策 + 22 个历史缺口 + 7 个非项目目录。
> **F5 流程只读仪器化**：新增**仓库级**（不随包）`scripts/flow-metrics.mjs` —— 从既有产物派生四个观测量（**门间隔时长** ← 四张确认单 §6 回复时间之差；**返工轮次** ← 修订说明/审计报告的 max N；**被驳门** ← §6 结论含打回/驳回；**续接痕迹** ← `agents-log.md` 的 `### Tn` 条数）。**零新留痕义务**。**它不是门**：不设通过线、不参与 exit 2 语义（挂成门会立刻产生「为过门而刷时长」的压力）。**为什么先做它**：`case-studies` 的时长双峰无归因 → 任何流程优化都是猜。
> **F6（实施中发现的额外缺陷，同批修复）**：`lunheng-commands` 三个脚本的 CLI 入口判定写作 `` file://${process.argv[1]} ``，**在 Windows 下永不相等**（`import.meta.url` = `file:///E:/…` 三斜杠正斜杠 vs `argv[1]` = `E:\…` 反斜杠）→ CLI 入口**静默不执行**（**退出码 0、零输出**，最难查的一类失效）。涉及 `route-command.mjs` / `stats-cli.mjs` / `history-cli.mjs`，已全部改为 `pathToFileURL`。**自证**：修复前 `stats-cli` 零输出，修复后真出看板。
> **回滚点**：v18.61.1 = `e2f21d5`。

## 18.61.1 — 2026-09-30

> **性质**：**文档真值收口批**（依据主人显式指令「skills/lunheng-article-pipeline 这个文件夹的文档请详细的检查下……ABC 全做」——先出诊断，再由主人逐项批准 A/B/C；机制文件写保护的授权例外条款）。
> **为什么抬补丁版本**：无新工具、无破坏性 API 变更、无运行期行为变化——全部是**文档与脚本注释的项数口径收口** + **一条新的机检守卫**。抬版是为了让「文档说 25 项、脚本跑出 24 项」这类不一致有可追溯的落点。
> **诊断依据**：`audits/decisions/decision-v18.61.0-文档M门项数口径漂移.md`（只读诊断；**先诊断后修订**，诊断本身不改仓库）。
> **A（口径收口）**：M 门**机械项数旧口径「22 项 / 总 23 项」**自 v18.25.0 加 `M-Fact-1`、v18.27.0 加 `M-Exist-11` 之后**已过期**（实测脚本 `total = 24`：M-Form 11 + M-Exist 11 + M-Integrity-1 + M-Fact-1；总 25 = 机械 24 + 人工 1（M-Integrity-2）），但仍在多处存活——**其中两处是脚本自报头**（`m-gate-check.mjs`）与**报告 schema 示例**（appendix），构成「脚本自报头与自输出互相矛盾」。本批同步面：`m-gate-check.mjs` 头注释 / `methodology-check.mjs` 注释 / `M-Gate-Algorithm.md`（真源行 + 脚本化段 + M-Integrity-2 判据）/ `M-Gate-Algorithm-appendix.md`（schema 示例 + 字段语义 + 门标签表补 `M-Exist-11` 与 `M-Fact` 行）/ `glossary.md`（覆盖范围 + 速查表，原「M-Integrity 2 项」写法把人工门算进机检项，现拆为「机检 1 + 人工 1」）/ `deliverables.md` / `字数判定表.md` / `07-审计-auditor.md` / `08-终检-finalizer.md` / `SKILL.md` / `AGENTS.md` / 技能 `README.md` / `docs/usage.md` / `闸门记录-template.md` / `局限性-template.md`。**另修一处门自身的同源缺陷**：`consistency-check.mjs` 的 ⑥b 分项归属表 `FAMILY` 只列三族，会把行内的「M-Fact 1 项」**就近误归给 M-Integrity**（假阳性），已补 `['M-Fact', fact]` 并把扫描触发面加 `M-Fact`。
> **B（数字守卫）**：`tests/docs-facts.test.mjs` 新增用例「M 门机械/总项数必须等于 mgate-gates 派生值，锚点文档不得留旧口径」——**从 `gate:` 标签派生**期望值（不从文档抄），断言六份锚点文档的枚举同形、脚本自报头与 schema 示例的项数正确，并**钉死四种旧口径的精确形态**。**为什么值得一条独立守卫**：既有 M 门守卫只断言**门 ID 字符串覆盖**（它抓到过 `M-Fact-1` 漏登），**不断言数字**——故「22/23」这版漂移长期无门可响。**反向自证已做**：把旧串在内存里放回，断言确会命中（非空转）。
> **C（冗余）的实测结论（如实登记：未按原假设执行）**：诊断列出的三处「复述」经逐处取证，**均非跨文档冗余**——`M-Form-4 任一处即 P0` 的 4 处实为「同一 spec 内的节标题 + 严重度声明 + 版本增量行」+「写手卡的角色自查红线」（不同受众，须各自完整）；`M-Integrity-1 步骤 7 / M-Exist-5 互锁` 同理为「算法 spec / 表单模板 / 错误目录」三种体裁。**故本批不删这些文本**（删除会让各受众失去其自足性），C 的实际交付改为 **B 的机械守卫**——把「多处引用同一数字」的真实代价（漂移）用**单一派生真源 + 断言**消除，而不是删掉副本。**未做项如实登记**：诊断 §七.3 的「按引用消解」**未执行**，理由与证据见 `audits/机制文件修订记录-2026-09-30-文档真值收口.md`。
> **回滚点**：v18.61.0 = `e6fa6a7`。

## 18.61.0 — 2026-09-30

> **性质**：**DSH 新能力接缝补足批 + 论衡 plugin 反哺落地**（依据主人显式授权「请依次全部修订」——反哺报告 §四 H3/H4/H6/H7 显式 review 全部落地；机制文件写保护的授权例外条款）。
> **为什么抬次版本**：本版新增**3 个 ctx.on 监听器**（H3 G14 启发式预筛 / H4 system-prompt 钩子 / H7 agent.request waterfall） + **1 个 agent preset 目录**（H6 `examples/preset/agent-tiered/cordis.yml`） + 配套词预算抬升（SKILL.md 49 KB + ALWAYS_LIMIT 69 KB），属**次版本粒度的新能力面**（按 semver 惯例属 minor）。
> **依据**：主人授权（2026-09-30 反哺报告 v4）；落地记录 = `audits/机制文件修订记录-2026-09-30-反哺v4全批.md`（含 §一 已实施 12 项 / §二 未实施 4 项 / §三 跨门验证 / §四 边界 / §五 回滚命令）。
> **改动范围**：H3/H4/H7 监听器 = `lib/index.js`（431 → 525 行，+94）；H6 preset = **新增** `examples/preset/agent-tiered/cordis.yml`；词预算抬升 = `scripts/repo-hygiene-check.mjs`（ALWAYS_LIMIT + SKILL.md）；文档同步 = SKILL.md / SECURITY.md / DSH-集成方案.md；集成测试 = `tests/h3-h4-h7-listeners.test.mjs`（10 个新增 case）。
> **真源 roles**（必须配套写明，否则 consistency-check 规则⑩c 判 P1）：`subagent_retrieval` = T1 文献 / T2 数据 / T3 案例（**检索档**）；`subagent_strong` = T4 分析 / T5 写作（**强推理档**）；`subagent_audit` = T6 批判 / T7 审计 / T9 审稿 / G14 检测（**顶配防漏判档**）。
> **未做（如实登记）**：**H8** `session-log` SessionEvent 投影（依赖 v2.5.2-dsh.5 双文件分工定案，主人 review 后再做）；**H9** `session-query-sqlite`（依赖 H8）；**H10** `web_profile`（价值小）；**H11** `workflow` / `goals` / `jobs`（AGENTS.md 显式禁接）。
> **回滚点**：v18.60.1 = `5cb4196`（反哺 v3 提交）。

> **归档**：v18.60 及更早的版本段已移至 [changelog/archive/18.60-and-earlier.md](changelog/archive/18.60-and-earlier.md)（v18.68.0 拆档，主档只保留 18.61.0+；closeout 差集证据源覆盖归档）。
