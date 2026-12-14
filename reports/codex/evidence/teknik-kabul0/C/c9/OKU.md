# C9 — AI yıldız kapısı çifti planı (aiGatePlan) sahiplik hatası

- Kanıtlanmış hata (#118 / K0 3bd83503'te de): `ai.js aiGatePlan` merkez ve uzak uç koşulunda koloni sahipliğini
  `p.col.e===e.id` ile okuyordu. Oyunun koloni nesnesinde `e` alanı yok (sahip `p.owner`; `doColonize` → `initialColony`).
  Sonuç: uzak uç kümesi hep boş, AI hiç yeni kapı çifti başlatmıyordu (doğal 500/16 ay 240'ta aiGatePlan 5177/5177 "yok").
- #118 C6 fikstürü kolonilere elle `{e:E.id}` yazdığı için hata testte görünmüyordu (fikstür gerçek biçime çevrildi, iddialar aynı).
- Düzeltme: iki yerde `p.owner===e.id`. Eşikler (AI_GATE_MIN_HOPS=5, bedel ×2,04, structAllowed, kapılar kapalı) değişmedi.
- Huni (salt okunur, `pure:true`): aynı doğal kayıt `a500-11/ay240` (aday kampanyası, 500/16, tohum 11):
  - `huni-a500-11-ay240-k0.json`: K0 kökü — zengin AI'lar (4,5,6,8,12) planNow 0.
  - `huni-a500-11-ay240-aday.json`: aday kökü — aynı AI'lar planNow 24/28/14/17/13.
  - farCol (col.e kuralı) her AI'da 0; farColOwner (p.owner) 2–484.
- Kontrollü test: `tests/teknik_kabul0_c9_test.js` aday 5/0, K0 2/3 (C9-2, C9-3 son adımı, C9-4 düşer).
- Doğal etki: son kuralla yeniden koşulan 100/9 ve 500/16 kampanyaları (C bölümü).
