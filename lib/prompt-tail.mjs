// H4 系统提示词按需追加模块（v19.27.24 · 反哺 2026-12-11 E1：由 `lib/index.js` 抽离）。
//
// 通过官方 `systemPrompt.section()` 在 `order: 10300` 位置按需追加「论衡·按需追加」段
// （`interpolate: false` 保持逐字，不覆盖宿主其余 section 与变量）。
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

export const PROMPT_TAIL_ORDER = 10300

/**
 * 组装「论衡·按需追加」纯文本段（纯函数，可直接单测）。
 * @param {{ packageVersion: string, changeSurface: { count: number|null, anchor: string|null, headOnly?: boolean, stale?: boolean }|null }} input
 * @returns {string}
 */
export function buildPromptTail({ packageVersion, changeSurface }) {
  const changeLine = changeSurface
    ? (changeSurface.count === null
      ? `> **变更面**：本次行为变更**未登记**（CHANGELOG 里没有 \`<!-- 行为变更 N 条 | 锚点 = … -->\` 机读行）${changeSurface.anchor ? `——详见 \`${changeSurface.anchor}\`` : '——随包目录不含 CHANGELOG，读不到'}`
      : `> **变更面**：**行为变更 ${changeSurface.count} 条**${changeSurface.anchor ? `｜锚点 = \`${changeSurface.anchor}\`` : ''}${changeSurface.headOnly ? '｜（本次只扫了 CHANGELOG 前 200 KB）' : ''}${changeSurface.stale ? '｜⚠ 该登记属于**上一版**——本版 CHANGELOG 段尚未登记变更面' : ''}`)
    : ''
  return `\n\n---\n## 论衡·按需追加（v${packageVersion}）\n\n本会话已加载 \`lunheng-article-pipeline\` 技能（v${packageVersion}）。\n${changeLine}\n如需启动流水线：\n1. 主控先走 **Phase 0 定题**（人在环确认主题/类型/外部服务）\n2. Phase 1 三检索员 T1∥T2∥T3 真并行\n3. Phase 2/3/4 全程 \`agents-log.md\` 落盘 / \`status.md\` 主控独占\n详见 \`SKILL.md\` §⚡ 启动速查表。`
}

/**
 * 创建带 TTL 缓存的「工作区是否存在在跑的论衡项目」探测器（判据 = `<cwd>/run/<项目>/status.md` 或 `agents-log.md`）。
 * @param {{ ttlMs?: number }} [opts]
 */
export function createActivityChecker({ ttlMs = 15000 } = {}) {
  const cache = new Map()   // cwd → { at, active }
  return (context) => {
    const cwd = context?.agent?.session?.header?.cwd
      || context?.session?.header?.cwd
      || process.cwd()
    if (typeof cwd !== 'string' || !cwd.trim()) return false
    const now = Date.now()
    const hit = cache.get(cwd)
    if (hit && now - hit.at < ttlMs) return hit.active
    let active = false
    try {
      const runDir = join(cwd.trim(), 'run')
      for (const e of readdirSync(runDir, { withFileTypes: true })) {
        if (!e.isDirectory()) continue
        const proj = join(runDir, e.name)
        if (existsSync(join(proj, 'status.md')) || existsSync(join(proj, 'agents-log.md'))) { active = true; break }
      }
    } catch { /* 无 run/ 或不可读 → 视为无在跑的论衡项目 */ }
    cache.set(cwd, { at: now, active })
    if (cache.size > 32) cache.clear()
    return active
  }
}

/**
 * 注册 H4 `systemPrompt.section`（可选服务：先 `ctx.get('systemPrompt')`，缺失则走 `ctx.inject` 等待）。
 * @returns {Function|object|undefined} disposer 或 Cordis ForkScope
 */
export function installPromptTail(ctx, { cfg, say, getVersion, getChangeSurface }) {
  const sessionHasLunhengActivity = createActivityChecker()
  const promptTailSection = {
    name: 'lunheng',
    order: PROMPT_TAIL_ORDER,
    interpolate: false,
    text: (context) => {
      try {
        if (cfg.promptTail === 'never') return ''
        if (cfg.promptTail === 'auto' && !sessionHasLunhengActivity(context)) return ''
        return buildPromptTail({ packageVersion: getVersion(), changeSurface: getChangeSurface() })
      } catch {
        return ''
      }
    },
  }
  let sp
  try { sp = typeof ctx.get === 'function' ? ctx.get('systemPrompt') : undefined } catch { sp = undefined }
  if (sp && typeof sp.section === 'function') {
    return sp.section(promptTailSection)
  }
  if (typeof ctx.inject === 'function') {
    return ctx.inject(['systemPrompt'], (scope) => scope.systemPrompt.section(promptTailSection))
  }
  say('warn', '· H4 提示词追加未安装：宿主未提供 `systemPrompt.section`（技能 / 工具 / 命令不受影响，仅少一段常驻提示）')
  return undefined
}
