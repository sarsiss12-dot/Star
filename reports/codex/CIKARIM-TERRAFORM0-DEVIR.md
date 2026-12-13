# ÇIKARIM-TERRAFORM.0 — devir (ara)

- Görev belgesi: `CIKARIM-TERRAFORM0.md` @ `a5da71203fd562a2cb7557b3630df63bad6a6e1b` (dal `claude/stars-cikarim-terraform0-gorev`).
- K0 ürün tabanı: PR #116 `claude/stars-uzay-altyapi0` @ `0adc806e1baa8132d2567f93f3058ce8022749d0`.
- Ürün dalı: `claude/stars-cikarim-terraform0` (K0'dan; rebase / force-push / merge yok). Sürüm kimliği değişmedi (96h10p58m2); manifest yalnız SHA.
- K0 negatif kontrol: `git worktree add --detach <dizin> 0adc806e` ve `STARS_ROOT=<dizin> node tests/<test>.js`.

## Alt kapı durumu

| Alt kapı | Durum | Commit | Test |
|---|---|---|---|
| A 1–4 (sınıf kilidi, iki yöntem, çift yönlü kilit, kuyruk / yarış) | Node TAMAM | bu devrin commit'i | `node tests/cikarim_terraform0_a_test.js` 9/0 (K0 0/9) |
| A 5–8 (yaşam döngüsü, söküm, AI, MP) | başlanmadı | — | — |
| B 9–15 (terraform) | başlanmadı | — | — |
| C 16–19 | başlanmadı | — | — |

## A 1–4 ne değişti

- `main.js`: `strategicStructureIssue` artık gezegen sınıfıyla yörünge tesisini reddetmez; eski galaksi kapısı yalnız V2 yapılarını keser (pilot Nulllit / Aether yatağına yörünge açık). Yeni salt okunur yardımcılar `strategicDepositSites`, `strategicDepositHolder(sys,pl,key,side)` (yatak başına çift yönlü kilit: kurulu / pasif / inşadaki / gemi görevi / kuyrukta; yabancı tesis dahil; aynı sistemde aynı türden birden çok yatak → fail-closed), `strategicDepositHolderText`, `strategicExtractionOptions(e,sys,pl)` (iki seçenek, kanonik kapıların gerekçesiyle). `strategicDepositPath` yalnız eski API uyumu için doğal öneri; izin kapısı değil.
- `economy.js`: `strategicBuildingIssue` yörünge kilidini sahipten bağımsız ve uzak görevle birlikte uygular; `habOnly` (yüzey kolonisi) koloni tesisi kapısı korunur (Aether ayırıcısı istisnası aynı). `colonyBuildTick` yatak binası tamamlanırken yörünge tesisi varsa kurmaz, peşin ödemeyi mevcut "yer kalmadı" iade yoluyla bir kez geri verir.
- `ui.js` gezegen kartı: `.materialDeposit[data-way=choice|colony|orbit]` içinde iki `.materialOption[data-method][data-ok]`; görünmeyen sistemde tesis / kilit durumu sızdırılmaz.
- Eski testler kullanıcının yeni kararına göre güncellendi (sınıf kilidi beklentileri → yatak kilidi metni): `ozel_materyal_ekonomisi0_test` A3/A4, `_b_test` B2, `uzay_altyapi0_a4_test` (koloni yolu + eski galaksi), `uzay_altyapi0_a5_test` (kolonileştirilebilir dünyada yörünge adayı + kurulu koloni tesisinde ret), `browser-ozel-materyal-ekonomisi0.cjs` kart.

## Bilinen sınırlar (şimdilik)

- Yörünge tesisinin gönüllü sökümü oyunda yok (yalnız koloni binası yıkımı var) → yörünge → koloni yöntem değişimi A6'da engel / öneri olarak raporlanacak.
- AI tarafında `aiStrategicOrbitSite` / `aiStrategicV2Research` / `aiStrategicBuild` / `aiDepositColonyBonus` hâlâ `strategicDepositPath().kind` kullanıyor (A7'de kaldırılacak). `aiPickStruct` kanonik `structAllowed` üzerinden zaten yeni kurala uyuyor.

## Sonraki oturum

1. `git fetch origin claude/stars-cikarim-terraform0 && git checkout claude/stars-cikarim-terraform0`.
2. A 5–8: `tests/cikarim_terraform0_a_test.js` yanına yaşam döngüsü / AI / MP testleri; MP için `MP8_SCEN=UA` yardımcısı `tests/helpers/uzay-altyapi0-mp.cjs` örnek.
