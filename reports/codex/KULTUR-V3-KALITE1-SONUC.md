# STARS · KÜLTÜR-V3-KALİTE.1 sonuç

**Sonuç: KISMEN.** Liman imtiyazı (ET0) ve Ticaret Merkezi (ET1) gerçek kaynakla çalışıyor. Aracılık, 24 ayda işletme gideri sonrası pozitif Enerji kazandıran örnekler veriyor. Kalıcı Portal Gemisi yalnız tasarım; BB2 ve BB4 kilitli. Denge, doğal oyunda kendiliğinden kullanım ve saha kabulü açık.

Taban PR #139, `5fc1d5d9`. Dal `codex/stars-kultur-v3-kalite1`. Ürün commit'leri `7a389356` (ET0) ve `ae57e183` (ET1, portal belgesi). Kimlik, Save8 v8, MP paketi ve protokol aynı. Birleştirme, yayın ve Render dağıtımı yok.

## 1. Ne çalışıyor

**ET0 · Ticari Liman İmtiyazı.** Ticaret Temsilcisi yabancı bir limandayken, kendi limanınla o liman arasında süreli bir hat istersin. Ev sahibi kendi ekranından onaylar.

- Genel ticaret anlaşması olmayan ama ticareti yasak olmayan bir devletle **düzenli** sözleşme açar.
- Kapsam: iki belirli liman, 360 gün, 30 günde yön başına sabit bir yük payı. Pay, gerçek hat kapasitesinden hesaplanır.
- Bedel 25 Etki. Ev sahibi, yüklenen her 100 birim için 5 ya da 10 Enerji alır. Para yükleme anında kiracıdan ev sahibine bir kez geçer.
- İki tarafın zaten ticaret anlaşması varsa ücret alınmaz ve imtiyaz ek hak vermez.
- Başka anlaşma maddesi, askerî geçiş ya da başkasına devretme hakkı vermez.
- Ev sahibi hattı kapatınca yoldaki yük teslim edilir, yeni yük çıkmaz. Savaş ve ambargo hattı dondurur.
- Eski temsilcilikler eski haklarını süreleri dolana dek korur; ev sahibinin yeni onayıyla bedelsiz imtiyaza çevrilebilir.

**ET1 · Ticaret Merkezi.** B, A'dan mal alır, kendi limanında depolar ve C'ye satar. A ve C ayrı ayrı onaylar.

- Alım ve satış iki ayrı fiziksel kargo sözleşmesidir. Mal varmadan satış başlamaz.
- Alış fiyatı taban fiyatın 1 ya da 1,2 katı, satış fiyatı 1,5, 1,75 ya da 2 katıdır.
- Depo genel stoktan ayrıdır ve alım partisinin en çok iki katını tutar. İş hangi yolla kapanırsa kapansın kalan mal B'nin stoğuna bir kez döner.
- A ile C arasında savaş, ambargo ya da ticaret yasağı varsa aracılık yapılamaz; süren iş yeni yük çıkaramaz.
- Süre 360 gündür, kendiliğinden yenilenmez.
- C, A'nın alış fiyatını görmez. Tanımadığı bir satıcının kimliği de C'ye açılmaz.

**Ne çalışmıyor ya da bekliyor**

- Yapay zekâ imtiyaz ve aracılık tekliflerini değerlendirir, ama kendisi teklif başlatmaz.
- Portal, hat dışı konvoy (BB2), 13 nihai güç ve 15 sentez kapalı.

## 2. Kaynak denklemi

B'nin aylık net Enerjisi:

```
satış geliri − alış bedeli − liman ücretleri − kargo yakıtı − 8 E ofis − 3 E temsilci gemileri
```

- A'nın ve C'nin gönderdiği mal kendi stoklarından çıkar. Yolda kaybolan yükün zararını alıcı taşır; ödenmiş Enerji geri gelmez.
- Testler mal toplamını her adımda sayar: üç devletin stoğu + depo + yoldaki yük + kaybolan yük sabittir.
- Enerji yoktan doğmaz. B'nin kazancı C'nin ödediği farktır.

## 3. Eski ve yeni ticaret

**Bu bir kontrollü fikstürdür, doğal kampanya değildir.** Üç devlet, yeterli başlangıç stoğu, sabit gelir ve bilinen limanlarla başlatıldı. Aksi yazmıyorsa ortakların onayı test tarafından verildi. Aynı araç #139 kodunda da koştu. İlk teslim 17 günde, aracılıkta ikinci bacak 27 günde varır.

### Düzenli tedarik (ayda 50 Gıda alıp 40 Mineral vermek)

| Yol | Anlaşma | 24 ayda gelen Gıda | B'nin net Enerjisi |
| --- | --- | ---: | ---: |
| Normal sözleşme | var | 1.200 | 0 / ay |
| Normal sözleşme | **yok** | kurulamaz | yok |
| Eski ET2 (#139) | var | 1.200 | −3 / ay |
| Yeni ET2 | var | 1.200 | −3 / ay |
| Yeni ET0 + ET2 | **yok** | 1.200 | −7,5 / ay |

Yeni yol Enerji kazandırmaz, normalde kurulamayan düzenli hattı açar. −7,5'in 3'ü gemi bakımı, 4,5'i liman ücretidir. Anlaşma imzalayabilen oyuncu için normal sözleşme daha ucuzdur.

**Sınır.** Oyunda tek seferlik kargo zaten ticaret anlaşması istemiyordu. Sabırlı bir oyuncu aynı malları her seferinde yeni teklifle taşıyabilir. İmtiyazın farkı hattın düzenli ve kendiliğinden işlemesidir.

### Ticaret Merkezi (B'nin işletme sonrası net Enerjisi)

| Durum | 12 ay | 24 ay |
| --- | ---: | ---: |
| Alış 1,2, satış 2, liman 3 | +3,6 | +50,2 |
| Alış 1,2, satış 2, liman 6 | +51 | **+169** |
| Aynı, alış taban fiyattan | +164 | +396 |
| Aynı, ortaklarla anlaşma var (ücretsiz) | +177 | +421 |
| Yapay zekâ ortaklar, anlaşma var | +252 | +504 |
| Yapay zekâ ortaklar, anlaşma yok (%10 ücret) | 0 | 0 |
| 6. ayda iptal | +5 | +40 |
| Her 120 günde satış konvoyu kaybı (zararı C taşır) | +51 | +169 |
| **Kârsız örnekler** | | |
| Satış 1,5 | −163 | −260 |
| Liman ücreti %10 | −75 | −83 |
| Düşük kapasite (liman 1) | −97 | −197 |
| Her 120 günde alım konvoyu kaybı | −103 | −216 |
| 90 gün abluka | −124 | −83 |
| Alıcı reddeder (A ile C doğrudan ticaret yapabiliyor) | −132 | −264 |

Özel materyaller açık ya da kapalı, sonuç aynı.

**Bu sayılara dahil olmayanlar.** Ofis ve iki temsilci 320 Mineral ve 75 Alaşım ister. Onay ve yenilemeler 24 ayda 150–200 Etki tüketir. Yalnız Enerji için bakılırsa yurt içi üretim daha iyidir: bir Enerji Santrali 110 Mineral karşılığında ayda 6 Enerji verir. Merkezin değeri, bina yeri ve nüfus harcamadan başkasının fazlasını satabilmektir.

Ham çıktı: [12 ay](evidence/kultur-v3-kalite1/ticaret-kiyas-12.txt) · [24 ay](evidence/kultur-v3-kalite1/ticaret-kiyas-24.txt)

### Doğal kayıtlarda ortak bulunur mu

İki kayıttaki gerçek yapay zekâ devletlerine aynı teklifler yalnız okunarak soruldu; dünya ve RNG değişmedi.

| Soru | 100 sistem (70 çift) | 500 sistem (178 çift) |
| --- | ---: | ---: |
| Gıdayı taban fiyattan satar mı | 34 | 120 |
| Minerali taban fiyattan satar mı | 58 | 163 |
| Gıdayı 1,5 katına alır mı | 3 | 19 |
| %5 ücretli imtiyaz verir mi | 55 | 154 |

Satıcı ve imtiyaz bulmak kolay, yüksek fiyata alıcı bulmak zor. Kayıtlarda 1,5 katın üstünü kabul eden yapay zekâ yoktu; 1,5 kat ise anlaşmasız ortaklarla kârsızdır. **Kârlı aracılık bugün esas olarak insan oyunculara ya da mala gerçekten muhtaç bir devlete dayanıyor.** Bu, sonraki denge işinin ana konusudur.

[100 sistem](evidence/kultur-v3-kalite1/dogal-fiyat-100.json) · [500 sistem](evidence/kultur-v3-kalite1/dogal-fiyat-500.json)

## 4. Düğüm durumu

| Düğüm | Durum |
| --- | --- |
| ET0 Ticari Liman İmtiyazı | Çalışıyor, bu fazda yenilendi |
| ET1 Ticaret Merkezi | Çalışıyor, bu fazda gerçek aracılığa döndü |
| ET2 Ticari Ağ | Çalışıyor (#139); artık imtiyazlı hatta anlaşmasız da kurulur |
| ET3 | Çalışıyor, bu fazda değişmedi. Maddi tazmin hâlâ ayrı iş |
| ET4 | Kilitli, nihai güç |
| BB0, BB1, BB3 | Çalışıyor, değişmedi |
| BB2 Boyutsal Lojistik | Kilitli. Hat dışı konvoyun rotası, teslimi ve kaydı yapılmadı |
| BB4 Boyutsal Portal Gemisi | Kilitli. Karar yazıldı; motoru, haritası ve gemisi yok |

## 5. Testler

### PASS

| Kapı | Ölçüm |
| --- | --- |
| Yeni motor testleri | **15/0.** Yetki, pay, tek ücret, kapanış, savaş, ambargo, kayıp, eski kayıt, bozuk kayıt, N=R=R2, çifte kapasite. [Günlük](evidence/kultur-v3-kalite1/hedefli.txt) |
| Yeni MP testleri | **4/0.** Yalnız ilgili taraf onaylar, yetkisiz emir iz bırakmaz, gizli fiyat ve kimlik sızmaz, MP paketi aynı sonucu verir. Aynı günlük |
| Gerçek Chromium MP | **11/0 + 11/0.** 100 ve 500 sistem, yerel relay, host ve iki misafir. Anlaşmasız tedarik ve üç insanlı aracılık gerçek ekranlardan. 40 ayna eşitliği denetiminde fark ve sızıntı yok. [100](evidence/kultur-v3-kalite1/chromium-mp-100.txt) · [500](evidence/kultur-v3-kalite1/chromium-mp-500.txt) |
| Gerçek Chromium tek oyunculu | **14/0, 12/0, 8/0, 14/0.** Dört kültür paketi, dokunma ile. Yeni ticaret ekranları 800×360 ve 844×390'da. [Yeni ekranlar](evidence/kultur-v3-kalite1/chromium-sp-agaclar3.txt) |
| Kapalı kültür dünyası | 100 ve 500 sistemde üç ay boyunca Save8 ve RNG, #134 ve #139 ile birebir aynı |
| 500 sistem p95 | Aday **+%0,05**, aynı kodun kendi oynaması −%2,59. Sınır +%5. [Ölçüm](evidence/kultur-v3-kalite1/kapali-500.json) |
| 100 sistem p95 | Kol başına 32 örnekle aday +%2,89, oynama +%3,24. [Ölçüm](evidence/kultur-v3-kalite1/kapali-100.json) |
| Açık kültür, eş yük | 500 sistem, 96 kültür işi. Sonuç #139 ile birebir; ortanca işlemci süresi +%2,1. Keşif adımı dahil N=R=R2. [Eşitlik](evidence/kultur-v3-kalite1/stres-frame-ADAY.json) |
| Tam Node, son adayda bir kez | 339 paket, **7.575 geçti**. #138 taban koşusuna göre 23 yeni geçen denetim, **yeni başarısızlık yok**. [Fark](evidence/kultur-v3-kalite1/node-fark.txt) |

100 sistemin ilk ölçümü kol başına 4 örnekle +%11,9 vermişti; tek aykırı örnek p95'i belirliyordu. Ölçüm 32 örnekle yinelendi. [İlk ölçüm](evidence/kultur-v3-kalite1/kapali-100-ilk.json) saklandı.

Ölçülen eş yük #138 fikstürüdür ve yeni imtiyaz ile aracılık işlerini içermez. Çok sayıda aracılık aynı anda sürerken işlemci maliyeti ölçülmedi.

### FAIL

Tam Node'da **104 eski başarısızlık** duruyor. Aynı makinede #138'de de aynı adlarla 104'tü. Çoğu, eski sürüm baytlarını kilitleyen koruma testleridir. Hiçbiri silinmedi ya da gevşetilmedi.

#139 raporu 93 ham başarısızlık yazar. O koşu başka bir ortamda, eski kontrol kökleri eksikken yapıldı: 91'i #138 ile aynıydı, kalanlar ayrı yinelendi, 20 tarihsel denetim koşulmadı. İki toplam bu yüzden doğrudan karşılaştırılamaz. Buradaki karşılaştırma aynı makinede ve aynı kontrol kökleriyle yapıldı.

Chromium testlerinin ilk koşularında üç başarısızlık vardı: üç insanlı aracılık (1) ve yeni ticaret ekranları (2). İkisinde de neden testin kendisiydi: yanlış alan adı ve açılmamış seçenek grubu. Testler düzeltilince hepsi geçti; bunun için ürün kodu değişmedi.

### NOT RUN

Fiziksel Android, LAN, WAN, Render. Doğal kampanyada kendiliğinden aracılık (yapay zekâ başlatmıyor). Özel oyuncu kayıtları bu ortamda yok.

## 6. Geçici değerler

| Değer | Seçim | Neden |
| --- | --- | --- |
| İmtiyaz bedeli | 25 Etki, 360 gün | Eski temsilcilikle aynı büyüklük ve süre |
| Liman ücreti | 100 birimde 5 ya da 10 E | %5 ile kâr mümkün, %10 kârsız: gerçek bir pazarlık |
| Alış katı | 1 ya da 1,2 | Yapay zekâ satıcıların çoğu taban fiyatı kabul ediyor |
| Satış katı | 1,5 / 1,75 / 2 | 1,5 yapay zekânın üst sınırı; 2 insan ortakla kârlı |
| Depo | Alım partisinin iki katı | Tek gecikmede satış durmasın, sınırsız stok olmasın |
| Yeniden deneme | 10 gün | Kapalı hat her gün yeniden sorgulanmasın |

Hepsi oyun denemesiyle değişebilir. Kullanıcı kararı sayılmaz.

## 7. Portal planı ve sıradaki dar görev

Kalıcı, bütün izinli devletlere açık Portal Gemisi kararı ayrı belgede: [tasarım kararı](KULTUR-V3-PORTAL-TASARIM-KARARI.md). Uygulama sırasını ve kabul koşullarını da o belge taşır.

Sıradaki dar görev: **BB2 için tek sivil hat dışı rota.** İki doğrulanmış liman, tek yük, tek teslim, kayıttan devam ve misafir görünürlüğü. Portal bunun kanıtlanmış konvoyu üzerine kurulur.

Ondan ayrı küçük bir denge işi: yapay zekâ alıcının gerçek kıtlıkta 1,5 katın üstünü ne zaman kabul etmesi gerektiği.

Yeniden koşma komutları [devir belgesinde](KULTUR-V3-KALITE1-DEVIR.md).
