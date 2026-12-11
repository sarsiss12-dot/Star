# SAVE8-İLİŞKİ-NaN.0 — Sonuç

## Kaynak ve karar

| Kaynak | Commit |
|---|---|
| PR #107 kanonik kontrolü (K0) | `2b36e7229e93c778900ca1d3aaa6fb055467953a` |
| PR #107 son ürün commit'i | `395697fa425347efae54d5b7b65e3f68debe6e62` |
| Sabit görev başı | `b12dc6e4ac57c78510ecbdacee15536410047a40` |
| Aday ürün ve hedefli testler | `c198ff55c07775777d1a3a93819ae06eec5243ec` |

PR #107'nin ürün ve rapor commit'leri arasında çalışma zamanı aynıdır. Görev commit'i 2b36e72 üzerine görev belgesini ekler. GitHub'da iki başlangıç referansı doğrulandı. Teslim dalı `codex/stars-save8-iliski-nan0`, hedefi `codex/stars-save8-iliski-nan0-gorev`. Oyun `96h10p58 / MP.8.9b57`, Save8 v8, MP paket 4 ve protokol 1. Yayın kapalı. [Sabit görev](../../SAVE8-ILISKI-NAN0.md) · [Taslak PR #108](https://github.com/sarsiss12-dot/Star/pull/108)

**Dar kabul tamamlandı.** 100 sistem / 9 AI / tohum 11'de gün 6690'daki iki geçersiz ilişki yazımı kaynağında düzeltildi. Gün 7230 ve 60 günlük devam kesitindeki Save8/RNG eşitliği doğrulandı. Node ve Chromium karşılaştırmaları yeni bir hata göstermedi. Yalıtılmış CPU tekrarında aday p95 artışı yeniden görülmedi. Önceden bilinen canlı görüş farkı hedef senaryoda yeniden görüldü. Genel Save8 kabulü açık. [K0 ve aday ham ölçümleri](evidence/save8-iliski-nan0/)

## C1 · K0 ve kök neden — TAMAM

K0'da gün 6690'da Bağımsız Kolonyal Lig (Eshdeth I, devlet 12), ay geçişinde `monthTick → economyTick → advanceMonthlyWorld → secessionTick → secede → makeEmpire` çağrı zinciriyle doğuyor. `rel` boş bir nesne. `secede` yaşayan normal devletler için iki yönlü temas ve nötr puan açıyor. Ölü, korsan ve kriz devletlerini atlıyor. `balkanize` aynı iki istisnayı kullanıyor ve kontrollü fikstürde aynı kusura ulaşıyor. Doğal koşudaki doğum `secede` üzerinden. [Doğum izi](evidence/save8-iliski-nan0/dogal/k0-iz.json) · [Ayrılıkçı doğuş](../../economy.js#L2759) · [Bölünme](../../diplomacy.js#L9071)

Devlet 12'nin ilk aylık `aiTurn` turunda Enkaz Avcıları (10, korsan) ve Kadim Açlık (11, kriz) yaşıyor. Temas ve savaş iki yönde kapalı. Devlet 12'nin ilişki anahtarları ilk yazımdan önce 0–9. İlk okuma `undefined`, ilk yazım her iki çiftte de K0 `ai.js:2234` satırında `NaN`. `clamp` karşılaştırmaları `NaN`'yi geçerli sayıya çevirmiyor. Doğal kurulum, ilk temas ve kriz doğumunda ayrı politikalar bulunuyor. Hata ilişki sürüklenmesi bu doğum istisnasını okuduğunda oluşuyor. [İlk yazım ve yığın](evidence/save8-iliski-nan0/dogal/k0-iz.json) · [İlişki nesnesi ve ilk temas](../../main.js#L2797)

Gün 7215,5'te K0 kesintisiz N kolu bellekte `NaN`, R ve R2 `null` tutuyor. `JSON.stringify`, `NaN`'yi `null` yazdığı için o anda dosyalar bayt bayt eşit. İlk ayda `null + 0,3` sonlu sonuç üretince eşitlik gün 7230'da bozuluyor. N'de iki değer `NaN`, R/R2'de ikisi de 0,3. Gün 7260 ve 7275,5'te R/R2 0,6. RNG tüm ölçümlerde eşit. K0 gözlemcili ve çıplak koşu 242 aylık örnekte ve beş N/R/R2 örneğinin tamamında aynı. [Çıplak K0](evidence/save8-iliski-nan0/dogal/k0-yalin.json) · [Gözlemci ve kapsam karşılaştırması](evidence/save8-iliski-nan0/dogal/kapsam.json)

## C2 · Dar düzeltme ve doğal tanık — TAMAM

Mevcut aylık ilişki döngüsü okunan değer sonluysa onu kullanıyor. Eksik veya sonlu olmayan değer için doğum politikasındaki nötr 0 tabanını alıyor ve mevcut savaş −2 / barış +1,2 veya +0,3 sürüklenmesini uyguluyor. Aynı ilişki sınırları ve ölü/kendi devleti istisnası kullanılıyor. Diplomatik temas, savaş, pakt ve izin durumunu atayan kod bu işte değişmedi. Serileştirme veya yükleme adımı müdahale etmiyor. Kayda alan veya RNG çekimi eklenmedi. [Düzeltme](../../ai.js#L2230)

| Gün | K0 N/R/R2, iki ilişki de | Aday N/R/R2, iki ilişki de | Aday ortak Save8 SHA-256 öneki | N/R/R2 RNG |
|---:|---|---|---|---:|
| 7215,5 | NaN / null / null | 5,4 / 5,4 / 5,4 | `76ba1e71ab7c00f3` | −1707075182 |
| 7216 | NaN / null / null | 5,4 / 5,4 / 5,4 | `88775a9a1c3d8cfe` | −1707075182 |
| 7230 | NaN / 0,3 / 0,3 | 5,7 / 5,7 / 5,7 | `6be071c8fdccfa5a` | 989362189 |
| 7260 | NaN / 0,6 / 0,6 | 6,0 / 6,0 / 6,0 | `dbe22efff674b7b9` | 718444801 |
| 7275,5 | NaN / 0,6 / 0,6 | 6,0 / 6,0 / 6,0 | `e8be181092de142c` | 718444801 |

Yuvarlanmış tablonun tam değerleri ve üç kolun ayrı SHA'ları ham JSON'da. Aday ilk yazımda 0,3 üretir. Gün 6689,5'te K0/aday ham kaydı aynı. Gün 7215,5'te K0/aday karşılaştırmasının tek alan farkı iki hedef ilişkidir. 242 aylık RNG, oyuncu enerjisi ve Etki, devlet/filo/cephe sayılarında fark görülmedi. 60 günlük aday devamında N/R/R2 stok ve Etki, filo/cephe içeriği, savaş, temas, ittifak, pakt, sınır geçişi, ticari transit, ambargo ve vasallık özetleri eşit. PR #107 oyuncu tanığında iki AI puanı oyuncuya yansımadı. Adayda da oyuncu ilişkisi hedefli testte değişmedi. [Aday iz](evidence/save8-iliski-nan0/dogal/aday-iz.json) · [K0/aday alan farkı](evidence/save8-iliski-nan0/dogal/kapsam.json) · [Önceki oyuncu tanığı](evidence/save8-genel-onarim0/e2/ulu-11-m240-etki.json)

**Bağımsız görüş farkı.** Adayda gün 7215,5 ve 7216'da N ile R/R2 canlı oyuncu görüşü (`G.vis`) farklı. Gün 7230'da kümeler eşit. K0 oyuncu tanığında beş sistem (5, 13, 73, 82, 84) ve dört yabancı filo yüklenmiş kolda görünüyordu. Adayda ölçülen görüş kümesi farkı ayrı bir açık olarak sürüyor. Bu tanıkta yüklemede `_reach` ve sağlayıcı sensör kümeleri eşit. [Aday ölçümleri](evidence/save8-iliski-nan0/dogal/aday-iz.json) · [Önceki görünürlük tanığı](evidence/save8-genel-onarim0/e2/ulu-11-m240-etki.json)

## C3 · Kontrollü kapsam ve bozuk girdiler — TAMAM

Orta/42 gerçek `balkanize` ve büyük/123 gerçek `secede` çağrısı, araya ölü devlet ve temassız korsan/kriz hedefi konarak sınandı. Kurucu puanı −75/−70, ölü devlet istisnası, iki yönlü temas/savaş, pakt/ambargo, federasyon, vasallık ve oyuncunun hedefe ilişkin puanı korundu. K0'da yalnız eksik iki girdisi nötr hazırlanmış ayrı kontrolle bütün aday Save8 baytları ve RNG eşit. Yapay null, eksik/sparse ilişki, metin ve sonlu olmayan sayı testlerinde geçerli yükleme, aynı stok/RNG ve aylık nötr sürüklenme görüldü. Aday 4 PASS, K0 4 beklenen FAIL. Tarihsel PERF.2 kaynak denetimi yalnız bu tam kod bloğunu eski karşılığıyla kıyaslayabiliyor. [Hedefli test](../../tests/save8_iliski_nan0_test.js) · [Aday](evidence/save8-iliski-nan0/dogal/hedef-aday.log) · [Negatif kontrol](evidence/save8-iliski-nan0/dogal/hedef-k0.log)

## C4–C8 · Kabul durumu

| Kapı | Durum | Kanıt |
|---|---|---|
| C4 Eski v8 | TAMAM | 42/42 yükleme, ikinci yükleme ve 30 gün. Beş arşiv misafir kaydındaki fark yalnız eksik ilişki puanları |
| C5 Doğal matris | TAMAM (ölçüm) | 21 kontrol noktası ve 105 örnek. RNG ve R/R2 baytları 105/105. N/R/R2 baytları 55/105. Kalan farklar aşağıda |
| C6 Chromium | TAMAM (tekrarla) | 14 senaryonun her biri adayda geçti. İlk 99 PASS / 2 FAIL. TD ilk aday 8/10, aday tekrarı 9/10, K0 8/10 ve sınırı koruyan aday tanısı 10/10 |
| C7 Tam Node | TAMAM (karşılaştırma) | Aday 286 paket / 7.114 PASS / 46 tarihsel assertion FAIL / 0 TIMEOUT / 19 NOT RUN |
| C7 CPU | TAMAM (bu değişiklik) | 500/16 p95 −%0,2. 100/9 yalıtılmış p95 −%4,6, A/A +%18,7. Önceki genel CPU kabulü açık |
| C8 Manifest | TAMAM | 19 dosya, manifest girdisinde yalnız `ai.js` SHA değişti |
| C8 Saha | NOT RUN | Fiziksel Android, LAN/WAN ve canlı Render |

[Manifest doğrulaması](evidence/save8-iliski-nan0/verify-release.log)

**Eski kayıtlar.** 45, 100, 200 ve 500 sistemden 42 farklı arşiv dosyasının tamamı K0 ve adayda iki kez açıldı. İlk yüklemede stok ve RNG eşit, iki yükleme sonrası kayıt baytları kararlı, otoriter filo/savaş/konsey/ticaret özeti eşit. 30 gün sonunda tamamında stoklar sonlu ve RNG aynı. 37 dosya K0 ile bayt eşit. Beş tarihsel misafir anlık görüntüsünün laboratuvarda simüle edilen devamında yalnız `emps[].rel[]` alanlarında fark vardı (9 / 9 / 343 / 381 / 342 girdi). Eksik AI ilişkilerini K0 `null` kodlarken aday sonlu sürüklenme yazıyor. İki ürün ilk yüklemede bu beş dosyanın her birinde eşit, 30. günde diğer alanların semantiği de eşit. Tarayıcıda misafirin ayna ve yetki davranışı C6’da ayrıca sınanıyor. Gün 7215,5 gerçek K0 kaydı ilk açılışta aynı baytları verdi ve üç yüklenmiş kol gün 7275,5’te eşit kaldı. Kayda daha önce yazılamayan tarihî NaN süresi bu dosyadan çıkarılamaz. [42 arşiv ölçümü](evidence/save8-iliski-nan0/eski/eski-42.json) · [Beş dosyanın alan farkı](evidence/save8-iliski-nan0/eski/eski-5-fark.json) · [Eski K0 kaydından devam](evidence/save8-iliski-nan0/eski/k0-7215.5-aday.json)

**Hedefli regresyon.** PERF.2 eşdeğerliği 5/5, host arayüzü kayıt bütünlüğü 5/5 ve genel onarımın Save8 paketi 12/12. Sonuncu paketteki negatif kontrol, bilinen ay ortası `_reach` farkını yeniden gösterdi. [PERF.2](evidence/save8-iliski-nan0/hedefli/perf2_equivalence.log) · [Host Save8](evidence/save8-iliski-nan0/hedefli/mp88_host_hash.log) · [Genel onarım testi](evidence/save8-iliski-nan0/hedefli/save8_genel_onarim0.log)

DA ve DB, gerçek Chromium’da yerel relay ile aynı odaya yeniden bağlanma ve Save8’den yeni oda yollarını geçti. DB’de gün ve RNG eşit, iki yükleme kendi arasında kararlı. İlk kayıt ile yeni oda arasında önceki PR #107’de de bulunan tek alan farkı boş `world.council.pariahs` nesnesi. [DA](evidence/save8-iliski-nan0/mp/DA.txt) · [DB](evidence/save8-iliski-nan0/mp/DB.txt) · [DB kayıt farkı](evidence/save8-iliski-nan0/mp/DB-save8-fark.json) · [Misafir dönüş ekranı](evidence/save8-iliski-nan0/mp/DA-donus.png)

I, yerel üretim relay ve iki Chromium misafiriyle 500 sistem / 16 AI üzerinde sekiz dakika koştu. Pencere kapalıyken uzun misafir durması gözlenmedi. Beklemeye yol açan açık pencere uyarı gösterdi. Ayna ve yeni sensör görüşü, gizlilik, arka plana geçiş, yeniden bağlantı ve kayıt sonrası kabul geçti. [I ham günlük](evidence/save8-iliski-nan0/mp/I.txt)

TD ilk 100 sistem koşusunda iki zaman aşımı verdi. TD6 yeni sekmenin katılım önkoşulunu 30 saniyede göremedi. TD8 pakt iptali sonrası misafir formunun beklenen hücre durumunu 5 saniyede göremedi. Aynı koşuda TD7 yeni oda Save8/RNG ve gerçek kargoların tek teslimi geçti. 500 sistem TD, TD6 ve TD8 dahil 10/10 geçti. Aynı sınırlarla aday tekrarı TD6’yı geçti ve TD8’de kaldı (9/10). Sabit K0 iki aynı kontrolü de aynı satırlarda zaman aşımıyla bitirdi (8/10). Üçüncü aday koşusu, 5 saniye sınırını değiştirmeyen salt okunur tanıyla 10/10 geçti ve TD8 formu 3.575 ms’de temizlendi. İlk zaman aşımları K0’da da görüldüğü için yeni gerileme olarak sınıflandırılmadı. Bu koşu, zaman aşımının iç nedenini saptamadı. Ham kanıtlardaki sentetik oda kodları maskelendi, karar ve zamanlar korundu. [TD 100 ilk koşu](evidence/save8-iliski-nan0/mp/TD.txt) · [TD 500](evidence/save8-iliski-nan0/mp/TD500.txt) · [TD aday tekrarı](evidence/save8-iliski-nan0/mp/TD-tekrar-aday.txt) · [TD K0 tekrarı](evidence/save8-iliski-nan0/mp/TD-tekrar-k0.txt) · [TD aday tanısı](evidence/save8-iliski-nan0/mp/TD-tani-aday.txt)

TE ve TE500’de yetkisiz komut ve bozuk kimlik reddedildi. TE4 öncesi ve sonrası Save8 SHA ve RNG eşit. Geçerli hediyede konvoy oluştu. [TE](evidence/save8-iliski-nan0/mp/TE.txt) · [TE500](evidence/save8-iliski-nan0/mp/TE500.txt)

## C5 · Ek doğal galaksiler

100/9 tohum 42’nin 180 aylık kesintisiz K0/aday karşılaştırmasında ilk fark gün 4710. Küllerden Doğan Konfederasyon (11) → Boşluk Akbabaları (10) ilişkisi K0 belleğinde `NaN`, adayda 1,2. Temas ve savaş iki kolda kapalı. Sonraki 23 ay sınırında fark aynı ilişki alanıyla sınırlı ve 180 aylık RNG bütünüyle eşit. N/R/R2 gözleminde ay 120, 180, 204 ve 240’ta kalan Save8 bayt farklarının ayrıştırılan verisinde alan farkı yok. Tohum 123’te adayın beş kontrol noktasında ve 25 örneğinde N/R/R2 Save8 ve RNG eşit. Bu tohumun kesintisiz K0/aday karşılaştırmasında ilk fark gün 1950. Hür Yıldızlar Meclisi (11) → Kızıl Pençe Çetesi (10) ilişkisi K0’da `NaN`, adayda 0,3. Temas ve savaş iki tarafta kapalı. Ölçülen 120 ay sonunda, RNG her ay eşit ve alan farkı yalnız bu ilişki puanı. [42 kesintisiz alan izi](evidence/save8-iliski-nan0/dogal/ek/ulu-42-kapsam.json) · [42 N/R/R2](evidence/save8-iliski-nan0/dogal/ek/ulu-42.json) · [123 N/R/R2](evidence/save8-iliski-nan0/dogal/ek/ulu-123.json) · [123 kesintisiz alan izi](evidence/save8-iliski-nan0/dogal/ek/ulu-123-kapsam.json)

500/16 tohum 42'nin beş kontrol noktası ve 25 örneğinde RNG ve R/R2 baytları eşit. Arşivlenmiş K0 ile karşılaştırılabilen 20 örneğin tamamında, üç kolun her birinin kendi Save8 SHA ve RNG değeri adayda eşit. Ay 180/204/240'taki N/R bayt farkı ayrıştırılmış alan farkı vermedi. Stok/Etki, temas, savaş, pakt, geçiş/transit izinleri, ambargo, vasallık ve filo/cephe imzaları N/R/R2 içinde korundu. [500/16 tohum 42](evidence/save8-iliski-nan0/dogal/ek/s500-42.json)

500/16 tohum 123'ün beş kontrol noktası ve 25 örneğinde de RNG, R/R2 baytları ve ölçülen dünya imzaları eşit. Ay 120'deki K0 N/R bayt farkı adayda kapandı. Ay 180 ve 204'te ayrıştırılmış alan farkı bulunmadı. Ay 240, gün 7230'da K0 arşivindeki üç AI ilişki ayrışması adayda yok. Aynı gün Konsey gündem yaşı (`world.council.campaign.agenda.age`) K0 ve adayda aynı şekilde N=0, R/R2=4. Kalan bayt sırası ve gündem yaşı farkları ayrı Save8 açıklarıdır. [500/16 tohum 123 aday](evidence/save8-iliski-nan0/dogal/ek/s500-123.json) · [500/16 tohum 123 arşiv K0](evidence/save8-genel-onarim0/e2/s500-123.json)

Yeniden koşulan 21 kontrol noktasında görülen N/R veya N/R2 bayt ayrışmaları K0'da 14, adayda 10. Adayın 105 örneğinin 55'inde üç kolun Save8 baytları eşit. R/R2 baytları, üç kolun RNG'si ve karşılaştırılan stok, filo, cephe ve diplomasi imzaları 105/105 eşit. Ayrıştırılmış tek alan farkı yukarıdaki Konsey gündem yaşıdır. [Ek matris](evidence/save8-iliski-nan0/dogal/matris.json) · [Gün 7230 ana tanığı](evidence/save8-iliski-nan0/dogal/aday-iz.json)

## C7 · Node regresyonu

İki kökte Node v24.22.1, 3 işçi ve paket başına 180.000 ms ile aynı komut kullanıldı.

| Motor | Paket | PASS | Assertion FAIL (paket) | TIMEOUT paket | NOT RUN paket | Çalıştırıcı ham FAIL |
|---|---:|---:|---:|---:|---:|---:|
| Taze K0 | 285 | 6.867 | 46 (12) | 7 | 19 | 53 |
| Aday | 286 | 7.114 | 46 (12) | 0 | 19 | 46 |

Adaydaki 46 assertion aynı 12 pakette, aynı hata imzalarıyla kaldı. Yeni assertion FAIL, yeni TIMEOUT veya çıkarılan paket yok. PASS farkının 243'ü K0 zaman aşımına uğrayan yedi paketin adayda tamamlanmasından, 4'ü yeni hedefli paketten geliyor. K0 koşusu diğer ağır testlerle örtüştü. Koşu süreleri ve PASS farkı CPU karşılaştırması olarak kullanılmadı. PR #107’nin 6.699 PASS / 57 FAIL arşivi ayrı tarihsel referans. [K0 özet ve günlük](evidence/save8-iliski-nan0/node/k0-summary.json) · [Aday özet](evidence/save8-iliski-nan0/node/aday-summary.json) · [Aday ham konsol](evidence/save8-iliski-nan0/node/aday-console.txt) · [Aday paket günlükleri](evidence/save8-iliski-nan0/node/aday-paketler.tar.gz) · [Paket farkı](evidence/save8-iliski-nan0/node/fark.json)

## C7 · CPU

Aynı ay 120 arşiv girdilerinde A/A ve dengeli A/B/B/A. Aşağıdaki değerler Node işlem CPU süresi, milisaniye. Her kolda 12 tam ay örneği alındı. İki ölçekte de ay sonu Save8 SHA ve RNG K0/aday eşit.

| Ölçek | K0 → aday medyan ms | K0 → aday p95 ms | A/B medyan / p95 | A/A medyan / p95 |
|---|---:|---:|---:|---:|
| 100 / 9 | 967,7 → 1.033,5 | 1.093,4 → 1.284,9 | +%6,8 / +%17,5 | +%0,5 / +%4,7 |
| 500 / 16 | 4.600,4 → 4.538,1 | 5.163,9 → 5.151,2 | −%1,4 / −%0,2 | +%0,6 / −%2,4 |

100/9 ısıtılmış 10 örneklik tekrarında işlem CPU medyanı −%0,8, p95 +%28,0. A/A +%1,3 p95 farkı verdi. Dahili `aiTurn` çağrı sayısı 10/10 ve medyan süre 191,9 → 192,1 ms. Tek yüksek aday örneğinde ay CPU 1.140,3 ms ve `aiTurn` 417,3 ms. Bu örnek kanıtta tutuldu. Ayrı 24 örneklik ısıtılmış ölçümde işlem CPU medyanı +%0,7, p95 +%1,6. A/A p95 −%4,8. Ana iş parçacığı p95 −%7,4 ve `aiTurn` p95 −%4,9. İlk p95 sıçraması ısıtılmış uzun tekrarda yeniden görülmedi. 100 sistemde eşzamanlı testler sırasında alınan 20 örnekli soğuk VM tekrarında işlem CPU medyanı +%6,2, p95 +%5,5. Soğuk VM dilim profilinde A/A işlem CPU medyanı +%7,1 ve p95 +%6,4 oynadı. A/B +%7,1 ve +%9,0. Ana iş parçacığı A/B p95 +%0,5, `aiTurn` medyanı −%1,0. [Isıtılmış 10 tekrar](evidence/save8-iliski-nan0/cpu/ulu-tekrar.json) · [Isıtılmış 24 tekrar](evidence/save8-iliski-nan0/cpu/ulu-tekrar24.json) · [Soğuk 20 tekrar](evidence/save8-iliski-nan0/cpu/ulu-soguk20.json) · [Soğuk dilim profili](evidence/save8-iliski-nan0/cpu/ulu-soguk-profil.json)

Son 100/9 soğuk VM tekrarında kampanya, Chromium ve Node taramaları kapanmıştı. Aynı kayıt, aynı çekirdek ve her kolda 20 örnek kullanıldı. Dengeli A/B/B/A ayında CPU medyanı 690,8 → 688,9 ms (−%0,3), p95 784,7 → 748,9 ms (−%4,6). A/A medyan +%4,0, p95 +%18,7 oynadı. A/A ve A/B'de ay sonu Save8 ve RNG eşit. Önceki yüksek p95 adayda tekrarlanmadı ve aynı motorun kontrol kollarında benzer oynaklık görüldü. Bu kapsamda tekrarlanabilir bir ilk ay CPU gerilemesi saptanmadı. 500/16 tam ay p95 farkı −%0,2. [Yalıtılmış A/A](evidence/save8-iliski-nan0/cpu/ulu-izole-aa.json) · [Yalıtılmış A/B](evidence/save8-iliski-nan0/cpu/ulu-izole-ab.json) · [İki ölçek A/A](evidence/save8-iliski-nan0/cpu/ay-aa.json) · [İki ölçek A/B](evidence/save8-iliski-nan0/cpu/ay-ab.json)

İlişki döngüsü kaynak düzeyinde ayrıca ölçüldü. 9 ve 16 AI'da normal sentetik ay medyanı sırasıyla 0,58→0,61 µs ve 2,09→2,31 µs. Eksik girdili durumda 0,61→0,70 µs ve 2,12→2,59 µs. Mevcut aylık döngüde bir sonluluk denetimi var. Yeni gezegen taraması veya kare başına işlem yok. [İlişki döngüsü](evidence/save8-iliski-nan0/cpu/iliski.json)

## Açık bulgular

PR #107 genel matriste 48 kontrol noktasının 22'sinde Save8 ayrışması bildirdi. Bu aşamanın ayrı 21 noktalık ölçümünde canlı görüş, `_reach`, Konsey gündem yaşı ve kayıt bayt sırası farkları sürüyor. Multiplayer DB'de ilk kayıt ile yeni oda arasında boş parya nesnesi farkı var. `_incomeDetail` / `e.incNet` için önceki karar gereksinimi açık. Kalıcı alan veya biçim değişikliği ayrı onay gerektirir. D-1 liman görünürlüğü, E-1 süre göstergesi, AFL-1 ticaret tahmini ve genel ilk yükleme/host CPU kabulü önceki kapsamda açık. [PR #107 sonuç raporu](SAVE8-GENEL-ONARIM0-SONUC.md)

100 sistem TD6/TD8 zaman aşımları K0 ve adayda görüldü. Adayın 10/10 tekrarındaki başarıya rağmen dalgalanmanın iç nedeni açık. Tam Node'daki 46 tarihsel assertion FAIL kendi paket günlüklerinde duruyor. [TD kayıtları](evidence/save8-iliski-nan0/mp/) · [Node paket farkı](evidence/save8-iliski-nan0/node/fark.json)

## NOT RUN

- İki Node taramasında 19 tarihsel eşdeğerlik paketi kendi eski `STARS_CONTROL_ROOT` girdisini istiyor. NOT RUN listesi iki özette aynı. [Aday ham konsol](evidence/save8-iliski-nan0/node/aday-console.txt)
- Fiziksel Android, LAN, WAN ve canlı Render.
