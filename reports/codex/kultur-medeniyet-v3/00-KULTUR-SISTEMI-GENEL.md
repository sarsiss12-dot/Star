# STARS — Kültür ve Medeniyet Sistemi / Sürüm 3

Bir kültür yolu devletin **ne yapabildiğini ve neye yatırım yapmak zorunda kaldığını** değiştirir. Bilimsel bir devlet kapı çiftlerinin dışında yolculuk planlayabilir. Diplomatik bir devlet başkalarının imzaladığı bir barışla savaşın yönünü değiştirebilir. En çok iki yol sınırı, güçlü bir sentez uğruna üçüncü bir yetenek ailesinden vazgeçmeyi anlamlı kılar.

## Kaynak ve okuma sırası

İnceleme tabanı STARS `96h10p58 / MP.8.9b57`, PR #108'in doğrulanmış `31b3f56f60236cbb06458c2b33088f1b7fc6de9c` commit'i. Giriş metni kullanıcının 20 bölümlük Sürüm 3 belgesidir. Bu faz belge tasarımıdır. [Kanonik taban](https://github.com/sarsiss12-dot/Star/tree/31b3f56f60236cbb06458c2b33088f1b7fc6de9c) · [Repo kuralları](../../../AGENTS.md) · [Devam kanıtı](../SAVE8-ILISKI-NAN0-SONUC.md)

| Okuma | Karar ve çıktı |
|---|---|
| [Ekonomi](01-EKONOMI-AGACI.md) | Ticaret Temsilcisi ve tedarik anlaşmaları veya üretim ve enerji sözleşmeleri |
| [Askerî](02-ASKERI-AGACI.md) | Taarruz Titanı ve kuşatma veya bölgesel savunma ve destek |
| [Bilim](03-BILIM-AGACI.md) | Boyutsal Fizik, Egzotik Fizik, Sentetik Zekâ |
| [İnşaat](04-INSAAT-AGACI.md) | Yörünge Yerleşimleri veya Mega Endüstri |
| [Diplomasi](05-DIPLOMASI-AGACI.md) | Arabuluculuk veya Siyasi Hegemonya |
| [İstihbarat](06-ISTIHBARAT-AGACI.md) | Hayalet Ağ veya Örtülü Müdahale |
| [15 sentez](07-KULTUR-SENTEZLERI.md) | Yol çifti başına bir farklı mekanik ve iki alt daldan türeyen kurallar |
| [Ekonomi, süre ve bildirim](08-KULTUR-EKONOMISI-SURELER-BILDIRIMLER.md) | Bütçe, zamanlama, çift ödeme ve bildirim koruması |
| [AI, denge, karşı stratejiler](09-AI-DENGE-KARSI-STRATEJILER.md) | Tutarlı AI kullanımı, standart karşı hamleler ve ölçüm planı |
| [Android tasarımı](10-ANDROID-ARAYUZ-GORSELLER.md) | Yatay ağaç, sağ filo paneli ve düğüm ikonları |
| [Teknik uyum](11-TEKNIK-UYUM-RISKLER.md) | Kaynak incelemesi, Save8, yetki, görünürlük ve performans |
| [Açık kararlar ve plan](12-ACIK-KARARLAR-VE-UYGULAMA-PLANI.md) | Onay listesi, uygulama sırası ve 18 maddelik denetim |

## Kurallar ve durumlar

**KESİNLEŞMİŞ.** Altı yol Ekonomi, Askerî, Bilim, İnşaat, Diplomasi, İstihbarat. Devlet en çok iki ana yol seçebilir. Yıl/çağ şartı yok. İlk kültür harcamasında yol rezerve edilir ve ikinci yol rezerve edildiğinde diğer dört yol hemen kilitlenir. Yol başına bir kalıcı uzmanlık seçilir. Uzmanlık rezervasyonu kardeş dalları derhal kilitler. Ödeme ve seçim hemen, kullanım benimseme bitince gerçekleşir. Genel gemiler, normal araştırma ve standart diplomasi erişilebilir kalır. İnsan ve AI aynı fiyat, zaman, yetki ve karşı önlem kurallarına tabidir. İki uzmanlık zirvesine ek olarak seçilen ana yol çiftinin bir sentez zirvesi vardır.

**ÖNERİ.** Her yol bir giriş `0` ve bir ortak `1` içerir. Alt dalın `0` düğümü kilidi seçer. `1`, `2` ve `3` düğümleri aynı ön koşula sahip kardeşlerdir ve istenen sırayla alınır. `1` ve `2` zirve için gerekir. `3` ayrı bir isteğe bağlı yatırımdır. Düğüm bir araştırma yetkisi veriyorsa o araştırma ayrıca mevcut araştırma sırasına, Bilim maliyetine ve standart ön koşullarına girer. Bina, gemi ve aktif komut maliyetleri Kültür'den ayrı stok kalemleridir.

**ÖNERİ.** Yol başına aynı anda bir benimseme. İki yol paralel ilerleyebilir, kardeş geliştirmeler aynı yol slotunu paylaşır. Sentez için iki yolun zirvesi etkin ve iki slot boş olmalı. Sentez benimsenirken iki slot da ayrılır. Bağımlı düğüm ön alımı ve otomatik sıra yok. Kabul edilmiş benimsemenin iptali veya iadesi yok. Güçlerin hazırlık veya zaman, kaynak veya bakım ve rakibin kesebileceği bir bağımlılık üzerinden bedeli var. [Benimseme sözleşmesi](08-KULTUR-EKONOMISI-SURELER-BILDIRIMLER.md)

| Yol | Ortak altyapı | Uzmanlık ayrımı |
|---|---|---|
| Ekonomi | Tedarik ve yol görünümü | Ticari Ağ fiziksel ortaklık kurar. Üretim Finansmanı üretim kapasitesi ve enerji yükünü yeniden dağıtır. |
| Askerî | İkmal ve harekât hazırlığı | Taarruz cepheyi iter. Kale ve Komuta birkaç bölgeyi tutar. |
| Bilim | Özel araştırma yetkileri | Boyutsal Fizik ulaşımı, Egzotik Fizik saha koşullarını, Sentetik Zekâ nüfus ve birlik bileşimini değiştirir. |
| İnşaat | İnşaat Gemisi proje işleri | Yörünge Yerleşimleri yeni nüfus mekânı açar. Mega Endüstri mega projelerle tedarik zinciri kurar. |
| Diplomasi | Görüşme ve kabul zinciri | Arabuluculuk karşılıklı güvenceyle, Siyasi Hegemonya kaynak ve antlaşma şartlarıyla sonuç alır. |
| İstihbarat | Operasyon ve karşı operasyon | Hayalet Ağ nerede görüldüğünü, Örtülü Müdahale neyin bozulduğunu ve kime mal edildiğini etkiler. |

## Düğüm kartı ve statüler

Ağaç belgelerinde her satır bir düğüm kartıdır. Aşama ve zorunluluk ikinci sütunda, Kültür maliyeti, süre ve ikon ilk sütunda. Son sütunlar açılan varlık/mekaniği, komutu, işletme bedelini, oyuncu ve AI kullanımını, karşı hamleyi ve teknik uyumu verir. Yol ve dal, kartın bölüm başlığından gelir. **U1** mevcut sistemle, **U2** mevcut sistemin genişletilmesiyle, **U3** yeni bir temel sistemle gerçekleştirilebilir. Teknik belgede kod bağlantıları yer alır. Tabloların bütün sayısal değerleri ve özgün isimleri **ÖNERİ**. **KESİNLEŞMİŞ** açık kullanıcı gereksinimini, **AÇIK KARAR** ürün tercihini, **TEKNİK RİSK** doğrulama gereksinimini gösterir.

Mevcut kaynaklar için E enerji, M mineral, A alaşım, Y yiyecek, B Bilim/araştırma, TM tüketim malı, ET Etki, N Nulllit ve AE Aether Gazı. K yalnız Kültür'dür. Ay 30 oyun günü. Karttaki ay benimseme süresidir. Varlık inşa veya komut hazırlık süresi ayrıca belirtilir. **ÖNERİ.** Altı ana yol, 13 uzmanlık, 77 ağaç düğümü ve 15 sentez düğümü. İlk denge hedefi mevcut 120/180/240 ay kontrol noktalarında erken, orta ve geç gücün ayrı görülmesi. 500 sistem / 16 AI, PR #108'de koşulmuş ölçek. Bu tasarımın ölçümleri daha sonra yapılacak. [Ölçüm tabanı](../SAVE8-ILISKI-NAN0-SONUC.md)
