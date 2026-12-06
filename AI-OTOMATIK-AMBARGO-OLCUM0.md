# STARS — AI-OTOMATİK-AMBARGO-ÖLÇÜM.0
## Yalnız teşhis: ilk AI ambargo kararı, otomatik misilleme, çift taraflı çözülme, izin/aylık sözleşme dönüşü ve ambargocunun kendi ithalat kaybı

**YÜRÜTÜCÜ:** Claude Code — yüksek düşünme.  
**TEK DEPO:** \`sarsiss12-dot/Star\` (STARS JS/Canvas/PWA).  
**İŞİN TÜRÜ:** Ürün değişikliği DEĞİL; kanıtlı, gözlemci etkisi sıfır olan salt-okunur bilimsel teşhis, doğal/karşılaştırmalı kampanyalar ve Türkçe sonuç raporu.  
**ANA SORU:** AI'nın otomatik ambargosu gerçek oyunlarda ne sıklıkla, hangi sebeple başlıyor; karşı tarafın misillemesi, güven kaybı, ticaret paktının kırılması ve izinler üzerindeki etkisi ne kadar sürüyor; ambargo koyan taraf kendi ithalat/teslimat/enerji ve lüks kazancından ne kadar vazgeçiyor?

## 0 — Sabit kök, dallar, yetki ve kesin sınırlar

- **Sabit ürün tabanı:** PR **#97**, \`claude/stars-ticaret-menzil5\` doğrulanmış nihai HEAD **\`3023a490eecfef0fde670ca1cef1a2f290414f7d\`**. Rapor \`reports/codex/TICARET-MENZIL-3TEN5E0-SONUC.md\` aynı HEAD'de. PR #97 hâlâ TASLAK; main'e alınmış veya canlı yayında varsayma.
- **Karşılaştırmalı referans:** PR #96, önceki 3-sıçramalı taban \`56a3805baad6222702774b8ae91f072d4f48978b\`. Yalnız 3→5 menzilin AI ambargo gözlemlerine etkisini ayırmak için K0 kontrol. PR #97 nihai oyun kod commit'i \`05c7959a514b024529db7d8e4532311ededa98ea\` (rapor HEAD'inde test/kanıt/rapor da bulunur).
- Önce \`AGENTS.md\`, \`GPT-DEVIR.md\`, \`CLAUDE.md\`, \`CODEX-SON-RAPOR.md\`, PR #96/#97 sonuç ve devir belgeleri, \`diplomacy.js\` ambargo kuralları, \`ai.js\` ilişki/güven, \`economy.js\` \`tradeInfo/refreshLuxury\`, \`commerce.js\` rota/konvoy/izin/pakt ve Save8 doğrulama kodunu oku.
- **Bu görev dosyasının dalı:** \`claude/stars-ai-ambargo-olcum0-gorev\`; bu dalı koru, ürün kodu yazma.
- **Gelecekteki yalnız araştırma/rapor dalı:** \`claude/stars-ai-ambargo-olcum0\`; kullanıcı bu sohbette başlatma yetkisi vermedi. Claude Code görevi yürüttüğünde **görev dalından** ayrı oluşturup yalnız \`research/ai-otomatik-ambargo-olcum0/\` altındaki salt-okunur ölçüm araçlarını ve \`reports/codex/\` kanıt/raporlarını commit edebilir. Oyun/ürün dosyalarını, var olan testleri veya mevcut Save8 kayıtlarını değiştirme. Sonunda görev dalını hedefleyen yalnız TASLAK PR açabilir; main'e merge yok.
- **MUTLAK YASAK:** \`diplomacy.js\`, \`ai.js\`, \`economy.js\`, \`commerce.js\`, \`main.js\`, \`ui.js\`, \`commerce-ui.js\`, \`research/mp6\` üretim relay'i, \`tests/\` mevcut davranış/beklentisi, Save8 v8 format/alanları, AI ambargo eşikleri/cooldown/misilleme ilkeleri, maliyet ve ekonomi/savaş/menzil/izin/konvoy/rota hesapları, UI bildirimi/uyarı, sürüm kimliği, yayın ZIP/tag, \`RELEASE-MANIFEST.json\` ve protokol değişikliği. Yeni oyun mekaniği, otomatik ambargo düzeltmesi veya denge ayarı yazma. Tasarım fikri çıkarsa kanıt ve seçenekleri **raporla; UYGULAMA YOK**.
- Render, canlı site/relay, main, force push/rebase/merge, ücretli işlem, dış paralel hizmet, özel kullanıcı kayıtları, ekran görüntüleri ve başka repo/proje YOK. Kullanıcıya ait kayıt veya ekran görüntüsü yükleme. Tüm kampanyalar ve kontrol verileri sentetik veya repodaki doğrulanmış halka açık test kaynaklarından üretilmiş olmalı.
- Oyun kimliği değişmez: **96h10p58 / MP.8.9b57**, Save8 v8, MP paket 4, protokol 1. PR #94/#95 genel Save8 \`sys[]._reach\` ve ekonomik devam engeli, P62 500/42 savaş zinciri, PR #97 yeni menzilin borsalı/geç 500 sistem CPU ek işi ve %7–40 enerji artışı **ayrı, açık**. Bu teşhis hiçbirini çözmüş veya yayın için kabul etmiş sayılmaz.

## 1 — Kaynakta görülen mekanik zincirini doğrula, statik iddiaları gerçek oyun sıklığı sanma

\`diplomacy.js\` PR #97 sabit kodunda:
- \`EMBARGO_TRUST=-40\`; \`embargoThreshold(e)\` kişiliğe göre değişebilir: **Tüccar -60, İzolasyonist -30, Militarist -35, diğer -40**. **Bu sayılar ölçülecek kaynak kuralıdır, değiştirilmeyecek.**
- \`embargoTick()\`: AI devlet \`e.ai===true\`, geçerli temas/korumasız ilişki ve \`trustOf(e,o) <= embargoThreshold(e)\` olduğunda \`setEmbargo(e,o,true,...) \` çağrılır; geri alma eşiği yaklaşık \`threshold+18\`. Korunan ittifak/vasallık/federasyon bağları, hedefin geçerliliği ve Konsey parya kontrolü gerçek kodla ayırt edilir.
- **İlk AI kararından ayrı** \`if (!embargoOn(o,e.id) && !o.ally[e.id] && o.ai) setEmbargo(o,e,true,'misilleme')\`: karşı tarafın kendi \`trustOf(o,e)\` değerinin başlangıç eşiğini karşılaması şartı **bu çağrıda yoktur**. Ancak \`setEmbargo\` koruma, mevcut durum ve geçerli taraf kuralları uygulanır; bu yüzden her ilk kararın fiilî iki taraflı ambargo olduğu varsayılmaz.
- \`setEmbargo\` kurulduğunda **\`breakPact\` iki yönü de kapatır**; karşı devletin diplomatik hafızasına \`yaptirim\` yazar, ilişkisini \`-12\` düşürür; ticaret önbelleği \`_trAt\` geçersizlenir. İkinci misillemenin hangi ek ilişki/hafıza etkisini yarattığını ayrı say.
- \`tradeBlocked(a,b)\` yalnız \`a.embargo[b]\` değildir: karşı yön, savaş, Konsey parya ve geçerli \`smuggling\` istisnasını değerlendirir. \`portRight\` var olan **5 yıl** (\`1800\` gün) veya süresiz \`portTransit\` hakkını silmeden de ambargo açıkken **false** dönebilir. İzin varlığı ile **kullanılabilir izin** ayrı veri.
- Ambargo kalkması (\`setEmbargo(...,false)\`) **otomatik \`pact=true\` yapmaz**. İki yönlü ambargo temizlense bile karşılıklı ticaret paktı yoksa aylık/fiziksel düzenli sevkiyat açılamayabilir. Borsa yasasıyla gelen tek seferlik kargo, Konsey kararı ve mevcut \`once\` istisnası farklı ürün yolları olabilir; birini ötekinin yerine yazma.
- \`normalizeDiplomaticBindings\`, \`protectedDiplomaticPair\`, savaş sonrası \`endTreatiesForWar\`, Konsey \`pariahMap\` ve hedefli \`ticAmbargo\`, diğer kriz/ittifak etkileri ambargo görünümünü etkileyebilir. İlk AI gönüllü ambargosu, onun **otomatik misillemesi**, Konsey yaptırımı, savaş kesintisi ve oyuncunun manuel ambargosu **farklı olay türleri**.

**Önceki iki devletli kaynak/deney bulgusu** (PR #96 referansı): ilk AI kararı bir güven eşik kuralından çıktı; misillemenin başlangıcı ayrıca kendi güven eşiğini gerektirmedi; karşı tarafta güven ve ilişki düştü; geçerli beş yıllık izin, iki yöndeki engel temizlenene kadar fiilen kullanılamadı; düzenli/aylık ticaret için pakt yeniden gerekiyordu. **Bu bir doğruluk kontrolüdür, doğal galaksi olay sıklığı değildir.** Sabit kaynakta bu mekanizmanın aynen geçerli olduğunu yeniden kontrol et, farklıysa kanıtla. Önceki test dosyası bulunmazsa yokmuş gibi davranma; iki devletli kontrolü yeni sentetik araştırma ortamında üret.

## 2 — FAZ A: Salt-okunur olay taksonomisi ve gözlemci güvenilirliği

Tek bir “ambargo oldu” sayacı yetersizdir. Her olay için **hangi eylem ilk kez durumu değiştirdi** ve hangi zorunlu sonuç sonradan oluştuğunu ayır:

- \`AI_INITIAL\`: ilk başlatıcı AI'nin kendi güveni ve kişiliği nedeniyle ambargo koyması; uygulanmadıysa \`INITIAL_BLOCKED\` ve koruma/ölü durum/önceden açık neden.
- \`RETALIATION\`: ilk kararın aynı çağrı zincirinde yarattığı, karşı tarafın bağımsız güven eşiğini gerektirmeyen fiilî ikinci ambargo; ayrıca gerçekleşmeyen misilleme \`RETALIATION_BLOCKED\`, neden.
- \`INDEPENDENT_SECOND\`: karşı AI farklı günlük/aylık tikte kendi eşiğine göre ikinci kez karar verdiyse otomatik misilleme diye çift sayma.
- \`AI_LIFT\`: güven toparlanınca kaldırma; \`CRISIS_LIFT\` gibi mevcut kriz barışı kaldırmaları ve korunan diplomatik çiftin normalize edilmesi ayrı.
- \`COUNCIL/PARIAH\`, \`TARGETED_COUNCIL_EMBARGO\`, \`WAR\`, \`PLAYER\`, \`SMUGGLING\`, \`REVOKE\` gibi ayrı ve mümkünse çoklu etkili koşullar; paktın yıkılması ve izin kullanımının durması sonuç, ikinci “ambargo” olayı değil.
- \`PACT_BROKEN\`, \`PACT_REOFFERED\`, \`PACT_RESTORED\`, \`MONTHLY_CONTRACT_BLOCKED\`, \`MONTHLY_RESTARTED\`, \`CONVOY_BLOCKED\`, \`CONVOY_DELIVERED\`, \`PERMIT_EXISTS_BUT_DENIED\`, \`PERMIT_USABLE_AGAIN\` sonuç zaman çizgisi.

**Her olayın kanonik alanları:** world_size, AI_count, seed, simulation_day/month, \`actor\`, \`target\`, pair_key, olay sınıfı, kaynak fonksiyon/karar nedeni, aktör kişiliği/doktrini, iki yönlü \`trust\` (eylem ÖNCESİ; hafıza güncellemesinden SONRA ayrıca), \`rel\`, ilgili \`threshold\`, \`embargo[actor][target]\` iki yön, \`embargoOn\`, \`tradeBlocked\`, Konsey/parya/hedefli yasa, savaş, smuggling, korunan ilişki, \`pact\` iki yön, \`portTransit\` iki yönde gerçek bitiş ve \`G.day\`, aktif/engelli aylık sözleşmeler, varış makbuzları, iki tarafın stok/gelir, kaynak ve Etki değişimleri. Gereken eksik alanları raporla; dışarıdan para/veri üretme.

**Gözlemci:** Tercihen kaynakları değiştirmeyen **ay sonu snapshot ve önce/sonra durum-farkı**; bu yöntem eşzamanlı ilk karar ve misillemeyi ayrılamıyorsa alternatif olarak sabit SHA'dan geçici araştırma kopyasında yalnız doğruluğu ölçen çağrı-kenarı etiketlemesi **ürün dalı/commiti değişmeden** kullanılabilir. Etiketleme taklidi, \`setEmbargo\` dönüş değerini / zamanlamayı / RNG'yi / event sırasını değiştiremez; sayılar ikili \`bare\` kontrolüyle ay ay eşdeğer olmalı. **Tüm oyun girişleri, hareketler, ekonomi, RNG ve Save8 değişmeden kaldığını** kanıtla. Fark varsa gözlemci başarısız: sonuçları toplu istatistik sayma, yeniden tasarla. Olay başına mevcut \`recordNews\` da analize destek olabilir fakat tek başına “ilk/misilleme” etiketi için yeterli olmayabilir.

## 3 — FAZ B: İki devletli mekanik gerçeği (kontrollü; doğal oran DEĞİL)

Sadece doğruluk için 2–3 sentetik aynı şartlı kısa kontrol, varsa PR #96 kanıtıyla tutarlı:
1. Karşılıklı temas, aktif 5 yıllık \`portTransit\`, normal aylık iki yönlü fiziksel sevkiyat ve karşılıklı pakt; bir AI \`trust <= threshold\`, karşı taraf \`trust > threshold\`. İlk kararın oluştuğu an, **yönlü iki ambargo**, güven/ilişki kaybı, paktın iki yönde kırılması, izin kaydının **silinip silinmediği** ve \`portRight\` fiilen kapandığı kayıtlı.
2. İlk karardan sonra karşı AI korunan/ittifaklı, manuel/player, parya, savaş, kaçakçılık, mevcut ambargo gibi ayrı engeller altında; hangisi ilk kararı/misillemeyi fiilen bloke ediyor? Oyunun kurallarını değiştirme. Karşı trust eşik üstünde olduğundan “ikisi de kendi eşiğini geçti” diye yanlış rapor yazma.
3. Kontrollü biçimde iki yön gerçekten temizlendikten sonra **izin vadesi hâlâ geçerliyse**, geçiş hakkı otomatik geri kullanılabilir mi? \`pact\` kırıldığı için **aylık düzenli sözleşme hangi yeniden teklif/onay/kayıt koşuluna** ihtiyaç duyar? Borsa tek seferlik istisnasını ayrı göster. Ticaret hakkını açmak için başkasının iznini/oyunu kendiliğinden verdirme.

Bu kontroller gerçeğin **mekanik aşamasını** kanıtlar; “AI doğal olarak sık ambargo yapıyor” iddiası değildir.

## 4 — FAZ C: Eşlenmiş doğal galaksi kampanyaları — sıklık ve yaygın etki

**Asgari kampanya seti (aynı AI/doktrin/önayar/seed, oyuncu adına girişim yok):**
- **Erken dönem:** \`100 sistem / 9 AI\`, seed **11, 23, 42, 123, 404**, en az **0–120. ay**; olaylar ilk 0–60 ve 61–120 diye ayrılacak.
- **Orta dönem:** \`500 sistem / 16 AI\`, aynı beş seed, en az **0–240. ay**; olaylar 0–120 ve 121–240 ayrı; yalnız önceden test edilmiş kaynak/seed deterministik; oyuncu devleti elenirse gerçek kesim ayını yaz.
- **İki sabit ürün kolu:** **K1 PR #97 (5 sıçrama)** birincil ve **K0 PR #96 (3 sıçrama)** karşılaştırma. Aynı seed/başlangıç konfigürasyonu, aynı zaman sınırları ve aynı gözlemci. K0/K1 farklı ekonomik yol ve dolayısıyla 1. ambargo kararının farklılaşması makul; ham sayıları salt mekanik eşiği etkisi diye yorumlama.
- **Tekrar kontrolü:** Her boyutta en az iki seed için aynı K1 koşusunu yeniden çalıştır. Aylık Save8/RNG ve olay sırası eşit değilse önce gözlemci veya ortam farkını düzelt. Aynı koldaki \`bare\` tekrarlarda G/RNG/ambargo log sırası birebir. Kontrol ve aday için başlangıç eşdeğerliği ve **ilk doğal 4–5 sıçrama ticaret etkisi** ayrışma ayını bul; daha sonraki ambargo sayısı farklıysa bunu menzil etkisi kanıtlanmış gibi sunma, ara enerji ve güven zincirini izah et.
- Varsayılan bütün yaptırım/AI kararları doğal olsun. **Dışarıdan trust değiştirme, setEmbargo çağırma, oy/ambargo zorlama, gemi/koloni/enerji bedava verme, savaşı sabitleme YOK.** Kontrol mekanik deneyi §3 ayrı tutulacak. Gerekirse uzun kampanya erişilebilir sınırda tamamlanamıyorsa **NOT RUN/KISMEN**, 120/240 ay varmış gibi yazma.
- Bir olay hiç çıkmazsa “0 olay/kaç AI-çift-ay gözlendi” açıkla; kaynak kuralı var diye gözlem yaratma. Siyasi durum yüzünden risk altındaki çift sayısı azsa bunu paydada ayır.

**Zorunlu oranlar (yalnız sayaç değil):**
- en az bir ilk \`AI_INITIAL\` yapan AI oranı, toplam ilk karar / uygun AI-pair-month, karşı trust eşik üstünde olsa bile fiilî misilleme oranı (\`RETALIATION / eligible INITIAL\`); iki yön aynı günlük turda kapandı mı?
- çift ambargo süresi dağılımı (medyan/p90), tek yön kalkıp diğer yön kaldığı **asimetri günleri**, karşı trust toparlanması, tekrar ambargo döngüsü / aynı çift yenileme sayısı;
- **savaş/Konsey/izin bitimi ayrımı**: ilk kararın çevresinde \`war\`, pariah/targeted Council, \`contact\`/görüşme durumu, iptal/sona ermiş portTransit ve 3→5 fiziksel erişim etkisi; bu koşullar yüzünden zaten çalışmayan hattı “ambargo kesti” sayma.
- **önceki çalışan ticareti olanlar:** olay öncesi 30/90 gün **en az bir gerçek teslimat** veya açık aylık fiziksel anlaşma+geçerli rota. Eşiği hiç ticaret yapmayan bütün devletlerle şişirme; “ambargo oldu ama kargo yoktu” ayrı kategori.
- **sonraki gerçek sevkiyat:** olaydan 30/90/180 gün sonra \`loaded, dispatched, blocked, lost, delivered\` ve varış makbuzları, mallar (enerji/mineral/yiyecek/alaşım/tüketim), miktar/ETA, talep açma/ret/yeniden pakt, izin vadesi ve kullanımı, açık borsa varsayımı. Aynı takvim ufkuna yetişmeyen (sağ sensür) olayı sahte 0 teslimat olarak katma.

## 5 — FAZ D: Ambargocunun KENDİ ithalat kaybı ve riskli ekonomik döngü

İki ayrı soruya cevap:
1. **Ambargo koyanın kendi kaybı**: kendisinin kesilen **ithalat varış makbuzları**, ihtiyaç duyduğu mal grupları, kaybolan lüks erişimi, \`tradeInfo\` ağ bağlantısı/enerji çarpanı/aylık net gelir, mevcut kontratların bekleme/kesilme günleri; özellikle ambargo öncesinde **gerçekten aldığı** mal yoksa “kaybetti” diye gösterme. Karşı tarafın kaybını bunun yerine kullanma.
2. **Ambargo karşılıklı hale geldiğinde sistem etkisi**: misillemeyi ilk kararın maliyetine ek olarak say ama “iki ayrı bağımsız AI kararı” gibi frekansı iki katına çıkarma; ekonomik paktın ilk ambargoda kırılması ile ikinci ambargonun ek marjinal kargo etkisini ayır.

Her önemli örnek için **olaydan önceki 30/90 gün** ve sonra eşit uzunluktaki gözlenebilen ufuklar; hem somut teslimatlar hem ağ geliri hem lüks erişim; \`actual\` vs \`counterfactual estimated\` kesin ayrım. “Ambargo olmasaydı şu kadar kesin kazanırdı” gibi kanıtsız ifade YASAK. Bırakılan fırsat ancak geçerli route/stok/partner rızası ve kontrat kanıtlıysa **tahmini aralık** olarak gösterilebilir. Eşlenmiş K0/K1 kampanyalar karşı-olgusal ispat sayılmaz: menzil birden çok kararı değiştiriyor. Ham siyasi savaş/koloni çalkantıları, kaynak kıtlığı, Konsey hedefli ambargo ve kaçakçılığı ayrı açıklayıcı kolonlarda tut.

**Aylık pakt/izin geri dönüşü için izlenecek sıra:** ilk ambargo → misilleme varsa → iki yönün temizlenmesi → \`portTransit\` mevcut, süresi geçerli ve \`portRight\` fiilen açık mı → \`pact[a][b]\` ve \`pact[b][a]\` hâlâ false mı → taraflar kendiliğinden veya oyuncu onaylı **yeni pakt** kurdu mu → aktif aylık sözleşme teknik olarak sürüyor mu, yeniden müzakere/dispatch gerekiyor mu → **ilk gerçek tekil varış makbuzu** hangi günde. “İzin açık” ile “pact yenilendi” ve “kargo teslim edildi” üç ayrı başarı ölçüsü.

## 6 — Kontrol, geri dönüş ve izin ayrıştırma

- \`5 yıl = 1.800 gün\`, \`permanent = Number.MAX_SAFE_INTEGER\`, önceki \`360 gün\`. Yalnız test dünyasında kayıtta zaten var olan permit'i gözle; **süresini bu teşhiste otomatik uzatma**. Gerçek vade dolduysa “güven onarılsa da izin bitti” diye ayrı sınıflandır. Bir ülke izin verip sonra ambargo koymuşsa kayıtlı bitiş korunmuş mu, kullanılabilirlik neden düştü?
- \`tradeBlocked\` bir yön bile açıksa ticareti engelleyebilir, \`smuggling\` bazı hatları geçici açabilir; savaş buna izin vermez. Her ölçümde hem çift taraflı ham flag hem \`embargoOn\` (Konsey dahil) hem ticaret/portRight kontrolü kullan.
- \`breakPact\` sonrası yeni aylık paktın **imzalanması insan oyuncu adına yapılamaz**. AI ticaret diplomasisi kendisi yeniden teklif ettiyse kayıtlı; teklif bile olmadıysa “AI yeniden pakt istemedi” ve sebebi kanıtlayabiliyorsan yaz. Aylık sözleşmenin \`Commerce\` dinamikleri kendiliğinden tekrar başlamış gibi varsayma.
- \`embargoMods\` üretim sürtünmesi, dış bağlantı kaybı ve \`luxImport\` eksilmesi ayrı. Paryanın \`-30%\` küresel cezasını ikili ambargonun kaybıyla birleştirme; Konsey krizi ve savaş farklı makro mekanikler.
- \`memory/trust\` düşüşünü yalnız sonuçtan değil, ilk \`setEmbargo\` ve ikinci misilleme adımından **önce/sonra** ölç; aynı ticaret çiftine farklı devletler müdahale ediyorsa etki karışımını işaretle. Güven eşiği politikası için yeni \`cooldown\` ya da “uyarı mesajı” önerisini uygulamaya çevirme.

## 7 — Test/kanıt ve performans disiplini

**Araçlar:** yalnız \`research/ai-otomatik-ambargo-olcum0/\` altında gözlemci, sentetik iki devlet kontrolü, eşlenmiş kampanya ve rapor analiz aracı. Sahte müzakere/aksiyon yerine gerçek oyun çekirdeğinin doğal \`tick\` çağrıları; oyuna müdahale eden araç ile gerçek doğal dünya sonucu aynı tabloda karıştırılmamalı. Mevcut test dosyası veya arayüz değişmez. Ham kanıtlar \`reports/codex/evidence/ai-otomatik-ambargo-olcum0/\` altında; girdi/ürün SHA, argv, Node sürümü, dünya süresi, olay JSONL, before/after, pakt/izin/ambargo/teslimat/gelir özetleri.

**Kriterler:**
- Birim mekanik: iki devletli kontrol kaynak kurallarını ve misilleme eşik istisnasını kanıtlar. Konsey parya/savaş/korunan çift negatif kontrolü.
- \`observer == bare\`: en az 100/9 11, 500/16 42, başka 1 krizli seed; ay ay \`Save8\` SHA ve RNG, kaynak/stok ve olay sayısı birebir. K0 vs K1 farklı olabilir; kendi içinde R/R ve bare/observer eşit olmalı.
- Doğal kampanya: 5 seed × 2 boyut × 2 sabit ürün kolu, gereken ay sayıları **0–120 / 0–240**. Aynı seed iki farklı sistem ölçeğinde karşılaştırılabilir ama aynı dünya değildir. Erken/orta ayrı tablolar; gözlem altındaki AI-pair-month oranları, bootstrap gibi örnek belirsizliği varsa yeterli veri olmadığını söyle.
- 2 yön temizlenmeden geçerli izin ve paktla ticaret açılmadığı kontrolü; önceki pact kırıldığı için yenisi gerektiği; ilk yeniden sevkiyat tarihi. Teklif edilmedi/ret/başarısız/oyuncu onayı bekliyor ayrı.
- Enerji/ithalat için gerçek kargo defteri ve varış tek makbuz; tüketim ve ticaret ağ bonusu ayrı. Kayıp ithalatı gerçekleşmiş teslim gibi sayma.
- Performans: 500/16'da gözlemcinin etkisi fark edilir ise profil üret; gözlem amaçlı yeni kalıcı pahalı O(AI² × yıldız²) taramasını oyuna ekleme. PR #97'deki borsalı +%5,5/+%19,7 p95 ve 500 sistem medyan +%12,7 CPU riski **açık**. Bu görev performans optimizasyonu yapmaz.
- Save8 v8 bayt şeması, MP host yetkisi/oyun gizliliği aynı. Kullanıcı kaydı taşımadan ham veriyi anonim/sentetik raporla. Fiziksel Android, gerçek internet ve canlı Render **NOT RUN**; test edilmediyse PASS değil. **Tam Node / Chromium** için bu görev salt-okunur olduğundan eski kanıtları kaynak SHA ile aktar, yeni geçiş yapılmadıysa yeni PASS iddiası üretme.

## 8 — Kabul kararları ve rapor teslimi

**A / Mekanik kök:** İlk AI kararı ile misilleme iki ayrı olay, iki ayrı eşik değerlendirmesi doğru belgelendi; korunan çift/konsey/savaş/kaçakçılık yanlış etiketlenmedi.

**B / Sıklık:** Erken ve orta eşlenmiş kampanyalarda gerçek doğal ilk karar / AI-pair-month, misilleme gerçekleşme oranı, asimetri, süre, kapanış ve geri açılma sayıları; yeterli örnek yoksa güven aralığı uydurma.

**C / İzin/aylık pakt:** Aktif 5 yıllık iznin ham kaydı ile fiilen kullanılabilir oluşu, iki yön kapanana dek engel, paktın kırılması, geri dönüşte yeniden pakt, bekleyen aylık kargo ve ilk gerçek teslimat ayrı.

**D / Ambargocunun bedeli:** Ambargo koyanın kendi geçmiş gerçek ithalatı, sonraki kayıp/miktar, lüks/enerji ve karşı ticaret etkileri; nedensel ispat sınırı.

**E / Kanıt güvenilirliği:** Salt-okunur gözlemci, RNG/Save8/bare eşitliği, doğal vs zorlanmış kontrol ayrı, aynı ortamla K0/K1 kıyas, tutarlı zaman ufukları.

**F / Yetki:** Ürün ve savaş/ekonomi/ambargo eşikleri/UI/Save8 biçimi/protokol/sürüm/Render/main/ücret değişikliği SIFIR.

**Türkçe teslimler:**
1. \`reports/codex/AI-OTOMATIK-AMBARGO-OLCUM0-SONUC.md\` — mekanik zincir diyagramı, ilk vs misilleme ayrımı, ülke/çift/ay sayımları, eşlenmiş erken/orta sonuçlar, etkin 5 yıllık izin ve aylık paktın geri dönüş takvimi, kendi ithalatının 30/90/180 gün önce/sonra kaybı, gerçek kargo/enerji, Konsey/savaş/menzil/izin vadesi ayrımı, belirsizlik ve oyuncuya etkisi. **Davranış ve eşikler DEĞİŞMEDİ.**
2. \`reports/codex/AI-OTOMATIK-AMBARGO-OLCUM0-DEVIR.md\`, \`CODEX-SON-RAPOR.md\` yalnız bağlantı, ham kanıtlar \`reports/codex/evidence/ai-otomatik-ambargo-olcum0/\`; gerekliyse sadece araştırma betikleri \`research/ai-otomatik-ambargo-olcum0/\`.
3. \`git diff --name-only\` ile **oyun kodu, test beklentileri, release manifest, Save8 format, MP aynası** hiç değişmediğini raporla. Başlangıç ve son SHA, tam kaynak kökleri ve sayısal kanıtlar yaz. Görev dalını hedefleyen yalnız TASLAK PR aç, URL ve tam HEAD doğrula. Main'e merge, Render veya ücretli işlem YOK.

**SON HEDEF:** “AI ambargoyu çok mu sık uyguluyor, misilleme gereğinden hızlı mı, bir ticaret ortağını cezalandırırken kendi ekonomisine gerçekten ne kaybettiriyor ve iki yön temizlenince 5 yıllık izin ile aylık pakt niçin hemen/hiç dönmüyor?” sorularını **oyun davranışını değiştirmeden**, doğal kampanya ve kontrollü kanıtla cevapla. Her türlü denge/uyarı/siyaset değişikliği ileride kullanıcı kararına kalır.
