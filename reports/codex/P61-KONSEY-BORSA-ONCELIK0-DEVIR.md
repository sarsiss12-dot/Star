# P61-KONSEY-BORSA-ÖNCELİK.0 devir

Görev dalı `413c12d1e04371f9f26d94c80f22f4f25a7f40cf`, P60 `8efcd52d14960c2a22788056c6d0a45e716faa3c` üstüne yalnız görev metnini ekliyor. Ürün dalı `codex/stars-p61-konsey-borsa0`. Çalışma zamanı `b470fd4e2402d519035e82f1240b5ef23f3399b6`. [Taslak PR #92](https://github.com/sarsiss12-dot/Star/pull/92)

- Konsey kampanyası yalnız kendi teklifini tüketir. Save8 dönüşünde teklif kimliği yasa ve sponsorla bulunur. Ölü ya da ayrılan sponsor kampanyayı otomatik oylatamaz.
- Olağan teklifte bir Konsey aralığı ve iki geçerli destekçi bekleme önceliği sağlar. İlk yasa ve aktif kriz birleşmesi önde. İlk parya fırsatı korunur. Ardışık parya oturumu, beklemiş olağan teklifin önünü kapatamaz. Ağırlıklar ve oy eşiği değişmedi.
- Destekçi oyunu bir kez kullanır. Önceden kayıtlı oy karar zarının sayısını değiştirmez. Borsa için P60 ekonomik ihtiyacı gerekir. Oyuncu tasarısında insanın kararı ayrıca beklenir.
- Save8 v8, MP paket 4, protokol 1. Ek Save8 alanı ve yeni yayın kimliği yok. Önceki p58 geri dönüşünde borsa sözleşmesinin beklemede kalması bilinen kısıt.

## Tekrar üretim

`<p60>` sabit `8efcd52d`, `<p59>` sabit `7ad51e05`, `<aday>` raporda belirtilen çalışma zamanı. Tarayıcı kontrolleri yerel relay ile sıralı çalışır.

```bash
node tests/p61_konsey_borsa_test.js
STARS_ROOT=<p60> node tests/p61_konsey_borsa_test.js
STARS_CONTROL_ROOT=<p59> node tests/p60_borsa_dogal_equivalence_test.js
MP8_SCEN=CB STARS_CHROMIUM_PATH=/usr/bin/chromium STARS_OUTPUT=/tmp/stars-p61-cb node tests/browser-mp8.cjs
STARS_TEST_WORKERS=1 STARS_TEST_TIMEOUT_MS=180000 STARS_TEST_LOGS=/tmp/stars-p61-node node tests/run-all.js
node research/p59-borsa-ilan0/legacy-off.cjs /tmp/stars-p61-adaptorsuz.json 1
bash research/p61-konsey-borsa0/kampanya.sh <çıktı> <kök> <kök-SHA> '123 240 s500 16' '23 240 s500 16' '123 240 ulu 9'
node research/p61-konsey-borsa0/iz.cjs <kök> <girdi.save> 105 0 <çıktı.json>
python tools/verify-release.py
```

Doğal kolda `P59_FORCE_BORSA` ayarı yoktur. Kontrollü fiziksel teslimat kolu aynı kampanya komutuyla `P59_FORCE_BORSA=24` kullanır. `iz.cjs` dördüncü parametresi 0 iken plasebo uygulamaz. Pozitif değer, belirtilen mutlak ayda yalnız bir RNG çekimidir. [Kanıtlar](evidence/p61-konsey-borsa-oncelik0/)
