# dsh-policylens 市场实拍分镜草案（1440×900）

> 遵循零占位图红线：本文件仅用于规划实拍素材，在真实 `1440×900` 脱敏 PNG 落盘前，不在 11 语 README 中嵌入 `<img>` 标签。

## 计划拍摄 3 图清单（目标目录：`C:\dshcap\dsh-policylens\`）

1. **`01-effective-policy-explain.png`（主图：生效策略与单调收紧解释）**
   - 场景：调用 `policy_explain_effective`，展示合并后的生效策略、来源优先级（HKLM/MDM/`/etc` > 用户配置）以及 `blockedRelaxations` 被拦放宽项列表。
   - 脱敏检查：使用合成企业策略样例，不含真实组织域名或员工账号。
2. **`02-pre-execute-block.png`（越权调用拦截视图）**
   - 场景：展示受托管策略禁止的工具在 `tools/pre-execute` 阶段被明确阻断并给出合规提示。
   - 脱敏检查：隐藏真实路径用户名与内网主机名。
3. **`03-mirror-index-cli.png`（离线内网镜像索引生成）**
   - 场景：展示 `dsh-mirror-index` 校验 `engines.dsh`、`icon.svg <= 32 KiB`、零 `postinstall` 并输出 Format 1 `index.json` 的终端结果。
   - 脱敏检查：仅使用合成演示插件目录路径。

## 本机采集与验收备忘

- 输出目录：`C:\dshcap\dsh-policylens\`，分辨率固定 `1440×900` PNG。
- 实拍并人工核验无敏感信息后，再统一回填至仓库 `docs/assets/` 及 11 语 README。
