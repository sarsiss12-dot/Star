# ÇIKARIM-TERRAFORM.0 — devir

- Görev belgesi: `CIKARIM-TERRAFORM0.md` @ `a5da71203fd562a2cb7557b3630df63bad6a6e1b` (dal `claude/stars-cikarim-terraform0-gorev`).
- K0 ürün tabanı: PR #116 `claude/stars-uzay-altyapi0` @ `0adc806e1baa8132d2567f93f3058ce8022749d0`.
- Ürün dalı: `claude/stars-cikarim-terraform0` (K0'dan; rebase / force-push / merge yok). Sürüm kimliği değişmedi (96h10p58m2); manifest yalnız SHA.
- K0 negatif kontrol: `git worktree add --detach <dizin> 0adc806e` ve `STARS_ROOT=<dizin> node tests/<test>.js`.

## Alt kapı durumu

| Alt kapı | Durum | Commit | Test |
|---|---|---|---|
| A 1–4 (sınıf kilidi, iki yöntem, çift yönlü kilit, kuyruk / yarış) | Node TAMAM | `7d5202c5` | `node tests/cikarim_terraform0_a_test.js` 9/0 (K0 0/9) |
| A 5–8 (yaşam döngüsü, söküm, AI, MP) | TAMAM (A6 yörünge → koloni KISMEN: engel) | `db9db6e2` | `node tests/cikarim_terraform0_a58_test.js` 7/0 (K0 2/5; A5-2 / A5-3 koruma vakası K0'da da geçer), `MP8_SCEN=CT` 100/9 7/0, `MP8_CT500=1` 500/16 7/0, K0 100/9 3/4 |
| B 9–15 (terraform) | TAMAM (B14 normal terraform AI: KISMEN — AI planı yok, eklenmedi) | `bf258e55` | `node tests/cikarim_terraform0_b_test.js` 10/0 (K0 1/9; B14 koruma vakası K0'da da geçer), `browser-cikarim-terraform0-sp.cjs` 16/0 (K0 4/12), `MP8_SCEN=CTT` 100/9 9/0, `MP8_CTT500=1` 500/16 9/0 (K0 100/9 2/7) |
| C 16 (fetih sahipliği) | TAMAM (dar düzeltme) | `6f2dca3d` | `node tests/cikarim_terraform0_c_test.js` 6/0 (K0 2/4) |
| C 17 (sensör) | UYGULAMA: AI dar uygunluk; ÖNERİ: görüş işlevi kullanıcı kararı | `6f2dca3d` | `node tests/cikarim_terraform0_sensor_test.js` 3/0 (K0 2/1) |
| C 18–19 (röle / AI kapı) | İNCELEME (ürün değişikliği yok) | `6f2dca3d` (araçlar) | `role-koridor.cjs`, `ai-mega-dar.cjs` |
| Son kabul | TAMAM (fiziksel / WAN / Render NOT RUN) | `c489a2a6` + rapor commit'i | Tam Node yeni FAIL 0; perf, Chromium, MP 100/500, eski 42 — `CIKARIM-TERRAFORM0-SONUC.md` §9 |

## A 1–4 ne değişti

- `main.js`: `strategicStructureIssue` artık gezegen sınıfıyla yörünge tesisini reddetmez; eski galaksi kapısı yalnız V2 yapılarını keser (pilot Nulllit / Aether yatağına yörünge açık). Yeni salt okunur yardımcılar `strategicDepositSites`, `strategicDepositHolder(sys,pl,key,side)` (yatak başına çift yönlü kilit: kurulu / pasif / inşadaki / gemi görevi / kuyrukta; yabancı tesis dahil; aynı sistemde aynı türden birden çok yatak → fail-closed), `strategicDepositHolderText`, `strategicExtractionOptions(e,sys,pl)` (iki seçenek, kanonik kapıların gerekçesiyle). `strategicDepositPath` yalnız eski API uyumu için doğal öneri; izin kapısı değil.
- `economy.js`: `strategicBuildingIssue` yörünge kilidini sahipten bağımsız ve uzak görevle birlikte uygular; `habOnly` (yüzey kolonisi) koloni tesisi kapısı korunur (Aether ayırıcısı istisnası aynı). `colonyBuildTick` yatak binası tamamlanırken yörünge tesisi varsa kurmaz, peşin ödemeyi mevcut "yer kalmadı" iade yoluyla bir kez geri verir.
- `ui.js` gezegen kartı: `.materialDeposit[data-way=choice|colony|orbit]` içinde iki `.materialOption[data-method][data-ok]`; görünmeyen sistemde tesis / kilit durumu sızdırılmaz.
- Eski testler kullanıcının yeni kararına göre güncellendi (sınıf kilidi beklentileri → yatak kilidi metni): `ozel_materyal_ekonomisi0_test` A3/A4, `_b_test` B2, `uzay_altyapi0_a4_test` (koloni yolu + eski galaksi), `uzay_altyapi0_a5_test` (kolonileştirilebilir dünyada yörünge adayı + kurulu koloni tesisinde ret), `browser-ozel-materyal-ekonomisi0.cjs` kart.

## A 5–8 ne değişti

- `ai.js` (A7): `aiStrategicOrbitSite` sınıf yerine yatak kilidi (`strategicDepositHolder`, çok yatak, kurulu / inşadaki yörünge) ve `aiPrefersColonyMine` (kendi kolonisi, boş yuva, ≥%65 personel ve koloni binası kapısı açıksa yörünge yerine koloni tesisi) ile seçer; `aiStrategicV2Research` / `aiStrategicBuild` koloni yolunu `strategicBuildingIssue` ile, `aiDepositColonyBonus` yatağın yörünge tutucusunu kanonik kapıyla sorar; `aiPickStruct` aynı tercih. AI oyuncuyla aynı kapılardan geçer; RNG çekimi yok.
- A5 yaşam döngüsü (Node): yaşanabilirlik değişimi (terraform adımı) yatağı / yöntemi değiştirmez; fetihte yatak yapısı yeni sahibe, yörüngeli yatakta koloni kurmak serbest ama koloni tesisi kilitli; Gaia sonrası gezegen kartı iki seçenek.
- A6 yöntem değişimi: koloni → yörünge mevcut yıkım onayı + %35 iade (`demolishRefund`) ile. Yörünge → koloni: oyunda gönüllü yörünge tesisi sökümü YOK; yeni arayüz eylemi + iade kuralı + MP komutu gerektirir → **engel (gerekçeli)**, uygulanmadı.
- MP (A8): `tests/helpers/cikarim-terraform0-mp.cjs` (`MP8_SCEN=CT`, `MP8_CT500=1` → s500/16/404). Gerçek misafir penceresinden düşük yaşanabilirlikte Nulllit platformu, tek ödeme ve üretim; yüksek yaşanabilirlik kolonisiz kart iki seçenek + aynı cid tekrarı; B kolonisinde gerçek dokunuşla ocak → yörünge görünür gerekçeyle kapalı, host reddi; C yetkisiz + sızıntı yok; kayıt → yeni oda.
- Eşitlik (`research/cikarim-terraform0/esitlik.cjs`, 60 ay, N/R/R2): 11/ulu/9 K≠N ay 49 (neden `ayrisma.cjs`: AI 6 doğal kolonileştirilebilir sınıf Nulllit yatağını yörünge adayı görür), 404/ulu/9 K=N, N≠R ay 44 ama K0 yeniden yüklemesiyle aynı (`old_404ulu.json` R=KR → önceden var olan yeniden yükleme farkı), 404/s500/16 K≠N ay 11 (AI nano_madeni / biyomadde yörünge tesisleri kolonileştirilebilir sınıf yataklarda), 11/s500/16 K≠N ay 5 (AI 4 `nan` yörünge adayı → m_robot). Tüm adaylarda N=R=R2.
- `ozel_materyal_ekonomisi0_c_test` C1: kolonisiz yaşanabilir yatakta AI artık yörünge yoluyla m_robot araştırır (yeni karar); taranmamış durum ayrı vaka.

## B 9–15 ne değişti

- Kök neden (B9): `economy.js`'te iki `canTerraform` / `startTerraform` tanımı vardı; sonraki Gaia (3 argüman) tanımı normal koloni terraformunu (2 argüman) gölgeliyordu. Koloni kartındaki 🌍 TERRAFORM düğmesi (`UI.act('terra')`) `startTerraform(G.p, pl)` ile Gaia işlevine gidiyor, `{ok:false}` nesnesini doğru sanıp "Terraform başladı" diyor, hiçbir iş açmıyordu. MP `terraform` komutu da yalnız Gaia'yı çağırdığından misafirde normal terraform imkânsızdı ("Bu gezegen zaten yaşanabilir").
- `economy.js`: `colonyTerraformInfo` / `canColonyTerraform` / `startColonyTerraform` (alan `terraJob`, gün; kendi geçerli kolonisi, yaşanabilir sınıf, ölü dünya değil, teknoloji adıyla, eksik miktarlı gerekçe) ve `canGaiaTerraform` / `startGaiaTerraform` (alan `terraform`, ay; gövde aynen, uyuyan kraliçe zarı aynı sırayla). Eski `canTerraform` / `startTerraform` 3 argümanlı Gaia takma adı (AI `aiTerraformTick`, ekonomi defteri sarmalayıcısı, eski MP istemcisi aynı). `terraformMissing` ("Yetersiz kaynak: 320 Mineral, 160 Enerji eksik"). `terraformNote(e,…)` yalnız devlet 0'a `say`; tamamlanma / başlangıç / uyuyan kraliçe / çöküş bildirimleri sahibine (eskiden normal tamamlanma `!e.ai` ile host günlüğüne).
- `ui.js`: koloni kartı `colonyTerraformInfo` (hedef yaşanabilirlik %A → %B, %0–100 sınırlı çubuk, kalan ay, kademe; gerekçe `.colTerra[data-terra=job|tech|max|why]`), Gaia kartı ayrı (`.gaiaTerra`, kalan "x yıl y ay", `.gaiaWhy`, 🌱 GAIA TERRAFORM). `terra` eylemi `startColonyTerraform`; başarı bildirimi motordan (tek), `pending` sonucu "host onayı bekleniyor".
- `economic-ledger.js`: `startColonyTerraform` "Koloni terraformu peşin ödemesi" (Gaia düğmesi defterli `startTerraform` takma adını kullanmaya devam eder; iç içe gözlem çift kaydı önlenir).
- MP (yalnız MP kaynakları, yeni komut / anahtar yok): mp-core `terraform` aynı anahtarlarla ölü dünyada Gaia, değilse koloni terraformu (`terraformCanFor`), kökler `[e.res,pl]`; `terraformNote` uzak insan sahibinde onun not listesine. guest-stars `startColonyTerraform` / `startGaiaTerraform` / `startTerraform` → `terraform` komutu, yerel ödeme / iş yok, `{ok:false,pending:true}`, onay / ret host yanıtından; VIEW listesine `terra`. Ayna: `shattered` / `devoured` (taranmış / kendi), `terra` ve Gaia `terraform {by,left,total}` (görünür / kendi), `terraJob` yalnız sahibine; `sleeper` / `wakeAt` / `woke` / `sleeperFleet` / `sabotajAy` hiç gitmez.
- `tests/mp64_ops_test.js`: ölü olmayan, kolonisiz gezegende `terraform` komutunun gerekçesi artık tam metin "Yalnız kendi kolonin terraform edilebilir" (eski "zaten yaşanabilir|Gaia"); eski sürüm yalnız bu vakada 4/1.
- Eşitlik (`esitlik.cjs`, kontrol `db9db6e2`): 11/ulu/9 60 ay ve 404/s500/16 36 ay K=N=R=R2 (B değişikliği doğal Save8 / RNG'yi değiştirmez).
- B14: AI yalnız Gaia (`aiTerraformTick` → `startTerraform` takma adı; kontrollü vaka aday = K0). Normal terraform için AI planı / bütçesi YOK → KISMEN (yeni AI kararı eklenmedi).
- Bilinen sınır: normal terraform işi sürerken koloni el değiştirirse iş yeni sahiple sürer (eski davranış; ödeme iade edilmez).

## C 16–19 ne değişti / ne ölçüldü

- C16 (`main.js`): `territoryOwnerSet` sistem sahibi değişince (sahip ≥0) özel materyal devri modelini bütün sahiplenilebilir yapılara uygular (`structOwnerFollows`: deposit / material + savunma / tersane DIŞI her yapı: maden / bilim istasyonu, gözlemevi, Dyson, röle, sensör, ticaret istasyonu, karakol, kapı, Panoptikon). İstisna: `platform` / `tersane_h` / `kale_u` / `sp:def|yard` değeri yörünge savunmasında ÇARPAN olarak okunuyor (`orbitDefenseAlive`: `(S.def||40)*(built||1)` — önceden var olan kusur, kurucu kimliği büyüdükçe savunma büyür); devretmek savunmayı keyfî kimlik oranıyla değiştirirdi → devredilmez (etkileri zaten sistem sahibine bağlı), çarpan kusuru ayrı denge kararı. Devirde `e.structs` (röle hızı) eski / yeni sahipte tek geçişle yenilenir (yükleme / kurulum dışında). `rebuildStructIndex` yabancı sistemdeki eski kurucu değerine gelir / bonus vermez; `isSupplyNode` kurucu yapısını yalnız sahipsiz sistemde ileri üs sayar (eski kayıtlar göçsüz, bayt aynı). `structTick` yabancılaşan sisteme normal yapı da yazmaz (bedel iade yok, devlet 0'a bildirim). Sahipsizleşen sistemde kurucu kuralı aynı. `economy.js yardCount` (asıl tanım; main.js'teki çarpanlı tanım gölgede) etkilenmez.
- C16 doğal: olgun kayıtlarda kontrol (bf258e55) 12 ayda eski kuruculara ulu/11 84 min + 216 bilim, ulu/404 224 min + 216 bilim, s500/404 288 bilim sızdırıyor (`evidence/.../C/fetih-*.json`); adayda sızıntı 0, ulu/404'te yeni fetih kontrolde yeni sızıntı (8→9) üretirken adayda devredildi. Taze 72 ay ulu/11 ilk ayrışma ay 63, ulu/404 ay 71; koloni / ölü devlet aynı, stok farkı küçük (`dogal-*.json`). Taze ulu/11 48 ay K=N, N=R=R2.
- C17: `b.sensor` sayacını hiçbir görüş kodu okumuyor (`updateVision` / `nativeSensorVision` / aiView `1+mods.sensor`); sahipsiz sistemdeki sensör kendi sistemini bile göstermez. Olgun 5 kayıtta 210 sensörün 202'si kurucunun kendi sisteminde (görüş ve ikmal zaten var → işlevi sıfır; `sensor-envanter.json`). Uygulama: `ai.js aiPickStruct` sensörü yalnız sahipsiz sistemde (ileri ikmal) seçer. Görüş işlevi (+1 yerel sıçrama) uydurulmadı → kullanıcı kararı (rapor §C17).
- C18 (inceleme): `fleetSpeed` röle = devletin herhangi bir rölesi → galaksi geneli +0,40; konvoy sabit hız (`Commerce.speed` 18) → ticarete etkisi yok. Olgun 3 ayda röleli devletlerin kazandığı filo günü ulu/11 157,9 (tek uç koridor 64,2 / iki uç 28,1), s500/404 162 (21,3 / 9,6), ulu/404 106,2 (22,2 / 13,8) (`role-*.json`). Ürün değişmedi.
- C19 (inceleme): kapı 0 kökü — `aiPickStruct` mega sırası Dyson önce, her AI'nın kendi sisteminde Dyson uygun → kapı hiç seçilmez; tek kapı işlevsiz, iki uç planı yok. megaWill AI'ların ~%20–50'si, zenginlik kapısı %10–35. Röle yalnız filo yolu sistemden geçer ve maden / bilim uygun değilse; mevcut röle denetimi yok → 2 kayıtta 2'şer AI'da >1 röle (ikincisi faydasız). (`ai-mega-dar.json`, kontrol kökü.) Denge değişikliği yapılmadı.

## Bilinen sınırlar (şimdilik)

- Yörünge tesisinin gönüllü sökümü oyunda yok (yalnız koloni binası yıkımı var) → yörünge → koloni yöntem değişimi A6'da engel / öneri olarak raporlanacak.

## Sonraki oturum

Bu görev teslim edildi (taslak PR #116 dalına). Yeni iş / Paket 6 bu belgeyle başlatılmaz. Açık kararlar (`SONUC` §6–§8, §10):
yörünge → koloni söküm eylemi (A6), normal terraform AI planı (B14), `orbitDefenseAlive` kurucu kimliği çarpanı (C16), sensör görüş
işlevi (C17), yerel röle koridoru (C18), AI kapı / ikinci röle yatırımı (C19).

Yeniden koşum:

- Hedefli: `node tests/cikarim_terraform0_{a,a58,b,c,sensor}_test.js`, `node tests/uzay_altyapi0_c_test.js`; K0 negatif
  `STARS_ROOT=<git worktree 0adc806e>`.
- Chromium: `node tests/browser-cikarim-terraform0-sp.cjs`, `MP8_SCEN=CT|CTT node tests/browser-mp8.cjs` (`MP8_CT500=1` /
  `MP8_CTT500=1` → 500/16), `STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium`.
- Doğal / ölçüm: `research/cikarim-terraform0/{esitlik,fetih-yapi,sensor-envanter,role-koridor,ai-mega-dar,terraform-dogal,perf-dokum,eski-kurucu-say}.cjs`.
