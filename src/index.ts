import type { EnterprisePolicyConfig, EnterprisePolicyDocument } from './contracts.js'
import { EnterprisePolicyEngine, formatPolicySummary } from './core.js'

export const name = 'dsh-policylens'
export const inject = { optional: ['perrylinkSecret', 'approval', 'tools'] as const }

export const Config = {
  enforceManagedPolicy: true,
  failClosedOnMissingPolicy: false,
  maxSummaryBytes: 8192,
} satisfies EnterprisePolicyConfig

export interface CordisContextLike {
  provide?: (serviceName: string, value: unknown) => void
  effect?: (fn: () => (() => void) | void) => void
  on?: (event: string, listener: (...args: any[]) => any) => () => void
  tools?: {
    register?: (def: {
      name: string
      description: string
      inputSchema: Record<string, unknown>
      execute: (input: Record<string, unknown>) => Promise<unknown>
    }) => () => void
  }
}

export function apply(
  ctx: CordisContextLike,
  rawConfig: Partial<EnterprisePolicyConfig> = {},
  managedOverride?: EnterprisePolicyDocument,
): EnterprisePolicyEngine {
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
        inputSchema: { type: 'object', properties: {}, additionalProperties: false },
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

  return engine
}

export * from './contracts.js'
export * from './guards.js'
export * from './core.js'
