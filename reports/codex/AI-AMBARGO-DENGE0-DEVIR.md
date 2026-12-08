# AI-AMBARGO-DENGE.0 devir

Sonuç: [AI-AMBARGO-DENGE0-SONUC.md](AI-AMBARGO-DENGE0-SONUC.md). Görev: [`AI-AMBARGO-DENGE0.md`](../../AI-AMBARGO-DENGE0.md).

- **Dal:** `claude/stars-ai-ambargo-denge0`. Taslak PR görev dalını hedefler (`claude/stars-ai-ambargo-denge0-gorev` @ `f5420435`).
- **Ürün tabanı (K0):** PR #103 `a654a61057805121229cbf5eb9f51a8cfbea0a17`. PR #98 (`claude/stars-ai-ambargo-olcum0`) yalnız araştırma kanıtı; ölçüm araçları `research/ai-ambargo-denge0/`'a kopyalandı.
- **Kimlik aynı:** 96h10p58 / MP.8.9b57, Save8 v8, MP paket 4, protokol 1. ZIP / etiket / sürüm yok; `RELEASE-MANIFEST.json` yalnız `diplomacy.js`, `commerce.js`, `ui.js` SHA'sı.
- **MP kodu değişmedi** (mp-core, guest-stars, mirror, relay). Ambargo kararı yalnız host motorunun aylık `embargoTick`'inde.

## Ne değişti (özet)

| Yer | İşlev | Davranış |
| --- | --- | --- |
| `diplomacy.js` (`embargoTick` öncesi blok) | `embargoDecision` | İlk AI ambargosu: zaten kapalı (savaş / parya / kaçakçılık / Arındırıcı doktrini) → yok; kriz bekleme → yok; ağır anı / güven çöküşü (eşik −25) / Militarist tehdit / Konsey hedefli yaptırım → var; orta güvensizlikte hedeften ithalat (ve Tüccar'da pakt / sözleşme) caydırır. |
| aynı | `embargoRetaliationDecision` | Hedefin kendi kararı; kaldırma eşiğinin üstündeyse yok, eşik altı / ağır anı / Militarist / kesilen ticaret → var, Tüccar ve diğerleri ara bantta yok. İnsan hedef adına karar yok. |
| aynı | `embargoCrisisLiftMark` / `embargoCrisisHold` | `crisisDiplomacyTick` kaldırması `e.aiTalk['embargo:'+id] = {until, reason:'crisis-lift', tr, mem}` yazar; 180 gün / kriz boyunca (≤720 gün) aynı nedenle yeniden ambargo yok; yeni ağır anı ya da ≥20 güven düşüşü istisna. |
| aynı | `embargoTick` | Karar + tanı notu (`AIDiagnostics` `embargo-on/skip/retaliate/no-retaliation`), haber metni kategori (gizli güven sayısı yok). Kaldırma eşiği `EMBARGO_LIFT_GAP=18` (K0 ile aynı). |
| `commerce.js` | `aiOpportunityTick` | Bütün açık sözleşmesi `blocked`, iki yönü ambargosuz ve tek engeli "Genel ticaret anlaşması yok" olan çiftte normal pakt müzakeresi (AI: `aiNegotiate`; insan: yalnız teklif kartı). |
| `ui.js` | `UI.embargoTradeStatus` | İLİŞKİ sayfasında "🧾 Ticaret kapalı · neden … · ambargo kalksa bile …" etiketi; sayı yok, salt okunur. |

## Dikkat

- **Yeni karar yolu** bir AI ambargosu yazıyorsa `embargoDecision`'dan geçmeli; insan devlet adına `setEmbargo` çağrılmaz (insanın elle ambargosu `UI` / MP `embargo` komutu yolunda, değişmedi).
- Bekleme kaydı `aiTalk` anahtarı `'embargo:'+id`. `aiTalk` misafir aynasında `STRIP_ME` (gitmez). Başka bir `aiTalk` anahtarı bu önekle başlamamalı.
- `embargoCrisisHold` süresi geçen kaydı siler (tek dünya yazımı; ay başı `embargoTick` içinde). Bu yüzden karar yardımcılarını gözlemci / önizleme kodundan çağırırken `aiTalk`'ı kopyalayın ya da `G.day`'i değiştirmeyin.
- `embargoTradeTies` yalnız `G.commerce.contracts` okur (≤256). Rota / `freightPlan` / `tradeLinks` çağırmayın: ay başında eşik altındaki her yön için çağrılır.
- K0 `embargoThreshold`'daki `'İzolasyonist'` dalı ölü koddur (mizaç adı `'Fanatik Arındırıcılar'`); dokunulmadı (eşik sayıları ve RNG aynı kalsın diye). Arındırıcı çiftleri `diploBlocked` ile `zaten-kapali:doktrin`.
- Kaçakçılık `tradeBlocked`'ı deler, `Commerce.portRight` kaçakçılığı yok sayar (C5); pakt toparlanması kaçakçılık istisnasını "temiz" saymaz.
- Testlerde koruma: B3 kaydet → yükle karşılaştırması kanonik (anahtarlar sıralı, `_trAt` önbelleği hariç) — fikstürün ilk yüklemesi haber anahtar sırasını ve `_trAt`'ı değiştirir (K0'da da; bu fazdan bağımsız).

## Açık / sonraki

- Borsa `boardOnceCap` misafir yanlış rota önizlemesi (kapsam dışı, dokunulmadı).
- Eski SP FAIL'leri `browser-ticaret-tamamlama0-sp` U1/U5 ve `browser-ticaret-son-eksikler0-sp` V6/V8 (K0'da da; sonuç §9).
- Genel Save8 P62 eşdeğerliği (kayıt → yükle SHA farkı) bu fazda değişmedi.
- Nadir kaynak çıkarımı, eski ticaret testleri.
- Fiziksel Android, gerçek internet / LAN, Render: NOT RUN.

## Komutlar

```sh
export STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium
node tests/ai_ambargo_denge0_test.js                                   # A1–A4, B1–B4, C2, C5, H1
STARS_ROOT=<K0> node tests/ai_ambargo_denge0_test.js                   # negatif kontrol (beklenen FAIL)
STARS_CONTROL_ROOT=<K0> [STARS_AMB_SAVES=<K0 kayıtları>] node tests/ai_ambargo_denge0_equivalence_test.js
node tests/browser-ai-ambargo-denge0-sp.cjs                            # E1–E4, 3 yatay görünüm
MP8_SCEN=AM node tests/browser-mp8.cjs                                 # host + B + C, 100/9
MP8_SCEN=AM MP8_AM500=1 node tests/browser-mp8.cjs                     # 500/16
K0=<K0> bash research/ai-ambargo-denge0/regresyon.sh <dizin> [AM AM500 AMK0 LH LH500 DA DB N R J BS BI BZ TI CB BP I PWA SPAMB SPLHS SPBSP SPBIS SPTT SPTSE SPTM5 SPP59]
SAVE_AT=60,120,180,240 SAVE_DIR=<dizin> bash research/ai-ambargo-denge0/kampanya.sh <çıkış> "<kol> <kök> <boyut> <ai> <tohum> <ay> obs|bare [etiket]" ...
node research/ai-ambargo-denge0/analiz.cjs <kampanya> <analiz.json>
node research/ai-ambargo-denge0/kpi.cjs <kampanya> <analiz.json> <kpi.json> > tablo.md
node research/ai-ambargo-denge0/esdeger.cjs <kampanya> <eşdeğerlik dizini> <çıkış.json>
node research/ai-ambargo-denge0/ikili.cjs <kök> <çıkış.json> [ulu] [9] [11,23,42,123,404]
N=24 node research/ai-ambargo-denge0/perf-abba.cjs <kökA> <kökB> <kayıt...>
```

K0 kökü `git archive a654a610` sabit kopya olmalı (bağ değil).
