import test from 'node:test'
import assert from 'node:assert/strict'
import { apply } from '../lib/index.js'

test('policy_explain_effective returns structured setupHint when managedPolicyPath is unset', async () => {
  const registered: Array<{ name: string; execute: (args: Record<string, unknown>) => Promise<any> }> = []

  apply({
    tools: {
      register: (def) => {
        registered.push(def)
        return () => {}
      },
    },
  })

  const tool = registered.find((t) => t.name === 'policy_explain_effective')
  assert.ok(tool, 'policy_explain_effective should be registered')

  const result = await tool.execute({})
  assert.equal(result.ok, true)
  assert.equal(result.setupHint?.code, 'E_POLICY_NO_MANAGED_SOURCE')
  assert.match(result.setupHint?.nextAction ?? '', /managedPolicyPath/)
})
