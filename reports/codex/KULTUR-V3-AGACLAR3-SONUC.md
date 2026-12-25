# KÜLTÜR-V3-AĞAÇLAR-3 — kalan düğümlerin uygulanması

25 Aralık 2026 · Sonuç: **KISMEN**. Kalan 29 normal düğümün 26'sı gerçek oyun etkisiyle açıldı; üçü nedeni yazılı kilitli. Teknik kapılar geçti. Denge, doğal oyun süresi ve fiziksel saha açık.

| Kaynak | Değer |
| --- | --- |
| Taban | PR #137, `b3ebb7ee`; görev belgesi `907e2052` |
| Kodun ve kanıtın doğrulanan commit'i | `5b27c1c0` |
| Kimlik | `96h10p58m2sb1` / `MP.8.9b57m2sb1` / Save8 v8 / MP5 yazıcı, MP4+MP5 okuyucu / protokol 1 (değişmedi) |
| Dal | `codex/stars-kultur-v3-agaclar3` |

Kültür yeni oyunda varsayılan kapalı ve deneysel. Merge, ZIP, yayın, canlı servis ve ücretli işlem yok.

## 1. Düğüm matrisi

77 düğümün 61'i açık (35 eski + 26 yeni). Açık olmayanlar: 3 normal düğüm ve 13 nihai güç. 15 sentez de kapalı.

| Düğüm | Ne yapar | Durum |
| --- | --- | --- |
| D1 Elçilik Protokolü | Üç devletin saldırmazlık ya da ticaret anlaşmasını birlikte imzalaması | Açık |
| DA0 Arabuluculuk | Bilinen bir savaşın iki tarafına barış ya da statüko önerisi | Açık |
| DA1 Karşılıklı Güvence | 30'ar Etki teminat; savaş açanın teminatı ötekine geçer | Açık |
| DA2 Barış Konferansı | En çok dört devletin savaşlarını birlikte bitirme önerisi | Açık |
| DA3 Ticari Normalleşme | Karşılıklı transit ya da ambargoların kalkması | Açık |
| DH0 Siyasi Hegemonya | 60 gün açık kalan şartlı teklif | Açık |
| DH1 Yaptırım Koalisyonu | Ortak ambargo; her müttefik kendi kararını verir | Açık |
| DH2 Ültimatom ve Gündem | Anlaşma bozma, transiti geri alma ya da transit isteme | Açık |
| DH3 Karşı Teşvik | — | Kilitli: rakip devletler henüz kültür teklifi vermiyor, yanıtlanacak paket yok |
| ET0 Ticari Temsil | Yabancı limanda 360 günlük kira; bir sözleşme 12 sınırına sayılmaz | Açık |
| ET1 Yerleşik Ticaret Heyeti | Kiralanan limanda kalıcı ofis | Açık |
| ET2 Ticaret Fuarı | 60 gün boyunca karşılıklı konvoy | Açık |
| ET3 Ticaret Tahkimi | Kaybolan konvoy için teminattan ödeme | Açık |
| AT1 Kuşatma Gemisi | Gezegen kalkanına ya da yörünge savunmasına ek hasar | Açık |
| AT3 Hızlı Köprübaşı | Kuşatma sürerken cephede 90 gün ikmal deposu | Açık |
| AK1 Yıldız Topu | Bir sıçrama içindeki savunmaya uzak destek ateşi | Açık |
| AK2 Dağıtık Ateş Ağı | Röleyle iki sıçrama destek | Açık |
| BB0 Boyutsal Fizik | Warp Drive: hat dışından yakın sisteme sefer | Açık |
| BB1 Boyutsal Gözlem | Hedef ölçümü; 60 gün canlı görüş olmadan warp | Açık |
| BB2 Teleportation | — | Kilitli: görev belgesi erteledi |
| BB3 Warp Kalibrasyonu | Uzun menzil ya da düşük enerji profili | Açık |
| BE3 Egzotik Kalkan Hattı | Alan Yayıcısına karşı koloni koruması | Açık (özel materyaller açıkken) |
| BS1 Uzaktan Drone Doktrini | İki sıçramaya kadar altı yüklük drone harekâtı | Açık |
| BS3 Sentetik Muhafız | Korunan filoya gelen yükleri önler | Açık |
| SM2 Sahte Fail | Sahte bayrak izini yayma; iz çürürse ilişkiler geri gelir | Açık |
| SH0 Hayalet Ağ | Sızma Gemisi ve Sessiz Seyir | Açık |
| SH1 Gizli Gözetleme | 45 günlük Dinleme Rölesi; geçiş kaydı | Açık |
| SH2 Sensör Mücadelesi | Tarama Darbesi ve Sinyal Bastır | Açık |
| SH3 Düşük İmza Konvoy Koruması | — | Kilitli: konvoya saldıranlar işareti okumuyor, etkisi olmazdı |

Habitat: doğal büyüme artık gezegenin yaşanabilirliğinden bağımsız. Yeni habitatta 5, açık Halka Dairesiyle 10 sınırı aynı; eski habitatlar silinmedi.

İki ana yol sınırı ve kalıcı uzmanlaşma kilidi değişmedi; önceki turun testleri aynen geçiyor.

## 2. Bilmeniz gerekenler

- **Warp hız kazandırmaz.** Bir ortalama hat uzunluğu 12 gün sürer; normal gemiler aynı yolu daha çabuk gider. Kazancı hattı, dar boğazı ve ablukayı aşmaktır. Yıldız kapısından her zaman yavaştır.
- **Warp savunmayı atlatmaz.** Kapalı sınıra kalkış yok; yoldayken sınır kapanırsa filo geri döner ve enerjisi yanar. İnişten sonra 12 gün boyunca %25 fazla hasar alır.
- **Drone tek başına filo düşürmez.** Korumasız hedefe tam harekât 132 hasar verir; bu, bir kruvazörün beşte ikisini geçmez. Nokta savunması 88'e, dolu bir Sentetik Muhafız sıfıra indirir.
- **Gizli filo savaş filosu değildir.** Yalnız Sızma Gemisinden oluşan silahsız filo sessiz olabilir. Bu sayede tehdit, abluka ve yapay zekâ hesapları değişmedi.
- **Yapay zekâ kültür ağacı seçmiyor.** Gelen önerilere kendi çıkarına göre yanıt veriyor; kendisi öneri göndermiyor.

## 3. Bilgi gizliliği

| Bilgi | Kim görür |
| --- | --- |
| İmzalanmış ticaret, saldırmazlık ve transit | Tarafları tanıyan herkes |
| Yerel tehlike, düşman filosu | O an canlı görüşü olan |
| Ajan planı, teyitli iz, röle kaydı | Sahibi; iz ayrıca açıkça paylaşılan devlet |
| Sessiz filo | Sahibi ve kendi sistemi ya da filosu yeterince yakın olan |
| Warp seferinin iki ucu | Yalnız sahibi; ötekiler filoyu en yakın sistemde görür |

Sessiz filo tespiti tek işlevde (`cultureDetects`): harita, misafir aynası ve MP görünümü aynı kuralı okur. Algılanmayan filo misafire hiç gönderilmez. Kimliği tahmin edilen gizli filo ile hiç olmayan filo aynı ret yanıtını alır. Müttefikin paylaştığı görüş tek başına tespit saymaz.

## 4. Geçici değerler

Görev belgesinde olmayan ve benim seçtiğim sayılar. Hepsi dengelemede değişebilir.

| Konu | Değer | Neden |
| --- | --- | --- |
| Habitat büyüme çarpanı | Yaşanabilirlik 70 | Büyüme formülünün nötr noktası |
| AI önerileri yeniden değerlendirmesi | 10 günde bir | Zar kullanmaz, kayıt eşitliği bozulmaz |
| Barış harcı | Etkisi çok olan taraf öder | Fakir taraf barışı tıkamasın |
| DA1 AI kabulü | Etki ≥60, ilişki ≥−30, güç oranı ≥0,6 | Teminatı yatırınca iflas etmesin |
| DH2 AI boyun eğmesi | Eşik 0,5; kabul −18, ret −12 ilişki | Mevcut ültimatom ölçeği |
| SM2 | İlişki −8; derin soruşturma +15 puan | Tek başına savaş çıkarmayacak düzey |
| İz paylaşımı | Ücretsiz, en çok 4 alıcı | Sahibinin açık kararı |
| ET2 fuar konvoyu | 24 birim | Standart konvoyun altında |
| ET3 | Kayıp konvoy başına 10 Etki | 30 Etki teminatta üç kayıp |
| ET0 kira kabulü | İlişki ≥0; ofis ≥10 | Düşman limanda kira olmasın |
| Yeni gemi gövdeleri | Kuşatma, Temsilci, Drone, Muhafız, Sızma | Belgede bedel vardı, gövde ve hız yoktu |
| AT1 ek hasar | Donanmanın hedefe ulaşan ateşi kadar | Kendi başına değil, filoyla anlamlı |
| AK1/AK2 | Bir tur savunma ateşinin üçte biri (6 kruvazörle ölçülen 160,8) | Filonun yerine geçmesin |
| BE3 | Aktif günlerde tam engelleme | Yarım engel ölçülebilir değildi |
| Warp ön koşulu | Derin Uzay Sensörleri | "Standart fizik II" karşılığı |
| Warp dayanıklılık kaybı | ×1,25 alınan hasar | %20 az dayanıklılığın karşılığı |
| Warp ölçüm penceresi | 60 gün | İki yavaş sefer süresi |
| Drone yükü | 22 hasar, 6 yük | Motorun mevcut drone sürüsü değeri |
| Nokta savunması | 2 yük düşürür | Lazer teknolojisi ve savunma duruşu gerekir |
| Sistem başına dalga | En çok 2 | Art arda harekâtla imha edilmesin |
| Sızma Gemisi | Gövde 60, kalkan 20, hız 3 | Silahsız ve hafif |
| Sessiz filo eşiği | 2 sıçrama; darbe 3, bastırma 1 | Tasarım belgesindeki eşikler. Darbe sensör menzilini aşamaz |
| Röleyi devriyenin bulması | 10 gün | Tasarımda süre yoktu |

Ölçülen hat uzunluğu (D): 100 sistemde 416,8; 500 sistemde 368,8. Örnek warp: 7 tonluk filo, 1,5 D, 18 gün, 93 Enerji.

## 5. Kabul

| Kapı | Sonuç |
| --- | --- |
| Hedefli motor ve kaynak muhasebesi | PASS: yeni 29/0; önceki 11/0, 26/0, 16/0 |
| MP yetki ve gizlilik (Node) | PASS: yeni 5/0; önceki 5/0, 5/0, 7/0 |
| Kapalı dünya, PR #134 ile Save8 ve RNG eşitliği | PASS |
| N = R = R2 (kesintisiz = yükle = iki kez yükle) | PASS: 100 sistem 180 gün, 500 sistem 100 gün; 62 ve 96 süren iş, warp dahil |
| MP4 / MP5 kaydı, yeni oda | PASS |
| Yerel host + 2 misafir, gerçek tarayıcı | PASS: 100 sistem 9/0, 500 sistem 9/0 |
| Mobil Chromium 800×360 ve 844×390 | PASS: yeni 10/0; önceki 14/0, 12/0, 8/0 |
| Performans, kapalı dünya | PASS (aşağıda) |
| Tam Node | Yeni gerileme yok: 337 paket, 7.552 geçen, 104 eski FAIL. FAIL satırları PR #137 ile birebir aynı |
| Doğal oyunda baştan sona 26 düğüm | NOT RUN: puanlar testlerde fikstür |
| Fiziksel Android, uzak internet, LAN, Render | NOT RUN |
| Özel kullanıcı kayıtları | NOT RUN: dosyalar ortamda yok |

Yeni MP adımı misafirin gerçek düğmeleriyle koşuldu: B üçlü anlaşma önerdi, C ve host kendi kutusundan onayladı, üç çift birlikte imzalandı. Ajan planı doğru devlete gitti. C'nin warp seferi ve B'nin sessiz filosu ötekinin dünyasında iz bırakmadı.

### Performans (500 sistem, bir oyun ayı)

| Ölçüm | Fark (PR #134'e göre) |
| --- | --- |
| Kapalı dünya, dört kollu ilk koşu | p50 +%4,8 · **p95 +%7,8** (A/A +%0,5) |
| Kapalı dünya, aday ikinci kurulunca | p50 +%3,5 · p95 +%4,0 |
| Kapalı dünya, aday ilk kurulunca | p50 −%1,1 · p95 −%1,0 |

İlk koşu %5 sınırını aştı. Profil kapalı dünyada fazladan iş göstermedi. Kökler yer değiştirince fark ters döndü: sonra kurulan kol yaklaşık %2 yavaş ölçülüyor. İki sıranın ortalaması yaklaşık +%1–2, sınırın altında.

Açık kültürde stres kaydı (500 sistem, 17 devlet, 96 süren iş) gerçek bir hata gösterdi: tek maddeli imza dünyayı iki kez kopyalıyordu. Düzeltmeyle kültürün aylık payı 3,2 saniyeden 1,5 saniyeye indi. Bu yük aynı ayda 11 imza içeriyor; imzasız işlerin payı yaklaşık 0,3 saniye. Her tam antlaşma 500 sistemde yaklaşık 0,24 saniye sürüyor; bu, oyunun olağan antlaşma maliyeti.

## 6. Bu turda bulunan ve düzeltilen hatalar

| Hata | Etkisi |
| --- | --- |
| Misafirin ajan planı başka devleti hedefliyordu (önceki turdan) | Devlet numarası çevrilmiyordu; tarayıcıda da doğrulandı |
| İmzacı listesi bazı işlerde aynada bozuluyordu | Misafirde yanlış ad |
| Bölünen filo drone hazırlığını sıfırlayabiliyordu | Üst üste harekât açığı |
| Tek maddeli imzada çift kopya | Yukarıda |
| Filo düğmelerinde sistem adı iki kez yazıyordu | Görünüm |
| Üç satırlık düğüm adı kartta kırpılıyordu | Görünüm |

Önceki testlerde iki kilitli düğüm örneği artık açık olduğundan hâlâ kilitli düğümlerle değiştirildi (AK4, BB2). Beklentiler gevşetilmedi. İlk tam koşuda 17 test `map.js` değiştiği için düştü (kaynak kilidi). Üç harita satırı, projenin tam metin kuralıyla kilide kaydedildi; başka her değişiklik hâlâ yakalanıyor.

## 7. Kalanlar

1. **BB2**: özel materyal bedeli ve savunanın uyarı süresi kararı.
2. **DH3**: yapay zekânın kültür teklifi vermesi (kapsamlı AI fazı).
3. **SH3**: konvoy saldırganlarının sahte işareti okuyacağı bir av mantığı.
4. 13 nihai güç, 15 sentez, Leviathan ve kapsamlı AI sonraki faz.
5. Geçici değerler gerçek oyunda dengelenmeli.
6. Multiplayer sohbet askıda.

## 8. Dosyalar

- Motor: `economy.js` (`KÜLTÜR-V3-AĞAÇLAR-3` bloğu), `main.js`, `combat.js`, `commerce.js`, `diplomacy.js`, `map.js`, `ui.js`
- MP: `research/mp0/mp-core.js`, `research/mp6/mirror.js`, `research/mp6/client/guest-stars.js`
- Test: `tests/kultur_v3_agaclar3_test.js`, `tests/kultur_v3_agaclar3_mp_test.js`, `tests/browser-kultur-v3-agaclar3-sp.cjs`, `MP8_SCEN=KV` (KV8)
- Ölçüm: `research/kultur-v3-agaclar3/etkin-kayit.cjs`
- Ham kanıt: `reports/codex/evidence/kultur-v3-agaclar3/` (`node`, `mp`, `browser-sp`, `nr`, `cpu`)
