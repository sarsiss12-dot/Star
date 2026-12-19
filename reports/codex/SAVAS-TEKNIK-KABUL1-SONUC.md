# SAVAŞ-TEKNİK-KABUL1 sonuç raporu

**Genel karar KISMEN.** Zorpol’daki yörünge kilidi #131 üzerinde yeniden üretildi ve adayda gerçek muharebe ateşi, kanonik fetih ve filo hareketiyle çözüldü. İki eski saha kaydının 30 ve 180 günlük devamı ile MP4/MP5 paket kabulü geçti. Ay ortası fetih sonrası Save8 ayrışması #131’de de gözlendi. CPU ölçümleri koşu sırasına duyarlı kaldı. Bu aday otomatik yayın kabulü almadı.

| Referans | Sabit kaynak |
| --- | --- |
| Görev belgesi | `1e61f130466c613f7a6c0687791fc94745124f40` |
| Oyunun başlangıcı #131, KF1 | `6cc20005ba331136e88b7c97cf4b627a345ccf29` |
| CPU karşılaştırması #128, K0 | `3233f275998ca511d0eff033b14af6f84d938d9f` |
| Eski MP okuyucuları #129 A0 ve #130 V2 | `82402ee56b86088526780f628d0a1ce9fd41041d`, `5c72679b7192f991544ebefdd902feaa2c23b11d` |
| Aday çalışma zamanı | `af0ccde373b21aceb1f19afae82c94afab079e13`, `96h10p58m2tk1 / MP.8.9b57m2tk1` |
| Geliştirme dalı | `codex/stars-savas-teknik-kabul1` · [Taslak PR #132](https://github.com/sarsiss12-dot/Star/pull/132) |
| Kayıt ve ağ | Save8 v8, MP4/MP5 okuyucu, MP5 yazıcı, protokol 1 |

Üç orijinal dosya yerel salt okunur girdi olarak kullanıldı. Boyutlar ve SHA-256 değerleri görev belgesiyle birebir eşleşti. 2229.06 yalnız E-ZORPOL tekrarına girdi. Ham dosyalar, tam özel dünya dökümleri ve oyuncu ekran görüntüleri depoya alınmadı. [Görev belgesi](https://github.com/sarsiss12-dot/Star/blob/1e61f130466c613f7a6c0687791fc94745124f40/SAVAS-TEKNIK-KABUL1.md)

## E-ZORPOL gerçek muharebe ve rota

| Aşama | #131 KF1 | Aday |
| --- | --- | --- |
| Başlangıç 7001,79479 | Sistem 84, sahip 3, koloni yok. Platform gücü 220. İki izlenen filo 63 ve 14 gemi, rota 13 ve 6 bacak, ikisi de hareketsiz. | Aynı Save8 girişi. |
| İlk gerçek oyun günü geçişi | Oyuncu tarafında 102 gemi, 92’si ateşe hazır. Savunucu gemi sayısı sıfır. Platform oyuncuya 13,95 gövde hasarı verdi. Sıradaki ortak harekât çifti 5–3 raporu devraldı. | Oyuncunun ilk turu 110 gerçek yapı gövdesini tüketti. Platform kanonik yapı listesinden çıktı, sistem sahibi 0 oldu. Oyuncu raporu sonuçlandı. |
| +1 gün | İki filo bekliyor. Sistem sahibi 3. | İki filonun bekleyen rotası normal hareket yoluyla başladı. |
| +5/+10/+30 gün | Her gün 0–3 ve 5–3 gerçek takası. Platform gücü 220, sahip 3, 47 filo muharebe bayraklı, oyuncu sistem panelinde kendi raporunu göremiyor. | Sahip 0, savaş alanı bayrakları temiz, iki filo rotasında. |
| Platformu çıkartan izole karşı deney | Muharebe bayrakları temizlendi ve rotalar başladı. Sahip 3 kaldı. | Aynı sonuç. Bu kol fetih kanıtı olarak kullanılmadı. |

KF1’de `applyDamage` boş gemi listesine gelen ateşi uygulamıyordu. `orbitDefenseAlive` ise yapı ayakta olduğu sürece katkıyı her tur yeniden veriyordu. Gerçek olayda iki büyük filo seçilen ilk muharebe çiftindeydi. Bu filoların kilidi bayat bayraktan kaynaklanmadı. Bağımsız üçüncü filonun seçilmeyen eşleşmede eski bayrakla beklemesi ayrıca kontrollü vakada üretildi.

Aday turda gemilerin karşılamadığı ateşi yörünge yapılarına uygular. Yapının gövde bütçesi mevcut muharebe gövde katkısı `güç × 0,5` üzerinden gelir. Savunma ayaktayken normal veya Nötroniyum platformu tam mevcut değerle karşılık verir. Bir yapı ancak aldığı hasar o bütçeyi tükettiğinde kalkar. Ateş payı mevcut koalisyon katsayısından gelir. Gemilere ve yapılara aynı hasar iki kez yazılmaz. Fetih ve yüzey işgali mevcut karar yollarını kullanır. Kontrol edilen kolonili örnekte platform gitti ve koloni sahibi yerinde kaldı. Koloni bulunmayan gerçek örnek normal `captureSystem` ile sonuçlandı.

Küçük kontrollü kuvvette üç tur sonunda 110 gövdeli normal platformun 76,90, 180 gövdeli Nötroniyum platformunun 146,90 gövdesi kaldı. Birikmiş hasar iki yüklemeden sonra korundu. Savunma aşınması gerçek savunma gücü tanımlı tesislerle sınırlı. Kontrol edilen tersane halkası, yanındaki platform yıkıldığında kanonik sahiplik devriyle yeni sahibine geçti. Normal ve Nötroniyum ilk tur savunma hasarı 14,31 ve 23,42 olarak yeniden ölçüldü. Eski testin tur **sonu** platform gücü varsayımı yeni davranıştan dolayı ilk koşuda başarısız oldu. Güncel test kurulu gücü tur **öncesinde**, darbe ve fiziksel yıkımı tur **sonrasında** ayrı doğruluyor. [KF1 tekrarları](evidence/savas-teknik-kabul1/E-zorpol-KF1.jsonl) · [Aday tekrarları](evidence/savas-teknik-kabul1/E-zorpol-aday.jsonl) · [Kontrollü muharebe ve yükleme](evidence/savas-teknik-kabul1/E-orbit-kontrollu.log) · [İlk başarısız assertion](evidence/savas-teknik-kabul1/E-F-ilk-assertion.log) · [Son hedefli koşu](evidence/savas-teknik-kabul1/E-F-hedefli.log)

### Görünürlük, gerçek zaman ve kayıt

Muharebe paneli son turda gemilere ve yapılara verilen hasarı ayrı gösterir. Kullanıcının çatışması başka koalisyon çiftinin raporuyla örtülmez. Çatışma kaydı henüz yokken mevcut filo kilidi için muharebe denetiminin beklendiği yazılır. İlgili misafir aynasında yalnız taraf olduğu muharebenin görünümü ve kendi görüşündeki yörünge sonucu taşınır. Tarafsız izleyiciye özel rapor gönderilmez. Geçersiz rotalara mevcut yeniden planlama ve bekleme kuralları uygulanır.

0,05 ve 0,25 adımlarında muharebe dizisi, rota sonucu ve son RNG eşitti. Bu iki farklı adım serisinin dünyanın tamamında bayt eşitliği beklenmedi. Her kol kendi aynı adımıyla karşılaştırıldı. 0,25 N/R/R2 kollarında 30 günlük son Save8 ve RNG birebir eşitti. Gerçek Zorpol’da dövüş ilk turda sonuçlandığı için sonradan yapılan yerel yüklemeler bitmiş muharebeyi kapsar. Aktif hasar ortasında eşitlik iki kontrollü platform vakasında ayrıca çalıştırıldı.

800×360 gerçek çift dokunmayla sistem paneli açıldı. #131’de hasar görünmedi ve iki filo durdu. Adayda panel önce hareketin muharebe denetiminde olduğunu gösterdi. Gerçek tarayıcı döngüsünde yaklaşık 1,6 saniyede oyun bir gün ilerledi, 110 yapı hasarı okundu ve iki filo harekete geçti. Dokunmatik panel açılışı Save8 ve RNG’yi değiştirmedi. [KF1 Chromium](evidence/savas-teknik-kabul1/E-Zorpol-Chromium-KF1.log) · [Aday Chromium](evidence/savas-teknik-kabul1/E-Zorpol-Chromium-aday.log)

Bildirimde geçen 5–10 dakika, orijinal hız, duraklama ve önceki emir dizisi tek kayıttan çıkarılamaz. Kayıt gerçek mekanik kilidi ve görünmeyen raporu yeniden üretmeye yeterliydi. Fiziksel Android gözlemi açık.

## A · CPU performansı

Chromium iş parçacığı CPU sayaçları, 120 çeyrek günlük adım ve 6 ay için ayrı alındı. Kökler sabit, ön planda tek ölçüm, çekirdek 1 ve kol başına eşit ısınma kullanıldı. Her çalıştırmada A/A örnekleri ve ABBA/BAAB blokları vardır. Tablodaki yön ilgili tarayıcı kökünün A → B sırasıdır. `final` etiketi, doğal kampanyadan önceki ara adayı gösterir. Ters koşulun yüzdesi aşağıdaki yorumda kontrol → aday olarak çevrilmiştir. p95, en yakın sıra kullanılarak her çalıştırmanın sekiz ölçümünden hesaplandı ve bu örnek sayısında maksimuma eşittir. Ayrı blokların yönleri ham özette yer alır. [Ortam](evidence/savas-teknik-kabul1/A-ortam.txt) · [Eşli sayısal özet](evidence/savas-teknik-kabul1/A-ozet.jsonl)

| Koşu yönü | Galaksi | Adım CPU medyan / p95 (ms) | Ay CPU medyan / p95 (ms) | Son Save8 / RNG |
| --- | --- | --- | --- | --- |
| [2240 → final](evidence/savas-teknik-kabul1/A-2240-final.jsonl) | 150/9 saha | 143.59 → 130.54 (-9.1%) / 181.77 → 174.25 | 1526.96 → 1445.09 (-5.4%) / 1746.36 → 1614.43 | farklı / eşit |
| [2263 → final](evidence/savas-teknik-kabul1/A-2263-final.jsonl) | 150/9 saha | 120.66 → 111.32 (-7.7%) / 172.43 → 167.25 | 1102.93 → 1172.27 (+6.3%) / 1229.31 → 1329.99 | farklı / eşit |
| [K0 → K0](evidence/savas-teknik-kabul1/A-K0-K0.jsonl) | 100/9 | 21.79 → 29.01 (+33.1%) / 32.50 → 68.30 | 89.63 → 93.43 (+4.2%) / 105.78 → 102.35 | eşit / eşit |
| [K0 → K0](evidence/savas-teknik-kabul1/A-K0-K0.jsonl) | 500/16 | 50.27 → 52.32 (+4.1%) / 63.66 → 72.46 | 235.90 → 239.60 (+1.6%) / 252.00 → 320.18 | eşit / eşit |
| [K0 → KF](evidence/savas-teknik-kabul1/A-K0-KF.jsonl) | 100/9 | 25.95 → 25.63 (-1.2%) / 35.22 → 27.75 | 98.26 → 116.14 (+18.2%) / 145.10 → 133.53 | eşit / eşit |
| [K0 → KF](evidence/savas-teknik-kabul1/A-K0-KF.jsonl) | 500/16 | 54.12 → 57.54 (+6.3%) / 60.17 → 79.20 | 238.52 → 277.61 (+16.4%) / 269.49 → 333.93 | eşit / eşit |
| [K0 → KF2](evidence/savas-teknik-kabul1/A-K0-KF2.jsonl) | 100/9 | 32.50 → 21.09 (-35.1%) / 34.22 → 29.90 | 110.18 → 100.56 (-8.7%) / 119.07 → 136.51 | eşit / eşit |
| [K0 → KF2](evidence/savas-teknik-kabul1/A-K0-KF2.jsonl) | 500/16 | 47.96 → 56.09 (+16.9%) / 75.40 → 69.38 | 256.90 → 267.72 (+4.2%) / 273.57 → 289.82 | eşit / eşit |
| [K0 → final](evidence/savas-teknik-kabul1/A-K0-final.jsonl) | 100/9 | 24.68 → 16.49 (-33.2%) / 37.53 → 27.55 | 118.95 → 103.14 (-13.3%) / 161.49 → 141.05 | eşit / eşit |
| [K0 → final](evidence/savas-teknik-kabul1/A-K0-final.jsonl) | 500/16 | 45.91 → 66.87 (+45.7%) / 72.97 → 81.30 | 223.86 → 249.04 (+11.3%) / 259.92 → 300.21 | eşit / eşit |
| [KF → K0 / ters sıra](evidence/savas-teknik-kabul1/A-KF-K0.jsonl) | 100/9 | 16.71 → 30.98 (+85.4%) / 20.43 → 37.06 | 84.76 → 107.50 (+26.8%) / 109.37 → 133.73 | eşit / eşit |
| [KF → K0 / ters sıra](evidence/savas-teknik-kabul1/A-KF-K0.jsonl) | 500/16 | 40.90 → 60.93 (+49.0%) / 49.78 → 102.03 | 225.14 → 261.60 (+16.2%) / 240.68 → 335.57 | eşit / eşit |
| [KF → KF](evidence/savas-teknik-kabul1/A-KF-KF.jsonl) | 100/9 | 16.42 → 20.68 (+25.9%) / 25.54 → 25.94 | 85.43 → 98.85 (+15.7%) / 104.87 → 122.14 | eşit / eşit |
| [KF → KF](evidence/savas-teknik-kabul1/A-KF-KF.jsonl) | 500/16 | 49.29 → 57.50 (+16.7%) / 58.87 → 72.95 | 240.78 → 263.44 (+9.4%) / 277.44 → 403.46 | eşit / eşit |
| [KF → final](evidence/savas-teknik-kabul1/A-KF-final.jsonl) | 100/9 | 15.51 → 23.88 (+54.0%) / 25.35 → 29.74 | 84.60 → 94.44 (+11.6%) / 109.04 → 136.26 | eşit / eşit |
| [KF → final](evidence/savas-teknik-kabul1/A-KF-final.jsonl) | 500/16 | 60.89 → 63.29 (+3.9%) / 63.93 → 71.94 | 319.25 → 341.70 (+7.0%) / 381.66 → 365.76 | eşit / eşit |
| [final → K0 / ters sıra](evidence/savas-teknik-kabul1/A-final-K0.jsonl) | 100/9 | 18.94 → 25.27 (+33.5%) / 24.62 → 30.29 | 84.55 → 99.66 (+17.9%) / 105.76 → 126.89 | eşit / eşit |
| [final → K0 / ters sıra](evidence/savas-teknik-kabul1/A-final-K0.jsonl) | 500/16 | 57.47 → 78.20 (+36.1%) / 65.49 → 169.61 | 262.91 → 342.36 (+30.2%) / 405.49 → 414.61 | eşit / eşit |
| [final → KF / ters sıra](evidence/savas-teknik-kabul1/A-final-KF.jsonl) | 100/9 | 24.31 → 27.94 (+14.9%) / 25.74 → 33.76 | 110.71 → 123.47 (+11.5%) / 149.22 → 138.03 | eşit / eşit |
| [final → KF / ters sıra](evidence/savas-teknik-kabul1/A-final-KF.jsonl) | 500/16 | 59.03 → 78.85 (+33.6%) / 70.20 → 88.01 | 270.18 → 301.56 (+11.6%) / 329.48 → 360.14 | eşit / eşit |

#128 → #131 karşılaştırmasında 500/16 aylık medyan farkı iki düz sırada +%16,4 ve +%4,2, ters sırada yaklaşık −%13,9. Aynı sürüm kontrollerinde 500/16 aylık p95 farkı K0’da +%27,1, KF1’de +%45,4 oldu. Son adayın doğrudan KF1 karşısındaki aylık farkı sırayla +%7,0 ve −%10,4. Bu koşullarda %5 kapısı kapanmadı. Tekrarlanabilir bir ürün gerilemesi de ayrıştırılamadı. Performans için ürün optimizasyonu yapılmadı. Gerçek kayıt koşulları simülasyon içeriği de değişebildiğinden sentetik CPU eşdeğerliğinden ayrı tutuldu.

## B · Save8, RNG ve ay ortası sınırları

Eski p36 MP host kaydı dahil A1–A12 12/12. 2240.08 ve 2263.02 kayıtlarında 30 ve 180 gün boyunca N/R/R2 dört eşlenmiş vakanın tamamında bayt ve RNG eşitliği. Yeni yörünge hasarı v8 içinde isteğe bağlı sistem alanı `simulation.systems[].od` olarak saklanır. Anahtar kurulu yapı kataloğunda ve hasar sonlu, sıfırdan büyük, gövde bütçesinin altında olmalıdır. Eski kayıt bu alan olmadan açılır. Eşleşmede olan tarafın raporunda iki isteğe bağlı `last` sayısal çifti vardır. Sistem sahipliği değişirse önceki sahibin yapısına ait kısmi hasar sıfırlanır. Koalisyonun o günkü çoklu gösterim verisi geçicidir. Eski malzemeli dünyalar korunur. [A1–A12 ve p36](evidence/savas-teknik-kabul1/B-final-A1-A12.log) · [30 gün](evidence/savas-teknik-kabul1/B-son-gercek-30.log) · [180 gün](evidence/savas-teknik-kabul1/B-final-gercek-180.log)

Garnizon giriş ve çıkışı, araştırma, koloni, karakol, fetih, savaş, ambargo ve ay geçişi ayrı motor işlemleriyle sınandı. Ay ortası kontrollü fetihte kesintisiz kol ile yeniden yüklenen kollar arasında iki sistemin hak iddiası ve erişimi ayrıştı. İlk Save8 değer farkı `emps[0].inc.min`, altı günlük iz sonundaki ilk fark `emps[0]._supAt`. RNG eşit kaldı ve takip eden ay adımından sonra sorgu eşitlendi. Aynı ayrışma sabit #131’de de var. Koloni, karakol ve sensör araştırmasında bir sistemin türetilmiş erişim yarıçapı ayrıştı, örneklenen sistem merkezlerinde hak ve giriş sonucu değişmedi. Ay ortası ekonomiyi veya sınır formülünü yeniden tanımlayacak genel bir düzeltme uygulanmadı. İzin/vasal/federasyon değişimlerinin bütün bileşimi ayrıca ölçülmedi. Madde 43 açık. [#131 mutasyon matrisi](evidence/savas-teknik-kabul1/B-sinir-KF1.jsonl) · [Aday mutasyon matrisi](evidence/savas-teknik-kabul1/B-sinir-aday.jsonl)

## C · Multiplayer ve paket yönleri

MP çekirdeği 14/14. Gerçek eski yazıcı paketleri, V2 damgalı MP4, damgasız MP4 ve MP5 adayda açıldı. Eski damgasız davetin uygulanması yeni onaya kadar kapalı kaldı, ödeme ve yeni cephe oluşmadı. #128/#129/#130 MP5’i `version` nedeniyle reddetti. KF1 kendi MP5’ini adaya devretti. KF1 yeni aday paketini `build` nedeniyle güvenli şekilde reddetti. MP5 → MP5 kayıt devamında bekleyen davet damgası ve RNG korundu. Bunlar paket kabulü ölçümleridir. Farklı sürümlerin gerçek karma oturumu ayrı kapıdır. [Paket matrisi](evidence/savas-teknik-kabul1/C-paket.log) · [Çekirdek regresyonu](evidence/savas-teknik-kabul1/C-core.log)

100/9 WF ve toplu fetih, roster, ödeme, gerçek yeni oda zinciri 8/8. Zorpol’un kontrollü benzerinde host ve taraf misafir kendi gerçek hasarını okudu. Tarafsız misafirde muharebe görünümü bulunmadı. İlk harita dokunma fikstürü zaman aşımına uğradı. Diğer Chromium tekrarları sürüyor. [WF 100](evidence/savas-teknik-kabul1/C-WF-100.log) · [İlk ZP](evidence/savas-teknik-kabul1/C-ZP-ilk-dokunma.log)

## D, E, F ve G · Hedefli ve doğal kanıtlar

İki gerçek kayıt da etki alanında 19 sahipsiz sistem gösterdi. 2263.02’de gemi, bedel ve yapı tamamlanmasıyla karakol gerçekten kuruldu. Sahiplik −1 → 0, tek bedel 160 maden ve 27 alaşım. İki gerçek kayıt 21/26 tersane yuvası gösterdi ve birer korvet 32 alaşımla gerçekten teslim edildi. 301/500/1000 gemi üretim sınaması ve 500 fetih hedefi sınırı geçti. 501, aynı hedefin tekrarı, yabancı hedef ve taşma reddedildi. Eski saha reddinin tam sistemi ve emir dizisi bulunmadığı için tarihsel sebep açık. [Karakol ve fetih sınırı](evidence/savas-teknik-kabul1/D-karakol.log) · [Gerçek tersane](evidence/savas-teknik-kabul1/D-iki-saha.log) · [Üretim ve takviye](evidence/savas-teknik-kabul1/D-tersane.log)

Rota ve ETA 100 ve 500 sistemde ayrı ayrı 16/16. Takviye rotası 12/12. İzin yönü, engelli bacak, geçerli alternatif ve rota kesintisi hedefli kapsamdadır. Borsa kapasitesi, hacmi ve ekonomi davranışı değişmedi. Önceki #120 yayın p95 maliyet atfı ayrı bir ölçümdür. Bu turda yeni yayın p95 A/A profili alınmadı. [100 rota ve ETA](evidence/savas-teknik-kabul1/D-rota-eta.log) · [500 rota ve ETA](evidence/savas-teknik-kabul1/D-rota-eta-500.log) · [Takviye](evidence/savas-teknik-kabul1/D-rotalar.log)

Muharebe ve politika hedefli paket 18/18. Son 120 günlük dört saha vakasıyla birlikte aynı komut 22/22. Güçlü filoların ilk gün tek turu, üç tohumda 0,05/0,25 örnekleri ve 160 birimlik legal takviyenin 1,95 günde varışı korundu. 2240.08’de senyör engelleri korundu. 2263.02’de iki hedefle gerçek 120 gün ilerledi, iki cephe de açık kaldı. Tanımlanamayan eski bir dakikalık olay bu veriden çıkarılamaz. Hiperkalkan eşit seri kontrollü deneyde 13.500 → 25.000 toplam kalkana ve pulsarda eşit gerçek hasara ulaştı. Gerçek 351 birim müttefik takviyesinin geniş matrisi açık. [Son birleşik savaş koşusu](evidence/savas-teknik-kabul1/E-F-final.log) · [İki gerçek kayıttan 120 gün](evidence/savas-teknik-kabul1/E-120.log)

Doğal 100/9 tohum 11, ay 180–192 pencere kontrolü adayda 12 ay boyunca aynı Save8 özeti ve RNG ile devam etti. İki kolda toplam 687 muharebe turu ve 47 koloni. Ara adayda ilk ayrışma gün 5401’de sistem 56’da meydana geldi. Koloni, yörünge yapısı ve savunucu filosu yokken teknolojiden gelen 80 sistem savunması eski motor tarafından geçerli sayılıyordu. Ara aday savunmayı sonlandırdı, kriz filosunun rotası açıldı ve ilk RNG farkı gün 5402’de çıktı. Altı ay içinde oyuncunun son kolonisi düştü. Son aday eski teknoloji savunmasını kullanıyor. Aynı başlangıçtaki günlük izde ilk 30 günde fark yok ve 12 aylık kampanya kontrolle eşit. [100/9 kontrolü](evidence/savas-teknik-kabul1/N-KF1-k100b-11-ay180.json) · [Olumsuz ara aday](evidence/savas-teknik-kabul1/N-aday-k100b-11-ay180.json) · [İlk ayrışma izi](evidence/savas-teknik-kabul1/N-ilk-fark-100-ara-aday.log) · [Son aday](evidence/savas-teknik-kabul1/N-son-k100b-11-ay180.json)

500/16 tohum 123 ay 240–252 kontrolü ve ara adayda 12 ay boyunca aylık Save8 özeti ile RNG eşit, 107 muharebe ve 268 koloni. Açıkça yörüngeden gelen savunma katkısı için ayrı altı aylık gözlem iki boyutta da sıfır yörünge turu gösterdi. Sayaçtaki 68 ve 5 pozitif sistem savunması turu, tek başına yörünge yapısı kanıtı sayılmadı. 500/16 gözlem sonunda AI filolarında 26 Hiperkalkan gemisi vardı. Bu gemilerin muharebeye katıldığı bir tur yoktu. İki pencerede savaş desteği değerlendirmesi 54 ve 108, doğal istek ve `balkanize` yoluyla yeni devlet sıfır. Bunlar bu pencerelerin gözlemleridir. [500/16 kontrolü](evidence/savas-teknik-kabul1/N-KF1-k500-123-ay240.json) · [500/16 ara aday](evidence/savas-teknik-kabul1/N-aday-k500-123-ay240.json) · [100/9 ayrıştırılmış gözlem](evidence/savas-teknik-kabul1/N-ayirici-k100b-11-ay180.log) · [500/16 ayrıştırılmış gözlem](evidence/savas-teknik-kabul1/N-ayirici-k500-123-ay240.log)

Son adayın 500/16 ay 240–246 penceresindeki altı aylık Save8 özeti ve RNG, #131’in aynı altı ayıyla eşit. Son durumda 257 koloni, 1.645 gemi ve iki süren savaş vardı. [500/16 son aday](evidence/savas-teknik-kabul1/N-son-k500-123-ay240.json)

İnşaat matrisinde katalogdaki 8 devlet sınıfı ve 19 gezegen türü, toplam 152 çift. Mevcut İnşaat kültürü kapısında yeni habitat reddedildi. Kilitli satırı gösterme tercihi, 340 mineral / 90 alaşım, gerçek ücretli yapı üretimi, kaynak ve slot engeli, yabancı oyuncu reddi ve mevcut yapının yıkım düğmesi gözlendi. Masaüstü ve mobil Chromium’da 5 yatay görünüm, ayrıca bir portre uyarısı geçti. İki gerçek kayıt olay görünürlüğü ve gerçek dokunmada ayrı ayrı 17/17. #131 ve adayda tarihsel kompakt inşaat 5/10, habitat A2 4/1. A2 eski +300 bekliyor, güncel motor +360. Bu testler olduğu gibi kaldı. [İnşaat matrisi](evidence/savas-teknik-kabul1/G-insaat-matrisi.jsonl) · [Beş yatay ekran ve portre](evidence/savas-teknik-kabul1/G-HUD-Chromium.log) · [2240.08 olayları](evidence/savas-teknik-kabul1/G-Event-2240.log) · [2263.02 olayları](evidence/savas-teknik-kabul1/G-Event-2263.log) · [Tarihsel kompakt inşaat](evidence/savas-teknik-kabul1/G-faz96h31_compact_construction_test.log) · [Tarihsel habitat](evidence/savas-teknik-kabul1/G-habitat_kultur_hazirlik0_a2_test.log)

## 16 maddelik kabul panosu

| Madde | Teknik durum | Gerekçe |
| --- | --- | --- |
| 41 CPU | KISMEN | 500/16 medyan ve p95 sıra etkisinden ayrışmadı. %5 kapısı açık. |
| 43 Save8 | KISMEN | Dört gerçek tekrar eşit. Ay ortası fetih ve bazı türetilmiş sınır değerleri açık. |
| 44 MP5 | KISMEN | Paket matrisi ve çekirdek geçti. Karma canlı istemci yönü için tüm tarayıcı matrisi kanıtlanmadı. |
| 73 Sahiplik | KISMEN | Gerçek karakol başarılı. Eski ret örneğinin tam komut dizisi bulunmuyor. |
| 57 Rota | KISMEN | Takviye, izin, alternatif ve Zorpol hareketi doğrulandı. Tüm diplomatik yüzeyler aynı koşuda kapsanmadı. |
| 58 Rota gerekçesi | KISMEN | Meşru rota bekleme ve açılma kanıtları var. Eski 2263 ret zinciri doğrulanamadı. |
| 36 Borsa ETA | KISMEN | 16/16 teknik rota doğrulaması. Yeni yayına özel p95 ölçümü eksik. |
| 59 Muharebe | KISMEN | Zorpol mekanik kilidi giderildi. Daha geniş çok taraflı ve doğal savaş matrisi sınırlı. |
| 60 Takviye | KISMEN | 160 birim hareketi, gerçek savaşlar ve MP kanıtı. Geniş 351 birim ve müttefik koşulları açık. |
| 61 Nötroniyum | KISMEN | 360/220 savunma, gerçek ateş, birikimli hasar ve Save8 çalışıyor. Doğal Nötroniyum kuşatması doğrulanmadı. |
| 68 Hiperkalkan | KISMEN | Kontrollü kalkan ve pulsar sonucu geçti. AI tedarik ve satın alma sıklığı kanıtlanmadı. |
| 20 Doğal savunma | KISMEN | Gerçek insan kaydında fiziksel platform savaşı ve fetih var. Doğal AI sonucu ayrı kanıtta. |
| 65 Savaş desteği siyaseti | KISMEN | Hedefli ret, karşı teklif, kabul ve bedel davranışı var. Doğal AI isteğinin çeşitliliği açık. |
| 66 Ayrılıkçılık | KISMEN | Hedefli yetki ve ilan kapıları korunuyor. Doğal isyan, savaş ve birleşme zinciri tamamlanmadı. |
| 55 İnşaat filtreleri | KISMEN | Motor ve UI sınıfları örneklendi. Bütün inşaat kombinasyonları yerel host ve misafirde koşulmadı. |
| 56 Habitat | KISMEN | Kültür kilidi, eski habitat koruması ve mevcut fiyat sözleşmesi kapsamında. Fiziksel cihaz ve tüm MP varyantları açık. |

Pano önerisi 54 teknik PASS, 17 koşullu ve 4 açık kalmasıdır. Bu fazın kontrollü düzeltmesi, açık genel kabul satırını tek başına kapatmaz. Karşılaştırılan tarihsel test sonuçları ve bu turdaki ilk başarısız denemeler korunmuştur.

## Tekrar üretim ve teslim sınırı

`tests/savas-teknik-kabul1-zorpol.cjs` ye yalnız yerel 2229.06 dosya yolu verilir. `tests/browser-savas-teknik-kabul1.cjs` aynı dosyayı 800×360 Chromium’da kullanır. KF1 için `STARS_ROOT` sabit checkout ve tarayıcıda `ZORPOL_CONTROL=1` kullanılır. `node tests/savas-teknik-kabul1-orbit.cjs` kontrollü platform, koalisyon ve Save8 vakalarını çalıştırır. `node tests/savas-teknik-kabul1-sinir.cjs` ay ortası mutasyonları için iki kökte aynı komutla çalışır.

`STARS_SAHA_MODE=technical STARS_REPLAY_DAYS=30/180 STARS_REAL_SAVES=<2240>:<2263> node tests/savas_saha_butunluk0_test.cjs devam` iki ayrı süreyle çalıştırılır. `STARS_SAHA_DAYS=120` ile `saha`, ayrıca `politika diplomasi muharebe filo` hedefleri kullanılır. `STARS_K0`, `STARS_A0`, `STARS_V2`, `STARS_KF1` yalnız sabit checkout yollarıdır. `STARS_PERF_PAIRED=1 STARS_PERF_CPU=1 STARS_PERF_FOREGROUND=1 node tests/browser-savas-saha-perf.cjs` eşli CPU aracı. `tests/savas-teknik-kabul1-perf-ozet.py` çıkışları özetler. Tarayıcı testlerinin Chromium profilleri ve özel görüntüler yerelde tutulur.

Tam Node taraması, fiziksel Android, gerçek WAN, fiziksel LAN ve canlı Render saha oynanışı **NOT RUN**. Cihazda aynı sistem için kaydetme öncesindeki hız, duraklama, iki filonun son emirleri ve panel geçişinin video zaman kodu en ayırt edici saha kanıtıdır. `python3 tools/verify-release.py` 19/19. ZIP, sürüm yayını, ücretli işlem, merge ve Render dağıtımı yapılmadı. [Manifest](evidence/savas-teknik-kabul1/son-manifest.log)
