# ÖZEL-MATERYAL-EKONOMİSİ.0 · Devir (Birleşik Paket 3–4)

K0 ürün tabanı PR #114 `593aae53526d4f21d05b9f48e83cd5c3124fa441` (`claude/stars-fed-harita-ticaret-ux0`). Görev belgesi `claude/stars-ozel-materyal-ekonomisi0-gorev` @ `119562b776f304ae65b4f67b6eb2f2a5f9e614fc`. Ürün dalı `claude/stars-ozel-materyal-ekonomisi0`. K0'ı ayrı worktree'de sabit SHA'da tut (`git worktree add --detach <dizin> 593aae53`).

## Kapı durumu

| Kapı | Maddeler | Durum |
|---|---|---|
| A | 1–4 | Commit edildi `8d7eb8af` |
| B | 5–8, 37–38 | Commit edildi `a6aed55d` |
| C | 9–12 | Commit edildi `d0acbdc1` |
| D | 13, 40 | Commit edildi `60266dfa` — 13 PASS, 40 KISMEN · taslak PR #115 → `claude/stars-fed-harita-ticaret-ux0` |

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

## C — yapılanlar

- Yatak bilgisi (9): `ai.js aiDepositIndex` (yatak konumları galaksi üretiminde sabit → G.sys başına bir kez, Save8 dışı WeakMap), `aiStrategicOrbitSite` (taranmış, kendi / sahipsiz, yabancı iddiasız, ablukasız yörünge yatağı). Koloni hedefi `aiDepositColonyBonus`: bilinen koloni yolu yatağı + çıkarma araştırması elde / sırada + planlı kullanım → `colonizeTargets` sırasında +8 (makine / litoit biyolojide Biyomadde 0). Kapalı ayar / V2 olmayan galaksi 0.
- Araştırma (10): `aiStrategicV2Research` (yalnız V2): kendi kolonisinde koloni yolu yatağı → çıkarma, erişilebilir yörünge yatağı → yörünge tesisi araştırması, elde stok / kendi üretimi → uygulama araştırması; pilot Aether çıkarması yörünge yatağıyla da seçilir. `top` dalı yalnız V2'de. Eski galaksi yalnız eski pilot önkoşul yolu.
- Yatırım (11): `aiStrategicPlanned` (uygulama araştırması tamam ya da şimdi araştırılabilir). `aiPickStruct` yörünge tesisi ve `aiStrategicBuild` koloni madeni proje yeri yerine planlı kullanımla da açılır (bakım geliri, iddia, bütçe kapıları aynen).
- Kullanım / ihracat (12): `aiMaterialProject(e,key,loose,replace)` — elde iki parti fazla → ekonomik aciliyet kapısı atlanır; `replace` → dolu kolonide `aiDemolitionChoice` güvenli yık-yerine-koy (`aiCanFinishReplacement` proje binası için yalnız `missingStock` ödemesi; kayıt alanı yok). İthalat değerlendirmesi `loose===2` bugünkü 440 / 150 nakit eşiğini atlar (kademeli yatırım; bina yine eşik ve gerçek ödemeyle). 440 / 150 genel eşiği değişmedi.
- Doğal ölçüm (120 ay, `research/ozel-materyaller-v2/kampanya.cjs` + `research/ozel-materyal-ekonomisi0/huni.cjs`): 500/16 tohum 404 K0 0 üretim tesisi / 0 proje / 0 ticaret; aday 9 tesis, 7 türün tamamı stokta, 19 proje, 3 AI–AI özel materyal sözleşmesi imzalanıp fiziksel konvoyla 9 birim teslim. 100/9 tohum 11 K0 0 → aday 2 tesis, 6 proje, ticaret 0 (alıcıların alaşımı 70–81, ayrıca dolu yuvalar).
- Yükleme (Save8): elenmiş devletin mizaç damgası `_persAt` yüklemede `personaOf` ile yeniden damgalanıyordu (K0 yükleme yolu; aday C yörüngesi 100/9 tohum 11 ay 120+10,5'te devlet 7 elendiği için mevcut `save8_genel_onarim0_test` A7'ye düştü). `main.js LOAD_KEEP_DEAD` + `_pers` / `_persAt` (biçim doğrulamalı). Kanıt `C/persat-yukleme.log`: aynı kayıt K0'da yükle → kaydet eşit değil (119 → 120), adayda eşit.
- Tam Node taraması (297 paket, düzeltmeden önce): A kapısıyla aynı 21 sıfır olmayan çıkış + `save8_genel_onarim0` (yukarıdaki kök). Düzeltmeden sonra 24 kayıt / yükleme paketi: yalnız K0'da da FAIL olan `faz96h71_closed_joint_save_test` (`C/tam-node-karsilastirma.txt`).

## D — yapılanlar

- Kod değişikliği yok (C çalışma zamanı). Doğal kampanya 10 koşu (K0 ↔ aday; 100/9 t11, t404; 500/16 t11, t404, t123; 240 ay): `research/ozel-materyal-ekonomisi0/kampanya.cjs`, tablo `ozet.cjs` → `evidence/.../D/ozet-tablo.md`. Aday 500/16'da yedi türün tümü üç tohumda da; t123'te doğal borsa ilanı → imza → yükleme → teslim → alıcı kullanımı zinciri (sözleşme #44, konvoy #297). Ayrıntı ve tablo `OZEL-MATERYAL-EKONOMISI0-SONUC.md` §6.
- Madde 40: `ticaret-tavan.cjs` (salt gözlem, SHA probsuzla aynı) sefer tavanı 16'nın gerçek ihtiyaçla birlikte bağlayıcı olduğu terim 1/155 → dar ayar yok. `ticaret40.cjs` son kayıtta konvoy yükü dağılımı.
- Son kabul: Chromium 12/0 (4 görünüm), #114 FHT B34 16/0 + A 48/0, #113 HUD 2/2, MP8 FH host + 2 misafir 100/9 16/0 ve 500/16 16/0, eski 42 Save8 42/42 (30 gün sonu 41/42 bayt eşit; fark ölü devlet `_persAt`, düzeltmenin kendisi), perf ABBA / A/A ve host yayın (`SON/perf/`).
- Açık: 100/9 ay maliyeti +%8 (ithalat değerlendirmesinde dolu koloni `aiDemolitionChoice`; dar öneri: tedarikçi yoksa atla, `aiView` önbellek sırası ayrıca kanıtlanmalı), misafir gerçek UI'dan özel materyal inşa / teslim tarayıcı senaryosu NOT RUN, 100+ doğal normal sefer yok.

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
node tests/ozel_materyal_ekonomisi0_c_test.js                       # 5/0 (K0 0/5)
STARS_CONTROL_ROOT=$k0 node tests/ozel_materyal_ekonomisi0_equivalence_test.js   # 4/0
node research/ozel-materyaller-v2/kampanya.cjs <kök> s500 404 120 1 son.sav.gz > k.json
node research/ozel-materyal-ekonomisi0/huni.cjs <kök> son.sav.gz
node research/ozel-materyal-ekonomisi0/kampanya.cjs <kök> <ulu|s500> <tohum> 240 son.sav.gz > k.json   # D (500/16 ≈ 12–18 dk)
node research/ozel-materyal-ekonomisi0/ozet.cjs k0-*.json aday-*.json > ozet-tablo.md
node research/ozel-materyal-ekonomisi0/ticaret-tavan.cjs <kök> ulu 11 120        # NOPROBE=1 ile SHA karşılaştırması
node research/ozel-materyal-ekonomisi0/ticaret40.cjs <kök> son.sav.gz
N=16 node research/ticaret-teslim-degeri0/perf-abba.cjs $k0 "$PWD" k0-ulu-11.sav    # düz (gzip'siz) kayıt
node research/ozel-materyal-ekonomisi0/ay-dokum.cjs <kök> k0-ulu-11.sav
MP8_SCEN=FH STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium node tests/browser-mp8.cjs     # MP8_FH500=1 ile 500/16
python3 tools/verify-release.py
```

Kanıt `reports/codex/evidence/ozel-materyal-ekonomisi0/A/`, `B/` ve `C/` (B regresyon 98 paket: yalnız K0'da da olan 4 FAIL, satırlar aynı). Tam Node taraması aday FAIL kümesi K0 ile aynı (19 paket, aynı FAIL satırları).
