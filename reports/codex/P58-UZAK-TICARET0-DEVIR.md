# P58-UZAK-TİCARET.0 devir

Sonuç: [P58-UZAK-TICARET0-SONUC.md](P58-UZAK-TICARET0-SONUC.md). Dal `claude/stars-p58-uzak-ticaret0` (görev dalı `c2657265` = PR #88 `f00c784` + görev belgesi). Sürüm **96h10p58 / MP.8.9b57** yayın adayı; ZIP `releases/stars-faz96h10p58.zip`, kayıt `RELEASE-P58-UZAK-TICARET0.json`. Save8 v8, MP paket 4, protokol 1. Kullanıcı kabulü, main merge ve Render dağıtımı yok.

## Kod

- p58 = p57 + PR #87 stratejik kaynak pilotu + PR #88 STRATEJİK-TALEP.1 + tek yeni ürün değişikliği:
  `economic-ledger.js EconomyLedger.legacyStrategic` (stratejik dünyada defter vektöründe `nul` ve `aet` HİÇ yoksa 0; yalnız biri eksik ya da bozuksa ret aynen). Neden: p57'ye düşürülüp orada kaydedilen erken stratejik dünya p58'de "Bozuk ekonomi dönemi" ile açılmıyordu.
- Sürüm: `main.js BUILD_ID`, `sw.js CACHE`, `RELEASE-MANIFEST`, `mp-core` paket uyumu (p58 ← p41–p57), `view.js` / `relay.js` `MP.8.9b57`.
- KAPI B ürün kodu DEĞİŞMEDİ; yalnız test ve araç.

## Test / araç

- `node tests/p58_kabul_test.js` (3; `STARS_ROOT=<PR #88>` G1 FAIL), `node tests/p58_uzak_test.js` (3; ~3 dk, 500 sistem; `STARS_ROOT=<PR #87>` U1 FAIL).
- `tests/helpers/p58-uzak-ticaret0-reviewed.json`: `perf1_equivalence_test.js` koruma zincirinin en başında (`stripP58` → `stripTalep1` → pilot).
- `research/p58-uzak-ticaret0/`: `uzak-firsat.cjs` (üretici × alıcı, sıçrama, §6 sınıfları; salt okunur), `rota-gevset.cjs` (kopya dünyada lojistik / bilinen / geçiş / ikmal gevşetme), `varsayimsal-lojistik.cjs`, `p57-geri-donus.cjs <aday kök> <p57 kök> <kayıt>`.
- Kampanyalar: `research/stratejik-talep1/kampanya.sh` deseni; plasebo `obs-pl-<gün>.js` (gözlemciye `G.day>=gün` ilk ayda tek `rnd()`); kalite `research/stratejik-talep1/kalite.cjs`.

## Bilinenler / sonraki adaylar

- **KAPI B:** doğal 10+ sıçramalık yasal hat yok. Bağlayıcı engel ikmal ağı (her ≤3 sıçramada izinli liman / Ticaret İstasyonu) ve süre: ikmal her yerde olsa bile 10+ sıçrama 214–991 gün (~21 gün/sıçrama) > 150 gün AI sınırı. Uzak ticaret için birlikte L2 (AI'nın izinli ikmal zinciri yatırımı, gerçek inşaat gemisi ve kaynakla) + L4 (uzun ETA'nın ekonomik değerlemesi) gerekir; L1 / L3 tek başına fayda vermez.
- **B-K4:** AI alıcı malzemeyi hemen kullanamayacakken de (enerji geliri < Hiperkalkan bakımı 83,5; filo kapasitesi dolu) Nulllit satın alır. Aday: `aiStrategicTrade` için `aiStrategicBuild` kullanım önkoşulları (stok hariç). Davranış değişikliği olduğundan kampanya + plasebo ile ölçülmeli.
- T6 kayan nokta: tam 150 günlük rota `eta>150` ile ret (değiştirilmedi).
- Doğal ticaret ~200. aydan sonra; 500/11 ve 500/123'te 240 ayda sözleşme yok (üreticiler kendi kullanımında).
- 500/404 askerî sapma ek tohumlarda sistematik değil; bantlar 3–5 örnekle dar.
- p57 istemcisi stok / tesis içeren p58 kaydını genel hata metniyle reddeder (ör. "Cannot read properties of undefined (reading 'rol')"); dünya korunur, eski istemci değiştirilemez.
- NOT RUN: fiziksel Android, LAN, uzak internet, Render; karışık p57–p58 istemcili MP oturumu; 300 ay.
