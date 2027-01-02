# Güncel yol planı — 31 Aralık 2026

## Onaylı plan — 28 Aralık 2026

Kullanıcı kültür yeniden tasarımını onayladı: [uygulama planı ve sıra](reports/codex/KULTUR-V3-KALITE-PLAN0-UYGULAMA-PLANI.md) · [denetim](reports/codex/KULTUR-V3-KALITE-PLAN0-SONUC.md).

1. Bitti (kısmen): **KÜLTÜR-V3-KALİTE.1A**, Konsey hakkı, gönüllü kuruluş, Gelişmiş Diplomasi. [Sonuç](reports/codex/KULTUR-V3-KALITE1A-SONUC.md), taslak [PR #146](https://github.com/sarsiss12-dot/Star/pull/146).
2. Bitti (kısmen): **KÜLTÜR-V3-KALİTE.1B**, yapay zekânın doğal kültür seçimi ve Konsey düzeltmeleri. [Sonuç](reports/codex/KULTUR-V3-KALITE1B-SONUC.md), taslak [PR #147](https://github.com/sarsiss12-dot/Star/pull/147). On oyunda Konsey ay 35–71'de kuruldu, Borsa birinde açıldı (ay 116); BB4 üç AI'da ay 158'den sonra bitti, portal gemisi hiç yapılmadı.
3. Bitti (kısmen): **KÜLTÜR-V3-KALİTE.2A**, ortak sözleşme altyapısı ve kültür puanı çarpanı. [Sonuç](reports/codex/KULTUR-V3-KALITE2A-SONUC.md), taslak [PR #148](https://github.com/sarsiss12-dot/Star/pull/148). **KÜLTÜR-V3-KALİTE.2B**, bildirim, muhasebe ve yetki güvenliği. [Sonuç](reports/codex/KULTUR-V3-KALITE2B-SONUC.md), taslak [PR #149](https://github.com/sarsiss12-dot/Star/pull/149). **KÜLTÜR-V3-KALİTE.3**, yabancı sistemde şirket izni ve fiziksel kuruluş (üretim henüz kapalı). [Sonuç](reports/codex/KULTUR-V3-KALITE3-SONUC.md), taslak [PR #151](https://github.com/sarsiss12-dot/Star/pull/151). **KÜLTÜR-V3-KALİTE.4A**, şirket üretimi, işletme gideri, ayni Mineral payı ve ayrı yerel depo. [Sonuç ve 4B devri](reports/codex/KULTUR-V3-KALITE4A-SONUC.md), taslak PR [#153](https://github.com/sarsiss12-dot/Star/pull/153). **KÜLTÜR-V3-KALİTE.4B**, yükleme izni, gerçek konvoyla teslim, otomatik sevkiyat ve donmuş depo tasfiyesi. [Sonuç](reports/codex/KULTUR-V3-KALITE4B-SONUC.md), taslak PR [#154](https://github.com/sarsiss12-dot/Star/pull/154). **Faz 5 Galaktik Banka** [taslak PR #155](https://github.com/sarsiss12-dot/Star/pull/155) ve [kabul raporu](reports/codex/KULTUR-V3-KALITE5-SONUC.md). Faz 6, ayrı onay gerektiren sonraki pakettir.
4. Diplomasi, endüstri, inşaat ve istihbaratın güçlendirilmesi. İnşaatın her gelişmesi fiziksel yapı ya da yeni inşaat seçeneği açar. Egzotik Bilim özel materyaller kapalıyken de oynanır.
5. Dallara özel yapay zekâ, kalan 12 zirve, genel denge ve saha.
6. En son sentezler.

Açık görevler (KALİTE.1B, 2A, 3 ve 4B'den):

- **Borsa gündemi:** Konsey ay 35–71'de kuruluyor, Borsa on oyunun birinde açılıyor. Oturum aralığı ve gündem sırası incelenecek.
- **AI portal gemisi kaynak planlaması:** maden, alaşım ve enerjiyi birlikte biriktiren hedef; yalnız alaşım biriktirmek denendi ve reddedildi.
- **Şirket (KALİTE.3'ten):** ev sahibinin süre dolmadan izni kaldırması ve karşı teklifi yok (kamulaştırma tazminatı faz 6); enerji tesisi ertelendi, oyunda olağan enerji istasyonu yok; yapay zekâ şirket kurmuyor (faz 11).
- **Kültür yeteneklerinin ekonomik verimliliği:** getiri / bedel ölçümü. 2× ve üstü çarpanda puan ay 60 dolayında açık gelişmeleri bitiriyor.
- **Şirket ekonomisi (4B'den, faz 11 / 13):** inşaat bedeli olağan istasyonun %60'ı oldu; 5 yıllık %20 anlaşma güvenli kısa rotada 60 ayda +41,7 Enerji değeri kazandırıyor (Etki sayılırsa +6,7), uzun rotada +18,1, savaşta −28,4, her dördüncü konvoy kaybolursa −75,9; yerli istasyon +88. Kontrollü dünya ölçümüdür: AI şirket kurmadığı için doğal uzun oyunda ölçülmedi. Sayılar geçici.
- **Yoğun şirket performansı (faz 11 öncesi zorunlu kabul):** 4B'de gerçek konvoylarla ölçüldü. Defterin her filo / konvoy çiftinde stok kopyalaması kaldırıldı. 200 şirketli 100 sistem ay eşli farkı +%62,5'ten +%6,5'e indi; 500 sistemde 19 şirketle günlük p95 +%1,3, 192 şirketle +%34,4 (66,91 ms; ay eşli +%3,3, ay p95 +%9,5; şirketsiz #153 kontrolüne göre). Eşzamanlı yükleme ve rota aramalarını profille; gerektiğinde deterministik dağıtım ve güvenli ortak rota tekrar kullanımıyla azalt. AI yatırımı ve yoğun otomatik kredi açılmadan önce 100/500 sistemde aynı yük ve karışık şirket/kredi stresinde gerilemeyi yeniden ölç ve çöz; teslim kapasitesini, kota/izin denetimini veya muhasebe doğruluğunu düşürerek geçme. Banka pilotunu erteleme; faz 5'in kendi karma yük ölçümünü ve olağan p95 +%5 hedefini koru.

## KALİTE.4A — 30 Aralık 2026 sonuç kabulü ve 4B önceliği

- Kanonik uygulama [PR #153](https://github.com/sarsiss12-dot/Star/pull/153), `codex/stars-kultur-v3-kalite4a-tamamlama`, uygulama HEAD `ff6f919f8a721925202a25912c5fc517e14d5060`. #152 (`451fb02b`) yarım kalan aynı iş, #153 onun üstünde 4 commit ileride ve 0 geride; iki ayrı uygulama değildir. 4A'nın tarihsel uygulama tabanı #153'tür; #152'yi ayrıca birleştirme. Güncel geliştirme tabanı artık #154'tür. Bu incelemede main/Render değişmedi.
- **KISMEN (otomatik teknik kabul geçti, saha ve tam şirket ekonomisi açık).** 7.778 Node PASS / 104 önceki FAIL; 13 yeni motor, 15 Chromium şirket, kültür yerel MP 15/0 (KV16 geçti). Önceki 19 Chromium FAIL aynı; 100/500 şirket kullanılmayan 7 dünyada Save8/RNG bayt eşit. [Rapor ve kanıtlar](reports/codex/KULTUR-V3-KALITE4A-SONUC.md). İnceleme yayımlanan günlüklere dayanır; bağımsız test koşusu yapılmadı. Fiziksel Android, LAN/WAN, Render, özel kayıtlar NOT RUN.
- Gerçek üretim, ayni pay, işletme gideri, tek dönem ve donmuş depo korunumunda teknik kanıt var; yatırımcıya ulaştırılan mal yok. #151 şirketli eski kayıt yeni sürümde açılır; üretim yapılmış kaydın #151'e geri açılması açıklamalı reddedilir.
- **4B bitti (KISMEN):** [sonuç](reports/codex/KULTUR-V3-KALITE4B-SONUC.md). Sırada faz 5 Galaktik Banka; henüz görev verilmedi, başlamadı.
- Devir sözleşmesi: [4A raporunun §6'sı](reports/codex/KULTUR-V3-KALITE4A-SONUC.md#6-4b-devir-sözleşmesi). Sonrasında 5 Banka, 6 temerrüt/teminat/kamulaştırma, 7–9 zayıf kültür dalları (diplomasi/inşaat ve sanayi/istihbarat), 11 dallara özel AI, 12 normal dal/zirve kabulü, 13 genel denge ve saha, en son 14 sentezler. Multiplayer sohbet askıda.

## KALİTE.4B — 31 Aralık 2026 sonuç incelemesi

- **KISMEN — teknik teslim kabulü geçti, doğal denge ve saha açık.** [Taslak PR #154](https://github.com/sarsiss12-dot/Star/pull/154), `codex/stars-kultur-v3-kalite4b`, test edilen uygulama HEAD `970e66f00ea5511a576daf6411ed46bfab15bf55`. #153'ün devamıdır. Kullanıcıya göre Render halen #153; bu incelemede canlı Render doğrulaması, yayın, merge ve ücretli işlem yapılmadı.
- [Rapor ve ham kanıtlar](reports/codex/KULTUR-V3-KALITE4B-SONUC.md): yeni motor 20/0 + MP 6/0, tam Node 7.804 PASS / aynı 104 eski FAIL; Chromium 26 sıralı koşuda aynı 19 eski FAIL, şirket ekranı 15/0, kültür MP 16/0 (KV17). Kullanılmayan/kapalı işlevli yedi 100/500 sistem dünyasında aylık Save8/RNG eşit. Muhasebe örneğinde 30 ayda 117,6 Mineral ayrıldı: 100,8 teslim ve 16,8 kayıp, son rezerv/depo/yolda sıfır. Sonuç bağımsız yeniden test değil; depodaki günlüklere dayanır. Eski FAIL'ler kapanmış sayılmaz.
- **Şirket ekonomisi artık gerçek:** inşa, üretim, ev sahibi payı, ayrı yükleme izni, otomatik fiziksel konvoy, tek teslim ve donmuş depo tasfiyesi birlikte işler. Ancak güvenli kısa rota / %20 / 5 yıl senaryosu Etki maliyeti dahil sadece +6,7 Enerji eşdeğeri; uzun rota −16,9, yerli istasyon daha iyi. %30, savaş ve sürekli kayıp riski getiriyi aşındırır. Bu değerler geçici; doğal AI yatırımı ve 60/120 aylık denge faz 11/13'te ölçülmeden nihai buff/bedel kararı alınmaz.
- **Kayıt uyumluluğu:** #153 stoklu kayıt #154'te açılır; #154'te sevkiyat yapılmış kayıt #153'e geri açılmaz (açıklamalı ret). Testte ayrı sevkiyat öncesi yedek tut; eski canlı ortama deneme kaydı aktarma. Fiziksel Android, LAN/WAN, Render ve özel oyuncu kayıtları NOT RUN.
- **Sonraki sıra değişmedi:** 5 Galaktik Banka ve gerçek teslimli kredi → 6 temerrüt (teslimden sonra vade, ödenmezse 90 günlük koruma), teminat, fesih/kamulaştırma ve sigorta → 7–9 zayıf dallar → 11 AI → 12 normal dal/zirve → 13 genel denge/saha → 14 sentezler. Banka aynı fiziksel sevkiyat ve tek makbuz altyapısını kullanmalı; yolda/rezervdeki ya da erişilemeyen yabancı depo malı harcanabilir stok sayılmaz. Banka tesis pilotunda bildirim ve kolay panel erişimi, kaynak/özel materyal desteği, faiz ve aynı/farklı malda ödeme, indirim/vade uzatma; temerrüt savaş gerekçesi ayrı faz 6. Faz 11 öncesinde yukarıdaki yoğun performans şartı kapanmalı. Yeni uygulama görevi henüz verilmedi; MP sohbet askıda.

## Saha görevleri — 29 Aralık 2026 (kullanıcı cihaz testi)

**SAHA-UX-ACİL.0 sonucu:** üç görev uygulandı, [sonuç](reports/codex/SAHA-UX-ACIL0-SONUC.md), taslak [PR #150](https://github.com/sarsiss12-dot/Star/pull/150). Cihaz kabulü açıktır.

| Görev | Uygulama | Chromium 800×360 / 844×390 / 740×320 | Host / misafir | Kullanıcının telefonu |
|---|---|---|---|---|
| SAHA-UX-01 | Bitti | PASS | PASS | NOT RUN |
| SAHA-UX-02 | Bitti | PASS | PASS | NOT RUN |
| SAHA-UX-03 | Bitti | PASS | ortak ekran, sayaç menüsü PASS | NOT RUN |

Görevlerin özgün metni aşağıda durur.

Kullanıcının 2211.06 / 2212.05 civarı görüntüleri ve bildirdiği üç oynanış/arayüz sorunu; test edilen cihaz sürümü/HEAD kesinleştirilmedi. Bunlar yeni kültür özelliklerinden bağımsız kalite hatalarıdır. **Öncelik önerisi: SAHA-UX-ACIL.0, şirket pilotu (faz 3) öncesi ayrı, dar düzeltme paketi.** Aşağıdaki kabul koşulları gerçek oyun arayüzünde sınanacak; mevcut uzaktan inşaat motoru yeniden yazılmayacak.

### SAHA-UX-01 · İnşaat gemisi — tek yapı listesi ve otomatik iş kuyruğu (P1)

- Bir veya daha fazla kullanılabilir inşaat gemisi olan oyuncu, haritada uygun bir sisteme tıkladığında sağ Sistem panelinde doğrudan **tek** uzay yapısı kataloğu görmeli. Gemiyi ayrıca seçmek, sisteme yönlendirmek veya vardığında aynı yapıyı tekrar seçmek zorunda kalmamalı.
- Yapı seçildiğinde motor uygun, yasal ve güvenli rotası olan boş gemiyi tercihen en erken varacak şekilde atamalı; gemi otomatik hedefe gidip geçerli koşullar altında inşa etmeli. Zaten hedefteki uygun boş gemi doğrudan başlasın.
- Oyuncu başka uygun bir sistemde yeni yapı seçerse ve boş gemi yoksa talep kaybolmadan bekleyen iş kuyruğuna girsin; gemi boşalınca sıradaki uygun işe otomatik geçsin. Mevcut birden fazla gemiyle paralel iş yürütebilsin. Kaynak/izin/teknoloji/rota/yerleşim şartları, iptal ve gemi kaybı geçerli motor kapılarından geçsin; engel varsa anlaşılır durum ve gerekçe; iki kez kaynak düşümü, aynı iş için iki gemi veya mükerrer yapı yok.
- Aynı sağ panelde yerel/uzaktan/otomatik inşaat için yinelenen bina listelerini kaldır; maliyet, süre, kilit nedeni, gemi/iş durumu ve mümkünse tek tıklamayla kuyruk iptali tek katalogla ilişkili gösterilsin. Tüm mevcut normal ve kültürel yapı seçenekleri korunmalı. Uzun liste kaydırılabilir olmalı.
- Kabul: tek gemiyle iki farklı sistemde ardışık sipariş; iki gemiyle paralel sipariş; hedefte gemi var/yok; meşgul ve boş gemi; iptal, yetersiz kaynak, rota kapanması, gemi kaybı, aynı yapıya çift dokunma; kayıt-yükleme ve host/misafir aynı emir/tek maliyet. Mevcut `construction.js / RemoteConstruction` ve yapım kapıları esas alınır, kullanıcıya ikinci manuel adım dayatılmaz.

### SAHA-UX-02 · Kültür gelişmesi uygunluk bildirimlerinin spam yapması (P1)

- Kültür puanı her arttığında veya çok sayıda gelişme aynı anda ödenebilir hale geldiğinde her düğüm için ayrı **“Kültür seçilebilir”** olay/bildirim kartı çıkmasın. Bu uygunluk olaylarını üstteki oyun olay akışından kaldır; kültür düğümünde seçilebilir durum ve gerekirse kültür menüsünde tek, pasif sayaç/gösterge yeterli. Gerçek tamamlanma ve önemli diplomatik/oyun olayları kaybolmasın.
- Kabul: aynı anda birden fazla kapı açılması, aylık puan kazanımı, çarpan 0,25×/1×/5×, puan harcayıp tekrar eşik geçme, kayıt-yükleme, MP yeniden bağlanma; uygunluk kartı yığını/tekrarlı event yok, doğru seçilebilir düğümler var. `cultureEligibleNote` yolu ve mevcut arşiv/bildirim regresyonu denetlenecek.

### SAHA-UX-03 · Sol panel akordiyonu — bütün seçenekler erişilebilir (P1)

- Sol menü akordiyonu açıldığında bütün oyun seçenekleri erişilebilir olmalı; mevcut seçenekler kesilmemeli, oyun alt barı/üst kaynak çubuğu arkasına taşmamalı. Kompakt, ekran yüksekliğine duyarlı yerleşim ve gerektiğinde menünün kendi dikey kaydırması; seçenekleri gizleyerek veya okunamaz küçültüp geçiştirmek yok.
- Kabul: 800×360, 844×390 ve daha dar Android yatay görünümünde, üst/alt çubuklarla ve tarayıcı adres çubuğu farklıyken son öğeye kaydırma ve tıklama; kültür açık/kapalı, Gelişmiş Diplomasi dahil mevcut bütün seçenekler; aç/kapat, kaydırma, uzun etiket, yatay taşma ve SP/MP ortak ekran. Sonraki Şirketler/Banka menülerine de yer kalacak biçimde ölçeklenebilir olmalı.

Fiziksel cihaz kabulü yapılmadan PASS yazılmaz.

Değişmez kararlar: portallar kalıcı ve kamusal; askerî ikmal yalnız fiziksel taşımacılıkla. Multiplayer sohbet askıda. Aşağıdaki tablo tarihseldir; sırası bu listeyle değişti.

Kanonik son uygulama: KÜLTÜR-V3-KALİTE.4B, `codex/stars-kultur-v3-kalite4b` (taslak PR [#154](https://github.com/sarsiss12-dot/Star/pull/154), #153 üstünde). Kültür: **62/64 normal + 1/13 zirve + 0/15 sentez = 63/92 işlevsel** (bu fazda düğüm açılmadı). Varsayılan kapalı/deneysel; genel denge ve doğal kullanım açık. İki ana ağaç, kalıcı tek uzmanlık kuralı korunur.

| Sıra | İş | Durum / kabul ölçütü |
|---|---|---|
| Bitti | SAHA-MATERYAL-KABUL2, kültür öncesi teknik kabul | #133 üstünde, teknik işler geçti |
| Bitti | KÜLTÜR-V3-ÇEKİRDEK: katalog, puan, satın alma, İnşaat'ın ilk dört düğümü | #135, teknik testler |
| Bitti (kısmen) | AĞAÇLAR-1/2/3: altı ağaç, kalıcı seçim kilitleri, habitat 5/10, 61 işlevsel düğüm | #136–138; DH3 ve SH3 için mekanik tetikleyici eksik, denge açık |
| Bitti (kısmen) | KÜLTÜR-V3-KALİTE.0/.1: ET2 tedarik, liman imtiyazı, Ticaret Merkezi, tüm dalların denetimi | #139–140; gerçek aracılık var, AI fiyat dengesi ve ET3 maddi sigorta açık |
| Bitti (kısmen) | KÜLTÜR-V3-BOYUTSAL.1 / P1: BB2 tek seferlik boyutsal sevkiyat | #141, gerçek tek teslim ve MP/kayıt testleri geçti; 2 D, 12 gün/D ve geçici bedel, BB3 sivil menzili ve süre dengesi açık |
| Bitti (kısmen) | KÜLTÜR-V3-BOYUTSAL.2 / P2: Kalıcı Portal Gemisi (BB4) | [Sonuç](reports/codex/KULTUR-V3-BOYUTSAL2-SONUC.md). Gemi, 45 gün hazırlık, tek tüketim, kalıcı kamusal çift, elle geçiş, harita, kayıt ve MP çalışıyor. Bedel, süre ve doğal denge geçici; rota, AI ve konvoy P3'te |
| Bitti (kısmen) | SAVAŞ-DAVET-PAKT.0: riskli savaş davetleri ve toplu davet | [Sonuç](reports/codex/SAVAS-DAVET-PAKT0-SONUC.md), taslak [PR #143](https://github.com/sarsiss12-dot/Star/pull/143). Paktlı devlete açık ihlal şartlı davet, tek onay ekranı, AI kararı, kayıt ve MP çalışıyor. AI bedelleri geçici; doğal oyunda kabul görülmedi, saha açık. 8 davet ve 16 kayıt satırı sınırı P3-A'da kaldırıldı. |
| Bitti (kısmen) | KÜLTÜR-V3-BOYUTSAL.3 / P3: portallar rota ağında, AI ve konvoylarda; toplu davet sınırı | [Sonuç](reports/codex/KULTUR-V3-BOYUTSAL3-SONUC.md), taslak [PR #144](https://github.com/sarsiss12-dot/Star/pull/144). Filo ve konvoy tercihi, gerçek geçiş ve teslim, AI sipariş zinciri, kayıt ve MP çalışıyor. AI doğal oyunda BB4 almıyor ve portal kurmuyor; eşikler geçici. Portaldan askerî ikmal ve portal savunması ayrı tasarım kararı. |
| 1 (eski sıra) | Ekonomi kalite devamı | ET3 gerçek maddi sigorta, aracılıkta kıtlığa göre AI fiyat/risk, ET0–2 kullanım kalitesi, EF üretim getirisi; BB2 süre/bedel ve düzenli/yurt içi taşıma ayrı ölçüm. |
| 3 | Diğer normal kültür yetenekleri ve zayıf etkiler | DH3 için gerçek AI kültür teklifi; SH3 için konvoy karşılığı; Egzotik/Filo alan kontrolü, temel bilgi düğümleri, üretim kapasitesi, drone dengesi. Kilidi yalnız gerçek etkide aç. |
| 4 | Kalan 12 nihai güç | ET4/EF4, Titan, Kale, Tekillik, Leviathan, Yörünge Uygarlığı, Mega Endüstri, diplomasi ve istihbarat zirveleri. Paketlere böl, gerçek farklı oynanış ve karşı hamle. |
| 5 | Kapsamlı kültür AI | BB4 seçimi ve portal gemisi için birikim dahil. Bağımsız ağaç ve dal seçimi, gerçek zirve/yetenek kullanımı, karşı hamle ve fırsat maliyeti; kültür off regresyonu. |
| 6 | Genel kültür denge ve kalite kabulü | 100/500 sistem doğal kampanya, ekonomi/siyasi/askerî etki, kullanım ve süre dağılımı. Zayıf/ezici ağaçları kanıtla ve düzelt; 20 tarihsel/diğer atlanan test ortam uygun olduğunda. |
| **7 — En son** | **15 kültür sentezi** | Altı ana ağacın 15 ikili eşleşmesinin tamamı; mevcut 13 uzmanlığın ağaçlar arası 70 ikili varyantı tasarım matrisiyle karşılanacak. 15 sentez başlığı, 70 ayrı düğüm zorunluluğu değil. Her iki seçili dalın zirvesine bağlı gerçek birleşik yetenek, uzmanlığa özgü anlamlı fark, karşı hamle, AI kullanımı ve son birleşik denge; iki ağaç/tek dal sınırı korunur. Önce tasarım onayı, sonra uygulama paketleri. |
| Paralel | Saha kabulü | Fiziksel Android, LAN/WAN, Render ve özel oyuncu kayıtları. Kullanıcının cihaz testi yoksa geliştirmeyi bekletmez; NOT RUN ayrı. |
| Askıda | Multiplayer sohbet | Kullanıcı yeniden açana kadar plan dışı; MP yetki/Save8/gizlilik regresyonları devam eder. |

## SAVAŞ-DAVET-PAKT.0 — yeni karar ve kabul

> Uygulandı (KISMEN), 27 Aralık 2026: [sonuç](reports/codex/SAVAS-DAVET-PAKT0-SONUC.md). Aşağıdaki karar metni olduğu gibi korunur.

Kullanıcı, saldırmazlık paktı nedeniyle çoğu devletin savaş davetine kapalı olmasını istemiyor. **Bilinen uygun devletlerin tamamına koşullu davet gönderilebilmeli.** Mevcut kaynak #141 `diplomacy.js warSupportGate` saldırmazlık paktını doğrudan reddediyor; `declareWar` ise pakt ihlalini zaten işler (`remember`, `oathBreakRecord`, üçüncü devletlerde −14 ilişki). Yeni paralel savaş motoru değil, bu mevcut kuralın davetlere güvenli genişletilmesi.

- İlan öncesi savaş hazırlığı ve mevcut savaşın destek davetinde NAP olan devlet listeden kaybolmasın / düğme kilitlenmesin: **"Kabul ve savaşa katılım pakt ihlali yaratır"** açık koşulu. Hedefle ittifakı olanlar için mevcut `breakAlly` şartı ve meşru fesih/ihanet kuralları korunur; yapılabilen koşullu davetler listelenir. Normal yasal savaş şartı olmayanlar (doktrin, gerçek vasallık/federasyon yetkisi, geçerli zorunlu barış dönemi, temas yok, karşı tarafta fiili savaş, gerçek Konsey yasağı gibi) davetle otomatik aşılmaz.
- Davet/karşı teklif/salt kabul edilen ön taahhüt, NAP'ı tek başına bozmaz ve ceza kesmez. Gerçek katılımda mevcut `declareWar`/anlaşma atomik yolundan pakt ihlali, hafıza/itibar ve mevcut ilişki cezası **bir kez**. Pakt ceza hesaplanmadan önce yanlışlıkla silinmez. Katılım gerçekleşmez, plan iptal olur/sona erer veya yetki reddedilirse ücret/ceza/ihlâl yok. Yeni pakt/değişen savaş tarafları/şartlar varsa yeniden onay.
- İnsanda açık, geri dönülemez sonuç onayı; AI'da gerçek vaatler (kaynak, toprak vb. mevcut sözleşme hakları), ilişki/sadakat/onur, karakter, savaş gücü/başarı, rota, diğer savaşlar, ekonomik çıkar ve itibar kaybına göre ret/karşı teklif/kabul. Dürüst devletlerin kolayca ihanete zorlanması yok, çıkarcı devletler yeterli faydayla ihlali göze alabilmeli. Daha önce doğrulanmış AI teklif ve savaş mantığı korunur. Askerî rota bulunamaması/iznin eksikliği mümkünse uyarı/karar girdisi; sahte geçiş hakkı/otomatik katılım yok.
- **Tüm uygun devletlere davet gönder** / çoklu seçim; tek toplu önizleme ve açık onay, her devlet için ayrı mevcut teklif/yanıt, vaat edilen harcama toplamı ve gerçek rezerv kontrolü, tek taraflı otomatik savaş/ödeme yok. Zaten katılanlar/bekleyen teklif/ret ve bekleme süresi korunur; yinelenen teklif ve aynı kaynak vaadini iki kez harcama yok. Düşmanlığın gerçek tarafları veya bilinmeyen devletler için güvenli liste gerekçeleri. Mevcut federasyon/vasallık ve saldırmazlık haricindeki savaş yetkileri aynen.
- Kabul: NAP'lı davet gönderme, reddetme/karşı teklif, hazırlığın iptali, gerçek savaşta tek ihanet cezası, çoklu davet ve ödeme, mevcut ittifak feshi regresyonu, AI onurlu/çıkarcı karşılaştırması, izin değişimi, MP host+misafir açık rıza, kayıt/RNG ve 100/500 sistem performansı. Kültür kapalı dünyada bu fazın **amaçlanan** diplomasi değişikliği normal oyuna da uygulanır; kapsam dışı kontrol eşdeğerliği ve fark raporu ayrı. Multiplayer sohbet askıda.

Aşağıdaki bölümler tarihsel plan kaydıdır.

---
# 95B sonrası güncel yol haritası — 16 Ekim 2026

95B tamamlandı: üç federasyon türü; kaynak karşılıklı avantajlar; anayasa, kabul/ihraç/seçim ve savaş kararları; açık oyuncu onayı; 12 aylık tür geçişi ve kabulden 120 aylık bekleme; AI'nın bağımsız siyasi kuruluş/yönetimi; kompakt mevcut panel. 78 paket / 4764 başarılı kontrol / 0 kalan / 0 zaman aşımı. Save v8 ve tek 2B kamera korunur. `STARS-GELISTIRME-NOTLARI-2026-10-15.md` aynen korunmuştur.

| Planlı faz / iş | Korunan kapsam |
|---|---|
| 95C — başlamadı | Federasyon ortak seferleri, müttefik destek hedefleri, toplanma noktaları, farklı hızlarda kuvvet koordinasyonu, gerçek savaş katkısına göre paylaşım |
| 95D — başlamadı | Benzersiz devlet/federasyon isimleri, amblemler, Rastgele Amblem, harita kimliği ve savaş katılım önizlemesi |
| 95E — başlamadı | Galaktik Haber Ağı, kalıcı gelen kutusu ve uzaktan inşa emirleri; gerekirse alt fazlar |
| 96A / bağımsız erken denetim | Kaynak bazlı sözleşmeler, rota/gelir şeffaflığı ve gerçek konvoylar; yeni kaynak çoğalması kanıtlanırsa ayrı öncelikli bakım |
| Süren kalite çalışmaları | Federasyon türlerinin uzun dönem dengesi, doğal kampanyada çeşitlilik/istikrar, geç oyun bilgi sınırları ve tohum 99 güvenli keşif/ikmal dengesi |

Yedi kaynaklı Ekonomi ekranı; sığınmacı/diğer olayların diplomatik tutarlılığı; pre-game portre ve sekiz köken; casuslukla rakip teknoloji/karşı araştırmalar; stratejik AI; bilim/doktrin/tür uzun dönem dengesi; harici ses dosyası olmadan JavaScript fiziksel enstrüman modellemeli doğal müzik korunur. Eğik/döndürülebilir kamera geri getirilmeyecek. Fiziksel Android kabulü açık kalır.

95C/95D/95E başlatılmadı. GitHub yayını ayrı talimatla yapılır. Aşağıdaki eski “95B başlamadı” ifadeleri tarihsel kayıttır; güncel durum bu bölümdür.

---
# 95A sonrası güncel yol haritası — 16 Ekim 2026

95A tamamlandı: ortak AI bilgi gözlemi/tahmini, temel devlet seferi ve savunma, ulaşılabilir hami, diplomatik tekrar beklemesi, casusluk siyasi filtreleri/pasif atama, inşaat meşguliyeti, kararlı iç ihtiyaç ve bekleyen keşfin hesap maliyeti. 77 paket / 4696 kontrol; ölçülen gerilemeler ve geç oyun sınırları açık risklerde. 15 Ekim GitHub geliştirme notu aynen korunur.

| Planlı faz | Korunan kapsam |
|---|---|
| 95B — başlamadı | Üç federasyon türü, yasalar/oylamalar, üyelik ve tür reformu; mevcut sonuç/bilgi sınırlarının hedefli denetimi |
| 95C | Federasyon ortak seferleri, müttefik destek hedefleri, farklı hızlarda kuvvet koordinasyonu, gerçek katkıya göre paylaşım |
| 95D | Benzersiz devlet/federasyon isimleri, amblemler, Rastgele Amblem, harita kimliği ve savaşa katılım önizlemesi |
| 95E | Kalıcı Galaktik Haber Ağı, gelen kutusu ve uzaktan inşa emirleri; gerekirse ayrı alt fazlar |
| 96A | Kaynak bazlı ticaret sözleşmeleri, rota/gelir şeffaflığı, gerçek konvoylar |

Ayrıca yedi kaynaklı Ekonomi ekranı; sığınmacı/olay tutarlılığı; pre-game portre ve sekiz köken; casuslukla rakip teknoloji/karşı araştırma; uzun dönem bilim/doktrin dengesi; kriz/isyancı AI bilgi sınırları; güvenli keşif/ikmal dengesinin kalan tohum sorunları; harici ses dosyası olmadan JavaScript fiziksel enstrüman modellemeli doğal müzik korunur. Yeni kanıtlanan ticaret kaynak çoğalması ayrı öncelikli bakım işidir.

Tek 2B kamera kalıcı tercihtir; eğim/döndürme tekrar eklenmeyecek. Fiziksel Android kabulü açık kalır. 95B’ye otomatik geçilmez, GitHub yayını ayrı talimat gerektirir. Aşağıdaki önceki metinlerdeki “95A başlamadı” ifadeleri tarihsel kayıttır.

---

# 94D.1 sonrası güncel yol haritası — 16 Ekim 2026

94D.1: oyuncu savaşa katılım kartları/isteğe bağlı duraklatma, bağımsız Savaşlar katmanı, bilgi sınırı düzeltmesi ve rastgele sınır olayının kaldırılması. Önceki 94D mobil bilim, tek 2B kamera ve gezegen savaş göstergeleri korunur. Bu not yalnız tamamlanan dar kapsamı günceller.

GitHub'dan alınan **STARS-GELISTIRME-NOTLARI-2026-10-15.md** değiştirilmeden korunmuştur. Oradaki tarihsel 94D durumundan bağımsız olarak güncel teslim 94D.1'dir. Aşağıdaki planlar yeni fazları başlatmaz:

| Önerilen faz | Korunan kapsam |
|---|---|
| 95A | Diplomasi/vasallık/casusluk AI gerekçeleri ve bilgi sınırları; AI konsey, inşa gemisi, araştırma ve stratejik karar denetimi; tohum 99 keşif/ikmal beklemeleri |
| 95B | Üç federasyon türü, yasalar/oylamalar, üyelik ve tür reformu |
| 95C | Koordineli federasyon seferleri, müttefik destek hedefleri, gerçek katkıya göre toprak paylaşımı |
| 95D | Benzersiz devlet/federasyon isimleri, amblemler ve Rastgele Amblem, harita kimliği; savaşa katılım önizlemesi |
| 95E | Kalıcı Galaktik Haber Ağı, diplomatik gelen kutusu ve uzaktan inşa emirleri; gerektiğinde ayrı alt fazlar |
| 96A | Kaynak bazlı ticaret sözleşmeleri, rota/gelir şeffaflığı ve gerçek konvoylar |

Ayrıca yedi kaynaklı Ekonomi ekranı, sığınmacı/olay diplomatik tutarlılığı, pre-game portre ve sekiz köken denetimi, casuslukla rakip teknolojisi/karşı araştırma, uzun dönem özel teknoloji dengesi ve harici ses dosyası olmadan JavaScript fiziksel enstrüman modellemeli doğal müzik korunur. Yeni kanıtlanan kaynak çoğalması ayrı öncelikli bakım işidir; 94C düzeltmeleri korunur. Fiziksel Android kabulü otomatik testlerden ayrı kalır.

95A başlatılmadı. Yeni federasyon mekanikleri, haber arşivi veya devlet amblemleri bu fazda eklenmedi. GitHub yayını ayrı talimat gerektirir. Aşağıdaki metinler tarihsel plan kaydıdır.

---

# 94D sonrası güncel plan — 15 Ekim 2026

94D uygulama ve otomatik regresyon teslimi tamamlandı. Mobil bilim düzeni, tek 2B kamera, diplomasi tutarlılığı, gezegen savaş göstergeleri ve sınır örnekleme düzeltmeleri için FAZ94D-RAPOR.txt esas alınır. Önceki eğim/döndürme planları geçersizdir; bu özellik kullanıcı isteğiyle kaldırıldı.

**Önerilen sonraki ana faz: 95A — Stratejik AI ve Bilgi Sınırları. Başlatılmadı.**

- Sefer/ortak varış, savunma/ikmal koordinasyonu; ekonomi/fraksiyon/araştırma ihtiyaçlarının ortak planı.
- 94B güvenli keşif ve rezervasyonunu koruyarak tohum 99 bekleme/ikmal/rota maliyeti.
- AI bilgi sınırları, casusluk faydası, teklif tekrar bütçesi ve eski doktrin değerleri.
- Gerçek tarayıcı ve Android kabulü: kompakt bilim, adres çubuğu, yön değişimi, PWA geri dönüşü, yoğun etiketler. Eğik kamera yeniden eklenmeyecek.

Korunan bağımsız işler:

- Yeni kanıtlanan ticaret kaynak çoğalması/rota bütünlüğü hatası ayrı öncelikli bakım; 94C düzeltmeleri korunur.
- İnşa gemisi panelinden uzaktan emirler; yedi kaynaklı Ekonomi ekranı; gerçek ticaret konvoyları.
- Diplomasi UX, sığınmacı ve diğer olayların gerçek siyasi koşullarla tutarlılığı.
- Pre-game portre ve sekiz köken denetimi.
- Casuslukla rakip teknolojisi öğrenme ve karşı araştırma; üç ağacı koruyan uzun dönem özel teknoloji dengesi.
- Etkisiz eski shipSpeed alanının ayrı denge incelemesi.
- Harici ses dosyası olmadan JavaScript fiziksel enstrüman modellemeli doğal müzik prototipi ayrı ileri faz.

GitHub yayını ayrı talimat gerektirir. Aşağıdaki planlar tarihsel kayıttır; bu bölüm önceliklidir.

---

# 94C sonrası güncel plan — 15 Ekim 2026

94C tamamlandı: sade kamera menüsü, hafif affine eğim ve doğru seçim;
AI kalite ölçümleri; kanıtlanan aylık ticaret çoğalması, yanlış rota ve aynı
ay tekrar uygulama düzeltmesi. Güncel raporlar FAZ94C-RAPOR.txt,
KAMERA-94C.md ve AI-KALITE-DENETIMI-94C.md dosyalarındadır.

**Önerilen sonraki ana faz 95A — Stratejik AI ve Bilgi Sınırları.**
94D veya 95A bu teslimle başlatılmaz; kapsam kullanıcı tarafından onaylanmalıdır.

- AI kararlarının sensör/istihbarat sınırları; gizli rakip durumunun kullanılmasının denetimi.
- Sefer düzeyinde birlikte varış, savunma ve ikmal koordinasyonu.
- Fraksiyon talepleri, ekonomik darboğazlar ve araştırma önceliklerinin ortak planı.
- 94B güvenli keşif korunarak tohum 99 bekleme/ikmal dönüşü ve rota önbelleği maliyeti.
- Casusluk operasyonlarının somut faydası, anlaşma kalitesi ve tekrar bütçesi.
- Eski izolasyonist AI kimliği ile güncel doktrin kataloğu uyumu.
- Resmî savaş sonuçlarının kaydı ve gözlemci ölçümlerinin standardizasyonu.

Korunan bağımsız ileri işler:

- Ticaret bütünlüğü: 94C'de kanıtlanan aylık stoksuz çoğalma düzeltildi. Yeni
  kanıtlanan kaynak çoğalması ayrı öncelikli bakım işi olmalı. Tüm ticaret yollarının
  kapandığı iddia edilmez; gerçek konvoylar ve rota modeli ayrı geliştirmedir.
- İnşa gemisi panelinden uzaktan inşa emirleri.
- Yedi kaynak için detaylı Ekonomi ekranı ve gerçek ticaret konvoyları.
- Kompakt diplomasi arayüzü; sığınmacı ve diğer olayların diplomatik tutarlılığı.
- Pre-game portre sorunu ve sekiz kökenin metin/etki denetimi.
- Casuslukla teknolojik istihbarat ve buna dayalı karşı araştırmalar.
- Uzun geç oyun doktrin/etik/tür dengesi; mevcut üç bilim ağacı korunur.
- Eski etkisiz shipSpeed alanının bağımsız denge incelemesi.
- Harici ses dosyası olmadan JavaScript fiziksel enstrüman modellemeli hafif,
  doğal müzik prototipi ayrı ileri faz olarak korunur.
- Fiziksel Android kabulü: eğik kamera, arka plan dönüşü, yön değişimi ve düşük
  donanım performansı. Otomatik testlerden ayrı, bu teslimi durdurmayan kabul işi.

GitHub yayını ayrı talimat gerektirir. Aşağıdaki eski faz planları tarihsel
kayıttır; güncel durum yukarıdadır. 94A kamera ve 94B güvenli keşif tamamlanmış
altyapıdır; hafif eğim artık 94C'de uygulanmıştır.

---

# 94B sonrası güncel plan — 15 Ekim 2026

94B tamamlandı: oyuncu/AI ortak güvenli keşif, devlet bazında hedef
rezervasyonu, gerçek rota/kapı/ikmal puanlaması, bekle/devam et ve manuel
kontrol önceliği. Ayrıntı FAZ94B-RAPOR.txt ve KESIF-94B.md dosyalarındadır.

**Sıradaki ana faz 94C — Kapsamlı AI Kalite Kontrolü, Ekonomi, Savaş,
Diplomasi ve Stratejik Karar Denetimi.** Bu teslim 94C'yi başlatmaz.
Tohum 99'daki keşif gerilemesi, güvenli bekleme süreleri ve büyük harita
maliyeti bu denetimde izlenmeli; her tohumda iyileşme iddiası yoktur.

Korunan ileri işler:

- Öncelikli bağımsız ticaret kaynak çoğalması ve rota bütünlüğü denetimi.
  Gerçek çoğalma kanıtlanırsa ayrı, öncelikli bakım fazı açılmalı.
- İnşa gemisi panelinden uzaktan inşa emirleri.
- Yedi kaynak için detaylı Ekonomi ekranı; gerçek ticaret konvoyları.
- Kompakt diplomasi UX; sığınmacı ve diğer olayların diplomatik tutarlılığı.
- Pre-game portre sorunu ve sekiz kökenin metin/etki denetimi.
- Casuslukla teknolojik istihbarat ve buna dayalı karşı araştırmalar.
- Stratejik AI ve uzun geç oyun doktrin/etik/tür dengesi.
- 94A kamera korunur; perspektif/eğme ayrı ihtiyaç ve koordinat/Android
  doğrulamasıyla gelecekte ele alınabilir.
- Eski etkisiz shipSpeed alanının bağımsız denge incelemesi.
- Harici ses dosyası olmadan JavaScript fiziksel enstrüman modellemeli
  hafif ve doğal müzik prototipi, ayrı ileri faz.

GitHub yayını ayrı talimat gerektirir. Aşağıdaki geçmiş planlar tarihsel
kayıttır; tamamlanan güvenli bilim keşfi işi artık 94B kapsamındadır.

---

# 94A sonrası güncel ileri plan — 14 Ekim 2026

94A galaksi kamerası: ortak koordinat dönüşümü, güvenli pan/pinch,
isteğe bağlı döndürme, odak/açı düğmeleri ve Canvas yaşam döngüsü koruması.
Eğik/perspektif görünüm uygulanmadı; ancak ayrı gereksinimle ve doğru
seçim/Android performansı kanıtlanarak ileride ele alınabilir.

Bu teslim sonraki fazı otomatik başlatmaz. Korunan bağımsız işler:

- Öncelikli ticaret kaynak çoğalması ve rota bütünlüğü denetimi. Gerçek
  çoğaltma kanıtlanırsa ayrı öncelikli bakım fazı; 94A kapsamı büyütülmedi.
- Bilim gemilerinin akıllı/güvenli keşfi, korsandan kaçınma, hedef rezervasyonu.
- İnşa gemisi panelinden uzaktan inşa emirleri.
- Yedi kaynak için detaylı Ekonomi ekranı.
- Gerçek ticaret konvoyları ve stok/kayıp/teslim muhasebesi.
- Kompakt diplomasi arayüzü, olay tutarlılığı ve sığınmacı olayı koşulları.
- Pre-game portre hatası ve sekiz kökenin metin/etki denetimi.
- Casuslukla öğrenilen rakip teknolojisi ve buna dayalı karşı araştırmalar.
- Stratejik AI, uzun geç oyun doktrin/etik/tür dengesi.
- Eski etkisiz shipSpeed alanının ayrı denge incelemesi.
- Harici ses dosyası olmadan JavaScript fiziksel enstrüman modellemeli müzik.

GitHub'a yayın ayrı yetki gerektirir. Aşağıdaki eski faz planları tarihsel
kayıttır; güncel durum bu bölüm ve FAZ94A-RAPOR.txt'dir.

---

# 93E.1 sonrası güncel yol haritası — 14 Ekim 2026

93E.1 tamamlandı: eksik altı doktrine teknoloji, iki yeni bina, gerçek
askerî/istihbarat/savunma etkileri. Sekiz kalıcı doktrinin doğrudan teknoloji
koşulu vardır. Katalog ve erişim tablosu BILIM-93E1.md içindedir.

- **Öncelikli bağımsız denetim:** ticarette kaynak çoğalması ve rota bütünlüğü.
  Gerçek kaynak çoğaltma kanıtlanırsa ayrı, öncelikli bakım fazında düzeltilmeli.
  93E.1 bu iddiayı çözülmüş veya yeni bir testle kanıtlanmış saymaz.
- **94A — Galaksi Kamerası:** sıradaki büyük arayüz fazı; mobil seçim,
  kaydırma ve yakınlaştırma. Bu teslimde başlanmadı.
- Bilim gemilerinin güvenli otomatik keşfi, korsanlardan kaçış, hedef rezervasyonu.
- İnşa gemisinden uzaktan inşa emirleri.
- Ekonomi ekranı; gerçek ticaret konvoyları ve gerçek kayıp/teslim muhasebesi.
- Diplomasi arayüzü, olay tutarlılığı ve sığınmacı olayının diplomatik koşulları.
- Pre-game portre hatası ve köken/metin/gerçek etki denetimi.
- Casuslukla teknolojik istihbarat ve öğrenilmiş rakip teknolojisine karşı araştırma.
- Gelişmiş stratejik AI ve uzun geç oyun doktrin/etik/tür dengesi.
- Harici ses dosyası olmadan JavaScript fiziksel enstrüman modellemeli hafif müzik.
- Eski shipSpeed doktrin alanının etkisiz üretim cezası için ayrı denge incelemesi;
  bu faz yalnız yeni militaryBuildMul bonusunu gerçek üretime bağlar.

Yeni bilim ağacı veya civic teknolojisi planlanmadı. GitHub yayını ayrı izin
olmadan yapılmaz. Aşağıdaki eski faz başlıkları tarihsel kayıttır, güncel
sıra bu bölümdür; önceki planların ayrıntıları silinmemiştir.

---

# 93E sonrası güncel ileri plan — 14 Ekim 2026

93E'nin ilk 12 özel teknoloji ve üç mod kapsamı BILIM-93E.md'dedir.

- **Öncelikli bağımsız denetim:** ticarette kaynak çoğalması ve rota hataları.
  Bu teslim söz konusu ticaret iddialarını çözülmüş saymaz.
- **93E.1 takip adayı:** diğer mevcut doktrinler için ek özel teknoloji çeşitliliği,
  bütün etik/tür kombinasyonları ve uzun geç oyun dengelemesi. Yeni civic içeriği yok.
  İlk 93E kapsamından eksik bırakılmış zorunlu bir üretim zinciri değildir.
- **94A:** galaksi kamerası; mobil kaydırma/yakınlaştırma/seçim güvenliği.
- Güvenli otomatik bilim gemisi keşfi, korsandan kaçınma ve hedef rezervasyonu.
- İnşa gemisinden uzaktan inşa emirleri; mevcut yapılar için ortak gerçek maliyet/rota.
- Yeni Ekonomi ekranı; gerçek ticaret konvoyları ve kayıp/teslim muhasebesi.
- Diplomasi ekranı UX; sığınmacı olayları ve gerçek diplomatik koşullar.
- Pre-game portre sorunları ve köken/metin/etki denetimi.
- Gelişmiş stratejik AI; casuslukla gerçekten öğrenilmiş teknolojiye karşı araştırma.
- Harici ses dosyası olmadan JavaScript fiziksel enstrüman modellemeli hafif doğal müzik.

Bu takip işleri başlatılmadı. GitHub yayını ayrı kullanıcı yetkisi gerektirir.
Eski plan ayrıntıları aşağıda korunmuştur.

---
Aşağıdaki bölümler tarihsel kayıttır.

# 93D.1 sonrası güncel ileri plan

93D.1 sınırlı donanma/üretim ekonomisi düzeltmesidir ve tamamlandı.
Aşağıdaki 93E planı sıradaki ana fazdır, henüz uygulanmadı:

- Üç ağaç: Fizik, Toplum, Mühendislik. Doktrin, etik ve türe bağlı özel düğümler;
  kaynak simgeleri; civic'e özel yeni teknoloji içeriği yok.
- Gerçek avantaj, yeni gemi/bina/inşa gemisi yapıları/yetenekler; AI kullanımı.
- Manuel/yarı otomatik/otomatik araştırma, bilimsel öneriler ve geçmişi koruma.
- Casuslukla öğrenilmiş rakip teknolojilerinden gelecekte karşı teknoloji planı.

**Öncelikli bağımsız hata denetimi:** kritik ticaret kaynak çoğalması iddiası.
93D.1 bu ticaret iddiasını çözülmüş saymaz.

Korunan işler: 94A galaksi kamerası; bilim gemilerinin güvenli akıllı keşfi ve
hedef rezervasyonu/korsandan kaçınması; inşa gemisi üzerinden uzaktan emir;
sığınmacı ve diğer olayların gerçek diplomasi koşulları; pre-game portre ve köken
denetimi; kompakt diplomasi; yeni Ekonomi ekranı ve ticaret hataları; gelişmiş
AI/diplomasi; harici ses dosyası olmadan JavaScript fiziksel enstrüman modellemeli
hafif müzik prototipi, ayrı ileri faz.

93D.1 bilim üretim kaybını bütçeliyor; güvenli keşif fazının yerine geçmez.
İleri AI dengelemesinde 120 ayı aşan kampanyalar, farklı zorluklar, daha çok seed,
ileri gemi sınıfları ve savaş sonrası ekonomi toparlanması ayrıca ölçülecek.
Eski plan başlıkları ve ayrıntıları aşağıda eksiksiz korunmuştur.

---
Aşağıdaki bölümler önceki fazların tarihsel kayıtlarıdır.

# 93D sonrası güncel yol haritası — 13 Ekim 2026

**93D tamamlandı:** üç görsel bilim ağacı / küresel hedef kuyruğu / otomatik
ön koşul rotası / ilerleme koruması / araştırma geçmişi. Mevcut 40 teknoloji
korundu. 93D ve 93E numaraları başka teslimle çakışmıyor. 93E'ye başlanmadı.

## Sıradaki bilim fazı: 93E — Bilimsel Uzmanlaşma ve Özel Teknolojiler

- Yalnız Fizik, Toplum ve Mühendislik içine doktrin, etik ve türe bağlı yeni
  teknoloji düğümleri. Metadata simgeleri 93D'de hazır; gerçek erişim koşulları
  ve yeni içerik 93E'de uygulanacak. Civic'e özel yeni teknoloji eklenmeyecek.
- Yeni gemiler, binalar, inşa gemisi yapıları ve gerçek mekanik avantajlar
  açan araştırmalar. Metin/katalog/gerçek etki tutarlılığı kabul ölçütü.
- Manuel, yarı otomatik ve otomatik araştırma; oyuncu planını izinsiz ezmeme.
- Etik/doktrin/türe göre öneriler; militarist devletlerde askerî öncelikler.
- Bilim Günlüğü, sonuç/keşif bildirimleri; 93D tamamlanma geçmişini ve tarih
  bilinmeyen eski kayıtları koruyan gelişme. İlerleme/kuşak/save uyumu.
- AI için gerçek koşullara bağlı tercihler. Casuslukla öğrenilmiş rakip
  teknolojilerini karşı teknoloji seçiminde kullanma; gizli bilgiye erişmeme.
  Bu casusluk entegrasyonu ayrıca ölçülebilir bağımsız iş olarak izlenecek.

## Korunan diğer işler

| Öncelik / faz | Kapsam ve tamamlanma ölçütü |
|---|---|
| Öncelikli bağımsız hata denetimi — ticaret kaynak çoğalması | Kritik iddiayı yeniden üret; gerçek çıkış/yük/varış/kazanç/korsan kaybı muhasebesini izle. Kanıtlı yoktan kaynak üretimini özellik işlerinden önce düzelt; geçerli ticareti iki kez ücretlendirme. Bu fazda ticaret denetimi yapılmış sayılmaz. |
| 94A — galaksi kamerası | Opsiyonel eğme/döndürme; mobil pan/pinch/seçim ayrımı; başlangıç yönüne dönüş; harita yaşam döngüsü regresyonu. |
| Bilim gemilerinin akıllı keşfi — bağımsız faz | Çift hedef atamama; gerçek hiper-yol ve seyahat süresi; bilinen korsan/düşmandan kaçınma; yeniden planlama; bağımsız bilim gemilerini birleştirmeme; oyuncu ve AI ortak kuralları. |
| İnşa gemisi uzaktan emirleri — bağımsız faz | Gemiyi tek tek taşımadan uzak yapı hedefi verme; teknoloji/erişim/maliyet/rota doğrulama; varışta gerçek inşa; iptal ve kaynak muhasebesi. |
| Olay–diplomasi tutarlılığı — bağımsız denetim | Sığınmacı ve diğer olayları gerçek ilişki, savaş, sınır ve anlaşma koşullarıyla uyumlu üretme; ölü/geçersiz devlet bağlarını engelleme. |
| Pre-game portre ve köken denetimi | Başlangıç portresi hatasının yeniden üretimi ve düzeltmesi; köken açıklaması, koşulu ve gerçek başlangıç etkisinin eşleştirilmesi. |
| Kompakt diplomasi ekranı | Gereksiz büyük panelleri azaltma; Android'de işlem ve bilgi erişimini koruma; mevcut anlaşma güvenliği. |
| Ekonomi ekranı | Sol menüde yedi kaynak için stok/üretim/gider/net; koloni/bina/bakım/ticaret/tek seferlik harcama bilançosu. |
| Casusluk ve karşı teknoloji | Rakibin yalnız öğrenilmiş teknolojilerinden uzmanlık çıkarımı; oyuncuya anlaşılır gerekçe; AI'ın karşı teknoloji planlaması; bilgi güncelliği/yanılma sınırları. |
| 95A — gelişmiş AI | Ekonomik/askerî amaç, öncelik, gerekçeli karar, saldırı/savunma ve ölçülebilir kampanya davranışı. |
| 95B — gelişmiş diplomasi | İletişim, sözler, ilişki hafızası, geçmişle tutarlı anlaşma ve savaş kararları. |
| 91F — mevcut civic denetimi | Katalog/metin/etki eşleştirmesi; sırf flag var diye yeni civic eklememe. |
| Ayrı ileri faz — doğal enstrüman modellemeli müzik | Harici ses dosyası olmadan JavaScript fiziksel enstrüman modellemesi; hafif prototip, sınırlı polifoni/CPU bütçesi; Android ses yaşam döngüsü. Numara henüz atanmadı. |
| 87T / sabit 91C adayı | Fiziksel Android/PWA kabulü ayrı; yeni faz eski cihaz kabulünü devralmaz. Kullanıcıdan bu teslim için manuel test beklenmez. |

93E otomatik başlatılmayacak. GitHub'a yayın ayrı kullanıcı talebi gerektirir.

---
Aşağıdaki 93C ve eski faz kayıtları tarihseldir; güncel sıra yukarıdadır.

# 93C sonrası yol haritası — 13 Ekim 2026

93C: filo bileşimleri ve teslim zamanı temelli tersane dağıtımı tamamlandı.
93D/93E için kaynak teslimlerinde numara çakışması yok. Bu iki faz **yalnız
planlandı**; otomatik olarak başlanmayacak. Eski 93B/93A başlıkları tarihseldir.

## 1. 93D — Görsel Bilim Ağacı ve Akıllı Araştırma Kuyruğu

- Fizik, Toplum ve Mühendislik için bağlantılı teknoloji ağaçları.
- Teknolojiye dokunarak ana hedefleri 1, 2, 3, 4… şeklinde çoklu seçme.
- Seçili teknolojiye tekrar dokununca kaldırma ve ana numaraları düzenleme.
- Ana kuyruğu yeniden sıralama; bilim ekranının altında küçük yatay kuyruk.
- Kilitli, uzak teknoloji doğrudan araştırma hedefi olabilir.
- Her uzak hedefte eksik ön koşul sayacı: `3 · +4 Zırhlı Gövdesi`.
  Burada 3 ana hedefin sıra numarası, +4 henüz araştırılmamış benzersiz ön koşul sayısıdır.
- Tüm eksik ön koşulları özyinelemeli bulma, ortak ön koşulları tek sayma,
  döngü/geçersiz bağımlılık denetimi ve doğru bağımlılık sırasıyla araştırma.
- Gizli ön koşul alt kuyruğu ana hedef numaralarını değiştirmez. Sistem hedefe
  ulaşıncaya kadar ön koşulları adım adım bitirir ve asıl hedefi tamamlar.
- Üç paralel dal korunur; dallar arası ön koşul varsa gereken dalda ilerleme,
  diğer dallarda uygun araştırmanın sürmesi, çift araştırma/ilerleme kaybı olmaması.
- Araştırılmış teknoloji, hedef silme/sıralama, yükleme, kilit açılması ve
  ortak ön koşul tamamlanması sonrasında sayaçları yeniden hesaplama.

## 2. 93E — Bilimsel Uzmanlaşma

- Manuel, yarı otomatik ve otomatik araştırma.
- Etik ve doktrine göre öneriler; militarist devletlerde askerî araştırmalar
  öncelikli. Öneri oyuncunun manuel seçimlerini izinsiz değiştirmez.
- Bilim Günlüğü, araştırma sonuçları ve keşif bildirimleri.
- Araştırma ilerlemesi ve eski kayıtların korunması; AI için de anlaşılır seçim.

## 3. Korunan bağımsız geliştirme başlıkları

| Faz / başlık | Korunan kapsam |
|---|---|
| Bilim gemilerinin akıllı keşfi — ayrı faz | Aynı hedefe çift gemi atamama; gerçek hiper-yol/seyahat süresi; bilinen korsan/düşmandan kaçınma; yeniden planlama; bağımsız bilim gemilerini birleştirmeme; AI ve oyuncuda ortak kurallar. |
| Ticaret bütünlüğü — ayrı denetim | Yoktan kaynak ve yanlış ortak rota iddialarını yeniden üret; gerçek yük/çıkış/varış/kazanç/korsan kaybını aynı muhasebeye bağla. Kanıtlı kaynak çoğaltma varsa önceliklendir. |
| Ekonomi sayfası — ayrı faz | Sol menü; yedi kaynak için stok, üretim, gider, net; koloni, bina, bakım, ticaret ve tek seferlik harcamaların bilançosu. |
| 94A — kamera | İsteğe bağlı eğme/döndürme; mobil jest güvenliği; başlangıç yönüne dönüş. |
| 95A — gelişmiş AI | Ekonomik/askerî amaç, öncelik, gerekçeli kararlar; saldırı/savunma ve ölçülebilir kampanya davranışı. |
| 95B — diplomasi | İletişim, verilen sözler, ilişkisel hafıza, geçmişle tutarlılık ve anlaşma kararları. |
| 91F — civic denetimi | Mevcut katalog/metin/etki eşleştirmesi; sırf flag var diye yeni civic eklememe. |
| Hafif müzik prototipi — ayrı ileri faz, numara atanmadı | Dış ses dosyası gerektirmeyen JavaScript fiziksel enstrüman modellemesi; sınırlı polifoni, CPU bütçesi, mobil ses yaşam döngüsü; mevcut sesin üstüne kontrollü prototip. |
| 87T — sabit aday 91C | Kullanıcı hazır olduğunda Android/PWA cihaz kabulü; yeni faz eski kabulü devralmaz. |

93C'de bilim, ekonomi, ticaret veya ses kodu değiştirilmedi. Güncel bilinen
sınırlar ACIK-RISKLER.md başındadır.

---
Aşağıdaki yol haritaları tarihsel kayıttır.

# 93B güncel durum — 12 Ekim 2026

Kanonik kaynak: stars-faz93a1.zip; SHA-256
`0b4ed6eda8d2a7fc6ce3e543e0553a9f5c7bc73ec7738d9e245ae649b5ad7df0`.
Erişilebilir 93B teslimi bulunamadı; 93A.1 üzerinden ayrı kopyada uygulandı.

- Kapalı rotada teslimat hedefi korunur. İlk başarısız denemeden sonra
  5, 10, 20 oyun günü aralıkla üç otomatik deneme; sonra manuel karar bekler.
- Her stepFleets çağrısında en çok sekiz bekleyen sevkiyat rota sorgusu.
  Süre ve deneme sayısı v8 kaydında saklanır, yükleme bütçeyi sıfırlamaz.
- Filo paneli ve ana filonun takviye listesi: Sevkiyatı yönet / yeniden dene /
  iptal / kendi filona veya bilinen sisteme yeniden hedefle.
- İptal tamamlanmış gemiyi korur; kaynak iadesi veya yeni ücret yoktur.
  Başlamış hareket bacağı bitirilir; sonrasındaki rota kaldırılır.
- Ana filo kaybolursa eski konuma veya eski karma rally.sys alanına gizli
  sevk yapılmaz. Tamamlanan gemi yeni hedef bekler; bitmemiş üretim siparişleri
  93A.1 iptal/iade yoluyla ayrıca yönetilir.
- AI aynı retry motorunu kullanır. Bekleyen teslimat normal otomatik
  birleştirme/savaş planlaması veya yeni takviye hedefi olamaz.
- map.js, Canvas kurtarma/jest/kamera, diplomasi/transaction, savaş motoru,
  ekonomi motoru, HTML, manifest.json ve ses kaynakla aynıdır.
- Save v8 korunur. 91C/87T sabit Android adayı değişmedi. Yeni cihaz kabulü
  yapılmadı, kullanıcıdan manuel test istenmiyor. GitHub yayını yapılmadı.

Sıradaki öneri **93C**: sınıf bazlı kadro şablonları, miktar ve gerçek
üretim + seyahat süresine göre tersane seçimi. Bu fazda uygulanmadı.
Tam doğrulama ve sınırlar: FAZ93B-RAPOR.txt ve LOJISTIK-93B.md.

## Önceliklendirilmiş sonraki işler (93B dışında)

| Öncelik / faz | İş ve çıkış ölçütü |
|---|---|
| 1 — 93C | Sınıf bazlı filo bileşim şablonu; sınıfa göre mevcut/sırada/yolda/eksik; gerçek üretim ve hiper-yol seyahat süresiyle tersane seçimi. |
| 2 — bilim gemileri, ayrı kapsam | Aynı keşif hedefinin birden fazla gemiye ayrılmasını önle; gerçek hiper-yol/süre, bilinen düşman ve korsan tehdidi, yeniden planlama. Bağımsız bilim gemilerini otomatik birleştirme. Oyuncu ve AI için ortak kurallar. |
| 3 — ticaret bütünlüğü denetimi | Yoktan kaynak ve yanlış ortak rotası iddialarını önce yeniden üret. Gerçek yük/çıkış/varış/kazanç/korsan kaybını kaynak muhasebesine bağla; performans ölç. Somut çoğaltma bulunursa diğer özelliklerden önce düzelt. |
| 4 — Ekonomi sayfası | Sol menüde yedi kaynak için stok, üretim, gider, net; koloni, bina, bakım, ticaret ve tek seferlik harcama bilançosu. Stok akışı ile göstergeyi mutabık tut. |
| 5 — 94A | İsteğe bağlı harita eğme/döndürme; mobil jest ayrımı ve başlangıç yönüne dönme. |
| 6 — 95A | Ekonomik ve askerî amaçlar, öncelik, gerekçeli kararlar, saldırı/savunma stratejisi; kaynak sınırları ve ölçülebilir kampanya davranışı. |
| 7 — 95B | Diplomatik iletişim, sözlerin tutulması, ilişkisel hafıza, geçmiş kararlarla tutarlılık ve anlaşma gerekçeleri. |
| Ayrı denetim — 91F | Mevcut civic katalog/metin/gerçek etki eşleştirmesi; sırf flag var diye civic ekleme. |

Bu sıra öneridir; bilim, ekonomi ve ticaret için faz numarası henüz atanmadı.
Yeni istekler 93B kod kapsamına alınmadı. Android kabulü kullanıcı hazır
olana kadar bekler; sonraki geliştirme sabit 91C adayını değiştirmez.

---
Aşağıdaki notlar tarihsel kayıttır.

# 93A.1 güncel durum — 11 Ekim 2026

Kullanıcının ek üretim/panel istekleri, planlı 93B'den önce ayrı ara faza alındı.
- Gemi üretimi: aktif/bekleyen tek sipariş veya o tersanedeki tüm siparişler
  onay ekranıyla iptal edilir. Toplu işlem o tersanenin loopBuild'ini kapatır.
- Yeni sipariş paid makbuzu taşır; bina iptalindeki gibi gerçek ödeme tam iade.
  Eski makbuzsuz işler için iade yoktur; onaydan önce açıkça gösterilir.
- Kolonili gezegenler varsayılan açık. Başlıkla daralt/aç; dar satır isim,
  nüfus, moral, inşa sayısı ve sahip rengini gösterir. Oturumluk UI durumu;
  panel yenilemesinde korunur, yeni dünya/yüklemede açılır. Kayıt v8 aynı.
- Basılı tutma 450ms: gerçek bina bilgi ekranı. Kaydırma/iptal/arka plan
  zamanlayıcıyı keser; bilgi açan dokunuşun click'i bina siparişi vermez.
- Radar/Lojistik/Filo sahipleri kapalı/açık renkleri ortaklaştırıldı.
- Takviye denetlendi: baskın savaş sınıfı, varsayılan 30 gemi hedefi,
  sırada/yolda sayılarının düşülmesi. Gövde/erzak doldurmaz; yeni gemi üretir.
  Karma sınıf şablonu ve tersane süre optimizasyonu henüz eklenmedi.

Sıradaki 93B — Astra / High: kapalı rotada hedefi koruma, sınırlı yeniden
 deneme, yeniden hedefleme/iptal, ana filo kaybı. 93C: sınıf bazlı şablon,
üretim+ulaşım süresi. 94A: opsiyonel eğik/dönen kamera, jest ayrımı ve
başlangıç yönüne oturma. 95A: tutarlı AI amaçları ve karar gerekçeleri.
95B: diplomasi içinde iletişim/söz/geçmiş. Küçük UI işleri Sol / High.
91C/87T sabit aday; yeni Android kabulü yapılmadı. Kullanıcıdan test istenmez.

---
Aşağıdaki faz notları tarihsel kayıttır.

# 93A güncel durum — 11 Ekim 2026

Tersanenin sabit sistem hedefi ile filoya özel takviye ayrıldı. Filo
panelindeki toplu tersane hedefi yazan seçim kaldırıldı. Takviye bu filoyu
izler; sabit hedef tersane panelinden seçilir. Eski fleet+sys kayıtlarında
fleet önceliği korunur ve arayüzde açıkça yazılır; sessiz kayıt dönüşümü yok.
Üretimde/sırada, yolda/bekliyor ve yeni sipariş sayıları ortak saf hesaptan
üretilir. Kilitli sınıf, tersane yokluğu, sabotaj ve kapalı rota ayrı gerekçeler.

Sıradaki **93B — Astra / High:** kapanan rotada hedefi saklayan bekleme,
sınırlı yeniden deneme, yeniden hedefleme/iptal ve ana filo kaybı.
Ardından 93C sınıf bazlı filo şablonu + üretim/seyahat hesabı.
Cihaz testi kullanıcı hazır olana kadar istenmez. 91C/87T adayı sabit.

---
Önceki faz notları aşağıda tarihseldir.

# 92D güncel durum — 11 Ekim 2026

92D barış sonrası aylık AI paylaşım gündemini ekler. Bütün cepheleri kapanan
sefer ilk 180 günde adaydır. Sefer/taraf için önceden herhangi bir teklif varsa
otomatik tekrar sunulmaz; yeni manuel taslak mümkündür. Her aylık taramada
azami iki yeni teklif. Sıfır devirli taslak için gereksiz gündem açılmaz.
Oyuncu oyu ve oyuncunun bulunduğu paylaşımın Uygula kararı otomatik değildir.
AI-only onaylı teklif mevcut settlementApply ile atomik uygulanır.
Diplomasi merkezi kendi son 12 paylaşımını gösterir; açık gündem önceliklidir.

Sıradaki **93A — Astra / High:** tersane hedefi/takviye hedefi ayrımı,
siparişte-yolda-eksik sayıları ve doğru ret mesajları.
Ardından 93B bekleyen sevkiyat, 93C sınıf bazlı filo şablonu.
LOJISTIK-INCELEME-92D.md doğrulanan sorunları ve önerileri ayırır.
91C/87T cihaz adayı sabit kalır. Kullanıcıdan şimdi test istenmez.

---
Aşağıdaki önceki faz notları tarihseldir.

# STARS — 92C sonrası geliştirme sırası

92B.1: kullanıcının gemi kilidi ve Fizyoloji sembolü bildirimi araya
alındı. 92C gerçek uygulama tamamlandı; sıradaki 92D doğal barış/AI gündemidir.

Kullanıcının korsan, parçalanmış topraklar, ortak savaşta paylaşım ve
federasyon yasası geri bildirimi önceliği değiştirdi. Cihaz testine ara verme
kararı korunuyor. Yeni cihaz bulgusu olmadan harita kurtarmasına yama eklenmez.

| Faz | İş | Çıkış ölçütü | Model / düşünme |
|---|---|---|---|
| 91A — tamamlandı | İki özel operasyonun sunum hatası sınırı | Sonuç/bedel/geçmiş tek kez; 37 senaryo | Astra / High |
| 91B — tamamlandı | Günlük kampanya ölçümü, fraksiyon toplamı | 6 doğal kampanya; darbe ve aylık paylar tam %100 | Astra / High |
| 91C — tamamlandı | Korsan çatışması, yuva savunması, AI aday filtresi | Gerçek SALDIR → varış → muharebe; muhafızsız yuva karşı ateşi; sıra bağımsız savunma/tek ödül; wild teklif yok | Astra / High |
| 87T — aday 91C | Yaklaşık 20 dakikalık tek Android kabul turu | RC-CIHAZ-KABULU.md; kullanıcı hazır olduğunda. Yeni geliştirme bu ZIP'i değiştirmez | Sol / High; karmaşık hatada Astra / High |
| 91D — tamamlandı | Parçalanmış devlet alanları ve adların okunabilirliği | Tek etiket yolu; görülen parçaya sistem bağlantısı; tek sistemli devlet; ad gizliliği; aynı gün değişim; karma koloni açıklaması; 40 native kontrol | Astra / High |
| 91E — teslim edildi | Tek gündem ve üç çalışan iç yasa | Açık oyuncu oyu, AI, kayıt/süre, tek masraf; gerçek araştırma/kapasite/fon/geçiş; 31 senaryo | Astra / High |
| 91E.1 — teslim edildi | Geniş federasyon mevzuatı + Savaş Onayı | 11 iç yasa, 5 kategori, 3 politika ailesi, kaldırma; hedefli/süreli/tek kullanımlık izin; savunma ve AI | Astra / High |
| 91D.1 — tamamlandı | Ek kullanıcı isteği: filo aidiyeti katmanı | Bağımsız aç/kapat, hareketi izleme, gizlilik ve kalıcı tercih | Sol / High |
| 92A — tamamlandı | Ortak savaşın katılımcı ve katkı kaydı | Açık destek zinciri, cephe geçmişi, gemi/taarruz/garnizon kaybı ve işgal; hedef kaydı, v8 ve rollback; kısmi eski kayıt açıkça işaretli | Astra / High |
| 92B — tamamlandı | Savaş sonu paylaşım teklifi | Güncel sahip/kanıt, kolonileri ayırma, ağırlık ve net bedel, alıcı düzenleme, gerekçeli AI ve açık oyuncu oyu; eskime/kayıt/geri çekme; uygulama henüz kapalı | Astra / High |
| 92C — tamamlandı | Paylaşımın güvenli uygulanması | Karma koloni, mevcut dünya/içerik/onay bağı, derin rollback, son koloni koruması, tek makbuz ve kayıt devamlılığı | Astra / High |
| 92D — sıradaki | Barış sonrası paylaşım gündemi ve AI bağlantısı | Uygun seferde tek gündem, gerekçeli AI taslağı/oyları, açık oyuncu onayı, tekrar/spam koruması; gerçek uzun kampanya ölçümü | Astra / High |
| 91F — bekleyen eski 91D işi | Etkin civic metin/etki ve geri bildirim tutarlılığı | Mevcut katalog ile gerçek etkileri eşleştir; sırf kodda flag var diye yeni civic açma | Sol / High |
| 90F nihai kabul | Cihaz bulguları ve devir | Kullanıcının test ettiği sürüm açıkça belirtilir; sonradan eklenen özellikler eski cihaz kabulünü devralmaz | Sol / High |

## 91D sonucu ve kalan sınır

İki eski merkez etiketi kaldırıldı. Görülen aynı sahipli hiper-yol
bileşenleri ayrı etiketleniyor; ad, ekranda bulunan gerçek bir sisteme
bağlanıyor. Temassız devlet adı nötr; keşfedilmemiş düğüm bağlantı kurmuyor.
Sistem hâkimiyeti ve taranmış kolonilerin sahipliği ayrı açıklanıyor.
Önce-sonra 40 kontrol: 7/33 → 40/0. 33 başarısız iddia 33 ayrı hata demek
değildir; bazıları yeni özellik sözleşmesidir. Native Skia çıktısı incelendi.
Dar/yoğun görünümde tüm isimlerin aynı anda görünmesi garanti edilmez:
seçili bölge önce yerleşir, sığmayan etiket atlanır; panel tam adı korur.
Fiziksel Android okunabilirliği ve performansı cihaz kabulünü bekler.

## Federasyon sonucu — 91E ve 91E.1

Oyuncu oyu, tek gündem, masraf ve kayıt koruması 91E'de tamamlandı.
91E.1 kullanıcı talebiyle kataloğu 4 temel + 11 iç yasaya genişletti.
Bütçe, bilim ve üretimde alternatif seçilir; yürürlükteki iç yasa da
kaldırılabilir. Savaş Onayı artık hedefli izin gündemine bağlıdır.
Eski _warOk eksikliği cezası kaldırıldı; savunma yükümlülükleri muaf.
Gelir/fon/hasar/hız/bakım/uyum etkileri motor üzerinden sınanır.
92A–92C tamamlandı; sıradaki 92D. Uzun dönem yasa/paylaşım dengesi ve mobil panel kabulü açık kalır.

## 92A–92C için tasarım sınırı

Mevcut occupationMap/statusQuoPeace iki devlet arasındaki işgal sonucunu
ele alıyor. 92C müttefikler arası onaylı paylaşımı uygular; barıştan
otomatik konferans açılması ve AI gündemi 92D kapsamındadır.
Eşit bölme zorunlu olmayacak. Fiilî kontrol, hak iddiası ve ölçülen katkı
öneri üretir; uygun müttefiklerin kabulü ve oyuncunun kararı belirleyicidir.
92A katılım ve katkıyı savaş sırasında kaydeder; SAVAS-KATKI-KAYDI.md
ölçüm kapsamını ve kısmi kayıtların sınırını açıklar.
Yeni toprak bölüşümü doğrulanmadan eski savaş akışına bağlanmayacak.

## Test hedefi ve verimlilik

91C paketi 87T için sabit adaydır. Kullanıcı şimdi test yapmayacak;
91D ayrı kopyada devam eder. Kısa tur 5 dakika güncelleme/offline,
8 dakika harita/menü/portre, 7 dakika kayıt ve normal oyundur. Korsan
fırsatı varsa son bölümde denenir; sırf test için uzun savaş aranmaz.

91C somut kullanıcı hatasını kapatıyor. Genel başarı yüzdesi vermiyoruz:
otomatik kontrol sayısı bütün oynanış durumlarının paydası değildir.
Altı kampanyada savaşların artması tek başına iyileşme ya da denge kanıtı
sayılmaz; daha önce korsan muharebesi başlamıyordu. Ayrıntı FAZ91C-RAPOR.txt.
