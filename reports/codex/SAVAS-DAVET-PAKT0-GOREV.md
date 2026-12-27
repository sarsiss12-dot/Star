# STARS — SAVAŞ-DAVET-PAKT.0
## Koşullu savaş daveti, pakt ihlali ve çoklu davet

**Codex / HIGH.** Önce kanıt, sonra en küçük güvenli uygulama ve hedefli test. Bu faz kültür özelliği değildir; kültür kapalıyken de normal diplomasiye uygulanır.

### 1. Taban ve kapsam

- Depo `sarsiss12-dot/Star`; oynanabilir geliştirme tabanı PR #142, `codex/stars-kultur-v3-boyutsal2`, HEAD `b9b272d861bb5abb65b196deaa37eefea31aa31a`. Görev belgesi ve güncel yol planı `codex/stars-savas-davet-pakt0-gorev` dalında. Görev dalından `codex/stars-savas-davet-pakt0` çalışma dalını oluştur; PR hedefi #142'nin dalı. İlerleme varsa farkı doğrula, ilgisiz değişiklikleri ezme ve kullandığın tabanı raporla.
- Önce AGENTS.md, GPT-DEVIR, CLAUDE ve ilgili devir/sonuç dosyalarını, güncel ILERI-GELISTIRME-PLANI.md, P2 sonucu ve varsa önceki SAVAŞ-DESTEK-AI0 raporunu oku.
- P2 tabanı: 62/64 normal kültür, 1/13 zirve, 0/15 sentez; portal P3 daha sonra. BUILD 96h10p58m2sb1 / MP.8.9b57m2sb1, Save8 v8, MP5 yazıcı / MP4+5 okuyucu, protokol 1. MP sohbet askıda; kültür ve portalların içeriğini değiştirme. Sentezler normal ağaçlar, zirveler, doğal AI ve temel denge doğrulandıktan sonra en son.
- Sadece bu faz. Yeni savaş motoru, diplomasi rewrite, yeni save formatı, zorunlu yeni MP protokolü, main merge, release, deploy, ücretli işlem yok.

### 2. Mevcut davranışı doğrula

`diplomacy.js` içinde `warSupportGate`, `warCoalitionCandidates`, `warSupportOptions`, `warHelpOptions`, `warSupportRouteState`, `canPromiseWarOn`, `warDeclarationAccess`, `warDeclarationPreview`, `declareWar` / `endTreatiesForWar`, AI `aiWarJoinGate`, `aiRespond('warJoin')`, `aiWarHelpAsk` ve ilgili gerçek UI/MP emirlerini takip et. İlan öncesi ve aktif savaş daveti ayrı yollarını kanıtla. Mevcut pakt doğrudan ret sebebi; gerçek savaş ilanında `hadNap`, `remember(...,'paktBozdu')`, diğer uygun devletlerde −14 ilişki, `oathBreakRecord` zaten bulunuyor. Önceki ittifak feshi `breakAlly`, mevcut ittifak ve kolektif savaş kuralları olduğu gibi korunmalı. Mevcut toplu yardım/davet UI'sı varsa onu kullan; paralel sistem kurma.

### 3. Kullanıcı kararı: tüm uygun bilinen devletlere davet

- Hedef ile geçerli saldırmazlık paktı (NAP) olan devletler artık salt bu nedenle listeden çıkarılmayacak veya davet tuşu kilitlenmeyecek. İlan öncesi pazarlık ve devam eden savaş destek tekliflerinde açık işaret: “Savaşa katılırsa saldırmazlık paktını ihlal eder; diplomatik itibar kaybı doğar.” Normal adaylar ve riskli adaylar ayırt edilsin; mevcut cezanın gerçek etkisi önizlemede gösterilsin.
- Herkese = temas kurulmuş, gerçekten davet edilebilir devletler. Hedef, bilinmeyen/ölü devlet, zaten katılanlar, karşı tarafta fiilen savaşanlar ve gerçek yasal engeller (doktrin, vasallık/federasyon yetkisi, zorunlu barış, Konsey yasağı, gerçek savaş tarafı uyuşmazlığı vb.) otomatik aşılmaz. Gerekçe göster. Mevcut meşru `breakAlly` imkânı ve sınırlaması korunur; yasa dışı ittifak ayrılığı açılmaz. Rota/izin sorunu mümkünse uyarı ve AI karar girdisi; sihirli rota, geçiş izni veya askeri erişim yaratma.
- NAP'a sahip davetliyi zorla savaşa sokma. Host ve insan davetli mevcut teklif ekranında gerçekten görüp pakt ihlalini bilinçli olarak kabul/ret/karşı teklif edebilsin. Kabulün savaş öncesi taahhüt mü yoksa aktif savaşa gerçek giriş mi olduğunu dürüstçe belirt. Sponsorun gönderme onayı davetlinin rızası değildir.

### 4. Gerçek işlem ve bütünlük

- Teklifte/taahhütte açık, serialize edilebilir risk koşulu (örn. `breakNap` ve gerektiğinde ilgili sözleşme/savaş doğrulama bilgisi) tut; mevcut veri şemasına geri uyumlu ekleme. Yalnız yetkili host durumu ve gönderici/davetli kimliği doğrular. Eski kayıt/tekliflerde eksik alan ihlal rızası sayılmaz.
- Davet yollamak, karşı teklif, reddetmek veya yalnızca ön taahhüdü kabul etmek paktı bozmaz, ihanet/ödeme yaratmaz. Gerçek savaşa girişte mevcut savaş ilanı işlemi paktı görerek normal cezayı **tam bir kez** uygular, anlaşmayı temizler, gerçek savaş başlatır. Paktı ceza hesabından önce silme; ikinci bir hafıza/itibar/ödeme mekanizması yazma. Vaat, mevcut sözleşme koşullarına göre işlesin; geçersiz/başarısız giriş ücret/ceza doğurmasın. Yinelenen komut, reload, retry, çift tıklama da sonucu çoğaltmasın.
- Savaş öncesi taahhüt iptal/expire olursa hak ve ceza yaratma. Teklif sonrası pakt doğal biçimde sona erdiyse ihlal cezası uydurma; risk ve diğer şartlar maddi olarak değişmişse yeniden onay gerektir. Yeni pakt, yeni savaş tarafı, yetki değişikliği, değişen bedel/koşul halinde eski ve onaysız teklif ile otomatik ihanet yok. Aynı gerçek ve açık şartlar için gereksiz çift onay isteme.
- Kabul/katılımda tüm yasal kontrolleri yeniden yap; gerçek duruma göre atomik başarı veya hiçbir istenmeyen yan etki. Mevcut kayıt, savaş katkısı, toprak paylaşımı, vaat/karşı teklif, haber ve inbox akışlarını koru; sadece taraflara yetkili bilgiyi göster.

### 5. Toplu gönderim

Mevcut savaş ilanı hazırlığında ve uygun savaş destek ekranında çoklu seçim ve “Tüm uygun devletlere davet gönder” seçeneği. Bir onay ekranında aday isimleri, normal/riskli ayrımı, pakt/ittifak uyarıları, vaat şartları, toplam taahhüt ve varsa ayrı aday hariç tutma. Bilinmeyen devlet ifşa edilmez. Her davet kendi muhatabıyla ayrı gerçek teklif ve yanıt üretsin; toplu gönderim kabul, otomatik savaş, ödeme veya zorla pakt bozma değildir. Bekleyen/katılmış/cooldown kayıtları ve spam önlemi korunur; aynı teklif tekrarlanmaz. Taahhütlerin toplamı mevcut rezerv ve uygun ödeme kurallarına göre doğrulanmalı; aynı kaynağı birkaç adaya harcanmış gibi gösterme. Yetersizse gönderimden önce açık ret veya kullanıcının onayladığı alt küme (sessiz kısmi başarısızlık yok). Gönderim sonucu hangi adaya gitti/gitmedi ve neden gösterilsin. Küçük mobil ekranda kaydırılabilir, mevcut panel stilinde, yeni dev ekran yok.

### 6. AI davranışı

Mevcut AI teklif/karşı teklif mekanizmasını genişlet. Devletin onuru/sadakati, karakteri, hedef/sponsor ilişkisi, mevcut pakt ve galaktik itibar bedeli, somut teklif (mevcut kaynak/territory sözleşmeleri), savaş gücü/başarı ihtimali, rota, diğer savaşlar ve ekonomik risk kararın gerçek girdileri olsun. Onurlu ve bağlı devlet ciddi neden olmadan ihanet etmesin; çıkarcı devlet yeterli net fayda olduğunda gerçek pakt ihlalini göze alabilsin. AI da mevcut meşru davetleri gönderebilmeli; her devlete her tick spam yok. AI için yapay “her zaman ret” veya “her zaman kabul” kuralı koyma. Normal pakt dışı davetlerde önceki davranış ve RNG korunmalı, yeni salt okuma/önizleme RNG tüketmemeli. Aynı fixture'da risk ve vaat koşulları değiştirilince kararın neden değiştiğini ölç; yalnız fonksiyona zorla true verip başarılı sayma.

### 7. Kabul testleri (ekonomik ve kanıtlı)

- Önce #142 test tabanını doğrula (rapor: Node 7606 PASS, 104 eski FAIL, yeni FAIL yok); test adlarına göre karşılaştır, sayılara kör güvenme. İlgili testler/araçlar önce; sonra normal regresyon paketi. Yeni fail kabul edilmez; eski fail saklanmaz/değiştirilerek geçirilmez.
- Gerçek runtime fixture: NAP'lı aday ilan öncesi ve aktif savaş için listelenir/davet edilir. Normal davet, gerçek engeller, temas yok, önceden mevcut barış, karşı taraf, breakAlly ve kolektif savaş davranışı kontrolü.
- Ret/karşı teklif/iptal/expire/başarısız girişte NAP ve ilişkiler korunur. Başarılı girişte pakt gider, gerçek savaş ve tek mevcut ihanet/hafıza/itibar cezası; −14 kuralı gerçek uygun üçüncü devletlere uygulanır. Tekrar emir, yeniden yükleme, eski teklif, doğal pakt bitişi, yeni pakt/izin/bedel/savaş değişimi ve kaynak sınırı testleri. Kaynak muhasebesi ve teklif/katılım kayıtları kontrolü.
- Çoklu davet: uygun/riskli/engelli/bekleyen karışık aday havuzu; doğru sayıda teklif, özgün alıcılar, bütçe, kısmi sonuç, ret ve cooldown. Davetli insanın rızası olmadan giriş yok. Gerçek AI karar akışında eş koşul, onurlu vs çıkarcı ve düşük/yüksek vaat karşılaştırması; uygulanabilir AI daveti, gerçek yanıt ve gerçek katılım.
- Save8 roundtrip (hazırlık ve bekleyen teklif, riskli kabul, gerçekleşmiş savaş), eski kayıt geriye uyum, deterministic RNG/kapsam dışı snapshot eşdeğerliği. Kültür açık/kapalı; bu fazın amaçlanan diplomasi farkı ayrı, kültür runtime'ına ve diğer sistemlere etkisi yok.
- Gerçek Chromium: önizleme, gönderim, ret/karşı teklif/onay, mobil landscape taşma/kapatma, çoklu seçim. MP host + iki Chromium katılımcı ile yetki, açık rıza, sahte emir, duplication/reconnect, gizlilik ve state eşliği. Fiziksel Android, LAN/WAN, Render, doğal uzun saha kampanyası yapılamazsa NOT RUN; emülasyon gerçek cihaz değildir.
- 100/500 sistemde aday açma/preview, toplu gönderme ve ilgili sim tick performansını aynı tohum/aynı koşulda karşılaştır; olağan akış p95 için +%5 hedefi; yeni NAP adayları gibi zorunlu iş artışını ayrıca raporla. Sadece ilgili küçük ölçüm; gereksiz uzun geniş kampanya yok.

### 8. Teslim

Türkçe commit'ler, hedefli değişiklikler, test kanıtları, gerekiyorsa sürüm/cache/devir güncellemeleri; mevcut Save/MP sözleşmelerini bozma. `reports/codex/SAVAS-DAVET-PAKT0-SONUC.md` ve `CODEX-SON-RAPOR.md` raporlarında başlangıç/bitiş HEAD, commit'ler, gerçek değişiklik, güvenlik/işlem garantileri, AI karar örnekleri, UI, test sayıları (PASS/FAIL/NOT RUN), ölçüm, açık kalanları yaz. `ILERI-GELISTIRME-PLANI.md` başındaki görev durumunu yalnız gerçek sonuçla güncelle; tarihsel kayıtları koru. Çalışma dalını push et ve imkan varsa #142 dalına taslak PR aç; main'e merge etme, deploy etme. Sonraki iş P3 portal rota/AI/konvoy; bu fazda başlama. 
