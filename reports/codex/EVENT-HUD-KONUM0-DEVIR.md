# STARS · Event HUD Konumu.0 Devir

Başlangıç PR #112 `a510f594427487393fc80dd8c06e0d9328f8c4fb`. Görev `643aa82da15d1dbb95266a35e317df7b9a70ba56`. Dal `codex/stars-event-hud-konum0`.

A kapısı gerçek Chromium'da 2/2. `#eventHud` sabit taşıma düğmesini ve mevcut `#inbox` kaydırma alanını içeriyor. Normalleştirilmiş tercih `stars:eventHud` anahtarında var olan cihaz deposundan geçiyor. Sonraki kapılar toplu gizleme ve filo çubuğu. [Sonuç](EVENT-HUD-KONUM0-SONUC.md)

```bash
HUD_STAGE=K0 STARS_ROOT="$k0" STARS_CHROMIUM_PATH=/usr/bin/chromium STARS_OUTPUT=/tmp/event-k0 node tests/browser-event-hud-konum0.cjs
HUD_STAGE=A STARS_CHROMIUM_PATH=/usr/bin/chromium STARS_OUTPUT=/tmp/event-a node tests/browser-event-hud-konum0.cjs
python tools/verify-release.py
```
