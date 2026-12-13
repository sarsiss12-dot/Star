# STARS · Event HUD Konumu.0 Devir

Başlangıç PR #112 `a510f594427487393fc80dd8c06e0d9328f8c4fb`. Görev `643aa82da15d1dbb95266a35e317df7b9a70ba56`. Dal `codex/stars-event-hud-konum0`.

A kapısı gerçek Chromium'da 2/2. `#eventHud` sabit taşıma düğmesini ve mevcut `#inbox` kaydırma alanını içeriyor. Normalleştirilmiş tercih `stars:eventHud` anahtarında var olan cihaz deposundan geçiyor. A commit’i `c854a28a56f421d1e80465e19ee91f957204611f`. B solo 2/2 ve hedefli Node 32/32. Sol çizgi mevcut karar arşivini kullanıyor. B commit’i `498abb550b953fc1c97e7adf6602de1abcc07c66`. C solo 4/4. Bütünleşik relay ve performans kapıları açık. [Sonuç](EVENT-HUD-KONUM0-SONUC.md)

```bash
HUD_STAGE=K0 STARS_ROOT="$k0" STARS_CHROMIUM_PATH=/usr/bin/chromium STARS_OUTPUT=/tmp/event-k0 node tests/browser-event-hud-konum0.cjs
HUD_STAGE=A STARS_CHROMIUM_PATH=/usr/bin/chromium STARS_OUTPUT=/tmp/event-a node tests/browser-event-hud-konum0.cjs
python tools/verify-release.py
```
