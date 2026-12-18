# STARS · Savaş Saha Bütünlüğü 0

## Sonuç

**KISMEN.** Aday, oyun gününe göre muharebe çözüyor. Kontrollü vakada tek tarafın %100 yorgunluğu oyuncunun cephesini artık kendiliğinden kapatmıyor. Savaş haberinde açılış, tarihsel katılım ve aktif cepheler ayrı okunuyor. Bilinen ikili ittifakın sona ermesi açık bir ilan öncesi taahhüt olabiliyor. 300 gemi bileşim sınırı kaldırıldı. İki gerçek kayıtta olay HUD’una dokunarak ayrıntıyı açma ve 30 günlük Save8 devamı doğrulandı. **Genel kabul açık.** Eşlenmiş CPU ölçümünde %5 kapısı geçilmedi. Ayrı bir Save8 testi, elenen devletin filosuna bağlı keşif verisinin yükleme sırasında silindiğini gösterdi.

- Görev belgesi `ccd8a1bfcda25eed80be0bee61cc0b37f62c900f`.
- K0, #128 `3233f275998ca511d0eff033b14af6f84d938d9f`. C0 `4fe8a429f54143045d5a8d4f582c5b09030d5a90`. C0, K0’ın iki commit ilerisinde. Ürün farkı olay HUD’unda alt opaklık sınırı ve ona ait manifest özetinden oluşuyor.
- Uygulama dalı `codex/stars-savas-saha-butunluk0`. Son ürün commit’i `692234f6b1ae1dd87dccb57fc4efd152e7b43bf7`. [Taslak PR #129](https://github.com/sarsiss12-dot/Star/pull/129)
- Oyun `96h10p58m2`, MP `MP.8.9b57m2`, Save8 v8, MP paket 4 ve protokol 1. 19/19 çalışma zamanı manifest girdisi doğrulandı. Yeni kayıt alanları koşullu savaş teklifi meta verisidir. Eski tekliflerin yüklenmesi için alanların bulunması gerekmez. Ürün değişiklikleri `diplomacy.js`, `combat.js`, `main.js`, `ui.js`, `archive-ui.js` ve mevcut MP komut, misafir, ayna uyarlayıcılarındadır. [Ham kanıtlar](evidence/savas-saha-butunluk0/)

## A · İki gerçek kayıt ve tanı

| Kayıt | SHA-256 | Gün | Sistem / başlangıç AI / filo | En büyük oyuncu filosu |
| --- | --- | ---: | --- | ---: |
| 2240.08 | `fe77358a4a2cbd8ff163ba14425244425de86fe2ba6d8b53d21cfcad170aa4f7` | 11.021,0276 | 150 / 9 / 75 | 286 |
| 2263.02 | `7cc575cdac01d640356aceaa9af813698f17344fa54494acf789742969e043f4` | 19.110,0440 | 150 / 9 / 70 | 320 |

Dosya boyutları 2.004.007 ve 2.163.079 bayt. Her ikisi de tohum 175593083. K0, C0 ve aday yüklemesinde `rs`, `sys`, `emps`, `fl`, `warLedger` ve `events` bölüm hash’leri eşleşti. Ham 2240.08 kaydında 5 savaş kartı ve 2 gizli borsa bildirimi var. Ham 2263.02 kaydında 6 savaş kartı, 1 Konsey kartı ve 2 gizli borsa bildirimi var. Yükleme sonrası üç kolda da 2263.02 özeti 5 savaş kartına düşüyor. Konsey kartı ile iki gizli bildirim yükleme özetinde korunuyor. Aday PR farkına gerçek kayıt veya bu kayıtlardan görüntü eklenmedi. C0’ın daha önce uzaktaki geçmişinde bulunan iki görüntü, ürün ağacından silindi. [K0](evidence/savas-saha-butunluk0/K0-kayit-ozet.jsonl) · [C0](evidence/savas-saha-butunluk0/C0-kayit-ozet.jsonl) · [Aday](evidence/savas-saha-butunluk0/Aday-kayit-ozet.jsonl)

| 2263.02 cephesi | Geçen oyun günü | Tur | Kayıp | Tarihsel bitiş |
| --- | ---: | ---: | --- | --- |
| #36 Xeloros | 149,93 | 415 | 2 / 106 | Yorgunluk, aktör 1 |
| #37 Karien | 179,94 | 4 | 8 / 59 | Yorgunluk, aktör 3 |
| #38 Karien | 141,51 | 671 | 9 / 25 | Yorgunluk, aktör 3 |
| #39 Karien | 52,15 | 254 | 6 / 34 | Yorgunluk, aktör 3 |

Bu arşiv, savaşların bitiş kaydını ve tur sayısını gösteriyor. Kullanıcının bir dakikalık duvar saati gözlemini hesaplamak için render ve emir dizisi mevcut değil. #30’un tarihsel kampanyası 3 ve 1’e karşı 7, 2 ve 9’dan oluşuyor. #79’un süresi geçmiş teklifi ve 510 alaşımlık hazırlık tarihsel kayıt olarak kaldı. Kabul edilmiş ittifak feshi vakası doğrulanamadı. Eski takviye logundaki genel uyarılardan kapalı hiperhat ve engelleyen yetki çıkarılamadı.

| Yeni ilan | K0 / C0, ilk 60 gün | Aday, ilk 60 gün |
| --- | --- | --- |
| 2240.08, Xeloros ve Karien | İlan kapalı | Senyör onayı koşulu görünür. İlan kapalı. |
| 2263.02, Xeloros | 1 tur, 0 / 6 kayıp, açık | 0 tur, 0 / 0 kayıp, açık |
| 2263.02, Karien | 120 tur, 1 / 7 kayıp, açık | 60 tur, 0 / 7 kayıp, açık |

2263.02’de Karien cephesinin ilk yorgunluğu 55 / 55. Kontrol ve aday 60 günlük gerçek kayıt tekrarında açık kaldı. Tek taraflı erken kapanışı ayırt eden vaka, aynı olay dizisine sahip kontrollü deneydir. [K0](evidence/savas-saha-butunluk0/K0-saha-devam.log) · [C0](evidence/savas-saha-butunluk0/C0-saha-devam.log) · [Aday](evidence/savas-saha-butunluk0/Aday-saha-devam.log)

## B–E · Madde bazında kabul

| Madde | Durum | Kanıt ve sınır |
| --- | --- | --- |
| 70 · Yorgunluk | **KISMEN** | İnsan taraflı cephede otomatik kapanış için bir taraf %100 ve diğeri en az %85. Tek taraflı %100 kontrollü vakasında aday açık kaldı. İki taraf da eşikteyken tek kapanış, AI–AI, doktrin ateşkesi, açık anlaşma ve Fetih iadesi çalıştı. Her özel savaş türü için uzun kampanya ve gerçek relay kapanış matrisi koşulmadı. |
| 71 · Taraflar ve davet | **KISMEN** | Kampanyanın açılış, tarihsel ve aktif katılımcı listeleri ayrıldı. #30’un beş tarafı, 2+2 kamplar, geç katılım, ayrı barış ve bilinmeyen taraf filtresi doğrulandı. İlan öncesi hazırlık daveti aynı gün kadro değişiminde reddedildi. Savaş başladıktan sonra gönderilen genel davetlerin her çeşidine kadro yeniden onayı eklenmedi. |
| 65 · İttifak feshi | **KISMEN** | Koalisyon davetinde açık fesih şartı, sadık AI reddi, 940 alaşımlık karşı teklif ve 2.500 alaşımlık kabul doğrulandı. İnsan onayında ve Save8 sonrasında nihai ilanda tek ödeme çalıştı. Saldırmazlık ve senyörlük korunuyor. Gerçek kayıt geçmişinde bu anlaşma yeniden üretilemedi. AI’ın bu fesih şartını kendiliğinden teklif etme sıklığı ölçülmedi. |
| 66 · Yeniden bütünleşme | **KISMEN** | Mevcut ayrılık motoru gerçek koloni devriyle çalıştırıldı. Bağımsız ayrılıkçıya doğrudan ilan ve geri alma çalıştı. Senyör onaylı devletin engeli ayrı ve açıklanabilir. Kullanıcının sözünü ettiği eski devletin statüsü ve izin zinciri belirlenemedi. |
| 57 · Askerî rota | **KISMEN** | Gerçek rota araması, ters yönlü izin ve açık alternatif bacak kontrollü vakada sınandı. Takviye bir geçerli komşu bacakla fiilen varabildi. Tarihsel 2263 sevkiyatlarının eski rota dizisi bilinmiyor. |
| 58 · Engel nedeni | **KISMEN** | Sevkiyatın bilinen güzergâhında ilk erişim engeli ve son açık sistem gösteriliyor. Görülmeyen sistemin adı çıkmıyor. Her diplomatik rota uyarısı aynı ayrıntıyı henüz taşımıyor. |
| 59 · Muharebe | **KISMEN** | Aynı 90.121 / 114.380 örneğinde K0’ın ilk gün sonucu adım sıklığına bağlı 4 / 7 tur. Adayda iki adım sıklığında da 1 tur. Üç tohumda 8. güne kadar eşit kayıp, güç ve RNG. Hareket hâlindeki bütün kampanyanın hızlar arasında bayt eşitliği sınanmadı. |
| 60 · Süre ve takviye | **KISMEN** | 160 birimlik kontrollü hiperhatta takviye 1,95 günde ulaştı. K0’da ilk filo 0,60 günde düşmüştü. Adayda iki ana filo da varışta ayaktaydı. Ayrı 351 birimlik örnek genelleme için yetersiz kaldı. Fiziksel cihaz duvar saati ve daha geniş doğal savaş matrisi NOT RUN. |
| 61 · Nötroniyum üssü | **KISMEN** | +300 sistem ve yörünge değeri aynı kanonik sahibe yazılıyor. Aktarım, teknoloji yokluğu, Save8 ve kaldırma kontrollü olarak doğrulandı. Normal platforma göre aynı turda 14,31 yerine 19,52 gövde hasarı verdi. Bu fark C0’da da vardı. Gerçek cihaz ve uzun savaş ekonomisi sınanmadı. |
| 67 · Bileşim sınırı | **KISMEN** | Gerçek 320 gemi korunuyor. 301, 500 ve 1.000 hedefleri ve 1.300 birleşik şablon Save8’de geçerli. Host, 1.000 hedefi kabul etti ve yabancı aktör ile taşan tam sayı toplamını reddetti. Mevcut parti ve kapasite koşulları sürüyor. 1.000’e 1.000 gemilik sentetik yük ölçüldü. Uzun inşa dizisinin tüketim ve ekonomik denge kabulü açık. |
| 68 · Hiperkalkan | **KISMEN** | Kalkan 335’ten 500’e çıktı. Enerji bakımı 83,5’ten 96,7’ye yükseldi. Eşit alaşım ve 50’ye 50 modelde normal sistemde alınan hasar C0 Hiperkalkan için 6.985,54, aday Hiperkalkan için 6.039,69 oldu. Standart zırhlı 7.372,74 hasar aldı. Hiperkalkan kaybı 9’dan 6’ya indi. Pulsar iki sınıfta da 9.834,37 hasar ve 13 kayıp verdi. Nulllit bedeli sürüyor. Doğal AI sınıf seçimi sınanmadı. |
| 62 · Olay görünürlüğü | **KISMEN** | İki gerçek kayıtta K0 15/17, C0 ve aday 17/17. Fark %20 ve %35 kayıtlı opaklık. Gerçek dokunuş ilgili haber ayrıntısını açtı. Kullanıcının eski cihaz tercihi Save8’de bulunmuyor. Fiziksel Android NOT RUN. |

[Hedefli Node](evidence/savas-saha-butunluk0/F-hedefli-node.log) · [MP çekirdeği](evidence/savas-saha-butunluk0/F-koalisyon-mp-node.log) · [Muharebe ve takviye](evidence/savas-saha-butunluk0/D-muharebe.log) · [Filo ve üs, C0](evidence/savas-saha-butunluk0/F-C0-filo.log) · [Olay HUD’u](evidence/savas-saha-butunluk0/)

### Yorgunluk ve muharebe ayrıştırması

Aynı sentetik cephe, tohum 11, düşmanın başlangıç yorgunluğu %82. Bir oyun günü 20 adım, ardından aylık yorgunluk işlemi. Kayıp katkısı, kaybedilen sınıfların gövde ve kalkan değerinin muharebeye giren taraftaki toplamına oranından geliyor. 8.000 taban küçük devriyelerin etkisini sınırlıyor. Zaman, kuşatma, kaybedilen sistem, doktrin ve barışta toparlanma mevcut yollardan işleniyor. Muharebe hasarı evrensel bir bölen kullanmadan her dünya günü sınırında çözülüyor.

| Kol | Tur | Kayıp | Ay sonu yorgunluk | Bitiş |
| --- | ---: | --- | --- | --- |
| K0 | 7 | 26 / 95 | 55 / 55 | Yorgunluk |
| Yalnız yorgunluk | 7 | 26 / 95 | 17,05 / 100 | Açık |
| Yalnız muharebe zamanı | 1 | 8 / 18 | 18,60 / 55 | Yorgunluk |
| Bütünleşik | 1 | 8 / 18 | 3,79 / 85,02 | Açık |

Kolların RNG’si, davranış ve tur adedi değişen noktada ayrışabiliyor. Bütünleşik ve yalnız muharebe kolu ölçüm sonunda aynı RNG değerine ulaştı. 160 birimlik bacak normal filo motoruyla yürütüldü. Bacak uzunluğu kontrollü kurulumda sabitlendi. [Ayrıştırma verisi](evidence/savas-saha-butunluk0/F-ablation.jsonl)

## F · Entegre doğrulama

- **PASS gerçek kayıt Save8/RNG.** İki kayıt, K0/C0/adaya ayrı ayrı yüklendi. Aynı 30 günlük adımlarda kesintisiz, bir yüklemeli ve iki yüklemeli kollar Save8 baytları ve RNG bakımından eşit. Aktif sentetik muharebede aynı denetim ve ittifak taahhüdü yükleme tekrarı geçti. Daha uzun gerçek kayıt N/R/R2 matrisi ve bütün tarihsel Save8 arşivi bu ölçümün dışındadır.
- **PASS yerel relay FQ.** Gerçek Chromium, host ve iki misafir, 100/9 ve 500/16’da 8/8 ve 8/8. Filo emri, kopma ve yeniden giriş, Save8’den yeni oda, HUD tercihi ve sağ panel üzerinde tek host kabulü doğrulandı. Ayna eşitliği denetimlerinde karşılaştırma farkı veya bilgi sızıntısı kaydedilmedi.
- **PASS WF, düzeltilmiş test beklentisiyle.** K0 ve adayın ilk koşularında 4/5. İlk WF4 testi eski `seçilen bölüm` metnini bekliyordu. Mevcut metni tam eşitlikle denetleyen tekrar 100/9 ve 500/16’da 5/5. İki insan oyu, kayıt ve yeni oda, sahte aktör, tekrar komutu, kaynak kampanya ve gizli materyal filtresi geçti. İlk FAIL günlükleri duruyor. [K0 ilk](evidence/savas-saha-butunluk0/F-relay-WF-K0.log) · [100/9 son](evidence/savas-saha-butunluk0/F-relay-WF-son-100.log) · [500/16 son](evidence/savas-saha-butunluk0/F-relay-WF-son-500.log)
- **PASS #128 HUD regresyonu.** Beş ekran boyutunun her birinde log ve panel katmanı kontrolleri geçti. İlk B koşusu konumu sıfırladıktan sonra eski %20 olay alt sınırını bekliyordu. C0’ın %50 sınırıyla test düzeltildi. Açma, gerçek dokunma, panel katmanı ve gizleme tercihleri tekrar geçti. [A](evidence/savas-saha-butunluk0/F-HUD-A.log) · [B ilk](evidence/savas-saha-butunluk0/F-HUD-B-ilk.log) · [B son](evidence/savas-saha-butunluk0/F-HUD-B.log)
- **NOT RUN fiziksel Android, gerçek WAN/LAN, canlı Render.** Yerel relay ve Chromium bu saha kapılarını kapatmıyor.

### Node ve Save8 kabul farkı

Hedefli yeni vakalar 15/15, MP komut testleri 6/6, savaş desteği 21/21. Üç ağaçta 28 paketlik ortak tarama yapıldı. K0 ve C0’da 24 paket sıfır kodla, 3 paket hata koduyla döndü. Her ikisinin geniş Save8 paketi 180 saniyede zaman aşımına uğradı. Adayda 24 paket sıfır, 4 paket hata koduyla bitti. `faz85e_event_inbox_continuity`, `faz96h31_compact_construction` ve `mp89_ui_integrity` üç kolda da hata koduyla döndü. C0’ın seyrek checkout’ında A11 tarihsel örnek dosyası eksikti. Adayda A11 geçti. Önceki #128’in 300 PASS / 27 FAIL sayımı kendi 13 paketlik arşivine aittir. [Paket ve ham test günlükleri](evidence/savas-saha-butunluk0/node/)

**FAIL Save8 A10.** Adayın 104,5. günündeki sentetik durumda kapatılan devletin bilim filosunda kalan tek fark `$.fl.5.explore`. Yükleme keşif durumunu siliyor ve RNG eşit kalıyor. Adaydan çıkmış aynı kayıt K0 yükleyicisinde de aynı farkı verdi. K0’ın kendi A10 tekrarında beşinci indisli filo başka devlete aitti ve fark oluşmadı. Mevcut `restoreExploration` ölü sahip için keşif verisini siliyor. A10 sonucu eski temizleme davranışının adayda da görünür bir kayıt farkına yol açtığını gösteriyor. Bu kabul açık. [Aday](evidence/savas-saha-butunluk0/F-A10-aday-yukleme.jsonl) · [Aday kaydı K0 yükleyicide](evidence/savas-saha-butunluk0/F-A10-K0-yukleme.jsonl) · [K0 kendi kaydı](evidence/savas-saha-butunluk0/F-A10-K0-kontrol.jsonl)

### Performans

Chromium 155.0.8059.79, Node 24.22.1, Linux 6.18.64, 2 CPU kotası, tohum 404. İlk iki ölçüm, her galaksi boyutunda A/A, ABBA ve BAAB sırasıyla 12 Chromium bağlamı kullandı. İkinci ölçüm duvar saatine ek olarak CDP `threadTicks` CPU süresini aldı. 500/16 günlük adım p95 ilk ölçümde 7,60 → 9,60 ms, ikinci ölçümde 6,145 → 7,320 ms. A/A p95 sırasıyla 7,60 ve 7,145 ms. Çizim p95 ikinci ölçümde 100/9 için 61,485 → 89,095, 500/16 için 59,705 → 53,480 ms. Bu koşular mobil cihaz veya GPU saha ölçümü kapsamına girmiyor. [İlk ölçüm](evidence/savas-saha-butunluk0/F-perf.jsonl) · [CPU tekrarı](evidence/savas-saha-butunluk0/F-perf-cpu.jsonl)

Son ölçüm aynı başlangıç Save8’ini kullandı. Her boyutta dört ısınma koşusundan sonra ayrı K0 ve aday sekmelerinde sırayla 8 A/A, 8 K0 ve 8 aday ölçümü alındı. Her koşu 120 adet 0,25 günlük adım ve 6 ay işlemi içeriyor. Yükleme ölçüm dışında tutuldu. Her boyutta başlangıç ve bitiş Save8 hash’leri ile RNG tüm ölçümlerde eşit. Aşağıdaki süreler ms, sıralama medyan / p95. CPU satırında her örnek bir tam adım veya ay grubudur.

| İş yükü | A/A | K0 | Aday |
| --- | ---: | ---: | ---: |
| 100/9 günlük adım, duvar | 0,125 / 0,705 | 0,120 / 0,805 | 0,145 / 1,350 |
| 100/9 ay, duvar | 18,28 / 49,79 | 19,51 / 54,76 | 25,97 / 60,36 |
| 100/9 120 adım, CPU | 28,49 / 34,35 | 29,38 / 41,77 | 38,91 / 71,59 |
| 100/9 6 ay, CPU | 109,71 / 161,96 | 112,43 / 205,57 | 134,54 / 211,68 |
| 500/16 günlük adım, duvar | 0,290 / 1,765 | 0,273 / 1,685 | 0,250 / 1,530 |
| 500/16 ay, duvar | 46,22 / 88,64 | 44,73 / 74,15 | 44,45 / 140,56 |
| 500/16 120 adım, CPU | 67,32 / 71,80 | 62,40 / 82,06 | 61,94 / 67,18 |
| 500/16 6 ay, CPU | 278,66 / 322,77 | 270,22 / 323,47 | 288,16 / 515,60 |

**FAIL %5 performans kapısı.** Eşlenmiş ölçümde 100/9 günlük CPU medyanı %32,4 yükseldi. 500/16 günlük CPU medyanı %0,7 düştü ve ay CPU medyanı %6,6 yükseldi. Sekiz tekrarın p95’i en büyük örnektir. 500/16 aday ay CPU kuyruğundaki 515,60 ms gözleminin ardından en yüksek gözlem 307,22 ms. 500/16 günlük adım ve çizim p95 farkının yönü ölçümler arasında değişti. Bu veriler ikisinin de kalıcı biçimde gerilediğini kanıtlamıyor. 100/9 adım maliyetinin ve 500/16 ay kuyruğunun kaynağı için işlev bazlı profil açık. [Eşlenmiş ham ölçüm](evidence/savas-saha-butunluk0/F-perf-eslenmis.jsonl)

1.000’e 1.000 gemi, üç tohum, tohum başına 10 oyun günü sentetik Node koşusunda 100/9 p95 102,54 → 40,46 ms ve 500/16 p95 91,73 → 58,37 ms. Muharebe turu adedi de değiştiğinden bu ölçüm aynı oyun süresinin toplam maliyetini gösteriyor. [K0 yük](evidence/savas-saha-butunluk0/F-stres-K0.jsonl) · [Aday yük](evidence/savas-saha-butunluk0/F-stres-Aday.jsonl)

### Koşu komutları

```bash
node tests/savas_saha_butunluk0_test.cjs politika diplomasi muharebe filo
STARS_REAL_SAVES="/yerel/2240.json:/yerel/2263.json" node tests/savas_saha_butunluk0_test.cjs saha devam
STARS_ROOT=/yerel/k0 node tests/savas-saha-ablation.cjs
node tests/war_coalition0_mp_test.js
node tests/field_war_siege0_test.js
node tests/faz93c_fleet_composition_test.js
STARS_REAL_SAVE=/yerel/kayit.json STARS_TOUCH=1 node tests/browser-event-gorunurluk0.cjs
MP8_SCEN=FQ MP8_FQHUD=1 MP8_HUD_LOG=1 node tests/browser-mp8.cjs
MP8_SCEN=WF node tests/browser-mp8.cjs
STARS_ROOT=/yerel/k0 STARS_PERF_CPU=1 node tests/browser-savas-saha-perf.cjs
STARS_ROOT=/yerel/k0 STARS_PERF_PAIRED=1 node tests/browser-savas-saha-perf.cjs
STARS_ROOT=/yerel/k0 node tests/savas-saha-stres.cjs
python3 tools/verify-release.py
git diff --check
```

MP büyük galaksi için `MP8_FQ500=1` veya `MP8_WF500=1` kullanıldı. Chromium yürütülebiliri `STARS_CHROMIUM_PATH` ile seçildi. Kayıt özetleme komutu `node tests/savas-saha-kayit-ozeti.cjs <sabit-kök> <2240> <2263>`. Ağ ölçümleri yerel üretim relay ve TLS vekiliyle yapıldı.

## Açık kabul ve 71 maddelik sayım

Önceki 46 teknik, 7 koşullu ve 18 açık sayımı korunuyor. Bu turun 12 maddesi için kayıt, test ve saha sınırları tabloda yer alıyor. Taslak incelemeye açık. A10 ve %5 performans kapısı çözülene kadar genel kabul açık kalıyor.

Saha doğrulamasında aynı filolar farklı hızlarda çatışmaya girmeli. Takviye bacağı ve ricat süresi görülmeli. Yeni haber ve davette taraf değişikliği doğrulanmalı. Küçük yatay ekranda olay kartı %50 alt ayarında ve panel açıkken denenmeli. Bu kontroller için kullanıcıdan test beklenmeden otomatik kanıt üretildiği durumlar raporda ayrıca sayıldı.
