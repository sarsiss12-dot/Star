# KÜLTÜR-V3-KALİTE.1B · AI kültür seçimi ve stratejik ilerleme · Sonuç

**Karar: KISMEN.** AI artık kendi durumuna göre kültür seçiyor, uzmanlaşıyor ve ilerlemeyi sürdürüyor; Konsey davet hataları kapandı; teknik kapılar geçti. Açık kalanlar: Borsa on yeni oyunun yalnız birinde açıldı, AI portal gemisini hiç yapmadı (§4), katsayılar geçici (§6), fiziksel Android, LAN/WAN ve Render denenmedi.

Taban PR #146 @ `36f60bb1`. Dal `codex/stars-kultur-v3-kalite1b`, taslak [PR #147](https://github.com/sarsiss12-dot/Star/pull/147), #146 dalına. Kimlik 96h10p58m2sb1 / MP.8.9b57m2sb1 / Save8 v8 / protokol 1 aynı. Yeni kültür düğümü, sentez ya da mekanik açılmadı. Yayın, ZIP, merge ve Render yok. Bitiş SHA'sı teslim mesajında.

## 1. Konsey düzeltmeleri

| Sorun | Çözüm |
|---|---|
| Süresi dolan davetteki kabul, ay başı temizliğine kadar geçerli sayılıyordu | Süre dolduğu anda kabul sayılmaz, davet yanıtlanamaz; ekran kapalı gösterir ve yeniden davet açılabilir. Son gün hâlâ geçerlidir |
| Geri çekilip yeniden açılan davete, yoldaki eski multiplayer yanıtı yazılabiliyordu | Her çağrının giderek büyüyen numarası var (`n`). Yanıt gördüğü numarayı taşır; eskiyse "Davet yenilendi" ile reddedilir ve iz bırakmaz. Aynı gün yeniden açmada, süre dolunca ve kayıt silindikten sonra da numara büyür. Eski kayıttaki numarasız çağrı çalışmaya devam eder |
| AI'nın zorunlu 60 ay beklemesi | **Kültür açık** galakside bekleme de %18 aylık zar da kalktı. AI oyuncuyla aynı kapıdan geçer (hak, 2 temas, 350 Etki, 2 gönüllü). Zamanı kararı belirler: diplomasi eğilimi, uzun vadeli hedef, savaş, başkent tehdidi, kritik ekonomi, gönüllü sayısı. Yalnız Etkisi eksik kalan kararlı AI, gizli operasyon ve istihbarat paktı harcamasını erteler |

Kültür **kapalı** galakside eski takvim bilerek korundu: isteğinizdeki kapalı dünya eşdeğerliği ile çelişiyordu.

## 2. AI nasıl seçiyor

Her uzmanlaşma için bir puan hesaplanır. Girdiler: kişilik eğilimleri (savaş, yayılma, bilim, ekonomi, diplomasi, savunma, casusluk), etik, uzun vadeli hedef, süren savaş ve gidişatı, görünen tehdit, limanlar ve paktlar, kaynak ve enerji açığı, yer kalıp kalmadığı, toprağın yayılımı, asteroit ve tersaneler, bilinen teknolojiler. En iyi uzmanlaşmanın ağacı ilk yoldur.

- **Sıra:** giriş → ortak → uzmanlaşma → iki zorunlu → (Boyutsal Fizik'te portal işe yarıyorsa BB4) → ikinci yol → isteğe bağlılar. Uzmanlaşma, sırası geldiğinde o günkü duruma göre yeniden değerlendirilir.
- **Birikim:** sırası gelen gelişmenin puanı ayrılır; ikinci yola yalnız artan puan gider.
- **Sınırlar:** en çok iki ağaç, ağaçta bir uzmanlaşma. Kilitli gelişme, BB4 dışındaki zirveler ve sentezler hiç denenmez. Özel materyal kapalıyken Egzotik Fizik elenir, açıkken uygun AI seçebilir. Arındırıcı ve diplomasisi olmayan türler ticaret ağı ve diplomasi yolu almaz.
- **Hile yok:** puan yalnız aylık gelirden ve ödüllerden gelir; satın alma ve komutlar oyuncunun kapısından geçer. Rakiplerin kültürüne bakılmaz, zar çekilmez, kayda alan eklenmez.

### Eldeki yeteneklerin sınırlı kullanımı

Ayda en çok iki komut, kendi stoğundan ve rezervi koruyarak: üretim partisi, zincir hedefi, tersane gövdesi, montaj, ikmal kargosu, savaşta aksatma ve ağ planı, soruşturma, ortak gündem, barış masası, tek warp, vardiya (enerji krizinde). İstenen kültür tesisi olağan inşaat aramasına girer; barışta, düşman komşu yokken ve asgari donanma ayaktayken alaşımı ayrılır. Boş İnşaat Gemisi etüt edip habitat kurar.

## 3. Doğal kampanyalar

On iki yeni oyun, insan yok, `research/kultur-v3-kalite1b/dogal.cjs`: 500 sistemde 16 AI (tohum 11, 22, 404 ile 120 ay; tohum 61 ile 90 ay) ve 100 sistemde 11 AI (tohum 7, 11, 22, 23, 61, 404 ile 120 ay; 7 ve 61 ayrıca 240 ay). Tohum 404 ile 500 sistemdeki 61'de özel materyal açıktı. Ayrılıkçı devletler dahildir.

| Ölçüm | #146 | Bu sürüm |
|---|---:|---:|
| Kültür seçen devlet | 0 | 170'in 168'i |
| Devlet başına gelişme | 0 | 10,9 |
| 120 ayda kazanılan puanın harcanan payı | %0 | %84 |
| Kayıt doğrulaması | — | 12 oyunun 12'si geçti |

Seçim yapmayan iki devlet, oyunun sonuna doğru doğan ve ilk gelişmeye (40 puan) henüz yetişmeyen ayrılıkçılardır (12 ve 24 puan).

**Ağaçlar** (90–120 aylık oyunlar; bir devlet iki ağaç seçebilir):

| | Ekonomi | Askerî | Bilim | İnşaat | Diplomasi | İstihbarat |
|---|---:|---:|---:|---:|---:|---:|
| 500 sistem, 72 devlet | %39 | %40 | %36 | %35 | %24 | %18 |
| 100 sistem, 72 devlet | %47 | %43 | %33 | %26 | %29 | %17 |

**Uzmanlaşmalar** (on iki oyun; ilk yol + ikinci yol): Sanayi Finansmanı 45, Saldırı Doktrini 45, Boyutsal Fizik 38, Mega Endüstri 36, Arabuluculuk 31, Ticari Temsil 31, Bölgesel Savunma 22, Örtülü Müdahale 20, Yörünge Yerleşimleri 18, Siyasi Hegemonya 14, Sentetik Zekâ 12, Hayalet Ağ 8, Egzotik Fizik 5 (yalnız özel materyal açıkken). 62 ayrı çift çıktı; en sık çift 11 devlette.

**Tempo** (ortanca ay): giriş 13, uzmanlaşma 32–36, ilk yolun ikinci zorunlu gelişmesi yaklaşık 54–61, ikinci ağaç yaklaşık 57, isteğe bağlılar 99–111. 240 ayda puanın %43'ü harcandı; açık gelişmeler bitince puan birikiyor. Kalan zirveler açılana kadar bu beklenir.

**Gerçek kullanım:** 551 komut (üretim partisi 360, ortak gündem 68, zincir hedefi 40, soruşturma 40, aksatma 18, barış masası 11, tersane gövdesi 7, ağ planı 6, tek warp 1), 62 kültür tesisi (Modüler Döküm 26, Yıldız Kolektör Alanı 16, İkmal Deposu 11, Asteroit Haddehanesi 6, Yörünge Gemi Havuzu 2, Navigasyon Merkezi 1) ve yalnız 240 aylık oyunlarda 10 habitat. Kullanım üretim partisine yığılı; montaj, ikmal kargosu ve vardiya doğal oyunda hiç kullanılmadı.

İlk katsayılarda dağılım dengesizdi (ekonomi %61, istihbarat %8). İkinci deneme Ticari Temsil'e yığıldı ve bırakıldı. Yukarıdaki tablo üçüncü ve son sürümün.

## 4. Konsey, Borsa ve BB4

| Oyun | Konsey, bu sürüm | Borsa |
|---|---:|---|
| 100 sistem, tohum 11 | ay 35 | yok |
| tohum 404 (özel) | ay 47–48 | yok |
| tohum 7 | ay 54 | yok |
| tohum 23 | ay 54 | yok |
| tohum 61 | ay 61 | yok |
| tohum 22 | ay 65 | **ay 116** |
| 500 sistem, tohum 61 / 11 / 404 / 22 | ay 40 / 54 / 56 / 71 | yok |

- **Konsey öne geldi:** ay 35–71. KALİTE.1A'nın farklı boydaki yedi oyununda ay 64–100 arasındaydı; birebir eş koşu değildir. On oyunun hiçbiri ay 100 kongresini beklemedi. Kurucuların hakkı altı oyunda D0'dan, dördünde Pasifist etikten geldi.
- **Borsa on oyunun birinde açıldı** (KALİTE.1A'da hiç). Konsey 18 ayda bir oturum yapıyor ve ilk oturum Ticaret Standardı'na ayrılı; sonraki oturumları çoğunlukla Savaş Yasağı ve Parya kararları alıyor. Gündem sırası bu fazda değiştirilmedi.
- **BB4:** 120 ayda alan yok. 240 aylık iki oyunda üç AI bitirdi (ay 158, 166, 231), biri sürdürüyordu. Küçük ve bitişik topraklarda AI portalı ay 84'ten önce değerli bulmuyor.
- **Portal gemisi yapılmadı.** Gemi özel materyalsiz 3.600 maden, 2.400 alaşım, 6.000 enerji istiyor; BB4 alan dört AI'nın üçünde maden ve alaşım yüzlerde kalıyor. Alaşımı biriktiren bir aday (önceki katsayılarla) denendi: BB4 sonrası 90 ayda gemi yine çıkmadı (maden de birikmedi) ve donanma alımı yıllarca durdu. **Aday reddedildi**, koda girmedi. Gerçek çözüm maden, alaşım ve enerjiyi birlikte planlayan stok hedefidir (dallara özel AI fazı).

## 5. Testler

| Koşu | PASS | FAIL | Not |
|---|---:|---:|---|
| Yeni motor testi `kultur_v3_kalite1b_test.js` | 13 | 0 | davet süresi, çağrı numarası, Konsey kararı, seçim, sınırlar, kilitli düğüm, özel materyal, rezerv, zar ve kayıt |
| Yeni multiplayer testi `_mp_test.js` | 4 | 0 | eski ve sahte yanıt, host yetkisi, gizlilik |
| Tam Node, 354 paket | 7.693 | 104 | 104'ü de #146'da aynı; **yeni FAIL yok** |
| Kapalı kültürde eşitlik | 284 | 0 | aylık nokta; dört dünya (45, 80, 100 sistem; biri özel materyalli). Save8 ve RNG #146 ile bayt eşit |
| Chromium tek oyunculu | 79 | 0 | Konsey ekranı 10, olay kartları 11, kültür 14, portal 12, koalisyon 5, ticaret 27 |
| Yerel multiplayer `KN`, `CB`, `KV`, `E` | 26 | 0 | Konsey 5, Konsey oyu 3, kültür 12, olaylar 6 |
| `browser-mp73`, MP `BZ` | 9 | 5 | FAIL'ler (A1, A2; BZ2–BZ4) #146'da aynı vakalarda; Konsey vakaları PASS |

**Hız** (kayıttan 6 ay, `maliyet.cjs`): yeni işlevlerin payı kültür açık 100 sistemde %0,5 (ay başına 5,3 ms), 500 sistemde %0,3 (51 ms); kültür kapalıyken %0,1 ve altı. Aynı kayıttan #146 ile toplam ay süresi (`toplam-ay.cjs`): AI'ların kültür almış olduğu iki geç oyunda (100 sistem, 24'er ay) ortanca +%0,8 ve +%1,7, toplam +%5,1 ve +%1,4; 100 sistemlik kayıtta (12 ay) toplam −%2,5; ağır 500 sistemlik kayıtta (yalnız 2 ay) −%2,9. O ağır kayıtta bir ay iki sürümde de yaklaşık 17 saniye sürüyor; bu fazdan önce de böyleydi. Dünyalar biraz ayrıştığı için bunlar kaba karşılaştırmadır.

Ham kayıtlar: [kampanya özeti](evidence/kultur-v3-kalite1b/kampanya.txt) · [Konsey ve Borsa](evidence/kultur-v3-kalite1b/konsey-borsa.txt) · [Chromium, eşitlik, hız](evidence/kultur-v3-kalite1b/testler.txt).

**NOT RUN:** misafir aynası süresinin yeniden ölçümü, fiziksel Android, LAN/WAN, canlı Render, özel oyuncu kayıtları (SAV), insanın oynadığı uzun oyun, 500 sistemde 240 ay.

Bilinçli güncellenen eski testler: `kultur_v3_kalite1a_test.js` K7 (60 ay beklemesi artık yalnız kapalı kültürde), `kultur_v3_kalite1a_mp_test.js`, `KN` hazırlığı ve `browser-kultur-v3-kalite1a-sp.cjs` (yanıt çağrı numarası taşıyor), `kultur_v3_cekirdek_test.js` T12 (seçim yapılmayan dünyayı ölçtüğü için AI seçimi o vakada kapatıldı).

## 6. Geçici değerler ve açık işler

| Değer | Neden | Kesinleşme |
|---|---|---|
| Dal puanı katsayıları, taban düzeltmesi ve 0–0,22 kişisel fark | İlk ölçümde AI'ların %61'i ekonomi, %8'i istihbarat yolundaydı; taban, ortalamaları eşitler | Genel denge fazı |
| Konsey kararı eşiği 0,8 | Diplomasi eğilimi 0,5 altındaki AI'yı dışarıda bırakan eski tercihle uyumlu | Genel denge fazı |
| Rezervler (200 maden, 50 alaşım, 260 enerji, 60 Etki), tesis için donanma eşiği %15 | AI'nın olağan alaşım stoğu 30–120 olduğundan daha yüksek rezerv tesisi hiç kurdurmuyordu | Dallara özel AI fazı |

Sonraki fazlara bırakılanlar: takas, akü, komuta iskelesi ve harekât, bölge istasyonları, yıldız topu, öncü filo, özel kültür gemileri, oyuncuya ortak gündem / masa önerisi, portal gemisi için stok planı.

## 7. Teknik not

- `ai.js` "KÜLTÜR-V3-KALİTE.1B" bloğu: `aiCultureFacts / Scores / Best / Pick / Turn`, `aiCultureWants / Alloy`, `AI_CULTURE_ACTS`, `aiCultureBuilder`; Konsey `aiCouncilWill / Saving / aiFoundCouncilByChoice`. Kapalı dünyada hepsi başta döner.
- `diplomacy.js`: `councilCallLive`, `councilCallNo`, `councilInviteReply(e, kurucu, kabul, no)`. Host emri `councilReply` artık `no` ister; host ve misafir aynı sunucudan aynı sürümü alır, eski biçim reddedilir. Protokol numarası değişmedi.
- Geri alma: #146 koduna dönülürse çağrı numarası yok sayılır, AI'nın aldığı kültür geçerli kalır ama ilerlemez.

## 8. Yol haritası

[Uygulama planı](KULTUR-V3-KALITE-PLAN0-UYGULAMA-PLANI.md) ve [genel yol planı](../../ILERI-GELISTIRME-PLANI.md) güncellendi. **Sıradaki faz: 2A/2B, ortak teklif, işlem ve yetki altyapısı.** Sentezler en sonda; multiplayer sohbet askıda.
