# SAVE8-GENEL-ONARIM.0 — devir

- Görev: `SAVE8-GENEL-ONARIM0.md` (görev dalı `claude/stars-save8-genel-onarim0-gorev` @ `544b0864`). Taban K0 = PR #106 `bbd24e3c`. Dal `claude/stars-save8-genel-onarim0`, taslak PR görev dalına. Kimlik 96h10p58 / MP.8.9b57, Save8 v8, paket 4, protokol 1 — değişmedi; ZIP / etiket / sürüm yok; manifest yalnız SHA. Main / Render dokunulmadı.
- Sonuç raporu: `reports/codex/SAVE8-GENEL-ONARIM0-SONUC.md` (§0 kapı tablosu). Kanıt: `reports/codex/evidence/save8-genel-onarim0/`. Araçlar: `research/save8-genel-onarim0/`.

## Ne tamam

- **Yükleme uygulanmış ekonomiyi korur** (main.js `LOAD_KEEP_*`, `loadKeepCapture` / `loadKeepValid` / `loadKeepModsMatch` / `loadKeepRestore`): `inc / mods / cap / luxury / luxOwn / luxImport / trade / fleetUp / fleetAlloyUp / adminCost / foodNeed / cgNeed / structs` ve AI önbellek damgaları (`_prof / _powC / _powAt / _press / _pressAt / _supAt / _gateAt / _trAt / _trCache / _trSig`), mizaç damgası, `luxGrant / luxGrantLog`; elenmiş devletin donmuş önbellekleri, modları ve kapasitesi (`LOAD_KEEP_DEAD`, doğrulamalı). Doğrulanmayan devlet ve misafir aynası K0 yeniden hesap yolunda. Yeni Save8 alanı yok.
- `updateVision(false)` / `refreshSharedVision(false)` yüklemede `seen` / `nativeChart` / gözlem geçmişine yazmaz (`LOAD_VIEW_ONLY`).
- Restore alan / anahtar sırası korunur: `DiplomaticInbox.restore`, `GalacticNews.restore`, fedFounding yanıtları (`fedFoundCleanReply`).
- `normalizeIdentities(true)`: geçerli kayıtta arma `primary` korunur (ayrılıkçı / ardıl rengi sonradan değişir).
- Sunum yolları salt okunur: `View.draw` → `_drawBody`, `UI.refresh` → `_refreshBody` `aiWithPreservedPowerCache` içinde; harita görünüm önbellekleri enumerable değil (`mapHideCache`). `runRecovery` `_reach`'i yalnız yoksa yeniler.
- Zarf: `sys[].o` geçerli sahip (sahte sahip → `system` reddi; K0'da `wildTurn` çöküyordu).
- `ui.js instInfoRows` const atama çökmesi (federasyon reformu haberi; eski kayıt devamı K0'da TypeError).

## Ne BLOKE (kullanıcı kararı)

`sys._reach`, `G.vis` / `G._sensorVision`, `_incomeDetail` Save8'de yok → ay ortası kayıtta R ilk aylık yenilemeye kadar N'den farklı sınır / ikmal / görüş girdisi görebilir (A7 negatif testi). Önerilen isteğe bağlı v8 alanları ve alternatifler: SONUÇ §4. Onay gelirse: alanlar yazılır, doğrulanır, eksikse bugünkü yol; A7 testi "fark yok"a çevrilir; E2 / E3 yeniden koşulur.

## Bulgular (değiştirilmedi)

- **AFL-1:** `ai.js aiFedLawForecast` "önce"yi `_trCache`'ten, "sonra"yı taze ticaretle hesaplar; ay içinde ticaret önbelleği bayatsa tahmin enerjiye uydurma fark yazar (N'de de). AI kuralı → ayrı faz. `faz96gd1` testi taze önbellek ön koşulunu açıkça kurar.
- `mp88_host_hash_test` UI.refresh beklentisi daraltıldı (artık 0 alan; K0 8 alan).
- `tests/helpers/ticaret-acil-eksikler0-mp.cjs` TE4 kök deneyi ters çevrildi: arayüz yolu eskimiş gücü yine hesaplar ama Save8 yazmaz (K0 relay'li TEK0 FAIL — negatif kontrol).

## Yeniden üretim

```sh
node tests/save8_genel_onarim0_test.js                       # 11/0 (K0'da 0/11)
STARS_CONTROL_ROOT=<git archive bbd24e3c> node tests/save8_genel_onarim0_equivalence_test.js
node research/save8-genel-onarim0/nr.cjs <kök> <kayıt.gz> <ön gün> <sonra gün> <çıkış.json>      # N / R / R2 kilit adım
GOZLEM=ay bash research/save8-genel-onarim0/matris.sh <kök> <çıkış> <gün> <kayıt...>            # E2 matrisi
node research/save8-genel-onarim0/kesit-uret.cjs …                                           # 100/9, 500/16 kesitleri
node research/save8-genel-onarim0/yukle-kaydet.cjs <kök> <çıkış.json> <kayıt...>              # yükle → kaydet alan farkı
node research/save8-genel-onarim0/eski-kayit.cjs <aday> <K0> <çıkış.json> <dosya...>          # E4
node research/save8-genel-onarim0/reach-tani.cjs / reach-kontrollu.cjs                       # Kapı B
N=8 node research/save8-genel-onarim0/yukleme-abba.cjs <K0> <aday> <kayıt...>                # E8 yükleme
N=16 AY=60 node research/save8-genel-onarim0/yayin-abba-taze.cjs <K0> <aday> ulu:9:11 s500:16:404   # E8 yayın (aynı dünya)
N=12 node research/save8-genel-onarim0/cizim-abba.cjs <K0> <aday> <kayıt...>                  # E8 kare (Node, sahte canvas)
bash research/ticaret-saha-mp-tamamlama0/regresyon.sh <kanıt dizini> DA DB N R J I TD TD500 TE TE500 TR BR BR500 LH LH500 AM AM500 BS BI BZ TI CB BP U V PWA SPBPY SPUV2 SPUT2   # E6 (sırayla)
node tools/save8-onarim0-reviewed-gen.cjs bbd24e3c tests/helpers/save8-genel-onarim0-reviewed.json main.js map.js ui.js news.js inbox.js diplomacy.js
```

Koruma: `tests/helpers/save8-genel-onarim0-reviewed.{json,cjs}` (`stripSave8Onarim0`), `map-preservation.js` başında. Runtime dosyası değişirse hunk listesini yeniden üret.

## Durum

- Kapılar: A TAMAM · B BLOKE · C TAMAM / KISMEN (eski v8) · D TAMAM · E TAMAM · F TAMAM / KISMEN · G TAMAM · H TAMAM · I TAMAM / KISMEN (kare) · J NOT RUN → **Save8 bütün olarak KISMEN**.
- Commit'ler `claude/stars-save8-genel-onarim0` dalında; taslak PR görev dalı `claude/stars-save8-genel-onarim0-gorev`'e. Main, Render, ZIP, etiket, sürüm, MP protokolü dokunulmadı; ücretli işlem yok.
- Uzun / Chromium koşuları 30 dk'lık arka plan sınırına takılmasın diye `setsid nohup` ile; Chromium testleri sırayla.
