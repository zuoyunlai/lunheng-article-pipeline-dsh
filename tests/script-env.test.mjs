// 随包脚本的子进程环境白名单（v19.27.24 · 反哺 2026-11-30 F-14）。
//
// 病灶：`lib/tools.js` / `lib/commands.js` 用 `spawn(process.execPath, …)` 跑随包脚本时**不传 env** →
//   子进程继承宿主全量环境（含任何已注入的 API key）。宿主自己的 shell 工具是先清洗再派生的。
// 修法：`lib/script-env.mjs` 只透传「跑 node 脚本所必需」的白名单键 + `LUNHENG_*` 部署开关。
//
// 本文件锁三件事：① 凭据类键不外泄；② 白名单键确实透传；③ LUNHENG_* 与显式 extra 可用。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { scriptEnv, SCRIPT_ENV_ALLOW } from '../lib/script-env.mjs'

test('script-env：凭据类变量不得进入子进程环境', () => {
  const prev = {}
  const injected = {
    DEEPSEEK_API_KEY: 'sk-should-not-leak',
    OPENAI_API_KEY: 'sk-should-not-leak',
    GITHUB_TOKEN: 'should-not-leak',
    AWS_SECRET_ACCESS_KEY: 'should-not-leak',
  }
  for (const [k, v] of Object.entries(injected)) {
    prev[k] = process.env[k]
    process.env[k] = v
  }
  try {
    const env = scriptEnv()
    for (const k of Object.keys(injected)) {
      assert.equal(env[k], undefined, `${k} 不得透传给随包脚本`)
    }
  } finally {
    for (const [k, v] of Object.entries(prev)) {
      if (v === undefined) delete process.env[k]
      else process.env[k] = v
    }
  }
})

test('script-env：白名单键（PATH / 临时目录 / DSH_HOME 等）照常透传', () => {
  const had = process.env.DSH_HOME
  process.env.DSH_HOME = 'C:/fake-dsh-home'
  try {
    const env = scriptEnv()
    assert.equal(env.DSH_HOME, 'C:/fake-dsh-home', 'DSH_HOME 是会话库定位所需，必须透传')
    const pathKey = Object.hasOwn(process.env, 'PATH') ? 'PATH' : 'Path'
    assert.equal(env[pathKey], process.env[pathKey], 'PATH 必须透传（否则子进程找不到 node/git）')
    for (const k of Object.keys(env)) {
      assert.ok(
        SCRIPT_ENV_ALLOW.includes(k) || k.startsWith('LUNHENG_') || k === 'LUNHENG_STATS_ROUTE',
        `环境键 ${k} 不在白名单内——新增透传必须先改 lib/script-env.mjs 并说明理由`,
      )
    }
  } finally {
    if (had === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = had
  }
})

test('script-env：LUNHENG_* 部署开关与显式 extra 可用（同名 extra 覆盖）', () => {
  const had = process.env.LUNHENG_TIERING
  process.env.LUNHENG_TIERING = 'on'
  try {
    const env = scriptEnv({ LUNHENG_TIERING: 'off', LUNHENG_EXTRA: '1' })
    assert.equal(env.LUNHENG_TIERING, 'off', '显式 extra 覆盖同名环境值')
    assert.equal(env.LUNHENG_EXTRA, '1', 'extra 里非白名单的 LUNHENG_* 也允许（测试/工具显式注入）')
  } finally {
    if (had === undefined) delete process.env.LUNHENG_TIERING
    else process.env.LUNHENG_TIERING = had
  }
})
