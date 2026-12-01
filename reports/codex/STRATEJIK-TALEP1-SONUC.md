# STRATEJİK-TALEP.1 sonuç raporu

**KARAR: KISMEN** (geliştirme hedefi doğal kanıtla karşılandı; yayın yapılmadı). Doğal 500 sistem / 16 AI kampanyasında iki farklı tohumda (23 ve 404) AI–AI stratejik Nulllit sözleşmesi, gerçek fiziksel konvoy, makbuzlu teslim ve teslimden sonra alıcının **Hiperkalkan Zırhlısı** üretmesi görüldü. Aynı başlangıç Save8'inden koşan PR #87 kontrolü (P0) aynı dünyalarda 240 ayda **sıfır** sözleşme verdi. Sürüm kimliği değişmedi (96h10p57 / MP.8.9b56), yeni ZIP yok. [Görev](../../STRATEJIK-TALEP1.md) · [Devir](STRATEJIK-TALEP1-DEVIR.md) · [Kanıt](evidence/stratejik-talep1/) · [Taslak PR #88](https://github.com/sarsiss12-dot/Star/pull/88)

## Kaynak

Görev dalı `claude/stars-stratejik-talep1-gorev` HEAD `0e0a854` (PR #87 pilot HEAD `4631475` + görev belgesi). Geliştirme dalı `claude/stars-stratejik-talep1`. Kontrol kökü P0 = `git archive 0e0a854` sabit kopya. Save8 v8, MP paket 4, protokol 1 değişmedi. Çalışma zamanında değişen dosyalar yalnız `ai.js`, `economy.js` (bir satır), `commerce.js`.

| Faz | Commit | İçerik |
|---|---|---|
| A | gözlemci `1c4b782` ile, `13a8932` | `research/stratejik-talep1/huni.js` salt okunur huni: AI başına zincir / eksik maliyet / araştırma geliri; üretici × alıcı çiftinde ilk takılan eşik |
| B | `1c4b782` | `aiStrategicPrerequisite` + `aiStrategicRefocus` (önkoşul zinciri, dal yeniden değerlendirmesi) |
| C | `8b9c67b`, `57f11ce`, `004dcde` | `Commerce.aiStrategicAnnounce` satıcı ilanı; liman tanıma kapısı; Save8 güç önbelleği saflığı |
| D (P3) | `8c9157d`, `2f3fe43` | stratejik alım önizlemesinde yakın liman çifti (`freightPlan near`), mineral ufku; ucuz-önce sıralama |
| E | kanıt commit'leri | eşdeğerlik, eski kayıt, kampanya, plasebo, perf, stres, Node, MP |

## Faz A — gerçek önceki darboğaz (P0)

P0'da 500/23 (180 ay) Nulllit üreticisi AI 6 (ay 100'den, stok 72'ye kadar) ve AI 16; Aether üreticisi AI 6 (ay 161). Hiçbir alıcı uygulama teknolojisini bitirmedi. Üretici × alıcı çift-ayları (tekil çift ayrı):

| Dünya (P0) | Çift-ay | Tekil çift | Yatak bilinmiyor (bilgi) | Canlı görülmüyor (bilgi) | Teknoloji | Diplomatik | Ekonomi | Aday |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 500/23 Nulllit, 180 ay | 1.658 | 35 | 1.430 | 161 | 64 | 3 | 0 | 0 |
| 500/23 Aether, 180 ay | 324 | 18 | 324 | 0 | 0 | 0 | 0 | 0 |
| 500/404 Nulllit, 180 ay | 1.267 | 31 | 1.186 | 68 | 0 | 13 | 0 | 0 |
| 500/23 Nulllit, 240 ay | 4.637 | 66 | 3.616 | 829 | 121 | 5 | 57 | **9** |
| 100/11 Aether, 240 ay | 128 | 10 | 11 | 84 | 25 | 8 | 0 | 0 |

İlk takılan eşik ağırlıkla **bilgi** (alıcı satıcının yatağını taramadı ya da tesisi canlı görmüyor), sonra **teknoloji**. İkinci bir yapısal bulgu: araştırma dalı uzun bir klasik teknolojiye bağlıyken stratejik seçim ancak o teknoloji bitince yapılıyordu (500/23 AI 6 fizik dalı 151. aydan 16.180 puanlık Tekillik Silahları'na bağlı; kendi Aether tesisi ve 72 Nulllit varken uygulama seçilemedi). P0 240. ayda 9 "aday" çift-ay üretti ama sıfır sözleşme: bu, Faz D'de bulunan rota bütçesi engeli.

## Faz B — sınırlı önkoşul zinciri

`aiStrategicResearch` artık uygulama `researchReady` değilken `aiStrategicPrerequisite`'e düşer: `researchRoute` sırasıyla bu daldaki ilk hazır halka; yalnız somut ve meşru kullanım (`aiStrategicUse`: kendi çalışan tesisi, elde tam sipariş stoğu ya da meşru bilinen limanlı tedarikçi), savaş / savunma odağı yok ve eksik zincirin toplam bedeli ≤ 36 × aylık araştırma geliri. Uygulama teknolojisi hiçbir zaman `researchReady` olmadan seçilmez. `aiStrategicRefocus` (yalnız AI, `syncResearchPlan`): gerekçeli halka dalı tutan klasik araştırmanın yerine geçer; `setResearchCurrent` eski ilerlemeyi bankaya yazar, zincir bitince klasik araştırma bankasıyla döner. RNG yok, yeni kayıt alanı yok; pahalı bilgi denetimi en son ve güç önbelleğini koruyarak (`aiWithPreservedPowerCache`).

## Faz C — meşru tedarikçi bilgisi

`Commerce.aiStrategicAnnounce` (aylık `aiOpportunityTick`): ekonomisi hazır, limanlı satıcı AI kendi **fazlasını** (sipariş miktarı; uygulaması varsa bir siparişi kendine ayırır) 90 günde bir yalnız temaslı, ticaret anlaşmalı (`pairGate` açık), limanlı ve satıcının limanını zaten tanıyan (`identifiedPort`) AI ortaklarına duyurur. Alıcıda `aiTalk['strategic-ilan:<satıcı>:<mal>']={until}` (180 gün); stok miktarı, tesis ya da üretim verisi yazılmaz. İnsana ilan yok (insan yolu pilotun `aiStrategicPlayerOffer` + kendi onayı). `aiStrategicSuppliers` ilanı tedarikçi sayar, satıcının durumu ve ilişki kapısı her çağrıda bugünkü dünyada yeniden denetlenir. Misafir aynası `aiTalk`'ı zaten ayıklar (`STRIP_ME`). Yedi bilgi eşiğinin ölçümü huni sınıflarındadır; ilanlı çiftler `ilan-1` / `ilan-3` sınıfında ayrıca sayıldı.

## Faz D — doğal kampanya ve P3

Aynı yeni stratejik yatak dağılımı ve aynı başlangıç Save8'i (`research/ticaret-kok-neden0/campaign.cjs`, `STARS_FAST_CAMPAIGN=1`, saf gözlemci). Kollar: P0 kontrol; P1 yalnız araştırma planı; P2c plan + ilan; **P3** = P2c + yakın liman çifti + mineral ufku.

P2c 240 ayda da sıfır sözleşme verdi (500/23'te 8, 500/404'te 5 AI uygulamayı açtı, üreticiler 22 + 7 Hiperkalkan ve 26 + 2 Aether reaktörünü kendi malzemesiyle üretti). Satın alma adım hunisi (`research/stratejik-talep1/satin-alma-huni.cjs`, doğal kontrol noktası Save8'leri, Save8 değişmez denetimli) iki yapısal engel gösterdi:

1. **Rota bütçesi:** `aiStrategicTrade` her alıcı × satıcı liman çiftini rotalar; tahmin `6·hb·hs+6`. 500/23 ay 210'da alıcı 9 / 15 (7–9 liman) × satıcı 1 / 6 / 16 (8–30 liman) = 342–1.266 çağrı > aylık 96 bütçe: alım **hiç denenmiyordu**.
2. **Mineral stoğu:** araştırma kapasiteli alıcılar ayların çoğunda `res.min<320` (ör. stok 90, gelir +367/ay); ödeme Etki ile.

P3: (1) `Commerce.freightPlan(n,{near})` her yanda karşı tarafa düz çizgide en yakın `near` liman; verilmezse tüm çiftler aynen. `aiStrategicTrade` önizlemesi `near=2` (tahmin ≤30 çağrı); bağlayıcı sözleşme `dealQuote` / `executeDeal`'de tüm çiftlerle yeniden planlanır. (2) `aiStrategicEconomyReady` mineral koşulu: stok + 6 × max(0, aylık mineral geliri) ≥ 320; enerji, kriz, kıtlık ve tesis / reaktör / gemi siparişinin kendi stok koşulları aynen. Aynı doğal 210. ay kaydında P3 kodu 4 satıcı KABUL'üne ulaşır; `near=3` aynı, `near=0` yine bütçeye takılır. Kalan retler gerçek lojistik: alıcıda Galaktik Lojistik yok (uzak stratejik sefer iki tarafta ister) ya da hat 150 gün / ikmal dışında.

### Doğal sonuçlar

| Dünya | Ay | Kol | Stratejik sözleşme | Teslim | Teslim sonrası özel üretim | Uygulamayı açan AI | Tüm Hiperkalkan / Aether reaktörü |
|---|---:|---|---:|---:|---|---:|---|
| 500/23 | 240 | P0 | 0 | 0 | — | 5 / 1 | 12 / 14 |
| 500/23 | 240 | P2c | 0 | 0 | — | 8 / 5 | 22 / 26 |
| 500/23 | 240 | **P3** | **3** | **3** | AI 1 (gün 6.870), AI 5 (gün 7.140) Hiperkalkan | 9 / 3 | 28 / 20 |
| 500/404 | 240 | P0 | 0 | 0 | — | 1 / 0 | 0 / 0 |
| 500/404 | 240 | P2c | 0 | 0 | — | 5 / 1 | 7 / 2 |
| 500/404 | 240 | **P3** | **3** | **2** (+1 yolda) | AI 11 iki kez (gün 6.690, 7.050) Hiperkalkan | 6 / 1 | 15 / 3 |
| 500/11, 100/99, 100/404 | 120 | tümü | 0 | 0 | — | 0 | 0 / 0 |
| 100/11 | 186* | P1 / P2c / P3 | 0 | 0 | — | 0 / 0 | 0 / 0 |

\* 100/11 adaylarda ve iki plaseboda 186–190. ayda pasif oyuncu devleti 0'ın çöküşüyle biter (P0 240'a ulaştı): kaotik, koddan bağımsız.

Zincirler (P3): 500/23 AI 16 → AI 1 iki kez (1 sıçrama, ETA 22,8 gün, 4 Nulllit × 80 Etki), AI 7 → AI 5 (2 sıçrama); 500/404 AI 1 → AI 11 üç kez (3 sıçrama, ETA 62,6 gün). Alıcıların hiçbirinin kendi ocağı yok; her teslimden sonra alıcı stoğu düştü ve Hiperkalkan sayacı arttı. Aether ticareti doğal olarak oluşmadı (üretici AI 6 Aether'ini kendi reaktörlerinde kullandı; Aether alıcıları uygulamayı geç açtı ya da tedarikçiyi tanımadı). P3 ilk RNG ayrışması 500/23 ay 116, 500/404 ay 132; 500/11, 100/99, 100/404 120 ay boyunca P0 ile **RNG birebir** (üretici yok → yeni yol tetiklenmez).

### Kalite / zarar (P0 + 4 plasebo bandı, ay 240)

| Ölçüt | 500/23 P3 (bant) | 500/404 P3 (bant) |
|---|---|---|
| Koloni | 261 (236–282) | 211 (175–211) |
| Gemi | 1.469 (1.284–1.590) | **1.072** (1.135–1.331) |
| Teknoloji | 465 (453–477) | **431** (401–430) |
| Kriz / kıtlıktaki AI | 0 (0–1) | 0 (0–0) |
| Yaşayan AI | 18 (17–19) | 16 (15–17) |
| Savaş çifti | 5,5 (5–7,5) | **7** (4–6) |
| Klasik teslim | 248 (198–388) | 112 (100–218) |
| Klasik sözleşme | 219 (207–226) | 182 (171–198) |
| En büyük federasyon | 4 (4–5) | 3 (3–4) |

500/23 tüm ölçütlerde bant içinde. 500/404'te gemi −%5,6 (alt sınırın altında), teknoloji +1, savaş çifti +1; 180. ayda ise gemi bandın üstünde, klasik teslim altında. Sapmalar iki yönde ve tek tohumda; sistematik zarar kanıtı yok, ama küçük bir 500/404 askerî sapması rapora açık yazıldı. Plasebolar (tek `rnd()`, 4+2 farklı gün) hiçbirinde stratejik sözleşme yok. [Kalite JSON'ları](evidence/stratejik-talep1/kampanya/)

## Hedefli testler

`node tests/stratejik_talep1_test.js` **14 / 0** (T1 Aether + Nulllit sırası, T1b banka, T2 bilgi / gelir yok, T8 kriz / kıtlık / savaş / düşük gelir, C1–C5 ilan, T6 ETA sınırı, T9 uçtan uca, D1 mineral ufku, D2 near). Negatif kontrol: `STARS_ROOT=<P0>` 0/5 (B testleri), `STARS_ROOT=<P1>` C ve T9 FAIL. Pilot `stratejik_kaynak_pilot0_test.js` 9 / 0.

- T3 / T4 / T7: pilot K5 (iki tasarım ayrı stok, tek ödeme), K7 (izin iptali, savaş, ambargo, korsan yağması stok çoğaltmaz) + C3 (savaş / ambargo / anlaşma kaybı / süre sonu tedarikçiyi düşürür) + C4 (tek sözleşme, çift sayım yok).
- T5: ilan aiTalk'ta, misafir aynası ayıklar, insana ilan yok, kayıtta stok yok (C5); `identifiedPort` alıcının kendi keşfi.
- T6 (sınır **değiştirilmedi**): 18 sıçrama koridorunda karar ETA 149 / 149,5 → kabul, gerçek varış 147,5 / 148 gün (karar 2×prepareDays sayar, fiili ~1,5 gün erken); 151 / 152,5 → ret, ödeme ve stok aynı. Bulgu: tam 150 günlük rota kayan nokta toplamıyla 150,000…03 olur ve `eta>150` kuralıyla reddedilir. Doğal teslimler 22,8 ve 62,6 gün; sınır doğal zinciri kısıtlamadı.
- T9: sıfır stoktan gerçek AI kararları — satıcı `m_aether` seçer, tesisi sıraya alır, çıkarır; düşük gelirde alıcı plan kurmaz; ilan; alıcı `f_sensor` → `f_aether`; `Commerce.aiTick` sözleşme + 3 Aether yükleme; fiziksel varış; `aiTurn` Aether reaktörü kurar, malzeme bir kez tüketilir.

## Save8, eşdeğerlik ve eski kayıt

`STARS_CONTROL_ROOT=<P0> node tests/stratejik_talep1_equivalence_test.js` **6 / 0**: stratejik kapalı 2 tohum × 48 ay Save8 + RNG birebir (yeni yol tetiklenmez); stratejik açık 3 tohum × 48 ay birebir (mineral ufku çağrılır, dünya değişmez); P0'da 60 ay oynanmış stratejik Save8 adayda açılır, yeniden kayıt bayt bayt aynı, 2 ay devam birebir. Bu test ilk turda yeni yolun `aiView` üzerinden Save8'e giren güç önbelleğini (`_powC/_press`) farklı anda yazdığını yakaladı (orta/6 tohum 11 ay 24); `aiWithPreservedPowerCache` ile düzeltildi (`004dcde`). p53 (`1dec704`) ve p57 (`ec0fa3b`) Save8 + MP4 paketleri adayda açılır, ticaret ve RNG eski motorla eşit (100 yarım gün sonra da); yoldaki stratejik konvoylu yeni kayıt p57'de reddedilir, açık dünya korunur. [eski-kayit.json](evidence/stratejik-talep1/node/eski-kayit.json)

## Performans

`research/ticaret-teslim-degeri0/perf-abba.cjs` (aynı Node süreci, ABBA, N=16, ısınma), P0 → aday, % değişim:

| Girdi | Medyan | p95 | A/A medyan | A/A p95 |
|---|---:|---:|---:|---:|
| 100/9 ay 120 (P0 Save8) | +5,08 | −13,18 | −2,68 | +1,28 |
| 500/16 ay 120 | +0,45 | −1,79 | −0,05 | −5,85 |
| 500/16 ay 180 | +0,84 | +1,02 | +0,43 | −3,98 |
| Aktif stratejik P3 500/404 ay 240 (yolda konvoy) | −1,66 | −3,29 | −0,97 | −4,27 |
| Aktif stratejik P3 500/23 ay 210 | −0,51 | +3,80 | +0,02 | −1,87 |

p95 gerilemesi hiçbir girdide %5'i aşmadı. 100/9 medyanı +%5,08 A/A gürültüsünün biraz üstünde; profilde yeni yol bu kayıtta ayda ~8–12 ms (ayın %2–3'ü). İlk ölçüm turu profil koşusuyla eş zamanlı yapıldığından geçersiz sayıldı ve ayrıca saklandı. Çoklu konvoy stresi (`konvoy-stres.cjs`, 500/16 + 30 sıçrama koridoru): 12 eşzamanlı Nulllit / Aether konvoyu (satıcının sözleşme sınırı), 400 günde 12 / 12 teslim, 46 birim, kayıp 0, korunum tam; yarım gün `Commerce.tick` p95 0,23–0,26 ms, P0 ile aynı (ABAB). İlk denemede 7 sözleşme gerçek motor kuralıyla bekledi (satıcıda uzun hat yakıtı için enerji yetersiz). [perf/](evidence/stratejik-talep1/perf/)

## Node regresyonu

`STARS_TEST_WORKERS=1 STARS_TEST_TIMEOUT_MS=180000 node tests/run-all.js`, Node v22.23.5, son HEAD `990ff3c`:

| Tarama | Paket | PASS | FAIL | NOT RUN |
|---|---:|---:|---:|---:|
| PR #87 pilot son taraması (Node 24) | 258 | 6.903 | 46 | 10 |
| İlk tam koşu (manifest / koruma güncellenmeden) | 260 | 6.909 | 54 | 11 |
| **Son tam koşu** | **260** | **6.914** | **49** | **11** |

Son koşuda pilota göre paket farkı yalnız: yeni `stratejik_talep1_test` 14/0, yeni `stratejik_talep1_equivalence_test` NOT RUN (kontrol kökü verilmeden; P0 köküyle ayrıca 6/0), `faz95d_identity` 23/0 → 20/3. Bu üç coğrafya vakası P0 kökünde aynı Node v22 ile de 20/3 (CLAUDE.md'deki bilinen Node v22 kayan nokta farkı; pilot Node 24'te koştu). Diğer 12 FAIL paketi ve iddiaları pilotla aynı; yeni deterministik regresyon yok. İlk koşudaki üç ek fark düzeltildi: `perf1_equivalence` koruma zinciri economy.js'nin pilot baytlarını geri üretemiyordu → `tests/helpers/stratejik-talep1-reviewed.json` (tam metin hunk + pilot özeti, zincirin başında; 4/0); `mp1_relay` / `mp11_online` çalışma zamanı ↔ `RELEASE-MANIFEST` bayt sözleşmesi → ai.js / commerce.js / economy.js SHA-256 güncellendi (pilot deseni; build 96h10p57, PWA önbelleği, Save8 aynı; ZIP yok), 14/0 ve 9/0; `tools/verify-release.py` DOĞRULANDI. [Son özet](evidence/stratejik-talep1/node/son-ozet.json) · [Paket farkı](evidence/stratejik-talep1/node/son-paket-farki.json) · [Ham günlükler](evidence/stratejik-talep1/node/son-paketler.tar.gz)

## Multiplayer

Yerel Chromium (`/opt/pw-browsers/chromium`), üretim relay süreci + TLS vekili, oyuncu başına ayrı hat, host + iki misafir, gerçek STARS misafir arayüzü; sırayla, makinede başka iş yokken. Bütün istemciler aynı aday kaynağı.

| Senaryo | Sonuç | Kapsam |
|---|---:|---|
| `MP8_SCEN=TR MP8_STRATEGIC=1` | **8 / 0** | Transit İzni, misafir gerçek masadan ▣ 4 Nulllit kargo → host KABUL, yoldaki konvoyla kayıt → relay yeniden → yeni oda → DEVAM ET (sözleşme / konvoy / makbuz birebir), misafirler kendi devletine, tek teslim (+4), 60 gün sonra ikinci teslim yok, Nulllit tüketen gemi yalnız sahibinin tersane düğmesinden, AI stratejik teklifine misafir gerçek ret ve kabul |
| `MP8_SCEN=I` 100/9, 8 dk | **4 / 0** | hız, açık / kapalı pencere, arka plan, kısa kopma, emirler; kapalı pencerede misafir dünyası 20 sn'den uzun durmaz; görsel tutarlılık; sensör olayı Save8 sonrası |
| `MP8_SCEN=I` 500/16, 15 dk | **4 / 0** | aynı, 3 insan + 16 AI |
| `TZ` / `H` / `J` | **8 / 0**, **3 / 0**, **5 / 0** | çok taraflı transit onayı, misafir aynası, kayıt → yeni oda, yinelenen emirde tek ödeme |

Host tek yetkili; yeni AI ilanı (`aiTalk`) misafir aynasına gitmez (`STRIP_ME`), insana ilan yazılmaz; misafir başkasının stratejik stokunu, araştırma hedefini veya taranmamış yatağını görmez (pilot gizlilik kuralları değişmedi). Yatay dokunmatik çözünürlük testleri koşulmadı (arayüz değişmedi): **NOT RUN**. Fiziksel Android, LAN, uzak internet ve canlı Render: **NOT RUN**. [MP günlükleri](evidence/stratejik-talep1/mp/)

## Yanıtlar (§13)

1. **Önceki darboğaz:** P0'da çift-ayların %86–94'ü bilgi (yatak taranmamış / canlı görülmüyor), %1–4'ü teknoloji, <%1 diplomatik; ekonomi ve rota P0 180. aya kadar hiç ilk eşik değildi. 240. ayda ikinci katman ortaya çıktı: dal kilidi (araştırma), rota bütçesi (500 sistemde 342–1.266 çağrı > 96) ve mineral stoğu kapısı. Fiyat ve 150 gün sınırı doğal zinciri kısıtlamadı; kaynak stoku kısıtı yok (satıcılarda 30–115 Nulllit).
2. **Önceliklendirme:** yalnız gerekçeli kullanım varken, 36 aylık araştırma gelirine sığan zincirin bu daldaki ilk hazır halkası; klasik ilerleme bankada kalır. Bilim sürer (T8), Nulllit için düşük gelirde Zırhlı zinciri seçilmez. Teknoloji toplamı 500/23'te bant içinde, 500/404'te bandın 1 üstünde.
3. **Değişen satın alma kararı:** 500/23 gün 6.120 AI 1 ← AI 16 (ilk), sonra gün ~6.840 AI 1 ← AI 16, gün ~7.000 AI 5 ← AI 7; 500/404 gün 6.540, 6.900, 7.110 AI 11 ← AI 1.
4. **Kargo:** 6 sözleşme, 6 gerçek yükleme (24 Nulllit), 5 teslim (20 Nulllit, kayıp 0), 1 yolda. 4 teslim sonrası Hiperkalkan Zırhlısı (500/23 AI 1, AI 5; 500/404 AI 11 ×2); 500/23 AI 1'in ikinci 4 Nulllit'i filo kapasitesi doluyken stokta (kullanım 99 / kapasite 108,1).
5. **Ortak aylar:** 500/23 ve 500/404 ay 120 / 180 / 240 (P0 ilk 180 ayda P0-240 ile RNG birebir); 100/11 ay 186 (adaylar ve plasebolar bu civarda biter, P0 240). 180 ayda hiçbir kolda stratejik ticaret yok; 240 ayda yalnız P3'te.
6. **150 gün:** ölçüldü (T6), değiştirilmedi; kayan nokta kenarı bulgu olarak yazıldı.
7. **Erken ikinci tarif:** gerekli olmadı; P3 mevcut Nulllit / Aether tasarımlarıyla doğal kullanımı üretti. Ayrı tarif kolu koşulmadı.
8. **Zarar:** 500/23 bant içinde; 500/404'te gemi −%5,6 ve bir fazla savaş çifti (tek tohum, 180. ayda ters yönde). Kriz, kıtlık, yaşayan AI, federasyon ve klasik ticaret bant içinde.
9. **MP / Save8 / Node / perf:** MP 32 / 0 (TR stratejik 8/0, I100 4/0, I500 4/0, TZ 8/0, H 3/0, J 5/0); Save8 eşdeğerlik 6/0, p53 / p57 paketleri açılır; gizli bilgi sızıntısı yok (ilan misafire gitmez, insana yazılmaz); Android görünüm NOT RUN (arayüz değişmedi); Node 260 / 6.914 / 49, yeni deterministik regresyon yok; perf p95 en kötü +%3,80 (aktif), 12 eşzamanlı konvoy stresi P0 ile aynı.
10. **Karar:** **KISMEN.** Görevin ekonomik hedefi doğal kanıtla karşılandı (birinci ve güçlü başarı: iki doğal 500/16 tohumunda AI–AI stratejik teslim + özel üretim), Node / MP / Save8 / perf kapıları geçti. Kanonik sürüm yükseltmesi (p58) ve ZIP **yapılmadı**: taban PR #87 pilotu da kabul / yayın bekliyor, Aether AI–AI ticareti doğal olarak görülmedi, doğal ticaret yalnız 200. aydan sonra ve 500/404'te küçük askerî sapma tek tohumda. p57 (`320bb9c`) oynanabilir sürüm olarak kalır; çalışma kimliği 96h10p57 / MP.8.9b56. Son HEAD ve PR: aşağıdaki son commit, [taslak PR #88](https://github.com/sarsiss12-dot/Star/pull/88); geliştirici dalı `claude/stars-stratejik-talep1`; ZIP yok.

## Açık sınırlar

- Doğal ticaret ancak 200. aydan sonra; 120 aylık kampanyalarda (500/11, 100/99, 100/404) üretici yok (AI'lar yataklı gezegenlere koloni kurmuyor; kapsam dışı, değiştirilmedi).
- Aether AI–AI ticareti doğal olarak görülmedi; kontrollü T9 ve pilot K8/K9 ile kanıtlı.
- Alıcıda Galaktik Lojistik eksikliği uzak stratejik hatları kapatıyor; bu faz lojistik araştırmasını planlamaz.
- 500/404'teki küçük askerî sapma tek tohumluk; daha çok tohumla ölçülmedi.
- Fiziksel Android, LAN, uzak internet ve canlı Render: **NOT RUN**.
