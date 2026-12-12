# Özel Materyaller V2 — Sonuç

Nulllit ve Aether'in tek seferlik sevkiyat erişimi düzeltildi. Hediye ekranı da aynı fiziksel kargo motoru üzerinden stratejik mal kabul ediyor. Beş yeni materyalin her biri gerçek yatak, stok, çıkarma yeri ve mevcut oyunda isteğe bağlı harcama içeriyor. Kontrollü deneyde yeni materyal üretimi, kullanımı ve ticareti gerçekleşti. Son iki doğal kampanyada yeni materyal ekonomisi devreye girmedi. Kontrol edilen Nanomateryal pazarlığı tek teslimat ve gerçek yatırım üretti.

## Kaynak ve teslim

| Kimlik | Değer |
|---|---|
| Depo | [sarsiss12-dot/Star](https://github.com/sarsiss12-dot/Star) |
| Başlangıç | [PR #108 HEAD 31b3f56f60236cbb06458c2b33088f1b7fc6de9c](https://github.com/sarsiss12-dot/Star/commit/31b3f56f60236cbb06458c2b33088f1b7fc6de9c) |
| Ürün dalı | [codex/stars-ozel-materyaller-v2](https://github.com/sarsiss12-dot/Star/tree/codex/stars-ozel-materyaller-v2) |
| Ürün kodu HEAD | [5980a1281e6f765a15fd56e6416681510b81223f](https://github.com/sarsiss12-dot/Star/commit/5980a1281e6f765a15fd56e6416681510b81223f) |
| Oda build kimliği | 96h10p58m2 / MP.8.9b57m2, aday |
| Biçimler | Save8 v8, MP paket 4, ağ protokolü 1 |
| Yayın | Ayrı aday dalı ve taslak inceleme. ZIP, sürüm yayını ve Render dağıtımı yok. |

Kaynak seçiminde Kültür V3 belge dalının dayandığı doğrulanmış çalışma zamanı kullanıldı. Geliştirme dalı bu kaynaktan ayrıldı. [Önceki doğrulama](SAVE8-ILISKI-NAN0-SONUC.md) · [Kültür V3 teknik tasarımı](https://github.com/sarsiss12-dot/Star/blob/4c3bdc2737e3a58f39b45f7586d8bbcd0dc6790b/reports/codex/kultur-medeniyet-v3/11-TEKNIK-UYUM-RISKLER.md)

## Mevcut kaynaklar ve kullanıcı hataları

| Kalem | K0'da doğrulanan davranış | Düzeltme |
|---|---|---|
| Nulllit | Yaşanabilir dünyada taramayla veya sahiplikle bilinen yatak. Sıfır Noktası Malzeme Bilimi sonrası kolonide Nulllit Ocağı. 180 mineral ve 30 alaşım, tam işgücünde 1/ay, standart 3,2 enerji bakımı. Hiperkalkan Zırhlısı 4 Nulllit harcar. | Çıkarma ve kullanım boru hattı duruyor. Yatak işareti haritada, yapı durumu panelde. Özel yük veya hediye limandan gider. |
| Aether Gazı | Önce gaz/buz devi. Yetersiz adayda ölü dünya yedeği. Egzotik Akışkan Mühendisliği, gaz dünyasında yörünge habitatı, sonra kolonide Aether Ayırıcısı. 220 mineral ve 35 alaşım, tam işgücünde 1,25/ay, standart 4,8 enerji bakımı. 3 Aether Reaktör inşaatında kesilir. | Eski yatak/sahiplik/altyapı kuralları ile kontrollü AI çıkarması, satın alması ve kullanımı korunuyor. |
| Ticaret | Düzenli sözleşme formu normal fiziki malları listeliyordu. Özel yük bölümü sayfa sonunda, ayrı tek seferlik yoldu. İlk önizleme kendi Lojistik teknolojisi yoksa düğmeyi kapatıyordu. Kısa klasik hat motor tarafından aynı koşulda kabul ediliyordu. | Özel kargo bölümü üstten erişilebilir. 1–12 tam birim. Sıfır stok listede kalır ve reddin nedeni görünür. Kısa hatta araştırma şartı yok. Genişletilmiş hatta iki tarafın Galaktik Lojistiği, yakıtı ve açık/izinli durakları gerekiyor. |
| Hediye | Normal malların 200/500/1.000 önerileri ve MP'nin beş mal doğrulaması Nulllit ile Aether'i dışlıyordu. Motor tek yönlü stratejik kargoyu zaten taşıyabiliyordu. | Ayrı materyal ve 1–12 tam miktar seçimi. Stok, kapasite, liman, temas, ambargo ve uygun rota denetleniyor. Gerçek stok yüklemede, alıcının stoku ve ilişki sonucu varışta değişiyor. |
| Harita ve inşaat | Gezegen ayrıntısında temel yatak satırı vardı. Harita ismine işaret ve yörünge çıkarma yoktu. | Yakın ölçekli sistem etiketinde açılıp kapanan işaret. Gezegen kartı tesis, taban verim, araştırma ve erişimi gösteriyor. İnşaat gemisinin mevcut hedef/yapı seçicisi kilit gerekçesi, maliyet ve varıştaki kesintiyi kullanıyor. |

Tek seferlik kargo için karşılıklı diplomatik temas ve ticaretin açık olması gerekir. Genel ticaret paktı düzenli sözleşmenin önkoşuludur ve transit hakkı verebilir. Tek seferlik özel kargo, geçerli rota başka yolla açık olduğunda pakt olmadan da yürür. Borsa tek seferlik ilanı ve müzakere masası aynı kargo sözleşmesini kullanır. Ölçülen normal iki yönlü sözleşme, ambargo, savaş ve transit davranışları korunuyor. [Pilot sonuçları](CODEX-STRATEJIK-KAYNAK-PILOT0-SONUC.md) · [Ticaret saha kanıtı](TICARET-ACIL-EKSIKLER0-SONUC.md) · [Kargo](../../commerce.js) · [Ticaret formu](../../commerce-ui.js)

## Yeni materyal ekonomisi

Tüm yataklar başlangıçta sahipsiz sistemde ve koloninin dışında. Sistem başına en çok bir stratejik yatak. Üç orbital tesiste gerçek İnşaat Gemisi, kendi veya sahipsiz sistem, tarama, eşik teknoloji, güvenli yörünge ve stok gerekli. Nanomateryal ile Biyomadde işgücü ve koloni slotu kullanıyor. Bina bakımını olağan ekonomi hesaplıyor. Aşağıdaki bina verimleri teknoloji ve işgücü çarpanlarından önceki değerler.

| Kaynak | Birincil yatak ve yedek | Çıkarma ve aylık maliyet | Mevcut kullanım ve ödenen özel stok |
|---|---|---|---|
| Kuantum Kristali | Buzul. Yedek çorak, alpin veya kutup. | Kuantum Kristali Madeni, Robotik İşçiler, 190 mineral + 40 alaşım, 7 ay. 0,75/ay ve 5 enerji. | Kuantum Ölçüm Laboratuvarı, Derin Uzay Sensörleri, 200 mineral + 35 alaşım + 3 kristal. Taban 9 araştırma/ay. |
| Nötroniyum | Asteroit. Yedek çorak veya volkanik. | Nötroniyum Çıkarma Platformu, Gelişmiş Dökümhane, 270 mineral + 65 alaşım, 10 ay. 0,5/ay ve 8 enerji. | Nötroniyum Kalkan Platformu, Neutronyum Plaka, 300 mineral + 135 alaşım + 4 Nötroniyum. +300 yerel savunma. Standart platform ayrıca mevcut. |
| Nanomateryal | Makine dünyası, kurak veya çöl. Yedek savan, tundra veya alpin. | Nanomateryal İşleme Tesisi, Robotik İşçiler, 150 mineral + 35 alaşım, standart bina süresi. Tam işgücünde 1/ay ve 4,8 enerji bakımı. | Nanolif Döküm Hattı, Gelişmiş Dökümhane, 180 mineral + 40 alaşım + 3 Nanomateryal. Ayda taban 5 mineralden 7 alaşım. |
| Egzotik Plazma | Gaz veya buz devi. Yedek volkanik veya toksik. | Egzotik Plazma Toplayıcısı, Verimli Reaktörler, 210 mineral + 45 alaşım, 8 ay. 1,25/ay ve 7 enerji. | Plazma Depolama Hücresi, Derin Uzay Sensörleri, 210 mineral + 45 alaşım + 3 plazma. Taban 18 enerji/ay. |
| Biyomadde | Okyanus, tropik, sulak alan veya Gaia. Yedek savan, çöl veya kurak. | Biyomadde Kültür Tesisi, Tarım Devrimi, 130 mineral + 25 alaşım, standart bina süresi. Tam işgücünde 1,5/ay, 2 yiyecek ve 3,2 enerji bakımı. | Kapalı Yaşam Bahçesi, Merkezî Yönetim, 160 mineral + 25 alaşım + 3 Biyomadde. Taban 12 yiyecek/ay. Makine/litoit AI bu gıda yatırımını önceliklendirmez. |

İnşaat değiştiricileri taban fiyat ve süreyi etkileyebilir. Ablukada, yatak yıkıldığında veya enerji/yiyecek karşılanamadığında yeni üretim durur. Gezegenin parçalanması orbital kaynağı da kapatır. Sistem devrinde ayakta kalan yeni orbital tesis yeni sahibine geçer ve çıkarma teknolojisini yeniden arar. Önceki stok yerinde kalır. Başlanıp yabancı toprağa düşen orbital iş tamamlandığında yeni tesis yazmaz. Standart bina ve gemiler eski maliyetleriyle erişilebilir. Materyal ayarı kapalıyken alternatif özel projeler kapalıdır. Standart araştırma, gemi, santral, döküm ve savunma seçenekleri kullanılabilir. [Yatak, yapı ve sahiplik](../../main.js) · [Üretim ve ödeme](../../economy.js)

## Dağılım ve AI

- 100 sistemde her yeni kaynaktan 2 yatak. 500 sistemde Nötroniyum 9, diğerleri 11. 11, 99 ve 404 tohumlarında aynı pilot yatakları, başlangıç RNG'si, temel galaksi ve başlangıç sahiplikleri korundu. K0 ile adayın kapalı başlangıç Save8 baytları eşit. Farklı beş bağımsız tohum akışı yalnız yeni yatakları seçiyor. Her materyal ve tohum çifti için en yakındaki yatağın en yakın kurucu devlete mesafesi 1–4 hiperhat. Tekil yataklarda en uzak ölçüm 8 hiperhat. Bu sayı kurucu devletlerin her birinin erişimi ya da ticari rota anlamına gelmiyor. [Dağılım ve karşılaştırma](evidence/ozel-materyaller-v2/node-kabul.log)
- AI, bilinen/taranmış yararlı bir yatak bulduğunda mevcut inşaat gemisi seçicisini kullanıyor. İnşa, çalışma bedeli, acil ekonomi ve kullanım yeri birlikte değerlendiriliyor. Alım, görünür üretici veya izinli ilan, temas ve gerçek limanlar üzerinden. Aynı girdinin yoldaki tedariki yeni alımı engelliyor. Dış kaynak kararı mevcut rota bütçesini ve 150 gün ETA sınırını kullanıyor. Üretici kendi siparişini ayırdıktan sonra fazlayı mevcut kanal üzerinden sunabiliyor. [AI üretim ve plan](../../ai.js) · [Tedarik ve sevkiyat](../../commerce.js)
- Kontrollü vaka satıcı AI'nın 6 Nanomateryali sıfırdan üretmesini, alıcının 3 birim için sözleşme imzalamasını, ikinci alımı reddetmesini ve gerçek teslimattan sonra Nanolif Döküm Hattında üçünü harcamasını gösterdi. [Ham AI deneyi](evidence/ozel-materyaller-v2/node-kabul.log)
- Son adayda 100/9 tohum 11 ve 500/16 tohum 404'ün ilk 120 ayında yeni materyal üretimi, projesi veya ticareti gerçekleşmedi. 500/404'te devlet 13 gün 2.790'da 1 Nulllit üretti. İlk adayda 100/11'de Plazma, 500/404'te Biyomadde kullanımı görüldü. İlk adayın genel AI bina sıralaması eski 500 sistem kaydında fazladan RNG çektiği için değiştirildi. İlk adayın üretimleri son adaya mal edilmedi. [Son 100 sistem](evidence/ozel-materyaller-v2/ulu-11-m120-son.json) · [Son 500 sistem](evidence/ozel-materyaller-v2/s500-404-m120-son.json) · [İlk 100 sistem](evidence/ozel-materyaller-v2/ulu-11-m120.json) · [İlk 500 sistem](evidence/ozel-materyaller-v2/s500-404-m120.json)
- Son 500/404 kayıt kesitinde 162 AI–yatak çifti taranmış, bunların 75'inde saha sahipliği veya kolonisi uygun, 67'sinde gerekli çıkarma teknolojisi de var. Hazır ekonomik rezerv ve seçilebilir uygulama projesi bir arada bulunan çift sıfır. Bu, ay 120'ye ait anlık kesittir. İlave yol maliyeti ve rota süresi bu sayıların içinde yoktur. [Kesit](evidence/ozel-materyaller-v2/ai-huni-500-son.json)

## Save8 ve çok oyunculu

Yeni kimlikler mevcut gezegen yatak kodu, stok sözlüğü, ekonomi defteri, yapı kaydı ve kargo öğesi alanlarına giriyor. Yeni bir Save8 üst alanı veya MP paket/protokol değişikliği yok. Eski kayda yeni yatak enjekte edilmiyor. Eski MP4 paketini aday kabul ediyor. Önceki istemci yeni materyal kimliklerini okuyamadığından adayın canlı build kimliği ayrı. Eski/aday istemcilerin aynı canlı odada birlikte çalışması kapsam dışı. Kontrollü eski Save8 ve iki doğal son kayıt kaydet–yükle bayt ve RNG eşit. Kapalı 100/11 dünyasında ay 30 kontrolüyle bayt SHA-256 ve RNG aynı. Etkin eski 500/23 pilot kaydı, ay 120'den 121'e ortak simülasyonda aynı bayt ve RNG'yi verdi. Yolda kayıtlı özel hediyenin iki bağımsız devamı aynı tek teslimatı ve aynı defter değerini verdi. [Kayıt ve paket kanıtı](evidence/ozel-materyaller-v2/node-kabul.log)

Özel materyaller motorun mevcut ayarıydı, ilk kaynakta oyuncu düğmesi yoktu. Tek oyuncu ve host Galaksi Ayarları düğmesi aynı alanı kullanır. Kapalı seçim iki misafirin lobisine, host dünyasına, aynaya ve MP paketine taşınır. Eski pakette alan eksikse yüklenen dünyanın davranışı kullanılır. Host komutu aktör, miktar, stok ve açık liman çiftini yeniden doğruluyor. Misafire yabancı stratejik stok sözlüğü gönderilmiyor. Mevcut pakt bilgisi stok var/yok, yüksek istihbarat ise yetkili ayrıntıyı verir. Yabancı orbital tesis ancak ilgili yatak meşru olarak biliniyorsa aynaya girer. 100 ve 500 sistemde yerel üretim relay ile host ve iki misafir TE 7/7 geçti. Her ikisinde 3 kristal bir kez yüklenip teslim edildi, aynı konvoy yeniden teslimi reddetti, paketin gömülü Save8 baytları host kaydıyla eşleşti. Yetkisiz istasyon, yıkılmış çıkış, bozuk kimlik ve tekrarlanan emir dünya bayt/RNG değiştirmedi. [TE 100](evidence/ozel-materyaller-v2/mp100-son.log) · [TE 500](evidence/ozel-materyaller-v2/mp500-sabit.log) · [Kapalı oda ve gizlenen harita düğmesi](evidence/ozel-materyaller-v2/mp-kapali-sabit.json)

## Kültür V3'e bağlantı

Kültür için yeni kural kodlanmadı. Gelecekte Warp/Teleportation araştırma ve yapıları Kuantum Kristalini, ağır savunma/Titan ve Leviathan Nötroniyumu, sentetik montaj/onarım ve drone lojistiği Nanomateryali, Yıldız Topu ve egzotik alan Egzotik Plazmayı, organik habitat yaşam desteği Biyomaddeyi kullanabilir. Önce standart araçlar ve mevcut Save8 yolları korunmalı. Kültür açıksa fakat stratejik kaynak ayarı kapalıysa isteğe bağlı gelecek kültür projesinde enerji/mineral/alaşım eşdeğerleri ayrı bir denge kararı olarak sınanmalı. [Sabit Kültür V3 kararları](https://github.com/sarsiss12-dot/Star/blob/4c3bdc2737e3a58f39b45f7586d8bbcd0dc6790b/reports/codex/kultur-medeniyet-v3/12-ACIK-KARARLAR-VE-UYGULAMA-PLANI.md)

## Regresyon ve performans

| Kontrol | Sonuç |
|---|---|
| Hedefli V2 Node | **12 PASS / 0 FAIL.** Altı aç/kapa dağılım karşılaştırması, beş üretim ve harcama, üç gerçek orbital çıkarıcı, eski aktif Save8'de bir aylık eşdeğerlik, yeni kayıt ve yoldaki yük, eski MP4, sahte/kapalı/miktar kapıları, AI alım ve tüketim. |
| Seçilmiş Node regresyonu | **773 PASS / 1 FAIL**. Tek FAIL tarihsel H3 yapı kaynak hash'i, aynı K0 paketi de 14/1. Harita/marka kaynağı 71/0. Onaylı etiketin dışındaki değişiklikler mevcut kaynak korumasına takılıyor. Tarama koşulu çıkarılan negatif örnek reddedildi. |
| Chromium yatay dokunma | T1/T5/T8 üç görünümde **9/0**, T9 yapı kilidi **3/0**. Ayrı ilk aşama düzenli ticaret, stok gizliliği, kapasite ve şerit regresyonu **21/0**. |
| 500/16 eski pilot kaydında Node ana iş parçacığı | AB/BA, altı örnek/kol. Ay 120 tam ay medyanı 2.820,3 → 2.776,5 ms. p95 2.878,9 → 2.818,6 ms (−%2,09). A/A p95 saçılımı +%1,70. Her örnekte Save8/RNG ve AI tur sayısı eşit. |
| 500/16 etkin V2 girdi, aday A/A | Aynı kaynak, dört örnek/kol. Ana iş parçacığı medyanları 1.914–2.064 ms, p95 1.921–2.136 ms. Her tekrarda Save8/RNG aynı. İlk adayın gerçek Biyomadde stoklu kaydı kullanıldı. K0 bu girdiyi okuyamadığından performans farkı hesaplanmadı. |
| Manifest | **PASS.** 19 yürütülebilir/sürüm dosyasının SHA-256 denetimi. |
| Saha ve tam tarama | Fiziksel Android, uzak internet, LAN, canlı Render, yoğun aktif transitli Chromium CPU kıyası ve tam Node taraması **NOT RUN**. |

İlk AB/BA denemesinde eski kayıt bir ay ilerletilince adayda 732, K0'da 731 RNG çekimi görüldü. Gün 3.630'da devlet 5'in genel bina değerlendirmesi ayrışıyordu. V2 binaları ve orbital uygunluğu eski dünyada genel aday evrenine karışıyordu. Yeni koloni projeleri özel materyal bütçesi yoluna taşındı. Orbital uygunluk yeni yataksız eski dünyada kapandı. Tekrar 731/731, RNG `-288528217`, Save8 eşit. [İlk RNG izi](evidence/ozel-materyaller-v2/rng-kok.json) · [Son RNG izi](evidence/ozel-materyaller-v2/rng-son.json) · [İlk CPU](evidence/ozel-materyaller-v2/cpu-k0-abba.json) · [Son CPU](evidence/ozel-materyaller-v2/cpu-k0-abba-son.json)

İlk son aşama 500 sistem Chromium denemesi kaynak manifesti değişirken açıldığı için sürüm uyarısı katmanı katılım dokunuşunu kesti. İlk hatadan sonra fikstür ve bağımlı vakalar başlayamadı. Sabit commit tekrarı 7/0. Ham başarısız koşu korundu. [Sürüm uyarılı koşu](evidence/ozel-materyaller-v2/mp500-son.log)

[Kanıt ve tekrar komutları](evidence/ozel-materyaller-v2/README.md) · [Hedefli Node](evidence/ozel-materyaller-v2/node-kabul.log) · [Node regresyon kayıtları](evidence/ozel-materyaller-v2/regresyon/) · [Solo ticaret ve hediye](evidence/ozel-materyaller-v2/sp.json) · [İnşaat görünümü](evidence/ozel-materyaller-v2/sp-bina.json) · [Etkin V2 CPU A/A](evidence/ozel-materyaller-v2/cpu-v2-aa-son.json) · [Manifest](evidence/ozel-materyaller-v2/manifest.log)

## Değişikliklerin haritası ve kalan kabul

- Yatak, malzeme maliyeti, yapılar ve ekonomi `main.js`, `economy.js`, `economic-ledger.js`, `construction.js`, `ai.js`, `commerce.js`.
- Kurulum, kargo/hediye, harita ve İnşaat Gemisi arayüzü `ui.js`, `commerce-ui.js`, `map.js`, `archive-ui.js`.
- Host komutu, lobi ayarı, görünürlük ve build kimliği `research/mp0/mp-core.js`, `research/mp1/client/mp1-host.js`, `research/mp1/client/view.js`, `research/mp1/server/relay.js`, `research/mp6/mirror.js`, `research/mp6/client/guest-stars.js`, `sw.js`, `RELEASE-MANIFEST.json`.
- Otomatik senaryolar `tests/ozel_materyaller_v2_test.js`, Chromium ticaret/MP vakaları, hedefli tarihsel yatak/harita korumaları ve `research/ozel-materyaller-v2/kampanya.cjs`.

Tesisler ve fiziksel sevkiyat kontrollü olarak doğrulandı. Son doğal kampanyalar yeni materyal üretiminin yaygınlaştığını veya düzenli tedarik pazarının oluştuğunu göstermedi. Daha uzun doğal koşul ve fiziksel Android kabulü açık. Kültür V3'ün kaynak talebi eklenmeden önce, bulunan yatakların gerçek proje fırsatına dönüşme oranı ayrıca ölçülmeli.
