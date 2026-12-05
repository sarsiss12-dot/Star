# P62-TAKİP-KAYIT-SAVAŞ-CPU.0

## Sonuç

**P62 K1 yayın için hazır değil.** Aynı Save8’den devam etmek gerçek enerji ve Etki akışını değiştiriyor. 500/42’deki 204. ay savaş zinciri, iki vasal katılım denemesinden ikincisinin Konsey cezasını tetiklemesiyle yeniden üretildi. Altı teklifli CPU stresi her iki tekrarda %5 içinde. 64 ilan stresi iki tekrarda farklı yönlere gitti. Devam hatasının kökü ve savaş zinciri kanıtlandı. Save8 devam sözleşmesi için tasarım kararı gerekiyor. [Karar notu](P62-TAKIP-KAYIT-SAVAS-CPU0-KARAR-NOTU.md)

## Kaynaklar ve kapsam

Görev dalı `codex/stars-p62-kayit-savas-dogrulama0-gorev`, başı `af964e5d09721182dad8e1529429d788d9c0ca49`. Bu commit sabit P62 başı `15ebc90534e38fa5b2396569e0cedd9b27319388` üzerine yalnız görev dosyasını ekledi. Taslak PR #93'ün başı bu P62 commit'iyle aynı doğrulandı. Uygulama dalı `codex/stars-p62-kayit-savas-dogrulama0` ve taslak PR #94 bu görev dalını hedefliyor. [Görev](../../P62-TAKIP-KAYIT-SAVAS-CPU0.md) · [İlk P62 sonuç raporu](P62-KONSEY-DAR-KABUL0-SONUC.md) · [Takip PR #94](https://github.com/sarsiss12-dot/Star/pull/94)

| Kol | Sabit çalışma zamanı |
|---|---|
| K0 / P60 | `8efcd52d14960c2a22788056c6d0a45e716faa3c` |
| K1 / dar P62 | `8407f345edc31bca2ecc1f527ddde122f6766670` |
| K2 / geniş P61 | `e5eae13ceead43a159d56059e5c2333045d6b0d8` |

K1'in bileşenleri ürün commit'i `38511a77e8840d672fb2a7c83f7047a9373a1c20` ile eşit. Node v24.22.1, Linux 6.18.64 ve 2 CPU kotası kullanıldı. [Kök ve ortam bilgisi](evidence/p62-takip-kayit-savas-cpu0/)

## A · Save8 yükleme ve devam

### Bulgu

180. ay, gün **5.400**, 500 sistem ve 16 AI. Donmuş kayıtta RNG **1.076.757.748**, 199 filo, 1.439 gemi, 23 tersane işi ve açık kontrat/konvoy sıfır. Girdi SHA-256 `acd39f23acc2b23dd7126fe346b576e0e0aa07f5f23699bf499c7a496ab3595c`. Üç kök aynı ilk normalleştirme SHA-256'sını üretti, `95376453eea279aa67443ec8aa4ca995f058140a1227f7084aef34ae9e8a5807`. RNG, stok, siyasi durum, filo kuyruğu ve savaş defteri birebir. Save8 JSON'da **8.519 alt alan farkı** var, yalnızca `emps` içinde. Bunların 8.300'ü `trade` veya `_trCache` alt alanları. İkinci yazım 11 alt alanı daha değiştirdi. K0/K1/K2 sonuçları iki yazımda da eşit. [Giriş ve eski kesit](evidence/p62-konsey-dar-kabul0/savas-kesiti/) · [Yükleme aşaması ve alan bazlı diff](evidence/p62-takip-kayit-savas-cpu0/yukleme.json.gz)

### Kanıt

Devlet 2, kesit alındığında devlet 13 ile paktını kaybetmiş. `pact[13]=false`, `_trAt=-1`, eski `_trSig=2:2:2:0` ve `luxImport` içinde devlet 13 kaynaklı üç mal hâlâ kayıtlı. Yüklemede `economyTick(true)` mevcut siyasi durumdan gelir ve ticaret ağı hesaplıyor. `refreshLuxury` eski paktın Boşluk Tuzu, cevher ve mercanını temizliyor. Kalkan çarpanı 0,32 → 0,20, aylık net enerji +108,2199 → −60,0222, anlık stok 14.488,4659. Ticaret ağ katsayısı 1,796879 → 0,084231 ve açık sayılan bağlantı 12 → 2. İkinci yükte `empireIncome` artık güncel lüks/modları giriş olarak aldığı için aynı devletin net enerjisi −128,2626 oluyor. Diğer 10 fark hesaplanan alaşım, Etki, bakım ve güç alanlarında. Kayıt anında herhangi bir ek borç yok. İlk gerçek kasa farkı 181. aya geçerken oluştu. [Motorun yükleme yolu](../../main.js#L8816) · [Gelir ve lüks sırası](../../economy.js#L519) · [Üç kolda ham aşamalar](evidence/p62-takip-kayit-savas-cpu0/yukleme.json.gz)

### Yorum

H1, gerçek durum ve yükleme sırasının ayrıldığı hipotez. H2, kesit, zamanlama ya da gözlemciden kaynaklı yöntem farkı. H3, yalnız türetilmiş sayı/önbellek farkı. İlk yüklemede aynı sürekli stok ve RNG ile farklı hesaplanmış ağırlıkların ortaya çıkması kanıtlandı. Aynı yükleme dalından gelen farkın oyuna yansıması ilk aylık kasa akışıyla sınandı.

Kesintisiz K1'in yeni 180. ay Save8'i önceki arşivle bayt bayt eşleşti. Yüklenen ve kesintisiz kolun 188. ay RNG'si de aynı. İlk bakılan gövde/filo hareketi kaydında gün 5.426,5'te devlet 2'nin korveti iki kolda aynı filoya birleşti. Kayıtlı filo gücü kesintisiz 176, yüklenen 175. Ardından gün 5.430'da devlet 2'nin enerji defterine kesintisiz kolda −62,5722, yüklenen kolda −131,1526 ve Etki defterine sırasıyla +10,5974 ve +9,8974 yazıldı. Aynı açılış stokundan **68,5804 enerji** ve **0,7000 Etki** farkı oluştu. Devlet 13'te de aynı gün küçük bir net üretim ve federasyon fonu farkı var. Bu miktarlar kasa transferi sırasında oluştuğu için H3 tek başına açıklama olamaz. [İlk filo ve muhasebe farkı](evidence/p62-takip-kayit-savas-cpu0/iz/k1-ilk-muhasebe.json)

İlk ölçülen farklı RNG dönüşü **gün 6.069**, 203. ay sınırından 21 gün önce. Gün 6.068,5 sonunda iki kolda RNG −1.151.002.479. Gün 6.069'da `dailyTick` sonu N'de −1.782.838.149, R'de −583.108.006. Motorun sabit adımıyla bu yarım günde **2 ve 5 RNG çekimi** anlamına geliyor. `structTick`, `colonyBuildTick` ve `autoExploreTick` sonrasındaki okuma bu RNG'leri değiştirmedi. O sırada N ve R sırasıyla 232 ve 233 filo taşıyordu ve henüz cephe sayaçları aynıydı. Tek bir çekim çağrı noktasına veya yalnız bir stok miktarına nedensellik atfedilmedi. Aylık ilk RNG ve cephe farkı gün 6.090. [Yarım günlük ham iz ve çapraz gözlemci](evidence/p62-takip-kayit-savas-cpu0/iz/k1-savas-grafi.json.gz)

Aynı K1 R, taze genesis çıktısıyla ve eski arşiv girdisiyle tekrarlandı. Gözlemcisiz R dahil 181–205 arasındaki 25 ayın Save8 ve RNG sonuçları birebir. İkinci normalleştirmeden başlayan R2, açılış JSON SHA'sı farklı olsa da 181–205 arasında ilk R ile yeniden birebir. Dolayısıyla **ilk yüklemenin semantik farkı H1**, ilk ve ikinci normalleştirme arasındaki 11 geçici alan farkı ise bu kesitte **H3**. H2 için aynı tohum, gün sınırı, Save8 girdi SHA'sı, adım programı ve bare eşitliği doğrudan karşılaştırıldı. Negatif süreklilik denetimi 5.430. gün **14.425,8937 ≠ 14.357,3133** enerji stoku farkıyla beklenen FAIL'i verdi. [R](evidence/p62-takip-kayit-savas-cpu0/iz/k1-r/) · [R2](evidence/p62-takip-kayit-savas-cpu0/iz/k1-common-r2/) · [R bare](evidence/p62-takip-kayit-savas-cpu0/iz/k1-common-bare/) · [Negatif denetim](evidence/p62-takip-kayit-savas-cpu0/tests/semantik-kontrol.log)

Aynı süreçteki H ve taze süreçteki R, 181–205 arasındaki **25 ayda Save8, RNG, Konsey, filo/kaynak durumu ve cephe listesi** bakımından eşit. Kesintisiz yazıp devam eden N ile 180. ayda dosya yazmayan bare da 31 ortak kesitte aynı SHA ve RNG'yi üretti. K0 ve K2 kendi doğal 180. ay kayıtlarından açıldığında ilk aylık stok/Save8 farkı yine gün 5.430'da. 205'e kadar K0'da aylık RNG ve cephe listesi eşit kaldı. K2'de aylık RNG 5.430'da, Konsey 5.460'ta ayrıldı ve yeni cephe sayısı iki kolda da sıfır kaldı. K0 ve K2'de de N/bare 31, R/H/bare 25 ortak kesitte Save8, RNG ve cephe eşitliği sağlandı. Ortak K1 girdisinin önceki arşivle 25 ay eşleşmesi üç kökte tekrar doğrulandı. Bu kontroller ve K0/K2'nin kendi dünyalarındaki stok farkı, yükleme davranışının P62 Konsey değişikliğinden önce de var olduğunu gösteriyor. [Birebir kanıt denetimi](evidence/p62-takip-kayit-savas-cpu0/iz/kanit-denetimi.log) · [Karşılaştırma matrisi ve ham izler](evidence/p62-takip-kayit-savas-cpu0/iz/ozet-tam.json.gz)

### Öneri

Yerel bir düzeltme için geçerli Save8'de hangi hesaplanmış alanların bir sonraki AI, filo ve üretim adımına yetkili girdi olduğu kararlaştırılmalı. Birden fazla ekonomi ve filo alanı etkilendi, lüksün ne zaman güncelleneceği kesintisiz oyunun siyasi zamanlamasını da belirliyor. Bu kapsamda uygulama kararı alınmadı. [Karar notu](P62-TAKIP-KAYIT-SAVAS-CPU0-KARAR-NOTU.md)

## B · 500/42 savaş zinciri

### Bulgu

**REPRODUCED ve SAVE_EFFECT.** Sabit K1 ile kesintisiz oyun 204. ay zincirini yeniden üretti. Gözlemcili ve bare K1 ortak 31 ayın her birinde aynı Save8 SHA ve RNG verdi. Ay 205'te bütün cephe satırları da aynı. Aynı dünya 180. ayda kaydedilip yüklendiğinde, ay 204'e kadar aynı zinciri kurmadı. Kesintisiz K1 240. ayda yeniden **50 AI savaş bağı**, 1.243 gemi ve aylık net enerjisi negatif üç AI (2, 15, 19) üretti. [K1 kesintisiz 240 ay](evidence/p62-takip-kayit-savas-cpu0/iz/k1-n/) · [Gözlemcisiz 205 ay](evidence/p62-takip-kayit-savas-cpu0/iz/k1-n-bare/)

### Kanıt

1. **6.090. gün, ay 203.** K1 N'de devlet 7, Konsey üyesi olmadığı halde Konsey'in koruduğu hedef durumunda. Devlet 16'ya **Çiğnenen Söz** gerekçesiyle savaş açtı. 25 Etki ödedi. İlan anında enerji stoku 9.549,79, net enerji −259,73. Devlet 3 ve 10, 16 için federasyon savunması kapsamında 7'ye girmeyi denedi. Koruma bunları engelledi. Devlet 10'un aynı gün Sahte Bayrak gerekçesiyle 25 Etki ödediği ayrı girişim de engellendi. R'de 7–16 savaşı açılmadı. Ortak N/R kesitinde 7'nin enerji stoku **9.549,79** ve 16'nın enerji stoku **70.478,46** iki kolda da aynı. Bu karar farkı açılış stoku eşiğine indirgenemez.
2. **6.120. gün, ay 204.** 16'nın vasalı 3, sözleşmede `war: all` ve yürürlükteki `savasCagri` nedeniyle `vassalJoinWars` yoluna aynı ay iki kez girdi. İki çağrı da koruma altındaki 7'ye yönelik ve ikisi de savaş açmadan döndü. Birinci Konsey zarı **0,099568**, ikinci **0,961969**. İkinci denemede `councilPunish(3)` çalıştı. Bu, dört ayrı gönüllü AI savaş kararı olarak sayılamaz.
3. Ceza önce 9→3, 0→3, 11→3 ve 2→3 ana cephelerini açtı. Sonraki 15 cephe, federasyon savunması (8), vasal çağrısı (4) ve senyör koruması (3) olarak deftere bağlı. Devlet 0'ın cephe girdisi de motorun Konsey çağrısı. Koşuda oyuncu komutu verilmedi. Bu giriş 19 toplam cephede yer alıyor, 18 AI bağı sayısına girmiyor. Aynı gün hiçbir savaş hedefi Etki ödemesi kaydedilmedi. Dört ana cephede kayıtlı gerekçe **Konsey Kararını Uygula**. [Çağrı sırası, yetki, stoklar ve ham cephe grafı](evidence/p62-takip-kayit-savas-cpu0/iz/k1-savas-grafi.json.gz)

| Ana cephe | Kimlik | Federasyon / vasal / senyör alt cepheleri |
|---|---:|---|
| 9→3 | 22 | 4→9, 16→9, 10→9; ardından 7→9 ve 6→9 |
| 0→3 | 26 | 4→0, 16→0, 10→0; ardından 7→0 ve 6→0 |
| 11→3 | 30 | 16→11 ve 6→11 |
| 2→3 | 33 | 16→2, 10→2; ardından 6→2 |

### Yorum

Önceki doğal K1/K2 aylık izinde RNG 147. ayda ayrıştı. Ay 172'de K1, devlet 7 için Savaş Yasağı, K2 Casus İnfazı kararı aldı. K1'in kararı, devlet 7'nin korunmasının siyasi önkoşulu. 203. aydaki 7→16 savaşı ile 204. aydaki mükerrer vasal girişimi, yaptırımın yakın nedenleri. Yükleme bu önceki savaşın gerçekleşmediği bir yörünge üretti ve zincir oluşmadı. 172. ay kararıyla 240. ay enerji/filo farklarının tamamı arasında tek yol kanıtlanmadı. K0/P60 ortak Save8 kesitinde ay 205'e kadar 32 cephe ve 70 Etki, K1'de 8 cephe ve 45 Etki bildirildi. Bu ayrı kesitler doğal 204. ay bağlarını temsil etmez. [İlk doğal siyasi ayrışma](P62-KONSEY-DAR-KABUL0-SONUC.md)

**Mekanik karar gerekiyor.** Gün 6.120'de aynı çift için iki kabul edilmiş cephe veya iki ödeme yok. Bununla birlikte aynı vasallık yükümlülüğü iki çağrıyla ayrı Konsey zarı atıyor. İkinci zar, reddedilen ilanın cezasını ve gönüllü oyuncu komutu olmadan devlet 0'ın savaşa sokulmasını tetikliyor. Bu, kabul edilmiş savaş kaydının mükerrerliği değil, başarısız çağrının birikimli sonucu. Mevcut savaş ve Konsey kodu değiştirilmedi. [Vasal tıkı](../../diplomacy.js#L6848) · [Konsey cezası](../../diplomacy.js#L5000) · [Açılmış cephelerin benzersizlik denetimi](evidence/p62-takip-kayit-savas-cpu0/iz/k1-savas-grafi.json.gz)

### Enerji, Etki ve askerî sonuçlar

Aşağıdaki 180–205 toplamları **kesit gününden sonra açılan cepheleri** sayıyor. Doğal N dünyası kendi başlangıcından ilerliyor. R kendi doğal 180. ay kaydına dönüyor. Ortak R, her kökte aynı donmuş K1 girdisini açıyor.

| Çalışma kökü | Doğal N cephe / Etki | Kendi R cephe / Etki | Ortak R cephe / Etki |
|---|---:|---:|---:|
| K0 / P60 | 1 / 0 | 1 / 0 | 32 / 70 |
| K1 / dar P62 | 32 / 95 | 8 / 45 | 8 / 45 |
| K2 / geniş P61 | 0 / 0 | 0 / 0 | 8 / 45 |

Ödeme sütunu kabul edilmiş savaş hedefi işlemlerinin gerçek Etki düşümüdür. K1'in 188. ayında 2→14 Boyun Eğdirme 0 Etki ve 201. ayında 15→1 Boyun Eğdirme 45 Etki iki kolda da işlendi. 203. ayda N'deki 7→16 ve 10→7 Fetih hedeflerinin 25'er Etki tutarı, **95 − 45** farkını açıklıyor. İkinci işlem ardından savaş engellendi. 204. ay ceza zincirinde savaş hedefi bedeli sıfır. Devlet 9'un o günkü 69 Etki çıkışı defterde ayrı bir `runOp` işlemi (19151). 3→7 çağrılarının ve dört ana cephenin öncesi ve sonrasında tarafların Etki stoku eşit. [Save8 defterindeki tekil Etki çıkışları](evidence/p62-takip-kayit-savas-cpu0/iz/etki-defteri.tsv) · [Tekil hedef işlemleri ve dönem özeti](evidence/p62-takip-kayit-savas-cpu0/iz/ozet-tam.json.gz) · [Her devletin stok ve Etki kesitleri](evidence/p62-takip-kayit-savas-cpu0/iz/enerji-kesitleri.tsv)

Devlet 7'nin kesintisiz kolda 203→204 geçişinde aylık net enerjisi **−259,73 → −584,57**, filo bakımı **710,13 → 1.057,21** ve hareketli filo sayısı **3 → 11**. Aynı iki kesit ve aynı devlet için aylık ticaret ağı üretim katkısı **524,70 → 534,31**. Yüklenen kolda ay 204'te bakım **703,89**, hareketli filo **2**, net enerji **−231,25**. Ticaret ağı katkısı iki kolda da **534,31**. Filo bakımı ikmal mesafesi ve üs durumunu içeriyor. Defter ayrı seyahat faturası üretmiyor. **1 sözleşme ve 6 konvoy** iki kolda da var. Devlet 7 için iki kolun 151 enerji defteri satırı karşılaştırıldı. Ay 204 enerji stoku ve net gelirdeki **353,32** farkın tamamı filo bakım satırında. [K1 N ay 204 Save8 ve defteri](evidence/p62-takip-kayit-savas-cpu0/iz/k1-n/day-6120.save.gz) · [K1 R ay 204](evidence/p62-takip-kayit-savas-cpu0/iz/k1-r/day-6120.save.gz) · [Bakım hesabı](../../main.js#L3760)

Devlet 3'ün 204→205 geçişinde N'de 69 → 59 gemi ve 10.733 → 9.163 filo gücü. R'de 69 → 70 gemi ve 10.733 → 10.868 güç. İki kol da üç koloniyi korudu. N'de ay 240'ta devlet 3'ün 37, 9'un 15 gemisi kaldı. Savaş defteri kök 9→3 cephesine devlet 9 için 27, devlet 3 için 40 gemi kaybı yazdı. 240. ayda devlet 7'nin kolonileri 19 → 33 ve net enerjisi +1.097,53'e çıktı. O tarihte negatif net enerjili 2, 15 ve 19'un stokları sırasıyla **15.569,29**, **11.754,91** ve **249,13**. Negatif net gelir bu kesitte stok tükenmesi anlamına gelmedi. [Ay 180/188/190/201/203/204/205/240 kesitleri](evidence/p62-takip-kayit-savas-cpu0/iz/enerji-kesitleri.tsv) · [K1 savaş defteri ve koloni zaman çizelgesi](evidence/p62-takip-kayit-savas-cpu0/iz/k1-n/son.json.gz)

| Doğal 240 ay | Cephe (toplam / AI başlatıcılı) | Normal AI gemileri | Net enerjisi negatif AI |
|---|---:|---:|---:|
| K0 | 12 / 12 | 1.486 | 0 |
| K1 | 52 / 50 | 1.243 | 3 |
| K2 | 12 / 12 | 1.565 | 0 |

Başlatıcı sayımı önceki P62 raporundaki savaş defteri kuralını kullanır. İnsan devleti 0'ı hedef alan AI başlangıçlı cepheler AI sütununda yer alır. K1'in 52 cephesi 22 ana ilan, 15 federasyon, 9 vasal ve 6 senyör girişi içerir. 204. ayın dört ana ilanı aynı cezadan geldi. [Önceki kural ve yeniden üretilen sonuç](P62-KONSEY-DAR-KABUL0-SONUC.md) · [Üç doğal koşu](evidence/p62-takip-kayit-savas-cpu0/iz/)

### Öneri

`MECHANICAL_BUG` bulgusu aynı başarısız yükümlülük için iki zar ve ikincisinden doğan yaptırımla sınırlı. `BALANCE_ISSUE` için 500/42'nin filo ve gelir farkı açık risk. K1'in genel savaş eğilimi, tek tohumdaki bu yörüngeden ölçülemez. Varsayım gerektiren karşı-olgusal deneylerde yasa, kaynak veya RNG elle değiştirilmedi. Vasal katılımın hangi çağrıyı tek yükümlülük sayacağı ve insan Konsey üyesinin bu yolla savaşa girişi ayrı karar gerektiriyor. [Savaş ve Save8 seçenekleri](P62-TAKIP-KAYIT-SAVAS-CPU0-KARAR-NOTU.md)

## C · 500 sistem CPU kabulü

### Bulgu

Altı teklifli gerçek savaş girdisinde K1/P60 p95 farkı **−%0,06 ve +%2,79**. 64 ilan girdisinde **−%4,49 ve +%5,19**. İki stresin hiçbirinde +%5 üstü gerileme tekrar edilebilir çıkmadı. 64 ilan tek seride sınırı aştığı için kapı **KISMEN**.

### Kanıt

Eski donmuş 500/16, 180. ay girdileri kullanıldı. Node v24.22.1, Linux 6.18.64, AMD EPYC 9V74/KVM ve CPU 0. Her seride girdi başına K0, K1, K2 ve bağımsız ikinci K0 için ayrı, sabit süreçler çalıştı. Dört ısınma, sonra **72 ölçüm/kol/girdi/seri**. Sıra A–B–C–A′ ve tersiydi, ikinci seride girdilerin sırası ters çevrildi. Toplam **1.152 zamanlı tam ay örneği**. Cgroup kısıtlama sayaçları iki seri boyunca değişmedi. Ham dosyalar CPU ve duvar saati ortalama, p50 ve p95 değerlerini, örnek SHA/RNG'lerini ve girdi SHA'larını içeriyor. [Ortam ve ham tekrarlar](evidence/p62-takip-kayit-savas-cpu0/perf/)

| Stres / seri | CPU p95 ms K0 / K1 / K2 / A′ | K1 farkı | K2 farkı | A/A farkı | Eşleştirilmiş K1 medyan farkı |
|---|---|---:|---:|---:|---:|
| Savaş + 6 teklif / X | 2.457,21 / 2.455,72 / 2.383,18 / 2.516,70 | −%0,06 | −%3,01 | +%2,42 | −%0,27 |
| Savaş + 6 teklif / Y | 2.114,73 / 2.173,67 / 1.963,73 / 2.015,99 | +%2,79 | −%7,14 | −%4,67 | −%1,41 |
| 64 ilan / X | 3.174,34 / 3.031,89 / 2.901,56 / 3.118,54 | −%4,49 | −%8,59 | −%1,76 | +%0,43 |
| 64 ilan / Y | 3.075,42 / 3.234,93 / 3.090,31 / 3.166,38 | +%5,19 | +%0,48 | +%2,96 | +%2,65 |

| Stres / seri | CPU ortalama K0 / K1 ms | CPU p50 K0 / K1 ms | Duvar p95 K0 / K1 ms |
|---|---:|---:|---:|
| Savaş + 6 teklif / X | 2.212,78 / 2.212,52 | 2.220,20 / 2.193,27 | 2.503,69 / 2.486,41 |
| Savaş + 6 teklif / Y | 1.898,29 / 1.882,44 | 1.877,86 / 1.869,93 | 2.144,31 / 2.191,03 |
| 64 ilan / X | 2.738,79 / 2.714,92 | 2.697,62 / 2.714,56 | 3.204,88 / 3.086,69 |
| 64 ilan / Y | 2.702,22 / 2.775,36 | 2.650,40 / 2.741,15 | 3.114,48 / 3.343,41 |

Tüm kollar kendi içinde Save8/RNG eşit. K0–A′ her koşuda birebir. K0–K1 RNG dört grupta aynı. 64 ilanda K0–K1 Save8 de eşit. Savaş ve altı teklif Save8'i Konsey kararlarının ayrıldığı iş yükü olduğu için K0–K1 farklı. [Örnek bazında sonuçlar X](evidence/p62-takip-kayit-savas-cpu0/perf/abba-x.json.gz) · [Örnek bazında sonuçlar Y](evidence/p62-takip-kayit-savas-cpu0/perf/abba-y.json.gz)

Savaş girdisinin dört aylık profillerinde K0→K1 medyan `agendaTick` **3,23 → 3,83 ms**, `prepareCouncilVote` **0,49 → 0,15 ms**, `startCouncilVote` **1,60 → 1,40 ms**, `Commerce.aiOpportunityTick` **16,51 → 19,10 ms**, `dealTxBegin` **447,75 → 372,34 ms** (8 → 7 çağrı), `monthTick` **7.817,51 → 7.627,88 ms**. 64 ilanın bir aylık profillerinde fırsat taraması **125,70 → 127,94 ms**, işlem kopyaları **185,46 → 182,05 ms** (iki kolda da üç çağrı), `monthTick` **2.109,91 → 2.128,36 ms**. İç içe maliyetler ayrı ayrı ölçüldü. Profil sonu medyan heap K0/K1/K2, savaşta **147,25 / 126,60 / 109,43 MiB**, 64 ilanda **233,26 / 160,80 / 256,05 MiB**. GC'ye göre sabitlenmemiş dört örnek, kalıcı heap değişimi hakkında sonuç vermiyor. [Fonksiyon ve heap profilleri](evidence/p62-takip-kayit-savas-cpu0/perf/)

### Yorum

A/A farkı **−%4,67 ile +%2,96** arasında. Altı teklifli iş yükünde önceki **+%5,67** sonucu **+%7,22 A/A** ile geldi. Önceki 72 örnekli tekrar **+%4,9857** (A/A **+%0,38**). Bu turda iki tekrar da eşikten daha uzakta ve altında. 64 ilanın iki serisinde p95 yön değiştirdi, eşleştirilmiş medyanlar **+%0,43** ve **+%2,65**. Önceki P62'nin **+%6,11 / −%1,20** ölçümü de aynı belirsizliği gösteriyor. CPU 0'a sabitleme ve sabit örnek sayısı, VM zamanlaması ile GC farklarını ortadan kaldırmıyor. P60'ın P59'a karşı ölçülmüş **+%6,24** borsa riski ayrı kaldı. [Önceki CPU serileri](P62-KONSEY-DAR-KABUL0-SONUC.md) · [Bu tur ortam sayaçları](evidence/p62-takip-kayit-savas-cpu0/perf/ortam.log)

### Öneri

64 ilan için kesin CPU kabulünü etkileyen karar, aynı girdide bağımsız iki güvenilir seride eşik yönü tutarlı olduğunda verilebilir. Bu turda profiller, borsa ve işlem motoru değişikliği için tekrarlanabilir bir maliyet nedeni göstermedi.

## D · Koruma ve regresyon

**PASS.** Bu tur 16 hedefli Node paketi, **376 PASS / 0 kalıcı FAIL**. P61/P62 Konsey 7+7, P60 doğal borsa 20, P59 anlık kaynak kapısı 3, ticaret işlemi 8, Save8 geri alma 48, savaş katkısı 34, PERF.1/.2 4+5, P60/P59 eşdeğerlik 6, siyasi Save8 177, federasyon 10+6, savaş hedefi 13, MP çekirdek ve Konsey 14+14. İlk PERF.2 işlemi yerel `git` alt sürecinde `EPERM` ile 4/1 bitti, aynı test izinli yerel Git çalıştırmasında 5/0 geçti. İki çıktı da saklandı. Konsey doğru önerge, tek oy, yeni kampanya penceresi ve fiziksel teslimat/tek ödeme hedefli denetimlerden geçti. Release manifest 19 dosya doğrulandı. [Hedefli testler ve ham çıktılar](evidence/p62-takip-kayit-savas-cpu0/tests/)

**FAIL.** Save8 semantik süreklilik negatif kontrolü beklenen kasa farkını yakaladı. Bu kontrol, önceki tam Node taramasındaki tarihsel FAIL listesine eklenmedi. [Negatif kontrol](evidence/p62-takip-kayit-savas-cpu0/tests/semantik-kontrol.log)

**NOT RUN.** Bu tur tam Node ve Chromium tekrar edilmedi. Önceki K1 testi kaynak başı `15ebc90534e38fa5b2396569e0cedd9b27319388` ile tam Node **270 paket / 6.984 PASS / 46 tarihsel FAIL / 13 NOT RUN**, yeni FAIL sıfır. Önceki Chromium MP **89/0**, PWA **27/0**, yatay mobil tekrar **18/0**. 500/123'te borsanın 171. ayda açılması ve 525 fiziksel teslimat aynı önceki kanıta ait. p58 geri dönüş `waiting` riski açık. Fiziksel Android, LAN, uzak internet ve canlı Render **NOT RUN**. [Önceki K1 tam kabulü](P62-KONSEY-DAR-KABUL0-SONUC.md)

## E · Kapsam ve kapanış

| Kapı | Durum | Gerekçe |
|---|---|---|
| A · Save8 devamı | **BLOKE** | Kasa ve oyun akışı farkı kanıtlandı. Güvenli düzeltme, ay sınırında geçerli simülasyon anlık görüntüsünün sözleşmesine bağlı. |
| B · Savaş ve enerji | **TAMAM** | 204. ay ceza zinciri ve kaynak etkileri yeniden üretildi. Genel denge riski açık. |
| C · CPU | **KISMEN** | Altı teklifte iki ölçüm sınır içinde. 64 ilan farklı yönlerde ve bir ölçüm +%5 üzerinde. |
| D · Koruma | **TAMAM** | Hedefli testler ve manifest doğrulandı. Tam çalışma zamanı kanıtları sabit K1 başından. |
| E · Kapsam | **TAMAM** | Değişiklikler araştırma araçları, ham kanıtlar, raporlar ve rapor diziniyle sınırlı. |

Ürün kimliği **96h10p58 / MP.8.9b57**, Save8 v8, MP paket 4 ve protokol 1. Yayın kararı **BLOKE**. Teknik devirde tekrar üretim komutları ve sabit kaynaklar var. Uygulama dalının tam son commit'i taslak PR'ın başında yer alır. [Devir](P62-TAKIP-KAYIT-SAVAS-CPU0-DEVIR.md) · [Taslak PR #94](https://github.com/sarsiss12-dot/Star/pull/94) · [Tam dosya listesi](https://github.com/sarsiss12-dot/Star/pull/94/files)
