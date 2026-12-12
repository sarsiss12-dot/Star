# 02 — Askerî

**ÖNERİ.** Taarruz hareketli cephe açar. Kale ve Komuta savunma coğrafyasını değiştirir. İkmal, mevcut savaş gerekçeleri ve taraf yetkileri temeldir. Titan, cephe için savaşan komuta gemisi. Mevcut Colossus farklı bir iş yapar ve kendi teknoloji ve savaş kurallarında kalır. Yıldız Topu bölgesel destek verir, filoyu veya gezegeni tek komutla silmez. [Gemi kataloğu](../../../main.js#L205) · [Mevcut kuşatma ve muharebe](../../../combat.js#L201)

## Ortak yol

| Düğüm · K/ay · ikon | Aşama ve ön koşul | Açılış, komut ve işletme | Oyuncu, AI, karşı hamle ve uyum |
|---|---|---|---|
| A0 Harekât Okulu · 40/6 · kılıç ve ok | Yol, zorunlu, başlangıç | **Cephe İncele** bilinen ikmal, hedef ve takviye takvimi önizlemesi. Okuma bedelsiz. | Oyuncu hazırlık açığını görür, AI hedefi aynı erişim ve rezerv denetiminden geçirir. Rakip koridoru kapatır. U1 mevcut cephe ve ikmal verisi. |
| A1 Sefer Depoları · 60/3 · kasa | Ortak, zorunlu, A0 | 220 M/80 A İkmal Deposu, 8 ay/7 E aylık. **Yedek Kargo Ata** bir cepheye 50 M/30 E yollar, teslim olmadan stok desteği yok. | Oyuncu ön hattı tutar. AI en çok bir zayıf cephe seçer. Konvoy kaybı ve depo fethi karşılık. U2 filo/tesis ve fiziksel teslimat imzası. |

## Taarruz

| Düğüm · K/ay · ikon | Aşama ve ön koşul | Açılış, komut ve işletme | Oyuncu, AI, karşı hamle ve uyum |
|---|---|---|---|
| AT0 Saldırı Doktrini · 90/6 · mızrak | Uzmanlık, A1, AK0 kilitlenir | **Öncü Grubu** duruşu. Bir filoya 30 E/10 A hazırlık, sonraki yasal kuşatmada bedel karşılığı bombardıman ve iniş eşgüdümü. | Oyuncu eşzamanlı ordu getirir. AI düşme olasılığı ve sivil zararı sınırlar. Düşman ikmali keser veya ordudan önce karşı saldırır. U2 duruş ve mevcut kuşatma. |
| AT1 Kuşatma Gemisi · 75/3 · kırık kale | Zorunlu kardeş, AT0 | 170 A/170 M gövde, 150 gün/28 E+4 A aylık. **Kuşatma Yükü**, 40 E/12 A. Gezegendeki kalkan veya yörünge savunması arasında tek hedef, donanma ateşi sınırlı. | Oyuncu doğru yığına eskort ayırır. AI kalkanlı hedef ve kara üstünlüğü olmadan üretmez. Hızlı müdahale veya kalkan yenileme karşılık. U2 yeni `SHIPS` rolü ve kuşatma bağı. |
| AT2 Cephe Komuta Köprüsü · 105/6 · üç filo oku | Zorunlu kardeş, AT0 | 340 M/180 A Komuta İskelesi, 10 ay/16 E. **Harekâtı Zamanla** en çok üç rızalı filoyu bilinen çıkış ve toplanma emrine bağlar, 40 ET/90 gün. | Oyuncu ayrı filoların varışını koordine eder. AI isteklenmiş ve ikmali hazır olanları seçer. Rakip toplanmadan vurabilir veya geri çekilip süreyi tüketir. U2 ortak harekât ve rezervasyon. |
| AT3 Hızlı Köprübaşı · 65/3 · köprü | İsteğe bağlı kardeş, AT0 | Meşru işgalden sonra **Geçici Depo Aç**, 100 M/40 E ve 10 E/ay, 90 gün. Yeni ikmal yalnız bu depo dost elindeyken oluşur. | Oyuncu yorulan orduları tutar. AI 90 gün içinde teslim değerlendirmesi yapar. Kurtarma filosu depoyu düşürür. U2 savaş cephesi, ikmal ve işgal kalıcılığı. |
| AT4 Yıldız Sefer Kuvveti · 300/18 · titan pruvası | Nihai, AT1 + AT2 | **Taarruz Titanı** 1800 A/1200 M, isteğe bağlı 12 AE donanım, 24 ay/220 E+22 A aylık. **Cepheyi Aç**, **Yarma Emri**. | Oyuncu tehdit oluşturan görünen hazırlık yapar. AI cephe/ikmal/rezerve takviyeyi garanti eder, bir hazırlıkla sınırlar. Rakip yan koridor, geri çekilme veya yoğun yerel savunma. U2 komuta ve savaş, U3 ortak destek olayı. |

**AT4 paketi.** Titan komutayı taşır, sıradan tersanede yapılamaz. Komuta İskelesi bir yasal cepheye hedef bağlar. İki kuşatma gemisi ve gerçek ikmal teslimi ile 30 günlük yarma hazırlığı açılır. Başlangıçta 200 E ve 60 A ayrılır, görünür telgraf olur. Titan kuşatma sonrası en çok iki dost filonun yıpranma/iniş zamanını 60 gün için senkronlar. Yarma kalkan ve savunma penceresi açar. Toprak sahipliği mevcut savaş/iniş sonucundan gelir. 180 gün tekrar bekleme. Titan ölürse hazırlık biter ve tüketilmiş bedel geri gelmez. Saldıran savaş gücünü tek koridora bağladığı için savunucu başka cephede karşılık verebilir.

## Kale ve Komuta

| Düğüm · K/ay · ikon | Aşama ve ön koşul | Açılış, komut ve işletme | Oyuncu, AI, karşı hamle ve uyum |
|---|---|---|---|
| AK0 Bölgesel Savunma · 90/6 · kitabe | Uzmanlık, A1, AT0 kilitlenir | 260 M/130 A Bölge Kontrol İstasyonu, 10 ay/10 E. **Savunma Çevresi Seç**, kendi üç sisteminden bir savunma planı. 25 ET ve mevcut giriş hakları. | Oyuncu birden çok sınırı aynı anda bağlayamaz. AI en değerli ulaşılabilir darboğazı seçer. Rakip yan hat veya ikmal kesintisi kullanır. U2 kapı ve filo mevzi eşgüdümü. |
| AK1 Yıldız Topu · 75/3 · yıldız + namlu | Zorunlu kardeş, AK0 | İnşaat Gemisiyle 780 M/360 A, 16 ay, 36 E+4 A/ay. **Mevziyi Kur / Destek Yetkisi**, ev sistemi korunur, izinli destek 1 fiziksel sıçrama. 65 E+16 A/atış. | Oyuncu açık enerji yükünü görür. AI en değerli korunabilir noktayı seçer. Sabotaj, saldırı veya görüş kesintisi topu susturur. U2 yapı, U3 sistemler arası ateş. |
| AK2 Dağıtık Ateş Ağı · 105/6 · ağdaki iki top | Zorunlu kardeş, AK0 | 400 M/140 A Ateş Rölesi, 12 ay/18 E. **İkinci Halka Aç**, bir röle + doğrudan izinli canlı gözlemle 2 fiziksel sıçrama. 95 E+22 A/atış. | Oyuncu röleyi savunur. AI geniş halka ilk hattan anlamlı ek koruma veriyorsa alır. Görüş, röle ve enerji kesilebilir. U2 sensör indeksi, U3 hedef olayı. |
| AK3 Yedek Komutan · 65/3 · çift sancak | İsteğe bağlı kardeş, AK0 | 240 M/110 A Yedek Komuta Gemisi, 120 gün/16 E. **Çevreyi Devral** 30 ET ile bir kapanan istasyonun bir bölgesel emrini 45 gün tutar. Ateş menzili artırmaz. | Oyuncu pahalı komuta boşluğunu doldurur. AI mevcut filolar uygunsa kullanır. Rakip ikinci gemiyi geri çekilmeye zorlar. U2 lider ve filo emri. |
| AK4 Kale Şebekesi · 300/18 · bağlı üç kalkan | Nihai, AK1 + AK2 | 1000 M/480 A Kale Kumanda Merkezi, 20 ay/52 E. **Müttefik Savunma Daveti**, **Siper Döngüsü**, **Öncelikli Hedef**. | Oyuncu bir bölgesel ağı tahsis eder. AI bütçe/menzil/yardım kesintisini hesaplar. Rakip parça parça saldırı ve sabotajla ağı dağıtır. U2 ortak savunma ve yapı, U3 koordineli ateş/siper. |

**AK1/2 ve AK4 ateş kuralı.** Topu kuran devletin güncel sahipliği, gerçek savaş ilişkisi, sabit ve düşmanca filo ve canlı yasal sensör kapsaması şart. Müttefik ve tarafsız hedefler kural dışı. İki sıçrama fiziksel BFS, kapı köşesi sayılmaz. Bir mevzide bir hazırlık, 15 gün sonra hedef yeniden uygun ise destek. Görüş kaybı veya yeni barış saldırıyı durdurur. İlk denge önerisi bir muharebe hedefinde iki top sırası, aynı atım penceresi ve ID sırası. Ham hasar, bir turun savunma gücünün en çok üçte biri ve hedef gövdesiyle sınanır. Toplar ek menzil ve senkronize savaş gerektirir. Pencere dışı tekrar isteği otomatik hedef dağıtmaz. Savaş defterinde top desteği aynı kaybı iki kez yazmaz, boş sistem fethedilmez. [Görüş ve motor sınırları](11-TEKNIK-UYUM-RISKLER.md)

**AK4 paketi.** Merkez iki gerçek top ve röle ile işler. Aynı anda bir sektöre rezerv yedek güç sağlar (180 E/50 A, 120 gün). Siper komutu bir sistemi korurken öteki savunma penceresini zayıflatır. Müttefik ayrı onayla tek sektöre destek verir ve yalnız görünür yasal ateşi paylaşır. Merkez kaybında top ev sistemini savunabilir, ortak atış ve siper kesilir. Multi-top saldırısı savunucuyu güçlü kılar, çok eksenli taarruz oyuncudan gerçek seçim ister.
