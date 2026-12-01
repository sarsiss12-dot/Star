# CODEX-STRATEJİK-KAYNAK-PİLOT.0 sonuç raporu

**KISMEN.** İki kaynak çıkarılabiliyor, fiziksel olarak taşınabiliyor ve araştırılmış tasarımlarda tüketiliyor. Sıfır stratejik stokla başlayan iki AI’ın kontrollü ticaret ve reaktör zinciri geçti. Altı doğal kampanyada stratejik yükleme ve teslimat oluşmadı. Doğal ekonomi kabulü açık olduğu için p58, yeni yayın ZIP’i ve dağıtım yok. [Görev](../../STRATEJIK-KAYNAK-PILOT0.md) · [Taslak PR #87](https://github.com/sarsiss12-dot/Star/pull/87)

## Kaynak ve oynanış

Görev HEAD’i `9fe380f93b2f1528df93fccf7358951e96beff8e`. Dayandığı #86 HEAD’i `5d630465ecf2e3f819d7afbcdbc61b4c28b77fbe`. Kanonik oynanabilir p57 `320bb9c853f058384922a8b97a9fbc3ce6959c27`. P0 kontrolü `11a3056688e899dd24d874ad1b3d13aea5baab92`. Ürün tabanında #85/#86’nın harita kökeni ve gerçek insan onayı düzeltmeleri tutuldu. Geniş keşif önceliği, paylaşılan görüşten liman açan deney ve sıradan mallar için acil Etki kargosu ürün tabanı dışında. Geliştirme dalı `codex/stars-stratejik-kaynak-pilot0`, son çalışma zamanı commit’i `595d9e9af86ac8817ba096dfd64073d81bb35b86`. Save8 v8, MP paket 4, protokol 1. [P0 tasarımı](../../research/stratejik-kaynak-pilot0/TASARIM.md)

| Malzeme | Yatak, teknoloji ve çıkarma | Uygulama ve peşin maliyet |
|---|---|---|
| Nulllit | Yaşanabilir gezegende koloni. Sıfır Noktası Malzeme Bilimi ve Nulllit Ocağı. Ocak 180 mineral, 30 alaşım, tam işgücünde ayda 1 Nulllit, olağan kuralla 3,2 enerji bakım. | Hiperkalkan Mühendisliği ve Zırhlı Gövdesi. Hiperkalkan Zırhlısı tabanda 330 alaşım + 4 Nulllit. Kalkan 270 → 335, enerji bakımı 78,3 → 83,5. |
| Aether Gazı | Gaz devi ve yörünge habitatı. Egzotik Akışkan Mühendisliği ve Aether Ayırıcısı. Ayırıcı 220 mineral, 35 alaşım, tam işgücünde ayda 1,25 gaz, 4,8 enerji bakım. Gaz devi sayısı yetersizse yaşanamaz dünyadaki anormal yatak kullanılır. | Gelişmiş Reaktör Katalizörleri. Reaktör 240 mineral, 45 alaşım, 3 Aether Gazı. Ayda taban 12 enerji ve 4 araştırma üretir, 1,6 enerji bakım. |

Yataklar ayrı bir tohum akışıyla, başlangıç kolonileri dışında ve farklı sistemlere dağıtılıyor. Klasik dünya, lüks konumları ve başlangıç RNG’si eşit kaldı. 100 sistemde 2’şer, 500 sistemde 11’er yatak hedefi. 100/404 ilk üretiminde gaz devi 0 olduğu için Aether çıkmadı. Anormal yatak kuralıyla aynı tohumda 2 Aether ve 2 Nulllit oluştu. Yatağın türünü doğrudan tarayan veya gezegene sahip oyuncu görüyor. Paylaşılan harita tek başına tarama sayılmıyor. Tesisin çıktısı sahibine ve işgücüne bağlı. Enerji ödenemediğinde ve muharebe sisteminde çıkarma duruyor. Fetih eldeki eski stoğu devretmiyor. Yeni sahibin araştırması varsa ayakta kalan tesis çalışıyor. Sekiz lüks eski bonus düzeninde. Yeni ikili ise fiziksel stok, peşin maliyet ve varış makbuzu kullanıyor. Standart gemi ve binalar stratejik madde gerektirmiyor. [Node kanıtı](evidence/stratejik-kaynak-pilot0/odak/stratejik_kaynak_pilot0.log.gz)

## Fiziksel lojistik ve kontrollü AI

- Yerel yük klasik üç sıçramalı ayak ve liman kuralını kullanıyor. Araştırılmış uzak seferde iki tarafın Galaktik Lojistik araştırması gerekiyor. Ticaret İstasyonu, yalnız stratejik konvoyun yetkili ikmal düğümü olabiliyor. Her iki taraf rotayı bilmeli. Yabancı ikmal için taşıyıcının geçerli liman hakkı olmalı. Normal mal, anlık stratejik takas ve rotasız sevkiyat uzun yola geçemiyor.
- 18 sıçramada 4 Nulllit, **48 enerji** yakıt ve yüklemeden makbuza **92,5 gün**. 500 sistemde 30 sıçrama, **72 enerji** ve **152,5 gün**. Eksik istasyon tamamlanana kadar ikinci hat kapalı kaldı. Oyuncu inşaat gemisiyle **270 mineral ve 58 alaşım** ödedi. Uzun hat yakıtı yüklemede kesildi. Savaş, izin iptali, ambargo, korsan ganimeti, işlem geri alma ve tekrar teslimin reddi hedefli testlerde doğrulandı.
- AI devlet 1 çıkarma araştırmasını seçti, tesisi ödedi ve sıfırdan 5 Aether üretti. AI devlet 3 taramadan önce bu tedarikçiyi seçemedi. Tarama sonrası kullanım araştırmasını tamamladı ve 3 Aether için **60 Etki** ödedi. Satıcıda 2 Aether kaldı. Alıcı tek makbuzdan önce stratejik stok almadı ve teslimde aldığı üçünü reaktöre harcadı. Rotasız ve Etki rezervi altındaki teklifler reddedildi. Normal korvet kullanılabilir kaldı. [Hedefli 9 test ve ham miktarlar](evidence/stratejik-kaynak-pilot0/odak/stratejik_kaynak_pilot0.log.gz)
- İki rakip AI aynı Nulllit tesisini sırayla gerçek `captureSystem` yoluyla ele geçirdi. İlk fetihte satıcıda 4, araştırmasız yeni sahibinde 0 kaldı. Yeni sahip araştırmayı açınca 1 üretti. Sistem geri alındığında önceki stoklarda transfer olmadı ve yeni aylık birim tekrar ilk sahibine yazıldı. [Fetih kanıtı](evidence/stratejik-kaynak-pilot0/fetih.json)

AI satın alma denemesi birim başına 20 Etki, en çok 150 günlük tahmini varış, mevcut ortak rota bütçesi ve ekonomik emniyet kapıları kullanıyor. Yerleşik üretici, açık tesis emri veya yoldaki ithalat ikinci siparişi önlüyor. 30 sıçrama insan taraflı kontrollü lojistik kanıtıdır. AI’ın uçtan uca uzak alışı ve kullanımı 18 sıçramada doğrulandı.

## Doğal kampanya

Karşılaştırma aynı yeni galaksi ve başlangıç Save8’iyle. `kapalı` kolunda yalnız pilot AI kararları kapalı. 100/11 kapalı kol doğal olarak 198. ayda bitti ve açık kol 240 ayı tamamladı. Diğer çiftler 120 ayı tamamladı. P57 arşivi ayrı klasik regresyon referansıdır. P57 ile farklar, ortak kabul edilen A+B tabanı ve diğer oyun olaylarını da içerir.

| Sistem / tohum | Ortak ay | Klasik teslimat, kapalı → açık | Koloni | Gemi | Pilot AI ile ilk RNG ayrışması |
|---|---:|---:|---:|---:|---:|
| 100 / 11 | 198 | 380 → 380 | 53 → 54 | 520 → 513 | gün 5.640 |
| 100 / 99 | 120 | 2 → 2 | 26 → 26 | 245 → 245 | yok |
| 100 / 404 | 120 | 125 → 125 | 40 → 40 | 252 → 252 | yok |
| 500 / 11 | 120 | 8 → 8 | 64 → 64 | 626 → 626 | yok |
| 500 / 23 | 120 | 54 → 50 | 78 → 88 | 581 → 596 | gün 2.760 |
| 500 / 404 | 120 | 12 → 12 | 78 → 76 | 565 → 619 | gün 2.940 |

100/11’de RNG ayrışması, devlet 1’in Nulllit çıkarma araştırmasını tamamladığı ayda görüldü. 500/23 ve 500/404’te ilk ölçülebilir devlet farkı, gün 2.520 ve 2.910’daki çıkarma araştırmalarıydı. 500/11’de gün 1.800’de örneklenen Save8 ayrıştı, RNG ve gözlenen devlet ölçüleri eşit kaldı. Kayıt farkına yol açan ilk alan ham aylık özetten belirlenemedi.

500/23 devlet 6 ve 500/404 devlet 13 kendi Nulllit ocaklarını çalıştırdı. Sırasıyla 18 ve 8 üretici-ayda tam bir siparişe yetecek stok vardı. Her iki kampanyada da uygulama araştırmasını tamamlayan AI görülmedi. 100/11’de devlet 8 gün 6.300’de Aether çıkarmaya başladı, 7.170’te uygulama araştırmasını tamamladı. Üretici 15 ay boyunca bir siparişlik Aether tuttu. Altı kampanyanın aylık gözlemlerinde, üreticiden farklı, gerekli araştırmayı tamamlamış, kendi tesisi olmayan ve açığı mevcut üretici stoğuyla karşılanabilecek alıcı sayısı **sıfır**. Bu ön eleme rota, fiyat ve güncel istihbaratı değerlendirmeden yapıldı. Dolayısıyla bu örneklerde talep ve arz aynı ayda buluşmadı. Sözleşme, yükleme, teslimat ve özel tasarım çıktısı sıfır kaldı. Tedarik tekeli veya aşırı askerî avantaj hakkında yeterli doğal kanıt yok. [Kampanyalar, devlet başına ilk olaylar ve klasik ekonomi](evidence/stratejik-kaynak-pilot0/kampanya/ozet.json)

Eşlenmiş pilot kollarında yaşayan devlet sayısı, federasyon türlerinin dağılımı, savaş tarafı ve kaynak krizi devlet-ay sayısı altı tohumda aynı kaldı. 500/23’te toplam araştırma 198 → 200, 500/404’te 182 → 181. Aynı iki tohumda toplam mineral stoku sırasıyla yaklaşık 6.381 arttı ve 2.192 azaldı. İki koşuda da stratejik alışveriş gerçekleşmediği için bu farkları ticaret getirisi olarak saymadım. Ayrı p57 arşivine göre klasik teslimatlar 100 sistem tohumlarında `556 → 380`, `34 → 2`, `164 → 125`, 500 sistemde `0 → 8`, `53 → 50`, `6 → 12`. P0’da tutulan A+B güvenlik değişikliklerini de içeren bu karşılaştırma pilot AI’ın tek başına etkisini ölçmüyor. [Özdeş ay ve p57 özetleri](evidence/stratejik-kaynak-pilot0/kampanya/ozet.json)

### Büyük galakside talep neden açılmadı?

Stok oluşan 500/23 ve 500/404 kampanyaları gözlemciyle tekrarlandı. Başlangıç ve bitiş Save8 özetleri önceki koşuyla birebir eşleşti. Tam siparişlik stok bulunan aylarda, kendi ocağı ve dört Nulllit’i olmayan diğer AI’lar incelendi. Aşağıdaki çift-aylar aynı çiftin farklı aylardaki kararlarını içeriyor.

| Tohum | Çift-ay | İki tarafta liman | Diplomatik kapı açık | AI tedarikçiyi meşru olarak görebiliyor | Hiperkalkan araştırması tamam |
|---|---:|---:|---:|---:|---:|
| 23 | 311 | 306 | 54 | 1 | 0 |
| 404 | 128 | 128 | 32 | 0 | 0 |

439 çift-ayın tamamında alıcıda Zırhlı ön araştırması eksikti. 136 çift-ayda Kalkan ön araştırması da eksikti. Tek görünür eşleşme 500/23’te gün 3.180, satıcı 6 ve alıcı 10. Alıcı o ay ekonomik emniyet kapısını da geçemedi. Rotayı veya fiyatı gevşetmek bu eşleşmelerde tek başına talep oluşturamazdı. Sonraki dar deney, ön araştırmalar ve bütçe meşru biçimde hazır olduğunda bilinen tedarikçinin kaç ay boyunca açık kaldığını ölçmeli. [Gözlemci](../../research/stratejik-kaynak-pilot0/tedarik-gozlemi.js) · [Kampanya kanıtı](evidence/stratejik-kaynak-pilot0/kampanya/tedarik-ozet.json)

## Multiplayer, Save8 ve performans

| Chromium | Geçen / kalan | Kanıt |
|---|---:|---|
| Ticaret `TR`, host ve iki misafir | **8 / 0** | Yabancı transit onayı, gerçek teklif ve kabul, yoldaki konvoyla Save8 ve relay yeniden başlatma, yeni odaya dönüş, bir makbuz, tersanede tek ödeme ve yanlış devlet emrinin reddi. AI teklifini misafir önce reddetti ve stoklar değişmedi. İkinci teklifte tek seferde 80 Etki ödedi, dört Nulllit varışta bir kez eklendi. |
| 100/9, 8 dakika | **4 / 0** | 310 örnek, kapalı pencerede donma 0. Bağlantı kaybı, harita ve sensör aynası. Normal ticaret dünyasında çalıştı. |
| 500/16, 15 dakika | **4 / 0** | 568 örnek, kapalı pencerede donma 0. Kontrollü dört Nulllit sevkiyatı bir makbuzla geldi, misafirin gemi siparişi kabul edildi ve stok sıfıra döndü. |
| Yatay dokunmatik 800×360, 844×390, 901×411 | **18 / 0** | Üç boyutta +1/+4 miktar seçimi, klavye açılmadan işlem, eksik stok ve rotasız ret. |
| Klasik `TZ`, `H`, `J` | **8 / 0**, **3 / 0**, **5 / 0** | İki liman sahibinin onayı, kısmi onayda ödeme olmaması, izin yenileme, relay ve yeni oda, misafir aynası ve yinelenen emir sonrası tek ödeme. |

İlk AI→misafir denemesi `pact`/`intel` sözlüğü kurulmadan başladığı için fikstürde durdu (7/1). Aynı iddia, düzeltilen önkoşulla yeniden test edildi (8/0). Fiziksel Android, LAN, uzak internet ve canlı Render **NOT RUN**. [Chromium günlükleri ve ayna verileri](evidence/stratejik-kaynak-pilot0/mp/)

p53 (`1dec7046fa843203e94fb74ab2733e7e04bf3738`) ve p57 (`ec0fa3b72c65b2a2a7cd1f8143da6e99fbd4cb28`) Save8/MP4 paketleri mevcut konvoyla açıldı. Rota, makbuz, klasik kaynak hareketi ve RNG eski motorla aynı. P0 kontrolüyle aynı eski Save8’ler üçer ay ilerletildi. 100/120, 500/120 ve 500/180 girdilerinde dokuz kontrolün tamamı Save8 baytı ve RNG olarak eşit. 18 sıçramalık yeni Save8 iki kez yüklenip devam ettirildi ve yine birebir aynı kayıt/RNG verdi. Stratejik konvoy taşıyan yeni kayıt eski p57’de reddedildi ve açık dünya bayt olarak korundu. Chromium oturumlarında bütün istemciler aynı pilot kaynağını kullandı. Karışık p57–pilot istemci oturumu **NOT RUN**. [Eski paketler ve geri yükleme reddi](evidence/stratejik-kaynak-pilot0/eski-kayit.json) · [P0 eşdeğerlik izleri](evidence/stratejik-kaynak-pilot0/save8/) · [Kaynak manifesti](evidence/stratejik-kaynak-pilot0/manifest.log)

| Eski Save8 | CPU medyan p57 → pilot, ms | CPU p95 p57 → pilot, ms | ABBA p95 | A/A p95 |
|---|---:|---:|---:|---:|
| 100/9 ay 120 | 245,80 → 238,62 | 290,66 → 288,45 | −%0,76 | +%2,49 |
| 500/16 ay 120 | 1.210,14 → 1.203,30 | 1.595,55 → 1.605,61 | +%0,63 | +%0,52 |
| 500/16 ay 180 | 3.136,39 → 3.117,04 | 3.917,71 → 3.843,59 | −%1,89 | +%7,31 |
| 500/16 ay 180 tekrar | 2.867,81 → 3.078,39 | 3.332,29 → 3.423,91 | +%2,75 | −%1,61 |

Her kolda 16 örnek, ısınma ve aynı girdi. Üç girdide p57 ile RNG aynı. Bayt eşdeğerliği yukarıdaki P0 kontrolüne ait. Ay 180 ilk A/A sonucu gürültü sınırını aştı. Tekrarda medyan yaklaşık %7,34 arttı ve p95 +%2,75 ile %5 sınırının altında kaldı. Ölçümler eski Save8’lerle normal simülasyonun CPU maliyetini kapsıyor. [İlk ABBA/A/A](evidence/stratejik-kaynak-pilot0/perf/abba.json) · [Ay 180 tekrarı](evidence/stratejik-kaynak-pilot0/perf/abba-m180-tekrar.json)

Ek ölçümde 500/23 ay 120 yeni pilot Save8’i kullanıldı. Girdi gerçek Nulllit üretimi içeriyor. Kontrolde yalnız stratejik AI kararları kapalıydı. İlk 16 örnekte p95 +%8,94, A/A +%11,58. 24 örnekli tekrarda p95 −%3,17, A/A +%3,04 ve medyan +%0,81. İki deneyde Save8 ve RNG eşit kaldı. Bu ölçümde %5 üzeri bir gerileme tekrarlanmadı. Çok sayıda eşzamanlı stratejik konvoyla CPU stres testi **NOT RUN**. [Yeni pilot girdisi](evidence/stratejik-kaynak-pilot0/perf/etkin-s500-23-m120.save.gz) · [İlk ölçüm](evidence/stratejik-kaynak-pilot0/perf/abba-etkin.json) · [Tekrar](evidence/stratejik-kaynak-pilot0/perf/abba-etkin-tekrar.json)

## Node regresyonu

| Bütünleşik koşu | Paket | Assertion PASS | Assertion FAIL |
|---|---:|---:|---:|
| #86 arşiv referansı | 258 | 6.894 | 47 |
| İlk pilot taraması | 258 | 6.887 | 62 |
| Son pilot taraması | 258 | **6.903** | **46** |

Son tarama `2d3ceb58bac4c886908223860940bd82face2d8a` üzerinde Node 24.22.1, bir işçi ve paket başına 180 saniye sınırıyla çalıştı. 236 paket PASS. 12 paketteki 46 FAIL, #86 referansındaki aynı paket ve iddialardı. #86’da zaman aşımına düşen donanma paketi 8/0 tamamlandı. Ayrı sabit eski kaynak kökleri gerektiren on tarihsel eşdeğerlik paketi iki taramada da **NOT RUN**. [Son ham özet](evidence/stratejik-kaynak-pilot0/node/son-ozet.json) · [Paket farkları](evidence/stratejik-kaynak-pilot0/node/paket-farki.json) · [Ham paket günlükleri](evidence/stratejik-kaynak-pilot0/node/son-paketler.tar.gz)

İlk koşuda görülen 16 yeni test hatası eski harita kilidi, klasik galaksi ve bina paneli fikstürü, katalog boyutu ve PERF.1 kaynak sabitlemesiyle ilgiliydi. Klasik panel aynı pilot kapalı dünyada tam eylem ve fiyat eşitliğiyle tekrarlandı. Dört pilot teknolojisi tekil çizim testine alındı. PERF.1 koruması yalnız incelenen değişiklikleri tersine çevirdi ve kaynak mutasyonunu reddetmeye devam etti. `faz96h31` içindeki tarihsel `ai.js` kilidi referansla aynı 14/1 kaldı. Ürün dışında tutulan #86 normal Etki kargosu testleri, kendi sabit kaynak kökünde ayrıca 8/0 geçti. [İlk ham özet](evidence/stratejik-kaynak-pilot0/node/ilk-ozet.json) · [Hedefli tekrarlar](evidence/stratejik-kaynak-pilot0/odak/)

Pilot **9/0**, klasik kargo **36/0**, transit MP **11/0**, sensör/temas **5/0**, işlem güvenliği **534/0** hedefli koşularda. İlk başlatıcıda `spawnSync git EPERM` nedeniyle oluşan yarım koşu bütünleşik sayaca dahil edilmedi. [İlk ortam hatası](evidence/stratejik-kaynak-pilot0/odak/node-ortam-ilk.log)

## Teslim ve yayın kararı

**KISMEN.** İki stratejik malzeme ve ücretli üretim pilotu geliştirici dalında, taslak PR #87’de teslim edildi. Geliştirme kaynağının 19 manifest girdisi doğrulandı. Yayın kimlikleri `96h10p57 / MP.8.9b56` olarak kaldı. Doğal uzak ithalat ve kullanım eşiğine ulaşılamadığı için yeni sürüm, ZIP, ZIP SHA-256/CRC32 ve dağıtım hazırlanmadı. Açık kanıtlar, doğal alıcı talebi, art arda çoklu stratejik konvoy yükü ve raporda listelenen fiziksel saha koşulları. [Taslak PR #87](https://github.com/sarsiss12-dot/Star/pull/87) · [Devir](CODEX-STRATEJIK-KAYNAK-PILOT0-DEVIR.md)
