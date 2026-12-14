# SON-DÜZELTME-SAVE0 · Parça 1 — devir

- K0 #119 `c10b7b6f`; dal `claude/stars-son-duzeltme-save0`; kök kanıtı `18eb496c`, düzeltme + rapor sonraki commit. Sonuç: `SON-DUZELTME-SAVE0-SONUC.md`.
- Kural: canlı görüş her simülasyon adımı sınırında yükleme ile aynı (`visionSync`: `dailyTick` başı, `autoExploreTick()` sonu, `monthTick` sonu;
  girdi anahtarı değişmediyse BFS yok). Ay ortası durum değiştiren yeni kod görüş girdisini (sahiplik, filo `sys`, `built.sensor`, `mods.sensor`,
  paylaşım) değiştiriyorsa ek bir şey gerekmez; görüşü başka bir girdiye bağlarsan `visionInputKey`'e ekle.
- Komutlar: `node tests/son_duzeltme_save0_test.js` (K0: `STARS_ROOT=<K0 kök>` → 0/5), `node research/son-duzeltme-save0/repro.cjs <kök>`,
  `node research/son-duzeltme-save0/maliyet.cjs <K0> <aday> <kayıt.sav.gz>`, `node research/teknik-kabul0/nrr.cjs <kök> <çıkış> 60 30 <kayıt…>`.
- Açık / NOT RUN: tam Node, kampanya, Chromium / MP, kare ölçümü, fiziksel cihaz. mp-core `updateVision` sarmalayıcısı `mark`'ı yok sayar (inceleme sonraki MP Save8 parçası).
- Sonraki parçalar (2, 3, 4, 5, 6A–C) bu oturumda başlatılmadı; taban bu düzeltme commit'i.
