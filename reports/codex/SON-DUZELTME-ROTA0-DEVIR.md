# SON-DÜZELTME-ROTA0 · Parça 2 — devir

- K0 #120 `15bb3668`; dal `claude/stars-son-duzeltme-rota0`; kök kanıtı `e99fe118`, optimizasyon + rapor sonraki commit. Sonuç `SON-DUZELTME-ROTA0-SONUC.md`.
- Kural: mp-core `EC_MEMO` yalnız bir `publish()` döngüsü / tek `publishTo` ömrü; tüketiciler `viewFor` ve `boardRoutes`. Döngü içinde dünyayı
  değiştiren kod eklenirse (pure dışı yazma) bu kapsamı kaldır ya da önce `EC_MEMO=null`. Bağlam nesnesini değiştiren yeni tüketici ekleme.
  `BOARD_ROUTE` (5 gün) önbelleğine dokunulmadı.
- Komutlar: `node tests/son_duzeltme_rota0_test.js` (`STARS_ROTA0_SIZE=s500`; K0 mp-core git'ten ya da `STARS_K0_MPCORE=<dosya>`),
  `node research/son-duzeltme-rota0/profil.cjs <kök> <ulu|s500> 30`, `node research/teknik-kabul0/publish-esit.cjs <A> <B> <ulu|s500> 61`,
  `node reports/codex/evidence/fed-harita-ticaret-ux0/SON/perf/publish-abba.cjs <A> <B> <ulu|s500> 8 30` (kökleri yer değiştirerek de).
- Açık / NOT RUN: yeni oda / yeniden yükleme ayrı senaryosu, tam Node, mp-core koruma pin zinciri (p49'dan beri mp-core değişiklikleri pinlenmemiş;
  bu parçada incelenmedi), tarayıcı / MP matrisi, cihaz. Parça 3+ başlatılmadı; taban bu commit.
