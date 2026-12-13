# STARS · FED-HARITA-TICARET-UX.0 — Paket 2 sonuç raporu

Görev belgesi `7c9e45036c04d8ce9cc3529faa4b213cd953ea57` (`claude/stars-fed-harita-ticaret-ux0-gorev`, `FED-HARITA-TICARET-UX0.md`). Ürün tabanı ve kontrol K0: PR #113 `f5bf720055cb3765f0759dbd28a6e0360f0cfa2f` (`codex/stars-event-hud-konum0`). Ürün dalı `claude/stars-fed-harita-ticaret-ux0`; taslak PR hedefi `codex/stars-event-hud-konum0` (main değil). Kapsam yalnız 32, 33, 34, 35, 36, 39. Build `96h10p58m2`, Save8 v8, MP paketi 4, protokol 1 değişmedi; ZIP / yayın / Render yok. Devir: `FED-HARITA-TICARET-UX0-DEVIR.md`; kanıt: `evidence/fed-harita-ticaret-ux0/`.

## İzleme tablosu

| Madde | Sonuç | Kanıt (K0 → aday) |
|---|---|---|
| 32 | PASS | Federasyon savaş önerileri **Ortak Saldırı** / **Mevcut Savaşa Katılım**, bireysel izin **Bireysel Savaş İzni**, onaylı karar düğmesi `fedDecisionLabel` (Ortak savaşı başlat / Mevcut savaşa katıl …); gelen kutusu ve arşiv aynı ad. Node A (K0 1/2 + NOT RUN → 5/0), SP Chromium `FHT_STAGE=A` (K0 12/36 → 48/0; 800×360, 844×390, 915×412 dokunma, 1280×720). Karar kimliği / uygulama yolu / RNG aynı. |
| 33 | PASS | ASKERÎ sekmede ad ayrı satır, düğmeler sarılır, ≥ 44 px, 8 px aralık, ≥ 11 px yazı, son öneri kaydırmayla görünür; aynı 48/0 koşusu (K0'da çakışma / kırpılma FAIL). |
| 34 | PASS | Orta ölçekte (.12 < z ≤ .38) yalnız oyuncunun bildiği stratejik yataklar için kompakt simge; yakın ölçek aynı, uzakta yok. SP Chromium K0 3/12 + NOT RUN 1 → 18/0 (UI ölçeği %125 dahil); MP FH B34 K0 3/6 → 4/4 (host / B / C yalnız kendi yatağını görür, ayna yatak taşımaz); kare süresi ABBA ulu ve s500 K0 ile aynı bantta (tablo aşağıda). |
| 35 | PASS | Federasyon yüzeyindeki her etkileşimli düğmeye değere bağlı uzun basma açıklaması (yalnız okur); pasif düğmede gerçek engel. Node K0 2/5 → 7/0, SP Chromium K0 6/12 → 18/0, MP FH A35 K0 2/3 → 5/0 (B ve C gerçek CDP dokunuşu; host dünyası değişmez; normal dokunuş tek savaş ilanı). |
| 36 | PASS (işlev) · KISMEN (500/16 yayın maliyeti) | Misafirin borsa satırında rota / ETA host'un kanonik `Commerce.boardRouteInfo`'sundan, mevcut `mkt` görünümünde yetkili `route` alanıyla (yeni ağ komutu yok). Node K0 0/4 → 4/0; MP FH C36 4/4 (kanonik ETA, uyuşmayan rev / karşılıkta "yeniden hesaplanıyor", gerçek teklif sonrası yeni karşılık, yeniden çizimde taslak + kaydırma korunur). |
| 39 | PASS (sınırla) | Borsa uyarı tekrarı: kayıt → yükleme ve kayıt → yeni odada 30 günlük pencere mevcut kalıcı kayıtlardan (yerel kart, MP oturum notları) yeniden kuruluyor; 30. gündeki gerçek yeni olay eski kartı tazeliyor. Node K0 3/3 → 6/0. MP8 FH C39 K0 1/3 → 3/3 (100/9 ve 500/16). Sınır: açılmış yerel kartın kayıtta izi yok (aşağıda). |

## 32 + 33 · Federasyon savaş önerileri ve ASKERÎ sekme

Ad değişikliği yalnız metin: `FED_MOTIONS.newWar.n`, `joinWar.n`, bireysel izin etiketi ve yeni salt metin işlevi `fedDecisionLabel(d)`. Kimlikler (`newWar`, `joinWar`, `kind:'war'`), `executeFedDecision` / `fedWarExecute` / `executeFedExternalWar`, yetki ve RNG değişmedi. Eski `mp_sync_fed0_agenda_test.js` iki etiketi eski veya yeni adla kabul eder (eski kökler aynen geçer). Yerleşim `index.html` içindeki ayrı CSS bloğunda; koruma `fed-harita-ticaret-ux0-reviewed.json`, `ui-preservation.js` zincirinin başında.

## 34 · Orta ölçek materyal simgeleri

`map.js` yeni `drawOreMid` / `flushOreMid`: bilgi kaynağı `strategicMapDeposits(G.p,s)` (sahiplik ya da yüzey araştırması); misafirde ayna zaten yalnız bilinen yatağı taşır. Yıldız bloğunun solunda iki sabit yer, 64 px ızgarayla çakışma denetimi; yer yoksa simge çizilmez (sayaç). Canvas CSS pikseliyle çizer, UI ölçeği haritayı değiştirmez.

| Fikstür (1280×720, 240 kare) | z | aday p50 / p95 ms | K0 p50 / p95 ms | çizildi / atlandı |
|---|---|---|---|---|
| ulu 100 / 9 AI, her sistemde yatak | .25 | 1,5 / 3,7 | 1,3 / 4,0 | 39 / 51 |
| ulu | .5 | 0,4 / 0,9 | 0,7 / 1,3 | — |
| s500 500 / 16 AI | .25 | 2,2 / 6,1 | 1,7 / 5,9 | 56 / 78 |
| s500 | .5 | 0,9 / 1,8 | 1,4 / 2,3 | — |

Kabul ölçütü p95 ≤ max(K0 × 1,15, K0 + 1,5 ms): geçti. Yapay yoğun fikstürde simgelerin yarıdan fazlası etiket çakışmasıyla atlanır (gerçek oyunda stratejik sistem oranı ulu 14/100, s500 75/500).

## 35 · Federasyon uzun basma

`UI.fedHelpSpecific(action,value,f)` gerçek değerleri okur (`FED_BALLOTS`, `FED_MOTIONS`, `FED_TYPES`, `fedShipCost`, `FED_FLEET`, `GRANT_*`, `fedWarAllowed`); dünyaya yazmaz, RNG çekmez. Ortak filo, dış federasyon daveti, ilişki panelindeki savaş kilidi ve ortak koordinasyon bloğu artık `fedHelpMarkup`'tan geçer: pasif düğme `aria-disabled` + `data-help-reason`. Envanter `evidence/.../A35/envanter.txt`. Kapsam dışı: ilişki panelindeki `fedDipInvite` / `fedDipRequest` (federasyon paneli değil).

## 36 · MP rota / ETA

İlk sürüm (`ede1b63b`) yeni salt okunur `boardRoute` komutu ekliyordu; görev belgesinin "yeni ağ komutu yok" kuralına aykırı olduğu için `e7c55734` ile kaldırıldı. Host `mktView` içinde izleyicinin görebildiği açık yabancı ilanda kendi canlı teklifinin karşılığıyla (yoksa ilan fiyatı / yoklama karşılığı), kendi ilanında canlı tekliflerin karşılığıyla `route` ekler: `{rev,day,r,v,eta,hops}` ya da genel gerekçe (temassız devletin adı geçmez). Önbellek 5 oyun günü, yayın başına en çok 8 yeni hesap; her kare sorgu yok. Misafir yalnız bu alanı okur; ilan rev'i / karşılık açık formdakiyle uyuşmazsa eski değer "yeniden hesaplanıyor" olarak kalır (eski cevap yeni seçime uygulanmaz); ETA her zaman "tahmini · host hesabı". SP / host metni K0 baytlarıyla aynı. Görünüm yayını host Save8 / RNG'sini değiştirmez (Node C36-1).

## 39 · Ticaret uyarı tekrarı

K0 ölçümü (gerçek K0 ağacında `fed_harita_ticaret_ux0_notice_test.js` 3/3):

| Koşul | K0 | Aday |
|---|---|---|
| Aynı oturum 0 / 29 / 30 / 31. gün (kişi + ilan + neden) | 0 ve 30. günde uyarı; ama 30. günde eski kart duruyorsa yeni olay `UI.notify` anahtar eşitliğiyle düşüyordu | 0 ve 30; kart 30. günde tazelenir |
| UI yenilemesi, aynı oda kopma / tam eşitleme, misafir sayfa yenilemesi | tekrar yok | tekrar yok |
| SP kayıt → yükleme, 10. gün aynı neden | yeniden üretiliyor | kısılır; 30. gün görünür |
| MP kayıt → yeni oda (host sayfa yenilemesi dahil), 10. gün | uzak insanın GÜNLÜK'üne ikinci satır | kısılır; 30. gün görünür |
| Yeni dünya, aynı ilan kimliği + metin | görünür | görünür |
| Başka kişi / ilan / neden, `sci` / `win` bildirimleri, eylem sonucu | görünür | görünür |

Kök: pencere oturumluk (`Commerce._boardNoticeSeen`), `G.sys` değişince boşalıyordu. Düzeltme yeni Save8 alanı / ileti / komut olmadan mevcut kalıcı kayıtları kullanır: yerel insanın `war` borsa kartı (`G.inbox`: `born`, `data`, `sub`) ve MP host'un oturum notları (MP paketi `session.notes`: gün + metin; misafirin GÜNLÜK listesi). Anahtar metni oturum notuyla aynı biçime (etiketsiz, ≤ 160) getirildi. #113 olay grubu / sol çizgi gizlemesi / karar arşivi ve #111 otomasyon uyarılarına dokunulmadı; gizlenen kart teklifi reddetmez, borsa defteri geçmişi aynı.

**Blocker kaydı (kapsam durduruldu):** kartı açılmış (G.inbox'tan çıkmış) yerel uyarının kayıtta izi yok; tek oyunculuda yükleme sonrası 30 gün içinde aynı neden bir kez daha görünebilir. Kapatmak yeni kalıcı alan ister; görev kuralı gereği yapılmadı. Uzak insanda iz oturum notlarının son 12 satırıyla sınırlı.

Gerçek tarayıcı (MP8 FH, üretim relay + TLS vekili, host + B + C ayrı Chromium): B gerçek `board` komutuyla teklif verir, C reddeder / iptal eder. Aynı kişi + ilan + neden 0 / 29 / 30 / 31. günde B'nin GÜNLÜK listesi ve host'un kartı 0 ve 30. günde; B hattı kopar / döner ve B sayfası yenilenir: yeni satır yok. Başka ilan + başka neden ("kapandı — İlan sahibi iptal etti") görünür. Host kendi ilanına gelen teklifin kartını gizler: teklif bekler, kart açılınca Borsa ilan satırı açılır. Kayıt → kapatılan host tarayıcısı → yeni kodlu oda → B / C yeniden katılır: notlar ve bekleyen teklif korunur, 10. gündeki aynı neden B'ye ve host'a yeniden üretilmez, 30. gün görünür. K0'da aynı senaryo: 30. gün kartı tazelenmez ve yeni odada 10. gün B'ye ikinci satır (`evidence/.../C39/mp-k0/fh.log`).

## Multiplayer, Save8, performans

- MP8 FH (host + 2 misafir, gerçek STARS misafir arayüzü, üretim relay + TLS vekili): 100 sistem / 9 AI (ulu, tohum 11) **16/0**; 500 sistem / 16 AI (s500, tohum 404) **16/0**; K0 (ulu) 5/11 — A35, B34, C36, C39 vakaları K0'da FAIL (beklenen negatif; FH-C39 "başka ilan / gizle" vakası K0'da da geçer).
- Paket 1 (#113) HUD tarayıcı regresyonu `browser-event-hud-konum0.cjs`: A 2/0, B 2/0, C 4/0 (800×360, 844×390, 915×412 dokunma, 1280×720). Olay grubu taşıma, sol çizgi gizlemesi, karar arşivi korunur.
- Save8 / RNG: A32/A35/C36 görünüm ve yardım yolları host Save8 + RNG özetini değiştirmez (Node C36-1, FH "host dünyası değişmez" vakaları). Save8 şeması, MP paketi 4, protokol 1 aynı; yeni komut / ileti yok (C36'nın ilk sürümündeki komut kaldırıldı).
- Harita kare süresi (34): tablo yukarıda, K0 ile aynı bantta.
- MP host yayın maliyeti (36 + 39) `evidence/.../SON/perf/publish-abba.cjs`, aynı Node süreci, ABBA 8 blok × 30 yayın, iki uzak insan, 4 ilan + teklifler, **en kötü durum: her yayında +1 oyun günü** (rota önbelleği 5 günde bir tazelenir):

| Ölçek | K0 p50 / p95 / ort. ms | aday p50 / p95 / ort. ms | p95 oranı | A/A p95 |
|---|---|---|---|---|
| 100 / 9 | 4,43 / 6,25 / 4,70 | 4,60 / 6,71 / 4,91 | 1,073 | 1,011 |
| 500 / 16 | 12,39 / 14,73 / 11,76 | 13,00 / 16,96 / 12,76 | 1,151 | 0,891 |
| 500 / 16 (tekrar) | 10,07 / 13,83 / 10,71 | 11,55 / 15,86 / 11,99 | 1,147 | 0,979 |

  Sonuç **KISMEN**: 500 / 16'da en kötü durumda yayın başına ≈ +1–2 ms (p95 +%15, ortalama +%8–12; A/A gürültüsü ±%11). Gerçek oyunda gün bir yayından çok daha yavaş ilerlediğinden tazeleme seyrek düşer; bu ölçülmedi. İstenirse yayın başına hesap bütçesi (8) düşürülebilir.

## Regresyon

- Node: aday ↔ K0 aynı paket listeleriyle (A: 113 + yeni; B34: 119; C36: 73; C39: 190 paket — mp-core / guest-stars / commerce / borsa / gelen kutusu / koruma testleri). Her kapıda FAIL kümesi K0 ile aynı. K0'da da kalan eski FAIL'ler: beta_fed_fleet0_compat, beta_fed_found0_compat, beta_fed_found0_events (1), beta_galaxy0 (1), faz85e (26), faz95c1_diplomacy (7), faz95e_news (1), faz96c2_rebuild (1), faz96e_federation (1), faz96h10_army (2), faz96h31 (1), faz96h8_campaign_cost (2), faz96h9 (2), mp89_ui_integrity, perf1_equivalence (1), perf2_equivalence (1). `mp11_online` / `mp1_relay` ilk koşuda manifest SHA güncellenmeden FAIL verdi; güncelleme sonrası 9/0 ve 14/0.
- Chromium (sıralı): SP `browser-fed-harita-ticaret-ux0.cjs` A 48/0, A35 18/0, B34 18/0; `browser-fed-fleet0-sp.cjs` 4/0; `browser-galaktik-borsa-v2.cjs` federasyon matrisi (`evidence/.../A/borsa-fed.log`); MP8 FH 16/0 (100/9) + 16/0 (500/16); event HUD A/B/C 8/0.
- Koruma: `index.html` → `fed-harita-ticaret-ux0-reviewed.json` (`ui-preservation.js` başı), `map.js` → `fed-harita-ticaret-ux0-map-reviewed.json` (`map-preservation.js` başı); tam metin hunk + K0 SHA zorunlu. `commerce.js` / `ui.js` / `diplomacy.js` için mevcut koruma testleri K0 ile aynı sonucu verir.

## Kimlikler ve dosyalar

- K0 / taban: `f5bf720055cb3765f0759dbd28a6e0360f0cfa2f` (PR #113).
- Ürün commit'leri: `b25c48f7` (32 + 33), `27a1f5a4` (35), `6041fe13` (34), `ede1b63b` (36 ilk, komutlu) → `e7c55734` (36 görünüm alanı), `bc8e2f72` (39); teslim commit'i bu raporu ekleyen commit (devir belgesindeki tablo).
- Çalışma zamanı farkı (K0 → teslim): `ui.js`, `map.js`, `diplomacy.js`, `commerce.js`, `index.html`, `inbox.js`, `archive-ui.js`, `RELEASE-MANIFEST.json` (yalnız SHA); MP: `research/mp0/mp-core.js`, `research/mp6/client/guest-stars.js`. Testler / araçlar: yeni `fed_harita_ticaret_ux0_{test,mp_test,notice_test}.js`, `browser-fed-harita-ticaret-ux0.cjs`, `helpers/fed-harita-ticaret-ux0-mp.cjs` (MP8 FH), iki reviewed JSON, `tools/fht-reviewed-gen.cjs`, `tools/fht-manifest-sha.py`; eski `mp_sync_fed0_agenda_test.js`, `browser-fed-fleet0-sp.cjs`, `helpers/fed-fleet0-mp.cjs` (eski / yeni adı ya da `aria-disabled` kabul), `browser-mp8.cjs` (FH bağlama).
- Manifest: `python3 tools/verify-release.py` → "DOĞRULANDI: 19 dosya; oyun build 96h10p58m2". Build / PWA önbelleği / Save8 v8 / MP paketi 4 / protokol 1 aynı. ZIP üretilmedi.
- Dal `claude/stars-fed-harita-ticaret-ux0` push edildi; taslak PR hedefi `codex/stars-event-hud-konum0`.

## NOT RUN

- Fiziksel Android, WAN / LAN, Render: NOT RUN.
- Tam depo Node koşusu ve uzun doğal kampanya: NOT RUN (görevde zorunlu değil; hedefli + ilgili paket listeleri koşuldu).
- MP host yayın maliyetinin gerçek oyun hızındaki (gün / yayın oranı) ölçümü: NOT RUN (yalnız en kötü durum ölçüldü).
- 39 · açılmış yerel kartın kayıt sonrası penceresi: blocker (yeni kalıcı alan gerekir), uygulanmadı.
- 36 için SP Chromium'da ayrı yeni senaryo yok (SP / host metni K0 baytlarıyla aynı; Node C36-4 ve FH host / misafir yolu).
