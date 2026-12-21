import { realpathSync } from 'node:fs'
import path from 'node:path'
import type {
  BlockedRelaxation,
  EffectivePolicyResult,
  EnterprisePolicyDocument,
  Format1MirrorEntry,
  ManagedPolicySource,
  MirrorPackageInput,
  PolicyPlatform,
} from './contracts.js'

const EXACT_SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/
const GIT_SHA40_RE = /^[0-9a-f]{40}$/
const MAX_ICON_BYTES = 32 * 1024
const DEFAULT_MAX_TOOL_RESULT_BYTES = 8 * 1024
const DEFAULT_MAX_RUNS_PER_HOUR = 60

export function resolveManagedPolicyLocation(platform: NodeJS.Platform = process.platform): ManagedPolicySource {
  if (platform === 'win32') {
    return {
      platform: 'win32',
      kind: 'windows-registry',
      location: 'HKLM\\SOFTWARE\\Policies\\DeepSeekHarness',
      loaded: false,
    }
  }
  if (platform === 'darwin') {
    return {
      platform: 'darwin',
      kind: 'macos-mdm-plist',
      location: '/Library/Managed Preferences/ai.deepseek.harness.plist',
      loaded: false,
    }
  }
  return {
    platform: 'linux',
    kind: 'linux-etc-json',
    location: '/etc/deepseek-harness/policy.json',
    loaded: false,
  }
}

function normalizeList(values?: string[]): string[] {
  if (!Array.isArray(values)) return []
  return Array.from(new Set(values.map((v) => v.trim().toLowerCase()).filter(Boolean))).sort()
}

export function mergeMonotonicPolicy(
  managed: EnterprisePolicyDocument,
  user: EnterprisePolicyDocument | undefined,
  source: ManagedPolicySource,
): EffectivePolicyResult {
  const blockedRelaxations: BlockedRelaxation[] = []
  const u = user ?? {}

  const mergeBooleanStrict = (
    field: 'forceReadOnly' | 'requireApprovalForWrite' | 'requireApprovalForEgress',
    defaultVal: boolean,
  ): boolean => {
    const mVal = managed[field]
    const uVal = u[field]
    if (mVal === true && uVal === false) {
      blockedRelaxations.push({
        field,
        managedValue: true,
        attemptedUserValue: false,
        reason: `Managed policy locks ${field}=true; user configuration cannot relax it.`,
      })
      return true
    }
    return Boolean(mVal ?? uVal ?? defaultVal)
  }

  const mergeUpperCap = (
    field: 'maxToolResultBytes' | 'maxRunsPerHour',
    defaultVal: number,
  ): number => {
    const mVal = typeof managed[field] === 'number' && managed[field]! > 0 ? managed[field]! : undefined
    const uVal = typeof u[field] === 'number' && u[field]! > 0 ? u[field]! : undefined
    if (mVal !== undefined && uVal !== undefined && uVal > mVal) {
      blockedRelaxations.push({
        field,
        managedValue: mVal,
        attemptedUserValue: uVal,
        reason: `Managed cap ${field}=${mVal} cannot be raised to ${uVal}.`,
      })
      return mVal
    }
    if (mVal !== undefined && uVal !== undefined) return Math.min(mVal, uVal)
    return mVal ?? uVal ?? defaultVal
  }

  const mergeAllowlist = (field: 'allowedDomains' | 'allowedPlugins'): string[] | null => {
    const hasManaged = Array.isArray(managed[field])
    const hasUser = Array.isArray(u[field])
    if (!hasManaged && !hasUser) return null
    const mList = normalizeList(managed[field])
    if (!hasManaged) return normalizeList(u[field])
    if (!hasUser) return mList

    const uList = normalizeList(u[field])
    const mSet = new Set(mList)
    const extras = uList.filter((item) => !mSet.has(item))
    if (extras.length > 0) {
      blockedRelaxations.push({
        field,
        managedValue: mList,
        attemptedUserValue: uList,
        reason: `User attempted to expand managed ${field} with disallowed entries: ${extras.join(', ')}`,
      })
    }
    return uList.filter((item) => mSet.has(item))
  }

  const blockedDomains = normalizeList([...(managed.blockedDomains ?? []), ...(u.blockedDomains ?? [])])
  const blockedTools = normalizeList([...(managed.blockedTools ?? []), ...(u.blockedTools ?? [])])

  return {
    source,
    effective: {
      policyVersion: managed.policyVersion ?? '1.0',
      organization: managed.organization ?? 'unmanaged',
      forceReadOnly: mergeBooleanStrict('forceReadOnly', false),
      requireApprovalForWrite: mergeBooleanStrict('requireApprovalForWrite', true),
      requireApprovalForEgress: mergeBooleanStrict('requireApprovalForEgress', true),
      allowedDomains: mergeAllowlist('allowedDomains'),
      allowedPlugins: mergeAllowlist('allowedPlugins'),
      blockedDomains,
      blockedTools,
      maxToolResultBytes: mergeUpperCap('maxToolResultBytes', DEFAULT_MAX_TOOL_RESULT_BYTES),
      maxRunsPerHour: mergeUpperCap('maxRunsPerHour', DEFAULT_MAX_RUNS_PER_HOUR),
    },
    blockedRelaxations,
  }
}

export function validateFormat1MirrorEntry(
  input: MirrorPackageInput,
): { ok: true; entry: Format1MirrorEntry } | { ok: false; reasons: string[] } {
  const reasons: string[] = []
  if (!input.name || !input.name.trim()) reasons.push('Package name is required.')
  if (!input.enginesDsh || !input.enginesDsh.trim()) reasons.push('Missing engines.dsh range.')
  if (!input.titleEn || !input.titleEn.trim()) reasons.push('Missing LocalizedText title.en.')
  if (!input.descriptionEn || !input.descriptionEn.trim()) reasons.push('Missing LocalizedText description.en.')
  if (input.hasPostinstall) reasons.push('G4 violation: postinstall/install scripts are forbidden.')
  if (typeof input.iconSizeBytes !== 'number' || input.iconSizeBytes <= 0 || input.iconSizeBytes > MAX_ICON_BYTES) {
    reasons.push(`G3 violation: icon.svg must be between 1 byte and ${MAX_ICON_BYTES} bytes.`)
  }

  let source: Format1MirrorEntry['source'] | null = null
  if (input.version) {
    if (!EXACT_SEMVER_RE.test(input.version.trim())) {
      reasons.push(`Version "${input.version}" must be exact semver without ^, ~, or range operators.`)
    } else {
      source = { type: 'npm', version: input.version.trim() }
    }
  } else if (input.gitSha) {
    if (!GIT_SHA40_RE.test(input.gitSha.trim())) {
      reasons.push(`Git commit "${input.gitSha}" must be a 40-char lowercase hexadecimal SHA.`)
    } else {
      source = { type: 'git', commit: input.gitSha.trim() }
    }
  } else {
    reasons.push('Either exact npm version or 40-char gitSha must be provided.')
  }

  if (reasons.length > 0 || !source) {
    return { ok: false, reasons }
  }

  return {
    ok: true,
    entry: {
      name: input.name.trim(),
      source,
      engines: { dsh: input.enginesDsh!.trim() },
      title: { en: input.titleEn!.trim(), ...(input.titleZhCn ? { 'zh-CN': input.titleZhCn.trim() } : {}) },
      description: {
        en: input.descriptionEn!.trim(),
        ...(input.descriptionZhCn ? { 'zh-CN': input.descriptionZhCn.trim() } : {}),
      },
      capabilities: Array.isArray(input.capabilities) ? input.capabilities : [],
    },
  }
}

export function assertSafePolicyPath(targetPath: string, rootDir: string): string {
  const realRoot = realpathSync(path.resolve(rootDir))
  const resolved = path.resolve(realRoot, targetPath)
  const realTarget = realpathSync(resolved)
  const rel = path.relative(realRoot, realTarget)
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`G7 path traversal blocked: "${targetPath}" escapes "${realRoot}"`)
  }
  return realTarget
}
