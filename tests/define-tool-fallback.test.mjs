// 原生工具装配回归（v19.27.26 · DSH 0.3.0-rc.2 兼容修订批）
//
// 病灶（2026-12-15 实测）：DSH Desktop 0.3.0-rc.2 的 profile 里没有可被本包解析到的
// `@deepseek-ai/dsh-tools`（profile pnpm-workspace.yaml `autoInstallPeers: false`）。旧实现在
// `lib/tools.js` 里 catch 了这次动态 import 失败后只 warn 并 return [] —— 四个原生工具静默消失。
// 仓库开发树因为 devDependencies 自动装了 `@deepseek-ai/dsh-tools` 而恒绿，测不出这一形态。
//
// 本文件把修法钉在 CI 里：
//   ① 真实宿主包可解析时：随包 `lib/define-tool-lite.mjs` 与宿主 `defineTool` 对 4 个工具的输出逐项深等；
//   ② 把 `lib/` 复制到**解析链上没有任何 node_modules 的隔离目录**再从那里加载 `tools.js`（复现桌面
//      profile 的裸安装形态）→ 宿主导入自然失败 → 仍注册 4 个工具且 warn 如实说明启用了随包兼容实现；
//   ③ 兼容实现自身对宿主的作者期 DSL 保持「定义期响亮失败」（不静默接受坏 schema）。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, existsSync, mkdtempSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const PACKAGE_ROOT = join(HERE, '..')
const SKILL_ROOT = join(PACKAGE_ROOT, 'skills', 'lunheng-article-pipeline')
const { installLunhengTools } = await import(pathToFileURL(join(PACKAGE_ROOT, 'lib', 'tools.js')).href)
const lite = await import(pathToFileURL(join(PACKAGE_ROOT, 'lib', 'define-tool-lite.mjs')).href)
const mkTmp = (prefix) => mkdtempSync(join(tmpdir(), prefix))

/** 用给定 defineTool 走一遍真实安装，收下注册定义与 report 输出。 */
async function capture(defineTool) {
  const defs = []
  const msgs = []
  const ctx = {
    get(name) {
      return name === 'tools' ? { register(def) { defs.push(def); return () => {} }, guard() { return () => {} } } : undefined
    },
  }
  const disposers = await installLunhengTools(ctx, {
    skillRoot: SKILL_ROOT,
    defineToolFactory: async () => ({ defineTool }),
    scriptTimeoutMs: 120000,
    report: (level, message) => msgs.push(`${level}: ${message}`),
  })
  return { defs, msgs, disposers }
}

test('① 随包 defineTool 兼容实现与宿主 defineTool 对 4 个工具的输出逐项深等（含参数 schema / 输出 schema / timeoutMs）', async (t) => {
  let hostMod
  try {
    hostMod = await import('@deepseek-ai/dsh-tools')
  } catch (e) {
    t.skip(`本环境解析不到 @deepseek-ai/dsh-tools（${e.code || e.message}），无法做同形比对；隔离加载用例仍守降级路径`)
    return
  }
  const host = await capture(hostMod.defineTool)
  const fallback = await capture(lite.defineTool)
  assert.equal(host.defs.length, 4)
  assert.equal(fallback.defs.length, 4)
  assert.deepEqual(fallback.msgs, [], '兼容实现正常时不打 warn（本用例直接传入 factory）')
  for (let i = 0; i < 4; i++) {
    const a = host.defs[i]
    const b = fallback.defs[i]
    const shape = (d) => ({
      name: d.name,
      description: d.description,
      parameters: d.parameters,
      outputSchema: d.output.schema,
      timeoutMs: d.timeoutMs,
      keys: Object.keys(d).sort(),
      outputKeys: Object.keys(d.output).sort(),
    })
    assert.deepEqual(shape(b), shape(a), `${a.name}：随包实现与宿主 defineTool 的定义形状必须一致`)
    assert.equal(typeof b.output.render, 'function')
    assert.equal(typeof b.execute, 'function')
  }
  // 参数校验的拒绝形态也必须同形（模型看到的是宿主记录下来的 ToolArgsError / INVALID_ARGS）
  for (let i = 0; i < 4; i++) {
    const errOf = async (tool) => {
      try {
        await tool.execute({}, {})
        return null
      } catch (e) {
        return { name: e.name, code: e.code, violations: e.violations, message: e.message }
      }
    }
    const a = await errOf(host.defs[i])
    const b = await errOf(fallback.defs[i])
    assert.ok(a !== null && a.code === 'INVALID_ARGS', `宿主 defineTool 对缺参应抛 INVALID_ARGS：${host.defs[i].name}`)
    assert.deepEqual(b, a, `${host.defs[i].name}：缺参时的错误 name/code/violations/message 必须与宿主一致`)
  }
})

test('② 隔离目录（解析链无任何 node_modules，复现桌面 profile 形态）：宿主导入自然失败后仍注册 4 个原生工具', async () => {
  const d = mkTmp('lunheng-no-host-pkg-')
  try {
    cpSync(join(PACKAGE_ROOT, 'lib'), join(d, 'lib'), { recursive: true })
    assert.equal(existsSync(join(d, 'node_modules')), false, '前提：隔离目录自身不带 node_modules')
    // 前提自证：隔离副本的解析链上确实没有可解析的 @deepseek-ai/dsh-tools（否则测不到 fallback 分支）
    const req = createRequire(join(d, 'lib', 'tools.js'))
    let resolved = null
    try { resolved = req.resolve('@deepseek-ai/dsh-tools') } catch { /* 期望：解析不到 */ }
    assert.equal(resolved, null, '前提失败：隔离目录竟能解析到宿主包，本用例将测不到降级路径')
    assert.equal(existsSync(join(d, 'lib', 'define-tool-lite.mjs')), true, '随包兼容实现必须在 lib/ 里（发布 files 白名单含 lib）')

    const iso = await import(pathToFileURL(join(d, 'lib', 'tools.js')).href)
    const regs = []
    const msgs = []
    const ctx = {
      get(name) {
        return name === 'tools' ? { register(def) { regs.push(def); return () => {} }, guard() { return () => {} } } : undefined
      },
    }
    const disposers = await iso.installLunhengTools(ctx, {
      skillRoot: SKILL_ROOT,
      scriptTimeoutMs: 120000,
      report: (level, message) => msgs.push(`${level}: ${message}`),
    })
    assert.equal(disposers.length, 4, '宿主导入失败时必须由随包实现接住，注册 4 个工具（不得再返回空数组）')
    assert.deepEqual(regs.map((t) => t.name).sort(), [
      'lunheng_char_count', 'lunheng_ethics_sanitize', 'lunheng_handoff_check', 'lunheng_m_gate',
    ])
    assert.ok(
      msgs.some((m) => m.startsWith('warn:') && m.includes('ERR_MODULE_NOT_FOUND') && m.includes('随包 defineTool 兼容实现')),
      `必须留下「宿主导入失败 → 已启用随包兼容实现」的可见 warn；实际：${msgs.join(' | ') || '（空）'}`,
    )
    const count = regs.find((t) => t.name === 'lunheng_char_count')
    assert.deepEqual(count.parameters.required, ['file'])
    assert.deepEqual(count.parameters.properties.mode.enum, ['body', 'full', 'summary'])
    assert.equal(count.parameters.properties.mode.required, undefined, '属性节点上不得残留 required')
    assert.equal(count.output.schema.properties.hanChars.type, 'number', '输出 schema 必须已编译为宿主消费的 raw 形态')
    assert.equal(count.output.schema.properties.sections.type, undefined, 'json 节点是注解型（无 type）')
    assert.equal(count.timeoutMs, 120000, '三个脚本型工具的 timeoutMs 照常透传')
  } finally {
    rmSync(d, { recursive: true, force: true })
  }
})

test('③ 兼容实现自身对作者期 DSL 定义期响亮失败（坏 schema 不得静默变成「工具消失」）', () => {
  const output = (schema) => ({ schema, render: () => [] })
  const base = { description: 'probe', parameters: {}, execute: () => ({}) }
  // `required` 只能作「属性声明标记」（properties 映射里的属性对象上，required: true）；
  // 放在对象/数组项等值节点本身上（如 schema 根的 required: [...]）宿主 DSL 拒绝——随包实现必须同样抛错。
  assert.throws(
    () => lite.defineTool({ ...base, name: 'bad-required', output: output({ type: 'object', additionalProperties: false, properties: { x: { type: 'string' } }, required: ['x'] }) }),
    /required is not supported by the value schema DSL/,
  )
  // 正向对照：properties 映射里的属性对象写 required: true 合法，并折进父对象的 required 列表（与宿主实装 0.3.0-rc.2 实测一致）
  const withRequired = lite.defineTool({
    ...base,
    name: 'ok-prop-required',
    output: output({ type: 'object', additionalProperties: false, properties: { x: { type: 'string', required: true } } }),
  })
  assert.deepEqual(withRequired.output.schema, { type: 'object', additionalProperties: false, properties: { x: { type: 'string' } }, required: ['x'] })
  // object 必须显式 additionalProperties 布尔值
  assert.throws(
    () => lite.defineTool({ ...base, name: 'bad-object', output: output({ type: 'object', properties: {} }) }),
    /additionalProperties must be explicitly true or false/,
  )
  // 未知类型 / 未知关键字
  assert.throws(
    () => lite.defineTool({ ...base, name: 'bad-type', output: output({ type: 'object', additionalProperties: false, properties: { x: { type: 'weird' } } }) }),
    /type must be string\/number\/integer\/boolean\/null\/array\/object\/json/,
  )
  assert.throws(
    () => lite.defineTool({ ...base, name: 'bad-key', output: output({ type: 'object', additionalProperties: false, properties: { x: { type: 'string', minLength: 1 } } }) }),
    /minLength is not supported by the value schema DSL/,
  )
  // 参数属性层 required 只能写 true
  assert.throws(
    () => lite.defineTool({ ...base, name: 'bad-param-required', parameters: { x: { type: 'string', required: false } }, output: output({ type: 'object', additionalProperties: false, properties: {} }) }),
    /required must be true when present/,
  )
  // timeoutMs 非法值（与宿主同口径）
  assert.throws(
    () => lite.defineTool({ ...base, name: 'bad-timeout', timeoutMs: 0, output: output({ type: 'object', additionalProperties: false, properties: {} }) }),
    /defineTool\(bad-timeout\): timeoutMs must be a positive finite number/,
  )
  // 合法定义：参数编译 → 运行时校验（缺失必填 / 枚举外取值 / 类型错）都抛 ToolArgsError|INVALID_ARGS
  const ok = lite.defineTool({
    ...base,
    name: 'ok-tool',
    parameters: {
      text: { type: 'string', required: true, description: '必填' },
      mode: { type: 'string', enum: ['a', 'b'] },
      level: { type: 'integer' },
    },
    output: output({ type: 'object', additionalProperties: false, properties: { echo: { type: 'string' } } }),
  })
  assert.deepEqual(ok.parameters, {
    type: 'object',
    properties: {
      text: { type: 'string', description: '必填' },
      mode: { type: 'string', enum: ['a', 'b'] },
      level: { type: 'integer' },
    },
    required: ['text'],
  })
  assert.deepEqual(lite.validateJsonSchemaValue(ok.parameters, {}, ''), ['missing required property "text"'])
  assert.deepEqual(lite.validateJsonSchemaValue(ok.parameters, { text: 'x', mode: 'c' }, ''), ['"mode" must be one of ["a","b"]'])
  assert.deepEqual(lite.validateJsonSchemaValue(ok.parameters, { text: 'x', level: 1.5 }, ''), ['"level" must be an integer'])
  assert.deepEqual(lite.validateJsonSchemaValue(ok.parameters, { text: 'x', mode: 'a', level: 2 }, ''), [])
  return assert.rejects(() => ok.execute({}, {}), (e) => e.name === 'ToolArgsError' && e.code === 'INVALID_ARGS')
})
