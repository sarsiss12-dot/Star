# STARS — TİCARET-MENZİL-3TEN5E.0
## Gezegen Ticaret Limanı ve inşaat gemisi Ticaret İstasyonu için yalnız 3 → 5 hiperyol sıçraması

**YÜRÜTÜCÜ:** Claude Code.  
**TEK DEPO:** \`sarsiss12-dot/Star\` — STARS JS/Canvas/PWA.  
**KAPSAM:** Var olan, izinli ticaret bağlantısının **iki mevcut liman/aktarma türü** için sıçrama menzilini **3'ten 5'e** yükselt. Yeni yapı, yeni liman yetkisi, yeni ticaret algoritması/ekonomisi veya başka mekanik yok. Önce kök neden ve 3/4/5/6 negatif–pozitif test, ardından **en küçük tutarlı uygulama**. Bu görev belgesi yalnız plan; çalışma bu sohbetten değil Claude Code'dan başlatılacak.

## 0. Kanonik kök ve dal disiplini

- **Sabit ürün başlangıcı:** taslak PR **#96**, \`codex/stars-ticari-transit-ilan-gorunurluk0\`, tam HEAD **\`56a3805baad6222702774b8ae91f072d4f48978b\`**. Kullanıcının özellikle seçtiği sabit taban budur. Dal ilerlediyse yalnız farkı karşılaştır ve raporla; izinsiz başka commit'e geçme.
- PR #96'nın \`reports/codex/TICARI-TRANSIT-ILAN-GORUNURLUK0-SONUC.md\`, \`...-DEVIR.md\`, \`AGENTS.md\`, \`GPT-DEVIR.md\`, \`CLAUDE.md\`, \`CODEX-SON-RAPOR.md\` belgelerini oku. \`AGENTS.md\` öncelikli. Geçmiş K1/P60/P61 raporlarına yalnız regresyon tabanı olarak bak.
- **Görev Markdown dalı:** \`claude/stars-ticaret-menzil5-gorev\`. Bu dalda kod değiştirme, görev dosyasını koru.
- **Claude Code uygulama dalı:** \`claude/stars-ticaret-menzil5\`. Bunu **görev dalının güncel HEAD'inden** aç; ürün kodu ve test değişiklikleri yalnız uygulama dalında. Sonunda görev dalını hedefleyen **DRAFT PR** aç; PR URL'sini ve tam son HEAD'i teyit et. Kullanıcı bu sohbet sırasında uygulama başlamasını istemiyor.
- **Yasak:** \`main\` merge, rebase/force push, Render/canlı sunucu dağıtımı, ücretli servis, paket protokolü veya sürüm yükseltmesi, yayın ZIP/tag. Başlangıç kimliği **96h10p58 / MP.8.9b57**, Save8 v8, MP paket 4, protokol 1 olarak korunacak.
- **Ayrı ve çözülmemiş:** PR #94/#95 Save8 kesintisiz/kaydet-yükle eşdeğerliği ve eksik \`sys[]._reach\` değeri; P62 500/42 savaş–enerji zinciri; PR #96 Chromium panel p95 belirsizliği. Bunlara dokunma, çözülmüş sayma. Eski Save8'in **ticari rota/konvoy roundtrip** doğrulaması bu görevin içinde; **genel Save8 eşdeğerlik düzeltmesi** dışında.
- **Kesin kapsam dışı:** Haritadan liman seçimi, ambargo AI dengesi, transit izin süre/yenileme tasarımı, yeni borsa ilanı görünürlüğü/filtreleri, yeni ekonomi gelir/enerji katsayıları, filo/hareket/hız/savaş menzili, istasyon yapı maliyeti/gücü, yıldız kapısı/hiper röle, stratejik malzeme kuralları, fiziksel hediye, yeni gezegen özelliği. Başka depo/proje yok.

## 1. Oyun kurallarının anlamı: tek değişen erişilebilir sıçrama sayısı

**Hedef:** Geçerli, keşfedilmiş, savaş/ambargo/transit kurallarına uygun yıldız şeritlerinde **bir ticari ikmal etabının** menzili en fazla **5 kenar/sıçrama** olsun (eski 3 yerine).

- **3 sıçrama:** Önceki gibi çalışır.
- **4 ve 5 sıçrama:** Aynı şartlar sağlanıyorsa artık ulaşılabilir.
- **6 sıçrama:** Arada **zaten geçerli bir ticari aktarma limanı/istasyonu yoksa** ulaşılamaz. Arada geçerli ikmal düğümü varsa o düğümde sayaç sıfırlanıp bir sonraki etap için yine 5 kullanılabilir. **Bu değişiklik “bütün yol toplamda en fazla 5” anlamına gelmez.**
- **Gezegen Ticaret Limanı:** \`col.b.liman>0\`, gezegenin gerçek sahibi, mevcut \`Commerce.identifiedPort/portRight/relay\` koşulları geçerli. Eski yetkileri aynen; sadece menzil artışı.
- **İnşaat gemisiyle kurulan Ticaret İstasyonu:** \`STRUCTS.tic_ist\`, \`G.sys[s].built.tic_ist\`. **Mevcut kodda \`Commerce.relay(..., extended=true)\` istasyonu stratejik/extended rotada düğüm sayıyor; ordinary rotada kendiliğinden ikmal düğümü saymıyor.** İstasyonun bu **mevcut yetki sınırını değiştirme**. Bugün kullanılabildiği ticari rota sınıfında 3→5 uygula. Bunu tüm normal kargoların yeni ücretsiz aktarması haline getirmek ayrı özellik olup YASAK. Eğer kullanıcı hedefini bu sınırlamalarla eksiksiz gerçekleştirmek imkânsızsa kanıtla, sonuçta ayrı tasarım kararı olarak yaz, **istasyon mekanizmasını genişletme**.
- Bu iki düğümün menzili **aynı 5 sıçrama sınırını** kullanmalı; buna karşılık kaynak limanı/varış limanı olabilme ve rota sınıfları bugünkü gibi farklı kalabilir. Ticaret istasyonu \`Commerce.port()\` üzerinden gezegen Ticaret Limanı olarak kabul edilmeyecek.
- Ticaret istasyonunu **hiper röle**, **yıldız kapısı** veya askerî geçiş ruhsatı gibi kullanma. Güncel gemi hızı, kargo süresi/ETA, taşıma hacmi, yüklü enerji/yakıt, korsan riski, \`150 gün\` gibi mevcut AI/borsa kısıtları aynen. 5 sıçrama kuralı uygun rota sayısını artırabilir fakat diğer kapıları ortadan kaldırmaz.

## 2. Kodda görünen dört ayrı 3-sıçrama yolu — başlangıç incelemesi

PR #96 sabit kaynakta aşağıdakiler var; başlangıçta doğrula, yalnız gerçek etkilenen alanları değiştir:

1. **\`commerce.js\` fiziksel nakliye \`Commerce.route\`:** \`initialHops>3\`, \`row.hops>=3\`, aradaki aktarma seçenekleri \`row.hops<2\`, durum anahtarı \`id*4+hops\` ve \`(origin*G.sys.length+id)*4+hops\`. **Sadece limit değerini 5 yapıp \`*4\` bırakmak anahtar çakışması yaratır.** Altı olası sayaç (0–5) için yeni tek kaynaklı güvenli stride, \`initialHops\` doğrulaması, yol yeniden inşası, aynı hop'taki cost tie/deterministik sıra ve \`volume\` kapısı birlikte gözden geçirilsin. Yeni save alanı yok.
2. **Yoldaki gerçek konvoy \`Commerce.remainingRoute\`, \`Commerce.tick0\` ve \`Commerce.restore\`:** \`++hops>3\`, yeniden planlamadaki \`used+(moving?1:0)>3\`, \`v.hops>3\`, \`initialHops\` / \`legSource\` değerleri, mevcut istasyonda ikmal ve araya giren savaş/abluka/ambargo değişikliği. 4–5 sıçramalık konvoyu save→load edebilmek için doğrulama tavanı 5 olabilir; eski ≤3 kayıt aynen açılmalı. Rota üzerinde izinsiz geçiş, sıfırdan yeniden ücret, ikinci mal teslimi olmayacak.
3. **\`economy.js\` mevcut liman ticaret ağı \`tradeHubBfs\`, \`tradeLinks\`, \`pactValue\`:** \`cur.d>=3\`, \`hopDist(a,b,3)<=3\`, eski PERF.1 cache/BFS ve açıklamaları. **Bu ağ yalnız aynı imparatorluğun/izinli ticaret paktlı gezegen limanlarını sayıyor; istasyon bu hesapta gezegen limanı değildir.** Ağdaki ulaşılabilir liman çiftleri de 5 sıçramaya uzatılacaksa bunlar **aynı erişim kuralından** türetilmeli, enerji/gelir **formülü veya çarpanları değişmemeli**. Yeni erişilebilir bağlantıların var olan \`tradeInfo\` formülü gereği gelir değişikliği yaratabileceğini **beklenen erişim etkisi** olarak ayrı ölç; gizli ekonomi formülü değişikliği yapma.
4. **Bilgilendirme / önizleme / AI / transit:** \`Commerce.legGate/preview/corridorObstacle/knownCorridor/transitPlan/transitValid/transitAsk/boardRouteInfo\` ve \`ui.js\` içinde “üç sıçrama” metinleri; 5'e geçen gerçeği anlatmalı. \`Commerce.aiQuoteRoute/aiRouteSignature\`, yol/ikmal cache'leri, \`capacity\`, \`openEdge\`, \`portRight\` ve \`identifiedPort\` yeni yolla uyumlu kalmalı. UI ile host önizlemesi ve konvoyun gerçek hareketi 4/5 için aynı sonucu vermeli; **UI yalnız menzil yazısını değiştirmiş gibi** olmaz.

**Önemli mekanik ayrımı:** \`economy.js\` \`tradeHubs\` sadece gezegen limanlarını içeriyor. Borsa uç limanı, AI eşleşme, normal kargonun kaynak/varış limanı ve enerji üretim ağını istasyonla karıştırma. \`tic_ist\` istasyonuna eskiden sahip olmadığı erişim/üretim/liman rolünü kazandırma.

**Tek kaynak yaklaşımı:** İmkân varsa \`COMMERCE_HOP_LIMIT=5\` gibi yalnız ticari bağlamda kullanılan tek kanonik sabit veya mevcut dosyalar için güvenli bir okuma birimi seç. Tüm 3'leri arayıp **gemilerin savaş/keşif/kolonileştirme menzilini** veya teknoloji parametrelerini global değiştirme. Performans ve deterministik RNG tüketimini koru.

## 3. Zorunlu hedefli 3/4/5/6 sentetik test matrisi (önce negatif kontrol)

Kişisel save/screenshot kullanma, depoya ekleme. Test dünyalarını **sentetik** oluştur. K0 = PR #96 \`56a380...\`, K1 = Claude yeni aday. Her testte yol, \`path.length-1\` sıçrama, gerçek ikmal noktaları ve izin sahipleri açık kaydedilsin. \`3/4/5/6\` sayıları **sistem sayısı değil hiperyol kenar sayısıdır**.

| Uygun senaryo | 3 | 4 | 5 | 6 |
|---|---|---|---|---|
| İki gezegen Ticaret Limanı arası, ara ikmal yok, şartlar tam | K0/K1 PASS | K0 FAIL, K1 PASS | K0 FAIL, K1 PASS | K0/K1 FAIL |
| Extended/stratejik rota ve izinli **Ticaret İstasyonu** aktif aktarma sınıfı, arada yeni aktarma olmadan tek etap | K0/K1 PASS | K0 FAIL, K1 PASS | K0 FAIL, K1 PASS | K0/K1 FAIL |
| 6 ve üzeri toplam sıçrama, **araya doğru yerde izinli Ticaret Limanı** konmuş | Her etap ≤5 ise PASS | Aynı | Aynı | Etapları ≤5'e bölen liman varsa PASS |
| 6+ toplam sıçrama, **mevcut extended yetkisiyle izinli Ticaret İstasyonu** ikmal noktası | Mevcut sınıfta PASS | Aynı | Aynı | Etapları ≤5'e bölen istasyon varsa PASS |
| Ara düğüm **izinsiz veya bilinmeyen** | Yol açılamaz | Yol açılamaz | Yol açılamaz | Yol açılamaz |
| Ara düğüm istasyon **ordinary** taşımada daha önce aktarma sayılmıyorsa | Eski davranış | Eski davranış | Eski davranış | Yeni aktarma yetkisi YOK |

Testlerde **başlangıç ve varış limanı gerçekten kurulu**, \`G.sys[].lanes\` bitişik, iki devletin bilinen sistemleri karşılıklı uygun, geçerli ticaret paktı (gereken bağlamda), kapasite, kargo stoku ve hukuk önkoşulları sağlam olmalı. Bu önkoşullardan birinin yokluğu “5 çalışmıyor” diye sayılmasın.

### İlave negatif / geçiş testleri

- **Transit:** Üç ülkenin iki yönlü açık liman izni ve 5 yıllık/süresiz hakları geçerliyken 5 sıçrama mümkün; bir ara liman sahibinin izni reddi, 360 günlük iznin bitmesi, süresiz iznin iptali, kötü/eskimiş teklif ve mükerrer oyda rota kapanır; hak ve Etki ödeme mantığı değişmez.
- **Ambargo / savaş / sınır:** 4–5 sıçrama yolunda ara sistem veya liman sahibi ambargoya girince, savaş/abluka oluşunca, bilinmeyen sistem/liman olduğunda veya ticari transit izni olmadığı hâlde askerî \`passage\` verildiğinde ticaret kuralları eskisi gibi kapatır. Tersine ticari izin askerî filoya geçiş açamaz.
- **Kapasite / kargo:** 5 sıçrama hacim fazlası taşıyamaz; stok eksikliğinde yüklemez; 5 adımlı açık gerçek konvoy bir kez teslim makbuzu üretir, kayıp konvoy mal yaratmaz; mola/ikmal sırasında 5 sınırını aşmaz. İstasyondaki \`extended\` kargonun mevcut teknoloji/yakıt ve stratejik kaynak şartlarını koru.
- **Devam ve yeniden rota:** 4. ve 5. sıçramada konvoyu kaydet/yükle; \`v.hops=4/5\`, \`legSource\`, kısmen geçilmiş \`v.t\`, \`step\`, mevcut permit/raids. Aynı izin ve bilinen yol ile devam; izin iptali veya engel varsa aynı kuralla dur/alternatif ara. Güvenli olmayan \`v.hops=6\`/negatif/bozuk veri hâlâ reddedilmeli. Eski v8 ≤3 verisi birebir korunur. Bu testler **genel Save8 N/R ekonomik/savaş eşdeğerliği** testini geçtiğini iddia etmez.
- **Borsa/ilan:** Sabit/serbest fiyat, tek sefer/aylık; önizlemede “5 sıçrama ulaşılabilir” ise gerçek \`boardPlan\` ve son onay kapasite/ETA/izin koşulunda aynı sonuca varır. 150 günü aşan veya korsan/abluka nedeniyle tehlikeli AI tekliflerine eski kurallar uygulanır. İlan görünürlüğü/filtre/MP beyaz listesi değişmez.
- **İki yön ve çeşitli rota:** A→B 5 iken B→A izin yoksa “iki yönlü açık” sonucu üretme. Aynı mesafeli iki alternatif yol/ikmalde deterministik tie, memo key çakışması sıfır, farklı \`origin\` ve \`hops=4/5\` doğru yol bulma.
- **Ticaret ağı geliri:** \`tradeHubBfs/tradeLinks/pactValue\` 3/4/5/6 eşleşmesi; 4/5 sayesinde yeni ağ bağı oluşabilir, mevcut doygunluk/softCap ve ağ enerjisi sabit formülle hesaplanmalı. Aynı bağlantı sayısı ve izin durumu değişmiyorsa \`tradeInfo\` çıktısı birebir. Yeni geometrinin meşru ekonomik etkisini ve olası savaş/enerji riskini raporla, denge ayarı yapma.
- **Sahiplik:** İstasyon inşa gemisiyle kurulduğu \`STRUCTS.tic_ist\` sisteminde yok/kurulum kuyruğunda/tamamlandı/yıkıldı veya sahip değişti senaryoları; yalnız mevcut kullanıma uygun tamamlanmış tesis ikmal sayılır. Yeni istasyon eklemek/üretim buff'ı yazmak YOK.

## 4. Tasarım/kayıt/MP/CPU güvenlik kapıları

- **R1:** Mal yalnız fiziksel \`Commerce\` konvoyuyla teslim edilir; normal kaynak/stratejik kargo bedava anlık aktarılmaz.
- **R2:** Stok yüklemede gerçek eksilir; varış bir kez muhasebeleşir, kayıp/yeniden bağlanma teslimi tekrarlamaz. İlan ücreti eşleşmede bir kez.
- **R3:** İnsan ticaret teklifine, transit iznine, Konsey oyuna kendi onayı dışında dokunulmaz. MP host tek otorite, misafir yalnız yetkili emir ve kendi görünür verisi; gizli liman, bilinmeyen sistem, diğer tarafın stok/teklifleri sızmaz.
- Save8 **v8 aynı**, MP paket **4**, protokol **1**, \`RELEASE-MANIFEST.json\` yalnız gerçekten değişen runtime dosyalarının hash doğrulaması gerekliyse güncellenebilir; **ZIP/sürüm kimliği/protokol yükseltme YOK**. Eski 3 sıçramalı kayıt ve P62/PR #96 5 yıl/süresiz transit durumu korunmalı.
- \`AGENTS.md\` gereği **RNG sırası ve Save8 bayt eşdeğerliği**: yeni menzil **tetiklenmediği** eşdeğer kontrol dünyalarında (ve 3 sıçrama altı aynı bağlantılarda) K0/K1 ay ay aynı Save8/RNG; 4–5 yeni bağlantı tetiklenirse ilk ayrışma hangi ay/sistemde neden oluştuğunu kanıtla. 5 sıçramaya geçişi “tüm tohumlarda Save8 baytları aynen kalacak” diye imkânsız hedefe çevirmeyin. Bir dünyada yeni ticari bağlantı kurulması **kasıtlı** ekonomik fark; normal kuralların dışındaki fark REGRESYON.
- Eski \`tradeHubBfs\` memo geçerliliği, Ticaret Limanı inşa/devir/ambargo durumu, 500 sistem/16 AI her ay; **yeni menzilin BFS/rota çalışma maliyetini** 100/9 ve 500/16 için ABBA+A/A ölç. Veri önbelleğinde route key 5'e kadar çakışmamalı, performans için silinen güvenlik denetimleri olmasın. Hedef yeni CPU p95 ≤+%5 (ölçüm gürültüsü ve eski PR #96 panel oynaklığı ayrı). Etki belirsizse **KISMEN**, sessiz optimizasyon/refaktör yok.
- En az \`tests/ticari_transit_ilan0_test.js\`, \`tests/ticaret_son_eksikler0_test.js\` (adı gerçekten var mı doğrula), \`tests/p59_borsa_ilan_test.js\`, \`tests/p60_borsa_dogal_test.js\`, ticaret/Save8/MP/konsey testleri, hedefli yeni 3/4/5/6 paketi. Gerçek Chromium SP 800×360, 844×390, 915×412 + MP host/2 misafir (TI, TZ, TB, TR, BI, TA ve uygun route/board senaryosu) + PWA yeniden katılma; testleri sırayla yürüt. Failing eski testler varsa adaptörlü/adaptörsüz ayrı ele al. Tam \`tests/run-all.js\` ve \`verify-release.py\` raporla; başarısızlığı gizleme veya test beklentisini gevşetme.
- PR #96 ham Node **271 paket / 6.993 PASS / 47 FAIL / 13 NOT RUN**; ek bir duvar zamanı eşik FAIL'i K0 ve aday doğrudan tekrarda çıkmamıştı. Yeni adayın **aynı ortamda** paket farkını raporla; yeni hata varsa BLOKE. Fiziksel Android, gerçek internet, canlı Render yapılmadıysa NOT RUN.
- **Bilinen genel Save8 devam engeli** PR #95'te (eksik \`sys._reach\`, enerji/Etki devam farklılığı) ve 500/42 savaş zinciri bu görevde **değişmeyecek**. Yeni 5 sıçramalı kargo için **kayıt içi roundtrip** geçmesi o büyük engeli kaldırmaz.

## 5. Kabul matrisi ve durma koşulları

**A / MENZİL:** Sadece uygun ticari yapılarla 3/4/5/6 sıçrama; 3 başarılı, 4/5 yeni başarılı, 6 ara ikmal yoksa başarısız. Arada mevcut geçerli aktarma varsa toplam 6+ yol etaba ayrılır. Ordinary/extended yetkileri korunur.

**B / GÜVENLİK:** Transit hakları (360 gün/1800 gün/süresiz ve iptal), askerî \`passage\` ayrımı, bilinmeyen liman, ambargo/savaş/abluka/korsan, konvoy kapasitesi ve AI son onay kapıları mevcut sonuçlarını korur.

**C / SAVE8/MP:** 4/5 hop konvoyu ve eski ≤3 hop kaydı v8 içinde geçerli; bozuk 6 reddedilir; RNG/no-trigger equivalence, kargo tek makbuz, host+misafir gözlemleri ve gizlilik temiz. Save8 genel eşdeğerliği KISMEN ayrı kalır.

**D / EKONOMİ:** Ticaret ağı erişimi 3→5; gelir/doygunluk/formüller aynı, yeni erişim yüzünden ortaya çıkan enerji değişimi sayısal açık; savaş dengesi formülüne dokunma.

**E / TEST/CPU:** Hedefli 3/4/5/6 matrisi, SP/MP/Chromium, tam Node, Save8 durumları, CPU karşılaştırmaları kanıtlı; yeni FAIL sıfır. +%5 belirsizse KISMEN.

**F / KAPSAM:** Sadece menzil; yeni istasyon fonksiyonu, liman seçim UI'sı, ambargo dengesi, Save8 v8 alan ekleme, savaş, sürüm, merge, Render/ücretli işlem yapılmadı.

**DUR:** İstasyonun 5 sıçrama için kullanılabilmesi mevcut \`extended\` dışındaki oyun rolünü değiştirmeyi gerektiriyorsa **ayrı karar** olarak Türkçe raporla, bu yetkiyi ekleme. Kayıt biçimi değişimi, yeni AI ticaret/savaş algoritması, ekonomik formül veya genel Save8 onarımı gerekirse dur/raporla; kendiliğinden genişletme.

## 6. GitHub teslimi

1. **Uygulama dalı:** \`claude/stars-ticaret-menzil5\` — görev dalından açılmış ve sadece gerekli ticaret ağı/Commerce limitleri, testler, gerekli UI metni, raporlar değiştirilmiş olsun. Türkçe commit.
2. \`reports/codex/TICARET-MENZIL-3TEN5E0-SONUC.md\`: başlangıç ve son tam SHA, dört sınır (3,4,5,6) + iki yapı türü karşılaştırması, istasyonun mevcut extended rolünün durumu, ekonomik değişim, farkın ilk ayı, cache/state key doğruluğu, 4/5 konvoy restore, transit/ambargo/MP, Node/Chromium/PWA, CPU A/A/ABBA, KAPI A–F, PASS/FAIL/NOT RUN, açık genel Save8 engeli.
3. \`reports/codex/TICARET-MENZIL-3TEN5E0-DEVIR.md\` ve ham kanıtlar \`reports/codex/evidence/ticaret-menzil-3ten5e0/\`; \`CODEX-SON-RAPOR.md\` rapor bağlantısını güncelle. \`AGENTS.md\` Türkçe rapor kuralını uygula.
4. **DRAFT PR** hedefi görev dalı \`claude/stars-ticaret-menzil5-gorev\`; URL, tam HEAD ve değiştirilmiş dosya kümesi. PR oluşturulamazsa açıkça söyle.
5. \`main\` merge, Render, ücretli servis, ürün sürüm yükseltme, yeni yayın ZIP/etiket kesinlikle **YOK**. Genel P62 K1 Save8 onarımı yapılmadığı için oyun topluca “yayına hazır” diye sunulmasın.

**KULLANICI HEDEFİ:** Ticaretin **mevcut** gezegen limanları ve inşaat gemisi istasyonları için hukuka uygun ikmal başına menzilini **3 değil 5 hiperyol sıçraması** yapmak; diğer oyunun kararlarını olduğu gibi korumak.