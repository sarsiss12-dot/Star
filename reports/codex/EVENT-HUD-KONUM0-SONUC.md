# STARS · EVENT-HUD-KONUM.0 — Paket 1 sonuç raporu

Görev kaynağı `643aa82da15d1dbb95266a35e317df7b9a70ba56`. Kontrol K0, PR #112’nin `a510f594427487393fc80dd8c06e0d9328f8c4fb` commit’i. Uygulama dalı `codex/stars-event-hud-konum0`, ürün HEAD’i `886d7ca994e24776f7eb0cce78fc1661192d2500`. Taslak PR #113, PR #112’nin `codex/stars-galaktik-borsa-v2` dalını hedefliyor. [Taslak PR](https://github.com/sarsiss12-dot/Star/pull/113)

## A · Event alanı taşınabilir

**PASS**. K0’da 800×360 gerçek dokunuş, event grubunun 36 px üst konumunu değiştirmedi. Bir filo sabitlenince event grubunun üstü 82 px’e çıktı. Adayda aynı ekran boyutunda sağ üst tutamak bir sürüklemede grubun üst konumunu 36 → 106 px taşıdı. 1280×720 fare denemesinde 44 → 114 px, ardından klavyeyle 16 px hareket ölçüldü. Bildirim sayısı değişince grup aynı hizada kaldı. Grup boşken kapandı ve yeni bildirim gelince önceki konumuna döndü. Dokunma iptali, ikinci parmak ve pencere odağının kaybı sürüklemeyi geri aldı. Kamera ve Save8/RNG eşitliği doğrulandı. [K0 ölçümü ve görüntü](evidence/event-hud-konum0/A/) · [Son Chromium A ölçümü](evidence/event-hud-konum0/A-son/)

Konum güvenli alanın oranlarıyla cihazda saklanıyor. 800×360 yatay ↔ 360×800 dikey dönüş, masaüstünde %125 arayüz ölçeği ve pencere boyutu değişimi, sağ panel açma/kapama, sayfa yenileme, bozuk tercihin varsayılana dönmesi ve konum sıfırlama denendi. Event ve filo ayarları ayrı anahtar kullanıyor. Ayarlardaki %20–100 değerleri anında uygulanıyor ve etkileşim sırasında kart tam opak görünüyor. Kısa uyarılar ve harita modu bildirimi kendi yüzeylerinde kalıyor. Yerleşim hesaplaması görünen yüzeylerin gerçek boyutlarını kullanıyor. [Son A ham değerleri](evidence/event-hud-konum0/A-son/A.json)

## B · Kompakt kartlar ve toplu gizleme

**PASS**, Chromium 2/2. Sol çizgi tüm görünür grubu eşik aşıldığında kenara alıyor. Kısa hareket veya iptal grubu yerinde bıraktı. Aynı iş klavyeden Enter’la yapıldı. 800×360 tek kart yüksekliği K0’da 44 px, adayda 38 px. Eski büyük toplu gizleme kartı kaldırıldı. Normal kart açma, liste kaydırma, karar düğmeleri ve tekil kaydırma yolları korundu. Bir gerçek dokunuşla açılan karar listesinde son seçenek kaydırılarak erişildi. Harita modu bildirimi yerleşirken ilk ölçümde 5,5 px örtüşme görüldü. Son konumu da hesaba katan düzeltmeyle iki görünümde 4 px aralık ölçüldü. [İlk ölçüm](evidence/event-hud-konum0/Regresyon/map-toast-once.json) · [Son ölçüm ve görüntüler](evidence/event-hud-konum0/B-son/)

Olay ve anomali kararları ☰ durum listesinden, bekleyen diplomatik teklif ve federasyon oyu Gelen Kutusu’ndan erişilebilir kaldı. Anomali gerçek dokunuşla yeniden açıldı, tek karar işlendi ve ikinci uygulama reddedildi. Eski hız, kaynaklar ve RNG değişmedi. Mevcut `events.inbox[].hidden` baytı, gizlenen olay ve anomalinin görünürlüğünü kaydetti. Bu bölüm çıkarılıp yeniden karşılaştırıldığında kaydın geri kalanı bayt eşitti. Gerçek yeni bildirim normal göründü. [B ham kayıt karşılaştırması](evidence/event-hud-konum0/B/B.json)

## C · Bağımsız filo çubuğu

**PASS**, Chromium 4/4. 800×360, 844×390 ve 915×412 gerçek dokunma, 1280×720 fare. On filo ve altı bildirim açıkken kartlar 86×40 px kaldı. Kısa dokunma doğru filoyu seçti, erken yatay hareket şeridi kaydırdı, uzun basıp sürükleme bütün çubuğu taşıdı. İki grup aynı noktaya bırakıldığında üst üste gelmedi. 800×360’ta çubuk 131–171 px, event grubu 175–283 px aralığında kaldı. İptal, bağımsız saydamlık ve sıfırlama ile kamera, seçim, rota ve Save8/RNG kontrolleri geçti. [Dört çözünürlüğün ölçümleri ve görüntüleri](evidence/event-hud-konum0/C/) · [Son tekrar](evidence/event-hud-konum0/C-son/)

## Paket 1 izleme tablosu

| Madde | Sonuç | Doğrulama |
|---|---|---|
| 24 | PASS | 86×40 px filo kartları, kısa seçim, yatay kaydırma, uzun basmayla taşıma, kamera ve rota koruması. |
| 25 | PASS | Filo opaklığı ve konum sıfırlama, event tercihinden bağımsız. |
| 26 | PASS | Filo konumu ayrı ve normalleştirilmiş, yerel profilde oda değişiminden sonra erişilebilir. |
| 27 | PASS | Kompakt karar ve bilgi kartları, gerçek federasyon ve Konsey oyu. |
| 28 | PASS | Gerçek yerleşim ölçüleriyle sınırlandırma, uyarı ve filo grubu çakışma kontrolü. |
| 29 | PASS | Sol çizgi, eşik, iptal, birlikte kayma ve klavye girişi. |
| 30 | PASS | Arşivden erişim, olay, anomali, teklif ve oy durumu korunuyor. Etki ve alaşım ödemesi birer kez. |
| 31 | PASS | Host ve iki misafirde oyuncu bazlı gizleme; aynı odaya dönüş, sayfa yenileme ve kayıttan yeni oda. |
| 46 | PASS | Sağ üst tutamaktan bütün event yüzeyi dokunma ve fareyle taşınıyor. |
| 47 | PASS | Cihaz tercihi, yeni kart hizası, ölçek ve yön değişimi, varsayılan ve konum sıfırlama. |
| 48 | PASS | Bağımsız opaklık, etkin etkileşim görünürlüğü, ekran ve HUD çakışma koruması. |

## Multiplayer, Save8 ve izinler

**PASS** yerel üretim relay ve ayrı Chromium profilleriyle 100/9 ve 500/16, host + iki misafir. FQ tohum 11’de 7/7 ve tohum 404’te 7/7. Misafirin event opaklığı dokunarak %100’den %45’e değiştirildi ve filo opaklığı %100 kaldı. Ayna karşılaştırmalarında görünürlük ihlali ve revizyon farkı raporlanmadı. B’nin taşıması ve gizlemesi C’nin ve host’un tercihlerini değiştirmedi. B’nin yerleşim işlemlerinde kendi Save8/RNG değeri, host’un Save8/RNG değeri ve iki misafirin emir sayaçları sabit kaldı. Yabancı filo hızlı seçime alınamadı. Gerçek harita dokunuşu host’a bir filo emri gönderdi. [100 sistem](evidence/event-hud-konum0/MP/100/) · [500 sistem](evidence/event-hud-konum0/MP/500/)

B bağlantıyı kesip aynı devlete katıldığında tercih ve gizlenmiş teklif durumu korundu. Yok edilen filo hızlı seçimden çıktı. Host kaydedip yeni oda açınca iki misafir doğru devlete döndü. B’nin teklifi Gelen Kutusu’ndan kabul edildiğinde host 500 → 493, B 500 → 507 Etki gördü. Tekrar emir reddedildi ve stoklar sabit kaldı. SG 5/5 ayrıca host’un 300 alaşımı bir kez ödediğini, misafire doğru muharebe bildiriminin geldiğini ve sistemin açtığı federasyon oyunun gerçek karttan host’a ulaştığını doğruladı. [FQ ve SG kanıtları](evidence/event-hud-konum0/MP/)

PR #112 ile üretilen sentetik Save8’de bekleyen `ev:e1` olayı her iki görünümde yüklendi. Korunan cihaz konumu kullanıldı ve tutamaktan sonraki taşıma boyunca yüklenen dünyanın Save8/RNG ve kamera değeri eşit kaldı. [Eski kayıt kanıtı](evidence/event-hud-konum0/A-eski/)

Save8 v8, MP paket 4 ve protokol 1. Hareket ve saydamlık için cihaz deposunda `stars:eventHud` ve `stars:fleetHud` kullanılıyor. Gizli karşı taraf verisi, yeni ağ mesajı veya yeni kalıcı kayıt alanı eklenmedi. Karar ve emirler mevcut yetkili host yolunda uygulanıyor.

## HUD performansı ve regresyon

**PASS** kısa arayüz karşılaştırması. Node 24.22.1 ve Chromium 155.0.8059.79. Her galakside aynı tohum 11, 844×390, dokuz filo sabitli ve altı bildirim, duraklatılmış simülasyon. A/A ve sırası dengeli ABBA/BAAB boyunca her boyutta Save8 SHA-256 ve RNG eşitti. Birleşik A ve B kollarının her birinde 112 kare aralığı, 116 harita çizimi ve 64 arayüz ölçüm bloğu vardı. Süreler ms. [Ölçüm dizisi ve betik çıktısı](evidence/event-hud-konum0/CPU/)

| Galaksi | Kare p95 K0 → aday | Harita çizimi medyan / p95 K0 → aday | UI tick ve HUD çizimi p95 K0 → aday | Sürükleme kare p95 |
|---|---:|---:|---:|---:|
| 100/9 | 16,8 → 16,7 | 0,7 / 1,9 → 0,6 / 1,8 | 0,420 → 0,308 | 16,8 |
| 500/16 | 16,8 → 16,8 | 0,8 / 1,5 → 0,8 / 1,4 | 0,392 → 0,364 | 16,7 |

Son K0 A/A harita p95 aralığı 100 sistemde 0,9–3,1 ms, 500 sistemde 1,3–1,4 ms. Her iki boyutta kare aralığı medyanı 16,7 ms kaldı. İlk karşılaştırmada 100 sistemde harita p95 1,3 → 1,7 ms ölçülmüştü. Bu fark ilk A/A aralığı 0,9–2,3 ms içindeydi ve son tekrarda aynı yönde çıkmadı. Sürükleme ölçümü iki boyutta da 17 kareyle sınırlı. Yerleşim yalnız ilgili görünüm boyutu/özelliği değişikliklerinde veya jestte planlanıyor. rAF sürüklemeyi birleştiriyor. Dünya, filo ve gezegen taraması ile rota veya güç hesabı eklenmedi. Ölçüm duraklatılmış arayüzün maliyetini kapsıyor.

**PASS** hedefli Node 167/167. Olay ve Gelen Kutusu 32, filo/savaş-federasyon/Borsa V2 36, eski MP arayüz/haber/bildirim 14, harita ve kamera koruması 85. Eski HTML bayt kilidi ilk çalışmada 84/1 verdi. Tam HUD farkının geri alındığında K0 HTML SHA-256’sını üretmesi şartına bağlandığında 85/85 geçti. Biri HUD sınırında, biri eski hız kontrolü CSS’inde olmak üzere iki yetkisiz değişiklik reddedildi. MP.8.9 testi ilk çağrıda alt Git süreci `EPERM` ile kesildi, doğrudan tekrarda 1/1. Eski event UX Chromium 11/11, eski saha solo 3/3, eski filo hızlı seçim Chromium 3/3. Kısa gizleme sürüklemesinin altta kalan ayar düğmesine sızması engellendi. Filo şeridini kaydırdıktan sonra Chromium bazı kısa dokunuşlarda `click` üretmedi. Dokunma bırakıldığında aynı kart ve hareket eşiği doğrulanarak var olan filo seçimi çalıştırılıyor. Varsa takip eden `click` aynı girdiyi yeniden uygulamıyor. İlk deneme günlükleri ve son tekrarlar saklandı. [Son hedefli Node günlükleri](evidence/event-hud-konum0/Regresyon/Node-son/) · [Chromium ve olumsuz kontroller](evidence/event-hud-konum0/Regresyon/)

Çalışma zamanı farkı `index.html`, `ui.js` ve `research/mp6/client/guest-stars.js` ile sınırlı. `RELEASE-MANIFEST.json` dosya özetleri güncellendi. `verify-release` 19/19. Oyun kimliği `96h10p58m2`, MP kimliği `MP.8.9b57m2`. [Manifest kaydı](evidence/event-hud-konum0/Regresyon/manifest-son.log)

## Açık kalanlar

- **NOT RUN** Fiziksel Android, gerçek WAN/LAN, canlı Render, özgün saha ekran görüntüleri veya kayıtları. Görüntüler Chromium’da üretilen kontrollü oyunlardan.
- **NOT RUN** Yeni tam Node taraması ve uzun doğal kampanya. Paket 1’in yerleşim kabulünden ayrı olan PR #111 ve #112 savaş, ekonomi ve tam ay CPU açıkları sürüyor. [PR #112 kabul sınırları](GALAKTIK-BORSA-V2-SONUC.md)
- **FAIL geçmişi** İlk HTML kaynak kilidi, iki dokunma kusurunun önceki izleri ve Chromium düzenek hataları ham dosyalarda duruyor. Bir MP tekrarında relay açıkken `ui.js` değişti ve misafirin başlangıçta hesaplanmış SHA-256 bütünlük kilidi yeni odayı engelledi. Son iki relay tekrarında aynı ürün dosyaları sabit tutuldu. [Regresyon günlükleri](evidence/event-hud-konum0/Regresyon/)

Kaynak, tekrar komutları ve sonraki paket sınırı devir raporunda. [Devir](EVENT-HUD-KONUM0-DEVIR.md)
