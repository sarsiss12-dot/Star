# STARS · KÜLTÜR-V3-BOYUTSAL.2 devir

Dal `codex/stars-kultur-v3-boyutsal2`. Taban PR #141, `bbf3ce80cbaf4aa7a3a079d5736fba3062e599c7`. Görev [belgesi](KULTUR-V3-BOYUTSAL2-GOREV.md). Sonuç: [rapor](KULTUR-V3-BOYUTSAL2-SONUC.md).

## Kayıt

| Alan | Anlam |
| --- | --- |
| `G.portals = [{id,a,b,d}]` | Açık portallar. `a<b`, `id` = sıra (liste yalnız büyür), `d` = açılış günü. İlk portal açılana kadar alan yoktur. Kurucu yazılmaz. |
| `e.culture.ops` içinde `{t:'portal',f,s,y,left}` | Süren hazırlık: filo, giriş, çıkış, kalan gün |
| `f.mv.portal = id` | Portaldaki filo. Tek bacak, 1 gün; filo `sys -1`, konumu girişte kalır |

`culturePortalEnvelopeIssue` listeyi ve yoldaki filoyu kayıt açılırken denetler. Hazırlığı `CULTURE_JOBS.portal.v` denetler.

## Kod yolu

| Yer | İş |
| --- | --- |
| `economy.js`, `KÜLTÜR-V3-BOYUTSAL.2` bloğu | Bütün kurallar. `culturePortalIssue` (açma), `culturePortalIdle` (filo boşta mı), `CULTURE_OPS.portal_ac / portal_iptal / portal_gec`, `CULTURE_JOBS.portal` |
| `economy.js shipBuildAccess`, `shipCost` | Warp Drive ve Navigasyon Merkezi şartı; özel materyal kapalıysa `costOff` |
| `main.js SHIPS.por`, `stepFleets`, `fleetStatus` | Gemi, 1 günlük bacak, durum etiketi. İniş olağan `arrive` |
| `ui.js PortalUI` | Harita katmanı ve dokunma. `View.draw / tap` sarmalanır, `map.js` değişmedi |
| `ui.js UI.portalSystemHtml / portalFleetHtml` | Sağ panel listeleri |
| `mirror.js` | `portals` ve `mpPortalPrep` ([giriş, çıkış, kalan gün]) herkese gider |
| `guest-stars.js` | Yedi görünüm eylemi. Emirler var olan `cultureOp` komutundan geçer |

Dikkat edilecekler:

- Portalı listeden silme. `id` sıradır; silinirse yoldaki filonun kaydı bozulur.
- Haritada yeni seçim kipi eklersen `PortalUI.busy` listesine yaz, yoksa simge dokunuşu kapar.
- Misafir yalnız gördüğü sistemin sahibini bilir (`culturePortalClosed`). Son kararı host verir.
- `f.mv.portal` taşıyan bir filonun `sys` değeri kayıtta her zaman −1 olmalı.

## P3'e devir: rota, AI ve konvoylar

**Bugünkü durum.** Rota araması (`findPath`), ikmal, ticaret hattı, warp mesafesi ve yapay zekâ `G.portals`'ı okumaz. PT12 bunu 100 ve 500 sistemde kilitler. P3 bu testi bilinçli olarak değiştirmelidir.

**Önerilen sıra**

1. Filo başına kayıtlı tercih: `Portalları kullan`, varsayılan kapalı.
2. `findPath`'e isteğe bağlı portal kenarı (1 gün). Tercih kapalıyken sonuç bugünküyle aynı kalmalı.
3. Yolda filo girişe varınca aynı `f.mv.portal` bacağını kullanmak. Yeni bir geçiş motoru yazma.
4. Rota önbelleği (`TRADE_PATHS`) portal açılınca sıfırlanmalı.
5. Yapay zekânın önce yalnız kullanması, sonra ölçümle gemi üretmesi.
6. Konvoylar en son. Onların erişim, yağma ve abluka kuralları filodan ayrıdır.

**Açık sorular (kullanıcı kararı)**

- Portal savunma hattını deler. Portal ağzındaki istasyon ya da filo için ayrı bir kural istenir mi?
- İkmal portal üzerinden sayılsın mı? Bugün sayılmaz: uzak uca geçen savaş filosu ikmalsiz kalabilir.
- Yapay zekâ için gemi bedeli ve hedef seçimi.

SAVAŞ-DAVET-PAKT.0, [plandaki](../../ILERI-GELISTIRME-PLANI.md) sırasına göre P3'ten önce gelir. Bu fazda diplomasi koduna dokunulmadı.

## Tekrar komutları

`K134` ve `K141`, PR #134 ve PR #141 başlarının `git archive` kopyasıdır. `K100` ve `K500`, `evidence/perf-sinir0/{100-9-11,500-16-11}-m120.save.gz` arşivlerinin açılmış hâlidir. `KET`, 500 sistemlik etkin kültür kaydıdır (`research/kultur-v3-agaclar3/etkin-kayit.cjs`).

```bash
node tests/kultur_v3_boyutsal2_test.js
```

```bash
node tests/kultur_v3_boyutsal2_mp_test.js
```

```bash
STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium node tests/browser-kultur-v3-boyutsal2-sp.cjs
```

```bash
MP8_SCEN=KV MP8_KV_PT=1 MP8_ONLY='KV0|KV1 |KV12' STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium node tests/browser-mp8.cjs
```

```bash
node research/kultur-v3-boyutsal2/bedel-kiyas.cjs "$K500"
```

```bash
STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium node research/kultur-v3-boyutsal2/portal-yuk.cjs . "$KET" portal-yuk.json
```

```bash
node research/kultur-v3-kalite0/kapali-kabul.cjs "$K134" "$K141" . "$K500" 5
```
