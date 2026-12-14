# C5–C6 doğal ölçüm özeti (K0 cd082eb0 ↔ aday 4c31eb24 / C6; araç `research/habitat-kultur-hazirlik0/c-dogal.cjs`)

Aynı başlangıç / ayar, gerçek normal AI; kaynak, teknoloji ya da olay enjekte edilmedi. `starts` = dönem içinde başlayan inşaat,
`lone` = iki uçlu bacağı olmayan (bonus vermeyen) röle, `pairs` = iki uçlu kapı çifti, `relayLeg` = röle bacağında geçen filo bacak-günü.

| Kayıt | Ay | K0 röle başl. / yalnız | Aday röle başl. / yalnız | K0 kapı | Aday kapı | Aday röle bacağı | Çift |
|---|---|---|---|---|---|---|---|
| doğal 100/9 s11 | 180 | 4 / 4 | 0 / 0 | 0 | 0 | 0 | 0 |
| doğal 100/9 s404 | 180 | 2 / 2 (+1 yalnız kapı) | 0 / 0 | 1 (yalnız) | 0 | 0 | 0 |
| doğal 100/9 s123 | 180 | 3 / 2 | 1 / 1 | 0 | 0 | 0 | 0 |
| doğal 500/16 s404 | 72 | 0 | 0 | 0 | 0 | 0 | 0 (ilk fark yok) |
| olgun ulu-11 (ay 199) | 48 | 7 / 3 | 4 / 3 | 0 | 0 | 139,5 | 0 |
| olgun ulu-404 (ay 173) | 48 | 4 / 1 | 3 / 0 | 0 | 0 | 157 | 0 |
| olgun s500-404 (ay 240) | 24 | 1 / 5 | 2 / 5 | 0 | 0 | 0 | 0 |

Sonuç: aday doğal oyunda faydasız (tek uçlu) röle ve yalnız kapı yatırımını büyük ölçüde keser (doğal 100/9: K0 9 röle + 1 kapı,
aday 1 röle). Olgun kayıtlarda mevcut iki uçlu bacaklar gerçek filo kullanımı alır (139,5 / 157 bacak-günü). Doğal oyunda AI'nın
yeni bir İKİ UÇLU röle çifti ya da kapı çifti kurduğu gözlenmedi → C6 doğal kullanım KISMEN (kontrollü testte gerçek iki inşaat ve
geçiş PASS). Ham çıktılar `*.txt` / `*.json`.
