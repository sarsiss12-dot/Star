# STARS — BİLİM-PANEL-YENİLEME.0
## Bilim ekranında gereksiz tam yenileme, dokunma/odak ve kaydırma kaybı — dar UI düzenlemesi

**YÜRÜTÜCÜ:** Claude Code (High). **DEPO:** Yalnız \`sarsiss12-dot/Star\`.
**KULLANICI İSTEĞİ:** Bilim/teknoloji ekranı açıkken oyun ilerliyor veya araştırma verisi değişiyor diye panelin baştan kurulması, haritanın sıçraması, seçimin/zoom/scroll'un sıfırlanması ya da dokunmanın boşa gitmesi engellensin. Araştırma ilerlemesi, hedef ve geçmiş gerçekten güncel kalsın. Bu bir **arayüz yaşam döngüsü işi**; araştırma/AI ekonomisi değişmeyecek.
**ÇALIŞMA DİSİPLİNİ:** Ayrıntılı görev bu Markdown'da; kullanıcıya manuel test yükleme. Çalışma ancak Claude Code'a kısa komut verildikten sonra başlar.

## 0. Sabit taban ve dal yetkileri

- **SABİT ÜRÜN TABANI:** Taslak PR #101 \`claude/stars-mp-donus-kabul0\` HEAD **\`3312cecb9b38ffd3dccbb15356371c59274a5ea6\`**. PR #101 yalnız test ve rapor ekledi; ürün çalışma zamanı PR #100'ün koduyla aynı. Bu kod, sade Borsa, 5-sıçrama liman ve Süresiz İlan'ın mevcut aday davranışlarını içerir. Dal ilerlerse farklı HEAD'i sessizce taban alma.
- **Görev dalı:** \`claude/stars-bilim-panel-yenileme0-gorev\` — bu Markdown hariç kod değişikliği YOK.
- **Uygulama dalı (sonra Claude Code açacak):** \`claude/stars-bilim-panel-yenileme0\`, görev dalının HEAD'inden. Sadece görev dalını hedefleyen **DRAFT PR**. \`main\` merge/rebase/force-push, Render/canlı relay, yeni ZIP/tag, ücretli işlem veya kullanıcıdan fiziksel test talebi YOK.
- Önce \`AGENTS.md\`, \`GPT-DEVIR.md\`, \`CLAUDE.md\`, \`CODEX-SON-RAPOR.md\`, PR #99 (yerinde Borsa paneli) ve PR #101 (MP/emülasyon) rapor ve testlerini oku. Kaynak kod, gerçek test komutları ve mevcut bilim testleriyle uyuşmayan belge varsayımlarını önce düzelt ve rapora yaz.
- Sabit oyun kimliği **96h10p58 / MP.8.9b57**; Save8 **v8**; MP paket **4**, protokol **1**. Yeni Save8/UI kalıcı alanı veya MP mesaj türü/protokol alanı zorunluysa DUR, kanıtla raporla. Geçici \`UI._science\` yerel görünüm durumu mevcut kurallarıyla kullanılabilir.
- Bu fazın üründe dokunabileceği alan dar: \`ui.js\` bilim paneli yaşam döngüsü, gerçekten gerekiyorsa ilgili küçük CSS/UI helper ve hedefli testler. Bilim puanı üretimi, \`researchTarget\` / \`setResearchMode\` kuralı, teknoloji önkoşulları, araştırma sırası, AI araştırma seçimi, otomatik/yarı otomatik araştırma mantığı, bilim olaylarının motor davranışı, zaman/RNG, Save8 biçimi, MP yetkisi değişmeyecek.
- Kapsam dışı: Borsa/ilan formu, transit/ambargo, ekonomi/enerji dengesi, Save8 genel eşdeğerlik onarımı, geniş panel sistemi refaktörü, oynanışta harita/filo düğmeleri, haberlerde küresel sohbet ve diğer UI talepleri. PR #94/#95 genel Save8 farkı, PR #97 CPU ve PR #101 gerçek fiziksel Android/internet NOT RUN açık kalır.

## 1. Sabit PR #101 kodunda doğrulanacak iki somut yeniden çizim yolu

**YOL A — oyun ilerlerken veri imzası:**
- \`ui.js\` \`UI.tick()\` → \`this.refreshScience()\`.
- \`UI.scienceSignature()\` \`e.techs,e.rq,e.rp,e.research,e.techMul,e.streakB,e.streakN,e.inc.ara,e.ascend,e.ascendP,e.ethics,e.mizac,e.persLock,e.physio\` dizisinin JSON'unu karşılaştırıyor.
- \`refreshScience()\` bilim penceresi açıksa imza değişince \`scienceRemember();openScience()\` çalıştırıyor.
- \`openScience()\` \`surfaceReplace(pane, …p_bilim(), 'science')\` ile **tüm** \`.scienceBox\` / \`.scienceRoot\` / \`.scViewport\` DOM yapısını yeniden oluşturuyor. \`scienceRemember()\` scroll pozisyonunu saklasa da etkin dokunma, pinch, odak, açık \`details\` ve gerçek node kimlikleri değişiyor.
- Araştırma puanı/progresi ve \`e.inc.ara\` gerçek oynanışta periyodik değişebilir; **değişim olmasın** değil, **değişimi yerinde göster**. Puan/ETA/progress yanıltıcı biçimde donmuş kalamaz.

**YOL B — kullanıcı eylemi:**
- \`scienceAction()\` önce \`scienceRemember()\` çağırıyor, sonra \`scienceTab\`, \`scienceFilter\`, \`scienceMode\`, \`scienceQueue\`, \`scienceRoute\`, \`scienceMove\`, \`scienceNode\`, \`scienceFocus\`, \`scienceRemove\` gibi çoğu olayda \`openScience(focus)\` ile tam panel yeniden kuruyor.
- \`scienceZoom\` bugün \`scienceApplyZoom()\` ile zaten yerinde yapılıyor; bunu bozma. Sekme ve geçmişe **bilinçli geçişte** içerik kökü farklı alt görünüm olarak kurulabilir, fakat \`.scienceBox\` çerçevesi ve \`#diploPane\` korunmalı. Aynı bilim dalında otomatik progres, kuyruk aç/kapat, hedef odak veya liste kaydırması için viewport ve çerçeve yeniden yaratılmamalı.
- \`scienceState()\` \`_scienceWorld!==G.p\` olduğunda görünüm taslağını yeniliyor; burada **oyuncu/devlet değişiminde** eski devletin gizli araştırma durumunu tutma. \`s.tab, s.focus, s.zoom, s.positions, s.queueOpen, s.filter, s.route, s.detailOpen\` akışı korunmalı, ancak başka devletten gelen veri sızmamalı.
- \`scienceRemember\`, \`openScience\` ve pinch/scroll/touch dinleyicileri eski davranışın ayrıntısını koruyor; taşıyıcı node sabitlemek için listener'ları tekrar tekrar bağlama.

**ÖNCE GERÇEK NEGATİF KONTROL:** Sabit K0 PR #101 \`3312...\` kodunda yerel Chromium kullanarak (a) bilim açıkken 3–6 oyun ayı boyunca gerçek \`e.rp\` artışı, (b) kuyruk aç/kapat, (c) bir hedefi seç ve önkoşul ayrıntısını aç, (d) mod değiştir, (e) pan/pinch/scroll sırasında tick ve host snapshot geldiğinde hangi DOM köklerinin değiştiğini, \`surfaceReplace/openScience/p_bilim\` çağrı sayılarını, scroll/zoom/focus farklılıklarını ölç. Semptom görünmezse uydurma; hedefli gerçek reproduksiyon yoksa yalnız regresyon kanıtı ve koşul gerekçesi yaz, geniş refaktöre girişme.

## 2. İstenen kullanım deneyimi — mobil önce

- Bilim paneli **açık kalırken** araştırma aylık ilerlediğinde teknoloji haritası, \`.scViewport\` ve dış \`.scienceBox\` aynı DOM nesnesi kalır; kullanıcının parmağıyla kaydırdığı pozisyon, \`scrollLeft/Top\`, zoom %70–160, odak teknolojisi, açık ayrıntı ve kuyruk açılmışlık durumu korunur. Açık aktif \`details\` kendi kendine kapanmaz; panel kullanıcı istemeden tepeye atlamaz.
- **Yerinde güncellenen veri:** aylık araştırma geliri, dal başına araştırılan teknoloji/puan/cost, node durum ve metinleri, hedef işaretleri/sıralaması, önkoşul bağı, kuyruk ETA, tamamlanan teknoloji ve geçmiş kaydı; geçerli veri değişiminde en geç sonraki görünüm yenilemesinde doğru değer çıkar. “Rebuild 0” hedefini ekranı dondurarak geçmek **KESİN YASAK**.
- **Kullanıcı eyleminde:** dal sekmesi, Geçmiş, geçmiş filtresi, Manuel/Yarı otomatik/Otomatik, hedef ekle/çıkar/öne al/sona al, önkoşul, rota göster/gizle, kuyruk aç/kapat, zoom reset ve iki parmak pinch. Yetkili mutasyonlar yalnız gerçek komutla gerçekleşir; görünüm eylemi başka araştırma hedefi/puan/kuyruk üretmez.
- **Kök ve alt bölge ayrımı:** \`#diploPane\` ve \`.scienceBox\` Bilim açık olduğu sürece kararlı; mümkünse \`.scienceRoot\` ve aynı dalın \`.scViewport\` da kararlı. Dal değişiminde yeni bir dal içeriği, Geçmiş↔Ağaç geçişinde panel içeriği değişebilir. Yalnız yerel veri değişiminde üst yüzeyi, \`.scViewport\` ve aktif dokunma hedefini yeniden oluşturma. Yeni stateful UI kitaplığı veya tüm oyun arayüzü refaktörü getirme.
- **Görünürlük ve gerçek olaylar:** teknoloji bitince ilgili node tamamlandı, kuyruk ve geçmiş doğru; gerçek host onayı/ret sonrası panel yetkili son hale gelir. Teknoloji kilit/ön koşul/gereksinim değişirse yanlış tıklanabilir node bırakma. Yetkisiz tıklama engellenmeli; araştırma motoruna sahte başarı/iyimsser tamamlama eklenmez.
- **Kapat/aç ve dünya geçişi:** kullanıcı Bilim'i kapatıp bilinçli açarsa kendi devletine ait son anlamlı görünüm/zoom/sekme korunabilir; kayıt yükleme ve yeni oyuncu/devlet seçimi sırasında eski devletin araştırma/oturum önizlemesi taşınmaz. Genel Save8 dosyasına özel \`scienceUI\` alanı ekleme.
- **Etkileşim:** dokunmatik kaydırmayı node tıklaması sanma; uzun dokunuş/iki parmak pinch yanlışlıkla hedef seçmesin; kullanıcı bilinçli teknolojiye bastıysa tek hedef eklensin; \`aria-pressed\`, \`aria-expanded\`, \`details.open\` güncel ve erişilebilir olsun.

## 3. Host / misafir / güvenlik

- **Solo:** \`researchTarget(G.p,...)\` ve \`setResearchMode(G.p,...)\` mevcut oyun kurallarıyla işler, görünüm salt yansıtma.
- **MP host:** kanonik dünya tek otoritedir. Bilim paneli değişikliği \`G\` / araştırma puanı / \`G.day\` / RNG'ye yeni yazma yapamaz.
- **MP misafir:** \`research/mp6/client/guest-stars.js\` zaten \`researchTarget\` → \`{kind:'research',tech,action,position}\` ve \`setResearchMode\` → \`{kind:'researchMode',mode}\` host komutu ile sarmalıyor. Yeni UI bu yolları bypass etmemeli; misafir kontrolü sadece kendi devletine aittir. Müsait araştırma ve geçmiş host projeksiyonuyla yenilenir, başka devletin teknoloji haritası/ağacı/istihbaratı görünmez.
- Misafirden gönderilen gerçek araştırma komutunda host ACK ve sonraki ayna revizyonu ayrıdır. Komutu reddedilirse görünüm host'taki son yetkili araştırma durumuna geri döner; hayalî hedef/puan persist etmez. Önceki resync/cid idempotency korunur.
- Host H + B + C, ayrı devletler, farklı araştırma takımları: B kendi bilim panelinde kaydırırken C'nin bilim seviyesi ve özel bilim/anomali kartları görünmez. Ağ kesik, eski snapshot, reconnect ve kayıt→yeni oda için doğru güncel veri; oyun görüşü beyaz listesi ve kişisel kararlar değişmez.
- Kaybolan bilim anomalileri veya Haberler → bilim olay kartları **bu işin doğrudan kapsamı değil**; sınır testte ayrıştır: bilim *paneli* yenilenmesi ile karar/olay *bildirimi* kaybını birbirine karıştırma.

## 4. Ölçülebilir kabul kapıları (K0 → aday, aynı ortam)

### T0 — Kaynak kıyas / negatif kontrol
- K0 PR #101 ve uygulama dalını aynı Chromium/tarayıcı/seed/test sırasıyla karşılaştır. \`UI.tick→refreshScience→openScience/surfaceReplace\` ve \`scienceAction\` yolları için gerçek DOM identity, render çağrı sayısı, event bağlanma sayısı, scroll/zoom/detail açık hâli kayıtlı.
- K0'da mevcut olan gerçek hata ve en küçük kök neden açıklaması yoksa ürün koduna kör değişiklik yapma. K0'ya göre yeni FAIL sıfır.

### T1 — Solo Chromium: 3 yatay görünüm ve etkileşim
- \`800×360\`, \`844×390\`, \`915×412\`, landscape, mobile, touch ve \`deviceScaleFactor\` kaydı.
- Bilim ağacı aç; 3 dal, Geçmiş, araştırma modu, seçilebilir/kilitli/bitmiş teknoloji, hedef + önkoşul, sıra değişimi, kuyruk ve detay/rota alt akışlarını gerçek UI dokunuşuyla dolaş. Zoom 0.7, 1.0, 1.6 ve pinch; tek parmak scroll sırasında node yanlış tıklaması 0. Farklı dalın kendi scroll pozisyonu akılda kalır.
- Gerçek oyun \`G.day\` ilerlerken araştırma puanı 0→pozitif, mevcut teknoloji tamamlanması ve yeni önkoşul/plan doğması, \`e.inc.ara\` net değişimi. Sadece test state'i elle değiştirilerek elde edilmiş sonuç **gerçek tick** gibi etiketlenmez.
- Aynı dal açıkken **30 ardışık** progress/UI verisi güncellemesinde \`.scienceBox\`, \`.scienceRoot\`, \`.scViewport\` \`===\` aynı; \`openScience/surfaceReplace\` bu otomatik güncellemelerde **0**; scroll/zoom/detail durumunda sıçrama yok; ilerleme metni gerçeği izliyor.
- Hedef düğmesine art arda tıklamak dışında normal scroll, zoom, mode bilgisi veya \`scienceFilter\` dünya mutasyonu/RNG üretmez. Tek hedef eylemi yalnız bir hedef/rev; geçersiz/kilitli eylemler motora göre doğru.

### T2 — Host + 2 misafir, yetki ve iyileşme
- Yerel üretim relay/Chromium H + B + C, 100 sistem/9 AI ve en az bir 500 sistem/16 AI, üç telefon yatay boyutuyla. B/C iki farklı teknoloji/araştırma durumu ve farklı yetkili keşif görünümü.
- Misafir Bilim açıkken host 3–6 ay ilerlesin, snapshot/diff gelsin: ilerleme/aktif araştırma/doğru kilitli node/ETA güncellenir; kullanıcı scroll, odak, zoom ve açık detay sıfırlanmaz. Reconnect/resync sırasında panel crash/boş görünüm yok, başka devletin bilim/kişisel olayları sızmaz.
- B node hedef seçsin, C görünümü değişmeden kendi teknolojisine baksın. Host kabul/ret, eski \`cid\`, yinelenen komut, yalnız tek hedef/tek mutasyon; açık kararların host hızına etkisini yanlış 'UI freeze' sayma.
- Save8'dan yeni oda açma ve eski devlete dönüşte bilime ait doğru host araştırma durumu. Özellikle PR #101 \`DA/DB\` ve \`N/R/J/I\` senaryolarının kendi orijinal kabul anlamı korunmalı.

### T3 — Ekran CPU/GC ve güvenli algoritma
- UI açık \`30\` ve mümkünse \`100\` teknoloji node'lu uzun ağacı, açık \`20\` hedefli kuyruk, Geçmiş filtreleri; 120 ilerleme yenilemesi \`p50/p95\` K0 vs aday, \`openScience\`, \`surfaceReplace\`, \`p_bilim\`, DOM node mutation, listener sayısı ve bellek/CPU gözlemi. Test fixtürü oyun içi teknoloji miktarından bağımsızsa sentetik olarak belirt.
- Yeni kod, aylık ilerlemeyi güncellerken baştan \`scienceLayout\` hesaplaması ve tüm node'ların DOM'unda gereksiz full replace üretmemeli; yerinde diffin de beklenmeyen O(n²) yoluna girmediğini ölç. Karşılaştırmada A/A/ABBA ve aynı ortam dalgalanması; p95 ≤ +%5 hedef, gürültü > %5 ise KISMEN; sayıyı icat etme.
- Bilim paneli **kapalıyken** yeni sürekli pahalı hesap veya DOM sorgusu yok; MP host tick/AI simülasyonu performansı öncelikle korunmalı.

### T4 — Regresyon, Save8 ve ürün sınırı
- Hedefli bilim Node ve gerçek Chromium testleri; mevcut bilim/araştırma/AI/otomatik araştırma, teknoloji takası, bilim anomali, lobi/MP senaryolarını incele ve **gerçek komutlarıyla** PASS/FAIL kaydet.
- Tam \`STARS_TEST_WORKERS=3 node tests/run-all.js\` mümkünse K0/aday aynı sistemde; PR #101 tabanında **273 paket / 7022 PASS / 54 mevcut FAIL / 13 NOT RUN**; eski FAIL kimlikleri aynı, **yeni FAIL sıfır**. Testler eski duruma dayalıysa beklentiyi gevşetmek yerine davranış ve gerekçeyi açıkla.
- Save8 v8/motor/RNG eşdeğerliği: görsel güncellemeyi tetikleyen dünyada simülasyon ve araştırma hedefi aynıysa Save8/RNG bayt düzeyinde aynı; gerçek bir kullanıcı eylemi sonucu normal farklılaşma ayrı. Yeni UI state'i Save8 alanına yazma.
- Değişen runtime hashleri için \`RELEASE-MANIFEST.json\` yalnız gerekiyorsa; \`tools/verify-release.py\` doğrula, build/sürüm/ZIP/MP protokolüne dokunma.
- Fiziksel Android, gerçek internet/LAN ve Render **NOT RUN**. Eski Save8 P62 farkı ve PR #97 CPU/enerji riski ayrı, sonuçta görünür.

## 5. Uygulama sınırı ve durma koşulları

- Mümkünse bilim çerçevesi/aynı dal viewport'unda **güncelleme yerinde** olacak şekilde küçük \`UI.refreshScience()\` ve \`UI.scienceAction()\` onarımı; \`p_bilim\` HTML'inin tüm ekrana basılmasını tüm kullanıcı akışında tekrar etmeyen amaçlı değişiklik.
- Borsa \`marketRender/mktMorph\` yaklaşımını **örnek** olarak incele; onu bilim paneline kör kopyalayıp \`touchstart\`/pinch ve \`details\`/SVG yüzünden bozulmaya izin verme. Gerekirse bilim için dar token/patch yaklaşımı ama neden sınırlı olduğunu ölç.
- **Önemli:** Gerçek araştırma tamamlanması, hedef değişimi veya Geçmiş↔Ağaç geçişinde bazı *alt bileşenler* gerçekten değişebilir; bu doğal ve izinli. Kötü olan, sırf e.rp arttığı için tüm panel/viewport'un yeniden yaratılması. Eski DOM nesnesini korurken yeni teknoloji ayrıntı/erişim bilgisinin yanlış kalması FAIL.
- Yeni dinleyici/kanca kodu aynı \`.scViewport\` üzerine per-tick ikinci üçüncü kez bağlanmamalı. Bir dal geçişinde eski event handler temizliği ve güvenli mount; kullanıcı dokunuşu sayısı ile komut sayısı ilişkilendir.
- Eğer farklı MP ayna projeksiyonu veya araştırma yetkisi olmadan doğru güncelleme imkânsızsa yeni gizli bilgi açma, yeni protokol ekleme; bu alt testi BLOKE ve ayrı karar notu yaz.
- Kullanıcı şimdilik fiziksel test yapamıyor, çalışma ona ek iş çıkarmayacak. Doğrulanamayan fiziksel oynanışa “geçti” deme.

## 6. Türkçe GitHub teslimi

1. Ayrı dal \`claude/stars-bilim-panel-yenileme0\`: hedefli bilim UI yaması (yalnız kanıtlı ve dar), yeni Chromium SP/MP + Node regresyon testleri, rapor/ham kanıtlar.
2. \`reports/codex/BILIM-PANEL-YENILEME0-SONUC.md\` ve \`reports/codex/BILIM-PANEL-YENILEME0-DEVIR.md\`: taban/görev/başlangıç/bitiş SHA, önceki semptom ve kod yolunun kanıtı, otomatik progress/host snapshot kök DOM identity, scroll/zoom/focus, 30/120 güncelleme, MP yetki/ana dal kontrolleri, Save8/RNG, CPU A/A, mevcut Node FAIL/NOT RUN, gerçek Android/internet NOT RUN ve kapsam dışı kalan sorunlar. Ham günlük/ekran görüntüleri \`reports/codex/evidence/bilim-panel-yenileme0/\`.
3. \`CODEX-SON-RAPOR.md\` yalnız bağlantı; gerekiyorsa manifest hashleri. Görev dalını hedefleyen **taslak PR** aç, URL, tam HEAD, değişiklik listesi ve kabul kararını yaz. Main'e merge, Render, sürüm, harcama, Save8 biçimi ve MP protokolü YOK.
4. Kabul kapılarını **A UI kararlılığı / B taze veri / C MP host-misafir / D kayıt ve motor eşdeğerliği / E performans ve regresyon / F saha** olarak ayrı TAMAM/KISMEN/BLOKE/NOT RUN bildir. İlk negatif kontrol semptom üretmezse sebepsiz büyük refaktör yapma, yalnız doğrulanmış gerekli dar düzeltmeyi işle.

**BİTİŞ HEDEFİ:** Bilim ağacı oyun oynanırken güncel kalacak ama paneli sürekli baştan çizerek oyuncunun dokunuşunu, kaydırmasını, zoom'unu ve seçili teknolojisini kaybettirmeyecek. Her gerçek hedef/araştırma eylemi hâlâ host yetkisiyle ve tek kez uygulanacak.
