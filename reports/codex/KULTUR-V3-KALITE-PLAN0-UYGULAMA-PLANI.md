# Kültür V3 uygulama planı

**Kullanıcı 28 Aralık 2026'da planı aşağıdaki değişikliklerle onayladı.** Yön onayı sonraki fazları otomatik başlatmaz: her faz kendi kabulü, raporu ve geri dönüş planıyla ayrı PR. Genel oyun hakkı, kaynak muhasebesi, Save8 v8, MP5 yazıcı / MP4+5 okuyucu, protokol 1, host yetkisi ve PERF.1/.2 her fazın değişmez kabul kapısıdır. Tahminler göreli.

## Onaylanan değişiklikler

| Karar | Plandaki yeri |
|---|---|
| AI kültür seçimi erkene alındı | Faz 10, 1'in hemen ardına taşındı (uygulandı) |
| Diplomasi, endüstri, inşaat ve istihbarat güçlendirilecek | 7A/7B, 3–6 ve 8A/8B, 9 |
| İnşaatın her gelişmesi fiziksel yapı ya da yeni inşaat seçeneği açar | 8A/8B kabul koşulu: yalnız çarpan veren düğüm kabul edilmez |
| Egzotik Bilim özel materyaller kapalıyken de oynanır | 8B'de iki tarif (özel materyal açık / kapalı); BE1–3 kapalı dünyada da işlevsel olmalı. Bugün kapalı dünyada 60/92, BE1–3 kilitli |
| Şirketler, bankacılık, 90 günlük temerrüt süresi ve meşru savaş gerekçesi planlanır | 3–4 şirket, 5 banka, 6 temerrüt. 90 gün teslim edilmiş borcun vadesinden sayılır; alacaklının engellediği süre işlemez; gerekçe yalnız süre dolunca doğar, borç kapanınca düşer |
| Portallar kalıcı ve kamusal; askerî ikmal yalnız fiziksel taşımacılıkla | 12A'daki açık karar kapandı: portal ikmal ağına eklenmez. Portaldan ancak gerçek yük taşıyan gemi geçebilir |
| Sentezler en sonda | Faz 14 |

## Durum ve sıra

| Sıra | Faz | Durum |
|---|---|---|
| 1 | 1A Konsey hakkı, 1B Gelişmiş Diplomasi | Uygulandı: [KÜLTÜR-V3-KALİTE.1A](KULTUR-V3-KALITE1A-SONUC.md). Kuruluşta gönüllülük şartı da bu fazda eklendi |
| 2 | 10 · AI'nın doğal kültür seçimi ve ilerlemesi | Uygulandı: [KÜLTÜR-V3-KALİTE.1B](KULTUR-V3-KALITE1B-SONUC.md). On oyunda Konsey ay 35–71'de kuruldu, Borsa birinde açıldı (ay 116); BB4 üç AI'da ay 158'den sonra bitti, portal gemisi hiç yapılmadı. |
| 3 | 2A · Teklif ve işlem altyapısı | Uygulandı: [KÜLTÜR-V3-KALİTE.2A](KULTUR-V3-KALITE2A-SONUC.md). Kültür puanı çarpanı da bu fazda eklendi |
| 3 | 2B · Bildirim, muhasebe ve yetki görünümleri | Uygulandı: [KÜLTÜR-V3-KALİTE.2B](KULTUR-V3-KALITE2B-SONUC.md) |
| 4 | 3 · Yabancı sistemlerde şirket kurma (izin, saha ayırma, gerçek gemi) | Uygulandı: [KÜLTÜR-V3-KALİTE.3](KULTUR-V3-KALITE3-SONUC.md). Tek pilot tesis Şirket Madeni; üretim ve pay kapalı |
| 4 | 4A · Şirket üretimi, ayni pay, işletme gideri ve yerel depo | Teknik uygulama tamam; KISMEN saha/gerçek teslim. [KALİTE.4A](KULTUR-V3-KALITE4A-SONUC.md), [#153](https://github.com/sarsiss12-dot/Star/pull/153) (#152 devamı) |
| 4 | 4B · Yükleme izni, gerçek konvoyla teslim, otomatik sevkiyat, donmuş depo tasfiyesi | Teknik uygulama tamam; KISMEN (doğal oyun kârlılığı ve saha açık). [KALİTE.4B](KULTUR-V3-KALITE4B-SONUC.md), [#154](https://github.com/sarsiss12-dot/Star/pull/154) |
| **5 — Sırada** | **5 · Galaktik Banka ve teslimli kredi**, ardından 6 · temerrüt, teminat, kamulaştırma | Bekliyor, başlamadı. [4B devri](KULTUR-V3-KALITE4B-SONUC.md#9-sonraki-faza-devir) |
| 6 | 7A/7B diplomasi, 8A/8B inşaat ve sanayi (Egzotik iki tarif), 9 istihbarat | Bekliyor |
| 7 | 11 dallara özel AI, 12A/12B, 13 | Bekliyor |
| Son | 14 · Sentezler | Bekliyor |

**30 Aralık 2026 tarihsel 4A inceleme notu:** #153 uygulama HEAD `ff6f919f8a721925202a25912c5fc517e14d5060`; #152'yi içerir, ayrı birleştirme yapılmamalı. 7.778 Node PASS / 104 önceki FAIL, yeni FAIL yok; yerel KV16 ve kültür MP 15/0, şirket Chromium 15/0, kapalı ve kullanılmayan dünyalar bayt eşit. Fiziksel cihaz/gerçek ağ/Render kabulü açık; yayın yok. İnceleme rapor ve depodaki ham kanıtlar üzerinden, bağımsız yeniden koşu değil.

**4B sonucu (30 Aralık 2026):** aşağıdaki öncelikler uygulandı. 5 yıllık %20 anlaşma güvenli kısa rotada 60 ayda +41,7 Enerji değeri (Etki sayılırsa +6,7) kazandırır; #153 bedeliyle −128,5'ti. Ölçüm kontrollü dünyadadır; AI şirket kurmadığı için doğal oyun kârlılığı faz 11 ve 13'e açık kalır.

**31 Aralık 2026 inceleme ve güncel kabul kapısı:** [#154](https://github.com/sarsiss12-dot/Star/pull/154), `codex/stars-kultur-v3-kalite4b`, test edilen uygulama HEAD `970e66f00ea5511a576daf6411ed46bfab15bf55`. Teknik kabul KISMEN saha/denge: Node 7.804 PASS, 104 eski FAIL; Chromium 19 eski FAIL, 26 koşu, KV17 ve kültür MP 16/0. 7 kullanılmayan/kapalı dünyada Save8/RNG eşit. İnceleme ham günlüklerin okunmasıdır, bağımsız yeniden koşu değil. #153 kayıtlarını okur; sevkiyatlı #154 kaydı #153'te açılmaz, sevkiyat öncesi yedek gerekir. Fiziksel Android, LAN/WAN, Render ve özel kayıtlar NOT RUN. Kullanıcı bildirimine göre Render #153'te; bu incelemede dağıtım yapılmadı.

- Faz 5 pilotu sırada kalır. Kredi ve geri ödeme için 2A/2B rıza, revizyon ve makbuz ile 4B fiziksel yük teslim yolu ortak kullanılmalı; yeni paralel konvoy motoru veya gereksiz günlük tarama eklenmemeli. Alacak ancak gerçek teslimle doğar; bankada gerçek harcanabilir kaynak, ayrı rezerv ve tek ödeme/teslim muhasebesi. Şirket depo teminatı değerlendirilirken yalnız serbest `prod.stock` adaydır; `w.sv.r` ve `air` hariç, yabancı depoyu ana stok veya doğrudan tahsil edilebilir nakit sayma; gerçek teminat/tasfiye faz 6. Bildirim ve kolay banka erişimi, farklı kaynaklarla geri ödeme, isteğe bağlı indirim ve vade uzatma korunur; 90 günlük temerrüt ve savaş gerekçesi faz 6'da.
- 19 şirketli 500 sistemde günlük p95 +%1,3; 192 şirkette +%34,4 (66,91 ms), ay eşli +%3,3 ve ay p95 +%9,5. Şirketsiz ilk +%14,4 aylık p95 sonraki iki koşuda tekrarlanmadı (+%2,1/−%3,6). Faz 5'te ortak motorun şirket + kredi karma yükü ölçülür, olağan kapalı/kullanılmayan dünyada +%5 p95 hedefi korunur. Faz 11'de AI şirket yatırımı ve yoğun otomatik kredi açılmadan gerekli dar performans düzeltmesi ve stres tekrarı zorunlu: yükleme yığılması/rota aramalarını profille, gerekiyorsa deterministik zamanlama/ortak rota tekrar kullanımı ile azalt; gerçek teslim, hak ve miktar korunumu ile aynı yükte ölç. Ekonomiyi yapay olarak kapatarak kabul yok.
- Doğal yatırım kârlılığı ve geçici şirket bedelleri faz 11/13'te 60/120 ay, yerli istasyon/ithalat ve farklı risk/ücret/rotalarla tekrar kabul edilecek. 5 yıllık kâr çok dar; şu an nihai fiyat/buff kararı yok.

**4B kabul öncelikleri (4B başlamadan yazılan kayıt):**
- 4A'nın `prod.stock/total/last` sözleşmesine göre yük rezervi, fiziksel yükleme, yolda ürün, teslim ve kayıp korunumunu tek kimlikle tut; ayrı liman/yükleme rızası ve normal geçiş kapıları. Donmuş şirket stokları yeni üretim veya otomatik mülkiyet devri olmaksızın yasal çıkışla çözülür. Düzenli/otomatik sevkiyatla kullanıcının her depo dolumunu elle yönetmesi önlenmeli; mevcut konvoy otomasyonu ve rota güvenliği esas.
- 7 Mineral/ay, 2 Enerji, %20/%30, 21 depo geçici. Bugün yatırımcı teslimi 0, ana stok geliri yok. Gider/taşıma/izin/risk hesaba katılmadan nominal 75/90 ay başa baş; 5 yıl bu taban fiyat senaryosunda yetmiyor. 4B'de gerçek teslimli 12/24/60 (gerekirse 120) ay kârlılık, yerli istasyon/ithalat ve farklı rota/izin/riski karşılaştır; değerlerin veya sözleşme süresinin dengesi kanıtla yeniden değerlendirilsin. Karşılıklı yarar ve harcanan kültür puanına değer rol; garantili kazanç değil. AI ev sahibinin değerlemesi gerçekleşebilir sevkiyat üzerinden; AI yatırım girişimi faz 11.
- 0–20 şirket olağan ay/adım p95 hedefi geçti; yaklaşık 200 sentetik şirkette 500 sistem günlük p95 +%9,7. Ham `perf/ozet-500.json` şirketsiz misafir ayna p95 +%6,9 da gösteriyor; gürültü ve tekrar ile yeniden ayır. 4B yoğun konvoy ve ağ maliyeti ölçümü; faz 11'den önce doğal yoğunluk/performans kabulü. #151 eski +%6,7 yoğunluk bulgusu #153'ün 30 örneğinde +%1,3; yeni yoğun günlük adım açık riski ayrı.
- Banka ve temerrüt öncesinde en az bir tam teslim/kayıp/iptal/kapanış, SP/yerel MP ve Save8 korunum döngüsü teknik kabulü. Fiziksel saha ayrıca açık tutulur. Bu teknik döngü 4B'de geçti.

Sıraya bağlı olmayan açık görevler: Borsa gündemi, AI portal gemisi kaynak planlaması (faz 11), kültür yeteneklerinin ekonomik verimliliği (faz 13 öncesi ölçüm).

```mermaid
flowchart TD
  A[0 · Karar ve sabit kontrol] --> B[1 · D0 Konsey hakkı ve Gelişmiş Diplomasi · bitti]
  B --> K[10 · AI doğal kültür seçimi ve ilerlemesi · bitti]
  K --> C[2 · Teklif, işlem ve yetki altyapısı · bitti]
  C --> D[3 · Yabancı sistemde şirket kurma · bitti]
  D --> E[4 · Fiziksel şirket üretimi ve konvoy · bitti]
  C --> F[5 · Banka ve teslimli kredi · sırada]
  E --> F
  F --> G[6 · 90 günlük temerrüt, teminat, savaş gerekçesi, sigorta]
  C --> H[7 · Diplomatik masalar, garanti ve yaptırım]
  G --> H
  D --> I[8 · İnşaat, yerli sanayi, Egzotik iki tarif]
  C --> J[9 · İstihbarat ve konvoy imzası]
  E --> L[11 · Dallara özel AI ve ekonomi]
  F --> L
  H --> L
  I --> L
  J --> L
  L --> M[12 · Normal dal kabulü ve 12 zirve]
  M --> N[13 · Genel denge ve saha kampanyası]
  N --> O[14 · Sentezler 15 / 70]
```

Banka temerrüdünü, bedelli garantörlüğü ve kültür AI fiyatını aynı PR’a koymayın. Kilitli SH3/DH3 açılışının kabulü için önce hedefleyici ve gerçek rakip teklif zinciri. Portal uygulaması mevcut; AI ve denge yeniden kabul edilir.

## Faz ayrıntıları

| Faz · göreli iş | Hedef, kaynak ve bağımlılık | Kabul ve risk | Geri dönüş / migrasyon |
|---|---|---|---|
| 0 · küçük | #144 `2eabec91` sabit kök; kanıt disk kaydı, hedefli test ve karar | 77/15, 15/70, doğal/fikstür ayrımı, tarihsel kırmızı sınıflandırma | Salt belge ve pilot düzenek |
| 1A · küçük | Ödenmiş D0. `economy.js culturePaths`, `diplomacy.js canFoundCouncil/foundCouncil`, `ai.js aiTryFoundCouncil`, `ui.js openCouncil`, `mp-core councilFound` | D0 bekleyen ve tamam; Pasifist yol; kapalı/tek Konsey/350/iki temas; insan/AI; Borsa/ilk yasa ve kuruluş sayacı; Save8 off eşit | D0 ID ve jobs mevcut; yeni kalıcı alan gerekmemeli. Kurulmuş Konsey geri alınmaz. |
| 1B · küçük | Sol Gelişmiş Diplomasi ve Ekonomi/Banka-Şirket yönlendirme, mevcut panel/Inbox ve eylem yönlendiricisi | 800/844 yatay iki dokunuş, odak/dokunma/sığma, yetkisiz içerik ve mobil taşıma; normal Konsey/Federasyon erişimi | Yalnız uygun kayıt varken sekme/iş eylemi; geçmiş bildirim kırılmaz |
| 2A · orta | `cultureTable/Answer/SignAll` ve `dealTxBegin/executeDeal`; teklif kimliği, revizyon, süre ve atomik makbuz | İkinci imza, eşzamanlı imza/ret, şart revizyonu, kaynak rezerve, tümden geri alma, aynı bildirim bir kez. 2/4/16/24 imzacı ölçüm. | Alan yokken eski şema. Okunamayan yeni iş sessiz silinmez; ya geriye uyumlu okur ya da açıklamalı ret. |
| 2B · orta | `inbox.js`, `news.js`, `economic-ledger.js`, `mirror.js`, `mp-core`, `guest-stars`: katılımcı projeksiyonları ve host penceresi | İzleyici/ev sahibi/borçlu/vasi maskesi; ret ve tekrar host Save8/RNG sabit, yarım bağlantıda doğru sonuç. 32+ kayıt sayfalanır. | Yeni komut yeteneğini host revizyonu ile doğrula, eski istemcide desteklenmeyen eylem gönderilmez |
| 3 · orta | `main.js structPlacementIssue/territoryOwnerSet/strategicDepositHolder`, `construction.js`, ayrı şirkete izin + saha rezervi, sadece normal mineral/enerji | Yabancı sistem, rıza, gerçek gemi, aynı saha yarışması, fetih, ev sahibi elenmesi, hiçbir genel geçiş hakkı | ET2/izin tamam kaydı yoksa üretim yok, eski tedarik aynı. Yeni pilot kayıtları maliyetsiz iptalde bir kez serbest. |
| 4A · büyük | Şirket tesisi, işletme, tek çıktı ve vergi; `structTick/structBonus` kopyası olmadan gerçek iş, `EconomyLedger` | Çıktı ve payın sebebi bir ID, gerçek bakım, ayrılmış stok, kapalı ayar ve tek yatak. 12/24/60 aylık senaryo ve ayrılma. | Dondur, yoldaki yük ayrı yönetilir, stok/makbuz kalır; eski ID'ye yeni hak verilse de tesis kendiliğinden yayılmaz |
| 4B · orta | `commerce.js route/cancel/finish`, `cultureLease`, depo ve izinli yabancı liman yükleme; normal tedarik korunur | Fiziksel teslim, savaş/abluka/ambargo, izin iptali ve stok iadesi; MP sadece yetkili teslim; ON/OFF poşeti ve taşıma kıtlığı | Yeni yük yok, mevcut kargolar olağan bitişe gider. Ayrı depo stokları yeniden yüklemede birebir. |
| 5 · büyük | [Faz 5 sonuç ve kabul](KULTUR-V3-KALITE5-SONUC.md). Galaktik Banka tesisi/dizin ve kredi. Tek varlık, aynı ve farklı malda teslimden sonra vade. Sürüm, imza ve makbuz 2/4'ten. | Kabul/kısmi ödeme/erken kapama/yeniden yapılandırma; yolda kayıp, savaş, bağlanan likidite ve yetersiz stok; aynı mal ve çapraz mal | Durdurulan bankada yeni başvuru yok, mevcut borç defteri okunur ve tasfiye edilir. Eski Etki teminatını krediye dönüştürme yok. |
| 6 · büyük | Temerrüt, ihtar, kamulaştırma ve gerçek maddi sigorta. `casusBelliOf/warHadCause/judgeCasusBelli` | Teslim yoksa, alacaklı engellerse veya borç kapanırsa gerekçe yok; doktrin/barış/konsey/ittifak gate. Aynı kayba 2 tazminat yok. | Fon ve eski alacak ayrı, kapatılan gerekçe arşive. Yetkili ödeme ve durum değişikliği host üzerinden. |
| 7A · orta | DA0–DA3 ve D1: mevcut kusur/rıza, süreli garanti ve küçük barış paketi | Rıza, fiili savaş, pakta tek ceza, gerçek tazminat/transit, öneri değişirse bütün işlem geri. Çok cepheli toprak önce kontrollü. | Eski DA1 30 Etki kayıtlarını ayrı tamamla. Diğer pazarlıklar eski oluşturma kuralıyla sürer. |
| 7B · orta | DH0–DH3: karşılıklı teslim ön koşulu, ayrı imzalı yaptırım, yasal çekilme, gerçek rakip teklif | Kendi oyunu kullanma, 9/17/22+ yetkili davet, aday çeşitliliği ve açık ret nedenleri, hiçbir zorunlu savaş yok | Tekli ambargo ve eski teklifler geçerli. DH3 yeni yetki yalnız motor tetiki testinden sonra. |
| 8A · orta | I0/IY0/IM0 tesisleri, prefabrik girdi ve tek inşa emri, `STRUCTS`, `RemoteConstruction`, `shipBuildAccess` | Muhasebe, fiziksel iş, iptal/fetih, normal binalar/askerî izin, 5→10/+1 ve 7 kapalı kültür | Gizli kuyruk ve bakım korunur, yeni işleri güvenli durdur |
| 8B · büyük | IY1–3 ve IM1–3 işlerin yerel etapları. EF1–3 kriz/parti/rezerv testleri, ON/OFF yedi materyal tarif taslağı | Dyson/kolektör, Tersane Halkası/Havuz, sahte ikinci çıkarım, nüfus ve bakım, 12/24/60 ay yatırım | Kültür slot ve işi geri uyumlu. Tarif sürümü imzada kilit, stok geri dönüş bir kez. |
| 9 · büyük | S0/S1, SH0–3, SM0–3 varlık/rol. `cultureDetects`/harita/ayna ve gerçek konvoy hedef seçimi | Canlı tespit, iki taraflı onay, yanlış iz gerçekten saldırı seçimini değiştirir. Kapalı iş başlatılamaz ve gizli konum/kimlik client'a sızmaz. | Salt görünüm ve mevcut operasyon alanları; eski aktif iş bir kere çözülür. |
| 10 · orta | AI'da kültür seçim kapısı. `cultureMonth` sonucu sonrası ayrı karar, `aiIncomeWindow` okuma-yalnız. | 100/500 iki+ tohum ve 60/120 ay. Ulaşılabilir seçenek/miras ile seçilen yol, karar maliyeti, RNG ve kapalı eşitlik. Kalıcı seçim UI/Save/host aynı gate. | AI kapalı dünya ve insan seçimi korunur. AI alanı isteğe bağlı; bekleyen iş eski kuralda tamamlanır. |
| 11 · büyük | ET/EF ekonomi ve banka, AI teklif ve karşı teklif, BB4 stok planı, SH/SM, IY/IM ve savaş karşı oyun. `aiPortalPlan/Turn`, `aiNapBreach`. | İlk engel, doğru rezerv, etki ve başlatma oranı. Dünya görüşü, fırsat maliyeti, stok ve kargo; Prepared/Dogal ayrımı. | Parametre telaşıyla eşiği düşürmeyin; karar kapısı, politika ve nakit makbuzları ayrı. |
| 12A · orta | 62/64 normal açık rolü ölç; DH3/SH3 gerçek tetik sonrası karar. BB2/BB3/BB4 açıklama, rol ve portal ikmal ayrı karar. | Menzil/zaman/fiyat, izinler, save downgrade, açık ağ/dış risk, no-portal p95 +%5. | Portal varlık silinmez; geçiş tercihi kaybolduğunda desteklenen eski davranış açıklanır. |
| 12B · büyük, 4 dilim | 12 zirve. İşletmeler ET/EF ve IY/IM; savaş AT/AK ve BE/BS; siyasi DA/DH; istihbarat SH/SM. BB4 kabulü tekrar. | Her birinde eş bütçeli normal alternatif, kayıp/kapı/AI, karşı oyun ve yan etki. En az ilk işleyen küçük senaryo, onaylı eşikler. | Önce veri şeması ve kapalı kilit, ardından gerçek varlık/iş. Eski oyunda halka, filo, iş ve borç rızası sürer. |
| 13 · büyük | Genel denge ve saha, 100/500, düşük/orta/yüksek AI, MP, fiziksel Android ve LAN/WAN; actual denge kararları | 60–120 ay, seçilen dal ve görünür iş, 15 çift, doğal işler, 500 sistem aylık ve olay p95; geçmiş FAIL ayrıştırma | Eski kullanıcı kayıtları kontrol kökünde korunur. P0/P1 açıkken bir sonraki paket bekler. |
| 14 · büyük | Sentezler en son. Her ana çift kendi iki bitmiş zirvesine bağlı 1 rol ve anlamlı uzmanlık varyantları. | Teknik ve denge koşulları kapanınca 15/70 kabul, 3. yol/sahte zirve ret, gerçek etki ve karşı oyun | Mevcut 15 ID ve iki yoldan türetme korunur; kilitler uygulanıncaya kadar açık görünmez. |

### Ortak kabul protokolü

1. Sabit kontrol kökü ve kaynak/manifest SHA; kontrollü örnekte aynı Save8, sim adımında aynı sıra ve tohum. Kültür kapalı ve yeni işlev kullanılmayan yolda ay ay Save8/RNG eşit. Amaçlanan kültür açık farkı hangi kayıt ve aktörü etkiliyor, açıkça listelenir.
2. Host eylemi tip/uzunluk, oturum sahibi, görünür nesne, yasal kapı, kaynak, güncel revizyon ve atomik uygulama. Misafir simülasyon yok. Ağdan aktör/bedel/yaşanmış olayı istemci beyanıyla kabul etme. Her izleyici çerçevesi beyaz liste ile karşılaştırılır.
3. Eski Save8, açılmış/eski süren iş, çift tıklama, eşzamanlı iki imza, ret, süre dolumu, yeniden bağlanma ve tekrarlı yükleme. Mevcut format ve protokolle eski okuyucuyu bozacak durumlar ayrı uyum kararı gerektirir; kanonik depo atlanarak kayıp kabul edilmeyecek. Rollback yaşayan sözleşmenin tasfiyesini gerektirirse bakım fazı olarak yürüt.
4. 100 ve 500 sistem, en az 30 sıcak örnek ve sıra dengeli A/A/aday. Medyan, p95, en kötü, örnek sayısı, açık sözleşme/şirket/teklif adetleri. Kültür kapalı ve portalsız olağan p95 gerileme hedefi +%5 altında. 500 sistemde alternatif kapalı, orta ve stres portal ağı; 10/50/100 çift, 4/16/24 imzacı, 20/100 etkin şirket ve 50/200 kredi ayrı sentetik yük koşullarıdır. Hedeften büyük farkta aynı makinede tekrar, gürültü sınırına gelirse cihaz/saha kararı. Tek ay ve tek örnek karar vermez.
5. Hedefli Node → sırayla Chromium SP → yerel relay çok oyunculu → doğal kısa/uzun kontrol → fiziksel cihaz ve gerçek LAN/WAN. Durum PASS/FAIL/NOT RUN. Eski beklenti değişikliği test gerekçesi ve kontrol kanıtı gerektirir. Oyunun ana dalı, ücretli hizmetler ve yayına alma bu araştırma dışında.

### Sonraki paketin girişi

KALİTE.1A'dan devralınanlar: Konsey hakkı `councilRight(e)` ile ödenmiş D0'ı okur; KALİTE.1B'den: AI Konsey zamanını `aiCouncilWill` ile kendi seçer; ölçüm aracı `research/kultur-v3-kalite1b/konsey-borsa.cjs`. KALİTE.2A'dan: yeni sözleşme türü `cultureTable` + `terms / pays / tx / max` ile eklenir; rezerv yalnız Etki ve araştırma taşır, mal ödemesi kargo maddesidir; 4'ten çok imzacı `max` ister. KALİTE.2B'den: sözleşme parasını yazan kod `cultureAs` içinde çalışır, kutu / kart / defter kendiliğinden bağlanır; şirket izni ilk ödemeli tür olacaksa `pays` verir ve ödemenin oyun içi kabulünü üstlenir. Portal gemisi için AI stok planı faz 11'e devredildi: yalnız alaşım biriktirmek denendi, yetmedi (sonuç raporu §4). Portalın kalıcı kamusal rolü korunur. Sentezler, normal dal ve zirve kabulünden sonra yeniden tasarlanır.
