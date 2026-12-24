# SAVE8-GENEL-ONARIM.0 — devir

- Görev dalı `claude/stars-save8-genel-onarim0-gorev` (`544b08641730e95039a18f3b85988c19091d703b`). K0, PR #106 kaynak commit’i `bbd24e3c81ecc402f6cb4415cb7f40e2378d2a8f`. Claude’dan devralınan HEAD `9f13ac5a77c10a652a1df2bd068c8815dcee62ea`, doğrulanan ürün kaynak commit’i `395697fa425347efae54d5b7b65e3f68debe6e62`. Çalışma dalı `claude/stars-save8-genel-onarim0`. 96h10p58 / MP.8.9b57, Save8 v8, paket 4, protokol 1. [Görev](../../SAVE8-GENEL-ONARIM0.md) · [Taslak PR #107](https://github.com/sarsiss12-dot/Star/pull/107)
- Kabul durumu ve tamamlanmamış ölçümler sonuç raporunun kapı tablosunda. [Sonuç](SAVE8-GENEL-ONARIM0-SONUC.md) · [Ham kanıt](evidence/save8-genel-onarim0/) · [Araçlar](../../research/save8-genel-onarim0/)

## Ne tamam

- **Yükleme uygulanmış ekonomiyi korur** (main.js `LOAD_KEEP_*`, `loadKeepCapture` / `loadKeepValid` / `loadKeepModsMatch` / `loadKeepRestore`): `inc / mods / cap / luxury / luxOwn / luxImport / trade / fleetUp / fleetAlloyUp / adminCost / foodNeed / cgNeed / structs` ve AI önbellek damgaları (`_prof / _powC / _powAt / _press / _pressAt / _supAt / _gateAt / _trAt / _trCache / _trSig`), mizaç damgası, `luxGrant / luxGrantLog`; elenmiş devletin donmuş önbellekleri (`LOAD_KEEP_DEAD`). Doğrulanmayan devlet ve misafir aynası K0 yeniden hesap yolunda. Yeni Save8 alanı yok.
- `updateVision(false)` / `refreshSharedVision(false)` yüklemede `seen` / `nativeChart` / gözlem geçmişine yazmaz (`LOAD_VIEW_ONLY`).
- Restore alan / anahtar sırası korunur: `DiplomaticInbox.restore`, `GalacticNews.restore`, fedFounding yanıtları (`fedFoundCleanReply`).
- `normalizeIdentities(true)`: geçerli kayıtta arma `primary` korunur (ayrılıkçı / ardıl rengi sonradan değişir).
- Sunum yolları salt okunur: `View.draw` → `_drawBody`, `UI.refresh` → `_refreshBody` `aiWithPreservedPowerCache` içinde; harita görünüm önbellekleri enumerable değil (`mapHideCache`). `runRecovery` `_reach`'i yalnız yoksa yeniler.
- Zarf: `sys[].o` geçerli sahip (sahte sahip → `system` reddi; K0'da `wildTurn` çöküyordu).
- `ui.js instInfoRows` const atama çökmesi (federasyon reformu haberi; eski kayıt devamı K0'da TypeError).
- `main.js` kayıtlı ticaret grafiğinin uçları ve yol kimlikleri denetlenir. Önceki adayda geçersiz sistem kimliği yükleme sonrasında haritayı çökertiyordu. A12, bozuk bağlantı için yeniden hesap ile stok, RNG ve çizim denetimlerini çalıştırır.
- Yerel Chromium 32/32, eski Save8 devamı 42/42, hedefli Save8 12/12, E1 9/9. 285 paketlik ham Node taramasının 11 zaman aşımı ayrı koşularda geçti. Ham tarama ve ilk 22,57 ms eşik başarısızlığı kanıtlarda. [Kabul tablosu](SAVE8-GENEL-ONARIM0-SONUC.md#0-kapı-tablosu)

## Ne BLOKE (kullanıcı kararı)

`sys._reach`, `G.vis` / `G._sensorVision` ve `_incomeDetail` Save8’de bulunmuyor. Ay ortası kayıtta R ilk aylık yenilemeye kadar N’den farklı sınır, ikmal veya görüş girdisi görebiliyor. Tasarım seçenekleri ve uyumluluk kontrolleri sonuç raporu §4’te. Ayrıca ay 240’taki `NaN → null` ilişki dönüşümü, sınır ve görüşten bağımsız bir süreklilik kararı gerektiriyor. [İlk alan ve oyuncu etkisi](evidence/save8-genel-onarim0/e2/ulu-11-m240-etki.json)

## Bulgular (değiştirilmedi)

- **AFL-1:** `ai.js aiFedLawForecast` "önce"yi `_trCache`'ten, "sonra"yı taze ticaretle hesaplar; ay içinde ticaret önbelleği bayatsa tahmin enerjiye uydurma fark yazar (N'de de). AI kuralı → ayrı faz. `faz96gd1` testi taze önbellek ön koşulunu açıkça kurar.
- `mp88_host_hash_test` UI.refresh sonrası Save8 eşitliğini denetliyor. Gerçek Chromium TE4 kontrolünde K0’da 22 kayıt alanı değişti, adayın altı TE500 tekrarında fark sıfır.
- Performans kapısı açık. 100/9 host yayın p95 ek tekrarda +%25,0, tarihsel 500/42 ilk ay CPU p95 +%9,0. Chromium kare A/A ölçümü yüksek oynaklık gösterdi. [Ölçümler](evidence/save8-genel-onarim0/perf/)

## Yeniden üretim

```sh
node tests/save8_genel_onarim0_test.js                       # aday 12/0
STARS_CONTROL_ROOT=/workspace/Star-save8-onarim-k0 node tests/save8_genel_onarim0_equivalence_test.js
node research/save8-genel-onarim0/nr.cjs <kök> <kayıt.gz> <ön gün> <sonra gün> <çıkış.json>      # N / R / R2 kilit adım
node research/save8-genel-onarim0/nr-dogal.cjs <kök> 11 ulu 9 30,60,120,180,204,240 <çıkış.json> # E2, ilk kurulumdan kesintisiz
UFUK=14.5 KILIT_ADIM=1 node research/save8-genel-onarim0/nr-dogal.cjs <kök> 11 ulu 9 240 <çıkış.json>
node research/save8-genel-onarim0/ay240-tanik.cjs <kök> <çıkış.json>
GOZLEM=ay TANIK=1 node research/save8-genel-onarim0/nr.cjs <kök> <500-42-180.save.gz> 26.5 3.5 <çıkış.json>
node research/save8-genel-onarim0/kesit-uret.cjs …                                           # 100/9, 500/16 kesitleri
node research/save8-genel-onarim0/yukle-kaydet.cjs <kök> <çıkış.json> <kayıt...>              # yükle → kaydet alan farkı
node research/save8-genel-onarim0/eski-kayit.cjs <aday> <K0> <çıkış.json> <dosya...>          # E4
ESKI_YETKI=1 node research/save8-genel-onarim0/eski-kayit.cjs <aday> <K0> <çıkış.json> <dosya...>
node research/save8-genel-onarim0/eski-zarf.cjs <aday>
node research/save8-genel-onarim0/reach-tani.cjs / reach-kontrollu.cjs                       # Kapı B
STARS_TEST_WORKERS=3 STARS_TEST_TIMEOUT_MS=180000 STARS_TEST_LOGS=/tmp/node-aday node tests/run-all.js
node research/save8-genel-onarim0/islem-esik.cjs <kök> # Yalnız faz86c_3 Bölüm E ve işlem kapısı
STARS_CHROMIUM_PATH=/usr/bin/chromium bash research/ticaret-saha-mp-tamamlama0/regresyon.sh <çıktı> TD TD500 TE TE500 BR BR500 DA DB N R J I LH LH500 AM AM500 BS BI BZ TI CB BP PWA SPBPY SPUV2 SPUT2
N=8 OUT=/tmp/yukleme-abba.json node research/save8-genel-onarim0/yukleme-abba.cjs <K0> <aday> <kayıt...>
N=8 GUN=5 OUT=/tmp/yayin-abba.json node research/ticaret-saha-mp-tamamlama0/yayin-abba.cjs <K0> <aday> <kayıt.json...>
TUR=2 STARS_CHROMIUM_PATH=/usr/bin/chromium node research/ticaret-saha-mp-tamamlama0/perf-frame-kayit.cjs <K0> <aday> <çıkış.json> <kayıt.json...>
node tools/save8-onarim0-reviewed-gen.cjs bbd24e3c tests/helpers/save8-genel-onarim0-reviewed.json main.js map.js ui.js news.js inbox.js diplomacy.js
```

Koruma: `tests/helpers/save8-genel-onarim0-reviewed.{json,cjs}` (`stripSave8Onarim0`), `map-preservation.js` başında. Runtime dosyası değişirse hunk listesini yeniden üret.

## Ek — paralel Claude kanıtı

`223fa5d5` üzerinde alınan ek E2 kilit adım / E3 p0–p30 / 111 dosyalık E4 / 30 Chromium / CPU (aynı dünya yayın, Node kare ABBA) kanıtı SONUÇ §14'te. Yeni araçlar: `research/save8-genel-onarim0/yayin-abba-taze.cjs`, `cizim-abba.cjs`, `cizim-cagri-say.cjs`. `nr.cjs` N'i kesit kaydından başlattığı için `NaN → null` gibi serialize kayıplarını göremez; doğal N için `nr-dogal.cjs` kullanın.
