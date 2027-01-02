<div align="center">

# dsh-policylens

**Корпоративная read-only плоскость управления политиками для DSH (Windows HKLM / macOS MDM / Linux `/etc`): монотонное ужесточение перед выполнением и офлайн-генератор интранет-зеркала Format 1**

> Создано для Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-enterprise-policy`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · **Русский**

</div>

## Основные возможности

- **Кроссплатформенное read-only чтение политик**: Читает Windows `HKLM\SOFTWARE\Policies\DeepSeekHarness`, macOS `/Library/Managed Preferences/ai.deepseek.harness.plist` и Linux `/etc/deepseek-harness/policy.json`.
- **Монотонное ужесточение и шлюз перед выполнением**: Объединяет управляемые и пользовательские политики без возможности ослабления и блокирует нарушения в `tools/pre-execute`.
- **Прозрачность действующей политики**: `policy_explain_effective` показывает итоговую политику, приоритет источников и `blockedRelaxations`.
- **Офлайн-CLI интранет-зеркала Format 1**: `dsh-mirror-index` проверяет точный SemVer или 40-символьный Git SHA, `engines.dsh`, `locale/en.json`, `icon.svg <= 32 KiB`, отсутствие `postinstall` и формирует `index.json` (`<= 128 MiB`).

## Быстрый старт

Установите плагин в ваш профиль DSH:

```bash
dsh plugin --profile <name> add dsh-policylens
```

Вызовите `policy_explain_effective` для проверки действующих политик или запустите `dsh-mirror-index` для сборки офлайн-зеркала.

## Встроенные инструменты и CLI

| Точка входа | Тип | Назначение |
| --- | --- | --- |
| `policy_explain_effective` | Read-only инструмент DSH | Объяснение действующей объединённой политики, приоритета источников и `blockedRelaxations`. |
| `dsh-mirror-index` | CLI (`bin/dsh-mirror-index.mjs`) | Проверка локальных репозиториев плагинов и генерация офлайн Format 1 `index.json` (`<= 128 MiB`). |

## Конфигурация

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `enforceManagedPolicy` | `boolean` | `true` | Включает read-only загрузку управляемых политик и монотонное ужесточение. |
| `failClosedOnMissingPolicy` | `boolean` | `false` | При `true` включает отказ Fail-Closed, если файл управляемой политики не найден. |
| `maxSummaryBytes` | `number` | `8192` | Максимальный размер сводки в байтах, возвращаемой модели (G8). |

Системные пути и подробности см. в [docs/configuration.md](docs/configuration.md).

## Экосистема и границы безопасности

- **Строго read-only плоскость управления**: Читает только системные политики ОС без изменения реестра или файлов MDM.
- **Гигиена интранет-распространения**: `dsh-mirror-index` требует отсутствия `postinstall` и точного закрепления версий для изолированных контуров.

## Разработка и лицензия

```bash
pnpm run check
```

Запускает проверку типов, сборку, модульные тесты, шлюзы `G1–G8` и синхронизацию README на 11 языках. См. [docs/MARKET-en.md](docs/MARKET-en.md) и [LICENSE](LICENSE).
