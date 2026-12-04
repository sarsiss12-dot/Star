# STARS — P61-KONSEY-BORSA-ÖNCELİK.0
## Galaktik Konsey gündem adaleti: doğal borsa kuruluşu, gerçek siyasi kararlar ve P60 güvenliği

**YÜRÜTÜCÜ: OpenAI GPT / Codex (HIGH düşünme). CLAUDE'A GÖREV VERME.**
**DEPO:** \`sarsiss12-dot/Star\` — yalnız STARS tarayıcı/Android PWA 4X strateji oyunu.
**İŞ:** Kanıtlı teşhis → sınırlı ürün düzeltmesi → kontrollü ve doğal kampanyalar → regresyon → Türkçe rapor → GitHub taslak PR.
**KESİN YASAK:** Diğer GitHub depoları, STARS kitabı/roman/lore/hikâye dosyaları, Dun & Dun: Abyss, Trench Crusade, başka projeler. Bunları okuma/değiştirme; \`main\` merge etme; rebase / force-push yapma; Render'a deploy etme; fiziksel cihazda yayınlama. Yetki verilmedikçe önceki PR'ları birleştirme.

## 0 — Başlangıç ve görev dalı

- **Son doğrulanmış kaynak:** P60 taslak PR #91 \`claude/stars-p60-borsa-dogal-kabul0\` HEAD \`8efcd52d14960c2a22788056c6d0a45e716faa3c\`; bu DAL ADI geçmişin kaynağıdır, yeni yürütücü Claude değildir. P60 sonradan ilerlediyse son commitleri karşılaştır; görev dalına alınmış içerikle farkı raporla, otomatik birleştirme yapma.
- **Bu görev belgesi:** \`P61-KONSEY-BORSA-ONCELIK0.md\`, dal \`codex/stars-p61-konsey-borsa0-gorev\`. Bu görev dalının güncel HEAD'ini doğrula; ürün kodunu aynı dalda değiştirme.
- **Yeni geliştirme dalı:** \`codex/stars-p61-konsey-borsa0\`; görev dalının güncel HEAD'inden aç; bu görev dalına karşı **DRAFT PR** aç.
- Önce \`AGENTS.md\`, \`GPT-DEVIR.md\`, \`CLAUDE.md\`, \`CODEX-SON-RAPOR.md\` oku. \`CLAUDE.md\` mimari/devir kaynağıdır, Claude'a geçme talimatı değildir.
- Mutlaka \`reports/codex/P60-BORSA-DOGAL-KABUL0-SONUC.md\`, \`reports/codex/P60-BORSA-DOGAL-KABUL0-DEVIR.md\`, P59 sonuç/devir ve \`reports/codex/evidence/p60-borsa-dogal-kabul0/\` ham kanıtları incele. P58 yayın adayı, P59/P60 taslak PR zincirini doğrula.
- Mevcut ürün kimliği hâlâ **96h10p58 / MP.8.9b57**; P59/P60 bu kimliği kullanıyor fakat yeni yayın ZIP'i üretmedi. Save8 v8, MP paket 4, protokol 1. Kullanıcı kabulü, main merge ve canlı Render deploy yok. Bu göreve başlarken P61'i yayınlanmış varsayma.
- İlk iş olarak **önceki testlerin bir alt kümesini p60 üzerinde yeniden koştur**, test ortamını ve ham kayıtlarını sabitle. \`git archive\` veya eşdeğer immutable checkout kullan.

## 1 — Kanıtlanmış problem ve ürün hedefi

P60'ın gerçek kazanımlarını koru:
- İlanlar, sabit fiyat / '?' karşı teklif / aylık sözleşme ve AI'nın fiziksel mal ticareti çalışıyor.
- 500 sistem / 16 AI kontrollü olarak borsa açılan **5/5** tohumda AI–AI ticaret teslimatı gerçekleşti. Doğal **500/123** koşusunda AI Konsey yoluyla borsayı **153. ayda** açtı, 25 AI–AI anlaşması, 341 gerçek konvoy teslimi, 22 aylık sabit sözleşme.
- Ancak **10 müdahalesiz doğal galaksinin yalnız 1'inde** borsa açıldı. Diğer 9'unda Konsey gündeminde kalmış veya daha yüksek öncelikli siyasi yasalar nedeniyle oy gündemine gelememiş.
- Konsey oturumu ortalama yaklaşık **18 ay aralıkla**; 240 ayda bazı galaksilerde yalnız **2–4** oylama var. \`agendaTick\` teklif yaşını 36 ayda siliyor; kuyruk sınırı 6; \`topAgenda\` oy ağırlığı en çok olana bakıyor. \`startCouncilVote\` önceliği: \`firstLaw\`, kriz varsa \`birlesme\`, \`parya\`, en güçlü kuyruk teklifi, sonra sponsor tercihi / genel seçim. P60, krizsiz \`savunmaPakti\` hatasını, aynı hedefli yasa oylamalarını ve reddedilmiş parya tekrarını kısmen kapattı.
- **P61'in hedefi borsa'yı mecburen geçirmek değildir.** Konsey'de gerçekten desteklenen ticaret ve diğer sivil/ekonomik gündemlerin, kriz/savaş/parya önerilerinin sonsuz baskısı nedeniyle sistematik açlığa uğramamasını sağlamak. Siyaset hâlâ gerçek olsun: farklı AI mizacı, ihtiyaç, diploma, karşı oy, kriz ve insanın oyu sonuçları belirlesin.
- **Borsanın açılma oranını artırmak bir araçtır**, nihai hedef doğal galaksilerde daha çeşitli, neden-sonuç ilişkisi kurulabilir gündem ve oy kararları.

### Açık bulgular (kod referansı)

\`diplomacy.js\`:
- \`RESOLUTIONS.borsaKur\` zaten var, Konsey yasası olmadan borsa açılamaz.
- \`borsaKurNeed(e)\` ekonomik ihtiyaç, gelen kargo, liman, tanınan ortak, tüccar/izolasyonist mizacı ve federasyon ticaret siyasetiyle talebi hesaplıyor; **P61'de önce bunu koru, neden ölçmeden değiştirip herkesin borsa istediği bir evren yaratma**.
- \`agendaDesire\` / \`agendaTick\` konuşmacı ve sponsor teklifini topluyor; \`openResolutions\` geçerli yasaları denetliyor; \`topAgenda\` destek ağırlığı ile kazananı seçiyor.
- \`startCouncilVote\` özel öncelik zincirinde \`parya\` normal gündemi her oturum bastırabilir. \`councilTargetChanges\`, \`paryaRejectedRecently\`, \`borsaKurRejectedRecently\`, \`councilVoteTarget\` P60 kazanımlarıdır; kaybedilmemeli.
- \`councilTick\` ve kampanya / \`CAMPAIGN_MONTHS=3\` ile gerçek oy penceresi; insan oylarını AI adına doldurmak YASAK.

**Önce yeniden üretilecek üç örnek:**
1. Doğal 500/123 (P60 zaten borsa 153. ay; pozitif kontrol).
2. Doğal 500/23, 500/11 veya 500/42 (borsa gündemi beklerken parya / hedefli kararların üstün geldiği negatif kontrol).
3. Doğal ulu/11, ulu/23 veya ulu/123 (100 sistem/9 AI, sivil gündem açlığı).

### Belgelenecek kök neden ayrımı

Her konsey oturumu için: mevcut üyeler, yasal teklif edilebilir maddeler, \`borsaKurNeed\` ve diğer istek puanları, teklif yaşı / sponsor / backer / ağırlık, en iyi geçerli gündem, **hangi kuralın hangi teklifi elediği**, gerçekten seçilen yasa, kampanya başladığı/bittiği gün, insan oy penceresi, evet/hayır, geçti/ret, yeni yasa etkisi. Tanı araçları **salt okunur** olsun, RNG sırasını ve Save8 baytlarını bozmadığı kontrol edilsin.

Yanlış kök nedeni örten "borsa istek eşiğini 0.45'ten 0.1'e düşür", "ilk 100 ay borsa bedava açık", "her galakside aynı ay otomatik borsa", "parya yasasını tamamen kaldır" çözümleri KESİNLİKLE kabul edilmeyecek.

## 2 — Faz A: siyasi gündem adaleti için dar ve doğrulanabilir düzen

Önce A0 teşhis. Ardından **en küçük etkili** mekanizmayı seç ve tercihini sayısal testle gerekçelendir. Tasarım adayları aşağıdadır, hepsini körlemesine ekleme:

1. **Yaşlanan geçerli teklifin adil şans bulması:** Gerçek destek biriktiren, açık yasaya ait teklifler oturumlarca bekliyorsa sınırlı öncelik kazanabilir. Başlangıç oylama ağırlıklarının yeniden hesaplanması gerekir. Sırf geçen zaman kanunu kabul ettirmez; gündeme gelmesi ile meclisten geçmesi farklıdır. En fazla bir oturumda geçerli sivil gündeme öncelik; sürdürülemez gereksiz tekrar/spam yok.
2. **Kriz ve acil siyasi yasa ile olağan gündem ayrımı:** Gerçek aktif galaktik kriz \`birlesme\` / acil savunma hakkını koru. Somut aktif tehdit varsa parya önceliği geçerli; kronik parya/aynı hedefli oturum spamı normal sivil yasa gündemini **sonsuza kadar** durduramasın. Parya/ambargo/savaş yasağı tamamen önemsizleşmesin.
3. **Gündem geçerliliği ve son kullanma:** 36 ayda düşen fakat destek toplamış ekonomik yasa, doğru politikayla bir oturum şansı bulabilir; yasası kapanmış, hedefi değişmemiş veya sponsoru ölmüş teklif asla “yaşlı olduğu için” oylanamaz. Kuyruk 6 kapasitesi, backer kimliği ve eşdeğer teklif deduplikasyonu korunmalı. Bir devlet iki ayrı kuyruğa aynı teklifin çift oy gücüyle katılmamalı.
4. **Genel adalet:** Çözüm borsaKur için ayrı gizli öncelik bayrağı değil, mantıklı biçimde **tüm olağan Konsey yasa sınıflarını** koruyan küçük bir politika olmalı. Fakat ekonomik gündem açlığını gerçekten giderip gidermediği gösterilmeli.
5. **Sıklık:** 18 aylık oturum aralığını değiştirmek gerçek evren siyaseti hızını değiştirir. Bunu yalnız hakiki nedensel zorunluluk çıkarsa ikinci kontrollü aday olarak değerlendir; P61 varsayılanı mevcut süreyi korumak. Sıklık artırılırsa savaş/sanction/federasyon kararlarının zincir etkisini çok daha sıkı ölç.

**Yetki/siyaset:**
- Sponsor (ilk öneren) ve backer oy gücü kuralları, oy ağırlıkları, kampanya sırasında ikna, \`want\` hesapları, \`startCouncilVote\`, \`finishCouncilVote\`, \`councilVoteTarget\`, insanın bekleyen oy bildirimleri ve multiplayer onayı korunmalı.
- Bir yasa gündeme taşındı diye otomatik geçirilmesin. Karşı çıkan izolasyonist / militarist gruplar gerçek hayır kullanabilsin; çoğunluğu olmayan borsaKur reddedilebilsin ve cooldown geçerli olsun.
- Eski Konsey kararlarının kazanılmış etkileri, federasyonlar, krizler, parya, savaş yasakları ve p60 koruma kuralları aynen işlesin.
- Yeni Save8 alanı şart değilse ekleme. Gerekliyse yalnız gerçek yeni durum, sıkı restore/validation, eski kayda varsayılan, MP host mirror filtresi ve rollback ile ekle; eklenen durum yalnız host'ta mutasyona uğrasın, istemcide oy verme yetkisi taşınmasın.
- Borsa açılmadan \`Commerce.boardPost\` veya başka ilan motoruna kolaylık kapısı açılmasın. Borsa yasası yalnız kanonik \`borsaKur\` başarılı oyuyla etkinleşsin.

## 3 — Faz B: doğal galaksi ve siyaset kalite kabulü

**İki tür kampanya asla karıştırılmayacak:**

**DOĞAL** (ana ölçüt): Konsey/AI dışında borsa bayrağına elle müdahale, \`P59_FORCE_BORSA\`, otomatik yasa ekleme, gizli devlet stoku/liman ifşası, oy sonucunu manuel yazma YOK. Tohumlar **11, 23, 42, 123, 404**; hem 100 sistem / 9 AI hem 500 / 16 AI; hedef **240 ay** ve gerekirse **300 ay**. İptal veya “son hanedan düştü” durumunu açık yaz; kalan ay sayısını uydurma. Konsey kurulmadıysa ayrı neden.

**KONTROLLÜ** (sadece regresyon): Borsa 24. ayda yapay açılabilir; P60'ın zaten kanıtladığı fiziki ilan/konvoy sistemini aynı tohumda bağımsız doğrula. Bu veriyi DOĞAL borsa açılması sayma.

Üç karşılaştırma kuralı:
- P60 kanonik aynı seed, 10 doğal galaksi, 240 ay: **1/10 doğal borsa** (500/123, 153. ay); yeni adayın daha çok galakside ve daha uygun zamanlarda borsayı **gerçek oylamayla** gündeme getirebildiğini kanıtla. **Tasarım hedefi:** ekonomik şartları ve oy desteği uygun doğal galaksiler arasında birkaç farklı tohumda açık borsa (tercihen ≥3/10, ama sırf sayıyı tutturmak için zorlamaya izin yok). Hedef tutmazsa KISMEN ve nedeni yaz.
- Gündem adaleti yalnız borsa artışı değildir: sivil/ekonomik diğer yasalar, kriz kararları, parya/yaptırım sonuçları, oylanan ve gerçekten geçen karar sayıları, yasa çeşitliliği, etkilenen devletler, veto/ret oranları, ilk yasadan sonra oturumlar. “Ekonomik yasa her zaman önce” yan etkisi istemiyoruz.
- İhtiyacı olmayan / limanı veya tanınan ortağı olmayan / güçlü izolasyonist siyasi çoğunluğu olan galaksi **borsa açmayabilir**. Bunların kapalı kalması başarısızlık değil; iyi gerekçelendirilmiş siyasettir.

**Somut kabul testleri:**
A. Gerçek kriz varsa acil kriz yasası önce; kriz bitince destekli normal yasa görünebilir.
B. Geçerli güçlü parya vakasında parya yetkisi korunur; tekrarlanan parya gündemi sıradaki anlamlı sivil yasayı sonsuza dek kilitlemez.
C. Destekli borsaKur en az iki oturum beklese dahi nihayet oylamaya girebilir; ama oy kaybederse borsa açılmaz.
D. İzolasyonist / destek yok / liman yok durumunda borsa zorla gündemlenmez ve geçirilmez.
E. İlk Konsey Yasası \`ticaretStd\` kuralı, kriz, kampanya, hedefli yasa ve \`councilTargetChanges\` korunur.
F. İnsan oyuncunun teklifi, kampanya konuşması, açık EVET/HAYIR, oturum bitişi ve son karar yetkisi; AI oyuyla insan oyu sahteleştirilmez.
G. Gündem sıra, yaş, backer/sponsor silme, 6 kapasite sınırı, kayıt/geri yükleme, aynı teklifin tekrar sömürüsü, oy sırası, Save8/RNG belirlenimciliği.
H. MP host ve 2 misafir, konseyin aynı yasa oylamasını ve borsanın açılma durumunu aynı görür; insan misafir oyu host'tan bağımsız uygulanamaz.

**Ekonomik fayda:** Doğal borsanın gerçekten açıldığı dünya için ilk ilan, ilk teklif, ilk fiziksel yükleme, ilk varış makbuzu, toplam teslim edilen gerçek mal, kayıp, sonradan gelen enerji/alaşım dengesi. 100/9 ve 500/16 doğal dünyalarda pozitif teslimatı ara. Yasal, uygulanabilir alıcı–satıcı çifti yoksa borsa kuruluşu tek başına ticaret kanıtı değildir.

## 4 — Faz C: enerji, savaş, diğer siyasi kararlar ve performans yan etkileri

P60 §6/§10 sorunlarını kötüleştirme:
- P60 500/16 borsa açık N=72 ABBA'da p95 **+%6,24** (p59'a karşı, A/A gürültüsü yaklaşık ±%12), hedef ≤+%5 açık kalmıştı. P61 Konsey politikası bu yükü örtmemeli; **P61 vs P60**, borsa kapalı, gerçek doğal açılmış ve yoğun 64 ilan ayı ayrı ölçülsün. İmkân varsa aynı çalışmada P59/P60/P61 üçlü kıyas. Sadece gürültülü olumlu ölçüme dayanarak PERFORMANS TAMAM deme.
- \`agendaTick\` normalde ayda bir AI üye seçer, RNG tüketir. Yeni değerlendirme çağrısının \`rnd()\` sayısını artırmasına, AI okuma-yalnız penceresinin güç önbelleği yazmasına, simülasyon tekrarı bozulmasına izin verme. **RNG tüketimi beklenen değişikliğe uğruyorsa ilk fark noktası ve etkisini raporla.**
- Konsey yeniliği borsa açılmadan / konsey yokken *oyun sonucunu olabildiğince korusun*; kanıtlanmış siyasî farkları kasıtlı ayrışma olarak göster. Ekonomik formülleri, filo bakımını, savaş ilanı koşullarını, federasyon AI ve Commerce ticaret motorunu bu fazda doğrudan değiştirme.
- P60 p59 bandına göre enerji 13/14 satır bant içinde, savaş 3/14 üst kenarda (+1); bu nedenselliği çözümlenmemiş risk. En az 5-plasebo bant veya daha iyi istatistik ile p60 vs p61 doğal kampanya savaş başlangıcı, sayısı, net enerji, gemi, koloni, bilim, kıtlık/kriz, borsa fiilî teslimi ve Konsey yasalarının yan etkisini incele. Yeni doğal borsa açılmasının oyunu anlamlı biçimde etkilemesi meşru; savaş dengesinin bozulması kabul değil.
- Yoğun gündem karşılaştırması: 500 sistem/16 AI, Konsey aktifi, 6 teklifli kuyruk, 16 AI profil değerlendirmesi, 18 aylık 5–10 oturum; hesaplamalar yalnız açık/kamu verileriyle ve değişmeyen karar için paylaşımlı salt-okunur cache kullanılarak yapılabilir. Büyük galaksinin tüm yabancı gizli stok/liman/filo bilgilerini okumak yasaktır. O(AI²×sistemler) her ay taramasından kaçın.
- Enerji dengesi veya performans bozulursa bu fazdaki gündem değişikliğini daraltarak tekrar ölç. Başka alana büyük refaktör yapma.

## 5 — Fiziksel ticaret, insan izni, kayıt ve UI için P60 regresyon kapısı

P61 **yeni ticaret sistemi yazmayacak**. P59/P60'ın aşağıdaki güvenlik üçlüsü değişmez:

**R1 — gerçek mal / gerçek yol:** Siyasi olmayan normal kaynaklar \`dealInstantGoodsIssue\` / \`MARKET_INSTANT_CLOSED\` korumasını atlayıp anlık devredilemez; gerçek \`Commerce\` kargosu/limanı/rota/kapasitesi/ETA/ambargo/transit/ikmal/korsan riski. Etki ve siyasi istisnalar yalnız geçerli türlerde. Nulllit/Aether bedava ışınlanmaz.
**R2 — gerçek stok / gerçek sözleşme:** Her yüklemede stok ve yakıt; varışta tek makbuz; sözleşme kabulünde tek ücret; yarışta çift harcama yok, kayıp konvoy mal oluşturmaz. p60 ilan ücreti eşleşmede bir defa, ilan iptalinde boşuna Etki yakma yok.
**R3 — gerçek insan/host onayı:** AI hiçbir insan ilanını, konsey oyunu veya ticaretini onun adına sonuçlandırmaz; MP host tek otorite, misafir yalnız komut üretir, görüntü güvenlik ve sensor gizliliği aynı.

Korumalar:
- p60 \`borsaKurNeed\`, P59 ilan ve aylık sabit sözleşme AI'sı, fiyat değerlemesi ve görünürlük, p60 \`boardRouteInfo/ETA\`, rota bütçesi 16, ilan kapasite azaltma, spam sınırı, dar \`dealTxScope\`, G.economyHistory güvenli kopya, Save8 v8, MP4 host/misafir, PWA mobil yatay arayüz korunur.
- P60 eski p58'e dönünce bazı borsa sözleşmelerinin \`waiting\` durumda kalması bilinen açık; bu fazın kapsamı değil, raporda dürüstçe sürdür.
- Yeni gezegen coğrafi buff/debuff, tarihi uzmanlık +%10, dört yeni stratejik madde, L2/L4 uzak lojistik yatırımı, e-ticaret yeni para birimi veya kredi sistemi bu fazda YOK.
- 500/123 p60 doğal pozitif kontrolünden başlayarak Konsey açıldıktan sonra P60'ın mevcut AI–AI ticaretini bozma. Teklifte gizli rakip stok veya gizli liman ifşası yok.

## 6 — Test matrisinin gerçek yürütümü

İlk adımda yeni küçük **\`tests/p61_konsey_borsa_test.js\`** (gerekirse birden fazla hedefli paket) ile negatif kontrol vakaları ve iş mantığı testleri. Yeni P61 testlerini P59'un eski \`p59-legacy-instant\` test adaptör listesine ASLA ekleme. Yeni test PASS elde etmek için eski test beklentilerini gevşetme.

En az şu testler (mevcut dosyaların gerçek adlarını doğrula):
- \`tests/p60_borsa_dogal_test.js\` (20/0 taban), \`tests/p60_borsa_dogal_equivalence_test.js\` (6/0 uygun immutable kontrol kökü ile), \`tests/p59_borsa_ilan_test.js\` (16/0), \`tests/p59_borsa_ilan_mp_test.js\` (6/0), \`tests/p59_legacy_instant_guard_test.js\` (3/0), \`tests/ticaret_ag2_tx_test.js\` (8/0) ve Konsey/federasyon/oyla ilgili mevcut testler.
- Save8 v8 eski gerçek kayıt açma, RNG/Save8 aynı-seed/aynı-ay yeniden oynatma; Konsey farkı beklenmediği ilk dönemde bayt eşitliği, siyasî karar değiştiği anda ilk SHA farkı ve sonrasındaki yeniden üretilebilirlik. Yeni alan varsa restore/uyum ve kötü değer testleri.
- \`tests/browser-p59-borsa-sp.cjs\` yatay 800×360 / 844×390 / 915×412 (P60 18/0), \`tests/browser-96h10.cjs\` PWA (27/0); Konsey gündem/oy ekranı için gerçek Chromium dokunuşuyla en az bir senaryo.
- \`MP8_SCEN=BI\` (7/0 taban), \`TA\`, \`O\`, \`T\`, \`SG\`, \`U\`, \`Y\`, \`V\`, \`SE\`, \`Q\`, \`TB\`, \`TR\` (P60 toplam 86/0); yeni Konsey senaryosu host+2 misafir, farklı insan oyu, host tek otorite, geçerli borsa kanunu.
- Tam \`node tests/run-all.js\`: P60 son **268 paket, 6.967 PASS, 49 tarihsel FAIL**, bazıları test adaptörü altında. P61 yeni testleri ekle; eski 49'u yeni hata sayma, fakat yeni regresyon varsa açık belirt. Adaptörlü/adaptörsüz farkı p60 ile kıyasla. NOT RUN paketleri raporla.
- ABBA + A/A p95 hedef yeni politika vs P60 **≤+%5**; 100/9 ve 500/16, borsa açık/kapalı ve yoğun 64 ilan; hem p50 hem ortalama + ham JSON. Önceki P60 +%6,24 eski ölçümünü “çözüldü” demeden açık risk olarak tut.
- Tohumlar 11/23/42/123/404; 100/9 ve 500/16; en az 240 ay doğal, gerekirse 300 ay. Kontrol, P60, plasebo, yeni aday tohum koşuları; bitmeyeni NOT RUN. Savaş/ekonomi etkilerini ayrıca.
- Chromium testlerini sırayla yürüt. **Relay/MP test sürecinde oyun JS dosyasını değiştirme**: kaynak integrity hash'i açılışta alınıyor, yeniden katılmada sahte “UI tanımsız” üretebiliyor. Timeout artırarak PASS üretme.

### Kabul kapıları

**KAPI A (kök neden):** P60 gündem açlığı aynı koşullarda kanıtlandı; niçin borsaKur seçilmediği oturum bazında ölçüldü. Öncelik mekanizması gerekçeli.

**KAPI B (siyasi doğruluk):** Gerçek kriz/parya öncelikleri ve insan oyu korunuyor, gerçek destekli sivil yasalar sıraya girebiliyor, çoğunluk kaybeden borsa açık sayılmıyor, duplicate/ret/cooldown temiz.

**KAPI C (doğal oyun):** Birden çok uygun doğal galakside gerçek Konsey oylaması ve sonraki fiziki borsa kullanımı kanıtlandı; oran, zaman ve ekonomik uygunluk ile karşılaştırıldı. Yapay zorlanmış kabul ana sayıya karışmadı.

**KAPI D (regresyon):** P59/P60 borsa AI, mal korunumu, Save8, insan/MP onayı, Konsey UI, PWA ve temel testler geçiyor.

**KAPI E (enerji/savaş/CPU):** Siyaset değişikliğinin ekonomik ve performans etkisi zarar göstermiyor; p95 ≤+%5 hedefi delil ve ölçüm gürültüsüyle doğrulanıyor. Belirsizse KISMEN; eskiden kalan P60 perf riskini çözülmüş gösterme.

En az bir kapı eksikse P61'i “yayın adayı tamam” ilan etme.

## 7 — Teslim

1. GitHub \`codex/stars-p61-konsey-borsa0\` dalında gerçek kod/test değişiklikleri; Türkçe anlaşılır commitler.
2. \`reports/codex/P61-KONSEY-BORSA-ONCELIK0-SONUC.md\`: başlangıç/son HEAD, neden analizi, aday alternatif karşılaştırması, değişen kod, Konsey yeni siyaset örnekleri, doğal galaksi 10 hücreli tablo, gerçek borsa oyları, AI–AI fiziksel teslimat, enerji/savaş, CPU, PASS/FAIL/NOT RUN, Save8/RNG, MP, açık risk ve sıradaki tek karar.
3. \`reports/codex/P61-KONSEY-BORSA-ONCELIK0-DEVIR.md\`; \`CODEX-SON-RAPOR.md\` bağlantı güncellemesi; gerekli ham çıktılar \`reports/codex/evidence/p61-konsey-borsa-oncelik0/\`.
4. Görev dalına karşı **DRAFT PR**; PR URL ve tam HEAD; PR oluşmadıysa sebebi açık, “gönderildi” yazma.
5. Yalnız bütün kapılar geçerse P61 oyun sürümünü/ZIP/manifest/PWA/MP kimliğini sürüm politikasıyla uyumlu hazırla ve doğrula; aksi hâlde **96h10p58 / MP.8.9b57** koru, release ZIP üretme, main merge/Render deploy YOK. Kullanıcı kabulünü atlama.
6. Rapor sonundaki **NET KARAR:** “P61 Konsey adaleti işe yaradı mı?”, “Kaç doğal galaksi borsayı gerçek oyla kurdu?”, “Borsa açılan yerde teslim oldu mu?”, “Eski siyaset dengesi bozuldu mu?”, “Codex için bir sonraki güvenli küçük görev ne?”

**AMAÇ:** Sadece “borsa sayısı” değil, siyaseti olan, krizleri ciddiye alan, gerçek onaylı ve ekonomik ihtiyaca göre çalışan canlı bir Galaktik Konsey. Çalışan P60 ticaret altyapısını korurken olağan gündemin siyasal açlığını azalt. **Bu görev GPT/Codex'e aittir.**
