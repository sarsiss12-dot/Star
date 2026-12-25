# SAHA-MATERYAL-KABUL2 — Kültür V3 öncesi son hedefli teknik kabul

25 Aralık 2026 · Sonuç: **KISMEN**. Teknik ana işler geçti. Fiziksel saha ve özel oyuncu kayıtları koşulmadı. Kültür ve Medeniyet V3'e engel olan yeni bir kritik hata bulunmadı.

| Kaynak | Değer |
| --- | --- |
| Taban | PR #133, `e635cfd61340a20f2aa4f27d0398ee2fa45e48bf` |
| Görev belgesi | `0218bdd6a6e1ef6040172b1935bb7ad8deaae132`; tabandan tek farkı 8 satırlık görev dosyası |
| Çalışma zamanının son commit'i | `02d636aea7363b8ecbdf614d0d5f85f6198e0c30` |
| Kimlik | `96h10p58m2sb1` / `stars-v96h10p58m2sb1` / `MP.8.9b57m2sb1` / Save8 v8 / MP5 yazıcı, MP4+MP5 okuyucu / protokol 1 |
| Dal | `codex/stars-saha-materyal-kabul2` |

Kimlik değişmedi, çünkü sb1 adayı hiç yayınlanmadı. Manifest yalnız üç dosyanın özetini yeniledi (`ai.js`, `commerce.js`, `economic-ledger.js`). ZIP yok. `research/mp6/mirror.js` de değişti: host ve misafirler aynı kaynaktan çalışmalı.

## Karar özeti

| Bölüm | Karar | Dayanak |
| --- | --- | --- |
| Yedi özel materyal | PASS (teknik) | 100/500 sistemde bağımsız defter ile motor arasında fark 0; iki gösterim hatası düzeltildi |
| Yinelenen ilan uyarısı | PASS | Ürün hatası değildi; test, kasıtlı kural değişikliğine göre düzeltildi |
| 16 birim tavanı | PASS (teknik) | Sabit sayı yerine karşılanmamış ihtiyaç; iki kayıtta teslim plasebo bandının üstünde |
| AI kalkan yatırımı | PASS (teknik) | Eski koşul hiç gerçekleşemiyordu; üç doğal kayıtta yatırım görüldü |
| Eski FAIL'ler | PASS | Yedi eski beklenti ve bir eksik koruma kaydı kanıtla düzeltildi |
| Save8 / RNG | PASS | Dört etkin kayıtta kesintisiz = bir = iki yükleme |
| MP host + iki misafir | PASS (yerel) | 100 ve 500 sistem; H100 ilk kez koşuldu |
| Performans | PASS (medyan ve deterministik iş) | Bölüm 7 |
| Özel gerçek kayıtlar, Zorpol tekrarı | NOT RUN | Dosyalar bu makinede yok |
| Android, LAN/WAN, Render, uzun saha oturumu | NOT RUN | Bu ortamda yapılamaz |

## 1. Özel materyaller

Katalogda yedi tür var: Nulllit, Aether Gazı, Kuantum Kristali, Nötroniyum, Nanomateryal, Egzotik Plazma ve Biyomadde. Her birinin bir koloni tesisi ve bir yörünge tesisi var. Aynı yatakta yalnız biri kurulabilir. Yeni tür ya da mekanik eklenmedi.

### Muhasebe

`research/saha-materyal-kabul2/materyal-defter.cjs` her devlet ve her materyal için motordan bağımsız defter tutar: üretim, gider, sevkiyat, teslim, kayıp, rezerv. Her koşuda dünya toplamı ve oyunun kendi defteriyle karşılaştırılır.

| Kayıt | Süre | Tür | Denetim | Materyal teslimi | Fark / eksi stok |
| --- | ---: | --- | ---: | --- | ---: |
| 100 sistem, tohum 404 | 24 ay | doğal | 1.771 | ikili: Kuantum 3, Biyomadde 3, Plazma 3, Nulllit 4 | 0 / 0 |
| 100 sistem, tohum 123 | 24 ay | doğal | 1.932 | ikili: Nanomateryal 9 | 0 / 0 |
| 500 sistem, tohum 123 | 12 ay | doğal, borsa açık | 1.309 | borsa: yedi türün hepsi, 161 birim; yolda kayıp 7 | 0 / 0 |
| 500 sistem, p61 kaydı | 12 ay | doğal | 1.617 | teslim yok | 0 / 0 |
| 100 sistem, tohum 123 | 24 ay | hedefli (borsa zorla açık) | 1.932 | borsa: Nanomateryal 64, Aether 44, Nötronyum 13, Kuantum 29 | 0 / 0 |
| 100 sistem, tohum 11 | 8 ay | hedefli | 490 | oyuncu devleti yenildiği için erken bitti | 0 / 0 |
| 500 sistem, tohum 11 | 12 ay | hedefli | 1.309 | borsa: Nulllit 51, Biyomadde 8, Aether 37, Nanomateryal 56, Kuantum 3, Plazma 2 | 0 / 0 |

Doğal koşularda her tür her kayıtta ticarete girmedi. 100 sistemde borsa doğal olarak açılmadığı için hacim düşük kaldı.

### Bulunan ve düzeltilen iki hata

1. **Karma anlaşmada yükleme gider görünüyordu.** Anlık madde ile kargo aynı anlaşmada olunca ilk konvoyun yükü deftere diplomasi hareketi olarak giriyordu; panel bunu tüketim gösteriyordu. Stok doğruydu. `economic-ledger.js resourceSummary` artık yükü gider saymıyor.
2. **Misafirin 30 günlük özeti eksikti.** Misafire son 40 ekonomi olayı gidiyordu. Yoğun ayda misafir 60 yerine 39 üretim görüyordu. Artık son 30 günün olayları gönderiliyor (en çok 192, yalnız kendi devleti).

### Arayüz ve yetki

- Tek oyunculu gerçek Chromium, 800×360 ve 844×390 dokunma: 8/0. Yedi materyalin her biri ekonomi panelinde ve borsa formunda dokunuşla seçilir; depo, çıkarım ve gider motorla aynıdır. Yörünge / bina dışlaması yedi türde iki yönde de gerekçeyle reddeder.
- `SM` (yeni), 100 ve 500 sistem, host + iki misafir: 3/0 ve 3/0. Misafirin özeti host ile aynı. Hediye geçersiz miktarda reddedilir, 3 birim ayrılır, tek konvoyla tek kez teslim edilir. Öteki misafir gönderenin stoğunu görmez.
- `CT`, 100 sistem: 7/0. Misafirin gerçek yörünge emri, koloni tesisi kilidi, yetkisiz ret, kayıttan yeni oda.
- İkili ticaret, borsa rezervi ve iadesi, hediye, konvoy kaybı ve aylık teslim `saha_materyal_kabul2_materyal_test.js` içinde: 6/0 (tabanda karma anlaşma vakası FAIL).

## 2. Borsa ve 16 birim tavanı

**Yinelenen ilan uyarısı.** Uyarı penceresi `34a30b6f`'ten beri yalnız insan sahibine kayıt tutuyor; amaç AI ilanlarında Save8 şişmesini önlemekti. Test AI sahibiyle yazılmıştı. Vaka insan sahibine taşındı, AI için "kayıt tutulmaz" ayrı vaka oldu: 16/0.

**Tavan.** AI–AI ikili ticarette sefer başına miktar, `aiTerms` içinde sabit 16 ile kesiliyordu. Hat kapasitesi, ihraç payı ve stok − rezerv zaten ayrı sınırdı. Yani 16, büyük açıklarda yapay bir engeldi.

Yeni kural `aiShipmentCap`: iki tarafın yoldaki sözleşmelerle karşılanmayan ihtiyacının %25 fazlası, en az 16, en çok 96. İhtiyaç 16'nın altındaysa sonuç eskisiyle birebir aynı. Hat kapasitesi, rezerv, enerji freni, rota, liman, ambargo ve 150 günlük varış sınırı aynen duruyor.

Kampanya: aynı kayıt, sabit 16 / yeni kural / tek zar çekimli iki plasebo.

| Kayıt | Süre | Sabit 16 | Yeni kural | En yüksek plasebo | Yorum |
| --- | ---: | ---: | ---: | ---: | --- |
| 100, tohum 123 (f) | 24 ay | 120,8 | 131,4 | 222,4 | Bant içinde, fayda iddia edilmez |
| 100, tohum 404 (f) | 24 ay | 251,1 | 549,9 | 379,3 | Bant dışında artış |
| 100, tohum 123 (k) | 24 ay | 500,5 | 876,8 | 429,2 | Bant dışında artış, en büyük sefer 70,9 |
| 500, tohum 123 (k) | 12 ay | aynı | aynı | — | Bayt bayt aynı; 16 bağlayıcı değildi |
| 500, tohum 404 (f) | 12 ay | 424,6 | 424,6 | — | 16'dan büyük 6 sefer imzalandı, etkisi pencerede teslim olmadı |

İptal, kıtlık, kriz ve sıfır enerji stoğu sayıları kötüleşmedi. Fayda yalnız iki 100 sistem kaydı için iddia edilir. 500 sistemde hacmi belirleyen tavan değil, tanınan liman ve rotadır.

## 3. AI savunması

**Neden kalkan görülmüyordu.** Kural başkentte 150'den büyük gözlenen tehdit istiyordu. Aynı işlevdeki güvenlik süzgeci ise tehdit altındaki sistemi inşaat adayından çıkarıyordu. İki koşul birlikte gerçekleşemiyordu: tehdit görülen ayların tamamında (7/7 ve 12/12) başkent süzgeçte düştü. Bütçe ve teknoloji engel değildi.

**Yeni kural** (`aiShieldThreat`): gerçek savaş var ve düşmanın bilinen bir sistemi başkente bilinen hatlarla en çok 6 sıçrama uzakta; ya da koloni taşıyan kendi sisteminde 150'den büyük tehdit var. AI gizli bilgi okumaz, zar çekmez, kayda alan yazmaz. Enerji yeterliliği koşulu aynen kaldı.

| Kayıt | Taban | Yeni kural |
| --- | --- | --- |
| k100b-123, 12 ay | kalkan yok | 1 AI başlattı (4. ay) |
| k100b-123, 36 ay | — | 2 kalkan tamamlandı; tehdit bitince açık kalan 0 |
| k500-123, 12 ay | kalkan yok | 1 AI başlattı |
| k500-11, 12 ay | kalkan yok | 1 AI başlattı |
| f100-404, k100b-11, f500-123, p61-500 | kalkan yok | kalkan yok, kayıt bayt bayt aynı |

Doğal koşuda AI kalkanının muharebede hasar emdiği görülmedi: **NOT PROVEN**. Hedefli testte platformun kalkanla ateş altında yıkılması, enerji düşüşü, enerji bitince kapanma ve fetihte sahip değişimi geçti (çekirdek 7, görev / onarım 4, AI 3). Nötronyum 3.600'de kaldı; değiştirmek için yeni kanıt çıkmadı.

## 4. Önceki açıklar

| Test | Kök neden | Sonuç |
| --- | --- | --- |
| `habitat_kultur_hazirlik0_a2` | Eski Nötronyum gücünü bekliyordu; 3.600 ürün kararı (`6c0da723`) | 5/0 |
| `savas_saha_butunluk0` | İnsan cepheleri `b3510cad`'dan beri kendiliğinden kapanmıyor; test eski kipi varsayıyordu | 4/0 |
| `galaktik_borsa_v2` | Bölüm 2 | 16/0 |
| `ozel_materyaller_v2` V4, V10 | 300 yerine 3.600; #133 harita katmanı koruma kaydına işlenmemişti (tam metin geri alım eklendi) | 9/0 |
| `uzay_altyapi0_a4` | Yapı listesinin sonuna kalkan eklendi | 26/0 |
| `faz93e_specialization` | Sekiz özgün bina yerine materyal binalarını da sayıyordu | 34/0 |
| `faz96f4_trade` | Bu fazın tavan kuralı; arama başvurusu da aynı tavanı okuyor | 9/0 |
| `HK` MP senaryosu D7 | Kilitli inşaat satırı `b3510cad`'dan beri varsayılan gizli; test iki durumu da sınıyor | ilk 9/1, son 10/0 |

Hiçbirinde ürün hatası çıkmadı. Eski ürün davranışını değiştiren düzeltme yapılmadı.

- **FQ100**: bu koşuda 5/0, zaman aşımı yok. #132'deki ilk 4/8 zaman aşımının kökü bulunmadı, kayıt açık kalır.
- **H100**: ilk kez koşuldu, 3/0 (`MP8_SCEN=H MP8_H100=1`).
- Toplu fetih 11/0, takviye rotası 12/0, savaş ve kuşatma 20/0, savaş yorgunluğu 4/0. Bu fazdaki değişiklik bu kuralları etkilemiyor; hızlı tekrar yeterli görüldü.
- Özel gerçek kayıtlar (2240.08, 2263.02, 2229.06) makinede ve depoda yok. 30/180 gün N/R/R2 ve Zorpol tekrarı son kodla **NOT RUN**.
- `browser-ozel-materyal-ekonomisi0` dört ekranda ilk koşuda 9/3. Aynı FAIL tabanda da var, başka ekranlarda: kartın görüş tazelenmesinden önce mi sonra mı okunduğuna bağlıydı. Test iki durumu da kesin kuruyor: 12/0. Ürün hatası değil.

## 5. Save8 ve uyum

Kesintisiz (N), bir kez (R) ve iki kez (R2) yüklenmiş dünya; Save8 özeti ve RNG karşılaştırması. Kayıtlar sentetiktir; gerçek oyuncu kaydı değildir.

| Kayıt | Etkin özellikler | Süre | N = R = R2 |
| --- | --- | ---: | --- |
| 100, iki kayıt | dört platform, açık kalkan, iki onarım, savunma görevi, borsa ilanı ve sözleşme; süren muharebe dahil | 60 gün | PASS, PASS |
| 100, tohum 123 | doğal AI kalkanı inşa edilirken yükleme | 180 gün | PASS |
| 500 | aynı kurulum | 30 gün | PASS |

Yeni kayıt alanı yok. `save8_genel_onarim0` 12/0, `son_duzeltme_save0` 5/0, MP kayıt çekirdeği 14/0 (MP4 ve MP5 okuma). Kalkan değişikliği dört kayıtta tabanla bayt eşit. Tavan kuralı ticaret yapan dünyaları bilerek değiştirir.

## 6. Multiplayer (yerel)

Üretim relay süreci, TLS vekili, oyuncu başına ayrı Chromium, aynı makine.

| Senaryo | 100 sistem / 9 AI | 500 sistem / 16 AI |
| --- | --- | --- |
| `SM` özel materyal | 3/0 | 3/0 |
| `SB` savunma ve onarım | 5/0 | 5/0 |
| `CT` yörünge / koloni tesisi | 7/0 | tekrar edilmedi |
| `BI` borsa ilanı → tek teslim | 7/0 | tekrar edilmedi |
| `FQ` filo hızlı seçim | 5/0 | tekrar edilmedi |
| `H` | 3/0 | tekrar edilmedi |
| `HK` söküm, habitat, röle | 10/0 | tekrar edilmedi |

`SM2` ilk koşuda iki kez FAIL verdi. 100 sistemde test yeterince beklemiyordu; hat 255 gün sürüyor. 500 sistemde konvoyu korsan yağmaladı; bu geçerli oyun kuralı. Test varışa kadar bekliyor ve korsanları fikstürden çıkarıyor. Yağma ayrı testte sınanıyor.

## 7. Performans

**Ay hesabı (Node).** Aynı süreçte, aynı kayıttan bir oyun ayı, dönüşümlü sıra; taban `e635cfd6`, aday son kod.

| Kayıt | Taban ortanca / p95 (ms) | Aday ortanca / p95 (ms) | Fark ortanca / p95 | A/A ortanca / p95 |
| --- | ---: | ---: | ---: | ---: |
| 500, borsa açık (16 çift) | 4.519 / 4.929 | 4.501 / 5.184 | −%0,4 / +%5,2 | −%2,8 / +%1,2 |
| 500, borsa kapalı (16 çift) | 11.454 / 13.548 | 12.018 / 13.297 | +%4,9 / −%1,9 | ölçülmedi |
| 100, borsa kapalı (16 çift) | 952 / 1.107 | 972 / 1.077 | +%2,1 / −%2,7 | alttaki satır |
| 100, aynı ay (30 çift) | 1.031 / 1.191 | 1.018 / 1.204 | −%1,3 / +%1,1 | +%0,9 / +%13,4 |

500 açık satırındaki +%5,2 p95 tek başına %5 kapısının üstünde. Ancak iki sürüm o ayın sonunda bayt bayt aynı kayda ulaşıyor ve ticaret adımının ortalama farkı 1–2 ms; ortalama fark +%1,4. 100 sistemde aynı kodun kendisiyle p95 farkı +%13,4'e çıktı. Bu nedenle p95 farkı gerileme olarak yorumlanmadı, ama iyileşme de iddia edilmiyor.

**Kare süresi (gerçek Chromium, 1280×720, yazılım çizimi, 500 sistem).** Her sürüm ikişer kez, dönüşümlü sıra; iki taban koşusu A/A yerine geçer. Fiziksel cihaz ölçümü değildir.

| Durum | Taban p95 (ms) | Aday p95 (ms) | Taban FPS | Aday FPS |
| --- | ---: | ---: | ---: | ---: |
| Durmuş, uzak | 33,3 / 33,4 | 33,4 / 33,4 | 54 / 53 | 48 / 53 |
| Durmuş, uzak, paylaşılan görüş | 33,4 / 33,4 | 33,4 / 33,4 | 46 / 49 | 45 / 46 |
| Durmuş, yakın, paylaşılan görüş | 33,4 / 33,4 | 33,3 / 33,4 | 51 / 53 | 54 / 50 |
| En hızlı, uzak | 50,1 / 50,0 | 50,1 / 50,0 | 20 / 21 | 22 / 23 |
| En hızlı, uzak, paylaşılan görüş | 100 / 50,1 | 66,6 / 50,0 | 14 / 19 | 20 / 22 |

Aday tabandan ayrılmıyor. İki sürümde de 500 sistemde en yüksek hızda ay dönümünde ekran 2,3–3,2 saniye donuyor. Bu, #133'ten gelen eski bir durumdur; kırılma yaratmaz ama saha kabulünde hissedilir.

## 8. 80 maddelik pano için durum farkı

Pano `STARS-YOL-PLANI-DURUM.md`, `codex/stars-savas-teknik-kabul1-gorev` dalında. Bu görev o dala yazmadı. Uygulanabilir fark:

| No | Panodaki durum | Önerilen | Gerekçe |
| ---: | --- | --- | --- |
| 20 | Koşullu | Koşullu | Doğal kalkan yatırımı görüldü; doğal muharebede kullanımı görülmedi |
| 40 | Koşullu | Koşullu | 16 tavanı kaldırıldı; 500 sistemde liman ve rota sınırı sürüyor |
| 43 | Koşullu | Teknik PASS | #133 sınır onarımı ve bu fazın dört N/R/R2 kaydı; özel kayıt tekrarı NOT RUN |
| 44 | Koşullu | Koşullu | H100 kapandı; WAN/LAN ve uzun oturum yok |
| 61, 76, 77, 78, 79, 80 | 61 Koşullu, ötekiler Açık | Teknik PASS | #133 kanıtı; `SB` 100/500 son kodla yeniden 5/0 |
| 63 | Açık | Teknik PASS | #133 borsa kampanyası, burada doğal materyal teslimi |
| 64 | Açık | Teknik PASS | Stok ve gelir kutusu iki ekranda dokunmayla |
| 69 | Açık | Teknik PASS | Bölüm 1 |
| 45 | Açık | Açık | Yalnız fiziksel cihaz |

Uygulanırsa sayım: **Teknik PASS 64, Koşullu 15, Açık 1** (toplam 80). Koşullu kalanlar: 20, 36, 40, 41, 44, 55–60, 65, 66, 68, 73. Teknik PASS, saha ya da kullanıcı kabulü değildir.

## 9. Çalıştırılmayanlar ve açık sorunlar

- NOT RUN: fiziksel Android, LAN/WAN, Render, uzun saha oturumu, özel gerçek kayıtlar, tam `run-all` (görev tam tarama istemiyor).
- NOT PROVEN: AI kalkanının doğal muharebede hasar emmesi; 500 sistemde yeni tavanın teslim artışı.
- Açık: #132'deki FQ100 zaman aşımının kökü.
- Açık: 500 sistemde en yüksek hızda ay dönümünde 2–3 saniyelik donma (tabanda da var).
- Kültür V3 öncesi teknik engel: **yok**.

## 10. Dosyalar

Yeni testler: `tests/saha_materyal_kabul2_{materyal,kalkan,tavan}_test.js`, `tests/browser-saha-materyal-kabul2-sp.cjs`, `MP8_SCEN=SM` (`MP8_SB500=1` → 500 sistem). Araçlar: `research/saha-materyal-kabul2/`. Ham kanıt: [`evidence/saha-materyal-kabul2/`](evidence/saha-materyal-kabul2/).

Main merge, Render dağıtımı, yayın ve ücretli işlem yapılmadı.

Sıradaki faz: **Kültür ve Medeniyet V3 çekirdeği**. Bu görevde kodlanmadı. Multiplayer sohbet askıda.
