# P58-UZAK-TİCARET.0 sonuç raporu

**KAPI A p58: TAMAM** (yayın adayı; kullanıcı kabulü, main merge ve Render dağıtımı yok). **KAPI B uzak AI: KISMEN** (kontrollü 24 sıçramalık AI ticareti çalışıyor; doğal galakside 10+ sıçramalık yasal hat ikmal ağı ve 150 günlük AI sınırı yüzünden yok; ürün kodu değişmedi). [Görev](../../P58-UZAK-TICARET0.md) · [Devir](P58-UZAK-TICARET0-DEVIR.md) · [Kanıt](evidence/p58-uzak-ticaret0/) · [Taslak PR #89](https://github.com/sarsiss12-dot/Star/pull/89)

## 1. Kaynak ve kabul tabanı (A0)

| Ref | Commit | Durum |
|---|---|---|
| Kanonik p57 | `320bb9c853f058384922a8b97a9fbc3ce6959c27` | HEAD'in atası |
| PR #87 pilot (HEAD / son çalışma zamanı) | `4631475d0f0a4883e713e0755e7ffb0b22877900` / `595d9e9a` | HEAD'in atası |
| PR #88 STRATEJİK-TALEP.1 | `f00c784ee99342bd328a35957aa9736df0f2a072` | HEAD'in atası |
| Görev dalı `claude/stars-p58-uzak-ticaret0-gorev` | `c2657265` | yalnız görev belgesi |
| Geliştirme dalı `claude/stars-p58-uzak-ticaret0` | bu PR | aşağıdaki commit'ler |

PR #87 ve #88 bütünüyle (pilotun #85/#86'dan kabul ettiği harita kökeni ve gerçek insan onayı düzeltmeleri dahil; pilotun dışarıda bıraktığı geniş keşif önceliği / paylaşılan görüş deneyi / acil Etki kargosu yine dışarıda) p58 tabanına girdi. Bu fazda ürün koduna eklenen tek değişiklik A1 ekonomi defteri uyumudur; KAPI B deneyleri ürün koduna girmedi (yalnız test ve araç). Bu yüzden **A2 temiz ref = geliştirme dalının HEAD'i**; ayrı dal gerekmedi.

| Aşama | Commit | İçerik |
|---|---|---|
| A1 | `a208a1c` | p57'ye düşürülüp kaydedilen stratejik dünyanın p58'de açılması (`EconomyLedger.legacyStrategic`) |
| A2 | `9cf9cfc` | 96h10p58 / MP.8.9b57 sürüm kimliği; ZIP aşağıdaki commit'te |
| B1 | `bf1b574`, kanıt commit'leri | uzak fırsat teşhisi, kontrollü 24 sıçrama testi; ürün kodu değişmedi |
| C | kanıt commit'leri | ek tohumlar, Node, Chromium, perf, ZIP, rapor |

## 2. KAPI A — ürün kabulü

**Ne çalışıyor (p58):** Nulllit (yatak, Sıfır Noktası Malzeme Bilimi, Nulllit Ocağı, stok, Hiperkalkan Mühendisliği → 4 Nulllit'li Hiperkalkan Zırhlısı) ve Aether Gazı (gaz devi / anormal yatak, Egzotik Akışkan Mühendisliği, ayırıcı, Gelişmiş Reaktör Katalizörleri → 3 Aether'li Aether Reaktörü); fiziksel stratejik kargo, yükte satıcıdan bir kez düşme, teslimde tek makbuz; PR #88 AI talebi (önkoşul araştırması, satıcı ilanı, yakın liman çifti önizlemesi, mineral ufku). Standart gemi / bina stratejik madde istemez; sekiz lüks mal ayrı.

**A1 bulgusu ve düzeltme.** Android / PWA eski önbellekle p57'ye dönüş senaryosu: stok, tesis ya da Hiperkalkan içeren p58 kaydı p57'de reddedilir ve açık dünya korunur (kanıt `kayit/p57-geri-donus.jsonl`); ama yalnız yatak içeren erken stratejik kayıt p57'de açılır, p57 ekonomi defterini yalnız temel anahtarlarla yeniden yazar ve PR #88 bu kaydı "Bozuk ekonomi dönemi" ile **reddediyordu** (kayıt kaybı). `EconomyLedger.legacyStrategic`: stratejik dünyada bir defter vektöründe `nul` VE `aet` hiç yoksa 0 eklenir; yalnız biri eksikse ya da değer bozuksa ret aynen. Defter yalnız gözlemci olduğundan stok, RNG ve karar değişmez. `tests/p58_kabul_test.js` 3/0 (G1 gidiş-dönüş, G2 kısmi / bozuk ret, G3 kapsam dışında aynı nesne); PR #88 köküyle G1 FAIL.

**Eski kayıt / paket.** p53 (`1dec704`) ve p57 (`ec0fa3b`) Save8 + MP4 paketleri p58'de açılır; ticaret durumu ve RNG eski motorla eşit (100 yarım gün sonra da); yoldaki stratejik konvoylu p58 kaydı p57'de reddedilir, açık dünya bayt eşit kalır. `mp-core` p58 paket yükleyicisi p41–p57 kabul eder; p57 istemcisi p58 paketini `build` nedeniyle reddeder.

**Save8 / RNG.** `STARS_CONTROL_ROOT=<PR #87 0e0a854> stratejik_talep1_equivalence_test` p58 kodunda **6 / 0** (stratejik kapalı ve açık dünyada 48 ay Save8 + RNG birebir, kontrol Save8 yükle → kaydet bayt eşit; [günlük](evidence/p58-uzak-ticaret0/node/esdegerlik.log)). A1 yalnız yüklemede çalışır: PR #88 → p58 aktif stratejik kayıtlarda (perf ABBA) Save8 iki kolda eşit. 500/23 ve 500/404 240 aylık doğal kampanyanın p58 ile yeniden üretimi: PR #88 koşusuyla 240 ay boyunca **RNG birebir ve son Save8 hash'i eşit** ([özet](evidence/p58-uzak-ticaret0/kampanya/)).

**Doğal sonuçlar ve kalite (500 sistem / 16 AI, 240 ay; P0 = PR #87 kontrolü, bant = P0 + plasebolar).**

| Tohum | P0 stratejik sözleşme | p58 / PR #88 sözleşme | Teslim | Teslim sonrası özel üretim | Mesafe |
|---|---:|---:|---:|---|---|
| 23 | 0 | 3 | 3 | Hiperkalkan AI 1, AI 5 | 1–2 sıçrama |
| 404 | 0 | 3 | 2 (+1 yolda) | Hiperkalkan AI 11 ×2 | 3 sıçrama |
| 42 (yeni) | 0 | 5 | 5 | Hiperkalkan AI 3; **Aether Reaktörü AI 4, AI 12** | Nulllit 6, Aether 1 sıçrama |
| 11 (yeni) | 0 | 0 | 0 | — (üretici kendi kullanımı: Hiperkalkan 27, P0 3) | — |
| 123 (yeni) | 0 | 0 | 0 | — | — |

500/42, **ilk doğal AI–AI Aether ticaretini** (10→4 iki kez, 10→12) ve en uzak doğal Nulllit teslimini (16→3, 6 sıçrama) verdi.

**500/404 askerî sapması (§5).** 240. ayda gemi ve savaş çifti, P0 + plasebo bandına göre:

| Tohum | Bant örneği | Gemi ay 180 / 210 / 240 | Savaş çifti ay 240 |
|---|---:|---|---|
| 404 | 5 | bant üstü / — / **−%5,6** | **7** (4–6) |
| 11 | 3 | +%6 / −%1,4 / bant içi | **5** (4–4,5) |
| 42 | 3 | bant içi / −%1,7 / **+%17** | **6** (9–11) |
| 123 | 3 | −%6 / bant içi / bant içi | **4,5** (5–6) |

Sapmalar iki yönde ve tohuma göre değişiyor; sistematik askerî zarar kanıtı yok, p58'i bloke etmez. Koloni / teknoloji / klasik ticaret de karışık: 42'de bant üstü, 123'te ay 180–240 koloni ve teknoloji %1–4 bant altı (klasik teslim bant üstü), 11'de koloni +%13, klasik sözleşme −%9. Bantlar 3–5 örnekle dar; tek tohumluk farkları nedensel saymadım. 100/11'de pasif oyuncu devleti 186–190. ayda çöker; plasebolarda da aynı, koddan bağımsız.

**Testler.**

| Kapı | Sonuç |
|---|---|
| Tam Node (p58 kimliği, 1 işçi, 180 sn) | **262 paket, 6.920 PASS / 49 FAIL / 11 NOT RUN**; PR #88'e (260 / 6.914 / 49 / 11) göre fark yalnız yeni `p58_kabul_test` 3/0 ve `p58_uzak_test` 3/0. 49 FAIL'in iddiaları PR #88 ile aynı (faz95d Node v22 ortam farkı dahil). Yeni deterministik regresyon yok |
| Hedefli | pilot 9/0, STRATEJİK-TALEP.1 14/0, p58 kabul 3/0, uzak 3/0, perf1 4/0, mp1_relay 14/0, mp11_online 9/0 |
| PWA (browser-96h10) | 27 PASS / 0 FAIL, sayfa hatası yok (çevrimdışı yeniden yükleme, eski Save8) |
| Yatay dokunmatik 800×360 / 844×390 / 901×411 (`SP_STRATEGIC=1`) | 18 / 0 |
| MP Chromium (üretim relay + TLS, host + 2 misafir) | TR stratejik 8/0, I100 8 dk 4/0, I500 15 dk 4/0, TZ 8/0, H 3/0, J 5/0 |
| Perf ABBA p57 → p58 (eski Save8, N=16) | 100/9 ay 120 medyan +1,83 / p95 −12,40 (A/A +9,82 / +3,49); 500/16 ay 120 −0,87 / +3,38 (A/A −8,23 / −1,72); ay 180 −0,83 / −2,49 (A/A +1,06 / −10,39) |
| Perf ABBA PR #88 → p58 (aktif stratejik) | 500/404 ay 240 +0,44 / +2,15 (A/A −1,17 / −3,24); 500/23 ay 210 −1,65 / −1,83 (A/A −1,47 / −1,83) |
| Stres | 12 eşzamanlı stratejik konvoy, 12 / 12 teslim, 46 birim, kayıp 0; `Commerce.tick` p95 0,21–0,29 ms (PR #88 ile aynı düzey) |
| `verify-release` | DOĞRULANDI, 19 dosya, build 96h10p58 |

p95 gerilemesi hiçbir girdide %5'i aşmadı; A/A gürültüsü (±%10) tabloda gizlenmedi. p57 → p58'de Save8 bayt farkı p57 ile pilot arasındaki bilinen ürün değişikliklerinden.

**Paket.** `releases/stars-faz96h10p58.zip` — SHA-256 `cf66cefa8e78ef948625aaba7bc48319226cad95d2b8be9fe345f67e3db9a4f2`, CRC32 `15FBBA21`, 981.845 bayt, 20 girdi (19 çalışma zamanı + manifest); iki üretim bayt eşit; çıkarılmış içerikte `verify-release` DOĞRULANDI. Kayıt `RELEASE-P58-UZAK-TICARET0.json`. BUILD_ID `96h10p58`, PWA `stars-v96h10p58`, MP `MP.8.9b57`, Save8 v8, MP paket 4, protokol 1. **Yayın adayıdır; canlı Render'a dağıtılmadı.** Denemek için dal `claude/stars-p58-uzak-ticaret0`.

## 3. KAPI B — uzak stratejik ticaret

**B1 teşhisi** (`research/p58-uzak-ticaret0/uzak-firsat.cjs`, doğal 500/23 ve 500/404 ay 210 / 240, 500/11 ay 240; salt okunur, Save8 değişmez). 10+ sıçramalık üretici × alıcı çiftlerinin çoğu `0-diplomatik` (temas / ticaret anlaşması yok) ya da `1-bilinmiyor`. Gerçek yasal uzak adaylar (ilk görüldüğü kayıt):

| Dünya / ay | Çift (satıcı→alıcı) | Sıçrama | İlk engel |
|---|---|---:|---|
| 500/23 ay 210 | 7→15 | 21 | 4-lojistik (satıcıda `t_lojistik` yok) |
| 500/23 ay 210 | 16→5 | 24 | 5-ikmal |
| 500/23 ay 240 | 7→9 | 10 | 4-lojistik |
| 500/23 ay 240 | 16→4 | 10 | 5-ikmal |
| 500/404 ay 240 | 13→2 | 10 | 4-lojistik (alıcıda yok) |
| 500/404 ay 240 | 13→9 | 41 | 4-lojistik (alıcıda yok) |
| 500/11 ay 240 | 3→5, 3→12 | 14, 30 | 4-lojistik; tüm gevşetmelerde rota yok |
| 500/11 ay 240 | 13→12 | 15 | 5-ikmal |

Kopya dünyada tek tek gevşetme (`rota-gevset.cjs`): iki tarafa `t_lojistik`, bilinen sistem ve yabancı toprakta geçiş hakkı tek başına **hiçbir** çiftte rota üretmez; rota yalnız ikmal noktası her yerde varsayılınca çıkar ve o zaman da 10+ sıçrama **214–991 gün** sürer (500/11 13→12: 324–333 gün). Doğal galakside sıçrama başına ~21 gün düşüyor; 150 gün ancak ~7 sıçramaya yetiyor. Görev listesindeki 8 sınıftan doğal uzak fırsatların ilk engeli 4-lojistik ve 5-ikmal; asıl bağlayıcı olan ikmal ağı + ETA (sınıf 5–6). 7-near ve 8-bütçe hiçbir uzak çiftte ilk engel değil.

**Karar.** L1 (lojistik araştırma planı) ve L3 (liman çifti genişletme) tek başına doğal fayda üretmediği için uygulanmadı. Uzak hattı açmak için L2 (AI'nın 10+ sıçramalık izinli ikmal zinciri kurması) ve L4 (150 gün sınırını aşmak, ~7 aylık teslim) birlikte gerekir; ikisi de geniş ve riskli, kanıtlı ekonomik değer olmadan önerilmedi. 150 gün sınırı ve kayan nokta kenarı (tam 150,000…03 ret) değiştirilmedi.

**B-K1 kontrollü (kısmi)** `tests/p58_uzak_test.js` 3/0 (PR #87 köküyle U1 FAIL). 500/16 seed 23, 24 sıçramalık koridor. Fikstür önkoşulu (AI kararı değil): koridor istasyonları, iki tarafta `t_lojistik`, ticaret anlaşması, satıcı gıdası, alıcı santralleri. Gerçek AI kararları: satıcı `m_nullit`'i seçer, ocağı sıraya alır, sıfırdan 8 Nulllit üretir, ilan eder; alıcı `m_zirhli` → `f_hiperkalkan` araştırır; 80 Etki, 4 Nulllit yükleme (satıcıdan bir kez düşer, teslimden önce alıcıda yok), 24 sıçrama **123 gün**, tek makbuz, Hiperkalkan siparişi, malzeme bir kez tüketilir. U2: 30 sıçrama (152,5 gün) önizlemede ret, ödeme / stok / konvoy yok.

**B-K4 bulgusu (açık).** U3: enerji geliri Hiperkalkan bakımına (83,5) yetmeyen alıcı da Nulllit satın alır; malzeme stokta kalır, Etki harcanmış olur. Doğal 500/23'te AI 1'in ikinci partisi filo kapasitesi doluyken aynı sınıfta. KAPI A'yı PR #88 davranışıyla aynı tutmak için ürün değişikliği yapılmadı; sonraki faz adayı: alım kapısında kullanım (bakım geliri, filo kapasitesi, reaktör yeri) önkoşulu.

**B-K2 doğal.** 10+ sıçrama AI–AI stratejik teslim: **0** (üç tohumda yasal + ETA içinde hat yok, yukarıda). En uzak doğal teslim 6 sıçrama (500/42).

## 4. §13 yanıtları

1. **Taban:** p57 `320bb9c`, PR #87 `4631475` / `595d9e9`, PR #88 `f00c784` bütünüyle; pilotun dışarıda bıraktığı #85/#86 deneyleri dışarıda. Bu fazda ürüne giren tek ek kod A1; riskli KAPI B deneyi ürüne girmedi.
2. **KAPI A:** yukarıdaki test tablosuyla geçti. ZIP SHA-256 `cf66cefa8e78ef948625aaba7bc48319226cad95d2b8be9fe345f67e3db9a4f2`, CRC32 `15FBBA21`, BUILD_ID `96h10p58`, MP `MP.8.9b57`; HEAD aşağıda.
3. **Nulllit / Aether:** p58 (96h10p58) paketinde; üretim, stok, tek kargo, Hiperkalkan Zırhlısı ve Aether Reaktörü.
4. **6 sözleşme / 5 teslim / 4 gemi:** korunuyor — p58 yeniden üretimi PR #88 ile 240 ay RNG ve son hash eşit; 500/23 AI 1 (gün 6.870) ve AI 5 (7.140), 500/404 AI 11 (6.690, 7.050) Hiperkalkan.
5. **500/404 askerî sapma:** ek tohumlarda sistematik değil (gemi 42'de +%17, savaş 42'de −3); p58'i riske atmıyor.
6. **Meşru uzak fırsatlar:** tabloda; ilk engel lojistik / ikmal, asıl bağlayıcı ikmal ağı + ETA (10+ sıçrama 214–991 gün).
7. **`t_lojistik` planı:** AI planlamıyor ve bu fazda eklenmedi (tek başına fayda yok); AI liman / ikmal bedeli ödemiyor (L2 yok). Kontrollü 24 sıçramalık koridor sistemleri 0→24, istasyonlar her 3 sıçramada.
8. **Uzak AI ticareti:** kontrollü 24 sıçrama 1 sözleşme / 1 teslim / 1 Hiperkalkan siparişi; doğal 10+ sıçrama 0.
9. **Ekonomi / risk:** uzak hat yalnız fikstürde; yakın doğal ticaret 80 Etki / 4 Nulllit, kayıp 0. Kalite bandı yukarıda; klasik ticaret ve federasyon tohuma göre karışık. Kullanılamayan alım bulgusu (B-K4) açık.
10. **Node / MP / Save8 / mobil / perf:** tablo 2.
11. **NOT RUN:** fiziksel Android, LAN, uzak internet, canlı Render; karışık p57–p58 istemcili MP oturumu; 300 aylık kampanya; tarihsel 10 eşdeğerlik paketi (eski kökler).
12. **Kararlar:** **KAPI A p58: TAMAM** (yayın adayı). **KAPI B uzak AI: KISMEN**. [PR #89](https://github.com/sarsiss12-dot/Star/pull/89); çalışma HEAD ve A2 temiz ref: bu raporun commit'i (son yanıtta).
