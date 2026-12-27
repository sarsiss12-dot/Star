# STARS · KÜLTÜR-V3-KALİTE.1 devir

Dal `codex/stars-kultur-v3-kalite1`. Taban PR #139, `5fc1d5d9e9244e09748eaf733d63d60ff81e4114`. Görev `codex/stars-kultur-v3-kalite1-gorev`. Sonuç: [rapor](KULTUR-V3-KALITE1-SONUC.md). Portal: [tasarım kararı](KULTUR-V3-PORTAL-TASARIM-KARARI.md).

## Kod yolu

**Liman imtiyazı (ET0).** `kira` kaydına üç isteğe bağlı alan eklendi: `b` kendi liman, `pay` 30 günlük yön başına yük, `ucret` 100 birimde Enerji (5 ya da 10). `pay` taşımayan kayıt eski temsilciliktir ve eski hakkını (bir ek sözleşme) süresi dolana dek korur.

- `cultureConcession(a,b,bacak)`: canlı imtiyazı bulur.
- `Commerce.freightPlan`: ticaret anlaşması eksikse imtiyazla sözleşme açar, `c.imt=[kiracı, imtiyaz no]` yazar.
- `cultureCargoHalt`: her yüklemeden önce hakkı ve 30 günlük payı denetler.
- `cultureConcessionPay`: ücreti yükleme anında bir kez aktarır.
- Yoldaki konvoy `v.imt=1` taşır ve imtiyaz bitse de teslim edilir.

**Ticaret Merkezi (ET1).** Öneri `araci_oner`, süren iş `araci`.

- Alım ve satış ayrı, tek seferlik kargo sözleşmeleridir. Kaynak ve hedef limanları açık yazılır.
- `Commerce.concessionWith(im,fn)` bu sözleşmeleri imtiyaza bağlar; ücret ve pay böylece işler.
- `cultureConvoyDone`: varan alım malını stoktan depoya (`w.d`) taşır.
- `culturePledgeOpen/Close`: satış partisini yalnız gerçek yükleme anında depodan çıkarır.
- `cultureBrokerFree`: bütün kapanışlarda depoyu bir kez stoğa döndürür, yüklenmemiş sözleşmeyi iptal eder.
- `cultureBrokerBan`: iki ortak arasındaki savaş, ambargo ve doktrin yasağını denetler.

Kayıt alanlarına `q`, `p`, `e`, `vic` adını verme. Bunları öneri tablosu ve ayna farklı anlamda okur.

## Tekrar komutları

`K134`, `K139` kontrol kökleridir. `K100`, `K500` arşiv kayıtlarıdır (`reports/codex/evidence/perf-sinir0/{100-9-11,500-16-11}-m120.save.gz`, açılmış). `KET` 500 sistemlik etkin kültür kaydıdır.

```bash
node tests/kultur_v3_kalite1_test.js
```

```bash
node tests/kultur_v3_kalite1_mp_test.js
```

```bash
node research/kultur-v3-kalite1/ticaret-kiyas.cjs "$K139" .
```

```bash
node research/kultur-v3-kalite1/dogal-fiyat.cjs "$KET"
```

```bash
KV3_SUPPLY=1 STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium node tests/browser-kultur-v3-agaclar3-sp.cjs
```

```bash
MP8_SCEN=KV MP8_KV_SUPPLY=1 STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium node tests/browser-mp8.cjs
```

```bash
node research/kultur-v3-kalite0/kapali-kabul.cjs "$K134" "$K139" . "$K500" 2
```

```bash
node research/kultur-v3-kalite0/stres.cjs . "$KET" 3
```

500 sistemli MP koşusu için `MP8_KV500=1` ekle. Chromium koşularını sırayla çalıştır, işlemci ölçümünde başka koşu bırakma.

## Sıradaki dar görev

Raporun son bölümünde. BB2 ve portal için sıra ve kabul koşulları portal belgesinin 5. ve 7. bölümlerinde.
