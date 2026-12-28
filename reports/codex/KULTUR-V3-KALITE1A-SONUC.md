# KÜLTÜR-V3-KALİTE.1A · Konsey yetkisi ve Gelişmiş Diplomasi · Sonuç

**Karar: KISMEN.** İstenen altı madde uygulandı, teknik kapılar geçti. Açık kalanlar: fiziksel Android, LAN/WAN ve Render denenmedi; yapay zekâ doğal oyunda henüz kültür almadığı için D0 yolunu kendiliğinden kullanmıyor (sıradaki faz); üç eşik geçici (§4).

Taban: araştırma dalı `codex/stars-kultur-v3-kalite-plan0` @ `22b616b9` (PR #145). Oynanabilir taban PR #144 @ `2eabec91`; iki baş arasında oyun ve multiplayer dosyası farkı yok. Dal `codex/stars-kultur-v3-kalite1a`, taslak [PR #146](https://github.com/sarsiss12-dot/Star/pull/146), #145 dalına. Kimlik 96h10p58m2sb1 / MP.8.9b57m2sb1 / Save8 v8 / protokol 1 aynı. Yayın, ZIP, merge ve Render yok. Bitiş SHA'sı teslim mesajında.

## 1. Ne değişti

| İstek | Sonuç |
|---|---|
| D0 ödenince Konsey hakkı | Diplomatik Kurumlar'ın bedeli ödendiği anda, benimseme sürerken hak doğar. Pasifist 2 etiği ikinci yol olarak kaldı; artık zorunlu değil |
| 350 Etki, Konsey ayarı, tek Konsey | Aynı. İki temas şartı da aynı |
| En az iki gönüllü | Kurucu dışında iki gönüllü yoksa kuruluş açılmaz ve Etki kesilmez. Yapay zekâ savaşta, doktrini kapalı ya da kurucuya düşmansa üye yazılmaz. **Oyuncu yalnız kendi kabulüyle üye olur**; yanıtsız kalan üye değildir |
| Ay 100 kongresi | Aynı ayda toplanır; yalnız gönüllüler oturur. Oyunculara beş ay önce sorulur, sonradan KATIL ile de girebilirler |
| Mevcut Konseyler | Üyelik, yasalar ve tasarı kuralı aynen sürer; hiçbir alan eklenmez |
| Yapay zekâ ve oyuncu | Aynı kapı (`councilGate`). Yapay zekânın 60 ay beklemesi ve %18 aylık olasılığı değişmedi |
| Sol panel | 👑 menüsünde **Gelişmiş Diplomasi**: Açık İşler, Teklifler, Yetki ve Gerekçeler. İki dokunuş; 800×360 ve 844×390'da taşma yok, düğmeler en az 44 px |
| İki ağaç ve uzmanlık kilidi | Değişmedi. D0 bir yol sayılır; Konsey hakkı ek yol açmaz |

Konsey penceresi artık her şartı (hak, temas, Etki, gönüllü) ve her tanıdığın kararını nedeniyle gösterir.

## 2. İstismar denetimi

| Deneme | Sonuç |
|---|---|
| Çift dokunuş / ikinci kuruluş emri | Tek 350 Etki, tek Konsey |
| Daveti geri çekme, süre dolması | Etki kesilmez; iade edilecek bir şey yok. Geri çekilen çağrıdaki kabul sayılmaz; yeniden açılınca kabul yeniden sorulur, ret korunur |
| Sahte, davetsiz, geç ya da bozuk yanıt | Reddedilir; kayıt ve rastgele sayı sırası değişmez |
| D0'ı ödeyip vazgeçme | Mümkün değil: kültür ödemesi geri alınamaz, iade yolu yok |
| Erken Konsey ile erken Borsa | İlk oturum Ticaret Standardı'na ayrıldı; kurucu Borsa tasarısını bunun önüne alamaz (aşağıdaki ölçüm) |

Yalnız Konsey için oynayan oyuncunun en erken zamanı (tohum 22, `research/kultur-v3-kalite1a/erken.cjs`):

| Durum | Eski sürüm, Pasifist yol: Konsey → Borsa | Yeni sürüm, D0 yolu: Konsey → Borsa |
|---|---:|---:|
| Doğal gelir | ay 30 → 49 | ay 31 → 50 |
| Her ay 2000 Etki (en kötü durum) | ay 4 → 7 | ay 7 → 26 |

D0 en erken ay 7'de ödenebiliyor; doğal oyunda sınırlayan yine 350 Etki. Tohum 404'te oyuncu iki temasa ulaşamadığından iki sürümde de 75 ay içinde kuramadı.

## 3. Denge ve doğal oyun

Yedi yeni oyunda (altı tohum, 5–9 yapay zekâ, 130–180 ay, `kongre-zaman.cjs`) Konsey **iki sürümde de aynı ayda** kuruldu: ay 64, 67, 67, 82, 85, 100, 100. Kurucu üye sayısı yedi oyunun birinde aynı, altısında 1–2 az; bunun bir kısmı, eskiden sorulmadan yazılan oyuncudur. İki sürümde de bu sürede Borsa yasası çıkmadı.

Kültürsüz dünyada da gönüllülük kuralı geçerlidir. Konsey kurulana ya da ay 95'te oyuncuya kongre sorulana kadar kayıt ve rastgele sayı sırası eski sürümle bayt eşittir.

## 4. Geçici değerler

| Değer | Neden | Ne zaman kesinleşir |
|---|---|---|
| Kurucuya ilişki −35 altındaysa yapay zekâ gelmez | Yalnız açık düşmanlığı ayırmak | Doğal kültür seçimi fazı |
| D0 yoluyla kuracak yapay zekâda diplomasi eğilimi ≥ 0,5 | Her D0 alan devletin Konsey kurmasını önlemek; bir tercih, kural değil | Aynı faz |
| Oyuncu daveti 150 gün, kongre sorusu 5 ay önce | Federasyon kuruluş davetiyle aynı süre; yanıt için zaman | Saha testi |

## 5. Testler

| Koşu | PASS | FAIL | Not |
|---|---:|---:|---|
| Yeni motor testi `kultur_v3_kalite1a_test.js` | 11 | 0 | hak, gönüllülük, rıza, iptal, süre, AI, erken Borsa, eski Konsey, kayıt, iki yol kilidi |
| Yeni multiplayer testi `_mp_test.js` | 5 | 0 | host yetkisi, sahte emir, gizlilik, kayıt paketi |
| Tam Node, 352 paket | 7.676 | 104 | 104'ü de #144'te aynı; **yeni FAIL yok** |
| Chromium tek oyunculu, yeni ekran | 10 | 0 | 800×360 ve 844×390, gerçek dokunuş |
| Yerel multiplayer `KN`: host ve iki misafir | 5 | 0 | misafir D0 öder, davet eder, kurar; host reddeder |
| Chromium regresyon | 90 | 0 | olay kartları 11, kültür 14, portal 12, koalisyon 5, ticaret 27, MP Konsey oyu 3, MP kültür 12, MP olay 6 |
| `browser-mp73`, MP `BZ` | 9 | 5 | FAIL'ler (A1, A2; BZ2–BZ4) #144'te aynı satırlarda; Konsey vakaları B1–B4 PASS |
| Kapalı kültürde eşitlik | 2 | 0 | kayıttan 3 ay, yeni oyundan 48 ay bayt ve RNG aynı |
| Hız, #144'e göre | ölçüldü | | 100 sistem (40 örnek) ay p95 −%1,9; 500 sistem (10 örnek) −%0,8; misafir aynası medyan 2,69 → 2,79 ms. Fark gürültü içinde |

Tam Node `93d528a2` üzerinde koştu. Sonradan yapılan tek satırlık rıza düzeltmesi için diplomasi ve Konsey'e bağlı 121 paket yeniden koştu; sonuç paket paket aynı (4.628 PASS, 71 eski FAIL).

Ham kayıtlar: [kampanya](evidence/kultur-v3-kalite1a/kampanya.txt) · [hız](evidence/kultur-v3-kalite1a/perf.txt) · [Chromium](evidence/kultur-v3-kalite1a/chromium.txt). Görüntüler: [yetki sekmesi](evidence/kultur-v3-kalite1a/browser-sp/800x360-yetki.png) · [Konsey](evidence/kultur-v3-kalite1a/browser-sp/800x360-konsey.png) · [davet](evidence/kultur-v3-kalite1a/browser-sp/844x390-davet.png).

**NOT RUN:** fiziksel Android, LAN/WAN, canlı Render, özel oyuncu kayıtları, 500 sistemde uzun doğal kampanya.

Bilinçli güncellenen eski testler: `mp73_council_test.js`, `browser-mp73.cjs` ve MP `CB` hazırlığı insanların kongreyle otomatik üye olmasını bekliyordu, şimdi çağrıyı kabul ediyorlar; `faz95a_strategic_ai_test.js`'te ikinci gönüllü oyuncu daveti kabul ediyor.

## 6. Teknik not

- Motor `diplomacy.js` "KÜLTÜR-V3-KALİTE.1A" bloğu: `councilRight`, `councilGate`, `councilVolunteer`, `councilInvite / InviteCancel / InviteReply`. Kayıt alanları yalnız kullanılınca doğar: `G.cncCalls`, yeni Konseyde `born`.
- Host emirleri `councilInvite`, `councilInviteCancel`, `councilReply`; kuruluş mevcut `councilFound`. Misafir kararı host'tan gelen `mpCouncil` ile gösterir; çağrının bütün yanıtlarını yalnız kurucu görür.
- Geri alma: #144 koduna dönülürse `cncCalls` ve `born` yok sayılır; kurulmuş Konsey sürer.

## 7. Yol haritası

Onaylanan değişiklikler [uygulama planına](KULTUR-V3-KALITE-PLAN0-UYGULAMA-PLANI.md) ve [genel yol planına](../../ILERI-GELISTIRME-PLANI.md) işlendi. **Sıradaki faz: yapay zekânın doğal kültür seçimi ve ilerlemesi.** O faz Konsey ve Borsa takvimini yeniden ölçmelidir; çünkü yapay zekâ D0 almaya başlayınca Pasifist olmayan devletler de kurucu olabilir. Sentezler en sonda; multiplayer sohbet askıda.
