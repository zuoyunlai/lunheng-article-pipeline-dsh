// 随包脚本统一执行器（v19.27.24 · 反哺 2026-12-11 P2-2 / N-06）。
//
// 合并原 `lib/tools.js::runScript` 与 `lib/commands.js::runScriptAsync`，消除两套实现分歧：
//   ① 截断统一按 UTF-8 字节计（`Buffer.byteLength`）且不切开 Unicode 代理对；
//   ② 超时与 `AbortSignal` 取消统一走 `killTree(child)` + 5 s `SIGKILL` 兜底；
//   ③ 子进程环境统一走 `scriptEnv()` 白名单，非 win32 启用 `detached: true` 使 POSIX 进程组
//      `kill(-pid)` 真正生效，Windows 启用 `windowsHide: true`；
//   ④ 同步与异步 `spawn` 错误（如受限沙箱 EPERM）均以 `spawnError` 字段结构化返回，不穿出 Promise。
import { spawn } from 'node:child_process'
import { killTree } from './kill-tree.mjs'
import { scriptEnv } from './script-env.mjs'

/**
 * 异步执行随包 Node 脚本并收集受限 stdout/stderr。
 * @param {string} scriptPath - 脚本绝对路径。
 * @param {string[]} args - 参数数组（不经 shell）。
 * @param {AbortSignal|undefined} signal - 可选取消信号。
 * @param {{ timeoutMs?: number, maxBytes?: number, cwd?: string }} [opts]
 * @returns {Promise<{ code: number|null, out: string, err: string, spawnError: string|null, timedOut: boolean, truncated: boolean }>}
 */
export function runScript(scriptPath, args, signal, { timeoutMs, maxBytes, cwd } = {}) {
  return new Promise((resolve) => {
    let child
    try {
      child = spawn(process.execPath, [scriptPath, ...args], {
        stdio: ['ignore', 'pipe', 'pipe'],
        windowsHide: true,
        ...(process.platform !== 'win32' ? { detached: true } : {}),
        env: scriptEnv(),
        ...(cwd ? { cwd } : {}),
      })
    } catch (e) {
      resolve({ code: null, out: '', err: String(e?.message || e), spawnError: e?.code || 'SPAWN_FAILED', timedOut: false, truncated: false })
      return
    }
    let out = '', err = '', truncated = false, timedOut = false, settled = false
    const cap = Number.isFinite(maxBytes) && maxBytes > 0 ? maxBytes : Infinity
    const byteAcc = { out: 0, err: 0 }
    const append = (cur, d, key) => {
      const s = String(d)
      const next = byteAcc[key] + Buffer.byteLength(s, 'utf8')
      if (next <= cap) { byteAcc[key] = next; return cur + s }
      truncated = true
      const whole = cur + s
      let acc = 0, cut = 0
      for (const ch of whole) {
        const bytes = Buffer.byteLength(ch, 'utf8')
        if (acc + bytes > cap - 3) break
        acc += bytes
        cut += ch.length
      }
      byteAcc[key] = cap
      return whole.slice(0, cut) + '…'
    }
    let esc = null
    const onAbort = () => {
      killTree(child)
      if (!esc) {
        esc = setTimeout(() => killTree(child, 'SIGKILL'), 5000)
        if (typeof esc.unref === 'function') esc.unref()
      }
    }
    const timer = Number.isFinite(timeoutMs) && timeoutMs > 0
      ? setTimeout(() => { timedOut = true; onAbort() }, timeoutMs)
      : null
    const done = (payload) => {
      if (settled) return
      settled = true
      if (timer) clearTimeout(timer)
      if (esc) clearTimeout(esc)
      if (signal) signal.removeEventListener('abort', onAbort)
      resolve(payload)
    }
    if (signal) {
      if (signal.aborted) onAbort()
      else signal.addEventListener('abort', onAbort, { once: true })
    }
    child.stdout?.setEncoding('utf8')
    child.stderr?.setEncoding('utf8')
    child.stdout?.on('data', (d) => { out = append(out, d, 'out') })
    child.stderr?.on('data', (d) => { err = append(err, d, 'err') })
    child.on('error', (e) => done({ code: null, out, err: err + String(e.message), spawnError: e?.code || 'SPAWN_FAILED', timedOut, truncated }))
    child.on('close', (code) => done({ code: code ?? null, out, err, spawnError: null, timedOut, truncated }))
  })
}
