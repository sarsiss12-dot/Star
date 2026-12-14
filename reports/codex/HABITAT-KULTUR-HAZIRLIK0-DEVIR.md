# HABITAT-KÜLTÜR-HAZIRLIK.0 — devir (son)

Görev: `HABITAT-KULTUR-HAZIRLIK0.md` (görev dalı `claude/stars-habitat-kultur-hazirlik0-gorev` @ `d8248669`).
Ürün tabanı (K0): PR #117 `cd082eb0`. Geliştirme dalı: `claude/stars-habitat-kultur-hazirlik0`. Taslak PR hedefi: `claude/stars-cikarim-terraform0`.
Kimlik değişmedi: oyun build 96h10p58m2, Save8 v8, MP paket 4, protokol 1, yeni kalıcı alan yok. ZIP / yayın yok.
Ayrıntılı sonuç: `reports/codex/HABITAT-KULTUR-HAZIRLIK0-SONUC.md`. Kanıt: `reports/codex/evidence/habitat-kultur-hazirlik0/` (`A/`, `B/`, `C/`, `SON/`).

## Kapı durumu

| Kapı | Commit | Durum | Hedefli test (aday / K0) |
|---|---|---|---|
| A1 yörünge çıkarıcısı sökümü | `1b750bf6` | PASS | `habitat_kultur_hazirlik0_a1_test.js` 6/0 · K0 0/6; Chromium SP; MP `HK` 9/0 (100/9, 500/16) |
| A2 savunma kimlik çarpanı | `683411b6` | PASS (doğal muharebe farkı gözlenmedi) | `_a2_test.js` 5/0 · K0 0/5 |
| B3 AI normal terraform | `bbafefa3` | KISMEN (olgun 500'de başlatma, tamamlanan seviye yok) | `_b3_test.js` 5/0 · K0 0/5 |
| B4 Sensör Dizisi yerel görüş | `299e0377` | PASS | `_b4_test.js` 6/0 · K0 0/6 |
| C5 Hiper Röle bacak hızı | `b256a0ad` | PASS | `_c5_test.js` 6/0 · K0 0/6 |
| C6 AI röle ağı / kapı çifti | `4c31eb24` | KISMEN (boşa röle kesildi, doğal iki uçlu çift yok) | `_c6_test.js` 5/0 · K0 0/5 |
| D7–D9 habitat erişim kapısı | `dc8d6a5a` | D7 PASS, D8 PASS (hazırlık; kültür bağlantısı NOT RUN), D9 PASS | `_d_test.js` 6/0 · K0 2/4 |
| Regresyon uyarlaması | `1dd807ff` | tamam | uzay_altyapi0_c 5/0, mp64_ops 5/0, ozel_materyal_ekonomisi0 8/0, _b 9/0, mp2_core |
| Son kabul | `a9b21369` + rapor commit'i | tamam | tam Node 314 paket, K0 dışı yeni FAIL 0; Chromium SP 32/0 (K0 12/20); MP HK 9/0 × 2; CT 7/0, CTT 9/0 |

Perf ABBA (`SON/perf/`): ulu N=16 p50 +%1,93 / p95 +%3,66 (A/A 0 / −%2,09); s500 N=8 p50 −%1,78 / p95 −%0,60.
Eşitlik (`SON/esitlik/`): K0 ↔ aday 1. ayda ayrışır (beklenen davranış farkı); N ↔ R / R2 ulu-11 ve s500-404'te null, ulu-404 12. ay
(K0'da da olan yeniden yükleme farkı). Eski 42 kayıt (`SON/eski42.json`): 42/42 yükleme, kararlılık, sonlu değer; RNG 41/42 eşit,
tek farklı kayıt C5'e atfedildi (`SON/eski42-atif/OKU.md`).

## Bir sonraki oturum için

1. Kültür V3 / İnşaat kültürü gelince yalnız `economy.js habitatAccess(e)` değişir (bugün `{ok:false, why, source:null}`);
   `canBuildNewHabitat`, koloni paneli kilidi (`ui.js`), MP `habitat` komutunun `why`'ı (`mp-core.js`) ve `ai.js aiStrategicHabitat`
   bu kapıyı okur. Kültür tasarım belgesi bu ağaçta yok; düğüm / puan uydurulmadı.
2. Yeni habitat gerektiren testler için: `tests/helpers/hk0-legacy-habitat.js` (`legacyHabitat(e,s,p)`, erişim kapısını yalnız kurulum
   anında açar; eski kayıttaki habitatı modeller) ve `tests/fixtures/hk0-habitat-k0.sav.gz` (K0'ın gerçek `buildHabitat`'ı;
   `research/habitat-kultur-hazirlik0/habitat-k0-kayit.cjs`, adayda yeniden üretilemez).
3. Röle: tek kural `relayLegBonus` / `relayLegFactor` (yalnız iki ucu sahibin rölesi olan doğrudan bacak). Tarihsel kayıttan
   yeniden üretilen eski AI testinde K0 küresel röle fiziği gerekiyorsa `faz96h10_army_safety_test.js` `k0Relay` desenine bak.
4. MP misafir görünüm boyutu (`mp2_core_test.js` snapshot < Save8/3) sınıra yakın: 17468 geçer, 17525 aşıyordu. Teknoloji
   açıklamasını uzatırken bu testi koş.
5. Açık: B3 / C6 doğal kullanım (uzun kampanya), röle harita işareti, A2'nin doğal muharebe etkisi, fiziksel Android / WAN / Render.
   **Paket 7 başlatılmadı.**

## Kurallar (bu paket için)

- Çalışma zamanı dosyası düzenledikten sonra `python3 tools/fht-manifest-sha.py && python3 tools/verify-release.py`
  ("DOĞRULANDI: 19 dosya; oyun build 96h10p58m2"). Eski SHA mp1_relay / mp11_online'ı düşürür.
- Ölçüm / regresyon koşarken çalışma ağacını değiştirme; `git worktree` sabit kopyalarında koş (bu pakette K0 ve kapı başına ayrı kök).
- `beta_fed_fleet0_compat` / `beta_fed_found0_compat` bu klonda eski commit nesneleri olmadığı için K0'da da düşer (ortam).
