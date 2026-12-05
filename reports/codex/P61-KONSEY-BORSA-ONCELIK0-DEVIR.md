# P61-KONSEY-BORSA-ÖNCELİK.0 devir

Görev dalı `413c12d1e04371f9f26d94c80f22f4f25a7f40cf`, P60 `8efcd52d14960c2a22788056c6d0a45e716faa3c` üstüne yalnız görev metnini ekliyor. Ürün dalı `codex/stars-p61-konsey-borsa0`. Son çalışma zamanı `e5eae13ceead43a159d56059e5c2333045d6b0d8`. [Taslak PR #92](https://github.com/sarsiss12-dot/Star/pull/92)

- Konsey kampanyası yalnız kendi teklifini tüketir. Save8 dönüşünde teklif kimliği yasa ve sponsorla bulunur. Ölü ya da ayrılan sponsor kampanyayı otomatik oylatamaz. İkame yasa kendi üç aylık kampanyasını alır.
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

Aşağıdaki komut aday ve P60 aynı kayıt üzerindeyken dört eşit ısınmış işlemde ABBA/A/A CPU ölçümü alır. Gzip kayıt yoluyla da beslenebilir. Konseyin tam oturum kanıtları ve hassas ölçüm kayıtları sonuç raporundadır.

```bash
SAMPLES=24 node research/ticaret-temas0/performans.cjs <p60> <aday> <çıktı.json> <s500-123-120.save> <s500-123-m180-dogal-p60.save>
node research/p61-konsey-borsa0/stres.cjs <p60> <aday> <girdi.save> <çıktı.json>
node research/p61-konsey-borsa0/konsey-prof.cjs <kök> <s500-123-120.save> > <çıktı.json>
python research/p61-konsey-borsa0/ozet.py reports/codex/evidence/p61-konsey-borsa-oncelik0/dogal
```

Beş plasebo için aynı 500/123 ay 60 girdisinde `iz.cjs` son ayı 180 ve çekim ayını ayrı ayrı `72 84 96 108 120` alır. Çekimsiz P60 ve adayda çekim ayı `0`. Girdi ve rapordaki 120/180. ay performans girdileri ortak kanıt klasöründe sıkıştırılmıştır. `iz.cjs` ile stres aracına vermeden önce `gzip -dc` ile açın. Doğal tabloda 100/11 ve 100/42 son çalışma zamanında baştan koşuldu. Diğer sekiz koşuda son değişikliğin dalına ulaşılmadığı, kapanan her kampanyanın kendi yasasını oylamasıyla doğrulandı. İki kaynak kimliği ham JSON'da kayıtlıdır.

## Teslim durumu

- **KISMEN.** 10 doğal galaksi tamamlandı. İlk 240 ayın doğal borsa sonucu 2/10 ve 286 fiziksel teslimat. 500/123'ün 300. aya Save8 devamında ayrıca 8 teslimat var. 500/404'ün son kaynakla 150. aydan tekrarı aynı açılış ve teslimatı üretti.
- Tam Node 269 paket, 6.977 PASS / 46 tarihsel FAIL. 13 NOT RUN; P60 borsa eşdeğerliği ayrı olarak 6/0. Chromium Konsey 3/0, MP 86/0, mobil 18/0 ve PWA 27/0.
- Doğal oyun ve ekonomi/CPU kapıları açık. P61 bu taslakta kalır. Oyun sürümü `96h10p58 / MP.8.9b57`. Fiziksel Android, LAN, uzak internet ve canlı Render NOT RUN.
- 500/123 uzatması için `iz.cjs <aday> <s500-123-240.save> 300 0 <çıktı.json>`. 500/404 tekrarında aynı komut `<s500-404-150.save> 180 0` alır ve doğal oyun sonunda durur.
- Yalnız P61 kapsamında açık teknik karar, bekleme önceliğinin 500/11, 500/123 ve 500/404 üzerindeki etkisini sabit kampanya/oy düzeltmeleriyle ayrı ölçmek. [Sonuç ve kabul matrisi](P61-KONSEY-BORSA-ONCELIK0-SONUC.md)
