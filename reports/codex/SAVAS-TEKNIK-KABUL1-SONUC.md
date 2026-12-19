# SAVAŞ-TEKNİK-KABUL1 sonuç raporu

**Genel karar KISMEN.** Zorpol’daki yörünge kilidi #131 üzerinde yeniden üretildi ve adayda gerçek muharebe ateşi, kanonik fetih ve filo hareketiyle çözüldü. İki eski saha kaydının 30 ve 180 günlük devamı, MP4/MP5 paket kabulü ve hedefli Chromium multiplayer tekrarları geçti. Ay ortası fetih sonrası Save8 ayrışması #131’de de gözlendi. CPU ölçümleri koşu sırasına duyarlı kaldı. Bu aday otomatik yayın kabulü almadı.

| Referans | Sabit kaynak |
| --- | --- |
| Görev belgesi | `1e61f130466c613f7a6c0687791fc94745124f40` |
| Oyunun başlangıcı #131, KF1 | `6cc20005ba331136e88b7c97cf4b627a345ccf29` |
| CPU karşılaştırması #128, K0 | `3233f275998ca511d0eff033b14af6f84d938d9f` |
| Eski MP okuyucuları #129 A0 ve #130 V2 | `82402ee56b86088526780f628d0a1ce9fd41041d`, `5c72679b7192f991544ebefdd902feaa2c23b11d` |
| Aday çalışma zamanı | `af0ccde373b21aceb1f19afae82c94afab079e13`, `96h10p58m2tk1 / MP.8.9b57m2tk1` |
| Geliştirme dalı | `codex/stars-savas-teknik-kabul1` · [Taslak PR #132](https://github.com/sarsiss12-dot/Star/pull/132) |
| Kayıt ve ağ | Save8 v8, MP4/MP5 okuyucu, MP5 yazıcı, protokol 1 |

Üç orijinal dosya yerel salt okunur girdi olarak kullanıldı. Boyutlar ve SHA-256 değerleri görev belgesiyle birebir eşleşti. 2229.06 yalnız E-ZORPOL tekrarına girdi. Ham dosyalar, tam özel dünya dökümleri ve oyuncu ekran görüntüleri depoya alınmadı. [Görev belgesi](https://github.com/sarsiss12-dot/Star/blob/1e61f130466c613f7a6c0687791fc94745124f40/SAVAS-TEKNIK-KABUL1.md)

| Özel girdi | Bayt | SHA-256 |
| --- | ---: | --- |
| 2240.08 | 2.004.007 | `fe77358a4a2cbd8ff163ba14425244425de86fe2ba6d8b53d21cfcad170aa4f7` |
| 2263.02 | 2.163.079 | `7cc575cdac01d640356aceaa9af813698f17344fa54494acf789742969e043f4` |
| 2229.06 | 1.933.843 | `475b2308d6c81435de039ac4689e7f560b891a3f550c71efa459b7f661b835c6` |

## E-ZORPOL gerçek muharebe ve rota

| Aşama | #131 KF1 | Aday |
| --- | --- | --- |
| Başlangıç 7001,79479 | Sistem 84, sahip 3, koloni yok. Platform gücü 220. İki izlenen filo 63 ve 14 gemi, rota 13 ve 6 bacak, ikisi de hareketsiz. | Aynı Save8 girişi. |
| İlk gerçek oyun günü geçişi | Oyuncu tarafında 102 gemi, 92’si ateşe hazır. Savunucu gemi sayısı sıfır. Platform oyuncuya 13,95 gövde hasarı verdi. Sıradaki ortak harekât çifti 5–3 raporu devraldı. | Oyuncunun ilk turu 110 gerçek yapı gövdesini tüketti. Platform kanonik yapı listesinden çıktı, sistem sahibi 0 oldu. Oyuncu raporu sonuçlandı. |
| +1 gün | İki filo bekliyor. Sistem sahibi 3. | İki filonun bekleyen rotası normal hareket yoluyla başladı. |
| +5/+10/+30 gün | Her gün 0–3 ve 5–3 gerçek takası. Platform gücü 220, sahip 3, 47 filo muharebe bayraklı, oyuncu sistem panelinde kendi raporunu göremiyor. | Sahip 0, savaş alanı bayrakları temiz, iki filo rotasında. |
| Platformu çıkartan izole karşı deney | Muharebe bayrakları temizlendi ve rotalar başladı. Sahip 3 kaldı. | Aynı sonuç. Bu kol fetih kanıtı olarak kullanılmadı. |

KF1’de `applyDamage` boş gemi listesine gelen ateşi uygulamıyordu. `orbitDefenseAlive` ise yapı ayakta olduğu sürece katkıyı her tur yeniden veriyordu. Gerçek olayda iki büyük filo seçilen ilk muharebe çiftindeydi. Bu filoların kilidi bayat bayraktan kaynaklanmadı. Bağımsız üçüncü filonun seçilmeyen eşleşmede eski bayrakla beklemesi ayrıca kontrollü vakada üretildi.

Aday turda gemilerin karşılamadığı ateşi yörünge yapılarına uygular. Yapının gövde bütçesi mevcut muharebe gövde katkısı `güç × 0,5` üzerinden gelir. Savunma ayaktayken normal veya Nötroniyum platformu tam mevcut değerle karşılık verir. Bir yapı ancak aldığı hasar o bütçeyi tükettiğinde kalkar. Ateş payı mevcut koalisyon katsayısından gelir. Gemilere ve yapılara aynı hasar iki kez yazılmaz. Fetih ve yüzey işgali mevcut karar yollarını kullanır. Kontrol edilen kolonili örnekte platform gitti ve koloni sahibi yerinde kaldı. Koloni bulunmayan gerçek örnek normal `captureSystem` ile sonuçlandı. [Muharebe hasarı](https://github.com/sarsiss12-dot/Star/blob/af0ccde373b21aceb1f19afae82c94afab079e13/combat.js#L121) · [Yörünge dayanımı](https://github.com/sarsiss12-dot/Star/blob/af0ccde373b21aceb1f19afae82c94afab079e13/main.js#L5438)

Küçük kontrollü kuvvette üç tur sonunda 110 gövdeli normal platformun 76,90, 180 gövdeli Nötroniyum platformunun 146,90 gövdesi kaldı. Birikmiş hasar iki yüklemeden sonra korundu. Savunma aşınması gerçek savunma gücü tanımlı tesislerle sınırlı. Kontrol edilen tersane halkası, yanındaki platform yıkıldığında kanonik sahiplik devriyle yeni sahibine geçti. Normal ve Nötroniyum ilk tur savunma hasarı 14,31 ve 23,42 olarak yeniden ölçüldü. Eski testin tur **sonu** platform gücü varsayımı yeni davranıştan dolayı ilk koşuda başarısız oldu. Güncel test kurulu gücü tur **öncesinde**, darbe ve fiziksel yıkımı tur **sonrasında** ayrı doğruluyor. [KF1 tekrarları](evidence/savas-teknik-kabul1/E-zorpol-KF1.jsonl) · [Aday tekrarları](evidence/savas-teknik-kabul1/E-zorpol-aday.jsonl) · [Kontrollü muharebe ve yükleme](evidence/savas-teknik-kabul1/E-orbit-kontrollu.log) · [İlk başarısız assertion](evidence/savas-teknik-kabul1/E-F-ilk-assertion.log) · [Son hedefli koşu](evidence/savas-teknik-kabul1/E-F-hedefli.log)

### Görünürlük, gerçek zaman ve kayıt

Muharebe paneli son turda gemilere ve yapılara verilen hasarı ayrı gösterir. Kullanıcının çatışması başka koalisyon çiftinin raporuyla örtülmez. Çatışma kaydı henüz yokken mevcut filo kilidi için muharebe denetiminin beklendiği yazılır. İlgili misafir aynasında yalnız taraf olduğu muharebenin görünümü ve kendi görüşündeki yörünge sonucu taşınır. Tarafsız izleyiciye özel rapor gönderilmez. [Misafir ayna yetkisi](https://github.com/sarsiss12-dot/Star/blob/af0ccde373b21aceb1f19afae82c94afab079e13/research/mp6/mirror.js#L210) Kontrollü rota karşı deneyinde aynı yörünge zaferi iki kolda da muharebe kilidini kaldırdı. Açık hedefe filo hareket etti. Hedef üçüncü devletin kapalı sınırına geçtiğinde filo mevcut sistemde kaldı ve rota uyarısı üretildi. [Açık ve kapalı rota](evidence/savas-teknik-kabul1/E-orbit-son.log)

0,05 ve 0,25 adımlarında muharebe dizisi, rota sonucu ve son RNG eşitti. Bu iki farklı adım serisinin dünyanın tamamında bayt eşitliği beklenmedi. Her kol kendi aynı adımıyla karşılaştırıldı. 0,25 N/R/R2 kollarında 30 günlük son Save8 ve RNG birebir eşitti. Gerçek Zorpol’da dövüş ilk turda sonuçlandığı için 5. ve 15. gündeki yüklemeler bitmiş muharebeyi kapsar. Ayrıca ilk adımdan önce, muharebe bayrakları hâlâ aktifken bir ve iki yükleme yapıldı. İki kol da kesintisiz koşuyla aynı muharebe kaydını, bitiş Save8 SHA-256 değerini ve RNG’yi üretti. Birikmiş aktif yörünge hasarının korunması iki kontrollü platformda ayrıca geçti. [Gerçek aktif kayıt tekrarları](evidence/savas-teknik-kabul1/E-zorpol-aktif-yukleme.jsonl) · [Birikmiş hasar](evidence/savas-teknik-kabul1/E-orbit-son.log)

800×360 gerçek çift dokunmayla sistem paneli açıldı. #131’de hasar görünmedi ve iki filo durdu. Son adayın üç tekrarında panel önce hareketin muharebe denetiminde olduğunu gösterdi. Oyun döngüsü bir günü yaklaşık 1,26–1,29 saniyede ilerletti. Panelin olağan yenilemesiyle bekleme kalktı, 110 yapı hasarı göründü ve iki filo normal rotasında hareket etti. İlk son-aday koşusu panelin periyodik yenilemesinden önce DOM’u okudu ve görünürlük assertion’ı FAIL oldu. Son üç koşu ekranda gerçek metnin oluşmasını bekledi. Dokunmatik panel açılışı Save8 ve RNG’yi değiştirmedi. [KF1 Chromium](evidence/savas-teknik-kabul1/E-Zorpol-Chromium-KF1.log) · [Erken DOM örneği](evidence/savas-teknik-kabul1/E-Zorpol-Chromium-erken-dom.log) · [Tekrar 1](evidence/savas-teknik-kabul1/E-Zorpol-Chromium-son-1.log) · [Tekrar 2](evidence/savas-teknik-kabul1/E-Zorpol-Chromium-son-2.log) · [Tekrar 3](evidence/savas-teknik-kabul1/E-Zorpol-Chromium-son-3.log)

| E-ZORPOL alt kapısı | Sonuç |
| --- | --- |
| 2229.06 platform hasarı, sahiplik ve geçerli rota | PASS. Gerçek kayıt, iki motor adımı ve gerçek Chromium zamanı. |
| Oyuncu sistem paneli ve açılışın salt okunması | PASS. Son aday üç gerçek dokunma tekrarı. |
| Taraf misafir ve tarafsız misafir görünürlüğü | PASS. Yerel relay üzerinde kontrollü koalisyon vakası. Özel kayıt MP fikstürüne kopyalanmadı. |
| Aktif yörünge hasarı sırasında kayıt ve RNG | PASS. Gerçek Zorpol ilk turdan önce 1 ve 2 yüklemede eşit. Birikmiş hasar normal ve Nötroniyum kontrollü kollarında da eşit. |
| Canlı 5–10 dakika, önceki emir ve ekran dizisi | NOT PROVEN. Snapshot sonrası belirtiler ve motor nedeni ayrı doğrulandı. |

Bildirimde geçen 5–10 dakika, orijinal hız, duraklama ve önceki emir dizisi tek kayıttan çıkarılamaz. Kayıt gerçek mekanik kilidi ve görünmeyen raporu yeniden üretmeye yeterliydi. Fiziksel Android gözlemi açık.

## A · CPU performansı

Chromium iş parçacığı CPU sayaçları, 120 çeyrek günlük adım ve 6 ay için ayrı alındı. Kökler sabit, ön planda tek ölçüm, çekirdek 1 ve kol başına eşit ısınma kullanıldı. Her çalıştırmada A/A örnekleri ve ABBA/BAAB blokları vardır. Tablodaki yön ilgili tarayıcı kökünün A → B sırasıdır. `final` etiketi doğal kampanyadan önceki ara adayı, `son` etiketi `af0ccde3` çalışma zamanını gösterir. Ters koşulun yüzdesi aşağıdaki yorumda kontrol → aday olarak çevrilmiştir. p95, en yakın sıra kullanılarak her çalıştırmanın sekiz ölçümünden hesaplandı ve bu örnek sayısında maksimuma eşittir. Ayrı blokların yönleri ham özette yer alır. [Ortam](evidence/savas-teknik-kabul1/A-ortam.txt) · [Eşli sayısal özet](evidence/savas-teknik-kabul1/A-ozet.jsonl)

| Koşu yönü | Galaksi | Adım CPU medyan / p95 (ms) | Ay CPU medyan / p95 (ms) | Son Save8 / RNG |
| --- | --- | --- | --- | --- |
| [K0 → ara aday (2240 kaydı)](evidence/savas-teknik-kabul1/A-2240-final.jsonl) | 150/9 saha | 143.59 → 130.54 (-9.1%) / 181.77 → 174.25 | 1526.96 → 1445.09 (-5.4%) / 1746.36 → 1614.43 | farklı / eşit |
| [K0 → ara aday (2263 kaydı)](evidence/savas-teknik-kabul1/A-2263-final.jsonl) | 150/9 saha | 120.66 → 111.32 (-7.7%) / 172.43 → 167.25 | 1102.93 → 1172.27 (+6.3%) / 1229.31 → 1329.99 | farklı / eşit |
| [K0 → K0](evidence/savas-teknik-kabul1/A-K0-K0.jsonl) | 100/9 | 21.79 → 29.01 (+33.1%) / 32.50 → 68.30 | 89.63 → 93.43 (+4.2%) / 105.78 → 102.35 | eşit / eşit |
| [K0 → K0](evidence/savas-teknik-kabul1/A-K0-K0.jsonl) | 500/16 | 50.27 → 52.32 (+4.1%) / 63.66 → 72.46 | 235.90 → 239.60 (+1.6%) / 252.00 → 320.18 | eşit / eşit |
| [K0 → KF](evidence/savas-teknik-kabul1/A-K0-KF.jsonl) | 100/9 | 25.95 → 25.63 (-1.2%) / 35.22 → 27.75 | 98.26 → 116.14 (+18.2%) / 145.10 → 133.53 | eşit / eşit |
| [K0 → KF](evidence/savas-teknik-kabul1/A-K0-KF.jsonl) | 500/16 | 54.12 → 57.54 (+6.3%) / 60.17 → 79.20 | 238.52 → 277.61 (+16.4%) / 269.49 → 333.93 | eşit / eşit |
| [K0 → KF2](evidence/savas-teknik-kabul1/A-K0-KF2.jsonl) | 100/9 | 32.50 → 21.09 (-35.1%) / 34.22 → 29.90 | 110.18 → 100.56 (-8.7%) / 119.07 → 136.51 | eşit / eşit |
| [K0 → KF2](evidence/savas-teknik-kabul1/A-K0-KF2.jsonl) | 500/16 | 47.96 → 56.09 (+16.9%) / 75.40 → 69.38 | 256.90 → 267.72 (+4.2%) / 273.57 → 289.82 | eşit / eşit |
| [K0 → final](evidence/savas-teknik-kabul1/A-K0-final.jsonl) | 100/9 | 24.68 → 16.49 (-33.2%) / 37.53 → 27.55 | 118.95 → 103.14 (-13.3%) / 161.49 → 141.05 | eşit / eşit |
| [K0 → final](evidence/savas-teknik-kabul1/A-K0-final.jsonl) | 500/16 | 45.91 → 66.87 (+45.7%) / 72.97 → 81.30 | 223.86 → 249.04 (+11.3%) / 259.92 → 300.21 | eşit / eşit |
| [K0 → son](evidence/savas-teknik-kabul1/A-K0-son.jsonl) | 100/9 | 22.80 → 18.92 (-17.0%) / 35.05 → 42.90 | 86.87 → 101.15 (+16.4%) / 105.71 → 128.50 | eşit / eşit |
| [K0 → son](evidence/savas-teknik-kabul1/A-K0-son.jsonl) | 500/16 | 51.45 → 46.53 (-9.6%) / 65.55 → 55.57 | 278.71 → 244.45 (-12.3%) / 300.05 → 338.56 | eşit / eşit |
| [KF → K0 · ters sıra](evidence/savas-teknik-kabul1/A-KF-K0.jsonl) | 100/9 | 16.71 → 30.98 (+85.4%) / 20.43 → 37.06 | 84.76 → 107.50 (+26.8%) / 109.37 → 133.73 | eşit / eşit |
| [KF → K0 · ters sıra](evidence/savas-teknik-kabul1/A-KF-K0.jsonl) | 500/16 | 40.90 → 60.93 (+49.0%) / 49.78 → 102.03 | 225.14 → 261.60 (+16.2%) / 240.68 → 335.57 | eşit / eşit |
| [KF → KF](evidence/savas-teknik-kabul1/A-KF-KF.jsonl) | 100/9 | 16.42 → 20.68 (+25.9%) / 25.54 → 25.94 | 85.43 → 98.85 (+15.7%) / 104.87 → 122.14 | eşit / eşit |
| [KF → KF](evidence/savas-teknik-kabul1/A-KF-KF.jsonl) | 500/16 | 49.29 → 57.50 (+16.7%) / 58.87 → 72.95 | 240.78 → 263.44 (+9.4%) / 277.44 → 403.46 | eşit / eşit |
| [KF → final](evidence/savas-teknik-kabul1/A-KF-final.jsonl) | 100/9 | 15.51 → 23.88 (+54.0%) / 25.35 → 29.74 | 84.60 → 94.44 (+11.6%) / 109.04 → 136.26 | eşit / eşit |
| [KF → final](evidence/savas-teknik-kabul1/A-KF-final.jsonl) | 500/16 | 60.89 → 63.29 (+3.9%) / 63.93 → 71.94 | 319.25 → 341.70 (+7.0%) / 381.66 → 365.76 | eşit / eşit |
| [KF → son](evidence/savas-teknik-kabul1/A-KF-son.jsonl) | 100/9 | 16.25 → 20.82 (+28.1%) / 18.84 → 25.69 | 86.04 → 98.33 (+14.3%) / 118.29 → 108.99 | eşit / eşit |
| [KF → son](evidence/savas-teknik-kabul1/A-KF-son.jsonl) | 500/16 | 54.54 → 59.31 (+8.7%) / 65.42 → 78.54 | 256.64 → 264.08 (+2.9%) / 273.65 → 319.29 | eşit / eşit |
| [final → K0 · ters sıra](evidence/savas-teknik-kabul1/A-final-K0.jsonl) | 100/9 | 18.94 → 25.27 (+33.5%) / 24.62 → 30.29 | 84.55 → 99.66 (+17.9%) / 105.76 → 126.89 | eşit / eşit |
| [final → K0 · ters sıra](evidence/savas-teknik-kabul1/A-final-K0.jsonl) | 500/16 | 57.47 → 78.20 (+36.1%) / 65.49 → 169.61 | 262.91 → 342.36 (+30.2%) / 405.49 → 414.61 | eşit / eşit |
| [final → KF · ters sıra](evidence/savas-teknik-kabul1/A-final-KF.jsonl) | 100/9 | 24.31 → 27.94 (+14.9%) / 25.74 → 33.76 | 110.71 → 123.47 (+11.5%) / 149.22 → 138.03 | eşit / eşit |
| [final → KF · ters sıra](evidence/savas-teknik-kabul1/A-final-KF.jsonl) | 500/16 | 59.03 → 78.85 (+33.6%) / 70.20 → 88.01 | 270.18 → 301.56 (+11.6%) / 329.48 → 360.14 | eşit / eşit |
| [son → K0 · ters sıra](evidence/savas-teknik-kabul1/A-son-K0.jsonl) | 100/9 | 14.80 → 27.68 (+87.1%) / 23.63 → 36.28 | 77.92 → 101.85 (+30.7%) / 104.89 → 136.82 | eşit / eşit |
| [son → K0 · ters sıra](evidence/savas-teknik-kabul1/A-son-K0.jsonl) | 500/16 | 37.93 → 55.51 (+46.4%) / 46.96 → 65.56 | 204.89 → 242.98 (+18.6%) / 222.25 → 294.19 | eşit / eşit |
| [son → KF · ters sıra](evidence/savas-teknik-kabul1/A-son-KF.jsonl) | 100/9 | 19.22 → 20.21 (+5.1%) / 29.29 → 38.14 | 98.11 → 110.41 (+12.5%) / 112.14 → 137.14 | eşit / eşit |
| [son → KF · ters sıra](evidence/savas-teknik-kabul1/A-son-KF.jsonl) | 500/16 | 49.25 → 69.78 (+41.7%) / 60.73 → 95.72 | 282.96 → 313.12 (+10.7%) / 364.25 → 513.42 | eşit / eşit |

#128 → #131 karşılaştırmasında 500/16 aylık medyan farkı iki düz sırada +%16,4 ve +%4,2, ters sırada −%13,9. Aynı sürüm kontrollerinde 500/16 aylık p95 farkı K0’da +%27,1, KF1’de +%45,4 oldu. Son adayın K0’a göre 500/16 aylık medyan farkı iki sırada −%12,3 ve −%15,7, p95 farkı +%12,8 ve −%24,5. KF1’e göre 500/16 aylık medyan farkı +%2,9 ve −%9,6, p95 farkı +%16,7 ve −%29,1. 100/9’da K0’a göre aylık medyan +%16,4 ve −%23,5. Son adayın dört eşli koşusunda da sentetik iş yüklerinin Save8 ve RNG sonuçları eşit.

%5 kapısı açık kaldı. 500 sistem medyan kazanımı ölçüldü, ancak CPU kuyruğu ve 100 sistem aylık medyanı koşu sırasına göre farklı yönlerde hareket etti. A/A yayılımı tek yönlü p95 artışlarını güvenilir bir ürün gerilemesine bağlamaya yetmedi. Performans için ürün optimizasyonu yapılmadı. Gerçek kayıtların ara aday ölçümleri sentetik CPU eşdeğerliğinden ayrı tutuldu.

## B · Save8, RNG ve ay ortası sınırları

Eski p36 MP host kaydı dahil A1–A12 12/12. 2240.08 ve 2263.02 kayıtlarında 30 ve 180 gün boyunca N/R/R2 dört eşlenmiş vakanın tamamında bayt ve RNG eşitliği. Yeni yörünge hasarı v8 içinde isteğe bağlı sistem alanı `simulation.systems[].od` olarak saklanır. Anahtar kurulu yapı kataloğunda ve hasar sonlu, sıfırdan büyük, gövde bütçesinin altında olmalıdır. Eski kayıt bu alan olmadan açılır. Yeni bir düz Save8, #131 ile açılırsa #131 kısmi yörünge hasarını yeniden yazmaz. Adaydan #131’e MP5 paketi ise sürüm kimliğinden reddedilir. Eşleşmede olan tarafın raporunda iki isteğe bağlı `last` sayısal çifti vardır. Sistem sahipliği değişirse önceki sahibin yapısına ait kısmi hasar sıfırlanır. Koalisyonun o günkü çoklu gösterim verisi geçicidir. Eski malzemeli dünyalar korunur. [A1–A12 ve p36](evidence/savas-teknik-kabul1/B-final-A1-A12.log) · [30 gün](evidence/savas-teknik-kabul1/B-son-gercek-30.log) · [180 gün](evidence/savas-teknik-kabul1/B-final-gercek-180.log)

Garnizon giriş ve çıkışı, araştırma, koloni, karakol, fetih, savaş, ambargo ve ay geçişi ayrı motor işlemleriyle sınandı. Ay ortası kontrollü fetihte kesintisiz kol ile yeniden yüklenen kollar arasında iki sistemin hak iddiası ve erişimi ayrıştı. İlk Save8 değer farkı `emps[0].inc.min`, altı günlük iz sonundaki ilk fark `emps[0]._supAt`. RNG eşit kaldı ve takip eden ay adımından sonra sorgu eşitlendi. Bu mutasyonun anlık tam eşdeğerliği FAIL. Aynı ayrışma sabit #131’de de var. Koloni, karakol, savunma binası yapımı ve sensör araştırmasında türetilmiş erişim yarıçapı ayrıştı. Örneklenen merkezlerde hak ve giriş sonucu değişmedi. Savunma binası yıkımı bir merkezin hak ve erişimini ay geçişine kadar değiştirdi. Müzakereyle uygulanan askerî geçiş izni, savaş ve ambargo örneklerinde hak ve erişim eşit kaldı. Ay ortası ekonomiyi veya sınır formülünü yeniden tanımlayacak genel bir düzeltme uygulanmadı. İzin/vasal/federasyon değişimlerinin bütün bileşimi ayrıca ölçülmedi. Madde 43 açık. [#131 mutasyon matrisi](evidence/savas-teknik-kabul1/B-sinir-genis-son-KF1.jsonl) · [Aday mutasyon matrisi](evidence/savas-teknik-kabul1/B-sinir-genis-son-aday.jsonl)

## C · Multiplayer ve paket yönleri

MP çekirdeği 14/14. Gerçek eski yazıcı paketleri, V2 damgalı MP4, damgasız MP4 ve MP5 adayda açıldı. Eski damgasız davetin uygulanması yeni onaya kadar kapalı kaldı, ödeme ve yeni cephe oluşmadı. #128/#129/#130 MP5’i `version` nedeniyle reddetti. KF1 kendi MP5’ini adaya devretti. KF1 yeni aday paketini `build` nedeniyle güvenli şekilde reddetti. MP5 → MP5 kayıt devamında bekleyen davet damgası ve RNG korundu. Bunlar paket kabulü ölçümleridir. Farklı sürümlerin gerçek karma oturumu ayrı kapıdır. [Paket matrisi](evidence/savas-teknik-kabul1/C-paket.log) · [Çekirdek regresyonu](evidence/savas-teknik-kabul1/C-core.log)

| Senaryo | 100/9 | 500/16 |
| --- | --- | --- |
| FQ + HUD + log | [8/8](evidence/savas-teknik-kabul1/C-FQ-100-aday-tekrar.log) | [8/8](evidence/savas-teknik-kabul1/C-FQ-500.log) |
| WF + Save8 yeni oda + toplu fetih | [8/8](evidence/savas-teknik-kabul1/C-WF-100-son.log) | [8/8](evidence/savas-teknik-kabul1/C-WF-500.log) |
| Q koalisyon, karşı teklif ve tek ödeme | [8/8](evidence/savas-teknik-kabul1/C-Q-100.log) | [8/8](evidence/savas-teknik-kabul1/C-Q-500.log) |
| H yeniden bağlantı ve tersane | NOT RUN | [3/3](evidence/savas-teknik-kabul1/C-H.log) |

100/9 FQ’nun ilk çağrısı sürüm uyarısında durdu. İlk sabit aday tekrarında HUD sürükleme koşulu zaman aşımına uğradı ve ona bağlı üç kontrol başarısız oldu. O koşu 4/8 kaldı. Aynı çekirdek ve aynı test sırasıyla yapılan KF1 ve son aday tekrarları ayrı ayrı 8/8. İlk başarısız koşular da saklandı. [İlk sürüm uyarısı](evidence/savas-teknik-kabul1/C-FQ-100.log) · [İlk sabit aday](evidence/savas-teknik-kabul1/C-FQ-100-son.log) · [Sabit KF1 tekrar](evidence/savas-teknik-kabul1/C-FQ-100-KF1-son.log)

ZP’de yerel üretim relay’i ve bağımsız Chromium profilleriyle host ile taraf misafir farklı geçerli muharebe hasarlarını okudu, tarafsız misafire rapor gönderilmedi. 800×360 misafirde durum menüsünden gerçek dokunuşla muharebe paneli açıldı. Okuma host Save8 ve RNG’sini değiştirmedi. İlk harita dokunma fikstürü paneli açamadı. Durum menüsüyle tekrar geçti. KF1’in gerçek `main.js` dosyasını adayın katılım sayfasına sunan karışık önbellek deneyinde güncelleme uyarısı açıldı ve sürüm damgası boş kaldı. Bu negatif kontrolde bağlı betiklerin beklenen JavaScript hataları günlükte yer alıyor. [ZP son 4/4](evidence/savas-teknik-kabul1/C-ZP-son.log) · [İlk dokunma denemesi](evidence/savas-teknik-kabul1/C-ZP-ilk-dokunma.log)


## D, E, F ve G · Hedefli ve doğal kanıtlar

İki gerçek kayıt da etki alanında 19 sahipsiz sistem gösterdi. 2263.02’de gemi, bedel ve yapı tamamlanmasıyla karakol gerçekten kuruldu. Sahiplik −1 → 0, tek bedel 160 maden ve 27 alaşım. İki gerçek kayıt 21/26 tersane yuvası gösterdi ve birer korvet 32 alaşımla gerçekten teslim edildi. 301/500/1000 gemi üretim sınaması ve 500 fetih hedefi sınırı geçti. 501, aynı hedefin tekrarı, yabancı hedef ve taşma reddedildi. Eski saha reddinin tam sistemi ve emir dizisi bulunmadığı için tarihsel sebep açık. [Karakol ve fetih sınırı](evidence/savas-teknik-kabul1/D-karakol.log) · [Gerçek tersane](evidence/savas-teknik-kabul1/D-iki-saha.log) · [Üretim ve takviye](evidence/savas-teknik-kabul1/D-tersane.log)

Rota ve ETA 100 ve 500 sistemde ayrı ayrı 16/16. Takviye rotası 12/12. İzin yönü, engelli bacak, geçerli alternatif ve rota kesintisi hedefli kapsamdadır. Sabit #131 ile son adayın borsa fikstüründe iki misafire gönderdiği 62 yayın iki boyutta da bayt eşit. [100 rota ve ETA](evidence/savas-teknik-kabul1/D-rota-eta.log) · [500 rota ve ETA](evidence/savas-teknik-kabul1/D-rota-eta-500.log) · [Takviye](evidence/savas-teknik-kabul1/D-rotalar.log) · [100 yayın eşitliği](evidence/savas-teknik-kabul1/D-yayin-esit-ulu.log) · [500 yayın eşitliği](evidence/savas-teknik-kabul1/D-yayin-esit-s500.log)

| Node host yayın ölçümü | #131 → aday medyan, ms | #131 → aday p95, ms | Aynı kök A/A p95 farkı |
| --- | --- | --- | --- |
| [100/9 düz](evidence/savas-teknik-kabul1/D-yayin-ulu-KF-son.json) | 8,10 → 8,41 | 16,94 → 20,36 | +%24,6 |
| [100/9 ters](evidence/savas-teknik-kabul1/D-yayin-ulu-son-KF.json) | 8,34 → 8,25 | 23,57 → 21,83 | +%75,7 |
| [500/16 düz](evidence/savas-teknik-kabul1/D-yayin-s500-KF-son.json) | 20,40 → 21,13 | 35,91 → 38,26 | +%13,3 |
| [500/16 ters](evidence/savas-teknik-kabul1/D-yayin-s500-son-KF.json) | 21,57 → 21,61 | 41,79 → 55,94 | +%100,9 |

Dört ABBA/BAAB blokta kol başına 160 yayın, ayrıca 20 yayın ısınma. Mevcut `publish-abba.cjs` fikstürünün yardımcı dosya yolu yerel çalışmaya uyarlandı. Isınma ve ham örnek çıktısı ölçüm düzeneğine eklendi. 500 sistem p95 her iki sırada yükseldi. Aynı kökün kontrol farkı da büyüktü ve medyan farkı %4’ün altındaydı. Bu ölçüm yayın p95 maliyetini belirli bir ürün değişikliğine atfetmeye yetmedi. Eski #120 maliyet atfı ve Chromium simülasyon CPU ölçümü ayrı yüklerdir. [Ölçüm düzeneği](https://github.com/sarsiss12-dot/Star/blob/6cc20005ba331136e88b7c97cf4b627a345ccf29/reports/codex/evidence/fed-harita-ticaret-ux0/SON/perf/publish-abba.cjs)

Muharebe ve politika hedefli paket 18/18. Son 120 günlük dört saha vakasıyla birlikte aynı komut 22/22. Güçlü filoların ilk gün tek turu, üç tohumda 0,05/0,25 örnekleri ve 160 birimlik legal takviyenin 1,95 günde varışı korundu. 2240.08’de senyör engelleri korundu. 2263.02’de iki hedefle gerçek 120 gün ilerledi, iki cephe de açık kaldı. Tanımlanamayan eski bir dakikalık olay bu veriden çıkarılamaz. Hiperkalkan eşit seri kontrollü deneyde 13.500 → 25.000 toplam kalkana ve pulsarda eşit gerçek hasara ulaştı. 351 birim öteden gelen müttefik filosu iki kökte de 4,25 günde ulaştı, iki ana kuvvet ayaktaydı ve ortak cephede muharebe turuna katıldı. Müttefik takviyesinin farklı siyaset ve giriş engelleriyle geniş matrisi açık. [Son birleşik savaş koşusu](evidence/savas-teknik-kabul1/E-F-final.log) · [351 kontrol](evidence/savas-teknik-kabul1/E-351-KF1.log) · [351 aday](evidence/savas-teknik-kabul1/E-351-aday.log) · [İki gerçek kayıttan 120 gün](evidence/savas-teknik-kabul1/E-120.log)

Doğal 100/9 tohum 11, ay 180–192 pencere kontrolü adayda 12 ay boyunca aynı Save8 özeti ve RNG ile devam etti. İki kolda toplam 687 muharebe turu ve 47 koloni. Ara adayda ilk ayrışma gün 5401’de sistem 56’da meydana geldi. Koloni, yörünge yapısı ve savunucu filosu yokken teknolojiden gelen 80 sistem savunması eski motor tarafından geçerli sayılıyordu. Ara aday savunmayı sonlandırdı, kriz filosunun rotası açıldı ve ilk RNG farkı gün 5402’de çıktı. Altı ay içinde oyuncunun son kolonisi düştü. Son aday eski teknoloji savunmasını kullanıyor. Aynı başlangıçtaki günlük izde ilk 30 günde fark yok ve 12 aylık kampanya kontrolle eşit. [100/9 kontrolü](evidence/savas-teknik-kabul1/N-KF1-k100b-11-ay180.json) · [Olumsuz ara aday](evidence/savas-teknik-kabul1/N-aday-k100b-11-ay180.json) · [İlk ayrışma izi](evidence/savas-teknik-kabul1/N-ilk-fark-100-ara-aday.log) · [Son aday](evidence/savas-teknik-kabul1/N-son-k100b-11-ay180.json)

500/16 tohum 123 ay 240–252 kontrolü ve ara adayda 12 ay boyunca aylık Save8 özeti ile RNG eşit, 107 muharebe ve 268 koloni. Açıkça yörüngeden gelen savunma katkısı için ayrı altı aylık gözlem iki boyutta da sıfır yörünge turu gösterdi. Sayaçtaki 68 ve 5 pozitif sistem savunması turu, tek başına yörünge yapısı kanıtı sayılmadı. 500/16 gözlem sonunda AI filolarında 26 Hiperkalkan gemisi vardı. Bu gemilerin muharebeye katıldığı bir tur yoktu. İki pencerede savaş desteği değerlendirmesi 54 ve 108, doğal istek ve `balkanize` yoluyla yeni devlet sıfır. Bunlar bu pencerelerin gözlemleridir. [500/16 kontrolü](evidence/savas-teknik-kabul1/N-KF1-k500-123-ay240.json) · [500/16 ara aday](evidence/savas-teknik-kabul1/N-aday-k500-123-ay240.json) · [100/9 ayrıştırılmış gözlem](evidence/savas-teknik-kabul1/N-ayirici-k100b-11-ay180.log) · [500/16 ayrıştırılmış gözlem](evidence/savas-teknik-kabul1/N-ayirici-k500-123-ay240.log)

Son adayın 500/16 ay 240–246 penceresindeki altı aylık Save8 özeti ve RNG, #131’in aynı altı ayıyla eşit. Son durumda 257 koloni, 1.645 gemi ve iki süren savaş vardı. [500/16 son aday](evidence/savas-teknik-kabul1/N-son-k500-123-ay240.json)

İnşaat matrisinde katalogdaki 8 devlet sınıfı ve 19 gezegen türü, toplam 152 çift. Mevcut İnşaat kültürü kapısında yeni habitat reddedildi. Kilitli satırı gösterme tercihi, 340 mineral / 90 alaşım, gerçek ücretli yapı üretimi, kaynak ve slot engeli, yabancı oyuncu reddi ve mevcut yapının yıkım düğmesi gözlendi. Masaüstü ve mobil Chromium’da 5 yatay görünüm, ayrıca bir portre uyarısı geçti. İki gerçek kayıt olay görünürlüğü ve gerçek dokunmada ayrı ayrı 17/17. #131 ve adayda tarihsel kompakt inşaat 5/10, habitat A2 4/1. A2 eski +300 bekliyor, güncel motor +360. Eski olay kutusu paketi 125/26, eski filo güvence paketi adayda ve KF1’de 4/2. Hedefli yeni filo seçimi 9/9, olay güvence 4/4 ve savaş güvence 10/10. Bu tarihsel beklentiler değiştirilmedi. [İnşaat matrisi](evidence/savas-teknik-kabul1/G-insaat-matrisi.jsonl) · [Beş yatay ekran ve portre](evidence/savas-teknik-kabul1/G-HUD-Chromium.log) · [2240.08 olayları](evidence/savas-teknik-kabul1/G-Event-2240.log) · [2263.02 olayları](evidence/savas-teknik-kabul1/G-Event-2263.log) · [Tarihsel kompakt inşaat](evidence/savas-teknik-kabul1/G-faz96h31_compact_construction_test.log) · [Tarihsel habitat](evidence/savas-teknik-kabul1/G-habitat_kultur_hazirlik0_a2_test.log) · [Eski olay kutusu](evidence/savas-teknik-kabul1/G-final-faz85e_event_inbox_continuity_test.js.log) · [Eski filo kontrolü](evidence/savas-teknik-kabul1/G-KF1-saha_guvence1_fleet_test.js.log) · [Filo seçimi](evidence/savas-teknik-kabul1/G-final-filo_hizli_secim0_test.js.log)

## 16 maddelik kabul panosu

| Madde | Teknik durum | Gerekçe |
| --- | --- | --- |
| 41 CPU | KISMEN | 500/16 medyan ve p95 sıra etkisinden ayrışmadı. %5 kapısı açık. |
| 43 Save8 | KISMEN | Dört gerçek tekrar eşit. Ay ortası fetih ve bazı türetilmiş sınır değerleri açık. |
| 44 MP5 | KISMEN | Paket matrisi ve yerel FQ/WF/Q/H geçti. KF1 eski önbellek reddi kanıtlı. #129/#130 karma canlı istemci matrisi açık. |
| 73 Sahiplik | KISMEN | Gerçek karakol başarılı. Eski ret örneğinin tam komut dizisi bulunmuyor. |
| 57 Rota | KISMEN | Takviye, izin, alternatif ve Zorpol hareketi doğrulandı. Tüm diplomatik yüzeyler aynı koşuda kapsanmadı. |
| 58 Rota gerekçesi | KISMEN | Meşru rota bekleme ve açılma kanıtları var. Eski 2263 ret zinciri doğrulanamadı. |
| 36 Borsa ETA | KISMEN | İki boyutta 16/16 ve 62/62 bayt eşit yayın. 500 yayın p95 arttı, A/A ayrımı yetersiz. |
| 59 Muharebe | KISMEN | Zorpol mekanik kilidi giderildi. Daha geniş çok taraflı ve doğal savaş matrisi sınırlı. |
| 60 Takviye | KISMEN | 160 birim kendi takviyesi ve 351 birim müttefik takviyesi gerçek adımlarla kanıtlandı. Geniş mesafe ve engel matrisi açık. |
| 61 Nötroniyum | KISMEN | 360/220 savunma, gerçek ateş, birikimli hasar ve Save8 çalışıyor. Doğal Nötroniyum kuşatması doğrulanmadı. |
| 68 Hiperkalkan | KISMEN | Kontrollü kalkan ve pulsar sonucu geçti. AI tedarik ve satın alma sıklığı kanıtlanmadı. |
| 20 Doğal savunma | KISMEN | Gerçek insan kaydında fiziksel platform savaşı ve fetih var. Doğal AI sonucu ayrı kanıtta. |
| 65 Savaş desteği siyaseti | KISMEN | Hedefli ret, karşı teklif, kabul ve bedel davranışı var. Doğal AI isteğinin çeşitliliği açık. |
| 66 Ayrılıkçılık | KISMEN | Hedefli yetki ve ilan kapıları korunuyor. Doğal isyan, savaş ve birleşme zinciri tamamlanmadı. |
| 55 İnşaat filtreleri | KISMEN | Motor ve UI sınıfları örneklendi. Bütün inşaat kombinasyonları yerel host ve misafirde koşulmadı. |
| 56 Habitat | KISMEN | Kültür kilidi, eski habitat koruması ve mevcut fiyat sözleşmesi kapsamında. Fiziksel cihaz ve tüm MP varyantları açık. |

Pano önerisi 54 teknik PASS, 17 koşullu ve 4 açık kalmasıdır. Bu fazın kontrollü düzeltmesi, açık genel kabul satırını tek başına kapatmaz. Karşılaştırılan tarihsel test sonuçları ve bu turdaki ilk başarısız denemeler korunmuştur.

## Tekrar üretim ve teslim sınırı

`tests/savas-teknik-kabul1-zorpol.cjs` ye yalnız yerel 2229.06 dosya yolu verilir. `tests/browser-savas-teknik-kabul1.cjs` aynı dosyayı 800×360 Chromium’da kullanır. KF1 için `STARS_ROOT` sabit checkout ve tarayıcıda `ZORPOL_CONTROL=1` kullanılır. `node tests/savas-teknik-kabul1-orbit.cjs` kontrollü platform, koalisyon ve Save8 vakalarını çalıştırır. `node tests/savas-teknik-kabul1-sinir.cjs` ay ortası mutasyonları için iki kökte aynı komutla çalışır.

`STARS_SAHA_MODE=technical STARS_REPLAY_DAYS=30/180 STARS_REAL_SAVES=<2240>:<2263> node tests/savas_saha_butunluk0_test.cjs devam` iki ayrı süreyle çalıştırılır. `STARS_SAHA_DAYS=120` ile `saha`, ayrıca `politika diplomasi muharebe filo` hedefleri kullanılır. `STARS_K0`, `STARS_A0`, `STARS_V2`, `STARS_KF1` yalnız sabit checkout yollarıdır. `STARS_PERF_PAIRED=1 STARS_PERF_CPU=1 STARS_PERF_FOREGROUND=1 node tests/browser-savas-saha-perf.cjs` eşli CPU aracı. `tests/savas-teknik-kabul1-perf-ozet.py` çıkışları özetler. Tarayıcı testlerinin Chromium profilleri ve özel görüntüler yerelde tutulur.

Tam Node taraması, fiziksel Android, gerçek WAN, fiziksel LAN ve canlı Render saha oynanışı **NOT RUN**. Cihazda aynı sistem için kaydetme öncesindeki hız, duraklama, iki filonun son emirleri ve panel geçişinin video zaman kodu en ayırt edici saha kanıtıdır. `python3 tools/verify-release.py` 19/19. ZIP, sürüm yayını, ücretli işlem, merge ve Render dağıtımı yapılmadı. [Manifest](evidence/savas-teknik-kabul1/son-manifest.log)
