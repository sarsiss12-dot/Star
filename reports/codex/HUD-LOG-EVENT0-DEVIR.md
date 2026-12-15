# STARS · HUD-LOG-EVENT.0 devir

Görev `0405764be024c1c095f53ac8ad92e5d4ffb549f4`. K0, PR #127 `a2d3493aefdf215a441c26e25cd712ce56f10e51`. Ürün dalı `codex/stars-hud-log-event0`. Taslak PR #128, `claude/stars-son-duzeltme-ticaret5a` dalını hedefliyor. [Taslak PR](https://github.com/sarsiss12-dot/Star/pull/128)

| Kapı | Commit | Teslim |
|---|---|---|
| A | `847143dd99642ced51dbcae87748a363e5747200` | Kısa logun yerleşim ve girdi hesabından ayrılması. |
| B | `93722603bff465929d96612e39ca934bdb4eccba` | Event için güvenli ekran koordinatları, panel üstü kart ve boşluk vuruşları. |

Kapı C tamamlandı. Beşer hedefli Chromium görünümü, 18 tarayıcı regresyonu, 100/500 relay için ayrı ayrı 8/8, hedefli Node karşılaştırması ve 100/500 performansı sonuç raporunda.

Haritaya ait güvenli alan hesabı `ui.js` içindeki `area` ve `placeEvent` işlevlerinde. Önce event'in ekrandaki konumu belirleniyor, ardından filo mevcut harita alanında event'e göre yerleşiyor. `index.html` kısa log, filo, event ve panel düğmesinin katmanlarını belirliyor. Yerleşim `stars:eventHud` ve `stars:fleetHud` tercihlerine bağlı. Eski konum oranları yeni güvenli ekran üzerinde okunuyor. Kısa log opaklığı `stars:alertOpacity` üzerinden sürüyor.

## Tekrar komutları

`k0` sabit K0 checkout dizini. Playwright kurulu Node bağımlılık yolunu ve Chromium yürütülebilir dosyasını ortamdan sağlayın. Tarayıcı işleri sıralı yürütülür. Relay çalışırken ürün dosyalarının özeti sabit tutulur.

```bash
export STARS_CHROMIUM_PATH=/usr/bin/chromium
HUD_LOG_CONTROL=1 STARS_ROOT="$k0" STARS_OUTPUT=/tmp/hud-log-k0-a node tests/browser-hud-log-event0.cjs
HUD_LOG_STAGE=B HUD_LOG_CONTROL=1 STARS_ROOT="$k0" STARS_OUTPUT=/tmp/hud-log-k0-b node tests/browser-hud-log-event0.cjs
STARS_OUTPUT=/tmp/hud-log-a node tests/browser-hud-log-event0.cjs
HUD_LOG_STAGE=B STARS_OUTPUT=/tmp/hud-log-b node tests/browser-hud-log-event0.cjs
HUD_LOG_NEGATIVE=logs STARS_OUTPUT=/tmp/hud-log-neg-log node tests/browser-hud-log-event0.cjs
HUD_LOG_STAGE=B HUD_LOG_CONTROL=1 HUD_LOG_NEGATIVE=k0 STARS_ROOT="$k0" STARS_OUTPUT=/tmp/hud-log-neg-k0 node tests/browser-hud-log-event0.cjs
HUD_LOG_STAGE=B HUD_LOG_NEGATIVE=panel STARS_OUTPUT=/tmp/hud-log-neg-panel node tests/browser-hud-log-event0.cjs
MP8_SCEN=FQ MP8_FQHUD=1 MP8_HUD_LOG=1 STARS_OUTPUT=/tmp/hud-log-mp100 node tests/browser-mp8.cjs
MP8_SCEN=FQ MP8_FQHUD=1 MP8_HUD_LOG=1 MP8_FQ500=1 STARS_OUTPUT=/tmp/hud-log-mp500 node tests/browser-mp8.cjs
STARS_OUTPUT=/tmp/hud-mobile node tests/browser-mobile-hud0.cjs
for gate in A B C; do HUD_STAGE="$gate" STARS_OUTPUT="/tmp/hud-eski-$gate" node tests/browser-event-hud-konum0.cjs; done
STARS_OUTPUT=/tmp/hud-filo node tests/browser-filo-hizli-secim0.cjs
STARS_OUTPUT=/tmp/hud-uyari node tests/browser-uyari-grup0.cjs
HUD_LOG_STAGE=perf STARS_ROOT="$k0" STARS_OUTPUT=/tmp/hud-log-perf node tests/browser-hud-log-event0.cjs
python3 tools/verify-release.py
```

`HUD_LOG_NEGATIVE` koşularında ilgili iddia bilerek başarısız olmalı. Ham kanıtlar demeti ve K0 ile karşılaştırılan hedefli Node paketleri sonuç raporuna bağlıdır. [Sonuç](HUD-LOG-EVENT0-SONUC.md)

Özgün saha girdileri ve fiziksel cihaz kabulü açık. Görev belgesindeki sonraki bağımsız sıra İNŞAAT-FİLTRE.0 (54–56), ardından 5B ve kalan teknik kabuldür.
