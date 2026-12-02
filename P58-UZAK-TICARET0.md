# STARS — P58-UZAK-TİCARET.0
## Stratejik kaynak pilotunu yayın kabulüne taşı; uzun menzilli AI ticaretini kanıta dayalı ayrı ürün adayı olarak doğrula

**Hedef yürütücü:** Claude Code, yüksek düşünme.  
**Çalışma türü:** Gerçek kod, kabul testi, kampanya, MP, Save8/RNG, performans, ZIP ve taslak PR.  
**Dil:** Türkçe çalışma raporu, kararlar ve commit başlıkları.

### KESİN KAPSAM

**SADECE** GitHub `sarsiss12-dot/Star` deposundaki tarayıcı/PWA 4X **STARS uzay strateji oyunu**. **STARS kitabına**, roman, hikâye, kurgu/yazı dosyalarına, Dun & Dun’a ve başka hiçbir GitHub deposuna/projeye dokunma. Başka depoları okuma, klonlama, düzenleme, commit/PR açma. Bu repoda bile kitap/lore/roman içeriğini değiştirme.

`main` merge, force-push, rebase, canlı Render deploy, fiziksel cihaz yayınlama ve diğer PR'ları birleştirme YOK. Bunlar kullanıcıdan ayrıca izin gerektirir. Görev belgesinin bulunduğu dalda ürün kodu geliştirme. Yalnız STARS oyun kodu, STARS testleri ve oyun geliştirme raporları değişebilir.

## 1. DOĞRULANACAK BAŞLANGIÇ

Depo: `sarsiss12-dot/Star`.

Görev belgesi: `P58-UZAK-TICARET0.md`.
Görev dalı: `claude/stars-p58-uzak-ticaret0-gorev`.

Son doğrulanmış AI ticaret çalışması: PR #88, `claude/stars-stratejik-talep1`,
HEAD `f00c784ee99342bd328a35957aa9736df0f2a072`, **taslak, main'e merge edilmedi**.
Üzerindeki pilot: PR #87, `codex/stars-stratejik-kaynak-pilot0`,
HEAD `4631475d0f0a4883e713e0755e7ffb0b22877900`, **taslak**.

Kanonik önceki oynanabilir kaynak p57: `320bb9c853f058384922a8b97a9fbc3ce6959c27`.
Oyun kimliği şimdilik `96h10p57 / MP.8.9b56`. Save8 v8, MP paket 4, protokol 1.
**p58 henüz yok; yeni sürümün kabul edildiğini varsayma.**

İlk olarak son HEAD'leri, commit grafiğini ve hangi düzeltmelerin gerçekten birbirinin üzerine dahil edildiğini doğrula. Dal ilerlediyse yeni commitleri değerlendir. Görev dalı en son PR #88 HEAD'den açılmıştır. Yeni çalışma dalı:
`claude/stars-p58-uzak-ticaret0`.
Görev dalından aç; görev MD dosyasını koru; ayrı taslak PR aç. Önceki #85/#86 ekonomik deneylerini yanlışlıkla tümüyle kabul etme. PR #88'in kendi tabanında tutulan eski güvenlik düzeltmeleri korunmalı.

Önce `AGENTS.md`, `GPT-DEVIR.md`, `CLAUDE.md`, `CODEX-SON-RAPOR.md`, `AI-RED-KARARLARI.md` varsa oku. Ayrıca:
- `reports/codex/CODEX-STRATEJIK-KAYNAK-PILOT0-SONUC.md`
- `reports/codex/CODEX-STRATEJIK-KAYNAK-PILOT0-DEVIR.md`
- `reports/codex/STRATEJIK-TALEP1-SONUC.md`
- `reports/codex/STRATEJIK-TALEP1-DEVIR.md`
- `reports/codex/CODEX-TICARET-KORIDOR1-SONUC.md`
- `reports/codex/CODEX-TICARET-TEMAS0-SONUC.md`
- `reports/codex/CODEX-P56-KABUL0-SONUC.md`
- eski ticaret ve MP negatif testleri.

## 2. ÜRÜNDE ŞU AN NE GERÇEKTEN ÇALIŞIYOR?

PR #87 ile iki gerçek fiziksel hammadde:
- Nulllit; çıkarma teknolojisi, Nulllit Ocağı, stok; 4 Nulllit tüketen Hiperkalkan Zırhlısı.
- Aether Gazı; gaz devi/anormal yatak, araştırma, ayırıcı, stok; 3 gaz tüketen Aether Reaktörü.
- Tohumla deterministik az sayıdaki yatak; eski sekiz lüks mal ayrı kalıyor.
- Normal konvoylar için 3 sıçramalı liman ayağı, araştırılmış `t_lojistik` + ikmal ile stratejik uzak yük. Fiziksel stoktan çıkış ve makbuzla tek teslim; geçiş ve tehlike kuralları.

PR #88 ile:
- AI `aiStrategicPrerequisite` ve `aiStrategicRefocus` ile gerekçeli stratejik teknoloji zinciri planlıyor; klasik araştırma ilerlemesi bankalanıyor.
- Satıcı `Commerce.aiStrategicAnnounce` ile yalnız meşru ortaklara fazlasını ilan ediyor, gizli stok/maden bilgisi sızmıyor.
- Stratejik alımın `freightPlan({near:2})` önizlemesi liman çiftini daraltıyor; bağlayıcı `dealQuote/executeDeal` tüm gerçek hak ve rota koşullarını denetliyor.
- Mineral stok kapısı `res.min + 6 × max(0,inc.min) >= 320` ufkuyla değerlendiriliyor.
- 500 sistem / 16 AI / 240 ay, tohum **23 ve 404**: PR #87 kontrolü sıfır stratejik sözleşme; PR #88 adayı **6 sözleşme, 6 yükleme, 5 fiziksel Nulllit teslimi, 4 teslim sonrası Hiperkalkan üretimi**. Altıncı konvoy 240. ayda yolda.
- Ancak bu 5 gerçek doğal teslimat **yalnızca 1–3 sıçramada**; uzak AI stratejik ticaret ve doğal Aether alımı henüz kanıtlı değil.
- Ticaret doğal olarak ancak yaklaşık 200. aydan sonra. 120 aylık bazı galaksilerde AI stratejik üretici yok.
- 500/404'te 240. ay toplam gemi sayısı plasebo alt bandının %5,6 altında ve savaş çifti +1; nedensellik ve sistematik zarar belirsiz.
- PR #88 testleri: hedefli 14/0; Save8/RNG eşdeğerliği 6/0; MP yerel Chromium 32/0; Node v22 260 paket, 6914 PASS, 49 FAIL, 11 NOT RUN (3 iddia Node22'de P0'da da bozuk); p95 ABBA en kötü +%3,80; 12 eşzamanlı stratejik konvoyun tamamı teslim (gerekli yakıt sağlandığında).
- Fiziksel Android, LAN, gerçek uzak internet, canlı Render NOT RUN.

## 3. İKİ BAĞIMSIZ KABUL KAPISI: KARIŞTIRMA

**KAPI A: p58 için kanonik, güvenli STARS ürün kabulü.**

p57 oynanabilir taban + PR #87 pilotundaki gerçekten kabul edilebilen kaynak/lojistik/özel üretim + PR #88'de doğal faydası doğrulanmış AI iyileştirmeleri. Mevcut oyuna güvenli biçimde entegre et. Test ve dağıtım paketinin kabulü bu kapı.

**KAPI B: UZAK-AI aday deneyi.**

20–30+ sıçrama uzaktaki stratejik malzeme için AI'nın kendi keşfi / meşru bildirim / teknolojik ihtiyaç / lojistik araştırma / ikmal yatırımı / onaylı rota / konvoy / teslim / özel üretim zinciri. Bu kapı A'dan bağımsız değerlendirilir.

**ÖNEMLİ YAYIN DİSİPLİNİ:** KAPI A'yı geçiren ürün adayı mevcutken KAPI B'deki riskli araştırma veya başarısız kod denemeleri yüzünden güvenli p58'i aylarca bloke etme. Kod dallanması veya tek dal içinde kanıtlı ve bağımsız commit ayrımıyla KAPI A sürüm adayını temiz tut. KAPI B kanıtlanmadıysa KAPI A ürününü ayrı temiz commit/ref üzerinde p58 adayı olarak sun; uzak AI'ı açık sonraki faz diye raporla. KAPI B başarıya ulaşır ve tüm regresyonları geçerse birlikte kabul düşünülebilir.

KAPI A için dahi test kapıları geçmezse sürüm p57 olarak kalsın. KAPI A'nın kabul koşulları ve KAPI B'nin sonuçları birbirine yanlış atfedilemez.

## 4. AŞAMA A0: YAYIN TABANI VE TEKRAR ÜRETİLEBİLİR KANIT

- PR #87/88 gerçek commit geçmişi ve geliştirme tabanını saptayıp tablo yap.
- 19 dosyalık kanonik çalışma zamanı manifestini ve ZIP/verify-release kurallarını kontrol et.
- `main` üzerinde çalışma yapma, açık PR'ları merge etme. Gerekiyorsa kabul edilen değişiklikleri ayrı geliştirme dalında temiz ref/commit'e ayır.
- p57 ile eski Save8 uyum ve p58 yeni dosya kaydetme stratejisi; PWA servis çalışanı önbelleği, BUILD_ID, relay/misafir paket kimliği, Android geri dönüş sürümü.
- PR #87+88'de doğrulanmış Nulllit/Aether kaynaklarının, teknoloji düğümlerinin, özel üretimin, oyuncu arayüzünün ve multiplayer misafirin gerçekten tek ürün paketine girdiğini doğrula.
- Sahte sürüm numarası yükseltme veya eski ZIP'i yeniden etiketleme yok.

Önce kısa hedefli ürün smoke test; sonra stratejik AI alım ve yoğun konvoy. Aşama A0 kanıtıyla sonraki değişikliğe geç.

## 5. KAPI A: ÜRÜN KABULÜ, EKONOMİ VE DENGE

Gerçek p57 eski oyun dünyaları ve yeni stratejik dünyalar için:
- Eski enerji, mineral, yiyecek, alaşım, tüketim malı akışı, sekiz lüks bonusu, bilim ve gemi üretimi aynı koşullarda sağlıklı kalmalı.
- Yeni yatak ve kaynak keşfi meşru; gizli stok, taranmamış yatak ve üçüncü el sensör bilgisi sızmamalı.
- Oyuncu Nulllit ve Aether çıkarmayı, miktarlı stoğu, doğru teknolojiyle özel bina/gemi siparişini, yetersiz stok retlerini görüyor ve kullanıyor.
- Standart gemi/bina üretimi nadir kaynak yokken de çalışıyor.
- AI kaynak üretme, ilan, satın alma, konvoy ve tüketimi PR #88'in doğal sonuçlarıyla tekrar üretilebilir; yeni sürüm paketinde fark olmamalı.
- Savaş, ambargo, korsanlık, transit, ele geçirme, mülkiyet değişimi, kuyruk iptali, ödeme rollback ve Save8 yükleme sonrası çift teslim yok.
- Filo kıtlığı, normal yaşam ekonomisi, korsan, krizin kötüleşmesi ve kolonileşme değişimlerini izle.

**Özellikle 500/404 askerî sapmasını doğrula:**
- Aynı başlangıç Save8 ve eşlenmiş aylar, PR #87 kontrolü ve PR #88 adayı, 4+ plasebo zamanlı RNG koşusu.
- 180 / 210 / 240 ay koloniler, gemiler, savaş çiftleri, teknoloji, temel stok, araştırma ve kriz karşılaştırması.
- Mümkünse ek 500 sistem tohumları (ör. 11, 42, 123) ile tek tohumluk sinyalin sistematik olup olmadığını ölç.
- Oyuncu devleti pasif çökünce 100/11'de 186–190. ayda kampanya bittiğini yanlışlıkla yapay AI faydası sayma.
- Sistematik ciddi askerî/ekonomik zarar varsa kök nedeni bul ve **minimal düzelt**, kabul edilmediyse p58'i bloke et. Başarı için savaşı yapay olarak azaltma.

## 6. KAPI B: UZAK STRATEJİK TİCARETİN DAR KÖK NEDENİ

Mevcut `commerce.js`:
- `aiStrategicTrade`: alıcının uygulama teknolojisi ve Etki, tedarikçi tanıma, ortak 96 rota bütçesi, `freightPlan({proposal:true,near:2})`, `aiValue`, ETA sınırı.
- Mevcut lojistik için iki tarafta da `t_lojistik` gerektiği doğrulansın; `t_lojistik` araştırma dalı `top`, 5.930 araştırma bedeli. PR #88 `aiStrategicPrerequisite` bu dalı atlıyor.
- Kaynak yatağı, gerçek stok, bilinen liman, tranzit izinleri, ikmal istasyonları, 150 günlük AI süre eşiği ve gerçek yakıt/hareket masrafı.
- Yakın 2×2 liman araması yalnız en kısa geometrik yaklaşımdır. Uzak meşru koridor başka limanlardan geçiyorsa yanlış negatif oluşturabilir. `near=0` ile aylık 96 bütçe aşılır. Sınırsız tarama yasak.
- 150,0 gün eşiğinde kayan nokta 150,000...03 kaynaklı ret var; hem tahmini hem gerçek varışın ölçümünü ayrıştır.

**İlk iş:** doğal 500/23 ve 500/404 210/240. ay Save8'lerinden ve en az bir 500/11 başka vaka üzerinden **ilk gerçek uzak satın alma fırsatını** sınıflandır:
1. Kaynak/tedarikçi hiç meşru bilinmiyor.
2. Teknoloji veya gerçek ekonomik ihtiyaç yok.
3. Uygun satıcı stokta yok / kendi ihtiyacını koruyor.
4. Alıcı veya satıcı `t_lojistik` bilmiyor.
5. İkmal altyapısı ve onaylı transit hattı yok.
6. Lojistik menzil / ETA / kapasite / enerji bedeli kabul edilemez.
7. Geçerli yasal rota var ama `near=2` yaklaşımı kaçırıyor.
8. Rota bütçesi veya potansiyel yarar fırsatı kapatıyor.

Ayrı ayrı **gerçek devlet çifti ve ilk gün** bildir; tekrar eden çift-ayları ayrı devlet çifti diye sayma. Yasal olarak fiziksel rota olmayan 28–31 sıçramalık boşluğu kod kusuru olarak gösterme.

## 7. GERÇEK UZAK AI LOJİSTİĞİ İÇİN KÜÇÜK STRATEJİ

Kanıtlanmış ihtiyaç varsa yalnız aşağıdaki küçük, sıralı adayları uygula:

**L1: Araştırma planı.** Gerçek olarak bilinen, erişilebilir ve ekonomik faydalı stratejik tedarikçi nedeniyle `top` dalında `t_lojistik` önkoşul planı yapılması. Aynı teknoloji üretici için de anlamlı olabilir. Araştırma gelirine göre zaman ufku, ekonomi krizi, doktrin ve alternatif normal teknoloji maliyeti değerlendirilsin. Sırf uzak bir depo var diye tüm AI'lara `t_lojistik` verip oyunu homojenleştirme.

**L2: İkmal ve ara liman.** Mevcut Ticaret İstasyonu / liman ve araştırılmış ikmal mekaniğini kullan. AI, kendi gerçek inşaat gemisi ve kaynak rezervinden istasyon kurmayı ancak açık ticaret kârı, gerçek yol hakkı, coğrafi fayda, işletme maliyeti ve güvenlik için haklıysa seçsin. Yabancı uzayda inşaat izni uydurma. Eski konvoy 3-sıçrama kuralını değiştirme; tüm galaksiye ücretsiz ikmal vermek YASAK.

**L3: Sınırlı liman seçenekleri.** `near=2` uygun rota bulamadığında, bütçeye ve gerçek coğrafya/izin bilgisine göre **2→3/4 veya mevcut geçerli limanlardan deterministik kademeli aday** dene. Yaklaşık 30/96 rota sınırını aşmadan izinli kapıları gerçek `Commerce.route` ile ölç. Geçersiz uzaktan ticaret için oyun motorunu atlayan kısa yol yok. Önizleme ve bağlayıcı uygulama aynı hukuki/ekonomik sonuca ulaşmalı.

**L4: Uzak ETA ekonomisi.** Artık zırhlı, reaktör, bilim ve gerçek talep ufkunda taşınan Nulllit/Aether'in değeri ve ilk varış zamanı hesaplanmalı. `eta=150` kayan nokta hatası için epsilon / tam sayı gün bazlı değerlendirme ancak senaryo ve eski davranış negatif testiyle yapılabilir. 150 gün sınırını refleks büyütme; çok uzak ticaret için neden hâlâ ekonomik olduğunu, riski ve kaynak rezervini kanıtla. İlk gemi gelmeden stok veya özel üretim sayma.

**L5: Aether dahil ürün kullanımı.** AI kaynak alıp kendi reaktörünü/özel gemisini üretmeli. İhtiyaç yoksa malzeme satın alıp boş depoda biriktirme; filo kapasitesi doluysa planlı kullanım ertelenir. Yapay stok enjeksiyonu, doğaüstü keşif ve bedelsiz transfer kabul edilmez.

Uzak ticaret için gerekliyse birden çok küçük commit yap, fakat **L1–L5'i sırf listelendi diye uygulama**. Önce gerçek engeli ve etkisini kanıtla.

## 8. UZAK TİCARETİN KABUL TESTİ: GERÇEK ve KONTROLLÜ AYRI

**B-K1 kontrollü:** 500 sistem, 16 AI, bilinen ama 20–30+ sıçrama uzakta satıcıda Nulllit, alıcıda yatak yok, yalnız geçerli yasal bilgi. 0 başlangıç stratejik stok. AI kendi kararlarıyla (gereken araştırmaları, gemi/tesis altyapısını ve maliyetleri gerçek yollarla ödeyerek) lojistik kurar, sözleşme imzalar, konvoy hareket eder, varışta tek makbuz verir ve özel tasarım üretir. Kontrol fikstürü için gezegen/koloni koşulları kurulabilir; araştırmayı, izni veya stoğu mucizevi biçimde bitmiş gösterme. Önkoşulları gerçekten baştan başlatmayı pratik bulmuyorsan tesis kurulumunun başladığı gerçek Save8'den devam et ve sınırı açık yaz.

**B-K2 doğal:** 500/16 tohum 23, 404 ve mümkünse 11, 120 / 180 / 240 ve gerçek ihtiyaç varsa 300 ay. Değiştirilmemiş doğal başlangıç/Save8. İlk **10+ sıçrama** AI-AI stratejik teslim, kaynak ithalatının üretimde tüketimi ve gerçek ekonomik kazanç için kanıt iste. 20–30+ sıçrama uzun hedef; doğal dünyada yoksa ortada yasal fırsat bulunmadığını ilk ret kodlarıyla göster. 1–3 sıçramalık eski Nulllit teslimatlarını uzak hedef diye raporlama.

**B-K3 stok ve politika:** Yüklenince satıcının stoğu bir kez eksilir; teslimden önce alıcıya geçmez. Ambargo, savaş, korsan, liman/ara ikmal el değişimi, transit izin kaybı, enerji yetersizliği, doğrudan rota olmayan evren ve yoldaki konvoyla Save8. Kapanan izin, eski kargo ve yeni sözleşme kararları aynı gerçek kuralları kullanır.

**B-K4 negatif ekonomi:** Satın alma sonrası temel enerji/mineral krizi, aşırı Etki harcaması, ekonomik getirisi olmayan uzak sefer reddedilir. Hiçbir AI tüm filoları Nulllit peşinde harcamaz, bilim gemilerini gereksiz ölüme yollamaz.

İthalatın gerçekten başka türlü bulunamayan bir teknolojik yeteneğe hizmet ettiğini ölç. Savaş/koloni/federasyon AI ve klasik ticaret kalitesini bozan uzak davranışı kabul etme.

## 9. KAYIT, GÖRÜNÜRLÜK, MP KABULÜ

- Host tek gerçek simülasyon otoritesi; misafir gerçek insan rızası olmadan hiçbir ticaret veya transit izni vermez. İnsan var olmadığı için otomatik kabul yok.
- İki uzak gerçek Chromium misafiri + host ile üretim relay + TLS; sensör sınırları, savaş, filo harita akışı, rota, ilk teklif, ret/kabul, kargo, stratejik teknoloji/bina/gemi, tek ödeme, kopma/yeni oda.
- 100 sistem / 9 AI en az 8 dakika; 500 / 16 AI en az 15 dakika; misafir haritası 20 saniyeden fazla açıklamasız durmamalı.
- Stratejik yatağı hiç keşfetmemiş misafir stok, üretim, özel araştırma hedefi ve gizli güzergâhı öğrenmez; `aiTalk` aynaya sızmaz. Sensör üçüncü el yayılmaz.
- Eski p53 ve p57 Save8 / MP4, yeni p58 bekleyen konvoy Save8; yükleme → kaydet → relay yeniden başlat → yeni oda → kendi devletiyle bağlan → tek teslim.
- Kullanıcı manuel test yapamayacak. Fiziksel Android, gerçek internet, LAN ve canlı Render otomatik yapılmamışsa **NOT RUN**.

Yatay ekran 800×360, 844×390, 901×411; gerçek dokunmatik Chrome üzerinden klavyesiz miktar, araştırma, özel kargo, özel bina/gemi UI testleri. Eski pilotta geçtiler; yeni paket üzerinde yeniden dene.

## 10. NODE, RNG, PERFORMANS VE DENGE

- Tam Node referansı PR #88: 260 paket, 6914 PASS, 49 FAIL, 11 NOT RUN (kontrol ortamında Node22/24 farkları kayıtlı); gerçek yeni FAIL'i paket bazında ayır.
- Hedefli eski pilot 9/0, STRATEJİK-TALEP.1 14/0, eşdeğerlik 6/0; yükleme/ret/tek makbuz, bilim ve ekonomik pozitif/negatif testler.
- `AGENTS.md` uyarınca Save8 v8, RNG tüketim sırası ve eski dünya bayt eşdeğerliği: yeni mekanik tetiklenmeyen senaryoda aynı Save8/RNG. Yeni davranışta ilk ayrışma nedenini göster; aynı adayın tekrarında Save8/RNG birebir.
- Kontrol kökü ile aynı ilk Save8'ten ayrı aday; üç/dört plasebo, 100/9 ve 500/16, 120/180/240/300 ay. Kendi araştırmasının ekonomik maliyeti raporlanmalı.
- ABBA ve A/A, ısınma + tekrarlı ölçüm. 100/9 ay120, 500/16 ay120/180, aktif stratejik ay210/240 ve yoğun 12+ konvoy. p95 CPU doğrulanmış >%5 gerileme reddedilir; A/A gürültüsünü gizleme. Performans testlerini ağır kampanyalarla aynı anda koşma.
- Yanlış PASS üretmek için timeout veya beklentileri gevşetme, tarihsel FAIL'i saklama, testsiz p58 onaylama.

## 11. AŞAMALI ÜRETİM VE GİTHUB DİSİPLİNİ

**A0:** PR #87+#88 dahil olan oyun kodu, kaynak sırası ve kanonik oyun sürümü kontrolü. Seçilen taban ve sınırları commit/rapor.

**A1:** p58 ürün adayı için bütün özellikleri ve hedefli testleri doğrula; bug varsa en dar düzeltmeyi uygula. Save8/MP, eski kayıt, UI, ekonomik kalite, performans. Kontrol ve plasebo kanıtı.

**A2:** **KAPI A temiz kabul ref'ini** ortaya koy. KAPI A geçerse ürün için kanonik sürüm ve deterministik yayın paketi hazırlanabilir. `p58` adı ancak doğrulandığında kullanılır; p57 ürün manifesti ve PWA önbelleği yanlış sürüm olarak yayımlanmaz. A2 commit'i, B deneylerinden bağımsız sakla.

**B1:** Gerçek 500 sistemi vakada uzak fırsat/ilk engel teşhisi. Otomatik sınırsız araştırma yok; 3 somut fırsat dışında genel motoru tarama.

**B2:** Kanıtlı en küçük lojistik araştırma, ikmal ve sınırlı rota adayı; hedefli 20–30 sıçrama kontrol testleri ve olumsuz senaryo. Ayrı commit.

**B3:** Doğal 10+ sıçrama kabulü veya hiçbir yasal fırsat yoksa dürüstçe KISMEN; A2 ref bozulmaz.

**C:** Tam Node, multiplayer, Save8, ABBA ve stres; son ürünü raporla; gelişim dalından taslak PR oluştur. İzin olmadan main merge yok.

Oyun kaynak commit'lerini ve kanıtları aşamalara göre commit'le. Kullanım sınırı gelirse sorulmamış teyit bekleme: son tamamlanmış, kanıtlı A/B aşamasından devam edilebilecek devir dosyası hazırla. **Yalnız raporla bitirip p58 kabulü için gerekli gerçek testleri atlama.**

## 12. p58 PAKETİ YALNIZ KAPI A GEÇERSE

- Oyunun gerçek kanonik sürüm artışı: BUILD_ID, sürüm etiketleri, uygun multiplayer build uyumu, PWA service-worker cache, manifest, kaynak dosya dizileri.
- Deterministik ZIP, SHA-256, CRC32, dosya manifesti, `tools/verify-release.py` ve varsa karşıt paket kontrolü.
- Paket içinde çalışır Nulllit, Aether, üretim, özel bina/gemi ve PR #88 doğal AI alım düzeltmeleri.
- p57 eski kayıt açılması; yeni stratejik kaydın eski p57 istemcisinde **sessiz bozulmadan reddedilmesi**, yeniden kayıtla kaynak çoğaltılmaması.
- Yeni yayın paketi var ama canlı Render'a dağıtım yok; p58 **yayın adayı** ve hangi dalda denenebileceği açık yazılmalı.
- KAPI A geçmezse p58 ZIP ve sürüm YOK; kanıtsız başarı iddiası yapma.

## 13. GEREKLİ DOSYALAR VE NİHAİ RAPOR

Sonuç: `reports/codex/P58-UZAK-TICARET0-SONUC.md`  
Devir: `reports/codex/P58-UZAK-TICARET0-DEVIR.md`  
Ham kanıt: `reports/codex/evidence/p58-uzak-ticaret0/`  
`CODEX-SON-RAPOR.md` bağlantısı güncellensin. Claude adına istenirse tek bir çapraz bağlantı içeren `reports/claude/` notu olabilir; iki ayrı ve çelişen sonuç raporu yapma.

Raporda net cevaplar:
1. PR #87 ve #88 hangi commitlerle p58 kabul tabanına girdi; dışarıda bırakılan riskli deney var mı?
2. KAPI A hangi testlerle geçti veya neden bloke; oynanabilir ZIP varsa tam SHA-256, CRC32, HEAD, BUILD_ID ve MP kimliği?
3. Nulllit/Aether, gerçek üretim, stok, tek kargo ve özel ürün hangi sürümde çalışıyor?
4. 500/23 ve 500/404 doğaldaki 6 sözleşme/5 teslim/4 gemi korunuyor mu?
5. 500/404 askerî sapma ek tohumlarda sistematik mi, p58'e geçişi riske atıyor mu?
6. Hangi uzak stratejik fırsat meşru; ilk engel araştırma, izin, ikmal, bilinirlik, rota, ETA, ekonomi veya bütçeden hangisi?
7. AI `t_lojistik` araştırmasını gerçek değer beklentisiyle planlıyor mu? Liman/ikmal bedelini ödüyor mu? Geçerli yasal uzak rota hangi gezegenlerden geçiyor?
8. Kontrollü ve doğal 10+/20–30 sıçrama AI ticareti, gerçek teslim ve tüketim kaç adet?
9. Uzak Nulllit ve Aether için ekonomik fayda, korsan/ambargo/enerji/Etki riski, klasik ticaret ve federasyon dengesi?
10. Node PASS/FAIL/NOT RUN, MP 3 insan, eski Save8, mobil Chrome, CPU p95/A/A, yoğun konvoy doğrulaması?
11. Fiziksel Android/LAN/uzak internet/Render NOT RUN olanlar?
12. Kararları ayrı yaz: **KAPI A p58: TAMAM / KISMEN / BLOKE** ve **KAPI B uzak AI: TAMAM / KISMEN / BLOKE**. PR URL, çalışma HEAD'i, A2 temiz ref, varsa paket hash'leri.

### KAPANIŞ

**Başarılı sayılmak için:** Oyuncu tarafından kullanılabilecek güvenilir p58 yayın adayını kabul edilmemiş AI lojistik deneylerinden bağımsız ortaya koy; aynı zamanda galaksinin uzak ucundaki Nulllit/Aether'e neden AI konvoy göndereceğinin gerçek keşif/teknoloji/ekonomik hesabını test et. İmkânsız ve bedelsiz yol yapma. Kitaba ve başka depolara dokunma.
