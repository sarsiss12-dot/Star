# SAVAŞ-DİPLOMASİ-FEDERASYON.0 · Ham kanıtlar

Tüm yapay dünyalar test fikstürüdür. İsim / gezegen / kaynak verileri oyun üretiminden gelir. Özgün 2235/09 dosyası bu dizinde yoktur. K0 PR #110’un `5f42a268efb6b85c564066b5074ee6064fe5895b` SHA’sıdır.

## Tekrar komutları

Komutları ürün dalının kökünden çalıştır. `STARS_K0` ve `STARS_ESKI_MAT` değişkenlerine sırasıyla K0 ve `31b3f56f60236cbb06458c2b33088f1b7fc6de9c` salt okunur çalışma kopyalarının yollarını ver. Yerel Playwright ve üretim relay test bağımlılıkları `tests/` altında bulunmalı.

```sh
node tests/savas_diplomasi_federasyon0_test.js
STARS_SDF_ROOT="$STARS_K0" node tests/savas_diplomasi_federasyon0_test.js
STARS_MAT_CONTROL="$STARS_ESKI_MAT" node tests/ozel_materyaller_v2_test.js
python tools/verify-release.py
```

```sh
STARS_SDF_ROOT="$STARS_K0" STARS_OUTPUT=/tmp/sdf-sp node tests/browser-savas-diplomasi-federasyon0.cjs
MP8_SCEN=WF STARS_OUTPUT=/tmp/sdf-wf100 node tests/browser-mp8.cjs
MP8_SCEN=WF MP8_WF500=1 STARS_OUTPUT=/tmp/sdf-wf500 node tests/browser-mp8.cjs
MP8_SCEN=FQ STARS_OUTPUT=/tmp/sdf-fq100 node tests/browser-mp8.cjs
MP8_SCEN=FQ MP8_FQ500=1 STARS_OUTPUT=/tmp/sdf-fq500 node tests/browser-mp8.cjs
MP8_SCEN=Q node tests/browser-mp8.cjs
MP8_SCEN=V node tests/browser-mp8.cjs
MP8_SCEN=J node tests/browser-mp8.cjs
```

```sh
node research/savas-diplomasi-federasyon0/dogal.cjs "$STARS_K0" ulu 9 11 240 /tmp/dogal-100-k0.json
node research/savas-diplomasi-federasyon0/dogal.cjs "$PWD" ulu 9 11 240 /tmp/dogal-100-aday.json
node research/savas-diplomasi-federasyon0/dogal.cjs "$STARS_K0" s500 16 123 120 /tmp/dogal-500-k0.json
node research/savas-diplomasi-federasyon0/dogal.cjs "$PWD" s500 16 123 120 /tmp/dogal-500-aday.json
```

```sh
for save in 100-9-11-m120 500-16-11-m120; do
  N=8 node research/save8-iliski-nan0/ay-cpu-tekrar.cjs "$STARS_K0" "$PWD" \
    "reports/codex/evidence/perf-sinir0/$save.save.gz" "/tmp/sdf-$save.json"
done
STARS_FQ_MATCH_PINS=1 STARS_FQ_LEGACY="$STARS_K0" STARS_OUTPUT=/tmp/sdf-kare node tests/browser-filo-hizli-secim0.cjs --perf
```

## Günlük okuma

- `node-k0.log` yeni kabul koşullarının K0 tepkisidir. İlk satırlar yanlış hedef doktrini ile teklif tarafını ayırır. K0’daki yeni işlevlerin tanımsız olması kontrollü eksikliktir.
- `node-hedef-son.log` adayın son hedefli koşusudur. Önceki günlükler fikstür normalizasyonu ve erken denemeleri de korur.
- `mp100/WF/` ve `mp500/WF/` ayrı profillerde iki oy, savaş ilanı, uygulama ve görüş testini kaydeder. `fq100/FQ/` ve `fq500/FQ/` gerçek hareket emri ile yerel seçimi ayırır. JSON ve günlükte ayna revizyonu, komut sonucu ve sızıntı kontrolü vardır.
- `sp/` ve `sp-son/` üç yatay ekran, iki boyut kolu ve gerçek dokunma verisidir.
- `ozel-materyal-k0-aday.log` V2 öncesi kaynak bekleyen paketin V2 sonrası K0 ile yapılan ilk yanlış kurulumunu saklar. Doğru eski kaynakla koşu `ozel-materyal-eski-aday.log`. `koruma-negatif.log` gerçek kaynak mutasyonlarını reddeder.
- Sıkıştırılmış doğal JSON dosyalarında `energy` dizisi devlet, stok, net enerji ve filo bakımını, `fronts` gerçek günlük olaylarını ve mevcut kayıp sayaçlarını saklar. Her ayın Save8 ve RNG özeti ayrı yazılır.

Eski kayıt yükleme ve otorite karşılaştırması

```sh
mapfile -t eski < <(node -e 'for(const f of ["girdiler","ek-girdiler"]) for(const x of require("./reports/codex/evidence/save8-genel-onarim0/eski/"+f+".json")) console.log(x.file)')
ESKI_YETKI=1 node research/save8-genel-onarim0/eski-kayit.cjs "$PWD" "$STARS_K0" /tmp/sdf-eski-42.json "${eski[@]}"
```

CPU tekrarları ve çağrı sayımları

```sh
N=16 node research/save8-iliski-nan0/ay-cpu-tekrar.cjs "$STARS_K0" "$PWD"   reports/codex/evidence/perf-sinir0/100-9-11-m120.save.gz /tmp/sdf-cpu100-tekrar.json
for save in 100-9-11-m120 500-16-11-m120; do
  node research/savas-diplomasi-federasyon0/cpu-yol.cjs "$STARS_K0" "$PWD"     "reports/codex/evidence/perf-sinir0/$save.save.gz" "/tmp/sdf-yol-$save.json"
done
```

Tam Node taraması iki işçi ve varsayılan 180 saniye paket sınırıyla yürütüldü. İlk küçük galaksi CPU tekrarında ölçüm çakışmasını önlemek için Node işçileri ve çalıştırıcı 55 saniye durdurulup sürdürüldü. Hiçbir paket süre aşımına uğramadı. Tam tarama ham kayıtları, K0'ın 15 doğrudan paketi ve özet biçimi düzeltildikten sonraki filo paketi ayrı kaydedildi.

```sh
STARS_TEST_WORKERS=2 STARS_TEST_LOGS=/tmp/sdf-node-tam node tests/run-all.js
STARS_FQ_LEGACY="$STARS_PR109" STARS_TEST_FILTER=filo_hizli_secim0 STARS_TEST_LOGS=/tmp/sdf-node-filo node tests/run-all.js
```

Bekleyen pusulayla yeni oda kabulü, ilk gerçek insan oyu ve ikinci gerçek insan oyu arasına kayıt/yeni oda adımı koyar. Elde edilen MP4 paketinde kapalı pusula, kabul edilmiş karar veya teslim edilmiş kaynak varsayılmaz.

```sh
MP8_SCEN=WF MP8_WF_RESUME=1 STARS_OUTPUT=/tmp/sdf-wf-kayit100 node tests/browser-mp8.cjs
MP8_SCEN=WF MP8_WF_RESUME=1 MP8_WF500=1 STARS_OUTPUT=/tmp/sdf-wf-kayit500 node tests/browser-mp8.cjs
```
