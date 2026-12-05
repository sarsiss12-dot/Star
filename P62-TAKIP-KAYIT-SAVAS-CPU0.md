# STARS — P62-TAKİP-KAYIT-SAVAŞ-CPU.0
## Dar kabul takip doğrulaması: Save8 kesintisiz/devam eşdeğerliği, 500/42 savaş–enerji nedenselliği, 500/16 CPU sınırı

**YÜRÜTÜCÜ:** OpenAI GPT / Codex — HIGH düşünme. Claude'a devretme.
**TEK DEPO:** \`sarsiss12-dot/Star\` (STARS JS/Canvas/PWA strateji oyunu). STARS romanı/lore/hikâyesi, Dun & Dun: Abyss, Trench Crusade ve diğer depolar kapsam dışı.
**İŞİN TÜRÜ:** Dar, kanıt odaklı P62 kapanış doğrulaması. Varsayılan **salt okunur inceleme, tekrarlanabilir deney, rapor**. Yalnız kesin kanıtlanan **Save8 kayıt/yükleme devam hatasına en küçük zorunlu kod düzeltmesi** için izin var. Yeni oyun özelliği veya yeni Konsey politikası yok.
**KESİN YASAKLAR:** Main'e merge yok; rebase/force-push yok; Render/live dağıtım yok; yeni ürün ZIP/release/tag/sürüm yükseltmesi yok; ücretli işlem veya maliyet çıkaran dış servis işlemi yok. Başka proje/depoya erişme veya yazma. Harici paralel aracı/kredili görevci çalıştırma. Önemli tasarım değişikliği gerekiyorsa **raporla, uygulama ve kullanıcı kararı bekle**; işi dürüstçe KISMEN/BLOKE olarak bırak.

## 0 — Kanonik başlangıç ve dal yetkisi

- **Kilitli ürün ve rapor kaynağı:** P62 K1 / taslak PR **#93** \`codex/stars-p62-konsey-dar-kabul0\`; **HEAD \`15ebc90534e38fa5b2396569e0cedd9b27319388\`**. Kullanıcının sabitlediği rapor: \`reports/codex/P62-KONSEY-DAR-KABUL0-SONUC.md\` **bu tam commit'te**. PR veya kaynak dal sonradan ilerlemişse değişenleri raporla ancak hiçbirini **sessizce** başlangıç köküne taşıma.
- **K1 sabit oyun çalışma zamanı:** raporda \`8407f345edc31bca2ecc1f527ddde122f6766670\`, ona eşdeğer ürün commit'i \`38511a77e8840d672fb2a7c83f7047a9373a1c20\`. P62 nihai PR HEAD rapor/kanıt da taşır; kod ve deney kökünün SHA'larını açıkça raporla.
- **Kontrol kolları**: K0 P60 \`8efcd52d14960c2a22788056c6d0a45e716faa3c\`; K1 yukarıdaki son DAR aday; K2 geniş P61 \`e5eae13ceead43a159d56059e5c2333045d6b0d8\`. Bunlar **sabit immutable çalışma kökleri** (\`git archive\` ya da aynı SHAlı ayrı kopya) olarak kullanılacak.
- **Görev dosyası dalı:** \`codex/stars-p62-kayit-savas-dogrulama0-gorev\`; bu Markdown'ın güncel HEAD'ini doğrula. Bu görev dalına ürün kodu yazma.
- **Codex çalışma/rapor dalı:** \`codex/stars-p62-kayit-savas-dogrulama0\` — görev dalından yeni, ayrı uygulama dalı aç. Bu dal başlangıçta **K1 kodunun aynısı** olacak. Deney araçları/testler/raporlar burada oluşturulabilir; K1 oyun koduna ancak 6. bölümdeki kesin kriterlerde müdahale et. Sonunda görev dalını hedefleyen yalnız **taslak PR** aç, eski #93'e merge etme.
- Önce \`AGENTS.md\`, \`GPT-DEVIR.md\`, \`CLAUDE.md\` (yalnız devir/mimari, yürütücü Claude değil), \`CODEX-SON-RAPOR.md\`, P62 sonuç/devir, ilgili P60/P61 raporları, P62 ham \`reports/codex/evidence/p62-konsey-dar-kabul0/\` delillerini incele.
- P62'nin doğrulanmış çalışma testleri: Node **270 paket / 6.984 PASS / 46 tarihsel FAIL / 13 NOT RUN**, yeni FAIL sıfır. Yerel Chromium MP **89/0** (Konsey CB + diğer), PWA **27/0**, yatay mobil tekrar **18/0** (ilk seri 16/2), Save8 hedefli. **Bu görev bunların aynen korunduğunu hedefli testle yeniden doğrular**, geniş tam suite yalnız ürün JS değiştiğinde tekrar zorunlu. Eski geçmişe ait FAIL rakamını yeni kazanım sayma.
- Oyun kimliği sabit **96h10p58 / MP.8.9b57**, Save8 v8, MP paket 4, protokol 1. Değişiklik olursa manifest dosya SHA'sı güncellenebilir ve doğrulanır, ama sürüm numarası/ZIP/PWA protokolü yükseltilemez. K1 Konsey dar kuralları ve P60 ticareti korunacak.

## 1 — Başlangıç bulguları: nelerin gerçekten kanıtlanmış olduğu

**Siyasi doğruluk ve ticaret**: K1, başka gündemin yanlış silinmesini, destekçinin çift oyunu ve geçersiz kampanyadan eski ikna/ödeme taşınmasını engelliyor. P60'ın destek ağırlığı, 36 ay gündem ömrü, parya önceliği korunuyor. 500/123 doğal kampanyada K1, 171. ayda borsayı açtı ve 240 aya kadar **38 AI–AI imza, 525 gerçek teslimat** gösterdi. K0 **341**, K2 ilk 240 ay **0** teslimat. R1 gerçek kargo, R2 stok koruması ve R3 insan/host yetkisi değişmez.

**500/42 uç savaş**: İlk 240 ayda AI savaş bağı K0/K1/K2 = **12 / 50 / 12**. K1'in **204. ayda 18 yeni AI bağı**, 0 devletli insan cephesiyle beraber **19 cephe**: 4 doğrudan ilan, 8 federasyon, 4 vasal, 3 senyör katılımı. İlk ana savaşlar **9–3, 0–3, 11–3, 2–3**. 240. ay gemiler 1486/1243/1565; net enerji geliri negatif AI devlet sayısı **0/3/0**. Bu sıçrama P62 Konsey kusurunun zorunlu yan etkisi olarak **kanıtlanmadı**.

**180. ay ortak Save8 kesiti**: K1'in doğal 500/42 180. ay kaydı K0/K1/K2'de aynı ilk normalize yükleme SHA'sını üretti. 205. aya kadar o kesitten K0/K1/K2 savaş bağı **32/8/8**, başarılı savaş hedefi Etki düşümü **70/45/45**. K1/K2 cepheleri ve RNG 25 ay özdeş; gündem verisi farklı. Gözlemcili ve gözlemcisiz K1 Save8/RNG/cephe eşit. Buna karşılık **iki K1 kaydet-yükle tekrarı birbirine eşitken, kesintisiz doğal K1'den 203. ayda ayrıştı**. Bu farkın niye oluştuğu veya 204. ay zincirinin nedeni henüz bilinmiyor.

**Kayıt yükleme şüphesi**: \`tradeInfo\` ticaret ağı önbelleği ve gelir gibi türetilmiş alanlar yüklemede yeniden hesaplanıyor. P62 başka kayıtlarda normalleştirme farkını K0/K1 için eşit gözlemledi, kaynak veya Etki transferi saptamadı. Sadece JSON/SHA farklılığı **otomatik ürün bug'ı sayılmaz**; simülasyon açısından gözlenebilir farklılık ve kök neden gösterilmeli.

**CPU**: K1/P60 stres p95 N=72 tekrarlarında **6 teklifli gerçek savaş +%4,9857**, **64 ilan −%1,20**. Önceki aynı girdi ölçümü +%5,67 ve +%6,11, A/A da gürültülüydü. Hedef ≤+%5, CPU kapısı KISMEN. Yalnız yüzdeleri yuvarlayarak PASS üretme.

### Bu görevde cevaplanacak üç soru

1. K1 500/42 kesintisiz 180→205 ile 180. ay Save8 kaydet/yükle→205 **hangi ilk state geçişinde**, hangi veri alanı yüzünden ayrışıyor? Semantik yükleme hatası mı, normal tasarım değişimi mi, deney farkı mı?
2. 204. ay **9–3 ana cephesi** ve federasyon/vasal/senyör zinciri, Konsey seçimi yüzünden mi, gerçek hesap/rng/enerji/Etki farkı yüzünden mi, yoksa kayıt kesintisinin farklı dünya üretmesinden mi oluşuyor? Birden fazla etkene dayanıyorsa ayır.
3. Aynı sabit CPU koşullarında P62 K1, P60'a göre **p95 +%5'i aşan tekrar edilebilir regresyon** oluşturuyor mu? Ölçüm gürültüsünden nasıl ayrışıyor?

## 2 — FAZ A: Çift yollu Save8 süreklilik deneyi (birincil zorunluluk)

### A1: Donmuş giriş + eşdeğer koşu

- K1'in **500 sistem / 16 AI / seed 42** doğal genesis→180 kaydını, 180. ayın gün sınırını ve kaynak SHA'sını belirle. Orijinal 180. ay \`save\` ile üretilmiş girişin hangi **anlık zaman, RNG, kuyruk, ileri konvoy, ekonomi önbelleği** kesitini kaydettiğini açıkla.
- **Aynı process / aynı kaynak / aynı tohum, sabit kullanıcı eylemleri / aynı ay-gün programı / aynı gözlemci** ile dört kol:
  - **N — Kesintisiz:** genesis→205 hiçbir kaydet-yükle yok, sadece aynı sınırda gözlem;
  - **R — Resume:** genesis→180 → Save8 çıkışı → tam yeni çalışma zamanı/kopya → restore →205;
  - **H — In-memory restore:** 180 anlık görüntü → aynı süreçte load →205 (yalnız farklılık açıklama aracı);
  - **B — Bare:** N/R koşularını gözlemci olmadan yeniden çalıştır; gözlemci değiştirmiyor mu teyit et.
- Gözlemci ve kaydetme/serileştirme adımının kendisi simülasyonu değiştiriyor mu? **Save-only-no-load** kolu gerekiyorsa oluştur. Kontrol kollarını **aynı koşul seti** ile K0 ve K2 üzerinde tekrarla; K0/K1/K2 arasında siyasetten ötürü beklenen ayrı dünya davranışını Save8 hatası diye yanlış sınıflandırma.
- Save8 alan ve ham baytlarını tek bir ilk SHA ile karşılaştırmak yetmez. Aşağıdaki iki ayrı eşdeğerlik türünü göster:
  1. **Bayt/kanonik**: save→load→save normalize edilince kanonik Save8 alanları ve ikinci yazım değişiyor mu?
  2. **Semantik**: aynı başlangıçta **devlet kaynak/üretim/masraf/AI kararı/oy/ordu/movement/konvoy/savaş/Etki ve RNG** dizileri aynı mı?
- Ana deneyde 180→205 arası **aylık**, ilk fark çevresinde **günlük/olay öncesi-sonrası** diff yakala. “İlk ayrışma ay 203” demekle yetinme: mümkünse ilk **oy, yükleme, gelir, savaş hedefi, AI karar, RNG çekimi, cache invalidation** anını göster.

### A2: Şüpheli alanları bul, fakat önce deneyi doğrula

- \`G\` Save8, \`EconomyLedger\`, \`tradeInfo\`, kargo \`Commerce\`, \`aiBalance\`, \`G.economyHistory\`, \`G.council\`, \`rngState\`, önbellek TTL ve restore aşamasındaki rehydrate çağrılarını koddan izle. Gereksiz tüm ekonomi motorunu refaktör etme.
- Eski save'deki türetilmiş \`netEnergy\`, \`inc\`, tüccar gelir/hat önbelleği, ticaret ortağı ve yetki/port bilgi alanları yüklemede nasıl değişiyor? **Kaydedilmiş alan ile yeniden türetilmiş alanı** açıkça ayır. Özellikle ilk load ve ikinci save üzerinde alt alan adı/eski-yeni değer/sonraki hangi AI kararını etkilediği göster.
- **Üç farklı hipotezi ayır:** (H1) save/load yanlış kalıcı durum veya cache'i yeniliyor ve davranışı bozuyor; (H2) farklı başlangıç olayı, gözlemci veya zaman kesiti kaynaklı deney farkı; (H3) kasıtlı lazy cache / türetilmiş sayı farkı simülasyon kararını etkilemiyor. H1 doğrulanmadan kod düzeltmesi YOK.
- H1 kanıtlanırsa önce **minimal test**: aynı snapshot, N/R ay ay eşdeğerliğine deterministik beklenti. Daha sonra yalnız restore/serialize/derived-cache invalidation yolundaki **en küçük hata düzeltmesi**; evren kuralları ve enerji üretim formülleri değişmeden. Eski Save8 v8 uyumu / P58/P59/P60/P61 okuma korunmalı. Yeni alan ya da format/sürüm değişimi gerekiyorsa bu önemli tasarım kararıdır: **uygulama, raporla ve dur**.
- H1 dışında semantik devam eşdeğerliği yoksa önce deney kontrolündeki tüm farkları gider. Kanıt yoksa \`KISMEN\`; sessizce cache'leri hard-reset ederek kaosu bastırma. Yalnız farklı sav dosyasından başlangıç yapılmışsa bunun neden farklı sonuç doğurduğunu açıklığa kavuştur.

### A3: Zorunlu kabul ve başarısızlık kanıtı

- **En az** 180, 188, 190, 201, 203, 204 ve 205. aylarda N/R/K0/K1/K2 state farkı; ilk gerçek ayrışma anı; gözlemcili/bare eşdeğerlik; save-only; yinelemeli K1 R=R deterministik.
- Eğer H1 düzeltildiyse bug→test FAIL, fix→PASS, aynı 180→205 N/R semantik, Save8 eski kayıt, MP kayıt yeniden bağlama, RNG ve negatif kontrolleri raporla. Save8 tam SHA eşitliği sağlam ama kararlı bilinen türetilmiş alan farkı varsa alan bazında kabul gerekçesi sun; rastgele farkı normalize ederek gizleme.
- **K0 ve K2'nin aynı restore algoritmasında aynı hatayı taşıması**, kökün P62'ye ait olup olmadığını ayırmak için anahtar. Bu sınıflandırma tek başına düzeltme gereksinimini kaldırmaz; fakat değişiklik büyükse raporla, uygulama.

## 3 — FAZ B: 500/42 savaş, federasyon ve enerji için nedensel test

### B1: Cephe grafı ve tetikleyiciler

- A0'daki **kesintisiz** K1 180→205 dünyasını ana referans say; R farkının nedeni açıklanmadan resume kolundan gerçek genesis sonuçlarını temsil eden savaş verisi çıkarma.
- Özellikle 9–3 ana cephesi, 0–3, 11–3, 2–3 doğrudan savaş ilanlarını ve **federasyon, vasal, senyör** savaş katılım zincirini **gün/saniye/ay** zaman damgalı kök-çocuk grafı olarak izle. Kim savaş ilan etti? Gerçek diplomatik \`casus belli\`/savaş sözü var mı? Kim hangi anlaşmayla otomatik katıldı? Yinelemeli katılım aynı cepheyi veya aynı ücret/ordu talebini çoğaltıyor mu?
- Gözlenen K1 **204. ayda 18 AI bağı** sayısında bunun kaçının bağımsız karar, kaçının otomatik katılım olduğunu net göster. “50 savaş var” demek 50 bağımsız savaş ilanı anlamına gelmez. İnsan devlet 0'ın doğrudan/indirekt katılımını ve başlatıcı sayımına dahil edilmemesini kaydet.
- K0/K1/K2 aynı **180. ay normalize edilmiş** Save8 girdisinde ve ayrıca kendi **genesis→205** yolunda karşılaştırılsın. Aynı ortak snapshot K1/K2'nin 8/8 cephe üretmesi, K1 doğal 18-bağ ayını açıklamaz; erken siyasi kararların hangi zaman çizelgesinde farklı durum yarattığını ayrıştır.
- Yalnız **salt okunur gözlemci**; ekran dışı hile, ülkeye bedava savaş/izin/enerji, insan oyunu otomatik doldurma, gizli bilinen kaynak ifşası yok. Gözlemci hiçbir RNG tüketmesin, göreli oynanış değişmesin; bare kontrol SHA ve RNG eşitliği şart.

### B2: Enerji, maliyet ve siyasal zincir

- 180→205 **özellikle 188/190/201/203/204/205** çevresinde ana savaş başlatan devletler için: gerçek enerji **stok**, aylık net **gelir**, üretim/ticaret ağ katkısı, filo bakım/seyahat gideri, Etki stok ve **gerçek ledger borçları**, savaş sebebi ve hedef maliyeti, savaş öncesi/sonrası koloniler/gemiler/filo güçleri, ittifak/federasyon/vasal ilişkileri ve oy yasası etkileri.
- P62 ortak Save8 raporundaki K0/K1/K2 **205. ay 32/8/8 bağ; 70/45/45 Etki** değerlerini negatif/ortak kesit kontrolü olarak tekrar üret. K1 doğal 204. ay **18 AI savaş bağı**, 240. ay toplam **50 AI** bağı ile karşılaştır; ayrı ufukların rakamlarını tek tabloda toplama.
- 500/42'de **240. ay K0/K1/K2 12/50/12 bağı, negatif net gelirli AI 0/3/0** pozitif teşhis sorusu. 180→205 yolu bunu tek başına açıklamazsa 205→240 kesintisiz devamla borç, filo bakımı, blokaj ve kayıp koloniyi ölç; yalnız gereken asgari ufuk.
- Kontrollü nedensel ayrım: aynı **siyasi dünya ve RNG/karar anlık görüntüsü** üzerinde yalnız bir değişkeni değiştirip sonucu ölçme olanağı varsa **geçerli, kod kurallarını değiştirmeyen deney çatalları** kullan; gözlemci üzerinden oy sonucunu/federal paktı müdahale ile değiştirme. Politika/oy yasasını elle flip eden karşı-olgusal deney, doğal kanıt sayılmaz ve yetki/scope gerektiriyorsa yalnız tasarım notu olarak bildir.
- **Genel siyasi/askerî kural değişikliği yapılmayacak.** Savaş bug'ı, federasyon zinciri bug'ı, AI savaş sıklığı veya enerji formülü için çözüm tasarlanıyorsa **etki analizi ve öneri raporu yaz**, hiçbirini kodlama. Save8 kaynağındaki H1 dışında oyun koduna müdahale etme.

### B3: Sonuç sınıflaması

- \`REPRODUCED\`: kesintisiz 204. ay zinciri aynı K1 kod ve koşullarda tekrar oluştu mu?
- \`SAVE_EFFECT\`: yüklemeden kaynaklı fark mı; sadece politika/RNG/ekonomi doğal ayrışması mı?
- \`MECHANICAL_BUG\`: tekrar katılım/çift savaş/çift kaynak/ödeme hilesi gibi kural ihlali kanıtlandı mı? Kanıtsa bile savaş motoruna müdahale YASAK, ayrı tasarım kararı raporlanacak.
- \`BALANCE_ISSUE\`: bağımsız ilanların artışı, 3 enerji açığı, filo/koloni kaybı. Tek seed, farklı siyasî evrenlerden nedensellik uydurma. Bulgu kanıtlanmazsa açık risk olarak sakla.

## 4 — FAZ C: CPU p95 kapısını aynı şartlarda tekrar doğrula

- Eski p62 ham \`reports/codex/evidence/p62-konsey-dar-kabul0/perf/\` girdilerini ve \`research/p62-konsey-dar-kabul0/perf.cjs\` kullan. İki ana donmuş kayıt: **500/16 gerçek savaş + altı gündem teklifi** ve **500/16 64 ilan**. Kontrol K0/P60, deney K1/son K1, K2 yalnız tarihsel referans, **A/A = K0 ile farklı süreçte K0**.
- İşçi/makine Node v24.22.1 mümkünse aynı; CPU affinity (CPU 0), ısınma, ayrı sabit süreç, tek çalışan benchmark, sıralı dengeli **ABBA + ters sıra**, komşu GC yükü, CPU/duvar saati ve heap profilini kaydet. Farklı makineyse kıyaslamanın sınırlılığını açık yaz. Hiçbir yeni ücretli bulut işlem başlatma.
- Her stres girdisinde **en az N=72 / kol**, tercihen **iki ayrı N=72 seri**; ayrı A/A N=72 kontrolü. **K1 p95 +%4,9857** önceki sonuçtur, yeniden ölçmeden başarı sayma. K1-K0 farkının A/A gürültü bandından ayrılabildiğini test et. Çalışma ortamı CPU yüzdesini çok oynatıyorsa ay/paket başına deterministik profil denetimi ekle, yüzdelik sınırı “TAMAM” ilan etme.
- P95 sınırı **≤+%5**; N=72 tekrarında hem 5,67% hem 4,9857% ile karşılaşıldığı için **iki güvenilir tekrarda sınır civarıysa KISMEN**. 64 ilan için ilk +%6,11, sonraki −%1,20; gürültü kaynaklarını listele. A/A >%5 ise performans kapısı otomatik PASS olamaz.
- Eğer bir Save8 düzeltmesi uygulanırsa iki donmuş kaydı, ilk/fix SHA ve ABBA/A/A koşullarını tekrar et. Savaş, ticaret ve kaynak kararları **fix'in düzelttiği özdeş durumda hariç** aynı olmalı. Cache işlevini hızlandırmak için performans odaklı refaktör YOK.
- Bu görev **P60'ın P59'a göre** önce ölçülmüş +%6,24 borsa açık riski üstüne otomatik kabul vermez; o ayrı tarihi maliyet.

## 5 — Zorunlu test ve gözlemci güvenliği

**Salt-okunur araştırma/test dosyaları** \`research/p62-takip-kayit-savas-cpu0/\` altında oluşturulabilir. \`reports/codex/evidence/p62-takip-kayit-savas-cpu0/\` ham izler, kaynak SHA, argv/env, Linux/Node sürümü, kontrol ve deney kolu. Tam ham kanıt yoksa sayı kanıtlandı deme.

- İlk hedefli testler: K1'in \`tests/p61_konsey_borsa_test.js\`, \`tests/p62_konsey_dar_test.js\`, \`tests/p60_borsa_dogal_test.js\`, \`tests/p59_legacy_instant_guard_test.js\`, \`tests/ticaret_ag2_tx_test.js\`, varsa restore/resume, Cache, RNG, Konsey, savaş hedefi, federasyon ve MP replay testleri. Konu dışı yeni test kodu ekleme.
- Gözlemcili \`observer\` ve \`bare\` aynı belirteçli 180→205'te **ay ay Save8 + RNG + cephe listesi eşit** olmalı. Test cihazının veri okuması oy/güç cache'i gibi gizli mutasyon yapıyorsa düzeltme **gözlemcide**, oyun kurallarında değil.
- **Oyun JS'ine Save8 bug fix yapılırsa**: yeni regresyon testinde kontrol \`K1-before\` FAIL / \`K1-after\` PASS, P60/K2 davranış karşılaştırması, 500/42 N/R, 500/123 doğal borsa en az 171. ay açılışı ve gerçek konvoy, P62 tam Node **270 paket / 6.984 PASS / 46 tarihsel FAIL / 13 NOT RUN** tabanını yeni FAIL olmadan tam çalıştır. \`P59\` adaptörü veya test beklentisi gevşetilmesin. MP CB/BI/TA + host 2 misafir/yeniden bağlanma, Save8 v8, PWA/Chromium kritik smoke ve \`tools/verify-release.py\` manifest SHA kanıtı. Tam paket / Chromium gerçekte yapılmadıysa PASS deme, NOT RUN.
- **Sadece araştırma/rapor ise**: ağır tam Node/Chromium yeniden koşuları gereksizse son P62 kanıtına kaynak SHA ile referans ver; bu tur gerçek çalıştırılan yeni testleri ayır. Önemli doğruluğu kontrol eden hedefli testleri yine çalıştır.
- Fiziksel Android, internet/LAN, gerçek Render (ve ücretli işlem) bu görevde **NOT RUN**. Çalıştırılmış gibi gösterme. MP relay yalnız test ortamında, harici ücretli erişim yok.
- R1 gerçek ticaret, R2 gerçek stok, R3 insan/host onayı; Save8/RNG, PWA, güvenlik aynaları, eski p58 geri dönüş \`waiting\` riski raporda korunur.

## 6 — Kod değişikliğine izin veren dar kapı; ciddi tasarımda DUR

**Varsayılan: oyun kodu değişmez.** Şu üç koşulun **üçü de** sağlanırsa tek küçük Save8 bug fix uygula:
1. K1 N/R aynı başlangıç state'i ve aynı eylem/olay zamanlaması ile sistematik **semantik** ayrışıyor (yalnız türetilmiş SHA farkı değil).
2. İlk farkın **doğrudan** save/load/restore/cache serileştirmesine bağlandığı kontrol K0/K2 ve minimal negatif testle kanıtlanıyor.
3. Düzeltme **yalnız Restore/Save8/cache normalleştirme gibi mevcut yolun lokal satırlarında**, Save8 v8 formatını/protokolü değiştirmeden, siyasi/savaş/ekonomi formüllerine veya içerik kuralına dokunmadan uygulanabiliyor; yeni eski-save/MP regresyonu yok.

Bu koşulların dışında **hiç ürün kodu değişikliği yapma**. Gerekli tasarım seçenekleri (cache şeması genişletme, yeni Save8 alanı/sürüm, AI gün sırası değiştirme, savaş tetikleme/enerji ayarlama, federasyon savaşı sayımı, ticaret ağı hesap revizyonu, büyük performans refaktörü) ise **ayrı karar notu**: neden, kanıt, 2–3 seçenek, riskler, öngörülen etki, kabul testi; karar için kullanıcıya sun; **uygulama YOK**.

Yalnızca görsel/debug gereksinimi için oyunun arayüzüne yeni düğme ekleme. Otomatik test araçlarının oyunun durumunu değiştirmesine izin verme.

## 7 — Kabul kapıları ve rapor

Her kapıyı **TAMAM / KISMEN / BLOKE / NOT RUN** olarak ayrı değerlendir:
- **A — Save8 sürekliliği**: Aynı gerçek K1 dünyasında 180→205 N/R/bare, ilk fark ve kök neden; semantik bug varsa kanıtlanmış minimal düzeltme + regresyon; değilse neden ve kalan belirsizlik. P60/K2 negatif kontroller.
- **B — Savaş/enerji nedenselliği**: 9–3 kök cephesi, 18 AI bağı alt türleri, 180/188/190/201/203/204/205 Etki/enerji/koloni/ordu, kesintisiz/genesis/kayıt farkı; sonuç spesifik ve kanıta dayalı.
- **C — CPU**: iki stres sınıfında N≥72 × tekrar, ABBA/A/A, p95/+%5, ölçüm gürültüsü ve eski ölçümlerin farkı. Kararsızsa KISMEN.
- **D — Koruma/regresyon**: K1 Konsey düzeltmesi (yanlış tasarı tüketimi, tek oy, yeni kampanya penceresi), P60 fiziksel ticaret, Save8/MP/RNG ve kaynak koruma; ürün fix varsa tam suite/Chromium kanıtı.
- **E — Yetki/kapsam**: Yeni özellik, siyasi/askerî/enerji formülü, sürüm yükseltme, main merge, Render dağıtımı ve ücretli işlem **YOK**.

**Teslim:**
1. \`reports/codex/P62-TAKIP-KAYIT-SAVAS-CPU0-SONUC.md\`: başlama/son HEAD, K0/K1/K2 kökleri; H1/H2/H3 hipotezi; N/R/bare ilk farklı state; savaş başlatıcı zinciri tablo/grafı; tekil Etki hareketleri; CPU ABBA/A/A örnek sayısı; kapılar, PASS/FAIL/NOT RUN; yapılmışsa yalnız Save8 bug fix dosya ve testleri. “BULGU”, “KANIT”, “YORUM”, “ÖNERİ” ayrı yazılsın.
2. \`reports/codex/P62-TAKIP-KAYIT-SAVAS-CPU0-DEVIR.md\` + \`CODEX-SON-RAPOR.md\` bağlantısı; ham kanıt klasörü \`reports/codex/evidence/p62-takip-kayit-savas-cpu0/\`. Rapor/araç commit'leri Türkçe. Gerekli bug fix yoksa yalnız araştırma/test ve rapor.
3. Görev dalını hedefleyen taslak PR, PR URL, tam son HEAD, değiştirilen dosya listesi, açık riskler. Kullanıcıya “P62 K1 yayınlanabilir mi?” sorusuna **hayır veya kanıtlı kısmi görüş** ver; yeni sürümü kendi kendine çıkarma.
4. **ÖNEMLİ TASARIM KARARI** gerekirse herhangi bir mekanik değişikliği öncesi **uygulamayı durdur**, öneri dosyasına ayrıntıları yaz ve sonucu kullanıcıya ilet. Kullanıcı izni olmadan bu kararı çözülmüş sayma.

**Tek hedef:** Kanıtlanmış P62 K1 oynanabilir ve ticaret pozitif kalırken Save8'in 180→205 kopmasının gerçek nedenini bulmak, 500/42 204. ay savaş zincirinin doğrudan/otomatik katılım parçalarını ayırmak ve sınırdaki p95'i dürüstçe sınamak. **Yeni içerik yok, genel savaş/ekonomi değişikliği yok, sürüm/deploy/merge/ücretli işlem yok.**