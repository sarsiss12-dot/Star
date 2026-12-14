# SON-DÜZELTME-SAVE0 · Parça 1 — ara devir (kök kanıtı)

- K0 = PR #119 `c10b7b6f2717317532cd8201c9627186c0ced9df`; dal `claude/stars-son-duzeltme-save0`.
- Kök repro: `node research/son-duzeltme-save0/repro.cjs <kök>` (kontrollü fikstür `tests/fixtures/96h9/seed11-month66-siege.save`, doğal kampanya değil).
- K0 sonucu `reports/codex/evidence/son-duzeltme-save0/k0-repro.json`: filo 1, 6 → 39 ay ortasında varır (gün 1985,5). N'de `G.vis` ay başı
  anlık görüntüsü (X=24 görünmez, 8 sistem), R'de yükleme anındaki durum (X görünür, 9 sistem). Aynı tikte aynı `GalacticNews.emit`:
  N gizli kayıt, R bilinen kayıt ("Görüş / sensör gözlemi") → Save8 `news` ayrışır; `Commerce.identifiedPort(G.p, X, AI1)` N false / R true. RNG eşit.
- Sonraki adım: canlı görüşü her simülasyon adımının başında girdi imzası değiştiyse `updateVision(false)` ile tazele (aylık mark=true aynen).
