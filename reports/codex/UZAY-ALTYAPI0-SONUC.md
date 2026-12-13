# UZAY-ALTYAPI.0 · Paket 5 + dar materyal kabul tamamlama — sonuç

Görev belgesi `claude/stars-uzay-altyapi0-gorev` @ `14a0992c3c051620209eb1f033238b13ac1ea1e0` (`UZAY-ALTYAPI0.md`).
K0 ürün tabanı PR #115 `a29479057c46e5ca0879a63ac925903cae6080bc` (`claude/stars-ozel-materyal-ekonomisi0`); K-1 = PR #114
`593aae53526d4f21d05b9f48e83cd5c3124fa441`. Ürün dalı `claude/stars-uzay-altyapi0`, taslak PR hedefi #115 ürün dalı. Sürüm kimliği
p58m2 / build `96h10p58m2` korunur, yayın / ZIP yok, manifest yalnız SHA (19 dosya `DOĞRULANDI`). Save8 v8, MP paketi 4, protokol 1;
yeni kalıcı alan, ağ komutu ya da ayna alanı YOK. Main, Render, ücretli iş, Paket 6: dokunulmadı.

## 1. Commit zinciri

| Kapı | Commit | İçerik |
|---|---|---|
| A1 | `912ffde8` | #115 CPU gerilemesi: saf not defteri (memo), davranış K0 ile bayt / RNG eşit |
| A4/A5 | `ef6f3397` | Beş eksik çıkarma yapısı + AI kullanımı (+ yanlışlıkla bu commit'e giren röle / kapı açıklaması, B/C commit mesajında belirtildi) |
| B/C | `8b9d15e7` | Yapı denetimi, kapı / röle gerçek davranış testleri, açıklama düzeltmeleri |
| A2/A3 + D | `af67ffea` | Gerçek MP misafir çıkarma tesisi + özel materyal konvoyu (100/9, 500/16), D13 / D14 |
| Son | rapor commit'i (bu dosya) | Son kabul kanıtı, bu rapor, devir, CODEX-SON-RAPOR |

## 2. On beş görev — durum

| # | Görev | Durum | Eski 48 | Özet |
|---|---|---|---|---|
| 1 | #115 CPU gerilemesi | PASS | — (yeni teknik) | 100/9 #114'e göre p95 +%0,75 (ortalama −%0,32; A/A p95 +%2,36) (hedef ≤ +%5), #115'e göre −%4,03 (ortalama −%4,84); 500/16 #114 +%1,14 (A/A +%1,88). Davranış #115 ile bayt / RNG eşit. |
| 2 | Gerçek misafir arayüzünden çıkarma tesisi | PASS | 3 (MP kabulü) | MP8_SCEN=UA host + 2 misafir 100/9 ve 500/16, gerçek dokunuş; K0'da A2 6 vaka FAIL (yeni yapı / bilgi yok). |
| 3 | Gerçek MP özel materyal konvoyu ve stok | PASS | 37/38 MP kabulü | Gerçek HEDİYE penceresi → fiziksel kargo, ayrılmış stok yarışı, kopma, kayıt → yeni oda, proje kullanımı; yedi tür + 100+50 Node (#115 B1/B7) yeniden koşuldu. K0'da da geçer (#115 davranışının doğrulaması). |
| 4 | Beş eksik çıkarma yapısı (7 × 2 = 14) | PASS | onaylı genişletme | Nulllit Çıkarma Platformu, Nötroniyum İşleme Tesisi, Nanomateryal Yörünge Madeni, Plazma Ayırıcısı, Biyomadde Toplama İstasyonu. |
| 5 | AI erişimi | PASS (kontrollü) / doğal yok | onaylı genişletme | AI yeni yapıları seçer ve araştırır (A5 6/0); doğal kampanyada yeni yatak sınıfları doğal üretimde hiç oluşmadığından beş yapı doğal oyunda 0 (bkz. §5). |
| 6 | Yapı envanteri | PASS | 14 | `B/YAPI-DENETIMI.md`: bedel / bakım / gerçek etki / 1-12-60 ay ve doğal kullanım. |
| 7 | Yapı etkileri doğru mu | PASS (açıklama) / öneri | 15 | Sensör Dizisi etkisiz, Ticaret İstasyonu "+%30 / yağma koruması" yanlış, Röle "ağdaki filolar" yanlış → açıklamalar düzeltildi; etki değerleri değişmedi. |
| 8 | Örtüşme / sahiplik | KISMEN | 20 | Örtüşmeler belgelendi; fetihte materyal dışı yapıların kurana akmaya devam etmesi bulgu (öneri, savaş sonucu değiştirdiğinden ayrı faz). |
| 9 | Yıldız Kapısı işlevi | PASS | 16 | Yol / izin / savaş / sahipsiz sistem / ayar / ikmal / takviye testleri (C9), açıklama düzeltildi. |
| 10 | Hiper Röle işlevi | PASS | 17 | ×1,4 hız eklemeli, yığılmaz, fetihte kurana bağlı kalır (bulgu); açıklama düzeltildi. |
| 11 | Kapı / röle ayarı ve AI seçimi | PASS | 18 | Ayar kapalıyken inşa / kullanım yok, AI seçmez (C11). |
| 12 | AI doğal kapı / röle kullanımı | KISMEN | 19 | Doğal kampanyada AI kapı hiç kurmadı (900/380, 20 ay); röle 0–3 (tek devlet başına en çok 1). Doğal kapı olayı olmadığından kapı kullanımı kısmen kapatıldı. |
| 13 | Savaş ve ticarete gerçek etki | PASS (ölçüm) | 20 bütünleyen | Ticaret konvoyu kapı / röle kullanmaz (tasarım); askerî yol / takviye / ikmal kullanır; D13 4/0. Ticarete kapı / röle avantajı vermek büyük lojistik kararı → açık bırakıldı. |
| 14 | Yabancı altyapı erişim güvenliği | PASS | 20 bütünleyen | Kanonik `hasUsableGate` yolu; izin iptali, savaş, ticari transit ayrımı (D13-3); MP host + 2 misafir D14 iki ölçekte. |
| 15 | AI gereksiz altyapı yatırımı | KISMEN | 20 bütünleyen | Ölçüldü: kapı / Dyson / Panoptikon / tersane halkası doğal 0; tek gerçek israf Sensör Dizisi (≤7 adet, AI stokunun < %1'i). Ürün değişikliği yapılmadı (doğal sonucu değiştirir; öneri). |

## 3. A1 — CPU (madde 1)

Kök (#115 §7): `Commerce.aiStrategicTrade` → `aiMaterialProject(…, replace)` → dolu kolonide `aiDemolitionChoice` →
`aiBuildingDelta` → `empireIncome`. Düzeltme (`912ffde8`): `ai.js aiMaterialMemo` — tek AI turu / tek ithalat değerlendirmesi
ömrü boyunca `aiBuildingDelta` ve tek argümanlı `aiEconomyPlan` sonuçlarını not eder; tur ya da değerlendirme bitince atılır
(`aiMaterialMemoEnd`), dünya değiştiren her çağrıdan önce `aiMaterialMemoFresh`. `commerce.js aiStrategicTrade` ucuz
uygunluk ön denetimi (`aiStrategicTry`). `aiView` güç önbelleği çağrı sırası değiştirilmedi. Save8 / RNG / emir / teklif:
#115 ile 4 olgun kayıt + 3 doğal tohum N/R/R2 bayt eşit (`A1/esitlik/`), A1 testi 4/0.

İlk ölçüm (A1 commit'i, `A1/perf/`, ABBA aynı süreç): 100/9 #114'e göre ortalama +%2,75 p95 +%3,64, #115'e göre ortalama
−%5,59 p95 −%5,35 (ithalat fırsatı ayı 92,6 → 43,9 ms); A/A p95 −%1,72. 500/16 #114'e göre ortalama +%1,75 p95 +%3,03,
#115'e göre −%3,62 / −%1,64 (fırsat 389,6 → 21,1 ms); A/A p95 +%0,33.

Son ölçüm (son ağaç, `SON/perf/`; tekrar `SON/perf/run.sh`): ABBA, aynı Node süreci, aynı kayıt (`k0-ulu-11.sav` ay 240, `k0-s500-11.sav`), N=16 (100/9) / N=8 (500/16), ay başına ms.

| Karşılaştırma | ortalama | p50 | p95 | ithalat fırsatı (ms farkı) |
|---|---|---|---|---|
| 100/9 son ↔ #114 | −%0,32 | −%0,84 | +%0,75 | −1,8 ms |
| 100/9 son ↔ #115 | −%4,84 | −%3,25 | −%4,03 | −39,6 ms (83,2 → 43,7) |
| 100/9 A/A | +%2,26 | +%2,21 | +%2,36 | — |
| 500/16 son ↔ #114 | +%1,18 | +%0,74 | +%1,14 | +0,6 ms |
| 500/16 son ↔ #115 | −%1,69 | −%1,84 | −%2,09 | −320 ms (339 → 19) |
| 500/16 A/A | +%1,69 | +%2,12 | +%1,88 | — |

Save8 SHA her örnekte iki kökte aynı. Host yayın (`publish-abba.cjs`, host + 2 uzak insan, 480 yayın, #115 ↔ son): 100/9 p95 oranı
0,992 (A/A 0,858), 500/16 1,034 (A/A 0,943) — fark A/A gürültüsü içinde. #115'in 100/9 +%7,8 gerilemesi kapandı; #114 500 yayın
+%15 koşullu açığı ve genel hız kabulü Paket 7'de.

## 4. A2 / A3 — gerçek MP (madde 2–3)

`MP8_SCEN=UA [MP8_UA500=1] node tests/browser-mp8.cjs` — üretim relay SÜRECİ + TLS vekili, oyuncu başına kesilebilir hat, host +
iki misafir (ayrı Chromium, gerçek STARS misafir arayüzü, dokunmatik 844×390), MP.7 tasarım lobisi. Fikstürler SENTETİKTİR
(doğal kampanya değil): B'nin başkentine ≤4 sıçramada iki sahipsiz sistem X (Aether, gaz devi) ve Y (Nanomateryal, ölü dünya),
yalnız B taramış.

| Vaka | 100/9 (t11) | 500/16 (t404) | K0 100/9 |
|---|---|---|---|
| Kurulum + fikstür | PASS | PASS | PASS |
| A2 aet / nan penceresi: kilit nedeni, süre, bedel, bakım; araştırma → onay | PASS / PASS | PASS / PASS | FAIL / FAIL (K0'da bedel bilgisi ve Nanomateryal yörünge madeni yok) |
| A2 gerçek dokunuşla emir; tekrar ve C emirleri ret; C'ye sızıntı yok | PASS | PASS | FAIL (zincir) |
| A2 host yol + inşa, bedel tek kez, ilk ay üretimi B aynasında | PASS | PASS | FAIL (zincir) |
| A2 stok / abluka / yabancı toprak, iptal ödemesiz, eşzamanlı iki emir | PASS | PASS | FAIL (zincir) |
| A2 aynı oda kopma + kayıt → yeni oda süren iş | PASS | PASS | FAIL (zincir) |
| A3 HEDİYE penceresi → fiziksel kargo, hızlı borsa kapalı | PASS | PASS | PASS |
| A3 ayrılmış stok yarışı, C yetkisiz, aynı cid, 13 birim | PASS | PASS | PASS |
| A3 yükleme / yol / varış, C hattı yolda kopar, tek teslim, C projede kullanır | PASS | PASS | PASS |
| A3 kayıt → yeni oda yolda Nanomateryal | PASS | PASS | PASS |
| D14 izinsiz kapı atlaması yok, ittifakla var, görünmeyen kapı sızmaz | PASS | PASS | PASS |
| Toplam | 14/0 | 14/0 | 8/6 |

İlk FAIL'ler korunur (`A2A3/*FAIL*.log`), hepsi test kökenli, ürün değişmedi: (1) kapalı `<details>` içindeki filo çipi →
gerçek dokunuşla özet açılır; (2) `settle` bütün pencereleri kapatır → araştırmadan sonra pencere gerçek dokunuşla yeniden açılır;
(3) yeni oda testinin kargosu önceki testte teslim edilmişti → kayıttan önce yolda yeni kargo; (4) 500/16'da rota üzerindeki korsan
filosu konvoyu gerçekten yağmaladı (`raided`, kayıp yolu doğru) ve 90 günlük yağma kilidi sonraki hediyeyi "Kısa hat uygun değil"
ile reddetti → yalnız bu sentetik fikstürden korsan / B-C'ye düşman silahlı filolar kaldırıldı. Ekranlar `A2A3/ulu9/`, `A2A3/s500/`.

Node (son ağaç): `ozel_materyal_ekonomisi0_b_test.js` B1 yedi türün tamamı, B4 iki alıcı, B7 normal 100+50 parçalı kargo ve
tek teslim, B8 Save8 — 9/0; `ozel_materyal_ekonomisi0_test.js` 8/0, `_c_test.js` 5/0, `ozel_materyaller_v2_test.js` 9/0, `galaktik_borsa_v2_test.js` 15/0 (tam taramada).

## 5. A4 / A5 — beş eksik yapı ve AI (madde 4–5)

| Materyal | Yeni alternatif | Yol | Bedel | Süre | Verim/ay | Bakım | Araştırma |
|---|---|---|---|---|---|---|---|
| Nulllit | Nulllit Çıkarma Platformu `nul_platformu` | yörünge | 200 min / 40 ala | 8 ay | 1 | 6 ene | m_nullit |
| Nötroniyum | Nötroniyum İşleme Tesisi `notron_isleme` | koloni | 250 / 60 | bina | 0,5 × işgücü | 4 | m_dokum |
| Nanomateryal | Nanomateryal Yörünge Madeni `nano_madeni` | yörünge | 170 / 40 | 7 ay | 1 | 6 ene | m_robot |
| Egzotik Plazma | Plazma Ayırıcısı `plazma_ayirici` | koloni | 200 / 40 | bina | 1,25 × işgücü | 3 | f_reaktor |
| Biyomadde | Biyomadde Toplama İstasyonu `biyomadde_istasyonu` | yörünge | 150 / 30 | 6 ay | 1,5 | 4 ene + 2 yiy | t_tarim |

Yol kuralı aynen: kolonileştirilebilir sınıf → koloni tesisi, diğerleri → yörünge (`strategicDepositPath`); tek yatak – tek aktif
üretim (`strategicStructureIssue` / `strategicBuildingIssue`); `habOnly` koloni tesisleri kolonileştirilemeyen dünyada ret.
Eski (V2 öncesi) galakside Nulllit eski koloni ocağı yolunda kalır (`!strategicWorldV2()` istisnası; tam tarama
`stratejik_kaynak_pilot0` K2–K4 bunu yakaladı). Materyal dağılımı / yatak sayısı / Aether habitat istisnası / habitat erişimi
değişmedi; doğal yatak sınıfları (nul hab, neu ast/cor/vol, nan hab, exp gaz/bzd/vol/tok, bio hab) yeni yapıları doğal yataklarda
üretmez — yeni yol yalnız mevcut sınıf dışı (eski kayıt, el değiştiren / sentetik) yatakta açılır. Bu yüzden doğal oyun A1 ağacıyla
bayt eşit kaldı: 100/9 t11/404/123 72 ay, 500/16 t11 24 ay, iki olgun kayıt 6 ay N/R/R2 eşit (`A4/esitlik/`).

AI (A5, `ai.js`): `aiPickStruct` yörünge tesisinde enerji / yiyecek ufku, `aiStrategicBuild` habOnly yatakta koloni yolu yoksa
atlar, Nulllit yörünge araştırması. Testler: `uzay_altyapi0_a4_test.js` 26/0 (K0 5/19), `uzay_altyapi0_a5_test.js` 6/0 (K0 0/6).

## 6. B / C — yapı ve kapı / röle (madde 6–12)

Ayrıntı `evidence/uzay-altyapi0/B/YAPI-DENETIMI.md`. C testleri `uzay_altyapi0_c_test.js` 5/0 (K0 3/5: yalnız açıklama vakaları).
Doğal kampanya (`research/uzay-altyapi0/altyapi-kampanya.cjs`, salt okunur, 12 ayda gözlemcisiz koşuyla Save8 / RNG eşit):
ulu/9 × t11/404/123 × 120 ay, 500/16 × t11/404 × 60 ay → kapı / mega / Dyson / Panoptikon / tersane halkası / derin gözlemevi /
beş yeni yapı 0; röle 0–3, ikinci röle 0; sensör 2–7; araştırma / maden istasyonu ve karakol yaygın.

## 7. D — altyapı etkisi ve güvenlik (madde 13–15)

- 13: Askerî hareket `findPath` (hat + kapı kenarı 0,1) + `fleetSpeed` (röle +0,40), takviye `reinforcementRoutes`, ikmal
  `isSupplyNode` / `gateSupplyNodes` aynı `hasUsableGate` iznini kullanır. Ticaret konvoyu `Commerce.route` yalnız hat, sabit hız 18,
  sıçrama sınırı (5), liman / istasyon aktarması — kapı ve röleyi bilerek kullanmaz. D13-1: kapı + röle ile ticari rota / ETA aynı,
  kapı sıçrama sınırını aştırmaz; aynı iki sistem arasında filo kapıyla tek bacakta. D13-2: yolda kapı yıkılınca sonraki bacakta
  hat üzerinden kanonik yeniden rota (`findPathAllowed`), hat da yoksa bekleme (sevkiyatta "Hiper-yol / yıldız kapısı bağlantısı
  değişti"). D13-3: düşman kapısı kapalı, müttefik / askerî geçiş açık, ticari transit (`portTransit`) askerî kapı açmaz, izin yolda
  iptal → atlama yok. D13-4: kapı bacağının ortasında Save8 R / R2 aynı varış. Karar (açık): ticarete kapı / röle avantajı vermek
  ayrı lojistik tasarımıdır; bu pakette yapılmadı.
- 14: Tek kanonik yetki `hasUsableGate` (yol, ikmal, adım denetimi aynı); MP misafiri rota hesaplamaz, host `orderMove` →
  `findPathAllowed`. D14 (100/9, 500/16): B'nin izinsiz atlaması yok, ittifakla var, C'nin görünmeyen kapısı B aynasında yok.
- 15: Bkz. §2 satır 15 ve YAPI-DENETIMI bulgu 1. Öneriler (doğal sonucu değiştirir, kontrol–aday kampanyası ister): Sensör'e
  gerçek etki ya da AI önceliğinden çıkarma; fetihte materyal dışı yapı sahipliği.

## 8. Son kabul

- Hedefli Node (son ağaç): A1 4/0 (`STARS_CONTROL_ROOT=<#115>` ile A1-3 iki doğal tohum Save8 + RNG birebir), A4 26/0, A5 6/0, C 5/0,
  D 4/0.
- Tam Node taraması 302 paket (`SON/node/tam-node-ozet.txt`): sıfır olmayan çıkış 21 paket, #115 aday tabanıyla aynı liste ve aynı
  sayılar; yeni FAIL 0. `save8_genel_onarim0` tabanda 11/1 → 12/0. Bilinen ortam FAIL'leri (faz95d Node v22 vb.) dahil.
- Chromium (seri, `/opt/pw-browsers/chromium`): `browser-ozel-materyal-ekonomisi0.cjs` 800×360 / 844×390 / 915×412 dokunmatik +
  1280×720 PC 12/0 (ilk koşu 8/4: A4'te bilgi satırına eklenen "Bedel" parçası #115 testinin bitişik regex'ini bozdu → regex
  bedeli zorunlu kılacak şekilde daraltıldı; K0 aynı testte 8/4 = yeni bedel bilgisi K0'da yok). #114 FHT B34 16/0, FHT A 48/0,
  #113 HUD 2/2. Ekranlar `SON/chromium/A-onizleme-*.png`.
- MP yerel üretim relay host + 2 misafir: UA 100/9 14/0, 500/16 14/0 (§4); K0 8/6.
- Eski 42 Save8 v8 (`research/save8-genel-onarim0/eski-kayit.cjs`, son ↔ #115): 42/42 yükleme, RNG, stok, ikinci yükleme
  kararlılığı, otoriter bölüm ve 30 gün sonu bayt eşit (#115 `LOAD_KEEP_DEAD _persAt` düzeltmesi iki kökte de; `SON/eski42.json`).
- Doğal: §6 kampanyası (100/9 × 3 tohum × 120 ay, 500/16 × 2 tohum × 60 ay) ve A4 eşitlik koşuları; #115 materyal kazanımı
  aynı (yeni yapılar doğal oyunda tetiklenmediği için doğal Save8 / RNG A1 ağacıyla eşit).
- Manifest: `python3 tools/verify-release.py` → DOĞRULANDI: 19 dosya; oyun build 96h10p58m2.

## 9. Açık işler

- Doğal kapı kullanımı yok (12 KISMEN); Sensör Dizisi etkisiz (öneri); fetihte yapı sahipliği (öneri); ticarete kapı / röle
  avantajı (karar); beş yeni yapı doğal yatak sınıflarında oluşmuyor (dağılım değiştirilmedi — tasarım gereği; doğal kullanım için
  ayrı karar).
- Fiziksel Android, WAN / LAN, canlı Render, özgün saha kaydı: NOT RUN.
- Eski 40, 36, 39 ve Paket 7 genel performans / saha kabulü ayrı; #114 500 yayın açığı ve #111 / #112 açıkları silinmedi.
- Paket 6 başlatılmadı.
