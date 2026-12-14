# TEKNİK-KABUL.0 — Devir (ara)

- K0 3bd83503 (#118), görev 47f68897, dal `claude/stars-teknik-kabul0`.
- Commit'ler: 9735c059 A1 (tehdit → mods, gündem anahtar sırası) · daa6bdf9 B12/B11 (sensör +3, röle hattı katmanı).
- Kimlik değişmedi: 96h10p58m2, Save8 v8, paket 4, protokol 1. Yeni kalıcı alan / ağ komutu yok.

## Durum
- A1/A2: aday N=R=R2 404/ulu/9 60 ay ve olgun ulu-404 12 ay; eski42 37/42 (5 fark K0'da da var, sınıflandı:
  `evidence/teknik-kabul0/A/OKU.md`). G.vis anlık görüntü sınıfı açık.
- B12/B11: hedefli testler PASS. Tam Node (A1+B12/B11, map adaptörü öncesi): yalnız map koruma + conquest A2 farkları;
  ikisi giderildi (adaptör, test filo gücünü fetih öncesi çarpanla ölçer). faz96h10 8/3 → 9/2.
- Sıradaki: A3/A15 MP matrisi (MP8 HK/CT/CTT/UA/FH/FQ/R/N, seri Chromium), B4 perf ABBA, B13 viewport, B14,
  C pilotlar (100/9, 500/16; 11/404/123), D tam Node + rapor + taslak PR → #118 dalı. Paket 8 başlatılmaz.

## Komutlar
- `node research/teknik-kabul0/nrr.cjs <kök> <çıkış.jsonl> 60 30 <kayıtlar...>`
- `node tests/teknik_kabul0_{a1,b11,b12}_test.js` (K0 için `STARS_ROOT=<K0 kök>`)
