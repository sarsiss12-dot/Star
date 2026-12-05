# SAVE8-A-UYGULANABİLİRLİK.0 devir

Başlangıç PR #94 `c40ae86a2ef757774f0a09fa3b4852124cea47ed`. Görev tabanı `2753e587ac569e5fd6a71bb757a571798f5db227`. Rapor PR’ı `codex/stars-save8-a-uygulanabilirlik0` → `codex/stars-save8-a-uygulanabilirlik0-gorev`. Uzak ref ve PR #94 başlangıç SHA'sı eşleşti. [Sabit görev](../../SAVE8-A-UYGULANABILIRLIK0.md) · [Başlangıç PR #94](https://github.com/sarsiss12-dot/Star/pull/94)

## Karar ve açık nokta

**HAYIR, BELİRLİ OTORİTER VERİ EKSİK.** 500/42’deki lüks/mod etkisi ve ilk gelir farkı için alanların çoğu v8’de mevcut. `sys[]._reach` son uygulanmış örneği dosyada yok ve normal oyun bu örneği bazı rota, yapı ve ikmal kararlarında okuyor. Güncel odak/topolojiden hesaplanan yarıçap, son uygulanmış yarıçapı garanti etmiyor. Sayısal geometri analizi gerçek arşiv koordinatlarına dayanıyor, tam bir A uygulaması veya yeni motor koşusu değil. A/B/C **UYGULANMADI**. P62 K1 yayın **BLOKE**. [Sonuç](SAVE8-A-UYGULANABILIRLIK0-SONUC.md) · [Geometri](evidence/save8-a-uygulanabilirlik0/sinir-geometrisi.json)

Bir sonraki tasarım kararına taşınacak ayrım, mevcut kayıttan doğrulanabilen ekonomik anlık görüntü ile korunması gereken fakat dosyada bulunmayan dönemsel simülasyon girdisi. Önerilecek karar, eski kayıt için güvenli varsayılanı ve hangi koşullarda N/R eşdeğerliği iddia edilebileceğini açıkça tanımlamalı. Vasal katılım veya savaş cezası değişikliği bu konuya dahil değildir.

## Tekrar komutları

Aşağıdaki mevcut araştırma aracı, oyun dosyalarını ve girdileri değiştirmeden normal yükleyiciyi çalıştırır. K0, K1, K2 ayrı sabit kökler. Veriler çıktı olarak geçici dizine yazılır. GitHub'a yalnız Türkçe raporlar ve salt okunur özetler gönderildi.

```bash
set -euo pipefail
out=$(mktemp -d)
p62=reports/codex/evidence/p62-konsey-dar-kabul0
p61=reports/codex/evidence/p61-konsey-borsa-oncelik0/perf/girdi
prior=reports/codex/evidence/p62-takip-kayit-savas-cpu0
suite=research/p62-takip-kayit-savas-cpu0
files=(ai.js archive-ui.js audio.js combat.js commerce-ui.js commerce.js construction.js
       diplomacy.js economic-ledger.js economy-ui.js economy.js inbox.js main.js map.js news.js ui.js)
roots=()
for arm in k0 k1 k2; do
  mkdir -p "$out/$arm"
  sha=$(awk -v arm="$arm" '$1==arm {print $2}' "$prior/kokler.txt")
  git archive "$sha" -- "${files[@]}" | tar -xf - -C "$out/$arm"
  roots+=("$out/$arm")
done
node "$suite/yukleme.cjs" "$p62/savas-kesiti/s500-42-180.save.gz" "$out/k1-42.json" "${roots[@]}"
for input in "$p62/kayit/"*.save.gz "$p61/s500-123-m180-dogal-p60.save.gz" \
             "$p61/s500-123-60.save.gz" "$p61/s500-123-m180-64.save.gz" \
             tests/fixtures/96h10/seed11-month173-in-transit.save "$prior/iz/k1-n/day-6030.save.gz"; do
  node "$suite/yukleme.cjs" "$input" "$out/$(basename "$input" .gz).json" "$out/k1"
done
status=0
PYTHONDONTWRITEBYTECODE=1 python "$suite/semantik-kontrol.py" "$prior/iz" || status=$?
test "$status" -eq 1
python tools/verify-release.py
git diff --name-only 2753e587ac569e5fd6a71bb757a571798f5db227 HEAD
```

Negatif denetimin beklenen hatası gün 5.430, devlet 2, kaynak `ene`. Arşiv doğrulaması normal yükleyicinin ilk/ikinci SHA'larını ve her restore kontrol noktasının RNG'sini karşılaştırdı. 500/42 için aynı geri yükleme olayları PR #94 sonucu ile değer değer eşleşti. N/R/H, CPU ve Chromium A kabulü örnekleri bu fazda üretilmedi. Bir sonraki deneme için T0–T7 kabul tablosu ve tam donmuş girdiler sonuç raporunda. [Bu turun denetimi](evidence/save8-a-uygulanabilirlik0/denetim.log) · [Eski kayıtlar ve SHA](evidence/save8-a-uygulanabilirlik0/kayit-matrisi.json) · [500/42 aşamaları](evidence/save8-a-uygulanabilirlik0/500-42-asamalar.json)
