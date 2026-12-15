# SON-DÜZELTME-UYARI1 · Parça 4A devamı — devir

- Dal `claude/stars-son-duzeltme-uyari1` (K0 = PR #123 `fcc24208`). Commit'ler:
  - A `34a30b6f`;
  - B `0bc2e724`;
  - test adı düzeltmesi + rapor.

  Taslak PR `claude/stars-son-duzeltme-uyari0` dalına. Sonuç `reports/codex/SON-DUZELTME-UYARI1-SONUC.md`.
- **A — borsa uyarı penceresi** tek kaynak `G.market.board.told` (`[sahip, ilan, metin, gün]`, ≤256, 30 gün).
  - Yazım yalnız `Commerce.boardTell` `war` dalında, gerçek gösterimde ve yalnız insan için.
  - Okuma `boardTold()`: alan yoksa K0 kaynaklarından (`boardNoticeSeed`: inbox + MP notları) bir kez kurulur.
  - Doğrulama `boardRestore` sonunda yapılır; zaman budaması yok (N = R = R2).
  - Yeni uyarı türü eklerken `boardTell`'den geç. Pencereyi ayrı bir önbellekte tutma.
  - Misafir aynasına ya da `boardView`'e `told` ekleme.
- **B — borsa kartı bilgi kartıdır:**
  - `openNote` onu `_openNote`'a yazmaz.
  - Codec `hidden` listesi `['event','anomaly','chain','borsa']`.
  - Borsa kartına karar düğmesi eklenirse bu varsayım yeniden değerlendirilmeli.
- **Test:**
  - `node tests/son_duzeltme_uyari1_a_test.js` (10; K0 4/6; `STARS_K0_ROOT=<fcc24208>` A9 için);
  - `node tests/son_duzeltme_uyari1_b_test.js` (5; K0 2/5);
  - repro `node research/son-duzeltme-uyari0/repro.cjs`.
- Bu fikstürde MP fikstürünün taze dünyası K0'da da N ≠ R (`emps.4.inc`). Bayt ölçütü olarak R = R2 kullan.
- Açık: tarayıcı / gerçek relay / saha NOT RUN; gizli borsa kartı birikimi; 4B ve sonrası. Parça 4B başlatılmadı.
