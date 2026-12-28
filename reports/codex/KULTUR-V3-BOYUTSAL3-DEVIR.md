# STARS · KÜLTÜR-V3-BOYUTSAL.3 devir

Dal `codex/stars-kultur-v3-boyutsal3`. Taban PR #143, `720dbffb`. [Görev](KULTUR-V3-BOYUTSAL3-GOREV.md) · [Sonuç](KULTUR-V3-BOYUTSAL3-SONUC.md)

## Kayıt alanları

Hepsi isteğe bağlıdır ve yalnız kullanılınca yazılır. Save8 v8, MP paketi ve protokol aynıdır.

| Alan | Anlam |
| --- | --- |
| `f.usePortals:true` | Filonun portal tercihi. Yoksa kapalı |
| `l.por:true` | Sözleşme bacağında gönderenin tercihi (tek sefer, düzenli, hediye) |
| `v.por:true` | Yoldaki konvoyun tercihi |
| `v.gate:<portal id>` | Yalnız konvoy portalın içindeyken (en çok 1 gün); varışta silinir |

Yapay zekâ portalı politika olarak kullanır, bu yüzden onun filosunda ve bacağında alan yazılmaz. `por` ile `dim` (BB2) birlikte olamaz. `restore()` bozuk değerleri ve portal uçları tutmayan `gate`'i reddeder.

## Kod yolu

| Yer | İş |
| --- | --- |
| `diplomacy.js`, `ui.js WarBulk`, `mp-core.js warSupportInvite` | A: sabit 8 / 16 sınırı olmayan toplu davet, süren cephede host denetimli tek komut |
| `economy.js culturePortalUser / Ends / Leg / Steps`, `fleetRouteLegs` | B: kim portal kullanır, uç haritası, bacak süresi, rota dökümü |
| `main.js findPath(…, fleet)`, `stepFleets`, `reinforcementRoutes` | B: ağırlıklı kenar, girişte yeniden denetim, takviye |
| `ai.js aiKnownRoute`, `aiPortalTargets / Plan / Turn`, `AI_PORTAL` | C: açık portalı hesaba katma; hedef seçme, sipariş, açma |
| `commerce.js route(…, {portal})`, `openEnd` | D: portal kenarı 1 gün ve 1 sıçrama; varış denetimi hiperyolla aynı |
| `commerce.js portalOn / portalLeg / legDays / pathDays` | D: tercih, bacak türü, tek süre hesabı |
| `commerce.js replan / reroute / setPortal / portalIssue` | D: yoldaki yükün yeniden rotası ve tercih değişikliği |
| `commerce-ui.js gateLegs / portalButton / cargoPlanHtml` | D: çizim, düğme, önizleme |
| `mp-core.js` `portal_tercih`, `cargoPortal`, `por` alanı | Misafir yalnız niyet gönderir |

## Dikkat

- Konvoy süresini elle toplama: `Commerce.pathDays(a, yol, por, taban)` kullan.
- `openEdge` hâlâ yalnız hiperyol demektir. Konvoyun sürmekte olan bacağı için `convoyEdge`.
- `Commerce.route` çağıran yeni kod tercihi `portal:` ile geçirmeli; geçirmezse insanın yükü hatta kalır.
- `sys.lanes` portal için değişmez. Rota önbellekleri portal listesinin kimliğine ve uzunluğuna bağlıdır; listeyi yerinde değiştirme.
- `map.js` değişirse `kultur-v3-boyutsal3-map-reviewed.json` #143'ün `map.js` dosyasından yeniden üretilmeli.
- MP testinde portal içi yarım gündür: `settle` tam günü karşılaştırır, koşulu ayrıca bekle.
- `AI_PORTAL` değerleri geçicidir. Portal gemisinin bedeli ve süreleri bu işte değişmedi.

## Testler

```sh
node tests/kultur_v3_boyutsal3_davet_test.js
STARS_CONTROL_ROOT=<#143 kopyası> node tests/kultur_v3_boyutsal3_rota_test.js
node tests/kultur_v3_boyutsal3_ai_test.js
STARS_CONTROL_ROOT=<#143 kopyası> node tests/kultur_v3_boyutsal3_konvoy_test.js
export STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium
node tests/browser-kultur-v3-boyutsal3-davet-sp.cjs
node tests/browser-kultur-v3-boyutsal3-sp.cjs
MP8_SCEN=DU node tests/browser-mp8.cjs
MP8_KV_P3=1 MP8_SCEN=KV MP8_ONLY='KV0|KV13' node tests/browser-mp8.cjs
node research/kultur-v3-boyutsal3/esit.cjs <#143 kopyası> . <kayıt.save | yeni:orta:11:22> 24
node research/kultur-v3-boyutsal3/perf.cjs <#143 kopyası> . <kayıt.save> 300 4
node research/kultur-v3-boyutsal3/dogal-ai.cjs K orta 5 22 180
```

## Sonraki iş

ET3 maddi sigorta ile aracılıkta kıtlığa göre yapay zekâ fiyatı ve riski. Başlanmadı. Askerî ikmalin portaldan geçip geçmeyeceği ayrı tasarım kararıdır.
