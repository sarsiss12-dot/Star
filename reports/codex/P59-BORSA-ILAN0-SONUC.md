# P59-BORSA-İLAN.0 sonuç raporu

**Karar: p59 yayın adayı DEĞİL; ürün kimliği 96h10p58 / MP.8.9b57 korunur, PR taslak kalır (#90).** KAPI A **KISMEN** · KAPI B **TAMAM** · KAPI C **KISMEN** · KAPI D **KISMEN**. Kullanıcı kabulü, main merge ve Render dağıtımı yok. [Görev](../../P59-BORSA-ILAN0.md) (görev dalında) · [Devir](P59-BORSA-ILAN0-DEVIR.md) · [Kanıt](evidence/p59-borsa-ilan0/)

## 1. Kaynak, dal ve HEAD

| Ref | Commit |
|---|---|
| Görev dalı `claude/stars-p59-borsa-ilan0-gorev` (başlangıç HEAD = p58 `6c0ffc2f` + görev belgesi) | `9b2da075f70c400250aa95191110e5414a874979` |
| Geliştirme dalı `claude/stars-p59-borsa-ilan0` (son HEAD) | `8d53ce5fe3b3a48a2892f8c7dfc41c48c10a9d40` (son kod + kanıt; bu raporu güncelleyen commit bunun hemen üstündedir) |

| Commit | İçerik |
|---|---|
| `4ce96d6b` | A+B+C+D: anlık normal kaynak aktarımı kapandı (R1 kapısı), Galaktik Borsa ilan defteri Commerce konvoyuyla, AI ilan / teklif / seçim |
| `8c9efcbf` | E+MP: ilan panosu (5 sekme, ± sayaçlar), MP `board` komutu, misafir görünümü / sarmalayıcı |
| `0c14a4bc` | F: koruma zinciri (`p59-borsa-ilan0-reviewed.json`), eski paket uyum adaptörü, AI ilanı yalnız uygulanabilir ortakla (B9) |
| `6f55bfdc` | E: tek seferlik kargo hat hacmi sınırı görünür (`boardOnceCap`), SP Chromium U0–U4, kampanya gözlemcisi |
| `df330019` | MP: `MP8_SCEN=BI` host + 2 misafir ilan panosu; TA A3 R1'e göre bilinçli güncellendi |
| `cef46ef2` | F: masada zorunlu kargo kalıcı kilit değil (`dealCargoEff`, MP SG/U kök nedeni) + A6; p58 eşdeğerlik testi; U1/U5/Y3 R1'e göre Etki ödemesi |
| `86102106` | F: PWA gelen kutusu vakası Etki ödemesi; SP Chromium + p58 negatif kontrol; perf kontrol noktası aracı |
| `41ca12a0` | F: eski kayıttaki bekleyen anlık normal mal teklifi geçersiz (gelen kutusu `sync` + MP `dipSweep`), eşdeğerlik (4), MP M6, p58 geri dönüş aracı |
| `400629ac`, `b227c089` | F: tam Node kanıtı, adaptörsüz karşılaştırma, geri dönüş ölçümü, plasebo seçeneği, ekonomi aracı; eşdeğerlik (2) §8'e göre |
| `bc12c31a` | D: AI ilan adayları sırası (aylık → açık için alış → fazla satışı), B10 |
| `3625dca6` | E: hızlı aylık ilan görev §7 ifadesiyle (alış 20 enerji/ay ↔ 15 mineral/ay), Chromium U5, plasebo bant aracı |
| `a370dde7`, `94dd8296`, `55bc930b` | F: MP T / TA / O yardımcıları R1'e göre (Etki ödemesi) |
| `8d53ce5f` | F: SP Chromium dokunuş zamanlaması (U2 / U3), son Node / Chromium kanıtı |
| `e504c18b`, `7d2ca65f`, `dd0b5fbc`, son | R: rapor, devir, kampanya / MP / perf / Node kanıtı, CODEX-SON-RAPOR, CLAUDE.md |

**Değişen dosyalar (görev dalına göre, kanıt PNG/JSON hariç).** Çalışma zamanı (7 / 19): `ai.js` (+22/−), `commerce.js` (+398), `diplomacy.js` (+30), `economy.js` (+6), `inbox.js` (+4), `index.html` (+8), `main.js` (+7), `ui.js` (+214/−), `RELEASE-MANIFEST.json` (yalnız 8 dosya SHA'sı; `build` 96h10p58 aynı). MP: `research/mp0/mp-core.js`, `research/mp6/client/guest-stars.js`. Testler: `tests/p59_borsa_ilan_test.js` (yeni, 16), `tests/p59_borsa_ilan_mp_test.js` (yeni, 6), `tests/p59_borsa_ilan_equivalence_test.js` (yeni, 6), `tests/p59_legacy_instant_guard_test.js` (yeni, 3), `tests/browser-p59-borsa-sp.cjs` (yeni), `tests/helpers/p59-borsa-ilan0-mp.cjs` (yeni, `MP8_SCEN=BI`), `tests/helpers/p59-legacy-instant.js` (yeni), `tests/helpers/p59-borsa-ilan0-reviewed.json` (yeni), `tests/browser-mp8.cjs`, `tests/browser-96h10.cjs`, `tests/helpers/{ticaret-ag1-mp,mp-diplo5-mp,mp-deal-sys0-mp,mp-techlux0-mp,ticaret-ai-sonkabul0-mp,mp-sync-fed0-mp}.cjs`, `tests/helpers/{runtime,browser-scripts,ui-preservation}.js`, `tests/{mp62_core,mp64_market,ticaret_ag1,faz96b_accounting,faz96h5_doctrine_engine,perf1_equivalence}_test.js`. Araçlar: `tools/p59-reviewed-gen.cjs`, `research/p59-borsa-ilan0/{gozlem.js,kampanya.sh,ozet.cjs,ekonomi.cjs,bant.cjs,legacy-off.cjs,perf-kayit.cjs,geri-donus.cjs}`. Tam liste: `git diff --stat 9b2da075 HEAD`.

## 2. Eski ve yeni ticaret

| | p58 | p59 aday |
|---|---|---|
| Diplomatik masada normal mal (`ene/min/yiy/ala/tuk`) | `res` maddesi imzada anlık yazılır | Siyasi bağlam yoksa `executeDeal` / `dealQuote` reddeder; masa ▣ Fiziksel Kargo'ya zorlar (Anlık seçeneği yok) |
| Ticari aylık ödeme | `tribute` maddesiyle her ay anlık | Siyasi yükümlülük dışında red; ▱ Kaynak Kargo Sözleşmesi |
| HEDİYE düğmesi / MP `gift` | anlık | tek yönlü fiziksel kargo, alıcıya ve ilişki bonusuna yalnız varışta |
| Galaktik Borsa `marketTrade` (UI `mktTrade`, MP `market`, AI piyasa turu) | kaynak dönüştürür (konvoysuz) | `MARKET_INSTANT_CLOSED`; hiçbir yol kaynak yaratmaz |
| Galaktik Borsa (Konsey `borsaKur` sonrası) | anlık dönüştürme ekranı | ilan panosu: İlanlar / İlan Oluştur / Bana Gelen Teklifler / Benim İlanlarım / Aktif Sözleşmeler; teslim yalnız Commerce konvoyu |
| AI ticari teklifi | normal mal + Etki | Etki ve fiziksel kargo; siyasi tazminat yolu aynen |

### İstisna matrisi (R1)

| Madde / bağlam | p59 | Kanıt |
|---|---|---|
| `res` normal mal, siyasi madde yok | RED (masada kargo) | A2, MP B5 / TA A3 |
| `res` normal mal + `peace` / `peaceWith` / `fedPeace` / `vassal` / `warJoin` / `warOn` / `landPromise` | anlık (savaş tazminatı, haraç, destek bedeli) | A3, A6 |
| `tribute` siyasi pakette (barış / vasallık / savaş desteği) | aylık anlık | A2 (red yalnız ticari) |
| `res etk` (Etki), `res ara` | anlık (mal değildir) | A3, U1/U5/Y3 (MP) |
| Nulllit / Aether | yalnız fiziksel kargo (p58 gibi) | p58 testleri aynen |
| ittifak / NAP / sensör / geçiş / liman izni / teknoloji / lüks / sistem | değişmedi (mal değil) | eski paketler |
| Eski kayıt / MP paketindeki bekleyen anlık mal teklifi | `invalid` + gerekçe, kart kalkar, stok aktarılmaz | eşdeğerlik (4), MP M6 |

## 3. İlan defteri (Aşama B/C)

- `G.market.board` yalnız kullanıldığında yazılır (kullanılmayan defter Save8'e girmez); `Commerce.boardCfg {days:180, minDays:30, maxDays:360, open:64, perEmpire:4, perAi:2, bids:8, bidsPerEmpire:6, rounds:3, history:48, maxEtk:2000}`. İlan ücreti `marketFeeNow()×100` = 8 Etki (Piyasa Regülasyonu ile 3), yalnız başarılı ilanda bir kez; stok ilanla ayrılmaz.
- İlan türleri: satış / alış × tek seferlik / aylık (her N gün, M ay) × sabit karşılık ya da "?" (serbest). Teklif durumları `pending → countered → agreed → accepted`; karşı teklif en çok 3 tur; teklif veren yanıtlar (`reply`), **son onayı yalnız ilan sahibi verir** (`accept`); bir ilanda tek kabul, diğer teklifler `closed`. Onaysız teklif hiçbir şey tüketmez (B4).
- Kabul anında yeniden doğrulama (borsa açık, taraflar canlı / temaslı / savaşta değil / ambargo yok, rota + izin + kapasite planı) ve `Commerce` sözleşmesi (`borsa:<ilan>`) iki yönlü bacakla kurulur; mal imzada değil, her sefer yükleme limanında satıcıdan düşer, varışta alıcıya yazılır; kayıp konvoy mal yaratmaz (B5).
- Gizlilik: üçüncü taraf başkasının teklifini görmez, ilan sahibi tüm teklifleri görür, teklif gerekçesi ilan sahibinin stoğunu sızdırmaz (B7, MP M1, BI B2).

## 4. Kontrollü kabul (KAPI B)

| Vaka | Sonuç | Kanıt |
|---|---|---|
| B1 insan ilanı: 20 enerji/ay ↔ 15 mineral/ay, teklif → son onay → iki yönlü sözleşme, her sefer konvoyla | PASS | `tests/p59_borsa_ilan_test.js` B1 |
| B2 insan "300 yiyecek ↔ ?": üç AI farklı karşılık, AI turu insan ilanını kabul etmez, insan seçer, tek sözleşme, konvoyla | PASS | B2 |
| B3 AI–AI açık karşı teklif: düşük teklif → karşı teklif → kabul → ilan sahibi son onay → teslim | PASS | B3 |
| Ret, süre dolumu, borsanın kapanması, ölen ilan sahibi, kayıp konvoy | PASS | B4, B5 |
| Save8 kayıt / yükleme, bozuk ilan / teklif temizliği | PASS | B6 |
| MP host + 2 misafir: misafir ilanı dokunuşla, ikinci misafir + host teklifi, gizlilik, karşı teklif → kabul → son onay, iki konvoy tam bir kez teslim, ikinci kabul ret, ham `market` / anlık `res` komutu ret | PASS 7/0 | `MP8_SCEN=BI` [kanıt](evidence/p59-borsa-ilan0/mp8-BI/) |
| MP Node: yarışta tek kabul, aynı cid önbellekten, yetki / sahte alan / eski rev, paket → yeni host defter birebir, eski bekleyen anlık teklif süpürmesi | PASS 6/0 | `tests/p59_borsa_ilan_mp_test.js` |
| SP Chromium 800×360 / 844×390 / 915×412: kilitli panel, yalnız dokunuşla ilan, AI teklifi kabul, AI ilanına Etki teklifi, iki hızlı ilan (U5); klavye / taşma yok | PASS 18/0 (p58 kökünde 6/12 = negatif kontrol) | [browser-sp](evidence/p59-borsa-ilan0/browser-sp/), [p58](evidence/p59-borsa-ilan0/browser-sp-p58/) |

## 5. AI ve doğal kampanyalar (KAPI C)

**Doğal kol (kontrolsüz; Konsey ve borsa kararı AI'ya ait).** 100 sistem / 9 AI × 5 tohum 240 ay, 500 sistem / 16 AI × 2 tohum 180 ay (görev 120/180/240 ay; 300 ay koşulmadı).

| Tohum | Boyut | p58 ay | p58 Konsey günü | p58 anlık normal mal anlaşması | p59 ay | p59 Konsey günü | borsaKur | p59 anlık normal mal |
|---|---|---:|---:|---:|---:|---:|---|---:|
| 11 | 100/9 | 186¹ | 1830 | 57 | 240 | 1890 | açılmadı | 0 |
| 23 | 100/9 | 240 | 3000 | 42 | 240 | 3000 | açılmadı | 0 |
| 42 | 100/9 | 240 | 1800 | 69 | 240 | 2280 | açılmadı | 0 |
| 123 | 100/9 | 240 | 3000 | 112 | 240 | 1950 | açılmadı | 0 |
| 404 | 100/9 | 240 | 3000 | 83 | 175¹ | 3000 | açılmadı | 0 |
| 23 | 500/16 | 180 | 3000 | 131 | 180 | 2850 | açılmadı | 0 |
| 404 | 500/16 | 180 | 1860 | 101 | 172¹ | 1800 | açılmadı | 0 |

¹ Edilgen insan devletin (0) son kolonisi düştü ("Hanedanın sona erdi"). Kaotik: p58 plasebo kollarında da 404/100 tohumu 172 ve 182. ayda aynı nedenle bitti; p58 11/100 186. ayda.

**Bulgu (açık, ürün kararı gerektirir): doğal oyunda Galaktik Borsa hiç açılmıyor — p58'de de açılmıyordu.** `diplomacy.js agendaDesire` borsaKur için yalnız 0,25 taban verir (eğilim / ihtiyaç terimi yok), `agendaTick` eşiği 0,45: AI bu yasayı hiç gündeme getirmez. Borsa yalnız insan oyuncunun Konsey'de önerip geçirmesiyle açılır. Bu yüzden doğal kampanyalarda ilan / teklif / borsa teslimi 0'dır; bu bir başarısız işlem sayılmaz (görev §8), ama kullanıcı deneyimi açısından: **AI-only galakside borsa özelliği görünmez**, oyuncu Konsey'de "Galaktik Borsayı Kur" önermezse ilan panosu kilitli kalır. R1'in doğal etkisi ölçüldü: p58'de 42–131 siyasi olmayan anlık normal mal anlaşması / kampanya → p59'da 0 (gözlemci `instantGoods` ve başarılı `marketTrade` sayacı da 0).

**Kontrollü kol (`P59_FORCE_BORSA=24`: 24. ay sonunda Konsey yoksa fikstürle kurulur ve borsaKur açılır; doğal DEĞİL).** 120 ay. `f59` = `bc12c31a` öncesi kod, `f59b` = son kod (AI ilan adayları sırası düzeltmesi, §12).

| Tohum | Boyut | İlan (f59 → f59b) | İlan veren AI (f59b) | Teklif | Karşı teklif | Kabul = borsa sözleşmesi | Teslim edilen konvoy | Teslim edilen mal | Kayıp konvoy | İlan ücreti (Etki) |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 11 | 100/9 | 22 → 15 | 3 | 4 | 0 | 2 | 1 | 33 ala | 2 (66) | 120 |
| 23 | 100/9 | 29 → 32 | 4 | 11 | 2 | 6 | 6 | 119 min, 120 ala | 0 | 256 |
| 42 | 100/9 | 21 → 54 | 5 | 29 | 4 | 5 | 5 | 40 min, 40 tuk, 35 ene, 70 ala | 2 (79) | 432 |
| 123 | 100/9 | 49 → 60 | 8 | 15 | 3 | 8 | 10 | 198 min, 157 ala, 59 ene | 0 | 480 |
| 404 | 100/9 | 39 → 45 | 2 | 21 | 3 | 9 | 11 | 250 min, 262 ala | 0 | 360 |
| 23 | 500/16 | 22 → 23 | 2 | 0 | 0 | 0 | 0 | — | 0 | 184 |
| 404 | 500/16 | 0 → 0 | 0 | 0 | 0 | 0 | 0 | — | 0 | 0 |

- 100/9: f59'da 5 tohumun 4'ünde, **f59b'de 5'inin 5'inde** AI–AI borsa sözleşmesi ve gerçek konvoy teslimi var (toplam teslim 1.138 → 1.383 birim). Çoğu kabul "alış ilanı ← karşılık mineral / alaşım / Etki": AI'lar kendi açıkları (çoğunlukla alaşım, mineral) için alış ilanı açıyor, karşı taraf fazlasını öneriyor. Teklif başarısızlıklarının çoğu "Tek seferlik yük için yeterli kapasiteli, açık ve izinli liman hattı yok" ve "Aylık hat kapasitesi dolu" (fiziksel sınırlar, R1/R2 gereği).
- Teslim edilen mal = yalnız varan konvoy; kayıp konvoylarda alıcıya mal yazılmadı (11 ve 42 tohumları; gözlemci `rec.lost`).
- AI ilanları yalnız tek seferlik "?" (serbest karşılık). Aylık ilan dalı kodda var (fazla + açık birlikte, ihraç ≥4) ama 120 ayda hiç uygulanabilir olmadı (aylık hat kapasitesi / rota). Sabit fiyatlı AI ilanı yok (tasarım: AI karşılığı tekliflerden seçer).
- **500/16: borsa sözleşmesi 0.** Teşhis (`perf/kayit` 500/23 ay 120 ve 500/404 ay 36 kayıtları): ortakların limanları 2.400–6.000 birim uzakta, en yakın üç ortakla izinli / ikmalli liman hattı yok (p58 KAPI B'deki ikmal ağı sınırı); 500/404'te 36. ayda AI'ların çoğunun 0–1 teması var. Kod bu durumda ücret ödemeden 90 gün bekler (B9), bu yüzden ücret de yanmaz (404).
- Ortalama ETA kampanyada ölçülmedi (gözlemci sözleşme sıçrama sayısını kaydetmiyor); kontrollü testlerde varış 40 gün içinde.
- AI insan onayını atlamıyor: B2 ve MP M2'de AI turu insan ilanını kabul etmez; insan son onayı olmadan sözleşme yok. Doğal / kontrollü kampanyalarda insan devlet ilan açmadı.

## 6. Ekonomi farkı

Doğal kol, AI devletlerin toplamı (insan 0 hariç), p59 (`n59`) ↔ p58 bandı (`n58` + tek `rnd()` plasebo 6. ay ve 12. ay; n = 3). Kaynak `kampanya/bant-n59.tsv`.

| Metrik | bant içinde | bandın altında | bandın üstünde |
|---|---:|---:|---:|
| Koloni | 9 | 1 | 6 |
| Gemi | 8 | 4 | 4 |
| Teknoloji | 6 | 3 | 7 |
| Kriz devleti | 15 | 1 | 0 |
| Kıtlık devleti | 16 | 0 | 0 |
| Net enerji geliri | 8 | **7** | 1 |
| Net yiyecek geliri | 11 | 2 | 3 |
| Net alaşım geliri | 8 | 4 | 4 |

- n = 3 kontrolle değiş tokuş edilebilir bir kolun bant dışına düşme olasılığı ~%50'dir; bant dışı oranları bununla uyumlu ve büyüme metriklerinde yön karışık (koloni ve teknoloji daha çok üstte). Kıtlık / kriz artmadı.
- **Açık risk:** net enerji gelirinde bant dışı 8 vakanın 7'si altta (anlık takasla enerji fazlasını satamayan AI'nın daha çok tükettiği / daha az ürettiği olası; ölçülmedi). **500/23'te 180. ayda** koloni 145 (bant 171–187), gemi 869 (993–1048), teknoloji 308 (315–329) bandın altında; aynı tohum 120. ayda bant içinde. Tek tohum; daha geniş bant (5+ plasebo) ve 500/16 ek tohumlarla doğrulanmalı.
- Commerce konvoy teslimleri (borsa dışı): 100/9'da p58 391–852 → p59 170–659 (404 tohumu oyuncu elendiği için 175 ayda bitti), yön tohuma göre değişiyor.

## 7. Save8 / RNG / geri dönüş

- `STARS_CONTROL_ROOT=<git archive 9b2da075> node tests/p59_borsa_ilan_equivalence_test.js` **6 / 0** ([günlük](evidence/p59-borsa-ilan0/node/esdegerlik.log), [JSON](evidence/p59-borsa-ilan0/node/esdegerlik.json)):
  - 11 / 22 (orta, 6 AI) ve 404 (ulu, 9 AI), 48 ay: her ay Save8 SHA-256 + RNG, ilk R1 tetiğine (`dealPolitical=false` değerlendirmesi, gün 120 / 180 / 210) kadar p58 ile **birebir**; ilk ayrışma 6. / 6. / 7. ay (bilinçli AI davranış değişikliği: ticari pakette normal mal yerine Etki).
  - p58'de 60 ay oynanmış Save8 p59'da açılır; yükle → kaydet, R1 ile gerekçeyle geçersizleşen **2 bekleyen "ticaret anlaşması + anlık enerji" teklifi** dışında bayt bayt aynı; kullanılmayan ilan defteri kayda yazılmaz.
  - p58 `UI.aiOffer` ile bekleyen anlık mineral teklifi p59'da `DiplomaticInbox.sync` ile `invalid` (gerekçe kayıtlı, kart kalkar), kabul edilemez, stok değişmez. MP paketi için aynı süpürme `dipSweep` (MP M6; p58 kodunda M6 FAIL = negatif kontrol).
  - Aday kendi içinde belirlenimci (23 / orta, 36 ay iki süreç birebir).
- Save8 v8 şeması değişmedi; yeni alan `G.market.board` yalnız kullanıldığında, `restore` sınırları / NaN / negatif / bilinmeyen referansı temizler (B6). MP paket 4, protokol 1.
- **p58'e geri dönüş** (`research/p59-borsa-ilan0/geri-donus.cjs`, [kanıt](evidence/p59-borsa-ilan0/geri-donus.json)): aylık borsa sözleşmesi (20 enerji ⇄ 15 mineral) + açık ilan + teklif içeren p59 kaydı p58'de **açılır** (ret değil). p58 ilan defterini düşürür (açık ilan ve teklif kaybolur; ilan ücreti iade edilmez; ilanla stok ayrılmadığı için mal kaybı yok); etkin borsa sözleşmesi p58'de `waiting` durumunda kalır ve 120 günde teslim olmaz; toplam mal (depolar + yoldaki) 6500 / 6500 korunur. Sonuç: **güvenli (mal yaratılmaz / kaybolmaz) ama görevdeki "güvenli ret" değil — KISMEN.** Eski istemci değiştirilemediği için p58 tarafında ret eklenemez.

## 8. Node

`STARS_TEST_WORKERS=4 node tests/run-all.js` (Node v22.23.5): **SUITES 266 · GEÇEN 6.944 · KALAN 49** · NOT RUN 12 (son koşu 6.945, aşağıda). p58 kanıtı: 262 / 6.920 / 49, NOT RUN 11.
- Ortak 262 pakette geçen / kalan sayıları **paket paket p58 ile aynı** (aynı 49 FAIL; ör. faz85e 125/26, faz95c1_diplomacy 25/7, faz95d_identity 20/3 Node v22 kayan nokta). Yeni 4 paket +24 geçen (p59_borsa_ilan 15 — son kodda B10 ile 16 —, mp 6, legacy guard 3; eşdeğerlik kontrol kökü ister → run-all içinde NOT RUN, ayrıca 6/0).
- **Eski paket adaptörü** (`tests/helpers/p59-legacy-instant.js`, yalnız test): 34 eski paket anlık normal mal fikstürüne dayanır. Adaptörsüz (`STARS_P59_LEGACY_OFF=1`) hepsi FAIL verir ([karşılaştırma](evidence/p59-borsa-ilan0/node/eski-paket-adaptorsuz.json)); adaptörle p58 ile aynı. Adaptör ürün koduna dokunmaz (G1–G3: yalnız iki işlevi nötrler, üründe atlama bayrağı yok, liste dışında R1 gerçek motorda reddeder). Bilinçli güncellenen eski testler: `mp62_core`, `mp64_market`, `ticaret_ag1`, `faz96b_accounting`, `faz96h5_doctrine_engine` (R1'e göre beklenti; dosya başlıklarında yazılı).
- **Son tam koşu (`3625dca6` + test yardımcıları, ui.js hızlı ilan dahil): SUITES 266 · GEÇEN 6.945 · KALAN 49 · NOT RUN 12.** Önceki tam koşuyla tek fark `p59_borsa_ilan_test` 15 → 16 (B10); 49 FAIL paket paket aynı ([kanıt](evidence/p59-borsa-ilan0/node-son/)).

## 9. Chromium ve MP

Bütün MP koşuları: üretim kipindeki relay süreci + TLS vekili + oyuncu başına kesilebilir hat, host + 2 misafir (ayrı Chromium, gerçek STARS misafir arayüzü, dokunma olayları). Karşılaştırma kökü p58 = `git archive 9b2da075`.

| Senaryo | p59 son | p58 | İlk p59 koşusu / not |
|---|---|---|---|
| `BI` ilan panosu (bu faz) | **7 / 0** | — (senaryo yok) | [kanıt](evidence/p59-borsa-ilan0/mp8-BI/) |
| `TA` Ticaret Ağı (A3 R1'e göre bilinçli) | **6 / 0** | — | [kanıt](evidence/p59-borsa-ilan0/mp8-TA/) |
| `TA` + `MP8_TRADE_FINAL=1` | **9 / 0** | 9 / 0 | ilk 6 / 3: A5–A7 iki insan / insan–AI arasında anlık enerji aktarımı bekliyordu (R1 ile kapalı) → Etki ödemesine güncellendi (`ticaret-ai-sonkabul0-mp.cjs`) |
| `O` kopma / yeniden katılma / ayna | **11 / 0** | 11 / 0 | ilk 6 / 5: koşu sırasında `ui.js` düzenlendi, relay'in başlangıçta hesapladığı betik `integrity` özeti tuttu → misafir yeniden yüklemede "UI is not defined" (test ortamı). İkinci 10 / 1: O6 insan → insan anlık 11 mineral (R1) → Etki |
| `T` Teknoloji / Lüks | **8 / 0** | 8 / 0 | ilk 4 / 4: T1 karşı teklif / T3 / T4 anlık normal mal (R1) → Etki (`mp-techlux0-mp.cjs`) |
| `SG`, `U`, `Y`, `V` | 5 / 0, 8 / 0, 6 / 0, 7 / 0 | — | U / Y R1'e göre Etki (önceki commit) |
| `SE`, `Q`, `TB`, `TR` | 8 / 0, 8 / 0, 6 / 0, 6 / 0 | — | regresyon yok |
| `Z` saha doğrulaması | 10 / 4 | 10 / 4 | Z7 / Z8 / Z11 / Z12 iki kökte aynı (eski, bayat beklenti) |

- MP Node `tests/p59_borsa_ilan_mp_test.js` **6 / 0**.
- Tek oyunculu Chromium `tests/browser-p59-borsa-sp.cjs` 800×360 / 844×390 / 915×412: **18 / 0** iki ardışık koşu (U0–U5 × 3; U5 iki hızlı ilan: "300 Yiyecek · ?" ve "20 Enerji/ay al · 15 Mineral/ay ver"). İlk koşu 16 / 2 ve tanı koşusu 14 / 4: U2 / U3 dokunuşu `UI.openMarket()` sonrası panel kayarak açılırken ölçülüyordu (`elementFromPoint` görünür alan dışı = boş) → `tap` kutu iki ölçümde sabit ve görünür olana dek ≤3 sn bekler (test zamanlaması; ürün değişmedi). p58 kökünde 6 / 12 (U1–U3, U5 FAIL = negatif kontrol) [kanıt](evidence/p59-borsa-ilan0/browser-sp-son/) (ilk FAIL günlükleri `ilk-FAIL/`) (p58 kökünde 2 / 3 FAIL = negatif kontrol, kilitli panel dışında borsa yok).
- PWA `tests/browser-96h10.cjs` **27 / 0** ([kanıt](evidence/p59-borsa-ilan0/tarayici/)).
- Ham günlükler: [mp8-kuyruk](evidence/p59-borsa-ilan0/mp8-kuyruk/) (her koşunun konsolu + metrik JSON; ilk FAIL günlükleri silinmedi).
- R1 nedeniyle bilinçli güncellenen MP yardımcıları: `mp-diplo5-mp`, `mp-deal-sys0-mp`, `ticaret-ag1-mp`, `mp-techlux0-mp`, `ticaret-ai-sonkabul0-mp`, `mp-sync-fed0-mp`. **Çalıştırılmayan eski Chromium paketleri** (`browser-mp3/4/5/6/61/74`, `browser-96h52/61/71/8/9`, `browser-mp-diplo5-sp`, `MP8_SCEN=A/B/C/R/N/I/J/W/K/L/S/F/E/D/G/P/M/X`) bu fazda koşulmadı (NOT RUN); bazıları siyasi bağlam dışında anlık normal mal teklifi içeriyor, R1 nedeniyle FAIL vermeleri beklenir ve aynı Etki desenine güncellenmeleri gerekir.

## 10. CPU

`research/ticaret-teslim-degeri0/perf-abba.cjs <p58 kök> <p59 kök> <kayıt>`: aynı Node sürecinde iki ayrı vm çalışma zamanı, her örnek aynı Save8'den bir oyun ayı (gerçek saat, `process.hrtime`), ABBA sırası, ısınma, örnek başına Save8 SHA. Kayıtlar p59 kodunda 120 ay oynatıldı (`perf-kayit.cjs`); "borsa" kayıtları 24. ayda Konsey + borsaKur fikstürüyle açılmış borsa içerir (ulu: 26 ilan geçmişi, 8 borsa sözleşmesi). 4 çekirdekli kapsayıcı; MP / Node kuyruğu dururken koşuldu. Δ = (p59 − p58) / p58.

| Kayıt | N / kol | p58 p95 (ms/ay) | p59 p95 | **Δ p95** | Δ p50 | Δ ortalama | A/A Δ p95 / p50 |
|---|---:|---:|---:|---:|---:|---:|---|
| 100 sistem / 9 AI (`ulu-11`, ay 120) | 16 | 439,4 | 437,5 | **−0,43 %** | +9,84 % | +5,87 % | −2,91 % / +6,03 % |
| 100 / 9, borsa açık | 16 | 628,9 | 589,8 | **−6,21 %** | +0,36 % | −4,14 % | — |
| 500 sistem / 16 AI (`s500-23`, ay 120) | 12 | 2.603,4 | 2.548,9 | **−2,09 %** | −0,09 % | −3,11 % | −0,76 % / −4,09 % |
| 500 / 16, borsa açık | 12 | 1.440,8 | 1.420,2 | **−1,43 %** | +2,91 % | +0,51 % | — |

- **Kapı (p95 ≤ +%5): dört kayıtta da geçti.** Ölçüm gürültüsü A/A ile ±%3 (p95) / ±%6 (p50).
- Dikkat: 100 sistemde p50 +%9,84, A/A p50 bandından (+%6,03) biraz büyük. p95 ve ortalama bant içinde. `Commerce.aiOpportunityTick` + `aiTick` payı ayda ~7–8 ms (p58) → ~7,3 ms (p59); borsa açıkken 17,8 → 19,8 ms (+2 ms/ay: `boardAiTick`). p50 farkı Commerce dışında, R1 ile ayrışan AI kararlarının (farklı oyun durumu) maliyeti olabilir; ayrıştırılmadı.
- Save8 SHA'ları AB kollarında farklı (beklenen: p59 AI kararı bilinçli farklı); A/A kollarında aynı.
- Ham: [perf](evidence/p59-borsa-ilan0/perf/) (`ab-*.json/.out`, `aa-*.json/.out`).

## 11. Kapı kararları

| Kapı | Karar | Gerekçe |
|---|---|---|
| **A** anlık aktarım kapalı, istisnalar sağlam, ekonomi korunmuş | **KISMEN** | Kapalı: doğal 7 kampanyada siyasi olmayan anlık normal mal 0 (p58: 42–131), başarılı `marketTrade` 0, UI / MP / AI / eski kayıt yolları kapalı (A1–A6, M5–M6, eşdeğerlik 4). İstisnalar sağlam (savaş tazminatı, barış, vasallık, savaş desteği, Etki / Araştırma, stratejik fiziksel ticaret). **Ekonomi korunmuş kanıtlanamadı:** kriz / kıtlık artmadı, büyüme metrikleri karışık, ama net enerji gelirinde 8 bant dışı vakanın 7'si altta ve 500/23 180. ay koloni / gemi / teknoloji bandın altında (n = 3 plasebo, §6). |
| **B** kontrollü uçtan uca | **TAMAM** | B1 aylık 20 enerji ↔ 15 mineral, B2 "300 yiyecek ↔ ?" çok AI teklifi + insan son onayı, AI–AI açık karşı teklif, ≥2 konvoy teslimi; MP host + 2 misafir `BI` 7 / 0; SP Chromium 3 çözünürlük; onaysız teklif hiçbir şey tüketmez; çift kabul / ödeme / yükleme / teslim yok. |
| **C** AI doğal kanıt | **KISMEN** | Doğal oyunda borsa hiç açılmıyor (AI `borsaKur` önermiyor; p58 ile aynı) → doğal ilan 0. Borsa açıkken (kontrollü kol) 100/9 tohumlarının **5 / 5**'inde AI–AI ilan → teklif → karşı teklif → kabul → gerçek konvoy teslimi (30 sözleşme, 33 teslim, 1.383 birim; 2–8 farklı AI ilan veren); 500/16'da 0 sözleşme (rota / ikmal / temas). AI aylık ve sabit fiyatlı ilan kullanmıyor. |
| **D** Save8 / MP / Android / PWA / perf / ekonomi | **KISMEN** | PASS: Save8 / RNG eşdeğerliği 6 / 0, eski kayıt, MP 14 senaryo (O / T / TA p58 ile eşit), PWA 27 / 0, perf p95 dört kayıtta ≤ +%5, Node 266 / 6.945 / 49 (paket paket önceki koşu + B10). Eksik: fiziksel Android NOT RUN, p58'e geri dönüş güvenli ama ret değil, ekonomi riski (A), çok sayıda eski Chromium paketi koşulmadı. |

**Sonuç: dört kapı birlikte geçmediği için p59 yayını YOK.** Ürün kimliği 96h10p58 / MP.8.9b57, ZIP üretilmedi, `RELEASE-MANIFEST.json` yalnız değişen çalışma zamanı dosyalarının SHA'sını taşır (`python3 tools/verify-release.py` DOĞRULANDI, build 96h10p58). PR taslak kalır.

## 12. Doğrulanan hatalar ve açık riskler

**Bu fazda bulunup düzeltilen hatalar (hepsi bu dalda):**

1. **AI ilan sırası (`bc12c31a`)** — 500/16 zorlanmış kolda AI'lar yalnız satış ilanı açıyor, hiç teklif gelmiyordu. Kök: `boardAiTick` önce satışı deniyordu ve uygulanamayan aylık deneme turu bitiriyordu. Düzeltme: adaylar sırayla (aylık → gerçek açık için alış → fazla satışı), turda en çok 2 uygulanabilirlik denemesi. Test B10. Etkisi: 100/9 kontrollü kolda teslim eden tohum 4/5 → 5/5. 500/16'da sonuç değişmedi (yapısal rota engeli, aşağıda).
2. **Masada zorunlu kargo kalıcı kilitti (`cef46ef2`)** — siyasi madde kaldırıldıktan sonra da Anlık seçenek geri gelmiyordu; MP SG / U senaryolarının FAIL kökü buydu. Artık `dealCargoEff` her çizimde yeniden hesaplanıyor.
3. **Eski kayıt (`41ca12a0`)** — p58 kaydındaki bekleyen anlık normal mal teklifi p59'da kabul edilebiliyordu (R1 delik). Artık gelen kutusu `sync` ve MP `dipSweep` bu teklifi gerekçeyle geçersiz yapıyor.
4. **Hızlı aylık ilan (`3625dca6`)** — görev §7'deki "20 enerji/ay alıyorum, 15 mineral/ay veriyorum" metninin tersini (satış) açıyordu. Artık alış ilanı açıyor; Chromium U5 ile doğrulandı.

**Açık riskler (çözülmedi):**

- **R-1 Doğal oyunda borsa hiç açılmıyor (p58'de de böyle).** AI `borsaKur` önermiyor: `agendaDesire` 0,25 < eşik 0,45. KAPI C'nin doğal yarısı bu yüzden ölçülemedi. Düzeltme Konsey AI davranışını değiştirir; bu ayrı bir faz kararıdır.
- **R-2 500 sistem / 16 AI'da borsa teslimi 0 (zorlanmış kolda bile).** Ortak limanlar uzak, izinli ve ikmalli hat yok, temas seyrek (p58 KAPI B ile aynı ağ sınırı). 500/23'te AI 23 ilan için toplam 184 Etki ücret ödedi; teklif verenlerin 17 denemesi "yeterli kapasiteli, açık ve izinli liman hattı yok" ile düştü. Ücret yanıyor, teslim yok. `boardAiFeasible` yalnız ilan sahibinin en yakın üç ortağına bakıyor; teklif verenin hattıyla uyuşmuyor.
- **R-3 AI enerji geliri.** Doğal kolda net enerji gelirinin bant dışına çıktığı 8 vakanın 7'si bandın altında (n = 3 plasebo). 500/23'te 180. ayda koloni, gemi ve teknoloji bandın altında. Tek tohum, dar bant; neden ölçülmedi.
- **R-4 AI aylık ve sabit fiyatlı ilan kullanmıyor.** 120 ayda AI'ların açtığı ilanların tamamı tek seferlik "?" ilanı. Aylık dal kodda var ama uygulanabilir hat bulamıyor. B1 tipi aylık sözleşme yalnız insan ilanıyla ve kontrollü testte görüldü.
- **R-5 p58'e geri dönüş güvenli ama ret değil.** Mal korunuyor; ilan defteri düşüyor; borsa sözleşmesi `waiting` durumunda takılı kalıyor (§7).
- **R-6 Ortalama ETA ölçülmedi.** Kampanya gözlemcisi sözleşmenin sıçrama ve varış gününü kaydetmiyor. Kontrollü testlerde varış 40 gün içinde.
- **R-7 Hızlı "300 Yiyecek · ?" ilanı, tek seferlik hat hacmi sınırını aşabilir.** Test dünyasında sınır 152 birim. Bu durumda ilan açılıyor ama teklifler "kapasite" gerekçesiyle düşüyor. Panel sınırı gösteriyor (`boardOnceCap`) ama miktarı otomatik düşürmüyor.
- **R-8 Eski paket adaptörü.** 34 eski Node paketi anlık mal fikstürüyle, yalnız test adaptörü ile çalışıyor (§8). Bu paketlerin R1'e göre yeniden yazılması ayrı bir iş.
- **R-9 MP eski FAIL'ler.** `MP8_SCEN=Z` Z7 / Z8 / Z11 / Z12 p59 ve p58 kökünde aynı (10 / 4). Regresyon değil; p48'den beri bayat beklenti ("(0/1 bilinen)").

## 13. NOT RUN

- Fiziksel Android cihaz, LAN, gerçek internet, canlı Render: NOT RUN (Chromium yatay telefon görünümleri yalnız masaüstü öykünmesi).
- Doğal kampanya 300 ay: koşulmadı (120 / 180 / 240 ay koşuldu).
- 500 / 16 doğal kampanya 23 ve 404 dışındaki tohumlar (11 / 42 / 123): koşulmadı (görev 5 tohum × iki boyut; 500/16'da 2 tohum).
- Ortalama ETA (kampanya): ölçülmedi (gözlemci kaydetmiyor).
- Eski Chromium paketleri `browser-mp3/4/5/6/61/74`, `browser-96h52/61/71/8/9`, `browser-mp-diplo5-sp`, `MP8_SCEN` A / B / C / R / N / I / J / W / K / L / S / F / E / D / G / P / M / X: bu fazda koşulmadı.
- `RELEASE-<faz>.json`, ZIP, sürüm yükseltmesi: kapılar geçmediği için yapılmadı (bilinçli).

## 14. Ham ölçüm yolları

Kanıt kökü `reports/codex/evidence/p59-borsa-ilan0/`:

- `node/` — tam Node konsolu (`konsol.log.gz`), paket sonuçları (`paketler.tar.gz`), ortam, adaptörsüz karşılaştırma (`eski-paket-adaptorsuz.json`), eşdeğerlik (`esdegerlik.log/json`); son tam koşu `node-son/`.
- `kampanya/` — `ozet.tsv/json` (doğal + kontrollü kollar), `bant-n59.tsv/json` (plasebo bandı), `ekonomi-n58-n59.tsv/json`, `p59-gozlem.json.gz` (42 koşunun ham gözlemi: n58 / n59 / pl58-6 / pl58-12 / f59 / f59b).
- `perf/` — ABBA ve A/A JSON + çıktı, kayıt üretim günlükleri.
- `mp8-BI/`, `mp8-TA/`, `mp8-kuyruk/` (O / T / TA / Z p58 karşılaştırmalı, SE / Q / TB / TR; ilk FAIL günlükleri dahil).
- `browser-sp/`, `browser-sp-p58/` (negatif kontrol), `tarayici/` (PWA).
- `geri-donus.json` (p58'e geri dönüş).

Araçlar: `research/p59-borsa-ilan0/{gozlem.js, kampanya.sh, ozet.cjs, ekonomi.cjs, bant.cjs, legacy-off.cjs, perf-kayit.cjs, geri-donus.cjs}`, `tools/p59-reviewed-gen.cjs`.
