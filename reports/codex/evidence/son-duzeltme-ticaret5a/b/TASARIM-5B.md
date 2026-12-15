# SON-DÜZELTME-TİCARET5A · B — 5B için dar dinamik hacim önerisi (KOŞULLU)

Dayanak: `a/ENVANTER.md` (kaynak + 5 olgun kayıt) ve `b/OLCUM.md` (5 kayıttan 12–24 ay doğal devam, gözlemci salt okur, A/A 3/3
PASS). Sayılar K0 `7bd89bf8` kökünde, #119 doğal kampanya kayıtlarından ölçüldü. Bu belge bir öneridir; 5A'da kod değişmedi.

## 1. Önce gerçek darboğaz

| Darboğaz | Kanıt | 5B'de mi? |
|---|---|---|
| **Sözleşme oluşmuyor (talep + siyaset + liman + rota bütçesi)** | 24 ayda 100 sistemde terim 14 / 36 / 20, 500 sistemde 12 ayda 8 / 3; yeni sözleşme p50 0–2/ay. Ret tanıları (ay içi tekil a,b,kod): `trade-political` 174–756, `trade-no-supply-demand` 97–786, `trade-route-budget` 110–540, `trade-no-port` 89–209 | Hayır — her biri ayrı tasarım kararı (savaş/ambargo, ihtiyaç tanımı, 96 bütçe, liman yatırımı); 5B'ye girmez, devirde |
| `created>=4` ay kesintisi | 5 koşuda 0 ay (aç kalan AI 0) | Hayır — olgun dünyada bağlamıyor |
| Sabit sefer tavanı 16 | Terim oluşunca bağlayıcı bileşen neredeyse hep `t16` (28/28, 71/72, 40/40, 16/16, 6/6 taraf); alıcı ihtiyacı·dönem 16'yı 3/14, 31/36, 10/20, 5/8, 0/3 terimde aşıyor | **Evet — dar ve ölçülebilir** |
| Karşılıklı sefer bekleme (`dispatch` 455: önceki konvoy bitmeden yeni sefer yok) | bekleme-günü / yükleme: 100 t11 61/38, t123 189/11, 500 t123 580/51 → yükleme başına ~2–17 gün gecikme | Hayır — ölçüldü, devirde (dönem formülü yol süresini tek yön sayıyor) |
| 30 günlük hat kapasitesi, 128/12 sözleşme, 256 konvoy | bekleme nedeni olarak hiç görülmedi; açık sözleşme ≤12 | Hayır |

Sonuç: 16 **tek başına** ana darboğaz değil; ana darboğaz sözleşme oluşumudur. Ancak sözleşme oluştuğunda 16, gerçek ve
ödenebilir talebi (h100-123'te terimlerin %86'sı) kesiyor. 5B yalnız bu ikinci kısmı dar biçimde düzeltebilir; "100+ ticaret"
üretmez ve üretmemelidir.

## 2. Karşılaştırılan seçenekler (salt aritmetik karşı-olgusal, aynı terimler)

| Seçenek | Kural | 5 koşuda sefer p50 / p95 / max | ≥100 | İhtiyaç üstü fazla (terim / birim) | Karar |
|---|---|---|---|---|---|
| K0 | `min(16, hat, ihraç·dönem, stok−rezerv)` | 13,4–16 / 16 / 16 | 0 | 0 / 0 | ihtiyaç kesiliyor |
| T32 / T64 sabit | 16 → 32 / 64 | 27–32 / 32 / 32 · 32–54 / 54–64 / 64 | 0 | 3–21 / 34–212 · 3–24 / 73–461 | RED: talepten bağımsız şişirme |
| C aylık hız | sefer ≤ 16/ay·dönem | 32–41 / 53–88 / 88 | 0 | 3–23 / 97–436 | RED: uzun dönemde dev sefer, talep yok |
| Dleg | her bacak kendi alıcısının ihtiyacıyla | 13,4–16 / 16–27 / 44 | 0 | 0 / 0 | RED: ödeme bacağındaki ihtiyacı göremez (oran sınırı) |
| **D (öneri)** | anlaşma düzeyi: `X=max(16, ceil(1,25·max(ihtiyaçV, ihtiyaçW/oran)))`, `≤96` | 16–26 / 17–51 / 17–53 | 0 | 1–20 / 1–13 (yalnız ceil / %25 payı) | **KOŞULLU ÖNERİ** |
| Tavansız | yalnız hat / ihraç / rezerv | 32–60 / 54–88 / 88 | 0 | 3–24 / 97–468 | RED |

D toplam hacmi K0'a göre 1,02× (500 t404) – 1,87× (100 t123); hiçbir terimde 96'ya ulaşmadı (en çok 53).

## 3. Önerilen 5B kuralı (tek ve dar)

Yer: yalnız `commerce.js aiTerms` içindeki `maxA` / `maxB` satırı (1012). Aday seçimi, oran, puan, bekleme, `created>=4`,
çift başına tek sözleşme, rota bütçesi, `aiPlayerTerms` (8/6), borsa, hızlı borsa, stratejik materyal, `aiBalance` rezerv ve ihraç
formülleri **aynı**.

```
// alıcının karşılanmamış ihtiyacı (gelen sözleşme kargosu düşülür; aiBalance.need gelen kargoyu saymaz — p53 bilinen sınır)
const unmet = (S, r) => { const x = S[r].need - (S[r].incoming || 0); return Number.isFinite(x) && x > 0 ? x : 0; };
const AI_TRADE_SHIPMENT_MIN = 16, AI_TRADE_SHIPMENT_MAX = 96, AI_TRADE_NEED_MARGIN = 1.25;
// oran hesaplandıktan sonra, aynı döngüde:
const needAmt = Math.max(unmet(B, r) * every / 30, unmet(A, q) * every / 30 / ratio);
const X = Math.min(AI_TRADE_SHIPMENT_MAX, Math.max(AI_TRADE_SHIPMENT_MIN, Math.ceil(AI_TRADE_NEED_MARGIN * needAmt)));
const maxA = Math.min(X, cap, A[r].export * every / 30, A[r].stock - A[r].reserve);
const maxB = Math.min(X * ratio, cap, B[q].export * every / 30, B[q].stock - B[q].reserve);   // ödeme bacağı oranla izler
```

Gerekçe her terim için:

- **Satıcının gerçek fazlası / rezerv / taahhüt:** `export·dönem` ve `stok − rezerv` aynen kalır (rezerv = taban + açık·6; ihraç
  payı fazlanın en çok %45'i + stok fazlasının 1/12'si); `out` mevcut sözleşme çıkışını zaten düşer.
- **Alıcının karşılanmamış ihtiyacı ve ödeme gücü:** X ihtiyaçtan türer (%25 pay, tavan yukarı); ödeme bacağı karşı tarafın kendi
  `export` / `stok − rezerv` sınırıyla kesilir — ödeyemeyen alıcının miktarı düşer. `incoming` düşülerek ikinci satıcıdan aynı
  açık iki kez alınmaz (çift taahhüt).
- **Yetkili lojistik:** `cap` (iki yön `routeVolume`), `legGate` (≤ hat hacmi, rota), `dispatch` 30 günlük hat kapasitesi ve
  yüklemede stok denetimi aynen.
- **Ekonomik ölçek:** büyük devletin hacmi yalnız gerçek açığı büyüdüğünde büyür (ölçek tablosu: >15 koloni AI'larda ihtiyaç >0
  satırı 3/100, ≤5 kolonide 25/120 — küçük devlet daha sık alıcıdır ve D ona yarar); X'in alt sınırı 16 → küçük devlet K0'ın altına
  hiç düşmez.
- **Güvenli üst sınır 96:** 100'lük konvoy paketinin altında (`dispatch` >100'ü böler) → konvoy sayısı ve CPU artmaz; ölçülen D en
  çok 53, hat kapasitesi p50 32–60 / p95 ≤179.
- **Yuvarlama / 0 / negatif / NaN:** `unmet` sonlu ve >0 değilse 0 → X=16 (K0 davranışı); miktar / ödeme yine `floor(·10)/10`,
  `≥1` şartı aynen; `ratio` her zaman >0 (low<high kapısı).
- **AI–AI döngüsü / spam / arbitraj:** sözleşme sayısını belirleyen kapılar değişmez; oran formülü aynı (alıcı/satıcı değer
  aralığının geometrik ortası) → miktar büyür, birim fiyat aynı; ihtiyaç bağlı olduğundan aynı malı geri satmak için fazla oluşmaz
  (alıcının stoğu rezerv + gelen ile ölçülür).
- **Stok yarışı:** yükte `legGate(stock:true)` aynen engeller (`blocked`), iki sözleşme aynı stoğu ikinci kez yükleyemez.
- **Kaynak / enerji yaratma:** yok — navlunda yakıt yok, korunum farkı 5 kayıt + 5 devamda 0 (`OLCUM.md` §5).

Kanıt koşulu (neden KOŞULLU): D'nin etkisi yalnız salt aritmetik; gerçek AI kararında daha büyük teklif `aiValue` / `dealQuote`
kabulünü, iptal oranını ve rezerv baskısını değiştirebilir. 5B bunu doğal kampanyayla göstermeden "denge" iddia edemez.

## 4. 5B kabul listesi (ayrı ayrı yazılacak)

1. **Bilinçli kural farkı (K0 ↔ aday):** hedefli Node testi — sabit fikstürde ihtiyaç 40/ay alıcı + fazlalı satıcı → K0 v=16,
   aday ≥ 40·dönem/30 değil, `min(96, ceil(1,25·…), hat, ihraç, rezerv)`; ihtiyaç 0 → aday = K0 (birebir terim); NaN / negatif need
   → 16; incoming düşümü; 96 tavanı; ödeme gücü sınırı.
2. **Eşdeğerlik:** ihtiyacın 16'yı aşmadığı kayıtlarda (`OLCUM.md` h500-404) K0 ↔ aday Save8 / RNG ay ay birebir; diğerlerinde
   ilk farkın ilk aiTerms terimiyle başladığı gösterilir (bilinçli fark). N / R / R2 (kaydet → yükle → devam) aday içinde birebir.
3. **Doğal kabul (5B, ayrı ölçüt):** aynı 5 olgun kayıttan 24 ay (100) / 12 ay (500) — sefer p50 / p95 / max, ≥20 / 50 / 100,
   ihtiyaç üstü fazla, iptal / teslim, `trade-review-cancel` sayısı, korunum 0, negatif enerjili AI sayısı K0 bandında (plasebo
   tek RNG çekimi bandı), sözleşme sayısı K0 ±bant. ≥100 sefer beklenmez; çıkarsa ayrı incelenir.
4. **MP:** host yetkili — kural yalnız host'ta `aiTerms`'te çalışır, yeni ağ alanı / komut / Save8 alanı yok; misafir sözleşmeyi
   mevcut ayna (`G.commerce` π) ile görür. `MP8_SCEN=TA` / `TR` hedefli + gözlemci (`v` > 16 sözleşmenin misafir aynasında aynı
   v ile göründüğü).
5. **CPU:** `perf-abba.cjs` 100/9 ve 500/16 (ABBA, aynı Node süreci, A/A ile) — p95 ≤ +%2 (konvoy sayısı değişmemeli; ek iş tek
   aritmetik).
6. Değişmeyenler: `aiPlayerTerms` 8/6, borsa `boardAiTick`, hızlı borsa, stratejik ≤12, R1 anlık mal yasağı, `aiBalance`.
