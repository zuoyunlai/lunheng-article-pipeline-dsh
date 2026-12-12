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
