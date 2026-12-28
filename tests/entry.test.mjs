// 入口回归测试（v18.0.0 新增）
//
// 为什么必须有这一条：包面静态检查（dsh-plugin-dev check / repo-hygiene-check）**不执行 `apply`**，
// 因此「入口能 import、但 apply 一跑就崩」这类缺陷静态门全绿也照样漏过。v18.0.0 发布前实测踩到过一次：
// 入口从包根移入 `lib/` 后未同步调整相对路径 → `readFileSync(<包根>/lib/SKILL.md)` ENOENT →
// 技能注册失败，而当时的两个静态门全绿（教训 #152）。
//
// 本测试用最小 ctx 真正执行 `apply`，把「入口 → SKILL.md → 技能目录」这条路径钉在 CI 里：
//   ① 入口导出的契约（name / inject / apply 形态）；
//   ② `apply` 确实调用 `ctx.effect`（注册即可逆，卸载自动清理）；
//   ③ 注册字段（name / source / description / whenToUse / content / resourceBase）齐备且指向真实目录；
//   ④ resourceBase 目录下 SKILL.md / references/ / scripts/ 真实存在（渐进披露的相对引用前提）。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'   // v19.6.1（审计 F-1）：构造「工作区与 tmpdir 之外」的路径
import { fileURLToPath, pathToFileURL } from 'node:url'
import { PIPE_SPAWN_BLOCKED, skipWhen, settle, withEnv, mkProject, tmp } from './_fixtures.mjs'   // v18.16.0（F-1 反哺 · 共享 settle）；v18.18.0（F-6 · withEnv）；v19.6.0（+mkProject/tmp：工具面旗标接线用例）

const HERE = dirname(fileURLToPath(import.meta.url))
const PACKAGE_ROOT = join(HERE, '..')
const ENTRY = join(PACKAGE_ROOT, 'lib', 'index.js')

/** 最小 ctx：只实现入口消费的能力（effect + skills.register），并可选提供 tools / commands 服务。
 *  v18.1.0：`ctx.get(name)` 是官方「可选依赖」的取法（guide L139），入口用它取 tools/commands/…，
 *  故这里按需注入，用来同时覆盖「有服务」与「无服务（降级）」两条路径。 */
function makeCtx({ tools = false, commands = false } = {}) {
  const captured = { registrations: [], disposers: 0, effects: 0, tools: [], guards: 0, commands: [], commandResults: [] }
  const services = {}
  if (tools) {
    services.tools = {
      register(definition) { captured.tools.push(definition); return () => { captured.toolsDisposed = (captured.toolsDisposed || 0) + 1 } },
      guard(fn) { captured.guards += 1; captured.guardFn = fn; return () => { captured.guardDisposed = true } },
    }
  }
  if (commands) {
    services.commands = { register(definition) { captured.commands.push(definition); return () => { captured.commandDisposed = true } } }
  }
  const ctx = {
    get(name) { return services[name] },
    effect(fn) {
      captured.effects += 1
      const disposer = fn()
      return () => {
        captured.disposers += 1
        if (typeof disposer === 'function') disposer()
      }
    },
    skills: {
      register(definition) {
        captured.registrations.push(definition)
        return () => {}
      },
    },
  }
  return { ctx, captured }
}

/** 等入口里那次异步安装（动态 import + 注册）落定。
 *  入口把安装包在 `ctx.effect()` 的异步 IIFE 里，测试要等到微任务队列被冲刷（导入缓存命中时极快）。 */
// v18.16.0（F-1 反哺）：本地 40 ms 固定实现已上提到 _fixtures.mjs；此处直接用 import 来的版本。

test('入口契约：name / inject / apply 形态符合 DSH 插件约定', async () => {
  const mod = await import(pathToFileURL(ENTRY).href)
  assert.equal(mod.name, 'lunheng-article-pipeline', 'entry must export the plugin name')
  assert.deepEqual(mod.inject, ['skills'], 'entry must declare the skills service as a dependency')
  assert.equal(typeof mod.apply, 'function', 'entry must export apply(ctx)')
  assert.ok(existsSync(ENTRY), `entry file must exist: ${ENTRY}`)
})

test('apply 注册技能：字段齐备 + resourceBase 指向真实技能目录', async () => {
  const mod = await import(pathToFileURL(ENTRY).href)
  const { ctx, captured } = makeCtx()
  mod.apply(ctx)

  assert.ok(captured.effects >= 1, 'apply must register through ctx.effect (reversible registration)')
  assert.equal(captured.registrations.length, 2, 'apply must register main skill + lunheng-commands sub-skill (v18.7.1)')

  const reg = captured.registrations[0]
  assert.equal(reg.name, 'lunheng-article-pipeline')
  // source 必须是 'runtime'，**不是 'bundled'**（v18.2.6 审计 B-6 / P2-13 修）：
  //   宿主对 `ctx.skills.register()` 注册进来的技能，候选 rank **恒取 `RUNTIME_RANK = 250`**——注册接口
  //   并不接受 rank，插件也无法自报 rank。而官方 rank 表里 `bundled` 是 **600**（最低优先级）。
  //   于是旧写法自贴 `source: 'bundled'` 会让任何**按 rank 表读**这份注册的人和工具误判优先级
  //   （以为「包内技能优先级最低、会被项目级副本顶替」），而实际运行期语义是 250。改 'runtime' 后
  //   字段与宿主实际使用的 rank 语义一致；`lib/index.js` 内 `source: 'runtime'` 处有同源注释。
  assert.equal(reg.source, 'runtime', "注册 source 必须与宿主实际使用的 RUNTIME_RANK=250 语义一致，不得自贴 'bundled'（官方 rank 表里 bundled = 600）")
  assert.ok(typeof reg.description === 'string' && reg.description.length > 0, 'description is required for the model catalogue')
  assert.ok(typeof reg.whenToUse === 'string' && reg.whenToUse.length > 0, 'whenToUse carries the routing boundary')
  assert.ok(typeof reg.content === 'string' && reg.content.length > 1000, 'skill body must be the SKILL.md body')

  // 前端 matter 必须已被剥离：正文不得以 `---` 开头（否则 frontmatter 会作为指令正文污染技能）
  assert.ok(!reg.content.startsWith('---'), 'frontmatter must be stripped from the registered body')
  assert.ok(!/^name:\s*"lunheng-article-pipeline"/m.test(reg.content), 'frontmatter keys must not leak into the body')

  // resourceBase 必须是目录且真实存在——这是 references/** 与 scripts/** 相对引用的前提
  assert.deepEqual(reg.resourceBase?.kind, 'directory')
  const skillDir = reg.resourceBase?.path
  assert.ok(typeof skillDir === 'string' && skillDir.length > 0, 'resourceBase.path is required')
  assert.ok(skillDir.endsWith(join('skills', 'lunheng-article-pipeline')), `resourceBase must point at the packaged skill dir, got: ${skillDir}`)

  // 路径回归（教训 #152）：入口移动 / files 白名单变化后，这里会立刻红
  for (const rel of ['SKILL.md', 'references', 'scripts']) {
    assert.ok(existsSync(join(skillDir, rel)), `resourceBase 下缺 ${rel}：${join(skillDir, rel)}`)
  }

  // 注册正文应与 SKILL.md 的正文段一致（防止入口读到别的文件）
  const raw = readFileSync(join(skillDir, 'SKILL.md'), 'utf8')
  const body = raw.slice(raw.indexOf('\n---', 4) + 4).replace(/^\n+/, '')
  assert.equal(reg.content, body, 'registered content must equal the SKILL.md body')

  // 卸载可逆：disposer 可调用
  const disposer = ctx.effect(() => () => {})
  assert.equal(typeof disposer, 'function')
})

// ===== v18.1.0（C 组）：原生工具 / 机制写保护 / 人类命令 =====
// 关键设计约束：这三者都是**可选能力**——宿主缺服务或缺包时只降级，**技能注册必须照常**。
test('C 组降级：宿主无 tools / commands 服务时，技能仍注册且不抛错', async () => {
  const mod = await import(pathToFileURL(ENTRY).href)
  const { ctx, captured } = makeCtx() // 不注入任何服务
  mod.apply(ctx)
  await settle()
  assert.equal(captured.registrations.length, 2, '缺 tools/commands 服务不得影响技能注册（主 + 子，v18.7.1）')
  assert.equal(captured.tools.length, 0)
  assert.equal(captured.commands.length, 0)
  assert.equal(captured.guards, 0)
})

test('C 组：tools / commands 服务晚到（ctx.get 暂取不到）→ ctx.inject 等就绪后注册 4 工具 + 写保护 + 2 命令（v19.27.28）', async () => {
  const mod = await import(pathToFileURL(ENTRY).href)
  const captured = { registrations: [], tools: [], commands: [], guards: 0, effects: 0 }
  const waiters = []
  const ctx = {
    get() { return undefined }, // 真实 0.4.0-rc.1 桌面 profile 的形态：apply 异步尾段拿不到服务
    effect(fn) { captured.effects += 1; return fn() },
    skills: { register(def) { captured.registrations.push(def); return () => {} } },
    inject(names, cb) { waiters.push({ names, cb }); return () => {} },
  }
  mod.apply(ctx)
  await settle()
  assert.equal(captured.registrations.length, 2, '技能注册不依赖工具服务')
  assert.equal(captured.tools.length, 0, '前提：服务未到位前不得带病直接注册')
  assert.ok(waiters.some((w) => w.names.includes('tools')), '必须通过 ctx.inject([\'tools\']) 等待服务到位')
  assert.ok(waiters.some((w) => w.names.includes('commands')), '必须通过 ctx.inject([\'commands\']) 等待服务到位')
  for (const w of waiters) {
    if (w.names.includes('tools')) {
      const tools = {
        register(def) { captured.tools.push(def); return () => {} },
        guard(fn) { captured.guards += 1; return () => {} },
      }
      w.cb({ get: (n) => (n === 'tools' ? tools : undefined) })
    }
    if (w.names.includes('commands')) {
      const commands = { register(def) { captured.commands.push(def); return () => {} } }
      w.cb({ get: (n) => (n === 'commands' ? commands : undefined) })
    }
  }
  await settle()
  assert.equal(captured.tools.length, 4, '服务到位后必须注册 4 个原生工具（含按角色名派生的四个定义）')
  assert.deepEqual(captured.tools.map((t) => t.name).sort(), [
    'lunheng_char_count', 'lunheng_ethics_sanitize', 'lunheng_handoff_check', 'lunheng_m_gate',
  ])
  assert.equal(captured.guards, 1, '写保护 guard 也必须等 tools 服务到位后注册')
  assert.equal(captured.commands.length, 2, '/lunheng-status 与 /lunheng-stats 必须等 commands 服务到位后注册')
})

test('C 组：注册 4 个原生工具（m_gate report 可写门报告），规范值可复算（真跑一次 M 门与字数）', {
  // v18.2.6：带探测的条件跳过（不是无条件 skip）。本用例要**真跑随包脚本**，而工具在**测试进程内**
  //   `spawn`（`lib/tools.js` 的 `runScript`），受限 DSH 会话（workspace-write 沙箱）禁止被围栏进程
  //   开命名管道 → 必红。恒红会训练人无视红灯，故探测到该环境即带理由跳过；**CI / 无沙箱 host shell
  //   下探测为假 → 照常执行，强度不变**。探测实现见 tests/_fixtures.mjs 的 PIPE_SPAWN_BLOCKED。
  skip: skipWhen(PIPE_SPAWN_BLOCKED, '宿主禁止子进程开命名管道（探测：对 process.execPath 做 spawn 管道 → EPERM）——本用例需在测试进程内真跑随包脚本（`lib/tools.js` 的 runScript）。请在无文件沙箱的 host shell 或 CI 复核；受限 DSH 会话下无法执行，且**不得用 LLM 断言替代机检结论**。'),
}, async () => {
  // 裸仓库 / CI 没有宿主包 `@deepseek-ai/dsh-tools`，故注入**契约等价**的替身：
  //   真 defineTool 负责参数校验/规范值冻结，这里只需要它把定义原样返回（本用例断言的是**本包的行为**）。
  const fakeDefineTool = (def) => def
  const { installLunhengTools } = await import(pathToFileURL(join(PACKAGE_ROOT, 'lib', 'tools.js')).href)
  const regs = []
  const ctx = { get: (n) => (n === 'tools' ? { register: (d) => { regs.push(d); return () => {} } } : undefined) }
  const disposers = await installLunhengTools(ctx, {
    skillRoot: join(PACKAGE_ROOT, 'skills', 'lunheng-article-pipeline'),
    defineToolFactory: async () => ({ defineTool: fakeDefineTool }),
    scriptTimeoutMs: 120000,   // v19.27.24：入口总是传 `Config.scriptTimeoutMs`（默认 120000），测试照此传
  })
  assert.equal(disposers.length, 4, '应返回 4 个 disposer')
  assert.equal(regs.length, 4, '应注册 lunheng_m_gate / lunheng_char_count / lunheng_handoff_check / lunheng_ethics_sanitize 四个工具')
  const names = regs.map((t) => t.name).sort()
  assert.deepEqual(names, ['lunheng_char_count', 'lunheng_ethics_sanitize', 'lunheng_handoff_check', 'lunheng_m_gate'])

  // v19.27.24（F-15）：三个脚本型工具必须声明协作式超时预算，宿主 `guard/timeout-policy`
  //   据此产出可路由的 `TOOL_TIMEOUT`；纯函数工具（ethics_sanitize）不声明（它不观察 signal，
  //   声明超时等于承诺一个做不到的取消）。
  for (const n of ['lunheng_m_gate', 'lunheng_char_count', 'lunheng_handoff_check']) {
    const tool = regs.find((t) => t.name === n)
    assert.equal(typeof tool.timeoutMs, 'number', `${n} 必须声明 timeoutMs（协作式超时）`)
    assert.ok(tool.timeoutMs > 0 && Number.isFinite(tool.timeoutMs), `${n} 的 timeoutMs 必须是正有限数`)
  }
  assert.equal(
    regs.find((t) => t.name === 'lunheng_ethics_sanitize').timeoutMs,
    undefined,
    'ethics_sanitize 是同步纯函数，不得声明 timeoutMs（无法协作取消）',
  )

  const charTool = regs.find((t) => t.name === 'lunheng_char_count')
  assert.equal(charTool.parameters?.file?.required, true, 'file 参数必填')
  assert.ok(charTool.output?.schema, '必须声明 canonical output schema')
  assert.equal(typeof charTool.output.render, 'function', '必须提供人类可读 render')

  // 真跑：拿一个真实文件（SKILL.md）算一次字数，断言返回的是**规范值**而不是散文
  const skillMd = join(PACKAGE_ROOT, 'skills', 'lunheng-article-pipeline', 'SKILL.md')
  const value = await charTool.execute({ file: skillMd }, { signal: new AbortController().signal })
  assert.equal(typeof value.hanChars, 'number', 'canonical value 必须带 hanChars 数字字段')
  assert.ok(value.hanChars > 1000, `SKILL.md 汉字数应 > 1000，实得 ${value.hanChars}`)
  assert.equal(typeof value.scope, 'string')
  assert.equal(value.exit, 0)
  const rendered = charTool.output.render({ file: skillMd }, value)
  assert.ok(Array.isArray(rendered) && /汉字/.test(rendered[0].text), 'render 应产出人类可读文本')

  // M 门工具：参数错（不存在的路径）应当是**基础设施失败**（throw），而不是把路径错伪装成内容结论
  const gateTool = regs.find((t) => t.name === 'lunheng_m_gate')
  await assert.rejects(
    () => gateTool.execute({ draft: join(PACKAGE_ROOT, 'nope.md'), evidence: join(PACKAGE_ROOT, 'nope') }, { signal: new AbortController().signal }),
    /未返回 JSON/,
    '拿不到 JSON（路径错 → exit 10）时必须 throw，不得返回伪造的规范值',
  )
})

test('工具输出截断：astral 字符跨越上限时不得留下孤立代理', {
  skip: skipWhen(PIPE_SPAWN_BLOCKED, '当前宿主禁止子进程开命名管道，无法执行 runScript 截断回归'),
}, async () => {
  const d = tmp('lunheng-unicode-cap-')
  try {
    const skillRoot = join(d, 'skill')
    const scripts = join(skillRoot, 'scripts')
    mkdirSync(scripts, { recursive: true })
    const json = JSON.stringify({ exit: 0, total: 0, pass: 0, results: [] })
    writeFileSync(join(scripts, 'm-gate-check.mjs'),
      `process.stdout.write(${JSON.stringify(json)})\nprocess.stderr.write(${JSON.stringify('A'.repeat(58) + '😀XXX')})\n`)
    const { installLunhengTools } = await import(pathToFileURL(join(PACKAGE_ROOT, 'lib', 'tools.js')).href)
    const regs = []
    const ctx = { get: (n) => (n === 'tools' ? { register: (def) => { regs.push(def); return () => {} } } : undefined) }
    await installLunhengTools(ctx, {
      skillRoot,
      scriptMaxOutputBytes: 64,
      defineToolFactory: async () => ({ defineTool: (def) => def }),
    })
    const tool = regs.find((def) => def.name === 'lunheng_m_gate')
    const value = await tool.execute(
      { draft: join(d, 'draft.md'), evidence: join(d, 'evidence') },
      { signal: new AbortController().signal },
    )
    assert.equal(value.stderr, 'A'.repeat(58) + '…', '省略号前不得保留半个 😀')
    assert.ok(!/[\uD800-\uDFFF]/.test(value.stderr), '截断结果不得含孤立 UTF-16 代理')
    assert.equal(value.truncated, true)
  } finally { rmSync(d, { recursive: true, force: true }) }
})

test('工具退出码：双非零不一致与 JSON=0/proc=70 均保留诊断', {
  skip: skipWhen(PIPE_SPAWN_BLOCKED, '当前宿主禁止子进程开命名管道，无法执行工具退出码回归'),
}, async (t) => {
  const { installLunhengTools } = await import(pathToFileURL(join(PACKAGE_ROOT, 'lib', 'tools.js')).href)
  for (const toolName of ['lunheng_m_gate', 'lunheng_handoff_check']) {
    for (const jsonExit of [1, 0]) {
      await t.test(`${toolName}：JSON=${jsonExit} / proc=70`, async () => {
        const d = tmp('lunheng-exit-mismatch-')
        try {
          const skillRoot = join(d, 'skill')
          const scripts = join(skillRoot, 'scripts')
          mkdirSync(scripts, { recursive: true })
          const scriptName = toolName === 'lunheng_m_gate' ? 'm-gate-check.mjs' : 'handoff-check.mjs'
          const payload = toolName === 'lunheng_m_gate' ? { exit: jsonExit } : { exit: jsonExit, role: 'T8' }
          writeFileSync(join(scripts, scriptName),
            `process.stdout.write(${JSON.stringify(JSON.stringify(payload))})\nprocess.exitCode = 70\n`)
          const regs = []
          const ctx = { get: (n) => (n === 'tools' ? { register: (def) => { regs.push(def); return () => {} } } : undefined) }
          await installLunhengTools(ctx, { skillRoot, defineToolFactory: async () => ({ defineTool: (def) => def }) })
          const tool = regs.find((def) => def.name === toolName)
          const props = tool.output.schema.properties
          assert.equal(props.exitMismatch?.type, 'boolean', '诊断字段必须穿过 additionalProperties:false 的 schema')
          assert.equal(props.jsonExit?.type, 'number')
          assert.equal(props.procExit?.type, 'number')
          const args = toolName === 'lunheng_m_gate'
            ? { draft: join(d, 'draft.md'), evidence: join(d, 'evidence') }
            : { project: d, role: 'T8' }
          const value = await tool.execute(args, { signal: new AbortController().signal })
          assert.deepEqual(
            { exit: value.exit, exitMismatch: value.exitMismatch, jsonExit: value.jsonExit, procExit: value.procExit },
            { exit: 70, exitMismatch: true, jsonExit, procExit: 70 },
          )
        } finally { rmSync(d, { recursive: true, force: true }) }
      })
    }
  }
})

// ════════════════════════════════════════════════════════════════════════════════════════════
// v19.6.0（架构与机制反哺批 §3.5 · 主人授权「依次全部修订」）：**工具面旗标缺口收敛**
//
// 病灶（原缺口声明逐字）：「`M-Gate-Report.json` 是闸门记录指纹互锁与 M-Exist-5/9 的共同输入，
//   而经本工具调用**不会落盘**」；以及 Phase 5 的 `--role T8 --require-gates` 只能走 `pwsh`
//   —— 而 `pwsh` 恰是机制文件写保护**唯一已声明**的绕过口。
// 本组用例钉住「已接线」这一事实（**行为层**，不是查源码字符串）：旗标缺省时**逐字不变**，
//   给了之后必须真的改变脚本行为。
// ════════════════════════════════════════════════════════════════════════════════════════════

test('v19.6.0：工具面 `--require-gates` 已接线 —— 不给不判四门、给了真的判（行为层证据）', async () => {
  const fakeDefineTool = (def) => def
  const { installLunhengTools } = await import(pathToFileURL(join(PACKAGE_ROOT, 'lib', 'tools.js')).href)
  const regs = []
  const ctx = { get: (n) => (n === 'tools' ? { register: (d) => { regs.push(d); return () => {} } } : undefined) }
  await installLunhengTools(ctx, {
    skillRoot: join(PACKAGE_ROOT, 'skills', 'lunheng-article-pipeline'),
    defineToolFactory: async () => ({ defineTool: fakeDefineTool }),
  })
  const handoff = regs.find((t) => t.name === 'lunheng_handoff_check')
  assert.ok(handoff.parameters?.requireGates, '参数面必须声明 requireGates（缺口表里它已被移除）')
  assert.equal(handoff.parameters.requireGates.type, 'boolean')
  assert.ok(handoff.parameters?.level, '参数面必须声明 level')
  assert.deepEqual(handoff.parameters.level.enum, ['basic', 'strict'])

  // 最小项目：四份确认单**全缺** → `--require-gates` 应判硬 20（产物缺失），不给则应不判四门
  const dir = tmp('lunheng-toolfl-')
  try {
    const exec = { signal: new AbortController().signal }
    const without = await handoff.execute({ project: dir, role: 'T8' }, exec)
    const withGates = await handoff.execute({ project: dir, role: 'T8', requireGates: true }, exec)
    assert.notEqual(withGates.exit, without.exit,
      '接线证据：同项目下「给了 requireGates」与「不给」的 exit 必须不同（否则旗标没生效）')
    assert.equal(withGates.exit, 20, `四门全缺时应判 20，实得 ${withGates.exit}：${JSON.stringify(withGates.hard)}`)
    assert.ok(withGates.hard.some((h) => h.check === 'A7'), '硬失败项须含 A7（人在环四门）')
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('v19.6.0：工具面 M 门 `--report` 已接线 —— 给了必须真的落盘报告（此前恒不落盘）', async () => {
  const fakeDefineTool = (def) => def
  const { installLunhengTools } = await import(pathToFileURL(join(PACKAGE_ROOT, 'lib', 'tools.js')).href)
  const regs = []
  const ctx = { get: (n) => (n === 'tools' ? { register: (d) => { regs.push(d); return () => {} } } : undefined) }
  await installLunhengTools(ctx, {
    skillRoot: join(PACKAGE_ROOT, 'skills', 'lunheng-article-pipeline'),
    defineToolFactory: async () => ({ defineTool: fakeDefineTool }),
  })
  const gateTool = regs.find((t) => t.name === 'lunheng_m_gate')
  assert.ok(gateTool.parameters?.report, '参数面必须声明 report（缺口表里它已被移除）')

  // 用既有夹具项目真跑一次：`--report` 路径必须被写出（= 缺口声明里「不会落盘」的反面证据）
  const { d, proj, fin, ev } = mkProject()
  try {
    // mkProject 只建目录骨架，定稿需自写（评测对象是**落盘**，不是内容判定）
    const draft = join(fin, '定稿.md')
    writeFileSync(draft, '# 标题\n\n## 摘要\n\n摘要若干字 [L01] [D01] [C01] [先01]。\n\n## 一、导论\n\n正文。\n\n'
      + '## 参考文献\n\n[L01] a\n\n## 数据来源\n\n[D01] d\n\n## 案例来源\n\n[C01] c\n\n## 先行者文献\n\n[先01] p\n\n## AI 使用声明\n\nAI。\n')
    const reportPath = join(fin, 'M-Gate-Report.json')
    assert.ok(!existsSync(reportPath), '前提：跑之前不应有报告')
    await gateTool.execute({ draft, evidence: ev, report: reportPath, summary: true }, { signal: new AbortController().signal })
    assert.ok(existsSync(reportPath), '给了 `report` 必须落盘 M 门报告（这是闸门指纹互锁与 M-Exist-5/9 的共同输入）')
    const j = JSON.parse(readFileSync(reportPath, 'utf8'))
    assert.equal(typeof j.exit, 'number', '落盘报告须含机读 exit')
    assert.ok(j.verdict_scope?.draft_sha256, '落盘报告须带被审正文指纹')
    assert.ok(proj, '（fixture 返回 proj，仅用于路径可读性）')
  } finally { rmSync(d, { recursive: true, force: true }) }
})

// ── v19.6.1（全量审计-2026-10-15 **F-1** 工具侧第二道）：写参数 `report` 的**可写范围围栏** ─────────
// 审计已端到端实测的病灶：`report` 只做基准解析 → 可写到任意路径（含受保护根内），**不需要 `pwsh`**。
// 上一条用例只验「给了 `report` 必须落盘」（正例）；本条补**反例**——工作区与系统临时目录之外必须被拒，
// 且**目标文件不得被创建**（「拒绝 + 无副作用」缺一不可，否则拒绝只是嘴上说说）。
test('F-1：`report` 落在会话工作区与系统临时目录之外 → 拒绝且目标文件不存在', async () => {
  const fakeDefineTool = (def) => def
  const { installLunhengTools } = await import(pathToFileURL(join(PACKAGE_ROOT, 'lib', 'tools.js')).href)
  const regs = []
  const ctx = { get: (n) => (n === 'tools' ? { register: (d) => { regs.push(d); return () => {} } } : undefined) }
  await installLunhengTools(ctx, {
    skillRoot: join(PACKAGE_ROOT, 'skills', 'lunheng-article-pipeline'),
    defineToolFactory: async () => ({ defineTool: fakeDefineTool }),
  })
  const gateTool = regs.find((t) => t.name === 'lunheng_m_gate')
  const { d, fin, ev } = mkProject()
  try {
    const draft = join(fin, '定稿.md')
    writeFileSync(draft, '# 标题\n\n## 摘要\n\n摘要 [L01]。\n\n## 一、导论\n\n正文。\n\n'
      + '## 参考文献\n\n[L01] a\n\n## 数据来源\n\n## 案例来源\n\n## 先行者文献\n\n## AI 使用声明\n\nAI。\n')
    // 会话工作区 = 夹具项目所在目录（本身就在 `os.tmpdir()` 内），故「两者之外」要上溯一层：
    //   `dirname(os.tmpdir())`（Windows `…\AppData\Local` / POSIX `/`）既不在工作区、也不在 tmpdir。
    //   ⚠️ 不可以拿 `tmp()` 造「外部」目录——它本身就在 `os.tmpdir()` 内，那样测不出任何东西（本用例首版踩到）。
    const outsideDir = dirname(tmpdir())
    const outside = join(outsideDir, `lunheng-must-not-exist-${process.pid}.json`)
    assert.ok(!existsSync(outside), '前提：拒绝路径上跑之前不应有文件')
    await assert.rejects(
      () => gateTool.execute({ draft, evidence: ev, report: outside, summary: true },
        { signal: new AbortController().signal, agent: { session: { header: { cwd: fin } } } }),
      /INVALID_ARGS|只能写到会话工作区/,
      '工作区与系统临时目录之外的 report 必须被拒（审计 F-1）',
    )
    assert.ok(!existsSync(outside), '拒绝路径上**不得留下任何字节**（拒绝必须无副作用）')
    // 同一个 tmpdir 夹具内（= 系统临时目录）仍必须放行——既有合法用法（quality-score 写 os.tmpdir()）不得被误伤
    const insideTmp = join(fin, 'M-Gate-Report.json')
    await gateTool.execute({ draft, evidence: ev, report: insideTmp, summary: true },
      { signal: new AbortController().signal, agent: { session: { header: { cwd: fin } } } })
    assert.ok(existsSync(insideTmp), '项目内（也在 tmpdir 内）的 report 必须照常落盘——围栏不得误伤既有用法')
  } finally { rmSync(d, { recursive: true, force: true }) }
})

// ── v19.6.1（全量审计-2026-10-15 **P2-7**）：原生工具的**读参数**也要围栏 ─────────────────────────
// 病灶：工具在**宿主进程内** `readFileSync` → **不经宿主对 agent 的 fs 策略**；`lunheng_ethics_sanitize`
//   的 `mode:'none'` 更是「任意文件全文读」原语（逐字节回吐原文）。审计口径：与 `lib/commands.js`
//   的叶文件拒止「同类问题两处不同强度」，必须统一到共享围栏（§优化方向 2）。
test('P2-7：原生工具读参数落在工作区与 tmpdir 之外 → 拒绝（读面不得绕过宿主 fs 策略）', async () => {
  const fakeDefineTool = (def) => def
  const { installLunhengTools } = await import(pathToFileURL(join(PACKAGE_ROOT, 'lib', 'tools.js')).href)
  const regs = []
  const ctx = { get: (n) => (n === 'tools' ? { register: (d) => { regs.push(d); return () => {} } } : undefined) }
  await installLunhengTools(ctx, {
    skillRoot: join(PACKAGE_ROOT, 'skills', 'lunheng-article-pipeline'),
    defineToolFactory: async () => ({ defineTool: fakeDefineTool }),
  })
  const names = regs.map((t) => t.name).sort()
  assert.deepEqual(names, ['lunheng_char_count', 'lunheng_ethics_sanitize', 'lunheng_handoff_check', 'lunheng_m_gate'],
    '四个工具都应注册（否则下面的用例可能对着空集断言）')
  // 界外：`dirname(os.tmpdir())` 既不在工作区、也不在 tmpdir（本用例只能构造到这一层）
  const outside = join(dirname(tmpdir()), `lunheng-read-fence-${process.pid}.md`)
  const exec = (cwd) => ({ signal: new AbortController().signal, agent: { session: { header: { cwd } } } })
  const sanitize = regs.find((t) => t.name === 'lunheng_ethics_sanitize')
  const counted = regs.find((t) => t.name === 'lunheng_char_count')
  await assert.rejects(() => sanitize.execute({ file: outside, mode: 'none' }, exec(PACKAGE_ROOT)),
    /INVALID_ARGS/, '`ethics_sanitize` 是「任意文件全文读」原语，界外路径必须被拒')
  await assert.rejects(() => counted.execute({ file: outside }, exec(PACKAGE_ROOT)),
    /INVALID_ARGS/, '`char_count` 的读参数同样受围栏')
  // 工作区内必须放行（不得误伤既有用法：本项目自己的脚本就在工作区内）
  const inside = join(PACKAGE_ROOT, 'docs', 'architecture.md')
  assert.ok(existsSync(inside), '前提：工作区内要有一个真实文件')
  const ok = await counted.execute({ file: inside }, exec(PACKAGE_ROOT))
  assert.equal(typeof ok.hanChars ?? ok.total ?? ok.chars, 'number', '工作区内读参数必须照常工作：' + JSON.stringify(ok).slice(0, 200))
})

test('C 组降级：宿主 defineTool 不可用时启用随包兼容实现，4 个原生工具照常注册（v19.27.26）', async () => {
  const { installLunhengTools } = await import(pathToFileURL(join(PACKAGE_ROOT, 'lib', 'tools.js')).href)
  const regs = []
  const msgs = []
  const ctx = { get: (n) => (n === 'tools' ? { register: (d) => { regs.push(d); return () => {} } } : undefined) }
  const disposers = await installLunhengTools(ctx, {
    skillRoot: join(PACKAGE_ROOT, 'skills', 'lunheng-article-pipeline'),
    defineToolFactory: async () => { throw Object.assign(new Error('Cannot find package'), { code: 'ERR_MODULE_NOT_FOUND' }) },
    scriptTimeoutMs: 120000,
    report: (level, message) => msgs.push(`${level}: ${message}`),
  })
  // 旧行为（≤19.27.25）是 return []：真实桌面 profile 解析不到 @deepseek-ai/dsh-tools 时 4 个原生工具静默消失。
  assert.equal(disposers.length, 4, '启用随包 defineTool 后应返回 4 个 disposer（不再降级成零工具）')
  assert.deepEqual(regs.map((t) => t.name).sort(), [
    'lunheng_char_count', 'lunheng_ethics_sanitize', 'lunheng_handoff_check', 'lunheng_m_gate',
  ])
  assert.ok(msgs.some((m) => m.startsWith('warn:') && m.includes('随包 defineTool 兼容实现')), '降级必须留可见 warn，不得静默')
  const gate = regs.find((t) => t.name === 'lunheng_m_gate')
  assert.equal(gate.parameters.type, 'object', '参数已被编译成宿主消费的 JSON Schema')
  assert.deepEqual(gate.parameters.required, ['draft', 'evidence'], '必填参数按声明顺序进入 required')
  assert.equal(gate.parameters.properties.draft.type, 'string')
  assert.equal(gate.parameters.properties.draft.required, undefined, 'required 只留在根部，不留在属性节点上')
  assert.equal(gate.timeoutMs, 120000, '三个脚本型工具的 timeoutMs 照常透传')
  assert.equal(gate.output.schema.additionalProperties, false)
  await assert.rejects(
    () => gate.execute({}, {}),
    (e) => e.name === 'ToolArgsError' && e.code === 'INVALID_ARGS' && /missing required property "draft"/.test(e.message),
    '兼容实现的 execute 必须在调用工具体前按参数 schema 拒绝缺参',
  )
})

// ===== 宿主 value schema DSL 合规（v18.1.0 追加；这是**真实踩到过**的缺陷类别）=====
// 背景：`@deepseek-ai/dsh-tools` 的 `defineTool` 不直接吃 JSON Schema，而是先编译**作者期 DSL**：
//   · 只认这些关键字：`type` / `oneOf` / `properties` / `additionalProperties` / `items` / `enum` / `const`
//     + 注解 `description` / `title` / `default` / `examples`（源码 `lib/index.js` 的 `assertAuthorKeys`）；
//   · `type: 'object'` **必须显式写** `additionalProperties: true|false`，否则报错；
//   · **`required` 只在「参数属性」层可用**（源码 :600-608 的 property 分支 `allowRequired:true`，且值必须是
//     布尔 `true`）；`output.schema` 走 `compileValueSchema`（:770-783，`allowRequired:false`）→
//     **任何层级的 `required` 都会被拒**。
// 为什么必须钉在 CI 里：违规的表现是 `defineTool()` **定义期抛错 → 工具永不注册**，而入口的降级 catch
//   会把它吞成一行提示（技能照常注册），于是「测试全绿 + 生产无工具」同时成立。
//   **本包实测**：首版 `lib/tools.js` 在 `output.schema` 里用了 `required`（根 + 数组 items 两处），
//   用真实 `defineTool` 一灌即抛 `unsupported JSON schema: schema.required is not supported by the value schema DSL`。
//   用的是「契约等价替身」的测试**看不见**这一类问题，故此处按 DSL 规则做**结构断言**（不依赖宿主包，CI 可跑）。
const DSL_VALUE_KEYS = new Set(['type', 'oneOf', 'properties', 'additionalProperties', 'items', 'enum', 'const', 'description', 'title', 'default', 'examples'])
const DSL_TYPES = new Set(['object', 'array', 'string', 'number', 'integer', 'boolean', 'null', 'json'])
/** 按宿主 DSL 规则走一遍 schema，返回违规清单（空 = 合规）。 */
function dslViolations(node, path, { inParameters = false } = {}) {
  const bad = []
  if (!node || typeof node !== 'object' || Array.isArray(node)) return [`${path}: 必须是 schema 对象`]
  for (const k of Object.keys(node)) {
    if (k === 'required' && inParameters) continue
    if (!DSL_VALUE_KEYS.has(k)) bad.push(`${path}.${k}: DSL 不支持该关键字（${k === 'required' ? 'required 只在参数属性层可用，output.schema 全程禁用' : '非白名单'}）`)
  }
  if (node.oneOf) {
    if (node.type) bad.push(`${path}: type 与 oneOf 不能同时声明`)
    node.oneOf.forEach((b, i) => bad.push(...dslViolations(b, `${path}.oneOf[${i}]`)))
    return bad
  }
  if (node.type !== undefined && (Array.isArray(node.type) || !DSL_TYPES.has(node.type))) bad.push(`${path}.type: 必须是单个受支持的类型字符串`)
  if (node.type === 'object') {
    if (typeof node.additionalProperties !== 'boolean') bad.push(`${path}.additionalProperties: object 必须显式声明布尔值`)
    for (const [k, v] of Object.entries(node.properties || {})) bad.push(...dslViolations(v, `${path}.properties.${k}`))
  }
  if (node.type === 'array') bad.push(...dslViolations(node.items, `${path}.items`))
  return bad
}

test('C 组：工具定义必须符合宿主 value schema DSL（required 只在参数层；object 必须显式 additionalProperties）', async () => {
  const { installLunhengTools } = await import(pathToFileURL(join(PACKAGE_ROOT, 'lib', 'tools.js')).href)
  const regs = []
  const ctx = { get: (n) => (n === 'tools' ? { register: (d) => { regs.push(d); return () => {} } } : undefined) }
  await installLunhengTools(ctx, {
    skillRoot: join(PACKAGE_ROOT, 'skills', 'lunheng-article-pipeline'),
    defineToolFactory: async () => ({ defineTool: (def) => def }),
  })
  assert.equal(regs.length, 4)
  for (const t of regs) {
    const bad = [...dslViolations(t.output?.schema, `${t.name}.output.schema`)]
    // `parameters` 本身是**属性映射**（`{ 参数名: schema }`），逐个参数按其自身 schema 走（此处 required 合法）
    for (const [k, v] of Object.entries(t.parameters || {})) {
      bad.push(...dslViolations(v, `${t.name}.parameters.${k}`, { inParameters: true }))
      // 参数层额外规则：`required` 存在时必须是 === true（官方 :602「must be true when present」）
      if ('required' in v && v.required !== true) bad.push(`${t.name}.parameters.${k}.required: 只能是 true（缺省即非必填）`)
    }
    assert.deepEqual(bad, [], `工具 ${t.name} 的 schema 不符合宿主 DSL：\n  - ${bad.join('\n  - ')}`)
    assert.equal(typeof t.description, 'string', `${t.name} 必须有 description`)
  }
  // 反向自证：把 required 放回 output.schema 必须被判违规（防这个断言本身恒真）
  const probe = dslViolations({ type: 'object', additionalProperties: false, properties: {}, required: ['x'] }, 'probe')
  assert.ok(probe.length > 0, '探测样例必须被判违规（否则本规则形同虚设）')
  const probe2 = dslViolations({ type: 'object', properties: {} }, 'probe2')
  assert.ok(probe2.some((m) => /additionalProperties/.test(m)), '缺 additionalProperties 必须被判违规')
})

// v18.2.6 契约微调（审计 B-6 附带）：两处输出 schema 变化必须被钉住，否则「改了实现没改契约」
//   ① `lunheng_char_count` 的 `sections`：JSON 字符串 → **规范 JSON 值**（宿主 DSL 原生 `json` 节点）。
//      动机：宿主 value schema 支持 `type: 'json'`，把结构化数据塞进字符串等于让消费方多解析一次、
//      且 canonical value 失去结构（官方 cookbook 要求「返回一个规范值，别让调用方解析散文」）。
//   ② 两个工具新增**可选** `truncated: boolean`（仅在输出触到 `Config.scriptMaxOutputBytes` 时出现）。
//      它必须是可选的：宿主 value schema 的 `additionalProperties: false` 只约束**未声明**的键，
//      声明为可选（不进 required、缺失即可）才是合法形态。
test('C 组：v18.2.6 输出 schema 契约（sections 为 json 值；truncated 为可选布尔）', async () => {
  const { installLunhengTools } = await import(pathToFileURL(join(PACKAGE_ROOT, 'lib', 'tools.js')).href)
  const regs = []
  const ctx = { get: (n) => (n === 'tools' ? { register: (d) => { regs.push(d); return () => {} } } : undefined) }
  await installLunhengTools(ctx, {
    skillRoot: join(PACKAGE_ROOT, 'skills', 'lunheng-article-pipeline'),
    defineToolFactory: async () => ({ defineTool: (def) => def }),
  })
  const byName = new Map(regs.map((t) => [t.name, t]))
  const charProps = byName.get('lunheng_char_count')?.output?.schema?.properties ?? {}
  assert.equal(charProps.sections?.type, 'json', "sections 必须是 DSL 原生 json 节点（v18.2.6 由 JSON 字符串改为规范 JSON 值）")
  for (const n of ['lunheng_char_count', 'lunheng_m_gate']) {
    const props = byName.get(n)?.output?.schema?.properties ?? {}
    assert.equal(props.truncated?.type, 'boolean', `${n} 的 schema 必须声明可选 truncated: boolean（输出截断时出现）`)
    assert.ok(!('required' in (byName.get(n)?.output?.schema ?? {})), `${n} 的 output.schema 不得出现 required（DSL 禁用）`)
  }
})

test('C 组：机制写保护 guard —— 技能包内路径否决、包外放行、主人授权时放行', async () => {
  const mod = await import(pathToFileURL(ENTRY).href)
  const { ctx, captured } = makeCtx({ tools: true })
  mod.apply(ctx)
  await settle()
  assert.equal(captured.guards, 1, '应注册恰好一个全局 guard')
  const guard = captured.guardFn
  assert.ok(typeof guard === 'function')

  const inside = join(PACKAGE_ROOT, 'skills', 'lunheng-article-pipeline', 'SKILL.md')
  const outside = join(PACKAGE_ROOT, 'docs', 'usage.md')
  const deny = guard({ name: 'write', arguments: { path: inside } })
  assert.equal(typeof deny, 'string', '技能包内路径必须被否决（返回理由）')
  assert.match(deny, /机制文件写保护/)
  assert.match(deny, /LUNHENG_ALLOW_MECH_EDIT/)

  assert.equal(guard({ name: 'write', arguments: { path: outside } }), undefined, '包外路径不得被拦（宁松勿误伤）')
  assert.equal(guard({ name: 'pwsh', arguments: { command: 'echo hi > x' } }), undefined, '非写类工具不在本 guard 职责内（如实边界）')

  // 主人授权 → 放行（env 开关）。v18.18.0（F-6）：改用共享 withEnv helper（原为本地 try/finally，
  //   并行/无隔离模式下 env 泄漏会让后续 guard 断言假绿——见 _fixtures.mjs 注释）。
  await withEnv({ LUNHENG_ALLOW_MECH_EDIT: '1' }, async () => {
    assert.equal(guard({ name: 'write', arguments: { path: inside } }), undefined, 'LUNHENG_ALLOW_MECH_EDIT=1 时必须放行')
  })
})

test('C 组：/lunheng-status 命令 —— 读 run/<项目> 进展，不产生模型消息（返回 CommandResult）', async () => {
  const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = await import('node:fs')
  const { tmpdir } = await import('node:os')
  const d = mkdtempSync(join(tmpdir(), 'lh-cmd-'))
  const proj = join(d, 'run', 'proj-x')
  mkdirSync(proj, { recursive: true })
  writeFileSync(join(proj, 'status.md'), '# 状态机\n\n| 阶段 | 状态 |\n|---|---|\n| Phase 3 写作 | Running |\n')
  writeFileSync(join(proj, '进展-主人版.md'), '## 进展\n\n- 已完成检索与大纲\n- 正在写初稿\n')
  try {
    const mod = await import(pathToFileURL(ENTRY).href)
    // 命令注册需要 cwd 指向含 run/ 的目录 —— 入口用 process.cwd()，故这里直接调模块函数
    const { installStatusCommand } = await import(pathToFileURL(join(PACKAGE_ROOT, 'lib', 'commands.js')).href)
    const regs = []
    const ctx = { get: (n) => (n === 'commands' ? { register: (def) => { regs.push(def); return () => {} } } : undefined) }
    installStatusCommand(ctx, { cwd: d })
    assert.equal(regs.length, 1)
    const def = regs[0]
    assert.equal(def.name, 'lunheng-status')
    assert.ok(typeof def.description === 'string' && def.description.length > 0, 'description 必填（发现 UI 用）')
    // v19.27.16（R-04）：命令 handler 契约允许 Promise（宿主 index.d.ts:49），本用例随实现改 await。
    const ok = await def.handler({ rawInput: ' proj-x', signal: new AbortController().signal })
    assert.equal(ok.kind, 'success', '有进展时返回 success')
    assert.match(ok.text, /proj-x/)
    assert.match(ok.text, /正在写初稿/, '应带出主人版进展内容')
    const missing = await def.handler({ rawInput: ' nope', signal: new AbortController().signal })
    assert.equal(missing.kind, 'success')
    assert.match(missing.text, /未找到项目/, '项目不存在时给可读提示（而非抛错）')

    // v18.2.6（审计 P1-4 修复的回归网）：`run/<项目>` 必须按**会话工作区**解析，而不是宿主启动目录。
    //   旧实现只认 apply 期捕获的 `process.cwd()` —— DSH Desktop / `dsh web` 下那通常是宿主启动目录、
    //   不是用户工作区，于是 `/lunheng-status` 永远报「未找到项目」。现优先取
    //   `invocation.agent.session.header.cwd`（与 fs 工具同源），`opts.cwd` 只作兜底。
    const d2 = mkdtempSync(join(tmpdir(), 'lh-cmd2-'))
    try {
      const proj2 = join(d2, 'run', 'session-proj')
      mkdirSync(proj2, { recursive: true })
      writeFileSync(join(proj2, 'status.md'), '# 状态机\n\n| 阶段 | 状态 |\n|---|---|\n| Phase 4 审计 | Running |\n')
      const viaSession = await def.handler({
        rawInput: ' session-proj',
        signal: new AbortController().signal,
        agent: { session: { header: { cwd: d2 } } },
      })
      assert.equal(viaSession.kind, 'success', '带会话工作区的 invocation 必须能命中该项目')
      assert.match(viaSession.text, /session-proj/, '必须按会话工作区解析 run/（不得回落到宿主启动目录）')
      // 反向：同一 invocation 在**没有**会话工作区时只认兜底 cwd → 该项目不存在（证明优先级真的生效）
      const viaFallback = await def.handler({ rawInput: ' session-proj', signal: new AbortController().signal })
      assert.match(viaFallback.text, /未找到项目/, '无会话工作区时应回落到 opts.cwd（只认 cwd 下的 run/）')
    } finally {
      rmSync(d2, { recursive: true, force: true })
    }
    // 入口路径也走一遍：process.cwd() 不含 run/ 时不得抛错
    mod.apply({ get: () => undefined, effect: (fn) => fn(), skills: { register: () => () => {} } })
    await settle()
  } finally {
    rmSync(d, { recursive: true, force: true })
  }
})
