# STARS — TİCARİ-TRANSİT-İLAN-GÖRÜNÜRLÜK.0
## Oyuncu onaylı ticari transit izinlerinin toplu yönetimi + gerçek rota gerekçeleri + Galaktik Borsa ilan görünürlüğü

**YÜRÜTÜCÜ:** OpenAI GPT / Codex — HIGH düşünme.
**DEPO:** Yalnız \`sarsiss12-dot/Star\`. Yalnız STARS JS/Canvas/PWA 4X oyunu; STARS kitap/lore metinleri, Dun & Dun: Abyss, Trench Crusade ve başka depolar kapsam DIŞI.
**İŞ TÜRÜ:** Mevcut kanonik transit ve ilan mekaniklerinin dar oynanış/MP doğruluk geliştirmesi. Kanıtla → en küçük ürün kodu düzeltmesi → hedefli testler → Türkçe sonuç/devir → taslak PR.
**BU BELGENİN KAPSAMI:** (1) Ticari rota için gerçekte gereken ve BİLİNEN devlet liman izinlerini sebebiyle göster, oyuncunun açık onay verdiği tek akışta talep/yenileme iste; (2) Galaktik Borsa'da 4 geçerli, karşılıklı temaslı AI ilanına rağmen “boş pano” görünen sentetik vakayı önce teşhis et, SP/host/misafir ilan ve erişim görünürlüğünü doğru ayrıştır.

### 0 — Kanonik kaynak, dal ve kesin kapsam sınırı

- **Ürün kodunun TEK başlangıcı:** P62 K1 taslak PR #93, \`codex/stars-p62-konsey-dar-kabul0\`, **HEAD \`15ebc90534e38fa5b2396569e0cedd9b27319388\`**. Bu SHA'yı immutable kod ve başlangıç raporları olarak sabitle. PR #93 ilerlediyse farkı raporla; **sessizce güncel HEAD'e geçme**.
- **Save8 araştırması AYRI ve SALT OKUNUR:** PR #95 \`codex/stars-save8-a-uygulanabilirlik0\` sonuç SHA \`eb6472ae2cd3cf9d6c04e756586adf3d03385f78\`; \`reports/codex/SAVE8-A-UYGULANABILIRLIK0-SONUC.md\`. Oradan yalnız gerçek risk ve uygulama sınırını oku. PR #94 takip araştırması SHA \`c40ae86a2ef757774f0a09fa3b4852124cea47ed\` de referans olabilir. **PR #94/#95 commit'lerini bu ürün dalına MERGE/CHERRY-PICK yapma. Save8 A/B/C uygulaması, kaydet-yükle semantik eşdeğerlik tamiri, eksik \`sys._reach\` alanı ve savaş cezası/vasal çift çağrı kodu bu görevde YOK.**
- **Bu görev dosyasının dalı:** \`codex/stars-ticari-transit-ilan-gorunurluk0-gorev\`. Bu dalda sadece bu Markdown belgesi olacak; dokunma.
- **Codex uygulama dalı:** \`codex/stars-ticari-transit-ilan-gorunurluk0\`. Görev dalının güncel HEAD'inden ayrı aç, kodu burada geliştir. **DRAFT PR yalnız görev dalını hedeflesin**, main'e birleştirme yok.
- Önce \`AGENTS.md\`, \`GPT-DEVIR.md\`, \`CLAUDE.md\` (yalnız devir bilgi kaynağı; yürütücü Codex), \`CODEX-SON-RAPOR.md\`; P59/P60/P61/P62 raporları, P62 K1 test arşivi ve ilgili \`research/mp6\` aynalarını incele.
- **YASAK:** yeni borsa/ekonomi/konvoy sistemi, enerji veya savaş maliyeti formülü, yeni Konsey gündemi, AI ambargo eşik/uyarı politikası, kişiye ait kayıt/görüntü, yeni gezegen özelliği, maden türü, yörünge madenciliği, oyun sürümü/ZIP/manifest yayın kimliği yükseltme, \`main\` merge, rebase/force-push, Render deployment, canlı sunucu veya ücretli işlem. Fiziksel Android/gerçek internet NOT RUN ise öyle yaz.
- **Özellikle bu dar görevin DIŞINDA:** özel anlaşmada haritadan liman seçimi, yeni stratejik materyallerin özel ticaret ekranına eklenmesi, fiziksel hediye sistemi iyileştirmesi, süresiz *borsa ilanı*, bilim ekranı/bildirim UI, AI'nın ambargo kararı nedenleri/eşikleri ve otomatik ambargo uyarıları. **Süresiz ticari liman izni** BU görevin içindedir; süresiz borsa ilanıyla karıştırma.
- Sürüm kimliği başlangıç ve bu fazda **96h10p58 / MP.8.9b57**, Save8 v8, MP paket 4, protokol 1. Yeni yayın adayı veya release ZIP üretilmez. 500/42 Save8 semantik devam açığı, PR #95'te yeterli \`sys[]._reach\` verisinin eksikliği ve 64 ilanlı CPU belirsizliği açık risk olarak kalır; bu görev bunları “çözdü” diye raporlama.

### 1 — Koddan doğrulanmış mevcut zemin (tekrar yazmadan önce ölç)

\`diplomacy.js\` P62 başlangıcında:
- \`const PORT_TRANSIT_DAYS=360, PORT_TRANSIT_RENEW=60\`; \`portTransit\` mevcut sahibi→taşıyıcı izni \`giver.portTransit[taker.id]=endDay\`.
- Mevcut \`applyItems('portTransit')\` aktif izin süresini uzatır, bitmiş izin için \`G.day+360\` yapar; \`revokePortTransit\` ve savaş başındaki \`endTreatiesForWar\` izinleri silebilir. \`passage\` ayrı askerî/sınır geçişidir.
- \`dealQuote\`, \`executeDeal\`, \`evalOffer/aiRespond\`, \`dealPostcondition\` mevcut siyasi/ambargo/izin ve Etki kurallarıdır; kullanıcıya “0 daha koy” gibi sayısal sahte karşı teklif veya anlamsız ret GÖSTERME.

\`commerce.js\`:
- \`Commerce.portRight(owner,carrier)\`, \`identifiedPort\`, \`pairGate\`, \`openEdge\`, \`relay\`, \`route\`, \`legGate\`, \`freightPlan\`: gerçek liman, bilinen bilgi, temas, savaş, ambargo, anlaşma, kapasite, 3-sıçramada yeniden ikmal ve izin mekanikleri.
- Mevcut \`transitPlan(a,b,source,target)\`, \`transitOpen\`, \`transitValid\`, \`transitVote\`, \`transitCommit\`, \`transitAsk\` ve \`transitSweep\` çok taraflı transit akışını zaten içeriyor. Sahipler kendi oyunu verebilir; tüm zorunlu tarafların onayı tamamlanmadan Etki/izin yazılmaz; commit'te \`dealTx\` atomik kontrol var. **Bunu atıp ikinci bir transit motoru kurma.**
- \`aiPermitRenew\` ve \`permitWarn\` var. Mevcut uyarılar/AI talebi, iznin otomatik uzadığı anlamına gelmemeli; insan izni hiçbir zaman insanın açık onayı olmadan uygulanmaz.
- \`Commerce.boardOpen\`, \`boardActor\`, \`boardSees\`, \`boardView\`, \`boardTick\`, \`boardPost\`, \`boardBid\`, \`boardAccept\` Galaktik Borsa ilanlarını yönetir. \`boardSees\` ilan sahibini veya karşılıklı temaslı devleti yetkili sayıyor; üçüncü taraf tekliflerini ifşa etmez. Gerçek nakliye hakkı ise **AYRI** \`boardPlan/route\` kapısıdır.

\`commerce-ui.js\`:
- \`transitHtml\` izin süresi, yenileme ve çok taraflı talep/oy akışını gösterir; \`dealWith\` müzakere masasına döner. UI'da karar/rota sebebi önce bu gerçek çekirdek kurallarla eşleştirilmeli.

\`ui.js\`:
- \`UI.boardRows()\` → SP'de \`Commerce.boardView(G.p)\`; \`boardUi().filter\` ve \`boardHtml\` içinde \`list\` sekmesinde **açık, başkasına ait ve seçilen kategoriye uygun** ilanlar filtrelenir.
- İlan kartında \`boardRouteInfo\` kontrolü gösterilir; rota yokluğu **yetkili ilanın saklanma sebebi değildir**. MP'de host'tan gelen ilan görüntüsü yerel simülasyon gibi doğrulanmamalı.
- \`research/mp6/mirror.js\` misafir için devlet ID haritalama, temas, bilinmeyen kaynak ve \`commerce\` projeksiyonunu sınırlar. \`board\` yansıtmasını hem kaynakta hem misafir güncelleme/bağlanma sırasında incele; ilan kimliği/revizyonu ve taraf yetkisi değişmemeli.

**İlk iş:** Bu varsayımların doğruluğunu mevcut K1 kodundan ve en az bir gerçek çalışan testten doğrula. Kodda farklıysa gerçek durumu raporla, prompttaki örneği gerçek diye dayatma.

## 2 — FAZ A: Oyuncuya gerçek ticari rota engelini göster

**Sorun:** Tek “izinli bağlantı yok” cümlesi liman izni, diplomatik ret, 3 sıçramaya yetişememe, liman el değiştirmesi, abluka veya kapasiteyi ayıramıyor. Oyuncu kime başvuracağını ve izin verilirse hattın gerçekten açılıp açılmayacağını anlamıyor.

**Hedef ekran/akış:**
1. Oyuncu ticaret limanı çıkış ve hedefini mevcut arayüzden seçtiğinde veya izin isteyen ticaret sözleşmesini incelediğinde görünür rota denetimi olsun. Mevcut \`Commerce\` hesaplarını kullan; **yetkili, salt-okunur gerekçe/eksik izin planı** üret. Önce temel \`pairGate\` (temas, ticaret anlaşması gerekiyorsa, iki taraflı savaş, ambargo/yaptırım), geçerli limanlar, bilinen rota ve kapasite/ETA.
2. Hat **yalnız bilinEN liman transit izninden** tıkanıyorsa liman sahibi ülke(ler)i ve taşıyıcı yönünü göster: “X limanı için X devletinden ticari transit izni eksik”; hangi yönde hangi liman, mevcut iznin bitişi, iki-yönlü seferde ayrı ihtiyaçları. Yalnız öğrenilmiş sistem/liman/sahiplik ayrıntıları göster; tanınmayan ülkeleri veya harita sisinin altındaki güzergâhı açıklama.
3. İzinler farazî olarak verilse bile **fiziksel** rota açılamayacaksa “izin istesem düzelir” diye yanlış pozitif verme. 3 sıçrama/ikmal istasyonu eksikliği, bilinmeyen koridor, kapalı sınır, kapasite, abluka, sevkiyat teknolojisi, mesafe ve partner ticaret paktı ayrı gerçek sebepler olsun. Bilinmeyen sebeplerde güvenli “bilinen güzergâhla doğrulanamadı” kullan.
4. İznin kendisi askerî \`passage\` değildir; liman üzerinden sivil ticaret/ikmal/relay hakkı ile askerî sınır geçişini karıştırma. Şimdiki \`portRight\` istisnaları (federasyon ticaret yasası vb.) etkinse gereksiz izin isteme.
5. Negatif nedenin **kaynak/öncelik/önizleme** sınıfını doğru işaretle: \`noContact\`, \`embargo\`, \`atWar\`, \`portUnknown\`, \`portInvalid\`, \`permitNeeded\`, \`permitRefused\`, \`expired\`, \`capacity\`, \`supplyHops\`, \`blockade\`, \`noKnownRoute\`, \`pactMissing\`, \`quoteRejected\` gibi sınıflar mevcut kodun gerçek kapılarından türetilsin. Yeni hak icat etme.
6. “0 daha koy”, “0 Etki daha ver”, geçerli reddin yerine sonradan gelen belirsiz sayısal uyarı gibi **sahte ret mesajlarını** önle. Diplomatik teklifin gerçekten reddedilmesi, süre dolması, oyuncu/AI tarafından onay beklemesi ve sevk yolunun açılamaması farklı durumdur. Hata gerçek quote/precondition/AI kararından gelsin, belirsiz “0” hesaplamasını gösterme.
7. Yetki/performans: rota teşhisi çizim başına tüm galaksiyi O(AI² × star²) taramasın. Görünür, temaslı, bildiği limanlar ve kullanıcı etkileşimiyle sınırla; gerekçeler salt-okunur ve RNG tüketmeden hesaplanmalı. İki kez bakmak devlet/para/konvoy/oy sırasını değiştirmemeli.

## 3 — FAZ B: Tek oyuncu onayıyla toplu talep/yenileme, her devlete gerçek bağımsız karar

**Kullanım:** Hatta gereken bilinen 2–4 farklı liman sahibinin izinlerini tek ekranda gör → oyuncu hangilerine başvuracağını ve şartları seçsin → tek “Talepleri gönder” onayı → her ülke kendi teklifini bağımsız değerlendirsin, insan/MP katılımcı varsa doğrudan onun ayrı onayı beklesin. Otomatik anlaşma veya bedava izin YOK.

- Mevcut \`Commerce.transitPlan/transitOpen/transitValid/transitVote/transitCommit\` akışını öncelikle kullan. Mevcut talepte tüm onaylar tamamlanmadan izin/ücret uygulanmaması prensibini koru. Talep planında **gerekli olmayan** sahipleri gösterme veya ücretlendirme; iki yön ve partner taşıyıcısı ayrı hak talep edebilir. Bir sahibi reddettiyse hangi kısmın reddedildiği görülsün; rota bütün olarak açılmıyorsa **kısmi erişim/ödeme gizlice uygulanmasın**. Mevcut atomik model uygun ise onu koru; bağımsız oylara toplu talep gönderimi sağlar.
- Eğer ayrı ayrı yenileme görüşmeleri söz konusuysa, tek kullanıcı tıklaması birden çok **kanıtlı, kullanıcıca seçilmiş ve tekil** teklif üretebilir: her devlet kendi kararını verir, birinin reddi diğerinin onayını otomatik iptal etmez, fakat uygulanmayan izin için Etki düşmez ve “rota tamamen açıldı” ifadesi verilmez. Bu, gerçekten farklı transit işlemleri olan bir grup için geçerlidir; tek atomik fiziksel rota taahhüdüne fark ettirmeden kısmi commit uygulama.
- Her teklifin talep eden/taşıyıcı/izin sahibi/sistem/işlem amacı, **tek tek maliyeti ve toplam tahmini Etki**, süre tercihi, bekleyen/ret/onay/iptal/sona erdi durumu açık ve güncellenebilir olsun. Talep edilen süre karşı tarafa görünür, server/host son doğrulamada aynen korunur. **Reddedildiğinde Etki ödeme ve liman hakkı sıfır**, başarısız işlem rollback, mükerrer host komutu tek sonuç.
- **Her ülke kendi kararını verir:** AI kendi \`evalOffer/aiRespond\` ve ticaret/diplomasi değerlendirmesini kullanır; sırf kullanıcı “toplu” dedi diye herkes kabul etmiş sayılmaz. Ret nedeni gerçek; insan liman sahibi kendi oyunu verir. Sadece kullanıcı fiilî onayının olduğu teklifler sunulur. Başka oyuncunun teklifini, oyunu veya malını istemsiz harcatma.
- Sınır/ambargo/savaş/diplomatik ret, geçersiz izin/sahip değişimi ve eşik bekleme kuralları aynen. Sözleşme onaylandığı anda sahip/liman/rota kapısı **tekrar kanonik olarak** doğrulansın. Yetki yokken izin açıkmış gibi gösterilmesin. Teklif reddedilmesi, süre bitmesi ve ilişki değişmesi sonradan doğru gerekçeyle görünür.
- **Yenileme ayrı açık irade:** Oyuncu, mevcut geçerli izinlerini listeden seçip “Yenileme iste” diyebilsin. Mevcut \`PORT_TRANSIT_DAYS=360\` döneminden kalan iznin **bitiş tarihi otomatik değiştirilmez**, geriye dönük 5 yıl/süresize dönüştürülmez, her açılışta veya ay başında bedava yenilenmez. Geçerli izin kullanıcı seçimi ve yeni sahip onayı olmadan uzamaz. Eski AI yenileme isteği varsa onaylayanın gerçek kararını atlamasın; otomatik talep = otomatik onay DEĞİLDİR.
- **Yenilemenin yapılabileceği pencere:** Önce mevcut 60 günlük \`PORT_TRANSIT_RENEW\` ve karşı teklif/quote tekrar kuralını incele. Yeni 5 yıl/süresiz seçenekleriyle uyumlu küçük düzenleme yap; aynı sahip/taşıyıcı ikilisine aynı gün tekrar teklif spamı, aynı bitiş süresini ikinci kez ileri atma, yenileme için beklemede birden fazla talep ve yinelenen ücret olmasın.
- **Yenilemeyi reddederse** eski aktif iznin kalan süresi kendiliğinden silinmez; gerçekten savaş/ambargo/revoke olduktan sonra erişim kanonik kurala göre kesilebilir. İzin sahibinin **geri alma / iptal** yetkisi süresiz izinde de korunur.
- UI telefonda yatay 800×360/844×390/915×412, dokunmayla işleyen ve klavye açmadan yürüyebilen basit adımlar. Mevcut ticaret ekranı ve transit bölümü içine sınırlı ekleme yap; yepyeni ekran mimarisi, haritadan liman seçimi veya geniş diplomasi yenilemesi YOK.

## 4 — FAZ C: Ticari izin süresi — 5 oyun yılı veya süresiz, açıkça seçilip onaylanmış

- Kodda mevcut oyun yılı **360 oyun günü** \`PORT_TRANSIT_DAYS\` olarak kullanılıyor; **5 oyun yılı = 1.800 oyun günü** (aylık takvim hesaplarını koddan doğrula). Yeni anlaşma/yenilemede tam iki açık seçenek: **5 yıl** veya **süresiz (iptal edilebilir)**. Mevcut 360 günlük izinler eski bitişiyle geçerli kalır; hiçbir otomatik migration/uzatma yok.
- Süresiz **“sonsuz hareket/askerî geçiş/ambargo bağışıklığı” değildir**: liman sahibi istediği zaman iptal eder; savaş ve mevcut kanonik ambargo/yaptırım/karşılıklı temas/erişim koşulları geçerliyse \`portRight\` false döner. Federasyon kanunu veya özel savaş hâli izin hukukunu override ediyorsa bugünkü doğrulanmış kuralları koru.
- Mevcut \`portTransit\` izin map'i sayı \`endDay\` değerleri tutuyor ve \`Commerce.restore\` her bitiş için **\`Number.isFinite(end)\`** kontrol ediyor. **Infinity veya JSON'da null'a dönüşen Infinity KULLANMA.** Save8 v8 ve MP paket/protokol değişmeden güvenli çalışacak **sonlu, iyi tanımlanmış ve testli süresiz temsil** tasarla (örn. sınanmış tekil güvenli sentinel; basit gelecekteki tarih/sayı kullanımıyla çakışmadığını ve false expiry/overflow olmadığını kanıtla). Bu temsil mevcut eski kayıtla uyumsuzsa **sessizce Save8 formatı değiştirme**: gerekli tasarım kararını raporla, kısmi kabul işaretle; zorla yeni format yapma.
- \`revokePortTransit\`, \`endTreatiesForWar\`, \`portRight\`, \`dealPostcondition\`, \`Commerce.restore\`, \`transitSweep/permitWarn/aiPermitRenew\`, pakt/izin UI metinleri, \`dealQuote/executeDeal\` ve çok taraflı transit akışının **TAMAMI** 5 yıl / süresizi doğru yorumlamalı. “Süresiz” izin için 60/30 gün kala sahte “bitiyor” uyarısı, her ay uzatma veya AI'nin sürekli yenileme talebi YOK.
- Mevcut izin **360 gün** → eski tam gününe kadar geçerli; kullanıcı **explicit** 5 yıl yenilemesi istediğinde kabul sonrası hangi başlangıç (\`G.day\` vs eski vade) kullanıldığı açık anlaşılmalı, bir kez eklenmeli ve UI'da görülebilmeli. Süresiz onayı yalnız seçilen sahip ve taşıyıcı yönüne uygulanır; başka üçüncü devletlerin izinlerini otomatik süresize çevirme.
- Eski izinlerin ve yeni sürelerin kayıt/geri yükleme/MP host mirror yönüne dönüşü P62 K1 Save8 v8 ile uyumlu olsun. Ancak mevcut PR #95 \`sys._reach\` ve N/R semantik devam açığı **bu işte çözülmez**; “Save8 format eşdeğerlik sorunu düzeldi” gibi bir iddia YASAK.

## 5 — FAZ D: Boş Galaktik Borsa panosu — önce sentetik dört ilanlı NEGATİF kanıt

Kullanıcının kişisel kayıt dosyası/ekran görüntüsü olmadan **kod içinde üretilmiş** fixture ile tekrarla:

**U0 / ZORUNLU NEGATİF SENARYO:**
- Galaktik Konsey borsayı **gerçek geçerli yasa veya kontrollü test setup'ı** ile açık kabul etsin; setup'ın yapay olduğu ayrı yazılsın, doğal başarı sayma.
- DÖRT canlı, \`Commerce.boardActor\` kurallarına uygun, henüz sona ermemiş, satılık/aranıyor ve \`once/monthly\` varyantları içeren AI ilanı \`G.market.board.list\` / **kanonik \`boardPost\` ile** oluştur. Gerçek/stok/ilan kota koşulları olsun. İlana bakan oyuncu ile 4 AI'nin **karşılıklı diplomatik teması doğrulansın**; oyuncu kendi ilanını değil, 4 yabancı AI ilanını görmeli. Bilinen devletin ilanını görebilmek için Ticaret Limanı/fiilî izin ve rota şartını yanlışlıkla arama.
- **Önce** K1 orijinal kaynak üzerinde \`G.market.board.list\`, \`boardTick\`, \`boardSees\`, \`boardView\`, \`UI.boardRows\`, \`boardHtml\`, \`boardUi().filter/tab\`, host görünümü ve misafir aynası/ID dönüşümünü **ayrı sayaçlarla** izle. 4 ilan stokta var ama UI 0 görünüyorsa **ilk kaybolduğu katmanı ve koşulu** kanıtla. Bu sentetik koşul K1'de zaten 4 görünüyorsa **hata uydurma**; 0 panoyu yaratacak gerçek filtre, panel state'i, süresi dolma, misafir projeksiyonu veya veri senkronu koşulunu kontrollü alternatif fixture ile yeniden üret.
- İlanların ilk çizimde/sekme geçişinde, yanlış eski filtre seçiminde ve gerçek güncellemeyle tekrar çizimde durumunu ayır. \`Tümü\` filtresi 4'ünü göstermeli; satılık/aranıyor/tek sefer/aylık filtreleri yalnız doğru alt kümesini göstermeli. Boş pano durumunda kullanıcıya “borsa kapalı”, “aktif yetkili ilan yok”, “seçtiğin filtrede ilan yok” veya “MP senkronu bekleniyor” gibi **gerçek** sebebi göster; görünür ilanları filtreyi sessizce engelleyerek kaybettirme.
- **Kural:** \`boardSees\` ve \`boardView\` yalnız KANONİK temas/izin bilgisiyle aktif, yetkili ilanı gösterir. **Görüntüleme** ve **teklif/kargo kabulü** farklı: rota yoksa ilanı gizleme, kartta bilinen gerçek engeli göster; teklif verilmesi/son kabulde \`boardBidIssue/boardPlan/boardAccept\` kesin kapıyı çalıştırır. Yetkisiz ilanı “sadece göstermek için” sızdırma.
- Kontak kopması / ambargo / savaş / AI yok olması / borsa yasasının kapanması / ilan sonu \`G.day>=until\` / teklif geri çekilmesi / ilk ilan kotası veya sabit fiyatı değişimi / Save8 yükleme veya MP snapshot yenilemesinde UI doğrusunu denetle. Temas yoksa yabancı ilanın sahibi, miktarı, fiyatı, limanı, teklifler ve kimlikleri host'tan **hiç** gönderilmemeli.
- \`research/mp6/mirror.js\` + MP host güvenlik projeksiyonunu kullan. Misafire yalnız kendi \`boardView\` sonucu ve kendi/ilgili teklifler; başka tarafın kaynak stoğu, gizli rotası, özel teklif, devlet kimliği, \`board.due\` muhasebe veya listesi ifşa edilmez. Host, misafir adına oyuncu onayı üretmez; misafir kesin takas hesabı yapmaz. Aynı 4 uygun ilan **SP, MP host ve MP misafir** ekranlarında, her oyuncunun kendi temas koşuluna göre doğru sayıda görünmeli. Host görebildi diye temassız misafire hepsini gönderme.
- \`boardRestores\` mevcut açık ilan/teklif/süre korumasını doğrula. Eski Save8 v8 ile gerçek piyasa/süreli ilan, yeni transit izin süreleri doğru roundtrip; bu görevin farklı Save8 semantik ekonomi bug'ı **ayrı**.
- Hedefli kanıt dizisi: \`board list 4\` → \`boardView(viewer) 4\` → \`UI rows 4\` → \`mktBoard Tümü 4\`, karşılıklı bilinmeyen beşinci AI \`0\`; reddedilmiş/expired ilan \`0\`. MP misafirde host view yetki projeksiyonu ayrıca 4; temas silinince yalnız doğru alt küme. Boşluk oluşan katmanda en küçük düzeltme yap.

## 6 — Performans, sürüm, Save8 ve en az test matrisi

**Önce hedefli negatif fixture, sonra en küçük değişiklik.** Bütün önizlemeler RNG tüketmez, yazma-yalnız veri değiştirmez, host dışında izin/Etki mutasyonu yok. Mevcut P62 K1 \`AGENTS.md\` kuralları tavizsiz.

### T1 · Ticari rota nedenleri
- Yol kapalı ama bütün bilinen izinler verildiğinde açılıyor: gerekçede gerekli doğru sahip/yön ve talep düğmesi. İki ayrı sahipli iki yönlü rota, federasyon istisnası, izin var/bitmek üzere/bitmiş/ret. Açılmayan 3 sıçrama ve kapasite/abluka: yanlış “izin iste” önerisi yok.
- Savaş, ambargo, gerçek siyasi ret, yetersiz Etki, temas yok, imkânsız fiziksel ağ; “0 daha koy” ve hayalî teklif 0. Kaynak/filo/liman gizliliği korunuyor.

### T2 · Transit 5 yıl / süresiz / eski sözleşmeler
- Mevcut 360 günlük izin, bugünkü bitişinde kalır; upgrade sırasında/aylık yenileme sırasında otomatik süre uzaması ve ödül yok. Yeni 5 yıl = 1.800 gün, süresiz sadece açık onay; süre bitimi + eşitlik sınırı; tekrar teklif/kabul/stale revision tek sonuç; özdeş bildirimin tekrar sunumu izin/Etki'yi ikinci kez artırmaz.
- Süresiz izin geri alınır; savaş/ambargo/ölü sahip geçişi kapatır; eski günlük/60-30-0 bitiş uyarıları süresiz için çıkmaz. Eski izni açık onayla 5 yıla veya süresize dönüştürme; reddedilen yeni talep eski izni korur.
- \`Commerce.restore\` finite v8; eski kayıt, yeni sentinel, bozuk/null/hatalı end sınanır. Yeni zorunlu Save8 alanı/versiyonu, MP paket protokolü eklenmez.

### T3 · Toplu / çok taraflı oyuncu onayı
- Üç farklı liman sahibinin onay/ret/kararsız/sonradan savaş/ambargo/port sahipliği değişim kombinasyonları; her ülke bağımsız karar verir, oyuncu bir kere “gönder” onayı, tekrar tıklama 0 çift işlem, 2 insan karşıt oy, son host onayı ve rollback.
- Multi-port tek atomik rota talebinin bir sahibi hayır deyince izin/Etki yazımı yok; ayrı yenileme isteklerinin her biri kendi kabul sonucunu muhasebeleştirir. Gönderirken tahmini maliyet, sonuçta gerçek kesinti eşleşir.
- Eylemsiz önizleme ve bir kerelik oyuncu onayı dışında otomatik masraf yok.

### T4 · İlan panosu 4 geçerli AI
- **ÖNCE** eski K1 negatif test + ilk kayıp katmanının logu, **SONRA** mevcut sistemde veya küçük düzeltme sonrası 4/4 gösterim. SP / host / misafir, Tümü ve alt filtre, yaş/expiry, board kapalı, AI devleti öldü, temas kesildi, yeni/lost MP snapshot, Save8 yüklemesi.
- Beşinci temassız AI'nin ilanı hiçbir UI/MP payload'ına sızmaz. Kartta rota yok açıklaması; ilan gizlenmez. Teklif yetkisi, bid revizyonu, son insan onayı, gerçek \`boardPlan\`, host transaction değişmez.

### T5 · Ticaret güvenlik ve regresyon
- R1 **normal mal anlık aktarılmaz** (sadece \`Commerce\` fiziksel kargo); R2 **stok yüklemede düşer, varış tek makbuz**, kargo kaybı çift ödeme yaratmaz; R3 **insan son onay ve MP host tek otorite**, konsey oyu/deal/portTransit ajan adına sessiz sonuçlanmaz.
- P62 Konsey hedefli testler 7+7, P60 doğal borsa 20, P59 16 ve MP 6, mevcut transit çok taraflı ve fiziksel kargo testleri; yeni T1–T4 ayrı paketler. Eski test adaptörünü gevşetme. Eski 46 tarihsel Node FAIL yeni hata değildir; **yeni FAIL sıfır** şart.
- Tam Node tabanı P62 K1: **270 paket / 6.984 PASS / 46 tarihsel FAIL / 13 NOT RUN** (aynı ortam ölçümü); bu yeni özellik geliştirildiği için sonunda yeni kaynak üzerinde tam suite ve adaptör açık/kapalı kritik kıyas. Chromium SP 800×360 / 844×390 / 915×412, MP host+2 misafir (BI/TA/TC/ilgili transit/board), PWA; fiziksel Android/LAN/gerçek internet NOT RUN.
- Save8 regresyonu: yeni ticari izin durumu, çoklu bekleyen onay, ilanı kaydet/aç → v8 alan ve idempotence; **genel N/R Save8 eşdeğerliği eski bug nedeniyle PASS sayılamaz**. 500/42 ekonomik semantik devam farkı ve \`sys._reach\` eksikliği açıklanmış açık risk.
- Performans: 100/9 ve 500/16 normal/kritik ilan, 64 açık ilan ve çok sahipli transit UI açılışı; ABBA/A/A, p95 hedef ≤+%5 ve A/A belirsizliği raporu. Mevcut P62 takipte 64 ilan −%4,49 ve +%5,19 değişkendi; gürültü yüzünden sahte PASS yazma. 500 yıldızda her kare tam rota arama veya pano için tüm AI çiftlerini dolaşma yok.

## 7 — Kabul kapıları ve teslim

Ayrı ayrı **TAMAM / KISMEN / BLOKE / NOT RUN**:
- **A · Gerçek ticari engel:** Kanonik ve oyuncuya açık, gizlilik güvenli \`why + missingPermitOwners\`; izin tek başına çözmüyorsa doğru alternatif sebep. “0 daha koy” yok.
- **B · Onaylı transit:** Mevcut kanonik çok taraflı altyapı korunmuş; tek kullanıcı akışından toplu isteme/yenileme; her ülke/insan bağımsız onay, ret/ambargo/savaş/son durum; çift harcama yok.
- **C · Süre ve eski izin:** 5 oyun yılı, süresiz iptal edilebilir, eski 360 gün otomatik uzatılmaz; Save8 v8 ve MP paket/protokol aynı.
- **D · Borsa pano:** Sentetik **4 AI ilanı** negatif/pozitif testleri, SP/host/misafir, filtre/timeout/save, temassız ilan ifşası sıfır, rota yokluğu gizleme sebebi değil.
- **E · Regresyon / güvenlik / performans:** R1/R2/R3, Konsey K1, tam Node, MP, mobil/PWA, Save8 ticari durum roundtrip ve p95 sınırı; fiziksel cihaz/real net yapılmadıysa NOT RUN.
- **F · Kapsam / ayırma:** Save8 A, \`sys._reach\`, 500/42 savaş, AI ambargo eşik/yeni özellikler, süreSİZ BORSA ilanı, harita liman seçimi, hediye vb. tamamen dokunulmamış.

**Kod değişikliği:** Sadece (i) gerçekten kanıtlanmış rota/izin/ret nedeni, (ii) açık onaylı toplu transit ve 5y/süresiz iznin mevcut modelde gösterim+işlenmesi, (iii) 4 ilanlı gerçek görünürlük hatası. Sistematik test bulunmazsa yeni soyut/ikinci altyapı inşa etme. Değişiklikleri küçük, gözlenebilir, önce negatifi testle yakalanmış ve RNG davranışı açıklanabilir tut.

**Raporlar** (Türkçe):
1. \`reports/codex/TICARI-TRANSIT-ILAN-GORUNURLUK0-SONUC.md\`: başlangıç/sabit son SHA, değişen kod, sentetik 4 ilanın ilk kaybolduğu katman, hata öncesi/sonrası, gerçek rota izin listesinin örnekleri, 360/1800/süresiz geçiş ve ret, MP gizlilik, Save8 ticari roundtrip, PASS/FAIL/NOT RUN, performans, açık Save8 genel riski, kapı kararları ve tek sonraki güvenli karar.
2. \`reports/codex/TICARI-TRANSIT-ILAN-GORUNURLUK0-DEVIR.md\`; \`CODEX-SON-RAPOR.md\` yalnız bağlama; ham JSON/test günlükleri \`reports/codex/evidence/ticari-transit-ilan-gorunurluk0/\`. Kullanıcıya ait özel save/screenshot veya kişisel veri ekleme; **tüm fixture'lar koddan üretilmiş ve sentetik**.
3. Görev dalına karşı taslak PR, doğrulanmış PR URL/tam HEAD, Türkçe commit. \`main\` merge/Render deploy/ücretli işlem/sürüm ZIP **YOK**. Kabul tamamlanmadıysa raporda KISMEN ve yayın YOK. P62 K1 Save8 yayın BLOKE riski sabit kaldığı için bu fazdaki özellik testleri başarılı olsa bile bütün STARS sürümünü “yayın hazır” ilan etme.

**NET İLKELER:** İlanın görünmesi ile fiziksel teslimat izni iki ayrı karardır. Transit izninde ülkenin bağımsız iradesi, oyuncunun açık onayı ve gerçek yetki/ödeme şartları değişmez. Yeni süre seçeneği eski hakları kendiliğinden uzatmaz. Save8 A salt-okunur araştırmasını bu ürün çalışmasına karıştırma. Yalnız STARS, yalnız Codex.
