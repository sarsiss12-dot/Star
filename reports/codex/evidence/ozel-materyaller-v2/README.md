# Özel Materyaller V2 — kanıt ve tekrar

Node v24.22.1, Linux 6.18.64. K0 `31b3f56f60236cbb06458c2b33088f1b7fc6de9c`. Yerel tarayıcı testleri Chromium ve üretim relay ile, 127.0.0.1 üzerinde çalıştırıldı. Kanıtlar sentetik senaryo veya belirtilen tohumlardan üretilmiş oyun durumlarıdır.

## Hedefli testler ve kampanyalar

```bash
STARS_MAT_CONTROL=<K0-kökü> node tests/ozel_materyaller_v2_test.js
node research/ozel-materyaller-v2/kampanya.cjs . ulu 11 120 1
node research/ozel-materyaller-v2/kampanya.cjs . s500 404 120 1 /tmp/s500-404-m120.save.gz
node research/ozel-materyaller-v2/kampanya.cjs <K0-kökü> ulu 11 30 0
node research/ozel-materyaller-v2/kampanya.cjs . ulu 11 30 0
python3 tools/verify-release.py
```

Kampanya gözlemcisi gerçek yarım günlük motor adımlarını ve ay sonunu kullanır. Gözlem stokları değiştirmez. Kontrollü senaryolar doğal üretim sayısına eklenmez.

## Tarayıcı

```bash
STARS_CHROMIUM_PATH=/usr/bin/chromium TAE_ONLY='T[158]' node tests/browser-ticaret-acil-eksikler0-sp.cjs
STARS_CHROMIUM_PATH=/usr/bin/chromium TAE_ONLY='T9' node tests/browser-ticaret-acil-eksikler0-sp.cjs
STARS_CHROMIUM_PATH=/usr/bin/chromium MP8_SCEN=TE MP8_MATERIAL_V2=1 node tests/browser-mp8.cjs
STARS_CHROMIUM_PATH=/usr/bin/chromium MP8_SCEN=TE MP8_MATERIAL_V2=1 MP8_TE500=1 node tests/browser-mp8.cjs
STARS_CHROMIUM_PATH=/usr/bin/chromium MP8_SCEN=TE MP8_MATERIAL_OFF=1 MP8_ONLY='TE0 kurulum' node tests/browser-mp8.cjs
```

Başlangıç görünümü 800×360, 844×390 ve 915×412, dokunmatik ve DPR 2. Fiziksel Android **NOT RUN**. MP komut kimlikleri, yerel Save8 karşılaştırmaları ve sentetik makbuzlar JSON çıktısında.

## CPU

```bash
N=6 taskset -c 2 node research/save8-iliski-nan0/ay-cpu-tekrar.cjs <K0-kökü> <aday-kökü> reports/codex/evidence/stratejik-kaynak-pilot0/perf/etkin-s500-23-m120.save.gz /tmp/k0-abba.json
N=4 taskset -c 2 node research/save8-iliski-nan0/ay-cpu-tekrar.cjs <aday-kökü> <aday-kökü> reports/codex/evidence/ozel-materyaller-v2/s500-404-m120-ilk-aday.save.gz /tmp/v2-aa.json
```

Birinci ölçüm iki build'in de açabildiği sabit eski 500 sistem girdisini kullanır. İkinci ölçüm adayın, ilk kod turundan gelen doğal V2 girdisindeki mutlak süreyi ve tekrar saçılımını verir. Eski oyun yeni yatak kimlikli kaydı açamadığından V2 girdisi üzerinde K0 karşılaştırması **NOT RUN**.
