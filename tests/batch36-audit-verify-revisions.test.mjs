// 2026-12-11 反哺报告（v19.27.24 代码质量与架构审计核实与修订）全批回归网。
// 覆盖 Batch A–D 新增的门禁与运行期防线，确保每一条修复都有独立可复现的红→绿回归钉。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { ROOT, run, tmp, mkRepo } from './_fixtures.mjs'
import { stripComments } from '../scripts/_lib/source-mask.mjs'
import { handlePanelRequest, registerPanel } from '../lib/panel.mjs'

// ─────────────────── Batch A · A1（N-01）：规则 ㉚ 不得再假绿 ───────────────────

test('A1 (N-01)：stripComments 仅剥注释、保留字符串/模板字面量且不被串内 // 误截断', () => {
  const pkgVer = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version
  const code = [
    `// 注释里的 v${pkgVer} 必须被剥掉`,
    `/* 块注释里的 ${pkgVer} 也必须被剥掉 */`,
    `const url = "https://example.com/${pkgVer}"`,
    `const tpl = \`## 论衡（v${pkgVer}）\``,
  ].join('\n')
  const out = stripComments(code)
  assert.equal(out.length, code.length, 'stripComments 必须保持等长（不漂移行号）')
  const lines = out.split('\n')
  assert.ok(!lines[0].includes(pkgVer), '行注释里的版本号必须被屏蔽')
  assert.ok(!lines[1].includes(pkgVer), '块注释里的版本号必须被屏蔽')
  assert.ok(lines[2].includes(pkgVer), '双引号字符串（含 //）里的版本号不得被误剥')
  assert.ok(lines[3].includes(pkgVer), '模板字面量里的版本号不得被屏蔽')
})

test('A1 (N-01)：consistency-check 规则 ㉚ 负向验证——lib/** 代码/字符串硬编码当前版本必须报 P1', () => {
  const { d, R, repo } = mkRepo()
  try {
    const pkgVer = JSON.parse(readFileSync(join(repo, 'package.json'), 'utf8')).version
    const libDir = join(repo, 'lib')
    mkdirSync(libDir, { recursive: true })
    // ① 仅注释含当前版本 → 不应误报规则 ㉚
    writeFileSync(join(libDir, 'ok.js'), `// v${pkgVer} 历史沿革注释\nexport const x = 1\n`, 'utf8')
    const rOk = run([join(R, 'scripts', 'consistency-check.mjs')])
    assert.ok(!/lib 版本写死/.test(rOk.out), `仅注释含当前版本不应报规则 ㉚：${rOk.out.slice(0, 300)}`)

    // ② 字符串与模板字面量硬编码当前版本 → 必须报 P1（旧版 maskNonCode 此处 100% 假绿）
    writeFileSync(join(libDir, 'bad.js'), `export const label = \`## 论衡（v${pkgVer}）\`\n`, 'utf8')
    const rBad = run([join(R, 'scripts', 'consistency-check.mjs')])
    assert.notEqual(rBad.code, 0, 'lib/** 硬编码当前包版本字符串时 consistency-check 必须非 0 退出')
    assert.match(rBad.out, /lib 版本写死/, `输出必须命中规则 ㉚「lib 版本写死」，实际：${rBad.out.slice(0, 400)}`)
  } finally {
    rmSync(d, { recursive: true, force: true })
  }
})

// ─────────────────── Batch A · A3（N-03）：/file 缺 project 返回 400 ───────────────────

test('A3 (N-03)：/lunheng-panel/file 缺 project 参数必须返回 400，不得抛未捕获 TypeError', () => {
  const d = tmp()
  try {
    const ctx = { get: (n) => (n === 'workspaceRegistry' ? { list: () => [{ path: d }] } : undefined) }
    const req = { headers: { host: '127.0.0.1:9612' }, url: '/lunheng-panel/file?rel=status.md', method: 'GET' }
    const res = {
      code: null,
      headers: null,
      body: '',
      writeHead(c, h) { this.code = c; this.headers = h },
      end(b) { this.body = String(b || '') },
    }
    assert.doesNotThrow(() => handlePanelRequest(ctx, req, res), '缺 project 参数不得抛异常')
    assert.equal(res.code, 400, `应返回 400，实际 ${res.code}：${res.body}`)
    assert.match(res.body, /project/, '响应体应说明缺 project 参数')
  } finally {
    rmSync(d, { recursive: true, force: true })
  }
})

// ─────────────────── Batch A · A4（N-04）：ForkScope.dispose() 与 SSE 卸载闭环 ───────────────────

test('A4 (N-04)：registerPanel 在 ctx.inject 返回 Cordis ForkScope 对象时，卸载必调 scope.dispose() 且不误报 warn', () => {
  const warns = []
  let scopeDisposed = false
  let innerDisposed = false
  const ctx = {
    get: () => undefined,
    inject: (_deps, cb) => {
      cb({
        get: (n) => (n === 'webServer' ? { register: () => () => { innerDisposed = true } } : undefined),
      })
      return { dispose() { scopeDisposed = true } }
    },
  }
  const off = registerPanel(ctx, { panel: true }, (level, msg) => {
    if (level === 'warn') warns.push(msg)
  })
  assert.equal(typeof off, 'function')
  off()
  assert.equal(scopeDisposed, true, '外层 ForkScope.dispose() 必须被调用')
  assert.equal(innerDisposed, true, '内层路由 disposer 必须被调用')
  assert.deepEqual(warns, [], `合法 ForkScope 不应打降级 warn，实际：${warns.join(' | ')}`)
})

test('A4 (N-04)：registerPanel 卸载 disposer 必须主动关闭活跃 SSE 连接并释放连接名额', () => {
  const d = tmp()
  try {
    mkdirSync(join(d, 'run', 'demo'), { recursive: true })
    writeFileSync(join(d, 'run', 'demo', 'status.md'), '# Status\n| Phase 0 | ✅ |\n', 'utf8')
    let registeredRoute = null
    const ws = { register: (r) => { registeredRoute = r; return () => {} } }
    const ctx = {
      get: (n) => (n === 'webServer' ? ws : n === 'workspaceRegistry' ? { list: () => [{ path: d }] } : undefined),
    }
    const disposePanel = registerPanel(ctx, { panel: true }, () => {})
    assert.ok(registeredRoute, '应注册面板路由')
    // 建立 4 条满额 SSE 连接，不触发 req close，模拟 HMR/卸载
    for (let i = 0; i < 4; i++) {
      const req = { headers: { host: '127.0.0.1:9612' }, url: '/lunheng-panel/events?project=demo', method: 'GET', on() {} }
      const res = { writeHead() {}, write() { return true }, end() {} }
      registeredRoute.handler(req, res)
    }
    // 卸载面板 → 4 条活跃 SSE 必须全部关闭并清零名额
    disposePanel()
    // 重新建立 1 条 SSE：若旧连接未清零此处会报 503
    let code = null
    const req5 = { headers: { host: '127.0.0.1:9612' }, url: '/lunheng-panel/events?project=demo', method: 'GET', on() {} }
    const res5 = { writeHead(c) { code = c }, write() { return true }, end() {} }
    const closeListeners = []
    req5.on = (ev, fn) => { if (ev === 'close') closeListeners.push(fn) }
    handlePanelRequest(ctx, req5, res5)
    assert.equal(code, 200, '卸载后旧 SSE 连接应已回收，新连接不得被 503 拒绝')
    for (const fn of closeListeners) fn()
  } finally {
    rmSync(d, { recursive: true, force: true })
  }
})

test('A4 (N-04)：H4 经延迟 ctx.inject 返回 Cordis ForkScope 时，卸载必调 dispose() 且记录 info', async () => {
  const infos = []
  let scopeDisposed = false
  let effectDispose = null
  const ctx = {
    get: () => undefined,
    inject: (deps, cb) => {
      if (deps.includes('systemPrompt')) {
        cb({ systemPrompt: { section: () => () => {} } })
        return { dispose() { scopeDisposed = true } }
      }
      return () => {}
    },
    on: () => () => {},
    effect: (fn) => {
      const d = fn()
      if (typeof d === 'function') effectDispose = d
      return () => {}
    },
    skills: { register: () => () => {} },
    logger: { info: (m) => infos.push(m), warn: () => {}, error: () => {} },
  }
  const mod = await import(pathToFileURL(join(ROOT, 'lib', 'index.js')).href)
  mod.apply(ctx, { panel: false })
  await new Promise((r) => setTimeout(r, 80))
  assert.ok(infos.some((m) => m.includes('H4 提示词追加已注册')), `ForkScope 返回形态下也应打印 H4 已注册 info，实际：${infos.join(' | ')}`)
  assert.equal(typeof effectDispose, 'function')
  effectDispose()
  assert.equal(scopeDisposed, true, 'effect 卸载时必须调用 H4 ForkScope.dispose()')
})

// ─────────────────── Batch B · B1–B5 边界正确性回归 ───────────────────

test('B1 (N-05)：H2 标记在多维度命中 + 超预算 + 多种复核类别时，COVERAGE_LINE 与尾指引不得被 800 字截断', async () => {
  const { COVERAGE_LINE } = await import(pathToFileURL(join(ROOT, 'lib', 'ethics-sanitize.js')).href)
  const mod = await import(pathToFileURL(join(ROOT, 'lib', 'index.js')).href)
  let h2 = null
  const ctx = {
    get: () => undefined,
    inject: () => () => {},
    on: (ev, fn) => { if (ev === 'tools/post-execute') h2 = fn; return () => {} },
    effect: (fn) => { fn(); return () => {} },
    skills: { register: () => () => {} },
    logger: { info() {}, warn() {}, error() {} },
  }
  mod.apply(ctx, { panel: false, hookMaxBlockChars: 300, hookMaxTotalChars: 400 })
  await new Promise((r) => setTimeout(r, 80))
  assert.ok(h2, '应注册 H2 监听器')
  const dense =
    '受访者张三的身份证 11010519491231002X、手机 138-1234-5678、固话 010-12345678、' +
    '邮箱 demo@example.com、银行卡 6222021234567890123、订单 1234567890123456、' +
    '护照 E12345678、住址 3号楼802室、WeChat: demo_user、车牌 京A12345、张三@例子.中国、王五赵六李明。'
  const blocks = [
    { type: 'text', text: dense },
    { type: 'text', text: 'A'.repeat(350) },   // 触发 too-large-for-hook
    { type: 'text', text: 'B'.repeat(250) },   // 触发 budget-exhausted
  ]
  const decided = await h2({ name: 'read' }, Object.freeze({ content: Object.freeze(blocks) }), async () => ({ kind: 'accept' }))
  assert.ok(Array.isArray(decided.additionalContexts) && decided.additionalContexts.length === 1, '应注入 H2 标记')
  const text = decided.additionalContexts[0].content[0].text
  assert.ok(text.length <= 800, `标记长度应保持 ≤800 预算，实际 ${text.length}`)
  assert.ok(text.includes(COVERAGE_LINE), `COVERAGE_LINE 不得被截断，实际尾段：${text.slice(-160)}`)
  assert.ok(text.includes('lunheng_ethics_sanitize'), '尾部工具指引不得被截断')
})

test('B2 (N-07)：mode=none 返回 uncovered:{}；低置信满 200 条不挤掉 uncovered-kind；im-account 忽略大小写', async () => {
  const { sanitize, loadDicts } = await import(pathToFileURL(join(ROOT, 'lib', 'ethics-sanitize.js')).href)
  const { detectUncovered } = await import(pathToFileURL(join(ROOT, 'lib', 'ethics-coverage.js')).href)
  // ① mode=none 含 uncovered: {}
  const noneRes = sanitize('任意文本', { mode: 'none' })
  assert.deepEqual(noneRes.uncovered, {}, 'mode=none 必须返回 uncovered: {} 以与 output.schema 契约一致')

  // ② 低置信人名塞满 200 条上限时，uncovered-kind 仍必须进入 reviewFlags
  const dicts = loadDicts(join(ROOT, 'skills', 'lunheng-article-pipeline'))
  const manyLow = Array.from({ length: 220 }, (_, i) => `王明${i}号`).join(' ') + ' 护照 E12345678'
  const full = sanitize(manyLow, { mode: 'basic', dicts, maxList: 200 })
  assert.ok(full.reviewFlags.some((f) => f.kind === 'uncovered-kind' && f.uncoveredKind === 'passport-like'),
    '低置信人名占满 maxList 后，uncovered-kind 仍必须保留在 reviewFlags 中')

  // ③ im-account 大小写混排探测
  for (const sample of ['WeChat: abc_1234', 'VX: demo99', 'Weixin：test_id']) {
    const det = detectUncovered(sample)
    assert.equal(det.counts['im-account'], 1, `应探测到大写混排 IM 账号：${sample}`)
  }
})

test('B3 (N-08)：guard 收到 JSON 字符串形态的纯内容参数时，不得误打「未识别出候选路径」告警', async () => {
  const { installMechanismGuard } = await import(pathToFileURL(join(ROOT, 'lib', 'guard.js')).href)
  let guardFn = null
  const warns = []
  const ctx = { get: (n) => (n === 'tools' ? { guard: (fn) => { guardFn = fn; return () => {} } } : undefined) }
  installMechanismGuard(ctx, {
    mechanismRoots: [join(ROOT, 'lib')],
    skillName: 'lunheng-article-pipeline',
    allowed: () => false,
    report: (lvl, msg) => { if (lvl === 'warn') warns.push(msg) },
  })
  assert.ok(guardFn)
  const verdict = guardFn({ name: 'write', arguments: JSON.stringify({ content: 'hello world', mode: 'w' }) })
  assert.equal(verdict, undefined, '纯内容参数应放行')
  assert.deepEqual(warns, [], `JSON 字符串形态纯内容参数不应误打告警，实际：${warns.join(' | ')}`)
})

test('B5 + C3 (N-06 / P2-2)：kill-tree 具备 Windows 失败兜底 child.kill()，且统一 run-script.mjs 具备 windowsHide 与非 win32 detached', async () => {
  const kt = stripComments(readFileSync(join(ROOT, 'lib', 'kill-tree.mjs'), 'utf8'))
  assert.match(kt, /fallbackKill/, 'Windows taskkill 失败路径必须具备 child.kill() 兜底')
  assert.ok(!/wmic/i.test(kt), '代码面禁止依赖 Win11 24H2 起已移除的 wmic')
  const rs = stripComments(readFileSync(join(ROOT, 'lib', 'run-script.mjs'), 'utf8'))
  assert.match(rs, /windowsHide:\s*true/, 'run-script.mjs 的 spawn 必须传 windowsHide: true')
  assert.match(rs, /detached:\s*true/, 'run-script.mjs 非 win32 必须传 detached: true 以使 POSIX kill(-pid) 生效')
  // 验证 tools.js 与 commands.js 均复用统一执行器，无第二份 spawn 实现
  const toolsSrc = stripComments(readFileSync(join(ROOT, 'lib', 'tools.js'), 'utf8'))
  const cmdSrc = stripComments(readFileSync(join(ROOT, 'lib', 'commands.js'), 'utf8'))
  assert.ok(!/\bspawn\s*\(/.test(toolsSrc), 'lib/tools.js 不应保留重复 spawn 实现')
  assert.ok(!/\bspawn\s*\(/.test(cmdSrc), 'lib/commands.js 不应保留重复 spawn 实现')
})

// ─────────────────── Batch C · C1 / C2 去重与无循环版本模块回归 ───────────────────

test('C1 + C2 (N-08 / P1-2)：panel.mjs 已消除重复 safeEntry；pkg-version.mjs 零循环被 index/panel 单向共享', async () => {
  const panelCode = stripComments(readFileSync(join(ROOT, 'lib', 'panel.mjs'), 'utf8'))
  assert.ok(!/function\s+safeEntry\b/.test(panelCode), 'panel.mjs 不应再保留与 statWithin 重复的 safeEntry 函数')
  assert.match(panelCode, /SNAPSHOT_CACHE_MAX/, 'snapshotCache 必须有容量上限')
  assert.ok(!/from\s+['"]\.\/index\.js['"]/.test(panelCode), 'panel.mjs 严禁反向导入 index.js（会触发 ESM 循环依赖 TDZ）')
  const { readPackageVersion } = await import(pathToFileURL(join(ROOT, 'lib', 'pkg-version.mjs')).href)
  const expected = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version
  assert.equal(readPackageVersion(), expected, '共享叶子模块必须返回当前 package.json 版本')
})

// ─────────────────── Batch E · E1 纯函数模块直测（零 ctx mock） ───────────────────

test('E1：computeEthicsDecision 与 buildPromptTail 可直接作为纯函数独立单测（零 ctx 依赖）', async () => {
  const { computeEthicsDecision } = await import(pathToFileURL(join(ROOT, 'lib', 'ethics-hook.mjs')).href)
  const { buildPromptTail } = await import(pathToFileURL(join(ROOT, 'lib', 'prompt-tail.mjs')).href)
  const { sanitize, loadDicts, COVERAGE_LINE } = await import(pathToFileURL(join(ROOT, 'lib', 'ethics-sanitize.js')).href)
  const dicts = loadDicts(join(ROOT, 'skills', 'lunheng-article-pipeline'))

  // ① 纯函数直测 H2 判定
  const out = computeEthicsDecision({
    exec: { name: 'read' },
    result: Object.freeze({ content: Object.freeze([{ type: 'text', text: '联系 138-1234-5678' }]) }),
    decided: { kind: 'accept' },
    cfg: { ethicsHook: true, hookRewriteContent: false },
    dicts,
    sanitize,
    coverageLine: COVERAGE_LINE,
    createId: () => 'fixed-id',
  })
  assert.equal(out.ethicsSanitized.counts.phone, 1)
  assert.equal(out.additionalContexts[0].id, 'fixed-id')
  assert.ok(out.additionalContexts[0].content[0].text.includes(COVERAGE_LINE))

  // ② 纯函数直测 H4 文本构造
  const tail = buildPromptTail({ packageVersion: '1.2.3', changeSurface: { count: 4, anchor: 'CHANGELOG.md § 1.2.3', headOnly: false, stale: false } })
  assert.match(tail, /## 论衡·按需追加（v1\.2\.3）/)
  assert.match(tail, /行为变更 4 条/)
})

