# SAVE8-GENEL-ONARIM.0 — sonuç

Görev: `SAVE8-GENEL-ONARIM0.md` (görev dalı `claude/stars-save8-genel-onarim0-gorev` @ `544b0864`). Sabit taban K0 = PR #106 `bbd24e3c81ecc402f6cb4415cb7f40e2378d2a8f`. Çalışma dalı `claude/stars-save8-genel-onarim0`. Kimlik değişmedi: 96h10p58 / MP.8.9b57, Save8 v8, MP paket 4, protokol 1. Yeni Save8 alanı yok, v9 yok, ZIP / etiket / sürüm yok, main / Render dokunulmadı. Manifest yalnız SHA. Bitiş HEAD: bu raporu içeren commit (taslak PR'da; ayrı SHA commit'i yok).

Kaynaklar: PR #94 / #95 Save8 araştırmaları (alan sınıfları, 500/42 gün 5426,5 / 5430 / 6069 vakası), PR #106 TE4 / TD7 bulguları.

## 0. Kapı tablosu

| Kapı | Durum | Kanıt (özet) |
|---|---|---|
| **A** K0 negatif + alan envanteri | **TAMAM** | §2 envanter (D / U / T / G / K / B, ilk okuyan, eski v8); TD7 yükle → kaydet K0 124 / 94 / 319 / 181 / 548 / 2.515 alan → aday 0; K0'da yeni test 0 / 11, adayda 11 / 0; A/A gözlemci = çıplak koşu |
| **B** `_reach` / sınır P0 | **BLOKE** (kullanıcı kararı) | `_reach`, `G.vis`, `_incomeDetail` Save8'de yok; ay ortası kayıtta R ilk ay sonuna kadar farklı sınır / ikmal / görüş girdisi görür (A7 negatif testi; doğal 72 anın 61'inde 1–11 sistem). Önerilen isteğe bağlı v8 alanları §4; onaysız uygulanmadı |
| **C** ekonomi / lüks ilk gerçek ay | **TAMAM** (yeni kayıt) · KISMEN (eski v8) | yükleme uygulanmış ekonomiyi doğrulayıp korur; A3 / A10; E2 / E3 her yarım gün Save8 + RNG; yüklemede RNG çekimi 0, çift üretim yok (E4 stok 111 / 111) |
| **D** UI / AI önbellek salt okunur | **TAMAM** | UI.refresh / View.draw Save8 yazmaz (mp88 K0 8 alan → 0; TE4 K0 22 alan → 0, TEK0 negatif); ret komutu 0 mutasyon, aynı cid tek sonuç (TE / TE500 / BR / LH / AM) |
| **E** N / R / R2 uzun süreklilik | **TAMAM** (ölçülen her koşu) | E1 9 / 0 (K0'a karşı 36 ay); E2 100/9 42 / 42, 500/16 48 / 48; E3 500/42 üç kesit 720 gün eşit (K0 iki kesitte farklı) |
| **F** eski Save8 / düşmanca girdi | **TAMAM** (açma / çökme) · KISMEN (tarihsel eşdeğerlik iddia edilmez) | 111 eski kayıt: yükleme / RNG / stok / kararlılık / 30 gün sonlu 111 / 111 (K0 kararlı 35, çökme 1); düşmanca A4 / A9 |
| **G** MP gerçek oda dönüşü / gizlilik | **TAMAM** (otomasyon) | aday 25 MP senaryosu + PWA + 3 SP Chromium PASS (TE / TE500 ilk koşu eski beklentiyle 5 / 1 → beklenti ters çevrildi, 6 / 0; TR ticaret devamı 6 / 0); K0 relay'li TEK0 beklendiği gibi 5 / 1 |
| **H** Node / Chromium regresyonu | **TAMAM** (yeni FAIL 0) | run-all 285 / 7.105 / 49 / 19 NOT RUN; 13 FAIL paketi ve 49 vaka K0 ile bire bir aynı |
| **I** CPU / kare | **TAMAM** (yükleme / yayın) · **KISMEN** (kare) | yükleme p50 ≤ +%1,3; aynı dünyada yayın p50 −%2,8…+%3,7 (A/A ±%3); kare doğrudan maliyeti %1,5–2,8, ABBA gürültü bandında |
| **J** Android / WAN / Render | **NOT RUN** | — |

**Save8 bütün olarak: KISMEN** (Kapı B kullanıcı kararı bekliyor).

K0 negatif kontrol: `tests/save8_genel_onarim0_test.js` K0 kökünde 0 / 11 (`evidence/.../test-k0-negatif.txt`; A1–A10 yükleme farkı, A11 `instInfoRows` TypeError).

**Özet:** Güvenle kapatılabilen yükleme farkları kapatıldı: aynı Save8'den yüklenen dünya artık ekonomiyi (gelir, mod, kapasite, lüks, ticaret, bakım, AI önbellek damgaları), lüks hakkını, elenmiş devletlerin donmuş önbelleklerini, mizaç damgasını, arma rengini ve kayıt alan sırasını kesintisiz oyunla (N) aynı bırakır; sunum yolları (UI.refresh, View.draw, runRecovery) Save8 / RNG / `_reach` yazmaz. Ölçülen her N / R / R2 koşusunda Save8 + RNG eşit. **Kapanmayan P0:** `sys._reach` (askerî sınır / ikmal yetkisi), oyuncunun görüş kümesi (`G.vis` / `G._sensorVision`) ve `_incomeDetail` Save8'de yok; ay ortası değişiklikten sonra kaydedilen dünyada R bu girdileri ilk aylık yenilemeye kadar N'den farklı görür. Kalıcı çözüm yeni (isteğe bağlı) Save8 alanı ister → **kullanıcı kararı** (§4). Bu yüzden Save8 bütün olarak **KISMEN**.

## 1. Yükleme yolu (güncel satırlar, aday)

`deserialize` → `applySaveData` (main.js):
1. `validSaveEnvelope` (zarf; aday: `sys[].o` sahibi −1…emps−1 tamsayı)
2. `normalizeWarTreaties` → `restorePoliticalWorld` → `normalizeDiplomaticBindings`
3. `GalacticNews.restore` → `DiplomaticInbox.restore` → `Commerce.restore` → `EconomyLedger.restore`
4. **aday:** `loadKeepCapture(d)` — her canlı devletin uygulanmış ekonomi alanları doğrulanıp tutulur; elenmiş devletin donmuş önbellekleri tutulur
5. devlet önbellek sıfırlaması + `recalcMods`
6. **aday:** `LOAD_VIEW_ONLY=!!keep` ile `rebuildDerivedStateAfterLoad(true)` (`normalizeIdentities(true)`, yapı indeksi, `refreshReach`, `updateVision(!viewOnly)`)
7. `economyTick(true)`
8. **aday:** `loadKeepRestore(keep)` — tutulan alanlar geri konur

Kesintisiz oyunda (N) gelir / mod / lüks / ticaret yalnız aylık `economyTick` içinde (`recalcMods → empireIncome → refreshLuxury`), `updateVision` yalnız kurulum, `monthTick` (`borderFriction` sonrası, `aiTurn` öncesi) ve yüklemede, `refreshReach` aylık `economyTick` başında ve birkaç olayda çalışır. K0'da 5–7. adımlar bunları ay ORTASINDA güncel dünyadan yeniden kuruyordu: R ilk ay sonuna kadar N'den farklı bir uygulanmış ekonomiyle oynuyordu.

## 2. Kapı A — alan envanteri (D / U / T / G / K / B)

Sınıflar: **D** otoriter kaynak · **U** son uygulanmış simülasyon sonucu · **T** güvenle yeniden hesaplanabilir · **G** yalnız görünüm · **K** yetki / indeks · **B** bayat önbellek (Save8'e giriyor ya da girmiyor).

Ölçüm: aynı N'den kaydedilen dünyalarda yükle → kaydet alan farkı (`research/save8-genel-onarim0/yukle-kaydet.cjs`, TD7 kayıtları ulu9-s11 m60/120/180 + s500/16-s404 m60/120/180): **K0 124 / 94 / 319 / 181 / 548 / 2515 alan, aday 0 / 0 / 0 / 0 / 0 / 0** (`evidence/save8-genel-onarim0/yukle-kaydet/td7-{k0,aday}.json`). İlk gerçek okuma ve ilk kalıcı fark, N/R kilit adımında (`nr.cjs`, her yarım gün Save8 SHA + RNG) K0 kökünde ölçüldü; aday satırı aynı ölçümün aday kökündeki sonucudur.

| Alan | Sınıf | Save8 | Restore (K0) | N'de hesap | İlk okuyan (bağımlı) | Eski v8 eksikse | Aday |
|---|---|---|---|---|---|---|---|
| `day`, `rs` (RNG), `seed`, `cfg` | D | üst düzey | `applySaveData` başı | — | her tick | zorunlu | aynı |
| `world` (fed / Konsey / fedFounding / statüko…) | D | `serializePoliticalWorld` | `restorePoliticalWorld` | olayda | Konsey / fed tick | alan yoksa boş | aynı; fedFounding yanıt anahtar sırası korunur (K0 yeniden sıralıyordu) |
| `warLedger`, `settlements`, `jointOps`, `threats`, `campaign`, `simulation` | D | üst düzey | ilgili restore | olayda | savaş / kriz tick | normalize | aynı |
| `news`, `diplomaticInbox`, `events` | D (+G) | `state()` | `GalacticNews` / `DiplomaticInbox.restore` | olayda | haber / gelen kutusu, AI yanıtı | normalize | alan sırası korunur (K0: haber ve gelen kutusu kaydı yeniden sıralanıyordu → bayt farkı) |
| `commerce`, `construction`, `economyHistory` | D | `state()` | `Commerce` / `EconomyLedger.restore` | tick / ay | konvoy, borsa, defter | normalize | aynı (E5) |
| `sys[]` `o / p / l / b / w / q / se / nc / sr …` | D | beyaz liste | `applySaveData` | olayda | her şey | normalize | aynı; `o` zarfta doğrulanır (sahte 999 → `system` reddi; K0 `wildTurn` çöküyordu) |
| `sys[]._reach` | **B (otoriter girdi!)** | **yok** (beyaz liste dışı) | `refreshReach` yüklemede | aylık `economyTick` başı, `borderFriction`, bazı olaylar | `claimOf` / `influenceAt` → `canEnter`, `isSupplyNode`, `fleetInHome`, `borderContacts` | hep yok | **BLOKE** (§4): ay ortası odak / yapı değişince R ilk ay yenilemesine kadar farklı |
| `G.vis`, `G._sensorVision` | **B (oyuncu 0 girdisi)** | **yok** | `updateVision` yüklemede | kurulum, `monthTick`, yükleme | `pVis` (main.js 4370, 4631, 5843; economy.js 1723/1735; commerce.js 110) | hep yok | **BLOKE** (§4); aday yüklemede `seen` / `nativeChart` / gözlem geçmişine YAZMAZ (`updateVision(false)`), K0 yazıyordu |
| `emps[].res`, `colonies`, `techs`, `war / ally / pact / passage / embargo…` | D | devlet nesnesi | — | olayda | her şey | normalize | aynı |
| `inc` | U | devlet | `economyTick(true)` ile yeniden | aylık | `aiWarBudget`, `aiEconomyPlan`, AI rezerv, ekonomi paneli | yoksa yeniden hesap | **korunur** (doğrulama: 7 kaynak sonlu) |
| `mods`, `cap` | U | devlet | `recalcMods` + `economyTick` | aylık (`G.day`'e bağlı `threatMods`/`upheavalMods`) | `fleetPower` (dmg/sh/hull), hız, büyüme, bakım | yeniden hesap | **korunur**; kayıttaki durumla yeniden hesap ± (0,3 + %5) dışında → o devlet eski yol (N'de ay içi sapma en çok çarpan 0,028 / istikrar 0,19; 2400 örnek) |
| `luxury`, `luxOwn`, `luxImport` | U | devlet | `refreshLuxury` yüklemede | aylık | `recalcMods` lüks bonusu, ticaret | yeniden hesap | **korunur**; her lüks ya kendi ya ithal kaynaklı, ithal veren başka var olan devlet (ay içinde elenmiş olabilir) |
| `luxGrant`, `luxGrantLog` | D (+U yan etki) | devlet | `economyTick(true)` → `luxGrantApply` biten hakkı siliyordu | aylık / kabulde | `luxGrantStatus`, `luxChannels` | geçersiz kayıt temizlenir | **korunur** (ay ortası elenen verende K0 hakkı yüklemede silip günlüğe yükleme gününü yazıyordu); geçersiz kayıt → eski yol (temizlik + bonus, L7) |
| `trade`, `_trCache`, `_trAt`, `_trSig` | U / B | devlet | sıfırlanıp yeniden | aylık + `tradeInfo` önbelleği (aynı gün) | `empireIncome` ticaret çarpanı, AI ticaret, `aiFedLawForecast` | yeniden hesap | **korunur** (bulgu AFL-1 §13) |
| `fleetUp`, `fleetAlloyUp`, `adminCost`, `foodNeed`, `cgNeed` | U | devlet | `economyTick(true)` | aylık | kıtlık denetimi (`foodNeed`), ekonomi paneli, danışman | yeniden hesap | **korunur** |
| `structs` | U | devlet | `economyTick(true)` | aylık | ikmal rölesi (`structs.role`) | yeniden | **korunur** |
| `_prof` | B | devlet | `null` | aylık `memTick` (ölü atlanır) | `aiProfile` | yeniden | canlı: korunur; ölü: donmuş değer korunur (K0 sıfırlıyordu → 100/9 s123 m240, s404 m120 yükle → kaydet farkı) |
| `_powC/_powAt`, `_press/_pressAt` | B | devlet | `-1` | aynı gün önbelleği; aylık sıfır | `totalPower`, `borderPressure` → AI savaş / pazarlık | yeniden | korunur; sunum yolları artık yazmaz (TE4, §5) |
| `_supAt`, `_gateAt` | B (atıl) | devlet | `-1` | yalnız sıfırlanır | — | — | korunur (bayt) |
| `_pers`, `_persAt` | B | devlet | `personaOf` yeniden damgalıyordu | aylık `G.memAge` | `personaOf` → AI mizacı | yeniden | damga korunur (değer değişmediyse) |
| `emblem.primary` | G | devlet | `normalizeIdentities` yeniden yazıyordu | kurulumda; ayrılıkçı / ardıl `col`'u sonradan değişir | yalnız `stateEmblem` (çizim `col` kullanır) | normalize | geçerli kayıtta korunur; geçersiz arma eskisi gibi normalize |
| `_incomeDetail` | B (enumerable değil) | **yok** | `economyTick(true)` | aylık | `aiWarBudget` "ağ kaybı" terimi | hep yok | **BLOKE / gizil** (§4): 3 kayıt × 360 gün 24 çağrı, sıfırdan farklı ağ terimi 0 |
| `fl`, `nf`, `fleetJournal` | D / K | üst düzey | — | olayda | filo | normalize | aynı |
| `G._structAt`, yapı indeksi, `TRADE_PATHS`, `AI_VIEW_CACHE`, `Commerce._tickMemo` | K / T | yok | yeniden kurulur | tick | rota / gelir | — | aynı sonuç (PERF.1 / PERF.2 eşdeğerlik testleri) |
| `mpVisible` (misafir aynası) | G | ayna | eski yeniden hesap yolu | — | misafir arayüzü | — | aday değiştirmez (A5) |

A/A gözlemci (`research/save8-genel-onarim0/aa-gozlemci.cjs`): gözlemcili ve çıplak koşu aynı tohum ve girdiyle gün gün RNG, `G.day`, stok, cephe ve Save8 bayt eşit (orta/6 s11 300 gün; ulu-9-s42-m180 60 gün). Serializer ve gözlemci salt okunur.

## 3. Kapı C — ekonomi / lüks / mod ilk gerçek tick ve ilk ay

**Durum: TAMAM (yeni kayıt) / KISMEN (eski v8).** Kök: yükleme ay ortasında `recalcMods` + `economyTick(true)` ile uygulanmış ekonomiyi güncel siyasetten yeniden kuruyordu (PR #95 vakası: kalkan 0,32 → 0,20, enerji neti +108 → −60 → −128). Aday Save8'de ZATEN bulunan uygulanmış alanları doğrulayıp geri koyar (`loadKeepCapture` / `loadKeepValid` / `loadKeepModsMatch` / `loadKeepRestore`, main.js). Siyasi kapılar (ambargo, savaş, liman, pakt) her çağrıda güncel durumdan okunur; korunan yalnız son uygulanmış iktisadi etkidir — aylık yenileme yine güncel siyaseti uygular.

Doğrulama (her devlet ayrı; biri tutmazsa yalnız o devlet K0 yeniden hesap yolunda):
- `mods`: 18 zorunlu anahtar sonlu, |değer| ≤ 1e6; kayıttaki durumla `recalcMods` sonucu ile aynı anahtar kümesi ve her mod / kapasite için |kayıt − taze| ≤ 0,3 + %5 (N'de ay içi zamana bağlı sapma ölçüldü: en çok çarpan 0,028, istikrar 0,19; 2400 örnek, 61 farklı). Sahte kalkan 50, hasar +0,9, kapasite 9999 → reddedilir (A4).
- `inc` 7 kaynak sonlu; `luxury` / `luxOwn` yalnız bilinen lüks ve `true`; her `luxury` ya `luxOwn` ya `luxImport` kaynaklı; `luxImport` veren başka, var olan devlet.
- `trade` / `_trCache` biçimi, `mul ∈ [0, TRADE_CAP]`; damgalar ≤ gün; `luxGrant` yalnız geçerli mal + başka var olan veren (aksi hâlde K0 temizleme yolu).
- Misafir aynası (`mpVisible`) korunmaz (A5).

Kanıt: A3 (ay ortası ambargo: yükleme uygulanmış lüks / mod / gelir / ticaret ağını erken düşürmez; ilk ay sonu ikisi de günceller), A10 (ay ortası elenen lüks veren: hak ve günlük ay sonuna kadar kayıttaki gibi), A1 / A2 (her yarım gün Save8 + RNG), E1–E3 (§6). İlk gerçek tick ve ilk gerçek ayda filo gücü, bakım, enerji / Etki, `tradeInfo` ve `EconomyLedger` aynı: Save8 SHA her yarım gün eşit olduğundan bunların hepsi (Save8'de) eşit; RNG eşit. Yüklemede RNG çekimi 0 (A9, E4 111/111). İkinci üretim / çift ödeme yok: yükleme stok değiştirmez (E4 stok 111/111), devam R2 = R = N.

Eski v8: kayıt p58 öncesi biçimlerden geliyorsa (ör. p37 `luxGrant` bonusu uygulanmamış) alanlar tutarlıysa korunur, bonus ilk aylık yenilemede gelir; tutarsız / geçersizse K0 yolu (L7: geçersiz kayıt temizlenir + bonus yüklemede). Eski kayıt için tam tarihsel eşdeğerlik iddia edilmez.

## 4. Kapı B — `sys._reach` (P0) ve karar raporu

**Durum: BLOKE (kullanıcı kararı gerekiyor).** Aday `_reach` davranışını K0'a göre DEĞİŞTİRMEDİ (yükleme yine `refreshReach` yapar, `runRecovery` yalnız `_reach` hiç yoksa yeniler); yeni bir yetki yolu eklenmedi, eskisi de kapanmadı.

**Doğal gecikme var.** `_reach` yalnız aylık `economyTick` başında (ve `borderFriction` / bazı olaylarda) yenilenir; Save8'e yazılmaz (sistem beyaz listesi). Ay ortasında odak (`setFocus`), kale / liman / karakol bitişi ya da sahiplik değişince N ay sonuna kadar ESKİ `_reach` ile oynar; R yüklemede yeniden hesaplar.
- Doğal ölçüm (`research/save8-genel-onarim0/reach-tani.cjs`, s500/16-s404-m180, 360 gün, her 5 gün kayıt anı): 72 kayıt anının 61'inde en az bir sistemde yükleme `_reach`'i N'den farklı (en çok 11 sistem); 6 anda `claimOf` sahibi değişen sistem (2) ve 7 devlet için `canEnter` farkı. Bu farklar çoğu kayıtta ilk ay yenilemesinde emilir: örn. gün 5480'de (5 sistem farklı) kaydedilip 240 gün devam eden N / R Save8 + RNG eşit (`nr.cjs` pre=80).
- Kontrollü (`reach-kontrollu.cjs`): ay ortası Garnizon odağı (ulu-9 s123 m120, s11 m120; tersi s11 m180) → R'de `claimOf` / `canEnter` / `isSupplyNode` N'den farklı; 60 gün içinde Save8 ayrışması gözlenmedi, ama ayrışmamanın garantisi yok (filo geçişi / ikmal o pencerede sınanırsa farklı karar verilir).
- Kalıcı negatif test: `tests/save8_genel_onarim0_test.js` A7 — ay ortası motorun kendi `setFocus`'u sonrası R `claimOf` / `canEnter` N'den farklı. Test farkın VARLIĞINI sabitler; kapandığı gün bu test güncellenmelidir.
- 500/42 tarihsel kayıt (E3) ve 100/9 / 500/16 matrisinde (E2) ay ortası kayıtların bir kısmında yüklemede 2–9 sistem `_reach` farkı var, ilk ay sonu yenilemesinden sonra hepsinde `_reach` + Save8 + RNG eşit (§6).

**Yetki etkisi.** Bayat pencerede R ile N farklı `canEnter` / ikmal / sınır teması görebilir; bu yeni bir yetkisiz geçiş YARATMAZ (R'nin gördüğü, N'nin bir sonraki ay sonunda göreceği güncel kuraldır) ama N ile aynı karar garantisi de yoktur. Ticari hak (PR #105 pakt transiti) askerî hakka dönüşmez: `canEnter` ticaret iznini okumaz (değişmedi). Oyuncu 0 görüşü (`G.vis`) aynı biçimde yüklemede yeniden kurulur; aday bu yeniden kurulumda `seen` / `nativeChart` / gözlem geçmişine yazmaz (K0 yazıyordu → kalıcı fark), ama bayat penceredeki görüş farkı kalır. Bu yüzden "sensör bilgisi farkı 0" iddia EDİLMEZ.

**Seçenekler (karar raporu).**
1. *Mevcut alanlardan türetme:* HAYIR. `_reach` = yarıçap (odak, yapılar, teknoloji, sahiplik o anki hâliyle) — son uygulanmış değer, ay içinde değişen girdilerin eski hâline bağlı; Save8'de bu eski hâl yok (odak değişim günü, yapı bitiş anı kaydedilmiyor). PR #95 sonucu yeniden doğrulandı: A7'de ay ortası `setFocus` sonrası kaydedilen Save8 yalnız YENİ odağı taşır; N'nin ay sonuna kadar kullandığı eski yarıçap kayıttaki hiçbir alandan hesaplanamaz.
2. *v8 geriye uyumlu isteğe bağlı ek alan (önerilen):* yeni kayıtta sistem başına uygulanmış yarıçap `sys[].rh` (sayı; 500 sistemde ≈4,5 KB JSON, 2,4 MB kaydın %0,2'si) + oyuncu görüşü `world.vis` (görünür sistem kimlikleri; sensör kümesi ayrı ise `world.svis`) + devlet başı ağ katkısı (`_incomeDetail` yerine `e.incNet`, yalnız AI'nın okuduğu ağ kaybı terimi). Doğrulama: sonlu, ≥0, sistem sayısı kadar; geçersiz / eksikse bugünkü `refreshReach` / `updateVision` yolu (eski v8 = bugünkü davranış, tam eşdeğerlik iddiası yok). Eski yapı (p58) yeni alanı sistem beyaz listesi yüzünden okumaz, kayıt yüklenir. MP aynası: `_reach` ve `world.vis` misafire GİTMEZ (ayna beyaz liste; misafir sınırları kendi görünür verisinden çizer) — gizlilik değişmez. Protokol / paket 4 değişmez (paket Save8'i olduğu gibi taşır). CPU: yazma O(sistem), okuma O(sistem), ölçülebilir değil.
3. *v9 + göç:* gereksiz; aynı alanlar v8'e isteğe bağlı eklenebiliyor, v9 eski yapıların kaydı açmasını keser.
4. *Odak / yapı değişince anında `refreshReach`:* REDDEDİLDİ. Kontrollü vakalar N'nin kendisinin değiştiğini gösteriyor (K0 kesintisiz oyunla farklı karar → E1 kapısı FAIL olur, AI / sınır dengesi değişir). Görev "yalnız K0 ile aynı kanıtlanırsa" der; kanıt tersini gösteriyor.

Karar gereken: seçenek 2'nin alanları (`sys[].rh`, `world.vis`, `e.incNet`) Save8 v8'e isteğe bağlı olarak eklensin mi? Onay olmadan uygulanmadı.

## 5. Kapı D — UI / AI önbellekleri salt okunur

**Durum: TAMAM.** TE4 kökü (PR #106): `UI.refresh` / `View.draw` güç ve baskı önbelleklerini (`_powAt` / `_pressAt`, `_powC` / `_press`) o günün değeriyle yazıyordu → panel açık / kapalı Save8 farkı (MP.8.8 ölçümü: 8 alan). Aday her iki giriş noktasını `aiWithPreservedPowerCache` içinde koşturur (`View.draw` → `_drawBody`, `UI.refresh` → `_refreshBody`; sarmalayıcı yalnız en dışta, özyineleme yok — faz83_3 / faz83_4 çizim sayıları aynı). Harita lojistik / operasyon görünüm önbellekleri enumerable olmayan alanlarda (`mapHideCache`).
- `tests/mp88_host_hash_test.js` beklentisi daraltıldı: UI.refresh artık HİÇ Save8 alanı yazmaz (K0: 8 alan; K0'da yeni beklenti FAIL — negatif kontrol, aday 5/0).
- A6: `UI.refresh` sistem / filo, `View.draw` seçili filo + lojistik, `runRecovery` → Save8 / RNG / `_reach` değişmez.
- AI_VIEW_CACHE / `viewFor` / `pure` / mkt.cap / mpEcon yolları değişmedi (PR #106 kuralı); misafire yabancı ekonomi gitmez (E6 gizlilik denetimleri).
- Reddedilen komut / aynı cid: MP host komut tabloları değişmedi; TE / TE500 / BR / LH / AM senaryoları (E6) ret sonrası 0 mutasyon ve aynı cid tek sonuç denetimlerini içerir.

## 6. Kapı E — N / R / R2 uzun süreklilik

**Durum: TAMAM (ölçülen her koşuda N = R = R2, Save8 + RNG).** Kilit adım aracı `research/save8-genel-onarim0/nr.cjs`: aynı Save8'den N (kesintisiz, kayıt anına kadar ön gün + sonra), R (kayıt anında serialize → yeni vm'de deserialize → devam) ve R2 (R'nin kaydından ikinci yükleme) her yarım gün Save8 SHA-256 + RNG karşılaştırılır; `GOZLEM=ay` ayrıca her ay sonu `_reach` karşılaştırır. Yüklemede `atLoad.save` = "yükle → kaydet = N'nin kaydı".

**E1 — 3 tohum × 36 ay, K0'a karşı** (`tests/save8_genel_onarim0_equivalence_test.js`, `STARS_CONTROL_ROOT` = `git archive bbd24e3c`, aday `223fa5d5`; `evidence/.../e1/e1-equivalence-aday.txt`): **9 / 0**. Tek oyunculu orta/6 tohum 11 / 23 / 42 ve ulu/9 tohum 404, 36 ay her ay Save8 + RNG K0 ile birebir (kesintisiz motor değişmedi); MP host (orta/5 + 2 uzak insan, 3 günde bir `MP.publish`) 36 ay birebir; K0'nun ay ortası kaydı (gün 315,5) adayda sürdürülünce 60 gün her yarım gün K0'nun KESİNTİSİZ oyunuyla birebir (K0'nun kendi yüklemesi gün 316'da ayrışıyor); K0'nun 60. ay Save8'i adayda yükle → kaydet bayt eşit (K0'nun kendisinde farklı — negatif kontrol).

**E2 — 100/9 ve 500/16 × tohum 11 / 42 / 123 / 404 × ay 30 / 60 / 120 / 180 / 204 / 240**, her kesitte ay sonu (p0) ve ay ortası +15,5 gün (p15.5) kayıt (`research/save8-genel-onarim0/kesit-uret.cjs` + `matris.sh`; aday `223fa5d5`; `evidence/.../e2/`):

| Matris | Satır | N = R = R2 (Save8 + RNG, sonda) | yükleme anında Save8 / RNG = N | sonradan Save8 ilk farkı | yüklemede `_reach` bayat |
|---|---|---|---|---|---|
| 100/9, 90 gün | 42 | **42 / 42** | 42 / 42 | 0 | 9 satır, en çok 2 sistem; hepsi ilk ay sonu eşit |
| 500/16, 60 gün | 48 | **48 / 48** | 48 / 48 | 0 | 18 satır, en çok 6 sistem; hepsi ilk ay sonu eşit |

100/9 tohum 404 kampanyası 120. ayda bitti (oyuncu elendi) → 180 / 204 / 240 kesiti yok (42 = 48 − 6). 500/16'nın ilk iki satırı commit sınırında koştuğu için `223fa5d5` üzerinde yeniden koşuldu (eşit); 100/9 matrisi de `223fa5d5` üzerinde baştan yeniden koşuldu (42 / 42, önceki `11cde553` koşusu da 42 / 42).

**E3 — 500/42 ay 180 tarihsel kayıt** (SHA `acd39f23…`; PR #94 / #95 vakası; 720 gün devam, görevdeki gün 6069 / 6090 dahil; `evidence/.../e3/`):

| Kayıt anı | K0 yükle → kaydet | K0 N / R (sonda) | Aday yükle → kaydet | Aday N = R = R2 (Save8 + RNG) |
|---|---|---|---|---|
| gün 5400 (ay sonu) | 21 alan farklı (devlet 2: enerji neti −60 → −128, bakım, `_powC`) | eşit (fark emiliyor) | **eşit** | **eşit** |
| gün 5426,5 | 40.082 alan (ticaret ağı, gelir, mod, damgalar) | **farklı** (RNG aynı, dünya farklı) | **eşit** | **eşit** (yüklemede 9 sistem `_reach` bayat, ilk ay sonu eşit) |
| gün 5430 (ay sınırı sonrası) | 9.576 alan | **farklı** | **eşit** | **eşit** |

PR #95'in "kalkan 0,32 → 0,20, enerji +108 → −60 → −128" zinciri adayda oluşmuyor: yükleme uygulanmış ekonomiyi korur, aylık yenileme N ile aynı günde aynı değeri üretir.

**Kontrollü negatif test** (Kapı B): `_reach` ay ortası değişince R'nin `claimOf` / `canEnter`'ı ilk ay sonuna kadar N'den farklı (A7). Ölçülen hiçbir E1–E3 koşusunda bu pencere Save8 / RNG ayrışmasına dönüşmedi, ama garantisi yok (§4).

## 7. Kapı F — eski Save8 ve düşmanca girdi (E4)

**Durum: TAMAM (açma / güvenlik / çökme) · KISMEN (eski kayıt için tam tarihsel eşdeğerlik iddia edilmez).**

E4 eski kayıt taraması (`research/save8-genel-onarim0/eski-kayit.cjs`, depodaki **111** Save8 v8 dosyası: p13–p62 kanıt kayıtları, MP host / misafir `.sav`, test fikstürleri; aday `223fa5d5` ve K0 aynı dosyada; `evidence/save8-genel-onarim0/eski-kayit/eski-kayit-223fa5d5.json`, önceki koşu `-11cde553.json`):

| Ölçüt | Aday | K0 |
|---|---|---|
| yüklenir (kabul / ret K0 ile aynı) | 111 / 111 | 111 / 111 |
| yükleme RNG'yi değiştirmez | 111 / 111 | 111 / 111 |
| yükleme stok değiştirmez (çoğaltma yok) | 111 / 111 | 111 / 111 |
| yükle → kaydet → yükle → kaydet kararlı | **111 / 111** | 35 / 111 |
| yükle → kaydet = dosya (bayt) | **44 / 111** | 0 / 111 |
| 30 gün devam, çökme yok, sonlu stok | **111 / 111** | 110 / 111 (p36 MP host kaydı `instInfoRows` TypeError — düzeltildi, A11) |
| otoriter bölüm (commerce / warLedger / world / campaign / filo) yüklemede aday = K0 | 83 / 111 | |

**Dosyaya bayt eşit olmayan 67 kayıt** (`eski-kayit/dosya-farki-67.json`, `yukle-kaydet.cjs` ile alan düzeyinde): 12'si yalnız biçim (girintili JSON fikstürü / alan sırası, 0 yaprak farkı); 46'sı P59 göçü (bekleyen anlık mal teklifi `status/why/finished` → `invalid`); geri kalanlar eski sürüm göçleri (gelen kutusu / olay kartı biçimi, `fed.treasury → fund.ala`, kapalı korsan onarımı `simulation.nests/wildId`, sevkiyat `delivery.hold`, `viewPrefs`). Ekonomi farkı yalnız 3 eski fikstürde (`96h9/seed11-month79-escort.save`, `stars-2210-06.sav.json`, `stars-96c-cargo.sav.json`; p58 öncesi biçim): kayıt doğrulamayı geçmiyor → bilinçli olarak K0 yeniden hesap yolu. 4 eski kayıtta (`beta-scale0` 500/16 m120 × 2, `beta-war-fix0` 100-99, `stratejik-talep1` p3) yalnız `_persAt` damgası yenilenir: kayıttaki mizaç değeri bugünkü kurala göre değişmiş (eski sürüm kuralı), damga yalnız değer aynıysa korunur. p36 MP host kaydında `col.shock` göçü. Bunların hiçbiri aynı sürümün kesintisiz oyununda oluşan bir fark değildir; bu fazda değiştirilmedi.

Otoriter bölümün 28 kayıtta K0'dan farklı olması yükleme anında değil: K0 yüklemede güncel ekonomiyi yeniden kurduğu için 30 gün sonraki gelecek ayrışıyor; aday kaydı yazıldığı biçimde sürdürür. Eski kayıtta (ör. p37 `luxGrant` bonusu hiç uygulanmamış) tarihsel geçmiş tahmin edilmez: tutarlı alanlar korunur, bonus ilk aylık yenilemede gelir; tutarsızsa K0 yolu.

**Düşmanca girdi** (`tests/save8_genel_onarim0_test.js` A4 / A9): sahte `_reach` (yok sayılır, yükleme yeniden hesaplar), sahte sistem sahibi 999 (zarf `system` reddi; K0'da `wildTurn` çöküyordu), null / metin stok, ölü devlete ticaret bağı, dizi `mods`, metin `inc`, kalkan 50 / hasar +0,9 / kapasite 9999, kaynaksız lüks, kendinden ithal, geçersiz `luxGrant` → çökme yok, yükleme RNG çekmez, bozuk devlet K0 yeniden hesap yoluna düşer (yalnız o devlet), 30 gün sonra stok / mod sonlu, sahte sınır yetkisi yok.

## 8. Kapı G — MP gerçek oda dönüşü / gizlilik (E5, E6)

**Durum: TAMAM (otomasyon; gerçek cihaz / WAN NOT RUN).** Bütün Chromium testleri SIRAYLA, üretim relay süreci + TLS vekili + oyuncu başına kesilebilir hat, ayrı Chromium profilleri, gerçek STARS misafir arayüzü (`research/ticaret-saha-mp-tamamlama0/regresyon.sh`, aday `223fa5d5`; `evidence/save8-genel-onarim0/chromium/<senaryo>.txt` + dizin). Zaman aşımı artırılmadı.

| Senaryo | Kapsam (Save8 / dönüş açısından) | Aday |
|---|---|---|
| DA (100/9) | aynı oda kopma / sessiz ölüm / sekme / arka plan / host kopması; aynı cid tek uygulama; oyuncuya özel olay | 9 / 0 |
| DB (100/9) | OYUNU KAYDET → H / B / C / relay kapanır → yeni relay → yeni oda (farklı kod); 30 gün misafirsiz; aynı devlet / koltuk / sensör haritası; aynı girdi → aynı gün / RNG | 9 / 0 |
| N | ağ kopmaları | 9 / 0 |
| R (orta, 6 + 6 ay) | kayıt → bütün süreçler kapanır → devam; bekleyen teklif tam bir kez | 5 / 0 |
| J | kayıt → yeni oda → host tek başına; olay / anomali korunur; ilk gemi siparişi + aynı cid tek | 5 / 0 |
| I (500 / 16 AI / host + 2 misafir, 8 dk gerçek döngü) | pencere / arka plan / kopma yakalama, görsel tutarlılık | 4 / 0 |
| TD / TD500 | ticaret izni / kargo / borsa; TD7 Save8 → yeni oda, ticaret kayıtları birebir, konvoy tek teslim | 10 / 0 · 10 / 0 |
| **TR** (E5) | yolda kargo → host kaydeder → relay yeniden → yeni oda DEVAM ET: sözleşme / konvoy / makbuz / stok birebir; kargo bir kez teslim, 60 gün sonra ikinci teslim yok | 6 / 0 |
| TE / TE500 | istasyon hediyesi, ham ret komutları: öncesi / sonrası Save8 + RNG birebir, aynı cid tek sonuç; **TE4 kök deneyi** | 6 / 0 · 6 / 0 (ilk koşu 5 / 1: aşağıda) |
| TEK0 (K0 relay, negatif kontrol) | aynı TE4 | 5 / 1 (K0'da arayüz yenilemesi 22 alan `_powAt / _pressAt` yazar) |
| BR / BR500 | borsa misafir `mkt.cap` | 7 / 0 · 7 / 0 |
| LH / LH500 | liman harita seçimi | 8 / 0 · 8 / 0 |
| AM / AM500 | ambargo | 7 / 0 · 7 / 0 |
| BS / BI / BZ / TI / CB | borsa sade / ilan / süresiz, ticaret istasyonu, konsey borsa | 6 / 0 · 7 / 0 · 6 / 0 · 2 / 0 · 3 / 0 |
| BP | bilim paneli MP | 6 / 0 |
| U / V | MP-DIPLO5 (lüks hakkı / spynet / barıştırma), MP-WARON0 (savaş sözü) | 8 / 0 · 7 / 0 |
| PWA (`browser-96h10.cjs`) | gerçek Chromium + PWA, gerçek Save8 yükleme | 27 PASS / 0 FAIL |
| SP bilim paneli | `browser-bilim-panel-yenileme0-sp.cjs` | 30 / 0 |
| SP U / V mobil (DPR 2, 800×360 / 844×390 / 915×412) | `browser-ticaret-son-eksikler0-sp.cjs`, `browser-ticaret-tamamlama0-sp.cjs` | 27 / 0 · 15 / 0 |

**TE4 değişikliği (gevşetme değil, ters çevirme):** PR #106'nın TE4 kök deneyi "eskimiş güç önbelleğinde arayüz yenilemesi Save8 damgası YAZAR" diye K0 kusurunu pozitif iddia ediyordu; bu faz kusuru düzelttiği için (Kapı D) ilk koşu 5 / 1 FAIL verdi (`TE-ilk-eski-beklenti.txt`, `TE500-ilk-eski-beklenti.txt`, `TE4 KÖK {"ui":false,"n":0}`). Yardımcı (`tests/helpers/ticaret-acil-eksikler0-mp.cjs`) artık arayüz yolunun eskimiş gücü yine yeniden hesapladığını (yığın kaydı boş değil — deney boşa çalışmıyor) VE Save8'e hiç alan yazmadığını iddia eder; geri kalan bütün TE4 iddiaları (ret komutlarında tam Save8 + RNG eşitliği, aynı cid, +600 ms sonu aynı) aynen. K0'da yeni iddia FAIL (TEK0).

**Gizlilik:** misafir aynası (`mpVisible`) yükleme koruma yolunu kullanmaz (A5: eski yeniden hesap yolu); ayna beyaz listesi / `mpEcon` / `mkt.cap` / `viewFor` değişmedi; TD / TD500 / BR / AM senaryolarındaki gizlilik iddiaları (C'de B'nin mpEcon'u yok, yabancı ekonomi yok) PASS. `_reach` ve `G.vis` misafire gitmiyor (değişmedi). MP protokolü / paket 4 / ayna alanları değişmedi.

## 9. Kapı H — regresyon (E7)

**Durum: TAMAM (yeni FAIL 0).**

Tam koşu (`node tests/run-all.js`, 3 işçi, aday `18b72585` git worktree; `evidence/save8-genel-onarim0/node/runall-aday.txt`): **SUITES 285 · GEÇEN 7.105 · KALAN 49 · 19 eşdeğerlik paketi NOT RUN** (`STARS_CONTROL_ROOT` yok). K0 (`bbd24e3c`): 283 / 7.095 / 49 / 18 NOT RUN. Fark: bu fazın iki yeni paketi (`save8_genel_onarim0_test.js`, `_equivalence_test.js` — ikincisi run-all'da NOT RUN, ayrıca koşuldu). FAIL veren 13 paket ve 49 vaka satırı K0 ile **bire bir aynı** (`fail-vaka-aday.txt` ↔ `fail-vaka-k0.txt`, `karsilastirma.txt`): eski bilinen FAIL'ler (faz95d Node v22 coğrafya, faz85e, faz96h*, beta_fed_found0_events a5 …), bu fazdan bağımsız, silinmedi.

Sonraki iki commit (`11cde553`, `223fa5d5`) sonrası etkilenen paketler hedefli yeniden koşuldu (hepsi aday; FAIL olanlar K0'da aynı sayıda):

| Paket | Aday | Not |
|---|---|---|
| `save8_genel_onarim0_test.js` | 11 / 0 | K0 negatif kontrol: §0 dipnotu |
| `save8_genel_onarim0_equivalence_test.js` (`STARS_CONTROL_ROOT`=K0) | 9 / 0 | E1 |
| `mp88_host_hash_test.js` | 5 / 0 | K0 4 / 1 (yeni beklenti: UI.refresh 0 alan yazar) |
| `faz96gd1_federation_budget_test.js` | 19 / 0 | K0 19 / 0 (AFL-1 ön koşulu açık) |
| `mp_diplo5_lux_test.js` | 10 / 0 | L7 geçersiz luxGrant temizliği |
| `faz85a / b / c / d / f` | 177 / 136 / 144 / 187 / 168 — 0 FAIL | harita koruması (reviewed adaptör) |
| `faz83_2 / 3 / 4`, `faz86c_*`, `faz91d` | 0 FAIL | çizim sayısı, harita kilidi |
| `mp1_relay_test.js` | 14 / 0 | manifest SHA |
| `bilim_panel_yenileme0`, `faz93d`, `faz95c1_ui`, `faz95e_ui_save`, `faz96h0`, `faz86c_4h_r1`, `mp_sync_fed0_agenda` | 0 FAIL | UI.refresh sarmalayıcısı |
| `faz96h31` 14 / 1, `beta_fed_found0_events` 10 / 1 | K0 ile aynı vaka | eski FAIL |

`python3 tools/verify-release.py`: DOĞRULANDI (19 dosya, build 96h10p58; manifest yalnız SHA). run-all yan etki dosyaları (audit PNG / JSON) geri alındı.

## 10. Kapı I — CPU (E8)

**Durum: TAMAM (yükleme / kayıt / ilk adım / ilk ay / yayın) · KISMEN (kare: doğrudan maliyet karenin %1,5–3'ü, Chromium ölçümü karar veremeyecek kadar gürültülü).** Bütün ölçümler sessiz makinede (başka test yokken), aynı Node süreci, ABBA, gerçek saat; ham çıktılar `evidence/save8-genel-onarim0/cpu/`.

**Yükleme / kayıt / ilk yarım gün / ilk ay** (`research/save8-genel-onarim0/yukleme-abba.cjs`, N=8, K0 ↔ aday ve aday A/A; p50 farkı):

| Kayıt | yükleme | kayıt (serialize) | ilk yarım gün | ilk ay |
|---|---|---|---|---|
| 100/9 s11 m120 — K0 → aday | +%0,5 | +%5,4 | +%3,9 | +%6,9 |
| 100/9 s11 m120 — A/A | +%4,8 | −%1,9 | −%0,4 | +%0,9 |
| 500/16 s404 m120 — K0 → aday | +%1,3 | −%6,3 | +%5,9 | +%0,7 |
| 500/16 s404 m120 — A/A | +%2,3 | +%1,1 | +%5,2 | −%2,5 |
| 500/16 s404 m180 — K0 → aday | +%0,5 | −%3,7 | −%6,6 | %0,0 |
| 500/16 s404 m180 — A/A | +%4,6 | +%0,5 | −%0,2 | +%3,3 |

Yükleme (`loadKeep*` doğrulaması dahil) p50 ≤ +%1,3, A/A bandı ±%4,8. Kayıt / ilk adım / ilk ay farkları iki yönde ve A/A bandında; ilk ayda K0 ile aday FARKLI dünyalar oynar (K0 yüklemede ekonomiyi yeniden kurar, ay sonu Save8 farklı), bu yüzden ay maliyeti karşılaştırması yalnız kaba göstergedir.

**MP host yayını** (`research/save8-genel-onarim0/yayin-abba-taze.cjs`: aynı tohumdan yeni oyun + 60 ay kesintisiz → iki kol AYNI dünya, blokların 16 / 16'sı Save8 + RNG eşit; N=16 blok × 5 gün, host + 2 uzak insan, borsa açık; iki tekrar):

| | 100/9 p50 | 100/9 p95 | 500/16 p50 | 500/16 p95 |
|---|---|---|---|---|
| K0 → aday, tekrar 1 / 2 | −%2,8 / −%1,9 | −%4,9 / −%4,4 | +%2,2 / +%3,7 | +%6,8 / +%0,4 |
| A/A, tekrar 1 / 2 | −%0,7 / %0,0 | −%5,0 / −%2,2 | −%2,9 / −%1,4 | −%4,7 / −%0,2 |

Kayıttan yayın ölçümü (`yayin-abba.cjs`) K0 ile aday farklı dünya yayınladığı için (bloklar 0 / 8 eşit) karar ölçümü olarak kullanılmadı; ham çıktısı yine kanıtta.

**Kare** (`View.draw`): Chromium `perf-frame-kayit.cjs` değerleri 0,4–1,1 ms, 0,1 ms çözünürlükte; A/A (aynı kod) p50 ±%17, p95 +%40 → karar ölçümü değil (ham: `frame-*.json`). Node ABBA (`research/save8-genel-onarim0/cizim-abba.cjs`, sahte canvas, N=12 × 200 kare): K0 → aday p50 +%4,4…+%8,7 (6 kip / kayıt), A/A −%0,1…+%9,8. Ayrıştırma: aynı aday kodunda sarmalayıcı açık ↔ kapalı ABBA −%7,6…+%4,6 (iki yönde, `cizim-sarmal-acik-kapali.txt`); sarmalayıcının kendisi 7,6 µs (11 devlet) / 14,3 µs (21 devlet) = 0,5–0,8 ms'lik karenin %1,5–2,8'i; çizim yolunda kare başına `totalPower` / `borderPressure` çağrısı K0'da da adayda da 0 (`research/save8-genel-onarim0/cizim-cagri-say.cjs`). Yalnız değişince geri yükleyen daha ucuz varyant (4,7 / 8,3 µs) ölçüldü, kazanç karenin %1'inden az olduğu için uygulanmadı.

## 11. Kapı J — NOT RUN

Fiziksel Android, gerçek WAN / LAN, canlı Render: **NOT RUN**. Otomasyon saha kabulü değildir.

## 12. Değişen dosyalar

Çalışma zamanı (yalnız bunlar; manifest yalnız SHA, `python3 tools/verify-release.py` DOĞRULANDI, build 96h10p58):

| Dosya | Değişiklik |
|---|---|
| `main.js` | `LOAD_KEEP_FIELDS` / `LOAD_KEEP_DEAD`, `loadKeepValid` / `loadKeepModsMatch` / `loadKeepCapture` / `loadKeepRestore` (uygulanmış ekonomi, AI damgaları, mizaç damgası, `luxGrant` / `luxGrantLog`, elenmiş devletin donmuş önbellek / mod / kapasite), `LOAD_VIEW_ONLY` + `updateVision(mark)` / `refreshSharedVision(mark)`, `normalizeIdentities(load)` + `emblemLoadKeep`, `runRecovery` `_reach`'i yalnız yoksa yeniler, `validSaveEnvelope` `sys[].o` denetimi |
| `ui.js` | `refresh` → `_refreshBody` (`aiWithPreservedPowerCache`, özyineleme yok); `instInfoRows` const atama çökmesi |
| `map.js` | `draw` → `_drawBody` (aynı sarmal), `mapHideCache` (görünüm önbellekleri enumerable değil) |
| `news.js`, `inbox.js`, `diplomacy.js` | restore / yanıt alan sırası korunur (yükle → kaydet bayt) |
| `RELEASE-MANIFEST.json` | yalnız 6 dosyanın SHA-256'sı |

Testler: `tests/save8_genel_onarim0_test.js` (11; K0 0 / 11), `tests/save8_genel_onarim0_equivalence_test.js` (9; `STARS_CONTROL_ROOT`), `tests/mp88_host_hash_test.js` (UI.refresh 0 alan; K0 4 / 1), `tests/faz96gd1_federation_budget_test.js` (AFL-1 ön koşulu açık), `tests/helpers/ticaret-acil-eksikler0-mp.cjs` (TE4 kök deneyi ters iddia; K0 TEK0 FAIL), koruma `tests/helpers/save8-genel-onarim0-reviewed.{json,cjs}` + `map-preservation.js` başı, üretici `tools/save8-onarim0-reviewed-gen.cjs`.

Araçlar `research/save8-genel-onarim0/`: `nr.cjs` (N / R / R2 kilit adım), `matris.sh`, `kesit-uret.cjs`, `yukle-kaydet.cjs`, `eski-kayit.cjs`, `reach-tani.cjs`, `reach-kontrollu.cjs`, `aa-gozlemci.cjs`, `ui-yazma-tani.cjs`, `sira-fark.cjs`, `gidis-tara.cjs`, `koru-say.cjs`, `gelir-dokum-tani.cjs`, `yukleme-abba.cjs`, `yayin-abba-taze.cjs`.

Kanıt `reports/codex/evidence/save8-genel-onarim0/`: `node/` (run-all, FAIL vaka karşılaştırması), `e1/`, `e2/`, `e3/`, `eski-kayit/`, `reach/`, `yukle-kaydet/`, `chromium/` (her senaryo `.txt` + dizin), `cpu/`, `test-k0-negatif.txt`.

Dokunulmayanlar: `ai.js`, `economy.js`, `commerce.js`, `combat.js`, MP istemci / relay / `mp-core` / `mirror.js`, Save8 şeması, paket 4 / protokol 1, sürüm / ZIP / etiket, main, Render.

## 13. Açık kalanlar

1. **Kapı B — kullanıcı kararı:** `sys._reach`, `G.vis` / `G._sensorVision`, `_incomeDetail` Save8'de yok. Önerilen isteğe bağlı v8 alanları `sys[].rh`, `world.vis` (+ gerekirse `world.svis`), `e.incNet` (§4). Onay gelirse: alanlar yazılır + doğrulanır (eksik / geçersiz → bugünkü yol), A7 "fark yok"a çevrilir, E2 / E3 yeniden koşulur. Onaysız uygulanmadı.
2. **AFL-1 (AI kuralı, değiştirilmedi):** `ai.js aiFedLawForecast` "önce"yi bayat `_trCache`'ten, "sonra"yı taze ticaretle hesaplar → ay içinde bayat ticaret önbelleğinde tahmin enerjiye uydurma fark yazar (N'de de). Ayrı faz.
3. Eski v8 kayıtları için tam tarihsel eşdeğerlik iddia edilmez (eksik geçmiş tahmin edilmez); tutarsız kayıt devlet başına K0 yeniden hesap yoluna düşer.
4. Önceki fazdan açık: D-1, E-1, P62 (P62 `_reach` = bu fazın Kapı B'si).
5. Saha: fiziksel Android, gerçek WAN / LAN, canlı Render NOT RUN.
