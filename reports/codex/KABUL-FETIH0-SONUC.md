# STARS KABUL-FETİH0

**Karar KISMEN.** Taslak PR [#131](https://github.com/sarsiss12-dot/Star/pull/131), `codex/stars-kabul-fetih0` → `codex/stars-savas-sistem-v2`. Sonuçlar yalnız bu dalın kabulünü ifade eder.

## 1. Sabit kaynak ve kanıt

| Kaynak | Commit |
| --- | --- |
| Görev belgesi | `85acd6111877a6474262979686d99da4b943dbb8` |
| #128 K0 | `3233f275998ca511d0eff033b14af6f84d938d9f` |
| #129 A0 | `82402ee56b86088526780f628d0a1ce9fd41041d` |
| #130 V2 ve dal başlangıcı | `5c72679b7192f991544ebefdd902feaa2c23b11d` |
| İlk CPU yaması | `bed0aeb0` |
| Oyun mekaniği adayı | `2abedd9a216dd19cb532fdd9be8db052280ce745` |
| Son ürün çalışma zamanı | `e44a4aea6a890d2357d8d0a9d103719211f26bb1` |

| Yerel oyuncu kaydı | Bayt | SHA-256 |
| --- | ---: | --- |
| 2240.08 | 2.004.007 | `fe77358a4a2cbd8ff163ba14425244425de86fe2ba6d8b53d21cfcad170aa4f7` |
| 2263.02 | 2.163.079 | `7cc575cdac01d640356aceaa9af813698f17344fa54494acf789742969e043f4` |

İki kayıt da 150 sistem ve 9 başlangıç AI içeriyor. Kayıtların kendisi, kişisel ekran görüntüleri ve dünya dökümleri yerel geçici dizinde kaldı. Depodaki kanıtlar karşılaştırma karmaları, anonim sayımlar ve test çıktılarıdır. Koşular Linux 6.18.64, Node 24.22.1 ve Chromium 155.0.8059.79 ile yapıldı. Eşlenmiş CPU koşuları çekirdek 1'e sabitlendi. Ortam kotası 2 CPU. [Ham kanıtlar](evidence/kabul-fetih0/)

Ürün değişiklikleri `diplomacy.js`, `economy.js`, `inbox.js`, `ui.js`, multiplayer çekirdeği ve misafir bağdaştırıcısında. `main.js`, `sw.js`, relay ve istemci sürüm kimlikleri ile manifest aynı aday için uyumlu.

## 2. A — 41 · Performans

A2/V2, K0/V2 ve gerçek 2263.02 A2/V2 profillerinde aynı başlangıç kayıtları kullanıldı. Küçük galakside V2'nin iki aylık profilinin birleşiminde `reinforcementThreats` 56 ms, `influenceAt` 37 ms self örneği aldı. Gerçek kaydın iki V2 aylık profilinde rota 936 ms, bina farkı 563 ms ve ticaret hattı 540 ms self zamanı aldı. Bunlar örnekleme süreleridir. CPU kabul ölçümü ayrı çalıştırıldı. [A2/V2 profili](evidence/kabul-fetih0/A2-V2-profil.jsonl) · [K0/V2 profili](evidence/kabul-fetih0/K0-V2-profil.jsonl) · [Gerçek kayıt profili](evidence/kabul-fetih0/A2-V2-saha-profil.jsonl)

Sınır geometrisi küçük haritada da keşif ve takviye sorguları arasında paylaşılır. Küçük haritada satırlar ilk ihtiyaçta çıkarılır. Büyük harita mevcut toplu çıkarma düzenini kullanır. Sistem nesnesi, sıra, koordinat, sahip ve erişim değiştikçe geometri geçersizleşir. Sınır baskısı ve çekirdek önceliği sorgu sırasıyla hesaplanır. İlk saf A karşılaştırmasının bütün eşlenmiş kollarında her boyutta tek bir bitiş karması ve aynı RNG çıktı. İlk tembel büyük harita biçiminin CPU sonuçları kötüleştiği için 500 sistem yolunda toplu hazırlık geri getirildi. [Saf A eşdeğerliği](evidence/kabul-fetih0/V2-A-esdeger.jsonl)

Her eşlenmiş tekrar 4 ısınma, 8 A/A örneği ve ABBA/BAAB dizisinde her koldan 8 ölçüm içerir. 120 çeyrek günlük adım ile 6 ayın CPU zamanı ayrı ölçüldü. Yükleme ölçüme dahil edilmedi. p95, sekiz örnekte en büyük değerdir. Aşağıdaki değerler ms.

| K0 → aday | Adım medyan (fark) | Adım p95 | Ay medyan (fark) | Ay p95 | Save8 bitiş / RNG |
| --- | ---: | ---: | ---: | ---: | --- |
| 500/16 / tekrar 1 | 76.92 → 61.07 (-20.61%) | 140.07 → 78.76 | 356.67 → 332.45 (-6.79%) | 373.13 → 380.67 | eşit / eşit |
| 100/9 / tekrar 1 | 34.53 → 27.68 (-19.85%) | 71.08 → 45.61 | 153.80 → 126.66 (-17.64%) | 248.96 → 173.33 | eşit / eşit |
| 500/16 / tekrar 2 | 70.69 → 80.96 (+14.52%) | 101.03 → 99.86 | 345.29 → 402.14 (+16.46%) | 461.13 → 415.60 | eşit / eşit |
| 100/9 / tekrar 2 | 25.92 → 20.69 (-20.20%) | 66.02 → 25.05 | 113.60 → 116.13 (+2.23%) | 138.14 → 383.67 | eşit / eşit |
| 2240.08 | 144.75 → 144.87 (+0.08%) | 211.84 → 199.80 | 1670.44 → 1601.51 (-4.13%) | 2002.82 → 2083.52 | farklı ürün durumu / eşit |
| 2263.02 | 117.20 → 125.10 (+6.74%) | 184.15 → 221.02 | 1079.92 → 1101.47 (+2.00%) | 1291.33 → 1470.20 | farklı ürün durumu / eşit |
| 100/9 / son kimlik | 26.44 → 17.26 (-34.71%) | 30.26 → 21.59 | 81.59 → 78.52 (-3.76%) | 92.89 → 90.37 | eşit / eşit |
| 500/16 / son kimlik | 49.00 → 44.16 (-9.90%) | 52.54 → 49.59 | 199.58 → 192.69 (-3.45%) | 211.24 → 239.41 | eşit / eşit |
| 500/16 / ayrı K0 sekmeleri A/A | 49.42 → 51.87 (+4.97%) | 62.40 → 61.78 | 201.59 → 214.15 (+6.23%) | 216.87 → 285.57 | eşit / eşit |

**500 sistem CPU kabulü açık.** Son adayın iki boyutta da medyanı %5 eşiği içinde. 500 sistemin ikinci tekrarında adım +%14,52, ay +%16,46 ve son adayın aylık p95 değeri +%13,34. Ayrı K0 sekmeleri A/A kontrolündeki aylık +%6,23, ölçümün gürültüye duyarlı olduğunu gösteriyor. Geçmiş eşik aşımını bütünüyle açıklamıyor. İlk iki koşunun motoru aynıydı ve kimlik daha sonra sürüm sözleşmesine göre düzeltildi. Son kimlik ve A/A koşuları, aynı ortam yeniden açıldıktan sonra aynı araç sürümü, kota ve çekirdekle tamamlandı. [Tekrar 1](evidence/kabul-fetih0/A-son-K0-1.jsonl) · [Tekrar 2](evidence/kabul-fetih0/A-son-K0-2.jsonl) · [2240.08 CPU](evidence/kabul-fetih0/A-son-K0-saha-2240.jsonl) · [2263.02 CPU](evidence/kabul-fetih0/A-son-K0-saha-2263.jsonl) · [Son aday CPU](evidence/kabul-fetih0/A-kf1-K0.jsonl) · [500 K0/K0](evidence/kabul-fetih0/A-K0-AA500.jsonl)

1.000’e 1.000 gemi stresinde üç tohumun toplam 30 günlük duvar saati p95 değeri 100/9 için 17,11 → 7,37 ms, 500/16 için 28,96 → 17,02 ms. Adayda medyanlar sırasıyla 0,85 → 4,08 ve 3,76 → 4,46 ms. Muharebe turu ve kayıplar bazı tohumlarda değiştiği için bu yük testi saf CPU eşdeğerliği sağlamaz. [K0 stresi](evidence/kabul-fetih0/A-stres-K0.jsonl) · [Aday stresi](evidence/kabul-fetih0/A-stres-aday.jsonl)

Çizim ayrı 24 tarayıcı koşusunda ölçüldü. Eşlenmiş kolların kare p95 değeri 100/9 için 116,50 → 92,20 ms, 500/16 için 44,20 → 45,50 ms. Bu örnekler başlangıç karelerini içeriyor. 500/16 medyanı 4,70 → 5,40 ms. Simülasyon CPU kabulüne çizim süresi eklenmedi. [Çizim kanıtı](evidence/kabul-fetih0/A-son-K0-cizim.jsonl)

## 3. B — 43 · Save8 A7 ve A10

A7'de `setFocus` garnizonu değiştiriyor, sistem savunmasını hemen tazeliyor ve eski sınır yarıçapını ay veya bağımsız olay yenilemesine bırakıyordu. Yükleme `rebuildDerivedStateAfterLoad` içinde yarıçapı güncel girdilerle kurduğundan aynı baytlarda farklı sınır ve geçiş oluyordu. Tohum 11, 120 ay + 10,5 gün, sistem 27／gezegen 1 ve sorgu sistemi 41 ile görüldü. #130 kesintisiz kolda sahipsiz ve 10 geçiş açık, R ve R2 kollarında sahip 1 ve yalnız o devlet geçebiliyordu. Garnizon etkisinin giriş ve çıkışında yalnız ilgili sistemin yarıçapı artık emir anında uygulanıyor. Bu, odağın sınır etkisini ay ortasında görünür kılan bilinçli davranış değişikliğidir. Save8 v8 alanı eklenmedi. Eski kayıtların geçmiş ayda uygulanmış yarıçapını geri kuracak bilgi bulunmadığından tarihsel yarıçap eşlemesi vaat edilmez. Ay içi tüm nüfus, teknoloji ve sahiplik mutasyonlarının aynı niteliğe sahip olduğu kanıtlanmadı. [#128 negatif](evidence/kabul-fetih0/A7-K0.log) · [#129 negatif](evidence/kabul-fetih0/A7-A0.log) · [#130 negatif](evidence/kabul-fetih0/A7-V2.log) · [Aday pozitif](evidence/kabul-fetih0/A7-aday.log)

İki gerçek kayıtta 30 ve 180 günlük N/R/R2 tekrarları 4/4. Her iki yükleme kolu, süre sonunda kesintisiz kol ile Save8 baytlarında ve RNG'de eşleşti. A10 testi elenmiş devletin keşif emrinin kayda taşınmamasını, yaşayan emrin korunmasını ve RNG eşitliğini doğruladı. [Son aday 30 gün](evidence/kabul-fetih0/B-kf1-NRR2-30.log) · [Son aday 180 gün](evidence/kabul-fetih0/B-kf1-NRR2-180.log) · [A10](evidence/kabul-fetih0/savas-sistem-v2-save.cjs.log)

A1–A12 tam hedefli paket 12/12. p36 host kaydı açıldı, federasyon haberi çizildi. Sahte yarıçap ve sahip, bozuk stok ve ticaret yolu kontrollerinde sahte yetki oluşmadı. Sunum kurtarması Save8/RNG’ye yazmadı. [A1–A12 ve p36](evidence/kabul-fetih0/B-A1-A12-p36.log)

## 4. C — 44 · Multiplayer paket uyumu

Yeni yazıcı MP5, yeni okuyucu MP4 ve MP5 kabul eder. Save8 v8 ve ağ protokolü 1 sürer. Oyun ve PWA adayı `96h10p58m2kf1`, MP istemci ve relay adayı `MP.8.9b57m2kf1`. Relay var olan dağıtım izi denetimini kullanır. İlk adayın tireli kimliği tarihsel sürüm sözleşmesi testinde reddedildi. Son kimlik, bu sözleşmenin harf ve rakam biçimiyle eşleşir. [Kimlik ilk hatası](evidence/kabul-fetih0/F-surum-kimligi-ilk.log) Kabul bekleyen damgasız eski açık cephe daveti yeni onay gerektirir. Bu durumda kabul yolu ödeme ve yeni cephe yaratmadan durur. Hazırlığa bağlı davet ve eski sonuçlanmış kayıtlar kendi mevcut kurallarını izler.

| Paket | #128 okuyucu | #129 okuyucu | #130 okuyucu | Aday okuyucu |
| --- | --- | --- | --- | --- |
| MP4, damgasız temel paket | PASS | PASS | PASS | PASS |
| #130 biçiminde kadro damgalı MP4 | `items` | `items` | PASS | PASS |
| Yeni MP5 | `version` | `version` | `version` | PASS |

Matris sentetik dünya ile sabit eski yazıcı ve okuyucu kaynaklarını kullandı. Üç eski yazıcının ürettiği gerçek MP4 paketlerini aday kabul etti. Yeni odaya yüklenen damgalı bekleyen davet aynı madde, durum ve RNG ile döndü. Damgasız eski bekleyen teklif için de yeni okuyucu dosyayı kabul etti ve ödeme veya cephe üretmeden yeni davet istedi. MP oturum çekirdeği 14/14, kayıt ve RNG dahil. [Son paket matrisi](evidence/kabul-fetih0/C-kf1-uyum.log) · [Son MP çekirdeği](evidence/kabul-fetih0/C-kf1-paket.log)

## 5. D — 75, 70 ve 71 · Toplu hedef, ödeme ve savaş

**Hepsini seç** bilinen uygun sistemleri yakınlık ve sistem kimliği sırasıyla alır. Arama ve 40 satırlık sayfa seçimin kapsamını değiştirmez. **Seçimi temizle** ve manuel düğmeler aynı taslağı düzenler. Başkent, bilinen koloniler ve toplam Etki gösterilir. Ağ ile kayıt tavanı mevcut açık galaksi tavanı olan 500 sistemdir. Eski 256 kırpması kaldırıldı. 500 sistem, 500 düşman hedefinin olağan oyunda erişilebilir olduğu anlamına gelmez.

İlk beş hedefte sıra bedelsiz, sonraki hedeflerde sıra formülü, başkent +60 ve isyan geri alma indirimi korunur. İnsan için koloni ek bedeli taranmış ve o anda yetkili olarak görülebilen kolonilerden hesaplanır. Bu davranış kararı, önceki maliyetin gizli bir yerleşimi ele verebildiği durumda ek bedelin yalnız görünür koloniden alınması anlamına gelir. AI'nın en çok üç başkent dışı hedef seçme yolu ve bedeli korunur. Host hedefleri ve önizleme damgasını doğrular. Açık hedefli ilan ve onaylanmış Etki tahsilatı tek işlemdedir. Savaşın kendi etkisiyle kapanan sensör paylaşımı daha önce onaylanan fiyatı değiştirmez.

800×360 gerçek Chromium dokunması ve 1280×720 fare ile 271 hedef, arama açıkken de seçildi. İlk sayfa 40 satır kaldı. İlan 178.970 Etki düşürdü, seçilen 271 sistem savaş kaydına girdi ve yükleme sonrasında korundu. Seçim ve önizleme Save8/RNG'yi değiştirmedi. Gerçek 2263.02 kaydında 21 hedef seçildi. Oyuncu adına gerçek kayıtta savaş ilanı yapılmadı. İlk dokunma koşusunun başarısız anlık DOM denetimi saklandı. Tekrarda test mevcut yüzey güncellemesini durum üzerinden bekledi. [İlk koşu](evidence/kabul-fetih0/D-dokunma-ilk.log) · [Son aday dokunma ve kayıt](evidence/kabul-fetih0/D-dokunma-son.log)

Savaş ve koalisyon hedefli Node paketleri 8/8, 10/10, 6/6, 5/5 ve 3/3. İnsan cephesinin %100 yorgunlukla açık kalması ve anlamlı zaferden sonra %60 → %57,89, savaş paketi 18/18 içinde doğrulandı. Fetih hedefi ve koalisyon şartı değişince önceki açık davet kapanır ve yeniden onay gerekir. [Fetih](evidence/kabul-fetih0/saha_entegre0_claims_test.js.log) · [Savaş şartları](evidence/kabul-fetih0/saha_guvence1_war_test.js.log) · [Koalisyon](evidence/kabul-fetih0/war_coalition0_mp_test.js.log) · [MP savaş hedefi](evidence/kabul-fetih0/beta_war_goals0_mp_test.js.log) · [MP saha](evidence/kabul-fetih0/mp_field_fix0_test.js.log) · [Muharebe](evidence/kabul-fetih0/E-savas.log)

Kontrollü fetih testinde 0, 1, 5, 6, 256, 257 ve 500 hedef sınırları sınandı. 501 hedef, mükerrer ID, başka devlete ait hedef ve tamsayı taşması reddedildi. İlan sırasında iki sistem de savunanda kaldı. Kolonisiz sistem önce, son koloni sonra ele geçirilince iki sistem saldırana geçti, savunan devlet elendi ve cephe kapandı. [Hedef sınırı ve fetih](evidence/kabul-fetih0/E-karakol-fetih.log)

## 6. E — 67, 72 ve 73 · Üretim, sınır ve sahiplik

301, 500 ve 1000 gemilik hedefler sırasıyla 300, 199 ve 500 yeni gemi ve 9600, 6368 ve 16000 Alaşım ile tamamlandı. Parti tavanı 30. Sahipsiz sistemdeki halkada yabancı sipariş reddedildi, iki bedelli korvet tamamlandı. Devir, sabotaj, takviye ve Save8/RNG hedefli senaryoda geçti. Kontrollü karakol tamamlandığı anda sistem sahibi değişti. [Tersane ve karakol](evidence/kabul-fetih0/E-tersane.log)

Gerçek 2240.08 ve 2263.02 kayıtlarında kapasite sırasıyla 21 ve 26. İki kayıtta sahipsiz halka birer korvet üretti, her sipariş 32 Alaşım kesti. İki kayıtta da görünen, hak iddiası içindeki 19 sahipsiz sistemin karakol yerleşim koşulu açıktı. 2263.02 gerçek kaydında mevcut inşaat filosuna geçerli hareket emri verildi. Filo vardı, karakol için 160 Maden ve 27 Alaşım ödendi. Kuyruk açıldığında sistem sahipsizdi. Yapı tamamlanınca sistem oyuncuya geçti. Kullanıcının önceki ret aldığı sistem ve komut zinciri belirlenemedi. [Gerçek karakol](evidence/kabul-fetih0/E-karakol-fetih.log) [Gerçek kayıt tersane dökümü](evidence/kabul-fetih0/E-saha.log)

## 7. F — 54–56, 62 ve 74 · İnşaat filtresi ve HUD

800×360, 844×390, 901×411, 915×412 ve 1280×720 yatay görünümler geçti, 390×844 döndürme uyarısı beklendiği gibi araya girdi. Yorgunluk HUD'u varsayılan %70, ayarlanabilir %20–100 ve dokunmayı haritaya geçiriyor. En yüksek aktif kendi cephe gösteriliyor, son cephe kapandığında kayboluyor. İnşaat filtresi tercihi yeniden açmada korundu ve UI değişiklikleri Save8/RNG'ye yazmadı. 2240.08 olay kartı dokunma koşusu 17/17. [HUD](evidence/kabul-fetih0/F-HUD-Chromium.jsonl) · [Olay kartları](evidence/kabul-fetih0/F-event.log)

## 8. Yerel multiplayer ve gerçek kayıt savaş tekrarı

WF-500, yerel üretim relay ve TLS üzerinden ayrı Chromium profillerinde 8/8. Misafir B 271 hedefi seçti ve 178.970 Etki tek kez ödendi. Aynı gün değişen koşullar, mükerrer ve gizli hedefler reddedildi. Paket 271 hedefi korudu. B ve C son yayında host aynasıyla aynı revizyonda ve bayttaydı. İlk WF-100 7/8, gizli sistem fikstürü varsayımında durdu. Yeni fikstür, sistemin canlı sensör alanı dışında olduğunu ve aynada sahibinin görünmediğini komuttan önce denetler. [Son WF-500](evidence/kabul-fetih0/MP-WF-500-son.log) · [İlk WF-100](evidence/kabul-fetih0/MP-WF-100-ilk.log)

Son aday WF-100 8/8. İlk fikstürün gizli saydığı sistemin canlı sensörde olduğu doğrulandı. Son fikstürde 71 hedef ve 11.470 Etki, tek tahsilat ve paket kaydıyla doğrulandı. Sürüm kimliğinin son biçiminde 500 sistem H 3/3. Eşleşen sürüm etiketleri, iki misafirle yeniden bağlantı ve tek tersane kesintisi doğrulandı. [Son WF-100](evidence/kabul-fetih0/MP-WF-100-son.log) · [Son H](evidence/kabul-fetih0/MP-H-son.log)

Son adayda FQ-100 ve FQ-500 8/8 + 8/8. Misafir aynası, kendi hızlı liste tercihi, harita seçimi, kopma, yeni oda ve tek host kararı geçti. [Son FQ-100](evidence/kabul-fetih0/MP-FQ-100-son.log) · [Son FQ-500](evidence/kabul-fetih0/MP-FQ-500-son.log) · [Multiplayer sayımları](evidence/kabul-fetih0/MP-ozet.json)

120 günlük gerçek savaş tekrarında 2240.08 iki hedef için senyör onayı engeli korundu. 2263.02 iki hedef için ilan açıldı ve 120. günde iki cephe de sürüyordu. Toplam 4/4. Önceki yaklaşık bir dakikalık olay zinciri yeniden üretilemedi. [Gerçek savaş tekrarı](evidence/kabul-fetih0/E-savas-saha-120.log)

Q’nun 45 sistem başlangıç koşusu 8/8. 100 sistemde ilk 3/8 koşusunda keşif listesi doldurulmuştu, hedef sahipliği belleği hazırlanmamıştı. Fikstür kayıtlı sahiplik gözlemini kurunca 8/8 geçti. 500 sistemde ilk 4/8 koşusunda ilk AI adayı doktrin nedeniyle davet alamıyordu. Geçerli AI adayı seçilen tekrar 7/8 geçti. Q6’da misafirin eski sahiplik bilgisine dayanarak seçtiği sistemin güncel vaadini host doğru gerekçeyle reddetti. Son pozitif tekrar, host’un güncel ve misafirin bilinen listesinde ortak bir sistem seçti. Toprak vaadi tek kez doğru cepheye kaydoldu ve 500 sistem koşusu 8/8 tamamlandı. [45 Q](evidence/kabul-fetih0/MP-Q.log) · [İlk 100 Q](evidence/kabul-fetih0/MP-Q-100.log) · [100 Q 8/8](evidence/kabul-fetih0/MP-Q-100-tekrar.log) · [İlk 500 Q](evidence/kabul-fetih0/MP-Q-500.log) · [500 Q 7/8](evidence/kabul-fetih0/MP-Q-500-tekrar.log) · [Q6 ret kanıtı](evidence/kabul-fetih0/MP-Q-500-Q6-ret.json) · [Son 500 Q 8/8](evidence/kabul-fetih0/MP-Q-500-nihai.log)

## 9. Madde durumu

| Madde | Durum | Kapsam |
| --- | --- | --- |
| 41 | KISMEN | 500 sistem CPU kapısı açık. Medyan ve p95 sonuçları bölüm 2’de |
| 43 | KISMEN | Hedefli A7 ve iki gerçek kayıt geçti. Tüm ay ortası sınır mutasyonları için genel eşdeğerlik açık |
| 44 | KISMEN | Paket sürüm yönleri ve eski damgasız davet ret yolu doğrulandı |
| 75 | PASS | 500 sistem solo ve misafir dokunması, 271 hedef, 40 satır, tek ödeme, Save8 ve MP5 |
| 70 | PASS | Yorgunluk, iki gerçek kayıt tekrarı ve kontrollü son koloni fethi |
| 71 | PASS | Hedef değişiminde koalisyon daveti kapanır, 500 sistemde eski kadro ve bedel damgası reddedilir |
| 67 | PASS | 301/500/1000 ölçeğinde ücretli üretim ve teslim |
| 72 | PASS | Sahipsiz halka gerçek kayıt ve kontrollü sahiplik |
| 73 | KISMEN | Kontrollü karakol geçti, oyuncunun eski ret zinciri bilinmiyor |
| 54 | PASS | İnşaat filtresi ve tercih kalıcılığı |
| 55 | KISMEN | Mevcut kilitli yapı görünümleri, tam ırk ve gezegen matrisi açık |
| 56 | KISMEN | Yapı ve sahiplik testleri, tüm habitat koşulları yeni dalda tekrar edilmedi |
| 62 | PASS | 2240.08 olay kartları 17/17 |
| 74 | PASS | Beş yatay görünüm, portre uyarısı ve Save8/RNG |

Görev başlangıcındaki 75 maddelik pano 46 teknik tamamlanan, 24 koşullu ve 5 açık. Bu rapor o panoyu yeniden numaralandırmaz. Tam dünya/dağıtım onayı ayrı kalır.

## 10. Tarihsel regresyonlar

`faz96h31_compact_construction` adayda ve sabit #130’da aynı 5/10. Eski HTML ve kaynak kilitleri açık. Habitat A2 adayda ve #130’da aynı 4/1. Eski 300 Nötroniyum beklentisi, #130’un 360 savunma değerinden önce yazılmış. Yeni doğrudan 360 savunma ve hasar testi geçti. Sabit arşivli MP.8.9 UI testi, Git alt süreç erişimiyle 1/1. Rota/ETA 100 ve 500 sistemde 16/16 + 16/16. [İnşaat #130](evidence/kabul-fetih0/V2-faz96h31.log) · [İnşaat aday](evidence/kabul-fetih0/faz96h31_compact_construction_test.js.log) · [Habitat #130](evidence/kabul-fetih0/V2-habitat-a2.log) · [Habitat aday](evidence/kabul-fetih0/habitat_kultur_hazirlik0_a2_test.js.log) · [MP.8.9](evidence/kabul-fetih0/F-mp89-sabit.log) · [100 rota](evidence/kabul-fetih0/F-rota-ulu.log) · [500 rota](evidence/kabul-fetih0/F-rota-s500.log)

Eski olay-kutusu paketi son sürüm biçiminde 125/26. Aynı 26 assertion sabit #130’da da kaldı. Başlangıçtaki tire hatası giderildi. [Paket sonucu](evidence/kabul-fetih0/faz85e_event_inbox_continuity_test.js.log) · [Sabit #130 karşılaştırması](evidence/kabul-fetih0/V2-faz85e.log)

## 11. Koşum ve teslim

```bash
STARS_SAVE8_CASE=A7 STARS_ROOT=<checkout> node tests/save8_genel_onarim0_test.js
STARS_REAL_SAVES=<2240.08>:<2263.02> STARS_REPLAY_DAYS=180 STARS_SAHA_MODE=v2 node tests/savas_saha_butunluk0_test.cjs devam
STARS_K0=<K0> STARS_A0=<A0> STARS_V2=<V2> node tests/kabul-fetih0-mp-paket.cjs
STARS_YARD_LONG=1 node tests/savas-sistem-v2-yard.cjs
STARS_SAHA_MODE=v2 node tests/savas_saha_butunluk0_test.cjs politika diplomasi muharebe filo
node tests/savas-sistem-v2-saha.cjs <2240.08> <2263.02>
STARS_REAL_FETIH_SAVE=<2263.02> node tests/browser-kabul-fetih0.cjs
STARS_REAL_SAVE=<2240.08> STARS_TOUCH=1 node tests/browser-event-gorunurluk0.cjs
MP8_SCEN=WF MP8_WF_V2=1 MP8_WF_KABUL=1 MP8_WF_RESUME=1 MP8_WF500=1 node tests/browser-mp8.cjs
MP8_SCEN=FQ MP8_FQHUD=1 MP8_HUD_LOG=1 MP8_FQ500=1 node tests/browser-mp8.cjs
MP8_SCEN=Q MP8_QSIZE=100 node tests/browser-mp8.cjs
MP8_SCEN=Q MP8_QSIZE=500 node tests/browser-mp8.cjs
MP8_SCEN=H node tests/browser-mp8.cjs
STARS_ROOT=<K0> STARS_CANDIDATE_ROOT=<aday> STARS_PERF_PAIRED=1 STARS_PERF_CPU=1 STARS_PERF_FOREGROUND=1 taskset -c 1 node tests/browser-savas-saha-perf.cjs
STARS_ROOT=<K0> taskset -c 1 node tests/savas-saha-stres.cjs
python3 tools/verify-release.py
git diff --check
```

Fiziksel Android, gerçek LAN/WAN ve canlı Render **NOT RUN**. Tam depo Node taraması ve eski istemciyle karma canlı oturum **NOT RUN**. Kayıt okuyucularının sürüm retleri ve son adayın yerel relay kabulü ölçüldü. 19/19 çalışma zamanı manifest girdisi doğrulandı. İlk üç teknik commit başlığı İngilizce yazıldı. Sonuç belgesi ve teslim commit açıklaması Türkçedir.

Sonraki kabul kontrolünün önceliği 500 sistemde aylık CPU kuyruğunu ve sınırın tüm ay ortası mutasyonlarını aynı başlangıç kayıtlarıyla doğrulamak.
