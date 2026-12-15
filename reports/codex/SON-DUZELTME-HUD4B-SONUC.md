# SON-DÜZELTME-HUD4B · Parça 4B — sonuç

- Görev: `SON-DUZELTME-HUD4B.md` (görev commit `20d4621c`).
- K0 (ürün tabanı) = PR #124 `8cb07b9e` (`claude/stars-son-duzeltme-uyari1`). Dal `claude/stars-son-duzeltme-hud4b`. Taslak PR #124 dalına.
- Kimlik değişmedi: 96h10p58m2 / Save8 v8 / paket 4 / protokol 1.
- **Çalışma zamanı (19 dosya) değişmedi.** Manifest ve ZIP yok. `python3 tools/verify-release.py` DOĞRULANDI (19 dosya).
- Yeni kalıcı alan yok, yeni ağ komutu yok. #120 / #121 / #122 / #124 (`told`, kart codec'i) aynen.

## Karar özeti

| Bölüm | Kök | Sonuç |
|---|---|---|
| A — mobil olay kartı ↔ geçici bildirim | **TEST-REGRESYONU** (ürün hatası değil) | Ürün kodu değişmedi; eski test #113 sonrası doğru değişmeze güncellendi. Ürünün "düzeltildiği" iddia edilmez. |
| B — gizli borsa kartı birikimi | Gerçek ve sınırsız (oturum içinde K0 öncesi de var; #124 yüklemede kalıcı kıldı) | Yalnız inceleme + tasarım önerisi; ürün değişmedi, kart silinmedi. |

## A — olay kartı ile geçici bildirim çakışması

### Kök neden kanıtı (K0, gerçek Chromium)

- Prob `node research/son-duzeltme-hud4b/probe.cjs` (`STARS_ROOT`, `PROBE_OUT`). Çıktı `evidence/son-duzeltme-hud4b/k0/probe-k0.json` + 5 PNG.
- Matris: 5 ekran × 4 vaka = 20 vaka.
  - Ekranlar: 640×360, 800×360, 844×390, 915×412, 1280×720.
  - **normal:** 1 uzun uyarı + olay kartı.
  - **dolu:** 6 uzun uyarı; ekranda en çok 4.
  - **zorla:** olay çubuğu `--hud-x/--hud-y` ile ilk uyarının üstüne taşınır ve aynı görevde ölçülür.
  - **kenar:** kenar çubuğu gerçek `#sbToggle` tıklamasıyla kapalı.
- Her vakada ölçülenler:
  - dikdörtgenler ve çakışma;
  - görsel üstte olan: `#alerts` pointer-events yalnız ölçüm anında açılıp `elementFromPoint`;
  - dokunma isabeti;
  - gerçek dokunmanın kartı tüketmesi;
  - stacking zinciri;
  - JS hatası.

| Ekran | normal | dolu (4 uyarı görünür) | zorla (çakışma var) | kenar kapalı |
|---|---|---|---|---|
| 640×360 | PASS | PASS | PASS | PASS |
| 800×360 | PASS | PASS | PASS | PASS |
| 844×390 | PASS | PASS | PASS | PASS |
| 915×412 | PASS | PASS | PASS | PASS |
| 1280×720 | PASS | PASS | PASS | PASS |

- PASS = olay kartı görsel olarak üstte, `elementFromPoint` kartı buluyor, gerçek dokunma kartı tüketiyor, `#alerts` `pointer-events:none`, JS hatası 0.
- Doğal vakalarda çakışma 0/15: #113 EVENT-HUD-KONUM.0 `layout()` / `place()` olay ve filo çubuğunu görünür uyarı kutusundan ve `#mapToast`'tan kaçırıyor.
- Zorla çakışmada da kart üstte:
  - `#eventHud` z 26 (transform) ile `#alerts` z 25 (fixed) aynı `#game` (z 100, fixed) bağlamında;
  - `#alerts` dokunmayı geçiriyor. Yalnız z-index'e dayanılmadı: dokunma ve görsel isabet ayrı ölçüldü.
- Eski `tests/browser-mobile-hud0.cjs` K0'da 1280×720'de FAIL verdi (ilk üç ekran PASS): `{overlap:false, above:true}`, beklenen `{overlap:true, above:true}`.
  - Kanıt: `k0/browser-mobile-hud0-K0.txt`.
  - Test #113 öncesi varsayımı taşıyor: çakışmayı zorunlu tutuyor ve `#inbox` z-index'ini kıyaslıyor, oysa `#inbox` artık `#eventHud` içinde. Geniş ekranda yerleşim çakışmayı önlediği için test kırılıyordu.
- **Kök: TEST-REGRESYONU.** Ürün kodu değiştirilmedi.

### Yeni değişmez (`tests/browser-mobile-hud0.cjs`, commit `810731a8`)

- Ekranlar 640×360, 800×360, **844×390 (yeni)**, 915×412, 1280×720.
- Kurulum: 6 uzun geçici bildirim + `UI.notify` olay kartı.
- İddialar:
  - `#alerts` `pointer-events:none`;
  - en az 2 bildirim görünür;
  - doğal yerleşimde dokunma kartı bulur; çakışma varsa kart görsel olarak da üstte;
  - zorla çakışmada `{overlap:true, touch:true, visual:true}`;
  - ardından gerçek dokunma / tıklama kartı açar (`G.inbox` 1 azalır).
- Testin mevcut bölümleri aynen kaldı:
  - taşınabilir çubuk;
  - ilk rota emri (ikinci filoya sızma yok);
  - opaklık;
  - kayıt menüsü;
  - Save8 / yeniden yükleme konum kaydı.
- Gevşetme yok: zaman aşımı artırılmadı, iddia silinmedi; eski `overlap:true` zorunluluğu yerine zorla vaka ile çakışma her ekranda gerçekten kuruluyor.

### Hedefli sonuçlar (aday = K0 çalışma zamanı)

| Test | Sonuç |
|---|---|
| `browser-mobile-hud0` (yeni) | PASS 5/5 (640, 800, 844, 915, 1280) |
| Negatif kontrol: `#alerts` z-index 27 | FAIL beklenen ("zorla çakışmada olay kartı görsel ve dokunma olarak üstte") |
| Negatif kontrol: `#alerts` pointer-events:auto | FAIL beklenen ("geçici bildirim dokunmayı engellemez") |
| `browser-event-hud-konum0` | PASS 2/0 (800×360, 1280×720) |
| `browser-filo-hizli-secim0` | PASS 3/0 (800×360, 844×390, 915×412; her biri 16 gerçek dokunuş) |
| `son_duzeltme_uyari1_a_test` | PASS 10/0 |
| `son_duzeltme_uyari1_b_test` | PASS 5/0 |
| `verify-release.py` | DOĞRULANDI (19 dosya) |

- Negatif kontroller geçici kopyalarda koşuldu ve kopyalar silindi.
- Korunanlar (yukarıdaki testlerle): taşınabilir olay çubuğu, bağımsız filo çubuğu, saydamlık, konum kaydı ve harita etkileşimleri.
- Kanıtlar `evidence/son-duzeltme-hud4b/aday/`.

## B — gizli ticaret (borsa) kartı birikimi

### Küçük kontrollü tekrar

- Betik: `node research/son-duzeltme-hud4b/b-repro.cjs [tur] [çıkış]`. Fikstür UYARI1 B ile aynı: orta / 5 AI / tohum 23; insan 0, ilan sahibi AI 3.
- Her turda (6 günde bir; 30 günde en çok 6 ilan sınırı) AI 3 yeni ilan açar, insanın teklifini gerçek `boardReject` ile reddeder (→ insana `war` borsa kartı), ilanı iptal eder. İnsan kartı kaydırarak gizler.
- Kanıt: `evidence/son-duzeltme-hud4b/b/b-repro-aday.json` (8cb07b9e) ve `b-repro-K0-fcc24208.json` (#124 öncesi).
- Sayılar "toplam / gizli / görünür kart / ☰ borsa satırı / ☰ rozet sayısı / Save8 kutu baytı" sırasıyla:

| Tur | Aday 8cb07b9e | K0 fcc24208 |
|---|---|---|
| 6 | 6/6/0/6/6/1265 | 6/6/0/6/6/1181 |
| 12 | 12/12/0/12/12/2549 | 12/12/0/12/12/2381 |
| 24 (kayıttan önce) | 24/24/0/24/24/5160 | 24/24/0/24/24/4824 |
| 24 (yüklemeden sonra) | **24/24/0/24/24/5160** (N = R, kart kümesi kararlı) | 6/0/**6**/0/0/1225 (gizli kartlar görünür döner, 18'i atılır) |

- **Bulgular:**
  - **Birikim gerçek ve sınırsız:** her farklı ilan + metin anahtarı bir gizli kart bırakır.
    - `UI.notify` yalnız görünür kartları 6 ile sınırlar; gizli kartlar sayılmaz, budanmaz.
    - Oturum içinde K0'da da aynı (24/24). #124 B bunu yalnız yüklemede kalıcı kıldı. Bu doğru: K0'da gizlenen kartlar yeniden görünüyordu ve fazlası sessizce siliniyordu.
  - **Asıl kullanıcı etkisi:** gizli borsa bilgi kartları ☰ "Savaşlar, olaylar ve durumlar" listesinde satır başına 1 sayı ile rozete giriyor (24 gizli kart → rozet 24).
    - Gerçek bir karar olayı (EVENTS[0], kaydırılarak gizlendi) G.inbox sırasıyla 24 borsa satırının arkasında 26. satırda kalıyor. Yüklemeden sonra da korunuyor ve yine 26. satırda.
    - Karar kartı silinmiyor ama gömülüyor.
  - **30. gün gerçek yeni uyarı:**
    - Aynı ilan için yeni ret uyarısı görünür kart üretir (1).
    - Kart gizlendikten 30 gün sonraki yeni uyarı yine görünür (1).
    - Aynı anahtarlı eski gizli kart `boardNote` ile yer değiştirir (kalan 0). Aynı anahtarda birikim yok.
  - **Kullanıcı kartı tek tek temizleyebilir:** ☰ listesinden açılan gizli borsa kartı kutudan kalkar (25 → 24; UYARI1 B okunmuş sayılır).
  - **Save8 maliyeti:** kart başına yaklaşık 210 bayt. 24 kartta 5,2 KB; 65 KB kayıtta küçük. Sorun boyut değil, ☰ listesi ve rozet.

### 30 günlük `told` penceresine bağlama değerlendirmesi

- `told` yeniden bildirim bastırma penceresidir: 30 günü aşan satır budanır.
- Kart ise kullanıcının kaydıdır. Gizli kartı `told` süresi dolunca kaldırmak deterministik ve RNG'siz olurdu, ancak:
  - kullanıcının gizlediği kartı **sessizce silmek** olur (görevin yasağı);
  - yüklemede yapılırsa "kayıt sonrası kart kayboldu" biçiminde yeni bir N ≠ R farkı doğurur.
- Bu yüzden önerilmez. Pencereye bağlı temizlik yalnız açık kullanıcı eylemiyle uygun (öneri 2).

### Tasarım önerisi (uygulanmadı; yeni şema yok, toplu silme yok)

1. **(Önerilen, yalnız UI) ☰ listesinde gruplama.**
   - `topStatusItems` gizli `borsa` kartlarını tek bir satırda toplar: "💱 n gizli borsa uyarısı", sayı 0 (Haber Ağı gibi acil sayılmaz).
   - Satır mevcut `pickList` ile bu kartların listesini açar; seçilen kart bugünkü gibi `openNote` ile açılır ve kalkar.
   - Gizlenen karar olayları kendi satırlarında ve rozette kalır; gömülme biter.
   - G.inbox / Save8 / RNG / ağ değişmez; kart silinmez.
2. **(İsteğe bağlı, açık eylem)** Aynı listede "30 günden eski gizli borsa uyarılarını temizle" düğmesi.
   - Yalnız `kind==='borsa'`, `hidden`, `born < G.day-30` ve ilanı artık açık olmayan kartlar.
   - Onay penceresiyle; bilgi Borsa panosu ilan geçmişinde (≤48) kalır.
   - MP misafirinde kart yerel kopyada mı, ayna kaydında mı, ayrıca doğrulanmalı. Doğrulanmadan misafirde açılmamalı.
3. **(Önerilmez)** Gizli borsa kartlarına sessiz üst sınır ya da yüklemede zaman budaması: kullanıcı kartını haber vermeden siler. K0'daki "fazlası atılır" davranışını geri getirir.

- Kullanıcı onayı olmadan 1 ve 2 uygulanmadı. Gizlenen kartların yeniden görünmesi hatası (UYARI1 B) geri getirilmedi.

## PASS / KISMEN / FAIL / NOT RUN

- **PASS:**
  - A kök kanıtı 20/20;
  - yeni `browser-mobile-hud0` 5/5 ve iki negatif kontrol beklenen FAIL;
  - `event-hud-konum0` 2/0;
  - `filo-hizli-secim0` 3/0;
  - UYARI1 A 10/0, B 5/0;
  - `verify-release`.
- **KISMEN:** B — yalnız inceleme + öneri; ürün değişikliği kullanıcı onayı bekliyor.
- **FAIL:** yok (K0'daki eski test FAIL'i TEST-REGRESYONU olarak kanıtlandı ve korundu).
- **NOT RUN:**
  - fiziksel Android;
  - WAN / LAN;
  - Render;
  - MP tarayıcı matrisi;
  - tam Node taraması;
  - uzun kampanya (görev gereği).

## Açık kalanlar (ayrı işler)

- 5: dinamik AI ticaret.
- 6A / 6B / 6C: MP.
- #121: 5 günlük ETA bayatlığı.
- mp-core koruma (pin) zinciri.
- B öneri 1–2: kullanıcı kararı.

## SHA

| Commit | İçerik |
|---|---|
| `a9af722d` | K0 prob + kök kanıt + ara devir |
| `810731a8` | `browser-mobile-hud0` yeni değişmez + aday kanıt + negatif kontroller |
| `f28e7748` | B küçük kontrollü tekrar + kanıt |
| son commit | sonuç, devir, CODEX-SON-RAPOR |
