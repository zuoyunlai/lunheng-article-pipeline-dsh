// H2 伦理脱敏判定纯函数（v19.27.24 · 反哺 2026-12-11 E1：由 `lib/index.js` 抽离）。
//
// 职责：对 `tools/post-execute` 捕获到的材料类工具输出执行逐块 basic 脱敏聚合、判定是否需要
//   通过 `decision.additionalContexts` 注入摘要标记，以及（仅当显式 opt-in `hookRewriteContent` 时）
//   构造 `decision.content`。
//
// 为什么抽为纯函数而把 `ctx.on('tools/post-execute', ...)` 薄包装留在 `lib/index.js`：
//   ① 聚合与判定逻辑零 `ctx` 依赖，可直接 import 做纯单元测试；
//   ② `repo-hygiene-check` 规则 ⑮ 与 `tests/host-contract.test.mjs` 仍可在 `lib/index.js`
//      直接静态核对 3 参 waterfall 签名 `(exec, result, next)`，零削弱契约门。
const NOT_REPLACEMENT = new Set(['person', 'personLow', 'bankcardLow'])
const MAX_MARKER_CHARS = 800

/**
 * 计算 H2 伦理脱敏裁决（纯函数，绝不修改入参 `result` / `decided`）。
 * @param {object} input
 * @returns {object} 传回宿主的裁决对象（未触发时原样返回 `decided`）。
 */
export function computeEthicsDecision({
  exec,
  result,
  decided,
  cfg = {},
  defaultMaxBlockChars = 262144,
  defaultMaxTotalChars = 262144,
  dicts,
  sanitize,
  coverageLine = '',
  createId,
}) {
  if (cfg.ethicsHook === false) return decided
  const name = String(exec?.name || '').toLowerCase()
  if (!/^(read|web_|subagent)/.test(name)) return decided
  const blocks = Array.isArray(result?.content) ? result.content : null
  if (!blocks) return decided

  const hookRewrite = !!cfg.hookRewriteContent
  const hookMaxBlockChars = Number.isFinite(cfg.hookMaxBlockChars) && cfg.hookMaxBlockChars > 0
    ? cfg.hookMaxBlockChars
    : defaultMaxBlockChars
  const hookMaxTotalChars = Number.isFinite(cfg.hookMaxTotalChars) && cfg.hookMaxTotalChars > 0
    ? cfg.hookMaxTotalChars
    : defaultMaxTotalChars

  const reviews = []
  let scannedBlocks = 0
  let totalScannedChars = 0
  let skippedBudget = 0
  const aggCounts = { idcard: 0, bankcard: 0, bankcardLow: 0, phone: 0, landline: 0, email: 0, person: 0, personHigh: 0, personLow: 0, place: 0 }
  let aggReplacements = 0
  let aggTruncated = false
  const aggUncovered = {}
  const distinctPersons = new Set()
  let blockCount = 0
  let skippedTooLarge = 0

  // 下游监听器已改写 content 时以其为准（避免覆写下游安全删减）
  const effBlocks = (decided && Array.isArray(decided.content) && decided.content.length)
    ? decided.content
    : blocks

  const sanitized = effBlocks.map((b) => {
    if (!b || typeof b !== 'object' || b.type !== 'text' || typeof b.text !== 'string') return b
    if (b.text.length > hookMaxBlockChars) {
      skippedTooLarge++
      reviews.push({
        kind: 'too-large-for-hook',
        detail: `单 text 块长度 ${b.text.length} > 钩子上限 ${hookMaxBlockChars}，跳过脱敏（用 lunheng_ethics_sanitize 工具分页处理）`,
      })
      return b
    }
    if (totalScannedChars + b.text.length > hookMaxTotalChars) {
      skippedBudget++
      if (skippedBudget === 1) {
        reviews.push({
          kind: 'budget-exhausted',
          detail: `本次调用累计已扫 ${totalScannedChars} 字符 ≥ 预算 ${hookMaxTotalChars}，后续 text 块不再脱敏扫描（用 lunheng_ethics_sanitize 工具分块处理；预算可用 Config.hookMaxTotalChars 调整）`,
        })
      }
      return b
    }
    totalScannedChars += b.text.length
    const out = sanitize(b.text, { mode: 'basic', dicts, maxChars: Number.MAX_SAFE_INTEGER })
    scannedBlocks++
    const textChanged = out.text !== b.text
    for (const k of Object.keys(aggCounts)) {
      if (out.counts && typeof out.counts[k] === 'number') aggCounts[k] += out.counts[k]
    }
    if (out.truncated) aggTruncated = true
    aggReplacements += Array.isArray(out.replacements) ? out.replacements.length : 0
    if (out.uncovered && typeof out.uncovered === 'object') {
      for (const [k, v] of Object.entries(out.uncovered)) {
        if (typeof v === 'number' && v > 0) aggUncovered[k] = (aggUncovered[k] || 0) + v
      }
    }
    if (typeof out.distinctPersons === 'number' && out.distinctPersons > 0) {
      distinctPersons.add(`b${blockCount}:${out.distinctPersons}`)
    }
    blockCount++
    if (Array.isArray(out.reviewFlags) && out.reviewFlags.length) reviews.push(...out.reviewFlags)
    return (textChanged && hookRewrite) ? { ...b, text: out.text } : b
  })

  if ((scannedBlocks + skippedTooLarge) === 0) return decided

  const seen = new Set()
  const deduped = reviews.filter((r) => {
    const k = `${r?.kind}|${r?.detail}`
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })

  const ethicsSanitized = {
    mode: 'basic',
    counts: aggCounts,
    replacements: aggReplacements,
    distinctPersonBlocks: distinctPersons.size,
    blockCount,
    uncovered: aggUncovered,
    scannedBlocks,
    skippedTooLarge,
    hookMaxBlockChars,
    skippedBudgetBlocks: skippedBudget,
    hookMaxTotalChars,
    totalScannedChars,
    truncated: aggTruncated,
    degraded: !!dicts?.missing?.length,
    degradedReason: (dicts?.missing?.length ? `缺词表：${dicts.missing.join(' / ')}` : ''),
    rewriteApplied: hookRewrite,
  }

  const out = { ...(decided && typeof decided === 'object' ? decided : { kind: 'accept' }), ethicsSanitized }
  if (hookRewrite && decided?.kind !== 'block' && !Object.hasOwn(decided ?? {}, 'value')
    && sanitized.some((b, i) => b !== effBlocks[i])) {
    out.content = sanitized
  }

  const lowCandidates = aggCounts.personLow || 0
  const actionableReviews = deduped.filter((r) => String(r?.kind || '') !== 'person-low-confidence' && String(r?.kind || '') !== 'bankcard-luhn-fail' && String(r?.kind || '') !== 'uncovered-kind')
  const placeOnly = aggReplacements > 0
    && Object.entries(aggCounts).every(([k, v]) => v === 0 || k === 'place' || NOT_REPLACEMENT.has(k))
  const actionable = (!placeOnly && aggReplacements > 0) || skippedTooLarge > 0 || skippedBudget > 0 || actionableReviews.length > 0 || !!dicts?.missing?.length

  if (actionable) {
    const byType = Object.entries(aggCounts).filter(([k, v]) => v > 0 && k !== 'personLow' && k !== 'person' && k !== 'bankcardLow').map(([k, v]) => `${k}=${v}`)
    const kinds = [...new Set(deduped.map((r) => String(r?.kind || 'unknown')))]
    const markerBody =
      `〔论衡 H2 伦理脱敏〕basic 模式：命中替换 ${aggReplacements} 处` +
      (byType.length ? `（${byType.join(' / ')}）` : '') +
      (lowCandidates > 0 ? `；另有**低置信候选 ${lowCandidates} 个未改写**（姓氏命中但无角色词，实测绝大多数是普通词，须人工确认）` : '') +
      (aggCounts.bankcardLow > 0 ? `；另有 ${aggCounts.bankcardLow} 个 16-19 位数字未过银行卡校验（**未替换**，多为订单号/编号；明细见 lunheng_ethics_sanitize 工具）` : '') +
      (Object.keys(aggUncovered).length
        ? `；**另有未覆盖形态 ${Object.entries(aggUncovered).map(([k, v]) => k + '=' + v).join(' / ')}——本工具对这些形态无改写能力（外文姓名/护照/门牌/账号/车牌/IDN 邮箱），须人工处置**`
        : '') +
      `；扫描 text 块 ${scannedBlocks} 个、跳过超限块 ${skippedTooLarge} 个；改写正文=${hookRewrite ? '是' : '否'}` +
      (skippedBudget > 0 ? `；**另有 ${skippedBudget} 个块因超单次调用总量预算（${hookMaxTotalChars} 字符）未扫描**——本次标记**不代表全文已核**，需要全文请用 lunheng_ethics_sanitize 工具分块处理` : '') +
      (kinds.length ? `；待复核类别：${kinds.join(' / ')}（明细见 lunheng_ethics_sanitize 工具返回值，本标记不含原文）` : '') +
      (dicts?.missing?.length ? `；⚠ 词表缺失：${dicts.missing.join(' / ')}（该维度未生效，不得声称已完整脱敏）` : '')
    const markerTail = '。覆盖边界：' + coverageLine + '。需要真脱敏请调用 lunheng_ethics_sanitize 工具，并只把其 text 字段交给下游角色。'
    const markerText = (markerBody.length + markerTail.length <= MAX_MARKER_CHARS)
      ? (markerBody + markerTail)
      : (markerBody.slice(0, Math.max(0, MAX_MARKER_CHARS - markerTail.length - 1)) + '…' + markerTail)
    out.additionalContexts = [
      ...(Array.isArray(decided?.additionalContexts) ? decided.additionalContexts : []),
      {
        id: typeof createId === 'function' ? createId() : `lunheng-h2-${Date.now()}`,
        role: 'user',
        content: [{ type: 'text', text: markerText }],
        source: { kind: 'lunheng-article-pipeline' },
      },
    ]
  }
  return out
}
