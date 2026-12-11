# SAVE8-İLİŞKİ-NaN.0 — Devir

Çalışma dalı `codex/stars-save8-iliski-nan0`, [taslak PR #108](https://github.com/sarsiss12-dot/Star/pull/108). Ürün commit'i `c198ff55c07775777d1a3a93819ae06eec5243ec`. K0 `2b36e7229e93c778900ca1d3aaa6fb055467953a`. Kabul durumunun ve bilinen diğer Save8 açıklarının kaydı [sonuç raporunda](SAVE8-ILISKI-NAN0-SONUC.md).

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

Arşivde 30. gün SHA farkı olan beş vaka için alan izi ve 100/9 tohum 42 için iki kesintisiz motorun ilk ayrışması ayrı ölçülür. Isıtılmış CPU tekrarı aynı kayıt girdisini kullanır.

```bash
node research/save8-iliski-nan0/eski-fark.cjs "$K0" "$PWD" "$K/eski-42.json" "$K/eski-5-fark.json"
node research/save8-iliski-nan0/dogal-fark.cjs "$K0" "$PWD" ulu 9 42 180 "$K/ulu-42-kapsam.json"
N=24 node research/save8-iliski-nan0/ay-cpu-tekrar.cjs "$K0" "$PWD" "$p/ulu-11-m120.save.gz" "$K/ulu-tekrar24.json"
```

```bash
node research/save8-iliski-nan0/node-fark.cjs "$K/node-k0/summary.json" "$K/node-aday/summary.json" > "$K/node-fark.json"
NODE_OPTIONS=--require="$PWD/research/save8-iliski-nan0/td8-tani.cjs" STARS_CHROMIUM_PATH=/usr/bin/chromium \
  bash research/ticaret-saha-mp-tamamlama0/regresyon.sh "$K/mp-tani" TD
```

TD8 tanısı 5 saniye sınırını ve sonucu korur. Hücreler süresinde temizlenmezse ek gözlemler yazılır ve aynı hata fırlatılır. Mevcut aday tanısı 3.575 ms'de geçti.
