# P61-KONSEY-BORSA-ÖNCELİK.0 sonuç raporu

Görev HEAD’i `413c12d1e04371f9f26d94c80f22f4f25a7f40cf`. P60 taslak PR #91 HEAD’i `8efcd52d14960c2a22788056c6d0a45e716faa3c` ile fark yalnız görev belgesi. P58 #89, P59 #90, P60 #91 taslak zinciri doğrulandı. Geliştirme dalı `codex/stars-p61-konsey-borsa0`, çalışma zamanı `b470fd4e2402d519035e82f1240b5ef23f3399b6`. [Görev](../../P61-KONSEY-BORSA-ONCELIK0.md) · [Taslak PR #92](https://github.com/sarsiss12-dot/Star/pull/92)

## Kök neden

Değişiklik öncesi sabit P60 kopyasında altı test paketi **20/0, 16/0, 6/0, 3/0, 8/0, 6/0**. Son paket, sabit P59 köklü Save8 ve RNG karşılaştırması. Üç doğal P60 tekrarı 240 ayı tamamladı ve arşivdeki oyları yeniden üretti. 500/123’te borsa gün 4.590’da açıldı ve 341 gerçek teslimat gerçekleşti. 500/23 ve 100/123’te borsa açılmadı. Eski arşivle izlenen RNG ve siyasi sonuçlar eşleşti. Ham Save8 SHA eşleşmediği için arşiv özeti bayt eşdeğerliği olarak sayılmadı. [Başlangıç paketleri](evidence/p61-konsey-borsa-oncelik0/odak/) · [Doğal P60 tekrarları](evidence/p61-konsey-borsa-oncelik0/tani/ozet.json)

| Doğal P60 | Borsanın önünde görülen kural | Oy konusundan farklı silinen teklif |
|---|---|---:|
| 500/123 | Ay 114’te parya, bekleyen iki destekçili borsa ve daha ağır Maden Tekeli’nin önüne geçti. Ay 150 kampanyası borsaya ulaştı. | 5 |
| 500/23 | Ay 197’de tek destekçili borsanın önüne parya, ay 215’te Casus İnfazı geçti. | 5 |
| 100/123 | Ay 77’de daha yeni borsa teklifi yerine ilk yasa, ay 119’da tek destekçili borsa yerine parya geldi. | 3 |

`prepareCouncilVote`, konsey kampanyasına oylamaya alınan yasa yerine kuyruktaki ağırlık liderini bağlayabiliyordu. `startCouncilVote` 13 kez bu başka teklifi sildi. Ayrıca önceden EVET’e eklenen destekçi bir kez daha AI oylamasından geçip ikinci EVET veya HAYIR yazabiliyordu. Hedefli negatif kontroller bu davranışları P60 ve ilk aday üzerinde yakaladı. [Oturum izleri ve salt okunurluk](evidence/p61-konsey-borsa-oncelik0/tani/) · [Negatif kontroller](evidence/p61-konsey-borsa-oncelik0/odak/)

## Ürün kararı

- Geçerli bir kampanya sadece aynı yasa ve sponsorlu teklifi tüketiyor. Kayıttan açınca nesne kimliği yerine bu iki alan kullanılıyor.
- İlk yasa ve aktif birleşme önceliği korunuyor. Parya, bir önceki oturum parya olmadığında önce geliyor. İki geçerli destekçisiyle bir normal oturum aralığı bekleyen olağan yasa, ardışık parya veya daha yeni bir ağırlık lideri önünde sıraya girebiliyor. İlk oyda kazanma şartı değişmedi.
- Yaş teklifin kuyruğa girişinden ilerliyor. Destekli olağan teklif seyrek ayarda en çok iki oturum aralığı ve kampanya penceresi kadar korunuyor. Az destekli teklif 36 ayda düşüyor. Kuyruk altı, sponsor üyelik kontrolü ve tekil oy korunuyor.
- Borsa teklifinde P60 ekonomik ihtiyaç hesabı aynı. Limansız tüccar, yalnız doktrin puanıyla otomatik öneri üretmiyor. Önerilmiş bekleyen borsa için güncel destek aranıyor. Desteksiz rastgele seçim veya borsa bayrağını değiştiren yeni yol yok.
- Gündem seçiminde yeni RNG çağrısı yok. Önceden oy kaydı olan destekçiye ikinci oy yazılmıyor. Karar ve konuşma zarının çağrı sırası aynı. Mevcut normal ticaret, ekonomi ve MP çalışma zamanı dosyaları aynı.

## İlk doğrulamalar

Pilot Node **6/0**, yeni host ve iki misafirli Chromium Konsey senaryosu **3/0**. İki misafir farklı yönde gerçek oy kullandı, son host oyu yasayı açtı ve üç tarafta tek karar görüldü. İlk Chromium denemesinde başkent fikstürü yanlış sahiplik alanı arıyordu, bu ham koşu ayrı korundu. Yatay borsa **18/0**. Kaynak manifesti 19 dosyada doğrulandı. [Test günlükleri](evidence/p61-konsey-borsa-oncelik0/) · [Devir ve komutlar](P61-KONSEY-BORSA-ONCELIK0-DEVIR.md)
