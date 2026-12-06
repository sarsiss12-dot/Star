# TİCARET-MENZİL-3TEN5E.0 sonucu

**Karar: KISMEN.** Gezegen Ticaret Limanı ve Ticaret İstasyonunun (yalnız mevcut extended rolünde) ticari ikmal etabı 3'ten 5 hiperyol sıçramasına çıktı. 3/4/5/6 matrisi görev tablosuyla birebir. Transit, ambargo, savaş, abluka, askerî geçiş ayrımı, kapasite, tek makbuz, 4–5. sıçramada kaydet→yükle ve MP senaryoları PASS. Tam Node'da yeni FAIL yalnız iki eski vakanın 3 sıçrama önkoşulundan geliyor; bunlar adaptörle K0 ile aynı. CPU: borsasız 100 sistemde fark yok; borsalı kayıtta ve geç 500 sistemde medyan +%10–16 ek iş (daha geniş ticaret ağı ve borsa AI rota değerlendirmesi), p95 +%20'ye kadar. KISMEN nedeni: genel Save8 devam engeli (PR #94/#95) bu görevin dışında açık; 5 sıçramanın geç oyunda ticaret ağı enerji gelirini belirgin artırması bir denge riski olarak kullanıcı kararına kalıyor.

- Sabit ürün tabanı (K0): PR #96 `56a3805baad6222702774b8ae91f072d4f48978b`.
- Görev dalı `claude/stars-ticaret-menzil5-gorev` @ `61acad8ef83d98cd59753a5dfb7188129c19a07a` (yalnız görev belgesi; kod değişmedi).
- Uygulama dalı `claude/stars-ticaret-menzil5`. Ürün commit'i (K1) `05c7959a514b024529db7d8e4532311ededa98ea`; sonraki commit'ler yalnız test, araç, kanıt ve rapor (çalışma zamanı dosyaları 05c7959a ile aynı). Raporun doğrulanmış önceki commit'i: `d9cb0cd598ad80c4567eba745ad88717a8d0ab24`.
- Kimlik değişmedi: 96h10p58 / stars-v96h10p58 / MP.8.9b57, Save8 v8, MP paket 4, protokol 1. ZIP, etiket, main birleştirmesi, Render ve ücretli işlem yok. `RELEASE-MANIFEST.json` yalnız üç dosya SHA'sı; `verify-release` DOĞRULANDI (19 dosya).

## 1. Değişiklik (en küçük tutarlı uygulama)

| Dosya | Değişiklik |
|---|---|
| `economy.js` | `const TRADE_HOP_LIMIT = 5;` (tek kaynak, eski 3). `tradeHubBfs` `cur.d >= TRADE_HOP_LIMIT`; `pactValue` `hopDist(a, b, TRADE_HOP_LIMIT)`. `tradeInfo` formülü, doygunluk ve çarpanlar aynı. |
| `commerce.js` | `hopLimit:TRADE_HOP_LIMIT`, `hopStride:hopLimit+1`. `route`: `initialHops>hopLimit`, durum anahtarı `(origin·N+id)·hopStride+hops`, `row.hops>=hopLimit` kesmesi, aktarma kuyruğu `row.hops<hopLimit-1`. `remainingRoute` `++hops>hopLimit`; `tick0` yeniden planlama `used+(moving?1:0)>hopLimit`, adım `(v.hops??v.step)>=hopLimit`; `restore` `v.hops>hopLimit` red. Metinler “beş sıçrama” (legGate, boardRouteInfo, preview supplyHops, transitValid, transitAsk). |
| `ui.js` | “Limanlar 5 sıçrama içinde”. |

Bilerek değişmeyenler: `tick0` içindeki `v.route.length>4` kalan rota tetiği (eski aktarmalı rotaların davranışı aynı kalsın), PERF.1 yorum metni (koruma pini), yakıt formülü `12+2·(path.length−1)`, kapasite, hız, ETA, 150 gün AI/borsa sınırı, istasyon kapasite bonusu, ordinary/extended ayrımı. Savaş, keşif ve kolonileştirme menzilleri ve teknoloji parametrelerine dokunulmadı. Yeni Save8 alanı yok.

**İstasyon rolü:** `Commerce.relay(…, extended=true)` istasyonu yalnız extended (stratejik + iki tarafta `t_lojistik`) rotada aktarma sayar. `Commerce.port()` ve `tradeHubs` istasyonu liman saymaz. Bu sınır korunur: M4 ve M6 ordinary rotada istasyonun hiç aktarmadığını, extended rotada 5 sıçramaya kadar aktardığını gösterir. Rolü genişletmek gerekmedi; ayrı karar yok.

**Durum anahtarı:** 0–5 sayaç için adım `hopLimit+1=6`. 100 sistemlik denetimde 6 adımla çakışma 0. Eski `·4` adımı 0–5 sayaçta 19.998 çakışma üretirdi (K1 vakası).

## 2. 3/4/5/6 matrisi (sentetik, K0 = PR #96, K1 = aday)

`tests/ticaret_menzil5_test.js` (K1 38/0; K0'da `STARS_ROOT` ile 34/0 + 4 NOT RUN). Sayılar hiperyol kenarıdır. [Matris K1](evidence/ticaret-menzil-3ten5e0/hedefli/matris-k1.json), [K0](evidence/ticaret-menzil-3ten5e0/hedefli/matris-k0.json).

| Senaryo | 3 | 4 | 5 | 6 |
|---|---|---|---|---|
| M1 iki gezegen limanı, ara ikmal yok (A→B ve B→A, legGate, preview) | K0/K1 açık | K0 kapalı, K1 açık | K0 kapalı, K1 açık | K0/K1 kapalı (`supplyHops`) |
| M2 extended sınıf, istasyon çıkışta | K0/K1 açık | K0 kapalı, K1 açık | K0 kapalı, K1 açık | K0/K1 kapalı |
| M3 toplam 6–12, arada izinli liman (etaplar) | 3+3 açık | 3+4, 4+4, 4+5 K1 açık | 5+5 K1 açık | 5+6, 6+6 kapalı |
| M4 arada izinli istasyon | 3+3 extended açık | 4+4 extended açık | 5+5 extended açık | 5+6 kapalı; ordinary her durumda kapalı |
| M5 izinsiz liman / izinsiz istasyon / bilinmeyen ara sistem | kapalı | kapalı | kapalı | kapalı |

- M6 istasyon yaşam döngüsü: yok, inşa kuyruğunda, yıkılmış, sahibi savaşta → aktarmaz; yalnız tamamlanmış ve izinli olan (8 sıçrama, ara 4) aktarır.
- K2 eşitlik: eşit maliyetli iki 5 ve iki 3 sıçramalık yolda seçim belirlenimci, tekrarda aynı.
- Gerçek Chromium SP (`tests/browser-ticaret-menzil5-sp.cjs`, 800×360, 844×390, 915×412): gerçek YENİ KAYNAK SÖZLEŞMESİ penceresinin kodu her sınırda `Commerce.preview` ile aynı. K1 3/4/5 “Hat açık”, TEKLİF dokunuşu → AI kabul → konvoy rotası tam k sıçrama, tek teslim; 6 `supplyHops` (“beş sıçrama”). 5+4 transit: “İki yön için ticari liman izni gerekli” → süre seçimi (5 yıl) → Talepleri gönder (dokunuş) → ödeme yok → D onayı → iki yön açık. Taşma yok. K1 15/0, K0 15/0 (K0'da 4/5 `supplyHops`, 5+4 `supplyHops`).

## 3. Güvenlik kapıları (hedefli)

- **T1 transit:** üç ülke, 5 yıllık / süresiz izinle 8 sıçrama (4+4) açık; tek yön izin iki yönlü açık sayılmaz (`permitNeeded`); 360 gün bitişi, süresiz izin iptali, ret, mükerrer oy (“Talep sonuçlandı”) rotayı kapatır; bedel 36 ◈, retle ödeme yok.
- **B1:** 4–5 sıçramalık yolda ambargo (`embargo`), savaş, ara sistemde abluka, ara sahibin ambargosu, bilinmeyen sistem kapatır. Yalnız askerî `passage` ticari rota açmaz; yalnız ticari izin askerî girişi açmaz.
- **C1/C2:** 5 sıçramada kapasite fazlası ve stok eksiği reddedilir; gerçek konvoy tek makbuzla teslim, sayaç ≤5, kayıp konvoy mal yaratmaz (kütle korunur). 10 sıçrama (5+5) ara izinli limanda sayaç sıfırlanır, `legSource=5`.
- **P1 borsa:** tek seferlik ilan 4 ve 5 sıçramada `boardRouteInfo` (ETA 24/29, kapasite 44) kabul sonrası gerçek konvoyla aynı; 6 sıçramada aynı gerekçeyle red. Aylık / sabit fiyat yolu mevcut P59/P60 testlerinde ve MP BI'de PASS (aşağıda).
- **N1 ağ:** aynı devletin iki limanı ve ticaret paktlı limanlar 3/4/5'te bağ, 6'da yok; aynı bağ sayısında `tradeInfo` değerleri aynı formülle (n=1, cap 10, ham 0,0585).

## 4. Save8 ve kayıt

- **S1a:** 5 sıçramalık konvoy 4. sıçramayı aşarken (`v.hops=4`, `v.t>0`) kaydet → yükle → `G.commerce`, RNG ve teslimler kesintisiz koşuyla aynı, tek teslim.
- **S1b:** 10 sıçramada (5+5) ikinci etapta `legSource=5`, `v.hops=4`, kısmen geçilmiş kenarda kaydet → yükle → aynı devam.
- **S1c:** `v.hops=3` ve `5` geçerli; `6`, `−1`, `2.5` kayıt reddedilir.
- **S2:** K0'da oluşturulmuş, yolda 3 sıçramalık konvoy içeren Save8, K0 ve K1'de yüklenip kaydedilince bayt bayt aynı; 60 gün sonra da aynı.
- **Eski kayıt (gerçek kampanya):** p59 kontrolünde 60 ay oynanan seed 11 ulu/9 kaydı K0 ve K1'de yüklenip kaydedildiğinde 892 fark yolu yalnız türetilmiş `e.inc.ene`, `e._trCache`, `e.trade` alanlarındadır. `G.commerce` ve öteki her bayt aynı. Ticaret ağı yüklemede yeniden hesaplandığı için, 4–5 sıçramalık yeni bağlar ilk kayıtta ağ gelirine girer. [Kategoriler](evidence/ticaret-menzil-3ten5e0/eski-testler/p59-eski-kayit-fark-kategorileri.txt), araç `research/ticaret-menzil-3ten5e0/eski-kayit-fark.cjs`.
- **Genel Save8 engeli açık:** PR #94/#95 (`sys._reach` eksikliği, kesintisiz / kaydet-yükle enerji ve Etki farkı) ve P62 500/42 savaş–enerji zinciri ele alınmadı, çözülmüş sayılmaz. Yukarıdaki roundtrip'ler yalnız ticari rota/konvoy alanını kanıtlar.

## 5. Eşdeğerlik ve ilk ayrışma

`research/ticaret-menzil-3ten5e0/esdeger.cjs`: K0, K1 ve K1@3 (aday kaynağı, yalnız `TRADE_HOP_LIMIT=3`). Ay ay Save8 SHA-256 + RNG; tetik ayrı gözlemci runtime'ında (a) `hopDist>3` olan ağ bağı, (b) ikmalsiz >3 sıçramalık konvoy etabı.

| Dünya | Tohum | K1@3 = K0 | İlk tetik ayı | K0≠K1 ilk ay | İlk fark |
|---|---|---|---|---|---|
| 100 / 9 AI, 24 ay | 11 | her ay | 9 | 9 | devlet 5 ve 9 (paktlı), limanlar 88↔69, 5 sıçrama; ilk fark yalnız devlet 5 `economyHistory` enerji (~+5,9/ay) |
| | 99 | her ay | 9 | 10 | devlet 3 ve 7, limanlar 93↔88, 5 sıçrama |
| | 404 | her ay | — | — | 24 ay birebir |
| 500 / 16 AI, 12 ay | 23, 404 | her ay | — | — | 12 ay birebir |

K1@3'ün her ay K0 ile aynı olması, durum anahtarı adımı, sabitler ve metinlerin davranış değiştirmediğini gösterir. Hiçbir tohumda tetikten önce ayrışma yok. Tetikten sonraki ayrışma kaotiktir (tohum 99, 24. ay: K1 toplam enerji K0'ın altında). [100/9](evidence/ticaret-menzil-3ten5e0/esdeger/100-9.json), [500/16](evidence/ticaret-menzil-3ten5e0/esdeger/500-16.json).

Eski fazların eşdeğerlik testleri (kendi kontrol kökleriyle):

| Test (kontrol) | K0 | K1 ham | K1 adaptörlü |
|---|---|---|---|
| p59 (9b2da075) | 6/0 | 5/1 (eski kayıt: türetilmiş ağ alanları) | 6/0 |
| p60 (7ad51e05) | 6/0 | 2/4 (ayrışma 18/26/23. ay, p60 tetiği yok) | 6/0: üç tohumda menzil tetiği 180/330/240. gün, ayrışma sonra |
| stratejik talep 1 (0e0a854) | 2/4 | 2/4, aynı küme | gerekmedi |
| son eksikler (1dec704) | 1/3 | 1/3, aynı küme; p53 kaydında `G.commerce` birebir | gerekmedi |

## 6. Ekonomik etki (formül aynı, erişim genişler)

`research/ticaret-menzil-3ten5e0/ilk-ay.cjs`: aynı geç kayıt K0 ve K1'de yüklenir, bir ay ilerler. [Ham](evidence/ticaret-menzil-3ten5e0/esdeger/ilk-ay.json)

| Kayıt | Yeni 4–5 sıçrama bağı | Açık bağ K0→K1 | Ort. ağ çarpanı | Toplam enerji geliri / ay |
|---|---|---|---|---|
| 100/11, 120. ay | 70 (6 devlet) | 118 → 188 | 0,516 → 0,670 | 1.069 → 1.463 (+%37) |
| 100, 120. ay, 64 ilan | 70 | 118 → 188 | 0,516 → 0,670 | 1.080 → 1.474 (+%37) |
| 500/11, 120. ay | 214 (13 devlet) | 348 → 562 | 0,734 → 0,921 | 2.359 → 3.297 (+%40) |
| 500/11, 180. ay | 1.592 | 2.157 → 3.749 | 1,726 → 1,815 | 12.963 → 13.853 (+%6,9; doygunluk) |

Bu beklenen erişim etkisidir; denge ayarı yapılmadı. Risk: geç oyunda enerji gelirinin artması AI sefer fonlamasını değiştirebilir. Örnek: `faz96h8` fikstüründe devlet 1'in 13. sistemdeki limanı, paktlı devlet 2'nin 3 ve 0'daki limanlarına 4 ve 5 sıçramada bağlanır. Enerji geliri 8,53'ten 24,37'ye çıkar ve 5 enerjilik stokla “fonlanamayan” sefer taarruza geçer. Savaş dengesi formülüne dokunulmadı; karar kullanıcıya ait.

## 7. Node

Aynı ortam, aynı ayar (`STARS_TEST_WORKERS=2 STARS_TEST_TIMEOUT_MS=180000`). [K0](evidence/ticaret-menzil-3ten5e0/node/tam-node-k0-konsol.log), [K1](evidence/ticaret-menzil-3ten5e0/node/tam-node-k1-konsol.log), [paket farkı](evidence/ticaret-menzil-3ten5e0/node/paket-farki-k0-k1.txt).

| Kök | Paket | PASS | FAIL | NOT RUN satırı |
|---|---|---|---|---|
| K0 PR #96 (bu ortam) | 271 | 6.991 | 49 | 13 |
| K1 ham (05c7959a) | 272 | 7.026 | 51 | 13 |
| K1 adaptörlü | 272 | 7.028 | 49 | 13 |

PR #96 raporu 271 / 6.993 / 47 / 13 NOT RUN veriyordu; bu ortamdaki K0 sonucu 2 vaka farklı. Karşılaştırma aynı ortamdaki K0 ile yapıldı; 13 FAIL paketi K0 ve K1'de aynı. K1 farkı tamamen açıklanıyor: +37 `ticaret_menzil5_test` (S2 kontrol kökü olmadan NOT RUN) − 2 menzil önkoşullu vaka.

Menzil önkoşullu eski vakalar (ham sonuç kanıtta; her adaptör `MENZIL5_GEOMETRY=0` ile kapanır ve K0'da etkisizdir):

| Test | Vaka | Neden | Adaptör | K1 ham → adaptörlü | K0 |
|---|---|---|---|---|---|
| `faz96a_cargo` | 4 sıçrama reddi | eski sınırı açıkça kodluyor | aynı önkoşul L+1: 0-1-2-4-5-6-3 | 35/1 → 36/0 | 36/0 |
| `faz96h8_campaign_cost` | fonlanamayan sefer | kayıttaki 3 sıçramalık enerji geliri (§6) | yalnız `e.inc.ene` kayıttaki değere | 9/3 → 10/2 (kalan 2 K0 ile aynı) | 10/2 |
| `ticaret_gecerli_hat0` | G1/G3/G13 | 4→0 dört sıçrama aktarma istiyordu | 2–3 hattı kaldırılıp 2-5-6-3 | 10/3 → 13/0 | 13/0 |
| `ticaret_agi0_test.cjs` (run-all dışı) | dört sıçramalık boşluk, alternatif yol, atomik izin | 3 sıçrama boşluğu / yem liman / kestirme | L+1'e taşındı | 24/4 → 27/1 (kalan 1 K0 ile aynı: P59 R1) | 27/1 |
| `perf1_equivalence` | koruma zinciri | yeni hunk'lar | `stripMenzil5` + `keepMenzil5P1` | 4/0 | 4/0 |

Hedefli paketler K0 = K1: `ticari_transit_ilan0` 10/0, `ticaret_son_eksikler0` 23/0, `_mp` 7/0, `p59_borsa_ilan` 16/0, `_mp` 6/0, `p60_borsa_dogal` 20/0, `ticaret_ag2_tx` 8/0, `ticaret_ag2_mp` 2/0, `ticaret_tamamlama0_transit` 12/0, `ticaret_ag1` 9/0, `p58_uzak` 3/0, `p58_kabul` 3/0, `stratejik_talep1` 14/0, `p61_konsey_borsa` 7/0, `p62_konsey_dar` 7/0, `perf2_equivalence` 5/0, `mp4_core` 14/0, `mp73_council` 14/0.

## 8. Chromium ve PWA

Sırayla, `STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium`. [Sıra günlüğü ve sonuçlar](evidence/ticaret-menzil-3ten5e0/chromium/)

| Koşu | K1 | K0 |
|---|---|---|
| menzil5 SP, 3 görünüm | 15/0 | 15/0 (L=3 beklentisi) |
| p59 borsa SP, `TIG_BOARD=1` (yeni ilan vakaları) | 3/0 | — |
| p59 borsa SP, eski akışlar | 18/0 | — |
| ticaret tamamlama SP, 3 görünüm | 9/6 | 9/6, aynı küme (U1 anlık miktar P59 R1, U5 360 gün PR #96 süre seçimi) |
| ticaret son eksikler SP, 3 görünüm | 18/6 | 18/6, aynı küme (V6 yenileme düğmesi, V8 PR #96 metni) |
| MP TI | 2/0 | — |
| MP TZ (`MP8_TRADE_RENEW_SAVE=1`) | 8/0 | — |
| MP TB | 6/0 | — |
| MP TR | 6/0 | — |
| MP BI | 7/0 | — |
| MP TA | 6/0 | — |
| MP CB | 3/0 | — |
| MP TL | 1/4 | 1/4, aynı küme (masada süre seçilmeden TEKLİFİ SUN pasif; PR #96 akışı) |
| PWA yeniden katılma (p40 kaydı, `d91fb079`) | PASS | — |

MP koşuları üretim relay + TLS vekili, host + 2 misafir, ayrı profillerle. Misafir gizliliği ve ayna denetimleri senaryoların kendi iddialarıyla PASS. Fiziksel Android, gerçek internet ve canlı Render NOT RUN.

## 9. CPU (tam ay, ABBA + A/A, 12 örnek)

`research/ticaret-menzil-3ten5e0/performans.cjs`: aynı Save8'den K0 ve K1 tam ay, iç içe ABBA, aynı düzende K0/K0 A/A; her örnekte Save8 SHA-256 ve RNG kolun kendi içinde aynı (`same` A/A true; K0–K1 farkı beklenir, 4–5 sıçramalık yeni bağlar). Süre = süreç CPU'su (ms/ay). Profil tek örnek, gerçek saat.

| Kayıt | Örnek | ABBA p95 | A/A p95 | Medyan CPU K0 → K1 | Profilde fark (K0 → K1, ms/ay) |
|---|---|---|---|---|---|
| ulu-11-m120 (100 sistem) | 12 | −%1,42 | −%0,90 | 342 → 334 | yok (ticaret ağı ve rota aynı) |
| 100-ay120-64 (borsa açık) | 12 | +%5,50 | +%1,38 | 404 → 467 | `boardAiTick` 68 → 97, `route` 42 → 74 |
| 100-ay120-64 (tekrar) | 24 | +%19,73 | −%0,51 | 480 → 528 | `boardAiTick` 79 → 149, `route` 51 → 113 |
| s500-11-m120 | 12 | +%13,08 | −%1,32 | 1.482 → 1.499 | `tradeLinks` 50 → 88, `tradeInfo` 59 → 98 |
| s500-11-m120 (tekrar) | 24 | −%4,55 | +%8,90 | 1.460 → 1.503 | `tradeLinks` 47 → 70, `tradeInfo` 54 → 79 |
| s500-11-m180 | 12 | +%0,86 | +%0,56 | 4.380 → 4.936 | `tradeLinks` 474 → 781, `tradeInfo` 512 → 828, `route` 2 → 10 |

Yorum:

- 100 sistem borsasız kayıtta fark yok.
- Borsalı kayıtta ek iş gerçek: borsa AI'sı (`boardAiTick`) artık uygulanabilir olan 4–5 sıçramalık hatları da değerlendiriyor; `route` çağrısı daha az (558 → 518) ama çağrı başına daha uzun arama. Medyan +%10–16, p95 +%5,5 / +%19,7 (A/A ±%1,4 içinde). Bu, menzilin bilinçli sonucu; ek AI bütçesi ya da kural eklenmedi.
- 500 sistemde ek iş ticaret ağı hesabında: `tradeLinks` / `tradeInfo` içindeki `hopDist(a,b,5)` taraması 5 sıçramalık yarıçapta daha çok düğüm geziyor. Geç kayıtta (m180) medyan +%12,7 (+~300 ms/ay ağ hesabı), p95 +%0,9. m120'de iki koşu p95 +%13,1 / −%4,6, A/A −%1,3 / +%8,9: tek koşu p95'i bu boyutta ±%9–13 oynuyor; medyan farkı +%1–3.
- Ham çıktılar `evidence/ticaret-menzil-3ten5e0/perf/` (`abba-12`, `abba-24-board`, `abba-24-s500`, `ozet.txt`). Bu görevde optimizasyon yapılmadı (kapsam dışı; aday: `tradeLinks` içinde 5 sıçramalık `hopDist` sonucunu ay içinde paylaşmak, ayrı perf fazı).

## 10. Kapılar

| Kapı | Durum |
|---|---|
| A · Menzil | TAMAM. 3/4/5/6 matrisi iki yapı türünde görev tablosuyla aynı; etaplar ≤5'e bölünür; ordinary/extended yetkisi korunur. |
| B · Güvenlik | TAMAM. Transit (360 gün / 5 yıl / süresiz, iptal, ret, mükerrer oy), passage ayrımı, bilinmeyen liman, ambargo, savaş, abluka, kapasite ve AI/borsa kapıları sonuçlarını korur. |
| C · Save8 / MP | KISMEN. 4/5 konvoy kaydı ve eski ≤3 kayıt geçerli, `v.hops=6` reddi, tetiksiz eşdeğerlik, tek makbuz, MP host + misafir PASS. Genel Save8 eşdeğerliği (PR #94/#95) ayrı ve açık. |
| D · Ekonomi | TAMAM (risk açık). Formüller aynı; erişim artışının enerji etkisi sayısal olarak raporlandı (+%7–40 ilk ay); denge kararı kullanıcıda. |
| E · Test / CPU | KISMEN. Test kümesi K0 ile aynı FAIL; CPU ek işi ölçüldü ve kaynağı profil ile gösterildi (borsalı 100 sistem p95 +%5,5 / +%19,7, 500/m180 medyan +%12,7). Bu görevde optimizasyon yok. |
| F · Kapsam | TAMAM. Yeni istasyon işlevi, liman seçimi, ambargo dengesi, Save8 alanı, savaş, sürüm, merge, Render ve ücretli işlem yok. |

## 11. PASS / FAIL / NOT RUN

- PASS: hedefli Node 38/0; tam Node K1 adaptörlü FAIL kümesi K0 ile aynı; Chromium menzil5 SP, borsa SP, MP TI/TZ/TB/TR/BI/TA/CB, PWA; verify-release; p59/p60 adaptörlü eşdeğerlik.
- FAIL (K0'da da aynı, bu değişiklikten bağımsız): tam Node'da 49 vaka / 13 paket; tamamlama SP U1/U5; son eksikler SP V6/V8; MP TL1–TL4; stratejik talep 1 ve son eksikler eşdeğerliğinin eski kontrol köklerine karşı FAIL'leri.
- FAIL (ham, menzil önkoşulu, adaptörle K0'a eşit): `faz96a_cargo` 1, `faz96h8_campaign_cost` 1, `ticaret_gecerli_hat0` 3, `ticaret_agi0` 3, p59 eşdeğerlik 1, p60 eşdeğerlik 4.
- NOT RUN: fiziksel Android, gerçek internet, canlı Render; `ticaret_menzil5_test` S2 kontrol kökü olmadan (run-all içinde).

## 12. Sonraki adım

Kullanıcı kararı: 5 sıçramanın geç oyun enerji etkisi (§6) kabul mü, yoksa ayrı bir denge fazı mı? Genel Save8 devam engeli (PR #94/#95) ve P62 500/42 zinciri ayrı görevlerde.

[Devir](TICARET-MENZIL-3TEN5E0-DEVIR.md) · [Ham kanıtlar](evidence/ticaret-menzil-3ten5e0/)
