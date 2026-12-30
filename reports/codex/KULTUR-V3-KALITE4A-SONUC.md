# KÜLTÜR-V3-KALİTE.4A · Şirket üretimi ve gelir paylaşımı

Taban [PR #151](https://github.com/sarsiss12-dot/Star/pull/151) `ec06b8c9a3679483fdd31d01c4cd9bb0c4079755`. Görev `4752cebc`, geliştirme dalı `codex/stars-kultur-v3-kalite4a`, [taslak PR #152](https://github.com/sarsiss12-dot/Star/pull/152). Uygulama başı `0077a75c`. Son rapor SHA’sı teslim mesajında. Kimlik 96h10p58m2sb1 / MP.8.9b57m2sb1. Save8 v8, protokol 1, MP5 yazıcı ve MP4/5 okuyucu. Araştırma ve oyun içi uygulama. Dağıtım, yayın, ZIP ve birleştirme kapsam dışında.

## Oyuncunun gördüğü ve elde ettiği

1. ET2, ruhsat ücreti/rezervi ve gerçek İnşaat Gemisi şartları önceki gibi işler. Şirket, sistem sahibinin olağan yapı kaydına girmez. Yabancı sistemde kendi ayrı sahasını kullanır.
2. Çalışan Şirket Madeni tam ayda **7 Mineral** üretir. Yatırımcı **2 Enerji** öder. %20 sözleşmede **1,4 Mineral** ev sahibinin ana stoğuna ve **5,6 Mineral** yatırımcının **yerel deposuna** gider. %30 sözleşmede **2,1 / 4,9**. İzin Etkisi imzada ayrıca ödenir. Mineral payı ayni vergidir.
3. Depo en çok **21 Mineral**. Kapasite üç aylık brüt istasyon çıktısı, normal 60 birimlik örnek imtiyaz payı veya standart bir konvoy hacmi ölçeğinin altında. Tam açabilecek yarım günlük üretim kadar yer kalmadığında üretim ve bakım durur. Yatırımcının ana Mineral stoğuna vardığı görülen miktar **0**. Yerel rezerv oyuncunun harcanabilir bakiyesi değildir.
4. Şirketler ve Sistem paneli iş durumu, izin, mevcut kaynak ve depo, gerçekleşen pay ve bakım, kurulum, son makbuz ve ayrı tahmini başa baş gösterir. Hazine hareketleri Ekonomi Defteri’nde, depo hareketi açıklama ve şirket kaydında. Üçüncü devlet yalnız görülebilen saha ve tesis durumunu alır.

## Takvim ve muhasebe

- Her geçerli yarım gün yalnız uygun, kurulmuş ve rızası geçerli sahada sayılır. İnşaat bitiş aralığında iş sayılmaz. Aylık `cultureMonth` aynı 30 günlük dönemi bir kez kapatır. Üretim yerli gelir döngüsünün ardından ve AI turundan önce işlenir. Tekrar çağrı finansal hareketi yinelemez. Önizlemeler ve AI gelir penceresi üretim veya bakım işlemi çalıştırmaz.
- Kapanışta saha, egemen/ruhsat, süre, çatışma/abluka ve sabotaj tekrar kontrol edilir. Yenileme yahut egemenin değişmesi yeni ruhsata açık dönemin birikmiş çalışma süresini taşımaz. Kapanışta hâlâ askıdaysa o dönemin bekleyen işi üretime dönüşmez; ücret alınmaz. Eski gerçekleşmiş makbuzlar değişmez. Tam ay dolmadan geçerli yarım günler, kapanışta izin ve şartlar geçerliyse orantılı ödenir.
- Mineral 1/6.000 birim olarak tutulur. Tam yarım günlük brüt 700 alt birim. %20 pay 140, %30 pay 210 alt birim. Kalan 560/490 ayrı depoya eklenir. Enerji ancak fiilen işlenen yarım gün başına 2/60. Kısmi dönemde önce süre, depo boşluğu ve ödenebilir Enerji ile tamamlanacak tam yarım gün sayısı hesaplanır. Böylece brüt = ayni pay + depo artışı. Depo taşması ve negatif bakiye yok. UI üç ondalığa yuvarlayabilir; kanonik makbuz tam Mineral alt birimlerindedir.
- Kimlik **şirket no : dönem : imzalı ruhsat no : revizyon**. Şirket, yatırımcı ve saha tek. Ev sahibinin makbuzunda kendi ayni payı ve imza, yatırımcının makbuzunda işletme gideri ve depo artışı. Stok tahsili ve gerçek kayıp olayları maaş/gelir önizlemesine eklenmedi, aylık kart spam’i yok.
- Kapanış ve süre dolumu yeni üretimi durdurur, dolu arşiv satırı 360 gün/8 geçmiş budamasından muaftır. Yeniden kurulan şirket yeni no ve boş depo alır. Yeni egemen eski yığına ve ruhsata sahip olmaz. Yatırımcı sahayı fethederse dış pay sıfır olur; tek saha rezervi ve fiziksel depo muhasebesi sürer. Doğrulanmış saha yok oluşu ve yatırımcı elenmesi eldeki malı bir kez kayıp olarak kaydeder. Donmuş stok için yeni eylem eklenmedi.

## Kayıt ve 4B devir sözleşmesi

Üretim gören mevcut `CULTURE_JOBS.sirket` kaydı yatırımcının `culture.ops` listesinde kalır. `u` kimlik, `s/b` sistem ve saha, `e` son ruhsatı veren, `i ?? u` son ruhsat no, `rev` şart revizyonu, `st` 0 izin / 1 inşaat / 2 kurulu / 3 kapalı, `c/m` ödenmiş inşaat ve Etki. Tesis kimliği aynı kalır, `k: 'maden4a'` eski okuyucu için açık uyumsuzluk işaretidir. Eski `k:'maden'` kayıt var olan tesisini korur ve ilk gerçek uygun aralıkta çalışmaya başlar. Geçmişe dönük yazım yok. #151 okuyucusu işaretli yatırımcı kaydını açıkça reddeder. Geri dönüşte üretim öncesi kopya kullanılır. Diğer tarafların ayna görünümünde depo ve bakım bulunmaz.

`w.prod` alanları `stock` fiziksel Mineral (1/6.000), `tick` son örneklenen yarım gün, `period` çalışma dönemi, `host` o çalışmanın egemeni, `license` ruhsatı, `work` o dönemin uygun yarım günleri, `last` son üretim makbuzu, `total` depoya alınan miktar, `lost` doğrulanmış kayıp. 4A'da `total = stock + lost` (kayıp yoksa sıfır). `prod.last` içinde brüt, ayni pay, yerel miktar, enerji, iş sayısı ve ruhsat kimliği bulunur. Ayna kendi şirketinde ilgili devlet ID’lerini yeniden numaralandırır. Ev sahibine banka/stock/enerji gönderilmez, imzaladığı pay makbuzu verilir. Misafir yeni stok komutu almaz ve üretimi çalıştırmaz.

**4B için bağlayıcı başlangıç koşulları.** Kaynak sahibi `(yatırımcı, şirket u, s, b, min)`. Teknede, tesiste ve hazinede aynı varlık yalnız bir yerde bulunabilir. 4B, ayırılan yükü ayrı alan/rezervde tutmalı, aynı depodan ikinci yükün teklif edilememesini kanıtlamalı. Yasal liman/yükleme yetkisi ayrı imzaya bağlı, şirket ruhsatı genel geçiş vermez. Gönderi imza, gerçek yükleme ve tek teslim kimliğiyle sayılmalı. Yüklemeden iptal yalnız rezervi kaldırır. Gerçek yükleme ile depo çıkışı bir kez, başarılı varış ile ana stok girişi bir kez. Kayıp veya geri dönüş, depodan ikinci kez düşmez. Donmuş `st:3` kayıtta devir hakkı sonraki ev sahibinin ayrıca geçerli yetkisine tabi, ürün el değişmez, üretim geri açılmaz; `total = eldeki + kayıp + fiziksel çıkış` biçimine genişletilmesi gerekir. Konvoy veya tasfiyenin bütün Save8/MP kabulü 4B’de yapılır.

## Denge ve geçici sayılar

Olağan Madencilik İstasyonu `maden_ist` yalın katalog **220 Mineral, 40 Alaşım, 8 ay**, ayda 7 Mineral, doğrudan Enerji bakım kalemi yok. Şirket aynı saha ve inşa katsayıları ile çalışır; kontrollü yatırımcıda **212 M, 39 A, 40 Etki**. 4A **2 E/ay** bakımı yeni, geçici işletme seçimi. Olağan derin gözlemevinin 3 E/ay ve gezegen madeninin 1 E/ay kalemleri ölçek örneği. Şirket yerli istasyon hakkı ve genel kaynak çarpanlarını değiştirmez.

12/24/60 aylık motor fikstürü, inşaat sonrası işletme süresi, malı çıkaran 4B kapalı. Her hücre **ev sahibi Mineral / yerel Mineral / bakım Enerji**. Yatırımcı ana stok teslimi her hücrede 0.

| Kol | 12 ay | 24 ay | 60 ay |
|---|---|---|---|
| %20, erişim açık | 5,25 / 21 / 7,5 | 5,25 / 21 / 7,5 | 5,25 / 21 / 7,5 |
| %30, erişim açık | 8,995 / 20,988 / 8,567 | 8,995 / 20,988 / 8,567 | 8,995 / 20,988 / 8,567 |
| %20, ilk 12 ay abluka | 0 / 0 / 0 | 5,25 / 21 / 7,5 | 5,25 / 21 / 7,5 |
| %30, ilk 12 ay abluka | 0 / 0 / 0 | 8,995 / 20,988 / 8,567 | 8,995 / 20,988 / 8,567 |
| Aynı yapım bütçeli olağan istasyon, istasyon erişimi var | 84 M hazine | 168 M hazine | 420 M hazine |

Kendi uygun sahası varken olağan istasyon hazine ve bakım açısından daha elverişli. Normal ticaret sürekli hacim sağlayabilir, fiyat ve rızaya bağlı. Örneğin 7 M/ay için taban Borsa değeri 9,8 E/ay; piyasa etkisi, yükleme ve teslim farklı. Sabit alım 12/24/60 ayda 117,6/235,2/588 E-eş, ayrı kontrol hesabı. Şirketin faydası yabancı sahada ek fiziksel kapasite ve ev sahibine pay aktarımı. 4B sonrası varsayımsal aktif aylık marj, taban Mineral 1,4 E, Alaşım 3,2 E, bütün pay taşınıp satılabilir varsayımıyla %20 için 5,84 E-eş, %30 için 4,86. Nominal 436 E-eş sermayede 75/90 etkin ay, Etki ve taşıma/hasar hariç. İlk 12 ay kesinti halinde takvim uzar. Mineral fiyatı 1 E olursa 122/151 etkin ay; düşük fiyat veya taşıma gideri marjı yok edebilir. Bunlar 4A getirisi değil. [Ham motor kıyasları](evidence/kultur-v3-kalite4a/ekonomi.json)

Ev sahibi AI rızası mevcut güven ve ilişki kapısına bağlı. Gerçek ayni pay yalnız ilk depo dolumuna kadar değerleniyor. Alternatif uygun saha fırsat bedelini değiştiriyor; bilinen kesinti ve ilişki beklenen çalışma süresini indiriyor. Doğal şirket yatırımı başlatılmıyor, faz 11.

| Fırsat ve ilişki | 5 yıl, %20 | 5 yıl, %30 | 10 yıl, %20 ve %30 |
|---|---|---|---|
| İkinci uygun saha var, +20 | 40/60 Etki | 20/40/60 Etki | 60 Etki |
| İkinci uygun saha var, +65 | 20/40/60 Etki | 20/40/60 Etki | 60 Etki |
| Son uygun saha, +20 veya +65 | 40/60 Etki | 40/60 Etki | Kabul yok |

## Doğrulama

| Koşu | Durum | Sonuç |
|---|---|---|
| Hedefli Node | PASS | 60/0. #147/#148/#150 tarihsel kabul kökleri ve #151 şirket kayıt dönüşü. [Ham günlük](evidence/kultur-v3-kalite4a/node-hedefli.txt) |
| Save8 ve RNG | PASS | Aynı kayıtla 100/500 sistem, kültür açık ve kapalı, şirket yok. Her biri 6 ay, toplam 24 aylık karşılaştırma ve 4 başlangıç. [100](evidence/kultur-v3-kalite4a/save-100.json) · [500](evidence/kultur-v3-kalite4a/save-500.json) |
| İlk Chromium SP | PASS | Şirket 15, saha UI 27, 2A 10, 2B 12. [Şirket](evidence/kultur-v3-kalite4a/browser-kultur-v3-kalite3.txt) · [Saha UI](evidence/kultur-v3-kalite4a/browser-saha-ux-acil0.txt) · [2A](evidence/kultur-v3-kalite4a/browser-kultur-v3-kalite2a.txt) · [2B](evidence/kultur-v3-kalite4a/browser-kultur-v3-kalite2b.txt) |
| Yerel Chromium MP ilk deneme | FAIL | KV0 sürüm bildirimi oturuma girişi engelledi, KV16 iş akışına geçilmedi. [İlk günlük](evidence/kultur-v3-kalite4a/browser-mp-kv16.txt) |
| Tam Node, Chromium ek vakaları, aday performans | SÜRÜYOR | Bu taslakta sonuç sayısı verilmedi. |

Üç yatay görünüm: [800×360](evidence/kultur-v3-kalite4a/800x360-uretim.png) · [844×390](evidence/kultur-v3-kalite4a/844x390-uretim.png) · [740×320](evidence/kultur-v3-kalite4a/740x320-uretim.png).

Üretim eklenmeden yapılan sabit #150/#151 500 sistem ölçümünde bu depodaki 120. ay kaydıyla eski düzenek 200 yerine 128 kurulabilir kayıt buldu. İki ay örneğinde #151 için 128 kayıt ortanca yakın ölçüm +%7,2, 0 kayıt +%4,0 ve #150 kendi tekrarında +%3,4. Bu küçük koşu tam 200 veya +%5 kabulünü kanıtlamaz. [Ham eski düzenek](evidence/kultur-v3-kalite4a/perf-baseline-151.json)

Tekrar için `node research/kultur-v3-kalite4a/ekonomi.cjs`, `node research/kultur-v3-kalite4a/dogrula.cjs compare /yol/k151 kayıt 6`, `node research/kultur-v3-kalite4a/dogrula.cjs bench /yol/k151 kayıt 1`. Yerel relay: `MP8_SCEN=KV MP8_KV_K3=1 MP8_ONLY='KV0|KV16' STARS_CHROMIUM_PATH=/usr/bin/chromium node tests/browser-mp8.cjs`.

## Açık

4B fiziksel sevkiyat/tasfiye, banka, temerrüt, kamulaştırma, kapsamlı AI yatırım kararı sonraki paketler. Fiziksel Android, gerçek LAN/WAN, Render ve özel oyuncu kayıtları NOT RUN. Başarı değerlendirmesi yerel motor ve Chromium ile sınırlı.
