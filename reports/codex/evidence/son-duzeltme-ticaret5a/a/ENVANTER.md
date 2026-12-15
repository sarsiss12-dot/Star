# SON-DÜZELTME-TİCARET5A · A — Kaynak envanteri ve kök kanıt

K0 = PR #126 `claude/stars-son-duzeltme-uyari-grup0` @ `7bd89bf86f2f36c1456096c0a016829cceafd732`. Yalnız okuma; oyun kaynağı
değişmedi. Satır numaraları K0 ağacındandır.

## 1. Hacim belirleyen zincirler (ayrı ayrı)

### 1.1 AI–AI ikili navlun sözleşmesi (doğal normal ticaretin ana yolu)

`Commerce.aiTick` → `aiOpportunityTick` (commerce.js:1149) → `aiPartnerOffers` (1130) / `aiPorts` → `aiTerms` (983) →
`dealQuote` → `aiNegotiate` → `executeDeal` → `freightPlan` (277) → sözleşme `{legs:[{t:'freight',r,v,source,target,every,months:12}]}`.

| Sınır | Yer | Bağlar mı (olgun kayıt) |
|---|---|---|
| Aday çifti: `A[r].export>=1 && B[r].need>0` (ya da tersi) — alıcının ihtiyacı yoksa çift hiç denenmez | 1173 (`trade-no-supply-demand`), aiTerms 990–993 | **EVET, ana sınır** (bkz. §3) |
| Ayda galaksi genelinde en çok ~4 yeni anlaşma: `if(created>=4)break` AI döngüsünü keser; sonraki kimlikli AI'lar o ay hiç işlenmez (`aiAt` yazılmadan) | 1163 | ikincil (B'de sayılacak) |
| Çift başına tek açık sözleşme (`trade-existing`) | 1170–1179 | ikincil |
| Bekleme: anlaşma / ret 120 gün, terim yok 60 gün, insan 180 gün (`aiTalk['commerce:'+b]`) | 1189 civarı | ikincil |
| Ortak rota bütçesi `budget={routes:96}` (ay başına, bütün AI'lar) | 1150, 646, 664, 682 | 500 sistemde (#119/#112 notu) |
| Siyasi kapı `pairBlock` / `pairGate`: savaş, temas, ambargo, ticaret paktı | 85, 1183 | çift sayısını düşürür |
| Liman şartı `tradeHubs` | 1186 | — |
| Sefer miktarı: `Math.min(16, cap, export·every/30, stock−reserve)` iki taraf için; `amount=floor(min(maxA, maxB/ratio)·10)/10` | 1012–1014 | v=16'da birikir (§2), ama alıcı ihtiyacı çoğunlukla 16'nın altında |
| `cap=min(routeVolume(a,s,t), routeVolume(b,t,s))`; `routeVolume`=iki sistemde Σ(nüfus·0,6 + liman·4 + lüks 6) | economy.js:278 | 100'de p50 58–65, 500'de 114–130 → 16'nın üstünde |
| Dönem `every=min(180,max(30,ceil((yol/18+4)/30)·30))` veya 2×; aylık hız = v·30/every | 1000–1005 | aylık hız p50 3–6,6 |
| Oran `sqrt(low·high)` (satıcı maliyeti ×1,04 / alıcı kazancı ×0,96); `amount≥1`, `payment≥1` | 1006–1011 | — |
| Miktar **alıcının ihtiyacına bağlı değil**: ihtiyaç yalnız `score`'da | 1015 | 16 kalkarsa hacim hat kapasitesine kadar çıkar → aşırı gönderim riski |
| Sözleşme sınırı: açık ≤128, devlet başına ≤12 (`maxContracts/maxPerEmpire`) | 7, 326 | olgun kayıtlarda açık 0–5 → bağlamıyor |
| `legGate`: v ≤1000 (stratejik tamsayı ≤12), every 30–180, months 3–120, v ≤ hat hacmi, rota | 253 | — |
| Gözden geçirme iptali: kayıp > teslim+20 ya da `net<0 && stock<reserve` | 1155–1159 | iptal / teslim B'de |

### 1.2 AI → insan

`aiPlayerTerms` (1024): `v=floor(min(8,cap,export))`, `w=min(6,cap,v)`. İnsana teklif gelen kutusundan; insan kararı (MP'de host
yetkili, `__mpHumanVoter`). 16 tavanı bu yolu etkilemez (8/6 ayrı).

### 1.3 Borsa (ilan / teklif / karşı teklif / aylık taahhüt)

`boardCfg` (1287): `days:180, open:64, perEmpire:4, perAi:2, bids:8, rounds:3, maxEtk:2000, recent:6`; `boardQty` normal ≤1000,
stratejik ≤12; ücret yalnız eşleşmede Etki ile (1348–1358). AI `boardAiTick` (`boardAiCfg` 1622: `routes:16` ayrı bütçe):
aylık-sabit alım `max(5,min(1000,ceil(karşılanmayan)))`, tek seferlik alım `floor(min(300,max(40,karşılanmayan·8)))`, tek seferlik
satış `floor(min(400,(stok−rezerv)·0,5))`, aylık serbest satış `min(1000,floor(ihraç·0,8))`; `boardAiFeasible` aylık miktarı hat
kapasitesine indirir, ETA ≤150. **Borsa yalnız Konsey `borsaKur` yasasıyla açılır**; 5 olgun kaydın yalnız 1'inde açık.

### 1.4 Sözleşme → sevk → konvoy → teslim

`dispatch(c)` (452): hattın 30 günlük kapasitesi `used+pending+v > volume` ise `waiting`; yol yoksa `blocked`; yükte stok düşer
(476); >100 paket 100'lük konvoylara bölünür; varışta `to.res[r]+=n` (499); yağmada ganimet yağmacıya (518). Aylık taahhüt
(sözleşme bacağı) ≠ tek konvoy yükü ≠ toplam teslim — üçü ayrı sayıldı (§2).

### 1.5 Hızlı borsa (anlık)

`marketTrade` (economy.js 3385): `MARKET_FEE .08` (komisyon **yok olur** — kaynak yaratmaz, yok eder), `MARKET_INSTANT_MAX 1000`,
`MARKET_INSTANT_VOLUME 1800` (30 günlük değer). AI yalnız acil açıkta (ai.js 4995–5016: `inc<−8` ve stok yarım aylık açığın altında;
`min(1000,hacim,ihtiyaç,(stok−rezerv)·0,25)`, 90 gün bekleme). Devletler arası anlık normal mal R1 ile kapalı
(`dealInstantGoodsIssue`, diplomacy.js:1529). Yedi özel materyal hızlı borsada yok. **5A bunları değiştirmez.**

### 1.6 Stratejik (özel materyal) — korunur

Tamsayı ≤12, yakıt enerjisi `fuel(path)=12+2·(sıçrama)` (11, 339–342, 470–476), `committed()` (#115). Normal navlunda yakıt yok.

## 2. Olgun doğal kayıtlar — salt okunur envanter

Araç `research/son-duzeltme-ticaret5a/kayit-envanter.cjs`, ham çıktı `a/kayit-envanter.json`. Kayıtlar #119 TEKNİK-KABUL0 doğal
kampanyasının son kayıtlarıdır (`reports/codex/evidence/teknik-kabul0/C/kampanya/kayit/`; o fazın aday kökü — #120–#126 ticaret
koduna dokunmadı, ama sayılar "K0 ile birebir aynı dünya" iddiası değildir). Dünya ilerletilmedi.

| Kayıt | AI | Borsa | Sözleşme (geçmiş / açık) | AI–AI normal v p50/p95/max (n, v=16) | Aylık v·30/every p50/p95/max | Konvoy yükü p50/p95/max | Ticarete açık AI çifti / tüm | O çiftlerde en iyi hat kapasitesi p50/p95/max | Teslim payı |
|---|---|---|---|---|---|---|---|---|---|
| 100/9 t11 ay240 | 9 | kapalı | 108 / 4 | 15,9 / 16 / 16 (172, 52) | 4 / 8 / 16 | 15,9 / 16 / 16 | 20 / 36 | 65 / 98 / 102 | 1,000 |
| 100/11 t123 ay240 | 11 | kapalı | 89 / 1 | 15,7 / 16 / 16 (148, 37) | 4 / 12,4 / 16 | — | 44 / 55 | 65 / 105 / 112 | 0,983 |
| 100/10 t404 ay240 | 10 | kapalı | 43 / 1 | 15,9 / 16 / 16 (64, 13) | 4 / 11,8 / 16 | — | 21 / 45 | 58 / 86 / 109 | 0,924 |
| 500/17 t123 ay300 | 17 | **açık** | 136 / 5 | 15,9 / 16 / 16 (46, 15) | 6,6 / 15,6 / 15,9 | 10 / 41 / 54 | 62 / 136 | 114 / 165 / 174 | 0,954 |
| 500/17 t404 ay300 | 17 | kapalı | 101 / 0 | 15,8 / 16 / 16 (106, 27) | 3,2 / 7,4 / 8 | — | 90 / 136 | 130 / 170 / 179 | 0,967 |

500/123 borsa bacakları: v p50/p95/max 9 / 48 / 54 (n=77; ≥20: 24, ≥50: 2, ≥100: 0). Sözleşme geçmişi kapalı olanları 128 ile
kırptığı için en büyük 54'tür; #119'un kampanya boyu sayacı 59 (ay 300) — aynı dünyanın farklı pencere ölçümü, çelişki değil.

### 2.1 Kaynak başına arz / talep (AI başına `aiBalance`)

| Kayıt | Kaynak | Gelir p50 /ay | İhraç payı p50 | İhtiyacı >0 AI | İhtiyaç en çok /ay |
|---|---|---|---|---|---|
| 100/9 t11 | ene / min / yiy / ala / tuk | 382 / 286 / 30 / 59 / 23 | 2731 / 491 / 503 / 70 / 477 | 1 / 3 / 0 / 3 / 0 | 25,6 / 24,7 / 0 / 14,6 / 0 |
| 100/11 t123 | aynı sıra | 1208 / 218 / 34 / 49 / 17 | 7342 / 683 / 407 / 188 / 303 | 0 / 0 / 2 / 2 / 1 | 0 / 0 / 4,4 / 12,6 / 0,2 |
| 100/10 t404 | aynı sıra | 735 / 122 / 28 / 49 / 13 | 3591 / 124 / 325 / 183 / 261 | 1 / 3 / 1 / 5 / 2 | 51,9 / 17,8 / 2,6 / 10,5 / 14,4 |
| 500/17 t123 | aynı sıra | 3219 / 655 / 126 / 159 / 66 | 39875 / 2643 / 678 / 242 / 611 | 0 / 2 / 1 / 6 / 1 | 0 / 14,5 / 10 / 10,2 / 23 |
| 500/17 t404 | aynı sıra | 5089 / 1133 / 269 / 278 / 54 | 41843 / 3019 / 1788 / 653 / 793 | 1 / 0 / 0 / 2 / 0 | 18,5 / 0 / 0 / 7,4 / 0 |

AI–AI bacak sayısı kaynak başına (ene / min / yiy / ala / tuk): t11 43/36/11/64/18, t123 36/18/27/57/10, t404 15/16/9/14/10,
500 t123 15/9/0/15/7, 500 t404 32/15/4/31/24.

## 3. Kök neden (A düzeyinde)

1. **16 tavanı "sefer başına" bağlayıcı ama ekonomik darboğaz değil.** AI–AI bacaklarının %30–%33'ü tam 16'da (p50 15,7–15,9),
   hat kapasitesi p50 58–130. Ancak olgun AI'larda alıcı ihtiyacı neredeyse yok: 5 kayıtta 5 kaynakta ihtiyacı >0 olan AI sayısı
   0–6, en büyük aylık ihtiyaç 0–52. #115 ÖZEL-MATERYAL-EKONOMİSİ0 yeni oyun probu da aynı sonuç: 100/9 t11 120 ayda 116 terimin
   60'ı 16'da, yalnız 1'inde alıcı ihtiyacı × dönem 16'yı aşıyor (19); 500/16 t404'te 0.
2. **Hacmi belirleyen asıl kapı talep:** aday çifti ancak `need>0` iken oluşur (`trade-no-supply-demand`). `need =
   max(0,−net) + max(0, 2·taban − stok)/6`, taban 40–80 — olgun AI stokları binlerce olduğu için ikinci terim 0, birinci terim yalnız
   açık veren kaynakta. Ticaret "fazla değerlendirme" değil "açık kapatma" olarak tasarlanmış.
3. Tavan yalnızca kaldırılırsa (miktar ihtiyaca bağlı olmadığı için) sefer hat kapasitesine (58–179) ve ihraç payına kadar çıkar:
   ihtiyacı 10/ay olan alıcıya 3–6 ayda bir 100+ birim — talep olmayan yere hacim üretir (görev belgesinin yasakladığı "100+ ticaret
   üretme").
4. Diğer sınırlar (ayda ~4 yeni anlaşma, çift başına tek sözleşme, 60/120 gün bekleme, 96 rota bütçesi) yeni sözleşme **sayısını**
   sınırlar; B'de doğal devamda sıklıkları sayılır.

## 4. Korunum / enerji

- 5 kayıtta 5 normal kaynakta `yüklenen − teslim − kayıp − yolda = 0` (Commerce.stats, ham sayılar `kayit-envanter.json → ozet.*.korunum`).
  Kayıp yağmacıya ganimet olarak geçer (518) ya da imha olur; yaratma yok.
- Normal navlunda yakıt / ücret yok (yakıt yalnız stratejik `extended`); borsa ücreti Etki'den eşleşmede; hızlı borsa %8 komisyonu yok olur.
- Ticaret merkezi ağ üretimi (economy.js ~341–356) navlun hacmini enerji çarpanına katmaz (`yield=0`, "No theoretical … voyages or
  yield is allowed to mint energy"). Ticaret enerji yaratmaz. Ömür boyu ticaret hacmi (ör. 100/9 t11 enerji 2604 birim / 240 ay)
  bir AI'nın tek aylık enerji gelirinin (p50 382) birkaç katı — ekonominin binde birkaçı.
- "Enerji ana fren" doğrulaması: olgun AI'larda enerji ihtiyacı en çok 52/ay (100 t404, tek AI); enerji fazlası p50 2731–41843.
  Enerji frenini koruyan şey `aiBalance` rezervi (`taban + max(0,−net)·6`) ve ihraç payı formülü; 5B bu iki formülü değiştirmemeli.

## 5. Önceki raporların sayıları (doğrulama)

| Kaynak | İddia | Durum |
|---|---|---|
| #119 TEKNİK-KABUL0 madde 7 | ikili AI–AI tavanı 16 (tasarım) | DOĞRULANDI (commerce.js:1012) |
| #119 | doğal borsa 500/123 en büyük 59, ≥20 20/33, ≥50 4/5, ≥100 0 | kampanya JSON'unda; son kayıtta kırpılmış geçmişte en büyük 54, ≥100 0 — tutarlı |
| #119 | 100/9, 500/11, 500/404 en büyük 16 | DOĞRULANDI (borsasız 4 kayıtta max 16) |
| #112 GALAKTİK-BORSA-V2 madde 19/21 | kontrollü 50/100/150 teslim; doğal 500/123 en büyük aylık ilan 15 / imza 13 | kontrollü fikstür — doğal sonuç değildir; ayrı koşul olarak not edildi |
| #115 madde 40 | 155 terimin 1'inde alıcı ihtiyacı 16'yı aşıyor; borsada en çok 68, ≥20 30, ≥50 3 | kaynak okundu; 5A olgun kayıtlarla aynı yönde |
| #116 | ticaret konvoyu kapı/röle kullanmaz | tasarım; değişmedi |
