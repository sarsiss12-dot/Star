# STARS · Galaktik Borsa V2

**Karar KISMEN TAMAM.** Anlık borsa, aylık ödeme denetimi, normal yükün parçalanması ve yedi özel materyalin düzenli fiziksel sevkiyatı ürün dalında. Doğal ekonomi, performans, federasyon yardım matrisi ve uçtan uca kayıt/MP kabulünün açık parçaları aşağıda. [Taslak PR #112](https://github.com/sarsiss12-dot/Star/pull/112)

## Kaynak ve kapsam

- Sabit görev `00a91c4606c34da026a320b0bc27b53cc1a32e3f`. K0 ve PR #111 başı `adb5ec612791997f6142db132a33ea3e97328263`. Ürün uygulaması `737d4b6ad9011d5f243b654cbea8a933d650cdc1`. Teslim başı taslak PR'da kayıtlıdır. [Sabit görev](https://github.com/sarsiss12-dot/Star/blob/00a91c4606c34da026a320b0bc27b53cc1a32e3f/GALAKTIK-BORSA-V2.md)
- Dal `codex/stars-galaktik-borsa-v2`. PR hedefi `codex/stars-savas-diplomasi-federasyon0`. Aday kimliği 96h10p58m2 / MP.8.9b57m2, Save8 v8, MP paket 4, protokol 1.
- Çalışma zamanı `economy.js`, `ai.js`, `commerce.js`, `commerce-ui.js`, `diplomacy.js`, `ui.js`, `archive-ui.js` ve MP host/ayna/misafir adaptörleri. Manifest kapsamındaki 19 dosya doğrulandı. [Ham kanıt ve tekrarlama](evidence/galaktik-borsa-v2/) · [Devir](GALAKTIK-BORSA-V2-DEVIR.md)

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
| 11 | KISMEN | K0 ve aday sentetik #37/#48, ilk stok sıfır, fiziki teslim yapılmaz. Aday görünür ödeme nedeni ve panel sonucu. Görevdeki özgün kayıt erişilebilir değildi. |
| 12 | PASS | Node B, 78 gerekli · 0 mevcut · 78 eksik. Borsa ayna yükümlülüğü yalnız kişiye ait. |
| 13 | PASS | İlk stok, 12 aylık açık, yeterli stokla negatif net ve aynı kaynak için mevcut sözleşmeler. Node B/D. |
| 14 | PASS | İlk imza sonraki açık yükümlülüğü engelliyor. Ret stok/ücret ayırmıyor. Node B ve P60. |
| 15 | KISMEN | Tahmini aylık çıkış, net ve ilk sevk özetleniyor. Misafir borsa önizlemesindeki yetkili ayrıntılı güzergâh ve ETA için tam kabul açık. |
| 16 | PASS | Gerçek dokunuşla teklif, karşı teklif, karşı taraf onayı ve son onay. BI. |
| 17 | KISMEN | Sıklık, süre ve planlanan toplam; ilan süresizliği ayrı. Bütün MP ve dar ekran kombinasyonları koşulmadı. |
| 18 | PASS | Aylık 20 ve satış 16 sabit tavanları kaldırıldı. Miktar ihraç payı, açık, hat ve fiyatla belirleniyor. |
| 19 | PASS | Kontrollü 150 normal kaynak. Girdiyle orantılı hesap, alt hacimli ihtiyaçta zorunlu yüksek miktar yok. |
| 20 | KISMEN | İhtiyaçtan taahhütlü geliş düşülüyor, ihracat rezerv ve sevk denetiminden geçiyor. Tam doğal AI ekonomik kabul açık. |
| 21 | KISMEN | 150 iki gerçek parça, BI gerçek oyuncular arası teslim. 50/100+ ayrı AI–AI ve AI–insan matrisi eksik. |
| 22 | KISMEN | Kapasite `volume`, gerçek terminal, istasyon ucu, 5 sıçrama ve kayıtlı stratejik uzun rota. Tüm istasyon/uzun rota matrisinin aday karşılaştırması eksik. |
| 23 | KISMEN | 150 için 100+50, tek tahsilat ve parça kaybı N/R/R2. Dönem kapasitesi üstünde ayrı dağıtım ve bütün rota kesintisi matrisi açık. |
| 24 | PASS | AI ve insan aynı nihai sevk ve imza kontrollerinde. P60 ve Node B. |
| 25 | KISMEN | Bekleyen canlı teklif yokken en az 60 gün sonra anlamsız açık ilan iptal edilebiliyor. Doğal revizyon/iptal oranı tam ölçülmedi. |
| 26 | KISMEN | Yedi özel ürün iki karşılıklı düzenli fiziksel yük ayağında çalışıyor. Uzun rotadaki tüm gerçek arayüz teklif kombinasyonları açık. |
| 27 | PASS | Yedi anahtar, kesirli stok, kapalı ayar, aynı kaynağın yasaklanması ve 1–12 tam birim. Node D ve önceki Özel Materyaller paketleri. |
| 28 | KISMEN | AI öz üretim ve muhafazakâr stok hesabıyla aylık özel ürün ilanı hedefliyor. Yeni doğal üretim→imza→kullanım kanıtı yok. |
| 29 | KISMEN | Savaş/ambargo/kapalı ayar retleri ve yoldaki yük kayıt devamı PASS. Birden çok alıcı, proje stok yarışı ve özel fiziksel MP dönüşü bütünüyle ölçülmedi. |
| 30 | PASS | Yedi mal anlık borsanın her mal ve ödeme yönünde reddedildi. Eski kargo, hediye ve harita kuralları seçilmiş testlerde. Node D, BV2, Özel Materyaller. |
| 31 | KISMEN | Yardım ve arşiv pusulası kapsaması genişletildi. Her alt ekran, klavye ve misafir matrisi eksik. |
| 32 | KISMEN | Maliyet/uygunluk kontrolleri için canlı nedenler mevcut. Savaş ve temsil matrisinin tamamı açık. |
| 33 | KISMEN | Tanınan liman sahibine göre filtreli terminal listesi ve açık formda yerinde güncelleme. Tanınan fakat görünmeyen liman için Node B9. Tüm istemci akışlarıyla uçtan uca özel materyal matrisi eksik. |
| 34 | KISMEN | Kişi/ilan/neden başına 30 günlük uyarı azaltımı. Panel yanıtı ayrı. Bütün yeniden bağlanma/kayıt senaryoları eksik. |
| 35 | KISMEN | Borsa formunu koruyan DOM eşitleme, bekleyen kabulde taslağın korunması, açık ticaret formunda hedef listesini yerinde güncelleme. BS ve solo. Tüm ekran ve klavye senaryoları eksik. |

## Teknik kabul

- **Hedefli Node** V2 11 PASS, 0 FAIL. Sentetik testte başlangıçta kurgu ekonomisi kapalı materyal defteriyle uyuşmadı. Fikstür stratejik ayarına uygun gerçek defterle tekrar açıldı. İlk çıktı kanıt dizininde. K0 beklenen özellik retleri ayrı kaydedildi. P59'da artık değişen hızlı borsa beklentisi kapalı borsa/yetkisiz aktör kontrolüne döndü. MP borsa görünümünde yalnız açıkken yayınlanan yeni iki sayaç test edildi. Tam Node taraması NOT RUN. #111 arşiv referansı 7.133 PASS ve 48 tarihsel assertion FAIL.
- **Save8/RNG** Eski 42/42 yüklemede stok, RNG ve yetki bölümleri K0'la uyumlu. Hızlı işlem için yeniden yükleme kota/kur/tekrar denetimi, sevkteki karma normal/özel sözleşme için N/R/R2 kargo, stok, makbuz ve RNG aynı. Genel Save8 devam eşdeğerliği bu kontrollere indirgenemez. [Eski 42](evidence/galaktik-borsa-v2/eski-42.json)
- **Chromium** 800×360, 844×390 ve 915×412 dokunma ile 1280×720 fare 4/4. Örnekte 100 tüketim malı için 111,01 mineral, tek stok düşümü, aynı RNG. BV 100/9 ve 500/16 her biri 4/0. B ile C'nin borsa anlık kuru ve ayna revizyonu eşit. B'nin stokları değişirken host ve C stokları sabit. Yedi materyal mal ve ödeme olarak ağdan ret. [Solo](evidence/galaktik-borsa-v2/solo.log) · [100/9 BV](evidence/galaktik-borsa-v2/mp100.log) · [500/16 BV](evidence/galaktik-borsa-v2/mp500.log)
- **Saha** Özgün `stars-2235-09.sav.json`, fiziksel Android, gerçek WAN/LAN ve canlı Render NOT RUN. Yerel tarayıcı testleri üretim relay ve TLS vekiliyle yapıldı.

## Doğal ekonomi ve CPU

<!-- Olgun kampanyaların ve dengeli CPU örneklerinin sayıları ham çıktı tamamlanınca yazılır. -->

## Açık kalanlar

Tam savaş anayasa/üyelik matrisi, aktif savaşta ücretli bireysel federasyon izni, toprak vaadi, barış sonrası çapraz kabul ve doğal ortak cephe #111'de açık kaldı. Bu adayın yardım metni ve ölçümleri bu savaş mekaniklerinin kabulünü kapatmıyor. [#111 sonuç](SAVAS-DIPLOMASI-FEDERASYON0-SONUC.md)
