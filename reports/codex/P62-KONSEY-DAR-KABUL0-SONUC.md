# P62-KONSEY-DAR-KABUL.0

## Kaynak ve kabul kolları

Görev dalı `codex/stars-p62-konsey-dar-kabul0-gorev` ve doğrulanmış başı `259fa1ef09fef59431e2072c4bb47ac0856bc1d7`. Bu commit P61'in ara rapor başı `f10a4924` üzerine yalnız görev belgesini ekler. Uzak PR #92'nin güncel başı `3cad8571ef843688021c15f3ea2bebaeae73a5d1`. Belgede geçen kesilmiş P61 Node koşusu ara durumu anlatıyor. Son P61 raporu tam 269 paket, 6.977 PASS, 46 tarihsel FAIL ve 13 NOT RUN kaydetti. Aynı güncel raporda 500/123 geniş adayının 240. ay kaydından doğal devamında borsa 297. ayda açıldı, 300. aya kadar 8 teslim yapıldı. İlk 240 ayın sayısı sıfır. P62'nin ham taraması ayrıca yürütülüyor. [Güncel P61 raporu](https://github.com/sarsiss12-dot/Star/blob/3cad8571ef843688021c15f3ea2bebaeae73a5d1/reports/codex/P61-KONSEY-BORSA-ONCELIK0-SONUC.md) · [Görev belgesi](../../P62-KONSEY-DAR-KABUL0.md)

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

Geniş ve dar sıra politikaları kendi kesin beklentileriyle denendi. Paylaşılan P61 paketi K1 ve K2'de 7/0. İlk Node ve tarayıcı senaryoları dışındaki kabul kolları ham sonuçları geldikçe eklenecek. [Hedefli pozitif ve negatif günlükler](evidence/p62-konsey-dar-kabul0/odak/)

Gerçek Chromium Konsey paketi 3/0. Geçersizleşen parya kampanyasının ardından borsa tam üç ay bekledi. B'nin EVET oyu sırasında ağ hattı kesildi ve dönüşte oy bir kez kayıtlı kaldı. C HAYIR, host EVET verdi. Üç tarayıcı aynı yasa ve açılışı gördü. Borsa BI 7/0, fiziksel kargo ve gizlilik TA 6/0. [Ham Chromium günlükleri](evidence/p62-konsey-dar-kabul0/chromium/)

Çalışma dalı `codex/stars-p62-konsey-dar-kabul0`. Son kabul bekleniyor. Oyun kimliği `96h10p58 / MP.8.9b57`. [Taslak PR #93](https://github.com/sarsiss12-dot/Star/pull/93)

## İlk 500/123 ayrışması ve kayıt denetimi

Üç kolda 500/123 başlangıcının Save8 SHA'sı eşleşti. Ay 78'de ilk Ticaret Standardı kampanyası sırasında ağırlık lideri Savaş Yasağı idi. K0 ilk yasayı oylarken diğer teklifi sildi. K1 ve K2 kendi kampanya maddesinden başka teklif tüketmedi. Ay 96'da K1, P60'ın ağırlık kuralıyla Serbest'i seçti. K2 daha yaşlı Savaş Yasağına öncelik verdi. Ay 114'te bu kez K0 parya, K1 Savaş Yasağı, K2 Serbest kampanyası açtı.

İlk K1 deneyinde borsa 168. ayda devlet 10'un kampanyasına girdi. İki farklı destekçiyle birlikte üç geçerli ağırlık vardı. 171. ayda **119,8 EVET / 125,0 HAYIR** ile reddedildi. P61'in yalnız bağ deneyinde aynı yasa, aynı sponsor ve destekçilerle **233,0 EVET / 48,7 HAYIR** görünüyordu. Deneyin EVET listesinde devlet 1 ve 2 iki kez sayıldı. Bu iki koşunun RNG'si 169. aya kadar aynı, ilk ayrışma 170. ayda. Eski deneyin kabulüyle dar adayın reddi arasındaki bütün farkı doğrudan mükerrer ağırlığa yüklemek mümkün değil. Aynı kararı oy öncesi kayıttan tekrar ölçen deney ayrı yürütülüyor.

Dört Save8 girdi türü P60, dar P62 ve geniş P61'de açıldı. İlk normalleştirme ve ikinci yazım SHA'ları K0 ile K1 arasında dört girdide de birebir. Yazar kaydının ilk yükleme sonrası ham baytları normalleşti. İkinci yazımda P58, P59 ve P61 örnekleri kararlı. Gerçek P60 500/123 ay 180 girdisinde devlet 8, 16 ve 20'nin türetilmiş net enerji alanları ikinci yüklemede değişti. Bu üç değer ve onların önce/sonrası K0 ve K1'de birebir. RNG yerinde kaldı. Bu eski yeniden hesaplama farkı kaynak veya Etki aktarımı olarak sayılmadı. Ayrı ekonomi gözlemcisi aynı Save8 ve RNG'yi korudu. [Dört girişin ham sonuçları](evidence/p62-konsey-dar-kabul0/kayit/sonuc.json)


## Dar adayın kampanya puanı düzeltmesi

İlk dar deneyde `agendaDesire` içindeki ekonomik ihtiyaç kapısı iki yerde çalışıyordu. Borsa tasarısına ihtiyaç duymayan devlet gündeme teklif koyamıyordu. Aynı sıfır değer açık kampanyada eski `abs(istek − 0,5) ≥ 0,45` eşiğini geçip HAYIR iknası başlatıyordu. 500/123'te ilk mineral stok farkı 169. ayda, ilk RNG farkı 170. ayda. Sekiz devletin 169. ay stok farkları karşılıklı 600 ve 528 mineral hareketleriydi. Konsey oyuna girmeden önce stok ve ikna koşulları farklılaşmıştı.

Aynı gerçek ay 150 Save8'inden açık borsa kampanyasına geçilen kontrollü tek kampanya adımında P60 yalnız 600 minerallik bir EVET iknası yaptı. İlk dar kolda ve geniş P61'de buna 600, 279 ve 600 minerallik üç HAYIR iknası eklendi. Son K1, ihtiyaç kapısını teklif değerlendirmesinde uyguluyor. Açık kampanyanın siyasi puanı P60 ile aynı. Aynı girdide ikna hareketleri ve adımın RNG'si P60 ile birebir. Borsa hâlâ geçerli çoğunluk ve ayrı fiziksel kargo istiyor. Bu bir gündem önceliği eklemesi olmadığı için K3 açılmadı. İlk adayın tamamlanmamış Node koşusu teşhis olarak saklandı. Son adayın hedefli paketleri 14/0 verdi ve ayrı tam Node koşusu başlatıldı. [Kontrollü kampanya adımı](evidence/p62-konsey-dar-kabul0/iz/kampanya-puani-son.json) · [Son adayın hedefli doğruluk paketi](evidence/p62-konsey-dar-kabul0/odak/son-p62.log)

500/404'te K1'in kampanya tutumu güncellemesini tetikleyecek borsa kampanyası yoktu. P60'da 111. ayda devlet 12 parya ilan edilirken, K1'de devlet 9'a yönelik parya reddedildi ve geniş P61'de Serbest geçti. 170 ortak ayda savaş başlangıçları K0/K1/K2 için **5/7/10**. K1'de 127. ayda 16–4, 10–4 ve 4–9 çatışmaları başladı, P60'ta bu üç eşleşme 133. ayda oluştu. P60 ve K2'de oyuncunun son kolonisi 171 ve 170. ayda düştü, K1 240 ayı gördü. Aynı 120. ayda negatif net enerjili devlet sayıları 3/1/0, filo gemileri 740/735/738. K1 bu tohumda borsayı açmadı. Savaştaki zamanlama, sağkalım ve borsa sonucu ayrı bulgulardır. [Ortak süre ve oy dizileri](evidence/p62-konsey-dar-kabul0/dogal/ozet-ilk-iki.json)

İlk dar adayın O koşusu **10/1**. Açık panel sonrasında filo rotası eşleşirken altı ölçümde yalnızca iki farklı çizim noktası ve iki ayna revizyonu geldi. Aynı sürümün tekrarı **11/0** ve aynı otomasyonla sabit P60 **11/0**. İlk ölçüm korunuyor. Bu gözlem tek başına ürün regresyonunu doğrulamadı. Son K1'in Chromium koşusu ayrıca yürütülüyor. [İlk O koşusu ve iki tekrar](evidence/p62-konsey-dar-kabul0/chromium-ilk/)

Son K1'in müdahalesiz 500/123 koşusunda aynı tasarı 171. ayda **196,1 EVET / 48,7 HAYIR** ile geçti. Tekil EVET ve HAYIR dizileri birbirinden ayrık. P61'in yalnız bağ deneyindeki HAYIR ağırlığı da 48,7'ydi. Son K1'in EVET ağırlığı o deneyden 36,9 daha düşük. İki kolda da yasa geçti. Yalnız bağ deneyi ile son K1, 180. aya kadar aylık RNG, ekonomi örnekleri ve sözleşme sayılarını aynı üretti. Son K1’de ilk iki kargo gün 5.305’te ulaştı. İlk 180 ayda 12 teslim, 114 enerji, 44 maden ve 26 alaşım kaydedildi. Tam 240 ay için bu ara sayım kullanılmayacak. Son K1'in gerçek Chromium Konsey testi de geçersiz kampanya, üç aylık yeni pencere, farklı insan oyları ve bağlantı dönüşüyle **3/0**. [Doğal 180. ay makbuzları](evidence/p62-konsey-dar-kabul0/deney/500-123-son-ay180.json.gz) · [Son Chromium Konsey günlüğü](evidence/p62-konsey-dar-kabul0/chromium-son/CB.log)
