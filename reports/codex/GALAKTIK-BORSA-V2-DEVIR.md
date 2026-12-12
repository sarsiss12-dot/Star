# Galaktik Borsa V2 · Devir

K0 `adb5ec612791997f6142db132a33ea3e97328263`, sabit istek `00a91c4606c34da026a320b0bc27b53cc1a32e3f`. İlk ürün commit’i `737d4b6ad9011d5f243b654cbea8a933d650cdc1`. Son ürün commit’i `165769d80bd5487900462b297ae21d97462df016`. Save8 devam düzeltmesi `d8015a12f1fa16f9e288cf92a8f6d0cf1f282711`. Geliştirme dalı `codex/stars-galaktik-borsa-v2`, hedef `codex/stars-savas-diplomasi-federasyon0`. [Taslak PR #112](https://github.com/sarsiss12-dot/Star/pull/112) · [Kabul matrisi](GALAKTIK-BORSA-V2-SONUC.md)

- Beş normal ticaret kaynağının tek giriş listesi `MARKET_RES`. Ağ `market` emri yalnız oturum oyuncusu ve güncel fiyat imzasıyla yürür. Yedi özel materyal için fiziksel sözleşme ve mevcut hediye yolları kullanılır.
- `Commerce.supplyForecast` tahmininde aktif ihracat bir kez hesaba girer. `dispatch` ortak yükü bir kez ayırır ve her parça kendi kimliğine bağlanır. 150 mineralden 100 kaybedildiğinde kalan 50'nin teslimi ve karşı özel yük Save8 ile eşdeğer.
- Hassas terminal uygunluğu host aynasındaki `mpTradePorts` içinde kişinin kendi görünümü. Misafir hedef formunda mevcut seçim hâlâ uygunsa korunur. Taşıma, yetki ve nihai kapasiteyi host yeniden denetler.
- MP karma yük, bekleyen ikinci özel teklif, aynı odaya dönüş, yeni oda, tek teslim ve üçüncü oyuncu gizliliği için 100/9 ve 500/16 kabulü 7/7. Tekrar komutu yeni odada reddedildi. Çoklu alıcı ve proje harcaması yarışı açık. Federasyon yardım alt ekranları ve doğal savaş enerjisi ayrı kabul maddeleri. 35 maddenin açık alt testleri sonuç raporunda.
- 100/120 ay CPU p95 tekrarlarında A/B yön değiştirdi. Çekirdek sabit 20 örnekte A/B −%7,37 ve A/A +%14,97. Yoğun aktif savaş desteği rotası ve 100 sistem %5 CPU kabulü açık. 500/123 doğal kesitte AI altı Nulllit ilanı açtı. İmzalanan veya teslim edilen özel yük görülmedi.
- Eski kabul arşivi #111 başlangıcına aittir. Önceki savaş kapsamını, bilinmeyen özel yatakları ve genel Save8 açıklarını bu değişiklikten çıkarım yaparak kapatma.

## Tekrarlama

K0'yı ayrı bir worktree içinde sabit SHA'da tut. Node v24.22.1 ve kurulu Playwright/Chromium ile çalıştır.

```bash
node tests/galaktik_borsa_v2_test.js
STARS_ROOT="$k0" node tests/galaktik_borsa_v2_test.js
node tests/ticaret_saha_mp_borsa_test.js
STARS_CHROMIUM_PATH=/usr/bin/chromium STARS_OUTPUT=/tmp/borsa-solo node tests/browser-galaktik-borsa-v2.cjs
STARS_CHROMIUM_PATH=/usr/bin/chromium STARS_OUTPUT=/tmp/borsa-mp100 MP8_SCEN=BV MP8_BV_RESUME=1 MP8_BV_CARGO=1 MP8_BV_RETURN=1 node tests/browser-mp8.cjs
STARS_CHROMIUM_PATH=/usr/bin/chromium STARS_OUTPUT=/tmp/borsa-mp500 MP8_SCEN=BV MP8_BV500=1 MP8_BV_RESUME=1 MP8_BV_CARGO=1 MP8_BV_RETURN=1 node tests/browser-mp8.cjs
N=6 STARS_CHROMIUM_PATH=/usr/bin/chromium node tests/browser-galaktik-borsa-v2-cpu.cjs "$k0" "$PWD" "$girdi" /tmp/borsa-cpu.json
N=20 STARS_CHROMIUM_PATH=/usr/bin/chromium taskset -c 2 node tests/browser-galaktik-borsa-v2-cpu.cjs "$k0" "$PWD" "$girdi" /tmp/borsa-cpu-100-tekrar.json
node research/galaktik-borsa-v2/kampanya.cjs "$PWD" s500 16 123 36 /tmp/borsa-kampanya.json "$girdi"
FRAME=1 STARS_CHROMIUM_PATH=/usr/bin/chromium node tests/browser-galaktik-borsa-v2-cpu.cjs "$k0" "$PWD" "$girdi" /tmp/borsa-kare.json
BV_AI_BASELINE=1 STARS_ROOT="$k0" node research/galaktik-borsa-v2/iki-ai.cjs
node research/galaktik-borsa-v2/iki-ai.cjs
node research/galaktik-borsa-v2/ozet.cjs reports/codex/evidence/galaktik-borsa-v2/kampanya
STARS_TEST_WORKERS=2 STARS_CHROMIUM_PATH=/usr/bin/chromium STARS_TEST_LOGS=/tmp/borsa-tam-node node tests/run-all.js
python tools/verify-release.py
```

Kampanya aracında yapay açılış için `ZORLA=1`. Kaydedilmiş doğal borsa devamında bu değişken kapalı. [Ham kanıtlar](evidence/galaktik-borsa-v2/)
