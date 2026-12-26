# Kültür V3 oynanış denetimi

Kaynaklar #138 çalışma zamanı, kalite adayı ve [V3 tasarımı](https://github.com/sarsiss12-dot/Star/tree/4c3bdc2737e3a58f39b45f7586d8bbcd0dc6790b/reports/codex/kultur-medeniyet-v3). [Makinece çıkarılan 77 satır](evidence/kultur-v3-kalite0/katalog.json) her düğüm için K bedelini, benimseme süresini, önkoşulu, oyuncuya gösterilen yürürlükteki etkiyi, kültür komutlarını, bağlı varlıkları ve kilidin gerekçesini içerir. 61 düğüm uygulanmış durumda. Bunların üçü (BE1–3) ayrıca stratejik materyal ayarını ister. Aşağıda sıklık, mekanizmanın kullanım koşuludur. Doğal kullanım oranı ölçülmedi. AI kültür benimsemez. Mevcut AI, oyuncudan gelen uygun masa teklifine kendi kararıyla katılabilir.

## Düğüm düzeyinde denetim

| ID | Olağan alternatif veya karşılık | Kullanım koşulu ve kalite kararı |
| --- | --- | --- |
| E0 | Ticaret ve ekonomi panelleri | Her ay görülebilir. Mevcut bilgiye ikinci bir giriş. İleride bir taşınabilir teklif taslağı veya izinli yedek eşleştirme açmalı. |
| E1 | Elle başka uçtan yeni sözleşme | Liman kaybında. İmzalı iş için gerçek alternatif. Yedek uç izin ve kapasiteyi tekrar geçer. |
| ET0 | Olağan ticaret paktı | 12 sınırına gelince. Gemi, kira ve ücret var. Etkin hat kapasitesi kiralamaya dönüşmesi gerekli. |
| ET1 | Temsilciyi limanda bırakmak | Süren kirada. Gemiyi serbest bırakır. Ayda 8 E karşılığında depo ve aktarma henüz yok. |
| ET2 | Mevcut düzenli ikili kargo | Aylık ithalat açığında. Adayda gerçek teklif ve yük. Mevcut normal ticaretle aynı hacimde eş ekonomik sonuç. |
| ET3 | Yedek liman, rota, yerli üretim | Konvoy kaybında. Gerçek teminat aktarımı var. Yük yerine yalnız Etki karşılar. |
| ET4 | Ayrı ikili sözleşmeler | Kilitli. Aracı, tacirlerin iki ayrı izni ve gerçek teslimiyle ücret alabilmeli. |
| EF0 | Normal üretim ve stok planlaması | Sürekli ihracatta. Ayrılan üretim önceliği sağlar, diğer ihtiyaçtan düşen pay görünmeli. |
| EF1 | İş gücü ve kriz ayarları | Enerji krizinde. Sanayiyi koruma bedeli bilim kaybı. Enerji 40 geri kazanılıyor mu, ölçülmeli. |
| EF2 | Dökümhane ve tüketim fabrikası | 90 günlük siparişte. Bir parti 90 M + 40 E → 22 A veya 36 TM. Ay karşılığı 30 M + 13,3 E → 7,3 A veya 12 TM. Slot ve bakım dahil olağan fabrika ile başa baş karşılaştırılmalı. |
| EF3 | Harcanabilir rezervi elle tutmak | Açığı takip eden aylarda. Tasarruf değil, 120 E koruma. Birikimin engellediği kriz ile kaçan yatırım ölçülmeli. |
| EF4 | Bağımsız fabrikalar | Kilitli. Üç partinin tek alıcı için bağlantılı üretimi önerilir. |
| A0 | Savaş Merkezi ve filo paneli | Her harekâtta bakılabilir. Yalnız bilgi. Eksik ikmale hazırlık emri anlamlı olur. |
| A1 | Yerel tersane ve doğal ikmal | Uzun seferde. 50 M + 30 E fiilen yollanır. Kargoyu kesmek mümkün. |
| AT0 | Bombardıman ve kara ordusu | Savaşta. Son garnizonu kırmadan orduyu bekler. Cepheye varış avantajı ölçülmeli. |
| AT1 | Geleneksel kuşatma filosu | Tahkimli hedefte. Yük, yanındaki donanma ateşiyle sınırlı. Ayrışan hedef veya geri çekilme karşılık. |
| AT2 | Filoları elle aynı anda yollamak | Çok filolu cephede. En çok üç filoya zamanlama, rota bloke olursa bekler. |
| AT3 | A1 yedek kargosu | İşgalden sonra. Cephe deposu 90 gün. Mülkiyet değişince ikmal kapanır. |
| AT4 | Ağır filo ve kuşatma | Kilitli. Titanın rolü görünür, tek cephe yarma penceresi olmalı. |
| AK0 | Standart devriye bölgesi | Savunma cephesinde. Üç sistemi ilişkilendirir. Filo bağlamanın fırsat maliyeti var. |
| AK1 | Platform ve yerel filo | Uygun savaş hedefi oldukça. Bir sıçrama, 15 gün hazırlık. Kapsam dışında manevra yapılabilir. |
| AK2 | İkinci yerel savunma hattı | Röle ve canlı görüş varsa. İkinci sıçrama pahalı; röle kaybı erişimi keser. |
| AK3 | Yedek filo | İstasyon kaybında. 45 gün emri tutar. Yalnız seyrek düşüşe karşı alınır. |
| AK4 | Birkaç bağımsız kale | Kilitli. Aynı hedefte üst üste ücretsiz hasar yerine devredilen ateş hakkı. |
| B0 | Teknoloji ağacı | Düzenli bilgi, tek başına oyun etkisi yok. Standart teknolojilerle erken canlı ölçüm fırsatı test edilmeli. |
| B1 | Olağan bilim gemisi | Özel alan kurulacaksa. 30 gün saha ölçümü gerçek altyapı önkoşulu. |
| BB0 | Fiziksel hiperhat, röle, kapı | Dolambaçlı ve izinli rotada. Süreli Warp, 12 gün savunma açığı. |
| BB1 | Canlı keşif veya sensör paylaşımı | Sınır seferi öncesi. 15 günlük geçerli gözlem, sonra 60 gün pencere. |
| BB2 | İzinli fiziksel konvoy | Kilitli. Aynı filo hareketinin kopyası olmadan sivil hat dışı yük. |
| BB3 | BB0 normal profil | Dolambaçlı seferde. Ya ilave menzil ya düşük enerji. Birlikte verilmiyor. |
| BB4 | Müttefik yıldız kapısı erişimi | Kilitli. Beklenen özgün değer süreli müttefik ikmal buluşması. |
| BE0 | Genel fizik araştırması | İleri deneyde. 1.550 B ve tesis gerektirir. Tek başına ekonomik dönüş yok. |
| BE1 | Standart kalkan ve toplar | BE2 beslemesi için. 50 E/15 M + 1 AE veya N. Yatağa erişim engeli. |
| BE2 | Bombardıman ve kalkan kuşatması | Hedef koloni eldeyken. 20 gün toparlanma kesintisi. Alandan çıkmak veya gemiyi vurmak mümkün. |
| BE3 | Bölgeden uzaklaşma veya alan gemisini vurma | Yalnız BE2 baskısında. BB Warp inişine bugün etkisi yok. Çok dar kapsam. |
| BE4 | Dağıtık yerel kuşatma | Kilitli. Sivil geçişe de gözlenebilir yan etki ve yerel karşılık gerekir. |
| BS0 | Organik büyüme, olağan robotik | Nüfus darboğazında. 90 günlük sentetik nüfus; ayda 1,2 E. Enerji krizi karşı maliyet. |
| BS1 | Savaşçı ile hedefe gitme | Düşman iki sıçramada. 6 yük × 22 azami hasar. Nokta savunması veya hedefi kaydırmak karşılık. |
| BS2 | Tersanede bekleyip onarım | İleri cephede. 10 gövde başına 8 E/3 M/2 A. 100 gövde/ay, iki filo. |
| BS3 | Genel nokta savunması | Drone baskısında. Ayda altı yük, önleme başına 6 E/2 A. Dron kullanmayan dünyada seyrek. |
| BS4 | Titan, Drone Ana Gemisi | Kilitli. Leviathan, çekirdek hattına bağlı hareketli bakım ve kontrol; doğrudan topçu rolü ayrılmalı. |
| I0 | Standart inşaat paneli | Bilgi tekrarı. Sıralı malzeme/işçi planı potansiyeli var. |
| I1 | İnşaat gemisi ve normal stok | Teslim gecikmesinde. Modül 60 M/20 A'yı önceden yanına alır; harcanmamış modül olmadıkça indirim yok. |
| IY0 | Yaşanabilir koloniyi keşfetme | Uygun gezegen bulunursa. Fiziksel etüt, 30 gün ve 45 E. |
| IY1 | Doğal yaşanabilir koloni | 12 aylık yeni habitat ve Aether erişimi. Kapasite 5. Güvenlik ve ikmal karşı maliyet. |
| IY2 | Başka koloniden destek ve rezerv | Krizde. 40 kaynak önceden ayrılır. Küçük istasyonda daha etkili. |
| IY3 | Birden çok küçük habitat | 5 → 10 nüfus ve bir yapı yuvası. Az yerleşimli dünyada doğrudan değer. |
| IY4 | Bağımsız habitatlar | Kilitli. Komşu habitatların ortak ikmaline bağlı gerçek yörünge kolonisi önerilir. |
| IM0 | Normal inşaat alanı seçimi | Mega zincirinde. İki hedefi doğrulayan ücretli ön adım. Tek başına bonus yok. |
| IM1 | Normal alaşım alımı | Proje veya gemi başına 12 A azaltma için 40 M/20 E. Girdi fiyatı yüksekse zararlı. |
| IM2 | Enerji kolonisi veya jeneratör | Net +32 E/ay ve yerel bütçe. Ölçeklenirken altyapı ve sahiplik korunmalı. |
| IM3 | İkinci tersane | Bir ağır siparişi havuza taşıyor. Asıl tersanenin yeni iş alması halinde net kapasite. |
| IM4 | Seri bağımsız hedefler | Kilitli. Yerel üretim ve en az bir ek biten ağır siparişle kanıtlanmalı. |
| D0 | Diplomasi Merkezi | Tekrar bilgi. Gerçek şartlı kabul tek komutla yapılırsa giriş değer kazanır. |
| D1 | Üç ayrı ikili antlaşma | En az üç aday varsa. İmza atomik, her tarafın reddi etkili. |
| DA0 | Tarafların olağan barışı | Bilinen üçüncü taraf savaşında. Rızalı arabuluculuk. 30 Etki elçi maliyeti. |
| DA1 | Saldırmazlık paktı | 180 gün teminatlı caydırıcılık. İki devletin yatırımı gerekiyor. |
| DA2 | DA0 veya ayrı görüşmeler | Çok aktörlü savaşta. Bütün çiftlerde ortak barış. Tek ret paketi bozar. |
| DA3 | İkili transit ve ambargo menüsü | Koridor açılacaksa. İki rızalı taraf ve gerçek süre. |
| DA4 | Çok taraflı barış konferansı | Kilitli. Başlangıçta ayrı şartlı, denetlenebilir güvence. |
| DH0 | Teklif masası | Uygun takasta. Şartlı siyasi karşılık; pazarlık ve alternatif alıcı karşılık. |
| DH1 | Ayrı ambargolar | Bunalımda. Müttefikler kendi ambargolarını bağımsız atar. Yedek hat yaptırımı zayıflatır. |
| DH2 | Kendi pazarlığında transit | Rakip hattı kesmek gerekirse. 55 Etki, ret mümkün, savaş kendiliğinden çıkmaz. |
| DH3 | Karşı teklif | Kilitli. Teyitli AI kültür teklifi olmadığı için karşı tetikleyici yok. |
| DH4 | Pakt ve federasyon yasası | Kilitli. Gerçek taviz ve tek sözleşme etrafında süreli baskı. |
| S0 | Harita sensörü ve istihbarat paneli | Bilgi sunumu. Görüş yetkisini değiştirmez. |
| S1 | Bilim keşfi ve casusluk | Yasal yabancı hedef varsa. Ajan 60 gün meşgul, çıktı sahibine özel. |
| SH0 | Normal keşif gemisi | Düşman ağ boşluğu varsa. Yerel sensörle karşılaşınca görünür. |
| SH1 | Devriye ve normal sensör | 45 günlük gerçek geçiş kaydı. Rota değişirse yatırım boşa düşer. |
| SH2 | Yakın canlı görüş | Sızma varsa. Kısa ve maliyetli tespit/bastırma, yasal görüş alanı içinde. |
| SH3 | Filo devriyesi | Kilitli. Sahte işaret korsanın seçiminde gerçek ağırlık kazanana kadar değer yok. |
| SH4 | Birkaç ayrı sızma gemisi | Kilitli. Koridor başına bilgi ve duyarlı karşı tarama. |
| SM0 | Standart casus yerleştirme | Ajan ve 60 günlük erişim varsa. Sonraki operasyon zemini. |
| SM1 | Abluka ve askerî müdahale | Kritik tesis varsa. 45 gün işlev kaybı, yakalanma ve alternatif rota karşılığı. |
| SM2 | Geleneksel sahte kanıt | Geçerli delil varsa. 90 günlük sınırlı ilişki etkisi, soruşturma geri alabilir. |
| SM3 | Karşı istihbarat | Çözümsüz operasyonlarda. 30 gün ve 30 Etki ile bir fail incelemesi. |
| SM4 | Ayrı sabotaj ve sorgu | Kilitli. Bir tesis, ispat zinciri ve zamanında karşı hamle. |

## 13 uzmanlıkta seçim ve ölçek

| Dal | Seçim nedeni ve kardeşin üstün olduğu durum | Küçük → orta → büyük devlet | Sonraki kanıt |
| --- | --- | --- | --- |
| ET | Sürekli dış açık ve iki erişilebilir ortak. Üretim girdisi ucuzsa EF. | Tek kiraya kırılgan → iki uç ve alternatif → üç taraflı koridor. | İşletme net E, kira kesintisi, bütün partilerde gerçek teslim. |
| EF | Ucuz girdiyi dönüştürmek ve tek üretim açığını kapatmak. Güçlü paket ithalatı varsa ET. | Slot maliyeti yüksek → parti uygulanabilir → darboğaz kalmayabilir. | EF2 ile gerçek ikinci fabrikada 12/24 ay net çıktı ve bakım. |
| AT | Tahkimli hedefe ulaşabilen sefer. İki cephesi savunmasızsa AK. | Kuşatma gemisinin bakımı ağır → hedef başına bir görev → komuta maliyeti yayılır. | Kuşatma günü kazancı, filo kaybı ve ikmal. |
| AK | Az sayıdaki kritik sınırı koruma. Uzak hedef ve sürekli taarruz varsa AT. | Merkez riski yüksek → röleyle iki uç → yaygın kapsama pahalı. | İki topun aynı hedefte maliyeti ve ateş payı, manevra ile karşılık. |
| BB | Fiziksel yol uzunsa erişim kazanımı. Sürekli nüfus getirisi için BS. | Gidiş dönüş bütçesi kısıtlı → rota seçimi → müttefik ikmal ağı potansiyeli. | Warp sonrası filo kaybı, sivil koridorda gerçekleşen taşıma. |
| BE | Tahkimli sabit cephe ve malzeme varsa. Hızlı dağınık savaşta BB veya BS. | Araştırma + nadir mal ağır → tek hedefte üstünlük → çok sahada maliyet çarpanı. | BE3 için iniş uyarısı ve hazırlıklı karşı tedbir. Genel Warp yasağı verilmesin. |
| BS | Nüfus, bakım ve dron seçenekleri. Enerji darsa BB, tahkimli tek hedefte BE. | Az nüfus hızlı fayda veya enerji krizi → tamir erişimi → Leviathan sefer desteği. | Nüfus başına net E/yiyecek, drone önleme/hasar, gerçek onarım maliyeti. |
| IY | Doğal gezegen az ve Aether erişimi gerekli. Sipariş yoğunluğunda IM. | Yeni koloni değerli → kapasite 10 ile büyüme → çoklu lojistik/koruma gerekir. | Normal koloninin fırsat maliyeti, habitat başına pop, Aether teslimi. |
| IM | Kalifiye tesisler ve uzun kuyruk. Boş yaşanabilir bölgede IY. | Etüt + metal zor → kolektör işler → gerçek üretim/işgücü kazanımı. | 12 ayda tersane ve havuz toplam bitişi; aktarılan iş ayrı. |
| DA | Çatışma kesintisini güvence bedeliyle azaltma. Etkili pazarlık gücü varsa DH. | Rıza ve Etki tek cephede yeter → konferans → çok aktörlü arabuluculuk. | Savaş süresi, teminat bütçesi, tarafların ayrı kararı. |
| DH | Yaptırım ve taviz ağı. Ulaşılabilir ortak ve savaş yorgunluğunda DA. | Alternatif koridor yoksa zayıf → seçici baskı → müttefik rızası sınırlayıcı. | Tavizin gerçek stok/rota sonucu ve hedefin karşı teklifi. |
| SH | Gizli rotadan meşru veri. Önceden bilinen kritik tesise SM. | Bir gözlem rotası → iki açık sızma fırsatı → birden çok sensör koridoru. | Bilgi sonrası rota değişikliği, normal devriyenin kesme oranı. |
| SM | Tam yeri bilinen bir hedefe süreli etki. Bilgi açığında SH. | Tek ajan riski → kritik tesise zamanlı saldırı → iz ve karşı soruşturma yükü. | Tesis kesintisinin gerçek üretim/teslim etkisi ve failin kanıt süresi. |

## 13 zirve için test edilecek özgün değer

Her satır 300 K / 18 ay ek zirve ve standart 670 K / 42 benimseme ayı zincirini varsayar. Yapı, varlık ve işletme harcaması ayrıca ölçülür. Aşağıdaki örnekler tasarımdır. Düğümler kilitli.

| Zirve | Özgün sonuç ve örnek | Karşılık ve kabul ölçüsü |
| --- | --- | --- |
| ET4 Galaktik Ticaret Birliği | Bir merkez A'dan Mineral, B'den Yiyecek taşır. İmzalı erişim ve iki teslimden sonra aracılık ücreti alır. İlk deneme bir operasyon, tek hat çifti. | Ambargo veya ucuz rakip liman. Toplam mal korunarak pozitif net E ve ödeyenden tek tahsilat. |
| EF4 Sanayi Konsorsiyumu | Bir fabrikadaki doğrulanmış yedek kapasiteyi diğer tesisteki gerçek girdi partisiyle bir son siparişe bağlar. | Girdi kesme veya normal üretim. 12 ayda artı teslim edilebilir üretim. |
| AT4 Yıldız Sefer Kuvveti | Pahalı Titan kuşatmaya tek, görünür yarma penceresi açar. Kullanmak için ek gerçek filo ve ikmal gerekir. | Garnizonu dağıtmak veya ikmali kesmek. Normal Titan/kuşatma ile aynı güçte gün ve kayıp ölç. |
| AK4 Kale Şebekesi | Bir komuta merkezi seçili dost sisteme var olan ateş hakkını devreder. Hedef ağırlaşınca yeni atış sayısı üretmez. | Kapsam dışı manevra ve röle vurma. Aynı hedefte üst üste ateş sınırı. |
| BB4 Boyutsal Sefer Ağı | Bir geçici çapa uygun, imzalı ikmal yükünü açık ağırlık ve süre kotasıyla randevuda aktarır. Yıldız kapısı gibi bütün filoları geçirmez. | Çapa devri, abluka, izin çekme. Tek mal hareketi ve doğru yasal alternatif. |
| BE4 Tekillik Kumandası | Tesisler iki komşu göstergeyi tek, yerel ve süreli alana bağlar. Dost kargo da giriş gecikmesini görebilir. | Besleme gemisi ve reaktör kaybı. Hazırlık uyarısı ve süre sonu ayrı kontrol. |
| BS4 Kolektif Makine Bilinci | Leviathan hasarlı filosuna sürdürülebilir saha bakımı ve drone komut rölesi verir, çekirdek bağlantısı kesilince görev daralır. | Çekirdek/enerji hattını kesme, nokta savunması. Titan'a karşı hasar üstünlüğü gerektirmeden onarım/ikmal ölç. |
| IY4 Yörünge Uygarlığı | Yeni gerçek sakin ve yörünge desteğiyle düşük kapasiteli iki mevcut habitatın arzını planlar. | Ticari abluka veya düzenli koloni. Yerli gıda/enerji bilançosu ve kalıcı nüfus. |
| IM4 Galaktik Sanayi Tezgâhı | İkinci gerçek iş yuvasında ağır sipariş üretir. Birinci tersane aynı anda kendi işiyle devam eder. | Girdi kesme ve standart tersaneler. İki kuyrukta toplam bitiş sayısı. |
| DA4 Galaktik Barış Kongresi | Taraflar şartlı takvim onaylar ve önceden belirlenen ihlalde gerçek teminat çözülür. | Ret, tek tarafın geri çekilmesi. Barış süresi ve kayıp teminat ayrı. |
| DH4 Galaktik Güç Mutabakatı | Bir ticaret koridoruna, önerilen bedelli ve süreli siyasi yükümlülük. | Karşı teklif, farklı hat veya ambargo. Etki maliyeti, tavizin ve ikamenin gerçekleşmesi. |
| SH4 Sessiz Koridor Ağı | İki meşru gözlem ucu tek konvoyu izler. Konvoyun görünürlük durumu iki tarafın kanıtıyla değişir. | Yerel tarama ve rota değişimi. Yetkisiz tarafa hiçbir gizli hücre akmamalı. |
| SM4 Gölge Denge Operasyonu | Bir gerçek sabotajdan sonra teyitli şüpheye dayanan ikinci diplomatik seçenek. | Karşı delil ve tesis yedeği. Yanlış fail etkisi geri alınır; tek gerçek kesinti. |

## 15 sentez için ön tasarım

Her satır 360 K / 24 ay ek sentez ve iki zirve ister. Toplam 1.700 K. Örnekler birer dar ölçüm düzeneğidir. Her oyuncu kendi onayını verir. Kilitler açık teklif olarak sunulmamalı.

| ID | Örnek özgün sonuç ve standarttan fark | Karşı hamle ve birincil kanıt |
| --- | --- | --- |
| X01 Ekonomi + Askerî | Gerçek gıda/enerji teslimi sonrası bir cephe takviyesi için rezerve yük. Sıradan müttefik çağrısında fiziksel koşul yok. | Bacağı kes. Sipariş ancak gerçek tek teslimden sonra açılsın. |
| X02 Ekonomi + Bilim | Bilinen tasarım için ücretli tek prototip ve test değerlendirmesi. Teknoloji topluca kopyalanmaz. | İmza reddi veya kıt parça. Gerçek sipariş ve prototip sayısı. |
| X03 Ekonomi + İnşaat | Sahibinin rızasıyla tesisi kur, sözleşmeli enerji payını yalnız gerçek işletme/teslim üretir. | İmtiyazı iptal et veya liman değiştir. Mülkiyet, bakım ve net ödeme makbuzu. |
| X04 Ekonomi + Diplomasi | İki tarafın anlaşma maddesi nakliye varışına bağlanır. Sıradan pakt imzada başlar. | Yedek yol veya reddetme. İmza, kayıp ve teslim dallarında tek etkinleşme. |
| X05 Ekonomi + İstihbarat | Yetkili taraf açık manifestoyu, dışarı bakan yalnız meşru yük sınıfını görür. | Yerel sensör ve rota istihbaratı. İzinli/izinsiz misafir görüntülerini kıyasla. |
| X06 Askerî + Bilim | Gerçek sivil yükü iki müttefikin ortak seferine ayır. Boyutsal seçenek varsa yalnız yük taşıma yetkisi. | Abluka veya çapa kaybı. Sefer filo rotası ile kargo yetkisini ayrı tut; gerçek ikmal sonucu. |
| X07 Askerî + İnşaat | Aynı cephede rızalı iki İnşaat Gemisi, bağımsız zorunlu kaynakla yedek ikmal ucu kurar. | Tesisleri ele geçir. İki işin tamamlanma ve maliyet muhasebesi. |
| X08 Askerî + Diplomasi | Garantör savunması yalnız mevcut filosu gerçekten yetişirse devreye girer. Olağan garanti, hareketi garanti etmez. | Geçiş reddi, süre aşımı. İki onay ve fiili muharebe katkısı. |
| X09 Askerî + İstihbarat | Bir gerçek takviyeyi örtüp tek yanlış tehdit işareti bırak. Gerçek hedef ve sahte paket ayrı. | Yerel keşif ve karşı istihbarat. Yanlış işarete bir karşı karar ve iptal. |
| X10 Bilim + İnşaat | Sahada ölçülmüş uç ortamda yeni habitatın riskli bir inşa safhası kısalır. | Ölçüm kaybı ve güvenli normal koloni. Nüfus ve malzeme bedeli. |
| X11 Bilim + Diplomasi | Bağımsız araştırma ışınları, erişim şartına bağlı lisanslı tek aygıt. | Lisansı reddet/bitir. Normal teknoloji aktarımına göre prototip maliyeti ve mülkiyet. |
| X12 Bilim + İstihbarat | Bir warp çıkış ölçümünün doğrulanması ve sahte imzanın görünür karşı testi. | Çıkış bölgesini yeniden taramak. Yanlış pozitif ve gerçek tespit günü. |
| X13 İnşaat + Diplomasi | İki devletin gerçek uzmanlık işlerindeki tek yörünge yerleşkesi; ev sahibi mülkü korur. | Rıza çekme veya erişim kaybı. İş gücü/bakım makbuzu ve sonlandırma. |
| X14 İnşaat + İstihbarat | Sabotaj alanı düşerse gerçek yedek malzeme ve bakım ekibi devralır. | İki hedefin ayrılması ve aynı anda erişimin kesilmesi. Bağımsız iki tesisle arıza zamanı. |
| X15 Diplomasi + İstihbarat | Tarafsız arabulucu yalnız rızalı, doğrulanmış delili bağlayıcı maddede kullanır. | Delili sorgulama veya reddetme. Yanlış fail, hak kaybı ve bilgi sızıntısı testi. |

## Kültür bütçesi ve ilk kullanım zamanı

| Sabit aylık gelir | Tek zirve için yalnız puan alt sınırı | Tek zirve ilk bitişinin iyimser alt sınırı | Sentez için yalnız puan alt sınırı | Sentez için iyimser ilk bitiş ayı |
| --- | ---: | ---: | ---: | ---: |
| 6 K | 112 | 130 | 284 | 308 |
| 8 K | 84 | 102 | 213 | 237 |
| 12 K | 56 | 74 | 142 | 166 |

Son ödeme sonrası zirveye 18, senteze 24 ay daha gerekir. İki dal paralel benimsenebilir. Tek yoldaki 42 ay, 670 K birikim hesabının tamamına doğrudan eklenmedi. Sıfır olay, sabit gelir ve uygun kabul takvimi varsayıldı. Bir isteğe bağlı kardeş +65 K ve 3 ay. İki isteğe bağlı kardeşle 1.830 K için yalnız puan alt sınırı sırasıyla 305, 229 ve 153 ay. Tesis, araştırma, rota ve rıza bu sürelere eklenebilir. 240 ayda 6 K'lık küçük devlet, bir zirveye yaklaşabilir; 8 K'da sentez ancak son aylarda mümkün; 12 K'da test edilebilir. Önce K gelirinin doğal dağılımını, en azından ilk işleyen varlığın ayını ve vazgeçilen kardeş dalın faydasını ölçmek gerekir.
