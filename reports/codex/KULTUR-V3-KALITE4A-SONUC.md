# KÜLTÜR-V3-KALİTE.4A · Şirket üretimi, ayni pay ve yerel depo

[Taslak PR #153](https://github.com/sarsiss12-dot/Star/pull/153). Taban [PR #151](https://github.com/sarsiss12-dot/Star/pull/151) `ec06b8c9`, görev `4752cebc`. Kimlik değişmedi: 96h10p58m2sb1 / MP.8.9b57m2sb1, Save8 v8, protokol 1, MP5 yazıcı, MP4/5 okuyucu. Yayın, ZIP, birleştirme ve Render yok. Bitiş SHA'sı teslim mesajında.

**Karar: KISMEN.** Üretim, pay, gider ve yerel depo gerçek motorda çalışıyor; otomatik kabul tamam. Yatırımcının malı 4B'ye kadar evine gelmiyor, bu yüzden şirketin bugün yatırımcıya net getirisi yok. Fiziksel telefon, LAN/WAN ve Render NOT RUN.

## 0. İki çalışma, tek sonuç

Bu göreve daha önce başlanmış ve [taslak PR #152](https://github.com/sarsiss12-dot/Star/pull/152) (`451fb02b`) yarım bırakılmıştı: MP senaryosu FAIL, tam Node, ek Chromium ve aday maliyet ölçümü yoktu. Bu dal (`codex/stars-kultur-v3-kalite4a-tamamlama`) o commit'lerin üstünden devam eder; #152'nin dalına dokunulmadı. #152'ye göre düzeltilenler:

| Bulgu | Düzeltme |
|---|---|
| Yenileme, süre dolumu, kapatma ya da ayın son günü başlayan bir askı, o ay geçerli çalışılmış bütün günleri siliyordu | Sayılan süre bir kez işlenir: `cultureFirmSettle` (§2) |
| Sistemde öbür uygun cisim parçalanmışsa şirketin sahasına ikinci tesis (olağan istasyon) kurulabiliyordu | `cultureFirmFull` yalnız sağlam cisimleri sayar |
| Şirket hareketi deftere yazılırken aynı adımda önceden oluşmuş stok farkı "açıklanamayan fark" adını alıyordu | Önceki fark kendi işleminin adıyla yazılır |
| Kart tek paragraf ve ham makbuz numarasıydı (`3072:10:3072:1`) | Satırlı kart, depo çubuğu, "Son üretim · 2210.01", dolma süresi, birden çok tesiste toplam |
| Kurulmamış ve başvuru metinlerinde "Depoda bekliyor" yazıyordu | Orada işleyiş anlatılır; "Depoda bekliyor" yalnız stoku olan kartta |
| MP KV16 FAIL, tam Node / Chromium / maliyet yok | Hepsi koşuldu (§7, §8) |

## 1. Oyuncu ne görür

1. Kurulu Şirket Madeni tam ayda **7 Mineral** çıkarır. Yatırımcı **2 Enerji** işletme gideri öder.
2. %20 payda **1,4** ev sahibinin ana stoğuna, **5,6** yatırımcının tesisteki **yerel deposuna** gider; %30'da **2,1 / 4,9**. Pay sözleşmenin bölüşümüdür; ayrıca para vergisi yok.
3. Depo **21 Mineral** alır, %20 payda yaklaşık 4, %30'da yaklaşık 5 ayda dolar. Dolunca üretim ve bakım birlikte durur, neden yazılır.
4. Depodaki mal ana stoğa, ticarete ve gelir tahminine girmez. Kartta "Depoda bekliyor — fiziksel sevkiyat 4B'de açılacak" ve "Ana stoğa teslim edilen: 0" yazar.
5. Şirket kapanırsa ya da izin dolarsa üretim biter, kalan mal arşiv kartında "Donmuş yerel depo" olarak görünür ve silinmez.
6. Ev sahibi kendi payını ve son ay makbuzunu görür; yatırımcının deposunu görmez. Üçüncü devlet yalnız görebildiği tesisin varlığını bilir.

Ekranlar: [üretim 800×360](evidence/kultur-v3-kalite4a/800x360-uretim.png) · [dolu depo 844×390](evidence/kultur-v3-kalite4a/844x390-dolu.png) · [üretim 740×320](evidence/kultur-v3-kalite4a/740x320-uretim.png) · [donmuş depo](evidence/kultur-v3-kalite4a/844x390-arsiv.png) · [misafirde üretim](evidence/kultur-v3-kalite4a/mp-uretim.png) · [misafir ev sahibi](evidence/kultur-v3-kalite4a/mp-ev-sahibi.png).

## 2. Ne zaman üretir

Çalışma yarım gün yarım gün sayılır, üretim ay kapanışında tek işlemle yazılır (yerli gelirden sonra, AI turundan önce). Zar yok.

| Durum | Sonuç |
|---|---|
| Kurulu, izin geçerli, sahada çatışma / abluka / sabotaj yok, depoda yer var | Yarım gün sayılır |
| Savaş, ambargo, abluka, sabotaj, dolu depo | O günler sayılmaz, bedeli de alınmaz; önceki geçerli günler korunur |
| İnşaatın bittiği aralık | Sayılmaz |
| İzin yenilenir | O güne kadarki süre **eski payla** hemen işlenir, yeni pay sonraki günden başlar |
| Yatırımcı kapatır ya da izin dolar | Kalan geçerli süre bir kez işlenir, sonra tesis kapanır |
| Sistem el değiştirir | Eski ruhsatın işlenmemiş süresi düşer; yeni sahipte açık yeni imza gerekir |
| Yatırımcı sahanın sahibi olur | Dış pay 0; aynı sahaya ikinci tesis kurulamaz, yerli gelir çarpanı uygulanmaz |
| Saha yok olur / yatırımcı elenir | İşlenmemiş süre düşer, depodaki mal bir kez "kayıp" yazılır |
| Enerji yetmez | Ancak ödenebilen yarım günler üretir; eksi bakiye oluşmaz |

Her yarım gün 700 alt birimdir (1/6.000 Mineral), bu yüzden `brüt = ev sahibi payı + depo artışı` tam sayıyla sağlanır. Makbuz kimliği `şirket : dönem : ruhsat : revizyon`; aynı dönem ikinci kez yazılamaz. Önizleme, AI görünümü ve misafir ekranı üretim çalıştırmaz.

**Kasıtlı aç/kapa kazanç vermez:** bedel ve üretim aynı yarım günlerden hesaplanır; kapatıp yeniden kurmak izin ücretini ve 220 Mineral / 40 Alaşımı yeniden ister.

## 3. Geçici sayılar

| Değer | Gerekçe |
|---|---|
| 7 Mineral / ay | Olağan Madencilik İstasyonu'nun çıktısı; koddan okunur (`STRUCTS.maden_ist.g.min`) |
| 2 Enerji / ay | Yeni gider. Gezegen madeni 1, derin gözlemevi 3 Enerji öder; arası seçildi |
| 21 Mineral depo | Üç aylık brüt üretim. En küçük iki Ticaret Limanı arasındaki 24 birimlik konvoy hacminin altında: 4B'de dolu depo tek seferde taşınabilir |
| AI ev sahibi: beklenen çalışma %50 (ilişki ≥50 ise %80), fırsat bedeli başka uygun saha varsa ×0,75, son sahaysa ×1,25 | İhtiyatlı kestirim; doğal oyunla ayarlanmadı |

## 4. Olağan istasyon ve ticaretle karşılaştırma

Gerçek motor, 40 Etki ücret, 10 yıl izin, kurulu tesis; sevkiyat kapalı. Hücreler: ev sahibinin aldığı Mineral / yerel depodaki Mineral / ödenen Enerji. ([ham](evidence/kultur-v3-kalite4a/ekonomi.json))

| Kol | 12 ay | 24 ay | 60 ay |
|---|---|---|---|
| %20 | 5,25 / 21 / 7,5 | 5,25 / 21 / 7,5 | 5,25 / 21 / 7,5 |
| %20, ilk 12 ay abluka | 0 / 0 / 0 | 5,25 / 21 / 7,5 | 5,25 / 21 / 7,5 |
| %30 | 8,995 / 20,988 / 8,567 | 8,995 / 20,988 / 8,567 | 8,995 / 20,988 / 8,567 |
| %30, ilk 12 ay abluka | 0 / 0 / 0 | 8,995 / 20,988 / 8,567 | 8,995 / 20,988 / 8,567 |

Olağan istasyon aynı sürelerde 84 / 168 / 420 Mineral'i doğrudan stoğa verir ve bakım ödemez. Aynı miktarı Borsa taban fiyatıyla almak 117,6 / 235,2 / 588 Enerji eder. Yani:

- **Kendi toprağında uygun saha varsa olağan istasyon her zaman daha iyi.** Şirket bir üretim kestirmesi değil.
- **Bugün (4B'siz) yatırımcı zarardadır:** ilk 21 birimden sonra üretim durur ve mal eve gelmez.
- **4B sonrası varsayım:** bütün mal taşınıp taban fiyattan satılırsa inşaat bedeli %20 payda 75, %30 payda 90 çalışma ayında döner (izin Etkisi, taşıma ve risk hariç). Mineral fiyatı 1,4 yerine 1 Enerji olursa 122 / 151 ay. 5 yıllık izin (60 ay) bu hesapla kendini ödemez; 10 yıllık izin öder. 4B'nin denge kararı bununla verilmeli.
- **İki devletin toplam katkısı:** ev sahibinin kullanmadığı sahadan ayda 1,4–2,1 Mineral ve bir kez izin Etkisi; yatırımcının ülkesinde yer kalmadığında ek kapasite.

**AI ev sahibinin kabulü** (20 / 40 / 60 Etki teklifleri):

| Fırsat ve ilişki | 5 yıl, %20 | 5 yıl, %30 | 10 yıl |
|---|---|---|---|
| Başka uygun saha var, ilişki +20 | 40, 60 | 20, 40, 60 | 60 |
| Başka uygun saha var, ilişki +65 | 20, 40, 60 | 20, 40, 60 | 60 |
| Son uygun saha | 40, 60 | 40, 60 | Kabul yok |

AI yalnız ilk depo dolumuna kadar gelecek payı hesaba katar; sevkiyat açılmadan "10 yıl boyunca pay" varsaymaz. Yenilemede depo doluysa payı 0 sayar. AI kendiliğinden şirket kurmaz (sonraki paket).

## 5. Kayıt ve eski sürüm

- Üretim verisi yalnız ilk gerçek çalışmada doğar (`w.prod`, `w.k='maden4a'`). Şirketi olan #151 kaydı yüklenir ve ilk geçerli yarım günden başlar; geçmişe dönük üretim yok.
- **Üretim yapmış bir kayıt #151 sürümünde açılmaz** (sessiz veri kaybı yerine açık ret). Şirketler ekranında uyarı var. Geri dönmek için üretimden önceki kayıt kullanılmalı.
- Bozuk stok, makbuz, numara ve aynı sahada iki açık şirket yükleme sırasında reddedilir.
- Kültür kapalı ve özelliği kullanmayan dünyalar #151 ile Save8 ve RNG olarak bayt eşit (§7).

## 6. 4B devir sözleşmesi

Kayıt yatırımcının `culture.ops` listesindeki `CULTURE_JOBS.sirket` girdisidir.

| Alan | Anlam |
|---|---|
| `u`, `s`, `b` | Şirket no, sistem, cisim |
| `e`, `i ?? u`, `rev`, `r` | Son ruhsatı veren, ruhsat no, şart revizyonu, pay |
| `st` | 0 izin · 1 inşaat · 2 kurulu · 3 arşiv (stok varsa donmuş depo; 360 gün / 8 kayıt budamasından muaf) |
| `prod.stock` | Depodaki mal, 1/6.000 Mineral, sahibi her zaman yatırımcı |
| `prod.total` | Depoya giren toplam; 4A'da `total = stock + lost` |
| `prod.last` | Son makbuz: brüt, pay, yerel, Enerji, yarım gün, ruhsat, ev sahibi |
| `prod.tick / period / host / license / work` | Süren dönemin sayacı |

4B'nin uyması gerekenler:

1. Yüklenecek mal önce ayrı bir rezerv alanına geçer; aynı mal ikinci kez teklif edilemez. İptal yalnız rezervi bırakır.
2. Depodan çıkış gerçek yüklemede bir kez, ana stoğa giriş varışta bir kez, aynı sevkiyat kimliğiyle.
3. Doğrulayıcı `total = stock + rezerv + yolda + teslim + lost` biçimine genişler (`cultureFirmProdIssue`; `total ≤ kapasite` sınırı kalkar).
4. Şirket ruhsatı liman, geçiş ya da filo hakkı vermez; yükleme yetkisi ayrı imzadır.
5. Donmuş depo (`st:3`) boşaltılırken o günkü sistem sahibinin izni gerekir; üretim yeniden açılmaz, mal el değiştirmez.
6. "Teslim edilen: 0", "4B'de açılacak" ve ET2 metinleri kalkar; AI kabul hesabı depo dolumu yerine gerçek sevkiyatı kullanır.

## 7. Doğrulama

| Koşu | Durum | Sonuç |
|---|---|---|
| Şirket üretimi motoru `kultur_v3_kalite4a_test.js` | PASS | 13/0: %20 / %30, tam / kısmi / son gün, savaş, ambargo, abluka, sabotaj, dolu depo, enerji yokluğu, 60 dönem korunum, yenileme, kapatma, süre dolumu, fetih, kendi sahası, yıkım, elenme, defter, geri alma, yeniden yükleme, bozuk kayıt, #151 okuyucusu, ayna gizliliği, saha dizini. [Günlük](evidence/kultur-v3-kalite4a/node/kultur_v3_kalite4a_test.txt) |
| #151 şirket paketleri | PASS | Motor 16/0 (#150 kontrol kökü), MP 7/0 |
| Tam Node | PASS, eski FAIL'ler aynı | 363 paket, **7.778 PASS, 104 eski FAIL**; #151 7.765 / 104. Yeni FAIL yok, fark yalnız yeni paket. [Karşılaştırma](evidence/kultur-v3-kalite4a/node/karsilastirma-151.txt) |
| Save8 + RNG, #151 ile | PASS | Kültür kapalı ve özelliği kullanmayan dünyalar, 100 ve 500 sistem, yedi dünya: başlangıç dahil 25/25, 9/9, 25/25, 9/9, 37/37, 25/25, 7/7 aylık nokta bayt eşit. [Kanıt](evidence/kultur-v3-kalite4a/esitlik/) |
| Şirketler ekranı, Chromium | PASS | 15/0; 800×360, 844×390, 740×320 gerçek dokunma: gerçek ay üretimi, dolma süresi, dolu depo, savaş askısı, yenileme, kapatma, donmuş depo, ev sahibi payı |
| Yerel relay, host + iki misafir (KV16) | PASS | Misafir başvurur, öbürü imzalar, gerçek üretim ayı, yeni odada aynı stok, kapatma; yetkisiz / yinelenen / uydurma emir iz bırakmaz; üçüncü oyuncu şart ve depo görmez. Kültür MP paketinin tamamı 15/0 |
| Chromium / MP regresyonu (25 koşu, sıralı) | PASS, eski FAIL'ler aynı | Sayılar ve FAIL adları #151 ile aynı: `95e2` 15, `mp72` 1, `mp73` 3 eski FAIL. [Özet](evidence/kultur-v3-kalite4a/tarayici/OZET.txt) |
| Fiziksel Android, LAN / WAN, Render, özel oyuncu kayıtları | NOT RUN | |

**İlk FAIL'ler (gizlenmedi).** #152'nin KV16 koşusu kuruluşta sürüm bildirimine takılmıştı ([günlük](evidence/kultur-v3-kalite4a/ilk-mp-kv16-FAIL.txt)); bu ortamda aynı senaryo geçti. Şirket ekranı testinin ev sahibi adımı ilk koşuda üç boyutta da FAIL verdi: önceki adımdaki gerçek ay turunda AI mineralini harcadığından inşaat bedeline yetmiyordu (213 < 220), motor doğru davranıp işi bekletmişti; fikstür bedeli artık açıkça veriyor. Yeni motor testlerinden Ü10 gerçek bir kusur buldu (parçalanmış cisim, §0); Ü11'in beklentisi yanlıştı.

Ekran görüntülerinin bazılarında üretim ayı "2209.11" görünür: fikstür günü doğrudan ilerletip takvimi ilerletmez. Gerçek ay motorunda takvimle aynıdır (740×320 üretim görüntüsü).

## 8. Maliyet

Aynı süreçte #151 / #151 / aday, sırası her turda dönen kollar; her örnek aynı kayıttan başlar, bir ay ısınır. "Eşli fark" aynı turdaki iki #151 kolunun ortalamasına göredir; #151'in kendi tekrarı ±%1, p95'te +%7 / −%2 oynar. "Şirket" sayısı motora doğrudan yazılan sentetik kurulu tesistir. Araç `research/kultur-v3-kalite4a/perf.cjs`.

**100 sistem** (kol başına 36 ay, 2.124 günlük adım)

| Kol | Ay ortanca / p95 / en uzun (ms) | Ay: eşli · p95 | Günlük adım ortanca / p95 (ms) | Adım: eşli · p95 | Kayıt | Misafir aynası |
|---|---|---|---|---|---|---|
| #151, 0 şirket | 1654 / 2349 / 2349 | −%0,5 · +%7,4 | 5,85 / 21,69 | +%0,5 · %0 | %0 | %0 |
| #151 tekrar, 0 şirket | 1502 / 2169 / 2187 | −%0,9 · −%0,8 | 5,73 / 21,23 | −%0,6 · −%2,1 | %0 | %0 |
| 4A, 0 şirket | 1502 / 2142 / 2221 | −%2,9 · −%2,1 | 5,75 / 21,86 | −%2,2 · +%0,8 | %0 | %0 |
| #151, 200 şirket | 1428 / 2063 / 2122 | +%1,2 · −%5,7 | 5,97 / 20,14 | +%2,8 · −%7,2 | +%2 | +%2,5 |
| 4A, 20 şirket | 1410 / 2040 / 2111 | −%1,6 · −%6,7 | 5,82 / 20,15 | +%2,2 · −%7,1 | +%0,9 | +%0,3 |
| 4A, 100 şirket | 1560 / 2179 / 2222 | +%3 · −%0,4 | 6,09 / 20,66 | +%4,4 · −%4,8 | +%3,4 | +%2 |
| 4A, 200 şirket | 1467 / 2088 / 2117 | +%3,7 · −%4,6 | 6,17 / 20,43 | +%6,3 · −%5,8 | +%6,6 | +%3,6 |

**500 sistem** (kol başına 30 ay, 1.770 günlük adım)

| Kol | Ay ortanca / p95 / en uzun (ms) | Ay: eşli · p95 | Günlük adım ortanca / p95 (ms) | Adım: eşli · p95 | Kayıt | Misafir aynası |
|---|---|---|---|---|---|---|
| #151, 0 şirket | 18435 / 21628 / 21961 | +%0,4 · +%2,1 | 29,2 / 66,02 | %0 · +%1,3 | %0 | %0 |
| #151 tekrar, 0 şirket | 18438 / 21097 / 21187 | −%0,4 · −%0,4 | 29 / 64,02 | %0 · −%1,7 | %0 | %0 |
| 4A, 0 şirket | 18830 / 19738 / 19753 | +%0,7 · −%6,8 | 29,46 / 64,98 | −%0,7 · −%0,3 | %0 | %0 |
| #151, 192 şirket | 18650 / 19919 / 20303 | +%1,3 · −%6 | 29,46 / 65,63 | −%1,3 · +%0,7 | +%0,8 | +%2,1 |
| 4A, 19 şirket | 18731 / 20785 / 20987 | +%0,6 · −%1,9 | 28,98 / 62,72 | −%0,5 · −%3,7 | +%0,3 | +%0,1 |
| 4A, 192 şirket | 18567 / 21803 / 22971 | +%1,3 · +%2,9 | 29,98 / 71,47 | +%6,1 · +%9,7 | +%2,7 | +%3,1 |

- **Olağan dünya hedefi tuttu** (p95 < +%5): 0 ve 20 şirketli bütün aday kollarında ay ve günlük adım p95'i #151'in üstüne en çok %0,8 çıkıyor.
- **Yoğun kol (yaklaşık 200 şirket):** ay +%3,7 (100 sistem) ve +%1,3 (500 sistem). Günlük adım eşli +%6; 500 sistemde p95 +%9,7. Üretim ev sahiplerinin stokunu değiştirdiği için AI kararları ayrışır ve iki dünya artık aynı işi yapmaz. Yalnız şirket / kültür adımı yalıtıldığında ek yük yarım gün başına 0,11–0,15 ms'dir (500 sistemde adımın yaklaşık %0,4'ü).
- **#151'deki +%6,7:** 30 örnekle yinelenince aynı yük (#151, 192 şirket) yalnız **+%1,3** çıktı; eski değer büyük ölçüde az örneğin gürültüsüydü. İşlev dökümünde (kol başına bir koşu) 200 şirketin kendi kodu 45 saniyede yaklaşık 45 ms tuttu; kalan artış büyüyen dünyayı kopyalayan işlem anlık görüntüsünde (`txCaptureGraph`, 2,68 → 2,90 s) ve çöp toplamada. Dar düzeltme olarak saha sorgusu günlük dizine alındı (`cultureFirmSites`; dizinin doğrudan taramayla aynı sonucu verdiği Ü13'te sınanır). 200 şirket en kötü durum denemesidir: AI şirket kurmadığından bugün doğal oyunda bu sayıya ulaşılmaz.

## 9. Açık kalanlar

- 4B fiziksel yükleme ve donmuş depo tasfiyesi (sırada), banka, temerrüt, kamulaştırma, AI şirket yatırımı.
- Önceden açık: Borsa gündemi, AI portal gemisi kaynak planlaması, kültür yeteneklerinin ekonomik verimliliği. Multiplayer sohbet askıda, sentezler en son.
- Fiziksel Android, LAN/WAN, Render ve özel oyuncu kayıtları NOT RUN.
