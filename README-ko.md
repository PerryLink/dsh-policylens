<div align="center">

# dsh-policylens

**DSH용 엔터프라이즈 읽기 전용 관리 정책 제어 평면(Windows HKLM / macOS MDM / Linux `/etc`): 단조 강화 실행 전 차단 및 오프라인 Format 1 인트라넷 미러 인덱스 생성기**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` 지원 · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-enterprise-policy`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · **한국어** · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 주요 기능

- **크로스 플랫폼 읽기 전용 관리 정책 로드**: Windows `HKLM\SOFTWARE\Policies\DeepSeekHarness`, macOS `/Library/Managed Preferences/ai.deepseek.harness.plist`, Linux `/etc/deepseek-harness/policy.json`을 읽습니다.
- **단조 강화 병합 및 실행 전 차단**: 사용자 설정이 기업 통제를 완화하지 못하도록 단조 병합하고 `tools/pre-execute`에서 권한 외 호출을 차단합니다.
- **유효 정책 투명성**: `policy_explain_effective`로 현재 유효 정책, 출처 우선순위 및 차단된 완화 항목(`blockedRelaxations`)을 확인합니다.
- **오프라인 Format 1 인트라넷 미러 CLI**: `dsh-mirror-index`로 정확한 SemVer / 40자 Git SHA, `engines.dsh`, `locale/en.json`, `icon.svg <= 32 KiB`, 무 `postinstall`을 검증하고 `<= 128 MiB`의 `index.json`을 생성합니다.

## 빠른 시작

DSH 프로필에 플러그인을 설치합니다:

```bash
dsh plugin --profile <name> add dsh-policylens
```

`policy_explain_effective`로 유효 관리 정책을 확인하거나 `dsh-mirror-index`로 오프라인 인트라넷 미러를 생성하세요.

## 내장 도구 및 CLI

| 진입점 | 유형 | 용도 |
| --- | --- | --- |
| `policy_explain_effective` | DSH 읽기 전용 도구 | 병합된 유효 기업 정책, 출처 우선순위 및 `blockedRelaxations` 설명. |
| `dsh-mirror-index` | CLI(`bin/dsh-mirror-index.mjs`) | 로컬 플러그인 저장소 규정 검증 및 오프라인 Format 1 `index.json`(`<= 128 MiB`) 생성. |

## 설정

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `enforceManagedPolicy` | `boolean` | `true` | 읽기 전용 관리 정책 로드 및 단조 강화 병합 활성화. |
| `failClosedOnMissingPolicy` | `boolean` | `false` | `true`일 때 시스템 경로에 관리 정책이 없으면 Fail-Closed로 차단. |
| `maxSummaryBytes` | `number` | `8192` | 모델에 반환하는 요약의 최대 바이트 예산(G8). |

시스템 경로와 자세한 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 생태계 및 보안 경계

- **엄격한 읽기 전용 제어 평면**: OS 관리 정책만 읽고 `tools/pre-execute`를 적용하며 레지스트리나 MDM 파일을 수정하지 않습니다.
- **인트라넷 배포 위생**: `dsh-mirror-index`가 무 `postinstall`과 엄격한 버전 고정을 강제해 폐쇄망 공급망을 보호합니다.

## 개발 및 라이선스

```bash
pnpm run check
```

타입 검사, 빌드, 단위 테스트, `G1–G8` 게이트 및 11개 언어 README 동기화 검사를 실행합니다. [docs/MARKET-en.md](docs/MARKET-en.md) 및 [LICENSE](LICENSE)를 참고하세요.
