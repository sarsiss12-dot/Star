# Ticari transit ve ilan görünürlüğü

**Karar KISMEN.** Transit, süre ve ilan işlevleri hedefli otomatik kabulü geçti. Tam ay CPU farkları +%5 sınırını aşmadı. Chromium panel p95 sonuçları A/A oynaklığı nedeniyle kesin kabul edilemedi. P62 K1’in genel Save8 devam riski nedeniyle yayın bloke.

## Kaynak

| Ref | Commit |
|---|---|
| P62 K1, PR #93 | `15ebc90534e38fa5b2396569e0cedd9b27319388` |
| Sabit görev belgesi ve PR tabanı | `c4eed81d1bba6d48be1652416da8aca37c0e4cdf` |
| Test edilen oyun kaynakları | `c10bff2c6c09ac063e18181ba22e614cd982c4a2` |

Görev tabanı ile K1 arasında tek fark görev belgesidir. Çalışma dalı `codex/stars-ticari-transit-ilan-gorunurluk0`. Taslak PR’ın hedefi `codex/stars-ticari-transit-ilan-gorunurluk0-gorev`. Oyun `96h10p58`, Save8 v8, MP paket 4 ve protokol 1. Yayın manifestinin yalnız değişen çalışma zamanı dosyalarına ait özetleri güncellendi ve 19 dosya denetimi geçti. [Kaynak kaydı](evidence/ticari-transit-ilan-gorunurluk0/kaynak.log) · [Manifest](evidence/ticari-transit-ilan-gorunurluk0/manifest.log) · [Taslak PR #96](https://github.com/sarsiss12-dot/Star/pull/96)

## Dört AI ilanının kaybolduğu yer

Sentetik Konsey yasası ile borsa açıldı. `Commerce.boardPost` beş canlı AI ilanını kaydetti. Her oyuncu dört AI ile karşılıklı temas hâlindeydi. Beşinci AI’nın ilanı görünüm paketlerine girmedi. K1’de `boardView` ve `UI.boardRows` solo, host ve iki misafirde dört ilan döndürdü. İlk kayıp `boardHtml` içindeydi. Eski `eski-kategori` filtre değeri tüm satırları sessizce eledi. Aynı K1 arayüzünde **Tümü** seçilince dört kart çizildi. Bu sonuç, geçerli filtreyle boş pano çıktığına işaret etmiyor. [K1 solo izleri](evidence/ticari-transit-ilan-gorunurluk0/k1/sp.json) · [K1 ham MP katmanları](evidence/ticari-transit-ilan-gorunurluk0/k1/mp.json)

Adayda eski filtre ve geçersiz sekme güvenli varsayılana döner. Pano seçili filtrede sonuç olmamasını, aktif yetkili ilan bulunmamasını, borsanın kapalı olmasını ve MP veri beklemesini ayrı gösterir. Kartı görme yetkisi karşılıklı temas ve aktif ilana bağlıdır. Liman, rota ve yükleme kapasitesi teklifin işlem kurallarıdır. Ev sahibi görünümü her misafir için yeniden hesaplar ve yabancı teklifleri gizler. Uygun satır sayıları **Tümü 4**, **satılık 2**, **aranıyor 2**, **tek sefer 2**, **aylık 2**. B bağlantısı kesilince pano senkron bekledi. Host B’nin ilan sahibiyle temasını bu sırada kaldırdı. Yeniden bağlandığında eski dört satır yerine güncel üç satır geldi. Host/B/C sayısı 4/3/4 kaldı. Vade ve ölü sahipten sonra sırasıyla 3/2/3 ve 2/1/2 kaldı. Yasa kapanınca üçünde de 0. [Chromium MP ve yeniden katılım](evidence/ticari-transit-ilan-gorunurluk0/chromium/TI-yeniden-katilim.json) · [Üç yatay görünüm](evidence/ticari-transit-ilan-gorunurluk0/chromium/SP.json)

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
| Chromium TZ, TI, BI, TA, CB, TB, TR | 8 + 2 + 7 + 6 + 3 + 6 + 6 PASS, 0 FAIL |
| Chromium 800×360, 844×390, 915×412 | Yeni ilan vakaları 3 PASS. Eski borsa akışları 18 PASS. |
| Chromium PWA | P40 kaydı/yeni oda, sürüm uyarısı, yeniden bağlanma ve ilk emir PASS. |
| K1 ve aday, 100/9 başlangıç ve 12 ay, 11/99/404 | 3 PASS. Her ay Save8 SHA-256 ve RNG birebir. |
| Tam Node ham tarama | 271 paket, 6.993 PASS, 47 FAIL, 13 paket NOT RUN |
| Tek yeni ham FAIL’in doğrudan tekrarı | K1 90/0, aday 90/0 |
| P60 karşılaştırması, denetimli Save8 ve eski ilan ücreti | 6 PASS, 0 FAIL |
| Fiziksel Android, LAN, gerçek internet, canlı Render | NOT RUN |

[Ham kanıt dizini](evidence/ticari-transit-ilan-gorunurluk0/)

## Tam Node ve saklanan başarısızlıklar

K1’in arşiv taraması 270 paket, 6.984 PASS, 46 FAIL ve 13 paket NOT RUN. Sabit ürün kaynağıyla tamamlanan ham taramada yalnız iki paket değişti. Yeni transit paketi 10 PASS ekledi. Eski AI müzakere paketindeki tek işlem süresi sınırı bir kez 21,99 ms ölçüldü ve 20 ms koşulu ham taramada FAIL verdi. Sonraki doğrudan koşular K1 ve adayda 90/0. Aynı ölçüm 6,35 ve 11,56 ms verdi. Bu tek duvar saati ölçümünden aday gerilemesi çıkarılmadı. Ham toplam 6.993/47 olarak saklandı. Ham tarama iki işçiyle 33 dakika 11 saniye sürdü. K1 arşivi tek işçiyle koşulmuştu. [Paket farkı](evidence/ticari-transit-ilan-gorunurluk0/node/delta.json) · [Ham sonuç](evidence/ticari-transit-ilan-gorunurluk0/node/summary.json) · [271 paket günlüğü](evidence/ticari-transit-ilan-gorunurluk0/node/paket-gunlukleri.tar.gz)

Kritik P59 adaptör karşılaştırmasında K1 ve aday aynı sonucu verdi. Adaptörle MP4 14/0, dar işlem 8/0, işlem kabulü 534/0. Adaptörsüz MP4 2/12 ve dar işlem 7/1 kaldı. İşlem kabulü adaptörsüz eski anlık mal şartlarında hata verdi. Kanonik P59 ilan paketi iki durumda da 16/0. p53’le eski eşdeğerlik testi her iki güncel kolda ilk ayda üç tarihsel ayrışma buldu. P53’ten gelen 60 aylık Save8’de sözleşmeler, konvoylar ve izinler her iki kolda okundu. Ayrı p59→P60 karşılaştırmasının altı iddiası geçti. [Adaptör karşılaştırması](evidence/ticari-transit-ilan-gorunurluk0/hedefli/legacy/) · [P53/K1](evidence/ticari-transit-ilan-gorunurluk0/hedefli/ticaret-eq-k1-p53.log) · [P59/P60](evidence/ticari-transit-ilan-gorunurluk0/hedefli/borsa_eq.log)

TB’nin ilk koşusu yeni süre seçimi eklendikten sonra eski tek düğmeli akışı denedi. Gönder düğmesi süre seçilene dek kilitli kaldı, sonraki iki test izinsiz konvoy bekledi. Güncellenen kabul akışında misafir masadan **Süresiz** seçti, diğer misafir gelen kutusundan kabul etti. Kanonik bitiş `9007199254740991` oldu, ilk kargo bir kez ulaştı. İzni geri alınca ikinci kargo hedefe ödeme yazmadı. K1’in eski 360 günlük akışı ve adayın açık süre akışı ayrı ayrı 6/6. K1 kaydından yeni oda ve tek teslim TR’de 6/6. Kanonik Chromium çalıştırıcısında TC adı kayıtlı olmadığı için o etiket NOT RUN. [Aday TB](evidence/ticari-transit-ilan-gorunurluk0/chromium/TB.json) · [K1 TB](evidence/ticari-transit-ilan-gorunurluk0/chromium/TB-k1.json) · [İlk TB](evidence/ticari-transit-ilan-gorunurluk0/chromium/TB-eski-dugme.log) · [TR](evidence/ticari-transit-ilan-gorunurluk0/chromium/TR.json) · [PWA](evidence/ticari-transit-ilan-gorunurluk0/chromium/PWA.json)

## Performans

ABBA/A/A tam ay ölçümleri aynı sentetik veya arşiv Save8’den başladı. Dört girişte her kol içinde bütün örneklerin Save8 SHA-256 ve RNG’si aynıydı. Kontrol ve aday da eşleşti. Tam ay CPU süresi ile Chromium panel süresi farklı ölçümlerdir. [100/500 ABBA ham sonuç](evidence/ticari-transit-ilan-gorunurluk0/perf/abba.json) · [100/9, 64 ilan](evidence/ticari-transit-ilan-gorunurluk0/perf/abba100-64.json)

| Tam ay girdisi | Örnek/kol | A/B CPU p95 | A/A CPU p95 |
|---|---:|---:|---:|
| 100/9, ay 120, normal | 12 | −%5,29 | −%4,13 |
| 500/16, ay 120, normal | 12 | −%2,40 | +%3,56 |
| 500/16, ay 180, 64 açık ilan | 12 | −%7,88 | −%4,10 |
| 100/9, ay 120, 64 açık ilan | 12 | −%5,40 | +%9,44 |
| 100/9, ay 120, 64 açık ilan, sakin tekrar | 24 | +%0,77 | −%2,43 |

100/9 yoğun koşuda A/A farkı ilk denemede %9,44 çıktı. Sakin 24 örnekli tekrar A/B +%0,77 ve A/A −%2,43 verdi. 500/16 normal ve yoğun tam ay p95 değerleri de +%5 sınırı içinde kaldı. [Sakin tekrar](evidence/ticari-transit-ilan-gorunurluk0/perf/abba100-64-quiet.json)

| 500 sistem, Chromium 844×390 | Örnek/kol | K1 p95 | Aday p95 | A/B | A/A |
|---|---:|---:|---:|---:|---:|
| 64 görünür ilan panosu | 60 | 42,30 ms | 44,95 ms | +%6,25 | +%20,22 |
| İki sahipli transit formu ve rota seçimi | 60 | 7,67 ms | 10,34 ms | +%34,75 | −%75,81 |

Panel ölçümü açılış, gerçek DOM yerleşimi ve transit için seçili limanların yeniden değerlendirmesini kapsadı. Panonun 20 örnekli önceki koşusu 77,36 → 77,05 ms verdi. Transit formunun ayrı 20 örnekli koşusu 11,62 → 13,13 ms verdi ve A/A +%53,06 idi. Bu küçük mutlak farkları %5 panel kapısının geçtiği ya da ürün kaynaklı CPU gerilemesinin doğrulandığı şeklinde yorumlamadım. İlk iki araç denemesinde Türkçe izin metni yanlış düzenli ifadeyle karşılaştırıldı. Kesin log ve ham ölçümler saklandı. [60 örnek](evidence/ticari-transit-ilan-gorunurluk0/perf/ui-60.json) · [20 örnek, pano](evidence/ticari-transit-ilan-gorunurluk0/perf/ui-deneme2.json) · [20 örnek, transit](evidence/ticari-transit-ilan-gorunurluk0/perf/ui-only-transit.json)

## Kapı kararları

| Kapı | Karar |
|---|---|
| A · Gerçek rota engelleri | TAMAM |
| B · Toplu talep ve bağımsız karar | TAMAM |
| C · Süre ve eski izinler | TAMAM |
| D · Dört ilan, filtre ve MP görünürlüğü | TAMAM |
| E · Regresyon ve performans | KISMEN. Ham Node’da bir zaman eşiği FAIL’i doğrudan tekrarda çıkmadı. Chromium panel p95 sınırı A/A belirsizliği nedeniyle açık. |
| F · Kapsam ve genel Save8 ayrımı | TAMAM |

## Kalan risk ve sonraki karar

P62 K1’de 500/42 Save8 semantik devamı ve `sys._reach` araştırması ayrı kaldı. Geçerli transit ve ilan alanları için ayrı Save8 roundtrip kanıtı kaydedildi. PR #96 taslak olarak kalsın. Yayın kararı için önce panel p95 ölçümünü daha düşük A/A gürültüsüyle doğrula ve genel P62 K1 devam riskini kendi görevinde kapat. [P62 takip](https://github.com/sarsiss12-dot/Star/pull/94) · [Save8 A](https://github.com/sarsiss12-dot/Star/pull/95)
