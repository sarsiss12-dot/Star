# P62-TAKİP-KAYIT-SAVAŞ-CPU.0 devir

## Başlangıç ve yayın kararı

Görev başı `af964e5d09721182dad8e1529429d788d9c0ca49`. K1 ürün ve kanıt başı `15ebc90534e38fa5b2396569e0cedd9b27319388`. Ölçülen K1 çalışma zamanı `8407f345edc31bca2ecc1f527ddde122f6766670` ve eşdeğer ürün commit'i `38511a77e8840d672fb2a7c83f7047a9373a1c20`. Tam kök kimlikleri ve dal başı GitHub'da doğrulanabilir. [Kök listesi](evidence/p62-takip-kayit-savas-cpu0/kokler.txt) · [Taslak PR #94](https://github.com/sarsiss12-dot/Star/pull/94)

K1 yayın bloğu açık. Gün 5.430'da gerçek enerji ve Etki stok farkı var. Yükleyici ticaret ve lüks durumunu, kesintisiz oyunun kullandığı aylık anlık görüntüden önce yeniliyor. İşaretlenen karar, geçerli Save8'de bir sonraki simülasyon adımına hangi alanların yetkili girdi olacağı. İki vasal girişiminden doğan Konsey cezası ayrı karar. 500/42 kesintisiz zincir doğrulandı. 64 ilanlı p95 kabulü ölçümler farklı yönlere gittiği için açık. Karar notu uygulanabilir seçeneklerin sınırlarını ve kabul testlerini içeriyor. [Sonuç](P62-TAKIP-KAYIT-SAVAS-CPU0-SONUC.md) · [Karar notu](P62-TAKIP-KAYIT-SAVAS-CPU0-KARAR-NOTU.md)

## Tekrar üretim

Komutlar depo kökünden, Node v24.22.1 ile. Köklere sabit commit'teki 16 JavaScript dosyası çıkarılır. Arşiv ve simülasyon çıktıları ayrı geçici dizine yazılır.

```bash
set -euo pipefail
out=$(mktemp -d)
suite=research/p62-takip-kayit-savas-cpu0
prior=reports/codex/evidence/p62-konsey-dar-kabul0/savas-kesiti
evidence=reports/codex/evidence/p62-takip-kayit-savas-cpu0
files=(ai.js archive-ui.js audio.js combat.js commerce-ui.js commerce.js construction.js
       diplomacy.js economic-ledger.js economy-ui.js economy.js inbox.js main.js map.js news.js ui.js)
frozen="$prior/s500-42-180.save.gz"
for arm in k0 k1 k2; do
  sha=$(awk -v arm="$arm" '$1==arm {print $2}' "$evidence/kokler.txt")
  root="$out/roots/$arm"
  mkdir -p "$root"
  git archive "$sha" -- "${files[@]}" | tar -xf - -C "$root"
  for spec in 'N n 240' 'N-bare n-bare 205' 'H h 205'; do
    read -r mode suffix horizon <<< "$spec"
    node "$suite/iz.cjs" "$root" "$sha" "$mode" "$out/iz/$arm-$suffix" "$horizon"
  done
  for spec in 'R r' 'R-bare r-bare'; do
    read -r mode suffix <<< "$spec"
    node "$suite/iz.cjs" "$root" "$sha" "$mode" "$out/iz/$arm-$suffix" 205 "$out/iz/$arm-n/180.save.gz"
  done
  node "$suite/iz.cjs" "$root" "$sha" R "$out/iz/$arm-common" 205 "$frozen"
done
node "$suite/yukleme.cjs" "$frozen" "$out/yukleme.json" "$out/roots/"{k0,k1,k2}
k1=$(awk '$1=="k1" {print $2}' "$evidence/kokler.txt")
node "$suite/iz.cjs" "$out/roots/k1" "$k1" R-bare "$out/iz/k1-common-bare" 205 "$frozen"
node "$suite/iz.cjs" "$out/roots/k1" "$k1" R "$out/iz/k1-common-r2" 205 "$out/iz/k1-common/180-load.save.gz"
```

`N` gözlemcili ve disk kesitli kesintisiz oyun, `N-bare` gözlemcisiz ve disk kesiti yazmayan kesintisiz oyun. İki kol da salt okunur SHA ölçümünü yapar. `H` aynı süreçte Save8'i geri yükler. `R` yeni süreçte açar. `R-bare` gözlemcisiz R. İlk mikro iz gün 5.400–5.402 ve ikinci mikro iz 6.059–6.120,5 aralığını kapsar. Negatif kontrol beklenen çıkış kodu 1 ve gün 5.430 enerji farkını yazmalı.

```bash
semantic_status=0
PYTHONDONTWRITEBYTECODE=1 python "$suite/semantik-kontrol.py" "$out/iz" || semantic_status=$?
test "$semantic_status" -eq 1
# CPU koşusunu önceki simülasyonlar bittikten sonra ayrı çalıştır.
bash "$suite/perf.sh" "$out/roots" "$out/perf"
PYTHONDONTWRITEBYTECODE=1 python "$suite/ozet.py" "$out/iz" "$out/perf/abba-x.json" "$out/perf/abba-y.json" > "$out/ozet.json"
PYTHONDONTWRITEBYTECODE=1 python "$suite/kesitler.py" "$out/iz" > "$out/enerji-kesitleri.tsv"
python tools/verify-release.py
```

CPU girdileri önceki P61/P62 arşivlerinden açılır ve doğrulanabilir SHA'ları ortam günlüğüne yazılır. `ozet.py` bu turdaki arşivlenmiş `.json.gz` CPU dosyalarını da okuyabilir. Hedefli Node paketleri ham günlük adlarıyla ve sonuç raporunda listelendi. P60/P59 eşdeğerliği yerel sabit kökü kullanır. [Girdiler ve CPU günlükleri](evidence/p62-takip-kayit-savas-cpu0/perf/) · [Hedefli testler](evidence/p62-takip-kayit-savas-cpu0/tests/)
