# A/son — nihai aday N/R/R2 (yarım gün 360, 120'de bir yeniden yükleme)

- `nrr-f500-123-ay240.jsonl`, `nrr-g500-404-ay300.jsonl`, `nrr-f100-x-ay180.jsonl`: aday b40a47d6 (C9b). f100-11 / f100-404 / f500-123 / g500-404 R = R2 = N.
  f100-123 ay180 → yarım gün 240 (gün 5520) fark, RNG eşit.
- `nrr-k0-f100-123-ay180.jsonl`: aynı kayıt K0 (3bd83503) kökünde → aynı fark (K0'da var).
- Kök (yukleme-kimlik.cjs + iz): gün 5520 ay başında `crisisTick` → `spawnCrisisWave` → `ensureCrisisEmpire` kriz devletini doğurur.
  1. Yükleme `normalizeDiplomaticBindings` → `endTreatiesForWar` canlı her savaş çiftinde ally / pact = false yazar; doğuş yazmıyordu.
  2. "ortak tehdit" fraksiyon +14 economyTick'ten sonra gelir; mods bayat (A1 tehdit sınıfı), devlet 6'da tolerans aşıldı.
  3. Kriz devletinin türetilmiş ekonomisi (savaşlı mods, gelir, lüks, araştırma kaydı) yalnız yüklemede kuruluyordu.
- Düzeltme A3 (main.js `ensureCrisisEmpire` + `crisisTick`): üçü de; RNG çekmez. Test `tests/teknik_kabul0_a3_test.js` aday 4/0, b40a47d6 2/2, K0 1/3.
- `nrr-a3-f100-x-ay180.jsonl` (A3 ile): f100-11 / f100-404 bitiş SHA + RNG b40a47d6 ile bayt bayt aynı (kriz o pencerede doğmuyor).
  f100-123: ilk fark yarım gün 250, yalnız devlet 6 `_powAt/_pressAt/_powC/_press` (güç / baskı önbellek damgası); RNG eşit, yarım gün 360 bitiş
  N = R = R2. Fark kaydedilmeyen keşif önbelleğinden: R'de `explorationContext → reinforcementThreats → claimOf → influenceAt → borderPressure → totalPower`
  aynı yarım günde çağrılıyor, N'de önbellekten dönüyor. Geçici damga sınıfı (K0'da var olan G.vis / keşif anlık görüntüsü sınıfı), durum ayrışması değil; düzeltilmedi.
