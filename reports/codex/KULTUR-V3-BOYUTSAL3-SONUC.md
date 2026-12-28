# STARS · KÜLTÜR-V3-BOYUTSAL.3 sonuç

Kalıcı portallar artık rota ağının parçası: filolar, takviyeler, yapay zekâ ve ticaret konvoyları gerçek 1 günlük portal bacağından geçiyor. Oyuncunun tercihi varsayılan olarak kapalı. Ayrıca toplu savaş davetindeki 8 / 16 sınırı kalktı.

**Karar: KISMEN.** A–D etaplarının kodu ve otomatik testleri tamam. Yapay zekâ doğal oyunda portal kurmuyor, eşikleri geçici, gerçek cihaz ve internet denenmedi.

| | |
| --- | --- |
| Taban | PR #143, `720dbffb0df88afc3b993f15bb26ab84a0ebb288` |
| Görev dalı | `codex/stars-kultur-v3-boyutsal3-gorev` @ `077f4332` |
| Çalışma dalı | `codex/stars-kultur-v3-boyutsal3`, taslak [PR #144](https://github.com/sarsiss12-dot/Star/pull/144) |
| Commit'ler | `387716da` (A), `788dd90d` (B), `6c2a1d5a` (C), `ffdc33f9` (D), `33ea7303` (ölçüm), ardından bu rapor |
| Kimlik | 96h10p58m2sb1 / MP.8.9b57m2sb1 / Save8 v8 / MP protokol 1. Değişmedi, yalnız dosya özetleri yenilendi. ZIP, birleştirme ve dağıtım yok. |
| Kültür | 63/92 işlevsel. Yeni düğüm açılmadı, BB4'ün etkisi derinleşti. |

## 1. Ne değişti

| Etap | #143 | Şimdi |
| --- | --- | --- |
| A · Toplu davet | İlan öncesinde en çok 8 davet, 16 kayıt satırı | Uygun bütün devletler tek onayla. Canlı davet budanmaz, yalnız biten eski satırlar silinir |
| B · Filo | Portaldan yalnız elle geçiş | Filo panelinde "Portalları kullan". Rota hiperyol ile portalı gün üzerinden kıyaslar |
| B · Ekran | Rota tek çizgi | Her bacağın türü, günü ve varış tahmini; portal bacağı kesik çizgi; bir uca dokununca öteki uç halkalanır |
| C · Yapay zekâ | Portalı bilmiyordu | Açık portalı rota kararında kullanır; şartlar tamamsa gemiyi olağan kuyruktan üretip açar |
| D · Konvoy | Portalı hiç kullanmıyordu | Gönderen seçer: düzenli sözleşme, tek sefer ve hediye. Konvoy girişe gider, 1 gün portalda kalır, yoluna devam eder |

Portal gemisinin bedeli, 45 günlük hazırlık ve üretim süresi aynı. Portal üzerinden askerî ikmal, sahiplik, ücret veya kapatma kuralı eklenmedi.

## 2. Konvoy kuralları

| Durum | Sonuç |
| --- | --- |
| Tercih kapalı veya portal yok | Rota ve süre #143 ile aynı |
| Tercih açık | Hat ile portal kıyaslanır, kısa süren seçilir. Örnek hatta seyir 40 günden 31 güne iner |
| Hiperyol bağlantısı yok | Portal tek başına yeterli olabilir |
| Liman, izin, ambargo, savaş, abluka, kapasite, yağma | Aynı kurallar portal çıkışında da işler |
| Çıkış kapalı | Hatla yol varsa sapar, yoksa bekler; 180 günde eski kuralla kaybolur |
| Portalın içinde | Saldırılamaz. Giriş ve çıkışta saldırılabilir |
| Yoldayken tercih açma / kapatma | Süren bacak biter, kalan yol yeniden hesaplanır |
| Kapatınca hatla yol yoksa | Konvoy portallı yolunda kalır, yük kaybolmaz, neden yazılır |
| Yetki | Yalnız yükü gönderen kendi yönünü değiştirir |
| Boyutsal Sevkiyat (BB2) | Ayrı kalır; aynı yükte ikisi birlikte seçilemez |

Mal yalnız gerçek varışta ve bir kez iner. Karşı tarafın yönü kendi tercihine bağlıdır.

## 3. Yapay zekâ: doğal oyun ve hazırlanmış dünya

| Ölçüm | Sonuç |
| --- | --- |
| Hazırlanmış dünya (şartlar verilir, zinciri yapay zekâ yürütür) | 30. günde sipariş, 360'ta gemi, 420'de portal, ardından gerçek geçiş. Bedel bir kez ödenir |
| Müdahalesiz oyun, 3 galaksi, 120 ay | Hiçbir yapay zekâ BB4 almadı, portal kurulmadı |
| BB4 verilmiş 4 galaksi, 150–180 ay | Sipariş yok. En çok engel: maden ve alaşım stoku, kritik ekonomi |
| BB4 verilmiş geç oyun kaydı, 500 sistem, 24 ay | 1 sipariş. Kısa süre nedeniyle açılış görülmedi |

Yani karar zinciri çalışıyor, ama doğal oyunda henüz ortaya çıkmıyor. Yapay zekânın BB4'e yönelmesi ve pahalı gemi için birikim yapması genel kültür AI fazının işi; bu işte birikim mekaniği uydurulmadı.

Riskli portal kurulmuyor: çıkışın yanında güçlü düşman olunca aynı aday risk puanı yüzünden reddediliyor.

## 4. Kayıt ve MP güvenliği

- Yeni alanlar isteğe bağlı ve yalnız kullanılınca yazılıyor: filo, sözleşme bacağı ve konvoyda tercih, konvoyda geçici portal kimliği.
- Yolda ve portalın tam içinde kayıt–yükleme aynı sonucu veriyor. Bozuk alanlar yüklenmiyor.
- **Eski sürüm (#143):** yeni kaydı açıyor, tercihi tanımıyor. Portala henüz girmemiş veya portalın içindeki konvoy hatla devam edip bir kez teslim ediyor.
- Misafir yalnız niyet gönderiyor. Yabancı filo, karşı tarafın yönü, yinelenen ve bozuk komutlar reddediliyor ve iz bırakmıyor.
- Üçüncü tarafların konvoyu ve portal bilgisi misafir aynasına gitmiyor. Portal listesi herkese açık.

## 5. Testler

| Test | Sonuç |
| --- | --- |
| Toplu davet motoru | PASS 10 |
| Filo rotası (#143 kontrolüyle) | PASS 9 |
| Yapay zekâ | PASS 6 |
| Konvoy (#143 kontrolüyle) | PASS 8 |
| Tek oyunculu Chromium, 800×360 ve 844×390: portal ekranları | PASS 12 |
| Tek oyunculu Chromium: toplu davet | PASS 6 |
| Eski tek oyunculu ekranlar: BB2, portal, liman seçimi, ticaret, koalisyon, davet, destek | PASS 10, 14, 27, 27, 5, 12, 9 |
| Gerçek MP, host + 2 misafir: kültür, boyutsal yük, portal ve yeni portal konvoyu (KV) | PASS 12 |
| Gerçek MP: toplu davet (DU), riskli davet (DP), koalisyon (Q), transit (TZ) | PASS 4, 4, 8, 8 |
| Tam Node, 350 paket | PASS 7.660, FAIL 104. Hepsi #143'teki eski FAIL'ler; yeni FAIL yok |
| Android cihaz, LAN / WAN, Render, uzun doğal kampanya, özel oyuncu kayıtları | NOT RUN |

Bilinçli güncellenen eski beklentiler: portalın rotaya girmediğini kilitleyen portal testi (PT6) ve MP kargo alanlarını metin olarak sabitleyen ticaret testi (A3).

İlk birleşik MP koşusunda yeni senaryo bir kez düştü: test düzeneği sistemlerin yerini değiştirince önceki adımdan kalan boyutsal kargo kaydı bedel denetiminden geçmedi. Oyunda sistemler yer değiştirmez. Düzenek düzeltildi, denetim kuralı gevşetilmedi, senaryo baştan sona yeniden geçti.

## 6. Eşitlik ve performans

**#143 ile eşitlik:** her ay kayıt baytı ve zar durumu birebir.

| Dünya | Ay | Sonuç |
| --- | ---: | --- |
| 100 sistem, kültür kapalı | 24 | Birebir |
| 500 sistem, kültür kapalı | 6 | Birebir |
| 45 sistem, kültür açık, yeni oyun | 24 | Birebir |
| 500 sistem, kültür açık, portal yok | 6 | Birebir |

**Portalsız olağan akış, 500 sistem, p95.** Hedef +%5.

| Ölçüm | #143 | #143 ikinci kopya | Aday |
| --- | ---: | ---: | ---: |
| Filo rotası (ms) | 3,038 | 3,155 | 3,013 |
| Konvoy rotası (ms) | 0,413 | 0,410 | 0,402 |
| Oyun ayı (sn) | 18,6 | 17,1 | 18,4 |

Hedefin içinde. 300 örnekli ilk koşuda konvoy rotası +%8 görünmüştü; 12 turluk büyük örnekte tekrarlanmadı.

**Portallar açıkken, 500 sistem, medyan / p95.** 50 çift yük testidir, oyun sınırı değildir.

| Portal çifti | Filo rotası (ms) | Konvoy rotası (ms) | Oyun ayı (sn) |
| ---: | ---: | ---: | ---: |
| 0 | 1,43 / 3,04 | 0,15 / 0,45 | 18,0 / 18,4 |
| 1 | 1,44 / 3,05 | 0,15 / 0,42 | 18,8 / 20,9 |
| 10 | 1,50 / 3,05 | 0,17 / 0,63 | 19,7 / 20,3 |
| 50 | 1,62 / 3,01 | 0,25 / 0,92 | 17,5 / 18,2 |

50 çiftte tek konvoy araması yaklaşık iki katına çıkıyor (p95 +0,5 ms). Oyun ayındaki farklar iki #143 kopyası arasındaki %8'lik gürültüyle aynı büyüklükte. Ay ölçümü kol başına 4 örnektir, geç oyun kaydıyla ve tarayıcı dışında yapıldı; oyundaki gerçek süre olarak okunmamalı.

**Rota doğruluğu:** konvoy araması 400 rastgele ağda, bütün yolları deneyen ayrı bir arayıcıyla kıyaslandı; tercih açık ve kapalıyken gün sayıları aynı.

## 7. Geçici değerler

| Değer | Şu an | Neden |
| --- | --- | --- |
| En az kazanç | 45 gün | Hazırlık süresi kadar; daha azı gemi bedelini karşılamaz |
| Net fayda eşiği | 120 | Kısa ve seyrek kullanılan çiftleri eler |
| Korunan stok | 800 maden, 600 alaşım, 1.200 enerji | Gemi bedelinden sonra ekonomi çökmesin |
| Değerlendirme sıklığı | 3 ayda bir | Aynı kararı her ay tekrarlamasın |

## 8. Açık kalanlar

1. Yapay zekâ doğal oyunda BB4 almıyor ve portal gemisi için birikim yapmıyor.
2. Portal üzerinden askerî ikmal olup olmayacağı kullanıcı kararı bekliyor. Şu an ikmal portaldan geçmiyor.
3. Savaş davetinde yapay zekânın pakt bedeli ayarlanmadı; doğal kabul hâlâ görülmedi.
4. Misafirin teklif masasında kesin süre görünmüyor; host hesaplıyor. Sözleşme formunda süre görünüyor.
5. Eski MP saha senaryosunun (`MP8_SCEN=Z`) dört adımı #143'te de düşüyor; bu işte dokunulmadı.
6. Android, LAN / WAN, Render, uzun doğal kampanya ve özel oyuncu kayıtları: NOT RUN.

Sıradaki iş ET3 maddi sigorta ve yapay zekânın kıtlığa göre fiyatı. Başlanmadı. Multiplayer sohbet askıda.

Kanıt: `reports/codex/evidence/kultur-v3-boyutsal3/`. Kod haritası: [devir](KULTUR-V3-BOYUTSAL3-DEVIR.md).
