<div align="center">

# dsh-policylens

**Plano de controle corporativo somente leitura de políticas gerenciadas para DSH (Windows HKLM / macOS MDM / Linux `/etc`): restrição monotônica pré-execução e gerador offline Format 1 de índice espelho intranet**

> Feito para Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-enterprise-policy`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · **Português** · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Destaques

- **Políticas gerenciadas multiplataforma somente leitura**: Lê Windows `HKLM\SOFTWARE\Policies\DeepSeekHarness`, macOS `/Library/Managed Preferences/ai.deepseek.harness.plist` e Linux `/etc/deepseek-harness/policy.json`.
- **Restrição monotônica e gate pré-execução**: Mescla políticas gerenciadas e de usuário monotonicamente para impedir relaxamentos locais, bloqueando chamadas em `tools/pre-execute`.
- **Transparência da política efetiva**: `policy_explain_effective` informa a política resultante, precedência de fontes e `blockedRelaxations`.
- **CLI offline Format 1 de espelho intranet**: Inclui `dsh-mirror-index` para validar SemVer exato ou Git SHA de 40 caracteres, `engines.dsh`, `locale/en.json`, `icon.svg <= 32 KiB` e zero `postinstall`, emitindo `index.json` (`<= 128 MiB`).

## Início rápido

Instale o plugin no seu perfil DSH:

```bash
dsh plugin --profile <name> add dsh-policylens
```

Chame `policy_explain_effective` para inspecionar políticas ativas ou execute `dsh-mirror-index` para gerar um índice espelho offline.

## Ferramentas integradas e CLI

| Ponto de entrada | Tipo | Finalidade |
| --- | --- | --- |
| `policy_explain_effective` | Ferramenta DSH somente leitura | Explicar a política corporativa efetiva, precedência de fontes e `blockedRelaxations`. |
| `dsh-mirror-index` | CLI (`bin/dsh-mirror-index.mjs`) | Verificar repositórios locais e emitir um `index.json` Format 1 offline (`<= 128 MiB`). |

## Configuração

| Chave | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `enforceManagedPolicy` | `boolean` | `true` | Ativa carregamento somente leitura de políticas gerenciadas e mesclagem monotônica. |
| `failClosedOnMissingPolicy` | `boolean` | `false` | Quando `true`, nega em modo Fail-Closed caso nenhum arquivo de política gerenciada seja encontrado. |
| `maxSummaryBytes` | `number` | `8192` | Orçamento máximo em bytes para resumos retornados ao modelo (G8). |

Consulte [docs/configuration.md](docs/configuration.md) para caminhos do sistema e detalhes.

## Ecossistema e fronteira de segurança

- **Plano de controle estritamente somente leitura**: Lê políticas do SO sem alterar registro ou arquivos MDM.
- **Higiene de distribuição intranet**: `dsh-mirror-index` exige zero `postinstall` e versões fixas para ambientes isolados.

## Desenvolvimento e licença

```bash
pnpm run check
```

Executa typecheck, build, testes unitários, gates `G1–G8` e verificação sincronizada dos READMEs em 11 idiomas. Veja [docs/MARKET-en.md](docs/MARKET-en.md) e [LICENSE](LICENSE).
