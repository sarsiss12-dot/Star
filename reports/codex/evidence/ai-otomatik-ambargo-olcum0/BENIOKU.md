# AI-OTOMATİK-AMBARGO-ÖLÇÜM.0 ham kanıtları

Ortam: Node v22.23.5, Linux, 4 çekirdek. Kökler `git archive` sabit kopya: K1 PR #97 `3023a490eecfef0fde670ca1cef1a2f290414f7d`, K0 PR #96 `56a3805baad6222702774b8ae91f072d4f48978b`. Yollar `<scratchpad>/k1`, `<scratchpad>/k0` olarak temizlendi. Araçlar `research/ai-otomatik-ambargo-olcum0/`. Oyun girdisi yok (insan oyuncu hareketsiz); sentetik dünyalar, kullanıcı kaydı yok.

| Dizin | İçerik | Üreten |
|---|---|---|
| `ikili/` | FAZ B iki devletli kontrollü deney (K1, K0) JSON + günlük + Markdown özet | `ikili.cjs <kök> <çıkış> ulu 9 11,23,42,123,404`, `ikili-ozet.cjs` |
| `kampanya/kampanya-ham.tgz` | 20 doğal koşunun gözlemcili JSON'u (ay ay Save8 SHA + RNG + CPU, olay / epizot / pakt / anlaşma / teslim / gönderim / not / tarama / devlet / çift / savaş / Konsey günlükleri) ve günlükleri | `kampanya.sh` + `kampanya/args.txt` (JOBS=4) |
| `kampanya/analiz.json.gz` | `analiz.cjs` çıktısı (dönemler, epizotlar, olay bağlamı, 30/90/180 gün ticaret, geri dönüş, K0↔K1 ayrışma) | `analiz.cjs <kampanya> <çıkış>` |
| `kampanya/tablolar-T1-T7.md` | Rapordaki T1–T7 tablolarının ham hâli | `ozet.cjs <analiz.json>` |
| `kampanya/pakt-kacakcilik.json` | Paktı kıran kararlarda pakt / ilk teslim geri dönüş yolu (kaçakçılık mı, temizlik mi) | `pakt-kacakcilik.cjs <analiz.json> <kampanya>` |
| `esdeger/` | 5 çıplak (`bare`) + 4 tekrar (`obs-rr`) koşusu ham + karşılaştırma | `esd.sh.txt`, `esdeger.cjs <kampanya> <esd> <çıkış>` |
| `menzil/` | K0 ↔ K1 ↔ K1@3 ay ay eşitlik ve ilk 4–5 sıçrama tetiği (100/9 26 ay, 500/16 40 ay) | `research/ticaret-menzil-3ten5e0/esdeger.cjs` (`EQ_SEEDS=11,23,42,123,404`) |

Kampanya ve eşdeğerlik koşuları aynı makinede 4 paralel işle koşturuldu; CPU sütunları yük altında ölçüldü ve performans kanıtı değildir.
