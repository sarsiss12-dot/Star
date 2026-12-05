# STARS — SAVE8-A-UYGULANABİLİRLİK.0
## Mevcut Save8 v8 ile kesintisiz simülasyon eşdeğerliği sağlanabilir mi? — YALNIZ SALT OKUNUR TASARIM VE KANIT İNCELEMESİ

**YÜRÜTÜCÜ:** OpenAI GPT / Codex, HIGH düşünme.
**DEPO:** YALNIZ \`sarsiss12-dot/Star\` — STARS JS/Canvas/PWA galaksi strateji oyunu.
**GÖREVİN DURUMU:** Kullanıcı, Save8 karar notundaki **A yaklaşımının UYGULANABİLİRLİĞİNİN incelemesini** onayladı; **A'nın tasarımını veya ürün kodunda uygulanmasını henüz onaylamadı**.
**OYUNCU SÖZLEŞMESİ:** Oyunu kaydetmek ve açmak, aynı oyuncu eylemleriyle kesintisiz devam eden oyunun **kaynak/Etki, ekonomik üretim, filo/askerî güç ve AI/siyasi karar sonuçlarını değiştirmemeli**. Kayıt kaynakları gizlice geri yükleme veya devam etme sırasında azalmaz/artmaz.

**MUTLAK YASAK:** Yeni oyun/ürün kodu, test kaynağında davranış değişikliği, Save8 kayıt alanı/formatı, \`version\`, \`main\`, merge, rebase, force push, Render/live deploy, sürüm/ZIP/tag/PWA/MP paket değişikliği, savaş kuralı, ekonomik formül, ticaret/borsa/federasyon/AI mekanik değişikliği, ücretli işlem veya haricî ücretli servis, başka depo/proje. **A/B/C uygulanmayacak.** Önemli tasarım kararı çıkarsa raporla; seçme veya uygulama.

## 0 — Sabit kaynak, görev ve uygulama dalları

- **Başlangıç kökü SABİT:** taslak PR **#94** \`codex/stars-p62-kayit-savas-dogrulama0\`, HEAD \`c40ae86a2ef757774f0a09fa3b4852124cea47ed\`. Sonradan PR ilerlerse yalnız farkı raporla; kaynak olarak değişmez bu SHA'yı esas al.
- Aynı commit'teki kaynak rapor: \`reports/codex/P62-TAKIP-KAYIT-SAVAS-CPU0-SONUC.md\`.
- Aynı commit'teki **karar notu**: \`reports/codex/P62-TAKIP-KAYIT-SAVAS-CPU0-KARAR-NOTU.md\`. A/B/C seçeneklerini BURADAKİ anlamlarıyla kullan. Savaşın kendi A/B seçenekleri **başka konudur ve kapsam dışıdır**.
- Önceki K1 çalışma zamanı \`8407f345edc31bca2ecc1f527ddde122f6766670\`, eşdeğer ürün commit'i \`38511a77e8840d672fb2a7c83f7047a9373a1c20\`; kontrol K0/P60 \`8efcd52d14960c2a22788056c6d0a45e716faa3c\`, K2/P61 \`e5eae13ceead43a159d56059e5c2333045d6b0d8\`. Üçü yalnız statik/read-only karşılaştırma içindir.
- **Bu görev Markdown dalı:** \`codex/stars-save8-a-uygulanabilirlik0-gorev\`. Önce HEAD'ini doğrula. Görev dosyasını ve görev dalını olduğu gibi koru.
- **Gelecekteki çalışma/rapor dalı (Codex oluşturacak):** \`codex/stars-save8-a-uygulanabilirlik0\`, görev dalından açılır; hedefi görev dalı olan yalnız taslak PR açılabilir. Bu dalda **yalnız rapor/kanıt/meta analizi** yazılabilir. \`main.js\`, \`economy.js\`, \`commerce.js\`, \`diplomacy.js\`, \`ai.js\`, \`tests/\`, \`RELEASE-MANIFEST.json\`, oyun JS/HTML/CSS, Save8 içeriği, derlenmiş yayın çıktıları ASLA değiştirilmez.
- \`AGENTS.md\`, \`GPT-DEVIR.md\`, \`CLAUDE.md\` (devir kaynağı, Claude’a görev atama talimatı değil), \`CODEX-SON-RAPOR.md\`, PR #93 P62 dar ve #94 takip sonuç/devir/karar notunu okuyarak başla.
- Önce şu kanıtlar: \`reports/codex/evidence/p62-takip-kayit-savas-cpu0/yukleme.json.gz\`, \`iz/k1-ilk-muhasebe.json\`, \`iz/kanit-denetimi.log\`, \`iz/ozet-tam.json.gz\`, \`iz/k1-r/\`, \`iz/k1-n/\`, \`iz/k1-common-r2/\`, \`tests/semantik-kontrol.log\`, \`reports/codex/evidence/p62-konsey-dar-kabul0/kayit/\`. Yolları doğrula; veriler yoksa NOT FOUND, test sonucu uydurma.

## 1 — Başlangıç olguları ve cevaplanacak tam soru

PR #94 kanıtından:
- 500 sistem / 16 AI, seed **42**, ay 180 / gün **5.400**, girdi SHA-256 \`acd39f23acc2b23dd7126fe346b576e0e0aa07f5f23699bf499c7a496ab3595c\`; K0/K1/K2 yükleme ilk normalize SHA \`95376453eea279aa67443ec8aa4ca995f058140a1227f7084aef34ae9e8a5807\`. Bu girişte 199 filo / 1.439 gemi / 23 tersane işi, açık konvoy/kontrat sıfır.
- Save8 yüklemede **8.519 \`emps\` alt alan farkı**; bunların 8.300'ü \`trade\` / \`_trCache\`. İkinci yükte 11 türetilmiş değer daha değişiyor. K0/K1/K2 aynı yükleme davranışını gözlüyor.
- Devlet **2**'nin devlet 13 ile paktı kayıtta kapalı (\`pact[13]=false\`), ancak önceki aylık ticaret/lüks etkisi hâlâ uygulanmış. \`luxImport\` içinde üç eski madde; kalkan çarpanı **0,32→0,20**; net aylık enerji **+108,2199→−60,0222**, tekrar yüklemede **−128,2626**; ticaret ağı üretimi de farklı. Bu değerler **yorum değil, incelemeyle doğrulanacak rapor kanıtıdır**.
- Kesintisiz N ve kayıttan devam R, gün **5.430**'da devlet 2 için **68,5804 enerji + 0,7000 Etki** defter farkı oluşturuyor. Birinci görünür filo güç farkı ilk aylık defter farkından önce. İlk gözlenen RNG çekim sayısı ayrışması gün **6.069**, aylık ilk RNG/cephe ayrışması gün **6.090**. R/R2/H kendi aralarında tekrar üretilebilir; N ile R farklı.
- Daha önce mevcut \`economyTick(true)\` yükleme sırasında \`refreshLuxury\`, \`empireIncome\`, \`recalcMods\` ve \`_trAt\` sıfırlanması kullanıyor. \`economyTick(false)\` gerçek ay sınırında üretim/masraf yazıyor. Bu aradaki **siyasi durum, ay fazı, cache TTL, uygulanmış lüks/mod** ayrımı temel sorudur.
- **Savaş bulgusu ayrı:** K1 N'de 204. ayda mükerrer vasal katılım ve Konsey cezası 19 cepheye bağlandı. Bu görevde **vasal, federasyon veya ceza kuralı tasarlanmayacak/değiştirilmeyecek**. Sadece Save8 sürekliliği kabulünün bu savaş olayını nasıl doğrulayacağı belirtilebilir.
- Daha önceki tam P62 K1 kabulü **270 paket / 6.984 PASS / 46 tarihsel FAIL / 13 NOT RUN**, MP Chromium ve PWA testleri geçti; PR #94'te ürün kodu değiştirilmedi. Bu sayılar bu turda çalıştırılmış yeni testler gibi yazılmayacak.

**BİRİNCİL SORU:** Mevcut **Save8 v8 dosyasındaki** verilerin kendisi, doğru aşama/otorite yorumuyla, kaydedildiği anda geçerli simülasyon anlık görüntüsünü **bir sonraki normal yenileme sınırına kadar** sürdürmeye yeterli mi? Bu, eski kayıtları güvenli açmayı ve kesintisiz ekonominin/savaşın sırasını koruyarak yapılabilir mi?

**YANIT BİÇİMİ:** \`EVET, MEVCUT ALANLAR YETERLİ\` / \`KOŞULLU, BAZI KAYITLARDA ŞÜPHELİ\` / \`HAYIR, BELİRLİ OTORİTER VERİ EKSİK\` / \`KANIT YETERSİZ\`. Her karar için alan düzeyinde veri ve muhtemel en küçük yol / başarısızlık gerekçesi sun; **uygulama veya tasarım seçimi yok**.

## 2 — A seçeneği için otoriter veri/alan ENVANTERİ

**Salt okunur biçimde** bütün ilgili kaynak yollarını izleyerek tablo oluştur. Minimum incelenecek birimler:

1. Save8 \`serialize\` → JSON \`emps\`, \`world\`, \`simulation\`, \`commerce\`, \`economyHistory\`, \`rs\`, \`day/year/month\`, \`fl\` ve gerçek alanlar. Hangi \`inc\`, \`mods\`, \`trade\`, \`_trCache\`, \`_trAt\`, \`_trSig\`, \`luxImport\`, üretim/bakım, filonun \`power\`/derlenmiş güç, pakt/siyasi durum gerçekten **serileştirilmiş**? İsimleri koddan doğrula.
2. \`deserialize\` → \`validSaveEnvelope\` → \`applySaveData\`, \`restorePoliticalWorld\`, \`normalizeWarTreaties\`, \`normalizeDiplomaticBindings\`, \`rebuildDerivedStateAfterLoad\`, \`recalcMods\`, \`economyTick(true)\`, \`refreshLuxury\`, \`empireIncome\`, \`tradeInfo\`/ticaret grafı, \`EconomyLedger.restore\`, filo geri yüklemesi, \`Commerce.restore\`. **Tam çağrı sırasını**, değiştirilen alanları, RNG tüketimini, gerekçeyi ve ilk tüketen simülasyon adımını çıkar.
3. Kesintisiz \`monthTick\`, \`dailyTick\`, \`economyTick(false)\`, \`advanceMonthlyWorld\`, borsa/kargo/konvoy/federasyon/siyasi ilişki yenilemesi. **Gerçek ay içi sınır**: pakt sonlanması ile lüksün güncellenmesi arasında neden geçici durum var? Kesintisiz oyunda hangi değer bir sonraki ayın hesabına giriyor? Yenileme normalde hangi fazda oluyor?
4. \`G.emps[e]\` için üretilmiş \`mods\`, \`inc\`, \`trade\`, \`_trCache\`, \`luxImport\` ve bunların hesap fonksiyonlarındaki bağımlılıkları. \`e.mods\` gibi alanın ayrımını açık yap: **otoriter simülasyon girdisi**, **geçerli fakat geçici uygulanmış anlık sonuç**, **türetilebilir ve hemen yenilenebilir değer**, **yalnız görsel önbellek**, **güvenlik/sensör indeksi**, **geçersiz/eskimiş veri**. Bir alan farklı rol taşıyorsa faza göre açıkla.
5. Askerî/AI bağımlılıkları: AI savaş/üretim/teknoloji seçimleri, filo güç/supply/upkeep, ticaret ağı ve enerji kıtlığı, oyuncu görünümü, savaş cezası. \`inc\` korunup \`mods\`, \`trade\`, \`luxImport\` erkenden yeniden hesaplanırsa hangi ilk adım farklılaşır? Mümkün olan en somut fonksiyon ve girdi/çıktıyı göster.
6. \`Save8 v8\` alanlarının geçerlik sınamaları: güvenilir tür, maksimum/minimum, \`NaN\`, beklenmeyen null/sızıntı, sahibi ölmüş/lazım olmayan pakt, geçersiz koloniler/limanlar, silinmiş devlet, eski sürüm Save8. Eski kaydın bilerek bayat/geçersiz alanını korumak yeni güvenlik veya avantaj açığı yaratır mı?
7. MP host/resume güvenliği: Sunucu/host tek yetki, misafirde yalnız ayna beyaz listesi, sensör/liman/siyasi bilgi sızmaması, stale client yeniden bağlanma, aynı Save8'i iki kez açma ve rollback. Hangi alan istemciye ASLA otoriter olarak aktarılmamalı? Yalnız statik iz ve mevcut geçmiş kanıtlardan değerlendir.
8. Açık fiziksel konvoy ve siyasi sözleşme, borsa, kargo, aylık üretim ve filo siparişi örneklerinde uygulanan modların takvim fazıyla ilişkisi: 500/42 örneğinde açık konvoy olmaması çözümü başka kayıtlar için genelleştirmeyi engeller. Mevcut P59/P60 kanıtlarıyla fiziksel ticareti kapsayan örnekleri ayrıca incele.

**EnvanteR tablosu minimum kolonları:** alan yolu; Save8 v8'de saklı mı; yükleme öncesi 500/42 değeri; ilk restore değeri; ikinci restore değeri; kesintisizde karşılığı; gerçek ay yenileme noktası; bu alanı OKUYAN ilk ekonomi/AI/savaş fonksiyonu; otorite sınıfı; eski kayıt güvenliği; A altında korunabilir mi; kanıt kaynağı (tam dosya+fonksiyon/satır ve log anahtarı); kesinlik düzeyi.

Hedef yalnız büyük alan listesi DEĞİL: **bir sonraki gelir/AI/filo/savaş adımını etkileyen en küçük yeterli küme** ve kümenin bağımlılık kapanışı, hangi alan eksikse neden kurtarılamıyor. Bir alan hiç yazılmıyor veya Save8'de geçmiş uygulanmış değer güvenilmezse “alan varmış gibi” cevap verme.

## 3 — Normal yenileme sırası ve minimal olası çözümün *yalnız TASLAK analizi*

A seçeneği hipotezi: kayıt anında uygulanmakta olan **simülasyon yetkili girdisi**, kesintisiz oyunun onu doğal olarak yenileyeceği faza dek korunur; **görsel, indeks, güvenlik ve izin önbellekleri gerektiği gibi yeniden türetilir**. Bu hipotez tamamı için en küçük güvenli yol araştırılacak; **kod/patch/prototip yazılmayacak**.

- \`Save8\` formatını genişletmeden hangi saklanan alanlar geri yükleme sırasında korunabilir? Halihazırda depolanmayan veya dışsal yan etki taşıyan alanları açık listele. Yalnız \`inc\` korumanın neden yeterli/yetersiz olduğunu devlet 2 örneğiyle kanıtla. \`mods\`, \`luxImport\`, \`trade\`/graf cache ve filo gücünün birbirini nasıl etkilediğini sırala.
- \`normalizeWarTreaties\` / \`normalizeDiplomaticBindings\` gibi **güvenlik ve gerçek siyasi durum normalizasyonunu atlamayı** A diye önermeyin. “Pakt kapalı iken eski bonus bir dönem sürer” normal oyun fazının gözlenen parçası olabilir; bu izin stale paktı yeniden açmak değildir. Hangi durum korunsun, hangisi hemen yenilensin: sözleşme ve veri sahipliği ayrımı.
- Normal oyunun yenileme takvimine dokunmadan A'nın üstüne kurulabilecek **en küçük yerel restore sınırı / saklanan durumun tüketim sırası** için adım adım **sözlü akış** ver. Kod diff veya çalıştırılabilir algoritma üretme. Başlangıç bitiş aşamalarını ve gözlenebilir riskleri göster.
- A için **iki ayrı yeterlilik ölçütü:** (i) 500/42 mevcut Save8 içinde gerekli alanlar mevcut; (ii) eski P58/P59/P60 Save8 ve borsa açık/kapalı dünyalarda da kayıttaki var/yok alanları güvenle yorumlanabilir. İlki tek başına “genel EVET” değil.
- Kayıt dosyası olmayan gizli runtime state (closure, global cache, işaretçi, faz bilgisi, devam eden timer veya geçici karar) gerekiyorsa A için **somut eksik**; eski dosyadan RNG tüketmeden ve kuralları değiştirmeden tekrar türetilebiliyor mu? Değilse B/C ihtiyacı çıkar; ama **seçimi kullanıcıya bırak**.
- **Kritik test:** aynı anda hem \`pact=false\` hem eski uygulanmış lüks bonusunun dosyada bulunması “kasıtlı geçiş/uygulanmış hal” olabilir; hata şüphesini iki olasılık için ayrı sun: (a) eski bonusun bir ay daha tüketilmesi tasarımdır; (b) normal oyun cache gecikmesi tesadüfi teknik borçtur. Mevcut onaylı oyuncu sözleşmesi kesintisiz devamın değiştirilmemesi olduğundan tasarım kararı gerektiren kısmı net belirt; B veya C'ye sessizce geçme.

## 4 — Salt okunur kanıt toplama yöntemi ve sınırlar

Bu görevde **oyun/runtime dosyasına veya mevcut kayıtlara yazı yok.** Başlangıç arşivleri \`git archive c40ae... \` veya doğrudan \`git show\` ile salt okunur alınabilir; SHA ve içerik hash'i doğrulanır. Var olan \`research/p62-takip-kayit-savas-cpu0/{yukleme.cjs,iz.cjs,semantik-kontrol.py,...}\` araçlarıyla **değiştirmeden** mevcut ham kanıt doğrulanabilir. Gerekirse koşu çıktıları geçici bir dış dizine (\`/tmp\`) yazılabilir; mevcut Save8 dosyası üzerine yazmak veya testin içine hileli yükleme müdahalesi yapmak YASAK.

**Kanıt hiyerarşisi:**
1. Mevcut kodda yazma/okuma çağrısı ve gerçek Save8 alanı;
2. PR #94 normalize yükleme ve kesintisiz devam ham farkları;
3. Aynı kanıttan salt okunur yeniden analiz;
4. Henüz çalıştırılmayan gelecek A doğrulaması.

Sadece 4. sınıf veriyle “A mümkün” demek yasak. Bir “sanal A düzeltmesi”, monkey-patch veya geçici ürün kodu modifikasyonu da **yapma**. Bu turda gerçek A/N/R eşdeğerliği **uygulanmamıştır** şeklinde kalacak.

**Öncelikli kanıtlar:**
- P62 PR #94 500/42 devlet 2/13 paktı, \`_trSig\`, \`trade\`, \`luxImport\`, \`mods\`, \`inc\`, iki yükleme ve gün 5.430 gerçek kasa akışı;
- gün 5.426,5 filo gücü ve 6.069 RNG farkı arasındaki tüketim zinciri;
- K0/K1/K2 aynı Save8 girişinde aynı restore davranışı;
- eski Save8 v8 kayıt örnekleri: p58/p59/p60/p61, bozuk/eksik alan ve ikili yükleme;
- fiziksel borsa açık/aylık kontrat ve MP host yeniden giriş yolu.

**Kanıt bulunamayan yerde somut ifade:** “Bilinmiyor: ilgili alan Save8'dedir fakat hangi sonraki savaş kararı okur teyit edilmedi” gibi. Kaynak bulmadan sahte satır numarası veya test PASS yazma. Uzun süren kampanyaları tekrar çalıştırmak gerekmez; mevcut arşiv yeterliyse ham kayıt referansı ile karar ver.

## 5 — İleri tarihli test planı: UYGULAMA YOK, kabul ölçütleri somut

A yaklaşımı ileride ayrı yetkiyle denenirse aşağıdaki **testleri nasıl kanıtlayacağımızı** sırala. Bu tur kod/test uygulaması ve sonuç iddiası YOK.

**T0 — Statik yeterlilik:** gerekli tüm simülasyon alanlarının Save8 v8 içinde varlığı; eski kayıtlarda var/yok matrisi; valid-save ve kötü veri/NaN sınırları; gizli bilgi/MP yetki riskleri.

**T1 — Tek-adım semantik eşdeğerlik:** 500/42 K1 seed 42, gün 5.400 başlatılan N (kesintisiz) ile R (load) ve H (same-process restore). 5.426,5 filo gücü, 5.430 enerji/Etki/gider ve aylık ledger eşiği; aynı siyasi durum/AI kararı/RNG ve kanonik kayıt karşılaştırması. Bugünkü negatif kontrol **68,5804 / 0,7000** farkı yakalıyor; hedef **0** gerçek fark. Yalnız JSON SHA eşitliği yeterli değil.

**T2 — Çoklu gün/ay devam:** gün 5.400–6.120 (ay 180→205); ilk fark günlüğü; ay 188/190/201/203/204/205, filolar, borsa, konsey, diplomasi ve savaş; N/R/H aynı başlangıçtan semantik eşit ve kendi içinde deterministik. Gözlemcisiz \`bare\` kontrolü her iki yolda aynı. \`R2\` ikinci yükleme, tek/no-load ve negatif kayıt testi.

**T3 — K0/K1/K2 ve eski kayıt:** P60, K1 ve geniş P61'in kendi aynı başlangıç snapshot'ları, geçmiş gerçek Save8 v8 örnekleri; bozuk/eski/incomplete alan fail-safe veya güvenli normalize; hiçbir dosya başarıyla açılmış gibi kabul edilip sessiz kaynak/gizli bonus verilmez. Önceki güvenlik normalizasyonu (savaş/pakt/indeks) ve yükleme rollback korunur.

**T4 — Ticaret ve ekonomi:** borsa açık 500/123, doğal K1 171. ayda kuruldu/240. aya 525 gerçek teslim (kontrol referansı, hedefli sayısal hile YOK), aylık kontrat, transit/ambargo, stok düşümü/varış makbuzu, Etki ve filo bakım gideri, olumlu/olumsuz enerji krizleri. R1 fiziksel mal, R2 gerçek stok, R3 insan/host onayı.

**T5 — MP:** Host + iki misafir, Save8 aç/kapat/reconnect, Konsey oyu, insan diplomasi/ilan onayı, mirror beyaz listesi, RNG, gizli bilgi, yarım yüklemede geri alma; gerçek internet/Android yapılmazsa NOT RUN. Günlük host tek yetki.

**T6 — Regresyon/CPU:** P62 K1 tam Node 270 paket tabanı ve 46 tarihsel FAIL/13 NOT RUN ile *yeni FAIL sıfır*; PWA, yatay Chromium, MP kabul; 500/16 64 ilan ve 6 teklifli gerçek savaş ABBA/A/A p95 hedef ≤+%5 ve istatistiksel gürültü. Önceki P62 takipte 64 ilan −%4,49 / +%5,19 olduğundan CPU için otomatik “PASS” yok. Yeni yayın sürüm kimliği/ZIP/Render önerme.

**T7 — Oyuncu deneyimi kabulü:** “Kaydet → çık → geri yükle → aynı komutlarla devam et” ile **gerçek enerji/Etki stok**, aynı filo/koloni, ekonomi kazancı, AI ve savaş cephesi/oy, fiziksel kargo yolu sonuçları; hileli yeniden hesap veya oyuncuya görünmeyen maliyet yok. Kayıt yüklendiği ilk karede görünen gelir/üretim “geçerli simülasyon” ile uyumlu olmalı, fakat salt görsel değer uğruna simülasyon kuralları değiştirilmeyecek.

Her test için: \`girdi SHA / çalışma kökü / başlangıç günü / beklenen doğru sonuç / bugünkü negatif kontrol / PASS koşulu / NOT RUN sınırlaması / muhtemel regresyon\`. **Hâlâ uygulanmadığını** raporda işaretle.

## 6 — Karar matrisi: A uygulanabilir mi, B/C neden farklı?

A'yı **uygulamadan**, üç seçeneği aşağıdaki değişmeyen kısıtlarda karşılaştır:
- **A:** var olan Save8 v8'den anlık uygulanmış durumu elde etme, normal ay-yenilemesini koruma. En az sürpriz adayı **olabilir**, fakat tam alan yeterlilik kanıtı ister. Eğer mevcut eski dosyadan kaybolmuş otoriter faz girdisi çıkarılamıyorsa **KOŞULLU/HAYIR**.
- **B:** ay sınırında tek kanonik yeniden hesap; kesintisiz oyun ekonomisi/AI karar zamanlamasını etkileyebilir. Kullanıcının “kesintisiz oyunu değiştirme” kısıtı altında gereklilik/uyumsuzluk ayrı raporlanır, **tasarım seçimi/uygulama yok**.
- **C:** açık faz/snapshot alanları; yeni Save8 formatı/eski kayıt geçişi ve MP uyumu gerektirebilir; mevcut “biçimi koru” kısıtı altında yetki dışında. Bunun teknik avantajlarını tartışabilirsin; **uygulanmaz**.
- Savaş karar notundaki “aynı vasal çağrısı” seçeneklerini bunlarla karıştırma. O bulgu A'nın veri yeterliliğinin nedeni olamaz; 204. ay savaşı semantik devam testinde izlenir, **savaş mekanik değişikliği yapılmaz**.

Kısa durum tablosu: \`kriter | A | B | C | kanıt | bilinmeyen | oyuncuya etki | kapsam durumu\`. Sonra A için **en küçük potansiyel değişiklik noktası** (fonksiyon/seviye/yeni alan GEREKİR mi) ve **engelleyici tek risk** yaz. “A mümkün” diye açıkça söylemek için hangi 1–3 kilit statik yeterlilik olgusu gerekiyor belirt.

## 7 — Teslim: SADECE rapor ve kanıt, ürün kodu YOK

Codex çalışma dalında:
1. \`reports/codex/SAVE8-A-UYGULANABILIRLIK0-SONUC.md\`: soruya net cevap (EVET / KOŞULLU / HAYIR / KANIT YETERSİZ), ayrıntılı alan envanteri, kaynak satırları, 500/42 aşama izleri, yenileme sıra diyagramı (metinsel), saklanan vs türetilen vs görünüm/izin/veri güvenliği ayrımı, A için minimal sözlü akış, eski kayıt matrisi, MP etkisi, muhtemel eksik alanlar, test planı, A/B/C karşılaştırması, bilinmeyenler, kapsam ve **“UYGULANMADI”**.
2. \`reports/codex/SAVE8-A-UYGULANABILIRLIK0-DEVIR.md\`, gerekirse yalnız ham analiz ve envanter çıktıları \`reports/codex/evidence/save8-a-uygulanabilirlik0/\`, \`CODEX-SON-RAPOR.md\` bağlantısı. Türkçe rapor ve commit.
3. Ürün kodu dosya sayısında değişiklik **SIFIR**, Save8 alan ve format mutasyonu **SIFIR**, yeni savaş/ekonomi/piyasa/borsa mekanik **SIFIR**, Render/merge/sürüm/ücret **SIFIR** olduğunu \`git diff --name-only\` ile doğrula ve rapora yaz.
4. Görev dalını hedefleyen yalnız taslak PR aç; dosya linki, başlangıç ve nihai tam HEAD, PASSED vs EXISTING vs NOT RUN ayrımı, raporun net uygulanabilirlik kararı ve kod değişikliği yapılmadığını sun.
5. **Gerekli alanlar eksikse** yeni format veya motor davranışı gerektiğini dürüstçe bildir ve kullanıcı tasarım kararını bekle. **A/B/C seçim veya uygulama yetkisi verilmedi**. P62 K1 hâlâ Save8 sürekliliği doğrulanana dek yayın BLOKE.

**NET TALİMAT:** Sadece araştır ve somut kanıtlarla A'nın *mevcut Save8 v8 dosyası / eski kayıt uyumu / değişmeyen kesintisiz oyun* şartlarında mümkün olup olmadığını değerlendir. Oyun kodunu, kayıt formatını, ekonomiyi ve savaşı değiştirme. Gereken tasarım kararlarını not et, onay yerine geçme.
