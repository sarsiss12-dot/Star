# SON-DÜZELTME-ROTA0 · Parça 2 — ara devir (kök kanıtı)

- K0 = PR #120 `15bb3668c977f07a8f2e5bddf66f681dbe9503a5`; dal `claude/stars-son-duzeltme-rota0`.
- Profil: `node research/son-duzeltme-rota0/profil.cjs <kök> <ulu|s500> 30` (publish-abba ile aynı fikstür: host + B + C, Konsey borsası,
  4 açık ilan; her yayından önce gün +1). Ham `reports/codex/evidence/son-duzeltme-rota0/k0-profil.jsonl`.
- Kök: 500/16'da 30 yayında 18 `boardRouteInfo` ~25 ms; bunun ~22 ms'i rota araması değil, `Commerce.identifiedPort` → `aiView(x)`
  önbellek kaçırması (12 kaçırma, uzak insanlar 1 ve 3, rota yenilenen her yayında ikisi) içinde `explorationContext(x)`. `viewFor`
  aynı yayında aynı izleyicilerin bağlamını zaten kuruyor. Rota araması (route) çağrı başına ~0,1 ms; ikinci rota araması yok (18 = 18).
- Sonraki adım: yayın ömürlü keşif bağlamı paylaşımı (viewFor + boardRoutes), mevcut 5 günlük BOARD_ROUTE önbelleğine dokunmadan.
