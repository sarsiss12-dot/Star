# CODEX-TİCARET-KORİDOR.1 deneyleri

Kanonik p57 kontrolü `ec0fa3b72c65b2a2a7cd1f8143da6e99fbd4cb28`, PR85 `12d42a2ea5f0ea96d6ba391ecbfd19067fc78702`. Ekonomik adayın ürün commit'i `72a6b5ce`.

```bash
python research/ticaret-koridor1/kollar.py /tmp/koridor1
bash research/ticaret-koridor1/matris.sh /tmp/koridor1/koruma /tmp/koridor1/kampanya/koruma '12d42a2e+A+B' \
  's500 11 132 16' 's500 23 120 16' 's500 404 120 16' 'ulu 11 240 9' 'ulu 99 240 9' 'ulu 404 240 9'
python research/ticaret-koridor1/ozet.py /tmp/koridor1/kampanya
node research/ticaret-koridor1/odeme-deneyi.cjs
STARS_ROOT=<PR85-kökü> node research/ticaret-koridor1/odeme-deneyi.cjs
node research/ticaret-koridor1/koruma.cjs <p57-kontrol-kökü> /tmp/koridor1/koruma
node research/ticaret-koridor1/vaka.cjs <PR85-kökü> reports/codex/evidence/ticaret-koridor1/vaka/s500-11-90-pr85.save.gz
node research/ticaret-koridor1/vaka.cjs <PR85-kökü> reports/codex/evidence/ticaret-temas0/kampanya/kontrollu/s500-11-120-aday.save.gz
node research/ticaret-koridor1/rota-butcesi.cjs \
  reports/codex/evidence/ticaret-temas0/kampanya/kontrollu/s500-11-120-aday.save.gz /tmp/koridor1/{abak,koruma,liman,dar}
```

`koruma` A+B, `dar` A+B+D+dar C, `liman` A+B+D, `aday` A+B+D+ücretli kargo. PR85 ve p57 doğal verisi sabit arşivden. Diğer kollar aynı komutla ve yalnız ilgili çalışma zamanı kökü, çıktı dizini ve kaynak etiketi değiştirilerek oynatılır. Canlı kampanya sonuçlarına yalnız gerçek terminal makbuzlar girer. Kollar aynı ayda karşılaştırılır; doğal erken oyun sonu ayrıca korunur.

```bash
MP8_SCEN=T MP8_TEMAS0=1 MP8_KORIDOR1=1 MP8_ONLY='^(T0|CT[12]|KT[12]) ' node tests/browser-mp8.cjs
MP8_SCEN=T MP8_TEMAS0=1 MP8_TEMAS0_TRADE=1 MP8_ONLY='^(T0|CT[1-5]) ' node tests/browser-mp8.cjs
for scen in TZ TR TL; do MP8_SCEN="$scen" node tests/browser-mp8.cjs; done
MP8_SCEN=TA SCALE0_MP='{"size":"s500","ai":16}' node tests/browser-mp8.cjs
MP8_SCEN=I MP8_I_MIN=8 SCALE0_MP='{"size":"ulu","ai":9}' node tests/browser-mp8.cjs
MP8_SCEN=I MP8_I_MIN=15 SCALE0_MP='{"size":"s500","ai":16}' node tests/browser-mp8.cjs
node tests/browser-ticaret-tamamlama0-sp.cjs
STARS_TEST_WORKERS=2 STARS_TEST_TIMEOUT_MS=180000 STARS_TEST_LOGS=<node-günlükleri> node tests/run-all.js
timeout 180s node tests/faz93d1_navy_campaign_test.js
SAMPLES=16 taskset -c 1 node research/ticaret-temas0/performans.cjs <p57-kontrol-kökü> . abba.json \
  reports/codex/evidence/p56-kabul0/perf/girdi/{ulu-11-m120,s500-11-m120,s500-11-m180}.save.gz
```

Save8 karşılaştırması `iz.cjs <girdi.save.gz> <ay> <p57-kökü> <liman-kökü> <aday-kökü>` ile aylık ham SHA-256 ve RNG üretir. Harita kökeni alanı bulunan ara kayıtların tarihsel p57 ile bayt farkı beklenir; ücretli kararın tetiklenmediği pencere `liman` ve aday arasında ham eşitlik sınar.
