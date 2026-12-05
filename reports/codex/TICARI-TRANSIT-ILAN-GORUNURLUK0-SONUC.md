# Ticari transit ve ilan görünürlüğü

**Karar: KISMEN.** Hedefli transit, ilan ve MP doğrulaması yapıldı. Tam Node ve performans kapıları bu ara raporda açık. P62 K1 genel Save8 devam riski nedeniyle yayın kapısı açık kalıyor.

## Kaynak

| Ref | Commit |
|---|---|
| P62 K1, PR #93 | `15ebc90534e38fa5b2396569e0cedd9b27319388` |
| Sabit görev belgesi ve PR tabanı | `c4eed81d1bba6d48be1652416da8aca37c0e4cdf` |
| Test edilen oyun kaynakları | `c10bff2c6c09ac063e18181ba22e614cd982c4a2` |

Görev tabanı ile K1 arasında tek fark görev belgesidir. Çalışma dalı `codex/stars-ticari-transit-ilan-gorunurluk0`. Taslak PR’ın hedefi `codex/stars-ticari-transit-ilan-gorunurluk0-gorev`. Oyun `96h10p58`, Save8 v8, MP paket 4 ve protokol 1. Yayın manifestinin yalnız değişen çalışma zamanı dosyalarına ait özetleri güncellendi ve 19 dosya denetimi geçti. [Kaynak kaydı](evidence/ticari-transit-ilan-gorunurluk0/kaynak.log) · [Manifest](evidence/ticari-transit-ilan-gorunurluk0/manifest.log) · [Taslak PR #96](https://github.com/sarsiss12-dot/Star/pull/96)

## Dört AI ilanının kaybolduğu yer

Sentetik Konsey yasası ile borsa açıldı. `Commerce.boardPost` beş canlı AI ilanını kaydetti. Oyuncuların dördüyle karşılıklı teması vardı. Beşinci AI’nın ilanı görünüm paketlerine girmedi. K1’de `boardView` ve `UI.boardRows` solo, host ve iki misafirde dört ilan döndürdü. İlk kayıp `boardHtml` içindeydi. Eski `eski-kategori` filtre değeri tüm satırları sessizce eledi. Aynı K1 arayüzünde **Tümü** seçilince dört kart çizildi. Bu sonuç, geçerli filtreyle boş pano çıktığına işaret etmiyor. [K1 solo izleri](evidence/ticari-transit-ilan-gorunurluk0/k1/sp.json) · [K1 ham MP katmanları](evidence/ticari-transit-ilan-gorunurluk0/k1/mp.json)

Adayda eski filtre ve geçersiz sekme güvenli varsayılana döner. Pano seçili filtrede sonuç olmamasını, aktif yetkili ilan bulunmamasını, borsanın kapalı olmasını ve MP veri beklemesini ayrı gösterir. Kartı görme yetkisi karşılıklı temas ve aktif ilana bağlıdır. Liman, rota ve yükleme kapasitesi teklifin işlem kurallarıdır. Ev sahibi görünümü her misafir için yeniden hesaplar ve yabancı teklifleri gizler. Uygun satır sayıları **Tümü 4**, **satılık 2**, **aranıyor 2**, **tek sefer 2**, **aylık 2**. İlk temas kesildiğinde host/B/C için 4/3/4 kaldı. Vade ve ölü sahipten sonra sırasıyla 3/2/3 ve 2/1/2 kaldı. Yasa kapanınca üçünde de 0. [Chromium MP](evidence/ticari-transit-ilan-gorunurluk0/chromium/TI.json)

## Rota, onay ve kayıt davranışı

- Düzenli fiziksel ticaret önizlemesi iki yönü aynı kanonik rota ve kapasite kurallarıyla sınar. Ticaret anlaşması, savaş, ambargo, karşılıklı temas, bilinen uç liman, abluka, kapasite ve üç sıçrama koşulları ayrı gerekçeler üretir. Açılabilir hatta her gerçek izin sahibi, limanı, taşıyıcı, 36 Etki ve toplam gösterilir. Birden fazla siyasi engelin eşzamanlı olduğu veya bilgi eksik kalan güzergâhlarda neden aile düzeyinde gösterilir. Son ret veya sahiplik değişikliği host tarafından yeniden doğrulanır. [Üç sahipli örnek](evidence/ticari-transit-ilan-gorunurluk0/hedefli/ticari_transit_ilan0.log)
- Tek rotanın istekleri atomiktir. Üç sahipli sentetik hatta gidiş ve dönüşte altı izin gerekir. Her taşıyıcı 108 Etki öder, her sahip 72 Etki alır. Bir ret veya el değiştiren liman halinde ödeme ve hak oluşmadı. Uygun AI gerçek teklif değerlendirmesini kullanır. Farklı fiyat isteyen AI’ya oyuncu adına teklif yükseltilmez. İkinci izin işlenirken hata enjekte edildiğinde ilk izin ve ilk ödeme geri alındı. Yenilemeler bağımsız işlenir. Bir sahip reddettiğinde eski vade kalır ve diğer sahibin kabulü kendi başına uygulanır. [Hedefli iz](evidence/ticari-transit-ilan-gorunurluk0/hedefli/ilk-hedefli.log)
- Açık beş yıllık seçim yeni izinde bugünden, son 60 gündeki yenilemede eski bitişten 1.800 gün ekler. Süresiz izin, kesirli oyun günleriyle uyumlu sonlu `Number.MAX_SAFE_INTEGER` değeridir. Sonlu uzatma bu değerle çakışırsa reddedilir. Süresiz izinde vade uyarısı ve otomatik yenileme yoktur. İzin sahibi geri alabilir. Savaş, ambargo, karşılıklı temas ve geçerli liman denetimleri yürürlükte kalır. Kayıtlı 360 günlük izinler özgün bitişinde kalır. Eski terminsiz AI ve istemci teklifleri uyumluluk için 360 günlük kanonik yolu kullanabilir. Yeni oyuncu akışı açık seçim ister. [Hedefli kayıt kanıtı](evidence/ticari-transit-ilan-gorunurluk0/hedefli/ilk-hedefli.log)
- Gerçek Chromium TZ senaryosunda host ve iki misafir ayrı profillerle yerel üretim relay’e bağlandı. Misafir yenileme süresini seçip gönderdi, komut ödeme yapmadı. Relay yeniden başlatılıp kayıt yeni odaya taşındığında bekleyen karar ve önceki vade korundu. Liman sahibinin dokunuşuyla üç tarafta görülen vade aynı anda 1.800 gün ileri gitti. 36 Etki bir kez el değiştirdi. Aynı oy tekrar reddedildi. Aktif konvoy yeni oda sonrası tek varış makbuzu üretti. [Chromium TZ](evidence/ticari-transit-ilan-gorunurluk0/chromium/TZ.json)

## Otomatik kabul

| Test | Sonuç |
|---|---|
| Yeni hedefli rota, süre, üç sahip ve bağımsız yenileme | 10 PASS, 0 FAIL |
| Eski çok taraflı transit (Node + MP motoru) | 23 + 7 PASS, 0 FAIL |
| Atomik transit ve fiziksel ticaret, işlem rollback | 12 + 9 + 8 PASS, 0 FAIL |
| Konsey P62/P61, doğal borsa P60, ilan P59 ve P59 MP | 7 + 7 + 20 + 16 + 6 PASS, 0 FAIL |
| PWA kimlik Node | 5 PASS, 0 FAIL |
| Chromium TZ, TI, BI, TA, CB | 8 + 2 + 7 + 6 + 3 PASS, 0 FAIL |
| K1 ve aday, 100/9 başlangıç ve 12 ay, 11/99/404 | 3 PASS. Her ay Save8 SHA-256 ve RNG birebir. |
| Tam Node, ek Chromium, ABBA/A/A | Çalışıyor |
| Fiziksel Android, LAN, gerçek internet, canlı Render | NOT RUN |

[Ham kanıt dizini](evidence/ticari-transit-ilan-gorunurluk0/)

## Kalan risk ve sonraki karar

P62 K1’de 500/42 Save8 semantik devamı ve `sys._reach` araştırması ayrı kaldı. Transit ve ilan roundtrip sonucu o açığı kapatmıyor. Yeni sürüm ve ZIP yok. Tam otomatik kabul sonuçlarını ekle ve performans eşiği belirsiz kalırsa aynı yalıtılmış girdilerle örnek sayısını artır. [P62 takip](https://github.com/sarsiss12-dot/Star/pull/94) · [Save8 A](https://github.com/sarsiss12-dot/Star/pull/95)
