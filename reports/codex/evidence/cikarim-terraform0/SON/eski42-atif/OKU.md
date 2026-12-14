# Eski 42 kayıt — 30 gün sonu Save8 farkının atfı

- Aday ↔ #116 (`../eski42.log`): 42/42 yükleme, RNG, stok, ikinci yükleme kararlılığı, otoriter bölüm eşit; 30 gün sonu RNG 42/42 eşit,
  Save8 22 kayıtta farklı.
- A+B kökü (`bf258e55`) ↔ #116 aynı 22 kayıt: 22/22 eşit → fark yalnız C kapısından (`AB-koku-vs-K0.log`).
- Yalnız C16 kökü (aday, `ai.js` A+B'den) ↔ A+B: 16 kayıt farklı; bunların hepsinde yüklemede yabancı sistemde eski kurucu değeri var
  (`eski-kurucu-yapi-sayisi.log`, `research/cikarim-terraform0/eski-kurucu-say.cjs`) → C16 sızıntı kesimi (`yalniz-C16-vs-AB.log`).
- Yalnız C16 ↔ tam aday: 10 kayıtta C17 de etkili (AI kendi sisteminde sensör seçmiyor); 6 kayıt (eski kurucu yapısı 0: mp86
  capture/profile-host, mp88 ×4) yalnız C17 (`yalniz-C16-vs-aday.log`).
- Bilinçli kural değişimi; göç yok, yükleme baytı ve otoriter bölüm aynı.
