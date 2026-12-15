# SON-DÜZELTME-TİCARET5A · Devir

- K0: PR #126 `7bd89bf86f2f36c1456096c0a016829cceafd732`. Dal `claude/stars-son-duzeltme-ticaret5a` (A `1b76acbe`, B `6e9088dc`,
  teslim commit'i). Taslak PR #126 dalına. Oyun kaynağı / manifest / Save8 / MP protokolü değişmedi; 5B başlamadı.
- Sonuç: `reports/codex/SON-DUZELTME-TICARET5A-SONUC.md`. Kanıt `reports/codex/evidence/son-duzeltme-ticaret5a/`
  (`a/ENVANTER.md`, `a/kayit-envanter.json`, `b/OLCUM.md`, `b/TASARIM-5B.md`, `b/*-obs{0,1}.json`, `b/ozet.json`).
- Araçlar `research/son-duzeltme-ticaret5a/`:
  - `node kayit-envanter.cjs <kök> <çıkış.json> <kayıt.sav.gz>...` — dünyayı ilerletmeden envanter.
  - `[OBS=0] node gozlem.cjs <kök> <kayıt.sav.gz> <ay> <çıkış.json>` — doğal devam + salt okunur gözlemci + karşı-olgusal.
  - `bash kos.sh` (kök dizinden) — 5 kayıt + A/A; 100 sistem ~1,2 s/ay, 500 sistem ~20–25 s/ay (4 paralel).
  - `node ozet.cjs <b> <a/kayit-envanter.json> <çıkış.md> <çıkış.json>`.
- Kayıtlar #119'un `reports/codex/evidence/teknik-kabul0/C/kampanya/kayit/` dizininden (yeni kayıt üretilmedi).

## Nerede durdu

Görev tamam: A + B + rapor. Uzun doğal kampanya, MP tarayıcı, eski 42, fiziksel cihaz NOT RUN (görev gerektirmedi).

## Sıradaki işler

1. **5B** — yalnız `TASARIM-5B.md` §3 kuralı (aiTerms `maxA/maxB`); §4 kabul listesi. Önce hedefli kural testi, sonra eşdeğerlik
   (ihtiyacın 16'yı aşmadığı 500 t404 birebir), doğal ölçüt plasebo bandıyla, `MP8_SCEN=TA/TR`, `perf-abba.cjs`.
2. 5B'den sonra ayrı karar: sözleşme oluşumu darboğazları (`trade-political`, `trade-no-supply-demand` = `need>0` kapısının olgun
   dünyada nadir olması, 96 ortak rota bütçesi `trade-route-budget`, `trade-no-port`). Hiçbiri 5B'ye karıştırılmamalı.
3. Sevk gecikmesi: `dispatch` 455 önceki karşılıklı konvoy bitmeden yeni sefer açmıyor; dönem formülü yolu tek yön sayıyor →
   yükleme başına ~2–17 gün gecikme (ölçüldü, öneri yok).
4. #121 5 günlük ETA bayatlığı; mp-core reviewed pin denetimi; #124 önceden var olan gelir N/R farkı yeniden üretimi / atfı;
   6A / 6B / 6C, saha, Paket 8–11.
