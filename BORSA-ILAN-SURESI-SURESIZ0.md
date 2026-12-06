# STARS — BORSA-İLAN-SÜRESİ-SÜRESİZ.0
## İlan panosunda kalma süresinin sade seçimi ve kullanıcı tercihli “Süresiz ilan”

**YÜRÜTÜCÜ:** Claude Code — yüksek düşünme.
**DEPO:** YALNIZ \`sarsiss12-dot/Star\` — JS/Canvas/PWA STARS galaksi 4X.
**GÖREV SINIRI:** Yeni bir *ilan panosunda kalma süresi* seçimi ve isteğe bağlı **Süresiz** anahtarı. Süresiz ilan, kendi başına süresi dolmadan **eşleşene veya sahibi iptal edene kadar** açık/erişilebilir kalır; borsanın kapanması, sahibin geçersizliği ve mevcut kanonik güvenlik kapıları yine uygulanır. Bu, **sözleşmenin süresiz olması, ayda sonsuz gönderi veya süresiz ticari transit hakkı** değildir.

## 0 — Kanonik kaynak, dallar, onay ve DUR kuralı

- **ÜRÜN TABANI SABİT:** taslak PR #99, \`claude/stars-borsa-sade-panel0\`, tam HEAD **\`05cb6d66ac0ea8eba5cd9521b64e32d3e48aec77\`**. Bu SHA'daki \`reports/codex/BORSA-SADE-PANEL-ILANLAR0-SONUC.md\` / \`...-DEVIR.md\` ve uygulama testleri sabit referanstır. PR ilerlediyse farkı raporla ama sessizce yeni commit'e geçme. PR #98 ambargo araştırması ürün tabanı değildir.
- **Görev Markdown dalı** \`claude/stars-borsa-ilan-suresiz0-gorev\`: sadece bu görev dosyası. Ürün kodu bu dalda değiştirilmez.
- **Gelecekteki uygulama dalı** \`claude/stars-borsa-ilan-suresiz0\`: Claude Code, görev dalının HEAD'inden ayrı dal açar. Sonuçta görev dalını hedefleyen yalnız TASLAK PR; main ile merge yapılmaz.
- Başlamadan \`AGENTS.md\`, \`GPT-DEVIR.md\`, \`CLAUDE.md\`, \`CODEX-SON-RAPOR.md\`; PR #96 (dört ilan görünürlüğü), #97 (3→5 sıçrama), #99 (sade Borsa/yerinde form) raporları ve kodlarını oku.
- **BU SOHBETTE UYGULAMA BAŞLATMA YOK.** Claude Code'a ayrıca aktarıldıktan sonra bu görev uygulanabilir. Main merge, force-push, rebase, canlı Render/relay, ücretli bulut işlemi, yayın ZIP/tag, ürün sürüm artırma YASAK.
- **KAYIT KIRMIZI ÇİZGİSİ:** Save8 v8 alanları/biçimi, MP paket 4/protokol 1 ve eski kayıt uyumluluğu değişmeden güvenli süresiz ilan temsil edilemiyorsa **uygulamayı DURDUR**, raporda hangi alan/hangi doğrulamanın engellediğini göster. Yeni Save8 alanı/tipi, \`board.v\` sürümü, yeni MP wire alanı/protokol veya yeni manifest sürümü uydurup geçme.
- Sabit oyun kimliği: **96h10p58 / MP.8.9b57**. Güncellenen JS/HTML için gerçekten gerekirse manifest dosya SHA'larını güncelle; sürüm adı/protokol/ZIP değişmeyecek. Genel Save8 kesintisiz-kaydet/yükle semantik kusuru (PR #94/#95), 500/42 savaş zinciri ve PR #97 geç oyun/borsalı CPU riski çözülmüş SAYILMAZ.

**KAPSAM DIŞI:** Ambargo AI kararı ve uyarı dengesi, bilim ekranı, ekonomi/enerji ve savaş, yeni ticaret/konvoy sistemi, haritadan liman seçimi, misafirin yanlış “Uygun rota yok” önizlemesinin tamiri, transit izninin 5 yıl/süresiz politikası, ticaret ağının 5 sıçrama dengesi, genel Save8 biçimi veya N/R eşdeğerlik düzeltmesi, PWA protokol yükseltmesi, başka proje/depo.

## 1 — Başlangıç kodunda önemli gerçekler (doğrula, soyut yeni motor kurma)

**\`commerce.js\`** PR #99:
- \`Commerce.boardCfg={days:180,minDays:30,maxDays:360,open:64,perEmpire:4,perAi:2,bids:8,bidsPerEmpire:6,rounds:3,history:48,maxEtk:2000,recent:6}\`.
- \`boardNorm(spec)\` mevcut \`days\` değerini sayıya dönüştürür; \`boardSpecIssue\` 30–360 gün kontrolü yapar; \`boardPost\` ilanı \`{born:G.day,until:G.day+s.days,st:'open',...}\` olarak yaratır.
- \`boardTick\` borsa kapandı / ilan sahibi geçersiz / \`G.day>=L.until\` durumlarına göre \`boardClose\`; \`boardBidIssue\`, \`boardOwnerIssue\`, \`boardView\`, \`boardAiTurn\`, \`boardTrim\` ve \`boardRestore\` da \`until\` okur.
- \`boardClose\` pending/agreed tekliflerin durumunu kapatır, \`boardCancel\` ilan sahibi tarafından yapılır, \`boardAccept\` **son onay** ve tek gerçek \`executeDeal\` sonrası \`matched\` olur, ilan ücreti yalnız başarılı eşleşmede bir kez kesilir.
- Save8 v8 \`G.market.board\` (opsiyonel) ilan \`born\` ve sayısal \`until\` alanlarını taşıyor. \`boardRestore\` \`Number.isFinite\` benzeri sayısal kontrol, \`until>=born\`, rev/bid/owner/limit vb. doğrular. Bunu değiştirmeden süresiz anlamı taşıyacak kadar güvenli bir **mevcut sayısal değer** var mı, ilk araştırma konusu.
- AI'nın yeni ilan örnekleri \`spec.days=120\` gibi **sonlu** sabit sürelerle yaratılıyor ve \`aiTalk\` bekleme süresi \`spec.days+90\` kullanıyor. Bu iş AI varsayılanına, ilan frekansına, stratejisine veya otomatik ilan iptal politikasına dokunmayacak.

**\`ui.js\`** PR #99:
- Sade Borsa açılış ekranı → tek **📋 İLANLAR** → liste / **＋ İLAN OLUŞTUR**.
- \`UI.boardUi()\` taslağı \`days:180\` ve \`tab:'home'\`; \`UI.boardFix()\` günleri 30–360 sınırlar; \`UI.boardSpec()\` spec'i oluşturur.
- \`UI.boardFormHtml()\` \`data-mkf="days"\` yuvasında şu an \`İLAN SÜRESİ (gün)\` için ±30 düğmeleri sunar.
- \`UI.marketRender()\`, \`mktMorph()\` sayesinde 30 form dokunuşunda \`#diploPane\`, \`.mktBoard\`, \`#mktForm\` kimlikleri ve scroll/odak korunuyor; kullanıcı alanı değişince \`openMarket()\` tüm panel yeniden çizilmez.
- \`boardHtml\` liste ve kendi ilanlarında \`left(L)=>Math.max(0,Math.ceil(L.until-G.day))\` basıyor; bu **süresiz için milyarlarca gün olarak gösterilemez**.
- \`research/mp6/client/guest-stars.js\` form ve görünüm için yerel eylem, \`board\` host komutunun \`spec\` JSON parametrelerini geçirir; misafir yetkisiz ilan veya başka devletin gizli rota/limanını görmez.

**Güvenli temsil araştırması:** Kayıt ve MP şemasını değiştirmeden bir *sonlu, JSON'da kaybolmayan, diğer geçerli tarih değerlerinden ayrı* ilan sonu değeri kullanmak mümkünse değerlendir. Mevcut \`Number.MAX_SAFE_INTEGER\` ticari transit süresiz izin için zaten kullanılıyor; ancak **ilan için otomatik aynı sabiti seçme**. Önce ilan \`boardRestore\`, zaman karşılaştırması, \`boardView\`, teklif revizyonu, \`boardTrim\`, haberler/AI taraması, MP ayna ve \`G.day\` üst sınırları boyunca çakışmadığını/dosya güvenliğini kanıtla. \`Infinity\`, \`NaN\`, JSON'da \`null\`a dönüşen \`Infinity\`, \`string\` yerine tarih, yeni \`permanent\` Save8 alanı **yasak**. Güvenli sonlu temsil yoksa **DUR**.

## 2 — Görsel ve oyuncu akışı (yanlış anlaşılmayan süre)

- **İlan Oluştur → “İlan panosunda kalma süresi”** açık adı; **“Sözleşme süresi / sevkiyat sıklığı”** ile asla birleştirme.
- Kullanıcı süreyi **kolay dokunuşlu** hazır seçeneklerle seçebilsin: mevcut 30–360 gün aralığı içinden örneğin **30 / 90 / 180 / 360 gün**. Dilersen mevcut ±30 hassas ayarını koru; ana işlev, birkaç dokunuşla süre seçimi.
- **İsteğe bağlı “Süresiz” anahtarı** varsayılan **kapalı**. Açılınca panoda kalma süresi görünümü “Süresiz — eşleşene veya sen iptal edene kadar” olsun; sonlu gün düğmeleri etkin değilse durumu anlaşılır. Kapatılınca kullanıcının önceden seçtiği **sonlu gün** değeri geri gelsin (varsayılan 180); negatif, sıfır, limit dışı veya kimliği belirsiz tarih çıkmasın.
- “Süresiz” **yalnız oyuncunun bu ilanda açık seçimi**; AI ilanları, eski ilanlar ve arayüzdeki mevcut taslaklar otomatik süresize dönüşmez. Tek seferlik **ve aylık** ilan türünde seçenek olabilir; ama **eşleşme sonrası aylık sözleşme ay sayısı ve gönderi periyodu bugünkü gibi sonlu ve ayrı** kalır.
- Liste, Pazar, Gelen Teklifler, İlanlarım, bildirim ve teklif kartlarında süresiz ilanda **“Süresiz”**, sonlu ilanda gerçek **kalan gün** göster. Borsa ana özetinde **açık ilan** sayımı sonlu ve süresizi kapsasın; sonsuz geri sayım veya \`NaN\`/büyük sayı yok.
- Hızlı şablonlar, \`mode\`, \`every\`, \`months\`, kaynak, fiyat, miktar değişikliği, ana ekran→İlanlar→Oluştur gezintisi ve MP snapshot sırasında süresiz taslağını kaybetme.
- **PR #99 yerinde form koruması ZORUNLU:** \`data-mkf="days"\` içindeki anahtar/selector'ları kullan; sıradan “süresiz” aç/kapat, hazır gün seç, ±30, hızlı şablon sırasında \`surfaceReplace\`, \`boardHtml\`, \`openMarket\` **sıfır**. Aynı \`#diploPane\`, \`.mktBoard\`, \`#mktForm\` DOM kökleri; scroll, odak ve taslak kalır. Gerekirse yalnız days bloğu ve özet/validasyon yerinde yenilenir. Yeni büyük UI mimarisi veya bütün paneli yeniden çizme YOK.
- Dokunma için 800×360, 844×390, 915×412 yatay mobil; kolay erişilir boylar, klavye gerektirmez, yatay taşma olmaz. Aylık sözleşme **“süre (ay)”** ile ilan süresi yan yana net ayrı isimlerde olmalı.

## 3 — İlan yaşam döngüsü (içerik ve ekonomi DEĞİŞMEZ)

Aşağıdakilerin her birinde **statü/teklif/ücret/konvoy doğruluğu** korunmalı:
1. **Sonlu ilan:** 30,90,180,360 gün; \`G.day<L.until\` açık ve görünür, **eşitlikte \`G.day===L.until\` süresi doldu**, \`boardTick\` ile \`expired\`; kalan tekliflerin \`closed\` olması, yeniden bid/accept engeli, şişmeyen geçmiş, ücret **eşleşmediyse sıfır**.
2. **Süresiz ilan:** Vade yüzünden \`expired\` olmaz; 360+ gün, 1.800+ gün ve uzunca kampanyada bile ilan kotasında açık kalır, yeni ilan açmak için kendiliğinden “süre doldu” hilesi yok. Kullanıcı **iptal** ederse \`cancelled\` ve bekleyen tekliflerin \`closed\` olması; ücret ödenmemiş ilan için ücretsiz.
3. **Süresiz eşleşme:** Bir teklif sahibi teklif verir (AI/insan kendi kuralları), karşı/son onay döner, **tek** başarılı \`boardAccept\` ile \`matched\`, o ilandan tekrar eşleşme yok; ilan ücreti **eşleşmede bir kez**; stok ancak gerçekten fiziksel yüklemede; tek sefer için tek konvoy/teslim makbuzu; aylık için mevcut \`months\`/ \`every\` gün ve tekrar eden fiziksel teslimatlar.
4. **Borsa kapalı / devlet öldü / arındırıcı veya başka \`boardActor\` yetki kaybı:** eski kanonik \`boardTick\` kapanış/güvenlik kararı korunur. “Süresiz” **yasal erişimin sonsuza dek garantisi** değildir; eşleşene/iptale kadar süresiz görünürlük ancak borsa ve ilan sahibi halen geçerli ise geçerlidir.
5. **Kota ve oran:** Bütün açık ilanlar, süresizler DAHİL \`boardCfg.open=64\`, insan \`perEmpire=4\`, AI \`perAi=2\`, yeni ilan sıklığı \`recent=6\`, teklif sayısı, tur revizyonu ve gecikme koşullarını kullanır. Süresiz ilan kotayı yıllarca meşgul edebilir: UI bunu açıkça söylesin; kota dolunca yeni ilanı gizli ekleme, bedava alan yaratma yok.
6. **AI:** AI kendi var olan 120 günlük \`spec.days\` ilanlarıyla çalışır; serbest piyasa denge/otomatik teklif sırası/gelir politikası korunur. AI'nın süresiz ilan açması kendiliğinden yeni varsayılan olamaz; oyuncunun süresiz ilanına teklif verme ve son onay kuralları çalışır.
7. **Görünürlük:** \`boardSees\` karşılıklı temas; temassız devletin ilanı host/misafir paketinde yok; rota eksikliği ilanı gizlemiyor; kapalı/kabul edilmiş ilan yalnız mevcut tarihsel teklif görünürlüğüyle gösteriliyor. MP misafir ayrı empires listesi veya gizli liman bilgisi almaz.
8. **İzin/ambargo/savaş:** Borsa ilanı vadesiz olsa da \`pairGate\` ve \`boardPlan/boardBid/boardAccept\` gerçek politik izin/rota/hacim/ambargo/savaş kapılarını sürekli denetler; bekleyen teklifin önündeki gerçek engel kalkabilir ama gizli insan onayı gerçekleşmez.

## 4 — Save8 v8 ve MP protokolü SABİT (önce kanıt, uyumsuzsa DUR)

**Önce kaynak ve fixture ile temsil yeterlilik denetimi:**
- \`boardNorm\` ve \`boardSpecIssue\` için yalnız süresiz tercih açıkken mevcut **sayısal \`until\`** alanına kodlanabilecek tekil, finite, güvenli değer var mı? Değer kayda JSON'da **aynı sayıyla** yazılıyor mu, \`boardRestore\` aynı değeri koruyor mu, yüklemeden sonraki \`boardView\` ve host mirror aynı süresiz anlamı üretiyor mu?
- \`L.born\`, \`L.until\`, \`L.rev\`, \`L.bids\`, \`L.due\`, \`L.paid\` ve AI/save/MP alanlarının mevcut şeması korunmalı; ilan \`contract.until\` alanıyla **ASLA karıştırılmamalı**. Başka bir anahtar, \`board.v:2\`, \`isPermanent\` Save8 alanı veya JSON \`Infinity\` eklenemiyorsa/çakışıyorsa STOP.
- **Eski Save8:** P59/P60/P62/PR #96/#97/#99 döneminden eski \`until\` sonlu ilanlar eski günlerinde dolmaya devam eder; eski kayıt otomatik süresiz değişmez. Kullanıcının kaydını veya ekran görüntüsünü isteme/yükleme; koddan üretilmiş fixture kullan. \`boardRestore\` anti-spoofing/limit validasyonu bozulmamalı: \`until\` değerine rastgele aşırı büyük/eksik/null/string/enjekte edilmiş veriyi kendiliğinden süresiz kabul etme.
- **MP:** host otoriter ilan \`spec\` ve validasyon, misafir yalnız yerel UI taslağı; aynı \`board\` komutu/JSON payload formatı, sayısal alanlar ve revizyon idempotence korunmalı. İnsan son onay yerine AI/host kendi kararını dayatamaz. Önizleme yararı için misafire gizli rota/liman/partner stok alanı taşınmaz.
- **Kayıt yüklemede:** aktif süresiz ilanın birinci ve ikinci Save8 roundtrip'i, timeout/oy değişikliği, owner death, borsa kapanışı, teklif ilişkileri, izin/pakt, konteyner/borsa/konvoy altında gerçek mevcut mantık; \`serialize→deserialize→serialize\` boyunca doğru ve kararlı.
- **Genel Save8 N/R eşdeğerliği:** PR #94/#95'teki \`sys[]._reach\` ve enerji/Etki ayrışması **düzeltilmez**; hedefli ilan roundtrip geçmesi genel yayın engelini kaldırmaz.

**BİLGİLENDİRME:** Sayısal sınırın kendisi sağlıklı diye kanıt olmadan \`Number.MAX_SAFE_INTEGER\` gibi bir değeri her \`until\` noktasına geçirip görünmez yan etki yaratma. Yalnız kapsam içindeki bütün \`until\` tüketicileri, önce/sonra testler ve MP doğrulaması tutarlıysa bu temsil kabul edilebilir. Güvenli/geri uyumlu temsil için protokol/Save8 biçimi veya sürüm değişikliği şart oluyorsa **uygulama koduna devam etme, sorunu raporla**.

## 5 — Önce negatif, sonra pozitif kabul testleri

**T0: kaynak/lifecycle negatif kontrol.** PR #99 \`05cb6d66...\` kodunda 30–360 kuralı; vade sınırı \`boardSpecIssue\` ile ret; \`G.day===until\` expiry; 360+ görünürlük yok; test fixture ve SHA. Ardından süresiz taslağı *yalnız kullanıcı onayıyla* oluşturma.

**T1: sadece süre seçimi — UI ve yerinde güncelleme.**
- 3 mobil yatay 800×360 / 844×390 / 915×412: hazır 30/90/180/360 gün; ±30; seçili sürenin özetinde gerçek ilan vadesi; Süresiz aç-kapat-aç, sonlu süre geri; 30 karışık etkileşim (miktar, mode, price, vade dahil).
- \`#diploPane\`, \`.mktBoard\`, \`#mktForm\` aynı DOM kökleri, scroll ve odak korunur. 30 alan güncellemesinde \`openMarket/surfaceReplace/boardHtml/boardView\` sıfır; veri/Etki/konvoy/RNG değişimi sıfır. İlanı yayımlamak için \`mktPost\` explicit ve tek tıklama.
- Aylık anlaşmada \`months\` ve \`every\` kullanıcı Süresiz'i açsa bile değişmez; formun gördüğü sözleşme süresi doğru.

**T2: yaşam döngüsü / kota / teklif.**
- 30/90/180/360 sonlu: gün \`until-1\` açık; tam \`until\` kapanır; stale rev, expired bid ve owner accept kapalı. Aynı borsa olayları süresiz açıkta yıllarca geçer.
- 4 adet insan süresiz ilanı → 5'inci \`perEmpire\` gerekçesiyle ret; toplam 64 borsa açık sınırı; 6/30 günlük ilan limiti; AI perAi=2. Eşleşmeden iptal ücretsiz; eşleşmede tek ücret, iki kez son onay ret.
- Süresiz ilan farklı tarihte teklifler/kota, karşı teklif, geri çekme, iptal, eşleşme; \`matched\` sonra bir ikinci eşleşme yok. \`boardTrim\` kapanmış geçmişi korur, açığın süresiz diye kendiliğinden trim edilmesi yok.
- Borsa yasası kaldırılınca süresiz de \`cancelled\`; ilan sahibi öldü / fanatik/invalid olunca eski \`invalid\`; temas kopunca yabancıdan gizlenir, sahibin iptal yetkisi sürer.

**T3: Save8 ve eski kayıt.**
- Eski 30–360 ilanlar \`serialize/deserialize\` sonrası aynı expiry; P59 ücret önceden ödenmiş \`due/paid\` ayrımı korunur.
- Açık süresiz ilan: Save8 v8→2 yükleme, MP oda kapat/aç, \`until\` sayısal/finite, \`boardRestore\` korunur; hatalı \`null\`/\`Infinity\`/NaN/string/çok büyük rastgele \`until\` durdurulur, fail-safe rollback.
- Süresiz \`until\` ile \`contract.until\`, \`transit.portTransit\` kesin ayrılır. AI \`days=120\` ve \`aiTalk\` tarihi değişmez.

**T4: ilan görünürlüğü ve MP.**
- Koddan 4 geçerli karşılıklı temaslı AI ilanı; beşinci temas yok. Solo/host/2 misafir: 4 görünür, 5. hiçbir pakette değil. Süresiz satırda “Süresiz”; süresi dolmuş sonlu ilan gizli. Özel teklif yalnız sahibi ve teklifi veren devlet.
- Misafirde Süresiz anahtarı lokal; ilan gönderme host \`boardPost\` yetkisi; host gerçek doğrulama, revizyon ve tekrar komut idempotence. Bir misafir taslağı 30 dokunuşta değiştirince öteki misafir ve host UI state'i değişmez. Host durum güncellemesi, reconnect, yeni oda→Save8 ilan dönüşü.
- **Bilinen eski misafir önizlemesi “Uygun rota yok”** ayrı takip notu: bu fazda onarma, gizli liman açma veya yeni host preview ağı ekleme. Aktif yanlış metnin eski kaynaktaki örneği regresyon raporunda kalsın; bu sorunun giderildiği iddia edilmesin.

**T5: fiziksel konvoy, ekonomi, genel regresyon.**
- İlan süreSİZ olsa bile \`R1\` anlık kaynak aktarımı yok; \`R2\` stok fiziksel yüklemede düşer, tek varış makbuzu; \`R3\` insan son onayı ve MP host otoritesi. Gerçek 5 sıçrama, transit, savaş, ambargo ve borsa kapalı sınırları aynı.
- Süresiz **ilan** ile sonlu **aylık kontrat**: 3,12,120 aylık mevcut sözleşme koşulları, sefer 30–180 gün, uygun rota/kapasite/son onay/tek ücret. Eşleşme sonrası ilan artık açık değil, aylık sözleşme eskisi gibi belirli süre sonunda bitebilir.
- Son PR #99 tam Node: 272 paket / 7.014 PASS / 54 tarihsel FAIL / 13 NOT RUN; başlangıç adayıyla **aynı ortam ve aynı FAIL ID** karşılaştır, yeni FAIL sıfır. \`tests/browser-borsa-sade-panel0-sp.cjs\` S0–S6 üç boyut; \`tests/browser-p59-borsa-sp.cjs\`, \`TIG_BOARD=1\`, \`MP8_SCEN=BS/BI/TI/CB\`, PWA \`browser-96h10.cjs\` ve uygun Save8/reconnect senaryoları. Chromium testlerini sırayla çalıştır.
- 64 ilanlı form ve uzun açık süresiz ilan koşullarında \`boardView/boardTick/boardTrim\` CPU; 100/9 ve 500/16 için dengeli ABBA/A/A ve p95 hedef ≤+%5, gürültüyü saklama. PR #97 simülasyon CPU riski ayrı.
- Runtime dosya SHA manifest doğrulaması \`tools/verify-release.py\` (gerekiyorsa yalnız hash güncellemesi; ürün sürümü, ZIP, protokol YOK). Fiziksel Android/gerçek internet yapılmadıysa NOT RUN.

## 6 — Kabul kapıları ve teslim

Her kapı **TAMAM / KISMEN / BLOKE / NOT RUN**:
- **A · Süre seçimi / UI:** Panoda kalma süresi kolay seçilir, süresiz yalnız oyuncunun açık tercihi, sonluya dönülebilir; süre/aylık kontrat karışmıyor; form tam yeniden çizilmiyor.
- **B · Yaşam döngüsü:** Sonlu expiry sınırı doğru; süresiz ilan eşleşene/iptale dek geçerli; borsa/sahip güvenliği mevcut; 64/4/2/6 kota ve tek ücret korunur.
- **C · Save8/MP biçim güvenliği:** Eski kayıtlar, süresiz tam sayı temsil, host/guest, yeniden bağlanma ve çift onay; v8/protokol değişmedi. Güvenli temsil bulunamazsa **BLOKE + DUR**.
- **D · Ekonomi/gizlilik:** R1/R2/R3, temas görünürlüğü, 5 sıçrama, transit/ambargo, gerçek kargo, AI varsayılanı; hiçbir gizli liman açılmadı.
- **E · Mobil/Node/CPU:** Üç yatay mobil, solo, MP host + 2 misafir, PWA ve tam Node (yeni FAIL sıfır), A/A ölçüm. Android/gerçek internet NOT RUN ise ayrıca.
- **F · Kapsam:** Süresiz **ilan** dışında yeni mekanik, Save8 genel onarım, bilim, ambargo, UI rota önizlemesi, sürüm, main/Render/ücret yok.

**Kodda yalnız gerçekten gereken** \`commerce.js\` ilan norm/validasyon, vade/restore/board tick/AI görme; \`ui.js\` mevcut days yuvası ve kısa etiketler; ilgili browser/MP/Save8 testleri, gerekirse çok küçük CSS/MP host doğrulama uyumu. Yeni ikinci borsa motoru, protokol, veri alanı veya ilan formu refaktörü yok.

**TESLİM (Türkçe):**
1. \`reports/codex/BORSA-ILAN-SURESI-SURESIZ0-SONUC.md\`: sabit SHA ve bitiş SHA; seçilen mevcut-v8 süresiz temsilin ayrıntılı ispatı veya neden engellendiği; UI 30/90/180/360 ve toggle, life-cycle/expired/cancel/matched, 64/4/2/6 kota, AI 120 gün, host/misafir bilgi güvenliği, eski kayıt roundtrip, MP/reconnect, Node/PWA/Chromium ve p95, ayrı misafir yanlış önizleme takip notu, açık genel Save8 ve CPU riski; kapılar.
2. \`reports/codex/BORSA-ILAN-SURESI-SURESIZ0-DEVIR.md\` ve \`CODEX-SON-RAPOR.md\` bağlantısı; ham kanıt \`reports/codex/evidence/borsa-ilan-suresi-suresiz0/\`. Değişen dosya listesi ve test PASS/FAIL/NOT RUN, kaynak SHA tam yazılır.
3. Görev dalını hedefleyen **DRAFT PR**; URL, tam son HEAD, hiçbir main merge/Render/ücret/sürüm yükseltme yapılmadığı raporu. \`Save8 v8\` veya MP protokolüyle uyumsuzluk ortaya çıkarsa PR yalnız kanıt/karar notu taşısın, kırık ürün kodunu commit etme.

**ÖZET İLKE:** “Süresiz”, sadece **pano görünürlük vadesidir**. Aylık sözleşme süresi, kargo sevkiyat sayısı, AI ilan günü, teklif değerlendirmesi, ücret, kota, gizlilik ve insan onayı bugünkü gibi kalır. Save8 v8 biçimi değişmeden kanıtlı güvenli değilse DUR.
