# KÜLTÜR-V3-AĞAÇLAR-2 — seçim kilidi ve habitat kabulü

25 Aralık 2026 · Sonuç: **KISMEN**. İki ana yol sınırı ve kalıcı uzmanlaşma kilidi gerçek oyun motorunda, host'ta, misafirde ve kayıtta doğrulandı: PASS. Habitat sınırı düzeltildi: PASS. Yeni düğüm açılmadı: kalan 29 normal düğümün hepsi sizin onayınızı bekleyen listede.

| Kaynak | Değer |
| --- | --- |
| Taban | PR #136, `971a1e96`; görev belgesi `5a38eb68` |
| Tasarım | `codex/stars-kultur-medeniyet-v3-belge` @ `4c3bdc27` |
| Kodun ve kanıtın doğrulanan commit'i | `95be0d45` |
| Kimlik | `96h10p58m2sb1` / `MP.8.9b57m2sb1` / Save8 v8 / MP5 yazıcı, MP4+MP5 okuyucu / protokol 1 (değişmedi) |
| Dal | `codex/stars-kultur-v3-agaclar2` |

Kültür yeni oyunda varsayılan kapalı ve deneysel. ZIP, yayın ve canlı servis işlemi yok.

## 1. İki yol sınırı ve uzmanlaşma kilidi

### Kural

- Bir devlet en çok iki ana yol açar. Yol, giriş düğümü **satın alındığı anda** ayrılır; benimsemenin bitmesi beklenmez.
- Bir yolda ilk uzmanlaşma satın alındığı anda kardeş dallar kalıcı kapanır.
- Geri alma yok. Sentez üçüncü yol veya kardeş dal açmaz.

Satın alma, host, misafir ve kayıt doğrulaması artık aynı işlevi okuyor (`culturePickIssue`, `economy.js`). Önceden kural iki yerde ayrı yazılıydı.

### Bulunan ve düzeltilen hatalar

Satın alma kapısı PR #136'da da doğruydu; üçüncü yol ve kardeş dal alınamıyordu. Hatalar çevresindeydi:

| Hata | Eski davranış | Şimdi |
| --- | --- | --- |
| Benimseme sürerken elenen devlet | Ödenen seçim siliniyor, puan hesabı bozuluyor ve **kayıt bir daha yüklenmiyordu** | Seçim durur, kayıt yüklenir |
| Aynı yolda iki eşzamanlı benimseme içeren kayıt | Kabul ediliyordu | Reddedilir |
| İki zirvesi tamamlanmamış sentez içeren kayıt | Kabul ediliyordu | Reddedilir |
| Kilitli düğüm içeren kayıt | Kabul ediliyordu | Reddedilir |
| Ekranda kalıcı kapalı dal | Uygulanmamış düğümlerde yalnız "Hazır değil" yazıyordu; kapalı düğümde pasif bir satın alma düğmesi duruyordu | "🔒 Kalıcı kapalı" ve nedeni yazar; düğme yok |

Kilitli düğüm denetiminin bir sonucu var: ileride açılan düğümlerle yapılan kayıt bu sürümde açılmaz.

### Gerçek açık düğümlerle kanıt

Testler kilit listesine dokunmaz. Yalnız sentez vakası şema düzeyindedir, çünkü hiçbir sentez henüz açık değil.

| Vaka | Nasıl | Sonuç |
| --- | --- | --- |
| Üçüncü yol | 15 giriş çiftinin hepsi; ikinci giriş ödenir ödenmez, benimseme bitince ve yüklemeden sonra; öteki dört yolun 48 ya da 53 düğümü | PASS (2.310 ret) |
| Kardeş dal | Açık sekiz uzmanlaşma kökünün hepsi (EF0, AT0, AK0, BE0, BS0, IY0, IM0, SM0); aynı üç an | PASS |
| Aynı anda gelen emirler | Gün ilerlemeden iki emir; iki sıra da denendi. Biri kabul, öteki reddedildi | PASS |
| Bekleyen benimseme | Kaydet, yükle, 8 ay ilerlet; Save8 ve RNG birebir | PASS |
| Bozuk kayıt | 10 sahte seçim; hepsi reddedildi, açık dünya değişmedi | PASS |
| Sentez (şema düzeyi) | Alınmadan önce, sürerken ve bitince; 53 düğüm ve 10 kardeş düğüm kapalı kaldı | PASS |
| Doğal birikim | 100 sistem, hediye puansız: A0 7., I0 13., A1 22., AK0 34. ayda. 47. ayda 91 puan varken öteki yollar ve AT dalı kapalı | PASS |
| MP emirleri | Misafirin gerçek komutuyla 48 yol ve 10 kardeş ret; tekrar iletilen emir, eski sürüm, 9 bozuk biçim | PASS |
| MP paketi | Bekleyen seçim yeni host'ta aynı. Bütünlük özeti yeniden hesaplanmış üç sahte paket reddedildi | PASS |
| Misafir ekranı | Misafirin kendi dünyası her düğümde host ile aynı kararı ve nedeni veriyor | PASS |

Karşılaştırma için aynı testler PR #136 kodunda da koşuldu: motor 2/9, MP 1/4. Oradaki farklar yukarıdaki hatalar, habitat sınırı ve ret nedeninin sırası; eski kod da üçüncü yolu veya kardeş dalı satmadı.

Her retten sonra dünya kaydı, puan ve RNG karşılaştırıldı; hepsi aynı kaldı.

## 2. Habitat

| Madde | Durum |
| --- | --- |
| Bedel 340 mineral, 90 alaşım | PASS (değişmedi) |
| Başlangıç sınırı 5 | PASS |
| Ay hesabının sınırı 7'ye çıkarması | Düzeltildi; 60 ayda hep 5 |
| Ek enerji gideri | Yok (PASS) |
| Eski habitattaki 6–7 nüfus | Silinmez ve taşınmaz; yalnız büyüme durur (PASS) |
| Yaşam Dairesi (IY3) | Sınır 10 olur, bir yuva eklenir. Daire kaybedilince 10 nüfus kalır, büyüme durur (PASS) |
| Kültür kapalı dünya | Eski 7 aynen sürer; #134 ile bayt eşitliği bunu gerektiriyor |

**"7 → 10" çelişkisi.** Tasarımdaki IY3 metni taban 7'ye göre yazılmış; siz tabanı 5 yaptınız. Yeni bir denge değeri uydurmadım, tasarımın bitiş değeri 10'u korudum. Böylece dairenin katkısı 3'ten 5'e çıktı. Seçenekler: a) 5 → 10 (şimdiki). b) Katkıyı 3'te tutmak, 5 → 8. Önerim a: tasarımda yazılı tek bitiş değeri bu.

**Düzeltilmeyen bulgu.** Habitatın doğal nüfus artışı altındaki gezegenin yaşanabilirliğine bağlı. Gaz devi gibi yaşanmaz bir gezegende artış sıfır; nüfus 60 ayda 2'de kaldı. Eski kural böyle ve kültür kapalıyken de geçerli. Bu habitatları şu an yalnız Sentetik Montaj büyütüyor. Kural değişikliği sizin kararınız.

## 3. Düğüm matrisi

77 düğüm ve 15 sentez. Açık 35 düğümün etkileri [önceki raporda](KULTUR-V3-AGACLAR-SONUC.md).

| Yol | Açık | Karar bekleyen | Nihai (sonraki faz) |
| --- | --- | --- | --- |
| Ekonomi | E0, E1, EF0–EF3 | ET0–ET3 | ET4, EF4 |
| Askerî | A0, A1, AT0, AT2, AK0, AK3 | AT1, AT3, AK1, AK2 | AT4, AK4 |
| Bilim | B0, B1, BE0–BE2, BS0, BS2 | BB0–BB3, BE3, BS1, BS3 | BB4, BE4, BS4 |
| İnşaat | I0, I1, IY0–IY3, IM0–IM3 | — | IY4, IM4 |
| Diplomasi | D0 | D1, DA0–DA3, DH0–DH3 | DA4, DH4 |
| İstihbarat | S0, S1, SM0, SM1, SM3 | SH0–SH3, SM2 | SH4, SM4 |
| Toplam | **35** | **29** | **13** |

Karar bekleyen 29 düğümün hepsi görev belgesindeki "onaylanmadı" listesinde. Onay gerektirmeyen başka düğüm kalmadığı için hiçbirini açmadım. BE1 ve BE2 özel materyaller kapalıyken kilitli kalıyor.

## 4. Karar tablosu

"Tasarım" sütunu belgedeki değerlerin aynısıdır. M mineral, A alaşım, E enerji, ET etki, B bilim, AE Aether. D, galaksideki ortanca hiperhat uzunluğudur. "Yeni" yazan seçenek tasarımda yoktur, benim önerimdir.

### Boyutsal hareket (BB0–BB3)

| Düğüm | Tasarım |
| --- | --- |
| BB0 | Warp Drive 1.400 B + standart fizik II. Navigasyon Merkezi 310 M/100 A, 10 ay, 9 E/ay. Menzil 2 D, D başına 12 gün. Sefer enerjisi 30 + 6 × tonaj × mesafe/D. Yolda ve sonraki 12 günde dayanıklılık en çok −%20 |
| BB1 | İstasyon 360 M/110 A, 10 ay, 12 E/ay. Hedef ölçümü 15 gün, 45 E |
| BB2 | 2.200 B, menzil 3 D. 100 + 12 × tonaj × mesafe/D E ve 6 tonaj başına 1 AE. 30 gün hazırlık, 30 gün toparlanma, 180 gün bekleme, −%45 dayanıklılık |
| BB3 | 950 B. Menzil 2,5 D veya enerji −%15 |

- **Çelişki:** Oyunda bütün hareket hiperhat üzerinden. Tarama, abluka, ikmal ve AI savunması hat grafiğine bağlı. Hat dışı seyir hepsini etkiler. BB2'nin özel materyal kapalı bedeli de yazılı değil.
- **Seçenekler:** a) BB0 ve BB3'ü tasarım değerleriyle onaylamak, BB2'yi sonraya bırakmak. b) Dördünü birden onaylamak. c) Yalnız BB1 gözlemini ayrı açmak (yeni); BB0 önkoşul olduğu için BB0'ın etkisi yeniden yazılır.
- **Önerim:** a. Hareket motoru bir kez kurulur ve 100/500 sistemde ölçülür; ışınlanma ondan sonra gelir.

### Uzak silah ve drone (AK1, AK2, BS1, BS3)

| Düğüm | Tasarım |
| --- | --- |
| AK1 Yıldız Topu | 780 M/360 A, 16 ay, 36 E + 4 A/ay. 1 sıçrama, atış 65 E + 16 A |
| AK2 Ateş Rölesi | 400 M/140 A, 12 ay, 18 E/ay. 2 sıçrama, atış 95 E + 22 A |
| BS1 Drone Ana Gemisi | 460 A/260 M, 180 gün, 45 E + 6 A/ay. 2 sıçrama, 6 yük, dağıtım 40 E + 8 A, kayıp başına 6 M/4 A/5 E, sıçrama başına 10 gün |
| BS3 Sentetik Muhafız | 260 A/190 M, 135 gün, 24 E + 4 A/ay. 6 savunma yükü, önleme 6 E + 2 A |

- **Çelişki:** Muharebe yalnız aynı sistemdeki filolar arasında. Tasarım top için hazırlığı (15 gün), canlı görüş şartını ve ham hasarın savunma gücünün üçte birini aşmamasını veriyor; topun kendi hasar değerini vermiyor. Drone başına hasar ve Muhafızın önleme oranı da yok.
- **Seçenekler:** a) Hedef yalnız kendi veya izinli canlı sensörle görülüyorsa atış; top hasarı üst sınıra eşit; önce AK1. b) Aynı kural, dördü birlikte; drone hasarı ve önleme oranını siz verirsiniz. c) Top yalnız kendi sisteminde ateş eder (yeni).
- **Önerim:** a. En az belirsizlik topta. Drone ve Muhafız birbirine bağlı, birlikte tasarlanmalı.

### Diplomasi ve gizli bilgi (D1, DA0–DA3, DH0–DH3, SH0–SH3, SM2)

| Düğüm | Tasarım |
| --- | --- |
| D1 | Ortak Gündem, 12 ET, 30 gün |
| DA0 / DA1 | Arabulucu masası 30 ET, 60 gün / Güvence imzacı başına 30 ET, 6 ay |
| DA2 / DA3 | Konferans Salonu 360 M/115 A/10 E, taviz 50 ET, 90 gün, en çok dört aktör / Geçiş Taahhüdü 18 ET, 45 gün |
| DH0 / DH1 | Şartlı Ortaklık 25 ET, 60 gün / Yaptırım 40 ET, 90 gün |
| DH2 / DH3 | Ültimatom 55 ET, 120 gün / Karşı Teşvik 20 ET, 60 gün |
| SH0 | Sızma Gemisi 180 A/150 M, 105 gün, 17 E/ay; Sessiz Seyir 25 E ve ayda +8 E |
| SH1 / SH2 | Dinleme Rölesi 110 M/40 A, 45 gün, 6 E / Dizi 360 M/140 A, 12 ay, 15 E; darbe 65 E, 20 gün; bastırma 75 E |
| SH3 / SM2 | Sahte iz 45 E + 10 M, 30 gün / Sahte Bayrak Araştırması 65 ET, 90 gün |

- **Çelişki:** Oyunda filo ya görünür ya görünmez; gizlilik derecesi yok. Teklifler iki taraflı; üç imzalı teklif türü yok. Ültimatom, ambargo ve sahte bayrak zaten herkese açık; sahte bayrak bugün 140 ET, tasarımda 65 ET. Kültür bunları kilitlerse mevcut hak kaybolur.
- **Bilgi düzeyi önerisi:** açık sözleşmeyi herkes görür; yerel tehlikeyi o bölgede canlı görüşü olan görür; teyitli bilgiyi yalnız kanıtı toplayan görür ve isterse yayımlar.
- **Seçenekler:** a) Üç düzeyi onaylamak, sonra sırayla D1 → DA → DH; gizli filo katmanı (SH) ayrı faz. b) Üç düzeyi ve SH'yi birlikte onaylamak. c) Yalnız D1 ve mevcut iki taraflı teklifle çalışan DA3, DH0, DH3 (yeni); DA3 için DA0 da açılmalı.
- **Önerim:** a. SM2 için ayrıca karar gerekir: yeni araştırma 140 ET'lik mevcut eylemin yerine geçmemeli, yanına kanıt izi eklemeli.

### Diğer düğümler

| Konu | Tasarım | Çelişki / eksik | Seçenekler | Önerim |
| --- | --- | --- | --- | --- |
| Ticaret Temsilcisi ET0–ET3 | ET0 gemi 120 M/75 A, 90 gün, 3 E/ay, teklif 25 ET. ET1 ofis 200 M, 8 E/ay, 12 ay, devlet başına iki. ET2 fuar 60 E/30 tüketim malı/20 ET, 60 gün. ET3 teminat 30 ET, 6 ay | Kiranın süresi ve faydası, teminatın ödeme payı yazılı değil. Mevcut 360 günlük Transit İzni kiraya çok yakın | a) Kira 360 gün sürer ve yalnız o limana bir ek sözleşme hakkı verir (yeni). b) Kira Transit İzninin yerine geçer (yeni). c) Kapalı kalsın | a: mevcut hak azalmaz, etki ölçülebilir |
| Kuşatma Gemisi AT1 | 170 A/170 M, 150 gün, 28 E + 4 A/ay. Yük 40 E/12 A | Yükün hasarı yok. Kalkan ve yörünge savunması SAVUNMA-BORSA-V1'de değişti (Nötronyum platformu 3.600) | a) Tek hedefe, kendi donanma ateşine eşit ek hasar (yeni). b) Kalkan toparlanmasını bir ay durdurur (yeni). c) Kapalı kalsın | a: tasarımın "donanma ateşi sınırlı" ifadesine en yakın; b, BE2 ile çakışır |
| Köprübaşı AT3 | 100 M/40 E, 10 E/ay, 90 gün | Ele geçirilen sistem zaten ikmal veriyor; düğümün etkisi kalmıyor | a) Düğümü kaldırmak (yeni). b) Depo, işgalden önce kuşatmada ikmal versin (yeni). c) Kapalı kalsın | b: oyuncuya gerçek seçim verir; A1 yedek kargosundan farkı sabit yerde kalması |
| Egzotik Kalkan BE3 | 380 M/160 A, 9 ay, 14 E/ay. 45 E, 60 gün | Yavaşlatma ve hafifletme oranı yok. Oyundaki tek düşman alanı BE2'nin 20 günlük kalkan kipi | a) Yalnız hat yavaşlatma; oranı siz verirsiniz. b) Perde açıkken o sistemde BE2 alanı çalışmaz (yeni). c) BE4 ile birlikte sonraki faza | b: oran gerekmez, BE2'ye gerçek karşılık olur |
| Özel materyal kapalıyken BE1/BE2 | "Tamamlayıcı E/M/A" deniyor, miktar yok | — | a) Kilitli kalsın (şimdiki). b) Miktarı siz verirsiniz | a |

## 5. Geçici değerler (benim seçtiklerim)

Tasarımda yazılı değil; dengelemede onayınızı bekliyor.

| Öğe | Geçici değer |
| --- | --- |
| Sanayi Takas Merkezi / Modüler Döküm / Akümülatör inşaatı | 8 / 10 / 8 ay |
| Yedek Komuta Gemisi | 160 gövde, 50 kalkan, 2,4 hız, 2 tonaj |
| Deney Gemisi | 200 gövde, 60 kalkan, 2,2 hız, 4 tonaj |
| Nanobot Onarım Gemisi | 200 gövde, 60 kalkan, 2,4 hız, 3 tonaj |
| Yedek kargo | 80 birim; filo bakımı kadar azalır |
| Alan yükü hazırlığı | 30 gün |
| BE2 sensör kipi | Yapılmadı, yalnız kalkan kipi var |
| Yaşam Dairesi bitiş sınırı | 10 (2. bölüm) |

Sentetik nüfusun ayda 1,2 enerjisi önceki raporda benim değerim diye geçiyordu; tasarımda yazılı, düzeltildi.

## 6. Kabul

| Denetim | Kapsam | Sonuç |
| --- | --- | --- |
| Hedefli motor testi (yeni) | `kultur_v3_agaclar2_test.js` | PASS 11/0 |
| Hedefli MP testi (yeni) | `kultur_v3_agaclar2_mp_test.js` | PASS 5/0 |
| Önceki kültür paketleri | Ağaçlar 26/0, ağaçlar MP 5/0, çekirdek 16/0, çekirdek MP 7/0 | PASS |
| Kültür kapalı ≡ #134 | 100 sistem iki tohum 24 ay, 500 sistem 6 ay; Save8 ve RNG | PASS |
| N = R = R2 | 100 sistem 180 gün, 500 sistem 100 gün, süren kültür işleriyle | PASS |
| Gerçek Chromium, dokunma | 800×360 ve 844×390: yeni 8/0, ağaçlar 12/0, çekirdek 14/0 | PASS |
| Host + iki misafir, yerel | 100 sistem / 9 AI 8/0, 500 sistem / 16 AI 8/0; yeni kilit adımı `KV7` | PASS |
| Tam Node koşusu | 335 paket: 7.518 geçen, 104 kalan. Kalanların hepsi PR #136'daki eski FAIL'ler; yeni FAIL yok | PASS (yeni FAIL yok) |
| 500 sistem maliyeti, A/A | İki koşu, her biri 12 ay ölçümü: p95 #134'e göre +%3,4 ve −%0,3 (sınır +%5) | PASS, gürültülü ölçüm |
| Android, LAN/WAN, Render, özel gerçek kayıtlar (2240.08, 2263.02, 2229.06), uzun saha oturumu | Bu ortamda yok | NOT RUN |

`KV7` adımında iki misafir vardı. B iki yolu doluyken üçüncü yolu ve kardeş dalı ekranda kapalı gördü; doğrudan emirleri de reddedildi. C aynı anda iki giriş emri yolladı; biri kabul edildi ve yalnız 40 puan düştü.

### 500 sistem maliyeti

Geç oyun kaydı (gün 7.200), Node, aynı süreç, dönüşümlü sıra. "Kültür açık" kaydında 82 iş sürüyor.

| Ölçüm | #134 | #134 tekrar (A/A) | Kültür kapalı | Kültür açık |
| --- | ---: | ---: | ---: | ---: |
| 1. koşu, ay ortanca / p95 (ms) | 11.019 / 13.110 | 10.643 / 13.127 | 10.610 / 12.789 | 11.050 / 13.556 |
| 2. koşu, ay ortanca / p95 (ms) | 12.919 / 14.944 | 12.322 / 14.263 | 12.379 / 15.461 | 12.855 / 14.904 |
| 1. koşu, iki misafir aynası p95 (ms) | 47,2 | 48,8 | 46,3 | 48,2 |
| 2. koşu, iki misafir aynası p95 (ms) | 53,1 | 48,1 | 50,2 | 51,7 |

Aynı kodun kendisiyle farkı %4,6'ya kadar çıktı; daha küçük farklardan sonuç çıkarmadım. İlk koşuda kültür açık p95, kültür kapalıya göre +%6,0 idi, bu yüzden ölçümü tekrarladım; ikincide −%3,6. Kültür adımının kendisi ayda 28–29 ms, yani ayın yaklaşık %0,25'i. Kültür kapalıyken ay sonu kaydı #134 ile aynı. 500 sistemde ay dönümündeki 10 saniyeyi aşan eski hesap süresi sürüyor; bu fazdan gelmiyor.

## 7. Kalanlar

- 4. bölümdeki kararlar. Onaylanan düğümler sonraki fazda açılır.
- 13 nihai güç, 15 sentez, Leviathan, kültür AI'sı ve dengeleme. AI kültür puanı biriktiriyor ama seçim yapmıyor.
- Habitatın yaşanmaz gezegende büyümemesi (2. bölüm).

## 8. Dosyalar

- Motor `economy.js` (`culturePickIssue`, `cultureQuote`, `cultureTick`, `cultureEnvelopeIssue`, `cultureHabitatCap`), `main.js` (yalnız metin), arayüz `ui.js`.
- Testler: `tests/kultur_v3_agaclar2_test.js` (`KV3_ONLY=<regex>`), `tests/kultur_v3_agaclar2_mp_test.js`, `tests/browser-kultur-v3-agaclar2-sp.cjs`, `MP8_SCEN=KV` (`MP8_KV500=1`).
- Ham kanıt: [`evidence/kultur-v3-agaclar2/`](evidence/kultur-v3-agaclar2/).

Main merge, Render dağıtımı, yayın ve ücretli işlem yapılmadı.
