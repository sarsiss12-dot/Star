# SAVE8-GENEL-ONARIM.0 — sonuç

Sabit kontrol K0, PR #106 kaynak commit’i `bbd24e3c81ecc402f6cb4415cb7f40e2378d2a8f`. Görev dalı `claude/stars-save8-genel-onarim0-gorev`, `544b08641730e95039a18f3b85988c19091d703b`. Codex, çalışma dalı `claude/stars-save8-genel-onarim0` üzerindeki sekiz Claude commit’ini `9f13ac5a77c10a652a1df2bd068c8815dcee62ea` HEAD’inden devraldı. Doğrulanan ürün kaynak commit’i `395697fa425347efae54d5b7b65e3f68debe6e62`. Son kanıt ve rapor commit’i taslak PR’ın HEAD’inde. Oyun 96h10p58 / MP.8.9b57, Save8 v8, MP paket 4, protokol 1. [Görev belgesi](../../SAVE8-GENEL-ONARIM0.md) · [Taslak PR #107](https://github.com/sarsiss12-dot/Star/pull/107)

Kaynaklar: PR #94 / #95 Save8 araştırmaları (alan sınıfları, 500/42 gün 5426,5 / 5430 / 6069 vakası), PR #106 TE4 / TD7 bulguları.

## 0. Kapı tablosu

| Kapı | Durum | Kanıt |
|---|---|---|
| A · Alan envanteri ve negatif kontrol | TAMAM | Aday 12/0, devralınan aday aynı paket 11/1. K0 arşivinde önceki paket 0/11. Alan sınıfları §2. |
| B · Askerî sınır ve ikmal | BLOKE | A7’de baytlar eşitken `claimOf` ve `canEnter` farklı. §4’teki kayıt alanları için karar gerekir. |
| C · Uygulanmış ekonomi, lüks ve filo modları | TAMAM, doğrulanan mevcut alanlar | A3/A10 ve 500/42. Kayıtta bulunmayan girdiler §4’te. |
| D · Arayüz ve komut saflığı | TAMAM, hedefli kontroller | A6, K0/aday TE4 ve host hash. Tekrarlar §8’de. |
| E · N/R/R2 uzun süreklilik | KISMEN | Matris 48/48 çalıştı. 22 kontrol noktasında Save8 ayrıştı. 240/240 RNG eşit. §6 |
| F · Eski kayıt ve bozuk girdi | TAMAM | 42 arşiv yüklemesi ve devam, zarf 6/0. §7 |
| G · Chromium, relay ve gizlilik | TAMAM | Aday 32/32 yerel Chromium koşusu, TE4 tekrarları 6/6. §8 |
| H · Regresyon | KISMEN | 285 paketlik ham taramada 11 zaman aşımı. Doğrudan tekrarlar ve süre eşiği §9’da. |
| I · CPU ve kare maliyeti | KISMEN | A/A oynaklığı ve ilk yarım gün p95 §10’da. |
| J · Fiziksel cihaz ve ağ | NOT RUN | §11 |

**Genel kabul KISMEN.** Hedefli testlerde uygulanmış gelir, mod, lüks, ticaret ve bakım korunuyor. Sunum testlerinde `UI.refresh`, `View.draw` ve geçerli sınır indeksi bulunan `runRecovery` Save8 ve RNG yazmıyor. Doğal matris 48/48 tamamlandı. Tohum 11’in 240. ayındaki ilk kayıt ayrışması, iki AI ilişki değerinin JSON’da `NaN` iken `null` olmasıyla ilgili. Canlı görüşün yüklemede erken açılması ayrı bir bulgu. Kesintisiz oyun ve performans kapıları açık. [Mimari karar](#4-kapı-b--sys_reach-p0-ve-karar-raporu) · [Uzun kampanya](#6-kapı-e--n--r--r2-uzun-süreklilik)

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
- `trade` ve `_trCache` için `mul ∈ [0, TRADE_CAP]`, geçerli sistem uçları ve varsa geçerli sistem kimliklerinden oluşan `path` aranır. Bozuk bir kayıtlı hat, devralınan adayda `View.draw` içinde `G.sys[id].x` okumasını çökertiyordu. A12 eski yeniden hesap yoluna düşen tek devleti, değişmeyen stok ve RNG’yi, çizimin tamamlanmasını doğruluyor. Damgalar kayıt gününü aşamaz. `luxGrant` geçerli mal ve mevcut başka bir devlet ister. [Ham negatif kontrol](evidence/save8-genel-onarim0/hedefli/bozuk-hat-once.log)
- Misafir aynası (`mpVisible`) korunmaz (A5).

A3’te ay ortası ambargo sonrasında lüks ve ekonomik etkiler ilk ay sonuna kadar korunuyor. A10’da elenen lüks sağlayıcısına ait hak ve günlük yine ilk ay sonunda güncelleniyor. A1 ve A2 yarım günlük Save8 ve RNG eşitliğini, E3 filo gücü ve ülke kasasını doğrudan, E4 eski kayıt stoklarını ve RNG’yi ölçüyor. [Hedefli test](evidence/save8-genel-onarim0/hedefli/save8_genel_onarim0.log)

Eski v8: kayıt p58 öncesi biçimlerden geliyorsa (ör. p37 `luxGrant` bonusu uygulanmamış) alanlar tutarlıysa korunur, bonus ilk aylık yenilemede gelir; tutarsız / geçersizse K0 yolu (L7: geçersiz kayıt temizlenir + bonus yüklemede). Eski kayıt için tam tarihsel eşdeğerlik iddia edilmez.

## 4. Kapı B — `sys._reach` (P0) ve karar raporu

**Durum: BLOKE (kullanıcı kararı gerekiyor).** Aday `_reach` davranışını K0'a göre DEĞİŞTİRMEDİ (yükleme yine `refreshReach` yapar, `runRecovery` yalnız `_reach` hiç yoksa yeniler); yeni bir yetki yolu eklenmedi, eskisi de kapanmadı.

**Doğal gecikme var.** `_reach` yalnız aylık `economyTick` başında (ve `borderFriction` / bazı olaylarda) yenilenir; Save8'e yazılmaz (sistem beyaz listesi). Ay ortasında odak (`setFocus`), kale / liman / karakol bitişi ya da sahiplik değişince N ay sonuna kadar ESKİ `_reach` ile oynar; R yüklemede yeniden hesaplar.
- Doğal ölçüm (`research/save8-genel-onarim0/reach-tani.cjs`, s500/16-s404-m180, 360 gün, her 5 gün kayıt anı): 72 kayıt anının 61'inde en az bir sistemde yükleme `_reach`'i N'den farklı (en çok 11 sistem); 6 anda `claimOf` sahibi değişen sistem (2) ve 7 devlet için `canEnter` farkı. Bu farklar çoğu kayıtta ilk ay yenilemesinde emilir: örn. gün 5480'de (5 sistem farklı) kaydedilip 240 gün devam eden N / R Save8 + RNG eşit (`nr.cjs` pre=80).
- Kontrollü (`reach-kontrollu.cjs`): ay ortası Garnizon odağı (ulu-9 s123 m120, s11 m120; tersi s11 m180) → R'de `claimOf` / `canEnter` / `isSupplyNode` N'den farklı; 60 gün içinde Save8 ayrışması gözlenmedi, ama ayrışmamanın garantisi yok (filo geçişi / ikmal o pencerede sınanırsa farklı karar verilir).
- Kalıcı negatif test: `tests/save8_genel_onarim0_test.js` A7 — ay ortası motorun kendi `setFocus`'u sonrası R `claimOf` / `canEnter` N'den farklı. Test farkın VARLIĞINI sabitler; kapandığı gün bu test güncellenmelidir.
- Tarihsel 500/42 kaydının gün 5426,5 anında dokuz sistemin `_reach` değeri farklı (§6). Doğal matris, kaydedilen durum ile kayda girmeyen sınır ve görüş girdilerinin sonuçlarını ayrı gösteriyor.

**Yetki etkisi.** Ay ortasında `canEnter`, ikmal ve sınır teması kararları farklılaşabilir. R, denetimi güncel koloniler ve inşaatlarla yeniden hesaplar. Kontrollü Garnizon örneğinde kesintisiz oyunda sistem sahipsizken yüklemeden sonra devlet 1’in sınırına giriyor. `canEnter` askerî girişte ticari transit iznini okumuyor. Oyuncu 0 görüşü (`G.vis`) yüklemede yeniden kuruluyor. Aday bu adımda `seen`, `nativeChart` ve gözlem geçmişine yazmıyor. Canlı görüşteki olası fark sürüyor. [Sınır deneyleri](evidence/save8-genel-onarim0/reach/)

**Seçenekler (karar raporu).**
1. *Mevcut alanlardan türetme:* HAYIR. `_reach` = yarıçap (odak, yapılar, teknoloji, sahiplik o anki hâliyle) — son uygulanmış değer, ay içinde değişen girdilerin eski hâline bağlı; Save8'de bu eski hâl yok (odak değişim günü, yapı bitiş anı kaydedilmiyor). PR #95 sonucu yeniden doğrulandı: A7'de ay ortası `setFocus` sonrası kaydedilen Save8 yalnız YENİ odağı taşır; N'nin ay sonuna kadar kullandığı eski yarıçap kayıttaki hiçbir alandan hesaplanamaz.
2. *v8 geriye uyumlu isteğe bağlı ek alan (önerilen).* Onaydan sonra yeni kayıtta sistem başına uygulanmış yarıçap `sys[].rh`, oyuncunun görünür sistem kimlikleri `world.vis` ve gerekiyorsa sağlayıcı başına yetkili sensör kümesi `world.svis` değerlendirilebilir. Devlet başına `e.incNet` için AI’nın okuduğu ağ kaybı teriminin kalıcı olması yeterli olur. Yarıçap sonlu ve motorun değer aralığında olmalı. Görüş kimlikleri ve sağlayıcı hakları doğrulanmalı. Eksik veya geçersiz alanda mevcut yeniden hesap yolu kullanılmalı. Ayna beyaz listesinde host alanları açıkça dışarıda bırakılmalı. Save8 v8, paket 4 ve protokol 1 ile çift yönlü test gerekli. Beklenen iş sistem sayısı ve görüş kümesi boyutuyla doğrusal. Bu tasarımın gerçek serileştirme boyutu ve CPU maliyeti henüz ölçülmedi.
3. *v9 + göç:* gereksiz; aynı alanlar v8'e isteğe bağlı eklenebiliyor, v9 eski yapıların kaydı açmasını keser.
4. *Odak / yapı değişince anında `refreshReach`:* REDDEDİLDİ. Kontrollü vakalar N'nin kendisinin değiştiğini gösteriyor (K0 kesintisiz oyunla farklı karar → E1 kapısı FAIL olur, AI / sınır dengesi değişir). Görev "yalnız K0 ile aynı kanıtlanırsa" der; kanıt tersini gösteriyor.

Karar gereken: seçenek 2'nin alanları (`sys[].rh`, `world.vis`, `e.incNet`) Save8 v8'e isteğe bağlı olarak eklensin mi? Onay olmadan uygulanmadı.

## 5. Kapı D — UI / AI önbellekleri salt okunur

**Durum: TAMAM.** TE4 kökü (PR #106): `UI.refresh` / `View.draw` güç ve baskı önbelleklerini (`_powAt` / `_pressAt`, `_powC` / `_press`) o günün değeriyle yazıyordu → panel açık / kapalı Save8 farkı (MP.8.8 ölçümü: 8 alan). Aday her iki giriş noktasını `aiWithPreservedPowerCache` içinde koşturur (`View.draw` → `_drawBody`, `UI.refresh` → `_refreshBody`; sarmalayıcı yalnız en dışta, özyineleme yok — faz83_3 / faz83_4 çizim sayıları aynı). Harita lojistik / operasyon görünüm önbellekleri enumerable olmayan alanlarda (`mapHideCache`).
- `tests/mp88_host_hash_test.js` artık `UI.refresh` sonrasında Save8 bayt eşitliğini şart koşuyor. Gerçek Chromium TE4 kontrolünde K0 `_powAt` ve `_pressAt` altında 22 alan yazdı. Adayda 100 ve 500 sistemde fark 0. Reddedilen üç komut ve aynı cid tekrarlarının her biri Save8 ve RNG’yi korudu. [K0](evidence/save8-genel-onarim0/mp/k0/TEK0.txt) · [Hedefli Node](evidence/save8-genel-onarim0/hedefli/mp88_host_hash.log)
- A6: `UI.refresh` sistem / filo, `View.draw` seçili filo + lojistik, `runRecovery` → Save8 / RNG / `_reach` değişmez.
- AI_VIEW_CACHE / `viewFor` / `pure` / mkt.cap / mpEcon yolları değişmedi (PR #106 kuralı); misafire yabancı ekonomi gitmez (E6 gizlilik denetimleri).
- Reddedilen komut / aynı cid: MP host komut tabloları değişmedi; TE / TE500 / BR / LH / AM senaryoları (E6) ret sonrası 0 mutasyon ve aynı cid tek sonuç denetimlerini içerir.

## 6. Kapı E — N / R / R2 uzun süreklilik

**E1 · PASS, 9/0.** 11, 23, 42 (orta/6) ve 404 (100/9) tohumlarında 36 aylık kesintisiz aday ve K0 her ay Save8 ve RNG bakımından aynı. İki uzak oyunculu host yayın testi de 36 ay eşit. 11, 23 ve 42’nin gün 315,5 K0 kayıtları adayda 60 gün boyunca her yarım günde kesintisiz K0 ile eşit. K0 kendi kaydını yükleyince ilk fark gün 316. 100/9 ay 60 kayıt-yükle-kaydet testi adayda iki tur bayt eşit. [Yeniden çalıştırılan E1](evidence/save8-genel-onarim0/e1/e1-yeniden.txt)

**E2 · Matris tamam, tam süreklilik FAIL.** İki ölçek, dört tohum ve 30/60/120/180/204/240. ayların 15,5. gününde toplam 48 kontrol noktası. N galaksi kuruluşundan kesintisiz ilerledi. R aynı anı yükledi, R2 bu kaydı ikinci kez yükledi. 240 örnekte N/R/R2 RNG ve R/R2 Save8 baytları eşit. N’ye göre 22 kontrol noktasında Save8 ayrıştı. Onunda fark yükleme anında, 12’sinde ilerleyince görüldü. Ölçülen enerji, Etki, filo ve cephe sayıları eşit. Yüklemede 30 kontrol noktasında `_reach`, beşinde canlı görüş farklı. [E2 ham örnekleri](evidence/save8-genel-onarim0/e2/)

| Sistem / AI | Tohum | N/R/R2 Save8 farkı görülen aylar | Yüklemede farklı `_reach` sistemleri (30/60/120/180/204/240) |
|---|---:|---|---|
| 100 / 9 | 11 | 240 | 0 / 0 / 2 / 1 / 0 / 0 |
| 100 / 9 | 42 | 120, 180, 204, 240 | 0 / 0 / 2 / 4 / 0 / 1 |
| 100 / 9 | 123 | 120, 180 | 1 / 0 / 0 / 0 / 2 / 1 |
| 100 / 9 | 404 | 120, 180, 204, 240 | 0 / 1 / 1 / 2 / 0 / 1 |
| 500 / 16 | 11 | — | 0 / 0 / 2 / 5 / 4 / 4 |
| 500 / 16 | 42 | 180, 204, 240 | 1 / 0 / 1 / 3 / 3 / 3 |
| 500 / 16 | 123 | 120, 180, 204, 240 | 0 / 0 / 1 / 6 / 7 / 5 |
| 500 / 16 | 404 | 120, 180, 204, 240 | 0 / 2 / 2 / 2 / 5 / 2 |

Alan karşılaştırması bulunan koşularda sayısal ayrışmalar `emps[].rel` ve bazı aylarda `world.council.campaign.agenda.age` altında görüldü. Boş alan farkıyla gelen SHA ayrışmalarında karşılaştırılan JSON değerleri eşitti. İlk başlatılan 100/11 ve 500/42 genel koşuları bu alan karşılaştırmasını içermiyor. Bu iki koşunun `svis` sütunu sağlayıcı kimliklerini kapsıyor. Üyelerin sıralı karşılaştırması diğer koşularda var. [Matris günlükleri](evidence/save8-genel-onarim0/e2/)

**100/9, tohum 11, ay 240.** Gün 7215,5–7230 arası her yarım günde bakıldı. İlk kayıt farkı gün 7230’da `emps[12].rel[10]` ve `emps[12].rel[11]`. N iki alanı `null`, R ve R2 `0,3` yazıyor. Karşılıklı olmayan bu iki AI ilişki değeri ilk ay sonunda farklılaşırken R ve R2 aynı kalıyor. Gün 7275,5’te Save8 farkı sürüyor, RNG, enerji, Etki, filo ve cephe sayıları eşit. Yükleme anında R canlı görüşünde sistem 5, 13, 73, 82 ve 84 fazladan bulunuyor. İlk ay sonunda görüş kümeleri eşit. [Yarım günlük alan farkı](evidence/save8-genel-onarim0/e2/ulu-11-m240-tani.json) · [60 günlük devam](evidence/save8-genel-onarim0/e2/ulu-11.json)

**Kök neden, kontrollü tekrar.** Devlet 12’nin iki ilişki girdisinde ilk `NaN` gün 6690’da gözlendi. `serialize` devlet nesnelerini JSON’a yazınca `NaN` değeri `null` oluyor. Yükleme sonrası aylık `aiTurn` ilişki sürüklenmesi `null + 0,3` işlemini 0,3 olarak, kesintisiz koldaki `NaN + 0,3` işlemini yine `NaN` olarak bırakıyor. Gün 7275,5’te R/R2 0,6’ya ulaştı. Yalıtılmış deneyde yalnız canlı görüşü N’den alan R kolu, gün 7230 ve 7275,5’te normal R ile bayt eşit. Yalnız bu iki bellek değerini N ile eşitleyen ayrı R kolu, iki tarihte de N ile bayt eşit. İlişki güncellemesinin sürekli oyun davranışı için bir ürün kararı gerekiyor. [Oyuncu etkisi ve karşı-olgusal kollar](evidence/save8-genel-onarim0/e2/ulu-11-m240-etki.json) · [AI ilişki güncellemesi](../../ai.js#L2230) · [Save8 yazımı](../../main.js#L8503)

**Oyuncu etkisi.** 60 günlük kesitte oyuncunun kaynakları ve 10/11/12 numaralı devletlerle temas, ilişki, savaş ve ittifak durumu aynı. Üç cephe aynı kaldı, filo sayıları eşit ve RNG adımı aynı. Kalıcı fark bu aralıkta devlet 12’nin iki yabancı devlete karşı tek yönlü AI ilişki girdisinde kaldı. Daha sonraki karar etkisi bu deneyle doğrulanmadı. Yükleme anındaki ayrı ve geçici farkta, dört yabancı filo `View.fleetVisible` denetiminden yalnız R/R2’de geçiyor. Morlith’te üç liman canlı işaret için görünür hâle geliyor. Solemir’in iki limanı canlı görüş kapsamına giriyor ve sistem henüz keşif kaydına geçmediği için normal harita etiketi gizli kalıyor. Kalıcı keşif kayıtları yükleme anında eşit. Bu gözlemler solo host motoruna ait. [Ham oyuncu tanığı](evidence/save8-genel-onarim0/e2/ulu-11-m240-etki.json) · [Harita görünürlüğü](../../map.js#L1185)

**E3 · Tarihsel 500/42 kesiti.** Gün 5400 donmuş girdi SHA-256 `acd39f23acc2b23dd7126fe346b576e0e0aa07f5f23699bf499c7a496ab3595c`. Girdi 199 filo, 1.439 gemi ve 12 cephe taşıyor. Devlet 2’nin uygulanmış net enerjisi +108,2199, kalkan modu 0,32. Her motor için N bu aynı dosya ilk kez açıldıktan sonra kesintisiz ilerledi. R ve R2 gün 5426,5 kayıt anından ayrıldı. Gözlemci, ölçümden önce ve sonra Save8, RNG ve sınır değerlerinin aynı olduğunu denetledi. [K0 tanığı](evidence/save8-genel-onarim0/e3/k0-5430.json) · [Aday tanığı](evidence/save8-genel-onarim0/e3/aday-5430.json)

| An | K0 N / R / R2 | Aday N / R / R2 |
|---|---|---|
| 5426,5 yükleme | Net enerji −60,0222 / −131,1526 / −131,1526. R’de 40.082 Save8 alan farkı. Kalkan 0,20. | Net enerji üçünde +108,2199, kalkan 0,32. Save8 ve RNG aynı. Dokuz sistemde `_reach` farklı. |
| 5427 ilk yarım gün | Save8 ayrıldı, RNG `1317369936`. 199 filo. | Save8 ve RNG eşit. 199 filonun kimliği, konumu, gemi adedi ve gücü aynı. |
| 5430 ilk ay | Devlet 2 enerji 14.357,3133, Etki 796,2274. R’de 129 Save8 alan farkı. | Devlet 2 üç kolda enerji 14.425,8937, Etki 796,9274. 200 filo, 12 cephe, Konsey, Save8 ve RNG aynı. |

5430’da kökler arasında devlet 2 için 68,5804 enerji ve 0,7000 Etki farkı ölçüldü. Adayın üç kolunda kasa, ilk aylık yenileme ve filo gücü aynı kaldı. Eski PR #95’in 176/175 güç ayrışması ve gün 6069 RNG ayrışması, güncel K0’a doğrudan taşınmadı. K0 tarihinde gün 6090’da 304 Save8 alan farkı ve eşit RNG görüldü. [K0 uzun ham çıktı](evidence/save8-genel-onarim0/e3/k0-p26.5.json)

Güncel adayın 720 günlük p26,5 tekrarı gün 6090 ve 6146,5’te N/R/R2 Save8, RNG ve `_reach` eşitliğini doğruladı. P0 ve p30 uzun aday tekrarları devralınan özetten doğrulanıyor. Güncel adayda bu iki başlangıç için ayrı 720 günlük tekrar **NOT RUN**. [Güncel uzun tekrar](evidence/save8-genel-onarim0/e3/aday-p26.5.json) · [Devralınan özet](evidence/save8-genel-onarim0/e3/e3-ilk.log)

## 7. Kapı F — eski Save8 ve düşmanca girdi (E4)

**İlk yükleme PASS.** Otorite denetiminde farklı SHA-256’lı, `mpVisible` işareti bulunmayan 34 arşiv girdisi kullanıldı. K0 ve aday 34/34 açtı, stok ve RNG’yi korudu. Anahtar sırasından bağımsız incelemede ticaret, savaş defteri, siyaset, sahiplik, filo ve diplomatik haklar aynı. Aday 34/34 kaydın keşif geçmişini korudu, K0 15 kayıtta yükleme sırasında keşif alanlarına yazdı. [Girdi manifesti](evidence/save8-genel-onarim0/eski/girdiler.json) · [Otorite karşılaştırması](evidence/save8-genel-onarim0/eski/yetki.json)

**Bozuk girdi PASS, 6/0.** Sahte sistem sahibi ve stratejik yatak, geçersiz normal veya stratejik stok doğru alan koduyla atomik reddedildi. Çalışan dünyanın Save8 baytları ve RNG her rette aynı. A4 ve A12 bozuk ekonomi veya rota için ilgili devletin yeniden hesaplanmasını, A9 kayıt içine eklenen sahte sınır yarıçapının okunmadığını doğruladı. [Zarf kontrolleri](evidence/save8-genel-onarim0/eski/zarf.log) · [A4/A9/A12](evidence/save8-genel-onarim0/hedefli/save8_genel_onarim0.log)

**Yükle-kaydet ve 30 günlük devam PASS, aday 42/42.** Her iki motor 42/42 kaydı iki kez açtı ve yüklemede stokla RNG’yi korudu. İkinci yazım adayda 42/42, K0’da 11/42 kararlı. Adayın ilk yazımı 14/42 girdide dosyayla bayt eşit. Aday 42/42 kayıtta 30 günü tamamladı ve stoklar sonlu kaldı. K0 41/42 tamamladı. p36 `P/P/stars-host-oyun-ici.sav` devamında K0, federasyon reformu kartındaki `Assignment to constant variable` hatasına düştü. Aday aynı kaydı ve A11 kart testini tamamladı. Her iki motorun tamamladığı 41 koşuda son RNG eşit. [Ana grup](evidence/save8-genel-onarim0/eski/sonuc.json) · [Ek grup](evidence/save8-genel-onarim0/eski/ek-sonuc.json) · [A11](evidence/save8-genel-onarim0/hedefli/save8_genel_onarim0.log)

## 8. Kapı G — MP gerçek oda dönüşü / gizlilik (E5, E6)

**E5 · Gerçek kayıt ve ticaret dönüşü PASS.** TD ve TD500 ayrı Chromium profilleri, üretim kipi yerel relay ve iki misafirle 10/0. İki dünyada da TD7’de eski oda ve relay tamamen kapatıldı. Farklı kodlu yeni odada aynı gün, RNG, Save8 SHA ve ticaret verisi elde edildi. C’nin tekrar iletilen transit oyu tek işleme ve B’de 36 Etki ödemesine ulaştı. İki bekleyen konvoy 20 ve 30 Maden teslim etti. Önceki stratejik teklifin ikinci kabulü reddedildi ve 2 Nulllit tek kez teslim edildi. Süresiz ilan korundu. Pakt feshi açık formdaki stok ve neti `?` yaptı. B’nin yetkili `mpEcon` kaydı ile C’nin gizli ekonomi alanı ayna kontrollerinden geçti. [100/9](evidence/save8-genel-onarim0/mp/aday/TD.txt) · [500/16](evidence/save8-genel-onarim0/mp/aday/TD500.txt)

**E6 · PASS, aday 32/32 Chromium koşusu.** 26 senaryo ve altı TE500 tekrarı. K0 TE4 kontrolü ayrı. I’de 500/16 dünyada sekiz gerçek dakika boyunca host ve iki misafirin hareketi, bağlantı dönüşü, karar penceresi sırasında bekleme ve yeniden akış denetlendi. I3 yeni B → C sensör olayını, B’nin paylaşmadığı alanı ve Save8 sonrası yetkiyi kapsadı. TE500’de üç tohumun ikişer tekrarında Save8/RNG komut izi farkı sıfır. [I sekiz dakika](evidence/save8-genel-onarim0/mp/aday/I.txt) · [TE500 tekrarları](evidence/save8-genel-onarim0/mp/te500/ozet.txt) · [Tüm aday günlükleri](evidence/save8-genel-onarim0/mp/aday/)

| Senaryo | PASS / FAIL |
|---|---|
| DA / DB / N / R / J / I | 9/0 · 9/0 · 9/0 · 5/0 · 5/0 · 4/0 |
| TD / TD500 / TE / TE500 | 10/0 · 10/0 · 6/0 · 6/0 |
| BR / BR500 / LH / LH500 / AM / AM500 | 7/0 · 7/0 · 8/0 · 8/0 · 7/0 · 7/0 |
| BS / BI / BZ / TI / CB / BP | 6/0 · 7/0 · 6/0 · 2/0 · 3/0 · 6/0 |
| PWA / solo bilim / mobil V / mobil U | 27/0 · 30/0 · 27/0 · 15/0 |

## 9. Kapı H — regresyon (E7)

| Node koşusu | Paket | PASS | FAIL | NOT RUN paket | TIMEOUT paket |
|---|---:|---:|---:|---:|---:|
| K0 arşivi | 283 | 7.095 | 49 | 18 | 0 |
| Devralınan aday arşivi | 285 | 7.105 | 49 | 19 | 0 |
| Codex adayı, tek ham tarama | 285 | 6.699 | 57 | 19 | 11 |

Üç çalışan, 180 saniye sınırı. Ham 57 sayısı 46 tarihsel assertion ile 11 zaman aşımı kayıt değerinden oluşuyor. Tamamlanan paketlerde K0’a göre yeni assertion FAIL yok. K0’daki üç `faz95d_identity` FAIL bu koşuda görülmedi. Güncel hedefli paket 12/0 ve E1 9/0. Devralınan aday aynı hedefli pakette 11/1, yalnız A12. Suite’in zaman aşımı ve ayrı koşu sonuçları birbirine eklenmeden saklandı. [Ham tarama](evidence/save8-genel-onarim0/node/runall-son.txt) · [Paket arşivi](evidence/save8-genel-onarim0/node/son-ham-paketler.tar.gz) · [Vaka farkı](evidence/save8-genel-onarim0/node/fail-fark-son.txt) · [A12 negatif](evidence/save8-genel-onarim0/hedefli/devralinan-a12-negatif.log)

Üç `faz95d_identity` assertion’ı aynı ortamda K0 ve aday doğrudan tekrarında 23/0 geçti. Zaman aşımı görülen 11 paketin tamamı ayrı koşularda geçti. Save8 paketi aynı kaynakta 12/0. `faz86c_3_ai_negotiation` ilk doğrudan aday tekrarında 89/1 ve 22,57 ms ile <20 ms sınırını aştı. K0 90/0 ve 13,68 ms. Aday, diğer uzun süreçler tamamlandıktan sonraki tekrarda 90/0 ve 5,53 ms ölçtü. E bölümünün tek başına tekrarı, ölçülen anlık normal Maden önerisinin her iki motorda kargo kuralıyla reddedildiğini ve stokların aynı kaldığını doğruladı. Bu süreler geçerli fiziksel ticaret işleminin gecikmesini ölçmüyor. Ham 11 TIMEOUT ve 89/1 tekrarı kanıtlarda duruyor. [Doğrudan tekrarlar](evidence/save8-genel-onarim0/node-tekrar/) · [Sessiz aday tekrarı](evidence/save8-genel-onarim0/node-tekrar/aday-faz86c_3-sessiz.log) · [E bölümünün geçerlilik denetimi](evidence/save8-genel-onarim0/node-tekrar/islem-kapi-aday.log)

## 10. Kapı I — CPU (E8)

Ölçümler Node v24.22.1 ve yerel Chromium’da, iki CPU kotalı ortamda. Duvar saati ve süreç CPU süresi ayrı kaydedildi. Aynı arşivlenmiş girdilerle dengeli sıra kullanıldı. İlk ay ölçümü yükleme sonrasındaki ilk yarım günü ve ay sınırına kadar kalan adımları içeriyor. Kare ölçümü Chromium `View.draw` duvar süresini, host yayın ölçümü ayrı VM’deki `MP.publish` süresini veriyor. [Ortam ve girdi özetleri](evidence/save8-genel-onarim0/perf/ortam.txt)

| Girdi | Aday yükle p95 | Kaydet p95 | İlk yarım gün p95 | İlk ay medyan / p95 | İlk ay p95 A/A |
|---|---:|---:|---:|---:|---:|
| 100/9, tohum 11, ay 120 | −%52,1 | −%29,7 | +%31,9 | +%3,0 / +%1,9 | −%11,1 |
| 500/16, tohum 11, ay 120 | +%1,4 | +%35,8 | −%39,6 | +%1,2 / −%2,8 | −%2,4 |
| 500/16, tohum 42, ay 180 | −%13,6 | −%5,7 | +%41,9 | +%0,5 / +%9,0 | +%3,9 |

İlk yarım gün için 100/9’da ilk iki ABBA p95 farkı +%31,2 ve +%31,9. 16 örnekli ek karşılaştırmada ABBA −%59,6, A/A +%22,6. Medyanlar da yönden yöne değişti. 500/42 ilk ay p95’i ölçülen koşuda +%9,0 ile hedefi aştı. Üç dengeli ay ölçümünde motor başına RNG kendi örnekleri arasında kararlı ve iki motorun RNG’si aynı. Yükleme onarımı nedeniyle motorların ay sonu Save8 SHA’ları farklı. [A/A](evidence/save8-genel-onarim0/perf/yukleme-aa.json) · [ABBA](evidence/save8-genel-onarim0/perf/yukleme-abba.json) · [16 örnekli ek ABBA](evidence/save8-genel-onarim0/perf/ilk-abba.json)

Host yayını her üç girdide iki motorda da salt okunur. Sekiz blok sonunda RNG 8/8 aynı, aday ve K0 Save8 SHA 0/8 eşit. Yayın CPU p95 farkı sırasıyla +%173,2, +%2,4 ve −%25,9. Aynı A/A ölçüleri −%47,5, −%5,2 ve −%19,8. Her iki kolda da bu örneklerde yayın başına yeni rota çağrısı sıfır. 100/9 uç ölçümü ve 500/42 ilk ayı nedeniyle CPU kapısı açık. [Yayın A/A](evidence/save8-genel-onarim0/perf/yayin-aa.json) · [Yayın ABBA](evidence/save8-genel-onarim0/perf/yayin-abba.json)

100/9 yayın tekrarı 60 örnekte CPU p95’i 22,913 → 28,641 ms (+%25,0) ölçtü. A/A +%3,3. Aday medyanı 17,169 → 16,660 ms. Bu yükte medyan ve kuyruk ölçüleri farklı yönlerde hareket etti. [Yayın tekrarı ABBA](evidence/save8-genel-onarim0/perf/yayin-100-tekrar-abba.json) · [A/A](evidence/save8-genel-onarim0/perf/yayin-100-tekrar-aa.json)

Chromium kare p95, normal haritada aynı sıra ile +%5,6, −%76,7 ve +%225,1. A/A +%29,8, −%37,5 ve +%153,4. Açık diplomasi, ilan, liman seçimi ve form ölçümlerinde de büyük oynaklık görüldü. Normal karenin mutlak p95 değerleri adayda 3,785 / 8,100 / 6,470 ms. Üç girdide ve ölçülen kiplerde yeni rota/önizleme çağrısı gözlenmedi. %5 CPU ve kare hedefi için toplu PASS yok. [Kare A/A](evidence/save8-genel-onarim0/perf/kare-aa.json) · [Kare ABBA](evidence/save8-genel-onarim0/perf/kare-abba.json)

İki turlu yükleme profilinde ekonomi durumunun doğrulanması ve korunması (`loadKeepCapture`) 100 sistemde 5,9–9,3 ms, 500 sistemde 10,2–10,6 ms CPU. Bu süre mod doğrulaması ve bağlantı denetimi dahil. Bütün yüklemenin değişkenliği daha büyük. [Yükleme profili](evidence/save8-genel-onarim0/perf/yukleme-profil.log)

## 11. Kapı J — NOT RUN

Fiziksel Android, gerçek WAN / LAN, canlı Render: **NOT RUN**. Otomasyon saha kabulü değildir.

## 12. Değişen dosyalar

- `main.js` yükleme envanteri, doğrulama, eski hesap yolu, uygulanan ekonominin ve keşif kayıtlarının korunması. Codex’in ürün düzeltmesi kayıtlı ticaret bağlantılarının doğrulanması.
- `map.js` ve `ui.js` sunum önbellekleri. `ui.js` ayrıca eski reform haberi kartının çökmesini önler. `diplomacy.js`, `inbox.js` ve `news.js` yüklemede korunacak alan sırası.
- `tests/` altında Save8, eşdeğerlik, koruma ve gerçek MP kontrolleri. `research/save8-genel-onarim0/` altında deney düzenekleri. `RELEASE-MANIFEST.json` yalnız ilgili dosya özetlerini günceller. [Manifest çıktısı](evidence/save8-genel-onarim0/hedefli/verify-release.txt)

## 13. Açık kalanlar

- **P0, kullanıcı kararı.** Ay ortasındaki uygulanmış `_reach` ve canlı görüş Save8 v8’de bulunmuyor. İlk gerçek karar bazen farklı sınır veya ikmal görür. `_incomeDetail` ağ kaybı terimi de serileştirilmiyor. §4’teki isteğe bağlı alanlar ancak onayla değerlendirilebilir. Eski bir kayıtta zaten kayıp olan uygulama evresi için geri kazanım kanıtı yok.
- **Ay 240 ilişki sürekliliği ve diğer matris farkları.** `NaN` ilişkiyi JSON dönüşümünden sonra aynı anlamla sürdürme ile kesintisiz motorda ilişki başlangıcını düzeltme seçenekleri ayrı ürün davranışlarıdır. Bu inceleme iki seçeneği oyuna uygulamadı. Konsey gündemi yaşında ve alan karşılaştırması olmayan diğer SHA farklarında daha geniş nedensellik kanıtı yok. [Matris ve alan tanıkları](evidence/save8-genel-onarim0/e2/)
- **AFL-1, ayrı AI kararı.** `aiFedLawForecast` önceki durumu `_trCache`, öneri sonrasını taze ticaretle hesaplıyor. Ay ortasında bayat ticaret önbelleği, kesintisiz oyunda da enerji tahminine yanlış fark yazabiliyor. Hedefli `faz96gd1` testi önce taze önbellek ön koşulunu kuruyor. [Federasyon bütçe testi](evidence/save8-genel-onarim0/hedefli/faz96gd1_federation_budget.log)
- **Kabul sınırı.** §6 ve §10, ölçülen doğal kontrol noktalarını ve performans sınırını veriyor. Belirsiz veya eksik bir ölçüm, kapsadığı kapının açık kalması anlamına gelir. Fiziksel saha için §11 geçerli.

## 14. Ek — Claude oturumunun paralel kanıtı (commit `223fa5d5`, güncel aday `395697fa` DEĞİL)

Bu dalda Codex devrinden (10 Aralık) önce başlatılıp sonradan birleştirilen ölçümler. Hepsi `223fa5d5` kodunda alındı. `395697fa`'nın `main.js` bozuk ticaret önbelleği düzeltmesi bunlarda YOK; yukarıdaki kapı kararlarını değiştirmez, yalnız ek veri olarak durur.

- **E2 kilit adım matrisi** (`evidence/.../e2/e2-100-9-223fa5d5.log`, `e2-500-16.log`): 100/9 42/42, 500/16 48/48 satırda N = R = R2 (Save8 + RNG). **Sınır:** bu araçta (`nr.cjs`) N, kesit KAYDINI yükleyerek başlar; kesit üretilirken `serialize` zaten `NaN → null` yaptığından §6'daki ay 240 ilişki ayrışmasını ve doğal N'e göre 22 kontrol noktası farkını GÖREMEZ. §6'nın doğal N ölçümü daha katıdır ve geçerli karar odur. İki ölçüm "R = R2" konusunda uyumludur.
- **E3** aday p0 / p30 720 gün (`e3/aday-p0.json`, `e3/aday-p30.json`) ve p26.5 (`e3/aday-p26.5-claude-223fa5d5.json`): N = R = R2 Save8 + RNG eşit (`223fa5d5`; güncel aday için §6'daki NOT RUN notu geçerli).
- **E4** 111 dosyalık eski kayıt taraması (`eski-kayit/eski-kayit-223fa5d5.json`, dosya farkı sınıflaması `dosya-farki-67.json`): yükleme / RNG / stok / kararlılık / 30 gün sonlu 111 / 111 (K0 kararlı 35 / 111).
- **Chromium** (`chromium/`, sırayla): DA 9/0, DB 9/0, N 9/0, R 5/0, J 5/0, I 4/0, TD / TD500 10/0, TE / TE500 6/0 (ilk koşu eski beklentiyle 5/1; `TE-ilk-eski-beklenti.txt`), K0 relay TEK0 5/1 (negatif kontrol), **TR** (yolda kargo → kayıt → yeni oda → tek teslim) 6/0, BR / BR500 7/0, LH / LH500 8/0, AM / AM500 7/0, BS 6/0, BI 7/0, BZ 6/0, TI 2/0, CB 3/0, BP 6/0, U 8/0, V 7/0, PWA 27 PASS / 0 FAIL, SP bilim 30/0, SP U / V DPR 2 27/0 ve 15/0.
- **CPU** (`cpu/`): yayın için kayıttan ölçüm K0 ile aday FARKLI dünya yayınladığından (bloklar 0/8 eşit) aynı tohumdan yeni oyun + 60 ay kesintisiz kurulan `research/save8-genel-onarim0/yayin-abba-taze.cjs` (bloklar 16/16 eşit): K0 → aday p50 100/9 −%2,8 / −%1,9, 500/16 +%2,2 / +%3,7; A/A p50 ±%3. Kare: `cizim-abba.cjs` (Node, sahte canvas) K0 → aday p50 +%4,4…+%8,7, A/A −%0,1…+%9,8; aynı aday kodunda sarmalayıcı açık ↔ kapalı −%7,6…+%4,6 (`cizim-sarmal-acik-kapali.txt`); sarmalayıcının kendisi 7,6 / 14,3 µs; çizim yolunda kare başına `totalPower` / `borderPressure` çağrısı 0 (`cizim-cagri-say.cjs`).
