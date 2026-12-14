# TEKNİK-KABUL.0 — A kanıtı (madde 1–2)

Araçlar: `research/teknik-kabul0/nrr.cjs` (N/R/R2, ilk fark alan yolu), `research/teknik-kabul0/a1/*.cjs` (tur dönüş, ay ay, atıf).

- `k0-0{0,1,2}.jsonl`: K0 3bd83503, eski 42 kayıt × 60 yarım gün, 30. yarım günde yükleme (R) ve iki kez (R2).
  37/42 N=R=R2; 5 fark (hepsi RNG eşit): p45-100-9-11-m4 (`news.*`), beta-scale0 200-16-m30 (gelen kutusu AI pakt
  teklifi, `aiTalk.commerce`), 3 misafir ayna kaydı (otoriter değil; `mpVisible` yüklemede tutulmaz).
- `a1-all.jsonl`: aday 9735c059, aynı sınıflama (37 eşit, aynı 5). Uç durum K0↔aday 41/42 eşit; tek fark
  war-coalition0 P-normal host kaydı = federasyon gündem geçmişi ANAHTAR SIRASI (K0 yüklemede dosya sırasını bozuyor,
  aday koruyor; değerler aynı, RNG aynı) — `a1/load1.cjs` ile yüklemeden hemen sonra kanıtlandı.
- `404ulu9-60.json`: 404/ulu/9 yeni oyun 60 ay; aday N↔R null, N↔R2 null (#117'de ay 44 farkı).
- `candC-ulu-404.json`: olgun ulu-404 12 ay; aday N↔R null, N↔R2 null (K0 #118 ay 12 farkı); K↔N 1 (kasıtlı, iii).

Kökler (A1 düzeltmesi): kriz çözülmesi / judgeCasusBelli / bombardıman vb. `e.threat` sıçraması `recalcMods`'suz →
kayıtlı mods bayat → yüklemede `loadKeepModsMatch` reddi → taze mods → N≠R. Düzeltme `threatModsSync`.
`fedRestoreAgenda` anahtar sırası (`keepOrder`).

Kalan K0 sınıfı (ayrı açık, yeni kalıcı alan gerektirir ya da geniş kural değişimi): G.vis ay başı anlık görüntüsü;
yükleme `updateVision(false)` ile şimdiki durumdan kurar. Simülasyon okuyucuları: Commerce.identifiedPort (viewer G.p),
news.js görünürlük, economy.js 1805/1817. N'de ay ortasında `updateVision(false)` çağrısı R'yi birebir üretir
(`a1/nrx.cjs`). Önerilen onarım: her günlük tikin başında görünüm-yalnız tazeleme (maliyet 500 sistemde ~0,05 ms) —
oyuncu haberi/liman tanıma zamanlamasını değiştirir (iii), bu pakette uygulanmadı.
