# KÜLTÜR-V3-KALİTE.2B · Sözleşme, bildirim, muhasebe ve yetki güvenliği · Sonuç

**Karar: KISMEN.** İstenen maddelerin tamamı uygulandı ve teknik kapılar geçti. "Kısmen" kalmasının nedeni: rezerv ayıran ödemeli bir sözleşme türü oyunda henüz yok (yalnız test türüyle sınandı; ilk kullanıcısı şirket fazı olacak) ve fiziksel Android, LAN/WAN, Render denenmedi.

Taban PR #148 @ `3f0ddf49`. Dal `codex/stars-kultur-v3-kalite2b`, taslak [PR #149](https://github.com/sarsiss12-dot/Star/pull/149), #148 dalına. Kimlik 96h10p58m2sb1 / MP.8.9b57m2sb1 / Save8 v8 / protokol 1 aynı. Şirket, banka, yeni kültür yeteneği, yayın, ZIP, merge ve Render yok. Bitiş SHA'sı teslim mesajında.

## 1. Önceki fazın eksikleri

| Eksik | Kanıt (#148'de yeniden üretildi) | Çözüm |
|---|---|---|
| **32 gelen teklif sınırı yetkiyi de kesiyordu** | 40 öneriden 33. ve sonrası "Öneri artık açık değil" yanıtı alıyordu | Yanıt öneriyi numarasıyla bulur, listeden değil. Ekran onar onar açılır ("Daha fazla göster"). Aynı sınır ev sahibinin kira ve aracılık listesinde de vardı; o da kalktı |
| **Son imzada ödeme listesi iki kez hesaplanıyordu** | İmza sırasında tutar değişirse toplam Etki 1.740, imza kaydın şartını değiştirirse 1.880 arttı (kaynak çoğalması; yalnız test türüyle ulaşılabiliyordu) | Liste imzadan önce bir kez okunup sabitlenir, ayrılmış paylarla birebir karşılaştırılır ve yalnız o liste ödenir. İmza sırasında şart, pay, taraf ya da onay değişirse veya öneri kapanırsa her şey geri alınır, paylar iade edilir |
| **T4 testi bir sonucu hesaplayıp denetlemiyordu** | Eklenen doğrulama #148 kodunda FAIL verdi, yukarıdaki kusuru gösterdi | Doğrulama tamamlandı, yeni kodda PASS |

## 2. Ortak altyapı

Her sözleşmenin kimliği (teklif eden, numara) çiftidir. Gelen Kutusu kaydı, bildirim kartı ve Ekonomi Defteri satırı aynı kimliği taşır.

| İstenen | Davranış |
|---|---|
| Gelen Kutusu ve arşiv | Taraf olduğun her sözleşme **tek kayıt**: gelen öneri, onayladığın ve kendi önerin. Durumlar: bekliyor, öteki imza bekleniyor, kabul, ret, geri çekildi, süresi doldu, geçersiz. Şart değişince aynı kayıt yenilenir. Ayrıntıda numara, şart sayısı, kalan gün, ayrılacak ya da ayrılmış pay ve o sözleşmenin defter satırları var |
| Karar | Karttan ya da kayıttan **Kabul / Reddet**; kendi önerinde **Şartı değiştir / Geri çek**. Ekranda okunan şart ile güncel şart farklıysa yanıt gönderilmez, yeni şart gösterilir |
| Bildirim | Sözleşme başına tek kart; yeni durum eskisinin yerine geçer. Öteki imzacılar artık ret, süre dolumu ve bozulmayı da öğrenir (önce yalnız imza ve geri çekme bildiriliyordu) |
| Ekonomi Defteri | Gönderme bedeli, rezerv, iade, ödeme, teminat, liman ücreti ve aracılık deposu sözleşme numarasını taşır. Yeni **Sözleşme** süzgeci ve kayda götüren bağlantı; ayrılmış toplam ayrıca yazılır |
| Çift kayıt | Aynı onay ikinci kez iş yapmaz; kutu, kart ve defter çoğalmaz (günlük tekrar, yeniden yükleme, yeniden bağlanma ve yeni odada sınandı) |
| Yetki ve gizlilik | İmzacı yalnız kendi payını ve kararını görür; öteki imzacının kararı ve payı misafire gitmez. Taraf olmayan hiçbir şey almaz |
| Multiplayer | Kararı yalnız host uygular. Kopukken değişen şart, eski onay, uydurma ve yinelenen emir reddedilir, dünya ve zar değişmez. Yeni odada öneri, kayıt ve defter bağı sürer |

Kayda yalnız kullanılınca yazılır: kutu kaydı, defterde `link.soz`, güvence ve teminat kaydında `u`. #148 bu kaydı açar ve bekleyen öneriyi yanıtlayabilir; yalnız kutu kaydını tanımaz, geri dönüldüğünde bekleyenler yeniden kurulur.

## 3. Testler

| Koşu | PASS | FAIL | Not |
|---|---:|---:|---|
| Yeni motor testi `kultur_v3_kalite2b_test.js` | 9 | 0 | 40 öneri, sabit ödeme, eşzamanlı imza, tek kayıt / tek kart, defter, kayıt gidiş-dönüşü, 600 öneri |
| Yeni multiplayer testi `_mp_test.js` | 6 | 0 | artımlı ayna, geçiş başına bir bildirim, gizlilik, yeniden bağlanma, paket, 900 öneri |
| 2A testi (T4 tamamlandı; çarpan T8, T9) | 10 | 0 | kültür puanı çarpanı ve kayıt kuralı aynı |
| Tam Node, 358 paket | 7.723 | 104 | 104'ü de #148'de aynı; **yeni FAIL yok** |
| Kültür **kapalı** eşitlik | 101 | 0 | aylık nokta, üç dünya (biri özel materyalli, biri 500 sistem). Save8 ve RNG #148 ile bayt eşit |
| Kültür **açık** eşitlik | 102 | 0 | aylık nokta, dört dünya; 74'ü bayt eşit. Kalan 28'de zar ve bütün mekanik alanlar aynı; fark yalnız yeni kutu kaydı / kart ve defterdeki sözleşme numarası |
| Chromium tek oyunculu | 115 | 0 | yeni ekranlar 12 (800×360 ve 844×390; düğmeler ≥44 px, taşma yok); çarpan ve öneri 10, Konsey 10, olaylar 11, kültür 14, ağaçlar 14, portal 12, koalisyon 5, ticaret 27 |
| Yerel multiplayer `KV`, `KN`, `CB`, `E` | 28 | 0 | yeni KV15: karttan onay, kopukken değişen şart, kayıttan onay, yeni oda, tek imza; beş bayat / yetkisiz / yinelenen emir iz bırakmadı |
| `browser-mp73`, MP `BZ` | 9 | 5 | FAIL'ler (A1, A2; BZ2–BZ4) #148'de aynı vakalarda |

Ham çıktılar: [testler](evidence/kultur-v3-kalite2b/testler.txt). Ekran görüntüleri aynı dizinde (tek oyunculu olanlarda ödemeli "Deneme sözleşmesi" yalnız test türüdür).

**NOT RUN:** fiziksel Android, LAN/WAN, canlı Render, özel oyuncu kayıtları (SAV), insanın oynadığı uzun oyun, ödemeli bir sözleşme türünün oyun içi kabulü (tür yok).

İlk koşuda bulunan ve düzeltilen: kayıt penceresinin alt düğmeleri 44 pikselden kısaydı; yoğun trafikte dolu kutu her gün boşuna aranıyordu (3,2 ms → 0,4 ms).

## 4. Yoğun teklif trafiği

Bütün yapay zekâların oyuncuya açık önerisi olduğu yapay durum; gerçek oyunda bu kadar teklif görülmedi.

| Ölçü | 100 sistem, 200 öneri | 500 sistem, 900 öneri |
|---|---:|---:|
| Oyuncunun gördüğü öneri (#148 → şimdi) | 32 → 200 | 32 → 900 |
| Günlük kutu güncellemesi | 0,2 ms | 0,4 ms |
| Liste ve ekran | 0,4 ms | 1,4 ms |
| Tek yanıt | 0,1 ms | 0,1 ms |
| Ay süresi (#148 / şimdi) | 392 / 390 ms | 2.228–2.382 / 2.421–2.480 ms |

500 sistemde önerisiz ay da iki sürümde 2.387–2.481 ms arasında oynuyor; fark gürültü içinde. Multiplayer'da günlük fark yalnız değişen satırı taşır: 900 önerilik listede bir ret tek satır gönderdi.

Olağan kayıtlarda toplam ay süresi (#148'e göre): 100 sistemde üç kayıtta +%0,8, +%0,9 ve −%2,0 (12–24 ay); ağır 500 sistemlik kayıtta iki ayrı ölçümde +%0,5 ve +%3,2 (yalnız 4'er ay, örnek az). Hedef +%5 altıydı.

## 5. Geçici değerler

| Değer | Neden | Kesinleşme |
|---|---|---|
| Kültür ekranında 10'ar satır | Yatay telefonda kaydırma kısa kalır | Saha denemesi |
| Kutuda en çok 256 açık sözleşme | Kutunun 512 açık kayıt sınırında savaş ve barış tekliflerine yer kalsın. Fazlası Kültür ekranında durur, yer açılınca kutuya girer | Şirket fazı |
| Misafire en çok 512 açık, 64 kapanmış satır | Ağ yükü; süresi en yakın olanlar gider, kalan sayı yazılır. Yanıt yetkisini sınırlamaz | Şirket fazı |

## 6. Bilinen sınırlar

- Defter satırı devlet başına sınırlı geçmişte tutulur; çok eski sözleşmenin satırları silinince kayıt durur, tutar listesi boş kalır.
- Misafirin defteri son olayları içerir; eski satır görünmeyebilir.
- Eski (#148) kayıtta süren güvence ve teminatların numarası yoktur; iadeleri deftere bağsız yazılır.

## 7. Teknik not

- `economy.js`: `cultureCommit` (sabit liste + mühür), `cultureAs(e,w,fn)` (fn sürerken yazılan defter olayını sözleşmeye bağlar), `cultureAskFind` (yetki), `cultureDeals` (imzacı satırları; aynada `mpSoz`), `cultureBox / cultureBoxSync` (kutu), `cultureDealNote` (tek kart). Yeni ödemeli tür bunları kendiliğinden kullanır; tek seferlik ödemeyi `cultureAs` içinde yap.
- `inbox.js`: tür `sozlesme`, `contractPut / Get / End`. `mirror.js`: `mpSoz` farkı satır kimliğiyle gider (`ops.soz`).

## 8. Açık görevler ve yol haritası

Bu fazda ele alınmayan açık görevler: **Borsa gündemi**, **AI portal gemisi kaynak planlaması**, **kültür yeteneklerinin ekonomik verimliliği**.

[Uygulama planı](KULTUR-V3-KALITE-PLAN0-UYGULAMA-PLANI.md) ve [genel yol planı](../../ILERI-GELISTIRME-PLANI.md) güncellendi. **Sıradaki faz: yabancı sistemlerde şirket kurma** (ev sahibinin izni, saha ayırma, gerçek inşaat gemisi). Sentezler en sonda; multiplayer sohbet askıda.
