# HABITAT-KÜLTÜR-HAZIRLIK.0 · Paket 6 + altyapı açıkları (9 görev) — sonuç

Görev belgesi: `claude/stars-habitat-kultur-hazirlik0-gorev` @ `d82486690b0eae13351d3378ec8db634baf5a6c2` (`HABITAT-KULTUR-HAZIRLIK0.md`).
K0 ürün tabanı: PR #117 `claude/stars-cikarim-terraform0` @ `cd082eb07c7507da34deed937e9afb48b6e00406`.
Ürün dalı: `claude/stars-habitat-kultur-hazirlik0` (K0'dan; merge / rebase / force-push yok). Taslak PR hedefi #117 ürün dalı.

Kimlik: build `96h10p58m2` korunur, yayın / ZIP yok, manifest yalnız SHA (`python3 tools/verify-release.py` → "DOĞRULANDI: 19 dosya;
oyun build 96h10p58m2"). Save8 v8, MP paketi 4, protokol 1; yeni kalıcı alan yok. Tek yeni ağ öğesi mevcut komut tablosunda dar
`structDismantle` host komutu (§5); protokol sürümü değişmedi, blocker yok. Main, Render, ücretli iş, Paket 7, kültür V3: dokunulmadı.

## 1. SHA'lar

| Ne | SHA |
|---|---|
| K0 (ürün tabanı, #117) | `cd082eb07c7507da34deed937e9afb48b6e00406` |
| Aday (son çalışma zamanı değişikliği; ölçümler bu ağaçta) | `1dd807ff` |
| Son kabul testleri | `a9b21369` |
| Teslim | bu raporun commit'i (PR başlığında / devirde) |

## 2. Commit zinciri (kapılar)

| Kapı | Commit | İçerik |
|---|---|---|
| A1 | `1b750bf6` | Yörünge çıkarıcısının gönüllü sökümü (UI onay, motor, MP `structDismantle`) |
| A2 | `683411b6` | `orbitDefenseAlive` devlet kimliği çarpanı kaldırıldı; savunma / tersane sahipliği kanonik devir |
| B3 | `bbafefa3` | AI normal (koloni) terraform kullanımı |
| B4 | `299e0377` | Sensör Dizisi yerel +1 hiperhat görüş (dört görüş yolu tek kural) |
| C5 | `b256a0ad` | Hiper Röle: yalnız iki uçlu doğrudan bacakta +0,40 |
| C6 | `4c31eb24` | AI röle ağı ve yıldız kapısı çifti planı |
| D7–D9 | `dc8d6a5a` | Yeni habitat tek kapı `habitatAccess` (bugün kapalı), eski habitat / Aether / teknoloji korunur |
| Ara devir | `e341cbde` | A ve B kanıtı, ölçüm araçları |
| Regresyon | `1dd807ff` | C/D regresyon uyarlaması (t_habitat metni kısaltıldı, eski testler yeni kurala), C doğal kanıtı |
| Son kabul | `a9b21369` | Chromium SP, MP `HK`, tam Node, faz96h10 tarihsel röle adaptörü |
| Rapor | bu commit | Bu rapor, devir, CODEX-SON-RAPOR, perf / eşitlik / eski 42 kanıtı |

## 3. Dokuz madde — durum

Durum: PASS / KISMEN / FAIL / NOT RUN. Bu dokuz madde 48 maddelik ana plana kapanış SAYILMAZ (§9).

| # | Madde | Durum | Kanıt (aday / K0) |
|---|---|---|---|
| 1 | Orbital tesis gönüllü sökümü | PASS (fiziksel NOT RUN) | Node `a1` 6/0 · K0 0/6; Chromium 4 çözünürlük söküm + ret; MP `HK` 100/9 9/0, 500/16 9/0 (K0 2/7) |
| 2 | Savunma kimlik çarpanı + sahiplik | PASS (doğal savaş farkı gözlenmedi) | Node `a2` 5/0 · K0 0/5; doğal 12 ay Save8 + RNG K0 ile her ay aynı (o sistemlerde muharebe yok) |
| 3 | Normal terraform AI | KISMEN | Node `b3` 5/0 · K0 0/5; olgun s500 12 ayda 3 gerçek AI başlatma (K0 0), tamamlanmış kademe yok; yeni oyunlarda t_terra1'e ulaşan AI yok → doğal tamamlama NOT RUN |
| 4 | Sensör yerel görüş | PASS | Node `b4` 6/0 · K0 0/6; Chromium görüş +3 (ikinci halka); MP misafir aynası ikinci halka, C'ye sızıntı yok |
| 5 | Gerçek hiper röle koridoru | PASS (harita çizgi işareti yapılmadı) | Node `c5` 6/0 · K0 0/6; Chromium gerçek yolculuk 5,5 → 4 gün (tek röle 5,5); MP bacak ×1,4 + varış |
| 6 | AI kapı çiftleri ve röle ağı | KISMEN | Node `c6` 5/0 · K0 0/5 (gerçek iki inşaat + geçiş); doğalda boşa giden tek uçlu röle / yalnız kapı kesildi, doğal İKİ UÇLU çift gözlenmedi |
| 7 | Genel habitat erişimini kaldır | PASS | Node `d` D-1/D-2/D-5; Chromium kilit satırı + bayat eylem reddi; MP komut reddi (bedel yok) |
| 8 | İnşaat kültürüne hazırlık | PASS (hazırlık arayüzü) / kültür bağlantısı NOT RUN | Tek kapı `habitatAccess(e)` → `{ok,why,source}`; kültür V3 tasarım kaynağı bulunamadı, düğüm / puan uydurulmadı |
| 9 | Eski habitat ve materyal güvenliği | PASS | Node `d` D-3 (K0'da gerçek `buildHabitat` kaydı 12 ay yaşar, Aether üretir, kayıt/yükleme aynı, K0 ile eşit), D-4, D-6; Chromium eski kayıt; özel materyal paketleri |

## 4. Kapı özetleri

### A1 — yörünge çıkarıcısı sökümü
- `main.js`: `orbitalDismantleIssue(e,sys,key)` (yalnız `STRUCTS[key].deposit`; kurulu; sahibi; kendi / sahipsiz sistem; çatışma yok;
  aynı türden tek yatak — çok yatak fail-closed), `orbitalDismantleInfo` (yatak, üretim, bakım, diğer yöntem), `dismantleOrbitalStruct`
  (tek kanonik işlem: `delete sys.built[key]`, yapı indeksi / önbellek geçersiz, iade YOK, oyuncuya tek bildirim).
- `ui.js`: kendi kurulu yörünge çıkarıcısının kartında 🛰 SÖK; pencere yatak / üretim / bakım / "İade: Yok (0)" / geri alınamaz; dünya /
  devlet / sistem kimliği değişirse eski onay etkisiz. Pasif durumda düğme soluk + gerekçe.
- Koloni → yörünge geçişi mevcut bina yıkımıyla (%35 iade aynen), yörünge → koloni geçişi söküm sonrası mevcut kanonik koloni kapısıyla.

### A2 — savunma kimlik çarpanı
- `orbitDefenseAlive`: tesis anahtarı başına mevcut taban değer (platform 220, Nötroniyum 300 yalnız materyal + araştırma şartında,
  diğer def / tersane 40) bir kez; `sys.built[k]` (sahip kimliği) çarpan değil. `structOwnerFollows` tüm yapılar için kanonik devir
  (savunma / tersane istisnası kalktı). Eski yabancı-sistem kayıtları göçsüz, okuma sistem sahibine göre.
- Doğal (`A/savunma-*.txt`): K0'daki fazla savunma ulu-404 880 puan, s500-404 47.180–60.380 puan; 12 ayda o sistemlerde muharebe
  olmadığı için Save8 + RNG K0 ile her ay aynı. Savaş sonucu farkı doğal oyunda ölçülemedi.

### B3 — AI normal terraform
- `ai.js`: `AI_TERRA_RESERVE`, `aiColonyTerraformPick` (kapasite kazancı büyük, yüksek yaşanabilirlik / üst kademe / düşük nüfus elenir),
  `aiColonyTerraformTick` (`aiTerraformTick` içinden; ayda tek iş, savaş / kriz / eksi enerji / rezerv ertelemesi, insan devlet yok,
  RNG yok). Gaia yolu aynen.
- Doğal (`B/`): olgun s500-404 12 ayda 3 başlatma (K0 0), iş 14 ay sürdüğünden kademe tamamlanmadı; olgun ulu-11 / ulu-404'te başlatma
  yok; yeni 100/9 (11/404/123, 120 ay) ve 500/16 (404, 48 ay) oyunlarında t_terra1'e ulaşan AI yok.

### B4 — Sensör Dizisi
- `main.js`: `sensorStructSeed`, `sensorRangeVision` (en iyi kalan menzil; geç gelen uzun menzil erken durdurulmaz) `updateVision`,
  `nativeSensorVision`, `explorationContext` içinde; mp-core `actorVision` aynı kural; `ai.js aiSensorGain` sensörü yalnız gerçek ek görüş
  varken seçer. Bulutsu dizisi yalnız kendi sistemi; fetih / söküm sonrası görüş kalkar.
- Doğal: olgun s500 sensör 55 → 56, AI görünür sistem 1506 → 1551; ulu-11 36 → 38, ulu-404 11 → 12.

### C5 — Hiper Röle
- `main.js`: `relayEndUsable` (kurulu, çatışmasız, kayıt sahibi = sistem sahibi; kendi ya da ölü / vahşi / kriz değil, savaşta / düşman
  değil ve ittifak / geçiş / federasyon serbest dolaşım / vasallık izni), `relayLegBonus(e,from,to,gate)` (yalnız doğrudan hat, kapı
  bacağı değil, iki uç kullanılabilir → .40), `relayLegFactor` (findPath ağırlığı), `fleetSpeed(f,leg)`. findPath / explorationGraph /
  reinforcementRoutes / `aiKnownRoute` bacak bağlamıyla. Ticaret konvoyları etkilenmez. Sıfır röle davranışı K0 ile aynı.
- Açıklama (`STRUCTS.role.d`) yeni kurala göre; harita üzerinde röle hattı çizgi işareti EKLENMEDİ (açık iş).

### C6 — AI röle ağı / kapı çifti
- `ai.js`: geçici pencere `AI_RELAY_TRAFFIC` (kendi filo rota bacakları, hat başına sayım), `aiRelayPlan` (ilk uç: trafik ≥2, kurulabilir
  ortak uç, kaynak ≥2,5× bedel; karşı uç röleli / kuyrukta → tamamla), `aiGatePlan` (iki uç kendi; yalnız kapının çiftini tamamla;
  ilk uç merkez + ≥5 sıçrama uzak koloni + ≥2,04× bedel), `aiPickStruct` mega seçimi (plan varken Dyson önce değil; enerji acilse Dyson).
- Doğal (`C/OZET.md`): doğal 100/9 üç tohumda K0 9 röle + 1 yalnız kapı → aday 1 röle; olgun ulu-11 / ulu-404'te mevcut iki uçlu bacaklar
  gerçek filo kullanımı alıyor (139,5 / 157 bacak-günü); doğal yeni iki uçlu röle ya da kapı çifti gözlenmedi.

### D7–D9 — habitat
- `economy.js`: `HABITAT_LOCK_TEXT='İnşaat kültürü ile açılacak'`, `habitatAccess(e)` → `{ok:false,why,source:null}` (TEK kapı; ileride
  kültür yetkisi buraya bağlanır), `canBuildNewHabitat(e)`, `habitatSiteOk` (eski gezegen kuralı), `canHabitat` = teknoloji ∧ kapı ∧ yer.
- `ui.js` kilit satırı `.habLock[data-hab="locked"]` ("🛰 Yeni habitat: İnşaat kültürü ile açılacak"), HABİTAT KUR düğmesi yok, bayat eylem
  "Yeni habitat: …" gerekçesi; mp-core habitat komutu aynı gerekçeyle ret; `aiStrategicHabitat` kapıyı ister.
- `t_habitat` düğümü / kimliği / bedeli / önkoşulu aynı (t_terra1 önkoşulu); açıklaması "İklim Mühendisliği önkoşulu. Yeni habitat İnşaat
  kültürü ile açılacak; kurulu habitatlar sürer." (MP misafir görünüm boyutu sınırı nedeniyle kısa tutuldu, `mp2_core` < Save8/3).
- Mevcut habitatlar, Aether Ayırıcısı, habitatsız Aether Yörünge Toplayıcısı, kazanılmış teknoloji silinmez. Eski 42 kayıtta habitat yok;
  koruma kanıtı K0'ın gerçek `buildHabitat`'ıyla üretilmiş `tests/fixtures/hk0-habitat-k0.sav.gz` (2 habitat, biri Aether ayırıcılı).

## 5. Yeni dar MP komutu `structDismantle`

- `research/mp0/mp-core.js` COMMANDS: `keys:['kind','sys','key']`; `check` sistem tamsayı, anahtar `^[a-z_]{2,24}$`, `STRUCTS[key].deposit`
  zorunlu (role / kapi / sensor gibi yapılar beyaz liste dışı → `bad-params`); `why` → `orbitalDismantleIssue` gerekçesi; `roots` yalnız
  `sys.built`; `apply` motorun `dismantleOrbitalStruct`'ı. Eski `demolish` komutu yörünge anahtarını kabul etmez (gezegen binası niyeti).
- Misafir: `guest-stars.js` `dismantleOrbitalStruct` sarmalayıcısı → host komutu (iyimser sonuç yok, ACK sonrası bildirim).
- Doğrulanan: başkasının tesisi, bayat hedef, beyaz liste dışı yapı, bilinmeyen anahtar, fazladan alan reddi (Save8 değişmez); kesik
  hatta gönderim yok; aynı cid yeniden gönderimi ikinci etki üretmez; kayıt → yeni oda.

## 6. Son kabul

- Tam Node (`SON/node/`, worktree `1dd807ff`, 4 işçi): 314 paket, 7296 geçen / 57 kalan. FAIL kümesi K0 ile paket paket, seri
  karşılaştırıldı: tek fark `faz96h10_army_safety` (aday 8/3, K0 9/2). Kök C5: seed 11 ay 228 kaydında actor3'ün iki Hiper Rölesi var;
  K0'daki küresel +0,40 kalkınca eski 96H.9 AI'nın hata yeniden üretimi kendiliğinden oluşmuyor (kA2 / kB geçer, kC5 / kC6 / kD düşer).
  Test adaptörü: yalnız iki eski-AI yeniden üretimi kaydedildikleri dönemin küresel röle fiziğinde (`k0Relay`); 96H.10 güvenlik vakaları
  güncel fizikle → 9/2 = K0. `beta_fed_fleet0_compat` / `beta_fed_found0_compat` bu klonda eski commit nesnesi olmadığından K0'da da düşer
  (ortam). K0 dışı yeni FAIL: 0.
- C/D regresyonunda bulunan ve bilinçli güncellenen eski testler: `uzay_altyapi0_c` C10 (küresel röle → bacak kuralı), `mp64_ops`
  (habitat komutu artık ret), `ozel_materyal_ekonomisi0` / `_b` (habitat fikstürü "eski kayıttaki habitat" — `tests/helpers/hk0-legacy-habitat.js`,
  motorun `buildHabitat`'ı yalnız erişim kapısı geçici açılarak; K0'da da 7/0 ve 8/0), `faz93e` katalog adaptörü, `mp2_core` (metin
  kısaltma ile sınır içinde, test değişmedi).
- Chromium (`SON/chromium/`, seri, `/opt/pw-browsers/chromium`): `tests/browser-habitat-kultur-hazirlik0-sp.cjs` 800×360 / 844×390 /
  915×412 dokunma + 1280×720 fare, 32/0 (K0 12/20: yalnız terraform sayacı, eski habitat kaydı ve sayfa hatası geçer).
- MP yerel üretim relay + TLS vekili, host + 2 misafir, gerçek STARS misafir arayüzü (`SON/mp/`): `MP8_SCEN=HK` 100/9 9/0, 500/16
  (s500, 16 AI, tohum 404) 9/0, K0 100/9 2/7. Önceki paket regresyonu: CT 100/9 7/0, CTT 100/9 9/0. Senkron / sızıntı denetimleri temiz.
- Perf (`SON/perf/`, `research/ticaret-teslim-degeri0/perf-abba.cjs`, aynı süreç ABBA, K0 ↔ aday, ayrıca A/A):
  100/11 (N=16) p50 +%1,93, p95 +%3,66 (A/A p50 0, p95 −%2,09); 500/11 (N=8) p50 −%1,78, p95 −%0,60 (A/A p50 −%2,61, p95 −%1,50).
  Save8 SHA iki kökte farklı (yeni kural / AI kararları), A/A'da eşit. Kare başı yeni galaksi taraması yok (görüş indeksi yapı değişiminde).
- Save8 eşitliği (`SON/esitlik/`, `research/cikarim-terraform0/esitlik.cjs`, 12 ay): K0 ↔ N her üç olgun kayıtta ay 1'de ayrışır (yeni
  kurallar / AI kararları). N ↔ R ve N ↔ R2: ulu-11 ve s500-404 null; ulu-404 ay 12 — A kapısında (yalnız A1+A2, K0 = N) de aynı ayda
  vardı ve görev belgesinin K0'da bildirdiği olgun 404 / ulu ay-12 yeniden yükleme farkıdır; bu paketin yeni farkı değil.
- Eski 42 Save8 (`SON/eski42.json`, `research/save8-genel-onarim0/eski-kayit.cjs`, aday ↔ K0): 42/42 yükleme, RNG, stok, ikinci yükleme kararlılığı ve
  otoriter bölüm K0 ile aynı; kaydet1 = dosya 14/42 (K0 da 14). 30 gün sonu Save8 16/42, RNG 41/42 eşit. Kapı kapı atıf yalnız RNG'si
  farklı tek kayıtta yapıldı (`SON/eski42-atif/OKU.md`, 500 / 22): A kapısında eşit, Save8 farkı B'den (AI terraform / görüş), RNG farkı
  C5'ten (röle varış zamanı); RNG'si eşit diğer 25 Save8 farkı ayrıca atfedilmedi. Göç yok, yükleme baytı aynı. Eski 42 kayıtta habitat yok.
- Doğal kampanyalar: A (savunma), B (terraform / görüş), C (röle / kapı) — §4 ve `A/`, `B/`, `C/`. D: eski 42 kayıtta habitat yok; doğal
  oyunda yeni habitat kapalı olduğundan habitatsız Aether / materyal ekonomisi `ozel_materyal_ekonomisi0*` ve D-6 ile; doğal 100/9 ve 500/16
  materyal ekonomisi ayrıca ölçülmedi (NOT RUN).

## 7. Açık işler ve sınırlar

- 3: doğal tamamlanmış normal terraform kademesi gözlenmedi (yeni oyunlarda AI t_terra1'e ulaşmıyor; olgun 500'de 3 başlatma).
- 6: doğal yeni iki uçlu röle / kapı çifti gözlenmedi; kontrollü kanıt var. Röle hattı harita işareti yok (5).
- 8: kültür V3 / İnşaat kültürü tasarım belgesi bu depoda / erişilebilir dallarda bulunamadı. `habitatAccess` tek kapı olarak hazır,
  bugün herkese kapalı; kültür gelince yalnız bu işlev bağlanır. Sahte kültür puanı / bedava yetki yok.
- 2: savaş dengesine doğal etki ölçülemedi (12 ayda ilgili sistemde muharebe yok).
- Fiziksel Android, gerçek WAN / LAN, canlı Render: NOT RUN.
- Paket 7 başlatılmadı.

## 8. Kurallar ve yeniden üretim

- Hedefli: `node tests/habitat_kultur_hazirlik0_{a1,a2,b3,b4,c5,c6,d}_test.js` (K0 için `STARS_ROOT=<K0>`).
- Chromium: `STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium node tests/browser-habitat-kultur-hazirlik0-sp.cjs`.
- MP: `MP8_SCEN=HK node tests/browser-mp8.cjs` (`MP8_HK500=1` → 500 / 16).
- Doğal: `research/habitat-kultur-hazirlik0/{savunma-dogal,b-dogal,c-dogal}.cjs`; eski habitat fikstürü `habitat-k0-kayit.cjs <K0> <çıkış>`.

## 9. 48 maddelik ana plan

#117 son durumu aynen: 35 PASS, 5 koşullu, 8 bekleyen. Bu paketin dokuz maddesi ana plana kapanış sayılmaz; eski açıklar silinmedi.
