# CODEX-TİCARET-TEMAS.0 araştırma araçları

Referans `ec0fa3b72c65b2a2a7cd1f8143da6e99fbd4cb28`. Aday kodu ve kanıtları [PR #85](https://github.com/sarsiss12-dot/Star/pull/85) üzerinde.

```bash
STARS_EXPECT_CONTACT=1 node research/ticaret-temas0/temas.cjs <p57-kontrol-kökü> .
node tests/ticaret_temas0_test.js
bash research/ticaret-temas0/matris.sh <p57-kontrol-kökü> . <sonuç-dizini>
python research/ticaret-temas0/ozet.py <sonuç-dizini>
node research/ticaret-temas0/ayristirma.cjs . <ayrıştırma-dizini>
SAMPLES=12 node research/ticaret-temas0/performans.cjs <p57-kontrol-kökü> . p95.json reports/codex/evidence/p56-kabul0/perf/girdi/{ulu-11-m120,s500-11-m120,s500-11-m180}.save.gz
MP8_SCEN=T MP8_TEMAS0=1 node tests/browser-mp8.cjs
MP8_SCEN=TZ MP8_TRADE_FINAL=1 node tests/browser-mp8.cjs
MP8_SCEN=I MP8_I_MIN=8 SCALE0_MP='{"size":"ulu","ai":9}' node tests/browser-mp8.cjs
MP8_SCEN=I MP8_I_MIN=15 node tests/browser-mp8.cjs
STARS_TEST_WORKERS=2 STARS_TEST_TIMEOUT_MS=180000 STARS_TEST_LOGS=<node-günlükleri> node tests/run-all.js
```

Kampanya gözlemi ürün kuralına yazmaz. Fiziksel ilk temas, `arrive` içinde karşılıklı kayıt kuran gerçek varıştır. Paylaşımlı temas, hedefin canlı sağlayıcı görüşüyle açıkça seçilmesine ve aynı filo/hedefin varışına bağlanır. Kaynak-devlet-ay ve tekrar eden ret olayı benzersiz fırsat sayısı değildir. Teslimatlar gerçek terminal makbuzdan sayılır. Erken oyun sonu durumunda kontrol ve aday karşılaştırması ortak ay sınırına kadar yapılır.

İlk Save8 ve yeniden oynatım izleri `temas-ve-ticaret.json` içindedir. Sınırlı altyapı, stok ve ilişkiler aynı kontrollü fikstürde kurulur. Ticaret paktı, transit izni ve iki yönlü imza mevcut ürün motorundan geçer. Doğal koşu ve kontrollü sonuç ayrı yorumlanır.

Misafir ticaret zinciri başlangıçtaki sınır ve stok koşullarını aynı fikstürle kurar. Kontrol ve adayda paktın onayı, fiziksel yükün imzası ve iki makbuz mevcut motor yollarından geçer. Pakt ve kargo için iki ayrı aylık değerlendirme kullanılır. T6'nın yeni oda senaryosunun koşullarını korumak için bu özel ticaret fikstürü ayrı Chromium çağrısıdır.

```bash
MP8_SCEN=T MP8_TEMAS0=1 MP8_TEMAS0_TRADE=1 MP8_ONLY='^(T0|CT[1-5]) ' node tests/browser-mp8.cjs
node research/ticaret-temas0/sp-esdeger.cjs <misafir-ticareti-öncesi-aday> . reports/codex/evidence/p56-kabul0/perf/girdi/{ulu-11-m120,s500-11-m120,s500-11-m180}.save.gz
node research/ticaret-temas0/rota-kapisi.cjs <p57-s500-11-m120-Save8> <p57-kontrol-kökü> .
STARS_AUDIT_PAIR=12:13 node research/ticaret-temas0/rota-kapisi.cjs <açılmış-aday-s500-11-m120-Save8> .
```

`kampanya/ozet.json` içindeki `sharedContactMatchedPairs` aynı devlet çiftinin kontrol temasını, paktını, imzasını ve teslimatını gösterir. Böylece adayın gözlem yöntemi, yeni veya daha erken teması tek başına kanıtlamaz. Ham `.json.gz` dosyalarını açıp aynı betikle yeniden özetleyebilirsin.

500/16 tohum 23'ün 2.940. gün kararını yeni kampanya çalıştırmadan, arşivlenen aynı Save8 üzerinde iki liman tanıma kuralıyla yeniden oynat:

```bash
node - <<'JS'
const fs=require('node:fs');
const zlib=require('node:zlib');
const {runtime}=require('./tests/helpers/runtime');
const h=runtime();
h.sb.raw=zlib.gunzipSync(fs.readFileSync('reports/codex/evidence/ticaret-temas0/kampanya/kontrollu/liman-karar-2940.save.gz')).toString();
h.run(fs.readFileSync('research/ticaret-temas0/liman-tekrar.js','utf8'));
console.log(h.run('if(!deserialize(raw))throw Error("Save8");JSON.stringify(evaluateAudit({day:2940,from:1,to:16}),null,2)'));
JS
```
