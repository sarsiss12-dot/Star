# BİLİM-PANEL-YENİLEME.0 devir

Sonuç: [BILIM-PANEL-YENILEME0-SONUC.md](BILIM-PANEL-YENILEME0-SONUC.md).

- **Dal:** `claude/stars-bilim-panel-yenileme0`. Taslak PR görev dalını hedefler (`claude/stars-bilim-panel-yenileme0-gorev` @ `098958e`).
- **Ürün tabanı:** PR #101 `3312cec`.
- **Değişen çalışma zamanı:** yalnız `ui.js` (bilim paneli yaşam döngüsü) ve `index.html` (tek CSS bloğu). Kimlik aynı: 96h10p58 / MP.8.9b57, Save8 v8, paket 4, protokol 1. ZIP yok; manifest yalnız iki SHA.

## Ne var

- **`ui.js` bilim bölümü:**
  - `scienceRender(focus)`: açık bilim yüzeyini `<template>` + `scienceMorph` ile yerinde günceller; yüzey / dünya / şablon yoksa `openScience`'a düşer.
  - `scienceKey(n)`: etiket | `data-a`+`data-x` (yoksa ilk sınıf) | `data-tech` | `data-sc`.
  - `scienceMorph(a,b)`: anahtarlı eşitleme; `<details>`'in `open` niteliğine dokunmaz.
  - `scienceBind(v)`: dokunma / pinch dinleyicileri görünüm başına bir kez (`v._scBound`).
  - `refreshScience`: imza aynıysa çık; `_surfacePointers` / `_surfaceUntil` (parmak / kaydırma) varsa bu tikte yazma; değilse `scienceRemember` + `scienceRender`.
  - `scienceAction` → `scienceRender` (eskiden `openScience`).
  - `scienceState`: misafir aynası yeniden kurulumunda aynı devletin açık bilim yüzeyi yeni dünyaya taşındıysa (`#diploPane._surfaceWorld===G.emps`, `_surfaceKey==='science'`) durumu taşır.
  - `p_bilim`: `.scViewport` `data-sc`, `.scDetail` `data-tech` (anahtar için).
- **`index.html`:** `/* BİLİM-PANEL-YENİLEME.0 — … */ .scGoal:focus-within .scGoalFocus{visibility:visible} /* END BİLİM-PANEL-YENİLEME.0 */` — kuyruk hedefi düğmesi odakta gizlenmez (eskiden dokunuş `.scGoal`'a düşüp hiçbir şey yapmıyordu).
- **Koruma:** `tests/helpers/ui-preservation.js` `isReviewedUI` başında blok tam metin SHA-256 `cc4f0309…0c21c9` ile çıkarılır.
- **Testler:**
  - `tests/browser-bilim-panel-yenileme0-sp.cjs` (B1–B10 × 3 görünüm; `BPY_BASELINE=1` çıktıyı `browser-sp-k0`'a yazar; `BPY_ONLY=<regex>`, `SP_VIEWS`, `BPY_UPDATES`; FAIL'de `FAIL-*.png`).
  - `tests/bilim_panel_yenileme0_test.js` (Node N1–N9; `STARS_ROOT`).
  - `tests/bilim_panel_yenileme0_equivalence_test.js` (`STARS_CONTROL_ROOT`; 3 tohum × 36 ay, `STARS_EQ_MONTHS`).
  - `MP8_SCEN=BP` (`tests/helpers/bilim-panel-yenileme0-mp.cjs`; `MP8_BP500=1` → 500/16/404). K0 için `STARS_RELAY_ROOT=<K0>`.
- **Araçlar:** `research/bilim-panel-yenileme0/sonda.cjs` (K0 / aday sonda; `SONDA_TOUCH_CONTROL=1`), `perf-abba.cjs` (ABBA).

## Dikkat

- **Bilim paneline yeni öğe eklerken** anahtar düşün: aynı ebeveyn altında aynı `nodeName` + aynı `data-a`/`data-x` (ya da aynı ilk sınıf) olan kardeşler sırayla eşleşir. Kimliği değişen bir bölüm (ör. başka teknolojinin ayrıntısı) için `data-tech` benzeri ayırt edici nitelik ver; yoksa eski düğüm yeni içerikle yeniden kullanılır (zararsız, ama `<details>` açık kalır).
- **`<details>` `open`** kasıtlı olarak eşitlenmez. Programla açıp kapatmak gerekirse doğrudan DOM'da yap (`p_bilim`'deki `s.detailOpen` yalnız ilk çizimde etkilidir).
- **`openScience` hâlâ tam yeniden kurar** (panelin ilk açılışı, Node kabuğu, yüzey yoksa). Yeni kod ilerlemede ya da eylemde `openScience` yerine `scienceRender` çağırmalı.
- **Misafir:** `scienceState` taşıması `guest-stars.js`'nin `#diploPane._surfaceWorld`'ü yeni dünyaya taşımasına dayanır. Bu davranış değişirse misafirde sekme / zoom / odak her aynada sıfırlanır (BP1 / BP3 / BP4 yakalar).
- **Misafir aylık araştırma** (`G.p.inc.ara`) aynadan yerel hesaplanır (ayna `inc:{}`); host'tan ~%7,9 farklı olabilir. Panel misafirin kendi değerini gösterir. Düzeltmek ayna / protokol kararı ister.
- **Perf aracı:** eşzamanlı döngüde MutationObserver kayıtları `takeRecords()` ile alınmalı (ilk sürümde `disconnect()` öncesi alınmadığından "eklenen düğüm" 0 görünüyordu).
- **K0 kökü** `git archive 3312cecb` sabit kopya olmalı; `browser-mp6.cjs` kendi kökünü kullanır, K0 için `NODE_PATH=<repo>/tests/node_modules node <K0>/tests/browser-mp6.cjs`.

## Komutlar

```sh
export STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium
node tests/browser-bilim-panel-yenileme0-sp.cjs
STARS_ROOT=<K0> BPY_BASELINE=1 node tests/browser-bilim-panel-yenileme0-sp.cjs
node tests/bilim_panel_yenileme0_test.js
STARS_CONTROL_ROOT=<K0> node tests/bilim_panel_yenileme0_equivalence_test.js
MP8_SCEN=BP STARS_OUTPUT=<dizin> node tests/browser-mp8.cjs
MP8_SCEN=BP MP8_BP500=1 STARS_OUTPUT=<dizin> node tests/browser-mp8.cjs
MP8_SCEN=BP STARS_RELAY_ROOT=<K0> STARS_OUTPUT=<dizin> node tests/browser-mp8.cjs
node research/bilim-panel-yenileme0/perf-abba.cjs <K0> . <çıkış.json> 2
node research/bilim-panel-yenileme0/sonda.cjs <kök> <çıkış>
```

## Sonraki adaylar (bu fazda yapılmadı)

- Fiziksel Android / internet / Render kabulü (SONUÇ §11 listesi).
- Misafir aylık araştırma değerini host'la eşitlemek (aynaya `inc.ara` ya da araştırma çarpanı girdileri; protokol / ayna kararı).
- 360–412 px yükseklikte açık `.scDetail`'in özet başlığını örtmesi (düzen).
- `browser-mp6.cjs` iki eski FAIL: misafir harita sistem seçimi zaman aşımı ve anlık normal kaynak fikstürü (P59 R1).
