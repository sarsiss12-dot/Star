# SON-DÜZELTME-MP-KESIF0 · Parça 3 — sonuç raporu

Tarih: 15 Aralık 2026 · Uygulayan: Claude · Kimlik 96h10p58m2 / Save8 v8 / paket 4 / protokol 1 aynı, yayın / ZIP yok, manifest değişmedi.
Görev belgesi `SON-DUZELTME-MP-KESIF0.md` (`8eb63dc4`), ürün tabanı (K0) PR #121 `35b9c578`, dal `claude/stars-son-duzeltme-mp-kesif0`.
Yalnız Parça 3 uygulandı; Parça 4 başlatılmadı.

## 1. Özet

Host aynı sayfada (önceki bir odadan sonra) kayıt yüklediğinde, uzak insan oyuncuların kalıcı keşif ve harita belleği
(`G.sys[].seen`, `nativeChart`, `mapHabitats`, `mapOwners`) yükleme anındaki canlı görüşten büyüyordu. Kök, `mp-core.js installGuards`'ın
`updateVision` sarmalayıcısıydı: motorun `mark` argümanını (kayıt yüklemesinde `false` = yalnız görünüm) yok sayıp her çağrıda uzak insanlara
gerçek gözlem yazıyordu. Düzeltme tek dosyada ve dar: sarmalayıcı argümanları motora aynen geçirir, uzak insan yazımını yalnız `mark` verilmemiş
ya da doğruysa yapar. Yeni kalıcı alan, ağ komutu, ayna alanı yok; mevcut `seen` / `nativeChart` silinmez, `mapHabitats` / `mapOwners` kaldırılmaz.

**Karar: PASS (kontrollü, hedefli).** Gerçek saha (WAN / LAN, fiziksel cihaz, Render) NOT RUN.

## 2. Kök neden (önce kanıtlandı, ilk commit `8ac5f4ad`)

- Yükleme yolu: `StarsMP.loadWorld(pkg)` → `deserialize(save8)` → `main.js` `updateVision(!LOAD_VIEW_ONLY)` = `updateVision(false)`.
- `installGuards` sayfa başına bir kez kurulur (`root.__mp0Guards`), etkin host'a `root.__mpCur` ile yönlenir. `mp1-host.js`'de ilk odada
  `loadWorld` (satır 437) `createRoom` → `installGuards`'tan (satır 175) ÖNCE çalışır: temiz sayfada sarmalayıcı yoktur → yükleme eşittir (Rf = N).
- Aynı sayfada önceki bir oda açılmışsa sarmalayıcı kuruludur. `loadWorld` sırasında eski odanın `__mpCur.remoteHuman`'ı ile
  `humanVisionContext(e,true)` + `humanMapKnowledge` uzak insan belleğine yazılır.
- Kontrollü yeniden üretim `research/son-duzeltme-mp-kesif0/repro.cjs` (ulu/9 tohum 11, host + B=1 + C=3; 60 yarım gün, sonra B filosu iki sıçrama,
  ay ortası varış gün 39,5): K0'da R ve R2 ≠ N, Rf = N, RNG eşit. İlk farklar `.sys.45.se.1`, `.sys.45.nc`, `.emps.1.mapHabitats.48`, `.emps.1.mapOwners.0`,
  `.emps.3.mapHabitats.89`, `.emps.3.mapOwners.45`; C (3) `seen` 3→4, `nativeChart` 2→3, `mapHabitats` 1→2, `mapOwners` 3→4; B (1) `mapHabitats` 1→2.
  Kanıt `evidence/son-duzeltme-mp-kesif0/k0-repro.json`.
- Diğer yükleme anı yazıcıları incelendi: `restoreSession` keşif yazmaz; `resumeStart` → `publish` salt (`pure()`); `observeHumans` yalnız yeni oyun
  `start()`'ta, devamda çağrılmaz.

## 3. Düzeltme

`research/mp0/mp-core.js` (`installGuards` içindeki `updateVision` sarmalayıcısı, +5 / −1 satır):

```js
updateVision=function(mark){const result=vision0.apply(this,arguments);if(mark===undefined||mark)for(const e of G.emps)if(RH(e)){ … }return result;};
```

- Motor çağrısı `vision0.apply(this,arguments)`: `mark=false` motora da ulaşır (motorun kendi ana oyuncu davranışı tek oyunculudaki gibi).
- Argümansız (`updateVision()`, aylık / günlük gözlem, #120 `visionSync` → `VISION_BASE`) ve `mark=true` yolu K0 ile aynen.
- Dokunulmayanlar: #120 `visionSync` / `VISION_BASE`, #121 `EC_MEMO` / `ecScope` / borsa rota yolu ve `BOARD_ROUTE` TTL, Sensör Dizisi +3, gerçek keşif
  (survey), nebula, Panoptikon, görüş paylaşımı, `observeHumans`.

## 4. Test

Yeni paket `tests/son_duzeltme_mp_kesif0_test.js` (kontrollü fikstür; doğal kampanya değil). Aday 7/0, K0 (`STARS_ROOT=<35b9c578 kökü>`) 3/4.

| # | Vaka | K0 | Aday |
|---|---|---|---|
| K1 | Aynı sayfada gerçek yükleme (loadWorld → devam odası → resumeStart) ve tekrar yükleme: Save8 N = R = R2, RNG eşit | FAIL (R) | PASS |
| K2 | Koruma kuruluyken doğrudan `updateVision(false)` uzak insan belleğine yazmaz; `updateVision()` gerçek gözlem olarak yazar (C +1 sistem) | FAIL | PASS |
| K3 | Yeni sayfa (mp1-host sırası) ↔ aynı sayfa yüklemesi sonrası 70 yarım gün (ay sınırı dahil) her adım Save8 + RNG eşit | FAIL (1. adım) | PASS |
| K4 | B ve C ayna (`StarsMirror.build`) + `viewFor` yükleme yolundan bağımsız, B ≠ C; publish / publishTo (resync) Save8 ve RNG yazmaz | PASS | PASS |
| K5 | Sensör Dizisi (+3) ve görüş paylaşımı (3 ← 1) açıkken N = R; paylaşım iptal edildikten sonraki kayıtta da N = R | FAIL | PASS |
| K6 | Gerçek aylık gözlem K0 ile aynı: aynı fikstürde K0 mp-core ↔ aday 70 yarım gün her adım Save8 + RNG eşit | PASS | PASS |
| K7 | Tek oyunculu kayıt → yükleme Save8 eşit (MP koruması yok, motor aynen) | PASS | PASS |

Aday repro: N = R = R (devam odası sonrası) = R2 = Rf = `3b52fe31bad0b369`, RNG eşit, fark yolu yok (`evidence/.../aday-repro.json`).

Regresyon (aday, hepsi 0 kalan): `son_duzeltme_save0_test` 5/0, `son_duzeltme_rota0_test` ulu 16/0 ve `STARS_ROTA0_SIZE=s500` 16/0 (Parça 2 bayt
eşitliği ve rota sonuçları korunur), `mp_techlux0_intel_test` 3/0 (sensör paylaşımı uçtan uca), `mp1_lobby_core_test` 7/0, `mp4_core_test` 14/0
(paket / loadWorld / devam), `mp_p0_sync_test` 6/0, `mp_p0_guard_test` 7/0. `python3 tools/verify-release.py`: DOĞRULANDI 19 dosya, build 96h10p58m2.
Çıktılar `evidence/son-duzeltme-mp-kesif0/test/`.

## 5. Bilgi güvenliği

- Düzeltme yalnız yazımı daraltır: yüklemede uzak insanın belleğine yeni sistem / sahip / habitat girmez. Önce kazanılmış bilgi silinmez.
- Ayna / görünüm kuralları değişmedi (K4: B ve C kendi görünümleri, iki yükleme yolunda bayt eşit).
- Gerçek gözlem kaybı yok: yükleme anında görünen ama kayıtlı olmayan sistem ilk gerçek gözlemde (aylık adım, `updateVision()`) yazılır (K2, K3).

## 6. Açık / kapsam dışı

- mp-core koruma pini: mp-core baytları için koruma zinciri p49'dan beri güncellenmedi; `mp_p0_guard_test` K0 ve adayda 7/0. Pin gevşetilmedi,
  yeniden yazılmadı (görev belgesi gereği yalnız not).
- #121'in 5 günlük borsa rota önbelleği bayatlığı ayrı, sonraki düzeltme; bu oturumda yapılmadı.
- Tam Node taraması, uzun kampanya, kapsamlı MP tarayıcı matrisi koşulmadı (kota; görev kapsamı). Gerçek MP tarayıcıda aynı sayfa ikinci oda
  akışı (host'un oyun içinden yeni oda + DOSYADAN AÇ) NOT RUN; Node'da aynı `loadWorld` / `createHost({resume})` / `installGuards` yolu koşuldu.
- Fiziksel Android, WAN / LAN, Render: NOT RUN. Parça 4 başlatılmadı.
