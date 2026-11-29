# CODEX-TİCARET-TEMAS.0 sonuç raporu

**Karar: YAYIN BLOKE.** Kontrollü senaryoda daha erken fiziksel temas, gerçek ticaret paktı ve iki yönlü kargo doğrulandı. Doğal 500 sistem / 16 AI / tohum 23 koşusunda paylaşımlı hedefle ulaşan çift sekiz teslimat yaptı; kontrol o çifte aynı gün ulaşmıştı. Altı kampanyanın ortak sürelerinde adayın toplam imzası 112'de kaldı ve teslimatlar 1.233'ten 1.141'e düştü. Büyük galaksi alt kümesinde teslimat değeri göstergesi de geriledi. Aday ve güvenlik düzeltmeleri p57 tabanlı taslak PR'da incelenebilir. P58 yayın paketi hazırlanmadı. [PR #85](https://github.com/sarsiss12-dot/Star/pull/85) · [Kampanya tablosu](evidence/ticaret-temas0/kampanya/ozet.json)

## Taban ve gerçek değişiklikler

PR #84 ve uzak dal başlangıçta aynı `ec0fa3b72c65b2a2a7cd1f8143da6e99fbd4cb28` HEAD'indeydi. Doğrulanmış önceki oynanabilir kaynak `320bb9c853f058384922a8b97a9fbc3ce6959c27`. Karşılaştırma `96h10p57 / MP.8.9b56`, Save8 v8, MP paketi 4, protokol 1 ile yapıldı. Adayın ölçülen çalışma zamanı `5df6423c`; `78e710d6` ve `aefbc43e` aynı çalışma zamanını ek tarayıcı ve kayıt senaryolarıyla doğruladı. Son ürün commit’i `1c93cd35` kayıtlı MP misafirlerini mevcut insan ticaret kararına ekledi. Son MP değişikliğinden önce ve sonra üç tek oyunculu Save8 girdisi aynı bir aylık Save8 özeti ve RNG ile sonuçlandı. [Önceki kabul](CODEX-TICARET-AI-SONKABUL0-SONUC.md) · [Tekrar komutları](../../research/ticaret-temas0/README.md)

| Soru | Kaynakta doğrulanan davranış |
|---|---|
| AI sensör paylaşımını nasıl kullanıyordu? | `visionTick`, `visionFrom` ve vasallık için harita yazıyordu. Bilim gemisi planlayıcısının canlı görüşü kendi sensörüyle sınırlıydı. İnsanın harita bağlamı doğrudan paylaşımın canlı görüşünü gösterebiliyordu. |
| `visionFrom` ve `shareVis` farkı nedir? | `intel` müzakere maddesi veren → alan yönünde `visionFrom` açar. Karşılıklı maddeler iki yön açar. `shareVis` ayrı, karşılıklı bir bilgi anlaşmasıdır; iptali iki tarafı etkiler. Aday her iki biçimde doğrudan sağlayıcının kendi sensörünü kullanır. Vasallığın mevcut harita güncelleme yetkisi korunur. |
| Bilgi sınırı nerede bozuluyordu? | Eski `shareVision`, sağlayıcının `seen` kaydının kaynağını ayırt etmiyordu. B'nin C'den öğrendiği harita A'ya taşınabiliyordu. Aday gerçek görüş, ziyaret ve araştırmayı ayırır. Paylaşımdan öğrenilen kalıcı harita alıcıda tutulur; aktarım yetkisi kazanmaz. |
| Yeni hedef nasıl seçiliyor? | Bilim gemisi planı meşru, canlı paylaşımla bilinen yabancı yerleşime sınırlı ağırlık verir. Fiziksel yol, sınır/geçiş, görünür tehdit ve ikmal denetimleri uygulanır. Erişilebilir hedef ve seyahat süresi normal keşif fırsatlarıyla kıyaslanır. |
| Kimlik, temas ve liman nasıl ayrılıyor? | Yetkili harita ve canlı görüş; karşılıklı diplomatik teması, yabancı stok/teknoloji bilgisini veya liman kullanım hakkını oluşturmaz. Gerçek temas mevcut `arrive()` yolunda iki taraflı açılır. Canlı görüşteki limanın ticari tanınması karşılıklı temastan sonra mümkündür. Ticaret ve transit kapıları ayrıca uygulanır. |
| İnsan onayı neden değişti? | AI'nın karşılıklı sensör ve casus ağı paktı insan denetimini yalnız host koltuğunda uyguluyordu. Bütün insan koltuklarından gerçek teklif yanıtı beklenir. Güncel tarayıcı testi uzak oyuncu için aynı kuralı doğrular. |
| Uzak insan yeni temastan ticaret teklifi alabiliyor mu? | Aylık ticaret taraması önceden yalnız host koltuğunu insan sayıyordu. Kayıtlı misafirler kendi stoklarına göre hedeflenmeden aynı insan teklif şablonunu alır. Mevcut host kuyruğu gerçek kabulü bekler; misafir adına anlaşma imzalanmaz. |
| Aracılı ilk temas gerekli miydi? | İlk hedef ve doğal kanıt için fiziksel temas yeterliydi. Yeni tanıştırma mekanizması eklenmedi. S5 **NOT RUN**. |

[Keşif ve Save8](../../main.js) · [Diplomasi](../../diplomacy.js) · [AI teklifleri](../../ai.js) · [Ticaret](../../commerce.js) · [Host](../../research/mp0/mp-core.js)

## Aynı Save8 üzerinde kontrollü zincir

| Senaryo | Sonuç | Gözlem |
|---|---|---|
| S1 paylaşım yok | PASS | Alıcı kaynağın özel haritasını öğrenmedi; otomatik temas ve ticaret açılmadı. |
| S2 geçerli paylaşım | PASS | Hem tek yönlü `visionFrom` hem karşılıklı `shareVis`, adayda aynı kullanılabilir canlı hedefi verdi. Kontrol normal hedef 1'i seçti. Aday 1–2–3–4 rotasıyla hedef 4'ü seçti. |
| S3 gerçek fiziksel temas | PASS | Adayda **124. gün** A↔C teması. Kontrolde **170. güne kadar** temas yok. Hedef seçimi anında temas ve yabancı limana ticari yetki yoktu. |
| S4 ulaşılamayan veya savaşla kapanan yol | PASS | Yol yokken keşif emri ve temas oluşmadı. Savaşta canlı paylaşım kapanır. |
| S5 aracılı tanıştırma | NOT RUN | Ürün kapsamı mevcut fiziksel karşılaşma yolunu kullanır. |
| S6 temastan ticarete | PASS | Önce C limanı canlı görüşe rağmen tanınmıyordu. Düzeltmeyle gerçek ticaret paktı gün 180, iki yönlü sözleşme gün 330, yükleme 332 ve 362, teslimat 346 ve 376. Dört farklı kimlikle toplam 29 enerji ve 31,8 mineral teslim edildi. Paktın ayrıca ödediği 40 mineral teslimat toplamına dahil edilmedi. |
| S7 paylaşımın bitişi | PASS | Bitiş/savaş sonrası canlı görüş kapanır. Meşru kalıcı harita bilgisi kalır. Ticaret için yalnız güncel görüş, temas ve mevcut haklar kullanılır. |
| S8 çoklu paylaşım | PASS | A↔B↔C'de A, B'nin C'den aldığı kapsamı çekemedi. Kayıt/yükleme ve tekrarlı paylaşım bunu değiştirmedi. |

Kontrollü keşif ve ticaret adımları borçsuz yollar, meşru transit hakları ve mevcut stoklarla hazırlanmış aynı Save8 fikstüründe çalıştırıldı. Fikstür, doğal kampanya sıklığı veya krizden kurtulma iddiasına dayanak yapılmadı. [Kontrol](evidence/ticaret-temas0/temas-kontrol.json) · [Doğrudan aday](evidence/ticaret-temas0/temas-aday.json) · [Liman kapısı önce](evidence/ticaret-temas0/liman-kapisi-once.json) · [Teslimat ve tekrar](evidence/ticaret-temas0/temas-ve-ticaret.json)

## Doğal kampanyalar

Aşağıdaki değerler her çiftin tamamladığı ortak ayda p57 → aday. Kontrol ve aday 100/9 tohum 99'da ay 198'de, 100/9 tohum 404'te sırasıyla ay 183 ve 180'de son insan kolonisi düşünce doğal olarak bitti. Tabloda “değer” teslim veya kayıp anında ölçülen alıcı teslimat değeri eksi göndericinin yüklenen kargo değeri toplamıdır. Yolda kaybedilen yükün gönderici değeri dahildir. Gösterge bütün fayda ve maliyetleri ölçmez ve krizlerin nedensel parasal karşılığı olarak kullanılmadı.

| Sistem / tohum / ortak ay | Kurucu AI çifti | Pakt | Fiziksel imza | Yükleme | Teslimat | Değer | AI koloni / gemi gövdesi |
|---|---:|---:|---:|---:|---:|---:|---:|
| 100 / 11 / 240 | 28 → 28 | 22 → 34 | 69 → 58 | 746 → 562 | 740 → 556 | 490,2 → 505,1 | 66 → 67 / 571 → 600 |
| 100 / 99 / 198 | 28 → 29 | 32 → 29 | 15 → 15 | 146 → 142 | 143 → 136 | 176,3 → 180,3 | 40 → 64 / 394 → 655 |
| 100 / 404 / 180 | 26 → 32 | 37 → 37 | 19 → 30 | 292 → 402 | 291 → 393 | 203,5 → 330,4 | 63 → 42 / 551 → 397 |
| 500 / 11 / 120 | 42 → 56 | 34 → 36 | 0 → 1 | 0 → 2 | 0 → 0 | 0 → 0 | 76 → 72 / 636 → 671 |
| 500 / 23 / 120 | 47 → 50 | 51 → 54 | 8 → 6 | 54 → 46 | 53 → 46 | 63,2 → 23,7 | 78 → 75 / 555 → 597 |
| 500 / 404 / 120 | 34 → 35 | 29 → 41 | 1 → 2 | 6 → 10 | 6 → 10 | 8,5 → −0,6 | 60 → 70 / 573 → 608 |
| Toplam | 205 → 230 | 205 → 231 | 112 → 112 | 1.244 → 1.164 | 1.233 → 1.141 | 941,7 → 1.038,9 | — |

- Güvenli gidiş rotası kapısını geçtiği açıkça kaydedilen AI çiftlerinin koşu toplamı 23 → 32 (500 sistemde 4 → 5). Bu alt sınır dönüş yolu ve pozitif teklif şartlarını içermez. Altı koşuda teslimat yapan benzersiz çiftlerin koşu toplamı 19 → 24. Dokuz kez canlı paylaşımlı hedef seçildi; üçü aynı filo ve hedefte izlenebilen karşılıklı ilk temasa ulaştı. Eşleştirmede kontrolde bulunmayan bir temas, aynı gün kurulan bir temas ve kontrolden daha geç kurulan bir temas var. Aracılı temas yok. 500 sistem alt kümesi fiziki imza 9 → 9, teslimat 59 → 56 ve değer göstergesi 71,68 → 23,14. En az bir ay aktif görülen paylaşım çiftlerinin koşu toplamı 98 → 109. Görüş yoluyla iletilen kalıcı harita devlet-sistem kayıtları 11.413 → 8.559; eski transitive kapsam daha genişti. Bu sayım tek başına kaybolan gerçek keşif sayısını vermez.
- **500 / 23**: 1–16 çifti 612. gün canlı paylaşımlı hedefe vararak tanıştı, 690. gün ticaret paktı kurdu, 2.940. gün imzaladı, 2.942. gün yükledi, 3.011. gün ilk iki kargoyu teslim etti. Dört turda 64 enerji ve 38,4 mineral teslim edildi. Kontrolde aynı filo aynı sisteme 612. günde kendi rotasıyla vardı ve pakt aynı 690. günde kuruldu. Kontrol imzası gün 3.480 ve tek teslimatı gün 3.551. Adayın daha erken yük açması, daha erken fiziksel temas etkisi sayılmadı. Adayın 2.940. gün karar öncesi Save8’iyle yapılan yalıtılmış tekrarda eski ve yeni liman tanıma aynı şartlarla aynı sözleşmeyi imzaladı ve RNG eşit kaldı. Dolayısıyla bu çiftteki imza farkı, yalnız liman tanıma değişikliğine de bağlanamadı. Bu sevkiyatların ölçülen alıcı ve gönderici birim değerleri eşit; bu çift için kıtlık giderimi kanıtlanmadı. Tüm koşuda düşük stok ve negatif aylık üretim birlikte geçen enerji durumları 78 → 15 devlet-ay. Bu toplu farkın nedeni tek anlaşmaya bağlanamaz.
- **500 / 11**: Kontrol m120'de sıfır imza/sıfır teslim. Aday 3.540. gün 2–3 hattını imzaladı, 3.542. gün iki yük çıkardı. 132 aya uzatmada kontrol hâlâ sıfır; aday 3.606. gün ilk çift yönü tamamladı ve 3.876. güne kadar sekiz teslimata ulaştı. Paylaşımlı keşifle tanışan çift **13–12** 3.212. gündeydi ve 3.240. gün ticaret paktı açtı. Kontrolde bu çift 120 ayda hiç tanışmadı. Pakt sonrasında 11 aylık değerlendirmede karşılıklı arz-talep, son iki değerlendirmede küresel rota bütçesi kapısına takıldı. 2–3 teslimi 13–12 temasına atfedilemez.
- **100 / 11**: Paylaşımlı 4–1 teması gün 5.706,5; p57 bu çifti gün 4.761’de karşılaştırdı. Adayda önce ambargo/siyasi kapı, sonra güvenli rota kapısı; fiziksel teslimat gerçekleşmedi. **100 / 404**: toplam teslimat ve değer göstergesi arttı, koloni ve gövde kaybı ile birlikte. Gıda kıtlığı 134 → 86, enerji 4 → 62, mineral 62 → 79, alaşım 17 → 27 ve tüketim malı 213 → 171 devlet-ay. Eşit toplamlar farklı devletlerin daralmasını gizleyebilir; kaynak ve devlet kırılımı özet veride.
- **Denge**: 500/16 tohumlarında bilim gemisi içeren filo kaybı kayıtları 78 → 100. Muharebe kayıtları 68 → 85, yıpranma 10 → 15. Paylaşımlı hedef seçen iki filo daha sonra yıpranmayla kaybedildi; kayıtlar seçilen görevden sırasıyla 993,5 ve 2.459,5 gün sonradır. Toplam kampanya 178 → 191; tek kaydın birden çok bilim gemisi içerebilmesi nedeniyle bu bir filo kayıp olayı sayısıdır. 500/23'te en büyük federasyon payı %22,2 → %27,8; 100/11'de %44,4 → %50; 100/99'da %44,4 → %20. 100/11'de yaşayan AI savaş uçları 2 → 8. Hepsinin tek bloğa toplandığı bir örnek yok. Askerî filo kuvveti puanı, benzersiz görülen yabancı liman serisi ve dış yardım kaynaklı kesin krizden çıkış **NOT RUN**. Gemi gövdesi ve bilim filosu sayısı arşivlendi. [Ham ve devlet kırılımlı özet](evidence/ticaret-temas0/kampanya/) · [132 ay uzatma](evidence/ticaret-temas0/kampanya/uzatma/ozet.json)

### Baskın sonraki kapı ve nedensellik

Karar hunisinde aynı kapsama süresinde temas engeli 55.486 → 55.974, güvenli rota yok 5.145 → 5.314, siyasi engel 4.441 → 4.504, liman eksikliği 2.629 → 3.048, arz-talep 2.789 → 2.790, rota bütçesi 3.586 → 5.663 olay. Bunlar tekrar eden karar olaylarıdır. Daha çok kurucu çift birbiriyle tanışırken sonradan doğan devletler, siyasette değişen durumlar ve aynı çiftin yeniden taranması temas engeli sayısını değiştirebilir.

500/11 ay 120 arşiv Save8'indeki tek aylık tekrar bütün adaylara daha büyük ortak bütçe vermeden yapıldı. Ortak bütçede atlanan normal AI çiftleri sonra aynı stokla tek tek denendi. Kontroldeki 25 çiftin 23'ünde mevcut liman taraması güvenli yol bulamadı, ikisinde karşılıklı teklif yoktu. Adaydaki 27 çiftin 25'inde taramada yol, ikisinde teklif çıkmadı. Bu örnekte bütçeyi artırmak geçerli ticaret üretmedi. Serbest rotayı, anlaşma şartlarını ve ekonomik eşikleri değiştirmek için dayanak yoktu.

Son aday 500/11'de aynı 120. ay Save8 ve RNG sonucunu yeniden üretti. Bu aday kaydında 12–13 için 25 liman eşleşmesinin tamamı iki yönde sorgulandı. Güvenli rota çıkmadı. Devlet 12, diğerinin beş limanından üçünü tanıyordu. Devlet 13, 12'nin limanlarının hiçbirini o anda tanımıyordu. Kargo için mevcut transit müzakere yolu da iki yönde açılmadı. Tek pozitif ihtiyaç skoru, 1.288,5 stok karşısında aylık 3,29 tüketim malı açığıydı. Pakt bu koşullarda acil ithalat fırsatı üretmedi. [Aday rota ve stok tekrarı](evidence/ticaret-temas0/kampanya/kontrollu/rota-kapisi-aday.json)

500/11'de aylık RNG ilk ayrışma gün 660. Paylaşımlı keşif kapalı gözlem kolunda gün 810'a sarktı; eski harita aktarımıyla gün 660 kalırken adaydan gün 840'ta ayrıştı. Eski liman tanıma 36 ay boyunca adayla aynı RNG izindeydi. İlk açık biçimde paylaşıma dayandırılan fiziksel temas çok sonra gerçekleşti. Doğal sonuçların tamamını üç işaretlenmiş temasa bağlamak bu yüzden mümkün değil. Dar hedef seçimi ayrıca aynı kontrollü Save8'de çalıştı; doğal fayda ve regresyon matrisi doğrulanmadan ürüne alınmadı. [Ayrıştırma ve rota tekrarları](evidence/ticaret-temas0/kampanya/kontrollu/) · [2.940. gün liman tekrarı](evidence/ticaret-temas0/kampanya/kontrollu/liman-karar-2940.json)

## Multiplayer ve regresyon

Yerel üretim relay'i, TLS vekili, Chromium ve host + iki misafir gerçek sayfalardan çalıştı. Hassas dünyayı host hesapladı. Açık pencerenin bekletmesi ve bağlantı katmanındaki yapay kesinti, pencere kapalıyken misafir haritasının ilerlemesinden ayrı ölçüldü.

| Denetim | Sonuç | Doğrulanan yol |
|---|---|---|
| T + CT1/CT2 | 10/0 PASS | Gerçek sensör anlaşması, uzak insanın onayı öncesi ödeme ve görüş yok, üçüncü misafirin yanlış yanıtı reddedildi, 45 Etki tek kez, ikinci kabul reddedildi. |
| CT1–CT5, yalıtılmış Chromium | 6/0 PASS | Fiziksel temas sonrası uzak insanın gerçek pakt ve kargo kartı. İki yönlü tekil teslim, taraf olmayan misafirde sözleşme yok. Kabul edilen iki yük 8 enerji ve 6 mineraldi. C kopukken host ilerledi. Save8 ve relay yeniden başlatma sonrası iki misafir kendi devletine döndü; temas, sensör, pakt, RNG, stok ve makbuzlar aynı kaldı. Önceki teklifin tekrar kabulü reddedildi. Aynı senaryonun önceki adayda Node negatif kontrolü yalnız pakt adımında başarısız oldu. |
| TZ | 9/0 PASS | İki insanlı transit onayı, kısmi onayda ödeme yok, kopma ve relay yeniden başlatma, izin yenileme, yeni oda ve tek teslim. |
| TR / TL | 6/0 ve 5/0 PASS | Yoldaki konvoy Save8 ve yeni odada tek teslim, misafirler arası izin, ret/karşı teklif/geri alma/süre sonu. |
| J / FA | 5/0 ve 5/0 PASS | Ayna/emir ve federasyon testleri. |
| I100 / I500 | 4/0 ve 4/0 PASS | 8 ve 15 dakika, harita ilerlemesi, filo hareketi, gerçek B → C sensör olayı, yakın özel alan ve Save8 sonrası ilgili aynalar. Son kaynakta sırasıyla 318 ve 582 örnek, eşik üstünde beklenmeyen takılma 0. |
| TA 500 birleşik alt set | 3/0 PASS | Devam eden fiziksel kargo ve filo emri aynı galaksi ilerlemesinde, uygun misafir aynası. Diğer TA maddeleri bu seçili koşuda NOT RUN. |
| Tek uzun oturumda bütün yeni işlevler | NOT RUN | Uzun I görüş ve yeniden bağlantıyı, ek TA aynı anda kargo/filoyu, TZ ve TR relay/kayıt/teslimi birlikte sınadı. Yeni AI fiziksel teması → insan ticaret teklifi → kargo zinciri kısa yalıtılmış Chromium koşusunda izlendi. |
| Fiziksel Android, LAN, uzak internet, canlı Render | NOT RUN | Yerel otomasyon kapsamı. |

Geçmiş üç gerçek düzeltme adayda tekrar doğrulandı. Filo defteri geri alma 534/0; bozuk diplomatik teklif mineral aktarmadı ve kayıt/RNG değişmedi; muharebe raporu Chromium dokunuşuyla kapanıp kayıtta korundu, filo ve RNG değişmedi. Eski p53 Save8 ve MP paket 4 örneği iki yoldaki yükle açıldı, teslimler tek kez yazıldı. Son kaynakta T+CT1/CT2 10/0, ayrı CT1–CT5 6/0 yeniden geçti. Önceki birleşik çalıştırmada T6 yeni oda ve buna bağlı T7 zaman aşımı kaydetti; B sayfasında `Commerce is not defined` de görüldü. Bu önceki günlük arşivde duruyor. [Chromium günlükleri](evidence/ticaret-temas0/mp/) · [Node ve eski kayıt kanıtları](evidence/ticaret-temas0/node/)

## Save8, RNG ve performans

Save8 v8 sistem kayıtlarında isteğe bağlı `nc` alanı doğrudan gözlemin kaynağını tutar. Eski kaydın kaynağı belirsiz keşfi oyuncunun mevcut haritasında kalır. Eski alanlar için canlı görüş yeniden hesaplanır; yükleme yeni temas açmaz. Aynı aday dalında aynı başlangıçtan kayıt/yükleme tekrarı bayt ve RNG eşitliğini korudu. Galaksi üretim testi 18 yapılandırmada yeni alanın başlangıçtaki gerçek görüşle eşleştiğini, bu alan çıkarıldığında eski Save8'in kalan baytlarının aynı olduğunu ve RNG eşitliğini doğruladı. Doğal kampanyalarda yeni oynanış kararları kontrolle sonraki RNG akışını değiştirebilir.

İlk ABBA/A/A CPU çalışması üç girdi için eşleşmiş 12 tekrar/kol, 30 günlük tam simülasyon ve aynı Save8 kullanır. Ölçülen A/B CPU p95 değişimleri 100/9 m120 **−%5,72**, 500/16 m120 **−%2,97**, 500/16 m180 **−%5,47**. A/A sırasıyla **+%49,07**, **+%20,71**, **+%8,35**. Bu gürültüyle %5 kapısına PASS verilmedi. İkinci sabit çekirdekli ve ısındırılmış koşuda 24 tekrar/kol A/B sırasıyla **+%0,49**, **+%12,24**, **−%4,41** ve A/A **+%42,27**, **+%26,90**, **+%0,45**. Veriler ilk iki senaryoda ölçüm kararlılığını tek başına sağlamadı. Profil ölçümü gözlemci sarmalayıcılarıyla ayrı alındı. Kol içi Save8/RNG ve A/A eşitliği, her kolun tekrarda aynı davranışı ürettiğini sınadı.

Son aday için A/B ve A/A dört ayrı çalışan süreçte iç içe ölçüldü. Her girdi ve kol için 4 ısınma, 12 ölçüm. Aşağıdaki süreler tam ayın milisaniye cinsinden CPU süresidir.

| Aynı Save8 girdisi | CPU medyan p57 → aday | CPU p95 p57 → aday | A/B p95 | A/A p95 |
|---|---:|---:|---:|---:|
| 100/9 ay 120 | 264,06 → 275,55 | 360,78 → 393,42 | +%9,05 | +%7,31 |
| 500/16 ay 120 | 1.289,23 → 1.267,03 | 1.476,67 → 1.454,25 | −%1,52 | +%18,37 |
| 500/16 ay 180 | 3.147,95 → 3.262,63 | 3.500,26 → 3.623,78 | +%3,53 | +%10,34 |

A/A aynı kodla %7–18 ayrıştığı ve ilk iki A/B denemesinin yönleri değiştiği için **%5 performans kapısı doğrulanamadı**. Yalıtılmış tek profil adayda paylaşım kapsamına 121 / 600 / 461 çağrı ve 2,87 / 23,31 / 45,91 ms gösterdi. Bu iç içe işlev süreleri toplam aylık farktan ayrı değerlendirilir. Duvar süresi ve çağrı sayaçları ham dosyada. [İlk ABBA](evidence/ticaret-temas0/perf/abba.json) · [Isındırılmış ABBA](evidence/ticaret-temas0/perf/abba-tekrar.json) · [Son aday ABBA ve A/A](evidence/ticaret-temas0/perf/abba-son.json)

İlk tam Node taraması 257 paket, 6.883 PASS / 49 FAIL. Tek yeni fark, tarihsel `beta_galaxy0` G2 ham kayıt beklentisiydi. Yeni `nc` alanının değerini ve Save8’in kalan baytlarını birlikte doğrulayan test hedefli olarak 9/0 geçti.

**Son tam Node ham taraması 257 paket, 6.885 PASS / 48 FAIL**, Node v24.22.1, Debian 13, iki işçi, 180 saniye paket sınırı, yaklaşık 35 dakika. PR #84’ün 256 paket / 6.880 PASS / 48 FAIL ham referansına göre paket durumlarındaki tek fark yeni temas testinin 5/0 eklenmesi. Önceki 48 ham FAIL içinde ağır donanma zaman aşımı yine var. Ağır donanma aynı 180 saniye sınırıyla yalıtıldığında 52,35 saniyede 8/0, müzakere paketi ayrı tekrarda 90/0 geçti. Doğrudan tekrarlar tam tarama sayılarına eklenmedi. PR #83’ün 6.888 PASS / 47 FAIL sonucu ayrı bir ham koşudur. [İlk ham tarama](evidence/ticaret-temas0/node/summary.json) · [Son ham tarama](evidence/ticaret-temas0/node/summary-final.json) · [Paket farkları](evidence/ticaret-temas0/node/paket-farklari-final.json) · [Donanma tekrarı](evidence/ticaret-temas0/node/faz93d1-final.log) · [Müzakere tekrarı](evidence/ticaret-temas0/node/faz86c_3-final.log.gz)

## Yayın kararı ve devir

P57 sürüm kimlikleri, MP protokolü ve paket sürümü korundu. Adayın değiştirdiği çalışma zamanı dosyaları için p57 çalışma manifesti doğrulandı. P58, yeni ZIP, canlı Render ve ana dal birleşimi oluşturulmadı. Yayın kararı için en büyük açık, kontrollü lojistik ve tek doğal ortaklık kazanımının 500 sistem ve diğer denge sonuçlarına yayılamaması. Güvenlik düzeltmelerini değerlendirmek için küçük bir sonraki aday paylaşım kaynağı ve insan onayını koruyup keşif hedefi etkisini ayrı sınayabilir. Ticaret motoruna yeni bütçe, karşılıksız izin veya otomatik temas kuralı için ölçümde gerekçe çıkmadı. [Devir](CODEX-TICARET-TEMAS0-DEVIR.md) · [Aday PR](https://github.com/sarsiss12-dot/Star/pull/85)
