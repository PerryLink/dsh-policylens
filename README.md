<div align="center">

# dsh-policylens

**面向 DSH 的企业只读托管策略控制面（Windows HKLM / macOS MDM / Linux `/etc`）：单调收紧执行前拦截与离线 Format 1 内网镜像索引生成**

> 适配 Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-enterprise-policy`

**简体中文** · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 核心特性

- **跨平台只读托管策略加载**：统一读取 Windows `HKLM\SOFTWARE\Policies\DeepSeekHarness`、macOS `/Library/Managed Preferences/ai.deepseek.harness.plist` 与 Linux `/etc/deepseek-harness/policy.json`。
- **单调收紧与执行前拦截**：合并托管策略与用户配置时严格单调收紧，用户无法放宽企业控制项，并在 `tools/pre-execute` 拦截越权工具调用。
- **策略生效透明度**：通过 `policy_explain_effective` 输出当前生效策略、来源优先级与被拦截的用户放宽项（`blockedRelaxations`）。
- **离线 Format 1 内网镜像索引 CLI**：内置 `dsh-mirror-index`，校验精确 SemVer / 40 位 Git SHA、`engines.dsh`、`locale/en.json`、`icon.svg <= 32 KiB` 及零 `postinstall`，生成严格 `<= 128 MiB` 的 Format 1 `index.json`。

## 快速开始

将插件安装到你的 DSH Profile：

```bash
dsh plugin --profile <name> add dsh-policylens
```

安装后即可调用 `policy_explain_effective` 查看生效企业策略，或运行 `dsh-mirror-index` 构建离线内网插件镜像索引。

## 内置工具与 CLI

| 入口 | 类型 | 用途 |
| --- | --- | --- |
| `policy_explain_effective` | DSH 只读工具 | 解释当前生效的合并企业策略、来源优先级与被拦截的用户放宽项（`blockedRelaxations`）。 |
| `dsh-mirror-index` | CLI（`bin/dsh-mirror-index.mjs`） | 扫描本地插件仓库并做合规预检，离线生成 Format 1 内网镜像 `index.json`（`<= 128 MiB`）。 |

## 配置说明

| 键 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `enforceManagedPolicy` | `boolean` | `true` | 启用只读托管策略加载与单调收紧合并。 |
| `failClosedOnMissingPolicy` | `boolean` | `false` | 设为 `true` 时，若系统路径未发现托管策略文件则按 Fail-Closed 拒绝放行。 |
| `maxSummaryBytes` | `number` | `8192` | 单次工具返回给模型的摘要最大字节预算（G8）。 |

完整系统路径与配置细节见 [docs/configuration.md](docs/configuration.md)。

## 生态集成与安全边界

- **严格只读控制面**：仅读取系统级策略并实施执行前拦截，永不写回注册表或托管配置文件。
- **离线内网分发合规**：`dsh-mirror-index` 强制零 `postinstall` 与版本锁定校验，保障企业离线环境供应链安全。

## 开发与许可

```bash
pnpm run check
```

运行类型检查、构建、单元测试、`G1–G8` 安全门禁及 11 语 README 同步校验。市场介绍见 [docs/MARKET-zh.md](docs/MARKET-zh.md)，许可条款见 [LICENSE](LICENSE)。
