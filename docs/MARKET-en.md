# dsh-policylens — Enterprise Policy & Intranet Mirror

## Why It Matters

Deploying DSH across managed enterprise endpoints requires consistent tool governance that local user settings cannot weaken, alongside an offline way to build compliant intranet plugin indexes. `dsh-policylens` reads OS-managed policies read-only across Windows HKLM, macOS MDM, and Linux `/etc`, enforces monotonic tightening before tool execution, and ships the offline Format 1 mirror generator `dsh-mirror-index`.

## Key Capabilities

- **Cross-Platform Read-Only Managed Policy**: Loads `HKLM\SOFTWARE\Policies\DeepSeekHarness` (Windows), `/Library/Managed Preferences/ai.deepseek.harness.plist` (macOS), and `/etc/deepseek-harness/policy.json` (Linux).
- **Monotonic Tightening & Pre-Execute Gate**: Merges managed and user policies monotonically so user settings can never relax enterprise controls, and exposes `policy_explain_effective` to report effective rules and `blockedRelaxations`.
- **Offline Format 1 Intranet Mirror CLI (`dsh-mirror-index`)**: Scans local plugin repos, verifies exact SemVer or 40-char Git SHA, `engines.dsh`, `locale/en.json`, `icon.svg <= 32 KiB`, and zero `postinstall`, and emits Format 1 `index.json` (`<= 128 MiB`).

## Security Boundary

- **Read-Only Control Plane**: Never writes to system policy stores; supports `failClosedOnMissingPolicy: true` for strict deny-by-default environments.
- **Bounded Output Budget**: Caps model-facing summaries at `maxSummaryBytes` (default `8192` bytes, G8).
- **Compatibility**: Built for Digital Staff Hub (DSH) `0.3.x / 0.4.x` and Node `^24.22.3 || >=26.13.1`.

## Quick Install

```bash
dsh plugin --profile <name> add dsh-policylens
```

See [docs/configuration.md](configuration.md) for full configuration details.
