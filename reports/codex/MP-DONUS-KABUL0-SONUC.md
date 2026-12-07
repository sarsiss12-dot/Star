# MP-DÖNÜŞ-KABUL.0 — sonuç

Görev: [`MP-DONUS-KABUL0.md`](../../MP-DONUS-KABUL0.md). Yürüten: Claude Code. Devir: [MP-DONUS-KABUL0-DEVIR.md](MP-DONUS-KABUL0-DEVIR.md). Kanıt: `reports/codex/evidence/mp-donus-kabul0/`.

## 0. Özet

| Kapı | Karar | Kısa gerekçe |
| --- | --- | --- |
| **A — aynı oda** | **TAMAM** (emülasyon; kişisel haber dönüşü sınanmadı, §4) | 100/9 ve 500/16'da A1–A7 9/0. Aynı kod / devlet / oyuncu, ikinci koltuk yok, kesikte komut host'a ulaşmıyor, ilk tersane ve filo emri tam bir kez, yanıt kaybında aynı `cid` tek uygulama, gizlilik sızıntısı yok. |
| **B — Save8 → yeni oda** | **TAMAM** (emülasyon) | 100/9 ve 500/16'da B1–B7 9/0. Farklı kod, eski kod reddi, kimliksiz cihaz devlet alamıyor, B/C eski devlete dönüyor, 30 gün sonra kişisel kararlar sahibinde, ilk emirler tek, yeni odada yeniden kopma ayrı satır. Save8 SHA'sı gidiş-dönüşte **eşit değil** (ölçüldü, düzeltilmedi; §6). |
| **C — uzun oturum / eski saha hatası** | **YENİDEN ÜRETİLEMEDİ / SAHA BEKLİYOR** | 500/16'da 15 dakikalık A6 oturumu: 176 örnek, harita / ayna takılması 0, 15/15 filo emri tamam, gün farkı ≤1,02. 100/9'da 3 dakika: 34 örnek, takılma 0. Saha belirtisi üretilemedi. |
| **D — MP güvenlik** | **TAMAM** | Host tek otorite; kişisel olay / teklif / sensör sızıntısı yok; `dup` / `rules:closed` / `rules:engine` ile ikinci uygulama yok; ikinci sekme, kimliksiz ve sahte jetonlu üçüncü cihaz koltuk alamıyor. |
| **E — Save8 ve regresyon** | **KISMEN** | Hedefli v8 roundtrip TAMAM: gün, RNG, koltuk, kişisel karar, teklif, süresiz ilan. Tam Node yeni FAIL 0 (273 / 7022 / 54, liste PR #100 ile aynı). N, R, J, O, I, BZ, BS, BI, TI, CB ve PWA PASS. Eski sürüm reddi PASS, ancak testin sonraki `reload` adımı ilk koşuda aralıklı FAIL verdi. Save8 SHA gidiş-dönüşte eşit değil (genel P62 engeli açık). CPU ölçülmedi. |
| **F — saha** | **NOT RUN** | Fiziksel Android, gerçek internet, LAN ve Render koşulmadı. Kısa elle kabul listesi §10'da. |

- **Ürün kodu değişmedi.** Hiçbir MP katılım, bağlantı ya da görünüm hatası yeniden üretilemedi, bu yüzden dar düzeltme de yapılmadı.
- Değişen dosyalar yalnız test ve kanıt: `tests/browser-mp8.cjs` (DA/DB bayrakları; N3/N8/R1 fikstürü) ve üç yeni yardımcı `tests/helpers/mp-donus-kabul0-{ortak,a,b}.cjs`.
- Kimlik aynı: **96h10p58 / MP.8.9b57**, Save8 **v8**, MP paket **4**, protokol **1**.
- ZIP, etiket ve sürüm yok. main, Render ve canlı relay'e dokunulmadı.

## 1. Taban, ortam, kimlik

- **Taban:** PR #100 `89eda71d14d740e1c7f90be15e524086e75f704e`. Görev dalı `claude/stars-mp-donus-kabul0-gorev` @ `e747d0322da822e49ace6fc3338cb02862faa452`; yalnız görev belgesini ekler, ürün dosyaları tabanla aynı.
- **Çalışma dalı:** `claude/stars-mp-donus-kabul0`.
- **Ortam** (`evidence/.../k0/ortam.txt`):
  - Node v22.23.5, Chrome for Testing 158.0.8127.88 (`/opt/pw-browsers/chromium`), Linux 6.18, 4 çekirdek.
  - Yerel üretim kipi relay süreci + yerel TLS vekili + oyuncu başına kesilebilir / dondurulabilir TCP hattı. Her oyuncu ayrı Chromium ve kalıcı profil kullanır.
- **Görünümler** (her koşuda üçü birden): H 844×390, B 800×360, C 915×412, yatay mobil emülasyon (`isMobile`, `hasTouch`, DPR 2). Bu emülasyondur, fiziksel cihaz değildir.
- **Dünyalar:**
  - `ulu` = 100 sistem / 9 AI / tohum 11.
  - `s500` = 500 sistem / 16 AI / tohum 404 (`MP8_DK500=1`).
  - Her ikisinde H + B + C, iki insan misafir (B devlet 1, C devlet 2).
  - Sentetik oyuncu adları "Bora", "Cem"; devlet adları motorun ürettiği adlar.
  - Kullanıcı kaydı ya da kişisel ekran görüntüsü kullanılmadı.
- **İlk Save8 SHA-256** (B1, 21. gün):
  - 100/9: `8413e8aa…308ff9a`, 107 023 bayt.
  - 500/16: `e25fcb5e…d8cd30262`, 324 772 bayt.
- **Kaynak yolları:**
  - Görev belgesindeki `research/mp6/client/join.js` yok; katılım istemcisi `research/mp1/client/join.js`.
  - Misafir arayüzü `research/mp6/client/guest-stars.js`, ayna `research/mp6/mirror.js`.
  - Host `research/mp1/client/mp1-host.js` + `research/mp0/mp-core.js`, relay `research/mp1/server/relay.js`.
  - `tests/helpers/mp89-resume-fixture.cjs` mevcut; R senaryosu kullanır.

## 2. K0 — mevcut N / R / J ilk koşu (değişiklikten önce)

`evidence/.../k0/{N,R,J}.log`:

| Senaryo | Sonuç | Neden |
| --- | --- | --- |
| N (ağ kopmaları, aynı oda) | 7/2 FAIL | N3 ve N8 `offer sent (rules:quote)`: fikstür C → B'ye **anlık mineral / enerji** veriyor. P59 R1'den beri insan ↔ insan anlık normal mal kapalı (`dealInstantGoodsIssue`). |
| R (kayıt → yeni oda) | 4/1 FAIL | R1 `R requires a pending human offer`: aynı fikstür nedeni, teklif hiç oluşmuyor. |
| J (kayıt → yeni oda, olay / ilk tersane) | 5/0 | — |

- Üç FAIL de **fikstür hatasıdır**, MP hatası değildir. Teklif P59 deseni olan Etki'ye çevrildi (`give:[{t:'res',r:'etk',v:6|4|7}],want:[]`, host'ta C'ye Etki tabanı).
- N ve R yeniden koşuldu (§7).
- N ve R'nin eski hâli A ve B'yi yalnız kısmen sınıyordu: ilk tersane emri, aynı `cid` yanıt kaybı, sahte jeton, 30 gün sonra kişisel olay ve süresiz ilan yoktu. Bu yüzden yeni, ayrı **DA** ve **DB** bayrakları eklendi. N / R / J beklentileri değiştirilmedi; yalnız fikstür düzeltildi.

## 3. Yeni senaryolar ve ölçüm

```sh
MP8_SCEN=DA node tests/browser-mp8.cjs                 # Kapı A, 100/9
MP8_SCEN=DB node tests/browser-mp8.cjs                 # Kapı B, 100/9
MP8_SCEN=DA MP8_DK500=1 MP8_DK_A6_MIN=15 node tests/browser-mp8.cjs   # Kapı A, 500/16, A6 15 dk
MP8_SCEN=DB MP8_DK500=1 node tests/browser-mp8.cjs     # Kapı B, 500/16
```

(`STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium`, `STARS_OUTPUT=<dizin>`.)

- **`mp-donus-kabul0-ortak.cjs`: salt okunur gözlemci.**
  - **Komut / yanıt kancası.** Host'un her gelen komutunu `{pid,e,cid,seq,kind,gün}` ile `MP1Host.host.onMessage` sarmalayıcısından kaydeder. Bu tek giriş noktasıdır; `HANDLERS` dondurulmuş bir tablodur ve sarılamaz. Host'un giden `result` iletileri `WebSocket.prototype.send` üzerinden okunur.
  - **İz.** Her ölçüm noktasında şunlar kaydedilir:
    - host: gün, `worldRevision`, hız, duraklama (`want / effective / reason`), RNG;
    - oyuncu başına: host `mirrorRev`, teklif / karar / filo / gemi / tersane / kaynak;
    - misafir: kod, ekran, `ws.readyState`, `hostOnline`, alınan / uygulanan rev, `gen`, ayna yaşı, gün, hız, `visibilityState`, rAF kare sayısı, son `cid` / sonuç, bekleyen emir, karar kilidi.
  - **Yazmaz.** Gözlemci RNG çekmez, gün ilerletmez, dünyaya yazmaz. Yalnız test akışı `advance` ile gün ilerletir; bu kontrolde ve adayda aynı biçimdedir.
- **İlk tersane emri `shipTap`.**
  - Misafirin gerçek panelinde `[data-a="ship"]` düğmesine gerçek dokunuş yapılır.
  - Ölçülenler: ACK süresi, host kuyruğuna giriş, misafir tersane satırı, host'un bu `cid`'i tam bir kez alması, kaynak kesiminin tek gemi bedeline eşitliği.
- **Yanıt kaybı `shipResend`.**
  - Host'un o bağlantıya giden `result` iletisi bir kez düşürülür; misafir aynı `cid`'le yeniden gönderir.
  - Beklenen: host iki kez alır, ikincisi `dup:true`, kuyruk +1, tek ödeme.
- **Filo emri `fleetMove`.**
  - İki sıçramalık geçerli rota misafirin MP komut yolundan (`MP1Join.cmd` `move`) gönderilir.
  - Ölçülenler: host yanıtı, motor sondası, host'un tam bir kez alması. Harita üzerinde dokunarak rota çizilmedi (§9).

## 4. KAPI A — aynı oda (H ve oda yerinde)

`evidence/.../s100/DA` ve `s500/DA` (`dk-a.json`, `mp8-DA.json`, ekran görüntüleri), log `DA.log`. **100/9: 9/0, 500/16: 9/0.**

| Satır | Ne yapıldı | 100/9 | 500/16 |
| --- | --- | --- | --- |
| DA0 | oda kodu, B/C devlet + oyuncu kimliği, iki koltuk imzalandı | `CKASR`, B=1, C=2 | `U5GFW`, B=1, C=2 |
| **A1** kısa kesinti | B hattı 4 s kesik | dönüş 6,3 s; kesikte `cmd` → `host-yok`; host'a kesikte 0 komut; aynı kod / devlet / oyuncu, koltuk 2 | dönüş 6,3 s; aynı |
| A1 ilk tersane emri | gerçek dokunuş (Koloni Gemisi) | ACK 337 ms, host kuyruğu 344 ms, misafir tersane 659 ms; host 1 kez aldı; ödeme 60 ala + 265 min = bedel | ACK 347 ms, kuyruk 354 ms, tersane 620 ms; 1 kez; tek ödeme |
| **A2** uzun kesinti | emir + sessiz ölüm (hat donar) + 30 s kesik, host 10 gün ilerler | ilk emir donmadan host'a ulaştı (`reachedHostBeforeCut:1`); kesikte `host-yok`; dönüşte aynı `cid` yeniden → host 2 kez aldı, yanıtlar `ok` + `ok dup:true`; kuyruk +1, tek ödeme; rev 7/6/6 → 9/9/9 | aynı (rev 7/6/6 → 9/9/9) |
| A2 yanıt kaybı | host `result` düşürüldü, aynı `cid` | kayıp doğrulandı, yeniden gönderim `dup:true`, kuyruk +1, tek ödeme | aynı |
| **A7** kişisel olay / teklif / üretim | B'ye "Göçmen Filosu", C'ye "Alaşım Grevi" (sentetik `UI.event`); C → B 6 Etki teklifi; B kopukken host 30 gün üretti | kesik öncesi ve sonrası B yalnız kendi olayını, C yalnız kendininkini görür; teklif bekliyor; B gelen kutusundan kabul: B +6 / C −6 Etki tam bir kez, ikinci kabul `rules:closed`; olay kararı `ok`, ikinci `rules:engine`; B'nin kopukken tamamlanan gemisi göründü (5 → 6) | aynı |
| **A3** sekme | B sekmesi kapanır, aynı profilde yeni sekme | kapalıyken koltuk `conn:false` (silinmez), yeni sekme kendiliğinden aynı devlete katıldı (628 ms) | 684 ms |
| A3 arka plan | CDP `Page.setWebLifecycleState frozen → active` | çözülme 1,6 s, rAF 323 → 395 (çizim sürüyor); sonraki tersane dokunuşu ACK 668 ms, tek ödeme | 1,7 s, 318 → 390; ACK 601 ms |
| **A4** host kesintisi | host hattı 6 s (2×) kesik | misafirde "Host bağlı değil — oyun duraklatıldı" görünür; yerel `host-yok`; host günü Δ 0 (`pause.reason:'offline'`); kesikte sahte sonuç yok; aynı kod; dönüşte ilk filo emri tam bir kez | aynı (Δ 0, `offline`) |
| **A6** saha belirtisi | B/C hız 2, periyodik filo emri, olay kararı açıkken akış | 3 dk / 34 örnek; takılma 0; 3/3 emir; en çok gün farkı 1 | **15 dk / 176 örnek; takılma 0; 15/15 emir; gün farkı ≤1,02; host günü 50,7 → 776,1** |
| A6 karar duraklaması | host'ta karar penceresi açık | `speed 1`, `pause.reason:'decision'` ayrı kaydedildi (desync değil) | aynı |
| **A5** çift sekme / yanlış kimlik | B ikinci sekme; X kimliksiz; X sahte jeton (`localStorage mp1:<kod>`) | ikinci sekme `seat-elsewhere`, ilk sekme bağlı kalır, oyuncu sayısı 3/3/3, kaynak farkı 0; X kimliksiz "Oda dolu" (`room-full`); X sahte jeton `seat-elsewhere` | aynı |

**Ek notlar (Kapı A):**

- **Kişisel haber.** A7'de B'nin haber arşivi (`MP6Stars.S.mirror.news.records`) kopma öncesi ve sonrası okundu. Bu 40 günlük pencerede B'ye ait haber kaydı oluşmadı (0 → 0), bu yüzden "kendi haberinin dönüşte korunması" **sınanmış sayılmaz**.
- **İlk koşu.** 100/9 ilk DA koşusu (`s100/DA-ilk`, 9/0) haber sayısını yanlış alan yolundan okuyordu (`null`). Yol düzeltildi; tablo, ikinci koşu `s100/DA`'dan.

**Rev izi:**

- Tam tablo `evidence/.../rev-izi.md`. Her ölçüm noktasında host `mirrorRev` = misafir alınan = uygulanan; yalnız kesik anında misafir bir geride kalır (A2 7/6/6, A4 22/21/21), dönüşte eşitlenir.
- A6'da `gen` iki kez artar (100/9: 81. ve 93. saniye; 500/16: 406. saniye). Bunlar tam ayna yenilemeleridir; aynı örnekte rev yine eşit.
- **Gözlem (hata sayılmadı).** A5'te sahte jetonla gelen üçüncü cihaz koltuk alamıyor, ancak gösterilen metin "Bu oyuncu bu odada başka bir sekmede ya da pencerede bağlı" oluyor. Nedeni: relay, jetonu yerelde bulunan bağlantıyı `4005` ile kapatır, `join.js` bunu `seat-elsewhere` olarak yorumlar. Güvenlik açığı değildir; yalnız yanlış yönlendiren bir metindir. Ürün değişikliği yapılmadı.

## 5. KAPI B — Save8 → tam kapatma → farklı kodlu yeni oda

`evidence/.../s100/DB` ve `s500/DB`. **100/9: 9/0, 500/16: 9/0.** İlk iki 100/9 koşusu (`s100/DB-ilk`, `s100/DB-ikinci`) B7'de 8/1 FAIL verdi; her ikisi de test hatasıydı ve kanıtlar korundu:

1. **İlk koşu.** B7 misafir ilanını `G.market`'ten okuyordu. Misafirde ilan defteri host görünümünden, `UI.boardRows` yoluyla gelir.
2. **İkinci koşu.** İlan sahipliğini gerçek `empireId` ile karşılaştırıyordu. Misafir arayüzü devlet kimliklerini kendi bakışına çevirir (kendisi = `G.p.id` = 0).

**Hazırlık (DB0)** — doğal / sentetik ayrımı `dk-b.json prep`:

| Adım | Tür |
| --- | --- |
| 20 gün oyun (keşif, AI turu) | doğal |
| B kaynak ≥20 000 min / ala / ene (tersane emri için) | sentetik |
| B tersane emri (gerçek dokunuş) | doğal |
| B filo rotası (misafir MP komutu) | doğal |
| B ve C'ye birer karar olayı, B'ye anomali (`UI.event` / `UI.anomaly`) | sentetik |
| C Etki ≥60, Konsey `borsaKur`, B başkent limanı | sentetik |
| C → B bekleyen 7 Etki teklifi (misafir MP komutu) | doğal |
| B süresiz aylık ilan, `days:0` (misafir `board` komutu) | doğal |

| Satır | 100/9 | 500/16 |
| --- | --- | --- |
| **B1** Save8 | SHA `8413e8aa…`, 107 023 B, gün 21,153344, RNG 1326277159; koltuklar 1=Bora, 2=Cem; bekleyen: B olay + anomali, C olay; teklif #1 (bitiş 561,15); ilan #1 süresiz; Konsey 12 üye, `borsaKur`; savaş / fed / vasal yok; tersane B 1 | SHA `e25fcb5e…`, 324 772 B, gün 21,25342, RNG 1006571281; aynı yapı |
| **B2** tam kapanış | H, B, C sayfaları ve relay süreci kapandı (relay PID 9080 → 9533); KAYITLI OYUNA DEVAM ET: eski `HKFDX` → yeni `JQN36`; yükleme gün / RNG aynı | `WFPNN` → `3HG82`; gün / RNG aynı |
| **B3** koltuklar | eski kod → "Oda kodu geçersiz ya da oda yok." (`invalid-code`); kimliksiz X → "…bu kayda ait oyuncu kimliği yok…" (`no-save-id`); B ana menü ODAYA KATIL + yeni kod 3,0 s, C davet bağlantısı 1,5 s; aynı devlet, ad, `saveId`; sensör bilinen kümesi korunur (B 13 → 13, C 4 → 6) | B 3,1 s, C 1,3 s; aynı; sensör B 19 → 26, C 5 → 6 |
| **B4** 30 gün sonra | host B/C yokken 30 gün; B'nin olay + anomalisi hâlâ bekliyor (süre dolması yok; `exp:null`); B kendi kartlarını görür, C görmez; ayna rev ve gün eşit (1/1, gün 51) | aynı |
| **B5** ilk emir | yeni odada ilk filo rotası tam bir kez; ilk tersane dokunuşu ACK 458 ms, tek ödeme; yanıt kaybı + aynı `cid` → `dup:true`, kuyruk +1, tek ödeme; kayıt öncesi teklifi gelen kutusundan kabul: B +7 / C −7 tam bir kez, ikinci `rules:closed` | ACK 555 ms; aynı |
| **B6** yeni odada kopma | 5 s kesik → aynı koltuk, kod `JQN36`, dönüş 6,4 s (A satırlarından ayrı) | 6,3 s |
| **B7** tarih / Save8 / ilan | gün ve RNG eşit; **Save8 SHA eşit değil** (107 023 → 106 173 B; §6); ilan birebir (`until 9e15`, süresiz); B kendi ilanını süresiz ve kendisinin olarak görür; C görür | gün / RNG eşit; SHA eşit değil (324 772 → 323 425 B); ilan aynı |

- **Sızıntı denetimi (B4).** 100/9'da C'nin kartlarında da bir "Kristal Mezarlık" var. Host kaydına göre bu C'nin **kendi** doğal anomalisidir: `anomaly:a2:90`, sistem 90, gün 33. B'ninki `anomaly:a2:41`, sistem 41. Tür adı aynı, sahip ve sistem farklı; sızıntı yok.
- **Süre dolması.** B4'te hiçbir karar süre dolmasıyla düşmedi; motorun kişisel olaylarında süre alanı yok (`exp:null`). Teklifin süresi 540 gün (`dipLife`), 30 günde dolmaz.

## 6. Save8 gidiş-dönüş ölçümü (düzeltilmedi)

B7, "kayıttan hemen önce host'ta `serialize()`" ile "yeni sayfada yüklenen Save8'in hemen `serialize()`'ı"nı yol yol karşılaştırır (`save8-gidis-donus-fark.json`).

- **Eşit kalanlar.** Gün ve RNG eşit. İki ardışık `serialize()` kendi içinde kararlı (`selfStable`).
- **Farklı yollar** (100/9'da 71, 500/16'da 89):
  - Devlet başına geçici önbellekler: `_prof`, `_trAt`, `_supAt`, `_gateAt`, `_trCache`, `_trSig`.
  - Yüklemede yeniden hesaplanan gelirler: `inc.*`, `trade.cap`, `fleetUp`.
  - `world.council.pariahs` (`{}` eklenir).
  - Tek sistemde `se` / `nc`.
- **Bu farkın sınıfı.** P62 / PR #94–#95 genel Save8 devam eşdeğerliğinin sınıfıdır (yeniden hesaplanan türetilmiş alanlar). **Bu görev onu çözmedi ve çözdüğünü iddia etmez.** `sys[]._reach` bu iki örnekte farklı yollar arasında çıkmadı; bu, P62'nin kapandığı anlamına gelmez.
- **Uzun vadede açık.** Yüklemeden sonra AI kararlarının kesintisiz oyunla aynı kalıp kalmadığı bu görevde ölçülmedi; kapsam dışı.

## 7. KAPI E — regresyon

Chromium koşuları sırayla (`evidence/.../regresyon/`, özet `ozet.txt`):

| Senaryo | Sonuç | Not |
| --- | --- | --- |
| N (ağ kopmaları, aynı oda) | **9/0** | K0'da 7/2 (fikstür, §2) |
| R (`MP8_MONTHS=6`, kayıt → yeni oda) | **5/0** | K0'da 4/1 (fikstür) |
| J (kayıt → yeni oda, olay / ilk tersane) | 5/0 | K0'da da 5/0 |
| O (kopma, kayıp ayna / yanıt, arka plan, açık pencere) | 11/0 | |
| I (500/16, host + 2 misafir, 15 dk) | 4/0 | |
| BZ (PR #100 süresiz ilan, kayıt → yeni oda) | 6/0 | |
| BS | 6/0 | |
| BI | 7/0 | |
| TI | 2/0 | |
| CB | 3/0 | |
| PWA `browser-96h10.cjs` | 27/0 | |
| Eski sürüm reddi `browser-mp-pwa-resume.cjs` (p40 `d91fb079`) | 1. koşu **FAIL**, 2. koşu **PASS** | aşağıda |

**Eski sürüm reddi, ilk koşu (`regresyon/ESKI-ilk.log`, kanıt korunur):**

- Reddin kendisi geçti: davet ve elle giriş iki yolda da "Oyun sürümü eski" göründü, 33 s sonra soket yok, `hostOnline:false`, devlet atanmadı, host'ta atanmış eski koltuk 0. p40 emri tek ödemeyle PASS.
- Ardından eski sayfanın yeni sürüme `page.reload()` adımı 30 s zaman aşımına düştü.
- **Aralıklı FAIL**, kök belirlenmedi. Gerekçe:
  - Ürün kodu tabanla bayt bayt aynı (dal yalnız `tests/` ve `reports/` değiştirir).
  - Bu test değiştirilen yardımcıların hiçbirini kullanmaz.
  - İkinci koşu (`regresyon/ESKI.log`) 3/0 PASS.
- Zaman aşımı gevşetilmedi.

**Tam Node** (`node tests/run-all.js`, `evidence/.../node/runall-aday.txt`):

- **Aday:** SUITES 273 / GEÇEN 7022 / KALAN 54, 19 paket FAIL.
- **Taban** PR #100 (`evidence/borsa-ilan-suresi-suresiz0/node/runall-aday.txt`): 273 / 7022 / 54, 19 paket.
- **FAIL paket listesi ve paket başına sayılar birebir aynı** (`node/fail-fark.txt` boş). **Yeni FAIL 0.**
- Yalnız FAIL eden paketlerin logları `node/logs/` altında.
- Tam koşunun yeniden yazdığı audit / navy dosyaları geri alındı.

- `python3 tools/verify-release.py`: DOĞRULANDI, 19 dosya, build 96h10p58 (`verify-release.txt`).
- Kimlik aynı: 96h10p58 / MP.8.9b57, Save8 v8, paket 4, protokol 1.
- Save8 / RNG referans eşitliği: ürün kodu değişmediği için tetiklenen yeni davranış yok; ayrıca koşulmadı.
- **Perf / CPU:** bu görevde ölçülmedi. PR #97 riski açık.

## 8. KAPI D — güvenlik özeti

- **Host tek otorite.** Misafir kesikteyken `J.cmd` yerelde `host-yok` döner ve host o sürede hiç komut almaz (A1: 0).
- **Tekrarlanan işlem.** Aynı `cid` yeniden gönderilince `dup:true` döner, ikinci uygulama yoktur (A2, B5). Kapanmış teklife ikinci kabul `rules:closed`, kapanmış karara ikinci seçim `rules:engine` döner.
- **Koltuk.**
  - İkinci sekme ilk sekmenin koltuğunu almaz.
  - Kimliksiz üçüncü cihaz: oyun sürerken `room-full`, kayıttan devamda `no-save-id`.
  - Sahte jeton: `seat-elsewhere`.
  - Kayıttan devamda eski oda kodu `invalid-code` alır.
- **Gizlilik.** Her `syncCheck`, misafir dünyası ile host gerçeğini ve sızıntı listesini karşılaştırır; tüm koşularda `leak:[]`. Kişisel olaylar yalnız sahibinde görünür (A7, B4).

## 9. Bilinenler, sınırlar, NOT RUN

- **Gerçek cihaz ve ağ — NOT RUN:** fiziksel Android, gerçek PWA askıya alma (yalnız CDP `frozen` emülasyonu), LAN, farklı operatör / internet, Render.
- **Filo rotası** misafirin MP komut yolundan gönderildi, haritada parmakla rota çizilmedi. Tersane emri gerçek dokunuştur.
- **Olay fikstürü sentetiktir** (`UI.event` / `UI.anomaly`). Ödül ve karar yolu motorun kendisidir.
- **A6** saha belirtisini (harita durur, filo gitmez, kart gelmez) üretemedi → **YENİDEN ÜRETİLEMEDİ / SAHA BEKLİYOR**.
- **Kapsam dışı açıklar:**
  - P62 genel Save8 eşdeğerliği (§6).
  - PR #97 geç oyun / borsalı CPU.
  - Misafir yerel "Uygun rota yok" önizlemesi.
- **A5 metni.** Sahte jetonlu cihaza gösterilen `seat-elsewhere` metni yanlış yönlendirir, güvenlik sorunu değildir (§4).

## 10. KAPI F — iki Android için kısa elle kabul listesi (A ve B ayrı)

**A — aynı oda** (H bir telefonda ya da bilgisayarda host; B ve C iki Android'de, farklı ağlarda; ör. biri Wi-Fi, biri mobil veri):

1. B'nin oda kodunu ve devlet adını not et.
2. B uçak kipine geçsin, 5 saniye beklesin, kapatsın. Aynı devlete döndüğünü ve haritanın ilerlediğini gör.
3. B tersaneden bir gemi siparişi versin. Kuyrukta bir kez göründüğünü ve kaynağın bir kez düştüğünü gör.
4. B uygulamayı arka plana alsın, 1 dakika sonra açsın. Saat ve filolar akmaya devam etmeli.
5. B uygulamayı tamamen kapatıp aynı kodla açsın. Aynı devlet gelmeli.
6. Host 10 saniye ağdan çıksın. B ve C'de "Host bağlı değil" görünmeli, oyun durmalı. Host dönünce ilk filo emri bir kez gitmeli.

**B — kayıt → yeni oda:**

1. Host "Oyunu kaydet" yapsın; tüm uygulamalar kapansın.
2. Host KAYITLI OYUNA DEVAM ET ile yeni oda açsın. Kod farklı olmalı.
3. B yeni kodu elle girsin, C davet bağlantısıyla katılsın. İkisi de eski devletini almalı. Eski kod "geçersiz" demeli.
4. B kayıttan önce bekleyen kartını (olay ya da teklif) görsün ve karar versin. Bir kez uygulanmalı.
5. B ilk gemi siparişini versin. Bir kez uygulanmalı.
6. Yeni odada B 5 saniye ağdan çıkıp dönsün. Aynı koltuk gelmeli.

## 11. SHA'lar

- **Taban** PR #100: `89eda71d14d740e1c7f90be15e524086e75f704e`.
- **Görev dalı:** `e747d0322da822e49ace6fc3338cb02862faa452`.
- **Çalışma dalı commit'leri** (yalnız `tests/` ve `reports/`):

  | Commit | İçerik |
  | --- | --- |
  | `d2e9c9f` | DA / DB bayrakları, ortak ölçüm, K0 ilk koşu, N3 / N8 / R1 fikstürü |
  | `bfede57` | A6 hat durumu (test hatası) |
  | `26a6ed4` | DA 100/9 ilk kanıt |
  | `980e6bd` | DB ilk koşu (8/1, test varsayımı) |
  | `28d922a` | B7 π bakışı + ikinci DB kanıtı (8/1) |
  | `14bdb6e` | DB 100/9 9/0 |
  | `4f8b23d` | DA 500/16 9/0 |
  | `bb2128d` | DB 500/16 9/0 |
  | `f77ceb3` | rapor taslağı, rev izi, A7 haber yolu |
  | `9206e8a` | regresyon kanıtı |
  | `8826802` | eski sürüm ikinci koşu, DA 100/9 yeniden, verify-release |
  | rapor commit'i | tam Node; bu dosya |

- **Son rapor commit SHA'sı** PR açıklamasında ve kapanış yanıtında verilir; bir dosya kendi commit SHA'sını içeremez.
- **Save8 SHA-256** (B1 / B2):
  - 100/9: kayıt `8413e8aa111ac7be1e6d9cac208ff9a430bb189b46fadc9cea29f1f85017308c` (107 023 B), yükleme sonrası `7c7c4d2fc225ae0ac4e6c0ed2289c2c7daf790f1d85f118e2b2869fe6aee070f` (106 173 B).
  - 500/16: kayıt `e25fcb5e9fdfc461a39978d22622ce81fec33cd0405c75b26522061d8cd30262` (324 772 B), yükleme sonrası `6f57dcf80ca99890c12ceef600760e7dd76a611e4fc21b7239a305a86ba9a2e7` (323 425 B).
