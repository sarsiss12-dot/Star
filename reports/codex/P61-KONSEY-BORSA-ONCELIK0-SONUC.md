# P61-KONSEY-BORSA-ÖNCELİK.0 sonuç raporu

Görev HEAD’i `413c12d1e04371f9f26d94c80f22f4f25a7f40cf`. P60 taslak PR #91 HEAD’i `8efcd52d14960c2a22788056c6d0a45e716faa3c` ile fark yalnız görev belgesi. P58 #89, P59 #90, P60 #91 taslak zinciri doğrulandı. Geliştirme dalı `codex/stars-p61-konsey-borsa0`, son çalışma zamanı `e5eae13ceead43a159d56059e5c2333045d6b0d8`. [Görev](../../P61-KONSEY-BORSA-ONCELIK0.md) · [Taslak PR #92](https://github.com/sarsiss12-dot/Star/pull/92)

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
- Gündem seçiminde yeni RNG çağrısı yok. Önceden oy kaydı olan destekçiye ikinci oy yazılmıyor. Karar ve konuşma zarının çağrı sırası aynı. Bu fazın çalışma zamanı değişikliği Konsey hazırlığı, gündem ve oylama işlevlerinde. [Oylama uygulaması](../../diplomacy.js#L5064) · [Gündem uygulaması](../../diplomacy.js#L7822)

## İlk doğrulamalar

Pilot Node **6/0**, yeni host ve iki misafirli Chromium Konsey senaryosu **3/0**. İki misafir farklı yönde gerçek oy kullandı, son host oyu yasayı açtı ve üç tarafta tek karar görüldü. İlk Chromium denemesinde başkent fikstürü yanlış sahiplik alanı arıyordu, bu ham koşu ayrı korundu. Yatay borsa **18/0**. Kaynak manifesti 19 dosyada doğrulandı. [Test günlükleri](evidence/p61-konsey-borsa-oncelik0/) · [Devir ve komutlar](P61-KONSEY-BORSA-ONCELIK0-DEVIR.md)

## Nihai çalışma zamanı ve doğal galaksiler

Son çalışma zamanı `e5eae13ceead43a159d56059e5c2333045d6b0d8`. İlk adayda P60'tan kalan ikinci bir kusur görüldü. Kampanya sırasında yasa geçersizleşirse motor başka bir yasayı hemen oylamaya alıyordu. Son kod eski kampanyayı kapatıyor ve yeni yasaya kendi üç aylık hazırlık dönemini veriyor. Eski kampanyada harcanmış Etki tekrar harcanmıyor ve ikna kayıtları yeni yasaya taşınmıyor. Bu dalı tetikleyen 100/11 ve 100/42 yeniden 240 ay çalıştırıldı. Diğer sekiz kolda kapanan bütün kampanyalar kendi kanununa ulaştı ve son düzeltmenin yürütme koşulu oluşmadı. İlk sekiz koşunun çalışma zamanı ve yeniden koşulan iki kolun kimliği ham dosyalarda ayrı ayrı kayıtlı. [Özet ve oy dizileri](evidence/p61-konsey-borsa-oncelik0/dogal/ozet.json) · [İlk adayın iki ham koşusu](evidence/p61-konsey-borsa-oncelik0/ilk/)

| Sistem / AI | Tohum | P60 / aday süre, ay | P60 / aday geçen–oylanan | P60 / aday borsa açılışı, ay | P60 / aday kargo teslimi | P60 / aday savaş başlangıcı |
|---|---:|---:|---:|---:|---:|---:|
| 100 / 9 | 11 | 240 / 240 | 9/10 → 10/10 | — / — | 0 → 0 | 12 → 5 |
| 100 / 9 | 23 | 240 / 240 | 3/3 → 3/3 | — / — | 0 → 0 | 6 → 7 |
| 100 / 9 | 42 | 240 / 240 | 3/3 → 3/3 | — / 161 | 0 → 284 | 0 → 0 |
| 100 / 9 | 123 | 240 / 240 | 3/4 → 2/4 | — / — | 0 → 0 | 4 → 2 |
| 100 / 9 | 404 | 175 / 240 | 1/2 → 1/2 | — / — | 0 → 0 | 2 → 4 |
| 500 / 16 | 11 | 240 / 240 | 8/9 → 8/9 | — / — | 0 → 0 | 18 → 17 |
| 500 / 16 | 23 | 240 / 240 | 6/8 → 8/8 | — / — | 0 → 0 | 10 → 5 |
| 500 / 16 | 42 | 240 / 240 | 2/3 → 3/3 | — / — | 0 → 0 | 12 → 12 |
| 500 / 16 | 123 | 240 / 240 | 9/9 → 9/9 | 153 / — | 341 → 0 | 16 → 6 |
| 500 / 16 | 404 | 171 / 170 | 6/6 → 6/6 | — / 165 | 0 → 2 | 5 → 10 |
| **Toplam** | | | **50/57 → 53/57** | **1/10 → 2/10** | **341 → 286** | **85 → 68** |

Doğal galaksilerin tamamında Konsey kuruldu. Borsa oylamayan dünyaların koşulları farklıydı. 500/42'de bazı AI’ların isteği eşiği aşsa bile oturum başlarında bekleyen borsa teklifi yoktu. 100/11'de tek destekçi iki ardışık parya oturumunu aşamadı. 500/11'de 97. ve 223. ayda iki destekçili teklif varken ilk parya hakkı işledi. 500/23'te 179. ayda 27 aylık ve iki destekçili teklif önünde aktif krizin Birleşme kararı vardı. 100/23'te 144. ayda parya, 186. ayda kriz önce geldi. 100/123'te borsa teklifinin iki desteği ilk yasa için ayrılan oturumdaydı. 100/404'te parya ve kriz sırasında tek destekçi vardı. 500/123'te diğer bekleyen olağan yasalar ve kriz önceliği ölçülebilir biçimde öne geçti.

Ortak süre her çiftte iki koldan kısa olanıyla sınırlı. 404'ün erken biten üç kolunda oyuncunun son kolonisi düştü. 100/404 adayının 175. aydan sonraki 11 ek savaş başlangıcı ortak süre toplamına girmez. “Geçen–oylanan” sütunu tamamlanan oyları gösterir. Yasa çeşitliliği 11 → 12, ret 7 → 4. P60'taki yedi reddin tümü parya, adayda üç parya ve bir serbest yasa reddedildi. Adayın hiçbir kaydında aynı devlet bir oylamada iki kez sayılmadı ve farklı bir gündem maddesi kampanya tarafından tüketilmedi. [Doğal ham kayıtlar ve ortak ay karşılaştırması](evidence/p61-konsey-borsa-oncelik0/dogal/)

- **100/42.** Ay 130'daki parya kampanyası bitişte geçersizleşti. Ay 133'te devlet 5'in destekli borsa kampanyası başladı ve ay 136'da oy açıldı. Karar 161. ayda 62,6 EVET / 34,9 HAYIR ile geçti. İlk aday aynı yasayı 158. ayda açmıştı. Sonuç sayacında yalnız düzeltilmiş koşu kullanıldı.
- **500/404.** Ay 111'de bekleyen Serbest yasa sırasını aldı, ay 129'da gerçek parya yaptırımı uygulanabildi. Ay 162'de ağırlık lideri Savaş Yasağı iken bekleyen olağan borsa teklifi kampanya aldı. Devlet 1'in teklifine sonuçta 129,6 EVET / 42,7 HAYIR geldi. İlk gerçek teslimatı takiben 170. ayda insan oyuncusunun son kolonisi düştü.
- **500/123.** P60 borsayı 153. ayda açtı. Adayda daha eski Savaş Yasağı, Serbest, bilim ve göç gündemleri ilerledi. Aktif kriz sırasında Birleşme yine öne geçti. Ay 240'ta borsa ağırlık lideriydi ve üç geçerli destekçisi vardı. Daha eski Araştırma kampanyaya girdi. P60'ın bu dünyadaki 341 teslimatlık açılışını aday ilk 240 ayda koruyamadı. Aynı aday kaydını müdahalesiz sürdürünce borsa 297. ayda açık bir Konsey kararıyla kuruldu. İlk teslimat gün 8.964,5'te, ay 300'e kadar toplam 8 gerçek teslimat var. Uzatma ayrı sayıldı. [240–300. ay Save8 devamı ve makbuzlar](evidence/p61-konsey-borsa-oncelik0/iz/aday-123-300.json)

| Doğal aday | İlk ilan, gün | İlk kabul, gün | İlk yükleme, gün | İlk varış, gün | AI–AI imza | Teslim / kayıp | Teslim edilen enerji / maden / yiyecek / alaşım / tüketim |
|---|---:|---:|---:|---:|---:|---:|---|
| 100/42 | 4.830 | 4.980 | 4.982 | 5.118 | 25 | 284 / 2 | 1.471 / 257 / 618 / 257 / 214 |
| 500/404 | 4.950 | 5.010 | 5.012 | 5.066 | 2 | 2 / 0 | 11 / 0 / 11 / 0 / 0 |

İlk yükleme, bitiş makbuzuna bağlanabilen ilk yüklemedir. Bu iki aday galaksisinde fiziksel kargo kayıtları ayrı kanıt olarak duruyor. Ulu/42'de toplam teslimat hacmine karşı iki kayıp var. Büyük galakside ilk teslimat gösterildi, oyuncu elenmesi sözleşmelerin daha sonraki gerçekleşme oranını gözlemlemeyi kesiyor. [Makbuz, kaynak ve oy verileri](evidence/p61-konsey-borsa-oncelik0/dogal/ozet.json)

Yalnız kampanya bağını onaran deney kolunda, 500/123 borsayı 171. ayda açtı ve 339 teslimat yaptı. 500/23 ile 100/123 kapalı kaldı. Bu kolun P60'a göre en net kazanımı yanlış teklif silmenin kapanmasıydı. Nihai adayın yaşı ilerleyen olağan tekliflere sıra vermesi ve tekil destekçi oyu hem gündemi hem sonraki savaş durumunu değiştirdi. Aynı tohumda eski pozitifin kaybı, daha geniş kuralın maliyetidir. Kontrollü kolun ayrı sonucu, 24. ayda yapay açılan borsada 120. aya dek 100/123'te 25 AI–AI imza ve 320 teslimat, 500/123'te 13 imza ve 156 teslimat. [Kampanya bağı deneyi](evidence/p61-konsey-borsa-oncelik0/deney/) · [Kontrollü kargolar](evidence/p61-konsey-borsa-oncelik0/kontrollu/)

## Enerji, savaş ve siyasi yan etkiler

| Örneklem sonu | Net enerji P60 → aday | Net alaşım P60 → aday | Filo gemisi | Koloni | Araştırılmış teknoloji | Krizli devlet |
|---|---:|---:|---:|---:|---:|---:|
| Ortak 240 ayı tamamlayan sekiz dünya | 138.417,46 → 154.309,54 | 12.108,75 → 12.335,77 | 7.847 → 7.795 | 1.118 → 1.168 | 2.566 → 2.546 | 0 → 1 |
| 500/11, ay 240 | 28.223,38 → 24.372,61 | 2.184,44 → 2.270,71 | 1.147 → 932 | 238 → 205 | 448 → 412 | 0 → 0 |
| 500/23, ay 240 | 31.128,98 → 38.633,26 | 1.978,00 → 1.887,55 | 1.526 → 1.539 | 234 → 252 | 455 → 473 | 0 → 1 |
| Açılan 100/42, ay 240 | 6.984,57 → 7.732,99 | 591,42 → 626,08 | 726 → 701 | 52 → 55 | 205 → 218 | 0 → 0 |
| Açılan 500/404, ortak arşiv noktası ay 120 | 3.133,21 → 5.225,50 | 751,35 → 738,93 | 740 → 738 | 75 → 74 | 183 → 185 | 0 → 0 |

Sekiz eş süreli dünyanın son ayında net enerjisi negatif AI sayısı 3 → 3 ve kıtlık sayacı 0 → 0. Tablo son ay ölçüsüdür. Ham aylık kesitler devlet bazında dosyalarda yer alıyor. 100/42'de net enerji ve alaşım artışı fiziksel teslimatla birlikte görülüyor. Siyasi, askerî ve ekonomik kararlar da ayrıştığı için gelir artışının ne kadarının ticaretten doğduğu bu karşılaştırmayla ayrıştırılamadı. Benzer biçimde 500/11'deki gemi ve koloni düşüşü ile 500/404'teki savaş artışı açık kalite riskidir. [Eşleştirilmiş ekonomi kesitleri](evidence/p61-konsey-borsa-oncelik0/dogal/ozet.json)

500/11'de 60. ayda iki kolda da 279 gemi ve 43 koloni var. Ay 100'de P60 devlet 12'ye Savaş Yasağı verdi, aday devlet 4'ü parya ilan etti. Adayda 4–6 ve 6–16 savaşları 109. ayda başladı. P60'ta aynı eşleşmeler 169. ayda savaşa girdi. Ay 120'de koloni sayısı 85/85 iken gemi 693 → 596, ay 180'de gemi 1.056 → 837 ve koloni 163 → 140. Bu sıra, erken savaşları izleyen bir gelişme farkı gösteriyor. Tek bir Konsey kararının zinciri oluşturduğunu yalıtan karşı deney yapılmadı. 500/404'te adayın ortak süredeki 10 savaş başlangıcının tamamı, borsanın 165. aydaki açılışından önceydi. İki teslimat, daha önce oluşmuş savaş farkını açıklayamaz. [Oylama ve savaş zaman dizileri](evidence/p61-konsey-borsa-oncelik0/dogal/ozet.json)

İlk teslimat çevresinde 100/42 adayında ay 165 → 171 net enerji 3.586,67 → 3.789,41, net alaşım 553,04 → 550,63. İlk 6 enerji biriminin alıcısı devlet 7, bu aylarda −18,27 → 60,36 net enerjiye çıktı. 500/404 adayında ay 168 → 169 net enerji 11.478,78 → 11.747,83, net alaşım 1.052,77 → 1.141,37. İlk makbuz devlet 7'den devlet 9'a 11 enerji birimini belgeliyor. Net üretim hareketi ile tek seferlik kargo miktarı ayrı sayıldı. [Doğal kampanya kesitleri ve makbuzlar](evidence/p61-konsey-borsa-oncelik0/dogal/)

500/123'te aynı 60. ay Save8'inden 180. aya beş ayrı P60 plasebo kolu çalıştırıldı. Her kolda yalnız tek RNG çekimi, ayrı bir ayda. Çekimsiz P60 ve aday ayrı referans olarak ölçüldü.

| Ölçü, 180. ay | P60 | Beş plasebo min–maks | Aday |
|---|---:|---:|---:|
| Devam sırasında yeni savaş | 10 | 3–8 | 6 |
| Aylık net enerji | 11.549,66 | 12.347,36–20.385,87 | 20.430,00 |
| Gemi | 983 | 965–1.127 | 1.004 |
| Koloni | 152 | 146–171 | 160 |
| Araştırılmış teknoloji | 311 | 313–352 | 335 |

180. ayda yedi kolda da kıtlık ve kriz yoktu. Borsa beş plasebonun ikisinde açıldı. Adayda savaş ve gelişme ölçüleri bu tek tohumun bandına yakın, enerji üst ucun yaklaşık %0,22 üzerinde. Bu aralık bir güven aralığı sayılmaz ve diğer tohumlardaki uçları açıklamaz. [Plasebo kolları ve çekim zamanları](evidence/p61-konsey-borsa-oncelik0/plasebo/)

## Save8, RNG ve tarayıcı

Konsey kurulmadan önce alınmış aynı 500/123 60. ay kaydı P60 ve adayda eşit Save8 SHA ile açıldı. Ay 60–67 boyunca bayt ve RNG eşitliği var. İlk SHA farkı ay 68'de Savaş Yasağı teklifinin tekrar desteklenince P60'da yaşı sıfırlanırken adayda 1 kalması. İlk RNG farkı ay 81'de Ticaret Standardı oylamasında ilişkisiz sponsorun artık taşınmamasından sonra oluşuyor. Her iki kolda da bu ilk yasa geçti. Ay 96'daki ilk yasa seçimi farkı P60'da Serbest, adayda Savaş Yasağı. Adayın aynı girdiden yinelenen izi ay 105'e kadar SHA ve RNG eşitliğiyle tekrarlandı. Hedefli testte adayın aktif kampanyası Save8 yüklemesinden sonra aynı karar ve harcamasız devam üretti. Tanı anlık görüntüsünün kendisi iki çalışma zamanında tam Save8 ve RNG'yi değiştirmedi. [Aylık tekrar izleri](evidence/p61-konsey-borsa-oncelik0/iz/) · [Gözlemci yan etki kontrolü](evidence/p61-konsey-borsa-oncelik0/tani/salt-okunur.json)

| Denetim | Sonuç |
|---|---|
| Hedefli P61 Node | **PASS 7 / FAIL 0**. İlk yasa, kriz, parya, iki oturum bekleyen olağan teklif, ret, geçersiz kampanya, insan oyu, Save8 ve kuyruk. |
| Yerel relay, gerçek Chromium, host ve iki misafir | **PASS 3 / FAIL 0** son kaynakta. İki misafir karşıt oy kullandı. Host son oyu verdikten sonra üç ayna aynı kanunu ve borsa durumunu gösterdi. |
| Mevcut Chromium MP kabulü | **PASS 86 / FAIL 0**. BI, TA, O, T, SG, U, Y, V, SE, Q, TB ve TR. Çalışma zamanı `b470fd4e`. |
| Yatay Chromium, 800×360 / 844×390 / 915×412 | **PASS 18 / FAIL 0**. Çalışma zamanı `b470fd4e`. |
| Chromium PWA | **PASS 27 / FAIL 0**. Çalışma zamanı `b470fd4e`. |
| Fiziksel Android, LAN, uzak internet ve canlı Render | **NOT RUN**. |

Save8 v8, MP paket 4 ve protokol 1. Eski p58'e dönüldüğünde bazı borsa sözleşmelerinin `waiting` durumunda kalabilmesi P60'tan devreden risktir. [Ham tarayıcı çıktıları](evidence/p61-konsey-borsa-oncelik0/tarayici/) · [Hedefli Node günlükleri](evidence/p61-konsey-borsa-oncelik0/odak/)

## CPU ve yoğun gündem

Aşağıdaki ilk seri aynı kayıt üzerinde Node tam ayı, her kolda 16 örnek, ABBA ve A/A. Süreler CPU milisaniyesi. Farklar p95 üzerinden hesaplandı.

| Donmuş kayıt | P60 ort. / p50 / p95 | Aday ort. / p50 / p95 | ABBA p95 | A/A p95 |
|---|---:|---:|---:|---:|
| 100/9, ay 120, kapalı | 278,17 / 261,20 / 365,91 | 283,29 / 280,46 / 343,09 | −%6,24 | +%2,57 |
| 500/16, ay 120, kapalı | 2.246,35 / 2.213,35 / 2.493,72 | 2.311,59 / 2.245,01 / 2.720,28 | +%9,09 | +%3,81 |
| 500/16, ay 180, doğal açık P60 kaydı | 2.575,03 / 2.518,18 / 3.127,41 | 2.758,27 / 2.730,16 / 3.285,73 | +%5,06 | −%9,50 |
| 500/16, ay 180, 64 ilan | 3.206,04 / 3.042,54 / 4.304,90 | 3.317,94 / 3.266,96 / 4.164,87 | −%3,25 | −%1,31 |

Her kol kendi içinde aynı sonucu tekrar üretti. Doğal açık ölçümde P60 ve aday Save8 SHA eşit. P60'ın P59'a göre +%6,24 ölçülen p95 farkı açık risk olarak duruyor. Ayrı yoğun gündem deneyinde 500/16 ve 6 teklifli kuyrukla altı oturum gözlendi. AI profil çağrısı 2.199 → 2.307, ölçülen Konsey duvar saati toplamı 1.229 → 943 ms, medyan 6,37 → 5,19 ms. Bu ölçü altı oturuma ait ve bütün motorun p95 ölçüsüyle aynı değildir. [Ham CPU, giriş kayıtları ve yoğun gündem](evidence/p61-konsey-borsa-oncelik0/perf/)

500 sistemde eşiğe takılan iki girdi son çalışma zamanıyla, ayrı ABBA/A/A dizisinde ve kol başına 24 örnekle tekrarlandı.

| Donmuş kayıt | P60 ort. / p50 / p95 | Aday ort. / p50 / p95 | ABBA p95 | A/A p95 |
|---|---:|---:|---:|---:|
| 500/16, ay 120, kapalı | 2.288,82 / 2.231,28 / 2.725,05 | 2.287,32 / 2.228,56 / 2.678,76 | −%1,70 | −%9,28 |
| 500/16, ay 180, doğal açık | 2.443,36 / 2.413,02 / 2.678,92 | 2.495,39 / 2.473,05 / 2.752,90 | +%2,76 | −%10,67 |

İlk ölçümlerdeki +%9,09 ve +%5,06 tekrarlanmadı. Son iki p95 farkı %5 içinde. Aynı motorun iki kolundaki fark yaklaşık %9–11 olduğu için kesin performans kabulü açık. A/A içinde Save8 ve RNG eşleşti. Doğal açık girdide ABBA iki kolda da eşleşti. Kapalı girdide bekleme yaşı Save8'i değiştirirken RNG eşit kaldı. [Son ABBA ve A/A ham dizisi](evidence/p61-konsey-borsa-oncelik0/perf/abba-tekrar.json)

Aynı 500/16 kapalı kayıt altı örnekli fonksiyon profiline de girdi. Tam ay CPU medyanı 2.120,63 → 2.037,93 ms. Bir `councilTick` çağrısının medyanı 0,881 → 0,984 ms, onun içindeki `agendaTick` 0,809 → 0,615 ms. Bu ayda kampanya seçimi ve oy açılışı tetiklenmedi. Profilli ve profilsiz çalıştırmalar kol içinde aynı Save8 ve RNG üretti. Normal ayın bu tek ölçümünde Konsey'den gelen anlamlı bir CPU sıçraması görülmedi. Bu kısa profil p95 kapısını kapatmıyor. [P60 profil örnekleri](evidence/p61-konsey-borsa-oncelik0/perf/konsey-ay120-p60.json) · [P61 profil örnekleri](evidence/p61-konsey-borsa-oncelik0/perf/konsey-ay120-son.json)

## Tam Node ve eski kayıt kabulü

| Koşu | Paket | PASS | FAIL | NOT RUN paket | Zaman aşımı |
|---|---:|---:|---:|---:|---:|
| Kanonik P60 arşivi | 268 | 6.967 | 49 | 13 | 0 |
| Son P61 ham taraması | 269 | 6.977 | 46 | 13 | 0 |

Son kaynakta tek işçi, Node 24.22.1, Linux, paket başına 180 saniye. Ham tarama 30 dakika 27 saniye sürdü. Adayın 12 başarısız paketindeki başarısız iddialar P60 arşiviyle aynı. Yeni P61 paketi 7/0. Farkın kalan üç PASS'ı `faz95d_identity_test.js` paketinden geliyor. Arşivde 20/3 olan aynı paket, bu ortamda sabit P60 kaynağıyla yeniden çalıştırıldığında da 23/0 verdi. Bu üç sonuç Konsey düzeltmesinin kazancı sayılmadı. [Ham tam koşu](evidence/p61-konsey-borsa-oncelik0/node/tam-kosu.log) · [Paket karşılaştırması ve NOT RUN listesi](evidence/p61-konsey-borsa-oncelik0/node/p60-fark.json) · [269 paket günlüğü](evidence/p61-konsey-borsa-oncelik0/node/paketler.tar.gz) · [P60 kimlik testi tekrarı](evidence/p61-konsey-borsa-oncelik0/odak/faz95d-p60-tekrar.log)

- Son kaynakta P60 borsa 20/0, P59 borsa 16/0, P59 MP 6/0, anlık aktarım kapısı 3/0, ticaret atomik işlemi 8/0. Yeni P61 paketi aynı protokolle sabit P60 motorunda 1/6 verdi. Negatif kontrol eski hataları yakaladı. [Tam tarama](evidence/p61-konsey-borsa-oncelik0/node/tam-kosu.log) · [Negatif kontrol](evidence/p61-konsey-borsa-oncelik0/odak/p61-negatif-son.log)
- 34 eski test paketi iki modda tekrarlandı. Adaptör açıkken 1.745 PASS / 35 FAIL. Kapalıyken sayısal özet veren 32 pakette 1.047 PASS / 186 FAIL. İki paket adaptörsüz modda FAIL ile çıktı ve sayısal özet üretmedi. Paket sonuçları ve raporlanan hata satırları P60 arşiviyle birebir. [İki modun sonuçları](evidence/p61-konsey-borsa-oncelik0/node/adaptorsuz.json)
- Tam taramada sabit kontrol kökü gerektiren 13 tarihsel paket NOT RUN. Bunlardan görevin zorunlu kıldığı P60 borsa eşdeğerliği, ayrı olarak sabit P59 ile **6 PASS / 0 FAIL**. Üç tohumda 48 aylık Save8/RNG eşliği, eski kaydın aynı baytlarla yeniden yazılması ve eski ilan ücretinin ikinci kez kesilmemesi doğrulandı. [Ayrı eşdeğerlik koşusu](evidence/p61-konsey-borsa-oncelik0/node/p60-esdeger.log)
- 500/404 adayının 150. ay Save8'inden son motorla yapılan uzatma da 165. ayda borsayı açtı. Gün 5.066'da devlet 7 ile 9 arasında 11 enerji ve 11 yiyecek teslim edildi. Oyun yine 170. ayda sona erdi. [Son kaynakta tekrarlanan açılış ve teslimat](evidence/p61-konsey-borsa-oncelik0/iz/aday-404-son.json)

## Kabul ve yayın kararı

| Kapı | Sonuç | Kanıt |
|---|---|---|
| A · Kök neden | **PASS** | P60 aynı girdilerde yeniden üretildi. Üç kampanyada 13 ilgisiz teklif tüketimi ve ertelenen kararların nedeni kaydedildi. |
| B · Siyasi doğruluk | **PASS** | İlk yasa, gerçek kriz, parya, bekleyen olağan yasa, tekil EVET/HAYIR, geçersizleşen kampanya, ret ve insan oyu denetlendi. |
| C · Doğal oyun | **KISMEN** | 240 ay içinde 2/10 doğal galaksiye karşı P60 1/10. İki ölçekte gerçek oy ve fiziksel teslimat var. Tercih edilen 3/10 eşiği aşılmadı ve önceki 500/123 açılışı 153. aydan 297. aya gecikti. |
| D · Regresyon | **PASS** | Hedefli Node, yerel gerçek Chromium ve sabit P59 eşdeğerliği geçti. Tam taramada yeni başarısız test veya zaman aşımı yok. Tarihsel arızalar ve NOT RUN kapsamı yukarıda. |
| E · Enerji, savaş, CPU | **KISMEN** | Örneklem genelinde daha az savaş, ancak 500/11 gelişimi ve 500/404 savaş sayısı uçta. Beş plasebo tek tohuma ait. 500 sistem tekrarı %5 içinde, A/A gürültüsü sınırı kesin doğrulamaya yetmedi. |

**NET KARAR · KISMEN.** Konsey adaleti işledi. Yanlış teklif tüketimi ve çift destekçi oyu kapandı. Olağan teklifler kriz ve parya yetkileri korunarak sıra alabildi. On dünyanın ikisinde borsa gerçek oyla kuruldu ve ikisinde de teslimat gerçekleşti. İlk 240 ayda toplam fiziksel borsa teslimatı 341 → 286 oldu. Bazı siyasi kararlar ve savaş zamanları değişti. Uç tohumlar nedeniyle eski dengenin tümü için kesin kabul verilemedi.

Geliştirme dalı `codex/stars-p61-konsey-borsa0`, taban `codex/stars-p61-konsey-borsa0-gorev`, son doğrulanmış çalışma zamanı `e5eae13ceead43a159d56059e5c2333045d6b0d8`. GitHub teslimi taslak PR #92. Oyun kimliği **96h10p58 / MP.8.9b57**. Çalışma zamanı manifesti 19 dosyada doğrulandı. Yayın ZIP'i, main birleştirmesi ve Render dağıtımı bu teslimin dışında kaldı. [Taslak PR #92](https://github.com/sarsiss12-dot/Star/pull/92) · [Manifest denetimi](evidence/p61-konsey-borsa-oncelik0/odak/manifest-son.log)

Sıradaki küçük P61 doğrulaması, kampanya bağı ve tekil oy düzeltmelerini sabit tutarak yalnız bekleme önceliğini ikinci bir kol olarak karşılaştırmak. Aynı Save8'lerle 500/11'de savaş ve filo sırası, 500/123'te borsa açılışı ve fiziksel teslimat, 500/404'te erken savaş sayısı ölçülebilir. CPU kapısı için A/A gürültüsü %5'in altında kalan yeni bir ölçüm ortamı gerekir.
