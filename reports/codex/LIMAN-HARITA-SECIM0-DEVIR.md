# LİMAN-HARİTA-SEÇİM.0 devir

Sonuç: [LIMAN-HARITA-SECIM0-SONUC.md](LIMAN-HARITA-SECIM0-SONUC.md).

- **Dal:** `claude/stars-liman-harita-secim0`. Taslak PR görev dalını hedefler (`claude/stars-liman-harita-secim0-gorev` @ `4a32eaa`).
- **Ürün tabanı:** PR #102 `a27ddfa5d189f34e4ce05f3efd734036d85beca4`.
- **Kimlik aynı:** 96h10p58 / MP.8.9b57, Save8 v8, MP paket 4, protokol 1. ZIP / etiket / sürüm yok; manifest yalnız değişen altı çalışma zamanı dosyasının SHA'sı (`ui.js`, `main.js`, `commerce.js`, `diplomacy.js`, `commerce-ui.js`, `index.html`).

## Veri sözleşmesi (yeni alan yok, mevcut alan genişledi)

- **Tek seferlik fiziksel kargo maddesi** `{t:'cargo',r,v}` artık isteğe bağlı olarak `source` ve `target` (gerçek sistem kimliği) taşır. İkisi **birlikte** verilmeli; biri eksik, tam sayı olmayan, bilinmeyen sistem ya da aynı sistem → `normalizeDeal` `errors[]` → bütün teklif reddedilir (yan etkisiz). Alan yoksa davranış K0 ile bayt bayt aynı (otomatik `tradeHubs × tradeHubs` seçimi).
- Aynı yöndeki bütün kargo maddeleri **tek liman çifti** kullanmalı; farklı ya da karışık (çiftli + çiftsiz) → red ("Aynı yöndeki fiziksel kargo maddeleri tek liman çifti kullanmalı"). İki yön bağımsız çift seçebilir.
- `dealItemKey` cargo anahtarı çift varsa `cargo:r:source:target`; aynı kaynak + aynı çift toplanır.
- Sözleşme imzası (`signature`) normalize maddeden geldiği için çifti içerir; kayıtta yeni alan yok: imzalanmış sözleşme mevcut `legs[].source/target` alanlarında.
- **Hediye:** `Commerce.sendGift(e,o,r,v,ports)` — `ports` verilmezse eski yol; `{source,target}` verilirse ikisi şart, değilse `{ok:false,why:'Hediye için çıkış ve varış limanı birlikte seçilmeli'}`.
- **Motor kapısı** `Commerce.freightPlan` (once dalı): açık çift varsa yalnız o çift. Sırasıyla: tek çift kuralı → çıkış gönderenin limanı (gönderen insan değilse alıcı tarafından tanınan) → varış alıcının **gönderen tarafından tanınan** limanı (`identifiedPort`) → `cr>0` abluka → `routeVolume` kapasitesi → 5 sıçramalık etaplarla izinli rota (aktarma içeride, uçlar sabit). Başarısızlıkta gerekçe; başka çifte **sessiz geçiş yok**.

## MP

- `mp-core.js`: `CARGO_KEYS=['t','r','v','source','target']`, `cargoPortsOk` (ikisi birlikte ya da hiç; tam sayı 0–100000; farklı). `dipItems` ve `pkgItem` bunu kullanır. Sistem kimlikleri **dönüştürülmez** (yalnız devlet kimlikleri π).
- `gift` komutu: yeni isteğe bağlı anahtarlar `source` + `port` (hedef sistem; `target` adı zaten hedef devlet için kullanılıyor). `why` aynı maddeyle `dealQuote`; `apply` `Commerce.sendGift(…, {source, target:port})`.
- Misafir `dealQuote` (TİCARET-AĞ.1 sarmalayıcısı, `guest-stars.js`): misafir karşı taraftan kargo istediğinde karşı tarafın bilinmeyen stok satırları (`"Ad → …"`, `wantFail`) Commerce rota gerekçesinin host'a bırakılmasını engelliyordu (TEKLİFİ SUN kapalı). Artık aynı dosyadaki MP.7.1 sarmalayıcısının kuralıyla sayılmaz; karar host `dealQuote` / `dipGate`'te.
- Misafir: `guest-stars.js` `dealItems` çifti geçirir, `ACT.giftDo` `UI.giftPortsFor` çiftini `source/port` olarak yollar, `UI.guestDealQuote` (mevcut `quote` komutu, salt okunur) seçim önizlemesi. `mp71-dip.js` `items` aynı. VIEW listesine `portPick*` eylemleri eklendi (eksik olsaydı misafirde eylem sessizce engellenirdi).

## Arayüz (`commerce-ui.js` sonu, `index.html` tek CSS bloğu, `ui.js` dört kanca)

- `PortPick`: harita seçim kipi. `start(kind,{partner,side,source,target,step,back})` → modal / diplomasi paneli kapanır (`_internal`), harita **Diplomasi** zeminine geçer, kamera ilk adayın üstüne kayar. `#portPickBar` (sağ alt, küçültülebilir): ÇIKIŞ / VARIŞ adım düğmeleri, gerekçe satırı, lejant, ONAYLA / VAZGEÇ. Kanvas dokunuşu yalnız 24 px içindeki adayı seçer, **her dokunuşu tüketir** (filo emri, ralli, fetih hedefi, konvoy paneli tetiklenmez). Çıkış seçilince VARIŞ adımına geçer.
- Değerlendirme yalnız iki uç seçilince ve çift başına bir kez (`evals` Map): düzenli sözleşmede `Commerce.preview` (misafirde `guestCargoPreview`), kargo / hediyede `normalizeDeal` + `freightPlan({proposal:true})` (misafirde `guestDealQuote`). Kare başına rota sorgusu yok; kadraj dışı aday çizilmez.
- Kapanış: VAZGEÇ, Escape (yakalama aşaması, bir kez bağlanır), başka `UI.act` (`PORT_PICK_KEEP` dışı), başka modal, harita kipi değişimi, dünya değişimi (`s.sys!==G.sys`), misafirde host bağlantısı kopması. Bitişte harita kipi ve kamera geri, `_pan=null`.
- Üç akış:
  - **Düzenli sözleşme** `CommerceUI.form`: mevcut `#cargoSource` / `#cargoTarget` select'leri kaldı; altına `.ppFormRow` (HARİTADAN ÇIKIŞ / VARIŞ, Otomatik, `#cargoPortMode[data-mode=auto|map|list|invalid]`). Form alanları `formSnap/formRestore` ile korunur. Geçersizleşen elle seçim boş değerli seçenekle gösterilir, teklif gitmez (`propose` sarmalayıcısı).
  - **Masa** `UI.deal.ports[side]` → `dealPortsSync` her `drawDeal`'de kargo maddelerine uygular (res'e dönen maddeden siler). `.ppDeal[data-side][data-mode]`.
  - **Hediye** `UI._giftPorts[id]`, `.ppGift`, "Otomatik liman" / "Haritadan seç".

## Dikkat

- MP testinde host hızını art arda değiştirirken `speed` komutunun 700 ms aralık sınırı (`SPEED_GAP`) var: ikinci komut `rate-limited` olur, oyun akmaya devam eder (LH6 ilk aralıklı FAIL kökü, `mp8-lh6-tani-iz.txt`). Duraklatmayı `G.speed===0` ile doğrulayın.

- `PortPick.start` pencere / panel kapatırken `UI.closeModal()`'ı yalnız `#modal` gerçekten açıksa çağırmalı: `closeModal` açık pencere yokken de hızı `modalPrevSpeed`'e döndürür (duraklatılmış oyun akardı; SP L9).

- **Yeni bir anlaşma yolu** fiziksel kargo maddesi üretiyorsa `source/target`'ı ya hiç koymayın ya ikisini birlikte koyun; tek alan teklifi düşürür.
- `freightPlan` `fixed` dalı `goods` içindeki ilk çiftli maddeye bakar; AI hiçbir zaman çift vermez (AI ticaret yolu ve Save8 / RNG aynı — `liman_harita_secim0_equivalence_test.js`).
- `pkgItem`'da pilot olmayan kargonun fazla anahtarı K0'da da paketten geçer (normalize bilinmeyen alanları kopyalamaz); bu fazda değiştirilmedi.
- `View.draw` / `View.tap` / `UI.openModal` / `UI.act` sarmalayıcıları `commerce-ui.js` yüklenirken kurulur; sonradan sarmalayan kod zincire dışarıdan eklenir (en dıştaki en son).
- `index.html` bloğu `tests/helpers/ui-preservation.js` başında tam metin SHA-256 `40d2e94d…6c8a` ile çıkarılır (PR #102 HTML'i birebir döner). Bloğu değiştirirseniz hash'i de güncelleyin.
- **Açık (bu fazda dokunulmadı):** Borsa `boardOnceCap` misafir "Uygun rota yok" yanlış önizlemesi — Borsa ilan akışı bu fazda değişmedi.

## Komutlar

```sh
export STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium
node tests/liman_harita_secim0_test.js
STARS_ROOT=<K0> node tests/liman_harita_secim0_test.js          # K0 negatif kontrol (beklenen FAIL)
STARS_CONTROL_ROOT=<K0> node tests/liman_harita_secim0_equivalence_test.js
node tests/browser-liman-harita-secim0-sp.cjs
STARS_ROOT=<K0> LHS_BASELINE=1 node tests/browser-liman-harita-secim0-sp.cjs
MP8_SCEN=LH STARS_OUTPUT=<dizin> node tests/browser-mp8.cjs
MP8_SCEN=LH MP8_LH500=1 STARS_OUTPUT=<dizin> node tests/browser-mp8.cjs
K0=<K0> bash research/liman-harita-secim0/regresyon.sh <dizin> [LH500 LHK0 DA DB N R J BP I BS BI BZ TI CB PWA]   # Chromium regresyonları sırayla
node research/liman-harita-secim0/kayit-uret.cjs <kök> <tohum> <boyut> <ai> <ay> <çıkış>
N=24 node research/ticaret-teslim-degeri0/perf-abba.cjs <K0> . <kayıt...>
node research/liman-harita-secim0/perf-frame.cjs <K0> . <çıkış.json> 4
```

K0 kökü `git archive a27ddfa5` sabit kopya olmalı (bağ değil).
