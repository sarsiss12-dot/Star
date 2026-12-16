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
