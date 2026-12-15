# SON-DÜZELTME-MP-KESIF0 · Parça 3 — devir

- Dal `claude/stars-son-duzeltme-mp-kesif0` (K0 = PR #121 `35b9c578`). Commit 1 `8ac5f4ad` kök kanıtı (repro + K0 çıktısı), commit 2 düzeltme + test +
  rapor. Taslak PR `claude/stars-son-duzeltme-rota0` dalına. Sonuç: `reports/codex/SON-DUZELTME-MP-KESIF0-SONUC.md`.
- Değişen ürün dosyası yalnız `research/mp0/mp-core.js` (`installGuards` → `updateVision` sarmalayıcısı `mark` argümanına uyar). Runtime 19 dosya,
  manifest, Save8 şeması, ağ protokolü, ayna aynı.
- Kural: motor işlevini sarmalarken argümanları `apply(this,arguments)` ile geçir; `mark=false` (kayıt yüklemesi) yalnız görünümdür, uzak insan
  kalıcı belleğine (`seen`, `nativeChart`, `mapHabitats`, `mapOwners`) yazılmaz. `installGuards` sayfa başına bir kez kurulur ve sonraki
  odalarda da etkindir: yükleme yolu davranışını hem temiz sayfa hem aynı sayfa için ölç.
- Test: `node tests/son_duzeltme_mp_kesif0_test.js` (7; K0 3/4: `STARS_ROOT=<35b9c578 kökü>`; K0 mp-core K6 için `git show 35b9c578` ya da
  `STARS_K0_MPCORE=<dosya>`). Repro `node research/son-duzeltme-mp-kesif0/repro.cjs`.
- Açık: mp-core koruma pini p49'dan beri güncel değil (gevşetilmedi); #121 5 günlük rota önbelleği bayatlığı ayrı iş; gerçek tarayıcıda aynı sayfa
  ikinci oda akışı, fiziksel / WAN / Render NOT RUN. Parça 4 başlatılmadı.
