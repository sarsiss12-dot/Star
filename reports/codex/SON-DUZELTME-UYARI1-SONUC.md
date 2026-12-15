# SON-DÜZELTME-UYARI1 · Parça 4A devamı — sonuç raporu

Tarih: 15 Aralık 2026 · Uygulayan: Claude.
Kimlik 96h10p58m2 / Save8 v8 / paket 4 / protokol 1 aynı, yayın / ZIP yok. Manifest yalnız SHA güncellendi (`commerce.js`, `ui.js`, `main.js`).
Görev belgesi `SON-DUZELTME-UYARI1.md` (`ee63bcae`), ürün tabanı (K0) PR #123 `fcc24208`, dal `claude/stars-son-duzeltme-uyari1`.
Yalnız Parça 4A'nın A ve B görevleri yapıldı; Parça 4B başlatılmadı.

| Görev | Commit | Karar |
|---|---|---|
| A — kalıcı borsa uyarı penceresi | `34a30b6f` | **PASS** (kontrollü Node; tarayıcı / saha NOT RUN) |
| B — okunan / gizlenen borsa kartı yüklemede geri dönmez | `0bc2e724` (+ test adı düzeltmesi ve kanıt) | **PASS** (kontrollü Node; tarayıcı NOT RUN) |

## A — Kalıcı uyarı penceresi

**Kök (UYARI0'dan):** 30 günlük `war` uyarı penceresi canlı bir `Map`'teydi. Yeni dünyada yalnız inbox kartlarından ve MP notlarının son 12'sinden kuruluyordu.
Açılan kartın ardından başka bir kart açılırsa, 6 kart sınırı aşılırsa ya da uzak insanın 12'den fazla notu birikirse, yüklemeden sonra aynı uyarı tekrar geliyordu.

**Değişiklik** (`commerce.js`):

- **Tek kanonik kaynak:** isteğe bağlı `G.market.board.told`, satır biçimi `[sahip, ilan, metin, gün]`.
  - Canlı karar ve kayıt aynı diziyi kullanır; ayrı önbellek yok.
  - Metin `boardNoticeText` ile birebir: etiketsiz, en çok 160 karakter, tam metin. Özet yok, çakışma yok. HTML olarak işlenmez.
- **Yazım** yalnız gerçek gösterim anında yapılır (`boardTell`, `war` dalı):
  - Kısılan olay süreyi uzatmaz.
  - Satır yalnız insan sahip için yazılır; AI'ya görünür uyarı gitmez, iz de yazılmaz.
  - Süresi dolan satırlar (gün ≤ bugün − 30) yalnız gerçek uyarı anında budanır.
  - Kapasite 256; aşılınca en eski eklenen atılır, var olan anahtar sırasını değiştirmez.
- **Geri yükleme** (`boardRestore`) yalnız biçimi doğrular; zamana göre budamaz. Bu sayede told N = R = R2 korunur. Kontroller:
  - dört öğeli dizi;
  - sahip var olan bir devlet olmalı (koltuk AI'ya dönse de satır atılmaz);
  - ilan ≥ 0 tam sayı;
  - metin `boardNoticeText` ile aynı ve en çok 160 karakter;
  - gün sonlu ve 0..`G.day` aralığında;
  - aynı anahtar tekrar etmez;
  - en çok son 256 satır.

  Bozuk, gelecek tarihli, negatif, HTML içeren, tekrar eden ya da var olmayan devlete ait satır atılır. `G.day` ve `G.emps` yükleme sırasında hazırdır (`G.day` 9204. satırda, market geri yüklemesi 9266'da).
- **Eski kayıt / paket (alan yok):** yükleme alanı yazmaz, baytlar R = R2. Pencere ilk gerçek `war` uyarısında K0 kaynaklarından (inbox kartı, MP notları) bir kez kurulur. `told` varsa bu eski kaynaklar okunmaz.
- **MP:**
  - `told` yalnız host'un Save8'inde tutulur ve MP4 paketinin `save8`'i ile yeni odaya taşınır.
  - Ayna (`mirror.js` market taşımaz), `boardView` / `mkt` ve `viewFor` bu alanı içermez (A8).
  - `session.notes` son 12 aynen kalır.
  - #120 `visionSync`, #121 `EC_MEMO`, #122 `mark=false` korumasına dokunulmadı.
- **K0 ile bilinçli farklar** (görünür etkisi yok):
  - AI sahiplerin satırı tutulmaz. K0'da AI anahtarları da canlı `Map`'te kapasite harcıyordu; AI'ya bildirim gösterilmediği için görünür sonuç aynı.
  - Süresi dolan satırlar budanır. Bu, 256 sınırındaki atma sırasını K0'a göre değiştirebilir; ancak 30 günde 256 farklı insan uyarısı gerçekçi değil. Kural artık canlı ve kayıtlı pencerede aynı.
- **Boyut (gerçek ölçüm):**
  - Tipik satır 53 bayt JSON UTF-8.
  - En kötü durum (256 × 160 Türkçe karakter) **83.201 bayt**. UYARI0 §5'teki "≈6 KB" tahmini yanlıştı; bu, tam metin seçiminin bedeli.
- **Geri uyum:** K0 yapısı yeni kaydı yükler ve `told`'u atar (A9: 52.848 → 52.574 bayt). Geriye dönüşte pencere kaybolur; yükleme başarılı.

**Test** `tests/son_duzeltme_uyari1_a_test.js`: aday 10/0, K0 (`STARS_ROOT=fcc24208` kökü) 4/6.

| # | Vaka | K0 | Aday |
|---|---|---|---|
| A1 | Üç K0 tekrar yolu (aç + başka kart, 6 taşma, MP 12+ not yeni oda) + dört kontrol: yükleme sonrası 10. gün tekrar yok, ret yine uygulanır | FAIL | PASS |
| A2 | 29 / 29,5 kısılır; 30 ve 60 görünür (canlı ve yükleme) | PASS | PASS |
| A3 | Farklı neden / ilan / sahip kısılmaz; sci uyarıları etkilenmez | PASS | PASS |
| A4 | told N = R = R2 (süresi dolmuş satır dahil), Save8 R = R2, RNG eşit, budama yalnız gerçek uyarıda, yalnız insan satırı | FAIL | PASS |
| A5 | 256 sınırı ve sıra; canlı = kayıt; kısılan olay satırı değiştirmez | FAIL | PASS |
| A6 | `boardRestore` bozuk satır matrisi, 300 → son 256 | FAIL | PASS |
| A7 | Eski kayıt: alan yazılmaz, R = R2, ilk uyarıda inbox'tan kurulur | FAIL | PASS |
| A8 | MP host + B + D yeni oda: told N = R, Save8 R = R2 (ikinci oda), RNG eşit; ayna / görünüm told içermez, B D'nin uyarısını görmez | FAIL | PASS |
| A9 | K0 yapısı yeni kaydı yükler, alanı atar | — | PASS |
| A10 | Boyut ölçümü | PASS | PASS |

Not: MP fikstürünün taze dünyasında türetilmiş gelir (`emps.4.inc.ene`) K0'da da N ≠ R. Bu yüzden tam bayt ölçütü R = R2, `told` ise N ile ayrıca karşılaştırıldı.
UYARI0 repro'su adayda yedi vakanın hepsinde tekrarsız (`evidence/.../A/uyari0-repro-aday.json`).

## B — Okunan / gizlenen borsa kartı

**Kök:**

- Açılan borsa kartı `UI._openNote` olarak tutuluyordu. `serializeEventsWorld` onu kayda geri ekliyor, `stashNote` / küçültme kuyruğa geri koyuyordu.
- Kaydırılan kart `hidden` olarak listede kalıyordu, ama `encodeNote` / `decodeNote` `hidden`'ı yalnız event / anomaly / chain için yazıyordu. Yüklemeden sonra kart yeniden görünüyordu.

**Değişiklik:**

- `ui.js` `openNote`: borsa kartı bilgi kartıdır (karar Borsa panosunda, defterdedir). Açılınca okunmuş sayılır ve `_openNote`'a yazılmaz.
  - Kayıtta, stash'te ve küçültmede geri dönmez.
  - Açık başka bir karar olayını da artık ezmez: K0'da borsa kartı açmak açık karar olayını `_openNote`'tan düşürüyordu (B3).
- `main.js` codec: `hidden` artık borsa için de yazılır ve okunur (aynı satır). Kaydırılan kart yüklemede gizli kalır ve canlıdaki gibi ☰ listesinde durur.
- Değişmeyenler: açılmamış kart görünür kalır; 30. gün gerçek yeni uyarı görünür kart üretir (`boardNote` aynı anahtarlı eski kartı değiştirir); borsa dışı kartlar ve karar olayları aynen; RNG çekilmez.
- K0 yapısı yeni kaydı yüklerse gizli borsa kartı görünür döner (K0 davranışı).

**Test** `tests/son_duzeltme_uyari1_b_test.js`: aday 5/0, K0 2/5.

| # | Vaka | K0 | Aday |
|---|---|---|---|
| B1 | Açılan kart: stash ve yükleme sonrası görünür değil, N = R = R2 | FAIL | PASS |
| B2 | Kaydırılan kart yüklemede gizli, N = R = R2 | FAIL | PASS |
| B3 | Açık karar olayı borsa kartı açılınca kaybolmaz, kayda girer | FAIL | PASS |
| B4 | Açılmamış kart görünür; gizli / okunan karttan sonra 30. gün yeni uyarı görünür kart | PASS | PASS |
| B5 | Kartı açmak RNG'yi ve defter kararını değiştirmez | PASS | PASS |

## Regresyon (kısa; tam tarama yok)

Değişiklik sonrası (A + B) sonuçlar:

| Paket | Sonuç |
|---|---|
| `fed_harita_ticaret_ux0_notice` | 6/0 |
| `fed_harita_ticaret_ux0_mp` | 4/0 |
| `p59_borsa_ilan` | 16/0 |
| `p60_borsa_dogal` | 20/0 |
| `ticaret_ag2_tx` | 8/0 |
| `son_duzeltme_mp_kesif0` | 7/0 |
| `faz96f4_trade` | 9/0 |
| `faz83_2_brand` | 71/0 |
| `faz84a_intel_dedup` | 88/0 |
| `mp84_notice_identity` | 5/0 |
| `faz94d1_war_visibility` | 34/0 |
| `bilim_panel_yenileme0` (ui koruma) | 9/0 |
| `faz86c_4h_map_input` (ui koruma) | 83/0 |
| `faz90rc_release_candidate` | 15/0 |

K0'da da var olan kalanlar (birebir aynı FAIL kümesi; yeni FAIL yok):

| Paket | Sonuç |
|---|---|
| `faz85e_event_inbox_continuity` | 125/26 |
| `beta_fed_found0_events` | 10/1 |
| `p60_borsa_dogal_equivalence` (`STARS_CONTROL_ROOT` = `git archive 7ad51e05`) | 2/4 |

Bu kalanlar arada geçen paketlerin bilinen farkıdır. p60 eşitlik testinde `told` tip (iii) ayrımı ayrıca yapılamadı, çünkü testin karşılaştırması K0'da zaten kalıyor.

`python3 tools/verify-release.py`: DOĞRULANDI (19 dosya, build 96h10p58m2).

## NOT RUN / açık

- **NOT RUN:**
  - Chromium tarayıcı testi;
  - gerçek yerel relay ile MP host + 2 (yeni oda yalnız Node'da gerçek `loadWorld` / `createHost({resume})` / `resumeStart` ile, A1 ve A8);
  - fiziksel Android, WAN, Render;
  - tam Node taraması, uzun kampanya, eski 42 toplu yükleme.
- **Açık:**
  - Gizli borsa kartları canlıda olduğu gibi kayıtlar arasında da ☰ listesinde birikebilir. Üst sınır anahtar başına tek kart; ayrıca budanmıyor.
  - Parça 4B (mobil HUD çakışması), 5 (dinamik AI ticaret), 6A/B/C (MP), #121 5 günlük ETA bayatlığı ve mp-core pin zinciri ayrı.
