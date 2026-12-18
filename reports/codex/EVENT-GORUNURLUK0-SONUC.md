# EVENT-GORUNURLUK.0 — Event kartları görünmüyor (madde 62)

K0 = PR #128 `codex/stars-hud-log-event0` @ `3233f275`. Görev belgesi `1dafda5a`. Ürün dalı `claude/stars-event-gorunurluk0`.

**Sonuç: KÖK KANITLANAMADI — ürün kodu değiştirilmedi.** Kota (~%11) nedeniyle yalnız hedefli araştırma yapıldı; kök kanıtlanmadığı için körlemesine düzeltme yazılmadı (görev kuralı).

## Erişim
Gerçek `stars-2240-08.sav.json` bu ortamda YOK; kayıt test edilmedi. Aynı dağılım (5 görünür `warstart` pause:true, cepheler 7/20/21/19/28; + gizli borsa) fikstürle kuruldu (`yukleme-tekrar.cjs`).

## Ölçülen (gerçek Chromium, K0 kökü; Chromium dışı cihaz / Android NOT RUN)
- 844×390 dokunmatik: 5 `warstart` kartı → serialize → sayfa yenileme → `deserialize` + `enterGame(true)`: `#eventHud` görünür (227,36 423×117), `#inbox` display flex, opacity 1, visibility visible, 5 çocuk, `data` kartları görünür. **Kartlar çiziliyor** (`cfg.randomEvents=false` etkisiz).
- Konum matrisi (`matris-konum-olcek.cjs`): kayıtlı konum null / [0,0] / [1,1] / [1,0] / [0,1] / [0.5,0.9] × sağ panel açık/kapalı (844×390) ve ölçek %80/%100/%125 (1280×720): her durumda `--hud-height` ≥ 90 px, `#inbox` yüksekliği ≥ 90 px, ilk kart görünür bölgede ve zamanpod üstünde. Boş / sıfır yükseklik yok.
- Oyun ekranı gizliyken çizip gösterme: yerleşim kendini toparlıyor.

## Elenen nedenler
`drawInbox` filtresi / `_deferInbox` / `surfaceRender` ertelemesi, `.hidden` sınıfı, `--hud-height` sıfırlanması, sağ panel z-index (18 < 26), kayıt kodu (`decodeNote`), `--hud-slide` artığı.

## Kalan en olası aday (KANITLANMADI)
Kayıtlı HUD opaklığı (`stars:eventHud` `{opacity:20}`): `#inbox` opaklığı %20'ye iner, **sol çizgi (`#eventHudStash`) `#inbox` dışında olduğundan tam görünür kalır** — "çizgi görünür, kartlar görünmüyor" bulgusunu birebir açıklar. #128 testleri %20'yi bilinçli özellik saydığı için (`browser-event-hud-konum0` 112–119) değiştirilmedi. Sahada doğrulama: `localStorage['stars:eventHud']` değerini oku; opacity<50 ise bu nedendir. Düzeltme önerisi (onay ister): gerçek karar kartı varken alt sınır (ör. %50) veya "Sıfırla" ile birlikte opaklık sıfırlama.

## Durum
Node / MP / kampanya / fiziksel Android / Render NOT RUN. Runtime değişmedi (manifest SHA ve 19 dosya K0 ile aynı; `verify-release` çalıştırılmadı çünkü değişiklik yok). Madde 62 AÇIK.

## Sıradaki adım
Kullanıcıdan `stars:eventHud` değeri (veya HUD ayarlarındaki opaklık yüzdesi) iste; %20–%40 ise yukarıdaki dar düzeltmeyi uygula + hedefli test.


---
## GÜNCELLEME — gerçek saha kaydı ile devam

**Gerçek `stars-2240-08.sav.json` yüklendi** (Save8 v8, seed 175593083; `events.inbox` 7 satır: 5 görünür `warstart` pause:true uid 40/78/79/80/96, gizli borsa uid 67/98; `randomEvents=false`). 844×390 dokunmatik Chromium, sayfa yenileme + `deserialize` + `enterGame(true)`:

| Durum | Sonuç |
|---|---|
| Varsayılan HUD (kayıtlı ayar yok) | 5 kart görünür, `#inbox` opaklık 1, kart (260,36) 349×38. Döngü açık 10 sn: kartlar kalıyor. |
| Kayıtlı opaklık %20 (`stars:eventHud`) | `#inbox` opaklık 0,2: **sol çizgi tam görünür, 5 kart hayalet**. Bulgunun birebir yeniden üretimi. |

**Kök neden (mekanizma kanıtlandı):** `#eventHud #inbox{opacity:var(--hud-opacity)}`; opaklık düşükken kartlar (ve karar bekleyen savaş kartları) okunamaz, sol çizgi `#inbox` dışında olduğundan etkilenmez. Cihazdaki gerçek `stars:eventHud` değerine erişemiyorum: kullanıcının cihazında %20 olduğu DOĞRULANMADI; kayıt dosyası tek başına bu değeri içermez (cihaz ayarı). Kayıtta başka hiçbir engel yok.

**Düzeltme (minimum, yalnız `ui.js`):** olay HUD'unun opaklık alt sınırı %20 → %50 (`register(..., minOpacity:50)`; kaydırıcı `min` buna göre; yüklenen düşük değer %50'ye kenetlenir, ≥%50 tercihler aynen korunur). Filo çubuğu %20 kalır. #128 testlerinde olay HUD'u için beklenen 20 → 50 bilinçli güncellendi (kural değişikliği; log opaklığı değişmedi). Manifest yalnız `ui.js` SHA; `verify-release` DOĞRULANDI (19 dosya).

**Test:** yeni `tests/browser-event-gorunurluk0.cjs` (`STARS_REAL_SAVE=<kayıt>`): gerçek kayıt × kayıtlı opaklık {yok,20,35,50,100}, kart çiziliyor / opaklık ≥0,5 / merkezden `elementFromPoint` kartı veriyor / ≥%50 tercih korunuyor. Aday 12/0; K0 ui.js ile 10/2 (opaklık 20 ve 35 FAIL). `browser-event-hud-konum0` ve `browser-hud-log-event0` A aşaması 800×360…1280×720 PASS (güncellenmiş beklentiyle). Gerçek kayıt dosyası depoya eklenmedi.

NOT RUN: `ui.js`'e sabitlenmiş koruma paketleri (yeni hash gerekebilir), tam Node, MP, fiziksel Android. Save8/RNG: yalnız CSS/UI; oyun durumu değişmedi (test oyunu ilerletmedi).
Madde 62: opaklık nedeni için düzeltme yapıldı, kullanıcı cihazında doğrulama bekleniyor (cihaz değeri `localStorage['stars:eventHud']`).

Oyuncu kayıtlarından alınan ekran görüntüleri saha bütünlüğü uygulama dalının teslimatından çıkarıldı. Anonim doğrulama çıktıları yeni kanıt klasöründedir.
