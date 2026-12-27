# STARS · KÜLTÜR-V3-BOYUTSAL.1 devir

Dal `codex/stars-kultur-v3-boyutsal1`. Taban PR #140, `52a981c2da99e84741a1aa8cbb4c2904d20ee94f`. Görev [belgesi](KULTUR-V3-BOYUTSAL1-GOREV.md). Sonuç: [rapor](KULTUR-V3-BOYUTSAL1-SONUC.md).

## Kod yolu

Boyutsal sevkiyat yeni bir motor değildir. Olağan tek seferlik kargo sözleşmesinin bacağı iki ek alan taşır: `dim:true` ve `fuel` (Enerji bedeli). Konvoyda `dim` seyir süresidir (gün) ve inişte 0 olur.

| Yer | İş |
| --- | --- |
| `economy.js cultureHdPlan` | Mesafe, süre, bedel |
| `economy.js cultureHdIssue` | Tek kapı: kilit, araştırma, bina, liman, menzil, uç güvenliği |
| `economy.js cultureHdView` | Ekran ve misafir önizlemesi, salt okunur |
| `economy.js cultureHdLegValid / cultureHdConvoyValid` | Kayıt denetimi. Bedel ve süre haritadan yeniden hesaplanır |
| `commerce.js legGate, freightPlan, dispatch0, tick0, restore` | Sözleşme, yükleme, seyir, iniş, kayıt |
| `commerce-ui.js UI.hdBest / hdHtml / hdSet` | Kutu (`.hdBox`, durum `data-state`), harita izi, konvoy metni |
| `mp-core.js hdQuote` | Misafir önizlemesi. `dipGate` karşı tarafın yükü için `dim` isteğini reddeder |
| `guest-stars.js UI.guestHdQuote` | Kutunun host cevabı |

Dikkat edilecekler:

- Yeni kargo yolu eklerken bedeli `freightPlan` içinde hesapla. İstemciden gelen `fuel` ya da süre kabul edilmez.
- D hiperyol grafiğinden hesaplanır. Oyun sırasında hiperyol ekleyen ya da silen bir özellik gelirse yoldaki boyutsal yükün kayıt denetimi bozulur. O durumda D sözleşmeye yazılmalı.
- Misafirin ilk dünya kurulumunda `MP6Stars.S.on` henüz kapalıdır, `S.building` açıktır. Aynaya özel kayıt denetimi ikisine de bakmalı (`cultureHdMirror`).
- İniş sonrası konvoy olağan konvoydur; varış limanı yok olursa normal hatla devam eder.

## P1'den P2'ye: Portal Gemisi

Karar belgesi [değişmedi](KULTUR-V3-PORTAL-TASARIM-KARARI.md). Bu bölüm yalnız teknik devirdir.

**Hazır, yeniden kullanılabilir parçalar**

- D birimi (`cultureWarpUnit`), uç güvenliği (`cultureHdEnd`) ve Navigasyon Merkezi denetimi.
- Misafir önizleme kalıbı: salt okunur host sorgusu, bekliyor / uygun / engelli durumlu kutu.
- Kayıtta "alan yalnız kullanılınca doğar, değer haritadan doğrulanır" kalıbı.
- Haritada hiperyol grafiğine dokunmadan çizilen iz.
- Tarayıcı senaryosu KV11: misafir dokunuşu, kopma, yolda kayıt, yeni oda.

**Portala taşınmayacaklar**

- `dim` bacağı tek yöne ve tek yüke aittir. Portal iki yönlü ve kalıcıdır; ayrı kayıt ister.
- Boyutsal kargonun Enerji formülü portal geçişine uygulanmaz.

**P2 için güvenli sıra**

1. Galakside tek portal kaydı ve yükleme doğrulaması. Portalsız dünya bayt eşit kalmalı.
2. Portal Gemisi: üretim, hazırlık, iptal, tek tüketim.
3. Açılış anında çift denetimi (A↔B ve B↔A aynı çifttir).
4. Elle geçiş. Askerî erişim bugünkü `canEnter` kuralı.
5. Host komutları, misafir aynası, harita simgesi ve panel.

Rota araması, yapay zekâ ve konvoyun portaldan geçişi P3'te kalır.

**Açık bedel soruları (kullanıcı kararı)**

- Portal Gemisi'nin bedeli ve özel materyal kapalı dünyadaki karşılığı.
- Kesin hazırlık süresi (karar belgesi 30–45 gün diyor).
- Kıyas noktası: 80 birimlik yükü 2 D uzağa bir kez göndermek 50 Enerji ve 28 gün. Portal kalıcı olduğundan bedeli buna göre belirgin yüksek olmalı; oran ölçülmedi.

## Tekrar komutları

`K134` ve `K140` kontrol kökleridir: PR #134 ve PR #140 başlarının sabit kopyası (`git archive`). `K100`, `K500` arşiv kayıtları (`evidence/perf-sinir0/{100-9-11,500-16-11}-m120.save.gz`, açılmış). `KET` 500 sistemlik etkin kültür kaydı (`research/kultur-v3-agaclar3/etkin-kayit.cjs`).

```bash
node tests/kultur_v3_boyutsal1_test.js
```

```bash
node tests/kultur_v3_boyutsal1_mp_test.js
```

```bash
STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium node tests/browser-kultur-v3-boyutsal1-sp.cjs
```

```bash
MP8_SCEN=KV MP8_KV_HD=1 MP8_ONLY='KV0|KV1 |KV11' STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium node tests/browser-mp8.cjs
```

```bash
node research/kultur-v3-boyutsal1/hat-kiyas.cjs 400
```

```bash
node research/kultur-v3-boyutsal1/dogal-firsat.cjs "$KET"
```

```bash
node research/kultur-v3-boyutsal1/konvoy-yuk.cjs "$KET" 64 9
```

```bash
node research/kultur-v3-kalite0/kapali-kabul.cjs "$K134" "$K140" . "$K500" 2
```

## Açık işler

- P2 Portal Gemisi: ayrı görev belgesi.
- **Denge kararı:** 12 gün / D gerçek galaksilerde yakın normal hattan da hızlı (sonuç §2). Ya kabul edilir ya da kargo süresi en az 24 gün / D olur.
- Boyutsal bedelin uzun oyun dengesi. BB3 menzilinin sivil yüke verilip verilmeyeceği.
- Düzenli, yurt içi ve çok bacaklı boyutsal hat.
- Askıda: ET3 maddi sigorta, ticaret yapay zekâsı dengesi, DH3, SH3, kalan nihai güçler, sentezler, çok oyunculu sohbet.
