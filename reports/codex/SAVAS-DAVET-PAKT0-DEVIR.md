# STARS · SAVAŞ-DAVET-PAKT.0 devir

Dal `codex/stars-savas-davet-pakt0`. Taban PR #142, `b9b272d8`. [Görev](SAVAS-DAVET-PAKT0-GOREV.md) · [Sonuç](SAVAS-DAVET-PAKT0-SONUC.md)

## Kayıt

`warJoin` maddesine iki isteğe bağlı alan eklendi:

| Alan | Anlam |
| --- | --- |
| `breakNap:true` | Açık ihlal şartı. Yalnız `true` geçerli; yoksa rıza yoktur |
| `nap:<gün>` | Onayın bağlı olduğu paktın son günü. Host / motor yazar, istemciden kabul edilmez, `warTermsPublic` ve `dipView` ağdan siler |

## Kod yolu

| Yer | İş |
| --- | --- |
| `diplomacy.js`, `SAVAŞ-DAVET-PAKT.0` bloğu | `warNapUntil`, `warJoinTerm` (şartı doğru yazan tek yer), `warNapSeal`, `warNapConsent` (davetlinin gördüğü metin), `warCommitNapStale` |
| `warSupportGate` | Tek kapı. Şart yoksa `WAR_NAP_NEEDS`; `nap` paktla uyuşmazsa yeniden onay; ortak oyda her zaman ret |
| `warSupportStaleWhy` | Bekleyen teklifin geçersizlik nedeni (taraflar veya pakt değişti) |
| `warInviteShort` | Toplam vaat ile stok kıyası; gönderimden önce |
| `ai.js aiNapBreach / aiNapAsk` | İhlal bedeli ve ret eşiği; kimin ihlal isteyebileceği |
| `ui.js WarBulk` | Ortak onay ekranı. `WarCoal` ve `WarCenterUI` aynı nesneyi kullanır |
| `mp-core.js` | `warInvite`, `dipItems`, kayıt paketi ve `dipGate` alanı denetler |
| `mp71-dip.js` | MP gelen kutusundaki rıza kutusu (motorun `decisionContext`'i MP kayıtlarında sarmalanır) |

## Dikkat

- Yeni bir yerde katılım maddesi kuruyorsan `warJoinTerm(katılan, madde)` kullan; arayüzde `UI.warJoinItem`.
- Mühürlü maddeyi ağ komutuna vermeden önce `warTermsPublic` ile temizle. `dipItems` `nap` alanını reddeder.
- Paktı ceza hesabından önce silme. Cezayı yalnız `declareWar` yazar.
- `judgeCasusBelli` aynı hafıza türünü (`paktBozdu`) ve ayrı bir −16'yı gerekçesiz savaşta da yazar. Testte pakt cezasını paktsız ikiz dünyayla farktan ölç.
- `recordPlayerOfferRefusal` ihlal isteyen teklifte `false` döner: ret ilişkiyi düşürmez.

## Testler

```sh
node tests/savas_davet_pakt0_test.js
node tests/savas_davet_pakt0_mp_test.js
STARS_CONTROL_ROOT=<#142 kopyası> node tests/savas_davet_pakt0_equivalence_test.js
STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium node tests/browser-savas-davet-pakt0-sp.cjs
STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium MP8_SCEN=DP node tests/browser-mp8.cjs
node research/savas-davet-pakt0/perf.cjs <#142 kopyası> . <kayıt.save> 400 0
node research/savas-davet-pakt0/dogal.cjs 11 180
```
