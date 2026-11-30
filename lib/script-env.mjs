/**
 * 子进程环境的最小白名单（v19.27.24 · 反哺 2026-11-30 F-14）。
 *
 * 为什么需要：本包用 `spawn(process.execPath, …)` 跑随包脚本，旧实现**不传 `env`** →
 *   子进程继承宿主全量环境，含任何已注入的 API key / token。宿主自身（`ctx.subprocess`）的
 *   做法是「丢弃 ambient `DSH_*` + `scrubbedParentEnv` 凭据清洗」，本包至少要达到同等方向：
 *   只把「跑一个 node 脚本所必需」的变量传下去。
 *
 * 边界（如实）：
 *   · 白名单是**按本包脚本的实际需要**列的，不是一份通用的安全清单；
 *   · `LUNHENG_*` 是操作者显式设置的部署开关（provider/model 档位路由），不含凭据，整段放行；
 *   · `DSH_HOME` / `DSH_PROFILE` / `AGENTS_HOME` 只用于会话库与技能根定位，不含凭据；
 *   · 显式传 `extra` 可追加（测试注入用），同名以 extra 为准。
 */

/** 允许透传给随包脚本的环境变量名（大小写按各平台实际形态都列出）。 */
export const SCRIPT_ENV_ALLOW = Object.freeze([
  // 可执行查找与 Windows 运行时
  'PATH', 'Path', 'PATHEXT', 'SystemRoot', 'SYSTEMROOT', 'windir', 'WINDIR', 'ComSpec', 'COMSPEC',
  // 临时目录与用户家目录（脚本用它定位默认输出/缓存）
  'TEMP', 'TMP', 'TMPDIR', 'HOME', 'USERPROFILE',
  // 本地化与时区（脚本输出的数字与日期格式依赖）
  'LANG', 'LC_ALL', 'LC_CTYPE', 'TZ',
  // Node 自身运行参数（不放行 NODE_PATH：它会改变模块解析面）
  'NODE_OPTIONS',
  // 宿主诊断/会话库定位（非凭据）
  'DSH_HOME', 'DSH_PROFILE', 'DSH_PROFILE_DIR', 'AGENTS_HOME',
])

/**
 * 构造随包脚本的子进程环境。
 * @param extra - 额外注入的键值（测试用；同名覆盖白名单值）。
 * @returns 只含白名单键、`LUNHENG_*` 与 extra 的环境对象。
 */
export function scriptEnv(extra) {
  const env = {}
  for (const key of SCRIPT_ENV_ALLOW) {
    if (process.env[key] !== undefined) env[key] = process.env[key]
  }
  for (const [key, value] of Object.entries(process.env)) {
    if (key.startsWith('LUNHENG_') && value !== undefined) env[key] = value
  }
  return Object.assign(env, extra ?? {})
}
