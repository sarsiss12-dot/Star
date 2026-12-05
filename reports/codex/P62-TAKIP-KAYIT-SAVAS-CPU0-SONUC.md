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
