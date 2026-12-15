# SON-DÜZELTME-TİCARET5A · Parça 5A — Doğal normal ticaret hacmi: gerçek darboğaz ve 5B dar tasarımı

Görev belgesi `SON-DUZELTME-TICARET5A.md` (`claude/stars-son-duzeltme-ticaret5a-gorev`). K0 = PR #126
`claude/stars-son-duzeltme-uyari-grup0` @ `7bd89bf86f2f36c1456096c0a016829cceafd732`. Araştırma dalı
`claude/stars-son-duzeltme-ticaret5a`; A `1b76acbe`, B `6e9088dc`, teslim commit'i bu raporu içerir. Taslak PR #126 dalına.

**Yalnız araştırma.** 19 çalışma zamanı dosyası ve `RELEASE-MANIFEST.json` K0 ile birebir (`git diff --stat 7bd89bf8 -- …` boş),
`verify-release` DOĞRULANDI (19 dosya, build 96h10p58m2). Save8 v8 / MP paket 4 / protokol 1 aynı. ZIP / main / Render / ücretli
iş yok. 5B'ye geçilmedi.

## 1. Yöntem

1. **Kaynak envanteri** (`evidence/son-duzeltme-ticaret5a/a/ENVANTER.md`): ikili AI–AI, AI→insan, borsa ilan / teklif / aylık,
   sözleşme → sevk → konvoy → teslim, hızlı borsa, stratejik; her sınırın satırı ve olgun dünyada bağlayıp bağlamadığı.
2. **Olgun kayıt envanteri** (`research/son-duzeltme-ticaret5a/kayit-envanter.cjs` → `a/kayit-envanter.json`): #119 doğal
   kampanyasının 5 son kaydı (100 sistem t11 / t123 / t404 ay 240; 500 sistem t123 / t404 ay 300) dünya ilerletilmeden okundu.
3. **Kısa doğal devam** (`gozlem.cjs`, `kos.sh`, `ozet.cjs` → `b/`): aynı 5 kayıttan K0 kökünde 100 sistem 24 ay, 500 sistem 12 ay;
   gerçek gün adımı (teknik-kabul0 kampanyasıyla aynı). Gözlemci işlevleri sarar, aynı argümanla çağırır, sayaçlar G dışında, RNG
   çekmez. Karşı-olgusal miktarlar salt aritmetiktir (dünyaya yazılmaz) — **denge kanıtı değildir**.
4. **Gözlemci A/A:** `OBS=0` ↔ `OBS=1` ay ay Save8 SHA + `RND_STATE`.

Kontrollü fikstür kullanılmadı; ama 12–24 aylık devam "doğal uzun kampanya" sayılmaz (bkz. §6).

## 2. Kod düzeyinde zincir ve sınırlar (A)

| Yol | Hacim kuralı | Not |
|---|---|---|
| İkili AI–AI navlun (`aiTerms` 983) | sefer `min(16, hat, ihraç·dönem, stok−rezerv)`, ödeme oranla; dönem 30–180 gün; aylık hız v·30/dönem | **Miktar alıcı ihtiyacına bağlı değil** (ihtiyaç yalnız puanda) |
| Aday kapısı (`aiOpportunityTick` 1149) | `ihraç≥1 ∧ alıcı need>0`; siyaset (savaş / temas / ambargo); liman; 96 ortak rota bütçesi; çift başına tek sözleşme; 60/120/180 gün bekleme; galaksi geneli `created>=4` | sözleşme SAYISINI belirler |
| AI→insan (`aiPlayerTerms` 1024) | `min(8, hat, ihraç)` / ödeme ≤6 | 16'dan bağımsız |
| Borsa (`boardAiTick`, `boardCfg`) | ≤1000 normal / ≤12 stratejik; AI alım 5–300, satış ≤400 / ihraç·0,8; hat kapasitesine iner; ETA ≤150 | yalnız Konsey `borsaKur` ile açık |
| Sevk (`dispatch` 452) | önceki karşılıklı konvoy bitmeden yeni sefer yok (455); 30 günlük hat kapasitesi; >100 paket bölünür; yükte stok düşer | |
| Hızlı borsa (`marketTrade`) | %8 komisyon (yok olur), tek işlem ≤1000, 30 günde değer ≤1800; AI yalnız acil açıkta | değişmez |
| Stratejik | tamsayı ≤12, yakıt enerjisi | değişmez |

## 3. Olgun kayıtlar (A)

| Kayıt | AI | Borsa | AI–AI sefer p50/p95/max (n, =16) | Aylık hız p50/p95/max | Açık sözleşme | En iyi hat kapasitesi p50/p95/max (ticarete açık çift / tüm) |
|---|---|---|---|---|---|---|
| 100 t11 ay240 | 9 | kapalı | 15,9/16/16 (172, 52) | 4/8/16 | 4 | 65/98/102 (20/36) |
| 100 t123 ay240 | 11 | kapalı | 15,7/16/16 (148, 37) | 4/12,4/16 | 1 | 65/105/112 (44/55) |
| 100 t404 ay240 | 10 | kapalı | 15,9/16/16 (64, 13) | 4/11,8/16 | 1 | 58/86/109 (21/45) |
| 500 t123 ay300 | 17 | açık | 15,9/16/16 (46, 15) | 6,6/15,6/15,9 | 5 | 114/165/174 (62/136) |
| 500 t404 ay300 | 17 | kapalı | 15,8/16/16 (106, 27) | 3,2/7,4/8 | 0 | 130/170/179 (90/136) |

500 t123 borsa bacakları sefer 9/48/54 (≥20: 24, ≥50: 2, ≥100: 0). Olgun AI'larda ihtiyacı >0 olan AI kaynak başına 0–6, en
büyük aylık ihtiyaç 0–52; gelir p50 enerji 382–5089, mineral 122–1133 /ay. Devlet ölçeğine göre: ≤5 koloni AI'larda ihtiyaç>0
satırı 25/120 (en çok 51,9), 6–15 kolonide 9/100, >15 kolonide 3/100 (`b/OLCUM.md` §7).

## 4. Doğal devam ölçümü (B)

| Kayıt | Ay | aiTerms çağrı / terim | Sefer p50/p95/max | =16 | Bağlayıcı | İhtiyaç·dönem p50/p95/max | İhtiyaç>16 terim | Yeni sözleşme/ay p50/max | Açık p50/max | Yolda konvoy p50/max |
|---|---|---|---|---|---|---|---|---|---|---|
| 100 t11 | 24 | 26 / 14 | 15,7/16/16 | 6 | t16 28/28 | 7,6/22,5/31,5 | 3 | 0/3 | 4/7 | 6/10 |
| 100 t123 | 24 | 36 / 36 | 16/16/16 | 35 | t16 71/72 | 20,5/67,5/69 | 31 | 0/2 | 1/6 | 4/12 |
| 100 t404 | 24 | 20 / 20 | 16/16/16 | 17 | t16 40/40 | 16,5/41,2/58,7 | 10 | 0/2 | 2/2 | 3/5 |
| 500 t123 | 12 | 9 / 8 | 13,4/16/16 | 3 | t16 16/16 | 20/44,6/44,6 | 5 | 2/5 | 7/12 | 13/15 |
| 500 t404 | 12 | 4 / 3 | 16/16/16 | 3 | t16 6/6 | 7,6/13,1/13,1 | 0 | 0/1 | 0/1 | 1/2 |

- **Ret tanıları** (ay içi tekil a,b,kod): `trade-political` 174–756, `trade-no-supply-demand` 97–786, `trade-route-budget`
  110–540, `trade-no-port` 89–209, `trade-no-contact` 60–111, `trade-existing` 29–62; imza 1–8. `created>=4` kesintisi 5 koşuda
  0 ay (aç kalan AI 0).
- **Sevk:** `bekliyor: Önceki karşılıklı sefer tamamlanıyor` bekleme-günü / yükleme 61/38 (t11), 189/11 (t123), 580/51
  (500 t123); hat kapasitesi / 256 konvoy beklemesi hiç görülmedi.
- **Kapanış:** süre doldu 0–12, iptal 0 (24 / 12 ayda).
- **Kaynak başına** yüklenen / teslim / kayıp ve terim kaynağı `b/OLCUM.md` §5; enerji ödeme bacağında en sık (100 t123 terimlerin
  22/36'sı enerji verir). Negatif enerjili AI en çok 0–2, AI toplam enerji geliri ilk→son değişimi küçük.
- **Korunum:** her ay her kaynakta `yüklenen − teslim − kayıp − yolda = 0` (5 / 5 koşu); 5 olgun kayıtta da 0.
- **A/A:** 100 t11 (24 ay), 100 t404 (24 ay), 500 t123 (12 ay) Save8 + RNG ay ay birebir — **PASS 3/3**. 500 t123 koşu süresi
  gözlemcili 292 s, gözlemcisiz 297 s (paralel yük; gözlemci maliyeti gürültü içinde).

## 5. Kök neden

1. **Ana darboğaz sözleşme oluşumudur, 16 değil.** 24 ayda 100 sistemde 14–36, 500 sistemde 12 ayda 3–8 terim; yeni sözleşme p50
   0–2/ay. Terimi engelleyenler siyaset (savaş / ambargo / temas), talep yokluğu (`need>0` kapısı — olgun AI'larda ihtiyaç nadir),
   96'lık ortak rota bütçesi ve liman eksikliği. Bunlar ayrı tasarım kararlarıdır; 5A'da öneri olarak devirde.
2. **Sözleşme oluştuğunda 16 gerçekten bağlıyor.** Bağlayıcı bileşen neredeyse hep sabit tavan (hat / ihraç / rezerv değil); alıcı
   ihtiyacı·dönem 16'yı 100 t123'te 31/36, 100 t404'te 10/20, 500 t123'te 5/8 terimde aşıyor (100 t11 3/14, 500 t404 0/3). Bu,
   #115'in yeni oyun 120 ay probunun (155 terimden 1) olgun dünyada geçerli olmadığını gösterir: olgun dünyada açıklar büyüyor.
3. **Tavanı körlemesine yükseltmek yanlış:** miktar ihtiyaca bağlı olmadığı için T32 / T64 / aylık hız / tavansız, terimlerin
   çoğunda ihtiyacın %25 üstüne çıkıyor (24 ayda 34–468 fazla birim); talep olmayan yere hacim üretir.
4. **≥100 doğal sefer:** K0'da da hiçbir karşı-olgusal seçenekte de görülmedi (en çok tavansız 88). 100+ hedefi bu ekonomide
   anlamlı değil; üretilmedi.
5. **Enerji:** ticaret enerji yaratmıyor (normal navlunda yakıt yok, ağ üretimi `yield=0`, korunum 0); enerji ödeme aracı ve fren
   `aiBalance` rezervi + ihraç payıdır — 5B bunlara dokunmamalı.

## 6. 5B önerisi (KOŞULLU — tek ve dar)

Ayrıntı ve sözde kod `evidence/son-duzeltme-ticaret5a/b/TASARIM-5B.md`. Yalnız `aiTerms` `maxA/maxB` satırında 16 yerine anlaşma
düzeyinde ihtiyaç bağlı sınır:

```
unmet(S,r)  = sonlu ve >0 ise S[r].need − S[r].incoming, değilse 0
needAmt     = max(unmet(B,r)·dönem/30, unmet(A,q)·dönem/30 / oran)
X           = min(96, max(16, ceil(1,25 · needAmt)))
maxA        = min(X,      hat, A ihraç·dönem, A stok−rezerv)
maxB        = min(X·oran, hat, B ihraç·dönem, B stok−rezerv)
```

| Seçenek | Sefer p50 / p95 / max (5 koşu) | İhtiyaç üstü fazla | Karar |
|---|---|---|---|
| T32 / T64 sabit | 27–54 / 32–64 / 64 | 3–24 terim, 34–461 birim | RED |
| C aylık hız 16/ay | 32–41 / 53–88 / 88 | 3–23 terim, 97–436 birim | RED |
| Dleg (bacak başına ihtiyaç) | 13,4–16 / 16–27 / 44 | 0 | RED: ödeme tarafındaki ihtiyacı görmez |
| **D anlaşma düzeyi** | 16–26 / 17–51 / 17–53 | yalnız ceil / %25 payı (1–20 terim, 1–13 birim) | **KOŞULLU ÖNERİ** |

D toplam AI–AI sefer hacmini K0'a göre 1,02× (500 t404) – 1,87× (100 t123) yapar; 96'ya hiç ulaşmadı. Sınır gerekçeleri:
satıcı fazlası / rezerv / mevcut taahhüt aynı formüllerle; alıcının karşılanmamış ihtiyacı (`incoming` düşülerek çift taahhüt
önlenir) ve ödeme gücü karşı bacağın kendi sınırlarıyla; lojistik `cap` + `legGate` + `dispatch` aynen; küçük devlet 16'nın altına
düşmez; 96 < 100 konvoy paketi (konvoy / CPU artmaz); 0 / negatif / NaN → 16 (K0). Sözleşme sayısını belirleyen kapılar (aday,
bekleme, `created>=4`, tek sözleşme, bütçe), `aiPlayerTerms`, borsa, hızlı borsa, stratejik, R1 ve `aiBalance` değişmez.

**Neden koşullu:** etki salt aritmetik; gerçek kararda büyük teklif `aiValue` / `dealQuote` kabulünü, iptali ve rezerv baskısını
değiştirebilir. Ayrıca 16'yı gevşetmek toplam ticareti en çok ~2× artırır; asıl darboğaz (sözleşme oluşumu) yerinde kalır. 5B
"hacim sorunu çözüldü" demeden önce §7'deki doğal ölçütü geçmeli.

## 7. 5B kabul planı (ayrı ölçütler)

1. **Bilinçli kural farkı (K0 ↔ aday):** hedefli Node testi — ihtiyaç 40/ay alıcı + fazlalı satıcı → K0 16, aday
   `min(96, ceil(1,25·ihtiyaç·dönem), hat, ihraç, rezerv)`; ihtiyaç 0 → aday terimi K0 ile birebir; NaN / negatif → 16; `incoming`
   düşümü; ödeme gücü sınırı; 96 tavanı.
2. **Eşdeğerlik:** ihtiyacın 16'yı aşmadığı dünyada (ör. 500 t404 12 ay) K0 ↔ aday Save8 / RNG ay ay birebir; diğerlerinde ilk
   farkın ilk etkilenen aiTerms terimiyle başladığı. N / R / R2 (kaydet → yükle → devam) aday içinde birebir.
3. **Doğal kabul:** aynı 5 kayıttan 24 ay (100) / 12 ay (500) — sefer dağılımı, ihtiyaç üstü fazla, iptal / teslim,
   `trade-review-cancel`, korunum 0, negatif enerjili AI ve sözleşme sayısı K0 + tek RNG çekimli plasebo bandında.
4. **MP:** host yetkili (kural yalnız host'ta), yeni ağ / Save8 alanı yok; `MP8_SCEN=TA` / `TR` + misafir aynasında v>16
   sözleşmenin aynı göründüğü.
5. **CPU:** `perf-abba.cjs` 100/9 ve 500/16 ABBA + A/A, p95 ≤ +%2.

## 8. Madde durumu

| Madde | Durum | Not |
|---|---|---|
| A1 sınır envanteri ve zincir | PASS | §2, `a/ENVANTER.md` |
| A2 önceki iddiaların doğrulanması (#119 16 / 59 / ≥100 yok; #112 kontrollü 50/100/150; #115) | PASS | #112 kontrollü sayılar doğal sonuç sayılmadı; #115 "1/155" olgun dünyada geçerli değil (§5.2) |
| A3 beş kaynak ayrı, özel materyal / hızlı borsa korunur, enerji yaratmıyor | PASS | korunum 0 (5 kayıt + 5 devam) |
| B4 olgun kayıt + kısa doğal devam + gözlemci A/A | PASS (kısa) | 12–24 ay; uzun kampanya NOT RUN (görev gerektirmedi) |
| B5 tek dar dinamik öneri, 2–3 alternatif | KISMEN | öneri KOŞULLU (salt aritmetik) |
| B6 kabul / MP / CPU planı | PASS (plan) | uygulama 5B |
| **Madde 40 (doğal normal ticaret hacmi)** | **AÇIK (koşullu)** | araştırma kapatmaz; ana darboğaz sözleşme oluşumu |
| 41 / 43 / 44 / 45 | değişmedi | otomatik kapanmaz |

Testler: çalışma zamanı değişmediği için Node / Chromium / MP paketleri **NOT RUN** (gerekmedi). `verify-release` PASS. Uzun doğal
kampanya, MP tarayıcı matrisi, eski 42 kayıt, fiziksel cihaz **NOT RUN**.

## 9. GitHub

Dal `claude/stars-son-duzeltme-ticaret5a` (taban `7bd89bf8`), taslak PR #126 dalına. Main / Render / force-push yok.
