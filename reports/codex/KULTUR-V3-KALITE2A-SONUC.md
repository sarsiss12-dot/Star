# KÜLTÜR-V3-KALİTE.2A · Güvenli sözleşme altyapısı ve kültür puanı çarpanı · Sonuç

**Karar: KISMEN.** Sözleşme altyapısı ve puan çarpanı çalışıyor; teknik kapılar geçti. Açık kalanlar: kaynak rezervini henüz hiçbir oyun mekaniği kullanmıyor (yalnız testte sınandı; ilk kullanıcısı şirket ya da banka fazı olacak), sınır değerleri geçici (§6), fiziksel Android, LAN/WAN ve Render denenmedi.

Taban PR #147 @ `b36f789b`. Dal `codex/stars-kultur-v3-kalite2a`, taslak [PR #148](https://github.com/sarsiss12-dot/Star/pull/148), #147 dalına. Kimlik 96h10p58m2sb1 / MP.8.9b57m2sb1 / Save8 v8 / protokol 1 aynı. Yeni kültür düğümü, şirket, banka, sentez ya da nihai yetenek açılmadı. Yayın, ZIP, merge ve Render yok. Bitiş SHA'sı teslim mesajında.

## 1. Bulunan ve düzeltilen hatalar

| Hata | Çözüm |
|---|---|
| **Öneri numarası yinelenebiliyordu.** Bir öneri kapanıp aynı yarım gün içinde yenisi açılınca yeni öneri aynı numarayı alıyordu. Yolda kalmış eski bir multiplayer onayı, görülmemiş yeni öneriyi imzalayabilirdi. #147 kodunda aynı numara yeniden üretildi (30720 → 30720) | Numara artık kapanmış önerileri de sayar ve hep büyür. 41 ardışık öneride yineleme yok |
| Genel kültür ekranında bir yanıt reddedilince nedeni görünmüyordu | Neden ekranın üstünde yazar |
| Talebi kabul eden devlet, ültimatom teknik nedenle uygulanamayınca da 12 ilişki kaybediyordu | Ceza yalnız ret, süre dolumu ve geri çekmede |
| Son imza sırasında anlaşma bozulursa yanıtlayan misafir "iletildi" görüyordu | Misafir gerçek nedeni görür |

## 2. Ortak sözleşme altyapısı

Yeni motor yazılmadı. Kültürün çok taraflı masası (gündem, barış masası, güvence, temsilcilik, tedarik, aracılık, teminat…) ortak katman oldu; uygulama mevcut anlaşma motorunun işlem / geri alma yolunu kullanıyor. Şirket ve banka bu katmana yeni sözleşme türü olarak eklenecek.

| İstenen | Davranış |
|---|---|
| Kimlik ve revizyon | Her önerinin yinelenmeyen numarası ve şart sayısı var |
| Çok taraflı imza, kabul, ret, iptal, süre | Bugünkü türlerde en çok 4, altyapıda 24 imzacıya kadar sınandı. Bir imzacı reddedince öneri hemen kapanır. Yeni **Geri çek** düğmesi eklendi |
| Şart değişince onay düşer | Yeni **Şartı değiştir** düğmesi: numara aynı kalır, bütün onaylar sıfırlanır, son gün uzamaz, gönderme bedeli yeniden alınmaz. Taraf ya da konu değişmez; bunun için yeni öneri gerekir. Eski şarta verilmiş yanıt "Şartlar değişti" ile reddedilir ve iz bırakmaz |
| Rezervasyon, ödeme, iade | Ödemeli türde her tarafın payı imza anında stoğundan ayrılır. İmzada alıcıya bir kez geçer; ret, geri çekme, süre, elenme ve şart değişiminde sahibine bir kez döner. Yalnız Etki ve araştırma; mallar bugünkü kural gereği yalnız konvoyla taşınır |
| Mükerrer ödeme ve eski emir | Kapanan önerinin sonucu makbuzda kalır (devlet başına son 16). Yinelenen emir iş yapmaz, "imzalandı", "reddedildi" gibi sonucu söyler; sonucu yalnız taraflar öğrenir |
| Uygulamadan önce yeniden doğrulama | Son imzada koşullar, rezerv tutarı ve öteki yapay zekâ imzacıların kararı yeniden bakılır. Vazgeçen yapay zekânın onayı düşer, payı döner, öneri açık kalır |
| Ya hepsi ya hiçbiri | İmza sırasında hata çıkarsa dünya, stoklar ve zar önceki hâline döner; rezerv iade edilir |

**Şartı değiştirilebilen türler:** ortak gündem, barış masası, transit / ambargo kararı, ticaret ortaklığı, ültimatom, temsilcilik, kira yenileme, aylık tedarik, aracılık. **Yalnız geri çekilebilenler:** güvence, teminat, yaptırım, barış konferansı, heyet; bunlarda taraflar dışında değişecek şart yok. Geri çekilen ültimatom, süresi dolan gibi ilişkiyi 12 düşürür; yoksa bedelsiz tehdit aracı olurdu.

Tanınmayan sözleşme türü taşıyan kayıt sessizce silinmez, gerekçesiyle reddedilir.

## 3. Kültür puanı çarpanı

Galaksi ayarlarında, yalnız kültür açıkken: 0,25× · 0,5× · **1× (varsayılan)** · 1,5× · 2× · 3× · 5×.

- Aylık geliri, Medeniyet büyümesini ve olay ödüllerini aynı yerde çarpar. Oyuncu ve yapay zekâ aynı koddan geçer; bedel ve süre değişmez.
- Çeyrek puanlar yuvarlanmadan birikir; ekranda virgülle yazılır (4,5 puan). Üst çubuk tam sayı gösterir.
- Multiplayer'da yalnız host seçer; lobide herkese görünür, misafir değiştiremez, kayıt paketi ve yeni oda korur.
- 1× kayda yazılmaz; alanı olmayan eski kayıt 1× sayılır.

Doğal hız (`orta` galaksi; 8 AI, tohum 22, 120 ay; tek oyun, ortanca devlet):

| Çarpan | Kazanılan puan | Gelişme, ay 60 | Gelişme, ay 120 | Harcanmayan puan |
|---|---:|---:|---:|---:|
| 0,25× | 243 | 2 | 3 | 49 |
| 1× | 977 | 6 | 11 | 145 |
| 2× | 2.024 | 12 | 12 | 1.154 |
| 5× | 5.080 | 12 | 12 | 4.210 |

2× ve üstünde yapay zekâ bugün alabildiği gelişmeleri yaklaşık ay 60'ta (5×'te ay 30 dolayında) bitiriyor, sonra puan birikiyor. Kalan zirveler ve sentezler açılana kadar yüksek çarpanın geç oyunda etkisi yok.

## 4. Testler

| Koşu | PASS | FAIL | Not |
|---|---:|---:|---|
| Yeni motor testi `kultur_v3_kalite2a_test.js` | 10 | 0 | numara, revizyon, rezerv, geri alma, yeniden doğrulama, mükerrer emir, kayıt, çarpan |
| Yeni multiplayer testi `_mp_test.js` | 5 | 0 | host ayarı, yetki, gizlilik, paket, imza hatasının bildirilmesi |
| Tam Node, 356 paket | 7.708 | 104 | 104'ü de #147'de aynı; **yeni FAIL yok** |
| Kültür **kapalı** eşitlik | 98 | 0 | aylık nokta, iki dünya (biri özel materyalli). Save8 ve RNG #147 ile bayt eşit |
| Kültür **açık, 1×** eşitlik | 136 | 0 | aylık nokta, dört dünya. Zar ve bütün alanlar aynı; tek fark yeni makbuz alanı (birinde 22 kapanmış öneri) |
| Chromium tek oyunculu | 103 | 0 | yeni ekranlar 10 (800×360 ve 844×390, düğmeler ≥44 px, taşma yok); Konsey 10, olaylar 11, kültür 14, ağaçlar 14, portal 12, koalisyon 5, ticaret 27 |
| Yerel multiplayer `KV`, `KN`, `CB`, `E` | 27 | 0 | yeni KV14: host 1,5× seçer; öneri, onay, şart değişimi, kopma, yeni oda, tek imza; altı bayat / yetkisiz / uydurma emir iz bırakmadı |
| `browser-mp73`, MP `BZ` | 9 | 5 | FAIL'ler (A1, A2; BZ2–BZ4) #147'de aynı vakalarda |

**Gizlilik:** makbuz, rezerv ve revizyon yalnız öneri sahibinin aynasına gider; imzacı yalnız kendi ödeyeceği payı görür; taraf olmayan hiçbir şey almaz.

**Hız** (aynı kayıt, #147 ile sıra değiştirerek, toplam ay süresi): 100 sistemde 24'er aylık üç kayıt −%1,0, −%0,3 ve +%1,4; ağır 500 sistemlik kayıtta yalnız 4 ay +%2,2. Hedef +%5 altıydı. O ağır kayıtta bir ay iki sürümde de yaklaşık 18 saniye sürüyor; bu fazdan önce de böyleydi. 500 sistem için örnek azdır.

Ham kayıtlar: [eşitlik, çarpan, hız, Chromium](evidence/kultur-v3-kalite2a/testler.txt). Ekran görüntüleri aynı dizinde.

**NOT RUN:** fiziksel Android, LAN/WAN, canlı Render, özel oyuncu kayıtları (SAV), insanın oynadığı uzun oyun, gerçek bir ödemeli sözleşme türünün oyun içi kabulü.

Bilinçli güncellenen eski test: `kultur_v3_agaclar3_test.js` DK (reddedilen öneri artık hemen kapandığı için vaka, sınadığı kaydı açık tutan başka bir yanıtla kuruluyor).

## 5. İmza maliyeti

Son imza: yeniden doğrulama, geri alma kopyası ve ödeme birlikte, ortanca milisaniye (`maliyet.cjs`, 7 örnek):

| İmzacı | 100 sistem, taraf kapsamı | 100 sistem, tam kapsam | 500 sistem, taraf kapsamı | 500 sistem, tam kapsam |
|---:|---:|---:|---:|---:|
| 2 | 16 | 48 | 20 | 69 |
| 4 | 17 | 46 | 23 | 73 |
| 16 | 29 | 48 | 41 | 72 |
| 24 | 39 | 47 | 47 | 81 |

Bu maliyet imza başına bir kez ödenir, aylık değildir; öneri açmak 0,2 ms. Yalnız taraflara yazan sözleşme "taraf kapsamı" kullanır ve kapsam dışına yazmadığı testle kilitlidir. Hata olup geri alınırsa süre yaklaşık iki katıdır.

## 6. Geçici değerler

| Değer | Neden | Kesinleşme |
|---|---|---|
| En çok 12 şart değişikliği | Federasyon kuruluşundaki mevcut sınırla aynı | Şirket / banka fazı |
| Devlet başına son 16 makbuz | Kaydı küçük tutar; daha eski emir "açık değil" yanıtı alır, yine iş yapmaz | Şirket / banka fazı |
| Bugünkü türlerde 4 imzacı | Mevcut kural; türe göre yükseltilir | Türün kendi fazı |

## 7. Teknik not

- `economy.js` "KÜLTÜR-V3-KALİTE.2A" bloğu. Yeni sözleşme türü = `cultureTable(anahtar, {parties, rec, v, why, agree, sign, …})` + isteğe bağlı `terms` (değişebilen alanlar), `pays` (ödeme listesi), `tx` (`'deal'` / `'own'` / tam), `max`. Birden çok yazma `cultureAtomic` içinde yapılır.
- Emirler: `yanit [öneren, no, 0/1, rev]`, `revize [no, rev, …]`, `geri_cek [no]`. `rev` yoksa 0 sayılır. Kayda alan yalnız kullanılınca yazılır: `culture.rc`, iş kaydında `rev` ve `esc`, `cfg.cultureMul`.
- Geri alma: #147 kodu 1× kaydı makbuz ve revizyonla birlikte açar (sınandı). Çarpanlı kayıtta #147 çarpanı yok sayar; çeyrek puan içeriyorsa kaydı açmaz.

## 8. Açık görevler ve yol haritası

1. **Borsa gündemi:** Konsey kuruluyor ama Borsa on oyunun birinde açılıyor; gündem sırası incelenmedi.
2. **AI portal gemisi kaynak planlaması:** maden, alaşım ve enerjiyi birlikte biriktiren hedef gerekiyor.
3. **Kültür yeteneklerinin ekonomik verimliliği:** getirilerin bedellerini karşılayıp karşılamadığı ölçülmedi; çarpan bu ihtiyacı büyütür.

[Uygulama planı](KULTUR-V3-KALITE-PLAN0-UYGULAMA-PLANI.md) ve [genel yol planı](../../ILERI-GELISTIRME-PLANI.md) güncellendi. **Sıradaki faz: 2B, bildirim, muhasebe ve yetki görünümleri**; ardından şirketler. Sentezler en sonda; multiplayer sohbet askıda.
