# BORSA-SADE-PANEL-İLANLAR.0 — sonuç

**Yürütücü:** Claude Code. **Tarih:** 6 Aralık 2026. **Dal:** `claude/stars-borsa-sade-panel0` (uygulama), taslak PR → `claude/stars-borsa-sade-panel0-gorev`.

| | Tam SHA |
|---|---|
| Başlangıç HEAD (görev dalı, belge commit'i) | `6b490a603ac49edcef1add0f254b5deb2f2b8e02` |
| Ürün tabanı K0 (PR #97, `claude/stars-ticaret-menzil5`) | `3023a490eecfef0fde670ca1cef1a2f290414f7d` |
| Kod / test / kanıt bitiş HEAD'i (bu raporun ölçtüğü ağaç) | `b763f359784ecdadc5fc5b93e55e828e9b5f51ec` |
| Rapor commit'i | kapanış mesajında ve PR'de verilir (rapor kendi SHA'sını içeremez) |

- Görev dalı ve PR #97 çalışma süresince hareket etmedi (`git ls-remote`: görev `6b490a6…`, menzil5 `3023a49…`).
- PR #98 (`f3a3871…`) koduna dokunulmadı; merge ya da cherry-pick yok.
- Sürüm kimliği değişmedi: `96h10p58` / `stars-v96h10p58` / MP.8.9b57, Save8 **v8**, MP paket **4**, protokol **1**.
- Manifestte yalnız `ui.js` ve `index.html` SHA'ları güncellendi. ZIP, etiket, yayın, main, Render ve ücretli işlem yok.

## 1. Kısa sonuç

Galaktik Borsa açılınca artık sade bir ana ekran görünüyor. Ekranda bir satır açıklama, tek bir **📋 İLANLAR** girişi, beş satırlık DURUM özeti ve p58'deki gibi oklu GÜNCEL KURLAR var. Anlık takas yok.

İlanlar bölümünde iki ana görünüm var: **📋 LİSTE** ve **＋ İLAN OLUŞTUR**. Gelen Teklifler, İlanlarım ve Sözleşmeler LİSTE altında küçük bir alt gezinmede duruyor. Bölümün başında **‹ BORSA** geri düğmesi var.

İlan formundaki 30 karışık dokunuşta panel bir kez bile yeniden kurulmadı. `#diploPane`, `.mktBoard` ve `#mktForm` aynı düğüm kaldı; kaydırma, odak ve taslak korundu. Formun dokunuşları `boardView` / `boardRouteInfo` çağırmadı ve dünyayı değiştirmedi. K0'da aynı 30 dokunuş paneli 30 / 30 kez baştan kuruyor, kaydırmayı 30 / 30 kez başa sarıyordu.

Görünürlük, insan son onayı, MP host yetkisi, ücret ve fiziksel konvoy kuralları aynı. `commerce.js` ve öteki motor dosyalarına dokunulmadı.

| Kapı | Karar |
|---|---|
| A · Sade ana Borsa | **TAMAM** |
| B · Form yerinde güncelleme | **TAMAM** |
| C · İlan görünürlüğü | **TAMAM** |
| D · Ekonomi / insan yetkisi | **TAMAM** (motor değişmedi; mevcut testlerle doğrulandı) |
| E · Mobil / MP / regresyon | **KISMEN**: otomatik kabul tam; fiziksel Android / internet NOT RUN, tam ay CPU A/A gürültüsü AB farkından büyük |
| F · Kapsam | **TAMAM** |

## 2. Eski sade düzen referansı

- Depo geçmişi sığdır: `git log -- ui.js` yalnız 4 commit gösteriyor; en eskisi P59 F, `8d53ce5`. Bu yüzden eski düzen geçmiş commit'ten değil, depodaki yayın ZIP'inden alındı.
- Kaynak: `releases/stars-faz96h10p58.zip` (sha256 `cf66cefa8e78ef948625aaba7bc48319226cad95d2b8be9fe345f67e3db9a4f2`), içindeki `ui.js` satır 8714–8800, `/* ═══ FAZ 66: GALAKTİK PİYASA PANELİ ═══ */ openMarket()`.
- p58 düzeni şöyleydi:
  - Borsa kapalıysa ya da oyuncu Arındırıcıysa kilit ekranı.
  - Açıksa başlık `💱 GALAKTİK PİYASA` ve bir satır kur açıklaması.
  - **GÜNCEL KURLAR** listesi (▲ / ▼ / — ve ×çarpan).
  - Altında **TAKAS** (VER / AL / MİKTAR) anlık takas kurucusu.
- Yeni ana ekran bu iskeleti korur: kısa başlık ve açıklama, GÜNCEL KURLAR (aynı ok ve renk kuralı). TAKAS bölümünün yerine tek **İLANLAR** girişi ve salt okunur DURUM özeti geldi. **Anlık takas geri getirilmedi** (R1).
- `mktTrade` kısayolu K0'daki gibi "anlık takas kapalı" diyerek İlan Oluştur'a yönlendirir.

## 3. Önce / sonra gezinme

| | K0 (PR #97) | Aday |
|---|---|---|
| Borsa düğmesi (`marketPane`) | 5 eşit sekmeli pano (İlanlar / İlan Oluştur / Bana Gelen Teklifler / Benim İlanlarım / Aktif Sözleşmeler); üstte uzun kural metni, altta referans kurlar | **Sade ana ekran**: 1 açıklama satırı, **📋 İLANLAR** (bekleyen teklif varsa "· n"), DURUM (görebildiğin açık ilan, yanıt bekleyen teklif, açık ilanların, süren borsa sözleşmen, ilan ücreti), GÜNCEL KURLAR |
| İlanlar girişi | — | LİSTE (Pazar) açılır |
| Ana görünüm seçimi | 5 sekme | **📋 LİSTE** · **＋ İLAN OLUŞTUR** |
| Teklifler / kendi ilanlar / sözleşmeler | ana sekme | LİSTE altında kompakt alt gezinme: Pazar / Gelen Teklifler · n / İlanlarım / Sözleşmeler (işlev ve sayım K0 ile aynı) |
| Geri | ✕ | **‹ BORSA** (ana ekrana) + ✕ (`closeMarket`, her görünümde) |
| Borsa bildirimi | `tab='offers'` | `boardFocus(id)`: ilgili ilanın satırı (`.mktFocus`), doğru görünüm (kendi ilanında canlı teklif varsa Gelen Teklifler, yoksa İlanlarım; başkasının ilanında karşı teklif bekliyorsa Gelen Teklifler, yoksa Pazar / Tümü) ve görünür alana kaydırma |
| Eski `mktTab:list|new|offers|mine|contracts` | sekme | aynı adlar aynı görünümü açar (bilinmeyen değer → LİSTE) |

Borsa düğmesi her zaman ana ekranı açar. İlan taslağı (`UI.mkt`) korunur.

Kapalı kapılar (Konsey yok / borsa yasası yok / Arındırıcı / MP senkron bekleme) K0'daki gibi önce gelir. Bu durumlarda İLANLAR, form ve İLAN VER görünmez; `mktTrade` / `mktTab:new` kısayolu da kapıyı aşmaz (S0; MP bekleme BS3).

## 4. Değişiklik (yalnız UI)

- **`ui.js`**
  - `boardUi` varsayılan `tab:'home'`.
  - `boardHtml` → `boardHomeHtml(rows, waiting)` (ana ekran) ya da İlanlar bölümü (`data-view`).
  - `boardFormHtml()`: formun içi, sabit yuvalar (`data-mkf`: quick / side / mode / res / cap / monthly / pmode / price / days / sum).
  - `marketRender()`: yerinde güncelleme.
  - `mktKey` / `mktMorph`: anahtarlı küçük DOM eşitleme.
  - `boardFocus(id)` ve `mktHome` eylemi.
  - `mktSel` / `mktStep` / `mktQuick` / `mktBidOpen` / `mktCtrOpen` artık `openMarket()` yerine `marketRender()` çağırır.
  - `mktTab`, `mktPost` ve `boardDo` yolu K0 ile aynı.
- **`marketRender` kuralları**
  - Yalnız panel açık ve `market` yüzeyiyse çalışır; kapılar (MP senkron bekleme, `marketOpen`, Arındırıcı) yeniden denetlenir, görünüm aynı olmalı. Biri tutmazsa güvenli geri dönüş `openMarket()`.
  - İlan Oluştur'da yalnız `#mktForm` eşitlenir: `boardFormHtml` → template → `mktMorph`. Koşullu alanlar (aylık sıklık / süre, sabit fiyat, kapasite uyarısı) yalnız kendi yuvalarının içinde oluşur ya da kalkar.
  - Öteki görünümlerde `.mktBoard` aynı yolla eşitlenir; teklif formu açma ve süzgeç değişince panel değiştirilmez.
  - `boardFormHtml` dünyaya yazmaz ve RNG kullanmaz. Yalnız `boardSpecIssue` / `boardNorm` / `boardOnceCap` / `boardFee` ile `G.p.res` okunur.
- **`index.html`**: yalnız bir CSS bloğu (`/* BORSA-SADE-PANEL.0 … END */`): geri düğmesi, İLANLAR girişi (44 px), ana ve alt gezinme boyları, `.mktFocus` çerçevesi.
- **`research/mp6/client/guest-stars.js`**
  - VIEW listesine `mktHome` eklendi; misafirde görünüm eylemi olarak yerelde kalır.
  - Ayna güncellemesinde (görünüm `mkt` / host çevrimiçi değişti) `openMarket` yerine `marketRender` çağrılır. Bu sayede misafir formu host paketi geldiğinde de yerinde kalır.
- **Testler**
  - Yeni `tests/browser-borsa-sade-panel0-sp.cjs`: SP; `BSP_BASELINE=1` K0 negatif kontrolü, `BSP_PERF=1` 64 ilan.
  - Yeni `tests/helpers/borsa-sade-panel0-mp.cjs` (`MP8_SCEN=BS`).
  - `browser-p59-borsa-sp.cjs` ve `helpers/p59-borsa-ilan0-mp.cjs` bilinçli güncellendi: ana ekrandan **İLANLAR**'a gerçek dokunuşla girer. İddialar değişmedi.
  - `tests/helpers/ui-preservation.js` yeni CSS bloğunu tam metin SHA-256 ile çıkarır (`fce99a61…`). Blok çıkarılınca `index.html` K0 ile bayt bayt aynıdır.
- **Dokunulmayanlar**
  - `commerce.js`, `diplomacy.js`, `economy.js`, `main.js`, mp-core ve öteki çalışma zamanı dosyaları.
  - İlan vadesi 30–360 (süresiz yok), ücret, kota, tek sefer / aylık kuralı, R1.

## 5. İlk tam yeniden kurma kanıtı (T0, K0 negatif kontrol)

Aynı fikstür, aynı 30 karışık dokunuş (yön, teslim, kaynak, miktar ±, sıklık, süre, karşılık, fiyat kaynağı ve ±, vade ±, iki hızlı şablon). K0 kökü `git archive 6b490a6`; ölçüm `BSP_BASELINE=1 STARS_ROOT=<K0>`.

| Ölçüm (30 dokunuş) | K0 800×360 / 844×390 / 915×412 | Aday (üç görünüm) |
|---|---|---|
| `#diploPane` `surfaceReplace` (tam panel) | 30 / 30 / 30 | **0** |
| `openMarket` / `boardHtml` / `boardView` çağrısı | 30 / 30 / 30 | **0 / 0 / 0** |
| `boardRouteInfo` | 0 | 0 |
| `.mktBoard` düğümü değişti | 30 / 30 / 30 | **0** |
| form kökü değişti | 30 (K0'da `#mktForm` yok; içerik her seferinde baştan) | **0** (`#mktForm` aynı düğüm) |
| kaydırma başa döndü / kaydırma kabı değişti | 30 / 30 / 30 | **0** |
| dokunulan düğme DOM'dan atıldı | 30 / 30 / 30 | **0** (30 / 30 odakta kaldı) |
| kart özeti = taslak (`boardFormHtml` ile eşit) | — | 30 / 30 |
| `boardPost`, dünya imzası (ilan defteri, kaynak, ticaret, RNG `rs`, gün) | 0, aynı | 0, aynı |
| yatay taşma / zorunlu klavye | yok / yok | yok / yok |

- Öteki yüzeylerin kendi `surfaceReplace` çağrıları (gelen kutusu / bildirim yenilemesi) iki kolda da var: K0'da toplam 61–62, adayda 25–26; panel dışı.
- Adım adım kayıt: `evidence/.../browser-sp-k0/*-t0-k0-steps.json`, `browser-sp/*-s2-steps.json`.

## 6. Chromium SP — üç yatay görünüm (21 / 0)

`node tests/browser-borsa-sade-panel0-sp.cjs` (800×360, 844×390, 915×412; `isMobile`, dokunmatik): **21 PASS / 0 FAIL**. Kanıt `evidence/.../browser-sp/`.

- **S0 kapalı kapılar:** Konsey yok → "KONSEY KUR"; Konsey var, yasa yok → "KONSEYE GİT"; Arındırıcı → "PAZAR KAPALI". `mktTrade` / `mktTab:new` kısayoluyla da form ve İLAN VER yok.
- **S1 sade ana ekran:** tek giriş (`mktTab:list`). Anlık takas ve form yok. İLANLAR → LİSTE'de 4 ilan, ana `[list,new]`, alt `[list,offers,mine,contracts]`, ETA'lı satır; ‹ BORSA geri. Taşma yok.
- **S2:** §5 tablosu.
- **S3 hızlı şablonlar**
  - "300 Yiyecek · ?" tek seferlikte gerçek hat sınırı (≈152) görünür, İLAN VER pasif; "MİKTARI 152 BİRİME DÜŞÜR" ile düzelir.
  - "20 Enerji/ay al · 15 Mineral/ay ver" aylık, sabit fiyat ve ücret metni doğru.
  - Son onay verilmeden ilan sayısı, Etki ve konvoy değişmedi. Gerçek İLAN VER dokunuşu tek ilan açar; ücret eşleşmede (`due`).
- **S4:** Liste ↔ Oluştur ↔ İlanlarım ↔ ana ekran ↔ Oluştur geçişinde taslak aynı kaldı.
- **S5:** borsa bildirimi → Gelen Teklifler, ilgili ilan satırı görünür alanda (`.mktFocus`). Kabul yalnız insanın SON ONAY · KABUL dokunuşuyla gerçekleşti: ilan `matched`, tek sözleşme, ücret 8 ◈ bir kez.
- **S6 (PR #96):** 4 temaslı AI ilanı; Tümü 4, Satılık 2, Aranıyor 2, Tek sefer 2, Aylık 2. Bozuk / eski süzgeç → güvenli Tümü (4). Temassız beşinci hiçbir süzgeçte yok.

Ekran görüntüleri görünüm başına `*-s1-ana.png`, `*-s1-liste.png`, `*-s2-form.png`, `*-s3-kapasite.png`, `*-s5-bildirim.png`, `*-s6-filtre.png`, `*-s0-*.png`.

## 7. Multiplayer (yerel relay + TLS vekili + ayrı Chromium profilleri)

Ortam: üretim kipi relay süreci, TLS vekili, oyuncu başına kesilebilir hat, MP.7 tasarım lobisi, gerçek STARS misafir arayüzü. Host 844×390, B 800×360, C 915×412.

**`MP8_SCEN=BS` (yeni): 6 PASS / 0 FAIL** (`evidence/.../mp8-bs/`).

- **BS0 fikstür:** ham defterde 5 ilan. Host, B ve C görünümlerinin her biri `[1,2,3,4]`; temassız 5 hiçbir pakette yok.
- **BS1:** B ana ekran → İLANLAR → 4 ilan → İLAN OLUŞTUR, 30 karışık form dokunuşu. Panel değiştirme 0, host'a komut 0, kart = taslak. Arada host ve C kendi panellerinde gezindi; B'nin formu etkilenmedi.
- **BS2:** host yeni AI ilanı ekledi → B aynası güncellendi. B formu yerinde kaldı (düğüm, taslak ve kaydırma `y=60 → 60`); LİSTE 5.
- **BS3:** B hattı kesildi → "MP senkronu bekleniyor" (form yok). Host, B ile bir satıcının temasını düşürdü. Hat geri gelince form aynı taslakla döndü.
  - B paketinde kopan ilan yok (`[2,3,4,6]`); C görüyor (`[1,2,3,4,6]`).
  - Temas geri gelince B yeniden gördü.
- **BS4:** B İLAN VER'e dokundu (insan son onayı) → host'ta B'nin tek ilanı; ücret eşleşmede, Etki ve stok aynı. C ilanı gördü, C'nin taslağı aynı kaldı. B, host yanıtıyla İlanlarım'a geçti.

Mevcut senaryolar, yeni gezinmeyle:

| Senaryo | Sonuç | Not |
|---|---|---|
| `MP8_SCEN=BI` (P59 borsa MP) | **7 / 0** | B ilan → C teklif → B karşı teklif → C kabul → B son onay → tek sözleşme → tek teslim; ikinci kabul ret; ham anlık takas ret |
| `MP8_SCEN=TI` (PR #96 dört ilan) | **2 / 0** | host + iki misafir 4 ilan |
| `MP8_SCEN=CB` (P61 Konsey borsa oyu) | **3 / 0** | |
| `TZ` / `TB` / `TR` / `TA` | NOT RUN | borsa paneline dokunmayan ticaret / transit senaryoları; bu fazda değişen kod yolu değil |

**Gözlem (yeni değil, bilgi):** BS4'te B'nin kendi formu yerel önizlemede "Uygun rota yok…" yazdı ve İLAN VER `dis` sınıfındaydı (`boardOnceCap` misafir aynasında 0), oysa host'ta B'nin hattı 152.

- Bunun nedeni misafir aynasının başka devletlerin liman hattını görmemesi. Form kodu ve `mktPost` → `boardDo('post')` yolu K0 ile aynı: `dis` yalnız görseldir ve karar host'undur. BI B1 de aynı akışla geçer.
- Test bu önizlemeyi iddia etmez, kayda geçirir (`metrics.bs.bs4guest`).
- Misafir önizlemesinin host'un rota yanıtıyla doğruluğu ayrı bir iş adayıdır (§12).

## 8. Uyumluluk testleri

- `tests/browser-p59-borsa-sp.cjs` (P59 U0–U5, 3 görünüm): **18 / 0**.
- `TIG_BOARD=1` (PR #96 dört ilan + eski süzgeç): **3 / 0**.
- `tests/browser-96h10.cjs` (PWA kabuğu çevrimdışı yeniden yükleme, eski Save8 yükleme ve gerçek Save8 senaryoları, 844×390 / 390×844): **27 / 0**.
- `python3 tools/verify-release.py`: **DOĞRULANDI** (19 dosya; build 96h10p58).

## 9. Tam Node (`node tests/run-all.js`, aynı makine, 3 işçi)

| | Paket | GEÇEN | KALAN | FAIL paketleri | NOT RUN |
|---|---|---|---|---|---|
| K0 (`6b490a6`) | 272 | 7.014 | 54 | 19 | 13 |
| Aday, ilk koşu (manifest / CSS koruması güncellenmeden) | 272 | 7.001 | 67 | 30 | 13 |
| Aday, son koşu (tüm düzeltmelerden sonra) | 272 | **7.014** | **54** | 19 (K0 ile aynı liste) | 13 (aynı) |

- İlk aday koşusunda 11 yeni FAIL paketi çıktı ve hepsinin kökü bu fazın beklenen iki noktasıydı:
  - `index.html` CSS koruması: `faz86c_4h_*` ×6, `faz93d_science_ui`, `faz95c1_ui`, `faz95e_ui_save`.
  - Manifest SHA: `mp11_online`, `mp1_relay` ("ui.js farklı").
- Düzeltme: koruma zincirinde CSS bloğunun tam metin SHA-256 ile çıkarılması ve manifestte yalnız iki SHA. Sonra 11 paket tek tek: 83/0, 112/0, 85/0, 97/0, 93/0, 95/0, 20/0, 29/0, 17/0, 9/0, 14/0.
- K0'ın 19 FAIL + 13 NOT RUN paketi bu fazdan bağımsızdır ve listesi aday ile aynıdır (`evidence/.../node/`). Bunlar eski koruma pinleri, eşdeğerlik testlerinde `STARS_CONTROL_ROOT` yokluğu ve Node v22 coğrafya farkı. İlk FAIL'ler silinmedi, beklentiler gevşetilmedi.

## 10. Performans

### 10.1 Form etkileşimi — 64 ilan, mobil Chromium

- **Yöntem**
  - `BSP_PERF=1`, ABBA × 2 (A = K0, B = aday; 8 koşu × 3 görünüm).
  - Görünür ilan sayısı `boardView(G.p)=64`.
  - Form açılışı 12 kez; 30 alanlık dizi 4 tur (120 düzenleme).
  - Süreye zorunlu yerleşim (`offsetHeight`) dahil.
- **Sonuç:** her kolun 12 (koşu × görünüm) değerinin medyanı. Ham değerler `evidence/.../perf-form64/`.

| | K0 | Aday |
|---|---|---|
| Form açılışı p50 / p95 (ms) | 1,4 / 2,2 | 1,5 / 2,1 |
| Form düzenleme p50 / p95 (ms) | 1,4 / 2,1 | **1,0 / 2,0** |
| 120 düzenlemede `surfaceReplace` / `openMarket` / `boardHtml` | 120 / 120 / 120 | **0 / 0 / 0** |
| 120 düzenlemede `boardView` (64 ilan sorgusu) | 120 | **0** |
| 120 düzenlemede `boardRouteInfo` | 0 | 0 |
| 12 açılışta `openMarket` / `boardHtml` / `boardView` | 12 / 12 / 12 | 12 / 12 / 12 |

- K0'da İlan Oluştur sekmesi ilan listesini çizmez; tam yeniden kurmanın süresi zaten küçük (~1–2 ms).
- Asıl kazanç süreden çok kimlik ve sıfır sorgu: her dokunuşta 64 ilanın `boardView` ile yeniden süzülmesi, DOM, kaydırma ve odak kaybı kalktı.
- p50 düzenleme farkı (−0,4 ms) ölçüm çözünürlüğüne yakın. p95 farkı gürültü düzeyinde.

### 10.2 Tam ay CPU, Save8 / RNG (oyuncu eylemi yok)

`SAMPLES=12 node research/ticaret-menzil-3ten5e0/performans.cjs <K0> <aday> …`; ABBA + A/A, aynı Node süreci. Kanıt `evidence/.../cpu/`.

| Kayıt | AB p95 CPU | A/A p95 CPU | Save8 SHA (her iki kol, tüm örnekler) | RNG |
|---|---|---|---|---|
| 100 sistem, ay 120, 64 ilan | −%4,71 | +%23,10 | `08395df4…` tek değer | aynı |
| 500 sistem / 11 AI, ay 120 | +%3,73 | −%10,92 | `517d8bc4…` tek değer | aynı |

- Değişiklik yalnız UI'da; motor simülasyonu iki kolda bayt bayt aynı Save8 ve RNG üretti.
- CPU farkı A/A gürültüsünün içinde. Belge gereği **KISMEN**: ölçülebilir fark yok, ama gürültü kesin bir ≤ +%5 iddiasına izin vermiyor.
- **PR #97'nin geç 500 sistem medyan +%12,7 ve borsalı p95 +%5,5 / +%19,7 riski bu fazla çözülmüş SAYILMAZ** (AI ekonomi CPU'su ayrı iş).

## 11. Kapılar ayrıntı

- **A · TAMAM:** sade ana ekran, tek İLANLAR girişi, LİSTE / İLAN OLUŞTUR ayrımı. Teklifler, İlanlarım ve Sözleşmeler kompakt alt gezinmede; rozet sayımı K0 ile aynı. Anlık takas yok (S1, S0, BS1).
- **B · TAMAM:** 30 karışık dokunuşta tam panel değiştirme 0. `#diploPane` / `.mktBoard` / `#mktForm` aynı düğüm; kaydırma, odak ve taslak korundu. Koşullu alanlar yerel yuvalarda; kart = taslak; gizli mutasyon yok. SP üç görünüm (S2) ve MP misafir (BS1, BS2) aynı.
- **C · TAMAM**
  - 4 temaslı ilan SP, host, B ve C'de görünür; temassız beşinci hiçbir pakette yok (S6, BS0, TI, TIG_BOARD).
  - Temas kopunca ilgili misafir paketinden düşer, geri gelince döner (BS3).
  - Rota yokluğu gizleme nedeni değil: kartta ETA ya da gerçek neden var, kod K0'dan aynen.
- **D · TAMAM:** `commerce.js` / motor değişmedi.
  - Ücret eşleşmede bir kez (S3, S5, BS4, BI).
  - Teklif ve form mal ayırmaz; tek sözleşme, tek teslim; ikinci kabul ret (BI B4).
  - Ham anlık takas ret (BI B5).
  - İnsan son onayı yalnız insan dokunuşuyla (S5, BI B3, BS4).
- **E · KISMEN**
  - Tam olanlar: 3 görünüm, host + 2 misafir, PWA, Save8 v8 ilan durumu (BS ve P59 fikstürleri Save8 v8 dünyası; tam ay Save8 eşitliği), yeni Node FAIL 0, form perf ölçümü.
  - Eksik olanlar:
    - Fiziksel Android ve gerçek internet / Render: NOT RUN.
    - Tam ay CPU'sunda A/A gürültüsü.
    - Eski P59 dönemi `G.market.board` içeren gerçek kullanıcı kaydı yok; sentetik ve fikstürlü dünyalarla doğrulandı.
- **F · TAMAM:** dışarıda kalanlar: süresiz ilan, bilim, ambargo, enerji, Save8 biçimi / onarımı, AI rota performansı, yeni para / anlık takas, sürüm, main, Render, ücretli işlem.

## 12. Açık riskler / sonraki adaylar

- **Misafir rota önizlemesi:** misafirin İlan Oluştur özetinde rota / kapasite uyarısı, aynanın sınırlı liman bilgisinden yanlış "Uygun rota yok" diyebilir. Karar host'ta doğru; kullanıcıya yanıltıcı ön bilgi kalıyor. K0'da da aynı. Aday çözüm: host'tan salt okunur `boardOnceCap` sorgusu; yeni ağ alanı gerektirir, ayrı karar.
- **P62 Save8:** PR #94 / #95 genel Save8 kesintisiz ya da yüklenmiş oyun farkı açık; bu faz Save8'e dokunmadı ve onarmış sayılmaz.
- **PR #97 CPU:** geç 500 sistem ve borsalı p95 artışı açık (§10.2).
- **`browser-mp64` eski anlık borsa testi:** P59'dan beri anlık takas kapalı. MP.6.4'ün `market` komutunu başarı bekleyen eski adımı bu fazdan önce de geçersizdir; bu fazda koşulmadı.
- **Fiziksel cihaz:** Android dokunma, klavye ve geri tuşu, internet ve Render NOT RUN.

## 13. PASS / FAIL / NOT RUN

| Test | Sonuç |
|---|---|
| T0 K0 negatif kontrol (`BSP_BASELINE=1`, 3 görünüm) | PASS 3 / 0 (K0'da 30 / 30 tam yeniden kurma kanıtlandı) |
| `browser-borsa-sade-panel0-sp.cjs` (3 görünüm) | PASS 21 / 0 |
| `BSP_PERF=1` ABBA × 2 | PASS 24 / 0 (8 koşu × 3 görünüm) |
| `MP8_SCEN=BS` | PASS 6 / 0 |
| `MP8_SCEN=BI` / `TI` / `CB` | PASS 7 / 0, 2 / 0, 3 / 0 |
| `browser-p59-borsa-sp.cjs` / `TIG_BOARD=1` | PASS 18 / 0, 3 / 0 |
| `browser-96h10.cjs` (PWA) | PASS 27 / 0 |
| Tam Node | 272 / 7.014 / 54, FAIL ve NOT RUN listesi K0 ile birebir aynı → yeni FAIL 0 |
| `verify-release.py` | PASS |
| Tam ay CPU / Save8 / RNG | Save8 / RNG eşit PASS; CPU KISMEN (A/A > AB) |
| `MP8_SCEN=TZ/TB/TR/TA`, `browser-mp64` | NOT RUN (değişen kod yolu dışı) |
| Fiziksel Android, internet, Render | NOT RUN |
