# TEKNİK-KABUL.0 · Paket 7 — devir

- Görev: `claude/stars-teknik-kabul0-gorev` @ `47f68897` (`TEKNIK-KABUL0.md`). K0: PR #118 `3bd83503`. Dal `claude/stars-teknik-kabul0`,
  taslak PR hedefi `claude/stars-habitat-kultur-hazirlik0`. Sonuç: `TEKNIK-KABUL0-SONUC.md`, kanıt `evidence/teknik-kabul0/`.
- Kimlik değişmedi: 96h10p58m2, Save8 v8, MP paket 4, protokol 1; manifest yalnız SHA, ZIP / yayın / Render yok. Yeni kalıcı alan,
  ağ komutu, protokol yok. Main, ücretli iş, Paket 8: dokunulmadı.

## Kapı durumu

| Kapı | Commit | Durum |
|---|---|---|
| A1 tehdit → mods, gündem sırası | `9735c059` | `teknik_kabul0_a1` 5/0 (K0 1/4) |
| B12 sensör +3, B11 röle hattı | `daa6bdf9` | `teknik_kabul0_b12` 5/0, `_b11` 5/0 (K0 0/5, 0/5) |
| B Chromium | `e646c601` | `browser-teknik-kabul0-sp.cjs` 4/0 (K0 0/4), HK SP 32/0 |
| A2 RNG + kampanya aracı | `26da0de4` | `teknik_kabul0_a2` 3/0 |
| A3/A15 MP matrisi | `c6dc51ee` | host + 2, 100/9 ve 500/16, 13 senaryo 0 kalan |
| C9 / C9b AI kapı planı | `a906c52d`, `b40a47d6` | `teknik_kabul0_c9` 6/0 (K0 2/4) |
| A3 kriz doğuşu eşdeğerliği | `04c298d0` | `teknik_kabul0_a3` 4/0 (K0 1/3); son çalışma zamanı değişikliği |
| D Node | `92a6f464` | 320 / 7325 / 56 (K0 314 / 7296 / 57; kalan küme aynı) |
| Rapor / kanıt | teslim commit'i | perf, kampanya, plan yeniden sayımı |

15 madde: PASS 1, 2, 3 (tarayıcı), 5, 6, 9, 11, 12, 13 (emülasyon), 15 (tarayıcı) · KISMEN 4, 7, 8, 10, 14. 48 maddelik plan:
40 PASS / 7 koşullu / 1 açık (ayrıntı SONUC §10).

## Komutlar

```sh
node tests/teknik_kabul0_{a1,a2,a3,b11,b12,c9}_test.js            # K0 için STARS_ROOT=<K0 kök>
node tests/browser-teknik-kabul0-sp.cjs                           # STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium
MP8_SCEN=HK node tests/browser-mp8.cjs                            # MP8_HK500=1 ile 500/16; R, N, UA, CT, CTT, FH, FQ, DA, DB aynı çatı
node research/teknik-kabul0/nrr.cjs <kök> <çıkış.jsonl> 360 120 <kayıtlar...>   # N / R / R2
node research/teknik-kabul0/yukleme-kimlik.cjs <kök> <kayıt> <yarım gün>        # her yarım günde yükle → kaydet kimliği
node research/teknik-kabul0/kampanya.cjs ...                      # doğal kampanya (OBS=0 sarmalayıcısız); tablo kampanya-tablo.cjs
node research/ticaret-teslim-degeri0/perf-abba.cjs <K0> <aday> <kayıt>         # tek ilk ay ABBA (N=, OUT=)
node research/teknik-kabul0/perf-pencere.cjs ...                  # ardışık W ay ABBA
node reports/codex/evidence/fed-harita-ticaret-ux0/SON/perf/publish-abba.cjs <K0> <aday> <ulu|s500> 16 30
node research/teknik-kabul0/publish-esit.cjs <kökA> <kökB> <ulu|s500> [yayın]   # yayın çıktısı bayt eşitliği
node research/perf1/scripts/browser-frames.cjs <kök> <kayıt.sav> <çıkış.json> 8
```

## Ölçüm notları (sonraki oturum)

1. **Yayın ABBA'da yuva sapması.** `publish-abba.cjs` aday bağlamını ikinci kurar; ikinci bağlam koddan bağımsız ~%4–5 yavaş çıkabilir
   (100/9'da kökler yer değiştirince K0 yavaş). Karar için kökleri yer değiştirerek de koş ve `publish-esit.cjs` ile iş eşitliğini göster.
2. **Eski kural kaydı ilk ay.** Kural değiştiren pakette olgun kaydın ilk ayı birikmiş kararları bir kez açabilir. Kalıcı durumu
   `perf-pencere.cjs` ve aday kuralıyla kaydedilmiş doğal kayıtlarla ölç.
3. **A3 kalıbı.** Ay ortasında doğan / değişen devletin türetilmiş alanları (mods, gelir, lüks, araştırma kaydı, savaşla kapanan
   antlaşmalar) yüklemenin kurduğu biçimde yazılmalı; aksi hâlde N ↔ R ayrışır. Yeni durum geçişi eklerken
   `research/teknik-kabul0/yukleme-kimlik.cjs` ile her yarım günde yükle → kaydet kimliğini koş.
4. Tam Node koşusu `tests/audit-95d`, `tests/audit96e1`, `tests/navy-95a-after-*.json` dosyalarını yeniden yazar, `tests/audit96g2`
   üretir: commit öncesi geri al / sil.
5. MP testi koşarken çalışma zamanı dosyasını düzenleme (relay `integrity` özeti başta hesaplanır).

## Fiziksel Android elle kontrol listesi (NOT RUN — kullanıcı için)

Yatay, gerçek dokunma, mümkünse host + 2 telefon (yerel ağ ve mobil veri ayrı):
1. KATMANLAR → "Röle hatları" aç / kapa; iki ucu kendi rölesi olan doğrudan hat turkuaz kesik çizgi, tek uçlu / inşadaki röle çizilmez;
   uzak / orta / yakın zoom.
2. Sensör Dizisi kurulu sistemden 4 sıçrama görüş (teknolojisiz); diğer kolonilerin menzili değişmez; bulutsuda yalnız kendi sistemi.
3. 800×360 / 844×390 / 915×412 benzeri ekranlarda olay grubu, filo çubuğu, KATMANLAR menüsü çakışmasız; ölçek 80–125.
4. MP: misafir kopar / döner, sayfa yenilenir, kayıt → yeni oda; aynı devlet, bekleyen filo / üretim / konvoy tek uygulanır, yeni emir
   tek tahsil; misafirde röle hattı katmanı görünür.
5. 100 / 500 sistemde 10+ dakika oyun: takılma, ısınma, kare düşüşü notu.

## Açık işler

G.vis anlık görüntü sınıfı (iii karar ister), geçici güç önbellek damgası, eski kural kaydı ilk ay CPU sıçraması (iii), #114 C36 yayın
maliyeti, doğal ≥100 ticaret / Gaia / yapı savunmalı fetih gözlenmedi, `browser-mobile-hud0` (K0'da da), fiziksel Android / WAN / LAN /
Render NOT RUN. **Paket 8 (sohbet) başlatılmadı**; Paket 9 Kültür V3 habitat kapısını (`economy.js habitatAccess`) açacak.
