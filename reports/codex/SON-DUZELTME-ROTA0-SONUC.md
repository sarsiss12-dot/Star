# TEKNİK-SON-DÜZELTME.0 · Parça 2 — MP-BORSA-ROTA.0 sonuç raporu

- K0: PR #120 `15bb3668c977f07a8f2e5bddf66f681dbe9503a5` (görev belgesi `2d7fd2e4`). Dal `claude/stars-son-duzeltme-rota0`.
  Kök kanıtı commit'i `e99fe118`; optimizasyon bu raporla aynı commit'te (SHA son yanıtta). Yalnız `research/mp0/mp-core.js` (MP host kaynağı);
  çalışma zamanı 19 dosyası, manifest, Save8 v8, MP paket 4 / protokol 1, ağ alanları değişmedi (`verify-release.py` DOĞRULANDI 19 dosya, 96h10p58m2).
  Parça 3 ve sonrası başlatılmadı. Main, Render, ZIP, ücretli iş yok.

## 1. Ölçülen kök neden (K0)
`research/son-duzeltme-rota0/profil.cjs` (publish-abba fikstürü: host + B + C, Konsey borsası, 4 açık ilan; her yayından önce gün +1; 30 yayın;
ham `evidence/son-duzeltme-rota0/k0-profil.jsonl`):

| | 500/16 | 100/9 |
|---|---|---|
| `boardRouteInfo` çağrısı / 30 yayın | 18 | 18 |
| `boardRouteInfo` kapsayıcı süre | 21,3–25,0 ms | 6,1–7,3 ms |
| içinde `route` | 19,5 ms | 6,4 ms |
| içinde `aiView` önbellek kaçırması (12 / 6 kez, uzak insanlar 1 ve 3) | **18,9 ms** | **5,9 ms** |

Maliyetin ~%90'ı rota araması değil: `route` → `identifiedPort(x)` → `aiView(x)` → kaçırmada `explorationContext(x)`. `viewFor`
aynı yayında aynı izleyicinin bağlamını zaten kuruyordu; ikinci misafirin `viewFor`'u ilk misafirin rota hesabının kurduğu bağlamı yeniden kuruyordu.
Asıl rota araması çağrı başına ~0,1 ms; ikinci (yinelenen) rota araması yok (`boardRouteInfo` 18 = `route` 18).

## 2. Ne değişti (mp-core.js)
- `EC_MEMO`: bir `publish()` oyuncu döngüsü (ya da tek `publishTo`: resync / koltuk atama) süresince `explorationContext(x)` bir kez hesaplanır.
  Yalnız iki tüketici: `viewFor(e)` ve `boardRoutes` içinde çağrılan `explorationContext` (aiView kaçırması dahil; `boardRoutes` süresince genel işlev
  geçici olarak bellekli sürüme bağlanır, `finally` ile geri alınır). Kapsam bitince atılır.
- Neden güvenli: döngüde dünya değişmez (süpürmeler döngüden önce; görünüm ve ayna `pure()` içinde, publish-esit ile çıktı ve Save8 eşit);
  bağlam nesnesini tüketiciler değiştirmez (viewFor ve aiView kullanıcıları yalnız okur). aiView yine yalnız K0'da çağrıldığı yerde ve aynı sayıda
  çağrılır, önbelleğe aynı içeriği yazar (testte her adımda `AI_VIEW_CACHE` görüş kümeleri eşit).
- Mevcut `BOARD_ROUTE` önbelleği (anahtar izleyici + ilan + rev + teklifçi + karşılık, 5 oyun günü, 2048 sınır, izleyici / yayın başına 8 hesap)
  aynen: ömür uzatılmadı, yayınlar arası yeni önbellek yok, bütçe / sıra / maskeleme / alanlar aynı.

## 3. Testler (gerçek koşturulan)
| Test | Sonuç |
|---|---|
| `node tests/son_duzeltme_rota0_test.js` (yeni; aynı çalışma zamanında K0 mp-core git `15bb3668` ↔ aday) ulu/9 | **16/0** |
| aynı, `STARS_ROTA0_SIZE=s500` | **16/0** |
| Kapsam: normal / aylık / özel materyal (nul) / AI alım ilanları, iki misafirin (B, C) yetkili satırları, aynı gün isabet, 5 gün yenileme, karşılık ve rev değişimi, liman yıkım / geri / kapasite, ambargo, savaş, temas kesilmesi (bilinmeyen devlet adı maskesi), abluka, sahiplik devri + filo hareketi, +30 gün, 20 ardışık yayın, tek `publishTo` (resync). Her adımda gönderilen bütün çerçeveler bayt eşit, Save8 + RNG eşit, aiView önbelleği eşit. | |
| `publish-esit.cjs` K0 ↔ aday, 62 yayın: s500 ve ulu | ilk fark yok (85.559 / 47.515 bayt eşit) |
| `fed_harita_ticaret_ux0_mp` 4/0, `ticaret_saha_mp_borsa` 9/0, `p59_borsa_ilan_mp` 6/0, `mp_p0_sync` 6/0, `son_duzeltme_save0` 5/0, `mp_techlux0_intel` 3/0 | PASS |

NOT RUN: yeniden yükleme / yeni oda (MP paketiyle) ayrı senaryosu (önbellek yayın ömürlü, paket / Save8 dışı), tam Node taraması, mp-core koruma
(reviewed pin) zinciri, host + 2 tarayıcı FH / rota senaryosu, Chromium / MP matrisi, WAN / LAN, fiziksel Android, Render.

## 4. Performans (kısa ABBA; `publish-abba.cjs` 8 blok × 30 yayın / kol, n=480; ham `publish-abba.jsonl`)
| Ölçek | Sıra (önce kurulan → sonra) | p95 önce / sonra | ortalama önce / sonra | aday/K0 p95 | aday/K0 ortalama | A/A p95 |
|---|---|---|---|---|---|---|
| 500/16 | K0 → aday | 15,91 / 14,71 | 12,61 / 12,22 | 0,925 | 0,969 | 1,003 |
| 500/16 | aday → K0 | 13,88 / 15,36 | 11,78 / 12,41 | 0,903 | 0,949 | 0,936 |
| 100/9 | K0 → aday | 7,38 / 7,00 | 5,65 / 5,46 | 0,949 | 0,966 | 0,890 |
| 100/9 | aday → K0 | 6,63 / 6,78 | 5,46 / 5,54 | 0,978 | 0,985 | 0,937 |

- 500/16: iki kök sırasında da aday daha hızlı (p95 −%7,5 / −%9,7, ortalama −%3,1 / −%5,1); A/A p95 bandı ±%6,4. Profilde rota bilgisi
  21–25 → 11 ms / 30 yayın, aiView kaçırma süresi 18,9 → 9,1 ms (`aday-profil.jsonl`).
- 100/9: fark A/A bandı içinde (KISMEN); profilde rota bilgisi 7,3 → 2,2 ms.
- Kalan rota maliyetinin çoğu ilk misafirde karşı devletin (ör. B'nin rotasında devlet 3) bağlamı; o bağlam ikinci misafirin `viewFor`'unda paylaşılır.
- Tarihsel #114 +%17,9 açığının tamamı kapandı denmez; ölçüm yerel Node, gerçek cihaz hızı iddiası yok. Performans: **KISMEN (500'de iki sırada tutarlı düşüş, 100'de bant içi)**.

## 5. Durum
Parça 2: **PASS (çıktı eşitliği ve hedefli testler)** · performans KISMEN · geniş regresyon NOT RUN.
Önceden var olan, değiştirilmeyen davranış: `BOARD_ROUTE` 5 günlük önbelleği dünya değişince (liman / savaş / izin) eskimiş rota / ETA'yı 5 güne
kadar gösterebilir (K0 ile aynı; testte bayt eşit). Bu parçada düzeltilmedi; ayrı karar.
Sonraki: Parça 3 (mp-core `updateVision` sarmalayıcısının `mark=false` durumunda uzak insan `seen` yazması) — başlatılmadı.
