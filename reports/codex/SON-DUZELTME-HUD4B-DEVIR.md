# SON-DÜZELTME-HUD4B · Parça 4B — ara devir (K0 kök kanıtı)

- K0 = PR #124 `8cb07b9e`; dal `claude/stars-son-duzeltme-hud4b`.
- `tests/browser-mobile-hud0.cjs` K0'da 640×360'ta FAIL: `{overlap:false, above:true}` beklenen `{overlap:true, above:true}`.
- Prob `node research/son-duzeltme-hud4b/probe.cjs` (gerçek Chromium; `STARS_ROOT`, `PROBE_OUT`), çıktı `evidence/son-duzeltme-hud4b/k0/`.
  Ekranlar: 640×360, 800×360, 844×390, 915×412, 1280×720. Vakalar:
  - normal (1 uzun uyarı + olay kartı);
  - dolu (6 uzun uyarı; ekranda en çok 4);
  - zorla (olay çubuğu yerleşim karesinden önce uyarının üstüne taşınır);
  - kenar (kenar çubuğu kapalı).
- Sonuç: 20 vakanın 20'sinde olay kartı görsel olarak üstte (`#alerts` pointer-events yalnız ölçümde açılarak elementFromPoint), gerçek dokunma kartı buluyor ve tüketiyor, `#alerts` pointer-events:none, JS hatası 0.
  - Çakışma yalnız zorla vakasında var.
  - Stacking: `#eventHud` (z 26, transform) ve `#alerts` (z 25, fixed) aynı `#game` (z 100) bağlamında.
  - #113 EVENT-HUD-KONUM.0 yerleşimi (ui.js `layout()` / `place()`) olay ve filo çubuğunu görünür uyarı kutusundan ve `mapToast`'tan kaçırıyor.
- Kök: ÜRÜN HATASI DEĞİL. Eski test #113 öncesi varsayımı (`overlap:true` zorunlu; `#inbox` z-index'i kıyaslanıyor, oysa `#inbox` artık `#eventHud` içinde) taşıyor → TEST-REGRESYONU.
