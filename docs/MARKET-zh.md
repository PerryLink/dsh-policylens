# dsh-policylens — 企业策略管控与内网镜像源

## 为什么需要它

企业终端部署 DSH 时，单靠用户本机配置难以统一落实工具准入与外联边界，且离线/内网环境缺少规范的插件镜像索引生成工具。`dsh-policylens` 以只读方式读取 Windows 注册表（HKLM）、macOS MDM 与 Linux `/etc` 托管策略，强制执行单调收紧并在工具调用前拦截越权行为，同时内置离线 Format 1 内网插件镜像索引生成器 `dsh-mirror-index`。

## 核心能力

- **跨平台只读托管策略加载**：统一读取 `HKLM\SOFTWARE\Policies\DeepSeekHarness`（Windows）、`/Library/Managed Preferences/ai.deepseek.harness.plist`（macOS）与 `/etc/deepseek-harness/policy.json`（Linux）。
- **单调收紧合并与执行前拦截**：合并托管策略与用户配置时只允许收紧不允许放宽，通过 `tools/pre-execute` 拦截越权调用，并用 `policy_explain_effective` 透明解释生效策略及被拦截的用户放宽项（`blockedRelaxations`）。
- **离线 Format 1 内网镜像生成器（`dsh-mirror-index`）**：扫描本地插件仓库，核验精确 SemVer 或 40 位 Git SHA、`engines.dsh`、`locale/en.json`、`icon.svg <= 32 KiB` 及零 `postinstall`，生成严格 `<= 128 MiB` 的 Format 1 `index.json`。

## 安全与边界

- **只读控制面**：仅读取系统级策略并输出解释摘要，不修改注册表或系统托管文件；可选 `failClosedOnMissingPolicy: true` 在缺失策略时默认拒绝放行。
- **有界摘要输出**：受 `maxSummaryBytes`（默认 `8192` 字节）约束（G8）。
- **兼容范围**：适配 Digital Staff Hub (DSH) `0.3.x / 0.4.x` 与 Node `^24.22.3 || >=26.13.1`。

## 快速安装

```bash
dsh plugin --profile <name> add dsh-policylens
```

更多配置细节见 [docs/configuration.md](configuration.md)。
