# SON-DÜZELTME-MP-KESIF0 · Parça 3 — ara devir (kök kanıtı)

- K0 = PR #121 `35b9c578bc4d7d2b592cb57a3d79c5ea250c4796`; dal `claude/stars-son-duzeltme-mp-kesif0`.
- Repro `node research/son-duzeltme-mp-kesif0/repro.cjs <kök>` (kontrollü ulu/9 tohum 11, host + B=1 + C=3; doğal kampanya değil),
  K0 çıktısı `reports/codex/evidence/son-duzeltme-mp-kesif0/k0-repro.json`.
- Gerçek yükleme yolu: `StarsMP.loadWorld(pkg)` → `deserialize` → `updateVision(false)`. Sayfadaki İLK odada (mp1-host.js: loadWorld 437,
  installGuards 175 sonra) sarmalayıcı yok → Rf = N. AYNI sayfada önceki oda açılmışsa `installGuards` bir kez kurulu kalır (`__mp0Guards`),
  `updateVision` sarmalayıcısı `mark`'ı yok sayar ve eski odanın `__mpCur.remoteHuman`'ıyla uzak insanların kalıcı belleğine yazar:
  ilk farklar `.sys.45.se.1` (C=3 seen), `.sys.45.nc` (nativeChart), `.emps.1.mapHabitats.48`, `.emps.1.mapOwners.0`, `.emps.3.mapHabitats.89`,
  `.emps.3.mapOwners.45`. R ve R2 ≠ N, Rf = N. RNG eşit.
- Sonraki adım: sarmalayıcı yalnız `mark !== false` iken uzak insan belleğine yazsın (motorun varsayılanı aynen).
