import type { EnterprisePolicyConfig, EnterprisePolicyDocument } from './contracts.js'
import { EnterprisePolicyEngine, formatPolicySummary } from './core.js'
import { formatSetupHintText, toStructuredSetupHint } from './internal/setup-hint.js'

const renderValue = (_args: unknown, value: unknown): Array<{ type: 'text'; text: string }> => [
  { type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value ?? null) },
]

const SETUP_HINT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['code', 'summary', 'nextAction'],
  properties: {
    code: { type: 'string' },
    summary: { type: 'string' },
    nextAction: { type: 'string' },
    yamlSnippet: { type: 'string' },
    docUrl: { type: 'string' },
  },
}

export const name = 'dsh-policylens'
export const inject = ['tools'] as const

const defaults = {
  enforceManagedPolicy: true,
  failClosedOnMissingPolicy: false,
  maxSummaryBytes: 8192,
} satisfies EnterprisePolicyConfig

export const Config = {
  ...defaults,
  '~standard': {
    version: 1,
    vendor: 'dsh-policylens',
    validate(value: unknown) {
      if (value === undefined) return { value: {} }
      if (value === null || typeof value !== 'object' || Array.isArray(value)) {
        return { issues: [{ message: 'dsh-policylens config must be an object' }] }
      }
      return { value }
    },
  },
}

export interface CordisContextLike {
  fiber?: { isDisposed?: boolean; signal?: AbortSignal }
  provide?: (serviceName: string, value: unknown) => void
  effect?: (fn: () => (() => void) | void) => void
  on?: (event: string, listener: (...args: any[]) => any) => () => void
  tools?: {
    register?: (def: {
      name: string
      description: string
      parameters: Record<string, unknown>
      isConcurrencySafe?: () => boolean
      output: {
        schema: Record<string, unknown>
        render: (args: unknown, value: unknown) => Array<{ type: 'text'; text: string }>
      }
      execute: (input: Record<string, unknown>) => Promise<unknown>
    }) => () => void
  }
}

export function apply(
  ctx: CordisContextLike,
  rawConfig: Partial<EnterprisePolicyConfig> = {},
  managedOverride?: EnterprisePolicyDocument,
): void {
  const fiber = ctx.fiber
  if (fiber?.isDisposed || fiber?.signal?.aborted) return
  const config: EnterprisePolicyConfig = {
    enforceManagedPolicy: rawConfig.enforceManagedPolicy ?? true,
    failClosedOnMissingPolicy: rawConfig.failClosedOnMissingPolicy ?? false,
    managedPolicyPath: rawConfig.managedPolicyPath,
    userPolicy: rawConfig.userPolicy,
    maxSummaryBytes: Math.min(rawConfig.maxSummaryBytes ?? 8192, 8192),
  }

  const engine = new EnterprisePolicyEngine(config, managedOverride)
  ctx.provide?.('perrylinkEnterprisePolicy', engine)

  const registerLifecycle = () => {
    const disposers: Array<() => void> = []

    if (ctx.tools?.register) {
      const disposeTool = ctx.tools.register({
        name: 'policy_explain_effective',
        description: 'Explain effective merged enterprise policy and blocked user relaxations (read-only).',
        parameters: { type: 'object', properties: {}, additionalProperties: false },
        isConcurrencySafe: () => true,
        output: {
          schema: {
            type: 'object',
            additionalProperties: false,
            required: ['ok', 'summary', 'blockedRelaxationsCount'],
            properties: {
              ok: { type: 'boolean' },
              summary: { type: 'string' },
              blockedRelaxationsCount: { type: 'number' },
              setupHint: SETUP_HINT_SCHEMA,
            },
          },
          render: renderValue,
        },
        async execute() {
          const effective = engine.explainEffectivePolicy()
          return {
            ok: true,
            summary: formatPolicySummary(effective, config.maxSummaryBytes),
            blockedRelaxationsCount: effective.blockedRelaxations.length,
            ...(!config.managedPolicyPath && !managedOverride
              ? {
                  setupHint: toStructuredSetupHint({
                    code: 'E_POLICY_NO_MANAGED_SOURCE',
                    summary: '当前未配置企业托管策略文件（managedPolicyPath），仅按默认规则运行',
                    nextAction: '请在插件配置中指定 managedPolicyPath 指向企业只读策略 JSON，以启用强制策略合并校验',
                    yamlSnippet: 'plugins:\n  dsh-policylens:\n    managedPolicyPath: "/etc/dsh/managed-policy.json"',
                  }),
                }
              : {}),
          }
        },
      })
      if (typeof disposeTool === 'function') disposers.push(disposeTool)
    }

    if (config.enforceManagedPolicy && ctx.on) {
      const disposeHook = ctx.on('tools/pre-execute', (event: { name?: string; toolName?: string; pluginName?: string; isWriteAction?: boolean; targetDomain?: string }, next?: () => unknown) => {
        if (fiber?.isDisposed || fiber?.signal?.aborted) return typeof next === 'function' ? next() : undefined
        const toolName = event?.name ?? event?.toolName
        if (!toolName) return typeof next === 'function' ? next() : undefined
        const decision = engine.evaluateAction({
          toolName,
          pluginName: event.pluginName,
          isWriteAction: event.isWriteAction,
          targetDomain: event.targetDomain,
        })
        if (!decision.allowed) {
          throw new Error(
            formatSetupHintText({
              code: 'E_POLICY_BLOCKED',
              summary: `Enterprise policy blocked "${toolName}": ${decision.reasons.join('; ')}`,
              nextAction: '请调用 policy_explain_effective 查看当前生效策略原因，或联系管理员调整托管策略白名单',
            }),
          )
        }
        return typeof next === 'function' ? next() : undefined
      })
      if (typeof disposeHook === 'function') disposers.push(disposeHook)
    }

    return () => {
      for (const dispose of disposers) dispose()
    }
  }

  if (ctx.effect) ctx.effect(registerLifecycle)
  else registerLifecycle()

}

export * from './contracts.js'
export * from './guards.js'
export * from './core.js'
