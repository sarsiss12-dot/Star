# SAHA-UX-ACİL.0 · Tek yapı kataloğu, kültür sayacı ve sol menü · Sonuç

**Karar: KISMEN.** Cihaz testinde bildirilen üç sorun gerçek Chromium'da yeniden üretildi, düzeltildi ve sınandı. "Kısmen" kalmasının nedeni, kullanıcının gerçek telefonunda henüz denenmemiş olmasıdır.

Taban [PR #149](https://github.com/sarsiss12-dot/Star/pull/149) @ `b5297b27`. Dal `codex/stars-saha-ux-acil0`, taslak [PR #150](https://github.com/sarsiss12-dot/Star/pull/150), #149 dalına. Commit'ler: `5b2679cf` (motor, ekran, MP, testler), `c49c8cc6` (iş kartında maliyet, kanıtlar), ardından bu rapor. Kimlik 96h10p58m2sb1 / MP.8.9b57m2sb1 / Save8 v8 / protokol 1 aynı. Şirket, banka, sentez, yayın, ZIP, merge ve Render yok. Bitiş SHA'sı teslim mesajında.

## 1. Üç sorun

| Görev | #149'da görülen | Şimdi | Kanıt |
|---|---|---|---|
| **01 · İnşaat** | Gemi sistemdeyken aynı dokuz yapı iki ayrı listede çıkıyordu; FİLO sayfasında üçüncü bir pencere vardı. Bütün gemiler meşgulken iş ancak ayrı bir düğmeyle bir gemiye bağlanabiliyordu | Sistem panelinde **tek katalog**. Dokununca en erken varacak uygun gemi gider; boşta gemi yoksa iş sıraya girer | [panel önce / sonra](evidence/saha-ux-acil0/insaat-paneli-once-sonra.png) |
| **02 · Kültür** | Her gelişme için "Kültür seçilebilir" kartı. Üst liste altı kart tuttuğundan bu kartlar **gerçek diplomatik teklifi dışarı itebiliyordu** | Kart yok. Kültür düğmesinde, ekran başlığında ve sekmelerde sayaç; tamamlanma kartı duruyor | [800×360](evidence/saha-ux-acil0/once-sonra-800x360.png) |
| **03 · Sol menü** | Tek sütunlu harita menüsünün 590 pikselinin 268'i görünüyordu, kaydırılabildiğini gösteren işaret yoktu. Bazı etiketler kesikti, menü yan panelin düğmesiyle çakışıyordu | İki sütun, ekran yüksekliğine göre sınırlı, kendi içinde kayar, altta "▾ kaydır" işareti | [844×390](evidence/saha-ux-acil0/once-sonra-844x390.png) |

## 2. İnşaat nasıl çalışıyor

- Panelin başındaki **Uzay yapısı kur** düğmesi kataloğa götürür. Kartta tam ad, bedel ve süre, "i" düğmesinde rota, gemi ve koşullar var. Kilitli yapılar nedenleriyle tek düğmeyle açılır.
- Boşalan gemi, sıradaki **uygun** ilk işi alır. Kaynağı ya da rotası uygun olmayan iş nedenini yazıp bekler, arkasındaki işi durdurmaz.
- Hedefteki boş gemi hemen başlar; birden çok gemi paralel çalışır.
- Yoldaki gemi yok olursa, elle başka yere gönderilirse ya da rotası kapanırsa iş ödemesiz sıraya döner. Hedef başka devlete geçerse iş gerekçesiyle kapanır.
- **Bütün inşaat işleri** satırı her işin yerini, gemisini, durumunu, maliyetini ve **İPTAL ET** düğmesini gösterir. Bedel inşaat başlarken bir kez ödenir; başlamış inşaat eskisi gibi iptal edilmez.
- Aynı yapı aynı sistemde ikinci kez sıraya girmez; hızlı çift dokunuş tek emirdir. Nötroniyum platformu bilerek istisnadır, birden çok kurulabilir.
- Kaynak emir anında yetmiyorsa emir alınmaz ve eksik kaynak yazılır. Sıradayken yetersizleşirse iş bekler.

Mevcut inşaat motoru korundu; yalnız gemiye bağlı olmayan bir bekleme sırası eklendi. Yapay zekânın inşaat yolu değişmedi.

**Kayıt:** sıra yalnız doluyken yazılır (`G.construction.pool`). Eski kayıtlar açılır; meşgul bir geminin arkasında bekleyen eski otomatik işler ortak sıraya alınır, birikmiş "seçilebilir" kartları kalkar. Bu sürümün kaydı #149'da da açılır, ancak bekleyen işler (ödenmemiş) düşer.

**Multiplayer:** misafirin dokunuşu aynı host emrine iner, gemiyi host seçer. Sırayı yalnız sahibi görür. Eski istemcinin komutları çalışmaya devam eder.

## 3. Testler

| Koşu | PASS | FAIL | Not |
|---|---:|---:|---|
| Yeni motor testi `saha_ux_acil0_test.js` | 14 | 0 | ardışık / paralel iş, gemi yok, gemi kaybı, rota kapanması, iptal, kaynak, mükerrer, kayıt-yükleme, 0,25× / 1× / 5× çarpan |
| Yeni multiplayer testi `_mp_test.js` | 5 | 0 | sıra, yetki, gizlilik, ayna farkı, yeni oda paketi, eski komutlar |
| Yeni Chromium `browser-saha-ux-acil0-sp.cjs` | 27 | 0 | 800×360, 844×390, 740×320; parmakla kaydırma, son seçeneğe dokunma, sayfa hatası yok. Aynı testin ilk hâli #149'da 7 PASS / 17 FAIL |
| Yeni Chromium multiplayer `MP8_SCEN=SU` | 7 | 0 | host + iki misafir, gerçek dokunuş, kopma ve dönüş, tek bedel |
| Tam Node, 360 paket | 7.742 | 104 | 104'ü de #149'da aynı; **yeni FAIL yok**. `5b2679cf` üstünde koşuldu; sonraki tek satırlık maliyet yazısı için sekiz ilgili paket yinelendi |
| Kültür kapalı eşitlik | 37 | 0 | aylık nokta; Save8 ve RNG #149 ile bayt eşit |
| Dört eski kayıt (100 ve 500 sistem, kültür kapalı / açık) | 36 | 0 | aylık nokta; bayt eşit |
| Kültür açık yeni dünya eşitliği | 62 | 0 | aylık nokta, iki dünya; 14'ü bayt eşit. Kalanında zar ve mekanik alanlar aynı, fark yalnız kalkan kartlar |
| Etkilenen ekranların Chromium regresyonu | 146 | 0 | özel materyal, ticaret, Rakip Doktrinler, kültür, sözleşme, portal, Konsey, olaylar, kurulum, mobil çubuk |
| Yerel multiplayer `UA`, `CT`, `W`, `KN`, `KV`, `E` | 50 | 0 | |
| `browser-95e2`, `browser-mp72`, `browser-mp73` | 42 | 19 | 19'u da #149'da aynı vakalarda FAIL |

Sol menü ayrıca yan panel kapalıyken, kültür kapalıyken, %80 ve %125 ölçekte, adres çubuğu yer kaplayınca (yükseklik 56 piksel azalınca) ve geçici "Şirketler", "Banka" ve uzun etiketli düğmelerle sınandı.

Ay süresi #149 ile aynı düzeyde: 100 sistemde 785 → 767 ve 1.611 → 1.546 ms, 500 sistemde 3.114 → 2.999 ve 20.764 → 20.674 ms (4–12 aylık örnek; kazanç iddiası değildir).

Kaldırılan uzaktan inşaat penceresini ve yinelenen düğmeleri kullanan eski testler tek kataloğa taşındı; bedel, gerekçe ve yetki denetimleri korundu. "Kültür seçilebilir" kartını bekleyen denetim, kartın çıkmadığını ve sayacı doğrular.

**NOT RUN:** kullanıcının telefonu ve diğer fiziksel Android cihazlar, LAN/WAN, canlı Render, özel oyuncu kayıtları. Kullanıcının denediği sürümün kesin HEAD'i bilinmiyor.

Testlerin yakaladığı ve düzeltilen iki kusur: panel dokunuştan ~0,5 saniye sonra yenileniyordu; anında yenileyince de üste gelen iş kartı listeyi kaydırıp hızlı ikinci dokunuşu İPTAL ET'e düşürüyordu. Dokunulan kart artık yerinde kalıyor.

Ham özetler: [testler](evidence/saha-ux-acil0/testler.txt).

## 4. Geçici değerler

| Değer | Neden |
|---|---|
| Bekleme sırasında en çok 32 iş | Kayıt ve ağ boyutu sınırlı kalsın |
| Günde en çok 8 atama denemesi, engelli işe 5 günde bir yeniden bakma | Rota araması günlük süreyi şişirmesin |
| Aynı karta 0,9 saniye içinde ikinci dokunuş sayılmaz | Çift dokunuş |

Üçü de saha denemesinde kesinleşir.

## 5. Sonraki adım

Sırada yabancı sistemlerde şirket kurma. Açık görevler: Borsa gündemi, AI portal gemisi kaynak planlaması, kültür yeteneklerinin ekonomik verimliliği. Multiplayer sohbet askıda.
