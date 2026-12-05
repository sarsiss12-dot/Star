# Ticari transit ve ilan görünürlüğü devri

Ürün tabanı P62 K1 `15ebc90534e38fa5b2396569e0cedd9b27319388`, görev tabanı `c4eed81d1bba6d48be1652416da8aca37c0e4cdf`, ürün commit’i `c10bff2c6c09ac063e18181ba22e614cd982c4a2`. Çalışma dalı `codex/stars-ticari-transit-ilan-gorunurluk0`. [Sonuç](TICARI-TRANSIT-ILAN-GORUNURLUK0-SONUC.md) · [Taslak PR #96](https://github.com/sarsiss12-dot/Star/pull/96)

- `node tests/ticari_transit_ilan0_test.js` üç sahip, çift yön, gerçek kapasite, savaş/ambargo, kapalı koridor, sahte ve mükerrer oy, eski vade ve Save8 v8 testi.
- `TIG_BOARD=1 STARS_CHROMIUM_PATH=/usr/bin/chromium STARS_OUTPUT=<çıktı> node tests/browser-p59-borsa-sp.cjs` üç yatay görünüm ve dört ilan. K1 karşılaştırmasında `STARS_ROOT=<K1>`, `TIG_BASELINE=1` ve `SP_VIEWS=844x390`.
- `MP8_SCEN=TI STARS_CHROMIUM_PATH=/usr/bin/chromium STARS_OUTPUT=<çıktı> node tests/browser-mp8.cjs` gerçek relay ve üç profil. K1 için `STARS_RELAY_ROOT=<K1>` ve `TIG_BASELINE=1`.
- `MP8_SCEN=TZ MP8_TRADE_RENEW_SAVE=1 STARS_CHROMIUM_PATH=/usr/bin/chromium STARS_OUTPUT=<çıktı> node tests/browser-mp8.cjs` aktif ve bekleyen transit, kayıt, yeni oda, tek ödeme ve tek konvoy makbuzu. Chromium senaryolarını sırayla çalıştır.
- `STARS_TEST_WORKERS=2 STARS_TEST_TIMEOUT_MS=180000 STARS_TEST_LOGS=<çıktı> node tests/run-all.js`. Eski paketlerin Git alt süreci ve Chromium’un yerel soketi için çalıştırıcı uygun kabuk izinlerini kullanmalı. İlk altyapı denemesindeki EPERM sonuçlarını ürün regresyonu olarak sayma.
- `node research/ticari-transit-ilan-gorunurluk0/k1-esdeger.cjs <K1> <aday> <json>` tetiksiz karşılaştırma. `SAMPLES=12 node research/ticaret-temas0/performans.cjs <K1> <aday> <json> <kayıt.gz> ...` tam ay ABBA/A/A; kontrol ve aday aynı Save8 girdisini kullanır. `node research/ticari-transit-ilan-gorunurluk0/ui-perf.cjs <K1> <aday> <64-ilan-kaydı.gz> <json>` kurulum ve rota panelini ayrı ölçer.
- Ek Chromium senaryoları `TI`, `BI`, `TA`, `CB`, `TB` ve `TR`. TB gerçek Süresiz seçimini, kabulü, iptali ve sahip değişikliğini kullanır. K1’de aynı koşu 360 günlük eski seçimle ilerler. `STARS_P40_ROOT=<d91fb079 kopyası> STARS_CHROMIUM_PATH=/usr/bin/chromium STARS_OUTPUT=<çıktı> node tests/browser-mp-pwa-resume.cjs` gerçek PWA kabulü.
- 100/9 yoğun girdi, p56 kabulündeki 120. ay kayıtlarından türetildi. K1 ile kayıt açıldı. Konsey yasası test için etkinleştirildi. Gereken kolonilere bir gerçek Ticaret Limanı yerleştirildi ve mevcut `research/p60-borsa-dogal-kabul0/yogun64.cjs` aracıyla 64 açık ilan oluşturuldu. [Sabit sentetik kayıt](evidence/ticari-transit-ilan-gorunurluk0/perf/100-ay120-64.save.gz)
- Tam Node ham sonucu 271 / 6.993 / 47 / 13 NOT RUN. Yeni ham FAIL yalnız tek işlem süresiydi. Doğrudan iki sürüm de 90/0. Panel ABBA/A/A için `SAMPLES=60` ile Chromium ölçümünün oynaklığını raporda ayrı göster.
- `python3 tools/verify-release.py`. Sürüm kimlikleri, Save8 biçimi ve MP protokolü korunur. Genel P62 K1 devam ayrışmasına yönelik ayrı çalışma PR #94/#95’te belgelenmiş durumda.

[Ham kanıtlar](evidence/ticari-transit-ilan-gorunurluk0/)
