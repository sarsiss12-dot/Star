## T1 — Koşular

| Kol | Boyut | Tohum | Ay | Kesim | AI (sonda, ayrılıkçı dahil) | Konsey ayı | Kriz ayı | Sonda savaş çifti | Teslim (tüm) | İlk karar | CPU s |
|---|---|---|---|---|---|---|---|---|---|---|---|
| K0 | s500 | 11 | 240 | yok | 17 | 67 | 178 | 3 | 52 | 155 | 422 |
| K0 | s500 | 123 | 240 | yok | 18 | 66 | 184 | 2 | 649 | 78 | 669 |
| K0 | s500 | 23 | 240 | yok | 21 | 95 | 178 | 2 | 248 | 196 | 452 |
| K0 | s500 | 404 | 240 | yok | 16 | 60 | 167 | 3 | 98 | 321 | 413 |
| K0 | s500 | 42 | 240 | yok | 17 | 100 | 171 | 24 | 23 | 393 | 575 |
| K0 | ulu | 11 | 120 | yok | 9 | 63 | — | 0 | 284 | 4 | 25 |
| K0 | ulu | 123 | 120 | yok | 9 | 65 | — | 0 | 248 | 1 | 27 |
| K0 | ulu | 23 | 120 | yok | 9 | 100 | — | 3 | 198 | 6 | 23 |
| K0 | ulu | 404 | 120 | yok | 10 | 100 | — | 2 | 86 | 13 | 28 |
| K0 | ulu | 42 | 120 | yok | 9 | 76 | — | 0 | 296 | 4 | 32 |
| K1 | s500 | 11 | 240 | yok | 17 | 87 | 178 | 4 | 208 | 107 | 595 |
| K1 | s500 | 123 | 240 | yok | 18 | 61 | 184 | 5 | 279 | 150 | 572 |
| K1 | s500 | 23 | 240 | yok | 16 | 61 | 178 | 4 | 354 | 44 | 485 |
| K1 | s500 | 404 | 240 | yok | 18 | 62 | 167 | 4 | 104 | 224 | 450 |
| K1 | s500 | 42 | 240 | yok | 17 | 100 | 171 | 4 | 172 | 221 | 521 |
| K1 | ulu | 11 | 120 | yok | 10 | 63 | — | 0 | 225 | 4 | 26 |
| K1 | ulu | 123 | 120 | yok | 10 | 94 | — | 0 | 255 | 9 | 31 |
| K1 | ulu | 23 | 120 | yok | 9 | 98 | — | 1 | 189 | 6 | 26 |
| K1 | ulu | 404 | 120 | yok | 10 | 100 | — | 3 | 93 | 11 | 25 |
| K1 | ulu | 42 | 120 | yok | 9 | 64 | — | 0 | 290 | 6 | 29 |

K0 ↔ K1 ilk ayrışma ayı (ay sonu Save8 SHA-256 veya RNG farkı; başlangıç Save8 aynı mı):

| Boyut | Tohum | Başlangıç aynı | İlk farklı ay |
|---|---|---|---|
| s500 | 11 | evet | 11 |
| s500 | 123 | evet | 20 |
| s500 | 23 | evet | 13 |
| s500 | 404 | evet | 40 |
| s500 | 42 | evet | 20 |
| ulu | 11 | evet | 9 |
| ulu | 123 | evet | 7 |
| ulu | 23 | evet | 24 |
| ulu | 404 | evet | 26 |
| ulu | 42 | evet | 11 |

## T2 — Sıklık (dönem × kol; 5 tohum toplamı)

Payda = embargoTick anındaki (çağrı öncesi) AI → temaslı devlet çifti-ayı, korunmamış (ittifak/vasallık/federasyon değil) ve o yönde açık ambargo yok. “İlk kez” = bu yönlü çiftin kampanyadaki ilk AI_INITIAL kararı; “yeniden” = aynı yönlü çiftin sonraki kararları (çoğu kriz kaldırmasından sonra).

| Boyut | Kol | Ay aralığı | Uygun AI-çift-ay | Eşik altında | İlk karar (toplam) | ilk kez / yeniden | ‰ çift-ay | ≥1 ilk karar veren AI / AI | Misillemeye açık | Fiilî misilleme | Misillemeci kendi eşiğinin ÜSTÜNDE | …kaldırma eşiğinin (+18) üstünde | Aynı turda kalkan misilleme | Ters yön zaten AI_INITIAL ile açık | AI_LIFT | CRISIS_LIFT |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ulu | K1 | 1–60 | 2427 | 18 | 18 | 18 / 0 | 7.4 | 14 / 48 | 16 | 16 (100%) | 13 (81%) | 7 (44%) | 1 | 2 | 10 | 0 |
| ulu | K1 | 61–120 | 4201 | 21 | 18 | 16 / 2 | 4.3 | 13 / 48 | 15 | 15 (100%) | 9 (60%) | 4 (27%) | 1 | 3 | 10 | 0 |
| ulu | K0 | 1–60 | 2519 | 15 | 15 | 15 / 0 | 6.0 | 12 / 46 | 13 | 13 (100%) | 10 (77%) | 6 (46%) | 1 | 2 | 7 | 0 |
| ulu | K0 | 61–120 | 3382 | 13 | 13 | 13 / 0 | 3.8 | 9 / 46 | 10 | 10 (100%) | 8 (80%) | 5 (50%) | 1 | 3 | 8 | 0 |
| s500 | K1 | 1–120 | 11740 | 69 | 60 | 54 / 6 | 5.1 | 34 / 86 | 47 | 47 (100%) | 32 (68%) | 11 (23%) | 4 | 10 | 20 | 0 |
| s500 | K1 | 121–240 | 37727 | 725 | 686 | 209 / 477 | 18.2 | 61 / 86 | 237 | 237 (100%) | 159 (67%) | 99 (42%) | 30 | 188 | 134 | 602 |
| s500 | K0 | 1–120 | 11683 | 75 | 68 | 62 / 6 | 5.8 | 38 / 89 | 56 | 56 (100%) | 42 (75%) | 20 (36%) | 7 | 9 | 27 | 0 |
| s500 | K0 | 121–240 | 42909 | 1201 | 1075 | 259 / 816 | 25.1 | 68 / 89 | 375 | 375 (100%) | 190 (51%) | 85 (23%) | 36 | 396 | 128 | 968 |

“≥1 ilk karar veren AI” dönem başına tohum toplamıdır (aynı AI iki tohumda iki kez sayılır); payda tohum başına sondaki AI sayısının toplamı.

### T2b — Kriz dışı aylar (Hiçlik Sürüsü sahnede değil; kriz ayı ve sonraki ay hariç)

| Boyut | Kol | Kriz dışı ay (tohum toplamı) | Uygun AI-çift-ay | Eşik altında | İlk karar | ilk kez / yeniden | ‰ çift-ay | Misillemeye açık / fiilî |
|---|---|---|---|---|---|---|---|---|
| ulu | K1 | 600 | 6628 | 39 | 36 | 34 / 2 | 5.4 | 31 / 31 |
| ulu | K0 | 600 | 5901 | 28 | 28 | 28 / 0 | 4.7 | 23 / 23 |
| s500 | K1 | 873 | 26709 | 169 | 150 | 136 / 14 | 5.6 | 108 / 108 |
| s500 | K0 | 873 | 26850 | 195 | 169 | 146 / 23 | 6.3 | 128 / 128 |

## T3 — Süreler (gün; kapanmış epizot; açık kalanlar sağ sansürlü ayrı)

| Boyut | Kol | Tür | n | kapandı | 0 gün (aynı tur) | medyan | p90 | en çok | açık (sansürlü) | Bitiş sınıfları |
|---|---|---|---|---|---|---|---|---|---|---|
| ulu | K1 | İlk karar (AI_INITIAL) | 36 | 11 | 0 | 780 | 1740 | 1860 | 25 | BIND 7, ACIK 25, AI_LIFT 4 |
| ulu | K1 | Misilleme | 31 | 19 | 2 | 30 | 870 | 1980 | 12 | AI_LIFT 16, ACIK 12, BIND 3 |
| ulu | K1 | İki yön birlikte açık (örtüşme) | 34 | — | — | 480 | 2010 | 3150 | — | ambargolu çift-günlerinin 58%'i iki yönlü, 42%'i tek yönlü (asimetri) |
| ulu | K0 | İlk karar (AI_INITIAL) | 28 | 6 | 0 | 420 | 2400 | 2400 | 22 | DEATH 1, ACIK 22, AI_LIFT 1, BIND 4 |
| ulu | K0 | Misilleme | 23 | 16 | 2 | 30 | 1110 | 2100 | 7 | AI_LIFT 14, DEATH 1, ACIK 7, BIND 1 |
| ulu | K0 | İki yön birlikte açık (örtüşme) | 26 | — | — | 870 | 2790 | 3150 | — | ambargolu çift-günlerinin 63%'i iki yönlü, 37%'i tek yönlü (asimetri) |
| s500 | K1 | İlk karar (AI_INITIAL) | 746 | 577 | 121 | 90 | 1440 | 4770 | 169 | BIND 45, AI_LIFT 23, CRISIS_LIFT 508, ACIK 169, DEATH 1 |
| s500 | K1 | Misilleme | 284 | 256 | 62 | 30 | 1020 | 4530 | 28 | AI_LIFT 131, BIND 28, CRISIS_LIFT 94, ACIK 28, DEATH 3 |
| s500 | K1 | İki yön birlikte açık (örtüşme) | 394 | — | — | 90 | 1410 | 4260 | — | ambargolu çift-günlerinin 46%'i iki yönlü, 54%'i tek yönlü (asimetri) |
| s500 | K0 | İlk karar (AI_INITIAL) | 1143 | 933 | 188 | 90 | 720 | 4950 | 210 | DEATH 8, AI_LIFT 20, CRISIS_LIFT 804, BIND 101, ACIK 210 |
| s500 | K0 | Misilleme | 431 | 378 | 99 | 30 | 660 | 5100 | 53 | AI_LIFT 135, CRISIS_LIFT 164, BIND 74, ACIK 53, DEATH 5 |
| s500 | K0 | İki yön birlikte açık (örtüşme) | 648 | — | — | 60 | 960 | 4950 | — | ambargolu çift-günlerinin 50%'i iki yönlü, 50%'i tek yönlü (asimetri) |

### T3b — Aynı yönlü çiftte yeniden ambargo döngüsü

| Boyut | Kol | Yönlü çift (≥1 ilk karar) | ≥2 karar alan çift | çift başına en çok | Önceki epizot CRISIS_LIFT ile bitti (n; gün medyan / p90) | AI_LIFT ile bitti | Diğer |
|---|---|---|---|---|---|---|---|
| ulu | K1 | 34 | 2 | 2 | 0 | 5 (210/570/2040/1350 ; 210/570/2040/1350) | BIND 2 |
| ulu | K0 | 28 | 0 | 1 | 0 | 5 (150/30/2370/1680 ; 150/30/2370/1680) | 0 |
| s500 | K1 | 263 | 143 | 11 | 509 (30/30/30/30/30 ; 30/30/30/30/30) | 35 (600/450/510/1320/480 ; 1500/630/510/1860/1560) | BIND 26 |
| s500 | K0 | 321 | 194 | 17 | 820 (30/30/30/30/30 ; 30/30/30/30/30) | 36 (360/900/540/210/390 ; 1500/2250/1980/990/630) | BIND 75 |

Gün medyan / p90 tohum başına listelenir (tohumlar “/” ile).


## T4 — İlk kararın bağlamı (olay başına; tüm koşular)

| Boyut | Kol | İlk karar | hedef insan | savaşta | parya (taraf) | kaçakçılık | kriz | önceden zaten engelli | önce pakt (en az bir yön) | pakt kırıldı | geçerli izin (en az bir yön) | açık düzenli sözleşme | yolda konvoy | önceki 90 g gerçek teslim (iki yön) | “çalışan ticaret” |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ulu | K1 | 36 | 0 | 1 | 0 | 2 | 0 | 5 | 15 | 15 | 0 | 0 | 0 | 2 | 2 |
| ulu | K0 | 28 | 0 | 0 | 0 | 1 | 0 | 4 | 5 | 5 | 0 | 1 | 1 | 1 | 1 |
| s500 | K1 | 746 | 0 | 33 | 195 | 183 | 595 | 333 | 142 | 142 | 0 | 3 | 2 | 3 | 3 |
| s500 | K0 | 1143 | 1 | 43 | 227 | 300 | 974 | 510 | 190 | 190 | 0 | 4 | 2 | 8 | 8 |

## T5 — Ambargocunun kendi ithalatı (yalnız “çalışan ticaret” olayları; GÖZLENEN teslim makbuzu, karşı-olgusal değil)

Ön = olaydan önceki 90 gün hedeften ambargocuya teslim; Son = olaydan sonraki pencerede aynı yön; “tüm” = ambargocunun herkesten aldığı teslim sayısı (ikame). Sağ sansürlü pencere “s”.

| Koşu | Ay | a→b (mizaç) | t(a→b) / t(b→a) | Ön 90 g: hedeften gelen (adet; mal) | ambargocudan giden | Son 30 / 90 / 180 g hedeften gelen | Son 90 g tüm ithalat (ön 90 g) | Ticaret çarpanı önce → +3 ay | dış bağlantı | lüks ithal (adet) | Pakt yeniden (gün) | İlk yeni teslim (gün) | İki yön temiz (ay) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| K0 s500/123 | 162 | 1→3 (yayilmaci/yayilmaci) | -49.7 / 16.6 | 1; {ala:10} | 1 | 0 / 0 / 0 | 0 (1) | 1.8938 → 1.6247 | 133 → 72 | 0 → 0 | 990 | 1064 | 33 |
| K0 s500/123 | 228 | 11→7 (yayilmaci/tuccar) | -71.2 / -52.6 | 1; {yiy:57} | 0 | 0 / 0 / 0 | 0 (1) | 1.9977 → 1.996 | 288 → 262 | 5 → 5 | 150 | yok | yok |
| K0 s500/23 | 135 | 6→10 (yayilmaci/militarist) | -52.9 / -49.9 | 1; {tuk:16} | 1 | 0 / 0 / 0 | 0 (1) | 1.0674 → 0.3063 | 20 → 2 | 0 → 0 | 360 | yok | 37 |
| K0 s500/404 | 107 | 7→9 (militarist/tuccar) | -100 / -100 | 2; {ala:30} | 2 | 0 / 1 / 1 | 2 (4) | 1.0008 → 1.0414 | 18 → 20 | 1 → 1 | 150 | 59 | 1 |
| K0 s500/404 | 110 | 7→9 (militarist/tuccar) | -100 / -100 | 1; {ala:15} | 1 | 0 / 0 / 0 | 2 (2) | 1.0414 → 1.0414 | 20 → 20 | 1 → 2 | 60 | 299 | 2 |
| K0 s500/404 | 129 | 7→9 (militarist/tuccar) | -100 / -100 | 1; {ala:16} | 1 | 0 / 0 / 1 | 0 (3) | 1.2674 → 1.2205 | 33 → 30 | 2 → 2 | 90 | 119 | 2 |
| K0 s500/404 | 135 | 7→9 (militarist/tuccar) | -100 / -100 | 1; {ala:16} | 1 | 0 / 0 / 0 | 0 (1) | 1.353 → 1.3256 | 39 → 37 | 2 → 2 | 180 | yok | 0 |
| K0 s500/42 | 201 | 1→11 (yayilmaci/yayilmaci) | -68.1 / -100 | 1; {yiy:14} | 1 | 0 / 1 / 1 | 1 (1) | 0.9221 → 1.0479 | 5 → 9 | 0 → 0 | 30 | 48 | yok |
| K0 ulu/123 | 45 | 3→6 (yayilmaci/tuccar) | -40.4 / 21 | 1; {tuk:16} | 1 | 0 / 1 / 1 | 1 (1) | 0.3229 → 0.3263 | 2 → 2 | 0 → 0 | 60 | 77 | yok |
| K1 s500/404 | 86 | 7→9 (militarist/tuccar) | -100 / -75.7 | 1; {ala:16} | 1 | 0 / 0 / 1 | 1 (2) | 0.8688 → 0.5797 | 16 → 9 | 0 → 0 | 90 | 165 | 1 |
| K1 s500/404 | 101 | 7→9 (militarist/tuccar) | -100 / -100 | 1; {tuk:16} | 1 | 0 / 0 / 0 | 1 (2) | 1.0145 → 0.6925 | 20 → 9 | 0 → 1 | 90 | 195 | 1 |
| K1 s500/42 | 73 | 10→13 (kriminal/pasifist) | -40.8 / -28.8 | 1; {min:16} | 1 | 0 / 0 / 0 | 0 (2) | 1.4739 → 0.8371 | 33 → 4 | 0 → 0 | 960 | yok | 137 |
| K1 ulu/123 | 36 | 3→6 (yayilmaci/tuccar) | -44.9 / 19.5 | 2; {ene:32} | 2 | 0 / 0 / 0 | 0 (2) | 0.3715 → 0.2192 | 5 → 1 | 0 → 0 | 1320 | 1697 | 58 |
| K1 ulu/123 | 91 | 7→9 (militarist/kriminal) | -52.1 / -56 | 2; {ala:32} | 2 | 0 / 0 / 0 | 0 (3) | 1.2205 → 0.3292 | 34 → 5 | 4 → 1 | 90 | yok | 2 |

## T6 — Pakt / izin geri dönüş sırası (paktı kıran ilk kararlar)

| Boyut | Kol | Paktı kıran karar | İki yön temizlendi (gözlem içinde) | …temizlenmeden yeniden ambargo | Pakt yeniden kuruldu | pakt ≤ temizlik+90 g | İlk yeni gerçek teslim | Temizlikte izin kaydı geçerli | Temizlik ay farkı medyan / p90 | Pakt gün medyan | Teslim gün medyan | pakt notları (agreed / rejected / unavailable / player-pending) | pakt eksikken “trade-existing” ay |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ulu | K1 | 15 | 4 | 0 | 10 | 4 | 5 | 0 | 31 / 58 | 240 | 1697 | 1 / 0 / 0 / 0 | 0 |
| ulu | K0 | 5 | 0 | 0 | 4 | 0 | 2 | 0 | — / — | 510 | 980 | 2 / 0 / 0 / 0 | 0 |
| s500 | K1 | 142 | 103 | 31 | 112 | 77 | 11 | 0 | 7 / 76 | 180 | 1548 | 1 / 0 / 0 / 0 | 11 |
| s500 | K0 | 190 | 138 | 55 | 150 | 96 | 10 | 0 | 6 / 30 | 180 | 582 | 1 / 0 / 0 / 0 | 1 |

## T7 — Hedefin güveni ve ilişki etkisi (ilk karar + misilleme)

| Boyut | Kol | İlk karar (hedef AI) | Hedefin güven düşüşü medyan | hedefin rel düşüşü | Misilleme | misillemecinin güveni (misilleme anı) medyan | misillemecinin eşiği | ambargocunun rel düşüşü (misillemeden) medyan |
|---|---|---|---|---|---|---|---|---|
| ulu | K1 | 36 | 22.1 | 12 | 31 | -33.1 | -40/-60/-35 | 12 |
| ulu | K0 | 28 | 22.1 | 12 | 23 | -27.3 | -40/-60/-35 | 12 |
| s500 | K1 | 746 | 9.6 | 12 | 284 | -33.8 | -40/-60/-35 | 12 |
| s500 | K0 | 1142 | 9.5 | 12 | 431 | -42.3 | -40/-35/-60 | 12 |
