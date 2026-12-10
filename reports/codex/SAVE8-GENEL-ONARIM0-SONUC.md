# SAVE8-GENEL-ONARIM.0 — sonuç

Görev: `SAVE8-GENEL-ONARIM0.md` (görev dalı `claude/stars-save8-genel-onarim0-gorev` @ `544b0864`). Sabit taban K0 = PR #106 `bbd24e3c81ecc402f6cb4415cb7f40e2378d2a8f`. Çalışma dalı `claude/stars-save8-genel-onarim0`. Kimlik değişmedi: 96h10p58 / MP.8.9b57, Save8 v8, MP paket 4, protokol 1. Yeni Save8 alanı yok, v9 yok, ZIP / etiket / sürüm yok, main / Render dokunulmadı. Manifest yalnız SHA.

Kaynaklar: PR #94 / #95 Save8 araştırmaları (alan sınıfları, 500/42 gün 5426,5 / 5430 / 6069 vakası), PR #106 TE4 / TD7 bulguları.

## 0. Kapı tablosu

⟨KAPI-TABLOSU⟩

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

⟨KAPI-E⟩

## 7. Kapı F — eski Save8 ve düşmanca girdi (E4)

⟨KAPI-F⟩

## 8. Kapı G — MP gerçek oda dönüşü / gizlilik (E5, E6)

⟨KAPI-G⟩

## 9. Kapı H — regresyon (E7)

⟨KAPI-H⟩

## 10. Kapı I — CPU (E8)

⟨KAPI-I⟩

## 11. Kapı J — NOT RUN

Fiziksel Android, gerçek WAN / LAN, canlı Render: **NOT RUN**. Otomasyon saha kabulü değildir.

## 12. Değişen dosyalar

⟨DOSYALAR⟩

## 13. Açık kalanlar

⟨ACIK⟩
