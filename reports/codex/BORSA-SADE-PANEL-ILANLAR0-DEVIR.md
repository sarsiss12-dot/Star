# BORSA-SADE-PANEL-İLANLAR.0 devir

Sonuç: [BORSA-SADE-PANEL-ILANLAR0-SONUC.md](BORSA-SADE-PANEL-ILANLAR0-SONUC.md). Kod bitiş `b763f359784ecdadc5fc5b93e55e828e9b5f51ec`. Dal `claude/stars-borsa-sade-panel0`. Taslak PR, görev dalını hedefler (`claude/stars-borsa-sade-panel0-gorev` @ `6b490a603ac49edcef1add0f254b5deb2f2b8e02`). Ürün tabanı PR #97 `3023a490eecfef0fde670ca1cef1a2f290414f7d`.

Kimlik aynı: 96h10p58 / MP.8.9b57, Save8 v8, paket 4, protokol 1. ZIP yok; manifestte yalnız `ui.js` ve `index.html` SHA'ları değişti.

## Kod (yalnız UI)

- **`ui.js` Borsa gezinmesi**
  - `UI.boardUi().tab` değerleri: `home` (ana ekran, varsayılan; Borsa düğmesi her zaman buraya), `list` (Pazar), `new` (İlan Oluştur), `offers`, `mine`, `contracts`. Bilinmeyen değer → `list`.
  - Ana ekran `boardHomeHtml(rows, waiting)`. İlanlar bölümü `boardHtml`'in geri kalanıdır: `.mktBoard[data-view]`, ‹ BORSA (`mktHome`), `.mktMain` (LİSTE / İLAN OLUŞTUR), `.mktSub`.
- **Yerinde güncelleme `UI.marketRender()`**
  - Form eylemleri (`mktSel`, `mktStep`, `mktQuick`, `mktBidOpen`, `mktCtrOpen`) bunu çağırır.
  - İlan Oluştur'da yalnız `#mktForm` içi eşitlenir (`boardFormHtml` → template → `mktMorph`); öteki görünümlerde `.mktBoard`.
  - Kapı (MP bekleme / `marketOpen` / Arındırıcı), görünüm uyuşmazlığı ya da panel kapalıysa `openMarket()`'a düşer.
  - Yeni form alanı eklerken alanı **sabit bir `data-mkf` yuvasının içine** koy. Koşullu alan yuvayı boş bırakır, yuvanın kendisi kalkmaz. Yoksa anahtarlı eşitleme üst düzeyde `replaceChildren` yapar ve kaydırma / odak kaybolur.
  - `mktKey` anahtarı = etiket + `id` + `data-mkf` + `data-id` + `data-a` + `data-x`. Aynı düzeyde aynı anahtarlı iki öğe olursa sıraya göre eşlenir; düğme metnini anahtara katma.
- **`boardFormHtml()`** salt okunurdur: `boardSpecIssue` / `boardNorm` / `boardOnceCap` / `boardFee`, `G.p.res`. `boardView` ve `boardRouteInfo` çağırmaz. Dünyaya yazan ya da RNG çeken kod ekleme.
- **`boardFocus(id)`** (bildirim `case 'borsa'`): kendi ilanı → canlı teklif varsa `offers`, yoksa `mine`. Başkasının ilanı → karşı teklif bekliyorsa `offers`, yoksa `list` + süzgeç `all`. Satıra `.mktFocus` ve `scrollIntoView`.
- **`index.html`**: tek CSS bloğu `/* BORSA-SADE-PANEL.0 … END BORSA-SADE-PANEL.0 */`, koruma zincirinde tam metin SHA-256 ile çıkarılır (`tests/helpers/ui-preservation.js`). Bloğu değiştirirsen hash'i güncelle; hash'i gevşetme.
- **`research/mp6/client/guest-stars.js`**: VIEW listesinde `mktHome`. Ayna güncellemesi açık Borsa panelini `marketRender` ile yerinde günceller; misafir taslağı host paketiyle sıfırlanmaz.
- **Kural:** MP testi koşarken çalışma zamanı dosyasını düzenleme (relay `integrity` özeti başta hesaplanır).

## Test

- **SP:** `STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium node tests/browser-borsa-sade-panel0-sp.cjs` (S0–S6 × 3 görünüm, 21).
  - K0 negatif kontrol: `BSP_BASELINE=1 STARS_ROOT=<git archive 6b490a6>`.
  - 64 ilan perf: `BSP_PERF=1` (ABBA için `STARS_ROOT` ile K0 / aday sırayla; süreye `offsetHeight` dahil).
  - `STARS_OUTPUT` verilmezse kanıt dizinine yazar.
- **MP:** `MP8_SCEN=BS node tests/browser-mp8.cjs` (`tests/helpers/borsa-sade-panel0-mp.cjs`, BS0–BS4, 6). Borsa MP regresyonu: `MP8_SCEN=BI`, `TI`, `CB`.
- **Eski testler:** `tests/browser-p59-borsa-sp.cjs` (`TIG_BOARD=1` dahil) ve `helpers/p59-borsa-ilan0-mp.cjs` ana ekrandan **İLANLAR**'a dokunarak girer (`.mktEnter`). Yeni Borsa testinde de önce ana ekran → İLANLAR, sonra LİSTE / İLAN OLUŞTUR.
- **Tam ay eşitlik / CPU:** `SAMPLES=12 node research/ticaret-menzil-3ten5e0/performans.cjs <K0> <aday> <çıkış.json> <kayıt.gz>…`.

## Bilinenler / sonraki adaylar

- **Misafir rota önizlemesi:** misafir formu `boardOnceCap` / `boardSpecIssue`'yu kendi aynasından hesaplar ve başka devletin limanını görmediğinde "Uygun rota yok" diyebilir; host kabul eder. K0'dan devreden durum. Çözüm host'tan salt okunur kapasite sorgusu olur; ağ alanı gerektiren ayrı karar.
- **Açık kalanlar:**
  - P62 genel Save8 farkı.
  - PR #97 geç oyun / borsalı CPU artışı.
  - Fiziksel Android, internet ve Render NOT RUN.
- **Tam Node'da bilinen FAIL'ler:** K0 ile aynı 19 FAIL + 13 NOT RUN paketi (eski pinler, kontrol kökü verilmeyen eşdeğerlik testleri, Node v22 coğrafya farkı).
