# ÖZEL-MATERYAL-EKONOMİSİ.0 · Devir (Birleşik Paket 3–4)

K0 ürün tabanı PR #114 `593aae53526d4f21d05b9f48e83cd5c3124fa441` (`claude/stars-fed-harita-ticaret-ux0`). Görev belgesi `claude/stars-ozel-materyal-ekonomisi0-gorev` @ `119562b776f304ae65b4f67b6eb2f2a5f9e614fc`. Ürün dalı `claude/stars-ozel-materyal-ekonomisi0`. K0'ı ayrı worktree'de sabit SHA'da tut (`git worktree add --detach <dizin> 593aae53`).

## Kapı durumu

| Kapı | Maddeler | Durum |
|---|---|---|
| A | 1–4 | Commit edildi `8d7eb8af` |
| B | 5–8, 37–38 | Commit edildi (bu devir) |
| C | 9–12 | Başlanmadı |
| D | 13, 40 | Başlanmadı |

## A — yapılanlar

- Yol kuralı `main.js strategicDepositPath(pl)`: gezegen sınıfı `PLANETS[t].k==='hab'` (kolonileştirilebilir dünya; ırka bağlı yaşanabilirlik yüzdesi değil) → koloni tesisi; diğerleri (gaz/buz devi, ölü dünya, asteroit) → inşaat gemisinin yörünge tesisi.
- Aether: yeni yörünge yapısı `STRUCTS.aether_toplayici` (230 mineral + 50 alaşım, 8 ay, `m_aether`, 1,25/ay, 7 enerji/ay; Plazma Toplayıcısı ile aynı oranda); eski habitat + `aether_ayirici` yolu korunur.
- Kuantum Kristali: kolonileştirilebilir (alpin/kutup) yatak için koloni binası `BUILDINGS.kuantum_ocagi` (`habOnly`, 190/40, `m_robot`, 0,75 × işgücü); bu yatakta yeni yörünge madeni reddedilir. Buzul/çorak yatakta yörünge yolu aynı.
- Tek yatak — tek aktif üretim: `strategicStructureIssue` (koloni tesisi kurulu/kuyrukta → yörünge reddi), `economy.js strategicBuildingIssue` (aynı devletin yörünge tesisi kurulu/inşada → koloni tesisi reddi; `buildingOrderCost`, UI kilit gerekçesi, MP `build` gerekçesi), `rebuildStructIndex` koloni tesisi aktifken yörünge tesisini üretime saymaz (eski çift kayıt silinmez).
- Bilgi: `strategicStructInfo` (süre, araştırma ✓/eksik, verim, bakım) uzaktan inşaat önizlemesinde ve MP `remoteQuote` `extra.info` alanında; gezegen kartı yolu `data-way`.
- Test güncellemesi: `ozel_materyaller_v2_test.js` V3 kristal fikstürü okyanus dünyasından doğal birincil türe (buzul) alındı (kolonileştirilebilir dünyada artık koloni yolu).

## B — yapılanlar

- Özel materyal ayırması (37–38): `commerce.js Commerce.committed(e,r,before)` imzalı ama henüz yüklenmemiş özel materyal çıkışını sayar (tek seferlik: ilk yüklemeye dek; düzenli: 30 gün içindeki sıradaki sefer). Yeni kalıcı alan yok; mevcut sözleşmelerden türetilir. `firstLoad` / `legGate` / `loadText` kullanılabilir stoğu ve ayrılmış miktarı gösterir; sevk ve `executeDeal` imza sonrası denetimi `before:<sözleşme id>` ile yalnız önce imzalananları sayar (önce imzalanan önce yüklenir, karşılıklı kilit yok). Bekleyen teklif ayırmaz. Normal mallar 0 (eski davranış).
- Proje ödemeleri: `economy.js missingStock` → `stockAvailable` (ayrılmış stok gemi / bina / yapı / proje ödemesinde harcanmaz; `startStruct` aynı denetimi çağırır). AI `boardAiCanGive` ayrılmışı düşer. Hediye ve kargo seçimlerinde `strategicStockText` (stok · ayrılmış · kullanılabilir).
- Sahiplik (8): iş sürerken yatak sistemi yabancı toprak olursa / yatak parçalanırsa yapı yazılmaz (mevcut kural); insana "tamamlanamadı … ödenen bedel geri gelmez" bildirimi eklendi. Devir `territoryOwnerSet` ile yeni sahibe (teknoloji gerekir), geri almada geri döner, eski stok yerinde kalır; abluka üretimi durdurur; gemi kaybı başlamış işi durdurmaz.
- Denge (7): `research/ozel-materyal-ekonomisi0/denge.cjs` → `evidence/.../B/denge-tablo.md`. Aether yörünge toplayıcısı 230/50, 240 gün, 1,25/ay, 7 enerji; 60. ay birim maliyeti 11 (habitat + ayırıcı 16, Plazma 10, Kuantum 13). Taban verim / bakım değişmedi.

## Tekrarlama

```bash
node tests/ozel_materyal_ekonomisi0_test.js
STARS_ROOT=$k0 node tests/ozel_materyal_ekonomisi0_test.js        # K0 negatif (0/7, A8 NOT RUN)
node tests/ozel_materyaller_v2_test.js
STARS_OUTPUT=/tmp/ome-a node tests/browser-ozel-materyal-ekonomisi0.cjs
STARS_ROOT=$k0 STARS_OUTPUT=/tmp/ome-a-k0 node tests/browser-ozel-materyal-ekonomisi0.cjs
node research/ozel-materyal-ekonomisi0/envanter.cjs <kök> ulu 11     # ve s500 404
node tests/ozel_materyal_ekonomisi0_b_test.js                       # 9/0 (B9 NOT RUN)
STARS_ROOT=$k0 node tests/ozel_materyal_ekonomisi0_b_test.js         # K0 negatif 1/7 (B5 korunan davranış)
STARS_CONTROL_ROOT=$k0 node tests/ozel_materyal_ekonomisi0_b_test.js # B9 eski kayıt 10/0
node research/ozel-materyal-ekonomisi0/denge.cjs > denge.json
python3 tools/verify-release.py
```

Kanıt `reports/codex/evidence/ozel-materyal-ekonomisi0/A/` ve `B/` (B regresyon 98 paket: yalnız K0'da da olan 4 FAIL, satırlar aynı). Tam Node taraması aday FAIL kümesi K0 ile aynı (19 paket, aynı FAIL satırları).
