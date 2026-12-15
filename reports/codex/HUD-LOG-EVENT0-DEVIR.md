# HUD-LOG-EVENT.0 devir

Görev `0405764be024c1c095f53ac8ad92e5d4ffb549f4`. K0, PR #127 `a2d3493aefdf215a441c26e25cd712ce56f10e51`. Ürün dalı `codex/stars-hud-log-event0`.

Kapı A geçti. Beş Chromium görünümünde 0 → 1 → 6 üretilen log → 0 akışı, dört görünür log sınırı, saydamlık, fade, gerçek filo ve harita girdisi ölçüldü. K0’da gözlenen 99 px filo kayması adayda 0 px. [Ham ölçümler](evidence/hud-log-event0/A/)

Kapı B ve C açık. Sağ panelden bağımsız event konumu ve gerçek karar vuruşları, kayıttan oda dönüşü ve performans ölçülecek.

Kapı B geçti. 640, 800, 844, 915 ve 1280 px genişliklerde event konumu panel değişiminden sonra aynı. İki görünümde dört gerçek karar ve alt panel sayacı ölçüldü. [Ham ölçümler](evidence/hud-log-event0/B/)

Taslak PR #128, PR #127 dalını hedefliyor. C için negatif kontroller, önceki tarayıcı testleri, iki relay koşusu ve performans karşılaştırması sürüyor.
