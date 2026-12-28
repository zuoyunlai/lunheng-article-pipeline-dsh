// lunheng-article-pipeline bundle entry point.
//
// Registers the packaged pipeline knowledge base as one on-demand agent skill
// named `lunheng-article-pipeline`. The skill body is the packaged SKILL.md;
// its relative references (`references/**`, `scripts/**`) resolve against the
// skill directory through the directory resourceBase, so role cards,
// templates, and gate scripts load only when a task needs them (progressive
// disclosure).
//
// The package imports nothing from the harness: it only consumes the `skills`
// service at apply time, so no cordis copy is brought in and the peer
// dependency on `@deepseek-ai/dsh` is metadata-only (optional).
//
// Layout note: this repository keeps the skill body under `skills/<name>/`
// (the bundle is the repository, the skill is one directory inside it). The
// entry therefore resolves the skill directory explicitly instead of assuming
// the package root is the skill root.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomUUID } from 'node:crypto'   // H2 标记消息的 `id`（v18.76.0 · R1 修复：宿主 inbox 以 id 判重）
import { registerPanel, writePanelStatus } from './panel.mjs'   // v18.90.0（B 批）运行面板宿主半边；v18.90.3 增诊断落盘
import { readPackageVersion } from './pkg-version.mjs'   // v19.27.24（反哺 P1-2）：lib/ 共享单点版本读取
import { computeEthicsDecision } from './ethics-hook.mjs'   // v19.27.24（反哺 E1）：H2 聚合与判定纯函数
import { installPromptTail } from './prompt-tail.mjs'   // v19.27.24（反哺 E1）：H4 系统提示段模块

export const name = 'lunheng-article-pipeline'
export const inject = ['skills']

/**
 * 插件配置（v18.2.6 新增）。
 *
 * 为什么之前没有（第三方审计 Blocker B-3/B-7）：入口只写了 `apply(ctx)`——但 Cordis 的
 * `resolveConfig()`（`@deepseek-ai/cordis/lib/index.js:955-961`）在插件**没有** `Config` 时会把原始 config
 * **原样传入**，`fiber` 也照传第二参数（同文件 `:1067/:1070`）。也就是说：用户在 profile 补丁里写
 * `config: {…}` 会被 loader 接受、却**被入口静默丢弃**——正是本包最反感的「静默失效」。
 * 同时官方红线「不得硬编码可调参数（判据：`cordis.yml` 能否改它）」与 `dsh-plugin-dev check` 的
 * `redline-no-hardcoded-tunables` 都要求声明 Config；没有它，那条门对本包只能 skip（等于永久失效）。
 *
 * 为什么**不用** `@deepseek-ai/schemastery`（与官方文档的字面写法不同，这是刻意的）：
 *   ① 本包的核心设计约束是「入口不 import 宿主包」——静态依赖会让裸仓库/最小宿主**入口 import 失败
 *      → 技能也不注册**（v18.0.0 缺陷形态，教训 #154）；
 *   ② **动态 import 也不行**：宿主用 **pnpm** 安装（`dsh plugin add` 走 pnpm），pnpm 只为**已声明**的依赖
 *      建私有 `node_modules` 链接，而 `@deepseek-ai/schemastery` 不在本包依赖表里 →
 *      `import('@deepseek-ai/schemastery')` 在 pnpm 布局下解析不到。**实测**：即便把包按 profile 布局
 *      放好（`node_modules/lunheng-article-pipeline` + `node_modules/@deepseek-ai/schemastery`），
 *      经 junction/symlink 后 Node 按 **realpath** 向上找依赖，仍然找不到 → Config 恒为 undefined。
 *   ③ Cordis 需要的其实只有 **standard-schema 接口**：`Config['~standard'].validate(config)` 返回
 *      `{value}` 或 `{issues:[{message,path}]}`（`cordis/lib/index.js:955-961`；issue 形态见
 *      `ValidationError`，同文件 `:932-945`）。自己实现这 20 行即可**零依赖**拿到
 *      「加载期校验 + 响亮失败 + `--dump-config` 可见」，且不引入任何宿主依赖。
 *
 * 环境变量与 Config 的关系：env 是**操作者开关**（主人授权、CI 静音），Config 是**部署开关**（profile 补丁）。
 * 两者并存时取「或」——host env 用来在不动 profile 的前提下临时放宽/静音。
 */
const CONFIG_SPEC = Object.freeze({
  allowMechanismEdit: { kind: 'boolean', def: false, why: '等价 LUNHENG_ALLOW_MECH_EDIT=1：放行机制文件写入（主人授权动作）' },
  quiet: { kind: 'boolean', def: false, why: '等价 LUNHENG_QUIET=1：静音 info 级状态行（warn 永不静音）' },
  scriptTimeoutMs: { kind: 'positive', def: 120000, why: '原生工具跑随包脚本的超时（此前**没有**超时，脚本挂起会占住工具调用）' },
  scriptMaxOutputBytes: { kind: 'positive', def: 4 * 1024 * 1024, why: '单次脚本 stdout/stderr 采集上限（此前无界缓冲）' },
  handoffLevel: { kind: 'enum', def: 'basic', values: ['basic', 'strict'], why: '交接门灰度开关（v18.6.0）：basic 只验 A1/A2/B1（存在/非空/回报六要素），strict 加结构/版本/成对/agents-log' },
  hookRewriteContent: { kind: 'boolean', def: false, why: 'H2 伦理脱敏监听器（v18.62.5 全量审计-性能与安全 P0-2 定默认值；本批修复改**载体**）：默认 false = 「只标记不改写」——标记经 `decision.additionalContexts`（宿主 `tools/post-execute` **唯一采纳**的插件副通道）作为一行摘要进下一轮上下文；true = 用脱敏后正文替换工具结果的 content（走 `decision.content`；v18.62.4 旧默认行为，会误伤时间戳/订单 ID 等普通文本，**不建议**）。**键名与语义保持不变，只改载体**——旧载体（写 `result.*`）在真宿主上必失效（result 深冻 + 白名单投影，见 lib/index.js 的 H2 监听器注释）。**版本细节见 CHANGELOG 与 `audits/核实报告-v18.75.1-全量架构审计-2026-10-04.md`。**' },
  hookMaxBlockChars: { kind: 'positive', def: 262144, why: 'H2 监听器对单个 text 块的脱敏上限（v18.62.5 全量审计-性能与安全 P2-2 修复）：默认 262144 = 256 KB。超此大小的块**跳过脱敏改写**（仅注入 skipped 元数据），避免在不可控体积上同步占用「原文 + 脱敏副本」两份内存。' },
  hookMaxTotalChars: { kind: 'positive', def: 262144, why: 'H2 监听器**单次调用**的累计扫描字符预算（v19.6.1 · 全量审计-2026-10-15 P2-16 修复）：默认 **262144 = 256 KB**（v19.27.21 · 第三方全量审计-2026-11-19 §P2-3 调整；原默认 1048576 = 1 MB）。**为什么下调**：本机实测脱敏约 **0.165 ms/KB**（纯中文 400 K 字符 66 ms、中英混排 25 万字符 24 ms），故 1 MB 预算的最坏同步耗时约 **165 ms**，1 MB → 256 KB 后降到约 41 ms；而本钩子是**同步**热路径、每轮对话都要跑，且 256 KB 与单块上限 `hookMaxBlockChars` 同值便于解释。需要一次扫全文时用 `lunheng_ethics_sanitize` 工具分块处理（超预算的块仍会如实登记 `budget-exhausted`）。旧实现只有「单块上限」，而热路径成本**逐块线性叠加**（报告实测 100 KB 命中密集块 ≈18.5 ms）——一个含上千个小 text 块的工具结果（`subagent*` 尤其可能）每块都在单块上限内，于是全程扫描、累计耗时无界，而它是**同步**热路径。超预算的块跳过扫描并在 `reviews` 里如实登记 `budget-exhausted`（不静默）。需要扫全文时用 `lunheng_ethics_sanitize` 工具分块处理。' },
  ethicsHook: { kind: 'boolean', def: true, why: 'H2 伦理脱敏监听器**总开关**（v18.80.0 新增）。默认 true。置 false = 本会话完全不扫、不注入伦理标记。**为什么必须给开关**：该监听器对材料类工具的**每个** text 块无条件跑 basic 模式，而实测它对技术文档的命中率是「**person 全部为低置信、无一是真人姓名**」（见 CHANGELOG 本版段的实测数字）——纯代码审计与文档工作流里它只产出噪声。默认 true 是因为伦理脱敏是**合规能力**，不能因噎废食；但操作者必须有办法关掉它。' },
  // v19.27.21（第三方全量审计-2026-11-19 §P2-1 新增）：常驻注入开关。
  //   病灶：H4 钩子在**每次** `system-prompt/assemble` 无条件追加约 400–600 B 的段（版本 + 变更面 +
  //   启动速查），而本包的价值只在「真的要写长文」时兑现——审核第三方审计时本会话从未用过论衡，
  //   却整轮挂着这块。**开关缺失**意味着操作者只能整包禁用才省得掉它。
  //   · `auto`（默认）：仅当**会话工作区已有论衡运行活动**时注入——判据 = `<cwd>/run/<项目>/status.md`
  //     或 `agents-log.md` 存在（这两个文件由 Phase 0/2 创建，是「本项目正在跑论衡」的最直接信号）。
  //     新项目开始前不注入：此时技能尚未加载，追加段里的「启动速查」也没有消费方；技能本体在加载时
  //     全文可见，不依赖这一段。
  //   · `always`：旧行为（每次注入）。给「想在任何会话都看到版本与变更面」的部署。
  //   · `never`：完全不注入（连版本自证行也不要）。
  //   边界（如实）：`auto` 的判据是**文件系统事实**，不是「模型是否加载过技能」——后者在
  //   `system-prompt/assemble` 的入参里不可得（宿主不传技能装载态）。故本键的语义是
  //   「**有在跑的论衡项目**才提醒」，不是「用过技能才提醒」。
  promptTail: { kind: 'enum', def: 'auto', values: ['auto', 'always', 'never'], why: '常驻注入开关（v19.27.21）：auto = 仅当会话工作区存在 run/<项目>/status.md 或 agents-log.md 时注入（默认）；always = 每次注入（旧行为）；never = 不注入。控制的是「论衡·按需追加」那段系统提示附录（约 400-600 B/轮）。' },
  panel: { kind: 'boolean', def: true, why: '运行面板（v18.90.0 新增，B 批）：等价 LUNHENG_PANEL=1。**v18.93.0 起默认 true = 装完即注册路由**（主人 2026-10-10 裁定「装完即用」）；**显式关闭**用 `LUNHENG_PANEL=0` 或本键 `false`（env 优先，见 panel.mjs）。**曾默认 false**——面板在 webServer 服务上新增一个**只读读面**（`/lunheng-panel/*`，可读 `<工作区>/run/**` 已存在的运行产物：status.md / 门摘要 / 产物清单 / 并可只读下载项目内产物），随载体监听地址暴露给能访问该地址的人（本机默认回环 127.0.0.1）；按本仓既有口径（新增暴露面默认关）原为显式开启，主人裁定改默认开后已在 `SECURITY.md` 同步披露该面与关闭方式。' },
})

/** 默认值（文档与测试引用此处；改这里即改默认）。 */
export const CONFIG_DEFAULTS = Object.freeze(
  Object.fromEntries(Object.entries(CONFIG_SPEC).map(([k, v]) => [k, v.def])),
)

const ENV_TRUE = (v) => v === '1' || v === 'true'

/** 兼容函数 disposer 与 Cordis 4 `ForkScope` 对象（带 `.dispose()` 方法）的统一释放器（反哺 N-04）。 */
function disposeHandle(d) {
  if (typeof d === 'function') d()
  else if (d && typeof d.dispose === 'function') d.dispose()
}
const isDisposable = (d) => typeof d === 'function' || typeof d?.dispose === 'function'

/**
 * standard-schema v1 形态的校验：合法 → `{value}`（已填默认值）；非法 → `{issues}`（交给 Cordis 抛 ValidationError）。
 * 非法配置**响亮失败**，不静默回落默认值——静默降级正是本包反复记录的缺陷形态。
 * @param config - loader 传入的原始配置（可为 undefined）。
 * @returns `{value}` 或 `{issues}`（与 standard-schema 契约一致，**同步**）。
 */
function validateConfig(config) {
  if (config !== undefined && (typeof config !== 'object' || config === null || Array.isArray(config))) {
    return { issues: [{ message: `论衡插件 config 必须是对象，收到 ${Array.isArray(config) ? 'array' : typeof config}` }] }
  }
  const raw = config ?? {}
  const issues = []
  for (const key of Object.keys(raw)) {
    if (!Object.hasOwn(CONFIG_SPEC, key)) {
      issues.push({ message: `不认识的配置键 "${key}"（可用：${Object.keys(CONFIG_SPEC).join(' / ')}）`, path: [key] })
    }
  }
  const value = { ...CONFIG_DEFAULTS }
  for (const [key, spec] of Object.entries(CONFIG_SPEC)) {
    if (!Object.hasOwn(raw, key)) continue
    const v = raw[key]
    if (spec.kind === 'boolean') {
      if (typeof v !== 'boolean') issues.push({ message: `config.${key} 必须是 boolean，收到 ${typeof v}`, path: [key] })
      else value[key] = v
    } else if (spec.kind === 'enum') {
      if (!spec.values.includes(v)) issues.push({ message: `config.${key} 必须是 ${spec.values.join(' / ')} 之一，收到 ${String(v)}`, path: [key] })
      else value[key] = v
    } else {
      // v18.69.0（批 6-A · P2 修复）：**先取整再判**。旧版先 `v <= 0` 再 `Math.floor`，
      //   0 < v < 1（如 0.5）通过检查后被静默规整为 0 → 下游 tools.js 把 0 视为
      //   「无超时/无上限」——配置者写的限流值被静默变成解除限流。
      if (typeof v !== 'number' || !Number.isFinite(v) || Math.floor(v) < 1) issues.push({ message: `config.${key} 必须是正整数（≥1，向下取整后不得为 0），收到 ${String(v)}`, path: [key] })
      else value[key] = Math.floor(v)
    }
  }
  return issues.length ? { issues } : { value }
}

export const Config = Object.freeze({
  '~standard': Object.freeze({ version: 1, vendor: 'lunheng-article-pipeline', validate: validateConfig }),
})

/**
 * 供 `apply()` 与测试使用的规范化入口：与 `Config['~standard'].validate` 同源，非法即抛。
 * （宿主经 `ctx.plugin(entry, config)` 加载时 Cordis 已校验一次；这里再校验是为「直接调用 apply」的路径兜底。）
 * @param config - 原始配置。
 * @returns 规范化后的配置对象。
 * @throws 当配置项非法时（消息列出全部 issue）。
 */
export function resolveConfig(config) {
  const result = validateConfig(config)
  if (result.issues) {
    throw new TypeError('论衡插件 config 非法：\n' + result.issues.map((i) => `  - ${i.message}`).join('\n'))
  }
  return result.value
}

/** Package root: this file lives in `lib/`, so the root is one level up.
 * (The entry MUST live in a directory listed in the package `files` whitelist —
 * the packaging checks require a built-artifact directory. Moving this file
 * without adjusting the relative path below makes `readFileSync` throw ENOENT
 * at apply time, which no static check can catch: only a runtime smoke test can.
 * That failure mode is covered by `tests/entry.test.mjs`.)
 */
const packageRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const skillDir = join(packageRoot, 'skills', 'lunheng-article-pipeline')

/**
 * Split the YAML frontmatter block from SKILL.md into routing fields and body.
 * A malformed or missing block falls back to the full text as the body and an
 * empty field map, so the registration still succeeds with its fallback copy.
 *
 * v18.2.4（审计 C.1）：行尾与 BOM 归一后再解析。此前用 `text.startsWith('---\n')`
 * 判定，而 `readFileSync(p, 'utf8')` **不做行尾归一**——SKILL.md 一旦是 CRLF 行尾
 * （Windows `core.autocrlf=true` 检出、或编辑器另存为 CRLF），首行是 `---\r\n`，
 * 判定为假 → frontmatter 整块**静默**退化成内置兜底描述，而 description/whenToUse
 * 恰是模型侧路由的唯一依据（`whenToUse` 丢失后连注册字段都会消失），静态门全绿也照样漏过。
 * @param text - raw SKILL.md content.
 * @returns parsed routing fields (present keys only), the instruction body, and
 *   whether the frontmatter block was actually recognized.
 */
function splitFrontmatter(text) {
  // 行尾归一（CRLF / 孤立 CR → LF）+ 去 BOM：两者都只影响解析，不影响正文语义。
  const norm = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  // 首行必须是 `---`，且必须有**成行**的闭合 `---`（缺闭合 = 未解析，不猜）。
  const match = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(norm)
  if (!match) return { fields: {}, body: norm, parsed: false }
  const meta = match[1]
  const body = norm.slice(match[0].length).replace(/^\n+/, '')
  const read = (key) => {
    const match = new RegExp(`^${key}:\\s*(.+)$`, 'm').exec(meta)
    return match?.[1]?.trim().replace(/^["']|["']$/g, '')
  }
  return {
    fields: { name: read('name'), description: read('description'), whenToUse: read('whenToUse') },
    body,
    parsed: true,
  }
}

/**
 * Build the entry's status reporter (v18.2.4，审计 C.3).
 *
 * 宿主带 Cordis `logger` 时走正规日志面，否则退回 `console.error`。此前 3 条
 * 「已注册 / 已启用」状态行**无条件**写 stderr，宿主每次启动都刷屏，而这些信息本就
 * 只对宿主日志有用。口径：`info`（成功）可被 `LUNHENG_QUIET=1` 静音；`warn`（降级 / 失败）
 * **不静音**——「静默降级」正是 v18.0.0 事故的形态，必须始终可见。
 * @param ctx - the plugin context (minimal hosts may carry no logger).
 * @param quiet - `true` 时静音 info 级（来自 Config.quiet 或 LUNHENG_QUIET，v18.2.6 起 Config 也生效）。
 * @returns a `(level, message) => void` reporter bound to this context.
 */
function makeReporter(ctx, quiet = false) {
  // v19.27.24（反哺 2026-11-30 F-25）：与本包「可选服务一律 ctx.get 并包 try、绝不裸读」的
  //   自订口径对齐。logger 是 Cordis 内建服务，`ctx.get('logger')` 正常可读；取不到时再退回
  //   属性访问（极简 ctx / 测试桩形态），最后才退回 stderr。
  let logger
  try { logger = typeof ctx?.get === 'function' ? ctx.get('logger') : undefined } catch { logger = undefined }
  if (!logger) { try { logger = ctx?.logger } catch { logger = undefined } }
  const silent = quiet || ENV_TRUE(process.env.LUNHENG_QUIET)
  return (level, message) => {
    if (level === 'info' && silent) return
    if (logger && typeof logger[level] === 'function') logger[level](message)
    else console.error(message) // 宿主无日志面时不丢信息（宁可见勿静默）
  }
}

// 本包版本读取已收口至共享叶子模块 `./pkg-version.mjs`（v19.27.24 · 反哺 P1-2），由入口与 `lib/panel.mjs` 单向共享。

/**
 * 「变更面」提示（v19.5.0 · T7 反哺 N-10）：升级后除版本号外，**还要告诉读者本次有几条行为变更、去哪看**。
 *
 * 为什么（实测）：本项目运行期插件由 v19.1.0 → v19.4.1（7 个小版本），而会话追加提示只给版本号与四步速查
 *   —— **不提示「本次含 N 条行为变更」**。19.4.0 新增的 **A11 授权串硬门**若未读 CHANGELOG，Phase 5 终验
 *   会直接硬 21（本项目靠主控逐版读 CHANGELOG 才发现并整改）。判据：**版本号只说明「变了」，
 *   变更面才说明「该读什么」**。
 *
 * 真源形态（机读，写在 `CHANGELOG.md` 的版本段内、标题行之下）：
 *   `<!-- 行为变更 N 条 | 锚点 = CHANGELOG.md § X.Y.Z（…） -->`
 *   字段名与条数**两侧都靠这段 HTML 注释携带**——`lib/**` 禁止当前版本字面量（`consistency-check` 规则 ㉚），
 *   故此处不得写死版本号；注释里写什么，提示里就原样带出什么（**不编造、不推算**）。
 *
 * 边界（如实）：
 *   ① 「条数」是 CHANGELOG 作者**显式登记**的变更面计数（不是本函数数出来的），故本函数只做**提取与转述**；
 *   ② 注释缺失 / 文件不可读 → 返回 `null` 并**在提示里如实标注「变更面未登记」**，
 *      仍给出 `CHANGELOG.md` 锚点（**不静默、也不猜一个数字**）；
 *   ③ `CHANGELOG` 全文只读**一次**（mtime 未变即不重读）——该事件挂在**每次模型装配**上，价格敏感。
 * @returns {{ count: number|null, anchor: string|null, headOnly: boolean }|null} 无提示可用时返回 null。
 */
let derivedChangeSurfaceCache = null
let changelogChangeSurfaceCache = null

/** 路径 A：优先读随包派生文件 `lib/change-surface.json`（缓存键同时绑定 mtime 与当前包版本，反哺 P1-4）。 */
function readChangeSurfaceFromDerived(curVer) {
  try {
    const abs = join(packageRoot, 'lib', 'change-surface.json')
    const mtime = statSync(abs).mtimeMs
    if (derivedChangeSurfaceCache && derivedChangeSurfaceCache.mtime === mtime && derivedChangeSurfaceCache.version === curVer) {
      return derivedChangeSurfaceCache.out
    }
    const j = JSON.parse(readFileSync(abs, 'utf8'))
    if (j && j.version === curVer && (j.count != null || j.anchor)) {
      const out = { count: j.count ?? null, anchor: j.anchor ?? null, headOnly: false, stale: false, from: 'change-surface.json' }
      derivedChangeSurfaceCache = { mtime, version: curVer, out }
      return out
    }
    // 版本不匹配（派生数据过期）→ 不采用，退回 CHANGELOG 分支
    derivedChangeSurfaceCache = { mtime, version: curVer, out: null }
    return null
  } catch {
    derivedChangeSurfaceCache = null
    return null
  }
}

/** 路径 B：开发树兜底解析包根 `CHANGELOG.md`（独立 mtime + version 缓存，避免与派生文件混用缓存键）。 */
function readChangeSurfaceFromChangelog(curVer) {
  const rel = 'CHANGELOG.md'
  try {
    const abs = join(packageRoot, rel)
    const mtime = statSync(abs).mtimeMs
    if (changelogChangeSurfaceCache && changelogChangeSurfaceCache.mtime === mtime && changelogChangeSurfaceCache.version === curVer) {
      return changelogChangeSurfaceCache.out
    }
    const text = readFileSync(abs, 'utf8')
    const head = text.slice(0, 200 * 1024)
    const all = [...head.matchAll(/<!--\s*行为变更\s*(\d+)\s*条\s*\|\s*锚点\s*=\s*([^（(]*)/g)]
      .map((m) => {
        const before = head.slice(0, m.index)
        const h = [...before.matchAll(/^##\s+([^\s—]+)/gm)].pop()
        return { count: Number(m[1]), anchor: m[2].trim(), ver: h ? h[1] : null }
      })
    const hit = all.find((x) => x.ver === curVer) || all[0]
    const out = hit
      ? { count: hit.count, anchor: hit.anchor, headOnly: head.length < text.length, stale: hit.ver !== curVer }
      : { count: null, anchor: rel, headOnly: false, stale: false }
    changelogChangeSurfaceCache = { mtime, version: curVer, out }
    return out
  } catch {
    // 读不到 = 随包目录里没有 CHANGELOG（发布物的 files 白名单不含它）——**如实说「读不到」，不假装知道**。
    changelogChangeSurfaceCache = null
    return { count: null, anchor: null, headOnly: false }
  }
}

function readChangeSurface() {
  const curVer = readPackageVersion()
  return readChangeSurfaceFromDerived(curVer) ?? readChangeSurfaceFromChangelog(curVer)
}

/**
 * Register the pipeline skill. Registration is an effect: the disposer
 * returned by `ctx.skills.register()` removes the contribution on unload.
 * @param ctx - Cordis context; the injected `skills` service is the hard
 *   dependency (its absence is a host-contract violation: it is reported and
 *   skipped, never a TypeError), while the C-group services stay optional.
 * @param config - loader 传入的插件配置（v18.2.6 起**真的被消费**了）。
 *   旧版签名是 `apply(ctx)`，而 Cordis 在插件无 `Config` 时会**原样传第二参数**
 *   （`cordis/lib/index.js:1067/:1070`）——于是 profile 补丁里的 `config:` 被静默丢弃。
 *   非法配置在 `resolveConfig()` 里**抛错**（加载期响亮失败），不静默回落默认值。
 */
export function apply(ctx, config) {
  // v18.90.3 诊断标记：**在任何可能抛错或延后的动作之前**先落一笔（两处：临时目录 + `$DSH_HOME`）。
  //   为什么放在第一句：前三版面板失效时，宿主里连一行痕迹都没有，无法区分「apply 没跑」还是
  //   「跑到一半死了」——那正是三轮错判的根源。这笔写完全同步、自身全包 try、绝不抛错。
  writePanelStatus({ stage: 'apply-enter' })
  // v18.90.5：**全包 try + 逐段阶段标记**（v19.27.24 修正此处旧注释的反向表述）：
  //   面板/技能/工具/钩子/写保护/命令各段自带局部 try 兜错（单段降级不拖垮整包），
  //   而顶层致命错（如非法 Config 校验失败）落盘异常原文与栈首行后**仍照旧抛给宿主**（见文末 catch）。
  try {
    const cfg = resolveConfig(config)
    const say = makeReporter(ctx, cfg.quiet)
    // ★ 面板注册**提到最前**：它只依赖 `ctx.inject(['webServer'], …)` 自带的服务等待，
    //   与技能注册 / SKILL.md 读取 / 后续任何一段都无关——后面的任何异常都拦不住它。
    writePanelStatus({ stage: 'apply-panel' })
    try {
      // v19.6.1（全量审计-2026-10-15 **P2-8**）：**收下 disposer**。旧实现丢弃 `registerPanel` 的返回值
      //   ——而本文件里工具 / guard / 命令三处都收了（`disposers.push(d…)`），这是**全仓唯一例外**；
      //   后果：HMR / 插件重载下**前缀路由可能残留**（重复挂载 → 同路径多次注册，行为随宿主实现而异）。
      //   现按同款模式：拿回 disposer，交 `ctx.effect` 托管（卸载时自动调用）。
      const dPanel = registerPanel(ctx, cfg, say)
      if (typeof dPanel === 'function') {
        // `ctx.effect(fn)` 的契约是「fn 返回 disposer」——这里直接返回它即可。
        // 用可选调用：极简 ctx（无 effect）下不因这一步影响后面的技能注册。
        try { ctx.effect?.(() => dPanel) } catch { /* 宿主无 effect → 退回宿主生命周期，不阻断注册 */ }
      } else if (dPanel) {
        writePanelStatus({ stage: 'panel-disposer-shape', error: `非函数：${typeof dPanel}` })
      }
    } catch (e) {
      writePanelStatus({ stage: 'panel-threw', error: String(e?.message || e).slice(0, 300) })
    }
    writePanelStatus({ stage: 'apply-skill' })
    const skillPath = join(skillDir, 'SKILL.md')
    const { fields, body, parsed } = splitFrontmatter(readFileSync(skillPath, 'utf8'))
  // 技能名唯一真源 = frontmatter `name`（缺省回落包内字面量）；两者不一致时**响亮提示**，
  // 因为宿主按 name 去重、`resourceBase` 又是按目录给的，不一致会造成「注册名 ≠ 目录名」的隐性错位。
  const skillName = fields.name ?? name
  if (fields.name && fields.name !== name) {
    say('warn', `· 论衡技能名不一致：SKILL.md frontmatter "${fields.name}" ≠ 包名 "${name}"——将以 frontmatter 为准注册。`)
  }
  // N-1③：版本自证行（`LUNHENG_QUIET` / `config.quiet` 可静音；warn 永不静音）。
  say('info', `· 论衡 v${readPackageVersion()}（bundle 入口已执行；主技能 ${skillName}）`)
  // 审计 C.2：解析失败此前**静默**退回兜底 description——模型侧路由字段丢了却没有任何信号。
  if (!parsed) {
    say(
      'warn',
      `· 论衡技能 frontmatter 未解析（SKILL.md 首行不是成行 \`---\` 或缺闭合行）：${skillPath}` +
        ' —— 已退回内置兜底 description，whenToUse 未注册；请检查该文件是否被 CRLF / 前置空行 / BOM 破坏。',
    )
  }
  // 审计 E.2（v18.2.4）：`skills` 是 `inject` 声明的**硬依赖**——合规宿主在 apply 前就已就绪，
  //   故这条不是「降级」分支而是「宿主违约」分支：响亮点名后**跳过注册**，但 C 组可选能力照常安装
  //   （入口不因缺一个服务就整体崩掉）。此前缺失时抛的是
  //   `Cannot read properties of undefined (reading 'register')`——一句话能说清的事不该以 TypeError 出现。
  //
  // v18.7.1（论衡 l 嵌 lunheng-commands）：除主技能外，**自动注册** `skills/lunheng-commands/SKILL.md`
  //   作为第二个技能——让 `dsh plugin add lunheng-article-pipeline` 自动获得 13 个 `/lunheng -X` 口令
  //   （v19.27.8 增 `-gate` / `-abort` 后为 13；v19.27.24 更正此处旧注释的「11 个」——计数真源 =
  //    `skills/lunheng-commands/scripts/route-command.mjs` 的 COMMANDS 表，`lib/**` 不在 consistency-check 扫描面内）
  //   其中只有 `/lunheng-status`、`/lunheng-stats` 是 `ctx.commands` 注册的宿主命令，其余为技能侧口令。
  //   失败回退：lunheng-commands 缺 SKILL.md → 仅警告，不阻塞主技能注册。
  try {
    if (ctx?.skills?.register) {
      // v19.11.2（反哺 2026-10-17 §P2-6）：**收下两次注册的 disposer 并返回组合 disposer**。
      //   病灶：旧实现的 `ctx.effect(() => { … })` 回调**没有任何 return** —— 而 `ctx.skills.register()`
      //   的返回值正是「卸载时移除该贡献」的注销器（本文件 :289-290 的头注释就是这么写的）。
      //   后果：HMR / 插件重载后技能可能残留（与 v19.6.1 修的 panel P2-8 同型）。测试桩的 `register()`
      //   不返回 disposer，故这条只能靠「结构正确」而非测试发现——此处不做无法验证的断言，只做对的事。
      ctx.effect(() => {
      const skillDisposers = []
      // 主技能：论衡
      skillDisposers.push(ctx.skills.register({
        name: skillName,
        source: 'runtime',
        description:
          fields.description ??
          '论衡：多 Agent 深度长文流水线（学术论文 / 商业评论 / 行业分析 / 公众号）。',
        ...(fields.whenToUse ? { whenToUse: fields.whenToUse } : {}),
        content: body,
        resourceBase: { kind: 'directory', path: skillDir },
      }))
      // 子技能：lunheng-commands（v18.7.1 嵌入）
      const cmdSkillDir = join(packageRoot, 'skills', 'lunheng-commands')
      const cmdSkillPath = join(cmdSkillDir, 'SKILL.md')
      if (existsSync(cmdSkillPath)) {
        try {
          const cmdParsed = splitFrontmatter(readFileSync(cmdSkillPath, 'utf8'))
          const cmdName = cmdParsed.fields.name ?? 'lunheng-commands'
          if (cmdName === skillName) {
            say('warn', `· lunheng-commands SKILL.md frontmatter "${cmdParsed.fields.name}" 与主技能同名——已跳过子技能注册以避免名称冲突`)
          } else {
            skillDisposers.push(ctx.skills.register({
              name: cmdName,
              source: 'runtime',
              description:
                cmdParsed.fields.description ??
                '论衡集成斜杠命令薄壳：/lunheng -draft/-cite/-audit/-journal/-ppt/-history/-rollback/-resume/-status/-stats/-gate/-abort/-help。',
              ...(cmdParsed.fields.whenToUse ? { whenToUse: cmdParsed.fields.whenToUse } : {}),
              content: cmdParsed.body,
              resourceBase: { kind: 'directory', path: cmdSkillDir },
            }))
            say('info', `· 子技能已注册：${cmdName}（13 个 /lunheng 命令；薄壳 wrapper 不引入新角色 / 新 M 门）`)
          }
        } catch (e) {
          say('warn', `· lunheng-commands SKILL.md 解析失败（不影响主技能）：${String(e?.message || e).slice(0, 120)}`)
        }
      } else {
        say('info', `· lunheng-commands 子技能未找到：${cmdSkillPath}——13 个 /lunheng 命令不可用（论衡主流程仍 100% 运行）`)
      }
      // v19.11.2（P2-6）：组合 disposer —— 卸载时逐个注销，任一失败不阻断其余。
      return () => {
        for (const d of skillDisposers) {
          try { if (typeof d === 'function') d() } catch { /* 单个注销失败不阻断其余 */ }
        }
      }
    })
  } else {
    say(
      'warn',
      '· 论衡技能未注册：宿主 ctx 缺 `skills` 服务（inject 声明的硬依赖未满足）——' +
        '原生工具 / 机制写保护 / 人类命令仍会尝试安装。',
    )
  }

  // v18.90.5（真实宿主定位）：技能注册自带兜底——**它抛错不得阻断其后的工具 / 写保护 / 人类命令**。
  //   实测手法：把 `ctx.skills.register` 换成「抛 duplicate skill」的桩跑 apply，栈首行直指这一行；
  //   宿主侧最可能的形态就是「宿主已按包扫描注册过同名技能 ⇒ 重复注册被拒」。
  //   本项目既有立场（入口不因缺一个服务整体崩掉）在这里同样适用：**警告 + 继续**。
  } catch (e) {
    writePanelStatus({ stage: 'skill-threw', error: String(e?.message || e).slice(0, 300) })
    say('warn', `· 论衡技能注册失败（原生工具 / 写保护 / 人类命令继续安装）：${String(e?.message || e).slice(0, 140)}`)
  }

  // ── C 组（v18.1.0）：原生工具 / 机制写保护 / 人类命令 ──────────────────────
  // 设计要点（官方依据见各模块头注释）：
  //   · 这些是**可选能力**：宿主缺 `tools` / `commands` 服务或缺 `@deepseek-ai/dsh-tools` 包时
  //     **只降级、不拖垮入口**（技能注册是第一职责；v18.0.0「入口 import 失败 → 技能不注册」的形态不可重演）；
  //   · 异步安装包在 `ctx.effect()` 里：任何一步失败都只打印一行提示，注册顺序与卸载语义不变。
  //   · v18.2.6：授权例外除 env 外也接受 `Config.allowMechanismEdit`（旧版 guard.js 注释声称有这个开关，
  //     而入口当时不接 config——文档承诺未实装，本次补上）。
  const allowMechEdit = () => cfg.allowMechanismEdit || ENV_TRUE(process.env.LUNHENG_ALLOW_MECH_EDIT)
  // ── 运行面板：注册**已上移到本函数开头的 `apply-panel` 段**（v18.90.5）──────────────
  // 历史（三次定位，全部保留以便后人不再重踩）：
  //   v18.90.0/18.90.1 放在下面那条异步链的**尾段**——链上每块后都有 `if (!alive) { …; return }`
  //     （alive 由 effect 的 disposer 置位，宿主启动期会**多次 reconcile** 反复处置/重建 fiber）
  //     ⇒ 尾段工作被静默吞掉；
  //   v18.90.2 移到「同步段」但仍**包在 `ctx.effect` 里**——宿主实测依然一行标记都没写；
  //   v18.90.3 改为 `apply` 体内**直接调用**，但位置在技能注册**之后**——宿主实测只留下
  //     `stage:"apply-enter"` ⇒ 技能那段抛错把它整段跳过了（v18.90.5 用阶段标记 + 栈首行查明）；
  //   v18.90.5 定型：**标记最前、面板注册第二、技能注册第三**，且各段各自兜错。
  // 严禁在别处再调用一次：重复注册会重复挂载路由。
  ctx.effect(() => {
    const disposers = []
    let alive = true
    // v19.27.28（DSH 0.4.0-rc.1 兼容修订）：可选服务（tools / commands）在 apply 的异步尾段可能**尚未就绪**——
    //   旧实现 `ctx.get('tools')` 取到 undefined 后静默 `return []`，4 个原生工具在真实宿主体上直接消失。
    //   这里与面板（registerPanel）同一模式：当场能拿到就立即安装；拿不到且 ctx 有 `inject` 时
    //   `ctx.inject([service], …)` **等服务到位**再安装（服务迟到也接得住；fiber 处置后回调不执行）。
    //   两者都不可用（极简桩 / 无此能力）时退回立即调用，由安装函数按「缺服务」如实降级。
    const whenService = (service, label, install) => {
      let svc = null
      try { svc = typeof ctx?.get === 'function' ? ctx.get(service) : null } catch { svc = null }
      const run = (scope) => {
        try {
          const r = install(scope)
          if (r && typeof r.then === 'function') {
            r.catch((e) => say('warn', `· ${label}安装失败（不影响技能）：${String(e?.message || e).slice(0, 120)}`))
          }
        } catch (e) {
          say('warn', `· ${label}安装失败（不影响技能）：${String(e?.message || e).slice(0, 120)}`)
        }
      }
      if (svc) { run(ctx); return }
      if (typeof ctx?.inject === 'function') {
        const off = ctx.inject([service], (scope) => { run(scope); return undefined })
        disposers.push(() => { try { disposeHandle(off) } catch { /* 已释放 */ } })
        say('info', `· 宿主 ${service} 服务尚未就绪——已通过 ctx.inject 等待，就绪后安装${label}`)
        return
      }
      run(ctx)
    }
    ;(async () => {
      whenService('tools', '论衡原生工具', async (scope) => {
        const { installLunhengTools } = await import('./tools.js')
        const d = await installLunhengTools(scope, {
          skillRoot: skillDir,
          report: say,
          scriptTimeoutMs: cfg.scriptTimeoutMs,
          scriptMaxOutputBytes: cfg.scriptMaxOutputBytes,
          handoffLevel: cfg.handoffLevel,
        })
        if (!alive) { for (const x of d) try { disposeHandle(x) } catch { /* 已卸载 */ } ; return }
        disposers.push(...d)
        if (d.length) say('info', `· 论衡原生工具已注册：${d.length} 个（lunheng_m_gate / lunheng_char_count / lunheng_handoff_check / lunheng_ethics_sanitize；读取与校验只读，m_gate 传 report 时写门报告）`)
        else say('warn', '· 论衡原生工具未注册：宿主未提供 `tools.register` 服务（不影响技能；重开会话或检查宿主 tools 插件）')
      })
      // H2（v18.60.1 起；v19.27.24 E1 拆出纯函数 `./ethics-hook.mjs`）：tools/post-execute 自动伦理脱敏监听器。
      //   入口保留 3 参 waterfall `(exec, result, next)` 薄包装以便规则 ⑮ / host-contract.test 直接核对签名；
      //   聚合、判定与标记拼装全部在纯函数 `computeEthicsDecision()` 中完成（绝不写入深冻的 `result`）。
      try {
        const { sanitize, loadDicts, COVERAGE_LINE } = await import('./ethics-sanitize.js')
        const dicts = loadDicts(skillDir)
        const dH2 = ctx.on('tools/post-execute', async (exec, result, next) => {
          const decided = (await next()) ?? { kind: 'accept' }
          try {
            return computeEthicsDecision({
              exec,
              result,
              decided,
              cfg,
              defaultMaxBlockChars: CONFIG_DEFAULTS.hookMaxBlockChars,
              defaultMaxTotalChars: CONFIG_DEFAULTS.hookMaxTotalChars,
              dicts,
              sanitize,
              coverageLine: COVERAGE_LINE,
              createId: randomUUID,
            })
          } catch (e) {
            // 降级必须可观察：catch 内至少报一次 warn，按下游裁决原样放行。
            try { say('warn', `· H2 伦理脱敏监听器判定异常（${String(e?.message || e).slice(0, 120)}）——本次不注入标记，按下游裁决原样放行。`) } catch { /* say 自身不可用时不二次抛 */ }
            return decided
          }
        })
        if (!alive) { try { disposeHandle(dH2) } catch { /* 已卸载 */ } return }
        if (dH2) disposers.push(dH2)
        say('info', '· H2 伦理脱敏监听器已挂（tools/post-execute → basic 模式，仅对材料类工具触发）')
      } catch (e) {
        say('warn', `· H2 伦理脱敏监听器安装失败（不影响技能）：${String(e?.message || e).slice(0, 120)}`)
      }

      // 注：H5（file-watcher:change）、H7（agent/request）、H3（assistant/chunk）三项死监听器均已移除
      // （沿革见 CHANGELOG v18.62.1 / v18.76.0；分档路由由 `examples/preset/agent.cordis.yml` 承载）。

      // H4（v19.27.24 F-13 改走 `systemPrompt.section`；E1 抽离至 `./prompt-tail.mjs`）：按需追加系统提示段。
      try {
        const dH4 = installPromptTail(ctx, {
          cfg,
          say,
          getVersion: readPackageVersion,
          getChangeSurface: readChangeSurface,
        })
        if (!alive) { try { disposeHandle(dH4) } catch { /* 已卸载 */ } return }
        if (dH4) disposers.push(dH4)
        if (isDisposable(dH4)) say('info', '· H4 提示词追加已注册（systemPrompt.section，仅追加不覆盖）')
      } catch (e) {
        say('warn', `· H4 systemPrompt.section 提示词追加安装失败（不影响技能）：${String(e?.message || e).slice(0, 120)}`)
      }

      whenService('tools', '论衡机制写保护', async (scope) => {
        const { installMechanismGuard } = await import('./guard.js')
        // 受保护根 = 审计定义的「机制文件」范围：技能体（SKILL.md / AGENTS.md / references/** / scripts/**）
        //   + 包级 `cordis.patch.yml` + 入口目录 `lib/` + 仓库级门 `scripts/`（**仅当它存在**——
        //   npm 装包后仓库级 `scripts/` 不随包，旧版登记的是个死路径）。
        //   **不含** docs / README / CHANGELOG（文档可自由改，不受机制否决）。
        //   v19.27.16（全量静态审计 R-07）：**纳入 package.json**——它定义 `main` / `dsh.bundle.patch`
        //   / `files`，改它等同于改加载面；旧清单没收，属防御纵深缺口。
        // v18.2.6：额外把「同名技能的其它落点（rank 100/200/400/500）」纳入——见 guard.js 的 mirrorRoots()；
        //   只保护包内那一份，等于保护了一份**没人读**的文件。
        const mechRoots = [
          skillDir,
          // v18.16.0（B-1 反哺）：内嵌子技能 skills/lunheng-commands/ 也纳入受保护根——
          //   该子技能的 SKILL.md 定义 13 个 /lunheng 命令、其 scripts/route-command.mjs 还是
          //   consistency-check 规则 ⑳（命令数真源）的**唯一真源**。guard 只保护主技能等于
          //   留下半条规则可被悄悄改写。
          ...(existsSync(join(packageRoot, 'skills', 'lunheng-commands')) ? [join(packageRoot, 'skills', 'lunheng-commands')] : []),
          join(packageRoot, 'lib'),
          join(packageRoot, 'cordis.patch.yml'),
          join(packageRoot, 'package.json'),
          ...(existsSync(join(packageRoot, 'scripts')) ? [join(packageRoot, 'scripts')] : []),
        ]
        const d = installMechanismGuard(scope, {
          mechanismRoots: mechRoots,
          skillName,
          // v18.69.0（批 6-A）：子技能同名副本（.dsh/skills/lunheng-commands 等）一并纳入镜像根
          mirrorSkillNames: ['lunheng-commands'],
          allowed: allowMechEdit,
          report: say,   // v18.57.x（审计修订 P2）：降级原因必须打出来，不得静默不装
        })
        if (!alive) { try { d?.() } catch { /* 已卸载 */ } return }
        if (d) {
          disposers.push(d)
          say(
            'info',
            '· 论衡机制文件写保护已启用（write/edit 类工具对技能包内路径一律否决；主人授权时设 LUNHENG_ALLOW_MECH_EDIT=1 或在插件行 config 写 allowMechanismEdit: true）',
          )
        }
      })
      whenService('commands', '论衡人类命令', async (scope) => {
        const { installStatusCommand, installStatsCommand } = await import('./commands.js')
        const d1 = installStatusCommand(scope, { cwd: process.cwd() })
        const d2 = installStatsCommand(scope, { cwd: process.cwd(), skillRoot: skillDir, scriptTimeoutMs: cfg.scriptTimeoutMs })
        if (!alive) { for (const d of [d1, d2]) try { d?.() } catch { /* 已卸载 */ } return }
        if (d1) disposers.push(d1)
        if (d2) disposers.push(d2)
        if (d1 || d2) say('info', '· 论衡人类命令已注册：/lunheng-status（单项目进展）＋ /lunheng-stats（跨项目遥测看板），均不产生模型消息')
      })
      // v18.90.0（B 批）运行面板的注册**已上移到 `apply` 的同步段**——注册调用本身在
      //   `apply-panel` 段**直接执行**（见上方 registerPanel 调用），这里只把它的 disposer
      //   交给一个独立的 effect 托管；v19.27.24 更正旧注释（原文写「见本函数开头的 ctx.effect」，
      //   与实际实现不符）。
      //   v18.90.2 实测教训：放在这条异步链的尾段会在「宿主启动期反复 reconcile → fiber 被处置」时
      //   被前面的 `if (!alive) return` 早退吞掉，且此后不再有更新 ⇒ **面板永不注册**（env/config 都白设）。
    })()
    return () => {
      alive = false
      for (const d of disposers) { try { disposeHandle(d) } catch { /* 卸载期失败不抛 */ } }
    }
  })
  } catch (e) {
    // 兜底：任何一段抛错都在此留下**带阶段的**痕迹（异常原文 + 栈首行），然后**照旧抛给宿主**——
    //   「非法配置在加载期响亮失败」是本包的既有设计（tests/panel.test.mjs 有断言），不能因为要诊断就吞掉。
    //   与 v18.90.4 的唯一差别是：**面板注册已经在这之前完成**（见开头 `apply-panel` 段），
    //   所以响亮失败不再以「面板永不挂载」为代价。技能注册另有自己的兜底（`skill-threw`，只警告继续）。
    writePanelStatus({
      stage: 'apply-threw',
      error: String(e?.message || e).slice(0, 300),
      stackHead: String(e?.stack || '').split('\n').slice(0, 4).join(' | ').slice(0, 600),
    })
    throw e
  }
}
