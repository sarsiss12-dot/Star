# AI-AMBARGO-DENGE.0 — sonuç

Görev: [`AI-AMBARGO-DENGE0.md`](../../AI-AMBARGO-DENGE0.md). Yürüten: Claude Code. Devir: [AI-AMBARGO-DENGE0-DEVIR.md](AI-AMBARGO-DENGE0-DEVIR.md). Kanıt: `reports/codex/evidence/ai-ambargo-denge0/`. Araçlar: `research/ai-ambargo-denge0/`.

## 0. Özet

| Etiket | Karar | Kısa gerekçe (gerçek sayılar §4–§10) |
| --- | --- | --- |
| **A — ilk ambargo** | **TAMAM** | Kriz dışı ilk AI ambargosu uygun çift-ay başına binde 100/9 **5,43 → 3,40**, 500/16 **5,62 → 2,25**. Savaş / parya / kaçakçılık / Arındırıcı doktrini altındaki gereksiz ambargo 0 (K0 500/16'da 746 ilk kararın 323'ü bu çiftlerdeydi). Ağır ihanet ve saldırganlık hâlâ ambargo üretir (aday 500/16'da 91 `agir`, 11 `tehdit`, 7 `cokus`). Mizaçlar tek tip değil (A1 tablosu). Yeni `rnd()` yok. Node A1–A4 4/0 (K0'da 1/3). |
| **B — misilleme** | **TAMAM** | Misilleme artık hedefin kendi kararı. Misillemeye açık olaylarda oran 100/9'da **%100 → %60**, 500/16'da **%100 → %67**. Kendi kaldırma eşiğinin üstündeki hedefin misillemesi 100/9'da **11 → 0**, 500/16'da **110 → 0**. Kendi kuralıyla ≤30 günde kalkan misilleme **114 → 3**; bunların 0 günlükleri 36 → 0. Çok düşük güvende ve ağır geçmişte misilleme var. Node B1 PASS; iki id sırası ayrı denetlendi. |
| **C — kriz döngüsü** | **TAMAM** | 500/16 kriz kaldırmasından sonra ≤30 gün içinde aynı yönde yeniden ambargo **505 / 602 → 1 / 134**. Kalan tek olay, karşı tarafın yeni `sahteBayrak` ambargosuna misillemedir. ≤180 gün: 529 → 23; bunların 21'i yeni ağır olay, 2'si ≥20 puanlık yeni güven düşüşü istisnası. `kriz-bekleme` 469 karar engelledi. Bekleme Save8'de taşınan `e.aiTalk` içinde. Kaydet → yükle = kesintisiz koşu (B3). Kriz bitince 180. günde yeniden değerlendirme var (B2). |
| **D — ticaretin toparlanması** | **TAMAM** (mekanik) | İzin, pakt ve teslim ayrı ölçüldü. İki yön temizlenince pakt dönme oranı 100/9'da **2/8 → 6/8**, 500/16'da **%36 → %64** (111/306 → 74/116; tohum 404 hariç). Pakt dönüşü yalnız normal `aiNegotiate` / insan teklif kartıyla. İnsan adına kabul 0 (C2). Kaçakçılık liman hakkı açmaz (C5). Enerji kıtlığı iki kolda da yok, silahlı gemi benzer, savaş çift-ayı daha düşük (§7). Doğal teslim toplamı −%3 / −%5; plasebo bandı ölçülmediği için nedensel iddia yok. |
| **E — MP / gizlilik** | **TAMAM** | Yeni `MP8_SCEN=AM` 100/9'da **7/0**, 500/16'da **7/0**. K0 negatif kontrolü 4/3; beklenen FAIL'ler: etiket yok, tek yön kaldırma ticareti açmıyor, 30. günde yeniden ambargo. AI bekleme kaydı ve anılar misafir aynasına gitmez (AM2). Kötü niyetli ham embargo komutları host'ta etkisiz (AM3). İnsan adına karar 0. MP istemcisi, protokol ve ayna değişmedi. SP etiket 12/0 (K0 6/6). Chromium regresyonlarında yeni FAIL 0 (§9). |
| **F — Save8 / RNG** | **TAMAM** | Tetiklenmeyen aylarda K0 ile her ay Save8 + RNG birebir. Bu, 3 tohumda 36 ayın 77'sinde denetlendi; ilk tetik ayına kadar tümü eşit. 30 K0 kampanya kaydı (60–240. ay) adayda açılıp bayt bayt aynı yeniden yazılıyor (35/0). Gözlemci ↔ çıplak 8/8 ve tekrar 2/2 koşu ay ay eşit. Yeni Save8 alanı / şema yok. |
| **G — AI doğal denge** | **KISMEN** | Savaş çift-ayı 100/9'da 214 → 115, 500/16'da 944 → 640 (tohum 404 hariç); silahlı gemi 23,0 → 25,2 ve 81,5 → 84,0; koloni ve yaşayan AI aynı bantta. **Plasebo bandı ölçülmedi.** 10 doğal koşunun 1'i (500/16 tohum 404, aday) 186. ayda kesildi: pasif insan devletin tek kolonisini Hiçlik Sürüsü yuttu. Bu koşuda ambargo olayı yok; dünya 16. ayda ayrışıyor (§7.3). |
| **H — performans** | **TAMAM** | ABBA ay süresi p95 farkı 5 kayıtta −%21,4 … +%1,2 (A/A −%9,3 … +%3,5). `embargoTick` ayda ≤1,1 ms ortalama. Tetiklenmeyen kayıtlarda iki kolun Save8'i aynı. Chromium kare ölçümü NOT RUN (etiket yalnız İLİŞKİ sayfasında; kare döngüsüne kanca yok). |
| **I — saha** | **NOT RUN** | Fiziksel Android, gerçek internet / LAN, Render çalıştırılmadı. |

- Değişen çalışma zamanı dosyaları: `diplomacy.js`, `commerce.js`, `ui.js`. MP istemcisi, mp-core, ayna ve relay **değişmedi**. `RELEASE-MANIFEST.json` yalnız bu üç SHA'yı içerir; `python3 tools/verify-release.py` → "DOĞRULANDI: 19 dosya; oyun build 96h10p58".
- Kimlik aynı: **96h10p58 / MP.8.9b57**, Save8 **v8**, MP paket **4**, protokol **1**. ZIP, etiket, sürüm yok. main, Render, canlı relay ve ücretli işlemlere dokunulmadı.

## 1. Taban, ortam, kimlik

- **Ürün tabanı (K0):** PR #103 `a654a61057805121229cbf5eb9f51a8cfbea0a17` (`claude/stars-liman-harita-secim0`). K0 kökü `git archive a654a610` sabit kopya (bağ değil).
- **Görev dalı:** `claude/stars-ai-ambargo-denge0-gorev` @ `f5420435` (yalnız görev belgesi).
- **Çalışma dalı:** `claude/stars-ai-ambargo-denge0`. Başlangıç `f5420435`, ilk ürün commit'i `914dda3c`. Taslak PR görev dalını hedefler.
- **Aday kökü:** kampanya ve eşdeğerlik koşuları `git archive 914dda3c` sabit kopyasında. Sonraki commit'ler çalışma zamanını değiştirmedi; yalnız test, araç, kanıt ve manifest.
- PR #98 (`claude/stars-ai-ambargo-olcum0` @ `f3a3871e`) yalnız araştırma kanıtı. `gozlem.js`, `kampanya.cjs/.sh`, `analiz.cjs`, `ozet.cjs`, `ikili.cjs` ve `esdeger.cjs` `research/ai-ambargo-denge0/` altına kopyalandı.
- **Ortam:** Node v22.23.5, Chrome for Testing (`/opt/pw-browsers/chromium`), Linux, 4 çekirdek. Chromium koşuları sırayla.

## 2. K0 yeniden ölçümü (PR #103 üzerinde, değişiklikten önce)

PR #98'in K1 kolu (PR #97 kodu) ambargo kurallarında PR #103 ile aynıydı. Aynı tohum ve araçla K0 (PR #103) kriz dışı sayıları PR #98 K1 ile **birebir** çıktı: 100/9'da 36 karar / 6.628 çift-ay, 500/16'da 150 / 26.709. Kriz ve sonrası (500/16):

| Bulgu (PR #98) | K0 PR #103 yeniden ölçüm (5 tohum) |
| --- | --- |
| Kriz dışı ‰4,7–6,3 | 100/9 **‰5,43**, 500/16 **‰5,62** |
| Kriz sonrası ‰18–25 | 500/16 kriz ayı ve sonrası **‰26,19** (596 / 22.758) |
| Şişmenin %70–76'sı kriz kaldırması → tam 30 gün sonra yeniden | 602 kriz kaldırmasının **505'i (%84)** ≤30 günde aynı yönde yeniden yazılıyor |
| %100 misilleme | K0 kodu misillemeye açık her ilk kararda koşulsuz `setEmbargo(o,e,'misilleme')` yazar (karar dalı yok) |
| Misillemecilerin %51–81'i kendi eşiği üstünde | 500/16'da 191 / 284 (%67); kaldırma eşiği üstünde 110 (%39). 100/9'da 22 / 31 ve 11 / 31 |
| Misilleme medyan ömrü 30 gün, kimi 0 gün | Kendi kuralıyla ≤30 günde kalkan 114 misilleme, bunların 36'sı 0 gün (§5) |
| Pakt kendiliğinden dönmez; `trade-existing` müzakereyi atlar | `aiOpportunityTick`: bütün açık sözleşmeler `blocked` olsa da `trade-existing` (`commerce.js` K0 satır ~990) |

Kod yolları (aday satır numaraları):

| Konum | İşlev |
| --- | --- |
| `diplomacy.js:6154` | `embargoThreshold` |
| `diplomacy.js:6166` | `protectedDiplomaticPair` |
| `diplomacy.js:6194` | `embargoOn` |
| `diplomacy.js:6208` | `tradeBlocked` |
| `diplomacy.js:6216` | `setEmbargo` |
| `diplomacy.js:6292–6380` | yeni karar bloğu |
| `diplomacy.js:6382` | `embargoTick` |
| `diplomacy.js:7191` | `crisisDiplomacyTick` |
| `commerce.js:~990–1005` | `aiOpportunityTick` engelli sözleşme dalı |
| `ui.js:3752, 3766` | etiket |

K0 `embargoThreshold`'daki `'İzolasyonist'` (−30) dalı ölü koddur: o mizacın `n` alanı `'Fanatik Arındırıcılar'`. Bu mizaç zaten `diploBlocked` ile diplomasiye kapalıdır, ama K0'da 500/16 ilk kararlarının 261 / 746'sını o başlatıyordu.

K0 negatif kontrolleri:
- Node `ai_ambargo_denge0_test.js` K0'da **3/8**.
- SP Chromium E1/E2 K0'da 6/6 (etiket yok; beklenen FAIL).
- İkili deney N5 (savaş) ve N6 (kaçakçılık): K0'da gereksiz ambargo + pakt kırma + ilişki −12 var (§7.2).

## 3. Değişiklikler

(Tasarım ve sabitlerin gerekçesi.)

Çalışma zamanında değişen üç dosya: `diplomacy.js` (karar bloğu + `embargoTick` + `crisisDiplomacyTick` tek satır), `commerce.js` (`Commerce.aiOpportunityTick` engelli sözleşme dalı), `ui.js` (İLİŞKİ sayfası etiketi). MP istemcisi / relay / mp-core **değişmedi**. `RELEASE-MANIFEST.json` yalnız bu üç dosyanın SHA'sı.

### 3.1 İlk AI ambargosu — `embargoDecision(e,o,t,esik)` (diplomacy.js, `embargoTick` öncesi blok)

`embargoTick` eskisi gibi her ay yalnız `t ≤ embargoThreshold(e)` olan temaslı, bağsız (`protectedDiplomaticPair` + ortak federasyon), ambargosuz AI→devlet yönlerini görür. K0'da bu koşul doğrudan `setEmbargo` idi. Aday aynı noktada salt okunur bir karar verir; RNG çekmez, dünyaya yazmaz (yalnız süresi geçmiş kriz bekleme kaydını siler):

1. **Ticaret zaten kapalı** (`embargoAlreadyClosed`): savaş, Konsey paryası (iki taraftan biri), Ambargo Kaçakçılığı hattı, `diploBlocked` (Fanatik Arındırıcı doktrini) → ambargo yok (`zaten-kapali:*`). K0'da bu yönler pakt kırıp `yaptirim` anısı + ilişki −12 üretiyordu (K0 500/16: 746 ilk kararın 33'ü savaşta, 185'i paryada, 105'i kaçakçılıkta; 261'i Fanatik Arındırıcı başlatıcı).
2. **Kriz kaldırması sonrası bekleme** (`embargoCrisisHold`, §3.3) → `kriz-bekleme:*`.
3. **Ağır olay** (`embargoSevereMemory`): hafızada güncel değeri ≤ −25 olan `ihanet, sahteBayrak, paktBozdu, savasIlan, sistemAldi, komplo, konseyIhlal, sabotaj` (Militarist için ayrıca `sinirGergin, casusYakalan`) → ambargo (kategori `agir` / `tehdit`). Ekonomik bağ bunu caydırmaz: ağır ihanete ambargo her mizaçta mümkün.
4. **Güven çöküşü**: `t ≤ eşik − 25` → ambargo (`cokus`). 25, K0 100/9 ilk kararlarında eşik altı mesafenin p10–p50 aralığı (−35,8 … −17,1; medyan −17,1) arasında: orta güvensizliği (medyan) ekonomik değerlendirmeye bırakır, uç kuyruğu (K0 100/9'da 36 kararın 12'si) koşulsuz bırakır.
5. **Militarist tehdit**: müttefikine savaş açmış devlete karşı → ambargo (`tehdit`).
6. **Konsey hedefli yaptırımı** (`G.council.targeted.ticAmbargo` / `yaptirim` = hedef) → ambargo (`konsey`).
7. **Orta güvensizlik**: yürürlükteki gerçek ticaret bağı (`embargoTradeTies`: pakt, engellenmemiş düzenli sözleşme, hedeften gelen ithalat ayağı, enerji ayağı) caydırır: hedeften ithalat varsa ambargo yok (`ticaret-bagi:ithalat[+enerji]`); Tüccar pakt ya da sözleşme varken de beklemeyi seçer (`ticaret-bagi:tuccar`). Bağ yoksa → ambargo (`guven`).

Mizaç ayrımı tek sayıya indirgenmedi: eşik (`embargoThreshold`: temel −40, Tüccar −60, Militarist −35; K0 ile aynı) + Militarist'in tehdit anıları ve müttefik dalı + Tüccar'ın bağ beklemesi. K0 `embargoThreshold`'daki `'İzolasyonist'` adı hiçbir mizacın `n` alanı değildir (`PERSONAS.izolasyonist.n = 'Fanatik Arındırıcılar'`), yani −30 dalı K0'da da ölü koddur; o mizaç zaten `diploBlocked` ile kapalı olduğundan 1. adımda elenir. Eşik sayısı değiştirilmedi.

Her karar `AIDiagnostics` (geçici, Save8 dışı) `embargo-on` / `embargo-skip` notuyla nedeni ve ticaret bağı kategorisini taşır. Haber metni artık gizli güven sayısı değil kategori yazar (`EMBARGO_WHY`: "ağır ihanet / saldırganlık", "güven çöktü", "askerî tehdit", "Konsey yaptırımına uyum", "güvensizlik"). K0 haberi "güven N" sayısını sızdırıyordu.

Ticaret bağı okuma maliyeti: `G.commerce.contracts` (≤256) tek geçiş, yalnız eşik altındaki çiftlerde; rota / liman / `freightPlan` / `tradeLinks` araması yok.

### 3.2 Misilleme — `embargoRetaliationDecision(o,e,before)`

K0: başlatıcının ambargosu yazılınca AI hedef koşulsuz `setEmbargo(o,e,'misilleme')`. Aday: hedef **kendi** güveni, eşiği, mizacı, hafızası ve ambargo öncesi bağ durumuyla karar verir; insan hedef adına hiçbir karar yok.

- Uygun değil: hedef AI değil / ölü / zaten ambargolu / müttefik / korumalı çift.
- `t > eşik + 18` (hedefin kendi kaldırma eşiği) → misilleme yok (`guven-yuksek`). Bu, K0'nun "0 gün ya da 30 gün sonra kendi kaldırma kuralıyla kalkan ama kalıcı −12 + `yaptirim` bırakan" misillemesini kökten keser: yazılsa aynı/sonraki `embargoTick` kaldıracaktı.
- `t ≤ eşik` → misilleme (`güven çöktü`); ağır anı → misilleme (`ağır geçmiş`).
- Ara bant (eşik < t ≤ eşik+18): Tüccar ticareti bekler (yok), Militarist karşı baskı (var), ambargo öncesi pakt / sözleşme kesildiyse ticari zarar (var), aksi hâlde diplomatik tepki (yok; başlatıcının `setEmbargo`'su hedefte zaten `yaptirim` anısı ve ilişki −12 bırakır).

Karar başlatıcının `setEmbargo`'sundan **sonra** verilir (hedefin hafızasında yeni `yaptirim` anısı vardır), bağ durumu ise **önce** okunur (`before`) — yoksa kesilen pakt "bağ yok" görünürdü. Mekanik `setEmbargo` her yön için en çok bir kez.

### 3.3 Kriz kaldırması döngüsü — `embargoCrisisLiftMark` / `embargoCrisisHold`

`crisisDiplomacyTick` RNG çekimi ve sırası aynen kalır; yalnız başarılı kaldırmadan sonra `embargoCrisisLiftMark(e,o)` → `e.aiTalk['embargo:'+o.id] = {until: gün+180, reason:'crisis-lift', tr: o anki güven, mem: G.memAge}`.

- `e.aiTalk` Save8 v8 devlet nesnesinde zaten taşınan AI bekleme sözlüğüdür (`aiTalk['borsa:'+r]`, `aiTalk` transit beklemeleri aynı yapıyı kullanır); yeni alan / şema yok. Misafir aynası `aiTalk`'ı `STRIP_ME` ile hiç göndermez.
- Bekleme: 180 gün dolmadan **ya da** kriz sürerken (en çok 720 gün) aynı nedenle yeniden ambargo yok.
- İstisnalar (sonsuz dokunulmazlık yok): kaldırmadan sonra yazılmış ağır anı (`m.t > mem`), kaldırma anına göre güvende ≥20 puan yeni düşüş. Kriz bitip 180 gün dolunca kayıt silinir; karar normal kurallara döner.
- 180: K0 500/16'da kriz kaldırmalarının %84'ü (505 / 602) ≤30 günde aynı yönde yeniden yazılıyordu. Güven kriz boyunca eşik altında kaldığından 30–90 günlük bir bekleme yalnız döngüyü uzatırdı. 180 gün, B2 kontrollü senaryosunda kriz 60. günde biterse 180. günde yeniden değerlendirmeye izin verir ([0,0,0,3,3]); kriz sürerken döngüyü keser. 720 gün sınırı kriz uzasa da kalıcı muafiyeti engeller.

### 3.4 Ticaretin toparlanması — `Commerce.aiOpportunityTick`

İzin, pakt ve teslim ayrı kalır:

- `portTransit` kaydı `setEmbargo`/`breakPact` ile silinmez (K0 ile aynı); iki yön temizlenince `Commerce.portRight` süresi geçmemiş izni yine kullanır. Süre uzatma yok, `PORT_TRANSIT_DAYS/RENEW/PERMANENT` aynı. Kaçakçılık `tradeBlocked`'ı delse de `portRight` kaçakçılığı yok sayar (C5).
- Pakt kendiliğinden dönmez. K0'da AI çiftinde açık (kapanmamış) sözleşme varsa `aiOpportunityTick` `trade-existing` notuyla atlıyordu; ambargo paktı kırınca sözleşme `blocked` kalıyor ve pakt müzakeresine hiç ulaşılmıyordu. Aday: çiftin **bütün** açık sözleşmeleri `blocked`, iki yönün ambargo bayrağı temiz (kaçakçılık istisnası sayılmaz), `pairGate` gerekçesi yalnız "Genel ticaret anlaşması yok" ve bekleme yoksa → normal `canPact` → `aiProposeTerms(a,b,'pact')`:
  - AI ortak: `aiNegotiate` (normal `dealQuote → executeDeal`, Etki / rıza kuralları) → `trade-existing-pact-agreed` / `-rejected` beklemesi (`cool`).
  - İnsan ortak: yalnız `aiHumanOffer` teklif kartı + 180 gün `trade-existing-pact-player-pending`; insan adına kabul yok.
- Pakt kurulunca sözleşme mevcut Commerce kurallarıyla (10 günlük yeniden deneme, stok, gemi, rota) yeniden `active` olur; anında teslim iddiası yok.

### 3.5 Arayüz — `UI.embargoTradeStatus(e,o)` (ui.js, İLİŞKİ sayfası antlaşma etiketleri)

Yalnız ticaret ambargo / savaş / parya yüzünden kapalıysa tek etiket: "🧾 Ticaret kapalı" (ya da "yalnız kaçakçılık hattıyla açık (liman geçiş izni yine kapalı)") · neden: savaş / Konsey paryası / senin ambargon / onun ambargosu · "ambargo kalksa bile genel ticaret anlaşması ayrıca gerekir" ya da "pakt yürürlükte; diğer engeller ayrıca kalkmalı". Güven, stok, liman, kriz sayısı yok; dünyaya yazmaz (E4: panel açılıp kapanınca Save8 aynı). Haber mimarisi değişmedi; 30 günlük döngü kesildiğinden aynı çiftte tekrar haber kaynağı da kalkar (kampanya K2 "ambargo haberi").


## 4. Node — kontrollü testler (`tests/ai_ambargo_denge0_test.js`)

96a fikstürü (2 AI + insan, yalnız 0/1/2 temasta), gerçek motor işlevleri. Aday **11/0**, K0 **3/8**. Günlükler `evidence/.../node/aday-test.log`, `k0-test.log`.

| Test | Ne | Aday |
| --- | --- | --- |
| A1 | mizaç (Tüccar / Militarist / Yayılmacı / Pasifist) × güven (−35 … −90) × bağ (yok / pakt / sözleşme) + ihanet; tek tip değil | PASS |
| A2 | savaş, parya, kaçakçılık, doktrin, ittifak, vasal → yazılmaz; insan hedef; insanın elle ambargosu aynen | PASS |
| A3 | Tüccar: ticari zarar caydırır (pakt + sözleşme sürer); ihanet → ambargo + pakt kırılır; haberde güven sayısı yok | PASS |
| A4 | 12 ay reddedilen karar anı / ilişki cezası üretmez; ittifak −90 güvende korunur | PASS |
| B1 | yüksek güven / ara / ara + Tüccar → misilleme yok; çöküş / ara + pakt / ara + Militarist → var; iki id sırası | PASS |
| B2 | kriz kaldırması sonrası 30/60/90/180/360. gün: kriz sürerken [0,0,0,0,0]; kriz 60. günde biterse [0,0,0,3,3]; yeni ihanet / güven düşüşü istisna | PASS |
| B3 | aynı çift: kaydet → yükle → devam = kesintisiz (karar dizisi ve kanonik Save8 eşit) | PASS |
| B4 | tek yön kaldırma: diğer yön sürerken ticaret ve liman hakkı kapalı | PASS |
| C2 | dispatch'te `blocked` sözleşme; iki yön temiz → izin geri, pakt kendiliğinden yok, AI–AI `trade-existing-pact-agreed` → sözleşme `active`; insan ortak → yalnız gelen kutusu teklifi, pakt yok | PASS |
| C5 | kaçakçılık: `tradeBlocked` false, `portRight` false | PASS |
| H1 | karar yardımcıları salt okunur (RNG + Save8 aynı) | PASS |

A1 karar tablosu (1 = ambargo; eşik Tüccar −60, Militarist −35, Yayılmacı / Pasifist −40):

| Mizaç | bağ yok −35/−45/−65/−90 | pakt | sözleşme (ithalat) | sözleşme + ihanet |
| --- | --- | --- | --- | --- |
| Tüccar | 0 / 0 / 1 / 1 | 0 / 0 / 0 / 1 | 0 / 0 / 0 / 1 | 1 (−65) |
| Militarist | 1 / 1 / 1 / 1 | 1 / 1 / 1 / 1 | 0 / 0 / 1 / 1 | 1 (−40) |
| Yayılmacı | 0 / 1 / 1 / 1 | 0 / 1 / 1 / 1 | 0 / 0 / 1 / 1 | 1 (−45) |
| Pasifist | 0 / 1 / 1 / 1 | 0 / 1 / 1 / 1 | 0 / 0 / 1 / 1 | 1 (−45) |

## 5. Doğal kampanya (KAPI D)

`research/ai-ambargo-denge0/kampanya.sh`, gözlemci `gozlem.js` (salt okunur; §6'da eşdeğerlik). Tohumlar 11 / 23 / 42 / 123 / 404. 100/9 (`ulu`, 9 AI) 120 ay; 500/16 240 ay. Payda: uygun AI-çift-ay (temaslı, bağsız, o yönde ambargosuz). Kriz ayı = sahnede kriz tarafı olan ay ve sonraki ay (PR #98 tanımı). Tam tablo `evidence/.../kampanya/kpi.md`.

### 5.1 İlk karar, misilleme, kriz döngüsü (5 tohum toplamı)

| Boyut | Kol | Uygun çift-ay dışı / kriz | İlk karar dışı / kriz | ‰ dışı | ‰ kriz | Misilleme | Kendi eşiği üstünde | Kaldırma eşiği üstünde | 0 gün | ≤30 gün | Kriz kaldırması | → ≤30 g yeniden | → ≤180 g yeniden |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 100/9 | K0 | 6.628 / 0 | 36 / 0 | 5,43 | — | 31 | 22 | 11 | 2 | 11 | 0 | 0 | 0 |
| 100/9 | aday | 7.942 / 0 | 27 / 0 | **3,40** | — | 15 | 5 | **0** | 1 | 1 | 0 | 0 | 0 |
| 500/16 | K0 | 26.709 / 22.758 | 150 / 596 | 5,62 | 26,19 | 284 | 191 | 110 | 62 | 150 | 602 | 505 | 529 |
| 500/16 | aday | 32.931 / 26.215 | 74 / 86 | **2,25** | **3,28** | 96 | 26 | **0** | 12 | 24 | 134 | **1** | 23 |

- **Misilleme kararı:** misillemeye açık (hedef AI, uygun, ters yönde yok) olaylarda K0 her zaman misilleme yazıyor. Aday 100/9'da 15 misilleme / 10 ret (%60), 500/16'da 96 / 47 (%67). Ret nedenleri (iki boyut toplamı): `guven-yuksek` 30, `diplomatik-tepki` 24, `tuccar-ticaret-bekler` 3.
- **"Kendi eşiği üstünde"** adayda yalnız ara bant (eşik < güven ≤ eşik+18) ve gerekçeli (iki boyut toplamı 31): `ticari zarar` 17, `karşı baskı` (Militarist) 9, `ağır geçmiş` 5. Kaldırma eşiği üstünde 0.
- **≤30 günde kalkan misillemelerin kapanma nedeni** (iki boyut toplamı):
  - K0: kendi kaldırma kuralı (`AI_LIFT`) 114 (36'sı 0 gün), kriz 30, ittifak / normalize (`BIND`) 17.
  - Aday: `AI_LIFT` 3 (0 gün yok), kriz 13, `BIND` 9.
  - Kalan 0 günlükler (aday 12) kriz diplomasisinin aynı gün rastgele kaldırması ya da aynı ay kurulan ittifak; misilleme kuralının kendi çelişkisi değil.
- **Kriz kaldırması → ≤180 gün yeniden** (aday 23): 21'i yeni ağır olay (`paktBozdu`, `sahteBayrak`, `komplo`, Militarist için `casusYakalan`) ya da buna misilleme. 2'si 500/16 tohum 11'de 120. gün: aynı çiftte başlatıcının güveni kaldırma anındaki −34,3'ten −61,5'e düştü (≥20 düşüş istisnası, `orta güvensizlik`) ve karşı taraf buna misilleme yaptı (güven −66,8).
  - Misilleme kriz beklemesini **bilerek** dikkate almaz: tetikleyen, karşı tarafın yeni ambargosudur (yeni olay), eski güven eşiği değil.
  - ≤30 gün içindeki tek yeniden yazım (500/16 tohum 123, 30. gün) karşı tarafın `sahteBayrak` ambargosuna misillemedir.
  - Aynı nedenle (eski eşik) 30 günde yeniden ambargo: **0**.

### 5.2 Aday karar tanıları (`AIDiagnostics`, Save8 dışı)

| Boyut | Engellenen (`embargo-skip`) | Yazılan (`embargo-on`) | Misilleme / ret |
| --- | --- | --- | --- |
| 100/9 | zaten kapalı: doktrin 419, savaş 224, kaçakçılık 53 · ticaret bağı (Tüccar) 23 | orta güvensizlik 10, tehdit (`casusYakalan`) 7, ağır (`komplo` 5, `paktBozdu` 2, `sahteBayrak` 2), çöküş 1 | misilleme 15 / ret 12 |
| 500/16 | zaten kapalı: doktrin 2.847, parya 1.099, savaş 772, kaçakçılık 682 · kriz bekleme 469 | ağır 91 (`paktBozdu` 44, `sahteBayrak` 32, `komplo` 13, `sabotaj` 1, `sistemAldi` 1), orta güvensizlik 51, tehdit 11, çöküş 7 | misilleme 96 / ret 64 |

"Zaten kapalı" sayıları aylık tekrarlardır (aynı çift her ay yeniden değerlendirilir); her biri K0'da bir kez ambargo + pakt kırma + `yaptirim` + ilişki −12 üretiyordu. K0 500/16'da 746 ilk kararın 33'ü savaşta, 185'i paryada, 105'i kaçakçılıkta yazılmıştı. Ayrıca 261 karar Fanatik Arındırıcı başlatıcıdandı.

## 6. Save8 / RNG (KAPI F)

| Denetim | Sonuç | Kanıt |
| --- | --- | --- |
| `STARS_CONTROL_ROOT=<K0> node tests/ai_ambargo_denge0_equivalence_test.js` | Tohum 11 orta/6, 22 orta/5, 404 ulu/9 × 36 ay: ilk tetik ayına kadar her ay Save8 SHA-256 + RNG birebir (toplam tetiksiz 77 ay). Tetik ayından sonra ayrışma beklenen ve raporlanır. | `node/esdeger.log` |
| aynı + `STARS_AMB_SAVES=<K0 kampanya kayıtları>` | 30 K0 kaydı (100/9: 60, 120. ay; 500/16: 60, 120, 180, 240. ay) adayda açılır ve bayt bayt aynı yeniden yazılır. **35/0** | `node/esdeger-tam.log` |
| gözlemci ↔ çıplak (`esdeger.cjs`) | aday 100/9 × 5, aday 500/16 tohum 11 (240 ay), K0 100/9 × 2: her ay Save8 + RNG eşit (8/8) | `esdeger/gozlemci-ciplak.json` |
| gözlemci tekrarı | aday 100/9 tohum 11 ve 404: ay ay Save8 / RNG + olay günlüğü eşit (2/2) | aynı |
| B3 kaydet → yükle | kanonik Save8 (anahtarlar sıralı, `_trAt` önbelleği hariç) ve karar dizisi eşit | Node B3 |

Fikstürün ilk yüklemesinde haber anahtar sırası ve `_trAt` önbelleği değişir; bu K0'da da var ve bu fazdan bağımsız. Genel P62 Save8 gidiş-dönüş farkı bu fazda değişmedi.

Bekleme kaydı `e.aiTalk['embargo:'+id]` devlet nesnesinin zaten Save8 v8'de taşınan `aiTalk` sözlüğündedir; yeni üst düzey alan, şema ya da göç yok. Eski K0 kayıtları aynen açılır (yukarıda 30/30).

## 7. Ticaret toparlanması ve ekonomi (KAPI C / D / G)

### 7.1 Doğal kampanya (son ay, yaşayan AI ortalaması)

500/16'da tohum 404 ayrı tutuldu; aday kolu 186. ayda kesildi (§7.3).

| Boyut | Kol | Ambargo bölümü | Ambargo haberi | İki yön temizlenen ilk karar → pakt döndü | Pakt (toplam) | Teslim (toplam) | Enerji stoğu | Enerji geliri | Enerji <50 AI-ay | Silahlı gemi | Koloni | Savaş çift-ay |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 100/9 | K0 | 30 | 87 | 8 → 2 | 109 | 1.052 | 10.424 | 183,3 | 0 | 23,0 | 3,3 | 214 |
| 100/9 | aday | 18 | 50 | 8 → **6** | 112 | 998 | 11.364 | 211,9 | 0 | 25,2 | 3,2 | 115 |
| 500/16 (4 tohum) | K0 | — | 1.245 | 306 → 111 (%36) | 485 | 1.013 | 138.276 | 2.039,8 | 0 | 81,5 | 14,9 | 944 |
| 500/16 (4 tohum) | aday | — | 382 | 116 → **74 (%64)** | 492 | 982 | 132.993 | 2.061,0 | 0 | 84,0 | 14,3 | 640 |

- Enerji kıtlığı iki kolda da yok: enerjisi 50'nin altında AI-ay oranı ≤0,002. Enerji geliri adayda eşit ya da yüksek; gevşeme enerjiyi bedelsiz güvenceye çevirmedi.
- Teslim mekaniği değişmedi.
- Silahlı gemi benzer (+%3 / +%9). Savaş çift-ayı daha düşük. "Ticaret kesilmeyince saldırganlık arttı" bulgusu yok.
- Tohum düzeyinde 500/16 tohum 42 aday savaş çift-ayı 508 (K0 346); kaotik ayrışma, tek tohum.
- Teslim toplamı −%5 (100/9) ve −%3 (500/16). Plasebo bandı ölçülmedi; tohum başına fark iki yönde: 100/9 tohum 404 K0 93 / aday 128, tohum 23 189 / 152. Nedensel iddia yok.
- Ambargo haberi (olay) 87 → 50 ve 1.245 → 382; kriz döngüsünün 30 günlük tekrar haberi kalktı.

### 7.2 Kontrollü iki devletli deney (PR #98 `ikili.cjs`, aynı Save8'den K0 ↔ aday)

`evidence/.../ikili/ozet.md`. Tohum 11 ve 42'de iki kol aynı 15. / 16. ay Save8'inden başlar.
- Tohum 23 / 123 / 404: kollar çift bulunan aydan önce ayrıştığı ya da çift bulunmadığı için karşılaştırılmadı.
- Başlatıcının hafızasına tek `ihanet` (güven ≈ −100) yazılır, sonra oyunun kendi `embargoTick`'i çalışır.

| Senaryo | K0 | Aday |
| --- | --- | --- |
| C1 ilk karar (ağır ihanet) | ambargo + pakt kırılır | aynı (ağır olay korunur) |
| C1 misilleme (hedef güveni −7) | aynı turda yazılır ve kalkar (görünmez 0 gün; −12 kalır) | yazılmaz (`guven-yuksek`) |
| N1 ittifak / N2 federasyon / N4 parya hedef | ambargo yok | aynı |
| N5 savaş | ambargo + pakt kırılır + ilişki −12 | **yok** (`zaten-kapali:savas`) |
| N6 kaçakçılık | ambargo + pakt kırılır + ilişki −12 | **yok**, pakt sürer |
| N7 insan hedef | AI ambargosu yazılır, insan adına misilleme yok | aynı |
| G1 / G2 / G3 / G5 iki yön temiz → pakt | tohum 11: +180 g, tohum 42: +60 g | tohum 11: **+60 g**, tohum 42: +60 g |
| aynı → sözleşme yeniden `active` | +210 / +270 g | **+90** / +270 g |
| G4 kalıcı misilleme, tek yön temiz | tohum 11: pakt +90 g | +150 g (tek yön temizken pakt yok; sonra kaotik fark) |

İzin (`portTransit` 2.250 gün) hiçbir senaryoda silinmedi. `portRight` iki yön temizlenince döner, tek yönde kapalı (G2). Süresi biten izin uzatılmadı (G3).

### 7.3 Tohum 404 (500/16) kesimi

- Aday kolu 186. ayda "Son kolonin de düştü" ile bitti. Kampanyada devlet 0 girdisiz, tek kolonili pasif insandır.
- 180. ay kaydından yeniden koşturuldu: kolonisi 186. ayda **Hiçlik Sürüsü tarafından yutuldu** ("☣ Hydnar-19 I YUTULDU"); öncesinde korsan yağması ve bombardıman var.
- Devlet 0 ile ilgili ambargo olayı yok. Ambargo / savaş kaydı ve kesim gözlemi `evidence/.../kampanya/kpi.json`.
- İki kol 16. ayda ayrışıyor: AI 7 → 9 `tehdit:casusYakalan` ambargosu yazıyor. K0'da 9 → 7 misillemesi var (sonra kalkıyor), adayda yok (`guven-yuksek`).
- Kriz konumu ve zamanı ayrışan dünyada farklı. Bu tek koşu G'yi KISMEN bırakır: doğal kampanyada pasif insanın kaderi kaotik ve plasebo bandı ölçülmedi.

## 8. Tam Node (KAPI E)

`STARS_TEST_WORKERS=3 node tests/run-all.js`. Aday: çalışma ağacı. K0: `git worktree` @ `a654a610`; worktree kullanıldı, çünkü `git archive` kopyasında `git show` gerektiren paketler çöker. Çıktılar `evidence/.../runall/`.

| Kök | Paket | PASS | FAIL (doğrulama) | FAIL paketi | NOT RUN paketi |
| --- | --- | --- | --- | --- | --- |
| K0 (PR #103) | 277 | 7.058 | 49 | 13 | 15 |
| aday | **279** | **7.069** | **49** | **13** | **16** |

- Referansla (277 / 7.058 / 49 / 15) K0 birebir yeniden ölçüldü.
- Aday farkı yalnız iki yeni paket:
  - `ai_ambargo_denge0_test.js`: +11 PASS.
  - `ai_ambargo_denge0_equivalence_test.js`: `STARS_CONTROL_ROOT` verilmediği için NOT RUN; kontrol kökle ayrıca 35/0 (§6).
- FAIL listesi paket paket ve doğrulama sayısıyla **aynı** (`fail-k0.txt` ↔ `fail-aday.txt` farkı yalnız bu NOT RUN satırı). Yeni FAIL: **0**.
- Eski FAIL paketleri (ikisinde de):
  - `beta_fed_found0_events` 10/1
  - `faz85e_event_inbox_continuity` 125/26
  - `faz86e_diplomacy_center` 44/1
  - `faz95c1_diplomacy` 25/7
  - `faz95d_identity` 20/3 (bilinen Node v22 kayan nokta)
  - `faz95e_news` 19/1
  - `faz96c2_rebuild` 23/1
  - `faz96e_federation` 28/1
  - `faz96f3_demolition` 8/1
  - `faz96h10_army_safety` 9/2
  - `faz96h31_compact_construction` 14/1
  - `faz96h8_campaign_cost` 10/2
  - `faz96h9_invasion` 9/2
- Koruma testleri: PR #103'te olduğu gibi `diplomacy.js` / `commerce.js` / `ui.js` için yeni strip adaptörü gerekmedi. `index.html` değişmedi. `faz85e` gibi hash / kaynak denetimleri K0'da da aynı iletiyle FAIL.
- Tam koşunun yeniden yazdığı denetim dosyaları (`tests/audit-95d/...png`, `audit96e1`, `navy-95a-after-*.json`, `audit96g2/`) geri alındı; commit edilmedi.


## 9. Chromium (KAPI E) — sırayla

Tüm Chromium koşuları `research/ai-ambargo-denge0/regresyon.sh` ile **sırayla** yapıldı (aynı anda tek tarayıcı testi). MP koşuları üretim relay süreci, TLS vekili ve oyuncu başına hat kullanır. Çıktılar `evidence/.../regresyon/<senaryo>.txt` içinde, özet `regresyon/ozet.log`. Ekran görüntüleri yalnız AM, AM500, AMK0 ve SP ambargo dizinlerinde tutuldu.

### 9.1 Yeni senaryolar

| Senaryo | Aday | K0 | Ne denetler |
| --- | --- | --- | --- |
| `MP8_SCEN=AM` (100/9; 3 insan + 9 AI, tohum 11) | **7/0** | — | AM1, AM2, AM3, AM4 ve AM5 (ayrıntı tablonun altında). |
| `MP8_SCEN=AM MP8_AM500=1` (500/16; 3 insan + 16 AI, tohum 404) | **7/0** | — | Aynı AM0–AM5, büyük galakside. |
| `MP8_SCEN=AM STARS_RELAY_ROOT=<K0>` (negatif kontrol) | — | **4/3** (beklenen) | AM1, AM4 ve AM5 K0'da FAIL. AM2 ve AM3 K0'da da PASS (ayna ve komut kapısı değişmedi). |
| `browser-ai-ambargo-denge0-sp.cjs` (SP; 800×360, 844×390, 915×412) | **12/0** | 6/6 | E1, E2, E3 ve E4, yalnız dokunuşla. K0'da E1 ve E2 FAIL (etiket yok), E3 ve E4 PASS. |

AM senaryosu:
- **AM1:** AI X misafir B'ye ambargo koyar. B'nin İLİŞKİ etiketinde neden ve "kalkınca gereken" görünür, sayı görünmez. C'de etiket yoktur. K0'da etiket yalnız "🚫 Sana ambargo uyguluyor", neden yok.
- **AM2 (gizlilik):** AI bekleme kaydı (`aiTalk`) ve anılar misafir aynasına ya da dünyasına gitmez.
- **AM3:** Kötü niyetli ham embargo komutları host'ta etkisizdir; bayrak ve Save8 aynı kalır.
- **AM4:** B'nin elle koyduğu ambargo tek yönlüdür. X aynı turda misilleme yazmaz. B kaldırınca X'in ambargosu sürer. K0'da tek yön kalkınca ticaret kapalı kalır.
- **AM5:** Kriz kaldırmasından sonra, kriz sürerken 6 ay boyunca aynı çifte yeniden ambargo ya da haber yok; misafirler eşit. K0 30. günde aynı çifte yeniden ambargo yazar.

SP etiket testi:
- **E1:** AI ambargosunda İLİŞKİ sayfası nedeni ve "kalkınca gereken"i ayrı gösterir. Taşma yok, gizli sayı yok.
- **E2:** Kaçakçılık, iki yön ve pakt birlikteyken etiket "yalnız kaçakçılık hattıyla açık" der, iki nedeni ve yürürlükteki paktı gösterir.
- **E3:** İki yön kalkınca etiket yok; ambargo bildirimi gizli güven sayısı vermez.
- **E4:** Etiket salt okunur; panel açılıp kapanınca Save8 aynı kalır.

### 9.2 Regresyonlar (aday)

| Senaryo | Sonuç |
| --- | --- |
| `LH` (liman haritası, 100/9) | 8/0 |
| `LH500` | 8/0 |
| `DA` (aynı oda dönüşü) | 9/0 |
| `DB` (Save8 → yeni oda) | 9/0 |
| `N` (ağ kopmaları) | 9/0 |
| `R` (kayıt / relay / devam, 6 ay) | 5/0 |
| `J` (kayıt → yeni oda, olaylar) | 5/0 |
| `BS` (borsa sade panel) | 6/0 |
| `BI` (borsa ilan) | 7/0 |
| `BZ` (süresiz ilan) | 6/0 |
| `TI` (ticari transit) | 2/0 |
| `CB` (Konsey borsa) | 3/0 |
| `BP` (bilim paneli) | 6/0 |
| `I` (500/16 uzun oturum, 8 dk) | 4/0 |
| `browser-96h10.cjs` (PWA) | 27/0 |
| SP liman haritası | 27/0 |
| SP borsa sade panel | 21/0 |
| SP borsa ilan süresiz | 24/0 |
| SP ticaret menzil 5 | 15/0 |
| SP P59 borsa | 18/0 |
| SP ticaret tamamlama | **9/6** |
| SP ticaret son eksikler | **18/6** |

- **SP ticaret tamamlama FAIL'leri:** U1 ×3 (`taslakta 25 mineral`) ve U5 ×3 (`dokunma noktası başka öğede: [data-a="dealSend"]`).
- **SP ticaret son eksikler FAIL'leri:** V6 ×3 (`yenileme düğmesi`) ve V8 ×3 (`/Gereken transit izni/`).
- **K0 karşılaştırması:** Bu iki test K0'da yeniden koşuldu (`STARS_ROOT=<K0>`, çıktılar `regresyon/k0/`). Sonuç 9/6 ve 18/6; aynı vakalar aynı iletiyle FAIL. Bu FAIL'ler bu fazdan bağımsız ve önceden var; PR #103 raporunun §9'u da aynı. Testlere dokunulmadı, gevşetilmedi.
- **Yeni FAIL: 0.**

## 10. Performans (KAPI F / H)

Araç: `research/ai-ambargo-denge0/perf-abba.cjs`. Bu, `research/ticaret-teslim-degeri0/perf-abba.cjs`'in kopyasıdır; ek olarak `embargoTick` ve `diploTick` gerçek saatini ölçer.

Yöntem:
- Aynı Node sürecinde iki ayrı vm çalışma zamanı; her örnek aynı K0 kampanya kaydından tek oyun ayı.
- ABBA sırası, N=24 örnek / kol. İlk iki örnekte iki kolun Save8 SHA-256'sı karşılaştırılır.
- A/A = K0 ↔ K0 (gürültü bandı). Sessiz makinede, başka iş yokken ve Chromium'dan önce koşuldu.
- Kanıt: `evidence/.../perf/ab.json`, `aa.json`.

| Kayıt | ABBA p50 | ABBA p95 | A/A p50 | A/A p95 | Ay p95 ms (K0 / aday) | `embargoTick` ort. ms (K0 / aday) | Save8 iki kol |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 100/9 tohum 11, 60. ay | +%18,1 | −%1,5 | −%3,9 | +%1,7 | 318 / 313 | 0,12 / 0,14 | aynı |
| 100/9 tohum 11, 120. ay | −%6,1 | −%21,4 | −%10,4 | −%9,3 | 483 / 379 | 0,30 / 0,19 | aynı |
| 500/16 tohum 11, 60. ay | +%0,4 | +%1,2 | +%2,5 | +%3,5 | 1.664 / 1.684 | 0,36 / 0,34 | aynı |
| 500/16 tohum 404, 180. ay (kriz) | −%1,6 | −%4,8 | −%2,0 | −%4,9 | 4.990 / 4.752 | 1,01 / 1,09 | **farklı** (bu ay ambargo kararı değişiyor; beklenen) |
| 500/16 tohum 11, 240. ay | +%2,2 | +%0,3 | −%3,1 | −%9,2 | 12.134 / 12.166 | 0,83 / 0,85 | aynı |

- **p95 bütün kayıtlarda ≤ +%5** (en yüksek +%1,2). A/A bandı ±%10.
- 100/9 60. ay p50 +%18 A/A bandının dışında. Ancak Save8 iki kolda aynı (aynı iş). Ortalama farkı +%9,7, A/A −%5,6; aynı kaydın p95'i −%1,5. 100/9 ayları 170–520 ms arasında dalgalanıyor. Bu tek değer gürültü sayıldı, kanıtlanmış bir regresyon değil.
- `embargoTick` ayda ortalama 0,1–1,1 ms (p95 ≤1,8 ms); ay toplamının %0,05'inden az.
  - Yeni karar yalnız eşik altındaki yönlerde `G.commerce.contracts` üzerinden tek geçiş yapar.
  - Rota, `freightPlan` ve `tradeLinks` çağrısı yok.
  - Tetiklenmeyen ayda ek iş yok: aynı Save8 ve RNG.
- Chromium kare maliyeti ölçülmedi. Arayüz değişikliği yalnız İLİŞKİ sayfası açıkken çizilen tek etiket (harita / kare döngüsüne kanca yok). **NOT RUN** olarak yazıldı.
- `Commerce.aiOpportunityTick` ortalaması iki kolda eşit (6,5 / 7,3; 20,9 / 18,4; 15,3 / 15,7; 13,8 / 12,2; 14,6 / 14,5 ms).


## 11. Gizlilik ve yetki

- Haber metni güven sayısı yerine kategori yazar. K0 "güven N" sızdırıyordu (A3, SP E3).
- Etiket (`UI.embargoTradeStatus`) yalnız oyuncunun kendi ilişkisi için bilinen bayraklardan üretilir: kendi / karşı ambargo, savaş, Konsey parya, kaçakçılık hattı, pakt. Sayı yok.
- `aiTalk` (bekleme kaydı) ve AI anıları misafir aynasına gitmez (`STRIP_ME`; MP AM2).
- İnsan adına karar yok:
  - AI misilleme kararı yalnız `o.ai` hedefte (A2, AM4).
  - Pakt toparlanmasında insan ortağa yalnız teklif kartı gider (C2).
  - İnsanın elle ambargosu yolu değişmedi.

## 12. Açık kalanlar / NOT RUN

- Fiziksel Android, gerçek internet / LAN, Render: **NOT RUN**.
- Plasebo bandı (tek RNG çekimli kaotik ayrışma) kampanyada ölçülmedi. G'deki doğal fark (teslim −%3 / −%5, savaş azalması) nedensel değil.
- Misilleme kriz beklemesini bilerek atlar (§5.1): yeni karşı ambargo yeni olaydır. 30 günde 1, 180 günde 9 olay; 8'i ağır olay tetikli.
- Kapsam dışı, dokunulmadı: Borsa `boardOnceCap` misafir yanlış rota önizlemesi, genel P62 Save8 eşdeğerliği, federasyon / ideoloji / yıldız kapısı / nadir maden.
- PR #103'ün eski SP FAIL'leri (U1/U5, V6/V8): §9.
