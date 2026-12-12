// 终止子进程树（v19.27.16 · 全量静态审计 R-05）。
//
// 病灶：`lib/tools.js` 的超时/取消只对**直接子进程**发 SIGTERM/SIGKILL。Windows 的
//   `TerminateProcess` 不会级联到孙子进程；脚本内部再 `spawn` 的 node/git 会在超时后残留。
// 判据（跨平台，尽力而为、绝不抛错）：
//   · win32：`taskkill /PID <pid> /T /F` 递归终止整棵树；若 `taskkill` spawn 失败或非零退出
//     （受限环境/权限问题），兜底 `child.kill()` 至少确保直接子进程被终止（不使用 Win11 已移除的 wmic）；
//   · 其它（POSIX）：配合调用方 `detached: true` 按进程组 `kill(-pid)` 终止整棵树，再对直接子进程兜底。
// 边界（如实）：本函数是 best-effort；进程已退出、权限不足、pid 复用等情形不向上抛异常。
import { spawn } from 'node:child_process'

/**
 * @param child - `node:child_process` 的 ChildProcess（至少有 `pid` / `kill`）。
 * @param signal - POSIX 信号名（win32 忽略，恒用 /F）。
 */
export function killTree(child, signal = 'SIGTERM') {
  if (!child || typeof child.pid !== 'number' || child.pid <= 0) return
  if (process.platform === 'win32') {
    const fallbackKill = () => { try { child.kill() } catch { /* 已退出 */ } }
    try {
      const p = spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true })
      p.on('error', fallbackKill)
      p.on('exit', (code) => { if (code !== 0) fallbackKill() })
      if (typeof p.unref === 'function') p.unref()
    } catch {
      fallbackKill()
    }
    return
  }
  try { process.kill(-child.pid, signal) } catch { /* 非进程组组长 / 已退出 */ }
  try { child.kill(signal) } catch { /* 已退出 */ }
}
