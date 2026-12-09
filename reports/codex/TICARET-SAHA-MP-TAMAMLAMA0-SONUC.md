# TİCARET-SAHA-MP-TAMAMLAMA.0 — sonuç

Görev: `TICARET-SAHA-MP-TAMAMLAMA0.md` (görev dalı `claude/stars-ticaret-saha-mp-tamamlama0-gorev`; bu fazın taslak PR'ı #106 o dala açıldı). Uygulama dalı `claude/stars-ticaret-saha-mp-tamamlama0`. Sabit ürün tabanı (K0) PR #105 HEAD `d3517957c77a79964ac688b3a5a2753b9bff769d` (`git archive` sabit kopya). Kimlik değişmedi: 96h10p58 / MP.8.9b57, Save8 v8, MP paket 4, protokol 1. ZIP / etiket / sürüm yok; yeni Save8 alanı, yeni MP ileti türü ya da komut yok. `RELEASE-MANIFEST.json` yalnız `commerce.js` ve `ui.js` SHA'sı; `python3 tools/verify-release.py` DOĞRULANDI (19 dosya, build 96h10p58). Main, Render, canlı relay, ücretli işlem: dokunulmadı.

## 0. Kapı tablosu

| Kapı | Durum | K0 | Aday | Kanıt |
| --- | --- | --- | --- | --- |
| A — TE500 TE4 Save8 | TAMAM (kök bulundu; ürün hatası değil) | PR #105 TE500 TE4 aralıklı 1/3 FAIL | Kök: boşta (hız 0) host'un STARS arayüzü `UI.refresh` → kenar çubuğu `p_sistem → jointPanel → jointView → aiView → explorationContext → … → borderPressure / totalPower`, eskimiş günlük güç önbelleğinin damgasını (`_powAt` / `_pressAt`, Save8'e girer) yazar. Komut mutasyonu değil. Node'da K0 = aday aynı 18 (100/9) / 32 (500/16) alan, gün / RNG aynı. Yeni TE4 (kök deneyi + durağanlaşma + komut başına tam Save8 + RNG + aynı cid): TE500 3 tohum × 10, TE 3 tohum × 6 → 16/16 6/0, fark 0 | `te4/` |
| B — Borsa misafir "Uygun rota yok" | TAMAM | Node B1–B8 4/4; MP8 BR 4/3 (BR1 misafir kesin red, host 980 sınır + ilanı kabul) | Node 8/0; BR 7/0 (100/9 ve 500/16); host yetkili tek sayı (`mkt.cap`), C'ye sızma yok, host yoksa "denetleniyor", İLAN VER'de host yeniden denetler | `borsa/` |
| C — U1 / U5 / V6 / V8 | TAMAM (test semantiği eskimiş + U5'te K0'dan gelen animasyon yarışı; ürün hatası değil) | SP tamamlama0 9/6, son-eksikler0 18/6 | tamamlama0 15/0, son-eksikler0 27/0 (800×360 / 844×390 / 901×411 ve DPR2 + dokunma 800×360 / 844×390 / 915×412); V9 yeni (pakt ↔ bağımsız izin) | `uv/` |
| D — MP aynı oda + Save8 → yeni oda ticaret dönüşü | TAMAM (otomatik); açık bulgu D-1 | — (yeni senaryo) | `MP8_SCEN=TD` 10/0 (100/9) ve 10/0 (500/16); DA / DB / N / R / J / I regresyonu §6 | `donus/` |
| E — Node / Save8-RNG / Chromium / gizlilik / verify-release | TAMAM (iki açık bulgu K0 kökenli, §6.2) | Node 281 / 7.087 / 49 / 17 NOT RUN | Node 283 / 7.095 / 49 / 18 NOT RUN, FAIL kümesi K0 ile vaka vaka aynı (yeni FAIL 0); Save8/RNG 5/0 (3 tohum × 36 ay SP + MP host 36 ay + eski kayıt); Chromium 35 senaryo sırayla: 33 PASS, SPBIS 23/1 ve SPTT 14/1 (ikisi de K0'da var; SPTT test eşitlemesiyle 15/0 ×10) | `node/`, `esdeger/`, `regresyon/` |
| F — CPU | TAMAM (doğrudan iş ölçüsü) | | Yayın: eklenen iş 0,02–0,52 ms = %0,24–2,64 (≤ %5); ilk sürüm +%9–30 idi, yeniden yazıldı. Kare başına rota taraması 0; çizim yolu K0 ile aynı. Ay: çalışma zamanı değişikliği yok, AB A/A bandında. Duvar saati farkları tek koşuda A/A bandında (ayrım gücü yok) | `cpu/` |
| G — Saha | NOT RUN | | Fiziksel Android, gerçek internet / LAN, canlı Render koşulmadı | — |

## 1. Kapı A — TE500 TE4 Save8 tutarsızlığı

**Belirti (PR #105):** `MP8_SCEN=TE MP8_TE500=1` TE4 "ham komutlar … Save8 aynı" üç koşudan birinde FAIL (host Save8 `6a802c67 → 0202bb3e`), 100/9'da görülmedi.

**Yöntem.** TE4 tanısı host'ta yapıldı (`tests/helpers/ticaret-acil-eksikler0-mp.cjs`):

1. Kontrollü kök deneyi (deterministik): hız 0, `G.day += 1; Commerce.tick(1)` (TE3'teki gibi gün ilerler ama kimse `totalPower` çağırmaz), anlık görüntü `k0`, sonra arayüzün kendi periyodik çağrısı `UI.refresh()` bir kez, anlık görüntü `k1`.
2. Komutsuz gözlem (A/A): 2,6 sn aralıklı ardışık görüntüler iki kez eşit olana dek (en çok 5); fark alan düzeyinde.
3. Her reddedilen ham komut (başkasının istasyonu, metin kimlik, istasyon = varış) için hemen önce / hemen sonra tam Save8 SHA-256 + RNG; ardından **aynı cid** ile yeniden gönderim (host sonuç önbelleği) ve yine tam Save8.
4. `totalPower` yeniden hesaplamasının çağrı yığını (yalnız ölçüm sarmalayıcısı).

**Kök.** Chromium'da `k0 → k1` farkı yalnız `$.emps.#._powAt` ve `$.emps.#._pressAt` (TE 100/9: 22–24 alan, TE500 500/16: 34–38 alan, tohuma göre; gün ve RNG aynı; her koşuda `TE4 KÖK` satırı). Yığın:

```
borderPressure diplomacy.js:36 < influenceAt diplomacy.js:53 < claimOf diplomacy.js:106 < reinforcementThreats main.js:5831
 < explorationContext main.js:4611 < aiView ai.js:29 < jointView ai.js:1198 < jointPanel ui.js:26 < p_sistem ui.js:2334 < refresh ui.js:2290
```

Yani boşta duran host'un arayüzü (kenar çubuğu 2,2 sn'de bir yenilenir) eskimiş günlük güç önbelleğinin damgasını yazar; bu alanlar Save8'e girer. PR #105'teki ilk FAIL bu pencereye denk geldi (TE3 günü ilerletip hemen TE4'e geçer). **Komut mutasyonu değil:** her ret komutunda öncesi / sonrası Save8 + RNG birebir; aynı cid tekrarında da birebir.

**K0 = aday.** `research/ticaret-saha-mp-tamamlama0/te4-guc-onbellek-tani.cjs` (Node, tek oyunculu, gerçek runtime): K0 ve aday ulu/9 s11 ve s500/16 s404'te aynı 18 / 32 alan, aynı gün (41) ve RNG → davranış K0'dan geliyor, bu fazın değişikliği değil; ürün kodu değiştirilmedi (arayüzün günlük önbellek damgası yazması 95C'den beri bilinen sınıf; P62 Save8 yeniden yazımı bu görevin dışında).

**Test değişikliği (gevşetme yok).** Eski TE4 "boşta 600 ms sonra Save8 aynı" iddiası iki ayrı olguyu karıştırıyordu. Yeni TE4: (a) kök deneyini İDDİA eder (yalnız `_powAt/_pressAt`, gün/RNG aynı), (b) dünyanın durağanlaştığını iddia eder, (c) ardından her ret komutunu TAM Save8 + RNG eşitliğiyle ölçer, (d) eski son iddia (`s0 → +600 ms` aynı) ve konvoy sayısı aynen kalır. Zaman aşımı artırılmadı.

**Tekrarlar** (`research/ticaret-saha-mp-tamamlama0/te-tekrar.sh`, `te4/tekrar/ozet.txt`):

| Senaryo | Tohum × tekrar | Sonuç |
| --- | --- | --- |
| TE500 (500/16) | 404 × 4, 42 × 3, 123 × 3 | 10/10 6/0, fark 0 |
| TE (100/9) | 11 × 2, 42 × 2, 123 × 2 | 6/6 6/0, fark 0 |

Bir TE s42 koşusu altyapı nedeniyle düştü (relay `EADDRINUSE` port çakışması, süreç asılı kaldı, öldürüldü rc=143; günlük korunur `TE-s42-2.txt`); aynı tohum yeniden koşuldu, PASS.

## 2. Kapı B — Borsa misafir yanlış "Uygun rota yok"

**K0 kanıtı.** `MP8_SCEN=BR` (orta, 3 insan + 5 AI, s22; `tests/helpers/ticaret-saha-mp-borsa.cjs`): B'nin limanı ve AI Z'nin limanı aynı zincirde, B Z limanını istihbaratla tanır (intel 2) ama görmez. K0'da B'nin gerçek formu (tek sefer, 900 enerji) **"Uygun rota yok: temaslı devletlerin tanıdığın Ticaret Limanına hat yok"** der; aynı anda host `Commerce.boardOnceCap(B)` = **980** ve BR2'de host aynı ilanı **kabul eder**. Sonuç BR 4/3 (BR1, BR4, BR5 FAIL; `borsa/br-k0.txt`).

**Kök.** Misafir aynası (`research/mp6/mirror.js`) yabancı gezegene sahip / koloni / `b.liman` alanını yalnız görünür (`v`) ya da kendi sistemde koyar. Host `Commerce.identifiedPort` ise istihbarat ≥2 ile de tanır. Misafirin yerel `boardOnceCap`'i bu limanı bilmediğinden 0 döndürüyor, `boardSpecIssue` kesin red veriyordu (yanlış negatif).

**Düzeltme (dar, host yetkili):**

- `research/mp0/mp-core.js` `mktView`: borsa açıkken yalnız izleyicinin **kendi** tek seferlik sınırını tek sayı olarak ekler (`mkt.cap`, host'un `boardSpecIssue`'da kullandığı `Commerce.boardOnceCap(izleyici)` ile aynı değer). Liman / rota / kapasite listesi / sahip / sistem kimliği gitmez. Hesap `boardCapOf(e,ctx)`: aynı tanınan liman çiftleri ve aynı `routeVolume` maksimumu, ama uzak insanın görüş kümesi için `aiView` ÇAĞRILMAZ — `aiView`'in geçerli önbellek girdisi (aynı anahtar: gün, `aiIntel`, `G.fleets` kimliği / sayısı) varsa onun kümesi, yoksa `viewFor`'un aynı çağrıda zaten kurduğu `explorationContext(e)`. İlk sürüm (`Commerce.boardOnceCap` + `AI_VIEW_CACHE` geri koyma) 500/16 geç oyunda yayın başına 4–7 ms ekliyordu (§7.2 ilk ölçüm); bu sürüm ek görüş hesabı yapmaz ve önbelleğe yazmaz. `_` önekli önbellekleri `publishTo`'nun `pure()`'u geri koyar. Hafıza yok (host'un aynı gün içindeki yerel değişikliği bir sonraki yayında görünür). Eşitlik: Node B8 (istihbaratla tanınan / gizli / görünür liman varyantları + doğal ulu/9 36 ay MP host'ta her 6 ayda bütün devletler için `viewFor(e).mkt.cap === Commerce.boardOnceCap(e)`) ve `research/ticaret-saha-mp-tamamlama0/cap-esitlik.cjs` (6 gerçek geç oyun kaydında bütün insan / AI izleyiciler: 9/9, 9/9, 9/9, 16/16, 18/18, 18/18 eşit; görünürlük gerektiren izleyici 4–17; `cpu/cap-esitlik.json`).
- `research/mp6/client/guest-stars.js`: misafirin kendi devleti için `Commerce.boardOnceCap` = host sayısı; host verisi yoksa ya da host bağlı değilse `null`.
- `commerce.js boardSpecIssue`: `null` sınır kesin rota reddi üretmez (sayı sınırında eski metinler aynen). Tek oyunculu ve host'ta işlev her zaman sayı döndürdüğünden davranış aynı (§4).
- `ui.js boardFormHtml`: `null` → "Rota uygunluğu host'ta denetleniyor… (kesin karar İLAN VER'de host'tan gelir)" (`data-state="pending"`); sayı → eski metin (`data-state="ok"`).
- Host İLAN VER'de (`board` komutu → `boardPost` → `boardSpecIssue`) yeniden denetler; kotalar (30 günde 6 ilan, Süresiz, ücret eşleşmede), AI ilan davranışı değişmedi.

**Önce / sonra (host sınırı 980, B formu 900 enerji):**

| | K0 | Aday |
| --- | --- | --- |
| B formu | "Uygun rota yok" (kesin red, İLAN VER engellenir) | "≈ 980 birim" (host sınırı) |
| Host İLAN VER | kabul (BR2) | kabul (BR2) |
| Ters kontrol: host Z limanını kapatır | — | host reddeder; B formu host kararıyla "Uygun rota yok"; İLAN VER → red, ilan yok (BR3) |
| Host verisi yok | — | "denetleniyor", kesin red yok; İLAN VER host'a gider (BR5) |
| Gizlilik | — | C görünümünde yalnız C'nin kendi sınırı; B sınırı / gizli Z limanı C'de yok; B aynasında gizli limanın yapısı yok (BR4) |

Node `tests/ticaret_saha_mp_borsa_test.js` (B1–B8): K0 4/4 (B1, B3, B6, B8 FAIL), aday 8/0. B5 yayın görünümünün (publishTo ile aynı `pure(viewFor)`) Save8 / RNG / izleyicinin AI görüş önbelleğini değiştirmediğini, B6 aynı gün içindeki host değişikliğinin hafızasız yansıdığını, B7 gizliliği, B8 yayın sınırının `Commerce.boardOnceCap` ile eşitliğini sınar. Chromium BR: aday 7/0 (100/9 `orta/5 s22`) ve 7/0 (500/16 `s404`, `MP8_BR500=1`); son `boardCapOf` üstünde yeniden koşuldu (§6.2).

## 3. Kapı C — U1 / U5 / V6 / V8

K0'da dört vaka yeniden üretildi (SP `tests/browser-ticaret-tamamlama0-sp.cjs` 9/6, `tests/browser-ticaret-son-eksikler0-sp.cjs` 18/6; `uv/k0-eski/`). Hepsi **test semantiği eskimiş**, ürün hatası değil:

| Vaka | Sınıf | Kanonik kural (testte belgelendi) |
| --- | --- | --- |
| U1 | test eski: anlık `res` | P59 R1: normal mal devletler arası yalnız Commerce konvoyuyla; masada anlık kaynak yok, `cargo {r,v}` fiziksel kargo |
| U5 | test eski: transit süre penceresi | c10bff2c ile transit talebinde süre seçimi (5 yıl / Süresiz) zorunlu; dokunma noktası süre penceresinde (`u5-dokunma-tani.cjs`, `u5-sure-penceresi-dokunma-noktasi.png`) |
| V6 | test eski: toplu yenileme + süre | yenileme süre seçimiyle; toplu yenileme tek işlem |
| V8 | test eski: `permitNeeded` + süre | üçüncü devlet koridoru `permitNeeded` (eksik izin sahipleri) → süre seçimi → talep |

Yeni pozitif + negatif vakalar eklendi; V9 yeni (pakt hakkı ile bağımsız izin ayrımı). Aday: tamamlama0 15/0, son-eksikler0 27/0 üç yatay görünümde (800×360 / 844×390 / 901×411) ve **DPR 2 + dokunma** 800×360 / 844×390 / 915×412 (`uv/aday-dpr2-915/`, `SP_DPR=2 SP_VIEWS=…`). Bu fazın son çalışma zamanı üstünde yeniden koşu §6.2'de. Orada U5'in ikinci, zamanlamaya bağlı bir kökü çıktı (açılış animasyonu sırasında dokunma; K0'da da 4/4 koşuda): test animasyon bitimine eşitlendi, aday ve K0 15/0 ×4, DPR2 15/0 ×2 (§6.2).

## 4. Save8 / RNG

`tests/ticaret_saha_mp_equivalence_test.js` (`STARS_CONTROL_ROOT=<K0>`): **5/0** (`esdeger/esdeger.txt`):

| Vaka | Sonuç |
| --- | --- |
| Tek oyunculu s11 orta/6, borsa Konsey'le açık | 36 ay her ay Save8 SHA-256 + RNG birebir; ilan defteri aynı (27 ilan) |
| Tek oyunculu s22 orta/6, borsa açık | 36 ay birebir (2 ilan) |
| Tek oyunculu s404 ulu/9, borsa açık | 36 ay birebir (13 ilan) |
| MP host orta/5 s22 + 2 uzak insan (B, C), borsa açık, 3 günde bir `MP.publish` | 36 ay her ay Save8 + RNG birebir; adayda 720 yayın gününde B / C'ye giden görünümde sayısal `mkt.cap` (K0'da alan yok). Bu doğal dünyada B'nin tanınan limanlı ortağı olmadığından değer 0; değer eşitliği B8 / `cap-esitlik.cjs`'te |
| K0'da 60 ay oynanmış ulu/9 Save8 | adayda açılır; yükle → kaydet aday = K0 bayt bayt |

İlk koşu (yeni `boardCapOf` öncesi iddia "aday yayında `boardOnceCap` çağırır") yeni tasarımda 4/1 FAIL verdi: tasarım gereği yayın artık bu işlevi çağırmıyor. İddia, misafire giden iletideki `mkt.cap` ölçümüne çevrildi (gevşetme değil: aday sayı, K0 yok ve Save8/RNG eşitliği aynen); FAIL çıktısı bu raporda kayıtlı, yeniden koşu 5/0.

Ek kanıtlar: Node B5 (yayın görünümü salt okunur), `yayin-abba.cjs` her blok sonunda iki kolun Save8 + RNG eşitliği (6 geç oyun kaydı × 3 kol (AB / A/A / borsasız) × 8 blok: hepsinde 8/8 birebir).

## 5. Kapı D — MP ticaret dönüşleri (`MP8_SCEN=TD`)

`tests/helpers/ticaret-saha-mp-donus.cjs` (`tests/browser-mp8.cjs` TD; `MP8_TD500=1` → s500 / 16 AI / s404). Üretim relay süreci + TLS vekili + oyuncu başına kesilebilir / dondurulabilir hat; host + B + C ayrı Chromium; gerçek STARS misafir arayüzü; komutlar misafirin `MP1Join.cmd` yolundan.

Fikstür (SENTETİK, host motoru; `td.json prep`): yalıtılmış 10 sistemlik zincir, B istasyonu c1 (`built.tic_ist`), B / C / Z limanları c3 / c6 / c9, B limansız gözlem kolonileri c5 / c8, B ↔ Z ticaret paktı, Z → B süresiz izin, Konsey borsaKur, B'de 6 Nulllit (C'de 0).

| Adım | 100/9 | 500/16 |
| --- | --- | --- |
| TD1 B gerçek formu: istasyon c1 → Z c9, host önizlemesi `permitNeeded` (yalnız C bacakları, 36 ◈); izinsiz istasyon hediyesi host'ta red (`rules:rules`); 5 yıl + İSTE dokunuşu → talep bekler | PASS | PASS |
| TD2 B hattı 4 sn kesilir → aynı koltuk (dönüş ≈ 7,9 sn); talep aynen bekliyor; B `mpEcon` yalnız pakt ortağı Z, C `mpEcon` yok | PASS | PASS |
| TD3 C 30 sn kopar (host 10 gün) → döner; C oyu host yanıtı düşürülerek + **aynı cid**: tek commit, B tam bir kez 36 ◈ (800 → 764), C → B ve C → Z 5 yıl; ikinci oy `rules:transit` | PASS | PASS |
| TD4 B istasyon c1 → Z c9 fiziksel hediye kargosu (izinli C koridoru) + B → C tek seferlik stratejik kargo teklifi (Nulllit) bekler | PASS | PASS |
| TD5 borsa: B süresiz aylık ilan + tek seferlik satış; C teklif; B son onayı yanıt düşürülerek + aynı cid → tek sözleşme, tek ilan ücreti (8), C tek ödeme; ikinci kabul red | PASS | PASS |
| TD6 C sekmesi yenilenir (aynı profil yeni sekme) + B arka plan (CDP frozen → active, host 5 gün): aynı devlet, `mpEcon` B → Z, C yok | PASS | PASS |
| TD7 Save8 → H / B / C / relay kapanır → yeni relay süreci → yeni oda (farklı kod); ticaret kayıtları (`G.commerce`, izinler, borsa) birebir; gün / RNG aynı; yoldaki konvoylar tek teslim; eski stratejik teklif tek kabul | PASS | PASS |
| TD8 yeni odada B formu AÇIKKEN host B–Z paktını bozar → B hücreleri ≤5 sn '?' (556 ms / 268 ms); Z limanı süresiz bağımsız izinle açık; C izni geri alır; süresiz ilan aynen | PASS | PASS |

**TD7 Save8 SHA farkı (P62 sınıfı, önceden var).** Gidiş-dönüşte gün, RNG ve ticaret kayıtları aynı, Save8 SHA farklı (100/9: 101 alan; 500/16: 121 alan; `inc.*`, `_prof`, `_trAt`, `_supAt`, `_gateAt`, `_trCache`, `trade.cap`, `cgNeed`, `adminCost`, `foodNeed`, `fleetUp`, `sys.se`, `sys.nc`). Aynı sınıf salt yükle → kaydet ile **K0'da da** üretilir: `research/ticaret-saha-mp-tamamlama0/yukle-kaydet-fark.cjs` ulu/9 m60 124 alan, s500/16 m60 181 alan; K0 ve aday çıktıları birebir (`donus/td-tani/yukle-kaydet-{k0,aday}.json`). Bu, görevde kapsam dışı bırakılan genel Save8 P62 yeniden yazımıdır; bu fazda dokunulmadı.

**Açık bulgu D-1 (düzeltilmedi, karar gerekli).** İlk TD koşusunda (`donus/td-tani/td-ilk-kosu.txt`, 4/6) B'nin kargo formu "Ortağın bilinen bir varış limanı yok" dedi. Kök: misafir aynası istihbaratla **tanınan** ama **görünmeyen** yabancı limanı taşımaz (sahip `-1`, gezegen listesi boş); host `Commerce.identifiedPort` bunu tanır. `research/ticaret-saha-mp-tamamlama0/misafir-liman-tani.cjs` K0'da ve adayda aynı sonucu verir (`donus/td-tani/misafir-liman-tani-{k0,aday}.json`: host `identifiedPort=true`, intel 2, görünür değil; aynada sahip −1, gezegen 0). Borsa için tek sayı yeterliydi (Kapı B); kargo / hediye hedef listesi ise yabancı liman kimliği ve sahibini gerektirir. Görev metni yabancı liman / sistem kimliği sızdırmayı yasakladığından ve "istihbaratla tanınan liman misafire ne kadar gösterilir" bir gizlilik / tasarım kararı olduğundan bu fazda düzeltilmedi. TD fikstürü bu yüzden B'ye limansız gözlem kolonileri (c5 / c8) verir; limanlar sensör menzilinde. Öneri §9.

## 6. Kapı E — regresyonlar

### 6.1 Tam Node (`STARS_TEST_WORKERS=3 node tests/run-all.js`)

Taban K0 git worktree'de (`git archive` kopyasında git isteyen paketler çöker: `node/runall-k0-gitarchive-bilgi.txt` 281 / 7.072 / 55). Aday son kodla (yeni `boardCapOf`, son test dosyaları) yeniden koşuldu.

| Kök | Paket | GEÇEN | KALAN | FAIL paket | NOT RUN |
| --- | --- | --- | --- | --- | --- |
| K0 (worktree `d3517957`) | 281 | 7.087 | 49 | 13 | 17 |
| Aday | 283 | 7.095 | 49 | 13 | 18 |

- Paket farkı +2: `ticaret_saha_mp_borsa_test.js` (8/0) ve `ticaret_saha_mp_equivalence_test.js` (run-all'da `STARS_CONTROL_ROOT` verilmediği için NOT RUN; ayrı koşu 5/0, §4). GEÇEN farkı +8 = borsa testi.
- FAIL paket kümesi ve 23 FAIL vakası K0 ile **birebir** (`node/fail-vaka-{k0,aday}.txt`; `beta_fed_found0_events`, `faz85e`, `faz86e`, `faz95c1`, `faz95d` (Node v22 bilinen), `faz95e`, `faz96c2`, `faz96e`, `faz96f3`, `faz96h10`, `faz96h31`, `faz96h8`, `faz96h9` — hepsi PR #105'te de). **Yeni FAIL 0.**
- run-all yan etki dosyaları (`tests/audit-95d`, `tests/audit96e1`, `tests/navy-95a-after-*.json`, `tests/audit96g2`) geri alındı / silindi.

### 6.2 Chromium (aday, sırayla, `research/ticaret-saha-mp-tamamlama0/regresyon.sh`)

Sırayla (aynı anda tek tarayıcı testi), son çalışma zamanı + son `mp-core` üstünde (BR / BR500 / TD / TD500 `boardCapOf` yeniden yazımından SONRA yeniden koşuldu). Kanıt `regresyon/`.

| Senaryo | Kapsam | Sonuç |
| --- | --- | --- |
| TE | MP ticaret acil eksikler (100/9) | 6/0 PASS |
| TE500 | TE 500/16 (Kapı A TE4 dahil) | 6/0 PASS |
| SPTAE | SP ticaret acil eksikler | 21/0 PASS |
| AM | MP ambargo | 7/0 PASS |
| AM500 | MP ambargo 500/16 | 7/0 PASS |
| LH | MP liman harita seçim | 8/0 PASS |
| LH500 | LH 500/16 | 8/0 PASS |
| DA | MP aynı oda dönüşü | 9/0 PASS |
| DB | MP Save8 → yeni oda | 9/0 PASS |
| N | MP ağ kopmaları | 9/0 PASS |
| R | MP kayıt / relay / devam (6 ay) | 5/0 PASS |
| J | MP kayıt → yeni oda, olaylar | 5/0 PASS |
| BS | MP borsa sade panel | 6/0 PASS |
| BI | MP borsa ilan | 7/0 PASS |
| BZ | MP borsa süresiz | 6/0 PASS |
| TI | MP ticaret istasyonu | 2/0 PASS |
| CB | MP borsa ücret | 3/0 PASS |
| BP | MP bilim paneli | 6/0 PASS |
| I | MP 500/16 uzun oturum (8 dk) | 4/0 PASS |
| PWA | PWA 96h10 (gerçek Chromium + SW) | PASS (tüm denetimler, EXIT 0) |
| SPAMB | SP ambargo | 12/0 PASS |
| SPLHS | SP liman harita seçim | 27/0 PASS |
| SPBSP | SP borsa sade panel | 21/0 PASS |
| SPBIS | SP borsa ilan süresiz | 23/1 **FAIL** |
| SPTT | SP ticaret tamamlama (U1–U5) | 14/1 **FAIL** |
| SPTSE | SP ticaret son eksikler (V1–V9) | 27/0 PASS |
| SPTM5 | SP ticaret menzil5 | 15/0 PASS |
| SPP59 | SP P59 borsa | 18/0 PASS |
| SPBPY | SP bilim panel yenileme | 30/0 PASS |
| SPUV2 | SP son eksikler DPR2 + dokunma (800×360 / 844×390 / 915×412) | 27/0 PASS |
| SPUT2 | SP tamamlama DPR2 + dokunma | 15/0 PASS |
| BR | MP borsa misafir sınırı (Kapı B) 100/9 | 7/0 PASS |
| BR500 | BR 500/16 | 7/0 PASS |
| TD | MP ticaret dönüşleri (Kapı D) 100/9 | 10/0 PASS |
| TD500 | TD 500/16 | 10/0 PASS |

**İki FAIL (ikisi de K0'dan; bu fazın değişikliği değil):**

- **SPTT U5 (14/1).** Tanı iletisi eklendi (`regresyon/tekrar/U5-animasyon-tani.txt`): dokunma noktası ekran dışında (x = −689), `#diploPane` açılış animasyonu (`slideR .2s`) hâlâ çalışıyor. Test `UI.openDeal` sonrası sabit 250 ms bekliyordu; yük altında animasyonun ilk karesi gecikince düğme ekran dışında ölçülüyordu. Eski testle sessiz makinede 4'er koşu: **K0 4/4 koşuda U5 FAIL**, aday 4/4 koşuda (9 vaka). Ürün hatası değil (kullanıcı ekrana gelen düğmeye dokunur). Test eşitlemesi: `tap()` hedefi taşıyan çalışan animasyon bitene dek bekler (koşul; dokunma noktası denetimi ve bütün beklentiler aynen). Sonra: aday 15/0 ×4, K0 15/0 ×4, aday DPR2 + dokunma 15/0 ×2 (`regresyon/tekrar/sonra/`). Bu, Kapı C'deki U5'in ikinci (zamanlama) kökü; birinci kök (transit süre penceresi) §3.
- **SPBIS Z6 915×412 (23/1).** "İlanlarım" satırı 90 günlük ilan için "91 gün" gösterdi. Kök kayan nokta: `commerce.js boardPost` `until = G.day + 90`, `ui.js` kalan gün `Math.ceil(L.until - G.day)`; ilan kesirli bir günde verilirse (ör. `G.day = 41,55` → `(41,55 + 90) − 41,55 = 90,00000000000001`) tavan 91 olur (`regresyon/sp-SPBIS-Z6-tani.txt`). Satır K0 `ui.js`'inde birebir; bu fazın `ui.js` farkı yalnız tek seferlik sınır satırı. Yeniden koşu 24/0, 23/1, 24/0 (`regresyon/tekrar/SPBIS-aday-*.txt`). Görev kapsamı dışında olduğundan düzeltilmedi; açık bulgu E-1 (§8).

### 6.3 Gizlilik ve yetki

- Borsa `mkt.cap` yalnız izleyicinin kendi sınırı; başka oyuncunun sınırı, yabancı liman, rota, kapasite listesi, depo, teknoloji, istasyon sahibi, gizli sistem kimliği gitmez (Node B7, BR4).
- TD: C'de `mpEcon` yok (TD2, TD6); C'nin aynasında B'nin talep ayrıntısı yalnız C'nin oyu gereken bacaklar.
- Yeni komut / ileti türü yok; host her komutu motor kurallarıyla yeniden denetler (BR3, TD1 izinsiz hediye reddi, TD3 / TD5 aynı cid).

### 6.4 verify-release

`python3 tools/verify-release.py` → DOĞRULANDI: 19 dosya; oyun build 96h10p58 (son commit üstünde yeniden koşuldu; manifestte K0'a göre yalnız `commerce.js`, `ui.js` SHA'sı değişti). ZIP / etiket / sürüm yok.

## 7. Kapı F — CPU

### 7.1 Ay süresi (Node, `research/ticaret-acil-eksikler0/perf-abba.cjs`, ABBA + A/A, aynı Save8)

Bu fazda tek oyunculu ay adımına giren çalışma zamanı değişikliği yok (`commerce.js boardSpecIssue` yalnız insan ilanında `null` sınırı, `ui.js` yalnız form metni); ölçüm gürültü bandı denetimi. 12 örnek, ABBA, aynı Node süreci, gerçek saat; her örnekte Save8 SHA iki kolda aynı (`cpu/ay-*`).

| Kayıt | K0 p50 / p95 ms | Aday p50 / p95 ms | AB Δp50 / Δp95 / Δort | A/A Δp50 / Δp95 / Δort | Save8 SHA AB |
| --- | --- | --- | --- | --- | --- |
| ulu/9 s11 ay 60 | 181.74 / 222.67 | 201.53 / 231.31 | +10,89 / +3,88 / +6,88 % | -6,15 / +4,31 / -3,62 % | eşit |
| ulu/9 s11 ay 120 | 275.97 / 432.23 | 272.52 / 425.92 | -1,25 / -1,46 / +1,71 % | +3,04 / -1,29 / +0,88 % | eşit |
| ulu/9 s11 ay 180 | 494.64 / 612.03 | 462.15 / 657.48 | -6,57 / +7,43 / -2,70 % | -15,20 / -4,91 / -6,04 % | eşit |
| 500/16 s404 ay 60 | 986.62 / 1169.1 | 1016.23 / 1246.56 | +3,00 / +6,63 / +3,88 % | +6,34 / -3,02 / +1,07 % | eşit |
| 500/16 s404 ay 120 | 1611.05 / 1810.96 | 1642.77 / 1757.32 | +1,97 / -2,96 / -0,09 % | +12,95 / +13,23 / +10,50 % | eşit |
| 500/16 s404 ay 180 | 2890.77 / 3436.3 | 2755.65 / 3230.18 | -4,67 / -6,00 / -4,33 % | +0,05 / -5,28 / -1,16 % | eşit |

AB farkları A/A bandının içinde (A/A −15,2 … +13,2 %). Hedef (≤ +%5) için belirleyici ölçüt eklenen iş: ay adımında yok.

### 7.2 MP host yayın süresi (`research/ticaret-saha-mp-tamamlama0/yayin-abba.cjs`, host + 2 uzak insan, borsa açık, ABBA + A/A)

Host + 2 uzak insan (koltuk 1, 2), borsa açık (Konsey `borsaKur`), 6 geç oyun kaydı, 8 blok × 5 oyun günü yayın, ABBA, gerçek saat; her blok sonunda iki kolun Save8 + RNG eşitliği. "Borsasız" kolu aynı karşılaştırma borsa kapalıyken (aday ek iş yapmaz: `mkt` yalnız `{open:0}`) — gürültü bandının ikinci ölçüsü. Eklenen iş doğrudan ölçüldü: yayın sırasında `routeVolume` çağrı sayısı ve süresi (K0'da yayında 0 çağrı).

| Kayıt | K0 p50 / ort ms | Aday p50 / ort ms | AB Δp50 / Δp95 / Δort | A/A Δp50 / Δp95 / Δort | Borsasız AB Δort | Eklenen iş: routeVolume / yayın, ms / yayın (payı) | İlk sürüm Δort, boardOnceCap ms / yayın | Save8+RNG blok |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ulu/9 s11 ay 60 | 6.415 / 6.396 | 6.265 / 6.356 | -2,34 / +1,46 / -0,63 % | -12,85 / -5,99 / -6,67 % | -2,20 % | 14.7 / 0.0178 (+0,28 %) | +2,54 %, 0.0555 | 8/8 ×3 kol |
| ulu/9 s11 ay 120 | 8.238 / 8.373 | 8.662 / 8.862 | +5,15 / +6,64 / +5,84 % | +5,03 / -1,65 / +0,23 % | -6,21 % | 39.9 / 0.0467 (+0,56 %) | +19,62 %, 1.425 | 8/8 ×3 kol |
| ulu/9 s11 ay 180 | 9.501 / 9.058 | 9.7 / 9.575 | +2,09 / +12,51 / +5,71 % | -22,69 / +7,84 / -6,88 % | +10,73 % | 74.95 / 0.0767 (+0,85 %) | +24,18 %, 1.5194 | 8/8 ×3 kol |
| 500/16 s404 ay 60 | 14.15 / 15.518 | 14.103 / 15.158 | -0,33 / +4,68 / -2,32 % | -16,72 / -7,70 / -10,35 % | +0,07 % | 23.1 / 0.0366 (+0,24 %) | +9,15 %, 1.336 | 8/8 ×3 kol |
| 500/16 s404 ay 120 | 15.729 / 17.124 | 17.404 / 18.714 | +10,65 / +5,97 / +9,29 % | -8,34 / -4,99 / -5,64 % | +8,58 % | 126 / 0.11 (+0,64 %) | +18,77 %, 4.7561 | 8/8 ×3 kol |
| 500/16 s404 ay 180 | 18.526 / 19.831 | 18.335 / 20.301 | -1,03 / +3,09 / +2,37 % | +5,51 / +21,80 / +8,30 % | +1,01 % | 707.85 / 0.5238 (+2,64 %) | +29,91 %, 6.056 | 8/8 ×3 kol |

**Okuma.** Duvar saati AB farkı (−2,3 … +9,3 % ort.) A/A (−10,4 … +8,3 %) ve borsasız AB (−6,2 … +10,7 %, ek iş sıfır) bantlarının içinde; tek koşu bu ölçekte (yayın 6–20 ms) ayrım gücü vermiyor. Doğrudan ölçülen eklenen iş yayın başına 0,018–0,52 ms = yayın süresinin **%0,24–2,64**'ü (en kötü 500/16 ay 180, 708 `routeVolume`), hedef ≤ +%5 içinde; yayında `findPath` / `Commerce.route` 0. **İlk sürüm** (`Commerce.boardOnceCap` + `AI_VIEW_CACHE` geri koyma; `cpu/yayin-ilk-surum/`) uzak insan başına soğuk `aiView` → `explorationContext` hesabı yüzünden yayın başına 1,3–6,1 ms ekliyordu (ort. +%9–30, A/A dışında); bu yüzden `boardCapOf(e,ctx)` yeniden yazıldı (§2).

### 7.3 Harita kareleri (Chromium, `research/ticaret-saha-mp-tamamlama0/perf-frame-kayit.cjs`, kayıttan, 120 kare × 4 tur ABBA; normal / diplomasi / ilan / liman seçim)

Bu fazın çalışma zamanı farkı çizim yoluna girmez (`map.js` değişmedi; `ui.js` yalnız borsa formundaki tek seferlik sınır satırı, `commerce.js` yalnız `boardSpecIssue`). Ölçüm kayıttan, 120 kare × 4 tur ABBA, iki sayfa (K0 / aday) aynı kayıtla; kare başına `Commerce.route` / `preview` / `freightPlan` sayılır. İlk koşu (`cpu/kare-{ab,aa}`) elle çalıştırdığım ölçümlerle çakıştı; aşağıdaki tablo her şey bittikten sonra sessiz makinede tekrarı (`cpu/kare2-{ab,aa}`). Hücre: K0 p50 / p95 → aday p50 / p95 ms (AB ortalama farkı; aynı hücrenin A/A farkı).

| Kayıt | normal | diplomasi | ilan | liman seçim | borsa formu (boardFormHtml) ort. ms | kare başına rota taraması |
| --- | --- | --- | --- | --- | --- | --- |
| ulu/9 s11 ay 60 | 0.6 / 1 → 0.6 / 1.085 (Δort +1,1 %; A/A +12,8 %) | 0.7 / 1.57 → 0.7 / 1.4 (Δort +0,5 %; A/A -4,5 %) | 0.6 / 1.5 → 0.6 / 1.1 (Δort -12,7 %; A/A +6,8 %) | 1.2 / 2.17 → 1.1 / 2.6 (Δort +0,1 %; A/A -0,3 %) | 0.04 → 0.044 | 0 |
| ulu/9 s11 ay 120 | 0.7 / 1.5 → 0.7 / 1.3 (Δort -2,6 %; A/A -6,6 %) | 0.7 / 1.485 → 0.8 / 1.685 (Δort +11,2 %; A/A -6,7 %) | 0.65 / 1.3 → 0.7 / 1.9 (Δort +18,3 %; A/A -3,8 %) | 1.2 / 2.6 → 1.4 / 2.685 (Δort +7,2 %; A/A -3,1 %) | 0.091 → 0.051 | 0 |
| ulu/9 s11 ay 180 | 0.9 / 1.7 → 0.9 / 1.8 (Δort -1,4 %; A/A +2,2 %) | 0.9 / 1.5 → 0.9 / 1.6 (Δort +6,2 %; A/A +1,8 %) | 1 / 2.1 → 0.9 / 1.985 (Δort -5,9 %; A/A +3,9 %) | 1.3 / 2.6 → 1.1 / 2.6 (Δort -8,5 %; A/A -8,0 %) | 0.087 → 0.087 | 0 |
| 500/16 s404 ay 60 | 0.8 / 1.5 → 0.8 / 1.6 (Δort +6,1 %; A/A -10,6 %) | 0.8 / 1.785 → 0.9 / 1.985 (Δort +8,7 %; A/A -4,1 %) | 0.8 / 1.885 → 0.8 / 1.585 (Δort -7,2 %; A/A -9,9 %) | 1.7 / 3.3 → 1.5 / 2.9 (Δort -9,7 %; A/A +1,5 %) | 0.05 → 0.059 | 0 |
| 500/16 s404 ay 120 | 0.7 / 1.4 → 0.8 / 1.1 (Δort +7,4 %; A/A -7,7 %) | 0.7 / 1.5 → 0.9 / 2 (Δort +18,3 %; A/A +0,3 %) | 0.75 / 1.7 → 0.8 / 1.2 (Δort -6,7 %; A/A +4,0 %) | 1.5 / 2.8 → 1.6 / 2.985 (Δort +3,1 %; A/A -4,7 %) | 0.054 → 0.068 | 0 |
| 500/16 s404 ay 180 | 0.9 / 1.685 → 0.9 / 1.9 (Δort +6,9 %; A/A -5,4 %) | 0.9 / 1.6 → 0.85 / 1.885 (Δort +0,3 %; A/A -7,5 %) | 0.8 / 1.5 → 0.8 / 1.6 (Δort +8,9 %; A/A -2,1 %) | 1.7 / 3 → 1.6 / 2.8 (Δort -4,2 %; A/A -1,3 %) | 0.071 → 0.071 | 0 |

**Okuma.** Kare başına rota taraması her iki kolda **0** (görev ölçütü). Kare süresi ≈ 0,6–1,8 ms ve Chromium `performance.now` 0,1 ms çözünürlükte; p50 değerleri çoğu hücrede aynı ya da ±0,1–0,2 ms. AB ortalama farkları −12,7 … +18,3 %, A/A −10,6 … +12,8 % (ilk koşuda A/A +16,6 %'ya kadar); fark kodu çalışmayan bir yolda olduğundan ölçüm gürültüsü olarak okunur, regresyon iddia edilmez. Borsa formu oluşturma (`boardFormHtml`) 0,04–0,09 ms, iki kolda aynı büyüklükte.

## 8. Açık kalanlar / NOT RUN

- **D-1** misafir kargo / hediye formu istihbaratla tanınan ama görünmeyen yabancı limanı bilmez (K0'dan; §5).
- **E-1** borsa "İlanlarım" kalan gün kayan nokta tavanı: kesirli günde verilen 90 günlük ilan "91 gün" görünür (K0'dan; §6.2). Öneri: kalan günü `Math.ceil(L.until - day - 1e-9)` ya da `until`'i gün sayısıyla ayrı saklamak; gösterim değişikliği, Save8 dokunmaz.
- **P62** Save8 yükle → kaydet türetilmiş alan farkı (K0'dan; TD7'de görülür; kapsam dışı).
- **Kapı A sınıfı:** boşta host arayüzünün günlük güç önbelleği damgası (`_powAt/_pressAt`) Save8'e yazması (95C'den beri; ürün değişikliği yapılmadı).
- Fiziksel Android, gerçek internet / LAN, canlı Render: **NOT RUN**.

## 9. Sonraki adımlar

1. D-1 için karar: (a) misafire yalnız kendi hedef listesi için host yetkili "liman seçenekleri" görünümü (`mktView` deseni gibi `cargoTargets`; sistem kimliği + sahip yalnız izleyicinin istihbaratla tanıdığı limanlar için, host `identifiedPort` ile) ya da (b) ayna kuralının istihbarat ≥2 limanı da taşıması. İkisi de görünür bilgi kapsamını değiştirir; gizlilik kararı.
2. E-1 küçük gösterim düzeltmesi (ayrı, onaylı değişiklik; SPBIS Z6 aralıklı FAIL'ini de kapatır).
3. P62 genel Save8 yeniden yazımı ayrı faz.
4. Saha kabulü (Android / Render).

## 10. GitHub

- Uygulama dalı `claude/stars-ticaret-saha-mp-tamamlama0` (K0 `d3517957` üstünde); taslak PR görev dalı `claude/stars-ticaret-saha-mp-tamamlama0-gorev`'e açıldı (yalnız REST `gh api`). Main, Render, canlı relay, sürüm / ZIP / etiket: dokunulmadı; force-push / rebase yok.
- Çalışma zamanı farkı (K0 → aday): `commerce.js` (+3 / −1 satır), `ui.js` (+1 / −1), `RELEASE-MANIFEST.json` (iki SHA). MP kaynakları: `research/mp0/mp-core.js` (`boardCapOf`, `mktView`), `research/mp6/client/guest-stars.js` (`Commerce.boardOnceCap` sarmalayıcısı). Yeni Save8 alanı, MP ileti türü, komut ya da protokol yok.
- Testler: `tests/ticaret_saha_mp_borsa_test.js`, `tests/ticaret_saha_mp_equivalence_test.js`, `tests/helpers/ticaret-saha-mp-{borsa,donus}.cjs`, `tests/browser-mp8.cjs` (BR / TD), TE4 yardımcısı, U / V SP testleri. Araçlar `research/ticaret-saha-mp-tamamlama0/`. Kanıt `reports/codex/evidence/ticaret-saha-mp-tamamlama0/`.
- Son SHA PR gövdesinde ve teslim yanıtında (yalnız SHA eklemek için ayrı commit yapılmadı).
