# TİCARET-MENZİL-3TEN5E.0 devri

Sabit ürün tabanı PR #96 `56a3805baad6222702774b8ae91f072d4f48978b` (K0). Görev dalı `claude/stars-ticaret-menzil5-gorev` @ `61acad8ef83d98cd59753a5dfb7188129c19a07a` (yalnız görev belgesi). Uygulama dalı `claude/stars-ticaret-menzil5`. Sürüm kimliği değişmedi: 96h10p58 / MP.8.9b57, Save8 v8, MP paket 4, protokol 1. ZIP, etiket, main birleştirmesi ve Render yok. [Sonuç](TICARET-MENZIL-3TEN5E0-SONUC.md)

## Değişen tek kural

- `economy.js`: `const TRADE_HOP_LIMIT = 5;` tek kaynak (eski 3). `tradeHubBfs` taraması `cur.d >= TRADE_HOP_LIMIT`, `pactValue` `hopDist(a, b, TRADE_HOP_LIMIT)`. Ağ geliri formülü (`tradeInfo`), doygunluk ve çarpanlar aynı.
- `commerce.js`: `Commerce.hopLimit=TRADE_HOP_LIMIT`, `hopStride=hopLimit+1`. `route` (başlangıç sayacı, durum anahtarı `(origin·N+id)·stride+hops`, etap kesmesi, aktarma kuyruğu `hops<hopLimit-1`), `remainingRoute`, `tick0` yeniden planlama ve adım denetimi, `restore` (`v.hops>hopLimit` red) aynı sabiti okur. Metinler “beş sıçrama”.
- `ui.js`: tek metin “Limanlar 5 sıçrama içinde”.
- Ticaret İstasyonu (`tic_ist`) yalnız mevcut `extended` sınıfında aktarır; `Commerce.port()` istasyonu liman saymaz, `tradeHubs` yalnız gezegen limanı. `tick0` içindeki `v.route.length>4` kalan rota tetiği bilerek aynı bırakıldı (eski aktarmalı rotaların K0 davranışı).
- Fazla menzil değeri `G.commerce`'e yazılmaz; yeni Save8 alanı yok. `v.hops` doğrulaması 0–5 tam sayı.

## Komutlar

- `STARS_CONTROL_ROOT=<git archive 56a3805> node tests/ticaret_menzil5_test.js` — 3/4/5/6 matrisi, istasyon, transit, ambargo/savaş/abluka/passage, kapasite/stok/tek makbuz/kayıp, 4–5 sıçramada kaydet→yükle, `v.hops=6` reddi, eski ≤3 kayıt, durum anahtarı, eşitlik, ticaret ağı, borsa önizlemesi. `MENZIL5_OUT=<json>` matrisi yazar. `STARS_ROOT=<K0>` ile K0 sonucu (S2 NOT RUN).
- `STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium STARS_OUTPUT=<dizin> node tests/browser-ticaret-menzil5-sp.cjs` — gerçek YENİ KAYNAK SÖZLEŞMESİ penceresi 3/4/5/6 + 5+4 transit talebi (800×360, 844×390, 915×412). `STARS_ROOT=<K0>` K0.
- `node research/ticaret-menzil-3ten5e0/esdeger.cjs <K0> <K1> <json>` (`EQ_SIZE`, `EQ_AI`, `EQ_SEEDS`, `EQ_MONTHS`): K0, K1 ve K1@3 (yalnız sabit 3) kolları; ay ay Save8 + RNG, ayrı gözlemci runtime'ında tetik (4–5 sıçramalık ağ bağı / ikmalsiz >3 etap).
- `node research/ticaret-menzil-3ten5e0/ilk-ay.cjs <K0> <K1> <json> <kayıt.gz>...` geç kayıtta ilk ay ağ ve enerji etkisi. `node research/ticaret-menzil-3ten5e0/eski-kayit-fark.cjs <kontrol> <K0> <K1>` eski kayıt yükle→kaydet fark kategorileri.
- `SAMPLES=12 node research/ticaret-menzil-3ten5e0/performans.cjs <K0> <K1> <json> <kayıt.gz>...` tam ay ABBA + A/A (`<K0> <K0>`).
- Koruma: `node tools/menzil5-reviewed-gen.cjs 56a3805… tests/helpers/ticaret-menzil5-reviewed.json commerce.js economy.js ui.js`. `tests/helpers/ticaret-menzil5-reviewed.cjs` `stripMenzil5` perf1 zincirinin başında; `keepMenzil5P1` PERF.1 kontrol kökünü 5 sıçrama kuralıyla üretir.
- Eski test adaptörleri (hepsi `MENZIL5_GEOMETRY=0` ile kapanır, ham sonuç kanıtta): `ticaret_gecerli_hat0_test.js` geometri, `ticaret_agi0_test.cjs` L+1 boşluğu/yem limanı/kestirme, `tests/helpers/ticaret-menzil5-trigger.js` (p59/p60 eşdeğerliği: menzil tetiği ve yalnız 4–5 sıçramalık bağ varken türetilmiş `e.inc/_trCache/trade` ayıklaması).

## Açık kalanlar

- Genel Save8 kesintisiz / kaydet-yükle eşdeğerliği (PR #94/#95, eksik `sys._reach`) ve P62 500/42 savaş–enerji zinciri bu görevde ele alınmadı; çözülmüş sayılmaz.
- 5 sıçrama geç oyunda ticaret ağı enerji gelirini ilk ayda %7–40 artırır (formül aynı, erişim genişler). Denge kararı kullanıcıya ait; bu görevde ayar yapılmadı.
- CPU: borsalı 100 sistem kaydında borsa AI'sı 4–5 sıçramalık hatları da değerlendirir (p95 +%5,5 / +%19,7); geç 500 sistemde ticaret ağı `hopDist(a,b,5)` taraması medyanı +%12,7 artırır. Optimizasyon yapılmadı (aday: ay içinde 5 sıçramalık mesafe paylaşımı, ayrı perf fazı). Özet `node research/ticaret-menzil-3ten5e0/perf-ozet.cjs <abba.json>`.
- Fiziksel Android, gerçek internet ve canlı Render NOT RUN.

[Ham kanıtlar](evidence/ticaret-menzil-3ten5e0/)
