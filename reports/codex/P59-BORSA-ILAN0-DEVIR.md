# P59-BORSA-İLAN.0 devir

Sonuç: [P59-BORSA-ILAN0-SONUC.md](P59-BORSA-ILAN0-SONUC.md). Dal `claude/stars-p59-borsa-ilan0`, taslak PR #90 (görev dalı `claude/stars-p59-borsa-ilan0-gorev` = p58 `6c0ffc2f` + görev belgesi, `9b2da075`). **Sürüm yükseltilmedi:** ürün kimliği 96h10p58 / MP.8.9b57, ZIP yok; `RELEASE-MANIFEST.json` yalnız değişen çalışma zamanı dosyalarının SHA'sını taşır (`python3 tools/verify-release.py` → DOĞRULANDI 19 dosya). Save8 v8 / paket 4 / protokol 1.

## Kod

- **R1 kapısı** `diplomacy.js dealInstantGoodsIssue(items)`: siyasi madde (`DEAL_POLITICAL_KINDS` = peace, peaceWith, fedPeace, vassal, warJoin, warOn, landPromise) yoksa normal mal `res` (ene/min/yiy/ala/tuk) ve `tribute` reddedilir; `etk` / `ara` anlık kalır. `dealQuote` / `executeDeal` / MP `dipGate` hepsi bu işlevi çağırır. Yeni anlaşma yolu eklenirse aynı işlevden geçmeli.
- `economy.js marketTrade` → `MARKET_INSTANT_CLOSED` (UI `mktTrade`, MP `market`, AI piyasa turu hepsi buraya iner).
- HEDİYE / MP `gift`: tek yönlü fiziksel kargo (`commerce.js`), ilişki bonusu varışta.
- **İlan defteri** `commerce.js` `board*` (`boardPost/Bid/Counter/Reply/Accept/Reject/Withdraw/Cancel`, `boardView`, `boardSees`, `boardValue`, `boardOnceCap`, `boardAiTick`, `boardAiFeasible`). Durum `G.market.board` (yalnız kullanıldığında; `restore` sıkı doğrular, bozuk kayıt temizlenir). Kabul → `Commerce` sözleşmesi `borsa:<ilan>`; mal yalnız konvoyla.
- AI: `boardAiTick` (Commerce.aiTick içinde, borsa kapalıyken iş yok), `boardAiCfg {bids:3, scan:8, tries:2, margin:1.08, ask:1.15, offer:.85}`, bekleme `aiTalk['borsa:'+r]`. İlan ücreti yalnız uygulanabilir ilanda (`boardAiFeasible`, en yakın üç ortakla rota/kapasite; tek seferlik miktar `routeVolume`'un %90'ına iner). AI ticari teklif terimleri Etki + fiziksel kargo (`ai.js aiSweetEtk`).
- Eski kayıt: `inbox.js DiplomaticInbox.sync` ve MP `dipSweep` bekleyen anlık mal teklifini gerekçeyle `invalid` yapar (stok aktarımı yok).
- UI: `ui.js` borsa paneli (5 sekme, ± / hazır değer sayaçları, kilitli durum), masada `dealCargoEff` (zorunlu kargo yalnız siyasi madde yokken; kalıcı kilit değil). `index.html` CSS.
- MP: `mp-core` `board` komutu (`post/bid/counter/reply/accept/reject/withdraw/cancel`, `rev` ile `stale`), host görünümü `mkt.board` (izleyiciye göre süzülmüş), misafir `guest-stars` sarmalayıcı.

## Test / araç

- `node tests/p59_borsa_ilan_test.js` (16), `node tests/p59_borsa_ilan_mp_test.js` (6), `node tests/p59_legacy_instant_guard_test.js` (3), `STARS_CONTROL_ROOT=<git archive 9b2da075> node tests/p59_borsa_ilan_equivalence_test.js` (6), `node tests/browser-p59-borsa-sp.cjs` (3 çözünürlük × 6; U5 iki hızlı ilan), `MP8_SCEN=BI node tests/browser-mp8.cjs` (7).
- **Eski paket adaptörü** `tests/helpers/p59-legacy-instant.js` (yalnız test; `tests/helpers/runtime.js` paket adına göre yükler): anlık normal mal fikstürüne dayanan 34 eski paket için `dealInstantGoodsIssue`'yu (ve 6 pakette `dealPolitical`'ı) nötrler. `STARS_P59_LEGACY_OFF=1` kapatır; `research/p59-borsa-ilan0/legacy-off.cjs` iki kolu karşılaştırır. Yeni paket bu listeye EKLENMEMELİ; yeni test R1'e göre yazılmalı.
- Koruma: `tests/helpers/p59-borsa-ilan0-reviewed.json` (`node tools/p59-reviewed-gen.cjs 9b2da075 <json> ai.js commerce.js diplomacy.js economy.js inbox.js index.html main.js ui.js`), `perf1_equivalence_test.js` zincirinin başında. Çalışma zamanı dosyası değişince yeniden üret + manifest SHA.
- Kampanya: `research/p59-borsa-ilan0/kampanya.sh <çıkış> <kök> "tohum ay boyut ai"…` (gözlemci `gozlem.js`; `P59_FORCE_BORSA=<ay>` kontrollü kol, `P59_PLACEBO_MONTH=<ay>` plasebo), `ozet.cjs`, `ekonomi.cjs <A> <B> 120,180,240`. Perf: `perf-kayit.cjs` + `research/ticaret-teslim-degeri0/perf-abba.cjs`. Geri dönüş: `geri-donus.cjs <p58 kök> [çıkış.json]`.

## Bilinenler / sonraki adaylar

- **Doğal borsa açılmıyor** (p58'de de): `diplomacy.js agendaDesire` borsaKur için 0,25 taban, `agendaTick` eşiği 0,45. AI borsaKur önerirse ilan sistemi doğal oyunda devreye girer; bu Konsey AI davranış değişikliği olduğundan ayrı faz + kontrol/plasebo kampanyası ister. Sonraki ilk aday.
- **500/16 borsa teslimi 0**: `boardAiFeasible` ilan sahibinin en yakın üç ortağına bakar; teklif veren kendi hattını bulamaz ("yeterli kapasiteli, açık ve izinli liman hattı yok"). Ücret yanar (500/23: 184 Etki). Aday: ilan ücretini yalnız ilk teklif gelince almak ya da uygulanabilirliği ilana teklif verebilecek ortak sayısına bağlamak (R2 / ücret kuralı değişir; ölçülmeli).
- **AI aylık / sabit fiyatlı ilan yok**: aylık dal kodda (fazla + açık, ihraç ≥4), 120 ayda uygulanabilir olmadı.
- **Enerji geliri riski**: doğal kolda net enerji bant dışı 8 vakanın 7'si altta (n=3). Geniş plasebo bandı (5+) + kök neden ölçümü önerilir.
- **p58'e geri dönüş**: açılır, mal korunur, ilan defteri düşer, borsa sözleşmesi p58'de `waiting`'de takılı kalır (ret değil).
- **Eski paket adaptörü** 34 paket: yavaş yavaş R1'e göre yeniden yazılmalı, liste büyütülmemeli.
- **MP eski FAIL'ler**: Z7/Z8/Z11/Z12 p58'de de aynı (bayat beklenti).
- **Test ortamı tuzağı**: MP relay `/mp/play` betik `integrity` özetlerini başlarken hesaplar; MP testi koşarken çalışma zamanı dosyası düzenlenirse misafir yeniden yüklemede "UI is not defined" alır (O6 ilk FAIL kökü bu fazda). Uzun MP kuyruğu sırasında çalışma zamanı dosyasına dokunma.
- MP techlux T1/T3/T4 (`tests/helpers/mp-techlux0-mp.cjs`) R1'e göre Etki ödemesine güncellendi (U/Y ile aynı desen).
