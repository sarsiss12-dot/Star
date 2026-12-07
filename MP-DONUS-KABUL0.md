# STARS — MP-DÖNÜŞ-KABUL.0
## Aynı odaya yeniden katılım ≠ Save8 kaydından yeni odaya dönüş — otomatik multiplayer saha öncesi kabul

**YÜRÜTÜCÜ:** Claude Code (High).
**TEK DEPO:** \`sarsiss12-dot/Star\`.
**KULLANICI KOŞULU:** Kullanıcı şu anda fiziksel test yapamıyor. Kendi test ortamında yerel Node + gerçek Chromium/WS relay ile ilerle. Gerçek Android ve dış internet tamamlanmış sayılmayacak. Kullanıcıya test, ekran görüntüsü veya kayıt sağlama işi yükleme.

## 0. Başlangıç, branş disiplini, yasaklar

- **Kanonik sabit ürün tabanı:** Açık taslak **PR #100** uygulama HEAD'i **\`89eda71d14d740e1c7f90be15e524086e75f704e\`**, \`claude/stars-borsa-ilan-suresiz0\`. Süresiz ilan ve sade Borsa çalışmalarını bozmadan aynı ürün kodunu temel al. Görev dalı yalnız bu belgenin eklendiği commit kadar ileri.
- **Görev belgesi/dalı:** \`MP-DONUS-KABUL0.md\` / \`claude/stars-mp-donus-kabul0-gorev\`. Bu görev dalında ürün kodunu değiştirme.
- **Gelecekte uygulama/test dalı:** \`claude/stars-mp-donus-kabul0\`; bunu görev dalının güncel HEAD'inden AYRI aç. Görev dalını hedefleyen **taslak PR**; main'e merge yok. Bu sohbet uygulama başlatma yetkisi değildir.
- Önce \`AGENTS.md\`, \`GPT-DEVIR.md\`, \`CLAUDE.md\`, \`CODEX-SON-RAPOR.md\`, PR #100 sonuç/devir raporu, MP.4 kayıt→yeni oda, PR #49 MP-FIELD-VERIFY, PR #55 MP-SYNC-FED, PR #59 MP-P42-SAHA, PR #96/#99/#100 MP ticaret test kanıtlarını oku. Kaynakların oynanabilir dalda bulunduğunu ve \`tests/browser-mp8.cjs\` senaryolarını doğrula.
- **Ana ayrım:** A) Host ve oda **yerinde kalırken** mevcut odaya dönmek; B) Host tümünü kapatıp **Save8'den yeni oda kodu** üretirken eski devlete dönmek. Birinin PASS olması ötekinin PASS olduğu anlamına gelmez. Saha talebindeki en önemli iki ayrı kapı bunlar.
- **Mutlak yasak:** main merge, rebase/force-push, Render/canlı sunucu, canlı internet/relay, dış ücretli hizmet, ZIP/tag/yayın, sürüm yükseltme, Save8 v8 biçimi veya MP paket/protokol değişikliği. Oyun kimliği **96h10p58 / MP.8.9b57**, Save8 **v8**, MP paket **4**, protokol **1** korunacak.
- Sadece yeniden üretildiği kanıtlanan MP katılım/bağlantı/görünüm problemi için **dar ürün düzeltmesine** izin var. Hata bulunmazsa çalışma yalnız test + ham kanıt + Türkçe rapor. Yeni chat, haber/olay çubuğu tasarımı, Borsa/Süresiz İlan, transit/ambargo, ekonomi, 3→5 menzil, savaş/federasyon AI'sı, bilim ekranının genel yeniden çizimi ve genel Save8 eşdeğerlik onarımı kapsam dışı.
- PR #94/#95 genel **Save8 devam eşdeğerliği** (özellikle eksik \`sys[]._reach\`, enerji/Etki/savaş ayrışması), PR #97 borsalı/geç oyun CPU, misafir yerel “Uygun rota yok” önizlemesi ayrı açık sorunlar. Hedefli v8 oda dönüşü PASS genel Save8 yayın engelini KALDIRMAZ.

## 1. Kanonik test ön hazırlık — aynı ortamda K0 negatif kontrol ve tanı

- PR #100 sabit SHA'yı yerel temiz çalışma ağacında doğrula; dalın ilerlemesini sessizce içeri alma. Test giriş \`env\`, Node/Chromium sürümü, yerel relay portu, oyun kimliği, ilk Save8 hash, son HEAD, kullanılan seed/AI/sistem sayısı kanıtla.
- Kaynak yollarını incele: \`tests/browser-mp8.cjs\` **N** ağ kopması / aynı oda, **R** kayıt→yeni oda; varsa **J** hedefli olay/tersane devamı; \`tests/browser-mp-pwa-resume.cjs\` eski PWA / sürüm reddi; \`research/mp6/client/guest-stars.js\` yeniden eşitleme / komut bekleme; \`research/mp6/client/join.js\` oda ve koltuk seçimi (yol dosyası gerçekten var mı doğrula); host/relay kimlikleri, host save/resume, \`research/mp6/mirror.js\`, yardımcı \`tests/helpers/mp89-resume-fixture.cjs\` ve PR #100 \`MP8_SCEN=BZ\` kayıt→yeni oda.
- Önce mevcut N/R/J kodlarını gerçekten çalıştırıp **A** ve **B** için ilk davranışı ve test açığını yaz; “eskiden geçiyordu” demek yeni kaynakta PASS sayılmaz. Eski testin başarısızlığının senaryoya ait mi, fixture/ortam mı, yoksa bilinen genel Save8 devam sorunu mu olduğunu ayır.
- Yalnız **yerel** üretim relay süreci + yerel TLS vekili + ayrı Chromium profilleri. Gerçek WebSocket, gerçek oyun arayüzü/host onay yolu ve gerçek \`Save8\` serialize/load kullan; yalnız sahte HTTP/örnek JSON ile başarı iddiası kurma. Mobil Chromium yatay emülasyon testtir; fiziksel Android değildir.
- Kullanıcı kaydı veya kişisel ekran görüntüsü yok; yalnız sentetik dünya ve testte üretilen kayıtlar, anonim/sentetik takma adlar.

## 2. KAPI A — AYNI ODAYA YENİDEN KATILIM (host aynı oda koduyla devam)

Başlangıç: host H + misafir B/C aynı oyunda, ayrı profiller, atanmış farklı insan devletleri; AI/konsey/teklif/anomali üretimini gözlenebilir fixture ile hazırla. Oda kimliğini ve B/C devlet IDsini ilk başta imzala.

**A1 — Kısa kesinti:** B WebSocket bağlantısını 3–5 saniye kes, host çalışsın, otomatik yeniden bağlan, aynı **oda koduna** ve aynı \`empireId\` koltuğuna döndüğünü doğrula; görünüm revizyonu yetişsin. Aynı oyuncu için ikinci koltuk / yeni devlet oluşmasın. Odaya dönmeden komut host'a ulaşmasın.
**A2 — Uzun kesinti:** 30 saniye bağlantı kes + yeniden bağlan. Host dünya tarihi ilerlediyse misafir en yeni tam/fark aynasını alsın; yetkisiz görünüm yok. Bekleyen \`cid\` emrinin host'ta bir kez uygulanıp uygulanmadığını ve geri bildirimini denetle; ret / timeout / \`dup\` net.
**A3 — Tarayıcı/PWA:** B sekmesini kapat/aç ve aynı oda koduyla taze bağlan; B'ye eski insan devleti atansın. PWA arka plan/ön plan döngüsü (CDP page freeze veya mobile suspend simülasyonu) sonrası harita, filo çizimi, saat ve kontroller toparlansın. Kapanıp açılmayan gerçek Android PWA deneyini **NOT RUN** diye ayır.
**A4 — Host kısa kopma:** Host bağlantısı 5–8 saniye erişilmezken misafir \`host yok\` görmeli, sahte emir sonucu yok. Host **aynı odaya** geri dönünce B/C resync, devam eden sıra ve ilk emir bir kez. Relay tamamen kapatılıp oda kalmamışsa “aynı oda” başarı iddiası yok; bu B senaryosu değildir.
**A5 — Çift sekme / yanlış kimlik:** B aynı profille ikinci sekmeyi açıp aynı koltuğa dönmeye çalışır; tek koltuk, iki farklı canlı komut kaynağıyla iki kez ödeme/üretim yok. Yanlış oyuncu oturumu veya üçüncü misafir B'nin devletini alamaz. Tamamen farklı profilin kimlik/koltuk kuralını koddan doğrula, otomatik devlet hırsızlığı veya gizli aidiyet sızıntısı yok.
**A6 — Önceden bildirilen saha riski:** Harita ilerlemeyi bırakıyor, misafir filosu hareket etmiyor, diplomasi/anomali kartı çıkmıyor durumu yeniden üretmeye çalış; **host game day / host publish rev / B ws receive rev / B applied rev / son snapshot / kullanıcı emir cid ve host cevabı / UI render frame / sekme arka plan durumu / etkin pause/decision / oyun hızı** ayrı kaydedilmeli. Host kararı nedeniyle zaman durmuşsa “MP desync” diye yanlış etiketleme.
**A7 — Olay/keşif/izin:** Tek misafire ait doğal veya deterministik hazırlanan bir bilim/anomali kararı, kendi haberi, diplomatik teklif ve host yetkisinde yapılmış üretim/filo değişikliği reconnection öncesi ve sonra gözlensin. B için yetkili keşif haritası diğer tarafın gizli sistemlerini içermesin; C kendi yetkili olaylarını görsün. Genel bilim ekranını bu görevde refaktör etme.

A kabulü: son alınan/uygulanan revizyon host'un B/C için yetkili aynasıyla aynı, aynı devlete dönüş, bir işlem tek uygulama, bilgi sızıntısı sıfır. Sadece bağlantının kurulması yeterli değil; **ilk gerçek filo veya tersane emri** host ve misafir dünyasında bir kez doğrulanmalı.

## 3. KAPI B — SAVE8 KAYIT → TAM KAPAT → FARKLI KODLU YENİ ODA

Başlangıç: H+B+C odada, B/C kimlikleri, sistem ve keşif bilgisi, en az bir **bekleyen insan diplomasi teklifi veya Konsey oyu**, bir **oyuncuya özel bekleyen bilim/anomali olayı**, bir tersane kuyruğu, bir filo emri ve mevcut varsa Borsa açık ilan/ücret durumunu bilinen gerçek test yollarından hazırla. Hazırlayıcı adımları doğal oyun vs sentetik fixture diye işaretle.

**B1 — Gerçek Save8:** Host normal Save8'i üretir; içeriği ve SHA-256, \`G.day\`, \`G.rs\` RNG, human seat mapping, pending decisions, inbox/offers, board/contract/convoy/council/war/federation özetini ölç. Değer olmayan alanları uydurma. Oyun karar penceresinin açık olmasından kaynaklanan bilinçli duraklamayı açık ölç.
**B2 — Tam kapatma:** H/B/C sayfaları, profillerin açık sayfaları ve relay süreci tamamen kapansın; eski odanın kodu artık yeni odanın kodu değildir. Yeni relay süreci oluştur; H oyun arayüzünden **KAYITLI OYUNA DEVAM ET** ve yeni oda kurma akışı ile **farklı kod** almalı.
**B3 — Koltuklar:** B yeni kodu elle girsin, C davetle katılsın; eski \`empireId\`, \`human\`/koltuk haritası, isim ve yetkili sensör haritası korunsun. Yeni oyuncu eski devletin kimliğini ele geçirmesin. Eski oda koduyla yeni odaya giriş yanlışlıkla başarılı olmasın. Eski koda bağlanma sonucu bekleniyor/başarısız olarak belgelensin.
**B4 — Gecikmeli dönüş:** Host B/C yokken örneğin 30 oyun günü ilerlesin; yalnız host'un kişisel bilimi, B/C'ye ait özel bekleyen bilim/anomali kararlarının sahibi, diploma/konsey teklifi ve süresi gibi zaman eksenini koru. B/C dönünce kendi olay kartlarını görsün; C'ye B'nin kararları sızmasın. Süresi normal olarak biten teklif “kayıp” değil, kanıtlı expiry. Host ile misafir ayna revizyonu ve gün aynı dünya için tutarlı.
**B5 — İlk gerçek emir ve idempotency:** B ilk filo rotası ve tersane gemi siparişini gerçek arayüzden versin; host kuyruğu/konumu ve tek kaynak kesimi ile B ekranı eşleşmeli. Host cevabı düşürülüp aynı \`cid\` tekrarlandığında çift gemi/çift ödeme yok. Önceden bekleyen teklif için yeniden onayda da tek işlem.
**B6 — Yeniden kopma:** Yeni odada tekrar B kopup döndüğünde A protokolüyle aynı koltuğa geri gelsin; **B ilk kayıt sonrası dönüş** ile **A sonraki aynı odaya dönüş** iki ayrı başarı satırı.
**B7 — Tarih ve Save8 sınırı:** Save8'nin tam genel kesintisiz/kaydedip devam ekonomik sonuçlarının eşit olmasını bu işte düzeltmeye girişme. Aynı yükleme girdisiyle tek kod/tek süre/RNG korunuyor mu ve otoriter snapshot doğru mu ölç; P62 \`sys[]._reach\` eksikliğini “bu görev çözdü” deme. PR #100 süresiz ilanı ve diğer market durumlarının hedefli roundtrip korunmasını kontrol et; ticaret motorunu değiştirme.

B kabulü: **yeni oda kodu**, **eski insan devletleri**, host kayıtlı doğru dünya, kişisel olayların doğru sahibi, **ilk gerçek emir bir kez**, gerekirse yeni oda içi tekrar bağlantı, gizli veriler yalnız yetki kapsamında.

## 4. Çapraz matriks, deterministik doğrulama ve ölçüm

**Girdi setleri:** Küçük \`100 sistem / 9 AI\` ve büyük \`500 sistem / 16 AI\` (motorun desteklediği gerçek konfigürasyonları doğrula). Aynı test seed'iyle H+B+C için ayrıca 800×360, 844×390, 915×412 yatay mobil Chromium; hepsinin CPU kapasitesi/çalışma süresi kanıtlı değilse fiziksel ölçekli kesim olarak işaretle. 100/9 için A1–A7 ve B1–B7; 500/16 için özellikle A2/A3/A6 ve B2–B6 + mümkünse 15 dakikalık açık/kapalı pencere oturumu. Testleri sırayla çalıştır; kaynak engeli varsa “NOT RUN” açıklaması.

| Matris | Doğrudan kontrol |
| --- | --- |
| A kısa/uzun ağ | birden çok tekrar, aynalar ve resync kimlikleri, aynı oda |
| A host kesintisi | \`host yok\`, zaman durumu, geri dönüş, emrin tek uygulanması |
| A sekme/arka plan | scroll/PWA durumu, eski komutun çifte yürümemesi |
| B host save/kapama | gerçek v8 Save8, kapanmış relay, yeni kod |
| B insan koltukları | B/C eski devlete dönüş, birer yetkili kimlik |
| B olaylar | bekleyen/doğan olay sahibi; \`expired\` vs görünmez ayrımı |
| B ilk işlem | tek gemi, tek alaşım/enerji kesintisi, doğru filo hareketi |
| B tekrar kopma | yeni odada A davranışı |
| P0 harita | host publish / misafir alım / misafir uygulama revizyonu; gerçek freeze |
| güvenlik | MP host tek otorite, gizli harita/liman/ayrık devlet olayı sızmaz |

- Ölçümler: olay ve komut başına zaman, \`cid\`, host/guest \`world rev\`, \`mirror rev\`, \`last apply\`, \`G.day\`, oyun \`speed\`, \`paused\` nedeni, bağlantı \`readyState\`, bekleyen teklif/oy sayısı, filo ve tersane varlıkları, ödeme/konvoy defteri. Salt-okunur gözlemci kesinlikle RNG veya gün değiştirmez.
- Testler \`node tests/run-all.js\`, mevcut \`MP8_SCEN=N,R,J\` ve gerekli \`O,I\`, PR #100 \`BZ\`, \`BS,BI,TI,CB\`, PWA ve eski sürüm katılım reddi regresyonunu hedefli kapsar. Yeni testler varsa mümkünse \`tests/helpers/mp-donus-kabul0-*.cjs\` ve \`tests/browser-mp8.cjs\` içinde **yeni ayrı A/B senaryo bayrakları**; mevcut N/R/J PASS beklentisini anlamsızlaştırma.
- Bilinen eski FAIL/NOT RUN listesi PR #100 ile aynı ortamda kıyaslanmalı; yeni kalıcı FAIL sıfır. \`verify-release.py\` (eğer runtime değişirse ilgili manifest hash; sürüm yok). Save8/RNG referans kökle no-trigger dünyada aynı; düzeltme gerekli olup tetiklenirse ilk fark ve sebebi ay ay raporlanır.
- Dış gerçek Android, LAN, farklı operatör üzerinden gerçek internet ve canlı Render **NOT RUN**. Chromium emülasyonu ile gerçeği karıştırma. Fiziksel saha için sonunda kısa manuel checklist öner, fakat kullanıcıdan şu an test isteme.
- Uzun oturumda harita donması veya olay kaybı yeniden oluşmazsa **YENİDEN ÜRETİLEMEDİ / SAHA BEKLİYOR**; “çözüldü” değil. Testin doğal vs fixture olaylarına, host kararı yüzünden pause durumuna dikkat et.
- Gerçek hata varsa önce **K0'da tekrar üret → hangi kaynak fonksiyon neden → en küçük kod düzeltmesi → aynı durumda A/B regresyon**. Kanıt yoksa ürün değişikliği yapma. Yeni chat, bilim form refaktörü, ekonomi ve genel Save8 onarımı yok.

## 5. Teslim ve kabul kapıları

**KAPI A — Aynı oda:** Tek kimlik, aynı devlet, gerçek rejoin, ayna/harita, ilk emir tek, gizlilik. \`TAMAM / KISMEN / BLOKE\`.

**KAPI B — Yeni oda:** H Save8→tam kapanma→farklı kod; B/C önceki devlet, kişisel bekleyen olay, tek ilk emir ve tekrar kopma. \`TAMAM / KISMEN / BLOKE\`.

**KAPI C — Uzun oturum ve eski saha hatası:** Harita freeze, ayna lag, olay yokluğu/expiry, veri toplama; **görülmediyse** \`YENİDEN ÜRETİLEMEDİ\` + gerçek saha \`NOT RUN\`.

**KAPI D — MP güvenlik:** Host tek otorite, kişisel bildirim/harita sızıntısı yok, stale/duplicate komut reddi.

**KAPI E — Save8 ve regresyon:** Hedefli konum/kimlik/olay/Board v8, eski tam Node FAIL listesi, perf/CPU açık risk, sürüm/protokol ve genel Save8 engeli ayrı.

**KAPI F — Saha:** Fiziksel Android/gerçek internet/LAN/Render testleri yapılmadıysa \`NOT RUN\`. Kullanıcı için ileride iki Android ve farklı ağlarla **A, B ayrı** en kısa kabul adımları.

**Türkçe GitHub teslimleri:**
1. \`reports/codex/MP-DONUS-KABUL0-SONUC.md\`: tam ürün/başlangıç/bitiş SHA, A/B ayrı test tablosu, 100/9 ve 500/16, host/guest \`rev\` izleri, ilk emir/tek ödeme, bekleyen anomali ve diplomasi, Save8 özgün/sonraki dosya hashleri, gizlilik, manuel saha NOT RUN, eski problem yeniden üretildi mi, tüm PASS/FAIL/NOT RUN.
2. \`reports/codex/MP-DONUS-KABUL0-DEVIR.md\` ve \`CODEX-SON-RAPOR.md\` bağlantısı; ham kanıt \`reports/codex/evidence/mp-donus-kabul0/\`; yalnız gerektiği kadar test/helper kodu ve **kanıtlanan** düzeltme.
3. GitHub'da **\`claude/stars-mp-donus-kabul0\` uygulama dalından \`claude/stars-mp-donus-kabul0-gorev\` görev dalını hedefleyen taslak PR**; URL, tam son HEAD, değişen dosyalar ve test matrisi. Merge, Render, ücret, yeni sürüm, genel Save8 biçim değiştirme **YOK**. PR açılamazsa tamamlandı deme, nedenini kaydet.

**Kısa ilke:** Gerçek cihazı kullanıcı şimdi test etmiyor; Claude Code mümkün olan tüm yerel oturum/relay/Chromium kanıtını topluyor. Aynı odaya dönebilmek ile Save8'den başka kodlu yeni odaya dönebilmek kesinlikle birbirinin yerine yazılmaz.
