# KÜLTÜR-V3-AĞAÇLAR — altı ağacın ilk işlevsel düğümleri

25 Aralık 2026 · Sonuç: **KISMEN**. 77 düğümün 35'i gerçek etkiyle açık. 42 düğüm ve 15 sentez kilitli; ekranda kilidin nedeni yazıyor. Açık düğümler teknik testlerden geçti. Bekleyen tasarım kararları, denge ve saha kabulü açık.

| Kaynak | Değer |
| --- | --- |
| Taban | PR #135, `codex/stars-kultur-v3-cekirdek` |
| Görev belgesi | `8082c515` |
| Tasarım | `codex/stars-kultur-medeniyet-v3-belge` @ `4c3bdc27` |
| Kodun ve kanıtın doğrulanan commit'i | `150906ac` |
| Kimlik | `96h10p58m2sb1` / `MP.8.9b57m2sb1` / Save8 v8 / MP5 yazıcı, MP4+MP5 okuyucu / protokol 1 |
| Dal | `codex/stars-kultur-v3-agaclar` |

Kimlik değişmedi; sb1 hiç yayınlanmadı. Manifest yalnız değişen çalışma zamanı dosyalarının özetini yeniledi. ZIP yok. `research/mp0`, `mp1` ve `mp6` de değişti: host ve misafirler aynı kaynaktan çalışmalı. Kültür yeni oyunda varsayılan **kapalı** ve deneysel.

## Karar özeti

| Bölüm | Karar | Dayanak |
| --- | --- | --- |
| Açık 35 düğüm | PASS (teknik) | Motor testi 26/0, MP testi 5/0, gerçek dokunma 12/0 |
| Bekleyen kararlara bağlı düğümler | Kilitli | 6. bölüm |
| Kültür kapalı dünya | PASS | #134 ile Save8 ve RNG her ay aynı |
| N = R = R2 | PASS | 100 ve 500 sistem, süren kültür işleriyle |
| Host + iki misafir, yerel | PASS | 100 ve 500 sistem 7/0 |
| Doğal puanla zincir | PASS | Üretim Finansmanı 41. ayda kullanılabilir |
| 500 sistem maliyeti | PASS | 5. bölüm |
| AI'nın kültür seçmesi, denge | Yapılmadı | Sonraki fazlar |
| Android, LAN/WAN, Render, özel gerçek kayıtlar | NOT RUN | Bu ortamda yok |

## 1. Açık düğümler ve gerçek etkileri

Her komut motorun tek kapısından (`cultureCommand`) geçer. Bedel bir kez düşer ve ekonomi defterine yazılır. Reddedilen komut dünyayı değiştirmez. Tesis veya gemi kaybolursa iş düşer ve oyuncuya bildirilir.

### Ekonomi (6 açık, 6 kilitli)

| Düğüm | Gerçek etki |
| --- | --- |
| E0 İktisadî Kurumlar | Liman, sözleşme ve yolda olan yüklerin listesi |
| E1 Tedarik Standartları | Sözleşmedeki liman düşerse sefer ikinci limandan yapılır |
| EF0 Sanayi Finansmanı | Sanayi Takas Merkezi; sözleşmenin sonraki partisi için aylık üretim ayrılır |
| EF1 Yük Kaydırma | Enerji krizinde bir koloninin laboratuvarları durur, sanayisi çalışır |
| EF2 Üretim Kalıbı | Modüler Döküm; mineral ve enerjiden alaşım veya tüketim malı |
| EF3 Enerji Rezervleri | Akümülatör; enerji harcama dışında tutulur ve geri açılır |

### Askerî (6 açık, 6 kilitli)

| Düğüm | Gerçek etki |
| --- | --- |
| A0 Harekât Okulu | Savaşların, ikmalin ve yoldaki takviyelerin tablosu |
| A1 Sefer Depoları | İkmal Deposu ve cepheye giden yedek kargo; varınca o sistem ikmal verir |
| AT0 Saldırı Doktrini | Öncü Grubu; kuşatmadaki 18 aylık bekleme sınırı kalkar |
| AT2 Cephe Komuta Köprüsü | En çok üç filo aynı güne buluşur |
| AK0, AK3 | Bölge Kontrol İstasyonu; boş filolar en çok üç sistemi savunur. İstasyon düşerse Yedek Komuta Gemisi emri 45 gün sürdürür |

### Bilim (7 açık, 10 kilitli)

| Düğüm | Gerçek etki |
| --- | --- |
| B0 Bilim Kurumları | Özel araştırmaların istediği bilgi ve ilerleme |
| B1 Deney Ağları | Deney İstasyonu; Bilim Gemisi 30 günde saha raporu hazırlar |
| BE0 Egzotik Fizik | Tekillik Laboratuvarı; 1.550 bilimlik alan ölçümü. Bilim gerçekten araştırmadan çekilir |
| BE1 Egzotik Madde Döngüsü | İleri Reaktör; 1 Aether veya Nulllit ile alan yükü |
| BE2 Saha Kırıcı | Deney Gemisi; düşman kolonilerinin aylık kalkan toparlanmasını 20 gün keser |
| BS0 Sentetik Zekâ | Montaj Tesisi; 90 günde bir birim nüfus. Bu nüfus yiyecek yerine enerji tüketir |
| BS2 Nanobot Bakım Zinciri | Onarım gemisi; ayda 100 gövde, gerçek malzemeyle |

BE1 ve BE2 yalnız özel materyallerin açık olduğu galakside alınır.

### İnşaat (10 açık, 2 kilitli)

| Düğüm | Gerçek etki |
| --- | --- |
| I0, I1, IY0, IY1 | Önceki fazdaki gibi. Habitat 340 mineral, 90 alaşım |
| IY2 Yörünge İkmali | Tedarik Düğümü; 40 birim acil stok ayrı tutulur |
| IY3 Yaşam Dairesi | Habitatın nüfus sınırı 7'den 10'a çıkar, bir yapı yuvası eklenir |
| IM0 Mega Endüstri | Zincir Proje Etüdü; sonraki üç tesis yalnız etüt edilen yere kurulur |
| IM1 Asteroit Haddehanesi | Hazırlanan parça sonraki projeyi veya gemiyi 12 alaşım ucuzlatır |
| IM2 Yıldız Kolektör Alanı | Ayda net 32 enerji; bir bölümü yerel kültür işlerine ayrılabilir |
| IM3 Yörünge Gemi Havuzu | Bir ağır gemi, tersane yuvasını doldurmadan üretilir |

### Diplomasi (1 açık, 11 kilitli) ve İstihbarat (5 açık, 7 kilitli)

| Düğüm | Gerçek etki |
| --- | --- |
| D0 Diplomatik Kurumlar | Her devletle hangi antlaşmanın kimin imzasını beklediği |
| S0 İstihbarat Dairesi | Canlı görüş, eski harita ve istihbarat bilgisinin yaşı |
| S1 İstihbarat Hücreleri | Eğitim Bürosu; boş bir ajan görünen yabancı sistemi inceler, tarihli kayıt kalır |
| SM0 Örtülü Müdahale | Ajanın bulunduğu devlette örtülü ağ |
| SM1 Fiziksel Sabotaj | Bilinen bir liman, tersane, sensör veya uzay tesisi 45 gün durur. Yakalanma, ilişki kaybı ve savaş riski mevcut sabotajla aynı |
| SM3 Karşı Karşılaşma | En eski çözülmemiş operasyonun faili bulunur; sahte kanıtlı kayıt işaretlenir, kanıtı yerleştirenin adı verilmez |

Kilitli düğümlerin tam listesi ve nedenleri: [`evidence/kultur-v3-agaclar/node/dugum-listesi.txt`](evidence/kultur-v3-agaclar/node/dugum-listesi.txt).

### Eski sistemlerle ilişki

Etik, gelenek ve civic sistemi değişmedi. Yeni düğümlerin hiçbiri genel yüzde bonusu vermez; hepsi tesis, gemi, iş veya bilgi açar. Bu yüzden eski bonuslarla çift etki oluşmaz.

### Olay ödülleri

Tasarımdaki yedi ödül sınıfından üçü açıldı: ilk tamamlanan araştırma, olgun kolonide biten bina ve ilk uzay yapısı. Her ödülün anahtarı bir kez verilir ve ayda en çok 8 puan ödenir. Keşif, ticaret, diplomasi ve askerî ödüller kapalı: tasarım bunların ne zaman "ilk" sayılacağını kesin yazmıyor.

## 2. Arayüz

Düğüm ayrıntısında puan, süre, etki, önkoşul ve kilit nedeni var. Benimsenen düğümde süren işler ve komutlar aynı yerde açılır. Yapılamayan komutun altında nedeni yazar.

Gerçek Chromium, dokunma, 800×360 ve 844×390: yeni paket **12/0**, çekirdek paketi **14/0**. 35 açık ve 57 kilitli kartın hepsi açıldı. İlk koşuda seçim düğmeleri 40 px idi; 44 px yapıldı.

## 3. Multiplayer (yerel)

Kararı host verir. Misafir yalnız komut gönderir ve sonucu host onayından sonra görür.

| Denetim | Sonuç |
| --- | --- |
| Komut kapısı: bozuk biçim, başkasının tesisi, aynı emrin tekrarı | 5/0 (Node) |
| Host + iki misafir, 100 sistem / 9 AI | 7/0 |
| Host + iki misafir, 500 sistem / 16 AI | 7/0 |
| Kayıttan yeni oda, süren işler | Birebir |

Bir oyuncunun kültür işleri başka oyuncuya gitmez. Tesisi durdurulan oyuncu bunu görür; fail yakalanmadıysa adı yazmaz.

Yeni misafir adımı (`KV6`) ilk koşuda FAIL verdi. Neden testti: aynı devlete üç ana yol verilmişti ve misafir bu geçersiz kaydı doğru biçimde reddetti. Test iki misafire ayrıldı, ürün kodu değişmedi.

Kültür açık bir oda bu sürümden eski bir host'ta açılamaz. Eski paketler bu sürümde açılır.

## 4. Kayıt ve doğal birikim

| Denetim | Kapsam | Sonuç |
| --- | --- | --- |
| Kültür kapalı ≡ #134 | 100 sistem iki tohum 24 ay, 500 sistem 6 ay; Save8 ve RNG | PASS |
| N = R = R2 | 100 sistem 180 gün (55 süren iş), 500 sistem 100 gün (82 süren iş) | PASS |
| Bozuk kültür kaydı | Reddedilir, açık dünya değişmez | PASS |

N = R = R2 kayıtları sentetiktir: yollar ve tesisler verildi, işler gerçek komutlarla açıldı.

Doğal birikimde puan, kaynak veya düğüm verilmedi. Yeni 100 sistemlik galakside E0 → E1 → EF0 → EF3 zinciri (255 puan) 41. ayda tamamlandı, Akümülatör kuruldu ve ilk rezerv 49. ayda ayrıldı. İkinci tohumda B0 → B1 → BS0 (190 puan) 35. ayda bitti ve Montaj Tesisi kuruldu; koloni nüfus sınırında olduğu için montaj başlamadı.

## 5. Performans ve regresyon

### 500 sistem maliyeti

Geç oyun kaydı (gün 7.200), Node, aynı süreç, dönüşümlü sıra, 12 ay ölçümü ve 36 ayna ölçümü. "Kültür açık" kaydında 82 iş sürüyor.

| Ölçüm | #134 | #134 tekrar (A/A) | Kültür kapalı | Kültür açık |
| --- | ---: | ---: | ---: | ---: |
| Ay hesabı ortanca (ms) | 9.945 | 9.857 | 9.968 | 10.018 |
| Ay hesabı p95 (ms) | 10.268 | 10.376 | 10.427 | 10.350 |
| İki misafir aynası ortanca (ms) | 28,4 | 28,4 | 28,1 | 28,6 |
| İki misafir aynası p95 (ms) | 40,9 | 38,9 | 33,9 | 38,6 |

Ay hesabı p95 farkı +%1,5; tasarımın sınırı +%5, aynı kodun kendisiyle farkı +%1,1. Kültür adımı ayda 23 ms sürüyor. Aynanın p95 değeri aynı kodda da oynuyor, bu yüzden oradan sonuç çıkarmadım; ortancalar eşit düzeyde. Kültür kapalıyken ay sonu kaydı #134 ile aynı. 500 sistemde ay dönümündeki eski donma sürüyor; bu fazdan gelmiyor ve çözülmedi.

### Tam Node koşusu

333 paket: 7.501 geçen, 105 kalan. Bir FAIL yeniydi: özel materyal testi yapı listesinin sonunda yalnız eski yapıları bekliyordu. Beklenti kültür yapılarını ayıracak şekilde güncellendi, materyal sırası denetimi aynı kaldı: 26/0. Kalan 104 FAIL PR #135'teki listeyle vaka vaka aynı; bunlar eski ve bu fazda ele alınmadı.

## 6. Kararınızı bekleyen düğümler

Bu düğümler kapalı kaldı, çünkü tasarım gereken kuralı veya sayıyı vermiyor ya da siz henüz onaylamadınız. Seçenekler tasarım belgesindendir (`12-ACIK-KARARLAR-VE-UYGULAMA-PLANI`); ek seçenekler "yeni" diye işaretli.

| Konu | Kapalı düğümler | Seçenekler |
| --- | --- | --- |
| Boyutsal hareket ve warp | BB0–BB3 | a) Tasarımdaki Warp Drive araştırması (1.400 bilim), menzil, enerji ve bekleme değerlerini onaylamak. b) Önce yalnız gözlem düğümünü açmak (yeni) |
| Uzak silahlar ve drone | AK1, AK2, BS1, BS3 | a) Hedef yalnız canlı sensörle görünürse atış. b) Atış sınırı ve nokta savunması prototipten sonra. Bu karar görüş kuralını da belirler |
| Kamusal diplomasi ve gizlilik | D1, DA0–DA3, DH0–DH3, SH0–SH3, SM2 | Üç bilgi düzeyi önerisi: açık sözleşme, yerel tehlike, teyitli bilgi. Üçüncü devlete hangisinin gideceği onay istiyor |
| Özel materyaller kapalıyken bedel | BE1, BE2 | a) Kapalı galakside kilitli kalsın (şimdiki durum). b) Tasarımdaki ek enerji, mineral ve alaşım bedeli; miktarı yazılı değil |
| Leviathan | Yalnız nihai BS4 | Gövde bedeli ve konuşlandırma sınırı; sonraki fazdan önce gerekir |
| Ticaret Temsilcisi | ET0–ET3 | Gemi bedeli yazılı, liman kirasının süresi ve faydası yazılı değil |
| Kuşatma Gemisi | AT1 | Gemi yazılı, Kuşatma Yükünün hasarı yazılı değil |
| Hızlı Köprübaşı | AT3 | Oyunda ele geçirilen sistem zaten ikmal veriyor. a) Düğümü kaldırmak (yeni). b) Depoya yeni bir etki tanımlamak |
| Egzotik Kalkan Hattı | BE3 | Yavaşlama veya düşman alanının oranı yazılı değil |

Sizin önceki onaylarınız uygulandı: puan geliri, bedeller, süreler ve geri alınamaz alım değişmedi.

## 7. Tasarımda olmayan ve benim seçtiğim değerler

Bunlar öneridir; dengeleme fazında değişebilir.

- Takas Merkezi, Modüler Döküm ve Akümülatörün inşa süreleri.
- Yedek kargonun 80 birimlik yükü ve filo bakımı kadar azalması.
- Yedek Komuta, Deney ve Nanobot gemilerinin gövde, kalkan ve hız değerleri.
- Alan yükünün 30 günlük hazırlığı.
- Sentetik nüfusun ayda 1,2 enerjisi.
- BE2'nin sensör kipi yapılmadı; yalnız kalkan kipi var.

Habitat ilk kurulduğunda kapasitesi 5'tir. Oyun sonraki ay hesabında bunu eskiden beri 7'ye çıkarıyor; bu davranışa dokunulmadı.

## 8. Kalanlar

- 13 nihai güç, 15 sentez ve yukarıdaki karar bekleyen 29 düğüm.
- AI kültür puanı biriktiriyor ama seçim yapmıyor. Kültür açık oyunda insan oyuncu avantajlıdır.
- NOT RUN: fiziksel Android, LAN/WAN, Render, uzun saha oturumu, özel oyuncu kayıtları (2240.08, 2263.02, 2229.06), kare süresi.

## 9. Dosyalar

- Motor: `economy.js` (`KÜLTÜR-V3-AĞAÇLAR` bloğu), `main.js`, `commerce.js`, `diplomacy.js`. Arayüz: `ui.js`, `index.html`. MP: `mp-core.js`, `guest-stars.js`, `mirror.js`.
- Testler: `tests/kultur_v3_agaclar_test.js` (`KV3_ONLY=<regex>`), `tests/kultur_v3_agaclar_mp_test.js`, `tests/browser-kultur-v3-agaclar-sp.cjs`, `MP8_SCEN=KV` (`MP8_KV500=1`).
- Araçlar: `research/kultur-v3-agaclar/` (`dogal`, `etkin-kayit`).
- Ham kanıt: [`evidence/kultur-v3-agaclar/`](evidence/kultur-v3-agaclar/).

Main merge, Render dağıtımı, yayın ve ücretli işlem yapılmadı.

Sıradaki faz: sentezler ve nihai güçler, ardından AI ve dengeleme. Multiplayer sohbet askıda.
