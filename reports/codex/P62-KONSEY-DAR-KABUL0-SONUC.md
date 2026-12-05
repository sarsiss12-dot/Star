# P62-KONSEY-DAR-KABUL.0

## Kaynak ve kabul kolları

Görev dalı `codex/stars-p62-konsey-dar-kabul0-gorev` ve doğrulanmış başı `259fa1ef09fef59431e2072c4bb47ac0856bc1d7`. Bu commit P61'in ara rapor başı `f10a4924` üzerine yalnız görev belgesini ekler. Uzak PR #92'nin güncel başı `3cad8571ef843688021c15f3ea2bebaeae73a5d1`. Belgede geçen kesilmiş P61 Node koşusu ara durumu anlatıyor. Son P61 raporu tam 269 paket, 6.977 PASS, 46 tarihsel FAIL ve 13 NOT RUN kaydetti. Aynı güncel raporda 500/123 geniş adayının 240. ay kaydından doğal devamında borsa 297. ayda açıldı, 300. aya kadar 8 teslim yapıldı. İlk 240 ayın sayısı sıfır. P62'nin ham taraması ayrıca yürütülüyor. [Güncel P61 raporu](https://github.com/sarsiss12-dot/Star/blob/3cad8571ef843688021c15f3ea2bebaeae73a5d1/reports/codex/P61-KONSEY-BORSA-ONCELIK0-SONUC.md) · [Görev belgesi](../../P62-KONSEY-DAR-KABUL0.md)

| Kol | Sabit SHA | Uygulama |
|---|---|---|
| K0 | `8efcd52d14960c2a22788056c6d0a45e716faa3c` | P60 pozitif kontrolü, taslak #91 |
| K1 | `bf91007471b594e0620cd5ea78e4ce6afd656d18` | P60'ın doğrudan çocuğu olarak ayrı çalışma zamanı ağacı. Uygulama dalındaki `f705795cf05a480b6d7bb52d7ad57b5e4201f811` ile oyun dosyaları eşit. |
| K2 | `e5eae13ceead43a159d56059e5c2333045d6b0d8` | P61'in geniş gündem politikası ve son kampanya düzeltmesi |
| K3 | — | Ölçüm gerektirirse ayrı bir aday. Bu aşamada oluşturulmadı. |

K1, P60'ın destek ağırlığı sıralamasını, teklif yeniden desteklendiğinde yaşın sıfırlanmasını, 36 aylık süreyi ve ardışık parya kararlarında aynı önceliği kullanıyor. Kuyruk kapasitesi altı. Açık kampanyanın kendi maddesi üç aylık pencere sonunda oylamaya girene kadar korunuyor. Geçersiz sponsor, bozuk destek listesi ve bağlı olmayan gündem oylamaya geçemiyor. Ağırlık hesabında mükerrer destek, bağımsız oy hakkı olmayan vasal ve insan adına destek yazılmıyor. Borsa AI teklifi gerçek ihtiyaç, kendi limanı ve tanınan uygun ortak gerektiriyor. İnsan teklifi mevcut emir yolunda. [P60'a göre çalışma zamanı yaması](evidence/p62-konsey-dar-kabul0/k1-p60-yamasi.diff.gz) · [Kaynak ve ortam](evidence/p62-konsey-dar-kabul0/ortam.log)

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
