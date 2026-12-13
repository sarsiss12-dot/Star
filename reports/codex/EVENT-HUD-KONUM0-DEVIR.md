# STARS · EVENT-HUD-KONUM.0 — Paket 1 devir

Ürün tabanı PR #112 `a510f594427487393fc80dd8c06e0d9328f8c4fb`. Görev belgesi `643aa82da15d1dbb95266a35e317df7b9a70ba56`. Çalışma dalı `codex/stars-event-hud-konum0`. Taslak PR #113, `codex/stars-galaktik-borsa-v2` dalını hedefliyor. [Taslak PR](https://github.com/sarsiss12-dot/Star/pull/113) · [Kabul raporu](EVENT-HUD-KONUM0-SONUC.md)

| Kapı | Commit | İçerik |
|---|---|---|
| A | `c854a28a56f421d1e80465e19ee91f957204611f` | Öncelikli event taşıma, gerçek alan ölçümü, yerel ayar. |
| B | `498abb550b953fc1c97e7adf6602de1abcc07c66` | Kompakt kart ve mevcut arşivle toplu gizleme. |
| C | `9df94e5048ea14291f12b0363a2ccd15b654bba1` | Bağımsız filo çubuğu, taşıma ve kaydırma ayrımı. |
| Entegrasyon | `6519410c462727c47bcd842d0a63e4b1ba7b6097` | Çoklu dokunma/odak iptali, MP ve performans düzenekleri, manifest. |
| Dokunma düzeltmesi | `463b8c56ca1491b7e0ab46617ad79f492803302f` | Kenara alma tıklaması yalıtımı ve kaydırma sonrası kısa filo dokunuşu. |
| Son ürün | `886d7ca994e24776f7eb0cce78fc1661192d2500` | Harita bildiriminin animasyon uç konumu da yerleşimde ayrılır. |

## Uygulama ayrıntıları

`index.html` mevcut `#inbox` ve `#fleetQuickbar` düğümlerini ayrı HUD kaplarına alıyor. `ui.js` yerleşimi `ResizeObserver`, `MutationObserver` ve tek bekleyen rAF ile güncelliyor. Cihaz tercihleri `stars:eventHud` ve `stars:fleetHud` üzerinden saklanıyor. Sağ üst tutamaç hareket, sol çizgi gizleme için. Event ve filo grubu ekran daraldığında tercihlerini yeniden yazmadan geçici olarak yer değiştiriyor. `UI.noteStashAll` bekleyen kararları var olan arşivde tutuyor. `guest-stars.js`, misafirin gizlemesini daha önce kullanılan oyuncu/oda bazlı `swiped` defterine yazıyor. Kabul ve hareket yetkisi host’ta kalıyor.

## Tekrar komutları

`k0` değişkeni, doğrulanmış `a510f594` çalışma ağacının tam dizin yolu. Playwright’ın kurulu olduğu Node bağımlılık dizini ve Chromium yolu ortamdan sağlanır. Chromium çağrıları sıralı çalıştırılır. Üretim relay açıkken çalışma zamanı dosyaları sabit tutulur. Relay dosya bütünlüğünü başlangıçta hesaplar.

```bash
export STARS_CHROMIUM_PATH=/usr/bin/chromium
export STARS_HUD_OLD_SAVE=/tmp/stars-event-hud-k0.save8
HUD_STAGE=K0 STARS_ROOT="$k0" STARS_OUTPUT=/tmp/event-k0 node tests/browser-event-hud-konum0.cjs
HUD_STAGE=A STARS_OUTPUT=/tmp/event-a node tests/browser-event-hud-konum0.cjs
unset STARS_HUD_OLD_SAVE
HUD_STAGE=B STARS_OUTPUT=/tmp/event-b node tests/browser-event-hud-konum0.cjs
HUD_STAGE=C STARS_OUTPUT=/tmp/event-c node tests/browser-event-hud-konum0.cjs
STARS_OUTPUT=/tmp/event-ux node tests/browser-event-ux0.cjs
STARS_OUTPUT=/tmp/event-saha node tests/browser-saha-entegre0-sp.cjs
STARS_OUTPUT=/tmp/event-filo node tests/browser-filo-hizli-secim0.cjs
MP8_SCEN=FQ MP8_FQHUD=1 STARS_OUTPUT=/tmp/event-mp100 node tests/browser-mp8.cjs
MP8_SCEN=FQ MP8_FQHUD=1 MP8_FQ500=1 STARS_OUTPUT=/tmp/event-mp500 node tests/browser-mp8.cjs
MP8_SCEN=SG STARS_OUTPUT=/tmp/event-sg node tests/browser-mp8.cjs
STARS_FQ_LEGACY="$k0" STARS_FQ_MATCH_PINS=1 STARS_FQ_EVENT_HUD=1 STARS_OUTPUT=/tmp/event-cpu node tests/browser-filo-hizli-secim0.cjs --perf
for test in saha_entegre0_events saha_guvence1_events faz95e_inbox filo_hizli_secim0 savas_diplomasi_federasyon0 galaktik_borsa_v2 mp89_ui_integrity mp74_notice mp64_news beta_p02_news_return faz86c_4h_r2_surface_camera_layers; do
  node "tests/${test}_test.js"
done
python tools/verify-release.py
```

Cihaz ve bağlantı sınırları sonuç raporunda. Paketin ölçümleri önceki PR’ların açık tam ay CPU, doğal savaş, ekonomi ve saha şartlarını kapatmıyor. Görev belgesinde Paket 2 `FED-HARITA-TICARET-UX.0` olarak sıralanıyor ve burada uygulanmadı. [Sonuç](EVENT-HUD-KONUM0-SONUC.md)
