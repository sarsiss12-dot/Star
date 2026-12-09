# STARS — TİCARET-ACİL-EKSİKLER.0 (PR #105)
## Otomatik pakt transiti · inşaat gemisi ticaret istasyonu uç limanı · iki taraf stok/net · stratejik mal · hediye kapasitesi · MP

**YÜRÜTÜCÜ:** Claude Code High. **DEPO:** sarsiss12-dot/Star. **KULLANICI GERİ BİLDİRİMİ:** 8 Aralık 2026 Android yatay ekran görüntüleri. Ticaret anlaşmasında kullanılan limanlar ve kaynaklar gerçek oynanışta işlevsiz / eksik.

### Kullanıcının beş somut isteği ve acil önem sırası

**P0 — Ticaret paktı → otomatik süresiz transit.** İki taraf ticaret paktını kabul ettiği an birbirlerinin ticari limanlarından/aktarma istasyonlarından transit geçiş hakkını otomatik alsın; aynı iki devlet arasında tekrar tekrar 36 Etki'lik izin istemek zorunda kalmasın. Ticari transit askerî filo geçiş hakkı DEĞİL. Savaş, ambargo, doktrin, konsey yaptırımları, üçüncü devlet transit hakkı bağımsız kalsın. Bir pakt feshedilince pakt kaynaklı hak sona ermeli; önceden verilmiş bağımsız 5 yıl / süresiz izin silinmemeli. Kullanıcı "süresiz" istiyor: önerilen anlam pakt yürürlükteyken süresiz, pakt feshedilince normal egemenlik geri gelir; pakt bittikten sonra da ayrı sonsuz izin bırakılması farklı ürün kararıdır, bunu kullanıcıya sessizce dayatma.

**P0 — İnşaat gemisinin ticaret istasyonu gerçek liman olsun.** G.sys[system].built.tic_ist bulunan yapılar haritada lojistikte görünürken Ticaret → Yeni Kaynak Sözleşmesi açılır liman listesinden ve PR #103 haritadan ⚓ liman seçiminden kayboluyor. Bu istasyonlar sadece görsel değil; meşru çıkış/varış terminali ve gerekiyorsa aktarma düğümü olarak gerçekten seçilip sözleşmeye, konvoy yüklenmesine ve teslimata girsin. Terminal kendi kendine stok üretmez; gönderici/alıcı devletin kaynak stokları kullanılır. Gerçek sistem owner/build owner, yıkım, ele geçirme, abluka, eski kolonili portlarla çakışma ve 5 sıçrama kuralları korunmalı.

**P1 — Ticaret penceresinde stok + aylık değişim.** Oyuncunun her standart maldaki mevcut stok ve aylık neti (+ / −) her iki anlaşma yönünde görülsün. Karşı devletin stok/net değerleri ancak iki taraf arasında yürürlükte olan ticaret paktı veya kanonik istihbarat hakkı varsa görülsün, yoksa ?. Karşı tarafın stok hakkı yokken "0" gösterme. MP misafir gizli veriyi yalnız CSS ile saklamamalı; host gerçekten yetkili, dar, salt-okunur veri sağlamalı veya bu alt iş güvenli yapılamıyorsa KISMEN/BLOKE bırakılmalı.

**P1 — Özel materyaller ticaret listesine girsin.** G.cfg.strategic açıkken STRATEGIC_IDS kaynakları ticaret seçimine dahil olsun. Mevcut tek seferlik fiziksel stratejik cargo (lojistik teknolojisi, miktar ≤12, rota/enerji ve izin kuralları) gerçek UI erişimiyle çalışsın. Normal aylık freight kanonik olarak stratejik materyali şu anda reddediyor: yalnız select'e seçenek ekleyip gerçekte sözleşme reddettirmek FAIL. Aynı ticaret ekranından görünür bir "Tek seferlik özel materyal kargosu" akışı kurmak asgari hedef; aylık stratejik sözleşme motoru ancak stok/üretim dengesi ve MP/Save8 ile kanıtlı olarak tasarlanabiliyorsa eklenmeli. Stratejik kapalıysa gizli kaynak seçimi açılmasın.

**P1 — Pakt olan karşı tarafın özel materyal varlığı.** Pakt varken en az hangi STRATEGIC türünden stok bulunduğu (var/yok) görünür; miktar ve üretim daha ayrıntılı yetki/istihbarat seviyesine göre. "Yatak mevcut", "deposunda var", "üretebiliyor", "satabilir" birbirinden ayrı gösterilsin. Pakt yoksa veya istihbarat yetkisi yoksa ?.

### Kullanıcının ekranlarından ek semptomlar

- “YENİ KAYNAK SÖZLEŞMESİ” ekranında alt açıklama ve Teklif et düğmesi görünür alanda sıkışık, Android klavyesi açıldığında footer erişimi riskli.
- “Hediye • Rynaix Federasyonu” liman seçiminde “Seçilen hattın sefer kapasitesi bu miktar için yetersiz” uyarısı çıkıyor fakat gerçek sınır, miktar ve hangi bacağın yetmediği yazmıyor.
- Lojistik katmanı üzerinde farklı liman/istasyon ikonları görünüyor fakat bunların ticaret seçim listesi aynı kapsamda değil. İkonlar başka emir/filo butonlarıyla çakışmamalı.
- Önceki PR #103 kodunda hediye limanı seçim önizlemesi 200 birim sabitken gerçek hediye menüsünde 200 / 500 / 1000 birim bulunuyordu. Gerçek seçilen mal+miktarla önizleme yapılmalı.

## 0 — Sabit taban, görev dalı, yetki ve kapsam

- **SABİT ÜRÜN TABANI:** PR #104, claude/stars-ai-ambargo-denge0, HEAD f42cf8d36a2fd7431d27a9dd4ed66ebcac28e9df. PR #104'ün kendi ambargo onarımı, PR #103 liman seçimi, PR #102 bilim, PR #101 multiplayer, PR #100 Borsa ve PR #96/97 transit ve 5 sıçrama bu tabanda. main ve PR #98 salt okuma araştırması uygulama tabanı değildir.
- **Görev dalı:** claude/stars-ticaret-acil-eksikler0-gorev (yalnız bu Markdown). **Uygulama dalı:** claude/stars-ticaret-acil-eksikler0 (ayrı; görev dalı HEAD'inden başlayacak). Taslak PR uygulama → görev dalına. Main merge/rebase/force-push, Render deploy, ZIP/tag, sürüm artırımı ve ücretli işlem YASAK.
- Önce AGENTS.md, GPT-DEVIR.md, CLAUDE.md, CODEX-SON-RAPOR.md ve PR #90/91, #96, #97, #98, #99/100, #101, #103, #104 sonuç/devir dosyalarını oku. Gerçek test komutlarını, Save8/MP protokolünü ve sahadaki ekran semptomlarını kanıtla. Son ürün kimliği 96h10p58 / MP.8.9b57; Save8 v8; MP paket 4; protokol 1. Yeni kayıt şeması ve yeni MP protokolü kullanıcı izni olmadan değişmeyecek. Bu alanlardan biri zorunluysa ilgili alt işi KISMEN/BLOKE raporla.
- Eski AI ambargo, enerji/ticaret filo denge freni, iki yönlü gerçek konvoy, risk/yağma, borsa ilanı/Süresiz İlan, bilinen/keşfedilmiş harita veri gizliliği, 5 sıçrama aktarma ve askerî filo/erişim ayrımı aynen korunacak.
- Kapsam dışı: kolonileşmeyen gezegenlere YENİ madencilik tesisi mekaniği, genel Save8 P62 onarımı, AI federasyon/ideoloji yeniden tasarımı, MP sohbet, geniş Borsa refaktörü, canlı Render. Mevcut inşaat gemisi ticaret istasyonu kesin kapsam içinde.

## 1 — K0 kod incelemesinde bulduğumuz temel farklar (negatif kontrolle ispatla)

**İstasyon / liman ayrışması:** economy.js tradeHubs(e) yalnız e.colonies ve gezegen pl.col.b.liman>0 listeler. commerce.js Commerce.port(e,id) yine yalnız koloniyi denetler. Oysa Commerce.relay(a,s,...,extended=true) s.built.tic_ist istasyonunu bazı stratejik extended aktarmalarda kullanır. Commerce.freightPlan, Commerce.preview, CommerceUI.form ve PR #103 PortPick.cands liman listesi olarak tradeHubs'a bağlı. Sırf PortPick listesine tic_ist eklemek yetmez: kanonik Commerce.port, kapasite, owner/identifiedPort, freightPlan, konvoy dispatch/finish, tradeHubs, transit ve aktarma aynı kurallarla uyumlu olmalı. Kanıt: sentetik terminal+koloni ve gerçek inşaat gemisiyle yapı kurdurulan doğal oyun. İstasyonun kapasitesi ve uç terminal olma hakkı ayrı gerekçelendirilsin; normal aktarma için eski extended-only kısıtı varsa açık tasarım/tutarlılık kararı ver.

**Pakt / transit ayrışması:** diplomacy.js makePact(a,b) yalnız pact=true, ilişki+15, haber yazıyor. Commerce.portRight şu an owner.portTransit[carrier.id]>G.day / federasyon yasası / grants üzerinden ticari aktarmayı açıyor, pact hakkını içermiyor. PORT_TRANSIT_PERMANENT, portTransitTerm('permanent'), revokePortTransit, breakPact, setEmbargo, endTreatiesForWar ve Commerce.memoReset ilişkilerini incele. Tercihen paktan türetilmiş bir ikili ticari geçiş hakkı (yeni Save8 yazımı olmadan) Commerce.portRight üzerinde güvenli, karşılıklı ve yalnız pakt geçerliyken çalışsın. Eğer pakt feshedilince bile bağımsız süresiz izin tutulmasını öneriyorsan kullanıcı isteği/egemenlik çelişkisini açık raporla, kullanıcıya bilgi vermeden otomatik iki kalıcı permit kaydı yaratma. Yeni transit hakkı üçüncü devlet limanını, savaşı, ambargoyu veya askerî filoları açmamalı.

**Özel kaynak ayrışması:** commerce.js Commerce.resources yalnız ene/min/yiy/ala/tuk; cargoResources() stratejik açıksa STRATEGIC_IDS ekliyor. commerce-ui.js CommerceUI.form select bu beş kaynakla sınırlandırılmış. ui.js dealAdd(kind=cargo) STRATEGIC_IDS ile tek seferlik stratejik kargo üretiyor. commerce.js legGate rare && !once koşuluyla stratejik materyali düzenli freight'ten reddediyor. Bu nedenle iki farklı kavram var: formda seçim ile gerçekten gönderilebilir tür; aynı ekranda hangi türün gerçek hangi işlemle gittiğini dürüst göster. STRATEGIC materyal için t_lojistik, extended route ve fuel korunsun.

**Gizli kaynak:** ui.js diplomasi bazı stokları yüksek intel seviyesinde gösteriyor; commerce formu stok/net göstermiyor. MP ayna foreign res/inc alanlarını kanonik beyaz listeden denetle. Pakt stoğu görünür olmalı talebi, MP güvenlik ve host whitelist olmadan sadece G.emps veya source kopyasıyla çözülemez.

## 2 — Ürün davranışı: ticaret hakları, kullanıcı arayüzü ve rota

### A. Paktla çift yön süresiz ticari transit
- Paktın meşru tamamlanması (normalizeDeal → quote → executeDeal → makePact) olmadan 0 hak; AI–AI, AI–insan, iki insan aynı. Ek transit 36 Etki ücreti YOK; sadece normal pakt imza maliyeti.
- Pakt sürerken iki yön Commerce.portRight: true, ancak protected/blocked/war/council/diploBlocked gibi mevcut kapılar korunmalı. Üçüncü devletin transit izni hâlâ ayrı; süresiz iki yön yalnız pact tarafları.
- Pakt feshinde paktan türemiş hak sona erer. Bağımsız portTransit beş yıllık veya süresiz kayıt paktla birleştirilmez/silinmez; revoke yalnız bağımsız kayıt için. İki ayrı hak varsa UI bunun nedenini gösterir.
- Pakt savaş/ambargo nedeniyle kırılırsa hak durur; yeniden anlaşma rıza/Etki yoluyla. PR #104 AI müzakere ve kriz kuralları değişmesin. Eski Save8'daki pact=true durumunda hesaplanan hak tutarlı; RNG eklenmez.
- Pakt liman iznini **askerî geçiş**, sensör paylaşımı veya sömürgeleştirme hakkına dönüştürme. AI/misafir için izinsiz üçüncü taraf port kullanılmasın.

### B. İnşaat gemisi tic_ist uç terminal
- Koloni portu + tic_ist sahibi tanımı kanonik: gerçek tic_ist sahip ID'si geçerli ise terminal listesi, rota uçları, görsel sistem etiketi ve PortPick.cands görünsün. Kolonisi olmayan sistemde devlet stokundan yükleme/varış gerçek olsun (stok istasyonda tutulmuyor), teslimat tek kez.
- TradeHubs/port tanımına istasyon eklendiğinde AI ticaret, Borsa, transit teklifleri ve sözleşmeler hangi nedenlerle değişiyor K0 ile ölç; gizli/yanlış sahip istasyon görünmesin. Yapı yıkılırsa/ele geçirilirse eski seçili uç otomatiğe sessiz dönmesin; host son teklif anında gerekçeli ret. Savaş/cr>0/ambargo/izin/kapasite geçersizliği aynı.
- Aynı sistemde hem koloni limanı hem tic_ist varsa tek sistem ID, birleşik ikon veya açık tür; çift aktif kapasiteyi olduğundan fazla sayma. İstasyon relay hakkı ve normal terminal hakkı karışmasın; extended strategic gerekli teknoloji kapısı korunmalı.
- Sıfır port/port destroyed/sistem owner dead/planet yok gibi sınırları test et. 3→5 etap, altı sıçrama ve meşru aktarma, kapsamlı ticaret ağı CPU regülasyonu. Önemli: sadece dropdown seçimini değil gerçek contrat.legs ve Commerce.convoys source/target aynı ID ile **fiilen** test et.

### C. Stok/net, stratejik var/yok ve erişim hakları
- Ticaret modalinde Gönder ve Karşılık satırlarının yanında oyuncu stok, aylık net, partner stok ve biliniyorsa partner net. Negatif değer, 0, küçük küsur, reserve/çıkış kapasitesi, 30/60/180 gün düzenli sözleşme toplamı ayrı göster. Aylık net ekonomi gerçek verisiyle uyumlu; gelecekte kesin üretim gibi sunma.
- İki taraf paktlıysa partner kaynak stoğunu ve aylık neti gösterme hakkı kullanıcı isteği. Ancak bunu **host tarafından yetkili** alan setiyle gerçekleştir. Yetkisiz taraf/MP üçüncü misafir sadece ? görsün; veri gönderilmiyorsa ? ve KISMEN. Pakt kesildiğinde cache ve ekranda sayı anında silinmeli. Mevcut intel hakkı varsa ona göre farklı veri kapsamı açık tabloda; pakt bilgi hakkı askerî/teknolojik gizliliği açmaz.
- Stratejik türler için "yatağa sahip", "stokta var", "üretebiliyor", "satışa uygun" etiketleri ayrı; bit var/yok en az paktlı oyuncuda, miktar yalnız yetkili ise. G.cfg.strategic off → STRATEGIC listesi gizli. Stok 0 ≠ bilinmiyor ?. Malın adını karşı tarafta yoksa bile gizli keşif ifşasına dönüştürme.
- UI tek sayfada öz ve mobil uyumlu; veriyi ay başı / host rev ile tazele, form açıkken scroll/odak/miktarlar bozulmasın; her frame tüm dünya araştırması yok. Gerekirse aynı bilgi için diplomasi masası, hediye ekranı ve sözleşme ekranı dar ortak veri yardımcısı.

### D. Gerçek stratejik mal ticareti
- Standart 5 mal düzenli freight olarak aynen. G.cfg.strategic açıkken kullanıcı kaynak türleri arasında STRATEGIC_IDS'yi açık seçenek görsün, fakat motorun izin vermediği aylık düzenli stratejik freight sahte bir seçenek olmasın. Asgari "özel materyal tek seferlik fiziksel kargo" için aynı ticaret arayüzünden gerçek teklif akışı; yoksa her stratejik tür için kanonik aylık freight tasarımını baştan uçtan uca güvenli kanıtla, Save8/MP/rezerve/enerji dengesi olmadan ekleme.
- Tek seferlik cargo 1–12 tam birim, source/target, önkoşul t_lojistik, extended, yakıt, fiziksel konvoy, saldırı/kayıp, yalnız varışta stok artışı, görev sırasında başka hangi ticaret yolu varsa aynı kural; özel materyali Etki gibi normal res maddesine çevirmek YASAK.
- AI'nin eski stratejik tedarik ve ilan mantığı, özel kaynak kıtlığı, stratejik üretim ve stok rezervleri korunmalı. İki yönlü anlık kaynak çoğaltma yok.

### E. Kapasite, hediye ve mobil ekran sorunları
- Hediye miktarı 200/500/1000 iken PortPick önizlemesinde sabit 200 KULLANMA. Gerçek seçilecek mal ve tutarı önce belirle veya port seçimini değiştirmeden güncelle; host gerçek hacmi son anda denetler. Tek yönlü kargo, ilişki yalnız varışta.
- "Seçilen hattın sefer kapasitesi bu miktar için yetersiz" mesajını, görünür bilgi sınırları içinde, şu ayrıntıyla göster: hangi yön/liman, gönderilecek miktar, yetkili toplam kapasite, hâlihazırda dolu aylık hacim, alternatif sıklık veya miktar / başka liman önerisi. Örn "200 birim > 120 birim" yalnız test verisidir, canlı sayıyı motordan hesapla; yabancı gizli stok ve liman seviyelerini açıklama.
- 800×360, 844×390, 915×412 Android landscape emülasyon + ekran klavyesi/DPR2/çok uzun devlet adı. Modal alt footer görünür/scrollable, "Teklif et" ulaşılabilir, beyaz input kontrast, safe area, en az 44 px touch target, PortPick seçimi bar ve üst “LOJİSTİK” metin çakışması, zoom/pan ve oyunun duraklatılması korunur.
- Modal kapat/geri/yeniden aç, state snapshot, harita seçim/onay sonrası form miktarı/süre, özel stok bilgisi tazelenme, liman iptalinde sessiz değişim 0.

## 3 — MP P0 güvenlik ve host davranışı

- MP H+B+C: farklı insan devletleri ve bir AI. İnsan B başka devletle pakt kurar, kendi ve ortak liman erişim hakkını kazanır, C hak kazanmaz. C B'nin özel materyal stoğunu/netini veya saklı limanını host yanıtında ve aynasında GÖREMEZ. Pakt bozulunca B'nin eski görüntülediği yabancı sayıdan hiçbir aktif UI/JSON cache kaydı kalmaz.
- Sunucu meşru teklifi ve tic_ist sahipliğini her değişiklikte kanonik olarak tekrar denetler; eski UI liman adını görüyordu diye yoktan stok/konvoy üretmez. Yeni kalıcı ağ alanı, relay ya da Save8 formatı olmadan izinli salt-okunur veri mümkünse o yöntemi kullan; değilse alt iş BLOKE. Sadece client 'if pact' koşuluyla gizli veriyi saklama.
- Misafirin yerel real empire ID mapping'i, PortPick.cands ve cargoPreview/quote/gift, station source/target, liman sahibi, openEdge/Commerce.portRight, stratejik mal miktarı 1–12, geçti/ret bilgisi, M1–M4 güvenlik kapıları. Manipüle edilmiş ID, bilinmeyen veya yıkılmış istasyon, yabancı kaynağa erişim, süresiz izni sahte işaretleme, banned 3. taraf limanı, duplicate cid, forged offer, stale token → host 0 kaynak/Etki/konvoy/ilişki mutasyonu.
- 4 sn ve 30 sn bağlantı kopması, host gün ilerlemesi, Save8→yeni oda ve aynı odaya dönüş, iki pakt tarafının aynaları, revizyonlardan sonra gizli cache temizliği. Üçüncü oyuncunun başka iki devlet arası özel pakta ait ayrıntıyı öğrenmemesi.

## 4 — Test stratejisi (negatif K0, kanıtlı aday; otomatik)

**K0 sabit başlama:** git archive f42cf8d36a2fd7431d27a9dd4ed66ebcac28e9df; bu kaynaktan aynı env/seed negatif test. İlk pakt, ilk tic_ist, ilk STRATEGIC seçimi ve MP saklı kaynak vakalarını kod öncesi ölç; semptom kanıtı yoksa uydurma.

**KAPI A — Pakt transit:** insan/AI/MP onayı, iki yön Commerce.portRight, 5 yıl/süresiz bağımsız izin, üçüncü ülke transit hakkı, savaş/ambargo/parya/doktrin/kaçakçılık, pakt feshinde türetilmiş hak yok, Etki için ayrıca 36 kesilme yok, eski izin silinme yok. İki taraftan pakt teklifinin yanlış sırada işlenmesi, bir tek taraf reddettiğinde hak yok. Savaş ve ambargo feshi PR #104 korunur.

**KAPI B — Tic ist liman:** inşaat gemisi gerçek istasyon kur → form/list/harita seç, doğru source/target, gerçek offer/contract/konvoy/tek yükleme ve tek teslim, 5 etap/6+aktarma, transfer ve yıkım, istemci host gizliliği, koloni limanı ile aynı sistemde çifte sayılma 0, eski dünyada eşdeğerlik.

**KAPI C — Kaynak görünürlüğü:** kaynak stok/net +/-/0, oyuncu her zaman, yabancı pakt yokken ?, karşılıklı pakt varken host yetkili temel ekonomi ve özel var/yok, pakt kalkınca cache purge, farklı intel dereceleri, MP B ve C ayrı. Sırf aynı local G.emps'te alan var diye yabancı kaynağı otomatik açma.

**KAPI D — Stratejik ticaret:** G.cfg.strategic off/on, STRATEGIC_IDS, t_lojistik, tek seferlik cargo, 1–12, kaynak rezervi, enerji yakıtı, meşru liman/istasyon, süresi dolan izin/ambargo, fiziksel teslim, AI ilan/stratejik tedarik regresyonu; düzenli formda olmayan bir mekaniği yalancı aylık sözleşme diye gösterme.

**KAPI E — Mobil + kapasite:** kullanıcı 200/500/1000 hediye önizlemesi; kapasite doğru ve açıklayıcı; üç landscape ekran/klavye; teklifi gönderme ve iptal; oyun hızı 0 iken 0; PortPick özet ve lojistik satırı üst üste binmez.

**KAPI F — Save8/RNG:** K0/aday 3 tohum × 36 ay eğer yeni pakt/istasyon eylemi yoksa aylık SHA-256 Save8 ve RNG birebir. Yeni paktın meşru etkisi veya yeni istasyon uç terminali ilk tetikse ayrışma bilinçli; Save8 v8 kaydet→yükle→aynı hak/konvoy/stratejik stok ve adayda kesintisizle aynı RNG. Eski kayıt açılır; genel P62 Save8 sorununu çözüldü deme.

**KAPI G — Node/Chromium/MP regression:** STARS_TEST_WORKERS=3 node tests/run-all.js; PR #104 referansı 279 paket, 7.069 PASS, 49 mevcut FAIL, 16 NOT RUN; K0'da kendi yeniden koşunu al, yeni FAIL 0 hedef. Eski SP U1/U5 ve V6/V8 K0 aynı, ayrıca Borsa boardOnceCap misafirin yanlış "Uygun rota yok" hatası AÇIK (düzeltilmezse belirgin). Chromium sırayla LH/LH500 (PR #103), AM/AM500 (PR #104), DA/DB/N/R/J/I, BS/BI/BZ/TI/CB/BP/PWA, yeni üç ekran/tic ist/stratejik görünürlük. Gerçek host+2 misafir, 100 sistem/9 AI ve 500/16, gerçek click/touch, kanıtlı onay/konvoy/teslim. Göstermelik DOM testiyle yetinme.

**KAPI H — CPU:** 100/9 ve 500/16, 0/1/5/20/100 istasyon ile aylık performans ve harita 120 frame; ABBA/A/A, p50/p95, max +%5 hedef, aşarsa KISMEN. Normal modda yeni frame başına Commerce.route/preview/freightPlan taraması 0; istasyon→tradeHubs toplam taraması büyük dünyada aşırı pahalı olmamalı. PR #103 p95 gürültü konusu yeniden izlenmeli.

**KAPI I — saha:** Fiziksel Android, gerçek internet/LAN ve canlı Render NOT RUN; testler otomatik geçti diye gerçek cihaz PASS yazma.

## 5 — Teslim ve durma kuralları

- Her KAPI A–I için TAMAM / KISMEN / BLOKE / NOT RUN; gerçek K0/aday sayısı, kod değişen yer, log/ekran kanıtı. Yalnız port seçeneğini listede görünür yapıp gerçek kontrat/konvoy çalışmıyorsa B BLOKE. MP yabancı ekonomi sızıyorsa C FAIL; mevcut ağ/Save8 protokolünü onaysız değiştirme.
- reports/codex/TICARET-ACIL-EKSIKLER0-SONUC.md ve ...-DEVIR.md; tests/ altında kanıtlı SP ve MP kabul testleri; reports/codex/evidence/ticaret-acil-eksikler0/ ham JSON, Chromium görüntüleri, K0 negatif, CPU, test günlükleri; CODEX-SON-RAPOR.md bağlantısı.
- RELEASE-MANIFEST.json yalnız gerçek runtime SHA değişimine göre; python3 tools/verify-release.py ile doğrula. Türkçe commit, rapor, baştan/son HEAD. Uygulama dalı claude/stars-ticaret-acil-eksikler0; görev dalını hedefleyen taslak PR. Main merge/Render/ZIP/tag/sürüm/ücretli işlem YOK.

**BİTİŞ TANIMI:** Pakt kurulunca iki taraf otomatik süre sınırı olmayan ticari transit hakkı kullanır; inşaat gemisi tic istasyonu seçilebilir ve gerçek stoklu fiziksel liman/aktarma olarak çalışır; oyuncunun stok/neti ve paktlı ortağın meşru stok/net+stratejik var/yoku açıktır; özel materyal mevcut lojistik kurallarıyla gerçekten ticarete gider; hediye miktarı önizlemesi ve Android ticaret modalinin okunurluğu düzelir. AI/MP/Save8/perf güvenliği denetlenmiş olur.
