# STARS — AI-AMBARGO-DENGE.0
## Gerekçeli ambargo + akılcı misilleme + kriz döngüsünün kırılması + ticaretin yasal ve ekonomik toparlanması

**YÜRÜTÜCÜ:** Claude Code, **High**. **REPO:** Yalnız \`sarsiss12-dot/Star\`. **TARİH:** 8 Aralık 2026.
**ÜRÜN HEDEFİ:** Ticaret, kaynak/enerji erişimi, filo besleme ve diplomatik risk oyun stratejisinde anlamlı kalsın. AI rastgele ve ekonomik açıdan anlamsız ambargo/re-ambargo ile ticaret ağını kilitlemesin; gerçekten güveni çökerten, savaş açan, yaptırımı hak eden devletlere karşı ambargo uygulanabilsin. Misillemeler rasyonel olsun. Kriz kaynaklı ambargo kaldırmalarında 30 gün sonra yeniden yazılma çarkı ve ilişki/anı cezası birikmesi düzelsin. Yaptırımlar kalkınca liman erişimi/pakt/konvoyların nasıl geri döneceği dürüst ve deterministik olsun.

> **Kullanıcı şimdi fiziksel test yapamıyor.** Yerel Node/Chromium ve host+2 misafir otomasyonuyla olabildiğince kanıt üret. Kullanıcıdan elle test, kayıt veya ekran görüntüsü isteme. Aşağıdaki kapsamı dar ama dolu tut; rastgele başka sistemlere bulaşma.

## 0. Sabit ürün tabanı, GitHub ve korumalar

- **ÜRÜN BAŞLANGIÇ SHA:** PR **#103** \`a654a61057805121229cbf5eb9f51a8cfbea0a17\`, ürün dalı \`claude/stars-liman-harita-secim0\`. PR #103; PR #102 bilim paneli, #101 MP dönüş, #100 Süresiz İlan, #99 Borsa, #97 5 sıçrama, #96 transit ve #90–#93 pazar/konvoy gelişmelerini içeren en güncel oynanabilir kod. \`main\` veya eski PR #98 HEAD'inden üretim kodu açmak YANLIŞ. Bu görevde PR #98 **yalnız araştırma kanıtıdır**.
- **Görev dalı:** \`claude/stars-ai-ambargo-denge0-gorev\`; sadece bu belgeyi taşır. **Uygulama dalı:** \`claude/stars-ai-ambargo-denge0\`, görev dalının güncel HEAD'inden AYRI açılmalı; sonucun taslak PR'ı görev dalını hedeflemeli. Kod üzerinde çalışırken taban PR #103'ün ürün SHA'sı değiştirilmeyecek. \`main\` merge/rebase/force push, Render, canlı internet sunucusu, ZIP/tag/yayın/sürüm artırımı, ücretli işlem YASAK.
- Önce \`AGENTS.md\`, \`GPT-DEVIR.md\`, \`CLAUDE.md\`, \`CODEX-SON-RAPOR.md\`, PR **#98** \`reports/codex/AI-OTOMATIK-AMBARGO-OLCUM0-SONUC.md\` ve \`...-DEVIR.md\` ile \`research/ai-otomatik-ambargo-olcum0/\` araçlarını; PR #103 liman seçimi/MP konvoy sonuç-devir belgelerini oku. Her bir belgeyi gerçekten aç, tarih/HEAD/komutları doğrula. Bilgi eksikse oyundan doğrula.
- **Sürüm kimliği:** \`96h10p58 / MP.8.9b57\`, Save8 \`v8\`, MP paket \`4\`, protokol \`1\` değişmeyecek. Yeni ağ mesajı, gizli ayna alanı, yeni kaydetme formatı, kalıcı oyun mekaniği alanı gerektiren çözüm için öncelikle mevcut güvenli veri yapısını/kuralları kullan. v8'in mevcut esnek alanları ile gerçekten güvenli çözülebiliyorsa kabul, ama bunu kanıtla; yeni şema/migrasyon gerekecekse \`KISMEN/BLOKE\` deyip raporla; sessizce format yükseltme.
- **Mutlak kapsam dışı:** Borsa \`boardOnceCap\` misafirin yanlış rota önizlemesi, genel Save8 P62 global eşdeğerlik tamiri, federasyon dengesini baştan kurma, evren ideoloji üretimi, yıldız kapıları, nadir maden tesisi, başka UI, dünya tam mimarisi, multiplayer chat. PR #103 liman seçimi, hediyeler, açık \`source/target\` kargosu; PR #99/100 İlanlar; PR #96 izin süresi; PR #97 5 sıçrama; PR #102 Bilim; PR #101 MP dönüş regression korunacak.
- Geliştirme ve sonuç raporu TÜRKÇE. Her düzeltme önce K0 referansında gerçek testle ölçülecek. Test beklentisini gevşetme, timeout uzatarak PASS üretme, ürün hatasını sadece testte saklama YASAK. \`PASS / FAIL / NOT RUN\` ayrımı.

## 1. Önce PR #98 bulgularını güncel PR #103 üzerinde yeniden doğrula

PR #98 **PR #97, 5 sıçrama K1** kodunu \`PR #96, 3 sıçrama K0\` ile karşılaştırdı ama ambargo kuralları değişmedi; sonrası ticaret ve UI PR'ları geldi. Burada yeni K0 **PR #103**. İki sürüm farklı dünyaya ayrılınca geçmişteki mutlak oranları bugüne taşıma. Aşağıdaki bulgular referans; aynı seed ve güncel kodda ölçmeden yeni oran uydurma.

**Raporun doğrudan bulguları:**
1. Kriz dışı ilk AI ambargosu, uygun AI-çift-ayı başına yaklaşık **‰4,7–6,3**; ay 167–184 civarı 500/16 Hiçlik Sürüsü krizi sonrasında oran **‰18–25**. Şişmenin **%70–76**'sı \`CRISIS_LIFT\` ile kaldırılıp **tam 30 oyun günü sonra** aynı çiftte yeniden açılan ambargolar.
2. \`embargoTick\` her uygun ilk kararda AI hedeften **%100 misilleme** alıyor; misillemecilerin **%51–81**'i kendi güven eşiğinin üstünde; **medyan ömür 30 gün**, kimisi aynı AI döngüsünde **0 gün** sonra kalkıyor ama \`remember('yaptirim')\` + ilişki −12 uygulanıyor.
3. 1.953 ilk kararın yalnız **14**'ü gerçekten çalışan ticaret hattına denk geldi. Ağ/lüks kaybını tümüyle ambargoya atfetmek hatalı; eşlenmiş müdahale deneyi gerekir.
4. \`setEmbargo\` → \`breakPact\` iki yönlü ticaret paktını koparır; \`portTransit\` kaydı SİLİNMEZ, fakat \`portRight\` engel varken 0, iki yönde bayrak temizlenince iznin süresi geçmediyse tekrar kullanılabilir. Pakt **kendiliğinden dönmez**; \`Commerce.aiOpportunityTick\` tüm kapanmamış sözleşmede \`trade-existing\` deyip pakt müzakeresine hiç ulaşmadan geçiyor. İnsan oyuncunun onayı otomatik aşılmayacak.
5. \`Ambargo Kaçakçılığı\` (\`smuggling\`) \`tradeBlocked\`'ı istisnaen false yapabiliyor, ama \`portRight\` yine ayrı kural ve sahte transit erişimi doğurmuyor. Konsey \`pariah\` ve \`ticAmbargo\` ayrı yaptırımlar; aynı gösterme.
6. Raporun kısa causal zinciri: \`monthTick→diploTick→embargoTick→crisisDiplomacyTick\`; \`embargoThreshold\` temel −40, Tüccar −60, İzolasyonist −30, Militarist −35; kaldırma eşiği \`eşik+18\`; \`setEmbargo\` mevcut güven, pakt ve haber etkilerini doğurur.

**Güncel PR #103 kodunda doğrulanmış yol isimleri:** \`diplomacy.js\`: \`embargoThreshold\`, \`protectedDiplomaticPair\`, \`embargoOn\`, \`tradeBlocked\`, \`setEmbargo\`, \`embargoTick\`, \`crisisDiplomacyTick\`; \`ai.js\`: 6a pakt müzakeresi; \`commerce.js\`: \`Commerce.aiOpportunityTick\`, \`Commerce.pairGate\`, \`portRight\`, \`freightPlan\`; \`economy.js\`: \`tradeLinks\`, lüks ve gerçek ekonomik sürtünme. Kaynak satırlarını güncel koddaki tam sayılarla raporla.

**NEGATİF KONTROL K0:** PR #103'ü temiz sabit arşiv olarak aç; PR #98 observer \`gozlem.js\` (gerekirse okuma-yalnız uyarlaması) ile aylık ilk karar, misilleme, 0 gün kaldırma, kriz kaldırma→tekrar, pact break/recovery, kapalı/açık konvoy, oyuncu ilişkisi, gizli bilgi ve Save8/RNG SHA ölç. En az 100 sistem/9 AI × tohum 11/23/42 ve 500/16 × tohum 42/123/404; 100 için 120 ay, 500 için krize dek ve sonrasını gören **≥240 ay**; CPU zorlayıcıysa önce tek 500 seed, geri kalanı hedefli NOT RUN, hiç sayı uydurma. Gerçek kritik olayı yakalayamadığında sentetik iki devletli eşlenmiş senaryo da ayrı kullan.

## 2. Görev A — İlk AI ambargosu gerçekten stratejik karar olsun

- **Mevcut güvensiz davranış:** düşük güven tek başına (savaş/parya/kaçakçılık altında da) açılış kararı doğuruyor. Yapay “ticaret varsa asla ambargo yok” tasarlama; asıl yaptırım ticaret bağını kasten kesmek olabilir.
- Tutarlı, açıklanabilir karar modeli: ağır güven çöküşü/ihanet, savaş tehdidi, yaptırım/karşı blok, ilişki, barış ve mevcut ekonomik fayda ayrımı. **Çok ciddi saldırganlık/ihanette ambargo imkânı kalsın.** Orta/tek seferlik düşük güven için aktif ticaret, pakt, konvoy, önemli ithalat, lüks ve stratejik ihtiyaç caydırıcı olabilir; değişiklik canlı kurallardan ölçülmeli. Aksi halde ambargo anlamsızlaşır.
- Persona ayrımı: Tüccar daha geç, İzolasyonist daha erken, Militarist tehditte daha hızlı; tek sayıya indirgeme. Her AI kararında **neden** ve ölçülen ticaret riski kategorisi salt-okunur tanı akışında izlenebilsin; oyuncuya yabancı gizli stok/tech ifşa etme.
- Zaten savaşla/konsey paryasıyla kapalı ticarette durduk yere ikinci gönüllü ambargo yüzünden yeni gereksiz pakt kırma, anı ve ilişki cezası oluşturma. Kanonik \`protectedDiplomaticPair\` (ittifak/federasyon/vassal bağ) geçilemez. İnsan oyuncuya AI gönüllü ambargo koyabilir, fakat **insanın yerine misilleme/iptal/pakt onayı** yapamaz. Oyuncunun kendi manuel ambargosuna dokunma.
- Rastgele yeni \`rnd()\` çağrısı oluşturma; deterministik bir eşik/karar tercihi veya eski RNG çağrılarını yalnız kendi eski koşullarında tüket; **tetiklenmeyen** dünyada ay ay RNG/Save8 birebir. Eğer tasarım random gerektirirse tüketim farkını ilk tetik gününden itibaren ayır; nedenini yaz.
- AI diplomasi ve ekonomi hareketliliği **daha düşük değil, daha anlamlı** olmalı. “Bütün AI ambargolarını kapat” hileli PASS'tir.

## 3. Görev B — Misilleme: otomatik yüzde yüz değil, kendi kararını versin

- Şu an \`embargoTick\` bir ambargoya cevap olarak müttefik olmayan hedef AI'ya, **kendi güvenini bile sormadan**, anında \`setEmbargo\` uygulatıyor. Bunun yerine hedefin **kendi persona, trust, somut ticari zarar, ilişki ve stratejik gerekçeyi** değerlendirmesini iste. Önerilen karar: severe düşmanlık veya gerçek ekonomik/siyasi karşı baskı varsa misilleme; yüksek güvenli ve tarafına zarar verecek durumda **misilleme yok / diplomatik tepki**. Mutlak threshold/katsayıyı test bulgularıyla seç, uydurma sihirli yüzdeyi rapora gerekçesiz yazma.
- **0 gün misilleme + unutulmayan −12 ilişki** çelişkisini bitir: aynı turda otomatik uygulayıp geri almak yerine tutarlı kararı ÖNCEDEN ver; yapılmış haklı misillemenin en az mevcut tur sonunda tutarlı varlığı veya başka doğru davranışı ölç. Tekrarlanan karşılıklı misilleme \`remember('yaptirim')\` cezasını sınırsız farm'lamamalı.
- Çift yön ilişki, siyasi pakt, transit ve haber kaydında gerçek yeni kararın etkisi kalsın; oyuncu tarafın haberi yalnız yetkili bilgi kapsamında. “Retaliation” ölçümü \`AI_INITIAL\` ve \`INDEPENDENT_SECOND\` karışmasın.
- **Kabul:** Kontrol altındaki yüksek güvenli hedeften artık yüzde yüz misilleme yok; ağır saldırıya maruz zayıf güvenli hedefte misilleme hâlâ var. İki örnekte de ticaret/ilişki ve \`G.day\` doğru; mekanik \`setEmbargo\` tek kez.

## 4. Görev C — Hiçlik Sürüsü kriz kaldırma döngüsünü kökten kır

- Mevcut sıra: aylık \`embargoTick\` → \`crisisDiplomacyTick\` yüzdeye bağlı rastgele \`CRISIS_LIFT\`. Sonraki ay \`embargoTick\` aynı t≤eşik görür ve yeniden koyar → iki tarafın \`yaptirim\` anıları / \`rel\` tekrar tekrar bozulur.
- Kriz nedeniyle kaldırılan **gönüllü AI** ambargosu için güvenli **yeniden kurmama penceresi / kriz boyunca askıya alma** uygula. Beklenen ölçüm: ilk kaldırmadan 30 gün sonra **aynı sebeple yeni ambargo yok**; kriz/kalıcı olgun düşmanlık/gerçek yeni ihanet gerekliyse karar politikasını **açık bir istisna** ile tanımla, sonsuz dokunulmazlık yaratma. Tek yönün kaldırılması tüm çiftin kalkması demek değildir; karşı yön aktifse \`tradeBlocked\` doğru kalır.
- Sırf eski güven eşiği nedeniyle yapılan aynı döngüye yeni \`yaptirim\` anısı + ilişki −12 yeniden yığılmasın. Kriz sırasında güvenin yumuşaması ve kriz sonrası gerçek yeniden değerlendirme çalışsın. Kriz tamamen bittiğinde hiçbir devlet kalıcı olarak ücretsiz dokunulmaz olmasın.
- **SAVE8 ve deterministik zaman:** cool-down durumunu UI modülünde yalnız volatile tutmak YASAK (kayıt→yüklemede sonsuz/erken tekrar). Tercihen mevcut oyun içi, Save8 tarafından zaten taşınan **kanıtlı** AI ilişki/anı veya \`aiTalk\` son-gün / neden yapısını kullan; kaynakta save/load doğrulaması yap. Var olmayan Save8 alanına yeni kayıt protokolü ekleme; gerekirse açıkça KISMEN raporla. Kayıt sırasında yeni özelleşmiş alan eklenmesi gerekiyorsa bunun eski Save8 v8 için migrasyon/eşdeğerlik bedelini ölç ve onaysız format değişikliği yapma.
- Kriz kaldırmasını “yapay ambargo hiç yok” yaparak geçme; ambargo gerçekten açılabilmeli, kriz çözülme kararı **kalıcı etkisi** olacak kadar uygulanmalı.
- **Kabul:** K0 aynı çiftte 30 gün içinde 2+ re-ambargo yapıyorsa adayda gereksiz re-ambargo 0; 180/360 gün sonrası, kriz bitimi ve yeni ciddi olay için mantıklı izinli yeniden ambargo. En az 500/16 doğal kriz ve kontrollü tek çift kaydet→yükle testleri.

## 5. Görev D — Ambargo kaldırılınca ticaretin toparlanması (izin ≠ pakt ≠ teslimat)

- Ticari liman transit izni **kayıttan silinmez**; iki yönlü ambargo kalkınca geçerli 5 yıllık veya Süresiz izin \`Commerce.portRight\` ile geri kullanılabilir olmalı. Süresi dolmuş izin otomatik uzatılamaz. Savaş ve konsey paryası ayrı kalır. Mevcut \`PORT_TRANSIT_DAYS/RENEW/PERMANENT\` korunacak.
- İki yönün ambargosu kalkınca **ticaret paktı otomatik sihirli geri gelmez**; müzakere gereken ayrı bir anlaşma. AI–AI ile uygun koşullarda meşru yeniden pakt müzakeresi doğabilsin, fakat **mevcut bloke sözleşme** yüzünden \`Commerce.aiOpportunityTick\`'in \`trade-existing\` geçişi bunu sonsuza kadar engellemesin. Sadece uygun iki taraflı ilişki / taze karar ve normal \`dealQuote → executeDeal\` yolundan geçerek, yeniden Etki/ücret ve rıza kurallarıyla yap. İnsan–AI için oyuncu onayı zorunlu; insan yerine AI kabul YASAK.
- Bir anlaşma \`blocked\` ise ambargo temizlendiğinde otomatik **hemen teslim** iddiası kurma: yürürlükteki pakt/liman/rota, 10 gün denetim, stok, gemi hazırlığı, kayıp/saldırı, 180 gün bekleme ve vadesi ayrı. Pakt kurulursa canlı sözleşmenin yeniden \`active\` olması mevcut Commerce kurallarına göre; kayıp kargo kaynak çoğaltmasın.
- \`Ambargo Kaçakçılığı\` ticaret blokajını istisnaen kaldırsa da \`portRight\`'ı mantıksızca açma veya tüm transit izinlerini bedava verme. Konsey yaptırımları (\`pariah\`, \`ticAmbargo\`), savaş, elle oyuncu ambargosu, ittifak/federasyon bağlı çiftleri aynı tipe indirgeme.
- **Enerjinin stratejik rolü:** önemli. AI dengesindeki yeni gevşeme enerji ithalatını sonsuz ve bedelsiz güvenceye çevirmesin. Gerçek teslimat/kargo/filo hareket maliyeti aynı; ticaret hiç kesilmeyince askeri fetih özgürlüğü artıyor mu ölç. K0/aday enerji kıtlığı, arz yönü, filo gönderme kapasitesi ve AI saldırı aşırılığı karşılaştır; başka ekonomi kuralı değiştirme.
- **Kabul:** izin/pakt/teslim üç ayrı ölçüm; önce iki yön temizlenir, kalan izin erişilebilir olabilir, pakt yalnız yeni meşru anlaşmayla, sevkiyat normal zamanında. Bloke sözleşmeden otomatik insan paktı doğmaz.

## 6. Görev E — Oyuncu arayüzü, haberler ve görünür geri bildirim (küçük UX)

- Yalnız **kanıtlı** mevcut diplomasi/ekonomi panelinde AI ambargosunun “niçin” ve “şimdi neye engel” olduğunu doğru etiketle. Gizli \`trustOf\` sayısı, AI'nin stokları/teknolojisi, bilinmeyen ticaret limanı veya gizli kriz durumu gösterme. “Ambargo kaldırıldı, her şey açıldı” yanlış: ters ambargo, Konsey, savaş, pakt yokluğu, transit eksikliği ayrı neden.
- Oyuncunun yabancı devletten ambargo/ambargo kaldırma haberi gerçekten oyuncuyla ilgiliyse yetkili Haberler'e düşsün; aynı çiftte aynı 30 gün spam döngüsü olmasın. Bunun için bütün Haberler mimarisini yeniden yazma.
- AI vs insan yaptırımı da otomatik değerlendirilebilir, ama insan oyuncunun ambargosu onun adına kalkamaz; haberden doğrudan gizli ekonomik ayrıntı çıkmasın. Gereksiz tooltip/ikon yeniden tasarım işi açma.
- Yeni UI varsa Android yatay 800×360, 844×390, 915×412 dokunmatik emülasyon, hem önceki Borsa/liman seçimi/sohbet olmayan durumlar ve hem host+2 misafir görünürlük regressions.

## 7. Test planı — önce negatif kontrol sonra aday, aynı seed, gerçek motor

### KAPI A: Kontrollü çift ve korunmuş kurallar
- **A1** Tüccar / İzolasyonist / Militarist / normal AI; güven \`−20,−35,−40,−60,−90\`, ortak pakt, açık/kapanmış gerçek kontrat, yok/var enerji ithalatı, ithalat açığı, güçlü gerçek ihanet, üçüncü taraf yaptırımı. İlk ambargo karar/ret tablosu. Bütün AI'nın tek tip olması FAIL.
- **A2** İttifak, ortak federasyon, süzeren/vasal, tam savaş, Konsey parya, Kaçakçılık, misilleme zaten var, AI/insan yönleri. İnsan \`setEmbargo\` manuel akışı değişmesin; AI'nin insan adına karar vermesi 0.
- **A3** Kendi ekonomik zararını gören Tüccar normal güvensizlikte ambargo etmeyebilir, ama ağır ihanette ambargo edebilir. Karara göre gerçek \`tradeBlocked\`, pakt ve varsa konvoy etkileri doğru.
- **A4** Aynı çift için kısa sürede yinelenen yaptırım/relationship puanı farm'lama 0; BIND/NORMALIZE temizlik mevcut siyasi bağları bozamaz.

### KAPI B: Misilleme ve zaman
- **B1** Güveni yüksek hedef: otomatik misilleme yok. Güveni çok düşük / ağır zarar almış hedef: misilleme var. Aynı \`embargoTick\` içinde 0 gün misilleme yaratıp kaldırma yan etkisi yok; AI id sırası ve ikinci bağımsız başlatıcı kararı ayrı.
- **B2** Kontrol dünyasında \`crisisDiplomacyTick\` eski ambargoyu kaldır, sonraki 30/60/90/180/360 günde durumu ölç; gereksiz re-ambargo ve tekrar \`yaptirim\` yok. Gerçek yeni ihanet ve kriz sonu için sistem kilitlenmesin.
- **B3** Aynı çiftte \`Save8\` tam kapat → yeniden yükle → 30 gün ilerle ve hiç kesintisizle sonuç karşılaştır. Karar eşiği/hysteresis anlamlı; Save8 biçimi aynı.
- **B4** Kriz aktifken iki yön, sadece tek yön, kriz bitimi, kriz dışı kaldırma, manual insan kaldırması farklı. Savaş veya parya süresinde yapay serbest ticaret yok.

### KAPI C: Ticaret / ekonomi / diplomasi end-to-end
- **C1** 100/9 doğal tekli konvoy, 500/16 doğal kampanya, doğrudan ve 5 sıçrama aktarmalı liman. AI–AI, AI–insan, human–AI (rıza); 5 yıl/Süresiz transit ve süresi dolan izin.
- **C2** İki yön ambargo→ kaldırılınca izin erişimi doğru, pakt yoksa normal blok devam; AI–AI pakt teklifinin normal rıza/Etki yolu, eski blocked kontratta meşru yeniden başlatma; insan için onay/ret.
- **C3** Pakt döndükten sonra kaynak/enerji kargosu: yükleme stok kesimi bir kez; hareket/yağma/kayıp/teslim bir kez; Etki çift kesilmez; saldırı/yol engeli gerçektir. Hediye ilişkisi yalnız varışta; açık liman \`{t:'cargo',source,target}\` ve \`freight\` sözleşmeleri bozulmasın.
- **C4** AI ekonomik kararları sadece sınırları sonsuz kapatmamalı; aktif ticaret ağı, 90 günlük teslim, lüks/enerji bağı, savaş ve filo hareketi karşılaştırması. Nedensel katkı için aynı Save8'de ambargo müdahalesi açık/kapalı kontrolü kullan; A/B'nin ayrışma sonrası doğrudan farkını kesin nedene bağlama.
- **C5** Kaçakçılıkta pakt varsa ama \`portRight=0\`, savaş/konsey/abluka altında izinsiz konvoy yok; Borsa ilanı ve transit çalışma zamanı deterministik.

### KAPI D: Doğal uzun kampanya ve gerçekten daha iyi AI
- 100/9 tohum **11,23,42,123,404**, 0–120 ay; 500/16 aynı tohumlar, 0–240 ay (kriz sonrası izleme). Önce kritik 100/9 ×2, 500/16 ×1; bütçe varsa tam 5+5. Kontrol kökü PR #103 (aynı seed ve ortam) vs aday. Her koşuda \`AI_INITIAL\`, \`RETALIATION\`, \`INDEPENDENT_SECOND\`, \`CRISIS_LIFT\`, \`AI_LIFT\`, \`BIND\`, \`NORMALIZE\`, savaş, parya, \`tradeBlocked\`, pakt, geçerli izin, ilk yeniden teslim, son gelir/filo/enerji/kaynak/saldırı/federasyon dengeyi topla.
- **Gerçek metrikleri** PR #98 benzeri payda (uygun AI-çift-ay) ve koşul-kaynak kategorisiyle ver. Mevcut mutlak ambargo sayısını sadece düşürmek PASS sayılmaz: kriz sonrası 30 gün döngüsü azalmalı, gereksiz %100 misilleme düşmeli, haklı ağır düşmanlık ambargoları korunmalı, canlanan gerçek ticaret/sevkiyat sayısı ve ekonomik hasar dağılımı gözlenmeli. Etki/oyun dengesinde istenmeyen aşırı avantaj varsa yakala.
- **Gözlemci ↔ çıplak** ve gözlemci tekrarları için **ay ay Save8+RNG** eşdeğer; gözlemci salt-okunur; \`personaOf\` ve \`pariahMap\` önbellek yazdığı için PR #98 \`gozlem.js\` yan etkisiz kopyalarını kullan, \`Math.random\` ekleme.
- **Kısmi olmayan Save8 eşdeğerliği**: yeni ambargo kuralının **hiç tetiklenmediği** seed/aylarda kontrol/aday ay ay birebir RNG ve Save8; gerçekten karar değiştiyse ilk farklı ayı olayla belgele, ay ay byte eşitliği zorunlu DEĞİL. Kaydet→yükle aynı aday sürümünde kesintisiz sürüşle sonuç ve RNG eşdeğer olsun. Bu hedefli Save8 geçmesi genel P62 global Save8 sorununun düzeldiği anlamına GELMEZ.

### KAPI E: Node, Chromium, MP regresyonu, güvenlik
- \`STARS_TEST_WORKERS=3 node tests/run-all.js\` tam koşu, K0 ↔ aday eski FAIL paketleri. PR #103 başlangıç referansı **277 paket / 7058 PASS / 49 mevcut FAIL / 15 NOT RUN**; önce kendi K0'ında yeniden ölç, çünkü Git geçmişi/sığ klon yüzünden eski 5 FAIL düşmüş olabilir. Yeni FAIL sıfır; “aynı sayıda FAIL” ifadesi ayrıntısız yeterli değildir.
- Hedefli \`embargo* / diplomacy / ai / trade / convoy / gift / transit / federation / war / council / Save8 / market / RNG\` testleri; gerekenlerde yeni \`tests/ai_ambargo_denge0_test.js\`, \`tests/ai_ambargo_denge0_equivalence_test.js\`. Test başlangıç/bitiriş SHA'sı + kanıt.
- Chromium tarayıcı koşularını **sırayla**: 3 yatay SP, AI ilişki/haber/diplomasi, MP host + B + C: 100/9 ve 500/16. MP'de oyuncunun kendi kararından bağımsız ambargo durumunun host'tan misafir aynasına doğru yansıması, B'nin kişisel haberinin C'ye sızmaması, farklı bağlanma/kopup dönme/Save8→yeni oda ve ilk ticaret emrinin çift çalışmaması. \`tests/browser-mp8.cjs\` \`LH,DA,DB,N,R,J,BS,BI,BZ,TI,CB,BP,I\` (mevcut olanları çalıştır); \`browser-liman-harita-secim0-sp.cjs\`, \`browser-borsa-sade-panel0-sp.cjs\`, \`browser-borsa-ilan-suresiz0-sp.cjs\` ve PWA gibi hedefli eski regresyonlar. Rastgele yeni MP protokolü ekleme.
- Kötü niyetli MP misafir: tek başına \`embargoTick/setEmbargo\` yürütemez, manipüle edilmiş \`target\` veya illegal izin/konvoy/teklif paketleri host'ta reddedilir; host rejoin/resume sonrası sadece otoriter karar. Sızıntı ve 2x stok kesimi 0.
- PR #103 raporundaki eski SP U1/U5/V6/V8 FAIL'leri ve \`boardOnceCap\` yanlış rota önizlemesini **bu görevin regresyon sınırı** olarak izle, ambargo görevinin bu hataları düzelttiğini iddia etme.

### KAPI F: CPU ve yayın güvenliği
- \`100 sistem / 9 AI\`, \`500 / 16\`, varsa büyük 500/42; ay 60 ve kriz sonrası 180/240, p50/p95 \`embargoTick\`, \`diploTick\`, \`Commerce.aiOpportunityTick\`, aylık simülasyon, Chromium frame. \`ABBA\` ve \`A/A\` eşli ölçüm; p95 **+%5 içinde** hedef. Sapma varsa ölçüm gürültüsünü ayır, \`KISMEN\`; timeout ya da kararı gevşetme.
- AI ambargo analizi her yön için tüm \`tradeLinks\`, \`route\` ve \`freightPlan\` gibi pahalı graf aramalarına girmemeli; mümkünse gerçek teslim defterinin sınırlı son dönem özeti ve mevcut güven/profil parametreleri, hesaplama **bir çift için bir aylık karar**; toplam CPU/yükü raporla. Değişiklik olmayan oyunda yeni sürekli ağır \`Math.*\` veya harita sorgusu yok.
- Sürüm \`96h10p58 / MP.8.9b57\`, Save8 v8, MP paket 4, protokol 1 ve \`tools/verify-release.py\`. Çalışma zamanı SHA değişirse \`RELEASE-MANIFEST.json\` sadece gereken SHA güncellemesi. ZIP/tag/sürüm açma veya Render dalı değiştirme YOK. Fiziksel Android, gerçek internet/LAN, Render **NOT RUN**.

## 8. Uygulama stratejisi, teslim ve raporlama

**Önerilen küçük müdahaleler (zorunlu tasarım değil):**
1. \`diplomacy.js\` \`embargoTick\`: ilk karar gerekçe, gerçekten haklı misilleme, kriz nedeniyle geçici kaldırma sonrası tekrar değerlendirme; eşiğin dışında olmayan yönlerin karar sırası korunur. \`setEmbargo\` pakt/ilişki/hat etkileri güvenli.
2. \`diplomacy.js\` \`crisisDiplomacyTick\`: kaldırma olayı sonrası korumanın yeterli ve kayıt/yüklemeye dayanıklı iz bırakması; kriz bitişinde yeniden tehdit ölçümü. \`ai.js\` / \`commerce.js\`: engelli sözleşme var diye AI–AI yeni paktın sonsuza kadar atlanmasını dar biçimde düzelt; insan pazarlığı rızasız aşılmaz. Ekonomiyi baştan yazma.
3. Minimal oyuncu geri bildirimini yanlış/kaçak bilgi vermeden geliştir. Dar davranışlara yeni testler ve PR #98'den tekrarlanabilir gözlem araçları.
4. Her kalıcı oyun alanı kullanımının ve Save8 v8 ile old/new uyumunun delilini sun. Üç-dört ayrı PR'a bölmek gerekirse bu görevde tek taslak PR içinde güvenli ve testlenmiş dar aşamaları raporla; “yaptım” diyerek eksik davranışı örtme.

**Kabul etiketleri:** A (ilk ambargo), B (misilleme), C (kriz geri uygulama), D (yasal ticaret toparlanması), E (MP/gizlilik), F (Save8/RNG), G (AI doğal denge), H (performans), I (saha) için **TAMAM/KISMEN/BLOKE/NOT RUN**. Her birinde gerçek K0/aday sayıları, test yolu, ilk hata ve dürüst ayrım.

**GitHub teslimi:**
- Uygulama dalı \`claude/stars-ai-ambargo-denge0\`, görev dalını hedefleyen taslak PR; main'e merge/Render yayını YOK.
- \`reports/codex/AI-AMBARGO-DENGE0-SONUC.md\`: tam sabit taban/başlangıç/bitiriş HEAD, değişiklik listesi, önceki vs yeni AI ambargo oranları (paydalar), misilleme eşiği yüzdesi, kriz lift→30 gün re-ambargo, anı/rel pakt/izin, gerçek teslim/enerji/fili hareket etkisi, controlled & natural, Node/Chromium/MP, Save8/RNG, ABBA, manuel NOT RUN, tüm eski FAIL/NOT RUN, açık kararlar.
- \`reports/codex/AI-AMBARGO-DENGE0-DEVIR.md\`: neler tamam, neler kaldı, bilinen sınırlar, sonraki görev (Borsa \`boardOnceCap\` / eski ticaret testleri / nadir kaynak çıkarımı / genel Save8 P62).
- \`CODEX-SON-RAPOR.md\` bağlantısı; ham kanıt \`reports/codex/evidence/ai-ambargo-denge0/\`, mümkünse \`research/ai-ambargo-denge0/\` kıyas ve fixture araçları.
- SHA ve GitHub durumunu gerçekten doğrula. PR oluşturamazsan tamamlanmış gibi gösterme, sebebini yaz. Merkez \`main\` / canlı Render üzerinde hiçbir işlem yapma.

**SON BAŞARI TANIMI:** Oyunda AI ambargosu hâlâ gerçek bir ekonomik savaş aracı, ama kriz anındaki geçici kaldırmalar 30 gün sonra otomatik ceza makinesine dönüşmüyor; misilleme her olayda körlemesine değil AI'nin stratejisine uygun; iki yönlü engel temizlendiğinde ticaretin yeniden açılması gerçek pakt/liman/konvoy şartlarına bağlı. PR #103 ticaret/hediye/liman deneyimi ve MP gizliliği bozulmadan, büyük galaksilerde performans ve Save8/RNG riskleri dürüstçe ölçülmüş.
