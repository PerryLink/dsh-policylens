# dsh-policylens

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 企业级只读托管策略管控面与内网 Format 1 镜像源生成工具
<!-- /automd:compat -->

## 简介

`dsh-policylens`是面向企业托管环境的 DeepSeek Harness 只读策略管控与离线镜像索引插件。插件自动读取 Windows GPO 注册表、macOS MDM Profile 与 Linux `/etc` 托管策略，执行**单调收紧（Monotonic Tightening）**合并并在 `tools/pre-execute` 层 Fail-Closed 拦截越权调用，同时附带 `dsh-mirror-index` CLI 用于生成内网离线 Format 1 插件镜像 `index.json`。

## 快速上手

1. 安装插件：

```bash
dsh plugin --profile <profile> add dsh-policylens
```

2. 在 Profile 中挂载 `cordis.patch.yml`：

```yaml
plugins:
  - id: perrylink-enterprise-policy
    name: dsh-policylens
    config:
      enforceManagedPolicy: true
      failClosedOnMissingPolicy: false
      maxSummaryBytes: 8192
```

3. 在对话中发一条只读验活指令（例如：“调用 `policy_explain_effective` 查看当前生效的企业策略与被拦截的用户放宽项”）；如需离线生成内网 Format 1 插件索引，在终端运行：

```bash
node bin/dsh-mirror-index.mjs --repos ./repos --out index.json
```

> **策略文件提示**：默认 `failClosedOnMissingPolicy: false`，当本机未部署 GPO / MDM / `/etc` 托管策略文件时仅做透传；生产强制管控场景请将其设为 `true`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **跨平台只读托管策略源**：自动解析 Windows `HKLM\SOFTWARE\Policies\DeepSeekHarness`、macOS `/Library/Managed Preferences/ai.deepseek.harness.plist` 与 Linux `/etc/deepseek-harness/policy.json`。
- **单调收紧合并引擎**：用户本地配置仅允许进一步收紧（域名/插件白名单取交集、黑名单取并集、只读与审批开关只能向上开启、配额上限只能调低），所有放宽尝试均被拦截并记录在 `blockedRelaxations`。
- **Fail-Closed 工具门禁**：在 `tools/pre-execute` 钩子中阻断被禁工具、未授权外联域名与违规写操作。
- **内网 Format 1 镜像索引器（`dsh-mirror-index`）**：校验精确 SemVer 或 40 位 Git SHA、`engines.dsh`、`locale/en.json`、`icon.svg <= 32 KiB` 及零 `postinstall`，生成离线 Format 1 `index.json`（严格 `<= 128 MiB`）。

## 工作原理

1. 启动时按系统托管路径加载只读企业策略，并与用户本地配置执行单调收紧合并，记录所有被拒绝的放宽项。
2. 每次工具执行前，`tools/pre-execute` 钩子核对合并后的策略并按 Fail-Closed 拦截违规调用。
3. 管理员可通过 `policy_explain_effective` 审计生效策略，或通过 `dsh-mirror-index` 离线构建企业内网插件市场索引。

## 命令、工具与界面

插件注册 1 个只读工具并提供 1 个 CLI 命令：

| 入口 | 类型 | 用途 |
| :--- | :--- | :--- |
| `policy_explain_effective` | 只读工具 | 输出合并后的生效企业策略、来源优先级与 `blockedRelaxations` |
| `dsh-mirror-index` | CLI | 扫描本地插件仓库并生成合规的离线 Format 1 `index.json` |

## 配置

常用配置项：`enforceManagedPolicy`（默认 `true`）、`failClosedOnMissingPolicy`（默认 `false`）、`maxSummaryBytes`（默认 `8192`）。

完整配置、托管路径与 CLI 说明见 [配置与工具参考](docs/configuration.md)。

## 安全边界、权限与已知限制

- **声明权限**：`policy:managed-read`、`tools:pre-execute-gate`。
- **零明文凭据（G6）**：策略摘要仅输出规则与拦截记录，不存储也不回显任何密钥。
- **路径安全（G7）**：全部策略与仓库路径读取均经 `realpath` 防目录穿越校验。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.28.5`

## 扩展与进阶

- **强制托管环境 Fail-Closed**：在金融或政企内网终端可将 `failClosedOnMissingPolicy` 设为 `true`，确保缺失托管策略文件时自动阻断非授权工具执行。
- **配合供应链门禁构建内网市场**：先由 `dsh-sbom` 扫描锁文件与许可证合规性，再由 `dsh-mirror-index` 打包发布内网 Format 1 镜像。

## FAQ

**用户能否在自己的本地配置文件里关闭管理员下发的 `readOnly`？**
不能。单调收紧引擎会忽略任何放宽托管策略的本地项，并在 `policy_explain_effective` 的 `blockedRelaxations` 字段中显式记录。

**`dsh-mirror-index` 为什么要求每个插件没有 `postinstall`？**
避免插件安装阶段执行任意脚本，同时防止触发 pnpm 11 的构建脚本阻断。

## 生态与互操作

`dsh-policylens` 属于 [PerryLink](https://github.com/PerryLink) 维护的 DeepSeek Harness 插件家族，与 `dsh-sbom`、`dsh-iac`、`dsh-ops-pilot` 共同面向企业治理与离线内网部署场景。

## 开发与许可证

本地全量验证（类型检查、单元测试与 G1–G8 静态门禁）：

```bash
pnpm run check
```

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
