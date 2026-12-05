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

## Ham kanıtların konumu ve mevcut karar

K0/K1 tam Node günlükleri birer tar arşivinde, ham özet ve iki adaptör modu ayrı dosyalar halinde. P60 için 268/6.970/46, son K1 için 270/6.984/46. İlk adayın kesilen koşusu bunlara dahil değil. P62'daki 13 eşdeğerlik NOT RUN paketi P60 ile aynı. Son K1'de sabit P59 köküyle P60 borsa eşdeğerliği ayrıca 6/0.

[Kanıt dizini](evidence/p62-konsey-dar-kabul0/) içinde on K1 doğal galaksisi, üç ayrıntılı K0 doğal tekrarı, K2'nin 297. ay açılış izi ve altı 24. ay yapay açılış koşusu bulunuyor. Doğal K1 kaynak alanı 100/42 ve 500/404 için bilinçli olarak ilk dar SHA: borsa kampanyası bu iki dünyada hiç çalışmadı. Son K1'in 500/123 sonucu 171. ayda açılış, 240. ayda 525 gerçek teslimat. Sabit K0 341, geniş K2 240. ayda 0 ve 300. ayda 8 teslimat. Başlangıç gözlemci SHA'sı kanıttaki `gozlemci.sha256` ile yeniden üretilebilir. İlk oy karşılaştırması aynı RNG'yi kullanır. Son K1'in 60→105 tekrarındaki her ay 60→180 koşusunun karşılık gelen Save8/RNG satırıyla birebir.

100/9 ay 120 girdisi [P56 arşivinde](evidence/p56-kabul0/perf/girdi/ulu-11-m120.save.gz). 500/16 kapalı, doğal açık ve 64 ilan girdileri [P61 arşivinde](evidence/p61-konsey-borsa-oncelik0/perf/girdi/). İlk dosya doğrudan gzip olarak, 500/16 girdileri ham Save8'e açılarak kullanılır. Yapay açık ve gerçek savaş üstüne altı teklifli kayıt P62 kanıtında. Girdi SHA'ları `perf/abba.json.gz` içindedir. `STARS_ROOT` ile SP aynı Chromium senaryosu K0, son K1 ve geniş K2 üzerinde tekrarlandı. Başarısız ilk U5 ve O ölçümleri ayrı saklandı.

500/42 savaş zinciri için `node research/p62-konsey-dar-kabul0/savas-kesiti.cjs <kök> <180.ay.save> 205 <çıktı.json> [bare]`. Gözlemci yalnız başarılı savaş hedefi işlemlerinin gerçek Etki hareketini ölçer. `bare` kontrolü Save8/RNG ve cephe dizisinin gözlemciden etkilenmediğini sınar. Bu tekrar daha önceden ortak kayıt haline getirilmiş bir siyasi dünya içindir. Genesis kampanyasına eklenmez.

Oyun sürümü ve manifest doğrulaması `96h10p58 / MP.8.9b57`, Save8 v8, MP paket 4, protokol 1. P60/P59 açık borsa performans riski, 500/42 savaş uç değeri ve fiziksel Android, LAN, uzak internet ile canlı Render saha kapsamı açıktır. P62'de yeni ürün sürümü veya ZIP yok. Açık kabul kapılarını [sonuç raporundan](P62-KONSEY-DAR-KABUL0-SONUC.md) izle.

Son stres tekrarları 72'şer örnekle tamamlandı. Altı teklifli savaş +%4,99, 64 ilan −%1,20. 500/42 ortak Save8 tekrarında üç kolun cephe sayıları 32/8/8 ve savaş hedefi Etki ödemeleri 70/45/45. Gözlemcisiz K1 aynı sonucu verdi. 500/42 doğal savaş farkı ve sınırdaki CPU ile genel karar KISMEN. [Son ölçümler](evidence/p62-konsey-dar-kabul0/perf/) · [Savaş kesiti](evidence/p62-konsey-dar-kabul0/savas-kesiti/)
