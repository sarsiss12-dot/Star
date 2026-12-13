# STARS · FED-HARITA-TICARET-UX.0 — Paket 2 devir

Ürün tabanı PR #113 `f5bf720055cb3765f0759dbd28a6e0360f0cfa2f` (`codex/stars-event-hud-konum0`). Görev belgesi `7c9e45036c04d8ce9cc3529faa4b213cd953ea57` (`claude/stars-fed-harita-ticaret-ux0-gorev`, `FED-HARITA-TICARET-UX0.md`). Ürün dalı `claude/stars-fed-harita-ticaret-ux0`; taslak PR hedefi `codex/stars-event-hud-konum0`. Kapsam yalnız 48 maddelik planın 32, 33, 34, 35, 36, 39 numaralı maddeleri.

## Kapı durumu

| Kapı | Commit | Durum |
|---|---|---|
| A · 32 + 33 | (bu commit; SHA sonraki devir satırında) | Hedefli Node + Chromium geçti, K0 negatif yeniden üretildi |
| A · 35 | — | Başlamadı |
| B · 34 | — | Başlamadı |
| C · 36 / 39 | — | Başlamadı |

## A · 32 + 33 uygulaması

- `diplomacy.js`: `FED_MOTIONS.newWar.n` = **Ortak Saldırı**, `joinWar.n` = **Mevcut Savaşa Katılım**; gerçek bireysel izin (`kind:'war'`, `fedAgendaLabel`) = **Bireysel Savaş İzni**. Yeni salt metin işlevi `fedDecisionLabel(d)` onaylı kararın adını ve düğmesini verir (Ortak savaşı başlat / Mevcut savaşa katıl / Federasyona karşı savaşı başlat / Dış desteği uygula). Karar kimliği, `executeFedDecision` / `fedWarExecute` / `executeFedExternalWar` yolu, yetki ve RNG değişmedi.
- `ui.js` ASKERÎ sekmesi: onaylı kararlar ayrı kutuda (öneren, evet veren katılımcılar, kalan gün, uygulayıcı kuralı); öneriler `Ortak saldırı öner` / `Mevcut savaşa katılım öner · <üye> cephesi`; bireysel izin `BİREYSEL İZİN ÖNER`. Her hedef `.fedWarTarget` (ad ayrı satır) + `.fedWarActs` (sarılan, 8 px aralıklı, ≥44 px, 11 px yazı). Bekleyen işler satırı esnek. Uzun basma metinleri yeni adlarla.
- `inbox.js` karar kaydı başlığı `fedDecisionLabel`; ham `newWar` türü artık kullanıcıya yazılmıyor. `archive-ui.js` karar bağlamı aynı ad.
- `index.html` CSS bloğu `/* FED-HARITA-TICARET-UX.0 … */ … /* END FED-HARITA-TICARET-UX.0 FED */`; koruma `tests/helpers/fed-harita-ticaret-ux0-reviewed.json` (`node tools/fht-reviewed-gen.cjs <K0 index.html> index.html <json>`), `ui-preservation.js` zincirinin başında.
- `RELEASE-MANIFEST.json` yalnız SHA (`python3 tools/fht-manifest-sha.py`); build `96h10p58m2` aynı, ZIP yok.
- `tests/mp_sync_fed0_agenda_test.js` yalnız iki etiket beklentisi eski/yeni adı kabul eder (eski kökler aynen geçer).

## Tekrar komutları

```bash
k0=<git worktree f5bf7200 dizini>
STARS_CONTROL_ROOT="$k0" node tests/fed_harita_ticaret_ux0_test.js        # aday 5/0
STARS_ROOT="$k0" node tests/fed_harita_ticaret_ux0_test.js                # K0 negatif 1/2 + NOT RUN 1
FHT_STAGE=A STARS_OUTPUT=/tmp/fht-a node tests/browser-fed-harita-ticaret-ux0.cjs                 # aday 48/0
FHT_STAGE=A STARS_ROOT="$k0" STARS_OUTPUT=/tmp/fht-a-k0 node tests/browser-fed-harita-ticaret-ux0.cjs  # K0 12/36
BV_FED_MATRIX=1 STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium STARS_OUTPUT=/tmp/fht-borsa node tests/browser-galaktik-borsa-v2.cjs
python3 tools/verify-release.py
```

Node regresyon listesi (113 paket + yeni paket) `evidence/fed-harita-ticaret-ux0/A/node/` içinde; K0 ile fark yalnız yeni paket.

## Sonraki adım

A · 35 (uzun basma açıklamaları envanteri), ardından B · 34 ve C · 36/39. Kota yaklaşırsa yeni kapı açılmaz.
