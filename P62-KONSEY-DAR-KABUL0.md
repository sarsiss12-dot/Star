# STARS — P62-KONSEY-DAR-KABUL.0
## P61 dar Konsey hata düzeltmesini geniş reformla karşılaştır, P60 fiziksel ticaretini koru, enerji/savaş/perf ve TAM regresyon kabulü

**Yürütücü: OpenAI GPT / Codex, HIGH düşünme.** Bu görev Claude'a devredilmeyecek.  
**Repo: yalnız `sarsiss12-dot/Star` — STARS JS/Canvas/PWA uzay strateji oyunu.**  
**Gereken iş:** Kanonik kaynak doğrulama → A/B/C nedensel karşılaştırma → en küçük güvenli ürün düzeltmesi → gerçek doğal + kontrollü simülasyon → Save8/MP/Chromium/Node/performans → GitHub taslak PR + Türkçe rapor.

**Kullanıcı talebi:** Yeni gezegen veya ticaret özelliği EKLEME. P61'in gerçek Konsey hatalarını koru. Dar düzeltmeyi geniş gündem reformuyla karşılaştır, P60'ın çalışan ticaretini koruyan en küçük değişikliği seç. Enerji/savaş dengesini, büyük galaksi performansını ve P61'de yarım kalmış tam Node regresyonunu doğrula.

## 0. Başlangıç, yetki, dal ve çalışma politikası

- Önce `AGENTS.md`, `GPT-DEVIR.md`, `CLAUDE.md`, `CODEX-SON-RAPOR.md`; sonra P60/P61 sonuç ve devirleri, P61 ham kanıtları, ilgili test kaynaklarını oku. `CLAUDE.md` yalnız proje devri; bu görevin yürütücüsü Codex.
- **P61 doğrulanmış taslak PR #92:** `codex/stars-p61-konsey-borsa0` son PR HEAD `f10a4924fb7813cae3c6a518157f218d7d3979cc`; son çalışma zamanı commit `e5eae13ceead43a159d56059e5c2333045d6b0d8`. Kaynak dal ilerlediyse önce yeni commitleri ve sonuçları karşılaştır. PR #92 henüz main'e alınmadı ve taslak.
- **P60 sabit pozitif taban:** `claude/stars-p60-borsa-dogal-kabul0`, HEAD `8efcd52d14960c2a22788056c6d0a45e716faa3c`, taslak PR #91. Claude adlı bu eski dal sadece REFERANS; görevi Claude'a göndermeyeceksin.
- **P59 kod ve ticaret güvenliği:** PR #90 `claude/stars-p59-borsa-ilan0`; P58 yayın adayı PR #89. Bütün zincir taslak; ana dala alınmış/yayınlanmış varsayma.
- **Bu görev belgesi** `P62-KONSEY-DAR-KABUL0.md`, dal `codex/stars-p62-konsey-dar-kabul0-gorev`. Görev dalının güncel HEAD'ini doğrula.
- **Kod için AYRI uygulama dalı:** `codex/stars-p62-konsey-dar-kabul0` — görev dalından aç. Kodu görev dalında değil uygulama dalında geliştir. Görev dalını hedefleyen DRAFT PR aç. Başka Codex projesiyle/oturumuyla karıştırma.
- `main` merge YOK, rebase/force push YOK, Render dağıtımı YOK, canlı sunucu/harici servis değişikliği YOK, eski PR #89–#92'yi kapatma/birleştirme YOK. Başka depo, STARS romanı/lore dosyaları, Dun & Dun: Abyss, Trench Crusade kapsam dışı.
- Ürün sürümü başlangıçta hâlâ **96h10p58 / MP.8.9b57**, Save8 v8, MP paket 4, protokol 1. Bütün kapılar geçmeden yeni sürüm, ZIP, etiket veya oynanabilir yayın hazır iddiası yok. Önceki release ZIP ve manifest kanıtlarını bozma.
- Bazı çalışmalar uzun sürebilir: önce temel hedefleri doğrula, dar kanıt üret, ardından testlere geç. TESTİ YAPMADAN PASS yazma. Kısmi ilerleme varsa KISMEN/BLOKE raporla; otomatik çalışma izinlerini aşma.

## 1. P61'den doğrulanmış gerçekler — değiştirmeden önce yeniden üret

P61 sonuç raporunda (`reports/codex/P61-KONSEY-BORSA-ONCELIK0-SONUC.md`):
- P60 doğal 10 galaksinin **1/10**'unda borsa açıldı: **500/123, 153. ay, 25 AI–AI imza, 341 gerçek kargo teslimi**.
- P61 geniş reformunda **2/10** doğal galakside açıldı: **100/42 ay 161, 284 teslim** ve **500/404 ay 165, 2 teslim**. Buna karşılık P60 pozitif **500/123'te 240 ay boyunca borsa açılmadı**, **0 teslim**. Toplam **341 → 286** (iki kolun oyun ömrü ve siyasi şartları farklı; bunu sabit mekanik regresyon sayma, açıklanacak kalite sapması olarak ele al).
- P61'in yalnız **kampanya ile yanlış teklifin bağını düzelten deney kolunda** 500/123'te **171. ayda borsa**, **339 teslim** vardı. Bu deney eksiksiz güvenlik adayımız diye varsayma: tekil sponsor/backer oyu ve geçersiz kampanya için 3 aylık yeni pencere hataları ayrıca korunmalı.
- P61'deki kesin hata düzeltmeleri: (a) oylama başka yasayı gündemden silmez, (b) destekçi/sponsor iki kere oy kullanamaz, (c) geçersizleşen kampanya başka yasayı anında geçiremez, yeni yasa kendi 3 aylık kampanyasını alır ve eski ikna/Etki aktarılmaz, (d) Save8 yükleyince kampanya/teklif bağı aynı anahtarla korunur; insan ve host yetkisi sağlam.
- P61'in **geniş politika** değişiklikleri ayrı konu: destekli tekliflerin 36 ay yerine yaklaşık iki Konsey oturumu + 3 ay korunması, en az 2 backer'lı olağan teklifin yaş önceliği, ardışık parya öncelik istisnası, kuyruk dolunca yer değiştirme, konuşmacı/destek yaşının sıfırlanmaması. Bunlar Konsey'in savaş, yaptırım, araştırma ve borsaya ne zaman karar verdiğini değiştiriyor.
- P61 `diplomacy.js` çalışma zamanı tek önemli oyun dosyası değişikliği; son PR commit'i rapor/CPU kanıtlarını da içeriyor. Referans kodu ve `research/p61-konsey-borsa0/*` tanı/deney araçlarını tekrar kullan, ölçüm için dosya yolunu doğrula.
- P61 raporunda hedefli Node **7/0**, yerel Konsey host+2 misafir **3/0**, MP kabul **86/0**, mobil Chromium **18/0**, PWA **27/0**; bunlar eski çalışma zamanlarına ait kanıtlardır. Tam `node tests/run-all.js` **yarıda kesildi**, P61 için tam PASS/FAIL/NOT RUN listesi YOK. Bu açık kapı mutlaka kapatılacak.
- P61 ilk CPU'da 500/16 kapalı p95 **+%9,09**, doğal açık **+%5,06**; tekrar N=24'te **−%1,70** ve **+%2,76**, ama A/A gürültüsü yaklaşık **±%9–11**. P60'ın P59'a karşı borsa açık p95 **+%6,24** ölçümü de hâlâ açık risktir. Gürültüyü regresyon veya kabul diye yorumlama.
- P61 Save8/RNG ilk ayrışma (500/123 60. ay kaydından) ilk SHA ay 68, ilk RNG ay 81; politik karar farkından kaynaklanıyor, ancak gözlemci doğruluğu ve tekrar edilebilirlik korunmalı.
- P58'e geri dönüşte bazı P59/P60 borsa sözleşmelerinin `waiting` kalma sorunu çözülmüş değil. Bu görevin kapsamına girmiyor, saklama.

## 2. EN ÖNEMLİ FAZ — üç kanonik A/B/C kolunu AYNEN ölç

**ÖNCE** en küçük çalışabilir, birbirinden bağımsız sabit Git SHA'lı dört referans oluştur; test kollarını tek dosya içindeki bayraklarla aldatma:

**K0: P60 referansı** `8efcd52d14960c2a22788056c6d0a45e716faa3c`.

**K1: DAR HATA DÜZELTMESİ** — P60 kodunun üzerine SADECE kanıtlanmış Konsey doğruluk düzeltmeleri (başka yasa silmeme, sponsor/backer tek oy, geçersiz kampanya için kendi 3 aylık pencere, Save8/MP deterministik yeniden bağlama). P61'in geniş gündem öncelik reformunu otomatik taşıma. P61 raporundaki `deney/` dar kolu ölçüm referansı olabilir ancak aynı kapsamda değilse farklı kola ayır. K1 için sabit SHA üret; dar kolu P60 üzerine ayrı deney dalı/immutable çalışma kopyası olarak üret; önce bu koldaki fail testlerin geçişini doğrula.

**K2: P61 GENİŞ POLİTİKA** — P61 son doğrulanmış oyun kodu `e5eae13ceead43a159d56059e5c2333045d6b0d8` (ve rapor HEAD `f10a4924...`). Kuyruk adaleti, iki backer yaş avantajı, ardışık parya kuralı dahil.

**K3: YALNIZ KANITLA GEREKİRSE SEÇİLMİŞ MİNİMAL EK** — K1, gereken doğruluğu sağlıyor ama bütün doğal galaksilerde siyasi gündem kilitleniyorsa, yalnız spesifik ölçülen sorun için tek küçük ve genellenebilir öncelik adımı ekle. K3 zorunlu değil. “Borsa açılmalı” diye borsaKur özel ayrıcalığı, otomatik yasa veya siyasi hile ekleme. Yalnız gerçekten gerekliyse ekstra kod.

Her kol için kod SHA'sı, değişen işlevler, kod satır kapsamı, gözlemci hash'i ve oy davranışı aynı tabanda sabit. K1'i P61'in geniş siyaset ayarlarını koruyup yalnız etiketini değiştirerek “dar” saymak YASAK.

**Karar mantığı:**
1. **Doğruluk (veto)**: Her doğruluk hatası kapalı olmalı; bir yasaya ait kampanya diğer yasayı tüketemez; çift oy ve hayalet ikna sıfır; ilk yasa/gerçek kriz/parya insan oy yetkisi korunur.
2. **Ekonomi ve ticaret**: P60 pozitif 500/123'te **341 teslim** ve K1 deneyindeki **339 teslim** sadece REFERANS, birebir sayıya zorlamak değil. Doğal galakside ticareti sıfırlayan bir politika ancak çok net siyasi gerekçe ve başka tohumlarda anlamlı kanıtla kabul edilebilir. Gerçek fiziki kargo/AI sözleşmeleri korunmalı. P61 geniş reformunun 500/123 kaybını tek tohuma bakarak genelleme ama üstünü de örtme.
3. **Siyasal canlılık**: Üzerine beş etiketsiz yeni yasa yazma. Farklı ülkeler farklı öneri/oy verebilmeli; olağan yasalar sonsuza kadar beklememeli. Ancak P60 gündem sırasını yalnız hızlandırmak için geniş refaktör yapma.
4. **Enerji/savaş**: P60'ın filo enerji maliyeti ve ağı çarpanı aynı; siyasi kararlardaki değişiklikler savaş sayısı/gelir/koloni etkisini ciddi bozuyorsa daha dar kol tercih edilir.
5. **Performans/Save8/MP**: Hedef p95 ≤ +%5, gürültüye karşı tekrar; yeni Node FAIL sıfır; insan ve host kontrolü kusursuz.
6. **En küçük güvenli değişiklik** hepsinde eşit kalitede ise varsayılan kazanan K1. K2'yi ancak açıkça daha iyi güvenli sonuç kanıtlanırsa seç. K3 gerekiyorsa çok sınırlı, gerekçeli tut.

## 3. Doğruluk testleri — P61'in düzelttiği bug'lar geri gelmeyecek

P61 `tests/p61_konsey_borsa_test.js` ve yeni ayrıştırılmış K1 testleri:
- Aktif Konsey kampanyasının ilk yasa `ticaretStd` veya gerçek kriz `birlesme` sebebiyle farklı yasa seçmesi durumunda oylanmayan teklif **silinmez**, orijinal teklifin yaşı/sponsoru/backer'ı kanonik kalır.
- Geçersiz parya/ambargo/hedefli yasa: eski kampanya feshedilir, yeni teklif kendi `CAMPAIGN_MONTHS=3` penceresine girer; eski Etki/oy/ikna sonuçları taşınmaz; insan oyuncunun beklediği yasa habersiz değişmez.
- Aynı sponsor/backer için tek EVET veya tek HAYIR; vasal ağırlığı aynı oy iki kez saymaz; iki farklı destekleyici gerçek iki ağırlık kullanabilir.
- Seçilen yasa gerçekten oy alıp geçerse `borsaKur` açar, geçmezse açmaz. AI yalnız ekonomik ihtiyaç + liman/temas yeterliyse gündeme taşır; insan adına konuşup EVET/HAYIR kullanmaz.
- Başarılı/başarısız parya, Savaş Yasağı, Serbest, ticaretStd, hedefli yasa, normal teklif, önceki ret cooldown; her biri siyaset kurallarına uygun ve hiçbir gizli yeni RNG isteği yok.
- Gündem 6 slot, sponsor ölü/ayrıldı, geçmiş Save8 kayıtlarını restore, boş/bozuk teklif, mükerrer backer, MP değişen host/reconnect, iki insan ters oy, aynı oylamaya iki komut, bekleyen kampanya → kaydet/yükle → aynı sonuç.
- K0'ın eski davranışı her test için NEGATİF kontrol; K1, K2 karşılaştırması pozitif. PASS ve FAIL hangi davranıştan kaynaklanıyor tablo yap, basit “birleşik paket geçti” yetersiz.

## 4. Doğal galaksi deneyleri: doğru karşılaştırma

**Müdahalesiz/doğal:** `P59_FORCE_BORSA`, manuel yasa, AI stok/liman bilgisi ifşası veya gizli bayrak yok. Sabit tohumlar **11,23,42,123,404** × **100 sistem/9 AI** ve **500 sistem/16 AI**, **240 ay**, gerekirse 300. Eğer oyuncu devleti elenirse gerçek durdurma ayını kaydet, ay 240 icat etme. K0/K1/K2 (ve aday K3) aynı parametreler ve sabit başlangıç. Konsey oluşma ayı, konuşmacı, sponsor, backer, teklif yaşı, aday sıralaması, kampanya yasası, oy ve ret, kim yasayı önerdi ve geçti, borsa açılma, teklif ve AI–AI sevkiyat sayıları, varış gerçek makbuzları, mal miktarı, kayıp, ETA/sıçrama, stok/etki ücretleri kaydet.

**Birincil pozitif çiftler:**
- 500/123: K0 **153. ay borsa / 341 teslim**, P61 K2 **borsa yok / 0 teslim**, P61 deneyinde yalnız kampanya bağı onarımı **171. ay / 339 teslim**; bu farkın hangi siyaset eyleminde başladığını ay ay ayrıştır. K1'in bağımsız yeniden üretimini nihai sonuç olarak kullan.
- 100/42: K0 **borsa yok**, K2 **161. ay borsa / 284 teslim**; K1'de geçersiz kampanyanın düzeltmesi yeterli mi? Kriz/parya davranışı doğru mu?
- 500/404: K0 **borsa yok**, K2 **165. ay / 2 teslim**, fakat oyuncu 170. ayda elendi; yalnız kısa süreli pozitif. K1'de hangi kararın etkisi? 171 sonrası veri varmış gibi davranma.
- Negatif/kalite: 500/11 P61 gemi **1.147→932**, koloni **238→205**; 500/23 kriz devlet farkı; 100/11 savaş **12→5**; 500/404 savaş **5→10**. Bunların tekil kaotik sapma mı siyasi sistematik değişim mi olduğunu araştır.
- P61 geniş reformun 10 doğal galakside borsa açılma oranı **2/10**, teslimat toplamı **286**. Bu sayı ortalama “teslimat verimliliği” sayılmaz; açılan farklı evrenlerde ve farklı sürelerde farklı ticaret fırsatı var. Kişi başı/aktif borsa ayı başı varış ve ekonomik etkiyi de hesapla.

**KONTROLLÜ:** borsa `P59_FORCE_BORSA=24` ile açılabilir; sadece Commerce/P60 regresyonu için. K0/K1/K2 en az 100/123 ve 500/123'te 120 ay; P61 kontrollü 100/123 **25 imza / 320 teslim**, 500/123 **13 imza / 156 teslim** pozitif kayıtlar. Kontrollü sonucu DOĞAL borsa başarısı saymak YASAK.

**Plasebo/kararlılık:** En az **beş** plasebo/alternatif yalnız-RNG çekim zamanı, en az 500/123 ve problemli 500/11 veya 500/404; sabit Save8 çıkışını ve ilk ayrışmayı not et. Kaotik savaş dünyasında tek tohum farkı nedeniyle siyaset mekanizmasını gereksiz büyütme.

## 5. Enerji, savaş ve AI ekonomik kabulü — mevcut formül değişmeyecek

Bu faz **`tradeInfo` gelirini, `empireIncome` enerji çarpanını, filo bakım veya savaş ilanı maliyetini DEĞİŞTİRMEYECEK**. Ama yeni Konsey kararının sonuçta bu sistemleri bozup bozmadığını özenle ölç:

- Devlet bazında aylık enerji net gelir ve stok, aylık filo bakım enerjisi, ticaret ağından enerji katkısı, kargo ile alınan/satılan enerji, gerçek Etki ilan bedeli, anlaşma iptali ve konvoy kaybı. Toplam enerji stokunu tek “üretim” sanma; gemi yakıtı/gider ayrımını göster.
- Savaşa giriş için mevcut enerji rezervleri, savaş ilan eden AI devlet sayısı, gerçek savaş sayısı ve süre, filo gücü, koloni sayısı, teknoloji, kıtlık/kronik açık, kriz ve Konsey yaptırımı.
- K0/K1/K2 için aynı sabit seed/ay (60,120,168,180,240) tabloları; 500/123 ay 173 zincir savaşını ve P61 500/11 düşüşünü ay/karar bazında açıklamaya çalış.
- Plasebo bantları “güven aralığı” değildir; P61 raporunda 500/123 180. ay net enerji **P60 11.549,66**, beş plasebo **12.347–20.385**, geniş P61 **20.430** idi. Bu tek sapmadan borsa gelirine kesin nedensellik çıkarma. Tekrarlı dünya ve savaş logunu birbirine bağla.
- **Karar:** Gerileme kanıtlanırsa siyasi değişikliği DARALT. Ekonomi/askerlik formülünü ölçüm yapılmadan yeniden ayarlamak veya bedava enerji eklemek yasak. Kanıtı yetmiyorsa KISMEN işaretle.

## 6. Büyük galaksi performansı — denetlenebilir ve gürültüden ayrılmış

- 100/9 ve 500/16; borsa kapalı, doğal açık, yapay borsa açık, 64 ilanlı yoğun ay, 6 teklifli Konsey kuyruğu, gerçek savaş dönemi; her K0/K1/K2 için aynı donmuş Save8 girdileri, ABBA ve A/A kontrolü, ısınma, sabit çalışan süreç ve tekrarlanabilir deney.
- p50, p95, ortalama, medyan, `agendaTick` / `prepareCouncilVote` / `startCouncilVote` / `Commerce.aiOpportunityTick` iş süresi, dünya işlem kopyası ve heap/memory uygun ise raporla.
- Sırf Node tam suite aynı anda çalışırken ölçülen performansı kabul etme. İmkân dahilinde **N≥48** örnek ve şüpheli/yoğun 500/16 **N≥72**, A/A gürültü bandını aynı makinede ölç. P61 N=16'nın +%9,09 ve N=24'ün −%1,70 farklı çıktığını özel değerlendir.
- Hedef K1/K3 nihai aday vs P60 **p95 en fazla +%5**, ama A/A gürültüsü ±%9–11 ise “kesin PASS” değil `SINIRDA / KISMEN`. Borsa açık senaryoda P60'ın kendi P59'a göre +%6,24 riski sürer; P62'yi “bütün STARS performansı düzeldi” diye pazarlama.
- Yeni genel AI maliyet taraması (O(AI² × sistem)) ve gizli yabancı veri kullanımı yasak; AI okuma-yalnız pencere, PERF.1 / PERF.2 kazanımları bozulmamalı.
- Testin ilk negatif ölçümünü silme. Optimizasyon gerekirse küçük kapsamlı ve sonucu değiştirmeyen caching/guard; ekonominin modelini yeniden yazma.

## 7. Eksik TAM Node regresyonu: P61'de yapılmadı, P62'de MUTLAKA tamamla

P60 tabanı **268 paket, 6.967 PASS, 49 tarihsel FAIL**, bazı eski paketler `tests/helpers/p59-legacy-instant.js` adaptörüyle. P61 tam Node logu **kesildi**; geçen testlere bakıp “tamam” deme.

**Uygulama:**
1. Ürün kodunu / testleri dondur. Tam test koşusunu `STARS_TEST_WORKERS=1` gibi deterministik/kararlı ortamda başlat; `AGENTS.md` ve test aracının önerdiği gerçek süreyi aşmadan, yapay timeout uzatıp PASS üretmeden bütün paketlerin **bitmesini** bekle. Ortam keserse açık NOT RUN, kalan paketleri ayrı kanıtlı seanslarda bitir, toplam sayımını birleştirirken yinelenen testleri çift sayma.
2. P60'ı sabit kökte, seçilen P62 uygulamasını sabit kökte mümkün olan aynı Node sürümü ve ortamda karşılaştır: paket listesi, geçen, FAIL, NOT RUN, timeout, exit code, hata nedeni, işlenen paket sayısı. 49 tarihsel FAIL'in paket ve id bazında aynılığını göster. Yeni FAIL var ise yayın BLOKE; düzeltmeden PASS deme.
3. Adaptörlü ve `STARS_P59_LEGACY_OFF=1` adaptörsüz karşılaştırmayı P60/P62 üzerinde tekrarla. 34 eski paketi adaptör gizliyorsa bunu açıkça not et; adaptör kapsamını yeni P62 testleriyle genişletmek YASAK. Eski paketleri sırf PASS rakamını artırmak için yeniden yazma. Gerçek yeni mekanik istisnaları bulunursa ürün mantığına uygun test ekle.
4. Hedefli testler: `p61_konsey_borsa_test.js`, `p60_borsa_dogal_test.js`, `p60_borsa_dogal_equivalence_test.js` (uygun immutable control root), `p59_borsa_ilan_test.js`, `p59_borsa_ilan_mp_test.js`, `p59_legacy_instant_guard_test.js`, `ticaret_ag2_tx_test.js`, Konsey, diplomasi, federasyon, MP miras paketleri.
5. Sonuç raporuna “tam Node tamamlandı mı?” alanını ve ham konsol + makine/Node sürümü + test sayacı + önceki FAIL farkını ekle. Yarım kalırsa açık BLOKE; başarı sayılarını eski rapordan kopyalama.

## 8. P59/P60 güvenliği, Save8/RNG, MP, mobil regresyon

**Korunacak üç tavizsiz kural:**
- **R1**: normal gönüllü kaynak takası anlık `res`/`tribute` veya `marketTrade` üzerinden yapılamaz. Fiziksel `Commerce` konvoy, gerçek liman, rota, yakıt, kapasite, transit, ambargo ve korsan kaybı. Etki/siyasi tazminat istisnaları yalnız gerçek bağlam.
- **R2**: stok yalnız yüklemede eksilir, varış makbuzu alıcıya bir kez ekler; çift sözleşme/çift yük/çift ücret yok; aylık kontratın her sevkinde gerçek rezerv, iki yönlü mal ve ikmal denetimi.
- **R3**: AI insan adına oylama veya ilan onayı vermez. MP host tek otorite, misafir yalnız komut; görünmeyen stok/liman/rota veya gizli sensor bilgisi görünür olmaz. İlana son onay insanın, yasaya oy insanın.
P60'ın eşleşmede ücret, AI aylık/sabit ilan, 500/16 fiziksel teslimat, 150 gün ETA, 3 sıçramada ikmal (ara limanlarla toplam >3 mümkündür), 16 rota bütçesi, Save8 v8, MP4, PWA ve yatay Chromium UI mekanikleri aynen kalır.

**Save8/RNG:** Eski P58/P59/P60/P61 kayıtlarını güvenli yükle; yeni Save8 alanı yoksa bayt eşdeğerliği; varsa restore/ret açık. Sabit ay 60/67/68/81, ilk siyasi ayrışma noktası; politika öncesi birebir RNG/Save8, siyasetin bilerek ayrıştığı aydan sonra her kolun kendi içinde tekrar oynatımı birebir. Gözlemci cihazı RNG çekemez, mutasyon yapamaz. Aynı ilan/oyun yüklendiğinde kaybolan karşı teklif, kampanya harcaması veya çift onay yok.

**MP/Chromium:**
- P61 `MP8_SCEN=CB` Konsey host+2 misafir, karşıt oylar, yeni kampanya ve borsa açılışının üç tarafta doğru görünümü; önceki pilot 3/0.
- P60/P61 MP `BI,TA,O,T,SG,U,Y,V,SE,Q,TB,TR`, P60 toplam 86/0; ayrı SP yatay Chromium 800×360/844×390/915×412 18/0, PWA 27/0; bu sayıları mevcut gerçek yeniden test olmadan P62 PASS yazma.
- Eksik eski Chromium paketlerini öncelik/yayına etkisine göre koş, kalanları NOT RUN olarak ayır. Gerçek fiziksel Android, uzak internet/LAN, canlı Render test edilmediyse NOT RUN.
- Chromium sıralı koşulsun; relay/MP sırasında çalışan JS'i değiştirme (integrity SHA yeniden bağlanmayı bozabilir). Host + 2 misafir kesinlik/tekrar komut; insan teklif/oy bildirimi açık.

**Sürüm:** Tam kabul olmadan `96h10p58 / MP.8.9b57` kimliğini koru. Yeni sürüm/ZIP gerektirecekse her kapı geçmeden üretme. `RELEASE-MANIFEST.json` SHA ve `tools/verify-release.py`, P60/P61 PERF.1 pin/reviewed guard zinciri doğrulansın.

## 9. Kabul kapıları ve ürün kararı

**KAPI A — DAR KUSUR DOĞRULUĞU:**
K1'de P61'in üç çekirdek Konsey hatası (yanlış teklif silinmesi, çift oy, geçersiz kampanya) kapalı; Save8/host insan oyu aynı; P60 kuralları korunmuş. K0 negatif kontrollerle kanıtlı.

**KAPI B — NEDENSEL KOL KARŞILAŞTIRMASI:**
K0/K1/K2 sabit SHA'lar ve (gerekiyorsa K3) ayrı kodlar; 10 doğal galaksi, pozitif 500/123 ve kalite 100/42/500/404; oy, savaş ve borsa teslim farklarının ilk siyasi ayrışma noktası. K1 ve K2'yi gerçekten farklı test et.

**KAPI C — TİCARETİN KORUNMASI:**
P60 pozitif AI konvoyu, kontrollü 500/16 ve doğal uygun 500/123; ilan AI aylık/sabit, insan son onayı, R1/R2/R3, Etki, yakın/uzak rota kısıtları bozulmadı. Ticaret açılma oranını ayar zorlayarak iyileştirme.

**KAPI D — ENERJİ/SAVAŞ:**
Dünya/ay/AI bazında enerji net stok/gider, savaş eğilimi, filo bakım, koloniler, kıtlık, araştırma; çoklu seed ve plasebo; nedensellik kanıtlanmıyorsa belirsiz, formül değişikliği yok.

**KAPI E — PERFORMANS:**
100/9 ve 500/16 ABBA + A/A, borsa açık/kapalı/yoğun Konsey, N ve p95 net; P60'a göre hedef ≤+%5 veya belirsizlik açık KISMEN. P60 eski +%6,24 sorunu kâğıt üzerinde silinmez.

**KAPI F — TAM REGRESYON / ÇOK OYUNCULU:**
Tam Node suite bitti, önceki tarihsel FAIL ve NOT RUN kıyaslandı; yeni FAIL sıfır; Save8/RNG, MP host+2 misafir, PWA, Chromium ve eski kayıt kabulü kanıtlandı. Tam Node yarım ise F BLOKE, diğer kapılar iyi olsa bile yayın YOK.

**Seçim:** En küçük, doğruluk hatalarını gideren ve ekonomiyi/MP'yi koruyan uygulama kazanır. Görevin sonunda “K1 mi, K2 mi, K3 mü? Neden?” sorusunu sayılarla yanıtla; **üç çekirdek hata düzelmeden sırf P60'ın 341 teslimini tuttu diye K0'ı seçme**. Benzer biçimde “2/10 açılış” uğruna P61 geniş siyaset reformunun 500/123 ticaret kaybını görmezden gelme.

## 10. GitHub teslimi

1. Ürün dalı: `codex/stars-p62-konsey-dar-kabul0` (görev dalı güncel HEAD'inden; eski P61 kodu baz) — minimal seçilmiş kodu, hedefli testleri ve yalnız gereken tanı araçlarını commit et. Deney K1/K2/kontrol kopyalarına SHA ver; deney dalı/değişikliklerini ürün dalına gelişigüzel karıştırma.
2. `reports/codex/P62-KONSEY-DAR-KABUL0-SONUC.md`: K0–K3 matrisi, sabit HEAD/SHA, ilk ayrışma günleri, doğalda 10 dünya, gerçek makbuz, enerji/savaş, N≥48/72 CPU, **tam Node ve adaptörsüz sonuç**, MP/Chromium/Save8, olumsuz sonuç, altı kapı, seçilen tasarım ve tek sonraki adım.
3. `reports/codex/P62-KONSEY-DAR-KABUL0-DEVIR.md`, `CODEX-SON-RAPOR.md`, ham kanıt `reports/codex/evidence/p62-konsey-dar-kabul0/` ve gerekliyse `GPT-DEVIR.md` güncelle. İncelenen önceki p60/p61 dosyalarına referans ver; kopya raporla “tam test” iddiası üretme.
4. GitHub commit/push; görev dalını hedefleyen **taslak PR**; PR bağlantısını, tam son HEAD'i, bütün kapı kararlarını ve PASS/FAIL/NOT RUN durumlarını açıkça bildir.
5. **TAMAM** olmayan kapı varsa yeni ürün sürümü/ZIP/Render YOK. Main'e merge yapma, kullanıcı onayı almadan yayın kararı verme.
6. P62'nin kapsamına **YENİ özellik** (tarihi gezegen uzmanlığı +%10, doğal gezegen buff/debuff, dört stratejik malzeme, uzak ticaret sistemi, yeni borsa ekranı, yeni Konsey kanunu, yeni para birimi, diplomasi/filo revizyonu) eklemek kesinlikle yasaktır.

**Son hedef:** P61'in gerçekten düzelttiği hatalar oyunda kalsın; P60'ın işleyen galaktik ticaretini koruyan **en küçük doğrulanabilir Konsey değişikliği** seçilsin; belirsiz savaş/enerji/perf sonuçları ve yarım kalan tam regresyon gerçeğe uygun kapatılsın. Yalnız oyun STARS ve yalnız GPT/Codex.