# STARS · Savaş Sistem V2

## 1. Sonuç ve kaynaklar

**KISMEN.** Eldeki iki gerçek kayıtta, oyuncunun sahipsiz sistemlerdeki tersane halkaları artık bedelli sipariş alıp gemi çıkarıyor. İnsan tarafı bulunan savaşlarda yorgunluk tek başına barış uygulamıyor. Save8’de elenen devletin geçersiz keşif emrinden kaynaklanan A10 ayrışması kapandı. İki gerçek kayıt 30 ve 180 günlük devamda bayt ve RNG eşitliği verdi. CPU kapısı ve aşağıdaki saha senaryoları genel kabulü belirliyor.

| Kaynak | Sabit kimlik |
| --- | --- |
| Görev | `aacea1e943810926a8fa8a77e5481f0a9e212c31` |
| #128 karşılaştırması, K0 | `3233f275998ca511d0eff033b14af6f84d938d9f` |
| Önceki Claude adayı, C0 | `4fe8a429f54143045d5a8d4f582c5b09030d5a90` |
| #129 ürün commit’i, P0 | `692234f6b1ae1dd87dccb57fc4efd152e7b43bf7` |
| #129 uygulama başlangıcı, A0 | `82402ee56b86088526780f628d0a1ce9fd41041d` |
| A10 ve savaş defteri taraması | `6c57069fe4b026a27120a0b7ebf119686c58b65f` |
| İnşaat adımı taraması, A2 | `17c0285808e7d3149ffb4ab5297c42dd5bf339cd` |
| B–G çalışma zamanı | `b3510cadaccf1471f7b441cd24d09f1f9f536bfd` |
| Son ürün commit’i | `c9834d0e60f5f2dec55b5feb2c279ed583021638` |

`P0..A0` farkı rapor ve test dosyalarındadır. Uygulama dalı `codex/stars-savas-sistem-v2`, PR hedefi `codex/stars-savas-saha-butunluk0`. Oyun kimliği `96h10p58m2`, MP `MP.8.9b57m2`, Save8 v8, MP paket 4 ve ağ protokolü 1. Çalışma zamanı `main.js`, `ai.js`, `economy.js`, `diplomacy.js`, `inbox.js`, `combat.js`, `construction.js`, `ui.js`, `archive-ui.js`, `index.html` ve mevcut MP motoru ile aynasında değişti. [Taslak PR #130](https://github.com/sarsiss12-dot/Star/pull/130) · [Önceki sonuç](SAVAS-SAHA-BUTUNLUK0-SONUC.md) · [Test günlükleri](evidence/savas-sistem-v2/)

## 2. İki gerçek kaydın tekrarları ve Save8

| Kayıt | SHA-256 | Galaksi | 30 gün N/R/R2 | 180 gün N/R/R2 |
| --- | --- | --- | --- | --- |
| 2240.08 | `fe77358a4a2cbd8ff163ba14425244425de86fe2ba6d8b53d21cfcad170aa4f7` | 150 sistem / 9 başlangıç AI / 75 filo | Eşit | Eşit |
| 2263.02 | `7cc575cdac01d640356aceaa9af813698f17344fa54494acf789742969e043f4` | 150 sistem / 9 başlangıç AI / 70 filo | Eşit | Eşit |

İki dosya da sayısal alan toleransı uygulanmadan karşılaştırıldı. N kesintisiz motor akışı, R bir ara yükleme, R2 iki ara yükleme. Paylaşılan gün ve 0,5 oyun günü adımı kullanıldı. Günlüklerde yalnız anonim özet, RNG ve eşitlik sonucu bulunuyor. Özel kayıtlar, kayıttan üretilmiş dünya nesneleri ve ekran görüntüleri yerelde kaldı. [30 gün](evidence/savas-sistem-v2/H-gercek-saha-30-son.log) · [180 gün](evidence/savas-sistem-v2/H-gercek-180-son.log)

104,5. günde A0’da tek fark `$.fl.5.explore`. Bilim filosunun sahibi elenmişti. Kayıtta dört alanı olan uçuş emrini `restoreExploration` zaten geçersiz sayıyordu. Aday aynı geçersiz emri `serialize` sırasında kayıttan çıkarıyor. Canlı filonun emri ve mevcut dünya nesnesi korunuyor. Aynı sentetik tekrar 1 → 0 alan farkı verdi. RNG eşit. [A0](evidence/savas-sistem-v2/A0-A10.jsonl) · [Aday](evidence/savas-sistem-v2/H-A10.log)

Tarihsel Save8 paketi 12/12. p36 MP host kaydı açıldı. Bu pakette A7 bir negatif kontroldür. Ay ortasında garnizon odağı değişince kalıcı olmayan `_reach` yüzünden, yüklenmiş tarafta sınır ve geçiş hesabı kesintisiz dünyadan farklılaşmaya devam ediyor. Çözümü ayrı tasarım kararı gerektiriyor. [Save8 arşiv paketi](evidence/savas-sistem-v2/node/save8_genel_onarim0.log)

Yeni muharebelerin isteğe bağlı silahlı kayıp toplamı ve zaferin cephe başına rahatlama tarihi mevcut rapor ve savaş defterinde saklanıyor. Eski kayıtta alan yoksa geçerli veri sıfırdan birikmeye başlıyor. Açık cephe davetinin yeni kadro damgası da isteğe bağlı. MP istemcisine ham damga gönderilmez. Eski kayıtların yeni motorda yüklenmesi ile yeni damga içeren MP paketinin eski doğrulayıcıda açılması farklı kabul konularıdır. #129 paket beyaz listesi yeni damgayı tanımadığı için bu ikinci yönde uyumluluk yok.

## 3. İnsan komutanın barış kararı ve canlı yorgunluk

%100 karşısında %30, %85 üzeri ve iki taraf %100 vakalarında insan tarafı olan cephe açık kalır. Denetlenen AI–AI örneğinde yorgunluk kapanışı tek kez kayda geçti. İnsan tarafında açık anlaşma, mevcut savaş amacı ve özel savaş kuralları uygulanır. AI statüko kararı kendi cephesindeki işgal momentumunu ve bilinen güç oranını kullanır. Uzak insana statüko teklifi mevcut relay posta yoluyla gider.

Enerji ve alaşım stokunun negatif aylık net akışı iki ay karşılamadığı her kalem cepheye ayda 0,4 ek yük verir. %50 üstündeki en yüksek etkin cephe yorgunluğu koloni istikrar hedefini en çok 6 puan düşürür. Birden fazla cephe cezası toplanmaz. Bir seferde savunulan ilk anlamlı sistem kazanımının 5 puanlık etkisi, normal 1,5 puanlık sefer yükü ve doktrin çarpanıyla birlikte işler. Aynı yerden tekrar gevşeme yok. Yakın 180 günlük işgal olayları momentum puanına zamanla azalan katkı sağlar. Muharebe sonunda 8.000 ve üzeri silahlı kayıp değerine ulaşan ve kayıp oranı en az 2,5 olan net zafer, aynı komutanın aynı seferinde 90 günde bir 2–8 puan rahatlama verir. Örnek gerçek vuruş dizisinde oyuncu %60’tan %57,89’a indi ve tekrar olayında ek indirim sıfırdı. Sivil gemiler rahatlama eşiğinde sayılmıyor. [Kontrollü savaşlar](evidence/savas-sistem-v2/H-hedefli.log)

| Gerçek kayıt ve cephe | Yeni tekrar |
| --- | --- |
| 2240.08, Xeloros ve Karien | Senyör onayı kapısı çalıştı. İki ilan da engellendi. |
| 2263.02, Xeloros | 60 gün, 0 tur, 0 / 0 kayıp, cephe açık. |
| 2263.02, Karien | 60 gün, 60 tur, 1 / 7 kayıp, cephe açık. Yorgunluk 55 / 55 → 60,99 / 62,77. |

Geçmiş bir dakikalık kapanışı yaratacak kullanıcı emirleri ve duvar saati dizisi elde yok. Aynı kayıt üzerinde yürütülen yeni ilanlar 60 günde kapanmadı. Yeni askeri baskının doğal uzun dönem savaş sürelerine etkisi ayrıca açık. [Gerçek savaş tekrarı](evidence/savas-sistem-v2/H-gercek-saha-30.log)

120 güne uzatılan A0 ve aday tekrarında iki cephe iki kolda da açık kaldı. Xeloros 57 tur, iki taraf 0 kayıp. Karien 120 tur, 2 / 15 kayıp. Karien’de son yorgunluk A0’da 64,73 / 66,64, adayda 66,33 / 66,64. Karien RNG’si ürün kolları arasında ayrıştı. Adayın kendi 180 günlük kesintisiz ve yüklenmiş kolları RNG eşitliğini korudu. [120 gün A0](evidence/savas-sistem-v2/H-K0A0-saha-120.log) · [120 gün aday](evidence/savas-sistem-v2/H-Final-saha-120.log)

HUD yerel ayarlardan açılıp kapanır. Varsayılan %70 opaklık, aralık %20–100. Kendi en yüksek etkin değerini gösterir. Son barışta kaybolur. 800×360, 844×390, 901×411 ve 915×412 dokunma ile 1280×720 fare oturumunda gerçek girdi haritaya ulaştı. 390×844’te mevcut döndürme katmanı girdiyi aldı. Yeniden açınca ayar korundu. Event ve filo ayar anahtarları ile Save8/RNG bu işlemlerden etkilenmedi. [Chromium HUD](evidence/savas-sistem-v2/H-hud.log)

## 4. Muharebe, takviye ve tersane ekonomisi

90.121 / 114.380 güç örneğinde tohum 11, 99 ve 404, 0,05 ve 0,25 günlük adımda ilk gün bir tur ve sekizinci gündeki aynı güç, kayıp ve RNG değerlerini verdi. 160 birimlik gerçek hareket emrinde takviye 1,95 günde yetişti ve iki ana filo ayaktaydı. Nötroniyum savunma değeri aynı yatırımda 300 → 360 çıktı. Normal platformun 220 değeri korundu. Gövde hasarı aynı tohumda normal platformla 14,31, eski Nötroniyumla 19,52 ve yeni Nötroniyumla 23,42 oldu. Hiperkalkanlı 50 gemi normal karşılaşmada 6, standart 50 gemi 9 kayıp verdi. Pulsarda ikisi de 13 kayıp verdi. [Aday](evidence/savas-sistem-v2/H-hedefli-Final.log) · [A0](evidence/savas-saha-butunluk0/D-filo.log)

| Kayıt | Koloni tersanesi | Sahipli sistemde halka | Sahipsiz sistemde oyuncu halkası | Üretim yuvası A0 → aday | Aynı gerçek halkaya sipariş A0 → aday |
| --- | ---: | ---: | ---: | ---: | --- |
| 2240.08 | 13 | 0 | 4 | 13 → 21 | Ret, 0 ödeme → 32 alaşım ve 1 korvet |
| 2263.02 | 14 | 1 | 5 | 16 → 26 | Ret, 0 ödeme → 32 alaşım ve 1 korvet |

Halkanın sahibi, halka sahipsiz sistemdeyken üretim yapabilir. Sistemin denetimi karakol ya da geçerli toprak işlemi tamamlanana kadar sahipsiz kalır. Koloni slotu ve sahipli halka aynı üretim otoritesinde toplanır. Rakip siparişi reddedilir. Sabotaj ilerlemeyi durdurur. Devirden önceki sipariş yeni devlete gemi veya eski kasaya hayali iade üretmez. Kontrollü vakada iki paralel sipariş 64 alaşım çekti, takviye doğru ana filoya katıldı. İkinci takviye komutu, halka kuyruğundaki önceki siparişi görüp yeni ödeme almadı. 301, 500 ve 1000 hedefleri için 300, 199 ve 500 yeni korvet gerçekten üretildi. 30 gemilik parti sınırı ve sırasıyla 9.600, 6.368, 16.000 alaşım ödemeleri doğrulandı. [A0 gerçek halka](evidence/savas-sistem-v2/D-E-A0-saha-ozeti.jsonl) · [Aday gerçek halka](evidence/savas-sistem-v2/D-E-saha-ozeti.jsonl) · [Üretim ve takviye](evidence/savas-sistem-v2/D-tersane-1000-son.log)

## 5. Sistem denetimi, rota ve inşaat listesi

Her gerçek kayıtta oyuncunun etki alanında görülen **19** sahipsiz sistem bulundu. Örneklerin tamamı karakolun yerleşim denetiminden geçti. Bu kontrol tek başına inşaat gemisi, kaynak ve güvenli rota şartlarını karşılamıyor. Kullanıcının geçmişte tıkladığı sistem bilinmediği için sahadaki reddin özel nedeni belirlenemedi. Kontrollü yasal örnekte sistem `−1` ve etki sahibi `0` iken gerçek ödeme ve karakol tamamlanması sonrası sahip `0` oldu. Panel hak iddiası, araştırma, tür, başka devletin sahipliği ve mevcut yapı nedenlerini motorla aynı kapıdan okuyor. Askerî rota testi doğru izin yönünde açık, ters yönde kapalı ve doğru alternatif güzergâhta açık. Bilinmeyen sistem adı çıkmadı. [Sahiplik ve karakol](evidence/savas-sistem-v2/D-tersane.log) · [Rota](evidence/savas-sistem-v2/H-hedefli.log)

Yerleşime ve teknolojiye uymayan yeni seçenekler varsayılan listeden gizleniyor. Yerel global ayar tüm gezegenler için ayrıntıları açıyor. Kaynak ve boş yuva gibi geçici engeller, uygulanabilir yapıları listeden kaldırmıyor. Var olan bina ve yıkım işlemi görünür kalıyor. Yeni habitatın kültür koşulu, uygun boş yaşanamaz gezegen, 340 mineral ve 90 alaşım gereksinimi açıklanıyor. Bu ayar koloni ve yörünge materyali çatışma kurallarını değiştirmiyor. [Chromium](evidence/savas-sistem-v2/H-hud.log)

## 6. Savaş daveti ve diplomasi

A0’daki ilan öncesi kadro onayı, açık ittifak feshi ve tek ödeme korundu. Genel açık cephe tekliflerinde, yeni kayıt oluşturulduğunda etkin cephe kadrosunun damgası teklif maddesine girer. Aynı oyunun günü içinde bile eklenen veya kapanan bağlı cephe eski kabulü geçersiz kılar. Yasal tazminat ve cephe değişimi mevcut atomik işlem üzerinden yürür. Kayıt yüklenirken yeni damga üretilmez. Alıcıya gösterilen kadro yalnız onun bildiği ve görmeye yetkili olduğu etkin taraflardan oluşur.

Yerel relay’de aynı gün değişen kadroya verilen eski kabul hiçbir ödeme veya katılım üretmedi. Yetkisiz üçüncü oyuncu ve aynı kabulün tekrarı reddedildi. Yeni davet bir kez, 50 alaşımla ve doğru cephede işlendi. Yeni MP4 paketinde bekleyen damga ve simülasyon RNG’si doğrulandı. Q serisi gerçek istemci üzerinden Fetih, karşı teklif, iki destekle ilan, ayrı barış, toprak vaadi ve federasyon önergesi dahil 8/8 geçti. [Etkin davet ve MP4](evidence/savas-sistem-v2/H-WF-paket.log) · [Q](evidence/savas-sistem-v2/H-Q.log)

Independence/reclaim testinde ayrılıkçıya ilan ve geri alma çalıştı. Senyör onayı gereken katılımcı için aynı izin engeli açıklandı. Sadık AI reddi, 940 alaşımlık karşı teklif, yüksek bedelle kabul ve Save8 sonrasında nihai ilanda tek ödeme kontrollü doğrulandı. Doğal kampanyada AI’ın fesih şartını kendiliğinden sunma sıklığı ve eski saha vakasındaki statü hâlâ ölçülmedi. [Diplomasi ve devralınan regresyonlar](evidence/savas-sistem-v2/H-hedefli.log)

## 7. Multiplayer, olay kartları ve performans

Üretim kipinde yerel relay, TLS vekili ve host ile iki ayrı Chromium misafir profili kullanıldı. FQ 100/9 ve 500/16 koşularında 8/8. Eski WF alt senaryoları 5/5 çalıştı. Yeni vaka için ilk 100 testi yorgunluk haritası kurulmadan, ilk 500 testi ise açık federasyon paneli varken sipariş tuşuna gitmeye çalıştı. Ayrı hedefli son tekrar her boyutta 2/2. Host ve iki misafir %24, %53, %90 gördü. B’nin yerel HUD ayarı C’ye veya ağ sıra numarasına yazmadı. B’nin gerçek dokunuşu tek korvet emri verdi. C’nin aynı sistemdeki emri reddedildi ve C'nin aynasında B’nin sıra kaydı çıkmadı. FQ yeniden bağlantı ve iki misafirin ayna hash eşitliğini, WF 100 yeni oda ve federasyon oyu devamını kapsadı. [FQ 100](evidence/savas-sistem-v2/H-FQ-100.log) · [FQ 500](evidence/savas-sistem-v2/H-FQ-500.log) · [WF 100](evidence/savas-sistem-v2/H-WF-100.log) · [WF 500](evidence/savas-sistem-v2/H-WF-500.log) · [Yeni 100](evidence/savas-sistem-v2/H-WFV2-100.log) · [Yeni 500](evidence/savas-sistem-v2/H-WFV2-500.log)

İki gerçek kayıtta olay şeridi 17/17. %20 ve %35 saklanmış tercihler görünürlük eşiğine düştü. Gerçek dokunuş ilgili olayın ayrıntısını açtı. Kamera ve RNG sabit kaldı. Fiziksel Android, WAN, LAN ve canlı Render **NOT RUN**. [2240.08](evidence/savas-sistem-v2/H-event-2240.log) · [2263.02](evidence/savas-sistem-v2/H-event-2263.log)

### CPU kapısı

Chromium 155.0.8059.79, Node 24.22.1, Debian 13 ve iki CPU kotası. Her boyutta seed 404 ile aynı başlangıç kayıt hash’i, dört ısınma, sekiz A/A ve ABBA/BAAB düzeninde sekizer örnek. 120 çeyrek günlük adım ve altı ay ayrı ölçüldü. Kayıt yüklemenin maliyeti örnek dışında. Son teyitte ölçülen sekme her örneğin başında ön plana alındı. Sekiz örnek için nearest-rank p95 en büyük örneğe eşittir.

| Ölçüm | K0 medyan ms | Aday medyan ms | Fark | K0 → aday p95 ms | K0 A/A ilk → son blok medyanı ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| 100/9, adım | 29,64 | 37,70 | +%27,21 | 34,43 → 56,44 | 41,75 → 25,79 |
| 100/9, ay | 111,16 | 147,63 | +%32,82 | 129,67 → 174,27 | 150,00 → 103,29 |
| 500/16, adım | 65,11 | 65,77 | +%1,01 | 69,98 → 90,56 | 78,08 → 84,29 |
| 500/16, ay | 290,46 | 285,65 | −%1,66 | 318,37 → 342,23 | 306,27 → 293,36 |

İlk bütünleşik K0 koşusunda 100/9 adım +%22,62, ay +%11,06 ve 500/16 ay +%9,87 ölçüldü. Son A0 karşılaştırmasında 100/9 adım +%19,31, ay +%4,29 ve 500/16 adım −%7,42, ay −%4,27. Her sentetik kolda son kayıt hash’i ve RNG eşleşti. Gerçek 2263.02 iş yükünde A0 → aday adım 97,91 → 84,44 ms, ay 895,08 → 895,56 ms. Gerçek kaydın son hashi iki ürün kolunda farklı, RNG aynı. Bu ölçüm adayın kendi N/R/R2 deneyini değiştirmez. [İlk bütünleşik](evidence/savas-sistem-v2/H-Final-K0.jsonl) · [Son K0](evidence/savas-sistem-v2/H-teyit-K0.jsonl) · [Son A0](evidence/savas-sistem-v2/H-teyit-A0.jsonl) · [Gerçek 2263](evidence/savas-sistem-v2/H-saha-2263-CPU.jsonl)

A0 örnekleme profilinde `influenceAt`, `claimOf` ve `structTick` doğrudan görünür. Savaş defteri yalnız geçerli sayısal savaş anahtarlarını aynı sırayla dolaşıyor. Yapı adımı filoları sistem başına yeniden aramak yerine bir kez grupluyor. Aynı inşaat aramasında AI, tersane envanterini ve sistem hak iddiasını tek hesap üzerinden kullanıyor. Bunlar ayrı saf işler için Save8/RNG kontrolüyle sınandı. Profil, kalan 100 sistem farkını tek bir işleve bağlamıyor. A/A blokları oynak. Aynı yöndeki tekrarlara ve ilan edilen %5 kapısına göre sonuç **FAIL**. [A0 profil özeti](evidence/savas-sistem-v2/A0-profile.jsonl) · [A2/K0](evidence/savas-sistem-v2/A2-K0.jsonl) · [A2/A0](evidence/savas-sistem-v2/A2-A0.jsonl)

| Son ürün, tek çekirdeğe sabitlenmiş teyit | K0 → aday medyan ms | Fark | K0 → aday p95 ms |
| --- | ---: | ---: | ---: |
| 100/9, adım | 28,12 → 32,06 | +%14,04 | 35,87 → 40,88 |
| 100/9, ay | 91,87 → 113,35 | +%23,39 | 105,59 → 152,30 |
| 500/16, adım | 58,72 → 57,89 | −%1,42 | 65,20 → 84,36 |
| 500/16, ay | 246,15 → 245,30 | −%0,34 | 263,84 → 290,66 |

İki ayrı K0 sekmesiyle aynı sıradaki 100/9 A/A kontrolü, medyan farkı adımda +%3,35 ve ayda +%14,73 verdi. Ay CPU farkının önemli kısmı ölçüm düzenine duyarlı. Ürün farkının tamamını bu gürültüye bağlayacak kanıt yok. Son ürün ve K0 aynı Save8/RNG sonuçlarını üretti. Seri çizim tekrarında 100/9 p95 13,20 → 8,76 ms, 500/16 7,49 → 8,48 ms. Çizim, simülasyon CPU kapısına eklenmedi. Önceki çizim koşusunun bitiminde diğer tarayıcı oturumu başladığı için çakışan örnekler ayrı saklandı. [Son CPU](evidence/savas-sistem-v2/H-sabit-K0.jsonl) · [Aynı kaynaklı iki sekme](evidence/savas-sistem-v2/H-sabit-AA100.jsonl) · [Seri çizim](evidence/savas-sistem-v2/H-cizim.jsonl)

1.000’e 1.000 gemi stresinde üç tohumun 30 oyun günü örneğinde 100/9 günlük duvar p95 43,12 → 71,20 ms, 500/16 86,06 → 41,30 ms. Ürünler savaş turu ve kayıp bakımından farklı yol izlediği için bu stres satırı saf optimizasyon ölçümü değildir. [Stres K0](evidence/savas-sistem-v2/H-stres-K0.jsonl) · [Stres aday](evidence/savas-sistem-v2/H-stres-Final.jsonl)

### Node regresyonu ve tarihsel testler

Son özel politika, diplomasi, muharebe ve filo paketi 18/18. Değişen yorgunluk sözleşmesine göre güncellenen eski testler, hem insan tarafının eşikte açık kaldığını hem AI–AI kapanışında eski toprak ve tek bildirim kurallarını denetliyor. Koalisyon 7/7, kuşatma 20/20, savaş sonu 5/5, filo bileşimi 47/47 ve habitat 6/6. Filo kurulum testi gezegenin gerçek sahibini yazıyor. İlk dalda `col.e` ile kurulan test kolonisi yeni yasal sahiplik denetimine takılmıştı. Testteki ödeme denetimleri korundu. İlk hedefli tekrarda yanlışlıkla K0’a işaret eden ortam değişkeni temizlendi ve aday doğrulandı. [Son hedefli](evidence/savas-sistem-v2/H-hedefli-son.log) · [İlk paketler](evidence/savas-sistem-v2/node/status.tsv) · [Düzeltilmiş koşular](evidence/savas-sistem-v2/node-son/status.tsv)

`faz85e_event_inbox_continuity`, `faz96h31_compact_construction` ve `mp89_ui_integrity` paketleri A0’da da hata kodu vermişti. İlkinde eski olay tüketici beklentileri açık. İkinci paket arşiv kaynakları sağlandığında da 5/15. Eski HTML eşleştiricisi ve sabit kart sayısı yeni filtreli arayüzle uyuşmuyor. Üçüncü paket `git` alt sürecine erişim verilen tekrarda 1/1 geçti. Tam depo Node taraması ve bütün doğal uzun savaş matrisi **NOT RUN**. [Önceki 28 paket](SAVAS-SAHA-BUTUNLUK0-SONUC.md) · [Bu turun günlükleri](evidence/savas-sistem-v2/node/) · [Arşiv tekrarları](evidence/savas-sistem-v2/node-son/)

## 8. Madde bazında kabul

| Madde | Durum | Kanıt veya açık iş |
| --- | --- | --- |
| 41 · CPU | **FAIL** | Önceki bütünleşik ölçüm %5 sınırını aştı. Son teyit ve ortam gürültüsü aşağıda. |
| 43 · Save8 | **PASS hedefli** | A10 ve yaşayan keşif emri, muharebe ve üretim kuyruğu, iki gerçek kayıt 30/180 gün. Arşiv taraması ayrıca raporlanır. |
| 70 · Yorgunluk ve barış | **KISMEN** | İnsan kararı, net muharebe etkisi, istikrar, AI–AI kapanışı ve iki gerçek savaş tekrarında kanıt. Bütün özel savaş ve uzun doğal kapanış matrisi açık. |
| 74 · Canlı HUD | **KISMEN** | Beş kullanılabilir görünüm ve portre döndürme katmanı. İki misafirin yetkili değerleri ve yerel ayar doğrulandı. Fiziksel Android açık. |
| 59 · Muharebe | **KISMEN** | Üç tohum, iki adım, muharebe ortasında eşitlik. Çoklu koalisyonda doğal uzun hız matrisi açık. |
| 60 · Yetişen takviye | **KISMEN** | 160 birim gerçek hareket ve iki yaşayan filo. Bütün uzun mesafe ve hız matrisi açık. |
| 61 · Nötroniyum | **KISMEN** | +360 gerçek hasar, devri, yıkım ve Save8. Geniş doğal denge ve ayrı MP hasar koşusu açık. |
| 68 · Hiperkalkan | **KISMEN** | Normal ve pulsar karşı oyunu kontrollü. Doğal üretim ve maliyet serisi açık. |
| 67 · Filo bileşimi | **KISMEN** | 301/500/1000 ücretli üretim ve teslim, şablon, birleşme ve Save8. Uzak rota ve otomatik takviye ölçek matrisi açık. |
| 72 · Tersaneler | **KISMEN** | İki gerçek kayıtta halka kusuru tekrarlandı, bedelli üretim geçti. Sabotaj, sahiplik, takviye ve MP siparişi kanıtlı. Tam MP sevkiyat ve yeniden bağlantı matrisi açık. |
| 57 · Geçiş rotası | **KISMEN** | Doğru yön ve alternatif rota işlendi. Tarihsel rotanın gerçek emir dizisi bilinmiyor. |
| 58 · Rota nedeni | **KISMEN** | Bilinen ilk engel ve gizlilik denetlendi. Bütün diplomatik davet yüzeylerinde aynı ayrıntı denenmedi. |
| 73 · Sahiplik | **KISMEN** | Gerçek kayıt sayımı, tarafsız halka ve ücretli karakol doğrulandı. Geçmişte reddedilen sistem kesin belirlenemedi. |
| 65 · İttifak feshi | **KISMEN** | Sadakat, karşı teklif, Save8, tek ödeme ve koruma engelleri. Doğal AI teklif sıklığı açık. |
| 66 · Ayrılık ve geri alma | **KISMEN** | Kontrollü ayrılık, senyör izni ve fetih. Kullanıcının tarihsel izin zinciri bilinmiyor. |
| 71 · Savaş tarafları | **KISMEN** | Aktif teklif ve ilan öncesi farklı mekanizmalara kayıtlı onay. Özel davet yollarının tamamı aynı gün kadro değişimiyle sınanmadı. |
| 54 · Liste filtresi | **KISMEN** | Yerleşim ve teknoloji filtresi ile geçici engel ayrımı. Tüm ırk ve gezegen bileşimleri açık. |
| 55 · Genel tercih | **KISMEN** | Yerel tercih tarayıcı yeniden açılışında kaldı. Çok gezegenli MP inşa matrisi açık. |
| 56 · Habitat | **KISMEN** | Gerçek erişim metni ve maliyet. Fiziksel cihaz ve bütün yörünge-koloni matrisleri açık. |
| 44 · Multiplayer | **KISMEN** | 100/500 yerel üç oyuncu. WAN/LAN ve fiziksel Android NOT RUN. |
| 62 · Olay çubuğu | **KISMEN** | Gerçek iki kayıt 17/17, Chromium dokunma ve yerel relay regresyonu. Kullanıcının fiziksel cihazında doğrulanmadı. |

46 tamamlanan, 18 koşullu ve 10 açık madde önceki 74 maddelik çalışma panosudur. Bu raporun 21 maddelik kabul tablosu yeni kanıt düzeyini gösterir. Genel kapı açıkken önceki tam kabul sayısı artırılmadı.

## 9. Tekrar komutları

```bash
STARS_SAHA_MODE=v2 node tests/savas_saha_butunluk0_test.cjs politika diplomasi muharebe filo
STARS_REAL_SAVES=<yerel-2240>:<yerel-2263> STARS_REPLAY_DAYS=180 node tests/savas_saha_butunluk0_test.cjs devam
node tests/savas-sistem-v2-save.cjs
STARS_YARD_LONG=1 node tests/savas-sistem-v2-yard.cjs
node tests/savas-sistem-v2-saha.cjs <yerel-2240> <yerel-2263>
STARS_CHROMIUM_PATH=/usr/bin/chromium node tests/browser-savas-sistem-v2.cjs
STARS_REAL_SAVE=<yerel-kayıt> STARS_TOUCH=1 node tests/browser-event-gorunurluk0.cjs
MP8_SCEN=FQ MP8_FQHUD=1 MP8_HUD_LOG=1 node tests/browser-mp8.cjs
MP8_SCEN=WF MP8_WF_V2=1 MP8_ONLY='WF0 |WF-V2' node tests/browser-mp8.cjs
STARS_ROOT=<K0-çalışma-ağacı> STARS_PERF_PAIRED=1 STARS_PERF_CPU=1 STARS_PERF_FOREGROUND=1 node tests/browser-savas-saha-perf.cjs
python3 tools/verify-release.py
git diff --check
```

500 sistem için ilgili komuta `MP8_FQ500=1` veya `MP8_WF500=1` eklenir. `STARS_PERF_SAVE` verilirse sabit gerçek çalışma yükü özel yerel kayıttan okunur. Testin çıktısı yalnız zamanlar, hash ve RNG özeti içerir.

## 10. Devir ve saha kontrolü

100/9 için son doğrulanmış CPU farkı adımda +%14,04 ve ayda +%23,39. Bir sonraki performans karşılaştırmasında aynı başlangıç Save8’iyle A2 ve son adayı doğrudan profillemek, savaşsız sıcak döngü ile yeni kuralların etkin olduğu ayı ayrı seçmek gerekiyor. Böylece A/A farkıyla aynı ölçekte olan aylık maliyet daha ayrıntılı incelenebilir.

Fiziksel cihaz kontrolünde 800×360 civarında HUD, filo çubuğu ve olay kartı birlikte görünürken haritaya dokunma, özel ayarlar ve kayda dönüş sınanmalı. 2263.02’de oyuncunun kurduğu sahipsiz tersane halkasından korvet siparişi ve tekrar takviye komutu, ardından etki alanı içindeki sahipsiz bir sisteme karakol ve gerçek sahiplik değişimi ayrı senaryolar. Çok oyunculu saha kontrolünde iki farklı telefonla sahip ve yabancı koltuk, gerçek bağlantı kopması ve aynı bekleyen açık cephe davetinden yeni odaya devam ayrı doğrulanmalı.

Taslak PR #130 açık. 19/19 çalışma zamanı manifest girdisi doğrulandı. Bu sonuç yayın ve dağıtım kabulü vermiyor. [Taslak PR](https://github.com/sarsiss12-dot/Star/pull/130)
