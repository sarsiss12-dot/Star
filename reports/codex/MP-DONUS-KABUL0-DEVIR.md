# MP-DÖNÜŞ-KABUL.0 devir

Sonuç: [MP-DONUS-KABUL0-SONUC.md](MP-DONUS-KABUL0-SONUC.md).

- **Dal:** `claude/stars-mp-donus-kabul0`. Taslak PR görev dalını hedefler (`claude/stars-mp-donus-kabul0-gorev` @ `e747d03`).
- **Ürün tabanı:** PR #100 `89eda71`.
- **Ürün kodu değişmedi.** Kimlik aynı: 96h10p58 / MP.8.9b57, Save8 v8, paket 4, protokol 1. ZIP yok; manifest değişmedi.

## Ne var

- **`tests/browser-mp8.cjs` — yeni bayraklar:**
  - `MP8_SCEN=DA`: Kapı A, aynı oda (A1–A7).
  - `MP8_SCEN=DB`: Kapı B, Save8 → yeni oda (B1–B7).
  - Varsayılan `ulu` 100 sistem / 9 AI / tohum 11. `MP8_DK500=1` ile `s500` 500 sistem / 16 AI / tohum 404.
  - `MP8_DK_A6_MIN` A6 oturum süresi (dk; varsayılan 3).
- **`tests/helpers/mp-donus-kabul0-ortak.cjs`:** salt okunur ölçüm.
  - `hostLog`: komut ve yanıt kaydı. Kanca `MP1Host.host.onMessage` üzerindedir; `HANDLERS` dondurulmuş bir tablo, sarmak sessizce etkisiz kalır.
  - `trace`, `shipTap` (gerçek tersane dokunuşu + tek ödeme), `shipResend` (host `result` düşürülür, aynı `cid`), `fleetMove`.
- **`mp-donus-kabul0-a.cjs` / `-b.cjs`:** senaryo gövdeleri. Kanıt `dk-a.json` / `dk-b.json`:
  - `rows`: satır başına ölçüm.
  - `trace`: rev ve duraklama izi.
  - `prep`: doğal / sentetik hazırlık.
  - `b1`–`b7`.
- **K0 fikstür düzeltmesi:** N3, N8 ve R1 C → B'ye anlık mineral / enerji veriyordu. P59 R1'den beri insan ↔ insan anlık normal mal reddedilir (`rules:quote`). Teklif Etki'ye çevrildi; beklentiler aynı.

## Dikkat

- **Misafir bakışı.** Misafir arayüzündeki devlet kimlikleri misafir bakışındadır (kendisi = `G.p.id` = 0). `UI.boardRows()` ve ayna verisini gerçek `empireId` ile karşılaştırma; host verisini host'tan oku.
- **Misafirin ilan defteri** `G.market` değil; host görünümü `UI.boardRows()` (`mv().board`).
- **Ayna haberi** `MP6Stars.S.mirror.news.records` (nesne, dizi değil).
- **Yeni oda.** Save8 → yeni odada ayna rev'i 1'den başlar. Karşılaştırmayı host `players[].mirrorRev` ile yap, eski odanın rev'iyle değil.
- **Save8 gidiş-dönüş SHA'sı eşit değildir** (geçici önbellek ve türetilmiş gelir alanları; `save8-gidis-donus-fark.json`). B7 yalnız gün, RNG ve ilan birebirliğini iddia eder; P62 genel eşdeğerlik açık.
- **A6 karar duraklaması.** Host'ta açık karar penceresi `pause.reason:'decision'` ile hızı 1'e sınırlar. Bu desync değildir; izde ayrı sütun.
- **A5 metni.** Sahte jetonla gelen cihaz koltuk alamaz, ama "başka sekmede bağlı" (`seat-elsewhere`, relay `4005`) metnini görür. Ürün düzeltmesi yapılmadı; istenirse ayrı küçük iş.

## Komutlar

```sh
export STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium
MP8_SCEN=DA STARS_OUTPUT=<dizin> node tests/browser-mp8.cjs
MP8_SCEN=DB STARS_OUTPUT=<dizin> node tests/browser-mp8.cjs
MP8_SCEN=DA MP8_DK500=1 MP8_DK_A6_MIN=15 STARS_OUTPUT=<dizin> node tests/browser-mp8.cjs
MP8_SCEN=DB MP8_DK500=1 STARS_OUTPUT=<dizin> node tests/browser-mp8.cjs
```

- **Süreler** (test gövdeleri toplamı, `mp8-*.json results[].ms`; tarayıcı açılışı hariç): 100/9'da DA ≈ 4,7 dk (A6 3 dk dahil), DB ≈ 0,7 dk. 500/16'da DA ≈ 16,8 dk (A6 15 dk), DB ≈ 0,7 dk.
- **Sıra:** Chromium koşuları sırayla.

## Açık

- **Saha NOT RUN:** fiziksel Android, gerçek PWA askısı, LAN, internet, Render. Elle liste için sonuç §10.
- **Saha belirtisi** (harita donması / filo gitmiyor / kart gelmiyor) yeniden üretilemedi: SAHA BEKLİYOR.
- **Önceki işlerden açık kalanlar:** P62 Save8 eşdeğerliği, PR #97 CPU, misafir "Uygun rota yok" önizlemesi.
