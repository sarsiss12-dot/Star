# SON-DÜZELTME-UYARI-GRUP.0 · Parça 4C — sonuç

- Görev: `SON-DUZELTME-UYARI-GRUP0.md` (görev dalı `claude/stars-son-duzeltme-uyari-grup0-gorev` @ `6c443906`).
- K0 = PR #125 `8ca76845` (`claude/stars-son-duzeltme-hud4b`). Dal `claude/stars-son-duzeltme-uyari-grup0`. Taslak PR #125 dalına.
- Kimlik aynı: 96h10p58m2 / Save8 v8 / paket 4 / protokol 1.
- Çalışma zamanında yalnız `ui.js` değişti (+30 / −2 satır). `RELEASE-MANIFEST.json` yalnız `ui.js` SHA'sı (`tools/fht-manifest-sha.py`); build aynı, ZIP yok. `verify-release.py` DOĞRULANDI (19 dosya).
- Yeni kalıcı alan, ağ komutu ya da MP iletisi yok. `G.inbox`, `told`, kart codec'i (#124) ve #120–#123 aynen.

## Değişiklik (`ui.js`)

- **`borsaHiddenNotes(minimized)` (yeni, salt okunur).**
  - Seçilenler: `kind==='borsa'`, `hidden===true`, `pause` değil ve küçültülmüş kart (`G.minNote`) değil.
  - Tekilleştirme mevcut liste ile aynı (`key||uid`); sıra `G.inbox` sırası.
  - Dönüş: `{list, uids}`.
- **`topStatusItems`:**
  - Bu uid'ler tek tek `▣` satırı olarak eklenmez.
  - Küçültülmüş satırından sonra tek bir `{label:'💱 N gizli borsa uyarısı', count:0, open}` öğesi eklenir. Böylece grup kararların ve küçültülmüş olayın arkasında kalır, rozete girmez.
  - Diğer bütün satırlar, sayılar ve eylemler aynen:
    - gizlenen karar olayı;
    - pause'lu olay;
    - küçültülmüş kart;
    - diplomatik teklif;
    - savaş / kriz.
- **`openTopStatus`:** öğede `open` varsa onu çağırır, yoksa eskisi gibi `act(action, x)`. Yeni `act` vakası yok; misafir eylem kapısı (`VIEW`) değişmedi.
- **`borsaHiddenOpen()`:**
  - Mevcut `pickList` ile açılır: başlık "Gizli borsa uyarıları · N".
  - Her satırda `esc('💱 '+title)` ve "gün n" görünür; ardından "↩ Durum listesine dön" ve mevcut "Vazgeç" gelir.
  - `.mbox` `overflow-y:auto`: 844×390'da 24 satır kaydırılır.
  - Açmak hiçbir kartı okunmuş yapmaz.
  - Seçimde açılıştaki dünya (`G.emps`), aktör (`G.p.id`) ve kart (`uid` hâlâ var, `borsa`, `hidden`) yeniden doğrulanır. Tutmazsa kart açılmaz, kısa bilgi gösterilir.
  - Tutarsa mevcut `act('openNote', uid)` yolu: UYARI1 B davranışı (kart tüketilir, Borsa panosu o ilana odaklanır).
- **Maliyet:** `topStatusItems` zaten her çağrıda `G.inbox`'u tarıyordu. Ek tarama DOM üretmez; pencere yalnız dokunulunca çizilir.

## Kanıt (K0 8ca76845 ↔ aday)

- `research/son-duzeltme-hud4b/b-repro.cjs 24` (4B betiği, değiştirilmeden):

| Ölçü | K0 (4B kanıtı) | Aday |
|---|---|---|
| Gizli borsa kartı (G.inbox) | 24 | 24 (silinmedi) |
| ☰ satırı | 26 | 3 |
| Tek tek borsa satırı | 24 | 0 |
| Gizli borsa kartlarının rozet katkısı | 24 | 0 |
| Gizlenen karar olayının ☰ sırası | 26. satır | 2. satır |
| Save8 kutu baytı / yükleme sonrası | 5160 / aynı | 5160 / aynı |

- Kanıt dosyası: `evidence/son-duzeltme-uyari-grup0/b-repro-aday.json`.

## Testler

| Test | Aday | K0 8ca76845 | Not |
|---|---|---|---|
| `node tests/son_duzeltme_uyari_grup0_test.js` (yeni) | **PASS 10/0** | 0/10 | G1–G10 aşağıda |
| `node tests/browser-uyari-grup0.cjs` (yeni, Chromium) | **PASS 2/0** | 0/2 (rozet 25) | 844×390 gerçek dokunma, 1280×720 fare |
| `son_duzeltme_uyari1_a_test` | PASS 10/0 | — | #124 A |
| `son_duzeltme_uyari1_b_test` | PASS 5/0 | — | #124 B |
| `browser-mobile-hud0.cjs` | PASS 5/0 | — | 640 / 800 / 844 / 915 / 1280 |
| `ui.js`'i okuyan / pinleyen 16 Node paketi | K0 ile aynı | — | faz85e 125/26 ve faz96h31 14/1 her iki kökte aynı satırlar |

- `mp89_ui_integrity`: K0 kopyasında `.git` olmadığı için ortam hatası; adayda 1/0. Ayrıntı `node-ui-pin-16.txt`.

**Node vakaları (`son_duzeltme_uyari_grup0_test.js`):**
- **G1:** 0 / 1 / 24 farklı gizli kart → satır yok / "1" / "24", sayı 0, tek tek borsa satırı yok, rozet aynı.
- **G2:** aynı key'li iki gizli kart tek sayılır. Görünür yeni borsa uyarısı gruba girmez, kart olarak aynen.
- **G3:** gizlenen karar olayı (EVENTS[0]) ayrı satırda, sayı 1. Küçültülmüş borsa kartı ayrı `restoreModal` satırında ve grupta sayılmaz. Grup ikisinin de arkasında.
- **G4:** grubu açmak kartları değiştirmez, Save8 ve RNG eşit. Vazgeç ve "Durum listesine dön" değişiklik yapmaz.
- **G5:** gruptan tek kart açmak yalnız o kartı tüketir, `boardFocus` o ilana gider.
- **G6:** 30. gün gerçek yeni uyarı görünür kart üretir; aynı anahtarlı gizli kart yer değiştirir, grup küçülür.
- **G7:** kayıt → yükleme sonrası grup aynı; N = R = R2.
- **G8:** eski geri çağrıda kart kayboldu / dünya yeniden yüklendi / aktör değişti → hiçbir kart açılmaz, diğer gizli kartlar aynen.
- **G9:** `<img onerror>` başlığı kaçışlı (`&lt;img`), ham etiket yok.
- **G10:** MP host 0 + iki uzak insan (1, 4). Host'un gizli borsa kartları `StarsMirror.build` aynasına girmez (ayna `G.inbox` taşımaz). Misafir ayna dünyasında grup yok; misafirin kendi yerel kartı yalnız kendi grubunda.

**Tarayıcı akışı (`browser-uyari-grup0.cjs`):**
- Kurulum: 24 farklı gizli borsa kartı + gizlenen karar olayı.
- Gerçek dokunma / fare ile ☰ açılır. Rozet 1 (yalnız karar olayı); grup satırı kararın arkasında.
- Grup açılır: 25 satır. 844×390'da `.mbox` kaydırılıyor (1446 / 317 px). Pencere açıkken Save8 / RNG eşit.
- Vazgeç ve "Durum listesine dön" kartları değiştirmez.
- Gruptan 4. kart açılır: yalnız o kart tüketilir, grup 23'e iner. JS hatası 0.
- Her dokunuşta `elementFromPoint` pencere içinde.
- Bilinen davranış (değişmedi): pencere kapanınca mevcut `closeModal` oyunu önceki hıza döndürür, gün ilerleyebilir. Bu yüzden Vazgeç / Geri adımlarında Save8 değil kart durumu kıyaslandı; Save8 / RNG eşitliği pencere açıkken ölçüldü.

## PASS / KISMEN / FAIL / NOT RUN

- **PASS:** grup Node 10/0, grup tarayıcı 2/0, UYARI1 A 10/0 ve B 5/0, `browser-mobile-hud0` 5/0, 16 Node paketi K0 ile aynı, `verify-release`.
- **FAIL:** yeni yok.
- **NOT RUN:**
  - gerçek relay ile host + 2 misafir tarayıcı MP matrisi (misafir yetkisi yalnız Node ayna fikstüründe);
  - tam Node taraması;
  - uzun kampanya;
  - eski 42 kayıt;
  - fiziksel Android, WAN / LAN, Render.
- Kontrollü fikstürler doğal oyun ya da fiziksel cihaz testi değildir.

## Açık kalanlar / yol

- Toplu temizleme (otomatik ya da elle) bu görevde yok. 4B öneri 2 kullanıcı kararı bekliyor.
- 5A dinamik AI normal ticaret araştırması ve küçük tasarım; 5B uygulama ve doğal kanıt.
- 6 öncesi:
  - #121 5 günlük ETA bayatlığı;
  - mp-core reviewed pin denetimi;
  - #124 önceden var olan gelir N/R farkı repro / atıf.
- Sonra 6A / 6B / 6C MP, saha kabulü, Paket 8–11.
- Parça 5 başlatılmadı.

## SHA

| Commit | İçerik |
|---|---|
| `9e774be4` | `ui.js` grup satırı + manifest SHA + iki test + kanıt |
| son commit | 16 paket özeti, sonuç, devir, CODEX-SON-RAPOR |
