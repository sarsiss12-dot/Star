# STARS | CODEX-TICARET-KORIDOR.1

## Ticaret koridorları, iki taraflı harita bilgisi, gerçek AI ekonomik fayda ve multiplayer kabulü

**MODEL:** GPT-6 Codex  
**DÜŞÜNME:** HIGH  
**DİL:** Türkçe. Kod, test ve rapor başlıkları projenin mevcut düzeninde.
**ÇALIŞMA TÜRÜ:** Gerçek kod geliştirmesi, kanıta dayalı davranış iyileştirmesi; yalnız araştırma teslimi değil.

## 0. GÖREVİN AMACI

STARS'ın ticaret motoru, kargo, transit, liman izni, sözleşme ve multiplayer güvenliği büyük ölçüde tamamlandı. Ancak AI doğal galaksilerde yeterince verimli, güvenli ve ekonomik olarak yararlı ticaret ağları kuramıyor.

Önceki CODEX-TİCARET-TEMAS.0 fazında paylaşılan sensör bilgisine dayalı keşif ve ilk temas mekanizması çalıştı, fakat doğal kampanyada ticaret performansı genel olarak artmadı. Bu yüzden p58 yayın adayı çıkmadı.

**Bu fazda tamamlanacak iş, birbirini tanıyan AI devletlerinin meşru bilgilerle kullanılabilir bir ticaret koridoru bulması, geçerli ekonomik alışverişi seçmesi, teslimatı gerçekten yapması ve bu davranışın genel ekonomi kalitesini artırmasıdır.**

İstenen şey ticaret anlaşması sayısının yapay şişirilmesi değildir. Ekonomik zarar, gizli bilgi, bedava kaynak, bedelsiz izin, otomatik insan onayı veya performans kaybı kabul edilmez.

Kullanıcı fiziksel test yapamayacak. Tüm Node ve Chromium otomasyonlarını sen yürüt.

## 1. KANONİK BAŞLANGIÇ VE SINIRLAR

Depo: sarsiss12-dot/Star

Bu talimatın bulunduğu görev dalı:
codex/stars-ticaret-koridor1-gorev

Görev dalının kurulduğu taban:
PR #85, codex/stars-ticaret-temas0,
12d42a2ea5f0ea96d6ba391ecbfd19067fc78702

Önceki araştırma ve uygulamalar:
- PR #85, CODEX-TİCARET-TEMAS.0, YAYIN BLOKE
- PR #84, CODEX-TİCARET-AI-SONKABUL.0
- PR #83, CODEX-TEST-FAIL-KÖK.0
- Doğrulanmış p57 oynanabilir kaynak: 320bb9c853f058384922a8b97a9fbc3ce6959c27
- Oyun kimliği: 96h10p57 / MP.8.9b56
- Save8 v8, MP paket 4, protokol 1

**İlk iş:** Güncel GitHub HEAD'leri doğrula. Sonradan commit varsa farkını incele.

**Mutlaka oku:** AGENTS.md, GPT-DEVIR.md, CLAUDE.md, CODEX-SON-RAPOR.md, AI-RED-KARARLARI.md.

Ayrıca:
- reports/codex/CODEX-TICARET-TEMAS0-SONUC.md
- reports/codex/CODEX-TICARET-TEMAS0-DEVIR.md
- reports/codex/CODEX-TICARET-AI-SONKABUL0-SONUC.md
- reports/codex/CODEX-TEST-FAIL-KOK0-SONUC.md
- reports/claude/TICARET-SON-EKSIKLER0-SONUC.md

Çalışma kodu için ayrı dal aç:
codex/stars-ticaret-koridor1

Bu dalı güncel görev dalının doğrulanmış kaynak HEAD'inden oluştur. Görev Markdown dosyasını koru. main üzerinde çalışma, merge ve force-push yapma. Başka projelere dokunma.

## 2. ELDEKİ KANITLAR: KENDİLİĞİNDEN TEKRAR ARAŞTIRMA

PR #85'te kontrol p57 -> aday, altı doğal kampanyanın ortak sürelerinde:
- Gerçek kurucu AI temas çifti: 205 -> 230
- Ticaret paktı: 205 -> 231
- Fiziksel sözleşme imzası: 112 -> 112
- Fiziksel teslimat: 1233 -> 1141
- Gerçek teslimat yapan farklı çift: 19 -> 24
- Büyük galaksi teslimat değeri göstergesi: 71,68 -> 23,14
- 500/16 tohum 11, 120 ay: kontrol 0 teslim, aday 0 teslim; 132 ayda adayda 8 teslim var fakat bunlar sensörle yeni tanışmış 12–13 çiftinden değil.
- 500/16 tohum 23: yeni temas sayısı yükseldi, fakat sensörle buluşan 1–16 çifti kontrol sürümünde aynı gün zaten tanışmıştı.
- 500/16 bilim filosu kayıp olayları: 78 -> 100. Tamamının yeni keşif politikasından kaynaklandığı kanıtlanmadı.
- Performans %5 kapısı A/A gürültüsü yüzünden doğrulanamadı.
- Otomatik multiplayer, izin, Save8 ve misafir insan onayı senaryoları olumlu.
- Node: 257 paket / 6885 PASS / 48 FAIL; yeni deterministik FAIL belgelenmedi. Ağır donanma testinde tarihsel zaman aşımı var.

Bulguların yorumu: **Tanışmak ticaretin yalnızca ilk kapısıdır.** İkinci kapılar iki tarafın aynı koridoru bilmesi, izinler, 3 sıçrama/ara liman kuralları, karşılıklı uygun ekonomik şartlar ve kargonun zamanında ulaşmasıdır.

Bu sayıları doğal olarak geçerli olmayan bir kontrollü fikstürle karıştırma. Aynı kampanya, aynı tarih, ayrı teslimat muhasebesi ve ilk ayrışan karar kanıtı kullan.

## 3. ÖNCE KABUL EDİLECEK VE GERİ ALINACAK PARÇALARI AYIR

PR #85 taslağında farklı nitelikte değişiklikler aynı dalda duruyor:
A. nativeChart / paylaşılmış görüşün üçüncü tarafa zincirleme sızmaması.
B. Uzak insan koltuğu için gerçek sensör/istihbarat ve ticaret teklifine gerçek insan onayı.
C. Paylaşılan görüşün AI keşif hedefi puanlamasına etkisi.
D. AI'nın paylaşılmış güncel sensörle yabancı limanı tanıması.
E. Araştırma ve raporlama.

**A ve B'yi gerçek güvenlik/işlev kazanımları olarak ayrı negatif testlerle doğrula; mümkünse koru.** C ve D'yi otomatik doğru varsayma. Kontrol / ayrıştırılmış aday / birleşik aday olarak izle. Zarar veren keşif önceliğini sınırlandır ya da geri al; güvenlik düzeltmelerini de onunla beraber silme.

Save8 nativeChart alanının eski kayıtlar ve multiplayer aynası üzerindeki görünürlük etkilerini değerlendir. Erişilmeyen özel sistem, paylaşımdan türeyen üçüncü el bilgi ve gizli stok sızdırma.

Yeni sürüm çıkmadan önce ürün kodunun parçaları ayrı ayrı kabul edilmelidir.

## 4. SOMUT KÖK NEDEN: 500/11, DEVLET 12–13

PR #85'in gün 3212–3240 civarındaki 12–13 olayı bu fazın ilk canlı vakasıdır:
- Paylaşımla ilk temas oluştu.
- Ticaret paktı kuruldu.
- Yeni fiziksel teslimat doğmadı.
- 25 liman çifti iki yönde denendiğinde güvenli rota yoktu.
- Devlet 12, karşı devletin 5 limanının 3'ünü biliyordu.
- Devlet 13, devlet 12'nin limanlarını bilmiyordu.
- Ekonomik ihtiyaç ve ihracat simetrisi de zayıftı.

Önce bu **aynı Save8 ve gerçek dünya durumu** üzerinden karar zincirini yeniden yürüt:
1. Hangi tarafın hangi sistemi ne zaman gördüğü.
2. Hangi limanın kimliği ve sahibinin yasal biçimde bilindiği.
3. Her iki tarafın route/identifiedPort/openEdge/relay/portRight şartları.
4. Mevcut transit hakları, ticaret paktı, savaş ve ambargo.
5. Her iki yönde 3 sıçramada gerçek rota olup olmadığı.
6. Her iki tarafın gerçek kaynak stok/net/rezerv ve teklif kapıları.
7. En erken gerçek teslim tarihi.
8. Ticaretin ekonomik getirisi ve fırsat maliyeti.

Önce sonucu şu sınıflardan biriyle etiketle: GERÇEK KOD KUSURU / KURALIN DOĞAL SONUCU / EKSİK DİPLOMATİK GİRİŞİM / YATIRIM EKSİĞİ / EKONOMİK OLARAK FAYDASIZ.

İmkânsız koridoru gizlice açma; mevcut yol sınırını bedelsiz gevşetme.

## 5. İKİ TARAFLI, MEŞRU LİMAN VE KORİDOR BİLGİSİ

Bir devlet sensör paylaşımıyla sistem/liman bilgisini edinse bile diğer tarafın aynı bilgiyi edinmiş olacağı varsayılamaz. Commerce.openEdge ve identifiedPort iki tarafın kendi bilgi sınırlarına bağlıdır.

Mevcut pakt, tek yönlü intel, karşılıklı shareVis ve portTransit yollarını değerlendir.

**En küçük güvenli ürünü seç:**
- Ticaret yapmak isteyen AI, karşı tarafın bilmediği zorunlu bir kendi limanını/rota bölümünü, mevcut diplomasi maddeleriyle ve karşı taraf onayıyla tanıtabilir mi?
- Zaten karşılıklı pakt kurulmuşsa ilgili bilginin karşılıklı ve izinli paylaşımı nasıl yapılır?
- Tam galaksi haritasını vermeden yalnız onaylanan liman/koridor bilgisini aktarabilen mevcut bir yol var mı?
- Eğer yeni bir sınırlı liman-bilgi maddesi gerekliyse yeni ve kapsamlı sistem yazma; mevcut müzakere motoruna en dar geçerli anlamı ekle ve Save8/MP4 uyumluluğunu koru.
- İnsan onayı olan her tür yeni paylaşıma gerçek kabul/ret kartı gerek. AI insan adına kabul veremez.
- Hiç kimse yalnız anlaşma kurdu diye yabancı stok, teknoloji, filo konumu veya keşfedilmemiş alan bilgisini öğrenemez.
- Yetki iptali ile kalıcı, meşru tarihsel harita bilgisini ayrıştır.
- Paylaşılan harita verisi üçüncü tarafa transitif biçimde aktarılamaz.

Yeni mekanik eklemeden eski yetkili mekaniklerle hedefe ulaşılabiliyorsa onu tercih et.

## 6. AI'NIN GERÇEK KORİDOR STRATEJİSİ

Ticaret AI'sı potansiyel karşılıklı ekonomik faydayı görüp aşağıdakilerden hangisinin eksik olduğunu ayırmalı:
- Bilinen ve yasal kaynak/varış limanı.
- Bir tarafın tanımadığı liman.
- Ara liman kapasitesi veya mevcut liman yokluğu.
- Transit izni eksikliği.
- Fiziksel rota yokluğu.
- Savaş, ambargo, izin iptali veya fethi.
- Bilim gemisiyle ulaşılabilir fakat henüz öğrenilmemiş bölge.
- Ekonomik fırsatın yetersizliği veya çok geç teslimat.

Eylem kararlarını somut maliyet ve başarı olasılığına göre sırala:
1. Mevcut geçerli rota ve mevcut hakları kullan.
2. Karşılıklı yasal tanıtım/istihbarat teklifi yap.
3. Ekonomik olarak anlamlıysa transit izni iste.
4. Mevcut limanlardan alternatif hat değerlendir.
5. Gerçek yatırım geri dönüşü varsa liman inşa etmeyi değerlendir.
6. Gerekirse ve güvenliyse normal keşif planını sınırlı biçimde etkile.
7. Uygun fırsat yoksa kaynak ve Etki israf etmeden vazgeç.

Korsan, abluka, savaş, kapasite ve bilgi sınırı güvenliklerini düşürme. Yeni yola izin verildiğinde aynı gerçek Commerce.route/dealQuote/executeDeal kapıları kullanılacak. Gizli kısa yol yok.

## 7. EKONOMİK EŞLEŞME VE TESLİM DEĞERİ

Commerce.aiTerms, aiPlayerTerms, aiBalance, aiValue, aiOpportunityTick ve ilgili dealQuote yollarını incele.

Şu anda iki yönlü freight karşılığında karşı tarafta gerçekten ihraç edilebilir bir başka kaynak bulunması çok sık gereklilik. İthalat ihtiyacı gerçek olsa bile karşılık yoksa anlaşma yapılamıyor olabilir.

Önce mevcut teklif motorunda yasal olarak desteklenen alternatif değer karşılıklarını araştır:
- Gerçek stoktan tek seferlik kaynak karşılığı düzenli fiziksel freight.
- Mevcut oyun motorundaki gerçek diplomatik/ekonomik teklif öğeleri.
- Mevcut transit veya başka pazarlık hakları (mevcut kurallar izin veriyorsa).
- Karşılıklı freight, gerçekten avantajlıysa korunmalı.

Yeni para birimi veya sınırsız bedava kargo oluşturma. Bir tarafın mevcut kaynak/Etki/mülkiyet/izin bedelleri gerçek işlemlerde ödenmeli.

İthalat değerinde zaman ufku: stok tükenme tarihi, ilk yükleme, ilk varış, rota riskleri, periyodik teslim ve alternatif iç üretimi karşılaştır. Kargoyu yüklenmeden depoda sayma; imzayı teslimat sayma. Önceki basit ithalatı ihtiyaçtan düşme yamasını yeniden uygulama.

Ayrı, kısa ve kontrollü senaryoda:
- Başta teklif yok,
- Yeni geçerli bilgi/izin/gerçek karşılık sayesinde teklif doğuyor,
- Her iki taraf isteyerek onaylıyor,
- Yük gerçekten hareket edip teslim ediliyor,
- Net ekonomik avantaj gerçek maliyetlerle pozitif,
- Save8/RNG ve MP'de tek kez işlem uygulanıyor.

Bu kanıt elde edilmeden genel galaksi anlaşma sayısını artırma.

## 8. KEŞİF AI'SININ YAN ETKİLERİ

PR #85'in paylaşılan görüşle yabancı yerleşime sınırlı öncelik vermesi 500 sistemde bilim filosu kayıp sayısındaki artışın olası etkenlerinden biri olabilir. Bu nedensellik henüz ispatlanmış değildir.

Bu yüzden PR85 koduna karşı:
- C değişikliği tamamen kapalı.
- C mevcut davranış.
- C daha dar/riske duyarlı biçim.

şeklinde aynı Save8 kontrolü uygula. Özellikle bilim gemisi kaybı, ikmal, korsan/savaş engeli, görev bitişi, kolonileştirme ve ilk temas tarihi.

Yeni keşif hedefi güvenlik maliyeti yüksekse daralt veya geri al. Sırf ekstra bir temas kazanmak için filo kaybı artırma. Federasyonun tek bloka yığılmasını ve aşırı diplomatik barışı teşvik etme.

## 9. ÇOK KÜÇÜK ADIMLARLA ÜRÜN DEĞİŞİKLİĞİ

ÖNEMLİ: On gündür yinelenen araştırma döngüsünü bitir.

Çalışma yöntemi:
- Aşama A: PR85'in güvenlik düzeltmeleri ile riskli keşif adayını ayır. Kısa negatif testler, commit.
- Aşama B: 12–13 aynı gerçek Save8 vaka analizi. Bütün kapıları kanıtla. Hedefli minimal düzeltme, commit.
- Aşama C: Aynı kontrollü koşulda pakt → rota → iki taraflı pozitif teklif → yükleme → teslimat zincirini gerçek motorda göster, commit.
- Aşama D: 500/11 ve 500/23 doğal kampanyalarda ilk ayrışma ve gerçek nedensel faydayı ölç. Eğer etki yoksa üstteki en baskın sonraki kapıyı aynı fazda dar biçimde çöz, fakat motoru baştan yazma.
- Aşama E: Diğer tohumlar, MP, Save8, Node, performans ve yayın kabulü.
- Aşama F: Kod ve raporu GitHub'a gönder; açık PR oluştur (tercihen başlangıçta taslak).

**Genel araştırmanın yeniden tekrarı yerine her aşamada uygulanmış veya reddedilmiş somut kod hipotezini ve test kanıtını kaydet.** Fayda ispatlanmadan yayın zorunluluğu yok; ancak sadece raporla bitirip hedefli kod denemelerini atlamak da kabul edilmez.

## 10. DOĞAL DÜNYA TEST MATRİSİ

Sabit kontrol: doğrulanmış p57 çalışma zamanı.
Ayrı kollar: PR85 mevcut; güvenlik-only; güvenlik + dar keşif; güvenlik + koridor/ekonomik aday; birleşik kabul.

Minimum kampanyalar:
- 100 sistem / 9 AI: tohum 11, 99, 404; mümkünse 240 ay, yok olan oyuncunun son günü kaydedilsin.
- 500 sistem / 16 AI: tohum 11, 23, 404; 120 ay.
- 500/11: 132 aya uzatma; gerçek fırsat varsa 180 ay.
- Mevcut 500/11 gün 3212–3240 12–13 olayı ve ay120 Save8'i hedefli tekrar et.

Her kolda:
- Karşılıklı meşru temas ve tanışma kaynağı
- İki tarafça bilinen liman/rota
- Önerilen/sonuçlanan transit ve pakt
- Ekonomik uygun aday, kabul/ret
- Fiziksel imza, yükleme, teslim, kayıp, iptal
- Gerçek alıcı kazancı ve gönderici maliyeti
- İhtiyaç anı ve teslimatın zamanlaması
- Stok tükenmesi, kıtlık süresi, negatif rezerv
- Koloni, gemi gövdesi, bilim filosu kaybı, savaş, federasyon
- AI ve oyuncu gizliliği
- İlk ayrışan karar ve Save8/RNG

Birden fazla tohumda ticaret çeşitliliği ve gerçek teslim değeri iyileşmesi bekleniyor; ancak her tohumun aynı kazancı zorunlu değil. Bütün dünya ortalamasındaki kazanım, bir devletin ekonomisinin çökmesini gizlemesin. Kontrol aynı koşullar ve süreyle ölçülmeli.

## 11. MULTIPLAYER, SAHA KABULÜ VE REGRESYON

Host + iki gerçek Chromium misafir bağlamı, üretim relay ve TLS vekiliyle:
- İki insanın sensör sözleşmesi kabul/ret, yön, iptal ve yeniden katılma.
- A↔B↔C'de üçüncü el canlı görüş sızıntısına negatif kontrol.
- AI ile uzak insan arasındaki pakt, transit, ticaret ve bilgi teklifi.
- İnsan oyuncu çevrimdışıyken AI adına veya onun adına otomatik onay verilmemesi.
- Meşru bilgiler sonrası liman/koridor/ilk ticaret sözleşmesi.
- Kargonun yalnız bir kez yüklenmesi ve teslim edilmesi.
- Yanlış devlet/tekrarlı emir ret ve kısmi ödemesiz rollback.
- Ticaret sırasında aynı anda filo hareketi ve misafir haritası ilerlemesi.
- Save8 → relay yeniden başlatma → yeni oda → aynı devletle geri giriş.
- 100/9 (8 dakika) ve 500/16 (15 dakika) uzun MP otomasyon.
- 800x360, 844x390, 901x411 dokunmatik görünüm.

Eski p53 Save8 ve MP4 paketlerini aç. Save8 v8 / MP paket 4 / protokol 1 korunabiliyorsa koru. Eski p57 üç gerçek kusur düzeltmesini ve bunların negatif testlerini koru.

Tam Node ham koşusu yap. Önceki 257 paket / 6885 PASS / 48 FAIL ile paket bazında farkı raporla; yeni deterministik başarısızlık kabul etme. Sessiz tekrarların sonuçlarını ham tam tarama toplamına ekleme. Timeout uzatarak, test silerek veya beklenti gevşeterek PASS üretme.

Gerçek Android, uzak internet, LAN, canlı Render yapılmadıysa açıkça NOT RUN yaz.

## 12. PERFORMANS VE YAYIN KAPISI

100/9 ay120; 500/16 ay120 ve ay180 aynı Save8 üzerinde ABBA ve A/A yap. Gerekirse yalıtılmış, ısındırılmış ve sabit işlem koşularını kullan. A/A gürültüsü geçerlik sınırını aşarsa hızlandık veya %5 kapısı geçti deme.

Yeni karar mantığında:
- Tam harita / tüm devletler taramasını her yarım günde tekrarlama.
- Gizli bilgiye ait taramayı senkron önbellekle gizlice erişilebilir kılma.
- 96 rota bütçesini nedensel fayda kanıtı olmadan büyütme.
- Mevcut konvoy p53 optimizasyonunu ve performans sınırlarını koru.
- Doğrulanmış %5'in üstünde p95 CPU gerilemesini reddet.

Güvenlik, ekonomi, Save8, MP ve performans kapıları geçmeden p58 hazırlama.

Gerçek oynanış kodu değişikliği güvenilir biçimde kabul edilirse:
- Oyun sürümünü projenin kanonik yayın kurallarına göre yükselt (öneri p58).
- BUILD_ID, manifest, service worker, relay/guest sürüm uyumunu doğrula.
- Deterministik ZIP, SHA-256, CRC32 ve verify-release kaydet.
- Canlı Render'a dağıtım yapma, main'e merge yapma.

Eğer ekonomi iyileşmesi hâlâ kanıtlanamıyorsa güvenlik-only kabulü ayrı raporla ve ekonomik aday için YAYIN BLOKE kararını açık yaz. P57'yi p58 diye yeniden paketleme.

## 13. RAPOR, GİTHUB TESLİMİ VE KARAR

Sonuç:
reports/codex/CODEX-TICARET-KORIDOR1-SONUC.md

Devir:
reports/codex/CODEX-TICARET-KORIDOR1-DEVIR.md

Ham kanıt:
reports/codex/evidence/ticaret-koridor1/

CODEX-SON-RAPOR.md güncellensin. Araştırma/kanıtlar dallara commit'lensin. PR ayrı geliştirme dalından açılsın.

Raporda şu soruların yanıtları zorunlu:
1. PR85'in hangi bölümleri gerçekten ürün kusurunu gideriyor, hangileri ekonomik risk taşıyor?
2. 12–13 çiftinde gerçek tıkanma tam olarak hangi koşul?
3. İki tarafın liman bilgisi karşılıklı meşru şekilde açılabiliyor mu?
4. Açılabiliyorsa liman bilgisi mi, rota mı, transit mi, teklif mi sonraki darboğaz?
5. Mevcut ekonomik karşılıklar tek tip iki yönlü freight bağımlılığını azaltabiliyor mu?
6. İlk kez doğal kampanyada hangi yeni gerçek konvoy sırf bu değişiklik yüzünden teslim edildi?
7. Aynı koşulda hangi kayıplar, ekonomik maliyetler ve filo riskleri oluştu?
8. 500/11, 500/23, 500/404 sözleşme, teslim ve net değer karşılaştırması nedir?
9. Bilim filosu kayıpları ve federasyon dengesi ne oldu?
10. Gizlilik, insan onayı ve MP ilk ticaret testleri geçti mi?
11. Save8, tam Node, ABBA/A/A ve eski kayıt uyumluluğu ne durumda?
12. Hangi nedenler GERÇEK KUSUR, hangileri KURAL, hangileri halen AÇIK?
13. Oynanabilir sürüm için TAMAM / KISMEN / YAYIN BLOKE kararı nedir?
14. Son commit SHA, yeni dal, PR bağlantısı ve (varsa) ZIP SHA nedir?

## 14. TESLİMAT DİSİPLİNİ

Çalışmayı ayrı evrelerde commit'le. Görev uzun sürerse son kanıtlı evreden devam edilebilsin. Gerçek kod değişikliği yapılmadan nihai kalite iyileşmesi iddiası kurma.

**Nihai hedef: Birbirini tanıyan AI devletlerinin, izinli ve iki tarafça bilinen ticaret koridorlarını gerçek ekonomik faydaya dönüştürmesi; ticaret sisteminin oyuncuyu ve multiplayer'ı riske atmadan nihayet kaliteli oynanabilir sürüme ulaşması.**

Şimdi AGENTS.md ve kaynak raporları oku; mevcut PR85 kodu ve kontrol p57 arasındaki kabul edilebilir değişiklikleri ayır; aynı Save8 üzerinde 12–13 ticaret koridorundan başlayarak uygula ve test et.
