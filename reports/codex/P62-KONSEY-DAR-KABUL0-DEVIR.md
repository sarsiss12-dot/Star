# P62-KONSEY-DAR-KABUL.0 devir

Görev tabanı `259fa1ef09fef59431e2072c4bb47ac0856bc1d7`. Uygulama dalı `codex/stars-p62-konsey-dar-kabul0`. Kollar P60 `8efcd52d`, ilk dar deney `bf910074`, son dar aday `8407f345` ve geniş P61 `e5eae13c`. Uygulama kaynağı `38511a77` ile son dar çalışma zamanı arasında oyun dosyaları birebir. [Sonuç raporu](P62-KONSEY-DAR-KABUL0-SONUC.md) · [Taslak PR #93](https://github.com/sarsiss12-dot/Star/pull/93)

## Tekrar üretme

- Sabit oyun kökleri `git archive` ile alınır. K1 bağımsız deney commit'i için P60 üzerindeki [tam yama](evidence/p62-konsey-dar-kabul0/k1-son-p60-yamasi.diff.gz) kullanılabilir. Tam Node karşılaştırması eski kaynaklara `git show` yapan paketler için Git metadata'sı olan sabit kopya kullanır.
- `STARS_ROOT=<kök> node tests/p62_konsey_dar_test.js`. Geniş K2'nin kesin sıra beklentileri için `STARS_P61_POLICY=broad STARS_ROOT=<k2> node tests/p61_konsey_borsa_test.js`. Kanonik K0 negatif kontroldür.
- `STARS_CONTROL_ROOT=<7ad51e05> node tests/p60_borsa_dogal_equivalence_test.js`.
- `STARS_TEST_WORKERS=1 STARS_TEST_TIMEOUT_MS=180000 STARS_TEST_LOGS=<dizin> node tests/run-all.js`. Eski adaptör karşılaştırması `node research/p59-borsa-ilan0/legacy-off.cjs <json> 1`.
- `MP8_SCEN=CB STARS_CHROMIUM_PATH=/usr/bin/chromium STARS_OUTPUT=<dizin> node tests/browser-mp8.cjs`. Konseyde B'nin açık oy sırasında ağı kesilir, sonra aynı devletle döner. Yerel relay ve gerçek Chromium.
- `bash research/p62-konsey-dar-kabul0/kampanya.sh <çıktı> <kök> <SHA> '123 240 s500 16' '42 240 ulu 9'`. Doğal koşuda `P59_FORCE_BORSA` yok. Kontrollü kolda `P59_FORCE_BORSA=24`, süre 120 ay.
- `python research/p62-konsey-dar-kabul0/ozet.py <k1-doğal-dizin> [--k0 <dizin>] [--k2 <dizin>]`. K0 ve K2 için doğrulanmış arşivler varsayılan karşılaştırmadır. İsteğe bağlı dizinlerde tamamlanmış dünya önceliklidir.
- `node research/p62-konsey-dar-kabul0/perf.cjs <k0> <k1> <k2> <çıktı.json> 48=<girdi.save> 72=<yoğun-girdi.save>`. İşçiler eşit ısıtılır. A/B ve A/C sırası ters tekrarlanır. A/A ayrı süreçtir. Fiziksel benchmark öncesi diğer Node/Chromium koşuları tamamlanır.
