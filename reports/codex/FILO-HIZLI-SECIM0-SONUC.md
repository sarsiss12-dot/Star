# Filo Hızlı Seçim.0 — Sonuç

Kendi askerî filonuzu sağ paneldeki yıldızla hızlı seçime ekleyebilir veya çıkarabilirsiniz. Üst sıradaki bir filoya dokunmak filo panelini açar. Kamera aynı yerde ve aynı yakınlaştırmada kalır. Hızlı seçimle seçilen ve ekranda görünen filo altın bir halka alır. Ekran dışındaki filo da seçilebilir. Sol üst sıra dokuz filo ile üç yatay Chromium görünümünde kaydırılarak kullanıldı. Yerel multiplayer kabulü 100 ve 500 sistemde 5/5 geçti. [Mobil görüntüler ve ham kanıt](evidence/filo-hizli-secim0/README.md)

## Kaynak ve teslim

| Kimlik | Değer |
|---|---|
| Başlangıç | [PR #109, `feccd508c0485a0d2c7318e61f2bdb264a22b409`](https://github.com/sarsiss12-dot/Star/commit/feccd508c0485a0d2c7318e61f2bdb264a22b409) |
| Geliştirme ve rapor HEAD | [`codex/stars-filo-hizli-secim0`](https://github.com/sarsiss12-dot/Star/tree/codex/stars-filo-hizli-secim0) |
| Ölçülen ürün HEAD | [`3154605440ce7d8eda326743a8566fc776cbcb7b`](https://github.com/sarsiss12-dot/Star/commit/3154605440ce7d8eda326743a8566fc776cbcb7b) |
| Son test altyapısı commit'i | [`372d564b4cd20d3a7890b02067a5b195cc864c7e`](https://github.com/sarsiss12-dot/Star/commit/372d564b4cd20d3a7890b02067a5b195cc864c7e) |
| Taslak PR | [#110](https://github.com/sarsiss12-dot/Star/pull/110) |
| PR tabanı | `codex/stars-ozel-materyaller-v2`. Uzak dal verilen SHA ile eşleşti. |
| Kimlikler | `96h10p58m2 / MP.8.9b57m2`, Save8 v8, MP paket 4, protokol 1 |
| Test ortamı | Node v24.22.1, Debian 13, Chromium 155.0.8059.79, yerel üretim relay’i |

Ürün değişiklikleri `ui.js` ve `index.html` içinde yerel liste, filo başlığı ve erişilebilir düğmelerden oluşur. `map.js` mevcut filo çizim geçişinde tek halkayı çizer. `research/mp6/client/guest-stars.js` iki yerel eylemi kabul eder ve aynı odanın geçerli aynası geldiğinde liste kapsamını yeni nesnelere taşır. `RELEASE-MANIFEST.json` değişen çalışma zamanı dosyalarının SHA-256 değerlerini kaydeder. Hedefli testler `tests/filo_hizli_secim0_test.js`, `tests/browser-filo-hizli-secim0.cjs`, `tests/browser-mp8.cjs` ve `tests/helpers/filo-hizli-secim0-mp.cjs` içinde yer alır. Mevcut `tests/helpers/map-preservation.js` ve `tests/helpers/ui-preservation.js` doğrulanmış ekleri ayrı denetler. `tests/browser-reinf-route0-sp.cjs` fikstürü ilk tur danışmanını kapatır, mevcut dokunma ve teslimat iddialarını sürdürür. [Devir](FILO-HIZLI-SECIM0-DEVIR.md) · [Manifest](evidence/filo-hizli-secim0/manifest.log)

## Uygulama kararları

- `isArmed` tek filo sınıflandırmasıdır. Silahlı karma filo uygun, yalnız sivil filo ve yabancı filo uygunsuzdur. Listede kimlik başına tek kayıt bulunur. Hareket, savaş, takviye ve ad değişikliği aynı kimliği korur. Bölünmede eski kimlikte silahlı gemi kaldığında kısayol kalır. Birleşmede sona eren kimlik düşer. Terhis, tam kayıp ve sahiplik değişimi geçersiz kayıtları temizler.
- Hızlı seçim mevcut FİLO sekmesini açar ve önceki rota hedefi seçme kipini kapatır. Kamera dönüşümleri ile elle odaklanma yolu çalışmaya devam eder. Ekran dışındaki filo için sağ panel yeterli görüldü. Çubuğa güç değeri veya harita kenarı yön oku eklenmedi.
- Liste etkin dünya ve oyuncu nesnesinin yerel tercihidir. Aynı açık misafir sekmesinde ağ kesilip oda aynası yeniden gelince kısayollar taşınır. Yeni galaksi, kayıt yükleme veya sayfa yenileme listeyi boşaltır. Save8 içinde yeni dünya üretimini veya farklı devam dallarını ayırt edecek değişmez bir oturum kimliği yoktur. Sadece tohum ve filo kimliğiyle kalıcı tarayıcı depolaması farklı filoları eşleştirebildiği için bu uygulamada oturum içi kalıcılık seçildi.
- Çubuk arayüz turlarında yalnız sabitlenmiş filoları denetler. Canlı filo dizisi, filo sayısı veya bir sonraki kimlik değişirse toplu olarak yeniden bağlar. HTML değişmediğinde DOM'a yazmaz. Çizim mevcut filolar döngüsünde seçili nesneye bakar. Kısayol seçiminin kendi rota veya güç hesabı, ağ emri ve RNG çekişi yoktur.

## Kabul sonuçları

| Kapı | Durum | Kanıt |
|---|---|---|
| A · Temel işlev | PASS | Ekleme, çıkarma, tek kayıt, iki filo arasında seçim, ad değişimi, doğru panel ve halka, yabancı/sivil ret. Node 10/10 toplam, Chromium 3/3. |
| B · Kamera | PASS | Üç Chromium boyutunda yakın ve ekran dışı hedef için X `2608,852066`, Y `1501,767321`, zoom `1` korundu. Node ayrıca dolu `_pan` durumunu, multiplayer üç koltukta başlangıç ve bitiş kamerasını doğruladı. |
| C · Yaşam döngüsü | PASS | Ayrılma ve birleşme gerçek oyun işlevleriyle doğrulandı. Aynı sayıda filo kalacak şekilde terhis ve yeni filo üretme, sahiplik değişimi, kayıp, yeniden adlandırma ve galaksi değişimi sınandı. Savaş ve takviye durum değişikliği Node fikstüründe, hareket ve kayıp iki gerçek yerel MP koşusunda doğrulandı. |
| D · Yatay arayüz | PASS | 800×360, 844×390, 915×412. Her görünümde 16 `isTrusted` tıklama, dokunarak yatay kaydırma, kaydırma sırasında yanlış seçim yok. 380 px çubukta 1.015 px içerik ve en az 44 px düğme yüksekliği. Araçlar, kaynak satırı, sağ panel ve hız bileşenleriyle çakışma yok. |
| E · Multiplayer | PASS | Host + B + C, ayrı Chromium süreçleri, yerel üretim relay ve kesilebilir TLS hattı. 100/9 tohum 11 ve 500/16 tohum 404 ayrı ayrı 5/5. Her iki oyunda B ve C emir sayacı `[0,0] → [0,0]`. Sonraki gerçek hareket komutu B'de `0 → 1`, host rotayı kabul etti. Dönüşte B aynı oyuncu, ayna revizyonu `5 → 7`. Kayıptan sonra B listesi boş, C'nin listesi yerinde. |
| F · Save8 ve RNG | PASS | 100 ve 500 sistemde aynı gerçek emir ve 90 günle bitiş Save8 baytları ve RNG birebir eşit. Eski PR #109 Save8 açıldı. Host ve iki misafirde kısayol sırasında yerel Save8 ve RNG değişmedi. |
| G · Seçilmiş Node regresyonu | PASS | Taban ve aday **21 paket / 839 PASS / 1 FAIL**. H3 tarihsel `ai.js` kaynak hash'i iki kolda aynı. Yeni ürün FAIL'i görülmedi. Özel Materyaller V2 12/12, Save8 genel 12/12, ilişki 4/4, MP ayna 8/8. İki yeni HTML kaynak uyarısı ilk çalışma günlüğünde duruyor. İncelenen ekler kaydedilince altı harita/kamera paketi geçti. Negatif mutasyonlar hâlâ reddedildi. |
| G · Mevcut Chromium | PASS | Mobil HUD 4/4, solo harita/savaş 4/4. İlk takviye koşusu iki kolda 1/2. Fikstür düzeltmesinden sonra taban ve aday 2/2, gerçek takviye siparişi, hareket, katılım ve kayıp hedefli kayıt dönüşü doğrulandı. |
| Performans | KISMEN | Kare p95 artışı gözlenmedi. Canvas p95 farkı A/A gürültüsü düzeyinde. Toplam arayüz turu p95 için örneklem küçük. |
| Fiziksel Android, gerçek internet/LAN, canlı Render | NOT RUN | Dokunmalı yerel Chromium koşuldu. |
| Tam depo Node taraması | NOT RUN | Bu fazda ilgili 21 mevcut paket ve ayrı hedefli paket çalıştırıldı. |

[Node ve Save8/RNG](evidence/filo-hizli-secim0/node-hedef.log) · [Kamera ve dokunma ham ölçümleri](evidence/filo-hizli-secim0/mobil.json) · [800×360](evidence/filo-hizli-secim0/mobil-800x360.png) · [844×390](evidence/filo-hizli-secim0/mobil-844x390.png) · [915×412](evidence/filo-hizli-secim0/mobil-915x412.png)

[100 sistem ayna ve emir kanıtı](evidence/filo-hizli-secim0/mp-100/FQ/mp8-FQ.json) · [500 sistem ayna ve emir kanıtı](evidence/filo-hizli-secim0/mp-500/FQ/mp8-FQ.json) · [Node ve Chromium regresyon günlükleri](evidence/filo-hizli-secim0/regresyon/) · [Kaynak koruması negatif deneyleri](evidence/filo-hizli-secim0/koruma-negatif.log)

## Tarihsel takviye testi

İlk çalışmada `FİLO TAKVİYESİ` düğmesinin merkezi başka bir DOM öğesine denk geldi. PR #109 kontrolünde aynı hata tekrarlandı. Hit-test teşhisi 420 ms sonra açılan ilk tur danışmanının dokunmayı aldığını gösterdi. Test fikstüründe danışman baştan kapatılınca iki kolda da gerçek düğme dokunuşu sipariş oluşturdu, gemi hareket etti ve ana filoya katıldı. Kayıt dönüşü de geçti. [İlk aday](evidence/filo-hizli-secim0/regresyon/browser-reinf-route0-sp.cjs.log) · [İlk taban](evidence/filo-hizli-secim0/regresyon/browser-reinf-route0-sp-k0.log) · [Örtüşme teşhisi](evidence/filo-hizli-secim0/regresyon/reinf-probe-A.log) · [Son aday](evidence/filo-hizli-secim0/regresyon/reinf-son-B.log)

## Performans

Her boyutta dört A/A kontrolü ve sekiz dengeli ABBA/BAAB çalışması. Tohum 11, aynı Save8 ve RNG, 844×390 Chromium, başlangıç dünyası duraklatılmıştır. Adayda dokuz kısayol ve seçili filo halkası açık. Her kolda 288 rAF aralığı ve 292 Canvas çizim çağrısı. Süreler ms.

| Ölçü | 100/9 taban → aday | 500/16 taban → aday |
|---|---:|---:|
| Kare aralığı medyan / p95 | 16,7 / 16,8 → 16,7 / 16,7 | 16,7 / 16,8 → 16,7 / 16,8 |
| Canvas çizimi medyan / p95 | 0,60 / 1,10 → 0,70 / 1,20 | 0,90 / 1,40 → 0,90 / 1,50 |
| A/A çizim p95 aralığı | 0,90–1,10 | 1,30–1,70 |
| Düzenli `UI.tick` medyan / p95 | 0,90 / 1,00 → 1,10 / 2,10 | 0,90 / 1,50 → 1,00 / 1,30 |
| Yalnız kısayol yenilemesi, 300 çağrı ortalamalarının medyan / p95'i | 0,0030 / 0,0083 | 0,0033 / 0,0103 |

Canvas çiziminde p95 farkı her iki ölçekte 0,10 ms. A/A aralığı 100 sistemde 0,20 ms, 500 sistemde 0,40 ms; ölçülen fark bu gürültü ölçeğinin altında. Kare süresi değişimi ölçüm çözünürlüğü içinde kaldı. Düzenli arayüz turunda kol başına yalnız 11–12 örnek var, 100 sistem p95 artışı için tekrar üretilebilir bir eşik belirlenemedi. Başsız ölçüm aynı sahnede CPU çizim süresi ve rAF aralığını gösterir. Gerçek cihaz GPU'su, uzun oynanıştaki simülasyon yükü ve fiziksel mobil kare süreleri ölçülmedi. [Ham süreler ve aynı Save8/RNG imzaları](evidence/filo-hizli-secim0/performans.json)

## Açık konular ve sonraki faz

Oturum içi kısayollar ve yerel MP doğrulandı. Saha cihazlarında dokunma ve uzun süreli gerçek internet bağlantısı açık kabul kalemleridir. Kısayollar oturum boyunca saklanır. Yerel ölçüm büyük galaksideki uzun saha oturumunu temsil etmez. Bir sonraki bağımsız iş savaş müttefik rota incelemesidir. [Devir](FILO-HIZLI-SECIM0-DEVIR.md)
