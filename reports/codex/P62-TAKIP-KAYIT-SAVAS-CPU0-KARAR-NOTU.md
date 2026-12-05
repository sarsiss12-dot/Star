# P62 takip · Save8 ve savaş uygulama kararları

## Save8 devam sözleşmesi

**Bulgu.** Kayıt açıldığı anda depoda kaynak kaybı yok. Yükleyici ticaret ağı, lüks erişimi ve modları ay sonundaki politik durumdan yeniden kuruyor. Kesintisiz dünyada paktı kapanmış olan devlet 2'nin eski lüks ve ticaret üretim anlık görüntüsü bir sonraki aylık hesapta hâlâ tüketiliyor. Aynı kayıt, yükleme ve ay devamı sonucunda gün 5.430'da 68,5804 enerji ve 0,7000 Etki farkı oluştu. İkinci yükleme bile aynı gün 11 türetilmiş değeri yeniden değiştiriyor. P60, K1 ve geniş P61'de ilk iki yükleme sonucu eşit. [Aşama bazlı yükleme izi](evidence/p62-takip-kayit-savas-cpu0/yukleme.json.gz) · [İlk defter farkı](evidence/p62-takip-kayit-savas-cpu0/iz/k1-ilk-muhasebe.json)

**Yorum.** Elde edilen kayıt, aynı anda hem kapanmış paktı hem önceden uygulanmış lüks ve modları içeriyor. Bunlardan hangisinin bir sonraki simülasyon adımı için otorite olduğu bir oyun sözleşmesi kararıdır. Yalnız `inc` alanını korumak yeterli görünmüyor. `mods`, lüks erişimi, filo gücü ve ticaret ağının bir sonraki gelir hesabına verdiği girdi de değişiyor. İlk gözlenen filo gücü farkı ilk aylık borçtan önce oluştu. Yükleme normalizasyonunu genel olarak atlamak eski Save8, harita indeksleri, ikmal ve ayna uyumu açısından riskli. Bu görevde çalışma zamanı düzeltmesi yapılmadı.

| Seçenek | Beklenen etki | Risk ve kabul |
|---|---|---|
| A · Simülasyon anlık görüntüsünü geri yükle | Kayıt alındığı anda uygulanmakta olan modları ve bir sonraki hesabın otoriter girdilerini ay başına kadar aynı tutar. Görünüm ve güvenlik önbellekleri yeniden kurulur. | Save8 v8'de yeterli güvenilir alan var mı denetlenmeli. Eski kayıtlar için doğrulama, tutarsız veri ve karar girdileri ayrı. K0/K1/K2'de N/R/H ve 180→205 sıra eşitliği, geri alma ve gerçek MP devamı zorunlu. |
| B · Ay sınırında tek kanonik yeniden hesaplama | Ticaret ve lükslerde aynı durum, aynı ay fazından hem kesintisiz hem yüklenen yolda türetilir. | Kesintisiz strateji ve gelir zamanlaması değişebilir. Tek kayıtla kabul edilemez. P60/K1 fiziksel kargo ve enerji korumaları, 500/123 doğal borsa ve yoğun CPU tekrarları gerekir. |
| C · Semantik devam alanlarını açıkça kaydet | Hangi girdinin hangi ay fazına ait olduğu belirginleşir. Görsel gelir tahmini ayrı kalır. | Yeni alan ve eski kayıt göçü gündeme gelir. Ayrı yetki, eski kayıt matrisi ve MP paket uyumu gerekir. |

İlk tasarım incelemesi A için yetkili simülasyon alanlarının envanteriyle başlayabilir. Bir alanı korumak 500/42'nin N/R ayrışmasını kapatmıyorsa çözüm görünüm katmanında sınırlıymış gibi sunulmamalı. Bu aşamada A, B veya C uygulanmadı.

## Konsey cezası ve aynı vasal çağrısının iki denemesi

**Kanıt.** Vasal 3'te sözleşme ve Savaş Çağrısı emri aynı savaş için devrede. Aynı ay ve aynı düşmana iki çağrı farklı Konsey zarı tüketiyor. İkinci çağrı reddedilmesine karşın ceza önce dört ana cepheyi açıyor. 0→3 ana cephesi gerçek SP motorunda oyuncu komutu olmadan açıldı. Defterde aynı gün aynı çift için iki kabul kaydı, iki ödemesi veya yetkisiz MP komutu kanıtı yok. [Savaş grafı ve tetikleyici kaydı](evidence/p62-takip-kayit-savas-cpu0/iz/k1-savas-grafi.json.gz)

| Seçenek | Beklenen etki | Risk ve kabul |
|---|---|---|
| A · Tek yükümlülüğün tekrarını ayır | Aynı vasal, senyör ve hedef için sözleşme ile emir tek katılım girişimine bağlanır. | Meşru yeni çağrı ve değişen erişim engellenmemeli. Reddedilen çağrı 0 mükerrer zar, yeni meşru çağrı 1 işlem olmalı. |
| B · Konsey cezasının uygulanma anını belirle | Reddedilen girişimde ceza verilip verilmeyeceği ve insan üyenin savaşa dahil olma şekli açık bir oyun kuralı olur. | Konsey caydırıcılığı ve federasyon savunması etkilenir. Eski kayıt ve iki misafirli MP'de insan kararı, tek cephe, Etki ve katılım sonuçları sınanmalı. |

Savaş motoruna değişiklik yapılmadı. Resmî ilan sayısı, gönüllü savaş kararı ve otomatik müdahale ayrı ölçülmeli.
