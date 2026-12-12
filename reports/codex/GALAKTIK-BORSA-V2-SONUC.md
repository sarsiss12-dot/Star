# STARS · Galaktik Borsa V2

**Karar KISMEN TAMAM.** Anlık borsa, aylık ödeme denetimi, normal yükün parçalanması ve yedi özel materyalin düzenli fiziksel sevkiyatı ürün dalında. Kayıt ve çok oyunculu sevkiyat kontrollü kabulde geçti. Performans ve kalan kabul maddeleri aşağıda. [Taslak PR #112](https://github.com/sarsiss12-dot/Star/pull/112)

## Kaynak ve kapsam

- Sabit görev `00a91c4606c34da026a320b0bc27b53cc1a32e3f`. K0 ve PR #111 başı `adb5ec612791997f6142db132a33ea3e97328263`. İlk ürün uygulaması `737d4b6ad9011d5f243b654cbea8a933d650cdc1`. Yükten sonraki AI düzeltmesi `23d8d8388f3c194fdb1d92964357da644f2228a8`. Save8 düzeltmesi `d8015a12f1fa16f9e288cf92a8f6d0cf1f282711`, tam Node taramasının ürün kodu `165769d80bd5487900462b297ae21d97462df016`. Son ürün kodu `df1f08f8a50f056a02e9a68a1c311a40b0720475` üç yardım metnini düzeltiyor. Teslim başı taslak PR'da kayıtlıdır. [Sabit görev](https://github.com/sarsiss12-dot/Star/blob/00a91c4606c34da026a320b0bc27b53cc1a32e3f/GALAKTIK-BORSA-V2.md)
- Dal `codex/stars-galaktik-borsa-v2`. PR hedefi `codex/stars-savas-diplomasi-federasyon0`. Aday kimliği 96h10p58m2 / MP.8.9b57m2, Save8 v8, MP paket 4, protokol 1.
- Çalışma zamanı `main.js`, `economy.js`, `ai.js`, `commerce.js`, `commerce-ui.js`, `diplomacy.js`, `ui.js`, `archive-ui.js` ve MP host/ayna/misafir adaptörleri. Manifest kapsamındaki 19 dosya doğrulandı. [Ham kanıt ve tekrarlama](evidence/galaktik-borsa-v2/) · [Devir](GALAKTIK-BORSA-V2-DEVIR.md)

## Ekonomik kararlar

Anlık işlem Konsey yasasıyla açılıyor. Ortak birim taban fiyatları enerji 1, mineral 1,4, alaşım 3,2, yiyecek 1,1 ve tüketim malı 2,2. Mevcut çarpan 0,35–3 aralığında. Satılan kaynakta üstel azalış, alınan kaynakta üstel artış uygulanıyor. Eğri üzerinden tahsil edilen bedel bölünmüş işlemlerin aynı anda daha ucuz oluşunu önlüyor. Alınan miktar yüzde birim aşağı yuvarlanıyor. Devlet 30 gün başına 1.800 taban değer ve işlem başına 1.000 tam birim kullanabiliyor. Yüksek hızlı işlem ücreti mevcut düzenlemeye 20 puan ekliyor. Normal oran %28, Piyasa Düzenlemesi ile %23. Fiziksel ilan eşleşmesinin bedeli 8 veya 3 Etki ve teslimi gecikmeli. Acil ticaret seçimi ve savaş enerji açığı üzerinde uzun dönem karşılaştırma kapısı aşağıda.

Aylık taahhüt denetimi ilk parti, mevcut net, vadesi gelen aynı mal çıkışları ve bir aylık iç tüketim tamponunu hesaba katıyor. Pozitif netin %90'ı kullanılabilir kabul ediliyor. Belirsiz ithalat garanti gelir sayılmıyor. Modeldeki stok ve net gerçek birer karar girdisi. Üretim ya da izin değişiminde sevk için yeniden doğrulanıyor. Eski geçerli sözleşmeler yüklemede düşürülmüyor. Raporlanan toplamlar sözleşme planı, teslimatlar fiziksel sonuç makbuzları.

Düzenli normal sevkiyat 100 birimlik konvoylara ayrılabiliyor. 150 birimin iki farklı kimliği ve makbuzu var. Parçalar ortak çıkış stokuna ve 30 günlük hat kapasitesine bağlı. Hat sınırı üstünde imza/çıkış için ayrı bir dönemlere yayma planı bulunmuyor. Yedi özel materyal yalnız fiziksel taşımada ve en çok 12 tam birim/sefer ile kullanılıyor. Kesirli artık stok aynen kalıyor. [Node aday çıktısı](evidence/galaktik-borsa-v2/node-aday.log)

## 35 ürün maddesi

| No | Durum | K0, aday ve kanıt |
|---:|---|---|
| 1 | PASS | K0 anlık işlemi reddediyor. Aday eski düğmeden tek Borsa yüzeyini, hızlı işlemi ve İlanlar girişini açıyor. Solo ve BV. |
| 2 | PASS | Tek beşli beyaz liste. Mal ve ödeme bağımsız, aynı mal ve soyut puan geçersiz. BV2 ve Node A. |
| 3 | PASS | Beş taban kur, iki yön, tek host formülü, fiyat geçmişinde isteğe bağlı yeni seriler. Node A ve BV1. |
| 4 | KISMEN | %28 ve %23 gerçek hesap, ilan ücreti 8/3. Farklı çağlarda birden çok komisyon adayının doğal karşılaştırması koşulmadı. |
| 5 | PASS | Çift/üçgen/bölünmüş işlem ve hacim sınırı. K0 hızlı işlemi reddeder. Node A. |
| 6 | PASS | Bedel, net, kur, ücret ve kalan miktar aynı kartta. Eski önizleme reddi ve yeni onay. Solo, BV1/2. |
| 7 | PASS | Sıfır/geçersiz/tamsayı dışı miktar, aynı mal, sahte aktör, eski istek ve stok/limit kontrolleri. Node A ve BV2. |
| 8 | KISMEN | BI fiziksel teklif, imza, çıkış, varış ve tek teslim. Anlık borsanın uzun savaş enerji zincirindeki doğal etkisi kısmen ölçülebiliyor. |
| 9 | KISMEN | Üç yatay dokunma boyutu ve PC PASS. Tüm açık form/odak/yeniden açma kombinasyonları çalıştırılmadı. |
| 10 | KISMEN | Kontrollü AI ihtiyaç, rezerv ve 90 gün bekleme PASS. Doğal kullanım ve ikame etkisi kampanya bölümünde. |
| 11 | KISMEN | K0 sentetik #37/#48 eşleşmesini ilk stokta reddeder. Aday Chromium 800×360 ekranında 78 eksiği gösterdi ve dokunma sonrası ilan açık kaldı. Özgün kayıt erişilebilir değildi. |
| 12 | PASS | Node B, 78 gerekli · 0 mevcut · 78 eksik. Borsa ayna yükümlülüğü yalnız kişiye ait. |
| 13 | PASS | İlk stok, 12 aylık açık, yeterli stokla negatif net ve aynı kaynak için mevcut sözleşmeler. Node B/D. |
| 14 | PASS | İlk imza sonraki açık yükümlülüğü engelliyor. Ret stok/ücret ayırmıyor. Node B ve P60. |
| 15 | KISMEN | Tahmini aylık çıkış, net ve ilk sevk özetleniyor. Misafir borsa önizlemesindeki yetkili ayrıntılı güzergâh ve ETA için tam kabul açık. |
| 16 | PASS | Gerçek dokunuşla teklif, karşı teklif, karşı taraf onayı ve son onay. BI. |
| 17 | KISMEN | Sıklık, süre ve planlanan toplam; ilan süresizliği ayrı. Bütün MP ve dar ekran kombinasyonları koşulmadı. |
| 18 | PASS | Aylık 20 ve satış 16 sabit tavanları kaldırıldı. Miktar ihraç payı, açık, hat ve fiyatla belirleniyor. |
| 19 | PASS | Kontrollü AI açığı 50/100/150. Gerçek ilan ve insan karşılığı sonrası 50/100/100+50 teslim. |
| 20 | KISMEN | İhtiyaçtan taahhütlü geliş düşülüyor, ihracat rezerv ve sevk denetiminden geçiyor. Tam doğal AI ekonomik kabul açık. |
| 21 | KISMEN | 50, 100 ve 150 birim AI–insan ve AI–AI kontrollü teslimatla karşılandı. Aynı AI–AI koşulunda K0 her seferde 20 birim teslim etti. Doğal 500/123 en büyük aylık ilan 15, imza 13; doğal büyük AI–AI eşleşme gösterilemedi. |
| 22 | KISMEN | Kapasite `volume`, gerçek terminal, istasyon ucu, 5 sıçrama ve kayıtlı stratejik uzun rota. Tüm istasyon/uzun rota matrisinin aday karşılaştırması eksik. |
| 23 | KISMEN | 150 için 100+50, tek tahsilat ve parça kaybı N/R/R2. Yerel MP’de imza, yeni oda ve tek teslimat da sınandı. Dönem kapasitesi üstünde ayrı dağıtım ve bütün rota kesintisi matrisi açık. |
| 24 | PASS | AI ve insan aynı nihai sevk ve imza kontrollerinde. P60 ve Node B. |
| 25 | KISMEN | Bekleyen canlı teklif yokken en az 60 gün sonra anlamsız açık ilan iptal edilebiliyor. Doğal revizyon/iptal oranı tam ölçülmedi. |
| 26 | KISMEN | Yedi özel ürün iki karşılıklı düzenli fiziksel yük ayağında çalışıyor ve Chromium formunda seçilebiliyor. 100 ve 500 sistemde MP karma sevkiyatı geçti. Uzun rota ve diğer ikame kombinasyonları açık. |
| 27 | PASS | Yedi anahtar, kesirli stok, kapalı ayar, aynı kaynağın yasaklanması ve 1–12 tam birim. Node D ve önceki Özel Materyaller paketleri. |
| 28 | KISMEN | Kontrollü AI 6 Nanomateryal çıkardı, aylık ilan açtı ve 3 birim teslim etti. Alıcı bunları Nanolif Döküm Hattı’nda harcadı. Doğal koşuda 6 Nulllit ilanı açıldı, hiçbiri imzalanmadı veya teslim edilmedi. |
| 29 | KISMEN | Savaş/ambargo/kapalı ayar retleri ve yoldaki yük kayıt devamı PASS. Bekleyen ikinci özel teklif ile üç yüklü konvoy, iki ölçekte aynı odaya dönüşte ve kayıttan yeni odada korundu. Birden çok alıcı ve proje stok yarışı matrisi açık. |
| 30 | PASS | Yedi mal anlık borsanın her mal ve ödeme yönünde reddedildi. Eski kargo, hediye ve harita kuralları seçilmiş testlerde. Node D, BV2, Özel Materyaller. |
| 31 | KISMEN | Solo 915×412 gerçek uzun dokunma ve 1280×720 klavye 15/15. Altı federasyon sekmesi, arşiv pusulası ve savaş izni dahil. Başkan seçimi açıklaması host ve iki misafirde de geçti. Ortak filo ve dış destek davetinin tam alt ekran matrisi açık. |
| 32 | KISMEN | 60 Etki yasa, 100 Etki anayasa, 150 Etki reform ve 50 Etki başkan seçimi engelleri. Ortak savaş ile aktif savaşa destek açıklamaları artık gerçek uygulama koşulunu gösteriyor. Tüm temsil ve savaş kilitleri için kabul açık. |
| 33 | KISMEN | Node B9 ve gerçek 100/9 relay BVP 2/0. B görüş dışındaki tanınan hedefi seçti, C aynı hedefi görmedi. Ambargo B’nin hedefini gerekçesiyle kaldırdı. Tüm hediye, harita ve özel yük bileşimleri açık. |
| 34 | KISMEN | Kişi/ilan/neden başına 30 günlük uyarı azaltımı. Node E ayrı kayıp, teslim ve nedenlerin korunmasını doğruladı. MP ve kayıt sonrası kapsam açık. |
| 35 | KISMEN | Borsa formunu koruyan DOM eşitleme, bekleyen kabulde taslağın korunması, açık ticaret formunda hedef listesini yerinde güncelleme. BS, solo ve canlı BVP. Ambargo açık formun hedefini kaldırırken miktar 33 kaldı. Tüm ekran ve klavye senaryoları eksik. |

## Teknik kabul

- **Hedefli Node** Son ürün hedefli V2 15 PASS, 0 FAIL. K0, bir önceki 14 senaryoluk negatif kontrol paketinde 2 PASS / 12 beklenen test farkı. Sentetik testte başlangıçta kurgu ekonomisi kapalı materyal defteriyle uyuşmadı. Fikstür stratejik ayarına uygun gerçek defterle tekrar açıldı. İlk çıktı kanıt dizininde. K0 beklenen özellik retleri ayrı kaydedildi. P59'da artık değişen hızlı borsa beklentisi kapalı borsa/yetkisiz aktör kontrolüne döndü. MP borsa görünümünde yalnız açıkken yayınlanan yeni iki sayaç test edildi. Önceki paketler P59 16/0, P60 20/0, süresiz ilan 8/0, Özel Materyaller V2 9/0, borsa MP liman 9/0, liman harita 13/0, ticaret acil 18/0, ambargo 11/0, filo 9/0, savaş federasyon 12/0, Save8 ilişki 4/0 ve MP6 K0 ile aday 8/0. Ambargo ve navlun fikstürleri 12 aylık sözleşmeyi karşılayan girdiyle kuruldu. Gerçek yük ve tahsilat beklentileri aynı. P59 tarihsel kapalı borsa beklentisi, yeni borsa kuralına uygun olarak ödeme, defter ve doktrin kontrolleriyle güncellendi.
- **Tam Node** K0 arşivi 289 paket, 7.133 PASS, 49 ham FAIL ve 19 NOT RUN. Bu 49 kayıttan 48’i tarihsel assertion, biri önceki filo çalıştırıcısının boş çıktı raporu. Adayın kesintisiz ham koşusu 290 paket, 7.154 PASS, 52 FAIL, 19 NOT RUN, sıfır zaman aşımı. K0’daki 48 assertion adı aynı. Ek dört başarısızlık, MP.6.4 paketindeki anlık işlemin kapalı kalması ve eski sayısal fiyat onayı beklentileriydi. Başlangıç sürümü eski testte 5/5. Güncel test kapalı borsa, kur yarışı, yetki, yetersiz bakiye, tekrar emir ve MP.4 kayıt devamını koruyarak doğrudan ve seçili çalıştırıcıda ayrı ayrı 5/5 geçti. Bu tekrarı işlenmemiş tam taramaya ekleyerek yeni bir ham toplam oluşturmadık. Tam tarama son yardım metni düzeltmesinden önceki ürün koduna ait. Son yardım yamasıyla borsa 15/15, savaş/federasyon 12/12, reform 68/68, diplomasi arayüzü 29/29, gelen kutusu 20/20 ve ilgili Chromium kontrolleri tekrar geçti. [Tam özet](evidence/galaktik-borsa-v2/node-tam-ozet.json) · [Ham paket günlükleri](evidence/galaktik-borsa-v2/node-tam-gunlukler.tar.gz) · [K0 farkı](evidence/galaktik-borsa-v2/node-k0-aday-fark.json) · [MP.6.4 eski beklenti](evidence/galaktik-borsa-v2/node-mp64-eski-beklenti.log) · [MP.6.4 seçili tekrar](evidence/galaktik-borsa-v2/node-mp64-runner-son.json)
- **Save8/RNG** Eski 42/42 yüklemede stok, RNG ve yetki bölümleri K0'la uyumlu. Hızlı işlem için yeniden yükleme kota/kur/tekrar denetimi, sevkteki karma normal/özel sözleşme için N/R/R2 kargo, stok, makbuz ve RNG aynı. Yeni isteğe bağlı kota ve sıra mevcut Save8 v8 içindeki oyuncu ve borsa nesnelerinde. Genel Save8 devam eşdeğerliği açık. [Eski 42](evidence/galaktik-borsa-v2/eski-42-son.json)
- **Chromium** 800×360, 844×390 ve 915×412 dokunma ile 1280×720 fare 4/4. Örnekte 100 tüketim malı için 111,01 mineral, tek stok düşümü, aynı RNG. Son karma yük BV kabulü 100/9 ve 500/16 için ayrı ayrı 7/0. BV5’te B’nin ağı kesildi. Aynı odaya döndüğünde bekleyen ikinci teklif ve üç yüklü konvoy eşitti. İkinci teklif Save8 üzerinden yeni odada da değişmedi. Misafirden gerçek teklif, host dokunuşuyla onay ve 100+50 mineral ile 2 Nulllit yükleme. Taraf olmayan misafir C’nin kabul emri reddedildi ve yükler C’nin aynasına gitmedi. Yeni odada üç konvoy ve stok aynıydı. Her yük bir kez teslim edildi. B’nin aynası host ile eşleşti. B ile C'nin borsa anlık kuru ve ayna revizyonu eşit. B'nin stokları değişirken host ve C stokları sabit. Yedi materyal mal ve ödeme olarak ağdan ret. BI 7/0, BS 6/0, LH 8/0, FQ 5/0 ve TR 6/0. TR gerçek normal kargo ile relay yeniden başlatma, yeni oda ve tek teslim PASS. [Solo](evidence/galaktik-borsa-v2/solo-son.log) · [100/9 BV](evidence/galaktik-borsa-v2/mp100-bekleyen.log) · [500/16 BV](evidence/galaktik-borsa-v2/mp500-bekleyen.log)
- **Saha** Özgün `stars-2235-09.sav.json`, fiziksel Android, gerçek WAN/LAN ve canlı Render NOT RUN. Yerel tarayıcı testleri üretim relay ve TLS vekiliyle yapıldı.

## Doğal ekonomi ve CPU

### Ekonomi

| Koşu | Borsa | K0 → aday |
|---|---|---|
| 100/9, 11 ve 99, ay 0–72 | İki dünyada kapalı | Her tohumda 72 devam ayı ve 73 RNG noktası eşit. |
| 500/16, 11, ay 0–3 | Kapalı | Üç devam ayı ve dört RNG noktası eşit. |
| 100/9, 11, ay 120–156 | Yapay açılış fikstürü | 55 → 55 ilan, 14 → 13 imza, 47 → 46 fiziksel teslim. Teslim yiyecek 40 → 20. Diğer teslim edilen miktarlar aynı. |
| 500/16, 123, ay 180–216 | P60 doğal açılış kaydından devam | 135 → 139 ilan, 22 → 24 imza, 284 → 298 fiziksel teslim. Teslim edilen enerji 1.527 → 1.663. Altı yağma, iki konvoy imhası her iki kolda. |

500/123 doğal devamında aylık ilan p50/p90/maksimum 6/11/13 → 6/10/15. Tek seferlik 46/72/90 → 55/72/90. Aylık imza iki kolda 6/11/13. İlk Save8 farkı 5460. günde adayda yeni mineral ve Nulllit ilanlarıyla birlikte görüldü. 5460–6300. günlerde AI 7 ve 8 toplam altı aylık Nulllit ilanı açtı. Bu ilanlardan imza veya teslim çıkmadı. 37 RNG noktasının 24’ü eşitti. İki açık kesitte de hızla takas edilen kaynak sıfır. Ay 216 toplam enerji stoku 1.538.311,69 → 1.542.577,57, neti 21.893,21 → 22.755,88. Bu kesitler acil alımın doğal savaş ekonomisindeki etkisini göstermedi. [Özet ve dağılımlar](evidence/galaktik-borsa-v2/ekonomi-ozet.json) · [Kampanya ham verisi](evidence/galaktik-borsa-v2/kampanya/)

Kontrollü AI–AI alışında alıcı ilanı açtı, satıcı gerçek rota hesabıyla teklif verdi ve alıcı son onayı verdi. 50, 100 ve 150 mineralin karşılığında 70, 140 ve 210 enerji ödendi. Adayda her iki yönde miktar, depo farkı ve benzersiz makbuzlar eşleşti. K0 üç ihtiyacın her birinde 20 mineral karşılığı 28 enerji teslim etti. Her iki kolda RNG bu karar ve sevk boyunca değişmedi. [K0 ham veri](evidence/galaktik-borsa-v2/iki-ai-k0.jsonl) · [Aday ham veri](evidence/galaktik-borsa-v2/iki-ai-aday.jsonl)

Sabit kurla (1,4 mineral, 1 enerji) 18/28/38 komisyon adayları 50 mineralde 56,85 / 49,94 / 43,03 enerji, 300 mineralde 325,53 / 286,84 / 247,88 ve 1.000 mineralde 962,24 / 853,44 / 742,46 hesapladı. %28 sınırlı bir acil takasa alan bırakıyor. %23 mevcut Piyasa Düzenlemesi farkını koruyor. 300 mineralin tek işleminde 286,84, otuz küçük işlemde 286,69 enerji alındı. 120 enerjiyle başlayan çift çevrim sonunda 61,79 enerji kaldı. Aday oranlar aynı kontrollü hesapla karşılaştırıldı. [Komisyon duyarlılığı](evidence/galaktik-borsa-v2/komisyon-karsilastirma.json)

### Performans

Chromium 155.0.8059.79, Node 24.22.1 ve Linux x86_64. Tam ay CPU, Chromium CDP ana iş parçacığı `TaskDuration`. ABBA ve A/A, aynı Save8. İlk koşular paylaşımlı CPU’da yapıldı. Son 100/120 tekrarında Chromium iş yükü çekirdek 2’ye sabitlendi. Tekrarın bir bölümü kampanya ile aynı zaman aralığına geldi.

| Fikstür ve sayaç | K0 → aday p95 ms | A/B p95 | A/A p95 |
|---|---:|---:|---:|
| 100, ay 120, yoğun ilan ilk ölçüm | 281,67 → 306,88 | +%8,95 | +%2,59 |
| 100, ay 120, yinelenen terminal araması sonrası | 320,69 → 421,76 | +%31,51 | −%14,32 |
| 100, ay 120, son ürün ve çekirdek sabit, kol başına 20 | 320,19 → 296,59 | −%7,37 | +%14,97 |
| 100, ay 120, son ürün, tek iş yükü, kol başına 24 | 252,77 → 253,22 | +%0,18 | +%10,79 |
| 500, ay 180, yoğun ilan | 3.040,59 → 2.945,25 | −%3,14 | +%1,32 |
| 500, ay 180, savaş kuyruğu | 2.519,11 → 2.546,19 | +%1,07 | +%0,91 |
| 500, 64 sentetik konvoy, yalnız taşıma tiki, Node CPU | 563,78 → 572,19 | +%1,49 | −%5,22 |

100/120 ölçümünde iki kolda da 518 rota ve üç son onay vardı. Son adayla 12 örnekli A/B p95 +%20,19, A/A −%7,23 ve A/B medyan −%0,63. Çekirdek sabit 20 örnekte A/B medyan yine −%0,63. Ayrı Node taraması bittikten sonra koşulan 24 örnekte A/B medyan −%1,78, p95 +%0,18 ve A/A p95 +%10,79. Her örnekte 518 rota ve üç son onay görüldü. Adayın 18 yükümlülük hesabı örnek başına ilk ölçümde 0,20 ms sürdü. P95 ham karşılaştırmaları yön değiştirdi ve A/A farkı %5 eşiğini aştı. Tekrarlanabilir %5 üstü gerileme gösterilemedi. 100 sistem p95 kabulü açık. 500 yoğun ilan örneğinde başlangıçta yolda konvoy yoktu ve 3.707 → 3.050 rota çağrısı oldu. 64 aktif konvoy ayrı bir sentetik yük. 64 konvoyun Save8/RNG kanıtı iki kolda aynı. Duvar saati karşılaştırması yüksek oynaklık gösterdi. Savaş kuyruğu örneğinde 2 yolda konvoy, 56 ticaret rotası, 15 yardım değerlendirmesi ve sıfır savaş desteği rota çözümü kaydedildi. Aktif destek rotası hesap maliyeti bu örnekte tetiklenmedi.

Açık borsa paneliyle Chromium kare aralığı p95 100 sistemde 116,6 → 150 ms, 500 sistemde 150 → 116,7 ms. Zorunlu tek panel güncellemesi p95 5,4 → 4,2 ve 8,7 → 35,1 ms. Yazılım çizimli ortamın yüksek kare aralıkları ve yönü değişen sonuçlar, mobil akıcılık kabulünü açık bırakıyor. [Ham CPU, işlem ve kare sonuçları](evidence/galaktik-borsa-v2/cpu/)

## Adayda düzeltilen sınır vakalar

- Düzenli özel yük ilk seferini tamamladıktan sonra AI aylık incelemesi standart kaynak bilançosunda olmayan materyalin `net` alanını okuyor ve `TypeError` veriyordu. Geçerli bilanço satırı kontrolü eklendi. Aynı sözleşme üretim ve stokla aktif kaldı. Kayıp denetimi hâlâ geçerli. Önceki aday 12/1, son hedefli aday 15/0. [Hata izi](evidence/galaktik-borsa-v2/node-stratejik-ai-oncesi.log) · [Aday](evidence/galaktik-borsa-v2/node-aday.log)
- Misafire açılan terminal listesi izleyiciye göre iletiliyor. D-1 fikstüründe liman B'nin görüşü dışında. B istihbaratla limanı biliyor, C'ye terminal kimliği gitmiyor. Ambargoda B'nin seçimi düşüyor ve neden beliriyor. Chromium'da açılmış formun seçili limanı silindiğinde boş hedefle işlem gönderilmedi. Gerçek relay BVP’de B, sensör dışında kalan ve istihbaratla tanınan limanı seçti. C aynı seçeneği almadı. Host ambargoyu yayımladığında B’nin açık formunda seçenek kaldırıldı, 33 birimlik girdi korundu ve ambargo nedeni gösterildi. İlk koşuların görüş, terminal ve formu kapatan test yardımcısı çıktıları arşivde. [100/9 BVP](evidence/galaktik-borsa-v2/liman-mp/bvp-son.log) · [Node B9](evidence/galaktik-borsa-v2/ticaret_saha_mp_borsa_test.js.log) · [Chromium](evidence/galaktik-borsa-v2/solo-son.log)

- İlk Chromium yeni oda denemesinde fiyat ve kota korunurken işlem sıra numarası yüklemede sıfırlandı. Kayıt okuyucusu geçerli sıra alanını ve yiyecek/tüketim malı fiyatlarını geri alacak şekilde düzeltildi. İki ölçeğin gerçek yeni oda testinde stok, fiyat, kota ve eski emrin reddi doğrulandı. [İlk başarısızlık](evidence/galaktik-borsa-v2/mp100-yeni-oda-ilk.log) · [100/9 tekrar](evidence/galaktik-borsa-v2/mp100-yeni-oda.log) · [500/16 tekrar](evidence/galaktik-borsa-v2/mp500-yeni-oda.log)
- AI ayrıntılı bilançosu stratejik çıkarım yerine yalnız standart `e.inc` akışını okuyordu. Altı birim gerçek Nanomateryal üretildiği hâlde aday yalnız bir tüketim malı ilanı açtı. AI aynı ayın kendi çıkarım defterini okuyunca aylık ilanı açtı ve üç gerçek teslimat tamamlandı. [Üretici öncesi](evidence/galaktik-borsa-v2/node-uretici-once.log) · [Son hedefli sonuç](evidence/galaktik-borsa-v2/node-aday.log)

- Başkan seçimi ve iki savaş önergesinin uzun basma açıklamasında üyeliğe özgü bir paragraf görünüyordu. Yalnız bu üç yardım metni ayrıldı. 915×412 dokunma ve 1280×720 klavye deneylerinde 15’er kontrolün her birinde federasyon durumu, kaynaklar, savaş kaydı ve RNG eşit kaldı. Host ve iki misafirde başkan seçimi uzun dokunma denetimi 2/0. İlk MP fikstüründe eksik sıfır fon, panel açılırken mevcut motor tarafından oluşturuldu. Tekrar, başlangıçta geçerli boş fonla yürütüldü. [İlk başkanlık hatası](evidence/galaktik-borsa-v2/federasyon-yardim/yanlis-baskan-once.log) · [Solo](evidence/galaktik-borsa-v2/federasyon-yardim/solo-son.log) · [MP](evidence/galaktik-borsa-v2/federasyon-yardim/mp-son.log)

## Açık kalanlar

| Durum | Kabul kalemi |
|---|---|
| KISMEN | 100 sistem tam ay CPU p95. Ölçümler yön değiştirdi ve son A/A farkı %5’i aştı. 500 sistem savaş ölçümünde aktif destek rotası oluşmadı. |
| KISMEN | Doğal uzun savaşta enerji açığı sırasında hızlı borsa seçimi, yüksek hacimli doğal AI–AI imzası, doğal özel materyal teslimi ve uzun rota lojistiğinin bütün bileşimleri. |
| KISMEN | Ayrıntılı MP rota/ETA, çoklu özel alıcı ve proje stok yarışı, bildirim kesintisi ve tüm alt ekran/dokunma/odak matrisi. |
| NOT RUN | Ayrı tarihsel kaynak gereken 19 Node eşdeğerlik paketi. Özgün saha Save8 dosyası, fiziksel Android, gerçek WAN ve LAN, canlı Render. |

Tam savaş anayasa/üyelik matrisi, aktif savaşta ücretli bireysel federasyon izni, toprak vaadi, barış sonrası çapraz kabul ve doğal ortak cephe #111'de açık kaldı. Bu adayın yardım metni ve ölçümleri bu savaş mekaniklerinin kabulünü kapatmıyor. [#111 sonuç](SAVAS-DIPLOMASI-FEDERASYON0-SONUC.md)
