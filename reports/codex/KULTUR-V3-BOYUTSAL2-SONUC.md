# STARS · KÜLTÜR-V3-BOYUTSAL.2 sonuç

**Sonuç: KISMEN.** BB4 Boyutsal Portal Gemisi açıldı. Oyuncu pahalı, tek kullanımlık bir gemiyle iki bilinen sistem arasında kalıcı portal kuruyor; bütün devletlerin filoları portaldan elle geçebiliyor. Kültür ağacında 77 düğümün 63'ü açık (64 normal düğümün 62'si, 13 nihai gücün 1'i). Teknik kapılar geçti. Bedel, denge, doğal kampanya ve saha kabulü açık.

Taban PR #141, `bbf3ce80`. Dal `codex/stars-kultur-v3-boyutsal2`. Ürün commit'leri `904d675d` (motor, ekran, çok oyunculu yol) ve `1dfcf48d` (hazırlık sayacının yeri). Kimlik, Save8 v8, MP paketi ve protokol aynı. Birleştirme, yayın ve Render dağıtımı yok.

## 1. Oyuncu ne yapıyor

1. **BB4'ü benimser.** BB1 ve BB2 gerekir, BB3 gerekmez. 300 kültür puanı, 18 ay.
2. **Gemiyi üretir.** Tersanede "Boyutsal Portal Gemisi". Warp Drive araştırılmış, Navigasyon Merkezi çalışıyor olmalı. Bedel bir kez, sipariş anında ödenir.
3. **Portalı açar.** Filo panelinde `Portal Aç`, sonra haritada çıkışa dokunur. Özet penceresi girişi, çıkışı, 45 günü ve portalın kapatılamayacağını yazar. Ek bedel yoktur.
4. **Bekler.** İki uçta turuncu uyarı ve kalan gün herkese görünür. Gemi yerinde kalmalıdır.
5. **Geçer.** Portal açılınca gemi harcanır. Uçtaki herhangi bir filonun panelinde `Portal Geçişi` çıkar. Geçiş 1 gün sürer, bedelsizdir.

Portal simgesine dokunmak sistemi seçer. Sağ panel her çıkışın adını ve yönünü listeler. `Çıkışı haritada göster` yalnız o bağlantıyı çizer, kamerayı oynatmaz.

![Çıkış seçimi](evidence/kultur-v3-boyutsal2/ekran/800x360-secim.png)

![Bağlantı ve sistem paneli](evidence/kultur-v3-boyutsal2/ekran/844x390-baglanti.png)

Öteki ekranlar: [tersane](evidence/kultur-v3-boyutsal2/ekran/800x360-tersane-ozel-materyal.png) · [onay](evidence/kultur-v3-boyutsal2/ekran/844x390-onay.png) · [hazırlık](evidence/kultur-v3-boyutsal2/ekran/800x360-hazirlik.png) · [geçiş](evidence/kultur-v3-boyutsal2/ekran/800x360-gecis.png) · [üçüncü oyuncunun gördüğü uyarı](evidence/kultur-v3-boyutsal2/ekran/mp-ucuncu-oyuncu-uyari.png) · [kültürsüz misafirin geçişi, 500 sistem](evidence/kultur-v3-boyutsal2/ekran/mp500-kultursuz-gecis.png)

## 2. Kurallar

**Açma**

- Mesafe sınırı yok. Çıkış, devletin bildiği başka bir sistem olmalı.
- İki uçta da olağan askerî geçiş hakkı gerekir: sahipsiz, izinli ya da savaşta olunan sahip.
- Aynı iki sistem arasında ikinci portal açılmaz; yön fark etmez. Bir sistemden birden çok portal çıkabilir. Toplam sınır yoktur.
- İki devlet aynı bağlantıyı hazırlarsa ilk biten açar. Ötekinin gemisi durur ve başka hedefe gidebilir.
- Gemi yola çıkarsa, filodan ayrılırsa, ölürse, izin biterse ya da oyuncu iptal ederse hazırlık durur ve portal açılmaz. Sağ kalan gemi yeniden kullanılır.
- Sistemde çatışma varsa sayaç bekler.

**Geçiş**

- Sınıf ayrımı yok, her gemi geçer. Kültür gerekmez.
- Silahlı filo çıkış sahibinin iznine ya da savaş durumuna bağlıdır. Sivil filo serbesttir.
- Filo portalın ucunda, boşta ve çatışma dışında olmalı. Yolda bölünemez.
- Varış olağan varıştır: karşıda düşman varsa muharebe başlar. Filo kendiliğinden geri dönmez.

**Kalıcılık.** Portal sahipsizdir. Kurucu elense ya da kültürü gitse de durur; kapatma ya da yıkma yolu yoktur.

**Bu fazda olmayanlar.** Otomatik rota, `Portalları kullan` tercihi, konvoyların geçişi, yapay zekânın gemi üretmesi ya da portalı kullanması, portal üzerinden ikmal. Kültür kartında da yazar. Sonuç olarak uzak uca geçen savaş filosu ikmalsiz kalabilir.

## 3. Bedel ve denge

Bütün sayılar geçicidir.

| Değer | Seçim | Neden |
| --- | --- | --- |
| Bedel, özel materyal kapalı | 3.600 mineral, 2.400 alaşım, 6.000 enerji | Colossus'un alaşım ve mineralinin yaklaşık 1,7 katı; enerji bunun üstüne |
| Bedel, özel materyal açık | 2.400 mineral, 1.500 alaşım, 3.000 enerji, 20 Nulllit, 20 Aether | Colossus'un biraz üstü, ayrıca iki nadir maddenin birikimi |
| Üretim | 300 gün | Colossus gibi uzun bir geç oyun işi |
| Hazırlık | 45 gün | Görevin önerdiği üst değer; rakibe görme ve müdahale süresi bırakır |
| Geçiş | 1 gün | Görevde verilen değer |

**Ölçüm: beş kayıtta devletlerin bugünkü stoğu ve geliriyle ortanca bekleme.** Kayıtlar yalnız okundu; bunlar geç oyunun sonu değil, 2214–2228 yıllarıdır.

| Kayıt | Yıl | Yıldız Kapısı | Colossus | Portal, özel materyal kapalı |
| --- | ---: | ---: | ---: | ---: |
| 100 sistem | 2220 | 11 ay | 40 ay | **83 ay** |
| 500 sistem | 2220 | 6 ay | 27 ay | **48 ay** |
| 45 sistem, tohum 22 | 2214 | 18 ay | 75 ay | **130 ay** |
| 45 sistem, tohum 404 | 2219 | 4 ay | 33 ay | **57 ay** |
| 45 sistem, tohum 22 | 2228 | 0 ay | 3 ay | **39 ay** |

Bu kayıtlarda hiçbir devlet gemiyi hemen alamıyor. Özel materyal açıkken ortanca devletin Nulllit ve Aether stoğu sıfır, geliri de yok: bu bedel, iki madenden birini kuramayan ya da satın alamayan devlete gemiyi kapatır. Bir maden ayda yaklaşık 1 birim verdiğinden 20 birim en az 20 aydır.

**Denge riski.** Portal sınırsız menzilli ve kalıcıdır; sınır savunmasını atlar. Karşı ağırlıklar: iki yönlü ve düşmana da açık olması, 45 günlük görünür uyarı, uzak uçta ikmal olmaması. Yapay zekâ portalı kullanmadığından bu fazda üstünlük insandadır. Uzun oyunda ölçülmedi.

[Ham ölçüm](evidence/kultur-v3-boyutsal2/bedel-kiyas.jsonl)

## 4. Çok oyunculu ve kayıt

- Süreyi, bedeli, izni ve sonucu host hesaplar. Misafir yalnız filo ve hedef gönderir.
- Bütün oyunculara iki uç, bağlantı ve hazırlıkta kalan gün gider. Açan devlet, gemi, gizli koloni ya da filo gitmez. Çıkışı keşfetmemiş oyuncu "Bilinmeyen sistem" görür.
- Portal açılması ya da görülmesi keşif sayılmaz.
- Hazırlık, iptal, açılış, geçiş ve varış anında kaydedip yüklemek sonucu değiştirmez.
- Portal alanı kayıtta yalnız ilk portal açılınca doğar.

**Eski sürümler** ([ölçüm](evidence/kultur-v3-boyutsal2/eski-surum.json))

| Yeni sürümde kaydedilen dünya | #141 | #134 |
| --- | --- | --- |
| Kültürü kapalı ya da BB4'süz | açılır | açılır |
| BB4 benimsenmiş | reddedilir | **açılır, ama portallar sessizce kaybolur** |
| İçinde Portal Gemisi var | reddedilir | reddedilir |

#134 kültürü hiç tanımayan sürümdür, bütün kültür verisini zaten atlar. Portallı bir kayıt orada açılıp yeniden kaydedilmemeli.

## 5. Testler

### PASS

| Kapı | Ölçüm |
| --- | --- |
| Yeni motor testleri | **12/0.** PT1 gerçek yoldur: puan harcanır, 18 ay geçer, gemi tersanede 300 günde yapılır. Ötekiler hazır gemi fikstürüyle koşar. [Günlük](evidence/kultur-v3-boyutsal2/hedefli.txt) |
| Yeni MP testleri | **5/0.** Sahte emir, gizlilik, kültürsüz misafirin geçişi, yarım işin yeni host'ta bitmesi. Aynı günlük |
| Gerçek Chromium MP | KV12 **100 ve 500 sistemde geçti**: yerel relay, host ve iki misafir. B dokunarak hazırladı, C uyarıyı gördü ve kültürsüz geçti; kopma ve yolda yeni oda sonrası tek tüketim, tek varış. [100](evidence/kultur-v3-boyutsal2/chromium-mp-100-kv12.txt) · [500](evidence/kultur-v3-boyutsal2/chromium-mp-500-kv12.txt) |
| Eski MP senaryoları | KV0–KV11 iki boyutta 12/12. Ayna denetimlerinde fark ve sızıntı yok. [100](evidence/kultur-v3-boyutsal2/chromium-mp-100.txt) · [500](evidence/kultur-v3-boyutsal2/chromium-mp-500.txt) |
| Gerçek Chromium tek oyunculu | Yeni ekran **14/0**. Eski beş kültür paketi 14/0, 12/0, 8/0, 14/0, 10/0. 800×360 ve 844×390, dokunma ile. [Yeni ekran](evidence/kultur-v3-boyutsal2/chromium-sp-boyutsal2.txt) |
| Kapalı kültür dünyası | 100 ve 500 sistemde Save8 ve RNG, #134 ve #141 ile birebir aynı |
| 500 sistem p95 | Aday **−%8,2**, aynı kodun kendi oynaması −%5,2 (20 örnek). Sınır +%5. [Ölçüm](evidence/kultur-v3-boyutsal2/kapali-500.json) |
| 100 sistem p95 | Aday −%1,9, oynama −%5,4 (32 örnek). [Ölçüm](evidence/kultur-v3-boyutsal2/kapali-100.json) |
| Açık kültür, eş yük | 500 sistemde sonuç #141 ile birebir aynı |
| Portal yükü, motor | 500 sistemde bir gün 11,1 ms; 50 portal, 40 geçiş ve 10 hazırlıkla 11,6 ms. 50 portal kayda 1,6 KB ekler |
| Portal yükü, harita | Tam kare 9,9 ms; 1, 10 ve 50 portalla 9,7 / 9,9 / 11,5 ms. Yazılım çizimiyle ölçüldü. [Ölçüm](evidence/kultur-v3-boyutsal2/portal-yuk.json) |
| Tam Node, son adayda bir kez | 343 paket. **7.606 geçti**, #141'e göre yeni başarısızlık yok. Kontrol kökü isteyen 34 paket #134 köküyle koştu. [Fark](evidence/kultur-v3-boyutsal2/node-fark.txt) |

500 sistemin sekiz örnekli ilk ölçümü +%4,3 verdi, ama aynı kodun kendi oynaması %11'di. Bu yüzden 20 örnekle yinelendi. [İlk ölçüm](evidence/kultur-v3-boyutsal2/kapali-500-ilk.json) saklandı.

### FAIL

Tam Node'da **104 eski başarısızlık** duruyor. #141'de de aynı testlerdi; çoğu eski sürüm baytlarını kilitleyen koruma testleridir. Hiçbiri silinmedi ya da gevşetilmedi.

Üç eski testte BB4'ün kilitli olmasını bekleyen satır güncellendi. Kilit denetimi hâlâ kapalı olan DH3 ve BE4 düğümlerine taşındı.

KV12'nin tam sıradaki ilk koşusu iki boyutta da kaldı. İki neden de testteydi:

- 100 sistem: bekleme yalnız tam günü karşılaştırıyordu, adım ise yarım gündü. Test artık geçişin misafir ekranında görünmesini bekliyor.
- 500 sistem: iki uç aynı ekrana sığmıyordu ve dokunma ekran dışına düştü. Test artık haritayı, oyuncu gibi, çıkışa kaydırıyor.

Ürün kodu bunlar için değişmedi. İlk günlükler yukarıdaki "eski MP senaryoları" bağlantılarındadır.

Ekran testinde bulunan iki ürün kusuru düzeltildi: seçim çubuğu onay düğmesini örtüyordu, hazırlık sayacı devlet armasının üstüne yazılıyordu.

### NOT RUN

Fiziksel Android, LAN, WAN, Render. Doğal uzun kampanya ve yapay zekâya karşı portal dengesi. Özel oyuncu kayıtları bu ortamda yok.

## 6. Kalan iş

- Kullanıcı kararı: gemi bedeli ve 45 gün. Uzun oyunda denenmeden kesin sayılmamalı.
- P3: rota, konvoy ve yapay zekâ. Bugünkü durum, önerilen sıra ve açık sorular [devir belgesinde](KULTUR-V3-BOYUTSAL2-DEVIR.md).
- Sıradaki görev [planda](../../ILERI-GELISTIRME-PLANI.md) SAVAŞ-DAVET-PAKT.0. Bu fazda ona başlanmadı.

Kilitli kalanlar: DH3, SH3, 12 nihai güç ve 15 sentez.
