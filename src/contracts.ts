export type PolicyPlatform = 'win32' | 'darwin' | 'linux'

export interface EnterprisePolicyDocument {
  policyVersion?: string
  organization?: string
  forceReadOnly?: boolean
  requireApprovalForWrite?: boolean
  requireApprovalForEgress?: boolean
  allowedDomains?: string[]
  blockedDomains?: string[]
  allowedPlugins?: string[]
  blockedTools?: string[]
  maxToolResultBytes?: number
  maxRunsPerHour?: number
}

export interface ManagedPolicySource {
  platform: PolicyPlatform
  kind: 'windows-registry' | 'macos-mdm-plist' | 'linux-etc-json' | 'override'
  location: string
  loaded: boolean
}

export interface BlockedRelaxation {
  field: keyof EnterprisePolicyDocument
  managedValue: unknown
  attemptedUserValue: unknown
  reason: string
}

export interface EffectivePolicyResult {
  source: ManagedPolicySource
  effective: Required<
    Pick<
      EnterprisePolicyDocument,
      | 'forceReadOnly'
      | 'requireApprovalForWrite'
      | 'requireApprovalForEgress'
      | 'blockedDomains'
      | 'blockedTools'
      | 'maxToolResultBytes'
      | 'maxRunsPerHour'
    >
  > & {
    policyVersion: string
    organization: string
    allowedDomains: string[] | null
    allowedPlugins: string[] | null
  }
  blockedRelaxations: BlockedRelaxation[]
}

export interface MirrorPackageInput {
  name: string
  version?: string
  gitSha?: string
  enginesDsh?: string
  titleEn?: string
  titleZhCn?: string
  descriptionEn?: string
  descriptionZhCn?: string
  iconSizeBytes: number
  hasPostinstall?: boolean
  capabilities?: string[]
}

export interface Format1MirrorEntry {
  name: string
  source: { type: 'npm'; version: string } | { type: 'git'; commit: string }
  engines: { dsh: string }
  title: { en: string; 'zh-CN'?: string }
  description: { en: string; 'zh-CN'?: string }
  capabilities: string[]
}

export interface Format1IndexDocument {
  format: 1
  generatedAt: string
  plugins: Format1MirrorEntry[]
  rejected: Array<{ name: string; reasons: string[] }>
}

export interface PolicyEvaluationRequest {
  toolName: string
  pluginName?: string
  isWriteAction?: boolean
  targetDomain?: string
}

export interface PolicyEvaluationDecision {
  allowed: boolean
  requiresApproval: boolean
  reasons: string[]
}

export interface EnterprisePolicyConfig {
  enforceManagedPolicy: boolean
  failClosedOnMissingPolicy: boolean
  managedPolicyPath?: string
  userPolicy?: EnterprisePolicyDocument
  maxSummaryBytes: number
}

export interface EnterprisePolicyService {
  explainEffectivePolicy(): EffectivePolicyResult
  evaluateAction(req: PolicyEvaluationRequest): PolicyEvaluationDecision
  buildFormat1MirrorIndex(items: MirrorPackageInput[]): Format1IndexDocument
}
