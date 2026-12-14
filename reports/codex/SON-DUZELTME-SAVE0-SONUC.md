# TEKNİK-SON-DÜZELTME.0 · Parça 1 — SAVE-GÖRÜŞ.0 sonuç raporu

- K0: PR #119 `c10b7b6f2717317532cd8201c9627186c0ced9df` (görev belgesi `ed62542e`). Dal `claude/stars-son-duzeltme-save0`.
  Kök kanıtı commit'i `18eb496c`; düzeltme bu raporla aynı commit'te (SHA son yanıtta). Kimlik aynı: 96h10p58m2, Save8 v8, MP paket 4 / protokol 1.
  Yeni kalıcı alan / ağ komutu yok; yalnız `main.js` (+ manifest SHA). ZIP, Render, main, ücretli iş yok. Diğer parçalar başlatılmadı.

## 1. Kök neden (K0'da yeniden üretildi)
`updateVision()` canlı görüşü (`G.vis`, `G._sensorVision`) yalnız aylık adımda kuruyordu; yükleme ise `updateVision(false)` ile
**şimdiki** dünyadan kurar. Ay ortası filo varışında kesintisiz oyun (N) ay başı görüşünü tutar, yüklenen oyun (R) yeni görüşü görür.

Kontrollü repro `research/son-duzeltme-save0/repro.cjs` (fikstür `tests/fixtures/96h9/seed11-month66-siege.save`, doğal kampanya değil),
K0 çıktısı `evidence/son-duzeltme-save0/k0-repro.json`: filo 1, 6 → 39 gün 1985,5'te varır. N: X=24 görünmez (8 sistem), R: görünür (9).
Aynı tikte aynı gerçek `GalacticNews.emit` N'de gizli kayıt, R'de bilinen kayıt ("Görüş / sensör gözlemi") → Save8 `news` ayrışır;
`Commerce.identifiedPort(G.p, X, AI1)` N false / R true. RNG eşit. İlk ayrışma: kayıttan sonraki ilk yarım gün (gün 1986), alan `news`.
Etkilenen otoriter okuyucular: `GalacticNews.visibility`, `Commerce.identifiedPort` (oyuncu), `reinforcementThreats` (insan takviye rotası),
liman el değiştirme mesajı, `economy.js` görüş kapısı.

## 2. Ne değişti (main.js)
- `updateVision(mark)` gövdesi `updateVision0`'a taşındı; çıkışta girdi anahtarı (`visionKeyStore`) kaydedilir. Davranış aynı.
- `visionSync()`: görüş girdileri (oyuncu + etkin paylaşımcıların sistemleri, Sensör Dizisi tohumları, filo konumları, sensör menzili,
  Panoptikon, paylaşım durumu) önceki kurulumdan değiştiyse yalnız `updateVision(false)` (motorun kendi işlevi `VISION_BASE`). Değişmediyse BFS yok.
- Çağrı yerleri: `dailyTick` başı (adımlar arası oyuncu komutları), `autoExploreTick()` sonu (yalnız genel çağrı; AI turu içindeki
  `autoExploreTick(e.id)` dokunmaz) ve `monthTick` sonu (aiTurn sonrası). Böylece her adım sınırında görüş = yükleme kuralı.
- Aylık `updateVision()` (mark=true), gerçek survey, `seen` / `nativeChart` / `mapHabitats` yazımı aynen. Tazeleme keşif alanına yazmaz, RNG çekmez.
- MP: mp-core host sarmalayıcısı (uzak insan keşif belleği) adım tazelemesinde çalışmaz (`VISION_BASE` sarmalanmamış işlev); `actorVision`,
  ayna ve misafir kodu değişmedi. Misafir simülasyon yürütmez (dailyTick çağırmaz).

## 3. Testler (gerçek koşturulan)
| Test | Aday | K0 |
|---|---|---|
| `node tests/son_duzeltme_save0_test.js` (yeni, 5) | **5/0** | 0/5 (V1–V3 davranış; V4/V5 yeni API yok) |
| V1 ay ortası varış N / R / R2 görüş + paylaşım + liman + aynı tik haber | PASS | FAIL |
| V2 kayıttan sonra 109 yarım gün her adım Save8 + RNG N = R | PASS | FAIL (yarım gün 1) |
| V3 ay ortası Sensör Dizisi (1+3+sensor) ve paylaşım açma / iptali adımda yansır, R eşit | PASS | FAIL |
| V4 tazeleme keşif alanlarını / Save8 / RNG'yi değiştirmez; ay ortası küresel `updateVision` (MP sarmalayıcısı) çağrılmaz | PASS | — |
| V5 değişmeyen girdide BFS yok | PASS | — |
| `teknik_kabul0_a1` (404/ulu ay 12 / 44 onarım dahil) 5/0, `_a2` 3/0, `_a3` 4/0, `_b12` 5/0 | PASS | a1 5/0, a3 4/0 |
| `habitat_kultur_hazirlik0_b4` 6/0, `mp_techlux0_intel` 3/0 (sensör paylaşımı uçtan uca), `reinf_route0` 12/0, `mp1_lobby_core` 7/0 | PASS | — |
| `fht-manifest-sha.py` + `verify-release.py` | DOĞRULANDI 19 dosya | — |

Eski 42'deki iki otoriter fark bu düzeltmeyle kapandı (`nrr.cjs` 60/30, `evidence/son-duzeltme-save0/eski42-iki.jsonl`):
p45-100-9-11-m4 (haber) ve beta-scale0 200-16-m30 (AI pakt / gelen kutusu) artık N = R = R2. Nihai RNG K0 ile aynı, Save8 farklı
(haber / gelen kutusu içeriği: görüş zamanlaması, tür iii). Üç misafir ayna kaydına dokunulmadı.

NOT RUN: tam Node taraması, uzun kampanya, Chromium / MP tarayıcı matrisi, eski 42 toplu koşusu, gerçek WAN / LAN, fiziksel Android, Render.

## 4. Davranış farkı (K0 ↔ aday, tür iii) ve güvenlik
- Kesintisiz oyunda canlı görüş artık ay ortasında da güncel: ay ortası varan filonun gördüğü sistemdeki haber bilinen kayda düşer,
  liman tanıma / takviye tehdidi aynı adımda görür. N / R / R2 ayrı koşul olarak eşit; K0 ile doğal yörünge farklı olabilir.
- Kalıcı keşif otomatik artmaz (V4); gizli bilgi açılmaz (görüş kuralı, nebula, paylaşım kapısı `sensorShareActive` aynen; paylaşım zincirlenmez).
- RNG: tazeleme RNG çekmez (V4), N = R her adımda RNG eşit (V2).

## 5. Performans (küçük ölçüm, kapı değil)
`research/son-duzeltme-save0/maliyet.cjs` — aynı kayıt, 20 yarım gün, ABBA × 2, iki koşu (`maliyet-2.jsonl` ikinci koşu):
- Doğrudan anahtar maliyeti: 100 sistem (98 filo) 80 yarım günde 3,6–4,9 ms (~0,05 ms / yarım gün, blok süresinin ~%1,4'ü);
  500 sistem (243 filo) 8,2–8,7 ms (~0,1 ms / yarım gün, ~%0,6). Tazeleme (BFS) 100: 0, 500: 4 kez / 80 yarım gün.
- Duvar saati medyan oranı aday/K0: 100 sistem 1,178 ve 1,051; 500 sistem 0,935 ve 0,971 — örnek az, gürültü bu farktan büyük.
- Tarayıcıda her kare adımı 2 anahtar taraması yapar (~0,05–0,1 ms / kare). Chromium kare ölçümü NOT RUN. Performans PASS iddia edilmez: **KISMEN**.

## 6. Durum
Parça 1: **PASS (hedefli, kontrollü fikstür)** · performans KISMEN (küçük ölçüm) · geniş regresyon NOT RUN.
Açık: mp-core `updateVision` sarmalayıcısı `mark`'ı dikkate almaz (host yüklemesinde uzak insan `seen`'i şimdiki durumdan yazar) —
bu parçada incelenmedi, MP Save8 parçasına not. Sonraki: Parça 2 (MP borsa boardRoutes/ETA) — başlatılmadı.
