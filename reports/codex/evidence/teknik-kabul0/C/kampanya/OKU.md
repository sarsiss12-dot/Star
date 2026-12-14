# C — doğal uzun kampanyalar (madde 5–10, 14)

Hepsi DOĞAL: yeni oyun `setupGame({...CFG,seed,size,aiCount,strategic:true})`, oyuncu pasif (otomasyon varsayılanı), gerçek gün adımı.
Kontrollü fikstür sonucu buraya karışmaz (kontrollü kanıtlar `../c9/`, testler `tests/teknik_kabul0_*`).

Araç: `research/teknik-kabul0/kampanya.cjs <kök> <tohum:boyut:ai | kayıt> <ay> <çıkış.json> <ara kayıt dizini>`, tablo
`kampanya-tablo.cjs`. Gözlemci yalnız okur (sarmalayıcı asıl işlevi aynı argümanla çağırır); `pilot2-on/off.json`: 404/ulu/9
24 ay gözlemci açık/kapalı her ay Save8 SHA + RND_STATE eşit.

Kökler (sabit worktree):
- K0 `3bd83503` → `k100b-*` (sözleşme izli araçla yeniden), `k500-*`.
- Nihai aday `b40a47d6` (C9 + C9b) → `f100-*`, `f500-*`; 500 tohum 123 / 404 ay 240 → 300 devam `g500-*`.
- Ara kollar (karşılaştırma için): `a500-*` = B12/B11 adayı e646c601 (C9 öncesi), `d500-*` / `e500-*` = C9 sonrası,
  C9b öncesi a906c52d (e = 240 → 300 devam).

Dosyalar: `<kol>.json` (her ay Save8 SHA:RND_STATE izi, her 60 ayda özet), `kayit/` son ara kayıtlar (.sav.gz), `log/`,
`tablo-100.md`, `tablo-500.md`, `tablo-500-devam.md`, `sv/` savunma gözlemi (`research/teknik-kabul0/savunma.cjs`; `p0/p1` =
gözlemci kapalı/açık 6 ay eşitliği).

Notlar:
- `k100b-11` ay 235'te bitti: pasif oyuncunun son kolonisi düştü (`G.over`); hedef süre tamamlanmış sayılmaz. Nihai aday `f100-11`
  aynı tohumda 240 ayı tamamladı (kural farkı, iii).
- K0 ↔ nihai ilk Save8 farkı (iii, kasıtlı kural farkı: B12 sensör +3, A1 tehdit → mods, C9/C9b): 100/9 ay 57 / 67 / 55,
  500/16 ay 100 / 65 / 20 (tohum 11 / 404 / 123).
