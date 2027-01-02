<div align="center">

# dsh-policylens

**Plano de control empresarial de solo lectura para políticas gestionadas en DSH (Windows HKLM / macOS MDM / Linux `/etc`): endurecimiento monótono previo a la ejecución y generador offline Format 1 de índices espejo**

> Diseñado para Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-enterprise-policy`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · **Español** · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Aspectos destacados

- **Políticas gestionadas multiplataforma en solo lectura**: Lee Windows `HKLM\SOFTWARE\Policies\DeepSeekHarness`, macOS `/Library/Managed Preferences/ai.deepseek.harness.plist` y Linux `/etc/deepseek-harness/policy.json`.
- **Endurecimiento monótono y compuerta previa**: Combina políticas gestionadas y de usuario de forma monótona para impedir relajaciones locales y bloquea llamadas en `tools/pre-execute`.
- **Transparencia de política efectiva**: `policy_explain_effective` detalla la política resultante, precedencia de fuentes y `blockedRelaxations`.
- **CLI offline Format 1 de espejo intranet**: Incluye `dsh-mirror-index` para validar SemVer exacto o SHA de 40 caracteres, `engines.dsh`, `locale/en.json`, `icon.svg <= 32 KiB` y cero `postinstall`, generando `index.json` (`<= 128 MiB`).

## Inicio rápido

Instala el complemento en tu perfil de DSH:

```bash
dsh plugin --profile <name> add dsh-policylens
```

Usa `policy_explain_effective` para revisar las políticas activas o ejecuta `dsh-mirror-index` para crear un índice espejo intranet offline.

## Herramientas integradas y CLI

| Punto de entrada | Tipo | Propósito |
| --- | --- | --- |
| `policy_explain_effective` | Herramienta DSH solo lectura | Explicar la política empresarial efectiva, precedencia de fuentes y `blockedRelaxations`. |
| `dsh-mirror-index` | CLI (`bin/dsh-mirror-index.mjs`) | Validar repositorios locales y generar un `index.json` Format 1 offline (`<= 128 MiB`). |

## Configuración

| Clave | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `enforceManagedPolicy` | `boolean` | `true` | Habilita la carga en solo lectura de políticas gestionadas y la fusión monótona. |
| `failClosedOnMissingPolicy` | `boolean` | `false` | Si es `true`, deniega en modo Fail-Closed cuando no existe archivo de política gestionada. |
| `maxSummaryBytes` | `number` | `8192` | Presupuesto máximo en bytes para resúmenes devueltos al modelo (G8). |

Consulta [docs/configuration.md](docs/configuration.md) para rutas del sistema y detalles.

## Ecosistema y límites de seguridad

- **Plano de control estrictamente de solo lectura**: Solo lee políticas del sistema sin modificar el registro ni perfiles MDM.
- **Higiene de distribución intranet**: `dsh-mirror-index` exige cero scripts `postinstall` y versiones fijadas para entornos aislados.

## Desarrollo y licencia

```bash
pnpm run check
```

Ejecuta typecheck, compilación, pruebas unitarias, compuertas `G1–G8` y verificación sincronizada de README en 11 idiomas. Consulta [docs/MARKET-en.md](docs/MARKET-en.md) y [LICENSE](LICENSE).
