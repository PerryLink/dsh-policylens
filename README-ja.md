<div align="center">

# dsh-policylens

**DSH 向けエンタープライズ読み取り専用管理ポリシー制御面（Windows HKLM / macOS MDM / Linux `/etc`）：単調強化実行前ゲートとオフライン Format 1 イントラネットミラー生成**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` 対応 · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-enterprise-policy`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · **日本語** · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 主な特長

- **クロスプラットフォーム読み取り専用ポリシー読込**：Windows `HKLM\SOFTWARE\Policies\DeepSeekHarness`、macOS `/Library/Managed Preferences/ai.deepseek.harness.plist`、Linux `/etc/deepseek-harness/policy.json` に対応。
- **単調強化マージと実行前遮断**：ユーザー設定による企業ポリシー緩和を禁止し、`tools/pre-execute` で権限外ツール実行を遮断。
- **有効ポリシーの可視化**：`policy_explain_effective` で有効ポリシー・優先順位・遮断された緩和設定（`blockedRelaxations`）を説明。
- **オフライン Format 1 ミラー生成 CLI**：`dsh-mirror-index` が厳密 SemVer / 40 桁 Git SHA、`engines.dsh`、`locale/en.json`、`icon.svg <= 32 KiB`、ゼロ `postinstall` を検証し、`<= 128 MiB` の `index.json` を生成。

## クイックスタート

DSH プロファイルにプラグインを追加します。

```bash
dsh plugin --profile <name> add dsh-policylens
```

`policy_explain_effective` で有効ポリシーを確認するか、`dsh-mirror-index` でオフラインイントラネットミラーを構築できます。

## 組み込みツールと CLI

| エントリポイント | 種別 | 用途 |
| --- | --- | --- |
| `policy_explain_effective` | DSH 読み取り専用ツール | 統合された有効企業ポリシー、優先順位、`blockedRelaxations` を説明。 |
| `dsh-mirror-index` | CLI（`bin/dsh-mirror-index.mjs`） | ローカルプラグインを準拠検証し、オフライン Format 1 `index.json`（`<= 128 MiB`）を生成。 |

## 設定

| キー | 型 | 既定値 | 説明 |
| --- | --- | --- | --- |
| `enforceManagedPolicy` | `boolean` | `true` | 読み取り専用管理ポリシーの読込と単調強化マージを有効化。 |
| `failClosedOnMissingPolicy` | `boolean` | `false` | `true` の場合、システム経路に管理ポリシーが見つからなければ Fail-Closed で拒否。 |
| `maxSummaryBytes` | `number` | `8192` | モデルへ返す要約の最大バイト上限（G8）。 |

システム経路と詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## エコシステムとセキュリティ境界

- **厳格な読み取り専用制御面**：OS 管理ポリシーを読み取るのみで、レジストリや MDM ファイルを一切変更しません。
- **オフライン配布の衛生管理**：`dsh-mirror-index` が `postinstall` ゼロと厳密バージョン固定を強制し、閉域網の安全性を守ります。

## 開発とライセンス

```bash
pnpm run check
```

型チェック、ビルド、単体テスト、`G1–G8` ゲート、11 言語 README 同期チェックを実行します。詳細は [docs/MARKET-en.md](docs/MARKET-en.md) および [LICENSE](LICENSE) を参照してください。
