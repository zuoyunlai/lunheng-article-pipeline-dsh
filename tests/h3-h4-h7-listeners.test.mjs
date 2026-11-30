// H4 集成测试（v18.61.0 反哺 v4 落地；v19.27.24 改机制）
//
// v19.27.24（反哺 2026-11-30 F-13）：H4 从 `system-prompt/assemble` waterfall 监听器改为
//   `ctx.systemPrompt.section({ name:'lunheng', order:10300, interpolate:false, text })`。
//   理由（与本仓反哺报告一致）：
//     · 官方映射表把「System prompt configurability」指向 `ctx.systemPrompt.section()`；
//       `assemble` 是专家级整装配改写（返回即权威、作者自担保留 PTC/结构化输出），本包只为追加一段。
//     · 某作用域注册 `complete` section 时，宿主会整段丢弃 waterfall 的 sections → 旧的追加会静默消失；
//       section 注册参与正常排序，不受该分支影响。
//     · 旧的四条「next() 形参 / 下游字段保留 / undefined 兜底 / 无 sections 安全追加」用例，
//       测的都是 waterfall 特有的失败形态；换机制后这些形态结构上不存在，改测新契约：
//       注册形态、文本 provider 的开关行为、不再注册 assemble 监听器、版本自证。
// 历史（保留以免后人重踩）：v18.62.1 修过 2 参不调 next() 的截断；v18.76.0 把版本号改为每次现读；
//   v18.78.1 修过 next() 返回 undefined 时抹掉 contexts/variables 的兜底。这些都随机制替换失效。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const PACKAGE_ROOT = join(HERE, '..')
const INDEX_MOD = join(PACKAGE_ROOT, 'lib', 'index.js')

/** 极简 Cordis-like ctx：收监听器、收 systemPrompt.section 注册。 */
function makeCordaxLikeCtx() {
  const listeners = Object.create(null)
  const sections = []
  const effectDisposers = []
  const ctx = {
    get: (n) => ({
      tools: { register: () => [], guard: () => undefined },
      commands: { register: () => () => {} },
      skills: { register: () => () => {} },
      systemPrompt: {
        section: (definition) => {
          sections.push(definition)
          return () => {}
        },
      },
    })[n],
    on: (event, listener) => {
      ;(listeners[event] ??= []).push(listener)
      return () => {}
    },
    effect: (fn) => {
      const result = fn()
      if (result && typeof result.then === 'function') {
        result.then((d) => effectDisposers.push(d)).catch(() => {})
      } else if (typeof result === 'function') {
        effectDisposers.push(result)
      }
      return () => {}
    },
    logger: { info: () => {}, warn: () => {}, error: () => {} },
  }
  return { ctx, listeners, sections }
}

/** 起一次 apply，返回捕获到的监听器与 section 注册。 */
async function boot(config = { promptTail: 'always' }) {
  const env = makeCordaxLikeCtx()
  const mod = await import(pathToFileURL(INDEX_MOD).href)
  mod.apply(env.ctx, config)
  await new Promise((r) => setTimeout(r, 80))
  return { ...env, mod }
}

/** 取「论衡」那一条 section 定义（必须恰好一条）。 */
function lunhengSection(sections) {
  const hits = sections.filter((s) => s.name === 'lunheng')
  assert.equal(hits.length, 1, `应注册恰好 1 条 name=lunheng 的 section，实得 ${hits.length}`)
  return hits[0]
}

test('H4 契约：注册 systemPrompt.section（name=lunheng / order=10300 / interpolate=false / text 为函数）', async () => {
  const { sections } = await boot()
  const def = lunhengSection(sections)
  assert.equal(def.order, 10300, 'H4 段排序位必须是 10300（persona-suffix 10200 之后，与旧「追加在末尾」等价）')
  assert.equal(def.interpolate, false, '尾注含 {{…}} 形态说明，必须禁用宿主插值以保持逐字')
  assert.equal(typeof def.text, 'function', 'text 必须是 provider 函数（开关按装配时判定，不是注册时快照）')
})

test('H4 文本：always 下含技能名与当前包版本；尾注内所有 vX.Y.Z 都等于当前版本', async () => {
  const { sections } = await boot()
  const def = lunhengSection(sections)
  const text = await def.text({ agent: {} })

  assert.ok(text.includes('lunheng-article-pipeline'), '尾注应包含论衡技能名')
  const pkgVersion = JSON.parse(readFileSync(join(PACKAGE_ROOT, 'package.json'), 'utf8')).version
  assert.ok(text.includes(`v${pkgVersion}`), `尾注应带当前包版本 v${pkgVersion}`)

  // 尾注里**所有** `vX.Y.Z` 形态都必须等于当前版本——派生一旦被改回字面量，这条立刻红。
  const found = [...new Set([...text.matchAll(/v(\d{1,3}\.\d{1,3}\.\d{1,3})/g)].map((m) => m[1]))]
  const stale = found.filter((v) => v !== pkgVersion)
  assert.deepEqual(
    stale,
    [],
    `尾注含非当前版本号 ${stale.join(', ')}（当前 = ${pkgVersion}）——` +
      '该串每会话进模型上下文，旧版本号会直接抵消版本自证行；真源 = lib/index.js 的 buildPromptTail()（应全部走 readPackageVersion() 派生）',
  )
})

test('基线契约：只注册 H2 监听器（tools/post-execute）；H4 不再占用 system-prompt/assemble；H3/H5/H7 仍为 0', async () => {
  const { listeners } = await boot()
  assert.ok((listeners['tools/post-execute'] || []).length >= 1, 'H2 应注册')
  assert.equal(
    (listeners['system-prompt/assemble'] || []).length,
    0,
    'H4 已改 systemPrompt.section —— 不得再注册 assemble 监听器（否则尾注会重复注入一次）',
  )
  assert.equal((listeners['agent/request'] || []).length, 0, 'H7 应已移除（payload 无判别键，死监听器）')
  assert.equal((listeners['assistant/chunk'] || []).length, 0, 'H3 应已移除（无派发方）')
  assert.equal((listeners['file-watcher:change'] || []).length, 0, 'H5 应已移除（无派发方）')
})

test('H4 装配安全：section 只产出文本，不再改写装配结果（结构上不存在抹掉 contexts/variables 的路径）', async () => {
  // 旧实现必须手拼 `{...base, sections:[...]}`，并在 next() 返回 undefined 时兜底；
  // 换机制后这段风险被「只提供 text」的契约消除。这条断言守的是「不得把 section 改成
  // 返回装配对象的形状」——注册对象的顶层键只有 name/order/interpolate/text。
  const { sections } = await boot()
  const def = lunhengSection(sections)
  assert.deepEqual(Object.keys(def).sort(), ['interpolate', 'name', 'order', 'text'])
})
