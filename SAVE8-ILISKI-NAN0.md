# STARS — SAVE8-İLİŞKİ-NaN.0 — Planlanan PR #108

## Tek dar görev: 240. ay iki AI ilişkisindeki NaN → null süreklilik farkının kanıtlı onarımı

**Depo:** sarsiss12-dot/Star. **Yürütücü:** Codex (High). **Çalışma dili:** Türkçe.

Kullanıcı, Save8 v8 biçimini değiştirmeden **yalnız kanıtlanmış ilişki ayrışmasının** giderilmesini, yeni alan/biçim/üretim veya kritik tasarım kararlarının ayrı öneri olarak bırakılmasını onaylamıştır. Bu, genel Save8 tam onarımı veya yeni mekanik ekleme görevi değildir.

### 0 — Kanonik taban ve yetki

- **Sabit ürün/doğrulama HEAD:** PR #107, 2b36e7229e93c778900ca1d3aaa6fb055467953a.
- **Son ürün commit'i:** 395697fa425347efae54d5b7b65e3f68debe6e62. Rapor HEAD'i daha yenidir; görev ve yeni uygulama bu **rapor HEAD'inden** ayrılacak ki Codex sonuç testleri kaybolmasın. İkisinin farkını doğrula.
- **Görev dalı:** codex/stars-save8-iliski-nan0-gorev. **Uygulama dalı:** codex/stars-save8-iliski-nan0, görev dalının sabit son commit'inden oluşturulacak. Uygulama → görev dalı taslak PR. Main/rebase/force-push/Render/Claude/ZIP/tag/sürüm veya ücretli işlem YOK. Kullanıcı izni olmadan başka PR'ı merge etme.
- İlk önce AGENTS.md, GPT-DEVIR.md, CLAUDE.md, CODEX-SON-RAPOR.md, PR #107 sonuç/devir ve PR #94/#95 genel Save8 araştırması. Kodu raporla karşılaştır, önce K0 negatif kontrol.
- Sabit oyun kimliği 96h10p58 / MP.8.9b57, Save8 v8, MP paket 4, protokol 1. Yeni kalıcı alan, Save8 kayıt formatı, MP mesajı, RNG tüketim değişimi, yeni AI/diplomasi stratejisi, savaş/konsey/federasyon dengesi ve büyük yeniden mimari TASARIM ONAYI YOK. Böyle bir gereksinim çıkarsa o alt işi BLOKE et ve ayrı öner.

### 1 — Doğrulanmış tanık

PR #107 raporu ve ham dosyaları:

- reports/codex/SAVE8-GENEL-ONARIM0-SONUC.md özellikle §6/§13, DEViR.
- reports/codex/evidence/save8-genel-onarim0/e2/ulu-11-m240-tani.json
- reports/codex/evidence/save8-genel-onarim0/e2/ulu-11-m240-etki.json
- research/save8-genel-onarim0/ay240-tanik.cjs ve nr-dogal.cjs.

100 sistem / 9 AI, tohum 11. Ay 223 **gün 6690** sırasında bağımsız devlet 12 (raporda Bağımsız Kolonyal Lig, Eshdeth I) için ilişki NaN ilk kez gözlenmiş. Gün 7215,5'te N kesintisiz dünyada emps[12].rel[10] ve emps[12].rel[11] **NaN**, R ve R2'de **null** (JSON.stringify NaN'yi null kodluyor). Gün 7230 ilk Save8 SHA farkı; R'de ilgili iki ilişki aylık 0,3 ardından 60 günlük kesitte 0,6 olabiliyor, N'de NaN kalıyor. Tanık çalışma ortamında iki alan R'de geçici olarak NaN'ye döndürülünce N/R byte farkı kayboluyor; **bu geçici tanı yöntemini ürün onarımı diye uygulama**.

Başka bağımsız bulgu: R'nin canlı görüş kümesi N'den farklı, beş sistem (5,13,73,82,84) ve dört yabancı filo yalnız R'de görünebiliyor. G.vis / G._sensorVision geçmişi Save8'de YOK. sys._reach ve gelir ağ detayı da kalıcı otoriter veri eksikliği taşıyor. Bunlara bu görevde dokunma; ilişki NaN sorunu çözüldü diye **genel Save8 TAMAM** deme.

PR #107 kanıt: 48 doğal kontrol noktasının 22'sinde kayıt farkı, RNG 240/240 eşit; hedefli 12/12, eski kayıt 42/42, yerel Chromium 32/32. Tam Node ham taraması 11 timeout ve önceki FAIL, CPU açık. Bunlar tarihî referans; adayda yeniden koşulmamış testi PASS yazma.

### 2 — A: İlk geçersiz ilişki nerede doğuyor?

1. K0 temiz worktree PR #107 HEAD. seed 11 ulu/9 doğal 0→223 ay (gün 6690) ve 240. ay örneğini **tekrar üret**. İlk gerçek NaN yazan fonksiyon/satır/çağrı yığını, mutasyon öncesi ve sonrası, devlet 12'nin gerçek doğum/ayrılıkçı durumu, ilişki dizi boyutu, 10 ve 11'in devlet yaşaması/temas/savaş durumu. NaN'nin ilk ortaya çıkışı ile sadece ilk gözlendiği gün farklı olabilir; kanıt bunu ayırmalı.
2. main.js başlangıç ilişkileri, diplomasi ilişki tick/drift, ayrılıkçı veya bağımsız devlet yaratımı, ölen devletler, relation clamp/matematik, yeni indeksler, iki yönlü ilişki, kayıt ve yükleme normalizasyonunu tara. Null/undefined/NaN/gerçek 0 birbirinden ayrı. NaN kaynağı gösterilmeden genel relation clamp, serializer veya bütün devletlerin ilişkisine küresel 0 yazma.
3. Gözlemci kendi başına RNG veya Save8'i değiştirmesin: K0 gözlemci ve çıplak doğal oyun aynı gün/RNG/ilgili kaynak; negatif kontrol çıkar. K0'da gün 7230 N/R farkı gözlenmezse başka bir gözlem üzerinden düzeltme varsayma.

### 3 — B: En küçük güvenli kod düzeltmesi

- **Tercih:** Doğal AI ilişkisinin ilk geçersiz üretildiği noktayı düzelt. Hata bir yeni devlet/ayrılıkçı için eksik dizinin okunmasıysa **mevcut kanonik ilişki başlangıç politikasını** kullanarak o hedefi düzgün başlat; genel ilişki aralıklarını, diplomatik teması, savaşı, pakt/ambargoyu, federasyon/doktrin ve AI kişilik katsayılarını değiştirme.
- Geçerli sonlu eski değerler ve diğer devletlerin ilişkileri birebir. Sadece gerekli yeni AI veya gerçekten geçersiz hesap sonucu sonlu hale gelsin; RNG ek çekim 0. Buradaki dar bugfix N'nin geçmiş NaN davranışını değiştirebilir: ilk gerçek farklı davranışı, savaş/diplomasi/ekonomi/oyuncu ve RNG etkisini K0 ile karşılaştır. Çok sayıda devlet/diplomatik sonuç değişiyorsa kapsam büyümüş demektir; **BLOKE + rapor**. Geniş veri normalizasyonunu gizlice yapma.
- JSON biçimi/alan ekleme, NaN'yi string olarak kodlama, null'ı otomatik NaN'ye geri yükleme veya ham save edit YASAK. Gerçek null ile kayıp NaN geçmişi ayırt edilemez; eski dosya kendiliğinden “tam tarihî eşdeğer” olmayabilir. Eski Save8 v8 güvenle açılmaya devam etsin.

### 4 — C: Test ve karşılaştırma kapıları

**C1 — Negatif K0:** Doğal seed11 ulu/9 gün 6690 ilk geçersiz ilişki, 7215,5 N=NaN ve R=null, gün 7230 ilk SHA farkı, sonraki iki aylık relationship drift. Gerçek ham JSON fark ve RNG.

**C2 — Aday pozitif:** İlk NaN kaynağı kapanıyor, ortaya çıkan sonlu relation **aynı oyun başlangıç politikasına** uyuyor, ilgili çiftin N/R/R2 ilişkileri ve Save8 SHA gün 7215,5/7230 ve sonraki 60 günde eşit. Yalnız geçici tanık olarak NaN/null değiştirip PASS üretme. Aynı senaryodaki önceden bilinen G.vis/sys._reach farkı ve diğer 48 matris ayrışmaları ayrıca raporlanır.

**C3 — Başka devlet ve kapsam:** iki ek tohum, orta ve büyük galaksi, yeni bağımsız/ayrılıkçı devlet ve araya ölü/temassız devlet girişi; yanlış indeks/undefined, çift ilişkiler, pakt/ambargo/war, devlet kurucu, federasyon, vasallık, AI kararları ve oyuncu diplomatik görünümü. Hedeflenen kök dışında sonlu ilişkiler K0 ile aynı. Kontrollü fixture doğal oyun diye sunulmasın.

**C4 — Eski v8 kayıtları:** PR #107 42 arşiv kayıt yükleme/30 gün devam; sahte relation null/undefined/dizi uzunluğu, bozuk sayılar; eski kayıt güvenliği ve MP host otoritesi. Geçersiz string/NaN code'u yetkili ekonomik veya diplomatik değer sayma. Save8 v8, paket4, protokol1 aynen.

**C5 — Uzun eşdeğerlik:** N / R / R2 100/9 seed 11, 240. ay çevresi ve 60 gün; 100/9 ve 500/16 iki ek tohumdan kontrol noktaları ay 60/120/180/204/240. RNG, Save8 semantik+byte (gerekçeli diğer açık farklar hariç), stok/Etki, filo, savaş cephesi ve pakt/izinler. 22/48 tüm farklar çözüldü deme; her açık kökü kendi adıyla izle.

**C6 — Multiplayer:** host+B+C gerçek Chromium relay, DA/DB, N/R/J/I, TD/TD500, BR/BR500, AM/AM500, TE/TE500 (sıralı), oyuncu arayüzü ve gizli yabancı diplomat/liman/ekonomi verisi; ret komut stok, konvoy, teklif, RNG değiştirmez. Gerekli gerçek test yapılmazsa NOT RUN.

**C7 — Tam Node ve CPU:** STARS_TEST_WORKERS=3 node tests/run-all.js aynı ortam/worktree'de K0/aday. PR #107 285 paket, ayrı timeout/FAIL kümesi; yeni assertion FAIL 0, timeout artışıyla PASS uydurma. 100/9 ve 500/16 ABBA/A/A ay p50/p95, AI ilişkilerinin doğum/tick maliyeti, kare başına yeni galaksi taraması 0. PR #107 CPU kabulü açık; bu dar görev CPU sorununu çözdü iddiası yok.

**C8 — Manifest/saha:** python3 tools/verify-release.py PASS, manifest yalnız değişen runtime SHA. Fiziksel Android, WAN/LAN, canlı Render NOT RUN. Main, sürüm, Save8 biçimi, MP protokol, ücretli işlem, deploy değişmez.

### 5 — Görev dışı kritik kararlar

- sys._reach son uygulanmış askerî sınır, G.vis / G._sensorVision gerçek görünürlük, _incomeDetail/e.incNet gibi anlık kalıcı faz alanları: **yeni Save8 alan/biçim için kullanıcı kararı gerekli**. Öneri ayrı, bu görev uygulamaz.
- Görünmeyen ama istihbaratla tanınan yabancı liman D-1, Borsa 90→91 gün E-1, AFL-1 AI bayat _trCache tahmini, PR #107 22/48 kalan doğal kayıt farkları ve host yayın/ilk ay CPU açık. Bunlar da bu görevin kapsamına girmez.
- Eğer relation NaN kaynağı da oyun kuralı/formatı için onaylı büyük tasarım gerektiriyorsa **güvenli kodu uygulama, kanıtıyla BLOKE**. Kullanıcı yeni karar verene kadar diğer alanları değiştirme. Birçok konuyu tek PR'a katma.

### 6 — Teslim biçimi

Uygulama dalı codex/stars-save8-iliski-nan0; taslak PR görev dalı codex/stars-save8-iliski-nan0-gorev hedefli. PR numarası önceden varsayılmayacak.

- reports/codex/SAVE8-ILISKI-NAN0-SONUC.md; reports/codex/SAVE8-ILISKI-NAN0-DEVIR.md.
- reports/codex/evidence/save8-iliski-nan0/ ham K0/aday N/R/R2, ilişki doğum tanısı, SP/MP, eski v8, Node, CPU, ekran/log; research/save8-iliski-nan0/ tekrar üretim araçları ve tests/ gerçek kabul testleri.
- CODEX-SON-RAPOR.md son rapor bağlantısı; RELEASE-MANIFEST.json yalnız runtime dosyası değişmişse SHA güncelle; verify-release PASS.
- Her kapı TAMAM/KISMEN/BLOKE/NOT RUN. PR URL, kaynak 2b36e7..., üretim 395697..., görev commit, yeni ürün ve son rapor HEAD raporda; fiziksel saha NOT RUN. Hataları ve başarısız testleri saklama.

**Bitiş:** Kanıtlanan iki AI ilişki NaN ayrışmasının üretim kökünü güvenli en küçük onarımla düzeltip gün 7230 N/R/R2 eşdeğerliğini göstermek. Yetkisiz Save8 alanı/formatı ve yeni diplomasi dengesi eklemeden; mümkün değilse açık BLOKE, genel Save8 kısmi ve yayın kapalı.
