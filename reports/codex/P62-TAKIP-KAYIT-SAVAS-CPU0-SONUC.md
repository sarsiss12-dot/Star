# P62-TAKİP-KAYIT-SAVAŞ-CPU.0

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

180. ay, gün **5.400**, 500 sistem ve 16 AI. Donmuş kayıtta RNG **1.076.757.748**, 199 filo, 1.439 gemi, 23 tersane işi ve açık kontrat/konvoy sıfır. İlk yüklemede üç kök de aynı SHA'yı üretti. RNG, stok, siyasi durum, filo kuyruğu ve savaş defteri birebir. Save8 JSON'da **8.519 alt alan farkı** var, yalnızca `emps` içinde. Bunların 8.300'ü `trade` veya `_trCache` alt alanları. İkinci yazım 11 alt alanı daha değiştirdi. K0/K1/K2 sonuçları iki yazımda da eşit. [Giriş ve eski kesit](evidence/p62-konsey-dar-kabul0/savas-kesiti/) · [Yükleme aşaması ve alan bazlı diff](evidence/p62-takip-kayit-savas-cpu0/yukleme.json.gz)

### Kanıt

Devlet 2, kesit alındığında devlet 13 ile paktını kaybetmiş. `pact[13]=false`, `_trAt=-1`, eski `_trSig=2:2:2:0` ve `luxImport` içinde devlet 13 kaynaklı üç mal hâlâ kayıtlı. Yüklemede `economyTick(true)` mevcut siyasi durumdan gelir ve ticaret ağı hesaplıyor. `refreshLuxury` eski paktın Boşluk Tuzu, cevher ve mercanını temizliyor. Kalkan çarpanı 0,32 → 0,20, aylık net enerji +108,2199 → −60,0222, anlık stok 14.488,4659. Ticaret ağ katsayısı 1,796879 → 0,084231 ve açık sayılan bağlantı 12 → 2. İkinci yükte `empireIncome` artık güncel lüks/modları giriş olarak aldığı için aynı devletin net enerjisi −128,2626 oluyor. Diğer 10 fark hesaplanan alaşım, Etki, bakım ve güç alanlarında. Kayıt anında herhangi bir ek borç yok. Hangi alanın gerçek savaş/kaynak kararını değiştirdiği N/R ölçümüyle ayrılıyor. [Motorun yükleme yolu](../../main.js) · [Gelir ve lüks sırası](../../economy.js) · [Üç kolda ham aşamalar](evidence/p62-takip-kayit-savas-cpu0/yukleme.json.gz)

### Yorum

H1, gerçek durum ve yükleme sırasının ayrıldığı hipotez. H2, kesit, zamanlama ya da gözlemciden kaynaklı yöntem farkı. H3, yalnız türetilmiş sayı/önbellek farkı. İlk yüklemede aynı sürekli stok ve RNG ile farklı hesaplanmış ağırlıkların ortaya çıkması kanıtlandı. Bu aşamadaki sayı farkları savaş sonucu için tek başına kanıt olarak kullanılmadı.

### Öneri

Devam kolu aynen yeniden üretilmeden hibrit eski/yeni önbellek değerlerini saklama veya aylık gün sırasını değiştirme. İlk semantik ayrışmaya dair kesin kanıt gerektirir.

Kesintisiz K1'in yeni 180. ay Save8'i önceki arşivle bayt bayt eşleşti. Yüklenen ve kesintisiz kolun 188. ay RNG'si de aynı. İlk bakılan gövde/filo hareketi kaydında gün 5.426,5'te devlet 2'nin korveti iki kolda aynı filoya birleşti. Kayıtlı filo gücü kesintisiz 176, yüklenen 175. Ardından gün 5.430'da devlet 2'nin enerji defterine kesintisiz kolda −62,5722, yüklenen kolda −131,1526 ve Etki defterine sırasıyla +10,5974 ve +9,8974 yazıldı. Aynı açılış stokundan **68,5804 enerji** ve **0,7000 Etki** farkı oluştu. Devlet 13'te de aynı gün küçük bir net üretim ve federasyon fonu farkı var. Bu miktarlar kasa transferi sırasında oluştuğu için H3 tek başına açıklama olamaz. [İlk filo ve muhasebe farkı](evidence/p62-takip-kayit-savas-cpu0/iz/k1-ilk-muhasebe.json)

İlk ölçülen farklı RNG dönüşü **gün 6.069**, 203. ay sınırından 21 gün önce. Gün 6.068,5 sonunda iki kolda RNG −1.151.002.479. Gün 6.069'da `dailyTick` sonu N'de −1.782.838.149, R'de −583.108.006. Motorun sabit adımıyla bu yarım günde **2 ve 5 RNG çekimi** anlamına geliyor. `structTick`, `colonyBuildTick` ve `autoExploreTick` sonrasındaki okuma bu RNG'leri değiştirmedi. O sırada N ve R sırasıyla 232 ve 233 filo taşıyordu ve henüz cephe sayaçları aynıydı. Tek bir çekim çağrı noktasına veya yalnız bir stok miktarına nedensellik atfedilmedi. Aylık ilk RNG ve cephe farkı gün 6.090. [Yarım günlük ham iz ve çapraz gözlemci](evidence/p62-takip-kayit-savas-cpu0/iz/k1-savas-grafi.json.gz)

Aynı K1 R, taze genesis çıktısıyla ve eski arşiv girdisiyle tekrarlandı. Gözlemcisiz R dahil 181–205 arasındaki 25 ayın Save8 ve RNG sonuçları birebir. İkinci normalleştirmeden başlayan R2, açılış JSON SHA'sı farklı olsa da 181–205 arasında ilk R ile yeniden birebir. Dolayısıyla **ilk yüklemenin semantik farkı H1**, ilk ve ikinci normalleştirme arasındaki 11 geçici alan farkı ise bu kesitte **H3**. H2 için aynı tohum, gün sınırı, Save8 girdi SHA'sı, adım programı ve bare eşitliği doğrudan karşılaştırıldı. Negatif süreklilik denetimi 5.430. gün **14.425,8937 ≠ 14.357,3133** enerji stoku farkıyla beklenen FAIL'i verdi. [R](evidence/p62-takip-kayit-savas-cpu0/iz/k1-r/) · [R2](evidence/p62-takip-kayit-savas-cpu0/iz/k1-common-r2/) · [R bare](evidence/p62-takip-kayit-savas-cpu0/iz/k1-common-bare/) · [Negatif denetim](evidence/p62-takip-kayit-savas-cpu0/tests/semantik-kontrol.log)

Yerel bir düzeltme için geçerli Save8'de hangi hesaplanmış alanların bir sonraki AI, filo ve üretim adımına yetkili girdi olduğu kararlaştırılmalı. Birden fazla ekonomi ve filo alanı etkilendi, lüksün ne zaman güncelleneceği kesintisiz oyunun siyasi zamanlamasını da belirliyor. Bu kapsamda uygulama kararı alınmadı. [Karar notu](P62-TAKIP-KAYIT-SAVAS-CPU0-KARAR-NOTU.md)

## B · 500/42 savaş zinciri

### Bulgu

**REPRODUCED ve SAVE_EFFECT.** Sabit K1 ile kesintisiz oyun 204. ay zincirini yeniden üretti. Gözlemcili ve bare K1 ortak 31 ayın her birinde aynı Save8 SHA ve RNG verdi. Ay 205'te bütün cephe satırları da aynı. Aynı dünya 180. ayda kaydedilip yüklendiğinde, ay 204'e kadar aynı zinciri kurmadı. Kesintisiz K1 240. ayda yeniden **50 AI savaş bağı**, 1.243 gemi ve net enerjisi negatif üç AI (2, 15, 19) üretti. [K1 kesintisiz 240 ay](evidence/p62-takip-kayit-savas-cpu0/iz/k1-n/) · [Gözlemcisiz 205 ay](evidence/p62-takip-kayit-savas-cpu0/iz/k1-n-bare/)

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

K1'in 172. ay Savaş Yasağı, devlet 7'nin korunmasının siyasi önkoşulu. 203. aydaki 7→16 savaşı ile 204. aydaki mükerrer vasal girişimi, yaptırımın yakın nedenleri. Yükleme bu önceki savaşın gerçekleşmediği bir yörünge üretti ve zincir oluşmadı. 172. ay kararıyla 240. ay enerji/filo farklarının tamamı arasında tek yol kanıtlanmadı. K0/P60 ortak Save8 kesitinde ay 205'e kadar 32 cephe ve 70 Etki, K1'de 8 cephe ve 45 Etki bildirildi. Bu ayrı kesitler doğal 204. ay sayısına eklenmedi.

**Mekanik karar gerekiyor.** Gün 6.120'de aynı çift için iki kabul edilmiş cephe veya iki ödeme yok. Bununla birlikte aynı vasallık yükümlülüğü iki çağrıyla ayrı Konsey zarı atıyor. İkinci zar, reddedilen ilanın cezasını ve gönüllü oyuncu komutu olmadan devlet 0'ın savaşa sokulmasını tetikliyor. Bu, kabul edilmiş savaş kaydının mükerrerliği değil, başarısız çağrının birikimli sonucu. Mevcut savaş ve Konsey kodu değiştirilmedi. [Vasal tıkı ve savaş yasağı sırası](../../diplomacy.js) · [Açılmış cephelerin benzersizlik denetimi](evidence/p62-takip-kayit-savas-cpu0/iz/k1-savas-grafi.json.gz)
