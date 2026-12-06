# AI-OTOMATİK-AMBARGO-ÖLÇÜM.0 devri

Yalnız teşhis. Sabit kökler: K1 PR #97 `3023a490eecfef0fde670ca1cef1a2f290414f7d` (5 sıçrama, birincil), K0 PR #96 `56a3805baad6222702774b8ae91f072d4f48978b` (3 sıçrama). Görev dalı `claude/stars-ai-ambargo-olcum0-gorev` @ `cb604ad` (yazılmadı); araştırma dalı `claude/stars-ai-ambargo-olcum0`, taslak PR görev dalına. Sürüm kimliği değişmedi: 96h10p58 / MP.8.9b57, Save8 v8, MP paket 4, protokol 1. Oyun kodu, test, manifest, ZIP, main, Render değişmedi. [Sonuç](AI-OTOMATIK-AMBARGO-OLCUM0-SONUC.md)

## Ana bulgular (ayrıntı sonuç raporunda)

- Kriz dışı ilk AI ambargosu uygun AI-çift-ayı başına binde 4,7–6,3 (100/9 ve 500/16, K0 ve K1 aynı bant). Kriz sonrası 500/16'da binde 18–25; bunun %70–76'sı `crisisDiplomacyTick` rastgele kaldırmasından tam 30 gün sonra aynı çifte yeniden yazılan ambargo.
- Otomatik misilleme hedefin eşiğini sormaz: açık her ilk kararda %100; misillemecilerin %51–81'i kendi eşiğinin üstünde, medyan ömür 30 gün; başlatıcıya `yaptirim` anısı + rel −12 bırakır.
- 1.953 ilk kararın yalnız 14'ü çalışan ticarete denk geldi; ambargocunun gözlenen kendi ithalat kaybı 90 günde 1–2 sevkiyat. Ağ / lüks düşüşü ölçüldü ama nedensel payı ayrıştırılamadı.
- İzin kaydı ambargoda silinmez, iki yön temizlenince `portRight` döner; pakt iki yönde kırılır ve kendiliğinden dönmez. Doğal geri dönüşte engel kalkmadan kurulan paktların tamamı Ambargo Kaçakçılığı hattı altında; temizlik → pakt medyan 60 gün (500/16). Doğal veride ambargoya giren hiçbir çiftte geçerli `portTransit` yoktu.

## Komutlar

Kökler: `git archive 3023a49 | tar -x -C <K1>`, `git archive 56a3805 | tar -x -C <K0>` (sabit kopya; çalışma ağacına bağ değil).

- Kontrollü iki devlet deneyi (mekanik doğruluk, doğal oran değil): `node research/ai-otomatik-ambargo-olcum0/ikili.cjs <kök> <çıkış.json> [ulu] [9] [11,23,42,123,404]`; özet `node research/ai-otomatik-ambargo-olcum0/ikili-ozet.cjs <çıkış.json> K1`.
- Doğal kampanya (tek koşu): `node research/ai-otomatik-ambargo-olcum0/kampanya.cjs <kök> <boyut> <ai> <tohum> <ay> <çıkış.json> [obs|bare]` — her ay sonu Save8 SHA-256 (ilk 24 hex) + RNG + CPU; `obs` gözlemciyi (`gozlem.js`) yükler. Toplu: `JOBS=4 research/ai-otomatik-ambargo-olcum0/kampanya.sh <çıkış dizini> "K1 <K1> s500 16 42 240 obs" …` (dosya adı `<kol>-<boyut>-<ai>-<tohum>-<kip>[-etiket].json`).
- Analiz: `node research/ai-otomatik-ambargo-olcum0/analiz.cjs <kampanya dizini> <analiz.json>`; tablolar T1–T7 `node research/ai-otomatik-ambargo-olcum0/ozet.cjs <analiz.json>`; pakt / teslim geri dönüş yolu `node research/ai-otomatik-ambargo-olcum0/pakt-kacakcilik.cjs <analiz.json> <kampanya dizini>`.
- Eşdeğerlik: `node research/ai-otomatik-ambargo-olcum0/esdeger.cjs <kampanya dizini> <eşdeğerlik dizini> <çıkış.json>` — `*-bare.json` ↔ `*-obs.json` ay ay Save8 / RNG; `*-obs-rr.json` ↔ `*-obs.json` ay ay + olay günlükleri SHA.
- K0 ↔ K1 ilk 4–5 sıçrama tetiği: önceki fazın aracı `TMPDIR=<geçici> EQ_SIZE=ulu EQ_AI=9 EQ_SEEDS=11,23,42,123,404 EQ_MONTHS=26 node research/ticaret-menzil-3ten5e0/esdeger.cjs <K0> <K1> <json>` (500/16 için `EQ_SIZE=s500 EQ_AI=16 EQ_MONTHS=40`).

## Tuzaklar

- `runtime({processGlobal:true})` süreç başına tek dünya; aynı süreçte ikinci dünya için `runtime({root})`.
- Gözlemci yan etkili okuyuculardan kaçınır: `personaOf` `_pers/_persAt` önbelleğini, `pariahMap` `c.pariahs`'ı yazar → `gozlem.js` salt okunur kopyaları kullanır (`persKey`, `pariahRO`, `embargoOnRO`, `tradeBlockedRO`). Yeni okuma eklerken bu işlevleri çağırma; eşdeğerliği `esdeger.cjs` ile yeniden doğrula.
- Misilleme aynı `embargoTick` içinde kendi kaldırma eşiğiyle kalkabilir (hedef id > başlatıcı id): ay sonu durumundan “misilleme yok” sonucu çıkarma; olay günlüğünü kullan.
- Engel kalkmadan kurulan pakt neredeyse her zaman kaçakçılık hattı altındadır (`tradeBlocked=false`, bayraklar 1, `portRight` yine false). “Pakt döndü” ile “ambargo temizlendi”yi karıştırma.
- 500/16 kriz (ay 167–184) sonrası sayılar `CRISIS_LIFT` → 30 gün sonra yeniden ambargo döngüsüyle şişer; kriz dışı oranı ayrı oku (T2b).
- K0 ve K1 ilk ayrışma ayından sonra farklı dünyalardır (100/9: ay 7–26, 500/16: ay 11–40); ham K0/K1 farkını menzil etkisi diye sunma.

## Açık kalanlar

- Tasarım seçenekleri (misillemeye hedef eşiği, paktın kalkışta dönmesi / `trade-existing` istisnası, kriz kaldırması sonrası 30 günlük döngü, kaçakçılıkta `portRight` tutarsızlığı) yalnız raporlandı; uygulanmadı, karar kullanıcıda.
- Ambargocunun ağ / lüks kaybının nedensel payı (D KISMEN); Ambargo Kaçakçılığı operasyonlarının kim tarafından açıldığı sayılmadı.
- Tam Node / Chromium, fiziksel Android, gerçek internet, canlı Render NOT RUN (salt okunur görev). PR #97 CPU riskleri ve genel Save8 kesintisiz eşdeğerlik engeli açık.

[Ham kanıtlar](evidence/ai-otomatik-ambargo-olcum0/)
