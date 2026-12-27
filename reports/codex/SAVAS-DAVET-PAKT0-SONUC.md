# STARS · SAVAŞ-DAVET-PAKT.0 sonuç

Hedefle saldırmazlık paktı olan devletler artık savaş davetinde kilitli değil. Davet açık bir ihlal şartı taşıyor, davetli bunu görüp kabul ediyor, ceza yalnız gerçek savaşa girişte ve bir kez yazılıyor. "Tüm uygun devletlere davet gönder" iki savaş ekranında da var.

**Karar: KISMEN.** Yazılan kod ve otomatik testler tamam. Yapay zekâ bedelleri geçici, doğal oyunda kabul edilmiş bir ihlal henüz görülmedi, gerçek cihaz ve internet denenmedi.

| | |
| --- | --- |
| Taban | PR #142, `b9b272d861bb5abb65b196deaa37eefea31aa31a` |
| Görev dalı | `codex/stars-savas-davet-pakt0-gorev` @ `8a2a7cc9` |
| Çalışma dalı | `codex/stars-savas-davet-pakt0`, taslak [PR #143](https://github.com/sarsiss12-dot/Star/pull/143) |
| Commit'ler | `4b040ac2` (motor, yapay zekâ, ekran, MP), `8e2fcea2` (MP rıza kutusu, tarayıcı testleri), `100387ca` (ölçüm), ardından bu rapor |
| Kimlik | 96h10p58m2sb1 / MP.8.9b57m2sb1 / Save8 v8 / MP protokol 1. Değişmedi, yalnız dosya özetleri yenilendi. ZIP, birleştirme ve dağıtım yok. |

## 1. Ne değişti

| Konu | #142 | Şimdi |
| --- | --- | --- |
| Paktlı aday, savaş ilanından önce | Kilitli: "Hedefle saldırmazlık paktı var" | Davet edilebilir, ⚠ işaretli |
| Paktlı aday, süren savaşta | Destek istenemez | İstenebilir, ayrı "Pakt ihlaliyle Destek İste" düğmesi |
| Uyarı metni | Yok | "Savaşa katılırsa saldırmazlık paktını ihlal eder; diplomatik itibar kaybı doğar." ve açılır "Gerçek cezayı göster" |
| Çoklu davet | Seçim doğrudan gidiyordu | Tek onay ekranı: normal ve riskli ayrı, aday çıkarma, toplam taahhüt, sonuç listesi |
| Yapay zekâ | Paktlı devleti hiç değerlendirmiyordu | Sözünün bedelini tartıp kabul eder, daha çok ister ya da reddeder |

Yeni savaş motoru, kayıt biçimi veya zorunlu protokol alanı eklenmedi. Kültür kapalıyken de geçerlidir.

**Aşılmayan engeller.** Ölü devlet, temas yokluğu, barışçıl doktrin, zorunlu barış dönemi, hedefle ittifak, karşı tarafta savaşma ve vasallık aynen kalır. `breakAlly` kuralı değişmedi. Federasyonun ortak savaş oyu kişisel pakt ihlali onayı sayılmaz.

## 2. Güvenceler

| Durum | Sonuç |
| --- | --- |
| Davet göndermek | Pakt, ilişki, kaynak ve savaş durumu aynı kalır |
| Ret, karşı teklif, iptal, süre dolumu | Aynı kalır. Paktı bozmayı reddetmek eski −5 ilişki kaybını da doğurmaz |
| İlan öncesi kabul | Yalnız ön taahhüt. Pakt durur, ödeme yok |
| Süren savaşa kabul | Anında giriş; ekran bunu açıkça yazar |
| Gerçek giriş | Var olan `declareWar`: bir ihlal kaydı, üçüncü devletlerde −14, bedel bir kez |
| Savaş açılamazsa | İşlem bütün olarak geri alınır |
| Çift basış, tekrar komut, kopma, yeniden yükleme | İkinci giriş, ceza veya ödeme olmaz |
| Pakt doğal biterse | Onay geçerli kalır, ceza yazılmaz |
| Pakt yenilenir ya da sonradan kurulursa | Eski onay sayılmaz, yeniden sorulur |
| Eski kayıt veya eski teklif | İhlal alanı yoksa rıza sayılmaz |

Rıza iki isteğe bağlı alandır: `breakNap` (açık şart) ve `nap` (onayın bağlı olduğu paktın son günü). `nap` yalnız host kaydında durur; karşı tarafa ve ağ görünümüne gitmez, istemciden gelirse komut reddedilir.

**Gerekçesiz savaş cezası ayrıdır.** Haklı nedeni olmayan her girişte var olan −16 cezası yine işler. Pakt cezası bunun üstüne −14 ekler. Ekran bunu belirtir.

## 3. Yapay zekânın kararı

Aynı dünyada, aynı savaş için aynı aday:

| Aday | Vaat | İhlal bedeli | Yanıt |
| --- | --- | ---: | --- |
| Çıkarcı | 1.800 alaşım | 40 | Kabul |
| Çıkarcı | 100 alaşım | 40 | Karşı teklif: 410 alaşım daha ("sözümüzü bozmanın bedeli yüksek") |
| Dürüst, hedefle arası iyi | 1.800 alaşım | 284 | Ret: "ciddi bir neden olmadan bozmayız" |
| Dürüst, davet edenle güçlü müttefik | 2.600 alaşım | 177 | Kabul |

- Bedel beş girdiden çıkar: dürüstlük, itibar kaybı, hedefle ilişki, davet edenle bağ ve hedefe kin. Güç, erişim, bütçe ve diğer savaşlar önceki kapıdan geçmeye devam eder.
- Karar zar atmaz. Paktsız davetin değeri değişmedi.
- Yapay zekâ kendi zorlandığı savaşta önce paktsız dosta, sonra dış federasyona gider. İkisi de yoksa ve dürüstlüğü düşükse paktlı dosta daha yüksek gerçek ödemeyle sorar. Aynı adaya reddin ardından 360 gün sorulmaz.

**Doğal oyun.** Müdahalesiz 4 galakside 180 ay (orta boy, 9 yapay zekâ): 8 normal, 4 riskli davet. Dördü de aynı devletten, yılda bir kez, hepsi güç ve erişim yetersizliğinden reddedildi. Tekrar yağmuru yok. Doğal kabul görülmedi; kabul zinciri yalnız hazırlanmış dünyada kanıtlı.

## 4. Ekran

- **Aday kartı:** uyarı satırı ve açılır gerçek ceza.
- **Onay ekranı:** kaç normal, kaç riskli; her aday için "Gönder / Hariç"; toplam taahhüt ile stok yan yana. Toplam stoğu aşarsa düğme kapanır ve nedeni yazılır. Host da aynı kuralı uygular; hiçbir davet gitmez, boş hazırlık kalmaz.
- **Sonuç listesi:** her aday için gönderildi mi, yanıt ne, gitmediyse neden.
- **Davet alan oyuncu:** kart "⚠ İNCELE" der ve kaydı açar; karttan kabul yoktur. Kayıtta ceza ve kabulün anlamı yazar. Düğmeler: "PAKTI BOZ · SAVAŞA GİR" veya "İHLALİ GÖZE AL · ÖN TAAHHÜT VER".

Bir istisna: süren savaş ekranında vaat her adaya aynı verilir. Adaya özel vaat için var olan "Şartlı Teklif…" kullanılır.

## 5. Testler

| Test | Sonuç |
| --- | --- |
| Yeni motor testi | PASS 18 |
| Yeni MP komut testi | PASS 5 |
| Eşdeğerlik (#142 ile), 3 tohum kültür kapalı + 1 kültür açık, 36 ay | PASS 4, her ay kayıt ve zar durumu birebir |
| Tek oyunculu Chromium, 800×360 ve 901×411 | PASS 12 |
| Gerçek MP: host + 2 misafir (ayrı Chromium) | PASS 4 |
| Eski koalisyon ekranı ve MP senaryosu | PASS 5 ve 8 |
| Eski savaş desteği ekranı ve MP senaryosu | PASS 9 ve 3 |
| Eski MP saha senaryosu (Z) | PASS 10, FAIL 4. #142'de aynı dört adım aynı satırlarda düşüyor |
| Tam Node, 346 paket | PASS 7.633, FAIL 104. Hepsi #142'deki eski FAIL'ler; yeni FAIL yok |
| Android cihaz, LAN / WAN, Render, uzun saha oyunu | NOT RUN |

Bilinçli güncellenen eski beklentiler: `war_coalition0_test` C2, `mp_field_fix0_test` N2 ve tarayıcı S3 paktlı adayı "engelli" bekliyordu. N2 ilk tam koşuda bu yüzden düştü; güncellenince geçti ve gerçek engeli (hedefle ittifak) da denetler oldu. Dört tarayıcı adımı çoklu gönderimden sonra yeni onay düğmesine basar.

Testlerin bulduğu ve düzeltilen hatalar:

1. Paktlı bir **insana** ilan öncesi davet host'ta komutu düşürüyordu.
2. Misafirin gelen kutusunda rıza kutusu görünmüyordu.
3. Şartsız teklif host'ta "gönderildi" deyip hemen geçersiz oluyordu. Artık gönderilmeden, nedeni yazılarak reddediliyor.
4. Toplu gönderim, zaten bekleyen adayın vaadini iki kez sayıyordu.

## 6. Performans

Aynı kayıt, aynı süreç, iki kök sırayla; #142'ye göre fark.

| Ölçüm (p95) | 100 sistem | 500 sistem |
| --- | --- | --- |
| Aday listesi, 4 koşu | −%4,0 … +%6,2, ortalama +%1,5 | +%0,6 … +%7,2, ortalama +%3,6 |
| Toplu gönderim, 4 koşu | −%4,2 … −%2,3 | +%0,1 … +%4,9 |
| Oyun ayı (kontrol–kontrol farkı) | −%7,1 (+%3,5) | +%0,7 (−%5,4) |

Koşu başına 400 örnek var. Toplu gönderim ve oyun ayı %5 hedefinin içinde. Aday listesi ortalamada içinde, ancak sekiz tek koşunun ikisinde aştı (+%6,2 ve +%7,2); medyanı aynı kaldı (−%3 … +%2,2). 80 örnekli ilk ölçümde toplu gönderim bir kez +%38 görünmüştü; 400 örnekte tekrarlanmadı. Oyun ayında 12 ve 6 ay boyunca kayıtlar #142 ile birebir.

Yeni zorunlu iş, 100 sistem: paktlı adayların listelenmesi p95 +%9 … +%19 (yaklaşık +0,4 ms), dört davetin gönderilmesi p95 1,7 → 8 ms. #142'de bu davetler hiç gönderilemiyordu.

## 7. Geçici değerler

| Değer | Şu an | Neden |
| --- | --- | --- |
| İhlal bedeli aralığı | 40–700 | Vaat ölçeğine göre; doğal oyunda ayarlanmalı |
| Dürüst devletin ret eşiği | Dürüstlük 0,6 ve üstü | Ağır kin, kötü ilişki veya güçlü bağ ile aşılır |
| Yapay zekânın riskli davet ödemesi | Stok fazlasının %12'si, en çok 600 | Normal davetin iki katı |

## 8. Açık kalanlar

1. Doğal oyunda kabul edilen riskli davet görülmedi; bedeller gerçek oyunla ayarlanmalı.
2. Eski MP saha senaryosunun (`MP8_SCEN=Z`) dört adımı #142'de de düşüyor; test, o günden beri değişen savaş amacı metnini bekliyor. Bu işte dokunulmadı.
3. Android, LAN / WAN, Render ve uzun saha oyunu denenmedi.

Sıradaki iş P3: portalların rota ağına, yapay zekâya ve konvoylara bağlanması. Başlanmadı. Multiplayer sohbet askıda.

Kanıt: `reports/codex/evidence/savas-davet-pakt0/`. Kod haritası: [devir](SAVAS-DAVET-PAKT0-DEVIR.md).
