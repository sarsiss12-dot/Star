# STARS — LİMAN-HARİTA-SEÇİM.0
## Haritadan çıkış/varış limanı seçimi + diplomasi haritasında gerçek uygun limanlar + host yetkili rota/hediye/konvoy entegrasyonu

**YÜRÜTÜCÜ:** Claude Code (High). **DEPO:** \`sarsiss12-dot/Star\`. **TARİH:** 8 Aralık 2026.
**İSTEK:** Oyuncu özel/düzenli ticarette ve hediye/kargoda çıkış ile varış limanını **galaksi/diplomasi haritasından** dokunarak belirleyebilsin. Kullanılabilir limanlar belirgin ama haritayı boğmayan işaretlerle görünsün; haritada seçilen gerçek liman teklifte, son onayda ve fiziksel sevkiyatta kullanılsın. Gizli sistem, yabancı altyapı ve diplomasi bilgisini özellikle MP misafirine açma. Kullanıcı şu an Android saha testi yapamıyor; yerel otomasyonla kapsa.

## 0 — Sabit ürün tabanı, dosya/PR kuralları

- **KANONİK SABİT TABAN:** Taslak PR **#102** uygulama HEAD'i \`a27ddfa5d189f34e4ce05f3efd734036d85beca4\` (dal \`claude/stars-bilim-panel-yenileme0\`). Başka PR'ı/main'i taban yapma; dal hareket ederse değişimi analiz edip sabit kodu koru. Bu PR #96–#101 ticaret, sade Borsa, 3→5 menzil, Süresiz İlan, MP dönüş ve bilim paneli çalışmalarını zaten içerir.
- **GÖREV BRANCH:** \`claude/stars-liman-harita-secim0-gorev\` — bu MD tek değişiklik. 
- **UYGULAMA BRANCH:** \`claude/stars-liman-harita-secim0\` — görev dalının sabit HEAD'inden ayrı aç. Taslak PR bu görev dalına hedeflensin; tamamlanan iş rapor/kanıtla dolsun.
- Önce \`AGENTS.md\`, \`GPT-DEVIR.md\`, \`CLAUDE.md\`, \`CODEX-SON-RAPOR.md\`; PR #87 stratejik kaynak, #90/91 borsa/konvoy, #96 toplu transit/görünürlük, #97 5 sıçrama, #98 AI ambargo teşhisi, #99 sade Borsa, #100 Süresiz İlan, #101 MP dönüş, #102 bilim paneli sonuç/devir raporları, ilgili testleri incele. Projede bulunmayan yolu icat etme, gerçek yolu belgele.
- **Kritik korumalar:** Save8 **v8**, MP paket **4**, protokol **1**, ürün kimliği **96h10p58 / MP.8.9b57**. Host tek otorite; misafir simülasyon/kesin rota hesaplaması yapmaz. Sistem/liman/görüş beyaz listelerini, AI ticaretini, RNG tüketim sırasını ve eski kayıtları bozma. \`main\` merge, rebase/force-push, Render/canlı internet dağıtımı, ZIP/tag/yayın, yeni sürüm, ücretli işlem YASAK.
- **Amaca uygun küçük değişiklik ilkesi:** Harita/mod seçim UI'si, \`CommerceUI.form\` / diplomasi kargo / hediye akışı ve bunların **zorunlu** kanonik doğrulaması dışında motoru refaktör etme. Geniş ekonomi dengesi, AI ambargo dengesi, yeni stratejik kaynak üretimi, ticaret anlaşmalarının temel ömrü, diğer UI ve Save8 genel P62 sorunu kapsam dışı.
- **DUR / KISMEN kapısı:** Açık seçilmiş limanın gerçekten host'ta uygulanması, mevcut güvenli veri yolu ve gerekli **geri uyumlu isteğe bağlı** alanlar korunarak gerçekleştirilemiyorsa, sessizce otomatik limana dönme ya da sadece haritada görsel seçim yapma. Hangi sınır nedeniyle bloklandığını ölç; eksik fonksiyonu KISMEN/BLOKE raporla, hangi ayrı format/protokol kararının gerekeceğini belirt. Bütün alanları değiştirerek format yükseltme yetkisi YOK.

## 1 — Kanonik mimari: işe başlamadan kesin tanı

STARS'ta birden fazla liman/kargo yolu var. Bunları tek "ticaret" diye üstünkörü birleştirme:

**A. Düzenli kaynak sözleşmesi (zaten belirli source/target taşıyor):**
- \`commerce-ui.js\` \`CommerceUI.form(partner)\` ekranında \`#cargoSource\`/\`#cargoTarget\` **select** var; \`CommerceUI.propose\` iki yönlü \`{t:'freight',source,target,every,months}\` teklifini üretir.
- \`Commerce.preview\`, \`transitPlan\`, \`route\`, \`lineHasCapacity\`, \`transitAsk\`, \`dealQuote\` mevcut. Misafirde \`UI.guestCargoPreview\` → host \`cargoPreview\` komutu kullanılır. Buraya haritadan seçim **doğrudan** bağlanabilir; mevcut açılır liste de erişilebilir yedek olsun.
- Ticari transit uzun ömür / süresiz ve 5 sıçramalı liman+istasyon kuralları PR #96/97'den korunacak.

**B. Diplomasi müzakere ekranı:**
- \`ui.js\` \`UI.drawDeal\`, \`dealCargoMode\`, \`dealAdd\`, \`dealAmount\`, \`dealSend\` ve kayıtlı müzakere taslakları.
- Tek seferlik normal ve stratejik kargo \`{t:'cargo',r,v}\` ile gidiyor; şu an \`Commerce.freightPlan(n)\` iki yönde bütün \`tradeHubs(from)×tradeHubs(to)\` içinden otomatik liman seçiyor.
- \`diplomacy.js\` \`normalizeDeal\`, \`dealItemKey\`, \`dealQuote\`, \`executeDeal\`: \`cargo\` maddesine şu anda \`source/target\` aktarılmıyor; aynı kaynağın iki satırı birleştiriliyor. Sadece UI'ya \`source/target\` yazmak yetmez. İsteğe bağlı explicit liman bilgisi normalizasyonda, imzada, teklif kabulünde ve \`Commerce.freightPlan/sign\` içinde kanonik olarak korunmalı. Yasaklı/bozuk/eksik yönlü alan sessizce atılmamalı; teklifin bütünü yan etkisiz reddedilmeli. Aynı kaynağın farklı liman çiftinden iki satırı isteniyorsa güvenli tekilleştirme/hat-kapasite kuralını kanıtla ya da açıkça reddet; tutarı farklı hatta sessizce birleştirme.
- \`research/mp6/client/guest-stars.js\` \`dealItems\` şu an \`cargo\` maddesini \`{t,r,v}\` olarak yeniden paketliyor. Seçimi çok oyunculuda **korumak** için mevcut \`offer/counter\` komutunun mevcut madde zarfındaki geriye uyumlu isteğe bağlı liman ID'lerini dikkatle geçir. Yeni ağ komutu/alanı veya başka devletin gizli liman listesini aynaya dökme. Host gerçek \`real/local\` kimlik eşlemesi, bilinen/izinli sistem ve her iki yönü son onayda denetler. Eski \`cargo\` maddelerinin hiçbir alanı değişmeden otomatik liman seçim davranışı sürmeli.
- \`dealQuote\` / AI değerlendirmesi ile imzalama **aynı liman çiftini** kullanmalı. Onayda otomatik limana düşme, başka limana yönlenme, iki kez kargo üretimi, bedelsiz stok hareketi KESİN FAIL.

**C. Tek yönlü hediye:**
- \`ui.js\` \`giftMenu\` → \`giftDo\` → \`Commerce.sendGift(e,o,r,amt)\`. Şu anda gerçek konvoy kurulur, ilişki ödülü yalnız varışta. Haritadan çıkış/varış seçimi bu işlemde de sunulmalı; eski \`sendGift\` çağrılarında otomatik seçim kalmalı. MP misafir hediye komutu mevcut host yetkili yolundan geçmeli; teslim yalnız bir kez, sonradan ilişkide tek artış.
- Tek yönlü hediye ve iki yönlü anlaşma **aynı şey değildir**: eşleşmiş liman / ters bacak zorunluluğunu hediyeye dayatma.

**D. Galaktik Borsa ilanları:**
- PR #99/#100 \`İLANLAR\`, tek/aylık, Süresiz, ilan kota ve form yerinde güncelleme korunacak. Borsa ilanı şu anda yalnızca kaynak/kontrat şartı belirtir ve eşleşmede uygun liman seçer. **Bu fazda ilan formatını değiştirip tüm ilanlara zorunlu liman bağlama.**
- Borsa eşleşmesinden çıkan konvoylarda limanların haritada gösterimi, erişilebilir sistemler ve konvoy takip panelinde hangi limanın kullanıldığı görünür olabilir; ancak kullanıcı açıkça özel Borsa ilanı için liman seçmediği müddetçe mevcut otomatik seçim şartı korunmalı. Ek Borsa düzenleme gerekiyorsa **kapsam dışı / ayrı karar** olarak raporla.
- Normal kaynaklar, nadir/stratejik kaynaklar ve \`Commerce.cargoResource\` kuralı korunmalı; stratejik kargo için \`t_lojistik\`, extended route/yakıt/kaçınma güvenliği bozulmayacak.

**E. Harita / dokunma katmanı:**
- \`map.js\` \`View.tap(screenPos)\`, \`View.hit\`, \`w2s\`, \`panTo\`, kamera, harita çizimi ve modları. \`UI.act(mapMode)\`, \`MAP_MODE='diplomasi'\`. \`commerce-ui.js\` zaten \`View.draw\` ve \`View.tap\` fonksiyonlarını sarmalayıp konvoy seçiyor; haritadan liman seçme kipi bununla çakışmamalı.
- Mevcut \`View.claimPick\`, ralli seçimi, \`View.route\`, \`View.aimFleet\`, \`View.panoptFor\`, savaş hedefi, diplomatik bölge etiketi, filo satırı, çift dokunuş, konvoy hit-test katmanlarının **öncelik / kapatma / geri alma** sırasını incele. Haritadan liman seçme kipinde tek dokunuş hiçbir zaman filo hareket emri, ralli, savaş hedefi veya fetih seçimi göndermesin.

**F. Büyük MP risk:**
- PR #100 raporunda \`boardOnceCap\` misafirin eksik yabancı liman aynasından “Uygun rota yok” üretebiliyor; host kabul ediyor. Bu fazda seçilmiş liman için yerel tahmini kesin karar gibi gösterme. Mümkünse mevcut \`cargoPreview\` yolunu **sadece izinli, sanitize edilmiş** hazır cevapla yeniden kullan; gerekiyorsa geriye uyumlu sınırlı salt-okunur sorgu, ama yeni MP şeması gerektiriyorsa DUR. Bilinmeyen liman adını, sistem ID'sini, kapasiteyi, istasyon sahibini, yabancı stok/teknolojisini, gerçek bilinmeyen rotayı cevaptan sızdırma.

## 2 — UX ve oynanış sözleşmesi

### 2.1 Haritaya çıkış/varış seçimi — tek akış

1. Oyuncu diplomasi tarafı veya Ticaret → \`Kaynak sözleşmesi\` / \`Fiziksel kargo\` / \`Hediye\` ekranında bir **“HARİTADAN ÇIKIŞ LİMANI SEÇ”** ve **“HARİTADAN VARIŞ LİMANI SEÇ”** düğmesi görür. İki yönlü karşı-kargo için gerekiyorsa “Karşı sefer: ...” net etiketi.
2. Dokununca taslak (**gönderilmemiş** mal miktarı, kaynak, partner, sıklık, süre, imza/teklif, kontroller, kaydırma, alan odakları) bellekte güvenli şekilde tutulur; UI büyüyüp haritayı kaplamaz. Harita **Diplomasi** moduna girer veya diplomasi katmanını geçici üst katman olarak açar; kullanıcı isterse oyun hızını elle korur (otomatik durdurma/oyun kararı oynama yok).
3. Haritada yalnız görülebilir, kimliği bilinen ve **seçilebilir liman sistemleri** yüksek kontrastlı fakat küçük **⚓ işaret + titreşim/parlama** (tercihen şekil/kenar: renge yalnız bağımlı olma) ile işaretlenir. **Çıkış** oyuncunun/ilgili göndericinin yetkili limanı, **varış** alıcının bilinen/izinli uygun limanı. “Seçilebilir”, “biliniyor ama engelli”, “henüz değerlendirilmedi” ayrımı; engelli olanı kapalı gri gösterirken bile yalnız zaten keşfedilmiş bilgiyi göster.
4. Haritada sisteme **tek dokunuş** → gerçek sistem ID'li seçim taslağa yazılır, seçim özeti güncellenir. Seçim sırasında tek dokunuş başka harita eylemine dönüşmez. Seçilenden sonra ikinci adım için oyuncuya net, kısa yönerge; her adımda vazgeç/geri ve \`Limanları değiştir\`; kontrol tuşları Android yatayda ekranı kapatmaz.
5. Sağ/alt köşede ufak, açılıp kapanabilen **seçim şeridi**: “ÇIKIŞ — X / VARIŞ — Y”, “ONAYLA”, “VAZGEÇ”; seçili sistemin adı ve varsa \`izin gerekli\`, \`kapasite yetersiz\`, \`ambargo\`, \`rota yok\` sebebi. Boş sistemde seçim yapılmaz. Haritanın zoom/pan'ini engelleme. Donanım/Android geri düğmesi, Escape, farklı panel, oyun kaydı yükleme, oyuncu/devlet değişimi, MP disconnect ve modal kapanması temiz \`cancel\` uygular.
6. Seçim onayı **kendiliğinden teklif göndermez**, mal/Etki kesmez, konvoy yaratmaz. Form geri açılır ve iki alan kullanıcının istediği limana ayarlanır; üstte net “Elle seçildi” vs “Otomatik seçildi” bilgisi ve rota önizlemesi. Formun önceki state'i, odak, scroll ve ince ayar değerleri korunur.
7. Aynı düğmeye yeniden basınca eski seçim görünür; alternatif sistem seçilebilir. Geçersizleşen liman/izin durumunda kullanıcının **elle seçtiği** ID sessizce başka limanla değiştirilmez: görünür hata, yeniden seç veya isteğe bağlı **“Otomatik uygun liman bul”** ile bilinçli dönüş.
8. Harita üzerinde sönük ve kısmi **rota çizgisi**: yalnız \`Commerce.route\`/host izinli önizlemesinin kullanıcıya zaten açılmış düğümleri; gizli sistemlerin üzerinden geçen gerçek yolu çizme. 5-sıçrama bir **etap** sınırlaması; 5'in ötesinde meşru aktarma limanlarıyla uzun rota geçebiliyorsa “her toplam rota en çok 5” diye yanlış reddetme.
9. \`G.p\` devletine ait olmayan ama yetkiyle kullanılan transit limanı **aktarma** olarak gösterilebilir; oyuncunun serbestçe seçebileceği **çıkış/varış** ile aynı kategori değildir. İzin bitişi, eksik onay, savaş, abluka, ambargo ve ilişki ekranı yanlış gösterim vermesin.
10. \`View\` üst katmanı mobil 800×360 / 844×390 / 915×412, DPR2, pinch/tek-parmak kaydırma, farklı harita zoom'larında doğru \`w2s\` hit box ve işaret görünümü. 500 sistem/16 AI ve çok liman durumunda **sadece görünür, kadraj içi** sistemleri çiz; harita başına her kare tüm limanlarda ağır \`route\` sorgulama YASAK. Oyun modu değişiminde işaretler ve eski seçim kipi artıkları kaybolur.

### 2.2 Üç ticaret şekline entegrasyon

**Düzenli iki yönlü kaynak sözleşmesi:**
- \`CommerceUI.form\`: mevcut select'ler **kalacak** (klavyesiz, erişilebilir yedek). Harita seçimi bu iki select'in \`value\`sunu ve kanonik \`update()\` önizlemesini değiştirir. \`cargoPartner\`, \`cargoSource\`, \`cargoTarget\` değişiminde eski token/önizleme geçersiz olmalı.
- Önizleme: gönderilecek ve gelecek mal, miktar, sefer aralığı, sözleşme ayı, iki yönün limanları, güzergâh, aktarma, yaklaşık ETA, kapasite, eksik transit izinleri ve bunların Etki maliyeti (yalnız bilinense). Önizleme \`host\` ile hesaplanır/host'tan onay alır, oluşturma sırasında tekrar doğrular.
- İzin gerekiyorsa \`transitAsk\` ve \`PORT_TRANSIT_DAYS/RENEW/PERMANENT\` mevcut akışından ayrılma. Oyuncu **onay almadan geçiş var gibi** plan kabulü görmesin; otomatik toplu izin mekanizmasını yeniden icat etme.
- İki yönün ters limanları \`freightPlan\` kanonik çapraz doğrulamasıyla eşleşir; normal eylemde iki fiziksel sefer ve son varış makbuzları doğru.

**Tek seferlik kargo / stratejik ticaret:**
- Diplomasi \`UI.deal\` taslağında \`give\` ve \`want\` için her yönün gerçek liman çiftini elle seçme imkânı. Gönderen ve alan **yön değiştiğinde** uygun limanlar da değişir; tersi otomatik simetrik yapı değildir. Kullanıcı kaynak / miktar / taraf değiştirdiğinde eski seçim geçersizleşebiliyor mu kontrol et.
- Eksik seçimde **eski otomatik \`Commerce.freightPlan\`** aynen çalışır. İki ID birlikte verilmişse her ikisinin yönü, sahipliği, görüşü, kapasitesi, 5 etap/aktarma, izin, abluka, yakıt ve mevcut karşılıklı anlaşma kapıları **kanonik host** tarafından kontrol edilir. Tek ID, \`NaN\`, negatif, şüpheli metin, bilinmeyen ID → teklif **yan etkisiz ret**; kullanıcıya anlaşılır sebep, otomatiğe sessiz düşme yok.
- \`normalizeDeal\` / \`dealItemKey\` / \`signature\` / \`Commerce.freightPlan\` / \`Commerce.sign\` / \`UI.dealSend\` / \`guest-stars dealItems\` / MP \`offer/counter\` **uçtan uca** denetlenir. İsteğe bağlı açık liman alanları eski alan zarfında geriye uyumla taşınabiliyorsa öyle yap; hiçbir taraf keyfî \`source/target\` seçip başka devlet limanını veya kaynağını kullanamaz. Yalnız UI alanı ekleyip \`normalizeDeal\`'in alanı düşürmesine izin verme. Diğer tüm teklif türlerinin son onay ve gizliliği değişmesin.
- Aynı kaynak türündeki birden çok madde ve farklı port çiftinde tekilleştirme açık politikası: mevcut teslimat miktarı/kapasite semantiğini koru; desteklenemiyorsa çoklu hatı kullanıcıya reddet, tek hatla birleştirme. İki yön farklı liman çiftleri için meşru rota/tek makbuz.
- Stratejik kaynaklar açık ise seçilebilir; değilse kaynak/liman bilgisi sızmaz. Uzak extended rota izinleri/yakıt ve nakliye riski aynen.

**Hediye:**
- \`giftMenu\` / \`giftDo\` hızlı akışı korunmalı; “Otomatik liman” + “Haritadan seç” seçenekleri olsun. \`Commerce.sendGift\` isteğe bağlı açık liman çiftiyle güvenli ama eskisiyle uyumlu çalışsın (gerekirse uygulama katmanında adaptör). MP host işlemi, yanlış ID ve kaynak/temas hakları doğrulansın.
- Yalnız **tek yön** hediye konvoyu: para/mal yüklemede bir kez eksilir, yolda riskli, varışta bir kez eklenir, ilişki bonusu yalnız başarıyla varışta bir kez. İmzalama ile anlık hediye yaratma/yeni kaynak çoğaltma yok.
- Kayıt, yeni oda, bağlantı kopması sonrasında aynı hediye iki kez uygulanamaz. Borsa tekliflerinin hata mesajlarıyla karışmaz.

## 3 — Görünürlük ve MP güvenlik (kabul için P0)

**Bilgi asgariyeti:**
- Haritada gösterilecek **isim/konum/liman** ancak oyuncunun zaten bildiği keşif/sensör ve \`Commerce.known\`, \`identifiedPort\`, iki tarafın izinli bilgisi sayesinde erişilebilirse göster. Keşfedilmemiş yabancı limanlar \`tradeHubs(o)\` içinden çekilip \`select\` veya map marker'da listelenemez. Kimi limanın olmadığı bilgisi bile gizliyse \`bilgi yok\` demek yeterli.
- Bir liman görünür ama rota/kapasite/izin onayı host açısından geçersizse **seçilebilir değildir**, gerçek etken belli ve oyuncu bunu bilmeye yetkiliyse sebep yaz; aksi hâlde genelleştirilmiş güvenli mesaj. Varlığını bilmediği orta/aktarma limanı hiç render etme.
- MP misafir dünyası \`G.p.id=0\`, gerçek oyuncu/empire ID host'ta farklı. Sistemin gerçek kimliği ile devletin local/real mapping'ini doğru ayır; yanlış devlet limanına yönlenme / rakibin stoğunu veya görülemeyen yolunu açma yok.
- Hızla değişen harita: koloninin el değiştirmesi, limanın yıkılması, keşif kaybı, savaş, ambargo, transit süresi dolması ve partner ölmesi → taslak eskiyse host'ta yeniden değerlendir. **TOCTOU:** önizleme OK iken onay anında şart bozulmuşsa işlem ret + kullanıcı seçimi koru, gizli rotaya sessiz fallback yok.
- **Host önizlemesi:** Mevcut \`cargoPreview\` düzenli kaynak için varsa onu kullan. Tek seferlik ve hediyede sadece zaruri, doğrulanmış gizli bilgi taşımayan **salt-okunur** önizleme gerekiyor. Aynı mevcut komut zarfıyla mümkünse geri uyumlu, yeni MP paket/protokol sürümü yok. Yeni mesaj tipi/alanı zorunluysa DUR / kapsam sınırını yaz ve iki yönü kullanıcıya yanlış temsil etme.
- **Kötü niyet testleri:** misafirin izinsiz sistem ID, kendi olmayan çıkış limanı, düşman/ölen devlet, gizli istasyon, geçersiz/yanlış ID, expired permit, eski token ve aynı \`cid\` ile emir tekrarı. Her ret **0 stok/Etki/ilişki/konvoy/teklif mutasyonu**, gizli ID dökülmez. Yabancı B'nin markerları C'ye sızmaz.
- **Ağ akışı:** oyuna geç katılan/kopup dönen misafir seçim ekranını ya güvenli yerel taslak olarak koruyup host'a yeniden doğrulatır ya **görünür şekilde** iptal eder; sessizce başka limana gitmez. MP onay cevabı gelmeden "gönderildi" gösterme. Mükerrer \`cid\` = tek kontrat/tek hediye/tek yükleme.
- **Save8:** UI harita seçim taslağı **Save8'e eklenmez**; yeni imzalanmış kontrat zaten mevcut \`legs[].source/target\` alanlarında doğru kaydedilir. Eski sözleşmeler ve otomatik cargo teklifleri yüklenir. İleri/geri uyum kontrolü (eski kaydı yeni üründe aç; yeni kayıt eski üründe açılıyorsa bilinen farkı dürüst yaz). Herhangi bir v8 şema değişikliği, protocol bump ve gizli bilgi eklenmesi gerekli ise işi sessizce tamamlandı ilan etme.

## 4 — Test ve kanıt kapıları: otomatik, deterministik, K0 karşılaştırmalı

**T0 — önce ölç:** \`a27ddfa5d\` sabit arşivden K0; aynı oyun/Chromium/relay/seed. UI'da liman seçme düğmesinin yokluğunu ve mevcut düz sözleşmenin dropdown davranışını kanıtla. \`Commerce.freightPlan\` otomatik seçim, \`normalizeDeal\` explicit cargo port alanını düşürme, MP \`dealItems\` alanı sıyırma, gift \`sendGift\` akışını gerçek testle ispatla. Sorun/kapasite ve izinlerin bugünkü sonuçlarını referans al.

**T1 — SP mobil gerçek UI:** 800×360 / 844×390 / 915×412 landscape, DPR2 \`hasTouch/isMobile\`, pan/pinch/double tap, küçük buton. Kaynak sözleşmesinden haritaya çıkış/varış seç, formu geri getir, aynı \`#cargoSource/Target\` ve \`Commerce.preview\` sonucu; alternatif limanla tekrar seç, eski kamerası/harita modu ve taslak korunur. Modal kapat, geri, farklı panele geç, ayrı seçim kiplerini çağır, kayıt yükle → yetimsiz marker ve listener 0. Konvoy/hitbox, ralli, claim, filo emri yanlış tetiklenmez.
 
**T2 — düzenli iki yön + liman/rota:**
- En az **2 çıkış × 2 varış** limanı ve farklı maliyet/kapasite/rota. Elle seçilen (otomatik en iyi olmayabilir) çift gerçekten \`freight\` teklifinde, \`contract.legs\`, \`convoy.source/target\` ve teslim makbuzlarında aynen bulunmalı.
- 3→5 etap, 6. sıçrama + gerçek aktarma, 5 olmadan yetkili hat, transit izni isteyen koridor / 5 yıl / Süresiz / süresi dolmuş izin, borsa açık/kapalı, ambargo, savaş/abluka, koloninin el değiştirmesi, liman yıkımı, kapasite doluluğu, yanlış maliyet, iki yönlü hat.
- \`Commerce.preview\`, host son \`dealQuote\`, \`freightPlan\` ve gerçek \`sign\` eşdeğer; quote'da olmayan gizli devlet keşfi için tahmini etiket farkı belgeli.

**T3 — diplomasi tek seferlik + stratejik + hediye:**
- Her yön için farklı açık liman çiftiyle tek seferlik teklif; aynı kaynağın birden çok kargo satırı; eski maddelerde açık liman yok (otomatik, bayt/eşdeğer motor sonucu K0'la aynı); teklif ve karşı teklif, insan son onayı, AI kabul/ret.
- Nulllit/Aether vb stratejik mal kapalı/açık, yetenek \`t_lojistik\`, genişletilmiş rota yakıtı, gerçek konvoy saldırısı/kaybı, enerji yetersizliği; kaynak/Etki asla imzada bedava taşınmaz.
- Hediye elle seçilmiş limanla tek yön ve otomatik fallback **yalnız kullanıcı otomatik seçtiğinde**; ilişki sadece varışta, bir kez. Anlık normal mal/takas P59 R1 yasağı aynen; barış/vasallık/savaş tazminatı siyasi istisnaları bozulmaz.

**T4 — MP H+B+C, host yetkisi:** 100 sistem / 9 AI ve 500 sistem / 16 AI, ayrı yatay mobil profiller.
- B liman seçer, C yalnız kendi yetkili işaretlerini görür; farkı host view/aynayla karşılaştır; açılmamış harita/liman/rota listesi sızıntı 0. İki insan arası düzenli kaynak sözleşmesi ve en az bir fiziksel tek seferlik teklif, gerekiyorsa host'a izinli doğrulama; gerçek arayüz dokunuşu + host ACK + konvoy/teslimat.
- Gecikmeli host cevabı, network 4 sn ve 30 sn kopuş, duplicate \`cid\`, stale teklif, iptal/yeniden açma, host 30 gün misafir yokken ilerleme, Save8→yeni oda, PR #101 DA/DB regresyonu. Sonuç evreleri ayrılacak: seçtim / önizleme / teklif sunuldu / karşı taraf onayladı / konvoy yüklendi / varış.
- \`boardOnceCap\` misafir "Uygun rota yok" yanlış önizlemesini bu görevde sadece doğrudan dokunulan akışlar ölçüsünde çöz; bütün Borsa motorunu refaktör etme. Eğer mantıklı host-safe bir kapasite tahmini geliştirirsen kaynağı ve hangi rakamın tahmin/kesin olduğunu açıkça göster. Konu kapsam dışında kaldıysa AÇIK yaz.

**T5 — regresyon ve perf:**
- Tam Node \`STARS_TEST_WORKERS=3 node tests/run-all.js\`; PR #102 taban **275 paket / 7031 PASS / 54 mevcut FAIL / 14 NOT RUN** referansı. Eski paket FAIL listesini birebir kıyasla; yeni FAIL 0 hedefi. \`N/R/J/DA/DB/BP/I\`, \`BS/BI/BZ/TI/CB\`, PR #96 transit, #97 5 sıçrama, #99 Borsa, #100 Süresiz, #102 bilim paneli ve PWA tarayıcı regresyonları. Chromium koşularını SIRAYLA çalıştır.
- Save8/RNG K0 vs aday **hiçbir liman seçimi yapılmayan** dünya: ay ay / bayt bayt aynı; mevcut \`freight\`/gift otomatik yol aynı. Açık seçim bulunan dünyada kaydet→yükle→aynı kaynak/target/rota/şart ve ilerleyen 2 konvoy teslimi; büyük P62 genel Save8 farklılığı ayrı, yanlış PASS iddiası yok.
- Performans: 100/9 ve 500/16 görünür limanlar, 1/4/20/100 liman, sıradan kamera, diplomasi modunda 120 frame, çok sayıda marker ve 60 önizleme; p50/p95 UI frame, GC, salt okumalı \`Commerce.preview\` ve host MP maliyeti ABBA K0/aday. Normal modda **yeni kare başına tüm liman/rota taraması 0**; kip açıkken kadraj dışı liman çizimi 0; p95 ≤+%5 ya da gürültü içindeyse KISMEN raporu.
- Yeni .cjs/Node testlerin ve evidence dizini: \`tests/browser-liman-harita-secim0-sp.cjs\`, \`tests/helpers/liman-harita-secim0-mp.cjs\`, \`tests/liman_harita_secim0_test.js\`, \`reports/codex/evidence/liman-harita-secim0/\`. Gerçek dosyaları buna göre isimlendir ve kaydet; Chromium screenshot + JSON, ham terminal log + K0 negatif kontrol + SHA farkları.

## 5 — Adım adım uygulama disiplini ve dürüst sonuç

**KAPI A — UX:** haritadan seçim erişilebilir, görüşe uygun, mobilde engellemiyor; taslak ve kamera durumu geri geliyor.

**KAPI B — Düzenli ticaret:** seçilen port \`freight\` + quote + kontrat + konvoyda **aynı**. Altındaki normal dropdown ve transit mekanikleri korunuyor.

**KAPI C — Tek seferlik/stratejik/hediye:** explicit portlar end-to-end; eski otomatik davranış yalnız explicit yoksa; stok ve ilişki teslimde; gizli bilgileri açma.

**KAPI D — Multiplayer güvenliği:** H tek otorite; B/C görünüm ve istemci/host ID, izinsiz port ret, tekrar komut/yeniden bağlantı, hiçbir yeni sızıntı yok.

**KAPI E — Save8/RNG ve regresyon:** ürün kimliği, eski kayıtlar, P59 normal transfer yasağı, Borsa/Süresiz, AI ticareti, değişmeyen dünyalar bayt eşit. P62 genel Save8 engeli bu fazda çözülmez.

**KAPI F — Mobil/CPU:** üç emülatör, 500/16 büyük galaksi; render bütçesi, p95 ve bilinmeyenler. Gerçek Android, LAN, internet, Render \`NOT RUN\`.

Her kapı için **TAMAM / KISMEN / BLOKE / NOT RUN**; sadece buton/işaret ekleyerek, gerçek sevkiyatta seçilen limanlar farklıysa A/B/C'yi TAMAM işaretleme. Geliştirici sahte PASS, gevşetilmiş test beklentisi veya artırılmış timeout yoluna gitmeyecek. Kanıtlı hata varsa hedefli düzelt; ağır/eski ticaret algoritmasını sebepsiz değiştirme.

## 6 — GitHub teslimi

1. Ayrı uygulama dalına kod/test/kanıtları commit + push yap. \`reports/codex/LIMAN-HARITA-SECIM0-SONUC.md\` (K0 tabanı, başlık başlık code path, A–F kapı, gerçek normal/stratejik/hediye seçim, görünür işaret, SP/MP test sayıları, imzalanan fiziksel kontrat ve ilk konvoy \`source/target\`, eski vs yeni otomatik rota, 5-sıçrama, transit, gizlilik, Save8/RNG/CPU, eski FAIL farkı ve NOT RUN). \`reports/codex/LIMAN-HARITA-SECIM0-DEVIR.md\` (tam sonraki entegrasyon/yol/sınırlar), \`CODEX-SON-RAPOR.md\` bağlantısı. Ham kanıt \`reports/codex/evidence/liman-harita-secim0/\`.
2. Yalnız zorunlu çalışma zamanı dosyaları değişsin; \`RELEASE-MANIFEST.json\` değişen runtime SHA'larını doğrulasın; \`python3 tools/verify-release.py\` PASS. Yeni runtime dosyası eklenirse eski manifest/oyun script sırası ve PWA ile uyumu ayrıca denetle. Sürüm, ZIP ve Save8 biçimi değişmesin.
3. \`claude/stars-liman-harita-secim0\` → **\`claude/stars-liman-harita-secim0-gorev\` hedefli taslak PR**, URL ve **tam son HEAD**. Main merge, Render, canlı sunucu veya ücretli işlem YOK. Kullanıcının fiziksel test etmesi gerektiğini varsayma.
4. **Önemli not:** Başka bir devletin limanının pozisyonunu veya gizli rota/teknoloji/ambargo bilgisini sadece haritadan seçim rahat olsun diye açma. Explicit seçim gerçekten kanonik sözleşmeye işlenemiyorsa gizleyerek otomatiğe çevirme. **Eksik kalanı dürüstçe raporla.**

**SON DURUM HEDEFİ:** Haritadan bir çıkış ve varış limanı seçen insan oyuncu, küçük bir mobil seçim şeridinde hangi limanları seçtiğini görecek; bu seçim kanonik teklif onayına ve fiziksel sevkiyata aynen yansıyacak. Seçim yapılmamış eski ticaret/hediye/AI akışları önceki gibi çalışacak; misafir yeni harita bilgisi öğrenmeyecek.
