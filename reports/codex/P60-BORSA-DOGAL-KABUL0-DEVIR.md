# P60-BORSA-DOĞAL-KABUL.0 devir

Sonuç: [P60-BORSA-DOGAL-KABUL0-SONUC.md](P60-BORSA-DOGAL-KABUL0-SONUC.md). Dal `claude/stars-p60-borsa-dogal-kabul0`, taslak PR görev dalını hedefler (`claude/stars-p60-borsa-dogal-kabul0-gorev` @ `7ad51e05` = p59 PR #90 `f634469e` + görev belgesi). **Sürüm yükseltilmedi:** ürün kimliği 96h10p58 / MP.8.9b57, ZIP yok; `RELEASE-MANIFEST.json` yalnız değişen çalışma zamanı dosyalarının SHA'sını taşır (`python3 tools/verify-release.py` DOĞRULANDI).

## Kod (yalnız `commerce.js`, `diplomacy.js`, `ui.js`)

- **Konsey borsa isteği** `diplomacy.js borsaKurNeed(e)` → `{d, unmet, ene, surplus, partners, port, fed}`; `agendaDesire(e,'borsaKur')` = eski 0,25 taban YERİNE bu (0 = ihtiyaç / liman / tanınan limanlı ortak yoksa; insan için hep 0). Bileşenler: gelen kargoyla karşılanmayan açık (`aiBalance need − incoming`), enerji açığı, satılabilir fazla, tanınan limanlı ortak sayısı, federasyon ticaret siyaseti (+0,1). Tüccar +0,45, İzolasyonist −0,8, son 36 ayda reddedildiyse −0,6 (`borsaKurRejectedRecently`). `startCouncilVote` borsaKur `want` += istek × 0,6. Eşik (0,45) DEĞİŞMEDİ.
- **Konsey oturumu israfı** (doğal kolda borsaKur'un masaya gelememe kökü):
  - Savunma Paktı yalnız krizde gündeme açık (`openResolutions` = `startCouncilVote` kapısı).
  - Hedefli yasa (`savasYasak` …) yalnız hedef değişecekse yeniden oylanır: `councilVoteTarget(key)` (startCouncilVote'tan aynen çıkarıldı), `councilTargetChanges(k)` (`aiWithPreservedPowerCache` içinde; Save8 `_powC/_powAt` korunur).
  - Reddedilmiş parya oylaması aynı adaya 36 ay yeniden açılmaz: `paryaRejectedRecently(id)` (yalnız mevcut kamu `council.lastVote`; yeni Save8 alanı yok). İki filtrede de (`openResolutions`, `startCouncilVote`).
- **İlan ücreti eşleşmede** (`commerce.js`): `boardPost` ücret almaz, ilana `due` yazar; `boardAccept` başarılı `executeDeal`'den SONRA `boardChargeFee` (tek açıklanmış `market` olayı "Galaktik Borsa ilan ücreti", `L.paid`). Etki yetmezse eşleşme yok, teklif bekler. p59 kaydındaki ilan (`due` yok, ücret ödenmiş) eşleşince ikinci ücret alınmaz. Spam: 30 günde en çok 6 yeni ilan (`boardCfg.recent`), açık ilan / teklif kotaları aynı.
- **Uygulanabilir AI ilanı**: `boardRouteInfo(L,bidder,pay)` → `{n, eta, hops, cap}` (gerçek `Commerce.route`, ETA = 2 × hazırlık + yol günü). `boardEtaOk` (≤ 150 gün; ikmal 3 sıçrama ve 150 gün sınırı DEĞİŞMEDİ). `boardAiFeasible`: önce kamuya açık ters ilanı olan ortak, sonra mesafe, en çok 4 aday; miktar rotası OLAN hattın kapasitesine iner (tek sefer: kapasite hatasında 20 birim yoklamanın bulduğu hattın %90'ı; aylık: en yakın 6 çiftin en geniş hattına sefer miktarı + sabit karşılık aynı oranla). AI sahibi / teklifçi ETA > 150 teslimi kabul etmez / teklif etmez.
- **Borsa AI rota bütçesi**: `aiOpportunityTick` borsa turuna AI başına ayda ayrı `{routes: boardAiCfg.routes=16}` verir (eskiden ikili ticaretin ortak 96'lık bütçesi; 500/16'da turların %94'ü sıfırla başlıyordu). Borsa kapalıyken çalışmaz.
- **AI aylık / sabit ilan** (`boardAiTick` aday sırası): (1) gerçek açık için AYLIK SABİT alış (karşılık aylık ihracat payından), (2) tek seferlik alış "?", (3) fazla satışı tek sefer (açığı varsa sabit karşılık), (4) aylık "?" satış. `boardAiFixedPrice` kendi değerlemesi (`boardValue > 0`) + `boardAiCanGive`; değersizse "?" ilan. `boardProbePay` (aylıkta Etki maddesi giremez).
- **Eşleşme işlemi** (`diplomacy.js dealTxScope`): AI–AI tek seferlik kargo + Etki / kargo + kargo dar kapsamda (`[G.commerce, a, b, G.log]`, Etki maddesinde + `G.economyHistory`; salt Etki maddesi ya da defter yoksa tam işlem). Yeni madde biçimi eklenecekse önce `tests/ticaret_ag2_tx_test.js` X1'e ekle (Etki biçimi ilk denemede defter dışına yazdığı için X1 FAIL verdi).
- **Hat kapasitesi** (`boardAccept`): tek seferlik kargoda aynı hattın son 30 günlük hacmi doluysa teklif bekler (geçersiz değil, işlem açılmaz) — F9.
- **UI** (`ui.js`): hızlı ilanda "en fazla N / uygun rota yok" (`.mktCap[data-over]`) + "N'e düşür" (`.mktCapFix`, `mktSel v:<cap>`; miktar sessizce değişmez), teklif satırında rota / ETA / sıçrama ya da gerekçe (misafirde "host tarafından doğrulanır"), düğme "İLAN VER (ücret eşleşmede: N ◈)", `.mktFee` ücret durumu (bekliyor / ödendi).

## Test / araç

- `node tests/p60_borsa_dogal_test.js` (20: K1–K6, F1–F9, C1, C2, E1–E3), `ticaret_ag2_tx_test.js` (8; X1–X3 kargo + Etki / kargo + kargo), `STARS_CONTROL_ROOT=<git archive 7ad51e05> node tests/p60_borsa_dogal_equivalence_test.js` (6; `STARS_EQ_MONTHS`, `STARS_EQ_OUT`). p59 paketleri: `p59_borsa_ilan_test.js` (16; B8/B9 P60'a göre), `_mp_test.js` (6), `p59_legacy_instant_guard_test.js` (3), `faz96b_accounting_test.js` (ücret eşleşmede), `mp64_market_test.js` (çift cid aylık '?' ilanla), `MP8_SCEN=BI` (B1 ilan ücretsiz, B3 eşleşmede 8). Yeni testler p59 eski paket adaptörüne EKLENMEDİ.
- Koruma: `tests/helpers/p60-borsa-dogal-kabul0-reviewed.json` (`node tools/p60-reviewed-gen.cjs 7ad51e05 <json> economy.js economic-ledger.js commerce.js diplomacy.js ui.js index.html main.js ai.js`), `perf1_equivalence_test.js` zincirinin başında (`stripP59` önce `stripP60`'ı çağırır). Çalışma zamanı dosyası değişince yeniden üret + manifest SHA.
- Kampanya: `research/p60-borsa-dogal-kabul0/kampanya.sh <çıkış> <kök> "tohum ay boyut ai"…` (gözlemci `gozlem.js`, salt okunur; `P59_FORCE_BORSA=<ay>` KONTROLLÜ, `P59_PLACEBO_MONTH=<ay[,ay]>` plasebo, `P60_FUNNEL=1` çift / ilan / ilan-taslağı hunisi + borsa rota bütçesi sayacı — dünyayı değiştirmediği 180 ay birebir ile doğrulandı). Özet `ozet.cjs`, denge `denge.cjs <aday> <ay,..> --ctl <dizin>… --ref ad=dizin`, kanıt çıkarıcı `cikar.cjs`, perf `yogun64.cjs` + `research/p59-borsa-ilan0/perf-kayit.cjs` + `research/ticaret-teslim-degeri0/perf-abba.cjs`.
- Kök kopyası: kampanya / perf kökleri `git archive` sabit kopyası olmalı (çalışma ağacına bağ değil).

## Bilinenler / sonraki adaylar

Ayrıntı ve sayılar SONUC §12'de. Özet:

- Konsey oturumu ~18 ayda bir; 240 ayda 4–10 oylama. firstLaw → kriz → parya → kuyruk sırası korunur; borsaKur çoğu galakside sıraya giremiyor (parya / Savaş Yasağı / birleşme önce). Eşik düşürmek ya da oturum sıklığını artırmak ayrı Konsey fazı kararıdır.
- 500/16'da çift darboğazı ağırlıkla "liman tanınmıyor" ve "ikmal 3 sıçrama"; sınırlı lojistik yatırımı (L2/L4) bu fazda gerekmedi, uygulanmadı.
- p58'e geri dönüş: borsa sözleşmesi p58'de `waiting`'de kalır (p59'dan devreden kısıt; p58 koduna müdahale edilmedi).
- MP testi koşarken çalışma zamanı dosyasına dokunma (relay `integrity` özeti).
- Perf: 500/16 borsa açık ay p95 +%6,24 (N = 72, A/A ±%12; belirlenimci +%2). Ay profili `evidence/.../perf/profil-ay.cjs <kök> <kayıt>` (işlev başına süre). Yoğun ayda maliyet eşleşme sayısıyla doğrusal (eşleşme başına ~25–30 ms, çoğu `G.economyHistory` kopyası).
