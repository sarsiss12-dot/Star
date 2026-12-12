# Filo Hızlı Seçim.0 — Kanıt ve tekrar komutları

Temel kaynak PR #109 `feccd508c0485a0d2c7318e61f2bdb264a22b409`. Aday ürün ve test commit'i `3154605440ce7d8eda326743a8566fc776cbcb7b`. Chromium testlerini sırayla çalıştır. `STARS_FQ_LEGACY` için PR #109 commit'inin ayrı Git worktree kökünü kullan. Chromium ile Playwright bağımlılıkları için mevcut depo test düzeni kullanılır.

```bash
export STARS_FQ_LEGACY=/workspace/Star-ozel-materyaller-v2
export STARS_MAT_CONTROL=/workspace/Star-save8-iliski-nan
export STARS_CHROMIUM_PATH=/usr/bin/chromium
export STARS_OUTPUT="$PWD/reports/codex/evidence/filo-hizli-secim0"
node tests/filo_hizli_secim0_test.js
node tests/browser-filo-hizli-secim0.cjs
MP8_SCEN=FQ STARS_OUTPUT="$STARS_OUTPUT/mp-100" node tests/browser-mp8.cjs
MP8_SCEN=FQ MP8_FQ500=1 STARS_OUTPUT="$STARS_OUTPUT/mp-500" node tests/browser-mp8.cjs
node tests/browser-filo-hizli-secim0.cjs --perf
node tests/ozel_materyaller_v2_test.js
python3 tools/verify-release.py
```

- `mobil.json` her çözünürlük için kamera, görünür alan ve dokunma denetimini içerir. Üç PNG, dokunmalı Chromium ekran görüntüsüdür.
- `mp-100.log` ve `mp-500.log` üretim kipli yerel relay turunu kaydeder. `mp-*/FQ/mp8-FQ.json` her koltukta kamera, emir sıra numarası, Save8/RNG özeti ve ayna denetimlerini içerir. Fikstür filoları host motorunda mevcut `newFleet` işleviyle üretildi. Pin ve seçim ile B'nin hareket emri gerçek Chromium dokunmalarından geldi.
- `node-hedef.log` gerçek aynı filo hareket emri uygulanarak üç aylık eşlenmiş Save8 SHA-256 ve RNG sonuçlarını içerir.
- `performans.json` A/A ve ABBA/BAAB tekrarlarında tek tek çizim, rAF aralığı ve arayüz sürelerini milisaniye cinsinden içerir. Chromium başsız ve yerel, galaksi ay başında ve duraklatılmıştır. Aynı Save8 ve RNG her ölçekte bütün kollarda doğrulanır. A kontrolünde hızlı seçim bulunmaz, B adayında 9 sabit filo vardır.
- `regresyon/node-cikis.tsv` ilk 17 paketlik karşılaştırmayı, `regresyon/node-koruma-tekrar.tsv` altı kaynak koruma paketini listeler. Ortak iki pakette son tekrar geçerlidir. A ve B harfleri PR #109 kontrolü ve adayı gösterir.
- `regresyon/browser-reinf-route0-sp*.log` özgün takviye testi sonuçlarıdır. `regresyon/reinf-probe-A.log` ilk tur danışmanı `#modal` öğesinin dokunmayı aldığını gösterir. `regresyon/reinf-son-*.log` fikstür düzeltmesiyle gerçek düğme ve gerçek takviye zincirini kaydeder. Tekrar için aynı aday test dosyasını iki kez çalıştır. Kontrol turunda `STARS_ROOT="$STARS_FQ_LEGACY"`, aday turunda `STARS_ROOT="$PWD"` kullan.

```bash
STARS_ROOT="$STARS_FQ_LEGACY" STARS_OUTPUT=/tmp/stars-fq-reinf-a node tests/browser-reinf-route0-sp.cjs
STARS_ROOT="$PWD" STARS_OUTPUT=/tmp/stars-fq-reinf-b node tests/browser-reinf-route0-sp.cjs
```

Bazı Node çıktıları terminal boşlukları dahil baytları aynen korumak için `.log.gz` olarak saklanır.
