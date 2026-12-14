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
| 3 | MP desync ve otoriter görünüm | PASS (tarayıcı, yerel relay) · saha NOT RUN | host + 2, 100/9 ve 500/16: HK / UA / CT / CTT / FH / FQ / DA / DB hepsi 0 kalan, nihai adayda yeniden koşuldu (§5). WAN / LAN / fiziksel NOT RUN. |
| 4 | Yoğun savaş ve ticaret performansı | KISMEN (Node ABBA + yerel Chromium) · cihaz NOT RUN | Sürekli durumda K0'a göre tekrarlanabilir >%5 p95 yok (ardışık aylar, nihai kural kayıtları, host + 2 yayın 480 / kol, kare, bellek). Eski kural kaydının ilk ayı tek seferlik +%9–13 p95 (sensör +3 birikmiş anlaşmaları açar, iii). #114 +%15 yayın açığı yeniden üretildi (+%23) ve C36 rota hesabına atfedildi (§7). |
| 5 | 100 / 500 uzun doğal oyunlar | PASS (doğal, 240 ay; 500/404 ve 500/123 300 ay) | 6 nihai + 6 K0 kampanyası; gözlemci açık/kapalı eşit (pilot + nihai 04c298d0 404/ulu/9 12 ay her ay Save8 + RNG, `C/gozlemci-son/`); N/R/R2 nihai kayıtlarda. 100/11 K0 kolunda pasif oyuncu ay 235'te düştü (aday 240'ı tamamladı). |
| 6 | Özel materyal uzun denge | PASS (ölçüm; denge değiştirilmedi) | Yedi materyal yatak / tesis / stok / sahip / stratejik sözleşme tablosu; kanıtlanmış darboğaz yok. |
| 7 | Normal ticarette büyük hacim | KISMEN (doğal) | İkili AI–AI tavanı 16 (tasarım). Doğal açılan borsada en büyük 59, ≥20: 20 / 33, ≥50: 4 / 5 (ay 240 / 300), 100+ yok. Yanlış filtre bulunmadı; 100+ zorlanmadı. |
| 8 | AI terraform araştırma / kullanım | KISMEN (doğal) | t_terra1 500'de 13–15 / 16 AI, 100'de 4–6; başlatma 9–30; tamamlanan kademe var; m_gaia 0 (500/123 ay 300'de 2). Ana eleme "araştırma yok"; dar öncelik hatası bulunmadı. |
| 9 | AI kapı / röle doğal kullanımı | PASS (doğal + kontrollü) | C9 / C9b kanıtlı plan hataları düzeltildi; doğal kapı çifti ve gerçek kapı geçişi (100/123 79, 500/123 206, 500/404 900 geçiş / 24 ay). K0 hiçbir kampanyada kapı kurmadı. |
| 10 | Savunma hesabının gerçek savaş etkisi | KISMEN (doğal) | K0'da yapı savunmalı sistemlere 394 tur saldırı, hiçbiri fethedilmedi (eski formül 1200 / 4800 / 2100 vs 300). Nihai kampanyalarda yapı savunmalı doğal savaş turu yok; vahşi / tarafsız savunma var. |
| 11 | Hiper röle hatları haritada | PASS (kontrollü + tarayıcı) | `teknik_kabul0_b11` 5/0 (K0 0/5); Chromium 4 görünüm; HK MP B11 misafir. |
| 12 | Sensör Dizisi +3 (toplam 4) | PASS (kontrollü + tarayıcı + doğal) | `teknik_kabul0_b12` 5/0 (K0 0/5); dört görüş yolu + mp-core + aiSensorGain tek sabit; doğal sensör 20–46 (K0 8–23). |
| 13 | Android yatay / dokunmatik | PASS (Chromium emülasyonu) · fiziksel NOT RUN | 800×360 / 844×390 / 915×412 / 1280×720; `browser-mobile-hud0` K0'da da aynı FAIL. |
| 14 | Tekrarlanan otomasyon / ticaret uyarıları | KISMEN (doğal ölçüm) | Doğal 12 kampanyada ≤30 gün içinde aynı imzalı kart tekrarı 0–7, `say` tekrarı nihai adayda 0 (K0 100/11'de 8). Ürün değişikliği yok; ayrı yük / yeni oda senaryosu MP R / DB içinde. |
| 15 | Bağlantı kesilmesi / yeni oda | PASS (tarayıcı, yerel relay) · saha NOT RUN | R 5/0, N 9/0, DA 9/0, DB 9/0 (100/9 host + 2; aday ve nihai adayda). |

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
yükleme RNG durumunu birebir kurar. Kampanya gözlemcisi açık / kapalı (pilot 404/ulu/9 24 ay, `gecis-f100-123-obs0`; nihai aday 404/ulu/9 12 ay, `C/gozlemci-son/`) Save8 + RNG her ay eşit.

## 5. MP (madde 3, 15) — yerel üretim relay + TLS vekili, host + 2 bağımsız Chromium

Aday `e646c601` (B12/B11 sonrası; `A/mp/matris.txt`): HK 100 10/0, HK 500 10/0, UA 100 14/0, UA 500 14/0, CT 7/0, CTT 100 9/0,
CTT 500 9/0, FH 16/0, FQ 5/0, R 5/0, N 9/0, DA 9/0, DB 9/0. K0'da HK 9/1 (HK-B11 röle hattı yok = beklenen negatif).
**Nihai aday `04c298d0` yeniden koşu** (aynı çatı, seri; `son-tarayici/son.txt`): HK 100 10/0, HK 500 10/0, UA 100 14/0, UA 500 14/0,
CT 7/0, CTT 100 9/0, CTT 500 9/0, FH 16/0, FQ 5/0, R 5/0, N 9/0, DA 9/0, DB 9/0 — 13 senaryo, 0 kalan. Hepsi yerel üretim relay +
TLS vekili + oyuncu başına kesilebilir hat; tarayıcı kabulüdür, saha değildir.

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

Kanıt `B/perf/` (ham JSON / günlük / betikler; ilk koşular `B/perf/ilk/`). K0 = `3bd83503`, nihai = `04c298d0` sabit worktree; aynı Node
süreci (v22), aynı kayıt, ABBA / BAAB, ayrıca A/A (K0 ↔ K0). Yüzde = (aday − K0) / K0.

**7.1 Ay süresi — tek ilk ay (`research/ticaret-teslim-degeri0/perf-abba.cjs`).**

| Kayıt | N | p50 | p95 | ort. | A/A p95 | Not |
|---|---|---|---|---|---|---|
| olgun #118 kaydı candC ulu/11 (100/9), 1. koşu | 16 | +25,3 | +13,5 | +19,6 | −7,8 | eski kural kaydı |
| aynı, tekrar | 16 | +18,2 | +9,1 | +17,5 | −4,5 | `aiOpportunityTick` 10,2 → 131 ms |
| nihai kural kaydı h100-11 ay 180 | 16 | +2,1 | +2,4 | +2,6 | — | opp +0,8 ms |
| olgun #118 kaydı candC s500/404 (500/16) | 8 | +6,2 | +6,5 | +5,3 | +4,9 | opp +1,2 ms |
| nihai kural kaydı h500-404 ay 240 | 8 | +2,0 | −0,2 | +0,4 | — | |

Save8 / RNG: A/A kollarında kayıt SHA'sı eşit; K0 ↔ nihai farklı (iii: sensör +3, A1, C9 kural farkı).

**Atıf (tek ilk ay).** Ara kökler (`9735c059` A1, `e646c601` B12/B11, `a906c52d` C9, `b40a47d6` C9b, nihai) üzerinde `aiOpportunityTick`
ölçümü: A1'de 10 ms, B12'den (`daa6bdf9`) itibaren 125–135 ms. CPU profili: ilk ay `aiStrategicTrade → aiNegotiate → executeDeal`
(dealTxBegin / txCaptureGraph, EconomyLedger.observe, freightPlan / rota). Altı ardışık ay: yalnız 1. ay farklı (143 ↔ 18 ms),
2–6. aylar benzer ve anlaşma sayısı benzer. Yorum: #118 kuralıyla kaydedilmiş dünyada +3 görüş açılınca birikmiş stratejik
anlaşmalar ilk ayda bir kez imzalanır. Kasıtlı kural değişiminin (iii) tek seferlik sonucu; nihai kural kayıtlarında yok.

**7.2 Ardışık aylar (`research/teknik-kabul0/perf-pencere.cjs`, yeni araç).** Aynı kayıttan W ardışık ay, ABBA.

| Kayıt | W × N | pencere p50 / p95 / ort. | ay p95 | ilk ay hariç p50 / p95 / ort. | A/A pencere p95 / ay p95 / kalan p95 |
|---|---|---|---|---|---|
| candC ulu/11 | 6 × 8 | +3,1 / +3,7 / +4,7 | +7,6 | −0,2 / +7,7 / +2,4 | +7,1 / +12,9 / +15,1 |
| candC s500/404 | 4 × 6 | −0,6 / +2,1 / +0,4 | +2,2 | ort. −0,5 | — |

100/9 penceresinde ay ve kalan-ay p95 farkları A/A bandının (aynı kod +%12,9 / +%15,1) içinde.

**7.3 MP host yayını (host + 2 uzak insan, 16 blok × 30 = 480 yayın / kol, her yayında +1 gün, 4 borsa ilanı + teklif;
`evidence/fed-harita-ticaret-ux0/SON/perf/publish-abba.cjs`).**

| Karşılaştırma | Boyut | K0 p50 / p95 ms | Aday p50 / p95 ms | p95 oranı | içerde A/A |
|---|---|---|---|---|---|
| K0 → nihai, 1 | 100/9 | 4,071 / 5,588 | 4,243 / 6,091 | 1,090 | 0,946 |
| K0 → nihai, 2 | 100/9 | 4,055 / 5,402 | 4,164 / 5,650 | 1,046 | 0,979 |
| K0 → nihai, 3 | 100/9 | 4,195 / 5,726 | 4,371 / 6,069 | 1,060 | 0,974 |
| yer değişik: nihai → K0, 1 | 100/9 | 5,453 (nihai) | 5,454 (K0) | 1,000 | 1,020 |
| yer değişik: nihai → K0, 2 | 100/9 | 4,855 (nihai) | 5,130 (K0) | 1,057 | 0,986 |
| K0 → K0 (A/A) | 100/9 | 4,026 / 5,231 | 4,075 / 5,291 | 1,011 | 0,960 |
| K0 → nihai | 500/16 | 9,609 / 12,777 | 9,735 / 13,165 | 1,030 | 0,942 |
| K0 → K0 (A/A) | 500/16 | 9,420 / 12,104 | 9,414 / 12,247 | 1,012 | 0,976 |

İş eşitliği (`research/teknik-kabul0/publish-esit.cjs`): aynı kurulumda K0 ve nihai her yayında bayt bayt aynı çerçeveleri gönderir
(100/9 61 yayın 47.334 karakter, 500/16 31 yayın 72.238 karakter, ilk fark yok) → ayna boyutu değişmedi; yayın yolunda çalışan kod
farkı yok (sensör dizisi yokken `actorVision` eski BFS'i yürütür). 100/9'daki +%4,6…+%9 yuva etkisidir: kökler yer değiştirince K0
yavaş çıkar (+%0 / +%5,7). Yuva sapması s ve gerçek fark d için ortalama (d + s) = +%6,5, (−d + s) = +%2,9 → d ≈ +%1,8, s ≈ +%4,7.
Sonuç: yayında tekrarlanabilir >%5 p95 gerileme yok.

**#114 +%15 yayın açığı — kendi tabanında yeniden üretim ve atıf (500/16, aynı araç).**

| Karşılaştırma | p95 ms | oran | A/A |
|---|---|---|---|
| #113 `f5bf7200` → #114 `593aae53` | 10,454 → 12,898 | **1,234** | 0,984 |
| #113 → #114, C36 rota kapalı (`deney-114x-rota-kapali.diff`, tek satır) | 10,492 → 11,100 | 1,058 | 0,919 |
| #114 rota kapalı → #114 | 10,400 → 12,259 | **1,179** | 0,986 |
| #113 → K0 #118 | 9,763 → 12,212 | 1,251 | 0,913 |
| #113 → nihai | 10,380 → 12,408 | 1,195 | 0,922 |

#114 farkı yeniden üretildi (+%23, raporlanan +%15'ten büyük) ve tamamen C36 `boardRoutes` hesabına ait: rota kapalı #114 #113'ten
A/A bandı içinde ayrılır (çıktı da #113 ile bayt eşit), rotayı açmak tek başına +%17,9. Maliyet #118'e kadar taşınır; bu paket ona bir
şey eklemedi (#113 → nihai 1,195). Deney kökü yalnız ölçüm içindir, ürüne uygulanmadı.

**7.4 Gerçek Chromium kare süresi (`research/perf1/scripts/browser-frames.cjs`, yazılım çizimi, 1280×720; GPU / fiziksel Android
DEĞİL).** 

Aynı nihai kural kaydı (h500-404 ay 240, h100-11 ay 180) K0 ve nihai kökte, ABBA (2 + 2 koşu / kayıt, 8 sn × 5 kol; değerler iki
koşunun ortalaması; çizim en kötü = en büyük). Ham JSON `B/perf/kare/`, tablo aracı `kare/tablo.cjs`.

| Kayıt | Kol | FPS K0 / nihai | rAF p95 ms | >50 ms kare | çizim p95 ms | çizim en kötü ms | ilerleyen gün | hata |
|---|---|---|---|---|---|---|---|---|
| h500-404-240 | hız 0 · uzak | 59.9 / 59.95 | 16.7 / 16.75 | 0 / 0 | 1.6 / 1.6 | 7 / 6.1 | 0 / 0 | 0 |
| h500-404-240 | hız 0 · paylaşım · uzak | 59.9 / 59.85 | 16.8 / 16.7 | 0 / 0 | 3.25 / 3.65 | 6.4 / 9.3 | 0 / 0 | 0 |
| h500-404-240 | hız 0 · paylaşım · yakın | 59.9 / 59.9 | 16.75 / 16.75 | 0 / 0 | 2.65 / 2.7 | 6.1 / 6.8 | 0 / 0 | 0 |
| h500-404-240 | hız 4 · uzak | 25.7 / 26.2 | 33.3 / 25.05 | 1 / 1 | 2.4 / 2.7 | 6.7 / 7.3 | 37 / 37.5 | 0 |
| h500-404-240 | hız 4 · paylaşım · uzak | 24.25 / 23.35 | 33.35 / 33.35 | 1.5 / 1 | 4.6 / 5.55 | 24 / 24.7 | 35.6 / 35.1 | 0 |
| h100-11-180 | hız 0 · uzak | 59.9 / 59.9 | 16.8 / 16.75 | 0 / 0 | 1.55 / 1.4 | 5.9 / 5.2 | 0 / 0 | 0 |
| h100-11-180 | hız 0 · paylaşım · uzak | 59.9 / 59.9 | 16.7 / 16.8 | 0 / 0 | 2.7 / 2.65 | 10.3 / 10.8 | 0 / 0 | 0 |
| h100-11-180 | hız 0 · paylaşım · yakın | 59.9 / 59.95 | 16.75 / 16.7 | 0 / 0 | 1.5 / 1.6 | 3.4 / 4 | 0 / 0 | 0 |
| h100-11-180 | hız 4 · uzak | 58.05 / 58.1 | 16.7 / 16.7 | 1 / 1 | 1.7 / 1.7 | 10.3 / 8.3 | 14.5 / 14.7 | 0 |
| h100-11-180 | hız 4 · paylaşım · uzak | 57.95 / 58.2 | 16.7 / 16.75 | 1 / 1 | 3.2 / 3 | 11.1 / 13.1 | 14.5 / 14.4 | 0 |

rAF p95 ve >50 ms kare sayısı K0 ile aynı (60 Hz kolları 16,7 ms; 500 sistem hız 4 her iki kökte yazılım çiziminde ~25 FPS). Çizim p95 500
sistem paylaşımlı kollarda 3,25 → 3,65 / 4,6 → 5,55 ms: aynı kayıtta nihai kökte görünür sistem 389 → 413 (sensör +3, iii) —
çizilen nesne artışı; kare bütçesinin (16,7 ms) çok altında, kare süresine yansımıyor. 100 sistemde çizim farkı yok.


**7.5 Bellek (`research/teknik-kabul0/bellek.cjs`, ayrı süreç, `--expose-gc`).** h500-404 ay 240 kaydı 12 ay doğal ilerleme, her ay
gc sonrası V8 yığını (MB): K0 25,4 → 30,3 → … → 32,6 → 42,6; nihai 25,4 → 29,0 → … → 32,6 → 42,5 (12. ay sıçraması iki kökte de).
RNG durumu 12 ay sonunda iki kökte eşit. Birikim farkı yok (`B/perf/bellek/`). Misafir tarayıcı / host sekmesi uzun oturum belleği
ayrıca ölçülmedi.

**Karar (madde 4): KISMEN.** Sürekli durumda (ardışık aylar, nihai kural kayıtları, host yayını, kare) K0'a göre tekrarlanabilir
>%5 p95 gerileme yok; #116'nın kapattığı #115 CPU gerilemesi geri gelmedi (nihai kayıtta `aiOpportunityTick` +0,8 ms). KISMEN nedenleri:
eski kural kaydının ilk ayı tek seferlik +%9–13 p95 (iii), gerçek host donanımı / fiziksel Android / GPU çizimi ölçülmedi.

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
Nihai aday `04c298d0` yeniden koşu: `browser-teknik-kabul0-sp.cjs` 4/0, `browser-habitat-kultur-hazirlik0-sp.cjs` 32/0
(`son-tarayici/`).
Fiziksel Android NOT RUN. Gerçek kullanıcı kontrol listesi devirde.

## 9. Tam Node (nihai 04c298d0 ↔ K0)

`node tests/run-all.js` (STARS_TEST_WORKERS=2, nihai ağaç ayrı worktree): **320 paket / 7325 geçen / 56 kalan**; K0 314 / 7296 / 57.
Paket bazında fark yalnız: `faz96h10_army_safety` 8/3 → 9/2 (iyileşme) ve 6 yeni paket (`teknik_kabul0_a1/a2/a3/b11/b12/c9`, hepsi
0 kalan). Kalan 56'nın hepsi K0'da aynı sayılarla FAIL (eski tarihsel koruma / ortam; `node/k0-3bd83503-paket-sayim.txt`,
`node/son-k0-fark.txt`). Tam koşunun yeniden yazdığı test çıktıları geri alındı.

## 10. 48 maddelik ana plan — madde bazında yeniden sayım

Kaynak: plan `EVENT-HUD-KONUM0.md` @ `643aa82d` (paket → eski madde eşlemesi), #113–#118 sonuç raporları. Resmî #118 sayımı:
**35 PASS / 5 koşullu (19, 20, 36, 39, 40) / 8 açık (21–23, 41–45)**. Planlama incelemesinin önerisi 38 / 5 / 5 (21–23 hazırlık kabulü).
Bu paketin 15 maddesi plana kapanış SAYILMADI; aşağıdaki her değişiklik ayrı kanıtla. Gerçek kültür bağlantısı (Paket 9), fiziksel
Android, WAN / LAN ve canlı Render hiçbir maddede PASS sayılmadı.

| Eski madde | #118 durumu | Yeni durum | Gerekçe (kanıt) |
|---|---|---|---|
| 21 Habitat genel erişimden çıkarma | açık | **PASS (hazırlık)** | #118 D7: `habitatAccess` bugün kapalı, genel inşa / AI / MP yolu tek kapıdan reddeder; Node + MP kabulü (`HABITAT-KULTUR-HAZIRLIK0-SONUC.md` §6). Bu pakette yeniden: tam Node'da `habitat_kultur_hazirlik0_*` 0 kalan, HK SP 32/0, HK MP 10/0 (100 ve 500). |
| 22 İnşaat kültürü kapısı hazırlığı | açık | **PASS (hazırlık)** · kültür bağlantısı NOT RUN | #118 D8: kültür adaptörü kapısı (yeni yetki uydurulmadı). Gerçek İnşaat kültürü yok → bağlantı Paket 9, NOT RUN. |
| 23 Eski habitat + Aether koruma | açık | **PASS (hazırlık)** | #118 D9: eski Save8 habitatları ve araştırması korunur, Aether çıkarım alternatifi; eski habitat fikstürü N/R/R2. |
| 19 AI kapı / röle doğal kullanımı | koşullu | **PASS (doğal)** | Bu paket C9 / C9b kanıtlı plan hataları (K0'da AI hiç kapı çifti başlatmıyordu). Nihai doğal: kapı 100/123'te 2, 500/404'te 5, 500/123'te 6 (ay 300); gerçek kapı geçişi 79 / 206 / 900 (24 ay); röle 1–13. Sınır: 100/11, 100/404, 500/11 kampanyalarında kapı yok (koşul oluşmadı); eşik / bedel değişmedi. |
| 20 Gerçek etki / örtüşme / sahiplik | koşullu | koşullu | #117 C16 fetihte yapı sahipliği, #118 savunma kimlik çarpanı kontrollü kanıtlı. Bu paket madde 10: yapı savunmalı sistemin doğal fethi gözlenmedi (nihai kampanyalarda yapı savunmalı doğal tur yok). |
| 36 MP rota / ETA | koşullu | koşullu | İşlev PASS. Yayın maliyeti atfedildi (§7.3): #114'ün 500/16 +%15 p95 farkı yeniden üretildi (+%23,4) ve tamamen C36 `boardRoutes` hesabına ait (rota kapalı #114: +%5,8 ≈ A/A; rota açma +%17,9). Bu paket ek yayın maliyeti getirmedi (çıktı bayt eşit), ama #114 maliyeti duruyor (en kötü senaryo her yayında +1 gün). |
| 39 Ticaret bildirimi | koşullu | koşullu | #114 sınırı (açılmış yerel kartın kayıtta izi yok) değişmedi; bu paket madde 14 doğal tekrar ölçümü (≤30 gün aynı not 1–6, `say` 0) yeni hata göstermedi. |
| 40 Doğal ticaret hacmi | koşullu | koşullu | Bu paket madde 7: doğal borsada en büyük 59, ≥50: 4 / 5, 100+ doğal sözleşme yok; ikili AI–AI tavanı 16 tasarım. |
| 41 Yoğun ticaret / savaş CPU | açık | **koşullu** | §7: sürekli durumda K0'a göre tekrarlanabilir >%5 p95 yok (pencere, nihai kural kayıtları, yayın, Chromium kare). Koşul: eski kural kaydının ilk ayı tek seferlik +%9–13 p95 (iii); gerçek cihaz / host donanımı ölçülmedi. |
| 42 100 / 500 doğal kampanya | açık | **PASS (doğal)** | Nihai aday 6 doğal kampanya 240 ay (500/404, 500/123 300 ay) + 6 K0 kolu; gözlemci açık / kapalı eşit; N/R/R2 nihai kayıtlarda (§4, §6). |
| 43 Save8 / RNG | açık | **koşullu** | Üç kök düzeltildi (A1 ×2, A3); kontrollü + doğal N=R=R2, RNG her yerde eşit. Koşul: G.vis anlık görüntü sınıfı ve geçici güç önbellek damgası açık (§4). |
| 44 host + 2 misafir | açık | **koşullu** | Yerel üretim relay + TLS vekili, ayrı Chromium, 100/9 ve 500/16: HK / UA / CT / CTT / FH / FQ / R / N / DA / DB hepsi 0 kalan (§5). Gerçek WAN / LAN NOT RUN. |
| 45 Yatay Android / gerçek saha | açık | açık | Chromium emülasyonu 800×360 / 844×390 / 915×412 PASS (§8); fiziksel Android ve canlı Render NOT RUN → kapanış yok. |

**Yeni sayım: 40 PASS / 7 koşullu / 1 açık** (toplam 48).
- PASS'e geçen 5: 21, 22, 23 (hazırlık; kültür Paket 9 NOT RUN), 19 (doğal kapı / röle), 42 (doğal 100 / 500).
- Koşullu 7: 20, 36, 39, 40 (eski) + 41, 43, 44 (açıktan koşulluya).
- Açık 1: 45 (fiziksel / saha).
- Planlama incelemesinin 38 / 5 / 5 önerisi 21–23 için doğrulandı; ek değişiklikler (19, 42 PASS; 41, 43, 44 koşullu) bu paketin kanıtıyla.

## 11. Açıklar

- **G.vis anlık görüntü sınıfı (madde 1 / 43).** Yükleme `updateVision(false)` ile şimdiki durumdan kurar; ay ortası kayıtta N ↔ R
  görünürlük farkı (Commerce.identifiedPort, haber görünürlüğü) üretebilir. Onarım oyuncu bilgisinin zamanlamasını değiştirir (iii);
  kullanıcı kararı olmadan uygulanmadı.
- **Geçici güç önbellek damgası.** 100/123 ay 180 → R'de devlet 6 `_powAt/_pressAt/_powC/_press` yarım gün 250'de farklı, RNG ve bitiş
  eşit. Kaydedilmeyen keşif önbelleği yeniden kurulduğu için; durum ayrışması değil.
- **Eski kural kaydında ilk ay (madde 4 / 41).** #118 kurallarıyla alınmış olgun kayıt nihai adayda yüklenince ilk ay +%9–13 p95:
  sensör +3 görüşü birikmiş stratejik anlaşmaları tek ayda açar (`aiOpportunityTick` 10 → 130 ms). Sonraki aylar K0 ile aynı bantta.
  Kasıtlı kural değişiminin sonucu (iii); saf optimizasyonla davranış değiştirmeden giderilemez, kurala dokunulmadı.
- **#114 C36 yayın maliyeti (madde 36).** 500/16 en kötü senaryoda (her yayında +1 oyun günü) p95 +%15–23, tamamı borsa rota / ETA
  hesabı. Bu paket ek maliyet getirmedi; gerçek oyun hızındaki payı ölçülmedi.
- **Doğal kullanım eksikleri.** Doğal ≥100 normal ticaret sözleşmesi yok (madde 7 / 40); m_gaia doğal kullanım yalnız 500/123 ay 300'de
  2 (madde 8); yapı savunmalı sistemin doğal fethi gözlenmedi (madde 10 / 20); 3 / 6 kampanyada doğal kapı yok (koşul oluşmadı).
- **`browser-mobile-hud0`** K0'da da aynı FAIL ("çakışan olay kartı geçici bildirimlerin üzerinde"); bu paketten bağımsız, açık.
- **Tam Node'daki 56 kalan** K0 ile aynı paketlerde aynı sayıda (tarihsel koruma / ortam); silinmedi, gevşetilmedi.
- **NOT RUN:** fiziksel Android, gerçek WAN / LAN, canlı Render, gerçek kullanıcı saha kaydı, kültür bağlantısı (Paket 9), GPU çizimi,
  tarayıcı sekmesi uzun oturum belleği (motor yığını 12 ay ölçüldü, §7.5).
- Paket 8 (sohbet) başlatılmadı.


## 12. Güncellenmiş görev listesi

| Sıra | İş | Durum / not |
|---|---|---|
| — | Paket 7 TEKNİK-KABUL.0 (bu teslim) | 10 PASS (3, 13, 15 tarayıcı / emülasyon), 5 KISMEN (4, 7, 8, 10, 14); kullanıcı kabulü bekliyor |
| 1 | Fiziksel Android yatay + host + 2 gerçek WAN / LAN (plan 44, 45; madde 3, 13, 15 saha) | NOT RUN — elle kontrol listesi devirde |
| 2 | G.vis anlık görüntü sınıfı (plan 43) | Kullanıcı kararı: oyuncu bilgisinin zamanlaması değişir (iii) |
| 3 | #114 C36 borsa rota yayın maliyeti (plan 36) | Atfedildi; isterse saf optimizasyon (ör. rota önbelleği ömrü) ayrı kapı |
| 4 | Doğal ≥100 normal ticaret (plan 40), Gaia doğal kullanımı (madde 8), yapı savunmalı doğal fetih (plan 20, madde 10) | Doğal gözlem eksik; kural değişikliği ayrı karar |
| 5 | Plan 39 açılmış yerel kart izi | #114 sınırı aynen |
| 6 | Paket 8 — basit MP sohbet | **Başlatılmadı** (yeni kullanıcı talimatı gerekir) |
| 7 | Paket 9 — Kültür ve Medeniyet V3, İnşaat kültürü → `habitatAccess` | Başlatılmadı; plan 22 kültür bağlantısı NOT RUN |
