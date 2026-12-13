# UZAY-ALTYAPI.0 — B: uzay yapıları denetimi (madde 6–8)

Kaynak: `main.js` STRUCTS / structAllowed / rebuildStructIndex / structDefense / territoryOwnerSet / isSupplyNode, `economy.js`
gelir sırası, `commerce.js` istasyon kuralı, `ai.js` aiPickStruct / aiConstructionCandidate. Doğal sayılar:
`research/uzay-altyapi0/altyapi-kampanya.cjs` (salt okunur; 12 ayda Save8/RNG gözlemcisiz koşuyla aynı), çalışma ağacı A4 adayı,
özel materyaller açık. Ölçek ulu/9 AI × tohum 11 / 404 / 123 × 120 ay ve 500/16 AI × tohum 11 / 404 × 60 ay.

## 1. Bedel / bakım / etki (1 / 12 / 60 ay)

Etki taban değerdir; "devlet çarpanı yok" yapı gelirinin `inc.ara *= 1+araMul` adımından SONRA eklendiğini gösterir.

| Yapı | Bedel (min/ala) | Süre | Bakım | Gerçek etki | 1 ay | 12 ay | 60 ay |
|---|---|---|---|---|---|---|---|
| Derin Gözlemevi | 360/90 | 12 ay | −3 enerji | +10 bilim | +10 bilim / −3 ene | +120 / −36 | +600 / −180 |
| Madencilik İstasyonu | 220/40 | 8 ay | — | +7 mineral (Maden Loncası ×1,2, Yıldız Yiyen ×0,4) | +7 | +84 | +420 (geri dönüş ≈ 31 ay, yalnız mineral) |
| Araştırma İstasyonu | 250/50 | 9 ay | — | +6 bilim, çarpansız | +6 | +72 | +360 |
| Hiper Röle | 300/80 | 10 ay | — | devletin BÜTÜN filolarına +0,40 hız (eklemeli); yığılmaz | süre ×1/1,4 (bonus yoksa) | aynı | aynı |
| Sınır Karakolu | 180/30 | 6 ay | — | sahipsiz sistemi sahiplenir; Kale doktrini −%40 bedel | sahiplik | — | — |
| Savunma Platformu | 260/110 | 8 ay | — | +220 sistem savunması | +220 | +220 | +220 |
| Ticaret İstasyonu | 280/60 | 9 ay | — | konvoy uç / aktarma limanı; aktarmalı rotada uç başına +8 kapasite | — | — | — |
| Sensör Dizisi | 240/70 | 8 ay | — | yalnız ileri ikmal noktası (her yapı gibi); görüş / casus etkisi YOK | 0 | 0 | 0 |
| Tersane Halkası | 420/160 | 12 ay | — | kolonisiz gemi yuvası | yuva | — | — |
| Yıldız Kapısı | 900/380 | 20 ay | — | sahiplenilmiş iki izinli kapı arası 0,1 rota | — | — | — |
| Panoptikon | 1400/520/600 bilim | 26 ay | — | uzak sisteme kilit, 2 sıçrama canlı görüş | — | — | — |
| Dyson Küresi | 1800/700 | 30 ay | — | +45 enerji | +45 | +540 | +2700 |
| Nötroniyum Kalkan Platformu | 300/135 + 4 neu | 10 ay | — | +300 savunma | +300 | +300 | +300 |
| Özel materyal yörünge tesisleri (8) | 150–270 / 30–65 | 6–10 ay | 4–8 enerji (+2 yiyecek Biyomadde) | 0,5–1,5 materyal/ay | rate | 12×rate | 60×rate |

## 2. Doğal kullanım (AI, kurulu sayı: 12. ay / 60. ay / son ay)

| Yapı | ulu-11 | ulu-404 | ulu-123 | s500-11 | s500-404 |
|---|---|---|---|---|---|
| Araştırma İstasyonu | 0/2/15 | 1/5/19 | 0/4/24 | 2/18/18 | 0/22/22 |
| Sınır Karakolu | 1/8/24 | 1/3/15 | 2/10/30 | 5/29/29 | 2/24/24 |
| Madencilik İstasyonu | 2/4/9 | 2/5/8 | 1/3/11 | 2/13/13 | 5/15/15 |
| Ticaret İstasyonu | 0/0/5 | 0/0/7 | 0/3/7 | 0 | 0 |
| Sensör Dizisi | 0/0/5 | 0/0/2 | 0/0/7 | 0 | 0/2/2 |
| Hiper Röle | 0/0/1 | 0 | 0/1/3 (3 ayrı devlet) | 0 | 0 |
| Savunma Platformu | 0 | 0/0/1 | 0 | 0 | 0 |
| Kuantum / Aether / Plazma yörünge | 1 / 2 / 2 | 1 / 1 / 0 | 2 / 1 / 2 | 1 / 0 / 1 | 0 / 0 / 1 |
| Yıldız Kapısı, Panoptikon, Dyson, Tersane Halkası, Derin Gözlemevi, Nötroniyum Kalkanı, beş A4 yapısı | 0 | 0 | 0 | 0 | 0 |

Ikinci (gereksiz) röle: 0. Ölü / tek kapı: 0 (kapı hiç kurulmadı).

## 3. Bulgular

1. **Sensör Dizisi etkisiz (açıklama yanlıştı).** `rebuildStructIndex` `b.sensor++` sayar, hiçbir kod okumaz; görüş
   (`updateVision`, `nativeSensorVision`) yalnız sahip olunan sistem + filo + `mods.sensor`. Casus kodu `mods.sensor` okur.
   Yapı yalnız `isSupplyNode` "kendi uzay yapısı ileri üs" kuralıyla ikmal noktası olur. AI doğal oyunda 2–7 kez kuruyor
   (galaksi başına ≤ 7 × 310 kaynak; 120 ayda AI toplam stokunun %1'inin altında).
   → Dar düzeltme: açıklama gerçeği söyler (etki, bedel, AI değişmez; Save8/RNG aynı). Öneri: ayrı fazda ya gerçek etki
   (ör. sistemden +1 menzil) ya da AI önceliğinden çıkarma — ikisi de doğal sonucu değiştirir, kontrol–aday kampanyası ister.
2. **Ticaret İstasyonu açıklaması yanlıştı** ("+%30 hacim, yağmaya karşı korunur"): kodda yüzde artış ve yağma koruması
   yok (`G.raids` yalnız `commerce.js` yağma anında yazılır). Gerçek etki: `Commerce.station/terminals/relay/capacity`.
   → açıklama düzeltildi.
3. **Hiper Röle açıklaması yanlıştı** ("röle ağındaki filolar"): bir röle devletin her yerdeki bütün filolarına eklemeli
   +0,40 hız verir, ikinci röle eklemez. Süre etkisi 1/1,4 ancak başka hız bonusu yoksa. → açıklama düzeltildi (C10).
4. **Yıldız Kapısı ikmal iddiası boş:** kullanılabilir kapı zaten kendi / müttefik / izinli sistemde ve `isSupplyNode`
   onu kendiliğinden ikmal noktası sayar; komşusu ücretsiz 2 sıçrama içinde. Ek ikmal yalnız vasal ↔ derebeyi kapısında.
   Sahipsiz sistemde kurulan kapı çalışmaz (`hasUsableGate` sys.owner ≥ 0 ister) ama kurulabilir. → açıklama düzeltildi (C9).
5. **Fetihte yapı sahipliği (öneri, düzeltilmedi):** `territoryOwnerSet` yalnız özel materyal yapılarını (deposit /
   material) yeni sistem sahibine devreder. Röle, maden / araştırma istasyonu, gözlemevi, Dyson geliri / hızı sistemi
   kaybeden KURANA akmaya devam eder (C10 testi bunu kanıtlar). Düzeltme savaş sonuçlarını değiştirir: ayrı faz,
   kontrol–aday kampanyası gerekli.
6. **Örtüşmeler:** Savunma Platformu ↔ Nötroniyum Kalkan Platformu (ikisi de `def`, toplanır; ayrı anahtar, ikisi aynı
   sistemde kurulabilir) — tasarım gereği alternatif, değiştirilmedi. Araştırma İstasyonu ↔ Derin Gözlemevi (bilim) — ayrı
   bedel / bakım / araştırma; değiştirilmedi. Madencilik İstasyonu ↔ koloni madeni — kolonisiz alternatif; değiştirilmedi.
7. Silme / otomatik dönüştürme yapılmadı; hiçbir bedel / bakım / etki değeri değişmedi.
