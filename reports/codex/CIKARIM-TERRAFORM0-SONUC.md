# ÇIKARIM-TERRAFORM.0 · Paket 5 sonrası ara düzeltme — sonuç

Görev belgesi `claude/stars-cikarim-terraform0-gorev` @ `a5da71203fd562a2cb7557b3630df63bad6a6e1b` (`CIKARIM-TERRAFORM0.md`).
K0 ürün tabanı PR #116 `claude/stars-uzay-altyapi0` @ `0adc806e1baa8132d2567f93f3058ce8022749d0`. Ürün dalı
`claude/stars-cikarim-terraform0` (K0'dan; rebase / force-push / merge yok), taslak PR hedefi #116 ürün dalı. Sürüm kimliği p58m2 /
build `96h10p58m2` korunur, yayın / ZIP yok, manifest yalnız SHA (`python3 tools/verify-release.py` → DOĞRULANDI: 19 dosya).
Save8 v8, MP paketi 4, protokol 1; yeni kalıcı alan, yeni ağ komutu, yeni protokol yok. Main, Render, ücretli iş, Paket 6: dokunulmadı.

Kullanıcı kararı (belge §0): bir gerçek yatak, iki alternatif çıkarım yöntemi, tek kurulu ya da inşadaki çıkarma tesisi. Yörünge
çıkarımında gezegen sınıfı / kolonileştirme olanağı / %35 yaşanabilirlik koşul değildir.

## 1. Commit zinciri

| Kapı | Commit | İçerik |
|---|---|---|
| A 1–4 | `7d5202c5` | Sınıf kilidi kalktı, iki yöntem, yatak başına çift yönlü kilit, kuyruk / yarış |
| A 5–8 | `db9db6e2` | Yaşam döngüsü, söküm sınırı, AI aynı kapılar, MP kabulü (`MP8_SCEN=CT`) |
| B 9–15 | `bf258e55` | Normal / Gaia terraform ad ayrımı, ilerleme, bildirim, ret gerekçesi, MP (`MP8_SCEN=CTT`) |
| C 16–17 | `6f2dca3d` | Fetihte uzay yapısı sahipliği, işlevsiz sensöre AI yatırımı; C18 / C19 ölçüm araçları |
| Devir | `24e15dd6` | C16–19 devir durumu |
| Son kabul | `c489a2a6` | Tam Node, #116 C9-1 / C10 beklentisi C16'ya göre güncellendi |
| Rapor | bu dosyanın commit'i | Son kabul kanıtı, bu rapor, devir, CODEX-SON-RAPOR |

## 2. On dokuz madde — durum

Durum sözcükleri: PASS / KISMEN / FAIL / NOT RUN; 18–19 "İNCELEME" (araştırma teslimi, ürün özelliği PASS'i DEĞİL). Yeni 19 madde
48 maddelik ana plana kapanış sayılmaz (§9).

| # | Madde | Durum | Kanıt (aday / K0) |
|---|---|---|---|
| 1 | Sınıf / yaşanabilirlik kilidini kaldır | PASS | `cikarim_terraform0_a_test` 9/0 (K0 0/9): %20 ve %80 yaşanabilirlikte Nulllit yörünge tesisi, eski pilot Nulllit / Aether yatağı, güvenlik kapıları (yabancı, abluka, gizli, kapalı ayar, parçalanmış) aynen |
| 2 | Yedi materyal, 14 mevcut yapı, gezegen kartı | PASS | 7 × 2 eşleşme doğrulandı, kopya tesis yok; kart `.materialDeposit[data-way]` iki `.materialOption` + gerekçe; Chromium `browser-ozel-materyal-ekonomisi0` 12/0 (dört görünüm) |
| 3 | Karşılıklı kilit (yatak başına) | PASS | `strategicDepositHolder` kurulu / pasif / inşadaki / gemi görevi / kuyruk; koloni varlığı tek başına kilit değil; çok yataklı sistem fail-closed |
| 4 | Kuyruk ve yarış | PASS | Aynı tick, iki gemi, iki oyuncu, iki yöntem, tekrar cid, kayıt / yükleme; `colonyBuildTick` geç tamamlanmada tek iade (A 9/0) |
| 5 | Yaşanabilirlik / terraform değişimi | PASS | A5: terraform adımı yatağı / yöntemi değiştirmez, fetihte yatak yapısı yeni sahibe, Gaia sonrası kart iki seçenek (`cikarim_terraform0_a58_test` 7/0, K0 2/5) |
| 6 | Yöntem değiştirme | KISMEN | Koloni → yörünge: mevcut yıkım onayı + %35 iade. Yörünge → koloni: oyunda gönüllü yörünge tesisi sökümü yok; yeni eylem + iade kuralı + MP komutu gerekir → **engel (gerekçeli)**, uygulanmadı |
| 7 | AI aynı serbest seçim | PASS (kontrollü + doğal gözlem) | `aiStrategicOrbitSite` / `aiPrefersColonyMine` / `aiStrategicBuild` / `aiDepositColonyBonus` / `aiPickStruct` kanonik kapılar, RNG yok. Doğal: 500/16 tohum 11 ve 404'te AI 20–21. ayda yaşanabilir sınıftaki yatakta Nanomateryal yörünge madeni kuyruğa alıyor (60. ayda 10 / 16 tesis); tüm adaylarda N = R = R2 |
| 8 | Çıkarım kabulü | PASS (sentetik + MP) / fiziksel NOT RUN | `MP8_SCEN=CT` host + 2 misafir 100/9 7/0, 500/16 7/0 (K0 100/9 3/4): düşük / yüksek yaşanabilirlik orbital, kolonili yatakta seçim ve görünür ret, tek ödeme, yetkisiz C, tekrar cid, kayıt → yeni oda |
| 9 | Kök hata: aynı ad | PASS | İki `canTerraform` / `startTerraform` tanımı; Gaia (3 arg.) normal terraformu gölgeliyordu → K0'da 🌍 TERRAFORM düğmesi iş açmadan "başladı" diyordu. Ayrı adlar `canColonyTerraform` / `startColonyTerraform`, `canGaiaTerraform` / `startGaiaTerraform`; eski 3 arg. ad = Gaia takma adı |
| 10 | Başlatma geri bildirimi | PASS | Tek ödeme, çift dokunuş ikinci iş yok, MP'de "host onayı bekleniyor" / onay / ret; `cikarim_terraform0_b_test` 10/0 (K0 1/9) |
| 11 | İlerleme ve sayaç | PASS | Normal `terraJob` (gün) ve Gaia `terraform` (ay) ayrı satır; %0 başlangıç, gerçek ay adımı, duraklatmada sabit, %0–100 sınırlı, kayıt → yükleme aynı; Chromium SP 4 görünüm 16/0 (K0 4/12) |
| 12 | Tamamlanma bildirimi | PASS | Motor tamamlanmasında tek kez, sahibine (`terraformNote`), yüklemede tekrar yok, UI RNG çekmez |
| 13 | Başarısızlık nedenleri | PASS | Eksik miktar ("Yetersiz kaynak: 320 Mineral, 160 Enerji eksik"), teknoloji adı, sahiplik, ölü dünya, sürüyor, en üst kademe; host aynı gerekçe |
| 14 | AI terraform | KISMEN | Gaia AI (`aiTerraformTick` → takma ad) çalışmaya devam (kontrollü vaka aday = K0). Normal terraform için AI planı / bütçesi YOK → yeni AI kararı eklenmedi. Doğal: 5 olgun kayıtta hiçbir AI'da `m_gaia` yok, Gaia / normal iş 0 → doğal kabul NOT RUN (`B/terraform-dogal.txt`) |
| 15 | Save8 ve MP kabulü | PASS | Mevcut `terraform` komutu aynı anahtarlarla tür ayrımı (ölü dünya → Gaia, değilse koloni); `MP8_SCEN=CTT` 100/9 9/0, 500/16 9/0 (K0 100/9 2/7); ayna `terraJob` yalnız sahibine, uyuyan kraliçe riski gitmez; eşitlik K = N = R = R2. Sınır: koloni el değiştirirse normal iş yeni sahiple sürer (eski davranış) |
| 16 | Fetihte uzay yapısı sahipliği | PASS (dar düzeltme) | `cikarim_terraform0_c_test` 6/0 (K0 2/4); §5 |
| 17 | Sensör Dizisi | UYGULAMA: PASS (AI dar uygunluk) · ÖNERİ: görüş işlevi kullanıcı kararı | `cikarim_terraform0_sensor_test` 3/0 (K0 2/1); §6 |
| 18 | Hiper Röle ağ tasarımı | İNCELEME | Ürün değişmedi; ölçüm §7 |
| 19 | AI kapı / röle yatırımı | İNCELEME | Ürün değişmedi; ölçüm §8 |

## 3. A — çıkarım (1–8) özet

- `main.js`: `strategicStructureIssue` gezegen sınıfıyla yörünge tesisini reddetmez; eski galaksi kapısı yalnız yeni (V2) yapıları
  keser. Salt okunur `strategicDepositSites`, `strategicDepositHolder(sys,pl,key,side)`, `strategicDepositHolderText`,
  `strategicExtractionOptions`. `strategicDepositPath` yalnız eski API uyumu (öneri), izin kapısı değil.
- `economy.js`: `strategicBuildingIssue` yörünge kilidini sahipten bağımsız uygular; `habOnly` (yüzey kolonisi) koloni kapısı ve Aether
  ayırıcısı istisnası korunur; `colonyBuildTick` geç tamamlanmada yatak tutuluysa kurmaz, peşin ödemeyi mevcut yoldan bir kez iade eder.
- Eşitlik (`research/cikarim-terraform0/esitlik.cjs`, 60 ay): 11/ulu/9 K ≠ N ay 49, 404/s500/16 ay 11, 11/s500/16 ay 4 (yeni AI yörünge
  fırsatı; `ayrisma.cjs` ile neden gösterildi); 404/ulu/9 K = N (N ≠ R ay 44 K0'da da var — `old_404ulu.json`). Tüm adaylarda N = R = R2.

## 4. B — terraform (9–15) özet

- `economy.js` `colonyTerraformInfo` / `canColonyTerraform` / `startColonyTerraform` (`terraJob`), `canGaiaTerraform` /
  `startGaiaTerraform` (`terraform`, gövde ve uyuyan kraliçe zar sırası aynen), `terraformMissing`, `terraformNote`.
- `ui.js` koloni kartı (`.colTerra[data-terra]`) ve Gaia kartı (`.gaiaTerra`, `.gaiaWhy`) ayrı; `economic-ledger.js` koloni
  terraformu peşin ödeme kaydı.
- MP (yalnız MP kaynakları): mp-core `terraformCanFor`, `terraformNote` uzak insana; guest-stars `terraSend` (yerel ödeme yok,
  `{ok:false,pending:true}`); ayna `terra` / Gaia `terraform` / `terraJob` (sahibine), riskli alanlar hiç gitmez.
- `mp64_ops_test` ölü olmayan kolonisiz gezegende gerekçe tam metin "Yalnız kendi kolonin terraform edilebilir" (bilinçli güncelleme).
- Eşitlik (kontrol `db9db6e2`): 11/ulu/9 60 ay, 404/s500/16 36 ay K = N = R = R2 (B doğal Save8 / RNG'yi değiştirmez).

## 5. C16 — fetihte uzay yapısı sahipliği (uygulama)

- K0'da yeniden üretim (gerçek `captureSystem`): barış devri ve savaş fethinde maden / bilim istasyonu, gözlemevi, Dyson geliri ve röle
  hızı eski kurucuda kalıyor, eski kurucu yabancı sistemi "kendi uzay yapısı" diye ikmal noktası sayıyor, yabancılaşan sisteme süren
  normal inşaat kurucu adına yazılıyor (C16-1/2/4/5 K0'da FAIL).
- `main.js` `territoryOwnerSet`: sistem sahibi (≥0) değişince özel materyal devri modeli bütün sahiplenilebilir yapılara uygulanır
  (`structOwnerFollows`). İstisna envanteri:
  - savunma / tersane (`platform`, `tersane_h`, `kale_u`, `sp:def|yard`) devredilmez: değerleri yörünge savunmasında ÇARPAN olarak
    okunuyor (`orbitDefenseAlive`: `(S.def||40)*(built||1)`), devretmek savunmayı keyfî kimlik oranıyla değiştirirdi; etkileri zaten
    sistem sahibine bağlı (`structDefense`, `hasStructYard`, `economy.js yardCount`). Çarpan **önceden var olan kusur**, ayrı denge
    kararı (öneri: çarpanı kaldırmak AI tersane / savunma sonucunu değiştirir). `main.js yardCount` çarpanlı tanım gölgede (economy.js
    sonra yüklenir).
  - Sahipsizleşen sistem (sahip −1): kurucu kuralı aynı (yapı geliri / ikmali sürer — eski özel materyal kuralıyla aynı).
  - Kapı: kullanım `hasUsableGate` ile zaten sistem sahibine bağlı; kayıt artık devredilir. Panoptikon: kilit `panopticonTick`'te
    kaynak sistem sahibini ister (eski kilit sessizce düşer, yeni sahip kendisi kilitler). Ticaret istasyonu: `Commerce.station` zaten
    sahip denetler; kayıt devredilir.
  - Devir sonrası röle hızı (`e.structs`) iki tarafta tek geçişle yenilenir (yükleme / kurulum sırasında değil); `G._structAt=-1`.
- `rebuildStructIndex`: yabancı sistemde kalan eski kurucu değeri gelir / bonus üretmez; `isSupplyNode`: kurucu yapısı yalnız sahipsiz
  sistemde ileri üs. Eski kayıtlarda göç YOK (bayt aynı); tutarsız değer etkisizdir, sistem bir sonraki el değiştirmede devredilir.
- `structTick`: sistem yabancılaşmışsa normal yapı da yazılmaz, bedel iade edilmez, devlet 0'a bildirim (özel materyal modeli).
- Fetih / barış devri / bağımsızlık / geri alma aynı `territoryOwnerSet` yolundan (tek sahip yazım noktası); geri almada çift sayım yok
  (C16-3). RNG çekilmez (C16-1).
- Doğal kısa savaş (`research/cikarim-terraform0/fetih-yapi.cjs`, kontrol `bf258e55`):

| Kayıt (başlangıç ayı) | 12 ayda sahiplik devri | Kontrolde eski kurucu sızıntısı / 12 ay | Aday |
|---|---|---|---|
| ulu/11 (199) | 4 / 4 | 84 min + 216 bilim (6 yapı) | 0 sızıntı |
| ulu/404 (173) | 3 / 2 | 224 min + 216 bilim; yeni fetih yeni sızıntı (8 → 9) | 0; yeni yapı devredildi (8 kaldı) |
| s500/404 (240) | 11 / 11 | 288 bilim | 0 |
| taze ulu/11 72 ay | 20 / 22 | — | ilk ayrışma ay 63; koloni 21 = 21, ölü 0 = 0 |
| taze ulu/404 72 ay | 19 / 19 | — | ilk ayrışma ay 71; koloni 23 = 23, ölü 1 = 1 |

  Ekonomik sonuç farkı küçük (`C/dogal-*.json`, devlet başına stok / koloni / sistem). Taze ulu/11 48 ay K = N, N = R = R2. Olgun
  ulu/404 12 ayda adayda N ≠ R ay 12 — kontrol kökü kendine karşı da aynı ayda ayrışıyor (`C/esitlik-olgun-ulu-404-kontrol-kendi.json`)
  → önceden var olan yeniden yükleme farkı, C16 kaynaklı değil.
- `uzay_altyapi0_c` C9-1 / C10 eski "kapı / röle kurucuda kalır" bulgusunu iddia ediyordu → beklenti yeni kurala göre güncellendi
  (aday 5/0, #116 kökü 3/2).

## 6. C17 — Sensör Dizisi (uygulama / öneri ayrı)

- Kusur (testle, `S1`): `rebuildStructIndex` `b.sensor` sayacını artırıyor, hiçbir görüş kodu okumuyor (`updateVision`,
  `nativeSensorVision`, aiView bağlamı `1+mods.sensor`); sahipsiz sistemdeki sensör kendi sistemini bile göstermiyor. Özgün açıklama
  "Geniş görüş sağlar ve düşman casuslarını yavaşlatır" idi; mekanizma hiç yazılmamıştı — "unutulmuş kanonik bağlantı" değil (kanonik
  sensör kuralı devlet geneli `mods.sensor`; sayacı ona bağlamak her diziye galaksi geneli +1 menzil verirdi = yeni güç). Bu yüzden
  görüş işlevi EKLENMEDİ.
- AI kanıtı (`C/sensor-envanter.json`, 5 olgun doğal kayıt): 210 sensörün 202'si kurucunun kendi sisteminde (görüş ve ikmal zaten var →
  işlev sıfır), 6'sı sahipsizde (ileri ikmal), 2'si yabancıda (C16 öncesi). `aiPickStruct` sensörü son yedek olarak her sistemde
  seçiyordu (fayda puanı 0).
- **Uygulama:** `ai.js aiPickStruct` sensörü yalnız sahipsiz sistemde (gerçek ileri ikmal işlevi) seçer (`S2`, K0'da FAIL). Yeni menzil,
  istihbarat ya da casusluk savunması yok; RNG çekilmez; görünür küme ve Save8 aynı (`S3`). Doğal fark: taze ulu/11 ilk ayrışma ay 63
  (kontrolün ilk sensörü), ulu/404 ay 71.
- **Öneri (kullanıcı kararı):**

| Seçenek | Ne yapar | Bedel / risk |
|---|---|---|
| A · +1 yerel sıçrama | Sensörlü sistem görüş kaynağı olur, yalnız o sistemin çevresinde menzil +1 (devlet geneli değil) | `updateVision` / `nativeSensorVision` / aiView / misafir `humanVisionContext` / sensör paylaşımı aynı kuralla; harita ve MP görünürlük testleri; yeni bilgi yolu → aiView önbelleği ve sızıntı denetimi. Seçilirse AI uygunluğu "kendi sisteminde de faydalı" olarak yeniden açılmalı |
| B · Görüş yok (şimdiki) | Sensör yalnız sahipsiz sistemde ileri ikmal; AI işlevsiz yatırım yapmaz | Oyuncu kendi sisteminde işlevsiz yapı kurabilir (açıklama dürüst: "Ek görüş menzili ya da casusluk etkisi YOK"); bedel (240 min / 70 ala) karakolla örtüşüyor |

  İkisi birden bedelsiz bonus olarak eklenmedi. **Yeni denge kararı gereken sınır:** yapıya herhangi bir sayısal görüş menzili,
  istihbarat seviyesi ya da casusluk savunması vermek; bedelini / menüdeki yerini değiştirmek.

## 7. C18 — Hiper Röle (inceleme; ürün değişmedi)

- Mevcut: `fleetSpeed` → devletin herhangi bir rölesi varsa bütün filolara eklemeli +0,40 (`1+spdMul+0,40+lider`); ikinci röle
  faydasız. Tüketiciler: hareket (`main.js` filo adımı), `findPath` maliyeti, AI ETA (`aiKnownRoute`, `jointRemainder`), takviye ETA,
  harita / filo paneli. Ticaret konvoyu sabit hız (`Commerce.speed` 18) → röle / kapı ticarete etki etmez. C16 sonrası röle sistemle
  birlikte yeni sahibe geçer.
- Ölçüm (`research/cikarim-terraform0/role-koridor.cjs`, olgun kayıttan 3 ay gerçek döngü, yeni başlayan filo bacakları; kazanılan
  gün = rölesiz − röleli süre; koridor varsayımı: tek uç = bacağın bir ucu kendi rölesine ≤1 sıçrama, iki uç = iki ucu da):

| Kayıt | Röleli devlet | Bacak | Kazanılan gün (şimdiki global) | Tek uç koridor | İki uç koridor | Rölesiz devletlerin karşı-olgusal kazancı |
|---|---|---|---|---|---|---|
| ulu/11 | 2 | 118 | 157,9 | 64,2 (%41) | 28,1 (%18) | 240,7 gün / 202 bacak (8 devlet) |
| ulu/404 | 1 | 49 | 106,2 | 22,2 (%21) | 13,8 (%13) | 137,5 / 108 (9) |
| s500/404 | 2 | 131 | 162,0 | 21,3 (%13) | 9,6 (%6) | 318,8 / 238 (16) |

- Yorum: tek bir 300 min / 80 ala yapı galaksi genelinde filo süresini ~%29 kısaltıyor (bedel / fayda çok yüksek). Yerel koridora
  geçilirse faydanın %6–41'i kalır (büyük galakside en düşük); tek uç ağ ölçüsü iki uca göre 2–3 kat fayda. Geçiş riski: Save8'e alan
  gerekmez (türetilmiş), ama `findPath` hat başına hız gerektirir → AI ETA, ortak plan, takviye ve misafir ETA aynı anda değişir; MP'de
  host hesaplar. **Kullanıcı kararı:** tek uç mu iki uç mu, yabancı / müttefik ağı, aktarma, ticari konvoy kullanımı, kopuk uç ve yıkım
  davranışı, maliyet.

## 8. C19 — AI kapı / röle yatırımı (inceleme; denge değişikliği yok)

`research/cikarim-terraform0/ai-mega-dar.cjs` (5 olgun doğal kayıt, kontrol kökü, RND_STATE değişmedi):

| Kayıt | AI | tech ≥11 | megaWill | zengin kapısı | süren mega | kurulu mega | röle (AI) | >1 röle |
|---|---|---|---|---|---|---|---|---|
| ulu/11 (199) | 9 | 7 | 2 | 3 | 2 | dyson 1 | 2 (2) | 0 |
| ulu/404 (173) | 9 | 5 | 2 | 1 | 1 | — | 2 (1) | 1 |
| s500/11 (240) | 15 | 15 | 5 | 5 | 4 | dyson 7 | 2 (2) | 0 |
| s500/404 (240) | 17 | 16 | 9 | 5 | 5 | dyson 12 | 4 (2) | 2 |
| s500/123 (240) | 19 | 16 | 6 | 6 | 5 | dyson 8 | 2 (2) | 0 |

- Kapı 0 kökü: `aiPickStruct` mega sırası Dyson önce, sonra ada göre; her AI'nın kendi sisteminde Dyson uygun → kapı hiç seçilmez. Tek
  kapı işlevsiz; iki uç planı, gerçek rota ihtiyacı ve vasal ikmal değerlendirmesi yok. Kapı ayarı açık, kendi sistemlerde uygun
  (`allowKapi` tüm AI'larda > 0) → yetki / ayar hatası değil, sıra + plan eksikliği.
- Röle: yalnız filo yolu sistemden geçiyorsa ve maden / bilim istasyonu uygun değilse; mevcut röle denetimi yok → iki kayıtta ikinci
  (faydasız) röle. Panoptikon 0: mega sırası ve kaynak.
- Öneriler (ayrı karar): kapı için iki uç + rota tasarrufu planı; Dyson sonrası mega dönüşümü; "zaten röle var" uygunluk denetimi
  (gereksiz yatırım önleme; röle tasarımı netleşmeden uygulanmadı). Eski 48 madde 19/20 doğal kabulü otomatik PASS DEĞİL.

## 9. Son kabul

- Hedefli Node (son ağaç): A 9/0, A58 7/0, B 10/0, C 6/0, sensör 3/0, `uzay_altyapi0_c` 5/0; ilgili paketler
  (`C/ilgili-aday.txt`: yapım, fetih, ordu, kuşatma, özel materyal, stratejik AI, UA a4 / a5) K0 ile aynı.
- Tam Node 307 paket (`SON/node/tam-node-ozet.txt`): GEÇEN 7256, KALAN 58; sıfır olmayan çıkış 22 paket. K0 bilinen FAIL kümesi ve
  sayıları aynı (faz85e 125/26, faz95c1 25/7, faz96h8/9/10 2'şer vb.); tek yeni ad `uzay_altyapi0_c` (C16 kasıtlı kural değişimi,
  beklenti güncellendi → 5/0). Eşdeğerlik paketleri `STARS_CONTROL_ROOT` verilmediği için NOT RUN (K0'da da).
- Perf (`research/ticaret-teslim-degeri0/perf-abba.cjs`, ABBA, aynı kayıt; `SON/perf/`): 100/9 N=16 #116'ya göre ortalama −%5,56,
  p95 −%10,29 (A/A ortalama −%3,38, p95 −%10,56). 500/16 N=8 birinci koşu ortalama +%4,89, p95 +%12,51; tekrar ortalama +%1,76,
  p95 −%1,68 (A/A ortalama −%0,68, p95 −%4,32) → p95 farkı tekrarlanmadı. İşlev dökümü (`perf-dokum.cjs`, 2 ay s500): yeni kodun
  doğrudan maliyeti ~110 ms / 25 s (%0,4; `strategicDepositHolder` 24 ms, `aiDepositColonyBonus` +23, `aiStrategicBuild` +28,
  `aiPickStruct` +31). Save8 SHA iki kökte farklı (yeni AI kararları), A/A'da eşit. Yeni kare başı tarama yok.
- Chromium (seri, `/opt/pw-browsers/chromium`; `SON/chromium/`): terraform SP 800×360 / 844×390 / 915×412 / 1280×720 16/0, özel
  materyal (iki çıkarım seçeneği, kart, uzaktan inşaat) 12/0, #114 FHT A 48/0, B34 16/0, #113 HUD 2/0.
- MP yerel üretim relay host + 2 misafir (`SON/mp/`, gerçek STARS misafir arayüzü): CT 100/9 7/0 ve 500/16 (s500, 16 AI, tohum 404)
  7/0; CTT 100/9 9/0 ve 500/16 9/0; #116 UA 100/9 14/0. Senkron / sızıntı denetimleri temiz.
- Eski 42 Save8 (`research/save8-genel-onarim0/eski-kayit.cjs`, aday ↔ #116; `SON/eski42.json`): 42/42 yükleme, RNG, stok, ikinci
  yükleme kararlılığı, otoriter bölüm; 30 gün sonu RNG 42/42 eşit, Save8 22 kayıtta farklı. Atıf (`SON/eski42-atif/OKU.md`): A+B kökü
  aynı 22 kayıtta #116 ile 22/22 eşit → fark yalnız C; 16 kayıtta yüklemede yabancı sistemde eski kurucu yapısı var (C16 sızıntı
  kesimi), 6 kayıtta eski yapı yok ve fark C17'den (AI işlevsiz sensör seçmiyor). Göç yok, yükleme baytı aynı.
- Stratejik kapalı ve eski pilot: `ozel_materyal_ekonomisi0*`, `uzay_altyapi0_a4` (eski galaksi / pilot yatak), `p58_uzak`, tam Node
  içinde; 14 çıkarıcı A / A58 ve özel materyal Chromium'da. #112 borsa / konvoy / rezerv ve #115 AI teslim paketleri tam Node'da PASS.
- Manifest 19 dosya DOĞRULANDI; build / PWA kimliği değişmedi.

## 10. Açık işler ve sınırlar

- A6 yörünge → koloni yöntem değişimi: gönüllü yörünge sökümü yok (engel; yeni eylem / iade / MP komutu kararı).
- B14 normal terraform AI planı yok; doğal Gaia olayı gözlenmedi (AI'da `m_gaia` yok).
- Normal terraform işi koloni el değiştirince yeni sahiple sürer (eski davranış).
- C16: `orbitDefenseAlive` kurucu kimliği çarpanı (önceden var olan kusur) — denge kararı. Eski kayıtlarda yabancı sistemdeki eski
  kurucu değeri göçsüz kalır (etkisiz).
- C17 görüş işlevi, C18 yerel röle ağı, C19 AI kapı / röle yatırımı: kullanıcı kararı.
- 48 maddelik ana plan #116 son durumu aynen: 35 PASS, 5 koşullu, 8 bekleyen (Paket 6: 21–23, Paket 7: 41–45). Eski 36 / 39 / 40,
  19 / 20, doğal kapı ve genel saha / Save8 / desync / yoğun savaş / uzun ticaret açıkları silinmedi. Bu görevin 19 maddesi ana plana
  kapanış sayılmaz.
- Fiziksel Android, gerçek WAN / LAN, canlı Render, kullanıcının özgün terraform saha kaydı: NOT RUN.
- Paket 6 başlatılmadı.
