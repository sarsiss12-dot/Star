# STARS · KÜLTÜR-V3-KALİTE.0 devir

Çalışma dalı `codex/stars-kultur-v3-kalite0`. Baz PR #138 `621aae42d25123598582538eafbb9b0cd485c88a`. Kontrol #134 `d28cd5657de48061565b6ec37818ed5d8053e529`. Görev `f3c001bda923cb2220d0f03b9c2593a5e07d8893`. İlk ürün commit'i `e4af4b207748d2bee28793076975c596eaaa6e77`. Esas sonuç ve devam koşulları [sonuç raporunda](KULTUR-V3-KALITE0-SONUC.md).

## İşlem yolu

- Aylık tedarik kartı `economy.js` içindeki `cultureSupplyRows` ile oluşturulur. Misafirde host'un var olan kendi stok ve net bilgisi ile görünür liman hacmi kullanılır. Gizli yabancı kapasitenin yerel hesapta yokluğu daha küçük bir öneri verebilir.
- `cultureCommand` türü `tedarik_agi`, bekleyen kültür işidir. `cultureTable` tarafın gerçek `yanit` komutunu bekler. Son imza bir adet `executeDeal` ile normal Commerce sözleşmesini açar. Kaynaklar teslim sırasıyla hareket eder.
- Eski `fuar_ac` bekleyen işleri ve `fuar` işlerinin kuralları kayıt için durur. Yeni fuar komutu açılmaz. #138 okuyucusunda yeni `tedarik_agi` türü yoktur. V8 ve MP sürüm numaraları aynıdır, farklı çalışma zamanı hash'lerine ilişkin üretim koruması devam eder.
- Boyutsal Lojistik BB2 ve türevlerinin uygulaması için [denetim matrisi](KULTUR-V3-KALITE0-DENETIM.md) ve sonuçtaki sivil ikmal senaryosunu kullan.

## Tekrar komutları

Kontrol köklerini gerçek SHA'larında ayrı çalışma ağaçlarına al. `K134`, `K138`, `K500`, `K100` ve `EV` değişkenlerini sırasıyla iki kontrol kökü, iki kontrollü Save8 ve kanıt klasörüne ayarla. Arşiv kampanya kayıtları rapor paketine katılmaz. Normal motor koşuları için Node, dokunma ve relay için Playwright + Chromium gereklidir.

```bash
KV3_ONLY='ET[0-3]|BB[0-3]' node tests/kultur_v3_agaclar3_test.js
node tests/kultur_v3_agaclar3_mp_test.js
node research/kultur-v3-kalite0/katalog.cjs
node research/kultur-v3-kalite0/tedarik-kiyas.cjs "$K138" .
KV3_SUPPLY=1 STARS_OUTPUT="$EV/sp" node tests/browser-kultur-v3-agaclar3-sp.cjs
MP8_SCEN=KV MP8_KV_SUPPLY=1 STARS_OUTPUT="$EV/mp100" node tests/browser-mp8.cjs
MP8_SCEN=KV MP8_KV_SUPPLY=1 MP8_KV500=1 STARS_OUTPUT="$EV/mp500" node tests/browser-mp8.cjs
node research/kultur-v3-kalite0/kapali-kabul.cjs "$K134" "$K138" . "$K500" 2
node "$K138/research/kultur-v3-agaclar3/etkin-kayit.cjs" "$K500" /tmp/kalite-etkin.save
node research/kultur-v3-kalite0/stres.cjs "$K138" /tmp/kalite-etkin.save 2
node research/kultur-v3-kalite0/stres.cjs . /tmp/kalite-etkin.save 2
node research/kultur-v3-kalite0/stres-ayrisma.cjs "$K138" /tmp/kalite-etkin.save frame
node research/kultur-v3-kalite0/stres-ayrisma.cjs . /tmp/kalite-etkin.save frame
STARS_TEST_WORKERS=2 STARS_TEST_LOGS="$EV/node" node tests/run-all.js
python tools/verify-release.py
```

Donanım ölçümünde Chromium, Node regresyon ve başka CPU koşularını kapat. Pahalı arşivler nedeniyle kısmi Git çalışma alanında tarihsel test fikstürleri ve arşiv commit'leri eksik olabilir. Böyle bir paketi orijinal fikstür/köküyle koş. Kullanıcının ve repo kurallarının istediği ham FAIL ayrımını koru. Eski 104 toplamı, #138 raporunun referansı. Bu oturumda doğrudan karşılaştırılan testler kendi ham günlüklerinde gösterilir.

Yoğun kayıt eşdeğerliği için `frame` kullan. Zamanlama dışında bırakılan keşif yenilemesinin, eski performans düzeneğinde yükleyicinin temizlediği bayat keşif hedeflerini bırakabildiği kanıtlandı. 96 iş girdisi 500 sistem, tohum 123 ve gün 7200 otomatik kampanya fikstüründen türetildi. Girdinin SHA-256 değeri ham stres JSON dosyalarında. Eski #138 raporunun 11 imzalı kaydı bu tekrarın girdisi değildi.
