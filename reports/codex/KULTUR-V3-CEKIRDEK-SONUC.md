# KÜLTÜR-V3-ÇEKİRDEK — ortak altyapı ve ilk İnşaat dilimi

25 Aralık 2026 · Sonuç: **KISMEN**. Çekirdek ve dört düğümlük ilk dilim teknik testlerden geçti. Tasarımdaki sayılar henüz öneri; kullanıcı onayı, denge ve saha kabulü açık.

| Kaynak | Değer |
| --- | --- |
| Taban | PR #134, `6a2cf0365eb046d664152f64cf1ee419bc37748c` |
| Görev belgesi | `d28cd565`; tabandan tek farkı görev dosyası |
| Tasarım | dal `codex/stars-kultur-medeniyet-v3-belge`, commit `4c3bdc2737e3a58f39b45f7586d8bbcd0dc6790b` (12 Aralık 2026) |
| Kodun ve kanıtın doğrulanan commit'i | `045f2da3` |
| Kimlik | `96h10p58m2sb1` / `stars-v96h10p58m2sb1` / `MP.8.9b57m2sb1` / Save8 v8 / MP5 yazıcı, MP4+MP5 okuyucu / protokol 1 |
| Dal | `codex/stars-kultur-v3-cekirdek` |

Kimlik değişmedi, çünkü sb1 adayı hiç yayınlanmadı. Manifest yalnız değişen çalışma zamanı dosyalarının özetini yeniledi. ZIP yok. `research/mp0`, `mp1` ve `mp6` de değişti: host ve misafirler aynı kaynaktan çalışmalı.

## Karar özeti

| Bölüm | Karar | Dayanak |
| --- | --- | --- |
| Tasarım kapısı | PASS | Tasarım bulundu; 6 / 13 / 77 / 15 / 13 sayıları birebir |
| Katalog ve doğrulayıcı | PASS | Katalog tasarım belgesinden çıkarıldı ve test her koşuda karşılaştırıyor |
| Puan, satın alma, kilitler | PASS (teknik) | 16/0 |
| Dikey dilim: İnşaat, dört düğüm | PASS (teknik) | Motor, gerçek dokunma, host + iki misafir |
| Kalan 73 düğüm, 15 sentez | Ertelendi | Ekranda "Hazır değil", satın alınamaz |
| Kültür kapalı dünya | PASS | #134 ile Save8 ve RNG her ay aynı |
| N = R = R2 | PASS | 100 ve 500 sistem, etkin kültür |
| Performans | PASS | 500 sistemde ay ve ayna farkı A/A düzeyinde |
| Denge, AI kullanımı | Yapılmadı | Sonraki fazlar |
| Android, LAN/WAN, Render, özel gerçek kayıtlar | NOT RUN | Bu ortamda yok |

## 1. Tasarım

Belgeler: `reports/codex/KULTUR-MEDENIYET-V3-SONUC.md` ve `reports/codex/kultur-medeniyet-v3/00…12`, yukarıdaki commit'te. `research/kultur-v3-cekirdek/katalog-cikar.cjs` kataloğu bu commit'ten okur: 6 ağaç, 13 uzmanlaşma, 77 düğüm, 15 sentez, 13 nihai güç.

Tasarımda üç tür ifade var: KESİNLEŞMİŞ, ÖNERİ ve AÇIK KARAR. Kesinleşenler kurallardır (altı yol, en çok iki ana yol, yol başına bir uzmanlık, ödeme hemen ve etki süre sonunda, habitatın İnşaat'a bağlı olması). **Bütün puan bedelleri, süreler ve gelir formülü öneridir.** Bu yüzden sistem yeni oyunda varsayılan **kapalı** ve "deneysel" etiketli bir ayar oldu. Tasarımın ilk pilot önerisi de "yeni ve açıkça etkinleştirilen dünyalar".

### Çelişkiler ve seçilen yol

| Konu | Tasarım | Mevcut oyun | Bu fazda |
| --- | --- | --- | --- |
| Habitat bedeli | 540 mineral, 180 alaşım | 340 / 90, sonradan onaylandı | 340 / 90 korundu |
| Habitat gideri ve kapasite | 14 enerji/ay, kapasite 7, 3 bina yeri | ek gider yok, kapasite 5 | Oyundaki korundu |
| İlk pilot | Ekonomi, Ticari Ağ | — | İnşaat; görev habitat kilidini istiyor |
| Modül taşıma | Taşınan tek parça | Ayrı taşıma sistemi yok | Modül iskelede doğrudan İnşaat Gemisine yüklenir |
| AI | Aynı kural ve kaynak | — | AI puan biriktirir, satın almaz |

### Eski sistemlerle ilişki

- Eski etik, gelenek ve civic sistemi değişmedi. Dönüşüm yapılmadı.
- `habitatAccess` #117'den beri herkese kapalıydı. Şimdi yalnız kültür açık dünyada ve IY1 benimsenince açılır. `t_habitat` araştırması ayrıca gerekir.
- Kurulu habitatlar ve eski kayıtlar aynen çalışır.
- Yedi özel materyal bu dilimde harcanmaz; tasarım bu dört düğüm için istemiyor.
- Mal, enerji ve alaşım harcamaları mevcut ekonomi defterine yazılır.

## 2. Uygulanan kurallar

**Puan.** Aylık gelir 4 + olgun koloni payı (en çok 4) + nüfus payı (en çok 4). Olgun koloni: en az 3 nüfus, 40 istikrar, 12 ay egemenlik; başkent beklemez. İlk kez 2, 5 ve 10 olgun koloniye ulaşınca birer defa 8 puan. Diğer yedi olay ödülü ertelendi.

**Satın alma.** Tek yol `cultureAdopt`. Puan hemen düşer, etki süre sonunda açılır. Eksik önkoşul, yetersiz puan, uygulanmamış düğüm, eski ekrandan gelen emir ve çift emir reddedilir; ret hiçbir şeyi değiştirmez. Alım geri alınamaz, onay adımı bunu söyler.

| Düğüm | Puan / süre | Gerçek etki |
| --- | --- | --- |
| I0 Kamu İşleri | 40 / 6 ay | Uzaktan inşaatta sahip, ulaşım, enerji ve süre tahmini |
| I1 Modüler Yapı | 60 / 3 ay | Montaj İskelesi (200 mineral, 65 alaşım, 8 ay, 5 enerji/ay) ve 60 / 20'lik Modül; bir projenin bedelinden düşer |
| IY0 Yörünge Yerleşimleri | 90 / 6 ay | Yörünge Etüdü: İnşaat Gemisi, 45 enerji, 30 gün |
| IY1 Yaşam Destek Modülü | 75 / 3 ay | Habitat: araştırma, etüt, yerinde İnşaat Gemisi ve 12 ay. Gemi ayrılırsa iş bekler |

Zincir 265 puan ve en az 18 ay sürer. Başlangıç geliri 6 olduğu için puanı biriktirmek yaklaşık 44 ay alır. Bu hesap; doğal bir oyunda zincirin sonuna kadar gidilmedi.

**Kayıt.** Yeni alan yalnız kültür açık dünyada: `cfg.culture`, `e.culture` ve modül taşıyan gemide `mod`. Kayıtta alan yoksa kültür kapalıdır. Bozuk kültür kaydı reddedilir, açık dünya değişmez.

**Performans.** Aylık adım yalnız gelir ve sıradaki işlere bakar. Bütün katalog her tikte taranmaz.

## 3. Arayüz

Araç sütununda Kültür düğmesi, üst çubukta puan ve gelir. Ekranda altı ağaç ve sentez sekmesi, düğüm durumu, önkoşul, bedel, etki ve kilit nedeni var. Uygulanmamış düğümler kesik çizgili ve "Hazır değil" yazılı; satın alma düğmeleri yok. Kültür kapalıysa hiçbiri görünmez.

Gerçek Chromium, dokunma, 800×360 ve 844×390: **14/0**. İlk koşu 8/6 idi. Bunlardan biri ürün hatasıydı: kültür kapalı dünyaya geçince düğme görünür kalıyordu, düzeltildi. Diğerleri testin kendi sırasındandı.

## 4. Multiplayer (yerel)

Kararı host verir. Misafir düğüm, modül, etüt ve habitat için komut gönderir; sonucu host onayından sonra görür. Bir oyuncu başka devletin kültür puanını, işlerini ve bildirimlerini almaz. Kültür ayarı lobide görünür.

| Senaryo | 100 sistem / 9 AI | 500 sistem / 16 AI |
| --- | --- | --- |
| `KV`: lobi, satın alma, çift emir, gizlilik, zincir, kayıttan yeni oda | 6/0 | 6/0 |
| `HK`: kültür kapalıyken habitat kilidi, söküm, röle | 10/0 | tekrar edilmedi |

`KV` ilk gerçek koşusunda kayıt adımında FAIL verdi. Habitat işareti misafire hiç gönderilmiyordu; misafir habitatta bina yeri sayısını yanlış hesaplardı. `mirror.js` düzeltildi, yalnız görünen gezegenler için gönderiliyor.

`KV` ve arayüz testlerinde puan ve mal testin başında verildi. Doğal puan birikimi ayrı testte ölçüldü.

Kültür açık bir oda, bu sürümden eski bir host'ta açılamaz. Eski paketler bu sürümde açılır.

## 5. Kabul ölçümleri

| Denetim | Kapsam | Sonuç |
| --- | --- | --- |
| Çekirdek paketi | katalog, puan, kilitler, zincir, kayıt | 16/0 |
| Kültür kapalı ≡ #134 | 100 sistem iki tohum 24 ay, 500 sistem 6 ay; Save8 ve RNG her ay | PASS |
| Kültür açık, seçim yok | 12 ay; kapalı dünyadan yalnız kültür alanları farklı, RNG aynı | PASS |
| Puan defteri | doğal galaksi, 100 ve 500 sistem | fark 0 |
| N = R = R2 | 100 sistem 360 gün, 500 sistem 180 gün; sentetik kayıt, yarım işler dahil | PASS |
| MP çekirdeği | 7 vaka | 7/0 |

### 500 sistem maliyeti

Geç oyun kaydı (gün 7.200), Node, aynı süreç, dönüşümlü sıra, 16 ay ölçümü ve 48 ayna ölçümü.

| Ölçüm | #134 | #134 tekrar (A/A) | Kültür kapalı | Kültür açık |
| --- | ---: | ---: | ---: | ---: |
| Ay hesabı ortanca (ms) | 9.395 | 9.462 | 9.438 | 9.448 |
| Ay hesabı p95 (ms) | 9.553 | 9.583 | 9.557 | 9.571 |
| İki misafir aynası ortanca (ms) | 26,8 | 27,2 | 27,2 | 27,2 |
| İki misafir aynası p95 (ms) | 30,3 | 30,4 | 30,4 | 30,7 |
| Ayna boyutu (karakter) | 791.093 | aynı | aynı | 791.565 |

Kültür adımının kendisi ayda 2–3 ms. Farklar aynı kodun kendisiyle farkından büyük değil. 500 sistemde ay dönümündeki 2–3 saniyelik ekran donması önceki fazdan beri var; bu fazdan gelmiyor ve çözülmedi. Gerçek cihaz ve kare süresi ölçülmedi.

### Tam Node koşusu

331 paket: 7.467 geçen, 108 kalan. Kalan paketler #134 tabanında da koşuldu: 104. Dört yeni FAIL'in nedeni test fikstürüydü: "eski kayıttaki habitat" artık süreli olan inşaat yolundan kuruluyordu. Fikstür motorun aynı yerleştirme işlevine bağlandı, beklentiler değişmedi, dördü de geçti. Kalan 104 FAIL iki sürümde vaka vaka aynı. Bunlar eski ve bu fazda ele alınmadı.

`uzay_altyapi0_a4` yapı listesi beklentisine Montaj İskelesi eklendi: 26/0.

## 6. Açık kararlar (kullanıcıda)

1. Puan geliri, düğüm bedelleri ve süreler: öneri değerleri onaylanacak mı?
2. Habitat 340 / 90 olarak mı kalsın, tasarımdaki 540 / 180, aylık 14 enerji ve kapasite 7 mi?
3. Alımlar geri alınamaz kalsın mı?
4. Leviathan, warp ve uzak silahların kapsamı; kamusal diplomasi ile gizlilik sınırı; stratejik kaynak kapalıyken ek bedeller. Bunlar kalan ağaçlardan önce karar ister.

## 7. Ertelenenler ve çalıştırılmayanlar

- 73 düğüm, 13 nihai güç, 15 sentez ve yedi olay ödülü.
- AI satın alma ve habitat stratejisi. Kültür açık oyunda insan oyuncu bu dilimde AI'ya göre avantajlıdır.
- Uzak misafire kültür sonuçları kısa bildirim olarak gider; karar kartı yok.
- NOT RUN: fiziksel Android, LAN/WAN, Render, uzun saha oturumu, özel oyuncu kayıtları (2240.08, 2263.02, 2229.06), kare süresi.
- NOT PROVEN: doğal bir kampanyada zincirin puan biriktirerek tamamlanması ve denge.

## 8. 80 maddelik pano

Pano başka bir görev dalında olduğu için o dala yazılmadı. Uygulanabilir fark: [`KULTUR-V3-CEKIRDEK-PANO-FARKI.md`](KULTUR-V3-CEKIRDEK-PANO-FARKI.md). Önerilen sayım 64 Teknik PASS, 15 Koşullu, 1 Açık olarak kalır.

## 9. Dosyalar

- Motor: `economy.js` (`KÜLTÜR-V3-ÇEKİRDEK` bloğu), `main.js`, `construction.js`. Arayüz: `ui.js`, `archive-ui.js`, `index.html`.
- Testler: `tests/kultur_v3_cekirdek_test.js`, `tests/kultur_v3_cekirdek_mp_test.js`, `tests/browser-kultur-v3-cekirdek-sp.cjs`, `MP8_SCEN=KV` (`MP8_KV500=1` → 500 sistem).
- Araçlar: `research/kultur-v3-cekirdek/` (`katalog-cikar`, `etkin-kayit`, `perf`).
- Ham kanıt: [`evidence/kultur-v3-cekirdek/`](evidence/kultur-v3-cekirdek/).

Main merge, Render dağıtımı, yayın ve ücretli işlem yapılmadı.

Sıradaki faz: **KÜLTÜR-V3-AĞAÇLAR**. Ardından sentezler, AI ve dengeleme. Multiplayer sohbet askıda.
