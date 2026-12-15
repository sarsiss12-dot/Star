# SON-DÜZELTME-UYARI0 · Parça 4A — devir

- Dal `claude/stars-son-duzeltme-uyari0` (K0 = PR #122 `5631e43c`). Commit 1 `46fbeee5` K0 repro, commit 2 rapor ve kanıt. Taslak PR
  `claude/stars-son-duzeltme-mp-kesif0` dalına. Sonuç `reports/codex/SON-DUZELTME-UYARI0-SONUC.md`. **Ürün kodu değişmedi.**
- Durum: BLOCKER. Açılmış uyarının yükleme sonrası tekrarı üç gerçek yolda kanıtlandı:
  - açılan kartın ardından başka kart açılması;
  - 6 kart taşması;
  - uzak insanda 12'den fazla not.

  Mevcut kalıcı kayıtlarda uygun iz yok. Önerilen alan `G.market.board.told` (SONUC §5) kullanıcı onayı bekliyor.
- Repro: `node research/son-duzeltme-uyari0/repro.cjs` (`STARS_ROOT=<kök>` ile başka kök). Fikstür `fed_harita_ticaret_ux0_notice_test` ile aynı.
  Uzak insan notu `__mpCur.note(4,…)` ile, yeni oda MP.4 paket deseniyle.
- Onaydan sonra:
  - yazım tek yerde (`boardTell` `war` dalı), okuma `boardNoticeSeed`, doğrulama `boardRestore`;
  - mirror beyaz listesine ekleme;
  - eski kayıt ve paket için K0 kaynakları yedek kalır;
  - p59 / p60 equivalence Save8 farkı tip (iii) olarak ayrılır.
- Yan bulgu: açılan ve kaydırılan borsa kartı yüklemeden sonra görünür döner (`hidden` yalnız event / anomaly / chain için kayda girer); ayrı küçük karar.
- Parça 4B başlatılmadı.
