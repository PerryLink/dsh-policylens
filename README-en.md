<div align="center">

# dsh-policylens

**Enterprise read-only managed policy control plane for DSH (Windows HKLM / macOS MDM / Linux `/etc`): monotonic tightening pre-execute enforcement and offline Format 1 intranet mirror index generator**

> Built for Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-enterprise-policy`

[简体中文](README.md) · **English** · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Highlights

- **Cross-Platform Read-Only Managed Policy**: Reads Windows `HKLM\SOFTWARE\Policies\DeepSeekHarness`, macOS `/Library/Managed Preferences/ai.deepseek.harness.plist`, and Linux `/etc/deepseek-harness/policy.json`.
- **Monotonic Tightening & Pre-Execute Gate**: Merges managed and user policies monotonically so local settings can never relax enterprise controls, enforcing blocks at `tools/pre-execute`.
- **Effective Policy Transparency**: `policy_explain_effective` reports the active merged policy, source precedence, and `blockedRelaxations`.
- **Offline Format 1 Intranet Mirror CLI**: Ships `dsh-mirror-index` to verify exact SemVer or 40-char Git SHA, `engines.dsh`, `locale/en.json`, `icon.svg <= 32 KiB`, and zero `postinstall`, emitting Format 1 `index.json` (`<= 128 MiB`).

## Quick Start

Install the plugin into your DSH profile:

```bash
dsh plugin --profile <name> add dsh-policylens
```

Call `policy_explain_effective` to inspect active managed policies, or run `dsh-mirror-index` to build an offline intranet plugin mirror.

## Built-in Tools & CLI

| Entrypoint | Type | Purpose |
| --- | --- | --- |
| `policy_explain_effective` | DSH read-only tool | Explain the effective merged enterprise policy, source precedence, and `blockedRelaxations`. |
| `dsh-mirror-index` | CLI (`bin/dsh-mirror-index.mjs`) | Scan local plugin repos with compliance checks and emit an offline Format 1 `index.json` (`<= 128 MiB`). |

## Configuration

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `enforceManagedPolicy` | `boolean` | `true` | Enable read-only managed policy loading and monotonic tightening merge. |
| `failClosedOnMissingPolicy` | `boolean` | `false` | When `true`, deny execution Fail-Closed if no managed policy file is found at system paths. |
| `maxSummaryBytes` | `number` | `8192` | Maximum byte budget for tool summaries returned to the model (G8). |

See [docs/configuration.md](docs/configuration.md) for system paths and full details.

## Ecosystem & Security Boundary

- **Strict Read-Only Control Plane**: Reads OS-managed policies and enforces `tools/pre-execute` gates without modifying system registry or MDM files.
- **Intranet Distribution Hygiene**: `dsh-mirror-index` enforces zero `postinstall` scripts and strict version pinning for air-gapped enterprise environments.

## Development & License

```bash
pnpm run check
```

Runs typecheck, build, unit tests, `G1–G8` gates, and 11-language README sync checks. See [docs/MARKET-en.md](docs/MARKET-en.md) and [LICENSE](LICENSE).
