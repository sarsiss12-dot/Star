# Kültür ekonomisi, süreler ve bildirimler

## Kaynak modeli

**KESİNLEŞMİŞ.** Kültür üst çubukta ayrı bir kaynaktır. Aylık gelir ve gerçek faaliyetlerin katkısı vardır. Kültür satın alma anında kesilir. Etki, Bilim ve fiziksel mal stokları kendi rollerini sürdürür. İnsan ve AI aynı kaynak ve hız kurallarını kullanır.

**ÖNERİ.** Başlangıç 0 K. Tam sayı stok ve tüketim defteri, depo tavanı veya çürüme yok. Kültür ticarete, haraç ve hediye maddelerine, borsaya, konvoya ve tek ürün doktrini havuzuna girmez. Devlet elenince stok devredilmez. Başkent başlangıçta diğer koşulları sağlıyorsa sayılır. Diğer koloniler en az 12 ay egemenlik altında, nüfus ≥3 ve istikrar ≥40 olmalı. Olgun kolonisi yoksa düzenli gelir 0. Olgun koloni sayısı `C`, bunların toplam nüfusu `P`.

> Aylık K = 4 + min(4, ⌊1,4√C⌋) + min(4, ⌊√P/2⌋).

| Olgun koloni / nüfus | Olay hariç K/ay | 40 K ilk yolu almak |
|---|---:|---:|
| 1 / 8 | 6 | 7 ay |
| 4 / 32 | 8 | 5 ay |
| 12 / 120 | 12 | 4 ay |
| Olgun koloni yok | 0 | Bir koloni uygun olana veya K ödülü alınana kadar |

**ÖNERİ.** Tek seferlik ödüller ay sonunda yazılır. Ayda en çok 8 K olay ödülü ve sınıf başına en çok bir ödeme. Tavan nedeniyle ödenmeyen olaylar devretmez ve aynı olay yeniden aday olmaz. Gerçek terminal olayları kronolojik, eşit günlerde sabit tür ve kimlik sırasıyla değerlendirilir. Kültürel projelerin kendisi ödül kaynağı olamaz. Ödül yalnız host'un doğrulanmış sonucunu okur.

| Faaliyet | K | Gerçek koşul ve tekrar koruması |
|---|---:|---|
| Medeniyet büyümesi | 8 | İlk 2/5/10 olgun koloni eşiği. Tarihsel tepe kaydı kaybet ve geri al döngüsünü kapatır. |
| Yeni teknoloji | 4 | Her araştırma alanında ilk II, III, IV normal teknoloji kademesi. Tekrarlanabilir, çalınmış veya ikinci kez alınmış teknoloji hariç. |
| Keşif ve anomali | 4 | Özgün zincirin son kararı ve özgün keşif hedefi kategorisi başına ilk. Tarama emri ve paylaşılan vizyon kapsam dışı. |
| Gezegen inşaatı | 3 | Olgun kolonide kalıcı bina ailesinin ilk tamamlanması. İptal, yık-yap ve fetihte devralınan yapı hariç. |
| Uzay projesi | 6 | İnşaat Gemisi'nin ilk ağ, savunma veya mega proje sınıfı. Ödenmiş terminal iş ve proje ailesi birlikte doğrulanır. |
| Ticaret | 4 | Yeni gerçek ortakla üç ayrı teslim, iki farklı 30 günlük dönemde en az 60 toplam mal ve her tarafın gerçek bedeli. Ortak çifti bir kez. Karşılıksız hediye veya kaynak gidip gelmesi ödül getirmez. |
| Diplomasi | 6 | İlk gerçek arabuluculuk barışı 90 gün sürer veya ilk federasyon 180 gün yaşar. Kur-çık veya aynı barış için tekrar yok. |
| Askerî başarı | 6 | Gerçek cephede ilk savunma veya savaş hedefi başarısı. Cephe ve hayat boyu kategori kilidi. Aynı koloninin sırayla işgali hariç. |

**TEKNİK RİSK.** Sonlu katalog kimlikleri ve devlet ömrü boyunca anahtar saklama gerekir. Ticaret ortağı elense bile hak kullanımı unutulmaz. Durum tavanı dolunca eski anahtarı silip tekrar gelir açmak yerine o sınıfta yeni ödül kapanır. İnsan/AI kontrolü değişse de aynı defter korunur. Çıkar ilişkileri değiştiğinde birlik kurup bozma, karşılıklı sahte hacim, fetih ve iptal test edilir.

## Fiyat, hayat döngüsü ve zaman

**KESİNLEŞMİŞ.** Satın alınan yol/uzmanlık aynı işlemde rezerve edilir. Etki süre sonunda açılır. Takvim oyun zamanına bağlı. Yetersiz kaynak veya eksik koşul satın almayı engeller.

| **ÖNERİ** kademe | K | Ay | Koşul |
|---|---:|---:|---|
| Ana yol | 40 | 6 | İlk veya ikinci yol aynı fiyat. |
| Ortak gelişme | 60 | 3 | Yol etkin. |
| Uzmanlaşma | 90 | 6 | Ortak gelişme etkin. |
| Kardeş küçük gelişme | 75 | 3 | İlk zorunlu dal düğümü. |
| Kardeş büyük gelişme | 105 | 6 | İkinci zorunlu dal düğümü. |
| İsteğe bağlı kardeş | 65 | 3 | Zirve ön koşulu değildir. |
| Yol zirvesi | 300 | 18 | İki zorunlu kardeş etkin. |
| Çift sentezi | 360 | 24 | İki zirve etkin ve iki slot boş. |

Tek yolun zorunlu hattı 670 K ve 42 benimseme ayı. Çift ve sentez 1.700 K, iki isteğe bağlı kardeşle 1.830 K. 6/8/12 K sabit gelirli, sıfır olaylı çiftin bütçe alt sınırı 284/213/142 ay, son ödeme sonrası en az 24 ay daha gerekir. Yetim slotlar, satın alma sırası ve gelir şokları gerçek bitişi geciktirebilir. 12 K civarında ve gerçek kilometre taşlarıyla 240 aylık oyunda sentez mümkün. Küçük devlet ilk zirveyi öne alabilir. Sayılar tasarım hesabıdır.

**ÖNERİ.** Ortak host/SP satın alma kapısı `nodeId, revision, K, duration, blockers` alıntısı verir. Kabulde aktör, katalog/sürüm, cüzdan, tamamlanmış ön koşul, yol/alt dal kilidi ve slotlar yeniden doğrulanır. Atomik kesinti, rezervasyon ve tarih yazımı tek işlem. Başarısızlık yazmaz. Aynı komut aynı makbuzu döndürür. Başka komut kimliğiyle aynı düğüm reddedilir. Para, durum ve ikili sentez kilidi ya birlikte yazılır ya hiç yazılmaz. Benimsenen iş gelir azalsa da devam eder. Devlet elenince ödülsüz kapanır. Ayrılıkçı devlet eski defteri kopyalamaz. Vasal kendi kararını alır.

**ÖNERİ.** Yol başına bir slot ve iki yol arasında paralel çalışma. Aynı dalın kardeşleri birbirine ön koşul değildir, slotu sırayla kullanır. İki zirve, sentez ön koşuludur. Bağımlı düğümün ön alımı, isteğe bağlı iptal, iade ve yeniden uzmanlaşma kapalı. AI etkili bitişi ve kuracağı varlıkların tamamlanma tarihini birlikte değerlendirir.

**ÖNERİ.** Tam sayı yarım-adım zamanı `dueTick=startTick+2×30×ay`. `G.day` kayan nokta ve Save8 devam sınırları önce doğrulanır. Aynı anda biten işler devlet ve katalog kimliği sırasıyla işlenir. Aday sıra, yetkili gün adımında bitiş, mevcut aylık ekonomi ve doğrulanmış olay K ödemesi, sonra AI. Hız 0'da sayaç durur. Hız değişince bitiş tarihi aynı. Panel, ağ kopması veya duvar saati bir işi tamamlamaz. Yükleme durum kurar, ödeme ve RNG tüketmez. Süresi dolmuş fakat bekleyen geçerli iş ilk yetkili adımda bir kez tamamlanır. [Takvim ve kayıt sınırları](11-TEKNIK-UYUM-RISKLER.md)

## Bildirimler

**KESİNLEŞMİŞ.** Gerçekten satın alınabilir anlamlı seçenek ilk kez erişilebilir olduğunda bildirim, iş sırasında ağaçta geri sayım, tamamlanınca düğüme götüren kart. Misafire yalnız kendi devletinin ilgili bildirimi. Kilitli, eksik ön koşullu veya benimsenen düğüm satın alınabilir görünmez.

**ÖNERİ.** Aynı yetkili uygunluk kapısının küme farkını izle. Öncelik zirve/sentez, birinci/ikinci ana yol, uzmanlık, zorunlu büyük gelişme. Uygun küçük düğümler rozetle görünür ve ilk anlamlı yeni gruba toplu kart düşebilir. Ayda en çok bir erişim kartı, iki seçenek ve kalan adedi. Slot doluysa kart bekler. Aynı düğümde tekrar cüzdan eşiğine gelmek veya kartı kapatmak yeni kart açmaz. Yeni durum bir kez işlenir, kullanıcı erişim bildirimini sessize alsa da panel rozeti kullanılabilir.

**ÖNERİ.** Sabit `culture-eligible:<empire>:<node>` ve `culture-finished:<empire>:<node>` anahtarları. Uygunluk damgası, tamamlanmış katalog kümesi ve gerekirse bitiş makbuzu yetkili geçişte kalıcılaşır. Tamamlanma kartı yeniden yüklemede tekrar üretilmez. Birden çok eşzamanlı sonuç tek kartta özetlenebilir. Gizleme karar değildir. Eski kartta düğüm bulunmazsa ağaç özetine dön. MP'de sayaç son host günüyle çizilir. Bağlantı yokken “Bağlantı bekleniyor”. AI'nın özel seçimleri insan kutusuna gitmez. Kamuya açık mutabakat ve savaş uyarıları mevcut kanalları kullanır. [Arayüz](10-ANDROID-ARAYUZ-GORSELLER.md) · [Kayıt ve yetki](11-TEKNIK-UYUM-RISKLER.md)

## Basit takvim hesabı

**ÖNERİ.** Bu tablo fiyat/süre modelini kontrol eder. Ay 1'den itibaren gelir eklenir, biten işler açılır, boş slotlar harcar. Birinci yol önce stratejisi ilk zirveye kadar ikinci yola ödeme yapmaz. Dengeli strateji daha az ilerlemiş yola öncelik verir, eşitlikte ilk yolu seçer. Her slot ay başında en fazla bir harcar. İsteğe bağlı düğümler atlanır. Para ve iki zirve yetişince sentez alınır. Bitiş ayı başlangıç ayına benimseme süresi eklenerek bulunur.

| Gelir | Öncelik | Yol etkinleşmeleri | İki zirve bitişi | Sentez bitişi |
|---|---|---|---|---:|
| 6 K/ay | Birinci / dengeli | 13,136 / 13,20 | 130,242 / 192,242 | 308 |
| 8 K/ay | Birinci / dengeli | 11,108 / 11,16 | 102,186 / 148,186 | 237 |
| 12 K/ay | Birinci / dengeli | 10,80 / 10,13 | 74,130 / 105,130 | 166 |
| Ay 1–24: 6, 25–60: 8, sonra 12. Altı ayda bir +4 olay | Birinci / dengeli | 12,100 / 12,18 | 94,147 / 123,147 | 181 |

**AÇIK KARAR.** Tek kolonili devletin 240 ayda kendi zirvesine ulaşması, sentezin ise devlet büyümesini gerektirmesi başlangıç hipotezi. 120 aylık kampanyada erken zirveler görülebilir. Küçük devletin sentezi de standart beklenti olacaksa, fiyat ve sabit gelir birlikte denenir. AI ve oyuncu süreleri eşit kalır.
