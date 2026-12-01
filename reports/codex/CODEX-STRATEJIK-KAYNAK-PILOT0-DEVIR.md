# CODEX-STRATEJİK-KAYNAK-PİLOT.0 devir

- `11a30566` doğrulanmış güvenlik tabanı. `82b5fe77` yatak/çıkarma, `34de7d36` özel üretim, `30409f40` fiziksel ve araştırılmış ikmalli kargo, `7651fa6d` AI zinciri. `eb68d298` gaz devi olmayan tohum ve gerçek arayüz kabul düzenekleri.
- Kontrollü testte 500 sistemde 30 sıçrama, 72 enerji ve 152,5 oyun günü. İki AI kendi araştırmasıyla üç Aether ticaretini ve reaktörü bitirdi. 500 sistemlik doğal koşularda iki Nulllit üreticisi oluştu. Aynı aylarda başka AI’ın uygulama araştırması yoktu. Yayın hazırlığına geçme.
- Arşiv, stok ve araştırmanın farklı devletlerde aynı anda bulunmadığını gösteriyor. Sonraki dar deney, gerçek üretici ve meşru biçimde bilinen rota varken araştırma ön koşullarının ve AI araştırma sırasının talebi ne kadar geciktirdiğini ayırır. Daha çok stok veya bedelsiz rota bu ölçümü bozar.
- Karar, performans ve kalanlar sonuç raporunda. [Sonuç](CODEX-STRATEJIK-KAYNAK-PILOT0-SONUC.md) · [Taslak PR #87](https://github.com/sarsiss12-dot/Star/pull/87)

## Tekrar üretim

Komutlar depo kökünden, Node 24 ve yerel Chromium ile çalıştırılır. `STARS_CHROMIUM_PATH` kurulu tarayıcıyı, `STARS_OUTPUT` ise benzersiz kanıt klasörünü seçer. Chromium koşuları sırayla çalışır. `<p0>`, `<p53>` ve `<p57>` doğrulanmış kaynakların ayrı yerel kökleridir.

```sh
node tests/stratejik_kaynak_pilot0_test.js
node research/stratejik-kaynak-pilot0/eski-kayit.cjs . <p53> <p57>
node research/stratejik-kaynak-pilot0/fetih.cjs
node research/ticaret-koridor1/iz.cjs <girdi.save.gz> 3 <p0> .
bash research/stratejik-kaynak-pilot0/kampanyalar.sh <çıktı>
python research/stratejik-kaynak-pilot0/ozet.py <çıktı>
cat research/stratejik-kaynak-pilot0/{gozlem,tedarik-gozlemi}.js > /tmp/stars-tedarik-gozlemi.js
STARS_FAST_CAMPAIGN=1 STARS_OBSERVER=/tmp/stars-tedarik-gozlemi.js node research/ticaret-kok-neden0/campaign.cjs 23 120 /tmp/stars-tedarik-23.json . s500 16
STARS_TEST_WORKERS=1 STARS_TEST_TIMEOUT_MS=180000 STARS_TEST_LOGS=/tmp/stars-node-pilot node tests/run-all.js
MP8_SCEN=TR MP8_STRATEGIC=1 STARS_OUTPUT=/tmp/stars-mp-tr node tests/browser-mp8.cjs
# Klasik transit, ayna ve yeniden bağlantı. Sırayla TZ, H, J.
MP8_SCEN=TZ STARS_OUTPUT=/tmp/stars-mp-reg node tests/browser-mp8.cjs
SP_STRATEGIC=1 STARS_OUTPUT=/tmp/stars-mp-mobil node tests/browser-ticaret-tamamlama0-sp.cjs
MP8_SCEN=I MP8_I_MIN=8 SCALE0_MP='{"size":"ulu","ai":9}' STARS_OUTPUT=/tmp/stars-mp-i100 node tests/browser-mp8.cjs
MP8_SCEN=I MP8_I_MIN=15 SCALE0_MP='{"size":"s500","ai":16}' STARS_OUTPUT=/tmp/stars-mp-i500 node tests/browser-mp8.cjs
SAMPLES=16 node research/ticaret-temas0/performans.cjs <p57> . <çıktı.json> <girdi.save.gz>
python tools/verify-release.py
```

Üç performans ve Save8 girdisi `reports/codex/evidence/p56-kabul0/perf/girdi/` altında. Girdi adları `ulu-11-m120.save.gz`, `s500-11-m120.save.gz` ve `s500-11-m180.save.gz`. [Kanıtlar](evidence/stratejik-kaynak-pilot0/)

Aktif pilot için `etkin-s500-23-m120.save.gz` kullanılır. Kontrol kökü adayın geçici kopyasıdır. Bu kopyanın `ai.js` dosyasındaki `STRATEGIC_AI_ENABLED` başlangıç değeri `false` yapılır. İlk koşu `SAMPLES=16`, tekrar `SAMPLES=24` ile yapılır. [Girdi ve çıktılar](evidence/stratejik-kaynak-pilot0/perf/)
