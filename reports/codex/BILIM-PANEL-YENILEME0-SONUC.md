# BİLİM-PANEL-YENİLEME.0 — sonuç

Görev: [`BILIM-PANEL-YENILEME0.md`](../../BILIM-PANEL-YENILEME0.md). Yürüten: Claude Code. Devir: [BILIM-PANEL-YENILEME0-DEVIR.md](BILIM-PANEL-YENILEME0-DEVIR.md). Kanıt: `reports/codex/evidence/bilim-panel-yenileme0/`.

## 0. Özet

| Kapı | Karar | Kısa gerekçe |
| --- | --- | --- |
| **A — UI kararlılığı** | **TAMAM** | Açık bilim panelinde gerçek ilerleme sırasında `.scienceBox` / `.scienceRoot` / `.scViewport` yeniden kurulması K0'da 104/135 örnek → adayda 0/136. Sekme, zoom, odak, kaydırma, açık özet / ayrıntı korunur. Ay dönerken süren sürükleme K0'da kesiliyordu (ikinci yarı 0 px), adayda sürer (60 px). Gerçek dokunuşla SP 3 görünüm × 10 vaka 30/0; K0 aynı testte 13/17. |
| **B — taze veri** | **TAMAM** | Veri dondurulmadı. B7: 30 ardışık gerçek güncellemede (gün 1 → ~904) her güncellemede ekran = motor gerçeği (rp, rq, aylık araştırma, kuyruk), 1 teknoloji tamamlandı (başlangıç FİZİK rp'si **SENTETİK** `techCost−2`, tamamlanma motorun kendi ay adımı; §4), aylık araştırma 26 farklı değer aldı; kimlik `===`, `openScience` / `surfaceReplace(science)` 0, sıçrama 0. MP misafirde rp / rq host'la eşit; misafir aylık araştırma değeri host'tan %7,9 farklı (K0'da aynı, ayna yaklaşıklığı, açık bulgu §6). |
| **C — MP** | **TAMAM** (emülasyon) | `MP8_SCEN=BP` H + B + C: 100/9 6/0, 500/16 6/0; K0 aynı senaryoda 3/3 (misafir paneli her aynada yeniden kuruluyordu). Misafir paneli host 3 ay ilerlerken yerinde güncellenir, durum korunur, sızıntı yok, aynı `cid` tekrarında hedef iki kez çevrilmez, tamamlanmış teknoloji reddi, 4 sn hat kesintisi sonrası panel ve durum korunur. N / R / J / DA / DB anlamları korunur (§7). |
| **D — Save ve motor** | **TAMAM** | Motor, araştırma kuralları, AI, RNG, Save8 biçimi değişmedi. 3 tohum × 36 ay bilim paneli açık + görünüm eylemleri + her ay `UI.tick()`: her ay Save8 SHA-256 + RNG K0 ile birebir; K0 Save8'i adayda açılıp yeniden kayıt bayt bayt aynı. Görünüm eylemleri dünyaya / RNG'ye yazmaz; hedef dokunuşu tek mutasyon. |
| **E — perf ve regresyon** | **TAMAM** | Açık panel 120 güncelleme ABBA: p95 K0 4,2 → aday 2,4 ms (**−%42,9**), p50 −%58; kapalı panel fark %0 (A/A gürültüsü >%5 ama adayın her koşusu K0'dan hızlı). Tam Node 275 / 7031 / 54 FAIL / 14 NOT RUN: FAIL listesi PR #101 ile birebir, **yeni FAIL 0**. Chromium regresyonları PASS; `browser-mp6` 2 FAIL K0'da da aynı. |
| **F — saha** | **NOT RUN** | Fiziksel Android, gerçek internet, LAN, Render koşulmadı. |

- Değişen çalışma zamanı dosyaları yalnız **`ui.js`** (bilim paneli yaşam döngüsü) ve **`index.html`** (tek satırlık CSS bloğu). `RELEASE-MANIFEST.json` yalnız bu iki SHA.
- Kimlik aynı: **96h10p58 / MP.8.9b57**, Save8 **v8**, MP paket **4**, protokol **1**. Yeni Save8 / UI kalıcı alanı ve MP mesaj alanı yok; yalnız geçici `UI._science` / `UI._scienceWorld` / `UI._scienceSig` / `UI._scienceRenders`.
- ZIP, etiket, sürüm yok. main, Render, canlı relay ve ücretli işlemlere dokunulmadı.

## 1. Taban, ortam, kimlik

- **Taban:** PR #101 `3312cecb9b38ffd3dccbb15356371c59274a5ea6`. Görev dalı `claude/stars-bilim-panel-yenileme0-gorev` @ `098958e2b06587a815d95b27564c5869e0e5dbca` (yalnız görev belgesini ekler; ürün dosyaları tabanla aynı).
- **Çalışma dalı:** `claude/stars-bilim-panel-yenileme0`. Taslak PR görev dalını hedefler.
- **K0 kökü:** `git archive 3312cecb` sabit kopya (bağ / symlink değil). Bütün K0 koşuları bu kökten: SP Chromium (`STARS_ROOT`), MP relay (`STARS_RELAY_ROOT`), Node eşdeğerlik (`STARS_CONTROL_ROOT`), perf ABBA.
- **Ortam:** Node v22.23.5, Chrome for Testing (`/opt/pw-browsers/chromium`), Linux, 4 çekirdek. Chromium koşuları sırayla (aynı anda tek tarayıcı testi).
- **Görünümler:** 800×360, 844×390, 915×412, yatay, `isMobile` + `hasTouch`, **DPR 2** (her görünümde `devicePixelRatio` testte kaydedildi). Emülasyondur, fiziksel cihaz değildir.
- **Kimlik:** 96h10p58 / stars-v96h10p58 / MP.8.9b57, Save8 v8, paket 4, protokol 1. `python3 tools/verify-release.py` → "DOĞRULANDI: 19 dosya; oyun build 96h10p58" (`evidence/.../verify-release.txt`).

## 2. K0 — kök neden (değişiklikten önce)

Sonda: `research/bilim-panel-yenileme0/sonda.cjs` (844×390, tohum 22 orta/5, gerçek hızla oyun akarken açık bilim paneli). Çıktı `evidence/.../k0/sonda-k0.{json,txt}` ve `aday/sonda-aday.{json,txt}`.

| Ölçüm | K0 | Aday |
| --- | --- | --- |
| Gerçek hızla (×4) ilerleme, 100 ms örnek (gün 1 → 67) | 135 | 136 |
| `.scienceBox` / `.scienceRoot` / `.scViewport` yeni düğüm | **104 / 104 / 104** | **0 / 0 / 0** |
| Kullanıcının açtığı özet (`details.scSummary`) kapandı | **104** | **0** |
| Kaydırma sıçraması / zoom kaybı / sekme kaybı | 0 / 0 / 0 | 0 / 0 / 0 |
| Tek parmak sürükleme (ay dönmeden) | 105 px, ama görünüm yeni düğüm, `openScience` 1, 5 yeni dinleyici | 105 px, aynı düğüm, 0 dinleyici |
| Sürükleme sürerken ay döner (touch2): ilk yarı / ikinci yarı | 45 / **0 px** | 45 / **60 px** |
| 11 görünüm / mod eylemi (kuyruk, rota, mod, odak, sekme, filtre) | her biri `openScience` 1, kutu + kök yeni | `openScience` 0, kutu + kök aynı; görünüm yalnız sekme değişince yeni |

Kök neden (`ui.js`):

1. `refreshScience` (`UI.tick`, 0,4 sn) imza değişince (aylık araştırma geliri / rp / kuyruk her ay değişir) `openScience` çağırıyordu → `surfaceReplace(#diploPane,…,'science')` bütün paneli `innerHTML` ile yeniden yazıyordu. Bu, kullanıcının açtığı `<details>`'i kapatıyor, süren dokunmayı yeni düğümde sahipsiz bırakıyordu (ikinci yarı 0 px), her seferinde görünüme 5 yeni dinleyici bağlıyordu.
2. `scienceAction` (sekme, filtre, mod, kuyruk, rota, zoom adımı, odak, kaldır) da her dokunuşta `openScience` çağırıyordu.
3. Misafirde: ayna her kurulumda yeni `G.p` yaratır; `scienceState` `_scienceWorld!==G.p` görünce sekme / zoom / odak / konumları sıfırlıyordu (K0 MP: BP1 / BP3 / BP4 FAIL "yeniden kuruldu").

## 3. Değişiklik (dar)

**`ui.js`** (yalnız bilim bölümü, +67 / −8 satır):

- `scienceRender(focus)`: açık bilim yüzeyi (`#diploPane.show`, `_surfaceKey==='science'`, `_surfaceWorld===G.emps`) varsa `p_bilim()` çıktısını `<template>`'e yazar ve `.scienceRoot`'u **anahtarlı DOM eşitlemesi** ile yerinde günceller (`scienceMorph`). İçerik her çağrıda `p_bilim()`'den yeniden üretilir: **veri dondurulmaz**.
- `scienceKey(n)` = etiket | (`data-a`+`data-x`, yoksa ilk sınıf) | `data-tech` | `data-sc`. `.scViewport`'a `data-sc="<sekme>"`, `.scDetail`'e `data-tech="<id>"` eklendi: sekme değişince yalnız görünüm, odak değişince yalnız ayrıntı yenilenir.
- `scienceMorph`: `<details>` `open` niteliğine dokunmaz (kullanıcının açtığı özet / ayrıntı açık kalır); fazla düğümleri siler, eksikleri ekler.
- Yedek: yüzey yoksa / başka yüzey ya da dünya / `<template>` desteği yoksa (Node test kabuğu) eskisi gibi `openScience`.
- `scienceBind(v)`: dokunma / pinch dinleyicileri görünüm başına **bir kez** (`v._scBound`); pinch başlangıç zoom'u `scienceState()`'ten okunur (eski kapanış eski durum nesnesine bağlıydı).
- `refreshScience`: imza aynıysa hiçbir şey; parmak paneldeyse ya da kaydırma sürüyorsa (`_surfacePointers` / `_surfaceUntil`, mevcut `surfaceInput` kapısı) bu tikte DOM yazmaz, sonraki tikte yeniden dener; değilse `scienceRemember()` + `scienceRender()`.
- `scienceAction` → `scienceRender(focus)` (eskiden `openScience`).
- `scienceState`: misafir aynası yeniden kurulumunda **aynı devletin** açık bilim yüzeyi yeni dünyaya taşındıysa (`guest-stars` `#diploPane._surfaceWorld===G.emps`) durum korunur. Kayıt yükleme, yeni oyun, başka devlet → eskisi gibi sıfır.

**`index.html`** (tek CSS bloğu, `/* END BORSA-SADE-PANEL.0 */` sonrası):

```css
/* BİLİM-PANEL-YENİLEME.0 — kuyruk hedefi: .scReorder artık çizilmiyor; odakla gizlenen hedef düğmesi (focus-within) dokunuş / tık almıyordu */
.scGoal:focus-within .scGoalFocus{visibility:visible}
/* END BİLİM-PANEL-YENİLEME.0 */
```

- **Bulgu (K0'da da var):** `.scGoal:focus-within .scGoalFocus{visibility:hidden}` kuyruk hedef düğmesini odakta gizliyor, onun yerine göstermesi gereken `.scReorder` artık çizilmiyordu. Gerçek dokunuşta `pointerdown` odak verip düğmeyi gizliyor, `click` alttaki `.scGoal`'a düşüyor: **kuyruktaki hedefe dokunmak hiçbir şey yapmıyordu.** Tek satırlık blokla düğme görünür kalır. Yeni test B6 bu yolu gerçek dokunuşla sınar (K0 B6 FAIL).
- Koruma: `tests/helpers/ui-preservation.js` blok tam metin SHA-256 `cc4f0309abdf0bc75351b9d071291ff1fc5b8e21be2e5c4f5580d2aedd0c21c9` ile çıkarılır (aday → K0 baytı birebir). `ui.js` için yeni koruma adaptörü gerekmedi (mevcut koruma testleri §8'de).

**Değişmeyenler:** araştırma puanı üretimi, `researchTarget` / `setResearchMode` kuralları, ön koşullar, AI araştırması, otomatik / yarı otomatik mantık, bilim olay motoru, zaman / RNG, Save8 biçimi, MP yetkisi ve protokolü, `guest-stars.js` / `mirror.js` / mp-core (dokunulmadı).

## 4. KAPI A ve B — tek oyunculu gerçek Chromium (T1)

Test: `node tests/browser-bilim-panel-yenileme0-sp.cjs` (3 görünüm × B1–B10, DPR 2, gerçek `touchscreen.tap` / CDP dokunma olayları). Çıktı: aday `evidence/.../browser-sp/` (**30/0**), K0 `evidence/.../browser-sp-k0/` (`STARS_ROOT=<K0> BPY_BASELINE=1`, **13/17**).

| Vaka | Ne sınar | Aday (3 görünüm) | K0 |
| --- | --- | --- | --- |
| B1 | Panel gerçek dokunuşla açılır, DPR 2 | PASS | PASS |
| B2 | 3 dal + Geçmiş + filtre: kök aynı, dal başına kaydırma belleği | PASS | **FAIL** (kök yeni) |
| B3 | Zoom %70 / %100 / %160 + iki parmak pinch, görünüm aynı | PASS | PASS |
| B4 | Görünüm eylemleri (sekme, zoom, kuyruk aç / kapa, rota, odak, filtre) Save8'e (RNG durumu `rs` dahil) yazmaz, kök aynı | PASS | **FAIL** (görünüm eylemi kökü yeniden kurdu) |
| B5 | Tek parmak kaydırma: yanlış dokunuş 0 | PASS | PASS |
| B6 | Seçilebilir düğüm = tek mutasyon (yalnız oyuncu research / rq / rp); kilitli uzak hedef ön koşullarla; kuyruk hedefine dokunuş → odak + ayrıntı; Öne al / Kaldır; kuyruk; rota; modlar (Manuel / Yarı otomatik / Otomatik) | PASS | **FAIL** (kuyruk hedefi dokunuşu odaklamadı, §3 CSS bulgusu) |
| B7 | **Gerçek ilerleme**, 30 ardışık güncelleme | PASS | **FAIL** |
| B8 | Tamamlanmış düğüm dokunuşu hedef üretmez | PASS | 2 PASS / 1 FAIL |
| B9 | Kaydırma sürerken ay döner | PASS (45 + 60 px) | **FAIL** (ikinci yarı 0) |
| B10 | Panel kapalıyken bilim çizimi yok | PASS | 2 PASS / 1 FAIL |

- **B7 (gerçek ilerleme):** oyun gerçek hızla (×4) akar, 30 ardışık `refreshScience` güncellemesi (gün ≈1 → ≈904). Her güncellemede: kutu / kök / görünüm `===`, kaydırma sıçraması 0, açık özet / ayrıntı açık, ekrandaki rp / rq / aylık araştırma / kuyruk = motor gerçeği (`window.__bpyTruth`). `openScience` 0, `surfaceReplace(science)` 0, yeni görünüm dinleyicisi 0; `p_bilim` 30 / `scienceRender` 30. rp 0 → pozitif, aylık araştırma 26 farklı değer, **1 teknoloji tamamlandı** (`f_reaktor`).
  - **SENTETİK fikstür etiketi:** teknoloji tamamlanmasını 30 güncelleme içine sığdırmak için başta FİZİK rp'si `techCost−2`'ye kondu (yalnız test). Tamamlanma motorun kendi ay adımıyla oldu. Diğer bütün değerler gerçek oyun ilerlemesidir.
- B4 / B6: görünüm eylemleri (sekme, filtre, zoom, kuyruk aç / kapa, rota, odak) öncesi / sonrası `serialize()` birebir (Save8 RNG durumu `rs`'yi içerir); hedef dokunuşu `researchTarget` tam 1 kez, yalnız oyuncunun research / rq / rp alanları değişir (beklenen tek mutasyon).
- Sekme değişiminde yeni `.scViewport` beklenen davranıştır (anahtar `data-sc`); o sekmenin kaydırması geri konur. B2'deki 25 dinleyici = 5 sekme geçişi × 5 (her yeni görünüme bir kez); aynı görünümde yeniden bağlama 0.
- **390 px yükseklikte düzen notu (değiştirilmedi):** açık `.scDetail` mutlak konumludur ve özet başlığını örtebilir (B8 ilk koşu: dokunma noktası açık ayrıntı / özette; test önce gerçek dokunuşla ayrıntıyı, sonra özeti kapatır). K0'da da aynı; bu fazda düzen değiştirilmedi.

## 5. KAPI D — Save8 / RNG / motor (T4 kısmı)

| Test | Sonuç |
| --- | --- |
| `STARS_CONTROL_ROOT=<K0> node tests/bilim_panel_yenileme0_equivalence_test.js` | **4/0**: tohum 11 orta/6, 22 orta/5, 404 ulu/9 × 36 ay, bilim paneli açık + görünüm eylemleri + her ay `UI.tick()`; her ay Save8 SHA-256 + RNG K0 ile birebir. K0'da 36 ay oynanmış Save8 adayda açılır, panel açıkken yeniden kayıt bayt bayt aynı. |
| `node tests/bilim_panel_yenileme0_test.js` | **9/0** (K0'da `STARS_ROOT` ile 3/6). N1–N9: aynı devlet / aynı yüzeyde durum taşıma, kayıt yükleme / başka devlet / yüzey yokken sıfırlama, dinleyici bir kez, parmak / kaydırma sırasında erteleme, `scienceMorph` anahtarlı eşitleme ve `<details>` korunumu, `p_bilim` anahtarları ve mutasyonsuzluk, CSS bloğu. |
| `faz93d` / `faz93e` / `faz94d` (bilim paneli eski testleri) | 20/0, 34/0, 28/0 |
| SP B4 (Chromium) | görünüm eylemleri Save8 / RNG aynı |

## 6. KAPI C — MP (T2)

Senaryo: `MP8_SCEN=BP node tests/browser-mp8.cjs` (`tests/helpers/bilim-panel-yenileme0-mp.cjs`; `MP8_BP500=1` → 500/16/tohum 404). Üretim kipi relay süreci + TLS vekili + oyuncu başına kesilebilir hat, H 844×390, B 800×360, C 915×412, her oyuncu ayrı Chromium, misafir gerçek STARS arayüzünde. K0: aynı test, `STARS_RELAY_ROOT=<K0>`.

| Adım | Ne sınar | 100/9 aday | 500/16 aday | 100/9 K0 |
| --- | --- | --- | --- | --- |
| BP0 | B ve C paneli gerçek dokunuşla açar; B MÜHENDİSLİK %130 + odak + açık ayrıntı + açık özet + kaydırma, C TOPLUM %85 | PASS | PASS | PASS |
| BP1 | Host gerçek hızla 90 gün: misafir paneli yerinde güncellenir (≥3 ayna kurulumu, ≥2 veri güncellemesi), kimlik / sekme / zoom / odak / kaydırma / açık bölümler aynı, ekran = misafir dünyası, rp / rq = host | PASS | PASS | **FAIL** (kök yeniden kuruldu) |
| BP2 | Sızıntı yok: aynada başka devletin `rp` / `rq` / hedefi yok; B ekranı host `G.emps[B]` | PASS | PASS | PASS |
| BP3 | Elle mod dokunuşu; hazır düğüm dokunuşu → host'ta tek hedef, tek `research` komutu; host yanıtı düşürülüp **aynı cid** ile yeniden gönderim hedefi iki kez çevirmez; tamamlanmış teknoloji reddi; B paneli yerinde, C etkilenmez | PASS | PASS | **FAIL** (panel yeniden kuruldu) |
| BP4 | B hattı 4 sn kesilir, host ilerler: yeniden bağlanır, panel / durum korunur, rp host'a yetişir | PASS | PASS | **FAIL** (kök yeniden kuruldu) |
| **Toplam** | | **6/0** | **6/0** | **3/3** |

- **İlk koşu FAIL'i korundu** (`evidence/.../mp8-bp-100-aday-ilk-FAIL*`, `mp8-bp-500-aday-ilk-FAIL*`): BP1 "B: aylık araştırma ≠ host" (misafir 25,59, host 23,71). Kök: ayna `inc:{}` gönderir (`research/mp6/mirror.js`), misafir aylık geliri kendi aynasından `economyTick` ile **yerel hesaplar**; ayna federasyon / ticaret gibi bazı girdileri taşımadığından host'tan farklı çıkar. Bu, bu fazdan bağımsız **mevcut ayna yaklaşıklığıdır** (K0'da aynı fark: B %7,9, C %7,9). `ui.js` değişikliği ekonomiye dokunmaz. Testteki bu iddia benim yeni yazdığım ve sistemi yanlış varsayan bir beklentiydi; ölçüme çevrildi (`NOTE BP1 … fark=%7,9`), panelin misafirin kendi `e.inc.ara` değerini gösterdiği `truth` denetimi korunur. MP protokolüne alan eklemek kapsam dışı (görev: protokol alanı gerekiyorsa DUR); **açık bulgu** olarak devredildi.
- 100/9 ve 500/16 koşularında misafirlerin araştırma değerleri aynı çıktı: iki dünyada da (`metrics.actualWorld` 100 sistem / 12 devlet ve 500 sistem / 19 devlet doğrulandı) insan devletleri tasarım lobisinin aynı varsayılanıyla, aynı başkent normalleştirmesiyle başlıyor; ilk 90 günde araştırma yalnız başkente bağlı.

## 7. KAPI E — Chromium regresyonu (sıralı)

Çıktı: `evidence/.../regresyon/<ad>.txt` + `<ad>/`. Hepsi aday kökünde, sırayla (aynı anda tek tarayıcı testi).

| Test | Sonuç | Not |
| --- | --- | --- |
| `MP8_SCEN=DA` (aynı oda, 100/9) | **9/0** | PR #101 anlamı korunur |
| `MP8_SCEN=DB` (Save8 → yeni oda, 100/9) | **9/0** | B7 Save8 SHA eşitliği PR #101'deki gibi yalnız ölçülür (P62) |
| `MP8_SCEN=N` (ağ kopmaları) | **9/0** | |
| `MP8_SCEN=R MP8_MONTHS=6` (kayıt / relay / devam) | **5/0** | |
| `MP8_SCEN=J` (kayıt → yeni oda, olay / ilk tersane, aynı cid) | **5/0** | |
| `MP8_SCEN=I MP8_I_MIN=8` (500/16, host + 2 misafir, 8 dk) | **4/0** | |
| `browser-mp89-ui.cjs` (ortak UI ölçeği, menüler) | **28/0** | |
| `browser-beta-p01-panels.cjs` (ortak `#diploPane` yüzey değişimi) | **3/0** | |
| `browser-96h10.cjs` (PWA) | **27/0** | |
| `browser-mp6.cjs` (misafirde gerçek STARS arayüzü) | **9/2** (aday 2 koşu) | **K0'da da aynı 2 FAIL** (`regresyon/mp6-k0.txt`, 9/2): "harita ve panel etkileşimi" `waitForFunction` 25 sn zaman aşımı (misafirde sistem seçimi) ve "MP diplomasi" `rules:quote` (fikstür C → B **anlık normal kaynak** teklifi; P59 R1'den beri kapalı). Bilim ağacından araştırma hedefi vakası PASS. Değişiklikten bağımsız; fikstür bu fazda düzeltilmedi. |

## 8. KAPI E — tam Node (T4)

`STARS_TEST_WORKERS=3 node tests/run-all.js` → `evidence/.../node/runall-aday.txt` (paket günlükleri `node/logs/`), karşılaştırma `node/fail-fark.txt`.

| | Taban (PR #101 dizisi) | Aday |
| --- | --- | --- |
| Paket | 273 | **275** (+ `bilim_panel_yenileme0_test.js` 9/0, + `bilim_panel_yenileme0_equivalence_test.js`) |
| GEÇEN | 7022 | **7031** (+9) |
| KALAN (FAIL) | 54 | **54** |
| NOT RUN | 13 | **14** (+ eşdeğerlik testi: `STARS_CONTROL_ROOT` ister; ayrı koşuda 4/0, §5) |

- FAIL > 0 olan 17 paket ve her birinin geçen / kalan sayısı tabanla **birebir aynı**: **yeni FAIL 0**. (Taban listesi önceki fazın aynı ortamdaki koşusu; bu fazın değişikliği o paketlere dokunmaz.)
- Bilim paneli ve UI koruma paketleri PASS: `faz93d` 20/0, `faz93e` 34/0, `faz94d` 28/0, `ui-preservation` kullanan 12 paketin 11'i PASS; `faz96h31_compact_construction_test.js` 14/1 tabanda da aynı 14/1 (eski FAIL).
- Tam koşunun yeniden yazdığı izlenen dosyalar (`tests/audit-95d/…png`, `tests/audit96e1/…json`, `tests/navy-95a-after-*.json`) ve izlenmeyen `tests/audit96g2/` geri alındı / silindi.
- `python3 tools/verify-release.py` → DOĞRULANDI (19 dosya, 96h10p58). Manifestte yalnız `ui.js` ve `index.html` SHA'sı değişti.

## 9. KAPI E — performans (T3)

Araç: `node research/bilim-panel-yenileme0/perf-abba.cjs <K0> <aday> <çıkış.json> 2` (sıra K0 aday aday K0 × 2 tur = her kök 4 koşu, her koşu ayrı Chromium bağlamı, 844×390, tohum 22 orta/5). Çıktı `evidence/.../perf/perf-abba.json`.

- **Açık panel ölçümü:** MÜHENDİSLİK, %130, odak + açık ayrıntı, açık özet, kuyruk açık; 120 güncelleme = **SENTETİK imza değişimi** (`E.rp.muh += 0,5`, yalnız ölçüm; oyun ilerlemez) + `UI.refreshScience()` + zorunlu yerleşim (`offsetHeight`). Gerçek veri akışı B7'de ayrıca sınandı.
- **Kapalı panel:** 120 × `UI.tick()` ve `refreshScience` (panel kapalıyken yeni maliyet var mı).

| Ölçüm (480 örnek / kök) | K0 | Aday | Fark |
| --- | --- | --- | --- |
| Açık panel güncellemesi p50 | 3,1 ms | 1,3 ms | **−%58,1** |
| Açık panel güncellemesi p95 | 4,2 ms | 2,4 ms | **−%42,9** |
| Açık panel ortalama | 3,31 ms | 1,45 ms | |
| Kapalı panel `UI.tick` p50 / p95 | 0,1 / 0,2 ms | 0,1 / 0,2 ms | %0 / %0 |
| Güncelleme başına eklenen DOM düğümü (MutationObserver, `takeRecords`) | **1** (her güncellemede yeni kök) | **0** | |
| 120 güncelleme sonunda aynı `.scViewport` / kaydırma / açık özet | hayır / 137,41 / **kapalı** | **evet** / 137,41 / **açık** | |

- Koşu başına açık panel p95: K0 3,8 / 4,2 / 4,2 / 4,3 ms; aday 2,9 / 2,0 / 2,2 / 2,4 ms. Adayın en kötü koşusu K0'ın en iyi koşusundan düşük.
- A/A (aynı kökün koşuları arası p95 farkı): açık panel K0 %13,2, aday %45 (2,0 ↔ 2,9 ms); kapalı `UI.tick` K0 %0, aday %50 (0,2 ↔ 0,3 ms; `performance.now` 0,1 ms çözünürlüğünde tek basamak). A/A gürültüsü %5'in üstünde; yine de adayın her koşusu K0'dan hızlı olduğundan "p95 ≤ +%5" hedefi gürültüden bağımsız karşılanır. Kapalı panelde fark ölçüm çözünürlüğünün altındadır; panel kapalıyken yeni maliyet yok (`refreshScience` yüzey açık değilse eskisi gibi hemen döner).
- **İlk koşu korunur** (`perf/perf-abba-ilk.{json,txt}`): p95 K0 4,0 → aday 2,1 ms (−%47,5), p50 −%60, kapalı panel %0. O koşuda araç MutationObserver kayıtlarını `disconnect()` öncesi `takeRecords()` ile almadığı için "eklenen düğüm" iki kökte de 0 görünüyordu (araç hatası; süre ölçümünü etkilemez). Araç düzeltildi, yeniden koşuldu.

## 10. Bilinenler, sınırlar, NOT RUN

- **Saha (F) NOT RUN:** fiziksel Android, gerçek internet, LAN, Render. Bütün dokunma testleri Chromium emülasyonudur (`isMobile`, `hasTouch`, DPR 2).
- **Açık bulgu — misafir aylık araştırma değeri:** misafir aylık araştırma gelirini aynadan yerel hesaplar (ayna `inc:{}`), host'tan ~%7,9 farklı gösterebilir (K0'da aynı). Düzeltmek ayna / protokol kararı ister; bu fazda dokunulmadı.
- **Düzen notu:** 360–412 px yükseklikte açık `.scDetail` özet başlığını örtebilir (K0'da aynı); değiştirilmedi.
- **Sekme değişimi** yeni `.scViewport` oluşturur (tasarım; dal başına kaydırma geri konur). Aynı sekmede görünüm düğümü kalıcıdır.
- **Kaydırma sırasında erteleme:** parmak paneldeyken ya da kaydırma sürerken o tikte çizim yapılmaz; veri en geç parmak kalktıktan sonraki tikte (0,4 sn) yetişir. Veri dondurulmaz: imza her tikte karşılaştırılır.
- Yeni ölçüm aracı / test dosyaları: `research/bilim-panel-yenileme0/{sonda,perf-abba}.cjs`, `tests/browser-bilim-panel-yenileme0-sp.cjs`, `tests/bilim_panel_yenileme0_test.js`, `tests/bilim_panel_yenileme0_equivalence_test.js`, `tests/helpers/bilim-panel-yenileme0-mp.cjs`, `tests/browser-mp8.cjs` içinde `BP` senaryosu (yalnız ekleme).
- Açık kalanlar (görev gereği dokunulmadı): PR #94 / #95 Save8, PR #97 CPU, PR #101 Android / internet NOT RUN.

## 11. KAPI F — iki Android için kısa elle kabul listesi

Yatay, gerçek parmakla; tek oyunculu ve MP (host + misafir) ayrı:

1. Bilim panelini aç (BİLİM), MÜHENDİSLİK dalına geç, ağacı sağa / aşağı kaydır, zoom'u + ile %130'a getir, bir düğüme dokun (ayrıntı açılsın), üstteki özeti aç.
2. Oyunu ×4 hızda 2–3 ay akıt, paneli izle: ağaç yerinden **sıçramamalı**, zoom / sekme / açık özet / ayrıntı **kapanmamalı**, ilerleme sayıları ve aylık araştırma **değişmeli**.
3. Ay dönerken ağacı parmakla kaydırmayı sürdür: kaydırma **kesilmemeli**.
4. TOPLUM ve FİZİK dallarına geç, geri MÜHENDİSLİK'e dön: her dalda bıraktığın kaydırma yerinde olmalı.
5. Kuyruktaki bir hedefe dokun: o teknoloji odaklanıp ayrıntısı açılmalı (K0'da hiçbir şey olmuyordu). Öne al / Kaldır çalışmalı.
6. İki parmakla yakınlaştır / uzaklaştır; tek parmak kaydırırken yanlışlıkla hedef seçilmemeli.
7. MP misafirde 1–6'yı tekrarla; host hızlandırırken misafir paneli aynı kalmalı. Wi-Fi'yi 5 sn kapatıp aç: panel ve durum korunmalı.
8. Bir düğümü hedef seç: host'ta tek kez uygulanmalı (misafir ve host bilim panelinde aynı hedef).

## 12. İlk FAIL'ler (silinmedi)

- SP aday ilk tam koşu: B8 844×390 "dokunma noktası başka öğede" (açık `.scDetail` / özet dokunuşu örtüyordu) → test önce ayrıntıyı, sonra özeti gerçek dokunuşla kapatır. Daha önce B6 kuyruk hedefi dokunuşu FAIL → §3 CSS bulgusu (ürün düzeltmesi). Son koşu 30/0.
- MP BP ilk koşu 100/9 ve 500/16: BP1 "aylık araştırma ≠ host" (§6) → `mp8-bp-*-ilk-FAIL*`.
- Perf ilk koşu: araç MutationObserver kaydı hatası (§9) → `perf/perf-abba-ilk.*`.
- `browser-mp6.cjs` 9/2 iki koşu + K0 9/2 (§7).

## 13. SHA'lar

- Ürün tabanı PR #101 `3312cecb9b38ffd3dccbb15356371c59274a5ea6`; görev dalı `098958e2b06587a815d95b27564c5869e0e5dbca`.
- Kod commit'leri: `312bbb4` (`ui.js`), `6183ac1` (CSS bloğu, koruma, testler, perf aracı). Son commit SHA'sı PR açıklamasında.
- `ui.js` SHA-256 `6a62fe9ecf96da3b342e50943abea44615451799bbe3a6d3a227e74a3680db50` (K0 `b883f640…5fff`).
- `index.html` SHA-256 `882b9a986ce07a0f2ea35ca76f7f45548e22fa777b1e5c349a7d438d9620391e` (K0 `862a6fce…03e8`).
- CSS bloğu SHA-256 `cc4f0309abdf0bc75351b9d071291ff1fc5b8e21be2e5c4f5580d2aedd0c21c9`.
