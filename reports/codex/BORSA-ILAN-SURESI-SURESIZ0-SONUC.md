# BORSA-İLAN-SÜRESİ-SÜRESİZ.0 — sonuç

**Yürütücü:** Claude Code. **Tarih:** 7 Aralık 2026. **Dal:** `claude/stars-borsa-ilan-suresiz0` (uygulama), taslak PR → `claude/stars-borsa-ilan-suresiz0-gorev`.

| | Tam SHA |
|---|---|
| Başlangıç HEAD (görev dalı, belge commit'i) | `87b5290fc378217821980977188ffe7348cf64e9` |
| Ürün tabanı K0 (PR #99, `claude/stars-borsa-sade-panel0`) | `05cb6d66ac0ea8eba5cd9521b64e32d3e48aec77` |
| Kod / test / kanıt bitiş HEAD'i (bu raporun ölçtüğü ağaç) | `b42ee2ebe1f050aca22b92cb14a12260447d5ffc` |
| Rapor commit'i | kapanış mesajında ve PR'de verilir (rapor kendi SHA'sını içeremez) |

- Görev dalı ile PR #99 dalı çalışma süresince hareket etmedi (`git ls-remote`: görev `87b5290…`, sade-panel0 `05cb6d6…`). Görev dalı K0'a yalnız görev belgesini ekler; ürün dosyaları aynıdır.
- PR #98 koduna dokunulmadı.
- Sürüm kimliği değişmedi: `96h10p58` / `stars-v96h10p58` / MP.8.9b57, Save8 **v8**, MP paket **4**, protokol **1**.
- Manifestte yalnız `commerce.js` ve `ui.js` SHA'ları güncellendi; `tools/verify-release.py` → "DOĞRULANDI: 19 dosya".
- ZIP, etiket, yayın, main, Render ve ücretli işlem yok.

## 1. Kısa sonuç

İlan formunda **İLAN PANOSUNDA KALMA SÜRESİ** artık tek dokunuşla seçiliyor: hazır 30 / 90 / 180 / 360 gün ve ince ayar ±30. Aynı yerde isteğe bağlı **♾ SÜRESİZ** anahtarı var.

- Anahtar varsayılan kapalı. Açılınca ilan eşleşene ya da sahibi iptal edene kadar panoda kalır.
- Kapatılınca önceki sonlu gün geri gelir.
- Liste, İlanlarım ve Gelen Teklifler satırlarında süresiz ilan "Süresiz" görünür; büyük sayı ya da `NaN` çıkmaz.

**Temsil:** Süresiz ilan mevcut sayısal `L.until` alanında sonlu bir tam sayı olan `Commerce.boardOpenEnd = 9e15` ile tutulur. Bu yüzden Save8 v8 biçimi, MP komutu ve ağ alanları değişmedi; DUR koşulu oluşmadı.

**Değişmeyenler:** kotalar (64 / 4 / 2 / 30 günde 6), ücret (eşleşmede bir kez), AI'nın 120 günlük ilanı, görünürlük, insan son onayı ve fiziksel konvoy kuralları aynı. Aylık sözleşmenin süresi ve sefer sıklığı sonlu, ilandan ayrı.

**Form davranışı:** PR #99'un yerinde form güncellemesi korundu. Süresiz anahtarı, hazır gün ve şablon dahil 30 karışık dokunuşta:
- Panel yeniden kurma, `openMarket`, `boardHtml` ve `boardView` çağrısı 0.
- `#diploPane`, `.mktBoard` ve `#mktForm` aynı düğüm kaldı.
- Kaydırma ve odak korundu.
- Dünya, RNG ve ilan defteri değişmedi.

| Kapı | Karar |
|---|---|
| A · Süre seçimi / UI | **TAMAM** |
| B · Yaşam döngüsü | **TAMAM** |
| C · Save8 / MP biçim güvenliği | **TAMAM** (geri uyum notu §3.4) |
| D · Ekonomi / gizlilik | **TAMAM** |
| E · Mobil / Node / CPU | **KISMEN**: otomatik kabul tam ve yeni FAIL 0. Tam ay A/A gürültüsü ±%9 hedefin (≤ +%5) üstünde; ikinci AB ölçümü medyanda −%0,6 / −%0,8. Form düzenlemesi mutlak olarak 0,2–0,5 ms yavaş. Fiziksel Android / internet NOT RUN. |
| F · Kapsam | **TAMAM** |

## 2. T0 — K0 (PR #99) negatif kontrol

Kaynaklar:
- Sonda `research/borsa-ilan-suresiz0/t0-probe.cjs`, kanıt `evidence/borsa-ilan-suresi-suresiz0/t0/probe-k0.json` ve `probe-aday.json`.
- Node testi `tests/borsa_ilan_suresiz0_test.js`, K0 çıktısı `evidence/.../node/k0.txt`.

| Ölçüm | K0 | Aday |
|---|---|---|
| `days:0` | "İlan süresi 30–360 gün" ile **ret** | kabul; `until = 9e15` (insan) |
| `days:30` / `360` | kabul | kabul (aynı) |
| `days:361` | ret, aynı ileti | ret, aynı ileti |
| Sonlu ilan `until−1` / `until` | açık / süresi doldu → `expired` | aynı |
| Kayıtta `until = born+5000` | **sessizce kabul**, 5000 gün sonra `expired` | ilan atılır (kayıt yüklenir) |
| Kayıtta `until = 1e300` | **sessizce kabul**, sonsuza dek açık | ilan atılır |
| Kayıtta `until = 9e15` | kabul (K0 için büyük bir sonlu gün) | kabul, süresiz |
| SP formda hazır gün / Süresiz anahtarı | yok (`BIS_BASELINE=1`, 3 görünüm PASS) | var |
| Node L1–L8 | 2 / 6 (yalnız sonlu L1 ve L7 geçer) | **8 / 0** |

Sonuç: K0'da süresiz ilan temsil edilemiyordu. Ayrıca kayıttaki keyfî büyük bir `until` doğrulamadan geçiyordu; aday bu açığı kapatır.

## 3. Temsil ispatı (Save8 v8 / MP protokolü sabit)

### 3.1 Seçilen değer

- `Commerce.boardOpenEnd = 9e15`. Sonlu, `Number.isSafeInteger(9e15) === true` (`9e15 < 2^53−1 ≈ 9,007e15`).
- `JSON.stringify` çıktısı `9000000000000000`, `JSON.parse` aynı sayıya döner.
- Transit izninin süresizliği (`Number.MAX_SAFE_INTEGER`) ve sözleşme `c.until`'i ile **çakışmaz**. Test L6 sözleşme ve transit `until`'lerinin hiçbirinin 9e15 olmadığını doğrular. L3 süresiz ilandan doğan aylık sözleşmenin `c.until − c.born = 180` (6 ay × 30) ve sonlu olduğunu doğrular.
- `G.day` gün sayısıdır (yıllar 365×; 9e15 gün ≈ 2,5·10¹³ yıl), bu sınıra erişilmez.

### 3.2 Mevcut `until` tüketicileri — kod değişmeden doğru

| Tüketici | Koşul | Süresizde |
|---|---|---|
| `boardTick` | `G.day >= L.until` → `expired` | hiç tetiklenmez (L2: gerçek `advanceCargo` 400 gün, +1.500 gün; SP Z5 / MP BZ3 +2000 gün → `open`) |
| `boardBidIssue` / `boardOwnerIssue` | süresi doldu reddi | yok (L2 1.900. günde teklif; L8 1.500. günde karşı teklif → kabul → son onay) |
| `boardView` | `L.until > G.day` | görünür; görünüm aynı sayıyı taşır (L2 `vu = 9e15`) |
| AI teklif taraması | açık ilan süzgeci | süresiz insan ilanına AI teklif verir (L2 `b1`, `b2`) |
| UI kalan gün | `Math.ceil(L.until − day)` | **değişti**: `boardForever(L)` → "Süresiz" (tek UI değişikliği) |
| `boardTrim` | yalnız canlı olmayanı atar | açık süresiz atılmaz (L8: 60 kapanmış ilan eklenince geçmiş 48'e iner, süresiz ilan kalır) |

### 3.3 Şema ve doğrulama

- **İstek:** `spec.days === 0` → süresiz. Mevcut `boardSpecIssue` kuralı `days` 0 dışında aynı iletiyle çalışır (L7: 29, 361, −1, 1.5, `'0x'`). `days` yoksa `boardNorm` 180 yapar; AI ve eski istemci etkilenmez.
- **AI:** `days:0` AI devletinde "Süresiz ilan yalnız oyuncunun açık seçimiyle" ile reddedilir (L4). AI turu yine 120 günlük sonlu ilan açar ve `aiTalk` beklemesi = ilan süresi 120 + 90 = 210 gün aynı kalır (L4).
- **Yeni alan yok:**
  - Ne `L.permanent` / `isPermanent`, ne `board.v` değişikliği, ne `Infinity` / `null` / metin.
  - `L.born`, `L.rev`, `L.bids`, `L.due` ve `L.paid` aynı.
  - Bildirim metnine yalnız süresiz ilanda " · süresiz (eşleşene / iptale kadar)" eklenir; AI ilanlarının bildirim baytları aynı.
- **`boardRestore` sertleştirmesi:** `L.until !== boardOpenEnd` iken `L.until − L.born > maxDays (360)` olan ilan atılır, kayıt yine yüklenir (L6).
  - Reddedilenler: `null`, `Infinity`, `NaN`, metin, `1e300`, `born+5000`, `9e15+2`.
  - Eski meşru kayıtlarda (P59–PR #99) ilan süresi her zaman ≤ 360 olduğundan hiçbir eski ilan etkilenmez. Eski sonlu ilan yüklemeden sonra aynı gün dolar (L6).
- **MP:** misafirin `board` komutu aynı anahtarlarla (`kind, op, id, bid, rev, spec, offer, answer`) gider; `spec.days` zaten vardı, değer 0 olabilir. Host aynı `boardPost` doğrulamasını yapar. Host görünümü `until`'i aynen taşır (yeni ağ alanı yok). BZ2'de misafirin dokunuşu tek `board` komutu üretti.

### 3.4 Kayıt döngüleri ve geri uyum

- **Save8 (L6):** süresiz ve sonlu ilan iki tur `serialize → deserialize → serialize` boyunca bayt eşit; metinde `9000000000000000`.
- **MP (BZ4):** host kaydeder, tüm bağlamlar kapanır, relay yeniden başlar, YENİ oda → DEVAM ET.
  - `G.market.board` JSON birebir.
  - `until = 9e15`, `open`, `boardForever` doğru.
  - B yeni kodla döner ve "Süresiz" görür; iptali host'ta `cancelled`, ücret 0.
- **İleri uyum (K0 kaydı → aday):** tam.
- **Geri uyum (aday kaydı → K0):** süresiz ilan içeren bir kayıt eski sürümde açılırsa ilan açık kalır ve doğru çalışır (K0 da 9e15'i kabul eder: T0 tablosu). Ancak kalan süre dev bir gün sayısı olarak görünür. Bu bir görüntü farkıdır; kayıt bozulmaz.

## 4. Arayüz (Kapı A)

- **Days yuvası (`data-mkf="days"`):**
  - Başlık "İLAN PANOSUNDA KALMA SÜRESİ" + seçili değer (`.mktDaysNow`: "90 gün" / "Süresiz").
  - Hazır düğmeler 30 / 90 / 180 / 360 (seçili olan vurgulu).
  - ±30 ince ayar, sınırlar 30–360 (Z1).
  - `♾ SÜRESİZ: KAPALI / AÇIK` (`aria-pressed`).
  - Açıklama notu (`.mktForeverNote`): süresizde "eşleşene ya da sen iptal edene kadar panoda kalır (borsa kapanırsa yine kapanır). Açık ilan sınırından (4) birini o süre boyunca kullanır. Kapatınca N gün geri gelir."
- **Süresiz açıkken:** hazır gün ve ±30 düğmeleri `disabled`; doğrudan eylem de `M.days`'i değiştirmez (Z2). Kapatınca seçilen sonlu gün geri gelir (Z2: 90; BZ1: 330).
- **Özet:** "Panoda kalma: Süresiz (eşleşene / iptale kadar)" ya da "Panoda kalma: N gün". Aylıkta ayrı satır: "Eşleşirse sözleşme N ay, sefer her X gün".
- **Aylık mod etiketi:** "SÖZLEŞME: SEFER SIKLIĞI (gün) · SÖZLEŞME SÜRESİ (ay)" — ilan süresinden ayrı ad (Z1).
- **Taslak kalıcılığı:**
  - Hızlı şablonlar artık `days:180` atamaz; süre ve süresiz seçimi şablondan sonra korunur (Z3, Z4).
  - Mod, sözleşme alanları, LİSTE ↔ OLUŞTUR ↔ İlanlarım ↔ ana ekran gezinmesi ve kapat / aç sonrasında süresiz taslağı korunur (Z4, BZ1).
- **Yerinde güncelleme:**
  - Düğüm yapısı iki durumda aynıdır; yalnız sınıf, `disabled` ve metin değişir.
  - İlk Z3 koşusunda Süresiz kapatılınca açıklama kısaldığı için panel en alttayken kaydırma 10 px kırpılıyordu. Not ve özet satırı artık iki metni aynı ızgara hücresinde tutar (görünmeyen `visibility:hidden`, `aria-hidden`); anahtar yüksekliği değiştirmez ve kaydırma korunur.
  - Bu ilk FAIL raporda korunuyor.
- **Görünümler:** 800×360 / 844×390 / 915×412 yatay dokunmatik. Yatay taşma yok, ekran dışı düğme yok, klavye açılmıyor. Ekran görüntüleri `evidence/.../browser-sp/*.png`.

## 5. Yaşam döngüsü, kota, ekonomi (Kapı B, D)

| Durum | Test | Sonuç |
|---|---|---|
| Sonlu 30 / 90 / 180 / 360 | L1, Z6 | `until−1` açık, görünür, teklif alır; `G.day === until` teklif ve son onay "süresi doldu", görünümden düşer; `boardTick` → `expired`, açık teklif `closed`, ücret 0 |
| Süresiz 400 / 1.900 gün | L2, Z5, BZ3 | açık, görünür, teklif alır |
| Süresiz iptal | L2, Z5, BZ4 | `cancelled`, teklifler `closed`, ücret 0 |
| Süresiz eşleşme (tek sefer) | L3 | son onay → `matched`, ücret 8 bir kez, ikinci kabul ret; imzada stok düşmez; her yön tek konvoy, tek teslim |
| Süresiz eşleşme (aylık) | L3 | sözleşme bacakları `ene:20:60:6`, `min:15:60:6`; `c.until − c.born = 180`, sonlu |
| Pazarlık | L8 | eski `rev` → "stale"; karşı teklif → kabul → 1.500 gün sonra son onay; teklif geri çekme |
| Kota | L4 | 4 süresiz → 5. "Açık ilan sınırın dolu (4)" (sonlu ile de); 30 günde 6; defter 64 |
| Kapanış kapıları | L5 | borsa yasası kalkınca süresiz de `cancelled`; sahip ölünce `invalid`; temas kopunca yabancının görünümünden düşer, sahibin iptal yetkisi sürer |
| Görünürlük (MP) | BS3, BZ2 | temassız ilan hiçbir pakette yok; süresiz satır öteki misafirde "Süresiz" |

R1 (anlık mal aktarımı yok), R2 (stok fiziksel yüklemede) ve R3 (insan son onayı, host yetkisi) kod olarak değişmedi:
- `boardAccept`, `boardPlan`, `pairGate`, konvoy ve rota kodu aynı.
- Doğrulama: L3, BS4, BI, TI, CB regresyonları.

## 6. Test sonuçları

Bütün Chromium testleri **sırayla** koşuldu (`STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium`).

| Test | Sonuç | Kanıt |
|---|---|---|
| `node tests/borsa_ilan_suresiz0_test.js` (L1–L8) | **PASS 8 / 0**; K0 2 / 6 (beklenen) | `node/aday.txt`, `node/k0.txt` |
| `node tests/browser-borsa-ilan-suresiz0-sp.cjs` (Z1–Z7 + sayfa hatası × 3) | **PASS 24 / 0** | `browser-sp/` |
| aynı, `BIS_BASELINE=1 STARS_ROOT=<K0>` | **PASS 3 / 0** (K0'da anahtar yok, `days:0` ret) | `browser-sp-k0/` |
| `MP8_SCEN=BZ node tests/browser-mp8.cjs` (BZ0–BZ4) | **PASS 6 / 0** | `mp/bz.txt` |
| `browser-borsa-sade-panel0-sp.cjs` S0–S6 × 3 | **PASS 21 / 0** | `regresyon/sade-panel0-sp*` |
| `browser-p59-borsa-sp.cjs` / `TIG_BOARD=1` | **PASS 18 / 0**, **3 / 0** | `regresyon/p59-sp*` |
| `MP8_SCEN=BS / BI / TI / CB` | **PASS 6 / 0, 7 / 0, 2 / 0, 3 / 0** | `regresyon/mp-*.txt` |
| `browser-96h10.cjs` (PWA) | **PASS 27 / 0** | `regresyon/pwa.txt` |
| `perf1_equivalence_test.js` (koruma zinciri) | **PASS 4 / 0** | ayrıca tam koşuda |
| Tam Node `STARS_TEST_WORKERS=3 node tests/run-all.js` | **273 paket / 7.022 PASS / 54 KALAN**; FAIL (19) ve NOT RUN (13) listesi PR #99 sonuç koşusuyla **paket paket ve sayı sayı aynı** (`diff` boş); yeni paket 8 / 0 | `node/runall-aday.txt`, `node/logs/` |
| `python3 tools/verify-release.py` | **PASS** (19 dosya, build 96h10p58) | — |
| Fiziksel Android, gerçek internet, Render | **NOT RUN** | — |

İlk FAIL'ler (düzeltildi, silinmedi):
- **Z3 kaydırma:** iki görünümde Süresiz kapatılınca 10 px kırpma; ürün düzeltmesi §4.
- **Z3 "kart = taslak":** `mktMorph` `disabled` özniteliğini sona eklediği için innerHTML metni farklı sırada. Test yapısal `isEqualNode` karşılaştırmasına geçti; ürün hatası değil.
- **Z6:** kesirli gün nedeniyle `until − born = 89,99…`; test yuvarlar.
- **Z7:** zaman atlamasından sonra fikstür ilanı kalmamıştı; test sırası değişti.
- **BZ4 ilk koşu:** yeni odada C açılmadığı için `settle` kapalı sayfaya erişti; C de yeni odaya katılır.

Tam Node koşusu `tests/audit*`, `tests/navy-95a-after-*.json` dosyalarını yeniden yazdı; commit öncesi geri alındı.

## 7. CPU / Save8 / RNG (Kapı E)

**Tam ay ABBA** (`research/ticaret-menzil-3ten5e0/performans.cjs`, SAMPLES=12, aynı Node süreci; K0 = PR #99 sabit kopya):

| Kayıt | AB p95 (1. koşu) | A/A p95 (aynı koşu) | AB p95 (2. koşu) | AB medyan (2. koşu) | K0/K0 koşusu p95 | Save8 / RNG |
|---|---|---|---|---|---|---|
| 100 sistem / 120. ay / 64 (borsa açık) | +11,23 % | +8,68 % | −1,26 % | −0,58 % | −8,97 % / +8,88 % | **her kolda birebir** |
| 500 sistem / 11 AI / 120. ay | +3,53 % | −6,30 % | −19,85 % | −0,84 % | −2,92 % / −1,54 % | **her kolda birebir** |

- A/A gürültüsü ±%9 → p95 ≤ +%5 hedefi bu makinede ayırt edilemez.
- İkinci AB koşusunda medyan farkı −%0,6 / −%0,8. İlk koşudaki 500 sistem medyan +%13 farkı ikinci koşuda kayboldu.
- Simülasyon yolunda değişen kod yalnız `boardSpecIssue` / `boardPost` (ilan anında) ve `boardRestore` (yüklemede). Sistematik artış beklenmez ve gözlenmedi.
- Karar **KISMEN**: gürültü saklanmıyor.

**İlan defteri** (`research/borsa-ilan-suresiz0/board-cpu.cjs`; 64 açık ilan, her tur 200 × (her devlet `boardView` + `boardTick` + `boardTrim`), ABBA × 12):
- K0 (64 sonlu) → aday (32 süresiz + 32 sonlu): medyan **−%0,98**, p95 −%0,55; görünüm kimlikleri aynı.
- Aynı aday kodunda sonlu → yarı süresiz: medyan −%2,68.
- Süresiz ilanın defter maliyeti yok.

**64 ilanlı form** (`BSP_PERF=1`, 844×390, ABBA K0 / aday / aday / K0; 120 alan güncellemesi):

| Kol | düzenleme p50 / p95 (ms) | açılış p50 / p95 (ms) | panel yeniden kurma / openMarket / boardHtml / boardView |
|---|---|---|---|
| K0 (1) | 0,7 / 1,3 | 0,9 / 1,3 | 0 |
| aday (2) | 0,9 / 1,6 | 1,1 / 1,8 | 0 |
| aday (3) | 1,2 / 2,4 | 1,1 / 1,4 | 0 |
| K0 (4) | 0,7 / 1,2 | 0,9 / 1,2 | 0 |

- Form artık 4 hazır düğme, anahtar ve iki katmanlı not içeriyor; düzenleme başına mutlak +0,2–0,5 ms (yüzde olarak büyük, mutlak olarak 2,4 ms altında).
- Chromium `performance.now` çözünürlüğü 0,1 ms düzeyinde.

## 8. Misafir rota önizlemesi — ayrı takip notu

Misafir formu tek seferlik kargo kapasitesini (`boardOnceCap`) ve `boardSpecIssue`'yu kendi aynasından hesaplar. Başka devletin limanını göremediğinde yerel önizleme "Uygun rota yok" diyebilir; host ilanı kabul eder.

- Bu durum K0'dan devreden bilinen durumdur ve **bu fazda düzeltilmedi**: gizli liman açılmadı, host'a yeni önizleme sorgusu eklenmedi.
- BZ testi misafir miktarını host'un gördüğü kapasiteye indirerek ilerler (`fitV`); misafir önizleme metni iddia edilmez.
- Çözüm adayı (ayrı karar): host'tan salt okunur kapasite sorgusu. Bu ağ alanı gerektirir.

## 9. Açık riskler

- **P62 genel Save8 farkı** (`sys[]._reach`, enerji / Etki ayrışması): bu fazda düzeltilmedi. Hedefli ilan roundtrip'inin geçmesi genel yayın engelini kaldırmaz.
- **PR #97 geç oyun / borsalı CPU artışı:** ayrı ve açık. Bu faz ölçüm gürültüsü içinde ek maliyet getirmedi.
- **Geri uyum görüntüsü:** süresiz ilan içeren kayıt eski sürümde dev gün sayısı gösterir (§3.4).
- **Kota bağlama:** süresiz ilan, sahibi iptal etmedikçe açık ilan sınırından (4) birini yıllarca tutar. UI bunu notta açıkça söyler; otomatik serbest bırakma yok (görev kuralı).
- **Saha kabulü:** fiziksel Android, gerçek internet ve Render NOT RUN.

## 10. Değişen dosyalar

- `commerce.js`: `boardOpenEnd`, `boardForever`, `boardSpecIssue` (days 0, AI ret), `boardPost` (until + süresiz bildirim eki), `boardRestore` (süre sınırı).
- `ui.js`:
  - `mktSel forever` ve days kilidi, `mktStep` days kilidi.
  - `mktQuick` days ataması kaldırıldı.
  - `boardUi().forever`, `boardSpec` days 0.
  - Liste ve İlanlarım "Süresiz".
  - Aylık etiket.
  - Days yuvası ve özet satırı.
- `RELEASE-MANIFEST.json`: yalnız `commerce.js` / `ui.js` SHA-256.
- Testler: `tests/borsa_ilan_suresiz0_test.js`, `tests/browser-borsa-ilan-suresiz0-sp.cjs`, `tests/helpers/borsa-ilan-suresiz0-mp.cjs`, `tests/browser-mp8.cjs` (yalnız `BZ` yapılandırması + çağrı).
- Araştırma: `research/borsa-ilan-suresiz0/t0-probe.cjs`, `board-cpu.cjs`.
- Kanıt: `reports/codex/evidence/borsa-ilan-suresi-suresiz0/`. Regresyon ekran görüntüleri boyut için silindi; sonuç JSON'ları ve günlükler duruyor.
- Devir: [BORSA-ILAN-SURESI-SURESIZ0-DEVIR.md](BORSA-ILAN-SURESI-SURESIZ0-DEVIR.md).
