# STARS — STRATEJİK-TALEP.1
## AI araştırma önkoşulları → gerçek stratejik ihtiyaç → meşru tedarik → fiziksel teslimat → özel üretim

**HEDEF MODEL:** Claude, yüksek düşünme/derin kod incelemesi.  
**İŞ TÜRÜ:** Uygulanabilir oyun kodu + dar ve gerçek kabul testleri + doğal kampanya + multiplayer + rapor + taslak GitHub PR.  
**İŞ KURALI:** Kullanıcı manuel test yapamıyor. Yalnız kanıtlanmış işleri tamamlandı diye işaretle.

### DEĞİŞMEZ KAPSAM SINIRI

**YALNIZ** `sarsiss12-dot/Star` GitHub deposundaki **STARS tarayıcı tabanlı 4X uzay strateji oyunu**. STARS **kitabı**, roman/hikâye metinleri, kitap projesi, başka herhangi bir depo veya Dun & Dun **YASAK KAPSAM**. Başka depoyu arama, klonlama, okuma veya düzenleme. Depodaki roman/kitap/lore dosyalarına dokunma. `main` merge, rebase, force-push ve canlı Render deploy yapma. Başka geliştirme PR'larının kapsamını bu görevle karıştırma.

## 1) BAŞLANGIÇ, KANONİK TABAN VE YENİ DAL

Depo: `sarsiss12-dot/Star`.

Bu belge: kökte `STRATEJIK-TALEP1.md`, dal `claude/stars-stratejik-talep1-gorev`. **Bu görev dalı yalnız talimatı taşır; kod geliştirmesini üzerinde yapma.**

En yeni stratejik kaynak pilotunun doğrulanan dalı:
`codex/stars-stratejik-kaynak-pilot0`, PR #87, HEAD `4631475d0f0a4883e713e0755e7ffb0b22877900`.

Pilotun son çalışma zamanı commit'i:
`595d9e9af86ac8817ba096dfd64073d81bb35b86`.

PR #87 **taslak ve KISMEN**. 96h10p57 / MP.8.9b56 oyun kimliği korunuyor, yeni yayın ZIP'i yok. Save8 v8, multiplayer paket 4, protokol 1. Kanonik önceki oynanabilir p57 `320bb9c853f058384922a8b97a9fbc3ce6959c27`.

Önce dalın ve görev dosyasının HEAD'ini doğrula. Başka kişi ilerlettiyse yeni commit farkını incele, mevcut işi ezme. Yeni çalışma dalı:
`claude/stars-stratejik-talep1`.
Başlangıç olarak görev dalının doğrulanmış en yeni HEAD'ini temel al; görev dosyasını çalışma dalında koru. GitHub PR'ını bu geliştirme dalından, görev dalına karşı taslak aç. Oyun paketi kabul edilmeden otomatik sürüm artırma.

**İlk olarak** `AGENTS.md`, `GPT-DEVIR.md`, `CLAUDE.md`, `CODEX-SON-RAPOR.md` ve varsa `AI-RED-KARARLARI.md` oku. Sonra:
- `reports/codex/CODEX-STRATEJIK-KAYNAK-PILOT0-SONUC.md`
- `reports/codex/CODEX-STRATEJIK-KAYNAK-PILOT0-DEVIR.md`
- `reports/codex/CODEX-TICARET-KORIDOR1-SONUC.md`
- `reports/codex/CODEX-TICARET-TEMAS0-SONUC.md`
- `reports/codex/CODEX-TICARET-AI-SONKABUL0-SONUC.md`
- `research/stratejik-kaynak-pilot0/TASARIM.md` ve kanıtları.

Mevcut testlerin ve raporların iddia/kanıt farkını sakla; geçmiş sonuçları gereksiz tekrar üretme.

## 2) NEDEN BU FAZ? SADECE MEVCUT GERÇEK DARBOĞAZ

Stratejik kaynak pilotunda Nulllit ve Aether Gazı için yatak, çıkarma, stok, teknoloji, üretim maliyeti, kısa/uzun fiziksel sevkiyat, otomatik iki AI testi ve host+iki misafir başarılı.

Kontrollü:
- İki AI, sıfır stratejik stokla kendi kararlarıyla çıkarma → 18 hiperhatlık Aether ticareti → 60 Etki ödeme → üç Aether teslimatı → özel reaktör üretimini tamamladı.
- 500 sistem / 30 sıçrama, 72 enerji ve 152,5 oyun günü olan Nulllit rotası gerçek ikmalle doğrulandı; bunun AI ile uçtan uca doğal konvoy olduğu iddia edilmedi.
- Eski sekiz lüks mal, beş klasik kaynak ve sıradan gemi üretimi korunmuştu.

**Doğal 6 kampanyada sıfır stratejik ticaret teslimatı, sıfır özel ürün kullanımı.**
500/23 ve 500/404'te mal çıkaran AI'lar var. Kendisinde dört Nulllit bulunmayan potansiyel alıcıların 311+128=439 **çift-ay** gözleminde **hiçbirinde** Hiperkalkan uygulama teknolojisi bitmemişti; Zırhlı ön araştırması eksikti. Bunlar 439 farklı devlet veya 439 gerçek ticaret fırsatı değildir. Yalnız bir durumda alıcı üreticiyi meşru olarak tanıdı, ekonomik emniyeti geçemedi. Bazı Aether araştırmaları ancak yaklaşık 210–239. aylarda tamamlandı.

Çözülmesi istenen problem: **AI stratejik kaynak çıkarsa da diğer devletler ilgili teknolojik önkoşulları zamanında ve mantıklı biçimde planlamadığından gerçek talep doğmuyor.**

Bu faz genel ticaret araştırması, yeni kaynak kataloğu veya bütün AI'nın araştırma ağacını yeniden yazma görevi DEĞİL.

## 3) KODDA İLK İNCELENECEK SOMUT GÖRÜŞLER

`ai.js`:
- `aiStrategicEconomyReady`, `aiStrategicNeed`
- `aiStrategicSites`, `aiStrategicHabitat`, `aiStrategicSuppliers`
- `aiStrategicResearch`, `aiStrategicBuild`
- `aiTurn`, `aiProfile`, krize duyarlı araştırma / yatırım kararı.

`economy.js`:
- `researchReady`, `researchRoute`, `researchAccess`, `researchPlan`
- `autoResearch`, `availTechs`, `setResearchCurrent`
- bilim branşı, araştırma ilerlemesi, plan ve RNG tüketim noktaları.

`main.js`:
- `STRATEGIC`, `STRATEGIC_IDS`, `TECHS`, `BASE_TECH_IDS`
- `m_nullit`, `m_aether` (çıkarma);
- `f_hiperkalkan` (Hiperkalkan uygulama, `m_zirhli` ve `f_kalkan1` bağımlılığı);
- `f_aether` (reaktör uygulama, `f_sensor` bağımlılığı);
- `nullit_ocagi`, `aether_ayirici`, `aether_reaktor`, `hzir`;
- galaksi yatağı ve meşru bilinirlik.

`commerce.js`:
- `aiStrategicTrade`, `aiStrategicPlayerOffer`, `aiStrategicNeed`
- `strategicLogistics`, `aiStrategicSuppliers`, `route`, `freightPlan`, `aiValue`
- aylık **96 rota bütçesi** ve ekonomik kapılar.

İlk doğrulanacak iki önemli hipotez:
**H1:** `aiStrategicResearch(e,branch)` yalnız `researchReady` doğru olan teknolojiye bakıyor; ihtiyaç duyulan `m_zirhli` gibi **ön koşul teknolojilerinin uzun vadeli zincirini** stratejik hedef adına planlamıyor. `autoResearch` uygun olan klasik teknolojileri farklı önceliklerle seçiyor. Kanıtla, en dar değişiklikle düzelt.

**H2:** `aiStrategicTrade` için `buyer.techs[material.apply]` ve `aiStrategicEconomyReady` ön şartları mevcut. Araştırma tamamlanmadan alıcı kaynak talebi kurmuyor. Önceden yasal tedarikçi keşfetme/izleme ve lojistik hazırlık yapılabiliyor mu, buna ihtiyaç var mı, gerçek kayıtlarla ayır.

**H3 (ikincil):** AI `eta>150` ise reddediyor; oyuncunun 30 sıçrama/152,5 günlük doğrulanmış rotasıyla aynı ücret, ilk teslim ve varış süresi hesaplarını karşılaştır. 150 sınırını refleks olarak artırma; ekonomik getiri ve amaca uygun süre kanıtı varsa en küçük dar çözümü yap.

## 4) BİRİNCİ TESLİMAT: ÖNGÖRÜLÜ ARAŞTIRMA ZİNCİRİ

AI için, **bilinen ve ekonomik olarak anlamlı stratejik malzeme fırsatından hedef teknolojiye kadar** sınırlı önkoşul planlaması yap.

Örnek mantık:
- Bir AI'da gerçek Nulllit yatağı veya meşru biçimde bilinen ve ulaşılabilir/satılabilir üretici var.
- AI'nın mevcut ekonomi, savaş gücü, araştırma maliyeti, alternatif sıradan gemi seçenekleri ve lojistik koşulları değerlendirilir.
- Stratejik fayda yeterliyse `f_hiperkalkan` hedefi için gerekli `m_zirhli`, `f_kalkan1` vb. bağımlılıkları `researchRoute` / mevcut teknik plan altyapısıyla sıralanır.
- Henüz `researchReady` olmayan hedef tamamen unutulmaz. Fakat **sırf Nulllit var diye bütün AI'lara pahalı Zırhlı ağacını zorla araştırttırma**.
- Aether için `f_sensor → f_aether` hattında, orta oyun araştırma maliyeti ve gerçekten karşılanabilir tedarik dikkate alınır.
- Çıkarma teknolojisi ve uygulama teknolojisi **iki ayrı amaç**: üretici her zaman kendisi kullanmak zorunda değil; alıcı, sahip olmadığı yatağı üretmek zorunda değil.
- Araştırma hedefi gerçekleşince özel bina/gemi üretimi emri veya gerçek tedarik tetiklensin. Tamamlanmadan kaynak satın almak ancak makul zaman, fiyat, gerçek stok, imkânsız rota ve bloke edilmiş rezerv riskleri hesaplanırsa plan düzeyinde düşünülmeli; oyun dışı teslim varsayılmasın.
- Uzmanlaşma, kişilik/doktrin, ekonomi, kriz, askerî öncelik ve alternatif maliyet korunmalı.
- AI'nın özel teknoloji planı için tüm AI'ların her ay bütün araştırma ağacını taraması yasak. Var olan araştırma durumunun tekrar kullanımını, sınırlı değerlendirme zamanını ve deterministik sıralamayı kullan.
- Yeni araştırma hedef belleği gerekiyorsa Save8 ve geriye uyumluluğu araştır; mümkünse mevcut plan belleğini kullan. Her kare veya her yarım günde yeni RNG tüketme.

**Hedefli testte** `m_zirhli` başta eksik olsa bile, bir AI uygun ekonomik koşullarda teknolojilere doğru sırayla ilerlesin; alternatif koşulda aynı AI stratejik hedefi reddedip klasik araştırmasını sürdürebilsin.

## 5) İKİNCİ TESLİMAT: GERÇEK TEDARİKÇİ GÖRÜNÜRLÜĞÜ VE GÜNCELLEME

Mevcut `aiStrategicSuppliers` görünür sensör, sistemde gerçek tarama, çalışan tesis, diplomatik engel ve ilişki şartlarıyla dar kapsamlı. Bunlar bilgi güvenliği için önemlidir.

Ölç:
1. Kaynak yatağı AI için hiç bilinmiyor.
2. Yatak biliniyor ama satıcının sahipliği/tesisi bilinmiyor.
3. Satıcı biliniyor ama mevcut sensör bunu canlı görmüyor.
4. Bilinen satıcıyla meşru temas var, fakat geçerli liman/rota yok.
5. Rota var ama ara ikmal/izin yok.
6. Rota var ama tedarikçi gerçek stok/fiyat/Etki eşiklerini geçmiyor.
7. Stok + rota + fiyat var fakat alıcıda teknoloji/plan eksik.

**Bilgi eşikleri** her durumda ayrı olmalı. Yalnız canlı sensör geçici olarak kaybolduğunda, önceden meşru taramayla öğrenilen ticari kaynak bilgisinin tamamen unutulmasının yanlış olup olmadığını kontrol et. Doğrulanmış tarihsel keşif kaydı varsa bunu kullanmak mümkün olabilir; **gizli güncel stok veya üretim verisini** asla açma.

AI başka devletin gerçek stokunu gözetleme hilesiyle okumamalı. Teklif, geçerli diplomatik bilgiye veya satıcının meşru ticari ilanına dayanabilir. Böyle bir ilan gerçekten gerekiyorsa minimum kapsamlı, izinli, host otoriteli ve insan onaylı tasarla.

Sensör paylaşımı gizlilik düzeltmesini tersine çevirme, yeni otomatik temas, bedelsiz rota, transit veya gizli liman açma.

## 6) ÜÇÜNCÜ TESLİMAT: TEDARİK → TESLİM → ÖZEL ÜRETİM

Tek gerçek ihtiyaç varsa:
- İlgili alıcı teknik uygulama araştırmasını tamamlamış veya bitiş zamanını güvenilir tahmin etmiş olmalı.
- Kaynak türü ve miktarı `3 Aether` / `4 Nulllit`, üretim kuyruğunda kullanılacak tarif ile eşleşmeli.
- Kendi stok + gerçek üretim + yoldaki kargo + kuyruk iki kez sayılmamalı.
- Satıcı gerçek malzeme üretmiş, onaylanmış miktarı ihraç edebiliyor olmalı.
- İki tarafın diplomatik şartları, liman bilgisi, yasal rota, transit hakları, `t_lojistik`, yakıt, ikmal ve süre uygulanmalı.
- Satıcı ve alıcı meşru birim değerini pozitif görmeli. Gerçek Etki ve enerji bedeli ödenmeli, satıcının özel ihtiyacı göz ardı edilmemeli.
- Kargo gerçek `Commerce` yolu üzerinden hareket etmeli; yüklemede satıcı stoğundan bir kez düşüp varış makbuzunda alıcının stoğuna bir kez geçmeli.
- AI kaynak gelince gerçekten `hzir` veya `aether_reaktor` üretmeli. Yetersiz stokla kuyruk sıkışması yok.
- Aksi ekonomik koşullarda klasik alternatif üretim kullanılsın.

**Ayrı sıfır stoklu, kendi kararlarıyla başlayan kontrollü senaryo** geçsin, fakat bunun dışında **değiştirilmemiş doğal kampanyada** tedarik zinciri izlenmeli. Fikstürde doğrudan kaynak/teknoloji/liman enjekte ederek doğal başarı diye sunma.

## 7) ARAŞTIRMA GECİKİYORSA TEK MİNİMUM ORTA-OYUN KULLANIM SEÇENEĞİ

Önce yalnız araştırma planını ve tedarik kararını iyileştirerek dene.

İki veya daha fazla eşlenmiş doğal kampanyada hâlâ kaynak stoku oluşup alıcı teknoloji için çok geç kalıyorsa, **ayrı ablation kolunda** erken bir **tek** Nulllit tüketim reçetesi değerlendir:
- Mevcut orta oyun gemi/defans sistemine araştırılmış ve üretimde gerçek Nulllit tüketen, dengeli küçük bir varyant.
- Normal korvet/muhrip/zırhlı veya kritik bina, kaynak yokken üretilebilir kalmalı.
- Yeni kaynak türü, dev gemi katalogu, genel modüler gemi tasarım sistemi yok.
- Varyant, teknolojik ilerleme ve satış için gerçek talep üretmeli ama temel ekonomiden kaynak çekerek kriz yaratmamalı.
- Erken tüketim eklenmemiş kontrol kolu ile ölç: üretim artışı ve ekonomi kazancı gerçekten bu reçeteden mi kaynaklanıyor?
- Böyle bir yeni reçete faydalı değilse üretim koduna alma.

Aether zaten daha erken açılan reaktöre sahip; öncelikle onun araştırma zincirini düzelt.

## 8) AŞAMALI UYGULAMA, RAPOR YERİNE KOD

**A.** Mevcut 500/23 + 500/404 kayıtlarında araştırma/tedarik hunisini yeniden üret; ilk ayrışan karar, kaç ay gecikme, stok+teknoloji eşzamanlılığı. Kısa araştırma, tek bir kanıtlanmış karar engeli.

**B.** En küçük güvenli teknoloji-önkoşul planı değişikliğini `ai.js` / `economy.js` içinde uygula. Kötü ekonomili AI ile uygun ekonomili AI karşılaştırması; hedefli test; commit.

**C.** Gerekirse meşru tedarikçi hafızası / ticaret talebi hazırlığını minimal uygula. Bilgi sızıntısı ve AI maliyet kontrolleri; test; commit.

**D.** Doğal kampanyayı ve ilgili Save8'i kontrol/aday aynı başlangıçla yürüt. Eğer hâlâ sıfır talep varsa farklı bir dar kontrol kolunda bir küçük orta oyun kullanımını dene. Faydalıysa commit, değilse reddedilen adayı kanıtla.

**E.** Gerçek AI satın alma + fiziksel varış + özel üretim, Node ve MP kabulü; performans; PR.

Paketin kapsamını yeni 2–4 kaynak, genel 4X diplomasi, federasyon, savaş veya araştırma sistemi yeniden yazımına genişletme. Yeni duyurulan teslimatları rapor yerine koda bağla. Her test için negatif kontrol ve gerçek geçmiş oyun verisi tut. Her aşamayı ayrı commit'le. Kullanım sınırında çalışır durum ve açık engellerle devret.

## 9) ZORUNLU HEDEFLİ TESTLER

T1. AI araştırmada uygulama teknolojisini `researchReady` olmadan seçmeye çalışmaz; doğru önkoşul zincirini gelecekteki hedef olarak izler ve açıldığında sırayla araştırır.

T2. Bilinen üretici / gerçek rota / ekonomik fazla varsa AI kaynak talebine göre araştırma planı kurar. Bilgi gizli veya rota/ekonomi imkânsızsa planı oluşturmaz, klasik araştırma devam eder.

T3. Aether reaktörü ve Nulllit özel varyantı gerçek stokla açılır, tam kaynak maliyeti bir kez düşer; standart gemiler etkilenmez.

T4. Bir AI'nın kendi üretim/çekilmemiş kolonisi ile yabancı satıcının stokları karıştırılmaz; giden ve gelen kargo iki kez sayılmaz.

T5. Geçmişte bilinen tedarikçi ve geçici sensör kaybı durumunda bilgiyi koruma yalnız meşru keşif kadar; üçüncü el sızıntı yok. İnsan gizli stok veya araştırması görülmez.

T6. 149 / 150 / 151 ve 152,5 gün sınır rotaları için karar ile gerçek varış zamanı hesapları ayrıştırılır. Sınır değiştirilecekse net fayda, risk, enerji ve stok yararı kanıtı.

T7. Savaş, embargo, geçiş iptali, korsan kaybı, enerji yetersizliği ve kırık rota teklif/konvoyu reddeder veya mevcut motorla güvenli bekletir. Teleport, bedava Etki veya kaynaktan kopya yok.

T8. AI stratejik kaynak yoksa kriz kaynaklarını ihmal etmez, Nulllit için aşırı Zırhlı yatırımı yapmaz. Bilim ve sıradan gemi üretimi devam eder.

T9. Araştırma, satın alma, gerçek yükleme, varış, özel bina veya özel geminin üretimi aynı host akışında, **gerçek AI kararıyla** doğrulanır. Başlangıç sıfır stratejik stok.

T10. Eski p53 / p57 Save8 ve MP4; eski sekiz lüks mal, klasik ticaret, sensör gizliliği, gerçek misafir onayı ve p57 bozuk teklif/işlem geri alma regresyonları.

## 10) DOĞAL KAMPANYA VE KIYASLAMA

**Aynı yeni stratejik yatak dağılımı ve aynı başlangıç Save8** ile:
- P0 kontrol: PR87 son çalışan kaynak, stratejik AI mevcut.
- P1: yalnız araştırma önkoşulu planı.
- P2: plan + meşru tedarik hazırlığı.
- P3: gerekiyorsa tek orta oyun tüketim reçetesi.
- Kıyas için eski p57 arşivi, ama doğal farklı ürün şemasını doğrudan nedensel P0 karşılaştırması diye kullanma.

Minimum:
- 100 sistem / 9 AI: tohum 11, 99, 404, 120 ay; gerekirse birinde 240 ay.
- 500 sistem / 16 AI: tohum 11, 23, 404, 120 ay; **23 ve 404'te en az 180 aya kadar** izle; doğal AI kullanımındaki gecikmenin oyun süresine bağlı olduğunu açık belirt.
- Kullanıcının zaten denenmiş dünyalarını kökten yeniden kurma; eski Save8 gerektiğinde kontrol amaçlı kullan.

Her koşuda şunları tut:
- Kaynak yatağı/tarama ve meşru ticari tanışıklık.
- Çıkarma araştırması, uygulama araştırması, eksik ön koşullar, seçilen sıradaki teknoloji.
- Çalışan üretici, stok ve gerçek yoldaki sipariş.
- Eşzamanlı stok+hazır alıcı; gerçek **fırsat çiftleri**, tekrar eden çift-aylar ayrı.
- Liman, ikmal, geçiş, güvenli rota, ETA, 150 gün eşiği, ödeme ve kâr.
- Satın alma teklifi/kabul, fiziksel yükleme/teslim, özel ürün.
- Ekonomi krizi, AI araştırma verimliliği, savaş gücü, koloniler, ölen devletler, bilim filosu kaybı, federasyon yoğunlaşması ve klasik ticaret.
- AI başına fayda ve kaçırılan üretim fırsatı.

**Birinci başarı:** Gerçek doğal kampanyada makul koşullarda en az bir AI-AI stratejik konvoyun teslim edilmesi ve malın araştırılan özel üretimde gerçekten kullanılması.

**Güçlü başarı:** En az iki farklı doğal tohumda bu zincir, veya bir doğal tohum + farklı, değiştirilmemiş doğal Save8 devamında kanıt ve tekrarlanabilir ekonomik kazanç.

Doğal 120 ayda sıfır sonucu alan kapsamı genişletmek için bahane yapma; teknoloji zaman ufkunu uzat ve gerçek ilk nedenini göster. Yapay fırsat yaratıp PASS iddia etme. Kod değişikliği doğal testi etkisiz bırakıyorsa dürüstçe KISMEN veya YAYIN BLOKE.

## 11) MP, SAVE8, NODE VE PERFORMANS

- Gerçek yerel Chromium ve üretim relay, host + iki misafir. İnsan araştırması/tedariki/teklif ret-kabulü, uzak misafir, AI-AI, konvoy ve özel inşa.
- 100/9 8 dakika, 500/16 15 dakika, misafir harita donması ve filo hareketi; yeni Save8 → relay yeniden başlatma → yeni oda → aynı devlet.
- Host tek yetkili. Misafir dünyanın gizli stratejik stokunu, araştırma hedefini, pazar teklifini veya keşfedilmemiş yatağını görmez. Tek ödeme, tek teslim ve farklı oyuncu adına asla onay verme.
- Fiziksel Android/LAN/uzak internet/Render otomasyonla yapılmıyorsa NOT RUN.
- Node son referans: 258 paket, **6.903 PASS / 46 tarihsel FAIL**, ayrıca **10 tarihsel NOT RUN**. Paket bazında yeni deterministik regresyon kesinlikle yok. Failing testleri keyfî dışlama, timeout artırma veya beklentiyi gevşetme.
- p53/p57 Save8, mevcut pilot Save8'leri, stratejik konvoyun yoldaki yükü, eski kayıt ile karşılaştırma. Eski dünyada P0 ile Save8/RNG eşdeğerliği, yeni dünyada aynı adayın kendi tekrarında bayt/RNG eşdeğerliği. Oyun davranışını gerçekten değiştiren eski/adaya mutlak RNG özdeşliği talep etme; ilk ayrışmayı raporla.
- 100/9 ay120, 500/16 ay120 ve ay180 eski Save8; ayrıca gerçek aktif stratejik Save8; ABBA ve A/A, yeterli ısınma/tekrar. Gürültüyü saklama. **Doğrulanmış p95 %5'ten fazla gerileme yok.**
- En az bir çoklu eşzamanlı stratejik konvoy CPU stres senaryosu; PR87'de NOT RUN olan bu boşluğu gider.
- `perf` / Save8 / MP / PWA kazanımlarını koru.

## 12) GİTHUB TESLİMİ VE YAYIN KARARI

Geliştirici dalına kod, test, kanıt, rapor commit'lerini gönder. Görev dalı sadece talimat taşısın. PR tercihen taslak, tabanı görev dalı ve kaynak HEAD kayıtlı olsun. `main` merge ve canlı dağıtım yok.

Sonuç raporu **`AGENTS.md` sözleşmesini koruyarak**:
`reports/codex/STRATEJIK-TALEP1-SONUC.md`.
Devir:
`reports/codex/STRATEJIK-TALEP1-DEVIR.md`.
Kanıt:
`reports/codex/evidence/stratejik-talep1/`.
`CODEX-SON-RAPOR.md` bağlantısını güncelle. Claude geçmiş geliştirme stili için istersen `reports/claude/` altına kısa çapraz bağlantılı devir de ekle, fakat iki çelişen nihai rapor oluşturma.

Kabul edilmemiş ekonomik prototipi yayımlama. Doğal ekonomik fayda kanıtı, Node, MP, Save8 ve performans geçerse kanonik sürüm yükseltmesini incele; önceki p57 kimliğini sahte p58 diye değiştirme. Yayın yapılacaksa BUILD_ID, PWA, manifest, deterministik ZIP, SHA256, CRC32, verify-release ve MP paket uyumluluğunu doğrula. Aksi hâlde p57 oynanabilir olarak kalsın, açıkça `KISMEN` veya `YAYIN BLOKE`.

## 13) SONUÇ RAPORUNDA MUTLAKA YANITLA

1. Gerçek önceki darboğazın kaçı teknolojik önkoşul, kaçı bilgi, rota, fiyat, süre veya kaynak stoku?
2. AI hangi ön koşul araştırmasını nasıl önceliklendirdi, klasik teknoloji ve ekonomi zarar gördü mü?
3. Hangi gerçek devlet/tohum/günde stratejik satın alma kararı değişti?
4. AI kaç gerçek stratejik kargo gönderdi, kaçı teslim etti, kaçı özel bina/gemide tüketildi?
5. 500/23, 500/404 ve 100/11 eski/adayı hangi ortak ayda kıyaslandı? Doğal 180/240 ay sonuçları nedir?
6. 150 gün sınırı gerçek teslim ve faydaya göre incelendi mi; gereksiz değiştirildi mi?
7. Stratejik malzeme için erken ikinci tarif gerekli miydi? Ayrı kontrol kollarıyla kanıt var mı?
8. Filo gücü, ekonomik kriz, AI araştırma, kıtlık, federasyon, koloni, klasik teslimat zarar gördü mü?
9. MP, Save8, gizli bilgi, Android görünüm, Node ve çoklu konvoy performansı nasıl?
10. `TAMAM`, `KISMEN` veya `YAYIN BLOKE` kararı; son HEAD, PR, geliştirici dalı, varsa ZIP hash'i?

**NİHAİ TALİMAT:** STARS kitabına veya başka depoya kesinlikle dokunma. Bu fazda yeni stratejik malzeme kataloğu üretme; önce mevcut Nulllit/Aether sisteminin doğal oyunda AI tarafından ekonomik olarak kullanılmasını sağla. Çalıştığı yalnız kontrollü testle değil, gerçek doğal oyun kanıtıyla görünmeli. Dar kod değişikliği, negatif test, doğal karşılaştırma, MP ve rapor sırasını uygula.
