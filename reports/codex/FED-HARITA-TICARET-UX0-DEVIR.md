# STARS · FED-HARITA-TICARET-UX.0 — Paket 2 devir

Ürün tabanı PR #113 `f5bf720055cb3765f0759dbd28a6e0360f0cfa2f` (`codex/stars-event-hud-konum0`). Görev belgesi `7c9e45036c04d8ce9cc3529faa4b213cd953ea57` (`claude/stars-fed-harita-ticaret-ux0-gorev`, `FED-HARITA-TICARET-UX0.md`). Ürün dalı `claude/stars-fed-harita-ticaret-ux0`; taslak PR hedefi `codex/stars-event-hud-konum0`. Kapsam yalnız 48 maddelik planın 32, 33, 34, 35, 36, 39 numaralı maddeleri.

## Kapı durumu

| Kapı | Commit | Durum |
|---|---|---|
| A · 32 + 33 | `b25c48f7` | Hedefli Node + Chromium geçti, K0 negatif yeniden üretildi |
| A · 35 | `27a1f5a4` | Node 7/0 (K0 2/5), SP Chromium 18/0 (K0 6/12), misafir MP8 FH 5/0 (K0 2/3), Node regresyonu K0 ile aynı |
| B · 34 | `6041fe13` | SP Chromium aday 18/0 (K0 3/12 + NOT RUN 1, %125 vakasından önce), kare süresi ulu / s500 aday ↔ K0, misafir MP8 FH 9/0 (B34 4/4), Node regresyonu 119 paket K0 ile aynı |
| C · 36 | `ede1b63b` (ilk, komutlu) → `e7c55734` (görünüm alanı) | Node `fed_harita_ticaret_ux0_mp_test` 4/0 (K0 0/4), misafir MP8 FH 13/0 (C36 4/4), Node regresyonu 73 paket K0 ile aynı; K0 misafir koşusu C39 ile birlikte yapılacak |
| C · 39 | `bc8e2f72` | Node `fed_harita_ticaret_ux0_notice_test` 6/0 (K0 3/3), MP8 FH 16/0 (C39 3/3), Node regresyonu 190 paket K0 ile aynı (mp11 / mp1_relay manifest SHA sonrası 9/0, 14/0) |

## A · 32 + 33 uygulaması

- `diplomacy.js`: `FED_MOTIONS.newWar.n` = **Ortak Saldırı**, `joinWar.n` = **Mevcut Savaşa Katılım**; gerçek bireysel izin (`kind:'war'`, `fedAgendaLabel`) = **Bireysel Savaş İzni**. Yeni salt metin işlevi `fedDecisionLabel(d)` onaylı kararın adını ve düğmesini verir (Ortak savaşı başlat / Mevcut savaşa katıl / Federasyona karşı savaşı başlat / Dış desteği uygula). Karar kimliği, `executeFedDecision` / `fedWarExecute` / `executeFedExternalWar` yolu, yetki ve RNG değişmedi.
- `ui.js` ASKERÎ sekmesi: onaylı kararlar ayrı kutuda (öneren, evet veren katılımcılar, kalan gün, uygulayıcı kuralı); öneriler `Ortak saldırı öner` / `Mevcut savaşa katılım öner · <üye> cephesi`; bireysel izin `BİREYSEL İZİN ÖNER`. Her hedef `.fedWarTarget` (ad ayrı satır) + `.fedWarActs` (sarılan, 8 px aralıklı, ≥44 px, 11 px yazı). Bekleyen işler satırı esnek. Uzun basma metinleri yeni adlarla.
- `inbox.js` karar kaydı başlığı `fedDecisionLabel`; ham `newWar` türü artık kullanıcıya yazılmıyor. `archive-ui.js` karar bağlamı aynı ad.
- `index.html` CSS bloğu `/* FED-HARITA-TICARET-UX.0 … */ … /* END FED-HARITA-TICARET-UX.0 FED */`; koruma `tests/helpers/fed-harita-ticaret-ux0-reviewed.json` (`node tools/fht-reviewed-gen.cjs <K0 index.html> index.html <json>`), `ui-preservation.js` zincirinin başında.
- `RELEASE-MANIFEST.json` yalnız SHA (`python3 tools/fht-manifest-sha.py`); build `96h10p58m2` aynı, ZIP yok.
- `tests/mp_sync_fed0_agenda_test.js` yalnız iki etiket beklentisi eski/yeni adı kabul eder (eski kökler aynen geçer).

## A · 35 uygulaması

- Envanter (gerçek render, `evidence/.../A35/envanter.txt`): genel / üyeler / oylamalar / yasalar / askerî / yönetim sekmeleri, ortak filo (sistem paneli federal sipariş), dış federasyon daveti (savaş ilanı akışı `coalFedInvite` ve Savaş Merkezi `warCenterAskFed`), ilişki panelindeki savaş kilidi (`war`, `fedWarRequest`). Federasyon yüzeyindeki her etkileşimli düğmenin özel yardımı var; genel "Bu düğme seçilen federasyon işlemini…" metni kalmadı.
- `ui.js UI.fedHelpSpecific(action,value,f)` değere bağlı açıklama (salt okur, yazmaz, RNG yok): sekme içerikleri; anayasa önerisi alan / değer (temsil = `FED_BALLOTS[v].d`) + `FED_MOTIONS.charter.c` + %75; tür reformu `FED_TYPES[t].d` + 12 ay / 120 ay; onaylı karar `fedDecisionLabel` + uygulayıcı + kalan gün (hedef adı yazılmaz); ortak filo `fedShipCost`, `FED_FLEET.perMember`, `reserveMonths`; acil hibe `GRANT_ALA` / `GRANT_ENE`; dış federasyon daveti (bedelsiz, davet eden oy kullanamaz, başkan uygular, 180 gün); ortak askerî koordinasyon talepleri; Savaş Onayı kilidi (`fedWarAllowed`).
- Ortak filo (`fedOrderHtml`), dış davet (`WarCoal.fedRows`), ilişki panelindeki savaş kilidi düğmeleri ve federasyon panelinde yenilenen ortak koordinasyon bloğu (`refreshJointPanels`) artık `fedHelpMarkup`'tan geçer: pasif düğme `disabled` yerine `aria-disabled` + `data-help-reason` (gövde tıklama kapısı aria-disabled'ı zaten reddeder), uzun basma / klavye odağı gerçek engeli gösterir.
- Eski `tests/browser-fed-fleet0-sp.cjs` ve `tests/helpers/fed-fleet0-mp.cjs` pasif federal sipariş denetimi `disabled || aria-disabled` olarak güncellendi (aynı güç; 4/0).
- Ulaşım (`aiFedHelp`) SP A35 ve FH fikstürlerinde Node A32 ile aynı sabit erişime bağlandı (erken oyunda 180 gün içinde rota yok); uygulama ve savaş ilanı gerçek.
- Kapsam dışı bırakıldı: ilişki panelindeki `fedDipInvite` / `fedDipRequest` (federasyon paneli değil; görünür neden metni zaten var, eski MP62 testi `disabled` bekliyor).

### A · 35 tekrar komutları

```bash
node tests/fed_harita_ticaret_ux0_test.js                                   # aday 7/0 (+ NOT RUN 1 kontrol kökü yoksa)
STARS_ROOT="$k0" node tests/fed_harita_ticaret_ux0_test.js                  # K0 2/5
FHT_STAGE=A35 STARS_OUTPUT=/tmp/fht-a35 node tests/browser-fed-harita-ticaret-ux0.cjs   # aday 18/0, K0 6/12
MP8_SCEN=FH STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium STARS_OUTPUT=/tmp/fht-mp node tests/browser-mp8.cjs   # host + B + C 5/0, K0 2/3
STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium node tests/browser-fed-fleet0-sp.cjs        # 4/0
```

## B · 34 uygulaması

- `map.js`: `MAP_ORE_NEAR=.38`, `MAP_ORE_MID=.12`. Yakın ölçek (z > .38) mevcut ad etiketi ekiyle aynen kalır (kod yolu dokunulmadı); orta ölçek (.12 < z ≤ .38) yeni `View.drawOreMid` + `flushOreMid`; uzak (z ≤ .12) simge yok. Koşul `G.cfg.strategic && View.strategicLabels!==false` (katman anahtarı ve oyun ayarı aynen kapatır).
- Bilgi yalnız `strategicMapDeposits(G.p,s)` (sahiplik ya da yüzey araştırması = `strategicDepositKnown`), sistem başına bellekli maske; sensör dışında da kalır. Misafirde ayna zaten yalnız bilinen yatağı taşır; host / öteki misafirin yatağı aynaya da haritaya da girmez (FH-B34).
- Boyut: yazı `700 11px ui-monospace`, kutu yüksekliği 14 CSS px, tek simge ≈ 12,6 px, 4 tür kümesi ≈ 37,5 px (2 simge + "+2"; 3 türe kadar tümü). Renk / glif `STRATEGIC[k]` (7 tür). Canvas CSS pikseli: DPR 2'de fiziksel 2× (keskin), arayüz ölçeği haritayı değiştirmez (%125'te kutular aynı).
- Yer: yıldız bloğunun (`p.x-sr-8`) solunda önce üst, sonra orta (sağ taraf tersane / yapı rozetlerinin). İki sabit yer de etiket bloklarıyla çakışıyorsa simge çizilmez (sayaç `View._oreMid.skipped`); `placeMapLabel`'in ±54 px kaydırması simgeyi yıldızından koparacağı için kullanılmadı. Çakışma denetimi kare içi 64 px ızgara (artımlı dizin), çizim tek font / tek `save` ile kuyruktan.
- Ölçek eşikleri ve ekran mesafesi: komşu sistem ortanca uzaklığı ≈ 330 dünya birimi → z .12 ≈ 40 px, .25 ≈ 83 px, .38 ≈ 125 px.
- Koruma: `tests/helpers/fed-harita-ticaret-ux0-map-reviewed.json` (5 tam metin hunk, `node tools/fht-reviewed-gen.cjs <K0 map.js> map.js <json>`), `map-preservation.js isMapInfrastructurePreserved` başında; yalnız aday SHA eşleşince geri alınır, sonuç K0 SHA'sı olmak zorunda.
- Bilinen sınır: her sistemde yatak olan yapay yoğun fikstürde orta ölçekte simgelerin çoğu etiket çakışmasıyla atlanır (ulu 39 çizildi / 51 atlandı, s500 56 / 78). Gerçek oyunda stratejik sistem oranı ulu 14/100, s500 75/500.

### B · 34 tekrar komutları

```bash
FHT_STAGE=B34 STARS_CONTROL_ROOT="$k0" STARS_OUTPUT=/tmp/fht-b34 node tests/browser-fed-harita-ticaret-ux0.cjs   # aday 18/0 (kare süresi dahil)
FHT_STAGE=B34 STARS_ROOT="$k0" STARS_OUTPUT=/tmp/fht-b34-k0 node tests/browser-fed-harita-ticaret-ux0.cjs        # K0 3/12 + NOT RUN 1
MP8_SCEN=FH STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium STARS_OUTPUT=/tmp/fht-mp node tests/browser-mp8.cjs       # 9/0 (A35 + B34)
```

## C · 36 uygulaması

- İlk sürüm (`ede1b63b`) yeni salt okunur `boardRoute` ağ komutu ekliyordu; görev belgesinin "yeni ağ komutu yok, mevcut ağ mesajı / ayna beyaz listesi, yalnız ihtiyaç duyulan yetkili alan" kuralına aykırı olduğu için bir sonraki commit'te kaldırıldı ve aşağıdaki biçime getirildi.
- `research/mp0/mp-core.js`: komut yok. Mevcut `mkt` görünümü (`mktView`, host'un `snapshot` / `delta` iletileri) ilan satırına yetkili `route` alanını ekler: `boardRoutes(e, Commerce.boardView(e))` — izleyicinin görebildiği açık yabancı ilanda kendi canlı teklifinin (pending / countered / agreed) karşılığı, yoksa ilan fiyatı ya da `boardProbePay`; kendi açık ilanında yalnız canlı tekliflerin `bids[].route`'u. Değer host'un kanonik `Commerce.boardRouteInfo`'su; yalnız `{rev,day,r,v,eta,hops}` ya da `{rev,day,r,v,why}` gider (plan / kapasite / bacaklar gitmez). Gerekçede izleyicinin temas kurmadığı devletin adı geçerse genel metin. Önbellek `BOARD_ROUTE` (anahtar izleyici + ilan + rev + teklifçi + karşılık, 5 oyun günü, ≤ 2048); yayın başına en çok 8 yeni hesap (bütçe dolunca eski değer kalır) → her kare / her yayın rota sorgusu yok.
- `ui.js UI.boardRouteHtml(info,m)`: SP / host metni K0 baytlarıyla aynı; misafir durumları `data-state` = `offline` / `pending` ("Rota bilinmiyor · …"), `host` ("tahmini ≈N gün · … · host hesabı[, n gün önce]"), `refresh` ("… · yeniden hesaplanıyor…"). Misafir yerel rota hesaplamaz.
- `research/mp6/client/guest-stars.js UI.boardRouteMp`: değer yalnız görünüm alanından; ilan `rev`'i ve karşılık (r, v) açık formdakiyle eşleşmezse eski değer "yeniden hesaplanıyor" ile gösterilir (açık formdaki eski cevap yeni seçime uygulanmaz). Görünüm değişince mevcut `marketRender` yerinde çizer (taslak, kaydırma, odak korunur). Save8 / ayna dünyası / protokol / komut tablosu değişmez.
- Not: Konsey kaydında `pariahs` yoksa motorun tembel başlatıcısı (diplomacy.js) ilk okumada `{}` yazar; gerçek kayıtta alan zaten var. Node fikstürü bu yüzden `pariahs:{}` ile kurulur; görünüm yayını sonrası host Save8 / RNG özeti aynı.

### C · 36 tekrar komutları

```bash
node tests/fed_harita_ticaret_ux0_mp_test.js                                # 4/0 (K0 ağacında 0/4)
MP8_SCEN=FH STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium STARS_OUTPUT=/tmp/fht-mp node tests/browser-mp8.cjs   # 13/0 (A35 + B34 + C36)
```

## C · 39 uygulaması (borsa uyarı tekrarı)

K0 ölçümü (`tests/fed_harita_ticaret_ux0_notice_test.js`, gerçek K0 ağacında 3/3):

- Mevcut kimlik: `Commerce.boardTell(ids,text,cls,id)` yalnız `war` sınıfında oturumluk `_boardNoticeSeen` (anahtar `kişi:ilan:metin`, 30 gün, ≤256); dünya (`G.sys`) değişince boşalır. Uyarı yerel insana `boardNote` → `UI.notify` kartı (`G.inbox`, anahtar `borsa:<ilan>:<metin 80>`, Save8 `NOTE_FIELDS`), uzak insana MP host sarmalayıcısıyla oturum notu (`notes`, kişi başına son 12, MP paketi `session.notes` {d,m,c}; misafirin GÜNLÜK listesi = aynadaki `log`). Haber kaydı (`recordNews`) yok; teslim / kayıp ayrı kargo haberi.
- Aynı oturum, UI yenilemesi, aynı oda kopma / tam eşitleme, misafir sayfa yenileme: tekrar YOK (K0'da da temiz; C39-2/4/5).
- Tekrar VAR: (1) SP kayıt → yükleme ve (2) MP kayıt → yeni oda / host sayfa yenilemesi: pencere boşalır, 10. gündeki aynı neden yeniden üretilir (uzak insanın GÜNLÜK'üne ikinci satır; yerel kart açılmışsa ikinci kart). (3) 30. günde gerçek yeni olay, eski kart duruyorsa `UI.notify` anahtar eşitliğiyle sessizce düşüyordu (kart tazelenmiyordu).

Düzeltme (dar; yeni Save8 alanı / ileti / komut yok):

- `commerce.js`: `boardNoticeText` (anahtar metni oturum notuyla aynı biçim: etiketsiz, ≤160), `boardNoticeSeed(extra)` yeni dünyada pencereyi mevcut kalıcı kayıtlardan kurar: yerel insanın `war` borsa kartı (`born` + `data` + `sub`), son 30 gün, gün sırasıyla, ≤256. `boardNote`: aynı anahtarlı eski borsa kartı varsa (simge durumundaki kart hariç) gerçek yeni olay onu tazeler.
- `research/mp0/mp-core.js`: `Commerce.boardNoticeSeed` sarmalayıcısı uzak insanların oturum notlarından (`war`, `💱 İlan #n` önekli) satır ekler; yalnız bu dünyada uzak insan olan devlet (`RH`). `__mpCur` artık `notes`'u da taşır.
- Korunan: kişi + ilan + neden anahtarı ve 30 gün (0 / 29 kısılır, 30 görünür, 31 kısılır); başka kişi / ilan / neden, `sci` / `win` (teklif, karşı teklif, kabul, eşleşme) hiç kısılmaz; eylem sonucu (`ok` / `rev` / `why`) panelde anında. Gizlenen kart teklifi reddetmez; defter geçmişi aynı.
- Sınır (blocker kaydı): kartı AÇILMIŞ (G.inbox'tan çıkmış) yerel uyarının kayıtta izi yok; tek oyunculuda yükleme sonrası 30 gün içindeki aynı neden bir kez daha görünebilir. Kapatmak yeni kalıcı alan ister; görev kuralı gereği yapılmadı. Uzak insanda iz oturum notlarının son 12 satırıyla sınırlı.

### C · 39 tekrar komutları

```bash
node tests/fed_harita_ticaret_ux0_notice_test.js        # 6/0 (K0 ağacında 3/3)
node tests/galaktik_borsa_v2_test.js                    # E: 30 günlük azaltım (madde 34) aynen
MP8_SCEN=FH STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium STARS_OUTPUT=/tmp/fht-mp node tests/browser-mp8.cjs   # A35 + B34 + C36 + C39
```

## Tekrar komutları

```bash
k0=<git worktree f5bf7200 dizini>
STARS_CONTROL_ROOT="$k0" node tests/fed_harita_ticaret_ux0_test.js        # aday 5/0
STARS_ROOT="$k0" node tests/fed_harita_ticaret_ux0_test.js                # K0 negatif 1/2 + NOT RUN 1
FHT_STAGE=A STARS_OUTPUT=/tmp/fht-a node tests/browser-fed-harita-ticaret-ux0.cjs                 # aday 48/0
FHT_STAGE=A STARS_ROOT="$k0" STARS_OUTPUT=/tmp/fht-a-k0 node tests/browser-fed-harita-ticaret-ux0.cjs  # K0 12/36
BV_FED_MATRIX=1 STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium STARS_OUTPUT=/tmp/fht-borsa node tests/browser-galaktik-borsa-v2.cjs
python3 tools/verify-release.py
```

Node regresyon listesi (113 paket + yeni paket) `evidence/fed-harita-ticaret-ux0/A/node/` içinde; K0 ile fark yalnız yeni paket.

## Son entegrasyon

- MP8 FH host + 2 misafir: 100 / 9 16/0 (`evidence/.../C39/mp/fh.log`), 500 / 16 16/0 (`SON/fh500/fh.log`, `MP8_FH500=1`); K0 5/11 (`C39/mp-k0/fh.log`; K0 ağacına test dosyaları geçici kopyalandı, sonra silindi).
- Paket 1 HUD: `HUD_STAGE=A|B|C node tests/browser-event-hud-konum0.cjs` 2/0, 2/0, 4/0 (`SON/event-hud/`).
- MP host yayın maliyeti: `node reports/codex/evidence/fed-harita-ticaret-ux0/SON/perf/publish-abba.cjs <K0> <aday> ulu|s500 8 30` (en kötü durum, her yayında +1 gün): 100/9 p95 ×1,07 (A/A 1,01), 500/16 p95 ×1,15 / ×1,15 (A/A 0,89 / 0,98) → KISMEN.

## Sonraki adım

Paket 2 tamamlandı; sonraki paket bu görevin kapsamı dışında. Açık: 39 açılmış yerel kart sınırı (yeni kalıcı alan kararı), 36 MP yayın maliyetinin gerçek oyun hızında ölçümü / gerekirse yayın başına bütçenin düşürülmesi. Fiziksel Android / WAN / LAN / Render NOT RUN.
