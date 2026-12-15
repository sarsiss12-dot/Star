# STARS · HUD-LOG-EVENT.0 sonuç

Sabit görev `0405764be024c1c095f53ac8ad92e5d4ffb549f4`. K0, PR #127 `a2d3493aefdf215a441c26e25cd712ce56f10e51`. Uygulama dalı `codex/stars-hud-log-event0`, ürün `93722603bff465929d96612e39ca934bdb4eccba`. Taslak PR #128, `claude/stars-son-duzeltme-ticaret5a` dalını hedefliyor. [Taslak PR](https://github.com/sarsiss12-dot/Star/pull/128)

## Kök neden ve değişiklik

K0, `#alerts` boyutunu izliyordu ve görünür kısa logların dikdörtgenini hem filo hem event yerleşimine engel olarak ekliyordu. Log yüksekliği değişince `ResizeObserver` bir yerleşim turu planlıyor, kısa logdan uzaklaşan filo ikinci bir engel oluşturuyordu. Sağ panelin sol kenarı da iki HUD için ortak yatay sınırdı. Panel kapanınca aynı kayıtlı oran daha geniş bir alanda farklı X üretiyordu.

`ui.js` kısa logu gözlem ve kaçınma hesabından ayırıyor. Event'in yerleşim alanı güvenli ekran, filo yerleşim alanı mevcut panel sınırı. Event'in konumu önce belirleniyor. Filo çubuğu gerektiğinde kayıtlı konumunu yeniden yazmadan event çevresine geçiyor. Kartlar arttığında liste, sabit başlangıç noktasının altında kalan yüksekliğe göre kendi içinde kaydırılıyor. `stars:eventHud` içindeki mevcut oranlar güvenli ekran oranları olarak okunuyor. Aynı değer ilk yeni düzende farklı bir X üretebilir. Ayar taşıma bırakıldığında, sıfırlandığında veya saydamlık değiştiğinde yazılıyor.

`index.html` kısa logu filo ile event'in altında tutuyor ve log köküyle alt öğelerinden girdiyi geçiriyor. Event kartı, seçenek yüzeyi ve gerçek düğmeler panelin üstünde. Aradaki boşluklardan giriş alttaki yüzeye gidiyor. Panel açma düğmesi kendi dar alanında erişilebilir. Modal ve harita modu bildirimi kendi katmanlarında kalıyor. Değişen iki dosyanın manifest özeti doğrulandı. [Manifest 19/19](evidence/hud-log-event0/B/manifest.log)

## K0 ve aday ölçümleri

Tablo değerleri CSS pikseli. Altı uyarı üretilen deneyde dört kısa log gösterildi. Farklı uzunluk, 0 → 1 → 4 görünür log → 0, saydamlık ve doğal kaybolma denendi. Panel dizisi açık → kapalı → açık. Aynı tohum 11 ve aynı ekran kullanıldı. [K0 ham ölçümleri ve önce/sonra görüntüleri](evidence/hud-log-event0/K0/) · [Son log ölçümü](evidence/hud-log-event0/C/log-son/) · [Panel kapısı](evidence/hud-log-event0/B/)

| Görünüm | K0 logla filo Y | Aday logla filo Y | K0 logla event X/Y | Aday logla event X/Y | K0 panel dizisi event X | Aday panel dizisi event X |
|---|---:|---:|---|---|---|---|
| 640×360 | 36 → 135 | 78 → 78 | 38/80 → 38/179 | 125/36 → 125/36 | 38 → 191 → 38 | 211 → 211 → 211 |
| 800×360 | 36 → 135 | 36 → 36 | 55/80 → 55/179 | 205/36 → 205/36 | 71 → 351 → 71 | 371 → 371 → 371 |
| 844×390 | 36 → 135 | 36 → 36 | 77/80 → 77/179 | 227/36 → 227/36 | 115 → 395 → 115 | 415 → 415 → 415 |
| 915×412 | 40 → 139 | 40 → 40 | 115/84 → 174/139 | 265/40 → 265/40 | 186 → 466 → 186 | 486 → 486 → 486 |
| 1280×720 | 44 → 143 | 44 → 44 | 293/44 → 355/44 | 447/44 → 447/44 | 543 → 831 → 543 | 851 → 851 → 851 |

640×360 adayında filo başlangıç Y konumu 78 px. Bu ekranda ilk event kartı önde yerleşiyor ve filo onun altında kalıyor. Log sayısı bu kararı değiştirmedi.

## 49–53 kabulü

| Madde | Durum | Kanıt |
|---|---|---|
| 49 | PASS | 5 görünümde kısa log değişimi için ek yerleşim çağrısı 0. Filo X/Y ve genişliği aynı. Log altında gerçek filo seçimi ve harita girdisi. |
| 50 | PASS | Loglarla görsel örtüşme, tüm log öğelerinde `pointer-events:none`, event X/Y sabit. Opaklık ve doğal fade sonrası konum sabit. |
| 51 | PASS | Panel açık/kapalı/açık, 270–310 px başlangıç paneli ve 420–960 px geniş panel. Event konum/tercihi sabit. Yenileme, eski oran, bozuk ayar ve reset. |
| 52 | PASS | Gerçek dokunma ve fareyle sağ panel üzerinde kısmi grup ve tam kart örtüşmesi. 9 filo, 6 olay, gerçek dikey kaydırma, olay boşken gizlenme ve aynı yere dönüş. |
| 53 | PASS | Üstte dört gerçek karar türü, altta etkin inşa/sistem/filo eylemi. Kart boşluğu, çoklu dokunma, iptal, kamera ve panel kaydırma yalıtımı. |

800×360 gerçek dokunma ve 1280×720 farede Kabul, Reddet, Karşı teklif ve olay seçeneği ayrı ayrı bir kez çalıştı. Sekiz girdide alttaki panel eylemi ve inşaat sırası değişimi sıfır. Kabulde 7 Etki bir kez geçti. Reddetme ve karşı teklif Etki aktarmadı. Alt inşa düğmesi açığa çıkınca gerçek dokunuş her görünümde bir inşaatı kuyruğa aldı. Kısmi ve tam kart örtüşmesi, `elementFromPoint`, tıklanan eylem, altta kalan düğme, kaynak ve kuyruk ölçümleri ayrı kaydedildi. [Karar sayaçları ve ekran kanıtı](evidence/hud-log-event0/B/B.json)

## Save8, RNG ve multiplayer

Salt yerleşim denemelerinde duraklatılmış dünyanın Save8 SHA-256, RNG, kamera ve hız değerleri eşit. UI ayarları cihazda. Karar kabulü, ret ve mevcut gizleme görünürlüğü bağımsız denetlendi. Save8 v8, MP paket 4 ve protokol 1.

Host ve iki ayrı misafirle yerel üretim relay, 100/9 (tohum 11) ve 500/16 (tohum 404) için ayrı ayrı **8/8 PASS**. B’nin aç/kapa döngüsünde event dikdörtgeni (370, 111, 423, 90) eşit. B’nin event ve log opaklığı %45 ve %25. Host/C tercihlerinin, host Save8/RNG’nin ve iki misafir emir sayacının değişmediği ölçüldü. B aynı odaya ve kayıttan yeni odaya döndü. Gizlenmiş teklif arşivden bir kez kabul edildi. Panel üzerindeki ikinci kart tek host kabulü ve 9 Etki aktarımı üretti. Alttaki rota düğmesi 0, iki tekrar emir reddedildi. Boyut başına 18 ayna karşılaştırması eşit, sızıntı dizileri boş ve sayfa hatası 0. [100 sistem relay](evidence/hud-log-event0/C/mp100/) · [500 sistem relay](evidence/hud-log-event0/C/mp500/)

## Regresyon ve performans

Hedefli Node koşusu iki dalda da **300 PASS, 27 FAIL**. Eski olay kutusu 125/26 ve eski kompakt inşaat 14/1 iki dalda aynı başarısız satırları üretti. Kalan 11 pakette yeni FAIL yok. UYARI1 A 10/10, UYARI1 B 5/5, borsa uyarı grubu 10/10 ve HTML/harita koruması 85/85. HTML kilidi yalnız incelenen iki değişikliği geri alarak K0 baytlarını doğruluyor. İki izinsiz CSS değişikliği ayrı denemede reddedildi. [Node günlükleri](evidence/hud-log-event0/C/node/) · [Olumsuz kontroller](evidence/hud-log-event0/C/negatif/)

Üç Chromium olumsuz kontrolü beklenen FAIL verdi. `pointer-events:auto` logun girdi geçirgenliği iddiasını bozdu. K0 panel dizisi 1 px konum sınırını aştı. Event katmanı panelin altına alınınca gerçek dokunuş alt panel eylemini bir kez çalıştırdı ve sıfır alt eylem iddiası bunu yakaladı. [Ham olumsuz sonuçlar](evidence/hud-log-event0/C/negatif/)

Chromium regresyonları **18/18 PASS**. Mobil HUD 5/5, eski Event HUD A/B/C 2/2 + 2/2 + 4/4, filo 3/3 ve borsa uyarı grubu 2/2. Eski Event HUD C testi ilk iki çalışmada geçici görünürlük değişimine bakıyordu. Son tekrar gerçek kart listesini boşalttı ve altı kartın DOM'a dönmesini bekledi. Filo, kartlar yokken kayıtlı konumuna döndü ve çakışma geri geldiğinde kendi tercihini değiştirmeden yer açtı. İlk FAIL günlükleri de saklandı. [Chromium regresyon günlükleri](evidence/hud-log-event0/C/browser/)

### Performans

Chromium 155.0.8059.79, 844×390, tohum 11, 9 sabit filo ve 6 olay. Duraklatılmış oyunda altı log yükü değişimi, panel kapat/aç ve iki gerçek event sürüklemesi uygulandı. Aynı başlangıç Save8/RNG değerleri ile A/A ve ABBA/BAAB. Tablo süreleri ms. [Ham zamanlar, çağrı sayıları ve 500 tekrar](evidence/hud-log-event0/C/perf/)

| Koşu | Kare p95 K0 → aday | Yerleşim p95 K0 → aday | Yerleşim toplamı | Yalnız logun tetiklediği |
|---|---:|---:|---:|---:|
| 100/9 | 16,8 → 16,8 | 1,9 → 1,3 | 112 → 88 | 24 → 0 |
| 500/16 | 16,7 → 16,8 | 1,9 → 2,1 | 112 → 88 | 24 → 0 |
| 500/16 tekrar | 16,7 → 16,8 | 1,9 → 1,7 | 112 → 88 | 24 → 0 |

500 sistemde ilk +0,2 ms yerleşim farkı K0 A/A aralığı 1,9–3,1 ms içindeydi. İkinci ölçüm ters yönde çıktı. Kare p95 farkı 500 sistemde yaklaşık %0,6. Ölçümde tekrarlanabilir %5 gerileme görülmedi. HUD mevcut rAF ve değişim gözlemcileriyle çalışıyor. Ölçüm kısa arayüz profiliyle sınırlı.

## Açık saha kontrolleri

**NOT RUN** Fiziksel Android, gerçek WAN/LAN, canlı Render, özgün saha kayıt ve görüntüleri. Chromium ekran görüntüleri aynı tohumlu kontrollü kurulumlardan alındı. Tam Node, eski 42 kayıt ve uzun kampanya bu UI kapısının hedefli koşusuna dahil edilmedi.

Bu rapor 49–53 kapsamındadır. [Devir](HUD-LOG-EVENT0-DEVIR.md)
