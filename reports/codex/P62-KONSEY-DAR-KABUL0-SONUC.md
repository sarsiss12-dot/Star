# P62-KONSEY-DAR-KABUL.0

**Taslak PR için seçilen aday K1.** Dar düzeltme üç Konsey kusurunu kapattı. 500 sistem / tohum 123'te borsa 171. ayda açıldı. 240. aya kadar 38 AI–AI eşleşmesi ve 525 fiziksel teslimat kaydedildi. Doğrulanmış P60 aynı ufukta 341 teslimat yaptı. Geniş P61 ilk 240 ayda kapalı kaldı ve 297. ayda açıldı. 300. aya kadar 8 teslimat yaptı. Tam P62 Node taramasında 6.984 PASS, 46 tarihsel FAIL ve 13 NOT RUN var. Son iki stres tekrarında p95 farkı +%4,99 ve −%1,20. Savaş/enerji değerlendirmesi ve CPU sınırı nedeniyle yayın kararı KISMEN. [Taslak PR #93](https://github.com/sarsiss12-dot/Star/pull/93)

## Kaynak ve kabul kolları

Görev dalı `codex/stars-p62-konsey-dar-kabul0-gorev` ve doğrulanmış başı `259fa1ef09fef59431e2072c4bb47ac0856bc1d7`. Bu commit P61'in ara rapor başı `f10a4924` üzerine yalnız görev belgesini ekler. Uzak PR #92'nin güncel başı `3cad8571ef843688021c15f3ea2bebaeae73a5d1`. Belgede geçen kesilmiş P61 Node koşusu ara durumu anlatıyor. Son P61 raporu tam 269 paket, 6.977 PASS, 46 tarihsel FAIL ve 13 NOT RUN kaydetti. Aynı güncel raporda 500/123 geniş adayının 240. ay kaydından doğal devamında borsa 297. ayda açıldı, 300. aya kadar 8 teslim yapıldı. İlk 240 ayın sayısı sıfır. P62 aynı koşullarda sabit P60 ile ayrıca tarandı. [Güncel P61 raporu](https://github.com/sarsiss12-dot/Star/blob/3cad8571ef843688021c15f3ea2bebaeae73a5d1/reports/codex/P61-KONSEY-BORSA-ONCELIK0-SONUC.md) · [Görev belgesi](../../P62-KONSEY-DAR-KABUL0.md)

| Kol | Sabit SHA | Uygulama |
|---|---|---|
| K0 | `8efcd52d14960c2a22788056c6d0a45e716faa3c` | P60 pozitif kontrolü, taslak #91 |
| K1 ilk deney | `bf91007471b594e0620cd5ea78e4ce6afd656d18` | P60 tabanlı ilk dar çalışma zamanı. Ürün commit'i `f705795c` ile oyun dosyaları eşit. |
| K1 son aday | `8407f345edc31bca2ecc1f527ddde122f6766670` | Aynı dar kapsam. İhtiyaç koşulu kampanya puanını değiştirmiyor. Ürün commit'i `38511a77e8840d672fb2a7c83f7047a9373a1c20` ile oyun dosyaları eşit. |
| K2 | `e5eae13ceead43a159d56059e5c2333045d6b0d8` | P61'in geniş gündem politikası ve son kampanya düzeltmesi |
| K3 | — | Ölçüm gerektirirse ayrı bir aday. Bu aşamada oluşturulmadı. |

K1, P60'ın destek ağırlığı sıralamasını, teklif yeniden desteklendiğinde yaşın sıfırlanmasını, 36 aylık süreyi ve ardışık parya kararlarında aynı önceliği kullanıyor. Kuyruk kapasitesi altı. Açık kampanyanın kendi maddesi üç aylık pencere sonunda oylamaya girene kadar korunuyor. Geçersiz sponsor, bozuk destek listesi ve bağlı olmayan gündem oylamaya geçemiyor. Ağırlık hesabında mükerrer destek, bağımsız oy hakkı olmayan vasal ve insan adına destek yazılmıyor. Borsa AI teklifi gerçek ihtiyaç, kendi limanı ve tanınan uygun ortak gerektiriyor. İnsan teklifi mevcut emir yolunda. [P60'a göre çalışma zamanı yaması](evidence/p62-konsey-dar-kabul0/k1-son-p60-yamasi.diff.gz) · [Kaynak ve ortam](evidence/p62-konsey-dar-kabul0/ortam.log)

## Hedefli doğruluk

| İddia | K0 | K1 | K2 |
|---|---|---|---|
| Eski Save8'de yanlış kampanya bağının ilgisiz sponsor ve oy üretmemesi | FAIL | PASS | PASS |
| Tek EVET ve aynı oylamada vasal ağırlığının ikinci oy olmaması | FAIL | PASS | PASS |
| Geçersiz paryanın yerine gelen yasanın kendi üç aylık süresini alması, iknanın ve ödemenin taşınmaması | FAIL | PASS | PASS |
| Ayrılan sponsorun tasarısının açık oya geçmemesi | FAIL | PASS | PASS |
| Açık kampanyanın kuyruk yaş sınırında kendi maddesini koruması | FAIL | PASS | PASS |
| Nesne tipindeki bozuk destek listesinin oy ağırlığı vermemesi | FAIL | PASS | FAIL |

Geniş ve dar sıra politikaları kendi kesin beklentileriyle denendi. Paylaşılan P61 paketi K1 ve K2'de 7/0. Son K1 toplam 14/0 verdi. Aynı yeni 7 denetim K0’da 0/7 ve K2’de 5/2. K2’nin ikinci FAIL’i borsa teklif ihtiyacı ile açık kampanya puanını ayıran testtir. [Hedefli pozitif ve negatif günlükler](evidence/p62-konsey-dar-kabul0/odak/)

Gerçek Chromium Konsey paketi 3/0. Geçersizleşen parya kampanyasının ardından borsa tam üç ay bekledi. B'nin EVET oyu sırasında ağ hattı kesildi ve dönüşte oy bir kez kayıtlı kaldı. C HAYIR, host EVET verdi. Üç tarayıcı aynı yasa ve açılışı gördü. Borsa BI 7/0, fiziksel kargo ve gizlilik TA 6/0. [Ham Chromium günlükleri](evidence/p62-konsey-dar-kabul0/chromium/)

Çalışma dalı `codex/stars-p62-konsey-dar-kabul0`. Kabul durumu aşağıdaki tabloda. Oyun kimliği `96h10p58 / MP.8.9b57`. [Taslak PR #93](https://github.com/sarsiss12-dot/Star/pull/93)

## İlk 500/123 ayrışması ve kayıt denetimi

Üç kolda 500/123 başlangıcının Save8 SHA'sı eşleşti. Ay 78'de ilk Ticaret Standardı kampanyası sırasında ağırlık lideri Savaş Yasağı idi. K0 ilk yasayı oylarken diğer teklifi sildi. K1 ve K2 kendi kampanya maddesinden başka teklif tüketmedi. Ay 96'da K1, P60'ın ağırlık kuralıyla Serbest'i seçti. K2 daha yaşlı Savaş Yasağına öncelik verdi. Ay 114'te bu kez K0 parya, K1 Savaş Yasağı, K2 Serbest kampanyası açtı.

İlk K1 deneyinde borsa 168. ayda devlet 10'un kampanyasına girdi. İki farklı destekçiyle birlikte üç geçerli ağırlık vardı. 171. ayda **119,8 EVET / 125,0 HAYIR** ile reddedildi. P61'in yalnız bağ deneyinde aynı yasa, aynı sponsor ve destekçilerle **233,0 EVET / 48,7 HAYIR** görünüyordu. Deneyin EVET listesinde devlet 1 ve 2 iki kez sayıldı. Bu iki koşunun RNG'si 169. aya kadar aynı, ilk ayrışma 170. ayda. Eski deneyin kabulüyle dar adayın reddi arasındaki bütün farkı doğrudan mükerrer ağırlığa yüklemek mümkün değil. Aynı kararın oy öncesi kayıttan tek adım tekrarı aşağıda.

Dört Save8 girdi türü P60, dar P62 ve geniş P61'de açıldı. İlk normalleştirme ve ikinci yazım SHA'ları K0 ile K1 arasında dört girdide de birebir. Yazar kaydının ilk yükleme sonrası ham baytları normalleşti. İkinci yazımda P58, P59 ve P61 örnekleri kararlı. Gerçek P60 500/123 ay 180 girdisinde devlet 8, 16 ve 20'nin türetilmiş net enerji alanları ikinci yüklemede değişti. Bu üç değer ve onların önce/sonrası K0 ve K1'de birebir. RNG yerinde kaldı. Bu eski yeniden hesaplama farkı kaynak veya Etki aktarımı olarak sayılmadı. Ayrı ekonomi gözlemcisi aynı Save8 ve RNG'yi korudu. [Dört girişin ham sonuçları](evidence/p62-konsey-dar-kabul0/kayit/sonuc.json)


## Dar adayın kampanya puanı düzeltmesi

İlk dar deneyde `agendaDesire` içindeki ekonomik ihtiyaç kapısı iki yerde çalışıyordu. Borsa tasarısına ihtiyaç duymayan devlet gündeme teklif koyamıyordu. Aynı sıfır değer açık kampanyada eski `abs(istek − 0,5) ≥ 0,45` eşiğini geçip HAYIR iknası başlatıyordu. 500/123'te ilk mineral stok farkı 169. ayda, ilk RNG farkı 170. ayda. Sekiz devletin 169. ay stok farkları karşılıklı 600 ve 528 mineral hareketleriydi. Konsey oyuna girmeden önce stok ve ikna koşulları farklılaşmıştı.

Aynı gerçek ay 150 Save8'inden açık borsa kampanyasına geçilen kontrollü tek kampanya adımında P60 yalnız 600 minerallik bir EVET iknası yaptı. İlk dar kolda ve geniş P61'de buna 600, 279 ve 600 minerallik üç HAYIR iknası eklendi. Son K1, ihtiyaç kapısını teklif değerlendirmesinde uyguluyor. Açık kampanyanın siyasi puanı P60 ile aynı. Aynı girdide ikna hareketleri ve adımın RNG'si P60 ile birebir. Borsa hâlâ geçerli çoğunluk ve ayrı fiziksel kargo istiyor. Bu bir gündem önceliği eklemesi olmadığı için K3 açılmadı. İlk adayın tamamlanmamış Node koşusu teşhis olarak saklandı. Son adayın hedefli paketleri 14/0 verdi ve ayrı tam Node koşusu başlatıldı. [Kontrollü kampanya adımı](evidence/p62-konsey-dar-kabul0/iz/kampanya-puani-son.json) · [Son adayın hedefli doğruluk paketi](evidence/p62-konsey-dar-kabul0/odak/son-p62.log)

500/404'te K1'in kampanya tutumu güncellemesini tetikleyecek borsa kampanyası yoktu. P60'da 111. ayda devlet 12 parya ilan edilirken, K1'de devlet 9'a yönelik parya reddedildi ve geniş P61'de Serbest geçti. 170 ortak ayda savaş başlangıçları K0/K1/K2 için **5/7/10**. K1'de 127. ayda 16–4, 10–4 ve 4–9 çatışmaları başladı, P60'ta bu üç eşleşme 133. ayda oluştu. P60 ve K2'de oyuncunun son kolonisi 171 ve 170. ayda düştü, K1 240 ayı gördü. Aynı 120. ayda negatif net enerjili devlet sayıları 3/1/0, filo gemileri 740/735/738. K1 bu tohumda borsayı açmadı. Savaştaki zamanlama, sağkalım ve borsa sonucu ayrı bulgulardır. [Ortak süre ve oy dizileri](evidence/p62-konsey-dar-kabul0/dogal/ozet-ilk-iki.json)

İlk dar adayın O koşusu **10/1**. Açık panel sonrasında filo rotası eşleşirken altı ölçümde yalnızca iki farklı çizim noktası ve iki ayna revizyonu geldi. Aynı sürümün tekrarı **11/0** ve aynı otomasyonla sabit P60 **11/0**. İlk ölçüm korunuyor. Bu gözlem tek başına ürün regresyonunu doğrulamadı. Son K1’in O koşusu da 11/0. [İlk O koşusu ve iki tekrar](evidence/p62-konsey-dar-kabul0/chromium-ilk/)

Son K1'in müdahalesiz 500/123 koşusunda aynı tasarı 171. ayda **196,1 EVET / 48,7 HAYIR** ile geçti. Tekil EVET ve HAYIR dizileri birbirinden ayrık. P61'in yalnız bağ deneyindeki HAYIR ağırlığı da 48,7'ydi. Son K1'in EVET ağırlığı o deneyden 36,9 daha düşük. İki kolda da yasa geçti. Yalnız bağ deneyi ile son K1, 180. aya kadar aylık RNG, ekonomi örnekleri ve sözleşme sayılarını aynı üretti. Son K1’de ilk iki kargo gün 5.305’te ulaştı. İlk 180 ayda 12 teslim, 114 enerji, 44 maden ve 26 alaşım kaydedildi. Tam 240 aylık sonuç aşağıda. Son K1'in gerçek Chromium Konsey testi de geçersiz kampanya, üç aylık yeni pencere, farklı insan oyları ve bağlantı dönüşüyle **3/0**. [Doğal 180. ay makbuzları](evidence/p62-konsey-dar-kabul0/deney/500-123-son-ay180.json.gz) · [Son Chromium Konsey günlüğü](evidence/p62-konsey-dar-kabul0/chromium-son/CB.log)

### Aynı Save8 üzerinde oy hesabı

İlk K1 deneyinden gelen aynı gün 5.130 kaydı, aynı kampanya ve RNG ile tekrar oylatıldı. K0 ve P61 yalnız-bağ deneyi devlet 1 ve 2'yi ikinci kez EVET'e ekleyerek **156,66 / 125,03** ile yasayı geçirdi. Tekil oy kullanan ilk K1 ve K2 **119,79 / 125,03** ile reddetti. Aradaki **36,87** puan yalnız iki mükerrer oydan geldi. Son doğal K1'in **196,1 / 48,7** sonucu ise daha önce değişen ikna kararının kaydıdır. Kampanya başlangıcını ve oy hesabını iki ayrı müdahaleyle sınadık. [Oy öncesi girdi ve dört tek-karar kaydı](evidence/p62-konsey-dar-kabul0/iz/) · [Son doğal koşunun tam izi](evidence/p62-konsey-dar-kabul0/dogal/k1-s500-123.json.gz)

## Doğal kampanyalar

Her hücrede **oynanan ay · borsa açılış ayı · AI–AI imza / teslimat** var. Son sütun aynı takvim ufkunda yeni ikili savaş bağı sayısını gösterir. Federasyon/vasal çağrıları bu sayıya girebilir. Açılış ve teslimat sayıları gerçek oyun sonunda durur.

| Sistem / tohum | K0 P60 | K1 dar | K2 geniş | Ortak ay · savaş başlangıcı K0/K1/K2 |
|---|---|---|---|---|
| 100 / 11 | 240 · — · 0/0 | 240 · — · 0/0 | 240 · — · 0/0 | 240 · 12/6/5 |
| 100 / 23 | 240 · — · 0/0 | 240 · — · 0/0 | 240 · — · 0/0 | 240 · 6/7/7 |
| 100 / 42 | 240 · — · 0/0 | 240 · — · 0/0 | 240 · 161 · 25/284 | 240 · 0/0/0 |
| 100 / 123 | 240 · — · 0/0 | 240 · — · 0/0 | 240 · — · 0/0 | 240 · 4/2/2 |
| 100 / 404 | 175 · — · 0/0 | 240 · — · 0/0 | 240 · — · 0/0 | 175 · 2/4/4 |
| 500 / 11 | 240 · — · 0/0 | 240 · — · 0/0 | 240 · — · 0/0 | 240 · 18/20/17 |
| 500 / 23 | 240 · — · 0/0 | 240 · — · 0/0 | 240 · — · 0/0 | 240 · 10/16/5 |
| 500 / 42 | 240 · — · 0/0 | 240 · — · 0/0 | 240 · — · 0/0 | 240 · 12/50/12 |
| 500 / 123 | 240 · 153 · 25/341 | 240 · 171 · 38/525 | 240 · — · 0/0 | 240 · 16/8/6 |
| 500 / 404 | 171 · — · 0/0 | 240 · — · 0/0 | 170 · 165 · 2/2 | 170 · 5/7/10 |
| **İlk 240 ay / gerçek bitiş** | **1/10 açık · 341 teslim** | **1/10 açık · 525 teslim** | **2/10 açık · 286 teslim** | **85/120/68** |

K1'de sekiz galaksi son bağımsız SHA'da baştan koşuldu. 100/42 ve 500/404, ilk dar SHA'nın tamamlanmış koşuları. İkisinde de değişen borsa kampanyası yolu tetiklenmedi. K0 için üç tohumun doğal koşusu ayrıntılı yeniden gözlendi. Diğerleri sabit P60 arşivinden. K2 arşivinde 100/11 ve 100/42 son `e5eae13c` kaynakta 240 ay yeniden koşuldu. Diğer sekiz K2 izi `b470fd4e` kaynaklı. Bu sekiz izde kapanan her kampanya kendi maddesini oyladı. İki kaynak arasındaki tek çalışma zamanı farkı olan geçersiz kampanyaya yeni süre yolu burada tetiklenmedi. Ayrıntılı üç K0 karşılaştırmasında ilk Save8 SHA'ları eşleşti. Diğer yedi K0 arşivinde başlangıç SHA alanı yok. On dar koşunun hiçbiri başka yasanın gündemden silinmesini veya tekrarlanan bir oy kaydetmedi. [Üç kolun ortak ufku ve ham izler](evidence/p62-konsey-dar-kabul0/dogal/) · [P60 arşivi](evidence/p60-borsa-dogal-kabul0/kampanya/kampanya.json.gz) · [P61 arşivi](evidence/p61-konsey-borsa-oncelik0/dogal/)

500/123 K1'in ilk imzası, yüklemesi ve teslimatı sırasıyla gün **5.280 / 5.282 / 5.305**. 525 makbuz toplam **3.063 enerji, 306 maden, 760 yiyecek, 951 alaşım ve 673 tüketim malı** taşıdı. 8 kargo kaybı ve eşleşmede **304 Etki** kaydedildi. Açık borsa ayına düşen teslimat K0/K1 için **3,920 / 7,609**. Yaşayan AI-devlet ayına **0,1977 / 0,4476**. Bunlar aynı tohumun farklı siyasi ve ekonomik evrimlerinde teslim oranlarıdır. K2 100/42'de açık ay ve yaşayan AI-devlet ayı başına **3,595 / 0,3994**. Erken biten 500/404'te **0,4 / 0,025**. K2 500/123'te mevcut 240. ay kaydından müdahalesiz devamda açılış gün **8.910**. 300. aya kadar **8 teslim**. K0 ve K1 zaten açık oldukları için 240. ayda ölçüm kapandı. [500/123 P61 uzatması](evidence/p62-konsey-dar-kabul0/iz/500-123-k2-ay300.json.gz) · [Makbuzlar ve Etki](evidence/p62-konsey-dar-kabul0/dogal/k1-s500-123.json.gz)

100/42'nin 161. ayında K1, ağırlık önceliğiyle Serbest'i 71,5 / 29,0 geçirdi. K2 aynı oturumda 62,6 / 34,9 ile borsayı açtı. İki dünya da savaş başlatmadan 240. aya ulaştı. Dar kolun borsa açılışı bu tohumda geniş koldaki kazanımı taşımıyor. P60, K1 ve K2'de normal malların anlık transfer sayısı sıfır. [100/42 oturumları](evidence/p62-konsey-dar-kabul0/dogal/ozet-son.json.gz)

P61'in yalnız-bağ deneyi ile son K1 aynı 171. ayda açıldı. İkisi de 210. aya kadar 232 teslim üretti. İlk sonraki gündem ayrışması 204. ayda K1 Bilim ve yalnız-bağ kolu Silahsız kampanyasıyla geldi. İlk aylık ekonomi farkı 205, RNG farkı 207, açık sözleşme sayısı farkı 212. ayda. 240. ayda 525 ve 339 teslim arasındaki fark bu sonraki dünya ayrışmasında oluştu. İlk tekil oy düzeltmesine doğrudan yazılmadı. [Yalnız-bağ deneyi](evidence/p61-konsey-borsa-oncelik0/deney/s500-123.json.gz) · [K1 doğal iz](evidence/p62-konsey-dar-kabul0/dogal/k1-s500-123.json.gz)

### Kontrollü fiziksel ticaret

Altı koşuda yalnız test için borsa 24. ayda açıldı ve 120. aya kadar çalıştırıldı. Hücreler **AI–AI imza / fiziksel teslimat / kayıp / Etki**. Doğal açılma tablosuna dahil edilmedi.

| Dünya | K0 | K1 | K2 |
|---|---:|---:|---:|
| 100 / 123 | 24 / 320 / 2 / 192 | 24 / 320 / 2 / 192 | 25 / 320 / 2 / 200 |
| 500 / 123 | 10 / 88 / 1 / 80 | 10 / 88 / 1 / 80 | 13 / 156 / 1 / 104 |

K0/K1'in ilk teslim günleri sırasıyla 100/123'te **1.127**, 500/123'te **1.654**. Altı koşuda normal malların anlık aktarımı sıfır. Node ve Chromium'da imzada stok ayrılmaması, geçerli yüklemede düşüm, tek teslim, anlık normal mal reddi, insanın son onayı ve eşleşme ücretinin bir kez alınması ayrıca sınandı. P59 uyum testinde geçmiş ilanın ikinci kez ücretlendirilmediği doğrulandı. [Altı kontrollü ham koşu](evidence/p62-konsey-dar-kabul0/kontrollu/) · [Odak testleri](evidence/p62-konsey-dar-kabul0/odak/) · [Tek ücret ve Save8](evidence/p62-konsey-dar-kabul0/node/p60-esdeger.log)

## Savaş, enerji ve RNG duyarlılığı

### 500/123

P60 153. ayda borsayı açtıktan sonra 171. ayda devlet 11'i parya yaptı. 173. ayda altı yeni savaş bağı oluştu (4→3, 3→8, 8→2, 2→4, 4→5 ve 5→8). Son K1'de 160–180 arasında bir bağ (3→1, ay 161), K2'de ay 165'te üç bağ oluştu. K1'in ay 168 net enerji avantajı borsa açılmadan önce vardı. 180. aya kadar gerçek kargodan gelen enerji yalnız 114. Büyük net gelir farkını kargo geliri olarak yorumlamak mümkün değil.

| Ay | Net enerji K0 / K1 / K2 | Gemiler K0 / K1 / K2 | Koloni K0 / K1 / K2 |
|---:|---:|---:|---:|
| 60 | 1.381,63 / 1.381,63 / 1.381,63 | 380 / 380 / 380 | 47 / 47 / 47 |
| 120 | 6.922,03 / 8.212,35 / 7.803,11 | 772 / 783 / 722 | 96 / 99 / 100 |
| 168 | 14.298,24 / 17.265,59 / 18.079,79 | 868 / 1.089 / 904 | 142 / 161 / 150 |
| 180 | 11.549,66 / 21.627,70 / 20.430,00 | 983 / 1.174 / 1.004 | 152 / 185 / 160 |
| 240 | 28.193,28 / 47.918,74 / 28.808,41 | 1.232 / 1.499 / 1.450 | 198 / 290 / 225 |

180. ayda toplam enerji stoku K0/K1/K2 için **951.395,62 / 1.123.057,01 / 1.085.954,89**. Aylık filo enerji gideri **4.760,32 / 5.638,24 / 4.538,26**. Ticaret ağı üretim katkısı **13.957,09 / 21.595,48 / 20.040,17**. K0/K2 stok ve bakım sütunları gerçek 180. ay kayıtları açıldıktan sonra okundu. K1 doğrudan canlı gözlem. Yükleyici türetilmiş geliri yeniden hesapladığından net enerji tablosu üç kolda canlı kampanya örneklerini kullanır. K1'in 240. ay filo gücü 646.683, gemi sayısı 1.499; bu ölçüler farklıdır. Devlet başına kıtlık, alaşım, araştırma ve askeri güç alanları ham veride. Savaş ve enerji formülleri aynı. Tarihsel kayıtlarda savaş ilanlarının gerçek Etki hareketi her olay için ölçülmedi. Savaş kapısı için tam nedensel kanıt sayılmadı. [Devlet düzeyi kayıt kesitleri](evidence/p62-konsey-dar-kabul0/kesit/) · [İlan anındaki stok ve savaş dizisi](evidence/p62-konsey-dar-kabul0/dogal/ozet-son.json.gz)

500/123'te sabit 60. ay kaydından P60'a tek RNG çekimi 72, 84, 96, 108 veya 120. aylarda eklendi. 180. ay net enerji aralığı **12.347,36–20.385,87**, filo sayısı **965–1.127** ve koloni **146–171**. K1 üçünün de üzerinde. Bu beş örnek siyasi sonucun RNG'ye duyarlılığını gösterir. Genellenebilir güven aralığı veya enerji etkisinin tek nedene bağlandığı bir test değildir. [500/123 tekrar ve plasebo izleri](evidence/p62-konsey-dar-kabul0/iz/)

### 500/11, 500/23 ve savaş uç değeri 500/42

- **500/11.** 100. ayda P60 devlet 12'yi koruyan Savaş Yasağını, K1 ve K2 devlet 4'ü parya ilan etmeyi seçti. 4–6 ve 6–16 savaşları K1/K2'de 109. ayda, P60'ta 169. ayda başladı. K1/K2 kendi aralarında 118. ayda Savaş Yasağı ve Muhafız kararlarıyla ayrıldı. İlk RNG ayrışması 120. ayda. Ay 120'de üç kolun gemi sayısı **693/596/596**. Aynı 60. ay kaydından P60 tek-çekim plasebolarında **526–692**, koloniler **84–93**. K1'in erken gemi sayısı bu aralıkta. Ay 240 gemilerinde **1.147/1.131/932**, kolonilerde **238/201/205**. Dar kol filo kaybını büyük ölçüde sınırladı. Koloni düşüşünü çözmedi. [500/11 beş plasebo ve üç gerçek karşılaştırma](evidence/p62-konsey-dar-kabul0/iz/) · [Geç oyun ham izi](evidence/p62-konsey-dar-kabul0/dogal/k1-s500-11.json.gz)
- **500/23.** Ay 146'da K1 devlet 2 için paryayı, K2 Serbest'i geçirdi. İlk RNG ayrışması 147. ayda. Ay 168'de K0/K1/K2 kriz devleti sayısı **0/0/1**, negatif net enerji sayısı **1/2/1**. K2'nin 168. aydaki enerji krizi devlet 11'de. Net gelir −169,36, stok sıfır. K1'deki iki açık pozitif stokla karşılandı. Ay 240'ta K1 devlet 23 ve K2 devlet 24 yiyecek krizinde. Kriz sayısı **0/1/1**, gemiler **1.526/1.217/1.539**. K1 bu tohumda daha az gemi ve daha çok savaş bağı üretti. [500/23 karar ve ekonomi izi](evidence/p62-konsey-dar-kabul0/dogal/k1-s500-23.json.gz)
- **500/42.** K1 ve K2'nin ilk RNG farkı 147. ayda. Ay 172'de K1 devlet 7 için Savaş Yasağını, K2 Casus İnfazını geçirdi. K1'de 204. ayda tek başına **18** yeni AI savaş bağı var. Devlet 0 üzerinden açılan cepheyle birlikte o ayki 19 cephenin 4'ü doğrudan ilan, 8'i federasyon, 4'ü vasal ve 3'ü senyör girişi. Dört ana cephe 9–3, 0–3, 11–3 ve 2–3. 240. ay savaş defterindeki 52 cephenin 22'si doğrudan ilan, 15'i federasyon, 9'u vasal ve 6'sı senyör girişi. İki cephe insan başlatıcılı olduğu için 50 AI olayına girmiyor. Üç kolun 240. ay gemileri **1.486/1.243/1.565** ve negatif net enerjili devletleri **0/3/0**. Ay 172 kararıyla ay 204 zinciri arasında birden çok ekonomi, savaş ve ittifak olayı var. Tek bir Konsey kuralı bu farkın kanıtlanmış nedeni sayılmadı. [500/42 cephe süreleri ve giriş türleri](evidence/p62-konsey-dar-kabul0/dogal/k1-s500-42.json.gz)

Ortak ufuktaki üç kolun toplam 85/120/68 ikili savaş bağı içinde K1'in 500/42 fazlası 38. Diğer dokuz dünyada K1'in toplamı P60'dan 3 az. Bu veri genel bir savaş artışı hükmünü desteklemiyor. 500/42 uç değeri ve 500/23 filo düşüşü ekonomik/siyasi kabulü açık tutuyor. P60'ın filo bakım, enerji, ticaret çarpanı ve askerî yetki hesaplarında çalışma zamanı değişikliği yok. [On dünyanın verisi](evidence/p62-konsey-dar-kabul0/dogal/ozet-son.json.gz)

### 500/42 ortak Save8 kesiti

K1'in doğal 180. ay kaydı üç kolda aynı ilk yükleme SHA'sını üretti. 205. aya kadar K0/K1/K2'de **32/8/8** yeni cephe oluştu. Başarılı savaş hedefi işlemlerindeki gerçek Etki düşümü **70/45/45**. Devlet 2'nin 188. aydaki Boyun Eğdirme işlemi üç kolda 0 Etki, devlet 15'in 201. aydaki işlemi 45 Etki. K0 ayrıca devlet 7'nin 201. ay fetih hedefine 25 Etki ödedi. K0 ile K1 ilk RNG farkını 190. ayda verdi. K1 ve K2'nin cephe listeleri ve 25 aylık RNG izi aynı, Save8 SHA'ları 181. aydan itibaren gündem verisinde farklı. K1'in gözlemcili ve gözlemcisiz koşularında tüm Save8, RNG ve cephe satırları birebir.

Aynı kayıttan iki K1 tekrarı, kesintisiz doğal koşudan 203. ayda ayrıştı. Yükleme sırasında üç kolda da aynı şekilde yenilenen alanlar arasında ticaret ağı önbelleği ve türetilmiş gelirler var. Yükleme sonrası aynı girdinin tekrar belirlenimliliği sağlandı. Kesintisiz 204. ay zinciri bu kısa tekrarda yeniden oluşmadığı için farkın tek bir savaş kararından kaynaklandığı kanıtlanmadı. [Ortak Save8, ödemeler ve gözlemcisiz kontrol](evidence/p62-konsey-dar-kabul0/savas-kesiti/)

## Save8, çok oyunculu ve tam Node

**Save8/RNG.** 500/123 sabit 60. ay kaydından K0/K1 ilk farklı Save8 SHA'sı **78. ay (gün 2.340)**, ilk RNG farkı **81. ay (gün 2.430)**. K2/K1'de ilk SHA **68. ay**, gündemdeki geniş politika etkisi. Kampanya anahtarı 96. ayda, son oy 99. ayda, RNG 101. ayda ayrıştı. Son K1'in 60→180 koşusu ile ayrı 60→105 tekrarı ortak 45 ay boyunca **her ay** Save8 SHA/RNG ve karar alanlarında birebir. Dört eski girdi son K1 üzerinde yeniden sınandı. Eski P58'e dönülürse yeni sözleşmelerin bazılarının `waiting` kalabilmesi P61'den devreden uyumluluk sınırıdır. [Son adayın dört kayıt denetimi](evidence/p62-konsey-dar-kabul0/kayit/son-aday.json) · [Tekrar izleri](evidence/p62-konsey-dar-kabul0/iz/)

**Chromium.** P62 CB **3/0** ve BI, TA, O, T, SG, U, Y, V, SE, Q, TB, TR toplam **86/0**. Gerçek yerel relay, host ve iki ayrı misafir bağlamı kullanıldı. PWA **27/0**. İlk yatay mobil seri **16/2**. U5 hızlı ilan ekranında 800×360 ve 844×390 bazı düğmeleri ölçüm anında yatay görünür alan dışında buldu. Aynı test ve Chromium ile seri tekrar K0, son K1 ve K2'nin her birinde **18/0**. İlk iki FAIL ve ekran görüntüleri saklandı. Tekrarlar panel ölçümünün geçici olduğunu gösterdi. Kalıcı bir K1 arayüz regresyonu yeniden üretilemedi. İlk O aralıklı ayna bulgusu da hem P60 hem son K1'de geçti. Fiziksel Android, uzak internet, LAN ve canlı Render **NOT RUN**. [Chromium günlükleri ve ekran kanıtı](evidence/p62-konsey-dar-kabul0/chromium-son/) · [İlk O ve karşılaştırmaları](evidence/p62-konsey-dar-kabul0/chromium-ilk/)

| Tek parça ham Node koşusu | Paket | PASS denetim | FAIL denetim | FAIL paket | NOT RUN paket | Zaman aşımı |
|---|---:|---:|---:|---:|---:|---:|
| P60 K0 | 268 | 6.970 | 46 | 12 | 13 | 0 |
| Son P62 K1 | 270 | 6.984 | 46 | 12 | 13 | 0 |

Node v24.22.1, Linux 6.18.64, tek işçi, sınır 180.000 ms. K0 yaklaşık 39,9 dakika, K1 yaklaşık 48,3 dakika. Her çalıştırıcı, tarihsel FAIL nedeniyle çıkış 1 üretti. Ham koşuların tek farkı iki yeni hedefli Konsey paketinin 7+7 PASS sonuçları. 46 başarısız denetimin paketleri ve hata metinleri aynı. Eski P60 özetindeki 49 FAIL’e göre üç denetimin farkı `faz95d_identity` güncel aynı ortamda P60 dahil 23/0 geçtiği için P62'ye atfedilmedi. 13 NOT RUN, eski sabit karşılaştırma kökleri sağlanmadan atlayan eşdeğerlik paketleri. Bunlardan P60 borsa eşdeğerliği sabit P59 köküyle son K1'de ayrıca **6/0**. Matris yine tek ham koşudaki 13'ü gösteriyor. [Node farkı ve tam liste](evidence/p62-konsey-dar-kabul0/node/fark.json) · [Tam P60](evidence/p62-konsey-dar-kabul0/node/k0/) · [Tam P62](evidence/p62-konsey-dar-kabul0/node/k1/)

**Eski adaptör.** P60 ve P62'de 34 paket iki modda tekrar çalıştı. Paket sonuçları ve hata metinleri iki sürümde SHA dahil birebir. Adaptör açıkken 4 pakette 35 başarısız denetim, kapalıyken 34 pakette 236. Bu sayaçlar tam taramaya eklenmedi. P62 Konsey testleri adaptörü kullanmıyor. PERF.1 kaynak koruma ve Save8/RNG paketi 4/0, PERF.2 5/0. [P60 adaptör iki modu](evidence/p62-konsey-dar-kabul0/node/k0/legacy.json) · [P62 adaptör iki modu](evidence/p62-konsey-dar-kabul0/node/k1/legacy.json)

## Performans

Aynı donmuş kayıtlar, CPU 0, tek çalışan işçi örneği. Dört süreç dengeli sırayla K0/K1/K2/A′ ve ters sırada ölçüldü. Kol içi çıktı Save8 ve RNG her tekrarda aynı. K0/A′ da aynı. Yüzdeler K0 CPU p95'e göre. Ham dosyada CPU ve duvar saati için ayrıca ortalama, medyan, p95 ve her örneğin SHA/RNG'si var.

| Donmuş girdi | N / kol | CPU p95 ms K0 / K1 / K2 / A′ | K1 | K2 | A/A |
|---|---:|---:|---:|---:|---:|
| 100/9 kapalı, ay 120 | 48 | 305,57 / 293,74 / 299,57 / 317,08 | −%3,87 | −%1,96 | +%3,77 |
| 500/16 kapalı, ay 120 | 48 | 2.535,03 / 2.550,90 / 2.498,60 / 2.433,92 | +%0,63 | −%1,44 | −%3,99 |
| 500/16 doğal açık, ay 180 | 48 | 2.515,23 / 2.544,03 / 2.495,68 / 2.579,93 | +%1,14 | −%0,78 | +%2,57 |
| 500/16 yapay açık, ay 120 | 48 | 2.090,94 / 2.106,91 / 2.151,69 / 2.080,11 | +%0,76 | +%2,91 | −%0,52 |
| 500/16 gerçek savaş ve 6 teklif, ay 180 | 48 | 2.011,42 / 2.125,40 / 2.026,21 / 2.156,67 | +%5,67 | +%0,74 | +%7,22 |
| 500/16 64 ilan, ay 180 | 72 | 2.847,53 / 3.021,48 / 2.852,20 / 3.031,72 | +%6,11 | +%0,16 | +%6,47 |

Altı girdide K1 ve K0 bir aylık RNG sonuçları birebir. Savaş ve kuyruk girdisinde Save8, Konsey kararıyla değişti. Diğer beş girdi K0/K1 Save8 birebir. Stres girdilerinin A/A farkı %5'i aşıyor. Bu ölçüm tek başına %5 üstü ürün gerilemesini veya kapının geçtiğini doğrulayamaz. Aynı iki girdi N=72 ile yeniden ölçüldü.

| N=72 tekrar | CPU p95 ms K0 / K1 / K2 / A′ | K1 | K2 | A/A |
|---|---:|---:|---:|---:|
| Gerçek savaş ve 6 teklif | 2.396,84 / 2.516,34 / 2.286,37 / 2.405,84 | +%4,99 | −%4,61 | +%0,38 |
| 64 ilan | 3.028,39 / 2.992,18 / 2.968,47 / 3.122,01 | −%1,20 | −%1,98 | +%3,09 |

Kuyruk tekrarındaki yuvarlanmamış K1 farkı **+%4,9857**. Ortalama ve medyan farkları **+%2,48 / +%1,85**. Yoğun ilanda ilk p95 farkı ikinci koşuda doğrulanmadı ve K0/K1 Save8/RNG eşit kaldı. Kuyrukta p95 eşiğinin hemen altında kalan tekrar, ilk koşu ve farklı karar işi birlikte değerlendirildiğinde sınırda. K1'e kesin %5 üzeri gerileme atfedilmedi. P61'de işaret değiştiren +%9,09 ile −%1,70 kapalı ölçümleri de ilk N=16 tahmininin kararsız olduğunu gösteriyordu. P60'ın P59'a karşı doğal açık +%6,24 riski bu ölçümle kapanmaz. [ABBA / A/A örnekleri ve iki stres girdisi](evidence/p62-konsey-dar-kabul0/perf/)

Dört aylık, altı teklifli savaş profilinde K0/K1/K2 medyanları (ms) `agendaTick` **2,52/3,69/3,51**, `prepareCouncilVote` **1,06/0,16/0,17**, `startCouncilVote` **1,56/1,44/1,46**, `Commerce.aiOpportunityTick` **16,63/22,09/18,30** ve `dealTxBegin` **445,51/405,38/405,73**. K0/K1 medyan işlem kopyası sayısı 8/7. 64 ilanlı tek ayda fırsat taraması **119,96/120,40/139,59 ms** ve üç kolda üç işlem kopyası. Ölçüm sonu heap, K0/K1/K2 için kuyruk örneğinde **137,0/176,9/168,6 MiB**, 64 ilanda **100,5/169,0/159,6 MiB**. Bu küçük profil örnekleri GC döngüsü sonrasında sabitlenmiş bellek ölçümü olmadığı için kalıcı bellek artışı kanıtı sayılmadı. [Fonksiyon süreleri, örnek sayıları ve heap](evidence/p62-konsey-dar-kabul0/perf/)

## Kapılar ve ürün kararı

| Kapı | Karar | Bulgular |
|---|---|---|
| A · Dar doğruluk | **TAMAM** | Yanlış tasarı tüketimi, mükerrer oy ve geçersiz kampanyadan ikna aktarımı kapalı. K0 negatif kontrolleri ve insan emirleri doğrulandı. |
| B · Nedensel karşılaştırma | **TAMAM** | Sabit üç çalışma zamanı, doğal on tohum/dünya, 500/123 oy ve ikna ayrımı. K3 için gerekçe oluşmadı. |
| C · Fiziksel ticaret | **TAMAM** | 500/123 doğal teslimat ve altı kontrollü koşu. Tek ödeme, gerçek yük/varış ve insan onayı hedefli geçti. |
| D · Savaş ve enerji | **KISMEN** | 500/42 savaş zinciri, 500/23 gemi düşüşü ve 500/11 koloni farkı açık. Analiz genel bir ekonomi değişikliği gerektiren neden göstermedi. |
| E · CPU | **KISMEN** | Dört normal girdi hedef içinde. N=72 tekrarlarında 64 ilan −%1,20, altı teklifli savaş +%4,99. Kuyruk ölçümü eşikte. İlk gürültülü örnekler ve P60/P59 karşılaştırmasındaki açık risk korunuyor. |
| F · Tam regresyon ve MP | **TAMAM, yerel otomatik kapsam** | Tam Node yeni FAIL sıfır. Save8, tek ücret, Chromium ve PWA geçti. U5 ilk FAIL korundu ve üç referansla tekrarlandı. Fiziksel Android ve dış bağlantı NOT RUN. |

K1 taslakta kalır. 500/123'te açık borsa geri geldi ve üç doğruluk şartı sağlandı. K2 bazı dünyalarda daha erken borsa açtı, ancak bunun için daha geniş savaş ve yasa öncelikleri değişti. P62 görevi kapsamında o değişiklikler taşınmadı. **Genel karar KISMEN.** Oyun `96h10p58 / MP.8.9b57`, Save8 v8, MP paket 4, protokol 1. Manifest 19 dosya doğruladı. Yeni yayın, ZIP veya etiket hazırlanmadı. [Manifest denetimi](evidence/p62-konsey-dar-kabul0/manifest.log) · [Taslak PR #93](https://github.com/sarsiss12-dot/Star/pull/93)

**Bir sonraki tek doğrulama.** 500/42'de Konsey kararının 204. ay savaş zincirine katkısını, ilk ayrışmadan önce her kolun aynı yolla normalleştirilmiş Save8'inden tekrarla. 9–3 ana cephesini ve ona bağlı federasyon/vasal katılımlarını ayrı say.
