import type { EnterprisePolicyConfig, EnterprisePolicyDocument } from './contracts.js'
import { EnterprisePolicyEngine, formatPolicySummary } from './core.js'

const renderValue = (_args: unknown, value: unknown): Array<{ type: 'text'; text: string }> => [
  { type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value ?? null) },
]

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
  provide?: (serviceName: string, value: unknown) => void
  effect?: (fn: () => (() => void) | void) => void
  on?: (event: string, listener: (...args: any[]) => any) => () => void
  tools?: {
    register?: (def: {
      name: string
      description: string
      parameters: Record<string, unknown>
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
        output: {
          schema: { type: 'object', additionalProperties: true },
          render: renderValue,
        },
        async execute() {
          const effective = engine.explainEffectivePolicy()
          return {
            ok: true,
            summary: formatPolicySummary(effective, config.maxSummaryBytes),
            blockedRelaxationsCount: effective.blockedRelaxations.length,
          }
        },
      })
      if (typeof disposeTool === 'function') disposers.push(disposeTool)
    }

    if (config.enforceManagedPolicy && ctx.on) {
      const disposeHook = ctx.on('tools/pre-execute', (event: { toolName?: string; pluginName?: string; isWriteAction?: boolean; targetDomain?: string }) => {
        if (!event?.toolName) return
        const decision = engine.evaluateAction({
          toolName: event.toolName,
          pluginName: event.pluginName,
          isWriteAction: event.isWriteAction,
          targetDomain: event.targetDomain,
        })
        if (!decision.allowed) {
          throw new Error(`Enterprise policy blocked "${event.toolName}": ${decision.reasons.join('; ')}`)
        }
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
