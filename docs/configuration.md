# dsh-policylens 配置与工具参考

本文件收录 `dsh-policylens`（Cordis Row ID：`perrylink-enterprise-policy`）的完整配置项、托管策略来源、工具与 CLI 参考。

## 插件配置（`cordis.patch.yml`）

```yaml
plugins:
  - id: perrylink-enterprise-policy
    name: dsh-policylens
    config:
      enforceManagedPolicy: true
      failClosedOnMissingPolicy: false
      maxSummaryBytes: 8192
```

| 键名 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `enforceManagedPolicy` | `boolean` | `true` | 启用只读托管策略加载与单调收紧合并。 |
| `failClosedOnMissingPolicy` | `boolean` | `false` | 设为 `true` 时，若系统路径未发现托管策略文件则按 Fail-Closed 拒绝放行。 |
| `maxSummaryBytes` | `number` | `8192` | 单次工具返回摘要的最大字节数上限（G8）。 |

## 托管策略系统路径

- **Windows**：`HKLM\SOFTWARE\Policies\DeepSeekHarness`
- **macOS**：`/Library/Managed Preferences/ai.deepseek.harness.plist`
- **Linux**：`/etc/deepseek-harness/policy.json`

## 工具与 CLI 清单

| 入口 | 类型 | 说明 |
| :--- | :--- | :--- |
| `policy_explain_effective` | DSH 只读工具 | 输出当前生效的合并企业策略、策略来源优先级及被拦截的用户放宽项（`blockedRelaxations`）。 |
| `dsh-mirror-index` | CLI（`bin/dsh-mirror-index.mjs`） | 扫描本地插件仓库，校验精确 SemVer 或 40 位 Git SHA、`engines.dsh`、`locale/en.json`、`icon.svg <= 32 KiB` 及零 `postinstall`，生成离线 Format 1 `index.json`（严格 `<= 128 MiB`）。 |
