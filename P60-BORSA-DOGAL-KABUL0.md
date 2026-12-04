# STARS — P60-BORSA-DOĞAL-KABUL.0
## P59 ticaret reformunu doğal oyunda işler hâle getir: Konsey AI'sı, gerçek lojistik, ücret güvenliği, aylık piyasa, enerji dengesi

**Yürütücü:** Claude Code — HIGH düşünme.
**Görev türü:** Somut ürün kodu + kök neden deneyi + dengeli AI + gerçek fiziksel testler + regresyon + taslak PR.
**Dil:** Türkçe rapor, commit, açıklama.
**Mutlak kapsam:** Yalnızca GitHub \`sarsiss12-dot/Star\` deposundaki STARS 2D strateji OYUNU. Kitap/roman/lore dosyaları, Dun & Dun: Abyss, Trench Crusade, diğer depolar ve dış projeler KESİNLİKLE kapsam dışıdır. Başka depolara bakma/değiştirme.

## 0 — Zorunlu başlangıç ve dal düzeni

- Başlangıç kaynağı: **P59 taslak PR #90** \`claude/stars-p59-borsa-ilan0\`, doğrulanmış başlangıç HEAD \`f634469e541f7a911640e08d21f38f70dd6b08fa\`. Eğer ilerlediyse **güncel** HEAD ve commit farkını doğrula, hangi tabanı kullandığını raporla. P59 main'e merge olmadı, Render'a dağıtılmadı.
- Bu **görev belgesinin** dalı: \`claude/stars-p60-borsa-dogal-kabul0-gorev\`. Önce bu dalın güncel HEAD'ini doğrula; görev metnini koruyarak **ayrı ürün geliştirme dalı** \`claude/stars-p60-borsa-dogal-kabul0\` aç. İkinci dalın hedef PR tabanı görev dalı olsun. Görev belgesini/önceki PR #90'ı silme veya yerine yazma.
- **Önce oku:** \`AGENTS.md\`, \`GPT-DEVIR.md\`, \`CLAUDE.md\`, \`CODEX-SON-RAPOR.md\`, \`reports/codex/P59-BORSA-ILAN0-SONUC.md\`, \`reports/codex/P59-BORSA-ILAN0-DEVIR.md\`, \`P59-BORSA-ILAN0.md\` (görev dalı) ve p58 devir/raporları. Gerektiğinde p59'ın ham kanıt klasörü \`reports/codex/evidence/p59-borsa-ilan0/\` ve kod/araçları.
- Başlangıç ürün kimliği **96h10p58 / MP.8.9b57**, Save8 v8, MP paket 4, protokol 1. P59'un dört kabul kapısı tamamlanmadığı için **p59 yayın adayı veya p60 otomatik yayın** varsayma. Önceki sürüm ZIP'i değiştirerek paket hazır izlenimi verme.
- **Yasak:** main merge, rebase, force push, Render deploy, fiziksel cihaz üzerinde yayın, izin gerektiren haricî dağıtım. Taslak PR açabilirsin. Yalnız PASS olarak çalıştırılan testleri yaz; Android cihaz, LAN, gerçek internet ve canlı Render yapılmadıysa NOT RUN.
- Bilerek p59'ın çalışan ilan ve konvoy mekanizmasını değiştirmeden önce hedefli kontrol testlerini koştur. Çok büyük işse önce dar, güvenli düzeltmeleri commit et; eksik kalanları raporda KISMEN/BLOKE diye işaretle. Test sonuçlarını uydurma.

## 1 — Neden P60 gerekli? Kanıtlanmış başlangıç kusurları

**P59 sonuç:** KAPI A KISMEN, B TAMAM, C KISMEN, D KISMEN. p59'daki temel ilan / karşı teklif / insan onayı / gerçek \`Commerce\` konvoyu kontrollü testlerde çalışıyor. 100 sistem/9 AI, borsanın kontrollü olarak açıldığı 5/5 tohumda AI–AI alışverişi gerçekleşti: 30 sözleşme, 33 gerçek konvoy teslimi, 1.383 birim teslim edilen mal. Ancak doğal Konsey oy akışında borsa kurulmadı; büyük 500 sistem/16 AI kampanyalarında borsa açık olsa da **0 borsa sözleşmesi/teslimatı**. Bu nedenle gerçek oyuncu deneyimi henüz kabul edilmedi.

### P59'dan devreden tespitler (çarpıtmadan yeniden doğrula)

1. \`diplomacy.js agendaDesire(e,'borsaKur')\`: mevcut taban 0,25; \`agendaTick\` yaklaşık 0,45 eşikle gündeme alıyor; ekonomik ihtiyaca göre borsa talebi geliştirilmedi. **AI doğal oyunda \`borsaKur\` teklif etmiyor**. Yapay \`P59_FORCE_BORSA=24\` koşuları doğal sonuç değildir.
2. \`commerce.js boardAiFeasible\`: ilan verenin en yakın **üç** bilinen uygun ortağını değerlendiriyor; başvuracak gerçek teklifçinin rotasıyla eşleşmeyen veya kapasitesiz liman eşleri yüzünden **boşa ilan/Etki gideri** ve 500/16'da başarısızlık çıkıyor. 500/23 kontrolünde 23 ilan için **184 Etki**, 17 teklif denemesinde uygulanabilir liman hattı yok.
3. Büyük galaksi yapısal sınırı: limanlar binlerce mesafe birimi uzak; fiziksel ticaret güzergâhı **3 sıçramalık ikmal ayağı**, yasal transit, bilinen liman ve kapasite gerektiriyor. Yalnız \`boardAiFeasible\` düzeltmesi uzak koridoru kendiliğinden yaratmayabilir. P58'de doğal 10+ sıçrama başarısı da yoktu.
4. \`boardAiTick\`: AI ilanları doğal/120 aylık kontrollü kolda yalnız **tek-seferlik, karşılığı '?'** biçiminde. **AI'nın aylık/sabit ilan üretmesi ve kullanması gösterilmedi**. İnsan aylık ilanı kontrollü B1'de çalışıyor.
5. **Enerji ekonomisi belirsiz:** doğal p59 karşılaştırmasında 8 bant dışı net enerji vakasının 7'si aşağıda; 500/23 ay 180 koloniler/gemiler/teknoloji de bant altına indi. Plasebo sayısı yalnız **n=3**, nedensellik kanıtlanmadı. Eski ticaretin filo bakım/enerji sınırlama işlevini bozma.
6. **p58'e geri dönüş:** mal stoku korunuyor ama p59 borsa sözleşmesi p58'de \`waiting\` durumunda kalıyor; eski istemci değiştirilemez. Güvenli uyumsuzluk bildirimi veya p60'da ileriye dönük geçiş stratejisi gerekebilir.
7. **Test mirası:** 266 Node paket / 6.945 PASS / 49 tarihsel FAIL / 12 NOT RUN; 34 eski paket yalnız p59 test adaptörü ile geçebiliyor. Chromium bazı eski paketlerde NOT RUN. MP \`Z\` 10/4 hem p58 hem p59'da (bayat beklenti). Perf p95 p59'da dört kayıtta en fazla +%5 şartını geçti. Test altyapısını gizlice beklenti gevşeterek düzeltme.
8. Hızlı “300 Yiyecek ↔ ?” ilanı fiziksel \`routeVolume\` 152 olan dünyada yayımlanabiliyor ancak uygulanamıyor. Panel kapasiteyi gösteriyor; kullanıcının yanılmaması gerekiyor.
9. p59'da eski \`marketTrade\` anlık normal kaynak üretimi kapalı; anlık siyasi olmayan \`res\` ve \`tribute\` normal mal da fiziksel olmayan ticarete sokulamıyor. Etki / araştırma siyasi ödemeleri ve fiziksel stratejik kaynaklar korunuyor. Bu güvenlik geriye alınamaz.

## 2 — P60 ana hedef ve ölçülebilir kabul

**Ürün hedefi:** Oyuncu Konseyi kendisi yönlendirmediğinde de bazı doğal galaksilerde AI siyaset yoluyla borsanın kurulmasını gündeme getirsin; kurulan borsada AI gerçek ihtiyaçla ekonomik ilan açıp gerçek teklifçiyle **izinli ve ikmalli fiziksel rota üzerinden teslimat** yapabilsin. Normal ticareti geri getirmek için eski anlık kaynak ışınlamasını yeniden açma.

Altı kabul kapısını ayrı raporla:
- **KAPI 0 — KÖK NEDEN:** Mevcut sorunlar tekrarlandı, p59 pozitif testleri korunuyor, enstrümantasyon tutarlı.
- **KAPI A — DOĞAL KONSEY:** AI gerçek motivasyonla \`borsaKur\` öneriyor; gerçek oylama ve veto/ret koşulları korunuyor; en az bir müdahalesiz doğal galaksinin borsayı açtığı kanıtlanıyor. Borsa her senaryoda mecburen açılmaz; seçim ve siyasetin sonucu geçerli.
- **KAPI B — UYGULANABİLİR PİYASA:** Uygun alıcı–satıcı eşleşmesi ve maliyet/ücret güvenliği; uygulanamaz ilanlara gerekçesiz Etki yakma yok; 500/16'da gerçek güzergâhı olan fırsatlarla AI–AI sözleşme + **gerçek varış** kanıtı hedefi. Yoksa lojistik engeli ölçerek KISMEN, şişirme rota yok.
- **KAPI C — AYLIK/SABİT İLAN:** AI anlamlı, finanse edilebilir aylık ya da sabit fiyatlı en az bir ilanı oluşturur ve gerçek sözleşmeye dönüştürür; doğal kanıt ile kontrollü kanıtı ayrı yaz.
- **KAPI D — ENERJİ/SAVAŞ DENGESİ:** p58/p59/p60 ve plasebo kıyaslarında enerji, bakım, savaş bütçesi, araştırma/koloni gelişimi gerilemesi araştırılır; kanıtlanmış zarar varsa oyun kurallarını bozmadan hedefli düzeltme yapılır. Eski enerji ticaret ağı çarpanı şimdilik değişmez.
- **KAPI E — SAVE8/MP/PWA/CPU/REGRESYON:** R1/R2/R3 kuralları, fiziksel teslimat, host doğrulaması ve performans sınırı korunur. Yayın kararı D dahil tüm kapılara bağlı.

Başarı yalnız ilan sayısı değildir: en az bir **ekonomik faydası açıklanmış, gerçek mal yüklenmiş, varış makbuzu oluşmuş** AI–AI ticaret kanıtı gerekir.

## 3 — FAZ A: Konsey AI'sının borsayı doğal yoldan kurabilmesi

\`diplomacy.js\` içinde **\`agendaDesire\` / \`agendaTick\` / \`RESOLUTIONS.borsaKur\` / teklif etme ve oy mekanizmalarını** incele.

- Çıplak taban \`0.25 → 0.46\` gibi her devletin aynı anda borsa istemesini sağlayan rastgele eşik artışı YAPMA. \`borsaKur\` motivasyonunu **ekonomik olarak izah edilebilir, kendi devletinin bilinen verisine** bağla: enerji açığı, normal kaynakta dengesizlik, alıcı/satıcı teması, bilinen ticaret limanları, üyesi olunan federasyonun ticaret siyaseti, tüccar/diplomatik kişilik, dış pazarın beklenen faydası ve fırsat maliyeti.
- Bu konulardan hangisinin mevcut AI fonksiyonlarıyla güvenli ölçülebileceğini koddan belirle. Yalnız hakikaten meşru gözlemleri kullan; gizli yabancı stok, keşfedilmemiş liman, görünmeyen galaksi, imparatorlukların özel anlaşmalarını bilme yok.
- Konsey henüz kurulmadıysa yeni “gizli otomatik borsa” açılmasın. AI **önerir**, oylar **mevcut siyasi kurallarla** alınır; insan konsey üyesinin oy yetkisi ve bekleyen bildirimleri korunur. AI karşı olan devlet gerçekten hayır oyu verebilir. Reddedilen yasayı aynı gün yeniden spam'lama; önceden var olan gündem, bekleme ve maliyet kurallarıyla uyumlu cooldown.
- Borsa kurulduktan sonra yasayı ikinci kez gereksiz yere önerme. Konsey \`piyasaReg\` komisyon indirimi yasasının etkisi korunur.
- Senaryo testleri: ihtiyaç var + temas var → makul eğilim/öneri; ihtiyaç yok → öneri spam yok; karşı oy → borsa kapalı; insan oy vermedi/ret → insan adına oy kullanılmadı; doğal konsey, borsa kurulması/kurulmaması kayıt ve MP ile tutarlı.
- 100/9 ve 500/16 çok tohumlu **müdahalesiz** doğal kampanyalarda borsa ne zaman, kimin önerisiyle, kimlerin oyuyla açıldı/açılmadı raporla; elle \`borsaKur\` bayrağı açtığın deneyleri \`KONTROLLÜ\` başlığına ayır.

## 4 — FAZ B: İlanı gerçek alıcıyla eşleştir, uygulanamayacak ilanı ücretlendirme

\`commerce.js boardAiFeasible, boardAiTick, boardPost, boardPlan, boardBid, boardAccept, boardValue, boardOnceCap\`, \`Commerce.freightPlan/route/legGate\`, ilgili kullanıcı/MP yollarını denetle.

### B1 — İlan öncesi uygulanabilirlik ve ücret politikası

- \`boardAiFeasible\` yalnız ilan yazarının en yakın üç ortağına bakıyor. Gerçek bid/alıcının **karşılıklı bilinen** liman çifti, kapasite, gerçek rota ve yasal izinlerini değerlendiren dar bütçeli aday mekanizması tasarla. Fiziksel rota **tek kanonik Commerce** üzerinde doğrulanır. “Bir ülkenin yakın limanı var” ile “bu teklifin çift yönlü teslim yolu var” aynı şey değildir.
- İlanı açmadan önce mümkünse **en az bir gerçekten teklif verebilir, ulaşılabilir ve ekonomik olarak uygun ortak** bul. Ancak AI rakip özel stoklarına bakarak bu şartı sağlamış numarası yapamaz: açıkça bilinen genel pazar niyeti, karşı tarafın ilanı, yerel gözlem ve iki taraflı fiziksel uygunluk değerlendirmesinin hangi parçalarının AI tarafından görülebileceğini tasarla.
- İnsan ilanı için daha esnek yayın izni olabilir; fakat fiilen ulaşılamayacak ilanı **gösterilen açık uyarıyla** ve başarısız kesin kabul ön kontrolüyle yönet. AI ilanı için sıfır teklifçi görünen durumda Etki yakma.
- **İlan ücreti**: p59'da borsaReg yoksa 8 Etki, varsa 3 Etki ve \`boardPost\` anında kesiliyor. 500/23'te 184 Etki boşa gitti. Ücreti ilk gerçek uygulanabilir teklif / başarılı eşleşme / sözleşme kurma aşamasına taşımayı veya kanıtlanmış geri ödemeli rezerv sistemi seçmeyi değerlendir. Tek bir kanonik maliyet kaydı olsun. İşlem gerçekleşmezse kaynak yakılması ekonomik tuzak hâline gelmesin; fakat **spam bedava sınırsız** olmasın: kota, ilan süresi, cooldown ve sınırlı ilan sayısını sürdür. Ücretin ne zaman kime/kaç kez uygulandığını test et ve UI'da göster.
- Sözleşmeye geçerken fiyatın yanı sıra gerçek stok, her iki çıkış yükü, nakliye enerji yakıtı, hat kapasitesi, patent/teknoloji, izin, savaş ve ambargo tümüyle tekrar doğrulansın. Başarısızlıkta ilan kapanmış, Etki ödenmiş veya taraflardan mal düşmüş gibi kısmi işlem OLMASIN. Varış/konvoy kaybı p59 ile aynı.
- Bir ilan için 2 insan/AI teklifçi yarışı, stale rev, tekrarlanan MP komutu ve aynı oyun gününde yarışmalı kabulde **tek sonuç**, çift harcama/çift sözleşme/çift makbuz sıfır.

### B2 — Büyük galakside gerçek lojistik erişim

- Başlangıçta 500/23, 500/404 ve varsa başka kanıt tohumlarında belirgin darboğazı sınıflandır: **temas yok / ticaret limanı yok / izin yok / 3 sıçrama içinde ara istasyon yok / kapasite yetersiz / çift yön/aylık eşleşme yok / ETA ekonomik değil / AI rota bütçesi bitti**. Her birini ayrı sayaçla raporla; tek “rota yok” yüzünden doğru çözümü kaçırma.
- Önce **zaten mevcut** uygun daha yakın liman çiftlerini, başka bir gözlemlenmiş geçerli rota ve anlaşma biçimini değerlendir; yalnız coğrafi en yakın çifti körü körüne seçme. Seçim trade economics, gerçek kapasite, izin ve süreye bağlı olsun. Kesin bağlama \`Commerce\` doğrulamasından geçmeli.
- 500/16'da doğal uygun koridor hâlâ yoksa, gerekli **gerçek lojistik yatırımı** için p58 L2/L4 kök nedenlerine dayanarak sınırlı bir AI planı geliştir: Ticaret İstasyonu veya liman ihtiyacı, inşaat gemisi, teknoloji, mineral/alaşım, inşa zamanı, sahiplik, ulaşım izni, yalnız bilinen harita, ekonomik geri ödeme ve kullanılabilir rota. **Bedava istasyon, izin atlama, sanal ara düğüm, global hiper röle zıplaması YOK.**
- Önemli kaynak koruması: p58'de kayda geçen \`aiForwardBaseTick\` → \`startStruct\` inşaat gemisi atlama riskini aynı eylem yolunda yeniden denetle; AI borsa koridoru için fiziksel kuralları atlamamalı. Başka kapsamlı savaş/yapı revizyonu başlatma; yalnız zorunlu yapısal bağımlılığı kapat.
- AI'nın liman kurmasını geniş ölçekte zorunlu yapma. Marjinal ticaret faydası, alternatif yerel üretim, savaş riski, geminin mevcut görevi ve yatırımın geri dönüş süresi hesaplanmalı. Uzak pazarın günlerce beklemesinin faydası yoksa ticaret yapmamak da doğru karar.
- Özel 10+ sıçramalık doğal AI ticareti mümkünse gerçek konvoy/ikmal kanıtı topla; mümkün değilse **ayrı P61** lojistik reformunu gerekçeli bırak. İkmal sınırını 3'ten 30'a çevirmek veya \`eta>150\` engelini keyfî kaldırmak kabul edilmez.
- **500/16 borsa gerçek teslimat** ana hedef. Yoksa hangi anda hangi kapının ve fiziksel yatırımların gerektiğini ham kanıtla göster, KAPI B'yi KISMEN işaretle.

## 5 — FAZ C: Aylık ve sabit karşılıklı teklif AI'sı

- AI'nın yalnız \`?\` tek seferlik ilan açmasını ürün eksikliği kabul et. \`boardAiTick\` günlük/aylık planlama, \`boardAiCanGive\`, \`boardAiWants\`, rezerv, \`aiBalance\`, \`Commerce.freightPlan\` çok iyi incele.
- Gerçek ekonomik durum uygunsa AI **aylık 20 enerji al / aylık 15 mineral ver** gibi *belirli teklif* ilanı açabilmeli; başka durumda “300 yiyecek veriyorum, karşılık ?” hâlâ geçerli. AI tek seferlik sabit fiyatlı ilanı da kullanabilmeli.
- Aylık anlaşma çift yönlü gerçek yükleme, aynı frekans/süre/rota koşulu gerektirir. Her seferki stok tekrar kontrol edilir; maddeyi \`tribute\` ile anlık ödeme hâline çevirme.
- Gerçek satılabilir fazlalık, stok + gelirin ileri ufku, rezerv, ordu bakım enerjisi ve gelecekteki yapı/filo siparişi hesaba katılsın. AI sürekli borca giren aylık sözleşmeler yapmasın.
- AI çok teklif verip sürekli kendi ilanlarını sürüklememeli. Karşı teklif tur tavanı, anlaşma süresi, ekonomik fiyat değerleme, aşırı yüksek teklifleri ret, kısıtlı CPU ve ilan kotası korunmalı. Sabit fiyatlı ilanlarda karşı teklif ve insan son onayı değişmez.
- Kontrollü testte **AI ilan yazarı** ve AI teklifçinin gerçek aylık 2 ardışık yükleme/dönüş teslimatı ile en az bir sabit fiyatlı AI ilanında sonuç kanıtı. Doğal 100/9 ve 500/16 sonuçları ayrıca raporla.
- Ticaret anlaşması, sınır geçişi ve borsa katılımı tutarlı olsun; bir devlet borsaya erişiyor diye tüm sınırlar otomatik açılmasın.

## 6 — FAZ D: Enerji ekonomisi ve filo/savaş dengesi

Bu görevin en önemli ekonomik sorusu: Eski STARS'ta ticaret enerji verdiği için oyuncu sınırsız filo ve savaş açamıyordu. **Bu mekanizmayı korurken gerçek ticareti değerli kıl**.

- Önce p58 → p59 farkını ve p59 → P60 aday farkını ayrıştır. Anlık normal mal takasının kalkmasıyla AI'nin enerji açığını telafi edip edemediğini, ticaret ağından gelirini, enerji üretim binalarını, savaş/filo bakım tüketimini ve gerçek kargo teslimlerini ayrı ölç.
- Hangi AI enerji maliyetinde başarısız? Doğal stok/gider zaman çizelgesi, liman ve anlaşma durumu, ticaret fırsatı, ihtiyacın başlangıcı/teslimin yetişmesi, ikmal yatırımı, enerji temerrüdü ve önce/sonra filo/koloni/teknoloji çıktısı arasında nedensel kök neden ara.
- **Plasebo bantlarını en az 5 ayrı kontrol** ile genişlet; ABBA kontrol, aynı seed ve sabit sınama/aynı ay kıyasını kullan. 500/23 ay 180 vakasını yeniden üret ve 500/11, 500/42, 500/123, 500/404 gibi başka tohumlarla kontrol et. RNG sırasındaki bilinçli farkları sahte “eşit değil” regresyonu sayma. Farkın nedeni bilinmiyorsa belirsiz olarak bildir.
- Mevcut \`tradeInfo\` / imparatorluk enerji geliri ve filo bakım formülünü körlemesine artırma/azaltma. Önce AI'nin normal enerji açığını gidermek için **uygulanabilir, zamanında** ticaret yapmasını veya yerel üretimini doğru planlamasını düzelt. Savaş açma bütçesi gevşetilmesin.
- “Fazla ticaret arttı” diye ödül verilmez: net enerji, ticaretin maliyet sonrası faydası, çok maliyetli ilanlardan Etki kaybı, savaşa gidebilen filo gücü, araştırma/koloni üretim karşılaştırması. Üretim bol olsa bile savaş sınırlaması korunacak.
- Gerileme kanıtlanırsa dar kök neden düzeltmesi seç ve p59/p58 ile karşılaştır; kanıt yoksa dengeyi değiştirme. En az bir adversarial ekonomik test: ihtiyacı olmayan AI işlem yapmaz, enerji krizi olan AI rezervini savaş öncesi korur, hedefe teslimi yetişmeyecekse anlaşmayı kabul etmez.

## 7 — Ürün güvenliği, kayıt/MP ve kullanıcı deneyimi

P59'un **R1/R2/R3** güvenlik kuralları bu fazda KESİNLİKLE korunur:
1. Normal ticaret malı yalnız fiziksel konvoyla (yoktan kaynak, anlık ticari \`res\`/\`tribute\`, sanal \`marketTrade\` yok). Etki ve gerçek siyasi istisnalar yalnız meşru bağlamda kalır. Siyasi madde ekleyerek bedelsiz kargo hilesi yapılamamalı.
2. Gerçek stok / gerçek yükleme / tek varış makbuzu. Aylık sözleşme mal yokken yüklenmez, kargo kaybı gizlenmez. Komisyon ve ilan ödemesi çift alınmaz.
3. İnsan kendi ilanını ve teklifler arasından son kazananı **kendisi** seçer. Host nihai otoritedir; misafir simülasyon yapmaz, ilan stoğu/ücreti/oy gerekçelerini yerelden kesinleştirmez. Yanıt gelene kadar “gerçekleşti” mesajı yok.

- Borsa paneli: ilan kabulünde ETA, izin/rota veya eksik liman nedeni, ücretin **ne zaman** ödeneceği, teklifin gerçek yapılabilirliği açıkça görünmeli. İşlem iptal/ret/sona erme durumları doğru.
- Hızlı **300 Yiyecek ↔ ?**: rota kapasitesi 152 ise uygulanamaz ilanı sessizce “300” olarak yayınlayıp tüm alıcıları düşürme. Aynı UI'da **“Bu güzergâhta en fazla 152 / uygun rota yok”** gibi doğru bilgi göster; oyuncuya miktarı açıkça düşürme butonu veya engeli çözme adımı ver. Alıcı, onayladığı miktardan farklı sevkiyata maruz kalmasın; miktarı arka planda gizlice değiştirme.
- Yalnız mevcut \`G.market.board\`, \`Commerce\`, \`dealQuote/executeDeal\`, siyasi kanonik oylama ve var olan AI yetki mimarisini kullan. İkinci pazar defteri/konvoy motoru, client-side ayrı fiyat mutasyonu, yeni para birimi ekleme.
- Save8 geri uyumu: eski p58 ve p59 kayıtları, bekleyen ilan/teklif, yükleme, kargo kaybı, devam eden kontrat, bozuk/NaN ilan kaydı, AI cooldown, Konsey oy, MP reconnect. Eski istemci p58'e geri dönünce takılı waiting sözleşmesini tamamen çözmek p58 koduna müdahale gerektiriyorsa onu değiştirme; **gerçek kısıt** olarak raporla ve p60 kaydını eski sürümde açma konusunda anlaşılır reddetme/uyumluluk kontrolü tasarla. Eski istemciye geriye dönük müdahale uydurma.
- Önceki P59 SP 18/0 Chromium, PWA 27/0 ve MP BI 7/0, O/T/TA/SG/U/Y/V/SE/Q/TB/TR temel senaryoları tekrar çalıştır. Kalan eski Chromium senaryolarını kapasiteye göre kontrollü sırayla koştur; NOT RUN açıkça yaz. Android yatay 800×360 / 844×390 / 915×412 kontrol; gerçek Android cihazla deneme yapılmadıysa NOT RUN.
- MP testlerini çalıştırırken çalışma zamanı betiklerine dokunma: relay açılış \`integrity\` hash'i eski kodda kalır, sahte yeniden bağlanma hatası verir. Bir koşunun kodu donmuş olmalı.

## 8 — Zorunlu test matrisi ve sayısal kabul

**A0:** p59 başlangıç Node/MP/Chromium negatif kontrol; \`marketTrade\` anlık dönüşüm, siyasi olmayan \`res\`/\`tribute\`, gizli stok sızması, sahte onay engeli p60'da da geçmeli.

**Konsey:** iki ayrı set:
- DOĞAL: hiçbir \`P59_FORCE_BORSA\`, gizli konsey bayrağı, doğrudan kanun açma veya seed içinde elle müdahale YOK. 100/9, 500/16; tohum 11,23,42,123,404; 120, 180, 240 ay (gerekirse 300). Konsey kurulma günü, öneren AI, oy sonuçları, yasa tarihi, ekonomik ihtiyaç ve sonrasındaki ilan/teklif/teslimat sayıları. Borsa açılmayan koşuda nedenleri ayrıştır.
- KONTROLLÜ: borsa yapay 24. ayda açılan \`P59_FORCE_BORSA=24\` deneyleri olabilir, fakat yalnız doğaldan **ayrı** başlıkta. Yapay açılan deney KAPI A'yı TAMAM saydırmaz.

**500 sistem/16 AI:** En az 3 tohum, hedef 5; mevcut 23 ve 404 zorunlu. Gerçek bilinen izinli koridoru olan ticaret adayını pozitif testle doğrula; hiç yoksa AI lojistik kurma yatırımının en az bir fiziksel zincir / gerçek inşa / yasal rota / konvoyla tamamlanması için kontrollü test. Doğal AI–AI teslimata ulaşmadıysan KAPI B KISMEN ve nedeni net. Konvoyun sıçrama sayısı ve gerçek ETA bu kez gözlemci tarafından ölçülsün.

**AI biçim çeşitliliği:** en az kontrollü AI aylık, AI sabit, AI “?” ilanları; aylık 2 gerçek sefer, tek seferlik gerçek teslimat; ret/iptal/ambargo/korsan kaybı testi. Her durumda kaynak korunumu ve insanın son onayı.

**Save8/RNG:** mevcut \`tests/p59_borsa_ilan_test.js\` (16), \`tests/p59_borsa_ilan_mp_test.js\` (6), \`tests/p59_legacy_instant_guard_test.js\` (3), \`tests/p59_borsa_ilan_equivalence_test.js\` (6), UI Chromium, MP BI ve geçmiş birincil testler. Yeni testler **p59 test adaptörünün istisna listesine girmeyecek**. \`p59-borsa-ilan0-reviewed.json\` ve PERF.1 koruma zincirini çalışma zamanı güncellemesine göre doğru, kanıtlı biçimde yenile. Save8 bayt ve RNG eşdeğerliği beklenen/eşit olmayan kol ayrımıyla raporla; üretim sonucunda anlamlı fark kasıtlı ise A/B başarı olarak uydurma.

**Ekonomi:** Plasebo n≥5, ilgili 500/23 ay 180 kök neden; enerji açığı/ortalama, kronik açık devlet sayısı, filo bakım, savaş başlatma gücü, ilan Etki giderleri, aylık gelir/üretim, konvoy zamanında teslim, koloni ve bilim verimi.

**Performans:** 100/9 ve 500/16, borsa açık/kapalı, hem tipik hem yoğun 64 ilan / üst kota ve rota baskısı, ABBA p95 **+%5 üst sınır**; p50 ve ortalamayı da raporla. A/A gürültü bantları ayrıca. Rota taramasında gizli O(AI²×liman²) patlaması olmasın; yalnız yetkili bilinen graf ve bütçe; gereksiz her ay tüm galaksiyi yeniden tarama yok.

**Node ve regresyon:** 266 eski paket tabanı; p59 6.945 PASS, 49 tarihsel FAIL, 12 NOT RUN. Yeni FAIL'i saklama; p59'ın 34-paketlik test adaptörü varsa sonuçları adaptörlü/adaptörsüz ayır. Eski testleri değiştiriyorsan yalnız niçin güncel kurala aykırı olduklarını kanıtla. Mevcut 49 tarihsel FAIL'i kendi düzeltmen gibi raporlama; test tüm çalışmadıysa tamamlandı deme.

**Denetim/negative**:
- Borsa kapalı / konsey oylaması reddedildi → hiç ilan.
- 500/16 uygulanamaz fiziksel hat → AI ilan için Etki yakmaz veya onaylı sınırlı ücret kuralı açık; kesinlikle gerçek mal yaratmaz.
- Gerçek alıcı/teklifçi rota denetimi; ilan sahibinin başka ortak için rota bulmuş olması teklifçiyi yanlış pozitif yapmaz.
- Karşı teklif / geri çekme / süre dolma / aynı ilanda yarış / stale id / save load / 2 insan onayı → tam bir kez işlem.
- Aylık iki kargo, her iki tarafta stok/fuel yeterli, sonraki ay kıtlıkta yükleme yok; kargo kaybı ödeme/teslimatı yanlış artırmaz.
- Anlık \`res/tribute/marketTrade\` açıkları kapalı. Etki + Nulllit/Aether fiziksel alışveriş geçerli.
- İnsan onayı ve gizli bilgi koruması; simüle edilmiş MP host+iki misafir + reconnect/rollback.

## 9 — Teslim ve sürüm kararı

1. Yeni ürün dalında gerçek kod/test değişikliklerini yap ve Türkçe commit ile GitHub'a push et.
2. \`reports/codex/P60-BORSA-DOGAL-KABUL0-SONUC.md\`: başlangıç+son HEAD, dosya listesi, problemin kök nedeni, her kapı TAMAM/KISMEN/BLOKE, borsa doğal oylama günleri, doğal vs kontrollü ilan/teklif/gerçek kargo/ETA sayıları, Etki ücret politikası, 500/16 fiziksel koridor kanıtı, enerji karşılaştırması (plasebo bantları), Node/Chromium/MP/Save8/RNG/CPU, açık riskler ve tek sonraki karar.
3. \`reports/codex/P60-BORSA-DOGAL-KABUL0-DEVIR.md\`; \`CODEX-SON-RAPOR.md\` ve gerekiyorsa \`CLAUDE.md\` güncelle. Ham JSON/log/araç kodlarını \`reports/codex/evidence/p60-borsa-dogal-kabul0/\` altında koru.
4. Görev dalını hedefleyen **taslak PR** aç; main'e dokunma. Son yanıtında PR URL, gerçek tam HEAD, rapor bağlantısı, kapı tablosu, PASS/FAIL/NOT RUN ayrımı ve kalan ekonomik/lojistik engelleri ver.
5. Yalnız tüm kapılar geçerse yeni p60 release adayı/ZIP/SHA/manifest/PWA/MP kimliklerini tutarlı biçimde üret ve doğrula; kabul geçmediyse **96h10p58 / MP.8.9b57** kimliği bırak, eski ZIP'i oynama, yeni sürümü “yayın hazır” ilan etme. Fiziksel Android/internet/Render yapılmadan canlı kabul iddia etme.
6. P59'un doğrulanmış 100/9 teslimatını, B1/B2 insan teklif onayını ve fiziksel kargo güvenliğini koru. **P60 henüz yeni içerik fazı değildir**: ek dört nadir materyali, rastgele gezegen coğrafi buff/debuff'larını veya tarihsel odak uzmanlığı +%10 özelliğini ekleme. Bunlar ayrı sonraki görevlerdir.

### NET ÜRÜN KARARI

**P60'nın amacı borsaya daha fazla ekran eklemek değil, galaktik ekonomide kendiliğinden ve sahici çalışmasını kanıtlamaktır.** Siyasi olarak kurulabilen borsa, gerçek kargoyla gerçekleşen ticaret, gereksiz ilan ücreti harcamayan AI, doğru aylık/sabit ilanlar, bozulan enerji/savaş dengesi olmaması. Bunlardan biri eksikse sonucu dürüstçe KISMEN/BLOKE işaretle. Kesin fiziksel ticaret R1, stok koruma R2 ve insan/host onayı R3 tavizsizdir.
