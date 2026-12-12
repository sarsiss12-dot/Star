# 09 — AI, denge ve karşı stratejiler

## Bilgi, zaman ve karar

**KESİNLEŞMİŞ.** AI aynı cüzdan, insan yetkisi, rıza ve zaman kurallarında. **ÖNERİ.** Mevcut aylık `aiTurn` ve strateji puanlaması kullanılır. Tahmin salt okunur. Satın alma puanlama ve gerçek yetki kapısından sonra ayrı işlemdir. Adaylar, kendi ekonomisi ile `aiView/aiKnownRoute` üzerinden bildiği sistem, ilişki, pakt ve tehditlerden oluşur. Gizli stok, filo hareketi ve düşman Kültür cüzdanı karar girdisi olmaz. `aiIncomeWindow` içinde dünya durumu değişmez. [Gözlem ve rota](../../../ai.js#L26) · [Ekonomi planı](../../../ai.js#L248) · [Mevcut aylık AI turu](../../../ai.js#L1816)

**ÖNERİ.** Her 3 ayda ve gerçek başkent tehdidi, tanınan ortak, süreli kaynak krizi veya slot tamamlanmasında yolu ve alt dalı yeniden puanla. İlk yol için altı aday, serbest kalan ikinci için en çok beş. Ağır rota hesabı sadece en iyi iki uygun kültür adayı ve sınırlı hedef listesi. İlk 12 aylık plan hedef varlıkla birlikte fiyatlanır.

| Yol | AI'nın seçme koşulu | Taahhüt ve kullanım ölçüsü |
|---|---|---|
| Ekonomi | İki güvenilir ortak ve tekrar eden açık Ticari Ağ'a uygun. Girdi ve çıktı dengesizliği ile sağlam E, Üretim Finansmanı'na uygun. | Ticaret Temsilcisi için tanınan liman ve olası kira. Gerçek yük, varış ve marj. Dökümde 90 gün girdi ve tek hedef mal. |
| Askerî | Ulaşılabilir savaş hedefi ve ikmal Taarruz'a, tutulabilir sınır ve savunma açığı Kale'ye uygun. | Titan için inşa ve 12 ay bakımı ayır. Hazırlıksız kuşatma, bütçesiz top veya görünmeden atış yok. |
| Bilim | Bilim ve ulaşım darboğazı Boyutsal'a, sabit cephe Egzotik'e, iş açığı ve E fazlası Sentetik'e uygun. | Warp gerçek rota avantajıyla. Saha etkisinde dost maliyeti. Sentetikte barınma, otomatik uyku ve ayrı söküm rızası. |
| İnşaat | Güvenli fakat doğal dünyası az alan Yerleşim'e, bilinen yıldız/asteroit ve büyük sipariş Mega'ya uygun. | İnşaat Gemisi, ulaşım, slot, bakım ve alternatif yerleşim getirisi. Nüfus açığı yoksa habitat yok. |
| Diplomasi | Birden çok potansiyel rızalı aktör, yorgun cephe veya yüksek ticari getiri. | Gerçek destek, taviz ve ittifak etkisi. İnsan yanıtı beklenir. Aynı ret sebebinde dönemsel teklif spam'i yok. |
| İstihbarat | Gerçek sensör açığı Hayalet'e, bilinen kritik tesis ve erişim Müdahale'ye uygun. | Gözlemden sonra hedef. Karşı delil, savunma ve yasal erişim. |

**ÖNERİ.** Puan, stratejik ihtiyaç + erişilebilir hedef + mevcut varlıklardan 12–24 aylık maliyet ve rezerv açığını çıkarır. İlk etkili tarihe her ay için %2 iskonto, en düşük katsayı 0,35. Süre, benimseme + araştırma + gerçek varlık inşasından gelir. Açık seçim kalıcı olduğu için öneri eşiği, iki değerlendirme arasındaki istikrar ve ilk görev ihtimali birlikte kullanılır. Eşit puan sabit katalog sırası. Sırada bekleyen iş etkili sayılmaz. Savaş hızlanırsa bekleme süresini kısaltmak yerine mevcut standart araç öne alınır.

**ÖNERİ.** Yıldız Topu için başlama maliyeti, 36 E aylık bakım ve geçerli hedef/menzil. Leviathan için 340 E / 30 A aylık konuşlanma ve çekirdek iletişimi. Warp için gidiş/dönüş rezervi. Gövde üretimi `aiShipProduction` sürdürülebilirlik kapısı, inşaat `aiConstructionCandidate`, ticaret `Commerce.aiOpportunityTick` rota bütçesi. Kuvvet, kurduğu savaş ve diplomasi sistemleri üzerinden uygun emri kullanır. Kullanmayacağı gemi/inşaatın yatırım puanı sıfıra iner. [Filo üretimi](../../../ai.js#L1448) · [İnşaat adayı](../../../ai.js#L3288) · [Ticaret rotası sınırı](../../../commerce.js#L1026)

**ÖNERİ.** Sentetik otoda bir birim 1,2 E/ay, montaj 45 E. Tahmin edilen kullanılabilir rezerv 58 E ise bir montaj 13 E bırakır. Aynı ay en az 30 E savunma gerektiğinde AI işi erteler. İleri bedenin standart yerine geçmesi 0,9 E/ay artış getirir, iki bedel birden alınmaz. Kıtlıkta önce uyku ve mevcut tesis yoğunluğu. Drone hedefinde beklenen zarar, önleme ve yenileme maliyeti, dönüş ve ana gemiye tehdit birlikte hesaplanır.

## Karşılık matrisi

**ÖNERİ.** Her yeni etkide bir standart araç ve daha etkili bir uzmanlaşma seçeneği var. Rakip kültür satın alma hayatta kalma koşulu olmamalı.

| Tehdit | Standart karşılık | İleri tercih | Denge kilidi |
|---|---|---|---|
| Ticari hegemonya | Yerli ikame, pakt/liman değiştirme, yasal ambargo/abluka | Aracı Merkez veya Sanayi Konsorsiyumu | Koridor ve ev sahibi rızası, kapasite ve gerçek teslim |
| Titan ve Yıldız Topu | Dağıtık cephe, komşuluktan kaçınma, takviye, tesis kuşatması | Alan Kırıcı, uzak drone, karşı sensör | Görünür hazırlık, enerji, hedef ve menzil |
| Warp ve Işınlanma | Hedefi tahkim, yerel gözcü, yedek filo ve ikmal kesme | Egzotik siper veya ileri sensör rölesi | İki uçta yetki, uyarı ve toparlanma |
| Egzotik alan | Alandan çıkma, alternatif koridor, beslemeyi kesme | Şebeke perdesi, dost çapa | Tek sektör, süre sonu, gerçek yük |
| Drone/Leviathan | Her kültüre açık yerel nokta savunması, enerji/alaşım hattı, birleşik donanma | Muhafız, sensör ağı, alan kesme | Mühimmat, çekirdek ve kurulum hattı |
| Habitat ve mega merkez | Kuşatma, lojistik abluka, standart rakip üretim | Uzaktan destek veya altyapı sabotajı | Yaşam desteği, net kapasite, bakım |
| Arabuluculuk ve baskı | Karşı teklif, yerli üretim, garantör reddi, karşı anlaşma | Karşı Kongre, soruşturma | Ayrı rıza, hak ve imza |
| Sessiz filo ve yanlış fail | Yerel sensör, devriye, bağımsız kanıt, yer değiştirme | İleri sensör ve karşı operasyon | Ateş/temasta açığa çıkma, gizli veri sınırı |

## Denge ve ölçüm planı

**TEKNİK RİSK.** Etkisiz rota tasarımı, sürekli aynı iki yol, kullanılmayan özel varlık, büyük devlet bileşik büyümesi, MP rıza maliyeti. Kontrollü koşular 100/9 tohum 11,42,123 ve 500/16 tohum 42,123. Doktrin, kriz ve stratejik ON/OFF ayrı tabakalar. Özellik kapalı dünya, açılıp tetiklenmeyen dünya ve etkin dünya ayrı. 120/180/240 ay, erken/orta/zirve ve eşit donanım. Sabit emirde Save8/RNG kabulü, değişen oyun davranışında kontrolle eşitlik yalnız tetiklenmeyen kollarda aranır. [Ölçüm tabanı](../SAVE8-ILISKI-NAN0-SONUC.md)

**ÖNERİ.** Devlet ortanca K, ilk/ikinci yol ayı, dolu slot, ilk işleyen varlık, ilk karşı hamle, alt dal seçimi ve net ekonomik kayıp raporlanır. Üç uygun fırsattan en az birinde AI yeteneği gerçek emir ve sonuçla kullanmalı. Tek alt dal farklı durumlarda sürekli ≥%55 seçilirse bağlam ve fayda izini incele. Bir nihai gücün beklenen etkisi yeni güçlü bir karar zinciri ve rakibin gerçek kaynak/filo/ilişki tepkisi. Kesin kalibrasyon, karşı testte kullanılan standart araçların maliyetini ve nihaiyi seçmeyen ekonominin aşırı kırılgan olup olmadığını da ölçer. Bu araştırmada oyun davranışı testi **NOT RUN**. [Kabul sırası](12-ACIK-KARARLAR-VE-UYGULAMA-PLANI.md)
