# SAVE8-İLİŞKİ-NaN.0 — Devir

Çalışma dalı `codex/stars-save8-iliski-nan0`, [taslak PR #108](https://github.com/sarsiss12-dot/Star/pull/108). Ürün commit'i `c198ff55c07775777d1a3a93819ae06eec5243ec`. K0 `2b36e7229e93c778900ca1d3aaa6fb055467953a`. Kabul durumunun ve bilinen diğer Save8 açıklarının kaydı [sonuç raporunda](SAVE8-ILISKI-NAN0-SONUC.md).

## Yeniden üretim

Aşağıdaki komutlar çalışma dalında, repo kökünden çalışır. `K0` ayrı çalışma ağacını, `K` kanıtlar için boş geçici dizini gösterir.

```bash
git worktree add --detach ../Star-save8-iliski-k0 2b36e7229e93c778900ca1d3aaa6fb055467953a
K0=$(realpath ../Star-save8-iliski-k0)
K=$(mktemp -d)
IZ=1 KESIT="$K/k0" node research/save8-iliski-nan0/dogal.cjs "$K0" ulu 9 11 240 "$K/k0-iz.json"
node research/save8-iliski-nan0/dogal.cjs "$K0" ulu 9 11 240 "$K/k0-yalin.json"
IZ=1 KESIT="$K/aday" node research/save8-iliski-nan0/dogal.cjs "$PWD" ulu 9 11 240 "$K/aday-iz.json"
node research/save8-iliski-nan0/kapsam.cjs "$K" > "$K/kapsam.json"
STARS_CONTROL_ROOT="$K0" node tests/save8_iliski_nan0_test.js
STARS_ROOT="$K0" STARS_CONTROL_ROOT="$K0" node tests/save8_iliski_nan0_test.js
python3 tools/verify-release.py
```

İkinci hedefli Node komutu K0'da beklenen başarısızlığı üretir. C2 doğrulanmadan geniş koşu başlatılmadı. Kaynak ve araştırma araçları Save8 biçimi, MP paketi/protokolü ve sürüm kimliğini korur. Canlı yayın için ayrı karar gerekir.
