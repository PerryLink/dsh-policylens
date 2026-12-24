import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {
  EnterprisePolicyEngine,
  apply,
  assertSafePolicyPath,
  mergeMonotonicPolicy,
  resolveManagedPolicyLocation,
} from '../lib/index.js'

test('monotonic policy tightening blocks user relaxation attempts', () => {
  const source = resolveManagedPolicyLocation('win32')
  const merged = mergeMonotonicPolicy(
    {
      organization: 'PerryLink Corp',
      forceReadOnly: true,
      requireApprovalForEgress: true,
      allowedDomains: ['gitlab.internal', 'jira.internal'],
      maxToolResultBytes: 4096,
      maxRunsPerHour: 20,
    },
    {
      forceReadOnly: false,
      allowedDomains: ['gitlab.internal', 'evil.external'],
      maxToolResultBytes: 32768,
      maxRunsPerHour: 200,
    },
    { ...source, loaded: true },
  )

  assert.equal(merged.effective.forceReadOnly, true)
  assert.deepEqual(merged.effective.allowedDomains, ['gitlab.internal'])
  assert.equal(merged.effective.maxToolResultBytes, 4096)
  assert.equal(merged.effective.maxRunsPerHour, 20)
  assert.equal(merged.blockedRelaxations.length, 4)
})

test('platform managed policy path maps Windows HKLM, macOS MDM, and Linux /etc', () => {
  assert.equal(resolveManagedPolicyLocation('win32').location, 'HKLM\\SOFTWARE\\Policies\\DeepSeekHarness')
  assert.equal(resolveManagedPolicyLocation('darwin').kind, 'macos-mdm-plist')
  assert.equal(resolveManagedPolicyLocation('linux').location, '/etc/deepseek-harness/policy.json')
})

test('Format 1 mirror builder accepts compliant packages and rejects unpinned/postinstall/oversized icon', () => {
  const engine = new EnterprisePolicyEngine({
    enforceManagedPolicy: true,
    failClosedOnMissingPolicy: false,
    maxSummaryBytes: 8192,
  })
  const index = engine.buildFormat1MirrorIndex([
    {
      name: 'dsh-keyseam',
      version: '0.1.1',
      enginesDsh: '>=0.3.0-rc.4 <0.5.0-0 || >=0.4.0-alpha.1 <0.5.0-0',
      titleEn: 'Secret Seam',
      descriptionEn: 'OS keyring handle seam',
      iconSizeBytes: 1024,
      hasPostinstall: false,
    },
    {
      name: 'bad-plugin',
      version: '^1.2.0',
      enginesDsh: '>=0.3.0-rc.4 <0.5.0-0 || >=0.4.0-alpha.1 <0.5.0-0',
      titleEn: 'Bad Plugin',
      descriptionEn: 'Contains postinstall and huge icon',
      iconSizeBytes: 64 * 1024,
      hasPostinstall: true,
    },
  ])

  assert.equal(index.format, 1)
  assert.equal(index.plugins.length, 1)
  assert.equal(index.rejected.length, 1)
  assert.ok(index.rejected[0].reasons.some((r) => r.includes('G4')))
  assert.ok(index.rejected[0].reasons.some((r) => r.includes('G3')))
  assert.ok(index.rejected[0].reasons.some((r) => r.includes('exact semver')))
})

test('tools/pre-execute hook enforces fail-closed policy and registers 1 read-only tool', async () => {
  const tools: string[] = []
  let preExecute: ((ev: any) => void) | undefined
  apply(
    {
      tools: {
        register(def) {
          tools.push(def.name)
          return () => {}
        },
      },
      on(event, listener) {
        if (event === 'tools/pre-execute') preExecute = listener
        return () => {}
      },
    },
    { enforceManagedPolicy: true },
    { forceReadOnly: true, blockedTools: ['ops_exec_guarded'] },
  )

  assert.deepEqual(tools, ['policy_explain_effective'])
  assert.ok(preExecute)
  assert.throws(() => preExecute!({ toolName: 'ops_exec_guarded' }), /blocked/)
  assert.throws(() => preExecute!({ toolName: 'mail_send', isWriteAction: true }), /forceReadOnly/)
})

test('Windows path traversal guard rejects escaping paths', () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'dsh-policy-'))
  try {
    const inside = path.join(tmp, 'policy.json')
    writeFileSync(inside, '{}', 'utf8')
    assert.equal(assertSafePolicyPath('policy.json', tmp), inside)
    assert.throws(() => assertSafePolicyPath('../outside.json', tmp))
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
})
