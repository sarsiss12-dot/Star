# Filo Hızlı Seçim.0 — Devir

## Kaynak

- Taban `codex/stars-ozel-materyaller-v2`, PR #109, `feccd508c0485a0d2c7318e61f2bdb264a22b409`.
- Geliştirme `codex/stars-filo-hizli-secim0`, ürün ve test commit'i `3154605440ce7d8eda326743a8566fc776cbcb7b`.
- Taslak [PR #110](https://github.com/sarsiss12-dot/Star/pull/110), `codex/stars-ozel-materyaller-v2` tabanına açıldı.
- Arayüz aynı sürüm kimliğini kullanır. Oyun `96h10p58m2`, MP `MP.8.9b57m2`, Save8 v8, MP paket 4, protokol 1.

## Bakım noktaları

- `UI.fleetQuickPin` seçili nesnenin dünyada bulunduğunu, sahibini ve `isArmed` sonucunu doğrular. `UI.fleetQuickSelect` kayıtlı kimliği canlı listeden yeniden doğrular ve sağ paneli `UI.tab('filo')` üzerinden açar. Rota hedefi seçme kipini bırakır. Manuel kamera komutları olağan yoldan kullanılabilir.
- Kısayollar `UI._fleetQuick` içindeki `Map`'te tutulur. Aktif dünya ve oyuncu nesnesi liste kapsamını belirler. Başarılı, aktif misafir aynası yenilemesi kapsamı yeni nesnelere taşır. Yeni oda, galaksi, kayıt yükleme veya sayfa yenileme listeyi sıfırlar. Save8 tohumu ve filo sayaçları farklı oturumlarda tekrar kullanılabildiği için kalıcı tarayıcı depolaması kullanılmadı.
- Liste yenilemesi `UI.tick` ve `UI.refresh` üzerinden çalışır. Geçersiz kimlik kaydı düşer. Filo dizisi, filo sayısı veya sıradaki kimlik değişirse liste bir kez çözülür. Ad ve seçim değişiklikleri mevcut arayüz yüzeyiyle işlenir. Harita mevcut filo çiziminde yalnız seçili kimlik için ek halkayı sınar.
- Misafirin iki eylemi yerel arayüz beyaz listesinde yer alır. Hareket ve diğer oyun emirleri mevcut komut doğrulamasından geçer. Karşılaştırma ve tekrarlama komutları kanıt dizinindedir. [Sonuç](FILO-HIZLI-SECIM0-SONUC.md) · [Tekrar komutları](evidence/filo-hizli-secim0/README.md)

## Sıradaki işler

1. `SAVAŞ-MÜTTEFİK-ROTA.0` için önce savaş ilanı öncesi rota ve erişim uyarısını, ilan sonrasında düşman erişimini ve müttefikin gerçek katılımını aynı fikstürde ölç.
2. `İNŞAAT-ALTYAPI-KÜLTÜR-HAZIRLIK.0` için mevcut yıldız kapısı, hiper röle, habitat ve yedi materyalin çıkarma yollarını envanterle. Aynı yatağın koloni ve yörünge tesisi tarafından iki kez üretilmemesi ayrı kabul koşuludur.
3. `KÜLTÜR-MEDENİYET-V3` uygulamasını hazırlık görevlerinin ardından 13 tasarım belgesine dayandır. [Özel Materyaller V2](OZEL-MATERYALLER-V2-SONUC.md)
