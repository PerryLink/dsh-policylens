# dsh-policylens

PerryLink DSH 企业级只读策略管控面与内网离线 Format 1 镜像源生成工具（`row.id: perrylink-enterprise-policy`）。

## 能力边界与核心特性

- **只读企业托管策略源**：自动解析 Windows 注册表策略路径（`HKLM\SOFTWARE\Policies\DeepSeekHarness`）、macOS MDM Profile（`/Library/Managed Preferences/ai.deepseek.harness.plist`）与 Linux `/etc/deepseek-harness/policy.json`。
- **单调收紧（Monotonic Tightening）**：用户本地配置只能进一步收紧（域名/插件白名单取交集、黑名单取并集、只读与审批开关只能向上开启、配额上限只能调低），任何试图放宽托管策略的配置都会被自动拦截并记录在 `blockedRelaxations` 中。
- **内网 Format 1 镜像索引生成器（`dsh-mirror-index`）**：扫描本地插件仓库，校验精确 SemVer 或 40 位 Git SHA、`engines.dsh`、`locale/en.json`、`icon.svg <= 32 KiB` 及零 `postinstall`，生成离线可用的 Format 1 `index.json`（严格 `<= 128 MiB`）。

## 安全模型（G1–G8）

- **G5 三层防绕过**：仅暴露 1 个只读解释工具 `policy_explain_effective`，并通过 `tools/pre-execute` 钩子对被禁工具、未授权外联域名和写操作实施 Fail-Closed 拦截。
- **G6 零明文凭证**：策略摘要仅输出规则与拦截记录，不存储或回显任何密钥。
- **G7 Windows 一等公民**：路径读取采用 `realpath` 防穿越校验，严禁 `new URL(..., import.meta.url).pathname`。
- **G8 上下文预算**：单插件仅注册 1 个工具，返回摘要严格限制在 `<= 8 KB`。

## 工具清单

| 工具名 | 权限 | 说明 |
| :--- | :---: | :--- |
| `policy_explain_effective` | 只读 | 输出当前生效的合并企业策略、策略来源优先级及被拦截的用户放宽项 |

## 快速开始

```bash
pnpm run check
node bin/dsh-mirror-index.mjs --repos D:\DSHproject\repos --out index.json
```
