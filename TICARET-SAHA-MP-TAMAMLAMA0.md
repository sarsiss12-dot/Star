# STARS — TİCARET-SAHA-MP-TAMAMLAMA.0 (PR #106)
## Borsa misafir yanlış rota / U1-U5 V6-V8 / TE500 aralıklı Save8 farkı / MP ticaret dönüşü

Yürütücü: Claude Code High. Depo: sarsiss12-dot/Star. Tarih: 9 Aralık 2026. Rapor ve commit dili Türkçe.
Bu dosya ayrıntılı uygulama sözleşmesidir. Kullanıcı fiziksel Android testi yapamıyor. Yerel otomasyon ile kanıt sun, yapılmayanı NOT RUN işaretle.

### 0. Sabit kanonik taban ve iş yetkisi

- Ürün HEAD: d3517957c77a79964ac688b3a5a2753b9bff769d, PR #105 uygulama dalı claude/stars-ticaret-acil-eksikler0. PR #105 draft ve main'de değil.
- Görev dalı: claude/stars-ticaret-saha-mp-tamamlama0-gorev; yalnız bu Markdown.
- Uygulama dalı: claude/stars-ticaret-saha-mp-tamamlama0; görev dalı HEAD'inden başlayıp taslak PR görev dalına hedeflenecek.
- AGENTS.md, GPT-DEVIR.md, CLAUDE.md, CODEX-SON-RAPOR.md ve PR #105'in reports/codex/TICARET-ACIL-EKSIKLER0-SONUC.md, DEVIR.md, evidence/ticaret-acil-eksikler0 kaynaklarını ÖNCE oku. PR #103, #104, #101 rapor/testlerine ve genel Save8 P62 araştırmasına bak.
- Sabit kimlik: 96h10p58 / MP.8.9b57; Save8 v8; MP paket 4, protokol 1. Host tek otorite, misafir simülasyon yürütmez. Gizli harita/ekonomi/teknoloji veri beyaz listesi ve RNG sırası korunacak.
- Main merge/rebase/force-push, Render deploy, canlı relay, yeni ZIP/tag, sürüm artırımı, ücretli işlem yok. Yeni Save8 şeması/protokol/MP mesaj türü zorunluysa dur, KISMEN/BLOKE ve somut karar yaz; izinsiz yükseltme yapma.
- Yeni ekonomik mekanik, ambargo/federasyon/özel maden/aylık stratejik kargo, genel Save8 P62 sistemini baştan yazma ve küresel sohbet kapsam DIŞI. Yalnız kanıtlanan dar ticaret ve MP hata yollarını düzelt.

### 1. K0 referans — önce yeniden üret

K0 = PR #105 tam SHA d3517957... temiz git archive. Aday aynı ortam, tohum, Chromium, host relay ve gerçek test sırası. Her semptom için başarısız K0 ve başarılı aday, ya da K0'da bile reproduksiyon yoksa dürüst NOT REPRODUCED yaz.

- K0 Node: 281 paket, 7.087 PASS, 49 mevcut FAIL, 17 NOT RUN. Yeni ürün FAIL 0 kabulü. U1/U5 tests/browser-ticaret-tamamlama0-sp.cjs: 9 PASS/6 FAIL, her üç mobil görünümde U1 ve U5. V6/V8 tests/browser-ticaret-son-eksikler0-sp.cjs: 18 PASS/6 FAIL, “yenileme düğmesi” ve /Gereken transit izni/ metin beklentisi. Bu dört hata ürün mü, eski test semantiği mi? K0 gerçek UI + motor ile ispatla.
- TE500 MP8_SCEN=TE MP8_TE500=1; Chromium ilk 5/1, iki tanılı tekrar 6/0. TE4'te reddedilen üç uygunsuz istasyon komutunun öncesi/sonrası host Save8 SHA bir kez 6a802c67… → 0202bb3e… olarak farklı; 600 ms içinde host tick/yayın da ilerlemiş olabilir. Node research/ticaret-acil-eksikler0/te4-repro.cjs sabit 500/16 dünyada komut yan etkisi bulamadı. Bu TE4 aralıklı FAIL saklanamaz.
- Borsa misafirindeki yerel boardOnceCap “Uygun rota yok” mesajı, host gerçek meşru ilan/konvoy değerlendirmesini reddetmese bile görünebiliyor. Ticari rota, istasyon, gizli yabancı portlar ve host authority nedeniyle yerel tahmin yanılabiliyor. K0 fixture ile gerçek host kabulüne karşı karşılaştır.
- K0 ticaret hakları: karşılıklı ticaret paktı → pakt sürdükçe süresiz karşılıklı ticari transit; bağımsız izin ayrı. built.tic_ist açık terminali Commerce.terminals ve PortPick ile seçilebilir, autoTerminals kolonili önceliği korur, station-only kapasite +12. Kendi ve paktlı ortağın yetkili mpEcon görünür, üçüncü insan C görmez. Stratejik materyal 1–12 tek seferlik fiziksel cargo, aylık rare freight yok. Bunları bozma.

### 2. Kapı A: TE500 reddedilen komutta Save8 / mutasyon P0

1. Aynı gerçek Chromium H+B+C relay ile 100 sistem/9AI ve 500/16, seed 42,123,404; üç uygunsuz örnek: başka devletin istasyonu, metin sistem ID, yıkılmış/ele geçirilmiş istasyon. Reddedilen tek bir komut için host full Save8 SHA256, seri alan diff, RNG, G.day/month/year, host hız/pause, rev/worldRev, AI tick sayısı, contracts/convoys/res/Etki/rel/news, cid, command outcome kaydet. Ham snapshot istemciden değil HOST'TAN alınsın.
2. Hareket etmeyen kanonik host kolu (gün ve tick kontrolle sabit) vs normal akışın olduğu host kolu: hiç komut göndermeden aynı 600ms'de Save8 değişir mi? A/A, ABBA, duplicate cid; aynı serialize/log snapshot işi kendi başına dünya mutasyonu yapıyor mu? Bir SHA farkını komutun mutasyonu ilan etme; gerçek game-day ilerlemesini ayır.
3. Kötü niyetli komutun atomik sonucu: her ret 0 stok/Etki/kontrat/konvoy/ilişki ve RNG etkisi. Zaman bağımsız karar alanları ayrıca gözlensin. Eğer ret işlemi world mutasyonu yapıyorsa en küçük kök düzeltmesi; yoksa testin yanlış atomiklik varsayımını ölçülebilir, güvenli bir deneyle düzelt. Timeout artırıp PASS üretme.
4. TE500 TE4 için olabildiğince 10 bağımsız tekrar ve en az 3 seed; tüm ham loglar git'te, görülen FAIL saklanmaz. Kök belirlenmezse KISMEN. Genel P62 Save8 farkıyla karıştırma.

### 3. Kapı B: Borsa misafirde yanlış “Uygun rota yok” P0

1. commerce.js boardOnceCap, boardQuote/post/sign, freightPlan, route, Commerce.portRight, identifiedPort ve station-only terminals; UI.js boardDo/ilan formu; research/mp6/mirror.js ve guest-stars.js, research/mp0/mp-core.js existing host quote/command yolu. Gerçek veri akışını çiz.
2. Fikstür: B misafir bazı yabancı limanları G mirror'da göremez ama host bilinen meşru rota ile ilan kabul edebilir. C başka misafir ve gizli bilgi yok. Local boardOnceCap 0 veya yetersiz, host legal 1+ örneği ile K0 yanlış negatif kanıtı. Ters durum (host gerçekten reddediyor) ayrı kontrol.
3. Salt okunur, host-authoritative uygunluk özeti (allowed / unavailable / pending / unknown), gösterilebilen miktar/ret reason ancak oyuncunun yetkili olduğu kadar. Tam yabancı liman listesi, gizli rota, kapasite, depo, tech, istasyon sahibi ve gizli sistem ID'si sızmayacak. Önce mevcut güvenli quote/board kanalı; MP protokolünü izinsiz değiştirme. Gerekirse kabulü KISMEN bırak ama gizli veri açma.
4. Host yanıtı gelene kadar “Kontrol ediliyor” göster; lokal tahminle kesin ret verme. Partner, tür, miktar, board revision/worldRev değişince eski quote geçersiz; kopmada stale karar kullanıcıya “gönderildi” sanılmasın. Gönderimde host yeniden kanonik kontrol; kapasite eskimişse güvenli ret.
5. Normal tek seferlik ve aylık ilan, paktlı/paktsız, üçüncü taraf transit, süresi bitmiş izin, ambargo, station-only, 5 sıçrama, STRATEGIC kargo ayrı koşullar. İlan kotaları, Süresiz ve AI ilanları değişmesin. MP B kendi meşru ilanını yapar, C ayrı devletin gizli liman/ekonomi bilgisini öğrenemez.

### 4. Kapı C: Eski U1/U5 ve V6/V8 UI senaryoları

1. İki eski test dosyasını aç, U1/U5/V6/V8 tam test adımları/selector/hata metinlerini K0'dan ham ekran görüntüsü ve DOM ile çıkar. Dört sebebi tek tek sınıflandır: ürün hatası, eski metin/selector, yeni pakt kaynaklı doğru transit davranışı, yarış/zaman. K0 gördüğün koşulları raporla.
2. Ürün örneği: pakt varken otomatik transit nedeniyle bağımsız izin gerekmeyebilir; bu durumdaki "Gereken transit izni" beklentisi hatalıysa testi gerçek pakt yokken ve üçüncü devletten izin gereken koridorla yeniden kurgula; sırf regex gevşetip PASS deme. 5-yıl ve Süresiz bağımsız izin, son 60 gün yenileme, pakt bozulduğunda eski izin korunması, paktı bozmadan revoke, ticaret portu ve çıkış/varış preview'leri doğru.
3. Ürün bug kanıtlanırsa dar UI/motor düzeltmesi. Test beklentisi yanlışsa yeni pozitif+negatif test ekle; hangi kanonik kurala göre yenilendiğini belgele.
4. Üç fiziksel mobil boyutunun Chromium landscape simülasyonu 800×360, 844×390, 915×412 DPR2 ve touch; klavye, alt düğme, kaydırma, önceki teklif taslağı; yeni FAIL 0.

### 5. Kapı D: Yeni ticaret özelliklerinin MP kopma ve kayıt->yeni oda dönüşü

A ve B farklı:
A) **Aynı oda**: Host açık, B/C 4 saniye /30 saniye ağ kesintisi, refresh/arka plan/sahte PWA yeniden giriş, aynı gerçek imparatorluk, eski teklif ve cid idempotency.
B) **Save8, host+relay tamamen kapanır, yeni oda kodu**: H v8 kaydı açar, B/C kendi önceki imparatorluklarına bağlanır, eski oda kodu geçersiz, kanonik kontrat ve konvoy/rota aynı.

Zorunlu sahne: İki taraf karşılıklı pakt ve buna bağlı ticari transit, ayrı bağımsız 5y/permanent izin, üçüncü devlet koridorunda eksik transit, B built.tic_ist terminalinden fiziksel normal freight ve tek seferlik strategic cargo, konvoy gerçekte yüklenir/teslim olur, özel mal stok değişir, iki tarafta mpEcon standart stok+aylık net/stratejik var-yok, C'nin yabancı stok/net bilgisi yok. Pakt feshinde B formu açıkken stale rakamlar “?” olur; host offline 30 oyun günü ilerleyebiliyorsa kayıtla ispatla, duruyorsa nedenini ayır.

Borsa ilanı mevcut kota, kontrat, AI ilan görünürlüğü ve pakt/ambargo/izin etkisiyle geri dönmeli. Aynı cid tekrarı bir kontrat, bir yükleme/teslim, bir Etki kesimi. Üçüncü kişi C başka ikili paktın liman/stratejik stoğunu mirror/Delta/DOM/response içinde görmez. Yetkili görünürlüğü açıp kapamak, client tarafında gizli veriyi sadece CSS ile saklamak DEĞİL.

Host'un modal veya kişisel karar için pause etmesi genuine desync değildir; oyun gününün durmasını ve haritanın sadece B'de durmasını ayrı değerlendir. DA/DB/N/R/J/I PR #101 regresyonu korunmalı. A ve B hem 100/9 hem en az bir 500/16 gerçek relay test. Testlenemeyene NOT RUN.

### 6. Kapı E: Save8/RNG ve motor regresyon

- PR #105 K0 281 paket, 7.087 PASS, 49 mevcut FAIL, 17 NOT RUN. STARS_TEST_WORKERS=3 node tests/run-all.js K0/adayı aynı ortamda çalıştır, eski FAIL setinin kimliklerini kıyasla. Yeni FAIL 0. Eski U/V yanlış testleri kanıtlanarak değişirse önce/sonra raporu.
- Salt-okunur board/commerce quote ve reddedilen kötü niyetli komut ay ay Save8/RNG eşdeğerliği; üç seed ×36 ay, aynı uygun işlemlerle same-game-replay, başarılı işlemin ayrışması normal. V8 kayıt yüklemede eski pakt, permit, istasyon, konvoy kaynak stoğu doğru; P62 global Save8 hata dizisini çözüldü ilan etme.
- Chromium regresyonları sırayla: TE/TE500, LH/LH500, AM/AM500, DA/DB, N/R/J/I, BS/BI/BZ, TI/CB/BP, PR #105 SP ve ekonomi/hediye, PR #102 bilim, PWA 27 kontrol ve eski U1/U5/V6/V8. Sadece sahte HTML DOM mock değil, gerçek motor ve websocket relay.
- CPU: AI paktından meşru yeni müzakere nedeniyle PR #105 500/16 aiOpportunityTick +19–23ms, ulu +8–11ms; yeni quote/sync artışı ayrıca ölçülsün. 100/9 ve 500/16 ay 60/120/180, normal/diplomasi/ilan/PortPick 120 frame, aynı seed A/A-ABBA, p50/p95; ≤ +%5 hedef, PR #105 ölçüm gürültüsü ±19% unutulmasın. Her karede yenilenmiş full-galaxy rota taraması 0.
- Gizlilik: araştırma/haber, başka devlet stok/net/teknoloji/liman/etki, bilinmeyen sistem ve kişisel olay yanlış dağıtılmasın. Host geçersiz pakete 0 yan etki. MP protokol1/paket4 aynı; manifest hashes doğru, python3 tools/verify-release.py PASS.

### 7. Kabul kapıları

A: TE500 atomik ret/Save8 nedeni kanıtlı; false positive ise gün/tick karşılaştırmasıyla açıklı; fail log saklanmaz.
B: Borsa misafirin yanlış kesin rota reddi kaldırıldı, host kararına uygun, sızıntı 0.
C: U1/U5/V6/V8 dört kök sebep + dürüst ürün/test çözümü, üç landscape.
D: Ticaret pakt/istasyon/mpEcon/özel materyal hem aynı odada hem yeni odada gerçek host+2, tek konvoy/tek teslim ve gizlilik.
E: Save8 v8/RNG/49 eski Node FAIL korunur, yeni FAIL 0.
F: CPU / Chromium kabulü ve K0 karşılaştırması.
G: gerçek fiziksel Android, internet, LAN ve Render **NOT RUN**.

Her kapı TAMAM/KISMEN/BLOKE/FAIL/NOT RUN olarak ayrı yazılmalı. Belirsizlikte sırf PASS olsun diye timeout artırma, testleri atlama veya gözlemciyi dünya mutasyonlu yapma. Uzun testleri bitiremezsen kısmî delili kaydet.

### 8. GitHub teslim

Uygulama branch claude/stars-ticaret-saha-mp-tamamlama0, görev branch claude/stars-ticaret-saha-mp-tamamlama0-gorev hedefine DRAFT PR. Yalnız gerçek kanıtlı dar runtime kodu ve testler.

Raporlar:
- reports/codex/TICARET-SAHA-MP-TAMAMLAMA0-SONUC.md
- reports/codex/TICARET-SAHA-MP-TAMAMLAMA0-DEVIR.md
- reports/codex/evidence/ticaret-saha-mp-tamamlama0/
- CODEX-SON-RAPOR.md bağlantı güncellemesi.
- research/ticaret-saha-mp-tamamlama0/ altında tekrar üretilebilir tanı/karşılaştırma araçları; tests/ altında gerçek Node ve Chromium SP/MP testleri.

Raporda tam K0/head SHA, TE4 gün/Rev/Save8 fark kökü, Borsa host quote önce-sonra, dört eski U/V senaryosu, pakt/istasyon/econ reconnect/save oda, test sayıları, RNG, p95, açık genel Save8 P62, fiziksel NOT RUN, takip gerektiren hatalar ve PR URL. Gerçek kod SHA güncellenirse RELEASE-MANIFEST.json yalnız gerekli hash, verify-release PASS. Main, Render, sürüm/ZIP/Save8/MP protokolünde değişiklik YOK.

**Bitiş:** STARS ticaret multiplayer misafirinde yanlış rota uyarısı yok, hatalı/eskimiş SP UI testleri anlamlı, TE500 aralıklı Save8 olayı açıklanmış veya dürüstçe açık kalmış, yeni pakt/terminal/özel mal/ekonomi erişimi oda dönüşü boyunca tutarlı ve gizli ekonomi sızmıyor. Sonraki kritik iş: ayrı genel Save8 onarımı.
