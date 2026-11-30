// promptTail 常驻注入门控回归测试（v19.27.21 立；v19.27.24 改机制）
//
// 为什么要这一条：H4 原本每次提示词装配都无条件追加约 400–600 B 的段，而本包的价值只在
//   「真的要写长文」时兑现。加了开关之后，**门控本身**必须有测试：否则「auto 永不注入」与
//   「auto 永远注入」两种退化在只测内容的那组用例里都看不出来。
//
// v19.27.24（反哺 2026-11-30 F-13）：H4 从 `system-prompt/assemble` waterfall 改为
//   `ctx.systemPrompt.section()`。门控判定从「listener 内早退」移进 section 的 text provider：
//   不注入时返回空串（宿主渲染时空段不贡献内容）。四个状态穷举保持不变：
//   never / always / auto-无项目 / auto-有项目。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HERE, '..')
const INDEX_MOD = join(ROOT, 'lib', 'index.js')

/** 与 tests/h3-h4-h7-listeners.test.mjs 同款的极简 ctx（收 section 注册 + 监听器）。 */
function makeCtx() {
  const listeners = {}
  const sections = []
  const ctx = {
    get: (n) => ({
      tools: { register: () => () => {}, guard: () => () => {} },
      systemPrompt: { section: (definition) => { sections.push(definition); return () => {} } },
    })[n],
    on: (event, listener) => { (listeners[event] ??= []).push(listener); return () => {} },
    effect: (fn) => { const r = fn(); return typeof r === 'function' ? r : () => {} },
    commands: { register: () => () => {} },
    skills: { register: () => () => {} },
    logger: { info: () => {}, warn: () => {}, error: () => {} },
  }
  return { ctx, listeners, sections }
}

/** 按给定开关与装配 context 取论衡段的文本（不注入时为空串）。 */
async function tailFor(config, context) {
  const { ctx, sections } = makeCtx()
  const mod = await import(pathToFileURL(INDEX_MOD).href)
  mod.apply(ctx, config)
  await new Promise((r) => setTimeout(r, 60))
  const def = sections.find((s) => s.name === 'lunheng')
  assert.ok(def, 'H4 section 未注册')
  return String(await def.text(context))
}

/** 造一个「有在跑的论衡项目」的工作区。 */
function makeWorkspaceWithProject() {
  const dir = mkdtempSync(join(tmpdir(), 'lunheng-tail-'))
  mkdirSync(join(dir, 'run', 'demo'), { recursive: true })
  writeFileSync(join(dir, 'run', 'demo', 'status.md'), '# status\n\n| Phase 1 | 🔄 |\n', 'utf8')
  return dir
}

test('never：完全不注入（连版本自证行都没有）', async () => {
  const dir = makeWorkspaceWithProject()
  try {
    const tail = await tailFor({ promptTail: 'never' }, { agent: { session: { header: { cwd: dir } } } })
    assert.equal(tail, '', `never 下不得注入任何段，实际：${tail.slice(0, 120)}`)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('always：无条件注入（旧行为，给「任何会话都看版本」的部署）', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'lunheng-tail-'))
  try {
    // 注意：这个目录**没有** run/ 项目——always 仍须注入
    const tail = await tailFor({ promptTail: 'always' }, { agent: { session: { header: { cwd: dir } } } })
    assert.ok(tail.includes('按需追加'), `always 下必须注入，实际：${tail.slice(0, 120)}`)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('auto（默认）：工作区无 run/ 项目时不注入', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'lunheng-tail-'))
  try {
    const tail = await tailFor({}, { agent: { session: { header: { cwd: dir } } } })
    assert.equal(tail, '', `auto 且无项目时不得注入，实际：${tail.slice(0, 120)}`)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('auto（默认）：工作区有 run/<项目>/status.md 时注入', async () => {
  const dir = makeWorkspaceWithProject()
  try {
    const tail = await tailFor({}, { agent: { session: { header: { cwd: dir } } } })
    assert.ok(tail.includes('按需追加'), `auto 且有项目时必须注入，实际：${tail.slice(0, 120)}`)
    // 注入内容仍须带版本自证（该段的核心职责之一）
    assert.match(tail, /v\d+\.\d+\.\d+/, '注入段仍须带版本号')
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('section 契约：text provider 不抛错（ctx 缺 agent/session 时按「无活动」处理，不炸装配）', async () => {
  const tail = await tailFor({ promptTail: 'auto' }, {})
  assert.equal(tail, '', 'context 缺 cwd 时按无活动处理，返回空串而不是抛错')
})
