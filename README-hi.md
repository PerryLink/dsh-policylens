<div align="center">

# dsh-policylens

**DSH के लिए एंटरप्राइज़ रीड-ओनली प्रबंधित नीति नियंत्रण तल (Windows HKLM / macOS MDM / Linux `/etc`): एकरस सख्ती पूर्व-निष्पादन गेट और ऑफ़लाइन Format 1 इंट्रानेट मिरर इंडेक्स जनरेटर**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` के लिए निर्मित · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-enterprise-policy`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · **हिन्दी** · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## मुख्य विशेषताएँ

- **क्रॉस-प्लेटफ़ॉर्म रीड-ओनली प्रबंधित नीति**: Windows `HKLM\SOFTWARE\Policies\DeepSeekHarness`, macOS `/Library/Managed Preferences/ai.deepseek.harness.plist` और Linux `/etc/deepseek-harness/policy.json` पढ़ता है।
- **एकरस सख्ती और पूर्व-निष्पादन गेट**: प्रबंधित और उपयोगकर्ता नीतियों को इस तरह मिलाता है कि उपयोगकर्ता एंटरप्राइज़ नियंत्रण ढीले न कर सकें और `tools/pre-execute` पर अनधिकृत कॉल रोकता है।
- **प्रभावी नीति पारदर्शिता**: `policy_explain_effective` सक्रिय मर्ज नीति, स्रोत प्राथमिकता और `blockedRelaxations` दिखाता है।
- **ऑफ़लाइन Format 1 इंट्रानेट मिरर CLI**: `dsh-mirror-index` सटीक SemVer / 40-अक्षर Git SHA, `engines.dsh`, `locale/en.json`, `icon.svg <= 32 KiB` और शून्य `postinstall` जांच कर `<= 128 MiB` का `index.json` बनाता है।

## त्वरित शुरुआत

अपने DSH प्रोफ़ाइल में प्लगइन इंस्टॉल करें:

```bash
dsh plugin --profile <name> add dsh-policylens
```

सक्रिय नीति देखने के लिए `policy_explain_effective` चलाएँ या ऑफ़लाइन मिरर बनाने हेतु `dsh-mirror-index` उपयोग करें।

## अंतर्निहित टूल और CLI

| प्रवेश बिंदु | प्रकार | उद्देश्य |
| --- | --- | --- |
| `policy_explain_effective` | DSH रीड-ओनली टूल | प्रभावी मर्ज एंटरप्राइज़ नीति, स्रोत प्राथमिकता और `blockedRelaxations` की व्याख्या करें। |
| `dsh-mirror-index` | CLI (`bin/dsh-mirror-index.mjs`) | स्थानीय प्लगइन रिपॉजिटरी की जांच कर ऑफ़लाइन Format 1 `index.json` (`<= 128 MiB`) बनाएँ। |

## कॉन्फ़िगरेशन

| कुंजी | प्रकार | डिफ़ॉल्ट | विवरण |
| --- | --- | --- | --- |
| `enforceManagedPolicy` | `boolean` | `true` | रीड-ओनली प्रबंधित नीति लोडिंग और एकरस सख्ती मर्ज सक्षम करें। |
| `failClosedOnMissingPolicy` | `boolean` | `false` | `true` होने पर, सिस्टम पथ पर प्रबंधित नीति न मिलने पर Fail-Closed अस्वीकार करें। |
| `maxSummaryBytes` | `number` | `8192` | मॉडल को लौटाए गए सारांश के लिए अधिकतम बाइट बजट (G8)। |

सिस्टम पथ और पूर्ण विवरण के लिए [docs/configuration.md](docs/configuration.md) देखें।

## इकोसिस्टम और सुरक्षा सीमा

- **सख्त रीड-ओनली नियंत्रण तल**: केवल OS-प्रबंधित नीतियां पढ़ता है और रजिस्ट्री या MDM फ़ाइलों में कोई बदलाव नहीं करता।
- **इंट्रानेट वितरण स्वच्छता**: `dsh-mirror-index` एयर-गैप्ड एंटरप्राइज़ वातावरण के लिए शून्य `postinstall` और सख्त संस्करण पिनिंग सुनिश्चित करता है।

## विकास और लाइसेंस

```bash
pnpm run check
```

टाइपचेक, बिल्ड, यूनिट टेस्ट, `G1–G8` गेट और 11-भाषा README सिंक जांच चलाता है। [docs/MARKET-en.md](docs/MARKET-en.md) और [LICENSE](LICENSE) देखें।
