# HABITAT-KÜLTÜR-HAZIRLIK.0 — devir (ara)

Görev: `HABITAT-KULTUR-HAZIRLIK0.md` (görev dalı `claude/stars-habitat-kultur-hazirlik0-gorev` @ `d8248669`).
Ürün tabanı (K0): PR #117 `cd082eb0`. Geliştirme dalı: `claude/stars-habitat-kultur-hazirlik0`.
Kimlik değişmedi: oyun build 96h10p58m2, Save8 v8, MP paket 4, protokol 1, yeni kalıcı alan yok. ZIP / yayın yok.

Bu belge her kapıdan sonra güncellenir. Son durum için önce bu tabloya bak.

## Kapı durumu

| Kapı | Commit | Durum | Hedefli test (aday / K0) |
|---|---|---|---|
| A1 yörünge çıkarıcısı sökümü | `1b750bf6` | commit + push | `habitat_kultur_hazirlik0_a1_test.js` 6/0 · K0 0/6 |
| A2 savunma kimlik çarpanı | `683411b6` | commit + push | `habitat_kultur_hazirlik0_a2_test.js` 5/0 · K0 0/5; `cikarim_terraform0_c_test.js` C16-2 beklentisi yeni kurala göre |
| B3 AI normal terraform | `bbafefa3` | commit + push | `habitat_kultur_hazirlik0_b3_test.js` 5/0 · K0 0/5 |
| B4 Sensör Dizisi yerel görüş | `299e0377` | commit + push | `habitat_kultur_hazirlik0_b4_test.js` 6/0 · K0 0/6; `cikarim_terraform0_sensor_test.js` 3/0 (S1/S3 yeni kurala göre) |
| C5 Hiper Röle bacak hızı | `b256a0ad` | commit + push; geniş regresyon sürüyor | `habitat_kultur_hazirlik0_c5_test.js` 6/0 · K0 0/6 |
| C6 AI röle ağı / kapı çifti | `4c31eb24` | commit + push; doğal ölçüm sürüyor | `habitat_kultur_hazirlik0_c6_test.js` 5/0 · K0 0/5 |
| D7–D9 habitat erişim kapısı | `dc8d6a5a` | commit + push; geniş regresyon sürüyor | `habitat_kultur_hazirlik0_d_test.js` 6/0 · K0 2/4 (K0'da geçen ikisi koruma vakası: eski habitat, habitatsız Aether) |
| Son kabul | — | başlamadı | — |

## Kapı A kanıtı (`reports/codex/evidence/habitat-kultur-hazirlik0/A/`)

- Regresyon (33 ilgili paket, aday kA2 = `683411b6`): perf1_equivalence 3/1, perf2_equivalence 4/1, faz96h31 14/1,
  faz96h10_army_safety 9/2 dışında hepsi tam; bu dördü K0'da aynı FAIL kümesini verir. MP ile ilgili 60 paket: sıfırdan farklı çıkış
  yalnız K0'da da bilinen beta_fed_fleet0_compat, beta_fed_found0_compat, beta_galaxy0 8/1; mp11_online / mp1_relay ilk koşuda
  manifest SHA güncellenmediği için düştü, `tools/fht-manifest-sha.py` sonrası 9/0 ve 14/0.
- Doğal savunma ölçümü (`research/habitat-kultur-hazirlik0/savunma-dogal.cjs`, K0 ↔ aday, 12 ay): ulu-11, ulu-404, s500-404
  üçünde de `firstDiff` null (Save8 + RNG her ay aynı). K0'daki fazla savunma: ulu-404 2 yapı / 880 puan, s500-404 21 yapı /
  47.180–60.380 puan, 12 ayın hepsinde; ama bu sürede o sistemlerde muharebe olmadı, sonuç farkı doğmadı.
- Save8 eşitliği (`research/cikarim-terraform0/esitlik.cjs`, 12 ay): K0 ↔ N her üç kayıtta null. N ↔ R / R2 ulu-11 ve s500-404'te
  null; ulu-404'te 12. ay — görev belgesinde K0'da da var olduğu yazılan olgun 404/ulu ay-12 yeniden yükleme farkı, bu paketin
  değişikliği değil.

## Kapı B kanıtı (`reports/codex/evidence/habitat-kultur-hazirlik0/B/`)

- Regresyon (`regresyon-kB.txt`, 55 paket, aday kB = `299e0377`): yalnız faz86e_diplomacy_center 44/1 ve faz93e_specialization
  33/1 tam değil; ikisi K0'da aynı vakayla düşer (mobil CSS `--ui-scale`, özel bina kataloğu).
- Doğal (`research/habitat-kultur-hazirlik0/b-dogal.cjs`, K0 ↔ aday):
  - Olgun s500-404 (ay 240, 12 ay): AI 3 normal terraform başlattı (K0 0); iş 14 ay sürdüğünden 12 ayda seviye tamamlanmadı.
    Sensör 55 → 56, AI görünür sistem toplamı 1506 → 1551.
  - Olgun ulu-11 / ulu-404 (24 ay): terraform başlatan yok (huni: araştırma yok / savaşta / uygun koloni yok). Sensör 36 → 38 ve
    11 → 12; görünür sistem 433 → 444 ve 268 → 270.
  - Yeni oyun 100/9 tohum 11 / 404 / 123 (120 ay) ve 500/16 tohum 404 (48 ay): hiçbir AI t_terra1'e ulaşmadı → B3 doğal NOT RUN
    (yeterli süre yok). Sensör yalnız 11 ve 123'te birkaç adet, görünürlük farkı kaotik ayrışma içinde.
- B3 doğal kabul KISMEN (olgun 500'de gerçek başlatma, tamamlanmış seviye yok); B4 kabul PASS (dört görüş yolu eşit, AI yalnız
  gerçek kazançta kurar).

## Sürmekte olanlar ve sonraki adım

1. C/D geniş regresyonu (`kD` = `dc8d6a5a`, 42 paket) ve C doğal ölçümü (`research/habitat-kultur-hazirlik0/c-dogal.cjs`,
   olgun 3 kayıt + 100/9 üç tohum 180 ay + 500/16 72 ay) arka planda.
2. Ardından son kabul: tam Node, Chromium 4 çözünürlük, MP host+2 100/9 ve 500/16 (yeni structDismantle dahil), perf ABBA + A/A,
   eski 42 kayıt, SONUC raporu, `CODEX-SON-RAPOR.md`, taslak PR (taban `claude/stars-cikarim-terraform0`).
3. Paket 7 başlatılmaz; kültür V3 tasarım belgesi #117 ağacında yok, kültür düğümü uydurulmadı (`habitatAccess` bugün kapalı).

## Kurallar (bu paket için)

- Çalışma zamanı dosyası düzenledikten sonra `python3 tools/fht-manifest-sha.py && python3 tools/verify-release.py`
  ("DOĞRULANDI: 19 dosya; oyun build 96h10p58m2"). Eski SHA mp1_relay / mp11_online'ı düşürür.
- Ölçüm / regresyon koşarken çalışma ağacını değiştirme: ölçümler `git worktree` sabit kopyalarında (`k117` = K0, `kA2`, `kB`,
  `kC6`, `kD`) koşar.
- `tests/fixtures/hk0-habitat-k0.sav.gz` K0'ın gerçek `buildHabitat`'ıyla üretildi; adayda yeniden üretilemez (yeni habitat kapalı).
