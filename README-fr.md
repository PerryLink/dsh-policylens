<div align="center">

# dsh-policylens

**Plan de contrôle d'entreprise en lecture seule pour politiques gérées DSH (Windows HKLM / macOS MDM / Linux `/etc`) : durcissement monotone pré-exécution et générateur hors ligne Format 1 d'index miroir intranet**

> Conçu pour Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-enterprise-policy`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · **Français** · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Points forts

- **Politiques gérées multiplateformes en lecture seule** : Lit Windows `HKLM\SOFTWARE\Policies\DeepSeekHarness`, macOS `/Library/Managed Preferences/ai.deepseek.harness.plist` et Linux `/etc/deepseek-harness/policy.json`.
- **Durcissement monotone et porte pré-exécution** : Fusionne de manière monotone les politiques gérées et locales afin d'empêcher tout assouplissement utilisateur, avec blocage sur `tools/pre-execute`.
- **Transparence de la politique effective** : `policy_explain_effective` détaille la politique active, la priorité des sources et `blockedRelaxations`.
- **CLI hors ligne Format 1 pour miroir intranet** : Fournit `dsh-mirror-index` qui vérifie SemVer exact ou SHA Git sur 40 caractères, `engines.dsh`, `locale/en.json`, `icon.svg <= 32 KiB` et zéro `postinstall` pour générer `index.json` (`<= 128 MiB`).

## Démarrage rapide

Installez le plugin dans votre profil DSH :

```bash
dsh plugin --profile <name> add dsh-policylens
```

Appelez `policy_explain_effective` pour inspecter la politique active ou lancez `dsh-mirror-index` pour bâtir un miroir intranet hors ligne.

## Outils intégrés et CLI

| Point d'entrée | Type | Rôle |
| --- | --- | --- |
| `policy_explain_effective` | Outil DSH lecture seule | Expliquer la politique d'entreprise effective, la priorité des sources et `blockedRelaxations`. |
| `dsh-mirror-index` | CLI (`bin/dsh-mirror-index.mjs`) | Contrôler les dépôts locaux et générer un `index.json` Format 1 hors ligne (`<= 128 MiB`). |

## Configuration

| Clé | Type | Défaut | Description |
| --- | --- | --- | --- |
| `enforceManagedPolicy` | `boolean` | `true` | Active le chargement en lecture seule des politiques gérées et la fusion monotone. |
| `failClosedOnMissingPolicy` | `boolean` | `false` | Lorsque `true`, refuse en mode Fail-Closed si aucun fichier de politique gérée n'est trouvé. |
| `maxSummaryBytes` | `number` | `8192` | Budget maximal en octets pour les résumés renvoyés au modèle (G8). |

Voir [docs/configuration.md](docs/configuration.md) pour les chemins système et détails complets.

## Écosystème et périmètre de sécurité

- **Plan de contrôle strictement en lecture seule** : Lit uniquement les politiques gérées par l'OS sans modifier le registre ni les fichiers MDM.
- **Hygiène de distribution intranet** : `dsh-mirror-index` impose zéro script `postinstall` et un épinglage strict des versions pour environnements isolés.

## Développement et licence

```bash
pnpm run check
```

Exécute le contrôle de types, la compilation, les tests unitaires, les portes `G1–G8` et la synchronisation des README en 11 langues. Voir [docs/MARKET-en.md](docs/MARKET-en.md) et [LICENSE](LICENSE).
