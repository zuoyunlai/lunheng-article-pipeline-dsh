// 包版本读取单点真源（lib/ 入口层共享叶子模块；v19.27.24 · 反哺 2026-12-11 P1-2）。
//
// 为什么拆成独立叶子模块而不是让 `lib/panel.mjs` 反向 import `lib/index.js`：
//   `lib/index.js` 已静态 import `./panel.mjs`；反向导入会在模块顶层求值 `LOADED_VERSION` 时
//   触发 ESM 循环依赖 TDZ（`packageRoot` 尚未初始化 → 启动即抛 ReferenceError）。
//   另：`skills/lunheng-article-pipeline/scripts/_lib/pkg-version.mjs` 须兼容 `.dsh/skills/`
//   独立镜像部署（目录外无 `lib/`），故脚本侧保持独立，仅 `lib/` 同层共享本模块。
import { readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const PACKAGE_JSON = join(dirname(dirname(fileURLToPath(import.meta.url))), 'package.json')
let packageVersionCache = null

/**
 * 读取随包 `package.json` 的 `version`（按 `mtimeMs` 缓存，文件替换自动失效；读不到回 `'unknown'`）。
 * @returns {string}
 */
export function readPackageVersion() {
  try {
    const mtime = statSync(PACKAGE_JSON).mtimeMs
    if (packageVersionCache && packageVersionCache.mtime === mtime) return packageVersionCache.version
    const parsed = JSON.parse(readFileSync(PACKAGE_JSON, 'utf8'))
    const version = typeof parsed?.version === 'string' && parsed.version.trim() ? parsed.version.trim() : 'unknown'
    packageVersionCache = { mtime, version }
    return version
  } catch {
    return 'unknown'
  }
}

/**
 * 归一化 `package.json#repository.url`（`git+https://github.com/x/y.git` → `https://github.com/x/y`）。
 *
 * 为什么需要一层归一化而不是原样回吐：manifest 里是 `git+https://….git` 形态（npm 惯例），
 *   直接当浏览器 `href` 会落到「克隆地址」页；而 `git@…` 这种 ssh 形态浏览器根本打不开。
 *   故只接受 http(s)，其余（ssh / file / 空值 / 非字符串）一律回 `null`——UI 宁可不显示链接，
 *   也不拼一个坏地址（「显示一个点不开的按钮」比「不显示」更糟）。
 *
 * @param {unknown} raw - `repository.url` 原值。
 * @returns {string|null}
 */
export function normalizeRepoUrl(raw) {
  if (typeof raw !== 'string') return null
  let s = raw.trim()
  if (!s) return null
  if (s.startsWith('git+')) s = s.slice('git+'.length)
  if (s.startsWith('git@') || s.startsWith('ssh://')) return null
  if (!/^https?:\/\/[^\s]+$/i.test(s)) return null
  s = s.replace(/\.git($|#.*$)/, '')
  return s.replace(/\/+$/, '')
}

let packageRepoCache = null

/**
 * 读取随包 `package.json#repository` 并归一化（按 `mtimeMs` 缓存；读不到或非 http(s) 回落 `null`）。
 *
 * 这是「仓库地址」的**唯一真源**：客户端半边**不写死任何绝对地址**
 *   （`tests/panel.test.mjs` 的「零外部引用、只打同源面板路由」棘轮），
 *   地址由宿主半边经 `/ping` 与 `/plugin-info` 发给浏览器。
 *   放在本叶子模块而不是各调用点硬编码，理由与 `readPackageVersion` 相同：一处真源、随包自描述。
 *
 * @returns {string|null}
 */
export function readPackageRepo() {
  try {
    const mtime = statSync(PACKAGE_JSON).mtimeMs
    if (packageRepoCache && packageRepoCache.mtime === mtime) return packageRepoCache.repo
    const parsed = JSON.parse(readFileSync(PACKAGE_JSON, 'utf8'))
    const repo = parsed?.repository
    const raw = typeof repo === 'string' ? repo : (repo && typeof repo === 'object' ? repo.url : null)
    const normalized = normalizeRepoUrl(raw)
    packageRepoCache = { mtime, repo: normalized }
    return normalized
  } catch {
    return null
  }
}
