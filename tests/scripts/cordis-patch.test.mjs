// 批 5-2 拆分（v18.68.0）：本文件由 tests/scripts.test.mjs 按目标脚本 cordis-patch 拆出（原巨石 115 test / 3.2K 行）。
// 用例内容逐字保留（含「为什么」注释）；共享夹具见 tests/_scripts-shared.mjs 与 tests/_fixtures.mjs。
// 运行：node --test tests/scripts/cordis-patch.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { writeFileSync, readFileSync, existsSync, rmSync, mkdirSync, cpSync, statSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { ROOT, SCRIPTS, run, parseJson, tmp, mkProject, mkRepo, MD, mkSvg, DRAFT_WITH_ENDNOTES, CARD, NPM_UNAVAILABLE, PIPE_SPAWN_BLOCKED, skipWhen, buildDeliveryNoteWithSec6, DELIVERY_NOTE_OTHER_SECTIONS } from '../_fixtures.mjs'
import { mkProj, DRAFT_OK, cardOk, setupCards, gateOf, mkTriFixture, mform8Of } from '../_scripts-shared.mjs'


test('cordis.patch.yml：三档 agentOptions 表达式形态正确（未设=undefined，只给 model 亦生效，含一键退路）', () => {
  const patch = readFileSync(join(ROOT, 'cordis.patch.yml'), 'utf8')
  const exprs = [...patch.matchAll(/agentOptions:\s*!!js\s+"(.+?)"\s*$/gm)].map((m) => m[1])
  assert.equal(exprs.length, 3, '应恰有三档 agentOptions 表达式（检索/强推理/审计）')
  const evalWith = (expr, env) => new Function('process', `return (${expr})`)({ env })
  // ① 全未设 → undefined（**不得传 {}**：空对象会触发 provider 的 agentOptions 能力门）
  for (const e of exprs) assert.equal(evalWith(e, {}), undefined, '未设任何 env 时必须为 undefined（全继承）')
  // ② 只给 model → {model}（字段独立：provider 由宿主逐字段继承父级）
  assert.deepEqual(evalWith(exprs[0], { LUNHENG_RETRIEVAL_MODEL: 'X' }), { model: 'X' }, '只给 model 必须生效')
  // ③ 只给 provider → {provider}
  assert.deepEqual(evalWith(exprs[0], { LUNHENG_RETRIEVAL_PROVIDER: 'P' }), { provider: 'P' })
  // ④ 两者都给
  assert.deepEqual(evalWith(exprs[0], { LUNHENG_RETRIEVAL_PROVIDER: 'P', LUNHENG_RETRIEVAL_MODEL: 'X' }), { provider: 'P', model: 'X' })
  // ⑤ 一键退路 LUNHENG_TIERING=off（即便其它变量已设）
  assert.equal(evalWith(exprs[0], { LUNHENG_TIERING: 'off', LUNHENG_RETRIEVAL_PROVIDER: 'P', LUNHENG_RETRIEVAL_MODEL: 'X' }), undefined, 'kill switch 必须压过其它变量')
  // ⑥ 红线复核：表达式内不得出现被禁标识符
  for (const e of exprs) {
    assert.ok(!/require\(|import\(|eval\(|fs\.|node:|child_process|getBuiltinModule|new Function/.test(e), '分档表达式不得含被禁标识符：' + e.slice(0, 60))
  }
  // ⑦ 不得再写死厂商默认模型（宿主无模型级回退，写错 = 该档不可用）
  for (const bad of ['deepseek-v4-flash', 'deepseek-v4-pro']) {
    assert.ok(!patch.includes(bad), `cordis.patch.yml 不得硬编码厂商默认模型 ${bad}——应由 model-routing.mjs 按本机实况生成`)
  }
})

// v19.27.24（反哺 2026-11-30 F-16）：`examples/preset/` 从「目录式 preset」改为**可安装的 bundle**。
//   病灶：DSH 0.2.2 线起目录式发现被移除（`$DSH_HOME/.agent-presets/<id>/` 不再被读取，
//   官方原文「Nothing reads that directory any more」），而本目录旧头注释仍宣称自己是合法 preset
//   目录 → 用户照 README 复制/软链后**什么都没发生且无诊断**。
//   现行契约：bundle patch 里一行 `name: '@deepseek-ai/dsh-agent-preset'` 的声明行，
//   `config: { id, plugins, name?, description?, order? }`；本目录的 `package.json` 用
//   `dsh.bundle.patch` 指向 `./agent.cordis.yml`。
//   本用例钉三点：① bundle 声明指向的文件存在；② 声明行字段完整（id/plugins）；
//   ③ `plugins` 下正是三档工具行，且头注释写明「不携带技能」这一决定。
test('examples/preset/（v19.27.24）：bundle 声明 + dsh-agent-preset 声明行契约', () => {
  const dir = join(ROOT, 'examples', 'preset')
  // 随包发布不能带嵌套 package.json（pack-smoke 的发布面污染门），故清单以 template 命名，
  // 安装时由用户复制目录并改名（见该目录 README）。
  const manifestPath = join(dir, 'package.template.json')
  assert.ok(existsSync(manifestPath), 'examples/preset/ 必须带 package.template.json（安装时改名为 package.json）')

  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  assert.equal(manifest.dsh?.bundle?.patch, './agent.cordis.yml', '清单必须声明 dsh.bundle.patch → ./agent.cordis.yml')

  const patchPath = join(dir, 'agent.cordis.yml')
  assert.ok(existsSync(patchPath), 'patch 文件必须存在')
  const patch = readFileSync(patchPath, 'utf8')

  // 声明行：name 必须是官方 preset 包，config 必须带 id 与 plugins
  assert.match(patch, /name:\s*'@deepseek-ai\/dsh-agent-preset'/, '必须插一行 @deepseek-ai/dsh-agent-preset 声明行（现行 preset 契约）')
  assert.match(patch, /^\s+id:\s*lunheng-tiered\s*$/m, '声明 config.id 必须是 lunheng-tiered')
  assert.match(patch, /^\s+plugins:\s*$/m, '声明 config 必须带 plugins 列表')

  // 三档工具行在 plugins 下（toolName 逐档唯一）
  for (const name of ['subagent_retrieval', 'subagent_strong', 'subagent_audit']) {
    assert.ok(patch.includes(`toolName: ${name}`), `plugins 必须包含 ${name}`)
  }

  // 头注释必须写明「不携带技能」这一决定（含 rank 250 vs 300 的静默冲突理由）
  assert.match(patch, /不携带技能/, '头注释必须写明「preset 不携带技能」这一决定（含 rank 250 vs 300 的静默冲突理由）')

  // 旧机制不得复活：目录式 preset 的 `agent-tiered/` 子目录与「复制到 preset 根」的说法都不得再出现
  assert.ok(
    !existsSync(join(dir, 'agent-tiered')),
    'v18.61.0 的 agent-tiered/ 目录已并入 agent.cordis.yml——不得复活成双份',
  )
  const readme = readFileSync(join(dir, 'README.md'), 'utf8')
  assert.match(readme, /install_bundle/, 'README 必须给出 bundle 安装方式（install_bundle）')
  assert.match(readme, /agent-presets/, 'README 必须点名已废弃的目录式路径（`~/.dsh/.agent-presets/`），否则用户会照旧机制操作')
  assert.equal(manifest.name, 'lunheng-preset-tiered', '清单名必须是稳定的 bundle 名（安装后按它出现在 bundle 列表）')
})

