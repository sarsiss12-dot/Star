# KÜLTÜR-V3-KALİTE.4B · Şirket yükleme izni, gerçek konvoyla teslim, otomatik sevkiyat

Taslak PR: [#154](https://github.com/sarsiss12-dot/Star/pull/154). Taban [PR #153](https://github.com/sarsiss12-dot/Star/pull/153) `9d2488f4`, görev `48d841e5`. Kimlik değişmedi: 96h10p58m2sb1 / MP.8.9b57m2sb1, Save8 v8, protokol 1, MP5 yazıcı, MP4/5 okuyucu. Yayın, ZIP, birleştirme ve Render yok. Bitiş SHA'sı teslim mesajında.

**Karar: KISMEN.** Şirketin Minerali artık yatırımcının ana stoğuna gerçek konvoyla geliyor; donmuş depo da yasal izinle boşalıyor. Otomatik kabul tamam. Kârlılık kontrollü dünyada ölçüldü, doğal uzun oyunda ölçülmedi (AI şirket kurmuyor). Fiziksel telefon, LAN/WAN ve Render NOT RUN.

## 1. Oyuncu ne yapar

1. **Şirketler** ekranında (ya da sistem panelinde) kurulu tesisin kartında **Sevkiyat ayarla**'ya dokunur. Varış limanını, yolun kaç gün süreceğini ve hattın 30 günlük hacmini görür.
2. Yabancı sistemdeyse sahibinden **yükleme izni** ister: 5 / 10 / 20 Etki, 30 günde en çok 7 / 14 / 21 Mineral, 2 / 5 / 10 yıl. Ücret başvuruda ayrılır, imzada bir kez geçer; ret ya da geri çekmede döner.
3. İmzadan sonra **otomatik sevkiyat açıktır**. Depoda yaklaşık 15 Mineral birikince konvoy kendiliğinden çıkar, varınca ana stok bir kez artar. İsteyen kapatıp **Şimdi gönder** kullanır.
4. Birden çok tesis varsa kartlar kısalır; üstte toplam durum ve **Hepsinde otomatik aç / kapat** vardır.
5. Gönderilemeyen mal için neden yazılır: izin yok / bitti, sistem el değiştirdi, savaş, ambargo, hat baskın nedeniyle kapalı, açık rota yok, hat hacmi ya da izin miktarı dolu, konvoy sınırı.
6. Kapanan şirketin malı **Donmuş yerel depo** olarak kalır. Aynı ekrandan, o günkü sistem sahibinin izniyle taşınır; şirket yeniden açılmaz.

Yükleme izni yalnız o şirketin kendi Minerali ve o liman içindir; liman, geçiş ya da filo hakkı vermez. İmzalı bir liman iznin zaten varsa ve ev sahibinin aynı sistemde ticaret limanı çalışıyorsa ikinci başvuru istenmez.

Yeni saha seçerken ve izin formunda hattın süresi ya da engeli ("açık rota yok", "limanın yok") ücretten önce görünür.

Ekranlar: [izin formu](evidence/kultur-v3-kalite4b/ekran/800x360-izin-form.png) · [yolda](evidence/kultur-v3-kalite4b/ekran/800x360-yolda.png) · [haritada konvoy](evidence/kultur-v3-kalite4b/ekran/844x390-harita.png) · [ticaret ekranı](evidence/kultur-v3-kalite4b/ekran/844x390-ticaret.png) · [engel](evidence/kultur-v3-kalite4b/ekran/800x360-engel.png) · [çok tesis](evidence/kultur-v3-kalite4b/ekran/800x360-coklu.png) · [donmuş depo](evidence/kultur-v3-kalite4b/ekran/844x390-donmus.png) · [tasfiye](evidence/kultur-v3-kalite4b/ekran/740x320-tasfiye.png) · [misafirde yolda](evidence/kultur-v3-kalite4b/ekran/mp-kv17-yolda.png) · [ev sahibi misafirde başvuru](evidence/kultur-v3-kalite4b/ekran/mp-kv17-gelen.png).

## 2. Mal nasıl taşınır

Üç ayrı işlem vardır ve hiçbiri ana stoktan mal düşmez:

| İşlem | Depo | Rezerv | Yolda | Ana stok |
|---|---|---|---|---|
| Emir (elle ya da otomatik) | − | + | | |
| Yükleme, en erken bir gün sonra | | − | + | |
| Varış | | | − | + (bir kez) |
| Yüklemeden önce iptal ya da kapı kaybı | + | − | | |
| Konvoy yok olur / yağmalanır | | | − | kayıp olarak yazılır |

Her adımda `toplam = depo + rezerv + yolda + teslim + kayıp` tam sayıyla (1/6.000 Mineral) sağlanır; fiziksel depo (boşta + rezerv) 21'i aşmaz. [30 aylık ham muhasebe](evidence/kultur-v3-kalite4b/muhasebe.txt): iptal, altı teslim, bir konvoy kaybı, kapatma ve tasfiye.

- **Aynı konvoy motoru.** Hız, hazırlık süresi, 256 konvoy sınırı, hattın 30 günlük hacmi, abluka, baskın, savaş, üçüncü ülke transiti ve portal kuralları olağan ticaretle ortaktır. Şirket yükü bu hacmi olağan ticaretle paylaşır.
- **Yolda geri çağırma yok.** Hat kesilirse konvoy bekler ya da rota değiştirir; sonunda kaybolursa mal depoya dönmez.
- **Arama maliyeti.** Beklerken rota aranmaz; başarısız deneme 10 gün sonra yinelenir. 24 ayda 7 sefer için 14 rota araması yapıldı. Neden değişmedikçe yeni bildirim çıkmaz.
- **Yenileme hilesi yok.** İzin yenilenince dolmuş 30 günlük miktar sıfırlanmaz.
- **El değiştirme.** Yeni sahip eski izinle bağlı değildir; yeni imza gerekir. Kendi toprağında izin gerekmez, sahipsiz sistemde izin verecek devlet yoktur ve yükleme serbesttir.
- **Yok oluş.** Saha parçalanır ya da yatırımcı elenirse depo ve rezerv bir kez kayıp yazılır; yoldaki yük Commerce kuralıyla sonuçlanır.

## 3. Ekonomi

Gerçek ay motoru ve gerçek konvoyla, şirketli ve şirketsiz iki eş dünya. Değer = ana stok farkının Borsa taban fiyatıyla Enerji karşılığı (Mineral 1,4 · Alaşım 3,2 · Enerji 1); yani aynı Minerali taban fiyattan **satın almaya göre** kazanç ya da zarar. Parantez içi, Etki de 1,4 Enerji sayılırsa. Depodaki ve yoldaki mal nete girmez. Araç `research/kultur-v3-kalite4b/ekonomi.cjs`, [ham](evidence/kultur-v3-kalite4b/ekonomi.json) · [özet](evidence/kultur-v3-kalite4b/ekonomi-ozet.txt).

**Seçim.** #153'ün 220 Mineral / 40 Alaşım bedeliyle 5 yıllık anlaşma, tam sevkiyatla bile zarardaydı. Yalnız şirket inşaatının bedeli değişti; üretim, bakım, depo, pay ve ücretler aynı kaldı.

| İnşaat bedeli (olağan istasyona göre) | %20 pay, kısa rota, 60 ay | %30 pay, kısa rota, 60 ay |
|---|---|---|
| %100 (#153) | −128,5 (−163,5) | −171,5 (−206,5) |
| %70 | −0,5 (−35,5) | −43,5 (−78,5) |
| **%60, seçildi** | **+41,7 (+6,7)** | −1,3 (−36,3) |
| %50 | +80,7 (+45,7) | +37,7 (+2,7) |

%60, güvenli kısa rotada Etki de sayıldığında artıya geçen en küçük değişikliktir. Yeni inşaatlar 127–132 Mineral / 23–24 Alaşım öder; başlamış iş ve imzalı izin kayıtlı şartıyla sürer.

| Durum (%60 bedel) | 12 ay | 24 ay | 60 ay | 120 ay | 60. ayda teslim / kayıp / sefer |
|---|---|---|---|---|---|
| Yerli olağan istasyon | −382,4 | −264,8 | +88 | +676 | doğrudan stok |
| %20, kısa rota (17 gün) | −238,7 | −168,6 | +41,7 (+6,7) | +392,1 (+357,1) | 284,9 / 0 / 17 |
| %20, uzun rota (62 gün) | −261,1 | −192,1 | +18,1 (−16,9) | +368,6 (+333,6) | 268,1 / 0 / 17 |
| %30, kısa rota | −234,6 | −176,3 | −1,3 (−36,3) | – | 254,2 / 0 / 13 |
| %30, uzun rota | −261,1 | −203,7 | −28,8 (−63,8) | – | 234,6 / 0 / 13 |
| Pahalı izin: 60 + 20 Etki, 7 / 30 gün | −231,7 | −167,5 | +44,7 (−67,3) | – | 287 / 0 / 41 |
| 12 ay savaş | −238,7 | −238,7 | −28,4 (−63,4) | – | 217,7 / 0 / 13 |
| Her 4. konvoy yok olur, uzun rota | −261,1 | −215,6 | −75,9 (−110,9) | – | 200,9 / 67,2 / 17 |
| Sevkiyat kurulmaz, depo dolu kalır | −258,9 | −258,9 | −258,9 (−286,9) | – | 0 / 0 / 0 |
| 5 yıllık izin, sonra donmuş depo tasfiyesi | −238,7 | −168,6 | +41,7 (+6,7) | +57,2 (+22,2) | 284,9 / 0 / 17 |

- **Güvenli ve ucuz 5 yıllık anlaşma az farkla kazandırır; kazanç garanti değildir.** Savaş, konvoy kaybı ya da %30 pay onu zarara çevirir.
- **Kendi toprağında uygun saha varsa olağan istasyon hâlâ iyidir** (60 ayda +88'e karşı +41,7).
- **Ev sahibi** 60 ayda %20 payla yaklaşık 74, %30'la 111 Mineral ve izin ücretlerini alır; bedel ödemez.
- **İthalatla fark:** sıfır noktası, malı taban fiyattan almaktır. Borsa'nın alıcı fiyatı tabanın üstündeyse şirket daha erken kazandırır.

**AI ev sahibi** artık payı depo dolumuna göre değil, yatırımcının gerçekten taşıyabileceği hatta göre değerler. Limanı erişilen yatırımcıya 20 / 40 / 60 Etki tekliflerinin neredeyse hepsi açılır (ilişki +20 iken son uygun sahada 10 yıl, %20 için 40 ve üstü). Limanı olmayan yatırımcıda #153'ün ihtiyatlı kabulü sürer. Yükleme izninde 5 Etki donmuş depo için reddedilir; geçmiş ihlal kaydı olan bir AI 10 Etki'yi de reddedip 20'yi kabul etti. [Kabul tablosu](evidence/kultur-v3-kalite4b/ai-kabul.txt). AI kendiliğinden şirket kurmaz (faz 11).

## 4. Geçici sayılar

| Değer | Gerekçe |
|---|---|
| İnşaat bedeli olağan istasyonun %60'ı | §3 |
| İzin ücreti 5 / 10 / 20 Etki | Kuruluş izninin (20 / 40 / 60) dörtte biri ile üçte biri; toplam lojistik gideri ana yatırımın altında kalsın |
| 7 / 14 / 21 Mineral, 30 günde | Bir aylık brüt üretim, iki katı ve tam depo |
| 2 / 5 / 10 yıl | Kuruluş izninin süreleri ve kısa bir tasfiye seçeneği |
| Yeniden deneme 10 gün, yenileme son 180 gün | Günlük rota aramasını önler; mevcut şirket izni penceresiyle aynı |
| AI yükleme değerlemesi: risk %15, donmuş depo %35, erişilen hatta beklenen çalışma %75 | İhtiyatlı kestirim; doğal oyunla ayarlanmadı |

## 5. Kayıt ve çok oyunculu

- Yeni veri yalnız sevkiyat kullanılınca doğar (`w.sv`, `w.k='maden4b'`, konvoyda `firma:[şirket, sevk]`). #153'ün stoklu kaydı yüklenir ve sevkiyata başlayabilir.
- **Sevkiyat yapmış kayıt #153'te açılmaz** (sessiz mal kaybı yerine açık ret). Geri dönmek için sevkiyattan önceki kayıt kullanılmalı.
- Yükleme, konvoy listesiyle şirket kaydını birbirine karşı denetler: yinelenen sevk numarası, sahipsiz şirket konvoyu ya da farklı miktar reddedilir.
- Yeni MP komutu yok; bütün emirler var olan `cultureOp` yolundan geçer ve host doğrular. Misafir simülasyon ve rota araması yürütmez.
- Yatırımcı kendi deposunu, konvoyunu, makbuzunu ve bekleme nedenini görür. Ev sahibi yalnız imzaladığı yükleme iznini (miktar, ücret, bitiş) görür; depo, konvoy ve varış gitmez. Üçüncü oyuncuya hiçbiri gitmez.

## 6. Doğrulama

| Koşu | Durum | Sonuç |
|---|---|---|
| Sevkiyat motoru `kultur_v3_kalite4b_test.js` | PASS | 20/0. İzin, rezerv, yükleme, varış, iptal, kısmi yük, ortak kapasite, yükleme anı engelleri, yağma, 180 gün bekleme, portal, yenileme, fetih, donmuş depo, yıkım, elenme, 48 ay, dört durumda kayıt, #153 okuyucusu, AI, defter, imza kapsamı, baskın taraması. [Günlük](evidence/kultur-v3-kalite4b/node/kultur_v3_kalite4b_test.txt) |
| MP çekirdeği `_mp_test.js` | PASS | 6/0. Yetki, sahte miktar / şirket / liman, bayat ve yinelenen emir, gizlilik, ayna farkı, yük yoldayken yeni host, donmuş depo |
| 4A ve şirket paketleri | PASS | 13/0, 16/0, 7/0 (kendi kontrol kökleriyle) |
| Tam Node | PASS, eski FAIL'ler aynı | 365 paket, **7.804 PASS, 104 eski FAIL**; #153 363 / 7.778 / 104. Fark yalnız iki yeni paket (20 + 6). [Karşılaştırma](evidence/kultur-v3-kalite4b/node/karsilastirma-153.txt) |
| Save8 + RNG, #153 ile | PASS | Kültür kapalı ve özelliği kullanmayan yedi dünya, 100 ve 500 sistem: 25/25, 9/9, 25/25, 9/9, 37/37, 25/25, 7/7 aylık nokta bayt eşit. [Kanıt](evidence/kultur-v3-kalite4b/esitlik/) |
| Sevkiyat ekranı, Chromium | PASS | 15/0; 800×360, 844×390, 740×320 gerçek dokunma: izin, gönderme, iptal, haritada izleme, varış, otomatik turlar, engel, çok tesis, donmuş depo tasfiyesi |
| Yerel relay, host + iki misafir (KV17) | PASS | Misafir ister, öbürü reddeder sonra imzalar; yük yoldayken yeni oda; misafir kopukken varış tek; otomatik ikinci tur; hat engeli; yeni sahibin izniyle tasfiye; altı yetkisiz / uydurma emir iz bırakmaz |
| Chromium / MP regresyonu (26 koşu, sıralı) | PASS, eski FAIL'ler aynı | Eski: `95e2` 15, `mp72` 1, `mp73` 3 (adları aynı). Koşu son kodla baştan yapıldı. İlk turda `rival-blocs0` 2 ve `UA-A2 · B aet` 1 FAIL verdi: kökleri aşağıda. Kültür MP paketinin tamamı 16/0; #150, 2A, 2B, şirket ekranları temiz. [Özet](evidence/kultur-v3-kalite4b/tarayici/OZET.txt) |
| Fiziksel Android, LAN / WAN, Render, özel oyuncu kayıtları | NOT RUN | |

**Bu fazda bulunup düzeltilenler (ilk FAIL'ler gizlenmedi):**

- Ucuzlayan şirket inşaatı başlarken ortak inşaat motoru hâlâ olağan istasyonun tam bedelini arıyordu; bedeli yeten oyuncunun işi bekliyordu. Şirket ekranı testinin Ş4 adımı FAIL vererek gösterdi; bedel artık tek yerden okunur (`RemoteConstruction.cost`).
- Şirketler ekranını açmak Save8'e yazılan bir motor önbelleğini ısıtıyordu; ekran artık dünyaya iz bırakmaz.
- İzin yenilemesi 30 günlük miktarı sıfırlıyordu.
- Oyuncu otomatik sevkiyatı kapatmışken izin formu "kendiliğinden başlar" diyordu.
- Hız ölçümü, konvoyların defteri gereksiz çalıştırdığını gösterdi (§7).
- Yeni Chromium testinin donmuş depo adımı dört kez, MP Node testinin üç adımı bir kez test beklentisi / seçici yüzünden FAIL verdi; bunlarda motor doğru davranıyordu.

Tam Node ilk koşuda iki yeni FAIL verdi, ikisi de test beklentisiydi: şirket kartının değişen metni (Ş10) ve yeni sözleşme türünden yazma kapsamı kanıtı isteyen 2A listesi (T4b). Kanıt Y19 olarak eklendi, hız düzeltmesinden sonra tam Node baştan koşuldu; tablodaki toplam odur.

**Regresyonda çıkan üç FAIL'in kökü testteydi; ikisi de #153 kökünde de yineleniyor, test düzeltildi:**

| Test | İlk durum | Kök | Sonra |
|---|---|---|---|
| `browser-rival-blocs0`, kurucu seçme ve ona bağlı davet adımı | Bu dal 4/4, #153 kökü 3/3 koşuda FAIL | Yeni oyundan 420 ms sonra açılan DANIŞMAN penceresi testin dokunduğu düğmeyi örtüyor | 9/0 temiz; pencerenin açılması bekleniyor |
| `MP8_SCEN=UA`, UA-A2 "B aet" | Aralıklı: bu dal 6/9, #153 kökü 2/8 koşuda FAIL | Test aynanın geldiğini ve günü denetliyordu; duraklatılmış oyunda gün değişmediği için misafir dünyası kurulmadan bakıyordu | 6/6 ve tam koşuda 14/0 temiz; koşul açıkça bekleniyor, süre sınırı büyütülmedi |

Eski testlerde üç beklenti özelliğe göre değişti: 2A kapsam listesine yeni tür eklendi; "Depoda bekliyor" metni yerine yeni sevkiyat satırı aranıyor; düşük izin ücretinin reddi artık limansız yatırımcıyla sınanıyor, limanlısı için kabul de sınanıyor.

## 7. Maliyet

Aynı süreçte #153 / #153 / 4B, sırası her turda dönen kollar; her örnek aynı kayıttan başlar, bir ay ısınır. "Eşli fark" aynı turdaki iki #153 kolunun ortalamasına göredir; "p95" sütunu iki kolun p95 ortalamasına göredir. "Şirket" sayısı motora doğrudan yazılan sentetik tesistir; 4B kolunda hepsinin izni ve otomatik sevkiyatı açıktır, mal gerçek konvoyla yürür. Yük sütunu: ay sonunda yoldaki şirket konvoyu · ölçülen aylarda çıkan sefer · rota araması. Araç `research/kultur-v3-kalite4b/perf.cjs`, [ham veri](evidence/kultur-v3-kalite4b/perf/).

**100 sistem** (kol başına 36 ay, 2.124 günlük adım)

| Kol | Yolda konvoy · sefer · rota araması | Ay ortanca / p95 / en uzun (ms) | Ay: eşli · p95 | Günlük adım ortanca / p95 / en uzun (ms) | Adım: eşli · p95 | Ayna p95 (ms) | Kayıt | Misafir aynası |
|---|---|---|---|---|---|---|---|---|
| #153, 0 şirket | 0 · 0 · 140 | 1381 / 1918 / 1974 | +%1,2 · +%4 | 4,64 / 18,45 / 223 | +%1,7 · %0 | 11,8 | %0 | %0 |
| #153 tekrar, 0 şirket | 0 · 0 · 140 | 1131 / 1845 / 1862 | −%1,8 · %0 | 4,44 / 17,99 / 229 | −%1,7 · −%2,5 | 10,7 | %0 | %0 |
| 4B, 0 şirket | 0 · 0 · 140 | 1138 / 1652 / 1710 | −%6,8 · −%10,5 | 4,41 / 10,49 / 198 | −%14,5 · −%43,1 | 9,7 | %0 | %0 |
| #153, 200 şirket | 0 · 0 · 140 | 1177 / 1635 / 1639 | +%2,7 · −%11,4 | 4,95 / 17,68 / 218 | +%3,9 · −%4,2 | 11,3 | +%6,5 | +%6,2 |
| 4B, 20 şirket | 10 · 12 · 200 | 1044 / 1595 / 1625 | −%6,9 · −%13,6 | 4,52 / 10,52 / 205 | −%14,3 · −%43 | 9,1 | +%1,1 | +%1,5 |
| 4B, 100 şirket | 49 · 65 · 367 | 1094 / 1625 / 1636 | +%0,2 · −%11,9 | 5,21 / 12,99 / 213 | +%0,6 · −%29,6 | 9,9 | +%5,6 | +%3,8 |
| 4B, 200 şirket | 89 · 121 · 613 | 1234 / 1780 / 1947 | +%6,5 · −%3,5 | 5,74 / 16,39 / 226 | +%15,5 · −%11,1 | 12,0 | +%10,5 | +%8,8 |

**500 sistem** (kol başına 30 ay, 1.770 günlük adım)

| Kol | Yolda konvoy · sefer · rota araması | Ay ortanca / p95 / en uzun (ms) | Ay: eşli · p95 | Günlük adım ortanca / p95 / en uzun (ms) | Adım: eşli · p95 | Ayna p95 (ms) | Kayıt | Misafir aynası |
|---|---|---|---|---|---|---|---|---|
| #153, 0 şirket | 0 · 0 · 796 | 13972 / 14917 / 16343 | −%1 · −%2,1 | 21,79 / 47,70 / 275 | −%1,5 · −%4,2 | 17,9 | %0 | %0 |
| #153 tekrar, 0 şirket | 0 · 0 · 796 | 14251 / 15366 / 15529 | +%1 · +%0,9 | 22,51 / 53,40 / 265 | +%1,5 · +%7,3 | 16,8 | %0 | %0 |
| 4B, 0 şirket | 0 · 0 · 796 | 14941 / 17416 / 17791 | +%3,2 · +%14,4 | 23,29 / 54,14 / 319 | +%2,5 · +%8,8 | 17,2 | %0 | %0 |
| #153, 192 şirket | 0 · 0 · 790 | 14051 / 14982 / 15570 | +%1,3 · −%1,6 | 22,63 / 50,67 / 249 | +%4,8 · +%1,8 | 16,0 | +%2,8 | +%2,3 |
| 4B, 19 şirket | 9 · 9 · 876 | 13827 / 14859 / 14957 | −%3,6 · −%2,4 | 21,93 / 50,41 / 240 | −%1,4 · +%1,3 | 16,2 | +%0,5 | +%0,1 |
| 4B, 192 şirket | 92 · 106 · 1390 | 14383 / 16672 / 17089 | +%3,3 · +%9,5 | 23,97 / 66,91 / 308 | +%16,7 · +%34,4 | 17,6 | +%4,9 | +%0,4 |

**500 sistem, yalnız şirketsiz kollar, iki ek koşu** (her biri kol başına 30 ay; ikincisinde iki kökün yeri değiştirildi)

| Koşu | 4B, #153'e göre: ay eşli | Ay p95 | Günlük adım eşli | Adım p95 | Ayna p95 |
|---|---|---|---|---|---|
| Aynı düzen | −%4,1 | +%2,1 | −%4,5 | −%6,9 | −%14,8 |
| Kökler yer değiştirdi | −%6,1 | −%3,6 | −%6,5 | −%0,7 | +%7,2 |

- **Olağan dünya hedefi tuttu** (p95 < +%5): 100 sistemde şirketsiz ay p95'i −%10,5, günlük adım p95'i −%43. 500 sistemin ilk ölçümü +%14,4 göstermişti; aynı kod ve bayt eşit dünya iki ek koşuda bunu yinelemedi (+%2,1 ve −%3,6). Aynı koşularda iki özdeş kontrol kolu da p95'te birbirinden %13'e kadar ayrıldı: 500 sistemde tek ölçümün gürültüsü bu kadardır.
- **İlk ölçümde bulunan gerçek darboğaz düzeltildi.** 100 sistemde 200 şirketle ay +%62,5, günlük adım p95'i altı katıydı. Neden rota araması değildi: ekonomi defteri, günlük baskın taramasında saldırı ihtimali olmayan her filo / konvoy çifti için bütün devletlerin stoğunu kopyalıyordu (iki ayda 44.628 kez). Koşul artık önce salt okunur `Commerce.raidable` ile sorulur; defter yalnız gerçek baskında çalışır. Konvoy adımı aynı dünyada 1.558 ms'den 146 ms'ye indi, şirketsiz dünyada da 300 ms'den 73 ms'ye. Yedi dünyada Save8 ve RNG yine bayt eşit; Y20 bunu kilitler.
- **Yoğun kol (yaklaşık 200 şirket):** ay +%6,5 (100 sistem) ve +%3,3 (500 sistem). 500 sistemde günlük adımın p95'i 67 ms, kontrolün %34 üstünde: sentetik tesislerin çoğu aynı günlerde yükler ve her yük kendi yolunu arar. Bu deneme en kötü durumdur; AI şirket kurmadığı için bugün doğal oyunda ulaşılmaz. Faz 11 (AI yatırımı) öncesinde yeniden bakılmalı.
- Her sefer iki kapı denetimi yapar (rezerv ve yükleme); bekleyen şirket 10 günde bir dener. 20 şirketli dünyada iki kayıtta da ay ve günlük adım p95 farkı +%5'in altındadır.
- İlk ölçüm aracında şirket numaraları çakışıyordu; araç düzeltildi, o koşu tablolara alınmadı.

## 8. Açık kalanlar

- Doğal uzun oyunda şirket kârlılığı: AI şirket kurmadığı için yalnız kontrollü dünya ölçüldü. 5 yıllık getiri küçük; faz 13'te genel dengeyle yeniden bakılmalı.
- Yatırımcı limansızsa şirket malı taşınamaz; bu saha seçiminde yazılır. Limansız devlete toplama noktası eklenmedi.
- Faz 5 Galaktik Banka başlamadı. Temerrüt, erken fesih, kamulaştırma tazminatı faz 6; AI şirket yatırımı faz 11.
- Önceden açık: Borsa gündemi, AI portal gemisi kaynak planlaması, kültür yeteneklerinin ekonomik verimliliği. Multiplayer sohbet askıda, sentezler en son.
- Fiziksel Android, LAN/WAN, Render ve özel oyuncu kayıtları NOT RUN.

## 9. Sonraki faza devir

| Kaynak | Not |
|---|---|
| `economy.js` "KALİTE.4B" bloğu | `cultureFirmRight` (hak), `cultureFirmGate` (tek yükleme kapısı), `cultureFirmReserve / Load / ConvoyEnd`, `cultureFirmShipTick` |
| `w.sv` | `t` liman, `oto`, `por`, `no` son sevk, `r` rezerv, `air`, `del`, `son` makbuz, `why/at` bekleme, `z` yükleme izni |
| `Commerce.firmDispatch / convoy / lineUsed` | Şirket konvoyu `contract:0`, `e===to`; konvoy tarayan yeni kod `v.firma`'yı ayırmalı |
| Banka için | Teminat olarak yalnız `prod.stock` sayılabilir; rezerv ve yoldaki mal ayrılmıştır |
