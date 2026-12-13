# B · 34 kanıt özeti

- `aday.log` / `aday/`: `FHT_STAGE=B34 STARS_CONTROL_ROOT=<K0>` — 18/0 (3 görünüm × eşik / bilgi sınırı / çakışma / anahtar / sayfa hatası, 1280×720 arayüz ölçeği %125, kare süresi ulu + s500 aday ↔ K0, ABBA 8 blok × 30 kare). Ekran görüntüleri `B34-z<ölçek>-<görünüm>.png`, ölçüm `B34-perf-*.json`.
- `k0.log` / `k0/`: aynı test `STARS_ROOT=<K0>` — 3/12 + NOT RUN 1 (%125 vakası eklenmeden önce koşuldu; K0'da simge yok).
- `mp/fh.log`: `MP8_SCEN=FH` host + B + C — 9/0 (A35 5 + B34 4). `mp-k0/fh.log`: K0 3/6 (B34'te "kendi yatağını görmüyor").
- `node/aday-ozet.txt`: 119 Node paketi aday; `node/k0-harita5-ozet.txt` harita testleri K0. A35 tabanı (`../A35/node`, `base-k0`) ile fark yok.

Kare süresi (ms, 1280×720, 240 kare):

| Fikstür | z | aday p50 / p95 | K0 p50 / p95 | simge çizildi / atlandı |
|---|---|---|---|---|
| ulu 100 / 9 AI (her sistemde yatak) | .25 | 1,5 / 3,7 | 1,3 / 4,0 | 39 / 51 |
| ulu | .5 | 0,4 / 0,9 | 0,7 / 1,3 | — |
| s500 500 / 16 AI | .25 | 2,2 / 6,1 | 1,7 / 5,9 | 56 / 78 |
| s500 | .5 | 0,9 / 1,8 | 1,4 / 2,3 | — |

Önceki koşularda (ızgara dizininden önce) s500 z .25 p95 8,2 / K0 3,7 idi: doğrusal blok taraması kaldırıldı.
