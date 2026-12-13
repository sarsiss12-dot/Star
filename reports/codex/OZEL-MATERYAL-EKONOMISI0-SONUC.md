# STARS — ÖZEL-MATERYAL-EKONOMİSİ.0 · Birleşik Paket 3–4 · Sonuç

Görev belgesi `OZEL-MATERYAL-EKONOMISI0.md` (`claude/stars-ozel-materyal-ekonomisi0-gorev` @ `119562b776f304ae65b4f67b6eb2f2a5f9e614fc`). K0 ürün tabanı PR #114 `593aae53526d4f21d05b9f48e83cd5c3124fa441` (`claude/stars-fed-harita-ticaret-ux0`). Ürün dalı `claude/stars-ozel-materyal-ekonomisi0`; taslak PR hedefi `claude/stars-fed-harita-ticaret-ux0` (main değil). Kapsam yalnız 1–13, 37–38, 40 (16 madde). Build `96h10p58m2`, Save8 v8, MP paketi 4, protokol 1 değişmedi; yeni kalıcı alan / ağ komutu yok; manifest yalnız SHA. ZIP / yayın / Render / main / ücretli iş yok; Paket 5 başlatılmadı.

Devir: `OZEL-MATERYAL-EKONOMISI0-DEVIR.md`. Kanıt: `evidence/ozel-materyal-ekonomisi0/` (`A/`, `B/`, `C/`, `D/`, `SON/`).

## 1. Kapı durumu

| Kapı | Maddeler | Commit | Durum |
|---|---|---|---|
| A — üretim erişimi | 1–4 | `8d7eb8af` | TAMAM |
| B — denge, sahiplik, stok | 5–8, 37–38 | `a6aed55d` | TAMAM |
| C — AI kararları | 9–12 | `d0acbdc1` | TAMAM |
| D — doğal ekonomi | 13, 40 | `60266dfa` (taslak PR #115) | 13 PASS · 40 KISMEN |

## 2. Madde durumu (16)

| Madde | Durum | Özet ve kanıt |
|---|---|---|
| 1 Yedi materyal envanteri | PASS | `envanter.cjs` 100/9 tohum 11 ve 500/16 tohum 404: her yatağın sınıfı, yolu, K0 erişimsizliği (Aether 2/2 ve 11/11 yalnız habitatla), denge tablosu `B/denge-tablo.md`. |
| 2 Yatağa uygun üretim yolu | PASS | `strategicDepositPath` (kanonik `PLANETS[t].k`), habitatsız `aether_toplayici`, alpin Kuantum için `kuantum_ocagi`; eski tesisler korunur (A1–A5). |
| 3 İnşaat gemisi ve kurulum | KISMEN | SP gerçek dokunma 4 görünüm 12/0 (K0 4/8), varışta tek ödeme, kilit / süre / verim / bakım; MP host `remoteQuote` / `remoteBuild` Node A8 PASS. Misafirin gerçek STARS arayüzünden yerel relay üzerinde inşa emri: NOT RUN. |
| 4 Araştırma gereksinimleri | PASS | Mevcut teknolojiler (`m_aether`, `m_robot`); yeni sahipte teknoloji denetimi (A6), panelde kilit nedeni (Chromium). |
| 5 Koloni yolu korunur | PASS | B1; habitat genel erişimi değişmedi. |
| 6 Tek yatak — tek aktif üretim | PASS | A4, B2 (iki gemi, iki devlet, aynı ay çift tik, yıkım + yeniden kurma, kesirli stok). |
| 7 Verim / bakım dengesi | PASS | Taban değerler değişmedi; yeni yol mevcut ekonomiden türetildi; 1/12/60 ay tablosu; bakım eksiği üretimi durdurur. |
| 8 Sahiplik ve yaşam döngüsü | PASS | B3 (fetih, gemi kaybı, abluka, parçalanma, bağımsızlık / geri alma, eski stok); yabancı toprağa yapı yazılmaz + bildirim. |
| 37 Birden fazla alıcı | PASS | `Commerce.committed`; B4, B5, B8 (N/R/R2), B10 MP host. |
| 38 Proje ↔ ihracat yarışı | PASS | `stockAvailable`; B6, B7 (100+50 normal kargo ve tek teslim korunur). |
| 9 Keşif ve saha | PASS | Yalnız taranmış yatak; huni 120 ay K0 ↔ aday (`C/huni-*.json`). |
| 10 Araştırma önceliği | PASS | `aiStrategicV2Research`; C1; kapalı ayar 3 tohum × 48 ay K0 ile bayt bayt. |
| 11 Yatırım | PASS | Dairesel kapı açıldı (`aiStrategicPlanned`), eşikler aynen; C3; doğal kampanyada 500/16 aday 27–37 tesis. |
| 12 Kullanım ve ihracat | PASS | C4, C5; doğal kampanyada 7 türün kullanım projeleri ve AI–AI fiziksel teslim. |
| 13 Doğal AI zinciri | PASS | Aday 500/16 tohum 123: borsa ilanı #7 → sözleşme #44 → konvoy #297 (5 sıçrama) → 3 Nanomateryal teslim → alıcı projesi; 42 imza / 41 teslim / 133 birim / 5 alıcı kullanımı. Ayrıntı §6. |
| 40 Doğal normal ticaret hacmi | KISMEN | Ölçüldü: AI–AI ikili navlun sefer tavanı 16, ama 155 terimin yalnız 1'inde alıcının gerçek ihtiyacı da 16'yı aşıyor → filtre darboğazı yok, dar ayar yapılmadı. Doğal açılan borsada (aday 500/16 tohum 123) normal sefer en çok 68, 30 sefer ≥20, 3 sefer ≥50; 100+ doğal sefer gösterilemedi. |

## 3. A — üretim erişimi (1–4)

- **K0 erişimsizliği (madde 1).** `research/ozel-materyal-ekonomisi0/envanter.cjs` doğal galakside her yatağın gezegen sınıfını ve K0 yolunu sayar. K0'da 100/9 tohum 11'de 2 Aether yatağının 2'si, 500/16 tohum 404'te 11'in 11'i gaz / buz devindedir ve yalnız koloni binası (`aether_ayirici`) yolu vardı: habitat kurulmadan hiçbir yolu yoktu. Öteki altı türde her yatak sınıfına uygun mevcut yoldaydı (Nulllit, Nanomateryal, Biyomadde kolonileştirilebilir dünyada koloni; Kuantum, Nötroniyum, Plazma ölü dünya / asteroit / gaz devinde yörünge). Kuantum'un kolonileştirilebilir alpin / kutup dünyasındaki yatağı için koloni tesisi yoktu (doğal dağılımda birincil tür buzul; yalnız eski / elle kurulan dünyada). Tablo `A/envanter-{k0,aday}-{ulu-11,s500-404}.json`.
- **Yol kuralı (madde 2).** `main.js strategicDepositPath(pl)`: `PLANETS[t].k==='hab'` (kanonik kolonileştirilebilir sınıf; ırka bağlı yaşanabilirlik yüzdesi ya da henüz koloni olmaması değil) → koloni tesisi; öteki sınıflar → inşaat gemisinin yörünge tesisi. Aether için yeni yörünge yapısı `STRUCTS.aether_toplayici` (230 mineral + 50 alaşım, 8 ay, `m_aether`, 1,25/ay taban, 7 enerji/ay — Plazma Toplayıcısıyla aynı oranlar). Kuantum için koloni binası `BUILDINGS.kuantum_ocagi` (`habOnly`, 190/40, `m_robot`, 0,75/ay × işgücü). Mevcut üç yörünge çıkarıcısı yeniden yazılmadı. Eski habitat + `aether_ayirici` ve alpin dünyadaki eski Kuantum Madeni sessiz yıkılmaz, üretmeye devam eder (A5); yeni kurulum kuralı ileriye dönüktür.
- **Tek yatak — tek aktif üretim.** `strategicStructureIssue` (koloni tesisi kurulu / kuyrukta → yörünge reddi), `economy.js strategicBuildingIssue` (aynı yatağın yörünge tesisi kurulu / inşada → koloni tesisi reddi; `buildingOrderCost`, UI kilit gerekçesi, MP `build` gerekçesi aynı işlev), `rebuildStructIndex` koloni tesisi aktifken yörünge tesisini üretime saymaz (eski çift kayıt silinmez, tek verim).
- **İnşaat gemisi (madde 3).** Mevcut `RemoteConstruction` akışı: gerçek gemi, bilinen yatak, varışta tek ödeme, kurulmadan üretim yok. Önizleme `strategicStructInfo` (süre, araştırma ✓ / eksik, verim, bakım) uzaktan inşaat penceresinde ve MP `remoteQuote` `extra.info` alanında (yeni komut yok). Gezegen kartı yol satırı (`data-way`).
- **Araştırma (madde 4).** Mevcut teknolojiler: Aether toplayıcısı `m_aether` (Egzotik Akışkan Mühendisliği), Kuantum ocağı `m_robot`. Yeni teknoloji ağacı yok. Teknolojisi olmayan yeni sahibe geçen tesis üretmez (A6).
- **Test.** `node tests/ozel_materyal_ekonomisi0_test.js` aday 8/0, K0 0/7 (A8 MP yardımcısı yalnız çalışma ağacında → K0'da NOT RUN). `ozel_materyaller_v2_test.js` 9/0 (V3 fikstürü okyanus dünyasından buzula alındı: kolonileştirilebilir dünyada artık koloni yolu). Chromium `tests/browser-ozel-materyal-ekonomisi0.cjs` 800×360 / 844×390 / 915×412 gerçek dokunma + 1280×720: aday 12/0, K0 4/8. Ekran `A/A-onizleme-844x390.png`.

## 4. B — denge, sahiplik, stok (5–8, 37–38)

- **Koloni yolu korunur (5).** Kolonileştirilebilir yatakta normal bina yuvası, işgücü, bakım, teknoloji; koloni kurulmamış olması yörünge nedeni değildir (yörünge yalnız sınıfa göre). Eski habitatlı Aether üretir; habitat genel erişimi değişmedi.
- **Tek aktif üretim (6).** İki inşaat gemisi, iki devlet, aynı ay çift tik, yıkım + yeniden kurma, kesirli stok: B2.
- **Denge (7).** `research/ozel-materyal-ekonomisi0/denge.cjs` → `B/denge-tablo.md`. Taban verim / bakım değişmedi; yeni Aether toplayıcısı 60. ay birim maliyeti 11 (habitat + ayırıcı 16, koloni ayırıcı 8, Plazma 10, Kuantum 13, Nötroniyum 32). Bakım / teknoloji / yiyecek eksiği üretimi durdurur (B1); bedava bakım yok.
- **Sahiplik (8).** İş sürerken yatak sistemi yabancı toprağa geçerse / gezegen parçalanırsa yapı yazılmaz (mevcut kural); insana "tamamlanamadı … ödenen bedel geri gelmez" bildirimi eklendi. Kurulu tesis mevcut `territoryOwnerSet` ile yeni sahibe geçer (teknoloji gerekir), geri alınınca döner, eski sahibin stoğu yerinde kalır; abluka üretimi durdurur; gemi kaybı başlamış işi durdurmaz (B3).
- **Birden fazla alıcı (37).** `Commerce.committed(e,r,before)`: imzalı ama yüklenmemiş özel materyal çıkışı (tek seferlik: ilk yüklemeye dek; düzenli: 30 gün içindeki sıradaki sefer). Mevcut sözleşmelerden türetilir; kalıcı alan yok. `legGate` / `firstLoad` / `loadText` kullanılabilir stok ve ayrılmışı gösterir; `executeDeal` imza sonrası denetimi ve sevk `before:<sözleşme>` ile yalnız önce imzalananları sayar (önce imzalanan önce yüklenir). Bekleyen teklif ayırmaz. İkinci imza ayrılmış stokla reddedilir (B4); anlık Etki + kargo son onayı atomik, sıfır / negatif / NaN / 13 / anlık borsa reddi (B5). Normal mallar 0 (eski davranış).
- **Proje ↔ ihracat (38).** `economy.js missingStock` → `stockAvailable`: ayrılmış stok gemi / bina / yapı / proje ödemesinde harcanmaz (`startStruct` de); AI `boardAiCanGive` ayrılmışı düşer. Hediye / kargo seçiminde "stok · ayrılmış · kullanılabilir". #112 100+50 parçalı normal kargo, 1–12 özel yük, tek teslim korunur (B6, B7).
- **Save8 / MP.** B8 N/R/R2 (yolda ayrılmış hediye + yarım yörünge işi; iki bağımsız devam aynı stok / RNG / tek teslim). B9 K0'da kaydedilmiş Save8 (`STARS_CONTROL_ROOT`) adayda açılır ve aynı ilerler (10/0). B10 MP host: misafir hediyesi geçersiz miktar / ayrılmış stokla reddedilir, aynı cid tekrarı ikinci kez yazmaz, anlık borsa yok.
- **Test.** `ozel_materyal_ekonomisi0_b_test.js` aday 9/0 (+ B9 10/0), K0 1/7 (B5 korunan davranış). A regresyonu 8/0. 98 paketlik ilgili regresyon: yalnız K0'da da FAIL olan 4 paket, satırlar aynı (`B/regresyon-98-paket-ozet.txt`).

## 5. C — AI kararları (9–12)

- **Keşif ve saha (9).** `ai.js aiDepositIndex` (yatak konumları galaksi üretiminde sabit → `G.sys` başına bir kez, Save8 dışı WeakMap); `aiStrategicOrbitSite` yalnız AI'ın taradığı (`s.seen`), kendi / sahipsiz, yabancı iddiasız, ablukasız, parçalanmamış yörünge yatağını görür. Koloni hedefi `aiDepositColonyBonus`: bilinen koloni yolu yatağı + çıkarma araştırması elde / sırada + planlı kullanım → `colonizeTargets` sırasına +8 (makine / litoit biyolojide Biyomadde 0). Başka devletin stoğu / taranmamış yatak okunmaz; yatak sayısı / dağılımı değişmedi.
- **Araştırma (10).** `aiStrategicV2Research` (yalnız V2 galaksi): kendi kolonisindeki koloni yolu yatağı → çıkarma; erişilebilir yörünge yatağı → yörünge tesisi araştırması; elde stok / kendi üretimi → uygulama araştırması. Pilot Aether çıkarması yörünge yatağıyla da seçilir. Eski (pilot / V2 olmayan) galakside yalnız eski önkoşul yolu; kapalı ayarda eski davranış (eşdeğerlik testi).
- **Yatırım (11).** #109'daki dairesel kapı: yörünge tesisi ve koloni madeni ancak "şimdi seçilebilir proje yeri" varken açılıyordu; proje yeri ise uygulama araştırması + boş yuva + 440 / 150 nakit gerektiriyordu → üretim başlamadan son kullanım hazır olmak zorundaydı. `aiStrategicPlanned` (uygulama araştırması tamam ya da şimdi araştırılabilir) bu kapıyı açar; bakım geliri, iddia, bütçe, 440 / 150 eşikleri ve gerçek ödeme aynen. Bedava rezerv / zorla inşa yok.
- **Kullanım / ihracat (12).** `aiMaterialProject(e,key,loose,replace)`: elde iki parti fazla → ekonomik aciliyet kapısı atlanır (stok zaten var); `replace` → dolu kolonide mevcut `aiDemolitionChoice` ile güvenli yık-yerine-koy (`aiCanFinishReplacement` proje binası için yalnız `missingStock` — ayrılmış stokla tamamlanmaz). İthalat değerlendirmesi (`Commerce.aiStrategicTrade`) `loose===2` ile bugünkü 440 / 150 nakit eşiğini atlar (alım kademeli; bina yine eşik ve gerçek ödemeyle). Genel 440 / 150 eşiği değişmedi. Makine / litoit için Biyomadde projesi yok.
- **Test.** `ozel_materyal_ekonomisi0_c_test.js` aday 5/0, K0 0/5. `STARS_CONTROL_ROOT=$k0 ozel_materyal_ekonomisi0_equivalence_test.js` 4/0: stratejik ayar kapalı 3 tohum × 48 ay Save8 + RNG K0 ile bayt bayt aynı; K0'da kaydedilen V2 kaydı adayda yeniden yüklenince aynı. BİLGİ: açık V2 tohum 11 ilk ayrışma 28. ay (bilinçli davranış değişikliği). Kısa doğal huni (120 ay) `C/huni-*.json`, `C/kampanya-*.json`.
- **Tam Node taraması (C).** 297 paket, `C/tam-node-aday-ozet.txt`: A kapısıyla aynı 21 sıfır olmayan çıkış (K0'da da var) + `save8_genel_onarim0_test` A7. Kök neden K0 yükleme yolu: elenmiş devletin mizaç damgası `_persAt` yüklemede yeniden damgalanıyordu; aday yörüngesinde 100/9 tohum 11 ay 120'de devlet 7 elendiği için mevcut teste düştü. Aynı kayıt K0 kodunda da yükle → kaydet eşit değil (`C/persat-yukleme.log`). Düzeltme `main.js LOAD_KEEP_DEAD` + `_pers` / `_persAt` (biçim doğrulamalı). Sonra `save8_genel_onarim0` 12/0; 24 kayıt / yükleme paketi yalnız K0'da da FAIL olan `faz96h71_closed_joint_save_test`.

## 6. D — doğal ekonomi (13, 40)

Araç: `research/ozel-materyal-ekonomisi0/kampanya.cjs` (gerçek gün adımı; gözlemci salt okur; son kayıt + yükleme / RNG doğrulaması). Aynı tohum / galaksi / ayar, yeni oyun, 240 ay (oyun bitmezse). #112'nin 500/123 doğal açık borsa kaydı depoda yok → 500/16 tohum 123 yeni oyunla koşuldu. Aday kolu C kodu (`d0acbdc1` çalışma zamanı; yalnız yükleme yolundaki `_persAt` düzeltmesinden önceki anlık kopya — düzeltme simülasyon yörüngesini değiştirmez). Tablo `D/ozet-tablo.md`, ham JSON `D/kampanya/`, son kayıt biçimi `D/ticaret40/`.

| Koşu | Ay | Üretilen türler | Tesis | Özel sözleşme imza / teslim / birim / alıcı kullanımı | Not |
|---|---|---|---|---|---|
| K0 100/9 t11 | 240 | nan, nul, aet (ilk 144. ay) | 4 | 2 / 2 / 6 / 0 | |
| Aday 100/9 t11 | 199 | exp (58. ay), aet, nan, nul, neu | 6 | 14 / 14 / 42 / 2 | Pasif oyuncu devleti 199. ayda düştü (oyun sonu) |
| K0 100/9 t404 | 240 | nul, nan (170. ay) | 3 | 1 / 1 / 4 / 0 | |
| Aday 100/9 t404 | 173 | aet (79. ay), qcr, exp | 4 | 2 / 2 / 6 / 0 | Pasif oyuncu devleti 173. ayda düştü |
| K0 500/16 t11 | 240 | 6 tür (ilk 85. ay) | 16 | 0 / 0 / 0 / 0 | |
| Aday 500/16 t11 | 240 | 7 tür (ilk 48. ay) | 33 | 0 / 0 / 0 / 0 | Her alıcı kendi üretiyor; ithalat yok |
| K0 500/16 t404 | 240 | 5 tür (ilk 93. ay) | 13 | 5 / 5 / 17 / 3 | |
| Aday 500/16 t404 | 240 | 7 tür (ilk 48. ay) | 37 | 14 / 14 / 42 / 1 | |
| K0 500/16 t123 | 240 | nan, nul, neu (ilk 173. ay) | 6 | 1 / 1 / 4 / 0 | Borsa kapalı |
| Aday 500/16 t123 | 240 | 7 tür (ilk 35. ay) | 27 | 42 / 41 / 133 / 5 | Borsa doğal açıldı; 32 sözleşme borsa ilanından |

120. ay kesiti (görev asgarisi): K0 100/9'da iki tohumda da 120. aya kadar özel materyal üretimi yok, 500/16 t11'de yalnız Nanomateryal; aday 100/9 t11 Plazma, t404 Aether + Kuantum üretiyor. Kayıt / RNG: 10 koşunun 10'unda son kayıt yüklenir ve RNG aynı.

**Doğal tam zincir (aday 500/16 t123, olay kimlikleriyle).** Borsa ilanı #7 (devlet 7) → teklif / kabul → sözleşme #44 gün 5220: 11 → 7 Plazma 1, 7 → 11 Nanomateryal 3 (iki yön fiziksel) → konvoy #297 gün 5222 yüklendi (3), 5 sıçrama, gün 5326,5 teslim (makbuz = konvoy #297; alıcı stoğu 3) → alıcı devlet 11'in Nanolif projesi gün 5520'de arttı. Aynı desen #52 / #59 (konvoy #340 / #392), borsasız tek seferlik #12 (Biyomadde, konvoy #37, kullanım gün 2490) ve #45 (konvoy #299). Kayıp 0.

**Bulgular.** (1) Aday her 500/16 koşusunda yedi türün tümünü doğal üretiyor (K0 3–6 tür, çoğu 140. aydan sonra). (2) Özel ticaret alıcının ihtiyacına bağlı: t11'de herkes kendi ürettiği için 0 ticaret; bu bir başarısızlık değil, zorunlu alım yok. (3) Alıcı kullanımı (5 / 2 / 1) teslimlere göre düşük: proje yuvası / bakım / eşik kapıları kullanımı erteliyor; t404'te K0'nun 3 kullanımından az (1). (4) Pasif oyuncu devleti (kimse oynamıyor, 10 devletle savaşta) aday 100/9 koşularında 199 / 173. ayda düştü, K0'da 240. ayı tek koloniyle bitirdi; denge iddiası yapılmadı, kaotik ayrışma.

**Madde 40 (normal ticaret).** `commerce.js aiTerms` AI–AI ikili navlun sefer miktarı `Math.min(16, hat kapasitesi, ihraç fazlası × dönem, stok − rezerv)`. Salt gözlem probu `research/ozel-materyal-ekonomisi0/ticaret-tavan.cjs` (probsuz koşuyla Save8 SHA aynı): aday 100/9 t11 120 ay 116 terim, 60'ı 16'da, yalnız 1'inde alıcı ihtiyacı × dönem 16'yı aşıyor (19); aday 500/16 t404 30 terim, K0 9 terim, bağlayıcı 0. Yani "20 civarında sıkışma" filtre değil gerçek küçük ihtiyaç → dar ayar yapılmadı (komisyon %28 / %23, kota, fiziksel rota aynı). Son kayıtlarda normal konvoy yükü p50 10–15,9 / p90 16 / en çok 16 (borsasız koşular), doğal açılan borsada en çok 68, 30 sefer ≥20, 3 sefer ≥50, 100+ yok. Aylık yüklenen normal birim p50/p90/max ve aktif sözleşme sayıları `D/ozet-tablo.md`. Kayıp: yağma / imha durumları `D/ticaret40/` (ör. aday 500/16 t404 194 birim kayıp, K0 t404 227,5).

## 7. Performans

Aynı Node süreci, ABBA, gerçek saat (`research/ticaret-teslim-degeri0/perf-abba.cjs`), K0 kodunun 240. ay kaydından bir ay; `SON/perf/`.

| Ölçüm | K0 | Aday | Fark | A/A gürültüsü |
|---|---|---|---|---|
| 100/9 t11 ay 240, ay süresi (N=16) | ort. 829 ms, p95 893 | ort. 897 ms, p95 963 | ort. +%8,1, p95 +%7,8 | ±%3 ort. (p50 ±%10) |
| 500/16 t11 ay 240, ay süresi (N=8) | ort. 9331 ms, p95 9630 | ort. 9626 ms, p95 9874 | ort. +%3,2, p95 +%2,5 | ±%2–3,5 |
| `Commerce.aiOpportunityTick` / ay | 41 ms · 16 ms | 85 ms · 332 ms | +44 ms · +316 ms | ±2–5 ms |
| MP host yayın 500/16 (480 yayın, 2 misafir) | p95 12,74 ms | p95 13,10 ms | +%2,8 | A/A ±%4,7 |

100/9'daki +%8 tekrarlanabilir ve +%5'in üstünde: kök neden yeni ithalat değerlendirmesinin (`Commerce.aiStrategicTrade` → `aiMaterialProject(…, replace)`) dolu kolonilerde `aiDemolitionChoice` → `aiBuildingDelta` → `empireIncome` çağırması (bu kayıtta ayda 22 çağrı, ~200 `empireIncome`, ~55 ms; K0 0,5 ms; `SON/perf/ay-dokum-aiMaterialProject-ulu11.txt`, araç `ay-dokum.cjs`). Sonucu değiştirmeyen iki deneme (tembel yık-yerine-koy sırası, PERF.2 gelir penceresi) gürültü içinde kaldı ve geri alındı. Sonraki dar düzeltme: tedarikçi yoksa pahalı değerlendirmeyi atlamak — `aiStrategicSuppliers` içindeki `aiView` Save8 güç önbelleğine dokunduğu için sıra değişikliği bayt eşitliğiyle ayrıca kanıtlanmalı. Host yayını kötüleşmedi. Canvas / kare p95: NOT RUN (yalnız işlevsel Chromium).

## 8. Tarayıcı ve MP

- Chromium (seri, `/opt/pw-browsers/chromium`): `browser-ozel-materyal-ekonomisi0.cjs` 800×360 / 844×390 / 915×412 gerçek dokunma + 1280×720 PC 12/0 (gezegen kartı yolu, kilit nedeni, uzaktan inşaat, tek ödeme, sayfa hatası yok; ekranlar `SON/A-onizleme-*.png`). #114 regresyonu `browser-fed-harita-ticaret-ux0.cjs` FHT_STAGE=B34 (materyal simgesi yakın / orta / uzak) 16/0, FHT_STAGE=A 48/0; #113 `browser-event-hud-konum0.cjs` 2/2.
- MP yerel üretim relay + TLS vekili, host + 2 misafir gerçek STARS arayüzü: `MP8_SCEN=FH` 100/9 16/0 ve `MP8_FH500=1` 500/16 16/0 (#114 akışları; ayna yalnız bilinen yatak, borsa rotası, bildirim, aynı oda / kayıt → yeni oda). Özel materyale özgü misafir akışları (gerçek dokunmayla inşa, karma teslim, yabancı / tekrar emir reddi) yalnız Node host düzeyinde (A8, B10); tarayıcıda NOT RUN.
- Save8: eski 42 Save8 v8 kaydı aday ↔ K0 (`research/save8-genel-onarim0/eski-kayit.cjs`): 42/42 yükleme, RNG, stok, ikinci yükleme kararlılığı ve otoriter bölüm aynı; 30 gün sonu 41/42 bayt eşit, tek fark ölü devlet 5'in `_persAt` damgası (aday kayıttaki 129'u korur, K0 130'a damgalar — yükleme düzeltmesinin kendisi; `SON/eski-42*.`).
- Fiziksel Android, WAN / LAN, canlı Render, özgün saha kaydı: NOT RUN.

## 9. Açık işler ve sınırlar

- 100/9'da ay maliyeti +%8 (ithalat değerlendirmesi); yukarıdaki dar düzeltme önerisi uygulanmadı.
- Madde 3 misafir gerçek UI inşa akışı ve özel materyal MP tarayıcı senaryosu NOT RUN.
- Madde 40: 100+ birimlik doğal normal sefer gösterilemedi; borsa yalnız bir aday koşusunda doğal açıldı.
- Alıcı kullanımı teslimlere göre düşük (yuva / bakım / eşik); 500/16 t404'te K0'dan az.
- Pasif oyuncu devletinin aday 100/9 koşularında daha erken düşmesi incelenmedi (denge ölçümü değil).
- Tam Node taraması `_persAt` düzeltmesinden önce koşuldu; düzeltmeden sonra yalnız 24 kayıt / yükleme paketi ve hedefli testler yeniden koşuldu.
- Paket 5–7 başlatılmadı. Main, Render, ZIP / yayın, ücretli iş yok.
