// lib/define-tool-lite.mjs — 随包零依赖 `defineTool` 兼容实现（v19.27.26 · DSH 0.3.0-rc.2 兼容修订批）
//
// 为什么需要（实测，2026-12-15）：
//   DSH Desktop 0.3.0-rc.2 的 profile 里，已安装副本 `node_modules/lunheng-article-pipeline` 运行时
//   `import('@deepseek-ai/dsh-tools')` 会抛 ERR_MODULE_NOT_FOUND（profile 的 pnpm-workspace.yaml 设
//   `autoInstallPeers: false`，宿主包不在该解析链上）。旧实现 catch 后只 warn 并 return [] —— 于是
//   `lunheng_m_gate` / `lunheng_char_count` / `lunheng_handoff_check` / `lunheng_ethics_sanitize`
//   四个原生工具**静默消失**（只有一行不会落盘的 warn）。仓库开发树因为 devDependencies 自动装了
//   `@deepseek-ai/dsh-tools` 而测不出来。修法：宿主导入失败时不再放弃，改用本文件的契约等价实现，
//   四个工具照常注册；入口仍优先用宿主官方的 defineTool（能装上时行为逐字不变）。
//
// 契约同形基准：`@deepseek-ai/dsh-tools@0.3.0-rc.2` 的 `defineTool` + value-schema 作者期 DSL
//   （与 0.1.2-rc.1 对本包 4 个工具生成的 parameters / output.schema 已逐项比对，深度相等）。
//   支持 DSL：type（object/array/string/number/integer/boolean/null/json）、object.properties、
//   object.additionalProperties（必须显式布尔）、array.items、enum、const、oneOf、注解
//   description/title/default/examples，以及**仅参数属性层**的 `required: true`。
//   不支持的写法与宿主一样**定义期响亮抛错**（不静默接受）；这保证 schema 违规仍会被测试/门抓到。
//
// 本文件只被本包 `lib/tools.js` 引用，不 import 任何第三方或宿主包，不随宿主版本漂移。

const ANNOTATION_KEYS = ['description', 'title', 'default', 'examples']

/** 作者期 schema 不合法（与宿主 JsonSchemaError 同名同前缀，便于日志定位）。 */
export class JsonSchemaError extends Error {
  /**
   * @param {string} message - 单条违规描述（不含前缀）。
   */
  constructor(message) {
    super(`unsupported JSON schema: ${message}`)
    this.name = 'JsonSchemaError'
    this.code = 'INVALID_SCHEMA'
  }
}

/** 模型生成的工具参数不合法（与宿主 ToolArgsError 同形：name / code / violations / message）。 */
export class ToolArgsError extends Error {
  /**
   * @param {string[]} violations - 逐条参数违规。
   */
  constructor(violations) {
    super(`invalid arguments: ${violations.join('; ')}`)
    this.name = 'ToolArgsError'
    this.code = 'INVALID_ARGS'
    this.violations = violations
  }
}

const isRecord = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)

function authorError(message) {
  throw new JsonSchemaError(message)
}

function copyAnnotations(source, target) {
  if (Object.hasOwn(source, 'description')) target.description = source.description
  if (Object.hasOwn(source, 'title')) target.title = source.title
  if (Object.hasOwn(source, 'default')) target.default = source.default
  if (Object.hasOwn(source, 'examples')) target.examples = source.examples
}

function assertAuthorKeys(source, path, allowed) {
  for (const key of Object.keys(source)) {
    if (!allowed.includes(key)) authorError(`${path}.${key} is not supported by the value schema DSL`)
  }
}

/**
 * 编译一个作者期节点（宿主 `runSchemaCompiler` 的递归等价形态）。
 * @param {object} input - 作者期 schema 节点。
 * @param {string} path - 诊断路径。
 * @param {boolean} allowRequired - 是否允许 `required: true`（仅参数属性层）。
 * @param {Set<object>} seen - 环检测栈。
 * @returns {object} 宿主定义期消费的 raw JSON Schema 子集节点。
 */
function compileValue(input, path, allowRequired, seen) {
  if (!isRecord(input)) authorError(`${path} must be a value schema object`)
  if (seen.has(input)) authorError(`${path} is circular`)
  seen.add(input)
  try {
    const authorKeys = [...ANNOTATION_KEYS, ...(allowRequired ? ['required'] : [])]
    const node = {}
    if (Object.hasOwn(input, 'oneOf')) {
      assertAuthorKeys(input, path, [...authorKeys, 'oneOf', 'type'])
      if (Object.hasOwn(input, 'type')) authorError(`${path} cannot declare both type and oneOf`)
      if (!Array.isArray(input.oneOf) || input.oneOf.length < 2) authorError(`${path}.oneOf must be an array of at least two value schemas`)
      node.oneOf = input.oneOf.map((branch, index) => compileValue(branch, `${path}.oneOf[${index}]`, false, seen))
      copyAnnotations(input, node)
      return node
    }
    const inputType = Object.hasOwn(input, 'type') ? input.type : undefined
    switch (inputType) {
      case 'json':
        assertAuthorKeys(input, path, [...authorKeys, 'type'])
        copyAnnotations(input, node)
        return node
      case 'object': {
        assertAuthorKeys(input, path, [...authorKeys, 'type', 'properties', 'additionalProperties'])
        if (!Object.hasOwn(input, 'additionalProperties') || typeof input.additionalProperties !== 'boolean') {
          authorError(`${path}.additionalProperties must be explicitly true or false`)
        }
        node.type = 'object'
        copyAnnotations(input, node)
        node.additionalProperties = input.additionalProperties
        if (Object.hasOwn(input, 'properties')) {
          const map = compilePropertyMap(input.properties, `${path}.properties`, seen)
          node.properties = map.properties
          if (map.required !== undefined) node.required = map.required
        }
        return node
      }
      case 'array':
        assertAuthorKeys(input, path, [...authorKeys, 'type', 'items'])
        node.type = 'array'
        copyAnnotations(input, node)
        if (Object.hasOwn(input, 'items')) node.items = compileValue(input.items, `${path}.items`, false, seen)
        return node
      case 'string':
      case 'number':
      case 'integer':
      case 'boolean':
      case 'null':
        assertAuthorKeys(input, path, [...authorKeys, 'type', 'enum', 'const'])
        node.type = inputType
        copyAnnotations(input, node)
        if (Object.hasOwn(input, 'enum')) {
          if (!Array.isArray(input.enum)) authorError(`${path}.enum must be a non-empty array of scalar values`)
          node.enum = Array.from(input.enum, (entry) => entry)
        }
        if (Object.hasOwn(input, 'const')) node.const = input.const
        return node
      default:
        authorError(`${path}.type must be string/number/integer/boolean/null/array/object/json, or use oneOf`)
    }
  } finally {
    seen.delete(input)
  }
}

/**
 * 编译隐式开放参数对象 / 嵌套对象属性表；收集 `required: true` 的属性名。
 * @param {object} input - 属性名 → 作者期 schema。
 * @param {string} path - 诊断路径。
 * @param {Set<object>} seen - 环检测栈。
 * @returns {{ properties: Record<string,object>, required?: string[] }}
 */
function compilePropertyMap(input, path, seen) {
  if (!isRecord(input)) authorError(`${path} must be an object of value schemas`)
  if (seen.has(input)) authorError(`${path} is circular`)
  seen.add(input)
  try {
    const properties = {}
    const required = []
    for (const [key, prop] of Object.entries(input)) {
      const propPath = `${path}.${key}`
      if (!isRecord(prop)) authorError(`${propPath} must be a value schema object`)
      if (Object.hasOwn(prop, 'required') && prop.required !== true) authorError(`${propPath}.required must be true when present`)
      if (Object.hasOwn(prop, 'required') && prop.required === true) required.push(key)
      properties[key] = compileValue(prop, propPath, true, seen)
    }
    return required.length > 0 ? { properties, required } : { properties }
  } finally {
    seen.delete(input)
  }
}

/**
 * 作者期参数属性表 → raw JSON Schema（宿主 `parameterSchemaSpecToJsonSchema` 同形）。
 * @param {object} spec - 参数名 → 属性 schema。
 * @returns {object} object 根参数 schema。
 */
export function parameterSchemaSpecToJsonSchema(spec) {
  const compiled = compilePropertyMap(spec, 'parameters', new Set())
  return {
    type: 'object',
    properties: compiled.properties,
    ...(compiled.required === undefined ? {} : { required: compiled.required }),
  }
}

/**
 * 作者期输出 schema → raw JSON Schema（宿主 `valueSchemaSpecToJsonSchema` 同形）。
 * @param {object} spec - 作者期 value schema 根节点。
 * @returns {object} 编译后的值 schema。
 */
export function valueSchemaSpecToJsonSchema(spec) {
  return compileValue(spec, 'schema', false, new Set())
}

// ── 参数校验（宿主 `validateJsonSchemaValue` 的等价子集；错误文案逐字对齐）──────────────
const diagnosticPath = (path) => (path === '' ? 'arguments' : path)
const propertyPath = (path, key) => (path === '' ? key : `${path}.${key}`)

function checkScalar(node, value, path, out) {
  if (Object.hasOwn(node, 'enum') && !node.enum.includes(value)) {
    out.push(`"${diagnosticPath(path)}" must be one of ${JSON.stringify(node.enum)}`)
  }
  if (Object.hasOwn(node, 'const') && value !== node.const) {
    out.push(`"${diagnosticPath(path)}" must be ${JSON.stringify(node.const)}`)
  }
}

function validateNode(node, value, path, out) {
  if (Object.hasOwn(node, 'oneOf')) {
    let matches = 0
    for (const branch of node.oneOf) {
      const violations = []
      validateNode(branch, value, path, violations)
      if (violations.length === 0) matches++
    }
    if (matches !== 1) out.push(`"${diagnosticPath(path)}" must match exactly one oneOf branch (matched ${matches})`)
    return
  }
  const type = Object.hasOwn(node, 'type') ? node.type : undefined
  if (type === undefined) return
  switch (type) {
    case 'object': {
      if (!isRecord(value)) {
        out.push(`"${diagnosticPath(path)}" must be an object`)
        return
      }
      const properties = Object.hasOwn(node, 'properties') ? (node.properties ?? {}) : {}
      const required = Object.hasOwn(node, 'required') ? (node.required ?? []) : []
      for (const key of required) {
        if (!Object.hasOwn(value, key) || value[key] === undefined) out.push(`missing required property "${propertyPath(path, key)}"`)
      }
      for (const [key, child] of Object.entries(properties)) {
        if (Object.hasOwn(value, key) && value[key] !== undefined) validateNode(child, value[key], propertyPath(path, key), out)
      }
      if (Object.hasOwn(node, 'additionalProperties') && node.additionalProperties === false) {
        for (const key of Object.keys(value)) {
          if (!Object.hasOwn(properties, key)) out.push(`"${propertyPath(path, key)}" is not a declared property (additionalProperties: false)`)
        }
      }
      return
    }
    case 'array': {
      if (!Array.isArray(value)) {
        out.push(`"${diagnosticPath(path)}" must be an array`)
        return
      }
      const items = Object.hasOwn(node, 'items') ? node.items : undefined
      if (items !== undefined) {
        for (let index = 0; index < value.length; index++) validateNode(items, value[index], `${path}[${index}]`, out)
      }
      return
    }
    case 'string':
      if (typeof value !== 'string') out.push(`"${diagnosticPath(path)}" must be a string`)
      else checkScalar(node, value, path, out)
      return
    case 'number':
      if (typeof value !== 'number') out.push(`"${diagnosticPath(path)}" must be a number`)
      else if (!Number.isFinite(value)) out.push(`"${diagnosticPath(path)}" must be a finite JSON number`)
      else checkScalar(node, value, path, out)
      return
    case 'integer':
      if (typeof value !== 'number' || !Number.isInteger(value)) out.push(`"${diagnosticPath(path)}" must be an integer`)
      else checkScalar(node, value, path, out)
      return
    case 'boolean':
      if (typeof value !== 'boolean') out.push(`"${diagnosticPath(path)}" must be a boolean`)
      else checkScalar(node, value, path, out)
      return
    case 'null':
      if (value !== null) out.push(`"${diagnosticPath(path)}" must be null`)
      else checkScalar(node, value, path, out)
      return
    default:
      return
  }
}

/**
 * 按 raw JSON Schema 子集校验一个参数值；返回全部违规（空数组 = 合法）。
 * @param {object} schema - 编译后的 schema。
 * @param {unknown} value - 待校验值。
 * @param {string} [path] - 根标签（defineTool 用空串 = 隐式参数根）。
 * @returns {string[]} 违规描述（与宿主同序：必填缺失 → 子属性 → 多余属性）。
 */
export function validateJsonSchemaValue(schema, value, path = 'value') {
  const out = []
  validateNode(schema, value, path, out)
  return out
}

/**
 * 定义一个工具（与宿主 `defineTool(options)` 输出同形）。
 * @param {object} options - name / description / parameters / output{schema,render,presentationMeta?} / execute /
 *   timeoutMs? / deferLoading? / guidance? / host? / finalizeContent? / projectContent? / presentCall? / presentResult? / isConcurrencySafe?
 * @returns {object} registry-ready 工具定义。
 */
export function defineTool(options) {
  const userExecute = options.execute
  const userFinalizeContent = options.finalizeContent
  const userProjectContent = options.projectContent
  const userRender = options.output.render
  const userPresentationMeta = options.output.presentationMeta
  const userPresentCall = options.presentCall
  const userPresentResult = options.presentResult
  const userIsConcurrencySafe = options.isConcurrencySafe
  if (options.timeoutMs !== undefined && (!Number.isFinite(options.timeoutMs) || options.timeoutMs <= 0)) {
    throw new Error(`defineTool(${options.name}): timeoutMs must be a positive finite number`)
  }
  const parameters = parameterSchemaSpecToJsonSchema(options.parameters)
  const outputSchema = valueSchemaSpecToJsonSchema(options.output.schema)
  const validate = (args) => validateJsonSchemaValue(parameters, args, '')
  const tool = {
    name: options.name,
    description: options.description,
    parameters,
    output: {
      schema: outputSchema,
      render(args, value) {
        return userRender(args, value)
      },
      ...(userPresentationMeta !== undefined
        ? {
            presentationMeta(args, value) {
              return userPresentationMeta(args, value)
            },
          }
        : {}),
    },
    ...(options.deferLoading === true ? { deferLoading: options.deferLoading } : {}),
    ...(options.timeoutMs !== undefined ? { timeoutMs: options.timeoutMs } : {}),
    ...(options.guidance !== undefined ? { guidance: options.guidance } : {}),
    ...(options.host !== undefined ? { host: options.host } : {}),
    async execute(args, exec) {
      const violations = validate(args)
      if (violations.length > 0) throw new ToolArgsError(violations)
      return userExecute(args, exec)
    },
  }
  if (userProjectContent) tool.projectContent = (exec, result) => userProjectContent(exec, result)
  if (userFinalizeContent) tool.finalizeContent = (exec, result) => userFinalizeContent(exec, result)
  if (userPresentCall) {
    tool.presentCall = (args) => {
      if (validate(args).length > 0) return undefined
      return userPresentCall(args)
    }
  }
  if (userPresentResult) {
    tool.presentResult = (args, result) => {
      if (validate(args).length > 0) return undefined
      return userPresentResult(args, result)
    }
  }
  if (userIsConcurrencySafe) {
    tool.isConcurrencySafe = (args) => {
      if (validate(args).length > 0) return false
      return userIsConcurrencySafe(args)
    }
  }
  return tool
}
