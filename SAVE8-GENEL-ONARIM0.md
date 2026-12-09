# STARS — SAVE8-GENEL-ONARIM.0 (planlanan PR #107)
## Kesintisiz oyun = Save8 kayıt → yükle → devam: ekonomi, sınır, lüks, filo, AI ve MP sonuçları aynı kalsın

**Model:** Claude Code High. **Dil:** Türkçe. **Depo:** sarsiss12-dot/Star. **Tarih:** 9 Aralık 2026.
**Temel amaç:** Oyun kaydedilip yüklendiğinde doğal kesintisiz oyunun ekonomik, diplomatik, askerî ve RNG sonuçları değişmesin. Bunu yalnız kayıt dosyası SHA eşitliğiyle veya bir testi gevşeterek çözülmüş sayma. Kullanıcı halen fiziksel cihazla test yapamıyor. Bu görev bir uygulama + kesin kanıtlama işidir; sadece rapor yazıp bitirmek değildir. Ancak eski Save8 v8 kayıtta gerçekten bulunmayan tarihî veriyi tahmin ederek tam eşdeğerlik ilan etme.

## 0 — Başlangıç, GitHub, korumalar

- **GÜNCEL ÜRÜN TABANI:** PR #106, claude/stars-ticaret-saha-mp-tamamlama0, HEAD **bbd24e3c81ecc402f6cb4415cb7f40e2378d2a8f**. PR #106 Borsa misafir host cap, TE4 analizi, U/V testleri, TD/TD500 MP dönüş senaryolarını; önceki PR #105 ticaret paktı/transit, ticaret istasyonu, özel kaynak, stok/net; #104 AI ambargo; #103 manuel liman; #101 MP dönüş gibi işleri içerir. PR #95 sadece eski araştırma koludur, ürün tabanı değildir.
- **Görev dalı:** claude/stars-save8-genel-onarim0-gorev (bu Markdown). **Uygulama dalı:** claude/stars-save8-genel-onarim0, görev dalının HEAD'inden AYRI açılmalı. Görev dalını hedefleyen DRAFT PR; main merge/rebase/force-push, Render/deploy, canlı relay, sürüm/tag/ZIP, ücretli işlem YASAK.
- AGENTS.md, GPT-DEVIR.md, CLAUDE.md, CODEX-SON-RAPOR.md; PR #106 reports/codex/TICARET-SAHA-MP-TAMAMLAMA0-SONUC.md ve DEVIR; PR #95 reports/codex/SAVE8-A-UYGULANABILIRLIK0-SONUC.md ve DEVIR; PR #94 reports/codex/P62-TAKIP-KAYIT-SAVAS-CPU0-SONUC.md, KARAR-NOTU ve geçmiş ham arşivleri ÖNCE oku. Rapor ve mümkünse gerçek fixture/test kodlarını aç; başlık ve özetten kesin sonuç uydurma.
- **Kimlik sabit:** 96h10p58 / MP.8.9b57; Save8 v8; MP paket 4; protokol 1. Yalnız sınırlandırılmış ve doğrulanmış kod onarımı. Yeni kalıcı snapshot alanı, mevcut Save8 v8 sözleşmesini değiştirmek veya v9'a geçmek **kullanıcı onayı olmadan yasak**. Gerekliyse hangi alan ve migrasyon gerektiğini kanıtla, o alt işi BLOKE/KISMEN bırak. Sürümün v8 yazması tek başına uyumluluk kanıtı değildir.
- Ticaret, savaş/konsey, lüks ekonomik uygulama takvimi, AI karar kuralı, enerji/filo/ikmal dengesi ve RNG tüketimi asıl kesintisiz motorla aynı. Oyunun “daha doğru olması” için savaş, lüks güncelleme zamanı, ticaret izinleri veya her tick sınır yenilemesi değiştirme. MP host tek otorite; istemci simülasyon yapmaz, gizli bilgiler aynada sızmaz.
- Gerçek Android/WAN/LAN/Render NOT RUN; testlerin bütününü yerel Node/Chromium/host+2 misafir relay ile üret, yürütülmeyen testleri PASS diye yazma.

## 1 — Önceki gerçek bulgular: bu görev bunları kanıtsız geçemez

**PR #95 500 sistem / 16 AI, 180. ay, gün 5400:** arşivlenmiş Save8 SHA-256 acd39f23acc2b23dd7126fe346b576e0e0aa07f5f23699bf499c7a496ab3595c; 199 filo, 1439 gemi, 23 tersane işi. Kesintisiz N ile reload R arasında gün 5426,5 filo gücü 176 / 175; gün 5430 devlet 2'de enerji 68,5804 ve Etki 0,7000 fark; gün 6069 ilk farklı yarım günlük RNG; ay 204 farklı Konsey/savaş zinciri ve 19 cephe. PR #94/#95 ürün düzeltmesi değil, teşhis. PR #95'in **A yaklaşımı için kesin engeli:** mevcut Save8 v8 içinde son uygulanmış sınır yarıçapı sys._reach YOK. setFocus ve bazı yapı bitişleri güncel ekonomik/savunma verisini değiştirip refreshReach'i geciktirir; sonraki canEnter/isSupplyNode, ikmal, filo/keşif geçmişte uygulanmış reach'i tüketebilir. Bir koloninin şu anki odağı geçmişte hangi refreshReach'in uygulandığını göstermez. Eski kayıttan bu tarihî veriyi kesin çıkarmanın kanıtı olmadıkça “eski v8'de tam N=R” demek yanlış.

**Ekonomi kökleri:** Save8 luxury/luxOwn/luxImport, mods, inc, trade, fleetUp vb alanların bazılarını saklıyor; deserialize → rebuildDerivedStateAfterLoad(true) → economyTick(true) sırasında güncel pakt/ambargo/lüks yenileniyor, kesintisiz oyunun ilk gerçek ayda kullanacağı uygulanmış mod/gelir girdisi erkenden değişebiliyor. Eski PR #95 vakasında mod sh 0,32→0,20, enerji başlangıç net +108,2199→−60,0222 (ilk yük) →−128,2626 (ikinci yük). Ambargo ve ticari erişimi eski lüks hakkıyla bir ay açmak ise YANLIŞ. Uygulanmış ekonomik etki ile geçerli siyaset/transit kapısını ayrı tut.

**PR #106 TD7:** Yeni odaya dönüşte gün/RNG ve ticaret kayıtları eşit, ancak Save8 JSON'da 100/9'da 101, 500/16'da 121 alan farklı. Salt yükle→kaydet güncel K0'da da ulu/9 ay60 124 ve 500/16 ay60 181 alan farkı: inc.*, _prof, _trAt, _supAt, _gateAt, _trCache, trade.cap, cgNeed, adminCost, foodNeed, fleetUp, sys.se, sys.nc ve diğerleri. PR #106 research/ticaret-saha-mp-tamamlama0/yukle-kaydet-fark.cjs ve ilgili evidence'ı kullan.

**PR #106 TE4:** host boşta UI.refresh → jointPanel → jointView → aiView → explorationContext → borderPressure/totalPower arayüz yolu emps[*]._powAt/_pressAt önbellek damgalarını yazıyor; Save8 SHA değişiyor, G.day ve RNG değişmiyor, REDDEDİLEN komutlar mutasyon yapmıyor. TE500 10/10, TE 6/6. Bu sınıfın salt-okunur görünüm tutarlılığı ayrı incelenmeli; testleri sırf hash eşit diye şişirme. Önceki başarısız komut TE4 sorunu düzeltilmiş bir ticaret bug'ı değil, arayüz cache damgasıdır.

**Eski Node regresyon:** PR #106 K0 283 paket, 7095 PASS / 49 eski FAIL / 18 NOT RUN. Aynı git worktree ile K0/aday ölç; yeni FAIL sıfır, önceki FAIL vaka kümesi aynı. K0 salt git archive olursa git gerektiren testler yanlış FAIL verebilir. Fiziksel Android NOT RUN.

## 2 — Kabul sözleşmesi: üç farklı eşdeğerlik

- **T0 otoriter anlık durum:** gün, RNG, gerçek stoklar, uygulanmış aylık ekonomi/gelir fazı, mod/lüks, filo/ikmal/sınır, siyasi haklar (pakt/ambargo/savaş/izin), Konsey/federasyon, gerçek filo hareketi ve savaş defteri, Commerce kargo/konvoy/ilan/stratejik mal ve oyuncu kararları. “Gizli türetilmiş” ya da yalnız sunum önbelleği ile gerçek simülasyon girdisini ayır.
- **N / R / R2:** N kesintisiz, R aynı snapshot kaydedilip tekrar yüklenerek devam, R2 aynı snapshot iki kez normalize edilerek devam. Aynı komutlar/oyuncu kararları, aynı yarım günlük ve aylık adımlar, ilk gerçek sonraki tick ve ilk gerçek ay karşılaştırılsın. RNG/filo/ekonomi/AI savaş nedenleri, kayıt semantiği eşit olmalı. N ile R aynı oyunu oynamalı; yalnız iki R'nin tutarlı olması yeterli DEĞİL.
- **Byte-idempotence ayrıca:** Save8 serialize → deserialize → serialize ve tekrarında JSON SHA / alan farkı ölçülsün. Bazı güvenle türetilen UI alanları değişirken gerçek oyun aynı olabilir; “semantik eşdeğer, bayt farklı” ve “bayt eşit, gelecek farklı” ayrımını raporla. Valid yeni snapshot için idempotent v8 hedefle; kayıt dosyasının sırası dışında farkları sınıflandır.
- **Eski v8 verisi eksikse:** kaydı kaybetmeden emniyetli açma ayrı, tam tarihsel deterministik eşdeğerlik ayrı hedeftir. Eski ya da kötü niyetle değiştirilmiş kayıtta tahminle gizli izin/sınır/askeri hareket açma, kaynak çoğaltma, RNG değiştirme. Eski kayda tam eşdeğerlik için yetersiz veri açık BLOKE.

## 3 — Görev A: uygulanmış alanların tam envanteri ve tespit

1. PR #95 alan sınıflandırmasını güncel PR #106 üzerinde yeniden çıkar: D otoriter kaynak, U en son uygulanmış simülasyon sonucu, T güvenle yeniden hesaplanabilir, G yalnız görünüm, K yetki/indeks, B bayat cache. Her alan için save yazımı, restore aşaması, normal hesap zamanı, ilk okuyan fonksiyon, bağımlı AI/ikmal/filo/gelir, eski v8 eksik davranışı ve doğrulama.
2. Alan listesi: sys._reach; sys.se/nc, sınır/vision; emps.inc/luxury/luxOwn/luxImport/mods/cap; trade/_trCache/_trAt/_trSig; fleetUp/fleetAlloyUp/adminCost/foodNeed/cgNeed; _prof/_supAt/_gateAt; _powC/_powAt/_press/_pressAt; gerçek filolar, yapı/üretim, teknoloji/AI plan, Commerce.contracts/convoys/Borsa, Konsey/federasyon/war ledger. Hepsini serializer'a körlemesine ekleme.
3. Aynı gün 5400/5430 ve güncel TD7 örneklerinde ilk gerçek okuma ve ilk kalıcı farkı ölç. Yüklemedeki aşamalar: applySaveData → normalizeWarTreaties → restorePoliticalWorld → normalizeDiplomaticBindings → Commerce.restore → EconomyLedger.restore → rebuildDerivedStateAfterLoad(true) → economyTick(true); asıl yürütme sırası kodda değişmişse güncel satırı raporla.
4. Serializer ve gözlemci salt-okunur olmalı. A/A gözlemcili-bare aynı seed ve girdi ile gün gün RNG, G.day, stocks, battle fronts ve Save8 byte eşit. Belirsiz farkları “önbellek” etiketiyle silme, ilk gerçek tüketici gözlenmeli.

## 4 — Görev B: sys._reach ve gerçek askerî sınır/ikmal otoritesi (P0)

1. Güncel kodda setFocus→eski _reach→ilk canEnter/isSupplyNode ve kale/liman inşa bitişi→refreshReach gecikme durumlarını doğal ve kontrollü üret. 500/42'nin eski donmuş girdisinde exact failure tekrarlanamıyorsa neden, varlık ve yeni 100/9, 500/16 oyunlarda kontrollü kanıt.
2. Seçenek 1: eski Save8 v8'nin mevcut saklı alanlarından tarihî son uygulanmış reach gerçekten matematiksel olarak çıkarılabiliyor mu? PR #95 “Hayır” demiş; ancak yeni açık kanıt bunu çürütür. Sahte geçmiş günü bugünkü odaktan çıkarma.
3. Seçenek 2: yeni kayıt için uygulanan son reach ve gerekiyorsa hangi simülasyon fazının sayısı olduğu saklanmalı. **Bu yeni kalıcı Save8 alanı gerektiriyorsa kullanıcı onayı olmadan uygulama YAPMA**. Gerekli alan/teknik sözleşme, validasyon, eski v8 güvenli fallback, v8 geriye uyumlu ilave / v9 migration alternatifleri ve MP mirror strip ile gizlilik, CPU boyutu, kimlik/protokol etkisi; karar raporu çıkar.
4. Seçenek 3: refreshReach'i her değişimde hemen hesaplayarak tarihî state ihtiyacını yok etme önerisi ancak kesintisiz oyun (K0) ile aynı karar/rota/filo/AI sonucu kaldığı kanıtlanırsa olabilir. Mevcut doğal gecikme değişiyorsa hedefle çelişir; izinsiz yapma.
5. Her negatif/pozitif örnek: yeni yetkisiz askerî geçiş, sensör bilgisi, ticaret limanı transit ve savaş hedefi 0; PR #105 paktın verdiği ticari hak askerî hak DEĞİL. Reach eski v8'de kayıpsa bu kapıyı TAMAM sayma.

## 5 — Görev C: ekonomi/lüks/mod uygulama fazı ve ilk ay

1. Kesintisiz dünya eski lüksü sonraki resmi yenilemeye kadar ekonomik hesaplarda kullanıyorsa reload aynı uygulama zamanını korumalı. Erişim (pact/tradeBlocked/portRight) güncel siyasi duruma dayanmalı. Ekonomik sonuçla yetkiyi ayrı tut.
2. Sadece inc alanını saklayıp mod/fleetPower/AI rezervi değiştirirsen FAIL; aynı filo gücü, hız, bakım, kalkan, enerji/Etki, gerçek EmpireIncome, tüketim, tradeInfo ve EconomyLedger ilk gerçek tick ve ilk gerçek ayda aynı olmalı.
3. Yeniden hesaplama yükleme sırasında tarihî uygula/yenile sırasını bozuyorsa güvenle kullanılabilen mevcut Save8 alanlarından dar doğru onarım yap; eski bozuk kaydın mod/hak/ekonomik saldırı alanını validasyon olmadan otoriter kabul etme. Yeniden hesaplamayı tamamen yasaklayıp bayat yetkiyi canlandırmak da FAIL.
4. R ve R2 aynı T0'dan başlayınca geçerli başlangıç net/muhasebe bir sonraki gün ve ay aynı, ilk somut fark yeri kayıt altına alınır. 500/42 gün 5426,5 ve 5430 negatif K0 delili hedefli takip; eski değerlerin güncel kaynakla birebir olması beklenmez, fakat güncel kesintisiz N karşılaştırması zorunlu.
5. Save8'e yeni üretim, konvoy varışı, Gift ilişki/Etki, rezerv borcu veya bilim araştırması iki kez işleten kod asla ekleme. RNG yüklemede ve salt UI'da yeni çekim 0.

## 6 — Görev D: UI/AI cache ve sunumun Save8'e etki etmemesi

1. TE4 UI.refresh/p_sistem/jointPanel/aiView/totalPower/borderPressure tam iz. _powAt/_pressAt gibi saklanan cache damgası sadece panel açılınca farklı olursa gerçek simülasyonda bir sonraki AI'nin bu damgayı okuyup okumadığını belirle.
2. Seçenekler: sunum cache'ini Save8 dışında tutmak, cache sıcaklığını yalnız gerçek ay/tick esnasında değiştirmek, idempotent güvenirlik kontrolü. Her seçenek için (i) UI açık/kapalı N=R, (ii) salt host MP.publish To, (iii) 500/42 savaş/AI sonuçları. Kontrolsüz cache silme veya sıcak tutulmuş totalPower sonucunu farklı gün için yetkili sayma YASAK.
3. PR #106 mkt.cap ve mpEcon read-only, AI_VIEW_CACHE WeakMap, viewFor/pure; host UI ve sadece yayın içindeki değişimler gerçek otoriter simülasyon state'ine yazmamalı. Gizli yabancı ekonomi MP misafire sızmamalı.
4. Komut reddi 0 kaynak/Etki/kontrat/konvoy/ilişki mutasyonu; aynı cid tekrarı da aynı. TE500 3 tohum × tekrarlı koşu ve TE4 yan etki ayrımı korunacak.

## 7 — Görev E: SP / MP kayıt ve uzun kampanya kabulü

**K0:** bbd24e3c81ecc402f6cb4415cb7f40e2378d2a8f temiz worktree. K0 vs aday aynı tohum/faz/komut, gerçek Node vm, 100/9, 500/16, eski 500/42.

**E1:** 3 tohum 11/23/42 × 36 ay: herhangi bir onarım tetiklenmediyse byte ve RNG eşit; tetiklenirse ilk ayrışma gerçek yükleme hatasıyla gerekçelensin, keyfî AI yön değiştirmesi yok.
**E2:** doğal 100/9 ve 500/16 × seed 11/42/123/404, ay 30/60/120/180/204/240; kesintisiz N, save→resume R, double-load R2; ilk yarım gün + ilk ay + sonraki 30/60 gün ve mümkünse 240 ay. Uzun oyun bütçesi yetmezse hedefli 500/42 frozen fixture ve 100/9 tam testleri, kalanını NOT RUN.
**E3:** 500/42 ay180 historical N/R/R2 ve ilk gerçek kasa, filo/ikmal, RNG, Konsey savaş grafı. Tek eski kayıtta bilinmeyen reach yüzünden garanti edilemiyorsa “eski format tam onarıldı” yok; burası kilit test.
**E4:** eski 30 Save8 v8 kaydı yeni runtime'a load, first save, ikinci save, çalışmaya devam, izin/gizlilik korunması; hostile invalid owner / malformed mods, NaN/null/sahte stratejik stok, forged _reach / eski save zarfı; çökme/yanlış yetki ve kaynak duplikasyonu yok.
**E5:** Ticaret paktı+transit, built.tic_ist, geçerli 5 etap/konvoy, special cargo 1–12, embargo kaldırılması, Borsa Süresiz, ticari araçlar, gerçek teslim/maliyet, savaş/konsey/federasyon save→resume. Tek ödeme/tek teslim/tek cid.
**E6:** MP host+B+C gerçek Chromium/yerel relay, DA/DB, N/R/J/I, TD/TD500, TE/TE500, BR/BR500, LH/LH500, AM/AM500, BS/BI/BZ, TI/CB/BP, PWA, bilim ve U/V mobil SP. Farklı odada aynı insanın aynı devlete döndüğü, host Save8 otoritesi, oyuncu C gizli stok/net ve gizli istasyonu görmüyor, mpEcon pakt feshiyle ? oluyor.
**E7:** Node tam test STARS_TEST_WORKERS=3 node tests/run-all.js, K0 283 paket/7095 PASS/49 FAIL/18 NOT RUN; adayda yeni FAIL 0, eski FAIL vaka kümesi ayrıştırma. Yeni hedefli Save8 test paketi ile K0 negatif vs aday pozitif.
**E8:** 100/9 ve 500/16, 500/42 uygunsa A/A+ABBA: serialize, load, ilk tick, aylık economyTick, host publish ve Chrome frame p50/p95, ≤+%5 hedef. Gözlenen hız farkını PR #106 yüksek A/A gürültüsünden ayır, kare başına yeni rota/ekonomi taraması ekleme.
**E9:** fiziksel Android, gerçek WAN/LAN, canlı Render NOT RUN. Otomasyon fiziksel saha kabulü değildir.

## 8 — Onay gerektiren ana mimari karar

Bu bir düzeltme görevi, fakat PR #95'teki eksik _reach ciddi. Başka bir kayıt alanından kanıtlı şekilde elde edemiyorsan yeni uygulanan sınır anlık fazının gelecekteki snapshot'ta saklanması gerekebilir. **Yeni Save8 alanı/versiyonu veya kapsamlı format değişikliği kullanıcıdan ayrıca yetki alınmadan uygulanmaz.** Bu durumda:
- Güvenle çözülebilen ekonomi/AI cache/loader idempotence alt işlerini kaynak ve gerçek testle uygulayıp commit et.
- Eski v8'daki tarihî eksiklik için 1) v8 geriye uyumlu kontrollü ek alan, 2) v9 ve migrasyon, 3) motorun sınır yenileme zamanını değiştirme alternatiflerini teknik/oyun dengesi/gizlilik boyutlarıyla karşılaştır.
- Geçerli eski v8'i açma yeteneği korunur, ama eski bilgisi kayıp kayıt için tam N/R garantisi verilmez. Karar için hangi kayıt/boyut/şema/sürüm değişikliği gerektiği net olsun.
- Böyle bir blok varsa final raporda Save8 bütün olarak TAMAM değil, KISMEN/BLOKE. Kullanıcı onayı olmadan “görsel cache” diye otoriter reach'i sıfırlayıp oyunu başka bir geleceğe taşımak YASAK.

## 9 — Rapor, GitHub ve kabul

**A:** K0 negatif ve alan envanteri. **B:** _reach / sınır P0. **C:** ekonomi ve lüks ilk gerçek ay. **D:** UI/AI cache salt-okunur. **E:** N/R/R2 uzun süreklilik. **F:** eski Save8 uyumluluğu/hostile input. **G:** MP gerçek oda dönüşü/gizlilik. **H:** Node/Chromium regresyonu. **I:** CPU/FRAME. **J:** Android/WAN/Render NOT RUN. Hepsinde TAMAM/KISMEN/BLOKE/FAIL/NOT RUN ve gerçek ham kanıt. Bir kapı güvenli kanıtla kapanmadıysa ana yayın kabulü açık kalır.

- reports/codex/SAVE8-GENEL-ONARIM0-SONUC.md: sabit taban ve bitiş HEAD, PR95/94/106 kaynakları, T0 alan sınıfları, 500/42 gün 5400/5430/6090, TD7 ve TE4, çözüm kodu, eski v8, N/R/R2, ilk farklı alan/tick, kalan format kararı, test tabloları ve tüm NOT RUN.
- reports/codex/SAVE8-GENEL-ONARIM0-DEVIR.md: ne tamam/ne bloke, gerekli veri alanı/format kararı, yeniden üretim komutları, SHA/PR/Render durumu.
- reports/codex/evidence/save8-genel-onarim0/: eski/aday gerçek JSON diff, ilk yarım gün, ay 181, RNG, ekonomi ledger, savaş defteri, uzun kampanya, MP ve CPU ham logs; research/save8-genel-onarim0/ ve tests/ altında tekrar çalıştırılabilir gözlem/test araçları.
- CODEX-SON-RAPOR.md rapor bağlantısı; RELEASE-MANIFEST.json yalnız güncel runtime dosya SHA, python3 tools/verify-release.py doğrulanmış PASS. Draft PR uygulama dalı claude/stars-save8-genel-onarim0 → görev dalı claude/stars-save8-genel-onarim0-gorev. Main, Render, ZIP, tag, ücretli işlem değişmez.
- Kod testlenemiyorsa veya yeni kalıcı alan kararı gerekiyorsa PR yine dürüstçe hazırlanabilir; başarısız kısmı TAMAM diye raporlamak, gerçek kullanıcı onayı olmadan Save8'i değiştirmek kabul edilmeyecek.

**Bitiş hedefi:** STARS'ta kaydet/yükle gerçek ekonomik/filo/savaş/AI geleceğini değiştirmesin. Eksik tarihî _reach verisi eski v8'de bulunmazken garanti uydurma; kanıtlanabilir en geniş güvenli onarımı gerçekleştir, sürüm/şema onayı gerektiren tasarımı açıkça ayır.
