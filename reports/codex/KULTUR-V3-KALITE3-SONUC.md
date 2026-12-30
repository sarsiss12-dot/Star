# KÜLTÜR-V3-KALİTE.3 · Yabancı sistemde şirket kurma · Sonuç

**Karar: KISMEN.** İzin, saha ayırma, gerçek gemiyle inşaat ve mülkiyet çalışıyor ve sınandı. "Kısmen" kalmasının nedeni üretimin bilerek kapalı olması ve kullanıcının telefonunda henüz denenmemesidir.

Taban [PR #150](https://github.com/sarsiss12-dot/Star/pull/150) @ `faca13a0` (görev `e8902787`). Dal `codex/stars-kultur-v3-kalite3`, taslak [PR #151](https://github.com/sarsiss12-dot/Star/pull/151), #150 dalına. Commit'ler: `e3ff67ae` (motor, ekran, MP, testler), `1a06aa85` (eski istemci testi, maliyet aracı, kanıtlar), ardından bu rapor. Kimlik 96h10p58m2sb1 / MP.8.9b57m2sb1 / Save8 v8 / protokol 1 aynı. Main, merge, Render ve ZIP yok.

## 1. Oyuncu ne yapabiliyor

1. **Galaktik Tedarik Ağı** kültürünü ödeyip bitiren devlet, bildiği yabancı bir sistemdeki asteroit kuşağı ya da gaz devi için başvurur: sol menü → **Şirketler** ya da haritada o sistem → Sistem paneli.
2. Formda saha, izin verecek devlet, ürün, inşaat bedeli ve süresi yazar. Oyuncu izin ücretini (20 / 40 / 60 Etki), süreyi (5 / 10 yıl) ve gelecekteki üretim payını (%20 / %30) seçer. Gemi o sisteme ulaşamıyorsa bu, ücret ayrılmadan **önce** söylenir.
3. Ücret başvuruda ayrılır. Ev sahibi Gelen Kutusu'ndan ya da Şirketler ekranından kabul eder veya reddeder. Şart değişirse eski onay düşer. Ret, geri çekme, süre dolumu ya da saha kaybı ücreti bir kez geri verir; imza bir kez öder.
4. **Kur** denince #150'deki ortak inşaat sırası çalışır: uygun gemi kendiliğinden gider, bedel inşaat başlarken bir kez düşer. Gemi, rota ya da kaynak yoksa iş nedenini yazarak bekler.
5. Biten **Şirket Madeni** haritada küçük fabrika simgesiyle, Sistem panelinde durumuyla görünür. **"İşletme henüz açık değil: üretim, gelir ve pay yok"** yazar ve gerçekten hiçbir gelir üretmez.

| [Saha](evidence/kultur-v3-kalite3/browser-sp/800x360-panel-saha.png) | [Başvuru formu](evidence/kultur-v3-kalite3/browser-sp/800x360-form.png) | [Gelen Kutusu](evidence/kultur-v3-kalite3/browser-sp/800x360-kutu.png) | [Sırada bekleyen iş](evidence/kultur-v3-kalite3/browser-sp/740x320-sirada.png) | [Harita simgesi](evidence/kultur-v3-kalite3/browser-sp/844x390-harita.png) | [Ev sahibi](evidence/kultur-v3-kalite3/browser-sp/844x390-ev-sahibi.png) |
|---|---|---|---|---|---|

## 2. Kurallar

| Konu | Kural |
|---|---|
| **Mülkiyet** | Sistem ev sahibinde, tesis yatırımcıda. Ev sahibinin olağan yapı kaydına hiçbir şey yazılmaz |
| **Saha** | Bir gök cisminde tek şirket. İlk geçerli imza kazanır, öteki başvurunun ücreti döner. İmzalı saha olağan maden istasyonuna, habitata ve yeni başvuruya kapalıdır |
| **Geçiş** | İzin geçiş ya da filo hakkı vermez. Olağan yabancı inşaat kapısı kapalı kalır |
| **Savaş / ambargo** | İzin askıya alınır, inşaat durur, gemi serbest kalır. Bitince kaldığı yerden bedelsiz sürer |
| **Fetih** | Şirket fatihe geçmez. Başlamamış izin düşer; kurulu tesis askıda kalır ve yeni egemenle yeniden imza ister |
| **Kapanış** | Yatırımcı kapatması, süre dolumu, saha yıkımı ya da bir tarafın yok olması. Ödenmiş ücret ve başlamış bedel dönmez; bu tutar kapatmadan önce ve arşivde yazar |
| **Muhasebe** | Ekonomi Defteri ayrılan ücreti, ödemeyi ve inşaat bedelini aynı sözleşme numarasıyla gösterir; toplam gerçek stok farkına eşit |

**Yapay zekâ ev sahibi** mevcut teklif değerlemesiyle karar verir. Beğenmediği başvuruyu açıkça reddeder, ücret döner. İlişki eksideyse ya da güven düşükse kabul etmez. Yapay zekâ kendi başına şirket kurmaz (faz 11).

**Neden tek tesis ve bu sahalar:** olağan Maden İstasyonu zaten asteroit ya da gaz devi ister; aynı yer kuralı, bedel ve süre kullanıldı. Enerji için oyunda olağan bir uzay istasyonu yok, uydurulmadı.

## 3. Kayıt ve multiplayer

- Yeni kayıt alanları yalnız özellik kullanılınca yazılır. Eski kayıtlar açılır. Bekleyen, imzalı, sıradaki, yoldaki, inşaattaki, askıdaki, kurulu ve kapanmış durumların sekizi de yükle → kaydet ile aynı kalır.
- **Geri dönüş:** şirketi ya da başvurusu olan kayıt #150 sürümünde açılmaz, açık ret verir; ödeme ve iş sessizce kaybolmaz. #150'ye dönmek için şirket kurulmadan önceki kayıt kullanılmalıdır.
- Yeni ağ komutu yok. Bedeli, aktörü ve gemiyi host belirler. Ev sahibi şartları görür; üçüncü oyuncu yalnız gördüğü inşaatı ya da tesisi görür, ücret ve süreyi görmez.
- Eski (#150) istemci ev sahibi ya da üçüncü oyuncuysa oyunu açar ve reddetme emri çalışır. Kendi şirketi olan yatırımcı eski istemciyle dünyayı açamaz, neden kodu alır; güncel sayfayla girmesi gerekir.

## 4. Testler

| Koşu | PASS | FAIL | Not |
|---|---:|---:|---|
| Yeni motor testi `kultur_v3_kalite3_test.js` | 16 | 0 | izin, ret, revizyon, çift saha, ortak sıra, gemi kaybı, rota, kaynak, savaş, ambargo, fetih, elenme, süre, üretim sıfır, defter, kayıt |
| Yeni multiplayer testi `_mp_test.js` | 7 | 0 | yetki, yinelenen emir, uydurma ücret, gizlilik, ayna farkı, yeni host, eski istemci |
| Yeni Chromium `browser-kultur-v3-kalite3-sp.cjs` | 15 | 0 | 800×360, 844×390, 740×320; gerçek dokunuşla başvurudan bitmiş tesise, yapay zekâ ret ve kabulü |
| Yeni Chromium multiplayer `KV16` | 1 | 0 | host + iki misafir; ret, ev sahibi kopukken şart değişimi, yapım, yeni oda, kapatma, yetkisiz emirler |
| Tam Node, 362 paket | 7.765 | 104 | 104'ü de #150'de aynı vakalar; **yeni FAIL yok** |
| Kültür kapalı eşitlik, 100 / 500 sistem | 66 | 0 | aylık nokta, iki kayıt + iki yeni dünya; Save8 ve RNG #150 ile bayt eşit |
| Kültür açık, şirket yok, 100 / 500 sistem | 71 | 0 | aylık nokta, iki kayıt + bir yeni dünya; bayt eşit |
| Etkilenen ekranların Chromium regresyonu | 173 | 0 | #150'nin üç saha düzeltmesi (27), 2A / 2B sözleşme ekranları (22), kültür, ticaret, portal, Konsey, olaylar, kurulum |
| Yerel multiplayer `SU`, `UA`, `CT`, `W`, `KN`, `KV`, `E` | 57 | 0 | KV16 hariç |
| `browser-95e2`, `browser-mp72`, `browser-mp73` | 42 | 19 | 19'u da #150'de aynı vakalarda FAIL |

**Kontrollü yapay zekâ sorusu** (kayda dokunmadan, "şu teklifi kabul eder misin"; doğal oyun değildir). Eksi olmayan ilişki ve yeterli güven şartını geçen çiftlerde kabul:

| Teklif | 100 sistem, 67 uygun çift | 500 sistem, 168 uygun çift |
|---|---:|---:|
| 20 Etki, 5 yıl | 0 | 0 |
| 40 Etki, 5 yıl | 47 | 133 |
| 60 Etki, 5 yıl | 67 | 168 |
| 40 Etki, 10 yıl | 0 | 0 |
| 60 Etki, 10 yıl | 28 | 105 |

Doğal oyunda şirket yoğunluğu ölçülmedi: yapay zekâ şirket kurmuyor.

**Maliyet** (aynı süreç, dönüşümlü sıra; #150'nin kendisiyle farkı gürültüdür):

| Dünya | Ay süresi ortancası | #150'nin kendi tekrarı | Şirket yok | 20 şirket | Yoğun |
|---|---:|---:|---:|---:|---:|
| 100 sistem, 12 ay örneği | 1,70 sn | +%1,2 | −%2,5 | −%2,3 | +%3,2 (90 şirket) |
| 500 sistem, 10 ay örneği | 19,6 sn | +%1,1 | −%2,3 | −%0,1 | +%6,7 (200 şirket) |

Özelliği kullanmayan dünyada artış ölçülmedi. Yarım günlük adımın p95'i şirket yokken 100 sistemde +%1,9 (gürültü +%1,2), 500 sistemde −%8,1'dir (gürültü +%12,4). Ay örneği p95 kararı için azdır; +%5 hedefi bu yüzden günlük adım ve ortanca ile okunmalıdır. Şirket kayıtları **sentetik** yük fikstürüdür; 200 şirkette ortanca +%5'i aşar, 4A'da üretim eklenmeden yeniden ölçülmelidir.

**NOT RUN:** kullanıcının telefonu ve diğer fiziksel Android cihazlar, LAN/WAN, canlı Render, özel oyuncu kayıtları, doğal oyunda şirket yoğunluğu.

Testlerin yakaladığı ve düzeltilen kusurlar: dar seçim düğmeleri (44 piksel altı); yapay zekânın beğenmediği teklifte sessiz kalması; iadesiz ücretin ulaşılamayan sahada uyarısız ödenebilmesi; aynı iş kaydının yükleme sonrası alan sırasının değişmesi; haritada simgenin devlet etiketinin altında kalması.

Ham özetler: [testler](evidence/kultur-v3-kalite3/testler.txt).

## 5. Geçici değerler

| Değer | Neden |
|---|---|
| İzin ücreti 20 / 40 / 60 Etki | Yapay zekânın mevcut değerlemesinde reddedilen, sınırda ve çoğunlukla kabul edilen üç basamak |
| Süre 5 / 10 yıl | Bir imtiyaz süresi ve iki katı; yenileme son 360 günde açılır |
| Gelecekteki pay %20 / %30 | Yalnız kaydedilir; 4A'da kesinleşir |
| Yapay zekâda yıllık değer 7 Mineral | Olağan istasyonun bir aylık net üretimi. 14 denendi, yalnız en yüksek teklif geçti |
| Başvuru 60 gün geçerli, arşiv 8 kayıt / 360 gün | Mevcut sözleşme süresi; kayıt boyutu sınırlı kalsın |

## 6. Açık noktalar

- Ev sahibi izni süresinden önce kaldıramaz ve karşı teklif veremez; kabul ya da ret der, şartı yatırımcı değiştirir. Kamulaştırma tazminatı ve savaş gerekçesi faz 6'nın işi.
- Üretim, kâr, pay, vergi ve konvoy yok; sırada **4A şirket üretimi ve kârı** var.
- Misafir ekranında kalan gün, gün ortasında bir fazla görünebilir (KALİTE.2B'den beri; karar ve süre host'tadır).
- Açık görevler: Borsa gündemi, AI portal gemisi kaynak planlaması, kültür yeteneklerinin ekonomik verimliliği. Multiplayer sohbet askıda.
