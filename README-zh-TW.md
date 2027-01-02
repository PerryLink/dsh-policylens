<div align="center">

# dsh-policylens

**面向 DSH 的企業唯讀託管原則控制面（Windows HKLM / macOS MDM / Linux `/etc`）：單調收緊執行前攔截與離線 Format 1 內網鏡像索引產生**

> 適配 Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-enterprise-policy`

[简体中文](README.md) · [English](README-en.md) · **繁體中文** · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 核心特性

- **跨平台唯讀託管原則載入**：統一讀取 Windows `HKLM\SOFTWARE\Policies\DeepSeekHarness`、macOS `/Library/Managed Preferences/ai.deepseek.harness.plist` 與 Linux `/etc/deepseek-harness/policy.json`。
- **單調收緊與執行前攔截**：合併託管原則與使用者設定時嚴格單調收緊，使用者無法放寬企業控制項，並於 `tools/pre-execute` 攔截越權呼叫。
- **原則生效透明度**：透過 `policy_explain_effective` 輸出目前生效原則、來源優先級與被攔截的使用者放寬項（`blockedRelaxations`）。
- **離線 Format 1 內網鏡像索引 CLI**：內建 `dsh-mirror-index`，檢核精確 SemVer / 40 位 Git SHA、`engines.dsh`、`locale/en.json`、`icon.svg <= 32 KiB` 及零 `postinstall`，產生嚴格 `<= 128 MiB` 的 Format 1 `index.json`。

## 快速開始

將外掛安裝到你的 DSH Profile：

```bash
dsh plugin --profile <name> add dsh-policylens
```

安裝後即可呼叫 `policy_explain_effective` 檢視生效企業原則，或執行 `dsh-mirror-index` 建置離線內網外掛鏡像索引。

## 內建工具與 CLI

| 入口 | 類型 | 用途 |
| --- | --- | --- |
| `policy_explain_effective` | DSH 唯讀工具 | 解釋目前生效的合併企業原則、來源優先級與被攔截的使用者放寬項（`blockedRelaxations`）。 |
| `dsh-mirror-index` | CLI（`bin/dsh-mirror-index.mjs`） | 掃描本機外掛儲存庫並進行合規預檢，離線產生 Format 1 內網鏡像 `index.json`（`<= 128 MiB`）。 |

## 配置說明

| 鍵 | 類型 | 預設值 | 說明 |
| --- | --- | --- | --- |
| `enforceManagedPolicy` | `boolean` | `true` | 啟用唯讀託管原則載入與單調收緊合併。 |
| `failClosedOnMissingPolicy` | `boolean` | `false` | 設為 `true` 時，若系統路徑未發現託管原則檔則依 Fail-Closed 拒絕放行。 |
| `maxSummaryBytes` | `number` | `8192` | 單次工具回傳給模型的摘要最大位元組預算（G8）。 |

完整系統路徑與設定細節見 [docs/configuration.md](docs/configuration.md)。

## 生態整合與安全邊界

- **嚴格唯讀控制面**：僅讀取系統級原則並實施執行前攔截，絕不寫回登錄檔或託管設定檔。
- **離線內網分發合規**：`dsh-mirror-index` 強制零 `postinstall` 與版本鎖定檢核，保障企業離線環境供應鏈安全。

## 開發與授權

```bash
pnpm run check
```

執行型別檢查、建置、單元測試、`G1–G8` 安全門禁及 11 語 README 同步檢核。市場介紹見 [docs/MARKET-zh.md](docs/MARKET-zh.md)，授權條款見 [LICENSE](LICENSE)。
