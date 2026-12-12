# 12 — Açık kararlar ve uygulama planı

Bu aşamanın teslimi tasarım ve kaynak denetimidir. Açık kararların varsayılanları **ÖNERİ** statüsünde kalır. Oyun uygulamasına ayrıca karar verilir.

## Kullanıcıyla karara bağlanacak konular

| Öncelik | AÇIK KARAR | Önerilen ilk varsayım ve karar için gerekli kanıt |
|---|---|---|
| 1 | Kültür nerede etkinleşir ve kararlar nereye kaydolur? | İlk pilot yeni ve açıkça etkinleştirilen dünyalarda. Kayıt parçasının, sürüm politikasının ve eski oda ile eski kayıt davranışının ayrı onayı. Kayıt ve misafir için güvenli yol bulunursa oyuncu/pilot kabulü yapılır. |
| 2 | İlk zirve ve sentez hangi oyun döneminde görünmeli? | Kültür geliri, kilometre taşı ve ay sürelerini taslak olarak tut. 100 ve 500 sistemde erken giriş, zirve ve sentez için p25/medyan/p75 ölç. Dengeli küçük devletin geç oyun zirvesine yetişmesi ve büyük devletin iki yolu erkenden ezmesi ayrı kapı. Varsayılan senaryoda sentez 240 aya sığmazsa önce kilometre taşı erişimi ve ikinci dal fırsat maliyetini değerlendir. |
| 3 | Kültür bütçesi ve geri alınamayan alımlar | Ödeme/rezervasyon hemen, tamamlanma sonra. Yol başına bir iş, paralel iki yol ve sentez süresince her ikisi dolu. Yanlış dokunuşa sonuç önizleme; iptal/iade veya ön sipariş açılırsa, karar ve ekonomisi ayrı. |
| 4 | Habitat yeni gereksinimi eski kayda ve Aether'a nasıl uygulanır? | Yapılmış habitatları ve içindeki nüfusu koru. Başlamış işin devamı için eski yetki semantiğini kontrol et. Yeni projede ileri İnşaat ve fiziksel İnşaat Gemisi gereksinimi. Bunun stratejik seçenek açıkken Aether erişimini tek kültüre kilitlemesi engellenmeli. |
| 5 | Leviathan, warp ve uzak silahların kesin kapsamı | Nadir gövde, konuşlandırma ve gerçek karşılık. Sensör eşiği, hedef başına dron ve atış sınırı, warp kullanabilen gövde listesi ve hedef kilidi bağımsız prototip kararları. Aynı hatta karşı tedbir olmadan saldırı ile uzak ateş ve kısa yer değiştirme birikmez. |
| 6 | Kamusal diplomasi ile gizlilik sınırı | İnsan gerçek karar merci. Savaş/oy/üyelik otomatik değişmez. Açık sözleşme, yerel tehlike ve teyitli bilgi ayrı düzey. İki misafirde süre, kimlik, gizli ağ ve üçüncü tarafa yayılan veri birlikte kontrol edilir. |
| 7 | Stratejik kaynak ayarı kapalı üs maliyetleri | Alternatifleri her kartta önerilen tamamlayıcı E/M/A maliyetiyle sınamak. Nulllit/Aether açığında ücretsiz etkinleştirme yok. Fizyoloji değişimi, ürün tercihi ve maliyet ayarı bağımsız kararlar. |

## İlk uygulanacak dar pilot

**ÖNERİ.** Onaylar sonrası Ekonomi ortak girişi ve Ticari Ağ'dan yalnız ilk iki etkili karar. İlk kararda süreli benimseme, ödeme, düğüm ayrıntısı ve bildirim. İkinci kararda bir temaslı ortağın mevcut liman/rota kurallarıyla kabul edeceği tek sözleşme. Pilot sözleşmesi belirli bir teslimat taahhüdüne ve kesilebilen liman ayağına dayanır. Uygun sözleşme bulunmuyorsa AI bekleyebilmeli. İç üretim ve normal ticaret basınç kontrolüdür. Bu pilotta da hem solo hem host ve iki misafir aynı gerçek emir yolunu kullanır. Zirve, sentez ve bütün yollar sonraki aşamalardır.

| Aşama | Kabul kapısı | Ham kanıt |
|---|---|---|
| 0. Kayıt ve yetki prototipi | Durum motoru küçük bir fixture'da eski yükü açar. Aynı komut/bitim iki kez işlense de bir ödeme, bir etki, bir tamamlanma. Geçersiz talep sıfır fark. Bayrak kapalı eski oyunla Save8 normalleştirilmiş durum ve RNG eşit. | Eş emirli izler, ödeme ve bildirim makbuz sayıları, 1 ve 2 yol rezervasyonları, tekrar emir, yükleme ve tick sırası. |
| 1. Ekonomi pilotu | Açık rota ve karşılıklı net faydada AI teklif verir. Yasal ticaret ortağı gerçek yük teslim eder. Kapalı transit, savaş, kârsız teklif ve geç teslimat ayrı ayrı bekler veya reddedilir. Oyuncu 800×360'da süre, maliyet, gereksinim ve karşılığı tek kartta okuyabilir. | İki kârlı, iki engelli kontrol kaydı, tam bağımsız ticaret kontrolü, host + iki misafir işlem ve görünürlük izleri, yeniden katılım ve eski kayıt. |
| 2. Dar dallar | Askerî, İnşaat, Diplomasi ve İstihbarat'ta en az bir normal karşı hamle, en az bir rakip uygulaması ve AI davranışı gerçek durumla devam eder. Sonra kuralları aynı olan ikinci alt dallar ve Bilim'in mevcut rota/teknolojiye dayanan yetenekleri açılır. | Ağaç koşul matrisi, yanlış sahiplik ve yetki reddi, savaş/görüş örnekleri, terk edilen tesis/proje, ekonomi ve karşılık kontrolü. |
| 3. Yeni temel sistemler | Warp, karma nüfus, gerçek drone ve uzak harekât için birer izole aday. İzleyen Save8, izin ve negatif görüş testleri geçerse açık oyun kurallarına bağlanır. Her biri kendi kapısını geçer. | Sahiplik/abluka, gemi/enerji kaybı, sentetik–organik muhasebe, savaş etki sırası, PvP ve AI karşı hamleleri. |
| 4. Zirveler ve sentezler | Uzmanlıkların tamamı oynanabilir. Her sentezin iki yol ve iki zirve koşulu, alt dal varyantı, karşı kuralı ve aktif maliyeti doğrulanır. Etkiler gerçek ticaret, üretim, ilişkiler, savaş veya nüfus olayında görülür. | 15 çiftin kabul/ret matrisi, ilk ayrışan karar, normal platform kontrolü, 11/99/404 tohumları, 120/180/240 ay, 500 sistem karşılaştırması, yatay Android kabulü. |

Denge kapısında kültürsüz kontrol, tek yol ve iki yol eşleştirilir. 100/9 ve 500/16 dünyalarda birikim ve benimseme ayları, koloni/filo, gelir ve krizler, bağlantı teslimatı, rakibin karşılık süresi, kayıplar ve barış/federasyon sonuçları ayrıştırılır. Sentezi alamayan devletin yaşanabilirliği ölçülür. Kampanyalar RNG plasebosu ve aynı kayıt kontrollü testleriyle okunur. **TEKNİK RİSK.** Bu bir kabul planıdır. Uygulama, oyun kampanyası, Chromium, fiziksel Android, LAN ve canlı servis **NOT RUN**. [AI ölçümleri](09-AI-DENGE-KARSI-STRATEJILER.md) · [Teknik kapılar](11-TEKNIK-UYUM-RISKLER.md)

## Sürüm 3 kalite denetimi

| # | Tasarım değerlendirmesi | Oyunda kanıtlanacak sınır |
|---|---|---|
| 1 | Altı farklı yatırım döngüsü var. Fiziksel tedarik, askerî hazırlık, özel araştırma, proje işgücü, antlaşma ve gizli ağ aynı girdiye bakmaz. | Farklı düğümler gerçekten farklı emir ve sonuç doğurmalı. |
| 2 | Ödeme uzmanlık seçimini rezerve eder, kardeşleri kilitler. Örneğin savunma bölgesi seçimi taarruzun erişiminden vazgeçirir. | Eş zamanlı iki alımdan biri kabul edilmeli ve yanlış alım önizlemesi açık olmalı. |
| 3 | Her dalda eş düzey üç kardeş, ikisi zirveye giden zorunlu yatırım ve biri ayrı değer sunan seçenek. 13 dalın her birinde bedel, komut ve karşılık var. | Seçim dağılımı ve atlanan kardeşin değeri ölçülmeli. |
| 4 | 13 zirve birden çok bileşen açıyor. Örneğin Kolektif Makine Bilinci nüfus, çekirdek, Leviathan ve destek görevi içeriyor. | Ana bileşenler gerçek emir ve bakım kuralı kullanmalı. |
| 5 | Rakipler teslimat kesintisi, savunma baskısı, yeni sınır veya farklı barış şartlarıyla karşılaşabilir. | Etkinin karşı karar ve ekonomik maliyet ürettiği doğrulanmalı. |
| 6 | Ticaret Temsilcisi, Kuşatma Gemisi, İnşaat Gemisi işi ve Drone Ana Gemisi ayrı hedef, emir, zayıflık ve lojistik kullanır. | Genel nakliye veya savaş gemisinin aynı işi ücretsiz yapamadığı gösterilmeli. |
| 7 | Ticaret Temsilcisi izin ve güven rotasına bağlı bir tedarik/temsil yetkisi taşır. Mal hareketi konvoyla ve teslimatta muhasebeleşir. | Temsilciyi kesmek veya izni kaldırmak gerçek tedarik seçeneğini değiştirmeli. |
| 8 | Arabuluculuk imzalı ateşkes/garanti, hegemonya bedelli ve rızaya bağlı siyasi taviz açar. İlişki, teklif ve oylama mevcut yetkilerden geçer. | İnsanın reddi ve garantörün rızası sonuçları ayırmalı. |
| 9 | Organik yiyecek ve sentetik enerji ayrı muhasebe. Oyuncu dönüşüm veya üretim hızı, durdurma ve rezerv sınırını belirler. | Karma kolonide enerji kesintisi ve insan kontrolü eski fizyolojileri korumalı. |
| 10 | Drone Ana Gemisi yerel taktik devriye/önleme, Leviathan sınırlı uzak harekâtı besleyen konuşlandırılmış kumanda. | İkisi de eşleşmede kendi işinde üstün ve kendi karşılığına duyarlı olmalı. |
| 11 | Yeni habitat ileri İnşaat'ta teknoloji, gerçek İnşaat Gemisi ve zamanlanmış proje gerektirir. | Eski habitatlar, Aether erişimi ve kuyruk devri korunmalı. |
| 12 | Gizlilik için yakın temas, tarama ve hazırlık ifşası. Uzak saldırıda rota/komuta, nokta savunması, sapma ve konum seçimi karşılık. | Karşı güç temel yollardan erişilebilir ve görüş sızıntısına dönüşmemeli. |
| 13 | Ana giriş, uzmanlık, kardeş, zirve ve sentezin tamamı ödemeden sonra ayrı süreyle açılır. | Güne tam sınırda ve çoklu tick atlamasında bir etkinleşme. |
| 14 | Yeterli Kültür eşiği, duruma bağlanan uygunluk ve bir tamamlanma bildirimi var. Alt dal ve nihai paketler kendi bitiş bildirimine sahip. | Tekilleştirme, tıklama hedefi, kayıt sonrası tekrar ve sessize alma. |
| 15 | Host dünyası günü, bekleyen öğe ve benzersiz makbuz tek zamanı tanımlar. Misafir süreyi host gününden türetir. | Veri sözleşmesi onaylanmadan bu plan yürürlükte değil. Erken/geç yükleme ve yeniden bağlantı kanıtlanmalı. |
| 16 | Alt dal başına hedef, kullanılabilirlik, gerçek masraf, AI yürütücüsü, karşı seçenek ve bekleme kuralı tanımlı. | Kontrollü AI emir zinciri ve doğal kampanyada olaydan net faydaya kadar kayıt. |
| 17 | Görünür yerel işler, süre sırası, aylık özet, sabit aday sınırı ve 500 sistem ABBA/A/A tasarlanmış. | Yoğun 500/16 p95 bütçesi ve 1.000 sistem stres testi ölçülmeli. |
| 18 | Mevcut kriz dronu, doğrusal olmayan rota, doğrudan habitat ve dünya başına Save8 kapsamı tanımlı. Karma nüfus, bağımsız drone görevi ve warp U3. | U3 ise ayrı prototip ve kabul. Her kartın U sınıfı ve ilgili kaynak korunmalı. |

[Altı ağacın dizini](00-KULTUR-SISTEMI-GENEL.md) · [Ekonomi ve zaman](08-KULTUR-EKONOMISI-SURELER-BILDIRIMLER.md)
