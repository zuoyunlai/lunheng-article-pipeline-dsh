// 论衡伦理脱敏核心（v18.60.0 新增）——**纯函数、零写盘、零网络、零子进程**。
//
// 为什么是纯模块而不是随包脚本（设计取舍，如实）：
//   · 本文件的职责是「把一段文本里的可识别个人信息替换成占位符」，是**纯文本变换**，
//     不需要子进程、不需要网络、不需要读除词表外的任何东西；
//   · 既有三个原生工具（`lunheng_m_gate` / `lunheng_char_count` / `lunheng_handoff_check`）
//     都是「脚本的薄包装」——它们包脚本是因为判定逻辑必须与 `pwsh` 路径**同源**（脚本是唯一真源）。
//     本工具**没有**对应的 pwsh 路径需求，包一层脚本只会新增一处需要同步维护的脚本白名单
//     （`consistency-check` 规则 ⑩/⑩b 与 `repo-hygiene-check` 规则 ⑥ 都会因此变红）。
//   · 纯函数形态让 `tests/ethics-sanitize.test.mjs` 可以**直接 import 断言**，不必 spawn。
//
// 为什么**不写盘**（安全性设计，关键）：
//   · 该工具处理的是**最敏感**的输入（访谈逐字稿 / 田野笔记）。一个会写盘的工具，其写盘目标
//     由调用方给定，会扩大本工具的写面；工具族唯一的写报告例外是 `lunheng_m_gate` 的受围栏 `report`，
//     伦理脱敏不复用该例外（见 `SECURITY.md`）。
//   · 本工具改为**返回脱敏后的文本**，由主控用自身 `write` 工具决定落盘位置。这样：
//     ① 本工具保持零写盘；② 落盘位置由主控显式决定，不经工具入参注入。
//
// 能力边界（**如实声明，不要读成「已彻底匿名化」**）：
//   · 硬模式（身份证 / 手机 / 邮箱 / 固话 / 银行卡）由正则判定，召回率高、误报低；
//   · **人名与地名靠词表匹配，召回率与精度都不可能是 100%**——中文人名切分在无词表边界时
//     本质上是歧义问题（「王朝」是朝代、「李子」是水果、「史研究」是「历史研究」的切片）。
//     本实现的取舍是「**宁可多报待复核，不静默漏报**」：拿不准的进 `reviewFlags` 由人复核。
//   · **本工具不是双盲评审的充分条件**。它降低泄露面，不构成合规保证。
import { readFileSync, existsSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
// v19.27.21（审计 §P1-2 ①）：未覆盖形态探测器（只登记、不改写）。拆独立模块见该文件头注释。
import { detectUncovered } from './ethics-coverage.js'

/** 受控模式。none = 原样返回（显式声明「未脱敏」）；basic = 默认；strict = 地名泛化到上级。 */
export const MODES = Object.freeze(['none', 'basic', 'strict'])

/**
 * **能力边界的唯一真源**（v19.27.21 · 第三方全量审计-2026-11-19 §P1-2）。
 *
 * 为什么必须把边界做成常量而不是「文件头写一段散文」：审计在真机上实测——本工具对
 *   `姓名@例子.中国`（IDN 邮箱）、`护照 E12345678`、`海淀区…3号楼802室`（门牌）、
 *   `wxid_…` / `QQ 123456789`（账号）**一律原样返回且计数为 0**，而 H2 标记只报「命中替换 N 处」。
 *   于是一个做质性研究、材料是英文访谈 + 护照号 + 详细住址的作者，会读到「替换 2 处」并据此认为
 *   已合规——**不是静默失败，而是静默的成功信号不足**，比直接报错更危险。
 *
 * 判据：凡是「本工具**不会**改写」的形态，都必须在调用方可见的位置（H2 标记 / 工具 render / 文档）
 *   **同一份字面**地说出来。故这里不是描述，是**三个消费点共用的常量**：
 *     ① `lib/index.js` 的 H2 标记（每会话可见）；
 *     ② `lib/tools.js` 的 `lunheng_ethics_sanitize` render（人读面）；
 *     ③ 缺失时降级为「只做硬模式」的 `degradedReason`。
 * 三者任一漏写，边界就又回到「只有读文件头才知道」的状态。
 */
export const COVERAGE = Object.freeze({
  covered: Object.freeze([
    '身份证号（ISO 7064 校验位通过）',
    '银行卡号（Luhn 通过）',
    '手机号（含 +86 / 连字符 / 空格分组）',
    '固定电话',
    '邮箱（**ASCII 域名**）',
    '中文人名（词表姓氏 + 停用字裁剪；低置信默认不改写）',
    '中文地名（行政区划词表；strict 泛化到省级）',
  ]),
  uncovered: Object.freeze([
    '外文姓名',
    '护照 / 其它证件号',
    '详细地址门牌（街道以下）',
    '即时通讯账号（微信号 / QQ / 各类 ID）',
    '车牌',
    'IDN 邮箱（如 姓名@例子.中国）',
  ]),
})

/** 一行式边界声明（H2 标记 / 工具 render 共用；**不得**在两处各写一版）。 */
export const COVERAGE_LINE =
  '覆盖：身份证/银行卡/手机/固话/邮箱(ASCII域名)/中文人名/中文地名；'
  + '**不覆盖**：外文姓名/护照等证件号/详细门牌地址/即时通讯账号/车牌/IDN邮箱（这些形态不会被本工具改写，须人工处置）'

/** 硬模式：高置信度个人标识（正则可直接判定，无需词表）。
 *  **应用顺序有意义**——18 位身份证也匹配 16-19 位银行卡，故身份证必须先跑
 *  （替换后数字消失，不会二次命中）。
 *
 *  `required`（v18.62.6 新增）：该维度**必须**出现的字面量；正文不含它时整条正则直接跳过。
 *    两个作用：① 零成本短路（`String.includes` 是 O(n) 且常数极小）；② **消灭二次回退**——
 *    正则引擎在「找到了前半、找不到后半」时会逐位回退，代价 O(n²)。
 */
/** v19.27.13（反哺 2026-10-26 F-2）：身份证 ISO 7064 Mod 11-2 校验位。
 *  为什么加：旧正则对**任意** 18 位数字一律硬替换为「身份证号-REDACTED」——实测 18 位订单号
 *  被静默改写（`订单号 123456789012345678 备查` → 占位符），而校验位不过的 18 位数字
 *  绝大多数是订单号/票据号。校验位通过才硬替换；不通过则**原样保留、不计数**
 *  （18 位独立数字串里真实身份证几乎必过校验位，静默跳过即是去噪，不是漏报）。
 */
const IDCARD_WEIGHTS = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]
function isValidIdcard(m) {
  if (!/^\d{17}[\dXx]$/.test(m)) return false
  let sum = 0
  for (let i = 0; i < 17; i++) sum += Number(m[i]) * IDCARD_WEIGHTS[i]
  const check = (12 - (sum % 11)) % 11
  return m[17].toUpperCase() === (check === 10 ? 'X' : String(check))
}

/** v19.27.13（反哺 2026-10-26 F-2）：Luhn 校验（银行卡族多数遵循；银联卡不保证 100%）。
 *  为什么**不静默跳过**而降级为低置信候选：银联卡存在不满足 Luhn 的真实卡号——静默跳过会把
 *  真卡号漏成「干净」（counts.bankcard=0 的假信号）；硬替换又会把订单号改掉（本批实测病灶）。
 *  取舍与 v18.80.0 人名低置信分档同构：**不改写正文、计数单列（`bankcardLow`）、明细不回吐原文数字**。
 */
function isValidLuhn(m) {
  let sum = 0
  let alt = false
  for (let i = m.length - 1; i >= 0; i--) {
    let d = m.charCodeAt(i) - 48
    if (d < 0 || d > 9) return false
    if (alt) { d *= 2; if (d > 9) d -= 9 }
    sum += d
    alt = !alt
  }
  return sum % 10 === 0
}

const HARD_PATTERNS = Object.freeze([
  { type: 'idcard', re: /\b\d{17}[\dXx]\b/g, to: '[身份证号-REDACTED]', label: '身份证号', validate: isValidIdcard },
  {
    type: 'bankcard', re: /\b\d{16,19}\b/g, to: '[银行卡号-REDACTED]', label: '银行卡号',
    validate: isValidLuhn,
    lowType: 'bankcardLow', lowKind: 'bankcard-luhn-fail',
    lowDetail: '16-19 位数字未通过银行卡 Luhn 校验——**未按银行卡硬替换**（多为订单号/编号；如确属卡号请人工确认。本标记不含原文数字）',
  },
  // v19.27.13（反哺 2026-10-26 F-2）：手机号覆盖**连字符/空格分组**与 **+86/86 国家码**形态。
  //   旧正则 `\b1[3-9]\d{9}\b` 只认连续 11 位——实测 `138-1234-5678` / `138 1234 5678` /
  //   `+8613812345678` / `8613812345678` 四种常见写法**全部漏检且 counts.phone=0**（下游据计数
  //   误判「已干净」，比误报严重）。分隔符只认单个 `-` 或空白、组位固定 3-4-4（含国家码前缀），
  //   避免误吞任意长数字串；首尾断言拒绝更长数字/分隔数字串的截断匹配（如 16 位订单号不会
  //   被截出前 11 位当手机号）。
  {
    type: 'phone',
    re: /(?<!\d)(?<!\d[-\s])(?:\+?86[-\s]?)?1[3-9]\d[-\s]?\d{4}[-\s]?\d{4}(?!(?:[-\s])?\d)/g,
    to: '[手机号-REDACTED]', label: '手机号',
  },
  // v19.27.13（同批 F-2）：固话允许**无连字符**形态（`01012345678`）；旧正则强制 `-` 分隔，
  //   区号与号码直接相连的常见写法全部漏检。区号 3-4 位 + 本地 7-8 位。
  { type: 'landline', re: /(?<!\d)(?<!\d[-\s])0\d{2,3}[-\s]?\d{7,8}(?!(?:[-\s])?\d)/g, to: '[固话-REDACTED]', label: '固定电话' },
  // v18.62.6（独立复测发现，未进任何既有报告）：**原写法 `[A-Za-z0-9._%+-]+@…` 是 O(n²)**。
  //   实测（本机 Node 24.20）：'A'×10k → 41 ms；×20k → 163 ms；×40k → 663 ms；×80k → 2 927 ms
  //   （每翻倍 ×4，干净的二次曲线）。真实可达形态：base64url 49k → 996 ms、长十六进制串
  //   44.8k → 850 ms、Markdown 内嵌 data URI（base64 无 `/`）37.6k → 584 ms。
  //   机制：`[A-Za-z0-9._%+-]` 贪婪吃掉整段无 `@` 的长 ASCII 串，再逐位回退找 `@`；引擎又对
  //   每个起始位重试 → O(n²)。对照：纯中文 10 万字符仅 5 ms（`[A-Za-z0-9._%+-]` 一字不匹配）。
  //   外推：本文件 hook 侧上限 256 KB → 最坏 ~28 s；`lunheng_ethics_sanitize` 工具侧
  //   `maxChars: MAX_SAFE_INTEGER` 无上限 → 1 MB 含 base64 → ~7 分钟**同步阻塞**。
  // 修法（两层，缺一不可）：
  //   ① `required: '@'` —— 正文无 `@` 时整条跳过（邮箱必含 `@`，判据安全）；
  //   ② 量词按 **RFC 5321 §4.5.3.1** 限长：local-part ≤ 64 octets、domain ≤ 255 octets。
  //      这既**比原写法更正确**（原写法接受长度非法的"邮箱"），又把回退步数从 O(n) 压到 O(64)。
  {
    type: 'email',
    re: /[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9.-]{1,255}\.[A-Za-z]{2,24}/g,
    to: '[邮箱-REDACTED]',
    label: '邮箱',
    required: '@',
  },
])

/** 给定名尾部的「停用字」：命中则从候选名末尾裁掉，并**把裁掉的字还回正文**。
 *
 *  为什么需要：`张三说` 的贪婪切分会得到「张三说」，正确结果应为「张三」。
 *  中文人名没有词表边界时是歧义问题，这里用一个小停用字集裁掉最常见的动词/助词/代词——
 *  **这不解决全部歧义**，剩余歧义交给 `reviewFlags` 由人复核。
 *
 *  v18.60.0 实测修正（三处）：① 裁剪后必须**归还被裁字**，否则 `李四表示` → `受访者B示`（吞「表」）；
 *  ② 代词（我/你/他…）必须进表，否则 `白天我在` 的候选是「白天我」而躲过排除表；
 *  ③ 排除判定要同时看「全名」与「姓氏+首字」两个前缀（见 `isExcluded`）。 */
const GIVEN_TAIL_STOP = new Set(
  [...'说表示认为指出提到回忆告诉称道的是在和与及等了着过们就都也还只很更最对把被让给从向往会能可要需' +
   '我你他她它们这那很太又再没别好大小上下前后里外间中'],
)

/** 角色词：出现在人名**之前**时提高置信度，并**被人名替换一并吸收**（防「受访者受访者A」重复）。 */
const ROLE_WORDS = Object.freeze(['受访者', '访谈对象', '被访者', '受访人', '当事人', '村民', '工人', '患者', '学生', '教师', '职工', '农户', '居民'])

const HAN = '\\u4e00-\\u9fff'
/** 占位符哨兵（私有使用区）：地名先替换成哨兵，跑完人名再还原。
 *  为什么必须这样：strict 下 `杭州` → `浙江省某地`，而「浙」是姓氏——
 *  若不隔离，人名轮会把刚生成的占位符再咬一口（v18.60.0 实测踩到）。 */
const SENT = '\uE000'

/** 正则转义：把词表条目安全拼进 alternation。 */
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/** 角色词可选前缀（静态——`ROLE_WORDS` 是模块常量，escape/join 结果不变，故一次算好）。 */
const roleAlt = ROLE_WORDS.map(escapeRe).join('|')
/** 按「长名优先」编译地名 alternation（dicts 不可变，编译产物随 dictCache 缓存复用）。 */
const buildPlaceRe = (places) => {
  const names = [...places.keys()].sort((a, b) => b.length - a.length)
  return new RegExp(names.map(escapeRe).join('|'), 'g')
}
/** 编译人名 alternation：可选角色词前缀 + 姓氏 + 1-2 汉字给定名。 */
const buildPersonRe = (surnames) => {
  const names = [...surnames].sort((a, b) => b.length - a.length)
  return new RegExp(`(${roleAlt})?(${names.map(escapeRe).join('|')})([${HAN}]{1,2})`, 'g')
}

/** 读取词表。缺失时**不抛**——返回空集合并把缺口记入 `missing`（由调用方如实呈现，不静默降级）。
 *
 * v18.69.0（批 6-A · P2 修复）：按 mtime 指纹缓存——H2 钩子启动期读一次是对的，但工具侧每次
 *   execute 都重读 3 个词表文件，高并发 parallel 工具下重复磁盘 IO。缓存键 = skillRoot + 三文件
 *   的 mtimeMs 指纹（词表变了自动失效，不变则零重读）。
 *   ⚠️ v18.78.1 全量审计 · 批 5（B10）更正：上面这句声明此前**与实现不符**——实现只拼了 `f + ':' + mtimeMs`，
 *   `skillRoot`/`dir` 从不进指纹，于是两个根只要 mtime 相同（同毫秒整、或都缺失 → 全 MISSING）
 *   就会静默共用同一份词表。现已把规范化后的 `dir` 拼在指纹最前，声明与实现一致。
 */
let dictCache = null
export function loadDicts(skillRoot) {
  const dir = join(skillRoot, 'references', 'dicts')
  const DICT_FILES = ['中文姓氏.txt', '人名排除词.txt', '中国行政区划.txt']
  let fingerprint = resolve(dir) + '|'
  for (const f of DICT_FILES) {
    try { fingerprint += f + ':' + statSync(join(dir, f)).mtimeMs + ';' } catch { fingerprint += f + ':MISSING;' }
  }
  if (dictCache && dictCache.fingerprint === fingerprint) return dictCache.dicts
  const readLines = (file) => {
    const p = join(dir, file)
    if (!existsSync(p)) return null
    return readFileSync(p, 'utf8')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#'))
  }
  const missing = []
  const surnames = readLines('中文姓氏.txt')
  if (!surnames) missing.push('中文姓氏.txt')
  const excludes = readLines('人名排除词.txt')
  if (!excludes) missing.push('人名排除词.txt')
  const placeLines = readLines('中国行政区划.txt')
  if (!placeLines) missing.push('中国行政区划.txt')

  // 地名表格式：`<地名>\t<上级（省/直辖市/自治区）>`；无制表符时视为「地名 → 自身」
  const places = new Map()
  for (const l of placeLines || []) {
    const [name, parent] = l.split('\t').map((s) => (s || '').trim())
    if (name) places.set(name, parent || name)
  }
  const result = {
    surnames: new Set(surnames || []),
    excludes: new Set(excludes || []),
    places,
    missing,
  }
  // 编译产物一并缓存：sanitize 在 H2 热路径上每个 text 块调用一次，旧实现每次调用都重排序 +
  //   重编译巨型 alternation。正则只依赖 dicts（surnames/places 随 fingerprint 失效、之后不可变），
  //   故可安全随 result 缓存复用（sanitize 内用 `dicts.placeRe || buildPlaceRe(...)` 回退兜底）。
  result.placeRe = places.size ? buildPlaceRe(places) : null
  result.personRe = result.surnames.size ? buildPersonRe(result.surnames) : null
  dictCache = { fingerprint, dicts: result }
  return result
}

/** 把姓名映射稳定化：同一原名始终得到同一占位符（跨全文一致，便于正文引用一致）。 */
function makeAssigner(prefix) {
  const map = new Map()
  return (name) => {
    if (!map.has(name)) {
      const i = map.size
      const letter = String.fromCharCode(65 + (i % 26))
      map.set(name, `${prefix}${letter}${i >= 26 ? Math.floor(i / 26) + 1 : ''}`)
    }
    return map.get(name)
  }
}

/**
 * 排除判定（v18.60.0 实测修正②）：**全名与「姓氏+首字」两个前缀都要看**。
 * 只查全名会让 `白天我在` 的候选「白天我」躲过排除表里的「白天」；只查首字会误杀三字名。
 */
function isExcluded(surname, given, excludes) {
  if (excludes.has(surname + given)) return true
  if (given.length > 1 && excludes.has(surname + given[0])) return true
  return false
}

/**
 * 裁掉给定名尾部的停用字。返回 `{given, dropped}`——`dropped` 必须归还正文。
 * @returns `{given:string, dropped:string}`；`given` 为空串表示应跳过（大概率不是人名）。
 */
function trimGiven(given) {
  let g = given
  let dropped = ''
  while (g.length > 1 && GIVEN_TAIL_STOP.has(g[g.length - 1])) {
    dropped = g[g.length - 1] + dropped
    g = g.slice(0, -1)
  }
  // 首字即停用字 → 大概率不是名字（如「王说」）
  if (GIVEN_TAIL_STOP.has(g[0])) return { given: '', dropped: '' }
  return { given: g, dropped }
}

/**
 * 脱敏主函数（纯函数：不改入参、不写盘、不联网）。
 *
 * @param {string} text - 待处理文本。
 * @param {object} opts
 * @param {'none'|'basic'|'strict'} [opts.mode='basic'] - 模式。
 * @param {object} [opts.dicts] - `loadDicts()` 的返回值；缺省时降级为「只做硬模式」并在 degraded 里说明。
 * @param {number} [opts.maxChars=60000] - 返回文本的字符上限（超出即截断并置 truncated，**如实报告**）。
 * @param {number} [opts.maxList=200] - replacements / reviewFlags 的条数上限。
 * @returns {{text:string, mode:string, truncated:boolean, counts:object, replacements:Array, reviewFlags:Array, distinctPersons:number, dictStats:object, degraded:boolean, degradedReason:string}}
 */
export function sanitize(text, opts = {}) {
  const mode = MODES.includes(opts.mode) ? opts.mode : 'basic'
  const dicts = opts.dicts || { surnames: new Set(), excludes: new Set(), places: new Map(), missing: ['（未提供词表）'] }
  const maxChars = Math.max(1, Math.floor(Number.isFinite(opts.maxChars) && opts.maxChars > 0 ? opts.maxChars : 60000))   // v18.80.4 P2-2：floor 后夹 ≥1（旧实现接受 0<x<1 小数 → 空串 + truncated=true，分页无进展）
  const maxList = Number.isFinite(opts.maxList) && opts.maxList > 0 ? opts.maxList : 200

  const src = typeof text === 'string' ? text : ''
  // v18.80.0（全量审计-v18.79.1 **P1-2**）：`person` 拆成 **高/低置信两个计数**。
  //   病灶（审计实测）：对真实技术文本 `SKILL.md` 报 `person=462`、`CHANGELOG.md` 报 `person=1658`，
  //   而抽样**无一是真人姓名**（`生多 / 文流水 / 明细 / 成因 / 包目录 / 权限 / 开关`…）——
  //   人名轮的正则是 `(${ROLE_WORDS})?(${surnames})([汉字]{1,2})`，「姓氏字 + 任意 1-2 汉字」的
  //   笛卡尔积覆盖海量普通词，排除表（476 词）挡不住。后果有两层：
  //     ① 汇总用「**命中替换** N 处」这一措辞报全部命中 → 消费方以为「真的替换了 N 处 PII」；
  //     ② 本工具是交付给论文作者用的，照 `docs` 的用法（把返回 text 交给下游角色）会把一份正常
  //        中文稿替换成数百处 `受访者A/B/C` —— 属**静默损坏正文**。
  //   本版三处收敛：① 计数分档；② **低置信不再改写正文**（只登记待复核）；③ 分档进 `summarize`。
  // v19.27.13（反哺 F-2）：counts 新增 `bankcardLow`（16-19 位未过 Luhn 的候选数）——
  //   与 `personLow` 同构：**候选数不是替换数**，消费方不得把它当「已替换」读。
  const counts = { idcard: 0, bankcard: 0, bankcardLow: 0, phone: 0, landline: 0, email: 0, person: 0, personHigh: 0, personLow: 0, place: 0 }
  const replacements = []
  const reviewFlags = []
  const stats = { persons: dicts.surnames.size, places: dicts.places.size }
  const distinct = new Set()
  /** 低置信候选是否也改写正文。**默认 false**（见上）；工具侧经 `rewriteLowConfidence` 开启。 */
  const rewriteLow = opts.rewriteLowConfidence === true

  if (mode === 'none') {
    return {
      text: src.slice(0, maxChars),
      mode,
      truncated: src.length > maxChars,
      counts,
      // v19.27.24（反哺 N-07）：与 basic/strict 及 tools.js output.schema 保持结构一致（不再缺 uncovered 键）。
      uncovered: {},
      replacements,
      reviewFlags: [{ kind: 'mode', detail: 'mode=none：未做任何替换（调用方显式声明不做脱敏）' }],
      distinctPersons: 0,
      dictStats: stats,
      degraded: false,
      degradedReason: '',
    }
  }

  let out = src

  // ① 硬模式（高置信度）——先跑，替换后数字消失，避免与银行卡互相二次命中
  for (const p of HARD_PATTERNS) {
    // v18.62.6：`required` 短路——正文不含该字面量时整条跳过。
    //   对 email 而言这是**二次回退的主要消除手段**（详见 HARD_PATTERNS 内注释的实测数据）。
    if (p.required && !out.includes(p.required)) continue
    out = out.replace(p.re, (m) => {
      // v19.27.13（反哺 2026-10-26 F-2）：校验位不过 → 不做硬替换。
      //   · idcard：静默跳过（校验位不过的 18 位独立数字 ≈ 订单号，跳过即去噪）；
      //   · bankcard：降级为 `bankcardLow` 候选计数 + 待复核标记（**不回吐原文数字**）——
      //     银联卡存在不满足 Luhn 的真实卡号，静默跳过会把真卡号漏成「干净」。
      if (p.validate && !p.validate(m)) {
        if (p.lowType) {
          counts[p.lowType]++
          if (reviewFlags.length < maxList) reviewFlags.push({ kind: p.lowKind, detail: p.lowDetail })
        }
        return m
      }
      counts[p.type]++
      if (replacements.length < maxList) replacements.push({ type: p.type, label: p.label, from: m, to: p.to })
      return p.to
    })
  }

  // v18.80.4（全量审计-v18.80.3 P2-1）：**输入侧哨兵碰撞隔离**。
  //   病根：地名还原只对「编号不在 sentMap」的碰撞留原串（v18.69.0 修复）；若原文自带恰好命中
  //   **本轮编号**的哨兵序列（探针：原文含编号 0 的哨兵 + 词表地名触发 → sentMap 首条即编号 0），
  //   还原时会查到 sentMap 里的值 → 原文的私用区字符被**静默替换**成地名占位符，且无任何 reviewFlag。
  //   现在地名轮之前先把输入中所有哨兵形态序列隔离暂存（换成输入中不出现的备用 PUA 哨兵），
  //   跑完人名/地名后放回原文形态；并登记 sentinel-collision-input 供人工核。
  const inputSentinelEscapes = new Map()
  if (new RegExp(`${SENT}\\d+${SENT}`).test(out)) {
    const SENT_CANDIDATES = ['\uF8FF', '\uF8FE', '\uF8FD', '\uF8FC', '\uF8FB', '\uF8FA']
    const esc = SENT_CANDIDATES.find((c) => !out.includes(c))
    if (esc) {
      out = out.replace(new RegExp(`${SENT}(\\d+)${SENT}`, 'g'), (m) => {
        const token = `${esc}${inputSentinelEscapes.size}${esc}`
        inputSentinelEscapes.set(token, m)
        return token
      })
      reviewFlags.push({ kind: 'sentinel-collision-input', detail: `原文自带与脱敏哨兵同形的序列 ${inputSentinelEscapes.size} 处——已隔离保护（不会被误还原为地名占位符），输出中原样保留` })
    } else {
      // 候选池耗尽（极罕见：输入同时含全部候选 PUA 字符）——如实降级登记，不静默
      reviewFlags.push({ kind: 'sentinel-collision-input', detail: '原文自带与脱敏哨兵同形的序列，且备用哨兵候选全部出现在输入中——无法隔离，地名还原可能受影响，请人工复核输出' })
    }
  }

  // ② 地名（词表）→ 先换成**哨兵**，跑完人名再还原（修正③：防占位符被二次咬）
  const sentMap = new Map()
  if (dicts.places.size) {
    const re = dicts.placeRe || buildPlaceRe(dicts.places)
    out = out.replace(re, (m) => {
      const parent = dicts.places.get(m) || m
      // strict 泛化到上级；**省级本身保持原样**（有意设计）——省级粒度不足以识别个体，
      // 替换成「广东某地」是制造假精度（真实数据是「广东省」而非「广东省的某地」）。
      const final = mode !== 'strict' ? '[地名-REDACTED]' : (parent === m ? m : `${parent}某地`)
      // v18.78.1 全量审计 · 批 5（脱敏虚报替换数）：**只有真的换了才计数/入表**。旧实现无条件 `counts.place++`，
      //   并把 `{ from:'北京市', to:'北京市' }` 也 push 进 replacements，于是 strict 下 summary
      //   报「地名 1」而正文一字未动（探针实测：counts.place=3、replacements 含两条 from===to）。
      //   本字段的语义是「发生了替换」= from ≠ to；省级「保持原样」既已在上一行声明为有意设计，
      //   就不该在计数里冒充一次替换（消费方据 summary 判断「替换了几处」，虚报即误导）。
      if (final !== m) {
        counts.place++
        if (replacements.length < maxList) replacements.push({ type: 'place', label: '地名', from: m, to: final })
      }
      const token = `${SENT}${sentMap.size}${SENT}`
      sentMap.set(token, final)
      return token
    })
  }

  // ③ 人名（词表姓氏 + 上下文裁剪）
  if (dicts.surnames.size) {
    const nextPerson = makeAssigner('受访者')
    // 角色词作为**可选前缀**一并匹配：命中时整段（角色词+姓名）替换成单个占位符，
    // 从而消除「受访者受访者A」的重复（修正④）。
    const re = dicts.personRe || buildPersonRe(dicts.surnames)
    out = out.replace(re, (m, role, surname, given, offset) => {
      const { given: g, dropped } = trimGiven(given)
      if (!g) return m
      if (isExcluded(surname, g, dicts.excludes)) return m   // 命中排除表 → 原样返回（修正②）
      // 修正⑤（v18.60.0 实测）：姓氏可能是某个普通词的**第二字**——
      //   `历史概念` 的「史」、`明白` 的「白」、`关于` 的「于」。这类无法靠「姓氏+给定名」表达，
      //   故把「前一字 + 姓氏」也拿去查排除表（`历史` / `明白` / `关于` 已在表内）。
      if (offset > 0) {
        const prev = out[offset - 1]
        if (prev >= '\u4e00' && prev <= '\u9fff' && dicts.excludes.has(prev + surname)) return m
      }
      const full = surname + g
      // 计数**先于**一切上限判定：`counts.personLow` 是「本轮共发现多少低置信候选」的**完整**事实
      // （与 maxList 无关）；`reviewFlags` 只是它的**前 200 条明细**。二者不得混为一谈——
      // 旧实现在 reviewFlags 打满后静默丢弃，使「候选数」被上限伪装成事实。
      counts.person++
      if (role) counts.personHigh++
      else counts.personLow++
      const to = nextPerson(full)
      // v18.80.0 P1-2：**低置信默认不改写正文**——只登记候选（改由调用方决定是否送审）。
      //   高置信（带角色词前缀，如「受访者张三」）仍照旧替换：那才是正文真的在写「某人在说话」。
      if (!role && !rewriteLow) {
        if (reviewFlags.length < maxList) {
          reviewFlags.push({ kind: 'person-low-confidence', text: full, detail: '姓氏命中但上下文无角色词——**未改写正文**，请人工确认是否真人姓名（实测此类绝大多数是把普通词切成人名）' })
        }
        return m
      }
      distinct.add(full)
      if (replacements.length < maxList) replacements.push({ type: 'person', label: '人名', from: full, to, ...(role ? {} : { lowConfidence: true }) })
      if (!role && reviewFlags.length < maxList) {
        reviewFlags.push({ kind: 'person-low-confidence', text: full, detail: '姓氏命中但上下文无角色词——请人工确认是否真人姓名（可能把普通词切成人名）' })
      }
      // 修正①：把裁剪掉的字**还回正文**，不得吞字
      return to + dropped
    })
  }

  // 还原地名哨兵
  if (sentMap.size) {
    const collisions = []
    out = out.replace(new RegExp(`${SENT}(\\d+)${SENT}`, 'g'), (m, i) => {
      const key = `${SENT}${i}${SENT}`
      const v = sentMap.get(key)
      if (v !== undefined) return v
      // v18.69.0（批 6-A · P2 修复）：原文自带与脱敏哨兵同形的序列（`\uE000<n>\uE000`）——
      //   旧版 `?? ''` 在这里静默吞字。现保留原串（不吞字），并记 sentinel-collision 供人工核。
      collisions.push(key)
      return m
    })
    if (collisions.length) {
      reviewFlags.push({ kind: 'sentinel-collision', detail: `原文自带与脱敏哨兵同形的序列 ${collisions.length} 处，已保留原串未吞字——请人工确认该处是否本应被还原为地名占位符` })
    }
  }

  // P2-1（v18.80.4）：放回被隔离的输入侧哨兵序列（原文形态，一字不差）
  if (inputSentinelEscapes.size) {
    for (const [token, original] of inputSentinelEscapes) out = out.split(token).join(original)
  }

  // ④ 未覆盖形态探测（v19.27.21 · 审计 §P1-2 ①）——扫**原文** `src`，不是已替换的 `out`：
  //   占位符（`[手机号-REDACTED]` 等）会把邻接的形态遮住，扫中间串会漏报。**只登记不改写**。
  //   v19.27.24（反哺 N-07）：每类形态最多 1 条（总数 ≤5），独立于低置信人名的 `maxList` 配额追加，
  //   避免长中文文本先填满 200 条 `person-low-confidence` 后把未覆盖能力警示挤掉。
  const uncovered = detectUncovered(src)
  const uncoveredFlags = uncovered.hits.map((h) => ({
    kind: 'uncovered-kind',
    uncoveredKind: h.kind,
    detail: `未覆盖形态 ${h.kind} 命中 ${h.count} 处：${h.why}`,
  }))

  const truncated = out.length > maxChars
  const missing = (dicts.missing || []).filter(Boolean)
  return {
    text: truncated ? out.slice(0, maxChars) : out,
    mode,
    truncated,
    counts,
    // v19.27.21（审计 §P1-2 ①）：`uncovered` 与 `counts` **并列**而不是塞进 counts 里——
    //   counts 的每个键都会被 H2 标记的 byType 当作「替换数」打印，塞进去会把「我没有能力」
    //   读成「替换了 N 处」。字段语义必须由**结构**表达，不能靠命名约定。
    uncovered: uncovered.counts,
    replacements,
    reviewFlags: [
      ...reviewFlags,
      ...uncoveredFlags,
      ...missing.map((f) => ({ kind: 'dict-missing', detail: `词表缺失：${f}——该维度未生效（不是「已脱敏」）` })),
    ],
    distinctPersons: distinct.size,
    dictStats: stats,
    degraded: missing.length > 0,
    degradedReason: missing.length ? `缺词表：${missing.join(' / ')}` : '',
  }
}

/** 人类可读摘要（供工具 render 与主控汇报复用；**不含脱敏文本本身**）。 */
export function summarize(result) {
  const c = result.counts
  const low = c.personLow || 0
  const high = c.personHigh !== undefined ? c.personHigh : (c.person || 0)
  const parts = [
    `身份证 ${c.idcard}`, `手机 ${c.phone}`, `固话 ${c.landline}`, `邮箱 ${c.email}`, `银行卡 ${c.bankcard}`,
    // v19.27.13（反哺 F-2）：银行卡候选**分档报**（与 v18.80.0 人名分档同构）——
    //   「低置信候选」不是替换数，混报会让消费方把订单号候选读成「已脱敏卡号」。
    ...(c.bankcardLow ? [`银行卡·低置信候选 ${c.bankcardLow}`] : []),
    // v18.80.0 P1-2：人名**分档报**——旧版把「高置信替换」与「低置信候选」合并成「人名 N」，
    //   使一个 `CHANGELOG.md` 也能报出 `人名 1658`。分档后消费方一眼能分辨「真的换了几个」。
    `人名·高置信 ${high}（${result.distinctPersons} 个不同）`, `人名·低置信候选 ${low}`, `地名 ${c.place}`,
  ]
  // v19.27.21（审计 §P1-2 ①）：未覆盖形态**单列**在摘要里（不进「替换」列表）。
  const unc = result.uncovered && typeof result.uncovered === 'object' ? result.uncovered : {}
  const uncKeys = Object.keys(unc).filter((k) => unc[k] > 0)
  return `模式=${result.mode}｜替换：${parts.join(' / ')}｜待复核 ${result.reviewFlags.length} 条` +
    (uncKeys.length ? `｜⚠️ 未覆盖形态：${uncKeys.map((k) => `${k}=${unc[k]}`).join(' / ')}（**未被改写**，须人工处置）` : '') +
    (result.truncated ? '｜⚠️ 输出已截断（原文超上限，请分段处理）' : '') +
    (result.degraded ? `｜⚠️ 降级：${result.degradedReason}` : '')
}
