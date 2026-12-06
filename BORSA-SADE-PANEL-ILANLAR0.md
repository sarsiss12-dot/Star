# STARS — BORSA-SADE-PANEL-İLANLAR.0
## Eski sade Galaktik Borsa ana düzenine dönüş + tek “İlanlar” girişi + ilan liste/oluştur ayrımı + formun yerinde güncellenmesi

**YÜRÜTÜCÜ:** Claude Code — yüksek düşünme.
**TEK DEPO:** \`sarsiss12-dot/Star\`, JS/Canvas/Android PWA, yalnız STARS.
**İŞİN TÜRÜ:** Sınırlı, kullanıcı odaklı BORSA ARAYÜZÜ düzenlemesi. Ürün ekonomisini, ilan motorunu, fiziksel teslimatı, izin/görünürlük ve Multiplayer yetki mantığını değiştirme.

**Kullanıcı hedefi:** “Borsa” ana ekranı eski sade/okunabilir düzene kavuşsun. Ana ekranda **tek bir “İlanlar” girişinden** ilan bölümüne gidilsin; bölümün içinde **İlan listesi** ve **İlan oluşturma** net biçimde ayrı görünümler olsun. Formda kaynak, yön, miktar, fiyat, tek-sefer/aylık, vade ve +/- değiştikçe **bütün panel yeniden çizilmesin**; form alanları/özet/validasyon yerinde güncellensin.

## 0 — Başlangıç, yetki, GitHub

- **ÜRÜN TABANI SABİT:** PR #97 adayının tam HEAD'i **\`3023a490eecfef0fde670ca1cef1a2f290414f7d\`** (\`claude/stars-ticaret-menzil5\`), rapor \`reports/codex/TICARET-MENZIL-3TEN5E0-SONUC.md\`. Bu kaynak üzerinde test kodu ve arayüz korunacak; PR ilerlerse farkı yalnız incele, habersiz HEAD değiştirme.
- **PR #98 BAŞLANGIÇ DEĞİL:** \`f3a3871e7dac6cb143641642d1a6a8e8ae6ec06f\` yalnız \`AI-OTOMATIK-AMBARGO-OLCUM0-SONUC.md\` araştırma referansı. PR #98 ürün koduyla karıştırılmaz, merge/cherry-pick yapılmaz, ambargo kuralı değiştirilmez.
- Bu belge \`BORSA-SADE-PANEL-ILANLAR0.md\`, **görev dalı \`claude/stars-borsa-sade-panel0-gorev\`**. Kod çalışması BU dalda yok.
- **Claude Code uygulama dalı \`claude/stars-borsa-sade-panel0\`**: görevin güncel HEAD'inden sonra ayrı aç; kod/test/rapor burada. Görev dalını hedefleyen yalnız **DRAFT PR**. \`main\` merge, rebase, force-push, Render/live deployment, ücretli işlem, sürüm/etiket/ZIP veya yayın YOK.
- İlk olarak \`AGENTS.md\`, \`GPT-DEVIR.md\`, \`CLAUDE.md\`, \`CODEX-SON-RAPOR.md\`, PR #96 ve #97 ilgili test/devir/kanıtlarını incele. Rapor/commit Türkçe. Kanıtsız PASS yazma, yarım testleri NOT RUN ayır.
- Sürüm kimliği \`96h10p58 / MP.8.9b57\`, Save8 **v8**, MP paket **4**, protokol **1** korunacak. Yayın adayı hazır ilan edilmeyecek; PR #94/#95 genel Save8 kesintisiz/yüklenmiş oyun farkı, PR #97 enerji ve borsalı/geç oyunda CPU artışı açık ve kapsam dışı.

**MUTLAK KAPSAM DIŞI:** Süresiz **borsa ilanı**, ilan vadesi/ücret/kota/tek-sefer/aylık motorunun kuralını değiştirmek, yeni stratejik mal veya fiziksel hediye, bilim ekranı/bildirim sistemi, otomatik ambargo kararları/uyarısı, pakt/enerji/savaş/ekonomi formülü, 3→5 menzil ve ticaret istasyonunun extended rolü, haritadan liman seçimi, Save8 biçimi ya da genel Save8 devam onarımı, yeni fiziksel kargo motoru, yeni transfer/instant trade, canlı ağ/Render ve başka projeler.

## 1 — KANONİK UI kodunun mevcut davranışını önce ölç

PR #97'deki \`ui.js\`:
- \`UI.act('marketPane')\` → \`UI.openMarket()\` → \`surfaceReplace(pane,this.boardHtml(),'market')\`.
- \`UI.boardUi()\` şu anda \`tab:'list'\`, filtre ve ilan taslak alanlarını tutar; \`UI.boardHtml()\` tek büyük \`mktBoard\` olarak “İlanlar / İlan Oluştur / Bana Gelen Teklifler / Benim İlanlarım / Aktif Sözleşmeler” olmak üzere **beş eşit görünür sekme** üretir. Üstte uzun kural metni ve altta referans kurlar var.
- \`UI.act('mktSel')\` alanı güncelleyip \`boardFix(); this.openMarket()\` çağırıyor; \`mktStep\`, \`mktQuick\` ve diğer formla ilgili eylemler de aynı tam \`openMarket()\` yoluna giriyor. Bu tüm \`diploPane\` yüzeyinin HTML düğümlerini yeniden üretir; küçük bir form seçiminin scroll, odak, dokunmatik yerleşim veya açık düzenleyici içeriği sıfırlamasına yol açabilir.
- \`UI.boardDo()\` \`Commerce.boardPost/boardBid/boardCounter/boardAccept/boardReject/boardReply/boardWithdraw/boardCancel\` çağırır; insan son onayı, host kesinlik ve \`boardRows\` görünürlüğü korunmalı.
- \`Commerce.boardView\`, \`Commerce.boardSees\`, \`Commerce.boardActor\`, \`boardSpecIssue\`, \`boardNorm\`, \`boardFee\`, \`boardRouteInfo\` ve \`boardCfg\` üründeki **otorite**. \`boardUi\` yerel görüntü taslağıdır, bir teklif ya da kargo sözleşmesi değildir.
- PR #96: sentetik 4 karşılıklı temaslı AI ilanının \`boardView=4\`, \`UI.boardRows=4\` olmasına rağmen eski/bozuk \`filter\` yüzünden \`boardHtml\` gizlemesi düzeltildi. Bu koruma kesinlikle geri gelmeyecek. Beşinci temassız devletin ilanı host/misafir görünümüne hiç girmiyor. Rota yokluğu ilanı gizlemek için yeterli değil; kartta gerçek sebep/ETA gösteriliyor.
- Eski sade Borsa düzeninin **gerçek tarihsel örneğini** \`git log\`, önceki oyun commit'leri/PR #58 veya #59 öncesi \`ui.js\` üzerinden bul ve yan yana ekran/hiyerarşi karşılaştırması yap. Kullanıcı “eski sade” diyor diye anlık kaynak takas mekanizmasını geri getirme. Elde edilemeyen eski düzenin ayrıntısını uydurma; sade bir “Borsa ana sayfa + İlanlar” düzenini mevcut yapı taşlarıyla üret ve raporda gerekçelendir.

**İlk iş:** Sabit K0 PR #97 üzerinde 800×360 ve 844×390 mobil Chromium'da mevcut form değişikliğinin \`#diploPane .mktBoard\` DOM kimliğini değiştirdiğini, scroll/odak etkisini ve 4 ilan/filtre davranışını **eski kaynakla negatif kontrol** olarak göster. Bu mevcut sorunu görmeden geniş CSS/HTML refaktör yapma.

## 2 — İstenen bilgi mimarisi: sade ana Borsa, tek İlanlar girişi

**A. Sade Borsa ana sayfa:**
- \`marketPane\` açılınca oyun hâlâ geçerli **borsa kapalı / Konsey yasası yok / MP bekleme / Arındırıcı erişimi yok** denetimlerinden geçsin. Bu yasak durumlarda ilan formu, ilan gönderimi veya kısayol ile erişim açılmasın.
- Borsa **açıksa** temiz, kısa bir **GALAKTİK BORSA** ana ekranı görünsün: mevcut oyun verisine dayanan kısa durum/özet, istenirse bilgi amaçlı referans kurlar ve **tek ana giriş “İlanlar”**. UI önceki sade düzene yakın, gereksiz büyük açıklama veya beş adet paralel sekmeyle ilk ekranı boğma.
- **Ana ekrandaki “İlanlar”** düğmesi/sekmesi içine girildiğinde ilgili ilan bölümünün başlangıcı **Liste** olsun. Aynı ana ekran üstünde ayrıca paralel “İlan Oluştur” ana navigasyonu olmayacak.
- Borsa ana ekranına anlık al/sat düğmesi veya kaynak→enerji dönüştürücü geri gelmeyecek. Eski \`mktTrade\` kısayolu bugün anlık takas kapalı mesajıyla \`new\` sekmesine yönleniyor; yeni sade mimaride bu kısayol güvenli biçimde İlanlar→Oluştur'a yönlendirilebilir, fakat anlık takası çalıştırmayacak.
- Ana ekrana mümkünse **tek geri dönüş** (“İlanlar”dan “Borsa”ya) ekle, \`closeMarket\` her durumda çalışsın. Panel açıkken başka diplomasi/konsey olayının kapanması/eski telefon back davranışları bozulmasın.
- **İlanlar bölümü** içinde yalnız iki ana alt görünüm: **Liste** ve **İlan Oluştur**. Mevcut “Bana Gelen Teklifler”, “Benim İlanlarım”, “Aktif Sözleşmeler” kaybolmasın: kompakt alt navigasyon/ilgili liste filtresi veya erişilebilir bir yan bölüm olarak sun. Üçünün işlevleri, bildirim sayıları, geri dönüş ve son onay erişimi eski K0 ile eşdeğer olmalı. Kullanıcı bir teklif bildirimine dokunduğunda ilgili teklif doğrudan bulunabilmeli.
- **Liste**: PR #96'nın karşılıklı temas, etkin/sona ermiş ilan, \`Tümü/Satılık/Aranıyor/Tek sefer/Aylık\` filtreleri ve filtre geçerlilik sıfırlaması; bedel/son onay, CTA, gizlilik ve \`boardRouteInfo\` bilgileri korunur. Rota yoksa ilan kartı gizlenmez. Dört uygun AI ilanı Tümü'de dört görünür.
- **Oluştur**: mevcut kaynak, yön, mod, miktar, periyot, ay, fiyat (serbest/sabit), \`days\` (30–360), kısa hızlı şablonlar, \`boardSpecIssue\` hata mesajı, miktar düzeltme ve \`boardFee\` eşleşmede ücret metni aynen işlevsel kalır. **Süresiz ilan eklenmeyecek.**

## 3 — Kritik etkileşim: form değişirken panelin tamamını YENİDEN çizme

### A. Düğümleri koruyarak yerel güncelleme

- İlanlar→Oluştur açıldığında formun kök DOM öğesi sabit bir tanımlayıcıya sahip olsun. Kullanıcı \`mktSel\`, \`mktStep\`, \`mktQuick\`, kaynak, fiyat, +/- veya süre seçtiğinde \`UI.openMarket()\`, \`surfaceReplace\`, \`diploPane.innerHTML=\`, bütün \`mktBoard\` yeniden kurma **ÇALIŞMASIN**.
- Önce \`UI.boardUi\` taslağı güncellenir, sonra sadece ilgili aktif düğme durumu, miktar sayısı, stok, ödeme/etki önizlemesi, validasyon ve \`İLAN VER\` etkin/pasifliği **yerinde** güncellenir. \`once↔monthly\`, \`free↔fixed\` gibi koşullu alanlarda **yalnız ilgili alt alan bloğu** oluşturulup kaldırılabilir; panel ve form kök kimliği değişmesin.
- Tek olay/tek callback ilkesi: buton \`data-a\` event delegation yoluyla mevcut kullanıcı eylemine bağlanır; mobilde uzun dokunma/çift dokunma gizli ikinci komut üretmez. Olay sonrası UI temizliği sırasında \`boardSpecIssue\` **salt okunur** davranışı korunur, RNG/oyun durumu değişmez.
- Değişen alanların üst düzey selector/snapshot testinde form kökünün **aynı DOM düğümü** (\`===\`), \`#diploPane\` panelinin aynı DOM düğümü, \`scrollTop\` (form içi ve panel), aktif bölüm/sekme, odaklanmış kontrol/klavye ve mevcut taslak değerleri korunmalı. Panel yeniden boyutlanabilir; sıçrayıp başa dönmemeli.
- Listeden Oluştur'a **bilinçli navigasyon**, pazar yasasının kapanması veya gerçek host onayından sonra veri güncellenmesi, kayıt açılması gibi gerçek üst düzey olaylarda belirli alt görünüm değişebilir. **Bu istisnalar formdaki sıradan her buton dokunuşuna bir bahane olamaz.** Formda +1/+10, kaynak, fiyat veya dönem seçimi sadece yerinde günceller.
- \`boardFix\` normalleştirme kuralları korunmalı: 1–1000 normal mal, stratejik 1–12, aynı kaynakla fiyat verme engeli, aylık/tek-sefer kısıtları, ilan 30–360 gün, stok/kota/port/cap/konsey/Arındırıcı koşulları. Kullanıcı seçiminin kendi kendine sıfırlanmasına veya görünmeyen otomatik ilan gönderimine izin verme.
- \`mktPost\` yalnız gerçek kullanıcı/host onayıyla çalışsın. İlan yayınlama ve teklif kabul gibi **gerçek mutasyonlar**, ilk K0'daki \`Commerce\` komut yolunu kullanmaya devam etsin. Sıradan form değişikliğinde **hiçbir** yeni \`Commerce.boardPost\`, \`dealQuote\`, \`G.market.board\` kaydı, ücret veya konvoy yaratılmamalı.

### B. MP host ve misafir uyumu

- **SP:** aynı kökten \`Commerce.boardView(G.p)\`; **host:** server otoriter sonuç; **misafir:** host'un kendi devletine göre projeksiyonu ve komut cevabı. Misafirde lokal simülasyon, gizli liman/stock/diğer ilan ifşası yok. Bir misafir form taslağını değiştirirken başka misafir/host'un formu veya ilan listesi değişmez.
- \`UI.boardDo\` / MP \`board\` eylem kanalındaki mevcut yetki yolunu ve host/guest \`rev\`/tekrarlı-komut korumasını aynen tut. Yeni görünüm, host son onay ve çift ücretin önüne geçen mevcut iş kuralını değiştiremez.
- Bir host snapshot'ı, ilan revizyonu, konsey yasası veya temas değişimi geldiyse yeni görünüm güncellenebilir; geçersiz filtre geçmişi K0'daki gibi güvenli Tümü varsayılana dönmeli. Ama **sadece görüntü mesajı yüzünden misafirin ilan taslağı sıfırlanmamalı**. Reconnect durumunda ya kabul edilebilir ve açık taslak koruma stratejisi, ya da kullanıcıya net reset gerekçesi; gizli global \`Save8\` alanı yok.
- Bildirimde \`case 'borsa'\` eski \`tab:'offers'\` doğrudan erişimini yeni iç navigasyona uyarlayıp doğru teklifi aç. Eski eylem \`mktTab:offers|mine|contracts|new|list\` çağrıları güvenli yönlendirme ile çalışabilir; artık aktif ana düzeni bozmasın.

## 4 — Kabul testleri: mobil / solo / MP ağırlıklı

### T0 — Önceki UI negatif kontrol / yeni UI pozitif
- Sabit K0 PR #97 aynı ortam, aynı sentetik açık Borsa/4 ilan/board state; \`mktSel\`, \`mktStep\` sırasında \`openMarket/surfaceReplace\` çağrı sayısı ve DOM node identity; ekran yüksekliği ve form scroll kayması kayda. Sonra yeni kodda basit form dokunuşlarının **tam panel değiştirme sayısı 0**. Rastgele başarısızlık için kanıtsız PASS yazma.
- Historik eski sade düzeni hangi commit'te bulduğunu raporla; bulunamadıysa tasarım kararını “sade ana Borsa, tek İlanlar girişli” olarak ölçülebilir erişim hedefleriyle belgele, anlık takası açma.

### T1 — 3 gerçek mobil yatay görünüm
- Chromium mobil \`800×360\`, \`844×390\`, \`915×412\`: ana Borsa aç → **tek İlanlar** → Liste ve Oluştur; görünür CTA'lar (boş/uzun ilan listesinde dahi) ekran dışına kaçmadan kullanılabilir, yatay taşma ve zorunlu klavye yok.
- İlan oluşturda en az 30 art arda dokunuşla \`side\`, \`mode\`, \`r\`, \`v\`, \`pmode\`, \`pr\`, \`pv\`, \`every\`, \`months\`, \`days\` ve hızlı şablonları karışık kullan. Her adımda \`#diploPane\` / \`mktBoard\` / form root aynı, scroll ve taslak korunuyor; \`boardSpec\` ve \`boardSpecIssue\` kartta görünenle aynı.
- Tek-seferlik ücretsiz 300 yiyecek örneğinde kapasite engeli doğru, 20 enerji/ay al–15 mineral/ay ver şablonunda yanlışı ifşa etmeyen gerçek fiyat/ücret; kullanıcı son onay vermezse ilan sayısı/Etki/konvoy **değişmedi**.
- Borsa kapalı, Konsey kurulmamış, Arındırıcı, MP senkron bekliyor: oluşturma/son onaya kaçış yok, sade mesaj açık.

### T2 — Dört AI ilanı ve teklif akışları
- Sentetik \`boardPost\` ile 4 canlı, karşılıklı temaslı yabancı AI ilanı ve beşinci temassız AI ilanı. SP, host ve iki misafir (farklı temas koşulları): **Tümü=4**, Satılık/Aranıyor/tek-sefer/aylık doğru alt kümeler; beşinci gizli. Eski veya bozuk filtre → güvenli Tümü; yeni yerleşim PR #96 düzeltmesini geri almıyor.
- İlan kartı rota yokken saklanmaz, ETA / engel gerçek host yetkisiyle. Fiyatı sabit ilan ve serbest fiyat/teklif/karşı teklif/geri çekme; “Bana Gelen Teklifler” bildirim girişi, kendi ilanı/iptali ve aktif sözleşme makbuzu; bu alt görünümler sade ana menüye taşınarak erişilemez hale gelmesin.
- Liste ↔ Oluştur ↔ kendi ilanları arasında geçiş taslağı **kasıtlı olarak sıfırlamadıkça** korunur. Seçili bölüm kapat/aç davranışı açık ve deterministik.

### T3 — Ekonomi, insan onayı, fiziksel konvoy
- \`R1\` normal kaynak **anlık takas yok**; kargo yalnız \`Commerce\` fiziksel yoluyla, izin/ambargo/savaş/5-sıçrama ikmal kuralı aynı.
- \`R2\` yüklemede stok bir kez eksilir, tek varış makbuzu; teklif vermek veya form ayarlamak mal ayırmaz, ilan ücreti **eşleşmede bir kez**, iptal/sona ermede ücret sıfır.
- \`R3\` insan kendi ilanı/kabulünü elle gönderir, başka AI veya host onun adına son onayı vermez; MP tekrar/double click tek sonuç. Yeni UI görüntü verisinin hiçbiri insan adına eylem üretmez.
- Konsey/serbest ve sabit fiyat, aylık/tek-sefer, aynı devletten maksimum ilan, bid rev, expire, old P59 kayıt ilanları ve 4–5 sıçramalı yeni kargo rota kapıları K0 ile aynı.

### T4 — Multiplayer + PWA, bağlantı/sürüm
- Yerel Chromium gerçek relay host + B + C (ayrı profiller): ilan açma, misafir taslak 30 dokunuş, host/diğer misafirin bağımsız gezinmesi, duyurular, görünürlük değişimi, ilan teklif/son onay, bekleyen teklif bildirimi, konvoy teslimi. Host ve misafirlerde 3 varyant ekran.
- Misafir bağlantısını kes/yeniden bağla, eski stale sekme/filtre, host ülke temasını düşürüp geri ekle; misafir kendi bilgisi dışındaki devletin ilanı/payload'ı/limanı/fiyatı görmesin. Host snapshot'ı geldiğinde kullanıcının taslak metni nedensiz sıfırlanmasın.
- Yatay Android PWA simülasyonu; PR #97 \`MP8_SCEN=BI\`, \`TI/TZ/TB/TR/TA/CB\`, önceki \`tests/browser-p59-borsa-sp.cjs\` ve \`tests/helpers/p59-borsa-ilan0-mp.cjs\`; gerekiyorsa mevcut testlerin **eski sekme selector'larıyla değil**, yeni erişilebilir kullanıcı akışıyla doğrulanması. Eski testleri körü körüne silme veya \`NOT RUN\` gizleme.
- Gerçek fiziksel Android/internet test edilmediyse \`NOT RUN\`. Canlı Render'a dokunma.

### T5 — Save8/RNG/CPU ve sürüm
- Sadece yerel UI taslağı değişir; ticaret/AI/ekonomi/konsey çalışma zamanı G/Save8/RNG aynı satırla üretilmeli. K0 ve yeni aday aynı dünyada **oyuncu eylemi olmadan** ay ay Save8/RNG eşdeğer; taslak seçimlerinin kendisi Save8 farkı doğurmamalı. Bir ilan veya teklif onayında mevcut K0 otoriter kuralların normal ayrışması ayrıca belgelenir.
- Mevcut Save8 v8'de eski \`G.market.board\` ilanlar, teklifler, contracts, ücret/son onay, filtre geçmişi (eğer yalnız UI state ise Save8'e eklenmez), yeni UI'da doğru görünmeli; eski kaydı açmak Save8 genel devam tutarsızlığını düzeltmiş sayılmamalı.
- 64 ilanlı mobil Chromium'da: form başlatma ve 30 alan güncelleme **p50/p95 ve \`surfaceReplace\` sayısı** K0 vs aday; yeni kodda her form düzenlemesi için tam \`boardHtml\` çalışması yok. \`boardView\` ve \`boardRouteInfo\` çağrı sayısını da ölç; tek bir miktar değişikliği her ilanı tekrar sorgulamasın. Borsa açık panel ve 500 sistem normal CPU için ABBA/A/A ve belirsizlik; CPU p95 hedef ≤+%5, A/A gürültüsü varsa \`KISMEN\` yaz.
- Tam Node \`tests/run-all.js\` aynı ortamda K0 ve aday, önceki FAIL/NOT RUN kimlikleri; yeni FAIL sıfır. Chromium SP üç yatay çözünürlük, MP BI ve borsa SP/PWA smoke, \`tools/verify-release.py\`, manifest SHA doğrulaması (runtime hash gerekiyorsa **yalnız** manifest). Sürüm kimliği / Save8 biçimi / MP protokolü değişmez.
- PR #97 geç 500 sistem medyan +%12,7 ve borsalı p95 +%5,5 / +%19,7 riski **bu UI fazıyla çözülmüş sayılmayacak**; form güncelleme hızlanması başka, AI ekonomi CPU'su başka.

## 5 — Kabul kapıları, teslim ve DURMA kriterleri

**A · BASİT ANA BORSA** — Borsa açıldığında sade bilgi ekranı; tek ana “İlanlar” girişi; alt tarafta Liste/Oluştur ayrımı; teklifler, benim ilanlarım, sözleşmeler erişilebilir, eski instant trade yok.

**B · FORM YERİNDE GÜNCELLEME** — 30 ardışık form etkileşiminde tüm panel rebuild 0, form root kimliği aynı, scroll/taslak/odak korundu, koşullu alanlar yalnız yerel; validasyon/ücret/stok doğru, gizli mutasyon yok.

**C · İLAN GÖRÜNÜRLÜĞÜ** — 4 temaslı ilan gerçekten görünür; temassız beşinci hiçbir SP/host/misafir paketinde yok; filtre/expiry/bağlantı/MP sırası; rota yokluğu gizleme sebebi değil.

**D · EKONOMİ/İNSAN YETKİSİ** — fiziki konvoy, ücret eşleşmede, tek stok/tek makbuz, insan son onay, host yetkisi, 5 sıçrama ve ambargo/transit mevcut bütün kuralları korunmuş.

**E · MOBİL/MP/REGRESYON** — 800×360, 844×390, 915×412, host + iki misafir, PWA, Save8 v8 ilan state, yeni Node FAIL sıfır, performans form interaction ölçümü; açık eski sorunlar dürüstçe ayrı.

**F · KAPSAM** — ilan süresine süresiz seçeneği eklenmedi; bilim, ambargo, enerji, Save8 semantik onarım, AI rota performans optimizasyonu, yeni para/instant trade, sürüm, main, Render, ücretli işlem YOK.

**DUR:** Eski sade düzeni geri getirmek için **anlık resource takası** ya da Save8 yeni alanı gerekecekse uygulama; basit salt bilgi ana ekranına dön ve gereksinimi ayrı tasarım kararı olarak raporla. MP misafir görünürlüğünün korunması mümkün değilse otoriter veri açmak yerine KISMEN/BLOKE. Önce küçük, hedefli UI düzeltmesi; geniş mimari refaktör yok.

**GitHub teslimi:**
1. Uygulama dalı \`claude/stars-borsa-sade-panel0\` — yalnız gerekli UI/yerel CSS, ilgili tarayıcı testleri ve rapor/kanıt. Oyun \`Commerce\` kurallarına dokunulmamış olsun.
2. \`reports/codex/BORSA-SADE-PANEL-ILANLAR0-SONUC.md\`: eski sade düzen referansı (bulunduysa), önce/sonra navigasyon, ilk tam rebuild kanıtı, 30 dokunuşta DOM identity ve scroll, 4 AI ilan/filtre, misafir gizliliği, teklif/son onay, 64 ilan p95, CPU, Save8/RNG, testlerin gerçek PASS/FAIL/NOT RUN durumu, açık P62 Save8 ve PR #97 CPU riskleri; başlama/bitim HEAD tam SHA.
3. \`reports/codex/BORSA-SADE-PANEL-ILANLAR0-DEVIR.md\`, \`CODEX-SON-RAPOR.md\` yalnız bağlantı, ham kanıtlar \`reports/codex/evidence/borsa-sade-panel-ilanlar0/\`. Yeni testler varsa test kurallarını iyileştir fakat eski başarısızlıkları gizlemek için beklentiyi gevşetme.
4. Görev dalını hedefleyen **DRAFT PR** URL ve son SHA ile. \`main\` merge, Render, sürüm/ZIP/tag ve ücretli işlem YOK; kullanıcı onayı olmadan yayın yok.

**Son amaç:** Ana Borsa sade ve okunur, tek “İlanlar” girişli; ilan listesi/oluşturma net ayrılmış, formda her dokunuş tüm paneli yeniden çizmez; gerçek konvoy, kimlik/görünürlük, MP host ve son onay hiçbir şekilde değişmez.
