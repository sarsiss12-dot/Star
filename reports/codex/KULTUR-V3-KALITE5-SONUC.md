# KÜLTÜR-V3-KALİTE.5 · Galaktik Banka

Taban [PR #154](https://github.com/sarsiss12-dot/Star/pull/154) `0b7d8f74300cf6d5e3d8100a9d025dab9da25895`. Görev `47a864379dfacdb9f2dcd7fcb888e13a8c3ce8fa`. İlk doğrulanan motor `fc60d0fa`. Uygulama dalı `codex/stars-kultur-v3-kalite5`, [taslak PR #155](https://github.com/sarsiss12-dot/Star/pull/155). Save8 v8, MP5 yazıcı / MP4+5 okuyucu, protokol 1 ve mevcut kimlik. Fiziksel Android, gerçek LAN/WAN, Render ve özel oyuncu kayıtları NOT RUN.

## Kuruluş ve kullanım

- **Ekonomi → Bankalar / Krediler.** Ticaret Tahkimi (ET3) tamamlayan devlet, kendi mevcut ticaret limanında ortak yapılar kataloğu ve inşaat gemisiyle tek Galaktik Banka kurar. Taban 280 Mineral, 60 Alaşım, 9 ay. Pilot, Ticaret İstasyonu maliyet modelini kullanır. Yerinde liman, mülkiyet ve çatışma/sabotaj kapısı vardır. Tesis liman ya da geçiş hakkı vermez. Mevcut ET3 Etki Teslim Teminatı ayrı çalışır.
- **Bankam.** Sahip kendi ana stokundan fiziksel malı hazineye ayırır. Çekiş yalnız serbest hazineye uygulanır. Ürün, tutar aralığı, toplam faiz, azami vade ve portföy bütçesi mal başına ayarlanır. Bankanın bilinen ilanı, serbest hazineyi veya diğer kredileri açıklamaz. Banka ayarı veya ilanı borç yaratmaz. Kredi isteyen devlet için ET3 gerekmez.
- **Başvurular ve Krediler.** Başvuru, özel teklif, karşı teklif, revizyon, ret ve geri çekme ortak 2A/2B imza tablosundadır. Kredi, konvoy makbuzu, ödeme ve arşiv ayrı yüzeylerdir. Faiz açılışta tahmini, varış ve ödeme kaydı gerçekleşmiş olarak görünür. Erken/kısmi ödeme, af, imzalı uzatma ve isteğe bağlı otomatik talimat mevcuttur.
- Pilot sınırı banka başına 24 canlı kredi, 100 normal veya 12 stratejik tam birimlik tek yük. ortak 256 konvoy ve 30 günlük hat hacmi ayrıca uygulanır. İşlem başına ölçü, fiziksel konvoy türünün sınırını aşamaz. 3/6/12/24 ay, bir veya üç ödeme dönemi. toplam basit faiz %0/%5/%10/%15/%20. Bu değerler geçici.

## Fiziksel ve mali korunum

| Aşama | Kaynak ve hak |
|---|---|
| İki imza | Serbest banka hazinesinden anapara ayrılır, satış ve borç yok |
| Yükleme | Ortak ticaret konvoyu, gerçek rota, yük, liman ve yakıt. Mal ikinci kez stoktan düşmez |
| Tam varış | Borçlunun ana stoğu bir kez artar, sabit alacak açılır |
| Kısmi varış | Mal harcanamaz fiziki bakiyededir. Ayrı iki rızayla o miktarın alacağı açılır. İadede ikinci gerçek konvoy |
| Ödeme | Borçlu stoğu rezervdeyken azalır. Varış gerçek banka hazinesine giriş ve alacak azalışı yaratır |
| Kayıp / iptal | Gerçek kayıp alacağı azaltmaz. Yüklenmemiş rezerv geldiği hesaba döner. Yüklü mal konvoy motoruyla sonuçlanır |

Vade nihai kabul edilmiş teslimden sonraki ilk ay sınırında başlar. İmzalı karşılık aynı malda 1:1, farklı malda Borsa tabanı oranından ödemede yukarı tam birime yuvarlanır. Stratejik işlerde sabit ön teklif hesabı, olağan diplomasi 6 puan / 0,38 normal puan ölçeği. Fiilen açık anapara için gerçek gün × anapara × oran / (ilk vade günleri × 100), payda kalanı taşınır. İlk vade kapanışında kalıntı yukarı tam birime alınır, toplam üst sınır ilk nominal × imzalı oran. Gerçek ödeme önce kazanılmış faiz ve sonra anaparaya işler. Resmî uzatma ödeme gününü değiştirir, ilk faiz bitişini uzatmaz. Ödenmiş ve affedilmiş tutarlar ayrı. Zamanında yüklü ama varmamış ödeme kaydında yükleme ve varış tarihleri ayrıdır. Kapalı tesiste mevcut borç yaşayan alacaklının eski tahsilat hesabıyla normal konvoy üzerinden kapanabilir.

**4B bağımsızlığı.** Şirket deposu ya da tahsis/yol bakiyesi krediye kaynak değildir. Şirketin malı 4B ile gerçekten ana stoğa ulaştıktan sonra standart hazine tahsisini kullanabilir.

## Kontrollü ekonomi ve AI

Normal kısa hat fikstüründe kredi anaparası 20 Mineral. anapara Borsa tabanıyla 28 Enerji. İnşaat bedeli fikstürde 270 Mineral ve 58 Alaşım, ilk gerçek hazine tahsisi 200 Mineral. Faiz ve anapara tablosu ham ölçümde ayrı. Şirket yükü ve standart ticaret fonlaması ayrı çalışır. Normal aynı mallı karşılıklı konvoyda iki fiziksel teslim aynı motorla yapılır. Banka sermayesini bağlayan bir araç olarak faydalı olabilir. Düzenli risk tekrarlanırsa küçük nominal faiz artışı gerçek kaybı karşılamaz. AI’nın rol denetimi kendi malı ve gelirini, açık alacağı, rota kabulünü ve ilişkiyi kullanır. Yapay zekânın bankayı veya krediyi doğal oyunda kendiliğinden başlatması bu fazda devrede değildir.

12/24/60 ay örneği ve ham senaryolar [ekonomi.json](evidence/kultur-v3-kalite5/ekonomi.json).

## Save8, MP ve Faz 6 devri

Kanonik banka, alacaklı `culture.ops` içindeki tek `t:'banka'` kaydı. `site` tesis kuşağı, `next` tekrar kullanılmayan kredi kimliği, `cash` yalnız serbest fiziksel mal. Kredi kimliği `(alacaklı, id)`. `sign` teklif eden, teklif no ve revizyon. `job` tek canlı rezerv veya yük. Ticaret konvoyu `kredi:[alacaklı,id,sefer]` ile bağlı. `receipts` gerçek rezerv/yük/varış/kayıp/iade ve `flows` kalıcı toplamlar. `held` harcanamaz kısmi varış. `delivered/start/due/interestEnd`, `p/earned/paidPrincipal/paidInterest/reducedPrincipal/reducedInterest` onaylı takvim ve açık alacağın kanıtı. Eski #154 okuyucusu yeni kayıt işini açıkça reddeder. Eski çalışma için banka kurulmadan önceki kayıt kullanılır.

MP host mevcut `cultureOp` yolunu kullanır. Borçlu kendi `mpBankDebts` kayıtlarını, alacaklı kendi `mpBank` hesabını, tanıyan oyuncu yalnız `mpBanks` ilanlarını alır. Üçüncü oyuncuya kredi bağı, hazine ve makbuz gitmez. Fiziksel ticaret ve kredi ilişkisi ayrı bağlarla izlenir.

Faz 6 gerektiğinde gerçek teslim ve vade ile `job.requested/loaded`, `receipts.done/target/received/lost/why`, `rev/changes` ve kapanış olgusundan başlayabilir. Bekleyen rezerv, yolda ödeme ve gerçek varış aynı olay değildir. Gecikme şu an bilgi durumudur. Temerrüt süresi, savaş gerekçesi, ihtar, ceza, teminat, haciz ve sigorta devrede değildir.

## Kabul kanıtı

| Koşu | Durum | Kanıt |
|---|---|---|
| Sabit #154 hedefli kontrol | PASS | 4B 20/0 ve 6/0, 4A 13/0, şirket 16/0, 2A 10/0, 2B 9/0, #150 14/0. [Özet](evidence/kultur-v3-kalite5/node-taban-hedefli.txt) |
| Banka hedefli Node | PASS | 14/0. Gerçek kurulum, iki rıza, çapraz mal, ayrılmış kısmi varış, vazgeçme ve geri konvoy, eski okuyucu, AI ve ayna. [Günlük](evidence/kultur-v3-kalite5/node-banka.txt) |
| Chromium MP, KV18 | PASS | KV0, KV1 ve KV18, 3/0. Anapara yolda ve ödeme yoldayken iki yeni oda. 20 Mineral ile 28 Enerji birer kez ulaştı. İki aynanın eşleşmesi ve üçüncü taraf gizliliği doğrulandı. [Ham günlük](evidence/kultur-v3-kalite5/browser-mp-kv18.txt) · [Kredi](evidence/kultur-v3-kalite5/kv18-kredi.png) · [Makbuz](evidence/kultur-v3-kalite5/kv18-makbuz.png) |
| Chromium SP, tam Node, Save8 eşliği, birleşik performans | SÜRÜYOR | Son ölçüm ve açık kabul satırları bu raporun nihai güncellemesine eklenecek. |
