# STARS | CODEX-STRATEJİK-KAYNAK-PİLOT.0

## Nadir stratejik hammaddeler, araştırmayla açılan üretim, fiziksel uzak ticaret ve AI ekonomik stratejisi

**Çalışma modeli:** GPT-6 Codex · HIGH  
**Tür:** Oynanabilir, test edilen küçük dikey dilim; araştırma raporuyla kapanıp kalma.  
**Dil:** Türkçe raporlar ve commit açıklamaları.  
**Temel amaç:** STARS'ta uzak bir devletle ticaret yapmanın gerçek stratejik gerekçesini oluşturmak.

### SERT KAPSAM SINIRI

**YALNIZCA** GitHub deposu `sarsiss12-dot/Star` içindeki **uzay strateji oyunu** üzerinde çalış.

- STARS **kitabı**, kitap metinleri, hikâye, roman, lore/edebî proje dosyaları, başka bir "Star/Stars" deposu ya da proje **bu görev kapsamı dışında**.
- Başka GitHub depolarını araştırma, klonlama, okuma, düzenleme, commit veya PR yapma.
- Bu depoda bile varsa kitap / roman / kurgu metni klasörlerine ve kitap dosyalarına dokunma. Oyun kodu, testler ve oyun geliştirme raporları haricinde değişiklik yapma.
- `main` dalına merge, force-push, rebase, yayın/deploy, canlı Render değişikliği yapma.
- Ürün kodunu yalnız yeni geliştirici dalında değiştir. Görev dosyasının bulunduğu dalı belge taşıma dışında değiştirme.

## 1. BAŞLANGIÇ

Depo: `sarsiss12-dot/Star`.

Bu görev belgesinin tutulduğu dal: `codex/stars-stratejik-kaynak-pilot0-gorev`.

Bu belge dalının açıldığı son görülen ticaret araştırma dalı: `codex/stars-ticaret-koridor1`; PR #86, HEAD `5d630465ecf2e3f819d7afbcdbc61b4c28b77fbe` (30 Kasım 2026'da kontrol edildi).

PR #86'daki ürün commit: `72a6b5cee2d87fe8d11217e1ca54957f63b184cf`.

Doğrulanmış oynanabilir p57 kaynak: `320bb9c853f058384922a8b97a9fbc3ce6959c27`. Oyun kimliği `96h10p57 / MP.8.9b56`, Save8 v8 / MP paket 4 / protokol 1.

**Önemli:** PR #86 **YAYIN BLOKE**. Oradaki tüm deneysel davranışlar otomatik olarak yayınlanabilir kabul edilmez. Önce güncel HEAD ve dalları karşılaştır; güvenlik düzeltmeleriyle ekonomik deneyleri ayır. Kullanacağın çalışma zamanı tabanını neden seçtiğini bildir. Görev dalındaki `STRATEJIK-KAYNAK-PILOT0.md` belgesini geliştirici dalına taşı.

Geliştirme dalı: `codex/stars-stratejik-kaynak-pilot0` (varsa çakışma/ilerleme kontrolü yap, kayıpsız devam et).

Önce `AGENTS.md`, sonra `GPT-DEVIR.md`, `CLAUDE.md`, `CODEX-SON-RAPOR.md`, `AI-RED-KARARLARI.md` dosyalarını oku. Özellikle:
- `reports/codex/CODEX-TICARET-KORIDOR1-SONUC.md`
- `reports/codex/CODEX-TICARET-KORIDOR1-DEVIR.md`
- `reports/codex/CODEX-TICARET-TEMAS0-SONUC.md`
- `reports/codex/CODEX-TICARET-AI-SONKABUL0-SONUC.md`
- `reports/claude/TICARET-SON-EKSIKLER0-SONUC.md`

## 2. OYUN TASARIM PROBLEMİ VE VAR OLAN ALTYAPI

STARS'ta sıradan enerji, mineral, yiyecek, alaşım, tüketim malı; mevcut ayrı lüks mal sistemi; teknoloji ağacı; koloni binaları; inşaat gemisi yapıları; fiziksel ticaret konvoyları ve diplomatik anlaşmalar mevcut.

`main.js` içinde:
- `LUXURY`: Zerrin Baharatı, Canlı Kristal, Yankı Mercanı, Yıldız Filizi, Işıyan Cevher, Vakum İpeği, Kadim Özsu, Boşluk Tuzu.
- `DEPOSITS`, `SHIPS`, `BUILDINGS`, `TECHS`, `STRUCTS`.
- Mevcut lüks yatak dağıtımı her mal için yaklaşık 2–3 gezegen hedefliyor.
- `STRUCTS` içinde Ticaret İstasyonu, Hiper Röle, Yıldız Kapısı ve Madencilik İstasyonu var.

`economy.js` içinde `ownLuxury`, `refreshLuxury`, `tradeHubs`, `tradeLinks`; `commerce.js` içinde fiziksel kargo, rota, teklif ve AI kararları mevcut.

**Bu görevde lüks malların bugünkü bonus ve erişim düzenini bozmadan**, farklı bir katman olarak şu sistemi geliştir:

1. Evrenin az sayıdaki gerçek gezegen/özel yataklarında bulunan stratejik **fiziksel hammadde**.
2. Bilim/keşif ile yatağın meşru biçimde tanınması.
3. Gerekli **çıkarma araştırması** tamamlandığında uygun üretim tesisi kurabilme.
4. Tesis çalışınca miktarın aylık üretilmesi, depoda gerçek stok olması.
5. Ayrı **uygulama araştırması** tamamlandığında özel gemi/bina tasarımının açılması.
6. Üretim sırasında gereken stokun tek kez, atomik biçimde harcanması.
7. Kaynak yerelde yoksa diplomasi, normal/özel fiziksel konvoy, alternatif teknoloji veya fetih gibi gerçek stratejik seçeneklerin olması.

Sadece lüks bonusu, saf yüzde çarpanı ya da satın almayla anında açılan görünmez yetki yapma. **Gerçek çıkarma → stok → fiziksel transfer → üretimde tüketim** döngüsü zorunlu.

## 3. MİNİMUM OYNANABİLİR PİLOT: SADECE İKİ HAMMADDE

Önce iki tür üret:

**Nulllit**
- Nadir enerji/kalkan kristali.
- Çıkarma araştırması: ör. `Sıfır Noktası Malzeme Bilimi`.
- Kullanım araştırması: ör. `Hiperkalkan Mühendisliği`.
- Kullanım: mevcut Zırhlı'dan ayrı **Hiperkalkan Zırhlısı** varyantı veya en küçük güvenli yükseltme/şablon yolu.
- Örnek tasarım: normal Zırhlı 330 alaşım ister; varyant 330 alaşım + 4 Nulllit ister ve anlamlı ama dengeli kalkan avantajı verir.
- Nulllit olmadan standart Zırhlı ve diğer temel gemiler üretilebilir kalmalı.

**Aether Gazı**
- Yalnız belirli gaz devi / anormal kaynak yatağından çıkarılabilen özel madde.
- Çıkarma araştırması: ör. `Egzotik Akışkan Mühendisliği`.
- Kullanım araştırması: ör. `Gelişmiş Reaktör Katalizörleri`.
- Kullanım: bir **özel bina** veya mevcut bina için özel varyant, ör. Aether Sensör Dizisi / Egzotik Reaktör Tesisi, gerçek malzeme maliyetiyle.
- Nadir kaynağı olmayan oyuncu normal sensör, enerji ve üretim alternatiflerini kullanabilmeli.

Ad, bonus, miktar, teknoloji seviyesi ve tesis tarifleri **pilot değerleri** olarak yorumlanır. Mevcut teknoloji ağacının dengesine göre ayarla ve gerekçelendir. İkinci aşamada Graviton Cevheri / Veyra Biyolifi gibi türler düşünülebilir; **bu pilotta ekleme**.

Minimum gerçek oyun çıktısı: **2 stoklanabilir stratejik kaynak, iki çıkarma teknoloji yolu, iki uygulama teknoloji yolu, uygun çıkarma tesisleri, en az bir özel gemi varyantı ve bir özel bina**.

Mevcut `BASE_TECH_IDS` bilim zaferi sözleşmesi ve araştırma bağımlılıklarını yanlışlıkla değiştirme. Yeni teknolojiler mevcut bilim dalı ve `researchAccess` kapılarına takılmalı. Araştırma rastgele malzeme yaratmamalı.

## 4. YATAKLAR, KİTLIK VE KEŞİF

Galaksi üretimi:
- Her iki tür için sabit tohumla deterministik, kontrollü **az sayıda** yatak.
- 100 ve 500 yıldızda nadirlik oranı ölçeklenmeli; 500 yıldızda tek noktaya kilitlenip hiç erişilemeyen/oyunu kıran dağılım olmamalı.
- Her oyuncuya başlangıçta yatak verme; kıtlık ve uzaklık stratejik değer doğurmalı.
- 1–2 türün yalnız birkaç yerel tedarikçide bulunması mümkün. Bütün galaksiyi tek rastgele çok güçlü oyuncuya garantili biçimde vermekten kaçın.
- Yataklar mevcut `pl.lux` ile çakışsa bile lüks sisteminin anlamını bozmamalı.
- Sahipsiz dünya, kolonileştirilebilen dünya ve gaz devi için üretim erişimini kurala bağla.
- Sırf uzaklık hedeflemek için gizli harita veya ücretsiz geçit oluşturma.

Bilgi katmanı:
- Gizli yatak oyuncuya, misafire veya AI'ya erken sızmamalı.
- Keşif, tarama ve ilgili araştırmadan sonra hangi ayrıntının bilineceğini açıkla.
- AI başka devletteki yatağı yalnız geçerli istihbarat/keşif koşuluyla tanıyabilsin.
- Sömürge/fetih el değişimi, yıkım, imha ve yeniden inşa stok/üretim sahipliğini doğru değiştirmeli.

## 5. ÇIKARMA TESİSİ VE GERÇEK STOK

- Çıkarma için araştırılmış teknolojiden sonra gezegene uygun bina veya inşaat gemisiyle özel istasyon inşa et.
- Yalnız kaynağın bulunduğu doğru yatakta üretim yapılsın.
- Üretim hızı, bina maliyeti, bakım, personel/çalışma ve üretilen stok mantıklı ve açık olsun.
- Depodaki `Nulllit` ve `Aether` devlet bazında miktar olarak izlenir; stok gerçek Save8 verisidir.
- Kaynak üretimi kayıtsız, görünmez bonus olmasın.
- En az şu durumlar doğrulansın: teknolojisiz çıkarma reddi, yanlış gezegende tesis reddi, bedelsiz bina reddi, gerçek aylık artış, üretim durduğunda artış yok, fetih sonrası sahibin değişmesi.
- Alım, harcama ve başarısız işlemi **tek uygulama** garantisiyle yürüt.
- Yüksek kaynak sayısına göre ekonomi dizilerini genel biçimde bozma. Yeni kaynakların sıradan `ene/min/yiy/ala/tuk` AI tablosuna ve genel yaşam giderlerine kazara girmesini önle.
- Envanter, binalar, gemi maliyeti ve kaynak hareketi arayüzde anlaşılır görünsün; eksik stratejik kaynak açık hata üretsin.
- Başka bir oyuncu üretim kuyruğu açınca yetersiz kaynak nedeniyle işlem yarım kalmamalı.

## 6. ARAŞTIRILABİLİR ÖZEL ÜRETİM

Bir ön şart olarak **araştırma bilgisi**, diğer ön şart olarak **fiziksel stratejik stok** aranmalı.

Örnek:
- `Hiperkalkan Zırhlısı`: ilgili teknolojiler + 330 alaşım + 4 Nulllit.
- `Aether Sensör Dizisi`: ilgili teknolojiler + normal inşaat maliyetleri + 3 Aether Gazı.

Bu maliyetler örnektir; savunma/araştırma avantajları dengeli seçilsin. Mevcut üretim yolunun izin, kuyruk, iptal, savaşta hasar, bakım, kapasite, research gate ve güncelleme kurallarını kullan.

Ayrı gemi sınıfı açmak çok maliyetli veya AI için aşırı riskli görünürse mevcut şablon/yükseltme sisteminde aynı **görünür ve gerçekten tüketilen** varyant seçeneğini kullan. Ancak temel gemi statüsünü kaynak eksikliğinde zorla düşürme. Geminin nitelikleri üretim anında sabitlenmeli; daha sonra stok sıfırlanınca mevcut gemi kaybolmamalı.

Sürekli stratejik madde tüketimi zorunlu değil. Önce **üretim anında tek seferlik maliyet** pilotu tamamla. Sürekli tüketimi ve karmaşık modüler ekipman sistemini bu faza sıkıştırma.

## 7. FİZİKSEL TİCARET VE UZAK MESAFE MANTIĞI

En önemli oyun amacı: Nadir kaynak galaksinin uzak ucunda olsa bile elde etmeyi değerlendirmeye değer kılmak.

Var olan `Commerce` konvoy, teklif, izin, kaynak transferi, yasak, saldırı, liman, kayıt ve MP otoritesini yeniden kullan.

- Nulllit/Aether için gerçek miktarlı kargo/teklif desteği.
- Anlaşma imzalanması ve ödeme **teslimat değildir**.
- Konvoy kalkışta yükü gerçek stoktan düşer; varışta alıcının stokuna **bir kez** ekler.
- Savaş, ambargo, korsan saldırısı, el değiştirme, kayıp, iptal, yarım ödeme, yeniden bağlanma ve Save8 kontrolleri eski mallarla aynı güvenlik garantisine sahip.
- Oyuncunun özel stratejik kargoyu el ile yollaması mümkün olsun; Android'de miktar düğmeleri çalışsın.
- AI kaynak edinmek için mümkün olduğunda normal ticaret motorunu kullansın.

**Uzak mesafe engeli, açık tasarım konusu:** Mevcut ticaret taşıma motorunda normal yol için limanlar arasında 3 sıçrama sınırı ve ara durak izinleri var. Önceki 500 sistemli deneyde bir çiftin yasal ara limanları arasında 28/31 sıçrama boşluğu vardı.

Normal ticareti bedelsiz biçimde sınırsız menzile çıkarma. Pilot için iki katmanlı gerçek lojistik çözümü tasarla ve test et:
1. **Yerel ticaret:** mevcut üç sıçrama ve liman/izin kuralı bozulmaz.
2. **Araştırılmış uzak-stratejik kargo:** teknoloji ve uygun taşıma kapasitesi, ikmal/aktarma düğümleri, gerekli devlet geçiş izinleri, seyahat süresi, yakıt/lojistik bedeli ve saldırı riskleriyle daha uzun ticaret.

`Ticaret İstasyonu`, `Hiper Röle`, `Yıldız Kapısı`, özel konvoy veya yeni ara ikmal tipi içinden **en küçük** sağlam yaklaşımı seç. Her eski yapıyı otomatik sınırsız ticaret rölesine dönüştürme.

Özellikle bir senaryo kur: 15–30+ hiperhat uzakta bulunan tek Nulllit üreticisi, alıcıda yasal yerel yatak yok, araştırma ve fiziksel rota hakkı var. Alıcı isterse uzun yolun kurulum/ikmal maliyetini karşılayabilmeli ve **gerçek konvoy** ile malı getirebilmeli. Güvenli/bilinir/izinli rota yoksa teklif veya sevkiyat reddedilsin; otomatik teleport yok.

Bu uzak senaryo pilotun maliyetine sığmıyorsa kodunu riskli biçimde zorlamadan küçük ekonomik prototiple sınırla, durumu `KISMEN` olarak açıkça yaz; uzun mesafe çözülmeden uzaktan ticaret tamamlandı deme.

## 8. AI: STRATEJİK İHTİYAÇ VE TEDARİK KARARLARI

AI devletlerinin bu yeni sistemi **fiilen** kullanması zorunlu. Yalnız oyuncu için UI eklemek yeterli değil.

AI'nın karar zinciri:
1. Mevcut ve planlanan araştırma/gemi/bina için stratejik madde ihtiyacını hesapla.
2. Kendi bilinen yatakları ve gerçekten işletebildiği üretimi değerlendir.
3. Gerekirse çıkarma teknolojisi, çıkarma tesisi veya liman/lojistik yatırımı seç.
4. Mevcut stokunu, teslim yolundaki gerçek kargoyu ve üretim siparişlerini **çift saymadan** değerlendir.
5. Yasal ve bilinen tedarikçi varsa gerçek fiyat, ETA, olası konvoy kaybı ve izin maliyetiyle teklif et.
6. Kaynak aşırı pahalı veya yoksa sıradan gemi/alternatif bina ya da uygun başka teknolojiye yönel.
7. Fazladan kaynak üretirse ekonomik fayda varsa ticaret karşılığı satmayı değerlendirebilir.
8. Güvenli kaynak fırsatı ile askerî fetih fırsatını birlikte değerlendirebilir ama bu pilot için yeni savaş ilan motoru yazma, gizli yatak bilgisiyle savaş başlatma.
9. Doktrin, kriz, ahlak, savaş ve diplomatik risk değerlendirmeleri korunur.

**Temel bağımlılık:** AI ilgili özel gemi/bina için teknoloji araştırmış olsa bile stratejik kaynağı olmadığı için sonsuza dek üretim kuyruğuna takılı kalmamalı. İhtiyaç → gerçek tedarik → teslim → tüketim zinciri tamamlanmalı.

Gerekirse AI ilk denemede özel varyantı üretmesin; fakat kontrollü, ulaşılabilir kaynak senaryosunda bunu **kendiliğinden** başarsın. Hiç teklif etmeyen veya yalnız zorla enjekte edilen stokla çalışan AI kabul edilmez.

AI bilmediği madenin konumunu, rakibin gizli stokunu, gizli rotayı veya görünmeyen filoyu kullanmamalı.

## 9. KANITA DAYALI GELİŞTİRME AŞAMALARI

Sıra zorunlu:

**P0, kısa denetim:** mevcut res, teknoloji, üretim, trade item, host mirror ve Save8 alanlarına dar kapsamlı bak. Tasarım kararını kısa raporla kilitle. Daha önce yazılmış genel ticaret analizini tekrarlama.

**P1, kaynak motoru:** 2 stratejik kaynak, yatak dağıtımı, keşif, çıkarma teknolojisi, tesis, stok, Save8. Hedefli Node testleri. Commit.

**P2, gerçek üretim:** araştırılan özel gemi varyantı + özel bina; stok ve atomik ödeme. UI ve AI kapıları. Hedefli test, commit.

**P3, fiziksel stratejik ticaret:** gerçek yükleme, uzun/yerel rota, izin, güvenlik, teslimat ve Android kullanım. Test, commit.

**P4, gerçek AI döngüsü:** AI'nın yeni kaynak için doğal karar vermesi, kaynak üretmesi veya tedarik etmesi, özel üretimde harcaması. En az bir kontrollü baştan sona senaryo, commit.

**P5, kabul:** doğal kampanyalar, MP, performans, Save8, sürüm/paket kararı, rapor ve PR.

Her aşamada gerçek oyun kodu ve çalışan hedefli test olmalı. İlk aşamaların başarısı kanıtlanmadan dev kampanyalara başlama. Kullanım sınırına ulaşırsan kalan işi raporla ve commit'lenmiş aşamadan devam edilebilir şekilde bırak.

## 10. KONTROLLÜ ZORUNLU TESTLER

Test K1: Aynı seed ve galaksi ayarı aynı yatak konumları. Aynı Save8 tekrarında değişmez. Eski lüks miktar ve konumları yanlışlıkla değişmez.

K2: Keşfedilmemiş yatağın sahibi, türü ve miktarı oyuncu/misafir/AI'ya sızmaz.

K3: Yatak var, teknoloji yok: çıkarma reddi. Teknoloji var, yatak yok: yanlış konuma üretim tesisi reddi.

K4: Uygun tesiste 12 ay üretim: stok yalnız gerçek tick ile artar, bina bakım bedeli ve kaynak akışı kayıtlıdır.

K5: Özel gemi/bina teknolojisi yoksa reddedilir; varsa ama kaynak stoku yetersizse reddedilir. Stok varsa tek üretim bedeli ve doğru varyant çıkışı.

K6: Kaynak üreten uzak A, yalnız teknolojiye sahip ama deposu boş B. Gerçek anlaşma → yükleme → hareket → bir kez teslim → B'nin özel gemi/bina üretimi. Aynı Save8'den devamda çift kaynak yok.

K7: Savaş/ambargo/korsan/rota kaybı, aktarma ve geçiş izni iptali konvoyu geçerli kurallara göre engeller veya kayba uğratır; bedel ve stok defteri sağlam kalır.

K8: AI-AI (iki AI, iki farklı devlet) sıfır başlangıç stratejik stokla oynar. Kaynak yatağına sahip AI gerçekten çıkarma tesisi kurar, diğer AI gerçek ticaret yapar, konvoy varır, alıcı araştırdığı özel üretimi tamamlar. **Senaryo sonucunu başlangıçta stok enjekte ederek uydurma.**

K9: AI'nın imkânsız pahalı veya yasal rotasız tedariki reddetmesi, standart üretime dönmesi; açlık/enerji krizi yerine stratejik lükse sapmaması.

K10: Normal gemiler ve mevcut sekiz lüks bonusu eski çalışma kurallarıyla çalışır. Eski 5 temel ticaret kaynağı bozulmaz.

K11: İnsan, uzak misafir ve iki AI taraflı teklif/ret/onay; yanlış devletin emri, çift uygulama, kısmi onay, Save8 yeni oda negatifleri.

K12: Sıfır stratejik yataklı veya henüz keşfedilmemiş bir bölgede devlet yine normal ekonomisini ve güvenli gemi üretimini sürdürebilir.

## 11. DOĞAL KAMPANYA: EKONOMİK AMAÇ GERÇEK Mİ?

Yeni kaynakları eski p57 ekonomisinin ham kaynak toplamlarıyla tek başına kıyaslamak yeterli değil; dünya üretim dağılımı yeni özellik gereği değişebilir. Her iki kolda da **aynı yeni kaynak dağılımıyla** `stratejik sistem AI kapalı` / `AI açık` karşılaştırması, ayrıca mevcut p57 klasik ekonomi regresyonu çalıştır.

- 100 sistem / 9 AI, tohum 11, 99, 404, 120 ay; en az bir pilot koşuda 240 ay.
- 500 sistem / 16 AI, tohum 11, 23, 404, 120 ay; kontrollü bir uzak malzeme koridorunu daha uzun test et.
- Ekonomi dağılımı, bilim ilerlemesi, koloni, filo, araştırma, federasyon, savaş ve varlık/yok oluş dağılımına bak.
- Geçerli yatağı keşfeden AI, teknolojiyi açan AI, çalışan üretici, tedarikçi, sözleşme, fiziksel konvoy, gerçek teslimat, kayıp, özel gemi/bina kullanan AI sayısını ayrı ölç.
- Nadir kaynaklı üretimin diğer temel ekonomileri ve konvoy kayıplarını nasıl etkilediğini kontrol et.
- Kaç stratejik kaynak türünün gerçekten stratejik ticaret ihtiyacı doğurduğunu ölç; 100/500 dünyada sıfır kullanılıyorsa mekanik "hazır" deme.

Geniş galaksi için asıl **kabul göstergesi**: doğrudan kolonileşme veya hileli stok aktarımı olmadan, AI'nın uzak bir devletten fiziksel stratejik malzeme edinip bunu özel bir gemide veya binada kullanması. Bu doğal koşuda ortaya çıkmazsa kabul `KISMEN`, somut darboğaz ve güvenli sonraki adım raporlanır.

## 12. MULTIPLAYER, GİZLİLİK VE KAYIT

STARS multiplayer host otoritesi korunur. Misafir simülasyon yürütmez ve başka devletin özel stokunu, yatak koordinatını, araştırmasını veya üretim kuyruğunu göremez.

- Host + iki gerçek Chromium misafir ve gerçek UI üzerinden ticaret/üretim.
- AI'dan misafire kaynak teklifi, insan tarafından kabul/ret, tek ödeme.
- İki insan arasında özel konvoy, sahiplik, ara geçiş ve teslimat.
- Konvoy transit sırasında Save8 → relay yeniden başlatma → yeni oda → dönüş; ne çift ödeme ne ikinci teslim.
- İki rakip AI'nın aynı yatağı fethetmesi/sömürmesi ve stok sahibi değişimi.
- Eski p53 Save8 ve p57 Save8 + MP4 paket uyumluluğu, bilinmeyen yeni alanlarla geri dönüş reddi varsa açık sürüm stratejisi.
- Ayna beyaz listesi, teklif nesnesi doğrulaması, id/kaynak miktarı sınırları.
- Android boyutları: 800x360, 844x390, 901x411; klavyesiz kargo miktarı seçimi, eksik stok ve rota hataları.
- 100/9 uzun MP 8 dakika, 500/16 uzun MP 15 dakika; harita donması, filo, kargo ve kaynak tüketim devamlılığı.
- Fiziksel Android, uzak internet, LAN ve canlı Render yapılmadıysa `NOT RUN`.

## 13. PERFORMANS VE KABUL KAPISI

- Hedefli test, eski ticaret/teknoloji/Save8/MP negatif testleri ve tam Node.
- PR #86'da 258 paket, 6894 PASS / 47 FAIL tarihsel ham referans; 47'yi yeni FAIL olarak nitelendirme, paket bazlı farkları sun.
- 100/9 120. ay, 500/16 120. ve 180. ay ABBA + A/A; aynı Save8, deterministik kontrol/aday, her kolda gerçek çalışma zamanı.
- p95 CPU **doğrulanmış** >%5 gerileme kabul edilmez. A/A gürültüsünü gizleme.
- RNG ve Save8: değişiklik gerektirmeyen eski dünya senaryolarında sürüm uyumluluğu, aynı yeni dünyada tekrar eşitliği. Yeni özellik oyunu değiştirdiği için p57 ile her ay aynı RNG beklenmemeli; ilk ayrışma ve nedeni raporlanmalı.
- Mevcut konvoy performans optimizasyonu, 96 AI rota bütçesi, Save8/MP emir idempotansı korunur. Yeni ihtiyaçlar için genel ticaret budget artışı yapma.
- Geniş galaksi için sadece ihtiyaca göre seyrek stratejik üretim ve AI denetimi; her yarım günlük tick'te 500 yıldız x 16 AI aşırı tarama yapma.

## 14. YAYIN VE PR

Ürün adayı kaynak değişikliği gerçek testlerle kabul edilirse, kanonik sürüm kimliğini bir üst yayın olarak değerlendir. Son oynanabilir p57'dır; **p58'i otomatik varsayma**. PR #85/#86 bloklu çalışmaları arasından gerçekten dahil edilen parçaları ve oyun sürümü/protokol uyuşmasını kanıtla.

Önce yalnız test edilmiş ürün kodu için yeni sürüm / deterministik ZIP / SHA-256 / CRC32 / verify-release / BUILD_ID / PWA cache / relay-guest uyumluluğu üret. Kabul tamamlanmadan yeni ZIP'i oynanabilir ilan etme.

`main` merge yok, canlı Render deploy yok. Taslak PR aç; oyuncunun sonra deneyebileceği dalı açık söyle.

## 15. RAPORLAMA VE BİTİŞ KARARI

Dosyalar:
- `reports/codex/CODEX-STRATEJIK-KAYNAK-PILOT0-SONUC.md`
- `reports/codex/CODEX-STRATEJIK-KAYNAK-PILOT0-DEVIR.md`
- `reports/codex/evidence/stratejik-kaynak-pilot0/`

`CODEX-SON-RAPOR.md` oyun kodu dalında güncellensin.

Özet zorunlu:
1. İki stratejik kaynak nerede, nasıl ve hangi kurala göre üretiliyor?
2. Mevcut lüks mallardan tam farkları ne?
3. Hangi çıkarma ve uygulama teknolojileri / tesisleri / özel gemi-bina yapıldı?
4. Kim hangi stoktan hangi kaynağı kaç birim ödedi?
5. Araştırma açılınca ama maden bulunmayınca hangi alternatifler var?
6. Uzak kaynak için gerçekten kaç sıçramalık izinli rota kullanıldı ve lojistik maliyet ne oldu?
7. AI kendi keşfinden başlayarak üretim/ithalat/özel inşa zincirini başardı mı?
8. Normal konvoylar, eski ticaret, lüks mallar ve temel gemiler bozuldu mu?
9. Stratejik kaynak galakside belirli bir güç tekelini veya aşırı askerî avantajı yarattı mı?
10. Save8, MP host+2 misafir, gizlilik, Node, Android boyutları, CPU p95 ölçümü ve paket ne durumda?
11. Gerçek Android / Render / uzak internet NOT RUN olanlar hangileri?
12. Son HEAD, dal, PR, sürüm, varsa paket hash değerleri?
13. `TAMAM`, `KISMEN` veya `YAYIN BLOKE` sonucu ve geriye kalan somut engel?

**Sert teslimat kıstası:** İki nadir maddenin varlığı bir oyun sistemi değildir. Biri gerçek kaynak arama/çıkarma, biri gerçek fiziksel ticaret, araştırma ve özel ekipman üretimi olarak **insan ve AI için** uçtan uca çalışmalı. Bunu yapamıyorsan kalan işi açıkça işaretle; çalışmamış sistemi teslim edilmiş gösterme.

Şimdi `AGENTS.md` ve mevcut ekonomik kaynak yollarını oku, ilgili oyuna özel yeni geliştirme dalını aç, küçük bir dikey dilim uygulayıp hedefli testleri çalıştır. **STARS kitabına veya başka GitHub deposuna kesinlikle dokunma.**
