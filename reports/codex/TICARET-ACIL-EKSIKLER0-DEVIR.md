# TİCARET-ACİL-EKSİKLER.0 devir

Sonuç: [TICARET-ACIL-EKSIKLER0-SONUC.md](TICARET-ACIL-EKSIKLER0-SONUC.md). Görev: [`TICARET-ACIL-EKSIKLER0.md`](../../TICARET-ACIL-EKSIKLER0.md).

- **Dal:** `claude/stars-ticaret-acil-eksikler0`. Taslak PR görev dalını hedefler (`claude/stars-ticaret-acil-eksikler0-gorev` @ `65fd12ea`).
- **Ürün tabanı (K0):** PR #104 `f42cf8d36a2fd7431d27a9dd4ed66ebcac28e9df`.
- **Kimlik aynı:** 96h10p58 / MP.8.9b57, Save8 v8, MP paket 4, protokol 1. ZIP / etiket / sürüm yok; `RELEASE-MANIFEST.json` yalnız `commerce.js`, `commerce-ui.js`, `diplomacy.js`, `ui.js` SHA'sı.
- **MP:** yeni komut / protokol yok. Host aynası (`research/mp6/mirror.js`) misafirin kendi devlet kaydına yetkili `mpEcon` ekler; misafir (`research/mp6/client/guest-stars.js`) pencere açıkken bekletilen aynadan yalnız bu alanı canlı alır (`liveEcon`).

## Ne değişti (özet)

| Yer | İşlev | Davranış |
| --- | --- | --- |
| `commerce.js` | `pactRight`, `portRight` | Karşılıklı pakt (+ `!tradeBlocked`) ticari aktarma hakkı verir; kayıt yazmaz, ücret yok, savaş / `diploBlocked` / ambargo kapıları önce. Bağımsız `portTransit` izni ayrı kalır. |
| aynı | `transitInfo`, `aiPermitRenew`, `permitWarn` | Arayüz iki hakkı ayrı söyler; AI pakt ortağından 36 Etki'lik yenileme istemez. |
| aynı | `station`, `port`, `terminals`, `autoTerminals`, `stationOnly`, `volume`, `stationVolume` | Ticaret İstasyonu (`built.tic_ist`) sahibinin uç limanı; açık seçimde her zaman, otomatik planda yalnız koloni limanı yoksa. İstasyon-yalnız uç +12 kapasite. Aktarma hakkı değişmedi (yalnız genişletilmiş stratejik rota). |
| aynı | `capacityText`, `econRight`, `econView`, `econView0` | Gerekçeli kapasite reddi; tek yetki kuralıyla stok / aylık net (self / intel ≥3 / pakt / '?'). |
| `commerce-ui.js` | form, PortPick, `econHtml/econPaint/econSig`, `rareHtml/rareCheck/rareDeal`, `mobileFit` | 🏪 istasyon seçenekleri, iki taraf stok / net tablosu, seçili hat kapasitesi, tek seferlik özel materyal → masa, mobil alt çubuk. |
| `ui.js` | `giftMenu`, ilişki etiketleri | Hediye önizlemesi gerçek mal + miktar (`_giftSel`), kapasiteyi aşan düğmeler gerekçeyle kapalı; pakt transit etiketi. |
| `diplomacy.js` | `makePact`, `breakPact` | `Commerce.memoReset()`. |

## Dikkat

- **Yeni ticari hak yolu** `Commerce.portRight` içinde, pakttan ÖNCE gelen yasak kapılarını aşmamalı. Pakt hakkı yalnız `Commerce` ticari rotası içindir; askerî geçiş / görüş / filo erişimine bağlama.
- **Otomatik plan uçları:** `freightPlan` otomatik seçimde `autoTerminals` kullanır. Tüm `terminals` listesini otomatik plana vermek AI'nın karar anındaki ETA'sını (`tradeHubs`) gerçek plandan ayırır ve stratejik alım testlerini bozar (ilk adayda 4 paket FAIL). İstasyonu AI kararına sokmak istenirse AI'nın ETA / kapasite önizlemesi de aynı listeyle hesaplanmalı (ayrı faz, K0'a karşı ölçülerek).
- **Yetki:** yabancı stok / net yalnız `econRight`'tan. MP misafiri `G.p.mpEcon` dışında yabancı değer türetmemeli; aynaya yeni ekonomi alanı eklerken host'ta `econRight` + temas denetimi şart.
- Misafir pencere açıkken ayna bekletilir; bekletme sırasında yalnız `mpEcon` canlı (`liveEcon`). Başka canlı alan eklenecekse aynı dar desen (yalnız kendi devlet kaydı, `S.stats` sayacı).
- `tests/ticaret_menzil5_test.js` M4 ve `tests/stratejik_kaynak_pilot0_test.js` K8/K9 bilinçli güncellendi (sonuç §3).
- Komut `why` kapıları `pure()` dışında çalışır (`mp-core` satır ~1592). Bu fazda değişmedi; Node yeniden üretiminde (`research/ticaret-acil-eksikler0/te4-repro.cjs`) reddedilen hediye komutları host Save8'ini değiştirmez.

## Açık / sonraki

- Borsa `boardOnceCap` misafir yanlış "Uygun rota yok" (PR #104'ten devreden; dokunulmadı).
- Düzenli aylık stratejik sözleşme yok (yalnız tek seferlik kargo).
- Pakt sonrası ayrı süresiz izin bırakma (ürün kararı; uygulanmadı).
- MP pakt / istasyon ekonomisinin kopma / yeni oda / aynı odaya dönüş ile birlikte ayrı senaryosu yok.
- Fiziksel Android, gerçek internet / LAN, Render: NOT RUN.

## Komutlar

```sh
export STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium
node tests/ticaret_acil_eksikler0_test.js                              # A1–A5, B1–B7, C1, D1, E1–E2, M1–M2
STARS_ROOT=<K0> node tests/ticaret_acil_eksikler0_test.js              # negatif kontrol (beklenen 1/17)
STARS_CONTROL_ROOT=<K0> [STARS_TAE_SAVES=<K0 kayıtları>] node tests/ticaret_acil_eksikler0_equivalence_test.js
node tests/browser-ticaret-acil-eksikler0-sp.cjs                       # T1–T7, 3 yatay görünüm (TAE_BASELINE=1 STARS_ROOT=<K0>: K0)
MP8_SCEN=TE node tests/browser-mp8.cjs                                 # host + B + C, 100/9
MP8_SCEN=TE MP8_TE500=1 node tests/browser-mp8.cjs                     # 500/16
K0=<K0> bash research/ticaret-acil-eksikler0/regresyon.sh <dizin> [TE TE500 TEK0 SPTAE AM AM500 LH LH500 DA DB N R J BS BI BZ TI CB BP I PWA SP...]
STARS_K0=<K0> sh research/ticaret-acil-eksikler0/kampanya.sh <çıkış> [ay]
node research/ticaret-acil-eksikler0/istasyon-ekle.cjs <kök> <kayıt> <n> <çıkış>     # CPU için istasyonlu kayıt
N=24 node research/ticaret-acil-eksikler0/perf-abba.cjs <kökA> <kökB> <kayıt...>
ST=<n> node research/ticaret-acil-eksikler0/perf-frame.cjs <kökA> <kökB> <çıkış.json> [tur]
node research/ticaret-acil-eksikler0/te4-repro.cjs <kök> [s500 16 404]
```

K0 kökü `git archive f42cf8d3` sabit kopya olmalı (bağ değil).
