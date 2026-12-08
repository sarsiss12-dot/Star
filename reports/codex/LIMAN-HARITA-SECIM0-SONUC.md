# LİMAN-HARİTA-SEÇİM.0 — sonuç

Görev: [`LIMAN-HARITA-SECIM0.md`](../../LIMAN-HARITA-SECIM0.md). Yürüten: Claude Code. Devir: [LIMAN-HARITA-SECIM0-DEVIR.md](LIMAN-HARITA-SECIM0-DEVIR.md). Kanıt: `reports/codex/evidence/liman-harita-secim0/`.

## 0. Özet

| Kapı | Karar | Kısa gerekçe |
| --- | --- | --- |
| **A — UX** | **TAMAM** (emülasyon) | Düzenli sözleşme formu, müzakere masası (iki yön ayrı) ve hediye menüsünde HARİTADAN ÇIKIŞ / VARIŞ seçimi. Harita Diplomasi zeminine geçer, yalnız görünür + kimliği bilinen limanlar ⚓ işaretlenir, tek dokunuş yalnız aday seçer (filo / ralli / fetih / konvoy tetiklenmez), seçim şeridi küçültülebilir. ONAYLA formu geri açar, teklif göndermez. VAZGEÇ / Escape / başka panel / harita kipi / kayıt yükleme / MP kopma temiz iptal. SP Chromium 3 görünüm 27/0 (L9 oyun hızı dahil); K0 0/3 (+21 NOT RUN). |
| **B — düzenli ticaret** | **TAMAM** | Elle seçilen (otomatik en iyi olmayan) çift `freight` teklifinde, `contract.legs`, konvoy `source/target` ve teslim makbuzunda aynen (SP L4, Node E9, MP LH6). Mevcut `#cargoSource/#cargoTarget` select'leri yedek olarak kaldı. Geçersizleşen elle seçim sessizce değişmez (L7). |
| **C — tek seferlik / stratejik / hediye** | **TAMAM** | `{t:'cargo',r,v}` isteğe bağlı `source`+`target` taşır; `normalizeDeal` → `dealItemKey` → imza → `freightPlan` → `executeDeal` → konvoy boyunca korunur (Node E1–E9, SP L5/L6, MP LH1/LH2). Tek / bozuk / gizli / yabancı / aynı sistem → bütün teklif yan etkisiz ret. Otomatiğe sessiz dönüş yok (E4/E7/E8). Hediye tek yön, ilişki yalnız varışta bir kez (L6). Stratejik kargo açık çiftle (E9). |
| **D — MP güvenliği** | **TAMAM** (emülasyon) | Mevcut `offer/counter/respond/quote/gift` zarfı; yeni komut / mesaj tipi / paket alanı yok (`gift`'e isteğe bağlı `source`+`port` anahtarı). Host son onayda yeniden denetler. MP8 LH 100/9 **8/0** (hız düzeltmesinden sonra yeniden 8/0), 500/16 **8/0**; Node M1–M4 4/0. Kötü niyetli ham komutlar 0 mutasyon, aynı `cid` tek sözleşme, C aynasında B'nin seçim izi yok, gizli liman aday değil. |
| **E — Save8 / RNG / regresyon** | **TAMAM** | Çiftsiz dünyada 3 tohum × 36 ay Save8 + RNG K0 ile her ay bayt bayt aynı; sentetik ticaret dünyasında `G.commerce` / Save8 / RNG aynı; K0 kaydı adayda açılır ve bayt bayt aynı yeniden yazılır (5/0). Tam Node yeni FAIL paketi 0. Chromium MP regresyonları 14 koşu FAIL 0; SP ticaret / Borsa regresyonlarında 4 test 0 FAIL, 2 eski testte 12 FAIL K0'da birebir aynı (önceden var, §9). |
| **F — mobil / CPU** | **KISMEN** | Normal ve Diplomasi kipinde kare başına `route/preview/freightPlan` çağrısı **0** (SP L8 + kare ölçümü sayaçları); seçim kipinde değerlendirme yalnız çift başına bir kez. Ay maliyeti ABBA gürültü içinde (500/16 N40 p50 +%0,2, p95 −%14,6; A/A ±%0,4) ve Save8 SHA iki kolda aynı. Kare süresi (Chromium `View.draw`): ortalama farklar A/A bandında, 500/16 p95 ≤ +%7,4; **100/9 p95 +%18 / +%25 (A/A +%10 / +%8)** — 0,1 ms zamanlayıcı çözünürlüğünde 0,2 ms (2 adım). +%5 eşiği kare p95'inde açıkça kanıtlanamadı → KISMEN. Fiziksel Android NOT RUN. |

- Değişen çalışma zamanı dosyaları: `commerce.js`, `diplomacy.js`, `commerce-ui.js` (yeni `PortPick` bloğu + üç akış), `ui.js` (dört kanca), `main.js` (`encodeOffer` bir satır), `index.html` (tek CSS bloğu). MP: `research/mp0/mp-core.js`, `research/mp6/client/guest-stars.js`, `research/mp71/client/mp71-dip.js`. `RELEASE-MANIFEST.json` yalnız bu altı çalışma zamanı dosyasının SHA'sı.
- Kimlik aynı: **96h10p58 / MP.8.9b57**, Save8 **v8**, MP paket **4**, protokol **1**. Seçim taslağı Save8'e / MP paketine girmez; imzalanmış sözleşme mevcut `legs[].source/target` alanlarında.
- ZIP, etiket, sürüm yok. main, Render, canlı relay ve ücretli işlemlere dokunulmadı.

## 1. Taban, ortam, kimlik

- **Taban:** PR #102 `a27ddfa5d189f34e4ce05f3efd734036d85beca4`. Görev dalı `claude/stars-liman-harita-secim0-gorev` @ `4a32eaa` (yalnız görev belgesi).
- **Çalışma dalı:** `claude/stars-liman-harita-secim0`. Taslak PR görev dalını hedefler.
- **K0 kökü:** `git archive a27ddfa5` sabit kopya (bağ değil). K0 koşuları: SP Chromium (`STARS_ROOT`), Node (`STARS_ROOT`), eşdeğerlik (`STARS_CONTROL_ROOT`), MP relay (`STARS_RELAY_ROOT`), perf ABBA.
- **Ortam:** Node v22, Chrome for Testing (`/opt/pw-browsers/chromium`), Linux, 4 çekirdek. Chromium koşuları sırayla.
- **Görünümler:** 800×360, 844×390, 915×412 yatay, `isMobile` + `hasTouch`, DPR 2. Emülasyondur, fiziksel cihaz değildir.
- `python3 tools/verify-release.py` → "DOĞRULANDI: 19 dosya; oyun build 96h10p58".

## 2. K0 — tanı (değişiklikten önce, gerçek testle)

| Yol | K0 davranışı | Kanıt |
| --- | --- | --- |
| Düzenli sözleşme `CommerceUI.form` | `#cargoSource/#cargoTarget` select var, haritadan seçim düğmesi yok | SP L1 K0: "haritadan seçim düğmeleri yok" (3 görünümde FAIL, kalan 21 adım NOT RUN) — `browser-sp-k0.log` |
| Tek seferlik `{t:'cargo'}` → `normalizeDeal` | `source/target` sessizce atılır; aynı kaynak iki satır tek satır | Node E1 K0: "normalize madde çifti taşır" FAIL |
| Bozuk liman alanları | Tek kimlik / NaN / metin / bilinmeyen alan **kabul edilir** (otomatik limana düşer) | Node E2 K0: `{t:'cargo',r:'min',v:40,source:1}` red beklenirken geçti |
| `Commerce.freightPlan` | Her zaman `tradeHubs(from)×tradeHubs(to)` otomatik en iyi çift | Node E1/E4/E7/E8/E9 K0 FAIL |
| `Commerce.sendGift(e,o,r,v)` | Liman çifti parametresi yok; otomatik | Node E5 K0 FAIL |
| MP `dipItems` / `pkgItem` | Kargo maddesinde `t,r,v` dışı anahtar → `bad-params` | Node M1/M3 K0: `rejected bad-params` |
| MP `gift` | `keys:['kind','target','r','v']` → `source/port` `bad-params` | Node M3 K0 |
| misafir `dealItems` / `mp71-dip items` | Kargoyu `{t,r,v}` olarak yeniden paketler (çift düşer) | kaynak okuma + M1 |
| `encodeOffer` (main.js) | Kargo `source`'u düşürür (karşı teklif taslağı / kart) | Node E6 K0 FAIL |

K0 Node: **0/13** (`node-k0.log`). K0 SP: **0/3 + 21 NOT RUN** (`browser-sp-k0.log`). K0 MP LH (relay kökü K0): **2/6** (`regresyon/LHK0.txt`).

## 3. Değişiklikler (başlık başlık kod yolu)

### 3.1 Motor (`diplomacy.js`, `commerce.js`, `main.js`)

- `normalizeDeal`: kargo maddesinde `source`/`target` ikisi birlikte, güvenli tam sayı, var olan ve farklı sistem olmalı; aksi `errors[]` → teklifin tamamı ret (fatal). Bir yöndeki bütün kargo maddeleri tek çift kullanmalı (farklı ya da karışık çiftli + çiftsiz → ret). Alan yoksa K0 ile aynı.
- `dealItemKey`: çiftli kargo `cargo:r:source:target` (aynı kaynak + aynı çift toplanır). `signature` normalize maddeden gelir → çifti içerir.
- `dealLabel`: "· ⚓ Çıkış → Varış".
- `Commerce.freightPlan` (once dalı, `fixed`): tek çift kuralı; çıkış gönderenin limanı (gönderen teklifi veren değilse veren tarafından `identifiedPort`); varış alıcının teklifi verenin tanıdığı limanı; `cr>0` abluka; `routeVolume` kapasite; 5 sıçramalık etaplarla izinli rota (aktarma içeride, uçlar sabit). Başarısızlıkta gerekçe, **başka çifte sessiz geçiş yok**. AI hiçbir zaman çift vermez → AI ticaret yolu değişmedi.
- `Commerce.sendGift(e,o,r,v,ports)`: `ports` yoksa eski yol; verilirse `{source,target}` ikisi şart.
- `encodeOffer`: kargo `source` korunur (kart / karşı teklif taslağı).

### 3.2 MP (`mp-core.js`, `guest-stars.js`, `mp71-dip.js`)

- `CARGO_KEYS`, `cargoPortsOk` — `dipItems` ve `pkgItem` (paket doğrulaması). Sistem kimlikleri dönüştürülmez; devlet kimlikleri mevcut π ile.
- `gift`: isteğe bağlı `source` + `port`; `why` aynı maddeyle `dealQuote`, `apply` `sendGift(…,{source,target:port})`.
- Misafir: `dealItems` / `mp71-dip items` çifti geçirir; `giftDo` çifti yollar; `UI.guestDealQuote` mevcut salt okunur `quote` komutuyla önizleme (yalnız ok + gerekçe; rota / liman listesi gelmez); VIEW listesine `portPick*` eylemleri.
- **TİCARET-AĞ.1 misafir `dealQuote` sarmalayıcısı (bulgu + dar düzeltme):** misafir karşı taraftan kargo istediğinde, karşı tarafın misafirin bilmediği stok satırları (`"Ad → …"`, `wantFail`) yüzünden Commerce rota gerekçesi host'a bırakılmıyor, TEKLİFİ SUN kapalı kalıyordu (MP LH2 ilk koşu FAIL, `mp8-lh-100-ilk-FAIL.txt`). Bu satırlar aynı dosyadaki MP.7.1 sarmalayıcısı tarafından zaten gizlenip host'a bırakılıyordu; TİCARET-AĞ.1 sarmalayıcısı da artık aynı kuralla onları saymaz. Karar yine host'un `dealQuote` / `dipGate`'inde; ret gerekçesi taslağa döner.

### 3.3 Arayüz (`commerce-ui.js` sonu, `ui.js` kancaları, `index.html` CSS)

Ayrıntı devir belgesinde. `PortPick` seçim kipi: Diplomasi harita zemini, ⚓ adaylar (kadraj dışı çizilmez), çift başına tek değerlendirme (`evals`), kare başına rota sorgusu yok, her kanvas dokunuşunu tüketir; ÇIKIŞ / VARIŞ adımları, gerekçe satırı, lejant, ONAYLA / VAZGEÇ, küçültme. Üç akış: form `.ppFormRow` + `#cargoPortMode`, masa `.ppDeal[data-side]`, hediye `.ppGift`.

- **Bulgu + düzeltme (kendi kodumuzda, kare ölçümünde yakalandı):** `PortPick.start` açık pencere / diplomasi panelini kapatmak için koşulsuz `UI.closeModal()` çağırıyordu. `UI.closeModal` açık pencere yokken de oyun hızını `prePause||modalPrevSpeed||1`'e döndürür; duraklatılmış oyunda seçim kipi başlayınca oyun kendiliğinden akıyordu (görev "otomatik hız değişikliği yok"). Artık yalnız gerçekten açık pencere / panel kapatılır (`commerce-ui.js`, manifest SHA güncellendi). SP L9 bunu üç görünümde doğrular; düzeltme öncesi kodla FAIL (`{"a":{"pick":true,"speed":2}…}`). Bu hata ilk kare ölçümlerini de bozmuştu (aday kolu seçimden sonra akan oyunu çiziyordu): o ölçümler `perf/hiz-hatasi-oncesi/` altında yalnız tarihsel kayıt, karar için kullanılmadı.

## 4. SP Chromium (T1 / T2 / T3)

`node tests/browser-liman-harita-secim0-sp.cjs` (3 görünüm × L1–L9): **27/0** (`browser-sp.log`, ekran görüntüleri `browser-sp/`). L9 eklenmeden önceki koşu 24/0 (`browser-sp-L9-oncesi-24.log`); L9 hız düzeltmesi öncesi kodla FAIL (`browser-sp-L9-hizduzeltmesi-oncesi-FAIL.txt`). K0 (`STARS_ROOT=<K0> LHS_BASELINE=1`): **0/3, 21 NOT RUN**.

| Adım | Ne doğrulanır |
| --- | --- |
| L1 | Form: select yedeği + HARİTADAN ÇIKIŞ / VARIŞ düğmeleri, kip "Otomatik" |
| L2 | Formdan haritaya, gerçek dokunuşla çıkış + varış, ONAYLA, form geri; select değerleri = seçim; `Commerce.preview` gerekçesi; dünya aynı |
| L3 | VAZGEÇ / Escape / başka panel / harita kipi / kayıt yükleme → şerit 0, kip kapalı, harita kipi geri, yeni keydown dinleyicisi 0 |
| L4 | Düzenli sözleşme TEKLİF ET → `legs` [0,s2→t2] + [o,t2→s2], iki konvoy aynı çift, teslim makbuzu |
| L5 | Masa: give `home→t1`, want `t2→s2` (iki yön ayrı çift) → sözleşme / konvoy / teslim; imza çifti içerir |
| L6 | Hediye: Otomatik / Haritadan seç → tek yön konvoy, ilişki imzada değişmez, varışta bir kez (+10) |
| L7 | Geçersizleşen elle seçim: boş değerli seçenek, "Teklif bu hâliyle gönderilmez", sözleşme 0; "Otomatik uygun liman bul" bilinçli dönüş |
| L8 | Çizim bütçesi: kadraj dışı aday çizilmez, kip kapalıyken 0, kare başına `route/preview/freightPlan` 0 |
| L9 | Oyun hızı: duraklatılmış oyunda masadan seçim başlat + VAZGEÇ → hız 0 kalır; pencere yokken `PortPick.start` + iptal → 0; hız 2'de form → seçim → 2 (otomatik hız oynaması yok) |

## 5. Node (motor + MP)

`node tests/liman_harita_secim0_test.js` → **13/0** (`node.log`); K0 **0/13** (`node-k0.log`).

| Test | İçerik |
| --- | --- |
| E1 | Açık çift normalize / rota / imza / konvoy boyunca; çiftsiz teklif otomatik [1,3] |
| E2 | Tek kimlik, NaN, −1, metin, 9999, aynı sistem, ortağın limanı çıkış, kendi limanı varış, gizli liman, limansız sistem → ret, `serialize` aynı |
| E3 | Karışık / farklı çift red; aynı çiftte iki kaynak; aynı kaynak + çift toplanır; iki yön bağımsız çift |
| E4 | Kapasite / abluka → gerekçeli red, başka çifte geçiş yok |
| E5 | Hediye: açık çift; yarım / nesne olmayan çift red (kaynak düşmez); ikinci imza yok; çiftsiz otomatik |
| E6 | `encodeOffer`, `dealLabel` ⚓, Save8 kaydet → yükle aynı sözleşme / konvoy |
| E7 | 6 sıçrama aktarmayla; aktarma yoksa "beş sıçramalık etaplarla" red, yan etki yok; ambargo / savaş red |
| E8 | TOCTOU: önizleme sonrası varış limanı kaybolur → `executeDeal` false, hediye de false, otomatiğe düşmez |
| E9 | `freight` otomatik olmayan çift: bacaklar + iki konvoy; stratejik `nul` açık çiftle (`G.cfg.strategic`) |
| M1 | MP: misafirin açık çiftli teklifi host'ta aynen bekler; kabulde sözleşme / konvoy aynı çift; B aynası görür, üçüncü taraf Z görmez |
| M2 | MP kötü niyetli kargo maddeleri → bekleyen teklif yok, dünya aynı; `quote` salt okunur |
| M3 | MP hediye `source/port`; yarım / aynı sistem red; aynı `cid` tek sözleşme |
| M4 | MP paket (Save8 → yeni oda): bekleyen açık çiftli teklif `loadWorld` + `resume` sonrası aynen, kabul tek sözleşme; bütünlüğü yeniden hesaplanmış kurcalanmış paket (yarım çift / aynı sistem / pilot kargoda fazla anahtar) reddedilir |

Not: `pkgItem`'da **pilot olmayan** kargonun fazla anahtarı K0'da da paketten geçer (normalize bilinmeyen alanı kopyalamaz). Bu fazda değiştirilmedi, M4'te iddia edilmedi.

`tests/ticaret_ag1_test.js` A3 yeni `CARGO_KEYS` biçimini kabul edecek şekilde güncellendi (9/0).

## 6. MP Chromium (T4) — `MP8_SCEN=LH`

Senaryo `tests/helpers/liman-harita-secim0-mp.cjs`: üretim kipi relay süreci + TLS vekili + oyuncu başına kesilebilir hat, H 844×390, B 800×360, C 915×412, ayrı Chromium, MP.7 tasarım lobisi, misafir gerçek STARS arayüzünde. Fikstür host motorunda sentetik: B'ye ikinci liman `s2`, C'ye B'nin gördüğü iki liman `t1/t2` + B'nin görmediği bir liman `hidden`.

| Adım | İçerik |
| --- | --- |
| LH0 | Kurulum + fikstür; misafir B'nin aday listesi = görünür limanlar, `hidden` yok |
| LH1 | Hediye: gerçek dokunuşla haritadan çıkış + varış → GÖNDER → host'ta tek hediye `[EB,s2,t2]`, konvoy; C'de seçim şeridi / kip / çizim izi yok |
| LH2 | Masa: give `home→t1`, want `t2→s2` → TEKLİFİ SUN → host'ta bekleyen teklif aynı çiftler; **C hattı 30 s kesik** (host hız 2 ilerler), teklif bekler; dönüşte C kabul → tek sözleşme, ikinci kabul red; C aynası çiftleri görür |
| LH3 | Kötü niyetli ham `MP1Join.cmd` (yarım, metin, aynı, gizli, yabancı çıkış, fazla anahtar, karışık çift) → 0 sözleşme / teklif, host Save8 SHA aynı |
| LH4 | Host hediye yanıtı düşürülür, misafir aynı `cid` ile yeniden gönderir → tek sözleşme |
| LH5 | B seçim kipindeyken **hat 4 s kesilir**: kip temiz kapanır; yeniden bağlanınca yeni seçim → tek hediye, seçilen çift; yeni keydown dinleyicisi 0 |
| LH6 | İki insan arası **düzenli** sözleşme: formdan haritaya çıkış `s2` + varış `t2` (otomatik olmayan çift) → TEKLİF ET → host bekleyen `freight` teklifi aynı çift + ters karşı yön → C kabul → tek sözleşme, bacaklar / konvoylar seçilen çiftte, C aynasında |

Sonuçlar:

| Koşu | Sonuç | Dosya |
| --- | --- | --- |
| 100/9 ilk koşu (düzeltme öncesi) | LH2 FAIL (misafir önizlemesi TEKLİFİ SUN'u kapattı; §3.2) | `mp8-lh-100-ilk-FAIL.txt`, `mp8-lh-100-ilk-FAIL/` |
| 100/9 düzeltme sonrası, LH0–LH5 | **7/0** | `mp8-lh-100-ara-LH0-5.txt` |
| 100/9 LH6 ilk koşu | LH6 FAIL: test host'u hız 3 → 0 yaparken 700 ms aralık sınırına takıldı (`rate-limited`), oyun akmaya devam etti, `settle` gün eşitliği 45 s'de oluşmadı; sözleşme / konvoy denetimleri o koşuda da geçmişti. İz `mp8-lh6-tani-iz.txt`; test duraklatmayı `G.speed===0` ile doğrular (ürün kodu değişmedi) | `mp8-lh-100-LH6-ilk-FAIL.txt` |
| 100/9 tam (LH6 dahil) | **8/0** | `mp8-lh-100.txt`, `mp8-lh-100/` |
| 100/9 hız düzeltmesinden sonra (§3.3, `commerce-ui.js` son hâli) | **8/0** | `mp8-lh-100-hiz-sonrasi.txt`, `mp8-lh-100-hiz-sonrasi/` |
| 500/16 tohum 404 (`MP8_LH500=1`, hız düzeltmesinden önceki kod) | **8/0** | `regresyon/LH500.txt` |
| K0 relay kökü (`STARS_RELAY_ROOT=<K0>`, beklenen FAIL) | **2/6**: LH0 kurulum PASS, fikstür `PortPick is not defined`, LH1/LH2/LH4/LH5/LH6 seçim düğmesi yok (zaman aşımı); LH3 PASS (K0 çiftli her maddeyi `bad-params` ile zaten reddediyor) | `regresyon/LHK0.txt` |

Sonuç evreleri ayrı ölçüldü: seçim (`pickDone` → `PortPick.s.res`), önizleme (host `quote` / `cargoPreview` yanıtı), teklif sunuldu (host `dip.offers` pending), karşı taraf onayı (`respond` sonucu `ok`), konvoy yüklendi (`G.commerce.convoys`). Varış SP L4/L5/L6 ve Node E1/E9'da; MP'de host hızı kısa tutulduğu için konvoy yüklemesine kadar.

## 7. Save8 / RNG (T5)

`STARS_CONTROL_ROOT=<K0> node tests/liman_harita_secim0_equivalence_test.js` → **5/0** (`equivalence.log`):

- 3 tohum (11 orta/6, 22 orta/5, 404 ulu/9) × 36 ay: iki kolda oyuncu başkentine liman; her ay ticaret formu + anlaşma penceresi + hediye menüsü açılıp kapanır; her 3 ayda çiftsiz kargo + hediye denemesi. Save8 SHA-256 + RNG **her ay birebir**. (Doğal oyunda oyuncunun ulaştığı AI limanı yok → denemeler "yok" / "-"; bu yol sentetik bölümde.)
- Sentetik ticaret dünyası (96a fikstürü, iki kökten): çiftsiz kargo anlaşması + çiftsiz hediye + ters anlaşma + 200 gün konvoy → `G.commerce`, Save8, RNG birebir.
- K0'da oynanmış Save8 adayda açılır, yeniden kayıt bayt bayt aynı.
- Açık çiftli dünya: kaydet → yükle aynı sözleşme / konvoy / kaynak-hedef (Node E6, M4).
- Yeni kayıt K0'da: yeni alan yok; çiftli sözleşme mevcut `legs[].source/target` alanlarında olduğundan K0 aynı kaydı açar. Bekleyen çiftli teklif MP paketindedir; K0 `pkgItem` onu `bad-params`'la reddeder (ileri uyumsuzluk yalnız bekleyen MP teklifinde; bilinen fark).

## 8. Tam Node (T5)

`STARS_TEST_WORKERS=3 node tests/run-all.js` → `evidence/.../node/runall-aday.txt` (paket günlükleri `node/logs/`), karşılaştırma `node/fail-fark.txt`.

| | Taban (PR #102) | Aday |
| --- | --- | --- |
| Paket | 275 | **277** (+ `liman_harita_secim0_test.js` 13/0, + eşdeğerlik NOT RUN — ayrı koşuda 5/0) |
| GEÇEN | 7031 | **7058** |
| KALAN | 54 | **49** |
| NOT RUN | 14 | **15** |

- **Yeni FAIL paketi: 0.** Ortak 13 FAIL paketinin hepsinde PASS/FAIL sayısı taban ile aynı.
- Tabanda FAIL, adayda PASS 6 paket (`beta_fed_fleet0_compat`, `beta_fed_found0_compat`, `beta_galaxy0`, `faz96h71_closed_joint_save`, `mp89_ui_integrity`, `perf2_equivalence`): **değişiklikten değil** — bu oturumda depo önce sığ klonduydu (eski commit'leri `git show` eden paketler çöküyordu); `git fetch --unshallow` sonrası geçiyorlar. Taban sayıları PR #102 raporundan alındı.
- İlk tam koşu 277/7037/58 (`runall-aday-ilk-FAIL.txt`, `logs-ilk/`): `index.html` CSS bloğu `ui-preservation.js`'de çıkarılmamıştı → faz86c_4h ×6, faz93d, bilim_panel N9 FAIL. Tam metin SHA-256 ile çıkarma eklendi (BİLİM bloğu deseni); ilk FAIL günlüğü saklandı.
- Misafir sarmalayıcı düzeltmesinden (§3.2) sonra `guest-stars.js`'i yükleyen Node paketleri yeniden koşuldu: `mp6_mirror` 8/0, `p59_legacy_instant_guard` 3/0, `mp_emir_guvence0` 13/0, `ticaret_ag1` 9/0, `bilim_panel_yenileme0` 9/0, `mp1_relay` 14/0, `mp86_nebula_cache` 3/0, `mp_pwa_surum0` 5/0, `liman_harita_secim0` 13/0 (hepsi taban ile aynı geçer).

## 9. Chromium regresyonları (sırayla)

`K0=<K0> bash research/liman-harita-secim0/regresyon.sh <kanıt>/regresyon LH500 LHK0 DA DB N R J BP I BS BI BZ TI CB PWA` (aday kökü).

Çıktı `evidence/.../regresyon/<ad>.txt` + `<ad>/`. Hepsi aday kökünde, sırayla (aynı anda tek tarayıcı testi), ilk ve tek koşu.

| Test | Sonuç | Not |
| --- | --- | --- |
| `MP8_SCEN=LH MP8_LH500=1` (500/16, tohum 404) | **8/0** | bu fazın MP senaryosu |
| `MP8_SCEN=LH` relay kökü K0 | **2/6** | beklenen negatif kontrol (§6) |
| `MP8_SCEN=DA` (PR #101 aynı oda, 100/9) | **9/0** | |
| `MP8_SCEN=DB` (PR #101 Save8 → yeni oda, 100/9) | **9/0** | |
| `MP8_SCEN=N` (ağ kopmaları) | **9/0** | |
| `MP8_SCEN=R MP8_MONTHS=6` (kayıt / relay / devam) | **5/0** | |
| `MP8_SCEN=J` (kayıt → yeni oda, olay / ilk tersane, aynı cid) | **5/0** | |
| `MP8_SCEN=BP` (PR #102 bilim paneli) | **6/0** | |
| `MP8_SCEN=I MP8_I_MIN=8` (500/16, host + 2 misafir, 8 dk) | **4/0** | |
| `MP8_SCEN=BS` (PR #99 sade Borsa) | **6/0** | |
| `MP8_SCEN=BI` (P59 Borsa ilan) | **7/0** | |
| `MP8_SCEN=BZ` (PR #100 süresiz ilan) | **6/0** | |
| `MP8_SCEN=TI` (PR #96 ticari transit ilanı / görünürlük) | **2/0** | |
| `MP8_SCEN=CB` (P61 Konsey–Borsa) | **3/0** | |
| `browser-96h10.cjs` (PWA) | **27/0** | |

PR #97 5 sıçrama kuralı Node'da (`ticaret_menzil*`, tam koşuda) ve bu fazın E7 / SP L4–L5 rota denetimlerinde, ayrıca `browser-ticaret-menzil5-sp.cjs` (aşağıda).

Tek oyunculu ticaret / Borsa tarayıcı regresyonları (hız düzeltmesinden sonra, aday kökü, sırayla; `regresyon/sp-<ad>.txt`):

| Test | Aday | K0 (`STARS_ROOT=<K0>`) | Not |
| --- | --- | --- | --- |
| `browser-ticaret-menzil5-sp.cjs` (PR #97) | **15/0** | — | |
| `browser-borsa-sade-panel0-sp.cjs` (PR #99) | **21/0** | — | |
| `browser-borsa-ilan-suresiz0-sp.cjs` (PR #100) | **24/0** | — | |
| `browser-p59-borsa-sp.cjs` | **18/0** | — | |
| `browser-ticaret-tamamlama0-sp.cjs` | 9/6 | 9/6 | U1 ×3 (`taslakta 25 mineral`, `undefined !== 25`) ve U5 ×3; **K0'da aynı vakalar aynı iletiyle FAIL** → bu fazdan bağımsız, önceden var |
| `browser-ticaret-son-eksikler0-sp.cjs` | 18/6 | 18/6 | V6 ×3 (`yenileme düğmesi`) ve V8 ×3 (`/Gereken transit izni/`); **K0'da aynı** → önceden var |

İki eski SP testinin FAIL'leri K0'da (PR #102) birebir aynı iletiyle tekrarlandığı için bu fazın gerilemesi değildir; kökleri bu fazda incelenmedi (AÇIK, §12). Muhtemel kaynak sonraki fazların R1 (anlık mal kapalı) ve transit / yenileme akışı değişiklikleri; doğrulanmadı.

## 10. Performans (F)

Araçlar: ay maliyeti `research/ticaret-teslim-degeri0/perf-abba.cjs` (aynı Node süreci, ABBA, gerçek saat, örnek başına Save8 SHA); kare maliyeti `research/liman-harita-secim0/perf-frame.cjs` (aynı Chromium, iki bağlam, 844×390 dokunmatik, ABBA, her turda kip başına 121 kare; normal / Diplomasi / seçim kipi; `Commerce.route/preview/freightPlan` sayaçları). Her ölçümün A/A eşi (K0 ↔ K0) gürültü bandıdır. Kayıtlar 60. ay (`kayit-uret.cjs`): ULU / 11 AI tohum 11, 500 / 16 AI tohum 404. Kanıt `perf/`.

### 10.1 Ay maliyeti (K0 → aday)

| Kayıt | N | ABBA p50 | ABBA p95 | ABBA ort. | A/A p50 | A/A p95 | Save8 SHA |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ULU / 11, ay 60 | 24 | −%2,24 | −%1,23 | +%2,03 | +%19,86 | +%1,66 | aynı (`e96f2bee…`) |
| 500 / 16, ay 60 | 24 | +%4,83 | +%12,34 | +%4,76 | −%1,75 | −%2,51 | aynı (`c5ca3ae4…`) |
| 500 / 16, ay 60 | 40 | **+%0,22** | **−%14,63** | −%3,57 | +%0,01 | +%0,44 | aynı |

N=24 500 koşusu oynak çıktığı için N=40 ile yinelendi; N=40'ta medyan fark A/A ile aynı düzeyde, p95 adayda daha düşük (gürültü). Yeni kod ay adımına girmez (AI çift vermez; `freightPlan` `fixed` dalı yalnız açık çiftle); `oppMean`/`tickMean` (ticaret fırsatı / Commerce.tick ortalaması) farkı ≤ 0,7 ms. Ay maliyeti için sonuç: **gürültü içinde, gerileme yok**.

### 10.2 Kare maliyeti (Chromium `View.draw`, ms; 10 tur ABBA, kip başına n=1210)

| Durum | Kip | K0 p50 / p95 / ort. | Aday p50 / p95 / ort. | Fark p50 / p95 | A/A fark p50 / p95 | A/A ort. farkı | Aday ort. farkı |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 100 / 9 | normal | 0,7 / 1,1 / 0,734 | 0,7 / 1,3 / 0,746 | 0 / **+%18,2** | 0 / +%10 | +%2,0 | +%1,6 |
| 100 / 9 | Diplomasi | 0,7 / 1,2 / 0,795 | 0,7 / 1,5 / 0,781 | 0 / **+%25** | 0 / +%8,3 | −%4,1 | −%1,8 |
| 500 / 16 | normal | 1,2 / 2,0 / 1,253 | 1,1 / 1,9 / 1,222 | −%8,3 / −%5 | +%10 / +%6,3 | +%2,6 | −%2,5 |
| 500 / 16 | Diplomasi | 1,1 / 1,96 / 1,234 | 1,2 / 2,1 / 1,289 | +%9,1 / +%7,4 | 0 / +%2,4 | −%1,3 | +%4,5 |
| 100 / 9 | seçim (yalnız aday) | — | 0,7 / 1,2 / 0,802 | — | — | — | — |
| 500 / 16 | seçim (yalnız aday) | — | 1,2 / 1,8 / 1,285 | — | — | — | — |

- Kare başına `Commerce.route` / `preview` / `freightPlan` çağrısı: K0 ve aday, normal / Diplomasi / seçim kipinde **0** (sayaçlar boş; seçim kipinde değerlendirme dokunuşta).
- Chromium `performance.now` bu bağlamda 0,1 ms'ye yuvarlanır; kare ~0,7–2 ms olduğundan p95 farkları 1–4 adım. 100/9'da p95 farkı 0,2 ms (2 adım), A/A'da 0,1 ms (1 adım). Ortalamalar A/A bandı içinde. Aday her karede `PortPick.s` boşsa hemen dönen bir sarmalayıcı ekler; başka iş yok.
- Seçim kipi (yalnız açıkken) ortalaması normal kipe göre 100/9'da +%7,5, 500/16'da +%5 (⚓ adaylar + şerit).
- **Karar KISMEN:** rota taraması 0 şartı TAMAM; ay maliyeti gürültü içinde; kare p95 +%5 eşiği 100/9'da zamanlayıcı çözünürlüğü yüzünden kanıtlanamadı (fark A/A'nın iki katı, mutlak 0,2 ms). Fiziksel Android ölçümü NOT RUN.
- İlk kare ölçümleri (`perf/hiz-hatasi-oncesi/`) §3.3'teki hız hatası yüzünden geçersiz: aday kolu seçim kipinden sonra akan oyunu çiziyordu. Karar için kullanılmadı, tarihsel kayıt olarak saklandı.

## 11. Gizlilik

- Misafir aday listesi yalnız `humanVisionContext` görünür + sistemi taranmış (`b.liman` aynada) limanlar; B'nin görmediği C limanı aday değil (LH0, Node E2 "gizli liman").
- Önizleme host'un mevcut `quote` / `cargoPreview` yanıtı: yalnız ok + gerekçe; rota düğümleri, kapasite, istasyon sahibi, yabancı stok dönmez. Karşı tarafın stok satırları misafirde gizli kalır (MP.7.1 kuralı).
- C (üçüncü taraf ya da karşı taraf) B'nin seçim kipini / şeridini / taslağını görmez (LH1); seçim taslağı ağ alanı değildir.
- Kötü niyetli girdiler host'ta 0 mutasyonla reddedilir, gerekçe gizli kimlik dökmez (LH3, Node M2).

## 12. Açık kalanlar / NOT RUN

- Eski SP testleri `browser-ticaret-tamamlama0-sp.cjs` U1 / U5 ve `browser-ticaret-son-eksikler0-sp.cjs` V6 / V8: K0'da da FAIL (§9); bu fazda dokunulmadı, kök AÇIK.
- **Borsa `boardOnceCap` misafir "Uygun rota yok" yanlış önizlemesi: AÇIK.** Borsa ilan akışı bu fazda değişmedi (kapsam dışı; görev §1-D).
- Borsa ilanına liman bağlama: kapsam dışı / ayrı karar.
- Transit izni gerektiren koridorda açık çift: motor `freightPlan` aynı `route` / izin kapısını kullanır (E7 ambargo / savaş, 6 sıçrama aktarma); ayrı bir "izin iste → açık çift" uçtan uca tarayıcı senaryosu koşulmadı.
- MP'de Save8 → yeni oda **açık çiftli bekleyen teklif**: Node M4'te gerçek paket gidiş-dönüşüyle; Chromium'da yalnız genel DB regresyonu.
- Harita üzerinde kısmi rota çizgisi: çizilmiyor (gerekçe satırı ve ~ETA gösteriliyor). Gizli düğümleri sızdırmamak için bilinçli olarak eklenmedi.
- Fiziksel Android, gerçek internet, LAN, Render: **NOT RUN**.
