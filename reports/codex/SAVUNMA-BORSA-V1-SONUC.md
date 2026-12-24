# SAVUNMA-BORSA-V1 sonuç raporu

**Genel karar: KISMEN**

Kapanış görevinin üç ana işi (enerji kalkanı, Nötronyum, borsa) teknik kabulden geçti. Genel karar KISMEN, çünkü kapsamdaki 21 hedefin 11'i ya yalnız dar biçimde ele alındı ya da saha kanıtı bekliyor. Fiziksel cihaz, LAN/WAN ve Render sınaması yapılmadı: her maddede saha NOT RUN.

| Referans | Değer |
| --- | --- |
| Görev belgeleri | [`SAVUNMA-BORSA-V1.md`](https://github.com/sarsiss12-dot/Star/blob/5425565ed5a7af8515fd1fc55a26ad6771c1355f/SAVUNMA-BORSA-V1.md), [kapanış görevi](SAVUNMA-BORSA-V1-CLOSE-GOREV.md) |
| Taban #132 (kontrol, K0) | `a165367c2ce98a19d70c482e6df6c2ce3114cb4e` |
| Kapanış öncesi HEAD (A0) | `c3803b277fdf448e4b008674f0fd5675ff291069` |
| Nötronyum dengesi | `6c0da723` |
| Borsa | `cddf2643083a9686fd4cc28dfc1d0d1978629e96` |
| Çalışma zamanının son commit'i | `0abc74dbca3d74e3a9dc68d2d28ae58a0cb60509` (kalkan harita katmanı) |
| Kimlik | `96h10p58m2sb1` / `MP.8.9b57m2sb1` / Save8 v8 / MP5 yazıcı, MP4+MP5 okuyucu / protokol 1 |
| Dal ve PR | `codex/stars-savunma-borsa-v1`, [taslak PR #133](https://github.com/sarsiss12-dot/Star/pull/133) |

Kimlik sb1 olarak kaldı, çünkü bu aday hiç yayınlanmadı. Manifest yalnız dosya özetlerini yeniledi. ZIP yok.

## Karar özeti

| Bölüm | Karar | Dayanak |
| --- | --- | --- |
| Enerji kalkanı | PASS (teknik) | %30 azaltma, 1 hasar = 1 enerji, kısmi koruma, eksi enerji yok |
| Nötronyum | PASS (teknik) | 3.600 savunma (#132: 360); ölçülen her hücrede eşdeğer maliyetli filodan avantajlı |
| Borsa | PASS (teknik) | Dört kaydın dördünde aylık gerçek teslim arttı, ikisinde borsa doğal açıktı |
| Save8 / RNG | PASS | 100 ve 500 sistemde etkin savunma, muharebe ve sözleşmelerle N = R = R2 |
| Performans | PASS (Node) | Açık borsada #132'den hızlı; ayrıntı aşağıda |
| MP host + iki misafir | PASS (yerel) | Yerel relay, gerçek Chromium |
| Saha | NOT RUN | Android, LAN/WAN, Render |

## 1. Enerji kalkanı

Kalkan sistem başına açılıp kapanır ve yalnız sistem sahibinin gemileriyle Nötronyum platformlarını korur. Müttefik, federasyon ve üçüncü devlet gemileri korunmaz. Kalkan yapısının kendisi ve olağan 220'lik platform da korunmaz.

| Durum (100 hasar) | Geçen hasar | Harcanan enerji |
| --- | ---: | ---: |
| Kapalı | 100 | 0 |
| Açık, enerji yeterli | 70 | 30 |
| Açık, 20 enerji kalmış | 80 | 20 |
| Açık, enerji yok | 100 | 0 |

Hedefi aşan ateş için enerji harcanmaz. Kalkan yapısının gövdesi muharebe hesabına girer ama ikinci bir hasar azaltması yaratmaz. Sahip değişince kalkan kapanır.

Harita katmanında çalışan kalkan, yıldızın çevresinde mavi disk, kalın mavi halka ve ◈ işaretiyle görünür. İlk çizim yıldız parıltısı içinde kayboluyordu; ekran görüntüsünde fark edilip büyütüldü ve teste gerçek piksel denetimi eklendi (eski çizim bu denetimden kalıyor). Kalkan açık ama enerji bitmişse turuncu halka ve "!" çıkar. Yabancı sistemde kalkan durumu yalnız yeterli istihbaratla görünür.

AI kalkanı yalnız savaşta, başkentinde gözlenen tehdit varken ve ekonomisi yeterken kurar. Enerji açığında ya da tehdit bitince kapatır. Bu davranış hedefli testte doğrulandı. Sekiz 12 aylık kampanyada hiçbir AI kendiliğinden kalkan kurmadı, dolayısıyla **doğal AI kalkan yatırımı NOT PROVEN**.

## 2. Nötronyum platformu

#132'de sistem başına tek ve 360 güçlüydü. Bu PR'ın ilk adımı sınırsız ayrı platformu 1.200 güçle getirdi, kapanışta güç 3.600 oldu. Gövde (1.800), maliyet (300 mineral, 135 alaşım, 4 Nötronyum), inşaat süresi ve sınırsız kuyruk değişmedi.

Ölçüm eşdeğer mineral ve alaşım harcayan filoyla gerçek muharebe adımında yapıldı. Tablodaki değer, platformu yenmek için saldıranın harcaması gereken maliyetin platform maliyetine oranıdır. 1'in üstü platform lehinedir. Nötronyum'a uydurma bir kur biçilmedi; ayrı maliyet olarak bildirilir.

| Savunma gücü | Erken teknoloji | Tüm teknolojiler |
| ---: | ---: | ---: |
| 1.200 (ilk aday) | 0,49–0,87 | 0,34–0,57 |
| 2.400 | 1,11–1,76 | 0,65–1,24 |
| **3.600 (seçilen)** | 1,70–2,71 | 1,11–1,83 |
| 4.800 | 2,09–3,73 | 1,52–2,47 |

3.600, ölçülen her gemi türü ve teknoloji düzeyinde 1'in üstünde kalan en küçük değerdir. Kalkan açıkken karma filoya karşı oran 2,25–2,43 (erken) ve 1,55–1,64 (geç) olur. Büyük ve güçlü bir filo platformları yine yenebilir.

Sağ panel platformları tek satırda toplar: adet, toplam güç, hasar. Muharebede yıkım, fetihte hasarın korunması ve eski kayıttaki tek platformun yeni biçime taşınması testlerden geçti. Önizleme (1.200'lük) yapısından alınmış kayıtlarda hasar mutlak değeriyle kalır.

## 3. Borsa

### Neden az ve küçük ticaret vardı

Kapanış öncesi aday (A0) AI'ları ayda üç kez baktırıyordu ama doğal 500 sistem kaydında aylık teslim 66'dan 48'e düşmüştü. Nedenler ölçümle ayrıldı:

1. **Rota bütçesi.** Her turda AI'ya 5–6 birim kalıyordu. Bir aylık taslak bunu ilk karşı tarafın kapalı liman çiftlerinde bitiriyordu.
2. **Talep.** Aylık ihtiyaç küçük bir sabit rezerve bakıyor, büyük ekonomide bile en çok ~20 birim çıkıyordu.
3. **Kapasite.** Miktar hat hacmine inerken tek seferlik ilanın sabit karşılığı inmiyor, taslak bu yüzden düşüyordu.

### Yapılan dar düzeltme (`commerce.js`)

- Tur boyunca yaşayan ucuz bir erişim taraması, kesin kapalı liman çiftlerini rota aramasından önce eler. Gerçek kayıtlarda rota bulunan 135 çiftin hiçbiri elenmedi (100 sistemde 67, 500 sistemde 68).
- 30 günlük rota payı 16'dan 48'e çıktı ve üç tura eşit bölünür. İlan taslağı turun en çok yarısını harcar; kalan pay başkalarının ilanlarına tekliftir.
- Aylık talep, stoku iki aylık üretiminin altındaysa üretimin yarısına kadar büyür. Karşılık yine yalnız aylık ihracat payından çıkar.
- Aylık satış, aylık net fazlası olan ve sefer başına değeri yüksek maldan seçilir. Bir AI farklı mallarda iki aylık ilan tutabilir; ikilik AI ilan sınırı aynıdır.
- 40 birimin altında tek seferlik satış ilanı açılmaz. Kriz, küçük devlet ve özel materyal alımları küçük kalabilir.
- Yeniden deneme bekleme süresi 90 günden 30 güne indi.

Konsey yasası, ambargo, liman, görüş, 150 günlük varış sınırı, hat hacmi, oyuncu ilan hakları ve 64'lük defter **değişmedi**.

### 12 aylık karşılaştırma

Kayıtlar ölçümden önce seçildi. "Hedefli" satırlarda borsa yasası test için zorla açıldı; bunlar doğal sonuç değildir. Hacimler gerçekten varan birimdir.

| Kayıt | Kol | AI-ay başına ilan | Aylık / tek ilan | Aylık eşleşme | Aylık teslim | Aylık normal mal | Özel materyal |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Doğal 500, tohum 123, 240. ay | #132 | 0,29 | 27 / 33 | 11 | 48 | 250 | 40 |
| | A0 | 0,33 | 33 / 36 | 11 | 56 | 194 | 67 |
| | **son** | **0,37** | **76 / 0** | **22** | **102** | **1.328** | **161** |
| Doğal 500, tohum 123, 180. ay | #132 | 0,17 | 14 / 30 | 9 | 66 | 514 | 0 |
| | A0 | 0,19 | 16 / 33 | 6 | 48 | 357 | 0 |
| | **son** | **0,30** | **77 / 0** | **14** | **116** | **2.535** | 0 |
| Hedefli 100, tohum 404 | #132 | 0,22 | 13 / 16 | 7 | 28 | 52 | 28 |
| | A0 | 0,26 | 18 / 16 | 9 | 44 | 103 | 54 |
| | **son** | **0,42** | **46 / 8** | **18** | **98** | **1.012** | 48 |
| Hedefli 100, tohum 11 | #132 | 0,17 | 3 / 17 | 3 | 24 | 181 | 0 |
| | A0 | 0,26 | 8 / 22 | 8 | 68 | 648 | 0 |
| | **son** | **0,35** | **41 / 0** | **12** | **64** | **1.030** | 0 |

- Kriz ayı sayısı üç kolda da aynı kaldı (404'te 13, ötekilerde 0). Enerji stoku ±%1,5 içinde.
- Teslim başına miktar 2–8 birimden 10–22 birime çıktı. Sefer sınırı hâlâ limanların hat hacmidir (yaklaşık 40–120 birim / 30 gün).
- Borsanın doğal kapalı olduğu dört kayıtta (iki 100, iki 500 sistem, 12 ay) borsa hiç iş yapmaz: inceleme, rota sorgusu ve ilan 0; RNG ve enerji stoku #132 ile aynı.
- Sınır: tek seferlik eşleşme azaldı. Bu, aylık ilanlara verilen önceliğin beklenen sonucudur.
- Yeni AI kararı dünyayı değiştirdiği için açık borsada #132 ile kayıt özeti eşitliği beklenmez.

**Muhasebe PASS.** Hedefli 100 sistemde 6 ay (56 yükleme, 32 varış, 16 eşleşme) ve doğal 500 sistemde 4 ay (20 yükleme, 12 varış, 4 eşleşme) her yükleme ve varışta bütün devletlerin stokuyla birebir karşılaştırıldı. Stok tam konvoy kadar düştü, tam teslim kadar arttı; çift kapanan konvoy, eksi stok ve açıklanamayan fark 0. Testin ilk koşusu FAIL verdi: test, onay anında yüklenen ilk konvoyu hesaba katmıyordu. Ürün doğruydu; ilk log saklı.

Kayıp mal yalnız konvoy kayıplarından gelir. Hedefli 404 kaydında ticaret hacmiyle birlikte kayıp da 5'ten 49 birime çıktı.

## 4. Save8, RNG ve eski kayıtlar

| Sınama | Sonuç |
| --- | --- |
| Ay ortası sınır ve fetih matrisi, 100 ve 500 sistem (14 + 14 değişiklik) | PASS, bayt ve RNG eşit |
| Aynı matris düzeltmeden önce | FAIL, 11/12 vaka ayrışıyordu; kanıt saklı |
| İki özel gerçek kayıt, 30 ve 180 gün N/R/R2 | PASS (önceki oturumun kanıtı) |
| Zorpol 30 gün | PASS (önceki kanıt) |
| Etkin 100 sistem: 4 platform, açık kalkan, süren muharebe, 2 onarım, savunma görevi, 9 ilan, 2 sözleşme, 45 gün | PASS, N = R = R2, RNG eşit |
| Etkin 500 sistem: aynı kurulum, 21 ilan, 9 sözleşme, 45 gün | PASS, N = R = R2, RNG eşit |
| Muharebesiz etkin 100 sistem | PASS |
| `save8_genel_onarim0_test` | PASS 12/0 |
| Eski tek platformlu kayıt | PASS, tek platforma taşınır |

Özel gerçek kayıtlar bu oturumun makinesinde yoktu. Nötronyum gücü ve borsa değişikliğinden sonra **yeniden koşulmadılar: NOT RUN**. "5–10 dakika" içindeki Zorpol olay sırası da doğrulanmadı: NOT PROVEN.

## 5. Performans

Aynı süreçte, aynı kayıttan bir oyun ayı, dönüşümlü sıra. A/A aynı kodu kendisiyle karşılaştırır ve gürültüyü gösterir. Ölçüm Node üzerindedir; Chromium kare süresi ölçülmedi.

| Kayıt | #132 ortanca / p95 (ms) | Son ortanca / p95 (ms) | Ortanca farkı | p95 farkı | A/A ortanca / p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 500 sistem, borsa doğal açık (24 çift) | 6.107 / 6.851 | 5.161 / 5.876 | **−%15,5** | **−%14,2** | +%0,2 / +%4,0 |
| 500 sistem, borsa kapalı (24 çift) | 12.109 / 13.616 | 11.956 / 13.351 | −%1,3 | −%1,9 | +%3,4 / +%2,3 |
| 100 sistem, borsa kapalı (60 çift) | 998 / 1.251 | 1.017 / 1.260 | +%1,9 | +%0,7 | −%4,2 / +%3,7 |

%5 kapısı üç satırda da geçildi. Kapalı borsadaki farklar A/A gürültüsünden ayrılamıyor. Kapalı 100 kaydında #132 ile son sürüm arasındaki dünya farkı da incelendi: kapanış değişikliğinden gelen tek fark Nötronyum gücü ve onu gören AI bilgisidir.

Açık borsadaki kazanç, sonuçsuz rota aramalarının kesilmesinden gelir: AI ticaret fırsatı adımı 1.038 ms'den 87 ms'ye indi.

## 6. Multiplayer ve arayüz

Üretim relay süreci, TLS vekili ve oyuncu başına ayrı Chromium ile, yerel makinede:

| Senaryo | Sonuç |
| --- | --- |
| `SB`, 100 sistem / 9 AI, host + iki misafir | PASS 5/0 |
| `SB`, 500 sistem / 16 AI, host + iki misafir | PASS 5/0 |
| `BI`, borsa ilanı → karşı teklif → son onay → tek teslim, host + iki misafir | PASS 7/0 |

`SB` sahip misafirin panelinde 105 platformu tek satırda gösterir. Kalkan ve onarım gerçek dokunmayla host üzerinden uygulanır. Öteki misafirin komutları `not-owner` ile reddedilir; o misafir platform ve kalkan ayrıntısını görmez. İkinci onarım isteği ikinci kez ücret almaz.

Tek oyunculu gerçek Chromium: savunma paneli, kalkan, harita katmanı ve borsa stok paneli 10/0; mevcut borsa ilan akışı üç ekranda 18/0. Görüntüler [`browser-sp/`](evidence/savunma-borsa-v1/browser-sp/) içinde.

## 7. Test sonuçları

| Paket | Sonuç |
| --- | --- |
| `savunma-borsa-v1-cekirdek` | 7 PASS |
| `savunma-borsa-v1-gorev-onarim` | 4 PASS |
| `savunma-borsa-v1-ai` (yeni) | 3 PASS |
| `savunma-borsa-v1-borsa` (yeni) | 5 kural + 2 gerçek kayıt PASS |
| `savunma-borsa-v1-muhasebe` (yeni) | 2 gerçek kayıt PASS |
| `browser-savunma-borsa-v1-sp` (yeni, gerçek Chromium, 800×360 ve 844×390) | 10 / 0 |
| `browser-p59-borsa-sp` (üç ekran) | 18 / 0 |
| `browser-mp8` `SB` 100 / `SB` 500 / `BI` | 5 / 0, 5 / 0, 7 / 0 |
| `savas-teknik-kabul1-orbit` | PASS |
| `p60_borsa_dogal_test` | 20 / 0 |
| `p59_borsa_ilan_test` | 16 / 0 |
| `borsa_ilan_suresiz0_test` | 8 / 0 |
| `galaktik_borsa_v2_test` | 14 / 1; aynı FAIL #132'de de var ("yinelenen ilan uyarısı") |
| `habitat_kultur_hazirlik0_a2_test`, `savas_saha_butunluk0_test` | 4 / 1 ve 2 / 1; aynı FAIL'ler #132'de de var |

Bilerek güncellenen beklentiler:

- Nötronyum gücü ve yıkım hasarı yeni değere göre (çekirdek, onarım, yörünge testleri).
- `p60` F8: rota payı 6/5/5 yerine 16/16/16. `p60` C2 fikstürü, aylık satış öncelikli olduğu için aylık net fazlası olmayan devlete çevrildi; tek seferlik kural aynen sınanıyor.
- `p59` B9 ve `borsa_ilan_suresiz0` L4: bekleme süresi 90/210 gün yerine 30.
- `p59` B5: A0'da da kırılan bu vaka kapanış nedenlerini sınar. AI artık 31 gün içinde ilanı eşleştirebildiğinden, fikstürde AI turu durduruldu.

Tam `run-all` bu kapanışta koşulmadı (görev gereksiz tam tarama istemiyor): NOT RUN.

## 8. Kapsamdaki 21 hedef

| No | Konu | Teknik | Neden |
| ---: | --- | --- | --- |
| 20 | AI savunma yatırımı | KISMEN | Kural hedefli testte doğru; doğal kampanyada kalkan kuran AI görülmedi |
| 36 | Borsa rota ve varış görünümü | KISMEN | Kapasite sınırı ve ilan akışı üç ekranda ve MP'de geçti; gerçek uzak oyuncuda varış süresi NOT RUN |
| 40 | Yapay hacim sınırı | KISMEN | Yalnız borsa payı düzeltildi; ikili ticaretin 16'lık tavanı kapsam dışı |
| 41 | Büyük galaksi performansı | KISMEN | Node ölçümü var; Chromium kare süresi NOT RUN |
| 43 | Save8 sınır ve fetih eşdeğerliği | PASS | 100/500 matrisi ve etkin kayıtlar |
| 44 | MP uzun oturum | KISMEN | Yerel host + iki misafir; uzun oturum ve WAN NOT RUN |
| 55 | Toplu fetih | KISMEN | #132 kanıtı korundu, bu kapanışta yeniden koşulmadı |
| 57 | Takviye rotası | KISMEN | #132 kanıtı korundu, yeniden koşulmadı |
| 58 | Savaş yorgunluğu | KISMEN | #132 kanıtı korundu, yeniden koşulmadı |
| 59 | Zorpol muharebesi | KISMEN | 30 günlük tekrar PASS; 5–10 dakikalık sıra NOT PROVEN |
| 60 | Yörünge hasarı | PASS | Yörünge testi ve gerçek muharebe yıkımı |
| 61 | Yörünge enerji kalkanı | PASS | Bölüm 1 |
| 63 | AI borsa etkinliği | PASS | Bölüm 3, iki doğal kayıtta artış |
| 64 | Borsada stok ve gelir | PASS | Üretim, gider, kapanış farkı, planlı akış, ayrılmış miktar |
| 69 | Özel materyal net akışı | KISMEN | Panel ve teslim sayımı var; olağan oyunda tam üretim–tüketim uzlaşması saha kabulüne kaldı |
| 73 | Savaş görünürlüğü | KISMEN | Raporda emilen hasar var; saha görünümü NOT RUN |
| 76 | Nötronyum platformu | PASS | Bölüm 2 |
| 77 | Kompakt yapı paneli | PASS | Adet, güç ve hasar tek satırda |
| 78 | Savaş öncesi istihbarat | PASS | Güncel, eski ve bilinmeyen durum ayrımı; yabancı ayrıntısı gizli |
| 79 | Filo savunma görevi | PASS | Yetki, rota, elle duraklatma, kayıt |
| 80 | Onarım ve yeniden inşa | PASS | Tek bedel, muharebede bekleme, devirde kapanma |

**80 maddelik pano için öneri** (pano başka dalda, burada değiştirilmedi): 43, 60, 61, 63, 64, 76, 77, 78, 79 ve 80 teknik PASS, saha açık. 20, 36, 40, 41, 44, 55, 57–59, 69 ve 73 koşullu kalsın. 45 yalnız fiziksel saha maddesi olarak açık kalsın.

## 9. Çalıştırılmayanlar ve açık sorunlar

- NOT RUN: fiziksel Android, LAN/WAN, Render, Chromium kare süresi, özel gerçek kayıtlar (bu oturumda yok), tam `run-all`, H100 (#132'de de NOT RUN).
- FQ100'ün eski zaman aşımı kayıtları (#132) saklı ve açık.
- Uzak galaksilerde birçok AI'nın ulaşabildiği tanınmış liman yok. Bu devletler borsada ticaret yapamaz; liman, rota ve bilgi kuralı gevşetilmedi.
- Doğal AI kalkan yatırımı NOT PROVEN.

## 10. Kısa saha planı

1. Kayıt yedeği al. Bir sistemde Nötronyum platformu ve kalkan kur; sağ panelde adet ve gücü gör.
2. Kalkanı aç, haritada askerî istihbarat katmanını aç; mavi diski gör. Muharebede raporun "hasar emildi" satırını ve enerjinin düşüşünü karşılaştır.
3. Bir filoya savunma hedefi ver, düşman yaklaşınca hareketini izle; elle emir verince görevin durakladığını gör.
4. Borsa açık bir oyunda iki üç ay bekle. Aylık AI ilanlarını, tekliflere yanıt süresini ve gelen kargoyu izle.
5. Aynı oyunu bir misafirle tekrarla; misafirin yalnız kendi ayrıntısını gördüğünü doğrula. Kaydet, çık, yeniden aç.

## 11. Dosyalar

Çalışma zamanı: `main.js`, `map.js`, `commerce.js`, `ai.js`, `combat.js`, `construction.js`, `economy.js`, `economic-ledger.js`, `economy-ui.js`, `ui.js`, `sw.js`, `RELEASE-MANIFEST.json`. MP kaynakları: `mp-core.js`, `view.js`, `relay.js`, `guest-stars.js`, `mirror.js`. Kapanışta yalnız `main.js` (güç), `map.js` (kalkan katmanı), `commerce.js` (borsa) ve manifest değişti.

Araçlar: `research/savunma-borsa-v1/` (`denge.cjs`, `borsa-miktar-tani.cjs`, `aktif-kayit.cjs`, `kampanya-ozet.py`, `manifest-sha.py`). Ham kanıt: [`evidence/savunma-borsa-v1/`](evidence/savunma-borsa-v1/); borsa kampanyası `H-kampanya/`, N/R/R2 `I-nrr/`, denge `G-denge.jsonl`.

Main merge, Render dağıtımı, yayın ve ücretli işlem yapılmadı.

Sıradaki iş: kalan saha ve özel materyal kabulü, ardından Kültür ve Medeniyet V3. Multiplayer sohbet askıda.
