# dsh-policylens

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Enterprise read-only policy plane & offline Format 1 mirror builder
<!-- automd:compat -->

## Overview

`dsh-policylens` is an enterprise read-only policy control plane and offline mirror index builder for DeepSeek Harness. It reads OS-managed policy sources on Windows (GPO registry), macOS (MDM Profile), and Linux (`/etc`), merges user configuration under **monotonic tightening**, enforces Fail-Closed `tools/pre-execute` blocking, and ships the `dsh-mirror-index` CLI to build air-gapped Format 1 `index.json` mirrors.

## Quick Start

1. Install the plugin:

```bash
dsh plugin --profile <profile> add dsh-policylens
```

2. Mount `cordis.patch.yml` in your profile:

```yaml
plugins:
  - id: perrylink-enterprise-policy
    name: dsh-policylens
    config:
      enforceManagedPolicy: true
      failClosedOnMissingPolicy: false
      maxSummaryBytes: 8192
```

3. Run a quick read-only check in chat (for example: *"Call `policy_explain_effective` to show the active enterprise policy and any blocked user relaxations"*), or build an intranet Format 1 mirror index from your terminal:

```bash
node bin/dsh-mirror-index.mjs --repos ./repos --out index.json
```

> **Managed-policy note**: `failClosedOnMissingPolicy` defaults to `false` (pass-through when no OS-managed GPO / MDM / `/etc` policy file is present). Set it to `true` for strict enterprise enforcement.

## Core Capabilities

- **Cross-platform managed policy sources**: Reads Windows `HKLM\SOFTWARE\Policies\DeepSeekHarness`, macOS `/Library/Managed Preferences/ai.deepseek.harness.plist`, and Linux `/etc/deepseek-harness/policy.json`.
- **Monotonic tightening engine**: User overrides may only tighten policy (intersect allowlists, union denylists, raise read-only/approval flags, lower quotas); any attempted relaxation is blocked and recorded under `blockedRelaxations`.
- **Fail-Closed `tools/pre-execute` gate**: Blocks disabled tools, unauthorized outbound domains, and disallowed writes before execution.
- **Intranet Format 1 index builder (`dsh-mirror-index`)**: Validates exact SemVer or 40-char Git SHA, `engines.dsh`, `locale/en.json`, `icon.svg <= 32 KiB`, and zero `postinstall` scripts, emitting an offline Format 1 `index.json` (`<= 128 MiB`).

## How It Works

1. Loads the OS-managed read-only policy on startup and merges it monotonically with local user configuration, recording rejected relaxations.
2. Evaluates every tool call inside `tools/pre-execute` against the merged effective policy in Fail-Closed mode.
3. Exposes `policy_explain_effective` for live policy auditing and `dsh-mirror-index` for offline mirror generation.

## Commands, Tools & UI

This plugin registers 1 read-only tool and provides 1 CLI command:

| Entrypoint | Type | Purpose |
| :--- | :--- | :--- |
| `policy_explain_effective` | Read-only tool | Report merged effective policy, source precedence, and `blockedRelaxations` |
| `dsh-mirror-index` | CLI | Scan local plugin repositories and emit a compliant offline Format 1 `index.json` |

## Configuration

Key options: `enforceManagedPolicy` (default `true`), `failClosedOnMissingPolicy` (default `false`), and `maxSummaryBytes` (default `8192`).

See [Configuration & Tool Reference](docs/configuration.md) for managed paths and full details.

## Security Boundaries, Permissions & Known Limitations

- **Declared permissions**: `policy:managed-read`, `tools:pre-execute-gate`.
- **Zero plaintext secrets (G6)**: Policy summaries never store or echo credentials.
- **Path safety (G7)**: All file reads enforce `realpath` traversal validation.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Package manager**: `pnpm@11.28.5`

## Extensions & Advanced Usage

- **Strict enterprise Fail-Closed**: Set `failClosedOnMissingPolicy: true` on managed endpoints so missing policy files fail closed rather than falling back to permissive defaults.
- **Air-gapped market pipeline**: Run `dsh-sbom` before `dsh-mirror-index` to verify lockfile integrity and license compliance before publishing an intranet mirror.

## FAQ

**Can a local user disable an admin-enforced `readOnly` setting?**
No. Monotonic tightening rejects any local attempt to relax a managed policy and records it in `blockedRelaxations`.

**Why does `dsh-mirror-index` reject packages with `postinstall` scripts?**
Blocking lifecycle scripts prevents arbitrary code execution during plugin installation and avoids pnpm 11 ignored-build failures.

## Ecosystem & Interoperability

`dsh-policylens` is part of the [PerryLink](https://github.com/PerryLink) DeepSeek Harness plugin family alongside `dsh-sbom`, `dsh-iac`, and `dsh-ops-pilot`.

## Development & License

Run the full local verification suite (typecheck, tests, and G1–G8 static gate):

```bash
pnpm run check
```

Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
