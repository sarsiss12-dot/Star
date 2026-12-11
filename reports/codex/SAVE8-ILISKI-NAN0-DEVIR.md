# SAVE8-İLİŞKİ-NaN.0 — Devir

Çalışma dalı `codex/stars-save8-iliski-nan0`, PR hedefi `codex/stars-save8-iliski-nan0-gorev`. Ürün commit'i `c198ff55c07775777d1a3a93819ae06eec5243ec`. K0 `2b36e7229e93c778900ca1d3aaa6fb055467953a`. [Taslak PR #108](https://github.com/sarsiss12-dot/Star/pull/108) · [Sonuç raporu](SAVE8-ILISKI-NAN0-SONUC.md)

## Tamamlanan kabul

- Tohum 11 gün 7230 ve 60 günlük devam örneklerinde adayın N/R/R2 Save8 ve RNG verileri eşit. Hedefli aday 4/4, eski v8 kayıtları 42/42. [Kayıt kanıtları](evidence/save8-iliski-nan0/dogal/) · [Eski kayıtlar](evidence/save8-iliski-nan0/eski/)
- 21 doğal kontrol noktasında 105/105 RNG ve R/R2 bayt eşitliği. 500/16 tohum 123 gün 7230'da önceki Konsey gündem yaşı farkı kalıyor. Üç önceki AI ilişki farkı kapanmış. [Matris](evidence/save8-iliski-nan0/dogal/matris.json) · [500/16 tohum 123](evidence/save8-iliski-nan0/dogal/ek/s500-123.json)
- 14 yerel Chromium senaryosunun her biri adayda geçti. İlk TD zaman aşımları K0'da da görüldü. Aynı sınırlarla aday tanısı 10/10. [Chromium kanıtları](evidence/save8-iliski-nan0/mp/)
- Tam Node adayı 286 paket, 7.114 PASS ve 12 pakette önceki 46 assertion FAIL. Adayda yeni hata ve zaman aşımı yok. [Paket farkı](evidence/save8-iliski-nan0/node/fark.json)
- Yalıtılmış 100/9 ay CPU p95 farkı −%4,6, 500/16 p95 farkı −%0,2. Önceki 100/9 ay CPU sıçraması adayın yalıtılmış tekrarında görülmedi. Ay sonu K0/aday Save8 ve RNG eşit. [CPU kanıtları](evidence/save8-iliski-nan0/cpu/)

## Açık ve koşulmayan kontroller

Genel Save8 kabulü açık. Canlı görüş, askerî erişim, gelir ağı ayrıntısı, Konsey gündem yaşı ve kayıt bayt sırası için önceki kararlar ayrı. TD6/TD8 zaman aşımlarının iç nedeni açık. 19 tarihsel Node eşdeğerlik paketi kendi eski kontrol kökü olmadan NOT RUN. Fiziksel Android, LAN, WAN ve canlı Render NOT RUN. [Açık bulgular](SAVE8-ILISKI-NAN0-SONUC.md#açık-bulgular) · [Aday Node özeti](evidence/save8-iliski-nan0/node/aday-summary.json)

## Yeniden üretim

Aşağıdaki komutlar çalışma dalında, repo kökünden çalışır. `K0` ayrı çalışma ağacını, `K` kanıtlar için boş geçici dizini gösterir.

```bash
git worktree add --detach ../Star-save8-iliski-k0 2b36e7229e93c778900ca1d3aaa6fb055467953a
K0=$(realpath ../Star-save8-iliski-k0)
K=$(mktemp -d)
IZ=1 KESIT="$K/k0" node research/save8-iliski-nan0/dogal.cjs "$K0" ulu 9 11 240 "$K/k0-iz.json"
node research/save8-iliski-nan0/dogal.cjs "$K0" ulu 9 11 240 "$K/k0-yalin.json"
IZ=1 KESIT="$K/aday" node research/save8-iliski-nan0/dogal.cjs "$PWD" ulu 9 11 240 "$K/aday-iz.json"
node research/save8-iliski-nan0/kapsam.cjs "$K" > "$K/kapsam.json"
STARS_CONTROL_ROOT="$K0" node tests/save8_iliski_nan0_test.js
STARS_ROOT="$K0" STARS_CONTROL_ROOT="$K0" node tests/save8_iliski_nan0_test.js
python3 tools/verify-release.py
```

İkinci hedefli Node komutu K0'da beklenen başarısızlığı üretir. C2 doğrulanmadan geniş koşu başlatılmadı. Kaynak ve araştırma araçları Save8 biçimi, MP paketi/protokolü ve sürüm kimliğini korur. Canlı yayın için ayrı karar gerekir.

## Kabul koşuları

C4 arşiv listeleri PR #107'nin denetlenmiş 34 + 8 Save8 v8 girdisini kullanır. Sonraki komut ayrıca bu işte yeniden üretilen, iki `null` ilişki taşıyan K0 kaydını adayda yükle–kaydet–yükle olarak izler.

```bash
mapfile -t eski < <(node -e 'for(const f of ["girdiler","ek-girdiler"]) for(const x of require("./reports/codex/evidence/save8-genel-onarim0/eski/"+f+".json")) console.log(x.file)')
node research/save8-genel-onarim0/eski-kayit.cjs "$PWD" "$K0" "$K/eski-42.json" "${eski[@]}"
GOZLEM=ay node research/save8-genel-onarim0/nr.cjs "$PWD" "$K/k0-7215.5.save.gz" 0 60 "$K/eski-K0-devam.json"

mkdir -p "$K/ek"
for tohum in 42 123; do
  node research/save8-iliski-nan0/dogal.cjs "$PWD" ulu 9 "$tohum" 60,120,180,204,240 "$K/ek/ulu-$tohum.json"
  node research/save8-iliski-nan0/dogal.cjs "$PWD" s500 16 "$tohum" 60,120,180,204,240 "$K/ek/s500-$tohum.json"
done
node research/save8-iliski-nan0/matris.cjs reports/codex/evidence/save8-genel-onarim0/e2 "$K/ek" > "$K/matris.json"
```

Chromium yerel relay koşuları sırayla ve ayrı host/misafir tarayıcı bağlamlarında çalışır. Her iki Node çalışma ağacında aynı `tests` bağımlılıkları erişilebilir olmalı.

```bash
STARS_CHROMIUM_PATH=/usr/bin/chromium bash research/ticaret-saha-mp-tamamlama0/regresyon.sh "$K/mp" DA DB N R J I TD TD500 BR BR500 AM AM500 TE TE500
(cd "$K0" && STARS_TEST_WORKERS=3 STARS_TEST_TIMEOUT_MS=180000 STARS_TEST_LOGS="$K/node-k0" node tests/run-all.js)
STARS_TEST_WORKERS=3 STARS_TEST_TIMEOUT_MS=180000 STARS_TEST_LOGS="$K/node-aday" node tests/run-all.js
```

Node çıktısında FAIL, TIMEOUT ve NOT RUN durumları ayrıdır. Ağ yalıtımlı ilk çalıştırma `spawnSync git EPERM` verdiği için koşu kesildi. Karşılaştırma aynı Node sürümünde ve iki ağaçta aynı ayarlarla başlatıldı.

```bash
p=reports/codex/evidence/p56-kabul0/perf/girdi
N=12 OUT="$K/ay-aa.json" node research/save8-genel-onarim0/yukleme-abba.cjs "$K0" "$K0" "$p/ulu-11-m120.save.gz" "$p/s500-11-m120.save.gz"
N=12 OUT="$K/ay-ab.json" node research/save8-genel-onarim0/yukleme-abba.cjs "$K0" "$PWD" "$p/ulu-11-m120.save.gz" "$p/s500-11-m120.save.gz"
node research/save8-iliski-nan0/iliski-cpu.cjs "$K0" "$PWD" "$K/iliski.json"
```

Arşivde 30. gün SHA farkı olan beş vaka için alan izi ve 100/9 tohum 42/123 için iki kesintisiz motorun ilk ayrışması ayrı ölçülür. Son 100/9 CPU tekrarını kampanya, Chromium ve Node taramaları kapandıktan sonra çalıştır. Örnekte makinede kullanılan çekirdek 2.

```bash
node research/save8-iliski-nan0/eski-fark.cjs "$K0" "$PWD" "$K/eski-42.json" "$K/eski-5-fark.json"
node research/save8-iliski-nan0/dogal-fark.cjs "$K0" "$PWD" ulu 9 42 180 "$K/ulu-42-kapsam.json"
node research/save8-iliski-nan0/dogal-fark.cjs "$K0" "$PWD" ulu 9 123 120 "$K/ulu-123-kapsam.json"
N=24 node research/save8-iliski-nan0/ay-cpu-tekrar.cjs "$K0" "$PWD" "$p/ulu-11-m120.save.gz" "$K/ulu-tekrar24.json"
N=20 OUT="$K/ulu-izole-aa.json" taskset -c 2 node research/save8-genel-onarim0/yukleme-abba.cjs "$K0" "$K0" "$p/ulu-11-m120.save.gz"
N=20 OUT="$K/ulu-izole-ab.json" taskset -c 2 node research/save8-genel-onarim0/yukleme-abba.cjs "$K0" "$PWD" "$p/ulu-11-m120.save.gz"
```

```bash
node research/save8-iliski-nan0/node-fark.cjs "$K/node-k0/summary.json" "$K/node-aday/summary.json" > "$K/node-fark.json"
NODE_OPTIONS=--require="$PWD/research/save8-iliski-nan0/td8-tani.cjs" STARS_CHROMIUM_PATH=/usr/bin/chromium \
  bash research/ticaret-saha-mp-tamamlama0/regresyon.sh "$K/mp-tani" TD
```

TD8 tanısı 5 saniye sınırını ve sonucu korur. Hücreler süresinde temizlenmezse ek gözlemler yazılır ve aynı hata fırlatılır. Mevcut aday tanısı 3.575 ms'de geçti.
