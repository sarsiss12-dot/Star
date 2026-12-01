# STRATEJİK-TALEP.1 devir

Sonuç: [STRATEJIK-TALEP1-SONUC.md](STRATEJIK-TALEP1-SONUC.md). Dal `claude/stars-stratejik-talep1` (taban görev dalı `claude/stars-stratejik-talep1-gorev` @ `0e0a854` = PR #87 pilot `4631475` + görev belgesi). Sürüm 96h10p57 / MP.8.9b56 aynı; ZIP yok. Save8 v8, MP paket 4, protokol 1.

## Kod (yalnız üç çalışma zamanı dosyası)

- `ai.js`
  - `aiStrategicResearch` sonu → `aiStrategicPrerequisite` (savaş / savunma odağında yok) → `aiWithPreservedPowerCache(aiStrategicPrerequisitePure)`: `researchRoute` + eksik maliyet ≤ `STRATEGIC_PLAN_MONTHS`(36) × aylık araştırma geliri + bu daldaki hazır halka, EN SON `aiStrategicUse` (kendi çalışan tesis / tam stok / meşru tedarikçi).
  - `aiStrategicRefocus(e,branch)`: `economy.js syncResearchPlan`'da (yalnız AI, dal `top` hariç) gerekçeli halka klasik araştırmanın yerine geçer; `setResearchCurrent` bankalar.
  - `aiStrategicSuppliers`: geçerli `aiTalk['strategic-ilan:<satıcı>:<mal>']` ilanı tedarikçi sayar; satıcı durumu ve `pairGate` her çağrıda yeniden.
  - `aiStrategicEconomyReady`: mineral koşulu `res.min + 6·max(0,inc.min) ≥ 320` (P3).
- `commerce.js`
  - `aiStrategicAnnounce` → `aiWithPreservedPowerCache(aiStrategicAnnounce0)`; `aiOpportunityTick`'te `aiPermitRenew` sonrası. Kayıt yalnız en az bir alıcıya yazılınca (`strategic-ilan-out:<mal>` 90 gün). Alıcı: AI, temaslı, `pairGate` açık, limanlı, satıcı limanını `identifiedPort` ile tanıyor.
  - `freightPlan(n,{proposal,near})`: `near>0` her yanda en yakın `near` liman; verilmezse tüm çiftler aynen. `strategicNear:2`; `aiStrategicTrade` önizlemesi ve rota bütçesi tahmini bununla.
- `economy.js`: tek satır (`aiStrategicRefocus`).

Dünyaya / Save8'e yazan yeni şey yalnız `aiTalk` anahtarları (serbest kayıt, misafir aynası `STRIP_ME` ile ayıklar). Yeni bilgi yolu eklerken `aiView` çağrısını `aiWithPreservedPowerCache` içinde tut: aksi hâlde Save8'e giren `_powC/_press` farklı anda yazılır (eşdeğerlik testi bunu 24. ayda yakaladı).

## Test ve araçlar

- `node tests/stratejik_talep1_test.js` (14). Negatif kontrol `STARS_ROOT=<kök>`.
- `STARS_CONTROL_ROOT=<git archive 0e0a854> node tests/stratejik_talep1_equivalence_test.js` (6; yoksa NOT RUN). Tetikler: önkoşul, refocus, ilan, mineral ufku, yakın liman.
- `tests/helpers/stratejik-talep1-reviewed.json`: `perf1_equivalence_test.js` zincirinin başında economy.js tam metin hunk'ı (pilot baytlarına döner).
- Kampanya: `research/stratejik-talep1/kampanya.sh <çıkış> <kök> "tohum ay boyut ai"…` (pilot `gozlem.js` + `huni.js`), özet `kampanya-ozet.cjs`, kalite `kalite.cjs <ay> <aday> <kontrol> <plasebo…>`. Kontrol noktası Save8: `STARS_CHECKPOINTS=<dizin>`. Plasebo: gözlemciye `G.day>=gün` ilk ay sonunda tek `rnd()` (kanıttaki `obs-pl-*` deseni).
- Satın alma hunisi: `node research/stratejik-talep1/satin-alma-huni.cjs <kök> <kayıt.save>…` (`STT_SKIP_ECON=1` ekonomi kapısını raporlayıp sürer, `STT_NEAR=n` varsayımsal yakın çift). Save8 değişmez denetimli.
- Perf: `N=16 node research/ticaret-teslim-degeri0/perf-abba.cjs <P0> . <kayıt…>`; stres `TICKS=800 node research/stratejik-talep1/konvoy-stres.cjs <kök> 0 24`.
- Kampanyalar hızlı: 500/16 × 240 ay ~12–15 dk, 4 çekirdekte 4 paralel. Perf ölçümüyle aynı anda başka iş koşma (ilk tur bu yüzden geçersiz sayıldı).

## Bilinenler / sonraki adaylar

- Doğal stratejik ticaret 200. aydan sonra; 120 aylık dünyalarda üretici yok (yataklı gezegen kolonileşmesi, kapsam dışı).
- Kalan alım retleri: alıcıda Galaktik Lojistik (`t_lojistik`, top dalı, 5.930) yok ya da hat ikmal / 150 gün dışında. Lojistik araştırma planı bu fazda yok (dal `top` stratejik seçimden hariç).
- Alıcı filo kapasitesi doluyken Nulllit stokta kalır (500/23 AI 1: 99 / 108,1). Alım öncesi kapasite denetimi eklenmedi; malzeme kapasite açılınca kullanılabilir.
- T6: tam 150 günlük rota kayan nokta ile `eta>150`'de reddedilir; değiştirilmedi.
- 100/11'de adaylar ve plasebolar 186–190. ayda oyuncu devleti çöküşüyle biter (P0 240); kampanyada pasif oyuncu kaotik.
- 500/404'te gemi −%5,6 / +1 savaş çifti (tek tohum, ay 180'de ters yön) izlenmeli.
- faz95d_identity 3 FAIL: Node v22 ortam farkı (P0'da da).
