# P60-BORSA-DOĞAL-KABUL.0 sonuç raporu

Görev belgesi `P60-BORSA-DOGAL-KABUL0.md` (görev dalı). Yürütücü Claude Code. Rapor dili: PASS / FAIL / NOT RUN ayrı; KONTROLLÜ (zorla açılmış borsa) ile DOĞAL kollar ayrı başlıklarda.

## 1. Kaynak, dal ve HEAD

- Görev dalı `claude/stars-p60-borsa-dogal-kabul0-gorev` @ `7ad51e05` (= p59 PR #90 HEAD `f634469e` + görev belgesi). Ürün dalı `claude/stars-p60-borsa-dogal-kabul0` (başlangıç `7ad51e05`, son HEAD PR açıklamasında).
- Kimlik **96h10p58 / MP.8.9b57 aynı**, Save8 v8 / paket 4 / protokol 1. ZIP yok; `RELEASE-MANIFEST.json` yalnız `commerce.js`, `diplomacy.js`, `ui.js` SHA'sı (`python3 tools/verify-release.py` → DOĞRULANDI: 19 dosya; oyun build 96h10p58).

| Commit | İçerik |
|---|---|
| `33630123` | Konsey borsa isteği (`borsaKurNeed`), Savunma Paktı kapısı, ilan ücreti eşleşmede, `boardRouteInfo` / ETA, AI aylık / sabit fiyat, UI kapasite / ETA / ücret satırı, testler |
| `a2193b27` | Hedefli yasa yalnız hedef değişirse yeniden oylanır (`councilVoteTarget`, `councilTargetChanges`), federasyon ticaret siyaseti, eşdeğerlik testi |
| `28e6d7c7` | Koruma zinciri (p60 pin + PERF.1), manifest SHA, muhasebe / BI testleri, KAPI D aracı |
| `45c8733f` | AI ilan miktarı rotası olan hattın kapasitesine iner (F7), gözlemci ilan-taslağı hunisi |
| `3cf76c5c` | Borsa AI turu kendi rota bütçesiyle (F8), gözlemci bütçe sayacı, kanıt çıkarıcı |
| `7164f757` | Reddedilmiş parya oylaması aynı adaya 36 ay yeniden açılmaz (K6), yoğun 64 ilan perf aracı |
| `00cf5d79` | Pin + manifest SHA son hâl |
| `fa8e620d` | Perf: AI–AI borsa eşleşmesi (kargo + Etki / kargo + kargo) dar işlem kapsamında (X1 yazma kümesi denetimi), tek seferlik kabulde hat kapasitesi ön denetimi (F9), `mp64_market` fikstürü |
| son | Rapor, devir, kanıt, CODEX-SON-RAPOR, CLAUDE.md |

**Değişen dosyalar** (görev dalına göre): çalışma zamanı 3 / 19 — `commerce.js`, `diplomacy.js`, `ui.js`; `RELEASE-MANIFEST.json` (3 SHA). Testler: `tests/p60_borsa_dogal_test.js` (yeni, 20), `tests/p60_borsa_dogal_equivalence_test.js` (yeni, 6), `tests/p59_borsa_ilan_test.js` (B8 / B9), `tests/faz96b_accounting_test.js`, `tests/mp64_market_test.js`, `tests/ticaret_ag2_tx_test.js` (X1–X3 iki yeni biçim), `tests/helpers/p59-borsa-ilan0-mp.cjs` (BI), `tests/browser-p59-borsa-sp.cjs`, `tests/perf1_equivalence_test.js`, `tests/helpers/p60-borsa-dogal-kabul0-reviewed.json` (yeni). Araçlar: `tools/p60-reviewed-gen.cjs`, `research/p60-borsa-dogal-kabul0/{gozlem.js, kampanya.sh, ozet.cjs, denge.cjs, istek-prob.cjs, cikar.cjs, yogun64.cjs}`. MP kaynakları (`research/mp*`) DEĞİŞMEDİ.

## 2. Kök neden (KAPI 0)

p59 kodu ve gözlemcisiyle yeniden üretildi (`n59` = p59 doğal, 10 galaksi; `k0-f59` = p59 kontrollü):

1. **Konsey borsayı hiç önermiyor.** `agendaDesire(e,'borsaKur')` sabit 0,25; `agendaTick` eşiği 0,45 → doğal 10 galaksinin hepsinde borsaKur isteği en çok 0,25, gündeme hiç girmedi, oylanmadı.
2. **Konsey oturumları israf ediliyor** (borsaKur istek kazandıktan sonra ortaya çıktı; ara aday A2 kolunda istek 1,35–1,80'e çıktı, 6 / 10 galakside gündeme girdi, yine hiç oylanmadı):
   - Savunma Paktı kriz dışında `openResolutions`'ta açık sayılıyor, kuyruğun başında kalıp kampanyayı kilitliyordu (`startCouncilVote` aynı yasayı krizsiz reddediyordu).
   - Hedefli yasalar (Savaş Yasağı) yürürlükteyken aynı hedefe yeniden oylanıyordu (n59 500/11: 118 / 136 / 154. ay üç Savaş Yasağı).
   - Reddedilmiş parya oylaması aynı adaya her oturum yeniden açılıyordu (p60 ara kol 500/23: 200 / 218 / 236. ay devlet 2'ye üç ret; n59 ulu-11: üç ret).
3. **İlan ücreti uygulanamayan ilanda yanıyor.** p59 kontrollü 500/23: 23 AI ilanı, 0 eşleşme, 0 teslim, **184 Etki** ücret; ulu-123: 60 ilan, 10 teslim, 480 Etki.
4. **500/16'da AI ilanı uygulanamaz / hiç denenemiyor** (P60 ara kollarında doğal açılan borsada ilk ölçüm: 27 ayda 0 ilan, `boardAiFeasible` 442 / 442 başarısız):
   - Kapasite: AI ilan miktarını EN GENİŞ liman çiftinin hacmine göre boyutluyordu; rotası olan çift daha dar (tek seferde "yeterli kapasiteli hat yok" 124, aylıkta "sefer miktarı yol kapasitesini aşıyor" 164).
   - Rota bütçesi: borsa turu ikili ticaretin ortak 96 birimlik aylık bütçesini kullanıyordu; 500/16'da borsa turu çağrılarının **%94'ünde (511 / 543) bütçe sıfırken** başlıyordu (önceki AI'ların ikili ticaret araması tüketmişti).
5. **AI aylık / sabit ilan uygulanamıyordu**: aylık sözleşmeye Etki maddesi giremez; yoklama karşılığı Etki olduğundan aylık taslak hep geçersizdi.

Gözlemci (`gozlem.js`) dünyayı değiştirmez: aynı tohum gözlemci huni açık / kapalı 180 ay son durum özeti birebir (`nb` ↔ `nbf` 500/123).

## 3. Konsey (FAZ A)

- `borsaKurNeed(e)`: AI'nın KENDİ bilgisinden — gelen sözleşme kargosuyla karşılanmayan açık (`aiBalance.need − incoming`), enerji açığı, satılabilir fazla, tanıdığı limanlı ortak sayısı (`identifiedPort`), federasyon ticaret siyaseti, limanı olması. Kişilik: Tüccar +0,45, İzolasyonist −0,8; son 36 ayda reddedildiyse −0,6. İhtiyacı / limanı / ortağı yoksa 0 (E1, K1). Eşik 0,45 **değiştirilmedi**; oy (`want`) += istek × 0,6.
- Oturum israfı düzeltmeleri (yalnız boşa giden oturumlar; yasa sırası firstLaw → kriz → parya → kuyruk aynı): Savunma Paktı kapısı (K3), hedefli yeniden oylama (K5, güç önbelleği korunur), parya ret soğuması (K6; yalnız mevcut kamu `lastVote`, yeni Save8 alanı yok).
- İnsan oyu AI tarafından yazılmaz; muhalefet çoğunluğunda yasa geçmez (K4).

### Doğal sonuç (P59_FORCE_BORSA yok, elle müdahale yok; 100/9 = ulu 9 AI, 500/16; 240 ay, 404 tohumlarında gözlemci devlet 171 / 175. ayda elendi)

| Galaksi | Konsey ayı | Oylamalar (ay:yasa ±) | borsaKur gündem | Borsa |
|---|---|---|---|---|
| 500/11 | 67 | 82 ticaretStd+ 100 savasYasak+ 118 parya+ 136 colYasak+ 154 gocSerbest+ 172 parya+ 190 birlesme+ 208 serbest+ 226 parya− | 6 | — |
| **500/123** | 66 | 81 ticaretStd+ 99 serbest+ 117 parya+ 135 muhafiz+ **153 borsaKur+** (190,9 / 73,4) 171 parya+ 189 birlesme+ 207 parya+ 225 savunmaPakti+ | 2 | **153. ay (gün 4590)** |
| 500/23 | 95 | 110 ticaretStd+ 128 parya+ 146 parya+ 164 savasYasak+ 182 birlesme+ 200 parya− 218 casusInfaz+ 236 parya− | 1 | — |
| 500/404 | 60 | 75 ticaretStd+ 93 / 111 / 129 parya+ 147 savasYasak+ 165 colYasak+ (171'de bitti) | 1 | — |
| 500/42 | 100 | 130 ticaretStd+ 172 parya− 214 birlesme+ | 1 | — |
| ulu/11 | 63 | 78 ticaretStd+ 96 / 114 parya+ 132 savasYasak+ 150 colYasak+ 168 serbest+ 186 birlesme+ 204 savunmaPakti+ 222 savasYasak+ 240 parya− | 0 | — |
| ulu/123 | 65 | 105 ticaretStd+ 147 parya− 189 serbest+ 231 birlesme+ | 2 | — |
| ulu/23 | 100 | 130 ticaretStd+ 172 parya+ 214 birlesme+ | 4 | — |
| ulu/404 | 100 | 130 ticaretStd+ 172 parya− (175'te bitti) | 2 | — |
| ulu/42 | 76 | 116 ticaretStd+ 158 parya+ 200 birlesme+ | 2 | — |

- p59 doğal kolda bütün galaksilerde borsaKur isteği 0,25 (gündem 0). p60'ta en yüksek istek 1,45–1,90; ihtiyaçlı üye ortalaması 100/9'da 2,7–5,9, 500/16'da 6,8–8,6.
- **Doğal borsa: 10 galaksinin 1'i (500/123, 153. ay).** Diğer 9'unda borsaKur gündeme 0–6 kez girdi ama oturum (ortalama 18 ayda bir; 240 ayda 2–10 oylama) parya / Savaş Yasağı / birleşme / kuyruktaki daha çok destekli yasaya gitti. Bu, Konsey sıra kuralının (parya ve krizin önceliği, destek ağırlığı) doğal sonucu; eşik ya da sıra değiştirilmedi.

### Doğal açılan borsada AI ticareti (500/123, 153 → 240. ay)

219 AI ilanı (164 tek seferlik "?" satış, 48 **aylık sabit fiyatlı** alış, 4 tek seferlik alış, 3 tek seferlik sabit satış), 36 teklif, **25 eşleşme — 25'i AI–AI** (22 aylık sabit, 3 tek seferlik "?"), **341 teslim** (ene 1.826, ala 726, min 276, yiy 222, tuk 194), 14 kayıp konvoy, ücret 200 Etki (25 × 8, yalnız eşleşmede). Teslim süresi (yükleme → varış) medyan 25, p90 48, en çok 64 gün; en çok 3 sıçrama. İlk eşleşme gün 4620 (açılıştan 30 gün sonra).

## 4. Uygulanabilir ilan ve ücret (FAZ B)

### B1 — ücret ve uygulanabilirlik

- **Ücret eşleşmede, bir kez**: `boardPost` ücret almaz (`due`), `boardAccept` başarılı `executeDeal`'den sonra `boardChargeFee` (tek `market` olayı "Galaktik Borsa ilan ücreti", `paid`). İlan / iptal / süre dolumu ücretsiz; Etki yetmezse eşleşme yok, teklif bekler, hiçbir şey tüketilmez (F1, F2, faz96b muhasebe). p59 kaydındaki (ücreti ödenmiş) ilan eşleşince ikinci ücret yok (eşdeğerlik testi).
- **Spam**: 30 günde en çok 6 yeni ilan (`recent`, iptal edip yeniden açma dahil, F4), açık ilan 64 / devlet 4 / AI 2, teklif kotaları aynı.
- **Yarış / stale**: aynı ilana iki son onay ve eski rev → tek sonuç, tek sözleşme, tek ücret (F5); MP BI B3 host ↔ misafir aynı ücret.
- **Gerçek rota**: `boardRouteInfo` = tek kanonik `Commerce.route` (izin, savaş, ambargo, ikmal 3 sıçrama); ETA = 2 × hazırlık + yol; AI sahibi ETA > 150 teslimi kabul etmez, AI teklifçi teklif vermez (F6). İlan sahibinin başka ortağa bulduğu rota teklifçiyi geçerli yapmaz (her teklif kendi `boardPlan`'ı).
- **AI aday seçimi**: önce kamuya açık ters ilanı olan devlet (borsadaki görünür niyet), sonra mesafe; en çok 4; rakibin stoğu okunmaz.
- **Kapasite**: AI miktarı rotası olan hattın kapasitesine iner (F7; eski kodda aynı test ilan açamıyor). İnsan: hızlı ilanda "en fazla N / uygun rota yok" ve "N'e düşür" düğmesi; miktar sessizce değişmez (F3, SP Chromium U5).
- **Rota bütçesi**: borsa turu AI başına ayda 16 rota (F8; eski kodda bütçe 96 → 89 → 82 → 75 ile sonraki AI'lara azalıyor). Doğal 500/123'te borsa turu bütçe sıfırla başlama 511 / 543 → **0 / 1.743**.
- **Eşleşme maliyeti** (perf kapısından çıktı, §10): AI–AI tek seferlik eşleşme (kargo + Etki, kargo + kargo) eskiden tam dünya işlem kopyası (`dealTxBegin` ~60 ms) açıyordu. Artık TİCARET-AĞ.2'nin dar kapsamında (`[G.commerce, a, b, G.log]`; Etki maddesinde EconomyLedger bütün devletlerin defterine yazdığı için + `G.economyHistory`). Yazma kümesi `ticaret_ag2_tx_test` X1'de tam dünya yakalamasıyla mekanik denetlenir (ilk denemede Etki biçimi defter dışına yazdığı için X1 FAIL verdi → kapsam buna göre). X2 her hata kancasında Save8 / RNG aynı, X3 dar ↔ tam işlem aynı Save8. Freight + Etki motorda zaten geçersiz.
- **Hat kapasitesi**: tek seferlik kargoda kabul anında sevk edilir; aynı hattın son 30 günlük hacmi doluysa (`dispatch` kuralı) teklif artık **geçersiz sayılmaz, bekler** ve işlem açılmaz (F9; eski kökte teklif "koşullar değişti" ile düşüyordu, işlem açılıp geri alınıyordu).

### B2 — 500/16 lojistik

**Kontrollü (P59_FORCE_BORSA=24, 120 ay, ayrı başlık — KAPI A'ya sayılmaz):**

| Kol | İlan (aylık / sabit) | Teklif | Eşleşme (AI–AI) | Teslim | Kayıp | Ücret | Süre medyan / en çok | Sıçrama ≤ |
|---|---|---|---|---|---|---|---|---|
| p60 500/11 | 18 (10 / 10) | 5 | 2 (2) | 6 | 0 | 16 | 62 / 62 | 3 |
| p60 500/123 | 39 (12 / 12) | 13 | 10 (10) | 88 | 1 | 80 | 63 / 70 | 3 |
| p60 500/23 | 87 (34 / 34) | 31 | 26 (26) | **247** | 0 | 208 | 60 / 72,5 | 3 |
| p60 500/404 | 26 (7 / 7) | 5 | 2 (2) | **22** | 0 | 16 | 57 / 89,5 | 3 |
| p60 500/42 | 30 (5 / 5) | 4 | 4 (4) | 40 | 0 | 32 | 45,5 / 80 | 3 |
| p60 ulu/11 | 72 (30 / 30) | 31 | 25 (25) | 249 | 1 | 200 | 51 / 144,5 | 6 |
| p60 ulu/123 | 135 (48 / 48) | 34 | 24 (24) | 320 | 2 | 192 | 47,5 / 80 | 3 |
| p59 500/23 | 23 | 0 | 0 | 0 | 0 | **184** | — | — |
| p59 500/404 | 0 | 0 | 0 | 0 | 0 | 0 | — | — |
| p59 ulu/11 | 15 | — | 2 | 1 | — | 120 | — | — |
| p59 ulu/123 | 60 | — | 8 | 10 | — | 480 | — | — |

Süre = konvoy yükleme → varış (gözlemci); ulu/11'deki 144,5 gün / 6 sıçrama (ara ikmal limanlı rota) 150 sınırının içinde. Kampanyalar `7164f757` / `00cf5d79` çalışma zamanıyla koşuldu; son kod `fa8e620d` ile yedi kontrollü kol ve doğal 500/123 + ulu/11 (240 ay) yeniden koşuldu: **son durumlar birebir aynı** (dar işlem kapsamı davranışı değiştirmez; hat kapasitesi durumu bu kampanyalarda oluşmadı).

**Darboğaz sınıfları (gözlemci, 500/16 beş tohum toplamı, salt okunur; AI çifti başına tek seferlik 20 birim için ilk engel):**

| Ay | temas yok | liman tanınmıyor | ikmal 3 sıçrama | ambargo | savaş | izin | liman yok | ETA | açık |
|---|---|---|---|---|---|---|---|---|---|
| 60 | 788 | 56 | 84 | 4 | 4 | 0 | 0 | 0 | 2 |
| 120 | 562 | 294 | 145 | 16 | 4 | 3 | 8 | 0 | 28 |
| 180 | 236 | 362 | 168 | 110 | 18 | 6 | 0 | 1 | 45 |
| 240 | 24 | 354 | 307 | 132 | 4 | 30 | 0 | 4 | 91 |

İlan × AI teklif hunisi (doğal 500/16, açık ilanlar): ilgisiz 1.488, kapı (ambargo / savaş / temas) 421, görmüyor 230, 3 sıçrama rota 151, kapasite 145 + 3, **uygun 24**. Uygulanamayan AI ilan taslağının ilk engeli (gözlemci, ölçeklenmemiş taslak — ürün artık kapasiteye iner): kapasite 450, 3 sıçrama 138, abluka 5. **AI rota bütçesi bitti: 0** (düzeltme sonrası).

**Sınırlı lojistik yatırımı (L2 / L4) GEREKMEDİ, uygulanmadı:** 500/16'da AI–AI teslim hem kontrollü 5 / 5 tohumda hem doğal açılan 500/123'te gerçekleşti; bedava istasyon / izin atlama / sanal düğüm yok, ikmal 3 sıçrama ve ETA 150 sınırı aynı. `aiForwardBaseTick` → `startStruct` yolu yeniden okundu: teknoloji gerektiren yapı ve filo verilen yapı inşaat gemisi (`ins`, boşta, sistemde) ister; teknolojisiz ileri üs yapıları gemisiz kurulur — bu p58'den beri tasarım, P60 bu yola dokunmadı. 10+ sıçramalık doğal AI ticareti yok → ayrı P61 lojistik adayı (§12).

## 5. Aylık ve sabit ilan (FAZ C)

- AI aday sırası: (1) gerçek açık için **aylık sabit fiyatlı alış** (karşılık aylık ihracat payından, ör. "8 Alaşım / ay al ⇄ 13 Enerji / ay ver"), (2) tek seferlik alış "?", (3) fazla satışı tek sefer (açığı varsa sabit karşılık), (4) aylık "?" satış. Fiyat: kamuya açık referans kur (yalnız bilgi) + AI'nın kendi değerlemesi (`boardValue > 0`, `boardAiCanGive`: rezerv, ordu bakımı, aylık ihracat payı); değersizse "?" ilan. Karşı teklif tavanı (`rounds:3`), ret / geri çekme, insan son onayı p59 ile aynı.
- **Kontrollü kanıt (Node, gerçek konvoy):** C1 — AI aylık SABİT fiyatlı alış ilanı ("ala 20 ⇄ ene 41 / ay"), AI teklif, son onay, 75 günde **3 ardışık aylık teslim / 60 ala**; F7 — dar hatta (kapasite 18) "ala 5 ⇄ ene 10 / ay", 3 teslim; C2 — AI sabit fiyatlı tek seferlik satış (136 ene ⇄ 66 ala, karşılık açığı olan mal).
- **Kampanya:** kontrollü 7 kolun hepsinde aylık sabit eşleşme (2–25); doğal 500/123'te 22 aylık sabit AI–AI sözleşme. Sözleşmeler her seferde stok denetimi ile yüklenir (yoksa yükleme yok); `tribute` / anlık ödeme yok.
- **Doğal 100/9**: borsa açılmadı (§3) → doğal 100/9 aylık / sabit ilan 0 (kod değil Konsey sırası).

## 6. Enerji ve savaş dengesi (FAZ D)

Yöntem: 500/16 beş tohum (11 / 23 / 42 / 123 / 404), 180 ay, aynı tohum. Bant = p58 kontrol + 5 tek-`rnd()` plasebo kolu (ay 12, 30, 48+96, 66+126, 84+150) → n = 6. Aday p60 doğal (`nc`, son kod), referans p59 doğal (`d59`). Metrikler (`denge.cjs`): yaşayan AI'ların net enerji geliri toplamı / ortalaması, açıktaki devlet, KRONİK açık (son 6 ayın hepsi < 0), kıtlık / kriz, AI'nın başlattığı savaş sayısı ve başlatanın gemi sayısı, gemi / koloni / teknoloji. 404'te gözlemci 171. ayda elendiği için 168. ay.

**Bant dışı sayımları (120 / 168 / 180. ay, 14 satır):**

| Metrik | p60 içinde / ALT / ÜST | p59 içinde / ALT / ÜST |
|---|---|---|
| net enerji toplamı | 8 / 1 / 5 | 7 / 1 / 6 |
| enerji ortalaması | 5 / 2 / 7 | 5 / 2 / 7 |
| açıktaki devlet | 11 / 1 / 2 | 10 / 1 / 3 |
| kronik açık | 11 / 1 / 2 | 11 / 0 / 3 |
| kıtlık | 14 / 0 / 0 | 14 / 0 / 0 |
| kriz | 13 / 0 / 1 | 13 / 0 / 1 |
| savaş sayısı | 9 / 0 / 5 | 10 / 0 / 4 |
| savaşan gemi ort. | 7 / 5 / 1 | 5 / 6 / 2 |
| gemi | 9 / 1 / 4 | 13 / 0 / 1 |
| koloni | 9 / 1 / 4 | 12 / 0 / 2 |
| teknoloji | 6 / 7 / 1 | 5 / 7 / 2 |

- p60 ve p59, p58 bandına göre aynı desende: enerji ortalaması iki yönde de bant dışı (p58 → p59 R1 farkı, P59 raporundaki risk), teknoloji iki sürümde de çoğunlukla ALT. p60'ın p59'dan ayrıştığı tek yer Konsey / borsa sonrası; 500/42'de p60 = p59 birebir (180. ay).
- **500/23 180. ay** (P59 riski yeniden üretildi): p59 net enerji 14.184 (bant 14.192–20.004 ALT), açık 3, kronik 2; **p60 14.456 (bant içinde), açık 0, kronik 0**. Savaş 8 (p59 7, bant 0–4 ÜST).
- **500/123 (borsanın doğal açıldığı galaksi)**: p60 ile p59 136. aya dek birebir; 140–175. ay iki kol da bant içinde / sınırda (ör. 160. ay p60 13.336, p59 14.389, bant 12.499–17.406). 180. aydaki düşüş (p60 11.550, bant ALT) **173. aydaki zincirleme savaş ilanlarından** (6 ilan; ilan edenlerin enerji stoku 12–136 bin, geliri +311…+2.299): yüksek stoklu AI'lar savaşta, bakım geliri düşürüyor. Borsa satışları enerji GELİRİNİ değil stoğu değiştirir.
- Savaş bütçesi / bakım formülü / `tradeInfo` DEĞİŞTİRİLMEDİ. Savaş başlatanların enerji stoku yüksek, geliri pozitif: enerji hâlâ savaşı sınırlayan kaynak.
- **p59 plasebo bandı** (p60'ı p59'un kendi kaotik bandına göre): bkz. §6.1.

### 6.1 p59 bandına göre p60

Bant = p59 kontrol + 5 tek-`rnd()` plasebo kolu (aynı plasebo ayları) → n = 6; aday p60 doğal (`nc`). 14 satırda (5 tohum × 120 / 168 / 180, 404'te 180 yok):

| Metrik | p60 içinde / ALT / ÜST | p58 (aynı p59 bandına göre) |
|---|---|---|
| koloni / gemi / kıtlık / açıktaki devlet / savaşan gemi | **14 / 0 / 0** her biri | koloni 9 / 2 / 3, gemi 13 / 0 / 1, kıtlık 10 / 0 / 4 |
| net enerji toplamı | 13 / **1** / 0 | 6 / 6 / 2 |
| enerji ortalaması | 12 / 2 / 0 | 7 / 6 / 1 |
| kronik açık | 13 / 0 / 1 | 13 / 0 / 1 |
| kriz | 12 / 0 / 2 | 12 / 0 / 2 |
| savaş sayısı | 11 / 0 / **3** | 8 / 5 / 1 |
| teknoloji | 12 / 2 / 0 | 11 / 0 / 3 |

- p60, p59'un kendi kaotik bandına p58'den çok daha yakın: p58 → p59 farkı (R1, anlık takasın kapanması) enerjide 8 / 14 bant dışı; p59 → p60 farkı 1 / 14 (net enerji) ve 2 / 14 (ortalama).
- Bant dışı satırlar: **500/123 180. ay** (borsanın açıldığı galaksi; net enerji 11.550 < 14.273, savaş 10 > 8, teknoloji 311 < 317 — 173. ay savaş zinciri, yukarıda), **500/23 168 / 180. ay savaş 8** (bant 0–6 / 1–7; p60 ve p59 159. aya dek aynı savaş listesi, p60'ta 167. ayda iki ilan, p59'da 178. ayda bir ilan; 500/23'te borsa hiç açılmadı → fark Konsey oturum sırası değişikliğinden sonra kaotik ayrışma), 500/11 168 / 180. ay kriz 1 ve kronik açık 1 (bant 0; tek devlet).
- 500/23 180. ay p59 riski (net enerji bant ALT, kronik 2): p60'ta net enerji 14.456 (p59 bandı 12.823–20.004 içinde), kronik 0.
- Karar: savaş sayısında +1 üst kenar sapması (3 / 14 satır) ve 500/123'te savaş zinciri — **borsa kaynaklı olduğu gösterilemedi, aynı zamanda dışlanamadı**. Savaş bütçesi / enerji formülü gevşetilmedi, kör ayar yapılmadı. Kanıt `denge-p58bant.json`, `denge-p59bant.json`.

### Adversarial (Node, PASS)

- E1 ihtiyacı olmayan AI alış ilanı açmaz, borsaKur istemez (istek 0).
- E2 enerji krizindeki AI (stok 40 < rezerv 152) enerji satış ilanı açmaz, enerji isteyen ilana teklif vermez, enerjiyi karşılık olarak vermez.
- F6 teslimi 150 günü aşacak ilanı AI sahibi kabul etmez, AI teklifçi teklif vermez.

## 7. Save8 / RNG / geri dönüş

- `STARS_CONTROL_ROOT=<git archive 7ad51e05> node tests/p60_borsa_dogal_equivalence_test.js` **6 / 0** (son kod `fa8e620d`): orta/11, orta/22, ulu/404 48 ay Save8 + RNG **birebir** (tetik yok: Konsey bu sürede kurulmadı); p59 60. ay kaydı p60'ta açılır, yeniden kayıt bayt bayt aynı; p59 kaydındaki ücretli ilan eşleşince ikinci ücret yok, yeni ilan eşleşmede 8; aday kendi içinde 36 ay belirlenimci.
- Bilinçli fark kolları: Konsey kurulduktan sonra (gündem, oylama) ve borsa açıkken (AI ilan / bütçe) dünya ayrışır — eşit değil, beklenen; "A/B başarı" olarak sayılmadı.
- Yeni Save8 alanı: ilanda `due` / `paid` (yalnız borsa kullanıldığında; E3 kayıt → yükleme aynı, kullanılmayan defter yazılmaz). Konsey / parya için yeni alan YOK.
- p58'e geri dönüş: p59'dan devreden kısıt aynen (borsa sözleşmesi p58'de `waiting`'de kalır); p58 koduna müdahale edilmedi.

## 8. Node

| Koşu | Sonuç |
|---|---|
| Tam `node tests/run-all.js` (adaptörlü, son kod `fa8e620d`) | **268 paket / 6.967 GEÇEN / 49 KALAN**. FAIL / NOT RUN listesi p59 tabanı (266 / 6.945 / 49) ile **paket paket aynı**; tek ek NOT RUN `p60_borsa_dogal_equivalence_test` (kontrol kökü olmadan; ayrıca 6 / 0). İki yeni paket: `p60_borsa_dogal_test` 20 / 0, eşdeğerlik. |
| İlk tam koşu (`00cf5d79`) | 268 / 6.963 / 50: yeni FAIL `mp64_market_test` 4 / 1 — P60'ın bilinçli kuralı (insanın rotasız tek seferlik ilanı açık nedenle reddedilir; fikstürde B'nin tanıdığı limanlı ortak yok). Testin amacı çift cid olduğundan ilan aylık "?" ilana çevrildi → 5 / 0 (dosyada yazılı). İlk koşu günlüğü korunur. |
| Eski paket adaptörü (34 paket, `STARS_P59_LEGACY_OFF=1` ↔ adaptörlü) | p59 ile aynı; tek sayı farkı `ticaret_ag2_tx_test` (yeni iki X1 vakası: 5 / 1 → 7 / 1 adaptörsüz, 6 / 0 → 8 / 0 adaptörlü; adaptörsüz düşen vaka aynı X4). Yeni P60 testleri adaptör listesine EKLENMEDİ. |
| p59 / p60 hedefli | `p59_borsa_ilan_test` 16 / 0, `_mp_test` 6 / 0, `p59_legacy_instant_guard_test` 3 / 0, `faz96b_accounting_test` 9 / 0 (ücret eşleşmede), `ticaret_ag2_tx_test` 8 / 0, `perf1_equivalence_test` 4 / 0 (p60 pini zincirin başında), `verify-release` DOĞRULANDI 96h10p58. |

Bilinen ortam FAIL'i (`faz95d_identity_test` Node v22) ve diğer eski FAIL'ler p59'da da aynı ([fark](evidence/p60-borsa-dogal-kabul0/node/fail-farki-p59.txt)).

## 9. Chromium ve MP

Son kod `fa8e620d`, `STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium`, ardışık (paralel Chromium yok), zaman aşımı gevşetilmedi. MP koşuları: üretim kipindeki relay süreci + TLS vekili + oyuncu başına kesilebilir hat, host + misafirler ayrı Chromium, gerçek STARS misafir arayüzü, dokunma olayları.

| Paket | Sonuç | Not |
|---|---|---|
| SP `tests/browser-p59-borsa-sp.cjs` 800×360 / 844×390 / 915×412 | **18 / 0** | U1 ücret satırı "ücret eşleşmede", U2 / U5 kapasite + "N'e düşür", ETA / rota gerekçesi; miktar sessizce değişmez |
| PWA `tests/browser-96h10.cjs` | **27 / 0** | |
| `MP8_SCEN=BI` (borsa, host + 2 misafir) | **7 / 0** | B1 ilan ücretsiz, B3 eşleşmede 8 ◈ tek kez (host ↔ misafir aynı); misafir yerelde sonuçlandırmaz (R3) |
| `TA` / `O` / `T` / `SG` | **6 / 0**, **11 / 0**, **8 / 0**, **5 / 0** | |
| `U` / `Y` / `V` / `SE` | **8 / 0**, **6 / 0**, **7 / 0**, **8 / 0** | |
| `Q` / `TB` / `TR` | **8 / 0**, **6 / 0**, **6 / 0** | |

- İlk `O` koşusu oturum çalışanının yeniden başlatılmasıyla yarıda kesildi (FAIL değil, sonuç yok; günlük `chromium-gunluk/chr-mp8-O-kesildi.log.gz`), dizi `O`'dan yeniden koşuldu.
- Koşulmayan eski Chromium paketleri (`browser-mp3/4/5/6/61/74`, `browser-96h52/61/71/8/9`, `MP8_SCEN` A / B / C / R / N / I / J / W / K / L / S / F / E / D / G / P / M / X / Z): **NOT RUN** (p59 ile aynı kapsam).
- Kanıt: `browser-sp/`, `tarayici/`, `mp8/<senaryo>/mp8-<senaryo>.json` (BI / TA ekran görüntüleriyle), günlükler `chromium-gunluk/`.

## 10. CPU

`research/ticaret-teslim-degeri0/perf-abba.cjs <p59 kökü> <p60 kökü> <kayıt>`: aynı Node süreci, iki vm çalışma zamanı, aynı Save8'den bir ay, ABBA, gerçek saat; ayrıca `Commerce.aiOpportunityTick` süresi (belirlenimci iş ölçüsü). Kayıtlar 120. ay: 100/9 (`ulu-11`) ve 500/16 (`s500-23`), her biri borsa kapalı / borsa açık (`P59_FORCE_BORSA`) / **yoğun 64 açık ilan** (`yogun64.cjs`). Kökler `git archive` sabit kopyası; sessiz makine (kampanya yok).

**İlk ölçüm (`7164f757`) kapıyı GEÇMEDİ**: 500/16 yoğun 64 ilan ayında fırsat turu 98 → 382 ms (+284 ms), ay p95 **+%22,7**. Profil (`profil-ay.cjs`): rota araması değil (61 ms), 3 AI kabulündeki tam dünya işlem kopyası (`dealTxBegin` ~60–67 ms / eşleşme) + başarısız bir kabulün geri alınması (89 ms; hattın 30 günlük kapasitesi ilk eşleşmeyle dolmuştu). Düzeltme `fa8e620d` (§4 B1): dar işlem kapsamı + hat kapasitesi ön denetimi → aynı ay 484 → 176 ms (profil), kalan fark gerçekten tamamlanan fazladan eşleşmeler (p59 1, p60 2).

**Son ölçüm (`fa8e620d`), N = 24:**

| Kayıt | Δp50 | Δp95 | Δort. | fırsat turu A → B (ms / ay) |
|---|---|---|---|---|
| 100/9 borsa kapalı | +12,46 | −7,15 | +5,63 | 8,2 → 9,3 |
| 100/9 borsa açık | −4,26 | −13,37 | −6,45 | 15,3 → 18,9 |
| 100/9 yoğun 64 | −8,06 | **+1,93** | −7,93 | 13,7 → 13,6 |
| 500/16 borsa kapalı | +0,41 | **+0,51** | +0,17 | 5,7 → 5,7 |
| 500/16 borsa açık | +7,28 | +9,59 | +6,50 | 12,6 → 31,1 |
| 500/16 yoğun 64 | +12,59 | +9,39 | +7,05 | 88,1 → 117,9 |
| **A/A** 100/9 borsa (p60 ↔ p60) | +0,15 | +1,19 | −1,94 | — |
| **A/A** 500/16 borsa | +4,71 | −15,17 | −1,44 | — |

**N = 72** (iki sınırda kayıt + A/A): 500/16 borsa açık Δp95 **+6,24**, Δp50 +5,36, Δort. +7,73 (fırsat turu +20,4 ms); 500/16 yoğun 64 Δp95 **−3,67**, Δp50 −0,85, Δort. −2,21 (fırsat turu +18,7 ms); A/A yoğun 64 Δp95 −12,07, Δp50 −6,17, Δort. −7,63.

- Belirlenimci ek iş: borsa açıkken fırsat turu +3,6…+29,8 ms / ay = ayın **%0,5–2,7'si**; borsa kapalıyken ~0.
- Duvar saati: p95 ≤ +%5 kapısı 6 kaydın 4'ünde (N = 24) ve yoğun 64'te N = 72 ile sağlanıyor; **500/16 borsa açık N = 72'de +%6,24**. Aynı kayıt sınıfında A/A bandı ±%12–15 (p95) → bu fark gürültüden ayırt edilemiyor, belirlenimci payı +%2,0. Kapı kesin "geçti" sayılmadı: **sınırda** (§11).
- Save8: her örnekte iki kolun Save8 özeti kendi içinde sabit; borsa açıkken p59 ↔ p60 farklı (beklenen: AI ilan / teklif davranışı değişti); borsa kapalı 100/9'da (Konsey yok) birebir aynı, borsa kapalı 500/16'da farklı (Konsey 95. aydan beri var; borsaKur isteği ve oturum kuralları gündemi değiştirir — beklenen).
- Kanıt `evidence/p60-borsa-dogal-kabul0/perf/` (ilk ölçüm `ilk-olcum-7164f757/`).

## 11. Kapı kararları

| Kapı | Karar | Gerekçe |
|---|---|---|
| **0** kök neden | **TAMAM** | §2: sabit 0,25 istek; boşa giden Konsey oturumları (kriz dışı Savunma Paktı, aynı hedefe yeniden oylama, reddedilmiş parya tekrarı); uygulanamayan ilanda yanan ücret; 500/16'da kapasite boyutlama + ortak rota bütçesi açlığı (511 / 543); aylık ilanda Etki maddesi. Hepsi p59 kodu + gözlemciyle yeniden üretildi. |
| **A** doğal Konsey borsası | **TAMAM** | Elle dokunulmamış doğal 500/123'te Konsey 153. ayda (gün 4590) borsaKur'u AI ihtiyacıyla oyladı (190,9 / 73,4) ve açtı; ardından 25 AI–AI eşleşme, 341 teslim. Eşik (0,45) ve Konsey sırası değişmedi. Diğer 9 galakside açılmadı (R-1). Kontrollü kollar ayrı başlıkta. |
| **B** uygulanabilir ilan / ücret / 500/16 | **TAMAM** | Ücret eşleşmede tek kanonik kayıt (F1, F2, eşdeğerlik: p59 ilanına ikinci ücret yok), spam (F4), yarış / atomik (F5, BI B3), ETA (F6), kapasite (F3, F7, F9), bütçe (F8). 500/16 kontrollü 5 / 5 tohumda AI–AI teslim (6–247), doğal 500/123'te 341. Darboğaz sınıfları ölçüldü; L2 / L4 gerekmedi (bedava istasyon / izin atlama yok, 3 sıçrama / 150 gün aynı). |
| **C** AI aylık / sabit | **TAMAM** | Kontrollü: C1 aylık sabit fiyatlı alış → 3 ardışık aylık teslim, F7 dar hatta 3 teslim, C2 sabit fiyatlı tek seferlik satış. Kampanya: kontrollü 7 / 7 kolda aylık sabit eşleşme, doğal 500/123'te 22 aylık sabit AI–AI sözleşme. Doğal 100/9'da borsa açılmadığından 0 (ayrı yazıldı). |
| **D** enerji / savaş | **KISMEN** | p58 bandı (n = 6) ve p59 bandı (n = 6) ile 14 satır; p60 p59 bandına göre enerji 13 / 14 içinde, savaş 3 / 14 üst kenar (+1), 500/123 180. ay savaş zinciri + enerji ALT. Borsa kaynaklı olduğu gösterilemedi / dışlanamadı. 500/23 180 p59 enerji riski p60'ta bant içinde. Savaş bütçesi gevşetilmedi, kör formül değişikliği yok. Adversarial E1 / E2 / F6 PASS. |
| **E** Save8 / MP / PWA / CPU / regresyon | **KISMEN** | PASS: eşdeğerlik 6 / 0, tam Node 268 / 6.967 / 49 (FAIL listesi p59 ile aynı), SP 18 / 0, PWA 27 / 0, MP 12 senaryo 86 / 0, adaptör açık / kapalı p59 ile aynı. Sınırda: perf 500/16 borsa açık p95 +%6,24 (N = 72; A/A ±%12, belirlenimci +%2). NOT RUN: fiziksel Android, LAN, internet, Render, eski Chromium paketleri. |

**Sürüm kararı:** her kapı TAMAM değil (D, E KISMEN) → **ZIP yok**, kimlik 96h10p58 / MP.8.9b57 aynı, `RELEASE-MANIFEST.json` yalnız SHA (`verify-release` DOĞRULANDI).

## 12. Açık riskler ve tek sonraki karar

- **R-1 Doğal açılma seyrek.** 10 doğal galaksinin 1'inde borsa açıldı (500/123, 153. ay). Kalan 9'unda borsaKur gündeme girdi ama oturum (~18 ayda bir) parya / Savaş Yasağı / birleşme / daha çok destekli yasaya gitti. Eşik ve sıra korunarak bu kadar; daha sık açılma Konsey fazı kararı (oturum sıklığı, kuyruk adaleti).
- **R-2 Savaş üst kenarı.** p59 bandına göre savaş sayısı 3 / 14 satırda +1 üst kenar (500/23 168 / 180, 500/123 180), 500/123 180. ayda 173. ay savaş zinciri ve net enerji ALT. Borsa kaynaklı olduğu gösterilemedi; dışlanamadı. Enerji / savaş formülüne dokunulmadı.
- **R-3 Perf sınırda.** 500/16 borsa açık ayda duvar saati p95 +%6,24 (N = 72; A/A ±%12), belirlenimci +%2,0. Yoğun 64 ilan ayında her AI–AI tek seferlik eşleşme hâlâ ~25–30 ms (dar kapsamda `G.economyHistory` kopyası ~20 ms); çok sayıda eşleşmenin aynı aya düştüğü ayda maliyet eşleşme sayısıyla doğrusal.
- **R-4 Darboğaz.** 500/16 çiftlerinde baskın engel "liman tanınmıyor" ve "ikmal 3 sıçrama" (240. ayda 354 / 307 çift); uzak ticaret yok. L2 / L4 bu fazda gerekmedi.
- **R-5 Gözlemci hunisi** ilan-taslağı engelini ölçeklenmemiş taslakla sayar (ürün kapasiteye iner); "kapasite 450" ürünün reddettiği değil, ilk taslağın sınıfıdır.
- **R-6 Eski kayıt.** p58'e geri dönüşte borsa sözleşmesi `waiting`'de kalır (p59'dan devreden).

**Tek sonraki karar:** borsanın doğal açılma sıklığı — Konsey oturum sırasında ekonomik yasalara (borsaKur) parya / birleşme önünde ayrı bir kuyruk adaleti verilip verilmeyeceği (ayrı Konsey fazı; eşik değiştirmeden).

## 13. NOT RUN

- Fiziksel Android (yatay 800×360 / 844×390 / 915×412 yalnız Chromium öykünmesi), LAN, internet, Render: NOT RUN.

## 14. Ham kanıt

`reports/codex/evidence/p60-borsa-dogal-kabul0/`:

- `kampanya/kampanya.json.gz` — gözlemci blokları (Konsey oylamaları, gündem, borsaKur isteği, ilan / teklif / eşleşme / teslim, ETA, darboğaz sınıfları, bütçe sayacı) + 60 / 120 / 180 / 240. ay devlet satırları: `nc` (p60 doğal 10 galaksi 240 ay), `kc` (p60 kontrollü 7 kol 120 ay), `nc2` / `kc2` (son kod yeniden koşu, son durum birebir), `n59` (p59 doğal), `k0f59` (p59 kontrollü), `d58` / `d59` (180 ay denge kolları). `plasebo.json.gz` — p58 ve p59 beşer plasebo kolu. `log-*/` kampanya günlükleri.
- `kampanya/denge-p58bant.{json,txt}`, `denge-p59bant.{json,txt}` — KAPI D bant tabloları.
- `node/` — tam koşu (`tam-kosu-adaptorlu.txt`, ilk koşu `ilk-tam-kosu-00cf5d79.txt`), paket günlükleri, p59 FAIL farkı, adaptörsüz karşılaştırma, eşdeğerlik günlüğü / JSON, `mp64_market` güncel.
- `perf/` — ABBA / A/A JSON ve günlükleri (N = 24, N = 72), ilk ölçüm, ay profili aracı.
- `browser-sp/`, `tarayici/`, `mp8/<senaryo>/` — Chromium ekran görüntüleri ve günlükler.
