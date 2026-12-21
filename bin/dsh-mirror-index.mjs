#!/usr/bin/env node
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from 'node:fs'
import path from 'node:path'

const EXACT_SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/
const MAX_ICON_BYTES = 32 * 1024
const MAX_INDEX_BYTES = 128 * 1024 * 1024

function parseArgs(argv) {
  const args = { reposDir: '', outFile: '' }
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--repos' && argv[i + 1]) args.reposDir = argv[++i]
    else if (argv[i] === '--out' && argv[i + 1]) args.outFile = argv[++i]
  }
  return args
}

function scanRepo(repoDir) {
  const pkgPath = path.join(repoDir, 'package.json')
  if (!existsSync(pkgPath)) return { ok: false, reason: 'missing package.json' }
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
  if (!pkg.name || !EXACT_SEMVER.test(String(pkg.version ?? ''))) {
    return { ok: false, reason: `${pkg.name ?? repoDir}: version must be exact semver` }
  }
  if (!pkg.engines?.dsh) return { ok: false, reason: `${pkg.name}: missing engines.dsh` }
  if (pkg.scripts?.postinstall || pkg.scripts?.install) {
    return { ok: false, reason: `${pkg.name}: forbidden postinstall/install lifecycle script` }
  }
  const enLocalePath = path.join(repoDir, 'locale', 'en.json')
  if (!existsSync(enLocalePath)) return { ok: false, reason: `${pkg.name}: missing locale/en.json` }
  const enLocale = JSON.parse(readFileSync(enLocalePath, 'utf8'))
  const zhLocalePath = path.join(repoDir, 'locale', 'zh-CN.json')
  const zhLocale = existsSync(zhLocalePath) ? JSON.parse(readFileSync(zhLocalePath, 'utf8')) : null

  const iconPath = path.join(repoDir, pkg.icon ?? 'icon.svg')
  if (!existsSync(iconPath) || statSync(iconPath).size > MAX_ICON_BYTES) {
    return { ok: false, reason: `${pkg.name}: missing or oversized icon.svg (>32 KiB)` }
  }

  return {
    ok: true,
    entry: {
      name: pkg.name,
      version: pkg.version,
      engines: { dsh: pkg.engines.dsh, node: pkg.engines.node },
      title: { en: enLocale.name ?? pkg.name, ...(zhLocale?.name ? { 'zh-CN': zhLocale.name } : {}) },
      description: {
        en: enLocale.description ?? pkg.description ?? '',
        ...(zhLocale?.description ? { 'zh-CN': zhLocale.description } : {}),
      },
      manifestVersion: pkg.dsh?.manifestVersion ?? 1,
      capabilities: Array.isArray(pkg.dsh?.capabilities) ? pkg.dsh.capabilities : [],
    },
  }
}

const { reposDir, outFile } = parseArgs(process.argv.slice(2))
if (!reposDir) {
  console.error('Usage: dsh-mirror-index --repos <dir> [--out <index.json>]')
  process.exit(2)
}

const resolvedRepos = path.resolve(reposDir)
const plugins = []
const rejected = []

for (const dirent of readdirSync(resolvedRepos, { withFileTypes: true })) {
  if (!dirent.isDirectory()) continue
  const result = scanRepo(path.join(resolvedRepos, dirent.name))
  if (result.ok) plugins.push(result.entry)
  else rejected.push({ dir: dirent.name, reason: result.reason })
}

const doc = {
  format: 1,
  generatedAt: new Date().toISOString(),
  plugins,
  rejected,
}
const serialized = JSON.stringify(doc, null, 2)
if (Buffer.byteLength(serialized, 'utf8') > MAX_INDEX_BYTES) {
  console.error('Generated Format 1 index exceeds 128 MiB limit')
  process.exit(1)
}

if (outFile) {
  writeFileSync(path.resolve(outFile), serialized, 'utf8')
  console.log(`Wrote Format 1 mirror index (${plugins.length} accepted, ${rejected.length} rejected) to ${outFile}`)
} else {
  process.stdout.write(`${serialized}\n`)
}
