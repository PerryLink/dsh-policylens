import { existsSync, readFileSync } from 'node:fs'
import type {
  EffectivePolicyResult,
  EnterprisePolicyConfig,
  EnterprisePolicyDocument,
  EnterprisePolicyService,
  Format1IndexDocument,
  ManagedPolicySource,
  MirrorPackageInput,
  PolicyEvaluationDecision,
  PolicyEvaluationRequest,
} from './contracts.js'
import { mergeMonotonicPolicy, resolveManagedPolicyLocation, validateFormat1MirrorEntry } from './guards.js'

const MAX_INDEX_BYTES = 128 * 1024 * 1024

export class EnterprisePolicyEngine implements EnterprisePolicyService {
  private readonly managed: EnterprisePolicyDocument
  private readonly source: ManagedPolicySource
  private readonly config: EnterprisePolicyConfig

  constructor(config: EnterprisePolicyConfig, managedOverride?: EnterprisePolicyDocument) {
    this.config = config
    const defaultSource = resolveManagedPolicyLocation()

    if (managedOverride) {
      this.managed = managedOverride
      this.source = { ...defaultSource, kind: 'override', loaded: true }
      return
    }

    if (config.managedPolicyPath && existsSync(config.managedPolicyPath)) {
      const raw = readFileSync(config.managedPolicyPath, 'utf8')
      this.managed = JSON.parse(raw) as EnterprisePolicyDocument
      this.source = { ...defaultSource, location: config.managedPolicyPath, loaded: true }
      return
    }

    if (defaultSource.kind === 'linux-etc-json' && existsSync(defaultSource.location)) {
      const raw = readFileSync(defaultSource.location, 'utf8')
      this.managed = JSON.parse(raw) as EnterprisePolicyDocument
      this.source = { ...defaultSource, loaded: true }
      return
    }

    this.managed = {}
    this.source = defaultSource
  }

  explainEffectivePolicy(): EffectivePolicyResult {
    return mergeMonotonicPolicy(this.managed, this.config.userPolicy, this.source)
  }

  evaluateAction(req: PolicyEvaluationRequest): PolicyEvaluationDecision {
    const merged = this.explainEffectivePolicy()
    const reasons: string[] = []
    let allowed = true
    let requiresApproval = false

    if (this.config.failClosedOnMissingPolicy && !merged.source.loaded) {
      return {
        allowed: false,
        requiresApproval: false,
        reasons: ['Fail-closed: managed enterprise policy file/registry is missing.'],
      }
    }

    const tool = req.toolName.trim().toLowerCase()
    if (merged.effective.blockedTools.includes(tool)) {
      allowed = false
      reasons.push(`Tool "${req.toolName}" is blocked by enterprise policy.`)
    }

    if (req.pluginName && merged.effective.allowedPlugins !== null) {
      if (!merged.effective.allowedPlugins.includes(req.pluginName.trim().toLowerCase())) {
        allowed = false
        reasons.push(`Plugin "${req.pluginName}" is outside enterprise allowedPlugins allowlist.`)
      }
    }

    if (req.isWriteAction) {
      if (merged.effective.forceReadOnly) {
        allowed = false
        reasons.push('Enterprise policy enforces forceReadOnly=true; write action denied.')
      } else if (merged.effective.requireApprovalForWrite) {
        requiresApproval = true
        reasons.push('Enterprise policy requires explicit approval for write actions.')
      }
    }

    if (req.targetDomain) {
      const domain = req.targetDomain.trim().toLowerCase()
      if (merged.effective.blockedDomains.some((d) => domain === d || domain.endsWith(`.${d}`))) {
        allowed = false
        reasons.push(`Domain "${domain}" is blocked by enterprise egress policy.`)
      } else if (
        merged.effective.allowedDomains !== null &&
        !merged.effective.allowedDomains.some((d) => domain === d || domain.endsWith(`.${d}`))
      ) {
        allowed = false
        reasons.push(`Domain "${domain}" is not in enterprise allowedDomains allowlist.`)
      } else if (merged.effective.requireApprovalForEgress) {
        requiresApproval = true
        reasons.push('Enterprise policy requires approval for external domain egress.')
      }
    }

    return { allowed, requiresApproval, reasons }
  }

  buildFormat1MirrorIndex(items: MirrorPackageInput[]): Format1IndexDocument {
    const plugins: Format1IndexDocument['plugins'] = []
    const rejected: Format1IndexDocument['rejected'] = []

    for (const item of items) {
      const verdict = validateFormat1MirrorEntry(item)
      if (verdict.ok) plugins.push(verdict.entry)
      else rejected.push({ name: item.name || '<unnamed>', reasons: verdict.reasons })
    }

    const doc: Format1IndexDocument = {
      format: 1,
      generatedAt: new Date().toISOString(),
      plugins,
      rejected,
    }
    const bytes = Buffer.byteLength(JSON.stringify(doc), 'utf8')
    if (bytes > MAX_INDEX_BYTES) {
      throw new Error(`Format 1 index exceeds 128 MiB limit (${bytes} bytes)`)
    }
    return doc
  }
}

export function formatPolicySummary(result: EffectivePolicyResult, maxBytes = 8192): string {
  const payload = JSON.stringify(result, null, 2)
  if (Buffer.byteLength(payload, 'utf8') <= maxBytes) return payload
  return `${payload.slice(0, Math.max(256, maxBytes - 64))}\n... [truncated to ${maxBytes}B budget]`
}
