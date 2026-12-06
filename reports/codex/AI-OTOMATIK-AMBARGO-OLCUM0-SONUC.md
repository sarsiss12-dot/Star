# AI-OTOMATİK-AMBARGO-ÖLÇÜM.0 — sonuç (yalnız teşhis)

Tarih: 6 Aralık 2026. Yürüten: Claude. **Davranış ve eşikler DEĞİŞMEDİ.** Bu görevde oyun kodu, test, test beklentisi, sürüm kimliği, `RELEASE-MANIFEST.json`, Save8 biçimi, MP aynası / protokolü, main ve Render'a dokunulmadı; ücretli işlem yapılmadı. Sürüm kimliği 96h10p58 / MP.8.9b57, Save8 v8, MP paket 4, protokol 1 olarak kaldı.

## 0. Kimlik, kökler, dallar

| Öğe | Değer |
|---|---|
| Görev dalı (yazılmadı) | `claude/stars-ai-ambargo-olcum0-gorev` @ `cb604ad5d73eb0161703aa3aff74275c5f9ef7d4` (yalnız görev belgesi) |
| Araştırma dalı | `claude/stars-ai-ambargo-olcum0` (görev commit'inden açıldı; başlangıç `cb604ad`, son SHA PR'da ve §12'de) |
| Ürün tabanı K1 | PR #97 `3023a490eecfef0fde670ca1cef1a2f290414f7d` (ticaret ikmal etabı 5 sıçrama) — `git archive` sabit kopya |
| Karşılaştırma K0 | PR #96 `56a3805baad6222702774b8ae91f072d4f48978b` (3 sıçrama) — `git archive` sabit kopya |
| K0 ↔ K1 çalışma zamanı farkı | Yalnız `economy.js` (`b1746745…` → `9dc28011…`) ve `commerce.js` (`99309094…` → `ce68d3bc…`). `diplomacy.js` `cd3b7ca3…`, `ai.js` `846c13d8…`, `main.js` `7f21720c…` iki kolda ve görev dalı çalışma ağacında bayt bayt aynı → ambargo kararı iki kolda aynı koddur. |
| Ortam | Node v22.23.5, Linux, 4 çekirdek; Node `vm` çalışma zamanı (`tests/helpers/runtime.js`), insan oyuncu girdi vermez |

## 1. Kısa cevaplar

1. **AI ambargoyu çok mu sık uyguluyor?** Kriz dışı aylarda hayır: uygun (temaslı, korunmasız, o yönde açık ambargosu olmayan) AI-çift-ayı başına binde 4,7–6,3 ilk karar. 100 sistem / 9 AI'da 120 ayda koşu başına ~6–7 ilk karar (K1 36 / 5 koşu, K0 28 / 5); Bir dönemde AI'ların 100/9'da %20–29'u, 500/16 ilk 120 ayda %40–43'ü en az bir kez ambargo başlatıyor. **Kriz (Hiçlik Sürüsü, 500/16'da her tohumda ay 167–184) sonrası oran 3–4 katına çıkıyor** (binde 18–25) ama bu artışın %70–76'sı yeni karar değil: kriz diplomasisinin rastgele kaldırdığı ambargo, güven hâlâ eşiğin altında olduğu için **tam 30 gün sonra** aynı çifte yeniden yazılıyor (K1 509, K0 820 döngü; çift başına en çok 11 / 17 kez).
2. **Misilleme gereğinden hızlı mı?** Evet, kural gereği: misillemeye açık her ilk kararda (hedef AI, ters yönde ambargo yok, hedef müttefik değil) misilleme **aynı çağrıda %100** gerçekleşti. Misillemecilerin %51–81'i o anda **kendi eşiğinin üstündeydi** (kendisi asla başlatmazdı); %23–50'si kaldırma eşiğinin (eşik+18) de üstündeydi. Bu yüzden misillemelerin medyan ömrü **30 gün** (bir sonraki aylık turda kendi güvenine göre kalkıyor); yine de misilleme başlatıcıya kalıcı bir `yaptirim` anısı ve ilişki −12 bırakıyor, yani ilk kararı derinleştiriyor. Hedef döngüde başlatıcıdan sonra geliyorsa misilleme aynı turda 0 günde kalkabiliyor (100/9'da K1 2, K0 2; 500/16'da K1 34, K0 43 misilleme).
3. **Ambargocu kendi ekonomisine ne kaybettiriyor?** Doğal oyunda çoğunlukla **hiçbir şey ölçülemiyor**, çünkü ambargo neredeyse hiç çalışan bir ticaret hattına denk gelmiyor: 1.953 ilk kararın yalnız **14'ünde** olaydan önceki 90 günde hedef ile gerçek teslim makbuzu ya da aktif düzenli sözleşme vardı (100/9: K1 2/36, K0 1/28; 500/16: K1 3/746, K0 8/1.143). Bu 14 olayda ambargocunun hedeften aldığı teslim 90 günde 1–2 sevkiyat (10–57 birim alaşım / tüketim / yiyecek / enerji); sonraki 30/90/180 günde hedeften gelen 0–1. Ticaret çarpanı ve dış bağlantı bazı olaylarda sert düştü (ör. K0 500/23 ay 135: 1,067 → 0,306, bağlantı 20 → 2; K1 100/123 ay 91: 1,221 → 0,329) ama aynı pencerede başka ambargolar, kriz ve savaş da var; bu farkı ambargoya bağlayan karşı-olgusal kanıt **yok**. Gözlenen, gerçek kargo kaybı küçüktür; asıl yapısal bedel paktın iki yönde kırılması ve geri dönüşünün yavaşlığıdır.
4. **İki yön temizlenince 5 yıllık izin ve aylık pakt niçin hemen / hiç dönmüyor?** İzin kaydı ambargoda **silinmiyor**; iki yön temizlenince `portRight` aynı anda geri geliyor (FAZ B: 6/6 tohum). Ama `setEmbargo` → `breakPact` paktı iki yönde `false` yapıyor ve hiçbir şey onu kendiliğinden geri yazmıyor. Yeni pakt için iki yol var: (a) `Commerce.aiOpportunityTick` ticaret turu — ancak çiftin kapanmamış (engelli dahil) sözleşmesi varsa tur `trade-existing` notuyla pakt teklifine **hiç gelmeden** atlıyor; (b) `aiTurn` 6a genel pakt teklifi (Etki > 120, ekonomi profili > 0,35, zar). FAZ B'de pakt temizlikten 30–210 gün sonra döndü, ilk gerçek teslim 77–313 gün sonra geldi (sözleşme yeniden müzakere edilmeden `active` oluyor). Doğal oyunda ise **pakt geri dönüşlerinin büyük kısmı temizlikle değil kaçakçılıkla** oldu: engel kalkmadan kurulan paktların tamamı (100/9: 9/9 ve 4/4; 500/16: 48/48 ve 67/67) `Ambargo Kaçakçılığı` hattı açıkken (`tradeBlocked=false`, bayraklar hâlâ 1) kuruldu. Temizlikten sonra kurulan paktlarda temizlik → pakt medyan 60 gün, p90 450 gün (500/16). Doğal kampanyada ambargoya giren hiçbir çiftin geçerli `portTransit` izni yoktu (T4: 0 / 1.953), bu yüzden “5 yıllık izin ambargoda boşa gitti” vakası doğal olarak hiç gözlenmedi.

## 2. Mekanik zincir

Satırlar K1 `3023a49` / görev dalı çalışma ağacı (ambargo kodu K0 ile aynı).

```
monthTick → diploTick (main.js:9941)
  ├─ memTick: anılar sönümlenir  v *= 1 − fade × affetme × 0,06   (yaptirim: w −26 × kin, fade 0,20; ai.js:2673)
  ├─ embargoTick (diplomacy.js:6275)        ← yalnız e.ai===true başlatır; insan devlet hiç başlatmaz
  │    normalizeDiplomaticBindings()          ← ittifak / vasallık / ortak federasyon olan çiftin ambargo kaydı silinir (BIND / NORMALIZE)
  │    her AI e, her temaslı o için (devlet id sırasıyla, aynı tur içinde):
  │      t = trustOf(e,o) ; eşik = embargoThreshold(e)  (−40; Tüccar −60, İzolasyonist −30, Militarist −35; 6139–6147)
  │      bağlı = protectedDiplomaticPair(e,o) || aynı federasyon
  │      ┌ İLK KARAR (AI_INITIAL): !embargoOn(e,o) && !bağlı && t ≤ eşik
  │      │   setEmbargo(e,o,'güven t')  (6202)
  │      │     e.embargo[o]=true ; breakPact(e,o) → İKİ YÖNDE pact=false (1162)
  │      │     remember(o,e,'yaptirim') → o'nun e'ye güveni düşer (FAZ B: ~22–34 puan) ; o.rel[e] −12 ; haber ; _trAt=−1
  │      │   OTOMATİK MİSİLLEME (RETALIATION, 6296–6298): !embargoOn(o,e) && !o.ally[e] && o.ai
  │      │     → setEmbargo(o,e,'misilleme')     ← hedefin KENDİ güveni / eşiği SORULMAZ
  │      │        e de 'yaptirim' anısı + rel −12 alır
  │      └ KALDIRMA (AI_LIFT): embargoOn(e,o) && e.embargo[o] && t > eşik + 18 → setEmbargo(e,o,false)
  │          (misillemeci döngüde başlatıcıdan SONRA geliyorsa misilleme AYNI turda kalkabilir: 0 gün;
  │           başlatıcıya yazılan anı ve rel −12 kalır)
  └─ crisisDiplomacyTick (7077; embargoTick'ten sonra)
       kriz varken her AI ambargosu ayda rnd() < 0,10 + 0,18·p ile kalkar (CRISIS_LIFT, 7124)
       → güven hâlâ eşiğin altındaysa bir sonraki ay embargoTick aynı çifte YENİDEN ilk karar + misilleme yazar
         (her yeniden kurulum yeni 'yaptirim' anısı ve iki rel −12 demektir)

Ticarete etkisi (aynı turdan itibaren):
  tradeBlocked(a,b) (6194) = savaş || embargoOn(a,b) || embargoOn(b,a)  [kaçakçılık hattı varsa false]
    embargoOn (6180) Konsey paryasını da kapsar; hedefli `ticAmbargo` yasası tradeBlocked'a GİRMEZ (yalnız üretim çarpanı)
  Commerce.pairBlock (commerce.js:21): savaş → temas → tradeBlocked 'Ambargo / ticari yaptırım' → (yalnız düzenli) pakt yoksa 'Genel ticaret anlaşması yok'
  Commerce.portRight (commerce.js:39): embargoOn iki yön → false; KAÇAKÇILIK BURADA SAYILMAZ; geçerli portTransit kaydı yine de hak vermez
  Sözleşme 'blocked' (10 günde bir yeniden dener); yoldaki konvoy 'blocked', 180 gün sonra kargo yok olur (commerce.js:350)
  refreshLuxury (economy.js:152) ve tradeLinks (economy.js:238) pact && !tradeBlocked ister → ağ bağı ve lüks aynı ay düşer
  embargoMods: hedefe ek üretim sürtünmesi (en çok −%18 enerji); parya −%30 tek başına

İzin ve pakt dönüşü:
  setEmbargo portTransit kaydını SİLMEZ; yalnız savaş (endTreatiesForWar, 1186) siler
  ambargo iki yönde kalkınca portRight kendiliğinden döner (kayıt hâlâ geçerliyse) — yeni izin gerekmez
  pakt kendiliğinden DÖNMEZ: yeni makePact (1153; pactAccess tradeBlocked'ı sorar) gerekir
    yol 1: Commerce.aiOpportunityTick (commerce.js:980–981) — çiftin kapanmamış (blocked dahil) sözleşmesi varsa 'trade-existing' ile atlanır
    yol 2: aiTurn 6a (ai.js:2101): etk > 120, eko > 0,35, rnd() < 0,10 + 0,16·eko + (rel+40)/400 + lüks → aiNegotiate pakt (+ Etki tatlandırıcı)
    yol 3 (doğal oyunda baskın): Ambargo Kaçakçılığı operasyonu (diplomacy.js:3422/3617, 1.440 gün) tradeBlocked'ı açar → yol 1/2 bayraklar dururken pakt kurabilir
  pakt dönünce bekleyen düzenli sözleşme yeniden müzakere olmadan 'active' olur (süresi dolmamışsa)
```

## 3. FAZ A — olay taksonomisi ve gözlemci

- **Gözlemci** `research/ai-otomatik-ambargo-olcum0/gozlem.js`: geçici araştırma kopyasında değil, sabit kök kopyasının yüklendiği aynı `vm` bağlamında çağrı kenarlarını sarar (`setEmbargo`, `embargoTick`, `crisisDiplomacyTick`, `normalizeDiplomaticBindings`, `endTreatiesForWar`, `clearBilateralEmbargo`, `breakPact`, `makePact`, `executeDeal`, `AIDiagnostics.note`, `Commerce.finish`, `Commerce.dispatch`). Dönüş değerini, çağrı sırasını ve RNG'yi değiştirmez; durum okumaları yan etkili önbellekleri (`personaOf` `_pers/_persAt`, `pariahMap` `c.pariahs`) yazmayan salt okunur kopyalarla yapılır.
- **Sınıflar:** `AI_INITIAL` (ok=0 ise neden), `RETALIATION` (+ `retWhy`: `karsi-zaten-ambargolu`, `karsi-parya` = başlatıcı parya olduğu için hedefin yönü zaten `embargoOn`, `karsi-insan`, müttefik), `INDEPENDENT_SECOND` (ters yön daha önce kendi `AI_INITIAL`'ıyla açılmış), `AI_LIFT`, `CRISIS_LIFT`, `BIND`/`NORMALIZE`, `DEATH`, `DIRECT_DELETE` (parya affı / devlet ölümü doğrudan silme), `UNSEEN` (ay sonu mutabakatı). Pakt kırılması bağlamıyla (`ambargo` / `savas` / `diger`), pakt kurulması, anlaşma, sözleşme gönderimi / engeli ve her konvoy sonucu ayrı günlükte.
- **Eşdeğerlik:** §8.

Doğal kampanyada `RETALIATION` olmayan ilk kararların nedenleri (tüm koşular):

| Boyut / kol | İlk karar | Misilleme | ters yön zaten ambargolu | başlatıcı parya | hedef insan |
|---|---|---|---|---|---|
| 100/9 K1 | 36 | 31 | 5 | 0 | 0 |
| 100/9 K0 | 28 | 23 | 5 | 0 | 0 |
| 500/16 K1 | 746 | 284 | 267 | 195 | 0 |
| 500/16 K0 | 1.143 | 431 | 484 | 227 | 1 |

## 4. FAZ B — iki devletli kontrollü deney (mekanik doğruluk; doğal oran DEĞİL)

Araç `ikili.cjs`: doğal 100/9 oyunu ilerletir, ilk uygun AI çiftini (iki yön temas + pakt, korumasız, savaşsız, kapanmamış düzenli fiziksel sözleşme) bulur; her senaryo o ayın Save8'inden taze çalışma zamanında açılır. Zorlama yalnız bu kontrol dünyasında: başlatıcının hafızası tek `ihanet` anısı (güven ≈ −90/−100), iki yönde sentetik 1.800 günlük `portTransit` (yoksa), negatif kontrolde tek koşul. Sonra oyunun kendi `embargoTick()`'i. Tam tablo `evidence/ai-otomatik-ambargo-olcum0/ikili/ikili-ozet.md`.

Bulunan çiftler: K1 tohum 11 ay 15 (5→9), 23 ay 163 (4→9), 42 ay 16 (4→7); K0 tohum 23 ay 108 (2→9), 42 ay 16 (4→7), 123 ay 22 (3→6); K0 tohum 11'de 180 ayda uygun çift yok.

| Senaryo | Sonuç (6 çiftte) |
|---|---|
| C1 ilk karar | İlk karar + misilleme her çiftte. Pakt iki yönde 0. İzin kaydı **korunur** (ör. gün 2250 / 6690). `portRight` iki yön 0. Aylık ve tek sefer kapısı “Ambargo / ticari yaptırım”. Hedefin güveni 19,9 → −7,4 (K1/11), 19,5 → −14,3, 20,4 → −1,7, 18,9 → −3,2; hedefin `rel` −12. Misillemeci kendi eşiğinin üstünde. Hedef id > başlatıcı id ise misilleme aynı turda kendi kaldırma eşiğiyle kalkar (0 gün; 5/6 çift); K0/23'te (hedef güveni −7,3 → −41,1) kalır. Sonraki iki ayda sözleşme `blocked`; yoldaki konvoylar `blocked`. |
| C1b | Hedefin güveni önceden −6 (eşik üstü, kaldırma eşiği altı) → misilleme kalıcı (Tüccar mizaçlı hedefte −60 eşiği yüzünden yine kalkabilir: K0/42, K0/123). |
| N1 ittifak, N2 federasyon | Karar yok, pakt / izin / portRight açık. |
| N3 ters yön zaten ambargolu | İlk karar var, misilleme yok (`karsi-zaten-ambargolu`). |
| N4 hedef parya | Karar yok (`embargoOn` paryayı zaten kapsıyor); ticaret zaten kapalı. |
| N5 savaş | İlk karar + misilleme yine yazılır; izin kaydı savaşla silinir; kapı “Savaş nedeniyle ticaret kapalı”. Ambargo savaşın üstünde ek engel üretmez. |
| N6 kaçakçılık | Bayraklar yazılır, pakt kırılır, `tradeBlocked=0`; aylık kapı “Genel ticaret anlaşması yok”, tek sefer kapısı açık; **`portRight` yine 0** (kaçakçılık portRight'ta sayılmaz). |
| N7 hedef insan | Başlatıcı insana da ambargo koyar, misilleme yok (`karsi-insan`); insan adına hiçbir karar verilmez. |
| G1 iki yön temiz | `tradeBlocked 0`, `portRight 1,1`, pakt 0,0 → aylık kapı “Genel ticaret anlaşması yok”, tek sefer açık. Pakt: 30–180 gün sonra; yol çoğunlukla `aiTurn` genel teklif (yalnız K1/23'te ticaret turu `trade-pact-agreed`); bekleyen sözleşme varken ticaret turu 1–6 ay `trade-existing` ile atladı. İlk tekil teslim: 77–313 gün (süresi dolmamış sözleşme yeniden müzakeresiz `active`). |
| G2 tek yön temiz | Misilleme aynı turda kalktığı çiftlerde G1 ile aynı. Kalıcı misillemeli çiftte (K0/23): kalan tek yön `tradeBlocked=1`, `portRight 0,0`. |
| G3 izin bitti | Doğrudan liman-liman hatlarda teslim izin vadesinden etkilenmedi (portRight 0 iken de G1 ile aynı gün). İzin yalnız üçüncü tarafın limanından geçişte gerekir; bu çiftlerde o yol yoktu. |
| G4 tek yön kalıcı | K1/11: kalan b→a bayrağına rağmen doğal Ambargo Kaçakçılığı hattı açıldı, pakt gün 540'ta kuruldu ve sözleşme teslim etti (kaldırmadan 223 gün). K1/23: pakt 210 gün sonra, teslim 24 ayda yok (sözleşme süresi dolmuştu). |

## 5. FAZ C — eşlenmiş doğal kampanyalar

Koşular: 100/9 ve 500/16, tohum 11 / 23 / 42 / 123 / 404, K1 ve K0, 100/9 için 0–120. ay, 500/16 için 0–240. ay; 20 koşu tamamı ayına ulaştı (oyuncu devleti hiçbir koşuda elenmedi, kesim yok). Doğal oyun; güven, ambargo, oy, kaynak, savaş zorlaması yok.

### T1 — Koşular

| Kol | Boyut | Tohum | AI (sonda, ayrılıkçı dahil) | Konsey ayı | Kriz ayı | Sonda savaş çifti | Tüm gerçek teslim | İlk karar | CPU s |
|---|---|---|---|---|---|---|---|---|---|
| K1 | 100/9 | 11 / 23 / 42 / 123 / 404 | 10 / 9 / 9 / 10 / 10 | 63 / 98 / 64 / 94 / 100 | — | 0 / 1 / 0 / 0 / 3 | 225 / 189 / 290 / 255 / 93 | 4 / 6 / 6 / 9 / 11 | 25–31 |
| K0 | 100/9 | 11 / 23 / 42 / 123 / 404 | 9 / 9 / 9 / 9 / 10 | 63 / 100 / 76 / 65 / 100 | — | 0 / 3 / 0 / 0 / 2 | 284 / 198 / 296 / 248 / 86 | 4 / 6 / 4 / 1 / 13 | 23–32 |
| K1 | 500/16 | 11 / 23 / 42 / 123 / 404 | 17 / 16 / 17 / 18 / 18 | 87 / 61 / 100 / 61 / 62 | 178 / 178 / 171 / 184 / 167 | 4 / 4 / 4 / 5 / 4 | 208 / 354 / 172 / 279 / 104 | 107 / 44 / 221 / 150 / 224 | 450–595 |
| K0 | 500/16 | 11 / 23 / 42 / 123 / 404 | 17 / 21 / 17 / 18 / 16 | 67 / 95 / 100 / 66 / 60 | 178 / 178 / 171 / 184 / 167 | 3 / 2 / 24 / 2 / 3 | 52 / 248 / 23 / 649 / 98 | 155 / 196 / 393 / 78 / 321 | 413–669 |

K0 ↔ K1 başlangıç Save8 / RNG her tohumda aynı; ilk farklı ay: 100/9 tohum 11 → 9, 23 → 24, 42 → 11, 123 → 7, 404 → 26; 500/16 tohum 11 → 11, 23 → 13, 42 → 20, 123 → 20, 404 → 40. İlk doğal 4–5 sıçrama tetiği (önceki fazın `research/ticaret-menzil-3ten5e0/esdeger.cjs` aracı; tetik = bir devletin ticaret ağında 4–5 sıçramalık bağ ya da konvoy rotasında ikmalsiz >3 sıçramalık etap): 100/9 tohum 11 → 9, 23 → 24, 42 → 11, 123 → 6, 404 → 26 (her tohumda tetik ayrışmayla aynı ay ya da bir ay önce); 500/16 tohum 11 → 11, 23 → 13, 404 → 40 (ayrışmayla aynı ay), ama **tohum 42 ve 123'te ayrışma (ay 20) gözlenen ilk tetikten (ay 21 / 24) önce** — bu iki tohumda ilk farkı açıklayan kanal bu tanıyla yakalanmadı (ör. pakt değeri `pactValue` ya da rota araması; araştırılmadı). K1@3 (K1 kaynağı, yalnız sınır 3) K0 ile 500/16'da 40 ay, 100/9'da 26 ay boyunca RNG'de birebir; Save8 yalnız 100/9 tohum 42 ay 20–22'de farklı, ay 23'te yeniden eşit (RNG her ay eşit → davranışsız, geçici kayıt alanı farkı; ürün kodu bu görevde incelenmedi). Ayrışmadan sonra K0 ve K1 farklı dünyalardır; aşağıdaki K0/K1 farkları **menzil etkisi olarak sunulmaz**. Ayrışmadan önceki ilk kararlar iki kolda aynıdır (Save8 aynı): 100/9 tohum 23 (ay 15), 404 (ay 6) ve 500/16 tohum 42 (ay 9), 404 (ay 16); diğer koşularda ilk karar ayrışmadan sonradır (100/9: ay 14–45, 500/16: ay 36–56). Konsey ayı 100 olan koşularda Konsey kimse kurmadığı için 100. aydaki kendiliğinden kongreyle (`foundCouncilByConvention`, diplomacy.js:5448) doğdu.

### T2 — Sıklık (5 tohum toplamı)

Payda: `embargoTick` çağrısından hemen önce, AI → temaslı devlet, korunmamış, o yönde açık ambargo yok (çift-ay). “Eşik altında” = güven ≤ kendi eşiği.

| Boyut | Kol | Ay | Uygun AI-çift-ay | Eşik altında | İlk karar | ilk kez / yeniden | ‰ çift-ay | ≥1 ilk karar veren AI | Misillemeye açık → fiilî | Misillemeci kendi eşiği üstünde | …kaldırma eşiği üstünde | Aynı turda kalkan misilleme | AI_LIFT | CRISIS_LIFT |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 100/9 | K1 | 1–60 | 2.427 | 18 | 18 | 18 / 0 | 7,4 | 14 / 48 | 16 → 16 (%100) | 13 (%81) | 7 (%44) | 1 | 10 | 0 |
| 100/9 | K1 | 61–120 | 4.201 | 21 | 18 | 16 / 2 | 4,3 | 13 / 48 | 15 → 15 (%100) | 9 (%60) | 4 (%27) | 1 | 10 | 0 |
| 100/9 | K0 | 1–60 | 2.519 | 15 | 15 | 15 / 0 | 6,0 | 12 / 46 | 13 → 13 (%100) | 10 (%77) | 6 (%46) | 1 | 7 | 0 |
| 100/9 | K0 | 61–120 | 3.382 | 13 | 13 | 13 / 0 | 3,8 | 9 / 46 | 10 → 10 (%100) | 8 (%80) | 5 (%50) | 1 | 8 | 0 |
| 500/16 | K1 | 1–120 | 11.740 | 69 | 60 | 54 / 6 | 5,1 | 34 / 86 | 47 → 47 (%100) | 32 (%68) | 11 (%23) | 4 | 20 | 0 |
| 500/16 | K1 | 121–240 | 37.727 | 725 | 686 | 209 / 477 | 18,2 | 61 / 86 | 237 → 237 (%100) | 159 (%67) | 99 (%42) | 30 | 134 | 602 |
| 500/16 | K0 | 1–120 | 11.683 | 75 | 68 | 62 / 6 | 5,8 | 38 / 89 | 56 → 56 (%100) | 42 (%75) | 20 (%36) | 7 | 27 | 0 |
| 500/16 | K0 | 121–240 | 42.909 | 1.201 | 1.075 | 259 / 816 | 25,1 | 68 / 89 | 375 → 375 (%100) | 190 (%51) | 85 (%23) | 36 | 128 | 968 |

“Eşik altında” ile “İlk karar” farkı, aynı turda daha önce kurulan misillemenin ters yönü kapatmasıdır. “≥1 ilk karar veren AI” tohum toplamıdır.

**Kriz dışı (Hiçlik Sürüsü sahnede değil; kriz ayı ve sonrası hariç):** 100/9 K1 binde 5,4 (36 karar / 6.628 çift-ay), K0 4,7 (28 / 5.901); 500/16 K1 5,6 (150 / 26.709), K0 6,3 (169 / 26.850). Kriz dışı oran iki boyutta ve iki kolda aynı bantta; erken (1–60) dönem, ortaya (61–120) göre 100/9'da biraz yüksek (7,4 / 6,0 → 4,3 / 3,8).

**Örnek belirsizliği:** 100/9'da dönem başına 13–18 olay ve 5 tohum var; aynı tohumun içindeki olaylar bağımsız değil (aynı çiftler, aynı mizaçlar). Bu ölçekte güven aralığı uydurulmadı; erken/orta farkı ve K0/K1 farkı tohum değişkenliğinin içinde sayılmalı (tohum başına 1 ile 13 arası ilk karar).

### T3 — Süreler, asimetri, yeniden ambargo

| Boyut | Kol | Tür | n | kapandı | 0 gün | medyan g | p90 g | en çok | açık (sağ sansürlü) | Bitiş |
|---|---|---|---|---|---|---|---|---|---|---|
| 100/9 | K1 | İlk karar | 36 | 11 | 0 | 780 | 1.740 | 1.860 | 25 | BIND 7, AI_LIFT 4 |
| 100/9 | K1 | Misilleme | 31 | 19 | 2 | 30 | 870 | 1.980 | 12 | AI_LIFT 16, BIND 3 |
| 100/9 | K0 | İlk karar | 28 | 6 | 0 | 420 | 2.400 | 2.400 | 22 | BIND 4, AI_LIFT 1, DEATH 1 |
| 100/9 | K0 | Misilleme | 23 | 16 | 2 | 30 | 1.110 | 2.100 | 7 | AI_LIFT 14, BIND 1, DEATH 1 |
| 500/16 | K1 | İlk karar | 746 | 577 | 121 | 90 | 1.440 | 4.770 | 169 | CRISIS_LIFT 508, BIND 45, AI_LIFT 23, DEATH 1 |
| 500/16 | K1 | Misilleme | 284 | 256 | 62 | 30 | 1.020 | 4.530 | 28 | AI_LIFT 131, CRISIS_LIFT 94, BIND 28, DEATH 3 |
| 500/16 | K0 | İlk karar | 1.143 | 933 | 188 | 90 | 720 | 4.950 | 210 | CRISIS_LIFT 804, BIND 101, AI_LIFT 20, DEATH 8 |
| 500/16 | K0 | Misilleme | 431 | 378 | 99 | 30 | 660 | 5.100 | 53 | AI_LIFT 135, CRISIS_LIFT 164, BIND 74, DEATH 5 |

- Medyanlar yalnız kapanmış epizotlardan; 100/9'da ilk kararların %69–79'u kampanya sonunda hâlâ açık (sansürlü), yani gerçek ilk karar süresi tablodakinden uzundur. **İlk kararlar güvenle kalkmıyor:** 100/9'da 64 ilk kararın yalnız 5'i `AI_LIFT` ile kalktı, 11'i ittifak / federasyon bağıyla (`BIND`). Kriz dışında anı sönümü (`yaptirim` fade 0,20 × 0,06 / ay) başlatıcının −40'ın altındaki güvenini eşik+18'e çok yavaş taşır.
- **Asimetri:** ambargolu çift-günlerin 100/9'da %37–42'si, 500/16'da %50–54'ü tek yönlü (misilleme kalkmış, ilk karar sürüyor). Tek yön bile `tradeBlocked` ve `portRight`'ı kapattığından ticaret açısından asimetri günleri tam kesinti günleridir.
- **Yeniden ambargo (aynı yönlü çift):** 100/9'da nadir (K1 2 / 34 çift, önceki epizot `AI_LIFT` ile bitmiş, 150–2.370 gün sonra). 500/16'da çiftlerin yarısından fazlası ≥2 karar aldı (K1 143 / 263, K0 194 / 321); önceki epizodu `CRISIS_LIFT` ile bitenlerin **hepsi tam 30 gün sonra** yeniden kuruldu (K1 509, K0 820). Bu döngü kriz diplomasisinin “ambargolar gevşer” amacına ulaşmadığını ve her turda iki yeni `yaptirim` anısı + iki rel −12 ürettiğini gösteriyor.

### T4 — İlk kararın bağlamı (savaş / Konsey / kaçakçılık / izin / ticaret ayrımı)

| Boyut | Kol | İlk karar | hedef insan | savaşta | parya (taraf) | kaçakçılık açık | kriz | zaten engelliydi | önce pakt | pakt kırıldı | geçerli izin | açık düzenli sözleşme | yolda konvoy | önceki 90 g gerçek teslim | çalışan ticaret |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 100/9 | K1 | 36 | 0 | 1 | 0 | 2 | 0 | 5 | 15 | 15 | 0 | 0 | 0 | 2 | 2 |
| 100/9 | K0 | 28 | 0 | 0 | 0 | 1 | 0 | 4 | 5 | 5 | 0 | 1 | 1 | 1 | 1 |
| 500/16 | K1 | 746 | 0 | 33 | 195 | 183 | 595 | 333 | 142 | 142 | 0 | 3 | 2 | 3 | 3 |
| 500/16 | K0 | 1.143 | 1 | 43 | 227 | 300 | 974 | 510 | 190 | 190 | 0 | 4 | 2 | 8 | 8 |

- **Savaş:** ilk kararların %0–4'ü zaten savaşta olan çiftte; bu çiftlerde ticaret savaşla kapalıydı, ambargo ek kesinti yaratmadı (FAZ B N5).
- **Konsey:** 500/16'da ilk kararların %26 / %20'sinde taraflardan biri paryaydı (çoğunlukla başlatıcı → hedefin yönü zaten `embargoOn`, misilleme yok). Parya ticareti zaten kapatır; bu kararlar ek kesinti değildir. Hedefli `ticAmbargo` / `yaptirim` yasaları `tradeBlocked`'a girmez, ayrı sütunda izlendi ve ikili ambargoyla birleştirilmedi.
- **Zaten engelli:** %14 (100/9) ve %45 (500/16) ilk karar, çift önceden `tradeBlocked` iken verildi (savaş, parya veya ters yön).
- **İzin vadesi:** ilk karar anında hiçbir çiftte geçerli `portTransit` yoktu; “izin bitimi” etkisi doğal veride ayrıştırılacak olay üretmedi.
- **Menzil:** ambargo kodu iki kolda aynı. K1'in 4–5 sıçramalık ağı daha çok çifte ağ bağı / pakt değeri kazandırır; ama ambargoya giren pakt sayısı K1'de 100/9'da 15, K0'da 5 — ayrışma sonrası farklı dünyalarda ölçüldüğünden bu fark menzil etkisi olarak iddia edilmez.

### T6 — Pakt / izin geri dönüş sırası (paktı kıran ilk kararlar)

| Boyut | Kol | Paktı kıran karar | İki yön temizlendi | pakt yeniden | …engel kalkmadan (kaçakçılıkla) | …temizlikten sonra | temizlik → pakt medyan / p90 g | ilk yeni teslim | …kaçakçılık altında | …temizlikten sonra | ilk teslim gün (karar →) | temizlikte izin geçerli |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 100/9 | K1 | 15 | 4 | 10 | 9 (9) | 1 | 30 / 30 | 5 | 3 | 2 | 792–2.492 | 0 |
| 100/9 | K0 | 5 | 0 | 4 | 4 (4) | 0 | — | 2 | 2 | 0 | 77, 980 | 0 |
| 500/16 | K1 | 142 | 103 | 112 | 48 (48) | 64 | 60 / 450 | 11 | 1 | 10 | medyan 1.548 | 0 |
| 500/16 | K0 | 190 | 138 | 150 | 67 (67) | 83 | 60 / 450 | 10 | 9 | 1 | medyan 582 | 0 |

- **Üç başarı ölçüsü ayrı:** (1) izin kullanılabilir — doğal veride izin hiç yoktu; FAZ B'de temizlikle aynı anda döndü. (2) pakt yenilendi — engel kalkmadan kurulan paktların **%100'ü kaçakçılık hattı altında**; temizlikten sonra medyan 60 gün. Ticaret turu pakt notları çok seyrek (`trade-pact-agreed` 1–2 / kol), paktlar çoğunlukla `aiTurn` genel teklifinden ve kaçakçılık hattından geliyor; engelli sözleşme yüzünden atlanan ay (`trade-existing`) 500/16 K1'de 11. (3) **gerçek teslim** — paktı kırılan 352 ilk karardan yalnız 28'inde gözlem içinde yeniden tekil teslim oldu, medyan 1,5–4 yıl sonra; çoğu çiftte başlangıçta çalışan ticaret de yoktu (T4).
- Pakt geri dönüşünde insan oyuncu adına teklif / onay verilmedi; insan hedefe pakt teklifi kampanyada oluşmadı (`trade-pact-player-pending` 0).

### T7 — Güven ve ilişki etkisi

| Boyut | Kol | İlk karar (hedef AI) | hedefin güven düşüşü medyan | hedefin rel düşüşü | misilleme | misillemecinin güveni (misilleme anı) medyan | ambargocunun rel düşüşü (misillemeden) |
|---|---|---|---|---|---|---|---|
| 100/9 | K1 | 36 | 22,1 | 12 | 31 | −33,1 | 12 |
| 100/9 | K0 | 28 | 22,1 | 12 | 23 | −27,3 | 12 |
| 500/16 | K1 | 746 | 9,6 | 12 | 284 | −33,8 | 12 |
| 500/16 | K0 | 1.142 | 9,5 | 12 | 431 | −42,3 | 12 |

500/16'daki küçük medyan düşüş, aynı çifte tekrar tekrar yazılan `yaptirim` anısının üst üste binmesinden (yeni anı eskinin yerini alır / doyum) kaynaklanır.

## 6. FAZ D — ambargocunun KENDİ ithalatı

Yalnız “çalışan ticaret” olayları (olaydan önceki 90 günde iki yönden biri gerçek teslim aldı ya da düzenli sözleşme aktifti). Sayılar **gözlenen tekil teslim makbuzu**dur (`Commerce.finish` `delivered`); karşı-olgusal tahmin yoktur. Hiçbir pencere sağ sansürlü değil.

| Koşu | Ay | a→b (mizaç) | güven a→b / b→a | Ön 90 g hedeften gelen | ambargocudan giden | Son 30 / 90 / 180 g hedeften | Son 90 g tüm ithalat (ön) | Ticaret çarpanı önce → +3 ay | dış bağlantı | lüks ithal | pakt yeniden (gün) | ilk yeni teslim (gün) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| K0 500/123 | 162 | 1→3 (yayılmacı/yayılmacı) | −49,7 / 16,6 | 1; ala 10 | 1 | 0 / 0 / 0 | 0 (1) | 1,894 → 1,625 | 133 → 72 | 0 → 0 | 990 | 1.064 |
| K0 500/123 | 228 | 11→7 (yayılmacı/tüccar) | −71,2 / −52,6 | 1; yiy 57 | 0 | 0 / 0 / 0 | 0 (1) | 1,998 → 1,996 | 288 → 262 | 5 → 5 | 150 | yok |
| K0 500/23 | 135 | 6→10 (yayılmacı/militarist) | −52,9 / −49,9 | 1; tük 16 | 1 | 0 / 0 / 0 | 0 (1) | 1,067 → 0,306 | 20 → 2 | 0 → 0 | 360 | yok |
| K0 500/404 | 107 | 7→9 (militarist/tüccar) | −100 / −100 | 2; ala 30 | 2 | 0 / 1 / 1 | 2 (4) | 1,001 → 1,041 | 18 → 20 | 1 → 1 | 150 | 59 |
| K0 500/404 | 110 | 7→9 | −100 / −100 | 1; ala 15 | 1 | 0 / 0 / 0 | 2 (2) | 1,041 → 1,041 | 20 → 20 | 1 → 2 | 60 | 299 |
| K0 500/404 | 129 | 7→9 | −100 / −100 | 1; ala 16 | 1 | 0 / 0 / 1 | 0 (3) | 1,267 → 1,221 | 33 → 30 | 2 → 2 | 90 | 119 |
| K0 500/404 | 135 | 7→9 | −100 / −100 | 1; ala 16 | 1 | 0 / 0 / 0 | 0 (1) | 1,353 → 1,326 | 39 → 37 | 2 → 2 | 180 | yok |
| K0 500/42 | 201 | 1→11 (yayılmacı/yayılmacı) | −68,1 / −100 | 1; yiy 14 | 1 | 0 / 1 / 1 | 1 (1) | 0,922 → 1,048 | 5 → 9 | 0 → 0 | 30 | 48 |
| K0 100/123 | 45 | 3→6 (yayılmacı/tüccar) | −40,4 / 21 | 1; tük 16 | 1 | 0 / 1 / 1 | 1 (1) | 0,323 → 0,326 | 2 → 2 | 0 → 0 | 60 | 77 |
| K1 500/404 | 86 | 7→9 (militarist/tüccar) | −100 / −75,7 | 1; ala 16 | 1 | 0 / 0 / 1 | 1 (2) | 0,869 → 0,580 | 16 → 9 | 0 → 0 | 90 | 165 |
| K1 500/404 | 101 | 7→9 | −100 / −100 | 1; tük 16 | 1 | 0 / 0 / 0 | 1 (2) | 1,015 → 0,693 | 20 → 9 | 0 → 1 | 90 | 195 |
| K1 500/42 | 73 | 10→13 (kriminal/pasifist) | −40,8 / −28,8 | 1; min 16 | 1 | 0 / 0 / 0 | 0 (2) | 1,474 → 0,837 | 33 → 4 | 0 → 0 | 960 | yok |
| K1 100/123 | 36 | 3→6 (yayılmacı/tüccar) | −44,9 / 19,5 | 2; ene 32 | 2 | 0 / 0 / 0 | 0 (2) | 0,372 → 0,219 | 5 → 1 | 0 → 0 | 1.320 | 1.697 |
| K1 100/123 | 91 | 7→9 (militarist/kriminal) | −52,1 / −56 | 2; ala 32 | 2 | 0 / 0 / 0 | 0 (3) | 1,221 → 0,329 | 34 → 5 | 4 → 1 | 90 | yok |

Okuma:
1. **Ambargocunun kesilen ithalatı küçük ve gözlenen:** 14 olayın tamamında olaydan sonraki 30 günde hedeften gelen teslim 0 (önce 1–2 sevkiyat, 10–57 birim). 90 / 180 günde 3–5 olayda kaçakçılık veya yeniden pakt ile 1 teslim döndü. Tek kayıp makbuzu: K0 500/404'te bir konvoyun yağmalanması (`raided`, min 16) — ambargoyla değil korsanla. Yolda `blocked` kalıp 180 günde yok olan ambargo kargosu doğal veride gözlenmedi.
2. **Enerji:** yalnız bir olayda (K1 100/123 ay 36) hedeften enerji geliyordu (2 sevkiyat, 32 birim / 90 gün); sonra 0.
3. **Ağ geliri / lüks:** ticaret çarpanı ve dış bağlantı bazı olaylarda %30–75 düştü, lüks ithalat 4 → 1 (K1 100/123 ay 91). Bu sütunlar ambargocunun tüm ağını gösterir; aynı ayda başka ambargolar (karşılıklı misilleme dahil), kriz, savaş ve hedefin kendi yeni ambargoları da ağı değiştirir. **Nedensel pay ayrıştırılamadı**; tahmini aralık da verilmedi.
4. **Misillemenin marjinal etkisi:** ilk karar zaten `tradeBlocked`'ı açtığı ve paktı iki yönde kırdığı için misillemenin ek kargo etkisi sıfırdır; ek etkisi yalnız ilişkiseldir (başlatıcıya `yaptirim` anısı ve rel −12) ve ilk karar kalktıktan sonra tek yönlü engel olarak sürebilmesidir (asimetri).
5. **Kim kaybediyor?** Ambargocunun “kendi” ithalat kaybı doğal oyunda çok seyrek; kayıp çoğunlukla zaten ticaret yapmayan çiftlerde oluşan **gelecek ticaret seçeneğinin** (pakt + ağ bağı) silinmesidir. Bunun parasal değeri karşı-olgusal olduğundan bu raporda verilmedi.

## 7. Belirsizlik ve sınırlar

- K0 ↔ K1 yalnız ayrışma ayına kadar eşlenmiş; sonrası iki ayrı dünya. Ham sayı farkları (ör. 500/16 121–240 K0 1.075 vs K1 686 ilk karar) kriz sonrası yeniden ambargo döngüsünün koşuya göre değişen yoğunluğundan gelir; menzil kanıtı sayılmaz.
- 100/9 erken ve orta dönemde dönem başına 13–18 olay; tohumlar arası yayılım 1–13. Bootstrap / güven aralığı verilmedi (yeterli bağımsız örnek yok).
- İlk karar süreleri sağ sansürlü (100/9'da %69–79 açık). Medyanlar yalnız kapanmış epizotlardan; gerçek süre daha uzun.
- “Çalışan ticaret” örneği 14 olay; FAZ D sonuçları vaka listesidir, oran değildir.
- FAZ B'de güven ve izin zorlandı; bu sonuçlar yalnız mekanik doğruluktur, doğal sıklık değildir.
- Kaçakçılık hattının kim tarafından ve neden açıldığı (AI casus operasyonu `ambargoKir`) bu görevde ayrıca sayılmadı; yalnız pakt / teslim anındaki durum okundu.

## 8. Kanıt güvenilirliği (gözlemci ↔ çıplak, tekrar)

| Denetim | Koşu | Ay | Başlangıç Save8 / RNG | Ay ay Save8 SHA-256 + RNG | Olay günlükleri (ev, ep, pact, pactBreak, fin, disp, notes, scan) SHA |
|---|---|---|---|---|---|
| gözlemci ↔ çıplak | K1 100/9 tohum 11 | 120 | eşit | 120 / 120 eşit | — |
| gözlemci ↔ çıplak | K0 100/9 tohum 11 | 120 | eşit | 120 / 120 eşit | — |
| gözlemci ↔ çıplak | K1 500/16 tohum 42 (krizli, ay 171) | 240 | eşit | 240 / 240 eşit | — |
| gözlemci ↔ çıplak | K0 500/16 tohum 42 (krizli) | 240 | eşit | 240 / 240 eşit | — |
| gözlemci ↔ çıplak | K1 500/16 tohum 11 (ek krizli tohum, ay 178) | 240 | eşit | 240 / 240 eşit | — |
| tekrar (R/R) | K1 100/9 tohum 11 | 120 | eşit | 120 / 120 eşit | 8 / 8 eşit |
| tekrar (R/R) | K1 100/9 tohum 23 | 120 | eşit | 120 / 120 eşit | 8 / 8 eşit |
| tekrar (R/R) | K1 500/16 tohum 42 | 240 | eşit | 240 / 240 eşit | 8 / 8 eşit |
| tekrar (R/R) | K1 500/16 tohum 123 | 240 | eşit | 240 / 240 eşit | 8 / 8 eşit |

Gözlemci oyunun Save8 baytlarını ve RNG akışını hiçbir ayda değiştirmedi; aynı gözlemcili koşu iki kez çalıştırıldığında hem dünya hem olay sırası birebir aynı. Doğal ve zorlanmış veri ayrı araçlarda (kampanya.cjs doğal, ikili.cjs zorlanmış) ve ayrı tablolarda. K0 / K1 aynı gözlemci, aynı makine, aynı zaman ufukları. CPU: koşular 4 paralel işle yük altında koşturuldu (çıplak / gözlemcili oranı 0,90–0,95, yani gözlemcili koşu daha hızlı göründü); bu sayılar gözlemci maliyeti ölçümü değildir, ayrı performans ölçümü yapılmadı.

## 9. Tasarım seçenekleri (yalnız rapor; UYGULANMADI, karar kullanıcıda)

- Misilleme için hedefin kendi güveninin de bir eşiği geçmesi (ör. eşik+18'in altında olması) — bugünkü %100 otomatik misillemeyi ve 30 günlük “boş” misillemeleri azaltır.
- `setEmbargo`'nun paktı yalnız ambargo koyan tarafta değil iki yönde kırması bilinçli mi? Kalkınca paktın (süreli) kendiliğinden geri gelmesi veya ticaret turunun `blocked` sözleşmeyi “mevcut” saymaması.
- Kriz kaldırmasından sonra 30 günlük yeniden ambargo döngüsü: kaldırma anında başlatıcının ilgili `yaptirim` anılarını gevşetmek veya yeniden kurulumu kriz süresince bastırmak.
- Kaçakçılık hattında `portRight`'ın kapalı kalması ile `tradeBlocked`'ın açık olması arasındaki tutarsızlık (FAZ B N6).

Hiçbiri uygulanmadı; eşikler, bekleme süreleri, misilleme ve ekonomi hesapları aynı.

## 10. Kabul kararları

| Karar | Durum | Gerekçe |
|---|---|---|
| A — Mekanik kök | TAMAM | İlk karar ve misilleme ayrı sınıflandı (§2–4); misillemenin hedef eşiğini sormadığı 6 çiftte ve doğal 769 misillemede doğrulandı; ittifak / federasyon / parya / savaş / kaçakçılık / insan hedef negatif kontrolleri ayrı. |
| B — Sıklık | TAMAM (örnek sınırı açık) | Erken / orta, iki boyut, iki kol: ilk karar / uygun çift-ay, misilleme oranı, asimetri, süre, kapanış, yeniden ambargo. 100/9 örneği küçük; güven aralığı uydurulmadı. |
| C — İzin / aylık pakt | TAMAM | İzin kaydı korunur, iki yön temizlenene dek `portRight` kapalı, pakt iki yönde kırılır, yeni pakt gerekir; geri dönüş yolları (ticaret turu / aiTurn / kaçakçılık) ve ilk gerçek teslim ayrı. Doğal veride izinli ambargo çifti yok (0 / 1.953). |
| D — Ambargocunun bedeli | KISMEN | Gözlenen ithalat kaybı 14 olayda listelendi; ağ / lüks düşüşünün nedensel payı ayrıştırılamadı (karşı-olgusal yasak). |
| E — Kanıt güvenilirliği | TAMAM | §8. |
| F — Yetki | TAMAM | Oyun kodu, eşik, UI, Save8, protokol, sürüm, Render, main, ücret değişikliği sıfır (§12). |

## 11. PASS / FAIL / NOT RUN

| Denetim | Sonuç |
|---|---|
| FAZ B iki devletli kontrol K1 (3 tohum) / K0 (3 tohum; tohum 11'de uygun çift yok) | PASS (mekanik beklenenle tutarlı) |
| Doğal kampanya 20 koşu (2 boyut × 5 tohum × 2 kol), hedef ayları | PASS (hepsi tamamlandı) |
| Gözlemci ↔ çıplak (100/9 tohum 11 K1 ve K0; 500/16 tohum 42 K1 ve K0, krizli; 500/16 tohum 11 K1, krizli) | PASS (5/5, her ay Save8 + RNG eşit) |
| Tekrar R/R (100/9 tohum 11, 23; 500/16 tohum 42, 123; K1) | PASS (4/4, her ay Save8 + RNG + 8 olay günlüğü eşit) |
| K0 ↔ K1 başlangıç eşitliği ve ilk ayrışma ayı (10 tohum-boyut) | PASS (başlangıç eşit; ayrışma ayları §5) |
| K1@3 ≡ K0 (menzil aracı; 100/9 26 ay, 500/16 40 ay) | RNG her ayda eşit; Save8 100/9 tohum 42 ay 20–22'de geçici farklı (ay 23'te yeniden eşit) — not edildi, incelenmedi |
| Tam Node (`node tests/run-all.js`) | NOT RUN — bu görev salt okunur; son tam koşu PR #97 kanıtında (`reports/codex/TICARET-MENZIL-3TEN5E0-SONUC.md`, K1 `3023a49`: FAIL kümesi K0 ile aynı). Yeni PASS iddiası yok. |
| Chromium / MP tarayıcı testleri | NOT RUN — aynı gerekçe; son kanıt PR #97 raporunda. |
| Fiziksel Android, gerçek internet, canlı Render | NOT RUN |
| Performans | Ölçülmedi; gözlemcili 500/16 koşusu yük altında 413–669 s CPU (240 ay); çıplak / gözlemcili kıyası §8'de, performans kanıtı değildir. PR #97'deki CPU riskleri açık. |

## 12. Değişen dosyalar ve SHA

Başlangıç: `cb604ad5d73eb0161703aa3aff74275c5f9ef7d4`. Son SHA: PR başlığındaki HEAD (bu raporu içeren commit).

`git diff --name-only cb604ad..HEAD`:

```
CODEX-SON-RAPOR.md
reports/codex/AI-OTOMATIK-AMBARGO-OLCUM0-DEVIR.md
reports/codex/AI-OTOMATIK-AMBARGO-OLCUM0-SONUC.md
reports/codex/evidence/ai-otomatik-ambargo-olcum0/BENIOKU.md
reports/codex/evidence/ai-otomatik-ambargo-olcum0/esdeger/esd.sh.txt
reports/codex/evidence/ai-otomatik-ambargo-olcum0/esdeger/esdeger-ham.tgz
reports/codex/evidence/ai-otomatik-ambargo-olcum0/esdeger/esdeger.json
reports/codex/evidence/ai-otomatik-ambargo-olcum0/ikili/ikili-K0.json
reports/codex/evidence/ai-otomatik-ambargo-olcum0/ikili/ikili-K0.log
reports/codex/evidence/ai-otomatik-ambargo-olcum0/ikili/ikili-K1.json
reports/codex/evidence/ai-otomatik-ambargo-olcum0/ikili/ikili-K1.log
reports/codex/evidence/ai-otomatik-ambargo-olcum0/ikili/ikili-ozet.md
reports/codex/evidence/ai-otomatik-ambargo-olcum0/kampanya/analiz.json.gz
reports/codex/evidence/ai-otomatik-ambargo-olcum0/kampanya/args.txt
reports/codex/evidence/ai-otomatik-ambargo-olcum0/kampanya/kampanya-ham.tgz
reports/codex/evidence/ai-otomatik-ambargo-olcum0/kampanya/pakt-kacakcilik.json
reports/codex/evidence/ai-otomatik-ambargo-olcum0/kampanya/tablolar-T1-T7.md
reports/codex/evidence/ai-otomatik-ambargo-olcum0/menzil/s500.json.gz
reports/codex/evidence/ai-otomatik-ambargo-olcum0/menzil/s500.log
reports/codex/evidence/ai-otomatik-ambargo-olcum0/menzil/ulu.json.gz
reports/codex/evidence/ai-otomatik-ambargo-olcum0/menzil/ulu.log
research/ai-otomatik-ambargo-olcum0/analiz.cjs
research/ai-otomatik-ambargo-olcum0/esdeger.cjs
research/ai-otomatik-ambargo-olcum0/gozlem.js
research/ai-otomatik-ambargo-olcum0/ikili-ozet.cjs
research/ai-otomatik-ambargo-olcum0/ikili.cjs
research/ai-otomatik-ambargo-olcum0/kampanya.cjs
research/ai-otomatik-ambargo-olcum0/kampanya.sh
research/ai-otomatik-ambargo-olcum0/ozet.cjs
research/ai-otomatik-ambargo-olcum0/pakt-kacakcilik.cjs
```

Oyun kodu (19 çalışma zamanı dosyası), `tests/`, `RELEASE-MANIFEST.json`, `releases/`, `research/mp6`, Save8 biçimi ve MP aynası değişmedi. `CODEX-SON-RAPOR.md`'ye yalnız bağlantı satırı eklendi.

[Devir](AI-OTOMATIK-AMBARGO-OLCUM0-DEVIR.md) · [Ham kanıtlar](evidence/ai-otomatik-ambargo-olcum0/)
