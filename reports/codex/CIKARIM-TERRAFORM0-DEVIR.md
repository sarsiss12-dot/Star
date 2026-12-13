# ÇIKARIM-TERRAFORM.0 — devir (ara)

- Görev belgesi: `CIKARIM-TERRAFORM0.md` @ `a5da71203fd562a2cb7557b3630df63bad6a6e1b` (dal `claude/stars-cikarim-terraform0-gorev`).
- K0 ürün tabanı: PR #116 `claude/stars-uzay-altyapi0` @ `0adc806e1baa8132d2567f93f3058ce8022749d0`.
- Ürün dalı: `claude/stars-cikarim-terraform0` (K0'dan; rebase / force-push / merge yok). Sürüm kimliği değişmedi (96h10p58m2); manifest yalnız SHA.
- K0 negatif kontrol: `git worktree add --detach <dizin> 0adc806e` ve `STARS_ROOT=<dizin> node tests/<test>.js`.

## Alt kapı durumu

| Alt kapı | Durum | Commit | Test |
|---|---|---|---|
| A 1–4 (sınıf kilidi, iki yöntem, çift yönlü kilit, kuyruk / yarış) | Node TAMAM | `7d5202c5` | `node tests/cikarim_terraform0_a_test.js` 9/0 (K0 0/9) |
| A 5–8 (yaşam döngüsü, söküm, AI, MP) | TAMAM (A6 yörünge → koloni KISMEN: engel) | bu devrin commit'i | `node tests/cikarim_terraform0_a58_test.js` 7/0 (K0 2/5; A5-2 / A5-3 koruma vakası K0'da da geçer), `MP8_SCEN=CT` 100/9 7/0, `MP8_CT500=1` 500/16 7/0, K0 100/9 3/4 |
| B 9–15 (terraform) | başlanmadı | — | — |
| C 16–19 | başlanmadı | — | — |

## A 1–4 ne değişti

- `main.js`: `strategicStructureIssue` artık gezegen sınıfıyla yörünge tesisini reddetmez; eski galaksi kapısı yalnız V2 yapılarını keser (pilot Nulllit / Aether yatağına yörünge açık). Yeni salt okunur yardımcılar `strategicDepositSites`, `strategicDepositHolder(sys,pl,key,side)` (yatak başına çift yönlü kilit: kurulu / pasif / inşadaki / gemi görevi / kuyrukta; yabancı tesis dahil; aynı sistemde aynı türden birden çok yatak → fail-closed), `strategicDepositHolderText`, `strategicExtractionOptions(e,sys,pl)` (iki seçenek, kanonik kapıların gerekçesiyle). `strategicDepositPath` yalnız eski API uyumu için doğal öneri; izin kapısı değil.
- `economy.js`: `strategicBuildingIssue` yörünge kilidini sahipten bağımsız ve uzak görevle birlikte uygular; `habOnly` (yüzey kolonisi) koloni tesisi kapısı korunur (Aether ayırıcısı istisnası aynı). `colonyBuildTick` yatak binası tamamlanırken yörünge tesisi varsa kurmaz, peşin ödemeyi mevcut "yer kalmadı" iade yoluyla bir kez geri verir.
- `ui.js` gezegen kartı: `.materialDeposit[data-way=choice|colony|orbit]` içinde iki `.materialOption[data-method][data-ok]`; görünmeyen sistemde tesis / kilit durumu sızdırılmaz.
- Eski testler kullanıcının yeni kararına göre güncellendi (sınıf kilidi beklentileri → yatak kilidi metni): `ozel_materyal_ekonomisi0_test` A3/A4, `_b_test` B2, `uzay_altyapi0_a4_test` (koloni yolu + eski galaksi), `uzay_altyapi0_a5_test` (kolonileştirilebilir dünyada yörünge adayı + kurulu koloni tesisinde ret), `browser-ozel-materyal-ekonomisi0.cjs` kart.

## A 5–8 ne değişti

- `ai.js` (A7): `aiStrategicOrbitSite` sınıf yerine yatak kilidi (`strategicDepositHolder`, çok yatak, kurulu / inşadaki yörünge) ve `aiPrefersColonyMine` (kendi kolonisi, boş yuva, ≥%65 personel ve koloni binası kapısı açıksa yörünge yerine koloni tesisi) ile seçer; `aiStrategicV2Research` / `aiStrategicBuild` koloni yolunu `strategicBuildingIssue` ile, `aiDepositColonyBonus` yatağın yörünge tutucusunu kanonik kapıyla sorar; `aiPickStruct` aynı tercih. AI oyuncuyla aynı kapılardan geçer; RNG çekimi yok.
- A5 yaşam döngüsü (Node): yaşanabilirlik değişimi (terraform adımı) yatağı / yöntemi değiştirmez; fetihte yatak yapısı yeni sahibe, yörüngeli yatakta koloni kurmak serbest ama koloni tesisi kilitli; Gaia sonrası gezegen kartı iki seçenek.
- A6 yöntem değişimi: koloni → yörünge mevcut yıkım onayı + %35 iade (`demolishRefund`) ile. Yörünge → koloni: oyunda gönüllü yörünge tesisi sökümü YOK; yeni arayüz eylemi + iade kuralı + MP komutu gerektirir → **engel (gerekçeli)**, uygulanmadı.
- MP (A8): `tests/helpers/cikarim-terraform0-mp.cjs` (`MP8_SCEN=CT`, `MP8_CT500=1` → s500/16/404). Gerçek misafir penceresinden düşük yaşanabilirlikte Nulllit platformu, tek ödeme ve üretim; yüksek yaşanabilirlik kolonisiz kart iki seçenek + aynı cid tekrarı; B kolonisinde gerçek dokunuşla ocak → yörünge görünür gerekçeyle kapalı, host reddi; C yetkisiz + sızıntı yok; kayıt → yeni oda.
- Eşitlik (`research/cikarim-terraform0/esitlik.cjs`, 60 ay, N/R/R2): 11/ulu/9 K≠N ay 49 (neden `ayrisma.cjs`: AI 6 doğal kolonileştirilebilir sınıf Nulllit yatağını yörünge adayı görür), 404/ulu/9 K=N, N≠R ay 44 ama K0 yeniden yüklemesiyle aynı (`old_404ulu.json` R=KR → önceden var olan yeniden yükleme farkı), 404/s500/16 K≠N ay 11 (AI nano_madeni / biyomadde yörünge tesisleri kolonileştirilebilir sınıf yataklarda), 11/s500/16 K≠N ay 5 (AI 4 `nan` yörünge adayı → m_robot). Tüm adaylarda N=R=R2.
- `ozel_materyal_ekonomisi0_c_test` C1: kolonisiz yaşanabilir yatakta AI artık yörünge yoluyla m_robot araştırır (yeni karar); taranmamış durum ayrı vaka.

## Bilinen sınırlar (şimdilik)

- Yörünge tesisinin gönüllü sökümü oyunda yok (yalnız koloni binası yıkımı var) → yörünge → koloni yöntem değişimi A6'da engel / öneri olarak raporlanacak.

## Sonraki oturum

1. `git fetch origin claude/stars-cikarim-terraform0 && git checkout claude/stars-cikarim-terraform0`.
2. B 9–15 terraform: normal (`terraJob`, `TERRA_STEPS`) ve Gaia (`terraform`, `m_gaia`) adları çakışıyor (economy.js iki `startTerraform`); `canColonyTerraform` / `canGaiaTerraform` ayrımı, mevcut `terraform` MP komutunun gezegen durumuna göre dağıtımı.
