# SON-DÜZELTME-UYARI0 · Parça 4A — ara devir (K0 tekrarı)

- K0 = PR #122 `5631e43c`; dal `claude/stars-son-duzeltme-uyari0`. Repro `node research/son-duzeltme-uyari0/repro.cjs`
  (kontrollü fikstür = `fed_harita_ticaret_ux0_notice_test`; gerçek `boardBid` / `boardReject`), çıktı `evidence/son-duzeltme-uyari0/k0-repro.json`.
- Kök: `Commerce.boardNoticeSeed` yeni dünyada 30 günlük pencereyi yalnız (a) yerel insanın `G.inbox` borsa `war` kartlarından ve kayıtta
  açık `UI._openNote`'tan, (b) MP'de uzak insanın oturum notlarının son 12'sinden kurar. Kartı iz bırakmadan kaldıran yollar: açılan kartın
  ardından başka kartın açılması (`_openNote` yer değiştirir), 6 görünür kart taşması (`UI.notify` en eskiyi atar); uzak insanda 12'den fazla
  yeni not. Bu üç yolda kayıt → yükleme sonrası 10. günde aynı kişi + ilan + neden uyarısı yeniden gösterilir; yüklemesiz aynı oturumda gösterilmez.
- Kontrol (K0 doğru): açılmamış kart, yalnız açılmış (kayıtta `_openNote`), kaydırılmış (`hidden`, listede), uzak insanda ≤12 not.
- Yan bulgu: açılan (`_openNote`) ve kaydırılan borsa kartı yüklemeden sonra yeniden görünür kart olur (`hidden` borsa için kayda girmez).
- Defterde (`G.market.board`) ret / geçersiz / karşı teklif reddi gününü taşıyan alan yok (`B.born` doğuş, `B.at` son karşı teklif): tam günlü iz yok.
