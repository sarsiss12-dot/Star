# SON-DÜZELTME-UYARI0 · Parça 4A — sonuç raporu (araştırma + tasarım önerisi, BLOCKER)

Tarih: 15 Aralık 2026 · Uygulayan: Claude · Kimlik 96h10p58m2 / Save8 v8 / paket 4 / protokol 1 aynı, yayın / ZIP yok.
Görev belgesi `SON-DUZELTME-UYARI0.md` (`999f590a`), ürün tabanı (K0) PR #122 `5631e43c`, dal `claude/stars-son-duzeltme-uyari0`.
Yalnız Parça 4A. Parça 4B başlatılmadı.

## 1. Karar

**KISMEN — araştırma tamam, düzeltme kullanıcı onayı bekliyor (BLOCKER: yeni kalıcı alan gerekir).**
Kök yeniden üretildi ve ilk commit'le gönderildi (`46fbeee5`). Mevcut kalıcı kayıtlarda bu uyarının gösterildiği günü güvenilir biçimde
taşıyan, semantik olarak uygun bir alan YOK. Görev belgesi ve kullanıcı talimatı gereği ürün kodu değiştirilmedi; aşağıda küçük alan tasarımı önerilir.

## 2. K0 tekrarı

Repro `research/son-duzeltme-uyari0/repro.cjs`. Fikstür: `fed_harita_ticaret_ux0_notice_test` ile aynı (orta / 5 AI / tohum 23, host 0, B 1, C 3 ilan
sahibi, D 4). Gerçek `boardBid` / `boardReject` kullanılır. Kontrollü vaka; doğal kampanya değil.

Senaryo: 0. gün C, oyuncunun teklifini reddeder. Uyarı "💱 İlan #a: teklifin reddedildi" gösterilir. Kart bir UI yoluyla kalkar, 5. gün kayıt alınır,
yüklenir ve 10. günde aynı ret yeniden olur.

| Vaka | Yüklemesiz aynı oturum (10. gün) | Kayıt → yükleme (10. gün) | Yüklemeden sonra görünür kart |
|---|---|---|---|
| Kart açılmadı (kontrol) | gösterilmez | gösterilmez | 1 (kendi kartı) |
| Kart açıldı, kayıtta hâlâ `_openNote` | gösterilmez | gösterilmez | 1 (açılan kart geri döner) |
| **Kart açıldı, sonra başka kart açıldı** | gösterilmez | **YİNE GÖSTERİLİR** | 0 |
| Kart kaydırıldı (`hidden`) | gösterilmez | gösterilmez | 1 (gizli kart görünür döner) |
| **6 görünür kart taşması** | gösterilmez | **YİNE GÖSTERİLİR** | 0 |
| Uzak insan D, ≤12 not | — | gösterilmez | — |
| **Uzak insan D, ardından 12 başka not** | — | **YİNE GÖSTERİLİR** (yeni oda) | — |

- Her vakada ret yine uygulanır (`rejected`): uyarının kısılması teklifi ya da kararı etkilemez.
- Save8: tek oyunculu yükleme → kaydet → yükleme R = R2 (`295adbb404ca056a`), RNG eşit. MP dünyası tek oyunculu yüklemede uzak insanları dönüştürdüğü için
  N ↔ R bu repro'da ölçüt değildir.
- Kanıt: `evidence/son-duzeltme-uyari0/k0-repro.json`.

## 3. Kök neden

`Commerce.boardTell` canlı pencereyi (`_boardNoticeSeen`) oturum boyunca tutar; yeni dünyada `boardNoticeSeed` bunu yalnız şu kaynaklardan kurar:

- (a) yerel insanın `G.inbox` borsa `war` kartları (+ kayıt anında açık `UI._openNote`),
- (b) MP'de uzak insanın oturum notları (`session.notes`, oyuncu başına TÜM bildirim türlerinden son 12; gün aşağı yuvarlanır).

Kartı ya da notu iz bırakmadan kaldıran üç gerçek yol pencereyi kayıtta kaybettirir: açılan kartın ardından başka kartın açılması (`_openNote` yer değiştirir),
6 görünür kart sınırının en eskiyi atması (`UI.notify`) ve uzak insanda 12'den fazla yeni not. #114 / FED-HARITA-TICARET-UX.0 §39 bu sınırı
"açılmış kartın izi kalmaz" diye kaydetmişti; bu çalışma hangi UI yollarında gerçekten tekrar olduğunu ayırdı.

## 4. Mevcut alan incelemesi (neden düzeltme yok)

| Aday | Sonuç |
|---|---|
| `G.market.board` ilan / teklif defteri | Kalıcı ve sıkı doğrulanır, ama ret / geçersiz / karşı teklif reddi gününü taşımaz (`B.born` doğuş, `B.at` son karşı teklif). Yaklaşık gün, kısılmış olayları da sayacağı için canlı pencereden uzun ya da kısa kısar → N / R eşitliği bozulur. Uygun değil. |
| `G.inbox` (açılan kartı gizli tutmak) | Görev belgesinde açıkça yasak (sahte kart / okunmamış kayıt). Ayrıca `hidden` borsa için kayda girmez. |
| `session.notes` | Son 12'yi büyütmek yasak; yalnız MP, yerel insanı kapsamaz. |
| `G.seenChains`, ekonomi geçmişi, haber | İlgisiz anlam; kötüye kullanım yasak. |
| `localStorage` | Otoriter eşdeğerlik değil, MP'de host dışında geçersiz. Yasak. |

## 5. Önerilen tasarım (onay bekliyor; uygulanmadı)

**Alan:** `G.market.board.told`, yalnız kullanıldığında yazılır (borsa kaydı zaten isteğe bağlı Save8 v8 alanı).

- **Biçim:** dizi; her öğe `[sahip, ilan, metinÖzeti, gün]`.
  - `metinÖzeti` = `boardNoticeText` üzerinde deterministik kısa FNV özeti. RNG yok.
  - `gün` = gösterildiği gün.
  - En çok 256 öğe (canlı pencere sınırıyla aynı); yazarken ve yüklerken 30 günden eski öğeler atılır.
- **Yazım:** tek yer `boardTell`'in `war` dalı. Canlı pencereye `list.set` yapılan anda aynı öğe `told`'a da yazılır. Yalnız insan sahipler (`isHumanActor`) yazılır; AI'ya görünür bildirim gitmez.
- **Okuma:** yeni dünyada `told` varsa pencere ondan kurulur (inbox ve not kaynaklarıyla birleşik). Yoksa (eski kayıt ya da paket) bugünkü K0 kaynakları aynen kullanılır.
- **Doğrulama:** `boardRestore` içinde:
  - sahip geçerli devlet olmalı;
  - ilan tam sayı olmalı;
  - özet sınırlı metin olmalı;
  - gün `(G.day−30, G.day]` aralığında olmalı;
  - en çok 256 öğe.

  Bozuk öğe sessizce atılır. Eski (K0) yapı yeni kaydı yüklerken `told`'u beyaz listede bulmaz ve atar; davranışı bugünkü gibi olur.
- **SP / MP sahipliği:**
  - Dünya alanıdır, host yetkilidir; uzak insanlar da kapsanır, son 12 sınırı ortadan kalkar.
  - Misafir aynasının beyaz listesine EKLENMEZ: başka oyuncuların uyarı izleri gizli kalır, yeni ağ alanı ya da komutu yok.
  - MP paketi (`save8`) içinde yeni odaya taşınır; `session.notes` kaynağı eski paketler için yedek kalır.
- **Eşdeğerlik ve boyut:**
  - Canlı pencere kalıcı olduğundan N / R / R2 davranışı birebir olur: 29. gün kısılır, 30. gün görünür. Açılmamış kart ve gerçek 30. gün yenilemesi K0 ile aynı kalır. Farklı neden, ilan ya da sahip ayrı anahtardır.
  - Teklif, ödeme, rezerv ve konvoy dokunulmaz; RNG çekilmez.
  - Boyut en çok yaklaşık 6 KB, tipik olarak 20'den az öğe.
  - Save8 baytları yalnız son 30 günde borsa `war` uyarısı olan dünyalarda değişir. K0'la Save8 karşılaştıran borsa eşdeğerlik testlerinde (p59 / p60 equivalence) bu fark beklenen tip (iii) olarak ayrılmalıdır.
- **Reddedilen alternatif:** teklif kaydına durum değişim günü eklemek (`B.fin`) ve olayları yeniden oynatmak. Daha geniş bir değişikliktir, metni (teklif verenin adı) yeniden kurmak gerekir, budanan defter geçmişiyle tam sonuç vermez.
- **Test planı (onaylanırsa):**
  - Tek Node paketi:
    - K0 negatif / aday pozitif;
    - açma, açıp başka kart açma, kaydırma, taşma;
    - 29 / 30 / 31. günler;
    - farklı neden, ilan ve sahip;
    - SP N / R / R2;
    - iki uzak oyuncu, 12'den fazla not, yeni oda;
    - eski kayıt ve paket (alan yok);
    - aynada alan yok;
    - Save8 / RNG.
  - Kısa regresyon: `fed_harita_ticaret_ux0_notice` / `_mp`, `p59_borsa_ilan`, `son_duzeltme_mp_kesif0`.

## 6. Yan bulgu (kapsam dışı, düzeltilmedi)

Açılan (kayıtta `_openNote`) ve kaydırılan (`hidden`) borsa kartı yüklemeden sonra yeniden görünür kart olur. `encodeNote` `hidden`'ı yalnız
event / anomaly / chain için yazar. Bu, yeni uyarı değil, kartın geri dönmesidir. Onaylanan tasarımdan ayrı, küçük bir UI kararı gerektirir.

## 7. Test

| Test | Sonuç |
|---|---|
| `research/son-duzeltme-uyari0/repro.cjs` (K0) | 3 tekrar vakası + 4 kontrol beklendiği gibi |
| `fed_harita_ticaret_ux0_notice_test` | 6/0 |
| `fed_harita_ticaret_ux0_mp_test` | 4/0 |
| `python3 tools/verify-release.py` | DOĞRULANDI (19 dosya, build 96h10p58m2); runtime ve manifest değişmedi |

- **NOT RUN:**
  - aday testi (aday yok);
  - Chromium;
  - fiziksel cihaz, WAN, Render;
  - tam Node taraması;
  - kampanya.
- #120 `visionSync`, #121 `EC_MEMO`, #122 `mark=false` korumasına dokunulmadı (ürün kodu değişmedi).

## 8. Sonraki adım

Kullanıcı §5 tasarımını onaylarsa uygulama tek dosyada (`commerce.js`: `boardTell`, `boardNoticeSeed`, `boardRestore`) yapılır, manifest SHA ve
`verify-release` güncellenir. Onay yoksa durum K0 ile aynı kalır. Parça 4B (mobil HUD), #121 ETA bayatlığı ve mp-core pin zinciri ayrı açık.
