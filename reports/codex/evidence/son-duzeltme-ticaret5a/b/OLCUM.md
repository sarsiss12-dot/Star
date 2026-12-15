# SON-DÜZELTME-TİCARET5A · B — doğal devam ölçümü (gözlemci salt okur)

Üretici: `research/son-duzeltme-ticaret5a/gozlem.cjs` + `kos.sh`, özet `ozet.cjs`. Kayıtlar #119 doğal kampanya son kayıtları (100: ay 240, 500: ay 300); K0 kökünde kısa doğal devam. Kontrollü fikstür değil, ama yalnız 12–24 ay.

## 1. Gözlemci açık / kapalı (A/A)

| Kayıt | Ay | Eşit | İlk fark | Son iz |
|---|---|---|---|---|
| h100-11 | 24 | PASS | — | `77012f9832943a4b:1552683132` |
| h100-404 | 24 | PASS | — | `22b3d24ac78a8827:-306323754` |
| h500-123 | 12 | PASS | — | `0f7134384f5fefa4:-101454502` |

## 2. aiTerms terimleri ve bağlayıcı sınır

| Kayıt | Ay | AI | aiTerms çağrı / terim | v p50/p95/max | v=16 | Bağlayıcı bileşen (iki taraf) | İhtiyaç·dönem p50/p95/max | İhtiyaç >16 olan terim |
|---|---|---|---|---|---|---|---|---|
| h100-11 | 24 | 11 | 26 / 14 | 15.7 / 16 / 16 | 6 | t16 28 | 7.6 / 22.5 / 31.5 | 3 |
| h100-123 | 24 | 11 | 36 / 36 | 16 / 16 / 16 | 35 | t16 71, exp 1 | 20.5 / 67.5 / 69 | 31 |
| h100-404 | 24 | 10 | 20 / 20 | 16 / 16 / 16 | 17 | t16 40 | 16.5 / 41.2 / 58.7 | 10 |
| h500-123 | 12 | 17 | 9 / 8 | 13.4 / 16 / 16 | 3 | t16 16 | 20 / 44.6 / 44.6 | 5 |
| h500-404 | 12 | 17 | 4 / 3 | 16 / 16 / 16 | 3 | t16 6 | 7.6 / 13.1 / 13.1 | 0 |

Bileşenler: `t16` sabit tavan, `cap` hat kapasitesi, `exp` ihraç payı·dönem, `sr` stok−rezerv. İhtiyaç = max(alıcının ihtiyacı·dönem, ödeme alıcısının ihtiyacı·dönem / oran).

## 3. Karşı-olgusal sefer miktarı (salt aritmetik; dünya değişmedi)

`over` = miktar >16 ve > 1,25 × ihtiyaç olan terim sayısı / ihtiyaç üstü toplam fazla birim.

| Kayıt | K0 v | T32 | T64 | C (16/ay) | Dleg | D (önerilen) | Tavansız |
|---|---|---|---|---|---|---|---|
| h100-11 | 15.7 / 16 / 16 · over 0/0 | 31.5 / 32 / 32 · ≥50 0 · ≥100 0 · over 13/146 | 48 / 55.8 / 57.5 · ≥50 3 · ≥100 0 · over 14/374 | 32 / 55.8 / 57.5 · ≥50 2 · ≥100 0 · over 14/244 | 16 / 16 / 16 · ≥50 0 · ≥100 0 · over 0/0 | 16 / 29 / 40 · ≥50 0 · ≥100 0 · over 5/3 | 48 / 55.8 / 57.5 · ≥50 3 · ≥100 0 · over 14/374 |
| h100-123 | 16 / 16 / 16 · over 0/0 | 32 / 32 / 32 · ≥50 0 · ≥100 0 · over 21/212 | 43 / 54 / 64 · ≥50 6 · ≥100 0 · over 24/452 | 41 / 54 / 77 · ≥50 6 · ≥100 0 · over 23/436 | 16 / 27 / 43.9 · ≥50 0 · ≥100 0 · over 0/0 | 26 / 46 / 51 · ≥50 1 · ≥100 0 · over 20/13 | 43 / 54 / 77 · ≥50 6 · ≥100 0 · over 24/468 |
| h100-404 | 16 / 16 / 16 · over 0/0 | 32 / 32 / 32 · ≥50 0 · ≥100 0 · over 14/175 | 49 / 53 / 53 · ≥50 7 · ≥100 0 · over 18/461 | 32 / 53 / 53 · ≥50 7 · ≥100 0 · over 18/282 | 16 / 16 / 28 · ≥50 0 · ≥100 0 · over 0/0 | 21 / 50.9 / 53 · ≥50 2 · ≥100 0 · over 10/4 | 49 / 53 / 53 · ≥50 7 · ≥100 0 · over 18/461 |
| h500-123 | 13.4 / 16 / 16 · over 0/0 | 26.9 / 32 / 32 · ≥50 0 · ≥100 0 · over 5/34 | 53.9 / 64 / 64 · ≥50 4 · ≥100 0 · over 7/172 | 33.4 / 71 / 71 · ≥50 3 · ≥100 0 · over 6/130 | 13.4 / 19.2 / 19.2 · ≥50 0 · ≥100 0 · over 0/0 | 24 / 37 / 37 · ≥50 0 · ≥100 0 · over 5/3 | 60 / 76.6 / 76.6 · ≥50 4 · ≥100 0 · over 7/211 |
| h500-404 | 16 / 16 / 16 · over 0/0 | 32 / 32 / 32 · ≥50 0 · ≥100 0 · over 3/41 | 32 / 64 / 64 · ≥50 1 · ≥100 0 · over 3/73 | 32 / 88 / 88 · ≥50 1 · ≥100 0 · over 3/97 | 16 / 16 / 16 · ≥50 0 · ≥100 0 · over 0/0 | 16 / 17 / 17 · ≥50 0 · ≥100 0 · over 1/1 | 32 / 88 / 88 · ≥50 1 · ≥100 0 · over 3/97 |

## 4. Sözleşme sayısı, kesinti, sevk, teslim

| Kayıt | Uygun AI-ay / işlenen | created≥4 kesintili ay (aç kalan AI) | Yeni sözleşme/ay p50/max | Yeni (tür) | Kapanış süre / iptal | Açık sözleşme p50/max | Yolda konvoy p50/max | Açık normal bacak aylık hız p50/max | Sevk sonucu |
|---|---|---|---|---|---|---|---|---|---|
| h100-11 | 242 / 242 | 0/24 (0) | 0 / 3 | aiai-strat 9, aiai 8 | 5 / 0 | 4 / 7 | 6 / 10 | 40.4 / 77.8 | yuklendi 38; bekliyor:Önceki karşılıklı sefer tamamlanıyor 61 |
| h100-123 | 264 / 264 | 0/24 (0) | 0 / 2 | aiai 7 | 2 / 0 | 1 / 6 | 4 / 12 | 5 / 49.5 | bekliyor:Önceki karşılıklı sefer tamamlanıyor 189; yuklendi 11 |
| h100-404 | 240 / 240 | 0/24 (0) | 0 / 2 | aiai-strat 6, aiai 4 | 3 / 0 | 2 / 2 | 3 / 5 | 19.1 / 19.1 | yuklendi 21 |
| h500-123 | 204 / 204 | 0/12 (0) | 2 / 5 | aiai-strat 5, borsa-strat 11, borsa 2, aiai 6 | 12 / 0 | 7 / 12 | 13 / 15 | 84.2 / 135.5 | bekliyor:Önceki karşılıklı sefer tamamlanıyor 580; yuklendi 51 |
| h500-404 | 204 / 204 | 0/12 (0) | 0 / 1 | aiai-strat 4, aiai 1 | 0 / 0 | 0 / 1 | 1 / 2 | 0 / 9.4 | yuklendi 4 |

## 5. Kaynak başına teslim, kayıp, korunum, enerji

| Kayıt | Yüklenen (ene/min/yiy/ala/tuk) | Teslim | Kayıp | Korunum farkı en çok | AI enerji geliri ilk → son | Negatif enerjili AI en çok | İhtiyacı>0 AI ort. (ene/min/yiy/ala/tuk) | Terim kaynağı (ene/min/yiy/ala/tuk) |
|---|---|---|---|---|---|---|---|---|
| h100-11 | 320 / 312 / 0 / 59 / 117 | 320 / 278 / 0 / 58 / 65 | 16 / 11 / 0 / 0 / 0 | 0 | 6368 → 6495 | 2 | 0.6 / 1.2 / 0.7 / 1.8 / 1.1 | 6 / 1 / 0 / 2 / 5 |
| h100-123 | 112 / 0 / 122 / 64 / 15 | 48 / 0 / 85 / 62 / 0 | 0 / 0 / 0 / 0 / 0 | 0 | 10610 → 12815 | 1 | 0.4 / 1.1 / 1.8 / 1.9 / 0.5 | 22 / 0 / 1 / 12 / 1 |
| h100-404 | 176 / 16 / 48 / 148 / 30 | 160 / 0 / 48 / 124 / 30 | 0 / 0 / 0 / 0 / 0 | 0 | 8883 → 8246 | 1 | 1 / 2.5 / 0.7 / 4.8 / 1.4 | 12 / 5 / 1 / 2 / 0 |
| h500-123 | 295 / 95 / 16 / 134 / 29 | 311 / 71 / 32 / 140 / 13 | 0 / 0 / 0 / 0 / 0 | 0 | 98130 → 104902 | 0 | 0 / 2.3 / 1 / 3.8 / 1.3 | 2 / 0 / 0 / 4 / 2 |
| h500-404 | 0 / 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 / 0 | 0 | 109388 → 109209 | 1 | 1 / 0.3 / 0 / 1.4 / 0.3 | 3 / 0 / 0 / 0 / 0 |

## 6. Tanı kodları (ay içi tekil a,b,kod)

- h100-11: `trade-political` 516, `trade-no-supply-demand` 277, `trade-no-port` 177, `trade-route-budget` 111, `trade-no-safe-route` 90, `trade-existing` 62, `trade-strategic-signed` 9, `trade-signed` 8, `trade-agreed` 8, `trade-no-fair-ratio` 2, `trade-cooldown` 2, `trade-route-not-exhausted` 1
- h100-123: `trade-route-budget` 540, `trade-no-supply-demand` 435, `trade-no-port` 209, `trade-political` 174, `trade-no-contact` 102, `trade-existing` 36, `trade-route-not-exhausted` 19, `trade-no-safe-route` 7, `trade-signed` 7, `trade-agreed` 7, `trade-cooldown` 6, `trade-quote-rejected` 3, `trade-quote-reason` 3
- h100-404: `trade-political` 700, `trade-no-contact` 111, `trade-route-budget` 110, `trade-no-supply-demand` 97, `trade-no-port` 89, `trade-no-safe-route` 84, `trade-existing` 29, `trade-route-not-exhausted` 21, `trade-strategic-signed` 6, `trade-signed` 4, `trade-agreed` 4
- h500-123: `trade-political` 756, `trade-no-supply-demand` 456, `trade-route-budget` 212, `trade-no-port` 118, `borsa-post` 67, `trade-no-contact` 60, `trade-existing` 57, `borsa-bid` 18, `trade-no-safe-route` 17, `borsa-accept` 13, `trade-signed` 6, `trade-agreed` 6, `trade-strategic-signed` 5, `borsa-instant` 4
- h500-404: `trade-no-supply-demand` 786, `trade-political` 616, `trade-route-budget` 155, `trade-no-port` 92, `trade-no-contact` 71, `trade-route-not-exhausted` 21, `trade-no-safe-route` 14, `trade-strategic-signed` 4, `trade-no-fair-ratio` 1, `trade-cooldown` 1, `trade-signed` 1, `trade-agreed` 1

## 7. Devlet ölçeğine göre ihtiyaç (A envanteri, 5 olgun kayıt)

| Koloni | AI | Kaynak satırı | İhtiyacı>0 satır | İhtiyaç p95 (>0) | en çok | İhtiyacı>0 (ene/min/yiy/ala/tuk) | Gelir p50 (ene/min/yiy/ala/tuk) |
|---|---|---|---|---|---|---|---|
| ≤5 | 24 | 120 | 25 | 25.6 | 51.9 | 3 / 6 / 1 / 12 / 3 | 338.5 / 55.6 / 27.5 / 31.9 / 8.4 |
| 6–15 | 20 | 100 | 9 | 14.5 | 14.5 | 0 / 1 / 3 / 4 / 1 | 1819.8 / 370 / 59.7 / 170 / 38.4 |
| >15 | 20 | 100 | 3 | 7.4 | 7.4 | 0 / 1 / 0 / 2 / 0 | 7341.9 / 1495.3 / 269 / 435.1 / 170.4 |
