/* ═══════════════════════════════════════════════════════════════════
   YILDIZ HANEDANI · economy.js — EKONOMİ
   Üretim, koloniler, ticaret ağı, ambargo, araştırma, inşa, terraform.
   ═══════════════════════════════════════════════════════════════════ */


/* ---------- koloniler ---------- */
function focusOf(col){ return (col && col.f && FOCUS[col.f]) || FOCUS_NEUTRAL; }
function focusMods(col){
  const F = focusOf(col), m = {};
  for (const k in F.e)   m[k] = (m[k]||0) + F.e[k];
  for (const k in F.pen) m[k] = (m[k]||0) + F.pen[k];
  return m;
}
function setFocus(e, sys, pl, key){
  const col = pl.col;
  if (!col || pl.owner !== e.id || !FOCUS[key]) return false;
  if ((col.fcd||0) > 0 || col.f === key) return false;
  if (hasCivic(e,'oneparty') && col.fSet) return false;   // Tek Parti: odak kalıcı
  const changesReach = !!focusOf(col).e.defFlat !== !!FOCUS[key].e.defFlat;
  col.f = key;
  // Odak bir oyuncu emridir. Garnizon sınırı, kayıt yüklemesi beklenmeden uygulanır.
  if (changesReach) sys._reach = borderReach(sys);
  /* FAZ 63: ODAK ARTIK OTO-İNŞAYI AÇMAZ.
     Odak yalnız üretim çarpanı verir; otomatik inşa ayrı bir
     karardır (col.auto) ve gezegen panelindeki kendi anahtarıyla
     açılır. İkisini ayırmak oyuncuya "bonus istiyorum ama binayı
     kendim seçeceğim" seçeneğini geri veriyor. */
  col.fcd = hasPerk(e,'ironWill') ? 0 : FOCUS_COOLDOWN;
  col.fSet = true;
  sys.def = sysDefense(sys);
  return true;
}
function colonyRef(e, i){ const c = e.colonies[i]; return {sys:G.sys[c.s], pl:G.sys[c.s].planets[c.p]}; }
function colonySlots(col, e, pl){
  if (pl && pl.hab) return Math.min(6, 3 + Math.floor(col.pop/3)) + (cultureRing(e,pl)?1:0);
  // taban 5: anavatan 11 yapıyla başlıyor, eski formül daha ilk turda tıkanıyordu
  // taban 7: anavatan 11 yapıyla başlıyor. Asıl kısıt zaten işgücü —
  // her yapı 1 nüfus ister, o yüzden slot cömert olabilir.
  return Math.min(20, 7 + Math.floor(col.pop/2.2) + (e?civicSlots(e):0));
}
function colonyUsed(col){ let n=0; for(const k in col.b) n += col.b[k]; return n; }

/* Her bina 1 işçi ister. Nüfus yetmezse binalar kısmi kapasiteyle çalışır. */
function colonyStaffing(col){
  const jobs = colonyUsed(col);
  if (jobs <= 0) return 1;
  return clamp(col.pop / jobs, 0, 1);
}
function colonyOutput(e, sys, pl, report=null){
  /* ═══ FAZ 77B: RADİKAL CIVIC ÇARPANLARI ═══
     Taht Gemisi (bulunduğu sistemde +%15 / kayıpsa −%50) ve
     Yıldız Yiyen açlığı (tam açlıkta −%55) üretime burada
     giriyor — tek nokta, tüm kaynaklara aynı anda. */
  const _radikalMul = (typeof throneMul === 'function' ? throneMul(e, sys.id) : 1) *
                      (typeof hungerMul === 'function' ? hungerMul(e) : 1);
  /* ═══ FAZ 78B: VALİ ETKİSİ ═══
     Tek noktadan giriyor, tıpkı radikal civic çarpanları gibi.
     Toplamsal: (1 + valiÇarpanı) — traits/civics matematiğiyle aynı. */
  let _vMin = 0, _vAra = 0, _vYiy = 0, _vEne = 0;
  if (pl.col && pl.col.leader !== undefined && typeof leaderOf === 'function'){
    const _L = leaderOf(e, pl.col.leader);
    if (_L && LEADER_TRAITS[_L.trait] && LEADER_TRAITS[_L.trait].e){
      const _dm = (typeof disgraceMul === 'function') ? disgraceMul(_L) : 1;
      const _T = LEADER_TRAITS[_L.trait].e, _k = (1 + _L.rank * .10) * _dm;
      _vMin = (_T.minMul || 0) * _k; _vAra = (_T.araMul || 0) * _k;
      _vYiy = (_T.yiyMul || 0) * _k; _vEne = (_T.eneMul || 0) * _k;
    }
  }
  const col = pl.col, o = {min:0,ene:0,yiy:0,ala:0,ara:0,etk:0,tuk:0}, use = {min:0}, shiftOff=cultureShiftOff(e,sys,pl);
  const scale = clamp(.55 + col.pop*.045, .55, 1.7);
  const staff = colonyStaffing(col);
  const sleepMul = hasCivic(e,'sleep') ? 1.45 : 1;
  const trace=report?report.colony(sys,pl,o):null;
  o.min += col.pop*.40*sleepMul; o.ene += col.pop*.34*sleepMul; o.ara += col.pop*.30*sleepMul; o.yiy += col.pop*.20*sleepMul;
  if(trace)trace('Nüfus taban üretimi');
  for (const k in col.b){
    const n = col.b[k]; if (!n||shiftOff&&cultureLowPriority(k)) continue;
    const B = BUILDINGS[k];
    for (const r in (B.g||{})) o[r] += B.g[r]*n*scale*staff;
    for (const r in (B.u||{})) use[r] = (use[r]||0) + B.u[r]*n*staff;
    if(trace)trace('Bina üretimi: '+B.n);
  }
  if (pl.dep){
    const d = DEPOSITS.find(x=>x.id===pl.dep);
    if (d) for (const r in d.g) o[r] += d.g[r];
  }
  if(trace)trace('Gezegen kaynak yatağı');
  // özel bina etkileri
  if (col.b.kuyu){
    const hot = (pl.t === 'vol' || pl.t === 'tok' || PLANETS[pl.t].k === 'olu');
    o.ene += col.b.kuyu * (hot ? 4 : 0) * staff;      // sıcak dünyalarda ek verim
  }
  if(trace)trace('Jeotermal özel bina üretimi');
  if (col.b.asansor) for (const k in o) o[k] *= 1.18;
  if(trace)trace('Yörünge asansörü çarpanı');
  /* ═══ FAZ 77A: KOLONİ ŞOKU ═══
     Yeni koloni ilk yıllarda %45 verimle başlar, üç yılda
     (Öğrenen Sinapslar varsa 1.5 yılda) tam kapasiteye çıkar. */
  if (col.shock){
    const sm = colonyShockMul(e, col);
    if (sm < 1) for (const k in o) o[k] *= sm;
  }
  if(trace)trace('Yeni koloni şoku');
  // gezegen karakteri
  if (typeof planetTrait === 'function'){
    const pt = planetTrait(col);
    if (pt && pt.prod) for (const k in o) o[k] *= (1 + pt.prod);
  }

  if(trace)trace('Gezegen karakteri çarpanı');
  const fm = focusMods(col);
  /* FAZ 52: fizyoloji üretim çarpanı — okyanus türü sevdiği
     dünyalarda +%20, sevmediğinde zaten habOf cezası alıyor. */
  const phO = (typeof physioOf === 'function') ? physioOf(e) : null;
  if (phO && phO.sever && phO.sever.indexOf(pl.t) >= 0){
    for (const k in o) o[k] *= 1.20;
  }
  if(trace)trace('Tür fizyolojisi çarpanı');
  /* FAZ 78B: vali çarpanı odak çarpanıyla TOPLAMSAL birleşir */
  o.min *= (1 + (fm.minMul||0) + _vMin);
  o.ene *= (1 + (fm.eneMul||0) + _vEne);
  o.yiy *= (1 + (fm.yiyMul||0) + _vYiy);
  o.ala *= (1 + (fm.alaMul||0));
  o.ara *= (1 + (fm.araMul||0) + _vAra);
  o.tuk *= (1 + (fm.minMul||0)*.6);
  o.etk += (fm.etkFlat||0);
  if(trace)trace('Koloni odağı ve vali (toplamsal)');
  if (e.home === sys.id) { for (const k in o) o[k] *= 1.30; }
  if(trace)trace('Anavatan çarpanı');
  const stabMul = clamp(.55 + col.stab/130, .55, 1.2);
  for (const k in o) o[k] *= stabMul;
  if(trace)trace('İstikrar çarpanı');
  /* ═══ FAZ 30: SIKIYÖNETİM VERİM CEZASI ═══
     İşgal altındaki bir dünya normal üretemez: halk direnir,
     lojistik askerîdir, uzmanlar kaçmıştır. Tek çarpan, tek satır —
     formül karmaşıklaşmıyor. */
  if (pl.martial_law > 0) for (const k in o) o[k] *= .50;
  if(trace)trace('İşgal / sıkıyönetim üretim kaybı');
  if(col.crisisPolicy?.owner===e.id&&col.crisisPolicy.kind==='autonomy'&&col.crisisPolicy.until>G.day){for(const k in o)o[k]*=.85;if(trace)trace('Yerel özerklik üretim bedeli');}
  return {o, use};
}

/* ---------- LÜKS MAL AKIŞI ----------
   Kendi kolonilerinden çıkan mallar + ticaret anlaşmalı ortakların
   fazlaları. Rota kesikse akış durur ve bonus kaybolur.          */
function ownLuxury(e){
  const own = {};
  for (const c of e.colonies){
    const pl = G.sys[c.s].planets[c.p];
    if (pl.col && pl.lux) own[pl.lux] = true;
  }
  return own;
}
function refreshLuxury(e){
  const own = ownLuxury(e);
  const got = Object.assign({}, own);
  const imported = {};
  // ticaret ortaklarından ithalat — açık bir rota gerekir
  const tr = e.trade;
  const hasOpenForeign = tr && tr.links && tr.links.some(l => l.dis && !l.bl);
  if (hasOpenForeign){
    for (const o of G.emps){
      if (o.dead || o.id === e.id || e.war[o.id]) continue;
      if (!(e.pact && e.pact[o.id])) continue;
      /* AMBARGO: kesilen ticaret lüks mal akışını da durdurur */
      if (typeof tradeBlocked === 'function' && tradeBlocked(e, o)) continue;
      const theirs = ownLuxury(o);
      for (const k in theirs) if (!got[k]){ got[k] = true; imported[k] = o.id; }
    }
  }
  /* MP-DIPLO5 NF-2b: anlaşmayla verilen lüks erişim hakkı (yalnız kayıt varken; aksi hâlde p37 ile aynı) */
  if (e.luxGrant && typeof luxGrantApply === 'function') luxGrantApply(e, got, imported);
  e.luxury = got;
  e.luxOwn = own;
  e.luxImport = imported;
  recalcMods(e);
  return got;
}

/* ---------- ticaret ağı ---------- */
/* Aynı imparatorluğun ≤5 sıçrama uzaklıktaki koloni sistemleri arasında
   otomatik bağlantı kurulur. Yol üzerinde savaş hâlindeki bir düşman
   sistemi varsa bağlantı kesilir. */
/* TİCARET-MENZİL-3TEN5E.0: ticari ikmal etabının tek kanonik sıçrama (hiperyol kenarı) sınırı.
   Yalnız ticaret ağı (tradeHubBfs, pactValue) ve Commerce rota/konvoy kuralları okur; filo, ikmal,
   savaş, keşif menzilleri bundan bağımsızdır. Eski değer 3. */
const TRADE_HOP_LIMIT = 5;
/* ticaret merkezi = Ticaret Limanı kurulu koloni sistemi */
function tradeHubs(e){
  const out = [];
  for (const c of e.colonies){
    const pl = G.sys[c.s]?.planets[c.p];
    if (pl?.col && pl.owner===e.id && (pl.col.b.liman || 0) > 0 && out.indexOf(c.s) < 0) out.push(c.s);
  }
  return out;
}
/* PERF.1: ticaret rotası findPath(start,l) yolcu/kapı/geçiş kuralı olmadan çağrılır; sonucu yalnız şerit
   grafiğine, sabit sistem konumlarına ve radyasyon kümesine bağlıdır. Aynı dünya için yönlü (start→l) sonuç
   saklanır; dünya (G.sys), bir sistemin şerit dizisi/uzunluğu ya da radyasyon kümesi değişince sıfırlanır.
   Save8'e girmez, RNG kullanmaz; dönen rota yalnız kopyalanarak (concat) kullanılır. */
const TRADE_PATHS = {sys:null, lanes:[], lens:[], rad:'', memo:new Map(), bfs:new Map()};
function tradePathMemo(){
  const S = G.sys, T = TRADE_PATHS;
  let ok = T.sys === S && T.lanes.length === S.length, rad = '';
  for (let i = 0; i < S.length; i++){
    const s = S[i];
    if (s.radiation) rad += i + ',';
    if (ok && (T.lanes[i] !== s.lanes || T.lens[i] !== s.lanes.length)) ok = false;
  }
  if (!ok || T.rad !== rad){
    T.sys = S; T.rad = rad; T.memo = new Map(); T.bfs = new Map();
    T.lanes = S.map(s => s.lanes); T.lens = S.map(s => s.lanes.length);
  }
  return T.memo;
}
/* PERF.1: tradeLinks'in 3 sıçramalık genişlik-öncelikli taraması (ziyaret sırası ve her düğümün ilk ziyaret
   eden ebeveyni) yalnız şerit grafiğine bağlıdır; başlangıç limanı başına bir kez çıkarılır (tradePathMemo ile
   aynı geçerlilik). Savaş kesintisi (bl) her çağrıda aynı ifadeyle, aynı sırayla ebeveyn zincirinden hesaplanır. */
function tradeHubBfs(start){
  const B = TRADE_PATHS.bfs;
  let t = B.get(start);
  if (t) return t;
  const ids = [], par = [];
  const q = [{id:start, d:0, i:-1}];
  const vis = new Set([start]);
  while (q.length){
    const cur = q.shift();
    if (cur.d >= TRADE_HOP_LIMIT) continue;
    for (const l of G.sys[cur.id].lanes){
      if (vis.has(l)) continue;
      vis.add(l);
      ids.push(l); par.push(cur.i);
      q.push({id:l, d:cur.d+1, i:ids.length-1});
    }
  }
  t = {ids, par};
  B.set(start, t);
  return t;
}
function tradeLinks(e){
  const paths = tradePathMemo();
  const cols = tradeHubs(e);
  // ticaret anlaşmalı imparatorlukların limanları da ağa dahil
  const foreign = {};
  for (const o of G.emps){
    if (o.dead || o.id === e.id || !(e.pact && e.pact[o.id])) continue;
    if (typeof tradeBlocked === 'function' && tradeBlocked(e, o)) continue;
    if (e.war[o.id]) continue;
    for (const h of tradeHubs(o)){ if (cols.indexOf(h) < 0){ cols.push(h); foreign[h] = o.id; } }
  }
  const colSet = new Set(cols);
  const links = [], seenPair = new Set();
  for (const start of cols){
    const tree = tradeHubBfs(start), ids = tree.ids, par = tree.par, bls = new Array(ids.length);
    for (let i = 0; i < ids.length; i++){
        const l = ids[i], curBl = par[i] < 0 ? false : bls[par[i]];
        const o = G.sys[l].owner;
        const bl = curBl || (o >= 0 && o !== e.id && e.war[o]);
        bls[i] = bl;
        if (colSet.has(l)){
          const key = start < l ? start+'_'+l : l+'_'+start;
          if (!seenPair.has(key)){
            seenPair.add(key);
            const raided = (G.raids && G.raids[key] && G.raids[key] > G.day);
            const pk = start * 65536 + l;
            let route = paths.get(pk);
            if (route === undefined){ route = findPath(start, l); paths.set(pk, route); }
            links.push({a:start, b:l, bl: bl || raided, raided,
                        dis: (foreign[start] !== undefined || foreign[l] !== undefined),
                        key, vol: routeVolume(e, start, l),
                        path: route ? [start].concat(route) : [start, l]});
          }
        }
    }
  }
  return links;
}
/* Rota hacmi: bağlı iki limanın nüfusu ve gelişmişliği taşıma
   kapasitesini belirler. Yağmalanan rota bir süre çalışmaz. */
function routeVolume(e, a, b){
  let v = 0;
  for (const sid of [a, b]){
    const sy = G.sys[sid];
    if (!sy) continue;
    for (const pl of sy.planets){
      if (!pl.col) continue;
      v += pl.col.pop * .6 + (pl.col.b.liman||0) * 4;
      if (pl.lux) v += 6;
    }
  }
  return Math.round(v);
}
/* Bir ticaret ortağının bize kazandırdığı somut değer —
   anlaşmanın "ne işe yaradığı" artık ölçülebilir. */
function pactValue(e, o){
  if (!o || o.dead) return null;
  const myHubs = tradeHubs(e), theirHubs = tradeHubs(o);
  let links = 0;
  for (const a of myHubs) for (const b of theirHubs){
    if (hopDist(a, b, TRADE_HOP_LIMIT) <= TRADE_HOP_LIMIT) links++;
  }
  const theirLux = ownLuxury(o), mine = ownLuxury(e);
  const newLux = LUX_KEYS.filter(k => theirLux[k] && !mine[k]);
  const rich = hasCivic(e,'trade');
  const enePct = links * (rich ? 7 : 4) + links * 3;   // dış bağlantı ek getirisi
  return {links, newLux, enePct, hubs:{mine:myHubs.length, theirs:theirHubs.length}};
}
/* Ticaret çarpanı doygunluk ayarları — Faz 4 dengelemesi.
   TRADE_SOFT: bu değere kadar doğrusal (erken oyun dokunulmaz)
   TRADE_CAP : asimptotik tavan; çarpan buna yaklaşır ama ulaşmaz  */
const TRADE_SOFT = 0.55;
const TRADE_CAP  = 2.00;
function softCapTrade(ham){
  if (!(ham > TRADE_SOFT)) return Math.max(0, ham);
  const alan = TRADE_CAP - TRADE_SOFT;
  return TRADE_SOFT + alan * (1 - Math.exp(-(ham - TRADE_SOFT) / alan));
}

function tradeInfo(e){
  /* Aynı ay içinde tekrar hesaplamayı önler. Anahtar yalnız güne değil,
     ticaret topolojisini değiştiren her şeye bakar — yoksa liman kurunca
     eski sonuç dönüyordu. */
  let portN = 0;
  for (const c of e.colonies){
    const pl = G.sys[c.s] && G.sys[c.s].planets[c.p];
    if (pl && pl.col) portN += (pl.col.b.liman || 0);
  }
  const sig = e.colonies.length + ':' + portN + ':' +
              Object.keys(e.pact||{}).filter(k=>e.pact[k]).length + ':' +
              Object.keys(G.raids||{}).length;
  if (e._trCache && e._trAt === G.day && e._trSig === sig) return e._trCache;
  const links = tradeLinks(e);
  const rich = hasCivic(e,'trade');
  let cap = 8 + (rich ? 4 : 0);
  for (const c of e.colonies){
    const pl = G.sys[c.s].planets[c.p];
    if (pl.col) cap += (pl.col.b.liman||0) * 2;
  }
  const open = links.filter(l => !l.bl);
  const n = Math.min(open.length, cap);
  const foreignN = open.filter(l => l.dis).length;
  const base = rich ? .07 : .04;
  // Port/network production contribution is separate from freight receipts.
  // No theoretical 3/hops voyages or yield is allowed to mint energy.
  let vol=0,tripSum=0;
  const receipts=typeof Commerce!=='undefined'?Commerce.state().convoys.filter(c=>c.e===e.id&&c.status==='delivered'&&c.finished>G.day-30):[];
  open.slice(0,cap).forEach(l=>{vol+=l.vol;l.trips=receipts.filter(c=>Commerce.key(c.source,c.target)===l.key).length;l.yield=0;tripSum+=l.trips;});
  const volMul = clamp(vol / 260, 0, 1.4);
  /* ─── TİCARET DOYGUNLUĞU (soft-cap) ───────────────────────────
     Ham formül doğrusaldı: her yeni rota getiriyi aynı oranda
     artırıyordu ve geç oyunda çarpan 4,7'ye (yani +%470 enerji)
     kadar çıkıyordu. Bu, ambargoları savaştan ölümcül kılıyordu.

     Artık TRADE_SOFT eşiğine kadar hiçbir değişiklik yok — erken
     oyun aynen korunur. Eşiğin üstünde azalan verim devreye girer
     ve çarpan TRADE_CAP'e asimptotik yaklaşır, asla aşmaz.
     Ağ büyüdükçe kazanç artar ama her yeni rota bir öncekinden
     daha az getirir: gerçek bir ticaret ağı gibi doyar. */
  const ham = n * base * .5 + foreignN * .03 + volMul * .05;
  const mul = softCapTrade(ham);

  const out = {links, n, cap, cut: links.length - open.length,
          foreign: foreignN, vol, trips: tripSum,
          raided: links.filter(l => l.raided).length,
          ham, mul};
  e._trCache = out; e._trAt = G.day; e._trSig = sig;
  return out;
}

function empireIncome(e, detail=true){
  const report=detail&&typeof EconomyLedger!=='undefined'?EconomyLedger.incomeReport(e):null;
  const inc = {min:0,ene:0,yiy:0,ala:0,ara:0,etk:0,tuk:0};
  let food = 0, upk = 0, pops = 0, synE = 0;
  for (const c of e.colonies){
    const sys = G.sys[c.s], pl = sys.planets[c.p];
    if (!pl.col || pl.owner !== e.id) continue;
    const {o, use} = colonyOutput(e, sys, pl,report);
    const original=report?{...o}:null;
    /* FAZ 77B: radikal civic çarpanı */
    if (typeof throneMul === 'function' || typeof hungerMul === 'function'){
      const rm = (typeof throneMul === 'function' ? throneMul(e, sys.id) : 1) *
                 (typeof hungerMul === 'function' ? hungerMul(e) : 1);
      if (rm !== 1) for (const k in o) o[k] *= rm;
    }
    if(report){for(const k in o)report.add('Taht gemisi / açlık çarpanı',k,o[k]-original[k],sys.id);for(const [key,n] of Object.entries(pl.col.b)){if(cultureLowPriority(key)&&cultureShiftOff(e,sys,pl))continue;const B=BUILDINGS[key];for(const k in B.u||{})report.add('Bina girdisi: '+B.n,k,-B.u[k]*n*colonyStaffing(pl.col),sys.id);report.add('Bina enerji bakımı: '+B.n,'ene',-(B.up||0)*n*1.6,sys.id);}}
    for (const k in o) inc[k] += o[k];
    for(const key in use)if(key in inc)inc[key]-=use[key]||0;
    const syn = pl.col.syn ? cultureSynthetic(pl.col) : 0;   /* BS0: sentetik nüfus yiyecek değil enerji tüketir */
    food += (pl.col.pop - syn) * 1.15;                    // nüfus başına ağır beslenme yükü
    synE += syn*1.2;
    pops += pl.col.pop;
    const shiftOff=cultureShiftOff(e,sys,pl);
    for (const k in pl.col.b) if(!(shiftOff&&cultureLowPriority(k))) upk += (BUILDINGS[k].up||0) * pl.col.b[k];
  }
  const mark=report?report.empire(inc,upk*1.6):()=>{};
  inc.min *= (1+e.mods.minMul);
  inc.ene *= (1+e.mods.eneMul);
  inc.yiy *= (1+e.mods.yiyMul);
  inc.ala *= (1+e.mods.alaMul);
  mark('Teknoloji, etik, doktrin ve devlet üretim çarpanları');
  /* FAZ 8: donanma sürekli alaşım tüketir — filo şişmesini frenler */
  if (typeof fleetAlloyUpkeep === 'function'){
    const aBak = fleetAlloyUpkeep(e);
    e.fleetAlloyUp = aBak;
    inc.ala -= aBak;
  }
  mark('Filo alaşım bakımı');
  inc.ara *= (1+e.mods.araMul);
  mark('Devlet bilim çarpanı');
  if (typeof structBonus === 'function'){
    const sb = structBonus(e);
    e.structs = sb;
    inc.min += sb.min*(hasCivic(e,'minerguild')?1.20:1); inc.ara += sb.ara;
    inc.ene += sb.ene + sb.dyson * 45;
  }
  mark('Uzay yapıları ve Dyson üretimi');
  const tr = tradeInfo(e);
  e.trade = tr;
  /* FAZ 48: DÜRÜST ekseni ticaret gelirini artırır — güvenilir
     ortakla iş yapmak herkes için ucuzdur. */
  if(report){report.add('Ticaret ağı üretim katkısı','ene',inc.ene*tr.mul);report.add('Etik / devlet ticaret çarpanı','ene',inc.ene*((e.mods&&e.mods.tradeMul)||0));}
  inc.ene *= (1 + tr.mul + ((e.mods && e.mods.tradeMul) || 0));
  if(report)report.reset(inc);
  inc.tuk *= (1+e.mods.minMul*.5);
  inc.ene += e.mods.eneFlat;
  inc.etk += 6 + e.mods.etkFlat;      // diplomasi erişilebilir olsun

  mark('Devlet tüketim üretim çarpanı ve sabit enerji / Etki');
  // tüketim malı talebi: nüfusun yaşam standardı
  const cgRate = hasCivic(e,'zerowaste') ? .40 : .60;
  let cgNeed = pops * cgRate * (RACES[e.race].bio === 'makine' ? .5 : 1);
  e.cgNeed = cgNeed;
  /* ═══ FAZ 77A: SAVAŞ PANİĞİ ═══
     Savaştayken tüketim malı gideri artar — halk istifçilik yapar. */
  if (e.mods.warTuk){
    let savasta = false;
    for (const w in e.war)
      if (e.war[w] && G.emps[w] && !G.emps[w].dead) savasta = true;
    if (savasta){ cgNeed *= (1 + e.mods.warTuk); e.cgNeed = cgNeed; }
  }
  inc.tuk -= cgNeed;
  mark(e.mods.warTuk&&Object.keys(e.war).some(k=>e.war[k])?'Nüfus tüketim malı ve savaş paniği':'Nüfus tüketim malı tüketimi');
  if (synE){ inc.ene -= synE; report?.add('Sentetik nüfus','ene',-synE); }
  const bio = RACES[e.race].bio;
  /* ═══ FAZ 52: FİZYOLOJİ BESLENMESİ ═══
     Litoit mineral yer, makine enerji, bitkisel fotosentezle
     kendi yiyeceğinin bir kısmını üretir. */
  const ph = (typeof physioOf === 'function') ? physioOf(e) : null;
  if (bio === 'makine'){ inc.ene -= food*.55; inc.yiy = 0; }
  else if (ph && ph.yiyer === 'enerji'){
    /* FAZ 72: Makine Ağı fizyolojisi — enerji tüketir */
    inc.ene -= food * .55; inc.yiy = 0;
  }
  else if (bio === 'litoit' || (ph && ph.yiyer === 'mineral')){
    inc.min -= food*.60; inc.yiy = 0;
  }
  else {
    let ihtiyac = food;
    if (ph && ph.photo){
      /* Fotosentez: enerjinin bir kısmı yiyeceğe çevrilir.
         Soğuk dünyalarda maliyet iki katı — güneş zayıf. */
      let soguk = 0, tum = 0;
      for (const c of (e.colonies || [])){
        const sy = G.sys[c.s], pl = sy && sy.planets[c.p];
        if (!pl || !pl.col) continue;
        tum++;
        if (pl.t === 'tun' || pl.t === 'kut' || pl.t === 'buz') soguk++;
      }
      const kat = (tum && soguk / tum > .5) ? 2 : 1;
      const uretilen = Math.min(ihtiyac * .45, ihtiyac);
      inc.ene -= uretilen * .5 * kat;
      ihtiyac -= uretilen;
    }
    inc.yiy -= ihtiyac;
  }
  mark('Nüfus beslenmesi / tür fizyolojisi');
  const fleetE = fleetUpkeep(e);
  e.fleetUp = fleetE;
  // yönetim maliyeti: imparatorluk büyüdükçe artan bürokrasi yükü
  const nCol = e.colonies.length;
  let admin = nCol * 2.2 + Math.max(0, nCol - 5) * nCol * 0.35;
  if (hasCivic(e,'slots')) admin *= .85;          // Bürokratik Verimlilik
  if (hasPerk(e,'ironWill')) admin *= .90;        // Demir İrade
  e.adminCost = admin;
  if(report){report.add('Filo enerji bakımı','ene',-fleetE);report.add('Yönetim maliyeti','ene',-admin);}
  inc.ene -= upk * 1.6 + fleetE + admin;
  if(report)report.reset(inc);
  e.foodNeed = food;
  if (typeof fedApplyIncomeLaws === 'function') fedApplyIncomeLaws(e, inc);
  mark('Federasyon türü ve yasaları');
  if(report)Object.defineProperty(e,'_incomeDetail',{value:report.finish(inc),writable:true,configurable:true,enumerable:false});
  return inc;
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 85B — AYLIK DÜNYA İLERLEMESİ (yalnız gerçek ay geçişinde)

   KÖK NEDEN: Bu sekiz tik `economyTick(init)` içinde `if (init) continue`
   kontrolünden ÖNCE çağrılıyordu. deserialize() ve setupGame() de
   economyTick(true) çağırdığı için KAYIT AÇMAK bir ay oynatıyordu.

   ÖLÇÜLEN SONUÇ (düzeltmeden önce, tek bir economyTick(true) çağrısı):
     groundTick     → col.shield 4→8 (tüm koloniler), garrisonBase 10→13
     invasionTick   → col.siege 2→0
     repairTick     → gemi gövdesi arttı, f.repairing yazıldı, kaynak yakıldı
     colossusTick   → f.charge 3→0
     terraformTick  → pl.terraform.left 5→4
     radiationTick  → radyasyonlu sistemdeki HER filoda gövde −0.05
     panopticonTick → sys.seen ve sys.panopt yazıldı
     secessionTick  → ayrılık sayacı işlendi
     ayrıca 4 adet say() bildirimi üretildi
   Art arda yükleme kalkanı 4→8→12→16→20→22 diye şişiriyordu.

   ÇÖZÜM: aylık ilerleme burada toplandı ve YALNIZ init === false
   yolunda çağrılıyor. Sıra ve içerik economyTick(false) için birebir
   korundu — bu bir davranış değişikliği değil, yalnız yükleme
   yolundan çıkarma işlemidir. */
function advanceMonthlyWorld(){
  if (typeof groundTick === 'function') groundTick();   // FAZ 21: kalkan/garnizon
  if (typeof invasionTick === 'function') invasionTick(); // FAZ 22: kara savaşları
  if (typeof repairTick === 'function') repairTick();     // FAZ 23: filo onarımı
  if (typeof colossusTick === 'function') colossusTick(); // FAZ 24: süper silah
  if (typeof terraformTick === 'function') terraformTick(); // FAZ 35: yeniden doğuş
  if (typeof radiationTick === 'function') radiationTick(); // FAZ 37: radyasyon
  if (typeof panopticonTick === 'function') panopticonTick(); // FAZ 49: gözlem
  if (typeof secessionTick === 'function') secessionTick(); // FAZ 41: ayrılıkçılar
}

function economyTick(init,reachReady=false){
  // ay başında önbellekleri boşalt
  for (const e of G.emps){ e._trAt = -1; e._powAt = -1; e._pressAt = -1; }
  G._structAt = -1;
  if(!reachReady)refreshReach();
  /* FAZ 85B: aylık dünya YALNIZ gerçek ay geçişinde ilerler.
     init === true (deserialize / setupGame) saf kalır: aşağıdaki
     döngü yalnız türetilmiş ekonomiyi (recalcMods, empireIncome,
     refreshLuxury) yeniden hesaplar. */
  if (!init) advanceMonthlyWorld();
  for (const e of G.emps){
    if (e.dead) continue;
    recalcMods(e);
    const inc = empireIncome(e);
    e.inc = inc;
    refreshLuxury(e);
    if (init) continue;
    for (const k in inc) e.res[k] += inc[k];
    if(typeof EconomyLedger!=='undefined')EconomyLedger.sync('Aylık tekrarlanan net üretim','production');
    if(G.cfg.strategic)strategicExtraction(e);
    if (inc.etk > 0) e.etkTotal = (e.etkTotal||0) + inc.etk;

    // negatif kaynak cezaları
    const bio2 = RACES[e.race].bio;
    if (e.res.tuk < 0){
      e.res.tuk = 0; e.shortage = true;
      // kıtlık üretimi de vurur: halk çalışmak istemez
      e.extra = e.extra || {};
      e.extra.shortMin = -.15; e.extra.shortAra = -.12;
    } else {
      e.shortage = false;
      if (e.extra){ delete e.extra.shortMin; delete e.extra.shortAra; }
    }
    if (e.res.ene < 0){ e.res.ene = 0; e.crisis = 'enerji'; }
    else if (bio2 === 'litoit' && e.res.min <= 0 && e.inc.min < 0){ e.crisis = 'mineral'; }
    else if (bio2 === 'organik' && e.res.yiy < 0){ e.res.yiy = 0; e.crisis = 'yiyecek'; }
    else e.crisis = null;
    // 89B: enerji krizi yukarıdaki else-if zincirini kesebilir; stok
    // temizliği kriz önceliğinden bağımsızdır, yiyecek borcu birikmez.
    if (e.res.yiy < 0) e.res.yiy = 0;
    if (e.res.min < 0) e.res.min = 0;
    if (e.res.ala < 0) e.res.ala = 0;
    if (e.res.etk < 0) e.res.etk = 0;

    if(typeof EconomyLedger!=='undefined')EconomyLedger.sync('Stok sıfır sınırı / karşılanamayan tüketim','clamp');
    // nüfus & istikrar
    const fatigue=activeWarFatigue(e)??0;
    for (const c of e.colonies){
      const sys = G.sys[c.s], pl = sys.planets[c.p];
      if (!pl.col) continue;
      const col = pl.col;
      if (col.fcd > 0) col.fcd = Math.max(0, col.fcd - 30);
      if (pl.terraJob){
        pl.terraJob.left -= 30;
        if (pl.terraJob.left <= 0){
          pl.terraJob = null;
          pl.terra = (pl.terra || 0) + 1;
          terraformNote(e, '🌍 ' + esc(pl.name) + ' terraform edildi — kademe ' + pl.terra + ' · yaşanabilirlik +' + TERRA_BONUS, 'win');
        }
      }
      const fg = focusMods(col);
      const hab = habOf(e, pl);
      col.cap = pl.hab ? cultureHabitatCap(e,pl) : Math.max(4, Math.round(pl.sz * hab/100 * 1.5) + 3);
      const hive = !!physioOf(e).kovan || (RACES[e.race].win === 'kolonizasyon' && RACES[e.race].dip === 0);
      const target=colonyStabilityTarget(e,sys,pl,true,null,fatigue);
      /* FAZ 63: bombardıman altındaki koloni toparlanamaz —
         yalnız düşüş yönünde hareket eder. */
      if (col.bombed && col.bombed >= (G.memAge || 0)){
        col.stab += Math.min(0, clamp(target - col.stab, -3, 3));
      } else {
        if (col.bombed) delete col.bombed;
        col.stab += clamp(target - col.stab, -3, 3);
      }
      col.stab = clamp(col.stab, 0, 100);
      if (col.pop < col.cap && !e.crisis && !hasCivic(e,'sleep')){
        const ptg = (typeof planetTrait === 'function' && planetTrait(col)) ? planetTrait(col).grow : 0;
        const clinic = (col.b.klinik ? .35 : 0) + (ptg || 0);
        // yiyecek bolluğu büyümeyi hızlandırır, darlık yavaşlatır
        const foodRatio = e.foodNeed > 0 ? (e.res.yiy / (e.foodNeed * 12)) : 1;
        const foodBonus = clamp((foodRatio - .5) * .3, -.25, .20);
        /* FAZ 52: fizyoloji büyüme katsayısı (litoit −%25, kuş +%10) */
        const phG = (typeof physioOf === 'function') ? (physioOf(e).growMul || 0) : 0;
        col.grow += .30 * (1 + e.mods.growMul + phG + (fg.growMul||0) + clinic + foodBonus) * (cultureHabitatLife(pl,hab)/70) * clamp(col.stab/60, .3, 1.25);
        if (col.grow >= 1){ col.grow -= 1; col.pop++; }
      } else if (e.crisis === 'yiyecek' || e.crisis === 'mineral'){
        col.grow -= .25;
        if (col.grow < -1 && col.pop > 1){ col.grow = 0; col.pop--; }
      }
    }

    researchTick(e);

  }
}

/* 93D — Shared research state. rq/rp remain the active branch compatibility
   fields; bank contains ONLY suspended technology progress, never its copy. */
// All requirements are AND; values within one requirement are OR.
function researchDoctrine(e){return e.mizac||e.persLock||(RACES[e.race]&&RACES[e.race].pers)||'yayilmaci';}
function researchSpecies(e){
 if(e.physio&&PHYSIO[e.physio])return e.physio;
 if(e.race==='makine')return 'machine';if(e.race==='suru')return 'hive';
 return Object.keys(PHYSIO).find(k=>PHYSIO[k]===physioOf(e))||'humanoid';
}
function researchConditions(id){
 return (TECHS[id]&&TECHS[id].requirements||[]).map(q=>({kind:q.kind,
 label:q.kind==='ethic'?(ETHICS[q.key]?(q.sign>0?ETHICS[q.key].a:ETHICS[q.key].b)+' (en az 1)':'Geçersiz etik'):
 (q.values||[]).map(k=>q.kind==='species'?(PHYSIO[k]||{}).n:(PERSONAS[k]||{}).n).join(' veya ')}));
}
function researchAccess(e,id){
 if(!e||!TECHS[id])return {ok:false,why:'Geçersiz teknoloji'};
 if(TECHS[id].strategic&&!G.cfg.strategic)return {ok:false,why:'Bu kayıt stratejik yataklar içermiyor'};
 if(e.techs&&e.techs[id])return {ok:true,why:''};
 const req=TECHS[id].requirements||[],labels=researchConditions(id);
 const failed=req.map((q,i)=>{
  const ok=q.kind==='ethic'?!!ETHICS[q.key]&&(e.ethics&&e.ethics[q.key]||0)*q.sign>=1:
   q.kind==='species'?(q.values||[]).includes(researchSpecies(e)):
   q.kind==='doctrine'?(q.values||[]).includes(researchDoctrine(e)):false;
  return ok?null:labels[i].label;
 }).filter(Boolean);
 return {ok:!failed.length,why:failed.length?'Erişim koşulu: '+failed.join(' ve '):''};
}
function researchMode(e){return e.ai?'auto':(['manual','semi','auto'].includes(e.research&&e.research.mode)?e.research.mode:'semi');}
function setResearchMode(e,mode){
 if(!e||e.ai||!['manual','semi','auto'].includes(mode))return false;
 researchState(e).mode=mode;syncResearchPlan(e,true);return true;
}
function basicScienceComplete(e){return BASE_TECH_IDS.every(id=>e.techs[id]);}
function researchState(e){
  if(!e.research)e.research={targets:[],bank:{},history:{},mode:'semi'};
  return e.research;
}
function researchValidTech(id){return typeof id==='string' && Object.prototype.hasOwnProperty.call(TECHS,id) && !!BRANCH[TECHS[id].b];}
function researchRoute(e,id){
  const order=[],seen=new Set(),stack=new Set();let error='';
  function visit(k){
    if(error || seen.has(k))return;
    if(!researchValidTech(k)){error='Geçersiz teknoloji bağımlılığı: '+String(k);return;}
    if(e.techs[k]){seen.add(k);return;}
    if(!researchAccess(e,k).ok){error=researchAccess(e,k).why;return;}
    if(stack.has(k)){error='Teknoloji bağımlılık döngüsü: '+TECHS[k].n;return;}
    const deps=TECHS[k].r||[];
    if(!Array.isArray(deps)){error='Geçersiz ön koşul listesi: '+TECHS[k].n;return;}
    stack.add(k);for(const parent of deps)visit(parent);stack.delete(k);
    seen.add(k);order.push(k);
  }
  visit(id);return {ok:!error,why:error,order:error?[]:order};
}
function researchPlan(e){
  const targets=(e.research&&e.research.targets||[]).filter(id=>researchValidTech(id)&&!e.techs[id]);
  const covered=new Set(),order=[],goals=[];
  for(const id of targets){
    const route=researchRoute(e,id),extra=route.order.filter(k=>k!==id&&!covered.has(k));
    goals.push({id,number:goals.length+1,extra:extra.length,route:route.order,ok:route.ok,why:route.why});
    for(const k of route.order)if(!covered.has(k)){covered.add(k);order.push(k);}
  }
  return {goals,order};
}
function researchReady(e,id){
  return researchValidTech(id) && researchAccess(e,id).ok && !e.techs[id] && Array.isArray(TECHS[id].r||[]) &&
    (TECHS[id].r||[]).every(k=>researchValidTech(k)&&e.techs[k]);
}
function setResearchCurrent(e,b,id){
  if(!BRANCH[b] || (id!==null && (!researchReady(e,id)||TECHS[id].b!==b)))return false;
  if(e.rq[b]===id)return true;
  const state=researchState(e),old=e.rq[b];
  let carry=e.rp[b]||0;
  if(old && researchValidTech(old) && !e.techs[old]){
    state.bank[old]=(state.bank[old]||0)+carry;carry=0;
  }
  e.rq[b]=id;
  e.rp[b]=carry+(id?(state.bank[id]||0):0);
  if(id)delete state.bank[id];
  return true;
}
function researchPlannedNext(e,b,plan){
  return researchMode(e)!=='auto' && (plan||researchPlan(e)).order.find(id=>TECHS[id].b===b&&researchReady(e,id)) || null;
}
function syncResearchPlan(e,force=false){
  const state=researchState(e);
  state.targets=state.targets.filter(id=>researchValidTech(id)&&!e.techs[id]);
  const plan=researchPlan(e);
  for(const b of Object.keys(BRANCH)){
    const planned=researchPlannedNext(e,b,plan);
    if(planned)setResearchCurrent(e,b,planned);
    else if(researchMode(e)==='manual')setResearchCurrent(e,b,null);
    else if(force || !researchReady(e,e.rq[b]) || TECHS[e.rq[b]].b!==b)autoResearch(e,b,plan);
    else if(e.ai&&typeof aiStrategicRefocus==='function')aiStrategicRefocus(e,b);   // STRATEJİK-TALEP.1
  }
  return plan;
}
function researchTarget(e,id,action='toggle',position){
  if(!e || G.emps[e.id]!==e || e.dead || e.ai || !researchValidTech(id))return {ok:false,why:'Geçerli oyuncu teknolojisi seç'};
  if(e.techs[id])return {ok:false,why:'Bu teknoloji tamamlandı'};
  if(!['toggle','move'].includes(action))return {ok:false,why:'Geçersiz kuyruk işlemi'};
  const state=researchState(e),at=state.targets.indexOf(id);
  const route=researchRoute(e,id);if(!route.ok && !(action==='toggle'&&at>=0))return route;
  if(action==='move'){
    if(at<0 || !Number.isInteger(position) || position<0 || position>=state.targets.length)return {ok:false,why:'Geçersiz hedef sırası'};
    state.targets.splice(at,1);state.targets.splice(position,0,id);
  }else if(at>=0)state.targets.splice(at,1);
  else state.targets.push(id);
  syncResearchPlan(e,true);return {ok:true};
}
function grantResearchTech(e,id,source='research'){
  if(!e || !researchValidTech(id) || e.techs[id] || !researchAccess(e,id).ok)return false;
  const state=researchState(e),b=TECHS[id].b;
  e.techs[id]=true;
  state.history[id]={source,year:G.year,month:G.month,day:G.day};
  cultureAwardTech(e,id,source);
  if(typeof aiPlanEvent==='function')aiPlanEvent(e,'research-completed',{tech:id,source});
  if(!e.ai && TECHS[id].origin){const b=techBenefits(id);say('Uzmanlaşma tamamlandı — '+TECHS[id].n+' · '+[...b.unlocks,...b.effects].join(' · '),'sci');}
  // A grant saves the work already invested, but never creates a second copy.
  if(state.bank[id]){e.rp[b]=(e.rp[b]||0)+state.bank[id];delete state.bank[id];}
  if(e.rq[b]===id)setResearchCurrent(e,b,null);
  state.targets=state.targets.filter(k=>k!==id);
  return true;
}
function restoreResearch(){
  for(const e of G.emps){
    const raw=e.research;
    // Old saves retain their active rq/rp, including partial progress.
    const state={targets:[],bank:{},history:{},mode:raw&&['manual','semi','auto'].includes(raw.mode)?raw.mode:'semi'};
    if(raw && typeof raw==='object'){
      if(Array.isArray(raw.targets))state.targets=[...new Set(raw.targets.filter(id=>researchValidTech(id)&&!e.techs[id]))];
      if(raw.bank&&typeof raw.bank==='object')for(const [id,v] of Object.entries(raw.bank))
        if(researchValidTech(id)&&!e.techs[id]&&Number.isFinite(v)&&v>=0 && !Object.values(e.rq||{}).includes(id))state.bank[id]=v;
      if(raw.history&&typeof raw.history==='object')for(const [id,h] of Object.entries(raw.history)){
        if(!researchValidTech(id)||!e.techs[id]||!h||typeof h!=='object')continue;
        const source=['research','trade','espionage','event','ruin','origin','legacy'].includes(h.source)?h.source:'legacy';
        const dated=source!=='legacy' && Number.isInteger(h.year)&&h.year>0&&Number.isInteger(h.month)&&h.month>=1&&h.month<=12&&Number.isFinite(h.day)&&h.day>=0&&h.day<=G.day;
        state.history[id]=dated?{source,year:h.year,month:h.month,day:h.day}:{source};
      }
    }
    e.research=state;e.rq=e.rq||{};e.rp=e.rp||{};
    for(const b of Object.keys(BRANCH)){
      if(!Number.isFinite(e.rp[b])||e.rp[b]<0)e.rp[b]=0;
      if(!researchValidTech(e.rq[b])||TECHS[e.rq[b]].b!==b||e.techs[e.rq[b]])e.rq[b]=null;
    }
  }
}
function researchTick(e){
  syncResearchPlan(e);
  if(e.culture?.ops)cultureResearch(e);
  const active=Object.keys(BRANCH).filter(b=>researchReady(e,e.rq[b]));
  const income=Math.max(0,Number.isFinite(e.res.ara)?e.res.ara:0);
  if(active.length){
    const share=income/active.length;e.res.ara=0;
    for(const b of active){
      e.rp[b]+=share;
      const id=e.rq[b],t=TECHS[id],cost=techCost(e,id);
      if(e.rp[b]<cost)continue;
      e.rp[b]-=cost;
      grantResearchTech(e,id,'research');
      G._firstTech=G._firstTech||{};
      if(G._firstTech[id]===undefined)G._firstTech[id]=e.id;
      if(e.streakB===b)e.streakN=(e.streakN||0)+1;else{e.streakB=b;e.streakN=1;}
      const shifted=applySway(e,id);
      if(hasCivic(e,'noStock')){
        e.techMul=e.techMul||{};
        for(const k in TECHS)if(!e.techs[k]&&(!TECHS[k].strategic||G.cfg.strategic))e.techMul[k]=(e.techMul[k]||1)*.92;
        e.rp[b]=0; // Existing civic trade-off: completion surplus is spent on discounts.
      }
      recalcMods(e);if(typeof facEvent==='function')facEvent(e,'tech');
      if(!e.ai){
        const up=shifted.filter(x=>x.up).map(x=>TECHS[x.id].n),dn=shifted.filter(x=>!x.up).map(x=>TECHS[x.id].n);
        if(dn.length)say('Yan kazanım: '+dn.join(', ')+' ucuzladı','sci');
        if(up.length)say('Ödünleşim: '+up.join(', ')+' pahalandı','sci');
        say('Araştırma tamamlandı — '+t.n,'sci');
        if(t.unlock&&SHIPS[t.unlock])say(SHIPS[t.unlock].n+' inşa edilebilir','sci');
      }
    }
    syncResearchPlan(e);
  }else if(basicScienceComplete(e)){
    // The old idle branch discarded this income instead of funding ascension.
    e.res.ara=0;e.rp.fiz=(e.rp.fiz||0)+income;
  }
  // If the catalog is broken and nothing is ready, retain unspent income.
  ascendTick(e);
}
function techOrigin(id){
  const origin=TECHS[id]&&TECHS[id].origin;
  const icons={doctrine:'◆',ethic:'⚖',species:'◈'};
  if(origin&&TECHS[id].requirements){const c=researchConditions(id);return {kind:origin.kind,icon:[...new Set(c.map(q=>icons[q.kind]))].join(''),label:c.map(q=>q.label).join(' ve '),condition:'Gerekli: '+c.map(q=>q.label).join(' ve ')};}
  if(!origin || !icons[origin.kind])return null;
  return {kind:origin.kind,icon:icons[origin.kind],label:String(origin.label||origin.kind),condition:String(origin.condition||'')};
}
function techBenefits(id){
  const t=TECHS[id];if(!t)return {effects:[],unlocks:[]};
  const labels={...TRAIT_LABEL,militaryBuildMul:'Askerî gemi üretim hızı',opBonus:'Sabotaj başarı bonusu',defFlat:'Sistem savunması',capFlat:'Filo kapasitesi',shMul:'Kalkan',eShMul:'Düşman kalkanı',eDmgMul:'Düşman hasarı',buildMul:'İnşa hızı',alaMul:'Alaşım',colCost:'Koloni gemisi maliyeti'};
  const effects=Object.entries(t.e||{}).filter(([,v])=>typeof v==='number'&&v!==0).map(([k,v])=>
    (labels[k]||k)+' '+(v>0?'+':'−')+((FLAT_KEYS[k]||k==='defFlat')?Math.abs(v):'%'+Math.round(Math.abs(v)*100)));
  const unlocks=[];
  for(const [key,ship] of Object.entries(SHIPS))if(ship.tech===id||t.unlock===key)unlocks.push('Gemi: '+ship.n);
  for(const catalog of [BUILDINGS,STRUCTS])for(const item of Object.values(catalog))if(item.tech===id)unlocks.push('Yapı: '+item.n);
  if(t.unlockHab)unlocks.push('Habitat bilgisi (yeni habitat: '+HABITAT_LOCK_TEXT+')');
  if(t.terra===1)unlocks.push('Terraform: 1. kademe (+12 yaşanabilirlik puanı)');
  if(t.terra===2)unlocks.push('Terraform: 3. kademeye kadar');
  if(id==='m_gaia')unlocks.push('Parçalanmış dünyaları terraform etme');
  return {effects,unlocks:[...new Set(unlocks)]};
}
function researchHistory(e,branch='all'){
  return Object.keys(TECHS).filter(id=>e.techs[id]&&(branch==='all'||TECHS[id].b===branch)).map(id=>({id,...(e.research&&e.research.history[id]||{source:'legacy'})}))
    .sort((a,b)=>(b.day??-1)-(a.day??-1)||TECHS[a.id].b.localeCompare(TECHS[b.id].b)||TECHS[a.id].t-TECHS[b.id].t||a.id.localeCompare(b.id));
}

/* teknoloji maliyeti: temel × çapraz etki × dal uzmanlık indirimi */
function techCost(e, id){
  const t = TECHS[id];
  if (!t) return 0;
  let mul = (e.techMul && e.techMul[id]) || 1;
  const need = hasCivic(e,'streak2') ? 2 : 3;
  if (e.streakB === t.b && (e.streakN||0) >= need) mul *= hasCivic(e,'streak2') ? .80 : .90;
  return Math.round(t.c * mul);
}
function applySway(e, id){
  const t = TECHS[id];
  if (!t || !t.sway) return [];
  e.techMul = e.techMul || {};
  const notes = [];
  let boost = hasPerk(e,'labFocus') ? 1.5 : 1;
  if (hasCivic(e,'synth')) boost *= 1.6;
  for (const k in t.sway){
    if (e.techs[k]) continue;
    const raw = t.sway[k];
    const scaled = raw > 1 ? 1 + (raw - 1) * boost : 1 - (1 - raw) * boost;
    e.techMul[k] = (e.techMul[k] || 1) * scaled;
    if (TECHS[k]) notes.push({id:k, up: t.sway[k] > 1});
  }
  return notes;
}
function availTechs(e, branch){
  const out = [];
  for (const id in TECHS){
    const t = TECHS[id];
    if (t.b !== branch || !researchReady(e,id)) continue;
    out.push(id);
  }
  return out.sort((a,b)=>techCost(e,a)-techCost(e,b));
}
/* ═══ FAZ 53: KADİM ARAŞTIRMA ═══
   Ağaç tükendiğinde araştırma puanı boşa gitmez; giderek
   pahalılaşan bir döngüye akar. Bilim zaferinin son şartı. */
function ascendTick(e){
  if (!e || e.dead) return;
  const total = BASE_TECH_IDS.length;
  const done = BASE_TECH_IDS.filter(t => e.techs[t]).length;
  if (done < total) return;
  e.ascend = e.ascend || 0;
  e.ascendP = e.ascendP || 0;
  let gelir = 0;
  for (const b of ['fiz','top','muh']){
    if (!e.rq[b]){ gelir += (e.rp[b] || 0); e.rp[b] = 0; }
  }
  if (gelir <= 0) return;
  e.ascendP += gelir;
  const bedel = 4200 * Math.pow(1.35, e.ascend);
  if (e.ascendP >= bedel){
    e.ascendP -= bedel;
    e.ascend++;
    if (e.id === 0)
      say('✦ KADİM ARAŞTIRMA ' + e.ascend + '/' +
          (typeof ASCEND_NEED !== 'undefined' ? ASCEND_NEED : 12) +
          ' tamamlandı', 'sci');
  }
}

function autoResearch(e, branch, plan){
  const planned=researchPlannedNext(e,branch,plan);
  if(planned){setResearchCurrent(e,branch,planned);return;}
  if(researchMode(e)==='manual'){setResearchCurrent(e,branch,null);return;}
  const strategic=aiStrategicResearch(e,branch);
  if(strategic){setResearchCurrent(e,branch,strategic);return;}
  const av = availTechs(e, branch).filter(id=>!TECHS[id].strategic);
  if (!av.length){ setResearchCurrent(e,branch,null); return; }
  if (e.ai || researchMode(e)!=='manual'){
    const race = RACES[e.race];
    const scored = av.map(id => {
      const t = TECHS[id]; let s = 1/Math.sqrt(techCost(e,id));
      if(t.origin)s*=1.65;
      if(e.ai&&e.aiStrategy){
        const q=e.aiStrategy;
        if(q.plan?.focus==='science'&&t.e.araMul)s*=1.25;
        if(q.plan?.focus==='trade'&&(t.e.eneMul||t.e.dipMul))s*=1.20;
        if(q.plan?.focus==='military'&&(t.e.alaMul||t.e.capFlat||t.e.upMul))s*=1.20;
        if(['war','defend'].includes(q.goal)&&(t.unlock||t.e.dmgMul||t.e.capFlat||t.e.alaMul))s*=1.25;
        if(q.needs?.includes('ene')&&t.e.eneMul)s*=1.8;
        if(q.needs?.includes('min')&&t.e.minMul)s*=1.8;
        if(q.needs?.includes('yiy')&&t.e.yiyMul)s*=1.8;
        const demand=(e.factions||[]).find(x=>x.k==='bilim'&&x.mood<35&&x.pow>=20);
        if(demand&&t.e.araMul)s*=1.2;
      } // Eligible identity research, without starving cheaper fundamentals.
      if((e.ethics.mil||0)>0 && t.unlock)s*=1.15;
      const pr = (typeof aiProfile === 'function') ? aiProfile(e) : {war:race.agr, sci:.5, eco:.5};
      if (t.unlock) s *= 1.8 + pr.war * .9;               // gemi sınıfı açan tekno savaşçıya çok değerli
      if (t.e.dmgMul || t.e.hullMul || t.e.shMul) s *= (.6 + pr.war * 1.5);
      if (t.e.eDmgMul || t.e.eShMul) s *= (.6 + pr.war * 1.3);
      if (t.e.dipMul) s *= (.4 + race.dip);
      if (t.e.araMul) s *= (.7 + pr.sci * .9);
      if (t.e.minMul || t.e.alaMul || t.e.eneMul) s *= 1.25 + pr.eco * .4;
      if (t.e.capFlat) s *= (.8 + pr.war * .8);

      /* ═══ FAZ 27: SÜPER SİLAH TEKNOLOJİSİ ═══
         AI hiç Colossus üretemiyordu; kök neden m_yildiz'ın
         araştırma sırasında hiç seçilmemesiydi (skoru düşük,
         maliyeti devasa). Militarist ve alaşım zengini AI için
         ağırlık ×10'a çıkarılıyor. */
      /* FAZ 36: Gaia Mühendisliği — kriz sonrası ölü dünyaları
         dirilten AI için değerli. Enkaz varsa ağırlık artar. */
      if (id === 'm_gaia'){
        let enkaz = 0;
        for (const sy of G.sys){
          if (sy.owner !== e.id) continue;
          for (const pl of sy.planets) if (pl.shattered) enkaz++;
        }
        /* FAZ 41: ×1.8/enkaz yetmiyordu (100 yılda 0 terraform).
           Enkazı olan AI için Gaia Mühendisliği artık ezici
           öncelik — ölü dünya sayısıyla katlanarak artıyor. */
        if (enkaz) s *= (1 + enkaz * 6.5);
      }
      if (typeof SHIPS !== 'undefined' && SHIPS.col_s &&
          SHIPS.col_s.tech === id){
        const P = (typeof personaOf === 'function') ? personaOf(e) : null;
        const militarist = (P && P.n === 'Militarist') || pr.war > .70;
        const zengin = (e.inc && e.inc.ala || 0) > 60;
        if (militarist || zengin){
          s *= 10;
          /* İkisi birden ise daha da öncelikli */
          if (militarist && zengin) s *= 1.6;
        }
      }
      return {id, s};
    }).sort((a,b)=>b.s-a.s);
    setResearchCurrent(e,branch,scored[0].id);
  } else {
    setResearchCurrent(e,branch,av[0]);
  }
}

/* ---------- inşa ---------- */
// Bütün sipariş ve tamamlanma yollarının ortak teknoloji/özel izin kapısı.
function shipBuildAccess(e, cls){
  if (!e || e.dead) return {ok:false, why:'Üretici devlet geçersiz'};
  const d = Object.prototype.hasOwnProperty.call(SHIPS, cls) && SHIPS[cls];
  if (!d) return {ok:false, why:'Bilinmeyen gemi'};
  if(d.strategic&&!G.cfg.strategic)return {ok:false,why:'Bu kayıt stratejik üretim içermiyor'};
  if (d.crisisOnly && !e.crisisSide) return {ok:false, why:'Yalnız kriz tarafı üretebilir'};
  if (d.culture){const why=cultureStructIssue(e,d.culture)||(cls==='den'&&!cultureOps(e,'tek').length?'Saha Kırıcı araştırması gerekli':cls==='por'?culturePortalYardIssue(e):'');if(why)return {ok:false,why};}
  if (d.tech && !(e.techs && e.techs[d.tech]))
    return {ok:false, why:'Araştırma gerekli: ' + (TECHS[d.tech] ? TECHS[d.tech].n : d.tech)};
  if(cls==='hzir'&&!e.techs.m_zirhli)return {ok:false,why:'Araştırma gerekli: '+TECHS.m_zirhli.n};
  if (cls === 'col_s' && councilExists() && G.council.laws.colYasak && inCouncil(e))
    return {ok:false, why:'Süper Silah Yasağı yürürlükte'};
  return {ok:true};
}
function canBuildShip(e, cls){
  if (!shipBuildAccess(e, cls).ok) return false;
  return !missingStock(e,shipCost(e,cls));
}
/* ÖZEL-MATERYAL-EKONOMİSİ.0 (38): proje / gemi / yapı ödemesi imzalı özel materyal sevkiyatına ayrılmış stoğu harcamaz
   (Commerce.committed; normal mal ve sözleşmesiz durum 0 → eski davranış). */
function strategicCommitted(e,r){return isStrategicResource(r)&&typeof Commerce!=='undefined'&&G.commerce?Commerce.committed(e,r):0;}
function stockAvailable(e,r){return (e.res[r]??0)-strategicCommitted(e,r);}
function strategicStockText(e,r){const own=Math.floor((e.res[r]||0)*100)/100,held=strategicCommitted(e,r);
  return held?'stok '+Math.floor(own)+' · ayrılmış '+held+' · kullanılabilir '+Math.max(0,Math.floor(own-held)):'stok '+Math.floor(own);}
function missingStock(e,cost){return Object.keys(cost).find(r=>stockAvailable(e,r)<cost[r]);}
function shipCost(e, cls){
  const d = SHIPS[cls], out = {};
  let disc = (cls === 'kol') ? (1 + e.mods.colCost) : 1;
  /* FAZ 54: Kriz Hazırlığı tasarısı gemi maliyetini düşürür */
  disc *= (1 + ((e.mods && e.mods.shipCost) || 0));
  const base = d.costOff&&!G.cfg.strategic?d.costOff:d.cost;   /* BB4: özel materyal kapalı dünyada olağan kaynakla daha pahalı karşılık */
  for (const r in base) out[r] = isStrategicResource(r)?base[r]:Math.max(1,Math.round(base[r]*disc));
  return out;
}
function hasYard(sys){
  return yardCount(sys)>0;
}
/* sistemdeki toplam tersane sayısı — aynı anda kaç gemi yapılabilir */
function yardCount(sys){
  const owner=shipyardOwner(sys);
  if(owner<0)return 0;
  let n=hasStructYard(sys,owner)?2:0;
  for(const p of sys.planets)if(p.col&&p.owner===owner)n+=p.col.b.tersane||0;
  return n;
}
/* ═══════════════════════════════════════════════════════════════════
   FAZ 47 — DONANMA İNŞA UYKUSU
   Oyuncunun kasası tükenirken ya da filo kapasitesi dolmuşken
   otomatik gemi kuyruğu ekonomiyi boğuyordu. Bu iki eşikte
   otomatik inşa uykuya geçer; ELLE inşa daima serbesttir.
   ═══════════════════════════════════════════════════════════════════ */
const NAVY_SLEEP_ALA = 500;      // kasa alaşımı bu değerin altındaysa
const NAVY_SLEEP_CAP = .90;      // kapasite doluluk oranı

function navyAsleep(e){
  if (!e) return false;
  if ((e.res.ala || 0) < NAVY_SLEEP_ALA) return {uyku:true, why:'kasa'};
  const kul = (typeof fleetUsage === 'function') ? fleetUsage(e) : 0;
  const cap = Math.max(1, e.cap || 1);
  if (kul / cap >= NAVY_SLEEP_CAP) return {uyku:true, why:'kapasite'};
  return {uyku:false};
}

// 93E.1: One duration formula for paid orders and reinforcement delivery estimates.
// Existing jobs retain their paid duration; only new military jobs receive this bonus.
function shipProductionDays(e,cls){
  const d=SHIPS[cls], military=d.rol==='sav';
  const blood=hasCivic(e,'blood')&&Object.values(e.war||{}).some(Boolean)?.25:0;
  const speed=1+(e.mods.buildMul||0)+(military?(e.mods.militaryBuildMul||0)+(e.mods.shipSpeed||0)+blood:0);
  return Math.max(1,Math.round((d.days||d.sz*14+16)/Math.max(.1,speed)));
}
function queueShip(e, sys, cls, oto){
  if (!shipBuildAccess(e, cls).ok || !sys || G.emps[e.id] !== e ||
      G.sys[sys.id] !== sys) return false;
  /* ═══ FAZ 59: SABOTE EDİLMİŞ TERSANE ═══
     Kilitli tezgâhta gemi üretilemez — oyuncu da AI da. */
  if (sys && sys.yardLock && sys.yardLock > (G.memAge || 0)){
    if (e && e.id === 0 && !oto)
      say('⚓ ' + sys.name + ' tersanesi sabote edilmiş — ' +
          (sys.yardLock - (G.memAge || 0)) + ' ay kapalı', 'war');
    return false;
  }
  /* FAZ 47: yalnız OTOMATİK çağrılar uykuya tabidir */
  if (oto){
    const uy = navyAsleep(e);
    if (uy.uyku) return false;
  }
  if (shipyardOwner(sys)!==e.id || !hasYard(sys)) return false;
  const part=cultureHull(e,sys),c = cultureHullCost(shipCost(e, cls),part);
  if(missingStock(e,c))return false;
  if(part)cultureOpEnd(e,part);
  for (const r in c) e.res[r] -= c[r];
  const days = shipProductionDays(e,cls);
  sys.queue.push({cls, e:e.id, left:days, tot:days, paid:{...c}});
  if(typeof aiPlanEvent==='function')aiPlanEvent(e,'ship-paid',{system:sys.id,cls,paid:{...c}});
  return true;
}
// 93A.1: Kimlik üzerinden iptal; kuyruk indeksi üretim bitince başka işe kayabilir.
// Bina iptaliyle aynı politika: kaydedilmiş gerçek ödeme tamamen geri verilir.
// Eski v8 işlerinde ödeme makbuzu yoksa bugünkü maliyetten iade uydurulmaz.
function shipCancellationQuote(e,sys,orders){
  if(!e || e.dead || G.emps[e.id]!==e || !sys || G.sys[sys.id]!==sys || shipyardOwner(sys)!==e.id)
    return {ok:false,why:'Kendi tersaneni seç'};
  if(!Array.isArray(orders) || !orders.length || new Set(orders).size!==orders.length ||
      orders.some(q=>!q || q.e!==e.id || !sys.queue.includes(q)))
    return {ok:false,why:'Sipariş listesi değişti; kuyruğu yeniden aç'};
  const refund={},fedRefund={};let legacy=0;
  for(const q of orders){
    /* BETA-FED-FLEET.0: federal sipariş ortak fondan ödendi; iptalde ödeme federal fona döner (kişisel kasaya değil) */
    if(q.fed!==undefined){for(const [r,v] of Object.entries(q.fedPaid||{}))if(Number.isFinite(v)&&v>0)fedRefund[r]=(fedRefund[r]||0)+v;continue;}
    const paid=q.paid;
    if(!paid || typeof paid!=='object' || Array.isArray(paid) || !Object.keys(paid).length ||
      Object.entries(paid).some(([r,v])=>!Object.prototype.hasOwnProperty.call(RES,r) || !Number.isFinite(v) || v<0)){
      legacy++;continue;
    }
    for(const [r,v] of Object.entries(paid))refund[r]=(refund[r]||0)+v;
  }
  if(Object.entries(refund).some(([r,v])=>!Number.isFinite(v) || !Number.isFinite(e.res[r]+v)))
    return {ok:false,why:'Kaynak iadesi hesaplanamadı'};
  return {ok:true,count:orders.length,refund,legacy,...(Object.keys(fedRefund).length?{fedRefund}:{})};
}
function cancelShipOrders(e,sys,orders,stopLoop=false){
  const quote=shipCancellationQuote(e,sys,orders);
  if(!quote.ok)return quote;
  const selected=new Set(orders);
  for(const q of orders)if(q.fed!==undefined&&typeof fedRefundOrder==='function')fedRefundOrder(sys,q);   // kuyruktan çıkar + fona tek iade
  sys.queue=sys.queue.filter(q=>!selected.has(q));
  if(stopLoop)delete sys.loopBuild;
  for(const [r,v] of Object.entries(quote.refund))e.res[r]+=v;
  return quote;
}
// Eski kayıttaki kilitli işler korunur; açık işler bunların arkasında takılmaz.
function activeShipQueue(sys){
  const active = [], slots = yardCount(sys), owner=shipyardOwner(sys);
  if (sys.yardLock && sys.yardLock > (G.memAge || 0)) return active;
  if (sys.cOff && cultureOff(sys,'tersane')) return active;
  const pool=cultureDockIndex(sys,owner);   // IM3: havuzdaki sipariş tersane yuvası tutmaz
  for (let i=0; i<sys.queue.length && active.length<slots; i++){
    const q=sys.queue[i], e=G.emps[q.e];
    if (i===pool) continue;
    if (e && owner===e.id && !fleetDelivery(sys,q)?.hold && shipBuildAccess(e,q.cls).ok) active.push(i);
  }
  if (pool>=0 && !(sys.cr>0) && !fleetDelivery(sys,sys.queue[pool])?.hold){active.push(pool);active.sort((a,b)=>a-b);}
  return active;
}
/* ═══════════════════════════════════════════════════════════════════
   FAZ 13 — ZAMANLI İNŞAAT KUYRUĞU
   Bina artık anında bitmiyor. sys.work (uzay yapıları) ile aynı
   kalıbı izler: col.q dizisine girer, colonyBuildTick her gün
   ilerletir. Kuyruktaki işler slot ve max sınırlarına dahildir,
   yoksa aynı binadan sınırsız sıraya alınabilirdi.
   ═══════════════════════════════════════════════════════════════════ */

/* Kuyruktaki işler dahil dolu slot sayısı */
function colonyQueued(col){
  if (!col.q || !col.q.length) return 0;
  /* Yıkım işleri slot DOLDURMAZ — tersine boşaltacaklar */
  let n = 0;
  for (const w of col.q) if (!w.dem) n++;
  return n;
}
/* Kuyruktaki toplam iş (inşa + yıkım) — arayüz sayacı için */
function colonyJobs(col){ return (col.q && col.q.length) || 0; }
function colonyQueuedOf(col, key){
  if (!col.q) return 0;
  let n = 0;
  for (const w of col.q) if (w.key === key && !w.dem) n++;
  return n;
}

/* İnşa süresi (gün): maliyet ne kadar ağırsa o kadar uzun,
   imparatorluğun inşa gücü (buildMul) kısaltır. */
function buildDays(e, key){
  const B = BUILDINGS[key];
  let agirlik = 0;
  for (const r in B.c) agirlik += B.c[r] * (r === 'ala' ? 2.2 : r === 'ene' ? .8 : 1);
  /* 120 mineral ≈ 60 gün (2 ay); taban 30 gün, tavan 360 gün */
  let gun = 30 + agirlik * .42;
  const hiz = 1 + ((e.mods && e.mods.buildMul) || 0);
  gun = gun / Math.max(.35, hiz);
  return clamp(Math.round(gun), 20, 360);
}

function buildingCost(e,key){const B=BUILDINGS[key],factor=key==='kale'&&hasCivic(e,'fortress')?.60:1;return Object.fromEntries(Object.entries(B?.c||{}).map(([k,v])=>[k,Math.round(v*factor)]));}
function strategicExtraction(e){
  if(e.wild||e.crisisSide||e.res.ene<0)return;
  let extracted=false;
  for(const site of e.colonies){
    const sys=G.sys[site.s],pl=sys?.planets[site.p],key=pl?.strategic;
    if(!key||pl.owner!==e.id||!pl.col||sys.cr>0)continue;
    const material=STRATEGIC[key];
    if(!material?.mine||!pl.col.b[material.mine]||!e.techs[material.extract]||pl.shattered)continue;
    const staffing=colonyStaffing(pl.col);
    if(key==='bio'){
      if(staffing<=0||e.res.yiy<2*staffing)continue;
      e.res.yiy-=2*staffing;
    }
    const yieldAmount=material.rate*staffing;
    e.res[key]=Math.min(Number.MAX_SAFE_INTEGER,(e.res[key]??0)+yieldAmount);
    extracted=true;
  }
  for(const key of strategicOrbitalSites(e)){
    const material=STRATEGIC[key];
    if(e.res.ene<material.energy)continue;
    /* UZAY-ALTYAPI.0 A4: Biyomadde yörünge istasyonu koloni tesisi gibi 2 yiyecek ister (işgücü yok: tam verim); yoksa üretmez. */
    if(material.food&&(e.res.yiy||0)<material.food)continue;
    if(material.food)e.res.yiy-=material.food;
    e.res.ene-=material.energy;
    e.res[key]=Math.min(Number.MAX_SAFE_INTEGER,(e.res[key]??0)+material.rate);
    extracted=true;
  }
  if(extracted&&typeof EconomyLedger!=='undefined')EconomyLedger.sync('Stratejik hammadde çıkarma','production');
}
/* ÖZEL-MATERYAL-EKONOMİSİ.0: yatak binasının yol / tek aktif üretim kapısı (gerekçe metni; yoksa null). Yalnız deposit binaları. */
function strategicBuildingIssue(e,pl,key){
  const B=BUILDINGS[key];if(!B?.deposit)return null;
  if(!G.cfg.strategic||pl?.strategic!==B.deposit)return 'Bu konumda gerekli stratejik yatak yok';
  /* habOnly: gerçek koloni binası uygunluğu (yüzey kolonisi; habitat kolonisinde kurulmaz — Aether ayırıcısı istisnası korunur).
     ÇIKARIM-TERRAFORM.0: bu yalnız koloni tesisinin kapısıdır, yörünge yolunu etkilemez. */
  if(B.habOnly&&!strategicDepositColonizable(pl)&&!(B.deposit==='nul'&&!strategicWorldV2()))return 'Kolonileştirilemeyen dünya: '+B.n+' yüzey kolonisi ister; yatak yörünge tesisiyle işlenebilir';
  const orbit=STRATEGIC[B.deposit].orbit;if(!orbit)return null;
  const c=e.colonies.find(c=>G.sys[c.s]?.planets[c.p]===pl),sys=c?G.sys[c.s]:G.sys.find(s=>s.planets.includes(pl));
  if(!sys)return 'Bu konumda gerekli stratejik yatak yok';
  /* ÇIKARIM-TERRAFORM.0 A3: yatağın yörünge tesisi (HER sahipte — yetkisiz yabancı tesis yanında ikinci tesisle atlama yok;
     kurulu, inşadaki ya da gemi görevi) koloni tesisini kilitler; aynı sistemde aynı türden birden çok yatak varken yörünge
     tesisi belirsiz → fail-closed. */
  const h=strategicDepositHolder(sys,pl,B.deposit,'colony');
  if(h)return strategicDepositSites(sys,B.deposit).length>1?'Bu sistemde aynı türden birden çok yatak ve bir yörünge tesisi var: yatak belirsiz':strategicDepositHolderText(h,B.deposit);
  return null;
}
function buildingSiteIssue(e,pl,key){
  if(!Object.hasOwn(BUILDINGS,key)||!pl.col||pl.owner!==e.id)return 'Kendi kolonini seç';
  const B=BUILDINGS[key];
  if((B.deposit||B.strategic)&&!G.cfg.strategic)return 'Özel materyaller bu galakside kapalı';
  if(B.deposit&&pl.strategic!==B.deposit)return 'Gezegende uygun materyal yatağı yok';
  if(B.tech&&!e.techs[B.tech])return 'Gereken araştırma: '+TECHS[B.tech].n;
  return B.deposit?strategicBuildingIssue(e,pl,key):null;
}
function buildingQueueIssue(e,pl,key){
  const B=BUILDINGS[key],col=pl.col;
  /* Kuyruktakiler de sayılır: aynı binadan max'ı aşacak sipariş verilemez */
  if((col.b[key]||0)+colonyQueuedOf(col,key)>=B.max)return 'Bu yapı için adet sınırı dolu';
  if(colonyUsed(col)+colonyQueued(col)>=colonySlots(col,e,pl))return 'Boş yapı yuvası yok';
  return null;
}
function buildingOrderCost(e,pl,key){
  if(buildingSiteIssue(e,pl,key)||buildingQueueIssue(e,pl,key))return null;
  const cost=buildingCost(e,key);
  if(missingStock(e,cost))return null;

  return cost;
}
function queueBuilding(e, sys, pl, key){
  const cost=buildingOrderCost(e,pl,key);
  if (!cost) return false;
  const col=pl.col;

  /* Kaynak PEŞİN alınır — iptal edilirse birebir iade edilir */
  const odenen = {};
  for (const r in cost){ e.res[r] -= cost[r]; odenen[r] = cost[r]; }

  const gun = buildDays(e, key);
  col.q = col.q || [];
  col.q.push({key, left: gun, tot: gun, paid: odenen, s: sys.id, p: pl.i});
  if(typeof aiPlanEvent==='function')aiPlanEvent(e,'building-paid',{system:sys.id,planet:pl.i,key,paid:{...odenen}});
  return true;
}

/* Günlük ilerleme — dailyTick çağırır (structTick ile aynı ritim) */
function colonyBuildTick(dt){
  for (const sys of G.sys){
    for (const pl of sys.planets){
      const col = pl.col;
      if (!col || !col.q || !col.q.length) continue;
      const e = G.emps[pl.owner];
      if (!e || e.dead){ col.q.length = 0; continue; }

      /* Yalnızca en öndeki iş ilerler — kuyruk gerçekten SIRA */
      const w = col.q[0];
      w.left -= dt;
      if (w.left > 0) continue;

      col.q.shift();
      const B = BUILDINGS[w.key];

      /* ── YIKIM İŞİ ── */
      if (w.dem){
        if ((col.b[w.key] || 0) <= 0) continue;          // bina zaten yok
        const replacement=w.replacement;
        if(replacement){
          // A strategic demolition frees its slot only if its intended
          // building can be paid for and queued before any salvage credit.
          if(!e.ai||replacement.owner!==e.id||colonyJobs(col)||
             typeof replacement.key!=='string'||replacement.key===w.key||!Object.hasOwn(BUILDINGS,replacement.key)||
             !aiCanFinishReplacement(e,sys,pl,w))continue;
          const original=col.b;
          col.b={...original,[w.key]:original[w.key]-1};
          if(!col.b[w.key])delete col.b[w.key];
          if(!queueBuilding(e,sys,pl,replacement.key)){col.b=original;continue;}
        }else{
          col.b[w.key]--;
          if (col.b[w.key] <= 0) delete col.b[w.key];
        }
        for (const r in (w.refund || {})) e.res[r] = (e.res[r]||0) + w.refund[r];
        sys.def = sysDefense(sys);
        recalcMods(e);
        if (pl.owner === 0){
          const hurda = Object.keys(w.refund || {})
            .map(r => RES[r].ico + w.refund[r]).join(' ');
          say(B.n + ' yıkıldı — ' + (col.name || pl.name) +
              (hurda ? ' · hurda ' + hurda : ''), 'win');
        }
        continue;
      }

      /* Bitiş anında slot hâlâ uygun mu? (nüfus düşmüş olabilir)
         ÇIKARIM-TERRAFORM.0 A4: yatak binası tamamlanırken aynı yatağın yörünge tesisi kurulu / inşadaysa (eski / çakışmalı kayıt)
         ikinci çıkarıcı kurulmaz; peşin ödeme aynı iade yoluyla bir kez geri verilir. */
      const depositLock=B.deposit&&STRATEGIC[B.deposit]?.orbit&&(sys.built?.[STRATEGIC[B.deposit].orbit]!==undefined||sys.work?.some(x=>x.key===STRATEGIC[B.deposit].orbit));
      if ((col.b[w.key]||0) >= B.max || depositLock ||
          colonyUsed(col) >= colonySlots(col, e, pl)){
        /* Yer kalmadı: kaynak iade edilir, inşaat düşer */
        for (const r in w.paid) e.res[r] = (e.res[r]||0) + w.paid[r];
        if (pl.owner === 0)
          say(B.n + ' tamamlanamadı — '+(depositLock?'yatakta yörünge tesisi var':'yer kalmadı')+', kaynak iade edildi', 'war');
        continue;
      }
      col.b[w.key] = (col.b[w.key]||0) + 1;
      cultureAwardBuilding(e,sys,pl,w.key);
      sys.def = sysDefense(sys);
      if (pl.owner === 0) say(B.n + ' tamamlandı — ' + (col.name || pl.name), 'win');
    }
  }
}

/* ── FAZ 14: BİNA YIKIMI ──
   Yıkım da bir İŞTİR: aynı col.q kuyruğuna girer, inşaattan kısa
   sürer ve tamamlanınca slotu boşaltır. Sökülen malzemenin bir
   kısmı geri kazanılır. */
function demolishDays(e, key){
  /* Yıkım inşaatın ~%40'ı kadar sürer, taban 15 gün */
  return clamp(Math.round(buildDays(e, key) * .40), 15, 120);
}
function demolishRefund(key){
  const B = BUILDINGS[key];
  const out = {};
  for (const r in B.c) out[r] = Math.round(B.c[r] * .35);   // %35 hurda değeri
  return out;
}

function queueDemolish(e, sys, pl, key, replacement){
  const col = pl.col;
  if (!col || pl.owner !== e.id) return false;
  if (!BUILDINGS[key]) return false;
  /* Zaten yıkım sırasında olanları düş */
  let sirada = 0;
  if (col.q) for (const w of col.q) if (w.dem && w.key === key) sirada++;
  if ((col.b[key] || 0) - sirada <= 0) return false;
  /* Son santral yıkılamaz — koloni tamamen ölmesin */
  if (key === 'santral' && (col.b.santral || 0) - sirada <= 1) return false;

  const gun = demolishDays(e, key);
  col.q = col.q || [];
  const job={key, left: gun, tot: gun, dem: true,
             paid: {}, refund: demolishRefund(key), s: sys.id, p: pl.i};
  if(e.ai&&replacement&&replacement.key!==key&&Object.hasOwn(BUILDINGS,replacement.key)){
    job.replacement={key:replacement.key,owner:e.id,choices:{...replacement.choices}};
  }
  col.q.push(job);
  return true;
}

/* İptal: kaynak ANINDA ve BİREBİR iade edilir */
function cancelBuild(e, sys, pl, idx){
  const col = pl.col;
  if (!col || !col.q || !col.q[idx]) return false;
  if (pl.owner !== e.id) return false;
  const w = col.q[idx];
  /* Çift iade koruması: kayıt kuyruktan ÖNCE düşürülür */
  col.q.splice(idx, 1);
  if (w.refunded) return false;
  w.refunded = true;
  /* Yıkım emrinde peşin ödeme yoktur — iade de yoktur */
  if (w.dem){
    if (e.id === 0) say(BUILDINGS[w.key].n + ' yıkım emri iptal edildi');
    return true;
  }
  for (const r in w.paid) e.res[r] = (e.res[r]||0) + w.paid[r];
  if (e.id === 0){
    const dokum = Object.keys(w.paid).map(r => RES[r].ico + Math.round(w.paid[r])).join(' ');
    say(BUILDINGS[w.key].n + ' iptal edildi — ' + dokum + ' iade edildi');
  }
  return true;
}

/* ---------- TERRAFORM & HABİTAT ---------- */
function terraLevelMax(e){
  if (e.techs && e.techs.t_terra2) return 3;
  if (e.techs && e.techs.t_terra1) return 1;
  return 0;
}
/* ÇIKARIM-TERRAFORM.0: normal (koloni) terraform ile Gaia (ölü dünya) terraformu ayrı adlarla. Eski iki argümanlı
   canTerraform / startTerraform aşağıdaki Gaia tanımlarınca gölgeleniyordu: koloni kartındaki TERRAFORM düğmesi Gaia işlevine
   gidip sessizce başarısız oluyor, yine de "Terraform başladı" yazıyordu. Sonuç biçimi iki yolda {ok,why}. */
function terraformMissing(e, cost){
  const eksik = [];
  for (const r in cost){ const d = cost[r] - (e.res[r] || 0); if (d > 0) eksik.push(Math.ceil(d) + ' ' + (RES[r] ? RES[r].n : r)); }
  return eksik.length ? 'Yetersiz kaynak: ' + eksik.join(', ') + ' eksik' : '';
}
function terraformNote(e, msg, cls){ if (e && e.id === 0) say(msg, cls); }   /* MP: uzak insanın sahibi olduğu iş için mp-core sarar */
function colonyTerraformInfo(e, sys, pl){
  const lvl = pl ? (pl.terra || 0) : 0, max = e ? terraLevelMax(e) : 0;
  const top = Math.min(max, TERRA_STEPS.length), step = lvl < TERRA_STEPS.length ? TERRA_STEPS[lvl] : null;
  const fail = why => ({ok:false, why, lvl, max, step});
  if (!e || !pl) return fail('Gezegen bulunamadı');
  if (pl.shattered) return fail('Ölü dünya: Gaia terraformu gerekir');
  if (!pl.col || pl.owner !== e.id || (sys && sys.planets && sys.planets[pl.i] !== pl)) return fail('Yalnız kendi kolonin terraform edilebilir');
  if (PLANETS[pl.t].k !== 'hab') return fail('Yalnız yaşanabilir sınıf dünyada terraform yapılır');
  if (pl.terraJob) return fail('Terraform zaten sürüyor — ' + Math.max(0, Math.ceil(pl.terraJob.left / 30)) + ' ay kaldı');
  if (lvl >= TERRA_STEPS.length) return fail('Terraform en üst kademede');
  if (lvl >= top){
    const tek = max === 0 ? 't_terra1' : 't_terra2';
    return fail((TECHS[tek] ? TECHS[tek].n : tek) + ' araştırması gerekir');
  }
  const eksik = terraformMissing(e, {min:step.min, ene:step.ene});
  if (eksik) return fail(eksik);
  return {ok:true, why:'', lvl, max, step};
}
function canColonyTerraform(e, sys, pl){ const r = colonyTerraformInfo(e, sys, pl); return {ok:r.ok, why:r.why}; }
function startColonyTerraform(e, sys, pl){
  const r = colonyTerraformInfo(e, sys, pl);
  if (!r.ok) return {ok:false, why:r.why};
  const step = r.step;
  e.res.min -= step.min; e.res.ene -= step.ene;
  pl.terraJob = {left: step.ay * 30, tot: step.ay * 30};
  terraformNote(e, '🌍 Terraform başladı — ' + pl.name + ' · kademe ' + (r.lvl + 1) + ' · ' + step.ay + ' ay · +' + TERRA_BONUS + ' yaşanabilirlik', 'sci');
  return {ok:true};
}
/* ═══ HABITAT-KÜLTÜR-HAZIRLIK.0 D7–D8: YENİ HABİTAT ERİŞİMİNİN TEK KAPISI ═══
   Yeni habitat kurma yetkisi gelecekte İnşaat kültürünün (Kültür ve Medeniyet V3) gerçek açılımına bağlanacak. Bu ağaçta kültür
   düğümü / kimliği / şeması yok (V3 tasarım belgesi #117 ağacında bulunamadı); sahte kültür puanı, bedava yetki ya da otomatik hak
   uydurulmaz. t_habitat araştırması tek başına yetki VERMEZ; düğüm ve
   kimliği korunur (t_terra1 önkoşulu). Kurulu habitatlar (pl.hab), nüfus / üretim / Aether ayırıcısı ve habitatsız materyal yolları
   bu kapıdan geçmez. Çağıranlar canBuildNewHabitat / habitatAccess okur.
   KÜLTÜR-V3-ÇEKİRDEK: kapı yalnız kültür açık dünyada benimsenmiş IY1 (Yaşam Destek Modülü) ile açılır; kuruluş yerinde süreli iştir. */
const HABITAT_LOCK_TEXT = 'İnşaat kültürü ile açılacak';
function habitatAccess(e){
  if (cultureHas(e, 'IY1')) return {ok:true, why:'', source:'IY1'};
  return {ok:false, why:HABITAT_LOCK_TEXT, source:null};
}
function canBuildNewHabitat(e){ return !!e && habitatAccess(e).ok === true; }
/* Gezegen / sistem kuralları (erişimden bağımsız): kilitli durumda arayüzün gerekçe göstermesi için. */
function habitatSiteOk(e, sys, pl){
  if (!e || !sys || !pl) return false;
  if (pl.owner >= 0 || pl.col) return false;
  if (PLANETS[pl.t].k === 'hab') return false;        // yaşanabilir dünyaya gerek yok
  if (PLANETS[pl.t].k === 'ast') return false;
  if (cultureFirmAt(sys.id, sys.planets.indexOf(pl))) return false;   // KÜLTÜR-V3-KALİTE.3: şirket sahası
  if (sys.owner >= 0 && sys.owner !== e.id) return false;
  const claim = claimOf(sys);
  if (claim >= 0 && claim !== e.id && !e.war[claim]){
    // Açık Sınırlar doktrinine sahip komşunun bölgesine serbestçe yerleşilir
    if (!hasCivic(G.emps[claim], 'openborder')) return false;
  }
  return true;
}
/* habitat: yaşanamaz gezegene küçük yerleşim — teknoloji + gezegen kuralı + tek erişim kapısı (D7) */
function canHabitat(e, sys, pl){
  if (!e || !e.techs || !e.techs.t_habitat) return false;
  if (!canBuildNewHabitat(e)) return false;
  return habitatSiteOk(e, sys, pl);
}
function buildHabitat(e, sys, pl){
  if (!canHabitat(e, sys, pl)) return false;
  return cultureHabitat(e, sys, pl).ok;                // etüt + İnşaat Gemisi + süre
}
/* Tamamlanan habitat işi → koloni (bedel iş başlarken ödendi) */
function placeHabitat(e, sys, pl){
  territoryOwnerSet(pl, e.id);
  pl.hab = true;                                       // habitat kolonisi
  /* FAZ 21: kara savaşı altyapısı — shield (0-100) ve garrison.
     Bu fazda YALNIZCA veri; muharebe matematiği yazılmadı. */
  pl.col = {pop:2, stab:55, grow:0, b:{santral:1}, cap:5,
            name:pl.name + ' Habitatı', f:'sanayi', fcd:0,
            shield:0, garrison:0};
  initializeColonyAutomation(pl.col);
  /* FAZ 77A: koloni şoku — Öğrenen Sinapslar süreyi kısaltır */
  {
    const kisalt = 1 + ((e.mods && e.mods.colShock) || 0);   // -0.50 → yarı
    const ay = Math.max(0, Math.round(COL_SHOCK_MONTHS * kisalt));
    if (ay > 0){ pl.col.shock = (G.memAge || 0) + ay; pl.col.shockTot = ay; }
  }
  if (sys.owner < 0) territoryOwnerSet(sys, e.id);
  e.colonies.push({s:sys.id, p:pl.i});
  recalcMods(e);
  if (!e.ai) say('Habitat kuruldu — ' + pl.name, 'win');
  return true;
}

/* ---------- kolonizasyon ---------- */
/* ═══════════════════════════════════════════════════════════════════
   FAZ 76 — KOLONİ HEDEF KİLİDİ
   İki koloni gemisi aynı gezegene yollanınca ikisi de heba
   oluyordu. Artık gemi yola çıkarken gezegen pl.colonyClaim ile
   işaretleniyor; başka gemi orayı hedefleyemiyor. Kilidi koyan
   filo ölürse kilit kendiliğinden düşer.
   ═══════════════════════════════════════════════════════════════════ */
function colonyClaimedBy(pl, benimId){
  if (!pl || pl.colonyClaim === undefined) return false;
  if (pl.colonyClaim === benimId) return false;          // kendi kilidim
  const sahip = G.fleets.find(q => q.id === pl.colonyClaim && q.ships.length);
  if (!sahip){ delete pl.colonyClaim; return false; }    // sahibi ölmüş
  return true;
}

function claimColony(f, sys, pIdx){
  const pl = sys.planets[pIdx];
  if (!pl) return false;
  if (colonyClaimedBy(pl, f.id)) return false;
  /* Eski hedefimin kilidini bırak */
  if (f.ord && f.ord.t === 'kol'){
    const eski = G.sys[f.ord.s];
    const ep = eski && eski.planets[f.ord.p];
    if (ep && ep.colonyClaim === f.id) delete ep.colonyClaim;
  }
  pl.colonyClaim = f.id;
  return true;
}

function canColonize(e, sys, pl){
  /* FAZ 24: Parçalanmış dünya bir daha kolonileştirilemez */
  if (pl.shattered) return false;
  if (pl.owner >= 0 || habOf(e, pl) < 35) return false;
  if (sys.owner >= 0 && sys.owner !== e.id) return false;
  // başka bir imparatorluğun sınırları içindeyse, savaş yoksa yerleşemezsin
  const claim = claimOf(sys);
  if (claim >= 0 && claim !== e.id && !e.war[claim]) return false;
  return true;
}
/* ═══ FAZ 77A: KOLONİ ŞOKU ═══
   Yeni koloni hemen tam verim vermez; birkaç yıl ayak uydurur.
   "Öğrenen Sinapslar" bu süreyi yarıya indirir. */
const COL_SHOCK_MONTHS = 36;

function colonyShockMul(e, col){
  if (!col || !col.shock) return 1;
  const kalan = col.shock - (G.memAge || 0);
  if (kalan <= 0){ delete col.shock; return 1; }
  const toplam = col.shockTot || COL_SHOCK_MONTHS;
  /* 0.45 → 1.0 arası doğrusal toparlanma */
  return clamp(1 - (kalan / toplam) * .55, .45, 1);
}

/* Shared, side-effect-free ordinary colony state for settlement and AI forecasts. */
function initialColony(e, pl){
  const col = {pop: (hasCivic(e,'seedPop') ? 7 : 3) + (hasPerk(e,'migration') ? 3 : 0), stab:50, grow:0,
            b:{maden:1, santral:1, ciftlik:1}, cap:8, name:pl.name, f:'sanayi', fcd:0,
            shield:0, garrison:0};
  // Shared ordinary-colony acclimatization, including Learning Synapses.
  const shockMonths=Math.max(0,Math.round(COL_SHOCK_MONTHS*(1+(e.mods.colShock||0))));
  if(shockMonths>0){col.shock=(G.memAge||0)+shockMonths;col.shockTot=shockMonths;}
  return col;
}

function doColonize(e, sys, pl){
  territoryOwnerSet(pl, e.id);
  pl.col = initialColony(e, pl);
  initializeColonyAutomation(pl.col);
  if (sys.owner < 0) territoryOwnerSet(sys, e.id);
  e.colonies.push({s:sys.id, p:pl.i});
  recalcMods(e);
  if (typeof facEvent === 'function') facEvent(e,'colony');
  if (!e.ai) say('Koloni kuruldu — ' + pl.name, 'win');
  recordNews({category:'colony',empires:[e.id],system:sys.id,planet:pl.i,key:'colony:'+sys.id+':'+pl.i+':'+(pl.shareRev||0),title:'Yeni koloni',text:e.name+' — '+pl.name});
}

/* ---------- TİCARET AKIŞI ----------
   Ticaret anlaşmalı taraflar fazla kaynaklarını takas eder: bolluğu
   olan verir, kıtlığı olan alır ve satan taraf enerji kârı yapar. */
function tradeFlowTick(){
  // 96A: permissions and monthly AI planning create no resource transfer.
  // Only a physical Commerce.finish arrival credits its recipient.
  const st=Commerce.state(),month=Math.floor(G.day/30);
  if(st.flowMonth!==month){st.flowMonth=month;for(const e of G.emps)e.tradeFlow={};}
  Commerce.aiTick();
}

/* aylık haraç akışı */
function tributeTick(){
  for (const e of G.emps){
    if (e.dead || !e.tribute || !e.tribute.length) continue;
    for (let i = e.tribute.length - 1; i >= 0; i--){
      const t = e.tribute[i];
      const to = G.emps[t.to],human = e.ai === false || !!(to && to.ai === false);   /* MP-DEAL-SYS.0: insan taraflı yükümlülükte son ödeme kaydı + bildirim (AI–AI aynen) */
      if (G.day > t.until){ if (human && to && typeof tributeEndNote === 'function') tributeEndNote(e, t); e.tribute.splice(i, 1); continue; }
      if (!to || to.dead){ e.tribute.splice(i, 1); continue; }
      const pay = Math.min(t.v, e.res[t.r] || 0);
      e.res[t.r] = (e.res[t.r] || 0) - pay;
      to.res[t.r] = (to.res[t.r] || 0) + pay;
      if (human){ t.last = {d: Math.floor(G.day), p: pay}; if (pay < t.v && typeof tributeShortNote === 'function') tributeShortNote(e, to, t, pay); }
      if(pay>0&&pay>=t.v&&typeof rememberEvidence==='function'){
        if(t.reliabilitySince===undefined)t.reliabilitySince=G.memAge||0;
        if((G.memAge||0)-t.reliabilitySince>=6)rememberEvidence(to,e,'yukumluluk','tribute:'+e.id+':'+to.id+':'+t.r+':'+Math.floor(G.day/180),6);
      }
    }
  }
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 21 — KARA SAVAŞI VERİ TEMELİ
   Yalnızca DURUM hesabı. Muharebe, zar atımı, işgal akışı YOK —
   onlar bir sonraki fazın konusu. Buradaki iki değer gezegenin
   yerden savunulabilirliğini tanımlar:
     shield   0-100  Gezegen Kalkanı. Yörüngeden bombardımanı ve
                     çıkarmayı engeller; enerji ve yapıyla beslenir.
     garrison 0-...  Garnizon Gücü. Yüzeyde bekleyen kuvvet;
                     nüfus, istikrar ve savunma yapılarıyla artar.
   ═══════════════════════════════════════════════════════════════════ */

/* Kalkanın ulaşabileceği tavan — yapı ve teknolojiye bağlı */
function shieldCap(col, e, pl){
  if (!col) return 0;
  /* Gerçek bina listesine göre: 'kalkan'/'karakol' diye bina YOK.
     Kalkanı Savunma Üssü ve Uzay Asansörü besliyor; kalkan
     teknolojisi (shMul) tavanı yükseltiyor. */
  let cap = 0;
  if (col.b.kale)    cap += 42 * col.b.kale;
  if (col.b.asansor) cap += 18 * col.b.asansor;
  if (col.b.habitat) cap += 10 * col.b.habitat;
  if (e && pl && e.home === pl.s) cap += 22;        // başkent korunaklı
  if (e && e.mods && e.mods.shMul) cap *= (1 + e.mods.shMul);
  return clamp(Math.round(cap), 0, 100);
}

/* Garnizon gücü: yüzeyde kimin durduğu */
function garrisonOf(col, e, pl){
  if (!col) return 0;
  let g = col.pop * 1.6;                       // halk direnişi
  g *= .55 + (col.stab / 100) * .75;           // istikrarsız halk savaşmaz
  if (col.b.kale)    g += 38 * col.b.kale;
  if (col.b.klinik)  g += 12 * col.b.klinik;       // gen klinikleri asker yetiştirir
  if (e){
    /* ═══ FAZ 53: KARA SAVUNMASI FİZYOLOJİSİ ═══
       ÖLÇÜM: bonus yalnız groundPower()'a (istila) eklenmişti;
       garrisonOf() economy.js'te olduğu için savunma tarafı
       etkilenmiyordu — üç fizyolojide de garnizon 19 çıktı.
       Kayaç taş etli (+%20 zırh), kuş hafif kemikli (−%15). */
    if (typeof physioOf === 'function'){
      const phG = physioOf(e);
      if (phG){
        if (phG.groundArmor) g *= (1 + phG.groundArmor);
        if (phG.groundFrail) g *= (1 - phG.groundFrail);
      }
    }
    if (typeof hasCivic === 'function'){
      if (hasCivic(e, 'warFury'))  g *= 1.25;
      if (hasCivic(e, 'fortress')) g *= 1.35;
    }
    /* FAZ 32: Sınır Güvenliği Paktı — konsey üyelerine garnizon bonusu */
    if (typeof councilExists === 'function' && councilExists() &&
        G.council.laws.sinirGuv && typeof inCouncil === 'function' && inCouncil(e))
      g *= 1.20;
    if (e.mods && e.mods.dmgMul) g *= (1 + e.mods.dmgMul * .5);
    // Physiology is applied once above; do not square armor/frailty.

  }
  return Math.max(0, Math.round(g));
}

/* Aylık güncelleme — economyTick içinden çağrılır.
   Kalkan tavana doğru yavaşça dolar, kuşatmada erir (erime
   mekaniği sonraki fazda; şu an yalnız doluş). */
function groundTick(){
  const holds=cultureFieldHolds();   /* BE2 */
  for (const e of G.emps){
    if (e.dead || e.wild) continue;
    for (const c of e.colonies){
      const sys = G.sys[c.s];
      if (!sys) continue;
      const pl = sys.planets[c.p];
      if (!pl || !pl.col) continue;
      const col = pl.col;
      /* ═══ FAZ 29: SIKIYÖNETİM ═══
         El değiştiren gezegende 24 ay boyunca istikrar 40'ın
         altına inemez ve garnizon hızla toparlanır. Böylece filo
         çekilse bile gezegen anında geri teslim olmaz.
         ÖLÇÜM (tohum 4242): bir gezegen 60 yılda 7 kez el
         değiştiriyordu — ping-pong'un kaynağı buydu. */
      if (pl.martial_law > 0){
        if (col.stab < 40) col.stab = 40;
        col.martialActive = true;
      } else if (col.martialActive) {
        delete col.martialActive;
      }
      const cap = shieldCap(col, e, {s:sys.id, i:pl.i});
      if (col.shield === undefined) col.shield = 0;
      /* Enerji varsa kalkan onarılır; yoksa yavaşça söner */
      const enerjiVar = (e.inc && e.inc.ene >= 0) || (e.res.ene || 0) > 50;
      if (col.shield < cap && enerjiVar) col.shield = Math.min(cap, col.shield + 4*(holds?1-cultureFieldHold(holds,sys.id,e):1));
      else if (col.shield > cap) col.shield = Math.max(cap, col.shield - 3);
      else if (!enerjiVar) col.shield = Math.max(0, col.shield - 2);
      /* GARNİZON YENİDEN TOPLANIR, IŞINLANMAZ.
         Eskiden her ay garrisonOf() değerine SIFIRLANIYORDU; yani
         bombardımanın verdiği hasar bir sonraki ay siliniyor ve
         kuşatma asla ilerlemiyordu. Artık tabana doğru ayda %12
         toparlanıyor — hasar kalıcı, kuşatma anlamlı. */
      const taban = garrisonOf(col, e, pl);
      col.garrisonBase = taban;
      if (col.garrison === undefined) col.garrison = taban;
      if (col.garrison < taban){
        /* Kuşatma altındaysa toparlanma durur */
        siegeStaleClear(sys, pl);   // FIELD-WAR-SIEGE.0: savaş bitmiş / kuşatan yoksa eski sayaç kalmaz
        const kusatmaVar = (col.siege || 0) > 0;
        /* Sıkıyönetimde garnizon üç kat hızlı toparlanır */
        const hiz = (pl.martial_law > 0) ? .36 : .12;
        if (!kusatmaVar) col.garrison = Math.min(taban, col.garrison + taban * hiz + 2);
      } else if (col.garrison > taban){
        col.garrison = taban;               // takviye kalkmışsa fazlalık düşer
      }
    }
  }
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 22 — KARA SAVAŞLARI
   Dört ayak, tek aylık tik (invasionTick):
     1. SAVUNMA DESTEĞİ — dost yörüngedeki ordu garnizona eklenir
     2. YÖRÜNGE BOMBARDIMANI — savaş filoları kalkanı, sonra
        garnizonu döver. Yalnız ateşle düşen gezegen KATASTROF yaşar.
     3. YÜZEY SAVAŞI — taarruz ordusu garnizonla çarpışır
     4. TEMİZ İŞGAL — ordu kazanırsa binalar ve halk korunur,
        kalan güç yeni garnizon olur.
   Bireysel asker objesi YOK; her şey filo düzeyinde sayısal.
   ═══════════════════════════════════════════════════════════════════ */

/* Bir sistemdeki, verilen imparatorluğa ait filoları tek geçişte topla.
   invasionTick sıcak döngü olduğu için her sistem için bir kez çağrılır. */
/* ═══════════════════════════════════════════════════════════════════
   FAZ 25 — TAKTİKSEL ATEŞKES
   Bir sisteme dost taarruz ordusu YOLDAYSA, oradaki bombardıman
   garnizonu sıfırlamaz; %8 seviyesinde bırakır. Böylece gezegen
   katastrofla değil, ordu varınca TEMİZ İŞGAL ile düşer.
   Faz 24 tanısı: ordular hazırdı ama cephe penceresi ortalama
   2 ay sürüyor ve bombardıman önce bitiriyordu.
   ═══════════════════════════════════════════════════════════════════ */
const TRUCE_FLOOR = .08;        // garnizonun bırakılacağı taban oranı

/* Bu sisteme, verilen imparatorluğun (ya da müttefikinin) taarruz
   ordusu intikal halinde mi? Varış süresi de döner. */
function incomingArmy(sysId, empId){
  const e = G.emps[empId];
  if (!e) return null;
  let enYakin = null;
  for (const f of G.fleets){
    if (!f.ships || !f.ships.length) continue;
    if (f.e !== empId && !(e.ally && e.ally[f.e])) continue;
    if (typeof isTransport !== 'function' || !isTransport(f)) continue;
    /* Zaten oradaysa ateşkese gerek yok — çıkarma başlar */
    if (f.sys === sysId && !f.mv) continue;
    /* FIELD-WAR-SIEGE.0: bekletilen / engelli ordu "yolda" sayılmaz; hedef bacak değil son durak */
    if (!f.mv && (f.jointHoldUntil > G.day || f.combat || f.retreating ||
        (f.shipment && ['blocked','paused','lost'].includes(f.shipment.state)))) continue;
    const varis = f.path && f.path.length ? f.path[f.path.length - 1] : (f.mv ? f.mv.to : -1);
    if (varis !== sysId) continue;
    /* Kaba varış tahmini: kalan yol / hız */
    const kalan = (f.path ? f.path.length : 1) + (f.mv ? 1 : 0);
    const skor = kalan;
    if (!enYakin || skor < enYakin.mesafe) enYakin = {f, mesafe: skor};
  }
  return enYakin;
}

/* ═══ FAZ 41 OPTİMİZASYONU ═══
   PROFİL: invasionTick, economyTick'in en pahalı alt tikiydi.
   orbitForces her sistem için TÜM filo dizisini tarıyordu:
   100 sistem × 82 filo = 8200 iterasyon/ay. Artık filolar ayda
   bir kez sisteme göre indeksleniyor (tek geçiş) ve her sistem
   kendi kovasını okuyor. */
let _orbitIdx = null, _orbitIdxAt = -1;

function orbitIndex(){
  if (_orbitIdxAt === G.day && _orbitIdx) return _orbitIdx;
  const idx = {};
  for (const f of G.fleets){
    if (f.sys < 0 || !f.ships || !f.ships.length) continue;
    (idx[f.sys] || (idx[f.sys] = [])).push(f);
  }
  _orbitIdx = idx; _orbitIdxAt = G.day;
  return idx;
}

function orbitForces(sys){
  const out = {};
  const liste = orbitIndex()[sys.id];
  if (!liste) return out;
  for (const f of liste){
    if (!f.ships.length || f.mv) continue;
    let o = out[f.e];
    if (!o) o = out[f.e] = {war:0, ground:0, wf:[], tf:[]};
    if (typeof isTransport === 'function' && isTransport(f)){
      o.ground += groundPower(f);
      o.tf.push(f);
    }
    if (typeof isArmed === 'function' && isArmed(f)){
      o.war += fleetPower(f);
      o.wf.push(f);
    }
  }
  return out;
}

/* KATASTROF: gezegen yalnız bombardımanla düştü. Kazanan enkaz alır. */
function bombardCatastrophe(sys, pl, byId){
  const col = pl.col;
  if (!col) return;
  /* Binaların rastgele yarısı yıkılır — en az biri hep kalır */
  const keys = Object.keys(col.b);
  let yikilan = 0;
  for (const k of keys){
    for (let i = col.b[k]; i > 0; i--){
      if (rnd() < .5){ col.b[k]--; yikilan++; }
    }
    if (col.b[k] <= 0) delete col.b[k];
  }
  if (!Object.keys(col.b).length) col.b = {santral:1};
  /* Nüfus kırılır, istikrar dibe vurur */
  const oncePop = col.pop;
  col.pop = Math.max(1, Math.round(col.pop * .35));
  col.stab = 8;
  col.shield = 0;
  col.garrison = 0;
  col.scorched = (G.memAge || 0);          // enkaz damgası
  pl.recent_conquest = 36;                 // FAZ 27: dokunulmazlık
  pl.martial_law = 24;                     // FAZ 29: sıkıyönetim
  /* Kuyruktaki inşaatlar da yanar */
  if (col.q && col.q.length) col.q.length = 0;
  sys.def = sysDefense(sys);

  const kazanan = G.emps[byId];
  if (byId === 0)
    say('KATASTROF — ' + (col.name || pl.name) + ' teslim oldu ama harabe: ' +
        yikilan + ' yapı yıkıldı, nüfus ' + Math.round(oncePop) + ' → ' + col.pop, 'war');
  else if (pl.owner === 0)
    say('GEZEGENİN BOMBALANDI — ' + (col.name || pl.name) + ' harabeye döndü', 'war');
  else if (kazanan)
    say(kazanan.name + ', ' + (col.name || pl.name) + ' gezegenini bombalayarak aldı', 'war');

  /* Galaksi bunu affetmez: bombardımanla fetih itibar kaybettirir */
  if (kazanan && !kazanan.wild){
    for (const x of G.emps){
      if (x.dead || x.wild || x.id === byId) continue;
      x.rel[byId] = clamp(x.rel[byId] - 10, -100, 100);
      if (typeof remember === 'function') remember(x, byId, 'sistemAldi');
    }
    kazanan.threat = (kazanan.threat || 0) + 12;
    if (typeof threatModsSync === 'function') threatModsSync(kazanan);   /* TEKNİK-KABUL.0 A1 */
  }
}

/* 94D: presentation reads actual stationary forces, never a synthetic progress timer. */
function planetConflictStates(sys, viewer=G.p){
  if(!sys||!viewer)return [];
  const own=sys.planets.some(p=>p.col&&p.owner===viewer.id);
  if(viewer.id===0&&!own&&!pVis(sys)&&!G.fleets.some(f=>f.e===0&&f.sys===sys.id&&!f.mv))return [];
  const forces={};
  for(const f of G.fleets){
    if(f.sys!==sys.id||f.mv||!f.ships.length)continue;
    const k=forces[f.e]||(forces[f.e]={war:0,ground:0});
    if(isArmed(f))k.war+=fleetPower(f);if(isTransport(f))k.ground+=groundPower(f);
  }
  const out=[];
  for(const pl of sys.planets){
    if(!pl.col)continue;
    for(const [id,k] of Object.entries(forces)){
      const atk=G.emps[id];if(!atk||atk.dead||+id===pl.owner||!atk.wild&&!atk.war[pl.owner])continue;
      if(own&&!pVis(sys)&&pl.owner!==viewer.id&&+id!==viewer.id)continue;
      const invasion=k.ground>0&&(pl.col.shield||0)<=5;
      if(invasion||k.war>0)out.push({planet:pl.i,attacker:+id,defender:pl.owner,kind:invasion?'invasion':'bombardment',shield:pl.col.shield||0,garrison:pl.col.garrison||0,siege:pl.col.siege||0});
    }
  }
  return out;
}
function planetConflictNotices(){
  for(const sys of G.sys){
    const rows=planetConflictStates(sys);
    for(const pl of sys.planets){
      if(!pl.col)continue;
      const c=pl.col,now=rows.filter(x=>x.planet===pl.i),old=c.conflictNotice;
      const key=now.map(x=>x.attacker+':'+x.defender+':'+x.kind).sort().join('|');
      if(key&&(!old||old.key!==key)){
        if(now.some(x=>x.attacker===0||x.defender===0))say((now.some(x=>x.kind==='invasion')?'İŞGAL BAŞLADI — ':'BOMBARDIMAN BAŞLADI — ')+pl.name+' · '+sys.name,'war');
        c.conflictNotice={key,owner:pl.owner,player:now.some(x=>x.attacker===0||x.defender===0)};
      }else if(!key&&old){
        if(old.player&&old.owner===pl.owner)say('SALDIRI DURDU / PÜSKÜRTÜLDÜ — '+pl.name+' · '+sys.name,'win');
        delete c.conflictNotice;
      }
    }
  }
}
function invasionTick(){
  planetConflictNotices();
  _orbitIdxAt = -1;                      // FAZ 41: indeksi bu ay için tazele
  for (const sys of G.sys){
    /* Hızlı eleme: koloni yoksa ya da filo yoksa geç */
    let kolVar = false;
    for (const pl of sys.planets) if (pl.col){ kolVar = true; break; }
    if (!kolVar) continue;

    const kuv = orbitForces(sys);
    const idler = Object.keys(kuv);
    if (!idler.length) continue;

    for (const pl of sys.planets){
      const col = pl.col;
      if (!col || pl.owner < 0) continue;
      const sahip = G.emps[pl.owner];
      if (!sahip || sahip.dead) continue;

      /* ── 1. SAVUNMA DESTEĞİ ──
         Dost yörüngedeki taarruz orduları garnizona eklenir.
         Kalıcı değil: her ay yeniden hesaplanır (col.garrison
         groundTick'te tabana sıfırlanır, burada takviye edilir). */
      let takviye = 0;
      for (const id of idler){
        const oe = G.emps[id];
        if (!oe || oe.dead) continue;
        if (+id !== pl.owner && !(oe.ally && oe.ally[pl.owner])) continue;
        takviye += kuv[id].ground;
      }
      if (takviye){
        col.garrison = (col.garrison || 0) + takviye;
        col.reinforced = takviye;
      } else if (col.reinforced) {
        col.reinforced = 0;
      }
      /* Garnizon ayaktaysa kuşatma sayacı sıfırlanır */
      if ((col.garrison || 0) > 0 && col.siege) col.siege = 0;

      /* Saldırganlar: bu gezegenin sahibiyle savaşta olanlar */
      for (const id of idler){
        const atk = G.emps[id];
        if (!atk || atk.dead || +id === pl.owner) continue;
        if (!atk.war[pl.owner] && !atk.wild) continue;
        const K = kuv[id];

        /* ── FAZ 27: KALKAN SABOTAJI ──
           Kuşatma sürerken istihbarat devreye girer. Başarılıysa
           kalkan anında çöker ve çıkarma yolu açılır. */
        if (K.war > 0 && (col.shield || 0) > 5 && typeof trySabotage === 'function')
          trySabotage(atk, sys, pl);

        /* ── 2. YÖRÜNGE BOMBARDIMANI ── */
        if (K.war > 0){
          /* Filo gücünün küçük bir oranı yüzeye iner. Katsayı bilinçli
             düşük: kuşatma birkaç ay sürsün, oyuncu kalkan ve
             garnizon barlarının erimesini izleyebilsin. */
          let atis = K.war * .011;
          /* ═══ FAZ 34: SÜRÜ KRALİÇESİ KALKAN ERİTİR ═══
             Kraliçe yörüngedeyse gezegen kalkanı doğrudan çözülür —
             sürünün kuşatması dakikalar değil, saatler sürer. */
          if (atk.crisisSide){
            let kralice = 0;
            for (const wf of K.wf)
              for (const sh of wf.ships)
                if (SHIPS[sh.c] && SHIPS[sh.c].shieldEat) kralice++;
            if (kralice && (col.shield || 0) > 0){
              col.shield = Math.max(0, col.shield - 25 * kralice);
              if (pl.owner === 0 && col.shield <= 0)
                say('KALKAN ERİDİ — Sürü Kraliçesi ' + (col.name || pl.name) +
                    ' savunmasını çözdü', 'war');
            }
            /* ═══ FAZ 35: ANINDA YUTMA (garnizon şartıyla) ═══
               Kraliçe kalkanı indirdiği an yutar — AMA yüzeyde hâlâ
               direniş varsa önce onu kırması gerekir.
               ÖLÇÜM: şartsız anında yutma dengeyi bozdu; bir tohumda
               36 koloninin 34'ü yutuldu (galaksi silindi). Garnizon
               şartı savunmaya anlam veriyor: kale kuran hayatta
               kalıyor, çıplak koloni anında gidiyor. */
            if (kralice && (col.shield || 0) <= 0){
              const direnis = col.garrison || 0;
              /* Kraliçeler garnizonu hızla eritir ama sıfırlamadan yutamaz */
              if (direnis > 0){
                col.garrison = Math.max(0, direnis - 45 * kralice);
                if (col.garrison <= 0 && pl.owner === 0)
                  say('YÜZEY DİRENİŞİ KIRILDI — ' + (col.name || pl.name) +
                      ' savunmasız', 'war');
              } else if (typeof swarmDevour === 'function'){
                swarmDevour(sys, pl);
                break;
              }
            }
            atis *= 1.8;                    // sürü acımasız
          }
          if (typeof hasCivic === 'function' && hasCivic(atk, 'blood')) atis *= 1.35;
          /* Önce kalkan emer */
          if ((col.shield || 0) > 0){
            const emilen = Math.min(col.shield, atis * .55);
            col.shield -= emilen;
            atis -= emilen * 1.8;         // kalkan ateşi verimsizleştirir
            if(atk.culture?.ops&&col.shield>0)cultureSiegeShield(atk,sys,pl,emilen);   /* AT1 */
          }
          if (atis > 0 && (col.shield || 0) <= 0){
            /* SİPERE GİRMİŞ DİRENİŞ:
               Yörüngeden ateş garnizonu BASTIRIR ama kolay kolay
               yok edemez. Son %25'lik dilime inildikçe her atış
               dörtte bir etki eder — savunmacılar yer altına iner.
               Bu, taarruz ordusunu gerçekten değerli kılıyor:
               ölçümde AI %95 bombardımanla fethediyordu, ordular
               yetişemeden gezegen düşüyordu. */
            const taban = col.garrison || 0;
            const dipEsik = (col.garrisonBase || taban) * .25;
            /* ── TAKTİKSEL ATEŞKES ──
               Ordumuz yoldaysa son direnişi kırmayız; çıkarmayı
               bekleriz. Bombardımanla alınan gezegen enkaz olur,
               orduyla alınan sağlam kalır. */
            const geliyor = (typeof incomingArmy === 'function')
              ? incomingArmy(sys.id, +id) : null;
            /* ATEŞKES SÜRE SINIRI: ordu 18 ay içinde gelmezse
               ateşkes kalkar ve bombardıman işini bitirir. Aksi
               hâlde gezegen süresiz olarak %8'de asılı kalıyor —
               ne düşüyor ne kurtuluyor. */
            const oncu = !geliyor && cultureVanguard(atk,sys.id);   /* AT0: ordu beklenir, süre işlemez */
            if (oncu) col.truce = 0;
            else if (geliyor){
              col.truceAge = (col.truceAge || 0) + 1;
              if (col.truceAge > 18 && !cultureVanguard(atk,sys.id)){ delete col.truce; }
              else col.truce = geliyor.mesafe;
            } else {
              delete col.truce; col.truceAge = 0;
            }
            const ateskesTabani = (col.truce !== undefined)
              ? (col.garrisonBase || taban) * TRUCE_FLOOR : 0;
            /* ═══════════════════════════════════════════════════
               FAZ 73 — BOMBARDIMAN TİPLERİ
               Kuşatan filonun seçtiği kip etkiyi belirler:
                 hassas  → tahkimatı yavaş eritir, binalara dokunmaz
                 yikici  → çok hızlı erir ama bina yıkar ve kalıcı
                           istikrar cezası bırakır
               Kip filoda saklanır (f.bombMode); sistemdeki en
               agresif kip geçerli sayılır. */
            let kip = 'hassas';
            for (const bf of G.fleets){
              if (bf.sys !== sys.id || bf.e !== +id) continue;
              if (bf.bombMode === 'yikici'){ kip = 'yikici'; break; }
            }
            let etki = atis * (kip === 'yikici' ? 2.4 : 1);
            if (taban <= dipEsik) etki *= .22;
            else if (taban - etki < dipEsik){
              const ustKisim = taban - dipEsik;
              etki = ustKisim + (etki - ustKisim) * .22;
            }
            /* Ateşkes tabanının altına inilmez */
            col.garrison = Math.max(ateskesTabani, taban - etki);
            /* Bombardıman halkı da kırar */
            if (rnd() < .25) col.pop = Math.max(1, col.pop - .12);
            /* ═══ FAZ 63: İSTİKRAR HATASI ═══
               ÖLÇÜM (Faz 62): garnizon 60 → 9 eriyordu ama istikrar
               80 → 100'e FIRLIYORDU. Sebep: bombardım −0.8 veriyor,
               aynı ay istikrar hedefe doğru +3 topluyordu; net +2.2.
               Artık damga konuyor — pasif yenilenme durur ve
               istikrar her ay hızla sıfıra iner. */
            col.bombed = (G.memAge || 0) + 1;
            col.bombKip = kip;
            col.stab = clamp(col.stab - (kip === 'yikici' ? 16 : 9), 0, 100);

            /* ═══ YIKICI BOMBARDIMANIN BEDELİ ═══
               Bina yıkar ve kalıcı iz bırakır. Aldığın gezegen
               harabe olur — hızlı zafer, uzun toparlanma. */
            if (kip === 'yikici'){
              if (rnd() < .16 && col.b){
                const binalar = Object.keys(col.b).filter(k2 => col.b[k2] > 0);
                if (binalar.length){
                  const kurban = binalar[Math.floor(rnd() * binalar.length)];
                  col.b[kurban]--;
                  if (col.b[kurban] <= 0) delete col.b[kurban];
                  if (sys.owner === 0)
                    say('💥 ' + (col.name || pl.name) + ': ' +
                        (BUILDINGS[kurban] ? BUILDINGS[kurban].n : kurban) +
                        ' bombardımanda yıkıldı', 'war');
                }
              }
              /* Kalıcı yara — işgalden sonra da sürer */
              /* FAZ 74: tavan 30 → 22, birikim de yavaşlatıldı */
              col.scorched = Math.min(22, (col.scorched || 0) + .4);
              if (rnd() < .35) col.pop = Math.max(1, col.pop - .18);
            }
          }
        }

        /* ── 3. YÜZEY SAVAŞI ── */
        if (K.ground > 0 && (col.shield || 0) <= 5){
          /* Ordu ile garnizon karşılıklı erir. Kalkan inmeden
             çıkarma yapılamaz — bu yüzden bombardıman şart. */
          const savunma = col.garrison || 0;
          const saldiri = K.ground;
          /* Kayıp oranı: güçlü taraf az kaybeder */
          const oran = saldiri / Math.max(1, saldiri + savunma);
          const garnKayip = saldiri * .34 * (0.6 + oran * .8);
          const orduKayip = savunma * .30 * (1.4 - oran * .8);

          col.garrison = Math.max(0, savunma - garnKayip);

          /* Kaybı transport filolarına dağıt */
          const hamOrdu=()=>K.tf.reduce((n,f)=>n+f.ships.reduce((v,s)=>v+(SHIPS[s.c].ground||0)*s.h,0),0);
          const onceOrdu=hamOrdu();
          let kalanKayip = orduKayip;
          for (const tf of K.tf){
            if (kalanKayip <= 0) break;
            for (let i = tf.ships.length - 1; i >= 0 && kalanKayip > 0; i--){
              const S = SHIPS[tf.ships[i].c];
              if (!S.ground) continue;
              const birim = S.ground * tf.ships[i].h;
              if (kalanKayip >= birim){
                kalanKayip -= birim;
                if(tf.ships.length===1)fleetLost(tf,'combat');
                tf.ships.splice(i, 1);
              } else {
                tf.ships[i].h -= kalanKayip / S.ground;
                kalanKayip = 0;
                if (tf.ships[i].h <= .05){if(tf.ships.length===1)fleetLost(tf,'combat');tf.ships.splice(i, 1);}
              }
            }
          }
          warLedgerGround(+id,pl.owner,onceOrdu-hamOrdu(),savunma-col.garrison);
          G.fleets = G.fleets.filter(f => f.ships.length || f.e !== +id);

          /* ── 4. TEMİZ İŞGAL ── */
          if (col.garrison <= 0){
            /* SAHA-ORDU-P0: Fetih başarılı olduğunda hayatta kalan çıkarma
               orduları G.fleets'te korunur. Önceki davranış onları bütünüyle
               silerek gücün %60'ını garnizona çeviriyordu; bu görünür ve
               yeniden kullanılabilir bir 15K ordunun kaybına yol açıyordu.
               Kara muharebesindeki GERÇEK zayiat yukarıda zaten uygulandı.
               İşgal garnizonuna ikinci kez aynı ordunun gücünü yazma. */
            const eskiSahip = pl.owner;
            /* captureSystem nüfusu %30 kırıyor (fetih kaybı). Temiz
               işgalin bütün anlamı bunu ÖNLEMEK — değeri önce
               saklıyor, sonra geri koyuyoruz. */
            const popKoru = col.pop;
            const binaKoru = JSON.parse(JSON.stringify(col.b));
            captureSystem(sys,+id,'conquest',pl);
            col.pop = popKoru;
            col.b = binaKoru;
            col.stab = 35;
            col.shield = 0;
            /* Yeni garnizon koloninin kendi savunmasından gelir.
               Hayatta kalan taarruz gemileri ayrıca filoda kalır. */
            col.garrisonBase = garrisonOf(col,G.emps[+id],pl);
            col.garrison = Math.max(10,col.garrisonBase);
            col.occupied = (G.memAge || 0);
            pl.recent_conquest = 36;         // FAZ 27: dokunulmazlık
            pl.martial_law = 24;             // FAZ 29: sıkıyönetim
            if (typeof recordFall === 'function') recordFall('temiz');
            break;                     // bu gezegen için tur bitti
          }
        }

        /* ── KATASTROF: yalnız ateşle düştü ──
           SÜREKLİLİK ŞARTI: garnizon sıfırlansa bile gezegen hemen
           teslim olmaz; kuşatmanın 3 ay sürmesi gerekir. Bu pencere
           taarruz ordularına yetişme şansı verir. Ölçümde bu şart
           olmadan AI fetihlerinin tamamı bombardımanla oluyordu. */
        if (K.ground <= 0 && (col.garrison || 0) <= 0 && K.war > 0 &&
            (col.shield || 0) <= 0){
          /* FAZ 25: kuşatma penceresi 3 → 6 ay. Ordulara varış
             için daha geniş zaman; bombardıman son çare olmalı. */
          col.siege = (col.siege || 0) + 1;
          if (col.siege < 6) continue;

          /* ═══ FAZ 27 HATA DÜZELTMESİ: SONSUZ KATASTROF ═══
             Vahşiler (korsanlar) sistem sahiplenemez — captureSystem
             onlar için erken döner. Gezegen el değiştirmediği için
             kuşatma sayacı dolu kalıyor ve katastrof HER AY yeniden
             tetikleniyordu. Ölçüm: 3 tohumda 2351 katastrof.
             Korsanlar artık yağmalar, fethetmez. */
          /* ═══ FAZ 34: HİÇLİK SÜRÜSÜ YUTAR ═══
             Kriz tarafı gezegen sahiplenmez; yer ve büyür. */
          if (atk.crisisSide){
            if (typeof swarmDevour === 'function') swarmDevour(sys, pl);
            break;
          }
          if (atk.wild){
            const yagma = Math.min((col.pop || 1) * 12, 260);
            atk.res.min = (atk.res.min || 0) + yagma;
            col.stab = clamp(col.stab - 6, 0, 100);
            col.siege = 0;
            if (pl.owner === 0)
              say((G.cfg.pirates===false?'Uzay canavarları ':'Korsanlar ') + (col.name || pl.name) + ' gezegenini yağmaladı', 'war');
            break;
          }

          const eski = pl.owner;
          captureSystem(sys,+id,'conquest',pl);
          /* Sahiplik gerçekten geçmediyse enkaz üretme — döngünün
             ikinci kapısı. */
          if (pl.owner !== +id){ col.siege = 0; break; }
          if (typeof recordFall === 'function') recordFall('katastrof');
          bombardCatastrophe(sys, pl, +id);
          break;
        }
      }
    }
  }
  planetConflictNotices();
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 23 — LOJİSTİK VE FİLO ONARIMI
   Hiyerarşi:
     düşman bölgesi / boş düğüm ..... %0   (tamir yok)
     kendi ya da müttefik sistemi ... %5   (bedava, pasif)
     yörüngede tersane .............. %15  (kaynak yakar)
   Sıcak çatışma varsa tamir tamamen durur.
   ═══════════════════════════════════════════════════════════════════ */

/* Bu filo nerede, ne kadar tamir olabilir?
   Döner: {oran, tur, sebep} — arayüz de bunu okur. */
function repairContext(f){
  const bos = {oran:0, tur:'yok', sebep:'Dost bölgede değil'};
  if (!f || !f.ships || !f.ships.length) return bos;
  const e = G.emps[f.e];
  if (!e || e.dead) return bos;

  if (f.combat)                    return {oran:0, tur:'catisma', sebep:'Çatışma sürüyor'};
  if (f.sys < 0 || f.mv)           return {oran:0, tur:'yolda',   sebep:'Yolda'};

  const sys = G.sys[f.sys];
  if (!sys) return bos;

  /* Yörüngede düşman savaş filosu varsa tamir yapılamaz —
     "sıcak çatışma kilidi" f.combat bayrağından önce devreye girer. */
  for (const o of G.fleets){
    if (o.e === f.e || !o.ships.length || o.sys !== f.sys) continue;
    const oe = G.emps[o.e];
    if (!oe || (!oe.war[f.e] && !oe.wild)) continue;
    if (typeof isArmed === 'function' && isArmed(o))
      return {oran:0, tur:'catisma', sebep:'Yörüngede düşman filosu'};
  }

  /* Bölge dost mu? */
  const sahip = shipyardOwner(sys);
  const dost = sahip === f.e || (sahip >= 0 && e.ally && e.ally[sahip]);
  if (!dost) return bos;

  if (typeof hasYard === 'function' && hasYard(sys) && sahip === f.e)
    return {oran:.15, tur:'tersane', sebep:'Yörünge tersanesi'};
  return {oran:.05, tur:'pasif', sebep:'Dost yörünge'};
}

/* Aylık onarım — economyTick çağırır */
function repairTick(){
  for (const f of G.fleets){
    if (!f.ships || !f.ships.length) continue;
    if (f.repairOff){ f.repairing = 0; continue; }

    const ctx = repairContext(f);
    if (ctx.oran <= 0){ f.repairing = 0; continue; }

    /* Hasarlı gemileri bul */
    let hasarli = 0;
    for (const sh of f.ships) if (sh.h < .999) hasarli++;
    if (!hasarli){ f.repairing = 0; continue; }

    const e = G.emps[f.e];
    let oran = ctx.oran;
    if (e.mods && e.mods.buildMul) oran *= (1 + e.mods.buildMul * .35);

    if (ctx.tur === 'tersane'){
      /* Tersane tamiri KAYNAK YAKAR: her %5'lik dilim için bedel.
         Bedel gövde büyüklüğüyle orantılı — zırhlı onarmak pahalı. */
      let ihtiyacEne = 0, ihtiyacMin = 0;
      for (const sh of f.ships){
        if (sh.h >= .999) continue;
        const eksik = Math.min(oran, 1 - sh.h);
        const sz = SHIPS[sh.c].sz || 1;
        ihtiyacEne += (eksik / .05) * sz * 2.2;
        ihtiyacMin += (eksik / .05) * sz * 3.4;
      }
      /* Kaynak yetmiyorsa kısmi tamir — ekonomiyi eksiye sokmaz */
      let pay = 1;
      if (ihtiyacEne > 0 && (e.res.ene || 0) < ihtiyacEne)
        pay = Math.min(pay, (e.res.ene || 0) / ihtiyacEne);
      if (ihtiyacMin > 0 && (e.res.min || 0) < ihtiyacMin)
        pay = Math.min(pay, (e.res.min || 0) / ihtiyacMin);
      pay = clamp(pay, 0, 1);
      if (pay <= 0.02){
        f.repairing = 0;
        f.repairStarved = true;
        continue;
      }
      f.repairStarved = (pay < .95);
      e.res.ene = Math.max(0, (e.res.ene || 0) - ihtiyacEne * pay);
      e.res.min = Math.max(0, (e.res.min || 0) - ihtiyacMin * pay);
      oran *= pay;
    } else {
      f.repairStarved = false;
    }

    let onarilan = 0;
    for (const sh of f.ships){
      if (sh.h >= .999) continue;
      sh.h = Math.min(1, sh.h + oran);
      onarilan++;
    }
    f.repairing = onarilan ? oran : 0;
  }
}

/* Filonun ortalama gövde sağlığı — arayüz için */
function fleetHull(f){
  if (!f || !f.ships || !f.ships.length) return 1;
  let t = 0;
  for (const sh of f.ships) t += (sh.h !== undefined ? sh.h : 1);
  return t / f.ships.length;
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 24 — SÜPER SİLAH: COLOSSUS
   ⚠ SİSTEM DÜĞÜMÜ ASLA SİLİNMEZ. G.sys dizisinden hiçbir öğe
   çıkarılmaz, hiper yollar (s.lanes) hiç değiştirilmez. Yalnızca
   GEZEGENİN özellikleri sıfırlanır. Böylece yön bulma ve çizim
   motorları hiçbir şeyin değiştiğini fark etmez.
   ═══════════════════════════════════════════════════════════════════ */

const COLOSSUS_CHARGE = 6;      // ay

/* Colossus filosunun ateşlenebileceği hedef gezegen var mı? */
function colossusTarget(f){
  if (!f || f.sys < 0 || typeof isColossus !== 'function' || !isColossus(f)) return null;
  const e = G.emps[f.e];
  const sys = G.sys[f.sys];
  if (!e || !sys) return null;
  for (const pl of sys.planets){
    if (!pl.col || pl.owner < 0 || pl.owner === f.e) continue;
    if (pl.shattered) continue;
    const o = G.emps[pl.owner];
    if (!o || o.dead) continue;
    /* ═══ FAZ 31 SON DÜZELTME ═══
       ÖLÇÜM: Colossus hedefe VARIYOR ama "hedefVar ✗" dönüyordu.
       Sebep: sevk (aiColossusTick) SOĞUK DÜŞMANLIĞA göre yapılıyor,
       bu kontrol ise SICAK SAVAŞ arıyordu. Colossus yolculuk
       sırasında savaş bitince hedefini kaybediyor ve şarj hiç
       başlamıyordu. İki ölçüt artık aynı. */
    if (e.ally && e.ally[pl.owner]) continue;
    const dusman = e.war[pl.owner] || o.wild ||
      (e.rel[pl.owner] || 0) < -40 ||
      (typeof grudgeOf === 'function' && grudgeOf(e, pl.owner) > 35);
    if (!dusman) continue;
    return pl;
  }
  return null;
}

/* Aylık şarj — economyTick çağırır */
function colossusTick(){
  for (const f of G.fleets){
    if (!f.ships || !f.ships.length) continue;
    if (typeof isColossus !== 'function' || !isColossus(f)) continue;
    const hedef = colossusTarget(f);
    if (!hedef){ f.charge = 0; continue; }
    /* ═══ FAZ 31 DÜZELTMESİ ═══
       f.combat şarjı SIFIRLIYORDU. Ama Colossus zaten düşman
       yörüngesinde duruyor ve orada neredeyse her ay çatışma var —
       sayaç bu yüzden hiç dolmuyordu (ölçüm: en yüksek şarj 3/6,
       ateşleme 0). Çatışma artık şarjı sıfırlamaz, YAVAŞLATIR.
       Silah hâlâ korunmak zorunda: koruma filosu dağılırsa
       Colossus zaten yok ediliyor. */
    if (f.combat){
      if ((G.memAge || 0) % 2 === 0) continue;      // yarı hızda şarj
    }
    f.charge = (f.charge || 0) + 1;
    if (f.charge === 1 && (f.e === 0 || hedef.owner === 0))
      say('⚠ COLOSSUS ATEŞLEME SAYACI BAŞLADI — ' + (hedef.col.name || hedef.name) +
          ' · ' + COLOSSUS_CHARGE + ' ay', 'war');
    /* AI hazır olduğunda kendi kararını verir */
    if (f.charge >= COLOSSUS_CHARGE && G.emps[f.e] && G.emps[f.e].ai)
      aiColossusFire(f, hedef);
  }
}

/* Ateşleme — mod: 'catlat' | 'notron' */
function colossusFire(f, pl, mod){
  if (!f || !pl || !pl.col) return false;
  if ((f.charge || 0) < COLOSSUS_CHARGE) return false;
  const e = G.emps[f.e];
  const sys = G.sys[f.sys];
  if (!e || !sys) return false;
  const eskiSahip = pl.owner;
  const ad = pl.col.name || pl.name;

  /* Sahibin koloni kaydını düş — GEZEGEN yerinde kalır */
  const eski = G.emps[eskiSahip];
  if (eski) eski.colonies = eski.colonies.filter(c => !(c.s === sys.id && c.p === pl.i));

  if (mod === 'catlat'){
    /* ── GEZEGEN ÇATLATAN ── */
    pl.col = null;
    territoryOwnerSet(pl, -1);
    pl.shattered = true;
    pl.hab = 0;
    pl.t = 'ast';                       // parçalanmış kütle
    /* Yörüngede devasa mineral kaynağı */
    pl.dep = {r:'min', v:14};
    pl.name = pl.name + ' (Parçalanmış)';
    sys._shat = true;                   // çizim önbelleğini güncelle
    /* ═══ FAZ 37: RADYASYON FIRTINASI ═══
       Colossus parçalaması çekirdeği açığa çıkarır. %30 ihtimalle
       sistem kalıcı bir radyasyon kuşağına dönüşür: içinden geçen
       her filo aylık gövde kaybeder. (Sürü yutması organiktir,
       radyasyon bırakmaz.) */
    if (rnd() < .30){
      sys.radiation = true;
      say('☢ RADYASYON FIRTINASI — ' + sys.name +
          ' sistemi artık ölümcül bir kuşak', 'war');
    }
    say('☄ GEZEGEN ÇATLATILDI — ' + ad + ' artık bir enkaz halkası', 'war');
    if (typeof UI !== 'undefined' && UI.eventArt && (e.id === 0 || eskiSahip === 0))
      UI.eventArt('catlak', 'PARÇALANMIŞ DÜNYA',
        ad + ' Colossus ateşiyle ikiye ayrıldı. Milyarlarca can bir anda söndü; ' +
        'geriye yalnızca bir enkaz halkası kaldı. Galaksi bunu asla unutmayacak.');
    if ((e.id === 0 || eskiSahip === 0) && typeof UI !== 'undefined' && UI.eventArt)
      UI.eventArt('catlak', 'GEZEGEN ÇATLATILDI',
        (e.id === 0
          ? '<b>' + ad + '</b> artık yok. Colossus\'un ışını kabuğu ikiye ayırdı; ' +
            'geriye dönen bir enkaz halkası kaldı. Galaksideki her devlet bunu gördü ' +
            've bir daha asla unutmayacak.'
          : '<b>' + ad + '</b> yok edildi. ' + e.name + ' gezegeni parçaladı. ' +
            'Milyarlarca can, bir ışın darbesiyle söndü.'), 'war');
    /* Kalıcı ve ağır diplomatik ceza */
    for (const x of G.emps){
      if (x.dead || x.wild || x.id === e.id) continue;
      x.rel[e.id] = -100;
      if (typeof remember === 'function'){
        remember(x, e.id, 'ihanet');
        remember(x, e.id, 'sistemAldi');
      }
    }
    e.threat = (e.threat || 0) + 90;
    e.shatterCount = (e.shatterCount || 0) + 1;
  } else {
    /* ── NÖTRON SÜPÜRÜCÜSÜ ── */
    pl.col.pop = 0;
    pl.col.garrison = 0;
    pl.col.shield = 0;
    pl.col.stab = 0;
    pl.col.q = [];
    pl.col = null;                      // koloni biter, YAPI ayakta kalır
    territoryOwnerSet(pl, -1);
    pl.neutroned = (G.memAge || 0);
    say('☢ NÖTRON SÜPÜRÜLDÜ — ' + ad + ' bomboş, yapılar sağlam', 'war');
    for (const x of G.emps){
      if (x.dead || x.wild || x.id === e.id) continue;
      x.rel[e.id] = clamp(x.rel[e.id] - 45, -100, 100);
      if (typeof remember === 'function') remember(x, e.id, 'sistemAldi');
    }
    e.threat = (e.threat || 0) + 45;
  }

  /* Sistem sahipliği: gezegeni kalmayan sistem sahipsiz düşer.
     DÜĞÜM VE HİPER YOLLAR AYNEN DURUR. */
  const kalan = sys.planets.some(p2 => p2.col);
  if (!kalan && sys.owner === eskiSahip) territoryOwnerSet(sys, -1);
  sys.def = sysDefense(sys);
  if (eski) recalcMods(eski);
  recalcMods(e);

  /* ═══ FAZ 32: YASAĞA RAĞMEN ATEŞLEME ═══
     Konsey yasakladıysa ateşleyen doğrudan Galaktik Parya olur. */
  if (typeof councilExists === 'function' && councilExists() &&
      G.council.laws.colYasak){
    G.council.targeted = G.council.targeted || {};
    if (typeof addPariah === 'function') addPariah(e.id);   // FAZ 37: çoklu parya
    e.threat = (e.threat || 0) + 60;
    for (const x of G.emps){
      if (x.dead || x.wild || x.id === e.id) continue;
      x.rel[e.id] = -100;
      if (typeof remember === 'function') remember(x, e.id, 'ihanet');
      if (typeof breakPact === 'function') breakPact(e, x);
    }
    e._trAt = -1;
    G.emps.forEach(x => { if (!x.dead) recalcMods(x); });
    if (e.id === 0)
      say('YASAĞI ÇİĞNEDİN — GALAKTİK PARYA İLAN EDİLDİN. Tüm ticaretin kesildi.', 'war');
    else
      say(e.name + ' Süper Silah Yasağı\'nı çiğnedi — GALAKTİK PARYA', 'war');
  }
  if (typeof recordFall === 'function') recordFall('colossus');
  f.charge = 0;
  return true;
}

/* ═══ FAZ 25: AI ATEŞLEME KARARI ═══
   İki soru sorulur:
     "Bu gezegeni İSTİYOR muyum?"  → nüfus yüksekse NÖTRON:
        yapılar sağlam kalır, temiz kolonizasyon için boşalır.
     "Bu düşmandan NEFRET mi ediyorum?" → kin çok yüksekse
        ÇATLATAN: gezegen bir daha kimseye yaramaz.
   Nefret, açgözlülüğü yener. */
function aiColossusFire(f, pl){
  const e = G.emps[f.e];
  if (!e || !pl || !pl.col) return;
  const sahip = G.emps[pl.owner];
  const kin = (typeof grudgeOf === 'function' && sahip) ? grudgeOf(e, sahip.id) : 0;
  const nufus = pl.col.pop || 0;
  const yapi = (typeof colonyUsed === 'function') ? colonyUsed(pl.col) : 0;

  /* 1. AÇGÖZLÜLÜK — dolu ve gelişmiş bir dünya nötronla alınır */
  let notronIstek = .30;
  if (nufus >= 15) notronIstek += .35;
  else if (nufus >= 8) notronIstek += .18;
  if (yapi >= 10) notronIstek += .15;
  /* Yaşam alanı bize uygunsa daha da cazip */
  if (typeof habOf === 'function' && habOf(e, pl) >= 55) notronIstek += .20;

  /* 2. NEFRET — çatlatma isteği */
  let catlatIstek = .10;
  if (kin >= 80) catlatIstek += .55;
  else if (kin >= 60) catlatIstek += .30;
  const P = (typeof personaOf === 'function') ? personaOf(e) : null;
  const mz = P ? P.n : '';
  if (mz === 'Militarist') catlatIstek += .25;
  else if (mz === 'Pasifist') catlatIstek -= .15;
  if (typeof hasCivic === 'function' && hasCivic(e, 'blood')) catlatIstek += .25;
  /* Zaten paryaysa kaybedecek itibarı yok */
  if (typeof isPariah === 'function' && isPariah(e)) catlatIstek += .25;
  /* İhanet gördüysek affetmeyiz */
  if (sahip && e.mem && e.mem[sahip.id] &&
      e.mem[sahip.id].some(m => m.k === 'ihanet' || m.k === 'sahteBayrak'))
    catlatIstek += .30;

  const mod = (catlatIstek > notronIstek) ? 'catlat' : 'notron';
  colossusFire(f, pl, mod);
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 34 — GEZEGEN YUTMA
   Hiçlik Sürüsü fethetmez, yer. Yutulan gezegen Colossus'un
   "Gezegen Çatlatan" moduyla aynı sona uğrar: shattered, hab 0,
   nüfus sıfır. Karşılığında sürü yeni bir filo doğurur —
   KAR TOPU: sürü besledikçe büyür.
   ⚠ Sistem düğümü ASLA silinmez (Faz 24 kuralı).
   ═══════════════════════════════════════════════════════════════════ */
function swarmDevour(sys, pl){
  const col = pl && pl.col;
  if (!col) return false;
  const c = G.emps[G.crisisId];
  if (!c) return false;

  const eskiSahip = pl.owner;
  const ad = col.name || pl.name;
  const nufus = col.pop || 0;

  /* Sahibin koloni kaydını düş */
  const eski = G.emps[eskiSahip];
  if (eski) eski.colonies = eski.colonies.filter(x => !(x.s === sys.id && x.p === pl.i));

  /* ── YUTULDU ── */
  pl.col = null;
  territoryOwnerSet(pl, -1);
  pl.shattered = true;
  pl.devoured = (G.memAge || 0);
  pl.hab = 0;
  pl.t = 'ast';
  pl.name = pl.name + ' (Yutulmuş)';
  sys._shat = true;                        // çizim önbelleği (Faz 25)
  sys._shatBio = true;                     // FAZ 35: biyolojik enkaz

  /* Sistem sahipsiz düşer, DÜĞÜM VE HİPER YOLLAR DURUR */
  const kalan = sys.planets.some(p2 => p2.col);
  if (!kalan && sys.owner === eskiSahip) territoryOwnerSet(sys, -1);
  sys.def = sysDefense(sys);
  if (eski) recalcMods(eski);

  /* FAZ 35: sahibi panik listesine girer — inatçı AI akıllanır.
     DİKKAT: (G.memAge || 0) oyunun ilk ayında 0 döner ve 0 falsy
     olduğu için "gezegenim yutuldu" kontrolü sessizce başarısız
     oluyordu (testte yakınlık hep 0 çıktı). +1 ile daima truthy. */
  if (eski) eski._devoured = (G.memAge || 0) + 1;
  if (eskiSahip === 0)
    say('☣ ' + ad + ' YUTULDU — Hiçlik Sürüsü gezegeni tamamen tüketti', 'war');
  else
    say('☣ Hiçlik Sürüsü ' + ad + ' gezegenini yuttu', 'war');
  if (typeof recordFall === 'function') recordFall('yutuldu');

  /* ── KAR TOPU: beslenme yeni filo doğurur ── */
  swarmSpawnFromFeeding(sys, nufus);
  return true;
}

/* Yutulan nüfusla orantılı yeni sürü filosu. Tavan swarmCap ile
   korunuyor — bellek şişmez. */
function swarmSpawnFromFeeding(sys, nufus){
  const c = G.emps[G.crisisId];
  if (!c) return;
  /* Beslenme gücü: nüfus + aşama */
  const stage = (G.crisis && G.crisis.stage) || 1;
  const guc = Math.max(3, Math.round(nufus * .9 + stage * 4));

  const ships = [];
  if (nufus >= 12) ships.push({c:'swarm_queen'});      // şölen kraliçe doğurur
  const dron = Math.min(SWARM_FLEET_SHIPS - ships.length, guc);
  for (let i = 0; i < dron; i++) ships.push({c:'swarm_drone'});
  if (!ships.length) return;

  const f = newFleet(c, sys.id, ships, 'Sürü Yavrusu');
  f.crisis = true;
  f.stance = 'agresif';
  if (typeof swarmCap === 'function') swarmCap();
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 35 — YENİDEN TERRAFORM
   Kriz geçtikten sonra ölü dünyaları diriltme projesi. Çok pahalı,
   çok uzun — ama galaksinin yaralarını sarmak geç oyuna bir amaç
   verir. Yalnızca kriz ÇÖZÜLDÜKTEN sonra başlatılabilir.
   ═══════════════════════════════════════════════════════════════════ */
const TERRAFORM_COST = {ala: 2200, min: 3600, ene: 1800};
const TERRAFORM_MONTHS = 60;      // 5 yıl

function canGaiaTerraform(e, sys, pl){
  if (!pl || !pl.shattered) return {ok:false, why:'Bu gezegen zaten yaşanabilir'};
  if (pl.terraform) return {ok:false, why:'Terraform zaten sürüyor'};
  /* Kriz sürerken diriltme yapılmaz */
  if (typeof crisisActive === 'function' && crisisActive())
    return {ok:false, why:'Kriz sürerken terraform yapılamaz'};
  if (G.crisis && !G.crisis.over && G.crisis.stage > 0)
    return {ok:false, why:'Kriz sürerken terraform yapılamaz'};
  /* Sistem bizim ya da sahipsiz olmalı */
  if (sys.owner >= 0 && sys.owner !== e.id)
    return {ok:false, why:'Sistem başka bir devletin elinde'};
  /* Teknoloji: gezegen mühendisliği */
  if (typeof TECHS !== 'undefined' && TECHS.m_gaia && !(e.techs && e.techs.m_gaia))
    return {ok:false, why:(TECHS.m_gaia.n || 'Gaia Mühendisliği') + ' araştırması gerekir'};
  const eksik = terraformMissing(e, TERRAFORM_COST);
  if (eksik) return {ok:false, why:eksik};
  return {ok:true};
}
/* eski 3 argümanlı ad: Gaia (AI aiTerraformTick ve eski MP istemcisi) */
function canTerraform(e, sys, pl){ return canGaiaTerraform(e, sys, pl); }
function startTerraform(e, sys, pl){ return startGaiaTerraform(e, sys, pl); }

function startGaiaTerraform(e, sys, pl){
  const chk = canGaiaTerraform(e, sys, pl);
  if (!chk.ok) return chk;
  for (const r in TERRAFORM_COST) e.res[r] -= TERRAFORM_COST[r];
  /* ═══ FAZ 36: UYUYAN KRALİÇE ═══
     Biyolojik enkazın çekirdeğinde bir şey uyuyor olabilir.
     %25 ihtimalle proje sırasında uyanır. Risk BAŞLANGIÇTA
     belirlenir ama oyuncuya söylenmez — sürpriz olmalı. */
  const uyuyanVar = (pl.devoured !== undefined) && rnd() < .25;
  pl.terraform = {by: e.id, left: TERRAFORM_MONTHS, total: TERRAFORM_MONTHS,
                  sleeper: uyuyanVar,
                  wakeAt: uyuyanVar
                    ? Math.floor(TERRAFORM_MONTHS * (.25 + rnd() * .55)) : 0};
  terraformNote(e, '🌱 TERRAFORM BAŞLADI — ' + pl.name + ' · ' +
        Math.round(TERRAFORM_MONTHS / 12) + ' yıl', 'sci');
  return {ok:true};
}

/* Aylık ilerleme — economyTick çağırır. Tek geçiş, ucuz. */
function terraformTick(){
  for (const sy of G.sys){
    for (const pl of sy.planets){
      if (!pl.terraform) continue;
      const tf = pl.terraform;
      tf.left--;

      /* ═══ UYUYAN KRALİÇE UYANIYOR ═══ */
      if (tf.sleeper && !tf.woke && (tf.total - tf.left) >= tf.wakeAt){
        tf.woke = true;
        const c = (typeof ensureCrisisEmpire === 'function')
          ? ensureCrisisEmpire() : G.emps[G.crisisId];
        if (c){
          const ships = [{c:'swarm_queen'}];
          const n2 = 3 + Math.floor(rnd() * 4);
          for (let i = 0; i < n2; i++) ships.push({c:'swarm_drone'});
          const f = newFleet(c, sy.id, ships, 'Uyuyan Kraliçe');
          f.crisis = true;
          f.stance = 'agresif';
          tf.sleeperFleet = f.id;
          if (tf.by === 0)
            say('☣ UYUYAN KRALİÇE UYANDI — ' + pl.name + ' çekirdeğinden bir ' +
                'Sürü kalıntısı çıktı! Projeyi korumazsan iptal olacak.', 'war');
          else {
            say('Bir terraform projesinde uyuyan Sürü kalıntısı uyandı', 'war');
            terraformNote(G.emps[tf.by], '☣ UYUYAN KRALİÇE UYANDI — ' + pl.name + ' çekirdeğinden bir Sürü kalıntısı çıktı! Projeyi korumazsan iptal olacak.', 'war');
          }
          if (typeof UI !== 'undefined' && UI.eventArt && tf.by === 0)
            UI.eventArt('catlak', 'UYUYAN KRALİÇE',
              pl.name + ' gezegeninin çekirdeğinde uyuyan mutasyona uğramış bir ' +
              'Sürü Kraliçesi uyandı. Yörüngeye savaş filosu göndermezsen ' +
              'milyonlarca kaynak harcadığın proje çöker.');
        }
      }

      /* ═══ PROJE SABOTAJI ═══
         Kraliçe hâlâ yörüngedeyse ve koruyan filo yoksa proje çöker. */
      if (tf.woke && tf.sleeperFleet !== undefined){
        const kral = G.fleets.find(f => f.id === tf.sleeperFleet && f.ships.length);
        if (kral && kral.sys === sy.id){
          /* Koruyan savaş filosu var mı? */
          let koruma = false;
          for (const g of G.fleets){
            if (!g.ships || !g.ships.length || g.sys !== sy.id) continue;
            const ge = G.emps[g.e];
            if (!ge || ge.crisisSide || ge.wild) continue;
            if (typeof isArmed === 'function' && isArmed(g)){ koruma = true; break; }
          }
          if (!koruma){
            tf.sabotajAy = (tf.sabotajAy || 0) + 1;
            /* 3 ay korumasız kalırsa proje çöker */
            if (tf.sabotajAy >= 3){
              const sahip = G.emps[tf.by];
              delete pl.terraform;
              pl.shattered = true;
              sy._shat = true; sy._shatBio = true;
              if (tf.by === 0)
                say('💀 TERRAFORM ÇÖKTÜ — ' + pl.name + ' yeniden biyolojik ' +
                    'enkaza döndü. Harcanan kaynaklar boşa gitti.', 'war');
              else if (sahip){
                say(sahip.name + ' terraform projesi Sürü kalıntısına yenildi', 'war');
                terraformNote(sahip, '💀 TERRAFORM ÇÖKTÜ — ' + pl.name + ' yeniden biyolojik enkaza döndü. Harcanan kaynaklar boşa gitti.', 'war');
              }
              continue;
            }
          } else tf.sabotajAy = 0;
        } else {
          /* Kraliçe öldü ya da çekildi — tehlike geçti */
          tf.woke = false; tf.sleeper = false;
          delete tf.sleeperFleet;
          tf.sabotajAy = 0;
          if (tf.by === 0)
            say('✓ Uyuyan Kraliçe yok edildi — terraform güvende', 'win');
          else terraformNote(G.emps[tf.by], '✓ Uyuyan Kraliçe yok edildi — terraform güvende', 'win');
        }
      }

      if (tf.left > 0) continue;

      /* ── DİRİLİŞ ── */
      const e = G.emps[pl.terraform.by];
      delete pl.terraform;
      delete pl.shattered;
      delete pl.devoured;
      pl.hab = 100;
      /* PLANETS anahtarı 'gay' — 'gaia' DEĞİL. Yanlış anahtar
         habOf()'u çökertiyordu (testte yakalandı). */
      pl.t = 'gay';
      pl.dep = null;
      pl.name = pl.name.replace(/ \((Yutulmuş|Parçalanmış)\)$/, '') + ' (Yeniden Doğmuş)';
      sy._shat = undefined;                  // çizim önbelleğini tazele
      sy._shatBio = undefined;               // FAZ 36: biyolojik damga da silinir
      if (e && !e.dead && e.id === 0)
        say('🌱 ' + pl.name + ' YENİDEN DOĞDU — %100 yaşanabilir', 'win');
      else if (e && !e.dead){
        say(e.name + ' ölü bir dünyayı diriltti: ' + pl.name, 'sci');
        terraformNote(e, '🌱 ' + pl.name + ' YENİDEN DOĞDU — %100 yaşanabilir', 'win');
      }
    }
  }
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 37 — RADYASYON HASARI
   Radyasyonlu sistemde bulunan ya da içinden geçen her filo aylık
   %5 gövde kaybeder. Tek geçiş, ucuz.
   ═══════════════════════════════════════════════════════════════════ */
function radiationTick(){
  for (const f of G.fleets){
    if (!f.ships || !f.ships.length) continue;
    /* Bulunduğu ya da gittiği sistem radyasyonlu mu? */
    let vuruldu = false;
    if (f.sys >= 0 && G.sys[f.sys] && G.sys[f.sys].radiation) vuruldu = true;
    else if (f.mv && G.sys[f.mv.to] && G.sys[f.mv.to].radiation) vuruldu = true;
    if (!vuruldu) continue;

    let oldu = false;
    if(f.ships.length&&f.ships.every(s=>(s.h??1)<=.05))fleetLost(f,'radiation');
    for (let i = f.ships.length - 1; i >= 0; i--){
      const sh = f.ships[i];
      sh.h = (sh.h !== undefined ? sh.h : 1) - .05;
      if (sh.h <= 0){ f.ships.splice(i, 1); oldu = true; }
    }
    if (f.e === 0 && f.ships.length)
      say('☢ ' + (f.name || 'Filo') + ' radyasyon kuşağında gövde kaybediyor', 'war');
    else if (f.e === 0 && oldu)
      say('☢ Radyasyon bir filonu yok etti', 'war');
  }
  G.fleets = G.fleets.filter(f => f.ships && f.ships.length);
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 41 — AYRILIKÇI FRAKSİYONLAR (EVRENSEL İÇ SAVAŞ)
   Balkanizasyon artık Koruyucu'ya özel değil. Büyük bir
   imparatorlukta uzun süre istikrarsız kalan koloni ayrılıkçı
   sayaç biriktirir; sayaç dolduğunda çevresindeki sistemlerle
   birlikte kopup bağımsız, agresif bir devlete dönüşür.
   ═══════════════════════════════════════════════════════════════════ */
/* ÖLÇÜM (780 ay, tohum 4242): koloni-aylarının %98'i istikrar 80+
   seviyesinde. 25 eşiğinin altına yalnız 28 koloni-ay düştü ve en
   yüksek sayaç 20/48'de kaldı — isyan hiç tetiklenmedi.
   Eşik gerçek dağılıma göre 40'a çekildi (koloni-ayların ~%3'ü),
   süre 36 aya indi. Böylece kronik istikrarsızlık cezalandırılıyor
   ama sağlıklı imparatorluk bölünmüyor. */
const SECESSION_SIZE = 6;         // en az kaç sistemli imparatorlukta
const SECESSION_STAB = 40;        // bu istikrarın altında sayaç işler
/* ÖLÇÜM: 60 yıllık koşuda sayaç 32'ye çıkıp durdu (limit 36) —
   ayrılık kıl payı kaçırılıyordu. İstikrar dalgalandığı için
   sayaç −3 ile geriliyor ve eşiğe varamıyor. 30'a çekildi. */
const SECESSION_LIMIT = 30;       // 2.5 yıl

function secessionTick(){
  for (const e of G.emps){
    if (e.dead || e.wild || e.crisisSide) continue;
    /* Küçük devletler kendiliğinden bölünmez — zaten dağılırlar.
       ═══ FAZ 43 DÜZELTMESİ ═══
       AMA dış kışkırtma bu kuralı deler. ÖLÇÜM: 4 sistemli bir
       devletin kolonisinde sayaç 130'a çıkmıştı (AI 20 kez üst üste
       kışkırtmıştı) ama secessionTick o imparatorluğu hiç işlemediği
       için ayrılık olmuyordu. Kışkırtılmış koloniler boyuttan
       bağımsız işlenir — dış müdahale iç dinamikten güçlüdür. */
    let sysN = 0;
    for (const sy of G.sys) if (sy.owner === e.id) sysN++;
    const kucuk = sysN < SECESSION_SIZE;
    if (kucuk){
      let kiskirtilanVar = false;
      for (const c of (e.colonies || [])){
        const sy2 = G.sys[c.s];
        const pl2 = sy2 && sy2.planets[c.p];
        if (pl2 && pl2.col && pl2.col.unrest){ kiskirtilanVar = true; break; }
      }
      if (!kiskirtilanVar) continue;
    }

    for (const c of (e.colonies || [])){
      const sys = G.sys[c.s];
      const pl = sys && sys.planets[c.p];
      if (!pl || !pl.col) continue;
      const col = pl.col;
      if(!(col.secede>0)&&col.secessionNotice!==undefined)delete col.secessionNotice;

      /* Sıkıyönetim ve yeni fetih dokunulmazlığı sayacı dondurur */
      if (pl.martial_law > 0 || (pl.recent_conquest || 0) > 0){
        if (col.secede) col.secede = Math.max(0, col.secede - 2);
        continue;
      }
      /* Başkent ayrılamaz */
      if (e.home === sys.id) continue;

      /* Küçük devlette yalnız dışarıdan kışkırtılmış koloni kopar */
      if (kucuk && !col.unrest){
        if (col.secede) col.secede = Math.max(0, col.secede - 2);
        continue;
      }

      if (col.stab < SECESSION_STAB){
        /* Sayaç tavanı: kışkırtma üst üste binerse şişmesin */
        col.secede = Math.min(SECESSION_LIMIT + 4, (col.secede || 0) + 1);
        /* Oyuncuya uyarı — müdahale şansı */
        if (!e.ai && col.secede >= Math.round(SECESSION_LIMIT * .5) && col.secede < 24 && col.secessionNotice!==e.id){
          col.secessionNotice=e.id;
          const text='⚠ AYRILIKÇI HAREKET — '+(col.name||pl.name)+' halkı kopmaktan söz ediyor. İstikrarı düzelt!';
          if(e.id===0)say(text,'war');
          recordNews({category:'colony',scope:'player',empires:[e.id],system:sys.id,planet:pl.i,key:'secession:'+e.id+':'+sys.id+':'+pl.i+':'+G.day,title:'Ayrılıkçı hareket',text});
        }
        if (col.secede >= SECESSION_LIMIT){
          secede(e, sys, pl);
          break;                          // ayda bir kopma yeter
        }
      } else if (col.secede){
        /* İstikrar düzelirse hareket söner — ama yavaş, çünkü
           güven bir kez sarsıldı. */
        const onceki = col.secede;
        col.secede = Math.max(0, col.secede - 2);
        if(col.secede===0)delete col.secessionNotice;
        /* ═══ FAZ 44: İSYAN BASTIRILDI BİLDİRİMİ ═══
           Sayaç sıfıra indiği AN bildirilir — oyuncu istikrarı
           toparlamak için harcadığı emeğin karşılığını görsün. */
        if (onceki > 0 && col.secede === 0 && e.id === 0)
          say('✓ İSYAN BASTIRILDI — ' + (col.name || pl.name) +
              ' güvenliği sağlandı', 'win');
      }
    }
  }
}

/* Kopuş: gezegen + çevresindeki 1-2 sistem yeni bir devlet olur */
function secede(e, sys, pl){
  /* ═══ FAZ 43: MİNNET BAĞI ═══
     Bu isyan dış bir elin eseriyse, doğan devlet onu hamisi bilir. */
  const fonlayan = (pl.col && pl.col.unrest && pl.col.unrest.by !== undefined)
    ? pl.col.unrest.by
    /* ═══ FAZ 44 DÜZELTMESİ ═══
       inciteRebellion fonlayanı `col.unrest.by` içinde saklıyor;
       burada `col.inciteBy` aranıyordu ve minnet bağı hiç
       kurulmuyordu (testte founder=undefined çıktı). İki alan da
       kontrol ediliyor. */
    : (pl.col && pl.col.unrest && pl.col.unrest.by !== undefined
        ? pl.col.unrest.by
        : (pl.col && pl.col.inciteBy !== undefined ? pl.col.inciteBy : undefined));
  const id = G.emps.length;
  const ad = (typeof SUCCESSOR_NAMES !== 'undefined')
    ? SUCCESSOR_NAMES[Math.floor(rnd() * SUCCESSOR_NAMES.length)]
    : 'Ayrılıkçı Cumhuriyet';
  const yeni = makeEmpire(id, e.race, ad + ' (' + (pl.col.name || pl.name) + ')',
    true, rnd, []);
  /* Ayrılıkçılar agresif ve otoriter doğar — hayatta kalma refleksi */
  /* ═══ FAZ 61: İDEOLOJİK ZITLIK ═══
     Ayrılıkçılar rastgele değil, ana gövdenin TAM ZIDDI olarak
     doğar — çünkü bölünmenin sebebi zaten o ideolojidir.
     Militarist bir devletten kopanlar pasifist, otoriter bir
     devletten kopanlar özgürlükçü olur. */
  yeni.ethics = schismEthics(e);
  if (typeof shiftColor === 'function') yeni.col = shiftColor(e.col);
  G.emps.push(yeni);
  recordNews({category:'politics',empires:[yeni.id],key:'empire-start:'+yeni.id,title:'Yeni devlet',text:yeni.name+' siyasi varlık kazandı',important:true});

  /* Çekirdek gezegen */
  const devret = (sy2, pl2) => {
    if (!pl2.col || pl2.owner !== e.id) return false;
    territoryOwnerSet(pl2, yeni.id);
    yeni.colonies.push({s: sy2.id, p: pl2.i});
    e.colonies = e.colonies.filter(c => !(c.s === sy2.id && c.p === pl2.i));
    pl2.col.stab = 50;
    pl2.col.secede = 0;
    pl2.recent_conquest = 24;
    const kalan = sy2.planets.some(p3 => p3.col && p3.owner === e.id);
    if (!kalan) territoryOwnerSet(sy2, yeni.id);
    return true;
  };
  devret(sys, pl);

  /* Komşu 1-2 sistem de katılabilir (istikrarsızsa) */
  let ek = 0;
  for (const l of sys.lanes){
    if (ek >= 2) break;
    const o2 = G.sys[l];
    if (!o2 || o2.owner !== e.id) continue;
    for (const pl2 of o2.planets){
      if (ek >= 2) continue;
      if (!pl2.col || pl2.owner !== e.id) continue;
      if (e.home === o2.id) continue;
      if (pl2.col.stab >= 45) continue;          // memnun halk kopmaz
      if (devret(o2, pl2)) ek++;
    }
  }
  if (yeni.colonies.length) yeni.home = yeni.colonies[0].s;

  /* Diplomatik doğuş + ebedi dava */
  for (const x of G.emps){
    if (x.dead || x.id === yeni.id || x.wild || x.crisisSide) continue;
    yeni.contact[x.id] = true; x.contact[yeni.id] = true;
    if (yeni.rel[x.id] === undefined) yeni.rel[x.id] = 0;
    if (x.rel[yeni.id] === undefined) x.rel[yeni.id] = 0;
  }
  yeni.sundered = e.id;
  e.sundered = yeni.id;                    // çift taraflı Yeniden Birleşme CB
  yeni.rel[e.id] = -70;
  e.rel[yeni.id] = -70;

  /* ═══ MİNNET VE HİMAYE PAKTI ═══
     Kışkırtmayı fonlayan devlet, yeni doğan devletin kurtarıcısıdır. */
  if (fonlayan !== undefined && G.emps[fonlayan] && !G.emps[fonlayan].dead &&
      fonlayan !== e.id){
    const hami = G.emps[fonlayan];
    yeni.founder = hami.id;
    yeni.rel[hami.id] = 80;
    hami.rel[yeni.id] = 60;
    yeni.contact[hami.id] = true; hami.contact[yeni.id] = true;
    if (typeof remember === 'function') remember(yeni, hami.id, 'yardimEtti');
    /* Otomatik savunma paktı — kurtarıcıya sırt dönülmez */
    yeni.ally = yeni.ally || {}; hami.ally = hami.ally || {};
    yeni.ally[hami.id] = true; hami.ally[yeni.id] = true;
    /* Ortak düşman: ana gövde */
    if (hami.rel[e.id] === undefined) hami.rel[e.id] = 0;
    hami.rel[e.id] = clamp(hami.rel[e.id] - 15, -100, 100);
    if (hami.id === 0)
      say('🤝 MİNNET BAĞI — ' + yeni.name + ' senin desteğinle doğdu ve ' +
          'savunma paktı imzaladı.', 'win');
    else if (e.id === 0)
      say('🤝 ' + yeni.name + ', ' + hami.name + ' himayesinde doğdu — ' +
          'isyanın arkasında onlar vardı.', 'war');
    else
      say(yeni.name + ' bağımsızlığını ' + hami.name + ' desteğiyle kazandı');
  }

  recalcMods(yeni); recalcMods(e);
  if (typeof refreshReach === 'function') refreshReach();
  if (e.id === 0)
    say('🏴 AYRILIKÇI İSYAN — ' + yeni.name + ' bağımsızlığını ilan etti! ' +
        yeni.colonies.length + ' dünyanı kaybettin.', 'war');
  else
    say('🏴 ' + e.name + ' bölündü — ' + yeni.name + ' ayrıldı', 'war');
  if (typeof recordFall === 'function') recordFall('ayrilik');
  return yeni;
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 49 — PANOPTİKON: DERİN UZAY GÖZLEM İSTASYONU
   Hedef sisteme kilitlenir; o sistem ve 2 hiperyol derinliğindeki
   komşular canlı görünür (FoW kalkar, filolar ve tersaneler açık).
   PERFORMANS: menzil her karede değil, kilit değişince ya da ayda
   bir BFS ile hesaplanıp _panopticonCached içinde tutulur.
   ═══════════════════════════════════════════════════════════════════ */
const PANOPT_DEPTH = 2;

/* Hedef sistemden PANOPT_DEPTH derinliğe kadar BFS — önbellekli */
function panopticonRange(sysId){
  const cache = G._panopticonCached || (G._panopticonCached = {});
  const c = cache[sysId];
  if (c && c.at === G.day) return c.list;

  const gorulen = {}, kuyruk = [[sysId, 0]];
  gorulen[sysId] = true;
  while (kuyruk.length){
    const [u, d] = kuyruk.shift();
    if (d >= PANOPT_DEPTH) continue;
    const sy = G.sys[u];
    if (!sy) continue;
    for (const v of sy.lanes){
      if (gorulen[v]) continue;
      gorulen[v] = true;
      kuyruk.push([v, d + 1]);
    }
  }
  const list = Object.keys(gorulen).map(Number);
  cache[sysId] = {at: G.day, list};
  return list;
}

/* Bir sistem oyuncu tarafından panoptikonla izleniyor mu? */
function panopticonWatched(e, sysId){
  if (!e || !e.panoptLock) return false;
  for (const kaynak in e.panoptLock){
    const kilit = e.panoptLock[kaynak];
    if (!kilit || kilit.blindUntil > (G.memAge || 0)) continue;   // körlenmiş
    if (panopticonRange(kilit.target).indexOf(sysId) >= 0) return true;
  }
  return false;
}

/* Panoptikonu bir hedefe kilitle */
function panopticonLock(e, kaynakSysId, hedefSysId){
  if (!e) return {ok:false, why:'Devlet yok'};
  const kay = G.sys[kaynakSysId], hed = G.sys[hedefSysId];
  if (!kay || !hed) return {ok:false, why:'Sistem yok'};
  if (!kay.built || kay.built.panopt === undefined)
    return {ok:false, why:'Bu sistemde Panoptikon yok'};
  if (kaynakSysId === hedefSysId)
    return {ok:false, why:'Kendi sistemine kilitlenemez'};
  e.panoptLock = e.panoptLock || {};
  e.panoptLock[kaynakSysId] = {target: hedefSysId, at: G.memAge || 0,
                               blindUntil: 0, hp: 100};
  if (G._panopticonCached) delete G._panopticonCached[hedefSysId];
  if (e.id === 0)
    say('🛰 PANOPTİKON KİLİTLENDİ — ' + hed.name + ' ve çevresi canlı izlemede', 'sci');
  return {ok:true, kapsam: panopticonRange(hedefSysId).length};
}

/* Aylık: izlenen sistemlerin sisini kaldır + gözlenen tarafa ipucu */
function panopticonTick(){
  for (const e of G.emps){
    if (e.dead || e.wild || e.crisisSide || !e.panoptLock) continue;
    for (const kaynak in e.panoptLock){
      const kilit = e.panoptLock[kaynak];
      if (!kilit) continue;
      /* Kaynak sistem hâlâ bizde ve yapı ayakta mı? */
      const kay = G.sys[kaynak];
      if (!kay || kay.owner !== e.id || !kay.built ||
          kay.built.panopt === undefined){
        delete e.panoptLock[kaynak];
        continue;
      }
      if (kilit.blindUntil > (G.memAge || 0)) continue;      // körlenmiş
      if ((kilit.hp || 100) <= 0) continue;                   // hasarlı

      for (const sid of panopticonRange(kilit.target)){
        const sy = G.sys[sid];
        if (!sy) continue;
        if (sy.seen.indexOf(e.id) < 0) sy.seen.push(e.id);
        sy.panopt = sy.panopt || {};
        sy.panopt[e.id] = G.day;                    // canlı görüş damgası

        /* ── KARŞI İSTİHBARAT İPUCU ──
           Gözlenen taraf 2. seviye ağ kurduysa fark eder. */
        if (sy.owner >= 0 && sy.owner !== e.id){
          const hedef = G.emps[sy.owner];
          if (hedef && !hedef.dead && typeof intelOf === 'function' &&
              intelOf(hedef, e.id) >= 2){
            hedef.panoptSeen = hedef.panoptSeen || {};
            if (!hedef.panoptSeen[e.id]){
              hedef.panoptSeen[e.id] = {sys: +kaynak, at: G.memAge || 0};
              if (hedef.id === 0)
                say('🛰 PANOPTİKON TESPİT EDİLDİ — ' + e.name +
                    ' sistemlerimizi izliyor. İstihbarat panelinden karşılık ver.', 'war');
            }
          }
        }
      }
    }
  }
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 60 — TERSANE ÜRETİM OTOMASYONU
   Tersane bir gemi tipine kilitlenip sürekli üretir. Kaynak
   kritik sınırın altına inince kuyruk KENDİLİĞİNDEN duraklar —
   otomasyon oyuncuyu iflasa sürüklemez.
   ═══════════════════════════════════════════════════════════════════ */
const LOOP_ALA_FLOOR = 400;    // bu alaşımın altında otomasyon uyur
const LOOP_ENE_FLOOR = 250;    // enerji tabanı (bakım ödenemezse anlamsız)
const LOOP_CAP_LIMIT = .92;    // filo kapasitesi bu oranı aşarsa dur

/* Otomasyon şu an üretebilir mi? Neden olmasın? */
function loopBuildStatus(e, sys){
  if (!sys || !sys.loopBuild) return {aktif:false};
  const cls = sys.loopBuild;
  const access = shipBuildAccess(e, cls);
  if (!access.ok) return {aktif:true, dur:true, why:access.why};
  if (sys.yardLock && sys.yardLock > (G.memAge || 0))
    return {aktif:true, dur:true, why:'Tersane sabote edilmiş'};
  if ((e.res.ala || 0) < LOOP_ALA_FLOOR)
    return {aktif:true, dur:true, why:'Alaşım ' + LOOP_ALA_FLOOR + ' altında'};
  if ((e.res.ene || 0) < LOOP_ENE_FLOOR)
    return {aktif:true, dur:true, why:'Enerji ' + LOOP_ENE_FLOOR + ' altında'};
  const kap = Math.max(1, Math.round(e.cap || 1));
  const kul = (typeof fleetUsage === 'function') ? fleetUsage(e) : 0;
  if (kul / kap >= LOOP_CAP_LIMIT)
    return {aktif:true, dur:true, why:'Filo kapasitesi %' +
      Math.round(kul / kap * 100) + ' dolu'};
  const S = SHIPS[cls];
  if (S && S.cost){
    for (const r in S.cost)
      if ((e.res[r] || 0) < S.cost[r] * 1.5)
        return {aktif:true, dur:true, why:'Kaynak yetersiz (' + r + ')'};
  }
  return {aktif:true, dur:false, cls};
}

/* Aylık: boş kalan döngü tersanelerini yeniden doldur */
function loopBuildTick(){
  for (const sys of G.sys){
    if (!sys.loopBuild) continue;
    const e = G.emps[shipyardOwner(sys)];
    if (!e || e.dead) { delete sys.loopBuild; continue; }
    /* Kuyrukta iş varsa karışma */
    if (sys.queue && sys.queue.length) continue;

    const st = loopBuildStatus(e, sys);
    if (st.dur){
      /* Ayda bir uyar, spam yapma */
      if (e.id === 0 && sys._loopWarn !== (G.memAge || 0)){
        sys._loopWarn = G.memAge || 0;
        say('⏸ ' + sys.name + ' döngüsü duraklatıldı — ' + st.why, 'war');
      }
      continue;
    }
    if (queueShip(e, sys, st.cls, true) !== false && e.id === 0)
      sys._loopWarn = -1;
  }
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 61 — YÖNELİM OTOMASYONU (DIRECTIVES)
   Odak yalnız çarpan veriyordu; artık boş yapı alanı açıldığında
   o odağa uygun binayı KENDİ diker. Mikro-yönetim biter, ama
   bütçe kilidi oyuncuyu iflasa sürüklemez.
   ═══════════════════════════════════════════════════════════════════ */
const DIRECTIVE_PLAN = {
  sanayi  : ['maden', 'dokum', 'santral', 'fabrika'],
  arastir : ['lab', 'arsiv', 'santral', 'maden'],
  garnizon: ['kale', 'tersane', 'santral', 'maden'],
  tarim   : ['ciftlik', 'klinik', 'santral', 'maden'],
  yonetim : ['liman', 'arsiv', 'santral', 'ciftlik']
};
const DIRECTIVE_ALA_FLOOR = 300;   // bu altında otomasyon uyur
const DIRECTIVE_MIN_FLOOR = 400;
const DIRECTIVE_WARNINGS={min:'Mineral '+DIRECTIVE_MIN_FLOOR+' altında',ala:'Alaşım '+DIRECTIVE_ALA_FLOOR+' altında'};
function directiveWarningText(reason,count){return '⏸ '+count+' gezegenin otomasyonu bekliyor · '+DIRECTIVE_WARNINGS[reason];}

const COLONY_AUTO_DELAY=60;
function initializeColonyAutomation(col){if(!col)return;col.auto=true;col.autoAfter=G.day+COLONY_AUTO_DELAY;delete col._dirWarn;}
function colonyAutoWaiting(col){return Number.isFinite(col?.autoAfter)&&G.day<col.autoAfter;}
/* Bu koloni şu an otomatik bina dikebilir mi? */
function directiveStatus(e, col){
  if (!col || !col.auto) return {aktif:false};
  if(colonyAutoWaiting(col))return {aktif:true,dur:true,why:'Başlamasına '+Math.ceil((col.autoAfter-G.day)/30)+' ay kaldı',readyAt:col.autoAfter};
  const plan = DIRECTIVE_PLAN[col.f]||DIRECTIVE_PLAN.sanayi;
  if (!plan) return {aktif:true, dur:true, why:'Bu odağın planı yok'};
  if (col.q && col.q.length) return {aktif:true, dur:true, why:'Zaten inşa sürüyor'};
  const bos = (col.cap || 0) - colonyUsed(col);
  if (bos < 1) return {aktif:true, dur:true, why:'Boş yapı alanı yok'};
  if ((e.res.min || 0) < DIRECTIVE_MIN_FLOOR)
    return {aktif:true,dur:true,resource:'min',why:DIRECTIVE_WARNINGS.min};
  if ((e.res.ala || 0) < DIRECTIVE_ALA_FLOOR)
    return {aktif:true,dur:true,resource:'ala',why:DIRECTIVE_WARNINGS.ala};

  /* Plandaki ilk uygun binayı seç: az olandan çoğa doğru tamamla */
  for (const k of plan){
    const B = BUILDINGS[k];
    if (!B || B.tech&&!e.techs[B.tech]) continue;
    const mevcut = (col.b && col.b[k]) || 0;
    if (B.max && mevcut >= B.max) continue;
    /* Aynı binadan 3'ten fazlasını yığma — çeşitlilik korunur */
    if (mevcut >= 3) continue;
    if (B.c){
      let yeter = true;
      for (const r in B.c)
        if ((e.res[r] || 0) < B.c[r] * 1.6) yeter = false;
      if (!yeter) continue;
    }
    return {aktif:true, dur:false, bina:k};
  }
  return {aktif:true, dur:true, why:'Plandaki binalar tamam'};
}

/* Aylık: yönelim verilmiş kolonilerde otomatik inşa */
function directiveTick(){
  for (const e of G.emps){
    if (e.dead || e.wild || e.crisisSide) continue;
    const waiting=e.id===0||!e.ai?new Map():null;
    for (const c of (e.colonies || [])){
      const sys = G.sys[c.s];
      const pl = sys && sys.planets[c.p];
      if (!pl || !pl.col || !pl.col.auto) continue;

      const st = directiveStatus(e, pl.col);
      if (st.dur){
        if(waiting&&st.resource){
          if(!waiting.has(st.resource))waiting.set(st.resource,new Set());
          waiting.get(st.resource).add(c.s+':'+c.p);
        }
        continue;
      }
      if (typeof queueBuilding === 'function'){
        const candidates=e.ai&&e.id!==0?aiEconomicOrder(e,sys,pl,[st.bina]):[st.bina];
        for(const key of candidates)if(queueBuilding(e,sys,pl,key)){
          if(e.id===0)say('🏗 '+(pl.col.name||pl.name)+' · '+BUILDINGS[key].n+' otomatik sıraya alındı','sci');
          else if(typeof AIDiagnostics!=='undefined')AIDiagnostics.note('directive:'+key,e,null,aiEconomyPlan(e).policy);
          break;
        }
      }
    }
    if(waiting){
      const previous=e.directiveWarnings||{},next={};
      for(const [reason,planets] of waiting){
        const last=previous[reason]?.day,show=!Number.isFinite(last)||G.day-last>=180;
        next[reason]={day:show?G.day:last,count:planets.size};
        if(show&&e.id===0)say(directiveWarningText(reason,planets.size),'war');
      }
      if(waiting.size)e.directiveWarnings=next;
      else if(e.directiveWarnings)delete e.directiveWarnings;
    }
  }
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 61 — İDEOLOJİK BÖLÜNME (SCHISM)
   ═══════════════════════════════════════════════════════════════════ */

/* Ana gövdenin zıttı bir etik profili üret */
function schismEthics(e){
  const ana = (e && e.ethics) || {};
  const yeni = {};
  let guclu = null, guclV = 0;
  for (const ax in ETHICS){
    const v = ana[ax] || 0;
    /* Zıt işaret, benzer şiddet — ama tavanı aşma */
    yeni[ax] = clamp(-Math.sign(v) * Math.min(Math.abs(v) || 1, 2),
                     -ETHIC_MAX, ETHIC_MAX);
    if (Math.abs(v) > guclV){ guclV = Math.abs(v); guclu = ax; }
  }
  /* Ana gövde tamamen nötrse bölünme yine de bir kimlik seçer:
     baskıya karşı özgürlükçü + pasifist bir damar. */
  if (!guclu || guclV === 0){ yeni.mil = -1; yeni.aut = -2; }
  else {
    /* En güçlü eksende zıtlık FANATİK olur — kopuşun sebebi odur */
    yeni[guclu] = clamp(-Math.sign(ana[guclu]) * 2, -ETHIC_MAX, ETHIC_MAX);
  }
  return yeni;
}

/* Bölünme eşiği: uzun süreli düşük istikrar ya da casusluk baskısı */
const SCHISM_STAB   = 25;    // bu istikrarın altı huzursuzluk sayılır
const SCHISM_MONTHS = 48;    // bu kadar ay sürerse bölünme
const SCHISM_MIN_SYS = 4;    // altında bölünecek gövde yok

function schismTick(){
  for (const e of G.emps){
    if (e.dead || e.wild || e.crisisSide) continue;
    let sysN = 0;
    for (const sy of G.sys) if (sy.owner === e.id) sysN++;
    if (sysN < SCHISM_MIN_SYS){ e.schism = 0; continue; }

    /* İmparatorluk genelinde ortalama istikrar */
    let top = 0, n = 0, enKotu = null, enKotuV = 999;
    for (const c of (e.colonies || [])){
      const sys = G.sys[c.s];
      const pl = sys && sys.planets[c.p];
      if (!pl || !pl.col) continue;
      top += pl.col.stab; n++;
      if (pl.col.stab < enKotuV && sys.id !== e.home){
        enKotuV = pl.col.stab; enKotu = {sys, pl};
      }
    }
    if (!n){ e.schism = 0; continue; }
    const ort = top / n;

    /* Casusluk baskısı: kışkırtılmış koloni sayacı hızlandırır */
    let kiskirtma = 0;
    for (const c of (e.colonies || [])){
      const sys = G.sys[c.s];
      const pl = sys && sys.planets[c.p];
      if (pl && pl.col && pl.col.unrest) kiskirtma++;
    }

    if (ort < SCHISM_STAB){
      e.schism = (e.schism || 0) + 1 + Math.min(2, kiskirtma);

    } else {
      e.schism = Math.max(0, (e.schism || 0) - 2);
      continue;
    }

    if (e.schism >= SCHISM_MONTHS && enKotu){
      e.schism = 0;
      const yeni = secede(e, enKotu.sys, enKotu.pl);
      if (yeni){
        /* ═══ YÜKSEK HUSUMET ═══ İdeolojik kopuş affedilmez */
        yeni.rel[e.id] = -100;
        e.rel[yeni.id] = -100;
        yeni.schismOf = e.id;
        if (typeof remember === 'function'){
          remember(yeni, e.id, 'ihanet');
          remember(e, yeni.id, 'ihanet');
        }
        if (typeof recalcMods === 'function'){ recalcMods(yeni); recalcMods(e); }
        const et = yeni.ethics || {};
        const tarif = [];
        if (et.mil > 0) tarif.push('militarist'); else if (et.mil < 0) tarif.push('pasifist');
        if (et.aut > 0) tarif.push('otoriter');   else if (et.aut < 0) tarif.push('özgürlükçü');
        if (e.id === 0 && typeof UI !== 'undefined')
          UI.eventArt('veri', 'İDEOLOJİK BÖLÜNME',
            yeni.name + ' bağımsızlığını ilan etti. Kopanlar senin ' +
            'yönetim anlayışını reddediyor ve tam zıttı bir düzen ' +
            'kuruyorlar' + (tarif.length ? ' (' + tarif.join(', ') + ')' : '') +
            '. Aranızda uzlaşma yok — bu bir husumet, bir anlaşmazlık değil.');
        else if (typeof say === 'function')
          say('⚡ ' + e.name + ' ideolojik olarak bölündü: ' + yeni.name, 'war');
      }
    }
  }
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 66 — GALAKTİK PİYASA
   Üç kaynak arasında takas. Kur SABİT DEĞİL: her işlem arz-talebi
   kaydırır. Çok alınan pahalanır, çok satılan ucuzlar. Fiyatlar
   zamanla taban değere geri süzülür (mean reversion) — böylece
   piyasa ne donar ne de sonsuza kadar bozulur.
   ═══════════════════════════════════════════════════════════════════ */
const MARKET_LEGACY_RES = ['ene', 'min', 'ala'];
const MARKET_RES = Object.freeze(['ene', 'min', 'ala', 'yiy', 'tuk']);
/* Taban değerler: alaşım en kıymetli, enerji en bol */
const MARKET_BASE = {ene: 1.0, min: 1.4, ala: 3.2, yiy: 1.1, tuk: 2.2};
const MARKET_FEE  = .08;      // %8 komisyon — takas bedava değil
const MARKET_DRIFT = .04;     // aylık taban değere dönüş oranı
const MARKET_IMPACT = .00018; // birim başına fiyat kayması
const MARKET_MIN = .35, MARKET_MAX = 3.0;   // taban çarpanı sınırları

/* ═══ FAZ 78: BORSA KONSEY KARARIYLA AÇILIR ═══
   Oyun başında borsa YOK. Galaktik Konsey "Galaktik Borsayı Kur"
   yasasını geçirene kadar hiçbir devlet takas yapamaz. */
function marketOpen(){
  return !!(typeof councilExists === 'function' && councilExists() &&
            G.council.laws && G.council.laws.borsaKur);
}

function marketInit(){
  if (G.market) return G.market;
  G.market = {mul: {ene: 1, min: 1, ala: 1}, hist: [], acildi: G.memAge || 0};
  return G.market;
}

/* Fiyat okuması Save8'e fiyat veya sayaç eklemez. */
const MARKET_INSTANT_MAX = 1000, MARKET_INSTANT_VOLUME = 1800;
function marketListings(){return G.market;}
function marketMul(r, market=marketListings()){
  const m=market?.mul?.[r];
  return Number.isFinite(m)&&m>0?clamp(m,MARKET_MIN,MARKET_MAX):1;
}
function marketPrice(r){
  return MARKET_RES.includes(r)?MARKET_BASE[r]*marketMul(r):null;
}
function marketInstantFee(){return marketFeeNow()+.20;}
function marketVolumeLeft(e){
  const entry=e?.marketInstant;
  return entry?.period===Math.floor(G.day/30)&&Number.isSafeInteger(entry.used)?
    clamp(MARKET_INSTANT_VOLUME-entry.used,0,MARKET_INSTANT_VOLUME):MARKET_INSTANT_VOLUME;
}
function marketQuote(sat, al, amount){
  if (!MARKET_RES.includes(sat)||!MARKET_RES.includes(al)||sat===al)
    return {ok:false,why:'Anlık borsada yalnız farklı standart fiziksel kaynaklar kullanılabilir'};
  if(!Number.isSafeInteger(amount)||amount<1||amount>MARKET_INSTANT_MAX)
    return {ok:false,why:'Miktar 1–'+MARKET_INSTANT_MAX+' arasında tam sayı olmalı'};
  const state=marketListings(),s=marketMul(sat,state),a=marketMul(al,state),fee=marketInstantFee();
  const kurSat=MARKET_BASE[sat]*s,kurAl=MARKET_BASE[al]*a;
  /* Sınırlı fiyat eğrisinin integrali. Aynı satışı bölmek toplam değerini artırmaz;
     her küçük alım ayrıca aşağı yuvarlandığından bölerek komisyon atlanamaz. */
  const slope=MARKET_IMPACT,saleBase=MARKET_BASE[sat],buyBase=MARKET_BASE[al];
  const saleCurve=Math.min(amount,Math.log(s/MARKET_MIN)/slope);
  const value=saleBase*(-s*Math.expm1(-slope*saleCurve)/slope+(amount-saleCurve)*MARKET_MIN);
  const satMul=clamp(s*Math.exp(-slope*amount),MARKET_MIN,MARKET_MAX);
  const money=value*(1-fee),buyCurve=buyBase*(MARKET_MAX-a)/slope;
  const raw=Math.log1p(Math.min(money,buyCurve)*slope/kurAl)/slope+Math.max(0,money-buyCurve)/(buyBase*MARKET_MAX);
  const alinan=Math.floor(100*raw+1e-8)/100;
  if(!Number.isFinite(alinan)||alinan<=0)return {ok:false,why:'İşlem net bir kaynak üretmiyor; miktarı artır'};
  return {ok:true,alinan,kurSat,kurAl,fee,komisyon:value*fee,satMul,
    alMul:clamp(a*Math.exp(alinan*MARKET_IMPACT),MARKET_MIN,MARKET_MAX),
    volume:Math.ceil(amount*MARKET_BASE[sat]),stamp:[state?.instantSeq||0,Math.floor(G.day/30),sat,al,amount,s,a,fee].join(':')};
}
function marketActorQuote(e,sat,al,amount){
  if(!e||G.emps[e.id]!==e||e.dead||e.wild||e.crisisSide)return {ok:false,why:'Geçerli bir devlet gerekli'};
  if(!marketOpen())return {ok:false,why:'Galaktik Borsa henüz kurulmadı — konseyin karar vermesi gerekiyor'};
  /* The engine shares the existing doctrine ban with UI and AI callers.
     Reject before quoting: a forbidden request cannot initialize prices. */
  if (typeof isPurifier === 'function' && isPurifier(e))
    return {ok:false, why:'Fanatik Arındırıcılar Galaktik Borsayı kullanamaz'};
  const q=marketQuote(sat,al,amount);
  if(!q.ok)return q;
  const stock=e.res[sat],left=marketVolumeLeft(e);
  const why=!Number.isFinite(stock)||stock<amount?'Yeterli '+RES[sat].n+' yok':
    q.volume>left?'30 günlük hızlı işlem sınırı dolu · kalan değer '+left:null;
  return {...q,ok:!why,why,left,stockLeft:Number.isFinite(stock)?stock-amount:0};
}
function marketTrade(e,sat,al,amount,expect){
  const q=marketActorQuote(e,sat,al,amount);
  if(!q.ok)return q;
  if(expect!==undefined&&expect!==q.stamp)return {ok:false,code:'stale',why:'Kur veya işlem sırası değişti. Güncel tutarı yeniden onayla',quote:q};
  const balance=e.res[al]??0,next=balance+q.alinan;
  if(!Number.isFinite(balance)||!Number.isFinite(next)||next<=balance)return {ok:false,why:'Hedef kaynak stoku geçersiz'};
  const m=marketInit();
  e.res[sat]-=amount;e.res[al]=next;
  e.marketInstant={period:Math.floor(G.day/30),used:MARKET_INSTANT_VOLUME-q.left+q.volume};
  m.mul[sat]=q.satMul;m.mul[al]=q.alMul;
  m.instantSeq=(m.instantSeq||0)+1;
  return q;
}

/* Aylık: fiyatlar taban değere doğru süzülür + AI işlemleri
   piyasayı hafifçe kıpırdatır (piyasa yalnız oyuncunun değil) */
function marketTick(){
  if (!marketOpen()) return;        // FAZ 78: kapalı borsada fiyat oynamaz
  const m = marketInit();
  for (const r of MARKET_LEGACY_RES){
    m.mul[r] += (1 - m.mul[r]) * MARKET_DRIFT;
    m.mul[r] = clamp(m.mul[r], MARKET_MIN, MARKET_MAX);
  }
  /* Galaktik arz: darlık çeken kaynağın fiyatı yükselir */
  const stok = {ene: 0, min: 0, ala: 0};
  let n = 0;
  for (const e of G.emps){
    if (e.dead || e.wild || e.crisisSide) continue;
    n++;
    for (const r of MARKET_LEGACY_RES) stok[r] += (e.res[r] || 0);
  }
  if (n){
    const ort = (stok.ene + stok.min + stok.ala) / 3 || 1;
    for (const r of MARKET_LEGACY_RES){
      const oran = stok[r] / ort;           // 1 = dengede
      if (oran < .7) m.mul[r] = clamp(m.mul[r] * 1.012, MARKET_MIN, MARKET_MAX);
      else if (oran > 1.4) m.mul[r] = clamp(m.mul[r] * .990, MARKET_MIN, MARKET_MAX);
    }
  }
  /* Eski kayıt ve tetiklenmeyen ekonomi aynı üç tarihsel seriyle devam eder. */
  const next={t:G.memAge||0,ene:m.mul.ene,min:m.mul.min,ala:m.mul.ala};
  for(const r of ['yiy','tuk'])if(Object.hasOwn(m.mul,r)){
    m.mul[r]+= (1-m.mul[r])*MARKET_DRIFT;
    next[r]=m.mul[r];
  }
  m.hist.push(next);
  if (m.hist.length > 40) m.hist.shift();
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 77B — ⚡ TAHT GEMİSİ
   Başkent bir gezegen değil, bir gemidir. Bulunduğu sistemdeki
   kolonilere +%15 üretim saçar. Yok edilirse imparatorluk 12 ay
   felç olur (−%50 üretim).
   ═══════════════════════════════════════════════════════════════════ */
const THRONE_BUFF   = .15;
const THRONE_PENALTY = .50;
const THRONE_MONTHS = 12;

function throneShipOf(e){
  if (!e || !hasCivic(e, 'throneship')) return null;
  for (const f of G.fleets){
    if (f.e !== e.id || !f.ships) continue;
    if (f.ships.some(sh => sh.throne)) return f;
  }
  return null;
}

/* Aylık: taht gemisi yaşıyor mu, felç sayacı işliyor mu? */
function throneTick(){
  for (const e of G.emps){
    if (e.dead || e.wild || e.crisisSide) continue;
    if (!hasCivic(e, 'throneship')) continue;

    const gemi = throneShipOf(e);
    if (gemi){
      e.throneSys = gemi.sys;
      if (e.throneLost){
        delete e.throneLost;
        if (!e.ai) say('👑 Taht Gemisi yeniden inşa edildi — hanedan ayakta', 'win');
      }
      continue;
    }

    /* Gemi yok: felç dönemi */
    if (e.throneLost === undefined){
      e.throneLost = THRONE_MONTHS;
      delete e.throneSys;
      if (!e.ai && typeof UI !== 'undefined')
        UI.eventArt('infaz', 'TAHT GEMİSİ YOK EDİLDİ',
          'Hanedanın yüzen başkenti enkaza döndü. ' + THRONE_MONTHS +
          ' ay boyunca üretimin yarıya iner — imparatorluk felç oldu. ' +
          'Yeni bir taht gemisi inşa edene kadar bu böyle sürecek.',
          'war', 'kritik', e);
      else if (G.p && G.p.contact && G.p.contact[e.id])
        say('👑 ' + e.name + ' taht gemisini kaybetti', 'war');
    } else if (e.throneLost > 0){
      e.throneLost--;
      if (e.throneLost === 0 && !e.ai)
        say('👑 Felç dönemi bitti — ama taht gemin hâlâ yok', 'war');
    }
  }
}

/* Üretim çarpanı: taht gemisi varsa buff, kayıpsa ceza */
function throneMul(e, sysId){
  if (!hasCivic(e, 'throneship')) return 1;
  if (e.throneLost > 0) return 1 - THRONE_PENALTY;
  if (e.throneSys !== undefined && e.throneSys === sysId) return 1 + THRONE_BUFF;
  return 1;
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 77B — ⚡ YILDIZ YİYEN EKONOMİ
   Maden istasyonları %40 verimle çalışır. Karşılığında gezegen
   tüketilebilir: haritadan silinir, devasa kaynak verir.
   Açlık sayacı her yıl artar; beslenmezse üretim ve ateş hızı çöker.
   ═══════════════════════════════════════════════════════════════════ */
const DEVOUR_MINE_EFF = .40;    // maden istasyonu verimi
const HUNGER_PER_YEAR = 8;      // yıllık açlık artışı
const HUNGER_MAX      = 100;

function canDevour(e,sys,pl){
 if(!e||G.emps[e.id]!==e||e.dead||!hasCivic(e,'devourer'))return {ok:false,why:'Yaşayan Yıldız Yiyen devleti gerekli'};
 if(!sys||G.sys[sys.id]!==sys||!pl||!sys.planets.includes(pl))return {ok:false,why:'Geçerli sistem ve gezegen gerekli'};
 if(pl.devoured!==undefined||pl.shattered||pl.t==='enkaz')return {ok:false,why:'Gezegen zaten yok edilmiş'};
 if(pl.col&&pl.owner!==e.id)return {ok:false,why:'Başkasının kolonisi — önce işgal et'};
 if(pl.col&&(sys.id===e.home||e.colonies.filter(c=>G.sys[c.s]?.planets[c.p]?.col&&G.sys[c.s].planets[c.p].owner===e.id).length<=1))return {ok:false,why:'Anavatan veya son koloni tüketilemez'};
 if(sys.owner>=0&&sys.owner!==e.id&&!e.war[sys.owner])return {ok:false,why:'Yabancı toprakta tüketim savaş gerektirir'};
 if(sys.ruin||sys.nest||G.fleets.some(f=>f.sys===sys.id&&!f.mv&&f.e!==e.id&&f.ships.length&&isArmed(f)&&hostile(e.id,f.e)))return {ok:false,why:'Önce sistemdeki askerî tehdidi temizle'};
 if(!G.fleets.some(f=>f.e===e.id&&f.sys===sys.id&&!f.mv&&!f.combat&&!f.retreating&&f.ships.length))return {ok:false,why:'Yörüngede hazır filo gerekli'};
 return {ok:true};
}

function devourPlanet(e, sys, pl){
  const chk = canDevour(e, sys, pl);
  if (!chk.ok) return chk;

  /* Verim: gezegen boyutu ve türü belirler */
  const boy = Math.max(1,Number(pl.sz)||Number(pl.size)||10);
  const kazanc = {
    min: Math.round(boy * 140 + rnd() * 400),
    ala: Math.round(boy * 55  + rnd() * 160),
    ene: Math.round(boy * 90  + rnd() * 260)
  };
  /* Koloniyse nüfus da yutulur — ağır bir suç */
  let pop = 0;
  if (pl.col){
    pop = Math.round(pl.col.pop || 0);
    const sahip = G.emps[pl.owner];
    if (sahip){
      const ix = sahip.colonies.findIndex(c => c.s === sys.id && c.p === pl.i);
      if (ix >= 0) sahip.colonies.splice(ix, 1);
    }
    delete pl.col;
    territoryOwnerSet(pl, -1);
    /* Galaksi bunu unutmaz */
    for (const o of G.emps){
      if (o.dead || o.wild || o.crisisSide || o.id === e.id) continue;
      if (!o.contact[e.id]) continue;
      o.rel[e.id] = clamp((o.rel[e.id] || 0) - 30, -100, 100);
      if (typeof remember === 'function') remember(o, e.id, 'katliam');
    }
    e.threat = (e.threat || 0) + 25;
  }

  for (const r in kazanc) e.res[r] = (e.res[r] || 0) + kazanc[r];
  pl.devoured = true;
  pl.t = 'enkaz';delete pl.dep;delete pl.lux;delete pl.hab;
  e._trAt=-1;e._prof=null;recalcMods(e);
  e.hunger = Math.max(0, (e.hunger || 0) - 30);   // açlık diner

  if (!e.ai && typeof UI !== 'undefined')
    UI.eventArt('catlak', 'GEZEGEN TÜKETİLDİ',
      pl.name + ' artık yok. Kabuğu söküldü, çekirdeği emildi. ' +
      '+' + kazanc.min + ' mineral, +' + kazanc.ala + ' alaşım, +' +
      kazanc.ene + ' enerji' +
      (pop ? '. ' + pop + ' milyar canlı da onunla gitti — galaksi bunu duyacak.' : '.'),
      'war', 'kritik', e);
  return {ok:true, kazanc, pop};
}

/* Aylık: açlık büyür, doyurulmazsa ceza ağırlaşır */
function hungerTick(){
  for (const e of G.emps){
    if (e.dead || e.wild || e.crisisSide) continue;
    if (!hasCivic(e, 'devourer')) continue;
    e.hunger = Math.min(HUNGER_MAX, (e.hunger || 0) + HUNGER_PER_YEAR / 12);
    if (!e.ai){
      if (e.hunger >= 70 && e._hungerWarn !== 'kritik'){
        e._hungerWarn = 'kritik';
        say('🌟 AÇLIK KRİTİK (%' + Math.round(e.hunger) +
            ') — üretimin ve ateş hızın çöküyor. Bir gezegen tüket.', 'war');
      } else if (e.hunger < 40 && e._hungerWarn) delete e._hungerWarn;
    }
  }
}

/* Açlık çarpanı: 0 açlıkta 1.0, tam açlıkta 0.45 */
function hungerMul(e){
  if (!hasCivic(e, 'devourer')) return 1;
  return 1 - ((e.hunger || 0) / HUNGER_MAX) * .55;
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 77C — SITUATIONS (DURUMLAR) MOTORU
   Tek tıkla biten olay değil; aylık işleyen, aşama atlayan,
   iki sayaçla ilerleyen ve kaynak akışını sürekli etkileyen
   uzun soluklu hikâye zincirleri.

   PERFORMANS VE BELLEK:
   · Aynı anda en çok SIT_MAX_ACTIVE (3) durum açık kalabilir.
   · Tick yalnız AKTİF durumlar üzerinde döner — SITUATIONS
     kataloğu taranmaz. Boş listede maliyet sıfır.
   · Tetikleme denemesi ayda bir, %6 şansla ve yalnız oyuncu
     için yapılır (AI'lar durum yaşamaz — 10 devlet × 4 zincir
     yerine 1 devlet × 4 zincir).
   · Biten durumlar diziden SİLİNİR, `done` bayrağıyla arşivde
     birikmez; yalnız G.sitDone içine anahtarı yazılır ki aynı
     zincir tekrar başlamasın. Bu bir dizi değil nesne — O(1).
   · Durum objesi harita nesnelerine REFERANS tutmaz, yalnız
     id saklar (sys id, emp id). Böylece silinen bir sistem
     bellekte asılı kalmaz.
   ═══════════════════════════════════════════════════════════════════ */
const SIT_MAX_ACTIVE = 3;
const SIT_TRY_CHANCE = .06;
const SIT_MIN_YEAR   = 8;      // ilk 8 yıl sakin geçsin

/* Bir seçenek şu an açık mı? Doktrin/fizyoloji kilidi. */
function sitOptionOpen(e, opt){
  if (!opt) return false;
  if (opt.dokt && (e.mizac || e._pers) !== opt.dokt) return false;
  if (opt.fizyo && (e.physio || 'humanoid') !== opt.fizyo) return false;
  if (opt.civic && !hasCivic(e, opt.civic)) return false;
  if (opt.minSay && (opt.minSay.k !== undefined)){
    /* sayaç eşiği: {k:'korku', v:60, yon:'ust'} */
    const s = arguments[2];
    if (s){
      const deger = s.say[opt.minSay.k] || 0;
      if (opt.minSay.yon === 'alt' ? deger > opt.minSay.v : deger < opt.minSay.v)
        return false;
    }
  }
  return true;
}

function sitOptionWhy(e, opt){
  if (opt.dokt) return (PERSONAS[opt.dokt] ? PERSONAS[opt.dokt].n : opt.dokt) +
                       ' doktrini gerekir';
  if (opt.fizyo) return (PHYSIO[opt.fizyo] ? PHYSIO[opt.fizyo].n : opt.fizyo) +
                        ' fizyolojisi gerekir';
  if (opt.civic) return 'Uygun sivil politika gerekir';
  if (opt.minSay) return 'Sayaç eşiği tutmuyor';
  return 'Şu an seçilemez';
}

/* Yeni durum başlat */
function startSituation(e, key){
  const S = SITUATIONS[key];
  if (!S) return null;
  G.sits = G.sits || [];
  G.sitDone = G.sitDone || {};
  if (G.sitDone[key]) return null;
  if (G.sits.some(x => x.key === key)) return null;
  if (G.sits.length >= SIT_MAX_ACTIVE) return null;

  const s = {
    key, emp: e.id, stage: 1, age: 0,
    say: {},                       // sayaçlar
    log: [],                       // oyuncunun verdiği kararlar
    data: {}                       // zincire özel durum (sys id vb.)
  };
  for (const k in S.say) s.say[k] = S.say[k].bas;
  if (S.kur) { try { S.kur(e, s); } catch(err){ console.warn('sit kur:', err); } }
  G.sits.push(s);
  if (e.id === 0 && typeof UI !== 'undefined' && UI.eventArt)
    UI.eventArt(S.art || 'veri', S.n, S.giris, 'sci', 'kritik');
  return s;
}

/* Durumu bitir — dizi temizlenir, anahtar arşive yazılır */
function endSituation(s, sonucMetin, art){
  const S = SITUATIONS[s.key];
  G.sitDone = G.sitDone || {};
  G.sitDone[s.key] = {t: G.memAge || 0, son: s.stage};
  const e = G.emps[s.emp];
  if (e && e.id === 0 && typeof UI !== 'undefined' && UI.eventArt)
    UI.eventArt(art || 'veri', S.n + ' — SON', sonucMetin, 'win', 'kritik');
  else if (typeof say === 'function') say('📜 ' + S.n + ' sona erdi', 'sci');
  G.sits = (G.sits || []).filter(x => x !== s);
}

/* ═══ ANA DÖNGÜ — monthTick çağırır ═══ */
function situationsTick(){
  G.sits = G.sits || [];
  G.sitDone = G.sitDone || {};

  /* 1) Aktif durumları işle */
  for (let i = G.sits.length - 1; i >= 0; i--){
    const s = G.sits[i];
    const S = SITUATIONS[s.key];
    const e = G.emps[s.emp];
    if (!S || !e || e.dead){ G.sits.splice(i, 1); continue; }
    s.age++;

    /* Sayaçlar ilerler */
    for (const k in S.say){
      const C = S.say[k];
      let d = (typeof C.ay === 'function') ? C.ay(e, s) : (C.ay || 0);
      s.say[k] = clamp((s.say[k] || 0) + d, 0, C.max || 100);
    }

    /* Aylık bedel — kaynak akışını sürekli etkiler */
    if (S.bedel){
      const b = S.bedel(e, s);
      if (b) for (const r in b) e.res[r] = Math.max(0, (e.res[r] || 0) + b[r]);
    }

    /* Zincire özel aylık iş (harita nesnesi hareketi vb.) */
    if (S.tick) { try { S.tick(e, s); } catch(err){ console.warn('sit tick:', err); } }

    /* Aşama ilerlemesi */
    const asama = S.asama[s.stage - 1];
    if (asama && asama.gec && asama.gec(e, s) && s.stage < S.asama.length){
      s.stage++;
      s.age = 0;
      if (e.id === 0 && typeof UI !== 'undefined' && UI.eventArt){
        const yeni = S.asama[s.stage - 1];
        UI.eventArt(S.art || 'veri', S.n + ' · Aşama ' + s.stage,
          yeni.t, 'sci', 'kritik');
      }
    }
    /* Zaman aşımı finali */
    if (S.zamanAsimi && s.age > S.zamanAsimi.ay){
      S.zamanAsimi.f(e, s);
      continue;
    }
  }

  /* 2) Yeni durum tetikleme — yalnız oyuncu, seyrek */
  const p = G.p;
  if (!p || p.dead) return;
  if (G.year < (G.startYear || 2200) + SIT_MIN_YEAR) return;
  if (G.sits.length >= SIT_MAX_ACTIVE) return;
  if (rnd() > SIT_TRY_CHANCE) return;

  const adaylar = [];
  for (const k in SITUATIONS){
    if (G.sitDone[k]) continue;
    if (G.sits.some(x => x.key === k)) continue;
    const S = SITUATIONS[k];
    if (S.sart && !S.sart(p)) continue;
    adaylar.push(k);
  }
  if (!adaylar.length) return;
  startSituation(p, adaylar[Math.floor(rnd() * adaylar.length)]);
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 77D — DİNAMİK BEDEL
   Sabit sayılar oyunun her evresinde aynı acıyı vermiyordu:
   erken oyunda 600 alaşım yıkıcı, geç oyunda bahşiş.
   Artık bedel AYLIK GELİRE oranlanabiliyor: {ay:{ala:10}} =
   10 aylık alaşım geliri.

   NEGATİF GELİR TUZAĞI: gelir eksiyse çarpım da eksi çıkar ve
   oyuncuya KAYNAK VERİRDİ — bu bir istismardı. İki katmanlı
   koruma var: gelir Math.max(0, ...) ile taban alınıyor ve
   sonuç asla `taban` değerinin altına inemiyor. Yani ekonomisi
   çökmüş oyuncu da en az taban kadar öder.
   ═══════════════════════════════════════════════════════════════════ */
function sitCost(e, opt){
  if (!opt) return null;
  if (opt.c && !opt.ay) return opt.c;              // düz sabit
  if (!opt.ay) return null;
  const out = {};
  for (const r in opt.ay){
    const gelir = Math.max(0, (e.inc && e.inc[r]) || 0);   // negatif gelir 0 sayılır
    const taban = (opt.c && opt.c[r]) || 0;                // asgari bedel
    out[r] = Math.max(taban, Math.round(gelir * opt.ay[r]));
    if (out[r] <= 0) out[r] = taban || 1;                  // sıfır bedel olmasın
  }
  return out;
}

/* Arayüzde gösterilecek bedel metni */
function sitCostText(e, opt){
  const b = sitCost(e, opt);
  if (!b) return '';
  return Object.keys(b).map(r =>
    Math.round(b[r]) + ' ' + (RES[r] ? RES[r].n : r)).join(' · ');
}

/* Oyuncunun bir seçeneği seçmesi */
function pickSituation(s, ix){
  const S = SITUATIONS[s.key];
  const e = G.emps[s.emp];
  if (!S || !e) return {ok:false, why:'Durum yok'};
  const asama = S.asama[s.stage - 1];
  if (!asama || !asama.ops || !asama.ops[ix]) return {ok:false, why:'Seçenek yok'};
  const opt = asama.ops[ix];
  if (!sitOptionOpen(e, opt, s)) return {ok:false, why:sitOptionWhy(e, opt)};
  const bedel = sitCost(e, opt);
  if (bedel){
    for (const r in bedel)
      if ((e.res[r] || 0) < bedel[r])
        return {ok:false, why:'Yetersiz ' + (RES[r] ? RES[r].n : r) +
                ' (' + Math.round(bedel[r]) + ' gerekir)'};
    for (const r in bedel) e.res[r] -= bedel[r];
  }
  s.log.push({stage: s.stage, ix, t: G.memAge || 0});
  const sonuc = opt.f ? opt.f(e, s) : '';
  if (sonuc && e.id === 0) say('📜 ' + sonuc, 'sci');
  return {ok:true, msg: sonuc};
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 77C — HİKÂYE ZİNCİRLERİ
   Her zincir: 2 sayaç · 5 aşama · doktrin/fizyoloji kilitli
   seçenekler · aylık bedel · kalıcı sonuçlu finaller.
   ═══════════════════════════════════════════════════════════════════ */
const SITUATIONS = {

/* ───────────────────── 1. KARANLIK ORMAN ───────────────────── */
karanlik_orman:{
  n:'Karanlık Orman Paranoyası', ico:'🌑', art:'veri',
  giris:'Keşif filomuz camlaşmış bir gezegen buldu. Bir zamanlar orada ' +
        'milyarlar yaşıyordu; hiçbiri savaşarak ölmemiş. Yörüngede tek bir ' +
        'enkaz yok — sadece bir kere ateş edilmiş ve her şey bitmiş. ' +
        'Haber sızdı. Halk geceleri gökyüzüne bakmıyor artık.',
  say:{
    korku       :{n:'Korku', ico:'😰', bas:20, max:100,
                  ay:(e,s)=> 1.4 + s.stage * .5},
    radikallesme:{n:'Radikalleşme', ico:'🔥', bas:5, max:100,
                  ay:(e,s)=> (s.say.korku > 55 ? 1.8 : .4)}
  },
  sart:(e)=> G.sys.length > 10,
  kur:(e,s)=>{
    const aday = G.sys.filter(sy => sy.owner < 0 && !sy.ruin);
    if (aday.length) s.data.sys = aday[Math.floor(rnd()*aday.length)].id;
  },
  bedel:(e,s)=>{
    /* Korku istikrarı ve etkiyi yer */
    const k = s.say.korku;
    return {etk: -(k * .04)};
  },
  tick:(e,s)=>{
    for (const c of (e.colonies || [])){
      const sy = G.sys[c.s], pl = sy && sy.planets[c.p];
      if (pl && pl.col) pl.col.stab = clamp(pl.col.stab - s.say.korku * .012, 0, 100);
    }
  },
  asama:[
    {t:'SESSİZ ÇIĞLIK — Kalıntılarda tek bir kurşun deliği yok. ' +
        'Ne siper kazılmış ne sığınak açılmış. Milyarlarca kişi ' +
        'öleceğini öğrenecek kadar bile yaşamamış. Halkımız bunu ' +
        'öğrendi ve geceleri artık perdeler kapalı.',
     gec:(e,s)=> s.say.korku >= 35,
     ops:[
       {t:'Bulguları mühürle', d:'Arşiv kapatılır, korku yavaşlar — ' +
          'ama sızarsa güven biter',
        ay:{etk:6}, c:{etk:40},
        f:(e,s)=>{ s.say.korku -= 18;
          return 'Kayıtlar mühürlendi. Bilenler sayıldı, listeye yazıldı.'; }},
       {t:'Halka açıkla', d:'Şeffaflık bilim getirir, korkuyu da',
        f:(e,s)=>{ e.res.ara += 60; s.say.korku += 12;
          return 'Yayın bitince sokaklar sessizdi. Bir çocuk sordu: ' +
                 '"Bize de mi yapacaklar?"'; }},
       {t:'Nedensellik Testi', d:'⚙ Teknokrasi — camlaşmanın imzasını çöz',
        dokt:'teknokrasi',
        f:(e,s)=>{ e.res.ara += 240; s.say.korku -= 14; s.say.radikallesme += 6;
          return 'Isı imzası tek bir noktadan geliyor. Bu bir kaza değildi; ' +
                 'bir tetikti. Korkuyu bilgi bastırdı — şimdilik.'; }},
       {t:'Panik Satışı', d:'🎭 Kriminal Sendika — korkudan servet',
        dokt:'kriminal',
        f:(e,s)=>{
          const kar = Math.max(600, Math.round(Math.max(0, (e.inc.ene||0)) * 14));
          e.res.ene += kar; s.say.korku += 10;
          for (const c of (e.colonies || [])){
            const sy = G.sys[c.s], pl = sy && sy.planets[c.p];
            if (pl && pl.col) pl.col.stab = clamp(pl.col.stab - 6, 0, 100);
          }
          return 'Sığınak hisseleri tavan yaptı: +' + kar + ' enerji. ' +
                 'İstikrar düştü ama kasa doldu. Korku iyi iş.'; }}
     ]},
    {t:'Sığınak tarikatları kuruldu. Gökyüzüne bakmak yasak sayılıyor.',
     gec:(e,s)=> s.say.korku >= 60 || s.say.radikallesme >= 30,
     ops:[
       {t:'Tarikatları dağıt', d:'−60 etki · radikalleşme düşer',
        c:{etk:60}, f:(e,s)=>{ s.say.radikallesme -= 20; return 'Meydanlar boşaltıldı.'; }},
       {t:'Sessizlik protokolü', d:'Yayınları kes · korku −25',
        f:(e,s)=>{ s.say.korku -= 25; e.res.ara -= 60;
          return 'Galaksiye yaydığımız her sinyali kestik.'; }},
       {t:'Kutsal savaş çağrısı', d:'Kutsal Meclis · radikalleşme +30',
        dokt:'teokrasi',
        f:(e,s)=>{ s.say.radikallesme += 30; e.res.etk += 120;
          return 'Karanlık bir sınavdır. Halk arkanda toplandı.'; }}
     ]},
    {t:'Filolar gökyüzünü tarıyor. Her sessiz sistem bir tehdit sayılıyor.',
     gec:(e,s)=> s.say.radikallesme >= 55,
     ops:[
       {t:'Savunma hattı kur', d:'−600 alaşım · korku −30',
        c:{ala:600}, f:(e,s)=>{ s.say.korku -= 30;
          for (const sy of G.sys) if (sy.owner === e.id) sy.def = sysDefense(sy);
          return 'Sınırlar dikenli tellerle örüldü.'; }},
       {t:'İlk temas protokolü', d:'Radikalleşme −25 · diplomasi',
        f:(e,s)=>{ s.say.radikallesme -= 25; e.res.etk += 60;
          return 'Belki de konuşmayı denemeliyiz.'; }}
     ]},
    {t:'Karar vakti. Halk bir cevap istiyor — ve iki cevap var.',
     gec:(e,s)=> s.say.radikallesme >= 80 || s.say.korku >= 90,
     ops:[
       {t:'AVCI OL', d:'⚡ "Onlar bizi yok etmeden biz herkesi yok edeceğiz." ' +
          'Doktrin zorla Fanatik Arındırıcılar olur — diplomasi kapanır.',
        f:(e,s)=>{
          e.mizac = 'izolasyonist'; e._pers = 'izolasyonist';
          recalcMods(e);
          for (const o of G.emps){
            if (o.dead || o.wild || o.id === e.id) continue;
            o.rel[e.id] = clamp((o.rel[e.id] || 0) - 60, -100, 100);
          }
          endSituation(s, 'Karanlıkta avcı olmayan av olur. Diplomasi ' +
            'kapandı, gemi hasarımız +%40. Artık biz sessizliğiz.', 'infaz');
          return 'AVCI OLDUK.';
        }},
       {t:'SESSİZ KARANLIK', d:'⚡ "Karanlıkta saklanmalıyız." Doktrin ' +
          'zorla Pasifist olur — savaş açamayız ama gezegenler kaleye döner.',
        f:(e,s)=>{
          e.mizac = 'pasifist'; e._pers = 'pasifist';
          recalcMods(e);
          for (const c of (e.colonies || [])){
            const sy = G.sys[c.s], pl = sy && sy.planets[c.p];
            if (pl && pl.col){
              /* FAZ 77D: %50 savunma kalkanı — mevcut değerin üstüne */
              pl.col.garrison = Math.round((pl.col.garrison || 0) * 1.5 + 60);
              pl.shield = Math.max(pl.shield || 0, 55);
            }
          }
          endSituation(s, 'Sesimizi kestik ve kabuğumuza çekildik. Savaş ' +
            'açamayız — ama gezegenlerimiz artık birer kale.', 'veri');
          return 'SESSİZLİĞİ SEÇTİK.';
        }}
     ]},
    {t:'—'}
  ]
},

/* ───────────────────── 2. GÖÇEN GÜNEŞ ───────────────────── */
gocen_gunes:{
  n:'Göçen Güneşin Ağıdı', ico:'☄', art:'catlak',
  giris:'Bir yıldız hareket ediyor. Yörüngesinden kopmuş değil — ' +
        'yönlendiriliyor. Arkasında hiper yolları bir halı gibi ' +
        'sürüklüyor; geçtiği yerde galaksinin haritası değişiyor.',
  say:{
    rezonans:{n:'Rezonans', ico:'〰', bas:10, max:100,
              ay:(e,s)=> 1.2 + (s.data.yakin ? 2.5 : 0)},
    sapma   :{n:'Yörünge Sapması', ico:'🌀', bas:0, max:100,
              ay:(e,s)=> .9 + s.stage * .4}
  },
  sart:(e)=> G.sys.length > 14,
  kur:(e,s)=>{
    const aday = G.sys.filter(sy => sy.owner < 0);
    if (aday.length){
      const sec = aday[Math.floor(rnd()*aday.length)];
      s.data.sys = sec.id;
      sec.wander = true;              // FAZ 77D: haritada görünsün
    }
    s.data.hedef = -1;
  },
  bedel:(e,s)=> ({ene: -(s.say.rezonans * .35)}),
  tick:(e,s)=>{
    /* Yıldız komşu sisteme "göç eder": hiper yol bağlantısı taşınır */
    if (s.age % 18 !== 0) return;
    const sy = G.sys[s.data.sys];
    if (!sy || !sy.lanes || !sy.lanes.length) return;
    const yeni = sy.lanes[Math.floor(rnd() * sy.lanes.length)];
    const hedefSys = G.sys[yeni];
    if (!hedefSys) return;
    s.data.sys = yeni;
    s.data.yakin = (hedefSys.owner === e.id);
    hedefSys.wander = true;
    hedefSys.wanderFrom = sy.id;      // FAZ 77D: kuyruk çizimi için
    delete sy.wander;
    delete sy.wanderFrom;
    if (e.id === 0)
      say('☄ Göçen Güneş ' + hedefSys.name + ' sistemine kaydı', 'war');
  },
  asama:[
    {t:'Yıldız yaklaşıyor. Rezonans gemi reaktörlerini zorluyor.',
     gec:(e,s)=> s.say.rezonans >= 30,
     ops:[
       {t:'Rezonansı ölç', d:'+150 araştırma',
        f:(e,s)=>{ e.res.ara += 150; return 'Titreşim bir dil gibi düzenli.'; }},
       {t:'Tanrı ilan et', d:'Kutsal Meclis · +200 etki',
        dokt:'teokrasi',
        f:(e,s)=>{ e.res.etk += 200; s.say.rezonans += 15;
          return 'Göklerde yürüyen ateş kutsandı.'; }},
       {t:'Maden üssü kur', d:'Yayılmacı · −400 mineral, +alaşım akışı',
        dokt:'yayilmaci', c:{min:400},
        f:(e,s)=>{ s.data.maden = true;
          return 'Hareketli bir yıldıza kazma vurduk. Kimse bunu yapmamıştı.'; }}
     ]},
    {t:'YOLUNDAKİ KOLONİLER — Yıldız artık bir merak değil, bir takvim. ' +
        'Yörüngesindeki her dünya kaç ay kaldığını biliyor. Tahliye ' +
        'gemileri limanlarda bekliyor; kimse ilk binmek istemiyor, ' +
        'çünkü ilk binen kaçtığını kabul etmiş olur.',
     gec:(e,s)=> s.say.sapma >= 35,
     ops:[
       {t:'Rotaları yeniden çiz', d:'Kaptanlara yeni haritalar — sapma azalır',
        ay:{ene:8}, c:{ene:300},
        f:(e,s)=>{ s.say.sapma -= 22;
          return 'Her kaptan yeni yıldız haritasını ezberledi. Eskisini yaktık.'; }},
       {t:'Ortak Gözlem Konseyi', d:'🕊 Pasifist — riski galaksiyle paylaş',
        dokt:'pasifist',
        f:(e,s)=>{
          s.say.sapma -= 30; e.res.etk += 150;
          for (const o of G.emps){
            if (o.dead || o.wild || o.crisisSide || o.id === e.id) continue;
            if (!e.contact[o.id]) continue;
            o.rel[e.id] = clamp((o.rel[e.id] || 0) + 12, -100, 100);
          }
          return 'Yedi devletin gözlemcisi aynı masaya oturdu. Yıldız hepimizin ' +
                 'sorunu oldu — ve bu, yükü hafifletti.'; }},
       {t:'Kalıcı Çekim Halkası', d:'💰 Tüccar — devasa alaşım, kalıcı enerji',
        dokt:'tuccar', ay:{ala:20}, c:{ala:800},
        f:(e,s)=>{ s.say.rezonans += 20; s.data.kontrol = true;
          e.extra = e.extra || {}; e.extra.eneMul = (e.extra.eneMul||0) + .12;
          recalcMods(e);
          return 'Yıldızın belini çelik bir kuşak sardı. Enerji +%12 kalıcı. ' +
                 'Yıldız artık bizi dinliyor... sanırım.'; }},
       {t:'Yönlendirmeyi dene', d:'Ağır alaşım bedeli · kontrol kazanılır',
        ay:{ala:24}, c:{ala:900},
        f:(e,s)=>{ s.say.rezonans += 20; s.data.kontrol = true;
          return 'Çekim halkaları kuruldu. İlk itki verildi ve yıldız — ' +
                 'bir an için — duraksadı.'; }}
     ]},
    {t:'Yıldız kontrol edilebilir hale geliyor. Ne yapacağız?',
     gec:(e,s)=> s.say.rezonans >= 65,
     ops:[
       {t:'SIĞINAK GÜNEŞ', d:'Haritanın kenarında dost bir ışık uygarlığı ' +
          'doğar · kalıcı enerji +%45',
        f:(e,s)=>{
          e.extra = e.extra || {}; e.extra.eneMul = (e.extra.eneMul || 0) + .45;
          recalcMods(e);
          /* Kenarda dost bir ışık uygarlığı */
          try {
            const dost = makeEmpire(G.emps.length, e.race, 'Işık Sürgünleri',
                                    true, rnd, []);
            dost.wild = true; dost.lightfolk = true; dost.col = '#ffd98a';
            G.emps.push(dost);
            const sy2 = G.sys[s.data.sys];
            if (sy2) newFleet(dost, sy2.id, [{c:'kru'}], 'Işık Kervanı');
          } catch(err){ console.warn('lightfolk:', err); }
          endSituation(s, 'Yıldızı bir jeneratöre çevirdik ve etrafında ' +
            'yaşamaya başlayanlar oldu — ısıyla beslenen, konuşmayan, ' +
            'zarar vermeyen bir halk. Enerjimiz kalıcı +%45. ' +
            'Ağıt bir ilahiye dönüştü.', 'veri');
          return 'SIĞINAK GÜNEŞ KURULDU.';
        }},
       {t:'TAÇLANMIŞ GEZGİN', d:'⚔ Yıldızı zincirle ve düşmanın üstüne sür ' +
          '— mobil bir kale, yürüyen bir infaz',
        f:(e,s)=>{
          if (!s.data.kontrol) return 'Yıldız üzerinde kontrolümüz yok — önce çekim halkaları gerek.';
          let kurban = null;
          for (const o of G.emps){
            if (o.dead || o.wild || o.crisisSide || o.id === e.id) continue;
            if (e.war[o.id]){ kurban = o; break; }
          }
          if (!kurban) return 'Savaştığın kimse yok — silah boşa yanar.';
          let yutulan = 0;
          for (const sy of G.sys){
            if (sy.owner !== kurban.id) continue;
            if (yutulan >= 2) break;
            for (const pl of sy.planets) if (pl.col){ pl.col = null; territoryOwnerSet(pl, -1); yutulan++; }
            territoryOwnerSet(sy, -1);
          }
          kurban.rel[e.id] = -100;
          endSituation(s, kurban.name + ' devletinin ' + yutulan +
            ' dünyası yıldızın yolunda buharlaştı. Galaksi bunu unutmayacak.', 'catlak');
          return 'YILDIZ ATEŞLENDİ.';
        }}
     ]},
    {t:'Sapma kritik. Yıldız kontrolden çıkmak üzere.', gec:()=>false, ops:[
       {t:'Bırak gitsin', d:'Durum sona erer',
        f:(e,s)=>{ endSituation(s, 'Yıldız galaksinin karanlığına doğru ' +
          'süzüldü. Arkasında değişmiş bir harita bıraktı.', 'veri');
          return 'Onu serbest bıraktık.'; }}
     ]},
    {t:'—'}
  ],
  zamanAsimi:{ay:240, f:(e,s)=> endSituation(s,
    'Göçen Güneş menzilimizden çıktı. Bir daha görülmedi.', 'veri')}
},

/* ───────────────────── 3. YARINKİ TAHTIN ELÇİLERİ ───────────────────── */
yarinki_taht:{
  n:'Yarınki Tahtın Elçileri', ico:'⏳', art:'veri',
  giris:'Sınırda bir filo belirdi. Gemilerinde bizim armamız var — ama ' +
        'üç yüz yıl sonrasının tasarımıyla. Komutanları kendini bizim ' +
        'soyumuzdan ilan ediyor ve tahtı istiyor. Kayıtlarımızda böyle ' +
        'bir isim yok. Henüz.',
  say:{
    paradoks:{n:'Paradoks', ico:'⧗', bas:15, max:100,
              ay:(e,s)=> 1.1 + s.stage * .6},
    sadakat :{n:'Sadakat', ico:'⚑', bas:70, max:100,
              ay:(e,s)=> -(s.say.paradoks * .035)}
  },
  sart:(e)=> (e.colonies || []).length >= 3,
  kur:(e,s)=>{ s.data.tur = 0; },
  bedel:(e,s)=> ({etk: -(s.say.paradoks * .05)}),
  tick:(e,s)=>{
    if (s.say.sadakat < 30){
      for (const c of (e.colonies || [])){
        const sy = G.sys[c.s], pl = sy && sy.planets[c.p];
        if (pl && pl.col) pl.col.stab = clamp(pl.col.stab - .35, 0, 100);
      }
    }
  },
  asama:[
    {t:'Elçiler görüşme istiyor. Halkın yarısı onlara inanıyor.',
     gec:(e,s)=> s.age > 8 || s.say.paradoks >= 35,
     ops:[
       {t:'Kabul et, dinle', d:'+200 araştırma · paradoks +12',
        f:(e,s)=>{ e.res.ara += 200; s.say.paradoks += 12;
          return 'Anlattıkları hem tanıdık hem imkânsız.'; }},
       {t:'Filoya saldır', d:'Militarist · sadakat +20, paradoks +25',
        dokt:'militarist',
        f:(e,s)=>{ s.say.sadakat += 20; s.say.paradoks += 25;
          return 'Taht istemeye gelen, tahtın gücünü görür.'; }},
       {t:'Sahte peygamber ilan et', d:'Kutsal Meclis · sadakat +30',
        dokt:'teokrasi',
        f:(e,s)=>{ s.say.sadakat += 30; s.say.paradoks += 8;
          return 'Kürsüden okundu: gelecek Tanrı’nın tekelindedir.'; }}
     ]},
    {t:'HAFIZA YAĞMURU — Elçilerin anıları sisteme sızıyor. İnsanlar ' +
        'yaşamadıkları savaşları hatırlamaya başladı: bir kuşatma, ' +
        'bir ihanet, tahtta oturan tanımadıkları bir yüz. Arşivciler ' +
        'henüz yazılmamış belgeleri dosyalıyor.',
     gec:(e,s)=> s.say.paradoks >= 55,
     ops:[
       {t:'Anıları arşivle', d:'Yaşanmamış tarihi kayda geçir',
        f:(e,s)=>{ e.res.ara += 800; s.say.paradoks += 25;
          return 'Anlamadığımız şeyleri kopyaladık. Bir arşivci kendi ' +
                 'ölüm tarihini okuyunca istifa etti.'; }},
       {t:'Reddet ve mühürle', d:'Paradoks düşer, sadakat toparlanır',
        f:(e,s)=>{ s.say.paradoks -= 30; s.say.sadakat += 15;
          return 'Gelecek, geleceğe kalsın. Kapılar kapatıldı.'; }},
       {t:'Gelecek Zihnini Ağa Bağla', d:'⚙ Makine Ağı — geçici devasa ' +
          'bilim, paradoks fırlar',
        fizyo:'machine',
        f:(e,s)=>{ e.res.ara += 1600; s.say.paradoks += 35;
          e.extra = e.extra || {}; e.extra.araMul = (e.extra.araMul||0) + .18;
          recalcMods(e);
          return 'Üç yüz yıllık hafızayı ağa yükledik. Araştırma +%18. ' +
                 'Bazı düğümler kendi kapatılma emrini gördü ve donakaldı.'; }},
       {t:'Tanıkları Ortadan Kaldır', d:'⚔ Militarist — acımasızca sustur',
        dokt:'militarist',
        f:(e,s)=>{ s.say.paradoks -= 40; s.say.sadakat += 25;
          for (const c of (e.colonies || [])){
            const sy = G.sys[c.s], pl = sy && sy.planets[c.p];
            if (pl && pl.col) pl.col.stab = clamp(pl.col.stab - 10, 0, 100);
          }
          return 'Hatırlayanlar sustu. Paradoks çözüldü, vicdan değil.'; }}
     ]},
    {t:'Zaman çizgisi geriliyor. Bir karar verilmezse kırılacak.',
     gec:(e,s)=> s.say.paradoks >= 80 || s.say.sadakat <= 20,
     ops:[
       {t:'İKİZ HANEDANLAR', d:'⚡ Kopyanla masaya otur — müttefik bir ' +
          'kardeş devlet doğar',
        f:(e,s)=>{
          let ikiz = null;
          try {
            ikiz = makeEmpire(G.emps.length, e.race, 'İkiz ' + e.name, true, rnd, []);
            ikiz.col = (typeof shiftColor === 'function') ? shiftColor(e.col) : e.col;
            ikiz.techs = Object.assign({}, e.techs);
            ikiz.mizac = e.mizac; ikiz._pers = e._pers;
            ikiz.look = e.look; ikiz.sigil = e.sigil;
            ikiz.twinOf = e.id;
            G.emps.push(ikiz);
            recalcMods(ikiz);
            const bos = G.sys.find(sy => sy.owner < 0 && sy.planets.some(p2 => !p2.col));
            if (bos){
              territoryOwnerSet(bos, ikiz.id); ikiz.home = bos.id;
              const pl = bos.planets.find(p2 => !p2.col);
              if (pl && typeof doColonize === 'function') doColonize(ikiz, bos, pl);
              newFleet(ikiz, bos.id, [{c:'zir'},{c:'zir'}], null);
            }
            e.contact[ikiz.id] = true; ikiz.contact[e.id] = true;
            ikiz.rel[e.id] = 85; e.rel[ikiz.id] = 85;
            e.ally = e.ally || {}; ikiz.ally = ikiz.ally || {};
            e.ally[ikiz.id] = true; ikiz.ally[e.id] = true;
          } catch(err){ console.warn('ikiz:', err); }
          endSituation(s, (ikiz ? ikiz.name : 'İkiz hanedan') + ' tahtı ' +
            'paylaşmayı kabul etti. İki hanedan, tek soy — ve bir ittifak. ' +
            'Aynadaki yüz artık arkanı kolluyor.', 'veri');
          return 'İKİZ HANEDANLAR KURULDU.';
        }},
       {t:'ENTEGRE ET', d:'Teknolojileri devral, elçiler tarihe karışır',
        f:(e,s)=>{
          const kilitsiz = Object.keys(TECHS).filter(t => !e.techs[t]&&researchAccess(e,t).ok);
          let n = 0;
          for (const t of kilitsiz){ if (n >= 4) break; grantResearchTech(e,t,'event'); n++; }
          recalcMods(e);
          endSituation(s, 'Elçiler tahtın gölgesinde eridi; bilgileri kaldı. ' +
            n + ' teknoloji anında açıldı. Gelecek artık bizim.', 'veri');
          return 'ENTEGRE EDİLDİ.';
        }},
       {t:'KIRIK ZAMAN', d:'⚡ Kopyan haritada DÜŞMAN bir devlet olarak ' +
          'doğar ve tahtı silahla ister',
        f:(e,s)=>{
          let ikiz = null;
          try {
            ikiz = makeEmpire(G.emps.length, e.race, 'İkinci ' + e.name, true, rnd, []);
            ikiz.col = shiftColor ? shiftColor(e.col) : e.col;
            ikiz.techs = Object.assign({}, e.techs);
            ikiz.mizac = e.mizac; ikiz._pers = e._pers;
            ikiz.look = e.look; ikiz.sigil = e.sigil;
            ikiz.twinOf = e.id;
            G.emps.push(ikiz);
            recalcMods(ikiz);
            /* Sınırda bir sisteme yerleştir */
            const bos = G.sys.find(sy => sy.owner < 0 && sy.planets.some(p2 => !p2.col));
            if (bos){
              territoryOwnerSet(bos, ikiz.id);
              ikiz.home = bos.id;
              const pl = bos.planets.find(p2 => !p2.col);
              if (pl && typeof doColonize === 'function') doColonize(ikiz, bos, pl);
              newFleet(ikiz, bos.id, [{c:'zir'},{c:'zir'},{c:'kru'}], null);
            }
            e.contact[ikiz.id] = true; ikiz.contact[e.id] = true;
            /* KIRIK ZAMAN: kopya düşman doğar ve savaş açar */
            ikiz.rel[e.id] = -100; e.rel[ikiz.id] = -100;
            ikiz.war[e.id] = true; e.war[ikiz.id] = true;
            ikiz.warSince = {}; ikiz.warSince[e.id] = G.day;
            ikiz.warCause = {}; ikiz.warCause[e.id] = 'Taht İddiası';
            warStartNotice(ikiz,e,{kind:'event'});
            recalcMods(e);
          } catch(err){ console.warn('ikiz:', err); }
          endSituation(s, 'Zaman çizgisi çatladı. ' +
            (ikiz ? ikiz.name : 'İkiz hanedan') + ' galakside kendi tahtını ' +
            'kurdu ve bize savaş ilan etti — bizim teknolojimiz, bizim ' +
            'yüzümüz, bizim armamız. Aynada kendine ateş etmek gibi bir şey ' +
            'bu; kim kazanırsa kaybeden yine biziz.', 'catlak');
          return 'ÇİZGİ KIRILDI — SAVAŞ BAŞLADI.';
        }}
     ]},
    {t:'—'}, {t:'—'}
  ],
  zamanAsimi:{ay:180, f:(e,s)=> endSituation(s,
    'Elçiler geldiği gibi sessizce çekildi. Kayıtlar mühürlendi.', 'veri')}
},

/* ───────────────────── 4. CAM BAHÇELER ───────────────────── */
cam_bahce:{
  n:'Cam Bahçelerin Uyanışı', ico:'💠', art:'veri',
  giris:'Çorak bir dünyada kristal tohumlar çatladı. Ölü kaya, saat ' +
        'içinde damarlanan saydam bir ormana dönüştü. Yapı organik ' +
        'değil ama büyüyor; mineral değil ama katı. Ve bize doğru ' +
        'yayılıyor.',
  say:{
    yayilim:{n:'Yayılım', ico:'🌿', bas:12, max:100,
             ay:(e,s)=> 1.5 + s.stage * .55},
    uyum   :{n:'Uyum', ico:'🔗', bas:8, max:100,
             ay:(e,s)=> (s.data.dost ? 2.2 : .3)}
  },
  sart:(e)=> G.sys.length > 12,
  kur:(e,s)=>{
    const aday = G.sys.filter(sy => sy.planets.some(p2 => !p2.col));
    if (aday.length){
      const sy = aday[Math.floor(rnd()*aday.length)];
      s.data.sys = sy.id;
      const pl = sy.planets.find(p2 => !p2.col);
      s.data.p = pl ? pl.i : 0;
    }
  },
  bedel:(e,s)=> ({min: -(s.say.yayilim * .30)}),
  asama:[
    {t:'Kristal orman büyüyor. Yakındaki madenlerimiz tıkanıyor.',
     gec:(e,s)=> s.say.yayilim >= 35,
     ops:[
       {t:'Numune al', d:'+200 araştırma',
        f:(e,s)=>{ e.res.ara += 200; return 'Kristaller ışığı hafızaya çeviriyor.'; }},
       {t:'Yakarak temizle', d:'−500 enerji · yayılım −30',
        c:{ene:500}, f:(e,s)=>{ s.say.yayilim -= 30; s.say.uyum -= 15;
          return 'Ateş işe yaradı. Ama bahçe çığlık attı — hepimiz duyduk.'; }},
       {t:'Sanal veri bahçesi', d:'Makine Ağı · uyum +35',
        fizyo:'machine',
        f:(e,s)=>{ s.data.dost = true; s.say.uyum += 35; e.res.ara += 400;
          return 'Kristal kafesi bir veri merkezine çevirdik. Düşünüyor.'; }},
       {t:'Kristalleri bedene aşıla', d:'Kayaç · kalıcı gövde bonusu',
        fizyo:'lithoid',
        f:(e,s)=>{ s.data.dost = true; s.say.uyum += 25;
          e.extra = e.extra || {}; e.extra.hullMul = (e.extra.hullMul||0) + .12;
          recalcMods(e);
          return 'Halkımızın derisi artık ışığı kırıyor. Gövde +%12.'; }},
       {t:'Ağı zihne bağla', d:'Kovan Zihni · uyum +45',
        fizyo:'hive',
        f:(e,s)=>{ s.data.dost = true; s.say.uyum += 45;
          return 'Bahçe kovanın bir uzvu oldu. Tek irade büyüdü.'; }}
     ]},
    {t:'İLK ÇİÇEKLENEN DÜNYA — Gezegen uyandı. Kristal damarlar ' +
        'yüzeyin altında nabız gibi atıyor ve her atışta gezegenin ' +
        'kabuğu biraz daha inceliyor. Sondaj ekibimiz aşağıdan bir ' +
        'ses kaydetti: bizim dilimizde, ama kimse konuşmamıştı.',
     gec:(e,s)=> s.say.yayilim >= 60 || s.say.uyum >= 55,
     ops:[
       {t:'Hasat et', d:'Kristal ormanı biç — büyük mineral, uyum çöker',
        f:(e,s)=>{
          const kar = Math.max(1500, Math.round(Math.max(0,(e.inc.min||0)) * 30));
          e.res.min += kar; s.say.uyum -= 40;
          return 'Kristal ormanı biçtik: +' + kar + ' mineral. Kesilen her ' +
                 'damar bir nota çıkardı. Kâr yüksek, vicdan ağır.'; }},
       {t:'Yükselişine yardım et', d:'İskeleyi biz kuralım — uyum yükselir',
        ay:{ala:16}, c:{ala:600},
        f:(e,s)=>{ s.say.uyum += 30; s.data.dost = true;
          return 'İskeleyi biz kurduk. Bahçe kalkacak — ve bunu unutmayacak.'; }},
       {t:'Cam Kökleri Aşıla', d:'💎 Kayaç — gemi zırhı artar, büyüme düşer',
        fizyo:'lithoid',
        f:(e,s)=>{ s.data.dost = true; s.say.uyum += 20;
          e.extra = e.extra || {};
          e.extra.hullMul = (e.extra.hullMul||0) + .18;
          e.extra.growMul = (e.extra.growMul||0) - .10;
          recalcMods(e);
          return 'Kristal kökler tersanelerimize aşılandı: gövde +%18, ' +
                 'büyüme −%10. Gemilerimiz artık ışığı kırıyor.'; }},
       {t:'Sanal Veri Bahçesi', d:'⚙ Makine Ağı — devasa bilim hasadı',
        fizyo:'machine',
        f:(e,s)=>{ s.data.dost = true; s.say.uyum += 30;
          const kar = Math.max(1200, Math.round(Math.max(0,(e.inc.ara||0)) * 25));
          e.res.ara += kar;
          return 'Bahçenin kristal kafesini bir veri merkezine çevirdik: +' +
                 kar + ' araştırma. Kafes düşünüyor ve düşüncesi bizim.'; }},
       {t:'Ana Gangliona Bağla', d:'🐝 Kovan Zihni — uyum tavana çıkar',
        fizyo:'hive',
        f:(e,s)=>{ s.data.dost = true; s.say.uyum = 100;
          return 'Bahçe kovanın bir uzvu oldu. Uyum %100. Tek irade ' +
                 'bir dünya kadar büyüdü ve bunu fark etmedi bile.'; }}
     ]},
    {t:'Bahçe ayrılmaya hazır. Son karar bizde.',
     gec:(e,s)=> s.say.yayilim >= 85 || s.say.uyum >= 80,
     ops:[
       {t:'GALAKTİK ARK', d:'⚡ Gezegen haritadan kopar ve tarafsız, ' +
          'gezen bir Dünya-Gemi olur',
        f:(e,s)=>{
          const sy = G.sys[s.data.sys];
          const pl = sy && sy.planets[s.data.p];
          if (pl){ pl.devoured = true; pl.col = null; territoryOwnerSet(pl, -1); }
          /* Tarafsız gezgin fraksiyon */
          try {
            const wg = makeEmpire(G.emps.length, e.race, 'Cam Bahçe', true, rnd, []);
            wg.wild = true; wg.worldship = true;
            wg.col = '#7fe6d8';
            G.emps.push(wg);
            if (sy) newFleet(wg, sy.id, [{c:'zir'},{c:'zir'}], 'Dünya-Gemi');
          } catch(err){ console.warn('worldship:', err); }
          e.extra = e.extra || {}; e.extra.araMul = (e.extra.araMul||0) + .10;
          recalcMods(e);
          endSituation(s, 'Cam Bahçe kabuğunu kırdı ve galaksiye açıldı. ' +
            'Artık kimsenin toprağı değil — gezen bir dünya. Bize veda ' +
            'armağanı bıraktı: araştırma +%10.', 'veri');
          return 'BAHÇE YÜKSELDİ.';
        }},
       {t:'CAM SİMBİYONT', d:'⚡ Gezegen kalıcı Cam Bahçe olur — ' +
          'halkımıza pasif gıda ve uyum akıtır',
        f:(e,s)=>{
          const sy = G.sys[s.data.sys];
          const pl = sy && sy.planets[s.data.p];
          if (pl){
            pl.glassGarden = true;
            /* Sahipsizse bize bağlanır */
            if (sy.owner < 0) territoryOwnerSet(sy, e.id);
            if (!pl.col && typeof doColonize === 'function'){
              try { doColonize(e, sy, pl); } catch(err){}
            }
            if (pl.col){ pl.col.glass = true; pl.col.stab = Math.min(100, pl.col.stab + 25); }
          }
          e.extra = e.extra || {};
          e.extra.yiyMul = (e.extra.yiyMul||0) + .25;
          e.extra.stab   = (e.extra.stab||0) + 8;
          recalcMods(e);
          endSituation(s, 'Bahçe kalmayı seçti. Kökleri şehirlerimizin ' +
            'altından geçiyor, meyveleri camdan ama besliyor. Yiyecek ' +
            'üretimimiz kalıcı +%25, istikrar +8. Artık iki tür tek ' +
            'gezegeni paylaşıyor.', 'veri');
          return 'CAM SİMBİYONT KURULDU.';
        }},
       {t:'KÖKLERİNİ KES', d:'Bahçe ölür, depolar dolar — geri dönüşü yok',
        f:(e,s)=>{
          const kar = Math.max(3000, Math.round(Math.max(0,(e.inc.min||0)) * 55));
          e.res.min += kar;
          const sy = G.sys[s.data.sys];
          const pl = sy && sy.planets[s.data.p];
          if (pl) pl.scorchedWorld = true;
          endSituation(s, 'Bahçeyi söktük: +' + kar + ' mineral. Depolarımız ' +
            'doldu, gökyüzü sessizleşti. Son damar kesilirken çıkan ses ' +
            'kayıtlarda duruyor — kimse bir daha dinlemedi. Bazı kararlar ' +
            'kâr hanesine yazılmaz.', 'infaz');
          return 'KÖKLER KESİLDİ.';
        }}
     ]},
    {t:'—'}, {t:'—'}
  ],
  zamanAsimi:{ay:200, f:(e,s)=> endSituation(s,
    'Cam Bahçe büyümesini durdurdu ve taşlaştı. Sessiz bir anıt kaldı.', 'veri')}
}
};

/* ═══════════════════════════════════════════════════════════════════
   FAZ 77D — TAHT GEMİSİ YENİDEN İNŞASI
   Felç dönemi bittikten sonra tersaneden çok ağır bir bedelle
   yeni bir taht gemisi çıkarılabilir. Bedel kasten yüksek:
   bu civic'in bedeli gemiyi kaybetmenin acısıdır, ucuz bir
   yedek parça değil.
   ═══════════════════════════════════════════════════════════════════ */
const THRONE_REBUILD = {ala: 5000, ene: 2500};

function canRebuildThrone(e, sys){
  if (!hasCivic(e, 'throneship'))
    return {ok:false, why:'Taht Gemisi doktrinine sahip değilsin'};
  if (throneShipOf(e))
    return {ok:false, why:'Taht Gemin zaten yaşıyor'};
  if (!sys || sys.owner !== e.id)
    return {ok:false, why:'Kendi tersanende inşa edilir'};
  if (typeof hasYard === 'function' && !hasYard(sys))
    return {ok:false, why:'Bu sistemde tersane yok'};
  if (sys.yardLock && sys.yardLock > (G.memAge || 0))
    return {ok:false, why:'Tersane sabote edilmiş'};
  if (e.throneLost > 0)
    return {ok:false, why:'Enkaz hâlâ yanıyor — ' + e.throneLost +
            ' ay sonra inşaya başlanabilir'};
  for(const cls of ['zir','kru']){
    const access=shipBuildAccess(e,cls);
    if(!access.ok)return {ok:false,why:'Yeni Taht Gemisi üretimi: '+access.why};
  }
  for (const r in THRONE_REBUILD)
    if ((e.res[r] || 0) < THRONE_REBUILD[r])
      return {ok:false, why:'Yetersiz ' + (RES[r] ? RES[r].n : r) +
              ' (' + THRONE_REBUILD[r] + ' gerekir)'};
  return {ok:true};
}

function rebuildThrone(e, sys){
  const chk = canRebuildThrone(e, sys);
  if (!chk.ok) return chk;
  for (const r in THRONE_REBUILD) e.res[r] -= THRONE_REBUILD[r];

  const f = newFleet(e, sys.id, [{c:'zir'}, {c:'zir'}, {c:'kru'}],
                     e.ai ? null : 'TAHT GEMİSİ');
  if (f && f.ships.length) f.ships[0].throne = true;
  delete e.throneLost;
  e.throneSys = sys.id;
  if (!e.ai && typeof UI !== 'undefined')
    UI.eventArt('veri', 'YENİ TAHT KURULDU',
      sys.name + ' tersanesinde yeni Taht Gemisi suya indirildi. ' +
      'Hanedanın yüzen başkenti geri döndü — felç sona erdi.',
      'win', 'kritik', e);
  return {ok:true};
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 78B — LİDERLER (AMİRAL VE VALİ)
   Her liderin kalıcı bir seed'i var: portresi, adı ve özelliği
   ondan türüyor. Amiral bir filoya, vali bir koloniye atanır.
   Etkileri doğrudan o birime uygulanır — imparatorluk geneline
   değil, ki atama kararı anlamlı olsun.
   ═══════════════════════════════════════════════════════════════════ */
const LEADER_TRAITS = {
  lojistik  :{n:'Lojistik Uzmanı', ico:'⚓', tip:'amiral',
              d:'Filo bakımı −%15', e:{upMul:-.15}},
  taktikci  :{n:'Taktikçi',        ico:'⚔', tip:'amiral',
              d:'Filo hasarı +%12', e:{dmgMul:.12}},
  zirhci    :{n:'Zırh Ustası',     ico:'🛡', tip:'amiral',
              d:'Gövde +%15',      e:{hullMul:.15}},
  seyyah    :{n:'Seyyah',          ico:'🧭', tip:'amiral',
              d:'Filo hızı +%20',  e:{spdMul:.20}},
  korkak    :{n:'İhtiyatlı',       ico:'🐢', tip:'amiral',
              d:'Hasar −%8 ama gövde +%20', e:{dmgMul:-.08, hullMul:.20}},

  ilham     :{n:'İlham Verici',    ico:'✨', tip:'vali',
              d:'İstikrar +10',    e:{stab:10}},
  sanayici  :{n:'Sanayici',        ico:'🏭', tip:'vali',
              d:'Mineral +%15',    e:{minMul:.15}},
  alim      :{n:'Âlim',            ico:'📚', tip:'vali',
              d:'Araştırma +%15',  e:{araMul:.15}},
  ciftci    :{n:'Toprak Adamı',    ico:'🌾', tip:'vali',
              d:'Yiyecek +%20',    e:{yiyMul:.20}},
  yolsuz    :{n:'Yolsuz',          ico:'💰', tip:'vali',
              d:'Gelirin %10 kadarını çalar', e:{minMul:-.10, eneMul:-.10}}
};

const LEADER_NAMES = ['Vex','Ardan','Kessa','Torin','Nyla','Draven','Sora','Kael',
  'Imra','Zephyr','Rhea','Auren','Mira','Cassian','Vela','Orin','Thessa','Lyr',
  'Kavon','Serai','Doran','Ilke','Bora','Ferran','Yaren','Sena','Altay','Deniz'];
const LEADER_TITLES = {amiral:['Amiral','Komodor','Filo Beyi','Deniz Beyi'],
                       vali:['Vali','Yönetici','Sancak Beyi','Muhafız']};

let LEADER_ID = 1;

function makeLeader(e, tip, rnd2){
  const R2 = rnd2 || rnd;
  const seed = Math.floor(R2() * 2147483647) || 1;
  /* Özellik havuzu tipe göre süzülür */
  const havuz = Object.keys(LEADER_TRAITS).filter(k => LEADER_TRAITS[k].tip === tip);
  const trait = havuz[Math.floor(R2() * havuz.length)];
  const ad = LEADER_NAMES[Math.floor(R2() * LEADER_NAMES.length)];
  const unvan = LEADER_TITLES[tip][Math.floor(R2() * LEADER_TITLES[tip].length)];
  return {
    id: LEADER_ID++, seed, tip, trait,
    name: unvan + ' ' + ad,
    emp: e.id, rank: 0, xp: 0,
    look: e.look || 'humanoid',
    col: e.col || '#6ff2c8',
    since: G.memAge || 0
  };
}

/* Havuzu doldur — oyuncu buradan atama yapar */
/* ═══════════════════════════════════════════════════════════════════
   FAZ 83.4 — OKUMA SAF, YAZMA AÇIK
   ESKİ DAVRANIŞ: leaderPool okurken bile `e.leaders = []` yazıyordu.
   Lider panelini AÇMAK bile imparatorluk nesnesini değiştiriyor,
   serialize çıktısını 13 bayt büyütüyordu (Faz 83.3'te ölçüldü).
   UI.refresh'in veri değiştirmesi mimari olarak yanlıştı.

   Artık iki ayrı yol var:
     leaderPool(e)       — SAF okuma. Havuz yoksa DONDURULMUŞ boş
                           dizi döner; e'ye hiçbir alan yazılmaz.
     ensureLeaderPool(e) — mutasyon. Yalnız gerçekten lider
                           eklenecekken çağrılır ve kalıcı diziyi
                           orada başlatır.
   Boş görünüm dondurulmuş: yanlışlıkla ona push edilirse sessizce
   kaybolmak yerine hemen belli olur (strict mod'da hata atar).
   ═══════════════════════════════════════════════════════════════════ */
const BOS_LIDER_HAVUZU = Object.freeze([]);

function leaderPool(e){
  return (e && Array.isArray(e.leaders)) ? e.leaders : BOS_LIDER_HAVUZU;
}

function ensureLeaderPool(e){
  if (!e) return BOS_LIDER_HAVUZU;
  if (!Array.isArray(e.leaders)) e.leaders = [];
  return e.leaders;
}

function recruitLeader(e, tip){
  const bedel = {etk: 60};
  for (const r in bedel)
    if ((e.res[r] || 0) < bedel[r])
      return {ok:false, why:bedel[r] + ' etki gerekir'};
  /* FAZ 83.4: önce SAF okumayla sınırı sına — reddedilirse
     hiçbir alan oluşmasın. Kalıcı dizi ancak gerçekten lider
     eklenecekken açılıyor. */
  if (leaderPool(e).length >= 8) return {ok:false, why:'Havuz dolu (8 lider)'};
  for (const r in bedel) e.res[r] -= bedel[r];
  const L = makeLeader(e, tip);
  const havuz = ensureLeaderPool(e);        // gerçek mutasyon burada
  havuz.push(L);
  if (e.id === 0) say('👤 ' + L.name + ' hizmete alındı — ' +
    LEADER_TRAITS[L.trait].ico + ' ' + LEADER_TRAITS[L.trait].n, 'win');
  return {ok:true, leader:L};
}

function assignLeader(e, leaderId, hedefTip, hedefId){
  const havuz = leaderPool(e);
  const L = havuz.find(x => x.id === leaderId);
  if (!L) return {ok:false, why:'Lider bulunamadı'};
  if (L.tip !== hedefTip)
    return {ok:false, why:L.tip === 'amiral' ? 'Bu bir amiral, filoya atanır'
                                             : 'Bu bir vali, gezegene atanır'};
  /* Eski görevden al */
  if (L.post !== undefined){
    if (L.tip === 'amiral'){
      const eski = G.fleets.find(f => f.id === L.post);
      if (eski) delete eski.leader;
    } else {
      for (const c of (e.colonies || [])){
        const sy = G.sys[c.s], pl = sy && sy.planets[c.p];
        if (pl && pl.col && pl.col.leader === L.id) delete pl.col.leader;
      }
    }
  }
  if (hedefTip === 'amiral'){
    const f = G.fleets.find(q => q.id === hedefId && q.e === e.id);
    if (!f) return {ok:false, why:'Filo yok'};
    /* O filoda başka amiral varsa görevden al */
    if (f.leader !== undefined){
      const onc = havuz.find(x => x.id === f.leader);
      if (onc) delete onc.post;
    }
    f.leader = L.id; L.post = f.id;
  } else {
    const [sid, pi] = String(hedefId).split(':').map(Number);
    const sy = G.sys[sid], pl = sy && sy.planets[pi];
    if (!pl || !pl.col || pl.owner !== e.id) return {ok:false, why:'Koloni yok'};
    if (pl.col.leader !== undefined){
      const onc2 = havuz.find(x => x.id === pl.col.leader);
      if (onc2) delete onc2.post;
    }
    pl.col.leader = L.id; L.post = sid + ':' + pi;
  }
  return {ok:true, leader:L};
}

function leaderOf(e, id){
  /* FAZ 83.4: zaten saftı (`e.leaders || []` yazma yapmıyor),
     ama tutarlılık için ortak okuma yolundan geçiyor. */
  if (id === undefined || !e) return null;
  return leaderPool(e).find(x => x.id === id) || null;
}

/* Bir filonun amiral çarpanı */
function fleetLeaderMul(f, anahtar){
  const e = G.emps[f.e];
  if (!e || f.leader === undefined) return 0;
  const L = leaderOf(e, f.leader);
  if (!L) return 0;
  const T = LEADER_TRAITS[L.trait];
  if (!T || !T.e) return 0;
  const v = T.e[anahtar] || 0;
  /* Deneyim kazandıkça etki büyür: rank 0-4 → ×1 … ×1.4
     FAZ 79: ifşa edilmiş lider %25 zayıf çalışır. */
  const dm = (typeof disgraceMul === 'function') ? disgraceMul(L) : 1;
  return v * (1 + L.rank * .10) * dm;
}

/* Bir koloninin vali çarpanı */
function colonyLeaderMul(col, anahtar){
  if (!col || col.leader === undefined) return 0;
  const e = G.emps[col._empId !== undefined ? col._empId : 0];
  for (const emp of G.emps){
    if (emp.dead) continue;
    const L = leaderOf(emp, col.leader);
    if (L){
      const T = LEADER_TRAITS[L.trait];
      if (!T || !T.e) return 0;
      return (T.e[anahtar] || 0) * (1 + L.rank * .10);
    }
  }
  return 0;
}

/* Aylık: deneyim ve terfi */
function leaderTick(){
  for (const e of G.emps){
    if (e.dead || e.wild || e.crisisSide || !e.leaders) continue;
    for (const L of e.leaders){
      if (L.post === undefined) continue;          // boşta olan öğrenmez
      let kazanc = 1;
      if (L.tip === 'amiral'){
        const f = G.fleets.find(q => q.id === L.post);
        if (f && f.combat) kazanc = 4;             // muharebe hızlı öğretir
      }
      L.xp += kazanc;
      const gerek = 40 + L.rank * 55;
      if (L.xp >= gerek && L.rank < 4){
        L.xp = 0; L.rank++;
        if (e.id === 0)
          say('👤 ' + L.name + ' terfi etti — rütbe ' + L.rank + '/4', 'win');
      }
    }
  }
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 79 — LİDERE ŞANTAJ / İTİBAR SUİKASTI
   Lideri ÖLDÜRMEZ — itibarını yok eder. Ölüm temiz bir sondur;
   ifşa olmuş ama görevde kalan bir komutan hem kendi birimini
   zehirler hem devletini utandırır. Rakip lideri görevden almak
   zorunda kalır ya da bedelini öder.
   ═══════════════════════════════════════════════════════════════════ */
const BLACKMAIL_COST = {etk: 110, ene: 450};
const BLACKMAIL_MONTHS = 36;      // ifşanın ömrü
const BLACKMAIL_PENALTY = .25;    // −%25 filo gücü / koloni istikrarı

function canBlackmailLeader(e, o){
  if (!e || !o || o.dead) return {ok:false, why:'Hedef yok'};
  if (o.id === e.id) return {ok:false, why:'Kendi liderine şantaj yapılmaz'};
  if (o.wild || o.crisisSide) return {ok:false, why:'Bu tarafın lideri yok'};
  if (!e.contact[o.id]) return {ok:false, why:'Temas yok'};
  if (typeof isPurifier === 'function' && isPurifier(e))
    return {ok:false, why:'Doktrinin gizli operasyonlara kapalı'};
  const lvl = (typeof intelOf === 'function') ? intelOf(e, o.id) : 0;
  if (lvl < 2) return {ok:false, why:'En az 2. seviye istihbarat gerekir'};
  const hedefler = (o.leaders || []).filter(L => L.post !== undefined &&
    !(L.disgraced && L.disgraced > (G.memAge || 0)));
  if (!hedefler.length)
    return {ok:false, why:'Görevde, ifşa edilmemiş lideri yok'};
  for (const r in BLACKMAIL_COST)
    if ((e.res[r] || 0) < BLACKMAIL_COST[r])
      return {ok:false, why:'Yetersiz ' + (RES[r] ? RES[r].n : r) +
              ' (' + BLACKMAIL_COST[r] + ' gerekir)'};
  return {ok:true, hedefler, lvl};
}

function blackmailLeader(e, o, leaderId){
  const chk = canBlackmailLeader(e, o);
  if (!chk.ok) return chk;
  const L = (o.leaders || []).find(x => x.id === leaderId) ||
            chk.hedefler[Math.floor(rnd() * chk.hedefler.length)];
  if (!L) return {ok:false, why:'Lider seçilemedi'};
  for (const r in BLACKMAIL_COST) e.res[r] -= BLACKMAIL_COST[r];

  const ch = (typeof sabotageChance === 'function')
    ? sabotageChance(e, o) : {basari:.4, ifsa:.3};
  /* İtibar suikastı sabotajdan kolaydır: fiziksel erişim gerekmez,
     yalnız doğru belgeyi doğru kişiye ulaştırmak yeter. */
  const basari = clamp(ch.basari * 1.15, .08, .82);
  const ifsa   = clamp(ch.ifsa * .85, .04, .55);

  if (rnd() < basari){
    L.disgraced = (G.memAge || 0) + BLACKMAIL_MONTHS;
    L.disgraceBy = e.id;
    /* Rütbe düşer — itibar geri kazanılması gereken bir şey */
    if (L.rank > 0){ L.rank--; L.xp = 0; }
    /* Devletin geneline hafif utanç */
    for (const c of (o.colonies || [])){
      const sy = G.sys[c.s], pl = sy && sy.planets[c.p];
      if (pl && pl.col) pl.col.stab = clamp(pl.col.stab - 4, 0, 100);
    }
    if (o.factions) for (const f of o.factions) f.mood = clamp(f.mood - 5, 5, 95);

    o.hitLog = o.hitLog || [];
    o.hitLog.push({t: G.memAge || 0, k: 'blackmail', by: e.id,
                   caught: false, known: false});

    if (e.id === 0 && typeof UI !== 'undefined')
      UI.eventArt('veri', 'İTİBAR SUİKASTI',
        L.name + ' hakkındaki belgeler doğru ellere ulaştı. ' +
        o.name + ' onu görevden almadı — alamıyor, yerine kimse yok. ' +
        'Artık emrindeki herkes ona farklı bakıyor. ' + BLACKMAIL_MONTHS +
        ' ay boyunca birimi %' + Math.round(BLACKMAIL_PENALTY * 100) +
        ' zayıf çalışacak.', 'sci', 'kritik', o);
    else if (o.id === 0 && typeof UI !== 'undefined')
      UI.eventArt('infaz', 'KOMUTANIMIZ İFŞA OLDU',
        L.name + ' hakkında bilinmeyen belgeler ortaya çıktı. Suçlamalar ' +
        'ağır ve zamanlaması şüpheli. Birimi ' + BLACKMAIL_MONTHS +
        ' ay boyunca gölge altında çalışacak.', 'war', 'kritik');
    return {ok:true, basarili:true, leader:L};
  }

  if (rnd() < ifsa){
    o.rel[e.id] = clamp((o.rel[e.id] || 0) - 40, -100, 100);
    if (typeof remember === 'function') remember(o, e.id, 'komplo');
    o._lastCB = {n:'İtibar Suikastı', w:1.15};
    if (e.id === 0)
      say('⚠ Şantaj belgeleri bize kadar izlendi — ' + o.name + ' öfkeli', 'war');
    else if (o.id === 0 && typeof UI !== 'undefined')
      UI.eventArt('infaz', 'ŞANTAJ GİRİŞİMİ İFŞA OLDU',
        e.name + ' komutanlarımızdan birine kumpas kurmaya çalıştı. ' +
        'Belgeler sahteydi ve izi kaynağına kadar sürdük.', 'war', 'kritik', e);
    return {ok:true, basarili:false, ifsa:true};
  }
  return {ok:true, basarili:false, ifsa:false};
}

/* İfşa edilmiş lider hâlâ görevde mi? Çarpanı burada uygulanır. */
function disgraceMul(L){
  if (!L || !L.disgraced) return 1;
  if (L.disgraced <= (G.memAge || 0)) return 1;
  return 1 - BLACKMAIL_PENALTY;
}

/* Aylık: süresi dolan ifşalar temizlenir */
function disgraceTick(){
  for (const e of G.emps){
    if (e.dead || !e.leaders) continue;
    for (const L of e.leaders){
      if (!L.disgraced) continue;
      if (L.disgraced > (G.memAge || 0)) continue;
      delete L.disgraced; delete L.disgraceBy;
      if (e.id === 0)
        say('👤 ' + L.name + ' itibarını geri kazandı', 'win');
    }
  }
}

function colonyStabilityTarget(e,sys,pl,mutate=false,report=null,fatigue=activeWarFatigue(e)??0){
 const col=pl.col,hab=habOf(e,pl),hive=!!physioOf(e).kovan||(RACES[e.race].win==='kolonizasyon'&&RACES[e.race].dip===0);
 let prior=0;const mark=label=>{if(report){report.push({label,delta:target-prior});prior=target;}};
 let target = 50 + hab*.25 + e.mods.stab + (e.home===sys.id?12:0) - (e.crisis?22:0);
      mark('Temel, yaşanabilirlik, devlet etkileri, başkent ve kaynak krizi');
      target -= clamp((fatigue-50)*.12,0,6);
      mark('Etkin cephelerde savaş yorgunluğu (en çok −6)');
      let pen = 0;
      if (e.shortage && !hasPerk(e,'faith')) pen += 26;   // Kutsal Düzen kıtlığa dayanır
      if (hasPerk(e,'ironWill')) pen *= .5;               // Demir İrade cezaları yarıya indirir
      target -= pen;mark('Tüketim malı kıtlığı / dayanıklılık');
      if (typeof planetTrait === 'function'){
        const pt = planetTrait(col);
        if (pt) target += pt.stab || 0;
      }
      mark('Gezegen karakteri');
      /* FAZ 42: kışkırtılmış halk — istikrar hedefi baskılanır */
      if (col.unrest){
        if(mutate)col.unrest.left--;
        target -= col.unrest.hit || 25;
        if (mutate && col.unrest.left <= 0) delete col.unrest;
      }
      /* FAZ 42: dış kışkırtma — istikrar hedefi 12 ay boyunca düşük
         tutulur, halk yatışmaz. */
      if (col.incited !== undefined){
        if (col.incited > (G.memAge || 0)){
          target -= (typeof INCITE_STAB !== 'undefined' ? INCITE_STAB : 25);
        } else {
          if(mutate){delete col.incited; delete col.inciteBy;}
        }
      }
      mark('Yerel huzursuzluk ve siyasi baskı (fail açıklanmaz)');
      /* ═══ FAZ 74: YIKIMIN İZLERİ ARTIK GEÇİCİ ═══
         Faz 73'te ceza KALICIYDI (tavan 30) — bu, alınan gezegeni
         sonsuza dek işe yaramaz kılıyordu ve oyuncuyu yıkıcı
         bombardımandan tamamen caydırıyordu. Artık yara zamanla
         kapanıyor: yılda ~1.8 puan siliniyor, bombardıman
         sürmediği sürece birkaç on yılda tamamen geçiyor. */
      if (col.scorched){
        target -= col.scorched;
        if (mutate && (!col.bombed || col.bombed < (G.memAge || 0)))
          col.scorched = Math.max(0, col.scorched - .15);   // ~1.8/yıl
        if (mutate && col.scorched <= 0) delete col.scorched;
      }
      mark('Bombardıman izleri');
      /* FAZ 78B: "İlham Verici" vali istikrar hedefini yükseltir */
      if (col.leader !== undefined && typeof leaderOf === 'function'){
        const _LV = leaderOf(e, col.leader);
        if (_LV && LEADER_TRAITS[_LV.trait] && LEADER_TRAITS[_LV.trait].e &&
            LEADER_TRAITS[_LV.trait].e.stab)
          target += LEADER_TRAITS[_LV.trait].e.stab * (1 + _LV.rank * .10) *
                    ((typeof disgraceMul === 'function') ? disgraceMul(_LV) : 1);
        /* FAZ 79: ifşa edilmiş vali istikrarı ayrıca düşürür */
        if (_LV && _LV.disgraced && _LV.disgraced > (G.memAge || 0))
          target -= 12;
      }
      mark('Vali yeteneği / itibar kaybı');
      if (hasCivic(e,'oneparty')) target = Math.max(target, 35);
      if (hasPerk(e,'zeal')) target = Math.max(target, 60);
      if (hive) target = Math.max(target, 92);   // tek irade: moral sorunu olmaz

 mark('Yönetim alt sınırları');const policy=col.crisisPolicy;if(policy?.owner===e.id&&policy.until>G.day)target+=policy.kind==='relief'?10:12;mark('Etkin yerel müdahale');return target;
}

/* BETA-ESPIONAGE-REBELLION.0: two bounded, owner-scoped decisions using
   the existing stability/output/secession engine. Quotes never write state. */
const INTERNAL_POLICIES={relief:{n:'Halkı yatıştır',cost:{min:160,yiy:80,etk:25},days:180,cooldown:360,d:'İstikrar +6 şimdi; hedef +10 / 180 gün. Kaynak krizi devam edebilir.'},autonomy:{n:'Yerel özerklik',cost:{etk:80},days:360,cooldown:720,d:'İstikrar hedefi +12 / 360 gün; aynı sürede yerel üretim −%15. Bütçe ve siyasi taviz.'}};
function internalPolicyQuote(e,s,p,kind){
 const policy=INTERNAL_POLICIES[kind],no=why=>({ok:false,why});if(!policy||!e||G.emps[e.id]!==e||e.dead||!s||G.sys[s.id]!==s||s.planets[p?.i]!==p||p.owner!==e.id||!p.col)return no('Yalnız kendi mevcut kolonini yönetebilirsin');
 if(kind==='autonomy'&&(isPurifier(e)||physioOf(e).kovan))return no('Bu yönetim yerel siyasi özerkliğe izin vermiyor');
 const prior=p.col.crisisPolicy;if(prior?.owner===e.id&&prior.after>G.day)return no('Önceki müdahalenin bekleme süresi: '+Math.ceil(prior.after-G.day)+' gün');
 if(p.col.stab>=60&&!(p.col.secede>0))return no('Müdahale gerektiren huzursuzluk yok');
 if(Object.entries(policy.cost).some(([k,v])=>!Number.isFinite(e.res[k])||e.res[k]<v))return no('Yetersiz kaynak');
 return {ok:true,why:'',kind,cost:{...policy.cost},days:policy.days,cooldown:policy.cooldown,description:policy.d,stamp:JSON.stringify([e.id,s.id,p.i,kind,p.shareRev||0,prior||null])};
}
function applyInternalPolicy(e,s,p,kind,stamp){
 const q=internalPolicyQuote(e,s,p,kind);if(!q.ok||q.stamp!==stamp)return {ok:false,why:q.why||'Önizleme değişti; yeniden onayla'};
 for(const[k,v]of Object.entries(q.cost))e.res[k]-=v;
 p.col.crisisPolicy={v:1,owner:e.id,kind,started:G.day,until:G.day+q.days,after:G.day+q.cooldown};
 if(kind==='relief')p.col.stab=clamp(p.col.stab+6,0,100);
 recordNews({category:'colony',scope:'player',empires:[e.id],system:s.id,planet:p.i,key:'internal-policy:'+e.id+':'+s.id+':'+p.i+':'+G.day,title:INTERNAL_POLICIES[kind].n,text:q.description});return {ok:true,why:'Müdahale uygulandı',cost:q.cost,until:p.col.crisisPolicy.until};
}
/* MP-P0-DESYNC1: süreler applyInternalPolicy'nin yazdığı biçimde (started + gün) denetlenir. Eski denetim ÇIKARIYORDU
   (until − started === gün): kesirli günde kayan nokta farkı motorun kendi değerini reddediyordu (1000.1+180−1000.1 =
   179.9999999999999). Kesinlik aynı: başka her süre, sahip, tür ve tarih yine reddedilir; değer yuvarlanmaz. */
function internalPolicyIssue(x,n){if(x===undefined)return '';if(!x||typeof x!=='object'||Array.isArray(x))return 'type';if(!Object.keys(x).every(k=>['v','owner','kind','started','until','after'].includes(k)))return 'keys';if(x.v!==1)return 'v';
 if(!(Number.isInteger(x.owner)&&x.owner>=0&&x.owner<n))return 'owner';if(!Object.hasOwn(INTERNAL_POLICIES,x.kind))return 'kind';if(![x.started,x.until,x.after].every(Number.isFinite)||x.started<0)return 'date';
 const P=INTERNAL_POLICIES[x.kind];if(x.until!==x.started+P.days)return 'until';if(x.after!==x.started+P.cooldown)return 'after';return '';}
function validInternalPolicy(x,n){return !internalPolicyIssue(x,n);}
function internalRiskSummary(e){return ColonyInfo.read(()=>internalRiskRaw(e));}
function internalRiskRaw(e){
 const n=G.sys.filter(s=>s.owner===e.id).length,smallPassive=n<6&&!e.colonies.some(c=>G.sys[c.s]?.planets[c.p]?.col?.unrest),colonies=[];let total=0,count=0;
 for(const c of e.colonies||[]){const s=G.sys[c.s],p=s?.planets[c.p];if(p?.owner!==e.id||!p.col)continue;total+=p.col.stab;count++;if(p.col.secede>0&&e.home!==s.id)colonies.push({system:s.id,planet:p.i,name:p.col.name||p.name,stability:p.col.stab,counter:p.col.secede,stage:p.col.secede>=24?'KRİTİK':p.col.secede>=15?'CİDDİ':p.col.secede>=5?'ERKEN UYARI':'BAŞLANGIÇ',direction:smallPassive?'bekliyor (küçük devlet; ay işlenmiyor)':p.martial_law>0||p.recent_conquest>0||p.col.stab>=40||n<6&&!p.col.unrest?'azalıyor (işlenen sağlıklı ayda −2)':'artıyor (normal ayda +1)'});}
 const average=count?total/count:100,schism={counter:e.schism||0,average,low:count?e.colonies.filter(c=>{const p=G.sys[c.s]?.planets[c.p];return p?.owner===e.id&&p.col?.stab<25;}).length:0,eligible:n>=4};
 const subjects=e.mpInternalSubjects||vassalsOf(e).filter(v=>v.vassalAnger>=50).map(v=>({id:v.id,name:v.name,anger:v.vassalAnger,loyalty:vassalLoyalty(v),note:'70 öfke ve senyör gücü oranı 1.35 altındaysa AI için aylık isyan ihtimali oluşur; kesin tarih değildir.'}));
 return {colonies,schism,subjects,ownVassal:e.mpInternalSelf||(isVassal(e)?{anger:e.vassalAnger||0,loyalty:vassalLoyalty(e)}:null)};
}
function internalWarningTick(){
 for(const e of G.emps){if(e.ai||e.dead||e.wild||e.crisisSide)continue;const risk=internalRiskSummary(e);
  const emit=(key,title,text,system,planet)=>recordNews({important:true,category:'colony',scope:'player',empires:[e.id],system,planet,key,title,text});
  for(const c of e.colonies||[]){const s=G.sys[c.s],p=s?.planets[c.p];if(!p?.col||p.owner!==e.id)continue;const counter=p.col.secede||0;if(e.home===s.id)continue;const stage=counter>=24?24:counter>=15?15:counter>=5?5:0,old=p.col.internalWarning;
   if(!counter){if(old)delete p.col.internalWarning;continue;}if(stage&&(!old||old.owner!==e.id||stage>old.stage)){const episode=old?.owner===e.id?old.episode:G.day;p.col.internalWarning={owner:e.id,stage,episode};if(stage!==15)emit('internal-secession:'+e.id+':'+s.id+':'+p.i+':'+episode+':'+stage,'AYRILIKÇI KRİZ · '+stage+'/30',(p.col.name||p.name)+' · Sayaç '+counter+'/30. Mevcut koşullara bağlı; ani dış müdahale hızlandırabilir.',s.id,p.i);}}
  for(const v of [...risk.subjects,...(risk.ownVassal&&risk.ownVassal.anger>=50?[{id:e.id,name:e.name,...risk.ownVassal}]:[])]){const tier=v.anger>=70?70:50,old=e.internalVassalWarnings?.[v.id];if(!old||tier>old.stage){e.internalVassalWarnings=e.internalVassalWarnings||{};const episode=old?.episode??G.day;e.internalVassalWarnings[v.id]={stage:tier,episode};emit('internal-vassal:'+e.id+':'+v.id+':'+episode+':'+tier,'VASAL BAĞIMSIZLIK RİSKİ',v.name+' · öfke '+Math.round(v.anger)+' · sadakat '+Math.round(v.loyalty)+'. Gerçek güç ve sözleşme şartlarına bağlı.');}}
  if(e.internalVassalWarnings){const ids=new Set([...risk.subjects.map(v=>v.id),...(risk.ownVassal&&risk.ownVassal.anger>=50?[e.id]:[])]);for(const id of Object.keys(e.internalVassalWarnings))if(!ids.has(+id))delete e.internalVassalWarnings[id];if(!Object.keys(e.internalVassalWarnings).length)delete e.internalVassalWarnings;}
  const stage=risk.schism.counter>=40?40:risk.schism.counter>=24?24:risk.schism.counter>=12?12:0;
  if(stage&&stage>(e.schismWarning?.stage||0)){e.schismWarning={stage,episode:e.schismWarning?.episode??G.day};emit('internal-schism:'+e.id+':'+e.schismWarning.episode+':'+stage,'İDEOLOJİK BÖLÜNME RİSKİ',risk.schism.counter+'/48 · Ortalama istikrar '+Math.round(risk.schism.average));}else if(!risk.schism.counter&&e.schismWarning)delete e.schismWarning;
 }
}
function aiInternalCrisis(e){
 if(!e.ai||e.dead||e.wild||e.crisisSide||aiEconomyPlan(e).critical)return;
 const risk=internalRiskSummary(e),candidates=risk.colonies.filter(c=>c.counter>=5&&c.stability<40);if(risk.schism.counter>=12)for(const c of e.colonies){const p=G.sys[c.s]?.planets[c.p];if(p?.owner===e.id&&p.col?.stab<25&&!candidates.some(r=>r.system===c.s&&r.planet===c.p))candidates.push({system:c.s,planet:c.p,counter:p.col.secede||0,stability:p.col.stab});}const rows=candidates.sort((a,b)=>b.counter-a.counter||a.system-b.system);for(const r of rows){const s=G.sys[r.system],p=s.planets[r.planet],prefer=(e.ethics?.aut||0)<1?'autonomy':'relief';for(const kind of[prefer,prefer==='relief'?'autonomy':'relief']){const q=internalPolicyQuote(e,s,p,kind);if(q.ok){const result=applyInternalPolicy(e,s,p,kind,q.stamp);if(result.ok)aiPlanEvent(e,'internal-crisis',{system:s.id,planet:p.i,kind,paid:q.cost,counter:p.col.secede,stability:p.col.stab});return;}}}
}

function validInternalWarnings(d){const mark=(x,stages,owner)=>x===undefined||!!(x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>['stage','episode',...(owner?['owner']:[])].includes(k))&&stages.includes(x.stage)&&Number.isFinite(x.episode)&&x.episode>=0&&(!owner||Number.isInteger(x.owner)&&x.owner>=0&&x.owner<d.emps.length));return d.sys.every(s=>s.p.every(p=>mark(p.col?.internalWarning,[5,15,24],true)))&&d.emps.every(e=>mark(e.schismWarning,[12,24,40])&&(e.internalVassalWarnings===undefined||e.internalVassalWarnings&&typeof e.internalVassalWarnings==='object'&&!Array.isArray(e.internalVassalWarnings)&&Object.keys(e.internalVassalWarnings).length<=d.emps.length&&Object.entries(e.internalVassalWarnings).every(([id,x])=>/^\d+$/.test(id)&&+id<d.emps.length&&mark(x,[50,70]))));}

/* ═══ FIELD-WAR-SIEGE.0 — kuşatma durumu ve eski sayaç ═══
   Saha raporu: 36K filo gezegende beklerken ilerleme görülmüyordu. Ölçülen nedenler: (1) savaş zorunlu barışla bitince filo
   yörüngede kalıyor, bombardıman durmuş ama panel bunu söylemiyordu; (2) "yolda" sayılan ama hareket etmeyen kara ordusu son direnişi
   18 ay ateşkeste tutuyordu (yalnız istihbarat panelinde "ateşkes" notu); (3) yörüngedeki müttefik kara birlikleri garnizonu her ay
   yeniden doldurup sayacı 1/6'da tutuyordu; (4) savaş bitince col.siege sayacı sıfırlanmıyor, garnizon toparlanması kalıcı duruyordu.
   (1)(3) mevcut kurallar → gerçek durum metni; (2)(4) hata → düzeltildi. RNG yok. */
function siegeActive(sys,pl){
 if(!pl.col||pl.owner<0)return false;
 return G.fleets.some(f=>f.sys===sys.id&&!f.mv&&f.ships.length&&f.e!==pl.owner&&isArmed(f)&&G.emps[f.e]&&!G.emps[f.e].dead&&(G.emps[f.e].war[pl.owner]||G.emps[f.e].wild));
}
function siegeStaleClear(sys,pl){
 const col=pl&&pl.col;if(!col||!((col.siege||0)>0||col.truce!==undefined))return false;
 if(siegeActive(sys,pl))return false;
 col.siege=0;delete col.truce;col.truceAge=0;return true;
}
function siegeStatus(sys,pl,atkId){
 const col=pl&&pl.col,atk=G.emps[atkId];if(!col||!atk||pl.owner<0||+atkId===pl.owner)return null;
 const here=G.fleets.filter(f=>f.e===+atkId&&f.sys===sys.id&&!f.mv&&f.ships.length);if(!here.length)return null;
 const armed=here.some(f=>isArmed(f)),ground=here.some(f=>isTransport(f));if(!armed&&!ground)return null;
 if(!atk.war[pl.owner]&&!atk.wild){
  const last=(G.warLedger?.fronts||[]).filter(f=>f.ended!==null&&f.sides.includes(+atkId)&&f.sides.includes(pl.owner)).slice(-1)[0];
  const why=last?String(last.endReason||'').split('|')[0]:'';
  const se=!last&&col.siegeEnd;   /* MP misafiri: defter aynada yok, host'un yetkili özeti */
  const txt=last?'sona erdi ('+((typeof WAR_END_REASONS!=='undefined'&&WAR_END_REASONS[why])||why)+', gün '+Math.floor(last.ended)+')':se?'sona erdi ('+((typeof WAR_END_REASONS!=='undefined'&&WAR_END_REASONS[se.r])||se.r)+', gün '+se.d+')':'yok';
  return {code:'nowar',text:'Kuşatma durdu — gezegen sahibiyle savaş '+txt+'. Bombardıman ve çıkarma yalnız aktif savaşta işler.'};
 }
 const sh=Math.round(col.shield||0),g=Math.round(col.garrison||0),base=Math.round(col.garrisonBase||g);
 if(ground&&sh<=5)return {code:'landing',text:'Kara ordusu çıkarmada — garnizon '+g+' / '+base};
 if(sh>5)return {code:'shield',text:'Kalkan düşürülüyor — kalkan '+sh+(ground?' (çıkarma kalkan 5\'in altına inince başlar)':'')};
 if(col.truce!==undefined)return {code:'truce',text:'Kara ordusu bekleniyor — son direniş korunuyor (ateşkes '+(col.truceAge||0)+'/18 ay); ordu gelmezse bombardıman devam eder'};
 if((col.reinforced||0)>0)return {code:'allied',text:'Müttefik kara birlikleri garnizonu her ay destekliyor — bombardımanla düşmez; kara ordusuyla çıkarma gerekir'};
 if(g>0)return {code:'garrison',text:'Garnizon bastırılıyor — '+g+' / '+base+(g<=base*.25?' (son direniş: bombardım etkisi düşük, kara ordusu hızlandırır)':'')};
 return {code:'siege',text:'Bombardıman ilerlemesi '+(col.siege||0)+'/6 ay'};
}
/* Misafir aynası: kendi duran filosu yabancı kolonide, sahibiyle savaş YOKSA son kapanan cephenin günü + nedeni (kamu savaş sonu). */
function siegeEndView(meId,sys,pl){
 const me=G.emps[meId];if(!me||!pl.col||me.war[pl.owner]||!G.fleets.some(f=>f.e===meId&&f.sys===sys.id&&!f.mv&&f.ships.length))return {};
 const last=(G.warLedger?.fronts||[]).filter(f=>f.ended!==null&&f.sides.includes(meId)&&f.sides.includes(pl.owner)).slice(-1)[0];
 return last&&G.day-last.ended<=720?{siegeEnd:{d:Math.floor(last.ended),r:String(last.endReason||'').split('|')[0]}}:{};
}
function siegeStopRows(sys,viewer=G.p){
 if(!sys||!viewer)return [];const out=[];
 if(!G.fleets.some(f=>f.e===viewer.id&&f.sys===sys.id&&!f.mv&&f.ships.length&&(isArmed(f)||isTransport(f))))return out;
 for(const pl of sys.planets){if(!pl.col||pl.owner<0||pl.owner===viewer.id||viewer.war[pl.owner])continue;
  const st=siegeStatus(sys,pl,viewer.id);if(!st||st.code!=='nowar')continue;
  const last=(G.warLedger?.fronts||[]).filter(f=>f.ended!==null&&f.sides.includes(viewer.id)&&f.sides.includes(pl.owner)).slice(-1)[0];
  if(last?G.day-last.ended<=720:pl.col.siegeEnd)out.push({planet:pl.i,owner:pl.owner,text:st.text});}
 return out;
}
/* END FIELD-WAR-SIEGE.0 SIEGE */
/* ═══ KÜLTÜR-V3-ÇEKİRDEK ═══
   Kaynak tasarım: reports/codex/kultur-medeniyet-v3/ (4c3bdc27). Katalog o belgelerden research/kultur-v3-cekirdek/katalog-cikar.cjs
   ile çıkarıldı. K / ay değerleri tasarımın ÖNERİ değerleridir. Sistem yalnız cfg.culture===true olan dünyada çalışır; alan yoksa
   hiçbir kültür alanı yazılmaz, RNG çekilmez. Yalnız CULTURE_LIVE düğümleri satın alınabilir; diğerleri kataloğun gösterimidir. */
const CULTURE_TREES={ekonomi:{n:'Ekonomi',c:'#e8b04a',ico:'◈'},askeri:{n:'Askerî',c:'#ff7f6b',ico:'⚔'},bilim:{n:'Bilim',c:'#5fd8ef',ico:'✦'},
 insaat:{n:'İnşaat',c:'#8f9bff',ico:'⌂'},diplomasi:{n:'Diplomasi',c:'#a5dc86',ico:'❖'},istihbarat:{n:'İstihbarat',c:'#c08cf0',ico:'◉'}};
const CULTURE_SPECS={ET:"Ticari Ağ",EF:"Üretim Finansmanı",AT:"Taarruz",AK:"Kale ve Komuta",BB:"Boyutsal Fizik",BE:"Egzotik Fizik",BS:"Sentetik Zekâ",IY:"Yörünge Yerleşimleri",IM:"Mega Endüstri",DA:"Arabuluculuk",DH:"Siyasi Hegemonya",SH:"Hayalet Ağ",SM:"Örtülü Müdahale"};
const CULTURE_KINDS={giris:'Yol girişi',ortak:'Ortak',uzmanlik:'Uzmanlaşma',zorunlu:'Zorunlu',istege:'İsteğe bağlı',nihai:'Nihai güç',sentez:'Sentez'};
/* [kimlik, ağaç, uzmanlaşma|0, tür, ad, K, ay, önkoşullar, tasarım özeti] */
const CULTURE_NODES=[
 ["E0","ekonomi",0,"giris","İktisadî Kurumlar",40,6,[],"Liman ve teslim defterini birleştiren görünüm, Tedarik Taslağı komutu seçilen kendi kaynak için maliyeti karşılaştırır. Okuma bedelsiz, ticaretin mevcut maliyetleri yürürlükte."],
 ["E1","ekonomi",0,"ortak","Tedarik Standartları",60,3,["E0"],"Limana Yedek Uç Belirle, sözleşme imzasında bir yedek kendi rıza zinciriyle rezerve edilir. 20 E ve 10 ET hazırlık, normal yük ve transit ayrı. Yedek sadece hala izinliyse işler."],
 ["ET0","ekonomi","ET","uzmanlik","Ticari Temsil",90,6,["E1"],"Ticaret Temsilcisi sivil gemisi, 120 M/75 A, 90 gün, 3 E/ay. Bilinen yabancı limana fiziksel varıştan sonra 25 Etki ile 360 günlük liman imtiyazı önerir: tek hat, ticaret anlaşması gerekmez, ev sahibi yük başına liman ücreti alır."],
 ["ET1","ekonomi","ET","zorunlu","Yerleşik Ticaret Heyeti",75,3,["ET0"],"200 M/8 E/ay heyet, imtiyazlı limanda gemiyi serbest bırakır. Ticaret Merkezi bir ortaktan aldığı malı kendi limanında depolar, öteki ortağa ayrı onayla yeniden satar. Kazanç yalnız teslim edilen yükün fiyat farkıdır."],
 ["ET2","ekonomi","ET","zorunlu","Galaktik Tedarik Ağı",105,6,["ET0"],"Kiraladığın limandan gereksinim ve kendi üretim fazlana göre üç aylık karşılıklı kargo öner. Miktarlar tarafların onayında sabitlenir, yükler normal konvoyla teslim edilir."],
 ["ET3","ekonomi","ET","istege","Ticaret Tahkimi",65,3,["ET0"],"Teslim Teminatı bir sözleşmede 30 ET depo, 6 ay. Gerçek kayıp halinde imzacılar arasındaki teminattan sabit pay çözülür. Savaş veya kaynak üretimi oluşturmaz."],
 ["ET4","ekonomi","ET","nihai","Galaktik Ticaret Birliği",300,18,["ET1","ET2"],"Aracı Merkez, 900 M/300 A/60 ET, 18 ay, 32 E/ay. Birlik Kur, Kapasite Açıkla, Hat Ayır. Üç imzacılı terminal ve yedek sözleşme hakları açılır."],
 ["EF0","ekonomi","EF","uzmanlik","Sanayi Finansmanı",90,6,["E1"],"Sanayi Takas Merkezi, 240 M/75 A ve 6 E/ay. Üretim Taahhüdü aynı anda bir gerçek gelecek üretim partisini alıcının seçtiği mal için ayırır. 12 ET imza, fiili çıktı ve konvoy gerekir."],
 ["EF1","ekonomi","EF","zorunlu","Yük Kaydırma",75,3,["EF0"],"Vardiyayı Değiştir tek kolonide onaylı sanayi binalarının bir bölümünün enerjisini 90 gün için rezerve eder. 40 E başlatma. Ayrılan enerji yoksa düşük öncelikli seçili üretim durur."],
 ["EF2","ekonomi","EF","zorunlu","Üretim Kalıbı",105,6,["EF0"],"360 M/120 A, 10 E/ay Modüler Döküm. Parti Seç, 90 günde M+E girdisini A veya TM'ye dönüştürür. Örnek 90 M/40 E → 22 A veya 36 TM. Aynı hat bir parti, çıktı tek kez."],
 ["EF3","ekonomi","EF","istege","Enerji Rezervleri",65,3,["EF0"],"180 M/55 A Akümülatör Sahası, 4 E/ay. Rezerve Et mevcut E'yi ana stoktan harcama dışı bölmeye koyar, ayda en çok 120. Çöz bir kez geri açar."],
 ["EF4","ekonomi","EF","nihai","Sanayi Konsorsiyumu",300,18,["EF1","EF2"],"1100 M/360 A/80 ET Ürün Merkezi, 18 ay, 40 E/ay. Üretim Programı, Öncelik Ata, Üretim Alımı Teklif Et. İki kendi merkezi ve rızalı yabancı merkez bir programda çalışabilir."],
 ["A0","askeri",0,"giris","Harekât Okulu",40,6,[],"Cephe İncele bilinen ikmal, hedef ve takviye takvimi önizlemesi. Okuma bedelsiz."],
 ["A1","askeri",0,"ortak","Sefer Depoları",60,3,["A0"],"220 M/80 A İkmal Deposu, 8 ay/7 E aylık. Yedek Kargo Ata bir cepheye 50 M/30 E yollar, teslim olmadan stok desteği yok."],
 ["AT0","askeri","AT","uzmanlik","Saldırı Doktrini",90,6,["A1"],"Öncü Grubu duruşu. Bir filoya 30 E/10 A hazırlık, sonraki yasal kuşatmada bedel karşılığı bombardıman ve iniş eşgüdümü."],
 ["AT1","askeri","AT","zorunlu","Kuşatma Gemisi",75,3,["AT0"],"170 A/170 M gövde, 150 gün/28 E+4 A aylık. Kuşatma Yükü, 40 E/12 A. Gezegendeki kalkan veya yörünge savunması arasında tek hedef, donanma ateşi sınırlı."],
 ["AT2","askeri","AT","zorunlu","Cephe Komuta Köprüsü",105,6,["AT0"],"340 M/180 A Komuta İskelesi, 10 ay/16 E. Harekâtı Zamanla en çok üç rızalı filoyu bilinen çıkış ve toplanma emrine bağlar, 40 ET/90 gün."],
 ["AT3","askeri","AT","istege","Hızlı Köprübaşı",65,3,["AT0"],"Meşru işgalden sonra Geçici Depo Aç, 100 M/40 E ve 10 E/ay, 90 gün. Yeni ikmal yalnız bu depo dost elindeyken oluşur."],
 ["AT4","askeri","AT","nihai","Yıldız Sefer Kuvveti",300,18,["AT1","AT2"],"Taarruz Titanı 1800 A/1200 M, isteğe bağlı 12 AE donanım, 24 ay/220 E+22 A aylık. Cepheyi Aç, Yarma Emri."],
 ["AK0","askeri","AK","uzmanlik","Bölgesel Savunma",90,6,["A1"],"260 M/130 A Bölge Kontrol İstasyonu, 10 ay/10 E. Savunma Çevresi Seç, kendi üç sisteminden bir savunma planı. 25 ET ve mevcut giriş hakları."],
 ["AK1","askeri","AK","zorunlu","Yıldız Topu",75,3,["AK0"],"İnşaat Gemisiyle 780 M/360 A, 16 ay, 36 E+4 A/ay. Mevziyi Kur / Destek Yetkisi, ev sistemi korunur, izinli destek 1 fiziksel sıçrama. 65 E+16 A/atış."],
 ["AK2","askeri","AK","zorunlu","Dağıtık Ateş Ağı",105,6,["AK0"],"400 M/140 A Ateş Rölesi, 12 ay/18 E. İkinci Halka Aç, bir röle + doğrudan izinli canlı gözlemle 2 fiziksel sıçrama. 95 E+22 A/atış."],
 ["AK3","askeri","AK","istege","Yedek Komutan",65,3,["AK0"],"240 M/110 A Yedek Komuta Gemisi, 120 gün/16 E. Çevreyi Devral 30 ET ile bir kapanan istasyonun bir bölgesel emrini 45 gün tutar. Ateş menzili artırmaz."],
 ["AK4","askeri","AK","nihai","Kale Şebekesi",300,18,["AK1","AK2"],"1000 M/480 A Kale Kumanda Merkezi, 20 ay/52 E. Müttefik Savunma Daveti, Siper Döngüsü, Öncelikli Hedef."],
 ["B0","bilim",0,"giris","Bilim Kurumları",40,6,[],"Araştırma Yetkilerini Gör özel alan ve gerekli kamusal teknolojileri ayırır. Salt okuma."],
 ["B1","bilim",0,"ortak","Deney Ağları",60,3,["B0"],"250 M/65 A Deney İstasyonu, 9 ay/6 E. Saha Deneyi Ata, mevcut Bilim Gemisi ile kendi sisteminde 30 gün/30 E ölçüm. İleri komutlar bu saha raporunu altyapı kontrolü olarak kullanabilir."],
 ["BB0","bilim","BB","uzmanlik","Boyutsal Fizik",90,6,["B1"],"Warp Drive araştırması 1.400 B + standart fizik II. Uygun filo sağ panelde Warp AÇIK/KAPALI ve hedef seçer. Navigasyon Merkezi 310 M/100 A, 10 ay/9 E. Enerji ve dayanıklılık aşağıda."],
 ["BB1","bilim","BB","zorunlu","Boyutsal Gözlem",75,3,["BB0"],"360 M/110 A Boyutsal Gözlem İstasyonu, 10 ay/12 E. Hedef Ölç kendi veya izinli gözlem alanında 15 gün/45 E. Geçerli ölçüm görünür iniş penceresi verir."],
 ["BB2","bilim","BB","zorunlu","Boyutsal Lojistik",105,6,["BB0"],"Boyutsal Sevkiyat: kendi limanından bildiğin ve izinli bir yabancı limana hat dışı tek yük. En çok 2 D, 12 gün/D. Bedel 30 E + yük ve mesafeyle artan E, yüklemede bir kez."],
 ["BB3","bilim","BB","istege","Warp Kalibrasyonu",65,3,["BB0"],"950 B + Warp Drive ile ileri ayar. Seyir Profili seçeneklerinden menzil 2,5 D veya enerji katsayısı %15 düşük. Komuta başına seçim, iki avantaj birlikte çalışmaz."],
 ["BB4","bilim","BB","nihai","Boyutsal Portal Gemisi",300,18,["BB1","BB2"],"Pahalı, tek kullanımlık Boyutsal Portal Gemisi iki bilinen sistem arasında 45 günde kalıcı ve iki yönlü bir portal açar. Portal herkese açıktır ve kapanmaz. Olağan erişim ve savaş kuralları geçerlidir."],
 ["BE0","bilim","BE","uzmanlik","Egzotik Fizik",90,6,["B1"],"Tekillik Laboratuvarı 430 M/150 A, 12 ay/14 E. 1.550 B ile Alan Ölç. Bir sistemde yasal fiziksel alan deney yerini rezerve eder, anında hasar yok."],
 ["BE1","bilim","BE","zorunlu","Egzotik Madde Döngüsü",75,3,["BE0"],"Depolama Kipi ve İleri Reaktör 450 M/170 A, 12 ay. Bir kip, 50 E/15 M başına bir alan yükü partiler. Stratejik ON'da 1 AE veya 1 N ek girdi siparişe göre."],
 ["BE2","bilim","BE","zorunlu","Saha Kırıcı",105,6,["BE0"],"1.850 B özel teknoloji, 320 A/200 M/120 gün deney gemisi, 30 E+4 A/ay. Alan Yayıcı Kur, 90 E ve bir yük, 20 gün. Bir sistemde kalkan toparlanması veya sensör açıklığı kiplerinden biri."],
 ["BE3","bilim","BE","istege","Egzotik Kalkan Hattı",65,3,["BE0"],"380 M/160 A alan perde tesisi, 9 ay/14 E. Perdeyi Dengele, 45 E, 60 gün süreyle bir şerit erişim yavaşlamasını veya düşman alanını hafifletir."],
 ["BE4","bilim","BE","nihai","Tekillik Kumandası",300,18,["BE1","BE2"],"1000 M/530 A/18 N veya AE merkez, 24 ay/48 E. Çöküntü Alanı Projele, Sığınak Projele, Yönlendir."],
 ["BS0","bilim","BS","uzmanlik","Sentetik Zekâ",90,6,["B1"],"340 M/120 A Montaj Tesisi, 12 ay/12 E. Montaj Başlat/Durdur, Hedef Nüfus. 110 M/35 A/45 E ve 90 gün/birim. Planet kapasitesi sınır."],
 ["BS1","bilim","BS","zorunlu","Uzaktan Drone Doktrini",75,3,["BS0"],"460 A/260 M, 180 gün/45 E+6 A/ay Drone Ana Gemisi. Drone Harekâtı, iki fiziksel sıçrama. En çok 6 yük, 40 E+8 A dağıtım, kayıp başına 6 M/4 A/5 E yenileme."],
 ["BS2","bilim","BS","zorunlu","Nanobot Bakım Zinciri",105,6,["BS0"],"280 A/240 M, 150 gün/22 E Nanobot Onarım Gemisi. Bakım Ata, en çok iki rızalı aynı sistem filosu. Ayda 100 gövde eşdeğeri, her 10 gövde için 8 E/3 M/2 A."],
 ["BS3","bilim","BS","istege","Sentetik Muhafız",65,3,["BS0"],"260 A/190 M, 135 gün/24 E+4 A aylık Sentetik Muhafız Gemisi. Filoyu/Gemiyi Koru bir hedef seçer, 6 savunma yükü, önleme başına 6 E/2 A."],
 ["BS4","bilim","BS","nihai","Kolektif Makine Bilinci",300,18,["BS1","BS2"],"Leviathan, Sentetik Evrim, Kolektif Bilinç Çekirdeği ve Makine Sürü Doktrini. Evrimi Başlat, Çekirdeğe Bağla, Konuşlandır, Sürü Harekâtını Planla. Bedeller aşağıda."],
 ["I0","insaat",0,"giris","Kamu İşleri",40,6,[],"İnşa Fizibilitesi sahibi, ulaşım, fiili enerji ve zaman tahminini İnşaat Gemisi panelinde gösterir. Salt okuma."],
 ["I1","insaat",0,"ortak","Modüler Yapı",60,3,["I0"],"200 M/65 A, 8 ay/5 E’lik Montaj İskelesi, Modül Taşı. Tek devredilemez parça 60 M/20 A, gerçek proje malzeme bedelinin bu kısmını karşılar. Taşıyıcı yoksa modül bekler."],
 ["IY0","insaat","IY","uzmanlik","Yörünge Yerleşimleri",90,6,["I1"],"Yörünge Etüdü, İnşaat Gemisi bilinen uygun gezegen çevresinde 30 gün/45 E. Yalnız aday etüt eder. Teknik plan normal t_habitat araştırmasını ayrıca ister."],
 ["IY1","insaat","IY","zorunlu","Yaşam Destek Modülü",75,3,["IY0"],"Habitat Kur. 540 M/180 A, 12 ay/14 E, 2 başlangıç nüfusu, 7 kapasite, mevcut bina limitine uyan 3 başlangıç slotu önerisi. Kurulum sonunda tek koloni."],
 ["IY2","insaat","IY","zorunlu","Yörünge İkmali",105,6,["IY0"],"Habitat varsa 280 M/100 A, 8 ay/8 E ile Tedarik Düğümü. Acil Stok Ayır, 60 E/40 Y veya tür uygun rezerv. Bağımsız depodan tek kullanım, malzeme oluşmaz."],
 ["IY3","insaat","IY","istege","Yaşam Dairesi",65,3,["IY0"],"300 M/100 A, 10 ay, 10 E/ay. Daireyi Kur var olan habitatın kapasitesini 7→10, işgücü yeteneği varsa slotu 3→4 açar. Sistem başına bir daire."],
 ["IY4","insaat","IY","nihai","Yörünge Uygarlığı",300,18,["IY1","IY2"],"1300 M/460 A, 22 ay, 42 E Yörünge Merkezi. Yerleşim Ağı Kur, Nüfus Nakli, Güvenli Mod."],
 ["IM0","insaat","IM","uzmanlik","Mega Endüstri",90,6,["I1"],"Zincir Proje Etüdü, yıldız/asteroit/tersane kaynaklarını haritalar. 80 E ve iki ayrı uygun inşa hedefi doğrulanır."],
 ["IM1","insaat","IM","zorunlu","Asteroit Haddehanesi",75,3,["IM0"],"680 M/240 A, 14 ay, 19 E/ay uzay yapısı. Hammadde veya Gövde kipini seç. Öneri 40 M/20 E için 12 A eşdeğeri proje parçası, tek teslim."],
 ["IM2","insaat","IM","zorunlu","Yıldız Kolektör Alanı",105,6,["IM0"],"900 M/380 A, 18 ay, 16 E bakım. Gücü Tahsis Et mevcut 48 E brütünden en çok 30'u görünür sabit kısıtla yerel projeye ayırır. Dağıtılmayan kaynak genel bütçeye girebilir."],
 ["IM3","insaat","IM","istege","Yörünge Gemi Havuzu",65,3,["IM0"],"540 M/240 A, 14 ay, 20 E. Mega Projeye Havuz Ayır standart tersanedeki bir uzun gövde işini gerçek ücretiyle alternatif yuvaya alır."],
 ["IM4","insaat","IM","nihai","Galaktik Sanayi Tezgâhı",300,18,["IM1","IM2"],"1.600 M/760 A, 26 ay/60 E, Mega Sözleşme Planla, Modül Tahsis Et, Kademeli Devreye Al."],
 ["D0","diplomasi",0,"giris","Diplomatik Kurumlar",40,6,[],"Pazarlık Çerçevesi, mevcut elçi ve müzakere penceresinde kimden hangi imzanın alınacağını gösterir. Salt okuma."],
 ["D1","diplomasi",0,"ortak","Elçilik Protokolü",60,3,["D0"],"Ortak Gündem Öner. Bir elçi, iki bilinen aktör, 12 ET ve 30 gün. İki ayrı katılım yanıtı, başvuru süresi."],
 ["DA0","diplomasi","DA","uzmanlik","Arabuluculuk",90,6,["D1"],"Masa Aç, bilinen iki çekişen taraf. 30 ET/60 gün hazırlık, elçi görevde. Statüko, esir/koloni tavizi ve transit için mevcut teklif maddeleri ortak sunulur."],
 ["DA1","diplomasi","DA","zorunlu","Karşılıklı Güvence",75,3,["DA0"],"Güvence Öner imzacı başına 30 ET veya yasal fiziksel depo, 6 ay. Gerçek ihlalde sonraki anlaşma koşulu doğar. Müdahil otomatik savaşa girmez."],
 ["DA2","diplomasi","DA","zorunlu","Barış Konferansı",105,6,["DA0"],"Konferans Salonu 360 M/115 A/10 E aylık. Taviz Topla, 50 ET/90 gün, en çok dört aktör ve bir cephe. Dondurma/statüko son kapıda gerçek durumla sınanır."],
 ["DA3","diplomasi","DA","istege","Ticari Normalleşme",65,3,["DA0"],"Geçiş Taahhüdü, 18 ET/45 gün. Rızalı iki tarafın ayrı transit ve ambargo maddeleri. Fiziksel teslimat başlarsa güvence aşaması etkin."],
 ["DA4","diplomasi","DA","nihai","Galaktik Barış Kongresi",300,18,["DA1","DA2"],"950 M/240 A/100 ET Kongre Merkezi, 16 ay/26 E. Kongre Çağır, Güvence Paketi Sun, Uygulamayı İzle."],
 ["DH0","diplomasi","DH","uzmanlik","Siyasi Hegemonya",90,6,["D1"],"Şartlı Ortaklık 25 ET ve 60 gün. Bir aktöre transit, pakt veya kaynak teslimi karşılığında açık siyasi taviz öner. Teklif kendi koşul kapısından geçer."],
 ["DH1","diplomasi","DH","zorunlu","Yaptırım Koalisyonu",75,3,["DH0"],"Yaptırım Taahhüdü, 40 ET/90 gün. Bilinen hedefe karşı rızalı müttefikler kendi ambargo politikasını değerlendirir. İmzacının halkası ayrılırsa kalanlar bağımsız."],
 ["DH2","diplomasi","DH","zorunlu","Ültimatom ve Gündem",105,6,["DH0"],"Ültimatom Sun, 55 ET/120 gün. Somut pakt ayrılığı, liman erişimi veya izin iptali talebi. Reddedilirse yalnız açık seçilmiş, daha önce yasal olarak onaylanmış araç yeniden teklif edilir."],
 ["DH3","diplomasi","DH","istege","Karşı Teşvik",65,3,["DH0"],"Rakip Pakete Yanıt, 20 ET ve eldeki doğrulanmış teklif teminatı. Yeni masada 60 gün boyunca transit veya teslim tercihi."],
 ["DH4","diplomasi","DH","nihai","Galaktik Güç Mutabakatı",300,18,["DH1","DH2"],"1.050 M/270 A/110 ET Misyon Merkezi, 18 ay/30 E. Blok Çağır, Yönümü Açıkla, Destek/Barış Paketi."],
 ["S0","istihbarat",0,"giris","İstihbarat Dairesi",40,6,[],"Bilgi Yaşını Gör olası gözlem, canlı tespit ve kamu bilgisini aynı listede ayırır. Salt okuma."],
 ["S1","istihbarat",0,"ortak","İstihbarat Hücreleri",60,3,["S0"],"210 M/70 A, 8 ay ve 5 E'lik Eğitim Bürosu. İnceleme Ata, 15 ET/60 gün, bir görünür hedefe mevcut ajan kaynağını bağlar. Ajan gözlem ve karşı istihbaratı aynı anda üstlenmez."],
 ["SH0","istihbarat","SH","uzmanlik","Hayalet Ağ",90,6,["S1"],"180 A/150 M/105 gün, 17 E aylık Sızma Gemisi. Sessiz Seyir AÇIK/KAPALI, 25 E açma, +8 E/ay. Hafif ve ayrı görevli filo."],
 ["SH1","istihbarat","SH","zorunlu","Gizli Gözetleme",75,3,["SH0"],"Dinleme Rölesi Bırak, Sızma Gemisi ve 110 M/40 A, 45 gün/6 E. Sahipsiz veya rızalı sabit bir düğümde bir canlı yerel kanalı sınırlı süre dinler."],
 ["SH2","istihbarat","SH","zorunlu","Sensör Mücadelesi",105,6,["SH0"],"360 M/140 A, 12 ay ve 15 E'lik izleme dizisi. Tarama Darbesi 65 E, 20 gün, dost haklı bir sistem çevresinde kısa tespit eşiği açar. Sinyal Bastır başka bir anda yasal çatışmada 75 E."],
 ["SH3","istihbarat","SH","istege","Düşük İmza Konvoy Koruması",65,3,["SH0"],"Sahte İz Çek Sızma Gemisiyle 45 E ve 10 M, 30 gün. Gerçek konvoydan uzakta süreli yanlış tehdit işareti. Yük, kimlik veya geçiş hakkı değişmez."],
 ["SH4","istihbarat","SH","nihai","Sessiz Koridor Ağı",300,18,["SH1","SH2"],"980 M/360 A/50 ET Ağ Merkezi, 18 ay ve 34 E. Sızma Koridoru Hazırla, Geçici Sinyal Boşluğu, Geri Çekilme İşareti."],
 ["SM0","istihbarat","SM","uzmanlik","Örtülü Müdahale",90,6,["S1"],"Operasyon Planla, 35 ET ve 60 gün. Oyun içi ajan rızalı olmayan hedefe mevcut istihbarat kurallarıyla ağ açar. Sonuç görünürlük ve kabul zincirinde."],
 ["SM1","istihbarat","SM","zorunlu","Fiziksel Sabotaj",75,3,["SM0"],"Tesisi Aksat, 55 ET/40 E/90 gün hazırlanma. Görülmüş liman, sensör, çekirdek veya üretim birimini en çok 45 gün devreden çıkarır."],
 ["SM2","istihbarat","SM","zorunlu","Sahte Fail",105,6,["SM0"],"Sahte Bayrak Araştırması, 65 ET/90 gün. Mekanik, mevcut sahte bayrak yolundaki tek küçük olaydan geniş, bir görünür fail varsayımı ve çelişki izi üretir."],
 ["SM3","istihbarat","SM","istege","Karşı Karşılaşma",65,3,["SM0"],"Ağı Soruştur 30 ET/30 gün. Önce kendi devletine bakan mevcut izleri birleştirir, sahte rapora yeni kanıt ekler. Yabancı kaynak listesi yok."],
 ["SM4","istihbarat","SM","nihai","Gölge Denge Operasyonu",300,18,["SM1","SM2"],"1050 M/290 A/90 ET Örtülü Ağ Kumandası, 18 ay/26 E. Eşzamanlı Operasyon, Kanıtı Açığa Çıkar, Ağı Geri Çek."]
].map(([id,tree,spec,kind,n,k,ay,req,d])=>({id,tree,spec:spec||null,kind,n,k,ay,req,d}));
/* [kimlik, iki ağaç, ad, K, ay, tasarım özeti]. İki yolun nihai gücü gerekir; iki yuvayı da kullanır. */
const CULTURE_SYNTHESES=[
 ["X01",["ekonomi","askeri"],"Sefer Tedarik Komutanlığı",360,24,"Rızalı Sefer Anlaşması, bir cephede gerçek yenileme partisi teslim edilince bir ikmal görevi açar. Komutanlık için 800 M/300 A, 16 ay, 34 E/ay."],
 ["X02",["ekonomi","bilim"],"Uygulamalı Araştırma Ortaklığı",360,24,"Prototip Ortaklığı üretim hakkı ve bilinen teknoloji için alıcı ve satıcının ayrı imzasıyla tek üretim örneği, pilot testi, son sipariş. Merkez 960 M/260 A, 18 ay, 29 E/ay."],
 ["X03",["ekonomi","insaat"],"Altyapı İmtiyazı",360,24,"Kurucu ve ev sahibi Tesis İmtiyazı imzalar. Bir İnşaat Gemisi gerçek bedelle kurar, mülkiyet ev sahibinde kalır ve işletme payı yalnız gerçek üretim/teslimden gelir."],
 ["X04",["ekonomi","diplomasi"],"Galaktik Tedarik Anayasası",360,24,"Tedarik Sözleşmesi iki aktörün evet dediği, ekonomik koşulları fiili teslime bağlayan bir mutabakat. Merkez 800 M/65 ET, 15 ay, 21 E/ay, müzakere 55 ET/90 gün."],
 ["X05",["ekonomi","istihbarat"],"Korunan Tedarik",360,24,"Hassas Sevkiyat sabit gerçek rotada manifestoyu mevcut yetkililere gösterir, dışarıya yalnız meşru sensör tespitinde kargo sınıfı. Merkez 780 M/240 A, 16 ay, 22 E/ay."],
 ["X06",["askeri","bilim"],"Deneysel Müşterek Donanma",360,24,"Sentez taslağı: rızalı müttefiklerin gerçek ikmal konvoyunu ortak harekât için ayırır; ikmal ancak teslimde hazırdır. Açılmış bir portalı olağan kuralla kullanabilir; kendisi portal açmaz."],
 ["X07",["askeri","insaat"],"Cephe Mimarisi",360,24,"Cephe İnşa Planı savaş bölgesinde İnşaat Gemileriyle iki iş ve bir gerçek yedek hat. Ana proje 1.100 M/460 A, 20 ay, 46 E/ay ve etkin süre 150 gün."],
 ["X08",["askeri","diplomasi"],"Garantör Kuvveti",360,24,"Garantör Çağır iki rızalı üçüncü tarafa kendi fiilen mevcut filolarıyla savunma veya barış güvence sözleşmesi sunar. Merkez 850 M/300 A, 18 ay, 26 E/ay. 60 ET + gerçek ikmal 180 gün."],
 ["X09",["askeri","istihbarat"],"Operasyonel Aldatma",360,24,"Gerçek Hedefi Ört, yasal bir harekât emrine en çok bir sahte tehdit ve bir gerçek takviye bağlar. Komuta tesisi 910 M/360 A, 18 ay, 36 E/ay. 120 E/55 ET ve 60 gün plan."],
 ["X10",["bilim","insaat"],"Uç Ortam Medeniyeti",360,24,"Uç Çevre Projesi doğal koloninin erişemediği çevrede yetkili bir fizik amaçlı tesis. 1.450 M/600 A/1.300 B, 24 ay, başlangıç 85 E/ay. Portal gerekiyorsa ayrı ve bedelli bir Portal Gemisi ister."],
 ["X11",["bilim","diplomasi"],"Galaktik Teknoloji Güvencesi",360,24,"Gözetimli Teknoloji Programı bir araştırma varlığının kabul, gözlem ve askıya alınma koşullarını yasal sözleşmeye bağlar. Merkez 900 M/400 B, 16 ay, 19 E, aktör başına 35 ET. Portal herkese açık kaldığından portala erişim sözleşme konusu olmaz."],
 ["X12",["bilim","istihbarat"],"İmza ve Karşı İmza",360,24,"İmza Penceresi Aç tek özel görevi, canlı yetkili tespit veya karşı tarama ile süreli olarak birleştirir. Proje 950 M/380 A/1.200 B, 18 ay, 39 E."],
 ["X13",["insaat","diplomasi"],"Müşterek Yerleşke",360,24,"Müşterek Yerleşke Antlaşması gerçek İnşaat Gemisi ile ev sahibi sistemde tesis, kullanım ve bakım paylarını ayırır. 930 M/360 A ve 40 E/ay, 20 ay, 55 ET/360 gün."],
 ["X14",["insaat","istihbarat"],"Dirençli Altyapı Ağı",360,24,"Yedek Düğümü Bağla bir görünür tesis ve ayrı yetkili yedek. 1.120 M/410 A, 20 ay, 42 E. Etkinleştirme 110 E/30 ET, 90 gün."],
 ["X15",["diplomasi","istihbarat"],"Gölge Konferansı",360,24,"Kanıt ve Taviz Masası bir gerçek diplomatik çağrı ile onun kararından ayrı tutulan örtülü bilgi kaynağı. Merkez 980 M/220 A, 18 ay, 27 E/ay."]
].map(([id,trees,n,k,ay,d])=>({id,tree:null,trees,spec:null,kind:'sentez',n,k,ay,req:[],d}));
const CULTURE_PART={ala:12}, CULTURE_MODULE={min:60,ala:20}, CULTURE_SURVEY={ene:45,days:30}, CULTURE_HABITAT_MONTHS=12;
/* Motor etkisi bağlı düğümler. Buraya yalnız çalışan etki eklenir. */
const CULTURE_LIVE={
 I0:'İnşa Fizibilitesi: yapı kataloğundaki i bilgisinde sahiplik, ulaşım, işletme enerjisi ve toplam süre görünür.',
 I1:'Montaj İskelesi (200 Mineral, 65 Alaşım, 8 ay, ayda 5 Enerji) kurulabilir. İskelede İnşaat Gemisine 60 Mineral ve 20 Alaşım karşılığı bir Modül yüklenir; Modül sonraki projenin aynı tutardaki malzemesini karşılar.',
 IY0:'Yörünge Etüdü: İnşaat Gemisi bilinen uygun gezegeni 30 günde ve 45 Enerjiyle etüt eder.',
 IY1:'Habitat Kur: etüt edilmiş gezegende İnşaat Gemisiyle 12 ayda habitat kurulur. Habitat bilgisi araştırması da gerekir.',
 /* KÜLTÜR-V3-AĞAÇLAR */
 E0:'Limanlarını, sözleşmelerini ve gelen yükleri tek listede gösterir. Tedarik Taslağı her kaynakta yerli üretim bedelini mevcut ithalatla karşılaştırır.',
 A0:'Cephe İncele: savaşta olduğun devletler, filolarının ikmal durumu ve yoldaki takviyelerin varış süresi.',
 B0:'Araştırma Yetkilerini Gör: özel alan araştırmaları ve kültür projelerinin istediği kamusal teknolojiler.',
 D0:'Galaktik Konsey kurma hakkı: bedel ödendiği anda açılır, benimsemenin bitmesi beklenmez; 350 Etki ve en az iki gönüllü üye yine gerekir. Pazarlık Çerçevesi: temas kurduğun her devletle hangi antlaşmanın kimin imzasını beklediği ve engeli.',
 S0:'Bilgi Yaşını Gör: canlı görüş, keşfedilmiş harita, istihbarat düzeyi ve kamu bilgisi ayrı ayrı.',
 E1:'Yedek Uç Belirle: bir sözleşmedeki kendi limanın kullanılamazsa sefer, seçtiğin ikinci limanından yapılır. 20 Enerji ve 10 Etki.',
 EF0:'Sanayi Takas Merkezi kurulabilir. Üretim Taahhüdü, gönderdiğin bir sözleşmenin sonraki partisi için aylık net üretimi ayırır. 12 Etki.',
 EF1:'Vardiyayı Değiştir: seçilen kolonide 90 gün boyunca sanayi enerjisi önce gelir. Enerji krizi çıkarsa o koloninin laboratuvarları durur ve enerji harcamaz. 40 Enerji.',
 EF2:'Modüler Döküm kurulabilir: 90 Mineral ve 40 Enerji, 90 günde 22 Alaşıma veya 36 Tüketim Malına dönüşür.',
 EF3:'Akümülatör Sahası kurulabilir: ayda en çok 120 Enerji harcama dışında tutulur ve bir kerede geri açılır.',
 IY2:'Habitatının sisteminde Tedarik Düğümü kurulabilir. Acil Stok Ayır, türünün tükettiği kaynaktan 40 birimi ayrı depoda tutar. 60 Enerji.',
 IY3:'Yaşam Dairesi kurulabilir: habitatın nüfus sınırı 5 yerine 10 olur ve bir yapı yuvası eklenir.',
 IM0:'Zincir Proje Etüdü: iki ayrı inşa hedefini doğrular. Haddehane, Kolektör ve Gemi Havuzu yalnız etüt edilmiş hedefe kurulur. 80 Enerji.',
 IM1:'Asteroit Haddehanesi kurulabilir: 40 Mineral ve 20 Enerji karşılığı, sonraki proje veya gemi 12 Alaşım ucuzlar.',
 IM2:'Yıldız Kolektör Alanı kurulabilir: ayda net 32 Enerji. En çok 30 Enerji yerel kültür komutlarına ayrılabilir.',
 IM3:'Yörünge Gemi Havuzu kurulabilir: bir ağır gemi siparişi tersane yuvasını boşaltıp havuzda üretilir.',
 A1:'İkmal Deposu kurulabilir. Yedek Kargo Ata, 50 Mineral ve 30 Enerjilik kargoyu cepheye yollar. Kargo ulaşınca o sistem filolarına ikmal verir.',
 AT0:'Öncü Grubu: 30 Enerji ve 10 Alaşım. Filonun sonraki kuşatmasında son garnizon kırılmadan ordu beklenir; 18 aylık bekleme sınırı kalkar.',
 AT2:'Komuta İskelesi kurulabilir. Harekâtı Zamanla, en çok üç filonu 90 gün içinde aynı güne buluşturur. 40 Etki.',
 AK0:'Bölge Kontrol İstasyonu kurulabilir. Savunma Çevresi Seç, istasyondaki boş filoları en çok üç sisteminin savunmasına bağlar. 25 Etki.',
 AK3:'Yedek Komuta Gemisi üretilebilir. Çevreyi Devral, düşen bir istasyonun savunma emrini 45 gün sürdürür. 30 Etki.',
 B1:'Deney İstasyonu kurulabilir. Saha Deneyi Ata, Bilim Gemisiyle 30 günde bir saha raporu hazırlar. 30 Enerji.',
 BE0:'Tekillik Laboratuvarı kurulabilir. Alan Ölç, raporu olan sistemde 1550 Bilim ister; ölçüm sürerken aylık bilim oraya gider.',
 BE1:'İleri Reaktör kurulabilir: 50 Enerji, 15 Mineral ve 1 Aether ya da Nulllit ile 30 günde bir alan yükü hazırlar.',
 BE2:'Saha Kırıcı araştırması 1850 Bilim. Bitince Deney Gemisi üretilir; Alan Yayıcı, bulunduğu sistemde düşman kolonilerinin kalkan toparlanmasını 20 gün keser.',
 BS0:'Sentetik Montaj Tesisi kurulabilir: 110 Mineral, 35 Alaşım ve 45 Enerji, 90 günde bir birim nüfus. Sentetik nüfus yiyecek yerine ayda 1,2 Enerji tüketir.',
 BS2:'Nanobot Onarım Gemisi üretilebilir. Bakım Ata, aynı sistemdeki en çok iki filoya ayda 100 gövde onarır. Her 10 gövde 8 Enerji, 3 Mineral ve 2 Alaşım.',
 S1:'Eğitim Bürosu kurulabilir. İnceleme Ata, boş bir ajanla gördüğün yabancı bir sistemin tesislerini 60 günde kaydeder. 15 Etki.',
 SM0:'Operasyon Planla: ajanının bulunduğu devlette 60 günde örtülü ağ açar. 35 Etki.',
 SM1:'Tesisi Aksat: ağın olan devletin bilinen bir limanını, tersanesini, sensörünü ya da uzay tesisini 90 gün hazırlıktan sonra 45 gün durdurur. 55 Etki ve 40 Enerji. Yakalanabilirsin.',
 AT1:'Kuşatma Gemisi üretilebilir. Kuşatma Yükü, sonraki ateşte gezegen kalkanına ya da bir yörünge savunmasına donanmanın ateşi kadar ek hasar verir. 40 Enerji ve 12 Alaşım.',
 AT3:'Geçici Depo Aç: kuşatma sürerken cephede 90 gün ikmal. 100 Mineral, 40 Enerji ve ayda 10 Enerji. Yedek kargoyla birlikte kullanılmaz.',
 AK1:'Yıldız Topu kurulabilir. Destek Yetkisi, bir sıçrama içindeki savunmanı 15 günlük hazırlıkla destekler. 65 Enerji ve 16 Alaşım.',
 AK2:'Ateş Rölesi kurulabilir; Yıldız Topu gerekir. Top, aradaki röle üzerinden iki sıçrama uzağa destek verir. 95 Enerji ve 22 Alaşım.',
 BS1:'Drone Ana Gemisi üretilebilir. Drone Harekâtı, en çok iki sıçrama uzaktaki bir düşman filosuna altı yük gönderir. 40 Enerji ve 8 Alaşım; düşen her yük sonraki harekâtta yenilenir.',
 BS3:'Sentetik Muhafız Gemisi üretilebilir. Koruduğu filoya gelen drone yüklerini ayda altıya kadar önler. Önleme başına 6 Enerji ve 2 Alaşım.',
 BB0:'Navigasyon Merkezi kurulabilir. Derin Uzay Sensörleri ve 1400 Bilim ile Warp Drive araştırılır; boştaki askerî ve bilim filoları hat dışından yakın bir sisteme uçar.',
 BB1:'Boyutsal Gözlem İstasyonu kurulabilir. Hedef Ölç, 15 günde hedefi ölçer; 60 gün boyunca canlı görüş olmadan da oraya warp başlatılır. 45 Enerji.',
 BB2:'Boyutsal Sevkiyat: tek seferlik kargo ya da hediye, hiperyol olmadan kendi limanından en çok 2 D uzaktaki bildiğin yabancı bir limana gider. Warp Drive ve Navigasyon Merkezi gerekir. En az 30 Enerji; yük ve mesafeyle artar.',
 BB3:'Warp kalibrasyonu 950 Bilim. Her seferde uzun menzil ya da düşük enerji profili seçilir; ikisi birlikte çalışmaz.',
 BB4:'Boyutsal Portal Gemisi üretilebilir (Warp Drive ve Navigasyon Merkezi gerekir). Gemi 45 günde bulunduğu sistemle bildiğin başka bir sistem arasında kalıcı portal açar ve bu işte harcanır. Mesafe sınırı yok. Portalı bütün devletler kullanabilir; filolar geçişi elle başlatır. Otomatik rota, konvoy ve rakip devlet kullanımı henüz yok.',
 BE3:'Alan Perdesi Tesisi kurulabilir. Perdeyi Dengele, 60 gün boyunca o sistemdeki kolonilerini düşman Alan Yayıcısına karşı korur. 45 Enerji.',
 D1:'Ortak Gündem: sen ve iki devlet saldırmazlık ya da ticaret anlaşmasını birlikte imzalar. İki devlet ayrı yanıt verir. 12 Etki ve bir elçi.',
 DA0:'Arabulucu Masası: bildiğin bir savaşın iki tarafına barış ya da statüko önerirsin. 30 Etki, 60 gün ve bir elçi.',
 DA1:'Güvence Öner: iki imzacı 30\'ar Etki yatırır. 6 ay içinde savaş açanın teminatı ötekine geçer.',
 DA2:'Konferans Salonu kurulabilir. Barış Konferansı, en çok dört devlet arasındaki savaşları birlikte bitirmeyi önerir. 50 Etki, 90 gün.',
 DA3:'Geçiş Taahhüdü: iki devlet arasında 360 günlük karşılıklı transit ya da ambargoların kalkması. 18 Etki, 45 gün.',
 DH0:'Şartlı Ortaklık: transit, ticaret anlaşması ya da kargo karşılığında siyasi bir hak istersin; teklif 60 gün açık kalır. 25 Etki.',
 DH1:'Yaptırım Taahhüdü: hedefe ambargo koyarsın, en çok dört müttefikin kendi ambargosuna ayrı karar verir. 40 Etki, 90 gün.',
 DH2:'Ültimatom: bir devletten ticaret anlaşmasını bozmasını, transit iznini geri almasını ya da sana transit vermesini istersin. 55 Etki, 120 gün.',
 ET0:'Ticaret Temsilcisi üretilebilir. Yabancı limanda 360 günlük imtiyaz alır: ticaret anlaşmanız olmasa da iki liman arasında sürekli sözleşme yaparsın. Ev sahibine yük başına liman ücreti ödersin. 25 Etki.',
 ET1:'Ticaret Merkezi: imtiyazlı limana heyet yerleşir (200 Mineral, ayda 8 Enerji, en çok iki). Bir ortaktan aldığın malı kendi limanında depolayıp öteki ortağa satarsın; ikisi ayrı onaylar, kazanç fiyat farkından gelir.',
 ET2:'Aylık Tedarik Öner: kira ortağıyla üç ay boyunca karşılıklı fiziksel kargo. Miktar, açık ve üretim fazlasına göre önerilir. Şirketler: yabancı bir sistemde sahibinin izniyle Şirket Madeni kur. İşletme ev sahibine imzalı Mineral payını verir; kalan mal yerel depodan gerçek ticaret konvoyuyla seçtiğin limanına, istersen kendiliğinden taşınır.',
 ET3:'Galaktik Banka: kendi limanında ayrı sermaye ve gerçek konvoyla mal kredisi. Ayrı Teslim Teminatı: iki taraf 30 Etki yatırır; kayıpta 10 Etki aktarılır. 6 ay.',
 SH0:'Sızma Gemisi üretilebilir. Sessiz Seyir açıkken filo, rakibin sensör ağına iki sıçramadan yakın değilse görünmez. 25 Enerji, ayda 8 Enerji.',
 SH1:'Dinleme Rölesi: Sızma Gemisi sahipsiz ya da müttefik bir sisteme bırakır; 45 gün boyunca oradan geçen yabancı filoları tarihiyle yazar. 110 Mineral, 40 Alaşım, ayda 6 Enerji.',
 SH2:'İzleme Dizisi kurulabilir. Tarama Darbesi 20 gün boyunca sessiz filoları bir sıçrama daha uzaktan yakalar; Sinyal Bastır savaştığın devletin yakalama menzilini bir azaltır.',
 SM2:'Fail Hipotezi: tuttuğun bir sahte bayrak izini yayarsın; o iki devleti tanıyan herkesin suçlanana ilişkisi 90 gün 8 düşer. İz çürürse ilişkiler geri gelir. 65 Etki.',
 SM3:'Ağı Soruştur: 30 günde sana karşı yapılmış en eski çözülmemiş operasyonun failini bulur, sahte kanıtlı kaydı işaretler. 30 Etki.'
};
/* Kilitli düğüm nedeni. Kilitli düğüm satın alınamaz; bağımlısı da açılmaz. */
const CULTURE_LOCKED=(()=>{
 const out={},put=(why,...ids)=>{for(const id of ids)out[id]=why;};
 put('Rakip devletler henüz kültür teklifi vermiyor; yanıtlanacak teyitli rakip paket yok','DH3');
 put('Konvoya saldıranlar hedef seçerken sahte işareti okumuyor; işaretin etkisi olmazdı','SH3');
 put('Nihai güçler sonraki fazda','ET4','EF4','AT4','AK4','BE4','BS4','IY4','IM4','DA4','DH4','SH4','SM4');
 put('Sentezler sonraki fazda',...Array.from({length:15},(_,i)=>'X'+String(i+1).padStart(2,'0')));
 return out;
})();
/* Özel materyal kapalı dünyada alternatif bedel onaylı değil */
const CULTURE_STRATEGIC=['BE1','BE2','BE3'];   /* BE3 yalnız BE2 alanına karşı korur */
function cultureLockText(id){
 if(CULTURE_LOCKED[id])return CULTURE_LOCKED[id];
 return CULTURE_STRATEGIC.includes(id)&&G.cfg?.strategic!==true?'Özel materyaller bu galakside kapalı; başka bedel onaylanmadı':'';
}
function cultureAvailable(id){ return Object.hasOwn(CULTURE_LIVE,id)&&!cultureLockText(id); }

/* Katalog doğrulayıcı: kimlik, tür, bedel, eksik önkoşul, çakışma ve döngü. Boş dizi = geçerli. */
function cultureCatalogIssues(nodes,syntheses=[]){
 const out=[],by=new Map(),all=[...nodes,...syntheses];
 for(const x of all){
  if(!x||typeof x.id!=='string'||!/^[A-Z]{1,2}\d{1,2}$/.test(x.id)){out.push('kimlik:'+String(x&&x.id));continue;}
  if(by.has(x.id))out.push('çift kimlik:'+x.id);
  by.set(x.id,x);
  if(!Object.hasOwn(CULTURE_KINDS,x.kind))out.push('tür:'+x.id);
  if(typeof x.n!=='string'||!x.n)out.push('ad:'+x.id);
  if(!Number.isSafeInteger(x.k)||x.k<=0||!Number.isSafeInteger(x.ay)||x.ay<=0)out.push('bedel:'+x.id);
  if(x.kind==='sentez'){
   if(!Array.isArray(x.trees)||x.trees.length!==2||x.trees[0]===x.trees[1]||x.trees.some(t=>!Object.hasOwn(CULTURE_TREES,t)))out.push('sentez yolları:'+x.id);
  }else{
   if(!Object.hasOwn(CULTURE_TREES,x.tree))out.push('ağaç:'+x.id);
   if(x.spec!==null&&!Object.hasOwn(CULTURE_SPECS,x.spec))out.push('uzmanlaşma:'+x.id);
   if((x.spec===null)!==(x.kind==='giris'||x.kind==='ortak'))out.push('tür / uzmanlaşma çakışması:'+x.id);
  }
  if(!Array.isArray(x.req)||new Set(x.req).size!==x.req.length)out.push('önkoşul listesi:'+x.id);
 }
 const pairs=new Set(),roots=new Map();
 for(const x of syntheses)if(Array.isArray(x.trees)){const key=[...x.trees].sort().join('+');if(pairs.has(key))out.push('çift sentez:'+key);pairs.add(key);}
 for(const x of nodes){
  if(x.kind==='giris'||x.kind==='uzmanlik'){const key=x.kind==='giris'?x.tree:x.spec;if(roots.has(key))out.push('çift kök:'+key);roots.set(key,x.id);}
  for(const r of Array.isArray(x.req)?x.req:[]){
   const y=by.get(r);
   if(!y)out.push('eksik önkoşul:'+x.id+'<'+r);
   else if(y.tree!==x.tree||y.spec!==null&&y.spec!==x.spec)out.push('ulaşılamaz önkoşul:'+x.id+'<'+r);
  }
 }
 const mark=new Map();
 const cyclic=id=>{if(mark.get(id)===2)return false;if(mark.get(id)===1)return true;mark.set(id,1);const x=by.get(id),bad=!!x&&Array.isArray(x.req)&&x.req.some(cyclic);mark.set(id,2);return bad;};
 for(const id of by.keys())if(cyclic(id))out.push('döngü:'+id);
 return out;
}
const CULTURE_ISSUES=cultureCatalogIssues(CULTURE_NODES,CULTURE_SYNTHESES);
const CULTURE_BY_ID=new Map([...CULTURE_NODES,...CULTURE_SYNTHESES].map(x=>[x.id,x]));
const CULTURE_LIVE_IDS=CULTURE_NODES.filter(x=>Object.hasOwn(CULTURE_LIVE,x.id)).map(x=>x.id);
const CULTURE_EMPTY=Object.freeze({v:1,k:0,in:0,out:0,rev:0,grow:0,done:Object.freeze([]),jobs:Object.freeze([]),told:Object.freeze([]),own:Object.freeze({}),sites:Object.freeze([]),work:Object.freeze([])});
const CULTURE_GROWTH=[2,5,10], CULTURE_GROWTH_K=8;

/* KÜLTÜR-V3-KALİTE.2A: başlangıçta seçilen puan çarpanı. Yalnız 1'den farklıysa cfg.cultureMul olarak yazılır. Bütün puan gelirine (aylık,
   Medeniyet büyümesi, olay ödülü) aynı yerde uygulanır; bedel ve süre okumaz. Çarpanlar çeyreğin katı olduğundan toplam ikili sayıda kesindir. */
const CULTURE_MULS=[.25,.5,1,1.5,2,3,5];
function cultureMulOf(cfg){ return cfg?.culture===true&&CULTURE_MULS.includes(cfg.cultureMul)?cfg.cultureMul:1; }
const cultureNum=v=>String(v).replace('.',',');
function cultureOn(){ return G.cfg?.culture===true&&!CULTURE_ISSUES.length; }
function cultureActor(e){ return cultureOn()&&!!e&&!e.dead&&!e.wild&&!e.crisisSide; }
function cultureView(e){ return e?.culture||CULTURE_EMPTY; }        // salt okunur; devlete alan yazmaz
function cultureState(e){ return e.culture||(e.culture={v:1,k:0,in:0,out:0,rev:0,grow:0,done:[],jobs:[],told:[],own:{},sites:[],work:[]}); }
function cultureHas(e,id){ return cultureOn()&&cultureView(e).done.includes(id); }
function cultureTick0(day=G.day){ return Math.floor(day*2+1e-9); }    // yarım gün
/* Ödenmiş (benimsenen / benimsenmiş) düğümlerden türetilen kalıcı seçimler */
function culturePaths(e){
 const st=cultureView(e),trees=[],specs={};
 for(const id of [...st.done,...st.jobs.map(j=>j.id)]){
  const x=CULTURE_BY_ID.get(id);if(!x||!x.tree)continue;
  if(!trees.includes(x.tree))trees.push(x.tree);
  if(x.spec)specs[x.tree]=x.spec;
 }
 return {trees,specs};
}
/* Kalıcı seçim kuralı: en çok iki ana yol, yolda bir uzmanlaşma. Satın alma (host, misafir) ve kayıt doğrulaması aynı işlevi okur.
   Ödenen düğüm benimseme sürerken de sayılır; sentez iki yolunu da sayar, yeni yol ya da uzmanlaşma açmaz. */
function culturePickIssue(list){
 const trees=new Set(),specs=new Map();
 for(const x of list){
  for(const t of x.trees||[x.tree])trees.add(t);
  if(x.spec){if(specs.has(x.tree)&&specs.get(x.tree)!==x.spec)return 'spec';specs.set(x.tree,x.spec);}
 }
 return trees.size>2?'path':null;
}
function culturePaid(st){ return [...st.done,...st.jobs.map(j=>j.id)].map(id=>CULTURE_BY_ID.get(id)); }
function cultureSummit(e,tree){ const st=cultureView(e);return st.done.some(id=>{const x=CULTURE_BY_ID.get(id);return x?.tree===tree&&x.kind==='nihai';}); }

/* ---- gelir ---- */
function cultureCapital(e,c){ return c.s===e.home&&e.colonies.find(x=>x.s===e.home)===c; }
function cultureMatureAt(e,c){
 const col=G.sys[c.s]?.planets[c.p]?.col;
 if(!col||!(col.pop>=3)||!(col.stab>=40))return false;
 const since=cultureView(e).own[c.s+':'+c.p];
 return cultureCapital(e,c)||since!==undefined&&G.day-since>=360-1e-9;
}
function cultureMature(e){
 let n=0,pop=0;
 for(const c of e.colonies)if(cultureMatureAt(e,c)){n++;pop+=G.sys[c.s].planets[c.p].col.pop;}
 return {n,pop};
}
function cultureIncome(e){
 const m=cultureMature(e);
 if(!cultureActor(e)||!m.n)return {total:0,base:0,colonies:0,population:0,n:m.n,pop:m.pop};
 const colonies=Math.min(4,Math.floor(1.4*Math.sqrt(m.n))),population=Math.min(4,Math.floor(Math.sqrt(m.pop)/2));
 return {total:(4+colonies+population)*cultureMulOf(G.cfg),base:4,colonies,population,n:m.n,pop:m.pop};
}
/* Ay sonu: egemenlik tarihleri, sabit gelir ve Medeniyet büyümesi. AI turundan hemen önce, devlet sırasıyla. */
function cultureMonth(){
 if(!cultureOn())return;
 cultureOffSweep();
 for(const e of G.emps){
  if(!cultureActor(e))continue;
  const st=cultureState(e),own={};
  for(const c of e.colonies){const key=c.s+':'+c.p;own[key]=st.own[key]??Math.floor(G.day);}
  st.own=own;
  const mul=cultureMulOf(G.cfg),inc=cultureIncome(e);let add=inc.total;
  if(st.grow<CULTURE_GROWTH.length&&inc.n>=CULTURE_GROWTH[st.grow]){add+=CULTURE_GROWTH_K*mul;st.grow++;}
  add+=cultureAwardPay(e,st)*mul;
  st.k+=add;st.in+=add;
  if(st.ops)cultureOpsMonth(e,st);
 }
}

/* ---- satın alma: tek yetkili yol ---- */
function cultureQuote(e,id){
 const x=CULTURE_BY_ID.get(id),st=cultureView(e),blockers=[],no=(code,why)=>blockers.push({code,why});
 if(!cultureOn())return {ok:false,id,blockers:[{code:'off',why:'Kültür ve Medeniyet bu galakside kapalı'}]};
 if(!x)return {ok:false,id,blockers:[{code:'unknown',why:'Kültür düğümü bulunamadı'}]};
 const q={ok:false,id,rev:st.rev,k:x.k,ay:x.ay,blockers};
 if(!cultureActor(e))no('actor','Bu devlet kültür seçemez');
 if(st.done.includes(id)){no('done','Benimsendi');return q;}
 if(st.jobs.some(j=>j.id===id)){no('adopting','Benimseniyor');return q;}
 const {trees,specs}=culturePaths(e),shut=culturePickIssue([...culturePaid(st),x]);
 if(shut==='path')no('path','Kalıcı kapalı: '+(x.kind==='sentez'?'seçtiğin ana yollar bu sentezi oluşturmuyor':'iki ana yolun '+trees.map(t=>CULTURE_TREES[t].n).join(' ve ')));
 if(shut==='spec')no('spec','Kalıcı kapalı: bu yolda '+CULTURE_SPECS[specs[x.tree]]+' uzmanlaşması seçildi');
 if(!cultureAvailable(id))no('unavailable','Hazır değil: '+(cultureLockText(id)||'henüz uygulanmadı'));
 if(x.kind==='sentez'){
  for(const t of x.trees)if(!cultureSummit(e,t))no('req','Gerekli: '+CULTURE_TREES[t].n+' yolunun nihai gücü');
  if(st.jobs.length)no('slot','İki benimseme yuvası da boş olmalı');
 }else{
  for(const r of x.req)if(!st.done.includes(r))no('req','Gerekli: '+CULTURE_BY_ID.get(r).n);
  if(st.jobs.some(j=>{const y=CULTURE_BY_ID.get(j.id);return y.tree===x.tree||y.kind==='sentez';}))no('slot','Bu yolda başka bir düğüm benimseniyor');
 }
 if(st.k<x.k)no('k',cultureNum(x.k-st.k)+' kültür puanı eksik');
 q.ok=!blockers.length;return q;
}
function cultureAdopt(e,id,rev){
 const q=cultureQuote(e,id);
 if(!q.ok)return {ok:false,code:q.blockers[0].code,why:q.blockers[0].why};
 if(rev!==undefined&&rev!==q.rev)return {ok:false,code:'stale',why:'Kültür durumu değişti; seçimi yeniden onayla'};
 const st=cultureState(e),start=cultureTick0();
 st.k-=q.k;st.out+=q.k;st.jobs.push({id,start,due:start+60*q.ay});st.rev++;
 return {ok:true,id,k:q.k,ay:q.ay};
}
/* Gün adımı: biten benimsemeler (devlet, bitiş, düğüm sırası) ve yerinde kültür işleri. İşi olmayan devlet yalnız iki uzunluk okur. */
function cultureTick(dt){
 if(!cultureOn())return;
 const now=cultureTick0();
 for(const f of G.fleets){if(f.warpT<=G.day)delete f.warpT;if(f.droT<=G.day)delete f.droT;}
 for(const e of G.emps){
  const st=e.culture;if(!st||!st.jobs.length&&!st.work.length&&!st.ops)continue;
  if(e.dead){
   const archives=[];
   for(const w of st.ops||[]){
    if(w.t==='banka')archives.push(w);
    else if(w.t==='sirket'&&w.prod){
     if(w.st<3||cultureFirmOnSite(w))cultureFirmClose(e,w,'elenme');
     if(w.left>dt&&(w.prod.lost||w.sv?.air)){w.left-=dt;archives.push(w);}
    }else{if(w.t==='sirket')cultureFirmInvalidate();CULTURE_JOBS[w.t].free?.(e,w);}
   }
   st.work=[];if(archives.length)st.ops=archives;else delete st.ops;continue;}   // ödenmiş seçim kalır; silinirse puan muhasebesi bozulur ve kayıt yüklenmez
  if(st.jobs.some(j=>j.due<=now)){
   const ready=st.jobs.filter(j=>j.due<=now).sort((a,b)=>a.due-b.due||(a.id<b.id?-1:1));
   st.jobs=st.jobs.filter(j=>j.due>now);
   for(const j of ready){st.done.push(j.id);st.rev++;cultureNote(e,'culture-finished:'+e.id+':'+j.id,'Benimsendi: '+CULTURE_BY_ID.get(j.id).n,CULTURE_LIVE[j.id]||'');}
  }
  if(st.work.length)cultureWorkTick(e,st,dt);
  if(st.ops)cultureOpsTick(e,st,dt);
 }
}
/* Yalnız sahibine bildirim. MP host'unda uzak insan için mp-core sarmalar. */
function cultureNote(e,key,title,sub){
 if(e===G.p&&!e.ai&&typeof UI!=='undefined'&&UI.notify)UI.notify({kind:'kultur',data:key.split(':')[2]||'',key,ico:'❂',cls:'sci',title,sub});
 return title;
}

/* ---- İnşaat dilimi: I0 fizibilite ---- */
function cultureFeasibility(e,f,sys,key,path){
 if(!cultureHas(e,'I0')||!STRUCTS[key])return '';
 const S=STRUCTS[key],days=Math.round(S.ay*30/(1+(e.mods.buildMul||0))),from=f.mv?f.mv.to:f.sys;
 const eta=from===sys.id?0:RemoteConstruction.eta(e,f,sys.id,from),energy=S.g?.ene||0;
 return 'Fizibilite: '+(sys.owner===e.id?'kendi sistemin':'sahipsiz sistem')+' · ulaşım '+(eta===null?'bilinmiyor':'~'+Math.ceil(eta)+' gün ('+path.length+' atlama)')+
  ' · '+(energy?'enerji ayda '+(energy>0?'+':'−')+Math.abs(energy):'işletme enerjisi yok')+' · inşaat '+days+' gün'+(eta===null?'':' · toplam ~'+Math.ceil(eta+days)+' gün');
}

/* ---- I1: Montaj İskelesi ve Modül ---- */
function cultureStructIssue(e,id){
 if(!cultureOn())return 'Kültür ve Medeniyet bu galakside kapalı';
 return cultureHas(e,id)?null:'Gereken kültür: '+CULTURE_BY_ID.get(id).n;
}
function cultureModuleShip(f,loaded){ return f?.ships.find(sh=>sh.c==='ins'&&(loaded?sh.mod!==undefined:sh.mod===undefined)); }
function cultureModuleIssue(e,f){
 if(!cultureHas(e,'I1'))return 'Gereken kültür: '+CULTURE_BY_ID.get('I1').n;
 if(!f||f.e!==e.id||!G.fleets.includes(f)||!f.ships.some(sh=>sh.c==='ins'))return 'İnşaat Gemisi gerekli';
 if(f.mv||f.path.length||f.combat||f.building!==undefined)return 'Gemi iskelede ve boşta olmalı';
 const sys=G.sys[f.sys];
 if(sys?.built?.montaj_iskelesi!==e.id||sys.owner>=0&&sys.owner!==e.id)return 'Bu sistemde çalışan Montaj İskelen yok';
 if(sys.cr>0)return 'Yörüngede çatışma sürüyor';
 if(!cultureModuleShip(f,false))return 'Modül zaten yüklü';
 const r=missingStock(e,CULTURE_MODULE);
 return r?RES[r].n+' yetersiz':null;
}
function cultureModuleLoad(e,f){
 const why=cultureModuleIssue(e,f);if(why)return {ok:false,why};
 culturePay(e,CULTURE_MODULE,'Modül üretimi',f.sys);
 cultureModuleShip(f,false).mod=1;
 return {ok:true};
}
function culturePay(e,cost,label,sys){
 const pay=()=>{for(const r in cost)e.res[r]-=cost[r];};
 if(typeof EconomyLedger!=='undefined')EconomyLedger.observe(label,'building',pay,{system:sys});else pay();
}
/* Modül taşıyan filo ile malzeme bedeli */
function cultureProjectCost(cost,f){
 if(!cultureOn()||!cultureModuleShip(f,true))return cost;
 const out={...cost},part=cultureModuleShip(f,true).mod===2?CULTURE_PART:CULTURE_MODULE;for(const r in part)if(out[r])out[r]=Math.max(0,out[r]-part[r]);
 return out;
}
function cultureModuleUse(f){ if(cultureOn()){const sh=cultureModuleShip(f,true);if(sh)delete sh.mod;} }

/* ---- IY0 / IY1: yerinde etüt ve habitat işi ---- */
function cultureBuilder(e,sid){
 return G.fleets.find(f=>f.e===e.id&&f.sys===sid&&!f.mv&&!f.path.length&&!f.combat&&f.building===undefined&&f.ships.some(sh=>sh.c==='ins'&&sh.busy===undefined));
}
function cultureWorkAt(e,sid){ return cultureOn()?cultureView(e).work.find(w=>w.s===sid):undefined; }
function cultureSurveyed(e,sys,pl){ return cultureView(e).sites.includes(sys.id+':'+pl.i); }
function cultureOnSiteIssue(e,sys){
 if(cultureWorkAt(e,sys.id))return 'Bu sistemde etüt veya habitat işi sürüyor';
 if(sys.cr>0)return 'Yörüngede çatışma sürüyor';
 return cultureBuilder(e,sys.id)?null:'Sistemde boşta bir İnşaat Gemisi gerekli';
}
function cultureSurveyIssue(e,sys,pl){
 if(!cultureHas(e,'IY0'))return 'Gereken kültür: '+CULTURE_BY_ID.get('IY0').n;
 if(!sys||!pl||!RemoteConstruction.known(e,sys)||!sys.surv.includes(e.id))return 'Gezegen taranmadı';
 if(!habitatSiteOk(e,sys,pl))return 'Bu gezegen habitat için uygun değil';
 if(cultureSurveyed(e,sys,pl))return 'Etüt tamamlandı';
 const site=cultureOnSiteIssue(e,sys);if(site)return site;
 return e.res.ene<CULTURE_SURVEY.ene?'Enerji yetersiz':null;
}
function cultureSurvey(e,sys,pl){
 const why=cultureSurveyIssue(e,sys,pl);if(why)return {ok:false,why};
 culturePay(e,{ene:CULTURE_SURVEY.ene},'Yörünge Etüdü',sys.id);
 cultureState(e).work.push({t:'etut',s:sys.id,p:pl.i,left:CULTURE_SURVEY.days,tot:CULTURE_SURVEY.days});
 return {ok:true};
}
function cultureHabitatCost(e,sys){ return cultureProjectCost(BUILDINGS.habitat.c,cultureBuilder(e,sys.id)); }
function cultureHabitatIssue(e,sys,pl){
 if(!e?.techs?.t_habitat)return 'Gereken araştırma: '+TECHS.t_habitat.n;
 const access=habitatAccess(e);if(!access.ok)return 'Yeni habitat: '+access.why;
 if(!cultureSurveyed(e,sys,pl))return 'Önce Yörünge Etüdü gerekli';
 if(!habitatSiteOk(e,sys,pl))return 'Bu gezegen habitat için uygun değil';
 const site=cultureOnSiteIssue(e,sys);if(site)return site;
 const r=missingStock(e,cultureHabitatCost(e,sys));
 return r?RES[r].n+' yetersiz':null;
}
function cultureHabitat(e,sys,pl){
 const why=cultureHabitatIssue(e,sys,pl);if(why)return {ok:false,why};
 const f=cultureBuilder(e,sys.id),cost=cultureHabitatCost(e,sys),days=Math.round(CULTURE_HABITAT_MONTHS*30/(1+(e.mods.buildMul||0)));
 culturePay(e,cost,'Habitat inşaatı',sys.id);cultureModuleUse(f);
 cultureState(e).work.push({t:'habitat',s:sys.id,p:pl.i,left:days,tot:days});
 return {ok:true};
}
/* İş yalnız yörüngede boşta bir İnşaat Gemisi varken ilerler. Gezegen dolarsa iş kapanır, bedel iade edilmez. */
function cultureWorkTick(e,st,dt){
 for(const w of st.work.slice()){
  const sys=G.sys[w.s],pl=sys.planets[w.p],close=()=>{st.work=st.work.filter(x=>x!==w);};
  if(pl.owner>=0||pl.col||pl.shattered){close();cultureNote(e,'culture-work:'+e.id+':'+w.s+':'+G.day,pl.name+': '+(w.t==='etut'?'etüt':'habitat işi')+' kapandı','Gezegen artık boş değil. Bedel iade edilmez.');continue;}
  if(sys.cr>0||!cultureBuilder(e,w.s))continue;
  w.left-=dt;if(w.left>0)continue;
  close();
  if(w.t==='etut'){st.sites.push(w.s+':'+w.p);if(st.sites.length>256)st.sites.shift();cultureNote(e,'culture-work:'+e.id+':'+w.s+':'+G.day,'Etüt tamamlandı: '+pl.name,sys.name);continue;}
  if(!habitatSiteOk(e,sys,pl)){cultureNote(e,'culture-work:'+e.id+':'+w.s+':'+G.day,pl.name+': habitat kurulamadı','Sistem başka bir devletin yönetiminde. Bedel iade edilmez.');continue;}
  st.sites=st.sites.filter(k=>k!==w.s+':'+w.p);
  placeHabitat(e,sys,pl);
  cultureNote(e,'culture-work:'+e.id+':'+w.s+':'+G.day,'Habitat kuruldu: '+pl.name,sys.name);
 }
}

/* ---- kayıt zarfı ---- */
function cultureEnvelopeIssue(d){
 const on=d.cfg.culture;
 if(on!==undefined&&typeof on!=='boolean')return 'cfg.culture';
 if(d.cfg.cultureMul!==undefined&&(on!==true||!CULTURE_MULS.includes(d.cfg.cultureMul)))return 'cfg.cultureMul';
 const gate=culturePortalEnvelopeIssue(d,on===true);if(gate)return gate;
 for(const f of d.fl)for(const sh of f.ships||[])if(sh&&sh.mod!==undefined&&(on!==true||sh.mod!==1&&sh.mod!==2||sh.c!=='ins'))return 'fl.ships.mod';
 for(const f of d.fl)if((f.mv?.warp!==undefined&&(on!==true||!(f.mv.warp>0&&f.mv.warp<=120)||!(f.mv.t>=0)||!d.sys[f.mv.from]||!d.sys[f.mv.to]))||f.warpT!==undefined&&(on!==true||!Number.isFinite(f.warpT))||f.droT!==undefined&&(on!==true||!Number.isFinite(f.droT))||f.droK!==undefined&&(on!==true||!(Number.isInteger(f.droK)&&f.droK>0&&f.droK<=6)))return 'fl.culture';
 for(const s of d.sys)for(const q of s.q||[])if(q&&q.havuz!==undefined&&(on!==true||q.havuz!==true))return 'sys.q.havuz';
 for(const s of d.sys)if(s.co!==undefined&&(on!==true||!s.co||typeof s.co!=='object'||!Object.keys(s.co).length||Object.entries(s.co).some(([k,v])=>!cultureOffKey(k)||!Number.isFinite(v)||v<0)))return 'sys.co';
 for(const s of d.sys)for(const p of s.p||[])if(p.col?.syn!==undefined&&(on!==true||!(Number.isSafeInteger(p.col.syn)&&p.col.syn>0)))return 'sys.p.col.syn';
 const int=v=>Number.isSafeInteger(v)&&v>=0,point=cultureMulOf(d.cfg)===1?int:v=>int(v*4),ids=list=>Array.isArray(list)&&new Set(list).size===list.length&&list.every(id=>CULTURE_BY_ID.has(id));
 let firmSites;
 for(const e of d.emps){
  const c=e.culture,at='emps['+e.id+'].culture';if(c===undefined)continue;
  if(on!==true||!c||typeof c!=='object'||c.v!==1)return at;
  if(![c.k,c.in].every(point)||![c.out,c.rev,c.grow].every(int)||c.k!==c.in-c.out||c.grow>CULTURE_GROWTH.length)return at+'.k';
  if(!ids(c.done)||!ids(c.told))return at+'.done';
  if(!Array.isArray(c.jobs)||c.jobs.length>2||!ids(c.jobs.map(j=>j?.id))||c.jobs.some(j=>c.done.includes(j.id)||!int(j.start)||j.due!==j.start+60*CULTURE_BY_ID.get(j.id).ay))return at+'.jobs';
  const paid=culturePaid(c),adopting=paid.slice(c.done.length);
  if(adopting.length===2&&(adopting.some(x=>x.kind==='sentez')||adopting[0].tree===adopting[1].tree))return at+'.jobs';
  if(paid.reduce((n,x)=>n+x.k,0)!==c.out)return at+'.out';
  const shut=culturePickIssue(paid);if(shut)return at+'.'+shut;
  for(const x of paid){
   if(!Object.hasOwn(CULTURE_LIVE,x.id)||CULTURE_LOCKED[x.id]||CULTURE_STRATEGIC.includes(x.id)&&d.cfg.strategic!==true)return at+'.locked';
   if(x.req.some(r=>!c.done.includes(r))||x.trees&&x.trees.some(t=>!c.done.some(id=>{const y=CULTURE_BY_ID.get(id);return y.tree===t&&y.kind==='nihai';})))return at+'.req';
  }
  const site=k=>{const m=typeof k==='string'&&/^(\d+):(\d+)$/.exec(k);return !!m&&!!d.sys[+m[1]]?.p[+m[2]];};
  if(!c.own||typeof c.own!=='object'||Array.isArray(c.own)||!Object.entries(c.own).every(([k,v])=>site(k)&&int(v)))return at+'.own';
  if(!Array.isArray(c.sites)||c.sites.length>256||!c.sites.every(site))return at+'.sites';
  if(!Array.isArray(c.work)||c.work.length>256||c.work.some(w=>!w||!['etut','habitat'].includes(w.t)||!site(w.s+':'+w.p)||!Number.isFinite(w.left)||!Number.isFinite(w.tot)||w.tot<=0||w.left<=0||w.left>w.tot))return at+'.work';
  const extra=cultureTreesIssue(c,d,e);if(extra)return at+extra;
  for(const w of c.ops||[])if(w.t==='sirket'&&w.st<3){
   const key=w.s+':'+w.b;
   if(firmSites?.has(key))return at+'.ops.sirket.saha';
   (firmSites||(firmSites=new Set())).add(key);
  }
 }
 return null;
}
/* END KÜLTÜR-V3-ÇEKİRDEK */

/* ═══ KÜLTÜR-V3-AĞAÇLAR ═══
   Komut tablosu CULTURE_OPS tek yetkili giriştir (cultureCommand): düğüm benimsenmiş mi, bedel var mı, yer uygun mu burada denetlenir.
   Süreli işler, depolar ve planlar e.culture.ops listesinde durur; liste yalnız kullanıldığında yazılır. CULTURE_JOBS her kaydın
   doğrulayıcısı, gün / ay adımı ve kapanma kuralıdır. Tasarımda sayısı olmayan süreler raporda ÖNERİ diye işaretlidir. */
const CULTURE_OPS={}, CULTURE_JOBS={}, CULTURE_OP_LIMIT=64, CULTURE_NONE=Object.freeze([]);
function cultureOps(e,t){ const list=cultureOn()&&cultureView(e).ops;return list?t?list.filter(w=>w.t===t):list:CULTURE_NONE; }
function cultureOpAdd(e,w){ const st=cultureState(e);(st.ops||(st.ops=[])).push(w);if(w.t==='sirket')cultureFirmInvalidate();return w; }
function cultureOpEnd(e,w){ const st=e.culture;st.ops=(st.ops||[]).filter(x=>x!==w);if(!st.ops.length)delete st.ops; }
function cultureOpNote(e,w,title,sub){ if(cultureDeal(w))cultureDealNote(e,e,w,title,sub);else cultureNote(e,'culture-op:'+e.id+':'+CULTURE_JOBS[w.t].node+':'+w.t+':'+(w.s??'')+':'+Math.floor(G.day)+(w.u===undefined?'':':'+w.u),title,sub); }
/* Yerel sabotaj (SM1) ile duran tesis */
function cultureOff(s,key){ return !!s.cOff&&s.cOff[key]>G.day; }
function cultureBuilt(e,sid,key){ const s=G.sys[sid];return !!s&&s.built?.[key]===e.id&&(s.owner<0||s.owner===e.id)&&!cultureOff(s,key); }
function cultureSites(e,key){ return cultureOn()?G.sys.filter(s=>cultureBuilt(e,s.id,key)):CULTURE_NONE; }
function cultureLedger(e,label,sid,fn){ if(typeof EconomyLedger!=='undefined')EconomyLedger.observe(label,'building',fn,sid===undefined?null:{system:sid});else fn(); }
function cultureGain(e,label,sid,gain){ cultureLedger(e,label,sid,()=>{for(const r in gain)e.res[r]=(e.res[r]||0)+gain[r];}); }

function cultureOpQuote(e,op,a=[]){
 const O=Object.hasOwn(CULTURE_OPS,op)?CULTURE_OPS[op]:null,no=(why,cost={})=>({ok:false,why,cost});
 if(!cultureOn())return no('Kültür ve Medeniyet bu galakside kapalı');
 if(!O||!cultureActor(e)||!Array.isArray(a))return no('Kültür komutu geçersiz');
 if(O.node&&!cultureHas(e,O.node))return no('Gereken kültür: '+CULTURE_BY_ID.get(O.node).n);
 let cost={...(typeof O.cost==='function'?O.cost(e,a):O.cost)},pool=0;
 const why=O.why(e,a)||(cultureMirror()?null:O.host?.(e,a));   /* host: misafirin aynasında bulunmayan bilgi isteyen koşul */
 if(why)return no(why,cost);
 if(O.adds&&cultureOps(e).length>=CULTURE_OP_LIMIT)return no('En çok '+CULTURE_OP_LIMIT+' kültür işi açık kalabilir',cost);
 /* IM2: aynı sistemdeki ayrılmış yerel güç enerjinin bir kısmını karşılar */
 if(O.at&&cost.ene){const w=cultureOps(e,'guc').find(w=>w.s===O.at(e,a));if(w){pool=Math.min(w.have,cost.ene);cost.ene-=pool;if(!cost.ene)delete cost.ene;}}
 const r=missingStock(e,cost);
 return r?no(RES[r].n+' yetersiz',cost):{ok:true,why:'',cost,pool};
}
function cultureCommand(e,op,a=[]){
 const q=cultureOpQuote(e,op,a);if(!q.ok)return {ok:false,why:q.why};
 const O=CULTURE_OPS[op];
 if(Object.keys(q.cost).length)cultureAs(e,CULTURE_TABLES[op]?{u:cultureNo(e)}:{},()=>culturePay(e,q.cost,O.n,O.at?.(e,a)));   /* gönderme bedeli birazdan açılacak önerinin numarasını taşır */
 if(q.pool)cultureOps(e,'guc').find(w=>w.s===O.at(e,a)).have-=q.pool;
 const note=O.run(e,a);   /* yalnız imza sonucu metin döndürür */
 return typeof note==='string'?{ok:true,text:note,note}:{ok:true,text:O.did||O.n};
}
function cultureOpsTick(e,st,dt){
 for(const w of st.ops.slice())if(st.ops?.includes(w)){if(w.u===undefined)cultureOpStep(e,w,dt);else cultureAs(e,w,()=>cultureOpStep(e,w,dt));}
}
function cultureOpStep(e,w,dt){
 const J=CULTURE_JOBS[w.t],why=J.lost?.(e,w);
 if(why){cultureOpEnd(e,w);J.drop?.(e,w);cultureOpNote(e,w,J.n+' kapandı',why);return;}
 if(J.wait?.(e,w))return;
 if(J.tick){J.tick(e,w,dt);return;}
 if(w.left===undefined)return;
 w.left-=dt;if(w.left>1e-9)return;
 cultureOpEnd(e,w);J.done?.(e,w);
}
function cultureOpsMonth(e,st){ for(const w of st.ops.slice())if(e.culture.ops?.includes(w))cultureAs(e,w,()=>CULTURE_JOBS[w.t].month?.(e,w)); }

/* ---- tek seferlik olay ödülleri: yalnız kanıtı motorun terminal kaydında olan üç sınıf ---- */
const CULTURE_AWARDS={tek:4,bina:3,uzay:6}, CULTURE_AWARD_CAP=8;
function cultureAwardKey(key){
 const m=typeof key==='string'&&/^(tek|bina|uzay):(\w+)(?::([234]))?$/.exec(key);
 return !!m&&(m[1]==='tek'?Object.hasOwn(BRANCH,m[2])&&!!m[3]:!m[3]&&(m[1]==='bina'?Object.hasOwn(BUILDINGS,m[2]):['ag','savunma','mega'].includes(m[2])));
}
/* Aynı anahtar devlet ömrü boyunca bir kez aday olur; tavana takılan olay devretmez. */
function cultureAward(e,key){
 if(!cultureActor(e))return;
 const st=cultureState(e),ev=st.ev||(st.ev={used:[],pend:[]});
 if(!ev.used.includes(key)){ev.used.push(key);ev.pend.push(key);}
}
function cultureAwardPay(e,st){
 if(!st.ev?.pend.length)return 0;
 const seen=new Set();let sum=0;
 for(const key of st.ev.pend){const c=key.slice(0,key.indexOf(':')),k=CULTURE_AWARDS[c];if(seen.has(c)||sum+k>CULTURE_AWARD_CAP)continue;seen.add(c);sum+=k;}
 st.ev.pend=[];return sum;
}
function cultureAwardTech(e,id,source){
 const t=TECHS[id];if(cultureOn()&&source==='research'&&t&&t.t>=2&&t.t<=4&&!t.rep)cultureAward(e,'tek:'+t.b+':'+t.t);
}
function cultureAwardBuilding(e,sys,pl,key){
 if(!cultureOn())return;
 const c=e.colonies.find(c=>c.s===sys.id&&c.p===pl.i);if(c&&cultureMatureAt(e,c))cultureAward(e,'bina:'+key);
}
/* Uzay yapısı bitti: olay ödülü ve kültür yapılarının yerel sonucu */
function cultureStructDone(e,sys,key){
 if(!cultureOn())return;
 if(key==='gal_banka'){GalacticBank.install(e,sys);return;}
 const S=STRUCTS[key];
 if(!S.culture){const c=S.mega?'mega':S.sp==='def'||key==='notron_kale'?'savunma':['role','trade','sensor'].includes(S.sp)?'ag':'';if(c)cultureAward(e,'uzay:'+c);return;}
 for(const w of cultureOps(e,'hedef').filter(w=>w.s===sys.id&&w.k===key))cultureOpEnd(e,w);
}
function cultureTreesIssue(c,d,e){
 if(c.ev!==undefined&&(!c.ev||!Array.isArray(c.ev.used)||!Array.isArray(c.ev.pend)||new Set(c.ev.used).size!==c.ev.used.length||!c.ev.used.every(cultureAwardKey)||
  new Set(c.ev.pend).size!==c.ev.pend.length||!c.ev.pend.every(k=>c.ev.used.includes(k))))return '.ev';
 if(c.rc!==undefined&&!cultureSlipsOk(c.rc,d,e))return '.rc';
 if(c.ops===undefined)return '';
 if(!Array.isArray(c.ops)||!c.ops.length||c.ops.length>CULTURE_OP_LIMIT+8)return '.ops';
 if(c.ops.filter(w=>w?.t==='banka').length>1)return '.ops.banka';
 const int=v=>Number.isSafeInteger(v)&&v>=0,num=(v,max=1e9)=>Number.isFinite(v)&&v>=0&&v<=max;
 const x={int,num,max:d.sys.length,tick:Math.floor(d.day*2+1e-9),emps:d.emps.length,sys:i=>int(i)&&i<d.sys.length,planet:(s,p)=>x.sys(s)&&int(p)&&!!d.sys[s].p[p],emp:i=>int(i)&&i<d.emps.length&&i!==e.id};
 for(const w of c.ops){
  if(!w||typeof w!=='object'||!Object.hasOwn(CULTURE_JOBS,w.t))return '.ops.t';
  const J=CULTURE_JOBS[w.t];
  if(J.node!==null&&!c.done.includes(J.node)||w.left!==undefined&&!(num(w.left,3600)&&w.left>0)||w.s!==undefined&&!x.sys(w.s)||!J.v(w,x,d,e))return '.ops.'+w.t;
 }
 return '';
}

/* ---- Ekonomi: E1, EF0–EF3 ---- */
function cultureContract(id){ return typeof Commerce!=='undefined'&&G.commerce?G.commerce.contracts.find(c=>c.id===id&&!Commerce.closed(c)):undefined; }
/* e'nin sözleşme bacağındaki kendi ucu; yoksa null */
function cultureLegEnd(e,l){ return !l?null:l.e===e.id?'source':l.to===e.id?'target':null; }
function cultureBackupIssue(e,[cid,i,sid]){
 const c=cultureContract(cid),l=c&&Number.isInteger(i)?c.legs[i]:null,end=cultureLegEnd(e,l);
 if(!end)return 'Açık sözleşme bulunamadı';
 if(cultureConcessionBound(c))return 'İmtiyaz sözleşmesi yalnız kendi iki limanı arasında işler';
 if(cultureOps(e,'uc').some(w=>w.c===cid&&w.l===i))return 'Bu bacağın yedek ucu belirlendi';
 if(!G.sys[sid]||sid===l.source||sid===l.target||!Commerce.port(e,sid))return 'Yedek uç kendi başka bir limanın olmalı';
 return Commerce.legGate(G.emps[l.e],G.emps[l.to],{...l,[end]:sid},{once:c.once,pact:Commerce.contractRight(c),before:c.id});
}
/* dispatch: asıl uç reddedilince yalnız kendi ucunu değiştiren kayıtlı yedekler denenir */
function cultureBackupLegs(c,i){
 if(!cultureOn()||cultureConcessionBound(c))return CULTURE_NONE;
 const l=c.legs[i],out=[];
 for(const id of [l.e,l.to]){const e=G.emps[id],w=cultureOps(e,'uc').find(w=>w.c===c.id&&w.l===i);if(w&&Commerce.port(e,w.s))out.push({...l,[cultureLegEnd(e,l)]:w.s});}
 return out;
}
CULTURE_JOBS.uc={n:'Yedek uç',node:'E1',v:(w,x)=>x.int(w.c)&&x.int(w.l)&&x.sys(w.s),
 tick(e,w){if(!cultureContract(w.c))cultureOpEnd(e,w);},
 text:(e,w)=>{const l=cultureContract(w.c)?.legs[w.l];return 'Yedek uç: '+G.sys[w.s].name+(l?' · '+l.v+' '+RES[l.r].n:'');}};
CULTURE_OPS.yedek_uc={n:'Yedek Uç Belirle',did:'Yedek uç belirlendi',node:'E1',adds:true,cost:{ene:20,etk:10},none:'Yedek uç alabilecek sözleşme veya ikinci liman yok',
 groups:e=>(G.commerce?.contracts||[]).filter(c=>!Commerce.closed(c)).flatMap(c=>c.legs.map((l,i)=>cultureLegEnd(e,l)&&[(l.e===e.id?'→ ':'← ')+G.emps[l.e===e.id?l.to:l.e].name+' · '+l.v+' '+RES[l.r].n,[c.id,i]])).filter(Boolean),
 opts:(e,[c,i])=>{const l=cultureContract(c)?.legs[i];return Commerce.terminals(e).filter(s=>l&&s!==l.source&&s!==l.target).map(s=>[G.sys[s].name,[s]]);},
 why:cultureBackupIssue,run(e,[c,l,s]){cultureOpAdd(e,{t:'uc',c,l,s});}};

/* EF0: tek parti. Her ay net üretim kadar mal stoktan ayrılır; sefer çıkarken stoğa döner, sefer çıkmazsa yeniden ayrılır. */
CULTURE_JOBS.taahhut={n:'Üretim Taahhüdü',node:'EF0',v:(w,x)=>x.int(w.c)&&x.int(w.l)&&RES[w.r]&&x.num(w.v,1000)&&x.num(w.held,w.v+1e-6),
 lost:(e,w)=>!cultureContract(w.c)?'Sözleşme kapandı. Ayrılan mal stoğa döndü.':cultureSites(e,'takas').length?'':'Sanayi Takas Merkezi kalmadı. Ayrılan mal stoğa döndü.',
 drop(e,w){if(w.held)cultureGain(e,'Üretim Taahhüdü iadesi',undefined,{[w.r]:w.held});},
 month(e,w){const n=Math.max(0,Math.min(w.v-w.held,e.inc?.[w.r]||0,e.res[w.r]||0));if(n){cultureGain(e,'Üretim Taahhüdü',undefined,{[w.r]:-n});w.held+=n;}},
 text:(e,w)=>'Taahhüt: '+Math.floor(w.held*10)/10+' / '+w.v+' '+RES[w.r].n+' ayrıldı'};
CULTURE_OPS.taahhut={n:'Üretim Taahhüdü',did:'Üretim Taahhüdü imzalandı',node:'EF0',adds:true,cost:{etk:12},none:'Mal gönderdiğin sürekli sözleşme yok',
 opts:e=>(G.commerce?.contracts||[]).filter(c=>!Commerce.closed(c)&&!c.once).flatMap(c=>c.legs.map((l,i)=>l.e===e.id&&[l.v+' '+RES[l.r].n+' → '+G.emps[l.to].name,[c.id,i]])).filter(Boolean),
 why(e,[cid,i]){const c=cultureContract(cid),l=c?.legs[i];
  if(!l||l.e!==e.id||c.once)return 'Mal gönderdiğin sürekli bir sözleşme seç';
  if(!cultureSites(e,'takas').length)return 'Çalışan Sanayi Takas Merkezi gerekli';
  if(cultureOps(e,'taahhut').length)return 'Aynı anda bir parti taahhüt edilebilir';
  return e.inc?.[l.r]>0?null:'Bu malda net üretimin yok';},
 run(e,[c,l]){const x=cultureContract(c).legs[l];cultureOpAdd(e,{t:'taahhut',c,l,r:x.r,v:x.v,held:0});}};
function culturePledges(c){
 if(!cultureOn())return CULTURE_NONE;const out=[];
 for(const l of c.legs)for(const w of cultureOps(G.emps[l.e],'taahhut'))if(w.c===c.id&&c.legs[w.l]===l)out.push({e:G.emps[l.e],w,n:w.held});
 return out;
}
function culturePledgeOpen(c){
 const list=culturePledges(c);for(const p of list){p.e.res[p.w.r]+=p.n;p.w.held=0;}
 const im=c.once&&c.imt&&cultureOn()?G.emps[c.imt[0]]:null,w=im?cultureOps(im,'araci').find(w=>w.x===c.id&&w.d>=w.v):null;   /* ET1: satılan parti depodan yüklenir */
 if(w){im.res[w.r]+=w.v;w.d-=w.v;return [...list,{e:im,w,n:w.v,depo:true}];}
 return list;
}
function culturePledgeClose(list,sent){ for(const p of list)if(p.depo){if(!sent){p.e.res[p.w.r]-=p.n;p.w.d+=p.n;}}else if(sent)cultureOpEnd(p.e,p.w);else{p.e.res[p.w.r]-=p.n;p.w.held=p.n;} }

/* EF1: enerji krizinde seçili koloninin laboratuvarları durur; sanayi çalışır */
function cultureLowPriority(key){ const g=BUILDINGS[key]?.g;return !!g&&g.ara>0&&!(g.min>0||g.ala>0||g.tuk>0||g.ene>0); }
function cultureShiftOff(e,sys,pl){ return e.crisis==='enerji'&&!!e.culture?.ops&&cultureOps(e,'vardiya').some(w=>w.s===sys.id&&w.p===pl.i); }
CULTURE_JOBS.vardiya={n:'Vardiya',node:'EF1',v:(w,x)=>x.planet(w.s,w.p)&&x.num(w.left),
 lost:(e,w)=>G.sys[w.s].planets[w.p].owner===e.id?'':'Koloni artık senin değil.',
 done(e,w){cultureOpNote(e,w,'Vardiya bitti: '+G.sys[w.s].planets[w.p].name,'Laboratuvarlar yeniden olağan düzende.');},
 text:(e,w)=>'Vardiya: '+G.sys[w.s].planets[w.p].name+' · '+Math.ceil(w.left)+' gün'+(e.crisis==='enerji'?' · laboratuvarlar duruyor':'')};
CULTURE_OPS.vardiya={n:'Vardiyayı Değiştir',did:'Vardiya değişti',node:'EF1',adds:true,cost:{ene:40},at:(e,a)=>a[0],none:'Hem sanayisi hem laboratuvarı olan kolonin yok',
 opts:e=>e.colonies.map(c=>[G.sys[c.s].planets[c.p],c]).filter(([p])=>cultureShiftSite(p)).map(([p,c])=>[p.col.name||p.name,[c.s,c.p]]),
 why(e,[s,p]){const pl=G.sys[s]?.planets[p];
  if(!pl?.col||pl.owner!==e.id)return 'Kendi kolonini seç';
  if(!cultureShiftSite(pl))return 'Kolonide hem sanayi hem laboratuvar olmalı';
  return cultureOps(e,'vardiya').length?'Aynı anda bir kolonide vardiya değişebilir':null;},
 run(e,[s,p]){cultureOpAdd(e,{t:'vardiya',s,p,left:90});}};
function cultureShiftSite(pl){ const b=pl?.col?.b||{},k=Object.keys(b).filter(k=>b[k]>0);return k.some(cultureLowPriority)&&k.some(x=>{const g=BUILDINGS[x]?.g;return g&&(g.min>0||g.ala>0||g.tuk>0);}); }

/* EF2 */
const CULTURE_CAST={ala:22,tuk:36};
CULTURE_JOBS.parti={n:'Döküm partisi',node:'EF2',v:(w,x)=>x.sys(w.s)&&Object.hasOwn(CULTURE_CAST,w.r)&&x.num(w.left,90),
 lost:(e,w)=>G.sys[w.s].built?.modul_dokum===e.id&&(G.sys[w.s].owner<0||G.sys[w.s].owner===e.id)?'':'Tesis kaybedildi. Parti ve girdisi yitirildi.',
 wait:(e,w)=>G.sys[w.s].cr>0||cultureOff(G.sys[w.s],'modul_dokum'),
 done(e,w){cultureGain(e,'Modüler Döküm',w.s,{[w.r]:CULTURE_CAST[w.r]});cultureOpNote(e,w,'Parti hazır: '+CULTURE_CAST[w.r]+' '+RES[w.r].n,G.sys[w.s].name);},
 text:(e,w)=>'Parti: '+CULTURE_CAST[w.r]+' '+RES[w.r].n+' · '+G.sys[w.s].name+' · '+Math.ceil(w.left)+' gün'+(G.sys[w.s].cr>0?' · çatışma nedeniyle bekliyor':'')};
CULTURE_OPS.parti={n:'Parti Seç',did:'Döküm partisi başladı',node:'EF2',adds:true,cost:{min:90,ene:40},at:(e,a)=>a[0],none:'Çalışan Modüler Döküm yok',
 groups:e=>cultureSites(e,'modul_dokum').map(s=>[s.name,[s.id]]),opts:()=>Object.keys(CULTURE_CAST).map(r=>[CULTURE_CAST[r]+' '+RES[r].n,[r]]),
 why(e,[s,r]){return !cultureBuilt(e,s,'modul_dokum')?'Çalışan Modüler Döküm yok':!Object.hasOwn(CULTURE_CAST,r)?'Ürün geçersiz':cultureOps(e,'parti').some(w=>w.s===s)?'Bu hatta bir parti sürüyor':G.sys[s].cr>0?'Yörüngede çatışma sürüyor':null;},
 run(e,[s,r]){cultureOpAdd(e,{t:'parti',s,r,left:90});}};

/* EF3: m = son ayırma ayı, mv = o ay ayrılan (tavan 120) */
CULTURE_JOBS.rezerv={n:'Enerji rezervi',node:'EF3',v:(w,x)=>x.sys(w.s)&&x.num(w.v)&&x.int(w.m)&&x.num(w.mv,120),
 lost:(e,w)=>G.sys[w.s].built?.aku===e.id&&(G.sys[w.s].owner<0||G.sys[w.s].owner===e.id)?'':w.v?'Saha kaybedildi. '+w.v+' enerjilik rezerv yitirildi.':'Saha kaybedildi.',
 month(e,w){if(!w.v&&w.m<Math.floor(G.day/30))cultureOpEnd(e,w);},
 text:(e,w)=>'Rezerv: '+w.v+' enerji · '+G.sys[w.s].name};
const cultureReserved=(e,s)=>cultureOps(e,'rezerv').find(w=>w.s===s),cultureMonthIx=()=>Math.floor(G.day/30);
CULTURE_OPS.rezerv={n:'Rezerve Et',did:'Enerji ayrıldı',node:'EF3',adds:true,cost:(e,a)=>({ene:Number.isInteger(a[1])?a[1]:0}),none:'Çalışan Akümülatör Sahası yok',
 groups:e=>cultureSites(e,'aku').map(s=>[s.name,[s.id]]),opts:()=>[30,60,120].map(v=>[v+' enerji',[v]]),
 why(e,[s,v]){if(!cultureBuilt(e,s,'aku'))return 'Çalışan Akümülatör Sahası yok';if(![30,60,120].includes(v))return 'Miktar geçersiz';
  const used=cultureOps(e,'rezerv').reduce((n,w)=>n+(w.m===cultureMonthIx()?w.mv:0),0);return used+v>120?'Bu ay en çok '+(120-used)+' enerji daha ayrılabilir':null;},
 run(e,[s,v]){const w=cultureReserved(e,s),m=cultureMonthIx();if(!w)cultureOpAdd(e,{t:'rezerv',s,v,m,mv:v});else{w.mv=(w.m===m?w.mv:0)+v;w.m=m;w.v+=v;}}};
CULTURE_OPS.rezerv_coz={n:'Çöz',did:'Rezerv açıldı',node:'EF3',cost:{},none:'Açılacak rezerv yok',opts:e=>cultureOps(e,'rezerv').filter(w=>w.v).map(w=>[w.v+' enerji · '+G.sys[w.s].name,[w.s]]),
 why:(e,[s])=>cultureReserved(e,s)?.v&&cultureBuilt(e,s,'aku')?null:'Açılacak rezerv yok',
 run(e,[s]){const w=cultureReserved(e,s),v=w.v;w.v=0;cultureGain(e,'Enerji rezervi açıldı',s,{ene:v});}};

/* ---- İnşaat: IY2, IY3, IM0–IM3 ---- */
function cultureHabitatIn(e,sys){ return sys.planets.find(p=>p.hab&&p.col&&p.owner===e.id); }
/* IY3: halka ayrı bir kayıt değildir; kurulu dairenin sistemindeki ilk habitat sayılır */
function cultureRing(e,pl){
 if(!cultureOn()||!e||!pl.hab)return false;
 const c=e.colonies.find(c=>G.sys[c.s]?.planets[c.p]===pl),s=c&&G.sys[c.s];
 return !!s&&cultureBuilt(e,s.id,'daire')&&cultureHabitatIn(e,s)===pl;
}
/* Habitat sınırı. Kültür dünyasında temel 5, çalışan Yaşam Dairesiyle 10 (tasarımın bitiş değeri); kapalı dünyada eski 7.
   Sınırın altına inen eski habitatta nüfus silinmez, yalnız büyüme durur. */
function cultureHabitatCap(e,pl){ return cultureOn()?cultureRing(e,pl)?10:5:7; }
/* KÜLTÜR-V3-AĞAÇLAR-3: habitat kapalı yaşam alanıdır; doğal büyüme alttaki gezegenin yaşanabilirliğini okumaz. 70 = büyüme formülünün
   nötr değeri (çarpan 1). Tür, gıda, istikrar, kriz ve nüfus sınırı kuralları aynı kalır. Kapalı dünyada eski kural sürer. */
const CULTURE_HABITAT_LIFE=70;
function cultureHabitatLife(pl,hab){ return pl.hab&&cultureOn()?CULTURE_HABITAT_LIFE:hab; }
/* Kültür yapılarının yer koşulu (structPlacementIssue çağırır) */
const CULTURE_CHAIN={hadde:'IM1',kolek:'IM2',havuz:'IM3'};
function cultureSiteIssue(e,sys,key){
 if(key==='gal_banka')return GalacticBank.siteIssue(e,sys);
 if((key==='tedarik'||key==='daire')&&!cultureHabitatIn(e,sys))return 'Bu sistemde kendi habitatın gerekli';
 if(Object.hasOwn(CULTURE_CHAIN,key))return cultureOps(e,'hedef').some(w=>w.s===sys.id&&w.k===key)?cultureChainSite(e,sys,key):'Önce Zincir Proje Etüdü ile bu hedef doğrulanmalı';
 return null;
}
function cultureChainSite(e,sys,key){
 return key==='hadde'?sys.planets.some(p=>PLANETS[p.t].k==='ast')?null:'Bu sistemde asteroit kuşağı yok':
  key==='kolek'?sys.star.ozel?'Bu yıldız türü kolektöre uygun değil':null:
  shipyardOwner(sys)===e.id&&yardCount(sys)>0?null:'Bu sistemde kendi tersanen gerekli';
}
function cultureChainIssue(e,key,sid,claim=true){
 const s=G.sys[sid];
 if(!s||!Object.hasOwn(CULTURE_CHAIN,key)||!RemoteConstruction.known(e,s))return 'Hedef geçersiz veya bilinmiyor';
 if(s.owner>=0&&s.owner!==e.id)return s.name+': sistem başka bir devletin';
 if(s.built?.[key]!==undefined||s.work?.some(w=>w.key===key))return s.name+': yapı zaten var';
 const why=cultureChainSite(e,s,key);if(why)return s.name+': '+why;
 if(claim){const c=claimOf(s);if(c>=0&&c!==e.id&&!e.war[c])return s.name+': başka bir devletin hak iddiası var';}
 return null;
}
CULTURE_JOBS.hedef={n:'Zincir hedefi',node:'IM0',v:(w,x)=>x.sys(w.s)&&Object.hasOwn(CULTURE_CHAIN,w.k),
 text:(e,w)=>'Doğrulanmış hedef: '+STRUCTS[w.k].n+' · '+G.sys[w.s].name};
CULTURE_OPS.zincir={n:'Zincir Proje Etüdü',did:'Zincir hedefleri doğrulandı',d:'İki ayrı hedef seç. Yeni etüt, kurulmamış eski hedeflerin yerine geçer.',node:'IM0',adds:true,multi:2,go:'Etüt et',cost:{ene:80},none:'Bilinen uygun hedef yok',
 opts(e){const home=G.sys[e.home],out=[];
  for(const k in CULTURE_CHAIN)out.push(...G.sys.filter(s=>!cultureChainIssue(e,k,s.id,false)).sort((a,b)=>(b.owner===e.id)-(a.owner===e.id)||(home?dist(a,home)-dist(b,home):0)||a.id-b.id).slice(0,12).filter(s=>!cultureChainIssue(e,k,s.id)).slice(0,8).map(s=>[STRUCTS[k].n+' · '+s.name,[k,s.id]]));
  return out;},
 why(e,a){if(a.length!==4||a[0]===a[2]&&a[1]===a[3])return 'İki ayrı hedef seç';return cultureChainIssue(e,a[0],a[1])||cultureChainIssue(e,a[2],a[3]);},
 run(e,a){for(const w of cultureOps(e,'hedef'))cultureOpEnd(e,w);cultureOpAdd(e,{t:'hedef',k:a[0],s:a[1]});cultureOpAdd(e,{t:'hedef',k:a[2],s:a[3]});}};

/* IY2: türün gerçekten tükettiği kaynak */
function cultureFood(e){ return identityEatsFood(e)?'yiy':RACES[e.race]?.bio!=='makine'&&physioOf(e)?.yiyer==='mineral'?'min':'ene'; }
const cultureSiteLost=(key,what)=>(e,w)=>G.sys[w.s].built?.[key]===e.id&&(G.sys[w.s].owner<0||G.sys[w.s].owner===e.id)?'':what;
CULTURE_JOBS.stok={n:'Acil stok',node:'IY2',v:(w,x)=>x.sys(w.s)&&['yiy','min','ene'].includes(w.r)&&w.v===40,
 lost:cultureSiteLost('tedarik','Tedarik Düğümü kaybedildi. Acil stok yitirildi.'),
 text:(e,w)=>'Acil stok: '+w.v+' '+RES[w.r].n+' · '+G.sys[w.s].name};
CULTURE_OPS.acil={n:'Acil Stok Ayır',did:'Acil stok ayrıldı',node:'IY2',adds:true,none:'Çalışan Tedarik Düğümü yok',at:(e,a)=>a[0],
 cost:e=>{const r=cultureFood(e);return r==='ene'?{ene:100}:{ene:60,[r]:40};},opts:e=>cultureSites(e,'tedarik').map(s=>[s.name,[s.id]]),
 why:(e,[s])=>!cultureBuilt(e,s,'tedarik')?'Çalışan Tedarik Düğümü yok':cultureOps(e,'stok').some(w=>w.s===s)?'Bu düğümde stok zaten dolu':G.sys[s].cr>0?'Sistem abluka altında':null,
 run(e,[s]){cultureOpAdd(e,{t:'stok',s,r:cultureFood(e),v:40});}};
CULTURE_OPS.acil_ac={n:'Acil Stoku Aç',did:'Acil stok açıldı',node:'IY2',cost:{},none:'Açılacak acil stok yok',opts:e=>cultureOps(e,'stok').map(w=>[w.v+' '+RES[w.r].n+' · '+G.sys[w.s].name,[w.s]]),
 why:(e,[s])=>cultureOps(e,'stok').some(w=>w.s===s)&&cultureBuilt(e,s,'tedarik')?null:'Açılacak acil stok yok',
 run(e,[s]){const w=cultureOps(e,'stok').find(w=>w.s===s);cultureOpEnd(e,w);cultureGain(e,'Acil stok',s,{[w.r]:w.v});}};

/* IM1: ham = İnşaat Gemisine parça (sonraki yapı), govde = aynı sistemdeki sonraki gemi siparişi */
CULTURE_JOBS.govde={n:'Gövde parçası',node:'IM1',v:(w,x)=>x.sys(w.s),lost:cultureSiteLost('hadde','Haddehane kaybedildi. Parça yitirildi.'),
 text:(e,w)=>'Gövde parçası hazır: '+G.sys[w.s].name+' tersanesindeki sonraki gemi −12 '+RES.ala.n};
function cultureHull(e,sys){ return cultureOps(e,'govde').find(w=>w.s===sys.id); }
function cultureHullCost(cost,part){ return part?{...cost,ala:Math.max(0,(cost.ala||0)-CULTURE_PART.ala)}:cost; }
CULTURE_OPS.parca={n:'Proje Parçası',did:'Parça hazır',node:'IM1',adds:true,cost:{min:40,ene:20},at:(e,a)=>a[0],none:'Çalışan Asteroit Haddehanesi yok',
 groups:e=>cultureSites(e,'hadde').map(s=>[s.name,[s.id]]),opts:()=>[['Hammadde · İnşaat Gemisi',['ham']],['Gövde · sonraki gemi',['govde']]],
 why(e,[s,k]){if(!cultureBuilt(e,s,'hadde'))return 'Çalışan Asteroit Haddehanesi yok';if(G.sys[s].cr>0)return 'Yörüngede çatışma sürüyor';
  if(k==='ham')return cultureModuleShip(cultureBuilder(e,s),false)?null:'Sistemde yükü boş, boşta bir İnşaat Gemisi gerekli';
  if(k!=='govde')return 'Kip geçersiz';
  return shipyardOwner(G.sys[s])!==e.id?'Bu sistemde kendi tersanen gerekli':cultureHull(e,G.sys[s])?'Hazır bir gövde parçası var':null;},
 run(e,[s,k]){if(k==='ham')cultureModuleShip(cultureBuilder(e,s),false).mod=2;else cultureOpAdd(e,{t:'govde',s});}};

/* IM2: ay başında ayrılan enerji yalnız aynı sistemdeki kültür komutlarında harcanır; artan sonraki ay başında geri döner */
CULTURE_JOBS.guc={n:'Güç tahsisi',node:'IM2',v:(w,x)=>x.sys(w.s)&&[10,20,30].includes(w.v)&&x.num(w.have,w.v),
 lost:cultureSiteLost('kolek','Kolektör Alanı kaybedildi.'),
 month(e,w){const n=cultureOff(G.sys[w.s],'kolek')?0:Math.max(0,Math.min(w.v,(e.res.ene||0)+w.have));if(n!==w.have)cultureGain(e,'Kolektör tahsisi',w.s,{ene:w.have-n});w.have=n;},
 text:(e,w)=>'Tahsis: ayda '+w.v+' enerji · '+G.sys[w.s].name+' · kalan '+Math.floor(w.have)};
CULTURE_OPS.tahsis={n:'Gücü Tahsis Et',did:'Tahsis değişti',d:'Ayrılan enerji genel bütçeden düşer ve yalnız bu sistemdeki kültür komutlarını öder.',node:'IM2',adds:true,cost:{},none:'Çalışan Kolektör Alanı yok',
 groups:e=>cultureSites(e,'kolek').map(s=>[s.name,[s.id]]),opts:()=>[0,10,20,30].map(v=>[v?'Ayda '+v:'Kaldır',[v]]),
 why:(e,[s,v])=>!cultureBuilt(e,s,'kolek')?'Çalışan Kolektör Alanı yok':![0,10,20,30].includes(v)?'Miktar geçersiz':(cultureOps(e,'guc').find(w=>w.s===s)?.v||0)===v?'Tahsis zaten bu düzeyde':null,
 run(e,[s,v]){const w=cultureOps(e,'guc').find(w=>w.s===s);if(!v){cultureOpEnd(e,w);if(w.have)cultureGain(e,'Kolektör tahsisi',s,{ene:w.have});}else if(w){const back=Math.max(0,w.have-v);w.v=v;w.have-=back;if(back)cultureGain(e,'Kolektör tahsisi',s,{ene:back});}else cultureOpAdd(e,{t:'guc',s,v,have:0});}};

/* IM3: havuzdaki sipariş; tesis yoksa sipariş olağan sıraya döner, abluka altında ilerlemez */
function cultureDockIndex(sys,owner){
 if(!cultureOn()||owner<0||!cultureBuilt(G.emps[owner],sys.id,'havuz'))return -1;
 return sys.queue.findIndex(q=>q.havuz&&q.e===owner&&shipBuildAccess(G.emps[owner],q.cls).ok);
}
CULTURE_OPS.havuz_al={n:'Mega Projeye Havuz Ayır',did:'Sipariş havuza alındı',node:'IM3',cost:{},none:'Havuza alınabilecek ağır gemi siparişi yok',
 opts:e=>cultureSites(e,'havuz').flatMap(s=>s.queue.map((q,i)=>q.e===e.id&&!q.havuz&&SHIPS[q.cls].sz>=4&&[SHIPS[q.cls].n+' · '+s.name+' · '+Math.ceil(q.left)+' gün',[s.id,i,q.cls]])).filter(Boolean),
 why(e,[s,i,cls]){const q=G.sys[s]?.queue[i];
  return !cultureBuilt(e,s,'havuz')||shipyardOwner(G.sys[s])!==e.id?'Çalışan Yörünge Gemi Havuzu yok':!q||q.e!==e.id||q.cls!==cls?'Sipariş değişti; yeniden seç':SHIPS[cls].sz<4?'Havuz yalnız ağır gövde alır':G.sys[s].queue.some(q=>q.havuz)?'Havuz dolu':null;},
 run(e,[s,i]){G.sys[s].queue[i].havuz=true;}};

/* ---- Askerî: A1, AT0, AT2, AK0, AK3 ---- */
const CULTURE_CARGO=80;
/* Teslim edilmiş yedek kargo: stok bitene kadar o sistem filolarına ikmal verir */
function cultureSupplyNode(e,sys){ return cultureOps(e,'ikmal').some(w=>w.s===sys.id&&w.n>0)||cultureOps(e,'depo').some(w=>w.s===sys.id); }
function cultureHostileAt(e,sid){ return G.sys[sid].cr>0||G.fleets.some(f=>f.sys===sid&&!f.mv&&f.ships.length&&(e.war?.[f.e]||G.emps[f.e]?.wild)&&isArmed(f)); }
function cultureHop(from,to){ return dist(G.sys[from],G.sys[to])/Commerce.speed; }
CULTURE_JOBS.kargo={n:'Yedek kargo',node:'A1',v:(w,x)=>x.sys(w.s)&&Array.isArray(w.p)&&w.p.length>0&&w.p.length<=x.max&&w.p.every(x.sys)&&x.num(w.left),
 tick(e,w,dt){
  w.left-=dt;if(w.left>1e-9)return;
  const at=w.s=w.p.shift();
  if(cultureHostileAt(e,at)){cultureOpEnd(e,w);cultureOpNote(e,w,'Yedek kargo kaybedildi',G.sys[at].name+' sisteminde düşmana yakalandı.');return;}
  if(w.p.length){w.left=cultureHop(at,w.p[0]);return;}
  cultureOpEnd(e,w);const old=cultureOps(e,'ikmal').find(x=>x.s===at);
  if(old)old.n+=CULTURE_CARGO;else cultureOpAdd(e,{t:'ikmal',s:at,n:CULTURE_CARGO});
  cultureOpNote(e,w,'Yedek kargo ulaştı',G.sys[at].name+' filolarına ikmal veriyor.');},
 text:(e,w)=>'Kargo yolda: '+G.sys[w.s].name+' → '+G.sys[w.p.at(-1)].name+' · ~'+Math.ceil(w.left+w.p.slice(1).reduce((n,id,i)=>n+cultureHop(w.p[i],id),0))+' gün'};
CULTURE_JOBS.ikmal={n:'Cephe stoku',node:'A1',v:(w,x)=>x.sys(w.s)&&x.num(w.n),
 month(e,w){let use=0;if(cultureOps(e,'depo').some(d=>d.s===w.s))return;for(const f of G.fleets)if(f.e===e.id&&f.sys===w.s&&!f.federal)for(const sh of f.ships)use+=SHIPS[sh.c].up;w.n-=use;
  if(w.n<=0){cultureOpEnd(e,w);cultureOpNote(e,w,'Cephe stoku bitti',G.sys[w.s].name+' artık yedek kargodan ikmal almıyor.');}},
 text:(e,w)=>'Cephe stoku: '+Math.ceil(w.n)+' · '+G.sys[w.s].name};
/* Kargo hedefi: bilinen, kendisinin olmayan ve filosunun beklediği ya da savaşta olduğu sistem */
function cultureCargoPath(e,from,to){ const p=G.sys[to]&&RemoteConstruction.known(e,G.sys[to])&&from!==to?findPath(from,to,e):null;return p?.length?p:null; }
CULTURE_OPS.kargo={n:'Yedek Kargo Ata',did:'Yedek kargo yola çıktı',node:'A1',adds:true,cost:{min:50,ene:30},none:'Çalışan İkmal Deposu ya da kendi toprağın dışında bir filon yok',at:(e,a)=>a[0],
 groups:e=>cultureSites(e,'ikmal_depo').map(s=>[s.name,[s.id]]),
 opts:(e,[s])=>[...new Set(G.fleets.filter(f=>f.e===e.id&&f.ships.length&&isArmed(f)).flatMap(f=>[f.sys,f.path.at(-1)]).filter(id=>id>=0&&id!==s&&G.sys[id].owner!==e.id))].slice(0,16).map(id=>[G.sys[id].name,[id]]),
 why(e,[s,to]){return !cultureBuilt(e,s,'ikmal_depo')?'Çalışan İkmal Deposu yok':!G.sys[to]||G.sys[to].owner===e.id?'Cephe, kendi toprağının dışında olmalı':cultureHostileAt(e,s)?'Depo abluka altında':
  cultureOps(e,'kargo').some(w=>w.p.at(-1)===to)?'Bu cepheye bir kargo yolda':cultureOps(e,'depo').some(w=>w.s===to)?'Bu cephede Geçici Depo çalışıyor':cultureCargoPath(e,s,to)?null:'Cepheye bilinen açık yol yok';},
 run(e,[s,to]){const p=cultureCargoPath(e,s,to);cultureOpAdd(e,{t:'kargo',s,p,left:cultureHop(s,p[0])});}};

/* AT0 */
const cultureFleet=(e,id)=>G.fleets.find(f=>f.id===id&&f.e===e.id&&f.ships.length);
const cultureFleetName=f=>(f.name||'Filo #'+f.id)+(f.sys>=0?' · '+G.sys[f.sys].name:'');
const cultureSiege=(e,f)=>f.sys>=0&&!f.mv&&G.sys[f.sys].planets.some(p=>p.col&&p.owner!==e.id&&e.war?.[p.owner]);
function cultureVanguard(e,sid){ return cultureOps(e,'oncu').some(w=>cultureFleet(e,w.f)?.sys===sid); }
CULTURE_JOBS.oncu={n:'Öncü Grubu',node:'AT0',v:(w,x)=>x.int(w.f)&&(w.on===undefined||w.on===true),
 lost:(e,w)=>{const f=cultureFleet(e,w.f);return !f||!isArmed(f)?'Filo artık yok.':w.on&&!cultureSiege(e,f)?'Kuşatma sona erdi.':'';},
 tick(e,w){if(!w.on&&cultureSiege(e,cultureFleet(e,w.f)))w.on=true;},
 text:(e,w)=>'Öncü: '+cultureFleetName(cultureFleet(e,w.f)||{id:w.f,sys:-1})+(w.on?' · kuşatmada, ordu bekleniyor':' · hazır')};
CULTURE_OPS.oncu={n:'Öncü Grubu',did:'Öncü Grubu hazır',node:'AT0',adds:true,cost:{ene:30,ala:10},none:'Hazırlanabilecek silahlı filon yok',
 opts:e=>G.fleets.filter(f=>f.e===e.id&&f.ships.length&&isArmed(f)&&!cultureOps(e,'oncu').some(w=>w.f===f.id)).slice(0,24).map(f=>[cultureFleetName(f),[f.id]]),
 why(e,[id]){const f=cultureFleet(e,id);return !f||!isArmed(f)?'Kendi silahlı filonu seç':cultureOps(e,'oncu').some(w=>w.f===id)?'Bu filo zaten öncü':null;},
 run(e,[f]){cultureOpAdd(e,{t:'oncu',f});}};
CULTURE_OPS.oncu_son={n:'Öncü duruşunu bitir',did:'Öncü duruşu bitti',node:'AT0',cost:{},none:'Öncü filon yok',opts:e=>cultureOps(e,'oncu').map(w=>[cultureFleetName(cultureFleet(e,w.f)||{id:w.f,sys:-1}),[w.f]]),
 why:(e,[f])=>cultureOps(e,'oncu').some(w=>w.f===f)?null:'Öncü filon yok',run(e,[f]){cultureOpEnd(e,cultureOps(e,'oncu').find(w=>w.f===f));}};

/* AT2: her filo kendi yol süresine göre ayrı günde kalkar; varış günü ortaktır */
function cultureMuster(e,to,ids){
 const out=[];
 for(const id of ids){
  const f=cultureFleet(e,id);if(!f||f.mv||f.path.length||f.combat||f.building!==undefined||f.sys<0)return {why:'Filolar yola çıkmaya hazır ve boşta olmalı'};
  const p=f.sys===to?[]:findPath(f.sys,to,e);if(!p||!pathAllowed(e,f,p,f.sys))return {why:cultureFleetName(f)+': açık yol yok'};
  out.push({id,days:culturePathDays(e,f,p)});
 }
 const max=Math.max(...out.map(x=>x.days));
 return max>90?{why:'En uzak filonun yolu 90 günü aşıyor'}:{max,list:out};
}
CULTURE_JOBS.harekat={n:'Harekât',node:'AT2',v:(w,x)=>x.sys(w.s)&&x.num(w.day)&&Array.isArray(w.l)&&w.l.length>0&&w.l.length<=3&&w.l.every(r=>Array.isArray(r)&&r.length===2&&x.int(r[0])&&x.num(r[1])),
 tick(e,w){
  for(const r of w.l.filter(r=>G.day>=r[1]-1e-9)){
   w.l.splice(w.l.indexOf(r),1);const f=cultureFleet(e,r[0]);
   if(!f||f.mv||f.path.length||f.combat||f.sys===w.s)continue;
   if(!orderMove(f,w.s,false,true))cultureOpNote(e,w,'Harekât: filo kalkamadı',cultureFleetName(f)+' için açık yol yok.');
  }
  if(!w.l.length)cultureOpEnd(e,w);},
 text:(e,w)=>'Harekât: '+G.sys[w.s].name+' · buluşma '+Math.max(0,Math.ceil(w.day-G.day))+' gün sonra · '+w.l.length+' filo kalkış bekliyor'};
CULTURE_OPS.harekat={n:'Harekâtı Zamanla',did:'Harekât zamanlandı',node:'AT2',adds:true,multi:3,go:'Filoları zamanla',cost:{etk:40},none:'Boşta silahlı filon yok',
 groups(e){if(!cultureSites(e,'komuta_isk').length)return [];const home=G.sys[e.home]||G.sys[0],near=(a,b)=>dist(a,home)-dist(b,home)||a.id-b.id,known=G.sys.filter(s=>RemoteConstruction.known(e,s));
  return [...known.filter(s=>s.owner>=0&&e.war?.[s.owner]).sort(near).slice(0,12),...known.filter(s=>s.owner===e.id).sort(near).slice(0,12)].map(s=>[(s.owner===e.id?'':'⚔ ')+s.name,[s.id]]);},
 opts:(e,[to])=>G.fleets.filter(f=>f.e===e.id&&f.ships.length&&isArmed(f)&&!f.mv&&!f.path.length&&!f.combat&&f.sys>=0&&f.sys!==to).slice(0,24).map(f=>[cultureFleetName(f),[f.id]]),
 why(e,[to,...ids]){return !cultureSites(e,'komuta_isk').length?'Çalışan Komuta İskelesi yok':!G.sys[to]||!RemoteConstruction.known(e,G.sys[to])?'Hedef bilinmiyor':!ids.length||ids.length>3||new Set(ids).size!==ids.length?'Bir ila üç ayrı filo seç':
  cultureOps(e,'harekat').some(w=>w.l.some(r=>ids.includes(r[0])))?'Filo başka bir harekâtta':cultureMuster(e,to,ids).why||null;},
 run(e,[to,...ids]){const m=cultureMuster(e,to,ids);cultureOpAdd(e,{t:'harekat',s:to,day:G.day+m.max,l:m.list.map(x=>[x.id,G.day+m.max-x.days])});}};

/* AK0 / AK3: off = istasyonun düştüğü gün, until = devralma bitişi */
const cultureGuards=(e,w)=>w.f.map(id=>cultureFleet(e,id)).filter(f=>f?.defenseOrder&&f.defenseOrder.targets.join()===w.l.join());
const cultureReserve=e=>G.fleets.find(f=>f.e===e.id&&!f.combat&&f.ships.some(sh=>sh.c==='ykg'));
CULTURE_JOBS.cevre={n:'Savunma çevresi',node:'AK0',
 v:(w,x)=>x.sys(w.s)&&Array.isArray(w.l)&&w.l.length>0&&w.l.length<=3&&w.l.every(x.sys)&&Array.isArray(w.f)&&w.f.length<=32&&w.f.every(x.int)&&(w.off===undefined||x.num(w.off))&&(w.until===undefined||w.off!==undefined&&x.num(w.until)),
 tick(e,w){
  const ok=cultureBuilt(e,w.s,'bolge_ist'),end=why=>{for(const f of cultureGuards(e,w))setFleetDefense(e,f,null,'cancel');cultureOpEnd(e,w);cultureOpNote(e,w,'Savunma çevresi kapandı',why);};
  if(ok){if(w.off!==undefined){delete w.off;delete w.until;cultureResume(e,w);}}
  else if(w.off===undefined){w.off=G.day;for(const f of cultureGuards(e,w))setFleetDefense(e,f,null,'pause');cultureOpNote(e,w,'Bölge istasyonu düştü: '+G.sys[w.s].name,'Savunma emri durdu. 30 gün içinde Yedek Komutan devralabilir.');}
  if(w.off!==undefined&&w.until===undefined){if(G.day>=w.off+30)end('İstasyon geri alınamadı.');return;}
  if(w.until!==undefined&&(G.day>=w.until||!cultureReserve(e))){end(G.day>=w.until?'Devralma süresi doldu.':'Yedek Komuta Gemisi yok oldu.');return;}
  if(!ok||w.f.length>=32)return;
  for(const f of G.fleets)if(f.e===e.id&&f.sys===w.s&&w.f.length<32&&!f.mv&&!f.path.length&&!f.combat&&!f.defenseOrder&&!f.retreating&&!f.ord&&!f.explore&&f.building===undefined&&f.jointPlan===undefined&&f.ships.length&&isArmed(f)&&!hasShipment(f)&&
   setFleetDefense(e,f,w.l.filter(id=>G.sys[id].owner===e.id),'start')&&!w.f.includes(f.id))w.f.push(f.id);
  },
 month(e,w){w.f=w.f.filter(id=>cultureFleet(e,id)?.defenseOrder);},
 text:(e,w)=>'Çevre: '+w.l.map(id=>G.sys[id].name).join(', ')+' · '+w.f.length+' filo'+(w.until!==undefined?' · devralındı, '+Math.ceil(w.until-G.day)+' gün':w.off!==undefined?' · istasyon düştü':'')};
function cultureResume(e,w){ for(const f of cultureGuards(e,w))setFleetDefense(e,f,w.l.filter(id=>G.sys[id].owner===e.id),'start'); }
CULTURE_OPS.cevre={n:'Savunma Çevresi Seç',did:'Savunma çevresi kuruldu',node:'AK0',adds:true,multi:3,go:'Çevreyi kur',cost:{etk:25},none:'Çalışan Bölge Kontrol İstasyonu yok',
 groups:e=>cultureSites(e,'bolge_ist').filter(s=>s.owner===e.id).map(s=>[s.name,[s.id]]),
 opts:(e,[s])=>G.sys.filter(x=>x.owner===e.id).sort((a,b)=>dist(a,G.sys[s])-dist(b,G.sys[s])||a.id-b.id).slice(0,16).map(x=>[x.name,[x.id]]),
 why:(e,[s,...l])=>!cultureBuilt(e,s,'bolge_ist')||G.sys[s].owner!==e.id?'Kendi sisteminde çalışan Bölge Kontrol İstasyonu yok':!l.length||l.length>3||new Set(l).size!==l.length||l.some(id=>G.sys[id]?.owner!==e.id)?'Kendi sistemlerinden bir ila üçünü seç':
  cultureOps(e,'cevre').some(w=>w.s===s)?'Bu istasyonun bir savunma çevresi var':null,
 run(e,[s,...l]){cultureOpAdd(e,{t:'cevre',s,l:l.slice().sort((a,b)=>a-b),f:[]});}};
CULTURE_OPS.cevre_sil={n:'Çevreyi kaldır',did:'Savunma çevresi kaldırıldı',node:'AK0',cost:{},none:'Kurulu çevre yok',opts:e=>cultureOps(e,'cevre').map(w=>[G.sys[w.s].name,[w.s]]),
 why:(e,[s])=>cultureOps(e,'cevre').some(w=>w.s===s)?null:'Kurulu çevre yok',
 run(e,[s]){const w=cultureOps(e,'cevre').find(w=>w.s===s);for(const f of cultureGuards(e,w))setFleetDefense(e,f,null,'cancel');cultureOpEnd(e,w);}};
CULTURE_OPS.devral={n:'Çevreyi Devral',did:'Çevre devralındı',node:'AK3',cost:{etk:30},none:'Devralınacak düşmüş istasyon yok',opts:e=>cultureOps(e,'cevre').filter(w=>w.off!==undefined&&w.until===undefined).map(w=>[G.sys[w.s].name,[w.s]]),
 why(e,[s]){const w=cultureOps(e,'cevre').find(w=>w.s===s);return !w||w.off===undefined||w.until!==undefined?'Devralınacak düşmüş istasyon yok':cultureReserve(e)?null:'Çatışmada olmayan bir Yedek Komuta Gemisi gerekli';},
 run(e,[s]){const w=cultureOps(e,'cevre').find(w=>w.s===s);w.until=G.day+45;cultureResume(e,w);}};

/* ---- Bilim: B1, BE0–BE2, BS0, BS2 ---- */
const cultureLabel=(e,f)=>cultureFleetName(f);
const cultureIdle=f=>!!f&&f.sys>=0&&!f.mv&&!f.path.length&&!f.combat&&f.building===undefined;
CULTURE_JOBS.saha={n:'Saha Deneyi',node:'B1',v:(w,x)=>x.sys(w.s)&&x.int(w.f)&&x.num(w.left,30),
 lost:(e,w)=>{const f=cultureFleet(e,w.f);return !cultureBuilt(e,w.s,'deney_ist')?'Deney İstasyonu kaybedildi.':!f||!fleetHasRole(f,'bilim')||f.sys!==w.s||f.mv?'Bilim Gemisi sistemden ayrıldı.':'';},
 wait:(e,w)=>G.sys[w.s].cr>0,
 done(e,w){for(const r of cultureOps(e,'rapor'))if(r.s===w.s)cultureOpEnd(e,r);cultureOpAdd(e,{t:'rapor',s:w.s,d:Math.floor(G.day)});cultureOpNote(e,w,'Saha raporu hazır',G.sys[w.s].name);},
 text:(e,w)=>'Saha Deneyi: '+G.sys[w.s].name+' · '+Math.ceil(w.left)+' gün'};
CULTURE_JOBS.rapor={n:'Saha raporu',node:'B1',v:(w,x)=>x.sys(w.s)&&x.int(w.d),text:(e,w)=>'Saha raporu: '+G.sys[w.s].name+' · '+Math.floor(G.day-w.d)+' gün önce'};
CULTURE_OPS.saha={n:'Saha Deneyi Ata',did:'Saha Deneyi başladı',node:'B1',adds:true,cost:{ene:30},at:(e,[id])=>cultureFleet(e,id)?.sys,none:'Deney İstasyonunun sisteminde boşta Bilim Gemisi yok',
 opts:e=>G.fleets.filter(f=>f.e===e.id&&f.ships.length&&cultureIdle(f)&&fleetHasRole(f,'bilim')&&cultureBuilt(e,f.sys,'deney_ist')).slice(0,16).map(f=>[cultureLabel(e,f),[f.id]]),
 why(e,[id]){const f=cultureFleet(e,id);return !f||!fleetHasRole(f,'bilim')||!cultureIdle(f)?'Boşta bir Bilim Gemisi seç':!cultureBuilt(e,f.sys,'deney_ist')?'Gemi, Deney İstasyonunun sisteminde olmalı':cultureOps(e,'saha').some(w=>w.s===f.sys)?'Bu istasyonda bir deney sürüyor':G.sys[f.sys].cr>0?'Yörüngede çatışma sürüyor':null;},
 run(e,[id]){const f=cultureFleet(e,id);f.auto=false;cultureOpAdd(e,{t:'saha',s:f.sys,f:id,left:30});}};

/* Özel araştırma: aylık bilim geliri kamusal dallardan önce buraya gider. k: alan (BE0) | kirici (BE2) */
const CULTURE_RESEARCH={alan:1550,kirici:1850};
CULTURE_JOBS.olcum={n:'Özel araştırma',node:'BE0',v:(w,x)=>x.sys(w.s)&&Object.hasOwn(CULTURE_RESEARCH,w.k)&&x.num(w.x,CULTURE_RESEARCH[w.k]),
 lost:cultureSiteLost('tekil_lab','Tekillik Laboratuvarı kaybedildi. Birikmiş bilim yitirildi.'),
 text:(e,w)=>(w.k==='alan'?'Alan Ölçümü: ':'Saha Kırıcı araştırması: ')+Math.floor(w.x)+' / '+CULTURE_RESEARCH[w.k]+' bilim · '+G.sys[w.s].name};
CULTURE_JOBS.alan={n:'Deney alanı',node:'BE0',v:(w,x)=>x.sys(w.s),text:(e,w)=>'Ölçülmüş alan: '+G.sys[w.s].name};
CULTURE_JOBS.tek={n:'Saha Kırıcı',node:'BE2',v:()=>true,text:()=>'Saha Kırıcı araştırması tamam · Deney Gemisi üretilebilir'};
function cultureResearch(e){
 cultureWarpResearch(e);   /* BB ile BE kardeş uzmanlıktır; iki araştırma birlikte bulunmaz */
 const w=cultureOps(e,'olcum')[0];if(!w||cultureOff(G.sys[w.s],'tekil_lab'))return;
 const n=Math.max(0,Math.min(e.res.ara||0,CULTURE_RESEARCH[w.k]-w.x));if(n){cultureGain(e,'Özel araştırma',w.s,{ara:-n});w.x+=n;}
 if(w.x<CULTURE_RESEARCH[w.k]-1e-9)return;
 cultureOpEnd(e,w);cultureOpAdd(e,w.k==='alan'?{t:'alan',s:w.s}:{t:'tek'});
 cultureOpNote(e,w,w.k==='alan'?'Alan ölçümü tamamlandı':'Saha Kırıcı araştırması tamamlandı',G.sys[w.s].name);
}
CULTURE_OPS.alan_olc={n:'Alan Ölç',did:'Alan ölçümü başladı',d:'1550 Bilim. Ölçüm bitene kadar bütün aylık bilim buraya gider.',node:'BE0',adds:true,cost:{},none:'Saha raporu olan çalışan Tekillik Laboratuvarı yok',
 opts:e=>cultureSites(e,'tekil_lab').filter(s=>cultureOps(e,'rapor').some(w=>w.s===s.id)).map(s=>[s.name,[s.id]]),
 why:(e,[s])=>!cultureBuilt(e,s,'tekil_lab')?'Çalışan Tekillik Laboratuvarı yok':!cultureOps(e,'rapor').some(w=>w.s===s)?'Önce bu sistemde Saha Deneyi yapılmalı':cultureOps(e,'alan').some(w=>w.s===s)?'Bu alan ölçüldü':cultureOps(e,'olcum').length?'Bir özel araştırma sürüyor':null,
 run(e,[s]){cultureOpAdd(e,{t:'olcum',k:'alan',s,x:0});}};
CULTURE_OPS.kirici={n:'Saha Kırıcı Araştır',did:'Saha Kırıcı araştırması başladı',d:'1850 Bilim. Araştırma bitene kadar bütün aylık bilim buraya gider.',node:'BE2',adds:true,cost:{},none:'Alanı ölçülmüş çalışan Tekillik Laboratuvarı yok',
 opts:e=>cultureOps(e,'tek').length?[]:cultureOps(e,'alan').filter(w=>cultureBuilt(e,w.s,'tekil_lab')).map(w=>[G.sys[w.s].name,[w.s]]),
 why:(e,[s])=>cultureOps(e,'tek').length?'Araştırma tamam':!cultureBuilt(e,s,'tekil_lab')||!cultureOps(e,'alan').some(w=>w.s===s)?'Alanı ölçülmüş çalışan Tekillik Laboratuvarı gerekli':cultureOps(e,'olcum').length?'Bir özel araştırma sürüyor':null,
 run(e,[s]){cultureOpAdd(e,{t:'olcum',k:'kirici',s,x:0});}};

/* BE1: reaktör başına tek yük; hazırlanma süresi tasarımda yok (30 gün, ÖNERİ) */
CULTURE_JOBS.yuk={n:'Alan yükü',node:'BE1',v:(w,x)=>x.sys(w.s)&&(w.ok===true&&w.left===undefined||w.ok===undefined&&x.num(w.left,30)),
 lost:cultureSiteLost('ileri_reaktor','İleri Reaktör kaybedildi. Alan yükü yitirildi.'),wait:(e,w)=>G.sys[w.s].cr>0,
 done(e,w){cultureOpAdd(e,{t:'yuk',s:w.s,ok:true});cultureOpNote(e,w,'Alan yükü hazır',G.sys[w.s].name);},
 text:(e,w)=>'Alan yükü: '+G.sys[w.s].name+(w.ok?' · hazır':' · '+Math.ceil(w.left)+' gün')};
CULTURE_OPS.yuk={n:'Yük Hazırla',did:'Alan yükü hazırlanıyor',node:'BE1',adds:true,cost:(e,a)=>({ene:50,min:15,...(['aet','nul'].includes(a[1])?{[a[1]]:1}:{})}),at:(e,a)=>a[0],none:'Çalışan İleri Reaktör yok',
 groups:e=>cultureSites(e,'ileri_reaktor').map(s=>[s.name,[s.id]]),opts:()=>['aet','nul'].map(r=>[RES[r].n+' ile',[r]]),
 why:(e,[s,r])=>!cultureBuilt(e,s,'ileri_reaktor')?'Çalışan İleri Reaktör yok':!['aet','nul'].includes(r)?'Malzeme geçersiz':cultureOps(e,'yuk').some(w=>w.s===s)?'Reaktörde bir yük var':G.sys[s].cr>0?'Yörüngede çatışma sürüyor':null,
 run(e,[s]){cultureOpAdd(e,{t:'yuk',s,left:30});}};

/* BE2: a–b arası etkin gün. Aylık kalkan toparlanması, alanın o ay içinde etkin olduğu gün oranında azalır. */
CULTURE_JOBS.yayici={n:'Alan Yayıcı',node:'BE2',v:(w,x)=>x.sys(w.s)&&x.int(w.f)&&x.num(w.a)&&x.num(w.b)&&w.b>=w.a&&w.b-w.a<=20,
 tick(e,w){if(G.day<w.b){const f=cultureFleet(e,w.f);if(!f||f.sys!==w.s||f.mv||!f.ships.some(sh=>sh.c==='den'))w.b=Math.max(w.a,G.day);}else if(G.day-w.b>=30)cultureOpEnd(e,w);},
 text:(e,w)=>'Alan Yayıcı: '+G.sys[w.s].name+(G.day<w.b?' · '+Math.ceil(w.b-G.day)+' gün daha etkin':' · sona erdi')};
function cultureFieldHolds(){
 if(!cultureOn())return null;let out=null;
 for(const e of G.emps)for(const w of cultureOps(e,'yayici')){const a=Math.max(G.day-30,w.a),b=Math.min(G.day,w.b);if(b>a)(out||(out=[])).push({e,s:w.s,a,b});}
 return out;
}
function cultureFieldHold(list,sid,owner){ let n=0;for(const h of list)if(h.s===sid&&h.e.war?.[owner.id])n=Math.max(n,(h.b-h.a-cultureVeil(owner,sid,h.a,h.b))/30);   /* BE3 perdesi */
 return Math.min(1,n); }
CULTURE_OPS.yayici={n:'Alan Yayıcı Kur',did:'Alan Yayıcı çalışıyor',node:'BE2',adds:true,cost:{ene:90},none:'Savaştaki bir düşman kolonisinin sisteminde boşta Deney Gemisi yok',
 opts:e=>G.fleets.filter(f=>f.e===e.id&&f.ships.some(sh=>sh.c==='den')&&cultureIdle(f)&&cultureSiege(e,f)).slice(0,16).map(f=>[cultureLabel(e,f),[f.id]]),
 why(e,[id]){const f=cultureFleet(e,id);return !f||!f.ships.some(sh=>sh.c==='den')||!cultureIdle(f)?'Boşta bir Deney Gemisi seç':!cultureSiege(e,f)?'Gemi, savaştaki bir düşman kolonisinin sisteminde olmalı':
  cultureOps(e,'yayici').some(w=>w.f===id&&w.b>G.day)?'Yayıcı zaten çalışıyor':cultureOps(e,'yuk').some(w=>w.ok)?null:'Hazır bir alan yükü gerekli';},
 run(e,[id]){cultureOpEnd(e,cultureOps(e,'yuk').find(w=>w.ok));cultureOpAdd(e,{t:'yayici',s:cultureFleet(e,id).sys,f:id,a:G.day,b:G.day+20});}};

/* BS0 */
function cultureSynthetic(col){ return Math.min(col.syn||0,col.pop); }
const cultureColony=(e,s,p)=>{const pl=G.sys[s]?.planets[p];return pl?.col&&pl.owner===e.id?pl:null;};
const cultureColonyName=pl=>pl.col?.name||pl.name;
function cultureAssemblyIssue(e,s,p){
 const pl=cultureColony(e,s,p);
 return !pl?'Kendi kolonini seç':!cultureBuilt(e,s,'montaj_tes')?'Bu sistemde çalışan Sentetik Montaj Tesisi yok':cultureOps(e,'montaj').some(w=>w.s===s)?'Tesiste bir montaj sürüyor':
  G.sys[s].cr>0?'Yörüngede çatışma sürüyor':pl.col.pop+1>(pl.col.cap??0)+1e-9?'Gezegen nüfus sınırında yer yok':null;
}
const CULTURE_SYNTH={min:110,ala:35,ene:45};
CULTURE_JOBS.montaj={n:'Montaj',node:'BS0',v:(w,x)=>x.planet(w.s,w.p)&&x.num(w.left,90),
 lost:(e,w)=>!cultureColony(e,w.s,w.p)?'Koloni kaybedildi.':cultureSiteLost('montaj_tes','Montaj Tesisi kaybedildi.')(e,w),
 wait:(e,w)=>{const c=G.sys[w.s].planets[w.p].col;return G.sys[w.s].cr>0||cultureOff(G.sys[w.s],'montaj_tes')||c.pop+1>c.cap+1e-9&&w.left<=1;},
 done(e,w){const c=G.sys[w.s].planets[w.p].col;c.syn=Math.floor(cultureSynthetic(c))+1;c.pop+=1;cultureOpNote(e,w,'Sentetik birim hazır',cultureColonyName(G.sys[w.s].planets[w.p]));},
 text:(e,w)=>'Montaj: '+cultureColonyName(G.sys[w.s].planets[w.p])+' · '+Math.ceil(w.left)+' gün'};
CULTURE_JOBS.nufus={n:'Hedef Nüfus',node:'BS0',v:(w,x)=>x.planet(w.s,w.p)&&x.int(w.n)&&w.n>0&&w.n<=500,
 lost:(e,w)=>cultureColony(e,w.s,w.p)?'':'Koloni kaybedildi.',
 month(e,w){if(cultureColony(e,w.s,w.p).col.pop+1<=w.n+1e-9)cultureCommand(e,'montaj',[w.s,w.p]);},
 text:(e,w)=>'Hedef Nüfus: '+cultureColonyName(G.sys[w.s].planets[w.p])+' · '+w.n};
const cultureAssemblyOpts=e=>cultureSites(e,'montaj_tes').flatMap(s=>s.planets.filter(p=>p.col&&p.owner===e.id).map(p=>[cultureColonyName(p)+' · '+Math.floor(p.col.pop)+'/'+p.col.cap,[s.id,p.i]]));
CULTURE_OPS.montaj={n:'Montaj Başlat',did:'Montaj başladı',node:'BS0',adds:true,cost:CULTURE_SYNTH,at:(e,a)=>a[0],none:'Montaj Tesisinin sisteminde kolonin yok',opts:cultureAssemblyOpts,why:(e,[s,p])=>cultureAssemblyIssue(e,s,p),run(e,[s,p]){cultureOpAdd(e,{t:'montaj',s,p,left:90});}};
CULTURE_OPS.montaj_dur={n:'Montajı Durdur',did:'Montaj durdu',d:'Harcanan malzeme geri gelmez.',node:'BS0',cost:{},none:'Süren montaj yok',opts:e=>cultureOps(e,'montaj').map(w=>[cultureColonyName(G.sys[w.s].planets[w.p]),[w.s]]),
 why:(e,[s])=>cultureOps(e,'montaj').some(w=>w.s===s)?null:'Süren montaj yok',run(e,[s]){cultureOpEnd(e,cultureOps(e,'montaj').find(w=>w.s===s));}};
CULTURE_OPS.nufus={n:'Hedef Nüfus',did:'Hedef değişti',d:'Nüfus hedefin altındaysa her ay başında yeni montaj başlar.',node:'BS0',adds:true,cost:{},none:'Montaj Tesisinin sisteminde kolonin yok',
 groups:cultureAssemblyOpts,opts:(e,[s,p])=>{const c=G.sys[s].planets[p].col,a=Math.floor(c.pop);return [['Kapat',[0]],...[1,2,5].map(n=>a+n).filter(n=>n<=c.cap).map(n=>[String(n),[n]]),...(c.cap>a+5?[['Sınır · '+c.cap,[c.cap]]]:[])];},
 why:(e,[s,p,n])=>!cultureColony(e,s,p)||!cultureBuilt(e,s,'montaj_tes')?'Bu sistemde çalışan Sentetik Montaj Tesisi yok':!Number.isInteger(n)||n<0||n>500?'Hedef geçersiz':n===(cultureOps(e,'nufus').find(w=>w.s===s&&w.p===p)?.n||0)?'Hedef zaten bu':null,
 run(e,[s,p,n]){const w=cultureOps(e,'nufus').find(w=>w.s===s&&w.p===p);if(!n)cultureOpEnd(e,w);else if(w)w.n=n;else cultureOpAdd(e,{t:'nufus',s,p,n});}};

/* BS2: gövde gerçek maxHull üzerinden; malzeme bittiğinde kısmi onarım */
CULTURE_JOBS.bakim={n:'Nanobot bakımı',node:'BS2',v:(w,x)=>x.int(w.f)&&Array.isArray(w.l)&&w.l.length>0&&w.l.length<=2&&w.l.every(x.int),
 lost:(e,w)=>!cultureFleet(e,w.f)?.ships.some(sh=>sh.c==='nbt')?'Nanobot Onarım Gemisi yok.':w.l.some(id=>cultureFleet(e,id))?'':'Bakımdaki filolar yok.',
 month(e,w){
  const at=cultureFleet(e,w.f);if(!cultureIdle(at)||G.sys[at.sys].cr>0)return;
  let left=100,used=0;
  const can=()=>Math.min(left,e.res.ene/8*10-used,e.res.min/3*10-used,e.res.ala/2*10-used);
  for(const id of w.l){const f=cultureFleet(e,id);if(!cultureIdle(f)||f.sys!==at.sys)continue;
   for(const sh of f.ships){if(!(sh.h<.999))continue;const max=maxHull(sh.c,e),n=Math.min((1-sh.h)*max,can());if(n<=1e-9)continue;sh.h=Math.min(1,sh.h+n/max);left-=n;used+=n;}}
  if(used)cultureGain(e,'Nanobot bakımı',at.sys,{ene:-used*.8,min:-used*.3,ala:-used*.2});},
 text:(e,w)=>'Bakım: '+w.l.map(id=>cultureFleet(e,id)).filter(Boolean).map(f=>f.name||'Filo #'+f.id).join(', ')};
CULTURE_OPS.bakim={n:'Bakım Ata',did:'Bakım atandı',node:'BS2',adds:true,multi:2,go:'Bakıma al',cost:{},none:'Nanobot Onarım Gemisiyle aynı sistemde başka filon yok',
 groups:e=>G.fleets.filter(f=>f.e===e.id&&f.ships.some(sh=>sh.c==='nbt')&&f.sys>=0).slice(0,12).map(f=>[cultureLabel(e,f),[f.id]]),
 opts:(e,[id])=>{const at=cultureFleet(e,id);return G.fleets.filter(f=>f.e===e.id&&f!==at&&f.sys===at.sys&&f.ships.length).slice(0,16).map(f=>[cultureLabel(e,f)+' · %'+Math.round(fleetHealth(f)*100),[f.id]]);},
 why(e,[id,...l]){const at=cultureFleet(e,id);return !at||!at.ships.some(sh=>sh.c==='nbt')?'Nanobot Onarım Gemisi seç':!l.length||l.length>2||new Set(l).size!==l.length||l.some(x=>x===id||cultureFleet(e,x)?.sys!==at.sys||at.sys<0)?'Aynı sistemdeki bir ya da iki başka filonu seç':null;},
 run(e,[f,...l]){const w=cultureOps(e,'bakim').find(w=>w.f===f);if(w)w.l=l;else cultureOpAdd(e,{t:'bakim',f,l});}};
CULTURE_OPS.bakim_dur={n:'Bakımı bitir',did:'Bakım bitti',node:'BS2',cost:{},none:'Süren bakım yok',opts:e=>cultureOps(e,'bakim').map(w=>[cultureLabel(e,cultureFleet(e,w.f)||{id:w.f,sys:-1}),[w.f]]),
 why:(e,[f])=>cultureOps(e,'bakim').some(w=>w.f===f)?null:'Süren bakım yok',run(e,[f]){cultureOpEnd(e,cultureOps(e,'bakim').find(w=>w.f===f));}};

/* ---- İstihbarat: S1, SM0, SM1, SM3 ---- */
const cultureOffKey=k=>k==='liman'||k==='tersane'||Object.hasOwn(STRUCTS,k)&&!STRUCTS[k].mega&&(k==='tic_ist'||k==='sensor'||!!STRUCTS[k].g||!!STRUCTS[k].culture);
/* Bir sistemde şu an görülen tesisler: { anahtar: sahip } */
function cultureFacilities(sys){
 const out={};for(const k in sys.built||{})if(cultureOffKey(k)&&(sys.owner<0||sys.owner===sys.built[k]))out[k]=sys.built[k];
 for(const p of sys.planets)if(p.col&&p.owner>=0)for(const k of ['liman','tersane'])if(p.col.b?.[k]>0)out[k]=p.owner;
 return out;
}
const cultureForeign=(e,s)=>s.owner>=0&&s.owner!==e.id&&!!e.contact?.[s.owner]&&!G.emps[s.owner].wild&&!G.emps[s.owner].dead;
CULTURE_JOBS.incele={n:'İnceleme',node:'S1',v:(w,x)=>x.sys(w.s)&&x.num(w.left,60),
 lost:(e,w)=>cultureSites(e,'egitim_buro').length?cultureForeign(e,G.sys[w.s])?'':'Sistem artık incelenebilir bir devletin değil.':'Eğitim Bürosu kalmadı.',
 done(e,w){for(const r of cultureOps(e,'kayit'))if(r.s===w.s)cultureOpEnd(e,r);
  const x=Object.keys(cultureFacilities(G.sys[w.s])).slice(0,24);cultureOpAdd(e,{t:'kayit',s:w.s,d:Math.floor(G.day),x});cultureOpNote(e,w,'İnceleme tamamlandı: '+G.sys[w.s].name,x.length?x.map(cultureFacility).join(', '):'Kayda değer tesis yok.');},
 text:(e,w)=>'İnceleme: '+G.sys[w.s].name+' · '+Math.ceil(w.left)+' gün'};
CULTURE_JOBS.kayit={n:'İnceleme kaydı',node:'S1',v:(w,x)=>x.sys(w.s)&&x.int(w.d)&&Array.isArray(w.x)&&w.x.length<=24&&w.x.every(cultureOffKey)&&(w.p===undefined||Array.isArray(w.p)&&w.p.length>0&&w.p.length<=4&&new Set(w.p).size===w.p.length&&w.p.every(x.emp)),
 text:(e,w)=>'Kayıt: '+G.sys[w.s].name+' · '+Math.floor(G.day-w.d)+' gün önce · '+(w.x.map(cultureFacility).join(', ')||'tesis yok')+(w.p?' · paylaşıldı: '+w.p.map(id=>G.emps[id]?.name||'?').join(', '):'')};
CULTURE_OPS.incele={n:'İnceleme Ata',did:'İnceleme başladı',node:'S1',adds:true,cost:{etk:15},none:'Şu an gördüğün yabancı sistem yok',
 opts(e){const home=G.sys[e.home]||G.sys[0],sees=cultureSees(e);return G.sys.filter(s=>cultureForeign(e,s)&&sees(s)).sort((a,b)=>dist(a,home)-dist(b,home)||a.id-b.id).slice(0,24).map(s=>[s.name+' · '+G.emps[s.owner].name,[s.id]]);},
 why(e,[s]){return !cultureSites(e,'egitim_buro').length?'Çalışan Eğitim Bürosu yok':!G.sys[s]||!cultureSees(e)(G.sys[s])||!cultureForeign(e,G.sys[s])?'Şu an gördüğün, tanıdığın bir devletin sistemini seç':
  cultureOps(e,'incele').some(w=>w.s===s)?'Bu sistem zaten inceleniyor':spiesUsed(e)>=spyCap(e)?'Boş ajan yok':null;},
 run(e,[s]){cultureOpAdd(e,{t:'incele',s,left:60});}};

/* SM0: e alanı hedef devlettir (misafir aynasında yeniden numaralanır) */
const cultureAgent=(e,o)=>G.emps[o]&&!G.emps[o].dead&&e.spy?.[o]?'':'Ajanın artık orada değil.';
CULTURE_JOBS.ag_plan={n:'Operasyon planı',node:'SM0',v:(w,x)=>x.emp(w.e)&&x.num(w.left,60),lost:(e,w)=>cultureAgent(e,w.e),
 done(e,w){cultureOpAdd(e,{t:'ag',e:w.e});cultureOpNote(e,w,'Örtülü ağ kuruldu',G.emps[w.e].name);},text:(e,w)=>'Ağ hazırlanıyor: '+G.emps[w.e].name+' · '+Math.ceil(w.left)+' gün'};
CULTURE_JOBS.ag={n:'Örtülü ağ',node:'SM0',v:(w,x)=>x.emp(w.e),lost:(e,w)=>cultureAgent(e,w.e),text:(e,w)=>'Ağ: '+G.emps[w.e].name};
CULTURE_OPS.ag_plan={emp:i=>i===0,n:'Operasyon Planla',did:'Operasyon planı başladı',node:'SM0',adds:true,cost:{etk:35},none:'Ajanın bulunan ve istihbaratı en az 1 olan devlet yok',
 opts:e=>G.emps.filter(o=>o!==e&&!o.dead&&!o.wild&&e.spy?.[o.id]&&intelOf(e,o.id)>=1&&!cultureNet(e,o.id)).slice(0,16).map(o=>[o.name,[o.id]]),
 why(e,[id]){const o=G.emps[id],c=spyTargetCheck(e,o);return !c.ok?c.why:!e.spy?.[id]?'Önce bu devlete ajan ata':intelOf(e,id)<1?'İstihbarat düzeyi en az 1 olmalı':cultureNet(e,id)?'Bu devlette ağın var ya da hazırlanıyor':null;},
 run(e,[id]){cultureOpAdd(e,{t:'ag_plan',e:id,left:60});}};
function cultureNet(e,id,ready){ return cultureOps(e).find(w=>(w.t==='ag'||!ready&&w.t==='ag_plan')&&w.e===id); }

/* SM1: hedef tesis canlı görüşte ya da inceleme kaydında olmalı. Uygulama, yakalanma ve kayıt runOp sabotajıyla aynı risk ve zincirden geçer. */
function cultureTargetOwner(e,s,k){
 const sys=G.sys[s];if(!sys||!cultureOffKey(k))return -1;
 if(cultureSees(e)(sys)){const o=cultureFacilities(sys)[k];return o===undefined?-1:o;}
 return cultureOps(e,'kayit').some(w=>w.s===s&&w.x.includes(k))?sys.owner:-1;
}
CULTURE_JOBS.aksat={n:'Tesis aksatma',node:'SM1',v:(w,x)=>x.emp(w.e)&&x.sys(w.s)&&cultureOffKey(w.k)&&x.num(w.left,90),
 lost:(e,w)=>cultureNet(e,w.e,true)?'':'Örtülü ağ dağıldı.',
 done(e,w){
  const sys=G.sys[w.s],o=G.emps[w.e];
  if(cultureFacilities(sys)[w.k]!==w.e){cultureOpNote(e,w,'Operasyon boşa çıktı',cultureFacility(w.k)+' artık '+o.name+' yönetiminde değil.');return;}
  const caught=rnd()<opRiskOf(e,o,OPS.sabotaj),what=cultureFacility(w.k)+' · '+sys.name;
  (sys.cOff||(sys.cOff={}))[w.k]=G.day+45;G._structAt=-1;if(typeof Commerce!=='undefined')Commerce.memoReset();
  (o.hitLog||(o.hitLog=[])).push({t:G.memAge||0,k:'sabotaj',by:e.id,caught,known:caught});if(o.hitLog.length>30)o.hitLog.shift();
  (e.opLog||(e.opLog=[])).push({t:G.memAge||0,k:'sabotaj',o:o.id,caught,actorSummary:(what+' 45 gün durdu').slice(0,120)});if(e.opLog.length>20)e.opLog.shift();
  cultureOpNote(e,w,'Tesis durdu: '+what,(caught?'Operasyon ifşa oldu; ilişki −30. Ağ dağıldı. ':'')+'45 gün çalışmayacak.');
  cultureNote(o,'culture-hit:'+o.id+':S0:'+w.s+':'+Math.floor(G.day),'Tesis aksadı: '+what,'45 gün çalışmayacak. '+(caught?'Fail: '+e.name:'Fail bilinmiyor.'));
  if(!caught)return;
  cultureOpEnd(e,cultureNet(e,o.id,true));remember(o,e.id,'sabotaj');
  e.rel[o.id]=clamp(e.rel[o.id]-30,-100,100);o.rel[e.id]=clamp(o.rel[e.id]-30,-100,100);
  if(o.ai&&o.rel[e.id]<-60&&rnd()<.3)declareWar(o,e);},
 text:(e,w)=>'Aksatma: '+cultureFacility(w.k)+' · '+G.sys[w.s].name+' · '+Math.ceil(w.left)+' gün'};
CULTURE_OPS.aksat={n:'Tesisi Aksat',did:'Operasyon hazırlanıyor',node:'SM1',adds:true,cost:{etk:55,ene:40},none:'Ağın olan bir devletin bilinen uygun tesisi yok',
 groups:e=>[['Yakalanma: '+(cultureOps(e,'ag').map(w=>G.emps[w.e].name+' %'+Math.round(opRiskOf(e,G.emps[w.e],OPS.sabotaj)*100)).join(', ')||'ağ yok'),[]]],
 opts(e){const sees=cultureSees(e),out=[];for(const w of cultureOps(e,'ag')){for(const s of G.sys){if(s.owner!==w.e&&s.owner>=0)continue;const live=sees(s),rec=!live&&cultureOps(e,'kayit').find(r=>r.s===s.id);
   if(live||rec)for(const k of live?Object.entries(cultureFacilities(s)).filter(x=>x[1]===w.e).map(x=>x[0]):s.owner===w.e?rec.x:[])out.push([cultureFacility(k)+' · '+s.name,[s.id,k]]);if(out.length>=32)return out;}}return out;},
 why(e,[s,k]){const o=cultureTargetOwner(e,s,k);return o<0||o===e.id?'Tesis bilinmiyor; önce gör ya da incele':!cultureNet(e,o,true)?'Bu devlette hazır örtülü ağın yok':cultureOps(e,'aksat').some(w=>w.e===o)?'Bu ağ bir operasyon hazırlıyor':cultureOff(G.sys[s],k)&&cultureSees(e)(G.sys[s])?'Tesis zaten durmuş':null;},
 run(e,[s,k]){cultureOpAdd(e,{t:'aksat',e:cultureTargetOwner(e,s,k),s,k,left:90});}};
/* Ay başı: süresi dolan aksatmalar kayıttan silinir */
function cultureOffSweep(){ for(const s of G.sys)if(s.cOff){for(const k in s.cOff)if(s.cOff[k]<=G.day){delete s.cOff[k];G._structAt=-1;}if(!Object.keys(s.cOff).length)delete s.cOff;} }

/* SM3: yalnız kendi mağdur kaydı; sahte kanıtı yerleştiren devletin adı verilmez */
CULTURE_JOBS.sorus={n:'Ağ soruşturması',node:'SM3',v:(w,x)=>x.num(w.left,30),
 done(e,w){
  const list=e.hitLog||[],odd=list.find(h=>h.known&&h.framed!==undefined&&!h.celiski),open=list.find(h=>!h.known&&G.emps[h.by]),out=[];
  if(open){const by=G.emps[open.by];open.known=true;open.foundAt=G.memAge||0;if(!by.dead){remember(e,by.id,'komplo');e.rel[by.id]=clamp(e.rel[by.id]-20,-100,100);}out.push((OPS[open.k]?.n||'Operasyon')+': fail '+by.name+'.');}
  if(odd){odd.celiski=true;out.push((OPS[odd.k]?.n||'Operasyon')+' kaydındaki kanıt çelişkili; '+(G.emps[odd.by]?.name||'suçlanan devlet')+' gerçek fail olmayabilir.');}
  cultureOpNote(e,w,'Ağ soruşturması bitti',out.join(' ')||'Açılacak iz bulunamadı.');},
 text:(e,w)=>'Soruşturma: '+Math.ceil(w.left)+' gün'};
CULTURE_OPS.sorus={n:'Ağı Soruştur',did:'Soruşturma başladı',node:'SM3',adds:true,cost:{etk:30},go:'Soruştur',
 why:e=>cultureOps(e,'sorus').length?'Bir soruşturma sürüyor':e.hitLog?.length?null:'Sana karşı kayıtlı bir operasyon yok',run(e){cultureOpAdd(e,{t:'sorus',left:30});}};

/* ---- salt okunur görünümler: yerelde (misafirde kendi aynasından) hesaplanır, dünyaya yazmaz ---- */
function cultureFmt(v){ const n=Math.round(v*10)/10;return (n>0?'+':n<0?'−':'')+String(Math.abs(n)).replace('.',','); }
function cultureReport(e,id){
 const rows=[],add=(n,v)=>rows.push([n,v]),name=i=>G.sys[i]?.name||'?';
 if(id==='E0'){
  const st=typeof Commerce!=='undefined'&&G.commerce?G.commerce:null,open=st?st.contracts.filter(c=>(c.a===e.id||c.b===e.id)&&!Commerce.closed(c)):[];
  const ports=typeof Commerce!=='undefined'?Commerce.terminals(e):[];
  add('Limanlar',ports.length?ports.slice(0,8).map(name).join(', ')+(ports.length>8?' +'+(ports.length-8):''):'Yok');
  for(const c of open.slice(0,12))for(const l of c.legs)add((l.e===e.id?'→ ':'← ')+G.emps[l.e===e.id?l.to:l.e].name,l.v+' '+RES[l.r].n+' · '+name(l.source)+' → '+name(l.target)+(c.once?' · tek sefer':' · '+l.every+' günde bir'));
  for(const v of st?st.convoys.filter(v=>v.to===e.id&&!Commerce.terminal(v)).slice(0,8):[])add('Gelen konvoy',v.amount+' '+RES[v.r].n+' · '+name(v.at)+' → '+name(v.target));
  for(const r of ['min','ene','yiy','ala','tuk']){
   const best=Object.values(BUILDINGS).filter(B=>B.g?.[r]>0&&!B.deposit&&!B.strategic&&(!B.tech||e.techs[B.tech])).sort((a,b)=>b.g[r]/(b.c.min||1)-a.g[r]/(a.c.min||1))[0];
   const incoming=open.filter(c=>!c.once).flatMap(c=>c.legs).filter(l=>l.to===e.id&&l.r===r).reduce((n,l)=>n+l.v*30/l.every,0);
   add('Tedarik Taslağı · '+RES[r].n,'aylık '+cultureFmt(e.inc?.[r]||0)+' · ithalat '+cultureFmt(incoming)+' · yerli: '+(best?best.n+' '+Object.entries(best.c).map(([k,v])=>v+' '+RES[k].n).join(' + ')+' → '+cultureFmt(best.g[r]):'bina yok'));
  }
 }else if(id==='A0'){
  const foes=G.emps.filter(o=>!o.dead&&!o.wild&&e.war?.[o.id]);
  if(!foes.length)add('Cephe','Savaşta değilsin');
  for(const o of foes.slice(0,8))add('Cephe · '+o.name,G.sys.filter(s=>s.owner===o.id&&RemoteConstruction.known(e,s)).length+' bilinen sistem');
  for(const f of G.fleets.filter(f=>f.e===e.id&&f.ships.length&&isArmed(f)).slice(0,12)){const d=supplyDistance(e,f);
   add(f.name||'Filo #'+f.id,(f.sys>=0?name(f.sys):'yolda → '+name(f.mv?.to))+' · ikmal %'+Math.round(fleetSupply(e,f)*100)+(d?' · hatta '+d+' atlama':' · ikmal noktasında'));}
  for(const f of G.fleets.filter(f=>f.e===e.id&&f.ships.length&&f.shipment).slice(0,8)){const t=G.fleets.find(x=>x.id===f.shipment.fleet),sid=t?(t.sys>=0?t.sys:t.mv?.to):f.shipment.sys;
   add('Takviye · '+f.ships.length+' gemi',t||sid!==undefined?(t?t.name||'Filo #'+t.id:name(sid))+' · '+(!f.path.length&&!f.mv?'bekliyor':'~'+Math.ceil(culturePathDays(e,f,f.mv?[f.mv.to,...f.path.filter((v,i)=>i||v!==f.mv.to)]:f.path))+' gün'):'hedef filo yok');}
 }else if(id==='B0'){
  for(const [k,n,tech] of [['BE0','Alan Ölç',null],['BE2','Alan Yayıcı',null],['IY1','Habitat Kur','t_habitat']]){
   const lock=cultureLockText(k),cost=k==='BE0'?1550:k==='BE2'?1850:0,w=cultureOps(e,'olcum').find(w=>w.k===(k==='BE0'?'alan':'kirici'));
   add(CULTURE_BY_ID.get(k).n+' · '+n,lock?'Kilitli':tech?(e.techs[tech]?'✓ ':'○ ')+TECHS[tech].n:w?Math.floor(w.x)+' / '+cost+' bilim':cost+' bilim');
  }
  for(const b in BRANCH){const t=e.rq?.[b]&&TECHS[e.rq[b]];add(BRANCH[b].n,t?t.n+' · '+Math.floor(e.rp[b]||0)+' / '+Math.round(techCost(e,e.rq[b])):'Araştırma seçilmedi');}
 }else if(id==='D0'){
  const kinds=[['nap','Saldırmazlık'],['pact','Ticaret'],['ally','İttifak']];
  const list=G.emps.filter(o=>o!==e&&!o.dead&&!o.wild&&!o.crisisSide&&e.contact?.[o.id]);
  if(!list.length)add('Temas','Tanıdığın devlet yok');
  for(const o of list.slice(0,16)){
   const at=!!e.war?.[o.id];
   add(o.name,at?'Savaşta · barış için iki tarafın imzası gerekir':kinds.map(([t,n])=>{
    if(treatyAlreadyActive(e,o,{t}))return n+' ✓';
    const q=dealValidity({from:e.id,to:o.id,give:[{t}],want:[],born:G.day,expires:G.day+540});
    return n+': '+(q.ok?o.name+' imzası':q.reasons[0]||'uygun değil');}).join(' · '));
  }
 }else if(id==='S0'){
  const known=G.sys.filter(s=>RemoteConstruction.known(e,s)),live=known.filter(cultureSees(e)).length;
  add('Canlı görüş',live+' sistem');add('Keşfedilmiş harita',(known.length-live)+' sistem · sahiplik eski olabilir');add('Bilinmeyen',(G.sys.length-known.length)+' sistem');
  for(const o of G.emps.filter(o=>o!==e&&!o.dead&&!o.wild&&e.contact?.[o.id]).slice(0,16)){const n=intelOf(e,o.id);
   add(o.name,n>0?'istihbarat düzeyi '+n+' · canlı':'yalnız kamu bilgisi (ad, savaş, antlaşma)');}
  for(const w of cultureOps(e,'kayit'))add('İnceleme · '+name(w.s),Math.floor(G.day-w.d)+' gün önce · '+(w.x.map(cultureFacility).join(', ')||'tesis yok'));
 }
 else if(id==='SM3')for(const h of (e.hitLog||[]).slice(-12).reverse())add((OPS[h.k]?.n||'Operasyon')+' · '+Math.max(0,(G.memAge||0)-h.t)+' ay önce',(h.known&&G.emps[h.by]?G.emps[h.by].name:'Fail bilinmiyor')+(h.celiski?' · kanıt çelişkili':''));
 return rows;
}
/* Yol süresi (gün): motorun filo hızı ve gerçek hat uzunluğu */
function culturePathDays(e,f,path){
 let at=f.sys>=0?G.sys[f.sys]:f,days=0;
 for(const id of path){const s=G.sys[id];if(!s)break;days+=dist(at,s)/Math.max(.001,fleetSpeed({...f,mv:null,sys:at===f?id:at.id}));at=s;}
 return days;
}
/* Canlı görüş ölçütü; bağlamı bir kez kurar */
function cultureSees(e){ if(e===G.p)return s=>pVis(s);const v=humanVisionContext(e).visible;return s=>v.has(s.id); }
function cultureFacility(key){ return STRUCTS[key]?.n||BUILDINGS[key]?.n||key; }
/* END KÜLTÜR-V3-AĞAÇLAR */

/* ═══ KÜLTÜR-V3-AĞAÇLAR-3 — masa: diplomasi (D1, DA, DH) ve ticaret (ET) önerileri ═══
   Üç bilgi düzeyi: (1) imzalanmış sözleşme herkese açık haberdir ve culturePublic listesinde durur; (2) bekleyen öneriyi yalnız teklif eden
   ve imzacıları görür; (3) teyitli inceleme kaydı sahibinde kalır, yalnız adı verilen alıcıya açılır (paylas).
   Masa kaydı teklif edenin ops listesindedir: p imzacılar, q yanıtlar (0 bekliyor, 1 evet, 2 hayır), u öneri no. İnsan imzacı 'yanit'
   komutuyla karar verir; AI imzacı her 10 günde mevcut teklif değerlendirmesiyle (aiRespond) yeniden bakar, RNG çekmez. Bütün imzalar
   gelince mevcut antlaşma işlevleri çalışır; hiçbir hak yalnız kültüre bağlanmaz. */
const cultureMirror=()=>typeof MP6Stars!=='undefined'&&!!MP6Stars.S?.on;
const cultureAlive=o=>!!o&&!o.dead&&!o.wild&&!o.crisisSide;
const cultureKnows=(e,id)=>Number.isInteger(id)&&id!==e.id&&cultureAlive(G.emps[id])&&!!e.contact?.[id];
const cultureContacts=e=>G.emps.filter(o=>cultureKnows(e,o.id));
const cultureName=id=>G.emps[id]?.name||'?';
const cultureHuman=o=>typeof Commerce!=='undefined'&&Commerce.human(o);
/* p alanı devlet listesi olan işler (A1 kargosunda p sistem yoludur) */
const cultureJobWho=w=>!!CULTURE_TABLES[w.t]||['guvence','teminat','kayit','hipotez'].includes(w.t);
const cultureEnvoys=e=>cultureOps(e).filter(w=>CULTURE_TABLES[w.t]?.envoy).length;
const CULTURE_TABLES={};
function cultureOffer(p,o,give,want=[]){ return {from:p.id,to:o.id,give,want,born:G.day,expires:G.day+30}; }
/* o, p'nin teklifini bugün kabul eder miydi? Dünyaya yazmaz. */
function cultureWould(p,o,give,want=[]){ return aiWithPreservedPowerCache(()=>{const f=cultureOffer(p,o,give,want);return dealQuote(f).ok&&aiRespond(o,f).v==='kabul';}); }   /* karşı teklif isteyen AI kabul etmiş sayılmaz */
function cultureSignAll(offers){
 if(!offers.length)return 'İmzalanacak yeni madde yok';
 /* Tek maddede executeDeal'in kendi işlemi yeter; ikinci tam kopya yalnız birden çok anlaşma birlikte bağlanırken alınır */
 const run=()=>{for(const f of offers)if(!executeDeal(f))return dealQuote(f).reasons?.[0]||'Anlaşma uygulanamadı';return null;};
 if(offers.length>1)return cultureAtomic(run);
 const why=run();if(why&&typeof Commerce!=='undefined')Commerce.memoReset();
 return why;
}
/* ═══ KÜLTÜR-V3-KALİTE.2A — ortak sözleşme çekirdeği ═══
   Masa kaydının (cultureTable) bütün türleri aynı kuralla yaşar; şirket, banka ve gelişmiş diplomasi yeni motor değil yeni tür ekler.
   u   öneri no: devlet içinde hiç yinelenmez (açık kayıtlar + makbuzların en büyüğünden sonra gelir).
   rev şart sayısı: alan yoksa 0. Şart değişince artar, bütün onaylar düşer; yanıt gördüğü rev'i taşır, eskisi reddedilir.
   esc rezerv: tür pays(e,w) verirse her imzacının ödeyeceği Etki / araştırma, imzası anında stoğundan ayrılır ([teklif eden, ...p] sırası).
       Kapanışta sahibine bir kez döner, imzada alıcıya bir kez geçer; solo türde kullanılmaz. Mal ödemesi yalnız kargo maddesiyle yapılır (P59 R1).
   rc  makbuz: son 16 kapanış {u,t,p,s,d,rev}. Aynı emir yeniden gelirse iş yapılmaz, sonucu söylenir.
   KALİTE.2B: sözleşmenin kimliği (teklif eden, u) çiftidir. Ekonomi Defteri olayı onu link.soz=[teklif eden, u, rev?] ile taşır (cultureAs);
       Gelen Kutusu kaydı ve bildirim kartı da aynı kimlikle tektir (cultureBox / cultureDealNote).
   Tür alanları: terms = değişebilen kayıt alanları (yoksa şart değişmez), tx = 'deal' (imza kendi işlemini açar) | 'own' (yalnız taraflara yazar) |
   yok (tam işlem), max = en çok imzacı (yoksa 4). */
const CULTURE_REVS=12,CULTURE_SLIPS=16,CULTURE_PAY=['etk','ara'];
const CULTURE_SLIP={imza:'imzalandı',ret:'reddedildi',iptal:'geri çekildi',sure:'süresi doldu',bozuk:'geçersiz kaldı'};
let _cultureTx=false;
/* fn gerekçe döndürürse ya da hata verirse dünya ve RNG önceki hâline döner. İç içe çağrı dıştaki işlemi kullanır. */
function cultureAtomic(fn,scope){
 if(_cultureTx)return fn();
 const tx=dealTxBegin(scope);let why;_cultureTx=true;
 try{why=fn();}catch(err){why='İşlem uygulanamadı';}finally{_cultureTx=false;}
 if(why){dealTxRollback(tx);cultureFirmInvalidate();if(typeof Commerce!=='undefined')Commerce.memoReset();}
 return why||null;
}
/* fn sürerken deftere yazılan her olay e'nin w.u numaralı sözleşmesine bağlanır; numarasız işte bağ yazılmaz */
function cultureAs(e,w,fn){
 if(w.u===undefined||typeof EconomyLedger==='undefined')return fn();
 const old=EconomyLedger.soz;EconomyLedger.soz=[e.id,w.u,...(w.rev?[w.rev]:[])];try{return fn();}finally{EconomyLedger.soz=old;}
}
const cultureDeal=w=>w.u!==undefined&&!!w.q&&Object.hasOwn(CULTURE_TABLES,w.t);
const cultureWho=(e,w)=>[e.id,...w.p];
/* Kimliği verilen tarafın imzada ödeyeceği toplam; ödeme yoksa null */
function cultureNeed(e,w,id,pays=CULTURE_TABLES[w.t].pays?.(e,w)||[]){ const out={};for(const p of pays)if(p.from===id)out[p.r]=(out[p.r]||0)+p.v;return Object.keys(out).length?out:null; }
function culturePaysIssue(e,w,pays=CULTURE_TABLES[w.t].pays?.(e,w)||[]){
 const who=cultureWho(e,w);
 return pays.every(p=>p.from!==p.to&&who.includes(p.from)&&who.includes(p.to)&&CULTURE_PAY.includes(p.r)&&Number.isFinite(p.v)&&p.v>0)?null:'Ödeme şartı geçersiz';
}
/* have: tarafın bu öneride zaten ayrılmış payı (şart değişirken geri döner) */
function cultureShort(e,w,id,have){ const o=G.emps[id],need=cultureNeed(e,w,id),r=need&&Object.keys(need).find(r=>stockAvailable(o,r)+(have?.[r]||0)<need[r]);return r?RES[r].n+' yetersiz':null; }
function cultureEscTake(e,w,i){
 const id=cultureWho(e,w)[i],need=cultureNeed(e,w,id);if(!need)return;
 cultureAs(e,w,()=>culturePay(G.emps[id],need,CULTURE_TABLES[w.t].n+' rezervi'));(w.esc||(w.esc=cultureWho(e,w).map(()=>0)))[i]=need;
}
function cultureEscBack(e,w,only){
 const l=w.esc;if(!l)return;
 cultureWho(e,w).forEach((id,i)=>{const n=l[i];if(!n||only!==undefined&&only!==i)return;l[i]=0;cultureAs(e,w,()=>cultureGain(G.emps[id],CULTURE_TABLES[w.t].n+' rezervi iadesi',undefined,n));});
 if(!l.some(Boolean))delete w.esc;
}
/* Bütün imzalar tamken ödeme listesi ve şartlar bir kez okunup sabitlenir; rezerv bu listeye eşit olmalıdır. Tür imzasını atarken kaydı
   değiştirir, kapatır ya da hata verirse hiçbiri olmaz. Dağıtılan yalnız sabitlenen listedir: pays yeniden çağrılmaz. */
function cultureCommit(e,w){
 const T=CULTURE_TABLES[w.t],who=cultureWho(e,w),mode=typeof T.tx==='function'?T.tx(w):T.tx;
 const pays=JSON.parse(JSON.stringify(T.pays?.(e,w)||[])),mark=()=>JSON.stringify([w.t,w.u,w.rev||0,w.p,w.q,cultureTableRec(w),w.esc||0]),seal=mark();
 const run=()=>{
  const l=w.esc||[],bad=culturePaysIssue(e,w,pays)||(who.every((id,i)=>JSON.stringify(cultureNeed(e,w,id,pays)||0)===JSON.stringify(l[i]||0))?null:'Ödeme şartı değişti');if(bad)return bad;
  const why=T.sign(e,w);if(why)return why;
  if(!e.culture?.ops?.includes(w)||mark()!==seal)return 'Şartlar imza sırasında değişti';
  if(w.esc){delete w.esc;for(const p of pays)cultureGain(G.emps[p.to],T.n+' ödemesi',undefined,{[p.r]:p.v});}
  return null;
 };
 /* Ödemesiz tek anlaşma kendi işlemini açar: executeDeal hata ya da ret durumunda kendisi geri alır */
 if(mode==='deal'&&!T.pays)try{return run();}catch(err){return 'İşlem uygulanamadı';}
 return cultureAtomic(run,mode==='own'?[...who.map(id=>G.emps[id]),G.log,G.economyHistory].filter(Boolean):undefined);
}
const cultureSlips=e=>cultureView(e).rc||CULTURE_NONE;
function cultureSlip(e,w,s){
 const st=cultureState(e),l=st.rc||(st.rc=[]);l.push({u:w.u,t:w.t,p:w.p.slice(),s,d:Math.floor(G.day),...(w.rev?{rev:w.rev}:{})});
 if(l.length>CULTURE_SLIPS)l.splice(l.reduce((m,r,i)=>r.u<l[m].u?i:m,0),1);
 cultureBox(e,w,s);
 /* İmza ve geri çekme kendi metniyle bildirilir; öteki kapanışları reddeden ve o an yanıt veren dışındaki imzacılar öğrenir */
 if(!CULTURE_TABLES[w.t].solo&&s!=='imza'&&s!=='iptal')w.p.forEach((id,i)=>{const o=G.emps[id];if(w.q[i]!==2&&id!==_cultureBy&&cultureAlive(o)&&cultureHuman(o))cultureDealNote(o,e,w,CULTURE_TABLES[w.t].n+' kapandı: '+CULTURE_SLIP[s],'Teklif eden: '+e.name);});
}
let _cultureBy=null;   /* yanıtı işlenen devlet: sonucu emrin yanıtından öğrenir */
function cultureSlipsOk(l,d,e){
 const int=v=>Number.isSafeInteger(v)&&v>=0;
 return Array.isArray(l)&&l.length>0&&l.length<=CULTURE_SLIPS&&new Set(l.map(r=>r?.u)).size===l.length&&l.every(r=>r&&int(r.u)&&Object.hasOwn(CULTURE_TABLES,r.t)&&Object.hasOwn(CULTURE_SLIP,r.s)&&int(r.d)&&
  Array.isArray(r.p)&&r.p.length>0&&r.p.length<=(CULTURE_TABLES[r.t].max||4)&&r.p.every(id=>int(id)&&id<d.emps.length&&id!==e.id)&&(r.rev===undefined||int(r.rev)&&r.rev>0&&r.rev<=CULTURE_REVS));
}
function cultureNo(e){ let last=-1;for(const w of cultureOps(e))if(w.u>last)last=w.u;for(const r of cultureSlips(e))if(r.u>last)last=r.u;return Math.max(Math.round(G.day*2)*128,last+1); }
/* Kapanmış önerinin sonucu; yalnız teklif eden ya da imzacısı öğrenir */
function cultureClosed(e,by,u){ const r=cultureSlips(G.emps[by]).find(r=>r.u===u&&(by===e.id||r.p.includes(e.id)));return 'Öneri artık açık değil'+(r?': '+CULTURE_SLIP[r.s]:''); }
function cultureNews(e,w,title,text){ recordNews({category:'politics',scope:'public',empires:[...new Set([e.id,...w.p])],key:'culture-table:'+e.id+':'+w.u,title,text}); }
function cultureTableText(e,w){ const T=CULTURE_TABLES[w.t];return T.n+': '+T.say(e,w)+' · '+w.p.map((id,i)=>cultureName(id)+(w.q[i]===1?' ✓':w.q[i]===2?' ✕':' bekleniyor')).join(', ')+' · '+Math.ceil(w.left)+' gün'; }
/* Tek önerinin imzacıya görünen satırı */
function cultureAskRow(o,w,e){ const T=CULTURE_TABLES[w.t],pay=cultureNeed(o,w,e.id);return {by:o.id,u:w.u,n:T.n,x:T.ask(o,w,e),left:Math.ceil(w.left),...(w.rev?{rev:w.rev}:{}),...(pay?{pay}:{})}; }
/* İmzacıya gelen önerilerin tamamı (ekran sayfalar). Misafirde host'un hesapladığı liste okunur */
function cultureAsks(e){
 if(!cultureOn()||!e)return CULTURE_NONE;
 if(cultureMirror())return cultureDeals(e).filter(r=>!r.s&&!r.ok);
 const out=[];
 for(const o of G.emps)if(o!==e&&!o.dead)for(const w of cultureOps(o))if(cultureDeal(w)&&w.q[w.p.indexOf(e.id)]===0)out.push(cultureAskRow(o,w,e));
 return out;
}
/* Yetki listeye bağlı değildir: yanıt, önerinin kendisini numarasıyla bulur */
function cultureAskFind(e,by,u){
 if(!cultureOn()||!e)return null;
 if(cultureMirror())return cultureAsks(e).find(x=>x.by===by&&x.u===u)||null;
 const w=cultureAskOf(e,[by,u]);return w&&!G.emps[by].dead&&w.q[w.p.indexOf(e.id)]===0?cultureAskRow(G.emps[by],w,e):null;
}
/* e'nin imzacısı olduğu açık ve son kapanan sözleşmeler (ok 1 / 2: yanıtladı, esc: ayrılan payı, s: sonuç). Host aynaya bunu koyar;
   öteki imzacıların kimliği ve kararı girmez. */
function cultureDeals(e){
 if(!cultureOn()||!e)return CULTURE_NONE;
 if(e.mpSoz)return e.mpSoz.map(r=>r.s?r:{...r,left:Math.max(0,Math.ceil(r.end-G.day))});
 const out=[];
 for(const o of G.emps)if(o!==e){
  for(const w of cultureOps(o))if(cultureDeal(w)){const i=w.p.indexOf(e.id);if(i>=0)out.push({...cultureAskRow(o,w,e),end:Math.round((G.day+w.left)*100)/100,born:cultureBorn(w),...(w.q[i]?{ok:w.q[i]}:{}),...(CULTURE_TABLES[w.t].solo?{solo:1}:{}),...(w.esc?.[i+1]?{esc:w.esc[i+1]}:{})});}
  for(const r of cultureSlips(o))if(r.p.includes(e.id))out.push({by:o.id,u:r.u,n:CULTURE_TABLES[r.t].n,s:r.s,d:r.d,...(r.rev?{rev:r.rev}:{})});
 }
 return out;
}
const cultureBorn=w=>Math.max(0,Math.floor(G.day+w.left-CULTURE_TABLES[w.t].days+1e-6));
/* Açık önerilerde e'nin ayrılmış payı: kaynak → miktar */
function cultureReserveOf(e){
 const out={};if(!cultureOn()||!e)return out;const add=n=>{for(const r in n||{})out[r]=(out[r]||0)+n[r];};
 for(const w of cultureOps(e))if(cultureDeal(w))add(w.esc?.[0]);
 if(e.mpSoz)for(const r of e.mpSoz)add(r.esc);else for(const o of G.emps)if(o!==e)for(const w of cultureOps(o))if(w.esc&&cultureDeal(w)){const i=w.p.indexOf(e.id);if(i>=0)add(w.esc[i+1]);}
 return out;
}
/* ---- Gelen Kutusu: G.p'nin taraf olduğu her sözleşme tek kayıttır (anahtar soz:<teklif eden>:<u>). Kayıt yalnız görünümdür; karar cultureCommand'dadır.
   Yanıt bekleyen öneri 'pending', kendi önerin ya da onayladığın öneri 'waiting'; kapanış makbuzdan gelir. */
const CULTURE_BOX={imza:'accepted',ret:'rejected',iptal:'cancelled',sure:'expired',bozuk:'invalid'};
const cultureBoxOn=()=>cultureOn()&&!!G.p&&!G.p.ai&&typeof DiplomaticInbox!=='undefined';
function cultureBoxRow(e,w,s){
 const me=G.p,own=e===me,T=CULTURE_TABLES[w.t],q=own?1:w.q[w.p.indexOf(me.id)];
 return {by:e.id,u:w.u,rev:w.rev||0,own,end:G.day+w.left,born:cultureBorn(w),title:(own?'Önerin: ':'')+T.n,sub:own?T.say(e,w)+' · Yanıt: '+w.p.map((id,i)=>cultureName(id)+(w.q[i]===1?' ✓':w.q[i]===2?' ✕':' bekleniyor')).join(', '):T.ask(e,w,me),
  st:!own&&T.solo&&q?q===1?'accepted':'rejected':s?CULTURE_BOX[s]:q?'waiting':'pending',why:s?'Öneri '+CULTURE_SLIP[s]:''};
}
function cultureBox(e,w,s){ if(cultureBoxOn()&&!cultureMirror()&&(e===G.p||w.p.includes(G.p.id)))DiplomaticInbox.contractPut(cultureBoxRow(e,w,s)); }
/* Günlük uzlaşma: metin yalnız değişen kayıtta yeniden kurulur. Misafir aynada bütün listeyi host satırlarından kurar. */
function cultureBoxSync(){
 if(!cultureBoxOn())return;const me=G.p,D=DiplomaticInbox,recs=new Map();for(const r of D.state().records)if(r.kind==='sozlesme')recs.set(r.key,r);
 if(me.mpSoz){
  for(const r of cultureDeals(me))D.contractPut({by:r.by,u:r.u,rev:r.rev||0,end:r.end??r.d,born:r.born??r.d,title:r.n,sub:r.x||'',st:r.s?CULTURE_BOX[r.s]:r.solo&&r.ok?r.ok===1?'accepted':'rejected':r.ok?'waiting':'pending',why:r.s?'Öneri '+CULTURE_SLIP[r.s]:'',d:r.d},recs.get(D.contractKey(r.by,r.u)));
  for(const w of cultureOps(me))if(cultureDeal(w))D.contractPut(cultureBoxRow(me,w),recs.get(D.contractKey(me.id,w.u)));
  for(const r of cultureSlips(me))D.contractPut({by:me.id,u:r.u,rev:r.rev||0,end:r.d,born:r.d,title:'Önerin: '+CULTURE_TABLES[r.t].n,sub:r.p.map(cultureName).join(', '),st:CULTURE_BOX[r.s],why:'Öneri '+CULTURE_SLIP[r.s],d:r.d},recs.get(D.contractKey(me.id,r.u)));
  return;}
 const live=new Set();let room=D.contractLimit;for(const r of recs.values())if(D.contractOpen(r))room--;   /* dolu kutuda yeni kayıt aranmaz */
 for(const e of G.emps)for(const w of cultureOps(e))if(cultureDeal(w)&&(e===me||w.p.includes(me.id))){
  const key=D.contractKey(e.id,w.u),r=recs.get(key);live.add(key);
  if(r?D.contractOpen(r)&&r.token!==String(w.rev||0):room-->0)D.contractPut(cultureBoxRow(e,w),r||null);}
 for(const [key,r] of recs)if(D.contractOpen(r)&&!live.has(key)){
  const [by,u]=key.slice(4).split(':').map(Number),x=cultureSlips(G.emps[by]).find(x=>x.u===u);D.contractEnd(r,x?CULTURE_BOX[x.s]:'invalid','Öneri '+CULTURE_SLIP[x?.s||'bozuk'],x?.d);}
}
/* Sözleşme başına tek kart: yeni durum eskisinin yerine geçer. Uzak insana mp-core'un cultureNote sarmalayıcısı bildirir. */
function cultureDealNote(o,e,w,title,sub){
 if(o!==G.p||!cultureBoxOn()){cultureNote(o,'soz:'+e.id+':'+w.u+':'+(w.rev||0),title,sub);return;}
 const key='soz:'+e.id+':'+w.u+':',r=DiplomaticInbox.contractGet(e.id,w.u);if(r&&!DiplomaticInbox.contractOpen(r)&&sub&&e===o)r.why=String(sub).slice(0,600);
 G.inbox=(G.inbox||[]).filter(n=>typeof n.key!=='string'||!n.key.startsWith(key));
 if(typeof UI!=='undefined'&&UI.notify)UI.notify({kind:r?'sozlesme':'kultur',data:r?e.id+':'+w.u+':'+(w.rev||0):CULTURE_TABLES[w.t].node,key:key+(w.rev||0),ico:'❂',cls:'sci',title,sub});   /* kutu doluysa kart Kültür ekranını açar */
}
/* Tanıdığın iki devlet arasında yürüyen açık sözleşmeler (herkese açık bilgi) */
const CULTURE_PUBLIC={pact:'Ticaret',nap:'Saldırmazlık',portTransit:'Transit izni'};
function culturePublic(e){
 if(!cultureOn()||!e)return CULTURE_NONE;
 if(cultureMirror())return e.mpCulturePublic||CULTURE_NONE;
 const l=cultureContacts(e),out=[];
 for(const a of l)for(const b of l)if(a!==b)for(const t in CULTURE_PUBLIC)if((t==='portTransit'||a.id<b.id)&&(t==='pact'?a.pact?.[b.id]:a[t]?.[b.id]>G.day))out.push({a:a.id,b:b.id,t});
 return out.slice(0,96);
}
function cultureTable(key,T){
 CULTURE_TABLES[key]=T;
 CULTURE_JOBS[key]={n:T.n,node:T.node,
  v:(w,x,d,e)=>x.int(w.u)&&x.num(w.left,T.days)&&Array.isArray(w.p)&&w.p.length>0&&w.p.length<=(T.max||4)&&new Set(w.p).size===w.p.length&&w.p.every(x.emp)&&Array.isArray(w.q)&&w.q.length===w.p.length&&w.q.every(q=>q===0||q===1||q===2)&&(w.rev===undefined||T.terms&&x.int(w.rev)&&w.rev>0&&w.rev<=CULTURE_REVS)&&
   (w.esc===undefined||!!T.pays&&Array.isArray(w.esc)&&w.esc.length===w.p.length+1&&w.esc.every((n,i)=>n===0||n&&typeof n==='object'&&(!i||w.q[i-1]===1)&&Object.keys(n).length>0&&Object.entries(n).every(([r,v])=>CULTURE_PAY.includes(r)&&x.num(v)&&v>0)))&&T.v(w,x,d,e),
  lost:(e,w)=>w.p.some(id=>!cultureAlive(G.emps[id]))?'Taraflardan biri yok oldu.':!T.solo&&w.q.includes(2)?cultureName(w.p[w.q.indexOf(2)])+' reddetti.':T.lost?.(e,w)||'',
  /* s verilmezse kapanış koşul bozulmasıdır */
  drop(e,w,s){cultureEscBack(e,w);if(T.back)cultureAs(e,w,()=>cultureGain(e,T.n+' iadesi',undefined,T.back));T.fail?.(e,w);cultureSlip(e,w,s||(!T.solo&&w.q.includes(2)?'ret':'bozuk'));},
  free(e,w){cultureEscBack(e,w);cultureSlip(e,w,'bozuk');},   /* teklif eden yok oldu */
  tick(e,w,dt){
   if(Math.floor(G.day/10)!==Math.floor((G.day-dt)/10))w.p.forEach((id,i)=>{const o=G.emps[id];if(w.q[i]||cultureHuman(o)||cultureShort(e,w,id))return;const ok=T.agree(e,o,w);if(!ok&&T.counter?.(e,o,w))return;if(ok||T.deny)cultureAnswer(e,w,i,ok?1:0);});
   if(!e.culture?.ops?.includes(w))return;
   if((w.left-=dt)<=1e-9){cultureOpEnd(e,w);this.drop(e,w,'sure');cultureOpNote(e,w,T.n+' sona erdi',T.solo&&w.q.includes(1)?'Yanıt verenlerin kararı sürüyor.':'Süre doldu, imza tamamlanmadı.');}},
  text:cultureTableText};
 CULTURE_OPS[key]={n:T.n,did:T.n+' gönderildi',d:T.d,node:T.node,panel:T.panel,...(T.ui?{ui:T.ui}:{}),adds:true,multi:T.multi,go:T.go,cost:T.cost,none:T.none||'Uygun taraf yok',empty:T.empty,groups:T.groups,opts:T.opts,emp:T.emp,
  why(e,a){return T.why(e,a)||(T.envoy&&envoysUsed(e)>=envoyCap(e)?'Boşta elçin yok':null)||(cultureOps(e,key).some(w=>w.p.join()===T.parties(e,a).join()&&JSON.stringify(T.rec(e,a))===JSON.stringify(cultureTableRec(w)))?'Aynı öneri bekliyor':null)||(T.pays?cultureTableShort(e,key,a):null);},
  host:(e,a)=>T.host?.(e,a)||null,
  run(e,a){const p=T.parties(e,a),w=cultureOpAdd(e,{t:key,u:cultureNo(e),p,q:p.map(()=>0),...T.rec(e,a),left:T.days});
   cultureEscTake(e,w,0);T.start?.(e,w);cultureBox(e,w);for(const id of p)if(cultureHuman(G.emps[id]))cultureDealNote(G.emps[id],e,w,e.name+' öneriyor: '+T.n,T.ask(e,w,G.emps[id])+' Yanıt: Gelen kutusu.');}};
}
function cultureTableRec(w){ const {t,u,p,q,left,rev,esc,...r}=w;return r; }
/* Teklif eden hem ücreti hem kendi rezervini karşılayabilmeli */
function cultureTableShort(e,key,a){
 const T=CULTURE_TABLES[key],w={t:key,p:T.parties(e,a),...T.rec(e,a)},bad=culturePaysIssue(e,w);if(bad)return bad;
 const need=cultureNeed(e,w,e.id)||{},cost=typeof T.cost==='function'?T.cost(e,a):T.cost,r=Object.keys(need).find(r=>stockAvailable(e,r)<need[r]+(cost[r]||0));
 return r?RES[r].n+' yetersiz':null;
}
function cultureAnswer(e,w,i,yes){
 const old=_cultureBy;_cultureBy=w.p[i];
 try{return cultureAs(e,w,()=>cultureAnswerRun(e,w,i,yes));}finally{_cultureBy=old;if(e.culture?.ops?.includes(w))cultureBox(e,w);}
}
function cultureAnswerRun(e,w,i,yes){
 const T=CULTURE_TABLES[w.t],J=CULTURE_JOBS[w.t],o=G.emps[w.p[i]];
 if(T.solo){
  w.q[i]=yes?1:2;const why=yes?T.each(e,o,w):null;cultureOpNote(e,w,o.name+(yes&&!why?' katıldı':' katılmadı')+': '+T.n,why||'');
  if(!w.q.includes(0)){cultureOpEnd(e,w);cultureSlip(e,w,w.q.includes(1)?'imza':'ret');}return why;}
 if(!yes){w.q[i]=2;const why=J.lost(e,w);cultureOpEnd(e,w);J.drop(e,w,'ret');cultureOpNote(e,w,J.n+' kapandı',why);return null;}
 w.q[i]=1;cultureEscTake(e,w,i+1);
 /* Son imzada öteki AI imzacılar bugünkü durumla yeniden değerlendirir; vazgeçenin payı döner, öneri açık kalır */
 let why=w.q.includes(0)?'':J.lost(e,w);
 if(!why&&!w.q.includes(0))w.p.forEach((id,j)=>{const x=G.emps[id];if(j!==i&&!cultureHuman(x)&&cultureAlive(x)&&!T.agree(e,x,w)){w.q[j]=0;cultureEscBack(e,w,j+1);cultureOpNote(e,w,x.name+' onayını geri çekti: '+T.n,'Koşullar değişti. 10 günde bir yeniden bakar.');}});
 if(w.q.includes(0)){cultureOpNote(e,w,o.name+' onayladı: '+T.n,'Öteki yanıt bekleniyor.');return null;}
 why=why||cultureCommit(e,w);cultureOpEnd(e,w);
 if(why){J.drop(e,w,'bozuk');cultureOpNote(e,w,T.n+' imzalanamadı',why);return why;}
 cultureSlip(e,w,'imza');
 cultureOpNote(e,w,T.n+' imzalandı',T.say(e,w));for(const id of w.p)if(cultureHuman(G.emps[id]))cultureDealNote(G.emps[id],e,w,T.n+' imzalandı',e.name+' · '+(T.sayTo||T.say)(e,w,G.emps[id]));
 if(!T.quiet)cultureNews(e,w,T.n+' imzalandı',e.name+': '+T.say(e,w));
 return null;
}
/* Yanıt: [teklif eden, öneri no, 0 / 1, görülen rev]. rev yoksa 0 sayılır: şartı değişmiş öneriye eski istemcinin onayı geçmez. */
CULTURE_OPS.yanit={n:'Yanıt',did:'Yanıtın iletildi',node:null,cost:{},emp:i=>i===0,
 why(e,[by,u,yes,rev=0]){const q=[0,1].includes(yes)&&cultureAskFind(e,by,u);return !q?G.emps[by]?cultureClosed(e,by,u):'Öneri artık açık değil':(q.rev||0)!==rev?'Şartlar değişti; yeni öneriyi inceleyip yeniden yanıtla':yes&&q.pay?cultureStockShort(e,q.pay):null;},
 host(e,a){const w=cultureAskOf(e,a);return a[2]===1&&w&&CULTURE_TABLES[w.t].lost?.(G.emps[a[0]],w)||null;},
 run(e,[by,u,yes]){const w=cultureAskOf(e,[by,u]),why=cultureAnswer(G.emps[by],w,w.p.indexOf(e.id),yes===1);return why?'İmzalanamadı: '+why:undefined;}};
const cultureStockShort=(e,need)=>{const r=missingStock(e,need);return r?RES[r].n+' yetersiz':null;};
const cultureOwnTable=(e,u)=>cultureOps(e).find(w=>w.u===u&&w.q&&CULTURE_TABLES[w.t]);
/* Geri çekme süre dolumuyla aynı kapanır: gönderme bedeli dönmez, rezerv ve iadeli bedel bir kez döner */
CULTURE_OPS.geri_cek={n:'Öneriyi Geri Çek',did:'Öneri geri çekildi',node:null,cost:{},why:(e,[u])=>cultureOwnTable(e,u)?null:cultureClosed(e,e.id,u),
 run(e,[u]){const w=cultureOwnTable(e,u);cultureOpEnd(e,w);CULTURE_JOBS[w.t].drop(e,w,'iptal');for(const id of w.p)if(cultureHuman(G.emps[id]))cultureDealNote(G.emps[id],e,w,e.name+' öneriyi geri çekti: '+CULTURE_TABLES[w.t].n,'');}};
/* Şart değiştirme: [öneri no, görülen rev, ...türün kendi argümanları]. Taraflar ve terms dışındaki alanlar aynı kalır, son gün uzamaz, bedel yeniden alınmaz. */
function cultureTerms(e,[u,rev,...a],host){
 const w=cultureOwnTable(e,u),T=w&&CULTURE_TABLES[w.t],no=why=>({why});
 if(!w)return no(cultureClosed(e,e.id,u));if(!T.terms)return no('Bu öneride şart değiştirilemez');
 if((w.rev||0)!==rev)return no('Şartlar değişti; güncel öneriyi aç');if((w.rev||0)>=CULTURE_REVS)return no('Şartlar en çok '+CULTURE_REVS+' kez değişir');
 const st=e.culture,ops=st.ops;let why,rec,p;
 st.ops=ops.filter(x=>x!==w);   /* "bu devlete önerin açık" kuralı değişen önerinin kendisini saymaz */
 try{why=T.why(e,a)||(host?T.host?.(e,a):null);if(!why){rec=T.rec(e,a);p=T.parties(e,a);}}finally{st.ops=ops;}
 if(why)return no(why);
 const old=cultureTableRec(w),rest=x=>JSON.stringify(Object.keys(x).filter(k=>!T.terms.includes(k)).sort().map(k=>[k,x[k]]));
 if(p.join()!==w.p.join()||rest(rec)!==rest(old))return no('Yalnız şart değişir; başka taraf ya da konu için yeni öneri aç');
 if(T.terms.every(k=>rec[k]===old[k]))return no('Şartlar aynı');
 const next={t:w.t,p:w.p,...rec},bad=culturePaysIssue(e,next)||cultureShort(e,next,e.id,w.esc?.[0]);
 return bad?no(bad):{why:null,w,T,rec};
}
CULTURE_OPS.revize={n:'Şartı Değiştir',did:'Yeni şartlar gönderildi; önceki onaylar düştü',node:null,cost:{},
 emp:(i,a,e)=>{const w=i>1&&e&&cultureOwnTable(e,a[0]);return !!w&&!!CULTURE_OPS[w.t]?.emp?.(i-2,a.slice(2),e);},
 why:(e,a)=>cultureTerms(e,a).why,host:(e,a)=>cultureTerms(e,a,true).why||null,
 run(e,a){
  const {w,T,rec}=cultureTerms(e,a,true);cultureEscBack(e,w);for(const k of T.terms)delete w[k];
  Object.assign(w,rec);w.q=w.p.map(()=>0);w.rev=(w.rev||0)+1;cultureEscTake(e,w,0);cultureBox(e,w);
  for(const id of w.p)if(cultureHuman(G.emps[id]))cultureDealNote(G.emps[id],e,w,e.name+' şartları değiştirdi: '+T.n,T.ask(e,w,G.emps[id])+' Önceki onay geçersiz. Yanıt: Gelen kutusu.');
 }};
function cultureAskOf(e,[by,u]){ return cultureMirror()||!G.emps[by]?null:cultureOps(G.emps[by]).find(w=>w.u===u&&w.q&&w.p.includes(e.id)); }

const cultureWar=(a,b)=>!!(G.emps[a]?.war?.[b]||G.emps[b]?.war?.[a]);
const cultureMeet=l=>{for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=G.emps[l[i]],b=G.emps[l[j]];if(!a.contact?.[b.id]||!b.contact?.[a.id])return a.name+' ile '+b.name+' birbirini tanımıyor';if(diploBlocked(a,b))return a.name+' ile '+b.name+' arasında diplomasi kapalı';}return null;};
const cultureContactRows=e=>cultureContacts(e).slice(0,24).map(o=>[o.name,[o.id]]);

/* D1: ben + iki devlet, aynı antlaşma, üç çift birlikte. Antlaşma harcı mevcut kurala göre ayrıca alınır. */
const CULTURE_AGENDA={nap:'Saldırmazlık',pact:'Ticaret anlaşması'};
const cultureAgendaOffers=(e,w)=>[[e.id,w.p[0]],[e.id,w.p[1]],[w.p[0],w.p[1]]].filter(([a,b])=>!treatyAlreadyActive(G.emps[a],G.emps[b],{t:w.k})).map(([a,b])=>cultureOffer(G.emps[a],G.emps[b],[{t:w.k}]));
cultureTable('gundem',{terms:['k'],tx:'deal',n:'Ortak Gündem',node:'D1',days:30,envoy:true,cost:{etk:12},d:'Sen ve iki devlet aynı antlaşmayı birlikte imzalar. Bir elçi ister.',multi:2,go:'Gündemi öner',none:'Tanıdığın iki devlet yok',emp:i=>i>0,
 groups:()=>Object.entries(CULTURE_AGENDA).map(([k,n])=>[n,[k]]),opts:cultureContactRows,
 parties:(e,a)=>a.slice(1),rec:(e,a)=>({k:a[0]}),v:w=>Object.hasOwn(CULTURE_AGENDA,w.k)&&w.p.length===2,
 say:(e,w)=>CULTURE_AGENDA[w.k]+' · '+[e.id,...w.p].map(cultureName).join(', '),ask:(e,w)=>'Üç devlet arasında '+CULTURE_AGENDA[w.k]+': '+[e.id,...w.p].map(cultureName).join(', ')+'.',
 why:(e,[k,...l])=>!Object.hasOwn(CULTURE_AGENDA,k)?'Gündem geçersiz':l.length!==2||l[0]===l[1]||!l.every(id=>cultureKnows(e,id))?'Tanıdığın iki farklı devlet seç':l.some(id=>cultureWar(e.id,id))?'Seçtiğin devletle savaştasın':null,
 host(e,[k,...l]){const why=cultureMeet([e.id,...l]);if(why)return why;const f=cultureAgendaOffers(e,{k,p:l});return f.length?null:'Bu antlaşma üç devlet arasında zaten yürürlükte';},
 agree:(e,o,w)=>cultureAgendaOffers(e,w).filter(f=>f.from===o.id||f.to===o.id).every(f=>cultureWould(G.emps[f.from===o.id?f.to:f.from],o,f.give)),
 sign:(e,w)=>cultureSignAll(cultureAgendaOffers(e,w))});

/* DA0 / DA2: arabulucu savaşın tarafı değildir; savaş defterini mevcut barış ve statüko işlevleri kapatır */
const CULTURE_PEACE={baris:'Barış',statuko:'Statüko'};
const cultureTired=(a,b)=>(a.exh?.[b.id]||0)>=STATUS_QUO_EXH*.8;
const culturePeaceYes=(o,x,k)=>k==='statuko'?canStatusQuo(o,x).ok&&(cultureTired(o,x)||cultureWould(x,o,[{t:'peace'}])):cultureTired(o,x)||cultureWould(x,o,[{t:'peace'}]);
const culturePeaceOffer=([a,b])=>{const x=G.emps[a],y=G.emps[b];return (x.res.etk||0)>=(y.res.etk||0)?cultureOffer(x,y,[{t:'peace'}]):cultureOffer(y,x,[{t:'peace'}]);};
const cultureWarPairs=l=>{const out=[];for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++)if(cultureWar(l[i],l[j]))out.push([l[i],l[j]]);return out;};
const cultureKnownWars=e=>knownWarPairs(e).filter(p=>!p.player&&cultureKnows(e,p.a)&&cultureKnows(e,p.b));
cultureTable('masa',{terms:['k'],tx:w=>w.k==='baris'?'deal':null,n:'Arabulucu Masası',node:'DA0',days:60,envoy:true,cost:{etk:30},d:'Bildiğin bir savaşın iki tarafına barış ya da statüko önerir. Bir elçi ister. Barış harcını etkisi çok olan taraf öder.',none:'Tarafı olmadığın, bildiğin bir savaş yok',emp:i=>i<2,
 groups:e=>cultureKnownWars(e).slice(0,24).map(p=>[cultureName(p.a)+' ↔ '+cultureName(p.b),[p.a,p.b]]),opts:()=>Object.entries(CULTURE_PEACE).map(([k,n])=>[n+' öner',[k]]),
 parties:(e,a)=>a.slice(0,2),rec:(e,a)=>({k:a[2]}),v:w=>Object.hasOwn(CULTURE_PEACE,w.k)&&w.p.length===2,
 say:(e,w)=>CULTURE_PEACE[w.k]+' · '+w.p.map(cultureName).join(' ↔ '),ask:(e,w,o)=>cultureName(w.p.find(id=>id!==o.id))+' ile '+CULTURE_PEACE[w.k].toLocaleLowerCase('tr')+'.',
 why:(e,[a,b,k])=>!Object.hasOwn(CULTURE_PEACE,k)?'Öneri geçersiz':!cultureKnownWars(e).some(p=>p.a===Math.min(a,b)&&p.b===Math.max(a,b))?'Tarafı olmadığın, bildiğin bir savaş seç':null,
 lost:(e,w)=>cultureWar(...w.p)?'':'Savaş zaten bitti.',agree:(e,o,w)=>culturePeaceYes(o,G.emps[w.p.find(id=>id!==o.id)],w.k),
 sign(e,w){if(w.k==='baris')return cultureSignAll([culturePeaceOffer(w.p)]);const r=statusQuoPeace(G.emps[w.p[0]],G.emps[w.p[1]]);return r.ok?null:r.why;}});
cultureTable('taviz',{tx:'deal',n:'Barış Konferansı',node:'DA2',days:90,envoy:true,cost:{etk:50},d:'Çalışan Konferans Salonu ve bir elçi ister. Seçtiğin en çok dört devlet arasındaki bütün savaşlar birlikte biter ya da hiçbiri bitmez.',multi:4,go:'Konferansı çağır',none:'Tarafı olmadığın, bildiğin bir savaş yok',emp:()=>true,
 groups:e=>cultureSites(e,'konf_salonu').length?[['',[]]]:[],opts:e=>{const s=new Set(cultureKnownWars(e).flatMap(p=>[p.a,p.b]));return cultureContactRows(e).filter(([,[id]])=>s.has(id));},
 parties:(e,a)=>a.slice(),rec:()=>({}),v:w=>w.p.length>=2,say:(e,w)=>'Barış · '+w.p.map(cultureName).join(', '),ask:(e,w,o)=>'Şu savaşların birlikte bitmesi: '+cultureWarPairs(w.p).filter(p=>p.includes(o.id)).map(p=>cultureName(p.find(id=>id!==o.id))).join(', ')+'.',
 why(e,l){if(!cultureSites(e,'konf_salonu').length)return 'Çalışan Konferans Salonu gerekli';if(l.length<2||l.length>4||new Set(l).size!==l.length||!l.every(id=>cultureKnows(e,id)))return 'Tanıdığın iki ila dört devlet seç';
  const k=cultureKnownWars(e);return l.every(id=>k.some(p=>[p.a,p.b].includes(id)&&l.includes(p.a)&&l.includes(p.b)))?null:'Seçtiğin her devletin seçilenlerden biriyle savaşı olmalı';},
 lost:(e,w)=>!cultureSites(e,'konf_salonu').length?'Konferans Salonu kalmadı.':w.p.every(id=>cultureWarPairs(w.p).some(p=>p.includes(id)))?'':'Cephe değişti: taraflardan birinin savaşı bitti.',
 agree:(e,o,w)=>cultureWarPairs(w.p).filter(p=>p.includes(o.id)).every(p=>culturePeaceYes(o,G.emps[p.find(id=>id!==o.id)],'baris')),sign:(e,w)=>cultureSignAll(cultureWarPairs(w.p).map(culturePeaceOffer))});

/* DA1: iki imzacının teminatı defterde ayrı durur (h). Savaşı başlatanın payı ötekine geçer; hiçbir devlet savaşa çekilmez. */
const CULTURE_BOND={etk:30};
const cultureBondEnds=(e,w)=>w.p.length===1?[e.id,w.p[0]]:w.p;
/* Teminatı dağıtır; ödenen toplam aynen geri döner. Suçlu payı yoksa her taraf kendi teminatını alır. */
function cultureBondFree(e,w,guilty){
 const [a,b]=cultureBondEnds(e,w),h=w.h,give=(id,n)=>{if(n>0&&G.emps[id])cultureGain(G.emps[id],CULTURE_JOBS[w.t].n+' teminatı',undefined,{etk:n});};
 w.h=[0,0];if(guilty===a)give(b,h[0]+h[1]);else if(guilty===b)give(a,h[0]+h[1]);else{give(a,h[0]);give(b,h[1]);}
}
function cultureBondTake(e,w){
 const ends=cultureBondEnds(e,w).map(id=>G.emps[id]),poor=ends.find(o=>(o.res.etk||0)<CULTURE_BOND.etk);if(poor)return poor.name+' teminat için '+CULTURE_BOND.etk+' Etki bulamadı';
 for(const o of ends)culturePay(o,CULTURE_BOND,CULTURE_TABLES[w.t].n);return null;
}
const cultureBondOk=(w,x)=>Array.isArray(w.p)&&[1,2].includes(w.p.length)&&w.p.every(x.emp)&&Array.isArray(w.h)&&w.h.length===2&&w.h.every(n=>x.num(n,CULTURE_BOND.etk))&&(w.u===undefined||x.int(w.u));
function cultureAggressor(a,b){ const x=G.emps[a].warDefense?.[b],y=G.emps[b].warDefense?.[a];return x&&y&&x.defensive!==y.defensive?(x.defensive?b:a):null; }
CULTURE_JOBS.guvence={n:'Karşılıklı Güvence',node:'DA1',v:(w,x)=>cultureBondOk(w,x)&&x.num(w.left,180),free:cultureBondFree,
 lost(e,w){const [a,b]=cultureBondEnds(e,w);return cultureWar(a,b)?'Güvence bozuldu: '+(G.emps[cultureAggressor(a,b)]?.name||'taraflar')+' savaş açtı.':!cultureAlive(G.emps[a])||!cultureAlive(G.emps[b])?'Taraflardan biri yok oldu.':'';},
 drop(e,w){const [a,b]=cultureBondEnds(e,w);cultureBondFree(e,w,cultureWar(a,b)?cultureAggressor(a,b):null);},
 done(e,w){cultureBondFree(e,w);cultureOpNote(e,w,'Güvence süresi doldu','Teminatlar geri verildi.');},
 text:(e,w)=>'Güvence: '+cultureBondEnds(e,w).map(cultureName).join(' ↔ ')+' · '+Math.ceil(w.left)+' gün'};
/* a bu devletin kendisi olabilir; b her zaman tanınan başka bir devlettir */
const culturePairGroups=e=>{const l=cultureContacts(e).slice(0,12),out=l.map(o=>['Sen ↔ '+o.name,[e.id,o.id]]);for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++)out.push([l[i].name+' ↔ '+l[j].name,[l[i].id,l[j].id]]);return out;};
const culturePairWhy=(e,a,b)=>a===b||!cultureKnows(e,b)||a!==e.id&&!cultureKnows(e,a)?'İki farklı devlet seç':cultureWar(a,b)&&(a===e.id||cultureKnownWars(e).some(p=>p.a===Math.min(a,b)&&p.b===Math.max(a,b)))?'Bu iki devlet savaşta':null;
const culturePairParties=(e,[a,b])=>a===e.id?[b]:[a,b];
const culturePairIds=(e,w)=>w.p.length===1?[e.id,w.p[0]]:w.p;
cultureTable('guvence_oner',{tx:'own',n:'Güvence Öner',node:'DA1',days:60,cost:{},d:'İki imzacı 30\'ar Etki yatırır. 6 ay içinde savaş açanın teminatı ötekine geçer; kimse savaşa çekilmez.',emp:()=>true,
 groups:culturePairGroups,opts:null,parties:culturePairParties,rec:()=>({}),v:w=>w.p.length<=2,go:'Güvence öner',
 say:(e,w)=>culturePairIds(e,w).map(cultureName).join(' ↔ ')+' · 30 Etki',ask:(e,w,o)=>cultureName(culturePairIds(e,w).find(id=>id!==o.id))+' ile 6 aylık güvence, 30 Etki teminat.',
 why:(e,[a,b])=>culturePairWhy(e,a,b)||(cultureOps(e,'guvence').some(w=>culturePairIds(e,w).join()===[a,b].join())?'Bu iki devletin güvencesi sürüyor':a===e.id&&(e.res.etk||0)<30?'Etki yetersiz':null),
 host:(e,[a,b])=>cultureMeet([a,b])||(cultureWar(a,b)?'Bu iki devlet savaşta':null),lost:(e,w)=>cultureWar(...culturePairIds(e,w))?'Taraflar savaşta.':'',
 agree(e,o,w){const x=G.emps[culturePairIds(e,w).find(id=>id!==o.id)];return (o.res.etk||0)>=60&&(o.rel[x.id]||0)>=-30&&aiWithPreservedPowerCache(()=>aiKnownPower(o,x)>=totalPower(o)*.6);},
 sign(e,w){const why=cultureBondTake(e,w);if(!why)cultureOpAdd(e,{t:'guvence',u:w.u,p:w.p,h:[30,30],left:180});return why;}});

/* DA3: transit ve ambargo ayrı maddedir */
const CULTURE_NORMAL={transit:'Karşılıklı liman transiti',ambargo:'Ambargoların kalkması'};
const cultureEmbargoed=(a,b)=>!!(G.emps[a].embargo?.[b]||G.emps[b].embargo?.[a]);
const cultureTransitOffer=([a,b])=>{const x=G.emps[a],y=G.emps[b],t=(p,o)=>treatyAlreadyActive(p,o,{t:'portTransit'})?[]:[{t:'portTransit'}];return cultureOffer(x,y,t(x,y),t(y,x));};
cultureTable('gecis',{terms:['k'],tx:w=>w.k==='transit'?'deal':null,n:'Geçiş Taahhüdü',node:'DA3',days:45,cost:{etk:18},d:'İki devlet arasında 360 günlük karşılıklı transit ya da ambargoların kalkması. İkisi ayrı önerilir.',emp:i=>i<2,
 groups:culturePairGroups,opts:()=>Object.entries(CULTURE_NORMAL).map(([k,n])=>[n,[k]]),parties:culturePairParties,rec:(e,a)=>({k:a[2]}),v:w=>w.p.length<=2&&Object.hasOwn(CULTURE_NORMAL,w.k),
 say:(e,w)=>CULTURE_NORMAL[w.k]+' · '+culturePairIds(e,w).map(cultureName).join(' ↔ '),ask:(e,w,o)=>cultureName(culturePairIds(e,w).find(id=>id!==o.id))+' ile: '+CULTURE_NORMAL[w.k]+'.',
 why:(e,[a,b,k])=>!Object.hasOwn(CULTURE_NORMAL,k)?'Madde geçersiz':culturePairWhy(e,a,b),
 host(e,[a,b,k]){const why=cultureMeet([a,b])||(cultureWar(a,b)?'Bu iki devlet savaşta':null);if(why)return why;if(k==='ambargo')return cultureEmbargoed(a,b)?null:'Aralarında kişisel ambargo yok';const f=cultureTransitOffer([a,b]);if(!f.give.length&&!f.want.length)return 'Transit iki yönde de açık';const q=dealQuote(f);return q.ok?null:q.reasons[0];},
 lost:(e,w)=>cultureWar(...culturePairIds(e,w))?'Taraflar savaşta.':'',
 agree(e,o,w){const ids=culturePairIds(e,w),x=G.emps[ids.find(id=>id!==o.id)];if(w.k==='ambargo')return trustOf(o,x.id)>embargoThreshold(o)&&!embargoSevereMemory(o,x.id);
  const f=cultureTransitOffer([x.id,o.id]);return cultureWould(x,o,f.give,f.want);},
 sign(e,w){const ids=culturePairIds(e,w);if(w.k==='transit')return cultureSignAll([cultureTransitOffer(ids)]);
  let n=0;for(const [a,b] of [ids,[ids[1],ids[0]]])if(G.emps[a].embargo?.[b]&&setEmbargo(G.emps[a],G.emps[b],false,'Geçiş Taahhüdü'))n++;return n?null:'Ambargo zaten kalkmış';}});

/* DH0: 60 gün açık duran şartlı teklif; koşullar uyunca mevcut anlaşma kapısından imzalanır */
const CULTURE_GIVE={transit:['Transit izni',()=>[{t:'portTransit'}]],pakt:['Ticaret anlaşması',()=>[{t:'pact'}]],kargo:['60 Mineral kargosu',()=>[{t:'cargo',r:'min',v:60}]]};
const CULTURE_WANT={gecis:['Geçiş hakkı',()=>[{t:'passage'}]],nap:['Saldırmazlık',()=>[{t:'nap'}]],istihbarat:['İstihbarat paylaşımı',()=>[{t:'intel'}]]};
const cultureCondOffer=(e,w)=>cultureOffer(e,G.emps[w.p[0]],CULTURE_GIVE[w.k][1](),CULTURE_WANT[w.j][1]());
cultureTable('ortaklik',{terms:['k','j'],tx:'deal',n:'Şartlı Ortaklık',node:'DH0',days:60,cost:{etk:25},d:'Karşılıklı teklif 60 gün açık kalır; karşı taraf uygun bulduğu gün imzalanır. Antlaşma harcı ayrıca alınır.',none:'Tanıdığın devlet yok',emp:i=>i===0,
 groups:cultureContactRows,opts:()=>Object.entries(CULTURE_GIVE).flatMap(([g,[gn]])=>Object.entries(CULTURE_WANT).map(([w,[wn]])=>[gn+' → '+wn,[g,w]])),
 parties:(e,a)=>[a[0]],rec:(e,a)=>({k:a[1],j:a[2]}),v:w=>w.p.length===1&&Object.hasOwn(CULTURE_GIVE,w.k)&&Object.hasOwn(CULTURE_WANT,w.j),
 say:(e,w)=>CULTURE_GIVE[w.k][0]+' → '+CULTURE_WANT[w.j][0]+' · '+cultureName(w.p[0]),ask:(e,w)=>'Alırsın: '+CULTURE_GIVE[w.k][0]+'. Verirsin: '+CULTURE_WANT[w.j][0]+'.',
 why:(e,[id,g,w])=>!Object.hasOwn(CULTURE_GIVE,g)||!Object.hasOwn(CULTURE_WANT,w)?'Teklif geçersiz':!cultureKnows(e,id)?'Tanıdığın bir devlet seç':cultureWar(e.id,id)?'Bu devletle savaştasın':cultureOps(e,'ortaklik').some(x=>x.p[0]===id)?'Bu devlete şartlı teklifin açık':null,
 host:(e,[id,g,w])=>cultureMeet([e.id,id])||(treatyAlreadyActive(G.emps[id],e,CULTURE_WANT[w][1]()[0])?CULTURE_WANT[w][0]+' zaten yürürlükte':null),
 lost:(e,w)=>cultureWar(e.id,w.p[0])?'Savaş başladı.':'',agree:(e,o,w)=>{const f=cultureCondOffer(e,w);return cultureWould(e,o,f.give,f.want);},sign:(e,w)=>cultureSignAll([cultureCondOffer(e,w)])});

/* DH1: her müttefik kendi ambargosuna ayrı karar verir; biri ayrılsa ötekiler sürer */
const cultureAllies=e=>cultureContacts(e).filter(o=>e.ally?.[o.id]||typeof findFed==='function'&&!!findFed(e)&&findFed(e).members.includes(o.id));
cultureTable('yaptirim',{n:'Yaptırım Taahhüdü',node:'DH1',days:90,solo:true,multi:4,go:'Yaptırımı öner',cost:{etk:40},d:'Hedefe ambargo koyarsın; seçtiğin müttefikler kendi ambargolarına ayrı karar verir.',none:'Müttefikin ya da hedefin yok',emp:()=>true,
 groups:e=>cultureContacts(e).filter(o=>!protectedDiplomaticPair(e,o)).slice(0,24).map(o=>['Hedef: '+o.name,[o.id]]),opts:(e,[t])=>cultureAllies(e).filter(o=>o.id!==t).slice(0,16).map(o=>[o.name,[o.id]]),
 parties:(e,a)=>a.slice(1),rec:(e,a)=>({e:a[0]}),v:(w,x)=>x.emp(w.e)&&!w.p.includes(w.e),
 say:(e,w)=>'Ambargo · hedef '+cultureName(w.e),ask:(e,w)=>cultureName(w.e)+' devletine ambargo koyman.',
 why:(e,[t,...l])=>!cultureKnows(e,t)||protectedDiplomaticPair(e,G.emps[t])?'Ambargo koyabileceğin bir hedef seç':!l.length||l.length>4||new Set(l).size!==l.length||l.includes(t)||!l.every(id=>cultureAllies(e).some(o=>o.id===id))?'En çok dört müttefik seç':cultureOps(e,'yaptirim').some(w=>w.e===t)?'Bu hedefe karşı bir yaptırım açık':null,
 start(e,w){if(!e.embargo?.[w.e])setEmbargo(e,G.emps[w.e],true,'Yaptırım Taahhüdü');},lost:(e,w)=>!cultureAlive(G.emps[w.e])?'Hedef yok oldu.':e.embargo?.[w.e]?'':'Kendi ambargon kalktı.',
 agree(e,o,w){const T=G.emps[w.e],tie=embargoTradeTies(o,T);return !!o.contact?.[T.id]&&!protectedDiplomaticPair(o,T)&&!embargoOn(o,T.id)&&!tie.pact&&!tie.contracts&&(trustOf(o,T.id)<0||embargoSevereMemory(o,T.id))&&(o.rel[e.id]||0)>(o.rel[T.id]||0);},
 each(e,o,w){const T=G.emps[w.e];return !o.contact?.[T.id]?'Hedefi tanımıyor':embargoOn(o,T.id)?'Ambargosu zaten var':setEmbargo(o,T,true,'Yaptırım Taahhüdü')?null:'Ambargo uygulanamadı';}});

/* DH2: somut tek talep. Kabul de ret de ilişkiyi bozar; savaş ya da ambargo kendiliğinden başlamaz. */
const CULTURE_DEMAND={pakt:'ticaret anlaşmasını bozsun',izin:'transit iznini geri alsın',liman:'bana 360 gün transit versin'};
const cultureDemandOffer=(e,w)=>cultureOffer(e,G.emps[w.p[0]],[],[{t:'portTransit'}]);
const cultureDemandIssue=(x,k,y)=>k==='pakt'?(x.pact?.[y]?null:'Bu ticaret anlaşması yürürlükte değil'):k==='izin'?(x.portTransit?.[y]>G.day?null:'Bu transit izni yürürlükte değil'):null;
cultureTable('ultimatom',{terms:['k','e'],n:'Ültimatom',node:'DH2',days:120,cost:{etk:55},d:'Tek somut talep. İlişki kabulde 18, rette 12 düşer. Ret kendiliğinden savaş ya da ambargo başlatmaz.',none:'Talep edilebilecek açık sözleşme yok',emp:i=>i===0||i===2,
 groups:e=>cultureContacts(e).filter(o=>!cultureWar(e.id,o.id)&&!protectedDiplomaticPair(e,o)).slice(0,24).map(o=>[o.name,[o.id]]),
 opts:(e,[id])=>[['Bana liman transiti',['liman',id]],...culturePublic(e).filter(p=>p.t==='pact'&&(p.a===id||p.b===id)).map(p=>{const y=p.a===id?p.b:p.a;return [cultureName(y)+' ile ticareti bitir',['pakt',y]];}),...culturePublic(e).filter(p=>p.t==='portTransit'&&p.a===id).map(p=>[cultureName(p.b)+' transit iznini geri al',['izin',p.b]])],
 parties:(e,a)=>[a[0]],rec:(e,a)=>({k:a[1],...(a[1]==='liman'?{}:{e:a[2]})}),v:(w,x)=>w.p.length===1&&Object.hasOwn(CULTURE_DEMAND,w.k)&&(w.k==='liman'?w.e===undefined:x.emp(w.e)&&w.e!==w.p[0]),
 say:(e,w)=>cultureName(w.p[0])+(w.k==='liman'?' ':', '+cultureName(w.e)+' ile ')+CULTURE_DEMAND[w.k],ask:(e,w)=>'Talep: '+(w.k==='liman'?'':cultureName(w.e)+' ile ')+CULTURE_DEMAND[w.k].replace('bana',e.name+' devletine')+'.',
 why:(e,[id,k,y])=>!Object.hasOwn(CULTURE_DEMAND,k)?'Talep geçersiz':!cultureKnows(e,id)||cultureWar(e.id,id)||protectedDiplomaticPair(e,G.emps[id])?'Savaşta ya da korumada olmayan tanıdığın bir devlet seç':k!=='liman'&&(y===e.id||y===id||!cultureKnows(e,y))?'Üçüncü devlet geçersiz':cultureOps(e,'ultimatom').some(w=>w.p[0]===id)?'Bu devlete ültimatomun açık':null,
 host:(e,[id,k,y])=>cultureMeet([e.id,id])||cultureDemandIssue(G.emps[id],k,y)||(k==='liman'&&!dealQuote(cultureDemandOffer(e,{p:[id]})).ok?dealQuote(cultureDemandOffer(e,{p:[id]})).reasons[0]:null),
 lost:(e,w)=>cultureWar(e.id,w.p[0])?'Savaş başladı.':cultureDemandIssue(G.emps[w.p[0]],w.k,w.e)||'',
 agree(e,o,w){const n=personaOf(o)?.n,ratio=aiWithPreservedPowerCache(()=>aiKnownPower(o,e)/Math.max(1,totalPower(o)));return .18+clamp((ratio-1)*.35,-.25,.55)+(n==='Pasifist'?.25:n==='Militarist'?-.28:n==='İzolasyonist'?-.18:0)+clamp((o.rel[e.id]||0)/220,-.25,.25)>=.5;},
 sign(e,w){const o=G.emps[w.p[0]];if(w.k==='liman'){const why=cultureSignAll([cultureDemandOffer(e,w)]);if(why)return why;}
  else if(w.k==='pakt')breakPact(o,G.emps[w.e]);else{delete o.portTransit[w.e];Commerce.memoReset();}
  o.rel[e.id]=clamp((o.rel[e.id]||0)-18,-100,100);remember(o,e.id,'tehdit');return null;},
 fail(e,w){const o=G.emps[w.p[0]];if(w.q[0]!==1&&cultureAlive(o)&&!cultureWar(e.id,o.id)&&!cultureDemandIssue(o,w.k,w.e)){o.rel[e.id]=clamp((o.rel[e.id]||0)-12,-100,100);remember(o,e.id,'tehdit');}}});

/* Teyitli bilgi: inceleme kaydı yalnız sahibinin adını verdiği alıcılara açılır (en çok dört). Alıcı başkasına aktaramaz. */
CULTURE_OPS.paylas={n:'İncelemeyi Paylaş',did:'İnceleme paylaşıldı',d:'Kayıt yalnız seçtiğin devlete tarihiyle görünür. Geri alınamaz.',node:'S1',cost:{},none:'Kayıt ya da tanıdığın devlet yok',emp:i=>i===1,
 groups:e=>cultureContacts(e).length?cultureOps(e,'kayit').map(w=>[G.sys[w.s].name,[w.s]]):[],opts:cultureContactRows,
 why(e,[s,id]){const w=cultureOps(e,'kayit').find(w=>w.s===s);return !w?'Kayıt yok':!cultureKnows(e,id)?'Tanıdığın bir devlet seç':w.p?.includes(id)?'Bu devletle paylaşıldı':w.p?.length>=4?'En çok dört devletle paylaşılır':G.sys[s].owner===id?'Sistem zaten bu devletin':null;},
 run(e,[s,id]){const w=cultureOps(e,'kayit').find(w=>w.s===s);(w.p||(w.p=[])).push(id);if(cultureHuman(G.emps[id]))cultureNote(G.emps[id],'culture-share:'+id+':'+e.id+':'+s+':'+w.d,e.name+' bir inceleme paylaştı: '+G.sys[s].name,'Kültür ekranında duruyor.');}};
function cultureShared(e){
 if(!cultureOn()||!e)return CULTURE_NONE;if(cultureMirror())return e.mpCultureShared||CULTURE_NONE;
 return G.emps.flatMap(o=>o===e||o.dead?[]:cultureOps(o,'kayit').filter(w=>w.p?.includes(e.id)).map(w=>({by:o.id,s:w.s,d:w.d,x:w.x.slice()})));
}
/* SM2: mevcut sahte bayrak eylemi (140 Etki) aynen durur; bu yalnız onun bıraktığı izi yayar ve mağdurun dosyasına çelişki izi ekler. */
const CULTURE_SMEAR=8;
function cultureTrails(e){
 if(!cultureOn()||!e)return CULTURE_NONE;if(cultureMirror())return e.mpCultureTrail||CULTURE_NONE;
 return G.emps.flatMap(o=>o===e||!cultureAlive(o)?[]:(o.hitLog||[]).filter(h=>h.known&&h.framed===e.id&&h.by!==e.id&&cultureAlive(G.emps[h.by])).map(h=>({a:o.id,b:h.by,t:h.t}))).slice(-16);
}
const cultureSmear=(w,n)=>{const o=G.emps[w.e];for(const id of w.p){const x=G.emps[id];if(x&&!x.dead&&o)x.rel[o.id]=clamp((x.rel[o.id]||0)+n,-100,100);}};
CULTURE_JOBS.hipotez={n:'Fail Hipotezi',node:'SM2',v:(w,x)=>x.emp(w.e)&&x.emp(w.vic)&&w.vic!==w.e&&x.int(w.b)&&Array.isArray(w.p)&&w.p.length<=64&&new Set(w.p).size===w.p.length&&w.p.every(x.emp)&&!w.p.includes(w.e)&&x.num(w.left,90),
 lost:(e,w)=>!cultureAlive(G.emps[w.e])||!cultureAlive(G.emps[w.vic])?'Taraflardan biri yok oldu.':cultureTrails(e).some(h=>h.a===w.vic&&h.b===w.e&&h.t===w.b)?'':'İz çürütüldü.',
 drop:(e,w)=>cultureSmear(w,CULTURE_SMEAR),done(e,w){cultureSmear(w,CULTURE_SMEAR);cultureOpNote(e,w,'Fail Hipotezi söndü','İlişkiler eski yerine döndü.');},
 text:(e,w)=>'Hipotez: '+cultureName(w.e)+' suçlanıyor · mağdur '+cultureName(w.vic)+' · '+w.p.length+' devlet etkilendi · '+Math.ceil(w.left)+' gün'};
CULTURE_OPS.hipotez={n:'Fail Hipotezi',did:'Hipotez yayıldı',node:'SM2',adds:true,cost:{etk:65},none:'Tuttuğun bir sahte bayrak izi yok',emp:i=>i<2,
 d:'Mağdurun dosyasında çelişki izi kalır; Derin Soruşturma ihtimali 15 puan artar.',
 opts:e=>cultureTrails(e).map(h=>[cultureName(h.a)+' → suçlanan '+cultureName(h.b),[h.a,h.b,h.t]]),
 why:(e,[a,b,t])=>!cultureTrails(e).some(h=>h.a===a&&h.b===b&&h.t===t)?'Bu iz artık yok':cultureOps(e,'hipotez').some(w=>w.vic===a&&w.e===b)?'Bu iddia zaten yayılıyor':null,
 run(e,[a,b,t]){const p=G.emps.filter(o=>o!==e&&o.id!==a&&o.id!==b&&cultureAlive(o)&&o.contact?.[a]&&o.contact?.[b]&&(o.rel[b]||0)>=CULTURE_SMEAR-100).map(o=>o.id).slice(0,64),w=cultureOpAdd(e,{t:'hipotez',e:b,vic:a,b:t,p,left:90});
  cultureSmear(w,-CULTURE_SMEAR);G.emps[a].hitLog.find(h=>h.framed===e.id&&h.by===b&&h.t===t).celiski=true;
  recordNews({category:'espionage',scope:'public',empires:[a,b],key:'culture-smear:'+a+':'+b+':'+t,title:'Fail hipotezi: '+cultureName(b),text:cultureName(a)+' devletine yapılan operasyon için '+cultureName(b)+' suçlanıyor. Kaynak belirsiz.'});}};

/* ---- Ekonomi: ET0–ET3 ---- */
const cultureAgentShip=f=>!!f&&f.ships.some(sh=>sh.c==='tem');
const culturePortOwner=(e,s)=>cultureContacts(e).find(o=>Commerce.knownTerminals(e,o).includes(s));
const cultureLease=(e,u)=>cultureOps(e,'kira').find(w=>w.u===u);
const cultureLeaseOpen=(e,w)=>!tradeBlocked(e,G.emps[w.e]);
const cultureLeaseRows=e=>cultureOps(e,'kira').map(w=>[G.sys[w.s].name+' · '+cultureName(w.e),[w.u]]);
CULTURE_JOBS.kira={n:'Liman kirası',node:'ET0',v:(w,x)=>x.emp(w.e)&&x.sys(w.s)&&x.int(w.f)&&x.int(w.u)&&x.num(w.left,360)&&(w.o===undefined||w.o===1)&&(w.pay===undefined?w.b===undefined&&w.ucret===undefined:cultureConcessionOk(w,x)),
 lost(e,w){const o=G.emps[w.e],f=cultureFleet(e,w.f);return !cultureAlive(o)?'Liman sahibi yok oldu.':!Commerce.port(o,w.s)?'Liman artık bu devletin değil ya da çalışmıyor.':w.o||cultureAgentShip(f)&&f.sys===w.s&&!f.mv?'':'Ticaret Temsilcisi limandan ayrıldı.';},
 wait:(e,w)=>!cultureLeaseOpen(e,w),
 month(e,w){if(!w.o)return;if((e.res.ene||0)>=8)cultureGain(e,'Ticaret heyeti',w.s,{ene:-8});else{delete w.o;cultureOpNote(e,w,'Ticaret heyeti kapandı: '+G.sys[w.s].name,'Aylık 8 Enerji ödenemedi.');}},
 done(e,w){cultureOpNote(e,w,(w.pay?'Liman imtiyazı':'Kira')+' bitti: '+G.sys[w.s].name,cultureName(w.e));},
 text:(e,w)=>(w.pay?'İmtiyaz: '+G.sys[w.b].name+' ↔ ':'Kira: ')+G.sys[w.s].name+' · '+cultureName(w.e)+(w.pay?' · 30 günde yön başına '+w.pay+' birim · 100 birimde '+w.ucret+' Enerji':'')+' · '+Math.ceil(w.left)+' gün'+(w.o?' · heyet yerleşik':'')+(cultureLeaseOpen(e,w)?'':' · savaş ya da ambargo nedeniyle donduruldu')};
/* KÜLTÜR-V3-KALİTE.1 (ET0): imtiyaz = belirli iki liman arasında, genel ticaret anlaşması olmadan sürekli sözleşme hakkı.
   b kendi ucu, s ev sahibinin limanı, pay yön başına 30 günlük yük, ucret yüz birim yükün Enerji karşılığı. pay'sız eski kira ek sözleşme hakkını süresi
   dolana dek korur. İmtiyaz başka antlaşma maddesi, askerî geçiş ya da üçüncü devlete aktarma hakkı vermez. */
const CULTURE_FEES=[5,10], CULTURE_LEASE_ETK=25;
const cultureConcessionOk=(w,x)=>Number.isInteger(w.pay)&&w.pay>=1&&w.pay<=1000&&CULTURE_FEES.includes(w.ucret)&&x.sys(w.b)&&w.b!==w.s;
/* Kiracı x, ev sahibi o; misafir ev sahibi olduğunda kira kaydını host listesinden okur */
function cultureConcessions(x,o){
 const list=cultureMirror()&&x!==G.p?o===G.p?cultureHosted(o).filter(w=>w.by===x.id&&w.pay):CULTURE_NONE:cultureOps(x,'kira').filter(w=>w.e===o.id);
 return list.filter(w=>w.pay&&!tradeBlocked(x,o));
}
/* Bu yöndeki yük canlı bir imtiyazın iki ucu arasında mı? {x: kiracı, w: kayıt} */
function cultureConcession(a,b,l){
 if(!cultureOn())return null;
 for(const [x,o] of [[a,b],[b,a]])for(const w of cultureConcessions(x,o))if(l.e===x.id?l.source===w.b&&l.target===w.s:l.source===w.s&&l.target===w.b)return {x,w};
 return null;
}
function cultureConcessionOf(c){
 if(!cultureOn()||!c.imt)return null;
 const x=G.emps[c.imt[0]],o=G.emps[c.a===c.imt[0]?c.b:c.a],w=x&&o?cultureConcessions(x,o).find(w=>w.u===c.imt[1]):null;
 return w?{x,w}:null;
}
/* Ticaret anlaşması olmayan çiftte imtiyaz sözleşmesi başka limana kaydırılamaz */
function cultureConcessionBound(c){ const a=G.emps[c.a],b=G.emps[c.b];return !!c.imt&&!(a?.pact?.[b?.id]&&b?.pact?.[a?.id]); }
/* Ayrılmış pay yön başına bir kez kullanılır: süren sözleşmelerin aylık yükü + yeni yük */
function cultureConcessionUsed({x,w},l){
 return (G.commerce?.contracts||[]).filter(c=>!Commerce.closed(c)&&c.imt?.[0]===x.id&&c.imt[1]===w.u).flatMap(c=>c.legs).filter(i=>i.e===l.e).reduce((n,i)=>n+i.v*30/i.every,0);
}
function cultureConcessionRoom(im,legs,once){
 for(const l of legs){const used=cultureConcessionUsed(im,l)+legs.filter(i=>i.e===l.e).reduce((n,i)=>n+i.v*30/(once?30:i.every),0);
  if(used>im.w.pay+1e-7)return 'İmtiyaz payı aşılıyor: 30 günde yön başına '+im.w.pay+' birim';}
 return null;
}
/* Ticaret anlaşması olan çiftte ücret alınmaz: imtiyaz orada yeni bir hak vermez */
const cultureConcessionFree=(x,w)=>{const o=G.emps[w.e];return !!(x.pact?.[o.id]&&o.pact?.[x.id]);};
function cultureConcessionFee({x,w},legs){ return cultureConcessionFree(x,w)?0:legs.reduce((n,l)=>n+l.v,0)*w.ucret/100; }
function cultureConcessionPay({x,w},fee){ cultureAs(x,w,()=>{cultureGain(x,'Liman ücreti',w.s,{ene:-fee});cultureGain(G.emps[w.e],'Liman ücreti geliri',w.s,{ene:fee});}); }
/* Yükleme denetimi: imtiyazın 30 günlük payı gerçek yüklemelerle de aşılmaz */
function cultureCargoHalt(c,im,held){
 if(!im&&cultureConcessionBound(c))return ['blocked',Commerce.pairGate(G.emps[c.a],G.emps[c.b],true)||'Liman imtiyazı bitti; yeni yükleme yok'];
 if(im&&c.once){const w=cultureOps(im.x,'araci').find(w=>w.c===c.id||w.x===c.id),x=w&&cultureBrokerEnds(im.x,w);
  if(!x)return ['blocked','Aracılık kapandı'];if(cultureBrokerBan(x.A,x.C))return ['blocked','İki ortak arasında savaş, ambargo ya da ticaret yasağı var'];if(w.x===c.id&&!held.some(p=>p.depo))return ['waiting','Depoda satılacak tam parti yok'];}
 if(im)for(const l of c.legs){const used=G.commerce.convoys.filter(v=>v.imt&&v.e===l.e&&v.source===l.source&&v.target===l.target&&v.started>G.day-30).reduce((n,v)=>n+v.loaded,0);
  if(used+l.v>im.w.pay+1e-7)return ['waiting','İmtiyazın 30 günlük payı dolu; yük depoda bekliyor'];}
 return null;
}
function cultureConvoyDone(v,n){
 cultureConvoyLost(v);if(!n||!v.imt||!cultureOn())return;
 const e=G.emps[v.to],w=cultureOps(e,'araci').find(w=>w.c===v.contract&&w.r===v.r);   /* aracı alımı: varan mal genel stoktan depoya */
 if(w){cultureAs(e,w,()=>cultureGain(e,'Ticaret Merkezi deposu',w.h,{[w.r]:-n}));w.d+=n;}
}
/* Eski kiralar: kiralanan limanı kullanan sözleşmesi olan iki tarafa, kira başına olağan sınırın üstünde bir sözleşme hakkı */
function cultureLeaseSlots(e,legs){
 if(!cultureOn())return 0;let n=0;
 for(const x of G.emps)for(const w of cultureOps(x,'kira'))if(!w.pay&&(x===e||w.e===e.id)&&cultureLeaseOpen(x,w)&&legs.some(l=>(l.source===w.s||l.target===w.s)&&(l.e===x.id||l.to===x.id)))n++;
 return n;
}
/* Kendi limanı b ile yabancı liman s arasındaki yön başına gerçek kapasite; açık hat yoksa 0 */
function cultureLeaseVolume(e,o,b,s){
 if(!Commerce.port(e,b)||b===s)return 0;const q=Math.min(1000,Math.floor(Math.min(Commerce.volume(e,b,s),Commerce.volume(o,s,b))));
 return q>=1&&Commerce.route(e,o,b,s,{volume:q})&&Commerce.route(o,e,s,b,{volume:q})?q:0;
}
const cultureLeaseEnds=(e,o,s)=>Commerce.terminals(e).filter(b=>b!==s).sort((x,y)=>Commerce.volume(e,y,s)-Commerce.volume(e,x,s)||x-y).slice(0,4);
const cultureLeaseTerms=(e,o,s)=>cultureLeaseEnds(e,o,s).flatMap(b=>CULTURE_FEES.map(p=>[G.sys[b].name+' ucu · 30 günde en çok ~'+cultureLeaseVolume(e,o,b,s)+' birim · 100 birimde '+p+' Enerji',[b,p]]));
const cultureLeaseSay=(w,s,b)=>G.sys[b].name+' ↔ '+G.sys[s].name+' · 360 gün · 30 günde yön başına en çok '+w.pay+' birim · 100 birimde '+w.ucret+' Enerji liman ücreti';
const cultureLeaseLimits='Yalnız bu hattı açar: ticaret anlaşması, askerî geçiş ya da başka devlete aktarma vermez. Kültür ekranından her an kapatabilirsin.';
const cultureLeaseIssue=(e,o,s,b,p)=>!CULTURE_FEES.includes(p)?'Geçerli bir liman ücreti seç':!Number.isInteger(b)||!Commerce.port(e,b)||b===s?'Hattın kendi ucundaki limanını seç':null;
const cultureLeaseHost=(e,o,s,b)=>Commerce.pairGate(e,o,true)||(!Commerce.identifiedPort(o,G.sys[b],e)?'Ev sahibi çıkış limanını tanımıyor':cultureLeaseVolume(e,o,b,s)?null:'İki liman arasında açık ve yasal hat yok');
/* AI ev sahibi: mevcut teklif değerlendirmesi. Kazanç, payın yarısı kullanılırsa bir yılda alacağı ücret; bedel tek limanlık geçiş izni. */
function cultureLeaseWorth(e,o,w){
 if(!((o.rel[e.id]||0)>=-20&&trustOf(o,e.id)>embargoThreshold(o)))return false;
 if(e.pact?.[o.id]&&o.pact?.[e.id])return (o.rel[e.id]||0)>=0;
 return aiWithPreservedPowerCache(()=>{const f=cultureOffer(e,o,[{t:'res',r:'ene',v:Math.round(w.pay*2*.5*12*w.ucret/100)}],[{t:'portTransit'}]),v=evalOffer(o,f);return !v.hardLock&&v.net>0;});
}
cultureTable('temsil',{terms:['b','r','m'],tx:'own',n:'Liman İmtiyazı Öner',node:'ET0',days:60,cost:{etk:CULTURE_LEASE_ETK},quiet:true,none:'Tanıdığın yabancı bir limanda boşta Ticaret Temsilcisi yok',
 d:'Yabancı limanda bekleyen Ticaret Temsilcisi ister. Ticaret anlaşmanız olmasa da seçtiğin iki liman arasında sürekli sözleşme açar. Ev sahibi her yüklemede liman ücreti alır; boş imtiyaz ücret doğurmaz.',
 groups:e=>G.fleets.filter(f=>f.e===e.id&&cultureAgentShip(f)&&cultureIdle(f)&&culturePortOwner(e,f.sys)).slice(0,16).map(f=>[G.sys[f.sys].name+' · '+culturePortOwner(e,f.sys).name,[f.id]]),
 opts(e,[id]){const s=cultureFleet(e,id).sys;return cultureLeaseTerms(e,culturePortOwner(e,s),s);},
 parties:(e,a)=>[culturePortOwner(e,cultureFleet(e,a[0]).sys).id],
 rec(e,[f,b,p]){const s=cultureFleet(e,f).sys,o=culturePortOwner(e,s);return {f,s,b,r:p,m:cultureLeaseVolume(e,o,b,s)||1};},
 /* r, m, b taşımayan kayıt önceki sürümde gönderilmiş temsilcilik önerisidir: aynı şartla (ek sözleşme hakkı) imzalanır */
 v:(w,x)=>w.p.length===1&&x.int(w.f)&&x.sys(w.s)&&(w.m===undefined?w.b===undefined&&w.r===undefined:cultureConcessionOk({pay:w.m,ucret:w.r,b:w.b,s:w.s},x)),
 say:(e,w)=>w.m?cultureLeaseSay({pay:w.m,ucret:w.r},w.s,w.b):G.sys[w.s].name+' limanı · 360 gün',
 ask:(e,w)=>w.m?cultureLeaseSay({pay:w.m,ucret:w.r},w.s,w.b)+'. Ücreti her yüklemede '+e.name+' sana öder. '+cultureLeaseLimits:G.sys[w.s].name+' limanında 360 günlük temsilcilik. İkinize de bu limandan bir ek sözleşme hakkı verir.',
 why(e,[id,b,p]){const f=cultureFleet(e,id);if(!cultureAgentShip(f)||!cultureIdle(f))return 'Boşta bir Ticaret Temsilcisi seç';const o=culturePortOwner(e,f.sys);
  if(!o)return 'Temsilci, tanıdığın yabancı bir ticaret limanında beklemeli';
  return cultureOps(e).some(w=>['kira','temsil'].includes(w.t)&&w.s===f.sys)?'Bu limanda kiran ya da bekleyen önerin var':cultureOps(e).some(w=>['kira','temsil'].includes(w.t)&&w.f===id&&!w.o)?'Bu gemi başka bir kirada görevli':cultureLeaseIssue(e,o,f.sys,b,p);},
 host(e,[id,b]){const s=cultureFleet(e,id).sys;return cultureLeaseHost(e,culturePortOwner(e,s),s,b);},
 lost(e,w){const f=cultureFleet(e,w.f);return !cultureAgentShip(f)||f.sys!==w.s||f.mv?'Ticaret Temsilcisi limandan ayrıldı.':!Commerce.port(G.emps[w.p[0]],w.s)?'Liman artık bu devletin değil.':w.m&&!Commerce.port(e,w.b)?'Kendi ucundaki liman kullanılamıyor.':Commerce.pairGate(e,G.emps[w.p[0]],true)||'';},
 agree:(e,o,w)=>w.m?cultureLeaseWorth(e,o,{pay:w.m,ucret:w.r}):(o.rel[e.id]||0)>=0&&trustOf(o,e.id)>embargoThreshold(o),
 sign(e,w){const old=cultureOps(e,'kira').find(x=>x.s===w.s);if(old)cultureOpEnd(e,old);cultureOpAdd(e,{t:'kira',e:w.p[0],s:w.s,f:w.f,u:old?.u??w.u,...(old?.o?{o:1}:{}),...(w.m?{b:w.b,pay:w.m,ucret:w.r}:{}),left:360});return null;}});
/* Yenileme: son 60 günde 360 gün daha (25 Etki). pay'sız eski kira aynı sürede, bedelsiz imtiyaza çevrilir. Kira numarası korunur; süren sözleşmeler bağlı kalır. */
cultureTable('kira_yenile',{terms:['b','r','m'],tx:'own',n:'İmtiyazı Yenile',node:'ET0',days:60,quiet:true,none:'Son 60 gününde ya da eski biçimde kira yok',cost:(e,[u])=>cultureLease(e,u)?.pay?{etk:CULTURE_LEASE_ETK}:{},
 d:'Ev sahibinin yeni onayıyla 360 gün uzar. Eski biçimdeki kira, kalan süresiyle ve bedelsiz imtiyaza çevrilir; ek sözleşme hakkının yerini alır.',
 groups:e=>cultureOps(e,'kira').filter(w=>!w.pay||w.left<=60).map(w=>[G.sys[w.s].name+' · '+cultureName(w.e)+(w.pay?'':' · eski kira'),[w.u]]),
 opts(e,[u]){const w=cultureLease(e,u);return w?cultureLeaseTerms(e,G.emps[w.e],w.s):[];},
 parties:(e,[u])=>[cultureLease(e,u).e],rec(e,[u,b,p]){const w=cultureLease(e,u);return {c:u,b,r:p,m:cultureLeaseVolume(e,G.emps[w.e],b,w.s)||1};},
 v:(w,x)=>w.p.length===1&&x.int(w.c)&&x.sys(w.b)&&Number.isInteger(w.m)&&w.m>=1&&w.m<=1000&&CULTURE_FEES.includes(w.r),
 say:(e,w)=>cultureLeaseSay({pay:w.m,ucret:w.r},cultureLease(e,w.c)?.s??w.b,w.b),ask(e,w){const k=cultureLease(e,w.c);return cultureLeaseSay({pay:w.m,ucret:w.r},k?.s??w.b,w.b)+(k&&!k.pay?' (eski kira, kalan '+Math.ceil(k.left)+' gün)':'')+'. Ücreti her yüklemede '+e.name+' sana öder. '+cultureLeaseLimits;},
 why(e,[u,b,p]){const w=cultureLease(e,u);return !w?'Süren bir kira seç':w.pay&&w.left>60?'Yenileme son 60 günde açılır':cultureLeaseIssue(e,G.emps[w.e],w.s,b,p);},
 host(e,[u,b]){const w=cultureLease(e,u);return cultureLeaseHost(e,G.emps[w.e],w.s,b);},
 lost(e,w){const k=cultureLease(e,w.c);return !k?'Kira bitti.':!Commerce.port(e,w.b)?'Kendi ucundaki liman kullanılamıyor.':Commerce.pairGate(e,G.emps[k.e],true)||'';},
 agree:(e,o,w)=>cultureLeaseWorth(e,o,{pay:w.m,ucret:w.r}),
 sign(e,w){const k=cultureLease(e,w.c);if(k.pay)k.left=360;k.b=w.b;k.pay=w.m;k.ucret=w.r;return null;}});
CULTURE_OPS.kira_bitir={n:'Kirayı Bitir',did:'Kira bitti',node:'ET0',cost:{},none:'Süren kira yok',opts:cultureLeaseRows,why:(e,[u])=>cultureLease(e,u)?null:'Süren kira yok',run(e,[u]){cultureOpEnd(e,cultureLease(e,u));}};
/* Ev sahibi kirayı her an bitirebilir (düğüm istemez) */
function cultureHosted(e){
 if(!cultureOn()||!e)return CULTURE_NONE;if(cultureMirror())return e.mpCultureHosted||CULTURE_NONE;
 return G.emps.flatMap(x=>x===e?[]:cultureOps(x,'kira').filter(w=>w.e===e.id).map(w=>({by:x.id,u:w.u,s:w.s,left:Math.ceil(w.left),...(w.pay?{b:w.b,pay:w.pay,ucret:w.ucret}:{})})).concat(cultureOps(x,'araci').filter(w=>[w.a,w.b].some(u=>cultureLease(x,u)?.e===e.id)).map(w=>({by:x.id,u:w.u,s:w.h,left:Math.ceil(w.left),x:cultureBrokerAsk(x,w,e)}))));
}
CULTURE_OPS.kira_red={n:'Temsilciliği Kapat',did:'Temsilcilik kapandı',node:null,cost:{},emp:i=>i===0,why:(e,[by,u])=>cultureHosted(e).some(x=>x.by===by&&x.u===u)?null:'Temsilcilik artık yok',
 run(e,[by,u]){const x=G.emps[by],b=cultureOps(x,'araci').find(w=>w.u===u);if(b){cultureOpEnd(x,b);cultureBrokerFree(x,b);cultureOpNote(x,b,'Aracılık kapandı: '+G.sys[b.h].name,e.name+' çekildi. Depodaki mal stoğuna döndü.');return;}
  const w=cultureLease(x,u);cultureOpEnd(x,w);cultureOpNote(x,w,'Kira kapandı: '+G.sys[w.s].name,e.name+' temsilciliği bitirdi.');}};
const cultureLeaseTable=x=>({solo:false,parties:(e,a)=>[cultureLease(e,a[0]).e],lost:(e,w)=>{const k=cultureLease(e,w.c);return !k?'Kira bitti.':cultureLeaseOpen(e,k)?'':'Savaş ya da ambargo başladı.';},...x});
cultureTable('heyet',cultureLeaseTable({tx:'own',n:'Heyeti Yerleştir',node:'ET1',days:60,quiet:true,cost:{min:200},back:{min:200},d:'Kiraladığın limanda ofis: gemi serbest kalır, kira 12 ay yenilenir. Ayda 8 Enerji. En çok iki ofis. Onay çıkmazsa mineral geri gelir.',none:'Süren kira yok',opts:cultureLeaseRows,
 rec:(e,a)=>({c:a[0]}),v:(w,x)=>w.p.length===1&&x.int(w.c),say:(e,w)=>'Ofis · '+(G.sys[cultureLease(e,w.c)?.s]?.name||'liman'),ask:(e,w)=>(G.sys[cultureLease(e,w.c)?.s]?.name||'Liman')+' limanında 12 aylık yerleşik ofis.',
 why(e,[u]){const w=cultureLease(e,u);return !w?'Süren bir kira seç':w.o?'Bu limanda heyetin var':cultureOps(e,'kira').filter(x=>x.o).length+cultureOps(e,'heyet').length>=2?'En çok iki heyet yerleşebilir':cultureLeaseOpen(e,w)?null:'Kira donduruldu';},
 agree:(e,o)=>(o.rel[e.id]||0)>=10&&trustOf(o,e.id)>embargoThreshold(o),sign(e,w){const k=cultureLease(e,w.c);k.o=1;k.left=360;return null;}}));
/* KÜLTÜR-V3-KALİTE.1 (ET1): Ticaret Merkezi — alım, depo ve yeniden satış. A satıcısı ile C alıcısı ayrı imzalar; iki bacak da sahibinin kendi
   merkez limanı h ile imtiyazlı liman arasındaki olağan tek seferlik kargo sözleşmesidir. Mal ilk konvoy varınca depoya (d) girer; satış yalnız
   depodaki tam partiden, gerçek yüklemede düşer. a / b imtiyaz no, v parti, g alış ve k satış Enerjisi, c / x süren alım ve satış sözleşmesi,
   n / m sıradaki alım ve satış denemesi. Enerji yalnız alıcının konvoyuyla gelir. */
const CULTURE_BROKER_BUY=[1,1.2], CULTURE_BROKER_CUTS=[1.5,1.75,2];   /* taban borsa ölçeğinin (MARKET_BASE) katı; basamaklar doğal kayıtlardaki AI kabul sınırından (dogal-fiyat.cjs) */
const cultureBrokerGood=r=>r!=='ene'&&CULTURE_GOODS.includes(r);
/* A–C arasında savaş, ambargo ya da doktrin yasağı varsa aracılık da işlemez; yalnız temas ya da ticaret anlaşması eksikliği engel değildir */
const cultureBrokerBan=(a,c)=>{const k=Commerce.pairBlock(a,c,true)?.[0];return !!k&&k!=='noContact';};
function cultureBrokerEnds(e,w){
 const a=cultureLease(e,w.a),b=cultureLease(e,w.b);
 return a?.pay&&b?.pay&&a.b===b.b&&a.e!==b.e?{a,b,h:a.b,A:G.emps[a.e],C:G.emps[b.e]}:null;
}
const cultureBrokerBuy=(e,w,x)=>cultureOffer(e,x.A,[{t:'cargo',r:'ene',v:w.g,source:x.h,target:x.a.s}],[{t:'cargo',r:w.r,v:w.v,source:x.a.s,target:x.h}]);
const cultureBrokerSell=(e,w,x)=>cultureOffer(e,x.C,[{t:'cargo',r:w.r,v:w.v,source:x.h,target:x.b.s}],[{t:'cargo',r:'ene',v:w.k,source:x.b.s,target:x.h}]);
/* AI tarafın aynı şartla bugün kazançlı çıkıp çıkmadığı; mal henüz depoda olmadığından yalnız değer ve kendi teslim gücü sorulur */
const cultureLikes=(o,f)=>aiWithPreservedPowerCache(()=>{const v=evalOffer(o,f);return !v.hardLock&&v.net>0&&canDeliverItems(o,f.want,G.emps[f.from]);});
const cultureDirect=(o,a)=>!Commerce.pairBlock(o,a)&&Commerce.terminals(o).some(s=>Commerce.knownTerminals(o,a).some(t=>s!==t&&Commerce.route(o,a,s,t,{volume:1})));
/* İmtiyaz hattında, süren sözleşme ve öteki aracılıklardan artan aylık yer: [gelen, giden] */
function cultureBrokerRoom(e,k){
 const o=G.emps[k.e],cap=Math.min(k.pay,Commerce.volume(e,k.b,k.s),Commerce.volume(o,k.s,k.b)),used=[0,0];
 for(const c of G.commerce?.contracts||[])if(!c.once&&!Commerce.closed(c))for(const l of c.legs)if(l.e===o.id&&l.source===k.s&&l.target===k.b)used[0]+=l.v*30/l.every;else if(l.e===e.id&&l.source===k.b&&l.target===k.s)used[1]+=l.v*30/l.every;
 for(const w of cultureOps(e))if(w.t==='araci'||w.t==='araci_oner'){if(w.a===k.u){used[0]+=w.v;used[1]+=w.g;}if(w.b===k.u){used[0]+=w.k;used[1]+=w.v;}}
 return used.map(n=>Math.floor(Math.max(0,cap-n)+1e-7));
}
const cultureBrokerFee=(e,x,w)=>cultureConcessionFee({x:e,w:x.a},[{v:w.v},{v:w.g}])+cultureConcessionFee({x:e,w:x.b},[{v:w.v},{v:w.k}]);
function cultureBrokerRows(e,[a,b,r]){
 const x=cultureBrokerEnds(e,{a,b});if(!x)return [];const A=cultureBrokerRoom(e,x.a),C=cultureBrokerRoom(e,x.b),out=[];
 for(const buy of CULTURE_BROKER_BUY)for(const cut of CULTURE_BROKER_CUTS){
  const p=MARKET_BASE[r],v=Math.floor(Math.min(A[0],A[1]/(p*buy),C[1],C[0]/(p*cut))+1e-7),g=Math.ceil(v*p*buy-1e-9),k=Math.floor(v*p*cut+1e-9);if(v<1||g>A[1])continue;
  const net=k-g-cultureBrokerFee(e,x,{v,g,k});if(net<=0)continue;
  out.push(['Ayda '+v+' '+RES[r].n+' · '+g+' Enerjiye al, '+k+' Enerjiye sat · ücretlerden sonra +'+Math.round(net*10)/10,[v,g,k],net]);
 }
 return out.sort((x,y)=>y[2]-x[2]).map(([n,a])=>[n,a]);
}
const cultureBrokerPairs=e=>{const l=cultureOps(e,'kira').filter(w=>w.pay);return l.flatMap(a=>l.filter(b=>a!==b&&a.b===b.b&&a.e!==b.e&&(a.o||b.o)).map(b=>[cultureName(a.e)+' → '+G.sys[a.b].name+' → '+cultureName(b.e),[a.u,b.u]]));};
const cultureBrokerWho=(o,id)=>cultureKnows(o,id)?cultureName(id):'tanımadığın bir devlet';
const cultureBrokerSay=w=>'ayda '+w.v+' '+RES[w.r].n+' · alış '+w.g+', satış '+w.k+' Enerji';
const cultureBrokerAsk=(e,w,o)=>{const A=w.p?w.p[0]:cultureLease(e,w.a)?.e,C=w.p?w.p[1]:cultureLease(e,w.b)?.e;
 return o.id===A?'12 ay boyunca ayda '+w.v+' '+RES[w.r].n+' satar, '+w.g+' Enerji alırsın. '+e.name+' malı '+G.sys[w.h].name+' merkezinde depolar ve '+cultureBrokerWho(o,C)+' için yeniden satar.'
  :'12 ay boyunca ayda '+w.v+' '+RES[w.r].n+' alır, '+w.k+' Enerji ödersin. Mal, '+cultureBrokerWho(o,A)+' üretimi olup '+e.name+' merkezinden gelir.';};
cultureTable('araci_oner',{terms:['v','g','k'],tx:'own',n:'Aracılık Öner',node:'ET1',days:60,cost:{},quiet:true,none:'Aynı limanına bağlı iki imtiyaz ve en az birinde yerleşik heyet gerekir',empty:'Bu malda ücretleri karşılayan fiyat ya da boş kapasite yok',
 d:'Ticaret Merkezi: bir ortaktan mal alır, kendi limanında depolar, öteki ortağa satarsın. İkisi ayrı onaylar. Satış yalnız depoya varan maldan yapılır. 12 ay sürer, kendiliğinden yenilenmez. Heyetin aylık 8 Enerjisi ayrıca ödenir.',
 groups:e=>cultureBrokerPairs(e).flatMap(([n,a])=>CULTURE_GOODS.filter(cultureBrokerGood).map(r=>[n+' · '+RES[r].n,[...a,r]])).slice(0,48),opts:cultureBrokerRows,
 parties:(e,[a,b])=>[cultureLease(e,a).e,cultureLease(e,b).e],rec:(e,[a,b,r,v,g,k])=>({a,b,h:cultureLease(e,a).b,r,v,g,k}),
 v:(w,x)=>w.p.length===2&&cultureBrokerOk(w,x),say:(e,w)=>G.sys[w.h].name+' merkezi · '+cultureBrokerSay(w),ask:cultureBrokerAsk,sayTo:cultureBrokerAsk,
 why(e,[a,b,r,v,g,k]){const x=cultureBrokerEnds(e,{a,b});
  return !x?'Aynı limanına bağlı, iki ayrı devletle süren iki imtiyaz seç':!x.a.o&&!x.b.o?'En az bir limanda yerleşik heyet gerekli':!cultureBrokerGood(r)||![v,g,k].every(cultureSupplyQty)?'Geçerli mal, miktar ve bedel seç'
   :cultureOps(e).some(w=>['araci','araci_oner'].includes(w.t)&&w.a===a&&w.b===b&&w.r===r)?'Bu iki ortak arasında aynı malın aracılığı var':null;},
 host(e,[a,b,r,v,g,k]){const x=cultureBrokerEnds(e,{a,b}),A=cultureBrokerRoom(e,x.a),C=cultureBrokerRoom(e,x.b);
  return cultureBrokerLost(e,{a,b,h:x.h,p:1})||(v>A[0]||g>A[1]||v>C[1]||k>C[0]?'İmtiyaz payı ya da hat kapasitesi yetmiyor':null);},
 lost:(e,w)=>cultureBrokerLost(e,w),
 agree(e,o,w){const x=cultureBrokerEnds(e,w);return !!x&&(o===x.A?cultureLikes(o,cultureBrokerBuy(e,w,x)):!cultureDirect(o,x.A)&&cultureLikes(o,cultureBrokerSell(e,w,x)));},
 sign(e,w){const {a,b,h,r,v,g,k,u}=w;cultureOpAdd(e,{t:'araci',u,a,b,h,r,v,g,k,d:0,n:G.day,m:G.day,left:360});return null;}});
const cultureBrokerOk=(w,x)=>x.int(w.a)&&x.int(w.b)&&w.a!==w.b&&x.sys(w.h)&&cultureBrokerGood(w.r)&&[w.v,w.g,w.k].every(cultureSupplyQty);
function cultureBrokerLost(e,w){
 const x=cultureBrokerEnds(e,w);
 return !x||x.h!==w.h?'İmtiyazlardan biri bitti ya da değişti.':!x.a.o&&!x.b.o?'Yerleşik heyet kapandı.':!Commerce.port(e,w.h)?'Merkez limanı artık çalışmıyor ya da senin değil.':
  w.p?(Commerce.pairGate(e,x.A,true)||Commerce.pairGate(e,x.C,true)||(cultureBrokerBan(x.A,x.C)?'İki ortak arasında savaş, ambargo ya da ticaret yasağı var.':'')):[w.c,w.x].some(id=>cultureBrokerDeal(id)?.status==='cancelled')?'Ortak, sözleşmeyi iptal etti.':'';
}
const cultureBrokerDeal=id=>id===undefined?undefined:G.commerce?.contracts.find(c=>c.id===id);
/* Kapanış: depodaki mal tek kez sahibinin stoğuna döner; henüz yüklenmemiş sözleşme iptal edilir, yoldaki yük olağan kuralla sonuçlanır */
function cultureBrokerFree(e,w){
 for(const id of [w.c,w.x]){const c=cultureBrokerDeal(id);if(c&&!c.cycle&&!Commerce.closed(c))Commerce.cancel(id,e);}
 if(w.d){const n=w.d;w.d=0;cultureAs(e,w,()=>cultureGain(e,'Ticaret Merkezi deposu',w.h,{[w.r]:n}));}
}
function cultureBrokerSign(e,k,o,f){
 if(!cultureHuman(o)&&!cultureLikes(o,f))return cultureName(o.id)+' bu ay şartları kârlı bulmadı';
 const id=Commerce.state().nextContract,why=Commerce.concessionWith({x:e,w:k},()=>cultureSignAll([f]));return why||id;
}
CULTURE_JOBS.araci={n:'Aracılık',node:'ET1',free:cultureBrokerFree,
 v:(w,x)=>x.int(w.u)&&cultureBrokerOk(w,x)&&x.num(w.d,w.v*2+1e-6)&&x.num(w.n)&&x.num(w.m)&&w.left!==undefined&&x.num(w.left,360)&&[w.c,w.x].every(i=>i===undefined||x.int(i))&&(w.z===undefined||w.z===1),
 lost:cultureBrokerLost,drop:cultureBrokerFree,
 tick(e,w,dt){
  if((w.left-=dt)<=1e-9){cultureOpEnd(e,w);cultureBrokerFree(e,w);cultureOpNote(e,w,'Aracılık bitti: '+G.sys[w.h].name,'Depoda kalan mal stoğuna döndü.');return;}
  for(const key of ['c','x'])if(w[key]!==undefined){const c=cultureBrokerDeal(w[key]);if(!c||Commerce.closed(c)&&!G.commerce.convoys.some(v=>v.contract===c.id&&!Commerce.terminal(v)))delete w[key];}
  const sell=w.x===undefined&&w.d>=w.v&&G.day>=w.m,buy=w.c===undefined&&w.d<=w.v&&G.day>=w.n;if(!sell&&!buy)return;
  const x=cultureBrokerEnds(e,w);let why=cultureBrokerBan(x.A,x.C)?'İki ortak arasında savaş, ambargo ya da ticaret yasağı var':null;
  if(why){if(sell)w.m=G.day+10;if(buy)w.n=G.day+10;}
  if(!why&&sell){
   e.res[w.r]+=w.v;w.d-=w.v;const id=cultureBrokerSign(e,x.b,x.C,cultureBrokerSell(e,w,x));e.res[w.r]-=w.v;w.d+=w.v;   /* imza stok denetimi; mal yüklemeye dek depoda */
   if(typeof id==='number'){w.x=id;w.m=G.day+30;}else{why=id;w.m=G.day+10;}
  }
  if(buy&&!cultureBrokerBan(x.A,x.C)){const id=cultureBrokerSign(e,x.a,x.A,cultureBrokerBuy(e,w,x));if(typeof id==='number'){w.c=id;w.n=G.day+30;}else{why=id;w.n=G.day+10;}}
  if(why&&!w.z)cultureOpNote(e,w,'Aracılık bekliyor: '+G.sys[w.h].name,why+'. 10 günde bir yeniden denenir.');
  if(why)w.z=1;else delete w.z;
 },
 text(e,w){const x=cultureBrokerEnds(e,w);return 'Merkez '+G.sys[w.h].name+': '+(x?x.A.name+' → '+x.C.name+' · ':'')+cultureBrokerSay(w)+' · depoda '+Math.floor(w.d)+' / '+w.v*2+(w.c!==undefined?' · alım yolda':'')+(w.x!==undefined?' · satış yolda':'')+' · '+Math.ceil(w.left)+' gün'+(w.z?' · bekliyor':'');}};
CULTURE_OPS.araci_bitir={n:'Aracılığı Bitir',did:'Aracılık bitti; depodaki mal stoğuna döndü',node:'ET1',cost:{},none:'Süren aracılık yok',opts:e=>cultureOps(e,'araci').map(w=>[G.sys[w.h].name+' · '+cultureBrokerSay(w),[w.u]]),
 why:(e,[u])=>cultureOps(e,'araci').some(w=>w.u===u)?null:'Süren aracılık yok',run(e,[u]){const w=cultureOps(e,'araci').find(w=>w.u===u);cultureOpEnd(e,w);cultureBrokerFree(e,w);}};
const CULTURE_FAIR=24,CULTURE_GOODS=['min','yiy','ala','tuk','ene'];
const cultureFairOffer=(e,o,a,b)=>cultureOffer(e,o,[{t:'cargo',r:b,v:CULTURE_FAIR}],[{t:'cargo',r:a,v:CULTURE_FAIR}]);
cultureTable('fuar_ac',cultureLeaseTable({n:'Fuar Aç',node:'ET2',days:60,cost:{ene:60,tuk:30,etk:20},d:'Kiraladığın limanın sahibiyle 60 günlük açık talep: 30 günde bir, iki yönde 24\'er birim konvoy.',none:'Süren kira yok',groups:cultureLeaseRows,
 opts:()=>[],rec:(e,a)=>({c:a[0],k:a[1],j:a[2]}),v:(w,x)=>w.p.length===1&&x.int(w.c)&&CULTURE_GOODS.includes(w.k)&&CULTURE_GOODS.includes(w.j)&&w.k!==w.j,
 say:(e,w)=>'Fuar · '+cultureName(w.p[0])+' · '+RES[w.k].n+' ⇄ '+RES[w.j].n,ask:(e,w)=>'60 günlük fuar: 30 günde bir 24 '+RES[w.k].n+' verir, 24 '+RES[w.j].n+' alırsın.',
 why:()=> 'Yeni teklifler için Galaktik Tedarik Ağı kullanılır',
 agree(e,o,w){const f=cultureFairOffer(e,o,w.k,w.j);return cultureWould(e,o,f.give,f.want);},sign(e,w){const why=cultureSignAll([cultureFairOffer(e,G.emps[w.p[0]],w.k,w.j)]);if(!why)cultureOpAdd(e,{t:'fuar',e:w.p[0],k:w.k,j:w.j,d:Math.floor(G.day),left:60});return why;}}));
delete CULTURE_OPS.fuar_ac;  /* Bekleyen ve imzalanmış eski fuarlar yüklenir. */
CULTURE_JOBS.fuar={n:'Fuar',node:'ET2',v:(w,x)=>x.emp(w.e)&&CULTURE_GOODS.includes(w.k)&&CULTURE_GOODS.includes(w.j)&&x.int(w.d)&&x.num(w.left,60),
 lost:(e,w)=>!cultureAlive(G.emps[w.e])?'Karşı taraf yok oldu.':Commerce.pairGate(e,G.emps[w.e],true)||'',
 tick(e,w,dt){if((w.left-=dt)<=1e-9){cultureOpEnd(e,w);cultureOpNote(e,w,'Fuar bitti',cultureName(w.e));return;}
  if(G.day-w.d<30)return;w.d=Math.floor(G.day);const why=cultureSignAll([cultureFairOffer(e,G.emps[w.e],w.k,w.j)]);if(why)cultureOpNote(e,w,'Fuar konvoyu çıkamadı',why);},
 text:(e,w)=>'Fuar: '+cultureName(w.e)+' · '+RES[w.k].n+' ⇄ '+RES[w.j].n+' · '+Math.ceil(w.left)+' gün'};
/* Bir kiradan, aynı iki devletin olağan kargo motoruna aylık alım ve satım. */
const CULTURE_SUPPLY_MONTHS=3;
function cultureSupplyOffer(e,w){
 const k=cultureLease(e,w.c),item=(r,v,source,target)=>({t:'freight',r,v,source,target,every:30,months:CULTURE_SUPPLY_MONTHS});
 return cultureOffer(e,G.emps[w.p[0]],[item(w.j,w.y,w.s,k.s)],[item(w.k,w.m,k.s,w.s)]);
}
function cultureSupplyRows(e,[u]){
 const k=cultureLease(e,u);if(!k||k.left<30*CULTURE_SUPPLY_MONTHS)return [];
 // Misafir aynayı kurarken yerel ekonomi özetini yeniden hesaplar. Teklifte host'un gönderdiği kendi netini kullan.
 const net=cultureMirror()?MP6Stars.S.mirror?.emps?.[0]?.inc||e.inc:e.inc;
 const rows={in:{},out:{}},used=new Map(),line=l=>l.e+':'+l.source+':'+l.target;
 for(const c of G.commerce?.contracts||[])if(!Commerce.closed(c))for(const l of c.legs){
  const row=l.e===e.id?rows.out:l.to===e.id?rows.in:null;
  if(!row)continue;
  const amount=l.v*30/l.every,key=line(l);
  if(!c.once)row[l.r]=(row[l.r]||0)+amount;
  used.set(key,(used.get(key)||0)+amount);
 }
 const im=Commerce.pairBlock(e,G.emps[k.e])?.[0]==='pactMissing';   /* anlaşma yoksa yalnız imtiyazın kendi ucu ve payı */
 const price=MARKET_BASE,out=[];  /* Açık borsa gerektirmeyen ortak teklif ölçeği. */
 for(const source of im?k.pay?[k.b]:[]:Commerce.terminals(e).slice(0,5)){
  const volume=Commerce.volume(e,source,k.s),cap=im?Math.min(volume,k.pay):volume;
  const outRoom=cap-(used.get(line({e:e.id,source,target:k.s}))||0);
  const inRoom=cap-(used.get(line({e:k.e,source:k.s,target:source}))||0);
  for(const buy of CULTURE_GOODS){
   const lack=Math.ceil(Math.max(0,-(net?.[buy]||0)+(rows.out[buy]||0)-(rows.in[buy]||0)));
   if(!lack)continue;
   for(const sell of CULTURE_GOODS){
    const spare=Math.floor(Math.min((net?.[sell]||0)-(rows.out[sell]||0),e.res[sell]||0));
    if(buy===sell||spare<1)continue;
    const m=Math.floor(Math.min(1000,inRoom,lack,Math.min(1000,outRoom,spare)*price[sell]/price[buy]));
    const y=Math.ceil(m*price[buy]/price[sell]-1e-9);
    if(m<1)continue;
    out.push([G.sys[source].name+' · Ayda '+m+' '+RES[buy].n+' al, '+y+' '+RES[sell].n+' ver',[source,buy,sell,m,y],m*price[buy]]);
   }
  }
 }
 return out.sort((a,b)=>b[2]-a[2]).slice(0,12).map(([label,args])=>[label,args]);
}
const cultureSupplyTerms=([c,s,k,j,m,y])=>({c,s,k,j,m,y});
const cultureSupplyQty=v=>Number.isInteger(v)&&v>=1&&v<=1000;
const cultureSupplyGoods=(k,j)=>k!==j&&CULTURE_GOODS.includes(k)&&CULTURE_GOODS.includes(j);
function cultureSupplyVisible(e,w){
 const o=G.emps[w.p[0]],k=cultureLease(e,w.c);
 return Commerce.identifiedPort(e,G.sys[k.s],o)&&Commerce.identifiedPort(o,G.sys[w.s],e);
}
cultureTable('tedarik_agi',cultureLeaseTable({terms:['s','k','j','m','y'],tx:'deal',
 n:'Aylık Tedarik Öner',node:'ET2',days:30,cost:{},quiet:true,
 d:'Kira ortağınla üç aylık ikili kargo. Ticaret anlaşması ya da o hattın imtiyazı, yasal rota ve boş kapasite gerekir. İki taraf onaylayınca miktarlar sabitlenir; normal sözleşme kuralları işler.',
 none:'Kiralık liman veya aylık açığı karşılayacak üretim fazlası yok',groups:cultureLeaseRows,opts:cultureSupplyRows,
 rec:(e,a)=>cultureSupplyTerms(a),
 v:(w,x)=>w.p.length===1&&x.int(w.c)&&x.sys(w.s)&&cultureSupplyGoods(w.k,w.j)&&cultureSupplyQty(w.m)&&cultureSupplyQty(w.y),
 say:(e,w)=>G.sys[w.s].name+' · 3 ay · ayda '+w.m+' '+RES[w.k].n+' al, '+w.y+' '+RES[w.j].n+' ver',
 ask:(e,w)=>G.sys[w.s].name+' ile 3 ay boyunca ayda '+w.m+' '+RES[w.k].n+' gönderir, '+w.y+' '+RES[w.j].n+' alırsın.',
 why(e,[u,s,k,j,m,y]){
  const w=cultureLease(e,u);
  if(!w||w.left<30*CULTURE_SUPPLY_MONTHS)return 'En az 90 gün süren bir kira seç';
  if(!cultureSupplyGoods(k,j)||!cultureSupplyQty(m)||!cultureSupplyQty(y)||!Number.isInteger(s)||!Commerce.port(e,s))return 'Geçerli iki mal, miktar ve kendi çıkış limanını seç';
  return cultureOps(e,'tedarik_agi').some(x=>x.c===u)?'Bu kira için bir aylık tedarik önerisi bekliyor':null;
 },
 host(e,a){
  const terms=cultureSupplyTerms(a),w={...terms,p:[cultureLease(e,terms.c).e]};
  const issue=CULTURE_TABLES.tedarik_agi.lost(e,w);
  if(issue)return issue;
  if(!cultureSupplyVisible(e,w))return 'İki limanın da karşı tarafta bilinmesi gerekir';
  const q=dealQuote(cultureSupplyOffer(e,w));
  return q.ok?null:'Tedarik hattı, kapasite veya stok koşulları sağlanmadı.';
 },
 lost(e,w){
  const k=cultureLease(e,w.c),o=G.emps[w.p[0]];
  if(!k||k.e!==w.p[0]||k.left<30*CULTURE_SUPPLY_MONTHS)return 'Kira kalmadı veya 90 günden kısa';
  return CULTURE_JOBS.kira.lost(e,k)||Commerce.pairGate(e,o,!!cultureConcession(e,o,{e:e.id,source:w.s,target:k.s}))||(!Commerce.port(e,w.s)?'Çıkış limanı kullanılamıyor.':'');
 },
 agree(e,o,w){const f=cultureSupplyOffer(e,w);return cultureWould(e,o,f.give,f.want);},
 sign(e,w){return cultureSupplyVisible(e,w)?cultureSignAll([cultureSupplyOffer(e,w)]):'Liman bilgisi artık geçerli değil.';}
}));
/* ET3: her kayıp konvoyda göndericinin teminatından üçte bir alıcıya geçer; kalan süre sonunda döner */
const CULTURE_GUARANTEE=10;
CULTURE_JOBS.teminat={n:'Teslim Teminatı',node:'ET3',v:(w,x)=>cultureBondOk(w,x)&&w.p.length===1&&x.int(w.c)&&x.num(w.left,180),free:cultureBondFree,
 lost:(e,w)=>cultureContract(w.c)?'':'Sözleşme kapandı. Kalan teminat geri verildi.',drop:(e,w)=>cultureBondFree(e,w),
 tick(e,w,dt){if((w.left-=dt)<=1e-9){cultureOpEnd(e,w);cultureBondFree(e,w);cultureOpNote(e,w,'Teslim Teminatı bitti','Kalan teminat geri verildi.');}},
 text:(e,w)=>'Teminat: '+cultureName(w.p[0])+' · senin '+w.h[0]+', karşı '+w.h[1]+' Etki · '+Math.ceil(w.left)+' gün'};
/* Commerce.finish çağırır: konvoy yok edildiği ya da yağmalandığı an, bir kez */
function cultureConvoyLost(v){
 if(!cultureOn()||v.status!=='destroyed'&&v.status!=='raided')return;
 for(const e of [G.emps[v.e],G.emps[v.to]])for(const w of cultureOps(e,'teminat'))if(w.c===v.contract){const ends=[e.id,w.p[0]],i=ends.indexOf(v.e),n=i<0?0:Math.min(CULTURE_GUARANTEE,w.h[i]);if(!n)continue;
  w.h[i]-=n;cultureAs(e,w,()=>cultureGain(G.emps[ends[1-i]],'Teslim Teminatı',undefined,{etk:n}));for(const id of ends)cultureNote(G.emps[id],'culture-bond:'+id+':'+v.id,'Teminat ödendi: '+n+' Etki',cultureName(v.e)+' konvoyu kayboldu · alıcı '+cultureName(v.to));}
}
cultureTable('teminat_oner',{tx:'own',n:'Teslim Teminatı',node:'ET3',days:30,quiet:true,cost:{},d:'İki taraf 30\'ar Etki yatırır. 6 ay içinde kaybolan her konvoyda gönderenin teminatından 10 Etki alıcıya geçer.',none:'Süren sürekli sözleşmen yok',
 opts:e=>(G.commerce?.contracts||[]).filter(c=>!Commerce.closed(c)&&!c.once&&(c.a===e.id||c.b===e.id)).map(c=>[cultureName(c.a===e.id?c.b:c.a)+' · '+c.legs.map(l=>l.v+' '+RES[l.r].n).join(' ⇄ '),[c.id]]),
 parties:(e,a)=>{const c=cultureContract(a[0]);return [c.a===e.id?c.b:c.a];},rec:(e,a)=>({c:a[0]}),v:(w,x)=>w.p.length===1&&x.int(w.c),
 say:(e,w)=>'30\'ar Etki · '+cultureName(w.p[0]),ask:(e,w)=>'Aranızdaki sözleşmeye 6 aylık, 30 Etkilik karşılıklı teslim teminatı.',
 why(e,[id]){const c=cultureContract(id);return !c||c.once||c.a!==e.id&&c.b!==e.id?'Süren sürekli bir sözleşmeni seç':cultureOps(e,'teminat').some(w=>w.c===id)?'Bu sözleşmenin teminatı var':(e.res.etk||0)<30?'Etki yetersiz':null;},
 host:(e,[id])=>{const c=cultureContract(id),o=G.emps[c.a===e.id?c.b:c.a];return cultureOps(o,'teminat').some(w=>w.c===id)?'Bu sözleşmenin teminatı var':null;},
 lost:(e,w)=>cultureContract(w.c)?'':'Sözleşme kapandı.',agree:(e,o,w)=>(o.res.etk||0)>=60&&trustOf(o,e.id)>embargoThreshold(o),
 sign(e,w){const why=cultureBondTake(e,w);if(!why)cultureOpAdd(e,{t:'teminat',u:w.u,p:w.p,c:w.c,h:[30,30],left:180});return why;}});
/* ---- Askerî: AT1, AT3, AK1, AK2 ---- */
/* AT1: yük tek hedefe, tek ateşte harcanır. Ek hasar aynı turda donanmanın o hedefe ulaşan kendi ateşini aşmaz. */
const CULTURE_LOAD={ene:40,ala:12},CULTURE_ORBIT=['platform','yorunge_kalkani','notron_kale'];
const cultureSieger=f=>!!f&&f.ships.some(sh=>sh.c==='ksg');
const cultureOrbitHas=(sys,k)=>k==='notron_kale'?neutronDefensePower(sys)>0||orbitalStructPower(sys,k)>0:orbitalStructPower(sys,k)>0;
const cultureLoadTarget=(e,w)=>{const s=G.sys[w.s];if(w.k!=='gezegen')return s.owner>=0&&!!e.war?.[s.owner]&&cultureOrbitHas(s,w.k);const p=s.planets.find(p=>p.i===w.i);return !!p?.col&&!!e.war?.[p.owner]&&(p.col.shield||0)>0;};
const cultureLoadText=w=>w.k==='gezegen'?(G.sys[w.s].planets.find(p=>p.i===w.i)?.name||'Gezegen')+' kalkanı':STRUCTS[w.k].n;
CULTURE_JOBS.ksg_yuk={n:'Kuşatma Yükü',node:'AT1',v:(w,x)=>x.int(w.f)&&x.sys(w.s)&&(w.k==='gezegen'?x.planet(w.s,w.i):CULTURE_ORBIT.includes(w.k)&&w.i===undefined),
 lost(e,w){const f=cultureFleet(e,w.f);return !cultureSieger(f)?'Kuşatma Gemisi kaybedildi.':f.sys!==w.s||f.mv?'Kuşatma Gemisi sistemden ayrıldı.':cultureLoadTarget(e,w)?'':'Hedef kalmadı.';},
 drop(e,w){if(cultureSieger(cultureFleet(e,w.f)))cultureGain(e,'Kullanılmayan Kuşatma Yükü',w.s,CULTURE_LOAD);},
 text:(e,w)=>'Yük hazır: '+cultureLoadText(w)+' · '+G.sys[w.s].name};
CULTURE_OPS.ksg_yuk={n:'Kuşatma Yükü',did:'Yük hazırlandı',d:'Sonraki ateşte tek hedefe, donanmanın aynı ateşi kadar ek hasar verir. Yanında silahlı filo gerekir.',node:'AT1',adds:true,cost:CULTURE_LOAD,none:'Düşman hedefinin yanında Kuşatma Gemisi yok',at:(e,a)=>cultureFleet(e,a[0])?.sys,
 opts:e=>G.fleets.filter(f=>f.e===e.id&&f.sys>=0&&!f.mv&&cultureSieger(f)).flatMap(f=>{const s=G.sys[f.sys];return [...CULTURE_ORBIT.map(k=>({f:f.id,s:s.id,k})),...s.planets.map(p=>({f:f.id,s:s.id,k:'gezegen',i:p.i}))].filter(w=>cultureLoadTarget(e,w)).map(w=>[cultureLoadText(w)+' · '+s.name,[f.id,w.k,...(w.i===undefined?[]:[w.i])]]);}).slice(0,32),
 why(e,[id,k,i]){const f=cultureFleet(e,id);return !cultureSieger(f)||f.sys<0||f.mv?'Duran bir Kuşatma Gemisi seç':k!=='gezegen'&&(!CULTURE_ORBIT.includes(k)||i!==undefined)||!cultureLoadTarget(e,{s:f.sys,k,i})?'Savaştığın devletin ayakta bir savunmasını seç':
  !G.fleets.some(x=>x.e===e.id&&x.sys===f.sys&&!x.mv&&isArmed(x))?'Sistemde silahlı filon yok':cultureOps(e,'ksg_yuk').some(w=>w.f===id||w.s===f.sys)?'Bu sistemde bir yük hazır':null;},
 run(e,[f,k,i]){cultureOpAdd(e,{t:'ksg_yuk',f,s:cultureFleet(e,f).sys,k,...(i===undefined?{}:{i})});}};
function cultureSiegeFire(e,fleets,sys,foe,amount,siege){
 const w=amount>0&&cultureOps(e,'ksg_yuk').find(w=>w.s===sys.id&&w.k!=='gezegen'&&fleets.some(f=>f.id===w.f&&cultureSieger(f)));
 if(!w||!cultureOrbitHas(sys,w.k))return;
 const x=orbitalStructDamage(sys,foe,amount,w.k);if(!x.damage)return;
 siege.damage+=x.damage;siege.left=Math.max(0,siege.left-x.damage);if(x.absorbed)siege.absorbed=(siege.absorbed||0)+x.absorbed;
 cultureOpEnd(e,w);cultureOpNote(e,w,'Kuşatma Yükü kullanıldı: '+cultureLoadText(w),Math.round(x.damage)+' ek hasar.');
}
function cultureSiegeShield(e,sys,pl,own){
 const w=cultureOps(e,'ksg_yuk').find(w=>w.s===sys.id&&w.k==='gezegen'&&w.i===pl.i);if(!w||!(own>0))return;
 const hit=Math.min(pl.col.shield,own);pl.col.shield-=hit;cultureOpEnd(e,w);cultureOpNote(e,w,'Kuşatma Yükü kullanıldı: '+cultureLoadText(w),hit.toFixed(1)+' ek kalkan hasarı.');
}
/* AT3: fetihten önce, kuşatma sürerken. İkmal hakkı var/yok olduğundan A1 stokuyla toplanmaz; depo açıkken A1 stoku harcanmaz, ikisi aynı cephede açılmaz. */
const cultureHoldsSiege=(e,s)=>G.fleets.some(f=>f.e===e.id&&f.sys===s&&f.ships.length&&isArmed(f)&&cultureSiege(e,f));
CULTURE_JOBS.depo={n:'Geçici Depo',node:'AT3',v:(w,x)=>x.sys(w.s)&&x.num(w.left,90),
 lost:(e,w)=>G.sys[w.s].owner===e.id?'Sistem artık senin; depoya gerek kalmadı.':cultureHoldsSiege(e,w.s)?'':'Kuşatma sona erdi.',
 month(e,w){if((e.res.ene||0)>=10)cultureGain(e,'Geçici Depo',w.s,{ene:-10});else{cultureOpEnd(e,w);cultureOpNote(e,w,'Geçici Depo kapandı: '+G.sys[w.s].name,'Aylık 10 Enerji ödenemedi.');}},
 done(e,w){cultureOpNote(e,w,'Geçici Depo süresi doldu',G.sys[w.s].name);},text:(e,w)=>'Geçici Depo: '+G.sys[w.s].name+' · '+Math.ceil(w.left)+' gün'};
CULTURE_OPS.depo={n:'Geçici Depo Aç',did:'Geçici Depo açıldı',node:'AT3',adds:true,cost:{min:100,ene:40},none:'Kuşatma sürdüren silahlı filon yok',at:(e,a)=>a[0],
 opts:e=>[...new Set(G.fleets.filter(f=>f.e===e.id&&f.ships.length&&isArmed(f)&&cultureSiege(e,f)).map(f=>f.sys))].slice(0,16).map(s=>[G.sys[s].name,[s]]),
 why:(e,[s])=>!G.sys[s]||!cultureHoldsSiege(e,s)?'Silahlı filonun kuşattığı bir sistem seç':cultureOps(e,'depo').some(w=>w.s===s)?'Bu cephede depo var':cultureOps(e,'ikmal').some(w=>w.s===s)||cultureOps(e,'kargo').some(w=>w.p.at(-1)===s)?'Bu cephede A1 yedek kargosu var':null,
 run(e,[s]){cultureOpAdd(e,{t:'depo',s,left:90});}};
/* AK1 / AK2: süren bir savunmayı destekler. Bir atış, aynı sistemdeki kendi savunmanın bir turluk ateşinin üçte birini ve hedef filonun gövdesini aşmaz. Sistem fethetmez. */
const CULTURE_GUN={1:{ene:65,ala:16},2:{ene:95,ala:22}},CULTURE_GUN_DAYS=15;
const cultureNear=(a,b)=>a===b||G.sys[a].lanes.includes(b);
/* Fiziksel hat: 1 = topun kendi sistemi ya da komşusu; 2 = aradaki çalışan kendi Ateş Rölesiyle. Kapı bağlantısı sayılmaz. */
const cultureGunHop=(e,s,t)=>cultureNear(s,t)?1:cultureHas(e,'AK2')&&G.sys[s].lanes.some(m=>G.sys[m].lanes.includes(t)&&cultureBuilt(e,m,'ates_role'))?2:0;
const cultureDefends=(e,sid)=>orbitDefenseAlive(G.sys[sid],e.id)>0||G.fleets.some(f=>f.e===e.id&&f.sys===sid&&!f.mv&&f.ships.length&&isArmed(f));
const cultureGunFoe=(e,s,id,sees=cultureSees(e))=>{const f=G.fleets.find(f=>f.id===id&&f.ships.length);return !f||f.sys<0||f.mv||!(e.war?.[f.e]||G.emps[f.e]?.wild)||!sees(G.sys[f.sys])||!cultureDetects(e,f)?'Hedef, canlı görüşünde yerinde duran ve savaştığın bir filo olmalı':!cultureGunHop(e,s,f.sys)?'Hedef menzil dışında':!cultureDefends(e,f.sys)?'O sistemde destekleyecek savunman yok':null;};
CULTURE_JOBS.top={n:'Destek Atışı',node:'AK1',v:(w,x)=>x.sys(w.s)&&x.sys(w.y)&&x.int(w.f)&&x.num(w.left,CULTURE_GUN_DAYS),
 lost(e,w){if(!cultureBuilt(e,w.s,'yildiz_topu'))return 'Yıldız Topu kaybedildi ya da durdu.';const why=cultureGunFoe(e,w.s,w.f);return why?why+'.':G.fleets.find(f=>f.id===w.f).sys!==w.y?'Hedef yer değiştirdi.':'';},
 done(e,w){const f=G.fleets.find(f=>f.id===w.f),cost=CULTURE_GUN[cultureGunHop(e,w.s,w.y)];if(Object.keys(cost).some(r=>(e.res[r]||0)<cost[r])){cultureOpNote(e,w,'Destek Atışı yapılamadı','Enerji ya da alaşım yetmedi.');return;}
  const sys=G.sys[w.y],foe=G.emps[f.e],own=G.fleets.filter(x=>x.e===e.id&&x.sys===w.y&&!x.mv&&x.ships.length),shield=sys.owner===e.id?orbitalStructPower(sys,'yorunge_kalkani'):0;
  const power=sideStats(e,own,foe,1).dmg+(orbitDefenseAlive(sys,e.id)-shield)*.08,hull=f.ships.reduce((n,s)=>n+maxHull(s.c,foe)*s.h,0),name=f.name||'Filo #'+f.id;
  culturePay(e,cost,'Destek Atışı',w.s);const hit=applyDamage(foe,[f],Math.min(power/3,hull),e,sys);warLedgerBattle(e.id,foe.id,{killed:0,damage:0},hit,false);
  if(!f.ships.length)G.fleets=G.fleets.filter(x=>x!==f);
  cultureOpNote(e,w,'Destek Atışı: '+sys.name,name+' · '+Math.round(hit.damage)+' hasar'+(hit.killed?' · '+hit.killed+' gemi yok edildi':''));if(cultureHuman(foe))cultureNote(foe,'culture-gun:'+foe.id+':'+w.s+':'+G.day,'Uzak top ateşi: '+sys.name,Math.round(hit.damage)+' hasar aldın.');},
 text:(e,w)=>'Atış hazırlığı: '+G.sys[w.s].name+' → '+G.sys[w.y].name+' · '+Math.ceil(w.left)+' gün'};
CULTURE_OPS.top={n:'Destek Yetkisi',did:'Atış hazırlığı başladı',d:'15 gün hazırlık. Atış anında 65 Enerji ve 16 Alaşım, röleyle uzak hedefte 95 Enerji ve 22 Alaşım harcanır. Görüş, savaş ya da hedef kaybolursa atış yapılmaz.',node:'AK1',adds:true,cost:{},none:'Çalışan Yıldız Topu ya da menzilde uygun hedef yok',
 groups:e=>cultureSites(e,'yildiz_topu').map(s=>[s.name,[s.id]]),opts(e,[s]){const sees=cultureSees(e);return G.fleets.filter(f=>f.e!==e.id&&!cultureGunFoe(e,s,f.id,sees)).slice(0,16).map(f=>[(f.name||'Filo #'+f.id)+' · '+G.sys[f.sys].name,[f.id]]);},
 why(e,[s,id]){if(!cultureBuilt(e,s,'yildiz_topu'))return 'Çalışan Yıldız Topu yok';if(cultureOps(e,'top').some(w=>w.s===s))return 'Bu top hazırlanıyor';const why=cultureGunFoe(e,s,id);if(why)return why;const f=G.fleets.find(f=>f.id===id),cost=CULTURE_GUN[cultureGunHop(e,s,f.sys)];
  return cultureOps(e,'top').filter(w=>w.y===f.sys).length>=2?'Bu sisteme en çok iki top destek verir':Object.keys(cost).some(r=>(e.res[r]||0)<cost[r])?'Atış bedeli için kaynak yetersiz':null;},
 run(e,[s,id]){cultureOpAdd(e,{t:'top',s,y:G.fleets.find(f=>f.id===id).sys,f:id,left:CULTURE_GUN_DAYS});}};
/* BE3: yalnız perdenin etkin olduğu günler ve yalnız kendi sistemi; BE2 alanının o günlerdeki kesintisini siler */
CULTURE_JOBS.perde={n:'Perde',node:'BE3',v:(w,x)=>x.sys(w.s)&&x.num(w.a)&&x.num(w.b)&&w.b>=w.a&&w.b-w.a<=60,
 tick(e,w){if(G.day<w.b){if(!cultureBuilt(e,w.s,'perde_tesisi')){w.b=Math.max(w.a,G.day);cultureOpNote(e,w,'Perde düştü: '+G.sys[w.s].name,'Alan Perdesi Tesisi çalışmıyor.');}}else if(G.day-w.b>=30)cultureOpEnd(e,w);},
 text:(e,w)=>'Perde: '+G.sys[w.s].name+(G.day<w.b?' · '+Math.ceil(w.b-G.day)+' gün daha etkin':' · sona erdi')};
CULTURE_OPS.perde={n:'Perdeyi Dengele',did:'Perde etkin',d:'60 gün boyunca yalnız bu sistemdeki kolonilerini düşman Alan Yayıcısına karşı korur.',node:'BE3',adds:true,cost:{ene:45},none:'Çalışan Alan Perdesi Tesisi yok',at:(e,a)=>a[0],
 opts:e=>cultureSites(e,'perde_tesisi').map(s=>[s.name,[s.id]]),why:(e,[s])=>!cultureBuilt(e,s,'perde_tesisi')?'Çalışan Alan Perdesi Tesisi yok':cultureOps(e,'perde').some(w=>w.s===s&&w.b>G.day)?'Perde zaten etkin':null,
 run(e,[s]){cultureOpAdd(e,{t:'perde',s,a:G.day,b:G.day+60});}};
const cultureVeil=(e,s,a,b)=>cultureOps(e,'perde').reduce((n,w)=>n+(w.s===s?Math.max(0,Math.min(b,w.b)-Math.max(a,w.a)):0),0);
/* ---- BB0 / BB1 / BB3: warp ----
   Hat dışı tek bacak: f.mv.warp = süre (gün). Filo sistemsizdir (sys −1): görüş vermez, taramaz, savaşmaz. D = galaksinin medyan hiperhat uzunluğu (hat düzeni oyun içinde değişmez; misafir host'un değerini okur). */
const CULTURE_WARP={range:2,far:2.5,days:12,base:30,rate:6,save:.85,weak:12,window:60},_cultureD=new WeakMap();
function cultureWarpUnit(e){
 if(cultureMirror())return e?.mpCultureD||Infinity;
 let d=_cultureD.get(G.sys);if(d)return d;
 const a=[];for(const s of G.sys)for(const n of s.lanes)if(n>s.id)a.push(dist(s,G.sys[n]));
 a.sort((x,y)=>x-y);d=a.length?a[a.length>>1]:1;_cultureD.set(G.sys,d);return d;
}
function cultureWarpNear(f){ let at=0,best=Infinity;for(const s of G.sys){const d=dist(f,s);if(d<best){best=d;at=s.id;}}return at; }
const cultureWarpHas=(e,k)=>cultureOps(e,'warp_tek').some(w=>w.k===k);
/* Yalnız geleneksel askerî ve bilim gemileri */
const cultureWarpFleet=(e,f)=>cultureIdle(f)&&f.ships.length>0&&f.ships.every(s=>['sav','ordu','bilim'].includes(SHIPS[s.c].rol)&&!SHIPS[s.c].culture&&s.busy===undefined)&&!f.retreating&&!(f.surv>0)&&!f.ord&&!f.defenseOrder?.active&&f.jointPlan===undefined&&!hasShipment(f)&&!cultureHostileAt(e,f.sys);
function cultureWarpPlan(e,f,to,p=0){
 const d=dist(G.sys[f.sys],G.sys[to])/cultureWarpUnit(e),size=f.ships.reduce((n,s)=>n+SHIPS[s.c].sz,0);
 return {d,days:CULTURE_WARP.days*d,ene:Math.ceil(CULTURE_WARP.base+CULTURE_WARP.rate*(p===2?CULTURE_WARP.save:1)*size*d-1e-9),max:p===1?CULTURE_WARP.far:CULTURE_WARP.range};
}
/* Hedef bilgisi: canlı görüş ya da geçerli ölçüm (BB1) */
const cultureWarpSeen=(e,s,sees)=>sees(s)||cultureOps(e,'olcu').some(w=>w.y===s.id);
function cultureWarpIssue(e,f,to,p,sees=cultureSees(e)){
 const s=G.sys[to];if(!s||to===f.sys)return 'Başka bir hedef sistem seç';
 const q=cultureWarpPlan(e,f,to,p);
 return q.d>q.max+1e-9?'Hedef warp menzili dışında':!cultureWarpSeen(e,s,sees)?'Hedefte canlı görüş ya da geçerli ölçüm yok':!canEnter(e,s)?'Bu sistemin sahibinden geçiş iznin yok':null;
}
const CULTURE_WARP_LAB={warp:1400,kalib:950},CULTURE_WARP_NAME={warp:'Warp Drive araştırması',kalib:'Warp kalibrasyonu'};
CULTURE_JOBS.warp_ar={n:'Warp araştırması',node:'BB0',v:(w,x)=>x.sys(w.s)&&Object.hasOwn(CULTURE_WARP_LAB,w.k)&&x.num(w.x,CULTURE_WARP_LAB[w.k]),
 lost:cultureSiteLost('nav_merkez','Navigasyon Merkezi kaybedildi. Birikmiş bilim yitirildi.'),text:(e,w)=>CULTURE_WARP_NAME[w.k]+': '+Math.floor(w.x)+' / '+CULTURE_WARP_LAB[w.k]+' bilim · '+G.sys[w.s].name};
function cultureWarpResearch(e){
 const w=cultureOps(e,'warp_ar')[0];if(!w||cultureOff(G.sys[w.s],'nav_merkez'))return;
 const n=Math.max(0,Math.min(e.res.ara||0,CULTURE_WARP_LAB[w.k]-w.x));if(n){cultureGain(e,'Özel araştırma',w.s,{ara:-n});w.x+=n;}
 if(w.x<CULTURE_WARP_LAB[w.k]-1e-9)return;
 cultureOpEnd(e,w);cultureOpAdd(e,{t:'warp_tek',k:w.k});cultureOpNote(e,w,CULTURE_WARP_NAME[w.k]+' tamamlandı',G.sys[w.s].name);
}
CULTURE_JOBS.warp_tek={n:'Warp Drive',node:'BB0',v:(w,x)=>w.k==='warp'||w.k==='kalib',text:(e,w)=>w.k==='warp'?'Warp Drive araştırması tamam':'Warp kalibrasyonu tamam'};
const cultureWarpStudy=(node,k,n,did,cost,need)=>CULTURE_OPS['tek_'+k]={n,did,d:cost+' Bilim. Araştırma bitene kadar bütün aylık bilim buraya gider.',node,adds:true,cost:{},none:'Çalışan Navigasyon Merkezi yok ya da araştırma tamam',
 opts:e=>cultureWarpHas(e,k)?[]:cultureSites(e,'nav_merkez').map(s=>[s.name,[s.id]]),
 why:(e,[s])=>cultureWarpHas(e,k)?'Araştırma tamam':!cultureBuilt(e,s,'nav_merkez')?'Çalışan Navigasyon Merkezi yok':need(e)||(cultureOps(e,'warp_ar').length?'Bir özel araştırma sürüyor':null),
 run(e,[s]){cultureOpAdd(e,{t:'warp_ar',k,s,x:0});}};
cultureWarpStudy('BB0','warp','Warp Drive Araştır','Warp Drive araştırması başladı',1400,e=>e.techs.f_sensor?null:'Önce '+TECHS.f_sensor.n+' araştırılmalı');
cultureWarpStudy('BB3','kalib','Warp Kalibrasyonu','Warp kalibrasyonu başladı',950,e=>cultureWarpHas(e,'warp')?null:'Önce Warp Drive araştırılmalı');
const CULTURE_WARP_MODE=['Standart','Uzun menzil','Düşük enerji'];
CULTURE_OPS.warp={n:'Warp Seyri',did:'Filo warp seyrine girdi',d:'Enerjinin tamamı kalkışta ödenir, geri verilmez. Seyirde ve inişten sonra 12 gün filonun dayanıklılığı %20 düşer. Yolda görüş, tarama ve savaş yok.',node:'BB0',none:'Warp Drive, çalışan Navigasyon Merkezi, boşta uygun filo ya da menzilde uygun hedef yok',
 cost(e,[id,p,to]){const f=cultureFleet(e,id);return f&&f.sys>=0&&G.sys[to]?{ene:cultureWarpPlan(e,f,to,p).ene}:{};},
 groups(e){if(!cultureWarpHas(e,'warp')||!cultureSites(e,'nav_merkez').length)return [];
  const mods=cultureHas(e,'BB3')&&cultureWarpHas(e,'kalib')?[0,1,2]:[0];
  return G.fleets.filter(f=>f.e===e.id&&cultureWarpFleet(e,f)).slice(0,mods.length>1?8:16).flatMap(f=>mods.map(p=>[cultureLabel(e,f)+(mods.length>1?' · '+CULTURE_WARP_MODE[p]:''),[f.id,p]]));},
 opts(e,[id,p]){const f=cultureFleet(e,id),sees=cultureSees(e);if(!f)return [];
  return G.sys.filter(s=>!cultureWarpIssue(e,f,s.id,p,sees)).sort((a,b)=>dist(G.sys[f.sys],a)-dist(G.sys[f.sys],b)||a.id-b.id).slice(0,16).map(s=>{const q=cultureWarpPlan(e,f,s.id,p);return [s.name+' · '+Math.ceil(q.days)+' gün',[s.id]];});},
 why(e,[id,p,to]){const f=cultureFleet(e,id);
  if(!cultureWarpHas(e,'warp'))return 'Önce Warp Drive araştırılmalı';if(!cultureSites(e,'nav_merkez').length)return 'Çalışan Navigasyon Merkezi yok';
  if(![0,1,2].includes(p)||p&&!(cultureHas(e,'BB3')&&cultureWarpHas(e,'kalib')))return 'Bu seyir profili için warp kalibrasyonu gerekli';
  return !f||!cultureWarpFleet(e,f)?'Boşta, çatışmasız, yalnız askerî ya da bilim gemilerinden oluşan bir filo seç':cultureWarpIssue(e,f,to,p);},
 run(e,[id,p,to]){const f=cultureFleet(e,id),q=cultureWarpPlan(e,f,to,p);cancelExploration(f);delete f.stalled;if(typeof RemoteConstruction!=='undefined')RemoteConstruction.manual(f);f.path=[to];f.mv={from:f.sys,to,t:0,warp:q.days};}};
/* İniş anı: sınır kapandıysa filo inmeden kalktığı sisteme döner (bir kez; bedel geri gelmez) */
function cultureWarpLand(f){
 const e=empOf(f),m=f.mv;
 if(!m.back&&!canEnter(e,G.sys[m.to])){
  f.x=G.sys[m.to].x;f.y=G.sys[m.to].y;f.mv={from:m.to,to:m.from,t:0,warp:m.warp,back:true};f.path=[m.from];
  cultureNote(e,'culture-warp:'+f.id+':'+Math.floor(G.day*2),'Warp inişi iptal: '+G.sys[m.to].name,'Geçiş iznin kalmadı. '+(f.name||'Filo #'+f.id)+' kalkış sistemine dönüyor.');return true;
 }
 f.warpT=G.day+CULTURE_WARP.weak;return false;
}
/* ---- BB2: boyutsal sevkiyat ----
   Tek seferlik fiziksel kargonun hat dışı tek bacağı. Sözleşme bacağı dim:true + fuel (enerji bedeli, yüklemede bir kez); konvoyda dim = seyir süresi (gün), inişte 0.
   Konvoy kimliği, yükleme, kapasite, kayıp ve teslim Commerce'indir; sys.lanes, kapılar ve rota önbellekleri değişmez.
   Menzil 2 D (BB3'ün 2,5 D profili sivil yüke uygulanmaz), 12 gün/D. Enerji warp formülüdür: 30 + 6 × büyüklük × D; 50 birim normal mal ya da 5 birim özel materyal bir büyüklüktür. */
const CULTURE_HD={unit:50,rare:10};
function cultureHdPlan(e,s,t,r,v){
 const d=dist(G.sys[s],G.sys[t])/cultureWarpUnit(e),size=v*(isStrategicResource(r)?CULTURE_HD.rare:1)/CULTURE_HD.unit;
 return {d,days:Math.max(1,CULTURE_WARP.days*d),ene:Math.ceil(CULTURE_WARP.base+CULTURE_WARP.rate*size*d-1e-9)};
}
/* Uç denetimi: çatışma, savaşılan ya da izinsiz üçüncü devletin sistemi. Hat dışı yol ara sistemden geçmediği için ara transit izni aranmaz. */
function cultureHdEnd(a,b,id){
 const s=G.sys[id],o=s?.owner>=0?G.emps[s.owner]:null;
 return !s?'Liman sistemi geçersiz':s.cr>0?s.name+' limanı çatışma ya da abluka altında':o&&(a.war[o.id]||b.war[o.id])?s.name+' savaşılan bir devletin sistemi':
  o&&o!==a&&o!==b&&!Commerce.portRight(o,a)&&!canEnter(a,s)?s.name+' sahibinden transit ya da geçiş izni yok':null;
}
function cultureHdIssue(a,b,s,t,loaded=false){
 const no=Commerce.pairGate(a,b,true);if(no)return no;
 if(!cultureHas(a,'BB0')||!cultureHas(a,'BB2'))return 'Boyutsal Lojistik benimsenmedi';
 if(!cultureWarpHas(a,'warp'))return 'Önce Warp Drive araştırılmalı';
 if(!cultureSites(a,'nav_merkez').length)return 'Çalışan Navigasyon Merkezi yok';
 if(s===t||!Commerce.port(a,s))return 'Çıkış, kendi çalışan ticaret limanın olmalı';
 if(!G.sys[t]||!Commerce.identifiedPort(a,G.sys[t],b)||!Commerce.port(b,t))return 'Varış, alıcının bildiğin çalışan ticaret limanı olmalı';
 if(!Commerce.identifiedPort(b,G.sys[s],a))return 'Alıcı bu çıkış limanını tanımıyor';
 const d=dist(G.sys[s],G.sys[t])/cultureWarpUnit(a);
 if(d>CULTURE_WARP.range+1e-9)return 'Varış limanı menzil dışında: '+cultureHdNum(d)+' D, en çok '+CULTURE_WARP.range+' D';
 return cultureHdEnd(a,b,s)||cultureHdEnd(a,b,t)||(!loaded&&G.raids?.[Commerce.key(s,t)]>G.day?'Bu hat yakın zamanda yağmalandı; '+Math.ceil(G.raids[Commerce.key(s,t)]-G.day)+' gün kapalı':null);
}
const cultureHdNum=d=>(Math.round(d*100)/100).toString().replace('.',',');
/* Ekran ve misafir önizlemesi: yürürlükteki değerler + olağan hatla kıyas. Salt okunur. */
function cultureHdView(a,b,s,t,r,v){
 const p=cultureHdPlan(a,s,t,r,v),cap=Math.floor(Commerce.volume(a,s,t)),need=p.ene+(r==='ene'?v:0),res=a.res[r]||0,ene=a.res.ene||0,prep=2*Commerce.prepareDays;
 const why=cultureHdIssue(a,b,s,t)||(v>cap?'Yük bu hattın kapasitesini aşıyor: '+cap+' birim':res<v?'Depoda yeterli '+RES[r].n+' yok':ene<need?'Enerji yetersiz: '+need+' gerekli, '+Math.floor(ene)+' var':Commerce.freightPlan({from:a.id,to:b.id,give:[{t:'cargo',source:s,target:t,dim:true,r,v}],want:[]}).why||null);
 const lane=Commerce.port(b,t)&&Commerce.identifiedPort(a,G.sys[t],b)?Commerce.route(a,b,s,t,{volume:v}):null;
 return {ok:!why,why,d:p.d,days:Math.ceil(p.days),eta:Math.ceil(prep+p.days),prep,ene:p.ene,cap,normal:lane?Math.ceil(lane.slice(1).reduce((n,id,i)=>n+Math.max(1,dist(G.sys[lane[i]],G.sys[id])/Commerce.speed),prep)):null};
}
/* Kayıt: bacak bedeli ve süresi haritadan yeniden hesaplanır; misafir aynasında harita eksik olabileceği için (ilk kurulum dahil) yalnız biçim denetlenir. */
const cultureHdMirror=()=>typeof MP6Stars!=='undefined'&&!!(MP6Stars.S?.on||MP6Stars.S?.building);
function cultureHdLegValid(l,once){
 if(l.dim!==true||!once||!cultureOn()||l.extended!==undefined||l.source===l.target||!G.sys[l.source]||!G.sys[l.target]||!Number.isSafeInteger(l.fuel)||l.fuel<CULTURE_WARP.base)return false;
 if(cultureHdMirror())return true;const p=cultureHdPlan(null,l.source,l.target,l.r,l.v);return p.d<=CULTURE_WARP.range+1e-9&&p.ene===l.fuel;
}
function cultureHdConvoyValid(v,c){
 const l=c?.legs?.[v.leg];if(!l?.dim)return v.dim===undefined;
 if(!v.once||v.extended!==undefined||!Number.isFinite(v.dim)||v.dim<0||v.fuel!==l.fuel||v.source!==l.source||v.r!==l.r||v.loaded!==l.v||v.e!==l.e||v.to!==l.to)return false;
 if(!v.dim)return (v.hops??v.step)>0;
 return v.step===0&&v.route[0]===l.source&&v.route[1]===l.target&&(cultureHdMirror()?v.dim<=CULTURE_WARP.days*CULTURE_WARP.range+1e-6:Math.abs(v.dim-cultureHdPlan(null,l.source,l.target,l.r,l.v).days)<1e-6);
}
const cultureTargetForce=(e,sid)=>G.fleets.some(f=>f.sys===sid&&f.ships.length&&isArmed(f)&&(e.war?.[f.e]||G.emps[f.e]?.wild))||G.sys[sid].owner>=0&&!!e.war?.[G.sys[sid].owner]&&orbitDefenseAlive(G.sys[sid],G.sys[sid].owner)>0;
CULTURE_JOBS.hedef_bak={n:'Hedef Ölçümü',node:'BB1',v:(w,x)=>x.sys(w.s)&&x.sys(w.y)&&x.num(w.left,15),
 lost:(e,w)=>!cultureBuilt(e,w.s,'gozlem_ist')?'Boyutsal Gözlem İstasyonu çalışmıyor.':!cultureSees(e)(G.sys[w.y])?'Hedefte canlı görüş kesildi.':cultureTargetForce(e,w.y)?'Hedefteki düşman savunması ölçümü bozdu.':'',
 done(e,w){cultureOpAdd(e,{t:'olcu',y:w.y,left:CULTURE_WARP.window});cultureOpNote(e,w,'Hedef ölçüldü: '+G.sys[w.y].name,'60 gün boyunca canlı görüş olmadan da bu sisteme warp başlatılabilir.');},
 text:(e,w)=>'Hedef ölçülüyor: '+G.sys[w.y].name+' · '+Math.ceil(w.left)+' gün'};
CULTURE_JOBS.olcu={n:'İniş penceresi',node:'BB1',v:(w,x)=>x.sys(w.y)&&x.num(w.left,60),text:(e,w)=>'İniş penceresi: '+G.sys[w.y].name+' · '+Math.ceil(w.left)+' gün'};
CULTURE_OPS.hedef_olc={n:'Hedef Ölç',did:'Hedef ölçümü başladı',d:'15 gün boyunca hedefte canlı görüş gerekir. Görüş kesilir ya da düşman savunması belirirse ölçüm bozulur.',node:'BB1',adds:true,cost:{ene:45},at:(e,a)=>a[0],none:'Boşta Boyutsal Gözlem İstasyonu ya da görülen hedef yok',
 groups:e=>cultureSites(e,'gozlem_ist').filter(s=>!cultureOps(e,'hedef_bak').some(w=>w.s===s.id)).map(s=>[s.name,[s.id]]),
 opts(e,[s]){const sees=cultureSees(e);return G.sys.filter(x=>x.owner!==e.id&&sees(x)&&!cultureTargetForce(e,x.id)&&!cultureOps(e,'olcu').some(w=>w.y===x.id)).sort((a,b)=>dist(G.sys[s],a)-dist(G.sys[s],b)||a.id-b.id).slice(0,16).map(x=>[x.name,[x.id]]);},
 why:(e,[s,y])=>!cultureBuilt(e,s,'gozlem_ist')?'Çalışan Boyutsal Gözlem İstasyonu yok':cultureOps(e,'hedef_bak').some(w=>w.s===s)?'Bu istasyon bir hedef ölçüyor':!G.sys[y]||!cultureSees(e)(G.sys[y])?'Canlı görüşündeki bir sistemi seç':cultureOps(e,'olcu').some(w=>w.y===y)?'Bu hedefin geçerli ölçümü var':cultureTargetForce(e,y)?'Hedefte düşman savunması var':null,
 run(e,[s,y]){cultureOpAdd(e,{t:'hedef_bak',s,y,left:15});}};
/* ---- BS1 / BS3: uzak drone ve karşı savunması ----
   Harekât tek dalgadır: sıçrama başına 10 gün gidiş, 10 gün dönüş, 10 gün hazırlık. Çarpma anında savaş, canlı görüş ve hedefin yeri yeniden denetlenir; hedef kaçtıysa yükler hasarsız döner.
   Önleme sırası sabittir: Sentetik Muhafız, sonra standart nokta savunması (Lazer Bataryaları araştırılmış ve filo SAVUNMA duruşunda). Önlenen yük yok olur; bedeli sonraki dağıtımda ödenir (f.droK; yoldayken altısı da eksik sayılır). */
const CULTURE_DRONE={loads:6,dmg:22,hop:10,ready:10,point:2,cost:{ene:40,ala:8},lost:{min:6,ala:4,ene:5},guard:{ene:6,ala:2}};
const cultureHasShip=(f,c)=>!!f&&f.ships.some(s=>s.c===c);
/* Fiziksel hat; kapı bağlantısı sayılmaz. İkinci sıçramada ara sisteme askerî erişim gerekir. */
const cultureDroneHop=(e,s,t)=>cultureNear(s,t)?1:G.sys[s].lanes.some(m=>G.sys[m].lanes.includes(t)&&canEnter(e,G.sys[m]))?2:0;
const cultureDroneFoe=(e,s,id,sees=cultureSees(e))=>{const f=G.fleets.find(f=>f.id===id&&f.ships.length);return !f||f.sys<0||f.mv||!(e.war?.[f.e]||G.emps[f.e]?.wild)||!sees(G.sys[f.sys])||!cultureDetects(e,f)?'Hedef, canlı görüşünde yerinde duran ve savaştığın bir filo olmalı':!canEnter(e,G.sys[f.sys])?'Hedef sistemin sahibinden geçiş iznin yok':!cultureDroneHop(e,s,f.sys)?'Hedef iki sıçramadan uzakta ya da ara sistem kapalı':null;};
CULTURE_JOBS.dro={n:'Drone Harekâtı',node:'BS1',v:(w,x)=>x.int(w.f)&&x.sys(w.s)&&x.sys(w.y)&&x.int(w.h)&&x.num(w.left,20),
 lost(e,w){const f=cultureFleet(e,w.f);return !cultureHasShip(f,'dro')?'Drone Ana Gemisi kaybedildi.':f.sys!==w.s||f.mv?'Ana gemi yer değiştirdi; yoldaki yükler yitirildi.':'';},
 done(e,w){const f=G.fleets.find(x=>x.id===w.h),m=cultureFleet(e,w.f),why=!f||!f.ships.length||f.sys!==w.y?'Hedef yer değiştirdi':cultureDroneFoe(e,w.s,w.h);delete m.droK;if(why){cultureOpNote(e,w,'Drone Harekâtı hasarsız döndü',why+'.');return;}
  const sys=G.sys[w.y],foe=G.emps[f.e],name=f.name||'Filo #'+f.id;let n=CULTURE_DRONE.loads,stop=0;
  for(const g of cultureOps(foe,'koru')){if(g.h!==f.id||cultureFleet(foe,g.f)?.sys!==w.y||!n)continue;
   const c=CULTURE_DRONE.guard,k=Math.max(0,Math.min(n,g.k,Math.floor((foe.res.ene||0)/c.ene),Math.floor((foe.res.ala||0)/c.ala)));if(!k)continue;
   culturePay(foe,{ene:c.ene*k,ala:c.ala*k},'Drone önleme',w.y);g.k-=k;n-=k;stop+=k;}
  if(foe.techs?.f_lazer1&&f.stance==='savunma'){const k=Math.min(n,CULTURE_DRONE.point);n-=k;stop+=k;}
  if(stop)m.droK=stop;
  const hull=f.ships.reduce((t,s)=>t+maxHull(s.c,foe)*s.h,0),hit=n?applyDamage(foe,[f],Math.min(n*CULTURE_DRONE.dmg,hull),e,sys):{damage:0,killed:0};
  if(n)warLedgerBattle(e.id,foe.id,{killed:0,damage:0},hit,false);if(!f.ships.length)G.fleets=G.fleets.filter(x=>x!==f);
  cultureOpNote(e,w,'Drone Harekâtı: '+sys.name,name+' · '+Math.round(hit.damage)+' hasar'+(hit.killed?' · '+hit.killed+' gemi yok edildi':'')+(stop?' · '+stop+' yük önlendi':''));
  if(cultureHuman(foe))cultureNote(foe,'culture-drone:'+foe.id+':'+w.y+':'+Math.floor(G.day*2),'Drone saldırısı: '+sys.name,name+' · '+Math.round(hit.damage)+' hasar'+(stop?' · '+stop+' yük önlendi':'')+'. Saldıranın yeri bilinmiyor.');},
 text:(e,w)=>'Yükler yolda: '+G.sys[w.s].name+' → '+G.sys[w.y].name+' · '+Math.ceil(w.left)+' gün'};
CULTURE_OPS.dro={n:'Drone Harekâtı',did:'Drone yükleri yola çıktı',d:'Altı yük, yük başına en çok 22 hasar. Sıçrama başına 10 gün gidiş ve 10 gün dönüş, sonra 10 gün hazırlık. Hedef yer değiştirirse hasar olmaz; ana gemi yer değiştirirse yükler yitirilir.',node:'BS1',adds:true,none:'Hazır Drone Ana Gemisi ya da menzilde görülen düşman filosu yok',
 cost(e,[id]){const k=cultureFleet(e,id)?.droK||0,c=CULTURE_DRONE;return {ene:c.cost.ene+k*c.lost.ene,ala:c.cost.ala+k*c.lost.ala,...(k?{min:k*c.lost.min}:{})};},
 groups:e=>G.fleets.filter(f=>f.e===e.id&&cultureIdle(f)&&cultureHasShip(f,'dro')).slice(0,16).map(f=>[cultureLabel(e,f),[f.id]]),
 opts(e,[id]){const m=cultureFleet(e,id),sees=cultureSees(e);return m?G.fleets.filter(f=>f.e!==e.id&&!cultureDroneFoe(e,m.sys,f.id,sees)).slice(0,16).map(f=>[(f.name||'Filo #'+f.id)+' · '+G.sys[f.sys].name,[f.id]]):[];},
 why(e,[id,h]){const m=cultureFleet(e,id);if(!cultureIdle(m)||!cultureHasShip(m,'dro'))return 'Boşta bir Drone Ana Gemisi seç';
  if(cultureOps(e,'dro').some(w=>w.f===id))return 'Bu ana geminin yükleri yolda';if(m.droT>G.day)return 'Yükler dönüyor ya da hazırlanıyor: '+Math.ceil(m.droT-G.day)+' gün';
  const why=cultureDroneFoe(e,m.sys,h);if(why)return why;const y=G.fleets.find(f=>f.id===h).sys;return cultureOps(e,'dro').filter(w=>w.y===y).length>=2?'Bu sisteme aynı anda en çok iki dalga gider':null;},
 run(e,[id,h]){const m=cultureFleet(e,id),y=G.fleets.find(f=>f.id===h).sys,n=cultureDroneHop(e,m.sys,y)*CULTURE_DRONE.hop;m.droK=CULTURE_DRONE.loads;m.droT=G.day+2*n+CULTURE_DRONE.ready;cultureOpAdd(e,{t:'dro',f:id,s:m.sys,y,h,left:n});}};
CULTURE_JOBS.koru={n:'Muhafız görevi',node:'BS3',v:(w,x)=>x.int(w.f)&&x.int(w.h)&&x.int(w.k)&&w.k<=6,
 lost:(e,w)=>!cultureHasShip(cultureFleet(e,w.f),'sen')?'Sentetik Muhafız kaybedildi ya da filodan ayrıldı.':cultureFleet(e,w.h)?.ships.length?'':'Korunan filo artık yok.',
 month(e,w){w.k=CULTURE_DRONE.loads;},
 text:(e,w)=>'Koruma: '+cultureLabel(e,cultureFleet(e,w.h))+' · '+w.k+' / 6 yük'+(cultureFleet(e,w.f).sys>=0&&cultureFleet(e,w.f).sys===cultureFleet(e,w.h).sys?'':' · aynı sistemde değil')};
CULTURE_OPS.koru={n:'Filoyu Koru',did:'Muhafız görevlendirildi',d:'Muhafız, aynı sistemdeyken seçilen filoya gelen drone yüklerini önler. Yük hakkı her ay yenilenir. Kendiliğinden takip etmez.',node:'BS3',adds:true,cost:{},none:'Aynı sistemde Sentetik Muhafız ve korunacak filo yok',
 groups:e=>G.fleets.filter(f=>f.e===e.id&&f.sys>=0&&!f.mv&&cultureHasShip(f,'sen')&&!cultureOps(e,'koru').some(w=>w.f===f.id)).slice(0,16).map(f=>[cultureLabel(e,f),[f.id]]),
 opts(e,[id]){const g=cultureFleet(e,id);return g?G.fleets.filter(f=>f.e===e.id&&f.ships.length&&f.sys===g.sys&&!f.mv).slice(0,16).map(f=>[f===g?'Kendi filosu':cultureLabel(e,f),[f.id]]):[];},
 why(e,[id,h]){const g=cultureFleet(e,id),f=cultureFleet(e,h);return !cultureHasShip(g,'sen')||g.sys<0||g.mv?'Duran bir Sentetik Muhafız seç':!f||!f.ships.length||f.sys!==g.sys||f.mv?'Aynı sistemde duran bir filonu seç':cultureOps(e,'koru').some(w=>w.f===id)?'Bu muhafızın bir görevi var':null;},
 run(e,[id,h]){cultureOpAdd(e,{t:'koru',f:id,h,k:CULTURE_DRONE.loads});}};
CULTURE_OPS.koru_sil={n:'Korumayı bitir',did:'Muhafız serbest',node:'BS3',cost:{},none:'Görevde muhafız yok',opts:e=>cultureOps(e,'koru').map(w=>[cultureLabel(e,cultureFleet(e,w.f))+' → '+cultureLabel(e,cultureFleet(e,w.h)),[w.f]]),
 why:(e,[id])=>cultureOps(e,'koru').some(w=>w.f===id)?null:'Görevde muhafız yok',run(e,[id]){cultureOpEnd(e,cultureOps(e,'koru').find(w=>w.f===id));}};
/* ---- SH0–SH2: sessiz filo, dinleme rölesi, sensör mücadelesi ----
   Tek tespit kuralı cultureDetects'tir; harita (map.js), misafir aynası (mirror.js) ve MP görünümü (mp-core.js) aynı işlevi okur. Yalnız Sızma Gemisinden oluşan, silahsız filo sessiz olabilir; bu yüzden tehdit, abluka ve AI hesapları (hepsi silahlı filo okur) değişmez.
   Tespit kaynağı gözlemcinin KENDİ sistem ve filolarıdır; paylaşılan görüş, sensör yapısının uzun menzili ve Panoptikon tek başına yakalamaz. */
const cultureSilentShip=f=>f.ships.length>0&&f.ships.every(s=>s.c==='szm');
const cultureSilent=f=>cultureOn()&&cultureSilentShip(f)&&cultureOps(G.emps[f.e],'sessiz').some(w=>w.f===f.id);
function cultureDetects(o,f){
 if(f.e===o.id||!cultureSilent(f))return true;
 const at=f.sys>=0?[f.sys]:f.mv?[f.mv.from,f.mv.to]:[],own=new Set();for(const x of G.fleets)if(x.e===o.id&&x.sys>=0&&x.ships.length)own.add(x.sys);
 for(const y of at){
  const T=Math.min(1+(o.mods?.sensor|0),2+(cultureOps(o,'darbe').some(w=>cultureHops(w.y,y,3))?1:0))-(cultureOps(G.emps[f.e],'bastir').some(w=>w.e===o.id&&w.y===y)?1:0);
  const seen=new Set([y]);let ring=[y];
  for(let d=0;d<=T;d++){
   if(ring.some(id=>G.sys[id].owner===o.id||own.has(id)))return true;
   const next=[];for(const id of ring)if(id===y||!G.sys[id].nebulaS)for(const n of G.sys[id].lanes)if(!seen.has(n)&&!G.sys[n].nebulaS){seen.add(n);next.push(n);}
   ring=next;
  }
 }
 return false;
}
function cultureHops(a,b,max){ const seen=new Set([a]);let ring=[a];for(let d=0;d<=max;d++){if(ring.includes(b))return true;ring=ring.flatMap(id=>G.sys[id].lanes).filter(n=>!seen.has(n)&&seen.add(n));}return false; }
CULTURE_JOBS.sessiz={n:'Sessiz Seyir',node:'SH0',v:(w,x)=>x.int(w.f),
 lost(e,w){const f=cultureFleet(e,w.f);return !f||!f.ships.length?'Filo artık yok.':!cultureSilentShip(f)?'Filoya başka gemi katıldı.':'';},
 month(e,w){if((e.res.ene||0)>=8)cultureGain(e,'Sessiz Seyir',undefined,{ene:-8});else{cultureOpEnd(e,w);cultureOpNote(e,w,'Sessiz Seyir kapandı: '+cultureLabel(e,cultureFleet(e,w.f)),'Aylık 8 Enerji ödenemedi.');}},
 text:(e,w)=>'Sessiz Seyir: '+cultureLabel(e,cultureFleet(e,w.f))+' · ayda 8 Enerji'};
CULTURE_OPS.sessiz={n:'Sessiz Seyir · Aç',did:'Sessiz Seyir açıldı',d:'Filo yalnız Sızma Gemisinden oluşmalı. Rakibin kendi sistemine ya da filosuna sensörünün gördüğü ve en çok iki sıçrama uzaktaysa yine görünür.',node:'SH0',adds:true,cost:{ene:25},none:'Yalnız Sızma Gemisinden oluşan filo yok',
 opts:e=>G.fleets.filter(f=>f.e===e.id&&cultureSilentShip(f)&&!cultureSilent(f)).slice(0,16).map(f=>[cultureLabel(e,f),[f.id]]),
 why(e,[id]){const f=cultureFleet(e,id);return !f||!cultureSilentShip(f)?'Yalnız Sızma Gemisinden oluşan bir filo seç':f.combat?'Filo çatışmada':cultureSilent(f)?'Sessiz Seyir zaten açık':null;},
 run(e,[id]){cultureOpAdd(e,{t:'sessiz',f:id});}};
CULTURE_OPS.sessiz_kapat={n:'Sessiz Seyir · Kapat',did:'Sessiz Seyir kapandı',node:'SH0',cost:{},none:'Sessiz seyreden filo yok',opts:e=>cultureOps(e,'sessiz').map(w=>[cultureLabel(e,cultureFleet(e,w.f)),[w.f]]),
 why:(e,[id])=>cultureOps(e,'sessiz').some(w=>w.f===id)?null:'Bu filo sessiz seyretmiyor',run(e,[id]){cultureOpEnd(e,cultureOps(e,'sessiz').find(w=>w.f===id));}};
/* SH1: canlı görüş vermez; yalnız kendi düğümünden geçen yabancı filoların tarihli kaydını tutar. Sessiz filoyu yazmaz. */
const cultureRelayOpen=(e,s)=>s.owner<0||s.owner===e.id||!!e.ally?.[s.owner];
CULTURE_JOBS.role={n:'Dinleme Rölesi',node:'SH1',v:(w,x)=>x.sys(w.s)&&x.num(w.left,45)&&(w.c===undefined||x.num(w.c))&&Array.isArray(w.r)&&w.r.length<=16&&w.r.every(r=>Array.isArray(r)&&r.length===3&&x.int(r[0])&&Number.isInteger(r[1])&&r[1]>=-1&&x.int(r[2])),
 lost:(e,w)=>!cultureRelayOpen(e,G.sys[w.s])?'Sistem artık başka bir devletin.':w.c!==undefined&&G.day-w.c>=10?'Düşman devriyesi röleyi bulup söndürdü.':'',
 wait(e,w){
  const day=Math.floor(G.day);
  for(const f of G.fleets){if(f.sys!==w.s||f.e===e.id||!f.ships.length||cultureSilent(f))continue;const old=w.r.find(r=>r[1]===f.e&&r[2]===f.ships.length&&day-r[0]<=10);if(old)continue;w.r.push([day,f.e,f.ships.length]);if(w.r.length>16)w.r.shift();}
  if(cultureHostileAt(e,w.s)&&!G.fleets.some(f=>f.e===e.id&&f.sys===w.s&&isArmed(f)))w.c??=G.day;else delete w.c;
  return false;},
 month(e,w){if((e.res.ene||0)>=6)cultureGain(e,'Dinleme Rölesi',w.s,{ene:-6});else{cultureOpEnd(e,w);cultureOpNote(e,w,'Dinleme Rölesi kapandı: '+G.sys[w.s].name,'Aylık 6 Enerji ödenemedi.');}},
 done(e,w){cultureOpNote(e,w,'Dinleme Rölesi süresi doldu: '+G.sys[w.s].name,w.r.length?w.r.length+' geçiş yazıldı.':'Geçiş görülmedi.');},
 text:(e,w)=>'Röle: '+G.sys[w.s].name+' · '+Math.ceil(w.left)+' gün · '+(w.r.length?w.r.slice(-4).reverse().map(([d,o,n])=>(o>=0&&(o===e.id||e.contact?.[o])?G.emps[o].name:'Bilinmeyen filo')+' '+n+' gemi, '+Math.max(0,Math.floor(G.day)-d)+' gün önce').join('; '):'geçiş yok')};
CULTURE_OPS.role={n:'Dinleme Rölesi Bırak',did:'Dinleme Rölesi bırakıldı',node:'SH1',adds:true,cost:{min:110,ala:40},at:(e,[id])=>cultureFleet(e,id)?.sys,none:'Sahipsiz ya da müttefik bir sistemde duran Sızma Gemisi yok',
 opts:e=>G.fleets.filter(f=>f.e===e.id&&f.ships.some(s=>s.c==='szm')&&cultureIdle(f)&&cultureRelayOpen(e,G.sys[f.sys])&&!cultureOps(e,'role').some(w=>w.s===f.sys)).slice(0,16).map(f=>[cultureLabel(e,f),[f.id]]),
 why(e,[id]){const f=cultureFleet(e,id);return !f||!cultureIdle(f)||!f.ships.some(s=>s.c==='szm')?'Duran bir Sızma Gemisi seç':!cultureRelayOpen(e,G.sys[f.sys])?'Röle yalnız sahipsiz, kendi ya da müttefik sistemine bırakılır':cultureOps(e,'role').some(w=>w.s===f.sys)?'Bu sistemde rölen var':null;},
 run(e,[id]){cultureOpAdd(e,{t:'role',s:cultureFleet(e,id).sys,left:45,r:[]});}};
/* SH2: darbe ve bastırma aynı anda sürmez */
const cultureArrayBusy=e=>cultureOps(e,'darbe').length||cultureOps(e,'bastir').length?'Bir tarama ya da bastırma sürüyor':null;
const cultureArrayLost=cultureSiteLost('izleme_dizi','İzleme Dizisi kaybedildi.');
CULTURE_JOBS.darbe={n:'Tarama Darbesi',node:'SH2',v:(w,x)=>x.sys(w.s)&&x.sys(w.y)&&x.num(w.left,20),lost:cultureArrayLost,text:(e,w)=>'Tarama Darbesi: '+G.sys[w.y].name+' çevresi · '+Math.ceil(w.left)+' gün'};
CULTURE_OPS.darbe={n:'Tarama Darbesi',did:'Tarama Darbesi başladı',d:'20 gün boyunca seçilen sistemin üç sıçrama çevresinde, sensörünün gördüğü sessiz filolar bir sıçrama daha uzaktan yakalanır.',node:'SH2',adds:true,cost:{ene:65},at:(e,a)=>a[0],none:'Çalışan İzleme Dizisi yok',
 groups:e=>cultureSites(e,'izleme_dizi').map(s=>[s.name,[s.id]]),opts:(e,[s])=>G.sys.filter(x=>x.owner===e.id||x.owner>=0&&e.ally?.[x.owner]).sort((a,b)=>dist(a,G.sys[s])-dist(b,G.sys[s])||a.id-b.id).slice(0,16).map(x=>[x.name,[x.id]]),
 why:(e,[s,y])=>!cultureBuilt(e,s,'izleme_dizi')?'Çalışan İzleme Dizisi yok':!G.sys[y]||!(G.sys[y].owner===e.id||G.sys[y].owner>=0&&e.ally?.[G.sys[y].owner])?'Kendi ya da müttefik sistemi seç':cultureArrayBusy(e),
 run(e,[s,y]){cultureOpAdd(e,{t:'darbe',s,y,left:20});}};
CULTURE_JOBS.bastir={n:'Sinyal Bastırma',node:'SH2',v:(w,x)=>x.sys(w.s)&&x.sys(w.y)&&x.emp(w.e)&&x.num(w.left,20),lost:(e,w)=>cultureArrayLost(e,w)||(e.war?.[w.e]?'':'Savaş bitti.'),text:(e,w)=>'Sinyal bastırılıyor: '+G.sys[w.y].name+' · '+G.emps[w.e].name+' · '+Math.ceil(w.left)+' gün'};
CULTURE_OPS.bastir={n:'Sinyal Bastır',did:'Sinyal bastırılıyor',d:'20 gün boyunca savaştığın devlet, seçilen sistemdeki sessiz filonu bir sıçrama daha yakından görebilir.',node:'SH2',adds:true,cost:{ene:75},at:(e,a)=>a[0],none:'Çalışan İzleme Dizisi ya da savaştığın devlet yok',emp:i=>i===1,
 groups:e=>cultureSites(e,'izleme_dizi').flatMap(s=>G.emps.filter(o=>o!==e&&!o.dead&&!o.wild&&!o.crisisSide&&e.war?.[o.id]).slice(0,8).map(o=>[s.name+' → '+o.name,[s.id,o.id]])).slice(0,16),
 opts:e=>[...new Set(G.fleets.filter(f=>f.e===e.id&&f.sys>=0&&cultureSilentShip(f)).map(f=>f.sys))].slice(0,16).map(s=>[G.sys[s].name,[s]]),
 why:(e,[s,o,y])=>!cultureBuilt(e,s,'izleme_dizi')?'Çalışan İzleme Dizisi yok':!cultureAlive(G.emps[o])||!e.war?.[o]?'Savaştığın bir devlet seç':!G.sys[y]||!G.fleets.some(f=>f.e===e.id&&f.sys===y&&cultureSilentShip(f))?'Sızma Geminin bulunduğu bir sistem seç':cultureArrayBusy(e),
 run(e,[s,o,y]){cultureOpAdd(e,{t:'bastir',s,y,e:o,left:20});}};
/* ═══ KÜLTÜR-V3-KALİTE.3 / 4A / 4B — yabancı sistemde şirket ═══
   Tek tesis tipi: Şirket Madeni. Saha = (sistem, gök cismi); cisim Madencilik İstasyonunun kurulabildiği asteroit kuşağı ya da gaz / buz devidir.
   Şirket yatırımcının culture.ops listesinde 'sirket' kaydıdır, yalnız imzadan sonra doğar. Olağan yapı ve gelirden ayrı muhasebeleştirilir.
   prod yerel Mineral stoku, yarım günlük çalışma ve son üretim makbuzunu tutar. Yükleme izni, rezerv ve sevkiyat sv alanındadır (KALİTE.4B bloğu).
     u kuruluş sözleşmesinin numarası (değişmez), i son yenileme sözleşmesi, e izni veren devlet, s / b saha, k tesis tipi, rev imzalanan şart no,
     m ödenen toplam izin ücreti (Etki), r imzalı ayni üretim payı (%), left kalan gün, st 0 inşaat bekliyor · 1 inşaatta · 2 kuruldu · 3 arşiv,
     tot / kal inşaat günü, c ödenen inşaat bedeli, h askı nedeni; arşivde w kapanış nedeni, d günü, left arşivin kalan günü.
   Aynı sahayı ikinci bir şirket, imzalı izin ya da olağan istasyon alamaz (cultureFirmBody ↔ structPlacementIssue). Fetih şirketi devretmez.
   İnşaat ortak RemoteConstruction sırasındadır: görev 'firm' = u taşır; bedel yalnız cultureFirmStart'ta bir kez ödenir. */
const CULTURE_FIRM={k:'maden',n:'Şirket Madeni',ico:'⛏',base:'maden_ist',prod:'Mineral',fees:[20,40,60],cuts:[20,30],years:[5,10],archive:8,keep:360,renew:360,worth:7,cost:.6};   /* cost (geçici, KALİTE.4B ölçümü): yeni şirketin inşaat bedeli olağan istasyonun %60'ı; başlamış işin bedeli kayıtta durur */
const CULTURE_FIRM_STATES=['İnşaat bekliyor','İnşaatta','Kuruldu','Arşiv'];
const CULTURE_FIRM_HALT={el:'Sistem el değiştirdi: yeni sahibinden yeni izin gerekli',bos:'Sistemin sahibi yok: izin askıda',savas:'Savaş: izin askıda',ambargo:'Ambargo ya da ticaret yasağı: izin askıda'};
const CULTURE_FIRM_END={iptal:'Yatırımcı kapattı',sure:'İzin süresi doldu',el:'Sistem el değiştirdi; inşaat başlamadan izin düştü',saha:'Saha yok oldu',taraf:'İzni veren devlet yok oldu',elenme:'Yatırımcı elendi'};
const CULTURE_FIRM_IDLE='Malın senin; ana stoğuna yalnız konvoy varınca girer.';
const CULTURE_FIRM_RUN='Ay sonunda ev sahibi imzalı Mineral payını ana stoğuna alır; kalan ürün tesisin kendi deposunda birikir ve gerçek konvoyla limanına taşınır.';
const CULTURE_FIRM_WORK={scale:6000,month:60,energy:2,capacity:21,kind:'maden4a'};
const cultureFirmPhysical=(sys,w)=>{const p=sys.planets[w.b];return cultureFirmBodyKind(p)&&!p.col&&!p.hab;};
const cultureFirmGross=()=>STRUCTS[CULTURE_FIRM.base].g.min;
const cultureFirmCapacity=()=>CULTURE_FIRM_WORK.capacity*CULTURE_FIRM_WORK.scale;
/* Sahadaki mal: serbest stok + yükleme bekleyen rezerv; ikisi birlikte depoyu doldurur */
const cultureFirmOnSite=w=>(w.prod?.stock||0)+(w.sv?.r?.v||0);
const cultureFirmRoom=w=>cultureFirmCapacity()-cultureFirmOnSite(w);
/* Yatırımcının henüz teslim ya da kayıp yazılmamış malı: kaydı budanmaz */
const cultureFirmHeld=w=>cultureFirmOnSite(w)+(w.sv?.air||0);
const cultureFirmUnit=()=>cultureFirmGross()*CULTURE_FIRM_WORK.scale/CULTURE_FIRM_WORK.month;
const cultureFirmCut=(e,w)=>G.sys[w.s].owner===e.id?0:w.r;
const cultureFirmYield=cut=>cultureFirmUnit()*(100-cut)/100;
const cultureFirmNumber=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:3});
const cultureFirmText=n=>cultureFirmNumber.format(n/CULTURE_FIRM_WORK.scale);

/* Geçerli her yarım gün bir kez sayılır (kuruluş aralığı, askı, çatışma ve dolu depo sayılmaz); sayılan süre ay kapanışında, ya da ruhsat o an
   yenilenir / dolar / kapatılırsa hemen, bir kez işlenir (cultureFirmSettle). Ay sonunda süren askı önceki geçerli günleri silmez.
   Sistem el değiştirdiyse ya da saha yok olduysa eski ruhsatın işlenmemiş süresi düşer. */
function cultureFirmWork(e,w,now,dt){
 const p=w.prod;
 if(now<=0||p&&p.tick>=now)return;
 const previous=cultureTick0(G.day-dt);
 if(previous>=now)return;
 const room=cultureFirmRoom(w);
 const sys=G.sys[w.s],allowed=!w.h&&!sys.cr&&!cultureOff(sys,CULTURE_FIRM.base);
 if(!allowed||room<cultureFirmYield(cultureFirmCut(e,w))){
  if(p&&Math.floor((now-1)/60)===p.period)p.tick=now;
  return;
 }
 const period=Math.floor((now-1)/CULTURE_FIRM_WORK.month),host=G.sys[w.s].owner,license=w.i??w.u;
 const start=period*CULTURE_FIRM_WORK.month;
 const work=now-Math.max(start,previous,p?.tick??start);
 if(work<=0)return;
 if(!p){if(w.k===CULTURE_FIRM.k)w.k=CULTURE_FIRM_WORK.kind;w.prod={stock:0,tick:now,period,host,license,work};return;}
 if(p.period===period&&p.host===host&&p.license===license){p.tick=now;p.work+=work;return;}
 Object.assign(p,{tick:now,period,host,license,work});
}
function cultureFirmMonth(e,w){if(w.prod?.period===Math.floor(G.day/30)-1)cultureFirmSettle(e,w);}
function cultureFirmSettle(e,w){
 const p=w.prod;
 if(w.st!==2||!p?.work)return;
 const work=p.work,period=p.period,sys=G.sys[w.s];p.work=0;
 if(!cultureFirmPhysical(sys,w)||p.host!==sys.owner||p.license!==(w.i??w.u))return;
 const cut=cultureFirmCut(e,w),unit=cultureFirmYield(cut),E=CULTURE_FIRM_WORK.energy/CULTURE_FIRM_WORK.month;
 const ticks=Math.max(0,Math.min(work,Math.floor(cultureFirmRoom(w)/unit),Math.floor(stockAvailable(e,'ene')/E)));
 if(!ticks)return;
 const gross=ticks*cultureFirmUnit(),local=ticks*unit,share=gross-local,energy=ticks*E;
 const id=[w.u,period,p.license,w.rev||0].join(':'),host=share?G.emps[p.host]:null;
 const last={id,period,license:p.license,rev:w.rev||0,host:p.host,gross,share,local,ticks,energy};
 const apply=()=>{e.res.ene-=energy;if(host)host.res.min=(host.res.min||0)+share/CULTURE_FIRM_WORK.scale;p.stock+=local;p.last=last;p.total=(p.total||0)+local;};
 if(typeof EconomyLedger==='undefined'){apply();return;}
 const ledger=EconomyLedger,link={system:w.s,soz:[e.id,p.license,...(w.rev?[w.rev]:[])]};
 const parties=host?[e,host]:[e];
 const up=ledger.stack.at(-1);ledger.sync(up?.label,up?.kind,up?.link,null,parties);   /* önceki farklar kendi işleminin adıyla */
 apply();
 ledger.sync('Şirket üretimi · '+id,'company',link,null,parties);
 ledger.event(e.id,{label:'Şirket deposuna üretim',kind:'company',changes:{},link,
  note:'Makbuz '+id+' · brüt '+cultureFirmText(gross)+' Mineral · ev sahibi '+cultureFirmText(share)+' · yerel depo +'+cultureFirmText(local)+' Mineral'});
}
function cultureFirmProdIssue(w,x){
 const p=w.prod,v=w.sv;
 if(w.k===CULTURE_FIRM_SHIP.kind){if(!cultureFirmShipValid(w,x))return false;if(p===undefined)return w.st===2&&!v.no;}
 else if(v!==undefined)return false;
 else if(w.k===CULTURE_FIRM.k)return p===undefined;
 const held=v?.r?.v||0,sent=held+(v?.air||0)+(v?.del||0);
 if(w.k!==CULTURE_FIRM_WORK.kind&&w.k!==CULTURE_FIRM_SHIP.kind||!p||Object.keys(p).some(k=>!['stock','tick','period','host','license','work','last','total','lost'].includes(k))||w.st<2||!x.int(p.stock)||p.stock+held>cultureFirmCapacity()||
    !x.int(p.tick)||p.tick>x.tick||!x.int(p.period)||Math.floor((p.tick-1)/60)!==p.period||
    !x.int(p.host)||p.host>=x.emps||!x.int(p.license)||p.license<w.u||p.license>(w.i??w.u)||
    !x.int(p.work)||p.work>p.tick-p.period*60||w.st===3&&p.work!==0||
    p.lost!==undefined&&(!x.int(p.lost)||p.lost<=0||!v&&(p.lost>cultureFirmCapacity()||p.stock!==0||w.st!==3)))return false;
 const r=p.last;
 if(r===undefined)return p.stock===0&&!sent&&p.lost===undefined&&p.total===undefined;
 return !!r&&Object.keys(r).length===10&&x.int(r.period)&&r.period<=p.period&&x.int(r.license)&&r.license>=w.u&&r.license<=(w.i??w.u)&&
  x.int(r.rev)&&r.rev<=CULTURE_REVS&&x.int(r.host)&&r.host<x.emps&&x.int(r.ticks)&&r.ticks>0&&r.ticks<=60&&
  r.id===[w.u,r.period,r.license,r.rev].join(':')&&
  r.gross===r.ticks*cultureFirmUnit()&&[0,20,30].some(cut=>r.local===r.ticks*cultureFirmYield(cut))&&
  r.share===r.gross-r.local&&r.energy===r.ticks*(CULTURE_FIRM_WORK.energy/60)&&x.int(p.total)&&p.total===p.stock+sent+(p.lost||0)&&p.total>=r.local&&(!!v||p.total<=cultureFirmCapacity());
}
function cultureFirmLoss(e,w,why){
 const p=w.prod;cultureFirmRelease(w);
 if(!p?.stock)return;
 const n=p.stock;p.lost=(p.lost||0)+n;p.stock=0;
 if(typeof EconomyLedger!=='undefined')EconomyLedger.event(e.id,{label:'Şirket stoku kaybı',kind:'company',changes:{},
  link:{system:w.s,soz:[e.id,w.i??w.u]},note:CULTURE_FIRM_END[why]+' · '+cultureFirmText(n)+' Mineral'});
}
function cultureFirmStatus(e,w){
 if(w.st!==2)return '';
 if(w.h)return CULTURE_FIRM_HALT[w.h];
 const sys=G.sys[w.s];
 if(!cultureFirmPhysical(sys,w))return 'Saha yok';
 if(sys.cr>0||cultureOff(sys,CULTURE_FIRM.base))return 'Çatışma, abluka ya da saha kesintisi';
 if(cultureFirmRoom(w)<cultureFirmYield(cultureFirmCut(e,w)))return 'Yerel depo dolu';
 if(stockAvailable(e,'ene')<CULTURE_FIRM_WORK.energy/60)return 'Bakım için Enerji yok';
 return '';
}

const cultureFirmBodyKind=p=>!!p&&!p.shattered&&STRUCTS[CULTURE_FIRM.base].on.includes(PLANETS[p.t]?.k);
const cultureFirms=(e,all)=>{const l=cultureOps(e,'sirket');return all?l:l.length?l.filter(w=>w.st<3):l;};
const cultureFirm=(e,u)=>cultureFirms(e).find(w=>w.u===u);
/* Sahadaki açık şirket/izin. Dünya, oyun günü veya izin değişirse yeniden oluşturulur. Misafir yalnız kendi aynasını indeksler. */
let cultureFirmSites=null;
function cultureFirmInvalidate(){cultureFirmSites=null;}
function cultureFirmAt(sid,b){
 if(!cultureOn())return null;
 if(cultureMirror()){
  const w=cultureFirmMine(G.p,sid,b),r=G.p?.mpFirms?.find(x=>x.s===sid&&x.b===b);
  return w?{by:G.p.id,u:w.u}:r?{by:r.by,u:r.u}:null;
 }
 if(cultureFirmSites?.world!==G.emps||cultureFirmSites.day!==G.day){
  const sites=new Map();
  for(const e of G.emps)if(e.culture?.ops)for(const w of e.culture.ops)if(w.t==='sirket'&&w.st<3)sites.set(w.s+':'+w.b,{by:e.id,u:w.u});
  cultureFirmSites={world:G.emps,day:G.day,sites};
 }
 return cultureFirmSites.sites.get(sid+':'+b)||null;
}
/* Olağan istasyon için uygun cisim kaldı mı (structPlacementIssue) */
/* Parçalanmış cisim boş saha sayılmaz: şirketin tuttuğu son sağlam sahaya ikinci tesis kurulamaz. Şirketsiz sistemde olağan kural aynen. */
function cultureFirmFull(sys){
 if(!cultureOn())return false;let firm=false,open=false;
 sys.planets.forEach((p,i)=>{if(cultureFirmBodyKind(p)){if(cultureFirmAt(sys.id,i))firm=true;else open=true;}});return firm&&!open;
}
/* Saha boş mu: ne koloni / habitat, ne şirket; olağan istasyon kuruluysa ya da inşaattaysa sistemdeki uygun cisimlerden biri onundur */
function cultureFirmBody(sys,b){
 const p=sys?.planets[b],K=CULTURE_FIRM.base;
 if(!cultureFirmBodyKind(p))return 'Saha asteroit kuşağı ya da gaz / buz devi olmalı';
 if(p.col||p.owner>=0||p.hab)return 'Sahada koloni ya da habitat var';
 if(cultureFirmAt(sys.id,b))return 'Saha başka bir şirket izninde';
 if((sys.built?.[K]!==undefined||sys.work?.some(w=>w.key===K))&&!sys.planets.some((x,i)=>i!==b&&cultureFirmBodyKind(x)&&!cultureFirmAt(sys.id,i)))return 'Sahada olağan '+STRUCTS[K].n+' var';
 return cultureMirror()||!G.emps.some(e=>e.culture?.work?.some(w=>w.s===sys.id&&w.p===b))?null:'Sahada habitat projesi sürüyor';
}
const cultureFirmPlace=(s,b)=>G.sys[s].name+' · '+(G.sys[s].planets[b]?.name||'saha '+(b+1));
/* İzin neden işlemiyor; boşsa açık. Kendi sisteminde izin gerekmez. */
function cultureFirmHalt(e,w){
 const s=G.sys[w.s];if(s.owner===e.id)return '';if(s.owner!==w.e)return s.owner<0?'bos':'el';
 const g=Commerce.pairBlock(e,G.emps[w.e],true)?.[0];return !g?'':g==='atWar'?'savas':'ambargo';
}
/* Kuruluş (c yok) ya da kendi sahandaki açık şirketin yeni izni (c = şirket no) */
const cultureFirmMine=(e,s,b)=>cultureFirms(e).find(w=>w.s===s&&w.b===b);
const cultureFirmNew=(e,w)=>w.e!==G.sys[w.s].owner||w.left<=CULTURE_FIRM.renew;
function cultureFirmDeal(e,s,b){
 const y=G.sys[s],o=G.emps[y?.owner],f=y&&cultureFirmMine(e,s,b);
 if(!y||!y.surv.includes(e.id))return 'Taradığın bir sistem seç';
 if(y.owner<0)return 'Sahipsiz sistemde izin verecek devlet yok';
 if(y.owner===e.id)return 'Kendi sisteminde izin gerekmez; olağan istasyon kur';
 if(!cultureKnows(e,y.owner))return 'Sistemin sahibini tanımıyorsun';
 if(f)return cultureFirmNew(e,f)?null:'Bu sahada açık iznin var; yenileme son '+CULTURE_FIRM.renew+' günde açılır';
 return cultureFirmBody(y,b)||(cultureWar(e.id,o.id)?'Sistemin sahibiyle savaştasın':null);
}
const cultureFirmTerms=w=>'izin ücreti '+w.m+' Etki (imzada bir kez, iade edilmez) · '+w.y+' yıl · ayni Mineral payı %'+w.r;
const cultureFirmSay=w=>cultureFirmPlace(w.s,w.b)+' · '+(w.c===undefined?'':'izin yenileme · ')+CULTURE_FIRM.n+' · '+cultureFirmTerms(w);
/* Ev sahibi, ilk doluma kadar (liman ulaşılabiliyorsa taşınan üretim boyunca) alabileceği ayni payı ihtiyatla indirger. Yerli istasyon fırsatı ve kesinti riski ayrı. */
function cultureFirmWorth(e,o,w){
 if(!((o.rel[e.id]||0)>=0&&trustOf(o,e.id)>embargoThreshold(o)))return false;
 return aiWithPreservedPowerCache(()=>{const sys=G.sys[w.s],existing=w.c===undefined?null:cultureFirm(e,w.c),share=w.r/100;
  const validSite=sys?.owner===o.id&&cultureFirmBodyKind(sys.planets[w.b]);
  const chance=!validSite||sys.cr>0?0:(o.rel[e.id]||0)>=50 ? .8 : .5;
  /* Ayrı depo ev sahibine kapalı. Yenilemede boş yer varsayılmaz; yeni tesiste katalog süresi kullanılır. */
  const space=existing?.st===2?0:CULTURE_FIRM_WORK.capacity;
  const works=existing?.st===2?0:STRUCTS[CULTURE_FIRM.base].ay;
  const months=Math.max(0,w.y*12-works)*chance;
  /* KALİTE.4B: ulaşılan bir liman varsa depo dolmakla kalmaz; hattın taşıdığı kadar üretim ve pay sürer (rota riski payıyla) */
  const line=validSite?cultureFirmLine(e,w.s,true):null;
  const gain=Math.max(Math.min(cultureFirmGross()*months,space/(1-share)),line?Math.min(cultureFirmGross(),line.v/(1-share))*months*CULTURE_FIRM_SHIP.reach:0)*share;
  const otherSite=validSite&&sys.planets.some((p,b)=>b!==w.b&&cultureFirmBodyKind(p)&&!p.col&&!cultureFirmAt(sys.id,b));
  const opportunity=CULTURE_FIRM.worth*w.y*(otherSite ? .75 : 1.25);
  const v=evalOffer(o,cultureOffer(e,o,[{t:'res',r:'etk',v:w.m}], [{t:'res',r:'min',v:Math.max(1,opportunity-gain)}]));return !v.hardLock&&v.net>0;});
}
cultureTable('sirket_izin',{terms:['m','r','y'],tx:'own',deny:true,panel:true,n:'Şirket İzni',node:'ET2',days:60,cost:{},quiet:true,none:'Açık başvurun yok',
 d:'Yabancı bir sistemdeki asteroit kuşağına ya da gaz devine Şirket Madeni kurmak için sahibinden izin iste. Başvuru Ekonomi → Şirketler ekranından ya da sistem panelinden yapılır.',
 groups:e=>cultureOps(e,'sirket_izin').map(w=>['',[w.s,w.b]]),opts:()=>CULTURE_FIRM.years.flatMap(y=>CULTURE_FIRM.cuts.flatMap(r=>CULTURE_FIRM.fees.map(m=>[m+' Etki · %'+r+' pay · '+y+' yıl',[m,r,y]]))),
 parties:(e,[s])=>[G.sys[s].owner],
 rec(e,[s,b,m,r,y]){const f=cultureFirmMine(e,s,b);return {s,b,m,r,y,...(f?{c:f.u}:{})};},
 v:(w,x)=>w.p.length===1&&x.planet(w.s,w.b)&&CULTURE_FIRM.fees.includes(w.m)&&CULTURE_FIRM.cuts.includes(w.r)&&CULTURE_FIRM.years.includes(w.y)&&(w.c===undefined||x.int(w.c)),
 say:(e,w)=>cultureFirmSay(w),
 ask:(e,w)=>cultureFirmSay(w)+'. Sistem senin kalır, tesis '+e.name+' devletinin olur. Geçiş ya da filo hakkı vermez. '+CULTURE_FIRM_RUN,
 why:(e,[s,b,m,r,y])=>cultureFirmDeal(e,s,b)||(CULTURE_FIRM.fees.includes(m)&&CULTURE_FIRM.cuts.includes(r)&&CULTURE_FIRM.years.includes(y)?null:'Geçerli bir ücret, pay ve süre seç')||
  (cultureOps(e,'sirket_izin').some(w=>w.s===s&&w.b===b)?'Bu saha için başvurun açık; şartını değiştirebilirsin':null),
 host:(e,[s])=>Commerce.pairGate(e,G.emps[G.sys[s].owner],true),
 lost(e,w){const o=G.sys[w.s].owner,f=w.c!==undefined&&cultureFirm(e,w.c);return o!==w.p[0]?'Sistem el değiştirdi.':w.c!==undefined?f&&f.s===w.s&&f.b===w.b?Commerce.pairGate(e,G.emps[o],true)||'':'Yenilenecek şirket artık yok.':cultureFirmBody(G.sys[w.s],w.b)||Commerce.pairGate(e,G.emps[o],true)||'';},
 pays:(e,w)=>[{from:e.id,to:w.p[0],r:'etk',v:w.m}],
 agree:cultureFirmWorth,
 sign(e,w){
  const f=w.c!==undefined&&cultureFirm(e,w.c),t={e:w.p[0],r:w.r,left:w.y*360,...(w.rev?{rev:w.rev}:{})};
  if(f){cultureFirmSettle(e,f);if(f.prod)f.prod.work=0;Object.assign(f,t,{m:f.m+w.m,i:w.u});if(!w.rev)delete f.rev;delete f.h;return null;}
  cultureOpAdd(e,{t:'sirket',u:w.u,s:w.s,b:w.b,k:CULTURE_FIRM.k,st:0,m:w.m,...t});return null;}});
/* Kart sistemi açar; uzak insana mp-core'un cultureNote sarmalayıcısı bildirir */
function cultureFirmNote(o,e,w,title,sub){ if(cultureAlive(o)&&cultureHuman(o))cultureNote(o,'sirket:'+e.id+':'+w.s+':'+w.u+':'+Math.floor(G.day),title,sub); }
const cultureFirmBoth=(e,w,title,sub)=>{for(const o of new Set([e,G.emps[w.e]]))cultureFirmNote(o,e,w,title,o===e?sub:'Yatırımcı: '+e.name+'. '+sub);};
/* Kapanış: hak düşer, ödenmiş ücret ve bedel geri gelmez (kayıp arşivde durur), saha boşalır */
function cultureFirmClose(e,w,why){
 const was=w.st;cultureFirmInvalidate();if(why==='iptal'||why==='sure')cultureFirmSettle(e,w);if(w.prod)w.prod.work=0;if(why==='saha'||why==='elenme')cultureFirmLoss(e,w,why);w.st=3;w.w=why;w.d=Math.floor(G.day);w.left=CULTURE_FIRM.keep;delete w.h;delete w.tot;delete w.kal;
 RemoteConstruction.firmDrop(e,w.u,CULTURE_FIRM_END[why]);
 const old=cultureFirms(e,true).filter(x=>x.st===3&&!cultureFirmHeld(x));for(const x of old.slice(0,Math.max(0,old.length-CULTURE_FIRM.archive)))cultureOpEnd(e,x);
 cultureFirmBoth(e,w,'Şirket kapandı: '+cultureFirmPlace(w.s,w.b),CULTURE_FIRM_END[why]+'. '+(was===2?'Tesis söküldü; ':was===1?'Yarım inşaat bırakıldı; ':'')+'ödenen izin ücreti ve bedel geri gelmez.'+(w.prod?.stock||w.sv?.r?' '+cultureFirmText(cultureFirmOnSite(w))+' Mineral sahada donmuş depoda; geçerli yükleme izniyle taşınır.':''));
}
CULTURE_JOBS.sirket={n:'Şirket',node:'ET2',
 v:(w,x)=>x.int(w.u)&&x.emp(w.e)&&x.planet(w.s,w.b)&&cultureFirmProdIssue(w,x)&&[0,1,2,3].includes(w.st)&&x.int(w.m)&&w.m>0&&CULTURE_FIRM.cuts.includes(w.r)&&x.num(w.left)&&
  (w.i===undefined||x.int(w.i))&&(w.rev===undefined||x.int(w.rev)&&w.rev>0&&w.rev<=CULTURE_REVS)&&(w.h===undefined||w.st<3&&Object.hasOwn(CULTURE_FIRM_HALT,w.h))&&
  (w.st===1)===(w.tot!==undefined)&&(w.st===1?x.num(w.tot,3600)&&w.tot>0&&x.num(w.kal,w.tot)&&w.kal>0:w.kal===undefined)&&
  (w.c===undefined?w.st===0||w.st===3:w.st>0&&!!w.c&&typeof w.c==='object'&&Object.entries(w.c).every(([r,v])=>Object.hasOwn(RES,r)&&x.num(v)))&&
  (w.st===3?Object.hasOwn(CULTURE_FIRM_END,w.w)&&x.int(w.d):w.w===undefined&&w.d===undefined),
 month:cultureFirmMonth,
 free(e,w){if(w.st<3)cultureFirmNote(G.emps[w.e],e,w,'Şirket kapandı: '+cultureFirmPlace(w.s,w.b),e.name+' yok oldu; saha boşaldı.');},
 tick(e,w,dt){
  if(w.st===3&&cultureFirmHeld(w)){if(!cultureFirmBodyKind(G.sys[w.s].planets[w.b]))cultureFirmLoss(e,w,'saha');else cultureFirmShipTick(e,w);return;}
  if(w.st===3||G.sys[w.s].owner!==e.id)w.left-=dt;   /* saha kendi toprağındaysa izin süresi işlemez */
  if(w.st===3){if(w.left<=1e-9)cultureOpEnd(e,w);return;}
  const sys=G.sys[w.s],h=cultureFirmHalt(e,w);
  if(!cultureFirmPhysical(sys,w)){cultureFirmClose(e,w,'saha');return;}
  if(w.st===0&&(h==='el'||h==='bos'||G.sys[w.s].owner===e.id)){cultureFirmClose(e,w,cultureAlive(G.emps[w.e])?'el':'taraf');return;}   /* eski izin yeni egemende geçmez */
  if(w.left<=1e-9){cultureFirmClose(e,w,'sure');return;}
  if(h!==(w.h||'')){
   if(h){w.h=h;RemoteConstruction.firmPause(e,w.u,CULTURE_FIRM_HALT[h]);}else delete w.h;
   cultureFirmBoth(e,w,(h?'Şirket askıda: ':'Şirket izni yeniden açık: ')+cultureFirmPlace(w.s,w.b),h?CULTURE_FIRM_HALT[h]+'.':CULTURE_FIRM_STATES[w.st]+'.');}
  if(w.st===2){cultureFirmWork(e,w,cultureTick0(),dt);cultureFirmShipTick(e,w);return;}
  if(w.st!==1||h||G.sys[w.s].cr>0)return;
  if((w.kal-=dt)>1e-9)return;
  w.st=2;delete w.tot;delete w.kal;RemoteConstruction.firmDone(e,w.u);
  cultureFirmBoth(e,w,CULTURE_FIRM.n+' kuruldu: '+cultureFirmPlace(w.s,w.b),CULTURE_FIRM_RUN);}};
/* İnşaat kapısı ve başlangıcı: RemoteConstruction 'firm' görevinde structPlacementIssue / startStruct yerine bunları çağırır */
function cultureFirmBuildIssue(e,u){
 const w=cultureFirm(e,u);if(!w)return 'Şirket izni artık yok';if(w.st)return w.st===1?'İnşaat sürüyor':'Tesis zaten kuruldu';
 const h=cultureMirror()?w.h:cultureFirmHalt(e,w);return h?CULTURE_FIRM_HALT[h]:G.sys[w.s].cr>0?'Yörüngede çatışma sürüyor':null;
}
const cultureFirmCost=e=>Object.fromEntries(Object.entries(structCost(e,CULTURE_FIRM.base)).map(([r,n])=>[r,Math.round(n*CULTURE_FIRM.cost)])),cultureFirmDays=e=>Math.max(1,Math.round(STRUCTS[CULTURE_FIRM.base].ay*30/(1+(e.mods.buildMul||0))));
function cultureFirmStart(e,u,f){
 const w=cultureFirm(e,u);if(cultureFirmBuildIssue(e,u)||f.sys!==w.s||f.mv||f.combat||f.building!==undefined)return false;
 const sh=f.ships.find(x=>x.c==='ins'&&x.busy===undefined),cost=cultureProjectCost(cultureFirmCost(e),f);if(!sh||missingStock(e,cost))return false;
 cultureAs(e,w,()=>culturePay(e,cost,CULTURE_FIRM.n+' inşaatı',w.s));cultureModuleUse(f);
 w.c=cost;w.st=1;w.tot=w.kal=cultureFirmDays(e);sh.busy=w.s;f.building=w.s;return true;
}
CULTURE_OPS.sirket_kur={n:'Şirket Madeni Kur',did:'İnşaat işi verildi',node:null,cost:{},
 why(e,[u]){return cultureFirmBuildIssue(e,u)||(RemoteConstruction.firmTask(e,u)?'Bu tesisin inşaat işi zaten var':null);},
 host(e,[u]){const w=cultureFirm(e,u),q=RemoteConstruction.autoPick(e,w.s,CULTURE_FIRM.base,{queue:true,firm:u});return q.ok?null:q.why;},
 run(e,[u]){const w=cultureFirm(e,u),r=RemoteConstruction.autoOrder(e,w.s,CULTURE_FIRM.base,{queue:true,firm:u});return !r.ok?'İş verilemedi: '+r.why:r.queued?CULTURE_FIRM.n+' sıraya alındı: '+r.task.why:CULTURE_FIRM.n+': gemi atandı'+(r.eta>0?', ~'+Math.ceil(r.eta)+' gün':'');}};
CULTURE_OPS.sirket_kapat={n:'Şirketi Kapat',did:'Şirket kapandı',node:null,cost:{},why:(e,[u])=>cultureFirm(e,u)?null:'Açık şirket yok',run(e,[u]){const w=cultureFirm(e,u);cultureAs(e,w,()=>cultureFirmClose(e,w,'iptal'));}};
/* e'nin gördüğü yabancı şirketler. Ev sahibi (ya da izni vermiş devlet) bütün kaydı görür; üçüncü devlet yalnız gördüğü sistemdeki inşaatı ve tesisi:
   izin, ücret, pay, süre ve inşaat işi ona gitmez. sees(sistem no) o devletin görünürlüğüdür. */
function cultureFirmRows(e,sees){
 if(!cultureOn()||!e)return CULTURE_NONE;if(cultureMirror())return e.mpFirms||CULTURE_NONE;
 const out=[];
 for(const x of G.emps)if(x!==e)for(const w of cultureFirms(x)){
  if(w.e===e.id){
   const last=w.prod?.last;
   out.push({by:x.id,u:w.u,s:w.s,b:w.b,k:CULTURE_FIRM.k,st:w.st,m:w.m,r:w.r,end:Math.round((G.day+w.left)*100)/100,
    ...(w.h?{h:w.h}:{}),...(last?.host===e.id&&last.share?{receipt:{id:last.id,period:last.period,share:last.share}}:{}),...cultureFirmHostLoad(e,w)});
  }else if(w.st&&(G.sys[w.s].owner===e.id||sees(w.s)&&G.sys[w.s].surv.includes(e.id)))out.push({by:cultureKnows(e,x.id)?x.id:-1,s:w.s,b:w.b,k:CULTURE_FIRM.k,st:w.st});}
 for(const x of G.emps)if(x!==e)for(const w of cultureOps(x,'sirket'))if(w.st===3&&w.sv?.z?.e===e.id&&w.sv.z.end>G.day&&cultureFirmHeld(w))   /* kapanmış şirketin deposuna verilen izin; stok gitmez */
  out.push({by:x.id,u:w.u,s:w.s,b:w.b,k:CULTURE_FIRM.k,st:3,...cultureFirmHostLoad(e,w)});
 return out.sort((a,b)=>a.s-b.s||a.b-b.b);
}
const cultureFirmHostLoad=(e,w)=>{const z=w.sv?.z;return z?.e===e.id&&z.end>G.day?{yuk:{m:z.m,a:z.a,end:Math.round(z.end*100)/100}}:{};};
/* ═══ KÜLTÜR-V3-KALİTE.4B — şirket sevkiyatı ═══
   Depodaki mal ana stoğa yalnız gerçek Commerce konvoyuyla ulaşır: rezerv → yükleme → teslim üç ayrı işlemdir, hepsi 1/6.000 Mineral tam sayıdır.
     prod.total = prod.stock + sv.r.v + sv.air + sv.del + prod.lost   ve   prod.stock + sv.r.v ≤ depo.
   sv (yalnız kullanılınca doğar; kaydın türü 'maden4b' olur, önceki sürüm açıkça reddeder):
     t varış limanı · oto 1 / 0 otomatik sevkiyat · por portal tercihi · no son sevk no · r yükleme bekleyen rezerv {n,v,d,o} · air yoldaki · del teslim edilen ·
     son son teslim makbuzu {n,v,d,t} · why / at bekleme nedeni ve sonraki deneme günü ·
     z yükleme izni {u,rev,e,t,a,m,d,end,p,n}: izin no, şart no, veren devlet, liman, 30 günlük miktar, ücret, ilk / son gün, içinde bulunulan 30 günlük dilim ve yüklenen.
   İzin yalnız bu şirketin kendi Minerali ve yazılı liman içindir; liman, transit, portal, filo ya da başka yükleme hakkı vermez. Kendi toprağında ve sahipsiz
   sistemde izin gerekmez; açık şirkette ev sahibinin aynı sistemdeki limanında geçerli hak da yeter. Donmuş depo o günkü sahibin imzalı iznini ister. */
const CULTURE_FIRM_SHIP={kind:'maden4b',fees:[5,10,20],years:[2,5,10],quotas:[7,14,21],retry:10,renew:180,ports:4,risk:.15,frozen:.35,reach:.75};
const CULTURE_FIRM_WAIT={az:'Depoda taşınacak mal yok',hedef:'Varış limanı seçilmedi',izin:'Yükleme izni yok',bitti:'Yükleme izninin süresi doldu',el:'Sistem el değiştirdi: yeni sahibinden yükleme izni gerekli',
 savas:'Savaş: sahadan yükleme kapalı',ambargo:'Ambargo ya da ticaret yasağı: sahadan yükleme kapalı',saha:'Sahada çatışma, abluka ya da kesinti var',liman:'Varış limanı kapalı',baskin:'Hat baskın nedeniyle kapalı',
 rota:'Açık rota yok: bildiğin hatta en çok '+TRADE_HOP_LIMIT+' atlamada bir kullanabileceğin liman gerekli',hacim:'Hattın 30 günlük taşıma hacmi dolu',kota:'İznin 30 günlük miktarı dolu',sinir:'Yoldaki konvoy sınırı dolu',iptal:'Sevkiyat iptal edildi'};
const cultureFirmUnits=n=>Math.round(n*CULTURE_FIRM_WORK.scale);
const cultureFirmAny=(e,u)=>cultureOps(e,'sirket').find(w=>w.u===u);
/* Sevkiyat yapabilen kayıt: kurulu tesis ya da malı kalan donmuş depo */
const cultureFirmShips=w=>!!w&&(w.st===2||w.st===3&&cultureFirmHeld(w)>0);
function cultureFirmSv(w){ if(!w.sv){w.sv={};w.k=CULTURE_FIRM_SHIP.kind;}return w.sv; }
function cultureFirmRelease(w){ const r=w.sv?.r;if(!r)return 0;w.prod.stock+=r.v;delete w.sv.r;return r.v; }
/* Malı sahadan alma hakkı: k (neden yeterli) ya da why (neden kapalı) */
function cultureFirmRight(e,w){
 const s=G.sys[w.s],z=w.sv?.z;if(s.owner===e.id)return {k:'own'};if(s.owner<0)return {k:'bos'};
 const o=G.emps[s.owner],g=Commerce.pairBlock(e,o,true)?.[0];if(g)return {why:g==='atWar'?'savas':'ambargo'};
 if(z&&z.e===s.owner&&z.end>G.day)return {k:'izin',z};
 if(w.st===2&&w.e===s.owner&&Commerce.port(o,w.s)&&Commerce.portRight(o,e))return {k:'liman'};
 return {why:z?z.e===s.owner?'bitti':'el':'izin'};
}
const cultureFirmSpan=z=>Math.floor((G.day-z.d)/30);
const cultureFirmQuota=z=>z?z.a*CULTURE_FIRM_WORK.scale-(z.p===cultureFirmSpan(z)?z.n:0):Infinity;
const cultureFirmPort=(w,q)=>q.z?q.z.t:w.sv?.t;
/* Otomatik parti: depoda bir aylık üretimlik yer kalınca; hat ya da izin daha azını taşıyorsa o kadar */
function cultureFirmBatch(e,w,t,z){ return Math.min(cultureFirmCapacity()-cultureFirmYield(cultureFirmCut(e,w))*CULTURE_FIRM_WORK.month,Math.floor(Commerce.volume(e,w.s,t))*CULTURE_FIRM_WORK.scale,z?z.a*CULTURE_FIRM_WORK.scale:Infinity); }
function cultureFirmRoute(e,s,t,n,por){
 if(s===t)return Commerce.port(e,s)?[s]:null;const o={volume:n,portal:por};
 return Commerce.route(e,e,s,t,{...o,avoidObserved:true})||Commerce.route(e,e,s,t,o);
}
/* v alt birim bugün yüklenebilir mi; yetki, saha, liman, konvoy sınırı, hat, miktar ve rota. Rezerv kurulurken ve yüklemede aynı kapı geçer. */
function cultureFirmGate(e,w,v){
 const s=G.sys[w.s],q=cultureFirmRight(e,w),t=cultureFirmPort(w,q);if(q.why)return q.why;if(t===undefined)return 'hedef';
 if(s.cr>0||cultureOff(s,CULTURE_FIRM.base))return 'saha';if(!Commerce.port(e,t)||G.sys[t].cr>0)return 'liman';
 if(Commerce.liveCount()>=Commerce.maxConvoys)return 'sinir';if(cultureFirmQuota(q.z)<v)return 'kota';
 const n=v/CULTURE_FIRM_WORK.scale;if(Commerce.lineUsed(e,w.s,t)+n>Commerce.volume(e,w.s,t)+1e-7)return 'hacim';
 if(G.raids?.[Commerce.key(w.s,t)]>G.day)return 'baskin';
 const route=cultureFirmRoute(e,w.s,t,n,w.sv?.por);return route?{t,route,z:q.z}:'rota';
}
/* Bugün gönderilebilecek miktar: serbest stok, hattın ve iznin kalan 30 günlük payı. Sığmayan kısım depoda kalır. */
function cultureFirmPlan(e,w,auto){
 const no=why=>({ok:false,why}),stock=w.prod?.stock||0,q=cultureFirmRight(e,w),t=cultureFirmPort(w,q);if(!stock)return no('az');if(q.why)return no(q.why);if(t===undefined)return no('hedef');
 const line=Math.max(0,Math.floor((Commerce.volume(e,w.s,t)-Commerce.lineUsed(e,w.s,t))*CULTURE_FIRM_WORK.scale+1e-4)),quota=cultureFirmQuota(q.z),v=Math.min(stock,line,quota);
 if(v<Math.min(stock,auto?cultureFirmBatch(e,w,t,q.z):CULTURE_FIRM_WORK.scale))return no(quota<line?'kota':'hacim');
 const g=cultureFirmGate(e,w,v);return typeof g==='string'?no(g):{ok:true,v,t:g.t,route:g.route};
}
function cultureFirmReserve(e,w,auto){
 const q=cultureFirmPlan(e,w,auto);if(!q.ok)return q.why;const s=cultureFirmSv(w);
 s.no=(s.no||0)+1;w.prod.stock-=q.v;s.r={n:s.no,v:q.v,d:Math.floor(G.day),...(auto?{o:1}:{})};if(s.t===undefined)s.t=q.t;delete s.why;delete s.at;return null;
}
function cultureFirmEvent(e,w,label,note,convoy){
 if(typeof EconomyLedger!=='undefined')EconomyLedger.event(e.id,{label,kind:'company',changes:{},link:{system:w.s,...(convoy===undefined?{}:{convoy}),soz:[e.id,w.i??w.u]},note});
}
const cultureFirmSlip=(w,n)=>'Sevk '+w.u+':'+n;
/* Bekleme nedeni kartta durur; yalnız hak kapanınca bir kez bildirilir */
function cultureFirmWaits(e,w,why){
 const s=cultureFirmSv(w),old=s.why;s.why=why;s.at=Math.floor(G.day)+CULTURE_FIRM_SHIP.retry;
 if(why!==old&&['bitti','el','liman','rota'].includes(why))cultureFirmNote(e,e,w,'Şirket sevkiyatı bekliyor: '+cultureFirmPlace(w.s,w.b),CULTURE_FIRM_WAIT[why]+'.');
}
/* Rezerv kurulduktan en erken bir gün sonra: kapı yeniden geçilir, mal depodan bir kez çıkar. Geçemezse rezerv depoya döner. */
function cultureFirmLoad(e,w){
 const s=w.sv,r=s.r,g=cultureFirmGate(e,w,r.v);if(typeof g==='string'){cultureFirmRelease(w);cultureFirmWaits(e,w,g);return false;}
 const c=Commerce.firmDispatch(e,{source:w.s,target:g.t,route:g.route,firma:[w.u,r.n],load:r.v/CULTURE_FIRM_WORK.scale,por:s.por});
 if(g.z){const p=cultureFirmSpan(g.z);if(g.z.p!==p){g.z.p=p;g.z.n=0;}g.z.n+=r.v;}
 s.air=(s.air||0)+r.v;delete s.r;
 cultureFirmEvent(e,w,'Şirket deposundan konvoya yükleme',cultureFirmSlip(w,r.n)+' · '+cultureFirmText(r.v)+' Mineral · varış '+G.sys[g.t].name,c.id);return true;
}
function cultureFirmShipTick(e,w){
 const s=w.sv;if(!s)return;if(s.r){if(G.day>=s.r.d+1)cultureFirmLoad(e,w);return;}
 const stock=w.prod?.stock;if(!s.oto||!stock||G.day<(s.at||0))return;
 if(w.st===2){const q=cultureFirmRight(e,w),t=cultureFirmPort(w,q);if(stock<(t===undefined?cultureFirmCapacity()/2:cultureFirmBatch(e,w,t,q.z)))return;}
 const why=cultureFirmReserve(e,w,true);if(why)cultureFirmWaits(e,w,why);
}
/* Commerce kancaları: yağma ve son. Konvoy geçmişi budansa da toplamlar ve son makbuz kayıtta kalır. */
function cultureFirmLoot(v){
 const n=Math.floor(cultureFirmUnits(v.amount)*.4),e=G.emps[v.e],w=cultureFirmAny(e,v.firma[0]);
 if(w?.sv&&n){w.sv.air-=n;if(!w.sv.air)delete w.sv.air;w.prod.lost=(w.prod.lost||0)+n;cultureFirmNote(e,e,w,'Şirket konvoyu yağmalandı: '+cultureFirmPlace(w.s,w.b),cultureFirmText(n)+' Mineral kaybedildi.');}
 return n/CULTURE_FIRM_WORK.scale;
}
function cultureFirmConvoyEnd(v,amount,status,reason){
 const e=G.emps[v.e],w=cultureFirmAny(e,v.firma[0]),s=w?.sv,n=cultureFirmUnits(amount);if(!s)return;
 if(n){s.air-=n;if(!s.air)delete s.air;}
 if(status==='delivered'){s.del=(s.del||0)+n;s.son={n:v.firma[1],v:n,d:Math.floor(G.day),t:v.target};cultureFirmEvent(e,w,'Şirket yükü ana stoğa girdi',cultureFirmSlip(w,v.firma[1])+' · +'+cultureFirmText(n)+' Mineral',v.id);return;}
 if(n)w.prod.lost=(w.prod.lost||0)+n;cultureFirmNote(e,e,w,'Şirket yükü kayboldu: '+cultureFirmPlace(w.s,w.b),cultureFirmText(n)+' Mineral · '+reason);
}
function cultureFirmShipValid(w,x){
 const s=w.sv,z=s?.z,r=s?.r,l=s?.son,N=CULTURE_FIRM_SHIP,pos=v=>x.int(v)&&v>0,opt=(v,f)=>v===undefined||f(v),no=s?.no||0;
 return !!s&&typeof s==='object'&&!Array.isArray(s)&&w.st>1&&Object.keys(s).every(k=>['t','oto','por','no','r','air','del','son','why','at','z'].includes(k))&&
  opt(s.t,x.sys)&&opt(s.oto,v=>v===0||v===1)&&opt(s.por,v=>v===true)&&opt(s.no,pos)&&opt(s.air,pos)&&opt(s.del,pos)&&opt(s.why,v=>Object.hasOwn(CULTURE_FIRM_WAIT,v))&&opt(s.at,x.int)&&
  (no>0||!s.air&&!s.del&&!l&&!r)&&!!s.del===!!l&&
  opt(r,r=>!!r&&r.n===no&&pos(r.v)&&x.int(r.d)&&opt(r.o,v=>v===1))&&opt(l,l=>!!l&&pos(l.n)&&l.n<=no&&pos(l.v)&&l.v<=s.del&&x.int(l.d)&&x.sys(l.t))&&
  opt(z,z=>!!z&&x.int(z.u)&&z.u>w.u&&opt(z.rev,v=>pos(v)&&v<=CULTURE_REVS)&&x.int(z.e)&&z.e<x.emps&&x.sys(z.t)&&N.quotas.includes(z.a)&&N.fees.includes(z.m)&&x.num(z.d)&&x.num(z.end)&&z.end>z.d&&z.end-z.d<=3600&&
   (z.p===undefined)===(z.n===undefined)&&opt(z.p,x.int)&&opt(z.n,v=>pos(v)&&v<=z.a*CULTURE_FIRM_WORK.scale));
}
function cultureFirmConvoyValid(v){
 const f=v.firma,n=v.loaded*CULTURE_FIRM_WORK.scale;
 return cultureOn()&&Array.isArray(f)&&f.length===2&&f.every(Number.isSafeInteger)&&f[0]>=0&&f[1]>0&&v.contract===0&&v.e===v.to&&v.r==='min'&&n>=1-1e-6&&n<=cultureFirmCapacity()+1e-6&&Math.abs(n-Math.round(n))<1e-6&&
  ['once','imt','borsa','dim','extended','fuel'].every(k=>v[k]===undefined);
}
/* Yoldaki yük iki kayıtta aynı olmalı: şirketin air toplamı = süren konvoylarının yükü; sevk numarası bir kez kullanılır */
function cultureFirmCargoIssue(st){
 const sum=new Map(),seen=new Set();
 for(const v of st.convoys)if(v.firma){
  const e=G.emps[v.e],w=cultureFirmAny(e,v.firma[0]),key=v.e+':'+v.firma[0],id=key+':'+v.firma[1];if(seen.has(id))return true;seen.add(id);
  if(w&&(v.firma[1]>(w.sv?.no||0)||w.sv.r?.n===v.firma[1]||w.s!==v.source))return true;
  if(Commerce.terminal(v)||e.dead)continue;if(!w)return true;sum.set(key,(sum.get(key)||0)+cultureFirmUnits(v.amount));
 }
 if(!cultureOn())return seen.size>0;
 for(const e of G.emps)if(!e.dead&&e.culture?.ops)for(const w of e.culture.ops)if(w.t==='sirket'&&(w.sv?.air||0)!==(sum.get(e.id+':'+w.u)||0))return true;
 return false;
}
/* Sisteme en yakın kendi limanların: bugünkü rota, süre ve hat hacmi (salt okuma). Ekran için 10 günde bir yenilenir. */
let _cultureFirmPorts=null;
function cultureFirmPorts(e,s,fresh){
 const own=cultureMirror()&&e.mpFirmPorts?.[s];if(own)return own;
 const at=Math.floor(G.day/10),key=e.id+':'+s;if(_cultureFirmPorts?.w!==G.emps||_cultureFirmPorts.at!==at)_cultureFirmPorts={w:G.emps,at,m:new Map()};
 const old=!fresh&&_cultureFirmPorts.m.get(key);if(old)return old;
 const H=G.sys[s],l=Commerce.terminals(e).filter(t=>Commerce.port(e,t)).sort((a,b)=>dist(H,G.sys[a])-dist(H,G.sys[b])||a-b).slice(0,CULTURE_FIRM_SHIP.ports).map(t=>{
  const v=Math.floor(Commerce.volume(e,s,t)),path=v>0?aiWithPreservedPowerCache(()=>cultureFirmRoute(e,s,t,1)):null;   /* görünüm: motorun güç önbelleği (Save8) ısınmaz */
 return {t,v,days:path?Math.ceil(Commerce.prepareDays+Commerce.pathDays(e,path)):null,hops:path?path.length-1:null};});
 l.sort((a,b)=>(a.days??1e9)-(b.days??1e9)||a.t-b.t);_cultureFirmPorts.m.set(key,l);return l;
}
const cultureFirmLine=(e,s,fresh)=>cultureFirmPorts(e,s,fresh).find(p=>p.days!==null)||null;
/* Kartın sevkiyat durumu; misafirde host'un hesabı okunur (mpFirmShip) */
function cultureFirmShipState(e,w){
 const m=cultureMirror()&&e.mpFirmShip?.[w.u];if(m)return {k:m[0],why:m[1],wait:m[2]};
 const q=cultureFirmRight(e,w),t=cultureFirmPort(w,q),s=w.sv||{},y=G.sys[w.s];
 const why=q.why||(t===undefined?'hedef':y.cr>0||cultureOff(y,CULTURE_FIRM.base)?'saha':!Commerce.port(e,t)||G.sys[t].cr>0?'liman':'');
 return {k:q.k||'',why,wait:!s.r&&s.at>G.day&&s.why||''};   /* why: hak / saha / liman kapalı · wait: son denemenin nedeni; elle gönderim yine denenebilir */
}
/* ---- yükleme izni ---- */
const cultureFirmLoadTerms=w=>'izin ücreti '+w.m+' Etki (imzada bir kez) · 30 günde en çok '+w.a+' Mineral · '+w.y+' yıl';
const cultureFirmPortName=(o,t)=>Commerce.known(o,G.sys[t])?G.sys[t].name:'yatırımcının kendi limanı';
function cultureFirmLoadIssue(e,[c,h,m,a,y]){
 const w=cultureFirmAny(e,c),N=CULTURE_FIRM_SHIP,s=w&&G.sys[w.s],z=w?.sv?.z;
 if(!cultureFirmShips(w))return 'Kurulu tesis ya da mal kalan donmuş depo yok';
 if(s.owner===e.id)return 'Kendi toprağında yükleme izni gerekmez';if(s.owner<0)return 'Sahipsiz sistemde izin verecek devlet yok; yükleme serbest';
 if(!cultureKnows(e,s.owner))return 'Sistemin sahibini tanımıyorsun';if(cultureWar(e.id,s.owner))return 'Sistemin sahibiyle savaştasın';
 if(!Number.isInteger(h)||!G.sys[h]||!Commerce.port(e,h))return 'Varış için çalışan bir limanını seç';
 if(!N.fees.includes(m)||!N.quotas.includes(a)||!N.years.includes(y))return 'Geçerli bir ücret, miktar ve süre seç';
 if(z&&z.e===s.owner&&z.t===h&&z.a>=a&&z.end-G.day>N.renew)return 'Bu liman için iznin sürüyor; yenileme son '+N.renew+' günde açılır';
 if(!cultureMirror()&&cultureFirmRight(e,w).k==='liman')return 'Bu sistemdeki liman hakkın yeter; ayrı izin gerekmez';
 return cultureOps(e,'sirket_yukleme').some(x=>x.c===c)?'Bu saha için yükleme başvurun açık; şartını değiştirebilirsin':null;
}
/* Ev sahibi: taşınabildiği sürece süren pay artı ücret; karşısında sahasından çıkan malın payı (risk) durur; payı bitmiş donmuş depoda bu pay büyüktür (frozen). Yatırımcının deposunu bilmez, en çoğunu varsayar. */
function cultureFirmLoadWorth(e,o,w){
 if(!((o.rel[e.id]||0)>=0&&trustOf(o,e.id)>embargoThreshold(o)))return false;
 return aiWithPreservedPowerCache(()=>{
  const f=cultureFirmAny(e,w.c),s=G.sys[w.s],N=CULTURE_FIRM_SHIP;if(!cultureFirmShips(f)||s.owner!==o.id)return false;
  const cap=CULTURE_FIRM_WORK.capacity,cut=f.r/100,live=f.st===2&&f.e===o.id,line=cultureFirmPorts(e,w.s,true).find(p=>p.t===w.h),reach=line?.days?1:.25;
  const chance=(s.cr>0?0:(o.rel[e.id]||0)>=50 ? .8 : .5)*reach,months=live?Math.min(w.y*12,f.left/30)*chance:0;
  const flow=live?Math.min(cultureFirmGross()*(1-cut),w.a,line?.v||0):0,out=cap+flow*months;
  const gain=live?Math.max(0,flow*months-cap)*cut/(1-cut):0;
  const v=evalOffer(o,cultureOffer(e,o,[{t:'res',r:'etk',v:w.m}],[{t:'res',r:'min',v:Math.max(1,out*(live?N.risk:N.frozen)-gain)}]));return !v.hardLock&&v.net>0;});
}
cultureTable('sirket_yukleme',{terms:['m','a','y'],tx:'own',deny:true,panel:true,n:'Şirket Yükleme İzni',node:'ET2',days:60,cost:{},quiet:true,none:'Açık başvurun yok',
 d:'Yabancı bir sistemdeki tesisinin ya da donmuş deponun Mineralini kendi limanına taşımak için sistemin sahibinden izin iste. Başvuru Şirketler ekranındaki tesis kartından yapılır.',
 groups:e=>cultureOps(e,'sirket_yukleme').map(w=>['',[w.c,w.h]]),opts:()=>CULTURE_FIRM_SHIP.years.flatMap(y=>CULTURE_FIRM_SHIP.quotas.flatMap(a=>CULTURE_FIRM_SHIP.fees.map(m=>[m+' Etki · '+a+' / 30 gün · '+y+' yıl',[m,a,y]]))),
 parties:(e,[c])=>[G.sys[cultureFirmAny(e,c).s].owner],
 rec:(e,[c,h,m,a,y])=>({c,s:cultureFirmAny(e,c).s,h,m,a,y}),
 v:(w,x)=>w.p.length===1&&x.int(w.c)&&w.s!==undefined&&x.sys(w.h)&&CULTURE_FIRM_SHIP.fees.includes(w.m)&&CULTURE_FIRM_SHIP.quotas.includes(w.a)&&CULTURE_FIRM_SHIP.years.includes(w.y),
 say:(e,w)=>G.sys[w.s].name+' → '+G.sys[w.h].name+' · '+cultureFirmLoadTerms(w),
 ask:(e,w,o)=>G.sys[w.s].name+' sahasından yalnız '+e.name+' şirketinin kendi Minerali yüklenir, varış: '+cultureFirmPortName(o,w.h)+' · '+cultureFirmLoadTerms(w)+'. Liman, geçiş ya da filo hakkı vermez; yük olağan ticaret konvoyuyla gider.',
 why:cultureFirmLoadIssue,
 host:(e,[c])=>Commerce.pairGate(e,G.emps[G.sys[cultureFirmAny(e,c).s].owner],true),
 lost(e,w){const f=cultureFirmAny(e,w.c),o=G.sys[w.s].owner;return !cultureFirmShips(f)?'Taşınacak mal ya da tesis kalmadı.':o!==w.p[0]?'Sistem el değiştirdi.':!Commerce.port(e,w.h)?'Varış limanı kapandı.':Commerce.pairGate(e,G.emps[o],true)||'';},
 pays:(e,w)=>[{from:e.id,to:w.p[0],r:'etk',v:w.m}],
 agree:cultureFirmLoadWorth,
 sign(e,w){
  const f=cultureFirmAny(e,w.c);cultureFirmRelease(f);const s=cultureFirmSv(f),old=s.z;
  const used=old&&old.e===w.p[0]&&old.p===cultureFirmSpan(old)?Math.min(old.n,w.a*CULTURE_FIRM_WORK.scale):0;   /* yenileme dolmuş 30 günlük payı sıfırlamaz */
  s.z={u:w.u,...(w.rev?{rev:w.rev}:{}),e:w.p[0],t:w.h,a:w.a,m:w.m,d:G.day,end:G.day+w.y*360,...(used?{p:0,n:used}:{})};s.t=w.h;if(s.oto===undefined)s.oto=1;delete s.why;delete s.at;return null;}});
/* ---- emirler: insan ve AI için aynı; hedef devlet kimliği taşımaz ---- */
const cultureFirmShipsWhy=(e,u)=>cultureFirmShips(cultureFirmAny(e,u))?null:'Kurulu tesis ya da mal kalan donmuş depo yok';
CULTURE_OPS.sirket_sevkiyat={n:'Sevkiyat Ayarı',did:'Sevkiyat ayarlandı',node:null,cost:{},   /* [şirket no, varış limanı, otomatik 0 / 1] */
 why(e,[u,t,oto]){const w=cultureFirmAny(e,u),no=cultureFirmShipsWhy(e,u);if(no)return no;if(![0,1].includes(oto))return 'Otomatik ya da elle sevkiyat seç';
  if(!Number.isInteger(t)||!G.sys[t]||!Commerce.port(e,t))return 'Varış için çalışan bir limanını seç';
  const z=w.sv?.z;if(z&&z.e===G.sys[w.s].owner&&z.end>G.day&&z.t!==t)return 'Yükleme iznin '+G.sys[z.t].name+' limanı için; başka liman yeni izin ister';
  return w.sv?.t===t&&(w.sv.oto||0)===oto&&w.sv.oto!==undefined?'Ayar zaten böyle':null;},
 run(e,[u,t,oto]){const w=cultureFirmAny(e,u),s=cultureFirmSv(w);if(s.r&&(s.t!==t||!oto&&s.r.o))cultureFirmRelease(w);s.t=t;s.oto=oto;delete s.why;delete s.at;}};
CULTURE_OPS.sirket_gonder={n:'Şimdi Gönder',did:'Sevkiyat hazırlanıyor',node:null,cost:{},
 why(e,[u]){const w=cultureFirmAny(e,u);return cultureFirmShipsWhy(e,u)||(w.sv?.r?'Bir sevkiyat zaten hazırlanıyor':!w.prod?.stock?CULTURE_FIRM_WAIT.az:null);},
 host(e,[u]){const q=cultureFirmPlan(e,cultureFirmAny(e,u));return q.ok?null:CULTURE_FIRM_WAIT[q.why];},
 run(e,[u]){const w=cultureFirmAny(e,u);cultureFirmReserve(e,w);return cultureFirmText(w.sv.r.v)+' Mineral ayrıldı; '+G.sys[cultureFirmPort(w,cultureFirmRight(e,w))].name+' için yükleniyor';}};
CULTURE_OPS.sirket_sevk_iptal={n:'Sevkiyatı İptal Et',did:'Ayrılan mal depoya döndü',node:null,cost:{},
 why(e,[u]){const w=cultureFirmAny(e,u);return !w?'Şirket yok':w.sv?.r?null:w.sv?.air?'Yük yola çıktı; geri çağrılamaz':'Bekleyen sevkiyat yok';},
 run(e,[u]){const w=cultureFirmAny(e,u);cultureFirmRelease(w);w.sv.why='iptal';w.sv.at=Math.floor(G.day)+CULTURE_FIRM_SHIP.retry;}};
CULTURE_OPS.sirket_portal={n:'Portal Tercihi',did:'Portal tercihi değişti',node:null,cost:{},
 why(e,[u,on]){const w=cultureFirmAny(e,u);return cultureFirmShipsWhy(e,u)||(![0,1].includes(on)?'Geçersiz tercih':on&&!culturePortals().length?'Açık portal yok':(w.sv?.por===true)===!!on?'Tercih zaten böyle':null);},
 run(e,[u,on]){const s=cultureFirmSv(cultureFirmAny(e,u));if(on)s.por=true;else delete s.por;}};
CULTURE_OPS.sirket_hepsi={n:'Bütün Tesislerde Otomatik Sevkiyat',did:'Bütün tesislerin sevkiyatı ayarlandı',node:null,cost:{},   /* yalnız limanı seçilmiş tesisler */
 why:(e,[on])=>![0,1].includes(on)?'Geçersiz tercih':cultureOps(e,'sirket').some(w=>cultureFirmShips(w)&&w.sv?.t!==undefined&&(w.sv.oto||0)!==on)?null:'Değişecek tesis yok',
 run(e,[on]){for(const w of cultureOps(e,'sirket'))if(cultureFirmShips(w)&&w.sv?.t!==undefined&&(w.sv.oto||0)!==on){if(!on&&w.sv.r?.o)cultureFirmRelease(w);w.sv.oto=on;delete w.sv.why;delete w.sv.at;}}};
/* END KÜLTÜR-V3-KALİTE.4B */

/* ═══ KÜLTÜR-V3-BOYUTSAL.2 (BB4) — kalıcı portal ═══
   G.portals = [{id,a,b,d}]: sahipsiz, kapanmaz, iki yönlü; a<b, id = sıra (silinmediği için sabit), d = açılış günü. Liste yalnız ilk portalda yazılır.
   sys.lanes, yıldız kapıları, warp ve boyutsal sevkiyat bu listeyi okumaz: otomatik rota, konvoy, ikmal ve AI portal kullanmaz (P3).
   Hazırlık açanın culture.ops kaydıdır {t:'portal',f:filo,s:giriş,y:çıkış,left}; geçiş filonun tek bacağıdır f.mv.portal = id (1 gün). */
const CULTURE_PORTAL={days:45,ship:'por'};
const culturePortals=()=>G.portals||CULTURE_NONE;
const culturePortalPair=(a,b)=>culturePortals().find(p=>p.a===a&&p.b===b||p.a===b&&p.b===a);
const culturePortalAt=sid=>culturePortals().filter(p=>p.a===sid||p.b===sid);
const culturePortalExit=(p,sid)=>p.a===sid?p.b:p.a;
const culturePortalShip=f=>!!f&&f.ships.some(s=>s.c===CULTURE_PORTAL.ship&&s.busy===undefined);
const culturePortalJob=f=>f&&G.emps[f.e]?.culture?.ops?cultureOps(G.emps[f.e],'portal').find(w=>w.f===f.id):undefined;
function culturePortalYardIssue(e){ return !cultureWarpHas(e,'warp')?'Önce Warp Drive araştırılmalı':!cultureSites(e,'nav_merkez').length?'Çalışan Navigasyon Merkezi yok':''; }
/* Misafir yalnız gördüğü sistemin güncel sahibini bilir; gerisine host karar verir. */
const culturePortalClosed=(e,s)=>(!cultureMirror()||pVis(s))&&!canEnter(e,s);
/* Süren hazırlıklar: herkese açık uyarı yalnız iki uç ve kalan gündür; açan devlet ve gemi yazılmaz. */
function culturePortalPreps(){
 if(!cultureOn())return CULTURE_NONE;
 if(cultureMirror())return G.p?.mpPortalPrep||CULTURE_NONE;
 const out=[];for(const e of G.emps)if(!e.dead&&e.culture?.ops)for(const w of e.culture.ops)if(w.t==='portal'&&cultureFleet(e,w.f))out.push([w.s,w.y,Math.ceil(w.left)]);
 return out;
}
const culturePortalName=(e,id)=>G.sys[id]?.seen.includes(e.id)?G.sys[id].name:'Bilinmeyen sistem';
function culturePortalTell(e,w,title,sub){
 for(const id of new Set([e.id,G.sys[w.s].owner,G.sys[w.y].owner])){const o=G.emps[id];if(o&&!o.dead)cultureNote(o,'culture-portal:'+o.id+':BB4:'+title.slice(0,8)+':'+w.s+':'+w.y+':'+Math.floor(G.day),title+': '+culturePortalName(o,w.s)+' ↔ '+culturePortalName(o,w.y),sub);}
}
CULTURE_JOBS.portal={n:'Portal hazırlığı',node:'BB4',v:(w,x)=>x.int(w.f)&&x.sys(w.s)&&x.sys(w.y)&&w.s!==w.y&&w.left>0&&w.left<=CULTURE_PORTAL.days,
 lost(e,w){const f=cultureFleet(e,w.f);
  return !culturePortalShip(f)?'Portal Gemisi filodan ayrıldı ya da yok edildi.':f.sys!==w.s||f.mv||f.path.length?'Filo giriş sisteminden ayrıldı. Gemi duruyor.':
   culturePortalPair(w.s,w.y)?'Bu iki sistem arasında başka bir portal açıldı. Gemi duruyor.':!canEnter(e,G.sys[w.s])||!canEnter(e,G.sys[w.y])?'İki uçtan birine geçiş iznin kalmadı. Gemi duruyor.':null;},
 wait:(e,w)=>cultureFleet(e,w.f).combat>0||G.sys[w.s].cr>0,
 done(e,w){const f=cultureFleet(e,w.f),list=G.portals||(G.portals=[]);
  list.push({id:list.length+1,a:Math.min(w.s,w.y),b:Math.max(w.s,w.y),d:Math.floor(G.day)});
  if(f.ships.length===1)fleetLost(f,'portal');f.ships.splice(f.ships.findIndex(s=>s.c===CULTURE_PORTAL.ship&&s.busy===undefined),1);if(!f.ships.length)G.fleets=G.fleets.filter(x=>x!==f);
  culturePortalTell(e,w,'Portal açıldı','Portal kalıcıdır ve bütün devletler kullanabilir.');
  if(typeof GalacticNews!=='undefined')GalacticNews.emit({category:'territory',scope:'public',empires:[],key:'portal:'+list.length,important:true,title:'Kalıcı portal açıldı',text:'İki sistem arasında kalıcı bir portal açıldı. İki ucu haritada görünür ve bütün devletler kullanabilir.'});},
 text:(e,w)=>'Portal hazırlığı: '+G.sys[w.s].name+' ↔ '+G.sys[w.y].name+' · '+Math.ceil(w.left)+' gün'};
/* Filo bulunduğu sistemde boşta mı: hazırlık ve geçiş aynı kapıyı kullanır */
function culturePortalIdle(e,f){
 return !f||f.e!==e.id?'Kendi filonu seç':f.mv||f.sys<0?'Filo yolda':f.combat||f.retreating||G.sys[f.sys].cr>0?'Filo çatışma bölgesinde':
  !cultureIdle(f)||f.surv>0||f.ord||hasShipment(f)||f.ships.some(s=>s.busy!==undefined)?'Filonun süren bir işi var':culturePortalJob(f)?'Filo portal hazırlığında':null;
}
function culturePortalIssue(e,f,to){
 const s=G.sys[to],why=culturePortalIdle(e,f);
 return why||(!culturePortalShip(f)?'Filoda Boyutsal Portal Gemisi yok':!s||to===f.sys?'Çıkış için başka bir sistem seç':!s.seen.includes(e.id)?'Çıkış, bildiğin bir sistem olmalı':
  culturePortalPair(f.sys,to)?'Bu iki sistem arasında zaten portal var':culturePortalClosed(e,G.sys[f.sys])?G.sys[f.sys].name+' sahibinden geçiş iznin yok':culturePortalClosed(e,s)?s.name+' sahibinden geçiş iznin yok':null);
}
CULTURE_OPS.portal_ac={n:'Portal Aç',did:'Portal hazırlığı başladı',d:'Gemi 45 gün yerinde kalır, sonra harcanır. Ek bedel yok.',node:'BB4',adds:true,none:'Haritada Portal Gemisini seç; sağ paneldeki Portal Aç ile çıkışı işaretle',
 groups:()=>[],why:(e,[id,to])=>culturePortalIssue(e,cultureFleet(e,id),to),
 run(e,[id,to]){const f=cultureFleet(e,id),w=cultureOpAdd(e,{t:'portal',f:id,s:f.sys,y:to,left:CULTURE_PORTAL.days});cancelExploration(f);pauseFleetDefense(f);culturePortalTell(e,w,'Portal hazırlanıyor',CULTURE_PORTAL.days+' gün sonra iki sistem arasında kalıcı portal açılacak.');}};
CULTURE_OPS.portal_iptal={n:'Hazırlığı İptal Et',did:'Portal hazırlığı iptal edildi',why:(e,[id])=>culturePortalJob(cultureFleet(e,id))?null:'Süren portal hazırlığı yok',
 run(e,[id]){const w=culturePortalJob(cultureFleet(e,id));cultureOpEnd(e,w);culturePortalTell(e,w,'Portal hazırlığı durdu','Portal açılmadı.');}};
/* Geçiş hakkı kültür istemez; silahlı filo olağan sınır kuralına uyar. Çıkışta geri sekme yok: filo olağan varışla iner. */
CULTURE_OPS.portal_gec={n:'Portal Geçişi',did:'Filo portala girdi',
 why(e,[id,pid]){const f=cultureFleet(e,id),p=culturePortals()[pid-1],why=culturePortalIdle(e,f);
  return why||(!p||p.a!==f.sys&&p.b!==f.sys?'Filo bu portalın ucunda değil':fleetNeedsPass(f)&&culturePortalClosed(e,G.sys[culturePortalExit(p,f.sys)])?'Çıkış sisteminin sahibinden geçiş iznin yok':null);},
 run(e,[id,pid]){const f=cultureFleet(e,id),to=culturePortalExit(culturePortals()[pid-1],f.sys);
  cancelExploration(f);delete f.stalled;delete f._stallSaid;delete f.jointPlan;delete f.jointHoldUntil;pauseFleetDefense(f);if(typeof RemoteConstruction!=='undefined')RemoteConstruction.manual(f);
  f.path=[to];f.mv={from:f.sys,to,t:0,portal:pid};f.sys=-1;   /* emir anında yolda: duraklatılmış oyunda da bölünemez, birleştirilemez */
  if(sensorShareActive(G.p,e))refreshSharedVision();}};
/* ═══ KÜLTÜR-V3-BOYUTSAL.3 B — portal rota kenarı ═══
   Yalnız f.usePortals===true olan filonun rotası portal kenarı görür; alan yoksa hiçbir yol bulucu, önbellek (TRADE_PATHS dahil) ve hareket kodu portala bakmaz.
   Kenar sys.lanes'e yazılmaz: iki yönlü, 1 gün. findPath uzunlukla çalıştığı için bedeli filonun 1 günde aldığı yoldur; findPath sezgisiz Dijkstra'dır, uzağa kısa kenar en iyi yolu bozmaz.
   Eşit maliyette önce bulunan (önce hat, sonra küçük portal id) kalır. İzin ve açıklık kalkış anında yeniden denetlenir. */
let _portalEnds={list:null,n:0,map:null};
function culturePortalEnds(){   /* sistem → çıkış listesi; liste yalnız büyür, yüklemede nesnesi değişir */
 const P=culturePortals();
 if(_portalEnds.list!==P||_portalEnds.n!==P.length){const map=new Map();for(const p of P)for(const [s,x] of [[p.a,p.b],[p.b,p.a]]){const l=map.get(s);if(l)l.push(x);else map.set(s,[x]);}_portalEnds={list:P,n:P.length,map};}
 return _portalEnds.map;
}
/* Oyuncunun filosunda tercih alanı, AI devletinde (vahşi ve kriz tarafı hariç) politika: rota yalnız daha kısa sürüyorsa portaldan geçer; AI için kayıt alanı yazılmaz. */
const culturePortalUser=f=>{if(!f||!culturePortals().length)return false;if(f.usePortals===true)return true;const e=G.emps[f.e];return !!e&&!!e.ai&&!e.wild&&!e.crisisSide;};
const culturePortalPace=f=>Math.max(.001,fleetSpeed({...f,sys:-1,mv:null}));
/* u→v bacağı portaldan mı geçilir: hat da varsa kısa süren kullanılır (yol bulucuyla aynı ölçü) */
function culturePortalLeg(f,u,v,pace){
 const p=culturePortalUser(f)?culturePortalPair(u,v):null,e=p&&empOf(f);
 if(!p||hasUsableGate(e,G.sys[u])&&hasUsableGate(e,G.sys[v]))return null;
 return !G.sys[u].lanes.includes(v)||dist(G.sys[u],G.sys[v])*relayLegFactor(e,u,v,false)>(pace||culturePortalPace(f))?p:null;
}
/* Gösterim: rotanın bacakları (hat / kapı / warp / portal) ve tahmini gün; ardışık hat bacakları birleşir */
function fleetRouteLegs(f){
 const e=empOf(f),out=[],path=f.path.slice(),mv=f.mv;let u=mv?mv.from:f.sys;
 if(mv&&path[0]!==mv.to)path.unshift(mv.to);
 path.forEach((v,i)=>{const cur=i===0&&mv?mv:null,gate=cur?!!cur.gate:hasUsableGate(e,G.sys[u])&&hasUsableGate(e,G.sys[v]);
  const k=cur?.warp?'warp':(cur?cur.portal:culturePortalLeg(f,u,v))?'portal':gate?'kapi':'hat';let days=cur?.warp||1;
  if(k==='hat'||k==='kapi'){const leg={from:u,to:v,gate};days=(gate?.1:Math.max(.1,dist(G.sys[u],G.sys[v])))/Math.max(.001,Math.min(fleetSpeed({...f,sys:u,mv:null},leg),fleetSpeed({...f,sys:v,mv:null},leg)));}
  if(cur)days*=1-cur.t;
  const last=out.at(-1);if(last&&last.k===k&&k==='hat'){last.b=v;last.n++;last.days+=days;}else out.push({k,a:u,b:v,n:1,days});u=v;});
 return out;
}
/* Filo yolunun portal bacakları (harita çizimi) */
const culturePortalSteps=f=>!culturePortalUser(f)&&!f.mv?.portal?null:new Set(f.path.flatMap((v,i)=>{const u=i?f.path[i-1]:f.mv?f.mv.from:f.sys;return (i===0&&f.mv?f.mv.portal:culturePortalLeg(f,u,v))?[i]:[];}));
/* Tercih değişince yoldaki emir korunur: sürmekte olan bacak biter. Kapatınca kalan portal bacakları hatla değiştirilir (yol yoksa oraya kadar gider);
   açınca yalnız tek hedefli açık emir (yolu bugünkü en kısa yolla aynıysa) portallı yolla yenilenir. */
CULTURE_OPS.portal_tercih={n:'Portalları kullan',did:'Portal tercihi değişti',
 why:(e,[id,on])=>{const f=cultureFleet(e,id);return !f||f.e!==e.id?'Kendi filonu seç':on!==0&&on!==1?'Kültür komutu geçersiz':(f.usePortals===true)===!!on?'Tercih zaten böyle':null;},
 run(e,[id,on]){const f=cultureFleet(e,id),at=f.mv?f.mv.to:f.sys,head=f.mv&&f.path[0]===f.mv.to?1:0,rest=f.path.slice(head),to=rest.at(-1);
  if(on){const p0=to===undefined||hasShipment(f)||f.jointPlan!==undefined||explorationEnabled(f)?null:findPathAllowed(e,f,at,to);f.usePortals=true;
   if(p0&&p0.join()===rest.join()){const p1=findPathAllowed(e,f,at,to);if(p1)f.path=f.path.slice(0,head).concat(p1);}
   return;}
  delete f.usePortals;let u=at;const out=[];
  for(const v of rest){if(G.sys[u].lanes.includes(v)||hasUsableGate(e,G.sys[u])&&hasUsableGate(e,G.sys[v]))out.push(v);
   else{const p=findPathAllowed(e,f,u,v);if(!p){if(!e.ai)cultureNote(e,'culture-portal:'+e.id+':BB4:tercih:'+f.id+':'+Math.floor(G.day),cultureFleetName(f)+' '+G.sys[u].name+' sisteminde duracak','Portal tercihi kapatıldı ve hedefe hat üzerinden açık yol yok.');break;}out.push(...p);}
   u=v;}
  f.path=f.path.slice(0,head).concat(out);}};
/* Kayıt: liste biçimi, benzersiz çift ve yoldaki filonun gerçek portalı */
function culturePortalEnvelopeIssue(d,on){
 const P=d.portals,int=v=>Number.isSafeInteger(v)&&v>=0;
 if(P!==undefined){
  if(!on||!Array.isArray(P)||!P.length)return 'portals';
  const pairs=new Set();
  for(let i=0;i<P.length;i++){const p=P[i];
   if(!p||typeof p!=='object'||Object.keys(p).sort().join()!=='a,b,d,id'||p.id!==i+1||!int(p.a)||!int(p.b)||p.a>=p.b||p.b>=d.sys.length||!int(p.d)||p.d>d.day||pairs.has(p.a+':'+p.b))return 'portals['+i+']';
   pairs.add(p.a+':'+p.b);}
 }
 for(const f of d.fl){if(f.usePortals!==undefined&&(!on||f.usePortals!==true))return 'fl.usePortals';const m=f.mv;if(!m||m.portal===undefined)continue;
  const p=int(m.portal)?P?.[m.portal-1]:null;
  if(!p||!(m.from===p.a&&m.to===p.b||m.from===p.b&&m.to===p.a)||!(m.t>=0&&m.t<1)||m.warp!==undefined||m.gate!==undefined||f.sys!==-1)return 'fl.portal';}
 return null;
}
/* END KÜLTÜR-V3-BOYUTSAL.2 */

/* END KÜLTÜR-V3-AĞAÇLAR-3 */

/* ═══ KÜLTÜR-V3-KALİTE.5 — Galaktik Banka ═══
   Tesis ortak inşa kuyruğundadır. Sermaye ve kredi alacağı devletin tek banka kaydında tutulur.
   Fiziksel yükün seyir ve kayıp sahibi Commerce'tır. Banka askerî ya da ticari geçiş yetkisi vermez. */
const BANK_KEY='gal_banka', BANK_LIMIT={cash:1000000,ledger:1000000000,live:24,archive:32,history:24};
const BANK_MONTHS=[3,6,12,24], BANK_INTEREST=[0,5,10,15,20];
const bankInt=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const bankCargo=(r,strategic=G.cfg.strategic)=>Commerce.resources.includes(r)||strategic===true&&STRATEGIC_IDS.includes(r);
const bankPacket=r=>isStrategicResource(r)?12:100;
const bankState=e=>e?.culture?.ops?.find(w=>w.t==='banka');
const bankSelf=e=>cultureMirror()?e.mpBank:bankState(e);
const bankBalance=(b,r)=>b.cash[r]||0;
const bankCredit=(b,r,n)=>{const v=bankBalance(b,r)+n;if(v)b.cash[r]=v;else delete b.cash[r];};
const BANK_LIVE=['reserve','principal','partial','returning','active'];
const bankLive=l=>BANK_LIVE.includes(l.status);
const BANK_OWNERS=new WeakMap();
const BANK_RECEIPT=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:3});

const GalacticBank={
 owners(){
  let list=BANK_OWNERS.get(G.emps);
  if(list===undefined){list=G.emps.filter(e=>bankState(e));BANK_OWNERS.set(G.emps,list);}
  return list;
 },
 located(e,b=bankState(e)){
  const s=G.sys[b?.s];
  return !!s&&!e.dead&&s.owner===e.id&&s.built?.[BANK_KEY]===e.id;
 },
 status(e,b=bankState(e)){
  if(!b)return 'Önce Galaktik Banka kur';
  if(!this.located(e,b))return 'Tesis el değiştirdi veya artık mevcut değil';
  const s=G.sys[b.s];
  if(s.cr>0||cultureOff(s,BANK_KEY))return 'Banka çatışma, abluka veya sabotaj nedeniyle askıda';
  if(!Commerce.port(e,b.s))return 'Çıkış limanı kapalı';
  return '';
 },
 siteIssue(e,s){
  if(s.owner!==e.id||!RemoteConstruction.known(e,s))return 'Bankayı kendi keşfedilmiş sisteminde kurabilirsin';
  if(s.cr>0)return 'Yörüngede çatışma sürüyor';
  if(!Commerce.port(e,s.id))return 'Bankanın yerinde çalışan kendi ticaret limanın gerekli';
  if(this.located(e))return 'Devlet başına bir Galaktik Banka';
  if(!bankState(e)&&cultureOps(e).length>=CULTURE_OP_LIMIT)return 'Kültür işi kapasitesi dolu';
  if(G.sys.some(o=>o!==s&&o.work?.some(w=>w.key===BANK_KEY&&w.e===e.id)))return 'Başka bir sistemde banka inşa ediliyor';
  const jobs=G.construction;
  if(jobs&&[...jobs.pool||[],...Object.values(jobs.queues).flat()].some(w=>w.key===BANK_KEY&&w.empire===e.id&&w.system!==s.id))return 'Başka bir banka inşaat sırasında';
  return null;
 },
 install(e,s){
  const prior=bankState(e),n=prior?prior.site+1:1;
  if(prior)Object.assign(prior,{s:s.id,site:n,open:0,seen:[]});
  else cultureOpAdd(e,{t:'banka',s:s.id,site:n,next:1,open:0,cash:{},products:{},seen:[],loans:[],log:[]});
  BANK_OWNERS.delete(G.emps);
 },
 ledger(e,label,kind,s,fn){
  const ledger=typeof EconomyLedger==='undefined'?null:EconomyLedger;
  const parties=[e],link={system:s};
  ledger?.sync(undefined,undefined,null,null,parties);
  fn();
  ledger?.sync(label,kind,link,null,parties);
 },
 log(b,text){
  b.log.push({day:G.day,text});
  if(b.log.length>BANK_LIMIT.history)b.log.shift();
 },
 funds(e,[op,r,n]){
  const b=bankState(e);
  if(!b||![0,1].includes(op)||!bankCargo(r)||!bankInt(n,1,BANK_LIMIT.cash))return 'Geçersiz hazine işlemi';
  if(op===0){
   const why=this.status(e,b);
   if(why)return why;
   if(bankBalance(b,r)+n>BANK_LIMIT.cash)return 'Banka hazinesi sınırı';
   if(stockAvailable(e,r)<n)return 'Harcanabilir '+RES[r].n+' yetersiz';
  }else if(bankBalance(b,r)<n)return 'Serbest banka hazinesi yetersiz';
  return null;
 },
 configure(e,[r,min,max,rate,maturity,budget]){
  const b=bankState(e),why=this.status(e,b);
  if(why)return why;
  if(!bankCargo(r))return 'Bu mal fiziksel krediye uygun değil';
  if(max===0)return b.products[r]?null:'Bu mal için açık ürün yok';
  return !bankInt(min,1,bankPacket(r))||!bankInt(max,min,bankPacket(r))||!BANK_INTEREST.includes(rate)||
   !BANK_MONTHS.includes(maturity)||!bankInt(budget,max,BANK_LIMIT.cash)?'Miktar, faiz, vade veya portföy sınırı geçersiz':null;
 },
 directory(e){
  if(!cultureOn())return CULTURE_NONE;
  if(cultureMirror())return e.mpBanks||CULTURE_NONE;
  return this.owners().flatMap(o=>{
   const b=bankState(o);
   return o!==e&&cultureKnows(e,o.id)&&Commerce.identifiedPort(e,G.sys[b.s],o)&&b.open&&!this.status(o,b)?
    [{by:o.id,s:b.s,products:Object.fromEntries(Object.entries(b.products).map(([r,p])=>[r,p.slice(0,4)]))}]:[];
  });
 },
 daily(){
  if(!cultureOn()||cultureMirror())return;
  for(const e of this.owners()){
   const b=bankState(e);
   if(!this.status(e,b)){
    for(const o of cultureContacts(e)){
     if(b.seen.includes(o.id)||!Commerce.identifiedPort(o,G.sys[b.s],e))continue;
     b.seen.push(o.id);
     cultureNote(o,'bank:'+e.id+':'+b.s+':'+b.site,'Galaktik Banka · '+e.name,
      G.sys[b.s].name+' · Bankalar ve Krediler dizininde inceleyebilirsin.');
    }
   }
   this.advance?.(e,b);
  }
 },
 validAccount(b,x,d,e){
  return x.sys(b.s)&&bankInt(b.site,1,1000000)&&bankInt(b.next,1,2147483647)&&[0,1].includes(b.open)&&
   b.cash&&typeof b.cash==='object'&&!Array.isArray(b.cash)&&Object.entries(b.cash).every(([r,v])=>bankCargo(r,d.cfg.strategic)&&bankInt(v,1,BANK_LIMIT.ledger))&&
   b.products&&typeof b.products==='object'&&!Array.isArray(b.products)&&Object.entries(b.products).every(([r,p])=>bankCargo(r,d.cfg.strategic)&&
    Array.isArray(p)&&p.length===5&&bankInt(p[0],1,bankPacket(r))&&bankInt(p[1],p[0],bankPacket(r))&&BANK_INTEREST.includes(p[2])&&
    BANK_MONTHS.includes(p[3])&&bankInt(p[4],p[1],BANK_LIMIT.cash))&&
   Array.isArray(b.seen)&&new Set(b.seen).size===b.seen.length&&b.seen.every(x.emp)&&Array.isArray(b.loans)&&
   b.loans.length<=BANK_LIMIT.live+BANK_LIMIT.archive&&b.loans.filter(bankLive).length<=BANK_LIMIT.live&&
   (!b.loans.length||this.validLoans?.(b,x,d,e))&&
   Array.isArray(b.log)&&b.log.length<=BANK_LIMIT.history&&b.log.every(n=>n&&x.num(n.day,d.day)&&typeof n.text==='string'&&n.text.length<=300);
 }
};
CULTURE_JOBS.banka={n:'Galaktik Banka',node:'ET3',v:(b,x,d,e)=>GalacticBank.validAccount(b,x,d,e),
 text:(e,b)=>'Galaktik Banka · '+G.sys[b.s].name};
CULTURE_OPS.banka_kasa={n:'Banka hazinesi',node:'ET3',cost:{},
 why:(e,a)=>GalacticBank.funds(e,a),run(e,[op,r,n]){
  const b=bankState(e),sign=op===0?1:-1,label=op===0?'Banka hazinesine tahsis':'Banka hazinesinden çekiş';
  GalacticBank.ledger(e,label,'bank',b.s,()=>{e.res[r]=(e.res[r]||0)-sign*n;bankCredit(b,r,sign*n);});
  GalacticBank.log(b,label+' · '+n+' '+RES[r].n);
 }};
CULTURE_OPS.banka_urun={n:'Banka kredi ürünü',node:'ET3',cost:{},
 why:(e,a)=>GalacticBank.configure(e,a),run(e,[r,min,max,rate,maturity,budget]){
  const b=bankState(e);if(max===0)delete b.products[r];else b.products[r]=[min,max,rate,maturity,budget];
 }};
CULTURE_OPS.banka_acik={n:'Banka başvuru durumu',node:'ET3',cost:{},
 why:(e,[on])=>![0,1].includes(on)?'Geçersiz ayar':!bankState(e)?'Galaktik Banka gerekli':on?GalacticBank.status(e)||(!Object.keys(bankState(e).products).length?'Önce bir kredi ürünü belirle':null):null,
 run(e,[on]){bankState(e).open=on;}};

const bankOffer=(e,[other,direction,r,n,pay,rate,plan,port])=>({
 direction,r,n,pay,rate,plan,port,bank:direction===1?e.id:other
});
const bankMaturity=plan=>plan%100;
const bankTerms=w=>bankCargo(w.r)&&bankCargo(w.pay)&&bankInt(w.n,1,bankPacket(w.r))&&
 BANK_INTEREST.includes(w.rate)&&BANK_MONTHS.includes(bankMaturity(w.plan))&&bankInt(w.plan,3,124);
/* Özel materyalin sabit ön teklif değeri: olağan diplomasi 6 puan / standart 0,38. */
const bankPrice=r=>MARKET_BASE[r]??(6/.38);
const bankNominal=(r,n,pay)=>r===pay?n:Math.ceil(n*bankPrice(r)/bankPrice(pay)-1e-9);
const bankFormat=n=>BANK_RECEIPT.format(n);
const bankBrief=w=>{
 const p=w.nominal??bankNominal(w.r,w.n,w.pay);
 return w.n+' '+RES[w.r].n+' · sabit karşılık '+p+' '+RES[w.pay].n+' · %'+w.rate+
  ' toplam basit faiz · en çok '+(p+Math.ceil(p*w.rate/100))+' '+RES[w.pay].n+' · '+bankMaturity(w.plan)+' ay · '+
  (w.plan>=100?'3 taksit':'tek vade');
};
const bankInterestLimit=l=>Math.ceil(l.initial*l.rate/100);

Object.assign(GalacticBank,{
 parties(e,w){const other=G.emps[w.p[0]];return w.direction===1?[e,other]:[other,e];},
 loan(lender,n){return bankState(G.emps[lender])?.loans.find(l=>l.id===n);},
 exposure(b,r){
  return b.loans.reduce((sum,l)=>sum+(l.r===r&&bankLive(l)?l.n:0),0);
 },
 transport(from,to,r,n,source,target){
  const why=Commerce.pairGate(from,to,true);
  if(why)return {why};
  if(!Commerce.port(from,source)||!Commerce.port(to,target)||source===target)return {why:'Çıkış veya varış limanı geçerli değil'};
  if(G.sys[source].cr>0||G.sys[target].cr>0)return {why:'Liman aktif çatışma veya abluka altında'};
  if(n>Commerce.volume(from,source,target))return {why:Commerce.capacityText(from,source,target,n)};
  const rare=isStrategicResource(r),options={volume:n,portal:true,avoidObserved:rare};
  let route=Commerce.route(from,to,source,target,options),fuel=0;
  if(!route&&rare&&Commerce.strategicLogistics(from,to)){
   route=Commerce.route(from,to,source,target,{...options,extended:true});
   if(route)fuel=Commerce.fuel(route);
  }
  if(!route)return {why:'İzinli ve uygun kapasiteli ticaret rotası yok'};
  const days=Commerce.prepareDays+route.slice(1).reduce((sum,id,i)=>sum+
   (G.sys[route[i]].lanes.includes(id)?Math.max(1,dist(G.sys[route[i]],G.sys[id])/Commerce.speed):1),0);
  return {route,fuel,days};
 },
 issue(proposer,w,{preview=false}={}){
  const [lender,borrower]=this.parties(proposer,w);
  if(!cultureAlive(lender)||!cultureAlive(borrower)||lender===borrower||!cultureKnows(proposer,w.p[0]))return 'Tanıdığın bir devlet seç';
  if(!bankTerms(w)||!G.sys[w.port])return 'Kredi malı, tutarı, vadesi, faizi ya da limanı geçersiz';
  const bank=bankState(lender),product=bank?.products[w.r],why=this.status(lender,bank);
  if(why||!bank.open||!product)return 'Bu banka bu malda yeni krediye açık değil';
  const [min,max,rate,maturity,budget]=product;
  if(w.n<min||w.n>max||bankMaturity(w.plan)>maturity||w.direction===0&&w.rate!==rate)return 'Teklif bu ürünün yayımlanmış sınırlarına uymuyor';
  const nominal=bankNominal(w.r,w.n,w.pay);
  if(nominal+Math.ceil(nominal*w.rate/100)>bankPacket(w.pay)*(w.plan>=100?3:1))return 'Ödeme malı için daha küçük tutar veya üç taksit seç';
  if(!Commerce.identifiedPort(lender,G.sys[w.port],borrower)||!Commerce.identifiedPort(borrower,G.sys[bank.s],lender))return 'İki tarafın tanıdığı limanları seç';
  const gate=this.transport(lender,borrower,w.r,w.n,bank.s,w.port);
  if(gate.why)return gate.why;
  if(this.exposure(bank,w.r)+w.n>budget||bank.loans.length>=BANK_LIMIT.live+BANK_LIMIT.archive||bank.loans.filter(bankLive).length>=BANK_LIMIT.live||bankBalance(bank,w.r)<w.n)
   return 'Bu kredi için kullanılabilir banka bütçesi yok';
  if(preview)return null;
  const part=Math.ceil((nominal+Math.ceil(nominal*w.rate/100))/(w.plan>=100?3:1));
  return this.transport(borrower,lender,w.pay,part,w.port,bank.s).why||null;
 },
 viewPlan(e,w){
  const [lender,borrower]=this.parties(e,w),b=bankState(lender);
  const route=b&&borrower&&G.sys[w.port]&&aiWithPreservedPowerCache(()=>this.transport(lender,borrower,w.r,w.n,b.s,w.port));
  return bankBrief(w)+' · '+(b?G.sys[b.s].name+' → ':'')+(G.sys[w.port]?.name||'liman')+
   (route?.route?' · yaklaşık '+Math.ceil(route.days)+' gün · sevk yakıtı '+route.fuel+' Enerji':'')+
   ' · borç tam varışta açılır; eksik yük ayrı rıza ister.';
 },
 approve(e,recipient,w){
  if(this.issue(e,w))return false;
  const [lender,borrower]=this.parties(e,w),b=bankState(lender),p=bankNominal(w.r,w.n,w.pay),total=p+Math.ceil(p*w.rate/100);
  if(recipient===lender){
   const guide=bankNominal(w.r,w.n,w.pay),risk=clamp((lender.rel?.[borrower.id]||0)/100,.02,.25);
   return (lender.rel?.[borrower.id]||0)>=20&&
    (total*(.9+risk/3)-guide)*bankPrice(w.pay)>=0&&bankBalance(b,w.r)>=w.n*1.5;
  }
  const local=(recipient.inc?.[w.pay]||0)-Commerce.committed(recipient,w.pay);
  const available=stockAvailable(recipient,w.pay)-this.debts(recipient).filter(x=>x.loan.pay===w.pay&&x.loan.status==='active').reduce((n,x)=>n+this.due(x.loan).total,0);
  const reserve=bankPacket(w.pay)/2,alternative=Commerce.aiBalance(recipient)[w.r]?.need||0;
  return !Object.values(recipient.war||{}).some(Boolean)&&available+Math.min(0,local)*3>=total+reserve&&
   w.rate<=10&&alternative>=w.n/4;
 },
 newLoan(e,w){
  const why=aiWithPreservedPowerCache(()=>this.issue(e,w));
  if(why)return why;
  const [lender,borrower]=this.parties(e,w),b=bankState(lender);
  const l={id:b.next++,site:b.site,borrower:borrower.id,sign:[e.id,w.u,w.rev||0],source:b.s,target:w.port,
   r:w.r,n:w.n,pay:w.pay,rate:w.rate,plan:w.plan,nominal:bankNominal(w.r,w.n,w.pay),status:'reserve',signed:G.day,rev:0,
   seq:0,held:0,receipts:[],flows:{},fee:0};
  bankCredit(b,w.r,-w.n);
  this.reserve(l,'principal',w.r,w.n);
  b.loans.push(l);
  this.log(b,'Kredi '+l.id+' imzalandı · anapara yükleme bekliyor');
  this.trim(lender,b);
  return null;
 },
 reserve(l,kind,r,n){
  l.job={seq:++l.seq,kind,r,n,requested:G.day,next:G.day,why:''};
 },
 trim(e,b){
  const excess=b.loans.filter(l=>!bankLive(l)).length-BANK_LIMIT.archive;
  if(excess>0){
   let keep=excess;
   const still=new Set((G.commerce?.convoys||[]).filter(v=>v.kredi?.[0]===e.id).map(v=>v.kredi[1]));
   b.loans=b.loans.filter(l=>keep<=0||bankLive(l)||still.has(l.id)||(--keep,false));
  }
 },
 startDebt(l,n){
  l.status='active';l.delivered=G.day;l.start=(Math.floor(G.day/30)+1)*30;
  l.due=l.start+bankMaturity(l.plan)*30;l.interestEnd=l.due;l.checked=l.start;
  l.initial=Math.ceil(l.nominal*n/l.n);l.p=l.initial;l.earned=0;l.frac=0;l.paidInterest=0;l.paidPrincipal=0;
  l.reducedInterest=0;l.reducedPrincipal=0;
 },
 due(l,day=G.day){
  const at=Math.max(l.checked,Math.min(l.interestEnd,Math.floor(day)));
  const base=l.interestEnd-l.start,cap=bankInterestLimit(l);
  const raw=l.frac+(at-l.checked)*l.p*l.rate,div=base*100;
  const added=Math.min(cap-l.earned,at===l.interestEnd?Math.ceil(raw/div):Math.floor(raw/div));
  const interest=l.earned+added-l.paidInterest-l.reducedInterest;
  return {at,frac:at===l.interestEnd?0:raw%div,earned:l.earned+added,interest,total:l.p+interest};
 },
 accrue(l){
  const {at,frac,earned,interest,total}=this.due(l);
  Object.assign(l,{checked:at,frac,earned});
  return {interest,total};
 },
 settle(l,n,relief){
  const {interest,total}=this.accrue(l),i=Math.min(n,interest),p=n-i;
  if(n>total)return false;
  if(relief){l.reducedInterest+=i;l.reducedPrincipal+=p;}
  else{l.paidInterest+=i;l.paidPrincipal+=p;}
  l.p-=p;
  if(n===total){l.status=relief?'forgiven':'paid';l.closed=G.day;}
  return true;
 },
 debts(e){
  if(cultureMirror())return e.mpBankDebts||CULTURE_NONE;
  return this.owners().flatMap(o=>bankState(o).loans.filter(l=>l.borrower===e.id).map(loan=>({by:o.id,loan})));
 },
 incoming(e){
  if(cultureMirror())return e.mpBankOffers||CULTURE_NONE;
  return cultureContacts(e).flatMap(o=>cultureOps(o).flatMap(w=>{
   if(!['banka_kredi','banka_duzenle'].includes(w.t)||w.p[0]!==e.id||w.q[0])return [];
   const {direction,r,n,pay,rate,plan,port}=w;
   return [{...cultureAskRow(o,w,e),end:G.day+w.left,...(w.t==='banka_kredi'?{direction,r,n,pay,rate,plan,port}:{})}];
  }));
 },
 paymentIssue(e,[by,id,rev,n]){
  const l=this.loan(by,id);
  if(!l||e.id!==l.borrower||l.status!=='active'||l.rev!==rev)return 'Bu açık borcu güncel şartlarla yalnız borçlu öder';
  if(l.job)return 'Önceki ödeme rezervde veya yolda';
  if(!cultureAlive(G.emps[by]))return 'Alacaklı elendi';
  if(!bankInt(n,1,Math.min(this.due(l).total,bankPacket(l.pay))))return 'Ödeme tutarı kalan alacak veya tek sefer sınırını aşıyor';
  return stockAvailable(e,l.pay)<n?'Harcanabilir '+RES[l.pay].n+' yetersiz':null;
 },
 pay(e,[by,id,rev,n]){
  const l=this.loan(by,id);
  this.ledger(e,'Kredi ödeme rezervi','bank',l.target,()=>{e.res[l.pay]-=n;this.reserve(l,'pay',l.pay,n);});
 },
 record(l,j,{received=0,lost=0,back=0,why='',target}={}){
  const totals=l.flows[j.kind]||(l.flows[j.kind]={sent:0,received:0,lost:0,back:0});
  totals.sent+=j.n;totals.received+=received;totals.lost+=lost;totals.back+=back;
  l.receipts.push({seq:j.seq,kind:j.kind,r:j.r,n:j.n,requested:j.requested,
   ...(j.ship?{ship:j.ship,loaded:j.loaded,target:target??j.target}:{}),done:G.day,received,lost,back,why});
  if(l.receipts.length>BANK_LIMIT.history){
   const live=new Set(G.commerce?.convoys.map(v=>v.id));
   l.receipts=l.receipts.filter((r,i,a)=>i>=a.length-BANK_LIMIT.history||live.has(r.ship));
  }
 },
 cancel(lender,b,l,why){
  const j=l.job;
  if(!j||j.ship)return false;
  const borrower=G.emps[l.borrower];
  if(j.kind==='principal'){bankCredit(b,j.r,j.n);l.status='cancelled';l.closed=G.day;}
  else if(j.kind==='pay')this.ledger(borrower,'Yüklenmemiş kredi ödemesi iadesi','bank',l.target,()=>{borrower.res[j.r]=(borrower.res[j.r]||0)+j.n;});
  else{l.held+=j.n;l.status='partial';l.returnRequested=true;}
  this.record(l,j,{back:j.n,why});
  delete l.job;
  return true;
 },
 endpoints(lender,borrower,l,j){
  const from=j.kind==='principal'?lender:borrower,to=j.kind==='principal'?borrower:lender;
  const first=j.kind==='principal'?l.source:l.target,last=j.kind==='principal'?l.target:l.source;
  const choose=(o,fixed)=>Commerce.port(o,fixed)?fixed:Commerce.terminals(o)[0];
  return {from,to,source:j.kind==='principal'?first:choose(from,first),target:j.kind==='principal'?last:choose(to,last)};
 },
 tryLoad(lender,b,l,j){
  if(j.next>G.day||j.ship)return;
  if(j.kind==='principal'&&(b.site!==l.site||!b.open||this.status(lender,b))||G.day-j.requested>=30){
   this.cancel(lender,b,l,'Yükleme yetkisi veya rezerv süresi sona erdi');return;
  }
  const borrower=G.emps[l.borrower];
  const {from,to,source,target}=this.endpoints(lender,borrower,l,j);
  const {route,fuel,why}=this.transport(from,to,j.r,j.n,source,target);
  const blocked=why||(Commerce.liveCount()>=Commerce.maxConvoys?'256 ortak aktif konvoy sınırı':
   Commerce.lineUsed(from,source,target)+j.n>Commerce.volume(from,source,target)?'Son 30 günlük hat hacmi dolu':
   stockAvailable(from,'ene')<fuel?'Sevk yakıtı için Enerji yetersiz':'');
  if(blocked){j.next=G.day+10;j.why=blocked;return;}
  let v;
  this.ledger(from,'Banka konvoyu · fiziksel yükleme','bank',source,()=>{
   if(fuel)from.res.ene-=fuel;
   v=Commerce.bankDispatch({e:from.id,to:to.id,source,target,r:j.r,route},j.n,[lender.id,l.id,j.seq],fuel);
  });
  l.fee+=fuel;j.ship=v.id;j.loaded=G.day;j.target=target;j.why='';
  if(j.kind==='principal')l.status='principal';
 },
 advance(lender,b){
  this.trim(lender,b);
  for(const l of b.loans){
   if(!bankLive(l))continue;
   const borrower=G.emps[l.borrower];
   if(lender.dead||borrower.dead){
    if(l.job?.ship)continue;
    if(l.job)this.cancel(lender,b,l,'Taraf elendi; yüklenmemiş rezerv iade edildi');
    if(l.held){l.unclaimed=(l.unclaimed||0)+l.held;l.held=0;}
    if(bankLive(l)){l.status='eliminated';l.closed=G.day;}
    continue;
   }
   if(l.status==='partial'&&l.returnRequested&&l.held){
    const n=l.held;l.held=0;l.status='returning';this.reserve(l,'return',l.r,n);
   }
   if(l.job){this.tryLoad(lender,b,l,l.job);continue;}
   if(l.status!=='active'||cultureHuman(borrower)&&!l.autopay)continue;
   const due=this.due(l),interval=(l.due-l.start)/(l.plan>=100?3:1);
   const age=G.day-l.start,target=l.plan>=100?Math.ceil(l.initial/3)*Math.min(3,Math.floor(age/interval)):age>=interval?l.initial:0;
   const n=Math.min(due.total,bankPacket(l.pay),Math.max(0,target-l.paidPrincipal-l.reducedPrincipal)+due.interest);
   if((target>l.paidPrincipal+l.reducedPrincipal||G.day>=l.due)&&n>0&&G.day>=(l.nextAuto??0)){
    l.nextAuto=G.day+10;
    if(!this.paymentIssue(borrower,[lender.id,l.id,l.rev,n]))this.pay(borrower,[lender.id,l.id,l.rev,n]);
   }
  }
 },
 canReceive(v,n){
  const [lender,id,seq]=v.kredi,l=this.loan(lender,id),b=bankState(G.emps[lender]),j=l?.job;
  if(!j||j.ship!==v.id||j.seq!==seq)return false;
  if(j.kind==='pay')return n<=this.due(l).total&&bankBalance(b,j.r)+n<=BANK_LIMIT.ledger;
  if(j.kind==='return')return bankBalance(b,j.r)+n<=BANK_LIMIT.ledger;
  return n<l.n||(G.emps[v.to].res[j.r]||0)+n<=Number.MAX_SAFE_INTEGER;
 },
 cargoEnd(v,n,status,why){
  const [by,id,seq]=v.kredi,l=this.loan(by,id),b=bankState(G.emps[by]),j=l?.job;
  if(!j||j.seq!==seq||j.ship!==v.id)return;
  const received=status==='delivered'?n:0;
  if(j.kind==='principal'){
   if(received===l.n){this.ledger(G.emps[l.borrower],'Kredi anaparası teslim edildi','bank',v.target,
    ()=>{const e=G.emps[l.borrower];e.res[l.r]=(e.res[l.r]||0)+n;});this.startDebt(l,n);}
   else if(received){l.held=received;l.status='partial';}
   else{l.status='lost';l.closed=G.day;}
  }else if(j.kind==='pay'){
   if(received){bankCredit(b,j.r,received);this.settle(l,received,false);}
  }else{
   if(received)bankCredit(b,j.r,received);
   l.status='returned';l.closed=G.day;
  }
  if(received&&j.kind!=='principal'&&typeof EconomyLedger!=='undefined')EconomyLedger.event(by,{
   label:j.kind==='pay'?'Kredi ödemesi banka hazinesine ulaştı':'Kısmi kredi banka hazinesine döndü',kind:'bank',changes:{},
   link:{convoy:v.id,system:v.target,soz:l.sign},note:bankFormat(received)+' '+RES[j.r].n+' · kredi #'+id
  });
  this.record(l,j,{received,lost:v.lost,why,target:v.target});
  this.log(b,'Kredi '+id+' · '+(received?'Varış '+received:'Kayıp '+v.lost)+' '+RES[j.r].n);
  delete l.job;
 }
});

const bankOfferWhy=(e,a)=>{
 if(a.length!==8||![0,1].includes(a[1])||!cultureKnows(e,a[0]))return 'Kredi tarafı veya teklif geçersiz';
 const w={...bankOffer(e,a),p:[a[0]]};
 return aiWithPreservedPowerCache(()=>GalacticBank.issue(e,w));
};
cultureTable('banka_kredi',{n:'Fiziksel Mal Kredisi',node:null,tx:'own',panel:true,ui:'bank',quiet:true,deny:true,cost:{},days:30,
 terms:['r','n','pay','rate','plan','port'],emp:i=>i===0,parties:(e,a)=>[a[0]],rec:bankOffer,why:bankOfferWhy,
 v:(w,x,d,e)=>w.p.length===1&&[0,1].includes(w.direction)&&x.sys(w.port)&&w.bank===(w.direction===1?e.id:w.p[0])&&bankCargo(w.r,d.cfg.strategic)&&
  bankCargo(w.pay,d.cfg.strategic)&&bankInt(w.n,1,bankPacket(w.r))&&BANK_INTEREST.includes(w.rate)&&
  BANK_MONTHS.includes(bankMaturity(w.plan))&&bankInt(w.plan,3,124),
 say:(e,w)=>GalacticBank.viewPlan(e,w),ask:(e,w)=>GalacticBank.viewPlan(e,w),
 lost(e,w){const [lender]=GalacticBank.parties(e,w),b=bankState(lender);
  return !b?.open||!b.products[w.r]||GalacticBank.status(lender,b)?'Banka başvuruya kapandı veya tesis askıda':null;},
 agree:(e,o,w)=>aiWithPreservedPowerCache(()=>GalacticBank.approve(e,o,w)),
 counter(e,o,w){
  if(w.direction!==0||(o.rel?.[e.id]||0)<20||w.rate<10)return false;
  const b=bankState(o),product=b?.products[w.r];if(!product)return false;
  const n=Math.min(w.n-1,Math.floor(w.n*.75),Math.floor(bankBalance(b,w.r)/1.5));if(n<product[0])return false;
  const args=[e.id,w.u,w.rev||0,n,w.pay,w.rate,w.plan];
  return cultureCommand(o,'banka_karsi',args).ok;
 },
 sign:(e,w)=>GalacticBank.newLoan(e,w)});
CULTURE_OPS.banka_ode={n:'Fiziksel kredi ödemesi',node:null,cost:{},emp:i=>i===0,
 why:(e,a)=>GalacticBank.paymentIssue(e,a),run:(e,a)=>GalacticBank.pay(e,a)};
CULTURE_OPS.banka_af={n:'Alacak indirimi',node:'ET3',cost:{},
 why(e,[id,rev,n]){
  const l=GalacticBank.loan(e.id,id);
  if(!l||l.status!=='active'||l.rev!==rev||l.job)return 'Güncel ve yolda ödemesi olmayan açık alacak gerekli';
  return bankInt(n,1,GalacticBank.due(l).total)?null:'Geçersiz indirim tutarı';
 },
 run(e,[id,rev,n]){
  const b=bankState(e),l=GalacticBank.loan(e.id,id);
  GalacticBank.settle(l,n,true);l.rev++;GalacticBank.log(b,'Kredi '+id+' · kayıtlı indirim '+n+' '+RES[l.pay].n);
 }};
CULTURE_OPS.banka_otomatik={n:'Otomatik ödeme talimatı',node:null,cost:{},emp:i=>i===0,
 why(e,[by,id,rev,on]){
  const l=GalacticBank.loan(by,id);
  return l?.borrower===e.id&&l.status==='active'&&l.rev===rev&&[0,1].includes(on)?null:'Borç veya talimat geçersiz';
 },
 run(e,[by,id,rev,on]){GalacticBank.loan(by,id).autopay=on;}};
CULTURE_OPS.banka_yuk_iptal={n:'Yüklenmemiş rezervi iptal et',node:null,cost:{},emp:i=>i===0,
 why(e,[by,id,rev]){
  const l=GalacticBank.loan(by,id),j=l?.job;
  return j&&!j.ship&&l.rev===rev&&(j.kind==='principal'?by===e.id:l.borrower===e.id)?null:'İptal edilebilen rezerv bulunamadı';
 },
 run(e,[by,id]){const lender=G.emps[by];GalacticBank.cancel(lender,bankState(lender),GalacticBank.loan(by,id),'Yüklemeden önce iptal edildi');}};

function bankChange(e,[other,by,id,rev,value,mode]){
 const l=GalacticBank.loan(by,id),lender=G.emps[by];
 if(!cultureKnows(e,other)||!l||!lender||!([by,l.borrower].includes(e.id)&&[by,l.borrower].includes(other))||l.rev!==rev)
  return 'Kredi, taraf veya revizyon geçersiz';
 if(l.job)return 'Önceki yükün sonucu bekleniyor';
 if(mode===0)return l.status==='active'&&[3,6,12].includes(value)&&l.due+value*30-l.start<=36*30?null:'Uzatma süresi geçersiz';
 return mode===1&&l.status==='partial'&&!l.returnRequested&&value===l.held&&value>0?null:'Ayrı depoda imzalanabilecek kısmi teslim yok';
}
const bankChangeArgs=(e,w)=>[w.p[0],w.bank,w.loan,w.version,w.value,w.mode];
cultureTable('banka_duzenle',{n:'Kredi Şartları',node:null,tx:'own',panel:true,ui:'bank',quiet:true,deny:true,cost:{},days:30,
 terms:['value'],emp:i=>i===0||i===1,parties:(e,a)=>[a[0]],
 rec:(e,[other,bank,loan,version,value,mode])=>({bank,loan,version,value,mode}),why:bankChange,
 v:(w,x)=>w.p.length===1&&bankInt(w.bank,0,x.emps-1)&&x.int(w.loan)&&x.int(w.version)&&bankInt(w.value,1,100)&&[0,1].includes(w.mode),
 say(e,w){const l=GalacticBank.loan(w.bank,w.loan);
  return 'Kredi '+w.loan+' · '+(w.mode===0?w.value+' ay ek süre, yeni faiz yok':
   'gerçekleşen '+w.value+' '+(RES[l?.r]?.n||'mal')+', sabit kurla '+(l?Math.ceil(l.nominal*w.value/l.n)+' '+RES[l.pay].n:'')+' karşılık.');},
 ask(e,w){return CULTURE_TABLES.banka_duzenle.say(e,w);},
 lost:(e,w)=>bankChange(e,bankChangeArgs(e,w)),
 agree(e,o,w){if(bankChange(e,bankChangeArgs(e,w)))return false;
  const l=GalacticBank.loan(w.bank,w.loan);
  return w.mode===0?(o.rel?.[e.id]||0)>=0:!o.war?.[e.id]&&l.rate<=10;
 },
 sign(e,w){
  const no=bankChange(e,bankChangeArgs(e,w));if(no)return no;
  const lender=G.emps[w.bank],b=bankState(lender),l=GalacticBank.loan(w.bank,w.loan);
  if(w.mode===0)l.due+=w.value*30;
  else{
   const borrower=G.emps[l.borrower],n=l.held;
   if((borrower.res[l.r]||0)+n>Number.MAX_SAFE_INTEGER)return 'Alıcı depo sınırı';
   GalacticBank.ledger(borrower,'Kısmi kredi yeniden imzalandı','bank',l.target,()=>{borrower.res[l.r]=(borrower.res[l.r]||0)+n;});
   l.held=0;GalacticBank.startDebt(l,n);
  }
  l.rev++;(l.changes||=[]).push({sign:[e.id,w.u,w.rev||0],day:G.day,mode:w.mode,value:w.value,rev:l.rev});
  GalacticBank.log(b,'Kredi '+l.id+' · '+(w.mode===0?'vade uzatıldı':'kısmi teslim yeniden imzalandı'));
  return null;
 }});
CULTURE_OPS.banka_iade={n:'Kısmi krediyi geri sevk et',node:null,cost:{},emp:i=>i===0,
 why(e,[by,id,rev]){
  const l=GalacticBank.loan(by,id);
  return l&&l.rev===rev&&(e.id===by||e.id===l.borrower)&&l.status==='partial'&&l.held&&!l.returnRequested?null:'İade bekleyen kısmi yük bulunamadı';
 },
 run(e,[by,id]){GalacticBank.loan(by,id).returnRequested=true;}};

function bankCounter(e,[other,u,rev,n,pay,rate,plan]){
 const w=cultureAskOf(e,[other,u]);
 return w?.t==='banka_kredi'&&w.direction===0&&(w.rev||0)===rev?[other,1,w.r,n,pay,rate,plan,w.port]:null;
}
CULTURE_OPS.banka_karsi={n:'Kredi karşı teklifi',node:'ET3',cost:{},emp:i=>i===0,
 why(e,a){const args=bankCounter(e,a);return args?cultureOpQuote(e,'banka_kredi',args).why||null:'Güncel başvuru bulunamadı';},
 run(e,a){const [other,u,rev]=a;const r=cultureCommand(e,'banka_kredi',bankCounter(e,a));
  if(r.ok)cultureCommand(e,'yanit',[other,u,0,rev]);return r.why;}};
function bankRevise(e,[u,rev,r,n,pay,rate,plan,port]){
 const w=cultureOwnTable(e,u);
 return w?.t==='banka_kredi'?[u,rev,w.p[0],w.direction,r,n,pay,rate,plan,port]:null;
}
CULTURE_OPS.banka_revize={n:'Kredi teklifini güncelle',node:null,cost:{},
 why(e,a){const args=bankRevise(e,a);return args?cultureTerms(e,args,true).why:'Açık kredi teklifi bulunamadı';},
 run(e,a){const r=cultureCommand(e,'revize',bankRevise(e,a));return r.why;}};

const BANK_TERMINAL=['paid','forgiven','cancelled','lost','returned','eliminated'];
const bankRole=(l,id,by)=>[by,l.borrower].includes(id);
const bankKinds=['principal','pay','return'];
Object.assign(GalacticBank,{
 validLoans(b,x,d,e){
  const date=n=>x.num(n,d.day),anyDate=n=>x.num(n,d.day+1080);
  const signature=(s,l)=>Array.isArray(s)&&s.length===3&&bankRole(l,s[0],e.id)&&x.int(s[1])&&bankInt(s[2],0,CULTURE_REVS);
  const parcel=(t,l)=>t&&bankKinds.includes(t.kind)&&bankInt(t.seq,1,l.seq)&&t.r===(t.kind==='pay'?l.pay:l.r)&&
   bankInt(t.n,1,bankPacket(t.r))&&date(t.requested);
  const subtotal=(t)=>t&&[t.sent,t.received,t.lost,t.back].every(x.int)&&t.sent===t.received+t.lost+t.back;
  return new Set(b.loans.map(l=>l?.id)).size===b.loans.length&&b.loans.every(l=>{
   if(!l||!bankInt(l.id,1,b.next-1)||!x.emp(l.borrower)||!bankInt(l.site,1,b.site)||!x.sys(l.source)||!x.sys(l.target)||
    l.source===l.target||!signature(l.sign,l)||!date(l.signed)||![...BANK_LIVE,...BANK_TERMINAL].includes(l.status)||
    BANK_TERMINAL.includes(l.status)!==(l.closed!==undefined)||l.closed!==undefined&&(!date(l.closed)||l.closed<l.signed)||
    !bankCargo(l.r,d.cfg.strategic)||!bankCargo(l.pay,d.cfg.strategic)||!bankInt(l.n,1,bankPacket(l.r))||
    !BANK_INTEREST.includes(l.rate)||!BANK_MONTHS.includes(bankMaturity(l.plan))||!bankInt(l.plan,3,124)||
    l.nominal!==bankNominal(l.r,l.n,l.pay)||!x.int(l.rev)||!x.int(l.seq)||!x.int(l.fee)||!bankInt(l.held,0,l.n)||
    l.unclaimed!==undefined&&!bankInt(l.unclaimed,1,l.n)||
    l.autopay!==undefined&&![0,1].includes(l.autopay)||l.nextAuto!==undefined&&!x.num(l.nextAuto,d.day+10)||
    l.returnRequested!==undefined&&l.returnRequested!==true)return false;
   if(!Array.isArray(l.receipts)||l.receipts.length>BANK_LIMIT.history+Commerce.maxConvoys+Commerce.historyLimit||!l.flows||typeof l.flows!=='object'||
    Object.entries(l.flows).some(([k,v])=>!bankKinds.includes(k)||!subtotal(v))||
    l.receipts.some((t,i)=>!parcel(t,l)||i&&l.receipts[i-1].seq>=t.seq||!date(t.done)||t.done<t.requested||typeof t.why!=='string'||t.why.length>500||
     ![t.received,t.lost,t.back].every(x.int)||t.n!==t.received+t.lost+t.back||
     (t.ship===undefined?t.back!==t.n:!x.int(t.ship)||!date(t.loaded)||t.loaded<t.requested||t.done<t.loaded||!x.sys(t.target)||t.back!==0)))return false;
   const j=l.job;
   if(j&&(!parcel(j,l)||j.seq!==l.seq||BANK_TERMINAL.includes(l.status)||!x.num(j.next,d.day+10)||typeof j.why!=='string'||
     (j.ship!==undefined&&(!x.int(j.ship)||!date(j.loaded)||j.loaded<j.requested||!x.sys(j.target)))||
     (j.kind==='principal'&&(j.n!==l.n||l.status!==(j.ship?'principal':'reserve'))||
      j.kind==='pay'&&l.status!=='active'||j.kind==='return'&&l.status!=='returning')))return false;
   if(['reserve','principal','returning'].includes(l.status)&&!j||l.status==='partial'&&!l.held||l.status!=='partial'&&l.held)return false;
   if(l.changes!==undefined&&(!Array.isArray(l.changes)||l.changes.length>16||l.changes.some((a,i)=>!a||
    !signature(a.sign,l)||!date(a.day)||a.day<l.signed||!bankInt(a.rev,1,l.rev)||i&&a.rev<=l.changes[i-1].rev||![0,1].includes(a.mode)||!bankInt(a.value,1,100))))return false;
   const audit=l.flows.principal,repay=l.flows.pay,returns=l.flows.return;
   if((audit?.sent||0)!==(j?.kind==='principal'?0:l.n)||l.held>(audit?.received||0)||
     (returns?.received||0)+(returns?.lost||0)+(l.unclaimed||0)+l.held>(audit?.received||0))return false;
   if(l.start===undefined)return !['active','paid','forgiven'].includes(l.status)&&repay===undefined&&l.initial===undefined;
   if(!['active','paid','forgiven','eliminated'].includes(l.status)||!date(l.delivered)||l.delivered<l.signed||
    l.start!==(Math.floor(l.delivered/30)+1)*30||l.interestEnd!==l.start+bankMaturity(l.plan)*30||!anyDate(l.due)||
    l.due<l.interestEnd||l.due-l.start>1080||!bankInt(l.checked,l.start,Math.min(l.interestEnd,Math.max(l.start,Math.floor(d.day))))||
    ![l.initial,l.p,l.earned,l.frac,l.paidInterest,l.paidPrincipal,l.reducedInterest,l.reducedPrincipal].every(x.int)||
    l.initial!==Math.ceil(l.nominal*audit.received/l.n)||l.initial!==l.p+l.paidPrincipal+l.reducedPrincipal||
    l.earned>bankInterestLimit(l)||l.frac>=(l.interestEnd-l.start)*100||l.paidInterest+l.reducedInterest>l.earned||
    l.paidPrincipal+l.paidInterest!==(repay?.received||0))return false;
   if(j?.kind==='pay'&&j.n>this.due(l,d.day).total)return false;
   return (l.status==='paid'||l.status==='forgiven')?this.due(l,l.closed).total===0:l.status!=='active'||this.due(l,d.day).total>0;
  });
 },
 validConvoy(v){
  return cultureOn()&&Array.isArray(v.kredi)&&v.kredi.length===3&&v.kredi.every(n=>bankInt(n,0,2147483647))&&
   v.contract===0&&v.firma===undefined&&v.cycle===v.kredi[2]&&v.once===true&&v.por===true&&v.dim===undefined&&v.e!==v.to&&
   [v.loaded,v.amount,v.delivered,v.lost,v.plundered].every(n=>bankInt(n,0,bankPacket(v.r)))&&v.loaded>0;
 },
 cargoIssue(st){
  if(!cultureOn())return st.convoys.some(v=>v.kredi!==undefined);
  const cargo=new Map(),seen=new Set(),mirror=typeof MP6Stars!=='undefined'&&(MP6Stars.S?.on||MP6Stars.S?.building);
  for(const v of st.convoys)if(v.kredi){
   const [by,id,seq]=v.kredi,key=v.kredi.join(':');
   if(cargo.has(key))return true;cargo.set(key,v);
   const l=this.loan(by,id)||(mirror?(by===G.p.id?G.p.mpBank?.loans.find(x=>x.id===id):G.p.mpBankDebts?.find(x=>x.by===by&&x.loan.id===id)?.loan):null);
   const record=l?.job?.seq===seq?l.job:l?.receipts.find(r=>r.seq===seq);
   if(!l||!record||record.ship!==v.id||record.r!==v.r||v.loaded!==record.n||
    v.e!==(record.kind==='principal'?by:l.borrower)||v.to!==(record.kind==='principal'?l.borrower:by)||
    Commerce.terminal(v)!==(record.done!==undefined)||
    (record.done!==undefined&&(record.received!==v.delivered||record.lost!==v.lost||record.done!==v.finished)))return true;
  }
  if(mirror)return false;
  for(const e of this.owners())for(const l of bankState(e).loans){
   for(const r of [...l.receipts,...(l.job?[l.job]:[])])if(r.ship){
    if(seen.has(r.ship))return true;seen.add(r.ship);
    if(r===l.job&&!cargo.has([e.id,l.id,r.seq].join(':')))return true;
   }
  }
  return false;
 }
});
