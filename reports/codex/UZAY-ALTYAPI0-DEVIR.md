# UZAY-ALTYAPI.0 · Devir (Paket 5)

K0 PR #115 `a29479057c46e5ca0879a63ac925903cae6080bc`, K-1 PR #114 `593aae53526d4f21d05b9f48e83cd5c3124fa441`. Görev
`claude/stars-uzay-altyapi0-gorev` @ `14a0992c3c051620209eb1f033238b13ac1ea1e0`. Ürün dalı `claude/stars-uzay-altyapi0`.
Sonuç: `reports/codex/UZAY-ALTYAPI0-SONUC.md`. Kanıt: `reports/codex/evidence/uzay-altyapi0/`.

## Kapılar

| Kapı | Commit | Not |
|---|---|---|
| A1 | `912ffde8` | saf performans (`aiMaterialMemo`), #115 ile bayt / RNG eşit |
| A4/A5 | `ef6f3397` | beş yapı + AI; röle / kapı açıklama metni de bu commit'e girdi (geri alma betiği sessizce başarısız olmuştu; force-push yapılmadı) |
| B/C | `8b9d15e7` | denetim + açıklamalar + C testleri |
| A2/A3 + D | `af67ffea` | MP8_SCEN=UA, D13 testi |
| Son | (rapor commit'i) | son kabul kanıtı + raporlar |

## Çalışma zamanı değişiklikleri (yalnız bunlar)

- `ai.js`: `aiViewCached`, `AI_MATERIAL_MEMO` / `aiMaterialMemo` / `aiMaterialMemoEnd` / `aiMaterialMemoFresh` (tur / değerlendirme
  ömürlü not defteri; dünya değiştiren kod bu bloklara eklenirse önce `aiMaterialMemoFresh()`), `aiPickStruct` yörünge enerji / yiyecek
  ufku, `aiStrategicBuild` habOnly atlama, Nulllit yörünge araştırması.
- `commerce.js`: `aiStrategicTrade` → hazırlık + `aiMaterialMemo(()=>aiStrategicTrade0(...))`, `aiStrategicTry` ön denetimi.
- `main.js`: STRATEGIC `orbit` / `mine` beş alternatif; `strategicDepositPath` (V2 dışı Nulllit istisnası); BUILDINGS `notron_isleme`,
  `plazma_ayirici`, `habOnly` (nullit_ocagi, nano_isleme, biyomadde_tesisi); STRUCTS `nul_platformu`, `nano_madeni`,
  `biyomadde_istasyonu`; `strategicStructInfo` bedel + yiyecek; açıklamalar (role, kapi, maden_ist, bilim_ist, tic_ist, sensor).
- `economy.js`: yörünge yiyecek bakımı, `strategicBuildingIssue` habOnly kapısı. `ui.js`: gezegen kartı yiyecek metni.
- Manifest SHA güncel (`python3 tools/fht-manifest-sha.py` → `python3 tools/verify-release.py`).

## Testler

```bash
node tests/uzay_altyapi0_a1_test.js          # 4/0
node tests/uzay_altyapi0_a4_test.js          # 26/0 (STARS_ROOT=<K0> 5/19)
node tests/uzay_altyapi0_a5_test.js          # 6/0  (K0 0/6)
node tests/uzay_altyapi0_c_test.js           # 5/0  (K0 3/5)
node tests/uzay_altyapi0_d_test.js           # 4/0  (K0 4/0: ölçüm)
STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium STARS_OUTPUT=/abs/dizin MP8_SCEN=UA node tests/browser-mp8.cjs            # 100/9 14/0
STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium STARS_OUTPUT=/abs/dizin MP8_SCEN=UA MP8_UA500=1 node tests/browser-mp8.cjs # 500/16 14/0
node research/uzay-altyapi0/esitlik.cjs <K0> <aday> <kayıt|seed:size:ai[:s]> <ay> [çıkış]   # N/R/R2
node research/uzay-altyapi0/altyapi-kampanya.cjs <kök> <seed> <size> <ai> <ay> [çıkış]      # doğal yapı envanteri
N=16 OUT=x.json node research/ticaret-teslim-degeri0/perf-abba.cjs <K0> <aday> <kayıt>     # ABBA
```

K0 MP negatif kontrolü: K0 worktree'ye `tests/browser-mp8.cjs` + `tests/helpers/uzay-altyapi0-mp.cjs` geçici kopyalanıp koşuldu
(8/6; A2 düşer, A3 / D14 geçer), sonra geri alındı.

## Tuzaklar

- MP testinde `settle` bütün pencereleri kapatır; açık pencereye dayanan adım settle'dan sonra pencereyi yeniden açmalı.
- 500/16 sentetik ticaret fikstüründe korsanlar rota üzerinde konvoyu yağmalar (90 gün yağma kilidi sonraki teklifleri reddeder).
- Hiper Röle hızla tek bacakta kapı geçişi 0,01 günden kısa sürer; kapı bacağı ortasını yakalamak için `stepFleets(.0005)`.
- Dispatch fikstürü eski biçimle başlar: ilk Save8 yüklemesi kaydı kanonikleştirir (uzunluk değişir); bayt eşitliğini R ↔ R2 ile
  karşılaştırın. Eski fikstüre V2 anahtarı eklerken `EconomyLedger.start()`.

## Kalan

Doğal kapı olayı yok (12 KISMEN), Sensör Dizisi etkisiz (öneri), fetihte materyal dışı yapı sahipliği (öneri), ticarete kapı / röle
avantajı (karar), D15 dar AI freni yapılmadı (ölçüm israfı küçük). Fiziksel Android / WAN / Render NOT RUN. Paket 6 başlatılmadı.
