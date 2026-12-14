# TEKNİK-KABUL.0 · Paket 7 — teknik kabul (15 madde) — sonuç

Görev belgesi: `claude/stars-teknik-kabul0-gorev` @ `47f68897ee0dc4a3f3238555d6eeba5e7a51862e` (`TEKNIK-KABUL0.md`).
K0 ürün tabanı: PR #118 `claude/stars-habitat-kultur-hazirlik0` @ `3bd8350303bc57a0d5ed582c89db3ce059de2f0d`.
Ürün dalı: `claude/stars-teknik-kabul0` (K0'dan; merge / rebase / force-push yok). Taslak PR hedefi #118 ürün dalı.

Kimlik: build `96h10p58m2` korunur, yayın / ZIP yok, manifest yalnız SHA (`python3 tools/verify-release.py` → "DOĞRULANDI: 19 dosya;
oyun build 96h10p58m2"). Save8 v8, MP paketi 4, protokol 1. Yeni kalıcı alan, yeni ağ komutu, yeni protokol yok. Main, Render, ücretli
iş, Paket 8: dokunulmadı.

Üç kavram ayrı tutuldu (görev §0): (i) aynı aday kesintisiz N ↔ yeniden yüklenen R / R2, (ii) saf değişiklikte K0 ↔ aday eşitliği,
(iii) kasıtlı kural / AI değişiminde K0 ↔ aday doğal farkı. (iii) tek başına desync ya da kayıt hatası sayılmadı.
"Doğal" = yeni oyun `setupGame`, oyuncu pasif, gerçek gün adımı. "Kontrollü" = fikstür / test. "Tarayıcı" = yerel Chromium
(+ yerel üretim relay + TLS vekili). Fiziksel Android, gerçek WAN / LAN, canlı Render: hepsi NOT RUN.

## 1. SHA'lar

| Ne | SHA |
|---|---|
| K0 (ürün tabanı, #118) | `3bd8350303bc57a0d5ed582c89db3ce059de2f0d` |
| Nihai aday (son çalışma zamanı değişikliği; son ölçümler bu ağaçta) | `04c298d0` |
| Önceki aday (C kampanyası ilk koşusu) | `b40a47d6` (A3 öncesi; RNG her ay nihai adayla aynı, §6) |
| Teslim | bu raporun commit'i (devirde ve PR'da) |

## 2. Commit zinciri

| Kapı | Commit | İçerik |
|---|---|---|
| A1 | `9735c059` | Tehdit sıçraması → `threatModsSync` (recalcMods); `fedRestoreAgenda` anahtar sırası korunur |
| B12/B11 | `daa6bdf9` | Sensör Dizisi yerel +3 (`SENSOR_ARRAY_BONUS`); aktif hiper röle hattı harita katmanı |
| Ara devir | `1bf7b501` | A1/A2 kanıtı, eski 42 N/R/R2, ara tam Node farkı |
| B Chromium | `e646c601` | `browser-teknik-kabul0-sp.cjs` (4 görünüm), HK SP B4 +3 menzile |
| A2 | `26da0de4` | RNG denetim testi, HK MP B12/B11 genişletmesi, C kampanya aracı |
| A3/A15 | `c6dc51ee` | MP matrisi kanıtı (host + 2, 100 / 500) |
| C9 | `a906c52d` | `aiGatePlan` koloni sahipliğini `p.owner`'dan okur (K0'da AI hiç kapı çifti başlatmıyordu) |
| C9b | `b40a47d6` | Tamamlayan kapı adayı inşaat sıralamasında Dyson'a yenilmez (aynı fayda terimi) |
| C kanıt | `752fb88b` | Doğal 100/9 + 500/16 kampanya kanıtı (b40a47d6) |
| A3 (kriz) | `04c298d0` | Kriz doğuşunda yeniden yükleme eşdeğerliği (ally / pact kapanışı, ortak tehdit → mods, kriz devleti türetilmiş ekonomisi) |
| D Node | `92a6f464` | Nihai aday tam Node kanıtı |
| Rapor | bu commit | Rapor, devir, CODEX-SON-RAPOR, perf / kampanya / tarayıcı kanıtı |

## 3. On beş madde — durum

Bu 15 madde 48 maddelik ana plana otomatik kapanış SAYILMAZ (§10).

| # | Madde | Durum | Ayrım ve kanıt |
|---|---|---|---|
| 1 | Save8 yeniden yükleme eşdeğerliği | PASS (kontrollü + doğal kayıt) · açık sınıf ayrı | Üç kök düzeltildi (A1 tehdit → mods, gündem sırası, A3 kriz doğuşu). 404/ulu/9 60 ay ve olgun ulu-404 12 ay N=R=R2 (K0'da ay 44 / ay 12 fark). Doğal nihai kayıtlar (500/123 ay 240, 500/404 ay 300, 100/9 × 3 ay 180) N=R=R2; 100/123'te kalan tek fark güç önbellek damgası (geçici, bitiş eşit). Eski 42: 37 eşit, 5 fark K0'da da var (sınıflandı). G.vis anlık görüntü sınıfı açık (iii gerektirir). |
| 2 | RNG denetimi / deterministik replay | PASS (kontrollü + doğal) | `teknik_kabul0_a2` 3/0; tüm N/R/R2 farklarında RNG eşit; gözlemci açık/kapalı Save8 + RNG eşit; A3 nihai ↔ önceki aday 6 doğal kampanyada 240/240 (+60/60) ay RNG eşit. |
| 3 | MP desync ve otoriter görünüm | PASS (tarayıcı, yerel relay) · saha NOT RUN | host + 2, 100/9 ve 500/16: HK / UA / CT / CTT / FH / FQ / DA / DB hepsi 0 kalan (§5). WAN / LAN / fiziksel NOT RUN. |
| 4 | Yoğun savaş ve ticaret performansı | ‹PERF-DURUM› | §7. |
| 5 | 100 / 500 uzun doğal oyunlar | PASS (doğal, 240 ay; 500/404 ve 500/123 300 ay) | 6 nihai + 6 K0 kampanyası; gözlemci açık/kapalı eşit; N/R/R2 nihai kayıtlarda. 100/11 K0 kolunda pasif oyuncu ay 235'te düştü (aday 240'ı tamamladı). |
| 6 | Özel materyal uzun denge | PASS (ölçüm; denge değiştirilmedi) | Yedi materyal yatak / tesis / stok / sahip / stratejik sözleşme tablosu; kanıtlanmış darboğaz yok. |
| 7 | Normal ticarette büyük hacim | KISMEN (doğal) | İkili AI–AI tavanı 16 (tasarım). Doğal açılan borsada en büyük 59, ≥20: 20 / 33, ≥50: 4 / 5 (ay 240 / 300), 100+ yok. Yanlış filtre bulunmadı; 100+ zorlanmadı. |
| 8 | AI terraform araştırma / kullanım | KISMEN (doğal) | t_terra1 500'de 13–15 / 16 AI, 100'de 4–6; başlatma 9–30; tamamlanan kademe var; m_gaia 0 (500/123 ay 300'de 2). Ana eleme "araştırma yok"; dar öncelik hatası bulunmadı. |
| 9 | AI kapı / röle doğal kullanımı | PASS (doğal + kontrollü) | C9 / C9b kanıtlı plan hataları düzeltildi; doğal kapı çifti ve gerçek kapı geçişi (100/123 79, 500/123 206, 500/404 900 geçiş / 24 ay). K0 hiçbir kampanyada kapı kurmadı. |
| 10 | Savunma hesabının gerçek savaş etkisi | KISMEN (doğal) | K0'da yapı savunmalı sistemlere 394 tur saldırı, hiçbiri fethedilmedi (eski formül 1200 / 4800 / 2100 vs 300). Nihai kampanyalarda yapı savunmalı doğal savaş turu yok; vahşi / tarafsız savunma var. |
| 11 | Hiper röle hatları haritada | PASS (kontrollü + tarayıcı) | `teknik_kabul0_b11` 5/0 (K0 0/5); Chromium 4 görünüm; HK MP B11 misafir. |
| 12 | Sensör Dizisi +3 (toplam 4) | PASS (kontrollü + tarayıcı + doğal) | `teknik_kabul0_b12` 5/0 (K0 0/5); dört görüş yolu + mp-core + aiSensorGain tek sabit; doğal sensör 20–46 (K0 8–23). |
| 13 | Android yatay / dokunmatik | PASS (Chromium emülasyonu) · fiziksel NOT RUN | 800×360 / 844×390 / 915×412 / 1280×720; `browser-mobile-hud0` K0'da da aynı FAIL. |
| 14 | Tekrarlanan otomasyon / ticaret uyarıları | KISMEN (doğal ölçüm) | Doğal 12 kampanyada ≤30 gün içinde aynı imzalı kart tekrarı 0–7, `say` tekrarı nihai adayda 0 (K0 100/11'de 8). Ürün değişikliği yok; ayrı yük / yeni oda senaryosu MP R / DB içinde. |
| 15 | Bağlantı kesilmesi / yeni oda | PASS (tarayıcı, yerel relay) · saha NOT RUN | R 5/0, N 9/0, DA 9/0, DB 9/0 (100/9 host + 2). |

## 4. A — deterministik kayıt (madde 1, 2)

**Araçlar.** `research/teknik-kabul0/nrr.cjs` (N / R / R2; yarım gün adımı, belirli aralıkta serialize → yeni VM deserialize, ilk farkta
alan yolları), `yukleme-kimlik.cjs` (her yarım günde yükle → kaydet kimliği), `a1/*.cjs` (tur dönüş, atıf).

**A1 (9735c059).** Kök 1: tehdit puanı `recalcMods` girdisi (`threatMods`); kriz sonu çözülme, gerekçesiz savaş, eşik altı erime puanı
değiştirip mods'u yenilemiyordu. Kayıt arada alınınca yükleme taze mods kurar (`loadKeepModsMatch` toleransı aşılır) → N≠R (olgun
404/ulu ay 12, #117 404/ulu/9 ay 44). Düzeltme `threatModsSync`. Kök 2: `fedRestoreAgenda` gündem kaydını sabit anahtar sırasıyla
yeniden kuruyordu (değer aynı, bayt farklı) → kayıt sırası korunur. Test `teknik_kabul0_a1` 5/0, K0 1/4.

**A3 (04c298d0).** Doğal nihai kampanya 100/9 tohum 123 kayıt ay 180 → yarım gün 240 (gün 5520) N≠R; aynı kayıt K0 kökünde aynı fark.
`crisisTick` → `spawnCrisisWave` → `ensureCrisisEmpire` ay başında kriz devletini doğurur:
1. Yükleme `normalizeDiplomaticBindings` canlı her savaş çiftinde `endTreatiesForWar` çalıştırır (ally / pact = false); doğuş yazmıyordu.
2. "Ortak tehdit" fraksiyon +14 economyTick'ten sonra gelir; mods bir ay bayat (A1 sınıfı), devlet 6'da tolerans aşıldı.
3. Kriz devletinin türetilmiş ekonomisi (savaşlı mods, gelir, lüks, araştırma kaydı) yalnız yüklemede kuruluyordu.
Düzeltme üçünü de yapar, RNG çekmez. Test `teknik_kabul0_a3` aday 4/0, b40a47d6 2/2, K0 1/3. Doğal etki: 6 kampanyada nihai ↔ b40a47d6
Save8 ilk farkı kriz ayında (167 / 178 / 184), RNG her ay eşit (240/240, 500'lerde ay 241–300 de 60/60) — hiçbir AI kararı değişmedi;
yalnız kaydedilen durum yüklemeyle tutarlı (`C/kampanya/a3-rng-esitlik.txt`).

**Nihai N/R/R2** (360 yarım gün, 120'de bir yükleme; `A/son/`): 500/123 ay 240, 500/404 ay 300, 100/11 ve 100/404 ay 180: R = R2 = N.
100/123 ay 180: A3 ile ilk fark yarım gün 250, yalnız devlet 6 `_powAt/_pressAt/_powC/_press` (güç / baskı önbellek damgası), RNG eşit,
bitişte N = R = R2. Kök: R'de kaydedilmeyen keşif önbelleği yeniden kurulduğundan `explorationContext → … → borderPressure → totalPower`
aynı yarım günde çağrılır, N'de önbellekten döner. Geçici damga; durum ayrışması değil, düzeltilmedi.

**Eski 42** (`A/k0-0*.jsonl`, `a1-all.jsonl`): K0 ve aday 37/42 N=R=R2; 5 fark ikisinde de (RNG eşit): p45-100-9-11-m4 haber, beta-scale0
200-16-m30 gelen kutusu AI pakt teklifi, 3 misafir ayna kaydı (otoriter değil, `mpVisible` yüklemede tutulmaz).

**Açık sınıf.** G.vis ay başı anlık görüntüsü: yükleme `updateVision(false)` ile şimdiki durumdan kurar; ay ortasında N ↔ R farkı
üretebilir (Commerce.identifiedPort, haber görünürlüğü). Onarım her günlük tikte görünüm tazeleme ister → oyuncu haberi / liman tanıma
zamanlaması değişir (iii); bu pakette uygulanmadı.

**RNG (madde 2).** `teknik_kabul0_a2` 3/0 (aday ve K0): gözlemci RNG çekmez, `serialize` / MP ayna üretimi RNG'yi ilerletmez,
yükleme RNG durumunu birebir kurar. Kampanya gözlemcisi açık / kapalı (pilot 404/ulu/9 24 ay, `gecis-f100-123-obs0`) Save8 + RNG eşit.

## 5. MP (madde 3, 15) — yerel üretim relay + TLS vekili, host + 2 bağımsız Chromium

Aday `e646c601` (B12/B11 sonrası; `A/mp/matris.txt`): HK 100 10/0, HK 500 10/0, UA 100 14/0, UA 500 14/0, CT 7/0, CTT 100 9/0,
CTT 500 9/0, FH 16/0, FQ 5/0, R 5/0, N 9/0, DA 9/0, DB 9/0. K0'da HK 9/1 (HK-B11 röle hattı yok = beklenen negatif).
‹MP-SON›

Misafirin kendi yetkili aynası host'un o misafire son aynasıyla rev + kanonik SHA-256 ile karşılaştırıldı; host tam Save8 ile aynı hash
beklenmedi (sis / gizli bilgi). Gerçek WAN / LAN, fiziksel telefon, canlı Render: NOT RUN.

## 6. C — doğal uzun kampanyalar (madde 5–10, 14)

Araç `research/teknik-kabul0/kampanya.cjs` (gözlemci salt okur; `OBS=0` sarmalayıcısız), tablo `kampanya-tablo.cjs`. Kanıt
`C/kampanya/` (`h*` = nihai 04c298d0, `f*/g*` = b40a47d6, `k*` = K0; `tablo-son-100.md`, `tablo-son-500.md`).

K0 ↔ nihai ilk Save8 farkı (iii; B12 sensör +3, A1, C9/C9b): 100/9 ay 57 / 67 / 55, 500/16 ay 100 / 65 / 20 (tohum 11 / 404 / 123).

| Kol (ay) | Koloni | Gemi | Savaş | Röle | Kapı | Sensör | t_terra1 AI | Terra başlatma | Normal sözl. en büyük |
|---|---|---|---|---|---|---|---|---|---|
| nihai 100/11 (240) | 56 | 787 | 1 | 5 | 0 | 20 | 5 | 4 | 16 |
| K0 100/11 (235, oyuncu düştü) | 56 | 577 | 2 | 1 | 0 | 13 | 5 | 5 | 16 |
| nihai 100/404 (240) | 63 | 650 | 0 | 4 | 0 | 11 | 4 | 10 | 16 |
| K0 100/404 (240) | 69 | 715 | 0 | 2 | 0 | 8 | 6 | 2 | 16 |
| nihai 100/123 (240) | 63 | 787 | 0 | 1 | 2 | 25 | 6 | 8 | 16 |
| K0 100/123 (240) | 64 | 728 | 2 | 1 | 0 | 16 | 7 | 12 | 16 |
| nihai 500/11 (240) | 239 | 1739 | 7 | 3 | 0 | 20 | 13 | 9 | 16 |
| K0 500/11 (240) | 278 | 1577 | 4 | 3 | 0 | 10 | 12 | 7 | 16 |
| nihai 500/404 (240 → 300) | 296 → 362 | 1707 → 1982 | 2 → 3 | 3 → 4 | 0 → 5 | 29 → 46 | 15 | 30 (300) | 16 |
| K0 500/404 (240) | 230 | 1521 | 3 | 1 | 0 | 23 | 14 | 8 | 16 |
| nihai 500/123 (240 → 300) | 231 → 374 | 1486 → 1612 | 0 → 7 | 9 → 13 | 3 → 6 | 24 → 34 | 15 | 25 (300) | 59 (borsa) |
| K0 500/123 (240) | 246 | 1601 | 2 | 4 | 0 | 11 | 10 | 24 | 16 |

**5 — genel.** Ölü AI 0 (nihai), canlı AI 9–17; enerji ana fren korunur (eksi enerji devleti 0–1); kriz her kampanyada 167–184. aylarda
başlar ve 194–207. aylarda biter. İflas / kalıcı durgunluk yok; gelir enerji 60 aydan 240'a 6–40 kat büyür.

**6 — özel materyal.** 500: her materyal 11 yatak (Nötroniyum 9), 100: 2. Son noktada orbital tesis 2–9, koloni tesisi Nulllit'te 4–7;
stok ve sahip dağılımı tabloda. Stratejik sözleşme bacağı nihai 500: 10 / 48 / 177 (K0 2 / 15 / 13). Bedel / verim / bakım değişmedi,
darboğaz kanıtı yok.

**7 — büyük hacim.** Normal ikili AI–AI sözleşmesi tavanı `commerce.js aiTerms Math.min(16, …)` (tasarım tavanı); 100/9 ve 500/11, 500/404
en büyük 16. Doğal açılan borsada (500/123): sözleşme bacağı en büyük 59, ≥20: 20 (ay 240) / 33 (ay 300), ≥50: 4 / 5, ≥100: 0; konvoy
≥20: 36 / 52. Hepsi borsa AI–AI, tam teslim zinciri (yüklendi / teslim / kayıp kaydı). Yanlış filtre / yuvarlama bulunmadı; 100+ zorlanmadı.

**8 — terraform.** t_terra1 araştıran AI: 500'de 13–15, 100'de 4–6; başlatma 500'de 9–30, 100'de 4–10; tamamlanan kademe (seviye / iş)
var. m_gaia 0 (500/123 ay 300'de 2). Eleme nedenlerinin büyüğü "araştırma yok"; kalan "uygun koloni yok", "savaş", "iş sürüyor".
Dar öncelik hatası bulunmadı → KISMEN (Gaia doğal kullanımı yok).

**9 — kapı / röle.** C9: `aiGatePlan` sahipliği `p.col.e` ile okuyordu (koloni nesnesinde `e` yok) → uzak uç hep boş, K0'da AI hiç kapı
çifti başlatmadı (aiGatePlan "evet" 0). C9b: tek kalan kapının tamamlayan çifti `aiConstructionCandidate0` sıralamasında Dyson'a yeniliyordu
(500/123 doğal kanıt). Eşik / bedel değişmedi. Nihai: aiGatePlan "evet" 205–3293, kapı 100/123'te 2, 500/404'te 5, 500/123'te 6 (ay 300),
ay 300'de 500/404 2 çift + 1 tek + 1 inşada, 500/123 3 çift. Gerçek kapı geçişi (relayLegBonus `gate=true` sarmalayıcısı, 24 ay):
100/123 79, 500/123 206, 500/404 900. Röle nihai 1–13 (K0 1–4). Kontrollü: `teknik_kabul0_c9` 6/0 (C9b öncesi 5/1, K0 2/4),
`c9/c9b-kontrollu-*.json`.

**10 — savunma.** K0 500 ay 180 → 240 (`sv/`): yapı savunmalı sistem 217 (Nötroniyum) 394 tur saldırı aldı, düşmedi; eski kimlik çarpanı
formülü 1200 / 4800 / 2100 puan verecekti, yeni 300. Nihai kampanya pencerelerinde yapı savunmalı doğal tur yok; savunmalı turların hepsi
vahşi / tarafsız savunma. Doğal kimlik bağımsızlığı kanıtlı, fetih etkisi gözlenemedi → KISMEN.

**14 — uyarılar.** ≤30 gün aynı imzalı not tekrarı nihai 1–6, K0 0–7; `say` tekrarı nihai 0, K0 100/11'de 8. Tür dağılımı tabloda.

## 7. B4 — performans

‹PERF›

## 8. B — harita / sensör / Android (madde 11, 12, 13)

**B12 (daa6bdf9).** `SENSOR_ARRAY_BONUS=3`: teknolojisiz toplam 4 hiperhat (1 + 3 + mods.sensor); `updateVision`, `nativeSensorVision`,
`explorationContext`, `humanVisionContext` yolu, mp-core `actorVision` ve `aiSensorGain` aynı sabit. Kapsamalar birleşir, zincirlenmez.
Test `teknik_kabul0_b12` 5/0 (K0 0/5); HK SP B4 32/0 (K0 28/4); HK MP B4 misafir.

**B11 (daa6bdf9).** `map.js relayLegList / drawRelayLegs`: yalnız oyuncunun bildiği / yetkili, iki uçlu ve `relayLegBonus>0` doğrudan hat
turkuaz kesik çizgi; sistem / gün / `_structAt` damgalı önbellek (kare başına G.sys × G.sys yok); KATMANLAR "Röle hatları"
(`stars:relayLinks`, yalnız görünüm, misafir VIEW). Save8 / RNG değişmez. Test `teknik_kabul0_b11` 5/0 (K0 0/5);
`browser-teknik-kabul0-sp.cjs` 4/0 (K0 0/4), ekran görüntüleri `B/chromium/role-*.png`.

**B13.** Chromium 800×360 / 844×390 / 915×412 / 1280×720: TK SP 4/0, HK SP 32/0, cikarim-terraform0-sp 16/0, fed-harita-ticaret-ux0 48/0,
ozel-materyal 12/0, bgreturn-galaxy0 14/0, event-hud-konum0 / filo-hizli-secim0 / galaktik-borsa-v2 / 96h10 çıkış 0.
`browser-mobile-hud0` FAIL ("çakışan olay kartı geçici bildirimlerin üzerinde") K0'da da aynı → bu paketten bağımsız.
‹B13-SON›
Fiziksel Android NOT RUN. Gerçek kullanıcı kontrol listesi devirde.

## 9. Tam Node (nihai 04c298d0 ↔ K0)

`node tests/run-all.js` (STARS_TEST_WORKERS=2, nihai ağaç ayrı worktree): **320 paket / 7325 geçen / 56 kalan**; K0 314 / 7296 / 57.
Paket bazında fark yalnız: `faz96h10_army_safety` 8/3 → 9/2 (iyileşme) ve 6 yeni paket (`teknik_kabul0_a1/a2/a3/b11/b12/c9`, hepsi
0 kalan). Kalan 56'nın hepsi K0'da aynı sayılarla FAIL (eski tarihsel koruma / ortam; `node/k0-3bd83503-paket-sayim.txt`,
`node/son-k0-fark.txt`). Tam koşunun yeniden yazdığı test çıktıları geri alındı.

## 10. 48 maddelik ana plan — madde bazında yeniden sayım

‹PLAN›

## 11. Açıklar

‹ACIK›
