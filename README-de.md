<div align="center">

# dsh-policylens

**Schreibgeschützte Enterprise-Steuerungsebene für verwaltete Richtlinien in DSH (Windows HKLM / macOS MDM / Linux `/etc`): monotone Verschärfung vor Ausführung und Offline-Format-1-Intranet-Mirror-Generator**

> Entwickelt für Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-enterprise-policy`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · **Deutsch** · [Русский](README-ru.md)

</div>

## Highlights

- **Plattformübergreifende Nur-Lese-Richtlinien**: Liest Windows `HKLM\SOFTWARE\Policies\DeepSeekHarness`, macOS `/Library/Managed Preferences/ai.deepseek.harness.plist` und Linux `/etc/deepseek-harness/policy.json`.
- **Monotone Verschärfung & Pre-Execute-Gate**: Führt verwaltete und lokale Richtlinien monoton zusammen, sodass Nutzer keine Unternehmensvorgaben lockern können, und blockiert Aufrufe in `tools/pre-execute`.
- **Transparenz der wirksamen Richtlinie**: `policy_explain_effective` zeigt die effektive Richtlinie, Quellenrangfolge und `blockedRelaxations`.
- **Offline-Format-1-Intranet-Mirror-CLI**: `dsh-mirror-index` prüft exaktes SemVer oder 40-Zeichen-Git-SHA, `engines.dsh`, `locale/en.json`, `icon.svg <= 32 KiB` und null `postinstall` und erzeugt `index.json` (`<= 128 MiB`).

## Schnellstart

Installiere das Plugin in deinem DSH-Profil:

```bash
dsh plugin --profile <name> add dsh-policylens
```

Rufe `policy_explain_effective` zur Prüfung wirksamer Richtlinien auf oder nutze `dsh-mirror-index` für einen Offline-Intranet-Spiegel.

## Integrierte Werkzeuge & CLI

| Einstiegspunkt | Typ | Zweck |
| --- | --- | --- |
| `policy_explain_effective` | DSH-Nur-Lese-Werkzeug | Wirksame zusammengeführte Unternehmensrichtlinie, Quellenrangfolge und `blockedRelaxations` erläutern. |
| `dsh-mirror-index` | CLI (`bin/dsh-mirror-index.mjs`) | Lokale Plugin-Repos prüfen und ein Offline-Format-1-`index.json` (`<= 128 MiB`) erzeugen. |

## Konfiguration

| Schlüssel | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `enforceManagedPolicy` | `boolean` | `true` | Aktiviert schreibgeschütztes Laden verwalteter Richtlinien und monotone Verschärfung. |
| `failClosedOnMissingPolicy` | `boolean` | `false` | Bei `true` wird Fail-Closed blockiert, wenn keine verwaltete Richtliniendatei vorliegt. |
| `maxSummaryBytes` | `number` | `8192` | Maximales Byte-Budget für an das Modell zurückgegebene Zusammenfassungen (G8). |

Systempfade und Details findest du in [docs/configuration.md](docs/configuration.md).

## Ökosystem & Sicherheitsgrenze

- **Strikte Nur-Lese-Steuerungsebene**: Liest nur OS-verwaltete Richtlinien und ändert weder Registry noch MDM-Dateien.
- **Intranet-Distributionshygiene**: `dsh-mirror-index` erzwingt null `postinstall`-Skripte und exaktes Pinning für abgeschottete Netze.

## Entwicklung & Lizenz

```bash
pnpm run check
```

Führt Typecheck, Build, Unit-Tests, `G1–G8`-Gates und die 11-sprachige README-Synchronitätsprüfung aus. Siehe [docs/MARKET-en.md](docs/MARKET-en.md) und [LICENSE](LICENSE).
