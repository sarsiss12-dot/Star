# TİCARET-SAHA-MP-TAMAMLAMA.0 devir

Sonuç: [TICARET-SAHA-MP-TAMAMLAMA0-SONUC.md](TICARET-SAHA-MP-TAMAMLAMA0-SONUC.md). Görev: `TICARET-SAHA-MP-TAMAMLAMA0.md` (görev dalı `claude/stars-ticaret-saha-mp-tamamlama0-gorev`; bu fazın taslak PR'ı #106 o dala açıldı).

- **Dal:** `claude/stars-ticaret-saha-mp-tamamlama0`. Taslak PR görev dalını hedefler.
- **Ürün tabanı (K0):** PR #105 HEAD `d3517957c77a79964ac688b3a5a2753b9bff769d` (`git archive` sabit kopya; bağ değil).
- **Kimlik aynı:** 96h10p58 / MP.8.9b57, Save8 v8, MP paket 4, protokol 1. ZIP / etiket / sürüm yok; `RELEASE-MANIFEST.json` yalnız `commerce.js`, `ui.js` SHA'sı.
- **MP:** yeni komut / ileti türü yok. Mevcut `mkt` görünümüne (`mktView`) izleyicinin kendi tek seferlik ilan sınırı `cap` (tek sayı) eklendi; misafir `Commerce.boardOnceCap` sarmalayıcısı bunu kullanır.

## Ne değişti

| Yer | İşlev | Davranış |
| --- | --- | --- |
| `research/mp0/mp-core.js` | `boardCapOf(e,ctx)`, `mktView(e,ctx)` | Borsa açıkken `cap` = `Commerce.boardOnceCap(izleyici)` ile aynı değer; `aiView` çağrılmaz: görüş kümesi `AI_VIEW_CACHE`'in geçerli girdisinden (aynı anahtar) ya da `viewFor`'un kendi `explorationContext` ctx'inden. Önbelleğe yazmaz; hafıza yok. |
| `research/mp6/client/guest-stars.js` | `Commerce.boardOnceCap` sarmalayıcısı | Kendi devleti için host `cap`; host verisi yok / host bağlı değil → `null`. |
| `commerce.js` | `boardSpecIssue` | `boardOnceCap` `null` ise kesin rota reddi yok (host karar verir). SP / host'ta işlev her zaman sayı → davranış aynı. |
| `ui.js` | `boardFormHtml` | `null` → "Rota uygunluğu host'ta denetleniyor…" (`.mktCap[data-state=pending]`), sayı → eski metin (`data-state=ok`). |
| `tests/helpers/ticaret-acil-eksikler0-mp.cjs` | TE4 | Kök deneyi + durağanlaşma + komut başına tam Save8 / RNG + aynı cid (iddialar sıkılaştı, gevşemedi). |
| `tests/browser-ticaret-{tamamlama0,son-eksikler0}-sp.cjs` | U1 / U5 / V6 / V8, V9 | Kanonik akış (P59 R1, transit süre seçimi); `SP_DPR`, `SP_VIEWS`. tamamlama0 `tap()`: hedefi taşıyan açılış animasyonu (`#diploPane slideR .2s`) bitene dek bekler + dokunma noktasında ne olduğunu söyleyen tanı iletisi. |
| `tests/browser-mp8.cjs` | `MP8_SEED`, `BR` (+`MP8_BR500`), `TD` (+`MP8_TD500`) | Yeni senaryolar. |

## Dikkat

- **Misafir yerel tahmini ≠ host kararı.** Misafir aynası istihbaratla tanınan ama görünmeyen yabancı limanı taşımaz. Misafirde yabancı liman gerektiren yeni bir kapı / sınır yazılırsa ya host'un tek sayısı / kararı (`mktView.cap` deseni) kullanılmalı ya da sonuç "bilinmiyor" (`null`) olup kesin ret host'a bırakılmalı.
- **Yayın salt okunur:** `publishTo` görünümü `pure()` içinde kurar (`_` önekli alanlar geri konur) ama `AI_VIEW_CACHE` (WeakMap) `pure()` kapsamında değil; uzak insan için görüş kümesi gereken yeni görünüm alanı `aiView` çağırmamalı (soğuk önbellekte yayın başına ayrı `explorationContext`, 500/16 geç oyunda 4–7 ms ölçüldü); `boardCapOf` gibi `viewFor`'un ctx'ini ya da `AI_VIEW_CACHE`'in geçerli girdisini okusun. `boardCapOf`, `Commerce.boardOnceCap`/`identifiedPort` kuralının kopyasıdır: o kural değişirse ikisi birlikte değişir; eşitlik B8 + `cap-esitlik.cjs`. `MP.viewFor` dışa açık hâli `pure` sarmalı DEĞİL (Node testinde `pure` kopyası kullanıldı).
- **TE4 sınıfı:** boşta host'un arayüzü (`UI.refresh` kenar çubuğu) eskimiş günlük güç önbelleği damgasını (`_powAt/_pressAt`) yazar; Save8 karşılaştıran MP testleri önce dünyanın durağanlaşmasını beklemeli ya da gün ilerledikten sonra bir arayüz yenilemesi geçmeli.
- **Save8 gidiş-dönüş SHA'sı** (P62): yükle → kaydet türetilmiş alanları yeniden yazar (K0'da da); kalıcı veri karşılaştırmasında `G.commerce`, gün, RNG, izinler, ilanlar kullanılmalı.
- MP testi koşarken çalışma zamanı / MP dosyası düzenlenmemeli (relay çalışma ağacını sunar).
- **Panel açılışından hemen sonra dokunan Chromium testleri:** `#diploPane .dpBox` `slideR .2s` ile kayar; sabit bekleme (250 ms) yük altında düğmeyi ekran dışında ölçer (U5, K0'da da 4/4 koşuda). Sabit beklemeyi büyütme; çalışan animasyonun bitmesini koşul olarak bekle (`settledAnim`).

## Açık / sonraki

- **D-1:** misafir kargo / hediye hedef listesi istihbaratla tanınan ama görünmeyen yabancı limanı bilmez ("Ortağın bilinen bir varış limanı yok"). Gizlilik / tasarım kararı gerekli (sonuç §5, §9).
- **E-1:** borsa "İlanlarım" kalan gün `Math.ceil(L.until - G.day)` kayan nokta tavanı; kesirli günde verilen 90 günlük ilan "91 gün" görünür (K0'dan; SPBIS Z6 aralıklı FAIL; `regresyon/sp-SPBIS-Z6-tani.txt`). Düzeltilmedi (kapsam dışı gösterim).
- P62 genel Save8 yeniden yazımı (kapsam dışı).
- Fiziksel Android, gerçek internet / LAN, Render: NOT RUN.

## Komutlar

```sh
export STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium
node tests/ticaret_saha_mp_borsa_test.js                                  # B1–B8 (STARS_ROOT=<K0>: beklenen 4/4)
node research/ticaret-saha-mp-tamamlama0/cap-esitlik.cjs . <kayıt...>     # yayın cap = Commerce.boardOnceCap, bütün izleyiciler
STARS_CONTROL_ROOT=<K0> node tests/ticaret_saha_mp_equivalence_test.js    # SP 3 tohum × 36 ay + MP host yayın 36 ay + eski kayıt
MP8_SCEN=BR node tests/browser-mp8.cjs                                    # borsa misafir sınırı (STARS_RELAY_ROOT=<K0>: beklenen 4/3)
MP8_SCEN=BR MP8_BR500=1 node tests/browser-mp8.cjs                        # 500/16
MP8_SCEN=TD node tests/browser-mp8.cjs                                    # ticaret dönüşleri 100/9
MP8_SCEN=TD MP8_TD500=1 node tests/browser-mp8.cjs                        # 500/16
MP8_SCEN=TE [MP8_TE500=1] [MP8_SEED=n] node tests/browser-mp8.cjs         # TE4 kök deneyi + kesin ölçüm
bash research/ticaret-saha-mp-tamamlama0/te-tekrar.sh <çıkış> <etiket> <tohum> <n> [500]
node research/ticaret-saha-mp-tamamlama0/te4-guc-onbellek-tani.cjs <kök> [boyut ai tohum gün]
node research/ticaret-saha-mp-tamamlama0/misafir-liman-tani.cjs <kök> [çıkış.json]          # D-1
node research/ticaret-saha-mp-tamamlama0/yukle-kaydet-fark.cjs <kök> <kayıt...>             # P62 sınıfı
N=8 GUN=5 [BORSA=0] node research/ticaret-saha-mp-tamamlama0/yayin-abba.cjs <kökA> <kökB> <kayıt...>
TUR=4 node research/ticaret-saha-mp-tamamlama0/perf-frame-kayit.cjs <kökA> <kökB> <çıkış.json> <kayıt...>
N=24 node research/ticaret-acil-eksikler0/perf-abba.cjs <kökA> <kökB> <kayıt...>
bash research/ticaret-saha-mp-tamamlama0/regresyon.sh <dizin> [TE TE500 … SPUV2 SPUT2 BR500 TD500]
SP_DPR=2 SP_VIEWS=800x360,844x390,915x412 node tests/browser-ticaret-son-eksikler0-sp.cjs
```
