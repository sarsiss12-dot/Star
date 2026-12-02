# STARS — P59-BORSA-ILAN.0
## Galaktik Borsa: ilanlar, açık karşı teklifler, gerçek fiziksel ticaret ve aktif ekonomik AI

**İcra:** Claude Code, yüksek düşünme. **İş:** Uygulama + güvenlik düzeltmeleri + kanıtlı testler + rapor + GitHub taslak PR. **Rapor dili:** Türkçe.
**Kapsam:** Yalnız sarsiss12-dot/Star deposundaki 2D tarayıcı/Android PWA uzay strateji OYUNU. STARS romanı/kitabı, hikâye/kurgu dosyaları, Dun & Dun: Abyss, Trench Crusade ve diğer tüm depolar KESİNLİKLE kapsam dışı. Bu depolara bakma veya dokunma.
**Yetki sınırı:** main merge YOK; force-push/rebase YOK; Render deploy YOK; fiziksel Android/LAN/gerçek internet testi yapmadıysan PASS yazma. Görev dalına ürün kodu commit etme; ayrı gelişim dalında çalış.

## 0. Başlangıç, izlenecek iş akışı

Depo: sarsiss12-dot/Star.
Görev dosyası: P59-BORSA-ILAN0.md.
Görev dalı: claude/stars-p59-borsa-ilan0-gorev.
Görev dalının başlangıç tabanı: p58 taslak PR #89, claude/stars-p58-uzak-ticaret0, HEAD 6c0ffc2fccff943b9cd1a269d988a807d8def7b4. Görev dalının HEAD'ini doğrula; başka geliştirme ilerlediyse commit grafiğini karşılaştır. Önce AGENTS.md, GPT-DEVIR.md, CLAUDE.md, CODEX-SON-RAPOR.md ve p58 raporlarını oku. Kodda olmayan kabiliyeti var sayma.
Yeni ürün dalını görev dalının **güncel HEAD**'inden aç: claude/stars-p59-borsa-ilan0. Görev belgesini koru. Uygulamadan sonra görev dalını hedefleyen ayrı taslak PR aç; PR numarasını, gerçek SHA'yı ve testi raporla. Bu çalışma henüz kullanıcı tarafından yayıma onaylanmış değildir. Oynanabilir tabanı, p57 geri dönüşünü, p58 sürüm/ZIP kanıtlarını silme veya üzerine yazma.
Önce ilgili testleri ve dar teşhisleri çalıştır, sonra ürün kodu yap. Aşama A başarısızsa aşama B'yi başarı diye sunma.

### Korunması gereken oyun gerçekleri

- p58: 96h10p58 / MP.8.9b57 yayın adayı, Save8 v8, MP paket 4, protokol 1; main'e merge edilmedi, canlı Render'a dağıtılmadı.
- Fiziksel kaynak taşımacılığı Commerce (commerce.js), müzakere kapısı dealQuote/executeDeal (diplomacy.js). Kodun tek doğruluk kaynağı bunlar olmalı. Konvoy gerçek çıkış stoğundan yükler, varışta alıcıya yazılır, savaş/ambargo/liman/yol/izin/korsan riski vardır. Mevcut dönemsel enerji ticaret ağı etkisi ve filo enerji bakımı korunacak.
- p58 iki gerçek stratejik ham madde: Nulllit (nul) ve Aether (aet). Sekiz ayrı lüks mal, farklı mekanik. Nadirleri normal pazarda sınırsız fiyatla/depo gücüyle çoğaltma.
- Galaktik Borsa zaten Galaktik Konseyin borsaKur kararıyla açılır. Mevcut MARKET_RES yalnız ene,min,ala ve marketTrade(e,sat,al,miktar) **anında kaynağı eksiltip başka kaynak yaratır**, %8 komisyon; piyasa kurları supply/demand ile güncellenir. Bu, fiziksel ticaretin yerine geçmemeli.
- diplomacy.js DEAL_KINDS içinde res (anlık), cargo (tek fiziksel kargo), freight (düzenli iki fiziksel sevkiyat), tribute (anlık deftere yazılan 10 yıllık haraç), lux/tech/sys/pact vb. var. ui.js müzakeresinde “Anlık Kaynak Takası” ile “Fiziksel Kargo ile Gönder” yan yana duruyor. applyItems res stokları **doğrudan karşı tarafa aktarır**. Eski anlık kaynak yolu kalırsa yeni pazar işlevsiz olur.
- Stratejik AI ticaretinde kimi anlaşmalar fiziksel Nulllit/Aether karşılığında **Etki** ödeme maddesi kullanıyor (t:'res', r:'etk'). Etki bir mal/kargo değil, diplomatik ödeme birimidir. Bu istisnayı düşünmeden körlemesine res silip stratejik AI'yı kırma.
- Commerce.freightPlan: tek seferlik cargo veya iki yönlü, aynı periyotlu freight; Commerce.legGate, Commerce.sign, Commerce.dispatch ve Commerce.finish kuralları. Normal kaynaklar ene,min,yiy,ala,tuk; stratejikler cfg.strategic açıkken. Sürekli haraç, pakt ve piyasaya giren kaynaklar için kapıları ayrı koru.
- aiKnownResources yabancı gerçek stoklarını ancak istihbarat şartı sağlanınca bilir. Herkese açık piyasa ilanı yalnız **ilan verenin gönüllü ilan ettiği mal, miktar, fiyat/şart ve teslimat için gerekli görünür bilgi** olabilir; yabancı toplam stok, gizli teknoloji, maden, rota, keşfedilmemiş sistem veya filoyu sızdırma.
- P58 natural 500 yıldız / 16 AI / 240 ay (23,404,42) toplam 11 stratejik sözleşme, 10 teslimat; en uzak doğal teslimat 6 sıçrama. Kontrollü 24 sıçrama başarılı ama doğal 10+ sıçrama henüz kanıtlı değil. Bu görevde bedava uzak ticaret yazma ve doğal 20–30 sıçrama gerçekleştiğini hayal etme.
- Önceden konuşulan gezegenin rastgele coğrafi buff/debuff sistemi ŞİMDİLİK askıda. Uzun süreli mevcut odak uzmanlaşması +%10 ayrı gelecekteki görev; bu görevde ekleme.
- Yeni dört stratejik madde (Graviton, Veyra Biyolifi, Kronit, Umbrit) gelecek fazdır, bu PR'da eklenmeyecek.

## 1. Vazgeçilmez üç kural (ürün kabul kapısı)

**R1 — Gerçek mal, gerçek yol:** Bir devletin normal ticari malının diğer devletin stoğuna geçmesi fiziksel Commerce sevkiyatıyla olur. Müzakere, borsa ilanı, AI seçimi, başka UI, konsey kanunu veya MP emri bunu anlık takasa çeviremez. Gerçek limanlar, bilinen/izinli yol, kapasite, teslim süresi, enerji yakıtı (uygulandığı koridorlarda), abluka, savaş, ambargo, transit ve korsan kaybı kuralları sürer. Borsadaki fiyat tablosu kaynaksız “dönüştürücü” değildir.

**R2 — Gerçek stok, gerçek sözleşme:** İlan/karşı teklif ve anlaşma gelecekte kaynak garantilemez. İlk yükleme ancak fiili stoktan ve gereken rota kapasitesinden yapılır; sonraki aylık yüklemeler her seferinde yeniden denetlenir. Açık bir ilan iki kez ödüllendirilemez; farklı tekliflerin aynı stoktan eşzamanlı çift ödeme/çift yükleme/çift teslimat yapması önlenir. Konvoy kaybolduysa mal yoktan oluşmaz. Yolda kargo varışa yazılmadan alıcının üretim tarifini finanse edemez.

**R3 — Gerçek onay ve host yetkisi:** AI yalnız kendisi için ilan ve karşı teklif oluşturur ve kendi kabul/ret kararını verir. İnsan ilanının karşı teklifini AI otomatik imzalamaz; insanın açık son onayı gerekir. İnsanların birbirlerine karşılıklı tekliflerinde de her insan kendi maddesini açıkça kabul eder. MP'de tek otorite host'tur; misafir stok, ilan, teklif veya kontratı yerel kopyasında kesinleştirmez, komut gönderir. İdempotent, son kullanımda yeniden doğrulanan işlemler. Onaylanmayan teklif mal, Etki, ilişkiler, RNG veya simülasyon günü tüketmez.

## 2. Önce yapılacak somut denetim ve negatif kanıtlar (A0)

İlgili **bütün** anlık/ticari aktarım yollarını ara, kod yeri/kim çağırıyor/MP etkisiyle tabloya dök:
- diplomacy.js: DEAL_KINDS.res, applyItems res, dealQuote/dealValidity/normalizeDeal/dealPostcondition, tribute; executeDeal; gift; savaş/barış, vasallık, federasyon ve transit ödemeleri.
- ui.js: drawDeal, dealAdd, dealAmount, dealCargoMode; openMarket, mktTrade; doğrudan “hediye” (200 mineral ilişkisel jest) ve varsa başka kısa yoldan ödeme.
- economy.js: marketOpen, marketTrade, marketQuote, marketTick, AI market kurları ve piyasa temelli doğrudan dönüşüm.
- ai.js: aiMarketTick, aiKnownResources, aiNegotiate, aiStrategicTrade/aiStrategicPlayerOffer, AI konvoy teklifleri.
- commerce.js, commerce-ui.js, MP host komutları ve istemci durum aynası; Save8 doğrulama/kaydetme.
İşlem başına “fiziksel gönüllü ticaret / anlık siyasal-askerî yükümlülük / Etki ödemesi / şarta bağlı siyasi müzakere” ayrımı yap. A0 sonunda anlık normal kaynak takasının **gerçekten mümkün** olduğunu gösteren kontrollü test kaydı ve yeni güvenlik kabul kriteri yaz. Sadece UI'dan butonu gizlemek yetmez: domain/host/API çağrısı da reddetmeli.
Özellikle tribute maddesinin barış zamanında iki devlet arasında isteğe bağlı ticari sözleşme kılığına girerek konvoyu atlamasını engelle. Gerçek vasallık haraçları, savaş tazminatı, federasyon katkıları, event ödülleri ve yönetsel ödemeler için tür/bağlam temelli dar ve testli istisna bırak; genel takası bu istisnaya sokma. Stratejik Etki ödemesini koru fakat Etki üzerinden sınırsız mal üretimi/anonim kaynak transferi yaratma.

## 3. Aşama A: mevcut anlık piyasa boşluklarını kapatma

- borsaKur kararı ve piyasanın açılma tarihi korunur; borsa kurulmadan ilandan satış/teklif/bağlanma YOK.
- marketTrade'ın **hiçbir çağrısında** kaynak takası/kaynak mint etmesi mümkün olmasın. UI, AI, host ve devre dışı eski komut yolları için tek kanonik güvenlik kapısı ekle. Fiyat verisi salt okunur referans olarak korunabilir. Önceki piyasa fiyat geçmişi eski Save8'den bozulmadan okunabilir.
- Müzakerede gönüllü “20 mineral ver, 10 enerji al” gibi normal kaynaklar, rızaya dayalı olsa bile fiziksel tek seferlik cargo veya düzenli freight dışında sonuçlanamaz. Normal kaynak teslimi için “Anlık Kaynak Takası” seçeneğini kaldır, geçerli fiziksel seçenekleri göster.
- İstisna: soyut Etki ücretleri/diplomatik ödeme, siyasi yükümlülükler ve açıkça geçerli fiziksel hediye; hangi istisnanın neden fiziksel taşınmadığını raporla. Var olan stratejik AI alışverişlerinde Etki maddesi + fiziksel nadir kargo bozulmasın. Siyasi madde + fiziksel kargo bir aradaysa taahhüdün yürürlüğe giriş zamanı, karşılık tahsilatı ve konvoyun kaybolma riski açıkça belirlenmeli; yükümlülüğü bedelsiz doğurabilecek açık bulunmamalı.
- Ticaretin eski aylık enerji ağı geliri şimdilik aynen korunsun (tradeInfo/empireIncome); savaş açabilme/filo bakımı dengesi değiştirilmesin. Pazar ilanı hacminden yeni bedava enerji çarpanı üretme. Sanal anlık piyasadan vazgeçişin stok, savaş ve enerji etkisini önce/sonra ölç; ekonomiyi panikle bedava bonusla düzeltme.
- Konsey yasası piyasaReg ve %8/%3 komisyonu, yeni gerçek işlemlere uygulanacaksa bedeli açık, sınırlı ve kaynak korunumuna uygun olmalı. Komisyonun hangi taraftan/ne zaman/neyin üzerinden ödendiğini belgeli ve testli yap; Komisyon ödendi sanılıp mal yoktan türemesin. Eski yapay exchange yüzünden borsanın sınırsız otomatik likiditeye sahip olduğunu varsayma.

## 4. Aşama B: ilan defteri ve teklif türleri (yeni ürün)

Galaktik Borsa kurulunca ilan oluşturma/filtreleme/listeleme/iptal/süre dolumu/teklif/karşı teklif/onay/ret/işlem geçmişi mevcut oyuncu UI'sı ve AI ile erişilebilir olsun.

En az aşağıdaki iki ana ilan türü:
**B1 Sabit karşılıklı:** “20 Enerji / ay istiyorum; 15 Mineral / ay veririm, 12 ay sürsün.” Hem aylık 30–180 günlük frekans/süre hem tek seferlik miktarlar olabilir. İlan sahibi koşulları yayınlar, diğer taraf tam kabul yerine karşı teklifte de bulunabilir.
**B2 Serbest karşılık ('?'):** “300 Yiyecek veriyorum; karşılığında teklif toplayacağım.” Başkaları 220 Enerji, 180 Mineral veya (stratejik açık ve stok/teknoloji uygun ise) 2 Nulllit teklif edebilir. Bu örnek rakamlar denge değeri değildir. İlan sahibi birden fazla teklifi, gerçek maliyet ve tahmini ETA ile karşılaştırıp tek bir kazananı açıkça seçer.
Ek örnek: “Nulllit istiyorum, karşılığı serbest”; bunu ilan etmek, başkalarının gizli stoklarını otomatik görme hakkı vermez.

Her ilanda id, yazar, yön, kaynak, miktar, tek seferlik/tekrarlı, aralık, süre, sabit ya da serbest karşılık, ilan tarihi/sona erme, durum ve revizyon vardır. Tekliflerde benzersiz id, teklifçi, kaynak/karşılık, fiyat, süre, oluşturulma/sona erme, statü ve görülebilir gerekçe bulunur. Kimlik doğrulaması/numara sınırları/tekilleştirme uygulanır. İlan kapanınca bütün bekleyen teklifleri deterministik kapat. Yalnız ilan sahibi kendi ilanını iptal eder, teklif sahibi kendi teklifini geri çeker; hiç kimse başkasının stoğunu kilitleyemez. Kabul anı dışındaki UI önizlemeleri hiçbir kaynağı mutasyona uğratmaz.
İlan süresi örneğin 180 oyun günü; aktif ilan, teklif ve AI değerlendirmelerine sınırlı kota. Sınırlı sayıda karşı teklif turu, spam ve sonsuz ping-pong önleme. Süre/kota için kesin değerleri kanıta göre seç ve testlerde sabitle.
İlan yayınlamak gelecekteki 12 aylık stoğun varlığı demek değildir; başlangıçta gerçek satılabilir stok/reserv ve ticaret niyeti kontrol edilir, her sevkiyatta yeniden denetlenir. Listeleme stok kilitliyorsa iptal/ölüm/save/multi kurtarmaları tam olmalı; stok kilitlemiyorsa kabul anındaki atomiklik zorunlu.
**İnsan onayı:** İnsan tarafından açılan ilan, sabit fiyatlı olsa bile gelen teklifle otomatik kapanmayacak; insan kazanacak tarafı kendisi seçecek. İnsan oyuncunun açtığı ilan için “ilan yayınla” eylemi başka oyuncunun teklifini otomatik kabul etme yetkisi değildir. AI ilanında AI tek başına kendi tekliflerini sonlandırabilir.
Kabul yalnız teklifçi ve ilan sahibi için kapsamlı son kontrol başarılıysa sözleşmeye dönüşür; listeden başka teklif çıkarılıp sahte onay üretilemez.

## 5. Aşama C: gerçek fiziksel anlaşmaya atomik bağlama

Yeni bir ikinci envanter/konvoy motoru yazma. İlan eşleşmesi, tek seferlik teklifleri mevcut Commerce tek-seferlik cargo; iki yönlü aylık anlaşmaları Commerce freight mekanizması üzerinden imzalasın. dealQuote/executeDeal yetki, doğrulama ve ödeme atomikliği için tek kapı olsun; bu yolların yapısal uyumsuzluğunu temiz şekilde gider, ayrı kopya formül çıkarma.
Aylık bir tarafın enerji, diğerinin mineral taşıması iki gerçek yük ve iki gerçek yol anlamına gelir; simültane yükleme ve karşılıklı stok kontrolü korunur. İlan tarafları karşılıksız bağış/tek yönlü aylık yük istiyorsa yeni bir fiziksel tip gerektirip gerektirmediğini açıkça gerekçelendir; desteklenmiyorsa kullanıcıya dürüstçe açıklanmış kısıt olarak göster, haraç gizli çözümü yapma.
**Borsa izni:** Konseyin borsaKur kararı yeni pazar katılımı anlamına gelir, ancak “her devletin her stoğunu herkes görebilir” veya “bütün sınırlardan bedelsiz geçilebilir” anlamına gelmez. İlanı yalnız ilan sahibinin kamuya sunduğu şartlarla ve uygun ilişki/temas düzeyinde göster. Bir kerelik borsa sözleşmesi için normal Commerce.pairGate(...,once=true) yürüyebilir. Tekrarlı işlemlerde mevcut iki taraflı ticaret anlaşması gerekiyorsa sözleşmenin gerçekten yapılabilirliğini önizlemede açık göster; gerekiyorsa ayrı **açık, borsa-spesifik ve kanonik doğrulanan** ticaret hakkı tasarla, genel pact/transit/savaş yasaklarını gizlice by-pass etme. Kullanıcı herkese önce bireysel diplomatik teklif göndermek zorunda kalmamalı, ama her rotanın fiziksel geçiş hakları gerçek kalmalı.
Aşağıdaki durumlarda anında ve güvenli ret: liman yok, liman bilinmiyor, temas/yaptırım engeli, ticaret olmayan rota, transit izni yok, yetersiz kapasite, stok yetersiz, yetersiz enerji yakıtı, süre doldu, ilan kabul edilmiş, kendi ilanına kendi teklif, savaş veya taraf ölümü. Teklif aşamasındaki ihtimalli önizleme ile imza anındaki kesin denetimi ayır.
Birden çok insan/AI aynı ilanı eşzamanlı kabul etmeye çalışınca yalnız bir sonuca izin ver. Her dönüşümde hatalı/yarım işlem için rollback ya da aynı ölçüde güçlü atomik sınır; kargo ve ilan durumu aynı commit içinde. MP misafirde host cevabı gelmeden kesinleşti mesajı yok. Konvoy saldırısı/kaybı, yeniden rota, geç teslimat, sözleşme durması veya iptali mevcut Commerce muhasebesini bozmasın.
**Lojistik sınırı:** 10+ sıçrama, 3-sıçramada ikmal, 150 günlük AI ETA kuralını keyfî kaldırma. Yeni borsa, gerçek rotası olmayan karşı teklifin sınırsız geçerli göründüğü bir sistem olmamalı. İlerideki uzun menzil reformu ayrı faz.

## 6. Aşama D: gerçekten faal piyasa AI'sı

AI, yalnız kendi bilinen kaynakları, net gelir, stok, bakım, gelecek üretim planı, zaten sevkiyatta olan malları, diplomatik durum ve kendi öğrendiği rota/limanlarla karar verir. aiEconomyPlan/aiKnownResources/Commerce.aiValue ve mevcut AI okuma-yalnız penceresini kullan/iyileştir; gizli yabancı depoları veya hiç bilinmeyen limanları okumak yasak.

Görevler:
1. **İlan aç:** Açık doğrulanmış gerçek rezerv fazlasını sat, devamlı gerçek ihtiyaçları al; asgari güvenli rezervi koru; yüksek kıtlıkta mal satma. Aylık negatif enerji/yiyecek/alaşım sorununu planlarken karşı tarafı bulacak piyasa ilanını oluştur.
2. **İlan tara:** Sınırlı ve deterministik periyotlarda, gerçekten bilinen ve fiziksel olarak karşılanabilir ilanları değerlendir; net ekonomik fayda, nakliye maliyeti, ETA, alternatif üretim, risk, araştırma/tarif kullanabilirliği, filo bakımı, savaş ve mevcut sözleşmeleri hesaba kat.
3. **Teklif ver/karşı teklif:** Sabit fiyat uygun değilse makul karşı fiyat öner. Soru işaretli ilana verebildiği en kıymetli ekonomik seçeneği hesapla, ama başka devlete gizli stok bilgisini açma. Karşılıklılık ve fırsat maliyeti aranmalı; her oyuncu ilanına otomatik saldırgan bid spam YOK.
4. **AI ilanından seç:** Birden fazla teklif varsa tümünü aynı anda kabul etme; kendi üretim ihtiyacını karşılayan en iyi erişilebilir teklifi seç. Kabul başarısızsa fail nedeni kaydet ve izinli başka alternatifi dene.
5. **Kota ve öncelik:** 500 yıldız/16 AI için net CPU bütçesi, önbellek yaşam döngüsü, görüş kontrolü, rota sorgusu bütçesi, en fazla aktif ilan/teklif, cooldown ve kısmi sonuçların gerekçeli raporu. RNG tüketim sırasını bozma. Uzun süreli bekleme boşa ücret yakmasın.

Hedef AI'nın “daha çok ilan” vermesi değil, kendi kaynak açığını gerçek teslimatla kapatıp üretime/seferberliğe fayda sağlamasıdır. Doğal galakside hem ilan ve insan teklifi hem AI–AI gerçek kabul/konvoy/tamamlanmış teslimat için pozitif kanıt ara; başarısızsa nedeni ölç, PASS iddia etme.

## 7. Aşama E: oyuncu ve Android arayüzü

Galaktik Konsey kararından önce borsa paneli “Konsey henüz kurmadı” durumuyla kilitli kalsın; kurulduğunda:
- Sekmeler: İlanlar / İlan Oluştur / Bana Gelen Teklifler / Benim İlanlarım / Aktif Sözleşmeler (mevcut konvoy ekranına bağlantı).
- Filtre: almak/satmak, kaynak, tek seferlik/aylık, sabit/serbest karşılık, bilinen ve erişilebilir satıcılar. Tek ilan için açık karşı teklifler listesi, yasal teslimat limanı/rota, yaklaşık ETA, satın alma maliyeti ve kabul engeli. Ticari sırları doğrudan göstermeme.
- “Sahip olduğum 300 yiyeceği veriyorum, karşılığı ?” ve “20 enerji/ay alıyorum, 15 mineral/ay veriyorum” akışları birkaç dokunuşla kurulabilmeli. Android yatay ekranda mobil tuşlar taşmamalı; miktar seçiminde klavyesiz +/−/hazır değerler, klavye isteğe bağlı.
- Anlık kaynak takası seçeneği ve eski borsa “dönüştür” butonu kaldırılır/yerine ilan açma yönlendirmesi gelir. Mevcut açık artırma olmayan borsa fiyat grafiği şeffaf referans kalabilir ama fiziksel arz-talep ile kalibrasyonu test edilmeden otomatik kaynak üretmez.
- İlan, karşı teklif, bekleyen onay, kabul, sevkiyat, kargo kaybı, reddedilen teklif, sona erme, uzun ETA ve bloke gerekçeleri anlaşılır; hiçbir alıcıya “teslim edildi” metni varıştan önce gösterilmez.
- Görünürlük: borsaya açıklanan miktar kamuya açık olabilir, ancak özel depolar, madenler, teknoloji, rota ve keşfedilmemiş harita sızdırılmaz. Tek oyuncu ile MP host+misafir aynı iş mantığını paylaşır.

## 8. Save8 / MP / test / kabul kapıları

**Sürümleme:** p58 sürümünü çalışmanın başında “yayımlandı” sayma. Yeni ürün bütünü kabul edilirse p59 aday kimliği, sw/PWA cache, MP build/protokol, release manifest, ZIP/SHA tutarlılığı AGENTS doğrultusunda yönet; kanıt olmadan sürüm bump veya release etiketi üretme. Önceki kayda yeni borsa defteri boş ve güvenli varsayılanla gelsin, geçmiş piyasa fiyatları isteğe göre korunsun. Eski geçerli tekliflerde anlık normal res varsa import sonrası güvenle pasifleştir/ret gerekçesi kaydet, otomatik stok aktarımı veya sessiz yeniden yazım olmasın.
**Save8:** Deterministik IDs, sınırlı board ve bid sayısı, invalid/NaN/negatif/bilinmeyen referansların temizlenmesi, eski Save8, yarım kalmış aylık sözleşmeler, konvoy receipt, geri dönüş (p58'e düşürme güvenli ret), snapshot eşdeğerliği. Yeni alanlar MP ayna beyaz listesinde ancak yetkili kişiye açıklanmalı.
**MP:** Host + 2 misafir, biri ilan yazarı, biri teklifçi, biri rakip teklifçi; aynı ilanın yarışmalı kabulü, tekrar komut, komut gecikmesi, bağlantı kopması/geri gelmesi, aynı oturumdaki onaylar, misafirin hosttan bağımsız mal türetememesi. Rıza kaydı + fiziksel kargo faturası.
**Negatif test şartları:**
- Konsil henüz borsayı açmadıysa hiçbir piyasa ilanı/sözleşmesi;
- eski marketTrade doğrudan çağrı, UI mktTrade, MP market emri, AI market tick *hiçbiri* anlık yeni kaynak yaratamaz;
- res(ene,min,yiy,ala,tuk) için doğrudan diplomatik executeDeal normal ticarette anlık transfer yapamaz; tribute kılıfıyla da olamaz; fiziksel hediye için liman/konvoy gerekir;
- Etki bedeli + Nulllit/Aether tek seferlik gerçek kargo yine başarıyla çalışır;
- boş, tek yönlü, geçersiz, kendi kendine, sahte karşı teklif, yanlış taraf, süre dolmuş ilan; bad IDs ve miktarlar;
- iki kişinin aynı ilanı kazanma yarışında tek kabul; hiç çift stok/konvoy/receipt;
- savaş/ambargo, transit revizyonu, yetersiz ilk stok, sonraki aylık stok yokluğu, fiziksel kayıp ve dönüş limanı;
- insan ilanına AI insanı temsilen onay vermiyor;
- bilinmeyen dış stok, görünmeyen sistem, gizli maden, fiyat üzerinden gölge bilgi sızmıyor;
- iptal/yeniden başlatma/Save8 load/MP reconnect kaynak ve onay eklemiyor;
- eski normal ticaret ağı enerjisi ve filo bakım mekanizması kırılmadı.

**Kontrollü kabul:** Bir insan ilanı B1 (20 enerji/ay vs 15 mineral/ay), bir insan B2 (“300 yiyecek vs ?”, çok AI bid ve insan son onayı), AI–AI açık karşı teklif, en az iki başarılı teslimat; kayıp veya bloke durumunda alıcıya eklenen mal = yalnız gerçekten teslim edilen. Bunlar gerçek Commerce konvoyları olacak, düz kaynak yazımı değil.

**Doğal kampanyalar:** 100 sistem / 9 AI ve 500 sistem / 16 AI; seed 11,23,42,123,404; 120/180/240 ay, gerektiğinde 300. Konsey kuruluş/vote zamanları ve borsaKur açılma tarihini kaydet: “borsa açılmadı” vakasını başarısız işlem diye sayma; bunun yaygın olması halinde gerçek kullanıcı deneyimini raporla. Metrikler: ilan sayısı, farklı AI ilan yaratıcısı, bid/karşı bid, imzalanmış sözleşme, gerçekte yüklenmiş/teslim edilmiş kaynak, karşılanan üretim ihtiyacı, enerji açığı ve filo/koloni/araştırma etkisi, karşılıksız/yarım işlemler, ortalama ETA, yasak/anlık işlem sayısı. Düz oranları ve her devletin kararını karşılaştır, 120 aylık olumlu kaydın yoksa dürüstçe bildir.
**Karşılaştırma:** Tam p58 tabanı ve değişiklikli aday aynı sabit seed/ay testleri; Save8/RNG ve mekanik eşdeğerlik: borsa henüz kurulmamış, ilan yok, ticaret yokken önceki sonuçlar mümkün olan en geniş ölçüde aynı. Piyasa açıldıktan sonra beklenen değişiklikleri separatörle; AI'nın davranışı ve ekonomisi, aşırı bolluk, ticaret bonusu, enerji darboğazı, savaş başlatma/filo bakımı. ABBA p95 CPU gerilemesi hedef üst sınır +%5, özellikle 500/16 yoğun ilan; 100/500 oyun süresi/heap izle. Önceden mevcut 49 Node FAIL ve 11 NOT RUN sonuçlarını yeni regresyon diye yanlış atama; fakat gerçekten yeni FAIL olursa PASS deme. Node, hedefli JS/Save8, Chromium UI Android yatay ve MP Chromium koşularını seri çalıştır. Fiziksel Android, gerçek internet ve canlı Render NOT RUN ise açıkça belirt.

### Aşamalı kabul kararı (bir PR içinde ayrı kanıt)

- KAPI A = anlık gönüllü kaynak aktarımı kapanmış, istisnalar bozulmamış, mevcut ekonomi korunmuş.
- KAPI B = ilan/karşı teklif/onay ve iki yönlü fiziksel konvoy kontrollü uçtan uca PASS.
- KAPI C = AI doğal galaksilerde gerçek ilan, bid, sözleşme ve varış kanıtı; AI insan onayını atlamıyor.
- KAPI D = Save8/MP/Android/PWA/performans/ekonomi kabulü; p59 yayın adayı olabilmesi buna bağlı.
Her kapıya TAMAM/KISMEN/BLOKE kararı ve ham test kanıtları ver. A/B/C/D tamam olmadan “tüm ticaret düzeldi” veya p59 yayın hazır deme. Büyük bir problemde çalışan tabanı bozmak yerine kısmî ve dürüst rapor üret.

## 9. Teslim

1. Ürün kodu ve hedefli testler (başka depo/dosya kapsamı yok).
2. reports/codex/P59-BORSA-ILAN0-SONUC.md: başlangıç/son HEAD, tam değişen dosyalar, eski/vs/yeni ticaret, istisna matrisi, ilan/AI kanıtı, kontrollü ve doğal teslimatlar, ekonomi farkı, CPU, Node, Chromium, Save8/RNG, MP, açık riskler, dört kapı kararı. Ham ölçüm yollarını ekle.
3. reports/codex/P59-BORSA-ILAN0-DEVIR.md ve CODEX-SON-RAPOR.md güncellemesi.
4. Yalnız bütün kapılar geçerse p59 release paketini derle/doğrula, SHA/manifest sürüm tutarlılığını raporla. Aksi durumda p58 ürün kimliğini koru ve PR taslak kalsın.
5. GitHub'a commit/push, görev dalını hedefleyen **taslak PR**. Main merge ve Render deploy YOK. Son mesajda PR URL, tam HEAD, kapı tablosu, doğrulanan hatalar, NOT RUN'lar, tek sonraki adım.

**Öncelik:** Borsa ilanı, talep ilanı, '?' açık karşı teklif ve AI'nın sahici fiziksel teslimatı. R1/R2/R3 hiçbir koşulda kapsamdan çıkarılamaz. Sadece ekran yazan ama stok aktarmayan veya AI'nın kullanmadığı bir maket “bitti” sayılmaz.