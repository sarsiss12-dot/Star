# STARS · KÜLTÜR-V3-BOYUTSAL.1 sonuç

**Sonuç: KISMEN.** BB2 Boyutsal Lojistik açıldı: oyuncu bir tek seferlik yükü hiperyol olmadan komşu bir limana gönderebiliyor. Kültür ağacında 77 düğümün 62'si açık (64 normal düğümün 62'si). Teknik kapılar geçti; denge, doğal kampanya ve saha kabulü açık.

Taban PR #140, `52a981c2`. Dal `codex/stars-kultur-v3-boyutsal1`. Ürün commit'leri `e0cda782` (motor, ekran, çok oyunculu yol) ve `614b195e` (önizleme düzeltmesi). Kimlik, Save8 v8, MP paketi ve protokol aynı. Birleştirme, yayın ve Render dağıtımı yok.

## 1. Oyuncu ne yapıyor

Diplomasi masasında ya da hediye penceresinde fiziksel kargo seçilir. Kargonun altında **◇ Boyutsal Sevkiyat** kutusu görünür. Oyuncu kutudan seçeneği açar, sonra teklifi her zamanki düğmeyle gönderir.

Kutu şunları yazar: çıkış ve varış limanı, D olarak mesafe, hazırlık ve seyir günü, yük ve kapasite, ödenecek Enerji, normal hattın süresi. Gönderilemiyorsa nedenini yazar ve düğme kapanır. `Normal hatta dön` ile vazgeçilir; hiçbir şey seçilmezse eski kargo aynen işler.

Haritada konvoy, iki liman arasındaki kesik çizgi üzerinde mor bir baklava içinde ilerler.

**Koşullar**

- BB0 ve BB2 benimsenmiş, Warp Drive araştırılmış, Navigasyon Merkezi çalışıyor olmalı.
- İki uç, iki tarafın da tanıdığı çalışan limanlar olmalı.
- Mesafe en çok 2 D. D, galaksideki hiperyolların ortanca uzunluğudur.
- Ticaret yasağı, savaş, ambargo, abluka ve yakın zamandaki yağma aynen engeller. Normal hattın olmaması tek başına engel değildir.

**Bu fazda olmayanlar**

- BB3'ün 2,5 D menzili sivil yüke verilmedi. Bu ayrı bir denge kararıdır.
- Düzenli, çok bacaklı, yurt içi ve otomatik boyutsal hat yok.
- Yapay zekâ boyutsal sevkiyat başlatmaz. Oyuncudan gelen teklifi olağan kargo gibi değerlendirir.
- Karşı tarafın yükü için boyutsal yol istenemez; yolu yalnız yükü gönderen seçer.

## 2. Normal hat ile kıyas

**Kontrollü fikstürdür, doğal kampanya değildir.** Aynı iki liman, aynı başlangıç stoğu ve aynı yük, tek seferlik kargoyla iki ayrı yoldan gönderildi. Bir D 400 harita birimi alındı; gerçek kayıtlarda 369 ile 417 arasıdır. Gün sayısı imzadan teslime kadardır.

| Kuş uçuşu | Normal hat | Yük | Normal teslim | Boyutsal teslim | Boyutsal bedel |
| ---: | ---: | --- | ---: | ---: | ---: |
| 2 D | 8 D | 80 Mineral | 182 gün | **29 gün** | 50 E |
| 2 D | 5 D | 80 Mineral | 116 gün | **29 gün** | 50 E |
| 2 D | 2 D (doğrudan) | 80 Mineral | 49 gün | **29 gün** | 50 E |
| 1 D | 1 D (doğrudan) | 80 Mineral | 27 gün | **16 gün** | 40 E |
| 2 D | yok | 80 Mineral | gidemez | **29 gün** | 50 E |
| 2 D | 8 D | 20 Mineral | 182 gün | 29 gün | 35 E |
| 2 D | 8 D | 8 Nulllit | 182 gün | 29 gün | 50 E |
| 2,2 D | 8 D | 80 Mineral | 182 gün | menzil dışı | yok |

Bütün teslimlerde yükün tamamı indi. Normal hat bu ölçümde Enerji istemedi.

### Denge uyarısı: normal hat ucuz, ama hızlı değil

Görev, yakın ve doğrudan normal hattın hem ucuz hem hızlı kaldığı bir kontrol istiyordu. **Ucuzluk sağlanıyor, hız yalnız küçük fikstürde sağlanıyor.**

- Normal gemi günde 18 harita birimi gider. Gerçek kayıtlarda bu 1 D için 20–23 gündür; boyutsal seyir görev gereği 12 gündür. Menzil içindeki her çiftte boyutsal yol daha hızlı çıktı.
- D'nin 90 birim olduğu küçük test dünyasında doğrudan hat kazanır (2 D için 15 güne 29 gün). Otomatik testlerdeki "yakın hat daha hızlı" denetimi bu dünyaya aittir, gerçek galaksiyi temsil etmez.
- Boyutsal yolu sınırlayan şey bugün hız değil: Enerji bedeli, 2 D menzil, tek seferlik oluşu ve kültür yatırımı.

12 gün / D değeri görev belgesinde verildiği için değiştirilmedi. Doğrudan hattın hızlı da kalması isteniyorsa kargo için en az 24 gün / D gerekir; bu bir kullanıcı kararıdır.

### Gerçek galaksilerde fırsat

Yalnız okunan iki kayıtta, birbirini tanıyan ve ticareti yasak olmayan devletlerin liman çiftleri sayıldı. BB2'nin benimsenmiş olması aranmadı; ölçü yalnız coğrafyadır.

| | 100 sistem | 500 sistem |
| --- | ---: | ---: |
| Tanınan liman çifti | 1.804 | 5.286 |
| 2 D içinde ve açık | 72 | 116 |
| Bunlardan normal hattı olmayan | 5 | 17 |
| Boyutsal yolun hızlı olduğu | 67 / 67 | 99 / 99 |
| Kazanılan gün, en az / ortanca / en çok | 11 / 39 / 173 | 7 / 20 / 184 |

Menzil çiftlerin yalnız %2–4'ünü açıyor. Bağlantısı hiç olmayan 22 çift bu özellikle ilk kez ulaşılabilir oluyor.

Ham çıktı: [D = 400](evidence/kultur-v3-boyutsal1/hat-kiyas-400.json) · [D = 90](evidence/kultur-v3-boyutsal1/hat-kiyas-90.json) · [gerçek kayıtlar](evidence/kultur-v3-boyutsal1/dogal-firsat.txt)

## 3. Kaynak ve kayıp

- Yük ve Enerji yükleme anında gerçek stoktan bir kez kesilir. İkinci bir yakıt ya da ücret alınmaz.
- İmza anında Enerji yetmiyorsa teklif reddedilir. İmzadan sonra biterse yük depoda bekler, hiçbir şey ödenmez.
- Hattın 30 günlük kapasitesi normal yüklerle ortaktır; ek kapasite doğmaz.
- Yolda düşman saldırırsa yükün %40'ı onun olur, kalanı yok olur. Enerji geri gelmez.
- Varış limanı ablukadaysa konvoy bekler. 180 günde açılmazsa yük kaybolur.
- Varış limanı yolda yok olursa konvoy iner ve alıcının başka limanına normal hattan devam eder. Başka liman yoksa yük kaybolur. İzni olmayan yeni sahibe teslim edilmez.
- Kıyasta gönderen, alan ve yoldaki yükün toplamı değişmedi; toplam Enerjiden yalnız yazılı bedel eksildi.

`sys.lanes`, geçitler ve rota önbelleği değişmez. Boyutsal yük haritaya sahte hat eklemez.

## 4. Çok oyunculu ve kayıt

- Host menzili, bedeli, limanı ve izni kendisi hesaplar. Misafir yalnız "boyutsal" seçimini gönderir; mesafe ya da bedel gönderirse emir reddedilir.
- Misafirin kutusu host'un cevabını bekler ve onu gösterir.
- Üçüncü oyuncu konvoyu, yükü ve bedeli görmez.
- Hazırlık, seyir, varış ve bitiş anında kaydedip yüklemek sonucu değiştirmez.
- **Eski sürüm uyarısı:** içinde süren ya da arşivdeki bir boyutsal sözleşme olan kayıt #140 ve öncesinde açılmaz, "bozuk kargo kaydı" diye reddedilir. Ters yön sorunsuzdur: eski kayıtlar bu sürümde açılır.

Geliştirirken bir kusur bulundu ve düzeltildi: konvoy yoldayken odaya ilk kez giren misafirin dünyası reddediliyordu.

## 5. Testler

Tam Node koşusu sürüyor; bölüm koşu bitince tamamlanacak.

## 6. Geçici değerler

| Değer | Seçim | Neden |
| --- | --- | --- |
| Menzil | 2 D | Filo warp'ının standart menzili |
| Süre | 12 gün / D, artı 4 gün hazırlık | Görevde verilen değer; yakın hattan da hızlı (§2) |
| Enerji | 30 + 6 × büyüklük × D | Filo warp'ının formülü |
| Büyüklük | 50 birim normal mal ya da 5 birim özel materyal | Bedel yükle ve mesafeyle artsın, küçük yükte sabit kısım caydırsın |

Hepsi oyun denemesiyle değişebilir. Kullanıcı kararı sayılmaz.

## 7. Kalan risk ve sıradaki dar adım

- Boyutsal kargo, menzilindeki normal hatların hepsinden hızlı. 35–50 Enerjinin buna yeterli karşılık olup olmadığı uzun oyunda ölçülmedi.
- Yağma riski yalnız fikstürde denendi. Hat dışı konvoyun doğal oyunda ne sıklıkta vurulduğu bilinmiyor.

Sıradaki dar görev **P2: tek portal çifti**. Portal tasarım kararı bu fazda değişmedi, BB4 kilitli. Yeniden kullanılabilecek parçalar, açık bedel soruları ve sıra [devir belgesinde](KULTUR-V3-BOYUTSAL1-DEVIR.md).

Kilitli kalanlar: BB4, DH3, SH3, 13 nihai gücün tamamı ve 15 sentez.
