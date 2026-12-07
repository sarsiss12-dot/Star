# BORSA-İLAN-SÜRESİ-SÜRESİZ.0 devir

Sonuç: [BORSA-ILAN-SURESI-SURESIZ0-SONUC.md](BORSA-ILAN-SURESI-SURESIZ0-SONUC.md). Dal `claude/stars-borsa-ilan-suresiz0`. Taslak PR, görev dalını hedefler (`claude/stars-borsa-ilan-suresiz0-gorev` @ `87b5290fc378217821980977188ffe7348cf64e9`). Ürün tabanı PR #99 `05cb6d66ac0ea8eba5cd9521b64e32d3e48aec77`.

Kimlik aynı: 96h10p58 / MP.8.9b57, Save8 v8, paket 4, protokol 1. ZIP yok; manifestte yalnız `commerce.js` ve `ui.js` SHA'ları değişti.

## Temsil (tek kural)

- Süresiz ilan = mevcut sayısal alan `L.until === Commerce.boardOpenEnd` (`9e15`). Yeni alan, `board.v` değişikliği, `Infinity` / `null` / metin YOK.
  - Sonlu, güvenli tam sayı; JSON'da `9000000000000000` olarak aynı sayıya döner.
  - Transit izninin `Number.MAX_SAFE_INTEGER`'ından ayrı.
  - `G.day` bu değere ulaşmaz. Bu yüzden mevcut her `until` tüketicisi değişmeden doğru çalışır: `boardTick` (`G.day>=L.until`), `boardBidIssue`, `boardOwnerIssue`, `boardView` (`L.until>G.day`), AI teklif taraması, ana ekran sayımı.
- Sorgu: `Commerce.boardForever(L)`. Yeni kodda `L.until===9e15` yazma, bunu çağır.
- İstek: `spec.days===0` → süresiz. Yalnız insan; AI'da `'Süresiz ilan yalnız oyuncunun açık seçimiyle'` ile ret.
  - `boardNorm` eksik `days`'i 180 yapar; AI ve eski istemci etkilenmez. AI `boardAiTick` hâlâ `days:120`; `aiTalk` beklemesi 120 + 90 = 210 gün.
  - MP `board` komutu `spec`'i aynen taşır, yeni ağ alanı yok.
- `boardRestore` sertleştirmesi: `until` yalnız `boardOpenEnd` ise ya da `until−born ≤ maxDays` (360) ise kabul edilir. Aksi hâlde ilan atılır, kayıt yine yüklenir.
  - K0 `born+5000` ve `1e300` gibi aşırı değerleri sessizce kabul ediyordu.
  - Eski meşru kayıtlarda süre her zaman ≤ 360'tır.
- **Geriye uyum notu:** süresiz ilan içeren bir kayıt eski (K0) sürümde açılırsa ilan açık kalır, ancak kalan gün dev bir sayı olarak görünür. İleri uyum (K0 kaydı → aday) tam.

## Kod

- **`commerce.js`:** `boardOpenEnd`, `boardForever`, `boardSpecIssue` (days 0), `boardPost` (until + yalnız süresizde bildirim eki), `boardRestore` (süre sınırı).
- **`ui.js`:**
  - `mktSel forever:toggle`; süresiz açıkken `days` seçimi ve `mktStep days` etkisiz, `M.days` korunur.
  - `mktQuick` artık `days` atamaz.
  - `boardUi().forever` varsayılan `false`; `boardSpec` `days:M.forever?0:M.days`.
  - Liste ve İlanlarım `left(L)` → "Süresiz" / "N gün".
- **`ui.js` days yuvası `data-mkf="days"`:**
  - "İLAN PANOSUNDA KALMA SÜRESİ".
  - `.mktDays` 30/90/180/360.
  - `.mktDaysFine` ±30 + `.mktForever` (`aria-pressed`).
  - `.mktForeverNote`.
  - Özette `.mktSumDays`.
  - Düğüm yapısı iki durumda aynıdır; yalnız sınıf, `disabled` ve metin değişir. Not ve özet satırı iki metni aynı ızgara hücresinde tutar (görünmeyen `visibility:hidden`), böylece anahtar yüksekliği değiştirmez. Aksi hâlde panel en alttayken kaydırma kırpılıyordu (ilk Z3 FAIL kökü).
- **Form karşılaştırma testleri:** `mktMorph` `disabled` özniteliğini sona ekler. Bu yüzden canlı form ile `boardFormHtml()` innerHTML metniyle değil, `isEqualNode` ile karşılaştırılmalı.

## Test

- **Node:** `node tests/borsa_ilan_suresiz0_test.js` (L1–L8, 8).
  - K0 negatif: `STARS_ROOT=<git archive 05cb6d6>` → 2/6 beklenir (L1 / L7 geçer).
  - T0 araştırma sondası: `research/borsa-ilan-suresiz0/t0-probe.cjs <kök> <çıkış.json>`.
- **SP:** `STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium node tests/browser-borsa-ilan-suresiz0-sp.cjs` (Z1–Z7 + sayfa hatası × 3 görünüm, 24).
  - K0: `BIS_BASELINE=1 STARS_ROOT=<K0>` (3).
- **MP:** `MP8_SCEN=BZ node tests/browser-mp8.cjs` (`tests/helpers/borsa-ilan-suresiz0-mp.cjs`, BZ0–BZ4, 6). Kapsadığı akışlar:
  - Misafir süresiz ilanı dokunuşla verir.
  - Öteki misafir "Süresiz" görür.
  - Yeniden bağlanma ve 2000 gün.
  - Kayıt → yeni oda → DEVAM ET.
  - Misafirin iptali.
- **Eski testlerin çıktı yeri:** `browser-borsa-sade-panel0-sp.cjs` ve `browser-p59-borsa-sp.cjs`, `STARS_OUTPUT` verilmezse kendi eski kanıt dizinlerini ezer. Regresyonu `STARS_OUTPUT=<yeni dizin>` ile koş.

## Bilinenler / sonraki adaylar

- **Misafir rota önizlemesi:** misafir formu kapasiteyi kendi aynasından hesaplar ve "Uygun rota yok" diyebilir; host kabul eder. K0'dan devreden durumdur, bu fazda dokunulmadı. BZ testi misafir miktarını host kapasitesine indirerek ilerler.
- **Açık kalanlar:**
  - P62 genel Save8 farkı.
  - PR #97 geç oyun / borsalı CPU artışı.
  - Fiziksel Android, internet ve Render NOT RUN.
