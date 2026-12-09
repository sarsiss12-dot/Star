# TİCARET-ACİL-EKSİKLER.0 — sonuç

Görev: `TICARET-ACIL-EKSIKLER0.md` (görev dalı `claude/stars-ticaret-acil-eksikler0-gorev`). Uygulama dalı `claude/stars-ticaret-acil-eksikler0`. Sabit ürün tabanı (K0) PR #104 `f42cf8d36a2fd7431d27a9dd4ed66ebcac28e9df`. Kimlik değişmedi: 96h10p58 / MP.8.9b57, Save8 v8, MP paket 4, protokol 1. ZIP / tag / sürüm artırımı / Render / main yok. `RELEASE-MANIFEST.json` yalnız dört SHA (commerce.js, commerce-ui.js, diplomacy.js, ui.js); `python3 tools/verify-release.py` → DOĞRULANDI 19 dosya, build 96h10p58.

## 0. Kapı tablosu

| Kapı | Durum | K0 | Aday | Kanıt |
| --- | --- | --- | --- | --- |
| A — Pakt transit | TAMAM | kabul A1–A5 0/5 | 5/0; kampanyada izin çifti 2 → 0, ek 36 Etki 0 | `node/kabul-*.txt`, `kampanya/` |
| B — Ticaret İstasyonu uç limanı | TAMAM | B1–B7 0/7; SP T1/T4 FAIL; TE3/TE4 FAIL | B 7/0; SP T4 3/3 (legs + konvoy source = istasyon, teslim stokta); TE3 / TE4 PASS (100/9); 500/16 TE3 3/3, TE4 2/3 (aralıklı Save8 farkı, §6.1) | `node/`, `chromium/sp-ticaret-acil-eksikler/`, `chromium/TE*/` |
| C — Kaynak görünürlüğü | TAMAM | C1 0/1, M1 0/1; SP T1/T2 FAIL; TE1/TE2 FAIL | C1 / M1 PASS; SP T2 '?' ≤ 171–291 ms; MP B pakt ortağında host verisi, C'de yok; açık formda pakt feshi → '?' 117 ms | aynı |
| D — Stratejik ticaret | TAMAM (tek seferlik) | D1 PASS (motor kuralı zaten vardı); SP T5 FAIL (arayüz yolu yok) | D1 PASS; SP T5 3/3 (masada `cargo {r,v}` + liman çifti, 13 birim kapalı) | aynı |
| E — Mobil + kapasite | TAMAM | E1 / E2 0/2; SP T3 / T6 FAIL | E 2/0; SP T3 / T6 / T7 3/3 | `chromium/sp-ticaret-acil-eksikler/*.png` |
| F — Save8 / RNG | TAMAM | — | 3 tohum × 36 ay: tetiksiz 23 ay Save8 + RNG birebir; ilk ayrışma yalnız ilk `pactRight` tetiğinden sonra; K0'nun 36 aylık kaydı + 30 eski K0 Save8 adayda bayt bayt aynı yeniden kaydedilir | `node/esdeger.txt` (35/0) |
| G — Node / Chromium / MP regresyon | KISMEN | Node 279 / 7.069 / 49 / 16 NOT RUN; Chromium PR #104 sayıları | Node 281 / 7.087 / 49 / 17 NOT RUN, yeni FAIL 0; 25 Chromium regresyonu (17 MP / PWA + 8 SP) K0 ile aynı; yeni TE500 TE4 aralıklı 1/3 (kök açık) | `node/runall-*.txt`, `chromium/` |
| H — CPU | KISMEN | A/A ±19 % (p95) | 500/16 ort. Δp95 +1,9 %; ulu ort. +1,9 %, tek kayıtta tekrar ölçüm +8,7 % (p95); `aiOpportunityTick` +8–23 ms = pakt hakkıyla yeni müzakereler; kare başına ticaret taraması 0 | `perf/` |
| I — Saha | NOT RUN | | Fiziksel Android, gerçek internet / LAN, canlı Render koşulmadı | — |


## 1. K0 negatif kontrol (değişiklikten önce, aynı testlerle)

- Node kabul paketi `tests/ticaret_acil_eksikler0_test.js` K0'da **1/17** (yalnız D1 geçer: motor stratejik malı düzenli freight'ten zaten reddediyor ve tek seferlik 1–12 kuralı vardı). Hatalar görevin §1 bulgularını doğrular: `pakt: 1 limanları 0 taşıyıcısına açık` beklentisi FAIL (pakt hak vermiyor), `Commerce.terminals is not a function`, `Seçilen çıkış limanı gönderenin bilinen ticaret limanı değil` (istasyon), `Commerce.econView is not a function`, hediye önizlemesi `seçilen 1000 alaşım` değil sabit 200.
- SP Chromium `tests/browser-ticaret-acil-eksikler0-sp.cjs` K0'da **3/18** (yalnız T7 üç çözünürlükte: PortPick şeridi K0'da da başlığı örtmüyordu). T1 istasyon seçeneği listede yok (`[{"v":30,"t":"Ithkrim-95"}]`), T3 alt düğme 38 px, T4 "Çıkış ve varış limanı geçerli seçilmeli", T5 özel materyal formu yok, T6 hediye önizleme seçimi yok.
- MP `MP8_SCEN=TE` K0 rölesiyle (`STARS_RELAY_ROOT=<K0>`) **2/4** (TE0 kurulum + fikstür PASS; TE1–TE4 FAIL): K0 aynasında `mpEcon` yok, form '?' kipine geçmez, K0 host istasyon hediyesini "Seçilen çıkış limanı gönderenin bilinen ticaret limanı değil" ile reddeder.
- Kod: K0 `Commerce.portRight` pakt hakkı içermiyordu (yalnız `portTransit` / grants / federasyon yasası); `Commerce.port` yalnız koloni `liman`; form / PortPick / `freightPlan` uçları `tradeHubs`; ticaret formunda stok / net yoktu; hediye PortPick önizlemesi sabit 200.

## 2. Değişiklikler (çalışma zamanı)

### 2.1 Pakt → ticari transit (`commerce.js`)

- `Commerce.pactRight(owner,carrier)`: karşılıklı `pact` ve `!tradeBlocked(owner,carrier)` (yalıtımcı doktrin / yaptırım / kaçakçılık kapıları aynen). Yeni kayıt yazmaz → Save8 biçimi aynı; pakt bitince kendiliğinden biter.
- `portRight` sırası: aynı devlet → temas / savaş / `diploBlocked` / iki yönlü ambargo kapıları (aynen, önce) → bağımsız `portTransit` izni / grants → **pakt** → federasyon `ticaret` yasası. Yani pakt hiçbir yasak kapıyı aşmaz; askerî geçiş, görüş, sömürgeleştirme değildir (yalnız `Commerce` ticari rota).
- İki yönlü rota iki taşıyıcının ayrı hakkını ister (A2: 0–1 paktı 1–2 aktarmasını açmaz; 1–2 paktı da eklenince açılır).
- Bağımsız izin pakt feshinde silinmez; `revokePortTransit` yalnız bağımsız kaydı kaldırır (A4). `transitInfo` arayüze iki hakkı ayrı söyler.
- `aiPermitRenew` pakt ortağı için 36 Etki'lik yenileme istemez (A5); `permitWarn` pakt ortağına "ticaret anlaşması sürdükçe ticari transit yine açık" notu ekler.
- `diplomacy.js makePact / breakPact` → `Commerce.memoReset()` (tick ömürlü rota önbelleği pakt değişince geçersiz).

### 2.2 Ticaret İstasyonu uç liman (`commerce.js`)

- `station(e,id)`: `G.sys[id].built.tic_ist===e.id`, sahip yaşıyor, sistem sahipsiz ya da yine onun (ele geçirilmiş sistemdeki yabancı yapı liman olmaz). `port(e,id)` = koloni limanı **veya** istasyon.
- `terminals(e)` = `tradeHubs(e)` (aynı sıra) + koloni limanı olmayan geçerli istasyonlar; aynı sistem bir kez. Form, PortPick ve MP `source/target` doğrulaması bunu kullanır.
- `autoTerminals(e)`: **otomatik** (açık seçimsiz) planda uçlar K0 gibi `tradeHubs`; devletin hiç koloni limanı yoksa istasyonlar. İlk aday tüm terminal listesini otomatik plana veriyordu → AI'nın karar anındaki ETA'sı (`tradeHubs`) ile gerçek plan ayrıştı ve dört eski paket (`stratejik_kaynak_pilot0` K6/K7, `p58_uzak` U1/U2, `stratejik_talep1` T6) FAIL verdi; bu ayrım onları K0 değerlerine döndürdü.
- Kapasite: `volume(e,from,to)` = `routeVolume` + istasyon-yalnız her uç için `stationVolume` 12 (koloni limanlı sistemde ek yok; çift sayım 0). Eski dünyada istasyon-yalnız uç hiç geçerli olmadığından mevcut hatların hacmi aynı.
- Normal aktarma hakkı DEĞİŞMEDİ: istasyon aktarması yine yalnız genişletilmiş stratejik rota (`relay(...,extended)`), t_lojistik kapısı aynen.
- İstasyon stok tutmaz: yükleme / teslim devlet stoğundan, tek kez (B2 / B3 / B7).
- Yıkılmış / başkasının / metin kimlikli istasyon: açık seçim gerekçeyle reddedilir, otomatiğe sessiz dönüş yok (B5, M2, TE4).

### 2.3 Stok / aylık net görünürlüğü (`commerce.js`, `commerce-ui.js`, MP aynası)

- Tek yetki kuralı `econRight(v,o)`: kendisi `self`; istihbarat ≥3 `intel` (standart + stratejik miktar / net); karşılıklı pakt (savaş / yaptırım yok, iki yönlü temas) `pact` → standart 5 malın stok + aylık neti, stratejikte yalnız var / yok; yoksa `null` → arayüzde **'?'** (asla 0).
- `econView0` motor verisinden (`e.res`, `e.inc`); stratejikte "yatak / depoda / üretim / satışa uygun" ayrı.
- MP: misafir hiçbir yabancı değeri kendi aynasından türetmez. Host aynası (`research/mp6/mirror.js`) yalnız temaslı ve yetkili devletler için `mine.mpEcon[π(o)]` yazar (yeni ağ alanı değil, ayna içinde misafirin kendi devlet kaydı); C'ye B'nin paktı hakkında hiçbir şey gitmez. Yabancı kabuk `res` sıfır kalır (M1).
- Misafir pencere açıkken aynayı bekletir (dünya kurulmaz); `guest-stars.js liveEcon()` bekletme sırasında yalnız `S.mirror.emps[0].mpEcon`'u `G.p.mpEcon`'a kopyalar → pakt feshi açık formda 117 ms'de '?' (TE2; `held=1, liveEcon=1`).
- Form hücreleri `econSig` imzası değişince yerinde boyanır (ay başı / host rev / ortak / liman seçimi); her karede dünya taraması yok.

### 2.4 Özel materyal (`commerce-ui.js`)

- `G.cfg.strategic` açıkken formda "Tek seferlik özel materyal kargosu" bölümü (`rareHtml`): tür, 1–12 tam birim, kendi depon / ortak durumu, kapalı nedeni (`rareCheck`: t_lojistik, miktar, stok). Düğme mevcut müzakere masasına `cargo {r,v}` + seçilen liman çiftiyle teklif hazırlar (`rareDeal`); karar yine `dealQuote` / `executeDeal`. Düzenli aylık stratejik freight YOK (motor reddi aynen; yalancı seçenek eklenmedi). Stratejik kapalıyken bölüm çizilmez.

### 2.5 Kapasite metni, hediye, mobil (`commerce.js`, `commerce-ui.js`, `ui.js`)

- `capacityText`: yön (çıkış → varış), miktar, birleşik sefer kapasitesi; aylık sınırda zaten taşınan hacim; sığan miktar önerisi. Yabancı stok / liman seviyesi söylenmez.
- Formda seçili hattın kapasite satırı (`.cargoEconCap`, iki yönde ayrı, rezerv).
- Hediye (`ui.js giftMenu`): ihtiyaç satırı `econView`'dan; "Liman önizlemesi için hediye" seçimi (`_giftSel`) PortPick önizlemesine gerçek mal + miktar verir (sabit 200 kalktı); elle seçilen hattın kapasitesi aşan düğmeler kapalı ve "✕ kapasite: v > cap birim/sefer".
- Mobil (`mobileFit`): alt çubuk yapışkan, düğmeler ≥44 px, sanal klavyede odaklanan alan görünür kalır; giriş kontrastı açık metin / koyu zemin.

## 3. Testler — Node

| Paket | K0 | Aday |
| --- | --- | --- |
| `tests/ticaret_acil_eksikler0_test.js` (A1–A5, B1–B7, C1, D1, E1–E2, M1–M2) | 1/17 | 18/0 |
| `STARS_CONTROL_ROOT=<K0> STARS_TAE_SAVES=<K0 kayıtları> tests/ticaret_acil_eksikler0_equivalence_test.js` | — | 35/0 |
| `tests/ticaret_menzil5_test.js` | 37/0 | 37/0 (M4 bilinçli güncelleme) |
| `tests/stratejik_kaynak_pilot0_test.js` | 9/0 | 9/0 (K8/K9 bilinçli güncelleme; kanıt satırı K0 ile aynı) |

Bilinçli test güncellemeleri:
- `ticaret_menzil5` M4: "istasyon gezegen Ticaret Limanı sayılmaz" → istasyon sahibinin uç limanıdır; aktarma hakkı değişmedi.
- `stratejik_kaynak_pilot0` K8/K9: akıştaki `aiTurn(seller)` satıcı ile aktarma sahibi arasında gerçek bir karşılıklı pakt kuruyor (K0'da da aynı pakt). "İzni sil → rota yok" yoklamasında pakt artık transit verdiğinden yoklama sırasında pakt geçici askıya alınır, sonra geri konur. `AI KANIT {"seller":1,"buyer":3,"stock":2,"received":3,"receipt":1,"reactor":1}` K0 ile birebir.

Tam koşu (`STARS_TEST_WORKERS=3 node tests/run-all.js`):

| | Paket | PASS | FAIL | NOT RUN |
| --- | --- | --- | --- | --- |
| K0 (`git worktree` f42cf8d3) | 279 | 7.069 | 49 | 16 |
| Aday | 281 | 7.087 | 49 | 17 |

FAIL kümesi paket ve sayı olarak birebir aynı (`node/runall-fark.txt`). +18 PASS yeni kabul paketi; fazladan NOT RUN kontrol kökü isteyen eşdeğerlik paketi (ayrıca 35/0). İlk aday koşusu (`runall-aday-ilk.txt`, 281 / 7.072 / 64) `autoTerminals` ve manifest güncellemesinden önceydi; FAIL'lerin kökü yukarıda.

## 4. Save8 / RNG (KAPI F)

`ticaret_acil_eksikler0_equivalence_test.js`: K0 ve aday aynı tohumdan ay ay, tetik sayaçları (`pactRight`, `station`, `stationOnly` true dönüşü):

| Tohum | Yapılandırma | Tetiksiz birebir ay | İlk tetik | İlk ayrışma |
| --- | --- | --- | --- | --- |
| 11 | orta / 6 AI | 6 | 7. ay (pactRight) | 25. ay |
| 22 | orta / 5 AI | 10 | 11. ay | yok (36 ay) |
| 404 | ulu / 9 AI | 7 | 8. ay | yok (36 ay) |

Toplam 23 tetiksiz ay Save8 SHA-256 + RNG birebir. K0'nun 36 aylık kaydı ve 30 eski K0 Save8 (500/16 tohum 11/23/42/123/404 × 60/120/180/240. ay = 20; ulu/9 aynı 5 tohum × 60/120. ay = 10) adayda açılır ve yeniden kayıt bayt bayt aynıdır. Doğal oyunda istasyon uç tetiği 0 (`station` sayacı 0): ayrışma yalnız pakt hakkından.

## 5. Doğal kampanya (3 yapılandırma × 120 ay)

`research/ticaret-acil-eksikler0/kampanya.cjs` (salt gözlem):

| Yapılandırma | İlk pakt hakkı | İlk ayrışma | Sözleşme K0 → aday | İzin çifti (hiç) | İzin-ay | İstasyon uçlu sözleşme | Son ay teslim K0 → aday |
| --- | --- | --- | --- | --- | --- | --- | --- |
| orta/6 s11 | 7. ay | 21. ay | 30 → 29 | 2 → 0 | 24 → 0 | 0 / 0 | 2.424 → 2.664 |
| orta/5 s22 | 7. ay | 24. ay | 31 → 35 | 0 → 0 | 0 → 0 | 0 / 0 | 2.060 → 1.885 |
| ulu/9 s404 | 5. ay | 38. ay | 16 → 17 | 0 → 0 | 0 → 0 | 0 / 0 | 1.830 → 1.350 |

- Pakt ortakları arasındaki 36 Etki'lik izin ihtiyacı kalktı (s11'de 2 çift / 24 izin-ayı → 0).
- Ayrışma sonrası teslim sayıları kaotik: tek RNG plasebo bandı kurulmadığından **ekonomik fayda iddia edilmiyor**; teslim düşüşü (s22, s404) ne fayda ne zarar olarak yorumlanmadı.
- `autoTerminals` sonrası kampanya yeniden koşuldu: üç aday çıktısı duvar saati dışında önceki ile bayt bayt aynı.

## 6. Chromium (KAPI B / C / D / E / G) — sırayla

### 6.1 Yeni senaryolar

| Senaryo | K0 | Aday |
| --- | --- | --- |
| SP `browser-ticaret-acil-eksikler0-sp.cjs` (T1–T7 × 800×360 / 844×390 / 915×412) | 3/18 | 21/0 |
| MP `MP8_SCEN=TE` (host + B + C, ulu / 9 AI) | 2/4 | 6/0 |
| MP `MP8_SCEN=TE MP8_TE500=1` (500 / 16 AI) | — | 3 koşu: 5/1, 6/0, 6/0 (aşağıda) |

**TE500 aralıklı FAIL (açık):** ilk koşuda (`chromium/TE500-ilk.txt`) TE4'ün "reddedilen ham komutlardan sonra host Save8 aynı" iddiası FAIL (SHA `6a802c67…` → `0202bb3e…`); TE0–TE3 PASS. Teste alan düzeyinde Save8 fark tanısı eklendi (`TE4 SAVE8 FARK` satırı); tanılı iki koşu (`TE500-tani1.txt`, `TE500-tani2.txt`) 6/0, fark yakalanamadı. Node yeniden üretimi (`research/ticaret-acil-eksikler0/te4-repro.cjs`, gerçek 500/16 harita, aynı fikstür ve üç ham komut) her komutta host Save8'ini değişmeden bırakıyor: komut yolu (`why` → `dealQuote`) dünyaya yazmıyor. Kök BELİRLENEMEDİ; adaylar komut dışında o 600 ms'de host sayfasında süren iş (yayın / görünürlük / hız). İlk FAIL silinmedi.

### 6.2 Regresyonlar (aday, sırayla, `research/ticaret-acil-eksikler0/regresyon.sh`)

| Senaryo | Aday | PR #104 (= K0) aynı ortam | Not |
| --- | --- | --- | --- |
| AM / AM500 | 7/0 · 7/0 | 7/0 · 7/0 | |
| LH / LH500 | 8/0 · 8/0 | 8/0 · 8/0 | |
| DA / DB | 9/0 · 9/0 | 9/0 · 9/0 | |
| N / R / J | 9/0 · 5/0 · 5/0 | 9/0 · 5/0 · 5/0 | |
| BS / BI / BZ | 6/0 · 7/0 · 6/0 | 6/0 · 7/0 · 6/0 | |
| TI / CB / BP | 2/0 · 3/0 · 6/0 | 2/0 · 3/0 · 6/0 | |
| I (500 / 16, `MP8_I_MIN=8`) | 4/0 | 4/0 | |
| PWA `browser-96h10.cjs` | 27 PASS, 0 FAIL | 27 PASS | |
| SP ambargo / liman-harita / borsa-sade / borsa-süresiz | 12/0 · 27/0 · 21/0 · 24/0 | aynı | |
| SP ticaret-menzil5 / p59-borsa | 15/0 · 18/0 | aynı | |
| SP ticaret-tamamlama | 9/6 | 9/6 | U1 / U5 × 3 çözünürlük, bilinen eski FAIL |
| SP ticaret-son-eksikler | 18/6 | 18/6 | V6 / V8 × 3, aynı hata metni ("yenileme düğmesi", `/Gereken transit izni/`) |

PR #104 sütunu `reports/codex/evidence/ai-ambargo-denge0/regresyon/` (PR #104'ün aday kolu = bu fazın K0'ı). Yeni FAIL yok.

## 7. CPU (KAPI H)

Aynı Node süreci, iki ayrı vm çalışma zamanı (K0 `git archive f42cf8d3` sabit kopya ↔ aday), aynı Save8'den tek ay, ABBA sırası, N=24 / kol, gerçek saat (`research/ticaret-acil-eksikler0/perf-abba.cjs`). Kayıtlar: 100/9 (ulu) ve 500/16, tohum 11, 120. ay; her birine `istasyon-ekle.cjs` ile 0 / 1 / 5 / 20 / 100 Ticaret İstasyonu (ulu'da boş uygun sistem yalnız 42 olduğundan "100" = 42). Kayıtlarda pakt olduğu için iki kolun Save8'i ilk aydan farklıdır (beklenen; pakt hakkı tetiklenir).

### 7.1 Ay süresi (ms)

| Kayıt | K0 p50 → aday | Δp50 | K0 p95 → aday | Δp95 | `aiOpportunityTick` ort. K0 → aday |
| --- | --- | --- | --- | --- | --- |
| ulu st0 | 229,4 → 223,1 | −2,8 % | 355,5 → 283,4 | −20,3 % | 15,0 → 23,1 |
| ulu st1 | 216,6 → 244,0 | +12,6 % | 274,4 → 322,1 | +17,4 % | 13,9 → 22,2 |
| ulu st1 (2. ölçüm) | | +2,9 % | | +8,7 % | +10,7 |
| ulu st5 | 242,3 → 243,3 | +0,4 % | 353,7 → 331,5 | −6,3 % | 16,2 → 24,5 |
| ulu st20 | 242,5 → 227,1 | −6,4 % | 288,3 → 302,8 | +5,1 % | 13,5 → 23,7 |
| ulu st42 | 197,0 → 218,0 | +10,6 % | 295,6 → 297,7 | +0,7 % | 13,6 → 22,0 |
| 500 st0 | 1.454,9 → 1.427,6 | −1,9 % | 1.841,2 → 1.830,3 | −0,6 % | 9,4 → 30,1 |
| 500 st1 | 1.694,5 → 1.628,2 | −3,9 % | 1.847,3 → 2.059,0 | +11,5 % | 10,6 → 33,9 |
| 500 st1 (2. ölçüm) | | +1,3 % | | +1,5 % | +20,3 |
| 500 st5 | 1.618,7 → 1.544,6 | −4,6 % | 1.977,8 → 1.826,5 | −7,7 % | 10,7 → 30,4 |
| 500 st20 | 1.525,4 → 1.487,3 | −2,5 % | 1.738,5 → 1.734,2 | −0,3 % | 9,1 → 29,8 |
| 500 st100 | 1.526,5 → 1.637,1 | +7,2 % | 1.803,5 → 1.918,5 | +6,4 % | 9,8 → 32,4 |
| 500 st100 (2. ölçüm) | | +3,5 % | | −6,2 % | +18,7 |

İlk tur ortalaması: ulu Δp50 +2,9 %, Δp95 −0,7 %, Δort. +1,9 %; 500/16 Δp50 −1,1 %, Δp95 +1,9 %, Δort. +0,6 %.

A/A (K0 ↔ K0, aynı yöntem): ulu st0 p95 −18,7 %, ulu st20 +4,4 %, 500 st0 +3,4 %, 500 st20 +6,4 %; `aiOpportunityTick` farkı ≤ 1,1 ms. Tek kayıt p95'i bu gürültü bandında (±19 %) karar için yeterli değil.

### 7.2 Deterministik iş farkı

`aiOpportunityTick` A/A'da ±1 ms iken adayda ulu +8–11 ms, 500/16 +19–23 ms. Çağrı sayımı (`research/ticaret-acil-eksikler0/firsat-sayim.cjs`, tek ay, `perf/firsat-sayim.txt`):

| Kayıt | Kol | `aiTerms` | `dealQuote` | `aiNegotiate` (ms) | `pactRight` (ms) | `portRight` (ms) | toplam (ms) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 500/16 | K0 | 0 | 0 | 0 | — | 461 (0,7) | 24,0 |
| 500/16 | aday | 3 | 13 | 3 (24,0) | 436 (0,9) | 672 (2,0) | 56,6 |
| ulu | K0 | 3 | 6 | 1 (9,9) | — | 345 (0,5) | 24,8 |
| ulu | aday | 5 | 12 | 2 (19,9) | 240 (0,5) | 347 (1,1) | 36,6 |

Artışın kaynağı yeni kuralın kendi ek yükü değil (pakt / liman hakkı denetimi ≤ 2 ms): K0'da izin yokluğundan kapanan rotalar pakt hakkıyla açılınca AI gerçek müzakere yapıyor. Bu, görevin istediği davranışın bedeli; ulu'da ay ortalamasının ≈ %4–5'i, 500/16'da ≈ %1,3'ü.

### 7.3 Harita kareleri (Chromium, `perf-frame.cjs`, 120 kare × 4 tur ABBA, normal / diplomasi / liman seçim kipi)

| İstasyon | Boyut | normal p95 K0 → aday | diplomasi p95 | seçim p95 | kare başına `route` / `preview` / `freightPlan` |
| --- | --- | --- | --- | --- | --- |
| 0 | 100/9 | 1,69 → 1,40 ms | 1,50 → 1,50 | 1,60 → 2,09 | 0 / 0 / 0 (iki kol) |
| 0 | 500/16 | 2,29 → 2,00 | 2,00 → 2,30 | 2,20 → 2,30 | 0 |
| 20 | 100/9 | 1,70 → 1,50 | 1,50 → 1,90 | 1,70 → 1,69 | 0 |
| 20 | 500/16 | 2,00 → 2,00 | 2,60 → 2,19 | 2,29 → 2,10 | 0 |

Kare süresi 1–2,6 ms; p50 farkı 0 ya da 0,1 ms. p95 farkları 0,1 ms ölçüm çözünürlüğünde ±0,5 ms içinde ve iki yönde. Normal kipte yeni kare başına ticaret taraması 0.

**Karar: KISMEN.** 500/16'da ortalama ve tekrar ölçümler +5 % içinde; ulu'da ay ortalaması pakt kaynaklı yeni müzakerelerle ≈ +%2–8 (tekrarda p95 +8,7 %). Gürültü bandı geniş (A/A ±19 %); sessiz makinede daha çok örnekle yeniden ölçülmeli.

## 8. Gizlilik ve yetki

- Yabancı ekonomi yalnız `econRight` ile; MP'de yalnız host. TE1: C aynasında B–Z paktına ait `mpEcon` yok; C'nin formunda B '?'.
- Pakt feshinde `mpEcon` aynadan düşer; misafir bekletmede `liveEcon` ile hücreler '?' olur (cache kalmaz).
- Ham komutlar (TE4 / M2): başkasının istasyonu, metin kimlik, yıkılmış istasyon → red, host Save8 aynı, sözleşme sayısı aynı.

## 9. Açık kalanlar / NOT RUN

- KAPI I: fiziksel Android, gerçek internet / LAN, canlı Render NOT RUN.
- Borsa `boardOnceCap` misafirde yanlış "Uygun rota yok" (PR #104'ten devreden) AÇIK; bu fazda dokunulmadı.
- Düzenli aylık stratejik sözleşme yok (yalnız tek seferlik kargo): motor kuralı ve Save8 / MP dengesi olmadan eklenmedi.
- MP 4 sn / 30 sn kopma, Save8 → yeni oda ve aynı odaya dönüşün pakt / istasyon ekonomisiyle birlikte ayrı senaryosu yazılmadı; R / N / J regresyonları mevcut yolları kapsar.
- Pakt hakkı pakt feshinde biter; pakt sonrası ayrı süresiz izin bırakmak ürün kararı olarak uygulanmadı (görevdeki önerilen anlam).
