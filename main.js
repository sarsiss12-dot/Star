'use strict';
/* =====================================================================
   YILDIZ HANEDANI — çekirdek veriler
   ===================================================================== */

/* ---------- yardımcılar ---------- */
/* ═══════════════════════════════════════════════════════════════════
   YILDIZ HANEDANI · main.js — ÇEKİRDEK
   Sabitler, galaksi üretimi, filolar, muharebe, çizim, arayüz, ana döngü.
   İLK yüklenmelidir: tüm veri sabitleri burada tanımlanır.
   ═══════════════════════════════════════════════════════════════════ */

const $  = id => document.getElementById(id);
const clamp = (v,a,b) => v<a?a:v>b?b:v;
const lerp  = (a,b,t) => a+(b-a)*t;
const dist  = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
const fmt = n => {
  n = Math.round(n);
  if (Math.abs(n) >= 1e6) return (n/1e6).toFixed(1)+'M';
  if (Math.abs(n) >= 10000) return (n/1000).toFixed(1)+'K';
  return ''+n;
};
const sgn = n => (n>=0?'+':'') + (Math.abs(n)<10 ? n.toFixed(1) : Math.round(n));
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function mulberry32(a){
  return function(){
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a>>>15, 1 | a);
    t = t + Math.imul(t ^ t>>>7, 61 | t) ^ t;
    return ((t ^ t>>>14) >>> 0) / 4294967296;
  };
}
function hash2(x,y,s){
  let h = x*374761393 + y*668265263 + s*1274126177;
  h = (h ^ (h>>>13)) >>> 0;
  h = Math.imul(h, 1274126177);
  return ((h ^ (h>>>16)) >>> 0) / 4294967296;
}
function vnoise(x,y,s){
  const xi=Math.floor(x), yi=Math.floor(y), xf=x-xi, yf=y-yi;
  const u=xf*xf*(3-2*xf), v=yf*yf*(3-2*yf);
  const a=hash2(xi,yi,s), b=hash2(xi+1,yi,s), c=hash2(xi,yi+1,s), d=hash2(xi+1,yi+1,s);
  return lerp(lerp(a,b,u), lerp(c,d,u), v);
}
function fbm(x,y,s,oct){
  let v=0, amp=.5, f=1, tot=0;
  for(let i=0;i<(oct||4);i++){ v+=vnoise(x*f,y*f,s+i*37)*amp; tot+=amp; amp*=.5; f*=2; }
  return v/tot;
}
/* --- tohumlanabilir küresel rastgelelik (deterministik oyun + test) --- */
let RND_STATE = 1;
function rndSeed(v){ RND_STATE = (v|0) || 1; }
function rnd(){
  RND_STATE = RND_STATE + 0x6D2B79F5 | 0;
  let t = Math.imul(RND_STATE ^ RND_STATE>>>15, 1 | RND_STATE);
  t = t + Math.imul(t ^ t>>>7, 61 | t) ^ t;
  return ((t ^ t>>>14) >>> 0) / 4294967296;
}

function pick(rnd, arr){ return arr[Math.floor(rnd()*arr.length)|0]; }
function shuffle(rnd, arr){
  for(let i=arr.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; }
  return arr;
}

/* ---------- kaynaklar ---------- */
const RES = {
  min:{n:'Mineral',   k:'MİN', c:'#c98d4a', ico:'◆'},
  ene:{n:'Enerji',    k:'ENJ', c:'#f2d452', ico:'⚡'},
  yiy:{n:'Yiyecek',   k:'YİY', c:'#65e08a', ico:'❋'},
  ala:{n:'Alaşım',    k:'ALŞ', c:'#9fb6cc', ico:'▰'},
  ara:{n:'Araştırma', k:'ARŞ', c:'#8b7bff', ico:'✦'},
  tuk:{n:'Tüketim Malı', k:'TÜK', c:'#e0a8ff', ico:'❖'},
  etk:{n:'Etki',      k:'ETK', c:'#6ff2c8', ico:'◈'}
};
const BASE_RESOURCE_IDS = Object.freeze(Object.keys(RES));
const STRATEGIC = Object.freeze({
  nul:{n:'Nulllit',k:'NUL',c:'#9bb7ff',ico:'✧',terrain:'hab',mine:'nullit_ocagi',extract:'m_nullit',apply:'f_hiperkalkan',rate:1,orbit:'nul_platformu',energy:6},
  aet:{n:'Aether Gazı',k:'AET',c:'#6de4da',ico:'◌',terrain:'gaz',fallback:'olu',mine:'aether_ayirici',orbit:'aether_toplayici',extract:'m_aether',apply:'f_aether',rate:1.25,energy:7},
  qcr:{n:'Kuantum Kristali',k:'KUA',c:'#c6b1ff',ico:'◇',sites:[['buz'],['cor','alp','kut']],mine:'kuantum_ocagi',orbit:'kuantum_madeni',extract:'m_robot',apply:'f_sensor',project:'kuantum_lab',amount:3,rate:0.75,energy:5},
  neu:{n:'Nötroniyum',k:'NÖT',c:'#c6d2e3',ico:'▣',sites:[['ast'],['cor','vol']],mine:'notron_isleme',orbit:'notron_platformu',extract:'m_dokum',apply:'m_zirh2',project:'notron_kale',amount:4,rate:0.5,energy:8},
  nan:{n:'Nanomateryal',k:'NAN',c:'#ffd195',ico:'✣',sites:[['mak','kur','col'],['sav','tun','alp']],mine:'nano_isleme',orbit:'nano_madeni',extract:'m_robot',apply:'m_dokum',project:'nano_dokum',amount:3,rate:1,energy:6},
  exp:{n:'Egzotik Plazma',k:'PLZ',c:'#ff8f82',ico:'ϟ',sites:[['gaz','bzd'],['vol','tok']],mine:'plazma_ayirici',orbit:'plazma_toplayici',extract:'f_reaktor',apply:'f_sensor',project:'plazma_hucresi',amount:3,rate:1.25,energy:7},
  bio:{n:'Biyomadde',k:'BİY',c:'#9be8a7',ico:'✿',sites:[['oky','tro','sul','gay'],['sav','col','kur']],mine:'biyomadde_tesisi',orbit:'biyomadde_istasyonu',extract:'t_tarim',apply:'t_yonetim',project:'biyomadde_bahcesi',amount:3,rate:1.5,energy:4,food:2}
});
const STRATEGIC_IDS = Object.freeze(Object.keys(STRATEGIC));
const PILOT_STRATEGIC_IDS = Object.freeze(['nul','aet']);
const V2_STRATEGIC_IDS = Object.freeze(STRATEGIC_IDS.filter(k=>STRATEGIC[k].sites));
const STRATEGIC_V2_WORLDS = new WeakMap();
const STRATEGIC_SITE_SYSTEMS = new WeakMap();
function strategicSiteSystems(key){
  let byKey=STRATEGIC_SITE_SYSTEMS.get(G.sys);
  if(!byKey){
    byKey=Object.create(null);
    for(const s of G.sys)for(const p of s.planets)if(isStrategicResource(p.strategic)){
      (byKey[p.strategic]||=new Set()).add(s);
    }
    STRATEGIC_SITE_SYSTEMS.set(G.sys,byKey);
  }
  return byKey[key]||[];
}
function strategicWorldV2(){
  if(!G.cfg?.strategic)return false;
  if(!STRATEGIC_V2_WORLDS.has(G.sys))STRATEGIC_V2_WORLDS.set(G.sys,G.sys.some(s=>s.planets.some(p=>!!STRATEGIC[p.strategic]?.sites)));
  return STRATEGIC_V2_WORLDS.get(G.sys);
}
function strategicBatch(key){return STRATEGIC[key]?.amount||(key==='nul'?4:3);}
Object.assign(RES,STRATEGIC);
function isStrategicResource(key){return Object.hasOwn(STRATEGIC,key);}
function strategicDepositKnown(e,sys,pl){
  return !!G.cfg?.strategic&&isStrategicResource(pl.strategic)&&(pl.owner===e.id||sys.surv?.includes(e.id)===true);
}
/* ÖZEL-MATERYAL-EKONOMİSİ.0 — yatak başına üretim yolu. Kanonik ayrım gezegen sınıfıdır (PLANETS.k==='hab' kolonileştirilebilir
   dünya; yaşanabilirlik yüzdesi ırka göre değişir, sınıf değişmez). Kolonileştirilebilir yatak koloni tesisiyle, kolonileştirilemeyen
   (gaz/buz devi, ölü dünya, asteroit) yatak inşaat gemisinin yörünge tesisiyle işlenir. Sistem başına en çok bir yatak olduğundan
   (assignStrategicDeposits) sistem + tür yatağı belirsizsiz gösterir. Tek yatak — tek aktif üretim: koloni tesisi kuruluysa
   yörünge tesisi üretmez (eski kayıttaki geçerli tesis silinmez, yalnız pasif kalır). Aether için eski habitat + ayırıcı yolu korunur. */
function strategicDepositColonizable(pl){return !!pl&&PLANETS[pl.t]?.k==='hab';}
function strategicDepositPlanet(sys,key){return sys?.planets.find(p=>p.strategic===key&&!p.shattered)||null;}
/* ÇIKARIM-TERRAFORM.0 A1: bu işlev artık bir İZİN KAPISI DEĞİL, yalnız eski API için doğal ÖNERİ (gösterim / eski çağıran uyumu):
   kolonileştirilebilir sınıfta koloni tesisi, diğerlerinde yörünge tesisi. Kullanıcı kararı: bir gerçek yatak, iki alternatif yöntem,
   tek kurulu veya inşadaki çıkarma tesisi; gezegen sınıfı / yaşanabilirlik yörünge çıkarımında koşul değildir. Gerçek izin
   strategicExtractionOptions / strategicStructureIssue / strategicBuildingIssue + strategicDepositHolder kilidinden gelir. */
function strategicDepositPath(pl){
  const m=STRATEGIC[pl?.strategic];if(!m)return null;
  const colony=strategicDepositColonizable(pl)||pl.strategic==='nul'&&!strategicWorldV2(),key=colony?m.mine:m.orbit;
  return key?{kind:colony?'colony':'orbit',key}:null;
}
/* ÇIKARIM-TERRAFORM.0 A3: yatak başına kanonik çift yönlü kilit. Sistem başına türde bir yatak doğal dağılımda geçerli
   (assignStrategicDeposits); aynı sistemde aynı türden birden çok sağlam yatak varsa yörünge tesisinin hangi yatağa ait olduğu
   belirsizdir → yörünge yolu kapalı (fail-closed), yörünge tesisi varken o sistemdeki her o tür yatağın koloni tesisi kapalı.
   Tutucular: yörünge tesisi kurulu (sahibi kim olursa olsun; aktif üretmese de), yörüngede inşaatta (sys.work), yolda / sırada
   uzak inşaat görevi (G.construction — o sistemde hâlâ kurabilecek devletin; yalnız koloni tarafına), koloni tesisi kurulu
   (pl.col.b, işgücü / bakım yoksa da) ya da koloni kuyruğunda. side: 'orbit' (yörünge isteniyor) | 'colony'. Salt okunur. */
function strategicDepositSites(sys,key){return sys?sys.planets.filter(p=>p.strategic===key&&!p.shattered):[];}
function strategicDepositHolder(sys,pl,key,side){
  const m=STRATEGIC[key];if(!m||!sys)return null;
  const orbit=m.orbit,mine=m.mine;
  if(side==='orbit'){
    if(mine)for(const p of strategicDepositSites(sys,key)){
      if(p.col?.b?.[mine]>0)return {method:'colony',state:'built',owner:p.owner,planet:p};
      if(p.col?.q?.some(q=>q.key===mine&&!q.dem))return {method:'colony',state:'queued',owner:p.owner,planet:p};
    }
    return null;
  }
  if(!orbit)return null;
  if(sys.built?.[orbit]!==undefined)return {method:'orbit',state:'built',owner:sys.built[orbit]};
  const w=sys.work?.find(w=>w.key===orbit);if(w)return {method:'orbit',state:'work',owner:w.e};
  for(const list of [...Object.values(G.construction?.queues||{}),G.construction?.pool||[]])for(const t of list)
    if(t.system===sys.id&&t.key===orbit&&t.state!=='building'&&(sys.owner<0||sys.owner===t.empire))return {method:'orbit',state:'task',owner:t.empire};
  return null;
}
function strategicDepositHolderText(h,key){
  const m=STRATEGIC[key],n=h.method==='orbit'?STRUCTS[m.orbit].n:BUILDINGS[m.mine].n;
  return 'Bu yatakta '+n+' '+({built:'zaten kurulu',work:'inşa ediliyor',task:'için inşaat gemisi görevi var',queued:'inşa ediliyor'})[h.state]+' — tek yatak, tek çıkarma tesisi';
}
/* ÇIKARIM-TERRAFORM.0 A2: gezegen kartının iki alternatifi (koloni tesisi / yörünge tesisi) tek yerden — açık/kapalı gerekçe,
   araştırma, gerçek verim (koloni: işgücüyle), bakım, bedel, süre. Salt okunur; kanonik kapıları (strategicBuildingIssue,
   strategicStructureIssue, structAllowed) çağırır, kendi kuralı yok. Yalnız tesis durumu bilinen (kendi / görünür) yatakta çağrılır. */
function strategicExtractionOptions(e,sys,pl){
  const key=pl?.strategic,m=STRATEGIC[key];if(!m||!sys||!e)return [];
  const out=[];
  if(m.mine&&BUILDINGS[m.mine]){
    const B=BUILDINGS[m.mine],own=pl.col&&pl.owner===e.id,staff=own?colonyStaffing(pl.col):1;
    let why=null;
    if(!pl.col)why=B.habOnly&&!strategicDepositColonizable(pl)?'Kolonileştirilemeyen dünya: '+B.n+' yüzey kolonisi ister':key==='aet'&&!strategicDepositColonizable(pl)?'Önce habitat kolonisi gerekli (yeni habitat İnşaat kültürü ile açılacak; Aether Yörünge Toplayıcısı habitatsız çalışır)':'Önce bu gezegende koloni gerekli';
    else if(!own)why='Gezegen başka devletin kolonisi';
    else why=strategicBuildingIssue(e,pl,m.mine);
    if(!why&&!e.techs[B.tech])why='Gereken araştırma: '+TECHS[B.tech].n;
    if(!why&&(pl.col.b[m.mine]||0)+colonyQueuedOf(pl.col,m.mine)>=B.max)why='Tesis zaten kurulu';
    if(!why&&colonyUsed(pl.col)+colonyQueued(pl.col)>=colonySlots(pl.col,e,pl))why='Kolonide boş yuva yok';
    const cost=buildingCost(e,m.mine);
    if(!why&&missingStock(e,cost))why='Kaynak yetersiz';
    out.push({method:'colony',key:m.mine,n:B.n,ok:!why,why,tech:B.tech,techOk:!!e.techs[B.tech],rate:+(m.rate*staff).toFixed(2),staff,energy:B.up||0,food:key==='bio'?+(2*staff).toFixed(2):0,cost,days:buildDays(e,m.mine)});
  }
  if(m.orbit&&STRUCTS[m.orbit]){
    const S=STRUCTS[m.orbit];
    let why=strategicStructureIssue(e,sys,m.orbit);
    if(!why&&!structAllowed(e,sys,m.orbit))why='Yapı, sahiplik, araştırma veya hak iddiası koşulu uygun değil';
    const cost=structCost(e,m.orbit);
    if(!why&&Object.keys(cost).some(r=>(e.res[r]||0)<cost[r]))why='Kaynak yetersiz';
    out.push({method:'orbit',key:m.orbit,n:S.n,ok:!why,why,tech:S.tech,techOk:!!e.techs[S.tech],rate:m.rate,staff:1,energy:m.energy,food:m.food||0,cost,days:Math.round(S.ay*30/(1+(e.mods?.buildMul||0))),ship:true});
  }
  return out;
}
function strategicColonyMineActive(pl,key){const m=STRATEGIC[key];return !!(m?.mine&&pl?.col?.b?.[m.mine]>0);}
function strategicStructInfo(e,key){
  const S=STRUCTS[key],m=STRATEGIC[S?.deposit];if(!m)return null;
  const days=Math.round(S.ay*30/(1+(e?.mods?.buildMul||0)));
  /* UZAY-ALTYAPI.0 A4: kartta bedel de görünür (structCost: devletin inşaat indirimi dahil, startStruct'ın aldığı tutar). */
  const cost=e?.mods?structCost(e,key):S.c,bedel='Bedel '+Math.ceil(cost.min||0)+' Mineral · '+Math.ceil(cost.ala||0)+' Alaşım';
  return 'Süre '+days+' gün · '+bedel+' · Araştırma: '+TECHS[S.tech].n+(e?.techs?.[S.tech]?' ✓':' (eksik)')+' · Verim '+m.rate+' '+m.n+'/ay · Bakım '+m.energy+' enerji'+(m.food?' + '+m.food+' yiyecek':'')+'/ay · Kurulmadan üretim yok';
}
/* kaynak rozeti — her yerde aynı görünsün */
function resTag(r, v){
  const d = RES[r];
  return '<span class="rt" style="color:'+d.c+'">'+d.ico+(v!==undefined?' '+v:'')+'</span>';
}

/* ---------- gezegen türleri ---------- */
/* ═══════════════════════════════════════════════════════════════════
   FAZ 59 — CSS GEZEGEN KÜRESİ
   Eski yol 26–34 px'lik bir sprite'ı büyütüyordu (imageSmoothing
   kapalı) — pikselli ve bulanık görünüyordu. Artık gezegen saf CSS:
     · radial-gradient  → küresel gölgelendirme, sol üstten ışık
     · ikinci gradient  → yüzey lekeleri (kıta/bulut hissi)
     · box-shadow       → atmosfer ışıması + iç terminatör (gece yüzü)
   Vektörel olduğu için her ölçekte pürüzsüz; dış dosya yok,
   canvas yok, çizim maliyeti sıfır.
   ═══════════════════════════════════════════════════════════════════ */
function planetOrb(tip, seed, boyut){
  const P = PLANETS[tip];
  const d = boyut || 34;
  if (!P || !P.pal) return `<span style="display:inline-block;width:${d}px;height:${d}px"></span>`;
  const pal = P.pal;
  const koyu = pal[0], orta = pal[2] || pal[1], acik = pal[4] || pal[3] || pal[2];

  /* Tohumdan sabit bir "yüzey dönüşü" — aynı gezegen hep aynı görünür */
  const sd = ((seed || 0) * 2654435761) >>> 0;
  const ax = 28 + (sd % 22);              // ışık kaynağı x (%)
  const ay = 24 + ((sd >> 5) % 18);       // ışık kaynağı y (%)
  const lx = 30 + ((sd >> 9) % 44);       // leke merkezi
  const ly = 34 + ((sd >> 14) % 38);

  /* Gaz devi ve yıldız türleri için farklı doku */
  const gaz = P.k === 'gaz' || tip === 'gaz';
  const leke = gaz
    ? `radial-gradient(120% 32% at 50% ${ly}%, ${acik}44 0 18%, transparent 19%),
       radial-gradient(120% 26% at 50% ${(ly+26)%80+10}%, ${koyu}55 0 16%, transparent 17%),`
    : `radial-gradient(38% 30% at ${lx}% ${ly}%, ${acik}55 0 40%, transparent 62%),
       radial-gradient(30% 24% at ${(lx+38)%80+8}% ${(ly+30)%70+12}%, ${koyu}66 0 44%, transparent 66%),`;

  return `<span class="pOrb" style="
    width:${d}px;height:${d}px;
    background-color:${orta};
    background-image:
      ${leke}
      radial-gradient(circle at ${ax}% ${ay}%,
        ${acik} 0%, ${orta} 38%, ${pal[1]} 62%, ${koyu} 88%, #01030a 100%);
    box-shadow:
      inset ${Math.round(-d*0.18)}px ${Math.round(-d*0.10)}px ${Math.round(d*0.34)}px rgba(2,4,10,.86),
      inset ${Math.round(d*0.08)}px ${Math.round(d*0.06)}px ${Math.round(d*0.18)}px ${acik}22,
      0 0 ${Math.round(d*0.30)}px ${orta}4d,
      0 0 ${Math.round(d*0.10)}px ${acik}33;
  "></span>`;
}

const PLANETS = {
  col :{n:'Çöl',        k:'hab', ik:'kuru',  pal:['#3a2a17','#7a5a2c','#c99a4e','#e8c079','#f7e6b4'], f:'land'},
  kur :{n:'Kurak',      k:'hab', ik:'kuru',  pal:['#3d2b20','#7d5237','#b8794a','#d9a271','#f0cd9f'], f:'land'},
  sav :{n:'Savan',      k:'hab', ik:'kuru',  pal:['#2b3318','#57682b','#8a9b45','#b6c271','#e3e7ae'], f:'ocean'},
  oky :{n:'Okyanus',    k:'hab', ik:'islak', pal:['#07243f','#0d4470','#1f74ab','#4aa8d8','#b1e6f7'], f:'ocean'},
  tro :{n:'Tropik',     k:'hab', ik:'islak', pal:['#0b2a24','#155c3d','#2f8c4a','#63b562','#bde79f'], f:'ocean'},
  sul :{n:'Sulakalan',  k:'hab', ik:'islak', pal:['#141f18','#2c4a34','#4d7549','#79a06a','#c3d8a6'], f:'ocean'},
  tun :{n:'Tundra',     k:'hab', ik:'soguk', pal:['#1b2430','#38495a','#5f7285','#93a5b4','#dde8f1'], f:'ice'},
  kut :{n:'Kutup',      k:'hab', ik:'soguk', pal:['#20303f','#3d5b73','#7297ae','#aac9db','#f2fcff'], f:'ice'},
  alp :{n:'Alpin',      k:'hab', ik:'soguk', pal:['#1d2a26','#37514a','#5b7b6c','#8fae96','#e0efe3'], f:'ice'},
  gay :{n:'Gaia',       k:'hab', ik:'gaia',  pal:['#0a2b2a','#12674f','#2fa062','#7ad07a','#dcf6c0'], f:'ocean', rare:1},
  mak :{n:'Makine Dünyası',k:'hab',ik:'makine',pal:['#12161c','#2b333f','#4c5a6b','#7b8fa3','#d5e8f6'],f:'city', rare:1},
  cor :{n:'Çorak',      k:'olu', pal:['#231d18','#4a3d31','#786351','#a08872','#d0bba3'], f:'crater'},
  buz :{n:'Buzul',      k:'olu', pal:['#1a222c','#37485b','#61798f','#9ab3c6','#e6f4fd'], f:'crater'},
  vol :{n:'Volkanik',   k:'olu', pal:['#1a0d09','#4a1a10','#8c2c12','#d9541a','#ffbf55'], f:'lava'},
  tok :{n:'Toksik',     k:'olu', pal:['#151f0f','#31491a','#5f7d1f','#96b13a','#d9e588'], f:'lava'},
  gaz :{n:'Gaz Devi',   k:'gaz', pal:['#2a1c10','#6b4520','#ab7133','#d9a55c','#f6dfab'], f:'bands'},
  bzd :{n:'Buz Devi',   k:'gaz', pal:['#0e2130','#1d4a63','#2e7d9b','#63b1c9','#caf0f7'], f:'bands'},
  ast :{n:'Asteroit Kuşağı',k:'ast', pal:['#1a1713','#3a332b','#5e5346','#857763','#b8aa94'], f:'belt'},
  enkaz:{n:'Tüketilmiş Enkaz',k:'olu',pal:['#231d18','#4a3d31','#786351','#a08872','#d0bba3'],f:'crater'}
};
const HAB_TYPES = Object.keys(PLANETS).filter(k=>PLANETS[k].k==='hab' && !PLANETS[k].rare);
const DEAD_TYPES = ['cor','buz','vol','tok'];
const CLIMATES = {kuru:'Kuru', islak:'Islak', soguk:'Soğuk', gaia:'Gaia', makine:'Makine'};

/* ---------- LÜKS MALLAR ----------
   Galakside her mal yalnızca birkaç gezegende bulunur. Koloni kurunca
   otomatik üretilir (bina gerekmez). Bonus tekel mantığıyla çalışır:
   aynı maldan 5 tane olması bonusu artırmaz — ÇEŞİT toplarsın.
   Elinde olmayanı ticaret anlaşmasıyla dışarıdan alırsın.        */
const LUXURY = {
  zerrin :{n:'Zerrin Baharatı', ico:'✿', c:'#ff9b3d', e:{stab:9},
           d:'Halk mutlu: tüm kolonilerde +9 istikrar'},
  kristal:{n:'Canlı Kristal',   ico:'❈', c:'#8b7bff', e:{araMul:.09},
           d:'Bilim atılımı: +%9 araştırma'},
  mercan :{n:'Yankı Mercanı',   ico:'❋', c:'#6ff2c8', e:{dipMul:.16, etkFlat:.7},
           d:'Diplomatik hediye: +%16 ikna, +0.7 etki'},
  filiz  :{n:'Yıldız Filizi',   ico:'✤', c:'#65e08a', e:{yiyMul:.14, growMul:.06},
           d:'Bereket: +%14 yiyecek, +%6 nüfus artışı'},
  cevher :{n:'Işıyan Cevher',   ico:'◆', c:'#f2d452', e:{eneMul:.13},
           d:'Enerji yoğun: +%13 enerji'},
  ipek   :{n:'Vakum İpeği',     ico:'≋', c:'#e0a8ff', e:{minMul:.10, alaMul:.08},
           d:'Endüstriyel dokuma: +%10 mineral, +%8 alaşım'},
  ozsu   :{n:'Kadim Özsu',      ico:'❂', c:'#ff5f6d', e:{hullMul:.10, spdMul:.08},
           d:'Gemi kaplaması: +%10 gövde, +%8 filo hızı'},
  tuz    :{n:'Boşluk Tuzu',     ico:'✦', c:'#a9d4ff', e:{shMul:.12, upMul:-.10},
           d:'Kalkan katalizörü: +%12 kalkan, −%10 filo bakımı'}
};
const LUX_KEYS = Object.keys(LUXURY);

/* ---------- yeraltı yatakları ---------- */
const DEPOSITS = [
  {id:'zengin_maden', n:'Zengin Mineral Damarı', g:{min:5}, w:14, on:['olu','ast','hab']},
  {id:'kristal',      n:'Kristal Oluşumu',       g:{min:3,ara:2}, w:8,  on:['olu','ast']},
  {id:'ergi_kaynagi', n:'Ergitilebilir Cevher',  g:{ala:2}, w:7,  on:['olu','ast']},
  {id:'gaz_kuyusu',   n:'Egzotik Gaz Kuyusu',    g:{ene:6}, w:12, on:['gaz']},
  {id:'jeotermal',    n:'Jeotermal Yarık',       g:{ene:4}, w:11, on:['olu','hab']},
  {id:'kalinti',      n:'Antik Kalıntı',         g:{ara:4}, w:6,  on:['olu','hab']},
  {id:'bereket',      n:'Bereketli Ovalar',      g:{yiy:5}, w:10, on:['hab']},
  {id:'nadir',        n:'Nadir Element Yatağı',  g:{min:2,ala:2}, w:6, on:['olu','gaz','ast']}
];

/* ---------- gemi sınıfları ---------- */
const SHIPS = {
  kor:{n:'Korvet',      ab:'KRV', rng:1, hull:70,  sh:18,  dmg:16,  spd:3.2, cost:{ala:32},           up:6.8, upA:.77, rol:'sav', sz:1},
  muh:{n:'Muhrip',      ab:'MHR', rng:1, hull:155, sh:48,  dmg:35,  spd:2.7, cost:{ala:72},           up:15.9, upA:1.68, rol:'sav', sz:2, tech:'m_muhrip'},
  kru:{n:'Kruvazör',    ab:'KRV2',rng:2, hull:340, sh:115, dmg:76,  spd:2.2, cost:{ala:155},          up:35.8, upA:3.64, rol:'sav', sz:3, tech:'m_kruvazor'},
  zir:{n:'Zırhlı',      ab:'ZRH', rng:3, hull:740, sh:270, dmg:168, spd:1.7, cost:{ala:330},          up:78.3, upA:7.84, rol:'sav', sz:4, tech:'m_zirhli'},
  hzir:{n:'Hiperkalkan Zırhlısı',ab:'HZR',rng:3,hull:740,sh:500,dmg:168,spd:1.7,cost:{ala:330,nul:4},up:96.7,upA:7.84,rol:'sav',sz:4,tech:'f_hiperkalkan',strategic:true},
  bil:{n:'Bilim Gemisi',ab:'BLM', rng:0, hull:45,  sh:0,   dmg:0,   spd:3.7, cost:{ala:24},           up:2.6, rol:'bilim',sz:1},
  kol:{n:'Koloni Gemisi',ab:'KLN',rng:0, hull:60,  sh:0,   dmg:0,   spd:2.2, cost:{ala:60,min:265},   up:0,  rol:'koloni',sz:2},
  ins:{n:'İnşaat Gemisi',ab:'İNŞ',rng:0, hull:55,  sh:0,   dmg:0,   spd:2.4, cost:{ala:45,min:90},    up:1.4, rol:'insaat',sz:1},
  /* FAZ 22: TAARRUZ ORDUSU — yörüngeden inen kara kuvveti.
     dmg:0 çünkü uzay muharebesinde savaşmaz; gücü `ground` alanında.
     Bireysel asker objesi YOK: bir gemi = bir tümen. */
  ord:{n:'Taarruz Ordusu',ab:'ORD',rng:0, hull:120, sh:10,  dmg:0,   spd:2.0, cost:{ala:70,min:120},   up:5.2, upA:.6, rol:'ordu', sz:2, ground:55},
  /* FAZ 24: SÜPER SİLAH. Silahsız (dmg:0) — uzay muharebesinde
     savunmasızdır, korunması gerekir. Yavaş, çok pahalı ve
     ateşlenmesi 6 ay sürer: düşmana durdurma şansı verir. */
  /* FAZ 31: Gövde 900→3200, kalkan 180→900. ÖLÇÜM: Colossus yola
     çıktığı İLK AY yok oluyordu — silahsız (dmg:0) olduğu için
     tek bir temasta imha ediliyor ve hiç hedefe varamıyordu.
     Artık dayanıklı bir kale: vuramaz ama kolay kolay ölmez. */
  col_s:{n:'Colossus',   ab:'CLS', rng:0, hull:3200, sh:900, dmg:0,   spd:1.1, cost:{ala:1400,min:2200}, up:120, upA:14, rol:'super', sz:5, tech:'m_yildiz'},

  /* ═══════════════════════════════════════════════════════════════
     FAZ 34 — HİÇLİK SÜRÜSÜ ORGANİK GEMİLERİ
     Yalnızca kriz tarafı kullanır (crisisOnly). Oyuncu ya da AI
     bunları inşa edemez; üretim menüsünde görünmezler.
     Tasarım zıtlığı: sürü dronu kalkansız ama etli, kraliçe ise
     yavaş ve devasa — kalkanları eritmek için yaratılmış.
     ═══════════════════════════════════════════════════════════════ */
  swarm_drone:{n:'Sürü Dronu', ab:'DRN', rng:0, hull:260, sh:0,   dmg:22, spd:4.4,
    cost:{ala:1}, up:0, rol:'sav', sz:1, crisisOnly:true, organik:true},
  swarm_queen:{n:'Sürü Kraliçesi', ab:'KRL', rng:0, hull:4800, sh:260, dmg:190, spd:1.3,
    cost:{ala:1}, up:0, rol:'sav', sz:5, crisisOnly:true, organik:true, shieldEat:true}
  /* FAZ 24: 't_doktrin' teknoloji kapısı KALDIRILDI. Tanıda
     1800 imparatorluk-ayın yalnız 260'ında AI o teknolojiye
     sahipti; ordular bu yüzden neredeyse hiç üretilmiyordu.
     Taarruz ordusu temel bir askerî araç olmalı. */
};

/* ---------- yapılar ---------- */
const FOCUS = {
  yonetim :{n:'Yönetim',  ico:'🏛', e:{etkFlat:1.5},           pen:{minMul:-.05,eneMul:-.05,yiyMul:-.05,alaMul:-.05,araMul:-.05}, d:'Etki +1.5/ay, tüm çıktı −%5. Başkent tipi koloni.'},
  sanayi  :{n:'Sanayi',   ico:'⚒', e:{minMul:.25,alaMul:.40,eneMul:.15}, pen:{yiyMul:-.12}, d:'Mineral +%25, alaşım +%40, enerji +%15, yiyecek −%12.'},
  arastir :{n:'Araştırma',ico:'🔬', e:{araMul:.30},             pen:{minMul:-.10}, d:'Araştırma +%30, mineral −%10.'},
  tarim   :{n:'Tarım',    ico:'🌾', e:{yiyMul:.30,growMul:.10}, pen:{}, d:'Yiyecek +%30, nüfus artışı +%10.'},
  garnizon:{n:'Garnizon', ico:'⚔', e:{defFlat:180},            pen:{minMul:-.05,alaMul:-.05,araMul:-.05,yiyMul:-.05,eneMul:-.05}, d:'Sistem savunması +180, tüm çıktı −%5. Sınır kolonisi.'}
};
/* terraform kademeleri: her kademe +12 yaşanabilirlik */
const TERRA_STEPS = [
  {min:420,  ene:260, ay:14},
  {min:760,  ene:480, ay:20},
  {min:1250, ene:820, ay:28}
];
const TERRA_BONUS = 12;

const FOCUS_NEUTRAL = {n:'Serbest', ico:'○', e:{}, pen:{}, d:'Henüz odak belirlenmedi.'};
const FOCUS_COOLDOWN = 30; // odak değişince 1 ay soğuma

const BUILDINGS = {
  maden  :{n:'Maden Ocağı',        c:{min:120}, up:1, g:{min:6},        max:6, d:'Kabuktan mineral çıkarır.'},
  santral:{n:'Enerji Santrali',    c:{min:110}, up:0, g:{ene:6},        max:6, d:'Yıldız enerjisini şebekeye aktarır.'},
  ciftlik:{n:'Hidroponik Çiftlik', c:{min:110}, up:1, g:{yiy:7},        max:5, d:'Nüfusu besler.'},
  lab    :{n:'Araştırma Laboratuvarı',c:{min:190},up:3,g:{ara:6},       max:6, d:'Bilim çıktısı üretir.'},
  dokum  :{n:'Alaşım Dökümhanesi', c:{min:210}, up:2, g:{ala:4.5}, u:{min:11}, max:6, d:'Mineralleri gemi alaşımına dönüştürür. Mineral yakar, alaşım verir.'},
  tersane:{n:'Tersane',            c:{min:260,ala:45}, up:2, g:{}, max:3, sp:'yard', d:'Bu sistemde gemi inşasına izin verir.'},
  kale   :{n:'Savunma Üssü',       c:{min:230,ala:70}, up:2, g:{}, max:4, sp:'def',  d:'Sisteme +180 savunma gücü ekler.'},
  arsiv  :{n:'Büyük Arşiv',       c:{min:280, ala:40}, up:3, g:{ara:4, etk:.8}, max:1,
           d:'Bilgi ve kültür merkezi: araştırma ve etki üretir.'},
  klinik :{n:'Genetik Klinik',    c:{min:230}, up:2, g:{}, max:1, sp:'grow',
           d:'Bu kolonide nüfus artışı +%35 hızlanır.'},
  kuyu   :{n:'Termal Kuyu',       c:{min:200}, up:1, g:{ene:9}, max:4, sp:'hot',
           d:'Volkanik ve ölü dünyalarda çok verimli enerji kaynağı.'},
  asansor:{n:'Uzay Asansörü',     c:{min:520, ala:140}, up:4, g:{}, max:1, sp:'lift',
           d:'Yörüngeye ucuz erişim: bu kolonideki tüm üretim +%18.'},
  habitat:{n:'Yörünge Habitatı', c:{min:340, ala:90}, up:3, g:{}, max:1, sp:'hab',
           d:'Yaşanamaz bir dünyanın yörüngesinde küçük bir yerleşim açar.'},
  fabrika:{n:'Tüketim Fabrikası', c:{min:170}, up:2, g:{tuk:6}, u:{min:4}, max:5,
           d:'Nüfusun ihtiyaç duyduğu tüketim mallarını üretir.'},
  liman  :{n:'Ticaret Limanı',     c:{min:180}, up:0, g:{ene:4,etk:.4}, max:3, d:'Enerji ve etki üretir, ticaret ağı kapasitesini +2 artırır.'},
  nullit_ocagi:{habOnly:true,n:'Nulllit Ocağı',c:{min:180,ala:30},up:2,g:{},max:1,tech:'m_nullit',deposit:'nul',d:'Nulllit yatağında ayda 1 birim. İşgücüne göre azalır.'},
  aether_ayirici:{n:'Aether Ayırıcısı',c:{min:220,ala:35},up:3,g:{},max:1,tech:'m_aether',deposit:'aet',d:'Aether yatağında ayda 1,25 birim. İşgücüne göre azalır.'},
  aether_reaktor:{n:'Aether Reaktörü',c:{min:240,ala:45,aet:3},up:1,g:{ene:12,ara:4},max:1,tech:'f_aether',strategic:true,d:'Ayda 12 enerji ve 4 araştırma üretir. İnşa sırasında 3 Aether Gazı tüketir.'},
  kuantum_lab:{materialV2:true,n:'Kuantum Ölçüm Laboratuvarı',c:{min:200,ala:35,qcr:3},up:3,g:{ara:9},max:1,tech:'f_sensor',strategic:true,d:'Tam işgücünde ayda 9 araştırma. İnşa ederken 3 Kuantum Kristali harcar.'},
  nano_isleme:{materialV2:true,habOnly:true,n:'Nanomateryal İşleme Tesisi',c:{min:150,ala:35},up:3,g:{},max:1,tech:'m_robot',deposit:'nan',d:'Ayda 1 Nanomateryal. Gezegenin işgücüne bağlı.'},
  nano_dokum:{materialV2:true,n:'Nanolif Döküm Hattı',c:{min:180,ala:40,nan:3},up:3,g:{ala:7},u:{min:5},max:1,tech:'m_dokum',strategic:true,d:'Tam işgücünde ayda 5 mineral işler ve 7 alaşım üretir. İnşa ederken 3 Nanomateryal harcar.'},
  plazma_hucresi:{materialV2:true,n:'Plazma Depolama Hücresi',c:{min:210,ala:45,exp:3},up:2,g:{ene:18},max:1,tech:'f_sensor',strategic:true,d:'Tam işgücünde ayda 18 enerji. İnşa ederken 3 Egzotik Plazma harcar.'},
  kuantum_ocagi:{materialV2:true,habOnly:true,n:'Kuantum Kristali Ocağı',c:{min:190,ala:40},up:3,g:{},max:1,tech:'m_robot',deposit:'qcr',d:'Kolonileştirilebilir dünyadaki Kuantum Kristali yatağında ayda 0,75 kristal. Gezegenin işgücüne bağlı.'},
  biyomadde_tesisi:{materialV2:true,habOnly:true,n:'Biyomadde Kültür Tesisi',c:{min:130,ala:25},up:2,g:{},max:1,tech:'t_tarim',deposit:'bio',d:'Ayda 1,5 Biyomadde; üretim için 2 yiyecek gerekir. Gezegenin işgücüne bağlı.'},
  biyomadde_bahcesi:{materialV2:true,n:'Kapalı Yaşam Bahçesi',c:{min:160,ala:25,bio:3},up:2,g:{yiy:12},max:1,tech:'t_yonetim',strategic:true,d:'Tam işgücünde ayda 12 yiyecek. İnşa ederken 3 Biyomadde harcar.'}
};

/* ---------- teknoloji ---------- */
const TECHS = {
  /* --- FİZİK --- */
  f_reaktor  :{b:'fiz',t:1,n:'Verimli Reaktörler',   c:580,  e:{eneMul:.15},        d:'+%15 enerji üretimi'},
  f_lazer1   :{b:'fiz',t:1,n:'Lazer Bataryaları',    c:670, sway:{f_kalkan1:1.20},  e:{dmgMul:.12},        d:'+%12 gemi hasarı'},
  f_kalkan1  :{b:'fiz',t:2,n:'Deflektör Kalkanları', c:1300, sway:{f_lazer2:1.15},  e:{shMul:.20},         d:'+%20 kalkan', r:['f_lazer1']},
  f_sensor   :{b:'fiz',t:2,n:'Derin Uzay Sensörleri',c:1190,  e:{sensor:1},          d:'+1 sistem menzil algılama', r:['f_reaktor']},
  f_lazer2   :{b:'fiz',t:3,n:'Parçacık Topları',     c:2840,  e:{dmgMul:.18},        d:'+%18 gemi hasarı', r:['f_lazer1']},
  f_kalkan2  :{b:'fiz',t:3,n:'Hiperkalkan Matrisi',  c:3320,  e:{shMul:.25},         d:'+%25 kalkan', r:['f_kalkan1']},
  f_delici   :{b:'fiz',t:3,n:'Kalkan Delici Işınlar',c:3520, sway:{f_kalkan2:1.25},  e:{eShMul:-.28},       d:'DÜŞMAN kalkanı -%28', r:['f_kalkan1']},
  f_harp     :{b:'fiz',t:4,n:'Elektronik Harp',      c:6390, e:{eDmgMul:-.20},      d:'DÜŞMAN hasarı -%20', r:['f_lazer2','f_sensor']},
  f_tunel    :{b:'fiz',t:4,n:'Sıfır Nokta Enerjisi', c:7500, e:{eneMul:.30,araMul:.10}, d:'+%30 enerji, +%10 araştırma', r:['f_reaktor','f_kalkan2']},
  f_sing     :{b:'fiz',t:5,n:'Tekillik Silahları',   c:16180, e:{dmgMul:.30,eShMul:-.15}, d:'+%30 hasar, düşman kalkanı -%15', r:['f_lazer2','f_delici']},

  /* --- TOPLUM --- */
  t_tarim    :{b:'top',t:1,n:'Tarım Devrimi',        c:520,  e:{yiyMul:.20},        d:'+%20 yiyecek'},
  t_yonetim  :{b:'top',t:1,n:'Merkezî Yönetim',      c:630,  e:{etkFlat:1},         d:'+1 etki/ay'},
  t_koloni   :{b:'top',t:2,n:'Kolonizasyon Protokolü',c:1250, sway:{t_doktrin:1.20,t_genetik:0.85}, e:{colCost:-.25,growMul:.15}, d:'Koloni gemisi -%25, büyüme +%15', r:['t_tarim']},
  t_diplo    :{b:'top',t:2,n:'Diplomatik Teamüller', c:1340,  e:{dipMul:.30},        d:'+%30 diplomatik ikna', r:['t_yonetim']},
  t_doktrin  :{b:'top',t:2,n:'Askerî Doktrin',       c:1430, sway:{t_koloni:1.20,m_muhrip:0.85},  e:{capFlat:24},        d:'+24 filo kapasitesi'},
  t_habitat  :{b:'top',t:2,n:'Yörünge Habitatları',  c:1340, e:{}, unlockHab:1,
               d:'İklim Mühendisliği önkoşulu. Yeni habitat İnşaat kültürü ile açılacak; kurulu habitatlar sürer.', r:['t_koloni']},
  t_terra1   :{b:'top',t:3,n:'İklim Mühendisliği',   c:2610, e:{}, terra:1,
               d:'Gezegenleri terraform etmeye başla (+12 yaşanabilirlik / kademe)', r:['t_habitat']},
  t_terra2   :{b:'top',t:4,n:'Gezegen Şekillendirme',c:5950, e:{}, terra:2,
               d:'Terraform 3. kademeye kadar sürdürülebilir', r:['t_terra1']},
  t_genetik  :{b:'top',t:3,n:'Genetik Uyarlama',     c:3070,  e:{habFlat:15},        d:'+%15 yaşanabilirlik', r:['t_koloni']},
  t_moral    :{b:'top',t:3,n:'Birlik Ritüelleri',    c:2840,  e:{etkFlat:1.5,stab:10}, d:'+1.5 etki, +10 istikrar', r:['t_yonetim']},
  t_lojistik :{b:'top',t:4,n:'Galaktik Lojistik',    c:5930, e:{capFlat:40,upMul:-.15}, d:'+40 kapasite, bakım -%15', r:['t_doktrin']},
  t_yukselis :{b:'top',t:4,n:'Yükseliş Teorisi',     c:7040, e:{araMul:.20,growMul:.20}, d:'+%20 araştırma ve büyüme', r:['t_genetik','t_moral']},
  t_federasyon:{b:'top',t:5,n:'Federasyon Anayasası',c:15170, e:{dipMul:.40,etkFlat:3}, d:'+%40 ikna, +3 etki', r:['t_diplo','t_lojistik']},

  /* --- MÜHENDİSLİK --- */
  m_robot    :{b:'muh',t:1,n:'Robotik İşçiler',      c:540, sway:{t_tarim:1.18,m_dokum:0.88},  e:{minMul:.20},        d:'+%20 mineral'},
  m_zirh1    :{b:'muh',t:1,n:'Sıkıştırılmış Zırh',   c:650,  e:{hullMul:.15},       d:'+%15 gövde'},
  m_muhrip   :{b:'muh',t:2,n:'Muhrip Gövdesi',       c:1250, sway:{m_zirh2:0.88},  e:{}, unlock:'muh',    d:'Muhrip sınıfı açılır', r:['m_zirh1']},
  m_dokum    :{b:'muh',t:2,n:'Gelişmiş Dökümhane',   c:1210, sway:{f_kalkan1:1.15,m_tezgah:0.85},  e:{alaMul:.45},        d:'+%45 alaşım', r:['m_robot']},
  m_warp     :{b:'muh',t:2,n:'Warp Sürücüleri',      c:1340,  e:{spdMul:.25},        d:'+%25 filo hızı'},
  m_zirh2    :{b:'muh',t:3,n:'Neutronyum Plaka',     c:3000,  e:{hullMul:.22},       d:'+%22 gövde', r:['m_zirh1']},
  m_kruvazor :{b:'muh',t:3,n:'Kruvazör Gövdesi',     c:3390,  e:{}, unlock:'kru',    d:'Kruvazör sınıfı açılır', r:['m_muhrip']},
  m_tezgah   :{b:'muh',t:3,n:'Otomatik Tezgâhlar',   c:3160,  e:{buildMul:.30,minMul:.12}, d:'İnşa +%30 hızlı, +%12 mineral', r:['m_dokum']},
  m_zirhli   :{b:'muh',t:4,n:'Zırhlı Gövdesi',       c:8380, e:{}, unlock:'zir',    d:'Zırhlı sınıfı açılır', r:['m_kruvazor','m_zirh2']},
  m_nanit    :{b:'muh',t:5,n:'Nanit Onarım Sistemleri',c:15660,e:{hullMul:.30,eDmgMul:-.10}, d:'+%30 gövde, düşman hasarı -%10', r:['m_zirhli']},

  /* --- 6. KADEME: geç oyun. Pahalı ve güçlü; ağacın erken bitmesini önler --- */
  f_boyut    :{b:'fiz',t:6,n:'Boyutlar Arası Fizik',  c:36080,  e:{dmgMul:.35, shMul:.25},
               d:'+%35 hasar, +%25 kalkan', r:['f_sing']},
  f_zaman    :{b:'fiz',t:6,n:'Zaman Bükücü Alanlar',  c:50600, e:{spdMul:.40, eDmgMul:-.15},
               d:'+%40 filo hızı, düşman hasarı −%15', r:['f_boyut']},
  t_yukselen :{b:'top',t:6,n:'Yükselen Uygarlık',     c:37840,  e:{araMul:.25, growMul:.20, stab:12},
               d:'+%25 araştırma, +%20 nüfus, +12 istikrar', r:['t_federasyon']},
  t_galaktik :{b:'top',t:6,n:'Galaktik Yönetişim',    c:52360, e:{etkFlat:5, dipMul:.35, capFlat:30},
               d:'+5 etki, +%35 ikna, +30 filo kapasitesi', r:['t_yukselen']},
  m_kuantum  :{b:'muh',t:6,n:'Kuantum Tersaneler',    c:38720,  e:{buildMul:.45, alaMul:.50},
               d:'İnşa +%45, alaşım +%50', r:['m_nanit']},
  m_yildiz   :{b:'muh',t:6,n:'Yıldız Mühendisliği',   c:56320, e:{hullMul:.35, eneMul:.35},
               d:'+%35 gövde, +%35 enerji', r:['m_kuantum']},
  /* FAZ 35: ölü dünyaları diriltmenin anahtarı — geç oyun amacı */
  m_gaia     :{b:'muh',t:6,n:'Gaia Mühendisliği',     c:62400, e:{growMul:.20, yiyMul:.25},
               d:'+%20 büyüme, +%25 yiyecek · parçalanmış dünyalar TERRAFORM edilebilir',
               r:['m_yildiz']}
};
// 93E: the original forty remain the science-victory contract.
const BASE_TECH_IDS = Object.freeze(Object.keys(TECHS));
Object.assign(TECHS, {
 m_nullit:{b:'muh',t:2,n:'Sıfır Noktası Malzeme Bilimi',c:960,r:['m_robot'],e:{},strategic:true,d:'Nulllit yatağında çıkarma tesisi kurmayı açar.'},
 m_aether:{b:'muh',t:2,n:'Egzotik Akışkan Mühendisliği',c:1050,r:['m_robot'],e:{},strategic:true,d:'Aether yatağında çıkarma tesisi kurmayı açar: inşaat gemisiyle Aether Yörünge Toplayıcısı (habitat gerekmez) ya da mevcut yörünge habitatında Aether Ayırıcısı.'},
 f_hiperkalkan:{b:'fiz',t:4,n:'Hiperkalkan Mühendisliği',c:4100,r:['m_zirhli','f_kalkan1'],e:{},strategic:true,d:'4 Nulllit ile 335 taban kalkanlı Hiperkalkan Zırhlısı üretilebilir.'},
 f_aether:{b:'fiz',t:3,n:'Gelişmiş Reaktör Katalizörleri',c:2400,r:['f_sensor'],e:{},strategic:true,d:'3 Aether Gazı tüketen Aether Reaktörü binasını açar.'},
 x_assault:{b:'muh',t:3,n:'Taarruz Eskortu',c:2600,r:['m_muhrip','t_doktrin'],e:{},unlock:'esk',d:'Taarruz Eskortu sınıfını açar.',requirements:[{kind:'ethic',key:'mil',sign:1}],origin:{kind:'ethic'}},
 x_shelter:{b:'fiz',t:3,n:'Sivil Savunma Ağı',c:2300,r:['f_kalkan1'],e:{defFlat:80},d:'Sistem savunması +80.',requirements:[{kind:'ethic',key:'mil',sign:-1}],origin:{kind:'ethic'}},
 x_automation:{b:'muh',t:3,n:'Deney Otomasyonu',c:2500,r:['m_robot','f_sensor'],e:{},d:'Otomasyon Laboratuvarı açılır.',requirements:[{kind:'ethic',key:'mat',sign:1}],origin:{kind:'ethic'}},
 x_sanctuary:{b:'top',t:3,n:'Birlik Külliyesi',c:2400,r:['t_moral'],e:{},d:'Birlik Külliyesi binası açılır.',requirements:[{kind:'ethic',key:'mat',sign:-1}],origin:{kind:'ethic'}},
 x_observer:{b:'fiz',t:3,n:'Derin Gözlem Ağı',c:2800,r:['f_sensor'],e:{},d:'İnşa gemileri Derin Gözlemevi kurabilir.',requirements:[{kind:'doctrine',values:['teknokrasi']},{kind:'ethic',key:'mat',sign:1}],origin:{kind:'doctrine'}},
 x_frontier:{b:'top',t:3,n:'Sınır İkmal Protokolü',c:2400,r:['t_koloni'],e:{colCost:-.10,capFlat:8},d:'Koloni gemisi maliyet çarpanı −0,10; filo kapasitesi +8.',requirements:[{kind:'doctrine',values:['yayilmaci']}],origin:{kind:'doctrine'}},
 x_machine:{b:'muh',t:3,n:'Sentetik Üretim Hücresi',c:2600,r:['m_dokum'],e:{},d:'Sentetik Üretim Hücresi binası açılır.',requirements:[{kind:'species',values:['machine']}],origin:{kind:'species'}},
 x_hive:{b:'top',t:3,n:'Ortak Biliş Düğümü',c:2400,r:['t_yonetim'],e:{},d:'Sinaps Merkezi binası açılır.',requirements:[{kind:'species',values:['hive']}],origin:{kind:'species'}},
 x_lithoid:{b:'muh',t:3,n:'Derin Kabuk Sondajı',c:2400,r:['m_robot'],e:{},d:'Derin Sondaj binası açılır.',requirements:[{kind:'species',values:['lithoid']}],origin:{kind:'species'}},
 x_biome:{b:'top',t:3,n:'Kapalı Biyom Döngüsü',c:2300,r:['t_tarim'],e:{},d:'Biyom Bahçesi binası açılır.',requirements:[{kind:'species',values:['aquatic','plantoid']}],origin:{kind:'species'}},
 x_avian:{b:'muh',t:3,n:'Hafif Seyir İskeleti',c:2500,r:['m_warp'],e:{spdMul:.12,upMul:-.04},d:'Filo hızı +%12, bakım −%4.',requirements:[{kind:'species',values:['avian']}],origin:{kind:'species'}},
 x_humanoid:{b:'top',t:3,n:'Uyarlanabilir Kurumlar',c:2400,r:['t_diplo'],e:{dipMul:.12,stab:4},d:'Diplomatik ikna +%12, istikrar +4.',requirements:[{kind:'species',values:['humanoid']}],origin:{kind:'species'}}
});
// 93E.1: permanent doctrine gates; ethics are intentionally independent.
Object.assign(TECHS, {
 d_admiralty:{b:'top',t:3,n:'Amirallik İkmal Standardı',c:2800,r:['t_doktrin'],e:{capFlat:12,upMul:-.05},d:'Filo kapasitesi +12; bakım çarpanı −0,05.',requirements:[{kind:'doctrine',values:['militarist']}],origin:{kind:'doctrine'}},
 d_accounts:{b:'muh',t:3,n:'Dağıtık İktisat Büroları',c:2600,r:['m_robot','t_diplo'],e:{},d:'İktisat Bürosu açılır: yerel enerji ve bilim üretimi.',requirements:[{kind:'doctrine',values:['tuccar']}],origin:{kind:'doctrine'}},
 d_deterrence:{b:'fiz',t:3,n:'Bölgesel Caydırıcılık',c:2900,r:['f_kalkan1','t_diplo'],e:{defFlat:120},d:'Sahip olunan sistemlerin savunmasına +120; Kale çarpanı uygulanır.',requirements:[{kind:'doctrine',values:['pasifist']}],origin:{kind:'doctrine'}},
 d_mobilization:{b:'muh',t:3,n:'Kesintisiz Seferberlik',c:3100,r:['m_zirh2','t_doktrin'],e:{hullMul:.10,militaryBuildMul:.08},d:'Gemi gövdesi +%10; askerî gemi üretim hızı çarpanı +0,08.',requirements:[{kind:'doctrine',values:['izolasyonist']}],origin:{kind:'doctrine'}},
 d_cells:{b:'fiz',t:3,n:'Bölmeli İstihbarat Hücreleri',c:2900,r:['f_sensor','t_yonetim'],e:{opCost:-.08,opBonus:.03},d:'Operasyon maliyet çarpanı −0,08; sabotaj başarı bonusu +3 puan.',requirements:[{kind:'doctrine',values:['kriminal']}],origin:{kind:'doctrine'}},
 d_synod:{b:'top',t:3,n:'Sinod Kurumları',c:2700,r:['t_moral'],e:{},d:'Sinod Evi açılır: yerel etki ve bilim üretimi.',requirements:[{kind:'doctrine',values:['teokrasi']}],origin:{kind:'doctrine'}}
});
Object.assign(BUILDINGS,{
 iktisat_b:{n:'İktisat Bürosu',c:{min:300,ala:45},up:3,g:{ene:8,ara:2},max:1,tech:'d_accounts',d:'Temel +8 yerel enerji ve +2 bilim; 4,8 enerji/ay bakım (taban 3 × 1,6). Nüfus, işgücü ve uygarlık çarpanları uygulanır. Ticaret stoklarını veya aktarımları değiştirmez.'},
 sinod_e:{n:'Sinod Evi',c:{min:310,ala:50},up:4,g:{etk:2,ara:3},max:1,tech:'d_synod',d:'Temel +2 etki ve +3 bilim; 6,4 enerji/ay bakım (taban 4 × 1,6). Nüfus, işgücü ve uygarlık çarpanları uygulanır.'}
});
/* KÜLTÜR-V3-AĞAÇLAR gemileri: silahsız destek. days = tasarımdaki yapım günü; gövde / kalkan / hız tasarımda yok (ÖNERİ). */
Object.assign(SHIPS,{
 ykg:{n:'Yedek Komuta Gemisi',ab:'YKG',rng:0,hull:160,sh:50,dmg:0,spd:2.4,cost:{min:240,ala:110},up:16,rol:'destek',sz:2,days:120,culture:'AK3'},
 den:{n:'Deney Gemisi',ab:'DEN',rng:0,hull:200,sh:60,dmg:0,spd:2.2,cost:{ala:320,min:200},up:30,upA:4,rol:'destek',sz:4,days:120,culture:'BE2'},
 nbt:{n:'Nanobot Onarım Gemisi',ab:'NBT',rng:0,hull:200,sh:60,dmg:0,spd:2.4,cost:{ala:280,min:240},up:22,rol:'destek',sz:3,days:150,culture:'BS2'},
 szm:{n:'Sızma Gemisi',ab:'SZM',rng:0,hull:60,sh:20,dmg:0,spd:3,cost:{ala:180,min:150},up:17,upA:0,rol:'destek',sz:1,days:105,culture:'SH0'},
 dro:{n:'Drone Ana Gemisi',ab:'DRO',rng:0,hull:300,sh:90,dmg:0,spd:1.9,cost:{ala:460,min:260},up:45,upA:6,rol:'destek',sz:4,days:180,culture:'BS1'},
 sen:{n:'Sentetik Muhafız Gemisi',ab:'SEN',rng:0,hull:280,sh:110,dmg:0,spd:2.4,cost:{ala:260,min:190},up:24,upA:4,rol:'destek',sz:3,days:135,culture:'BS3'},
 ksg:{n:'Kuşatma Gemisi',ab:'KSG',rng:0,hull:260,sh:80,dmg:0,spd:2,cost:{ala:170,min:170},up:28,upA:4,rol:'destek',sz:3,days:150,culture:'AT1'},
 /* BB4: tek kullanımlık. cost = özel materyal açık, costOff = kapalı dünya; bedeller ve 300 gün GEÇİCİ (KULTUR-V3-BOYUTSAL2-SONUC). */
 por:{n:'Boyutsal Portal Gemisi',ab:'POR',rng:0,hull:420,sh:140,dmg:0,spd:1.4,cost:{min:2400,ala:1500,ene:3000,nul:20,aet:20},costOff:{min:3600,ala:2400,ene:6000},up:90,upA:10,rol:'destek',sz:5,days:300,culture:'BB4'},
 tem:{n:'Ticaret Temsilcisi',ab:'TEM',rng:0,hull:120,sh:30,dmg:0,spd:2.6,cost:{min:120,ala:75},up:3,rol:'destek',sz:1,days:90,culture:'ET0'}
});
SHIPS.esk={n:'Taarruz Eskortu',ab:'ESK',rng:1,hull:120,sh:30,dmg:32,spd:3.3,cost:{ala:64},up:13.8,upA:1.5,rol:'sav',sz:2,tech:'x_assault'};
Object.assign(BUILDINGS,{
 oto_lab:{n:'Otomasyon Laboratuvarı',c:{min:280,ala:50},up:5,g:{ara:10},u:{tuk:1},max:1,tech:'x_automation',d:'Temel +10 bilim; 5 enerji ve 1 tüketim malı bakım. Nüfus/işgücü ve üretim çarpanları uygulanır.'},
 birlik_k:{n:'Birlik Külliyesi',c:{min:270,ala:35},up:3,g:{etk:1.6,ara:3},max:1,tech:'x_sanctuary',d:'Temel +1,6 etki ve +3 bilim; 3 enerji bakım. Üretim çarpanları uygulanır.'},
 sentetik_h:{n:'Sentetik Üretim Hücresi',c:{min:320,ala:60},up:5,g:{ala:7},u:{min:15},max:1,tech:'x_machine',d:'Temel +7 alaşım; 15 mineral ve 5 enerji bakım. İşgücü/üretim çarpanları uygulanır.'},
 sinaps_m:{n:'Sinaps Merkezi',c:{min:270,ala:40},up:3,g:{ara:8},u:{yiy:3},max:1,tech:'x_hive',d:'Temel +8 bilim; 3 yiyecek ve 3 enerji bakım. İşgücü/üretim çarpanları uygulanır.'},
 derin_s:{n:'Derin Sondaj',c:{min:280,ala:50},up:4,g:{min:12},max:1,tech:'x_lithoid',d:'Temel +12 mineral; 4 enerji bakım. İşgücü/üretim çarpanları uygulanır.'},
 biyom_b:{n:'Biyom Bahçesi',c:{min:260,ala:35},up:3,g:{yiy:10,ara:2},max:1,tech:'x_biome',d:'Temel +10 yiyecek ve +2 bilim; 3 enerji bakım. İşgücü/üretim çarpanları uygulanır.'}
});
/* UZAY-ALTYAPI.0 A4: kolonileştirilebilir dünyadaki Nötroniyum / Egzotik Plazma yatağının koloni tesisleri (yalnız V2 galaksisi,
   yalnız kolonileştirilebilir sınıf). Bedel / bakım yörünge eşdeğerinden (#115 denge tablosu: koloni yolu daha kısa sürer, daha az
   enerji ister, işgücüne bağlıdır). Mevcut anahtarların sırası değişmez (sona eklenir). */
Object.assign(BUILDINGS,{
 notron_isleme:{materialV2:true,habOnly:true,n:'Nötroniyum İşleme Tesisi',c:{min:250,ala:60},up:4,g:{},max:1,tech:'m_dokum',deposit:'neu',d:'Kolonileştirilebilir dünyadaki Nötroniyum yatağında ayda 0,5 Nötroniyum. Gezegenin işgücüne bağlı.'},
 plazma_ayirici:{materialV2:true,habOnly:true,n:'Plazma Ayırıcısı',c:{min:200,ala:40},up:3,g:{},max:1,tech:'f_reaktor',deposit:'exp',d:'Kolonileştirilebilir dünyadaki Egzotik Plazma yatağında ayda 1,25 plazma. Gezegenin işgücüne bağlı.'}
});

const STANCE = {
  agresif :{n:'AGRESİF', ico:'⚔', dmg:1.15, take:1.10, kac:0,   d:'Hasar +%15, alınan hasar +%10. Asla geri çekilmez.'},
  savunma :{n:'SAVUNMA', ico:'🛡', dmg:0.90, take:0.80, kac:.25, d:'Hasar −%10, alınan hasar −%20. Gövde %25 altına düşerse ricat eder.'}
};
const RANGE_NAMES = {3:'UZAK MENZİL', 2:'ORTA MENZİL', 1:'YAKIN MUHAREBE'};

const BRANCH = {fiz:{n:'FİZİK',c:'#8b7bff'}, top:{n:'TOPLUM',c:'#6ff2c8'}, muh:{n:'MÜHENDİSLİK',c:'#ff9b3d'}};

/* ---------- karakter özellikleri ---------- */
const TRAITS = {
  ustun_zeka   :{n:'Üstün Zekâ',        c:2, e:{araMul:.15},  d:'+%15 araştırma'},
  endustriyel  :{n:'Endüstriyel',       c:2, e:{minMul:.15},  d:'+%15 mineral'},
  verimli      :{n:'Verimli Metabolizma',c:1,e:{yiyMul:.15},  d:'+%15 yiyecek'},
  savascı      :{n:'Savaşçı Ruh',       c:2, e:{dmgMul:.12},  d:'+%12 gemi hasarı'},
  dayanikli    :{n:'Dayanıklı',         c:2, e:{hullMul:.15}, d:'+%15 gövde'},
  hizli_ureyen :{n:'Hızlı Üreyen',      c:2, e:{growMul:.25}, d:'+%25 nüfus artışı'},
  uyumlu       :{n:'Uyumlu',            c:2, e:{habFlat:10},  d:'+%10 yaşanabilirlik'},
  karizmatik   :{n:'Karizmatik',        c:2, e:{dipMul:.25,etkFlat:.5}, d:'+%25 ikna, +0.5 etki'},
  tuccar       :{n:'Tüccar Kanı',       c:2, e:{eneMul:.18},  d:'+%18 enerji'},
  gocebe       :{n:'Göçebe',            c:1, e:{spdMul:.15},  d:'+%15 filo hızı'},
  kirilgan     :{n:'Kırılgan',          c:-2,e:{hullMul:-.15},d:'−%15 gövde'},
  yavas_ureyen :{n:'Yavaş Üreyen',      c:-2,e:{growMul:-.25},d:'−%25 nüfus artışı'},
  obur         :{n:'Obur',              c:-1,e:{yiyMul:-.15}, d:'−%15 yiyecek'},
  itici        :{n:'İtici',             c:-2,e:{dipMul:-.30}, d:'−%30 ikna'},
  savurgan     :{n:'Savurgan',          c:-1,e:{eneMul:-.15}, d:'−%15 enerji'},

  /* ═══════════════════════════════════════════════════════════════
     FAZ 77A — GENETİK ÖZELLİKLER
     Mevcut 15 trait korundu; 13 yeni özellik eklendi.
     Maliyet işareti mevcut sistemle uyumlu: c > 0 puan HARCAR,
     c < 0 puan KAZANDIRIR.
     ═══════════════════════════════════════════════════════════════ */
  tutumlu      :{n:'Tutumlu Metabolizma', c:1, e:{upMul:-.15},
                 d:'Bakım tüketimi −%15', zit:['doyumsuz']},
  cevher_sezgi :{n:'Cevher Sezgisi',      c:1, e:{minMul:.10},
                 d:'Maden üretimi +%10', zit:['cevher_kor']},
  elektrotrof  :{n:'Elektrotrof Doku',    c:1, e:{eneMul:.10},
                 d:'Enerji üretimi +%10', zit:['savurgan']},
  bereketli    :{n:'Bereketli',           c:2, e:{growMul:.15},
                 d:'Nüfus artışı +%15', zit:['yavas_cogalan','yavas_ureyen']},
  ogrenen_sinaps:{n:'Öğrenen Sinapslar',  c:2, e:{colShock:-.50},
                 d:'Koloni şoku yarı yarıya kısalır'},
  uzun_omurlu  :{n:'Uzun Ömürlü',         c:1, e:{araMul:.10},
                 d:'Araştırma +%10', zit:['kisa_omurlu']},
  savas_korosu :{n:'Savaş Korosu',        c:2, e:{rofMul:.06, capMul:.10},
                 d:'Ateş hızı +%6, filo kapasitesi +%10'},

  doyumsuz     :{n:'Doyumsuz Metabolizma', c:-1, e:{upMul:.20},
                 d:'Bakım tüketimi +%20', zit:['tutumlu']},
  cevher_kor   :{n:'Cevher Körlüğü',      c:-1, e:{minMul:-.10},
                 d:'Maden üretimi −%10', zit:['cevher_sezgi','endustriyel']},
  kisa_omurlu  :{n:'Kısa Ömürlü',         c:-1, e:{araMul:-.10},
                 d:'Araştırma −%10', zit:['uzun_omurlu','ustun_zeka']},
  yavas_cogalan:{n:'Yavaş Çoğalan',       c:-2, e:{growMul:-.15},
                 d:'Nüfus artışı −%15', zit:['bereketli','hizli_ureyen']},
  sinyal_sizinti:{n:'Sinyal Sızıntısı',   c:-1, e:{foeSpd:-.15},
                 d:'Düşman toprağında filo hızı −%15'},
  savas_panigi :{n:'Savaş Paniği',        c:-2, e:{warTuk:.15},
                 d:'Savaşta tüketim gideri +%15'}
};

/* Arayüzde okunabilir etiketler — hem trait hem doktrin/fizyoloji
   kartları bu tabloyu kullanır. */
/* ═══ FAZ 82: PUAN mı YÜZDE mi? ═══
   KÖK NEDEN: kurulum kartları `stab` dışındaki HER değeri ×100
   yapıp % ekliyordu. trustCap:10 bir PUAN (güven tavanına +10)
   ama ekranda "+1000%" olarak görünüyordu. Önceki fazlarda
   silinmemesinin sebebi de bu: değer doğruydu, yalnız BİÇİMİ
   yanlıştı — kimse veriyi aramadı, herkes metni aradı.
   Bu tablo hangi anahtarların düz sayı olduğunu tek yerde
   tanımlıyor; üç kart tipi de buradan okuyor. */
const FLAT_KEYS = {
  stab:1, sensor:1, trustCap:1, trustStart:1, capFlat:1, etkFlat:1,
  eneFlat:1, habFlat:1, newColStab:1, colShock:1,
  /* FAZ 82: habBonus da düz puan — "Uyumlu" traiti +1000%
     görünüyordu. Adı habFlat'tan farklı olduğu için ilk taramada
     kaçmıştı; ikisi de aynı şeyi ifade ediyor. */
  habBonus:1, minFlat:1, alaFlat:1, araFlat:1, yiyFlat:1
};

const TRAIT_LABEL = {
  araMul:'Araştırma', minMul:'Maden', eneMul:'Enerji', yiyMul:'Yiyecek',
  dmgMul:'Gemi hasarı', rofMul:'Ateş hızı', hullMul:'Gövde',
  growMul:'Nüfus artışı', habFlat:'Yaşanabilirlik', habBonus:'Yaşanabilirlik',
  dipMul:'Diplomasi', etkFlat:'Etki', etkMul:'Etki', spdMul:'Filo hızı',
  upMul:'Bakım gideri', capMul:'Filo kapasitesi', colShock:'Koloni şoku',
  foeSpd:'Düşman toprağında hız', warTuk:'Savaşta tüketim',
  stab:'İstikrar', sensor:'Sensör menzili', tradeMul:'Ticaret',
  opCost:'Casusluk bedeli', shipSpeed:'Gemi üretimi',
  borderMul:'Sınır büyümesi', newColStab:'Yeni koloni istikrarı',
  trustCap:'Güven tavanı', trustStart:'Başlangıç güveni',
  colCost:'Kolonileştirme maliyeti'   // BETA-GALAXY.0: oyuncuya kod terimi gösterilmez
};

/* Makine Ağında "nüfus artışı" montajdır; yiyecek etkileri enerjiye kayar */
function traitLabelFor(e, key){
  const makine = e && (typeof physioOf === 'function') &&
                 physioOf(e) && physioOf(e).makine;
  if (makine && key === 'growMul') return 'Montaj hızı';
  if (makine && key === 'yiyMul')  return 'Yiyecek (bu tür kullanmaz)';
  return TRAIT_LABEL[key] || key;
}

/* Seçilemez zıt çiftler — iki yönlü çalışır */
function traitConflict(list, key){
  const T = Object.hasOwn(TRAITS,key)&&TRAITS[key];
  if (!T) return null;
  const opposite={verimli:['obur'],dayanikli:['kirilgan'],karizmatik:['itici'],tuccar:['savurgan'],hizli_ureyen:['yavas_ureyen','yavas_cogalan']};
  for(const k of list)if(opposite[key]?.includes(k)||opposite[k]?.includes(key))return k;
  for (const k of list){
    if (T.zit && T.zit.includes(k)) return k;
    const O = TRAITS[k];
    if (O && O.zit && O.zit.includes(key)) return k;
  }
  return null;
}

/* Negatif traitlerin kazandırabileceği toplam puan tavanı */
const TRAIT_NEG_MAX = 3;
const TRAIT_MAX = 5;
const TRAIT_NEG_COUNT = 2;

function traitNegGain(list){
  return list.reduce((a,t)=> a + (TRAITS[t] && TRAITS[t].c < 0 ? -TRAITS[t].c : 0), 0);
}
function traitNegCount(list){
  return list.filter(t => TRAITS[t] && TRAITS[t].c < 0).length;
}

/* Bir trait seçilebilir mi? Sebebiyle döner. */
function canPickTrait(list, key, identity=null){
  const T = Object.hasOwn(TRAITS,key)&&TRAITS[key];
  if (!T) return {ok:false, why:'Bilinmeyen özellik'};
  if (list.includes(key)) return traitCost(list.filter(k=>k!==key))<=TRAIT_BUDGET?{ok:true,kaldir:true}:{ok:false,why:'Önce bu olumsuz özellikten kazandığın puanları boşalt'};
  if(identity&&!traitUseful(identity,key))return {ok:false,why:'Bu özellik türün veya doktrinin kullandığı mekaniklerle uyumlu değil'};
  if (list.length >= TRAIT_MAX)
    return {ok:false, why:'En fazla ' + TRAIT_MAX + ' özellik'};
  const cak = traitConflict(list, key);
  if (cak) return {ok:false, why:TRAITS[cak].n + ' ile birlikte alınamaz'};
  if (T.c < 0){
    if (traitNegCount(list) >= TRAIT_NEG_COUNT)
      return {ok:false, why:'En fazla ' + TRAIT_NEG_COUNT + ' olumsuz özellik'};
    if (traitNegGain(list) + (-T.c) > TRAIT_NEG_MAX)
      return {ok:false, why:'Olumsuz özellikler en çok +' + TRAIT_NEG_MAX + ' puan verir'};
  } else {
    if (traitCost(list) + T.c > TRAIT_BUDGET)
      return {ok:false, why:'Puan yetmiyor'};
  }
  return {ok:true};
}

/* ---------- ETİK EKSENLERİ (ideoloji) ----------
   Her eksen -3..+3. Pozitif tarafta 'ea', negatif tarafta 'eb' etkileri
   kaydırma miktarıyla çarpılarak uygulanır.                            */
const ETHICS = {
  mil:{n:'ASKERÎ DURUŞ', a:'MİLİTARİST', b:'PASİFİST',
       da:'Savaş bir sanattır. Filo güçlü, dil sivri.',
       db:'Silah son çaredir. Masada kazanılan savaş, kazanılmamış sayılmaz.',
       ea:{dmgMul:.055, hullMul:.030, dipMul:-.070},
       eb:{dmgMul:-.030, dipMul:.110, stab:2, etkFlat:.15}},
  aut:{n:'YÖNETİM BİÇİMİ', a:'OTORİTER', b:'EGALİTER',
       da:'Tek el, tek yön. İtaat istikrar getirir.',
       db:'Her ses sayılır. Özgür halk daha hızlı çoğalır ve düşünür.',
       ea:{stab:4.5, growMul:-.035, etkFlat:.22, minMul:.020},
       eb:{growMul:.055, araMul:.030, stab:-2, yiyMul:.020}},
  mat:{n:'DÜNYA GÖRÜŞÜ', a:'MATERYALİST', b:'RUHANİ',
       da:'Evren ölçülebilir. Yeterince veri, yeterince güç demektir.',
       db:'Yıldızların ardında bir irade var. Ona hizmet eden güçlenir.',
       ea:{araMul:.065, etkFlat:-.18, alaMul:.020},
       eb:{etkFlat:.55, araMul:-.030, stab:2.5, growMul:.020}},
  /* ═══════════════════════════════════════════════════════════
     FAZ 48 — DÖRDÜNCÜ EKSEN: DİPLOMATİK AHLAK
     Dürüst devlet masada kazanır, gölgede kaybeder.
     Sahtekâr devlet gölgede kazanır, masada bedel öder.
     ═══════════════════════════════════════════════════════════ */
  ahl:{n:'DİPLOMATİK AHLAK', a:'DÜRÜST', b:'SAHTEKÂR',
       da:'Sözümüz senettir. Güven en sağlam zırhtır.',
       db:'Gerçek, işine yaradığı kadar gerçektir.',
       ea:{trustCap:15, tradeMul:.10, opCost:.15},
       eb:{opBonus:.10, opRisk:-.05, trustStart:-15}}
};
/* ---------- ETİK EŞİK YETENEKLERİ ----------
   Kaydırma 2 veya 3'e ulaştığında oyun KURALLARINI değiştiren
   yetenekler açılır. Etikler artık sadece çarpan değil.        */
const ETHIC_PERKS = {
  mil:{
    pos:[  // MİLİTARİST
      {lvl:2, k:'freeWar',   n:'Savaş Hakkı',       d:'Savaş ilanı etki maliyeti yok; savaş yorgunluğu yarı hızda birikir.'},
      {lvl:3, k:'warEconomy',n:'Savaş Ekonomisi',   d:'Filo kapasitesi +%25; savaştayken alaşım üretimi +%20.'}
    ],
    neg:[  // PASİFİST
      {lvl:2, k:'peaceAlways',n:'Barış Doktrini',   d:'Barış teklifin ASLA reddedilmez; savunmada +%20 gövde.'},
      {lvl:3, k:'condemn',    n:'Galaktik Kınama',  d:'Sana savaş açan herkes tüm galakside −20 ilişki kaybeder.'}
    ]},
  aut:{
    pos:[  // OTORİTER
      {lvl:2, k:'ironWill', n:'Demir İrade',        d:'İstikrar cezaları yarıya iner; koloni odağı anında değişir.'},
      {lvl:3, k:'noCoup',   n:'Mutlak Otorite',     d:'Fraksiyon gücü −%40; darbe olamaz.'}
    ],
    neg:[  // EGALİTER
      {lvl:2, k:'migration',n:'Serbest Göç',        d:'Yeni koloniler +3 nüfusla kurulur; nüfus artışı +%10.'},
      {lvl:3, k:'consensus',n:'Uzlaşı Kültürü',     d:'Tüm fraksiyonlar +20 memnuniyetle başlar ve daha yavaş kızar.'}
    ]},
  mat:{
    pos:[  // MATERYALİST
      {lvl:2, k:'labFocus', n:'Laboratuvar Devleti',d:'Teknoloji çapraz etkileri (sway) %50 daha güçlü; anomali şansı +%50.'},
      {lvl:3, k:'overclock',n:'Aşırı Hızlandırma',  d:'Bir araştırma dalını iki katına hızlandırabilirsin (diğerleri yavaşlar).'}
    ],
    neg:[  // RUHANİ
      {lvl:2, k:'faith',    n:'Kutsal Düzen',       d:'Etki üretimi +%60; mal kıtlığı istikrarı vurmaz.'},
      {lvl:3, k:'zeal',     n:'Kutsal Coşku',       d:'Tüm kolonilerde istikrar tabanı 60; kuşatmada moral düşmez.'}
    ]},
  /* ═══ ONARIM: DÖRDÜNCÜ EKSENİN EŞİK YETENEKLERİ ═══
     ÇÖKME KÖK NEDENİ: Faz 48'de ETHICS'e dördüncü eksen (ahl)
     eklendi ama ETHIC_PERKS'e eklenmedi. Etik sekmesi her eksen
     için ETHIC_PERKS[ax].pos okuduğundan, kullanıcı ahl ekseninde
     SIFIR DIŞI bir değer seçer seçmez
       "Cannot read properties of undefined (reading 'pos')"
     fırlatıp render'ı yarıda kesiyordu. Sekme boş kalıyor,
     sonraki geçişler de kilitleniyordu.
     Sıfırdayken hata çıkmadığı için ilk açılışta sorun görünmüyordu. */
  ahl:{
    pos:[  // DÜRÜST
      {lvl:2, k:'openBooks',  n:'Açık Defterler',
       d:'Anlaşmaların ASLA bozulmaz sayılır: müttefiklerinle ilişki ayda +1 artar.'},
      {lvl:3, k:'wordIsBond', n:'Sözün Senedin',
       d:'Güven tavanı +30; sana yapılan casusluk ifşa olduğunda galaksi seni destekler.'}
    ],
    neg:[  // SAHTEKÂR
      {lvl:2, k:'ghostNet',   n:'Hayalet Ağ',
       d:'Ajanların yakalanma riski −%10; ifşa olsan bile fail belirsiz kalabilir.'},
      {lvl:3, k:'puppetMaster',n:'Kuklacı',
       d:'Sahte bayrak operasyonlarında inandırıcılık +%40; şantaj bedeli yarıya iner.'}
    ]}
};
/* bir imparatorluk belirli bir etik yeteneğine sahip mi? */
function hasPerk(e, key){
  if (!e || !e.ethics) return false;
  for (const ax in ETHIC_PERKS){
    const v = e.ethics[ax] || 0;
    /* ZIRH: eksen ETHIC_PERKS'te tanımlı değilse sessizce atla */
    const PK = ETHIC_PERKS[ax];
    const side = !PK ? null : (v > 0 ? PK.pos : v < 0 ? PK.neg : null);
    if (!side) continue;
    const n = Math.abs(v);
    for (const pk of side) if (pk.k === key && n >= pk.lvl) return true;
  }
  return false;
}
function perksOf(e){
  const out = [];
  if (!e || !e.ethics) return out;
  for (const ax in ETHIC_PERKS){
    const v = e.ethics[ax] || 0;
    if (!v) continue;
    const PK2 = ETHIC_PERKS[ax];
    if (!PK2) continue;                       // ZIRH
    const side = v > 0 ? PK2.pos : PK2.neg;
    const n = Math.abs(v);
    for (const pk of side) if (n >= pk.lvl) out.push(pk);
  }
  return out;
}

const ETHIC_MAX = 3;      // eksen başına uç değer
/* FAZ 52: doktrin havuzu 4 puan. 1+1+1+1, 2+1+1 ve 2+2
   kombinasyonlarına izin verir; 4 eksen × 2 seviye. */
const ETHIC_BUDGET = 4;   // toplam mutlak kaydırma bütçesi

/* ---------- CIVIC'LER ----------
   e{}   : doğrudan modifikatör
   flag  : oyun kurallarını değiştiren özel mekanik
   sars  : oyun tarzını kökten değiştiren "sarsıcı" civic          */
const CIVICS = {
  /* ═══════════════════════════════════════════════════════════════════
     FAZ 77B — SİVİL POLİTİKALAR REVİZYONU
     Eski 34 kalemlik havuz 13'e indirildi. ANAHTARLAR VE flag'LER
     KORUNDU: hasCivic() 128 yerde `flag` üzerinden sorguluyor, o
     yüzden mekanik bağlantılar kırılmadı. Kaldırılan civic'lerin
     kodu ölü kalmıyor — hasCivic false döndüğü için sessizce
     devre dışı.

     YUVA KURALI: her imparatorluğun 2 yuvası var.
       normal civic  → 1 yuva  (slot:1)
       ⚡ radikal      → 2 yuva (slot:2, sars:1) — tek başına alınır
     ═══════════════════════════════════════════════════════════════════ */

  /* ────────────── NORMAL (1 yuva) ────────────── */
  burokrasi  :{n:'Bürokratik Verimlilik', ico:'🏛', slot:1, flag:'slots',
               e:{buildMul:.10},
               d:'+2 yapı slotu, gezegen inşaat hızı +%10'},

  /* NOT: flag 'seedPop' — economy.js:1032 zaten bu bayrağı arıyor,
     yeni bir ad uydurmak yerine mevcut kancaya bağlandı. */
  gen_oncu   :{n:'Gen Öncüleri', ico:'🧬', slot:1, flag:'seedPop',
               e:{},
               d:'Yeni koloniler 3 yerine 7 nüfusla kurulur'},

  kale_dok   :{n:'Kale Doktrini', ico:'🛡', slot:1, flag:'fortress',
               e:{},
               d:'Yıldız üssü/kale maliyeti −%40, savunma platformu gücü +%50'},

  sinyal_avci:{n:'Sinyal Avcısı', ico:'📡', slot:1, flag:'scan',
               e:{sensor:1},
               d:'Tarama hızı +%45, anomali bulma şansı belirgin artar'},

  maden_lonca:{n:'Madencilik Loncaları', ico:'⛏', slot:1, flag:'minerguild',
               e:{minMul:.20},
               d:'Tüm maden üretimi +%20'},

  golge_kons :{n:'Gölge Konseyi', ico:'🏴', slot:1, flag:'shadow',
               e:{opCost:-.30},
               d:'Casusluk ve anlaşma etki maliyeti −%30. Resmî savaş ilanı kapalıdır.'},

  lojistik_k :{n:'Lojistik Komiserliği', ico:'📦', slot:1, flag:'logistics',
               e:{upMul:-.15, capMul:.15},
               d:'Filo bakımı −%15, filo kapasitesi +%15'},

  enkaz_muh  :{n:'Enkaz Mühendisliği', ico:'♻', slot:1, flag:'salvage',
               e:{},
               d:'Yok edilen düşman gemilerinin alaşım maliyetinin %15\'i iade edilir'},

  /* ────────────── ⚡ RADİKAL (2 yuva) ────────────── */
  panoptikon :{n:'Panoptikon', ico:'👁', slot:2, sars:1, flag:'panopt',
               e:{sensor:2},
               d:'⚡ Savaş sisi tamamen kalkar — tüm galaksiyi görürsün.',
               bedel:'Tanıştığın her devletle ilişkin −100 başlar. ' +
                     'Kimse sana güvenmez; galaksi seni gözetleyici bilir.'},

  kan_hukuku :{n:'Kan Hukuku', ico:'🩸', slot:2, sars:1, flag:'blood',
               e:{},
               d:'⚡ Savaştayken filolar +%15 hasar, tersaneler +%25 üretim hızı.',
               bedel:'"Barış Yap" sana tamamen kapalıdır. Başlattığın savaş ' +
                     'ancak bir taraf yok olunca biter.'},

  taht_gemi  :{n:'Taht Gemisi', ico:'👑', slot:2, sars:1, flag:'throneship',
               e:{},
               d:'⚡ Başkentin bir gezegen değil, devasa bir Amiral Gemisidir. ' +
                 'Bulunduğu sistemdeki kolonilere +%15 üretim verir.',
               bedel:'Gemi yok edilirse imparatorluk 12 ay boyunca −%50 ' +
                     'üretim cezası yer — hanedan felç olur.'},

  tek_urun   :{n:'Tek Ürün Ekonomisi', ico:'💎', slot:2, sars:1, flag:'mono',
               e:{},
               d:'⚡ Seçtiğin kaynağın üretimi +%60.',
               bedel:'Diğer iki kaynağın üretimi −%40 düşer. Tek ayak ' +
                     'üstünde duran ekonomi kırılgandır.'},

  yildiz_yiyen:{n:'Yıldız Yiyen Ekonomi', ico:'🌟', slot:2, sars:1, flag:'devourer',
               e:{},
               d:'⚡ Gezegenleri tüketebilirsin — yaşanamaz enkaza dönüşür, ' +
                 'karşılığında devasa kaynak verir.',
               bedel:'Maden istasyonların %40 verimle çalışır. Açlık sayacı ' +
                     'her yıl artar; gezegen yemezsen üretim ve ateş hızın çöker.'}
};

/* Yuva hesabı — radikal civic iki yuva birden kaplar */
const CIVIC_SLOTS = 2;
function normalizeNewEthics(raw,random=null){
 const et=Object.fromEntries(Object.keys(ETHICS).map(k=>[k,clamp(Math.round(Number(raw?.[k])||0),-ETHIC_MAX,ETHIC_MAX)]));
 while(Object.values(et).reduce((n,v)=>n+Math.abs(v),0)>ETHIC_BUDGET){
  const axes=Object.keys(et).filter(k=>et[k]);const key=random?axes[Math.floor(random()*axes.length)]:axes.sort((a,b)=>Math.abs(et[b])-Math.abs(et[a])||a.localeCompare(b))[0];et[key]-=Math.sign(et[key]);
 }return et;
}
function identityEatsFood(e){const bio=RACES[e?.race]?.bio,ph=physioOf(e);return bio!=='makine'&&bio!=='litoit'&&!['mineral','enerji'].includes(ph?.yiyer);}
function traitUseful(e,id){if(['verimli','obur'].includes(id)&&!identityEatsFood(e))return false;return id!=='itici'||!isPurifier(e);}
function normalizeNewTraits(raw,e){
 const list=[],keys=[...new Set(Array.isArray(raw)?raw:[])].filter(k=>Object.hasOwn(TRAITS,k));
 keys.sort((a,b)=>Number(TRAITS[a].c>=0)-Number(TRAITS[b].c>=0));
 for(const key of keys)if(canPickTrait(list,key,e).ok)list.push(key);return list;
}
function normalizeNewCivics(raw,identity=null){const list=[];for(const key of Array.isArray(raw)?raw:[])if(!list.includes(key)&&canPickCivic(list,key,identity).ok)list.push(key);return list;}
function combatIdentityMul(e){
 return Math.max(.1,1+(e.mods.rofMul||0))*(typeof hungerMul==='function'?hungerMul(e):1)*(hasCivic(e,'blood')&&Object.values(e.war||{}).some(Boolean)?1.15:1);
}
function assignAIIdentities(cfg){
 for(const e of G.emps){
  if(!e.ai||e.wild||e.crisisSide)continue;
  const random=mulberry32(identityHash('identity96e1:'+cfg.seed+':'+e.id)),base=RACES[e.race].eth||{};
  const raw=Object.fromEntries(Object.keys(ETHICS).map(k=>[k,k==='ahl'?Math.floor(random()*7)-3:(base[k]||0)+Math.round((random()-.5)*2)]));
  e.ethics=normalizeNewEthics(raw,random);delete e._pers;delete e._persAt;e._prof=null;personaOf(e);
  // Weighted sampling without replacement; every candidate retains a chance.
  const scores={war:.4+RACES[e.race].agr,sci:.5+Math.max(0,RACES[e.race].e.araMul||0)*2,
   eco:.5+Math.max(0,RACES[e.race].e.minMul||0)+Math.max(0,RACES[e.race].e.eneMul||0),dip:.3+RACES[e.race].dip,
   turtle:e.origin==='kapali'||e.origin==='kusatilmis'?1.3:.5,exp:.5+RACES[e.race].exp,spy:e.ethics.ahl<0?1.3:.4};
  const pickWeighted=(keys,weight)=>{const values=keys.map(k=>Math.max(.05,weight(k))*(.7+random()*.6));let at=random()*values.reduce((a,b)=>a+b,0);for(let i=0;i<keys.length;i++){at-=values[i];if(at<=0)return keys[i];}return keys.at(-1);};
  const civicFocus={burokrasi:'eco',gen_oncu:'exp',kale_dok:'turtle',sinyal_avci:'sci',maden_lonca:'eco',golge_kons:'spy',lojistik_k:'war',enkaz_muh:'war',panoptikon:'spy',kan_hukuku:'war',taht_gemi:'turtle',tek_urun:'eco',yildiz_yiyen:'eco'};
  e.civics=[];const radical=random()<.22;
  const pool=Object.keys(CIVICS).filter(k=>!!CIVICS[k].sars===radical&&!(k==='golge_kons'&&isPurifier(e)));
  while(civicUsed(e.civics)<CIVIC_SLOTS){const eligible=pool.filter(k=>!e.civics.includes(k)&&canPickCivic(e.civics,k,e).ok);if(!eligible.length)break;e.civics.push(pickWeighted(eligible,k=>scores[civicFocus[k]]));}
  if(hasCivic(e,'mono'))e.monoRes=pickWeighted(identityEatsFood(e)?['min','ene','yiy']:['min','ene'],k=>k==='min'?scores.eco:k==='ene'?scores.dip:.5);
  const traitWeight=k=>{const m=TRAITS[k].e;return .5+(m.araMul||0)*scores.sci*4+(m.minMul||0)*scores.eco*4+(m.eneMul||0)*scores.eco*3+(m.dipMul||0)*scores.dip*2+((m.dmgMul||0)+(m.hullMul||0)+(m.rofMul||0))*scores.war*3+(m.growMul||0)*scores.exp*2;};
  e.traits=[];
  if(random()<.65){const neg=Object.keys(TRAITS).filter(k=>TRAITS[k].c<0&&traitUseful(e,k));e.traits.push(pickWeighted(neg,k=>1/Math.max(.2,traitWeight(k))));}
  while(e.traits.length<TRAIT_MAX){const eligible=Object.keys(TRAITS).filter(k=>TRAITS[k].c>0&&!e.traits.includes(k)&&canPickTrait(e.traits,k,e).ok);if(!eligible.length)break;e.traits.push(pickWeighted(eligible,traitWeight));if(e.traits.length>=3&&random()<.25)break;}
  e._prof=null;recalcMods(e);
 }
}
function civicSlotCost(k){ return (CIVICS[k] && CIVICS[k].slot) || 1; }
function civicUsed(list){ return list.reduce((a,k)=>a+civicSlotCost(k), 0); }
function isRadical(k){ return civicSlotCost(k) >= 2; }

/* Bu civic şu an seçilebilir mi? Sebebiyle döner. */
function canPickCivic(list, key, identity=null){
  const C = Object.hasOwn(CIVICS,key)&&CIVICS[key];
  if (!C) return {ok:false, why:'Bilinmeyen politika'};
  if (list.includes(key)) return {ok:true, kaldir:true};
  if(identity&&key==='golge_kons'&&isPurifier(identity))return {ok:false,why:'Gölge Konseyi savaş ilanını kapatır; Arındırıcı doktriniyle uyumsuz'};
  /* Zaten radikal seçilmişse ikinci yuva kilitli */
  const varRadikal = list.some(k => isRadical(k));
  if (varRadikal)
    return {ok:false, why:'⚡ ' + CIVICS[list.find(k=>isRadical(k))].n +
                          ' iki yuvayı da kaplıyor'};
  if (civicUsed(list) + civicSlotCost(key) > CIVIC_SLOTS)
    return {ok:false, why: isRadical(key)
      ? 'Radikal politika iki boş yuva ister — önce diğerini kaldır'
      : 'Yuva dolu (' + CIVIC_SLOTS + '/' + CIVIC_SLOTS + ')'};
  return {ok:true};
}
/* FAZ 77B: eski `const CIVIC_SLOTS = 3` kaldırıldı — yuva sayısı
   artık 2 ve yukarıda tanımlı. */

/* ---------- KÖKENLER ---------- */
const ORIGINS = {
  standart:{n:'Standart Başlangıç', ico:'◆',
    d:'Gelişmiş bir anavatan, tersane ve üç filo. Dengeli ve öngörülebilir.'},
  kalinti :{n:'Antik Kalıntı', ico:'🏛',
    d:'Anavatanın bir ölü uygarlığın üstüne kurulmuş. Başlangıçta +900 araştırma ve kalıntı yatağı.'},
  kapali  :{n:'Sıkı Sınırlar', ico:'🚧',
    d:'Kapalı toplum: +%25 başlangıç kaynağı ve anavatanda 2 kale. Ama tüm komşular sana −25 ilişkiyle başlar.'},
  kusatilmis:{n:'Kuşatılmış', ico:'🎯',
    d:'Savunmaya hazırlanmış anavatan: 2 kale, +%40 başlangıç alaşımı ve ek Kuşatma Kırıcı filosu. Üç komşu veya savaş deneyimi garanti edilmez.'},
  son_umut:{n:'Son Umut', ico:'💀',
    d:'5 nüfuslu zayıf ekonomi ve kaynakların %45’i; erişim şartlarının izin verdiği 1. kademe teknolojilerle yeniden yüksel.'},
  altin_cag:{n:'Altın Çağ', ico:'👑',
    d:'Gelişmiş anavatan ve uygun komşu dünyalarda en çok 2 ek koloni; iki yönlü −30 ilişki ve açıksa daha erken kriz.'},
  golgeden:{n:'Gölgeden', ico:'🌑',
    d:'Başlangıç temasları kaldırılır; diğer devletlerde istihbarat 1. Keşif sonrası normal temas ve görünürlük kuralları işler.'},
  gocebe  :{n:'Göçebe Filosu', ico:'🚀',
    d:'Eski yurdunu geride bıraktın. 6 nüfuslu yeni koloni, 5 korvet, toplam 2 koloni ve 2 bilim gemisiyle başla.'}
};

// 96D: presentation describes existing origin mechanics; no second start engine.
const ORIGIN_DETAILS={
 standart:{story:'Yıldızlararası çağ, hazırlanmış bir anavatandan başlıyor.',style:'Dengeli büyüme ve serbest uzmanlaşma',difficulty:'Dengeli',pros:['12 nüfuslu anavatan ve dengeli yapı temeli','3 korvet, bilim ve koloni filosu'],cons:['Kökene özel ek kaynak veya teknoloji yok'],special:'Tür, doktrin, etik, sivil politika ve zorluk ayrıca uygulanır.'},
 kalinti:{story:'Yaşadığın dünya, unutulmuş bir uygarlığın bilimsel izlerini taşıyor.',style:'Erken araştırma ve anomali keşfi',difficulty:'Avantajlı bilim başlangıcı',pros:['+900 araştırma stoku','Anavatanda kalıntı yatağı; sistemde anomali'],cons:['Ek nüfus, koloni veya savaş gemisi yok'],special:'İlk bilim gemisi anavatandaki kalıntı anomalisini araştırarak başlar.'},
 kapali:{story:'Sınır kapıları dar; toplum güvenliğini kendi surlarında arıyor.',style:'Tahkimat ve kontrollü diplomasi',difficulty:'Diplomatik açıdan zor',pros:['Başlangıç kaynakları ×1,25','Anavatanda 2 kale'],cons:['Diğer devletlerle başlangıç ilişkileri iki yönde −25'],special:'Kale gezegen savunmasıdır; sürekli genel üretim bonusu verilmez.'},
 kusatilmis:{story:'Kuşatma tehlikesine hazırlanmış bir halk, kaleler ve bir yarma filosu kurdu.',style:'Savunma ve askerî hazırlık',difficulty:'Askerî avantaj; normal harita koşulları',pros:['Anavatanda 2 kale; başlangıç alaşımı ×1,40','Ek 2 korvet ve 1 muhripli Kuşatma Kırıcı'],cons:['Ek koloni veya sivil altyapı yok; daha büyük filonun gerçek bakımı ödenir'],special:'Üç rakibin çevrelemesi, başlangıç savaşı ve deneyim bonusu yoktur. Başlangıç muhribi teknoloji kilidini açmaz.'},
 son_umut:{story:'Kaybedilen çağın bilgisini sakladınız; şimdi az sayıdaki yurttaşla yeniden başlayacaksınız.',style:'Bilgiyle ekonomik toparlanma',difficulty:'Zor ekonomi',pros:['Erişilebilir 1. kademe teknolojiler başlangıçta verilir'],cons:['5 nüfus; kaynaklar ×0,45','Yalnız 1 maden, santral, çiftlik ve tersane'],special:'Tür/etik/doktrin araştırma erişim kilitleri korunur; bütün özel teknolojiler verilmez.'},
 altin_cag:{story:'Zengin bir merkez ve yayılmaya hazır koloniler, gergin bir galaksiyi karşılıyor.',style:'Geniş ekonomi ve erken kriz hazırlığı',difficulty:'Avantajlı ekonomi; diplomasi ve kriz baskısı',pros:['18 nüfuslu gelişmiş anavatan, 2 tersane ve liman','Kaynaklar ×1,50; uygun komşularda en çok 2 ek koloni'],cons:['İki yönlü −30 başlangıç ilişkisi','Kriz açıksa gerçek takvim 120 ay erkene çekilir; en erken 72. ay'],special:'Uygun sahipsiz yaşanabilir komşu yoksa ek koloniler daha az olabilir. Kriz kapalıysa açılmaz.'},
 golgeden:{story:'Sessiz gözlemciler yıldızlararası siyasete henüz kendilerini tanıtmadı.',style:'İlk temasları dikkatli yönetme',difficulty:'Gizlilik odaklı başlangıç',pros:['Başlangıç diplomatik temasları iki yönde kaldırılır','Diğer devletlerde başlangıç istihbaratı 1'],cons:['İlk anda diplomatik ortaklar yoktur'],special:'Sistem, filo veya sınır görünmezliği verilmez. Sonraki keşif ve temaslar normal işler.'},
 gocebe:{story:'Eski yurdunu geride bırakan filolar, küçük bir yeni dünyada hayat kuruyor.',style:'Filo destekli yerleşim ve keşif',difficulty:'Zayıf ekonomi; hareketli başlangıç',pros:['5 korvet; toplam 2 koloni ve 2 bilim gemisi','Maden ×1,15; alaşım ×1,60','İkmalsiz filo yıpranması %50 daha az'],cons:['6 nüfus; yalnız 1 maden, santral, çiftlik ve tersane','Ek gemilerin gerçek bakım yükü vardır'],special:'Filon yeni yurduna ulaşmıştır; 6 nüfuslu küçük yerleşimi destekleyerek galaksiye yeniden yayıl.'}
};
for(const [id,details] of Object.entries(ORIGIN_DETAILS))Object.assign(ORIGINS[id],details);
// 96E: independent seed streams do not perturb galaxy layout or player selection.
function aiOriginChance(cfg){return [20,35,60,100].includes(+cfg.aiOriginChance)?+cfg.aiOriginChance:35;}
function originCompatible(e,id){
 // The eight existing origins have no species/ethic restrictions. Honor any
 // declarative restrictions added to the same catalogue in a later phase.
 if(!e||!Object.hasOwn(ORIGINS,id)||e.wild||e.crisisSide)return false;
 const o=ORIGINS[id];
 return (!o.species||o.species.includes(e.physio))&&(!o.doctrines||o.doctrines.includes(researchDoctrine(e)))&&
  (!o.ethics||Object.entries(o.ethics).every(([k,v])=>(e.ethics?.[k]||0)===v));
}
// Explicit random-AI pool. Player choices and loaded Save v8 origins are untouched.
const AI_RANDOM_ORIGINS=Object.freeze(['kalinti','kapali','golgeden','gocebe']);
function assignAIOrigins(cfg){
 for(const e of G.emps){
  if(!e.ai||e.wild||e.crisisSide)continue;
  e.origin='standart';
  if(cfg.aiOrigins===false)continue;
  const random=mulberry32(identityHash('ai-origin96e:'+cfg.seed+':'+e.id));
  if(random()*100>=aiOriginChance(cfg))continue;
  const pool=AI_RANDOM_ORIGINS.filter(id=>id!=='standart'&&originCompatible(e,id));
  if(pool.length)e.origin=pool[Math.floor(random()*pool.length)];
 }
}
function normalizePortraitVariant(v){return Number.isFinite(Number(v))?Math.max(0,Math.min(255,Math.floor(Number(v)))):0;}
function statePortraitSeed(e){
  if(!e)return 1;
  const variant=e.portraitVariant===undefined?identityHash('legacy-portrait:'+G.seed+':'+e.id):normalizePortraitVariant(e.portraitVariant);
  return identityHash('state-portrait:'+e.id+':'+(e.look||'humanoid')+':'+variant);
}

function originEffectText(e){
  const effects={
    standart:'Standart temel başlangıç: 12 nüfuslu anavatan; 2 maden, 2 santral, 2 çiftlik, 1 laboratuvar, 1 dökümhane, 2 fabrika ve 1 tersane. Üç filoda 3 korvet, 1 bilim gemisi ve 1 koloni gemisi. Kökenin ayrıca sürekli üretim bonusu veya ilişki cezası yok.',
    kalinti:'Standart temele ek olarak başlangıçta +900 araştırma stoku; anavatanda kalıntı yatağı ve sistemde anomali.',
    kapali:'Başlangıç kaynakları ×1,25; anavatanda 2 kale. Başlangıç ilişkileri iki yönde −25.',
    kusatilmis:'Anavatanda 2 kale; başlangıç alaşımı ×1,40; fazladan 2 korvet ve 1 muhrip içeren Kuşatma Kırıcı filosu. Bu başlangıç gemileri muhrip araştırmasını açmaz.',
    son_umut:'Anavatan 5 nüfus; 1 maden, 1 santral, 1 çiftlik ve 1 tersane. Başlangıç kaynakları ×0,45; erişim koşullarının izin verdiği 1. kademe teknolojiler başlangıçta verilir.',
    altin_cag:'Anavatan 18 nüfus, geliştirilmiş yapılar ve 2 tersane; başlangıç kaynakları ×1,50. Uygun komşu dünyalarda en çok 2 ek koloni. İlişkiler iki yönde −30; etkin kriz takvimi 10 yıl erkene çekilir (en erken 2216).',
    golgeden:'Başlangıç diplomatik temasları kaldırılır; diğer devletler için başlangıç istihbaratı 1. Daha sonra kurulan temaslar normal işler.',
    gocebe:'Başlangıç kolonisi 6 nüfus, 1 maden / santral / çiftlik / tersane. Başlangıç minerali ×1,15, alaşımı ×1,60; muhafız 5 korvet; fazladan 1 koloni gemisi ve 1 bilim gemisi. İkmalsiz filo yıpranması %50 daha azdır.'
  };
  return effects[e.origin||'standart']||'Bu eski kaydın köken etkileri doğrulanamadı.';
}

/* ---------- TÜR GÖRÜNÜŞLERİ ---------- */
const LOOKS = {
  humanoid:{n:'Hümanoid',   d:'İki ayaklı, simetrik, alet kullanan'},
  bocek   :{n:'Böceksi',    d:'Eklem bacaklı, kitin zırhlı'},
  surungen:{n:'Sürüngen',   d:'Pullu, soğukkanlı, sabırlı'},
  kristal :{n:'Kristalin',  d:'Silikon temelli, ışık kıran'},
  makine  :{n:'Sentetik',   d:'Metal gövde, ışıklı sensörler'},
  amorf   :{n:'Amorf',      d:'Şekilsiz, akışkan doku'},
  kanatli :{n:'Kanatlı',    d:'Uçucu, hafif kemikli'},
  akuatik :{n:'Akuatik',    d:'Solungaçlı, derin su kökenli'}
};
const EMP_COLORS = ['#4aa8d8','#ff5f6d','#96b13a','#8b7bff','#f2d452','#ff9b3d',
                    '#c98d4a','#6ff2c8','#e069c0','#5fd0b0','#ff7b5c','#a9d4ff',
                    '#e6b8a2','#b8de6f','#c7b4ff','#fff0a6','#78a060','#b45a8d',
                    '#dcbf7e','#53c2ed','#c36842','#a4b2c8','#e198ff','#d5e6cf'];

/* ---------- ARMA STİLLERİ ---------- */
const SIGILS = {
  simetrik:{n:'Simetrik', d:'Dengeli, klasik hanedan arması'},
  dikey   :{n:'Dikey',    d:'Uzun, sancak benzeri'},
  dairesel:{n:'Dairesel', d:'Mühür biçimli'},
  keskin  :{n:'Keskin',   d:'Köşeli, agresif hatlar'}
};

/* ---------- ırk arketipleri ---------- */
/* ═══════════════════════════════════════════════════════════════════
   GİZLİ ETİKLER (KİŞİLİKLER)
   Her imparatorluğun görünmeyen bir mizacı vardır. Oyuncu bunu
   doğrudan göremez — ancak istihbarat seviyesi 2'ye ulaşınca öğrenir.
   Bu değerler AI'ın kin matematiğini ve konsey oylarını belirler.
   ═══════════════════════════════════════════════════════════════════ */
const PERSONAS = {
  militarist:{n:'Militarist', ico:'⚔', col:'#ff5f6d',
    e:{dmgMul:.15, araMul:-.10},          // FAZ 72
    grudge:1.30,      // kin daha ağır birikir
    forgive:.75,      // yaraları daha yavaş unutur
    warBias:+.20,     // savaş iştahına doğrudan eklenir
    lifeSpace:.70,    // %85 kuralını .70'e çeker → çok daha erken tepki
    roomTol:1,        // yerleşecek 1 yer kalsa bile talep edebilir
    tradeVote:+.05,
    honorCare:.60,    // itibarını az önemser, ihaneti göze alır
    d:'Güç dilinden anlar. Kin tutar, komşusuna erken diş gösterir.'},
  tuccar:{n:'Tüccar', ico:'💰', col:'#f2d452',
    e:{eneMul:.20, tradeMul:.20, hullMul:-.10},   // FAZ 72
    grudge:.85, forgive:1.25, warBias:-.15, lifeSpace:.95, roomTol:0,
    tradeVote:+.55, honorCare:1.15,
    d:'Savaş masraftır. Yollar açık kaldığı sürece barış kârlıdır.'},
  pasifist:{n:'Pasifist', ico:'🕊', col:'#65e08a',
    e:{etkMul:.20, stab:20, shipSpeed:-.20},      // FAZ 72
    grudge:.55, forgive:1.60, warBias:-.30, lifeSpace:1.05, roomTol:0,
    tradeVote:+.35, honorCare:1.35,
    d:'Kin tutmakta zorlanır, verdiği sözü tutmaya özen gösterir.'},
  yayilmaci:{n:'Yayılmacı', ico:'🌱', col:'#96b13a',
    e:{borderMul:.25, newColStab:25},             // FAZ 72
    grudge:1.05, forgive:.95, warBias:+.10, lifeSpace:.85, roomTol:0,
    tradeVote:+.10, honorCare:.85,
    d:'Büyümek zorundadır. Yer kalmayınca komşusunun toprağına bakar.'},
  izolasyonist:{n:'Fanatik Arındırıcılar', ico:'☣', col:'#8b7bff',
    grudge:1.45, forgive:.55, warBias:+.35, lifeSpace:.60, roomTol:2,
    tradeVote:-99,    // ortak standartlara ASLA evet demez
    honorCare:.30, kilitli:true,     // FAZ 72: diplomasi ve pazar kapalı
    e:{dmgMul:.40, rofMul:.40, dipMul:-.90},
    d:'Galakside kendilerinden başkasına yer tanımazlar. Diplomasi ve ' +
      'pazar onlara kapalıdır — yalnız silah konuşur. Gemi hasarı ve ' +
      'atış hızı +%40.'},

  /* ═══ FAZ 72: ÜÇ YENİ DOKTRİN ═══
     Mevcut dördü (militarist, tuccar, pasifist, yayilmaci) korundu;
     izolasyonist "Fanatik Arındırıcılar" olarak yeniden tanımlandı
     (anahtar değişmedi — AI mantığı 6 yerde ona bağlı). */
  teknokrasi:{n:'Teknokrasi', ico:'🔬', col:'#5c9ef5',
    grudge:.95, forgive:1.10, warBias:-.12, lifeSpace:.95, roomTol:0,
    tradeVote:+.20, honorCare:1.05,
    e:{araMul:.30, sensor:2, shipSpeed:-.20},
    d:'Yönetim bilim insanlarının elindedir. Araştırma +%30, sensör ' +
      'menzili +2 — ama askerî gemi üretimi %20 yavaş.'},

  kriminal:{n:'Kriminal Sendika', ico:'🎭', col:'#c46bf0',
    grudge:1.15, forgive:.90, warBias:+.05, lifeSpace:.85, roomTol:1,
    tradeVote:+.10, honorCare:.35,
    e:{opCost:-.50, eneMul:.30, dipMul:-.40},
    d:'Gölgede işleyen bir ekonomi. Casusluk yarı fiyatına, enerji ' +
      '+%30 — ama masada kimse size güvenmez (diplomasi −%40).'},

  teokrasi:{n:'Kutsal Meclis', ico:'✟', col:'#f5c25c',
    grudge:1.25, forgive:.80, warBias:+.15, lifeSpace:.80, roomTol:1,
    tradeVote:-.10, honorCare:1.20, kutsal:true,
    e:{etkMul:.25, stab:15, araMul:-.20},
    d:'İnanç devletin kendisidir. Etki +%25, istikrar +15, bilim −%20. ' +
      'Kâfirlere Kutsal Savaş açmak etki gerektirmez — ama uzun barış ' +
      'halkı huzursuz eder.'}
};

/* Mizaç ırktan gelir, ama güçlü bir ideoloji onu ezer:
   kalıtım başlangıçtır, tercih sonuçtur. */
/* ═══ FAZ 72: DOKTRİN → IRK EŞLEMESİ ═══
   TÜR sekmesi kaldırıldı; ırk (yönetim biçimi) artık seçilen
   doktrinden türetiliyor. RACES verisi 41 yerde kullanıldığı için
   silinmedi — yalnız seçimi otomatikleşti. */
const DOCTRINE_RACE = {
  militarist  : 'klan',
  pasifist    : 'meclis',
  tuccar      : 'lonca',
  yayilmaci   : 'kasif',
  teknokrasi  : 'teknokrasi',
  kriminal    : 'lonca',
  teokrasi    : 'meclis',
  izolasyonist: 'klan'
};

/* ═══ FAZ 73: FANATİK ARINDIRICI KİLİDİ ═══
   Diplomasi ve pazar bu doktrine tamamen kapalıdır — hem
   oyuncu arayüzünde hem AI kararlarında. Tek kaynak burası. */
function isPurifier(e){
  if (!e) return false;
  const k = e.mizac || e._pers;
  return k === 'izolasyonist' ||
         !!(typeof PERSONAS !== 'undefined' && PERSONAS[k] && PERSONAS[k].kilitli);
}

function personaOf(e){
  if (!e) return PERSONAS.yayilmaci;
  if (e._persAt === G.memAge && e._pers) return PERSONAS[e._pers];
  const et = e.ethics || {};
  /* Kurulumda bilinçli seçilmiş mizaç ırk çıkarımını ezer */
  let k = e.persLock || (RACES[e.race] && RACES[e.race].pers) || 'yayilmaci';
  const chosen=PERSONAS[e.mizac]?e.mizac:PERSONAS[e.persLock]?e.persLock:null;
  if(chosen)k=chosen;else{
  if (false) k = 'izolasyonist';
  else if (hasCivic(e, 'trade') || hasCivic(e, 'cartel')) k = 'tuccar';
  else if ((et.mil || 0) >= 2) k = 'militarist';
  else if ((et.mil || 0) <= -2) k = 'pasifist';
  /* ═══ FAZ 49: SAHTEKÂR EKSENİ MİZACA BAĞLANDI ═══
     Faz 48'de eklediğim dördüncü eksen AI davranışını hiç
     etkilemiyordu. Koyu sahtekâr (ahl ≤ −2) bir devlet gölgede
     çalışmayı seçer: kriminal sendikaya yönelir ve entrikayla
     iş görür. Militarist/pasifist kilidi bozulmaz — o eksenler
     daha güçlü bir kimlik tanımı. */
  else if ((et.ahl || 0) <= -2) k = 'kriminal'; // dishonest is not a purifier doctrine
  }
  e._pers = k; e._persAt = G.memAge;
  return PERSONAS[k];
}
function personaKey(e){ personaOf(e); return e._pers; }
/* Oyuncunun kurulumda seçtiği mizaç kalıcı olarak sabitlenir;
   personaOf bu alanı ırk/civic çıkarımından önce dikkate alır. */
function applyChosenPersona(e, key){
  if (!e || !key || typeof PERSONAS === 'undefined' || !PERSONAS[key]) return;
  e.persLock = key;
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 52 — TÜR FİZYOLOJİLERİ
   Beş kök biyoloji. Irktan BAĞIMSIZ bir eksen: her ırk bir
   fizyolojiye sahip, oyuncu kurulumda seçebilir.
   Mekanik farklar habOf(), colonyOutput() ve büyüme hızında.
   ═══════════════════════════════════════════════════════════════════ */
const PHYSIO = {
  humanoid:{
    n:'İnsansı / Memeli', ico:'🧬',
    d:'Dengeli temel tür. Gezegen tercihi esnek, diplomatik güven tavanı yüksek.',
    art:'Her dünyada idare eder, hiçbirinde zirve yapmaz.',
    e:{trustCap:10},
    habBonus:0, growMul:0, yiyer:'yiyecek'
  },
  lithoid:{
    n:'Kayaç (Litoit)', ico:'💎',
    d:'Taştan doğdu, taş yer. Yiyecek tüketmez — mineral tüketir.',
    art:'Her gezegende +%50 yaşanabilirlik · büyüme −%25 · kara zırhı +%20',
    e:{minMul:-.10},                 // mineral yiyor: net üretim düşer
    habBonus:.50, growMul:-.25, yiyer:'mineral', groundArmor:.20
  },
  aquatic:{
    n:'Okyanus Canlısı', ico:'🌊',
    d:'Suya bağımlı. Okyanus ve tundrada muhteşem, çölde ölümcül.',
    art:'Okyanus/Sulakalan/Tundra: +%20 üretim, +18 yaşanabilirlik · Çöl/Kurak: −35 yaşanabilirlik',
    e:{},
    habBonus:0, growMul:0, yiyer:'yiyecek',
    sever:['oky','sul','tun'], sevmez:['col','kur']
  },
  avian:{
    n:'Kuş Benzeri', ico:'🪶',
    d:'Hafif kemikli, hızlı. Uzayda çevik, yüzeyde kırılgan.',
    art:'Filo kaçınma +%10 · koloni gemisi maliyeti −%15 · büyüme +%10 · kara savunması −%15',
    e:{spdMul:.10, colCost:-.15},
    habBonus:0, growMul:.10, yiyer:'yiyecek', evasion:.10, groundFrail:.15
  },
  /* ═══ FAZ 72: TÜR SEKMESİNDEN TAŞINANLAR ═══ */
  hive:{
    n:'Kovan Zihni', ico:'🐝',
    d:'Tek bir irade, milyonlarca beden. Bireysel moral sorunu yoktur.',
    art:'İstikrar daima yüksek · nüfus büyümesi +%15 · diplomasi −%25',
    e:{stab:20, dipMul:-.25},
    habBonus:0, growMul:.15, yiyer:'yiyecek', kovan:true
  },
  machine:{
    n:'Makine Ağı', ico:'⚙',
    d:'Organik değil. Yiyecek yerine enerji tüketir, her dünyada çalışır.',
    art:'Enerji tüketir · her gezegende yaşar · büyüme −%20',
    e:{eneMul:-.15, hullMul:.15},
    habBonus:.35, growMul:-.20, yiyer:'enerji', makine:true
  },
  plantoid:{
    n:'Bitkisel', ico:'🌱',
    d:'Fotosentezle beslenir. Işık bol olduğunda kendi kendine yeter.',
    art:'Enerjiden pasif yiyecek üretir · soğuk dünyalarda enerji ×2',
    e:{yiyMul:.15},
    habBonus:.10, growMul:-.10, yiyer:'yiyecek', photo:true
  }
};

/* Bir devletin fizyolojisi — ırkın bio alanından türetilir,
   kurulumda cfg.physio ile geçersiz kılınabilir. */
function physioOf(e){
  if (!e) return PHYSIO.humanoid;
  if (e.physio && PHYSIO[e.physio]) return PHYSIO[e.physio];
  const bio = RACES[e.race] ? RACES[e.race].bio : 'organik';
  if (bio === 'litoit') return PHYSIO.lithoid;
  if (bio === 'makine') return PHYSIO.humanoid;   // makineler ayrı sistemde
  return PHYSIO.humanoid;
}

const RACES = {
  insan:{
    n:'Birleşik Yıldız Cumhuriyeti', kisa:'Cumhuriyet', sifat:'Barışçıl · Demokratik',
    d:'Oylar sayılır, anlaşmalar imzalanır, filolar yalnızca son çare olarak yakılır. Galaksiyi kılıçla değil masayla birleştirmek isterler.',
    col:'#4aa8d8', ik:'islak', bio:'organik',
    e:{araMul:.10, dipMul:.35, etkFlat:1, dmgMul:-.05},
    dip:1, agr:.25, exp:.6, pers:'pasifist', eth:{mil:-2, aut:-2, mat:1}, ozel:'Organik: yiyecekle beslenir. Diplomasi ve ittifak odaklı; savaşta zayıf.',
    win:'diplomasi', winD:'Federasyon kur ve galaksinin %40\'ını müttefiklerinle birlikte kontrol et.'
  },
  klan:{
    n:'Vorrak Klan Birliği', kisa:'Klanlar', sifat:'Militarist · Yayılmacı',
    d:'Onur çelikle ölçülür. Her yeni yıldız, ele geçirilmesi gereken bir meydan okumadır.',
    col:'#ff5f6d', ik:'kuru', bio:'organik',
    e:{dmgMul:.18, hullMul:.10, buildMul:.25, dipMul:-.35, araMul:-.08},
    dip:.3, agr:.9, exp:.8, pers:'militarist', eth:{mil:3, aut:2, mat:0}, ozel:'Organik: yiyecekle beslenir. Gemi inşası hızlı, diplomasi neredeyse imkânsız.',
    win:'fetih', winD:'Galaksideki yıldız sistemlerinin %55\'ini fethet.'
  },
  suru:{
    n:'Zhal Sürü Zihni', kisa:'Sürü', sifat:'Kovan Zihni · Yayılmacı',
    d:'Tek bir irade, milyarlarca beden. Sürü konuşmaz; büyür.',
    col:'#96b13a', ik:'islak', bio:'organik',
    e:{growMul:.35, yiyMul:.25, minMul:.10, colCost:-.20, dipMul:-1},
    dip:0, agr:.7, exp:1, pers:'yayilmaci', eth:{mil:1, aut:3, mat:-1}, ozel:'KOVAN ZİHNİ: tek irade — kolonilerde istikrar hiç düşmez (min %92). Diplomasi yoktur.',
    win:'kolonizasyon', winD:'Yaşanabilir dünyaların %50\'sini kolonize et.'
  },
  makine:{
    n:'Sentetik Uyum Kolektifi', kisa:'Kolektif', sifat:'Makine Zekâsı · Asimilasyoncu',
    d:'Organik hata payını hesaplarlar. Fethettikleri her nüfusu devreye alır, kusurlarını siler.',
    col:'#8b7bff', ik:'makine', bio:'makine',
    e:{minMul:.30, alaMul:.20, stab:25, growMul:-.15, dipMul:-.80},
    dip:.05, agr:.75, exp:.7, pers:'izolasyonist', eth:{mil:1, aut:2, mat:2}, ozel:'MAKİNE: yiyecek yerine ENERJİ tüketir. Temel yaşanabilirlik %60; fizyoloji ve özellik bonusları ayrıca uygulanır. Fethettiği nüfusu asimile eder.',
    win:'asimilasyon', winD:'40 nüfus birimini asimile et ve sistemlerin %45\'ini ele geçir.'
  },
  meclis:{
    n:'Kutsal Amarant Meclisi', kisa:'Meclis', sifat:'Ruhaniyetçi · Teokratik',
    d:'Yıldızlar tanrıların gözleridir. Meclis, galaksiyi tek bir inanç altında toplamayı görev bilir.',
    col:'#f2d452', ik:'kuru', bio:'organik',
    e:{etkFlat:2.5, araMul:.08, dipMul:.20, growMul:.10, alaMul:-.10},
    dip:.7, agr:.5, exp:.65, pers:'pasifist', eth:{mil:0, aut:2, mat:-3}, ozel:'Organik: yiyecekle beslenir. Etki üretimi çok yüksek, alaşım üretimi zayıf.',
    win:'etki', winD:'Toplam 900 etki biriktir ve sistemlerin %35\'ini kontrol et.'
  },
  lonca:{
    n:'Kaskad Ticaret Loncası', kisa:'Lonca', sifat:'Megakorporasyon · Tüccar',
    d:'Her savaş bir maliyet kalemidir. Lonca, galaksiyi satın almayı yeğler.',
    col:'#ff9b3d', ik:'kuru', bio:'organik',
    e:{eneMul:.40, minMul:.12, dipMul:.15, upMul:-.15, dmgMul:-.08},
    dip:.6, agr:.4, exp:.7, pers:'tuccar', eth:{mil:-1, aut:-2, mat:2}, ozel:'Organik: yiyecekle beslenir. Enerji ve ticaret devi; filo bakımı ucuz.',
    win:'ekonomi', winD:'Aylık 220 net enerji üretimine ulaş ve 10 koloni işlet.'
  },
  /* ═══ FAZ 53: GEOID → TEKNOKRASİ ═══
     "Geoid" bir YÖNETİM biçimi değil, bir TÜR FİZYOLOJİSİ (Faz 52).
     Yönetim listesinden çıkarıldı; yerine araştırma odaklı bir
     rejim geldi. Kayaç yaşamı isteyen oyuncu 3. sekmeden
     💎 Kayaç fizyolojisini seçer — hangi yönetimle olursa. */
  teknokrasi:{
    n:'Aksiyom Teknokrasisi', kisa:'Teknokrasi', sifat:'Bilimsel · Liyakat',
    d:'Yönetim kurulunda oy hakkı yayınlanmış makaleyle kazanılır. Duygu değil veri karar verir; hata kabul edilebilir, cehalet edilemez.',
    col:'#4bb8f0', ik:'islak', bio:'organik',
    e:{araMul:.30, buildMul:.12, etkFlat:-1, dmgMul:-.08},
    /* pers: PERSONAS içinde 'bilimci' yok — tanımlı beş mizaçtan
       teknokrasiye en yakın olan 'tuccar' (hesapçı, üretim odaklı). */
    dip:.6, agr:.35, exp:.65, pers:'tuccar', eth:{mil:-1, aut:0, mat:2},
    ozel:'TEKNOKRASİ: +%30 araştırma ve +%12 inşa hızı. Diplomatik etki üretimi düşük, filoları zayıf vurur.',
    win:'bilim', winD:'Teknoloji ağacının tamamını ve tüm zirve teknolojileri tamamla.'
  },
  kasif:{
    n:'Ilyari Keşif Sözleşmesi', kisa:'Sözleşme', sifat:'Bilimci · Kâşif',
    d:'Bilinmeyen bir hakarettir. Sözleşme, galaksinin her sırrını kataloglamaya yeminlidir.',
    col:'#6ff2c8', ik:'soguk', bio:'organik',
    e:{araMul:.35, spdMul:.20, sensor:1, dmgMul:-.10, minMul:-.08},
    dip:.65, agr:.3, exp:.75, pers:'yayilmaci', eth:{mil:-2, aut:-1, mat:3}, ozel:'Organik: yiyecekle beslenir. Araştırma ve keşif hızı en yüksek; muharebede zayıf.',
    win:'bilim', winD:'Tüm 5. kademe teknolojileri tamamla (Tekillik, Federasyon, Nanit).'
  }
};

/* ---------- ZAFER YOLLARI ----------
   Artık HER imparatorluk her yolu deneyebilir. Kendi ırkının doğal
   yolunda eşik %20 daha düşük (uzmanlık avantajı), diğer yollarda
   tam eşik geçerli. Ayrıca hiçbir zafer MIN_WIN_YEAR'dan önce
   sayılmaz ve koşul HOLD_MONTHS boyunca korunmalıdır.            */
/* FAZ 52: 2238 → 2255. Bilim zaferi 27. yılda tetikleniyordu;
   galaksinin siyasi dokusu oturmadan zafer ilan edilmemeli. */
const MIN_WIN_YEAR = 2255;   // ilk 45 yıl zafer kilitli
/* FAZ 53: ağaç bitince açılan tekrarlanabilir döngü. Her tur
   giderek pahalılaşır; bilim zaferi artık uzun soluklu bir
   yatırım. 12 tur ≈ 25-35 yıl. */
const ASCEND_NEED = 12;
const HOLD_MONTHS  = 18;     // koşul 1.5 yıl korunmalı

/* FAZ 50: askerî hakimiyet payı — kendi sistemleri + vasallarınki */
/* ═══ FAZ 50: SKOR DÖKÜMÜ ═══
   Dört eksende galaksi ortalamasına oran. 1.0 = ortalama. */
function scoreCard(e){
  if (!e) return null;
  const canli = G.emps.filter(x => !x.dead && !x.wild && !x.crisisSide);
  const ort = (fn) => {
    let t = 0, n = 0;
    for (const x of canli){ t += fn(x); n++; }
    return n ? Math.max(.01, t / n) : .01;
  };
  const askeri = (x) => (typeof totalPower === 'function') ? totalPower(x) : 0;
  /* ═══ FAZ 52: TEKNOLOJİ SKORU AYRIŞMASI ═══
     ÖLÇÜM (Faz 51): herkes 40 teknolojide eşitlenip ×1.00
     üretiyordu — skorda hiç ayrım yoktu. Artık logaritmik ölçek
     (son teknolojiler daha değerli) + İLK KEŞFEDEN bonusu. */
  const tekno = (x) => {
    const n = Object.keys(x.techs || {}).filter(t => TECHS[t]).length;
    if (!n) return 0;
    /* Logaritmik taban: 10 tekno = 33, 40 tekno = 100 */
    let v = Math.log(1 + n) / Math.log(41) * 100;
    /* İlk keşfeden bonusu: G._firstTech sözlüğü */
    let ilk = 0;
    for (const t in (G._firstTech || {})) if (G._firstTech[t] === x.id) ilk++;
    v += ilk * 6;
    return v;
  };
  const ekonomi= (x) => {
    let v = 0; for (const c of (x.colonies || [])){
      const pl = G.sys[c.s] && G.sys[c.s].planets[c.p];
      if (pl && pl.col) v += (pl.col.pop || 0) + colonyUsed(pl.col) * 2;
    } return v;
  };
  const casus  = (x) => {
    let v = 0;
    for (const k in (x.intel || {})) v += x.intel[k] || 0;
    v += (x.opLog || []).filter(w => !w.caught).length * 2;
    return v;
  };
  const satir = [
    {n:'Askerî Güç',  ico:'⚔', c:'#ff5f6d', v:askeri(e),  oran:askeri(e)/ort(askeri)},
    {n:'Teknoloji',   ico:'🔬', c:'#5c9ef5', v:tekno(e),   oran:tekno(e)/ort(tekno)},
    {n:'Ekonomi',     ico:'⛏', c:'#f5c25c', v:ekonomi(e), oran:ekonomi(e)/ort(ekonomi)},
    {n:'Casusluk',    ico:'🕵', c:'#d65cf5', v:casus(e),   oran:casus(e)/ort(casus)}
  ];
  let toplam = satir.reduce((a, r) => a + r.oran * 250, 0);
  /* FAZ 51: kriz kahramanlığı ayrı bir onur satırı */
  if (e.crisisScore){
    satir.push({n:'Kriz Kahramanlığı', ico:'🛡', c:'#6ff2c8',
      v:e.crisisScore, oran: Math.min(2, e.crisisScore / 400)});
    toplam += Math.min(500, e.crisisScore * .8);
  }
  return {satir, toplam};
}

function askeriPay(e){
  if (!e) return 0;
  let n = sysCount(e);
  for (const o of G.emps){
    if (o.dead || o.wild || o.crisisSide || o.id === e.id) continue;
    if (typeof isVassal === 'function' && isVassal(o) && o.overlord === e.id)
      n += sysCount(o);
  }
  return n / Math.max(1, G.sys.length);
}

const WIN_TYPES = {
  fetih:{
    n:'FETİH', ico:'⚔',
    d:'Galaksideki yıldız sistemlerinin çoğunluğunu ele geçir.',
    esik:.60,
    /* FAZ 50: vasal sistemleri de sayılır — "fethetmek VEYA vasal
       yapmak". Boyun eğdirmek de bir fetih biçimidir. */
    olc(e, k){ return askeriPay(e) / k; },
    txt(e, k){ return Math.round(askeriPay(e) * G.sys.length * k) +
      ' / ' + Math.ceil(G.sys.length*k) + ' sistem (vasal dahil)'; }
  },
  /* ═══ FAZ 50: DİPLOMATİK HEGEMONYA ═══
     Konseyde daimi başkan olmak VE oyların %55'ini elinde tutmak.
     Tek kurşun atmadan galaksiyi yönetmenin yolu. */
  hegemonya:{
    n:'HEGEMONYA', ico:'🏛',
    d:'Galaktik Konsey\'de daimi başkan ol ve oyların çoğunluğunu elinde tut.',
    esik:.55,
    olc(e, k){
      if (typeof councilExists !== 'function' || !councilExists()) return 0;
      const c = G.council;
      if (!c.members.includes(e.id)) return 0;
      if (c.president !== e.id) return 0;
      let toplam = 0, benim = 0;
      for (const m of c.members){
        const o = G.emps[m];
        if (!o || o.dead) continue;
        const w = (typeof voteWeight === 'function') ? voteWeight(o) : 1;
        toplam += w;
        if (m === e.id) benim += w;
      }
      if (toplam <= 0) return 0;
      return (benim / toplam) / k;
    },
    txt(e, k){
      if (typeof councilExists !== 'function' || !councilExists()) return 'konsey yok';
      const c = G.council;
      if (c.president !== e.id) return 'başkan değilsin';
      let toplam = 0, benim = 0;
      for (const m of c.members){
        const o = G.emps[m];
        if (!o || o.dead) continue;
        const w = (typeof voteWeight === 'function') ? voteWeight(o) : 1;
        toplam += w; if (m === e.id) benim += w;
      }
      return '%' + Math.round(benim / Math.max(.01, toplam) * 100) +
        ' oy · hedef %' + Math.round(k * 100);
    }
  },
  diplomasi:{
    n:'FEDERASYON', ico:'🕊',
    d:'En az 3 müttefikle birlikte galaksinin çoğunluğunu kontrol et.',
    esik:.58,
    olc(e, k){
      let allied = sysCount(e), n = 0;
      for (const o of G.emps) if (!o.dead && !o.wild && o.id !== e.id && e.ally[o.id]){ allied += sysCount(o); n++; }
      const terr = allied / Math.max(1,G.sys.length) / k;
      return Math.min(terr, n/3);
    },
    txt(e, k){
      let allied = sysCount(e), n = 0;
      for (const o of G.emps) if (!o.dead && !o.wild && o.id !== e.id && e.ally[o.id]){ allied += sysCount(o); n++; }
      return n + '/3 müttefik · ' + allied + '/' + Math.ceil(G.sys.length*k) + ' sistem';
    }
  },
  kolonizasyon:{
    n:'YAYILMA', ico:'🌱',
    d:'Galaksideki yaşanabilir dünyaların çoğunu kolonize et.',
    esik:.55,
    olc(e, k){
      let hab = 0, mine = 0;
      for (const s of G.sys) for (const p of s.planets)
        if (PLANETS[p.t].k === 'hab'){ hab++; if (p.owner === e.id) mine++; }
      return hab ? mine/hab/k : 0;
    },
    txt(e, k){
      let hab = 0, mine = 0;
      for (const s of G.sys) for (const p of s.planets)
        if (PLANETS[p.t].k === 'hab'){ hab++; if (p.owner === e.id) mine++; }
      return mine + ' / ' + Math.ceil(hab*k) + ' yaşanabilir dünya';
    }
  },
  asimilasyon:{
    n:'ASİMİLASYON', ico:'⚙',
    d:'Fethettiğin nüfusu devreye al ve galaksinin yarısını tut.',
    esik:.50, hedef:70,
    olc(e, k){ return Math.min((e.assim||0)/(70*k), sysCount(e)/Math.max(1,G.sys.length)/k); },
    txt(e, k){ return Math.round(e.assim||0) + ' / ' + Math.ceil(70*k) + ' asimile nüfus · ' +
      sysCount(e) + '/' + Math.ceil(G.sys.length*k) + ' sistem'; }
  },
  etki:{
    n:'HÂKİMİYET', ico:'◈',
    d:'Devasa bir etki birikimiyle galaksiye sözünü geçir.',
    esik:.42, hedef:1600,
    olc(e, k){ return Math.min(e.etkTotal/(1600*k), sysCount(e)/Math.max(1,G.sys.length)/k); },
    txt(e, k){ return Math.round(e.etkTotal||0) + ' / ' + Math.ceil(1600*k) + ' toplam etki'; }
  },
  ekonomi:{
    n:'EKONOMİ', ico:'💰',
    d:'Galaktik ekonomiyi ele geçir: dev bir enerji akışı ve geniş bir koloni ağı.',
    esik:1, hedef:300,
    olc(e, k){ return Math.min((e.inc.ene||0)/(300*k), e.colonies.length/(14*k)); },
    txt(e, k){ return Math.round(e.inc.ene||0) + '/' + Math.ceil(300*k) + ' enerji · ' +
                      e.colonies.length + '/' + Math.ceil(14*k) + ' koloni'; }
  },
  konsey:{
    n:'KONSEY HÂKİMİYETİ', ico:'🏛',
    d:'Galaktik Konsey\'e 3 dönem başkanlık et ve oylarda ağırlığı elinde tut.',
    esik:1,
    olc(e, k){ return (typeof councilDominance === 'function') ? councilDominance(e) / k : 0; },
    txt(e, k){
      if (typeof councilExists !== 'function' || !councilExists()) return 'konsey kurulmadı';
      const c = G.council;
      const terms = (c.terms && c.terms[e.id]) || 0;
      return terms + '/3 dönem başkanlık' + (c.president === e.id ? ' · şu an başkansın' : '');
    }},
  bilim:{
    n:'BİLİM', ico:'✦',
    d:'40 temel teknolojiyi tamamla, zirve teknolojilere ve Kadim Araştırma hedefine ulaş.',
    esik:1,
    olc(e, k){
      const total = BASE_TECH_IDS.length;
      const done = BASE_TECH_IDS.filter(t=>e.techs[t]).length;
      /* ═══ FAZ 52: BİLİM ZAFERİ DENGELEMESİ ═══
         ÖLÇÜM (Faz 51): zafer 27. yılda tetikleniyordu — teknoloji
         sayısı tavana çok hızlı vuruyor. İki düzeltme:
         a) zirve listesine m_gaia eklendi (Faz 35'te eklenmiş ama
            listeye girmemişti) — artık 4 zirve teknoloji gerekiyor
         b) ağacın TAMAMI şartı: done/total oranı k ile değil
            doğrudan 1'e karşı ölçülüyor, yani tek eksik teknoloji
            bile zaferi bloke eder. */
      const peakList = ['f_zaman','t_galaktik','m_yildiz','m_gaia'];
      const peak = peakList.filter(t => TECHS[t] && e.techs[t]).length;
      const peakN = peakList.filter(t => TECHS[t]).length || 1;
      /* ═══ FAZ 53: KADİM ARAŞTIRMA ŞARTI ═══
         ÖLÇÜM (100 yıl × 3 tohum): ağaç 14-17. yılda tükeniyordu
         ve MIN_WIN_YEAR kilidi yalnız GECİKTİRİYORDU — üç tohumda
         da bilim zaferi çıktı (yıl 44, 47, 71).
         Artık ağacın tamamı YETMİYOR: 40 teknolojiden sonra açılan
         "Kadim Araştırma" döngüsünden ASCEND_NEED tur tamamlanmalı.
         Bu, bilimi bir varış değil sürekli bir yatırım yapıyor. */
      const kadim = Math.min(1, (e.ascend || 0) / ASCEND_NEED);
      return Math.min(done/total, peak/peakN, kadim);
    },
    txt(e, k){
      const total = BASE_TECH_IDS.length;
      const doneT = BASE_TECH_IDS.filter(t=>e.techs[t]).length;
      if (doneT >= total)
        return 'Kadim Araştırma ' + (e.ascend || 0) + ' / ' + ASCEND_NEED;
      const done = BASE_TECH_IDS.filter(t=>e.techs[t]).length;
      const peak = ['f_zaman','t_galaktik','m_yildiz'].filter(t=>e.techs[t]).length;
      return done + '/' + total + ' teknoloji · ' + peak + '/3 zirve';
    }
  }
};
/* Tüm ırklar tüm zafer yollarında AYNI eşiği aşmak zorundadır.
   Irka özel indirim kaldırıldı — kendi yolun sadece bir eğilim,
   ayrıcalık değil. */
function winScale(e, type){
  return 1;
}

/* ---------- zorluk ---------- */
const DIFFS = {
  kolay :{n:'KOLAY',  d:'Yapay zekâ ihtiyatlı',  aiMul:.75, aiAgr:.7,  start:1.35},
  normal:{n:'NORMAL', d:'Dengeli galaksi',       aiMul:1,   aiAgr:1,   start:1},
  zor   :{n:'ZOR',    d:'Rakipler acımasız',     aiMul:1.35,aiAgr:1.3, start:.85},
  kabus :{n:'KÂBUS',  d:'Galaksi seni istemiyor',aiMul:1.8, aiAgr:1.6, start:.7}
};
/* ═══════════════════════════════════════════════════════════════════
   FAZ 32 — GENİŞLETİLMİŞ EVREN
   ÖLÇÜM: "sys:88" tanımlıydı ama gerçekte 58 sistem üretiliyordu.
   Sebep: harita alanı (G.W) sabit 4200 ve minD oranı sabit; yıldızlar
   sığmayınca yerleştirme döngüsü sessizce vazgeçiyordu.
   Çözüm: harita alanı sistem sayısına göre ölçekleniyor (galaxyScale).
   ═══════════════════════════════════════════════════════════════════ */
const SIZES = {
  kucuk :{n:'KÜÇÜK',  sys:30,  ai:3,  d:'30 sistem · 4 imparatorluk'},
  orta  :{n:'ORTA',   sys:45,  ai:5,  d:'45 sistem · 6 imparatorluk'},
  buyuk :{n:'BÜYÜK',  sys:60,  ai:7,  d:'60 sistem · 8 imparatorluk'},
  devasa:{n:'DEVASA', sys:80,  ai:9,  d:'80 sistem · 10 imparatorluk'},
  ulu   :{n:'ULU',    sys:100, ai:11, d:'100 sistem · 12 imparatorluk · ağır'}
};
// BETA-SCALE.0: existing keys/values retain their historical seed paths.
const SCALE_STEPS=[30,45,60,80,100,125,150,175,200,225,250,275,300,350,400,450,500,600,700,800,900,1000];
const MAX_AI_COUNT=48;
// 24/32/48 AI are measured research targets, not accepted long-campaign options.
const SCALE_ACCEPTANCE={maxAI:16};
for(const n of SCALE_STEPS.filter(n=>n>100))SIZES['s'+n]={n:n+' SİSTEM',sys:n,ai:11,d:n+' sistem · PC',available:n<=500};
function availableGalaxySteps(){return SCALE_STEPS.filter(n=>Object.values(SIZES).some(s=>s.sys===n&&s.available!==false));}
function setupSizeKey(n){return Object.keys(SIZES).find(k=>SIZES[k].sys===n);}
function extendedEmpireColor(i){const h=(i*137.508)%360,s=.55,l=.48+(i%3)*.07,c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs(h/60%2-1)),m=l-c/2,parts=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return '#'+parts.map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('');}
// Missing field retains each historical size default; explicit values never clamp.
function aiCountFor(cfg){return cfg.aiCount===undefined?SIZES[cfg.size]?.ai:cfg.aiCount;}
const RIVAL_PERSONAS=['militarist','kriminal','izolasyonist'];
function rivalPreset(k,n){
  const r=k==='az'?[0,Math.ceil(n*.2)]:k==='cok'?[Math.round(n*.5),Math.round(n*.75)]:[Math.round(n*.25),Math.round(n*.45)];
  const max=Math.min(n,Math.max(r[0],r[1]));return {min:Math.min(r[0],max),max};
}
function rivalSetupError(cfg, count){
 if(cfg.aiRivals===undefined)return '';
 const r=cfg.aiRivals;
 return r&&Number.isInteger(r.min)&&Number.isInteger(r.max)&&r.min>=0&&r.min<=r.max&&r.max<=count
  ?'':'Rakip doktrin aralığı 0 ile AI sayısı arasında olmalı. Alt sınır üst sınırı geçemez.';
}
function assignRivalPersonas(cfg){
 if(cfg.aiRivals===undefined)return;
 const rivals=G.emps.filter(e=>e.ai&&!e.wild&&!e.crisisSide);
 const random=mulberry32(identityHash('ai-rivals:'+G.seed));
 const {min,max}=cfg.aiRivals,count=min+Math.floor(random()*(max-min+1));
 const ranked=rivals.map(e=>({e,r:random()})).sort((a,b)=>a.r-b.r||a.e.id-b.e.id);
 ranked.forEach(({e},i)=>{
   const current=personaKey(e);
   const next=i<count?(RIVAL_PERSONAS.includes(current)?current:RIVAL_PERSONAS[Math.floor(random()*RIVAL_PERSONAS.length)])
    :(RIVAL_PERSONAS.includes(current)?'yayilmaci':current);
   applyChosenPersona(e,next);delete e._pers;delete e._persAt;e._prof=null;
   personaOf(e);
   if(isPurifier(e))e.civics=e.civics.filter(key=>key!=='golge_kons');
   recalcMods(e);
 });
}
function setupConfigError(cfg){
 if(cfg.strategic!==undefined&&typeof cfg.strategic!=='boolean')return 'Özel materyal ayarı geçersiz.';
 if(!SIZES[cfg.size]||SIZES[cfg.size].available===false||(cfg.shape!==undefined&&!SHAPES[cfg.shape]))return 'Geçersiz galaksi boyutu veya şekli.';
 if(cfg.planetMul!==undefined&&!PLANET_MULS.includes(cfg.planetMul))return 'Kolonileştirilebilir gezegen çarpanı geçersiz.';
 if(cfg.cultureMul!==undefined&&!(cfg.culture===true&&CULTURE_MULS.includes(cfg.cultureMul)))return 'Kültür puanı çarpanı geçersiz.';   // KÜLTÜR-V3-KALİTE.2A
 if(cfg.tension!==undefined&&!(Object.hasOwn(TENSION_LEVELS,cfg.tension)&&cfg.tension!=='dengeli'))return 'Galaktik gerilim geçersiz.';   // BETA-WAR-GOALS.0
 if(cfg.anomalies!==undefined&&!(typeof ANOMALY_LEVELS!=='undefined'&&Object.hasOwn(ANOMALY_LEVELS,cfg.anomalies)))return 'Bilim anomalisi sıklığı geçersiz.';   // SAHA-ENTEGRE.0
 const n=aiCountFor(cfg);if(!Number.isInteger(n)||n<1||n>MAX_AI_COUNT)return 'AI devlet sayısı 1–48 arasında bir tam sayı olmalı.';
 if(n+1>SIZES[cfg.size].sys)return 'Seçilen galaksi bu kadar devleti güvenli yerleştirmek için çok küçük. Yıldız sayısını artır veya AI sayısını azalt.';
 const actualAI=n-(Array.isArray(cfg.humans)?cfg.humans.length:0);if(actualAI>SCALE_ACCEPTANCE.maxAI)return 'Bu sürümde uzun kampanyası doğrulanmış üst sınır '+SCALE_ACCEPTANCE.maxAI+' AI. 24/32/48 AI deneysel; seçim sessizce azaltılmaz.';return rivalSetupError(cfg,actualAI);
}
/* Harita kenarı: 30 sistem → 4200, 100 sistem → ~7670.
   Yıldız yoğunluğu (px/sistem) tüm boyutlarda benzer kalır. */
function galaxyScale(sysN){
  return Math.round(4200 * Math.sqrt(Math.max(30, sysN) / 30) * .78 + 900);
}
const SHAPES = {
  sarmal :{n:'SARMAL',  d:'Kollu galaksi'},
  halka  :{n:'HALKA',   d:'Merkezi boş'},
  kume   :{n:'KÜME',    d:'Dağınık öbekler'},
  /* BETA-GALAXY.0: yeni şekiller yalnız kendi anahtarlarıyla dallanır; eski üç şeklin nokta/hat RNG akışı aynıdır. */
  eliptik:{n:'ELİPTİK', d:'Uzun eksenli yoğun disk; yol uzun eksen boyunca uzar'},
  kumeli :{n:'KÜMELİ',  d:'Sıkı öbekler; öbekler arası az sayıda geçit'},
  cubuklu:{n:'ÇUBUKLU SARMAL', d:'Merkezde yoğun çubuk hattı ve iki kol'},
  duzensiz:{n:'DÜZENSİZ', d:'Asimetrik yoğun bölgeler ve boşluklar'}
};
const GALAXY_NEW_SHAPES=['eliptik','kumeli','cubuklu','duzensiz'];
/* Yeni şekil bağlamı (yalnız yeni anahtarlar): öbek merkezleri / yönelim tohumdan, ana akıştan çekilir. */
function galaxyShapeContext(shape, rnd, R, cx, cy, N){
  if (shape === 'kumeli'){
    const nk = Math.max(4, Math.min(12, Math.round(Math.sqrt(N) / 2.1)));
    const rc = R * Math.sqrt(.42 / nk), centers = [];
    for (let i = 0, g = 0; centers.length < nk && g < 4000; g++){
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * (R - rc * .9);
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (centers.every(c => Math.hypot(c.x - x, c.y - y) > rc * 2.25 - Math.min(g, 3000) * rc * .0004)) centers.push({x, y, w:.6 + rnd() * .8, i:i++});
    }
    return {centers, rc};
  }
  if (shape === 'eliptik') return {tilt: rnd() * Math.PI, ratio: .42 + rnd() * .1};
  if (shape === 'cubuklu') return {tilt: rnd() * Math.PI};
  if (shape === 'duzensiz'){
    const n = 3 + Math.floor(rnd() * 3), blobs = [], lean = rnd() * Math.PI * 2;
    for (let i = 0; i < n; i++){
      /* öbekler tohuma bağlı bir yöne yaslanır; ilk öbek ağır, öteki yarı seyrek kalır */
      const a = lean + (rnd() - .5) * 2.2, r = R * (.12 + rnd() * .42);
      blobs.push({x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, r: R * (.14 + rnd() * .24), w: (i === 0 ? 1.6 : .3) + rnd() * 1.1, sx: .55 + rnd() * .9});
    }
    return {blobs, total: blobs.reduce((t, b) => t + b.w, 0)};
  }
  return null;
}
function galaxyShapePoint(shape, rnd, R, cx, cy, ctx){
  if (shape === 'eliptik'){
    const a = rnd() * Math.PI * 2, r = Math.pow(rnd(), .72) * R;
    const ex = Math.cos(a) * r, ey = Math.sin(a) * r * ctx.ratio;
    return {x: cx + ex * Math.cos(ctx.tilt) - ey * Math.sin(ctx.tilt), y: cy + ex * Math.sin(ctx.tilt) + ey * Math.cos(ctx.tilt)};
  }
  if (shape === 'kumeli'){
    const tot = ctx.centers.reduce((t, c) => t + c.w, 0);
    let pick = rnd() * tot, c = ctx.centers[ctx.centers.length - 1];
    for (const k of ctx.centers){ pick -= k.w; if (pick <= 0){ c = k; break; } }
    const a = rnd() * Math.PI * 2, r = Math.pow(rnd(), .55) * ctx.rc;
    return {x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r, k: c.i};
  }
  if (shape === 'cubuklu'){
    let lx, ly;
    if (rnd() < .34){ lx = (rnd() * 2 - 1) * R * .42; ly = (rnd() - .5) * R * .12; }
    else {
      const side = rnd() < .5 ? 0 : Math.PI, t = Math.pow(rnd(), .8);
      const ang = side + t * 2.5 + (rnd() - .5) * .45, rr = R * .42 + t * R * .56 + (rnd() - .5) * R * .1;
      lx = Math.cos(ang) * rr; ly = Math.sin(ang) * rr;
    }
    return {x: cx + lx * Math.cos(ctx.tilt) - ly * Math.sin(ctx.tilt), y: cy + lx * Math.sin(ctx.tilt) + ly * Math.cos(ctx.tilt)};
  }
  if (shape === 'duzensiz'){
    if (rnd() < .1){ const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * R; return {x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r}; }
    let pick = rnd() * ctx.total, b = ctx.blobs[ctx.blobs.length - 1];
    for (const k of ctx.blobs){ pick -= k.w; if (pick <= 0){ b = k; break; } }
    const a = rnd() * Math.PI * 2, r = Math.pow(rnd(), .6) * b.r;
    return {x: b.x + Math.cos(a) * r * b.sx, y: b.y + Math.sin(a) * r / b.sx};
  }
  return null;
}
/* Kurulum ekranı önizlemesi: aynı şekil üreteci, sabit tohum, 70 nokta (oyun RNG'si / G kullanılmaz). */
function galaxyShapePreview(shape){
  const rnd = mulberry32(identityHash('shape-preview:' + shape)), R = 46, cx = 50, cy = 50, pts = [];
  const ctx = galaxyShapeContext(shape, rnd, R, cx, cy, 70);
  for (let g = 0; pts.length < 70 && g < 3000; g++){
    let p;
    if (GALAXY_NEW_SHAPES.includes(shape)) p = galaxyShapePoint(shape, rnd, R, cx, cy, ctx);
    else if (shape === 'sarmal'){ const arm = Math.floor(rnd() * 3), t = Math.pow(rnd(), .62), ang = arm * (Math.PI * 2 / 3) + t * 3.1 + (rnd() - .5) * .62, rr = t * R + (rnd() - .5) * R * .16; p = {x: cx + Math.cos(ang) * rr, y: cy + Math.sin(ang) * rr}; }
    else if (shape === 'halka'){ const ang = rnd() * Math.PI * 2, rr = R * (.52 + rnd() * .46); p = {x: cx + Math.cos(ang) * rr, y: cy + Math.sin(ang) * rr}; }
    else { const nk = 6, k = Math.floor(rnd() * nk), ka = (k / nk) * Math.PI * 2 + .4, kr = R * (.30 + (k % 3) * .24), a2 = rnd() * Math.PI * 2, r2 = Math.pow(rnd(), .6) * R * .30; p = {x: cx + Math.cos(ka) * kr + Math.cos(a2) * r2, y: cy + Math.sin(ka) * kr + Math.sin(a2) * r2}; }
    p.x = clamp(p.x, 3, 97); p.y = clamp(p.y, 3, 97);
    if (pts.every(q => Math.hypot(q.x - p.x, q.y - p.y) >= 4.2)) pts.push(p);
  }
  return pts;
}

/* ---------- yıldız sınıfları ---------- */
const STARS = [
  {n:'M Kırmızı Cüce', c:'#ff7b5c', r:4.5, w:30},
  {n:'K Turuncu',      c:'#ffab5c', r:5,   w:22},
  {n:'G Sarı',         c:'#ffe9a8', r:5.5, w:20},
  {n:'F Beyaz-Sarı',   c:'#fff6e0', r:6,   w:12},
  {n:'A Beyaz',        c:'#dff0ff', r:6.5, w:8},
  {n:'B Mavi',         c:'#a9d4ff', r:7.5, w:4},
  {n:'Nötron Yıldızı', c:'#e2f7ff', r:3,   w:2, ozel:1},
  {n:'Kara Delik',     c:'#1a1030', r:4,   w:2, ozel:1}
];

/* ---------- isim üreteci ---------- */
const SYL_A = ['Ar','Bel','Cyn','Dra','El','Fen','Gal','Hyd','Ith','Jor','Kal','Lyr','Mor','Nex','Orr','Pyr','Quo','Rha','Sol','Tar','Ulv','Ver','Wyn','Xan','Yel','Zor','Ath','Cor','Dun','Esh'];
const SYL_B = ['a','e','i','o','u','ae','ia','oo','ei','ya'];
const SYL_C = ['dor','nex','tar','mir','vos','kar','lith','ran','deth','zil','phor','gath','rus','ven','tyr','sha','krim','pol','dex','nar'];
const ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X'];

function starName(rnd){
  let s = pick(rnd,SYL_A);
  if (rnd()<.55) s += pick(rnd,SYL_B);
  s += pick(rnd,SYL_C);
  if (rnd()<.22) s += '-' + (Math.floor(rnd()*9)+1) + (Math.floor(rnd()*9)+1);
  return s;
}

/* ---------- olaylar (anomali) ---------- */
/* ═══════════════════════════════════════════════════════════════════
   FAZ 17 — ANOMALİ TÜRLERİ
   Her anomali bir SINIFA ait: haritada farklı simge ve renkle
   görünür, böylece oyuncu neyi taradığını önceden sezer.
   ═══════════════════════════════════════════════════════════════════ */
const ANOM_KINDS = {
  sinyal:{n:'Bilinmeyen Sinyal', ico:'≋', col:'#8b7bff',
    d:'Kaynağı belirsiz bir yayın. Genelde bilgi, bazen tuzak.'},
  kalinti:{n:'Antik Kalıntı', ico:'⌘', col:'#ff9b3d',
    d:'Kayıp bir uygarlıktan kalan yapı. Zengin ama uyandırılmamalı.'},
  megayapi:{n:'Terk Edilmiş Megayapı', ico:'◎', col:'#6ff2c8',
    d:'Devasa, sahipsiz bir inşa. İçinde ne olduğu bilinmiyor.'},
  dogal:{n:'Doğal Olgu', ico:'✦', col:'#65e08a',
    d:'Evrenin kendi tuhaflığı. Ölçüm değerli, yaklaşmak riskli.'}
};

const ANOMALIES = [
  {id:'a1', k:'megayapi', n:'Terk Edilmiş İstasyon', t:'Yörüngede sürüklenen kadim bir liman. Işıkları hâlâ yanıyor ama içeride kimse yok.',
   ch:[{t:'Sistemleri tara', d:'+180 araştırma', f:g=>{g.p.res.ara+=180; return 'Veri bankaları çözüldü: +180 araştırma.';}},
       {t:'Gövdeyi sök', d:'+220 mineral, +60 alaşım', f:g=>{g.p.res.min+=220; g.p.res.ala+=60; return 'İstasyon hurdaya ayrıldı: +220 mineral, +60 alaşım.';}}]},
  {id:'a2', k:'dogal', n:'Kristal Mezarlık', t:'Buzun altında, düzenli sıralar hâlinde dizilmiş devasa kristal sütunlar.',
   ch:[{t:'Örnek al', d:'+150 araştırma', f:g=>{g.p.res.ara+=150; return 'Kristal kafes yapısı çözümlendi: +150 araştırma.';}},
       {t:'Madencilik başlat', d:'+300 mineral', f:g=>{g.p.res.min+=300; return 'Kristal hasadı yapıldı: +300 mineral.';}}]},
  {id:'a3', k:'sinyal', n:'Sessiz Sinyal', t:'Gezegenin çekirdeğinden ritmik bir darbe geliyor. Hiçbir dile benzemiyor.',
   ch:[{t:'Sinyali yanıtla', d:'Riskli: bilinmeyen sonuç', uncertain:true, f:(g,r)=>{ if(r()<.5){g.p.res.ara+=320; return 'Sinyal bir arşivdi. Kütüphane açıldı: +320 araştırma.';} g.p.res.etk-=25; return 'Yanıt bir alarmdı. Bilinmeyen bir şey uyandı ve komşuların paniğe kapıldı: −25 etki.';}},
       {t:'Kayıt al ve uzaklaş', d:'+90 araştırma', f:g=>{g.p.res.ara+=90; return 'Sinyal arşivlendi: +90 araştırma.';}}]},
  {id:'a4', k:'megayapi', n:'Savaş Enkazı', t:'Kimliği belirsiz iki filo burada birbirini yok etmiş. Enkaz hâlâ soğumamış.',
   ch:[{t:'Silah sistemlerini incele', d:'+200 araştırma', f:g=>{g.p.res.ara+=200; return 'Yabancı silah mimarisi çözüldü: +200 araştırma.';}},
       {t:'Alaşımı topla', d:'+140 alaşım', f:g=>{g.p.res.ala+=140; return 'Enkaz eritildi: +140 alaşım.';}}]},
  {id:'a5', k:'dogal', n:'Yaşam İzleri', t:'Atmosferde işlenmiş organik bileşikler var. Burada bir şey yaşıyordu.',
   ch:[{t:'Biyosferi haritala', d:'+130 araştırma, +80 yiyecek', f:g=>{g.p.res.ara+=130; g.p.res.yiy+=80; return 'Biyosfer kataloglandı: +130 araştırma, +80 yiyecek.';}},
       {t:'Karantinaya al', d:'+15 etki', f:g=>{g.p.res.etk+=15; return 'İhtiyat komşularınca takdir edildi: +15 etki.';}}]},
  {id:'a6', k:'megayapi', n:'Yörünge Deposu', t:'Otomatik bir kargo deposu, yüklerini teslim edeceği imparatorluğu bekliyor. O imparatorluk artık yok.',
   ch:[{t:'Depoyu boşalt', d:'+260 mineral, +120 enerji', f:g=>{g.p.res.min+=260; g.p.res.ene+=120; return 'Kargo devralındı: +260 mineral, +120 enerji.';}},
       {t:'Yazılımı çöz', d:'+170 araştırma', f:g=>{g.p.res.ara+=170; return 'Depo zekâsı incelendi: +170 araştırma.';}}]},
  {id:'a7', k:'dogal', n:'Boşluk Balinası İskeleti', t:'Kilometrelerce uzunlukta, uzayda yüzerek ölmüş bir canlının kalıntısı.',
   ch:[{t:'Kemik yapısını incele', d:'+240 araştırma', f:g=>{g.p.res.ara+=240; return 'Biyo-mühendislik dersleri alındı: +240 araştırma.';}},
       {t:'Cesedi hasat et', d:'+200 yiyecek, +90 mineral', f:g=>{g.p.res.yiy+=200; g.p.res.min+=90; return 'Hasat tamamlandı: +200 yiyecek, +90 mineral.';}}]},
  {id:'a8', k:'megayapi', n:'Yörüngesel Ayna', t:'Yıldızın ışığını gezegene odaklayan devasa bir yapay ayna. Kim, neden?',
   ch:[{t:'Aynayı devral', d:'+3 aylık enerji (kalıcı)', f:g=>{g.p.extra.eneFlat=(g.p.extra.eneFlat||0)+3; recalcMods(g.p); return 'Ayna şebekeye bağlandı: kalıcı +3 enerji/ay.';}},
       {t:'Yapımcıyı ara', d:'+210 araştırma', f:g=>{g.p.res.ara+=210; return 'Yapımcının izi bulunamadı ama teknolojisi anlaşıldı: +210 araştırma.';}}]},
  {id:'a9', k:'kalinti', n:'Kapalı Kapı', t:'Gezegenin yüzeyinde, hiçbir bilinen malzemeden yapılmamış bir kapı. Kilitli.',
   ch:[{t:'Kapıyı zorla', d:'Riskli', uncertain:true, f:(g,r)=>{ if(r()<.45){ g.p.res.ara+=420; return 'Kapı açıldı. İçerideki arşiv paha biçilemez: +420 araştırma.';} g.p.res.min-=60; return 'Kapı ekibi yuttu. Sondaj takımı kayıp: −60 mineral.';}},
       {t:'Mühürlü bırak', d:'+120 araştırma', f:g=>{g.p.res.ara+=120; return 'Kapı belgelendi ve mühürlü bırakıldı: +120 araştırma.';}}]},
  {id:'a10', k:'megayapi', n:'Terkedilmiş Tersane', t:'Yörüngede, yarım kalmış bir gemi iskeletiyle birlikte duran otomatik bir tersane.',
   ch:[{t:'Tersaneyi kurtar', d:'+180 alaşım', f:g=>{g.p.res.ala+=180; return 'Tersane sökülüp taşındı: +180 alaşım.';}},
       {t:'İnşa planlarını al', d:'+260 araştırma', f:g=>{g.p.res.ara+=260; return 'Gemi mimarisi arşivlendi: +260 araştırma.';}}]},

  /* ── FAZ 17: RİSKLİ ANOMALİLER ──
     Her seçim ödül değil. Açgözlülük bedel ödetir; temkin ödülü
     küçültür. Keşif artık gerçek bir karar. */
  {id:'a11', k:'sinyal', n:'Bilinmeyen Sinyal', t:'Sistemin derinliğinden düzenli aralıklarla bir çağrı geliyor. Kaynağı hiçbir kayıtta yok.',
   ch:[{t:'Sinyale karşılık ver', d:'büyük ödül · risk var', f:g=>{
        if (rnd() < .55){ g.p.res.ara += 420; return 'Karşılık verildi: kadim bir zekâ bize bilgi bıraktı — +420 araştırma.'; }
        for (const c of g.p.colonies){ const pl = g.sys[c.s].planets[c.p];
          if (pl.col) pl.col.stab = clamp(pl.col.stab - 14, 0, 100); }
        return 'Sinyal bir çağrıymış. Halk arasında kâbuslar başladı: tüm kolonilerde istikrar −14.';}},
       {t:'Kaydet ve uzaklaş', d:'+140 araştırma', f:g=>{g.p.res.ara+=140; return 'Sinyal arşivlendi, temas kurulmadı: +140 araştırma.';}}]},

  {id:'a12', k:'megayapi', n:'Terk Edilmiş Megayapı', t:'Bir gezegeni saran, yarısı çökmüş devasa bir halka. İnşa edenler geri dönmemiş.',
   ch:[{t:'İçeri dal ve söktür', d:'çok mineral · gemi riski', f:g=>{
        if (rnd() < .62){ g.p.res.min += 640; g.p.res.ala += 150;
          return 'Halkanın omurgası söküldü: +640 mineral, +150 alaşım.'; }
        const f2 = g.fleets.filter(x => x.e === g.p.id && x.ships.length);
        if (f2.length){ const ff = f2[Math.floor(rnd()*f2.length)];
          const kayip = Math.max(1, Math.floor(ff.ships.length * .35));
          if(kayip>=ff.ships.length)fleetLost(ff,'rule','Kalıntı sökümünde çöküş');
          ff.ships.splice(0, kayip);
          return 'Yapı çöktü — ' + kayip + ' gemi enkazın altında kaldı.'; }
        return 'Yapı çöktü, kıl payı kurtulduk.';}},
       {t:'Dıştan haritala', d:'+300 araştırma', f:g=>{g.p.res.ara+=300; return 'Mimarisi tarandı: +300 araştırma.';}}]},

  {id:'a13', k:'kalinti', n:'Antik Kalıntı Mezarlığı', t:'Yüzeyde binlerce yıl önce gömülmüş bir uygarlığın izleri. Bazı mezarlar mühürlü.',
   ch:[{t:'Mühürleri kır', d:'ödül ya da salgın', f:g=>{
        if (rnd() < .58){ g.p.res.ara += 340; g.p.res.etk += 60;
          return 'Mezarlar bir arşiv çıktı: +340 araştırma, +60 etki.'; }
        for (const c of g.p.colonies){ const pl = g.sys[c.s].planets[c.p];
          if (pl.col && pl.col.pop > 3) pl.col.pop -= 1; }
        return 'Mühürler bir patojeni serbest bıraktı. Kolonilerde nüfus kaybı.';}},
       {t:'Saygıyla belgele', d:'+180 araştırma, +40 etki', f:g=>{
        g.p.res.ara+=180; g.p.res.etk+=40;
        return 'Mezarlığa dokunulmadı, kayıt altına alındı: +180 araştırma, +40 etki.';}}]},
  {id:'a14', k:'kalinti', n:'Mühürlü Lahit',
   t:'Asteroidin göbeğine oyulmuş, dışarıdan mühürlenmiş bir oda. Mühürler İÇERİDEN değil, dışarıdan vurulmuş.',
   ch:[{t:'Mührü kırma, uzaktan tara', d:'+140 araştırma · güvenli',
        f:g=>{ g.p.res.ara += 140; return 'Taramalar tamamlandı, mühre dokunulmadı: +140 araştırma.'; }},
       {t:'Mührü kır', d:'+700 mineral · TEHLİKELİ',
        f:g=>{ g.p.res.min += 700;
          if (rnd() < .45){
            g.p.crisis = 'salgin'; g.p.crisisAt = g.day;
            for (const c of g.p.colonies){
              const pl = g.sys[c.s].planets[c.p];
              if (pl.col) pl.col.stab = clamp(pl.col.stab - 20, 0, 100);
            }
            return 'Lahit açıldı: +700 mineral — ama içeriden bir şey çıktı. Kolonilerinde salgın başladı.';
          }
          return 'Lahit boştu: +700 mineral. Mühürleri kimin vurduğu bilinmiyor.'; }}]},
  {id:'a15', k:'sinyal', n:'Tekrarlayan Çağrı',
   t:'Aynı 11 saniyelik ses döngüsü, 4.000 yıldır boşluğa yayınlanıyor. Sinyal bir konum bildiriyor.',
   ch:[{t:'Sinyali çöz', d:'+260 araştırma, +80 etki',
        f:g=>{ g.p.res.ara += 260; g.p.res.etk += 80;
          return 'Çağrı bir yol tarifiydi. Arşivlendi: +260 araştırma, +80 etki.'; }},
       {t:'Sinyali yanıtla', d:'??? · TEHLİKELİ',
        f:g=>{ if (rnd() < .55){
            g.p.res.ara += 620; g.p.res.etk += 140;
            return 'Karşılık geldi — dost bir arşiv zekâsı. Bilgi paylaşıldı: +620 araştırma, +140 etki.';
          }
          const dusman = g.emps.filter(x => !x.dead && x.id !== g.p.id && x.contact[g.p.id]);
          if (dusman.length){
            const d = dusman[Math.floor(rnd() * dusman.length)];
            d.rel[g.p.id] = clamp(d.rel[g.p.id] - 35, -100, 100);
            if (typeof remember === 'function') remember(d, g.p.id, 'casusYakalan');
            return 'Yanıtını ' + d.name + ' dinledi ve konumunu öğrendi. Aranız bozuldu.';
          }
          return 'Yanıt verdin. Karanlıktan cevap gelmedi... henüz.'; }}]},
  {id:'a16', k:'megayapi', n:'Dönen Halka',
   t:'Yıldızın etrafında hâlâ dönen, kilometrelerce çaplı bir halka. Yüzeyinde tek bir çizik bile yok.',
   ch:[{t:'Malzemeyi incele', d:'+320 araştırma, +90 alaşım',
        f:g=>{ g.p.res.ara += 320; g.p.res.ala += 90;
          return 'Alaşım bileşimi çözüldü: +320 araştırma, +90 alaşım.'; }},
       {t:'Sökmeye çalış', d:'+900 mineral · TEHLİKELİ',
        f:g=>{ if (rnd() < .40){
            const f2 = g.fleets.filter(x => x.e === g.p.id && x.ships.length);
            if (f2.length){
              const kurban = f2[Math.floor(rnd() * f2.length)];
              const kayip = Math.max(1, Math.floor(kurban.ships.length * .5));
              if(kayip>=kurban.ships.length)fleetLost(kurban,'rule','Kalıntı savunma olayı');
              kurban.ships.splice(0, kayip);
              if (!kurban.ships.length) g.fleets = g.fleets.filter(x => x !== kurban);
              return 'Halka kendini savundu — ' + kayip + ' gemi kaybedildi. Mineral alınamadı.';
            }
          }
          g.p.res.min += 900;
          return 'Bir parça koparıldı: +900 mineral. Halka dönmeye devam ediyor.'; }}]}
];

/* ---------- ZİNCİRLEME HİKÂYE OLAYLARI ----------
   Bir seçim sonraki bölümü tetikler (ch[].next). Bunlar araştırmaya
   bağlı değildir; kendiliğinden başınıza gelir.                    */
const CHAINS = {
  /* === SESSİZ GEMİ === */
  hayalet1:{n:'Sessiz Gemi', bas:1, w:10,
    t:'{SISTEM} sınırında, hiçbir imparatorluğa ait olmayan devasa bir gemi sürükleniyor. Motorları soğuk, ama iç ışıkları hâlâ yanıyor.',
    ch:[
      {t:'İçeri ekip gönder', d:'Riskli — büyük ödül olabilir', next:'hayalet2a'},
      {t:'Uzaktan tara ve bırak', d:'+180 araştırma, risk yok',
       f:g=>{ g.p.res.ara += 180; return 'Gemi taranıp arşivlendi: +180 araştırma.'; }},
      {t:'Yörüngeden imha et', d:'+120 alaşım, komşular tedirgin olur',
       f:g=>{ g.p.res.ala += 120; g.emps.forEach(o=>{ if(o.id!==g.p.id) g.p.rel[o.id] = clamp(g.p.rel[o.id]-4,-100,100); });
              return 'Gemi parçalandı: +120 alaşım. Komşular bu aceleciliği not etti.'; }}
    ]},
  hayalet2a:{n:'Sessiz Gemi — Güverte', bas:0,
    t:'Ekip içeri girdi. Koridorlar boş; mürettebatın izi yok ama her şey yerli yerinde. Köprüde hâlâ çalışan bir veri çekirdeği var.',
    ch:[
      {t:'Çekirdeği söküp getir', d:'+420 araştırma, ama gemi tepki verebilir', next:'hayalet3a'},
      {t:'Gemiyi olduğu gibi çek', d:'+260 alaşım, +90 mineral',
       f:g=>{ g.p.res.ala += 260; g.p.res.min += 90; return 'Gemi tersaneye çekildi: +260 alaşım, +90 mineral.'; }},
      {t:'Ekibi geri çağır', d:'+60 araştırma, güvenli',
       f:g=>{ g.p.res.ara += 60; return 'Ekip döndü. Kayıtlar arşivlendi: +60 araştırma.'; }}
    ]},
  hayalet3a:{n:'Sessiz Gemi — Uyanış', bas:0,
    t:'Çekirdek söküldüğü an gemi uyandı. Bir ses tüm frekanslardan tek bir cümle tekrarlıyor: kendi dilimizde, ama kimse ona bu dili öğretmedi.',
    ch:[
      {t:'Cevap ver', d:'Bilinmeyen sonuç',
       uncertain:true, f:(g,r)=>{ if (r() < .55){ g.p.res.ara += 700; g.p.extra.araMul = (g.p.extra.araMul||0)+.05; recalcMods(g.p);
                    return 'Gemi bir öğretmendi. Arşivi açıldı: +700 araştırma ve kalıcı +%5 araştırma.'; }
                  g.p.res.ara += 200; g.p.res.min -= 150;
                  return 'Gemi kendini imha etti. Ekip son anda kaçtı: +200 araştırma, −150 mineral.'; }},
      {t:'Çekirdeği geri tak ve kaç', d:'Güvenli çıkış',
       f:g=>{ g.p.res.ara += 300; return 'Gemi tekrar sustu. Elde kalan veri yine de değerli: +300 araştırma.'; }}
    ]},

  /* === MADEN GREVİ / İŞÇİ HAREKETİ === */
  grev1:{n:'Derin Maden Kazası', bas:1, w:9,
    t:'{KOLONI} kolonisinde bir maden galerisi çöktü. Kurtarma sürüyor, ama işçiler çalışma koşullarının yıllardır göz ardı edildiğini söylüyor.',
    ch:[
      {t:'Kurtarmaya her şeyi yığ', d:'−200 mineral, halk minnettar kalır', next:'grev2a'},
      {t:'Üretimi sürdür, kurtarmayı sınırla', d:'+150 mineral, istikrar düşer', next:'grev2b'},
      {t:'Bağımsız soruşturma başlat', d:'−80 etki, uzun vadeli kazanç', next:'grev2c'}
    ]},
  grev2a:{n:'Kurtarma', bas:0,
    t:'Bütün ekipman sahaya sürüldü. 200 madenci kurtarıldı; haber tüm imparatorlukta yankılandı.',
    ch:[
      {t:'Madencileri onurlandır', d:'−200 mineral, +40 etki, kolonilerde istikrar +8',
       f:g=>{ g.p.res.min -= 200; g.p.res.etk += 40;
              g.p.colonies.forEach(c=>{ const pl = g.sys[c.s].planets[c.p]; if (pl.col) pl.col.stab = clamp(pl.col.stab+8,0,100); });
              return 'Kurtarma başarılı. Halk gurur duyuyor: +40 etki, tüm kolonilerde istikrar arttı.'; }}
    ]},
  grev2b:{n:'Sessizlik', bas:0,
    t:'Üretim durmadı. Kayıp sayısı açıklanmadı ama herkes biliyor. Madenci sendikaları örgütleniyor.',
    ch:[
      {t:'Sendikaları dağıt', d:'İstikrar −14, +250 mineral',
       f:g=>{ g.p.res.min += 250;
              g.p.colonies.forEach(c=>{ const pl = g.sys[c.s].planets[c.p]; if (pl.col) pl.col.stab = clamp(pl.col.stab-14,0,100); });
              return 'Sendikalar dağıtıldı. Üretim rekor kırdı ama halk küstü.'; }},
      {t:'Geç de olsa taviz ver', d:'−120 enerji, +150 mineral',
       f:g=>{ g.p.res.ene -= 120; g.p.res.min += 150;
              return 'Taviz kabul edildi. Kriz atlatıldı ama güven yıprandı.'; }}
    ]},
  grev2c:{n:'Soruşturma', bas:0,
    t:'Soruşturma, kazanın önlenebilir olduğunu ve raporların yıllardır saklandığını ortaya çıkardı. Sorumlular üst kademede.',
    ch:[
      {t:'Sorumluları yargıla', d:'+70 etki, kalıcı +%4 mineral',
       f:g=>{ g.p.res.etk += 70; g.p.extra.minMul = (g.p.extra.minMul||0)+.04; recalcMods(g.p);
              return 'Adalet işledi. Yeni güvenlik standartları verimliliği artırdı: kalıcı +%4 mineral.'; }},
      {t:'Raporu kapat', d:'+220 mineral, istikrar −10',
       f:g=>{ g.p.res.min += 220;
              g.p.colonies.forEach(c=>{ const pl = g.sys[c.s].planets[c.p]; if (pl.col) pl.col.stab = clamp(pl.col.stab-10,0,100); });
              return 'Rapor rafa kalktı. Kimse inanmadı ama kimse de konuşmuyor.'; }}
    ]},

  /* === YABANCI SİNYAL === */
  sinyal1:{n:'Derin Uzay Sinyali', bas:1, w:8,
    t:'{SISTEM} dinleme istasyonumuz galaksinin dışından bir yayın yakaladı. Tekrarlanan bir matematik dizisi — kasıtlı olarak gönderilmiş.',
    ch:[
      {t:'Diziyi çöz', d:'Araştırma yatırımı gerekir', next:'sinyal2a'},
      {t:'Yanıt gönder', d:'Cesur — sonuçları bilinmiyor', next:'sinyal2b'},
      {t:'Frekansı karart', d:'+30 etki, konu kapanır',
       f:g=>{ g.p.res.etk += 30; return 'Yayın bastırıldı. Bazı bilim insanları istifa etti.'; }}
    ]},
  sinyal2a:{n:'Sinyal — Çözüm', bas:0,
    t:'Dizi bir haritaydı. Galaksinin kenarında, hiçbir yıldız katalogunda olmayan bir koordinatı işaret ediyor.',
    ch:[
      {t:'Keşif filosu yolla', d:'+520 araştırma, +2 sensör menzili',
       f:g=>{ g.p.res.ara += 520; g.p.extra.sensor = (g.p.extra.sensor||0)+1; recalcMods(g.p);
              return 'Koordinatta terk edilmiş bir gözlem ağı bulundu: +520 araştırma, sensör menzili +1.'; }},
      {t:'Koordinatı gizli tut', d:'+180 etki',
       f:g=>{ g.p.res.etk += 180; return 'Harita devlet sırrı ilan edildi: +180 etki.'; }}
    ]},
  sinyal2b:{n:'Sinyal — Yanıt', bas:0,
    t:'Yanıtımız gönderildi. Sekiz ay sonra karşılık geldi: bu kez bir görüntü. Kendi galaksimizin haritası — ama üzerinde hiç bilmediğimiz sınırlar çizili.',
    ch:[
      {t:'Sınırları incele', d:'Riskli bilgi',
       uncertain:true, f:(g,r)=>{ if (r()<.5){ g.p.res.ara += 600; return 'Harita gelecekteki bir galaksiyi gösteriyordu. Anlamı belirsiz: +600 araştırma.'; }
                  g.emps.forEach(o=>{ if(o.id!==g.p.id) g.p.rel[o.id] = clamp(g.p.rel[o.id]-12,-100,100); });
                  return 'Harita sızdı. Diğer imparatorluklar bizim onlarla ilgili planlar yaptığımızı düşünüyor: ilişkiler bozuldu.'; }},
      {t:'İletişimi kes', d:'+250 araştırma',
       f:g=>{ g.p.res.ara += 250; return 'Kanal kapatıldı. Eldeki veri yine de öğretici: +250 araştırma.'; }}
    ]},

  /* === SALGIN === */
  salgin1:{n:'Bilinmeyen Salgın', bas:1, w:9,
    t:'{KOLONI} kolonimizde hızla yayılan bir hastalık ortaya çıktı. Kaynağı belirsiz; tıbbi ekipler daha önce böyle bir şey görmedi.',
    ch:[
      {t:'Koloniyi karantinaya al', d:'Üretim durur ama yayılma engellenir', next:'salgin2a'},
      {t:'Aşı araştırmasına yüklen', d:'−300 araştırma, hızlı çözüm şansı', next:'salgin2b'},
      {t:'Görmezden gel', d:'Tehlikeli', next:'salgin2c'}
    ]},
  salgin2a:{n:'Karantina', bas:0,
    t:'Koloni mühürlendi. Salgın kontrol altında ama içeride yaşam durdu.',
    ch:[
      {t:'Karantinayı sürdür', d:'İstikrar −8, salgın biter',
       f:g=>{ const c = g.p.colonies[0];
              if (c){ const pl = g.sys[c.s].planets[c.p]; if (pl.col) pl.col.stab = clamp(pl.col.stab-8,0,100); }
              return 'Salgın söndü. Karantina kalktı, ama izler kaldı.'; }},
      {t:'Erken aç, üretime dön', d:'Risk: nüfus kaybı',
       uncertain:true, f:(g,r)=>{ const c = g.p.colonies[0];
              if (r()<.45 && c){ const pl = g.sys[c.s].planets[c.p]; if (pl.col) pl.col.pop = Math.max(1, pl.col.pop-3);
                return 'Salgın geri döndü: 3 nüfus kaybedildi.'; }
              g.p.res.min += 180; return 'Risk tuttu. Üretim erken başladı: +180 mineral.'; }}
    ]},
  salgin2b:{n:'Aşı', bas:0,
    t:'Laboratuvarlar gece gündüz çalıştı. Aşı bulundu — ve beklenmedik bir yan etkisi var: bağışıklık sistemini kalıcı güçlendiriyor.',
    ch:[
      {t:'Herkese uygula', d:'Kalıcı +%6 nüfus artışı',
       f:g=>{ g.p.res.ara -= 300; g.p.extra.growMul = (g.p.extra.growMul||0)+.06; recalcMods(g.p);
              return 'Aşı imparatorluk geneline yayıldı: kalıcı +%6 nüfus artışı.'; }},
      {t:'Formülü sat', d:'+400 enerji, +60 ilişki',
       f:g=>{ g.p.res.ara -= 300; g.p.res.ene += 400;
              g.emps.forEach(o=>{ if(o.id!==g.p.id) g.p.rel[o.id] = clamp(g.p.rel[o.id]+10,-100,100); });
              return 'Formül komşulara satıldı: +400 enerji ve iyi niyet.'; }}
    ]},
  salgin2c:{n:'Yayılma', bas:0,
    t:'Salgın diğer kolonilere sıçradı. Artık geç kaldık.',
    ch:[
      {t:'Acil müdahale', d:'−500 enerji, hasarı sınırla',
       f:g=>{ g.p.res.ene -= 500;
              g.p.colonies.forEach(c=>{ const pl = g.sys[c.s].planets[c.p]; if (pl.col) pl.col.stab = clamp(pl.col.stab-6,0,100); });
              return 'Salgın büyük maliyetle durduruldu.'; }},
      {t:'Doğal seyrine bırak', d:'Ağır nüfus kaybı',
       f:g=>{ g.p.colonies.forEach(c=>{ const pl = g.sys[c.s].planets[c.p];
                if (pl.col) pl.col.pop = Math.max(1, pl.col.pop - 2); });
              return 'Salgın kendiliğinden söndü — ama her kolonide 2 nüfus kaybedildi.'; }}
    ]},

  /* === KAYIP KOLONİ === */
  kayip1:{n:'Kayıp Koloni Sinyali', bas:1, w:9,
    t:'{SISTEM} yakınlarından, kayıtlarımızda olmayan bir koloniden imdat çağrısı geliyor. Bizim dilimizi konuşuyorlar ve bizden olduklarını söylüyorlar.',
    ch:[
      {t:'Kurtarma filosu yolla', d:'Kim oldukları anlaşılacak', next:'kayip2a'},
      {t:'Önce kimlik doğrula', d:'Temkinli yaklaşım', next:'kayip2b'},
      {t:'Sinyali yok say', d:'+40 etki, konu kapanır',
       f:g=>{ g.p.res.etk += 40; return 'Çağrı cevapsız kaldı. Bir süre sonra sustu.'; }}
    ]},
  kayip2a:{n:'Kayıp Koloni — Karşılaşma', bas:0,
    t:'Koloni gerçek. Yüzyıllar önce yolunu kaybetmiş bir yerleşim gemisinin torunları. Teknolojileri ilkel ama kendi çözümlerini geliştirmişler — bazıları bizimkinden farklı ve zekice.',
    ch:[
      {t:'İmparatorluğa kat', d:'Anavatanda +5 nüfus, teknolojilerini öğren',
       f:g=>{ const c = g.p.colonies[0];
              if (c){ const pl = g.sys[c.s].planets[c.p]; if (pl.col) pl.col.pop += 5; }
              g.p.res.ara += 350;
              return 'Koloni katıldı: +5 nüfus, +350 araştırma. Farklı düşünme biçimleri kayıt altına alındı.'; }},
      {t:'Bağımsız bırak, ittifak kur', d:'+120 etki, kalıcı +%5 diplomasi',
       f:g=>{ g.p.res.etk += 120; g.p.extra.dipMul = (g.p.extra.dipMul||0)+.05; recalcMods(g.p);
              return 'Bağımsızlıkları tanındı. Bu jest galakside konuşuluyor: kalıcı +%5 ikna gücü.'; }}
    ]},
  kayip2b:{n:'Kayıp Koloni — Doğrulama', bas:0,
    t:'Doğrulama beklenmedik bir sonuç verdi: sinyal bir koloniden değil, otomatik bir tuzak vericiden geliyor. Etrafında enkaz var — daha önce cevap verenlerin enkazı.',
    ch:[
      {t:'Tuzağı imha et', d:'+180 alaşım, bölge güvenli',
       f:g=>{ g.p.res.ala += 180; return 'Verici yok edildi. Enkazdan +180 alaşım toplandı.'; }},
      {t:'Tuzağı incele', d:'Kim kurdu?',
       uncertain:true, f:(g,r)=>{ if (r()<.6){ g.p.res.ara += 480; return 'Verici çok eski bir avcı türüne ait. Teknolojisi çözüldü: +480 araştırma.'; }
                  g.p.res.ala -= 60; return 'İnceleme sırasında verici patladı: −60 alaşım.'; }}
    ]},

  /* === İÇ SİYASET === */
  siyaset1:{n:'Muhalefet Yükseliyor', bas:1, w:8,
    t:'{KOLONI} başta olmak üzere kolonilerde yönetim biçimimizi sorgulayan bir hareket büyüyor. Talepleri açık: daha fazla söz hakkı.',
    ch:[
      {t:'Reform yap', d:'İstikrar artar, merkezî güç azalır', next:'siyaset2a'},
      {t:'Hareketi bastır', d:'Kısa vadeli düzen, uzun vadeli risk', next:'siyaset2b'},
      {t:'Referandum ilan et', d:'Halk karar versin', next:'siyaset2c'}
    ]},
  siyaset2a:{n:'Reform', bas:0,
    t:'Yerel meclisler kuruldu. Karar alma yavaşladı ama halk yönetime güveniyor.',
    ch:[
      {t:'Reformu derinleştir', d:'Kalıcı +%8 nüfus artışı, −%4 mineral',
       f:g=>{ g.p.extra.growMul = (g.p.extra.growMul||0)+.08;
              g.p.extra.minMul = (g.p.extra.minMul||0)-.04; recalcMods(g.p);
              g.p.colonies.forEach(c=>{ const pl=g.sys[c.s].planets[c.p]; if(pl.col) pl.col.stab=clamp(pl.col.stab+12,0,100); });
              return 'Yeni düzen kuruldu: nüfus daha hızlı artıyor, üretim biraz yavaşladı.'; }},
      {t:'Burada dur', d:'İstikrar +10',
       f:g=>{ g.p.colonies.forEach(c=>{ const pl=g.sys[c.s].planets[c.p]; if(pl.col) pl.col.stab=clamp(pl.col.stab+10,0,100); });
              return 'Reform sınırlı kaldı ama huzur sağlandı.'; }}
    ]},
  siyaset2b:{n:'Bastırma', bas:0,
    t:'Hareket dağıtıldı. Sokaklar sessiz. Ama sessizliğin altında bir şey birikiyor.',
    ch:[
      {t:'Denetimi artır', d:'Kalıcı +%6 mineral, −%10 araştırma',
       f:g=>{ g.p.extra.minMul = (g.p.extra.minMul||0)+.06;
              g.p.extra.araMul = (g.p.extra.araMul||0)-.10; recalcMods(g.p);
              return 'Sıkı denetim üretimi artırdı ama özgür düşünce kurudu.'; }},
      {t:'Af ilan et', d:'İstikrar +14, +50 etki',
       f:g=>{ g.p.res.etk += 50;
              g.p.colonies.forEach(c=>{ const pl=g.sys[c.s].planets[c.p]; if(pl.col) pl.col.stab=clamp(pl.col.stab+14,0,100); });
              return 'Af beklenmiyordu. Halk şaşkın ama minnettar.'; }}
    ]},
  siyaset2c:{n:'Referandum', bas:0,
    t:'Sonuçlar çok yakın çıktı. İmparatorluk neredeyse ikiye bölünmüş durumda.',
    ch:[
      {t:'Sonuca uy', d:'İstikrar +18, −60 etki',
       f:g=>{ g.p.res.etk -= 60;
              g.p.colonies.forEach(c=>{ const pl=g.sys[c.s].planets[c.p]; if(pl.col) pl.col.stab=clamp(pl.col.stab+18,0,100); });
              return 'Halk iradesi tanındı. Meşruiyet güçlendi, merkezî otorite zayıfladı.'; }},
      {t:'Sonucu iptal et', d:'+140 etki, istikrar −20',
       f:g=>{ g.p.res.etk += 140;
              g.p.colonies.forEach(c=>{ const pl=g.sys[c.s].planets[c.p]; if(pl.col) pl.col.stab=clamp(pl.col.stab-20,0,100); });
              return 'Referandum geçersiz sayıldı. Otorite korundu, güven kaybedildi.'; }}
    ]},

  /* === TEKNOLOJİ ÖDÜLLÜ: TERK EDİLMİŞ LABORATUVAR === */
  lab1:{n:'Yörüngedeki Laboratuvar', bas:1, w:8,
    t:'{SISTEM} sisteminde, hâlâ enerji üreten kapalı bir araştırma istasyonu bulundu. Kimin olduğu belirsiz.',
    ch:[
      {t:'İstasyonu aç', d:'İçeride ne var?', next:'lab2a'},
      {t:'Uzaktan enerji imzasını incele', d:'+240 araştırma, güvenli',
       f:g=>{ g.p.res.ara += 240; return 'Enerji imzası çözümlendi: +240 araştırma.'; }}
    ]},
  lab2a:{n:'Laboratuvar — İçeride', bas:0,
    t:'İstasyon bir silah laboratuvarıymış. Deneyler yarım kalmış; ama notlar eksiksiz. Burada tamamlanmamış bir teknoloji var.',
    ch:[
      {t:'Silah araştırmasını tamamla', d:'Bir mühendislik teknolojisi bedava',
       f:g=>{ const av = availTechs(g.p, 'muh');
              if (av.length){ const id = av[0]; grantResearchTech(g.p,id,'event'); recalcMods(g.p);
                return 'Notlar tamamlandı — ' + TECHS[id].n + ' bedava kazanıldı!'; }
              g.p.res.ara += 500; return 'Araştıracak yeni bir şey kalmamış: +500 araştırma.'; }},
      {t:'Fizik verilerini al', d:'Bir fizik teknolojisi bedava',
       f:g=>{ const av = availTechs(g.p, 'fiz');
              if (av.length){ const id = av[0]; grantResearchTech(g.p,id,'event'); recalcMods(g.p);
                return 'Veriler çözüldü — ' + TECHS[id].n + ' bedava kazanıldı!'; }
              g.p.res.ara += 500; return 'Veriler zaten bildiklerimizdi: +500 araştırma.'; }},
      {t:'İstasyonu mühürle', d:'+90 etki — bazı bilgiler tehlikelidir',
       f:g=>{ g.p.res.etk += 90; return 'İstasyon mühürlendi. Bazı kapılar kapalı kalmalı.'; }}
    ]},

  /* === YABANCI KAÇAK === */
  kacak1:{n:'Sığınmacı Bilim İnsanı', bas:1, w:7,
    t:'{IRK} imparatorluğundan kaçan bir bilim insanı sınırımıza sığındı. Yanında şifreli veri modülleri var.',
    ch:[
      {t:'Sığınma hakkı ver', d:'Veriler bizim olur, komşu öfkelenir', next:'kacak2a'},
      {t:'Geri iade et', d:'İlişki +25, veriler gider',
       f:g=>{ const o = g.emps.find(x=>x.id && !x.dead);
              if (o){ g.p.rel[o.id] = clamp(g.p.rel[o.id]+25,-100,100); o.rel[g.p.id] = clamp(o.rel[g.p.id]+25,-100,100); }
              return 'Bilim insanı iade edildi. Komşumuz bu jesti unutmayacak.'; }},
      {t:'Verileri al, kendisini iade et', d:'İki tarafı da idare et',
       uncertain:true, f:(g,r)=>{ g.p.res.ara += 320;
              if (r()<.5){ const o = g.emps.find(x=>x.id && !x.dead);
                if (o){ g.p.rel[o.id] = clamp(g.p.rel[o.id]-30,-100,100); o.rel[g.p.id] = clamp(o.rel[g.p.id]-30,-100,100); }
                return 'Veriler kopyalandı ama komşumuz öğrendi: +320 araştırma, ilişki bozuldu.'; }
              return 'Kimse fark etmedi: +320 araştırma ve temiz bir sicil.'; }}
    ]},
  kacak2a:{n:'Sığınmacı — Modüller', bas:0,
    t:'Modüller açıldı. İçinde komşumuzun gizli filo tasarımları ve bir de kişisel bir mesaj var: "Bunları kullanmayın. Sadece yok edin."',
    ch:[
      {t:'Tasarımları kullan', d:'Kalıcı +%8 gemi hasarı, ilişki −40',
       f:g=>{ g.p.extra.dmgMul = (g.p.extra.dmgMul||0)+.08; recalcMods(g.p);
              g.emps.forEach(o=>{ if(o.id!==g.p.id) g.p.rel[o.id] = clamp(g.p.rel[o.id]-15,-100,100); });
              return 'Tasarımlar donanmamıza uyarlandı: kalıcı +%8 gemi hasarı. Galakside güvenilirliğimiz sarsıldı.'; }},
      {t:'Uyarıya uy ve imha et', d:'+200 etki, kalıcı +%4 kalkan',
       f:g=>{ g.p.res.etk += 200; g.p.extra.shMul = (g.p.extra.shMul||0)+.04; recalcMods(g.p);
              return 'Modüller yok edildi. Bilim insanı karşılığında savunma teknolojisi paylaştı: kalıcı +%4 kalkan.'; }}
    ]}
};

/* ---------- imparatorluk olayları ---------- */
const EVENTS = [
  {id:'e1', n:'Bilim Konseyi Talebi', t:'Baş bilimcin, riskli bir hızlandırılmış araştırma programı için bütçe istiyor.',
   ok:g=>g.p.res.min>150,
   ch:[{t:'Fonu onayla', d:'−150 mineral, +260 araştırma', f:g=>{g.p.res.min-=150; g.p.res.ara+=260; return 'Program başladı: +260 araştırma.';}},
       {t:'Reddet', d:'−8 etki', f:g=>{g.p.res.etk-=8; return 'Bilim konseyi küstü: −8 etki.';}}]},
  {id:'e2', n:'Göçmen Filosu', t:'Yersiz yurtsuz bir mülteci filosu sınırlarında beliriyor. Sığınma istiyorlar.',
   ch:[{t:'Kabul et', d:'+2 nüfus, −60 yiyecek', f:g=>{ const c=g.p.colonies[0]; if(c){ const pl=g.sys[c.s].planets[c.p]; if(pl.col) pl.col.pop+=2; } g.p.res.yiy-=60; return 'Mülteciler yerleştirildi: +2 nüfus.';}},
       {t:'Geri çevir', d:'+40 etki, diğer devletlerle ilişki −6', f:g=>{g.p.res.etk+=40; g.emps.forEach(o=>{ if(o.id!==g.p.id) g.p.rel[o.id]=clamp(g.p.rel[o.id]-6,-100,100); }); return 'Sınırlar kapatıldı: +40 etki, komşular soğudu.';}}]},
  {id:'e3', n:'Alaşım Grevi', t:'Dökümhane işçileri üretimi durdurdu. Talepleri pahalı ama makul.',
   ch:[{t:'Talepleri karşıla', d:'−120 enerji', f:g=>{g.p.res.ene-=120; return 'Grev sona erdi.';}},
       {t:'Üretimi zorla', d:'−40 alaşım, −6 etki', f:g=>{g.p.res.ala-=40; g.p.res.etk-=6; return 'Zorlama işe yaramadı: −40 alaşım, −6 etki.';}}]},
  {id:'e4', n:'Kayıp Sonda', t:'Yıllar önce fırlatılan bir sonda geri döndü. Hafızası şaşırtıcı derecede dolu.',
   ch:[{t:'Verileri işle', d:'+200 araştırma', f:g=>{g.p.res.ara+=200; return 'Sonda verileri çözüldü: +200 araştırma.';}},
       {t:'Halka aç', d:'+35 etki', f:g=>{g.p.res.etk+=35; return 'Keşif halkı coşturdu: +35 etki.';}}]},
  /* FAZ 76: 'e5 Korsan Baskını' kaldırıldı — oyunda gerçek bir
     korsan sistemi (raidTick) zaten var; bu rastgele olay onunla
     çelişiyor ve "sınırda devriye görüldü" türü içi boş bir
     bildirim üretiyordu. */
];
/* =====================================================================
   SANAT — her piksel çalışma anında üretilir
   ===================================================================== */
/* FAZ 74: ART → map.js taşındı */
/* =====================================================================
   GALAKSİ ÜRETİMİ
   ===================================================================== */
const G = {
  W: 4200, H: 4200,
  sys: [], emps: [], fleets: [], nextFleet: 1,
  day: 0, year: 2210, month: 1,
  speed: 0, running: false,
  cfg: null, seed: 0, p: null, nebula: null,
  log: [], over: null
};

/* iki sistem arası hiper yol sıçrama sayısı (max ile sınırlı BFS) */
function hopDist(a, b, max){
  if (a === b) return 0;
  const seen = new Set([a]);
  let frontier = [a];
  for (let d = 1; d <= max; d++){
    const next = [];
    for (const id of frontier){
      const sy = G.sys[id];
      if (!sy) continue;
      for (const l of sy.lanes){
        if (l === b) return d;
        if (seen.has(l)) continue;
        seen.add(l); next.push(l);
      }
    }
    frontier = next;
    if (!frontier.length) break;
  }
  return 99;
}

function pickStar(rnd){
  const tot = STARS.reduce((a,s)=>a+s.w,0);
  let r = rnd()*tot;
  for (const s of STARS){ r -= s.w; if (r<=0) return s; }
  return STARS[0];
}

function genPlanets(rnd, starDef, sysIdx){
  const n = 1 + Math.floor(rnd()*4) + (rnd()<.25?1:0);
  const out = [];
  for (let i=0;i<n;i++){
    let t;
    const roll = rnd();
    if (starDef.ozel){ t = roll<.6 ? pick(rnd,['cor','buz','ast']) : pick(rnd,['gaz','bzd','tok']); }
    else if (i === 0 && roll < .42) t = pick(rnd, HAB_TYPES);
    else if (roll < .28) t = pick(rnd, HAB_TYPES);
    else if (roll < .30) t = pick(rnd, ['gaz','bzd']);
    else if (roll < .38) t = 'ast';
    else t = pick(rnd, DEAD_TYPES);
    if (rnd() < .020) t = 'gay';
    const def = PLANETS[t];
    let dep = null;
    if (rnd() < .34){
      const ok = DEPOSITS.filter(d => d.on.includes(def.k));
      if (ok.length){
        const tot = ok.reduce((a,d)=>a+d.w,0); let r = rnd()*tot;
        for (const d of ok){ r -= d.w; if (r<=0){ dep = d.id; break; } }
      }
    }
    out.push({
      i, t, dep, sz: def.k==='gaz' ? 24+Math.floor(rnd()*12) : def.k==='ast' ? 0 : 10+Math.floor(rnd()*11),
      seed: (sysIdx*131 + i*17 + 3)|0,
      owner: -1, col: null, name: null
    });
  }
  return out;
}

/* SAHA-ENTEGRE.0 — BİLİM ANOMALİLERİ sıklığı (kurulum). Sistem başına zar AYNEN çekilir, yalnız eşik değişir; 'normal' (%42) kayda
   yazılmaz → eski / varsayılan oyunlarda Save8 ve RNG aynı. Köken anomalisi (Kalıntı Bekçileri başkenti) bu ayardan bağımsızdır. */
const ANOMALY_LEVELS={kapali:{n:'Kapalı',p:0},seyrek:{n:'Seyrek',p:.10},az:{n:'Az',p:.20},normal:{n:'Normal',p:.42},yogun:{n:'Yoğun',p:.60}};
function anomalyLevel(cfg){return cfg&&Object.hasOwn(ANOMALY_LEVELS,cfg.anomalies)?cfg.anomalies:'normal';}
function anomalyRate(cfg){return ANOMALY_LEVELS[anomalyLevel(cfg)].p;}
function generateGalaxy(cfg){
  const rnd = mulberry32(cfg.seed);
  G._adlar = {};                     // FAZ 44: isim tekrarını önler
  G._palet = assignPalette(rnd);     // FAZ 46: ayrık renkler
  if(aiCountFor(cfg)>11){
    // Yeni geniş aralıkta insanın özel rengini AI tekrar kullanmasın; eski<=11 yolu aynıdır.
    const reserved=new Set([cfg.color,...(cfg.humans||[]).map(h=>h.color)].filter(c=>typeof c==='string').map(c=>c.toLowerCase()));
    G._palet=G._palet.filter(c=>!reserved.has(c.toLowerCase()));
    const used=new Set(G._palet.map(c=>c.toLowerCase()));
    for(let i=0;G._palet.length<=aiCountFor(cfg);i++){const c=extendedEmpireColor(i);if(!used.has(c)&&!reserved.has(c)){used.add(c);G._palet.push(c);}}
  }
  G._paletIx = 0;
  const N = SIZES[cfg.size].sys;
  /* FAZ 32: harita alanı sistem sayısıyla büyür — yıldızlar sıkışmaz
     ve istenen sistem sayısı gerçekten üretilir. */
  G.W = G.H = galaxyScale(N);
  const pts = [];
  const R = G.W*.46, cx = G.W/2, cy = G.H/2;
  /* minD artık alana göre normalize: yoğunluk her ölçekte sabit */
  /* ÖLÇÜM: .30 katsayısıyla 80 istenen sistemin ancak 50'si
     yerleşiyordu. Sarmal/halka dağılımlarda noktalar kollara
     toplandığı için efektif alan teorikten küçük — katsayı
     ampirik olarak .30 → .19'a çekildi. */
  const minD = R * .19 * Math.sqrt(30 / Math.max(30, N));

  const shapeCtx = GALAXY_NEW_SHAPES.includes(cfg.shape) ? galaxyShapeContext(cfg.shape, rnd, R, cx, cy, N) : null;
  /* yeni şekiller: aynı minD kabul/ret kararını O(1) veren ızgara (yalnız hız; sonuç doğrusal taramayla aynı) */
  const grid = shapeCtx ? new Map() : null, gk = (x, y) => Math.floor(x / minD) + ':' + Math.floor(y / minD);
  const near = (x, y, r) => { const gx = Math.floor(x / minD), gy = Math.floor(y / minD), m = Math.ceil(r / minD);
    for (let i = gx - m; i <= gx + m; i++) for (let j = gy - m; j <= gy + m; j++) for (const p of (grid.get(i + ':' + j) || [])) if (Math.hypot(p.x - x, p.y - y) < r) return true; return false; };
  const put = p => { const k = gk(p.x, p.y); (grid.get(k) || grid.set(k, []).get(k)).push(p); };
  let guard = 0;
  while (pts.length < N && guard++ < N*400){
    let x, y, k;
    if (shapeCtx){
      const p = galaxyShapePoint(cfg.shape, rnd, R, cx, cy, shapeCtx);
      x = p.x; y = p.y; k = p.k;
    } else if (cfg.shape === 'sarmal'){
      const arm = Math.floor(rnd()*3);
      const t = Math.pow(rnd(), .62);
      const ang = arm*(Math.PI*2/3) + t*3.1 + (rnd()-.5)*.62;
      const rr = t*R + (rnd()-.5)*R*.16;
      x = cx + Math.cos(ang)*rr; y = cy + Math.sin(ang)*rr;
    } else if (cfg.shape === 'halka'){
      const ang = rnd()*Math.PI*2;
      const rr = R*(.52 + rnd()*.46);
      x = cx + Math.cos(ang)*rr; y = cy + Math.sin(ang)*rr;
    } else {
      const nk = 4 + Math.floor(N/16);
      const k = Math.floor(rnd()*nk);
      const ka = (k/nk)*Math.PI*2 + .4, kr = R*(.30 + (k%3)*.24);
      const kx = cx+Math.cos(ka)*kr, ky = cy+Math.sin(ka)*kr;
      const a2 = rnd()*Math.PI*2, r2 = Math.pow(rnd(),.6)*R*.30;
      x = kx + Math.cos(a2)*r2; y = ky + Math.sin(a2)*r2;
    }
    x = clamp(x, 140, G.W-140); y = clamp(y, 140, G.H-140);
    if (grid){ if (!near(x, y, minD)){ const p = k === undefined ? {x,y} : {x,y,k}; pts.push(p); put(p); } continue; }
    let ok = true;
    for (const p of pts) if (Math.hypot(p.x-x,p.y-y) < minD){ ok = false; break; }
    if (ok) pts.push(k === undefined ? {x,y} : {x,y,k});
  }

  // Only repair exhausted rejection sampling; successful legacy maps keep
  // their exact points and random stream. Add locally around existing arms.
  const anchors=pts.slice();
  for(let i=0;pts.length<N&&i<N*2000;i++){
    const base=anchors[i%anchors.length],angle=i*2.399963229728653;
    const radius=minD*(1+(i%7)/7),x=clamp(base.x+Math.cos(angle)*radius,140,G.W-140),y=clamp(base.y+Math.sin(angle)*radius,140,G.H-140);
    if(grid?!near(x,y,minD*.75):pts.every(p=>Math.hypot(p.x-x,p.y-y)>=minD*.75)){const q=base.k===undefined?{x,y}:{x,y,k:base.k};pts.push(q);if(grid)put(q);}
  }
  if(pts.length!==N)throw new RangeError('İstenen sistem sayısı güvenle yerleştirilemedi.');
  const used = new Set();
  G.sys = pts.map((p,i) => {
    const sd = pickStar(rnd);
    let nm; let t=0;
    do { nm = starName(rnd); } while (used.has(nm) && t++ < 40);
    used.add(nm);
    return {
      id:i, x:p.x, y:p.y, name:nm, star:sd,
      planets: genPlanets(rnd, sd, i),
      lanes: [], owner:-1, surv:[], seen:[], def:0,
      queue:[], anom: rnd()<anomalyRate(cfg),   /* SAHA-ENTEGRE.0: zar aynı, eşik ayardan */
      /* ═══ FAZ 73: UZAY COĞRAFYASI ═══
         pulsar → kalkanlar çalışmaz, saf gövde savaşı
         nebula → hız yarıya iner, sensörler kör olur
         İkisi de nadir (%7 ve %9) ki özel kalsınlar. */
      /* FAZ 74: %7 → %10. Ölçümde 100 sistemde yalnız 3 pulsar
         çıkmıştı; taktik dar boğaz yaratacak kadar sık değildi. */
      pulsar: rnd() < .10,
      nebulaS: rnd() < .09,
      /* FAZ 17: anomali türü üretimde sabitlenir — haritada
         hangi sınıf olduğu taramadan önce görünür. */
      anomK: pick(rnd, ['sinyal','kalinti','megayapi','dogal'])
    };
  });
  G.sys.forEach(s => s.planets.forEach(pl => pl.name = s.name + ' ' + ROMAN[pl.i]));

  /* --- hiper yolları --- */
  const maxLane = minD*2.5;
  /* KÜMELİ: öbek içi hatlar; öbekler arası geçiş yalnız aşağıdaki bileşen birleştirme + seyrek yedek köprülerle */
  const clusterOf = cfg.shape === 'kumeli' ? pts.map(p => p.k) : null;
  for (const a of G.sys){
    const near = G.sys.filter(b=>b!==a&&(!clusterOf||clusterOf[b.id]===clusterOf[a.id])).map(b=>({b, d:dist(a,b)}))
                      .sort((p,q)=>p.d-q.d);
    const k = 2 + (rnd()<.5?1:0);
    for (let i=0;i<Math.min(k, near.length); i++){
      if (near[i].d > maxLane && a.lanes.length>0) break;
      link(a, near[i].b);
    }
  }
  // bağlantısız kümeleri birleştir
  let comps = components();
  const genComponents = comps.length;   // BETA-GALAXY.0 tanı: üretecin kendi birleştirmesinden önceki bileşen sayısı (RNG yok)
  guard = 0;
  while (comps.length > 1 && guard++ < 200){
    const A = comps[0], B = comps[1];
    let best = null;
    for (const ia of A) for (const ib of B){
      const d = dist(G.sys[ia], G.sys[ib]);
      if (!best || d < best.d) best = {a:ia, b:ib, d};
    }
    link(G.sys[best.a], G.sys[best.b]);
    comps = components();
  }
  if (clusterOf){
    /* yedek köprü: tek bağlantılı öbeklerin yarısına (tohuma bağlı) en yakın ikinci öbeğe bir geçit daha */
    const ks = [...new Set(clusterOf)].sort((a,b)=>a-b);
    const bridges = k => G.sys.filter(s=>clusterOf[s.id]===k).reduce((n,s)=>n+s.lanes.filter(l=>clusterOf[l]!==k).length,0);
    for (const k of ks){
      if (bridges(k) > 1 || rnd() < .5) continue;
      let best = null;
      for (const a of G.sys) if (clusterOf[a.id]===k) for (const b of G.sys){
        if (clusterOf[b.id]===k || a.lanes.includes(b.id) || a.lanes.some(l=>clusterOf[l]===clusterOf[b.id])) continue;
        const d = dist(a,b); if (!best || d < best.d) best = {a, b, d};
      }
      if (best) link(best.a, best.b);
    }
  }
  LAST_GALAXY_GEN = {shape: cfg.shape || 'sarmal', componentsBeforeMerge: genComponents, mergeLinks: Math.max(0, genComponents - comps.length),
    clusters: clusterOf ? new Set(clusterOf).size : 0,
    interClusterLanes: clusterOf ? G.sys.reduce((t, a) => t + a.lanes.filter(l => clusterOf[l] !== clusterOf[a.id]).length, 0) / 2 : 0};

  function link(a,b){
    if (a.lanes.includes(b.id)) return;
    a.lanes.push(b.id); b.lanes.push(a.id);
  }
  function components(){
    const seen = new Set(), out = [];
    for (const s of G.sys){
      if (seen.has(s.id)) continue;
      const st=[s.id], comp=[];
      seen.add(s.id);
      while (st.length){
        const c = st.pop(); comp.push(c);
        for (const l of G.sys[c].lanes) if (!seen.has(l)){ seen.add(l); st.push(l); }
      }
      out.push(comp);
    }
    return out.sort((a,b)=>b.length-a.length);
  }

  // --- lüks mal yataklarını dağıt: her mal galakside 2-3 gezegende ---
  {
    const spots = [];
    for (const sy of G.sys) for (const pl of sy.planets)
      if (PLANETS[pl.t].k === 'hab' || PLANETS[pl.t].k === 'gaz') spots.push({sy, pl});
    shuffle(rnd, spots);
    let si = 0;
    for (const key of LUX_KEYS){
      const copies = 2 + (rnd() < .45 ? 1 : 0);
      for (let c = 0; c < copies && si < spots.length; c++, si++){
        spots[si].pl.lux = key;
      }
    }
  }

  G.seed = cfg.seed;
  G.nebula = ART.nebula(cfg.seed, 128, 128);
  return rnd;
}

function assignStrategicDeposits(seed){
  // An independent stream leaves the galaxy, luxuries and simulation RNG intact.
  const rnd=mulberry32(seed^0x61c09fea),used=new Set();
  const count=Math.max(2,Math.round(G.sys.length/45));
  for(const key of PILOT_STRATEGIC_IDS){
    let remaining=count;
    const material=STRATEGIC[key];
    for(const terrain of [material.terrain,material.fallback]){
      if(!terrain||remaining===0)break;
      const sites=G.sys.filter(s=>s.owner<0&&s.planets.some(p=>!p.col&&PLANETS[p.t].k===terrain));
      shuffle(rnd,sites);
      for(const s of sites){
        if(used.has(s.id))continue;
        const planets=s.planets.filter(p=>!p.col&&PLANETS[p.t].k===terrain);
        planets[Math.floor(rnd()*planets.length)].strategic=key;
        used.add(s.id);
        if(--remaining===0)break;
      }
    }
  }

  for(const [index,key] of V2_STRATEGIC_IDS.entries()){
    const material=STRATEGIC[key],roll=mulberry32(seed^Math.imul(index+1,0x6a09e667));
    let remaining=Math.max(2,Math.round(G.sys.length/(key==='neu'?54:44)));
    for(const terrain of material.sites){
      if(!remaining)break;
      const sites=G.sys.filter(s=>s.owner<0&&!used.has(s.id)&&s.planets.some(p=>!p.col&&terrain.includes(p.t)));
      shuffle(roll,sites);
      for(const s of sites){
        const bodies=s.planets.filter(p=>!p.col&&terrain.includes(p.t));
        bodies[Math.floor(roll()*bodies.length)].strategic=key;
        used.add(s.id);
        if(!--remaining)break;
      }
    }
  }
}

/* ═══ BETA-GALAXY.0: YAPISAL ROTA DENETİMİ ═══
   Esas, rota motorunun (findPath) kullandığı hat grafiğidir: G.sys[u].lanes. Kapılar, sis, kapalı sınır, savaş ve geçiş izni
   OYUN İÇİ kısıtlardır; burada yalnız yapısal grafik denetlenir (yıldız kapısı yokken de galaksi bağlı olmalı).
   Geçerli hat: tamsayı, aralıkta, kendine değil, tekrarsız ve iki yönlü. Sonuç G'ye/Save8'e yazılmaz. */
let LAST_GALAXY_ROUTE = null, LAST_GALAXY_GEN = null;
function galaxyRouteAudit(capitals){
  const n = G.sys.length, issues = [];
  for (const s of G.sys){
    if (!Array.isArray(s.lanes)){ issues.push({sys:s.id, kind:'lanes'}); continue; }
    const seen = new Set();
    for (const l of s.lanes){
      if (!Number.isInteger(l) || l < 0 || l >= n) issues.push({sys:s.id, lane:l, kind:'invalid'});
      else if (l === s.id) issues.push({sys:s.id, lane:l, kind:'self'});
      else if (seen.has(l)) issues.push({sys:s.id, lane:l, kind:'duplicate'});
      else if (!Array.isArray(G.sys[l].lanes) || !G.sys[l].lanes.includes(s.id)) issues.push({sys:s.id, lane:l, kind:'oneway'});
      seen.add(l);
    }
  }
  const ok = (u, v) => Number.isInteger(v) && v >= 0 && v < n && v !== u && Array.isArray(G.sys[v].lanes) && G.sys[v].lanes.includes(u);
  const reach = from => { const seen = new Uint8Array(n), st = [from]; seen[from] = 1; let c = 0;
    while (st.length){ const u = st.pop(); c++; for (const v of (G.sys[u].lanes || [])) if (ok(u, v) && !seen[v]){ seen[v] = 1; st.push(v); } }
    return seen; };
  const comp = new Int32Array(n).fill(-1), sizes = [];
  for (let i = 0; i < n; i++) if (comp[i] < 0){ const r = reach(i); let k = 0; for (let j = 0; j < n; j++) if (r[j]){ comp[j] = sizes.length; k++; } sizes.push(k); }
  const planets = G.sys.reduce((t, s) => t + (s.planets ? s.planets.length : 0), 0);
  const caps = (capitals || []).filter(h => Number.isInteger(h) && G.sys[h]);
  let minSys = n, minPl = planets;
  for (const h of caps){ const r = reach(h); let cs = 0, cp = 0; for (let j = 0; j < n; j++) if (r[j]){ cs++; cp += G.sys[j].planets ? G.sys[j].planets.length : 0; } minSys = Math.min(minSys, cs); minPl = Math.min(minPl, cp); }
  return {ok: !issues.length && sizes.length === 1 && minSys === n, systems:n, components:sizes.length, sizes:sizes.slice().sort((a,b)=>b-a),
    planets, reachableSystems: caps.length ? minSys : (sizes.length === 1 ? n : Math.max(...sizes)), reachablePlanets: caps.length ? minPl : planets,
    capitals: caps.length, issues: issues.slice(0, 32), issueCount: issues.length, comp};
}
/* Onarım: geçersiz hatları ayıkla, tek yönlüyü çift yönlü yap, bileşenleri EN YAKIN çiftle (tohumun ürettiği konumlar)
   en az sayıda hatla bağla. RNG çekmez. Bağlı ve temiz haritada hiçbir şey değiştirmez. */
function galaxyRouteRepair(capitals){
  const before = galaxyRouteAudit(capitals), log = {sanitized:0, oneway:0, links:[]};
  if (before.ok) return {ok:true, repairs:0, before, after:before, log};
  const n = G.sys.length;
  for (const s of G.sys){
    if (!Array.isArray(s.lanes)){ s.lanes = []; log.sanitized++; continue; }
    const clean = [];
    for (const l of s.lanes){ if (Number.isInteger(l) && l >= 0 && l < n && l !== s.id && !clean.includes(l)) clean.push(l); else log.sanitized++; }
    s.lanes = clean;
  }
  for (const s of G.sys) for (const l of s.lanes) if (!G.sys[l].lanes.includes(s.id)){ G.sys[l].lanes.push(s.id); log.oneway++; }
  for (let guard = 0; guard < n; guard++){
    const a = galaxyRouteAudit(capitals);
    if (a.components <= 1) break;
    const main = a.comp[(capitals && capitals.find(h => G.sys[h])) ?? 0] ?? 0;
    let best = null;
    for (let i = 0; i < n; i++) if (a.comp[i] === main) for (let j = 0; j < n; j++) if (a.comp[j] !== main){
      const d = dist(G.sys[i], G.sys[j]); if (!best || d < best.d || (d === best.d && (i < best.a || (i === best.a && j < best.b)))) best = {a:i, b:j, d};
    }
    if (!best) break;
    G.sys[best.a].lanes.push(best.b); G.sys[best.b].lanes.push(best.a); log.links.push([best.a, best.b]);
  }
  const after = galaxyRouteAudit(capitals);
  return {ok: after.ok, repairs: log.sanitized + log.oneway + log.links.length, before, after, log};
}
function galaxyRouteSummary(r){
  const a = r.after;
  return {ok:r.ok, systems:a.systems, components:a.components, componentsBefore:r.before.components, reachableSystems:a.reachableSystems,
    planets:a.planets, reachablePlanets:a.reachablePlanets, repairs:r.repairs, links:r.log.links.slice(0, 32), sanitized:r.log.sanitized, oneway:r.log.oneway,
    issuesBefore:r.before.issueCount};
}
const GALAXY_ROUTE_ERROR = 'Galaksi rota denetimi başarısız: bazı yıldız sistemlerine normal hiperhatlarla ulaşılamıyor ve onarım tamamlanamadı. Bu harita başlatılmadı; farklı bir tohumla yeniden üret.';

/* ═══ BETA-GALAXY.0: KOLONİLEŞTİRİLEBİLİR GEZEGEN ÇARPANI ═══
   Normal aday = HAB_TYPES (Gaia/Makine Dünyası gibi nadir türler hariç). Başkent sistemleri, sahipli gezegenler, nadir/özel
   dünyalar, lüks yatak ve kalıntı yatağı taşıyanlar dokunulmaz. Uygulama başkentler yerleştikten SONRA ve ayrı tohumlu
   akışla yapılır: sistem konumları, hiperhatlar ve başkentler çarpandan bağımsızdır; ana RNG çekilmez. 1× hiçbir şey yapmaz. */
const PLANET_MULS = [.05, .1, .15, .25, .5, .75, 1, 1.5, 2, 3];   // BETA-RIVAL-BLOCS.0: 0,05–0,15× çok seyrek yerleşim
let LAST_PLANET_MUL = null;
/* BETA-WAR-GOALS.0 — Galaktik Gerilim: yalnız AI'nın şans tabanlı entrika / savaş fırsatı / koalisyon pazarlığı temposu.
   Kurulumda kullanılmaz (aynı tohumda harita ve doktrinler aynı). Dengeli = p30 (×1, cfg'ye yazılmaz); eski kayıt Dengeli. */
const TENSION_LEVELS={sakin:{n:'Sakin',m:.6,d:'Entrika, sınır fırsatı ve savaş kararı daha seyrek.'},dengeli:{n:'Dengeli',m:1,d:'Varsayılan tempo.'},calkantili:{n:'Çalkantılı',m:1.5,d:'Entrika ve savaş fırsatları daha sık; gerçek gerekçe, antlaşma, rota ve bütçe denetimleri aynı.'}};
function tensionOf(cfg){const c=cfg===undefined?G.cfg:cfg;return c&&Object.hasOwn(TENSION_LEVELS,c.tension)?c.tension:'dengeli';}
function tensionMul(){return TENSION_LEVELS[tensionOf()].m;}
function planetMulOf(cfg){ return cfg && PLANET_MULS.includes(cfg.planetMul) ? cfg.planetMul : 1; }
function colonizableCensus(protectedSys){
  /* normal: çarpanın değiştirdiği adaylar · special: lüks/kalıntı yatağı taşıyan yaşanabilir (korunur) · guaranteed: başkent sistemi/sahipli · rare: Gaia, Makine Dünyası */
  let normal = 0, special = 0, guaranteed = 0, rare = 0;
  for (const s of G.sys) for (const p of s.planets){
    const def = PLANETS[p.t]; if (!def || def.k !== 'hab') continue;
    if (def.rare) rare++;
    else if (protectedSys.has(s.id) || p.owner >= 0 || p.col) guaranteed++;
    else if (p.lux || p.dep === 'kalinti') special++;
    else normal++;
  }
  return {normal, special, guaranteed, rare, total: normal + special + guaranteed + rare};
}
function applyPlanetMultiplier(cfg, homes){
  const mul = planetMulOf(cfg), protectedSys = new Set(homes);
  const before = colonizableCensus(protectedSys);
  if (mul === 1){ LAST_PLANET_MUL = {mul, before, after:before, changed:0}; return LAST_PLANET_MUL; }
  const rnd = mulberry32(identityHash('planet-mul:' + G.seed + ':' + mul));
  const free = p => p.owner < 0 && !p.col && !p.lux && p.dep !== 'kalinti';
  const target = Math.max(0, Math.round(before.normal * mul));
  let changed = 0;
  if (mul < 1){
    const pool = [];
    for (const s of G.sys) if (!protectedSys.has(s.id)) for (const p of s.planets) if (HAB_TYPES.includes(p.t) && free(p)) pool.push(p);
    const order = pool.map(p => ({p, r: rnd()})).sort((a, b) => a.r - b.r);
    for (const {p} of order){
      if (before.normal - changed <= target) break;
      p.t = DEAD_TYPES[Math.floor(rnd() * DEAD_TYPES.length)]; p.dep = null; p.sz = 10 + Math.floor(rnd() * 11); changed++;
    }
  } else {
    const dead = [];
    for (const s of G.sys) if (!protectedSys.has(s.id)) for (const p of s.planets) if (DEAD_TYPES.includes(p.t) && free(p)) dead.push(p);
    const order = dead.map(p => ({p, r: rnd()})).sort((a, b) => a.r - b.r);
    let have = before.normal;
    for (const {p} of order){
      if (have >= target) break;
      p.t = HAB_TYPES[Math.floor(rnd() * HAB_TYPES.length)]; p.dep = null; p.sz = 10 + Math.floor(rnd() * 11); have++; changed++;
    }
    /* ölü gezegen yetmezse: koruma dışı sistemlere sona yeni normal gezegen (mevcut gezegen sırası/adları değişmez) */
    const hosts = G.sys.filter(s => !protectedSys.has(s.id)).map(s => ({s, r: rnd()})).sort((a, b) => a.r - b.r).map(x => x.s);
    for (let pass = 0; have < target && pass < 4; pass++) for (const s of hosts){
      if (have >= target) break;
      if (s.planets.length >= 6 + pass) continue;
      const i = s.planets.length, t = HAB_TYPES[Math.floor(rnd() * HAB_TYPES.length)];
      s.planets.push({i, t, dep:null, sz: 10 + Math.floor(rnd() * 11), seed:(s.id*131 + i*17 + 3)|0, owner:-1, col:null, name: s.name + ' ' + (ROMAN[i] || String(i + 1))});
      have++; changed++;
    }
  }
  LAST_PLANET_MUL = {mul, before, target, after: colonizableCensus(protectedSys), changed};
  return LAST_PLANET_MUL;
}

/* =====================================================================
   MODİFİKATÖRLER
   ===================================================================== */
/* bir imparatorluk belirli bir civic yeteneğine sahip mi? */
function hasCivic(e, flag){
  if (!e || !e.civics) return false;
  for (const c of e.civics) if (CIVICS[c] && CIVICS[c].flag === flag) return true;
  return false;
}
function civicSlots(e){ return hasCivic(e,'slots') ? 2 : 0; }
function recalcMods(e){
  const m = {
    minMul:0, eneMul:0, yiyMul:0, alaMul:0, araMul:0, etkFlat:0, eneFlat:0,
    dmgMul:0, shMul:0, hullMul:0, spdMul:0, growMul:0, habFlat:0, dipMul:0,
    capFlat:0, upMul:0, buildMul:0, colCost:0, stab:0, sensor:0,
    /* FAZ 77A: genetik özellik anahtarları */
    capMul:0, colShock:0, foeSpd:0, warTuk:0,
    eDmgMul:0, eShMul:0,
    /* FAZ 48: diplomatik ahlak ekseni */
    trustCap:0, tradeMul:0, opCost:0, opBonus:0, opRisk:0, trustStart:0,
    /* FAZ 72: doktrin anahtarları */
    etkMul:0, rofMul:0, shipSpeed:0, militaryBuildMul:0, borderMul:0, newColStab:0,
    /* FAZ 36: Galaktik Savunma Paktı bonusu. recalcMods'taki add()
       yalnız BURADA TANIMLI anahtarları kabul ediyor; listede
       olmadığı için crisisDmg sessizce yok sayılıyordu (ölçümde
       "+%0" olarak yakalandı). */
    crisisDmg:0,
    shipCost:0            // FAZ 54: Kriz Hazırlığı tasarısı
  };
  const modSources=[];
  const add = (src,label='Diğer devlet etkileri') => { for (const k in src) if (k in m){ m[k] += src[k];if(src[k])modSources.push({key:k,value:src[k],label});} };
  add(RACES[e.race].e,'Tür: '+RACES[e.race].n);
  [...new Set(e.traits||[])].forEach(t => Object.hasOwn(TRAITS,t) && add(TRAITS[t].e,'Özellik: '+TRAITS[t].n));
  // etik eksenleri
  const et = e.ethics || {};
  for (const ax in ETHICS){
    const v = et[ax] || 0;
    if (!v) continue;
    const src = v > 0 ? ETHICS[ax].ea : ETHICS[ax].eb;
    const n = Math.abs(v);
    for (const k in src) if (k in m) m[k] += src[k] * n;
  }
  // civic'ler
  [...new Set(e.civics||[])].forEach(c => Object.hasOwn(CIVICS,c) && add(CIVICS[c].e,'Yönetim: '+CIVICS[c].n));
  // lüks mallar — tekel mantığı: her çeşit yalnız bir kez sayılır
  const lux = e.luxury || {};
  const cartel = hasCivic(e,'cartel');
  for (const k in lux){
    if (!lux[k] || !LUXURY[k]) continue;
    add(LUXURY[k].e,'Lüks: '+LUXURY[k].n);
    // Kartel: galakside o malın tek üreticisiysen bonus iki katı
    if (cartel && e.luxOwn && e.luxOwn[k]){
      let others = 0;
      for (const o of G.emps){
        if (o.dead || o.wild || o.id === e.id) continue;
        for (const c of o.colonies){
          const pl = G.sys[c.s] && G.sys[c.s].planets[c.p];
          if (pl && pl.lux === k && pl.col){ others++; break; }
        }
        if (others) break;
      }
      if (!others) add(LUXURY[k].e,'Lüks: '+LUXURY[k].n);
    }
  }
  for (const t in e.techs) if (e.techs[t] && TECHS[t]) add(TECHS[t].e,'Teknoloji: '+TECHS[t].n);
  /* FAZ 72: doktrin bonusları — PERSONAS[x].e bloğu */
  if (typeof PERSONAS !== 'undefined'){
    const dk = PERSONAS[e.mizac] || PERSONAS[e._pers];
    if (dk && dk.e) add(dk.e,'Doktrin: '+dk.n);
  }
  if (e.extra){
    add(e.extra,'Etkin olay / kıtlık / geçici etki');
    if (e.extra.shortMin) m.minMul += e.extra.shortMin;
    if (e.extra.shortAra) m.araMul += e.extra.shortAra;
  }
  // --- ETİK EŞİK YETENEKLERİ ---
  if (hasPerk(e,'warEconomy')){
    m.capFlat += 30;
    if (Object.keys(e.war||{}).some(k=>e.war[k])) m.alaMul += .20;
  }
  if (hasPerk(e,'peaceAlways')) m.hullMul += .20;
  if (hasPerk(e,'migration'))   m.growMul += .10;
  if (hasPerk(e,'faith'))       m.etkFlat += 3.5;
  if (hasPerk(e,'labFocus'))    m.araMul += .06;
  if (hasPerk(e,'ironWill'))    m.stab += 6;
  /* FAZ 10: Tersane Virüsü — sabotaj operasyonunun kalıcı etkisi */
  if (e.virusUntil && e.virusUntil > G.day) m.buildMul -= .50;
  if (e.extra && e.extra.megaBoost) m.buildMul += .15;
  if (hasCivic(e,'megaeng')) m.buildMul += .12;
  // Galaktik Tehdit lekesi: nedensiz savaş açanın üretimi ve diplomasisi çöker
  if (typeof threatMods === 'function'){
    const tm = threatMods(e);
    for (const k in tm) if (k in m) m[k] += tm[k];
  }
  // dinamik galaktik çalkantılar (göç, çöküş, salgın, altın çağ...)
  if (typeof upheavalMods === 'function'){
    const um = upheavalMods(e);
    for (const k in um) if (k in m) m[k] += um[k];
  }
  // ticari ambargo ve Galaktik Parya baskısı
  if (typeof embargoMods === 'function'){
    const em = embargoMods(e);
    for (const k in em) if (k in m) m[k] += em[k];
  }
  // Galaktik Konsey kararları
  if (typeof councilMods === 'function'){
    const cm = councilMods(e);
    for (const k in cm) if (k in m) m[k] += cm[k];
  }
  // fraksiyon etkileri
  if (typeof facMods === 'function'){
    const fm = facMods(e);
    for (const k in fm) if (k in m) m[k] += fm[k];
  }
  // savaş coşkusu (Savaş Öncüleri) — ilan sonrası 24 ay
  if (hasCivic(e,'warFury') && e.furyUntil && G.day < e.furyUntil) m.dmgMul += .25;
  // önder kaybı çöküşü (Ölümsüz İmparator)
  if (e.collapseUntil && G.day < e.collapseUntil){
    m.minMul -= .40; m.eneMul -= .40; m.araMul -= .40; m.alaMul -= .40;
  }
  /* ═══ FAZ 77B: TEK ÜRÜN EKONOMİSİ ═══
     Şartname: seçilen kaynak +%60, diğer İKİSİ −%40.
     Seçim havuzu üç temel kaynakla sınırlandı (enerji/maden/
     yiyecek) — eskiden araştırma ve alaşım da havuzdaydı ve
     "diğer ikisi" kuralı dört kalemi vuruyordu. */
  if (hasCivic(e,'mono')){
    const havuz = ['minMul', 'eneMul', 'yiyMul'];
    const secim = (e.monoRes || 'min') + 'Mul';
    for (const k of havuz) if (k !== secim) m[k] -= .40;
    if (havuz.includes(secim)) m[secim] += .60;
  }
  if (typeof fedHasLaw === 'function'){
    if (fedHasLaw(e, 'ortakDoktrin')){ m.dmgMul += .08; m.upMul += .05; }
    if (fedHasLaw(e, 'ikmalStandardi')){ m.spdMul += .08; m.upMul += .06; }
  }
  if(typeof fedType==='function'){const f=findFed(e);if(f)m.upMul+=fedType(f).up;}
  const sum={};for(const row of modSources)sum[row.key]=(sum[row.key]||0)+row.value;for(const k in m)if(Math.abs(m[k]-(sum[k]||0))>1e-10)modSources.push({key:k,value:m[k]-(sum[k]||0),label:'Etik eşikleri / dinamik galaksi / federasyon etkileri'});
  Object.defineProperty(e,'_modSources',{value:modSources,writable:true,configurable:true,enumerable:false});
  e.mods = m;
  /* Sınır bekçisi vasallar senyörün donanma tavanını yükseltir */
  const vasalCap = (typeof vassalCapBonus === 'function') ? vassalCapBonus(e) : 0;
  /* FAZ 77A: Savaş Korosu kapasiteyi ORANSAL artırır */
  e.cap = (40 + m.capFlat + e.colonies.length*6 + vasalCap) * (1 + (m.capMul || 0));
  if (typeof fedHasLaw === 'function' && fedHasLaw(e, 'ortakDon')) e.cap += 15;
  if(typeof fedType==='function'){const f=findFed(e);if(f)e.cap+=fedType(f).cap;}
  return m;
}

function habOf(e, pl){
  const def = PLANETS[pl.t];
  if (def.k !== 'hab') return 0;
  const race = RACES[e.race];
  let h;
  if (race.bio === 'makine') h = (pl.t==='mak') ? 100 : 60;
  else if (pl.t === 'gay') h = 100;
  else if (pl.t === 'mak') h = 20;
  else h = (def.ik === race.ik) ? 78 : 38;
  /* ═══ FAZ 52: FİZYOLOJİ ETKİSİ ═══ */
  const ph = (typeof physioOf === 'function') ? physioOf(e) : null;
  if (ph){
    if (ph.habBonus) h *= (1 + ph.habBonus);
    if (ph.sever && ph.sever.indexOf(pl.t) >= 0) h += 18;
    if (ph.sevmez && ph.sevmez.indexOf(pl.t) >= 0) h -= 35;
  }
  h += e.mods.habFlat;
  h += (pl.terra || 0) * TERRA_BONUS;
  return clamp(Math.round(h), 0, 100);
}

/* =====================================================================
   İMPARATORLUK KURULUMU
   ===================================================================== */
/* ═══════════════════════════════════════════════════════════════════
   FAZ 44 — PROSEDÜREL İMPARATORLUK İSİMLERİ
   Sabit ırk adları yerine her oyunda etik ve rejime göre üretilen
   isimler. Aynı oyunda tekrar etmez (kullanılanlar işaretlenir).
   ═══════════════════════════════════════════════════════════════════ */
const NAME_PREFIX = {
  /* Otoriter (aut > 0) */
  aut:  ['Kutsal', 'Yüce', 'Göksel', 'Kadim', 'Ebedi', 'Muhteşem', 'Mutlak'],
  /* Özgürlükçü (aut < 0) */
  lib:  ['Birleşik', 'Otonom', 'Hür', 'Özgür', 'Bağımsız', 'Egemen'],
  /* Militarist (mil > 0) */
  mil:  ['Kızıl', 'Demir', 'Çelik', 'Fatih', 'Yenilmez', 'Amansız'],
  /* Pasifist (mil < 0) */
  pac:  ['Aydınlanmış', 'Huzurlu', 'Bilge', 'Uyumlu', 'Kardeş'],
  /* Materyalist / Ruhçu */
  mat:  ['Primordial', 'Sentetik', 'Analitik', 'Kuantum'],
  spi:  ['Ruhani', 'Kutsanmış', 'Vahiy', 'Ezeli'],
  none: ['Büyük', 'Eski', 'Uzak', 'Yıldız']
};
const NAME_ROOT = [
  "Xel'Naga", 'Drakis', 'Aethel', 'Zephyr', 'Solari', 'Vael', 'Krynn',
  'Thalor', 'Myrrh', 'Ondris', 'Kaevar', 'Tessaly', 'Nyx', 'Orinth',
  'Zharn', 'Veyra', 'Sombra', 'Ilkhan', 'Qadesh', 'Ereth', 'Vantia',
  'Morrigan', 'Sylph', 'Tarkun', 'Auren', 'Belrun', 'Cyrix', 'Draven'
];
const NAME_SUFFIX = {
  aut:  ['Hanedanlığı', 'İmparatorluğu', 'Sultanlığı', 'Tahtı', 'Otoritesi'],
  lib:  ['Konfederasyonu', 'Meclisi', 'Cumhuriyeti', 'Birliği', 'Federasyonu'],
  mil:  ['Klan Birliği', 'Savaş Konseyi', 'Lejyonu', 'Ordusu', 'Hanedanlığı'],
  pac:  ['Meclisi', 'Uyum Konseyi', 'Birliği', 'Topluluğu'],
  mat:  ['Kolektifi', 'Zihni', 'Ağı', 'Konsorsiyumu'],
  spi:  ['Tarikatı', 'Mabedi', 'Vahiy Konseyi', 'İnancı'],
  none: ['Devleti', 'Birliği', 'Hanedanı']
};
const WILD_NAMES = [
  'Nebula Yağmacıları', 'Kara Yıldız Korsanları', 'Kızıl Pençe Çetesi',
  'Boşluk Akbabaları', 'Enkaz Avcıları', 'Sönmüş Güneş Haydutları',
  'Demir Dişli Sürüsü', 'Kayıp Filo Yağmacıları'
];
const CRISIS_NAMES = [
  'Hiçlik Sürüsü', 'Gölge Kovanı', 'Sessiz Kıyamet', 'Aç Karanlık',
  'Boşluk Yiyenler', 'Son Sürü', 'Kadim Açlık'
];

/* ═══════════════════════════════════════════════════════════════════
   FAZ 46 — AYRIK RENK PALETİ
   Irk renkleri birbirine yakın düşebiliyordu (iki mavi, iki yeşil).
   Bu palet HSL çemberinde 40° aralıklarla dizilmiş, doygunluk ve
   parlaklık dengelenmiş renkler verir; her imparatorluk kesin
   ayırt edilir. Sıra karıştırılır ki her oyun farklı görünsün.
   ═══════════════════════════════════════════════════════════════════ */
/* ═══════════════════════════════════════════════════════════════════
   FAZ 47 — ÜÇ EKSENLİ HSL PALETİ
   Faz 46'da 12 rengi yalnız TON ekseninde dağıtmaya çalıştım ve
   22°'de takıldım (hedef 30°). Matematiksel sebep: 12 renk × 360°
   = ortalama 30°, rastgele sıralamayla altına düşüyor.
   ÇÖZÜM: 6 ton × 2 varyant. Aynı tondaki iki renk parlaklıkta
   %24, doygunlukta %46 ayrışıyor; farklı tonlar zaten 40°+.
   ÖLÇÜM: en yakın çift 36.0 (metrik: dHue + dSat×120 + dLight×120).
   ═══════════════════════════════════════════════════════════════════ */
const EMP_PALETTE = [
  /* ── PARLAK KATMAN (s .88, l .66) ── */
  '#f5665c',  //   4° mercan
  '#f5c25c',  //  40° kehribar
  '#b2f55c',  //  86° limon
  '#5cf5d6',  // 168° akuamarin
  '#5c9ef5',  // 214° gök
  '#d65cf5',  // 288° orkide
  /* ── KOYU KATMAN (s .42, l .42) — ton 18° kaydırılmış ── */
  '#985f3e',  //  22° kızıl kahve
  '#98953e',  //  58° hardal
  '#56983e',  // 104° zeytin
  '#3e8f98',  // 186° petrol
  '#3e4a98',  // 232° lacivert
  '#983e8f'   // 306° erguvan
];

function assignPalette(rnd){
  /* Fisher-Yates: her oyunda farklı sıra */
  const p = EMP_PALETTE.slice();
  for (let i = p.length - 1; i > 0; i--){
    const j = Math.floor(rnd() * (i + 1));
    const t = p[i]; p[i] = p[j]; p[j] = t;
  }
  return p;
}

function empireName(random, ethics, used, character={}){
  const et=ethics||{}, bio=RACES[character.race]?.bio;
  const roots=NAME_ROOT.concat(['Aster','Veyra','Orion','Talassar','Nerith','Eos','Selen','Kharon','Ilyra','Tessara','Zerun','Othrys']);
  const forms=bio==='makine'?['Ağı','İşlem Birliği','Çekirdek Kolektifi','Otonom Düğümleri']:
    character.look==='bocek'?['Kovanı','Sürü Birliği','Ortak Zihni']:
    (et.aut||0)>0?['Hanedanlığı','İmparatorluğu','Taç Toprakları','Yüksek Hâkimiyeti']:
    (et.aut||0)<0?['Cumhuriyeti','Özgür Dünyaları','Konfederasyonu','Halk Meclisi']:
    (et.mat||0)>0?['Kolektifi','Konsorsiyumu','Araştırma Birliği','Sentez Topluluğu']:
    ['Birliği','Konfederasyonu','Yıldız Devletleri','Ortaklığı','Konsorsiyumu'];
  const adjectives=(et.mil||0)>0?['Demir','Muhafız','Yüce','Kızıl']:(et.mat||0)<0?['Kutsal','Kadim','Aydınlık','Ebedî']:['Birleşik','Özgür','Uzak','Yükselen','Altın'];
  const take=xs=>xs[Math.min(xs.length-1,Math.floor(random()*xs.length))];
  for(let n=0;n<48;n++){
    const root=take(roots),form=take(forms),adj=take(adjectives),style=Math.floor(random()*4);
    const name=style===0?root+' '+form:style===1?adj+' '+root+' '+form:style===2?root+' ve Bağlı Dünyalar':adj+' '+form+' — '+root;
    if(!used||!Object.keys(used).some(k=>identityNameKey(k)===identityNameKey(name))){if(used)used[name]=1;return name;}
  }
  return uniqueIdentityName(take(roots)+' '+take(forms),used||{});
}

/* BETA-UX.0: presentation-only names. Never reads or advances strategic RNG. */
const NAME_TITLES = {
 militarist:[['Lejyonu',5],['Komutanlığı',5],['Armadası',5],['Ordusu',4],['Cuntası',3],['Garnizonu',3],['Donanması',4],['Muhafızlığı',2],['Konseyi',1],['Birliği',1],['Karargâhı',3],['Filosu',3],['Taburları',2],['Akıncıları',2]],
 kriminal:[['Karteli',5],['Şebekesi',5],['Çetesi',3],['Mafyası',3],['Sendikası',5],['Kaçakçıları',3],['Kumpanyası',2],['Locası',2],['Konsorsiyumu',1],['Ortaklığı',1],['Birliği',1],['Halkası',3],['Teşkilatı',2],['Örgütü',3]],
 pasifist:[['Birliği',5],['Topluluğu',5],['Konfederasyonu',4],['Komünü',3],['Cumhuriyeti',4],['Meclisi',4],['Federasyonu',3],['Cemiyeti',3],['Dayanışması',2],['Uzlaşısı',3],['Ortaklığı',1],['Konseyi',1],['İttifakı',2],['Şurası',2]],
 yayilmaci:[['İmparatorluğu',5],['Hanedanı',5],['Hegemonyası',4],['Egemenliği',4],['Dominyonu',4],['Kolonileri',3],['Federasyonu',2],['Krallığı',4],['Sultanlığı',2],['İdaresi',2],['Beyliği',2],['Birliği',1],['Konseyi',1],['Tahtı',3]],
 teknokrasi:[['Direktörlüğü',5],['Teknokrasisi',5],['Enstitüsü',4],['Kolektifi',4],['Akademisi',4],['Matrisi',4],['Ağı',3],['Birliği',1],['Konsorsiyumu',1],['Meclisi',1],['Merkezi',3],['Sentezi',3],['Çekirdeği',3],['Dizgesi',3]],
 tuccar:[['Konsorsiyumu',5],['Loncası',5],['Tröstü',4],['Ortaklığı',4],['Korporasyonu',5],['Borsası',3],['Kumpanyası',3],['Birliği',1],['Sendikası',2],['Karteli',2],['Konseyi',1],['Meclisi',1],['Pazarı',2],['Odası',3]],
 teokrasi:[['Ruhbanlığı',5],['Konsili',5],['Teokrasisi',5],['Tarikatı',4],['Mabedi',4],['İnancı',3],['Şurası',3],['Cemaati',3],['Meclisi',1],['Manastırı',3],['Hanedanı',1],['Birliği',1],['Ocağı',2],['Ahdi',3]],
 izolasyonist:[['Enklavı',5],['Sığınağı',5],['Kalesi',4],['Muhafızlığı',4],['İçkalesi',4],['İnzivası',3],['Hisarı',4],['Kovanı',2],['Birliği',1],['Konseyi',1],['Direktörlüğü',1],['Hanedanı',1],['Ocağı',2],['Özerkliği',3]]
};
const NAME_SOUNDS = [
 ['kar thar brak drax vek zor khel gron mal vor skar kra drav var karn kal','a e i o u y ae ia ra re ri ro va ve vi vo','n r x th k s l v ra ri ro va ve on ar en'],
 ['el al il or ae va ve lu na li me se so auri ela ari','a e i o u y an en in on ar er ir or la le','na ra la va li ri ni ya or el en is eth on ar es'],
 ['zha sha ny rhy tha mir ly vel aes ni syl myr sel ael oyr qal','a e i o u y ae ia ra re ri ro va ve vi vo','ra ryn th el or eth a ri ya en is al on ira ur ar'],
 ['xel qel vex zer kel syn tek ax ky ryn qir nel tal val zir ix','a e i o u y an en in on ar er ir or al el','x r n th v k s is os ax ix ex on ar el or'],
 ['or ka fen tur del mar niv sov vel ark tor ul ken nav dal al','a e i o u y ae ia ra re ri ro va ve vi vo','n r x th k s l v ra ri ro va ve on ar en']
].map(a=>a.map(s=>s.split(' ')));
const NAME_CULTURES={militarist:[5,1,1,2,3],kriminal:[3,2,2,1,4],pasifist:[1,5,2,1,2],yayilmaci:[3,2,1,2,5],teknokrasi:[2,1,1,6,2],tuccar:[1,3,1,2,5],teokrasi:[1,3,6,1,2],izolasyonist:[3,1,3,3,2]};
function nameRootKey(s){return identityNameKey(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');}
function nameRootValid(s){return s.length>=4&&s.length<=9&&!/[aeiouy]{3}|[^aeiouy]{4}|(.)\1\1/i.test(s)&&!/(fuck|shit|sex|nazi|hitler|orospu|siktir|amcik|yarrak|bok)/i.test(nameRootKey(s));}
function nameRootDistance(a,b){a=nameRootKey(a);b=nameRootKey(b);let row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));row=next;}return row[b.length];}
function namePickWeighted(random,rows){let at=random()*rows.reduce((n,r)=>n+r[1],0);for(const [v,w] of rows){at-=w;if(at<0)return v;}return rows.at(-1)[0];}
function shortEmpireName(random,doctrine,used={}){
 if(!Object.hasOwn(NAME_TITLES,doctrine))throw new RangeError('Geçersiz isim doktrini');
 used=used||{};const names=Object.keys(used),roots=names.map(n=>nameRootKey(n.split(/\s+/)[0])),titles=new Set(names.map(n=>n.split(/\s+/).slice(1).join(' ')));
 const pool=NAME_TITLES[doctrine],fresh=pool.filter(([t])=>!titles.has(t));
 const finish=root=>{const title=namePickWeighted(random,fresh.length?fresh:pool),name=root[0].toLocaleUpperCase('tr-TR')+root.slice(1)+' '+title;used[name]=1;return name;};
 const take=a=>a[Math.min(a.length-1,Math.floor(random()*a.length))];
 for(let attempt=0;attempt<64;attempt++){
  const culture=namePickWeighted(random,NAME_CULTURES[doctrine].map((w,i)=>[i,w])),parts=NAME_SOUNDS[culture],root=take(parts[0])+take(parts[1])+take(parts[2]);
  if(!nameRootValid(root)||roots.some(r=>nameRootDistance(r,root)<=(Math.max(r.length,root.length)>=8?2:1)))continue;
  return finish(root);
 }
 // Bounded pronounceable enumeration: exact uniqueness is mandatory; similarity may relax here.
 const syll='ba de fi go ha ka le mi na po ra se ti va yo zu'.split(' ');
 for(let i=0;i<4096;i++){const root='ze'+syll[i>>8]+syll[i>>4&15]+syll[i&15];if(nameRootValid(root)&&!roots.includes(nameRootKey(root)))return finish(root);}
 throw new RangeError('İsim havuzu dolu; farklı bir isim seç');
}
function newEmpireIdentityName(e,used){return shortEmpireName(mulberry32(identityHash('name-ux0:'+G.seed+':'+e.id)),personaKey(e),used);}
function assignFinalEmpireNames(){
 const used=Object.fromEntries(G.emps.filter(e=>!e.ai||e.wild||e.crisisSide).map(e=>[e.name,1]));
 for(const e of G.emps)if(e.ai&&!e.wild&&!e.crisisSide)e.name=newEmpireIdentityName(e,used);
 G._adlar=used;
}

function makeEmpire(id, raceKey, name, ai, rnd, traits){
  const race = RACES[raceKey];
  const e = {
    id, race:raceKey, name: uniqueIdentityName(name || race.n, Object.fromEntries(G.emps.filter(x=>!x.dead&&x.id!==id).map(x=>[x.name,1]))), ai,
    col: race.col, traits: traits || [],
    res:{min:400, ene:300, yiy:180, ala:220, ara:0, tuk:150, etk:70},
    inc:{min:0,ene:0,yiy:0,ala:0,ara:0,tuk:0,etk:0},
    techs:{}, rq:{fiz:null, top:null, muh:null}, rp:{fiz:0, top:0, muh:0},
    colonies:[], mods:{}, cap:40, dead:false,
    rel:{}, war:{}, ally:{},
    home:-1, assim:0, contact:{},
    agr: race.agr, exp: race.exp, extra:{},
    ethics:{mil:0, aut:0, mat:0, ahl:0},   /* 4 eksen — blankEthics() ile senkron */
  civics:[], origin:'standart',
    sigil:'simetrik', monoRes:null, furyUntil:0, collapseUntil:0, warPend:{}
  };
  e.emblem=makeEmblem('state:'+G.seed+':'+id,e.col);
  recalcMods(e);
  return e;
}

function colorFor(i, rnd){
  const pool = ['#4aa8d8','#ff5f6d','#96b13a','#8b7bff','#f2d452','#ff9b3d','#c98d4a','#6ff2c8','#e069c0','#5fd0b0'];
  return pool[i % pool.length];
}

/* Kurulum ekranında tasarlanan devlet (tek oyunculuda oyuncu, MP.7'de her insan oyuncu): aynı yol, aynı kurallar.
   FAZ 46: renk seçilmediyse paletin sıradakini alır — AI'lar kalanlardan devam eder, çakışma olmaz.
   FAZ 52: fizyoloji aktarımı — habOf, beslenme ve büyüme hesapları physioOf(e) üzerinden bunu okur.
   FAZ 72: doktrin aktarılır — recalcMods bonusları PERSONAS[e.mizac].e bloğundan okuyor. */
function makeConfiguredEmpire(id, src, rnd){
  const pe = makeEmpire(id, src.race, src.name, false, rnd, src.traits);
  pe.monoRes = src.monoRes || 'min';    // FAZ 77B: tek ürün seçimi
  pe.mizac = src.mizac || 'yayilmaci';
  pe._pers = pe.mizac;
  pe.physio = src.physio || 'humanoid';
  if (PHYSIO[pe.physio] && PHYSIO[pe.physio].e)
    pe.extra = Object.assign(pe.extra || {}, PHYSIO[pe.physio].e);
  if (src.color && !(id && G.emps.some(x=>x.col===src.color))) pe.col = src.color;   // MP.7: aynı rengi seçen ikinci insan paletten alır
  else if (G._palet && G._paletIx < G._palet.length) pe.col = G._palet[G._paletIx++];
  else pe.col = RACES[src.race].col;
  pe.ethics = normalizeNewEthics(src.ethics);
  pe.civics = normalizeNewCivics(src.civics,pe);
  pe.traits = normalizeNewTraits(src.traits,pe);
  pe.origin = Object.hasOwn(ORIGINS,src.origin) ? src.origin : 'standart';
  pe.sigil  = src.sigil  || 'simetrik';
  pe.look   = Object.hasOwn(LOOKS,src.look) ? src.look : 'humanoid';
  pe.portraitVariant=normalizePortraitVariant(src.portraitVariant);
  pe.monoRes = src.monoRes || 'min';
  recalcMods(pe);
  return pe;
}
/* MP.7: cfg.humans — misafirlerin kendi kurulum ekranında tasarladığı devletler (id 1..k). Tek oyunculuda yoktur;
   verilmezse kurulum, RNG ve Save8 baytları değişmez. aiCount insanlar dahil normal devlet sayısıdır (oyuncu hariç). */
function humanDraftsError(cfg){
 if(cfg.humans===undefined)return '';
 if(!Array.isArray(cfg.humans)||cfg.humans.some(h=>!h||typeof h!=='object'||!Object.hasOwn(RACES,h.race)))return 'Geçersiz oyuncu devlet taslağı.';
 return cfg.humans.length<aiCountFor(cfg)?'':'En az bir AI devleti kalmalı: AI + misafir oyuncu sayısı 48\'i aşamaz.';
}
function setupGame(cfg){
  G._defenseMirror=false;
  View.defenseHistory=new Map();
  View.defensePick=null;
  const invalid=setupConfigError(cfg)||humanDraftsError(cfg);if(invalid)throw new RangeError(invalid);
  G._newsSetup=true;G._95eFaults={};G.fleetJournal=undefined;FLEET_RECOVERY_DIRTY.clear();
  if(typeof GalacticNews!=='undefined')G.news=GalacticNews.empty();
  if(typeof DiplomaticInbox!=='undefined')G.diplomaticInbox=DiplomaticInbox.empty();
  if(typeof RemoteConstruction!=='undefined')G.construction=RemoteConstruction.empty();
  delete G.portals;
  if(typeof Commerce!=='undefined')G.commerce=Commerce.empty();
  if(cfg.anomalies==='normal')delete cfg.anomalies;   /* SAHA-ENTEGRE.0: varsayılan kayda yazılmaz (Save8 aynı) */
  G.cfg = cfg.strategic===false?cfg:{...cfg,strategic:true};
  G.warLedger = warLedgerEmpty();
  G.settlements = settlementEmpty();
  G.jointOps = jointEmpty();
  rndSeed(cfg.seed ^ 0x5f3a91);
  const rnd = generateGalaxy(cfg);
  /* BETA-GALAXY.0: son galaksi üretiminden hemen sonra yapısal rota onarımı (bağlı ve temiz haritada işlem yapmaz) */
  const routeRepair = galaxyRouteRepair(null);
  if (!routeRepair.ok){ const err = new RangeError(GALAXY_ROUTE_ERROR); err.galaxyRoute = galaxyRouteSummary(routeRepair); LAST_GALAXY_ROUTE = err.galaxyRoute; throw err; }
  const nAI = aiCountFor(cfg);
  G.emps = [];
  G.fleets = []; G.nextFleet = 1;
  G.day = 0; G.year = 2210; G.month = 1; G.log = []; G.over = null;
  /* ═══ FAZ 85A: POLİTİK KÜRESEL SIFIRLAMA ═══
     Eskiden yalnız memAge/cncAge/council/feds/friction elle
     sıfırlanıyordu; fedUid, rebelAlliance, megaWatch ve sandbox
     hiç sıfırlanmadığı için ÖNCEKİ oyundan yeni oyuna sızıyordu.
     Dokuz alan da tek kaynaktan (politicalWorldDefaults) gelir. */
  resetPoliticalRuntimeState();
  /* ═══ FAZ 85D: KAMPANYA SIFIRLAMASI ═══
     Eskiden yalnız chainQueue/fallStats/sabStats elle sıfırlanıyordu;
     upheaval, upAge, upLast ve market hiç temizlenmediği için ÖNCEKİ
     oyunun çalkantısı ve piyasa fiyatları yeni oyuna SIZIYORDU.
     Yedi alan da tek merkezî kaynaktan gelir. */
  resetCampaignRuntimeState();
  /* FAZ 85F: korsan/kalıntı/baskın durumu, yeni oyunun kendi
     üretimi (initRuins / korsan devleti) ÇALIŞMADAN ÖNCE temizlenir. */
  resetSimulationRuntimeState();
  /* FAZ 85E: bildirim kuyruğu, UID sayacı, görülmüş zincirler ve
     geçici modal/teklif alanları tek merkezden temizlenir. */
  resetEventsRuntimeState();
  G.fx = [];
  G._warAuth = null; G._warWhy = null; G._dealAuth = false;

  // oyuncu
  const pe = makeConfiguredEmpire(0, cfg, rnd);
  G.emps.push(pe);
  G.p = pe;

  G._adlar[pe.name]=1;G._legacyIdentityNames={};
  pe.emblem=normalizeEmblem(cfg.emblem,pe.col,'state:'+G.seed+':0');

  // rakipler
  const others = shuffle(rnd, Object.keys(RACES).filter(k=>true));
  for (let i=0;i<nAI;i++){
    const human = cfg.humans && cfg.humans[i];
    if (human){
      const he = makeConfiguredEmpire(i+1, human, rnd);
      G._adlar[he.name]=1;
      he.emblem=uniqueEmblem(normalizeEmblem(human.emblem,he.col,'state:'+G.seed+':'+he.id),he.col,G.emps.map(x=>x.emblem),'state:'+G.seed+':'+he.id);
      if (human.mizac) applyChosenPersona(he, human.mizac);
      G.emps.push(he);
      continue;
    }
    const rk = others[i % others.length];
    const ai = makeEmpire(i+1, rk, RACES[rk].n, true, rnd, []);
    ai.col = colorFor(i+1, rnd);
    if (ai.col === pe.col) ai.col = colorFor(i+5, rnd);
    ai.agr *= DIFFS[cfg.diff].aiAgr;
    ai.extra = {minMul:(DIFFS[cfg.diff].aiMul-1)*.8, araMul:(DIFFS[cfg.diff].aiMul-1)*.8,
                alaMul:(DIFFS[cfg.diff].aiMul-1)*.8};
    // rakipler de ideoloji ve civic taşısın — her oyun farklı komşular
    const R = RACES[rk];
    // ırkın doğal ideolojisi temel alınır, hafif rastgele sapma eklenir
    const base = R.eth || {mil:0, aut:0, mat:0, ahl:0};
    ai.ethics = {
      mil: clamp(Math.round((base.mil||0) + (rnd()-.5)*1.6), -ETHIC_MAX, ETHIC_MAX),
      aut: clamp(Math.round((base.aut||0) + (rnd()-.5)*1.6), -ETHIC_MAX, ETHIC_MAX),
      mat: clamp(Math.round((base.mat||0) + (rnd()-.5)*1.6), -ETHIC_MAX, ETHIC_MAX)
    };
    // bütçeyi aşarsa en zayıf ekseni kırp
    let spent = Math.abs(ai.ethics.mil) + Math.abs(ai.ethics.aut) + Math.abs(ai.ethics.mat);
    const axes = ['mil','aut','mat'].sort((x,y)=>Math.abs(ai.ethics[x]) - Math.abs(ai.ethics[y]));
    for (const ax of axes){
      while (spent > ETHIC_BUDGET && ai.ethics[ax] !== 0){
        ai.ethics[ax] -= Math.sign(ai.ethics[ax]);
        spent--;
      }
    }
    // Keep the legacy galaxy RNG stream (including its conditional mono draw)
    // so identity changes can be compared on the same seeded geography.
    // No legacy combination is assigned: legal choices use a private stream.
    const legacyCivicPool=Object.keys(CIVICS).filter(k=>!CIVICS[k].sars||rnd()<.35);
    shuffle(rnd,legacyCivicPool);
    if([legacyCivicPool[0],legacyCivicPool[1]].some(k=>CIVICS[k]?.flag==='mono'))pick(rnd,['min','ene','yiy']);
    ai.civics=[];
    ai.sigil = pick(rnd, Object.keys(SIGILS));
    ai.look = R.bio === 'makine' ? 'makine' : R.bio === 'litoit' ? 'kristal'
              : pick(rnd, ['humanoid','bocek','surungen','amorf','kanatli','akuatik']);
    /* FAZ 44: isim etik ve civic'ler kesinleştikten SONRA üretilir —
       böylece "Kızıl Drakis Lejyonu" gibi karaktere uyan adlar çıkar. */
    /* ═══ FAZ 53: AI FİZYOLOJİ DAĞITIMI ═══
       AI'lar tek tip biyolojiye kilitlenmiyor. Irkın bio alanı
       tematik bir ağırlık verir (litoit ırk büyük olasılıkla
       kayaç kalır) ama kalanı rastgele — her galakside farklı
       biyolojiler karşımıza çıkar. */
    {
      const bio = RACES[ai.race] ? RACES[ai.race].bio : 'organik';
      const havuz = ai.race==='suru'?['hive']:(bio === 'litoit')
        ? ['lithoid','lithoid','lithoid','humanoid','plantoid']
        : (bio === 'makine')
        ? ['machine']
        : ['humanoid','lithoid','aquatic','avian','plantoid'];
      ai.physio = havuz[Math.floor(rnd() * havuz.length)];
      if (PHYSIO[ai.physio] && PHYSIO[ai.physio].e)
        ai.extra = Object.assign(ai.extra || {}, PHYSIO[ai.physio].e);
    }
    ai.name = legacyEmpireIdentityName(rnd, ai);
    /* FAZ 46: paletten sıradaki ayrık renk */
    if (G._palet && G._paletIx < G._palet.length)
      ai.col = G._palet[G._paletIx++];
    ai.emblem=uniqueEmblem(ai.emblem,ai.col,G.emps.map(x=>x.emblem),'state:'+G.seed+':'+ai.id);
    recalcMods(ai);
    G.emps.push(ai);
  }

  // --- VAHŞİ TARAF: korsanlar ve uzay canavarları ---
  const wild = makeEmpire(G.emps.length, 'klan',
    WILD_NAMES[Math.floor(rnd() * WILD_NAMES.length)], true, rnd, []);
  /* FAZ 46: korsan rengi sabit koyu bordo idi ve palet kızılıyla
     5° farkla çakışıyordu. Nötr kurşuni griye alındı — korsanlar
     zaten bir devlet değil, haritada ayrı bir doku olmalı. */
  wild.col = '#7a8596';
  wild.wild = true;
  wild.ethics = {mil:3, aut:0, mat:0, ahl:0};
  wild.civics = [];
  wild.look = 'amorf';
  recalcMods(wild);
  G.wildId = wild.id;
  G.emps.push(wild);

  assignAIOrigins(cfg);
  assignAIIdentities(cfg);
  assignRivalPersonas(cfg);

  // Konsey açıksa galakside en az bir pasifist devlet bulunsun
  if ((cfg.council || 'normal') !== 'kapali'){
    const anyPacifist = G.emps.some(x => !x.wild && ((x.ethics && x.ethics.mil) || 0) <= -2);
    if (!anyPacifist){
      const eligible=x=>!x.wild&&x.ai&&(cfg.aiRivals===undefined||!RIVAL_PERSONAS.includes(personaKey(x)));
      const cand = G.emps.filter(x => eligible(x) && RACES[x.race].dip > .3);
      const pick2 = cand.length ? cand[0] : G.emps.find(eligible);
      if (pick2){
        pick2.ethics = {mil:-2, aut:-1, mat:0,ahl:0};
        pick2.agr *= .5;
        recalcMods(pick2);
      }
    }
  }

  // ilişkiler
  for (const a of G.emps) for (const b of G.emps){
    if (a!==b){ a.rel[b.id] = 0; a.war[b.id] = false; a.ally[b.id] = false; a.contact[b.id] = false; }
  }

  // anavatanlar — hem uzak hem de hiper yolla ayrık olmalı
  // (iki başkent asla komşu olmasın: aralarında en az 2 sistem)
  const cands = G.sys.slice().sort(()=>rnd()-.5);
  const normalNeed = G.emps.filter(e=>!e.wild&&!e.crisisSide).length;
  // Preserve historical spacing search for equivalent default configurations.
  const need = normalNeed + (nAI===SIZES[cfg.size].ai?1:0);
  let homes = [];
  for (let minHop = 3; minHop >= 2 && homes.length < need; minHop--){
    let minSep = G.W*.42;
    while (homes.length < need && minSep > 40){
      homes = [];
      for (const s of cands){
        const farEnough = homes.every(h => dist(G.sys[h], s) > minSep);
        const hopOK = homes.every(h => hopDist(h, s.id, minHop) > minHop);
        if (farEnough && hopOK){
          homes.push(s.id);
          if (homes.length === need) break;
        }
      }
      minSep *= .86;
    }
  }
  // son çare: sıçrama şartını gevşet ama komşuluğu yine engelle
  if (homes.length < need){
    homes = [];
    for (const s of cands){
      if (homes.every(h => !G.sys[h].lanes.includes(s.id) && h !== s.id)){
        homes.push(s.id);
        if (homes.length === need) break;
      }
    }
  }
  // Never recycle a capital. Dense layouts retain existing picks and fill the
  // most separated unused systems, relaxing distance only when required.
  homes=[...new Set(homes)].slice(0,normalNeed);
  while(homes.length<normalNeed){
    const unused=cands.filter(s=>!homes.includes(s.id));
    unused.sort((a,b)=>{
      const score=s=>Math.min(...homes.map(h=>dist(G.sys[h],s)));
      const nonAdjacent=s=>homes.every(h=>!G.sys[h].lanes.includes(s.id));
      return Number(nonAdjacent(b))-Number(nonAdjacent(a))||score(b)-score(a)||a.id-b.id;
    });
    if(!unused.length)throw new RangeError('Başkentler için yeterli benzersiz sistem yok.');
    homes.push(unused[0].id);
  }
  G.startLayout={normalStates:normalNeed,adjacentPairs:homes.flatMap((a,i)=>homes.slice(i+1).filter(b=>G.sys[a].lanes.includes(b)).map(b=>[a,b]))};

  /* HOTFIX 23.1 — KORSANLAR TARAFSIZ BAŞLAR
     Eskiden oyunun ilk karesinde herkese savaş ilan edilmiş
     sayılıyordu; üst barda "1 SAVAŞ" görünüyor ve daha kimse
     kimseyi görmeden çatışma başlıyordu. Artık korsanlar
     düşmandır ama SAVAŞ HÂLİ DEĞİLDİR — ilk yağma girişimiyle
     (raidTick) fiilî çatışma doğar. */
  for (const o of G.emps){
    if (o.id === wild.id) continue;
    wild.rel[o.id] = -100; o.rel[wild.id] = -100;
    /* Temas da kurulmaz: korsanı görmek için karşılaşmak gerekir */
  }

  G.emps.forEach((e,i) => {
    if (e.wild) return;               // vahşilerin anavatanı yok
    const sid = homes[i % homes.length];
    const s = G.sys[sid];
    e.home = sid;
    territoryOwnerSet(s, e.id);
    if (!s.surv.includes(e.id)) s.surv.push(e.id);
    if (!s.seen.includes(e.id)) s.seen.push(e.id);
    s.anom = false;

    // ana gezegeni ırka uygun hale getir
    const race = RACES[e.race];
    let hw = s.planets.find(p => PLANETS[p.t].k==='hab');
    if (!hw){ hw = s.planets[0]; }
    hw.t = race.bio==='makine' ? 'mak' :
           (HAB_TYPES.filter(t=>PLANETS[t].ik===race.ik)[Math.floor(rnd()*3)%2] || 'oky');
    hw.sz = 18; hw.dep = 'bereket';
    territoryOwnerSet(hw, e.id);
    hw.col = {
      pop: 12, stab: 60, grow: 0,
      b: {maden:2, santral:2, ciftlik:2, lab:1, dokum:1, fabrika:2, tersane:1, kale:0, liman:0},
      cap: 16, name: hw.name, f: 'yonetim', fcd: 0
    };
    e.colonies.push({s:sid, p:hw.i});
    const st = DIFFS[cfg.diff].start;
    if (!e.ai){ for (const k in e.res) e.res[k] = Math.round(e.res[k]*st); }

    // --- köken etkileri ---
    const org = e.origin || 'standart';
    if (org === 'kalinti'){
      e.res.ara += 900;
      hw.dep = 'kalinti';
      s.anom = true;
      s.anomK = 'kalinti';
    } else if (org === 'kapali'){
      for (const k in e.res) e.res[k] = Math.round(e.res[k] * 1.25);
      hw.col.b.kale = 2;
      s.def = sysDefense(s);
      e.startPenalty = -25;
    } else if (org === 'gocebe'){
      hw.col.pop = 6;
      hw.col.b = {maden:1, santral:1, ciftlik:1, tersane:1};
      e.res.min = Math.round(e.res.min * 1.15);
      e.res.ala = Math.round(e.res.ala * 1.6);
    }
    else if (org === 'kusatilmis'){
      hw.col.b.kale = 2;
      s.def = sysDefense(s);
      e.res.ala = Math.round(e.res.ala * 1.4);
      e.siegedStart = true;
    } else if (org === 'son_umut'){
      hw.col.pop = 5;
      hw.col.b = {maden:1, santral:1, ciftlik:1, tersane:1};
      for (const k in e.res) e.res[k] = Math.round(e.res[k] * .45);
      // tüm 1. kademe teknolojiler bedava
      for (const tid in TECHS) if (TECHS[tid].t === 1) grantResearchTech(e,tid,'origin');
      recalcMods(e);
    } else if (org === 'altin_cag'){
      hw.col.pop = 18;
      hw.col.b = {maden:3, santral:3, ciftlik:3, lab:2, dokum:2, fabrika:2, tersane:2, liman:1};
      for (const k in e.res) e.res[k] = Math.round(e.res[k] * 1.5);
      e.startPenalty = -30;
      e.goldenAge = true;
    } else if (org === 'golgeden'){
      e.hidden = true;
      e.intel = {};
      for (const o of G.emps){
        if (o.id === e.id) continue;
        e.intel[o.id] = 1;                       // bir basamak önde başla
      }
    }
    if (hasCivic(e,'seedPop')) hw.col.pop += 2;
    if (hasCivic(e,'fortress')){ hw.col.b.kale = (hw.col.b.kale||0) + 1; s.def = sysDefense(s); }

    // komşu sistemleri gör
    for(const l of s.lanes)rememberNativeChart(G.sys[l],e.id);

    // başlangıç filoları
    const guardShips = (e.origin === 'gocebe')
      ? [{c:'kor'},{c:'kor'},{c:'kor'},{c:'kor'},{c:'kor'}]
      : [{c:'kor'},{c:'kor'},{c:'kor'}];
    newFleet(e, sid, guardShips, e.ai?null:'1. Muhafız Filosu');
    const sci1 = newFleet(e, sid, [{c:'bil'}], e.ai?null:'Kâşif Vela');
    sci1.auto = true;
    // The capital is already surveyed; normal exploration would skip its
    // origin anomaly forever. Use the existing timed survey and reward path.
    if(org==='kalinti')sci1.surv=Math.round(SCAN_BASE*(hasCivic(e,'scan')?(1-SCAN_HUNTER):1));
    /* ═══ FAZ 77B: TAHT GEMİSİ ═══
       Bu doktrinde başkent bir gemidir — oyun başında verilir. */
    if (hasCivic(e, 'throneship')){
      const tf = newFleet(e, sid, [{c:'zir'},{c:'zir'},{c:'kru'}],
                          e.ai ? null : 'TAHT GEMİSİ');
      if (tf && tf.ships.length){
        tf.ships[0].throne = true;
        tf.throne = true;
        e.throneSys = sid;
      }
    }
    newFleet(e, sid, [{c:'kol'}], e.ai?null:'Yerleşim Konvoyu');
    if (e.origin === 'gocebe'){
      newFleet(e, sid, [{c:'kol'}], e.ai?null:'2. Yerleşim Konvoyu');
      const sci2=newFleet(e, sid, [{c:'bil'}], e.ai?null:'Kâşif Nova');
      sci2.auto=true;
    }
    if (e.origin === 'kusatilmis'){
      newFleet(e, sid, [{c:'kor'},{c:'kor'},{c:'muh'}], e.ai?null:'Kuşatma Kırıcı');
    }
    if (e.origin === 'altin_cag'){
      // komşu sistemlerde iki ek koloni
      let planted = 0;
      for (const l of s.lanes){
        if (planted >= 2) break;
        const sy2 = G.sys[l];
        if (sy2.owner >= 0 || homes.includes(l)) continue; // another reserved capital is never a bonus colony
        const pl2 = sy2.planets.find(pp => PLANETS[pp.t].k === 'hab' && pp.owner < 0 && habOf(e,pp)>=35);
        if (!pl2) continue;
        territoryOwnerSet(pl2, e.id);
        pl2.col = {pop:9, stab:60, grow:0, b:{maden:2, santral:2, ciftlik:1, fabrika:1},
                   cap:12, name:pl2.name, f:'sanayi', fcd:0};
        territoryOwnerSet(sy2, e.id);
        e.colonies.push({s:sy2.id, p:pl2.i});
        planted++;
      }
      recalcMods(e);
    }
    recalcMods(e);
  });

  applyPlanetMultiplier(cfg, homes);
  if(G.cfg.strategic)assignStrategicDeposits(cfg.seed);
  // ilk araştırmalar
  G.emps.forEach(e => {
    ['fiz','top','muh'].forEach(b => autoResearch(e,b));
  });

  // --- korsan yuvaları: anavatanlardan uzak, sahipsiz sistemlere ---
  G.nests = [];
  if (cfg.pirates !== false){
  const nestCount = Math.max(2, Math.round(G.sys.length / 18));
  const free = G.sys.filter(sy => sy.owner < 0 &&
    G.emps.every(em => em.wild || em.home < 0 || hopDist(em.home, sy.id, 2) > 2));
  shuffle(rnd, free);
  for (let i = 0; i < Math.min(nestCount, free.length); i++){
    const sy = free[i];
    sy.nest = {hp: 900 + Math.floor(rnd()*500), timer: 60 + Math.floor(rnd()*120)};
    G.nests.push(sy.id);
    // yuvayı koruyan başlangıç filosu
    newFleet(wild, sy.id, [{c:'kor'},{c:'kor'},{c:'muh'}], 'Korsan Muhafızı');
  }
  }

  // kayıp uygarlık kalıntıları ve kriz zamanlayıcısı
  if (typeof initRuins === 'function') initRuins(cfg, rnd);
  /* FAZ 85C: önceki oturumun krizi/kriz kimliği yeni oyuna SIZMASIN.
     Sızan bir crisisId yeni oyunda mevcut bir indekse denk gelirse
     ensureCrisisEmpire() sıradan bir devleti kriz devleti sanardı. */
  if (typeof resetCrisisRuntimeState === 'function') resetCrisisRuntimeState();
  if (typeof initCrisis === 'function') initCrisis();

  // Gölgeden kökeni: hiç temas kurulmamış başlar
  for (const e of G.emps){
    if (e.origin !== 'golgeden') continue;
    for (const o of G.emps){
      if (o.id === e.id) continue;
      e.contact[o.id] = false; o.contact[e.id] = false;
    }
  }
  // Altın Çağ: kriz erken gelir
  if (G.crisis && G.emps.some(e=>e.goldenAge)){
    G.crisis.atMonth=Math.max(72,G.crisis.atMonth-120);
    G.crisis.at=2210+Math.round(G.crisis.atMonth/12);
  }

  // köken kaynaklı ilişki cezaları
  for (const e of G.emps){
    if (!e.startPenalty) continue;
    for (const o of G.emps){
      if (o.id === e.id) continue;
      e.rel[o.id] = clamp(e.rel[o.id] + e.startPenalty, -100, 100);
      o.rel[e.id] = clamp(o.rel[e.id] + e.startPenalty, -100, 100);
    }
  }
  // fraksiyonları kur
  for (const e of G.emps){
    if (e.wild) continue;
    if (typeof initFactions === 'function') initFactions(e);
    recalcMods(e);
  }
  /* BETA-GALAXY.0: oyuncu haritaya girmeden / MP host başlatmadan önce her başkentten bütün gezegenli sistemlere yapısal rota */
  {
    const capitals = G.emps.filter(e => !e.wild && Number.isInteger(e.home) && e.home >= 0).map(e => e.home);
    const final = galaxyRouteRepair(capitals);
    LAST_GALAXY_ROUTE = {...galaxyRouteSummary(final), initialRepairs: routeRepair.repairs, initialLinks: routeRepair.log.links.slice(0, 32), componentsAtGeneration: routeRepair.before.components};
    if (!final.ok){ const err = new RangeError(GALAXY_ROUTE_ERROR); err.galaxyRoute = LAST_GALAXY_ROUTE; throw err; }
  }
  updateVision();
  for(const e of G.emps)if(e.ai&&!e.wild&&!e.crisisSide)
    e.emblem=makeEmblem('state:'+G.seed+':'+e.id,e.col,false,true);
  normalizeIdentities();
  economyTick(true);
  assignFinalEmpireNames();
  G._newsSetup=false;
  return true;
}
/* =====================================================================
   SİMÜLASYON
   ===================================================================== */

/* ═══════════════════════════════════════════════════════════════════
   FAZ 21 — GÖRSEL EFEKT OBJE HAVUZU
   Muharebe sırasında saniyede onlarca efekt doğup ölüyordu; her biri
   yeni bir nesne sabiti ve her ölüm bir splice demekti. Çöp toplayıcı
   bunu düzenli aralıklarla temizlerken kare atlamaları oluyordu.
   Artık ölü efektler HAVUZDA bekletilip yeniden kullanılıyor:
   sıcak döngüde sıfır tahsis, sıfır splice.
   ═══════════════════════════════════════════════════════════════════ */
/* Korsan/yırtıcı filo tavanı — cihaz belleğini korur */
const WILD_FLEET_CAP = 24;

const FX_POOL = [];
const FX_MAX = 90;
const FX_POOL_MAX = 140;      // havuz tavanı — bellek şişmesin

function fx(o){
  if (!G.fx) G.fx = [];
  if (G.fx.length >= FX_MAX) return;
  /* Havuzdan geri dönüştür; yoksa yeni nesne (yalnız ilk turlarda) */
  const e = FX_POOL.pop() || {};
  e.k = o.k; e.x = o.x; e.y = o.y;
  e.life = o.life || 24;
  e.age = 0;
  e.c = o.c; e.r = o.r; e.dx = o.dx; e.dy = o.dy;
  e.dead = false;
  G.fx.push(e);
}

/* Ölü efektleri havuza iade et ve diziyi splice'sız sıkıştır.
   splice O(n) kaydırma yapıyordu; bu yerinde filtre O(n) tek geçiş. */
function fxCompact(){
  const arr = G.fx;
  if (!arr || !arr.length) return;
  let w = 0;
  for (let i = 0; i < arr.length; i++){
    const e = arr[i];
    if (e.dead){
      if (FX_POOL.length < FX_POOL_MAX) FX_POOL.push(e);
    } else {
      arr[w++] = e;
    }
  }
  arr.length = w;
}

/* ═══ FAZ 86C.2: YAN ETKİ TAMPONU ═══
   `say` tek noktadan AUDIO.forLog + G.log + UI.alert tetikliyor. Bir
   anlaşma işlemi sürerken bunlar DOM'a yayımlanırsa rollback ile
   güvenilir biçimde silinemez. Transaction açıkken çağrılar sırayla
   tamponlanır; madde uygulanırken G.log'a yazılmaz, ses ve modal
   çalışmaz. 86C.6: log son kontrol öncesinde işlem sınırında yazılır;
   ses/UI başarılı commit'ten sonra sırayla yayımlanır. Rollback
   hem logu hem tamponu geri alır. Transaction dışında davranış DEĞİŞMEZ. */
function runModule95E(key,fn){
  if(G._95eFaults?.[key])return;
  try{return fn();}catch(err){
    G._95eFaults=G._95eFaults||{};G._95eFaults[key]=String(err?.message||err);
    try{logDiag('95e-'+key,G._95eFaults[key]);}catch(ignore){}
    try{say('95E '+key+' duraklatıldı; diğer oyun sistemleri devam ediyor. Kaydı yükleyerek yeniden deneyebilirsin.','war');}catch(ignore){}
  }
}
function recordNews(event){
  if(typeof _warLaunchBuffer!=='undefined'&&_warLaunchBuffer){_warLaunchBuffer.push({tur:'ui',fn:recordNews,args:[event]});return;}
  if(typeof GalacticNews==='undefined')return;
  return runModule95E('haber',()=>GalacticNews.emit(event));
}
function say(msg, cls){
  if (G._sideBuf){ G._sideBuf.push({tur:'say', msg, cls}); return; }
  /* FAZ 19: bildirim sınıfı sesi belirler (savaş/zafer/keşif) */
  if (typeof AUDIO !== 'undefined') { try { AUDIO.forLog(cls); } catch(err){} }
  G.log.push({m:msg, c:cls||'', d:G.day});
  if (G.log.length > 60) G.log.shift();
  UI.alert(msg, cls);
}
/* Doğrudan UI etkileri (ör. UI.warDeclared) de aynı politikaya bağlanır. */
function deferUI(fn, ...args){
  if (G._sideBuf){ G._sideBuf.push({tur:'ui', fn, args}); return; }
  try { fn(...args); } catch(err){}
}
/* Kalıcı olay günlüğü işlem sınırında; ses/DOM ise yalnız commit sonrası. */
function commitSideBuffer(buf){
  for (const it of buf) if (it.tur === 'say'){
    G.log.push({m:it.msg, c:it.cls||'', d:G.day});
    if (G.log.length > 60) G.log.shift();
  }
}
function sideBufferError(stage, err, scope = 'deal-presentation'){
  try { logDiag(scope, stage + ': ' + String(err && err.message || err)); }
  catch(ignore){} // tanı hatası da commit sonucunu değiştiremez
}
function flushSideBuffer(buf){
  for (const it of buf){
    if (it.tur === 'say'){
      if (typeof AUDIO !== 'undefined'){
        try { AUDIO.forLog(it.cls); } catch(err){ sideBufferError('audio',err,it.scope); }
      }
      try { UI.alert(it.msg,it.cls); } catch(err){ sideBufferError('alert',err,it.scope); }
    } else if (it.tur === 'ui'){
      try { it.fn(...it.args); } catch(err){ sideBufferError('ui',err,it.scope); }
    }
  }
}

/* ---------- filolar ---------- */
function newFleet(e, sysId, ships, name){
  const s = G.sys[sysId];
  const f = {
    id: G.nextFleet++, e: e.id, sys: sysId, x: s.x, y: s.y,
    ships: ships.map(o => ({c:o.c, h:1})),
    path: [], mv: null, ord: null, name: name || null,
    stance: 'agresif', combat: 0, surv: 0
  };
  if (!f.name) f.name = (e.ai?'':'') + fleetAutoName(e, f);
  G.fleets.push(f);
  return f;
}
function fleetAutoName(e, f){
  const r = f.ships[0] && SHIPS[f.ships[0].c].rol;
  const n = G.fleets.filter(x=>x.e===e.id).length + 1;
  if (r === 'bilim') return 'Araştırma ' + n;
  if (r === 'koloni') return 'Yerleşim ' + n;
  return n + '. Filo';
}
function empOf(f){ return G.emps[f.e]; }
/* filo ne yapıyor — arayüz ve harita etiketleri için tek kaynak */
function fleetStatus(f){
  if (!f.ships.length)             return {t:'YOK',     c:'id'};
  if (f.combat)                    return {t:'ÇATIŞMA', c:'ft'};
  if (f.mv?.warp)                  return {t:'WARP ' + Math.max(1,Math.ceil((1-f.mv.t)*f.mv.warp)) + 'g', c:'go', d:G.sys[f.mv.to]?.name||''};
  if (f.mv?.portal)                return {t:'PORTAL GEÇİŞİ', c:'go', d:pSeen(G.sys[f.mv.to])?G.sys[f.mv.to].name:'Bilinmeyen sistem'};
  const prep = culturePortalJob(f);if (prep) return {t:'PORTAL HAZIRLIĞI ' + Math.ceil(prep.left) + 'g', c:'wk', d:G.sys[prep.y].name};
  if (f.surv > 0)                  return {t:'TARIYOR ' + Math.ceil(f.surv) + 'g', c:'wk'};
  if (f.ord && f.ord.t === 'kol'){
    const nm = G.sys[f.ord.s] ? G.sys[f.ord.s].name : '';
    return {t: (f.path.length || f.mv) ? 'YERLEŞİME GİDİYOR' : 'YERLEŞİYOR', c:'wk', d:nm};
  }
  if (f.mv || f.path.length){
    const dest = f.path.length ? G.sys[f.path[f.path.length-1]] : (f.mv ? G.sys[f.mv.to] : null);
    return {t:'YOLDA', c:'go', d: dest ? dest.name : ''};
  }
  if (hasShipment(f)) return {t:'SEVK BEKLİYOR',c:'wk',d:shipmentStatus(f)};
  if (explorationEnabled(f)&&f.explore) return {t:({pirate:G.cfg.pirates===false?'KALINTI SAVUNMASI · BEKLİYOR':'KORSAN TEHDİDİ · BEKLİYOR',threat:'DÜŞMAN TEHDİDİ · BEKLİYOR',supply:'İKMAL YETERSİZ',complete:'KEŞİF TAMAMLANDI',route:'GÜVENLİ ROTA ARANIYOR',travel:'HEDEFE GİDİYOR',resupply:'İKMAL HATTINA DÖNÜYOR'})[f.explore.status]||'GÜVENLİ ROTA ARANIYOR',c:'wk'};
  if (fleetHasRole(f,'bilim'))     return {t:'BOŞTA · TARAMA BEKLİYOR', c:'id'};
  if (fleetHasRole(f,'koloni'))    return {t:'BOŞTA · HEDEF BEKLİYOR', c:'id'};
  return {t:'BEKLİYOR', c:'id'};
}
function fleetHealth(f){
  if (!f.ships.length) return 0;
  return f.ships.reduce((a,s)=>a+s.h, 0) / f.ships.length;
}
function isArmed(f){ return f.ships.some(s => SHIPS[s.c].dmg > 0); }
/* ═══ FAZ 22: TAARRUZ ORDUSU YARDIMCILARI ═══ */
function isTransport(f){ return !!f && f.ships.some(s => SHIPS[s.c].rol === 'ordu'); }
function isColossus(f){ return !!f && f.ships.some(s => SHIPS[s.c].rol === 'super'); }
/* Filodaki toplam kara gücü — gövde hasarıyla orantılı azalır */
function groundPower(f){
  if (!f || !f.ships) return 0;
  const e = G.emps[f.e];
  let g = 0;
  for (const sh of f.ships){
    const S = SHIPS[sh.c];
    if (!S.ground) continue;
    g += S.ground * (sh.h !== undefined ? sh.h : 1);
  }
  if (e && e.mods && e.mods.dmgMul) g *= (1 + e.mods.dmgMul * .6);
  if (e && typeof hasCivic === 'function'){
    if (hasCivic(e, 'warFury')) g *= 1.20;
    if (hasCivic(e, 'blood'))   g *= 1.15;
  }
  /* ═══ FAZ 53: KARA MUHAREBESİ FİZYOLOJİSİ ═══
     Kayaç türler taş etli: istila ve savunmada +%20 zırh.
     Kuş benzeri hafif kemikli: yüzeyde −%15 kırılgan. */
  if (e && typeof physioOf === 'function'){
    const ph = physioOf(e);
    if (ph){
      if (ph.groundArmor) g *= (1 + ph.groundArmor);
      if (ph.groundFrail) g *= (1 - ph.groundFrail);
    }
  }
  return Math.round(g);
}
function fleetHasRole(f, r){ return f.ships.some(s => SHIPS[s.c].rol === r); }
/* filo sınıfı: savaş mı sivil mi? birleştirme bunu ayırır */
function fleetGroup(f){
  return f.ships.some(s => SHIPS[s.c].dmg > 0) ? 'sav' : 'sivil';
}
/* BETA-GALAXY.0: federal donanma kimliği — bölünen filo aynı federasyonda kalır, federal ve kişisel (ya da başka federasyonun)
   filoları birleşmez. Sahiplik/komuta (o anki başkan), kapasite (federal sayılmaz) ve bakım (fondan) böylece tutarlı kalır. */
function fleetFedKey(f){ return f && f.federal ? 'fed:' + f.fedId : 'own'; }
/* KÜLTÜR-V3: seyir zayıflığı ve drone hazırlığı bölme / birleştirme ile silinmez */
function fleetCultureCopy(src, to){ for(const k of ['warpT','droT','droK'])if(src?.[k]>(to[k]||0))to[k]=src[k]; }
function fleetFederalCopy(src, nf){ if(nf)fleetCultureCopy(src,nf); if(nf&&src?.usePortals)nf.usePortals=true; if (src && nf && src.federal){ nf.federal = true; nf.fedId = src.fedId; } return nf; }
/* Session-only order identity: never written into canonical Save8 or RNG. */
const SHIP_ORDER_TOKENS=new WeakMap();let SHIP_ORDER_TOKEN_SEQ=0;
function shipOrderToken(q){let token=SHIP_ORDER_TOKENS.get(q);if(!token){token='order:'+(++SHIP_ORDER_TOKEN_SEQ).toString(36);SHIP_ORDER_TOKENS.set(q,token);}return token;}
/* belirli bir gemi türünü filodan ayırıp yeni filo kurar */
function splitType(e, f, cls, count){
  if (!f || f.sys < 0) return null;
  const taken = [];
  for (let i = f.ships.length - 1; i >= 0 && taken.length < count; i--){
    if (f.ships[i].c === cls) taken.push(f.ships.splice(i, 1)[0]);
  }
  if (!taken.length) return null;
  const nf = fleetFederalCopy(f, newFleet(e, f.sys, taken.map(s=>({c:s.c}))));
  taken.forEach((s,i)=>{ if (nf.ships[i]) nf.ships[i].h = s.h; });
  nf.stance = f.stance;
  if (!f.ships.length){fleetRemovalRecord({...f,ships:taken},'split',nf.id);redirectFleetReferences(e.id,f.id,nf.id);if(f.composition)nf.composition=f.composition;if(f.capTarget)nf.capTarget=f.capTarget;G.fleets = G.fleets.filter(x => x !== f);}
  return nf;
}

function maxHull(cls, e){ return SHIPS[cls].hull * (1 + e.mods.hullMul); }
function fleetPower(f){
  const e = empOf(f); let p = 0;
  /* ═══ FAZ 78B: AMİRAL ETKİSİ ═══
     Lider çarpanı imparatorluk modlarına TOPLAMSAL ekleniyor —
     traits/civics ile aynı matematik (1 + a + b + c). */
  const ldD = (typeof fleetLeaderMul === 'function') ? fleetLeaderMul(f, 'dmgMul') : 0;
  const ldH = (typeof fleetLeaderMul === 'function') ? fleetLeaderMul(f, 'hullMul') : 0;
  for (const s of f.ships){
    const d = SHIPS[s.c];
    p += d.dmg*(1+e.mods.dmgMul+ldD)*combatIdentityMul(e)*4 + d.hull*(1+e.mods.hullMul+ldH)*s.h*.5 +
         d.sh*(1+e.mods.shMul)*.6;
  }
  return Math.round(p);
}
/* ═══════════════════════════════════════════════════════════════════
   FAZ 23 — HIZLI İNTİKAL
   Taarruz ordusu, kendi savaş filosunun ZATEN bastırdığı bir hedefe
   gidiyorsa üç kat hızlanır. Gerekçe: yol açık, koridor güvenli,
   yörüngeden iniş noktası hazırlanmış.
   Bu, Faz 22'nin asıl sorununu çözüyor — ordular kalkan düştüğünde
   hâlâ yoldaydı ve bombardıman işi bitiriyordu.
   Yön bulma algoritması YOK; yalnız hız çarpanı.
   ═══════════════════════════════════════════════════════════════════ */
function fastDeployMul(f){
  if (!f || typeof isTransport !== 'function' || !isTransport(f)) return 1;
  /* Hedef: hareket halindeyse varış, değilse rota sonu */
  let hedef = -1;
  if (f.mv) hedef = f.mv.to;
  else if (f.path && f.path.length) hedef = f.path[f.path.length - 1];
  if (hedef < 0) return 1;

  const sys = G.sys[hedef];
  if (!sys) return 1;
  const e = G.emps[f.e];
  if (!e) return 1;
  /* Sistem sahipliği uzay muharebesiyle anında değişiyor; asıl
     ölçüt orada düşman GEZEGENİ olup olmadığı. */
  let dusmanGezegen = false;
  for (const pl of sys.planets){
    if (!pl.col || pl.owner < 0 || pl.owner === f.e) continue;
    if (e.war[pl.owner] || (G.emps[pl.owner] && G.emps[pl.owner].wild)){
      dusmanGezegen = true; break;
    }
  }
  if (!dusmanGezegen) return 1;

  /* Orada kendi savaş filom var mı? */
  let bastiran = false;
  for (const o of G.fleets){
    if (o.e !== f.e || o.sys !== hedef || !o.ships.length) continue;
    if (typeof isArmed === 'function' && isArmed(o)){ bastiran = true; break; }
  }
  if (!bastiran) return 1;

  /* Kalkan iniyor mu ya da inmiş mi? İniyorsa koridor açılıyor. */
  let hazir = false;
  for (const pl of sys.planets){
    if (!pl.col || pl.owner < 0 || pl.owner === f.e) continue;
    if (!e.war[pl.owner] && !(G.emps[pl.owner] && G.emps[pl.owner].wild)) continue;
    const cap = (typeof shieldCap === 'function')
      ? shieldCap(pl.col, G.emps[pl.owner], pl) : 100;
    if ((pl.col.shield || 0) <= Math.max(12, cap * .5)){ hazir = true; break; }
  }
  return hazir ? 3 : 1;
}

/* HABITAT-KÜLTÜR-HAZIRLIK.0 C5: Hiper Röle yalnız bacakta. Bir uç ancak orada kurulu (iş değil) röle varsa,
   çatışma / abluka yoksa (sys.cr), kayıt sistem sahibiyle uyumluysa ve rölenin sahibi gezgin devletin kendisi ya da
   ona mevcut askerî geçiş kuralıyla açık bir dostsa (ittifak, verilmiş geçiş, federasyon serbest dolaşım, Açık Sınırlar,
   vasallık) kullanılabilir. Düşman / vahşi / ölü sahip, ticari transit hakkı ya da tek röle bonus vermez. */
function relayEndUsable(e, sys){
  if (!e || !sys || !sys.built) return false;
  const b = sys.built.role;
  if (b === undefined || sys.cr > 0) return false;
  if (sys.owner >= 0 && sys.owner !== b) return false;
  if (b === e.id) return true;
  const o = G.emps[b];
  if (!o || o.dead || o.wild || o.crisisSide || e.wild || e.crisisSide) return false;
  if ((e.war && e.war[b]) || hostile(e.id, b)) return false;
  if (e.ally && e.ally[b]) return true;
  if (o.passage && o.passage[e.id]) return true;
  if (typeof fedHasLaw === 'function' && fedHasLaw(e, 'serbest') && findFed(e) && findFed(e) === findFed(o)) return true;
  if (hasCivic(o, 'openborder')) return true;
  if (typeof isVassal === 'function' && ((isVassal(o) && o.overlord === e.id) || (isVassal(e) && e.overlord === o.id))) return true;
  return false;
}
/* Doğrudan mevcut hiperhat (kapı kenarı değil) ve iki uçta da kullanılabilir röle: +0,40 eklemeli hız; yığılmaz. */
function relayLegBonus(e, from, to, gate){
  if (gate || !e) return 0;
  const a = G.sys[from], b = G.sys[to];
  if (!a || !b || !a.built || !b.built || a.built.role === undefined || b.built.role === undefined) return 0;
  if (!a.lanes.includes(to)) return 0;
  return relayEndUsable(e, a) && relayEndUsable(e, b) ? .40 : 0;
}
/* findPath ağırlığı: röleli bacak süresi / rölesiz bacak süresi (lider çarpanı yolcu bağımsız sayılmaz). Rölesiz 1. */
function relayLegFactor(e, from, to, gate){
  const r = relayLegBonus(e, from, to, gate);
  if (!r) return 1;
  const m = 1 + (e.mods.spdMul || 0);
  return m > 0 ? m / (m + r) : 1;
}
/* leg = {from,to,gate} verilirse o bacağın hızı; verilmezse yoldaki filonun güncel bacağı (f.mv), durağan filoda röle yok. */
function fleetSpeed(f, leg){
  const e = empOf(f);
  let sp = 99;
  for (const s of f.ships) sp = Math.min(sp, SHIPS[s.c].spd);
  const L = leg || (f && f.mv) || null;
  const relay = L ? relayLegBonus(e, L.from, L.to, L.gate) : 0;
  /* FAZ 31: Colossus sıçrama motoru — ateşleme emri aldığında ×3 */
  const jump = (f && f.jumpDrive) ? 3 : 1;
  /* FAZ 73: NEBULA — bulutsu içinde motorlar zorlanır, hız yarıya
     iner. Çıkışta normale döner; kalıcı bir ceza değil, coğrafya. */
  let neb = 1;
  const sid2 = f && f.sys >= 0 ? f.sys : (f && f.mv ? f.mv.to : -1);
  if (sid2 >= 0 && G.sys[sid2] && G.sys[sid2].nebulaS) neb = .5;
  /* FAZ 77A: Sinyal Sızıntısı — düşman toprağında yavaşlar */
  if (e.mods.foeSpd && sid2 >= 0){
    const sy2 = G.sys[sid2];
    if (sy2 && sy2.owner >= 0 && sy2.owner !== e.id && e.war[sy2.owner])
      neb *= (1 + e.mods.foeSpd);
  }
  /* FAZ 78B: amiralin seyahat becerisi */
  const ldS = (typeof fleetLeaderMul === 'function') ? fleetLeaderMul(f, 'spdMul') : 0;
  return sp * 26 * (1 + e.mods.spdMul + relay + ldS) * fastDeployMul(f) * jump * neb;
}
/* Kendi sınırları içindeki filolar yarı bakım öder — ikmal hatları kısa. */
function fleetInHome(e, f){
  const sid = f.sys >= 0 ? f.sys : (f.mv ? f.mv.to : -1);
  if (sid < 0) return false;
  const sys = G.sys[sid];
  if (sys.owner === e.id) return true;
  return claimOf(sys) === e.id;
}

/* ═══════════════════════════════════════════════════════════════════
   DERİN LOJİSTİK — İKMAL HATTI VE YIPRANMA
   Menzil sistemi genişletildi: bir filonun en yakın DOSTU sisteme
   kaç sıçrama uzakta olduğu ikmal seviyesini belirler. Hat koptukça
   bakım katlanır ve gemiler her ay erir.
   ═══════════════════════════════════════════════════════════════════ */
const SUPPLY_FREE  = 2;    // bu kadar sıçrama ücretsiz (ileri karakol payı)
const SUPPLY_LIMIT = 6;    // BFS tarama sınırı
const SUPPLY_STEP  = .15;  // FAZ 54: atlama başına ceza
const SUPPLY_FLOOR = .40;  // FAZ 54: taban güç (en fazla −%60)

/* Bir sistem bu imparatorluk için ikmal kaynağı sayılır mı?
   Kendi toprağı, müttefik toprağı, geçiş izni verilmiş bölge ve
   kendi uzay yapısı olan sistemler ikmal düğümüdür. */
function isSupplyNode(e, sys){
  if (!sys) return false;
  if (sys.owner === e.id) return true;
  if (e.culture?.ops && cultureSupplyNode(e, sys)) return true;   /* A1: teslim edilmiş yedek kargo */
  if (typeof claimOf === 'function' && claimOf(sys) === e.id) return true;
  if (sys.owner >= 0){
    const o = G.emps[sys.owner];
    if (o && !o.dead){
      if (e.war && e.war[o.id]) return false;             // eski izin düşman limanını açmaz
      if (e.ally[o.id]) return true;                       // müttefik limanı
      if (o.passage && o.passage[e.id]) return true;       // geçiş izni ikmal sağlar
      if (typeof unityActive === 'function' && unityActive() &&
          typeof councilExists === 'function' && councilExists() &&
          G.council.members.includes(e.id) &&
          G.council.members.includes(o.id)) return true;   // Galaktik Odak
    }
  }
  /* Kendi uzay yapısı ileri üs sayılır */
  if (sys.built) for (const k in sys.built)
    if (sys.built[k] === e.id && sys.owner < 0 && !(k === 'kapi' && G.cfg?.gates === false)) return true;   /* C16: yabancı sistemde eski kurucu yapısı ikmal vermez */
  return false;
}

/* Filonun en yakın ikmal düğümüne sıçrama uzaklığı (BFS, sınırlı) */
/* ═══════════════════════════════════════════════════════════════════
   FAZ 63 — GALAKTİK GEÇİT LOJİSTİĞİ
   Kullanılabilir bir geçidi olan sistem, başkent gibi tam ikmal
   sağlar. Ağdaki geçitler arası mesafe SIFIR sayılır: bir uçtaki
   filo, diğer uçtaki tersanenin hattındaymış gibi beslenir.
   Güvenlik kilidi gateNetwork ile ortak — düşman geçidi işe yaramaz.
   ═══════════════════════════════════════════════════════════════════ */
function hasUsableGate(e, sys){
  if (!e || (G.cfg && G.cfg.gates === false) ||
      !sys || !sys.built || sys.built.kapi === undefined) return false;
  if (sys.owner < 0) return false;
  if (sys.owner === e.id) return true;
  const o = G.emps[sys.owner];
  if (!o || o.dead || o.wild || o.crisisSide) return false;
  if (e.war[o.id]) return false;                       // düşman geçidi kapalı
  if (e.ally && e.ally[o.id]) return true;
  if (o.passage && o.passage[e.id]) return true;
  if (typeof isVassal === 'function'){
    if (isVassal(o) && o.overlord === e.id) return true;
    if (isVassal(e) && e.overlord === o.id) return true;
  }
  return false;
}

/* 88A: izin/sahiplik aynı gün değişebilir; erişim günlük önbelleğe alınmaz. */
function gateSupplyNodes(e){
  if (!e) return [];
  const liste = [];
  for (const sy of G.sys) if (hasUsableGate(e, sy)) liste.push(sy.id);
  return liste;
}

function supplyDistance(e, f, nodes){
  // Keşif bağlamının mevcut salt-okunur ömrüyle sınırlı; gün/oyun önbelleği değildir.
  const node = s => {
    if(!nodes||!s)return isSupplyNode(e,s);
    if(!nodes.has(s.id))nodes.set(s.id,isSupplyNode(e,s));
    return nodes.get(s.id);
  };
  const sid = f.sys >= 0 ? f.sys : (f.mv ? f.mv.to : -1);
  if (sid < 0) return 0;
  if (node(G.sys[sid])) return 0;
  /* FAZ 63: geçit varsa mesafe sıfır — ağ tek nokta gibi davranır */
  /* PERF.2 B: gateSupplyNodes listesinin üyeliği = hasUsableGate (saf); tüm galaksiyi taramadan aynı denetim. */
  {
    if (hasUsableGate(e, G.sys[sid])) return 0;
    /* Geçide komşuysak da ağa bağlıyız sayılır (1 atlama) */
    const sy0 = G.sys[sid];
    if (sy0 && sy0.lanes)
      for (const l of sy0.lanes) if (hasUsableGate(e, G.sys[l])) return 0;
  }
  /* END PERF.2 B */
  const gorulen = new Set([sid]);
  let sinir = [sid];
  for (let d = 1; d <= SUPPLY_LIMIT + 1; d++){
    const sonraki = [];
    for (const id of sinir){
      for (const l of G.sys[id].lanes){
        if (gorulen.has(l)) continue;
        gorulen.add(l);
        if (node(G.sys[l])) return d;
        sonraki.push(l);
      }
    }
    if (!sonraki.length) break;
    sinir = sonraki;
  }
  return SUPPLY_LIMIT + 2;
}

/* 1 = tam ikmal … 0 = hat tamamen kopuk */
function fleetSupply(e, f, nodes){
  if (!f || !f.ships || !f.ships.length) return 1;
  /* ═══ FAZ 59: LOJİSTİK HACK ═══
     Hacklenmiş sistemdeki filo tedarik tabanına düşer — hattın
     içinde olsa bile ikmal alamaz. */
  const bs = f.sys >= 0 ? G.sys[f.sys] : null;
  if (bs && bs.supplyHack && bs.supplyHack > (G.memAge || 0) &&
      bs.supplyHackBy !== f.e)
    return SUPPLY_FLOOR;
  const d = supplyDistance(e, f, nodes);
  if (d <= SUPPLY_FREE) return 1;
  /* ═══ FAZ 54: KADEMELİ CEZA ═══
     Eski formül SUPPLY_LIMIT'te sıfıra iniyordu — filo tamamen
     işlevsiz kalıyordu. Artık atlama başına −%15, taban %40:
     uzaktaki ordu zayıflar ama savaşamaz hâle gelmez.
       2 atlama → %100 · 3 → %85 · 4 → %70 · 5 → %55 · 6+ → %40 */
  const asim = d - SUPPLY_FREE;
  return clamp(1 - asim * SUPPLY_STEP, SUPPLY_FLOOR, 1);
}

/* Aylık yıpranma: ikmalsiz filo erir. Gövde bazlı, orantısal. */
function attritionTick(){
  for (const f of G.fleets){
    if (!f.ships || !f.ships.length) continue;
    const e = G.emps[f.e];
    if (!e || e.dead) continue;
    if (e.wild || e.crisisSide) continue;          // kriz/korsan lojistik tanımaz

    const sup = fleetSupply(e, f);
    f.supply = sup;
    if (sup >= 1) continue;

    /* Kayıp oranı hattın kopukluğuyla orantılı: %1 … %9 / ay */
    let oran = (1 - sup) * .09;
    /* Göçebe Filosu bir KÖKEN'dir (e.origin), civic değil — hasCivic
       ile sorgulanınca hiç eşleşmiyordu ve bu köken hiçbir yıpranma
       direnci sağlamıyordu. Kökeni yıldızlar arasında geçen bir halk
       ikmalsizliğe doğal olarak dayanıklı olmalı. */
    if (e.origin === 'gocebe') oran *= .5;
    if (typeof hasCivic === 'function' && hasCivic(e, 'mobilize')) oran *= .8;
    if (e.mods && e.mods.hullMul) oran /= (1 + e.mods.hullMul * .5);

    /* sh.h 0–1 arası ORANDIR (mutlak gövde değil); doğrudan azaltılır.
       Gövde teknolojisi dayanıklılık kazandırır. */
    let kayip = 0;
    if(f.ships.every(s=>s.h-oran<=.06))fleetLost(f,'attrition');
    for (let i = f.ships.length - 1; i >= 0; i--){
      const sh = f.ships[i];
      sh.h -= oran;
      if (sh.h <= .06){ f.ships.splice(i, 1); kayip++; }
    }
    if (kayip && f.e === 0)
      say('İKMAL KOPUK — ' + esc(f.name) + ' filosunda ' + kayip + ' gemi kaybedildi', 'war');
    if (!f.ships.length){
      if (f.e === 0) say(esc(f.name) + ' filosu ikmalsizlikten dağıldı', 'war');
      G.fleets = G.fleets.filter(x => x !== f);
    }
  }
}
/* Filonun ALAŞIM bakımı — Faz 8 dengelemesi.
   Alaşım bollaştığı için filolar şişiyordu; artık donanma yalnız
   enerji değil sürekli alaşım da yer (yedek parça, tersane bakımı). */
function fleetAlloyUpkeep(e){
  let a = 0;
  for (const f of G.fleets){
    if (f.e !== e.id || !f.ships.length || f.federal) continue;   // BETA-FED-FLEET.0: federal bakım yalnız ortak fondan
    const sup = (typeof fleetSupply === 'function') ? fleetSupply(e, f) : 1;
    const lojistik = 1 + (1 - sup) * 1.4;
    for (const s of f.ships) a += (SHIPS[s.c].upA || 0) * lojistik;
  }
  return a * (1 + (e.mods.upMul || 0));
}
function fleetUpkeep(e){
  let u = 0;
  // civic ve savaş durumu döngü içinde değil, bir kez hesaplanır
  let mobMul = 1;
  if (hasCivic(e,'mobilize')){
    const atWar = Object.keys(e.war||{}).some(k => e.war[k]);
    if (!atWar) mobMul = 2;                       // barışta ağır seferberlik yükü
  }
  for (const f of G.fleets){
    if (f.e !== e.id || !f.ships.length || f.federal) continue;   // BETA-FED-FLEET.0: federal bakım yalnız ortak fondan
    /* İKMAL HATTI: hat uzadıkça bakım katlanır (×0.5 … ×3.2) */
    const sup = (typeof fleetSupply === 'function') ? fleetSupply(e, f) : 1;
    const lojistik = 1 + (1 - sup) * 2.2;
    const mul = (fleetInHome(e, f) ? .5 : 1) * mobMul * lojistik;
    for (const s of f.ships) u += SHIPS[s.c].up * mul;
  }
  return u * (1 + e.mods.upMul);
}
function fleetUsage(e){
  let u = 0;
  for (const f of G.fleets){
    if (f.e !== e.id) continue;
    /* FAZ 49: federal donanma kapasiteden SAYILMAZ — bakımı
       federasyon fonundan karşılanır, komutası başkandadır. */
    if (f.federal) continue;
    for (const s of f.ships) u += SHIPS[s.c].sz;
  }
  return u;
}

/* ---------- yol bulma ---------- */
/* ═══════════════════════════════════════════════════════════════════
   FAZ 47 — YILDIZ KAPISI AĞI
   Kapı sahibi devletlerin sistemleri toplanır. Bir kapı yalnızca
   yolcu devletin KENDİ kapısı, müttefikinin kapısı ya da sınırı
   açık bir devletin kapısıysa kullanılabilir.
   ═══════════════════════════════════════════════════════════════════ */
function gateNetwork(traveler){
  // 88A: yol ve ikmal aynı güncel izin kaynağını kullanır.
  const list = gateSupplyNodes(traveler), ids = new Set(list);
  return {list, ok:(sid)=>ids.has(sid)};
}

/* ═══ FAZ 47: OTOMATİK ÇÖZÜM YARDIMCILARI ═══ */
/* ÖLÇÜM: gerçek EVENTS kategorileri {megayapi, dogal, sinyal, kalinti}.
   'eko/ekonomi' diye bir kategori yokmuş — varsayımla yazmıştım.
   Otomatik çözülebilenler: doğal olaylar, sinyaller, kalıntılar.
   Megayapı olayları oyuncuya bırakılır (stratejik karar). */
const AUTO_SAFE_KINDS = {dogal:1, sinyal:1, kalinti:1};
/* FAZ 58: EVENTS dizisindeki 5 rastgele olayın hiçbirinde 'k'
   alanı yok; autoSolvable onları hep reddediyordu, yani "rastgele
   galaktik olaylar" oto-geç kapsamına HİÇ girmiyordu. Bu dizinin
   tamamı sıradan iç işleyiş olayı (bütçe talebi, grev, göçmen
   filosu) olduğu için kimliği id önekinden tanınıyor. */
function isRandomEvent(ev){
  return !!(ev && typeof ev.id === 'string' && /^e\d+$/.test(ev.id));
}

function autoSolvable(ev){
  if (!ev) return false;
  /* FAZ 58: rastgele galaktik olaylar da kapsamda */
  if (isRandomEvent(ev)) return true;
  /* Kriz/savaş kategorileri asla otomatik çözülmez */
  if (ev.k && !AUTO_SAFE_KINDS[ev.k]) return false;
  if (!ev.k) return false;
  /* Metinde varoluşsal uyarı varsa oyuncuya sor */
  const t = ((ev.n || '') + ' ' + (ev.t || '')).toLowerCase();
  if (/savaş|kriz|isyan|filo|saldır|ölüm|yok ol/.test(t)) return false;
  return true;
}

/* En güvenli şık: 'riskli' etiketi olmayan, en az kaynak isteyen */
function safestChoice(ev){
  let en = -1, enSkor = 1e9;
  for (let i = 0; i < ev.ch.length; i++){
    const c = ev.ch[i];
    const d = (c.d || '').toLowerCase();
    const t2 = (c.t || '').toLowerCase();
    /* Riskli şıklar elenir */
    if (/riskli|tehlike|kumar|zorla/.test(d + ' ' + t2)) continue;
    /* Maliyet: açıklamadaki eksi sayıların toplamı */
    let maliyet = 0;
    const m = (c.d || '').match(/[−-]\s?(\d+)/g);
    if (m) for (const x of m) maliyet += parseInt(x.replace(/[^\d]/g, ''), 10) || 0;
    if (maliyet < enSkor){ enSkor = maliyet; en = i; }
  }
  return en;
}

/* fleet: yalnız portal tercihi açık filonun rotasında verilir (KÜLTÜR-V3-BOYUTSAL.3 B); verilmezse portal kenarı yoktur. */
function findPath(from, to, traveler, enter, fleet){
  if (!Number.isInteger(from) || !Number.isInteger(to) || !G.sys[from] || !G.sys[to]) return null;
  if (from === to) return [];
  const gw = traveler ? gateNetwork(traveler) : null;
  const gateList = gw ? gw.list : null;
  const gateOk = gw ? gw.ok : (()=>false);
  const relays = traveler ? G.sys.some(s => s.built && s.built.role !== undefined) : false;
  const pace = culturePortalUser(fleet) ? culturePortalPace(fleet) : 0, ends = pace ? culturePortalEnds() : null;
  const dd = new Array(G.sys.length).fill(Infinity);
  const prev = new Array(G.sys.length).fill(-1);
  const vis = new Array(G.sys.length).fill(false);
  dd[from] = 0;
  for (let k=0;k<G.sys.length;k++){
    let u = -1, best = Infinity;
    for (let i=0;i<G.sys.length;i++) if (!vis[i] && dd[i] < best){ best = dd[i]; u = i; }
    if (u < 0) break;
    if (u === to) break;
    vis[u] = true;
    for (const v of G.sys[u].lanes){
      if (!G.sys[v] || (enter && !enter(v,u))) continue;
      /* FAZ 37: radyasyonlu sistem 4 kat pahalı sayılır — yön bulma
         mümkünse kaçınır, ama tek yol oysa yine de geçer (tıkanma
         olmaz). Hedefin kendisiyse ceza uygulanmaz. */
      const rad = (G.sys[v].radiation && v !== to) ? 4 : 1;
      /* C5: röleli bacak gerçek süresi oranında ucuz (yolcusuz / rölesiz hat 1). */
      const nd = dd[u] + dist(G.sys[u], G.sys[v]) * rad * (traveler && relays ? relayLegFactor(traveler, u, v, false) : 1);
      if (nd < dd[v]){ dd[v] = nd; prev[v] = u; }
    }
    /* ═══ FAZ 47: YILDIZ KAPISI SANAL HİPER YOLLARI ═══
       Aktif kapılar arası neredeyse bedava (0.1 maliyet). Güvenlik
       kilidi: yalnız KENDİ, müttefik ya da sınırı açık devletlerin
       kapıları kullanılabilir — düşman kapısı kapalıdır. */
    if (gateList && gateList.length && gateOk(u)){
      for (const v2 of gateList){
        if (v2 === u || !gateOk(v2) || (enter && !enter(v2,u))) continue;
        const nd2 = dd[u] + 0.1;
        if (nd2 < dd[v2]){ dd[v2] = nd2; prev[v2] = u; }
      }
    }
    if (ends) for (const v of ends.get(u) || []){
      if (enter && !enter(v,u)) continue;
      const nd = dd[u] + pace * (G.sys[v].radiation && v !== to ? 4 : 1);
      if (nd < dd[v]){ dd[v] = nd; prev[v] = u; }
    }
  }
  if (dd[to] === Infinity) return null;
  const path = []; let c = to;
  while (c !== from && c >= 0){ path.unshift(c); c = prev[c]; }
  return path;
}

/* Sınır geçiş hakkı: bilim ve inşaat gemileri serbest, savaş ve
   koloni filoları izin ister. İzin müzakereden alınır. */
function canEnter(e, sys){
  if (!sys) return false;
  // vahşi taraflar (korsan, canavar, kriz sürüsü) sınır tanımaz
  if (e && (e.wild || e.crisisSide)) return true;
  const owner = sys.owner >= 0 ? sys.owner : claimOf(sys);
  if (owner < 0 || owner === e.id) return true;
  const o = G.emps[owner];
  if (!o || o.dead) return true;
  if (hostile(e.id, owner)) return true;            // savaş veya korsan hedefi
  if (e.ally[owner]) return true;                   // müttefik sınırı açıktır
  if (typeof fedHasLaw === 'function' && fedHasLaw(e, 'serbest') && findFed(e) === findFed(o)) return true;
  if (hasCivic(o, 'openborder')) return true;       // Açık Sınırlar doktrini
  if (o.passage && o.passage[e.id]) return true;    // verilmiş geçiş izni
  return false;
}
function fleetNeedsPass(f){
  /* Yalnızca SİLAHLI filolar geçiş izni ister. Bilim, inşaat ve
     koloni gemileri sivildir ve serbest dolaşır — aksi hâlde
     sınırlar kesişince kimse genişleyemiyordu. */
  return f.ships.some(s => SHIPS[s.c].dmg > 0);
}
function pathAllowed(e, f, path, from){
  if (!fleetNeedsPass(f)) return true;
  /* GERİ ÇEKİLME KORİDORU: ikmali kesilmiş, dağılmakta olan bir filo
     kendi bölgesine dönerken sınırlardan geçebilir. Kimse savaşacak
     hâli kalmamış bir orduyu durdurmaz — ve durdurmak, filoyu yabancı
     toprakta yok olmaya mahkûm ederdi. */
  if (f && f.retreating) return true;
  let here=from;
  for (const id of path){
    // Kapı hakkı yalnız kapı kenarını açar, vasalın tüm sınırlarını değil.
    if (!canEnter(e,G.sys[id]) &&
        !(hasUsableGate(e,G.sys[here]) && hasUsableGate(e,G.sys[id]))) return false;
    here=id;
  }
  return true;
}
const routeNoticeCache=new WeakMap();
const DEFENSE_TARGET_LIMIT=32;
function pauseFleetDefense(f){
  if(f.defenseOrder?.active){
    f.defenseOrder.active=false;
    delete f.defenseOrder.target;
    delete f.defenseOrder.eta;
    f.defenseOrder.state='paused';
  }
}
function setFleetDefense(e,f,targets,action){
  if(!e||!f||f.e!==e.id||!G.fleets.includes(f)||!isArmed(f))return false;
  const previous=f.defenseOrder;
  if(action==='cancel'||action==='pause'){
    if(!previous)return false;
    if(previous.target!==undefined&&f.path.at(-1)===previous.target)
      f.path=f.mv?[f.mv.to]:[];
    if(action==='cancel')delete f.defenseOrder;else pauseFleetDefense(f);
    return true;
  }
  if(action!=='start'||!Array.isArray(targets)||!targets.length||targets.length>DEFENSE_TARGET_LIMIT||
    targets.some(id=>!Number.isInteger(id)||G.sys[id]?.owner!==e.id||!G.sys[id].seen.includes(e.id)))return false;
  f.defenseOrder={targets:[...new Set(targets)].sort((a,b)=>a-b),active:true,next:G.day,state:'waiting'};
  return true;
}
function fleetDefenseTick(){
  let dangers;
  const reserved=new Set();
  for(const f of G.fleets){
    const d=f.defenseOrder;
    if(!d?.active||d.target===undefined||!G.sys[d.target]||G.sys[d.target].owner!==f.e)continue;
    if(f.mv||f.path.length||f.combat)reserved.add(f.e+':'+d.target);
  }
  for(const f of G.fleets){
    const d=f.defenseOrder;
    if(!d?.active)continue;
    if(d.target!==undefined&&G.sys[d.target]?.owner!==f.e){
      if(f.path.at(-1)===d.target)f.path=f.mv?[f.mv.to]:[];
      delete d.target;delete d.eta;d.state='ownership';
    }
    if(G.day<d.next)continue;
    if(f.mv||f.path.length||f.combat||f.retreating||f.ord||f.building!==undefined||
       f.jointPlan!==undefined||f.explore||hasShipment(f)||!isArmed(f))continue;
    const e=empOf(f);
    if(!e||e.dead)continue;
    d.next=G.day+3;
    delete d.target;delete d.eta;
    if(!dangers){
      dangers=new Map();
      for(const other of G.fleets){
        const s=G.sys[other.sys],owner=s?.owner;
        if(!(owner>=0)||other.e===owner||other.mv||!other.ships.length||
          !G.emps[owner]?.war?.[other.e]||!isArmed(other))continue;
        dangers.set(s.id,owner);
      }
    }
    const threats=d.targets.filter(id=>dangers.get(id)===e.id&&!reserved.has(e.id+':'+id));
    if(!threats.length){d.state=d.targets.some(id=>G.sys[id].owner===e.id)?'waiting':'ownership';continue;}
    if(threats.includes(f.sys)){d.state='holding';d.target=f.sys;reserved.add(e.id+':'+f.sys);continue;}
    if(fleetHealth(f)<.55||fleetSupply(e,f)<=SUPPLY_FLOOR+.015){d.state='supply';continue;}
    const ctx=explorationContext(e);
    ctx.frontier=new Set(ctx.known);
    for(const id of threats)if(ctx.known.has(id))ctx.blocked.delete(id);
    const graph=explorationGraph(e,f,ctx);
    const target=threats.filter(id=>Number.isFinite(graph.cost[id])).sort((a,b)=>graph.cost[a]-graph.cost[b]||a-b)[0];
    if(target===undefined||!orderMove(f,target,false,true,explorationPath(graph,target))){d.state='blocked';continue;}
    d.state='travel';d.target=target;d.eta=Math.ceil(graph.cost[target]);reserved.add(e.id+':'+target);
  }
}
function orderMove(f, target, append, automatic=false, knownPath=null){
  if (!f || !Array.isArray(f.path) || !f.ships || !f.ships.length || !empOf(f)) return false;
  const start = f.path.length ? f.path[f.path.length-1] : (f.mv ? f.mv.to : f.sys);
  const from = append ? start : (f.mv ? f.mv.to : f.sys);
  /* FAZ 47: kapı ağı yolcuya göre değişir — kendi/müttefik/açık
     sınır kapıları kısayol, düşman kapıları kapalı. */
  let p = knownPath===null?findPath(from, target, empOf(f), undefined, f):(Array.isArray(knownPath)?knownPath.slice():null);
  if(knownPath!==null){
    if(!p||p.some(id=>!Number.isInteger(id)||!G.sys[id])||(p.length?p[p.length-1]!==target:from!==target))return false;
    let at=from;for(const id of p){if(!G.sys[at].lanes.includes(id)&&!(hasUsableGate(empOf(f),G.sys[at])&&hasUsableGate(empOf(f),G.sys[id]))&&!culturePortalLeg(f,at,id))return false;at=id;}
  }
  if (!p) return false;
  const e = empOf(f);
  if (e && !pathAllowed(e, f, p, from)){
    // kısa yol kapalı — yalnızca girebildiğimiz sistemlerden geçen rota ara
    const alt = findPathAllowed(e, f, from, target);
    if (alt && knownPath===null){
      p = alt;
      if (f.e === 0) say('Kapalı sınır aşıldı — filon uzun yoldan gidiyor');
    } else {
      if (f.e === 0){
        const old=routeNoticeCache.get(f),now=Date.now(),key=from+':'+target+':passage';
        if(!old||old.key!==key||G.day-old.day>=1||now-old.at>=4600){
          routeNoticeCache.set(f,{key,day:G.day,at:now});
          say((f.name||'Filo '+f.id)+' · Rota kapalı: yabancı bölgeden geçiş izni gerekli','war');
        }
      }
      return false;
    }
  }
  if(automatic&&explorationEnabled(f)){
    const safe=explorationRoute(e,f,G.sys[target]);
    if(!safe)return false;
    p=safe;
  }
  // 88A: başarısız emir eskisini silmez. Aktif bacak varışta tüketilecek
  // ilk düğüm olarak kalır; hareket ortasında yeni rota bir durak atlamaz.
  const base = append ? f.path.slice() : [];
  if (f.mv && base[0] !== f.mv.to) base.unshift(f.mv.to);
  if(!automatic&&f.jointPlan!==undefined){delete f.jointPlan;delete f.jointHoldUntil;}
  if(f.shipment)clearShipment(f); // başarılı açık hareket emri teslimatın yerini alır
  if(automatic&&explorationEnabled(f))delete f.explore;
  else cancelExploration(f); // yalnız açık oyuncu emri otomasyonu devralır
  if(!automatic&&typeof RemoteConstruction!=='undefined')RemoteConstruction.manual(f);
  if(!automatic)pauseFleetDefense(f);
  f.path = base.concat(p);
  routeNoticeCache.delete(f);
  return true;
}
/* yalnız girilebilir sistemlerden geçen en kısa yol (Dijkstra) */
function findPathAllowed(e, f, from, to){
  // Hedef de sınır kapısından geçer. Gate/radyasyon maliyeti ortak kalır.
  return findPath(from, to, e, (id,u)=>pathAllowed(e, f, [id], u), f);
}

/* 93B: tamamlanmış geminin teslimatı, üretim siparişinden bağımsızdır.
   İlk deneme + en çok üç otomatik retry (5/10/20 gün); RNG/bedel yok. */
const SHIPMENT_MAX_ATTEMPTS = 4;
function hasShipment(f){
  return !!f && (!!f.shipment || f.joinFleet!==undefined || f.rallyTo!==undefined);
}
function clearShipment(f){
  delete f.shipment; delete f.joinFleet; delete f.rallyTo;
}
function shipmentRecord(f){
  if (!f.shipment && hasShipment(f)) f.shipment={
    ...(f.joinFleet!==undefined ? {fleet:f.joinFleet} : {sys:f.rallyTo}),
    state:'ready',attempts:0,next:0
  };
  return f.shipment;
}
const FLEET_RECOVERY_DIRTY=new Set();
/* REINF-ROUTE.0 — insan oyuncunun güvenli filo takviyesi (otomatik / elle sipariş) deneme sınırında durmaz: güvenli sistemde
   bekler, 5 günde bir ve ana filo yer değiştirince hemen yeniden rota arar. Eski kayıttaki 'paused' de aynı yoldan sürer. */
function shipmentAutoResume(f,d){return !!d&&d.safe===true&&d.fleet!==undefined&&!!G.emps[f.e]&&!G.emps[f.e].ai;}
function holdShipment(f,reason,detail){
  const d=shipmentRecord(f); if(!d)return;
  f.path=f.mv?[f.mv.to]:[];
  d.state=reason;
  if(detail)d.reason=detail;
  if(reason==='blocked'){
    d.attempts=Math.min(shipmentAutoResume(f,d)?1:SHIPMENT_MAX_ATTEMPTS,(d.attempts||0)+1);
    d.next=G.day+5*Math.pow(2,d.attempts-1);
    if(d.attempts>=SHIPMENT_MAX_ATTEMPTS)d.state='paused';
  }
  if(reason==='lost'){FLEET_RECOVERY_DIRTY.add(f.e);delete f.joinFleet;delete f.rallyTo;}
}
function followRallyFleet(f,budget){
  const d=shipmentRecord(f);
  if(!d || !f.ships.length)return;
  if(d.state==='lost')return;
  const candidate=d.fleet!==undefined ? (budget?budget.fleets.get(d.fleet):G.fleets.find(x=>x.id===d.fleet)) : null;
  const ana=candidate && candidate!==f && candidate.e===f.e && candidate.ships.length && !hasShipment(candidate)?candidate:null;
  const target=d.fleet!==undefined ? fleetDeliveryTarget(empOf(f),ana) : d.sys;
  if(!Number.isInteger(target) || !G.sys[target]){holdShipment(f,'lost');return;}
  if(d.fleet!==undefined)f.joinFleet=d.fleet;
  const auto=shipmentAutoResume(f,d);
  if(auto&&(d.state==='blocked'||d.state==='paused')&&f.rallyTo!==target)d.next=0;   /* REINF-ROUTE.0: ana filo yer değiştirdi */
  f.rallyTo=target;
  if(f.mv || f.path.length || f.combat || f.retreating)return;
  if(target===f.sys){
    if(ana){
      d.state='waiting';
      if(ana.mv || ana.combat || ana.retreating)return;
      fleetRemovalRecord(f,'merge',ana.id);redirectFleetReferences(f.e,f.id,ana.id);
      fleetCultureCopy(f,ana);ana.ships.push(...f.ships);f.ships.length=0;
      clearShipment(f);
      if(!empOf(f).ai)say('⚓ İkmal ' + (ana.name || 'filoya') + ' katıldı');
    } else clearShipment(f);
    return;
  }
  if(d.state==='paused'&&!auto || ((d.state==='blocked'||d.state==='paused') && G.day<d.next))return;
  if(budget && budget.left<=0)return;
  if(budget)budget.left--;
  const path=shipmentRoute(empOf(f),f,f.sys,target);
  if(path===null){
    holdShipment(f,'blocked',shipmentRouteBlocker(empOf(f),f,target,d.safe));return;
  }
  f.path=path;d.state='moving';d.attempts=0;d.next=0;delete d.reason;
}
function shipmentAction(e,f,action,target){
  if(!e || G.emps[e.id]!==e || e.dead || !f || !G.fleets.includes(f) || f.e!==e.id || !f.ships.length || !hasShipment(f))
    return {ok:false,why:'Geçerli kendi sevkiyatını seç'};
  if(action==='cancel'){
    f.path=f.mv?[f.mv.to]:[];clearShipment(f);return {ok:true};
  }
  if(action==='retarget'){
    const fleet=target && target.fleet!==undefined ? G.fleets.find(x=>x.id===target.fleet) : null;
    if(!target || (target.fleet!==undefined ? (!fleet || fleet===f || hasShipment(fleet) || fleetDeliveryTarget(e,fleet)===null) :
      (!Number.isInteger(target.sys) || !G.sys[target.sys] || !G.sys[target.sys].seen.includes(e.id))))
      return {ok:false,why:'Geçerli kendi filonu veya bilinen sistemi seç'};
    const safe=f.shipment&&f.shipment.safe,origin=f.shipment?.origin;
    clearShipment(f);
    f.shipment={...(fleet?{fleet:fleet.id}:{sys:target.sys}),...(safe?{safe:true}:{}),...(Number.isInteger(origin)?{origin}:{}),state:'ready',attempts:0,next:0};
    if(fleet)f.joinFleet=fleet.id;
    f.path=f.mv?[f.mv.to]:[];
  } else if(action==='retry'){
    const d=shipmentRecord(f);d.state='ready';d.attempts=0;d.next=0;
  } else return {ok:false,why:'Geçersiz sevkiyat işlemi'};
  followRallyFleet(f);return {ok:true};
}
/* FIELD-WAR-SIEGE.0 — Bekleyenleri Yeniden Dene: oyuncunun yeniden denenebilir bütün sevkiyatları (seçili filodan bağımsız).
   Her sevkiyat kendi hedefini mevcut followRallyFleet (güvenli rota + hareketli hedef izleme) ile yeniden arar; yolda / savaşta /
   geri çekilen / birleşme bekleyen sevkiyat dokunulmaz. Rota araması adım bütçesi (8) ile; artanı 'ready' kalır ve sonraki
   filo adımında aynı sırayla aranır. Kaynak / gemi sayısı değişmez; RNG yok. */
const SHIPMENT_RETRY_BUDGET=8;
function shipmentRetryClass(f){
  const d=f.shipment;
  if(f.mv||(f.path&&f.path.length))return 'moving';
  if(f.combat)return 'combat';
  if(f.retreating)return 'retreat';
  if(d&&d.state==='waiting')return 'waiting';
  if(d&&d.state==='lost')return 'lost';
  if(d&&d.fleet!==undefined&&!G.fleets.some(x=>x.id===d.fleet&&x.e===f.e&&x.ships.length))return 'lost';
  return 'retry';
}
function shipmentRetryList(e){
  if(!e||G.emps[e.id]!==e||e.dead)return [];
  return G.fleets.filter(f=>f.e===e.id&&f.ships.length&&hasShipment(f)).map(f=>({f,cls:shipmentRetryClass(f)}));
}
function shipmentRetryAll(e){
  if(!e||G.emps[e.id]!==e||e.dead)return {ok:false,why:'Geçerli devlet yok'};
  const rows=shipmentRetryList(e),n={moved:0,arrived:0,blocked:0,lost:0,queued:0,moving:0,busy:0,waiting:0,total:rows.length};
  const budget={left:SHIPMENT_RETRY_BUDGET,fleets:new Map(G.fleets.map(f=>[f.id,f]))};
  for(const {f,cls} of rows){
    if(cls==='moving'){n.moving++;continue;}
    if(cls==='combat'||cls==='retreat'){n.busy++;continue;}
    if(cls==='waiting'){n.waiting++;continue;}
    if(cls==='lost'){shipmentRecord(f);if(f.shipment.state!=='lost')holdShipment(f,'lost');n.lost++;continue;}
    const d=shipmentRecord(f);d.state='ready';d.attempts=0;d.next=0;
    followRallyFleet(f,budget);
    if(!hasShipment(f)||!f.ships.length)n.arrived++;
    else if(f.path.length||f.mv)n.moved++;
    else if(f.shipment.state==='lost')n.lost++;
    else if(f.shipment.state==='waiting')n.waiting++;
    else if(f.shipment.state==='ready')n.queued++;
    else n.blocked++;
  }
  const parts=[];
  if(n.moved)parts.push(n.moved+' yola çıktı');if(n.arrived)parts.push(n.arrived+' teslim edildi');
  if(n.blocked)parts.push(n.blocked+' güvenli rota bekliyor');if(n.lost)parts.push(n.lost+' hedef bulunamadı — hedef değiştir');
  if(n.queued)parts.push(n.queued+' rota hesabı sırada');if(n.moving)parts.push(n.moving+' zaten yolda');
  if(n.busy)parts.push(n.busy+' savaşta / geri çekiliyor');if(n.waiting)parts.push(n.waiting+' ana filoyu bekliyor');
  return {ok:true,counts:n,text:parts.join(' · ')||'Bekleyen sevkiyat yok'};
}
function restoreShipments(){
  for(const f of G.fleets){
    if(!f.shipment)continue; // eski v8 alanları ilk tikte tembel olarak alınır
    const raw=f.shipment;
    const d={...(raw.fleet!==undefined?{fleet:raw.fleet}:{sys:raw.sys}),
      ...(raw.safe===true?{safe:true}:{}),
      ...(Number.isInteger(raw.origin)&&G.sys[raw.origin]?{origin:raw.origin}:{}),
      state:['ready','moving','waiting','blocked','paused','lost'].includes(raw.state)?raw.state:'ready',
      attempts:Math.max(0,Math.min(SHIPMENT_MAX_ATTEMPTS,Number.isFinite(raw.attempts)?Math.floor(raw.attempts):0)),
      next:Number.isFinite(raw.next)?Math.max(0,Math.min(G.day+40,raw.next)):G.day};
    if(typeof raw.reason==='string')d.reason=raw.reason.slice(0,180);
    if(!Number.isInteger(d.fleet??d.sys))d.state='lost';
    if(d.attempts>=SHIPMENT_MAX_ATTEMPTS && d.state==='blocked')d.state='paused';
    f.shipment=d;
    if(d.fleet!==undefined && d.state!=='lost')f.joinFleet=d.fleet;
    else delete f.joinFleet;
    if(d.state==='lost'){delete f.rallyTo;f.path=f.mv?[f.mv.to]:[];}
  }
}
/* BETA-STABILITY-AI.0: stable fleet identity, paid-order holds and bounded evidence.
   No historical reconstruction: a missing ID loaded from a save has no known cause. */
function fleetDelivery(sys,q){return Object.hasOwn(q,'delivery')?q.delivery:sys.rally?.[q.e];}
function validDeliveryFleet(owner,id){return G.fleets.find(f=>f.id===id&&f.e===owner&&f.ships.length&&!hasShipment(f));}
function fleetReferences(owner,id){
  const ships=G.fleets.filter(f=>f.e===owner&&(f.shipment?.fleet??f.joinFleet)===id&&f.ships.length);
  const jobs=[];for(const sys of G.sys)for(const q of sys.queue||[])if(q.e===owner&&fleetDelivery(sys,q)?.fleet===id)jobs.push({sys,q});
  return {ships,jobs};
}
function fleetRemovalRecord(f,reason,replacement,detail){
  if(!f||!G.emps[f.e])return;
  const refs=fleetReferences(f.e,f.id),classes={};for(const s of f.ships)classes[s.c]=(classes[s.c]||0)+1;
  const journal=G.fleetJournal||(G.fleetJournal=[]);
  journal.push({id:(journal.at(-1)?.id||0)+1,day:G.day,owner:f.e,fleet:f.id,reason,...(detail?{detail}:{}),
    ...(replacement!==undefined?{replacement}:{}),sys:f.sys,to:f.mv?.to??null,
    power:f.ships.length?fleetPower(f):0,ships:f.ships.length,classes,supply:G.emps[f.e].wild||G.emps[f.e].crisisSide?null:fleetSupply(G.emps[f.e],f),
    order:typeof f.ord?.t==='string'?f.ord.t.slice(0,30):null,combat:!!f.combat,
    wars:Object.keys(G.emps[f.e].war||{}).filter(k=>G.emps[f.e].war[k]).map(Number),
    shipments:refs.ships.length,jobs:refs.jobs.length});
  if(journal.length>256)journal.splice(0,journal.length-256);
}
function cleanFleetJournal(raw){
  if(!Array.isArray(raw))return undefined;
  const reasons=['merge','split','combat','attrition','disband','colonization','radiation','rule','empty-cleanup','portal'];
  return raw.slice(-256).filter(r=>r&&Number.isSafeInteger(r.id)&&r.id>0&&Number.isFinite(r.day)&&Number.isInteger(r.owner)&&G.emps[r.owner]&&
    Number.isSafeInteger(r.fleet)&&r.fleet>=0&&reasons.includes(r.reason)&&Number.isInteger(r.sys)&&Number.isFinite(r.power)&&r.power>=0&&
    Number.isInteger(r.ships)&&r.ships>=0&&r.ships<=100000&&r.classes&&typeof r.classes==='object'&&!Array.isArray(r.classes)&&
    Object.entries(r.classes).every(([c,n])=>SHIPS[c]&&Number.isInteger(n)&&n>=0)&&
    Array.isArray(r.wars)&&r.wars.length<=G.emps.length&&r.wars.every(id=>Number.isInteger(id)&&G.emps[id])&&
    Number.isInteger(r.shipments)&&r.shipments>=0&&Number.isInteger(r.jobs)&&r.jobs>=0&&
    (r.replacement===undefined||Number.isSafeInteger(r.replacement)&&r.replacement>=0)&&
    (r.to===null||Number.isInteger(r.to))&&(r.supply===null||Number.isFinite(r.supply))&&
    (r.detail===undefined||typeof r.detail==='string'&&r.detail.length<=80)&&(r.order===null||typeof r.order==='string'&&r.order.length<=30)&&typeof r.combat==='boolean')
    .map(r=>({id:r.id,day:r.day,owner:r.owner,fleet:r.fleet,reason:r.reason,...(r.replacement!==undefined?{replacement:r.replacement}:{}),
      ...(r.detail?{detail:r.detail}:{}),sys:r.sys,to:r.to,power:r.power,ships:r.ships,classes:{...r.classes},supply:r.supply,order:r.order,combat:r.combat,
      wars:r.wars.slice(),shipments:r.shipments,jobs:r.jobs}));
}
function holdFleetReferences(owner,id){
  FLEET_RECOVERY_DIRTY.add(owner);
  const refs=fleetReferences(owner,id);
  for(const f of refs.ships)holdShipment(f,'lost');
  for(const {q,sys} of refs.jobs)q.delivery={...fleetDelivery(sys,q),hold:true};
  for(const sys of G.sys)if(sys.rally?.[owner]?.fleet===id)sys.rally[owner]={...sys.rally[owner],hold:true};
}
function fleetLost(f,reason,detail){fleetRemovalRecord(f,reason,undefined,detail);holdFleetReferences(f.e,f.id);}
function redirectFleetReferences(owner,oldId,newId){
  for(const f of G.fleets)if(f.e===owner){
    if(f.shipment?.fleet===oldId){f.shipment.fleet=newId;f.joinFleet=newId;f.path=f.mv?[f.mv.to]:[];delete f.rallyTo;f.shipment.state='ready';f.shipment.attempts=0;f.shipment.next=0;delete f.shipment.reason;}
    if(f.joinFleet===oldId)f.joinFleet=newId;
  }
  for(const sys of G.sys){
    if(sys.rally?.[owner]?.fleet===oldId){sys.rally[owner]={...sys.rally[owner],fleet:newId};delete sys.rally[owner].hold;}
    for(const q of sys.queue||[])if(q.e===owner&&q.delivery?.fleet===oldId){q.delivery={...q.delivery,fleet:newId};delete q.delivery.hold;}
  }
}
function mergeFleetInto(e,main,others,allowLost=false){
  if(!e||G.emps[e.id]!==e||!main||main.e!==e.id||!G.fleets.includes(main)||main.sys<0||!main.ships.length||main.mv||main.combat||main.retreating||
    !Array.isArray(others)||!others.length||new Set(others).size!==others.length)return {ok:false,why:'Duran kendi filolarını seç'};
  const all=[main,...others];
  if(new Set(all).size!==all.length||all.some(f=>!G.fleets.includes(f)||f.e!==e.id||f.sys!==main.sys||!f.ships.length||f.mv||f.combat||f.retreating||
    fleetGroup(f)!==fleetGroup(main)||hasShipment(f)&&!(allowLost&&f.shipment?.state==='lost')))return {ok:false,why:'Filo durumu değişti; hareket / savaş / sevkiyat sürüyor'};
  if(all.some(f=>fleetFedKey(f)!==fleetFedKey(main)))return {ok:false,why:'Federal ve kişisel filolar birleştirilemez'};
  const plans=all.filter(f=>f.composition),counts={};
  for(const f of plans)for(const [c,n] of Object.entries(f.composition.counts||{}))counts[c]=(counts[c]||0)+n;
  if(plans.length&&!validFleetTemplate(counts))return {ok:false,why:'Birleşik bileşim güvenli sayı aralığını aşıyor; önce bileşimi düzenle'};
  for(const f of others){
    fleetRemovalRecord(f,'merge',main.id);redirectFleetReferences(e.id,f.id,main.id);
    fleetCultureCopy(f,main);main.ships.push(...f.ships);if(f.ord&&!main.ord)main.ord=f.ord;
    f.ships=[];
  }
  if(plans.length)main.composition={...plans[0].composition,counts,auto:plans.some(f=>f.composition.auto)};
  if(all.some(f=>f.capTarget))main.capTarget=all.reduce((n,f)=>n+(f.capTarget||0),0);
  if(allowLost)clearShipment(main);
  G.fleets=G.fleets.filter(f=>!others.includes(f));
  if(typeof View!=='undefined'&&others.includes(View.sel))View.sel=main;
  return {ok:true};
}
/* Load-time repair touches references only. No ships, payments, durations or IDs are recreated. */
function restoreFleetReferences(){
  FLEET_RECOVERY_DIRTY.clear();
  const live=new Map(G.fleets.filter(f=>f.ships.length&&!hasShipment(f)).map(f=>[f.id,f.e]));
  for(const f of G.fleets){const id=f.shipment?.fleet??f.joinFleet;if(id!==undefined&&live.get(id)!==f.e)holdShipment(f,'lost');}
  for(const sys of G.sys){
    for(const q of sys.queue||[]){const d=fleetDelivery(sys,q);if(d&&Object.hasOwn(d,'hold')&&d.hold!==true)delete d.hold;if(d?.fleet!==undefined&&live.get(d.fleet)!==q.e){q.delivery={...d,hold:true};FLEET_RECOVERY_DIRTY.add(q.e);}}
    for(const [owner,d] of Object.entries(sys.rally||{}))if(d?.fleet!==undefined&&live.get(d.fleet)!==+owner){sys.rally[owner]={...d,hold:true};FLEET_RECOVERY_DIRTY.add(+owner);}
  }
}
function fleetRecoveryGroups(e){
  if(!e||G.emps[e.id]!==e)return [];
  const live=new Set(G.fleets.filter(f=>f.e===e.id&&f.ships.length&&!hasShipment(f)).map(f=>f.id)),groups=new Map();
  const group=id=>{if(!groups.has(id))groups.set(id,{id,ships:[],jobs:[],rallies:[]});return groups.get(id);};
  for(const f of G.fleets){const id=f.shipment?.fleet??f.joinFleet;if(f.e===e.id&&f.ships.length&&Number.isSafeInteger(id)&&!live.has(id))group(id).ships.push(f);}
  for(const sys of G.sys){
    for(const q of sys.queue||[]){const d=fleetDelivery(sys,q);if(q.e===e.id&&Number.isSafeInteger(d?.fleet)&&!live.has(d.fleet))group(d.fleet).jobs.push({sys,q});}
    const d=sys.rally?.[e.id];if(Number.isSafeInteger(d?.fleet)&&!live.has(d.fleet))group(d.fleet).rallies.push(sys);
  }
  return [...groups.values()].sort((a,b)=>a.id-b.id);
}
function fleetRecoveryStamp(g){
  const text=JSON.stringify([g.id,g.ships.map(f=>[f.id,f.ships.length]),g.jobs.map(({sys,q})=>[sys.id,shipOrderToken(q),q.cls]),g.rallies.map(s=>s.id)]);
  let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);return (h>>>0).toString(16);
}
function fleetRecoveryAction(e,id,action,target,stamp){
  const g=fleetRecoveryGroups(e).find(g=>g.id===id);
  if(!g||stamp!==undefined&&fleetRecoveryStamp(g)!==stamp)return {ok:false,why:'Kayıp hedef grubu değişti; yeniden aç'};
  if(action==='hold'){holdFleetReferences(e.id,id);return {ok:true};}
  if(action==='merge'){
    const bySys=new Map();
    for(const f of g.ships)if(f.sys>=0&&!f.mv&&!f.combat&&!f.retreating&&!f.path.length){const k=f.sys+':'+fleetGroup(f);if(!bySys.has(k))bySys.set(k,[]);bySys.get(k).push(f);}
    let merged=0;for(const list of bySys.values())if(list.length>1){const r=mergeFleetInto(e,list[0],list.slice(1),true);if(r.ok){merged+=list.length-1;list[0].shipment={fleet:id,state:'lost',attempts:0,next:0};}}
    return merged?{ok:true,merged}:{ok:false,why:'Aynı sistemde duran uygun takviye yok'};
  }
  if(action!=='retarget'||!target||Object.keys(target).length!==1)return {ok:false,why:'Geçersiz işlem'};
  const f=target.fleet!==undefined?validDeliveryFleet(e.id,target.fleet):null,s=G.sys[target.sys];
  if(target.fleet!==undefined?!f:!s||s.owner!==e.id||!s.seen.includes(e.id))return {ok:false,why:'Kendi geçerli filonu veya bilinen kendi toplanma sistemini seç'};
  // Validation before any mutation. Existing movement/route engine handles closed routes without teleporting.
  const d=f?{fleet:f.id}:{sys:s.id};
  for(const {q} of g.jobs)q.delivery={...d};
  for(const sys of g.rallies)sys.rally[e.id]={...d};
  for(const n of g.ships)shipmentAction(e,n,'retarget',d);
  return {ok:true,ships:g.ships.reduce((n,f)=>n+f.ships.length,0),jobs:g.jobs.length};
}
function aiRecoverShipments(e){
  if(!e.ai||e.dead||!FLEET_RECOVERY_DIRTY.has(e.id))return;
  const groups=fleetRecoveryGroups(e);if(!groups.length){FLEET_RECOVERY_DIRTY.delete(e.id);return;}
  const target=G.fleets.find(f=>f.e===e.id&&f.ships.length&&!hasShipment(f)&&f.sys>=0&&!f.combat&&!f.mv&&isArmed(f));
  const home=G.sys[e.home];
  if(target)fleetRecoveryAction(e,groups[0].id,'retarget',{fleet:target.id});
  else if(home?.owner===e.id&&home.seen.includes(e.id))fleetRecoveryAction(e,groups[0].id,'retarget',{sys:home.id});
}

function shipmentStatus(f){
  const d=f.shipment;
  if(!d)return 'Teslimat sürüyor';
  const main=d.fleet!==undefined?G.fleets.find(x=>x.id===d.fleet&&x.e===f.e&&x.ships.length):null;
  if(d.fleet!==undefined&&!main)return 'Hedef filo bulunamadı — yeni hedef seç';
  if(f.combat)return 'Destek filosu savaşta — sevkiyat bekliyor';
  if(f.retreating)return 'Geri çekilme tamamlanınca sevk edilecek';
  if(d.state==='waiting'&&main)return main.combat?'Hedef filo savaşta — birleşme bekliyor':main.retreating?
    'Hedef filo geri çekiliyor':main.mv?'Hedef sistem değişiyor — hareketli filo bekleniyor':'Ana filo bekleniyor';
  const at=f.sys>=0&&G.sys[f.sys]&&(d.state==='blocked'||d.state==='paused')?' · Bekleme yeri: '+G.sys[f.sys].name:'';   /* REINF-ROUTE.0 */
  if(at&&shipmentAutoResume(f,d))return (d.reason||'Rota kapalı')+at+' · rota açılınca / ana filo ulaşılabilir yere geçince kendiliğinden devam eder ('+Math.max(0,Math.ceil(d.next-G.day))+' gün içinde yeniden denenir)';
  const labels={lost:'Hedef kayıp — yeni hedef seç',paused:(d.reason||'Rota kapalı')+at+' · Otomatik deneme sınırına ulaşıldı; yeniden dene / hedef değiştir',
    blocked:(d.reason||'Rota kapalı')+at+' — '+Math.max(0,Math.ceil(d.next-G.day))+' gün sonra yeniden denenecek',
    waiting:'Ana filo bekleniyor',moving:'Takviye yolda · hareketli hedef izleniyor',ready:'Sevk sırası bekliyor — ralli atamak gerekmez'};
  return labels[d.state] || 'Sevk bekliyor';
}

/* ---------- görüş ---------- */
/* SAVE8-GENEL-ONARIM.0: mark === false yalnız görünüm kümesini (G.vis,
   G._sensorVision) kurar; kayıtlı keşif alanlarına (sys.seen, nativeChart,
   mapHabitats) yazmaz. Yükleme bunu kullanır: kesintisiz oyunda bu alanlar
   yalnız aylık görüş adımında ve gerçek keşifte büyür, kayıt açmak yeni
   bilgi vermemeli. Varsayılan (aylık tik, kurulum) aynen. */
function updateVision(mark = true){
  try { return updateVision0(mark); } finally { visionKeyStore(); }
}
function updateVision0(mark){
  if (hasCivic(G.p,'panopt')){
    G.vis = new Set(G.sys.map(s=>s.id));
    if (mark) for (const s of G.sys) if (!s.seen.includes(0)) s.seen.push(0);
    refreshSharedVision(mark);
    if (mark) observePlayerHabitats();
    return;
  }
  const sensor = 1 + (G.p.mods.sensor|0);
  const front = [], arrays = [];
  for (const s of G.sys){
    if (s.owner === 0) front.push({id:s.id, d:0});
    if (sensorStructSeed(G.p, s)) arrays.push(s.id);
  }
  for (const f of G.fleets) if (f.e === 0 && f.sys >= 0) front.push({id:f.sys, d:0});
  /* HABITAT-KÜLTÜR-HAZIRLIK.0 B4: Sensör Dizisi varsa kanonik çok kaynaklı görüş; yoksa aşağıdaki eski BFS aynen. */
  if (arrays.length){
    G.vis = sensorRangeVision(front.map(x=>[x.id,sensor]).concat(arrays.map(id=>[id,sensor+SENSOR_ARRAY_BONUS])));
    refreshSharedVision(mark);
    if (!mark) return;
    for (const id of G.vis) rememberNativeChart(G.sys[id],0);
    observePlayerHabitats();
    return;
  }
  const seen = new Set();
  const q = front.slice();
  while (q.length){
    const {id,d} = q.shift();
    if (seen.has(id) && d>0) continue;
    seen.add(id);
    /* FAZ 73: NEBULA — bulutsu içindeki bir sistemden KOMŞULARA
       bakılamaz. Sensörler yoğun gaz bulutunu delemiyor; oradaki
       filo yalnız bulunduğu sistemi görür. */
    /* DÜZELTME: `d > 0` koşulu filonun BULUNDUĞU sistemi muaf
       tutuyordu — oysa körlüğün asıl anlamı tam da orada. Bulutsu
       içindeki bir sistemden komşulara HİÇ bakılamaz. */
    const nebKor = !!G.sys[id].nebulaS;
    if (d < sensor && !nebKor)
      for (const l of G.sys[id].lanes) if (!seen.has(l)) q.push({id:l, d:d+1});
  }
  G.vis = seen;
  refreshSharedVision(mark);
  if (!mark) return;
  for (const id of seen) rememberNativeChart(G.sys[id],0);
  observePlayerHabitats();
}
/* SON-DÜZELTME-SAVE0 P1: canlı görüş (G.vis / G._sensorVision) yükleme ile aynı kurala bağlı. Yükleme görüşü şimdiki dünyadan kurar;
   kesintisiz oyunda ise yalnız aylık adımda kuruluyordu (ay ortası filo varışı / sahiplik / paylaşım değişince haber ve liman tanıma N ↔ R
   ayrışıyordu). Her simülasyon adımının başında görüş girdileri (oyuncu + etkin paylaşımcıların sahip olduğu sistemler, dizi tohumları,
   filo konumları, sensör menzili, Panoptikon, paylaşım durumu) değiştiyse yalnız görünüm tazelenir: updateVision(false) — kayıtlı keşif
   alanlarına (seen / nativeChart / mapHabitats) yazmaz, RNG yok. Değişmediyse BFS yok. VISION_BASE motorun kendi işlevidir: MP host
   sarmalayıcısı (uzak insan keşif belleği) adım başı tazelemede çalışmaz. Yeni kalıcı alan yok; anahtar Save8'e girmez. */
const VISION_BASE = updateVision;
let VISION_KEY = null;
function visionInputKey(){
  const p=G.p,k=[hasCivic(p,'panopt')?1:0,p.mods.sensor|0],rel=new Set([0]);
  const ids=[...new Set([...Object.keys(p.visionFrom||{}),...Object.keys(p.shareVis||{})])].map(Number).sort((a,b)=>a-b);
  for(const id of ids){const g=G.emps[id];if(!sensorShareActive(p,g))continue;rel.add(g.id);k.push(-2,g.id,g.mods.sensor|0);}
  k.push(-3);
  for(const s of G.sys){
    if(rel.has(s.owner))k.push(s.id,s.owner);
    if(s.built&&rel.has(s.built.sensor)&&sensorStructSeed(G.emps[s.built.sensor],s))k.push(-4,s.id,s.built.sensor);
  }
  k.push(-5);
  for(const f of G.fleets)if(f.sys>=0&&(f.e===0||rel.has(f.e)&&f.ships.length))k.push(f.e,f.sys);
  return k;
}
function visionKeyStore(){VISION_KEY=G.p?{world:G.sys,p:G.p,k:visionInputKey()}:null;}
function visionSync(){
  if(!G.p||!G.sys)return false;
  const k=visionInputKey(),o=VISION_KEY;
  if(o&&o.world===G.sys&&o.p===G.p&&o.k.length===k.length&&o.k.every((v,i)=>v===k[i]))return false;
  VISION_BASE(false);return true;
}
/* 95E.3: treaty directions stay separate; cached native sensors never relay
   another provider's live view or spy-network intelligence. */
function sensorShareActive(taker,giver){
  return !!(taker && giver && taker!==giver && !taker.dead && !giver.dead &&
    !taker.war?.[giver.id] && !giver.war?.[taker.id] &&
    (taker.visionFrom?.[giver.id] || taker.shareVis?.[giver.id] || (typeof vassalSensorActive==='function'&&vassalSensorActive(taker,giver))));
}
/* HABITAT-KÜLTÜR-HAZIRLIK.0 B4 — Sensör Dizisi yerel görüşü. Gerçek kurulu dizinin bulunduğu sistem (kendi ya da sahipsiz; yabancı
   sistemde eski kurucu kaydı sayılmaz) kurucusu için ayrı bir doğal görüş kaynağıdır: yalnız bu kaynaktan normal 1+mods.sensor
   menziline +SENSOR_ARRAY_BONUS (B12: 3; ilk sürüm 1) hiperyol. Diğer koloni / filoların menzili değişmez; farklı dizilerin kapsamaları birleşir, menzilleri toplanmaz.
   Bulutsu içinde (nebulaS) kaynak yalnız kendi sistemini görür; Panoptikon / paylaşım yönü / tarama (surv) kuralı aynen.
   Kanonik çok kaynaklı yayılım: her düğümde en iyi KALAN menzil tutulur (tek "görüldü" kümesiyle erken durma yok). Dizi yoksa
   dört görüş yolu (updateVision, nativeSensorVision, explorationContext, mp-core actorVision) eski BFS'i aynen yürütür. */
/* TEKNİK-KABUL.0 B12 (kullanıcı isteği): yerel bonus +1 → +3; teknolojisiz toplam 4 hiperhat (1 + 3 + mods.sensor). Tek sabit: dört görüş
   yolu, mp-core actorVision ve aiSensorGain bunu okur. Kesişen kapsama birleşir, bonus zincirlenmez / toplanmaz. */
const SENSOR_ARRAY_BONUS = 3;
function sensorStructSeed(e,s){return !!(e&&s.built&&s.built.sensor===e.id&&(s.owner===e.id||s.owner<0)&&!cultureOff(s,'sensor'));}
function sensorRangeVision(seeds){
  const best=new Map(),q=seeds.slice();
  for(let i=0;i<q.length;i++){
    const [id,r]=q[i],s=G.sys[id];
    if(!s||best.has(id)&&best.get(id)>=r)continue;
    best.set(id,r);
    if(r>0&&!s.nebulaS)for(const n of s.lanes)if(!(best.get(n)>=r-1))q.push([n,r-1]);
  }
  return new Set(best.keys());
}
function nativeSensorVision(e){
  const visible=new Set(),depth=new Map(),q=[],range=1+(e.mods.sensor|0),arrays=[];
  for(const s of G.sys){if(s.owner===e.id)q.push([s.id,0]);if(sensorStructSeed(e,s))arrays.push(s.id);}
  for(const f of G.fleets)if(f.e===e.id && f.sys>=0 && f.ships.length)q.push([f.sys,0]);
  if(arrays.length)return sensorRangeVision(q.map(([id])=>[id,range]).concat(arrays.map(id=>[id,range+SENSOR_ARRAY_BONUS])));
  for(let i=0;i<q.length;i++){
    const [id,d]=q[i],s=G.sys[id];
    if(!s || depth.has(id)&&depth.get(id)<=d)continue;
    depth.set(id,d);visible.add(id);
    if(d<range&&!s.nebulaS)for(const n of s.lanes)q.push([n,d+1]);
  }
  return visible;
}
// A recipient may retain the chart, but may only pass on systems it mapped itself.
function nativeChartKnown(s,id){
  return s.surv.includes(id)||!!s.nativeChart?.includes(id);
}
function rememberNativeChart(s,id){
  if(!s.seen.includes(id))s.seen.push(id);
  if(!nativeChartKnown(s,id))(s.nativeChart||=[]).push(id);
}
function refreshSharedVision(mark = true){
  const p=G.p,providers=new Set([...Object.keys(p?.visionFrom||{}),...Object.keys(p?.shareVis||{})]);
  const views=new Map();
  for(const id of providers){
    const giver=G.emps[id];if(!sensorShareActive(p,giver))continue;
    const view=nativeSensorVision(giver);views.set(giver.id,view);
    if(mark)for(const sid of view)if(!G.sys[sid].seen.includes(p.id))G.sys[sid].seen.push(p.id);
  }
  G._sensorVision=views;G._shareVisSet=null;
  if(typeof DIPLO_MAP_CACHE!=='undefined')DIPLO_MAP_CACHE=null;
}
/* Last observed suitability. Never inspect hidden current colonies from draw().
   Legacy saves learn missing entries only when both surveyed and visible. */
function observePlayerHabitats(){
 if(!G.p)return;const raw=G.p.mapHabitats||{},known={};
 for(const [id,x]of Object.entries(raw))if(/^\d+$/.test(id)&&G.sys[id]&&x&&Number.isInteger(x.mask)&&x.mask>=0&&x.mask<=3&&Number.isFinite(x.at)&&x.at>=0)known[id]=x;
 for(const s of G.sys){if(!pSurv(s)||!pVis(s))continue;
  let mask=0;for(const pl of s.planets){if(pl.shattered||PLANETS[pl.t]?.k!=='hab'||habOf(G.p,pl)<35)continue;mask|=pl.col&&pl.owner>=0?2:pl.owner<0?1:0;}
  const old=known[s.id];known[s.id]=old&&old.mask===mask?old:{mask,at:G.day};
 }
 G.p.mapHabitats=known;
}
function playerHabitatMark(s){
 if(!G.p||!s||!pSeen(s)||!pSurv(s))return 0;
 const x=G.p.mapHabitats?.[s.id];return x&&Number.isInteger(x.mask)&&x.mask>=0&&x.mask<=3?x.mask:0;
}
function drawHabitatMarker(g,x,y,r,mask){
 if(mask&1){g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.closePath();g.strokeStyle='#07121b';g.lineWidth=4;g.stroke();g.strokeStyle='#92f5b2';g.lineWidth=1.6;g.stroke();}
 if(mask&2){const offset=mask&1?r*2.4:0;g.fillStyle='#6ff2e2';g.fillRect(x-r+offset,y-r,r*2,r*2);g.strokeStyle='#07121b';g.lineWidth=1.6;g.strokeRect(x-r+offset,y-r,r*2,r*2);}
}

function pSeen(s){
  if (s.seen.includes(0)) return true;
  const sv = G.p && G.p.shareVis;
  if (sv) for (const id in sv) if (sv[id] && sensorShareActive(G.p,G.emps[id]) && nativeChartKnown(s,+id)) return true;
  return false;
}
function pVis(s){
  if (G.vis && G.vis.has(s.id)) return true;
  if(G._sensorVision)for(const [id,view] of G._sensorVision)
    if(sensorShareActive(G.p,G.emps[id])&&view.has(s.id))return true;
  return false;
}
function pSurv(s){ return s.surv.includes(0); }
function sysDefense(sys, includeWild = true){
  const owner=sys.owner>=0&&G.emps[sys.owner];
  let d = owner&&owner.techs.x_shelter ? TECHS.x_shelter.e.defFlat : 0;
  if(owner&&owner.techs.d_deterrence)d+=TECHS.d_deterrence.e.defFlat;
  for (const p of sys.planets) if (p.col){
    d += (p.col.b.kale||0) * 180;
    d += (focusOf(p.col).e.defFlat || 0);
  }
  if (typeof structDefense === 'function') d += structDefense(sys);
  if (includeWild && sys.nest) d += Math.max(0, sys.nest.hp) * .25;
  if (includeWild && typeof ruinDefense === 'function') d += ruinDefense(sys);
  if (typeof planetTrait === 'function'){
    let bonus = 0;
    for (const p of sys.planets) if (p.col){
      const pt = planetTrait(p.col);
      if (pt && pt.def) bonus += pt.def;
    }
    if (bonus) d *= (1 + bonus);
  }
  if (d && sys.owner >= 0 && G.emps[sys.owner] && hasCivic(G.emps[sys.owner],'fortress')) d *= 1.5;
  return Math.round(d);
}

/* ---------- keşif / anomali ---------- */
function doSurvey(f, sys){
  const e = empOf(f);
  if (!sys.surv.includes(e.id)) sys.surv.push(e.id);
  if (sys.anom && !e.ai){
    sys.anom = false;
    /* Haritada gösterilen TÜRE uyan bir anomali seçilir — vaat
       edilen şeyle karşılaşılan şey tutarlı olsun. */
    const havuz = ANOMALIES.filter(x => !sys.anomK || x.k === sys.anomK);
    const a = (havuz.length ? havuz : ANOMALIES)[Math.floor(rnd() * (havuz.length || ANOMALIES.length))];
    UI.anomaly(a, sys, e);
  } else if (sys.anom && e.ai){
    sys.anom = false;
    /* FAZ 17: AI de gerçekten keşfeder. Türe göre farklı ödül alır,
       ve riskli seçimlerde bazen zarar görür — düz +120 değil. */
    const k = sys.anomK || 'sinyal';
    const prof = (typeof aiProfile === 'function') ? aiProfile(e) : {sci:.5, eco:.5, war:.5};
    const atak = prof.war * .5 + prof.eco * .3;      // riskli seçim eğilimi
    let odul = '';
    if (k === 'kalinti'){
      if (rnd() < .30 + atak * .35){
        e.res.min += 520; odul = 'kalıntı yağmaladı';
        if (rnd() < .30){                             // mühür kırıldı
          for (const c of e.colonies){
            const pl = G.sys[c.s].planets[c.p];
            if (pl.col) pl.col.stab = clamp(pl.col.stab - 12, 0, 100);
          }
          odul = 'kalıntıyı uyandırdı';
        }
      } else { e.res.ara += 200; odul = 'kalıntıyı inceledi'; }
    } else if (k === 'megayapi'){
      if (rnd() < .25 + atak * .30){
        e.res.min += 640; e.res.ala += 70; odul = 'megayapıyı söktü';
      } else { e.res.ara += 280; e.res.ala += 40; odul = 'megayapıyı inceledi'; }
    } else if (k === 'dogal'){
      e.res.ara += 180 + Math.round(prof.sci * 160); odul = 'olguyu ölçtü';
    } else {
      e.res.ara += 150; e.res.etk += 30; odul = 'sinyali çözdü';
      if (rnd() < .12 * (1 + atak)){                  // sinyale yanıt verdi
        for (const o of G.emps){
          if (o.dead || o.wild || o.id === e.id || !o.contact[e.id]) continue;
          o.rel[e.id] = clamp(o.rel[e.id] - 10, -100, 100);
        }
        odul = 'sinyale yanıt verdi — konumu ifşa oldu';
      }
    }
    /* Oyuncu görüyorsa haberdar olsun: galakside keşif yarışı var */
    if (typeof pSeen === 'function' && pSeen(sys))
      say(e.name + ' ' + sys.name + ' anomalisini araştırdı — ' + odul, 'sci');
  } else if (!e.ai){
    say(sys.name + ' taraması tamamlandı', 'sci');
  }
}

/* ---------- hareket & günlük döngü ---------- */
function stepFleets(dt){
  let sharedSensorsMoved=false;
  const shipmentBudget={left:8,fleets:new Map(G.fleets.map(f=>[f.id,f]))};
  const safeThreats=new Map(),exploreChecks=new Map();
  for (let i=G.fleets.length-1;i>=0;i--){
    const f = G.fleets[i];
    if (!f.ships.length){ if(!(G.fleetJournal||[]).some(r=>r.fleet===f.id))fleetLost(f,'empty-cleanup'); if(sensorShareActive(G.p,G.emps[f.e]))sharedSensorsMoved=true;G.fleets.splice(i,1); continue; }
    if (f.combat > 0) continue;

    // tarama görevi
    if (f.surv > 0){
      f.surv -= dt;
      if (f.surv <= 0){ f.surv = 0; doSurvey(f, G.sys[f.sys]); }
      continue;
    }

    if (hasShipment(f)) followRallyFleet(f,shipmentBudget);
    if (!f.ships.length) continue;
    if (!f.mv && f.path.length && !(f.jointHoldUntil>G.day)){
      const nxt = f.path[0], eMove = empOf(f), here = G.sys[f.sys];
      if(f.shipment && f.shipment.safe){
        if(!safeThreats.has(f.e))safeThreats.set(f.e,reinforcementThreats(eMove));
        const th=safeThreats.get(f.e);
        if(th.has(nxt)&&!(f.shipment.fleet!==undefined&&reinforcementPassable(eMove,th,nxt,f.rallyTo))){
          /* REINF-ROUTE.0: insan takviyesi yolda tehdit görünce aynı adımda güvenli başka rota arar; yoksa bulunduğu sistemde bekler */
          if(!eMove.ai&&f.shipment.fleet!==undefined){f.path=[];Object.assign(f.shipment,{state:'ready',attempts:0,next:0});followRallyFleet(f,shipmentBudget);continue;}
          holdShipment(f,'blocked','Bilinen düşman tehdidi — güvenli rota yok');continue;}
      }
      if(explorationEnabled(f)){
        if(!exploreChecks.has(f.e))exploreChecks.set(f.e,explorationContext(eMove));
        const reason=explorationBlock(eMove,f,nxt,exploreChecks.get(f.e),f.sys);
        if(reason){holdExploration(f,reason);continue;}
      }
      // Her yeni bacakta güncel sınır ve gerçek bağlantı doğrulanır.
      const lane = here && here.lanes.includes(nxt);
      const gate = hasUsableGate(eMove,here) && hasUsableGate(eMove,G.sys[nxt]);
      const portal = here && !gate && culturePortalUser(f) ? culturePortalLeg(f,f.sys,nxt) : null;
      if (portal && here.cr > 0) continue;   /* çatışma bölgesinden portala girilmez (elle geçişle aynı kural) */
      if (!here || !G.sys[nxt] || !pathAllowed(eMove,f,[nxt],f.sys) || (!lane && !gate && !portal)){
        if(explorationEnabled(f)){holdExploration(f,'route');continue;}
        const p = here && !hasShipment(f) && !jointReserved(f) ? findPathAllowed(eMove,f,f.sys,nxt) : null;
        /* portal bacağının çıkışı kapandıysa son hedefe başka yol aranır */
        const alt = portal && !p && here && !hasShipment(f) && !jointReserved(f) && f.path.length>1 ? findPathAllowed(eMove,f,f.sys,f.path.at(-1)) : null;
        if (alt && alt.length) f.path = alt;
        else if (p && p.length) f.path = p.concat(f.path.slice(1));
        else {
          if(hasShipment(f))holdShipment(f,'blocked',!lane&&!gate?'Hiper-yol / yıldız kapısı bağlantısı değişti':'Askerî geçiş izni kapandı');
          else f.path = [];
          if (portal && !eMove.ai) cultureNote(eMove,'culture-portal:'+f.e+':BB4:kapali:'+f.id+':'+Math.floor(G.day),cultureFleetName(f)+' portala giremedi','Çıkış sisteminin sahibinden geçiş iznin yok; filo '+here.name+' sisteminde bekliyor.');
          else if (f.e===0) say('Rota artık geçerli değil — filo mevcut sistemde bekliyor', 'war');
        }
        continue;
      }
      /* ═══════════════════════════════════════════════════════════
         FAZ 75 — İKMAL SINIRINDA DUR
         Bilim ve inşaat gemileri keşfe çıkarken hattın dışına
         taşıp yıpranmayla kendilerini yok ediyorlardı. Artık
         SIÇRAMADAN ÖNCE bakılıyor: bir sonraki sistemde ikmal
         tamamen kopacaksa gemi durur, rotasını iptal eder ve
         oyuncuya haber verir.

         ÖLÇÜM DÜZELTMESİ: ilk eşiği %1 koymuştum ama fleetSupply
         asla SUPPLY_FLOOR'un (%40) altına inmiyor — eşik HİÇ
         tetiklenmiyordu ve gemi yine yıpranıp ölüyordu. Gerçek
         "ikmal tamamen kopuk" durumu TABANA ÇAKILMAKTIR.
         Eşik SUPPLY_FLOOR + küçük pay olarak düzeltildi.
         Savaş filoları ve kriz tarafları muaf: onlar zaten
         bilerek düşman toprağına giriyor. */
      /* ═══ FAZ 76 DÜZELTMESİ ═══
         Faz 75'te kural TÜM silahsız filolara uygulanıyordu ve
         KOLONİ/İNŞAAT gemilerini de durduruyordu. Ölçümde bir
         koloni gemisi hedefine varamadan sys 31'de takıldı —
         bu, uzak gezegenlere yerleşmeyi ve sınır genişletmeyi
         imkânsız kılıyordu.

         Oysa o gemilerin GÖREVİ zaten hattın ötesine geçmektir:
         yerleştikleri an orası ikmal noktası olur. Kural artık
         yalnız BİLİM gemilerine uygulanıyor — onların keşif
         gezisi hattı ilerletmez, yalnız yıpranır. */
      const eSup = empOf(f);
      const sivilKesif = !isArmed(f) && fleetHasRole(f, 'bilim') &&
                         !f.ships.some(sh => sh.c === 'kol' || sh.c === 'ins');
      if (eSup && !eSup.wild && !eSup.crisisSide && !f.combat &&
          typeof fleetSupply === 'function' && sivilKesif && !f.joinFleet){
        const sonra = fleetSupply(eSup, {sys: nxt, ships: f.ships, e: f.e});
        const taban = (typeof SUPPLY_FLOOR !== 'undefined') ? SUPPLY_FLOOR : .40;
        if (sonra <= taban + .015){
          f.path = [];
          f.stalled = true;
          if (!eSup.ai && !f._stallSaid){
            f._stallSaid = true;
            say('⚓ ' + (f.name || 'Filo') + ' ikmal sınırına ulaştı ve durdu — ' +
                G.sys[nxt].name + ' hattın tamamen dışında', 'war');
          }
          continue;
        }
        if (f.stalled){ delete f.stalled; delete f._stallSaid; }
      }
      f.mv = {from:f.sys, to:nxt, t:0};
      if (gate) f.mv.gate = true;
      if (portal) f.mv.portal = portal.id;
    }
    if (f.mv){
      const oldSensorSys=f.sys;
      const a = G.sys[f.mv.from], b = G.sys[f.mv.to];
      // Kapı kenarının yol bulmadaki 0.1 maliyeti hareket için de geçerli.
      const len = f.mv.gate ? .1 : Math.max(.1,dist(a,b));
      f.mv.t += f.mv.warp ? dt/f.mv.warp : f.mv.portal ? dt : fleetSpeed(f)*dt/len;   /* BB0: sabit süreli hat dışı bacak */
      if (f.mv.t >= 1){
        if (f.mv.warp && cultureWarpLand(f)) continue;
        f.sys = f.mv.to;
        f.x = b.x; f.y = b.y;
        f.mv = null;
        if(sensorShareActive(G.p,G.emps[f.e]))sharedSensorsMoved=true;
        if (f.path[0] === f.sys) f.path.shift();
        followRallyFleet(f,shipmentBudget);
        if (!f.path.length && f.joinFleet===undefined && f.rallyTo===f.sys) delete f.rallyTo;
        if (!f.ships.length) continue;
        arrive(f, G.sys[f.sys]);
      } else {
        const at = f.mv.portal ? 0 : f.mv.t;   /* BB4: portaldaki filo haritada yol almaz; 1 gün sonra çıkıştadır */
        f.x = lerp(a.x,b.x,at); f.y = lerp(a.y,b.y,at);
        f.sys = -1;
        if(oldSensorSys>=0&&sensorShareActive(G.p,G.emps[f.e]))sharedSensorsMoved=true;
      }
    } else if (f.sys >= 0){
      f.x = G.sys[f.sys].x; f.y = G.sys[f.sys].y;
    }
  }
  if(sharedSensorsMoved)refreshSharedVision();
}

/* 94B: ortak keşif planlayıcısı. Rezervasyonlar canlı filolardan türetilir;
   ayrı bir kayıt tablosu, RNG veya ücretsiz keşif yoktur. */
function scienceExplorer(f){
  return f && f.ships.length && fleetHasRole(f,'bilim') &&
    !f.ships.some(s=>s.c==='kol'||s.c==='ins') && !hasShipment(f);
}
function explorationEnabled(f){
  const e=empOf(f);
  return scienceExplorer(f) && e && !e.dead && !e.wild && !e.crisisSide &&
    (f.auto===true || (e.ai && f.auto===undefined));
}
function cancelExploration(f){
  if(!f)return;
  delete f.explore;
  if(fleetHasRole(f,'bilim'))f.auto=false;
}
function explorationContext(e){
  const claims=borderClaimRows();
  const known=new Set(),visible=new Set(),blocked=reinforcementThreats(e,claims),pirates=new Set();
  // Aynı sensör menzili; görülmeyen düşman filoları veya yuvalar okunmaz.
  const q=[],arrays=[];
  for(const s of G.sys){if(s.owner===e.id)q.push([s.id,0]);if(sensorStructSeed(e,s))arrays.push(s.id);}
  for(const f of G.fleets)if(f.e===e.id&&f.sys>=0&&f.ships.length)q.push([f.sys,0]);
  if(hasCivic(e,'panopt'))for(const s of G.sys)q.push([s.id,0]);
  const depth=new Map(),range=1+(e.mods.sensor|0);
  if(arrays.length)for(const id of sensorRangeVision(q.map(([id])=>[id,range]).concat(arrays.map(id=>[id,range+SENSOR_ARRAY_BONUS]))))visible.add(id);   /* B4 / B12 */
  else for(let i=0;i<q.length;i++){
    const [id,d]=q[i],s=G.sys[id];
    if(!s || depth.has(id)&&depth.get(id)<=d)continue;
    depth.set(id,d);visible.add(id);
    if(d<range&&!s.nebulaS)for(const n of s.lanes)q.push([n,d+1]);
  }
  for(const s of G.sys){
    if((e.id===0?pSeen(s):s.seen.includes(e.id)) || visible.has(s.id) || e.id===0&&pVis(s))known.add(s.id);
  }
  for(const id of known){const s=G.sys[id];
    if(s.nest||s.ruin){blocked.add(id);pirates.add(id);}
    const owner=s.owner>=0?s.owner:claimOf(s,claims);
    if(owner>=0&&owner!==e.id&&hostile(e.id,owner))blocked.add(id);
  }
  for(const f of G.fleets)if(f.e!==e.id&&f.sys>=0&&visible.has(f.sys)&&f.ships.length&&isArmed(f)&&hostile(e.id,f.e))blocked.add(f.sys);
  // Bilinen düğümün komşusu keşif sınırıdır; gizli düğümler üzerinden
  // kestirme veya bilinmeyen yıldız kapısı zinciri kullanılmaz.
  const frontier=new Set(known);
  for(const id of known)for(const n of G.sys[id].lanes)frontier.add(n);
  const gates=[...known].filter(id=>hasUsableGate(e,G.sys[id]));
  return {known,visible,frontier,blocked,pirates,gates,supply:new Map(),supplyNodes:new Map()};
}
/* One observer contract for remote humans; native providers never relay third-party vision. */
function humanVisionContext(e, rememberNative=false){
  const ctx=explorationContext(e);
  if(rememberNative&&!hasCivic(e,'panopt'))for(const id of ctx.visible)rememberNativeChart(G.sys[id],e.id);
  for(const id of new Set([...Object.keys(e.visionFrom||{}),...Object.keys(e.shareVis||{})])){
    const giver=G.emps[id];if(!sensorShareActive(e,giver))continue;
    for(const sid of nativeSensorVision(giver)){ctx.visible.add(sid);ctx.known.add(sid);}
    if(e.shareVis?.[id])for(const sys of G.sys)if(nativeChartKnown(sys,+id))ctx.known.add(sys.id);
  }
  return ctx;
}
function humanMapKnowledge(e,ctx){
  const habitats={...(e.mapHabitats||{})},owners={...(e.mapOwners||{})};
  for(const id of ctx.visible){const s=G.sys[id];owners[id]=s.owner;
    if(!s.surv.includes(e.id))continue;let mask=0;
    for(const p of s.planets)if(!p.shattered&&PLANETS[p.t]?.k==='hab'&&habOf(e,p)>=35)mask|=p.col&&p.owner>=0?2:p.owner<0&&canColonize(e,s,p)?1:0;
    const old=habitats[id];habitats[id]=old?.mask===mask?old:{mask,at:G.day};
  }
  return {habitats,owners};
}
function explorationBlock(e,f,id,ctx,from){
  if(!G.sys[id]||!ctx.frontier.has(id))return 'route';
  if(ctx.blocked.has(id))return ctx.pirates.has(id)?'pirate':'threat';
  if(from!==undefined && !pathAllowed(e,f,[id],from))return 'route';
  if(!isArmed(f)){
    if(!ctx.supply.has(id))ctx.supply.set(id,fleetSupply(e,{sys:id,ships:f.ships,e:f.e},ctx.supplyNodes));
    if(ctx.supply.get(id)<=SUPPLY_FLOOR+.015)return 'supply';
  }
  return '';
}
function explorationGraph(e,f,ctx){
  const from=f.mv?f.mv.to:f.sys,n=G.sys.length,ends=culturePortalUser(f)?culturePortalEnds():null;
  const cost=Array(n).fill(Infinity),prev=Array(n).fill(-1),done=new Set(),reasons=new Set();
  if(!G.sys[from])return {cost,prev,from,reasons};
  cost[from]=0;
  for(let k=0;k<n;k++){
    let u=-1,best=Infinity;
    for(const id of ctx.frontier)if(!done.has(id)&&cost[id]<best){u=id;best=cost[id];}
    if(u<0)break;done.add(u);
    const s=G.sys[u],gate=ctx.gates.includes(u),edges=gate?[...new Set(s.lanes.concat(ctx.gates))]:s.lanes;
    // Gizli çevre özellikleri ETA hesabına da sızmaz.
    const probe={...f,sys:ctx.known.has(u)?u:-1,mv:null};
    const speed=Math.max(.001,fleetSpeed(probe));
    for(const v of edges){
      if(v===u||done.has(v))continue;
      const reason=explorationBlock(e,f,v,ctx,u);
      if(reason){reasons.add(reason);continue;}
      const jump=gate&&ctx.gates.includes(v);
      const supply=ctx.supply.get(v)||1;
      const distance=jump?.1:Math.max(.1,dist(s,G.sys[v]));
      /* C5: röleli bacakta aynı yoklamanın bacak hızı (bilinen uçlar; rölesiz bacakta eski hız). */
      const legSpeed=!jump&&ctx.known.has(u)&&ctx.known.has(v)&&relayLegBonus(empOf(f),u,v,false)?Math.max(.001,fleetSpeed(probe,{from:u,to:v,gate:false})):speed;
      const value=best+distance/legSpeed*(1+(1-supply)*2);
      if(value<cost[v]){cost[v]=value;prev[v]=u;}
    }
    if(ends)for(const v of ends.get(u)||[]){
      if(done.has(v))continue;
      const reason=explorationBlock(e,f,v,ctx,u);if(reason){reasons.add(reason);continue;}
      const value=best+1+(1-(ctx.supply.get(v)||1))*2;if(value<cost[v]){cost[v]=value;prev[v]=u;}
    }
  }
  return {cost,prev,from,reasons};
}
function explorationPath(graph,to){
  if(!Number.isFinite(graph.cost[to]))return null;
  const p=[];let u=to;
  while(u!==graph.from){if(u<0||p.length>graph.prev.length)return null;p.unshift(u);u=graph.prev[u];}
  return p;
}
function explorationRoute(e,f,sys){
  return explorationPath(explorationGraph(e,f,explorationContext(e)),sys.id);
}
function explorationReservations(e){
  const taken=new Map();
  // Manuel görev önce gelir; eşit otomatik görevlerde düşük filo kimliği kazanır.
  const fleets=G.fleets.filter(f=>f.e===e.id&&scienceExplorer(f)).sort((a,b)=>Number(explorationEnabled(a))-Number(explorationEnabled(b))||a.id-b.id);
  for(const f of fleets){
    const ids=[];
    if(f.surv>0&&f.sys>=0)ids.push(f.sys);
    const id=f.explore&&explorationEnabled(f)?f.explore.target:(f.path.length?f.path[f.path.length-1]:f.mv?f.mv.to:-1);
    if(Number.isInteger(id))ids.push(id);
    for(const sid of ids)if(G.sys[sid]&&!G.sys[sid].surv.includes(e.id)&&!taken.has(sid))taken.set(sid,f.id);
  }
  return taken;
}
function holdExploration(f,reason){
  f.path=f.mv?[f.mv.to]:[];
  f.explore={target:null,status:reason,next:G.day+5,review:G.day+12};
}
function explorationWaitKey(e,ctx){
  const owned=G.sys.filter(s=>s.owner===e.id).map(s=>s.id+':'+Object.keys(s.built||{}).join(',')).join('|');
  return [...ctx.known].join(',')+'/'+[...ctx.blocked].join(',')+'/'+G.sys.filter(s=>s.surv.includes(e.id)).map(s=>s.id).join(',')+'/'+owned+'/'+Object.keys(e.techs||{}).length+'/'+Object.keys(e.ally||{}).filter(k=>e.ally[k]).join(',');
}
/* SON-DÜZELTME-SAVE0 P1: adım sonu (oyuncu komutları ve kayıt adımlar arasında) görüş yükleme ile aynı; AI turunun içindeki çağrı (onlyEmpire) dokunmaz. */
function autoExploreTick(onlyEmpire){
  const r=autoExploreTick0(onlyEmpire);
  if(onlyEmpire===undefined)visionSync();
  return r;
}
function autoExploreTick0(onlyEmpire){
  const contexts=new Map(),reservations=new Map();
  const fleets=G.fleets.filter(explorationEnabled).sort((a,b)=>a.id-b.id);
  for(const f of fleets){
    if(onlyEmpire!==undefined&&f.e!==onlyEmpire)continue;
    if(f.combat||f.surv>0||f.ord)continue;
    const state=f.explore;
    if(state&&Number.isFinite(state.next)&&state.next>G.day&&state.next<=G.day+5)continue;
    const e=empOf(f);
    if(!contexts.has(e.id))contexts.set(e.id,explorationContext(e));
    if(!reservations.has(e.id))reservations.set(e.id,explorationReservations(e));
    const ctx=contexts.get(e.id),taken=reservations.get(e.id);
    const waitKey=state&&state.target===null&&!Number.isInteger(state.home)?explorationWaitKey(e,ctx):null;
    if(waitKey&&state.waitKey===waitKey&&state.retry>G.day){state.next=G.day+5;continue;}

    // Eski kaydın açık manuel rotasını ele geçirme. AI eski otomatik
    // rotası ilk varıştan sonra ortak planlayıcıya katılır.
    if(!state&&(f.path.length||f.mv))continue;
    const from=f.mv?f.mv.to:f.sys;
    if(!G.sys[from])continue;
    const returning=state&&Number.isInteger(state.home);
    const target=state&&(returning?state.home:state.target);
    let valid=Number.isInteger(target)&&G.sys[target]&&(returning?from!==target:!G.sys[target].surv.includes(e.id)&&taken.get(target)===f.id);
    let last=from;
    if(valid){
      if(explorationBlock(e,f,target,ctx))valid=false;
      for(const id of f.path){
        if(f.mv&&id===f.mv.to)continue;
        const connected=G.sys[last].lanes.includes(id)||ctx.gates.includes(last)&&ctx.gates.includes(id);
        if(!connected||explorationBlock(e,f,id,ctx,last)){valid=false;break;}last=id;
      }
      if(last!==target)valid=false;
    }
    // Rota güvenliği yarım günde, daha iyi hedef yalnız düğümde/12 günde.
    if(valid&&(f.mv||G.day<(state.review||0))){state.next=G.day+.5;continue;}
    if(Number.isInteger(target)&&taken.get(target)===f.id)taken.delete(target);
    const graph=explorationGraph(e,f,ctx);
    let best=null;
    for(const id of ctx.frontier){
      const s=G.sys[id];
      if(s.surv.includes(e.id)||taken.has(id)||explorationBlock(e,f,id,ctx)||!Number.isFinite(graph.cost[id]))continue;
      const nearby=s.lanes.filter(n=>ctx.known.has(n)&&!G.sys[n].surv.includes(e.id)&&!taken.has(n)).length;
      const score=graph.cost[id]/(1+Math.min(3,nearby)*.06);
      if(!best||score<best.score||score===best.score&&id<best.id)best={id,score};
    }
    if(valid&&best&&best.id!==target&&best.score>=graph.cost[target]*.7)best={id:target,score:graph.cost[target]};
    if(best){
      f.path=(f.mv?[f.mv.to]:[]).concat(explorationPath(graph,best.id));
      f.explore={target:best.id,status:'travel',next:G.day+.5,review:G.day+12};
      f.auto=true;taken.set(best.id,f.id);delete f.stalled;delete f._stallSaid;
      if(best.id===f.sys&&!f.mv)arrive(f,G.sys[best.id]);
    }else{
      const pending=G.sys.some(s=>!s.surv.includes(e.id));
      const reason=!pending?'complete':graph.reasons.has('pirate')?'pirate':graph.reasons.has('threat')?'threat':graph.reasons.has('supply')?'supply':'route';
      // Hattın dışında aylarca boş bekleyip yıpranma: güvenli, bilinen
      // tam ikmal düğümüne dön. İkmal/onarım kuralları aynen uygulanır.
      let home=-1;
      if(fleetSupply(e,{sys:from,ships:f.ships,e:f.e})<.999){
        for(const id of ctx.known)if(id!==from&&Number.isFinite(graph.cost[id])&&
          !explorationBlock(e,f,id,ctx)&&fleetSupply(e,{sys:id,ships:f.ships,e:f.e},ctx.supplyNodes)>=.999&&
          (home<0||graph.cost[id]<graph.cost[home]))home=id;
      }
      if(home>=0){
        f.path=(f.mv?[f.mv.to]:[]).concat(explorationPath(graph,home));
        f.explore={target:null,home,status:'resupply',next:G.day+.5,review:G.day+12};
      }else{
        holdExploration(f,reason);
        const key=explorationWaitKey(e,ctx),same=state&&state.waitKey===key;
        f.explore.waitKey=key;f.explore.backoff=same?Math.min(30,(state.backoff||5)*2):5;
        f.explore.retry=G.day+f.explore.backoff;
      }
    }
  }
}
function restoreExploration(){
  for(const f of G.fleets){
    if(!explorationEnabled(f)){delete f.explore;continue;}
    if(!f.explore)continue;
    const s=f.explore;
    if(typeof s!=='object'||!Number.isFinite(s.next)||s.next>G.day+5||!Number.isFinite(s.review)||s.review>G.day+12||
      s.target!==null&&(!Number.isInteger(s.target)||!G.sys[s.target]||G.sys[s.target].surv.includes(f.e))){
      holdExploration(f,'route');f.explore.next=G.day;
    }
  }
}

function arrive(f, sys){
  const e = empOf(f);
  rememberNativeChart(sys,e.id);
  // ilk temas
  for (const o of G.emps){
    if (o.id === e.id || o.dead) continue;
    const there = sys.owner === o.id || G.fleets.some(x=>x.e===o.id && x.sys===sys.id);
    if (there && !e.contact[o.id]){
      e.contact[o.id] = true; o.contact[e.id] = true;
      /* ═══ FAZ 77B: PANOPTİKON BEDELİ ═══
         Her şeyi gören devlete kimse güvenmez. Tanışma anında
         ilişki dibe çakılır — bu kalıcı bir damgadır. */
      if (hasCivic(e, 'panopt')){
        o.rel[e.id] = -100;
        if (typeof remember === 'function') remember(o, e.id, 'komplo');
        if (!e.ai) say('👁 ' + o.name + ' seni gözetleyici biliyor — ilişki dipte', 'war');
      }
      if (hasCivic(o, 'panopt')){
        e.rel[o.id] = -100;
        if (typeof remember === 'function') remember(e, o.id, 'komplo');
      }
      if (!e.ai && !hasCivic(e,'panopt')) say('İlk temas: ' + o.name, 'sci');
    }
  }
  if (f.path.length) return;
  // görev tamamlama
  if (f.ord && f.ord.t === 'kol' && f.ord.s === sys.id){
    const pl = sys.planets[f.ord.p];
    if (pl && canColonize(e, sys, pl)){
      if(e.ai&&!aiColonyReady(e,sys,pl,{excludeFleet:f}))return;
      doColonize(e, sys, pl);
      delete pl.colonyClaim;                    // FAZ 76: kilit çözüldü
      /* FAZ 77E: yalnız BİR koloni gemisi harcanır (bkz. ui.js) */
      const kIx2 = f.ships.findIndex(sh => sh.c === 'kol');
      if (kIx2 >= 0){if(f.ships.length===1)fleetLost(f,'colonization');f.ships.splice(kIx2, 1);}
      if (!f.ships.length){ G.fleets = G.fleets.filter(x=>x!==f); return; }
    } else {
      /* ═══ FAZ 76: BUHARLAŞMA ONARIMI ═══
         Hedef elden gitmişse gemi YOK OLMAZ — emri düşer, yerinde
         bekler ve oyuncuya haber verilir. */
      if (pl && pl.colonyClaim === f.id) delete pl.colonyClaim;
      if (!e.ai && f.ships.some(sh => sh.c === 'kol'))
        say('🚀 ' + (f.name || 'Koloni gemisi') + ' yerleşemedi — ' +
            (pl && pl.col ? 'orası artık dolu' : 'şartlar değişti') +
            '. Gemi ' + sys.name + ' yörüngesinde bekliyor.', 'war');
    }
    f.ord = null;
  }
  /* ═══ FAZ 77C: SİNYAL AVCISI TAM BAĞLANTI ═══
     Tarama süresi −%45 (29 → 16 gün). Anomali bulma şansı da
     ayrıca artıyor (anomChance). */
  if(explorationEnabled(f)){
    const owner=explorationReservations(e).get(sys.id);
    if(owner!==undefined&&owner!==f.id || explorationBlock(e,f,sys.id,explorationContext(e)))return;
  }
  if (fleetHasRole(f,'bilim') && !sys.surv.includes(e.id))
    f.surv = Math.round(SCAN_BASE * (hasCivic(e,'scan') ? (1 - SCAN_HUNTER) : 1));
}

/* 88A.1: üretim sonucu yalnız gerçekten başlayan sevki ilan eder. */
function dispatchBuiltFleet(e,f,delivery){
  f.shipment={...(delivery.fleet!==undefined?{fleet:delivery.fleet}:{sys:delivery.sys}),...(delivery.safe===true?{safe:true}:{}),origin:f.sys,state:'ready',attempts:0,next:0};
  if(delivery.fleet!==undefined)f.joinFleet=delivery.fleet;
  followRallyFleet(f);
  if(!f.ships.length)return 'ana filoya katıldı';
  if(!f.shipment)return 'toplanma noktasında';
  if(f.path.length)return 'toplanma noktasına sevk';
  return shipmentStatus(f)+' — tersanede bekliyor';
}

function dailyTick(dt){
  visionSync();   /* SON-DÜZELTME-SAVE0 P1 */
  warLedgerSync();
  settlementTick();
  jointTick();
  if(typeof RemoteConstruction!=='undefined')runModule95E('inşaat',()=>RemoteConstruction.tick());
  if(typeof DiplomaticInbox!=='undefined')runModule95E('gelen kutusu',()=>DiplomaticInbox.sync());
  stepFleets(dt);
  if(typeof Commerce!=='undefined')Commerce.tick(dt);
  // tersane kuyrukları
  for (const sys of G.sys){
    if (!sys.queue.length) continue;
    // her tersane ayrı bir gemi üzerinde çalışır
    const active = activeShipQueue(sys);
    for (const qi of active) sys.queue[qi].left -= dt;
    const doneIdx = [];
    for (const qi of active)
      if (sys.queue[qi].left <= 0) doneIdx.push(qi);
    for (let d = doneIdx.length - 1; d >= 0; d--){
      const q = sys.queue[doneIdx[d]];
      sys.queue.splice(doneIdx[d], 1);
      if (q.fed !== undefined){ if (typeof fedShipComplete === 'function') fedShipComplete(sys, q); continue; }   // BETA-FED-FLEET.0: federal sipariş
      const e = G.emps[q.e];
      if (e && !e.dead && shipyardOwner(sys)===e.id){
        const grp = c => SHIPS[c].rol === 'sav' ? 'sav' : SHIPS[c].rol;
        let host = (SHIPS[q.cls].rol==='bilim'||q.cls==='ins'&&e.ai)?null:G.fleets.find(f => f.e===e.id && f.sys===sys.id && !f.combat && f.ships.length &&
          !hasShipment(f) && !f.composition && !f.path.length && grp(f.ships[0].c) === grp(q.cls) && f.ships.length < 24);
        // 88A.1: özel sipariş hedefi genel tersane tercihinden bağımsızdır.
        const ral = Object.prototype.hasOwnProperty.call(q,'delivery')
          ? q.delivery : (sys.rally && sys.rally[e.id]);
        const askeri = SHIPS[q.cls] && (SHIPS[q.cls].dmg > 0 || SHIPS[q.cls].rol === 'ordu');
        let sonuc = '';
        if (ral && askeri){
          const nf = newFleet(e,sys.id,[{c:q.cls}]);
          sonuc = dispatchBuiltFleet(e,nf,ral);
        } else if (host && !host.mv) host.ships.push({c:q.cls,h:1});
        else {
          const nf = newFleet(e,sys.id,[{c:q.cls}]);
          if (SHIPS[q.cls].rol === 'bilim') nf.auto=true;
        }
        if (q.cls === 'ins' && !e.ai) e.insReady = true;   // BETA-RIVAL-BLOCS.0: ilk inşaat gemisi → koloni panelinde uzay yapıları
        if (!e.ai) say(SHIPS[q.cls].n + ' hazır — ' + sys.name +
          (sonuc ? ' · '+sonuc : ''));
      }
    }
  }
  // Çatışma turu render karesine değil, Save8'deki dünya gününe bağlıdır.
  if(dt>0&&Math.floor(G.day+1e-9)>Math.floor(G.day-dt+1e-9)){
    combatTick(dt);
    if(G.fleets.some(f=>f.defenseOrder?.active))fleetDefenseTick();
  }
  fleetAutoReinforceTick();
  cultureTick(dt);   /* KÜLTÜR-V3-ÇEKİRDEK: biten benimseme ve yerinde işler */
}

/* ---------- TİCARET SAVAŞI ----------
   Rota üzerindeki düşman veya korsan filoları kervan yağmalar:
   rota bir süre kapanır, yağmalayan ganimet alır. */
// BETA-SETUP.0: repair only explicit OFF saves produced by the old setup bug.
// Keep empire IDs, ruin defenders, monsters, crisis fleets and ordinary war raids.
function repairDisabledPirates(){
  if(G.cfg.pirates!==false)return;
  for(const s of G.sys){delete s.nest;delete s.nestPow;}
  G.nests=[];
  if(G.upheaval?.k==='korsanCagi')G.upheaval=null;
  if(validWildId(G.wildId)!==null){for(const f of G.fleets)if(f.e===G.wildId&&!f.monster)fleetLost(f,'rule','Korsan KAPALI temizliği');G.fleets=G.fleets.filter(f=>f.e!==G.wildId||f.monster);}
}
function raidTick(){
  G.raids=G.raids||{};
  for(const k in G.raids)if(G.raids[k]<=G.day)delete G.raids[k];
  if(typeof Commerce!=='undefined')Commerce.raidTick();
}

/* ---------- muharebe ---------- */
/* görünür çatışma sayısı — arayüz uyarısı için */
function battleCount(){
  let n = 0;
  for (const s of G.sys) if (s.cr > 0 && s.seen.includes(0)) n++;
  return n;
}
function hostile(a, b){
  if (a === b) return false;
  const ea = G.emps[a], eb = G.emps[b];
  if (!ea || !eb || ea.dead || eb.dead) return false;
  // 91C: korsan/canavar çatışması diplomatik savaş ilanı gerektirmez.
  // Bayrakları değiştirmeyiz: antlaşma, Konsey ve savaş hafızası ayrı kalır.
  return !!(ea.wild || eb.wild || (ea.war && ea.war[b]));
}
function combatTick(dt){
  const bySys = {};
  for (const f of G.fleets){
    if (f.sys < 0) continue;
    (bySys[f.sys] = bySys[f.sys] || []).push(f);
  }
  let dirty = false;
  for (const sid in bySys){
    const sys = G.sys[sid], list = bySys[sid];
    const emps = [...new Set(list.map(f=>f.e))];
    let A = null, B = null;
    outer:
    for (const a of emps) for (const b of emps) if (hostile(a,b)){ A=a; B=b; break outer; }
    // sistem savunması
    const def = sysDefense(sys);
    if (A === null && sys.owner >= 0 && def>0){
      for (const a of emps) if (hostile(a, sys.owner)){ A = a; B = sys.owner; break; }
    }
    // kayıp uygarlık kalıntısı: silahlı filo girince uyanır ve savaşır
    if (A === null && sys.ruin && sys.ruin.hp > 0 && G.wildId !== undefined){
      for (const a of emps){
        if (a === G.wildId) continue;
        if (!list.some(f => f.e === a && isArmed(f))) continue;
        sys.ruin.awake = true;
        A = a; B = G.wildId;
        break;
      }
    }
    // korsan yuvası: sahipsiz sistemde bile kuşatılabilir
    if (A === null && sys.nest && sys.nest.hp > 0 && G.wildId !== undefined){
      for (const a of emps){
        if (a === G.wildId) continue;
        if (!hostile(a, G.wildId)) continue;
        if (!list.some(f => f.e === a && isArmed(f))) continue;
        A = a; B = G.wildId;
        break;
      }
    }
    if (A === null) {
      delete sys._battleExchanges;
      list.forEach(f=>f.combat=0); sys.cr = 0;
      if (sys.battleReport && !sys.battleReport.done){
        sys.battleReport.done=true; sys.battleReport.winner=null;
        sys.battleReport.ended=G.day;
      }
      continue;
    }

    const exchanges=jointBattlePairs(A,B,list);
    const band=sys.cr||3;
    if(exchanges){
      const participating = new Set();
      sys._battleExchanges = {day:G.day,reports:[]};
      sys.cr=band;
      for(const x of exchanges){
        x.fa=list.filter(f=>f.e===x.a&&f.ships.length);x.fb=list.filter(f=>f.e===x.b&&f.ships.length);
      }
      for(const x of exchanges){
        const fa=x.fa.filter(f=>f.ships.length),fb=x.fb.filter(f=>f.ships.length);
        if(!fa.length&&!orbitDefenseAlive(sys,x.a)||!fb.length&&!orbitDefenseAlive(sys,x.b))continue;
        fa.concat(fb).forEach(f=>{participating.add(f);f.combat=2;f.mv=null;});
        battleRound(sys,x.a,fa,x.b,fb,sysDefense(sys),band,x);
      }
      for(const f of list)if(!participating.has(f))f.combat=0;
    }else{
      delete sys._battleExchanges;
      if(!sys.cr)sys.cr=3;
      const fa = list.filter(f=>f.e===A), fb = list.filter(f=>f.e===B);
      for(const f of list)if(f.e!==A&&f.e!==B)f.combat=0;
      fa.concat(fb).forEach(f=>{ f.combat = 2; f.mv = null; });
      battleRound(sys, A, fa, B, fb, def, band);
    }
    if (sys.cr > 1) sys.cr -= 1;
    dirty = true;
  }
  if (dirty) G.fleets = G.fleets.filter(f => f.ships.length);
}

/* band: o turdaki muharebe mesafesi (3 uzak → 1 yakın).
   Sadece menzili banda yeten gemiler ateş eder; gövde/kalkan hep sayılır. */
function sideStats(e, fleets, enemy, band){
  let dmg=0, hull=0, sh=0, strength=0, n=0, ready=0, supTotal=0, supShips=0;
  for (const f of fleets){
    const st = STANCE[f.stance] || STANCE.agresif;
    /* ═══ FAZ 54: TEDARİK HATTI MUHAREBEYE BAĞLANDI ═══
       fleetSupply() yıpranmada ve arayüzde kullanılıyordu ama
       MUHAREBE GÜCÜNE hiç girmiyordu — uzaktaki filo tam güçle
       dövüşüyordu. Artık hem hasar hem savunma tedarikle çarpılır.
       Kalkanlar daha sert etkilenir (yedek parça ve enerji hattı
       kopunca ilk düşen onlardır). */
    const sup = (typeof fleetSupply === 'function' && !e.wild && !e.crisisSide)
      ? fleetSupply(e, f) : 1;
    f.supply = sup;
    const supSh = sup < 1 ? Math.max(.30, sup * .85) : 1;
    supTotal += sup * f.ships.length;
    supShips += f.ships.length;
    for (const s of f.ships){
      const d = SHIPS[s.c];
      const rg = d.rng || 0;
      if (d.dmg > 0 && rg >= (band||1)){
        dmg += d.dmg * (1 + e.mods.dmgMul + (enemy?enemy.mods.eDmgMul:0)) * st.dmg * sup;
        ready++;
      }
      hull += d.hull*(1+e.mods.hullMul)*s.h;
      sh += d.sh*(1+e.mods.shMul+(enemy?enemy.mods.eShMul:0)) * supSh;
      strength += d.hull+d.sh;
      n++;
    }
  }
  dmg*=combatIdentityMul(e);
  return {dmg:Math.max(0,dmg), hull, sh:Math.max(0,sh), strength, n, ready,
          supply:supShips ? supTotal/supShips : 1};
}
/* filonun aldığı hasar duruşuna göre ölçeklenir */
function sideTakeMul(fleets){
  if (!fleets.length) return 1;
  let t = 0, c = 0;
  for (const f of fleets){
    const st = STANCE[f.stance] || STANCE.agresif;
    t += st.take * (f.warpT>G.day ? 1.25 : 1) * f.ships.length; c += f.ships.length;   /* BB0: inişten sonra 12 gün etkin dayanıklılık −%20 */
  }
  return c ? t/c : 1;
}

function orbitalShieldBudget(sys, owner){
  return sys?.owner===owner&&sys.orbitalShieldOn&&sys.built?.yorunge_kalkani===owner
    ? Math.max(0,G.emps[owner].res.ene||0) : 0;
}
function orbitalShieldAbsorption(incoming,hull,energy){
  // Uygulanabilir ham darbe gövdeyi ve emilimi karşılar, hedefi aşan kısmı harcamaz.
  return Math.min(energy,incoming*.30,hull*(.30/.70));
}
function orbitalShieldPay(sys, owner, absorbed){
  if(!(absorbed>0))return;
  G.emps[owner].res.ene=Math.max(0,G.emps[owner].res.ene-absorbed);
  if(typeof EconomyLedger!=='undefined')EconomyLedger.sync('Yörünge kalkanı hasar emilimi','defense',{system:sys.id});
}
function setOrbitalShield(e,sys,on){
  if(typeof on!=='boolean'||!e||e.dead||!sys||sys.owner!==e.id||sys.built?.yorunge_kalkani!==e.id)return false;
  if(on)sys.orbitalShieldOn=true;else delete sys.orbitalShieldOn;
  return true;
}
function applyDamage(victim, fleets, amount, attacker,sys){
  const targets = [];
  for (const f of fleets) for (let i=0;i<f.ships.length;i++) targets.push({f, i});
  if (!targets.length) return {killed:0,damage:0,lossValue:0,armedLossValue:0};
  const before=new Map(fleets.filter(f=>f.ships.length&&f.ships.reduce((n,s)=>n+maxHull(s.c,victim)*s.h,0)<=amount).map(f=>[f,{...f,ships:f.ships.map(s=>({...s}))}]));
  let killed=0,lossValue=0,armedLossValue=0;
  // öncelik: silahlı gemiler
  targets.sort((a,b)=> (SHIPS[b.f.ships[b.i].c].dmg||0) - (SHIPS[a.f.ships[a.i].c].dmg||0));
  let left = amount, guard = 0, absorbed = 0;
  const energy=orbitalShieldBudget(sys,victim.id);
  while (left > 0 && targets.length && guard++ < 500){
    const t = targets[Math.floor(rnd()*Math.min(4,targets.length))];
    const s = t.f.ships[t.i];
    if (!s){ targets.splice(targets.indexOf(t),1); continue; }
    const mh = maxHull(s.c, victim);
    const hull=mh*s.h;
    const blocked=energy>absorbed&&t.f.e===victim.id?orbitalShieldAbsorption(left,hull,energy-absorbed):0;
    const take = Math.min(left-blocked,hull);
    s.h -= take/mh; left=Math.max(0,left-take-blocked); absorbed+=blocked;
    if(s.h<=.001){
      s.dead=true;killed++;
      const ship=SHIPS[s.c],value=ship.hull+ship.sh;
      lossValue+=value;if(ship.dmg>0)armedLossValue+=value;
      targets.splice(targets.indexOf(t),1);
    }
  }
  orbitalShieldPay(sys,victim.id,absorbed);
  /* ═══ FAZ 77B: ENKAZ MÜHENDİSLİĞİ ═══
     Yok edilen düşman gemilerinin alaşım maliyetinin %15'i
     karşı tarafa iade edilir. Kanca tam burada: gemilerin
     ÖLÜ işaretlendiği ama henüz silinmediği an. */
  let enkaz = 0;
  for (const f of fleets){
    for (const sh of f.ships){
      if (!sh.dead) continue;
      const S = SHIPS[sh.c];
      if (S && S.cost && S.cost.ala) enkaz += S.cost.ala * .15;
    }
    if(f.ships.length&&f.ships.every(s=>s.dead)){fleetRemovalRecord(before.get(f)||f,'combat');holdFleetReferences(f.e,f.id);}
    f.ships = f.ships.filter(s => !s.dead);
  }
  /* Enkazı hasarı veren taraf toplar; kendi kaybından ödül çıkmaz. */
  if (enkaz > 0){
    const kazanan = attacker;
    if (kazanan && !kazanan.dead && hasCivic(kazanan, 'salvage')){
      kazanan.res.ala = (kazanan.res.ala || 0) + enkaz;
      kazanan._salvage = (kazanan._salvage || 0) + enkaz;
      if (kazanan.id === 0 && kazanan._salvage > 40){
        say('♻ Enkaz toplandı: +' + Math.round(kazanan._salvage) + ' alaşım', 'win');
        kazanan._salvage = 0;
      }
    }
  }
  return {killed,damage:Math.max(0,amount-left-absorbed),lossValue,armedLossValue,...(absorbed?{absorbed}:{})};
}

/* Oyuncuya ait savaş görünümü. AI-AI raporunu ayrıntılandırmaz. */
function battleReportSource(sys, actor){
  const own = r => r && (r.a===actor || r.b===actor);
  const current = r => G.fleets.some(f=>f.sys===sys.id&&f.combat>0&&(f.e===r.a||f.e===r.b));
  const exchanges = sys?._battleExchanges;
  if(exchanges && Math.floor(exchanges.day)===Math.floor(G.day)){
    const active = exchanges.reports.find(r=>own(r)&&!r.done&&current(r));
    if(active)return active;
    const latest = exchanges.reports.find(r=>own(r)&&r.done);
    if(latest)return latest;
  }
  const r=sys?.battleReport;
  return own(r)&&(r.done||current(r)) ? r : null;
}
function battleReportViewKey(sys){
  const r=battleReportSource(sys,0);
  return r&&r.done&&(r.a===0||r.b===0)&&Number.isFinite(r.at)?JSON.stringify([r.a,r.b,r.at,r.ended??null]):null;
}
function cleanBattleDismissals(raw){
  const out={};if(!raw||typeof raw!=='object')return out;
  for(const s of G.sys){const key=battleReportViewKey(s);if(key&&raw[s.id]===key)out[s.id]=key;}
  return out;
}
function battleReportForPlayer(sys, r=battleReportSource(sys,0)){
  if (!r) return null;
  const me=r.a===0 ? 0 : 1, foe=1-me, ids=[r.a,r.b], last=r.last;
  const side=i=>({id:ids[i],loss:r.loss[i]||0,retreat:r.retreat[i]||0,
    ships:last ? last.ships[i] : null,
    ready:last ? last.ready[i] : null,
    dealt:last ? last.dealt[i] : null,
    supply:last ? last.supply[i] : null});
  return {active:!r.done,winner:r.winner,rounds:r.rounds,band:r.band,
          orbitHit:last?.orbitHit?.[me]||0,orbitTaken:last?.orbitHit?.[foe]||0,
          orbitLeft:last?.orbitLeft?.[foe]??null,
          absorbed:last?.absorbed?.[me]||0,
          mine:side(me),enemy:side(foe),started:r.at,ended:r.ended};
}

function orbitalStructPower(sys, key){
  const s=STRUCTS[key];
  if(!s || !Number.isInteger(sys.built?.[key]))return 0;
  if(s.material&&!(G.cfg.strategic&&sys.built[key]===sys.owner&&G.emps[sys.owner]?.techs[s.tech]))return 0;
  return s.sp==='def'||s.sp==='yard'||key==='kale_u' ? (s.def||40) : 0;
}

function neutronDefensePower(sys){
  if(!sys.neutron?.units.length||!G.cfg.strategic||!G.emps[sys.owner]?.techs?.m_zirh2)return 0;
  return STRUCTS.notron_kale.def * sys.neutron.units.length;
}
function neutronDefenseOwned(sys){
  return !!sys.neutron?.units.length||sys.built?.notron_kale!==undefined;
}
function orbitalDefenseObservation(s,e,visible){
  const own=s.owner===e.id;
  if(!own&&(!visible||s.owner<0||!e.contact?.[s.owner]))return null;
  const intel=own?3:intelOf(e,s.owner);
  if(!own&&intel<2&&!s.surv.includes(e.id))return null;
  const neutron=s.neutron?.units.length||Number(s.built?.notron_kale!==undefined);
  const normal=Number(s.built?.platform!==undefined);
  const shield=s.built?.yorunge_kalkani!==undefined?(intel>=3?s.orbitalShieldOn?'on':'off':'unknown'):'none';
  const power=neutronDefensePower(s)+orbitalStructPower(s,'notron_kale')+
    orbitalStructPower(s,'platform')+orbitalStructPower(s,'kale_u')+orbitalStructPower(s,'yorunge_kalkani');
  return {neutron,normal,shield,power,day:G.day};
}
function orbitalStructDamage(sys, defender, amount, only){   /* only: yalnız bu yapı (AT1) */
  let damage=0, left=0, absorbed=0;
  if(sys.owner!==defender||!(amount>0))return {damage,left};
  const neutron=neutronDefensePower(sys);
  if(!sys.built&&!neutron)return {damage,left};
  const keys=Object.keys(sys.built||{});
  if(neutron&&!keys.includes('notron_kale'))keys.push('notron_kale');
  const energy=orbitalShieldBudget(sys,defender);
  for(const key of keys.sort()){
    if(!STRUCTS[key]?.def||only&&key!==only)continue;
    if(key==='notron_kale'&&neutron){
      const hull=STRUCTS.notron_kale.def*.5,units=sys.neutron.units;
      let destroyed=0;
      for(const unit of units){
        const room=hull-unit.damage;
        const blocked=energy>absorbed?orbitalShieldAbsorption(amount,room,energy-absorbed):0;
        const hit=Math.min(amount-blocked,room);
        unit.damage+=hit;
        amount=Math.max(0,amount-hit-blocked);
        absorbed+=blocked;
        damage+=hit;
        left+=room-hit;
        if(hit>=room)destroyed++;
      }
      if(destroyed)units.splice(0,destroyed);
      continue;
    }
    // Aynı gövde katkısı bu yapının aldığı hasarın sınırını da belirler.
    const hull=orbitalStructPower(sys,key)*.5;
    if(!hull)continue;
    const saved=sys.orbitDamage?.[key]||0;
    const hit=Math.min(amount,hull-saved);
    const remains=hull-(saved+hit);
    damage+=hit;amount-=hit;left+=remains;
    if(remains>0){
      if(hit>0)(sys.orbitDamage||(sys.orbitDamage={}))[key]=saved+hit;
      continue;
    }
    delete sys.built[key];
    if(key==='yorunge_kalkani')delete sys.orbitalShieldOn;
    if(sys.orbitDamage)delete sys.orbitDamage[key];
    G._structAt=-1;
  }
  if(sys.orbitDamage&&!Object.keys(sys.orbitDamage).length)delete sys.orbitDamage;
  if(damage>0)sys.def=sysDefense(sys);
  orbitalShieldPay(sys,defender,absorbed);
  return {damage,left,...(absorbed?{absorbed}:{})};
}

/* Yörüngede hâlâ ayakta olan SAVUNMA YAPISI gücü.
   Gezegen yüzeyindeki tahkimat buraya girmez — o ancak
   bombardıman aşamasında devreye girer (savunucu olarak). */
function orbitDefenseAlive(sys, defenderId){
  if (!sys) return 0;
  let g = wildDefenseAlive(sys, defenderId);
  if (sys.owner !== defenderId) return g;
  g += neutronDefensePower(sys);
  if (sys.built){
    for (const k in sys.built){
      /* HABITAT-KÜLTÜR-HAZIRLIK.0 A2: sys.built[k] tesis SAHİBİNİN devlet kimliğidir, adet değil (sistemde anahtar başına tek
         tesis). Eski (S.def||40)*(sys.built[k]||1) aynı yapıya sahibi 0/1 → taban, 5 → 5×, 15 → 15× güç veriyordu. Taban katkı
         bir kez; materyal platformu (Nötroniyum Kalkan) structDefense ile aynı şartla (özel materyal açık + sahibin araştırması). */
      g += orbitalStructPower(sys,k);
    }
  }
  /* Yörünge kalkanı da uzayda sayılır */
  for (const pl of sys.planets)
    if (pl.col && pl.shield > 0) g += pl.shield * .35;
  return g;
}

// Sahipsiz sistemdeki yuva/kalıntı da gerçek bir muharebe tarafıdır.
// Başka iki devletin savaşına savunma veya hasar hedefi olarak katılmaz.
function wildDefenseAlive(sys, defenderId){
  const e = G.emps[defenderId];
  if (!sys || defenderId !== G.wildId || !e || e.dead || !e.wild) return 0;
  return (sys.nest ? Math.max(0, sys.nest.hp) * .25 : 0) + ruinDefense(sys);
}

/* FAZ 74: battleRound → combat.js taşındı */

/* ═══════════════════════════════════════════════════════════════════
   HOTFIX 23.1 — ÖKSÜZ VERİ TEMİZLİĞİ
   Bir imparatorluk öldüğünde arkasında filolar, savaş kayıtları,
   ittifaklar ve konsey üyeliği kalıyordu. Bunlar çizim ve diplomasi
   döngülerinde beklenmedik durumlara yol açıyor.
   ═══════════════════════════════════════════════════════════════════ */
function purgeEmpire(e){
  if (!e) return;
  recordNews({category:'politics',empires:[e.id],key:'empire-end:'+e.id,title:'Devletin sonu',text:e.name+' siyasi varlığını kaybetti',important:true});
  /* Filoları haritadan kaldır */
  for(const f of G.fleets)if(f.e===e.id&&f.ships.length)fleetLost(f,'rule','Devletin kaldırılması');
  G.fleets = G.fleets.filter(f => f.e !== e.id);
  /* Diplomatik bağları sil */
  for (const o of G.emps){
    if (!o || o.id === e.id) continue;
    if (o.war)     delete o.war[e.id];
    if (o.ally)    delete o.ally[e.id];
    if (o.pact)    delete o.pact[e.id];
    if (o.passage) delete o.passage[e.id];
    if (o.embargo) delete o.embargo[e.id];
    if (o.spy)     delete o.spy[e.id];
    if (o.envoy)   delete o.envoy[e.id];
    if (o.exh)     delete o.exh[e.id];
  }
  /* Vasallık bağı koparılır */
  if (typeof vassalsOf === 'function'){
    for (const v of vassalsOf(e)) { v.overlord = null; v.vassalType = null; }
  }
  if (e.overlord !== undefined) e.overlord = null;
  /* Konsey üyeliği */
  if (G.council && G.council.members)
    G.council.members = G.council.members.filter(m => m !== e.id);
  /* Sistem sahipliği boşa düşer */
  for (const sy of G.sys) if (sy.owner === e.id) territoryOwnerSet(sy, -1);
  warLedgerSync('eliminated');
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 26 — YÖRÜNGE / YÜZEY AYRIMI
   Uzay muharebesini kazanmak artık gezegeni VERMEZ. Kolonisi olan
   bir sistem yalnızca yüzey yoluyla düşer:
     · taarruz ordusuyla  → TEMİZ İŞGAL
     · uzun bombardımanla → KATASTROF
   Boş sistem (koloni yok) eskisi gibi anında el değiştirir.
   Faz 25 teşhisi buydu: captureSystem tüm kuşatma sistemini kısa
   devre yapıyor, ne ateşkes ne ordu iş görüyordu.
   ═══════════════════════════════════════════════════════════════════ */
/* ═══ FAZ 26: DÜŞÜŞ TANI SAYACI ═══
   Bir gezegen/sistem hangi yolla el değiştirdi? Faz 25'te
   ölçemediğim için kör atış yapmıştım; artık sayılıyor.
   G.fallStats üzerinden okunur, kayıtta saklanmaz. */
function recordSabotage(tur){
  /* FAZ 85D: tek kanonik varsayılan — yardSabo ve supplyHack
     eskiden kümede yoktu ve bu iki sayaç sessizce artmıyordu. */
  if (!G.sabStats) G.sabStats = sabStatsDefaults();
  if (G.sabStats[tur] !== undefined) G.sabStats[tur]++;
}
function recordFall(tur){
  if (!G.fallStats) G.fallStats = fallStatsDefaults();
  if (G.fallStats[tur] !== undefined) G.fallStats[tur]++;
}
function fallReport(){
  const f = G.fallStats || {uzay:0, teslim:0, katastrof:0, temiz:0, colossus:0};
  const t = f.uzay + f.teslim + f.katastrof + f.temiz + f.colossus;
  return {...f, toplam:t,
    temizOran: t ? Math.round(f.temiz / t * 100) : 0};
}

function hasDefendedColony(sys, byId){
  if (!sys || !sys.planets) return false;
  for (const pl of sys.planets){
    if (!pl.col || pl.owner < 0) continue;
    if (pl.owner !== byId) return true;
  }
  return false;
}

// Monoton sayaç: sahip değişip eski sahibine dönse de eski paylaşım onayı geçmez.
function territoryOwnerSet(place, owner){
  if(place.owner>=0&&place.owner!==owner&&!G._newsSetup&&typeof GalacticNews!=='undefined'&&!(typeof _loadTxActive!=='undefined'&&_loadTxActive)){
    const s=G.sys.find(s=>s===place||s.planets.includes(place));
    if(s)recordNews({category:'territory',empires:[place.owner,owner].filter(id=>id>=0),system:s.id,...(s!==place?{planet:place.i}:{}),key:'territory:'+s.id+':'+(s===place?'sys':place.i)+':'+((place.shareRev||0)+1),title:'Sahiplik değişti',text:(place.name||s.name)+' — '+(G.emps[place.owner]?.name||'Önceki yönetim')+' → '+(G.emps[owner]?.name||'Sahipsiz bölge')});
  }
  if (place.owner !== owner){place.shareRev = (place.shareRev || 0) + 1;if(place.col&&!G._newsSetup&&!(typeof _loadTxActive!=='undefined'&&_loadTxActive)){delete place.col.crisisPolicy;delete place.col.internalWarning;}if(typeof DIPLO_MAP_CACHE!=='undefined')DIPLO_MAP_CACHE=null;}
  if(place.owner!==owner&&owner>=0&&place.col&&typeof place.col==='object'&&!G._newsSetup&&!(typeof _loadTxActive!=='undefined'&&_loadTxActive))initializeColonyAutomation(place.col);
  let structFrom=null;
  if(place.planets&&place.owner!==owner){
    delete place.orbitalShieldOn;
    delete place.defensePlan;
    if(place.neutron&&owner<0)place.neutron.units.length=0;
  }
  if(place.planets&&place.owner!==owner&&place.built){
    const shieldDamage=place.orbitDamage?.yorunge_kalkani;
    delete place.orbitDamage;
    if(shieldDamage>0&&owner>=0)place.orbitDamage={yorunge_kalkani:shieldDamage};
    if(owner!==shipyardOwner(place)){delete place.loopBuild;delete place._loopWarn;}
    for(const key of Object.keys(place.built)){
      /* ÇIKARIM-TERRAFORM.0 C16: özel materyal devri modeli bütün sahiplenilebilir uzay yapılarına (gelir, Dyson, röle, sensör,
         ticaret istasyonu, kapı, Panoptikon) uygulanır; savunma / tersane değeri yörünge savunmasında çarpan olarak okunduğundan
         (orbitDefenseAlive) değişmez — etkisi zaten sistem sahibine bağlı. */
      if(!structOwnerFollows(key))continue;
      if(owner>=0&&place.built[key]!==undefined&&place.built[key]!==owner){structFrom=structFrom||new Set();structFrom.add(place.built[key]);place.built[key]=owner;}
    }
    G._structAt=-1;
  }
  place.owner = owner;
  /* C16: röle hızı (e.structs) ay sonunu beklemeden iki tarafta tek geçişle yenilenir; eski stok / ödeme taşınmaz. */
  if(structFrom&&!G._newsSetup&&!(typeof _loadTxActive!=='undefined'&&_loadTxActive))for(const id of [...structFrom,owner]){const e=G.emps[id];if(e&&e.structs!==undefined)e.structs=structBonus(e);}
}
/* HABITAT-KÜLTÜR-HAZIRLIK.0 A2: savunma / tersane istisnası kimlik çarpanı kusuru yüzündendi (#117 C16); çarpan kalktığından her
   uzay yapısı sistemin yeni sahibine kanonik devirle geçer (eski kurucuya gelir / ikmal / savunma kalmaz). */
function structOwnerFollows(key){return !!STRUCTS[key];}
function captureSystem(sys, byId, cause = 'conquest', onlyPlanet = null){
  /* FAZ 34: Hiçlik Sürüsü sistem sahiplenmez — yalnız yutar. */
  if (G.emps[byId] && G.emps[byId].crisisSide) return;
  const e = G.emps[byId];
  const oldSystem=sys.owner, old = onlyPlanet?onlyPlanet.owner:sys.owner;
  const oldPlanets = sys.planets.filter(pl=>pl.col&&(!onlyPlanet||pl===onlyPlanet)).map(pl=>({i:pl.i,owner:pl.owner}));
  if (e && e.wild) return;                  // vahşiler sistem sahiplenmez
  if (old === byId) return;
  fedRaiderLoot(sys,e,oldPlanets,cause);
  sys.shareRev = (sys.shareRev || 0) + 1;
  territoryOwnerSet(sys, byId);
  /* Kolonisi olmayan sistemin devri "uzay" sayılır */
  if (typeof recordFall === 'function' && !sys.planets.some(p2 => p2.col))
    recordFall('uzay');
  for (const pl of sys.planets){
    if (!pl.col || onlyPlanet&&pl!==onlyPlanet) continue;
    const oe = G.emps[pl.owner];
    if (oe){
      oe.colonies = oe.colonies.filter(c => !(c.s===sys.id && c.p===pl.i));
      recalcMods(oe);
    }
    if (typeof planetFlip === 'function') planetFlip(pl);
    territoryOwnerSet(pl, byId);
    pl.col.lastWarResult={day:G.day,from:oldPlanets.find(x=>x.i===pl.i).owner,to:byId};
    pl.col.stab = 25;
    pl.recent_conquest = 36;          // FAZ 27: 3 yıl dokunulmazlık
    pl.martial_law = 24;              // FAZ 29: sıkıyönetim
    /* ═══ FAZ 52: ASİMİLASYON SAYACI ONARIMI ═══
       ÖLÇÜM (Faz 51, 100 yıl): asimilasyon ilerlemesi %0'da
       kilitliydi. Sebep: e.assim YALNIZCA ırkın zafer türü
       'asimilasyon' olan tek bir ırk için artıyordu — diğer
       herkeste sonsuza dek 0 kalıyordu, dolayısıyla o zafer
       yolu pratikte yoktu.
       Artık her devlet fethettiği nüfusu asimile eder; ırk
       uyumu yalnızca VERİMİ belirler (özel ırk tam puan alır,
       diğerleri yarım). */
    const asimIrk = RACES[e.race].win === 'asimilasyon';
    e.assim = (e.assim || 0) + pl.col.pop * (asimIrk ? 1 : .5);
    if (!asimIrk && !hasCivic(e,'blood'))
      pl.col.pop = Math.max(1, Math.round(pl.col.pop*.7));
    if (false){ e.res.min += 140; e.res.ala += 60; }
    e.colonies.push({s:sys.id, p:pl.i});
  }
  if(oldPlanets.some(p=>p.owner!==byId&&sys.planets[p.i]?.col?.b?.liman>0)&&G.commerce){
    const affected=new Set();
    for(const c of G.commerce.contracts)if(!Commerce.closed(c)&&[c.a,c.b].includes(0)&&c.legs.some(l=>l.source===sys.id||l.target===sys.id))affected.add(c.id);
    for(const v of G.commerce.convoys)if(Commerce.visible(v)&&v.route.slice(v.step).includes(sys.id))affected.add(v.contract);
    if(affected.size&&(old===0||byId===0||pVis(sys)))say(sys.name+' · Ticaret limanı el değiştirdi. '+affected.size+' sözleşmenin güzergâhı yeniden denetlenecek.','war');
  }
  sys.def = sysDefense(sys);
  recalcMods(e);
  if (old >= 0 && G.emps[old] && hasCivic(G.emps[old],'leader') && G.emps[old].home === sys.id){
    const oe = G.emps[old];
    oe.collapseUntil = G.day + 6*360;
    recalcMods(oe);
    if (old === 0) say('ÖNDER ÖLDÜ — imparatorluk 6 yıl yasta, üretim çöktü', 'war');
    else say(oe.name + ' önderini kaybetti', 'war');
  }
  if (typeof facEvent === 'function'){ facEvent(e,'conquest'); if (G.emps[old]) facEvent(G.emps[old],'lost'); }
  if (old >= 0 && G.emps[old] && typeof remember === 'function')
    remember(G.emps[old], byId, 'sistemAldi');
  if (typeof addExh === 'function' && old >= 0){
    addExh(G.emps[old], byId, 6, 'sistem kaybı');
    addExh(e, old, 1.5);
  }
  const place=onlyPlanet?onlyPlanet.name+' · '+sys.name:sys.name;
  if (byId === 0) say((onlyPlanet?'GEZEGEN ELE GEÇİRİLDİ — ':'Sistem ele geçirildi — ') + place, 'win');
  else if (old === 0) say((onlyPlanet?'GEZEGEN KAYBEDİLDİ — ':'Sistem kaybedildi — ') + place, 'war');
  if (cause === 'conquest'){
    if(oldSystem!==byId)warLedgerCapture(sys,null,oldSystem,byId,oldPlanets.some(p=>p.owner===oldSystem));
    for (const pl of oldPlanets) warLedgerCapture(sys,pl.i,pl.owner,byId);
  }
  if (old >= 0 && G.emps[old].colonies.length === 0 &&
      !G.emps[old].wild && !G.emps[old].crisisSide){
    G.emps[old].dead = true;
    say(G.emps[old].name + ' yok oldu', 'war');
    /* FAZ 30: Fetihle ölen imparatorluğun filoları haritada
       öksüz kalıyordu (regresyon: "öksüz filo: 2"). purgeEmpire
       artık ÜÇ ölüm yolunun hepsinde çağrılıyor. */
    if (typeof purgeEmpire === 'function') purgeEmpire(G.emps[old]);
  }
}
function totalPower(e){
  if (e._powAt === G.day && e._powC !== undefined) return e._powC;
  let p = 0;
  for (const f of G.fleets) if (f.e === e.id && f.ships.length) p += fleetPower(f);
  e._powC = p; e._powAt = G.day;
  return p;
}
function sysCount(e){ return G.sys.filter(s=>s.owner===e.id).length; }

/* ---------- zafer ---------- */
/* Artık her imparatorluk her yolu deneyebilir. Kendi ırkının yolunda
   eşik %20 düşük. Koşul HOLD_MONTHS boyunca korunmalı ve oyun
   MIN_WIN_YEAR'dan önce bitemez. */
function victoryProgressOf(e, type){
  const W = WIN_TYPES[type];
  if (!W) return 0;
  const k = W.esik * winScale(e, type);
  return clamp(W.olc(e, k), 0, 2);
}
function bestVictory(e){
  let best = null;
  for (const t in WIN_TYPES){
    const p = victoryProgressOf(e, t);
    if (!best || p > best.p) best = {t, p};
  }
  return best;
}
function checkVictory(e, why){
  if (G.sandbox) return;                    // FAZ 50: serbest oyun
  if (G.over || !e || e.dead || e.wild) return;
  /* ═══ FAZ 51: KRİZ ZAFER KİLİDİ ═══
     Hiçlik Sürüsü galaksiyi yerken kimse "ekonomik zafer" ilan
     edemez. Yalnız krizi bitirmek (kriz zaferi) sayılır — o da
     crisisResolved üzerinden gelir. */
  if (typeof crisisActive === 'function' && crisisActive()) return;
  if (!e.winHold) e.winHold = {};

  for (const t in WIN_TYPES){
    const p = victoryProgressOf(e, t);
    if (p >= 1){
      e.winHold[t] = (e.winHold[t] || 0) + 1;
    } else {
      e.winHold[t] = 0;
      continue;
    }
    // yıl kilidi ve koruma süresi
    if (G.year < MIN_WIN_YEAR) continue;
    if (e.winHold[t] < HOLD_MONTHS) continue;

    const W = WIN_TYPES[t];
    const own = RACES[e.race].win === t;
    G.over = {
      e, type: t,
      txt: W.d + (own ? ' Bu, türünün doğasında olan yoldu.'
                      : ' Kimse bu türden bunu beklemiyordu.'),
      win: e.id === 0
    };
    G.speed = 0;
    UI.gameOver();
    return;
  }
}

/* Human event decisions use explicit actor context, never a temporary G.p swap. */
function decisionContext(e){return e===G.p?G:new Proxy(G,{get:(g,k)=>k==='p'?e:g[k],set:(g,k,v)=>{if(k==='p')throw Error('Olay oyuncusu değiştirilemez');g[k]=v;return true;}});}
function decisionStore(e){return e.decisions||(e.decisions={v:1,next:1,pending:[],queue:[],seen:{}});}
function decisionCatalog(kind,id){return kind==='event'?EVENTS.find(x=>x.id===id):kind==='anomaly'?ANOMALIES.find(x=>x.id===id):kind==='chain'&&Object.hasOwn(CHAINS,id)?CHAINS[id]:null;}
function enqueueDecision(e,kind,id,sys=null){
 const data=decisionCatalog(kind,id);if(!e||e.ai||e.dead||!data)return {ok:false,why:'Geçersiz olay sahibi'};
 const st=decisionStore(e),key=kind+':'+id+':'+(sys??'');
 if(st.pending.some(n=>n.key===key&&n.status==='pending'))return {ok:false,why:'Olay zaten bekliyor'};
 if(st.pending.filter(n=>n.status==='pending').length>=64)return {ok:false,why:'Bekleyen olay sınırı'};
 const n={id:st.next++,kind,catalog:id,sys,key,born:G.day,status:'pending'};st.pending.push(n);return {ok:true,id:n.id};
}
function authoredDecision(e,kind,id,index,sys=null){
 const data=decisionCatalog(kind,id),opt=data?.ch[index];if(!opt)throw Error('Geçersiz olay seçeneği');
 const result=opt.f?opt.f(decisionContext(e),kind==='chain'?rnd:Math.random)||'':'';
 if(kind==='chain'&&opt.next&&CHAINS[opt.next]){const q=e===G.p?(G.chainQueue=G.chainQueue||[]):decisionStore(e).queue;q.push({id:opt.next,at:G.day+60+Math.floor(rnd()*120)});}
 return String(result||'Karar uygulandı.');
}
function resolveHumanDecision(e,id,index){
 const n=e?.decisions?.pending.find(x=>x.id===id),data=n&&decisionCatalog(n.kind,n.catalog);
 if(!e||e.ai||e.dead||G.over||!n||n.status!=='pending'||!Number.isInteger(index)||!data?.ch[index])return {ok:false,why:'Olay artık beklemiyor veya yetkiniz yok'};
 const tx=dealTxBegin();try{n.status='resolving';const result=authoredDecision(e,n.kind,n.catalog,index,n.sys);n.status='resolved';n.choice=index;n.finished=G.day;n.result=result.slice(0,1200);
 const terminal=e.decisions.pending.filter(x=>x.status==='resolved');if(terminal.length>64){const drop=new Set(terminal.slice(0,terminal.length-64));e.decisions.pending=e.decisions.pending.filter(x=>!drop.has(x));}return {ok:true,extra:{result:n.result,id:n.id}};
 }catch(error){dealTxRollback(tx);return {ok:false,why:'Olay uygulanamadı; durum korundu'};}
}
function remoteDecisionTick(e){
 const st=decisionStore(e),month=G.year*12+G.month;if(st.lastMonth===month)return;st.lastMonth=month;
 if(G.cfg.randomEvents===false){st.queue=[];return;}
 for(let i=st.queue.length-1;i>=0;i--)if(st.queue[i].at<=G.day){const q=st.queue[i];if(enqueueDecision(e,'chain',q.id).ok)st.queue.splice(i,1);}
 if(G.month%2===0)maybeEvent(e,mulberry32(identityHash('human-event:'+G.seed+':'+e.id+':'+month)));
}
function restoreHumanDecisions(e){
 if(e.decisions===undefined)return;const raw=e.decisions,valid=n=>n&&Number.isSafeInteger(n.id)&&n.id>0&&['event','anomaly','chain'].includes(n.kind)&&decisionCatalog(n.kind,n.catalog)&&Number.isFinite(n.born)&&n.born>=0&&['pending','resolved'].includes(n.status)&&(n.sys===null||Number.isInteger(n.sys)&&!!G.sys[n.sys]);
 const ids=new Set(),pending=[];for(const n of Array.isArray(raw?.pending)?raw.pending:[]){if(pending.length>=128||!valid(n)||ids.has(n.id))continue;ids.add(n.id);pending.push({id:n.id,kind:n.kind,catalog:n.catalog,sys:n.sys,key:n.kind+':'+n.catalog+':'+(n.sys??''),born:n.born,status:n.status,...(n.status==='resolved'?{choice:Number.isInteger(n.choice)?n.choice:0,finished:Number.isFinite(n.finished)?n.finished:n.born,result:String(n.result||'').slice(0,1200)}:{})});}
 e.decisions={v:1,next:Math.max(0,...ids)+1,pending,queue:(Array.isArray(raw?.queue)?raw.queue:[]).filter(q=>q&&CHAINS[q.id]&&Number.isFinite(q.at)&&q.at>=0).slice(0,64).map(q=>({id:q.id,at:q.at})),seen:Object.fromEntries(Object.keys(raw?.seen||{}).filter(id=>CHAINS[id]&&raw.seen[id]).map(id=>[id,true])),...(Number.isInteger(raw?.lastMonth)?{lastMonth:raw.lastMonth}:{})};
}

/* ---------- rastgele imparatorluk olayları ---------- */
function maybeEvent(e=G.p,random=rnd){
  if (G.cfg && G.cfg.randomEvents === false) return; // Sadece pasif rastgele olaylar
  const seen=e===G.p?(G.seenChains = G.seenChains || {}):decisionStore(e).seen;
  // önce hikâye zinciri şansı — bunlar araştırmaya bağlı değil
  if (random() < .11){
    const pool = [];
    for (const k in CHAINS){
      const c = CHAINS[k];
      if (!c.bas || seen[k]) continue;
      for (let i=0;i<(c.w||5);i++) pool.push(k);
    }
    if (pool.length){
      const pickK = pool[Math.floor(random()*pool.length)];
      seen[pickK] = true;
      UI.chain(pickK,e);
      return;
    }
  }
  if (random() > .16) return;
  const ok = EVENTS.filter(ev => !ev.ok || ev.ok(decisionContext(e)));
  if (!ok.length) return;
  UI.event(ok[Math.floor(random()*ok.length)],e);
}

/* =====================================================================
   UZAY İNŞAATI — inşaat gemisi ve yapılar
   ===================================================================== */
const STRUCTS = {
  derin_goz:{n:'Derin Gözlemevi',ico:'🔭',c:{min:360,ala:90},ay:12,on:['sys'],g:{ara:10,ene:-3},tech:'x_observer',d:'İnşa gemisiyle kurulur; +10 bilim ve −3 enerji/ay. Sistem başına bir adet.'},
  maden_ist :{n:'Madencilik İstasyonu', ico:'⛏', c:{min:220, ala:40}, ay:8,
              on:['ast','gaz'], g:{min:7},
              d:'Asteroit kuşağı veya gaz devinde koloni olmadan ayda +7 mineral (Maden Loncası +%20 dışında devlet çarpanları uygulanmaz; Yıldız Yiyen %40).'},
  bilim_ist :{n:'Araştırma İstasyonu',  ico:'🔬', c:{min:250, ala:50}, ay:9,
              on:['any'], g:{ara:6},
              d:'Yörüngeden bilimsel gözlem: ayda +6 bilim (devlet çarpanları uygulanmaz).'},
  role     :{n:'Hiper Röle',            ico:'📡', c:{min:300, ala:80}, ay:10,
              on:['sys'], sp:'role',
              d:'Röle ağı: iki ucunda da kullanılabilir röle bulunan doğrudan hiperhatta filolara +%40 hız (diğer hız bonuslarına eklenir; başka bonus yoksa o bacağın süresi 1/1,4 → yaklaşık %29 kısalır). Tek röle, kapı kenarı ya da düşman / izinsiz uç bonus vermez; aynı bacakta röleler toplanmaz. Ticaret konvoyları etkilenmez.'},
  karakol  :{n:'Sınır Karakolu',        ico:'🚩', c:{min:180, ala:30}, ay:6,
              on:['sys'], sp:'claim',
              d:'Sahipsiz sistemi sahiplenir ve sınır erişimini genişletir.'},
  platform :{n:'Savunma Platformu',     ico:'🛡', c:{min:260, ala:110}, ay:8,
              on:['sys'], sp:'def', def:220,
              d:'Koloni olmasa bile sisteme +220 savunma ekler.'},
  tic_ist  :{n:'Ticaret İstasyonu',     ico:'🏪', c:{min:280, ala:60}, ay:9,
              on:['sys'], sp:'trade',
              d:'Ticaret Limanı olmayan kendi / sahipsiz sistemde konvoy uç ve aktarma noktası; aktarmalı rotada her uçta +8 hat kapasitesi. Yağmaya karşı koruma sağlamaz.'},
  sensor   :{n:'Sensör Dizisi',         ico:'👁', c:{min:240, ala:70}, ay:8,
              on:['sys'], sp:'sensor',
              d:'Kurulduğu sistemden (kendi ya da sahipsiz) kurucusuna normal sensör menzilinin üç hiperyol fazlası görüş verir (teknolojisiz 4 sıçrama); yalnız bu kaynak — diğer koloni / filoların menzili artmaz, diziler üst üste binmez (kapsama birleşir). Bulutsu içinde yalnız kendi sistemini görür. Sahipsiz sistemde ileri ikmal noktasıdır. Casusluk ya da devlet geneli menzil etkisi YOK.'},
  tersane_h:{n:'Tersane Halkası',       ico:'⚓', c:{min:420, ala:160}, ay:12,
              on:['sys'], sp:'yard',
              d:'Koloni olmadan bu sistemde gemi inşa yuvası açar.'},
  kapi     :{n:'Yıldız Kapısı',         ico:'🌀', c:{min:900, ala:380}, ay:20,
              on:['sys'], sp:'gate', mega:1,
              d:'MEGA YAPI · İzinli iki kapı arasında 0,1 rota mesafeli çok hızlı geçiş (filo, takviye ve ikmal yolu). Kapının durduğu kendi / müttefik sistem zaten ikmal noktasıdır; kapı ek ikmal yalnız vasal ile derebeyi arasında sağlar. Kapı yalnız sahiplenilmiş sistemde çalışır (sahipsiz sistemde önce Sınır Karakolu). Galaksi ayarı kapalıysa inşa ve kullanım yok.'},
  /* ═══ FAZ 49: PANOPTİKON ═══ */
  panopt   :{n:'Panoptikon',            ico:'🛰', c:{min:1400, ala:520, ara:600}, ay:26,
              on:['sys'], sp:'panopt', mega:1,
              d:'MEGA YAPI · Uzak bir sisteme kilitlenir: o sistem ve 2 hiperyol ' +
                'mesafesindeki her şey canlı görünür. Gözlenen taraf fark ederse ' +
                'sensörleri körleyebilir.'},
  kuantum_madeni:{n:'Kuantum Kristali Madeni',ico:'◇',c:{min:190,ala:40},ay:7,on:['sys'],tech:'m_robot',deposit:'qcr',d:'Taranan kristal yatağında, kolonisiz yörüngeden ayda 0,75 kristal. Ayda 5 enerji.'},
  aether_toplayici:{n:'Aether Yörünge Toplayıcısı',ico:'◌',c:{min:230,ala:50},ay:8,on:['sys'],tech:'m_aether',deposit:'aet',d:'Gaz/buz devi ya da ölü dünyadaki taranmış Aether yatağının yörüngesinden, habitat olmadan ayda 1,25 Aether. Ayda 7 enerji.'},
  notron_platformu:{n:'Nötroniyum Çıkarma Platformu',ico:'▣',c:{min:270,ala:65},ay:10,on:['sys'],tech:'m_dokum',deposit:'neu',d:'Ayda 0,5 Nötroniyum, 8 enerji. Ağır cevher çıkarma işi daha uzun sürer.'},
  plazma_toplayici:{n:'Egzotik Plazma Toplayıcısı',ico:'ϟ',c:{min:210,ala:45},ay:8,on:['sys'],tech:'f_reaktor',deposit:'exp',d:'Gaz veya sıcak gezegenin yörüngesinden ayda 1,25 plazma. Ayda 7 enerji.'},
  notron_kale:{n:'Nötroniyum Savunma Platformu',ico:'▣',c:{min:300,ala:135,neu:4},ay:10,on:['sys'],tech:'m_zirh2',sp:'def',def:3600,material:'neu',d:'Ayrı gövdeli yörünge platformu. 3.600 savunma gücü, 1.800 gövde. Eşdeğer maliyetli filodan güçlüdür, yerinden oynamaz.'},
  dyson    :{n:'Dyson Küresi',          ico:'☀', c:{min:1800, ala:700}, ay:30,
              on:['star'], sp:'dyson', mega:1,
              d:'MEGA YAPI · Yıldızı kuşatır, devasa enerji üretir (+45 enerji).'}
};
/* UZAY-ALTYAPI.0 A4: kolonileştirilemeyen dünyadaki Nulllit / Nanomateryal / Biyomadde yataklarının yörünge tesisleri (inşaat
   gemisi, kolonisiz). Sona eklenir: mevcut yapıların sırası (arayüz / AI taraması) değişmez. */
Object.assign(STRUCTS,{
  nul_platformu:{n:'Nulllit Çıkarma Platformu',ico:'✧',c:{min:200,ala:40},ay:8,on:['sys'],tech:'m_nullit',deposit:'nul',d:'Kolonileştirilemeyen dünyadaki taranmış Nulllit yatağının yörüngesinden ayda 1 Nulllit. Ayda 6 enerji.'},
  nano_madeni:{n:'Nanomateryal Yörünge Madeni',ico:'✣',c:{min:170,ala:40},ay:7,on:['sys'],tech:'m_robot',deposit:'nan',d:'Kolonileştirilemeyen dünyadaki taranmış Nanomateryal yatağının yörüngesinden ayda 1 Nanomateryal. Ayda 6 enerji.'},
  biyomadde_istasyonu:{n:'Biyomadde Toplama İstasyonu',ico:'✿',c:{min:150,ala:30},ay:6,on:['sys'],tech:'t_tarim',deposit:'bio',d:'Kolonileştirilemeyen dünyadaki taranmış Biyomadde yatağının yörüngesinden ayda 1,5 Biyomadde. Ayda 4 enerji ve 2 yiyecek.'}
});
STRUCTS.yorunge_kalkani={n:'Yörünge Enerji Kalkanı',ico:'◉',c:{min:340,ala:150},ay:10,on:['sys'],
  tech:'f_kalkan1',sp:'def',def:440,d:'Sistem sahibinin gemilerini ve Nötroniyum platformlarını korur. Gelen hasarın %30’una kadarını emer. Emilen her hasar için 1 enerji.'};
STRUCTS.montaj_iskelesi={n:'Montaj İskelesi',ico:'⊞',c:{min:200,ala:65},ay:8,on:['sys'],g:{ene:-5},culture:'I1',
  d:'İnşaat Gemisine Modül yükler. Modül, sonraki projenin 60 Mineral ve 20 Alaşımlık malzemesini karşılar. Ayda 5 enerji.'};
/* KÜLTÜR-V3-AĞAÇLAR yapıları. Süresi tasarımda yazmayan Takas Merkezi, Döküm ve Akümülatör eş bedelli yapıların süresini kullanır (ÖNERİ). */
Object.assign(STRUCTS,{
  takas:{n:'Sanayi Takas Merkezi',ico:'⇄',c:{min:240,ala:75},ay:8,on:['sys'],g:{ene:-6},culture:'EF0',
    d:'Bir sözleşmenin gelecek partisi için aylık gerçek üretimi ayırır. Ayda 6 enerji.'},
  modul_dokum:{n:'Modüler Döküm',ico:'⚒',c:{min:360,ala:120},ay:10,on:['sys'],g:{ene:-10},culture:'EF2',
    d:'90 Mineral ve 40 Enerjiyi 90 günde 22 Alaşıma veya 36 Tüketim Malına çevirir. Aynı anda bir parti. Ayda 10 enerji.'},
  aku:{n:'Akümülatör Sahası',ico:'▥',c:{min:180,ala:55},ay:8,on:['sys'],g:{ene:-4},culture:'EF3',
    d:'Ayda en çok 120 enerjiyi harcama dışında tutar. Saha kaybedilirse rezerv de kaybolur. Ayda 4 enerji.'},
  tedarik:{n:'Tedarik Düğümü',ico:'▤',c:{min:280,ala:100},ay:8,on:['sys'],g:{ene:-8},culture:'IY2',
    d:'Kendi habitatının sisteminde, devlet stokundan bağımsız bir acil stok tutar. Ayda 8 enerji.'},
  daire:{n:'Yaşam Dairesi',ico:'◎',c:{min:300,ala:100},ay:10,on:['sys'],g:{ene:-10},culture:'IY3',
    d:'Sistemdeki ilk habitatının nüfus sınırını 5 yerine 10 yapar ve bir yapı yuvası ekler. Ayda 10 enerji.'},
  hadde:{n:'Asteroit Haddehanesi',ico:'⚙',c:{min:680,ala:240},ay:14,on:['ast'],g:{ene:-19},culture:'IM1',
    d:'40 Mineral ve 20 Enerjiyi 12 Alaşım değerinde proje parçasına çevirir. Ayda 19 enerji.'},
  kolek:{n:'Yıldız Kolektör Alanı',ico:'☀',c:{min:900,ala:380},ay:18,on:['star'],g:{ene:32},culture:'IM2',
    d:'Ayda 48 enerji üretir, 16 enerji bakım ister. En çok 30 enerjisi bu sistemdeki kültür komutlarına ayrılabilir.'},
  havuz:{n:'Yörünge Gemi Havuzu',ico:'⌂',c:{min:540,ala:240},ay:14,on:['sys'],g:{ene:-20},culture:'IM3',
    d:'Kendi tersanenin sistemindeki bir ağır gemi siparişini ek yuvada üretir. Ayda 20 enerji.'},
  ikmal_depo:{n:'İkmal Deposu',ico:'▧',c:{min:220,ala:80},ay:8,on:['sys'],g:{ene:-7},culture:'A1',
    d:'Cepheye yedek kargo yollar. Kargo yolda düşman filosuna yakalanırsa kaybolur. Ayda 7 enerji.'},
  komuta_isk:{n:'Komuta İskelesi',ico:'⚑',c:{min:340,ala:180},ay:10,on:['sys'],g:{ene:-16},culture:'AT2',
    d:'En çok üç kendi filonu aynı sisteme aynı günde ulaştırır. Ayda 16 enerji.'},
  bolge_ist:{n:'Bölge Kontrol İstasyonu',ico:'⛨',c:{min:260,ala:130},ay:10,on:['sys'],g:{ene:-10},culture:'AK0',
    d:'Buradaki boş silahlı filoların en çok üç sistemini kendiliğinden korumaya alır. Ayda 10 enerji.'},
  deney_ist:{n:'Deney İstasyonu',ico:'⌬',c:{min:250,ala:65},ay:9,on:['sys'],g:{ene:-6},culture:'B1',
    d:'Bilim Gemisi bu sistemde 30 günlük Saha Deneyi yapar. Raporu ileri araştırma tesisleri ister. Ayda 6 enerji.'},
  tekil_lab:{n:'Tekillik Laboratuvarı',ico:'◉',c:{min:430,ala:150},ay:12,on:['sys'],g:{ene:-14},culture:'BE0',
    d:'Bilim gelirini özel alan araştırmasına çevirir. Ayda 14 enerji.'},
  ileri_reaktor:{n:'İleri Reaktör',ico:'⚛',c:{min:450,ala:170},ay:12,on:['sys'],culture:'BE1',
    d:'Bir alan yükü hazırlar ve saklar. Yükü yalnız Deney Gemisi kullanır.'},
  montaj_tes:{n:'Sentetik Montaj Tesisi',ico:'⬡',c:{min:340,ala:120},ay:12,on:['sys'],g:{ene:-12},culture:'BS0',
    d:'Bu sistemdeki kolonilerine 90 günde bir birim sentetik nüfus üretir. Ayda 12 enerji.'},
  egitim_buro:{n:'Eğitim Bürosu',ico:'✎',c:{min:210,ala:70},ay:8,on:['sys'],g:{ene:-5},culture:'S1',
    d:'Boş bir ajan, gördüğün yabancı bir sistemi 60 gün inceler ve tarihli bir kayıt bırakır. Ayda 5 enerji.'},
  yildiz_topu:{n:'Yıldız Topu',ico:'✴',c:{min:780,ala:360},ay:16,on:['sys'],g:{ene:-36,ala:-4},culture:'AK1',
    d:'Bir sıçrama içindeki savunmanı uzaktan destekler. Ayda 36 enerji ve 4 alaşım.'},
  ates_role:{n:'Ateş Rölesi',ico:'⌖',c:{min:400,ala:140},ay:12,on:['sys'],g:{ene:-18},culture:'AK2',
    d:'Yıldız Topu ateşini bir sıçrama uzağa taşır. Ayda 18 enerji.'},
  izleme_dizi:{n:'İzleme Dizisi',ico:'≋',c:{min:360,ala:140},ay:12,on:['sys'],g:{ene:-15},culture:'SH2',
    d:'Tarama Darbesi ve Sinyal Bastır komutları için gerekir. Ayda 15 enerji.'},
  nav_merkez:{n:'Navigasyon Merkezi',ico:'⌬',c:{min:310,ala:100},ay:10,on:['sys'],g:{ene:-9},culture:'BB0',
    d:'Warp araştırmasını yürütür ve filolara hat dışı seyir hesabı verir. Ayda 9 enerji.'},
  gozlem_ist:{n:'Boyutsal Gözlem İstasyonu',ico:'◎',c:{min:360,ala:110},ay:10,on:['sys'],g:{ene:-12},culture:'BB1',
    d:'Hedef Ölç komutuyla warp hedefi ölçer. Ayda 12 enerji.'},
  perde_tesisi:{n:'Alan Perdesi Tesisi',ico:'◍',c:{min:380,ala:160},ay:9,on:['sys'],g:{ene:-14},culture:'BE3',
    d:'Perdeyi Dengele komutu için gerekir. Ayda 14 enerji.'},
  konf_salonu:{n:'Konferans Salonu',ico:'⚖',c:{min:360,ala:115},ay:10,on:['sys'],g:{ene:-10},culture:'DA2',
    d:'Barış Konferansı çağırmak için gerekir. Ayda 10 enerji.'},
  gal_banka:{n:'Galaktik Banka',ico:'🏦',c:{min:280,ala:60},ay:9,on:['sys'],culture:'ET3',
    d:'Kendi ticaret limanında bir banka kurar. Ayrı sermaye ve rızalı, konvoyla teslim edilen mal kredileri.'}
});
/* Arayüz listeleri: kültür kapalı dünyada kültür yapısı hiç gösterilmez */
function structKeys(){return Object.keys(STRUCTS).filter(k=>!STRUCTS[k].culture||G.cfg?.culture===true);}
// Kayıt ve ayna girdilerinde kaynak tüketimi sınırı. Normal inşa kotalarına ek bir oyun kuralı değildir.
const NEUTRON_RECORD_LIMIT=16384;

function structPlacementIssue(e,sys,key,claimAt){
  if(!e||!sys||!Object.hasOwn(STRUCTS,key))return 'Geçerli yapı veya sistem yok';
  const S=STRUCTS[key];
  if(S.culture){const issue=cultureStructIssue(e,S.culture)||cultureSiteIssue(e,sys,key);if(issue)return issue;}
  if(key==='kapi'&&G.cfg?.gates===false)return 'Bu galakside yıldız kapısı inşası kapalı';
  if(S.tech&&!e.techs[S.tech])return 'Gereken araştırma: '+TECHS[S.tech].n;
  const material=(S.deposit||S.material)&&strategicStructureIssue(e,sys,key);
  if(material)return material;
  if(key==='notron_kale'||key==='yorunge_kalkani'){
    if(sys.owner!==e.id)return 'Savunmayı yalnız sistem sahibi inşa edebilir';
    if(sys.cr>0)return 'Yörüngede çatışma sürüyor';
  }
  if(key==='notron_kale'&&(sys.neutron?.units.length||0)+(sys.work?.filter(w=>w.key===key).length||0)>=NEUTRON_RECORD_LIMIT)
    return 'Sistemin savunma kayıt kapasitesi dolu';
  if(key!=='notron_kale'&&sys.work?.some(w=>w.key===key))return 'Bu yapı zaten inşa ediliyor';
  if(key!=='notron_kale'&&sys.built?.[key]!==undefined)return 'Bu yapı zaten kurulu';
  // sahiplik: karakol dışındaki yapılar kendi ya da sahipsiz sistemde
  if(sys.owner>=0&&sys.owner!==e.id)return 'Sistem başka bir devletin yönetiminde';
  if(key==='karakol'&&sys.owner>=0)return 'Sınır Karakolu yalnız sahipsiz sistemde kurulabilir';
  const claim=claimAt?claimAt():claimOf(sys);
  if(claim>=0&&claim!==e.id&&!e.war[claim])return 'Başka bir devletin geçerli hak iddiası var';
  if(S.on.includes('sys')||S.on.includes('any'))return null;
  if(S.on.includes('star'))return sys.star.ozel?'Bu yıldız türü yapıya uygun değil':null;
  if(!sys.planets.some(p=>S.on.includes(PLANETS[p.t].k)))return 'Bu sistemde uygun gezegen türü yok';
  return key==='maden_ist'&&cultureFirmFull(sys)?'Uygun gök cismi yabancı şirket sahası':null;   /* KÜLTÜR-V3-KALİTE.3 */
}
function structAllowed(e,sys,key,claimAt){
  return !structPlacementIssue(e,sys,key,claimAt);
}
function strategicStructureIssue(e,sys,key){
  const S=STRUCTS[key];
  if(!S?.deposit&&!S?.material)return null;
  if(!G.cfg.strategic)return 'Özel materyaller bu galakside kapalı';
  /* ÇIKARIM-TERRAFORM.0 A1: eski galaksi kapısı yalnız yeni (V2) materyal yapılarını keser; pilot kayıtta var olan gerçek
     Nulllit / Aether yatağının yörünge yolu açıktır (eski kayda yatak eklenmez). */
  if(!strategicWorldV2()&&!(S.deposit&&PILOT_STRATEGIC_IDS.includes(S.deposit)))return 'Bu eski galakside yeni materyal yatakları üretilmedi';
  if(!sys||sys.owner>=0&&sys.owner!==e.id)return 'Yalnız kendi veya sahipsiz sisteminde kurulabilir';
  if(sys.cr>0)return 'Çatışma / abluka sürüyor';
  if(S.deposit&&!sys.planets.some(p=>p.strategic===S.deposit&&!p.shattered&&strategicDepositKnown(e,sys,p)))return 'Bu sistemde taranmış uygun yatak yok';
  if(S.deposit){
    /* ÇIKARIM-TERRAFORM.0 A1/A3: gezegen sınıfı / yaşanabilirlik yörünge çıkarımında koşul değil (eski "Kolonileştirilebilir
       dünya" reddi kalktı); yalnız aynı yatağın koloni tesisi (kurulu, pasif ya da kuyrukta) kilit tutar. */
    if(strategicDepositSites(sys,S.deposit).length>1)return 'Bu sistemde aynı türden birden çok yatak var: yörünge tesisinin yatağı belirsiz';
    const h=strategicDepositHolder(sys,null,S.deposit,'orbit');if(h)return strategicDepositHolderText(h,S.deposit);
  }
  if(!e.techs[S.tech])return 'Gereken araştırma: '+TECHS[S.tech].n;
  if(key!=='notron_kale'&&sys.built?.[key]!==undefined)return 'Tesis zaten kurulu';
  if(key!=='notron_kale'&&sys.work?.some(w=>w.key===key))return 'Tesis inşa ediliyor';
  return null;
}
/* HABITAT-KÜLTÜR-HAZIRLIK.0 A1: gönüllü yörünge çıkarıcısı sökümü. Kapsam yalnız yedi yörünge çıkarma tesisi (STRUCTS.deposit);
   kapı / mega / karakol / savunma / tersane sökümü yok. Sahibi (sys.built[key]===e.id) kendi ya da sahipsiz sistemde, çatışma /
   abluka yokken söker; aynı sistemde aynı türden birden çok yatak varsa tesisin yatağı belirsiz → kapalı (fail-closed).
   İade YOK (gerçek satın alma bedeli kayıtta yok; tahminle kaynak yaratılmaz). Koloni binası yıkımı (%35 hurda) ayrı ve aynen.
   Tek kanonik işlem: kayıt silinir, yapı indeksi / bonus / ticaret önbelleği geçersiz, recalcMods; geçmiş stok ve imzalı
   sözleşmeler geriye dönük değişmez. Sökümden sonra aynı yatağın koloni tesisi yolu kilitsizdir (strategicDepositHolder). */
function orbitalDismantleIssue(e,sys,key){
  const S=STRUCTS[key];
  if(!e||!sys||!S?.deposit)return 'Yalnız yörünge çıkarma tesisi sökülebilir';
  if(!sys.built||sys.built[key]===undefined)return 'Bu sistemde kurulu '+S.n+' yok';
  if(sys.built[key]!==e.id)return 'Tesis başka devletin';
  if(sys.owner>=0&&sys.owner!==e.id)return 'Yalnız kendi veya sahipsiz sisteminde sökülebilir';
  if(sys.cr>0)return 'Çatışma / abluka sürüyor';
  if(strategicDepositSites(sys,S.deposit).length>1)return 'Bu sistemde aynı türden birden çok yatak var: tesisin yatağı belirsiz';
  return null;
}
function orbitalDismantleInfo(e,sys,key){
  const S=STRUCTS[key],m=STRATEGIC[S?.deposit];if(!m)return null;
  const pl=strategicDepositPlanet(sys,S.deposit),B=m.mine&&BUILDINGS[m.mine];
  const active=!!(G.cfg?.strategic&&e?.techs?.[S.tech]&&pl&&!strategicColonyMineActive(pl,S.deposit)&&!(sys.cr>0));
  let other=null;
  if(B)other=pl?.col?(pl.owner===e.id?B.n+' bu dünyadaki kolonide kurulabilir (kanonik koloni şartları)':B.n+' yolu: gezegen başka devletin kolonisi'):
    (B.habOnly&&!strategicDepositColonizable(pl)?B.n+' yolu için yüzey kolonisi gerekir; bu dünya kolonileştirilemez':B.n+' yolu için önce bu dünyada koloni gerekir');
  return {n:S.n,ore:m.n,ico:m.ico,rate:m.rate,energy:m.energy||0,food:m.food||0,active,other,refund:{}};
}
function dismantleOrbitalStruct(e,sys,key){
  const why=orbitalDismantleIssue(e,sys,key);
  if(why)return {ok:false,why};
  delete sys.built[key];
  G._structAt=-1;
  if(typeof Commerce!=='undefined'&&Commerce)Commerce._tickMemo=null;
  recalcMods(e);
  if(e.id===0)say(STRUCTS[key].n+' söküldü — '+sys.name+'; üretim durdu, bedel iade edilmez','sci');
  return {ok:true};
}
/* ═══ FAZ 77C: KALE DOKTRİNİ TAM BAĞLANTI ═══
   Savunma yapılarının maliyeti −%40. Hangi yapıların "kale"
   sayıldığı tek yerde tanımlı ki ileride yeni savunma yapısı
   eklenince burası da güncellensin. */
const FORTRESS_STRUCTS = {kale_u:1, platform:1, karakol:1, savunma_agi:1};
const SCAN_BASE   = 29;    // taban tarama günü
const SCAN_HUNTER = .45;   // Sinyal Avcısı indirimi

/* Anomali bulma şansı — Sinyal Avcısı belirgin artırır */
function anomChance(e, taban){
  let c = taban;
  if (typeof hasCivic === 'function' && hasCivic(e, 'scan')) c = Math.min(.95, c * 1.6);
  return c;
}

function structCost(e, key){
  const S = STRUCTS[key], out = {};
  let ind = 1;
  if (FORTRESS_STRUCTS[key] && typeof hasCivic === 'function' &&
      hasCivic(e, 'fortress')) ind = .60;               // −%40
  for (const r in S.c)
    out[r] = Math.round(S.c[r] * ind * (1 - (e.mods.buildMul || 0) * .3));
  return out;
}
function startStruct(e, sys, key, fleet){
  if (!structAllowed(e, sys, key)) return false;
  if ((STRUCTS[key].tech||key==='gal_banka'||fleet) && (!fleet || !G.fleets.includes(fleet) || fleet.e!==e.id || fleet.sys!==sys.id || fleet.mv || fleet.combat || fleet.building!==undefined || !fleet.ships.some(sh=>sh.c==='ins'&&sh.busy===undefined)))return false;
  const c = cultureProjectCost(structCost(e, key), fleet);
  for (const r in c) if ((e.res[r]||0) < c[r]) return false;
  if (typeof missingStock === 'function' && missingStock(e, c)) return false;   /* ÖZEL-MATERYAL-EKONOMİSİ.0: imzalı sevkiyata ayrılmış özel materyal */
  for (const r in c) e.res[r] -= c[r];
  cultureModuleUse(fleet);
  const S = STRUCTS[key];
  const days = Math.round(S.ay * 30 / (1 + (e.mods.buildMul || 0)));
  sys.work = sys.work || [];
  sys.work.push({key, e:e.id, left:days, tot:days,...(key==='notron_kale'?{builder:fleet.id}:{})});
  /* FAZ 6: harika inşası gizlenemez — galaksi görür ve tedirgin olur */
  if (S.mega && typeof announceMega === 'function') announceMega(e, sys, key);
  /* ═══ FAZ 62: KALICI İNŞAAT GEMİSİ ═══
     Eskiden inşaat gemisi yapıyı kurunca YOK EDİLİYORDU — her
     istasyon için yeniden üretmek gerekiyordu, bu saf mikro-yönetim
     yüküydü. Artık gemi kalır, yalnız işin süresince meşgul
     (busy) işaretlenir; iş bitince boşa düşer ve tekrar kullanılır. */
  if (fleet){
    for (const sh of fleet.ships)
      if (sh.c === 'ins'){ sh.busy = sys.id; break; }   // biri görevlensin
    fleet.building = sys.id;
  }
  return true;
}
function defenseRepairTarget(sys,key,id){
  if(key==='notron_kale'){
    const unit=sys.neutron?.units.find(u=>u.id===id);
    return unit?{damage:unit.damage,fix:amount=>{unit.damage=Math.max(0,unit.damage-amount);}}:null;
  }
  if(id!==0||!['platform','yorunge_kalkani'].includes(key)||sys.built?.[key]!==sys.owner)return null;
  return {damage:sys.orbitDamage?.[key]||0,fix:amount=>{
    if(!sys.orbitDamage)return;
    const remaining=(sys.orbitDamage[key]||0)-amount;
    if(remaining>0)sys.orbitDamage[key]=remaining;else delete sys.orbitDamage[key];
    if(!Object.keys(sys.orbitDamage).length)delete sys.orbitDamage;
  }};
}
function defenseRepairQuote(e,sys,key,id){
  if(!e||e.dead||!sys||sys.owner!==e.id)return {ok:false,why:'Savunma senin sisteminde değil'};
  const target=defenseRepairTarget(sys,key,id);
  if(!target?.damage)return {ok:false,why:'Onarılacak hasar yok'};
  if(sys.cr>0)return {ok:false,why:'Muharebe sürüyor'};
  if(sys.work?.some(w=>w.key===key&&w.repair===id))return {ok:false,why:'Onarım zaten sürüyor'};
  const fraction=target.damage/(STRUCTS[key].def*.5), base=structCost(e,key);
  const cost={min:Math.max(1,Math.ceil(base.min*.5*fraction)),ala:Math.max(1,Math.ceil(base.ala*.5*fraction))};
  return {ok:true,cost,damage:target.damage,days:Math.max(5,Math.ceil(STRUCTS[key].ay*15*fraction))};
}
function availableDefenseBuilder(e,sys){
  return G.fleets.find(f=>f.e===e.id&&f.sys===sys.id&&!f.mv&&!f.combat&&!f.ord&&!f.path.length&&
    f.building===undefined&&f.ships.some(sh=>sh.c==='ins'&&sh.busy===undefined));
}
function startDefenseRepair(e,sys,key,id){
  const q=defenseRepairQuote(e,sys,key,id);
  if(!q.ok)return q;
  const f=availableDefenseBuilder(e,sys);
  if(!f)return {ok:false,why:'Sistemde hazır bir inşaat gemisi gerekiyor'};
  if(missingStock(e,q.cost))return {ok:false,why:'Onarım bütçesi yetersiz'};
  const charge=()=>{for(const r in q.cost)e.res[r]-=q.cost[r];};
  if(typeof EconomyLedger!=='undefined')EconomyLedger.observe('Yörünge savunması onarımı','defense',charge,{system:sys.id});
  else charge();
  (sys.work||=[]).push({key,e:e.id,left:q.days,tot:q.days,builder:f.id,repair:id,damage:q.damage});
  f.ships.find(sh=>sh.c==='ins'&&sh.busy===undefined).busy=sys.id;
  f.building=sys.id;
  return {ok:true};
}
function setDefensePlan(e,sys,mode){
  if(!e||e.dead||!sys||sys.owner!==e.id||!['off','repair','rebuild'].includes(mode))return false;
  if(mode==='off'){delete sys.defensePlan;return true;}
  sys.defensePlan={mode,next:G.day,neutron:sys.neutron?.units.length||0,
    platform:sys.built?.platform===e.id,shield:sys.built?.yorunge_kalkani===e.id};
  return true;
}
function reviewDefensePlan(sys){
  const p=sys.defensePlan,e=G.emps[sys.owner];
  if(!e||e.dead||sys.cr>0||p.next>G.day)return;
  p.next=G.day+5;
  if(e.crisis||e.res.ene<30||!availableDefenseBuilder(e,sys))return;
  for(const key of ['yorunge_kalkani','platform','notron_kale']){
    const id=key==='notron_kale'?sys.neutron?.units.find(u=>u.damage>0)?.id:0;
    if(id!==undefined&&startDefenseRepair(e,sys,key,id).ok)return;
  }
  if(p.mode!=='rebuild')return;
  const pending=key=>sys.work?.some(w=>w.key===key&&w.repair===undefined);
  const kind=p.shield&&sys.built?.yorunge_kalkani===undefined&&!pending('yorunge_kalkani')?'yorunge_kalkani':
    p.platform&&sys.built?.platform===undefined&&!pending('platform')?'platform':
    (sys.neutron?.units.length||0)<p.neutron&&!pending('notron_kale')?'notron_kale':null;
  if(kind)startStruct(e,sys,kind,availableDefenseBuilder(e,sys));
}
function structTick(dt){
  // Hazırda olmayan inşaatçıları bir kez gruplandır. Bildirimlerin
  // sistem ve filo sırası ile bir adım sonraki serbest kalma kuralı aynı.
  let builders;
  for(const f of G.fleets){
    if(f.building===undefined)continue;
    builders ||= new Map();
    if(!builders.has(f.building))builders.set(f.building,[]);
    builders.get(f.building).push(f);
  }
  const review=dt>0&&Math.floor(G.day+1e-9)>Math.floor(G.day-dt+1e-9);
  for (const sys of G.sys){
    if(review&&sys.defensePlan)reviewDefensePlan(sys);
    /* FAZ 62: bu sistemde iş bittiyse inşaatçıları serbest bırak */
    if (!sys.work || !sys.work.length){
      const released=builders?.get(sys.id);
      if(!released)continue;
      for (const f of released){
        if(typeof RemoteConstruction!=='undefined'&&RemoteConstruction.firmBusy(f))continue;   /* KÜLTÜR-V3-KALİTE.3: şirket inşaatını kendi kaydı bitirir */
        delete f.building;
        for (const sh of f.ships) if (sh.busy === sys.id) delete sh.busy;
        const e2 = G.emps[f.e];
        if (e2 && !e2.ai)
          say('🔧 İnşaat gemisi ' + sys.name + ' görevini bitirdi — yeniden hazır', 'sci');
      }
    }
    if (!sys.work || !sys.work.length) continue;
    for (let i = sys.work.length - 1; i >= 0; i--){
      const w = sys.work[i];
      if(w.repair!==undefined&&sys.cr>0&&sys.owner===w.e)continue;
      w.left -= dt;
      if (w.left > 0) continue;
      sys.work.splice(i, 1);
      const builder=Number.isSafeInteger(w.builder)?builders?.get(sys.id)?.find(f=>f.id===w.builder&&f.e===w.e):null;
      if(w.key==='notron_kale'||w.repair!==undefined){
        if(builder){
          delete builder.building;
          for(const ship of builder.ships)if(ship.busy===sys.id)delete ship.busy;
        }
      }
      const e = G.emps[w.e];
      if (!e || e.dead) continue;
      const S = STRUCTS[w.key];
      if(w.repair!==undefined){
        if(sys.owner===e.id&&builder)defenseRepairTarget(sys,w.key,w.repair)?.fix(w.damage);
        continue;
      }
      /* C16: yabancılaşan sisteme normal yapı da kurucu adına yazılmaz (özel materyal modeli). */
      if(sys.owner>=0&&sys.owner!==e.id||w.key==='gal_banka'&&sys.owner!==e.id||S.deposit&&!sys.planets.some(p=>p.strategic===S.deposit&&!p.shattered)){
        /* ÖZEL-MATERYAL-EKONOMİSİ.0 (8): yabancı toprağa / parçalanmış yatağa yapı yazılmaz; ödenen bedel iade edilmez, sahibi bilgilendirilir. */
        if (w.e === 0) say(S.n + ' tamamlanamadı — ' + sys.name + (sys.owner>=0&&sys.owner!==e.id?' artık yabancı toprak':' yatağı kalmadı') + '; ödenen bedel geri gelmez', 'war');
        continue;
      }
      if(w.key==='notron_kale'){
        restoreLegacyNeutron(sys);
        const field=sys.neutron||(sys.neutron={next:1,units:[]});
        field.units.push({id:field.next++,damage:0});
      }else{
        sys.built = sys.built || {};
        sys.built[w.key] = e.id;
      }
      if(Number.isSafeInteger(w.remoteTask)&&typeof RemoteConstruction!=='undefined')RemoteConstruction.completed(sys,w);
      G._structAt = -1;                     // indeks geçersiz
      cultureStructDone(e,sys,w.key);
      if (S.sp === 'claim' && sys.owner < 0) territoryOwnerSet(sys, e.id);
      if (S.sp === 'def') sys.def = sysDefense(sys);
      recalcMods(e);
      if (w.e === 0) say(S.n + ' tamamlandı — ' + sys.name, 'win');
    }
  }
}
/* Yapıların imparatorluk geneli etkileri.
   Eskiden her imparatorluk için TÜM galaksi taranıyordu (9×88 geçiş).
   Artık ay başına tek geçişte hepsi birden hesaplanıp önbelleğe alınır. */
const STRUCT_MATERIAL_SITES=new WeakMap();
function strategicOrbitalSites(e){return STRUCT_MATERIAL_SITES.get(structBonus(e))||[];}
function rebuildStructIndex(){
  const idx = {};
  for (const sys of G.sys){
    if (!sys.built) continue;
    for (const k in sys.built){
      const owner = sys.built[k];
      if (owner === undefined) continue;
      const S = STRUCTS[k];
      if (!S) continue;
      /* C16: yabancı sistemde kalan eski kurucu değeri (eski kayıt; kayıt göçü yok) gelir / bonus üretmez. */
      if (sys.owner >= 0 && sys.owner !== owner) continue;
      if (sys.cOff && cultureOff(sys,k)) continue;   /* SM1: aksatılmış tesis üretmez, bakım da istemez */
      const b = idx[owner] || (idx[owner] = {min:0, ene:0, ara:0, role:0, sensor:0, gate:[], dyson:0});
      if(S.deposit&&G.cfg.strategic&&G.emps[owner]?.techs[S.tech]&&(sys.owner<0||sys.owner===owner)&&!sys.cr&&sys.planets.some(p=>p.strategic===S.deposit&&!p.shattered&&!strategicColonyMineActive(p,S.deposit))){
        if(!STRUCT_MATERIAL_SITES.has(b))STRUCT_MATERIAL_SITES.set(b,[]);
        STRUCT_MATERIAL_SITES.get(b).push(S.deposit);
      }
      if (S.g) for (const r in S.g){
        let kat = 1;
        /* ═══ FAZ 77C: YILDIZ YİYEN CEZASI ═══
           DÜZELTME: ceza gezegen binalarına (BUILDINGS.maden)
           değil, UZAYDAKİ maden istasyonlarına uygulanır.
           Yıldız Yiyen sıradan madenciliği küçümser — kaynağı
           gezegenin kendisini yutarak alır. */
        /* DÜZELTME: bu kapsamda `e` yok — sahip `owner` id'sinde.
           60 yıllık koşuda rebuildStructIndex'i çökertiyordu. */
        const sahip = G.emps[owner];
        if (k === 'maden_ist' && sahip && typeof hasCivic === 'function' &&
            hasCivic(sahip, 'devourer'))
          kat = (typeof DEVOUR_MINE_EFF !== 'undefined') ? DEVOUR_MINE_EFF : .40;
        b[r] = (b[r]||0) + S.g[r] * kat;
      }
      if (S.sp === 'role') b.role++;
      if (S.sp === 'sensor') b.sensor++;
      if (S.sp === 'gate') b.gate.push(sys.id);
      if (S.sp === 'panopt') b.panopt = (b.panopt || []).concat([sys.id]);
      if (S.sp === 'dyson') b.dyson++;
    }
  }
  G._structIdx = idx;
  G._structAt = G.day;
  return idx;
}
const EMPTY_STRUCT = {min:0, ene:0, ara:0, role:0, sensor:0, gate:[], dyson:0};
function structBonus(e){
  if (G._structAt !== G.day || !G._structIdx) rebuildStructIndex();
  return G._structIdx[e.id] || EMPTY_STRUCT;
}
function structDefense(sys){
  let d = neutronDefensePower(sys);
  if (sys.built) for (const k in sys.built){
    if (sys.built[k] === undefined) continue;
    const S = STRUCTS[k];
    if (S && S.def && (!S.material||G.cfg.strategic&&sys.built[k]===sys.owner&&G.emps[sys.owner]?.techs[S.tech])) d += S.def;
  }
  return d;
}
/* ═══════════════════════════════════════════════════════════════════
   FAZ 47 — TERSANE SAYISI
   Kendi sistemlerinde her zaman, yabancı sistemlerde yalnız 2.
   seviye istihbaratla görünür. Askerî planlama için kritik bilgi.
   ═══════════════════════════════════════════════════════════════════ */
function shipyardOwner(sys){
  if(!sys)return -1;
  // Sahipsiz sistemde halkanın sahibi üretim yapabilir. Sistem sahiplenilmiş sayılmaz.
  const owner=sys.owner>=0?sys.owner:sys.built?.tersane_h;
  return Number.isInteger(owner)&&owner>=0&&G.emps[owner]&&!G.emps[owner].dead?owner:-1;
}

/* Oyuncu bu sistemin tersanelerini görebiliyor mu? */
function yardVisible(sys){
  const owner=shipyardOwner(sys);
  if(owner<0)return false;
  if(owner===G.p.id)return true;
  const lvl = (typeof intelOf === 'function') ? intelOf(G.p,owner) : 0;
  return lvl >= 2;
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 48 — FİLO LOJİSTİĞİ
   İkmal: filodaki kayıpları en yakın tersanelere sipariş eder.
   Rally: yeni gemiler toplanma noktasına otomatik intikal eder.
   ═══════════════════════════════════════════════════════════════════ */
const FLEET_SOFT_CAP = 30;        // "tam filo" referansı

/* Filonun eksiği: en kalabalık gemi sınıfına göre tamamlanır */
function pendingFleetShips(e,f){
  const counts=fleetPendingCounts(e,f);
  return counts.queued+counts.inTransit;
}
function fleetPendingCounts(e,f){
  let queued=0,inTransit=0;
  for (const s of G.sys) if(s.queue?.length&&shipyardOwner(s)===e.id) for (const q of s.queue){
    const d=Object.prototype.hasOwnProperty.call(q,'delivery') ? q.delivery : s.rally && s.rally[e.id];
    if (q.e===e.id && d && d.fleet===f.id && SHIPS[q.cls] &&
        (SHIPS[q.cls].dmg>0 || SHIPS[q.cls].rol==='ordu')) queued++;
  }
  for (const x of G.fleets) if (x!==f && x.e===e.id && x.joinFleet===f.id) inTransit+=x.ships.length;
  return {queued,inTransit};
}
function fleetDeliveryTarget(e,f){
  if (!e || e.dead || G.emps[e.id]!==e || !f || !G.fleets.includes(f) ||
      f.e!==e.id || !f.ships || !f.ships.length) return null;
  const sid=f.mv ? f.mv.to : f.sys;
  return Number.isInteger(sid) && G.sys[sid] ? sid : null;
}
function canShipToFleet(e,sys,cls,f){
  const target=fleetDeliveryTarget(e,f);
  if (target===null || hasShipment(f) || shipyardOwner(sys)!==e.id || !SHIPS[cls]) return false;
  // Ana filonun ricat ayrıcalığı yeni gemiye taşınmaz.
  return findPathAllowed(e,{ships:[{c:cls}],e:e.id},sys.id,target)!==null;
}
function queueFleetShip(e,sys,cls,f){
  if (!canShipToFleet(e,sys,cls,f) || !queueShip(e,sys,cls)) return false;
  sys.queue[sys.queue.length-1].delivery={fleet:f.id};
  return true;
}
// Saf özet: panel ve sipariş aynı kadro/araştırma hesabını kullanır.
function fleetReinforcementStatus(e,f){
  if(fleetDeliveryTarget(e,f)===null)return {ok:false,why:'Geçerli kendi filon yok'};
  if(hasShipment(f))return {ok:false,why:'Önce bu filonun sevkiyatını tamamla veya iptal et'};
  if(f.composition)return fleetCompositionStatus(e,f);
  const target=Math.min(FLEET_SOFT_CAP,Math.max(1,Math.floor(Number.isFinite(f.capTarget)?f.capTarget:FLEET_SOFT_CAP)));
  const {queued,inTransit}=fleetPendingCounts(e,f),current=f.ships.length;
  const beklenen=queued+inTransit,missing=Math.max(0,target-current-beklenen);
  const counts={};
  for(const sh of f.ships)counts[sh.c]=(counts[sh.c]||0)+1;
  let cls=null,en=0;
  for(const k in counts)if(SHIPS[k]&&SHIPS[k].rol==='sav'&&!SHIPS[k].crisisOnly&&counts[k]>en){en=counts[k];cls=k;}
  const data={target,current,queued,inTransit,beklenen,missing,cls};
  if(!missing)return {...data,ok:false,why:beklenen?'Eksik gemiler zaten siparişte veya yolda':'Filo zaten dolu'};
  if(!cls)return {...data,ok:false,why:'Bu filo savaş gemisi ikmali alamaz'};
  const access=shipBuildAccess(e,cls);
  return {...data,...access};
}
/* 93C: sınıf kadrosu v8 filonun isteğe bağlı composition alanıdır.
   Eski filolar, oyuncu kaydedene kadar eski baskın-sınıf hesabını korur. */
function fleetTemplateClasses(){
  return Object.keys(SHIPS).filter(c=>!SHIPS[c].crisisOnly && (SHIPS[c].rol==='sav'||SHIPS[c].rol==='ordu'));
}
function validFleetTemplate(raw){
  return !!raw && typeof raw==='object' && !Array.isArray(raw) &&
    Object.keys(raw).every(c=>fleetTemplateClasses().includes(c) && Number.isSafeInteger(raw[c]) && raw[c]>=0) &&
    Number.isSafeInteger(Object.values(raw).reduce((a,b)=>a+b,0));
}
function setFleetTemplate(e,f,counts,auto){
  if(fleetDeliveryTarget(e,f)===null || hasShipment(f) || f.federal || f.guardLocked)
    return {ok:false,why:'Bağımsız kendi filonu seç'};
  if(!validFleetTemplate(counts) || typeof auto!=='boolean')
    return {ok:false,why:'Sınıf adetleri ve toplam güvenli, negatif olmayan tam sayılar olmalı'};
  f.composition={counts:{...counts},auto,next:G.day};
  return {ok:true};
}
function restoreFleetTemplates(){
  for(const f of G.fleets){
    const t=f.composition;
    if(!t)continue;
    if(!validFleetTemplate(t.counts) || hasShipment(f) || f.federal || f.guardLocked){delete f.composition;continue;}
    f.composition={counts:{...t.counts},auto:t.auto===true,
      next:Number.isFinite(t.next)?clamp(t.next,0,G.day+5):G.day,
      ...(typeof t.reason==='string'?{reason:t.reason.slice(0,180)}:{}),
      ...(G.emps[f.e]&&G.emps[f.e].ai&&typeof t.aiDesign==='string'&&t.aiDesign.length<100?{aiDesign:t.aiDesign}:{})};
  }
}
function fleetCompositionStatus(e,f){
  if(fleetDeliveryTarget(e,f)===null || hasShipment(f))return {ok:false,why:'Geçerli bağımsız filo yok'};
  const counts=f.composition && f.composition.counts;
  if(!validFleetTemplate(counts))return {ok:false,why:'Önce bileşimi kaydet'};
  const rows=fleetTemplateClasses().map(cls=>({cls,target:counts[cls]||0,current:0,queued:0,inTransit:0,waiting:0}));
  const by=Object.fromEntries(rows.map(r=>[r.cls,r]));
  for(const sh of f.ships)if(by[sh.c])by[sh.c].current++;
  for(const sys of G.sys)if(sys.queue?.length&&shipyardOwner(sys)===e.id)for(const q of sys.queue){
    const d=Object.prototype.hasOwnProperty.call(q,'delivery')?q.delivery:sys.rally&&sys.rally[e.id];
    // Captured yard jobs can no longer produce for this owner.
    if(q.e===e.id && d && d.fleet===f.id && by[q.cls])by[q.cls].queued++;
  }
  for(const x of G.fleets){
    if(x===f || x.e!==e.id || x.joinFleet!==f.id)continue;
    for(const sh of x.ships)if(by[sh.c]){
      by[sh.c].inTransit++;
      if(!x.mv && !x.path.length)by[sh.c].waiting++;
    }
  }
  for(const r of rows){
    r.missing=Math.max(0,r.target-r.current-r.queued-r.inTransit);
    r.excess=Math.max(0,r.current+r.queued+r.inTransit-r.target);
    const access=shipBuildAccess(e,r.cls);r.buildable=access.ok;r.why=access.why||'';
  }
  const data={rows,auto:f.composition.auto===true};
  for(const k of ['target','current','queued','inTransit','waiting','missing','excess'])data[k]=rows.reduce((n,r)=>n+r[k],0);
  data.beklenen=data.queued+data.inTransit;
  data.ok=rows.some(r=>r.missing && r.buildable);
  data.why=data.ok?'':data.missing?(rows.find(r=>r.missing)||{}).why:
    (data.beklenen?'Eksik gemiler zaten siparişte veya yolda':'Bileşim tamam');
  return data;
}
// Known hostiles only: no hidden enemy fleet information for the player.
/* REINF-ROUTE.0: MP uzak insanın filo tehdidi, haritasını kuran aynı görünürlükten (humanVisionContext: kendi sensör menzili +
   etkin müttefik / vasal sensör paylaşımı) gelir; yalnız ŞU AN görünen filo sayılır, görünürlükten çıkan filonun konumu sızmaz.
   explorationContext → reinforcementThreats iç çağrısı bayrakla eski kümeyi kullanır (sonsuz döngü yok). AI ve devlet 0 aynen. */
let REINF_VIS_BUSY=false;
function reinforcementThreats(e,claims=borderClaimRows()){
  const blocked=new Set();
  const known=s=>e.id===0?pSeen(s):(s.seen||[]).includes(e.id);
  let visible=new Set();
  if(e.id!==0 && !e.ai && !REINF_VIS_BUSY){
    REINF_VIS_BUSY=true;try{visible=humanVisionContext(e).visible;}finally{REINF_VIS_BUSY=false;}
  } else if(e.id!==0){
    for(const s of G.sys)if(s.owner===e.id)visible.add(s.id);
    for(const f of G.fleets)if(f.e===e.id && f.sys>=0)visible.add(f.sys);
    for(const id of [...visible])if(!G.sys[id].nebulaS)for(const n of G.sys[id].lanes)visible.add(n);
  }
  blocked.owned=new Set();   /* REINF-ROUTE.0: kolonili (s.owner) düşman sistemleri; yalnız toprak iddiası (claimOf) olanlar bu kümede değil */
  for(const s of G.sys){
    const owner=s.owner>=0?s.owner:claimOf(s,claims);
    if(known(s) && owner>=0 && owner!==e.id && hostile(e.id,owner)){blocked.add(s.id);if(s.owner>=0)blocked.owned.add(s.id);}
  }
  blocked.armed=new Set();   /* REINF-ROUTE.0: görünür silahlı düşman filosunun sistemleri ayrıca (sahiplikten ayrı) */
  blocked.held=new Set();for(const x of G.fleets)if(x.e===e.id && x.sys>=0 && !x.mv && x.ships.length && isArmed(x))blocked.held.add(x.sys);   /* kendi silahlı filonun tuttuğu sistemler */
  for(const x of G.fleets)if(x.e!==e.id && x.sys>=0 && x.ships.length && isArmed(x) &&
    hostile(e.id,x.e) && (e.id===0?pVis(G.sys[x.sys]):visible.has(x.sys))){blocked.add(x.sys);blocked.armed.add(x.sys);}
  return blocked;
}
/* REINF-ROUTE.0 — insan oyuncunun takviyesi: düşman SAHİPLİĞİ / toprak iddiası tek başına rotayı kapatmaz. Görünür silahlı düşman
   filosu olan sistem her zaman kapalıdır (güvenli yaklaşım yok). Onun dışında geçilebilir: ana filonun bulunduğu (kuşattığı / işgal
   ettiği) hedef sistem, yalnız toprak iddiasındaki (kolonisiz) düşman sistemi ve kendi silahlı filonun tuttuğu düşman sistemi. Kolonili
   düşman sistemleri (gezegen savunması) ara durak olarak kaçınılmaya devam eder. Karar yalnız oyuncunun bildiği sahiplik ve gördüğü
   filolarla verilir. AI'nın seçimi değişmez (askerî strateji ayrı faz kararı). */
function reinforcementPassable(e,threats,id,target){
  if(!e||e.ai||!threats.has(id)||!threats.armed||threats.armed.has(id))return false;
  return id===target||!threats.owned.has(id)||threats.held.has(id);
}
/* One reverse, time-weighted graph per class, shared by every candidate yard.
   No per-ship or per-yard Dijkstra. Gate edges and live border rules included.
   ETA is a snapshot: target's next arrival, current speed and queue state. */
function reinforcementRoutes(e,ships,target,fleet){
  const n=G.sys.length,eta=Array(n).fill(Infinity),next=Array(n).fill(-1),done=Array(n).fill(false);
  const threats=reinforcementThreats(e),gates=G.sys.map(s=>hasUsableGate(e,s));
  const probe={e:e.id,ships,sys:0,path:[],ord:null},ends=culturePortalUser(fleet||probe)?culturePortalEnds():null;
  const speeds=G.sys.map(s=>{probe.sys=s.id;return Math.max(.001,fleetSpeed(probe));});
  const incoming=Array.from({length:n},()=>[]);
  for(const s of G.sys)for(const to of s.lanes)if(G.sys[to])incoming[to].push(s.id);
  const bad=id=>threats.has(id)&&!reinforcementPassable(e,threats,id,target);
  if(!G.sys[target] || bad(target))return {eta,next};
  eta[target]=0;
  for(let k=0;k<n;k++){
    let v=-1,best=Infinity;
    for(let i=0;i<n;i++)if(!done[i]&&eta[i]<best){v=i;best=eta[i];}
    if(v<0)break;done[v]=true;
    const sources=new Set(incoming[v]);
    if(gates[v])for(let i=0;i<n;i++)if(gates[i])sources.add(i);
    if(ends)for(const u of ends.get(v)||[])if(!done[u]&&!bad(u)&&!bad(v)&&pathAllowed(e,probe,[v],u)&&eta[v]+1<eta[u]){eta[u]=eta[v]+1;next[u]=v;}
    for(const u of sources){
      if(u===v || done[u] || bad(u) || bad(v))continue;
      if(!pathAllowed(e,probe,[v],u))continue;
      const gateLeg=!!(gates[u]&&gates[v]),len=gateLeg ? .1 :Math.max(.1,dist(G.sys[u],G.sys[v]));
      // During a leg fleetSpeed uses the arrival nebula once sys becomes -1.
      // C5: röleli bacakta aynı iki uç hızı bacak bağlamıyla (rölesiz bacakta eski değer).
      const cost=!gateLeg&&relayLegBonus(e,u,v,false)?len/Math.max(.001,Math.min(fleetSpeed({...probe,sys:u},{from:u,to:v,gate:false}),fleetSpeed({...probe,sys:v},{from:u,to:v,gate:false}))):len/Math.min(speeds[u],speeds[v]);
      if(eta[v]+cost<eta[u]){eta[u]=eta[v]+cost;next[u]=v;}
    }
  }
  return {eta,next};
}
function reinforcementRoute(e,f,from,target){
  const r=reinforcementRoutes(e,f.ships,target,f);
  if(!Number.isFinite(r.eta[from]))return null;
  const path=[];let at=from;
  while(at!==target && path.length<G.sys.length){at=r.next[at];if(at<0)return null;path.push(at);}
  return at===target?path:null;
}
function shipmentRoute(e,f,from,target){
  return f.shipment&&f.shipment.safe ? reinforcementRoute(e,f,from,target):findPathAllowed(e,f,from,target);
}
function shipmentRouteBlocker(e,f,target,safe){
  const known=id=>G.sys[id]?.seen?.includes(e.id)||G.sys[id]?.owner===e.id;
  const raw=findPath(f.sys,target,e,id=>known(id));
  if(!raw)return 'Keşfedilmiş hiper-yollar hedefe bağlanmıyor';
  const legal=findPath(f.sys,target,e,(id,from)=>known(id)&&pathAllowed(e,f,[id],from));
  if(legal)return safe?'Bilinen düşman tehdidi — güvenli rota yok':'Rota kapalı';
  let from=f.sys;
  for(const id of raw){
    if(!pathAllowed(e,f,[id],from))return 'Askerî geçiş izni yok — '+G.sys[id].name+' (son açık sistem: '+G.sys[from].name+')';
    from=id;
  }
  return 'Bilinen güzergâh erişilemiyor';
}
function yardCompletionSlots(e,sys){
  const slots=Array(yardCount(sys)).fill(0);
  for(const q of sys.queue||[]){
    if(q.e!==e.id || fleetDelivery(sys,q)?.hold || !shipBuildAccess(e,q.cls).ok)continue;
    const at=slots.indexOf(Math.min(...slots));
    if(at>=0)slots[at]+=Math.max(0,Number.isFinite(q.left)?q.left:0);
  }
  return slots;
}
function reinforceFleet(e,f,options={}){
  const status=fleetReinforcementStatus(e,f);
  if(!status.ok)return {ok:false,why:status.why};
  const owned=G.sys.filter(s=>shipyardOwner(s)===e.id&&hasYard(s));
  if(!owned.length)return {ok:false,why:'Kullanılabilir kendi tersanen yok'};
  const yards=owned.filter(s=>!(s.yardLock&&s.yardLock>(G.memAge||0)));
  if(!yards.length)return {ok:false,why:'Tersanelerin sabotaj nedeniyle kapalı'};
  const rows=status.rows||[{cls:status.cls,missing:status.missing,buildable:true}];
  const target=fleetDeliveryTarget(e,f),slots=new Map(yards.map(s=>[s.id,yardCompletionSlots(e,s)]));
  const limit=Number.isInteger(options.limit)?clamp(options.limit,1,30):30;
  let siparis=0,reason='',accessible=false;const orders=[];
  // Large hulls first; subsequent orders see reservations made earlier in this batch.
  const todo=rows.filter(r=>r.missing&&r.buildable&&(!options.cls||options.cls===r.cls))
    .sort((a,b)=>SHIPS[b.cls].sz-SHIPS[a.cls].sz||a.cls.localeCompare(b.cls));
  for(const row of todo){
    if(siparis>=limit)break;
    if(!canBuildShip(e,row.cls)){reason='Kaynak yetersiz';continue;}
    const routes=reinforcementRoutes(e,[{c:row.cls}],target);
    const days=shipProductionDays(e,row.cls);
    for(let i=0;i<row.missing && siparis<limit;i++){
      let best=null;
      for(const sys of yards){
        if(!Number.isFinite(routes.eta[sys.id]))continue;
        accessible=true;
        const free=slots.get(sys.id),slot=free.indexOf(Math.min(...free));
        if(Number.isFinite(options.maxWait)&&free[slot]>options.maxWait)continue;
        const arrival=free[slot]+days+routes.eta[sys.id];
        if(!best || arrival<best.arrival || (arrival===best.arrival&&sys.id<best.sys.id))best={sys,slot,arrival,wait:free[slot],travel:routes.eta[sys.id]};
      }
      if(!best){reason='Filoya giden rota kapalı veya tehlikeli — ulaşabilen tersane yok';break;}
      if(options.automatic && navyAsleep(e).uyku){reason='Otomatik takviye kasa / kapasite sınırında bekliyor';break;}
      // AI keeps its existing strategic resource reserve in addition to class cost.
      const cost=shipCost(e,row.cls);
      if(options.reserve && (e.res.ala||0)-(cost.ala||0)<options.reserve){reason='Stratejik alaşım rezervi';break;}
      if(!queueShip(e,best.sys,row.cls,!!options.automatic)){reason='Kaynak yetersiz';break;}
      const q=best.sys.queue[best.sys.queue.length-1];
      q.delivery={fleet:f.id,safe:true};
      slots.get(best.sys.id)[best.slot]+=days;
      orders.push({cls:row.cls,sys:best.sys.id,wait:best.wait,build:days,travel:best.travel,eta:best.arrival});siparis++;
    }
  }
  const kalan=Math.max(0,status.missing-siparis);
  if(!siparis)return {ok:false,why:reason||(!accessible?'Filoya giden rota kapalı — ulaşabilen tersane yok':'Kaynak yetersiz')};
  return {ok:true,siparis,cls:status.cls,eksik:status.missing,beklenen:status.beklenen,kalan,orders,why:reason};
}
// At most one player fleet / whole game day, four purchases / five days per fleet.
// The cursor is a transient scheduling hint; load does not reset saved fleet deadlines.
let fleetAutoWorld=null,fleetAutoDay=-Infinity;
function fleetAutoReinforceTick(){
  if(fleetAutoWorld!==G.sys){fleetAutoWorld=G.sys;fleetAutoDay=-Infinity;}
  if(Math.floor(G.day)<=fleetAutoDay)return;
  fleetAutoDay=Math.floor(G.day);
  /* REINF-ROUTE.0: her insan devlet (tek oyunculuda yalnız devlet 0; MP'de uzak insanlar da) — p39'da uzak insanın Otomatik Takviyesi hiç sipariş vermiyordu.
     Devlet başına günde en çok bir filo (devlet 0 için eski kural aynen). */
  const human=id=>{const e=G.emps[id];return !!e&&!e.ai&&!e.dead&&!e.wild&&!e.crisisSide;};
  const candidates=G.fleets.filter(f=>human(f.e) && f.composition && f.composition.auto &&
    f.composition.next<=G.day && f.ships.length && !hasShipment(f) && !f.federal && !f.guardLocked);
  candidates.sort((a,b)=>a.composition.next-b.composition.next||a.id-b.id);
  const done=new Set();
  for(const f of candidates){
    if(done.has(f.e))continue;done.add(f.e);const e=G.emps[f.e];
    f.composition.next=G.day+5;
    const sleep=navyAsleep(e);
    if(sleep.uyku){f.composition.reason=sleep.why==='kasa'?'Alaşım rezervi yetersiz — otomatik üretim bekliyor':'Donanma kapasitesi dolu — otomatik üretim bekliyor';continue;}
    const result=reinforceFleet(e,f,{limit:4,automatic:true});
    f.composition.reason=result.ok?'Üretim sürüyor; gemiler otomatik bu filoyu izler':result.why;
  }
}

/* Genel toplanma tercihi özel siparişlere geriye dönük uygulanmaz. */
function setRally(e,sys,hedefSysId){
  if (!e || e.dead || G.emps[e.id]!==e || !sys || G.sys[sys.id]!==sys || shipyardOwner(sys)!==e.id)
    return {ok:false,why:'Kendi tersane sistemini seç'};
  if (hedefSysId!==null && hedefSysId!==undefined &&
      (!Number.isInteger(hedefSysId) || !G.sys[hedefSysId])) return {ok:false,why:'Geçerli hedef seç'};
  sys.rally=sys.rally || {};
  if (hedefSysId===null || hedefSysId===undefined){delete sys.rally[e.id];return {ok:true,temizlendi:true};}
  sys.rally[e.id]={sys:hedefSysId};
  return {ok:true,hedef:hedefSysId};
}

function hasStructYard(sys,owner=shipyardOwner(sys)){
  return owner>=0&&sys.built?.tersane_h===owner;
}

/* ---------- GEZEGEN KARAKTERİ ----------
   Koloniler sessizce tarih biriktirir. Belli eşiklerde tek bir
   karakter etiketi kazanırlar. Oyuncu yönetmez, sadece görür.   */
const PLANET_TRAITS = {
  sadik  :{n:'Sadık',        ico:'🕊', d:'40+ yıl kesintisiz barış: +12 istikrar, isyan olmaz.',
           stab:12, prod:0,   grow:0,   def:0},
  celik  :{n:'Çelikleşmiş',  ico:'⚔', d:'3+ kuşatma atlattı: savunma +%30, üretim −%5.',
           stab:4,  prod:-.05,grow:0,   def:.30},
  asi    :{n:'Asi',          ico:'🔥', d:'2+ kez el değiştirdi: istikrar −10, üretim +%10.',
           stab:-10,prod:.10, grow:0,   def:0},
  kadim  :{n:'Kadim',        ico:'🏛', d:'60+ yıl aynı sahipte: tüm üretim +%12.',
           stab:6,  prod:.12, grow:0,   def:.10},
  lanetli:{n:'Lanetli',      ico:'☠', d:'3+ kriz/salgın yaşadı: nüfus artışı −%15.',
           stab:-4, prod:0,   grow:-.15,def:0}
};

function planetHist(col){
  if (!col.hist) col.hist = {peace:0, own:0, flips:0, sieges:0, crises:0};
  return col.hist;
}
function planetTrait(col){
  return (col && col.pt && PLANET_TRAITS[col.pt]) ? PLANET_TRAITS[col.pt] : null;
}
/* aylık birikim ve etiket ataması */
function planetCharTick(){
  const fast = {};
  for (const e of G.emps) if (!e.dead) fast[e.id] = hasCivic(e,'heritage') ? 2 : 1;
  for (const sy of G.sys){
    for (const pl of sy.planets){
      if (!pl.col || pl.owner < 0) continue;
      const h = planetHist(pl.col);
      const mult = fast[pl.owner] || 1;
      h.own += mult;
      const underSiege = G.fleets.some(f => f.e !== pl.owner && f.sys === sy.id &&
                          isArmed(f) && G.emps[f.e] && G.emps[f.e].war[pl.owner]);
      if (underSiege){ h.peace = 0; h.siegeRun = (h.siegeRun||0) + 1; }
      else {
        h.peace += mult;
        if (h.siegeRun){ h.sieges++; h.siegeRun = 0; }
      }
      // etiket ataması — tek etiket, en güçlü koşul kazanır
      if (h.flips >= 2)            pl.col.pt = 'asi';
      else if (h.crises >= 3)      pl.col.pt = 'lanetli';
      else if (h.sieges >= 3)      pl.col.pt = 'celik';
      else if (h.own >= 720)       pl.col.pt = 'kadim';    // 60 yıl
      else if (h.peace >= 480)     pl.col.pt = 'sadik';    // 40 yıl
    }
  }
}
/* sistem/koloni el değiştirince ve kriz yaşanınca çağrılır */
function planetFlip(pl){
  pl.shareRev = (pl.shareRev || 0) + 1;
  if (!pl.col) return;
  const h = planetHist(pl.col);
  h.flips++; h.peace = 0; h.own = 0;
  if (h.flips >= 2) pl.col.pt = 'asi';
}
function planetCrisis(pl){
  if (!pl || !pl.col) return;
  const h = planetHist(pl.col);
  h.crises++;
  if (h.crises >= 3 && pl.col.pt !== 'asi') pl.col.pt = 'lanetli';
}
/* =====================================================================
   OYUN SONU KRİZİ VE KAYIP UYGARLIK KALINTILARI
   İkisi de kurulum ekranından ayarlanabilir.
   ===================================================================== */

/* FAZ 39: test bayrağı — Koruyucu'yu zorla zalim yapar. Varsayılan KAPALI. */
let DEBUG_FORCE_TYRANT = false;

const CRISIS_TIMING = {
  kapali:{n:'KAPALI', yil:0,  d:'Kriz hiç gelmez — saf inşa oyunu'},
  erken :{n:'ERKEN',  yil:16, d:'110–150. ay · yaklaşık 2219–2222'},
  normal:{n:'NORMAL', yil:26, d:'150–200. ay · yaklaşık 2222–2226'},
  gec   :{n:'GEÇ',    yil:38, d:'230–290. ay · yaklaşık 2229–2234'},
  /* FAZ 33: oyun sonu krizi — imparatorluklar zirveye ulaşsın,
     konsey otursun, sonra Hiçlik Sürüsü gelsin. */
  sonoyun:{n:'OYUN SONU', yil:80, d:'930–1020. ay · yaklaşık 2287–2295'}
};
const RUIN_LEVELS = {
  yok  :{n:'YOK',   say:0, d:'Kalıntı yok'},
  az   :{n:'AZ',    say:2, d:'En çok 2 kalıntı · uygun boş sistemlerde'},
  orta :{n:'ORTA',  say:4, d:'En çok 4 kalıntı · uygun boş sistemlerde'},
  cok  :{n:'ÇOK',   say:7, d:'En çok 7 kalıntı · uygun boş sistemlerde'}
};

/* ---------- KAYIP UYGARLIK KALINTILARI ----------
   Uykuda ama çok güçlü savunma sistemleri. Erken oyunda geçilmez,
   geç oyunda değerli hedef. Yıkan büyük ödül alır.              */
const RUIN_REWARDS = [
  {k:'tech',   n:'Kayıp Arşiv',      d:'İki teknoloji bedava'},
  {k:'mega',   n:'Mega Yapı Planı',  d:'Kalıcı inşaat verimliliği bonusu'},
  {k:'fleet',  n:'Hayalet Donanma',  d:'Terk edilmiş savaş filosu senin olur'},
  {k:'boost',  n:'Kadim Motorlar',   d:'Kalıcı +%15 filo hızı ve +%10 gövde'},
  {k:'wealth', n:'Hazine Odası',     d:'Büyük kaynak yığını'}
];

function initRuins(cfg, rnd){
  G.ruins = [];
  const lvl = RUIN_LEVELS[cfg.ruins || 'orta'];
  if (!lvl || !lvl.say) return;
  // anavatanlardan uzak, sahipsiz sistemler
  const free = G.sys.filter(sy => sy.owner < 0 && !sy.nest &&
    G.emps.every(em => em.wild || em.home < 0 || hopDist(em.home, sy.id, 2) > 2));
  shuffle(rnd, free);
  for (let i = 0; i < Math.min(lvl.say, free.length); i++){
    const sy = free[i];
    const rw = RUIN_REWARDS[Math.floor(rnd()*RUIN_REWARDS.length)];
    sy.ruin = {hp: 2600 + Math.floor(rnd()*1800), max: 0, rw: rw.k, awake: false};
    sy.ruin.max = sy.ruin.hp;
    G.ruins.push(sy.id);
  }
}
function ruinDefense(sys){
  if (!sys.ruin) return 0;
  // uyandırılmamış kalıntı da caydırıcıdır
  return Math.max(0, sys.ruin.hp) * (sys.ruin.awake ? .55 : .35);
}
function ruinReward(e, sys){
  const key = sys.ruin ? sys.ruin.rw : null;
  const rw = RUIN_REWARDS.find(r => r.k === key);
  let msg = '';
  switch(key){
    case 'tech': {
      let got = [];
      for (const b of ['fiz','top','muh']){
        const av = availTechs(e, b);
        if (av.length && got.length < 2){ grantResearchTech(e,av[0],'ruin'); got.push(TECHS[av[0]].n); }
      }
      recalcMods(e);
      msg = got.length ? 'Kayıp arşiv açıldı: ' + got.join(', ') + ' bedava kazanıldı.'
                       : 'Arşiv bildiklerimizi doğruladı: +900 araştırma.';
      if (!got.length) e.res.ara += 900;
      break;
    }
    case 'mega':
      e.extra = e.extra || {};
      e.extra.megaBoost = true;
      msg = 'Mega yapı planları çözüldü: kalıcı inşaat verimliliği bonusu; mevcut maliyet ve süre indirimlerine eklenir.';
      break;
    case 'fleet': {
      const ships = [{c:'zir'},{c:'kru'},{c:'kru'},{c:'muh'},{c:'muh'}];
      newFleet(e, sys.id, ships, e.ai ? null : 'Hayalet Donanma');
      msg = 'Terk edilmiş bir donanma devralındı: 1 Zırhlı, 2 Kruvazör, 2 Muhrip.';
      break;
    }
    case 'boost':
      e.extra = e.extra || {};
      e.extra.spdMul = (e.extra.spdMul||0) + .15;
      e.extra.hullMul = (e.extra.hullMul||0) + .10;
      recalcMods(e);
      msg = 'Kadim motor teknolojisi: kalıcı +%15 filo hızı, +%10 gövde.';
      break;
    case 'wealth':
      e.res.min += 2200; e.res.ala += 700; e.res.ene += 1500; e.res.ara += 600;
      msg = 'Hazine odası boşaltıldı: +2200 mineral, +700 alaşım, +1500 enerji, +600 araştırma.';
      break;
  }
  if (e.id === 0) say('KALINTI ÇÖZÜLDÜ — ' + (rw ? rw.n : '') + ': ' + msg, 'win');
  else say((rw?rw.n:'Bir kalıntı') + ' ' + e.name + ' tarafından ele geçirildi', 'war');
}

/* ---------- OYUN SONU KRİZİ ---------- */
function crisisYear(){
  const t = CRISIS_TIMING[(G.cfg && G.cfg.crisis) || 'normal'];
  return t ? t.yil : 40;
}
function crisisActive(){ return !!(G.crisis && G.crisis.stage > 0 && !G.crisis.over); }

/* Krizin doğuş penceresi TUR (ay) cinsindendir; her oyunda pencere
   içinde rastgele bir noktada belirir, böylece tarih ezberlenemez.
   Faz 5 hedefi: normal ayarda 150–200. tur arası. */
const CRISIS_WINDOW = {
  erken : [110, 150],
  normal: [150, 200],
  gec   : [230, 290],
  sonoyun: [930, 1020]        // FAZ 33: 77–85. yıl arası
};
function initCrisis(){
  const key = (G.cfg && G.cfg.crisis) || 'normal';
  if (key === 'kapali' || G.cfg?.crisisPower === 'kapali' || !crisisYear()){ G.crisis = null; return; }
  const w = CRISIS_WINDOW[key] || CRISIS_WINDOW.normal;
  const atMonth = w[0] + Math.floor(rnd() * (w[1] - w[0] + 1));
  G.crisis = {stage:0, at: 2210 + Math.round(atMonth / 12), atMonth, age: 0,
              kills:0, need:0, over:false, warned:false, contrib:{}};
}
/* galaksinin toplam gücüne göre ölçeklenir */
/* Krizin ölçeği yalnız filo gücüne değil, galaksinin ÜRETİM
   kapasitesine de bakar: donanmasını dağıtmış ama ekonomisi dev bir
   galaksi krizi kolay yenmemelidir. Ayrıca kriz artık 150. turda
   geldiği için, galaksinin o ana kadarki gelişimine göre telafi
   çarpanı uygulanır — erken gelen kriz cılız kalmasın. */
function crisisScale(){
  let filo = 0, uretim = 0, sistem = 0;
  for (const e of G.emps){
    if (e.dead || e.wild || e.id === G.crisisId) continue;
    filo += totalPower(e);
    sistem += sysCount(e);
    if (e.inc) uretim += (e.inc.min || 0) + (e.inc.ene || 0) +
                         (e.inc.ala || 0) * 2.5 + (e.inc.ara || 0);
  }
  /* Ekonomi, filoya çevrilebilecek gizli güçtür */
  /* Ekonomi filoya çevrilebilecek gizli güçtür — ama birebir değil.
     Katsayı 6 iken kriz galaksinin 6 katına çıkıyor ve savaş
     kazanılamaz hâle geliyordu; kalibre edildi. */
  const ekonomik = uretim * 1.2;
  const taban = Math.max(1, filo + ekonomik);

  /* Teknoloji telafisi: ileri galakside kriz de ileri gelir */
  let tekno = 0, n = 0;
  for (const e of G.emps){
    if (e.dead || e.wild || e.id === G.crisisId) continue;
    tekno += Object.keys(e.techs || {}).length; n++;
  }
  const tekMul = 1 + (n ? (tekno / n) / 70 : 0);          // ~30 tech → ×1.43

  /* Yayılma telafisi: geniş galakside tehdit de geniş olmalı */
  const yayMul = 1 + clamp(sistem / 90, 0, .40);

  return taban * tekMul * yayMul;
}
function ensureCrisisEmpire(){
  /* ═══ FAZ 85D: KİMLİK GUARD'I ═══
     Eski hâl mevcut HERHANGİ bir sayısal kimliği, o devletin
     gerçekten kriz tarafı olup olmadığına bakmadan kabul ediyordu.
     Bayat/geçersiz bir crisisId sıradan bir oyuncu veya AI devletini
     kriz devleti olarak döndürebilirdi. Artık dört koşul da aranır;
     sağlanmazsa bayat kimlik TEMİZLENİR ve gerçek yeni kriz devleti
     üretilir. */
  const kid = G.crisisId;
  if (typeof kid === 'number' && isFinite(kid)){
    const mevcut = G.emps[kid];
    if (mevcut && mevcut.crisisSide === true && !mevcut.dead) return mevcut;
    delete G.crisisId;                 // bayat/geçersiz kimlik
  } else if (kid !== undefined){
    delete G.crisisId;                 // null veya sayı olmayan değer
  }
  const c = makeEmpire(G.emps.length, 'klan',
    CRISIS_NAMES[Math.floor(rnd() * CRISIS_NAMES.length)], true, rnd, []);
  c.col = '#c026d3';
  c.wild = true; c.crisisSide = true;
  c.look = 'amorf';
  c.ethics = {mil:3, aut:3, mat:0, ahl:0};
  c.civics = [];
  recalcMods(c);
  G.crisisId = c.id;
  G.emps.push(c);
  for (const o of G.emps){
    if (o.id === c.id) continue;
    c.war[o.id] = true; o.war[c.id] = true;
    c.contact[o.id] = true; o.contact[c.id] = true;
    c.rel[o.id] = -100; o.rel[c.id] = -100;
    /* TEKNİK-KABUL.0 A3: yükleme (normalizeDiplomaticBindings) her canlı savaş çiftinde endTreatiesForWar çalıştırır; doğuşta da aynı kapanış
       yazılmazsa kesintisiz oyun ile kayıttan yüklenen oyun ally/pact alanlarında ayrışır (100/123 ay 184 kriz doğuşu). RNG çekmez. */
    if (!o.dead && typeof endTreatiesForWar === 'function') endTreatiesForWar(c, o);
  }
  /* TEKNİK-KABUL.0 A3: ay ortasında doğan kriz devletinin türetilmiş ekonomisi (savaşlı mods, gelir, lüks, araştırma kaydı) yüklemenin
     economyTick(true) / restoreResearch adımıyla aynı biçimde kurulur; aksi hâlde yükleme ilk ay başına kadar farklı değer üretir. */
  if (typeof researchState === 'function') researchState(c);
  recalcMods(c);
  if (typeof empireIncome === 'function'){ c.inc = empireIncome(c); if (typeof refreshLuxury === 'function') refreshLuxury(c); }
  for(const o of G.emps)if(o.id!==c.id&&!o.dead&&!o.wild)recordNews({category:'war',scope:'player',empires:[o.id,c.id],key:'crisis-war:'+c.id+':'+o.id,title:'Galaktik kriz savaşı',text:c.name+' sana saldırdı · Galaktik kriz',important:true});
  if(typeof UI!=='undefined'&&UI.warDeclared)deferUI(UI.warDeclared.bind(UI),{id:c.id,name:c.name+' · Galaktik kriz saldırısı'});
  return c;
}
/* ═══════════════════════════════════════════════════════════════════
   FAZ 34 — SÜRÜ TAVANI
   Kar topu etkisi belleği şişirmesin: sürü filo sayısı ve filo
   başına gemi sayısı sınırlı. Tavan aşılırsa EN ZAYIF filolar
   birleştirilir (yok edilmez — sürü zayıflamamalı, sadece
   veri yapısı sadeleşmeli).
   ═══════════════════════════════════════════════════════════════════ */
const SWARM_FLEET_CAP = 26;        // aynı anda en fazla filo
const SWARM_FLEET_SHIPS = 60;      // filo başına gemi tavanı

function swarmCap(){
  if (G.crisisId === undefined) return;
  const mine = G.fleets.filter(f => f.e === G.crisisId && f.ships && f.ships.length);
  if (mine.length <= SWARM_FLEET_CAP) return;
  /* En zayıftan başlayarak birleştir */
  mine.sort((a, b) => a.ships.length - b.ships.length);
  const fazla = mine.length - SWARM_FLEET_CAP;
  const kurban = mine.slice(0, fazla);
  const kalan = mine.slice(fazla);
  for (const k of kurban){
    /* En yakın kalan filoya kat — sistemi aynı olan tercih edilir */
    let hedef = kalan.find(x => x.sys === k.sys) || kalan[0];
    if (hedef && hedef.ships.length < SWARM_FLEET_SHIPS){
      const yer = SWARM_FLEET_SHIPS - hedef.ships.length;
      hedef.ships.push(...k.ships.slice(0, yer));
    }
    fleetLost(k,'rule','Kriz filo tavanı');
    k.ships.length = 0;
  }
  G.fleets = G.fleets.filter(f => f.ships && f.ships.length);
}

function spawnCrisisWave(stage){
  const c = ensureCrisisEmpire();
  const scale = crisisScale();
  // aşamaya göre dalga gücü
  /* Aşama ağırlıkları yükseltildi: kriz 150. turda geldiği için
     galaksinin savunmasını gerçekten zorlaması gerekiyor. */
  const zor = (G.cfg && DIFFS[G.cfg.diff] && DIFFS[G.cfg.diff].aiAgr) || 1;
  /* Aşama ağırlıkları: 3. dalga galaksinin toplam filosunun ~1.7 katı
     olmalı — tek başına yenilemez, federasyon gerektirir, ama
     imkânsız da değil. */
  /* FAZ 53: kriz şiddeti anahtarı — acımasız modda çift bütçe */
  const siddet = (G.cfg && G.cfg.crisisPower === 'acimasiz') ? 2 : 1;
  const budget = scale * (stage === 1 ? .17 : stage === 2 ? .38 : .62) *
    clamp(zor, .85, 1.30) * siddet;
  // galaksinin kenarındaki sahipsiz sistemlerden gir
  const cx = G.W/2, cy = G.H/2;
  const edge = G.sys.filter(sy => Math.hypot(sy.x-cx, sy.y-cy) > G.W*.30)
                    .sort((a,b)=>Math.hypot(b.x-cx,b.y-cy) - Math.hypot(a.x-cx,a.y-cy));
  const entry = edge.slice(0, Math.max(1, 2 + stage));
  const perFleet = budget / Math.max(1, entry.length);
  for (const sy of entry){
    /* FAZ 34: artık organik sürü gemileri. Her filoda bir kraliçe
       (kalkan eritici) ve etrafında dron bulutu. */
    const ships = [];
    let acc = 0;
    if (stage >= 2){
      ships.push({c:'swarm_queen'});
      acc += SHIPS.swarm_queen.dmg * 4 + SHIPS.swarm_queen.hull * .5;
    }
    while (acc < perFleet && ships.length < SWARM_FLEET_SHIPS){
      ships.push({c:'swarm_drone'});
      acc += SHIPS.swarm_drone.dmg * 4 + SHIPS.swarm_drone.hull * .5;
    }
    if (!ships.length) ships.push({c:'swarm_drone'});
    const f = newFleet(c, sy.id, ships, 'Hiçlik Dalgası ' + stage);
    f.crisis = true;
    f.stance = 'agresif';
  }
  G.crisis.need = Math.round(budget * 1.1);
  if (typeof swarmCap === 'function') swarmCap();
}
function crisisTick(){
  if (!G.crisis || G.crisis.over) return;
  // Existing active crises are preserved; disabled pending/legacy schedules cannot start.
  if (G.crisis.stage === 0 && (G.cfg?.crisis === 'kapali' || G.cfg?.crisisPower === 'kapali')) return;
  // ay sayacı: yıl/gün senkronuna bağlı kalmaz
  G.crisis.age = (G.crisis.age || 0) + 1;
  const due = G.crisis.atMonth !== undefined ? G.crisis.atMonth : crisisYear() * 12;
  // uyarı: Kriz Kâhini civic'i 6 yıl önceden bilir
  if (!G.crisis.warned){
    const seer = hasCivic(G.p, 'seer');
    if (seer && G.crisis.age >= due - 72){
      G.crisis.warned = true;
      UI.crisisWarn(G.crisis.at);
    }
  }
  if (G.crisis.stage === 0){
    if (G.crisis.age < due) return;
    G.crisis.stage = 1;
    spawnCrisisWave(1);
    UI.crisisPhase(1);
    // fraksiyonlar ortak tehdide karşı birleşir
    for (const e of G.emps){
      if (e.dead || e.wild || !e.factions) continue;
      e.factions.forEach(f => facShift(e, f.k, +14, 'ortak tehdit'));
      /* TEKNİK-KABUL.0 A3: fraksiyon ruh hâli recalcMods girdisidir; ay başı economyTick'ten SONRA gelen bu toplu +14 mods'u bir ay bayat
         bırakıyordu, kayıt o arada alınırsa yükleme taze değeri kurar (A1 tehdit sınıfıyla aynı). RNG çekmez. */
      if (typeof threatModsSync === 'function') threatModsSync(e);
    }
    // federasyonlar acil savunma oylaması başlatır
    if (G.feds) for (const f of G.feds){ f.nextVote = G.day + 30; }
    return;
  }
  // aşama ilerlemesi: mevcut dalga temizlenirse sonraki gelir
  const alive = G.fleets.filter(f => f.e === G.crisisId && f.ships.length).length;
  G.crisis.timer = (G.crisis.timer || 0) + 1;
  if (alive === 0){
    if (G.crisis.stage >= 3){
      crisisResolved();
      return;
    }
    G.crisis.stage++;
    spawnCrisisWave(G.crisis.stage);
    UI.crisisPhase(G.crisis.stage);
    return;
  }
  // uzun süre temizlenmezse yeni takviye
  if (G.crisis.timer % 24 === 0 && G.crisis.stage < 3){
    G.crisis.stage++;
    spawnCrisisWave(G.crisis.stage);
    UI.crisisPhase(G.crisis.stage);
  }
}
function crisisResolved(){
  G.crisis.over = true;
  /* ═══ FAZ 36: SOĞUK SAVAŞ GERİ DÖNÜYOR ═══
     Ortak düşman yok olunca ittifak da çözülür. Savunma Paktı ve
     Krize Karşı Birleşme feshedilir; kapasite bonusu bir anda
     silinir. Sınırına kadar filo basmış devletler aşırı kapasite
     bakımına düşer — kazanan taraf bile sarsılır. */
  if (typeof councilExists === 'function' && councilExists()){
    const c = G.council;
    let feshedilen = [];
    if (c.laws.savunmaPakti){ delete c.laws.savunmaPakti; feshedilen.push('Galaktik Savunma Paktı'); }
    if (c.laws.birlesme){ delete c.laws.birlesme; feshedilen.push('Krize Karşı Birleşme'); }
    if (feshedilen.length){
      G.emps.forEach(x => { if (!x.dead) recalcMods(x); });
      say('⚠ ' + feshedilen.join(' ve ') + ' feshedildi — ortak düşman yok, ' +
          'filo kapasiteleri düştü', 'war');
      /* Kapasite aşımı olan devletlere uyarı */
      for (const x of G.emps){
        if (x.dead || x.wild || x.crisisSide) continue;
        const kul = (typeof fleetUsage === 'function') ? fleetUsage(x) : 0;
        if (kul > (x.cap || 0) && x.id === 0)
          say('FİLO KAPASİTESİ AŞILDI — bakım maliyetin fırladı, gemi terhis et', 'war');
      }
    }
  }
  // en çok katkı yapan büyük ödül alır
  let best = -1, bestV = 0;
  for (const k in G.crisis.contrib){
    /* FAZ 38: Korsanlar ve kriz tarafı Koruyucu olamaz — diplomatik
       varlıkları yok, konseyde oy kullanamaz, "Yeni Düzen" ilan
       edemezler. Ölçümde tohum 4242'de Koruyucu unvanı korsanlara
       gitmiş ve isyancı ittifakı hiç kurulamamıştı. */
    const aday = G.emps[+k];
    if (!aday || aday.dead || aday.wild || aday.crisisSide) continue;
    if (G.crisis.contrib[k] > bestV){ bestV = G.crisis.contrib[k]; best = +k; }
  }
  const win = G.emps[best];
  if (win && !win.dead){
    win.res.etk += 600; win.res.ara += 1200; win.res.ala += 900;
    win.extra = win.extra || {};
    win.extra.dmgMul = (win.extra.dmgMul||0) + .10;
    /* ═══ FAZ 37: GALAKSİNİN KORUYUCUSU ═══
       Krizi bitiren devlet konseyde +%50 oy ağırlığı ve 15 yılda
       bir veto hakkı kazanır. Ama güç yozlaştırır — militarist ya
       da otoriter bir koruyucu yetkiyi bırakmak istemeyebilir. */
    win.guardian = {since: G.memAge || 0, vetoAt: 0, newOrder: false};
    /* FAZ 51: kriz kahramanına kalıcı skor bonusu — galaksiyi
       kurtarmak tarih kitabında ayrı bir satırdır. */
    win.crisisScore = (win.crisisScore || 0) + Math.round(bestV);
    /* ═══════════════════════════════════════════════════════════
       FAZ 39 — TEST ZORLAMASI (DEBUG_FORCE_TYRANT)
       Yeni Düzen senaryosu doğal oyunda nadir: Koruyucu'nun
       militarist ya da otoriter çıkması gerekiyor ve Faz 38'de
       iki tohumda da çıkmadı. Bu bayrak açıkken Koruyucu ZORLA
       zalim yapılır, böylece İsyancı İttifakı zinciri ölçülebilir.
       ⚠ Normal oyunda KAPALI olmalı — yalnız test içindir. */
    if (typeof DEBUG_FORCE_TYRANT !== 'undefined' && DEBUG_FORCE_TYRANT){
      win.ethics = win.ethics || {};
      win.ethics.mil = 2;
      win.ethics.aut = 2;
      win._forcedTyrant = true;
      recalcMods(win);
    }
    if (win.id === 0)
      say('🛡 GALAKSİNİN KORUYUCUSU ilan edildin — konseyde oy ağırlığın ' +
          '+%50, 15 yılda bir yasa veto edebilirsin', 'win');
    else
      say(win.name + ' GALAKSİNİN KORUYUCUSU ilan edildi', 'win');
    recalcMods(win);
  }
  UI.crisisEnd(win);
  // vahşi kriz filoları temizlenir
  for(const f of G.fleets)if(f.e===G.crisisId&&f.ships.length)fleetLost(f,'rule','Krizin sona ermesi');
  G.fleets = G.fleets.filter(f => f.e !== G.crisisId);
}
/* kriz filosu yok edildiğinde katkı kaydı */
function crisisCredit(empId, amount){
  if (!G.crisis || !G.crisis.contrib) return;
  G.crisis.contrib[empId] = (G.crisis.contrib[empId] || 0) + amount;
}
/* =====================================================================
   GÖRÜNTÜLEME
   ===================================================================== */
/* FAZ 74: View → map.js taşındı */
/* =====================================================================
   ARAYÜZ
   ===================================================================== */
/* Tempo makro-strateji için yavaşlatıldı (eski: [0,1.5,3.5,8,18]) */
const SPEEDS = [0, 0.8, 2.0, 4.5, 10];
/* ═══════════════════════════════════════════════════════════════════
   FAZ 12 — ARAYÜZ AYRIMI
   SAĞ PANEL: yalnızca haritada SEÇTİĞİN şeyi gösterir (gezegen,
   koloni, yapılar, filo). Bir "inceleme camı"dır.
   SOL ÇUBUK: galaksi çapındaki genel ekranlar (bilim, diplomasi,
   devlet, federasyon, konsey) tam ekran kaplama olarak açılır.
   ═══════════════════════════════════════════════════════════════════ */
const TABS = [
  {k:'sistem', n:'SİSTEM'}, {k:'filo', n:'FİLO'}, {k:'intel', n:'İSTİHBARAT'},
  /* FAZ 79: DURUMLAR sekmesi gizlendi — sistem derin uykuda.
     Geri açmak için bu satırın yorumunu kaldırmak yeterli. */
  // {k:'durum', n:'DURUMLAR'}
];
/* Sol çubuğa taşınan genel ekranlar — hepsi diploPane kaplamasını
   paylaşır, ayrı bir pencere sistemi kurulmaz. */
const GLOBAL_PANES = {
  bilim:{ico:'✦', n:'BİLİM',   fn:'p_bilim'},
  imp  :{ico:'👑', n:'DEVLET',  fn:'p_imp'},
  /* FAZ 82: liderler devlet panelinden ayrıldı — orası kalabalıktı */
  ldr  :{ico:'👤', n:'LİDERLER', fn:'p_liderler'}
};

/* FAZ 74: UI → ui.js taşındı */
/* =====================================================================
   KURULUM MENÜSÜ + ANA DÖNGÜ
   ===================================================================== */
const CFG = {
  name:'Yeni Hanedan', race:'insan', traits:[], size:'orta',
  shape:'sarmal', diff:'normal', seed:(Math.random()*1e9)|0, color:null,
  ethics:{mil:0, aut:0, mat:0, ahl:0}, civics:[], origin:'standart',
  sigil:'simetrik', monoRes:'min', look:'humanoid', portraitVariant:0, mizac:'yayilmaci',
  crisis:'normal', ruins:'orta', council:'normal',
  physio:'humanoid',                // FAZ 52: tür fizyolojisi
  pirates:true, gates:true, crisisPower:'normal',  // FAZ 53: galaksi anahtarları
  aiOrigins:true, aiOriginChance:35, // 96E: each AI rolls independently during setup only
  randomEvents:true   // FAZ 95E.1: hikâye zinciri/tesadüfi imparatorluk olayları ve galaktik çalkantılar
};
/* ═══ FAZ 57: CFG.autoResolveEvents ═══
   Şartnamedeki ad. Tek gerçek kaynak AUTO_EVENT — bu bir takma ad,
   böylece iki yerde ayrı durum tutulup senkron kaçmıyor. */
Object.defineProperty(CFG, 'autoResolveEvents', {
  get(){ return typeof AUTO_EVENT !== 'undefined' ? AUTO_EVENT : false; },
  set(v){
    AUTO_EVENT = !!v;
    try { storeSet('yh_autoev', AUTO_EVENT ? 'on' : 'off'); } catch(e){}
  },
  configurable: true, enumerable: false
});
/* FAZ 9: hiyerarşi MİZAÇ → GÖRÜNÜŞ → istatistik detayları.
   Oyuncu önce "nasıl bir halkım?" sorusunu yanıtlar, sonra yüzünü
   görür, en sonda sayılarla uğraşır. */
const STEPS = [
  {k:'mizac',  n:'DOKTRİN'},
  {k:'goruns', n:'GÖRÜNÜŞ'},
  {k:'fizyo',  n:'FİZYOLOJİ'},   // Diğer kurulum sekmeleriyle aynı metin düzeni.
  /* FAZ 72: TÜR sekmesi kaldırıldı — ırk artık doktrinden türetiliyor */
  {k:'etik',   n:'ETİK'},
  {k:'civic',  n:'CIVIC'},
  {k:'koken',  n:'KÖKEN'},
  {k:'galaksi',n:'GALAKSİ'}
];
let SETUP_STEP = 'mizac';
// BETA-UX.0: setup-only choice; deliberately outside CFG, templates and Save8.
const SETUP_NAMING={selected:null,roll:0,used:{},warning:''};
function resetSetupNaming(){SETUP_NAMING.selected=null;SETUP_NAMING.roll=0;SETUP_NAMING.used={};SETUP_NAMING.warning='';}
function selectSetupDoctrine(k){SETUP_NAMING.selected=Object.hasOwn(PERSONAS,k)?k:null;SETUP_NAMING.warning='';}
function rollSetupName(){
 if(!SETUP_NAMING.selected||SETUP_NAMING.selected!==CFG.mizac||!Object.hasOwn(PERSONAS,CFG.mizac)){
  SETUP_NAMING.warning='⚠️ Önce devletinin doktrinini seç!';const status=$('setupNameStatus');if(status)status.textContent=SETUP_NAMING.warning;return false;
 }
 const input=$('empName'),used={...SETUP_NAMING.used},old=input?input.value:CFG.name;if(old)used[old]=1;
 const random=mulberry32(identityHash('setup-name-ux0:'+CFG.seed+':'+CFG.mizac+':'+SETUP_NAMING.roll));
 const name=shortEmpireName(random,CFG.mizac,used);SETUP_NAMING.roll++;SETUP_NAMING.used[name]=1;SETUP_NAMING.warning='';CFG.name=name;if(input)input.value=name;safeRenderSetup();return true;
}

function ethicSpent(){
  /* ═══ FAZ 52 DÜZELTMESİ ═══
     Faz 48'de dördüncü eksen (ahl — Dürüst/Sahtekâr) eklendi ama
     bütçe hesabına girmemişti: oyuncu o eksende BEDAVA puan
     harcayabiliyordu. Ölçümde 1+1+1+1 kombinasyonu 3 çıktı.
     Artık tüm eksenler ETHICS üzerinden dolaşılıyor — yeni bir
     eksen eklendiğinde burayı güncellemek gerekmez. */
  /* ZIRH: eksik/bozuk state ana thread'i durdurmasın */
  try {
    if (!CFG.ethics || typeof CFG.ethics !== 'object') CFG.ethics = blankEthics();
    const e = CFG.ethics;
    let t = 0;
    for (const ax in ETHICS){
      const v = +e[ax];
      t += Number.isFinite(v) ? Math.abs(v) : 0;
    }
    return t;
  } catch(err){
    console.warn('ethicSpent:', err);
    return 0;
  }
}

/* Dört eksenin tamamı sıfır — tek kaynak. Yeni bir eksen
   eklendiğinde burayı güncellemek gerekmez. */
function blankEthics(){
  const o = {};
  for (const ax in ETHICS) o[ax] = 0;
  return o;
}
/* FAZ 77A: trait kuralları (TRAIT_MAX, canPickTrait vb.) zaten
   satır ~432'de tanımlı — burada yalnız bütçe sabiti duruyor. */
const TRAIT_BUDGET = 3;

function traitCost(list){ return list.reduce((a,t)=>a+(TRAITS[t]?TRAITS[t].c:0),0); }

/* ═══ ZIRH 3: SEKME GEÇİŞİ KALKANI ═══
   Bir sekmenin çizimi hata verse bile arayüz kilitlenmez:
   hata konsola yazılır, kullanıcıya anlaşılır bir mesaj gösterilir
   ve diğer sekmelere geçiş çalışmaya devam eder. */
function safeRenderSetup(){
  try {
    renderSetup();
  } catch(err){
    console.error('renderSetup hatası (' + SETUP_STEP + '):', err);
    try {
      const el2 = $('setup');
      if (el2) el2.innerHTML =
        '<div class="sect"><h2>⚠ BU ADIM ÇİZİLEMEDİ</h2>' +
        '<div class="mini">Bu sekmede bir sorun oluştu ama oyun çalışmaya ' +
        'devam ediyor. Başka bir adıma geçebilir ya da bu adımı varsayılan ' +
        'değerlerle bırakabilirsin.</div>' +
        '<div class="act2"><button class="abtn" data-a="stepReset">' +
        '↺ BU ADIMI SIFIRLA</button></div></div>';
    } catch(e2){}
  }
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 61 — KURULUM ŞABLONLARI
   Oyuncunun tasarladığı imparatorluk (tür, fizyoloji, etik, civic,
   köken, görünüş) tek tuşla kaydedilir ve yeni oyunda geri yüklenir.
   Galaksi ayarları ve tohum KASTEN dışarıda: şablon "kim olduğun"u
   saklar, "nerede oynadığın"ı değil.
   ═══════════════════════════════════════════════════════════════════ */
const TPL_KEY = 'yh_templates';
const TPL_MAX = 6;
let TEMPLATES = [];

/* Şablona giren alanlar — galaksi/tohum/zorluk hariç */
const TPL_FIELDS = ['name','race','traits','ethics','civics','origin',
                    'physio','look','portraitVariant','sigil','monoRes','mizac','color','emblem'];

function snapshotCFG(){
  const t = {};
  for (const k of TPL_FIELDS){
    const v = CFG[k];
    t[k] = (v && typeof v === 'object') ? JSON.parse(JSON.stringify(v)) : v;
  }
  return t;
}

function applyTemplate(t){
  selectSetupDoctrine(t&&Object.hasOwn(t,'mizac')?t.mizac:null);
  if (!t||typeof t!=='object'||Array.isArray(t)) return false;
  for (const k of TPL_FIELDS){
    if (t[k] === undefined) continue;
    CFG[k] = (t[k] && typeof t[k] === 'object')
      ? JSON.parse(JSON.stringify(t[k])) : t[k];
  }
  /* Bütçe aşımına karşı güvenlik: bozuk şablon oyunu kilitlemesin */
  if (typeof ethicSpent === 'function' && ethicSpent() > ETHIC_BUDGET)
    CFG.ethics = blankEthics();
  if (!Array.isArray(CFG.traits)) CFG.traits = [];
  if (!Array.isArray(CFG.civics)) CFG.civics = [];
  /* FAZ 61: eski sürümden kalan geçersiz anahtarları at */
  CFG.traits = normalizeNewTraits(CFG.traits,CFG);
  CFG.civics = normalizeNewCivics(CFG.civics,CFG);
  if (!RACES[CFG.race])     CFG.race = 'insan';
  if (!Object.hasOwn(LOOKS,CFG.look))     CFG.look = 'humanoid';
  CFG.portraitVariant=normalizePortraitVariant(CFG.portraitVariant);
  if (!Object.hasOwn(ORIGINS,CFG.origin)) CFG.origin = 'standart';
  if (!PHYSIO[CFG.physio])  CFG.physio = 'humanoid';
  if(!Object.hasOwn(PERSONAS,CFG.mizac))CFG.mizac='yayilmaci';
  return true;
}

async function loadTemplates(){
  try {
    const raw = await storeGet(TPL_KEY);
    TEMPLATES = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(TEMPLATES)) TEMPLATES = [];
  } catch(e){ TEMPLATES = []; }
}

async function saveTemplate(){
  const t = snapshotCFG();
  t._ad = (CFG.name || 'Hanedan').slice(0, 24);
  t._t = Date.now();
  /* Aynı adlı varsa üzerine yaz */
  const ix = TEMPLATES.findIndex(x => x && x._ad === t._ad);
  if (ix >= 0) TEMPLATES[ix] = t;
  else {
    TEMPLATES.unshift(t);
    if (TEMPLATES.length > TPL_MAX) TEMPLATES.length = TPL_MAX;
  }
  try { await storeSet(TPL_KEY, JSON.stringify(TEMPLATES)); } catch(e){}
  return t._ad;
}

async function deleteTemplate(ad){
  TEMPLATES = TEMPLATES.filter(x => x && x._ad !== ad);
  try { await storeSet(TPL_KEY, JSON.stringify(TEMPLATES)); } catch(e){}
}

/* FAZ 74: renderSetup → ui.js taşındı */
function paintEmblems(){
  for(const cv of document.querySelectorAll('canvas[data-identity]')){
    let e;if(cv.dataset.identity==='setup')e=normalizeEmblem(CFG.emblem,CFG.color||RACES[CFG.race].col,'setup');
    else if(cv.dataset.identity==='federation'){const f=fedOf(+cv.dataset.id);if(!f||!f.members.some(id=>knownFederationBond(G.p,f,id)))continue;federationIdentity(f);e=f.emblem;}
    else {const state=G.emps[+cv.dataset.id];if(!state||!territoryOwnerInfo(state.id)?.known)continue;e=stateEmblem(state);}
    const g=cv.getContext('2d');
    if(!g||g.isContextLost?.())continue;
    g.clearRect(0,0,cv.width,cv.height);
    g.drawImage(ART.identityEmblem(e,cv.width),0,0);
  }

  [...document.querySelectorAll('canvas[data-emb]')].forEach(cv=>{
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.clearRect(0,0,cv.width,cv.height);
    g.drawImage(ART.emblem(cv.dataset.emb, cv.dataset.col, 22, CFG.sigil), 0, 0);
  });
  [...document.querySelectorAll('canvas[data-lk]')].forEach(cv=>{
    // A leader carries its own seed/rank. Never overwrite it with a race portrait.
    if (cv.classList.contains('ldrPort')) return;
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.clearRect(0,0,cv.width,cv.height);
    /* Her canvas kendi mizacını ve ruh hâlini taşıyabilir; taşımıyorsa
       kurulum ayarları kullanılır. Görünüş adımındaki üç önizleme
       bu sayede dost/nötr/düşman olarak farklı çizilir. */
    const spr = ART.portraitFull({
      look: cv.dataset.lk,
      seed: cv.dataset.ps!==undefined?+cv.dataset.ps:statePortraitSeed({id:0,look:CFG.look,portraitVariant:CFG.portraitVariant}),
      col:  cv.dataset.col || CFG.color || (RACES[CFG.race] ? RACES[CFG.race].col : '#6ff2c8'),
      persona: cv.dataset.pers || CFG.mizac,
      mood: cv.dataset.mood !== undefined ? +cv.dataset.mood : 0,
      scale: 3});
    const sc = Math.min(cv.width/spr.width, cv.height/spr.height);
    g.drawImage(spr, (cv.width-spr.width*sc)/2, (cv.height-spr.height*sc)/2, spr.width*sc, spr.height*sc);
  });
  [...document.querySelectorAll('canvas[data-sg]')].forEach(cv=>{
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.clearRect(0,0,cv.width,cv.height);
    g.drawImage(ART.emblem(CFG.race, cv.dataset.col, 26, cv.dataset.sg), 0, 0);
  });
  if (typeof UI !== 'undefined' && UI.paintLeaderPortraits) UI.paintLeaderPortraits();
}

/* ═══ FAZ 20: ANA MENÜ EYLEMLERİ ═══
   Kurulum zincirinden ÖNCE çalışır. Her tıklama aynı zamanda
   AudioContext kilidini açar (tarayıcı otomatik oynatma politikası). */
document.addEventListener('click', e=>{
  const el = e.target.closest('[data-a]');
  if (!el) return;
  const t = $('title');
  if (!t || t.classList.contains('hidden')) return;
  const a = el.dataset.a;
  if (a !== 'tNew' && a !== 'tCont' && a !== 'tOpt' && a !== 'tMute'
      && a !== 'tAdvReset' && a !== 'tBack') return;

  /* Ses kilidi: menüdeki İLK tıklama ambiyansı başlatır */
  if (typeof AUDIO !== 'undefined'){
    try { if (!AUDIO_OFF) AUDIO.start(); AUDIO.play('tap'); } catch(err){}
  }

  /* FAZ 24: müzik doğrudan bu iki butonun tıklamasında başlar.
     Autoplay politikası için en güvenilir an burası: gerçek bir
     kullanıcı jesti ve AudioContext henüz askıda değil. */
  if (a === 'tNew'){
    if (typeof AUDIO !== 'undefined' && !AUDIO_OFF){
      try { AUDIO.start(); AUDIO.resume(); } catch(err){}
    }
    resetSetupNaming();SETUP_STEP='mizac';leaveTitle('setup'); return;
  }

  if (a === 'tCont'){
    if (typeof AUDIO !== 'undefined' && !AUDIO_OFF){
      try { AUDIO.start(); AUDIO.resume(); } catch(err){}
    }
    loadGame().then(ok => {
      if (!ok){ refreshContinueBtn(LAST_LOAD_STATUS); return; }
      leaveTitle(null);
      $('menu').classList.add('hidden');
      $('game').classList.remove('hidden');
      enterGame(true);                       // kayıttan giriş
      say('Kayıt yüklendi — yıl ' + G.year, 'win');
    });
    return;
  }

  if (a === 'tOpt'){
    const alt = $('tOptBox');
    if (alt) alt.remove();
    const box = document.createElement('div');
    box.id = 'tOptBox';
    box.className = 'tBtns';
    box.style.marginTop = '4px';
    box.innerHTML =
      `<button class="tBtn" data-a="tMute">SES: ${AUDIO_OFF ? 'KAPALI' : 'AÇIK'}
         <small>Uzay ambiyansı ve arayüz sesleri</small></button>
       ${typeof AUDIO!=='undefined'?AUDIO.controls():''}
       <button class="tBtn" data-a="tAdvReset">REHBER: ${ADVISOR_OFF ? 'KAPALI' : 'AÇIK'}
         <small>Yeni oyunda danışman penceresi</small></button>
       <button class="tBtn" data-a="tBack">◂ GERİ</button>`;
    el.parentElement.appendChild(box);
    return;
  }

  if (a === 'tMute'){
    if (typeof AUDIO !== 'undefined'){
      AUDIO_OFF = AUDIO.toggle();
      try { storeSet('yh_audio', AUDIO_OFF ? 'off' : 'on'); } catch(err){}
      el.innerHTML = `SES: ${AUDIO_OFF ? 'KAPALI' : 'AÇIK'}
        <small>Uzay ambiyansı ve arayüz sesleri</small>`;
      if (!AUDIO_OFF) AUDIO.play('ok');
    }
    return;
  }
  if (a === 'tAdvReset'){
    ADVISOR_OFF = !ADVISOR_OFF;
    try { storeSet('yh_advisor', ADVISOR_OFF ? 'off' : 'on'); } catch(err){}
    el.innerHTML = `REHBER: ${ADVISOR_OFF ? 'KAPALI' : 'AÇIK'}
      <small>Yeni oyunda danışman penceresi</small>`;
    return;
  }
  if (a === 'tBack'){
    const box = $('tOptBox');
    if (box) box.remove();
    return;
  }
}, true);

/* ═══ FAZ 53: KURULUM DELEGATION — click + pointerdown ═══
   Mobilde bazı tarayıcılar hızlı dokunuşta click üretmiyor
   (özellikle Acode WebView). Aynı işleyici iki olaya bağlanıyor;
   çift tetiklemeyi _setupBusy damgası engelliyor. */
/* FAZ 74: setupClickHandler → ui.js taşındı */
/* ═══ FAZ 74: GECİKMELİ BAĞLAMA ═══
   setupClickHandler artık ui.js'te; main.js ondan ÖNCE yüklendiği
   için doğrudan referans TDZ hatası veriyordu. Sarmalayıcı ile
   çözüldü: dinleyici kurulur ama fonksiyon ancak TIKLAMA ANINDA
   aranır — o zamana kadar ui.js çoktan yüklenmiş olur. */
document.addEventListener('click', function(ev){
  if (typeof setupClickHandler === 'function') setupClickHandler(ev);
});
/* ═══════════════════════════════════════════════════════════════════
   FAZ 59 — KAYDIRMA/TIKLAMA AYRIMI
   SORUN: setupClickHandler doğrudan 'pointerdown'a bağlıydı, yani
   parmak DEĞER DEĞMEZ seçim yapıyordu. Civic listesi gibi uzun
   sekmelerde oyuncu aşağı kaydırmak için dokununca istemeden
   ilkeleri aç/kapa yapıyordu — kaydırmaya hiç şans yoktu.

   ÇÖZÜM: pointerdown yalnız başlangıç noktasını KAYDEDER. Karar
   pointerup'ta verilir: parmak SCROLL_TOLERANS pikselden fazla
   kaydıysa bu bir kaydırmadır, tıklama iptal edilir.
   Süre de bakılır — uzun basış (>700 ms) da tıklama sayılmaz.
   ═══════════════════════════════════════════════════════════════════ */
const SCROLL_TOLERANS = 12;      // px — bu kadarı titreme sayılır
const TAP_MAX_MS      = 700;     // ms — daha uzunu basılı tutmadır

let _tapBas = null;

document.addEventListener('pointerdown', ev => {
  const el = ev.target.closest && ev.target.closest('[data-a]');
  if (!el) { _tapBas = null; return; }
  const menu = $('menu');
  if (!menu || menu.classList.contains('hidden')) { _tapBas = null; return; }
  _tapBas = {x: ev.clientX, y: ev.clientY, t: Date.now(), el};
}, {passive: true});

/* ═══════════════════════════════════════════════════════════════════
   FAZ 65 — DIŞARI DOKUNUNCA ALT MENÜLERİ KAPAT
   Alt menüler yalnız kendi başlığına tekrar basınca kapanıyordu.
   Artık harita boşluğuna ya da menü dışındaki herhangi bir yere
   dokunmak da kapatıyor — mobilde beklenen davranış.
   Menünün KENDİ içine dokunmak kapatmaz (seçim yapılabilsin).
   ═══════════════════════════════════════════════════════════════════ */
/* ═══ FAZ 66: ESC — EKRANI TEMİZLE ═══
   Sırayla: modal → yan paneller → alt menüler. Her basış bir
   katman kapatır; hepsi kapalıysa hiçbir şey olmaz. */
document.addEventListener('keydown', ev => {
  if (ev.key !== 'Escape' && ev.key !== 'Esc') return;
  let birSey = false;
  /* FAZ 66 DÜZELTMESİ: className boş dizeyse (henüz sınıf
     atanmamışsa) eski koşul `md.className &&` yüzünden dalı
     ATLIYOR ama innerHTML doluysa modal gerçekten açıktır.
     Ölçüt innerHTML + 'hidden' sınıfının YOKLUĞU olmalı. */
  const md = document.getElementById('modal');
  const modalAcik = md && md.innerHTML && md.innerHTML.length > 40 &&
                    !(md.className || '').includes('hidden');
  if (modalAcik){
    try { UI.closeModal(); birSey = true; } catch(e){}
  }
  if (!birSey){
    for (const id of ['diploPane','fedPane','cncPane','globalPane']){
      const el = document.getElementById(id);
      if (el && el.classList && el.classList.contains('show')){
        el.classList.remove('show'); birSey = true;
      }
    }
  }
  if (!birSey) birSey = closeAllGroups();
  if (birSey) ev.preventDefault();
});

function closeAllGroups(){
  let kapandi = false;
  for (const id of ['outMap', 'outEmp']){
    const el = document.getElementById(id);
    if (el && el.classList && el.classList.contains('open')){
      el.classList.remove('open');
      kapandi = true;
    }
  }
  return kapandi;
}

document.addEventListener('pointerdown', ev => {
  /* Açık menü yoksa boşuna çalışma */
  const varMi = ['outMap','outEmp'].some(id => {
    const el = document.getElementById(id);
    return el && el.classList && el.classList.contains('open');
  });
  if (!varMi) return;
  /* Dokunulan yer bir grubun İÇİ mi ya da grup başlığı mı? */
  const t = ev.target;
  if (t && t.closest){
    if (t.closest('.toolGrp')) return;      // menünün kendisi — dokunma
  }
  closeAllGroups();
}, true);                                    // yakalama evresi: her şeyden önce

document.addEventListener('pointercancel', () => { _tapBas = null; }, {passive: true});

/* ═══════════════════════════════════════════════════════════════════
   FAZ 65 — DIŞARI TIKLAYINCA ALT MENÜLERİ KAPAT
   Açık .grpOut menüleri yalnız kendi başlığına tekrar basınca
   kapanıyordu. Artık menünün ya da başlık butonunun DIŞINDA
   herhangi bir yere dokunmak da kapatıyor — haritaya, panele,
   nereye olursa.
   ═══════════════════════════════════════════════════════════════════ */
function closeToolGroups(){
  let kapandi = false;
  const acik = document.querySelectorAll
    ? document.querySelectorAll('.grpOut.open') : [];
  for (const el of acik){ el.classList.remove('open'); kapandi = true; }
  return kapandi;
}

document.addEventListener('pointerdown', ev => {
  /* Grubun kendi içine ya da başlık butonuna dokunulduysa karışma —
     o zaten kendi mantığıyla açılıp kapanıyor. */
  const ic = ev.target.closest && ev.target.closest('.toolGrp');
  if (ic) return;
  closeToolGroups();
}, {capture: true, passive: true});

/* FAZ 64: alt menü dışına dokununca kapansın */
document.addEventListener('pointerdown', ev => {
  const grp = ev.target.closest && ev.target.closest('.toolGrp');
  if (grp) return;                        // grubun içindeyiz
  ['outMap','outEmp'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
  });
}, {passive: true});

/* ═══════════════════════════════════════════════════════════════════
   FAZ 62 — UZUN BASIŞ BİLGİ (data-hold)
   Bina kartlarındaki 'i' butonu kaldırıldı. Artık karta 450 ms
   basılı tutmak bilgi penceresini açıyor — mobil standardı.
   Basış tamamlanınca normal tıklama İPTAL edilir ki bilgi
   açılırken bina da inşa edilmesin.
   ═══════════════════════════════════════════════════════════════════ */
const HOLD_MS = 450;
let _holdTimer = null, _holdFired = false;
let _holdElement=null,_holdPoint=null;
function cancelHoldTimer(){
  if(_holdTimer){clearTimeout(_holdTimer);_holdTimer=null;}
  _holdPoint=null;
}

document.addEventListener('pointerdown', ev => {
  /* ═══ FAZ 67: KURULUM EKRANI YALITIMI ═══
     Uzun basış yalnız OYUN İÇİNDE geçerli. Kurulum ekranı
     açıkken (menu görünürken) hiç çalışmaz — orada her seçim
     tek dokunuşla yapılır. */
  cancelHoldTimer();_holdElement=null;_holdFired=false;
  if(ev.isPrimary===false)return;
  const menu = document.getElementById('menu');
  if (menu && !menu.classList.contains('hidden')){
    _holdFired = false;
    if (_holdTimer){ clearTimeout(_holdTimer); _holdTimer = null; }
    return;
  }
  const el = ev.target.closest && ev.target.closest('[data-hold]');
  _holdFired = false;
  if (_holdTimer){ clearTimeout(_holdTimer); _holdTimer = null; }
  if (!el) return;
  _holdElement=el;_holdPoint={id:ev.pointerId,x:ev.clientX,y:ev.clientY};
  const key = el.dataset.hold;
  _holdTimer = setTimeout(() => {
    _holdFired = true;
    _holdTimer = null;
    try {
      if (typeof UI !== 'undefined' && UI.buildingInfo) UI.buildingInfo(key);
      else if (typeof UI !== 'undefined' && UI.act) UI.act('bInfo', key);
    } catch(e){}
  }, HOLD_MS);
}, {passive: true});

document.addEventListener('pointermove',ev=>{
  const p=_holdPoint;
  if(p && p.id===ev.pointerId && Math.hypot(ev.clientX-p.x,ev.clientY-p.y)>SCROLL_TOLERANS)
    cancelHoldTimer();
},{passive:true});
// Capture aşamasında yut: body'deki oyun eylemi uzun basışı inşaat sayamaz.
document.addEventListener('click',ev=>{
  if(_holdFired && _holdElement && ev.target.closest && ev.target.closest('[data-hold]')===_holdElement){
    _holdFired=false;ev.preventDefault();ev.stopImmediatePropagation();
  }
},true);
window.addEventListener('blur',cancelHoldTimer);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelHoldTimer();});

['pointerup','pointercancel','pointerleave'].forEach(t => {
  document.addEventListener(t, () => {
    cancelHoldTimer();
    /* Uzun basış tetiklendiyse bu dokunuşun tıklamasını yut */
    if (_holdFired) _tapBas = null;
  }, {passive: true});
});

document.addEventListener('pointerup', ev => {
  const bas = _tapBas;
  _tapBas = null;
  if (!bas) return;
  const el = ev.target.closest && ev.target.closest('[data-a]');
  if (!el || el !== bas.el) return;        // parmak başka öğeye kaydı
  const dx = Math.abs(ev.clientX - bas.x);
  const dy = Math.abs(ev.clientY - bas.y);
  if (dx > SCROLL_TOLERANS || dy > SCROLL_TOLERANS) return;   // KAYDIRMA
  /* FAZ 67: kurulum ekranında süre sınırı yok — oyuncu düşünüp
     parmağını bekletebilir, seçim yine de yapılır. */
  const menu2 = document.getElementById('menu');
  const kurulumda = menu2 && !menu2.classList.contains('hidden');
  if (!kurulumda && Date.now() - bas.t > TAP_MAX_MS) return;  // uzun basış
  setupClickHandler(ev);
}, {passive: true});

/* ═══════════════════════════════════════════════════════════════════
   FAZ 53 — TAM EKRAN BUTONU MOBİL ONARIMI
   Bazı mobil WebView'lar (Acode dahil) araç çubuğundaki küçük
   butonlarda 'click' üretmiyor ya da fullscreen isteğini yalnız
   'pointerdown'daki kullanıcı jestinde geçerli sayıyor.
   Bu dinleyici doğrudan pointerdown'da çalışır ve native API
   reddedilse bile fauxFullOn() ile CSS katmanını devreye sokar.
   ═══════════════════════════════════════════════════════════════════ */


/* ---------- ırk ayrıntı paneli ---------- */
const MOD_LABELS = {
  minMul:'Mineral', eneMul:'Enerji', yiyMul:'Yiyecek', alaMul:'Alaşım', araMul:'Araştırma',
  dmgMul:'Gemi hasarı', hullMul:'Gövde', shMul:'Kalkan', spdMul:'Filo hızı',
  growMul:'Nüfus artışı', dipMul:'Diplomatik ikna', buildMul:'İnşa hızı',
  upMul:'Filo bakımı', colCost:'Koloni gemisi maliyeti', stab:'İstikrar',
  habFlat:'Yaşanabilirlik', etkFlat:'Etki/ay', capFlat:'Filo kapasitesi', sensor:'Sensör menzili'
};
function raceInfo(key){
  const r = RACES[key];
  if (!r) return;
  const pos = [], neg = [];
  for (const m in r.e){
    const v = r.e[m];
    const lbl = MOD_LABELS[m] || m;
    let txt;
    if (m === 'stab' || m === 'habFlat' || m === 'etkFlat' || m === 'capFlat' || m === 'sensor')
      txt = lbl + ' ' + (v>0?'+':'') + v;
    else txt = lbl + ' ' + (v>0?'+':'−') + '%' + Math.abs(Math.round(v*100));
    // maliyet ve bakım için düşük olan iyidir
    const iyi = (m === 'colCost' || m === 'upMul') ? v < 0 : v > 0;
    (iyi ? pos : neg).push(txt);
  }
  const climate = CLIMATES[r.ik] || r.ik;
  const bioName = r.bio === 'makine' ? 'Makine zekâsı' : r.bio === 'litoit' ? 'Litoit (kayaç)' : 'Organik';
  const feed = r.bio === 'makine' ? 'Enerji' : r.bio === 'litoit' ? 'Mineral' : 'Yiyecek';

  $('raceInfo').innerHTML =
    `<div class="riBox">
       <div class="riHd">
         <span style="color:${r.col}">${esc(r.n)}</span>
         <button class="riX" data-a="closeinfo">✕</button>
       </div>
       <div class="riBody">
         <div class="riTag">${r.sifat}</div>
         <p class="riQuote">${esc(r.d)}</p>

         <div class="riSec">TÜR YETENEĞİ</div>
         <p class="riSpec">${esc(r.ozel || '')}</p>

         <div class="riSec">TEMEL BİLGİ</div>
         <div class="riRow"><span>Biyoloji</span><b>${bioName}</b></div>
         <div class="riRow"><span>Beslenme</span><b style="color:#ff9b3d">${feed}</b></div>
         <div class="riRow"><span>Tercih iklimi</span><b>${climate}</b></div>
         <div class="riRow"><span>Saldırganlık</span><b>${Math.round(r.agr*100)}%</b></div>
         <div class="riRow"><span>Diplomasi yeteneği</span><b>${r.dip<=0.02?'YOK':Math.round(r.dip*100)+'%'}</b></div>

         <div class="riSec" style="color:#65e08a">AVANTAJLAR</div>
         ${pos.length ? pos.map(x=>`<div class="riLi ok">▲ ${x}</div>`).join('') : '<div class="riLi">—</div>'}

         <div class="riSec" style="color:#ff5f6d">DEZAVANTAJLAR</div>
         ${neg.length ? neg.map(x=>`<div class="riLi bad">▼ ${x}</div>`).join('') : '<div class="riLi">—</div>'}

         <div class="riSec">ZAFER KOŞULU</div>
         <p class="riSpec" style="color:#ff9b3d">${esc(r.winD)}</p>
       </div>
       <div class="riFt">
         <button class="btn" data-a="pickrace" data-x="${key}">BU TÜRÜ SEÇ</button>
       </div>
     </div>`;
  $('raceInfo').classList.add('show');
}
function closeRaceInfo(){
  $('raceInfo').classList.remove('show');
  setTimeout(()=>{ const el=$('raceInfo'); if(el && !el.classList.contains('show')) el.innerHTML=''; }, 240);
}

/* ---------- menü arka planı ---------- */
function menuStars(){
  const cv = $('menuStars');
  if (!cv) return;
  const g = cv.getContext('2d');
  const fit = ()=>{ cv.width = cv.offsetWidth; cv.height = cv.offsetHeight; };
  fit();
  /* FAZ 83.3: bağımsız dinleyici yerine merkezî abonelik */
  if (typeof onResize === 'function') onResize('menuStars', fit);
  else window.addEventListener('resize', fit);
  const rnd = mulberry32(4242);
  const st = [];
  for (let i=0;i<160;i++) st.push({x:rnd(), y:rnd(), r:rnd()<.8?1:2, a:.2+rnd()*.7, s:.02+rnd()*.06});
  (function loop(t){
    if ($('menu').classList.contains('hidden')) return;
    g.clearRect(0,0,cv.width,cv.height);
    g.fillStyle = '#05070f'; g.fillRect(0,0,cv.width,cv.height);
    for (const s of st){
      const y = (s.y + (t*.00002*s.s*40)) % 1;
      g.fillStyle = 'rgba(180,215,255,'+(s.a*(.6+Math.sin(t/900+s.x*10)*.4))+')';
      g.fillRect((s.x*cv.width)|0, (y*cv.height)|0, s.r, s.r);
    }
    requestAnimationFrame(loop);
  })(0);
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 46 — KESİN TAM EKRAN
   Acode ve bazı Android WebView'ları native Fullscreen API'sini
   reddediyor. Artık iki katmanlı:
     1) Native (standart + webkit prefix)
     2) Başarısızsa CSS Faux-Fullscreen: konteyner position:fixed
        ile tüm görünüm alanına yayılır.
   Her iki yolda da resize tetiklenir ki Canvas yeni boyuta uysun.
   ═══════════════════════════════════════════════════════════════════ */
let FAUX_FULL = false;

function fauxFullOn(){
  document.documentElement.classList.add('fauxFull');
  if (document.body) document.body.classList.add('fauxFull');
  /* FAZ 54: oyun konteynerini de doğrudan hedefle */
  const gc = document.getElementById('game');
  if (gc) gc.classList.add('faux-fullscreen');
  FAUX_FULL = true;
}
function fauxFullOff(){
  const gc0 = document.getElementById('game');
  if (gc0) gc0.classList.remove('faux-fullscreen');
  document.documentElement.classList.remove('fauxFull');
  if (document.body) document.body.classList.remove('fauxFull');
  FAUX_FULL = false;
}
function isFullNow(){
  return !!(document.fullscreenElement || document.webkitFullscreenElement || FAUX_FULL);
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 54 — forceFullscreen()
   SENKRON çalışır: requestFullscreen çağrısı ile kullanıcı jesti
   arasına HİÇBİR await girmez. Promise döndürürse .then/.catch ile
   yakalanır — böylece user activation bağlamı korunur.
   Native reddedilirse CSS katmanı anında devreye girer.
   ═══════════════════════════════════════════════════════════════════ */
function forceFullscreen(){
  /* Zaten açıksa kapat */
  if (isFullNow()){
    try {
      const ex = document.exitFullscreen || document.webkitExitFullscreen;
      if (ex && (document.fullscreenElement || document.webkitFullscreenElement))
        ex.call(document);
    } catch(e){}
    fauxFullOff();
    setTimeout(()=>{ try{ View.resize(); }catch(e){} }, 260);
    return;
  }

  /* CSS katmanını HEMEN aç — native gelirse üstüne biner, gelmezse
     zaten tam ekran görüntüsü sağlanmış olur. Bekleme yok. */
  fauxFullOn();

  let istek = null;
  try {
    const el = document.documentElement;
    const fn = el.requestFullscreen || el.webkitRequestFullscreen ||
               el.mozRequestFullScreen || el.msRequestFullscreen;
    /* KRİTİK: doğrudan çağrı, await YOK */
    if (fn) istek = fn.call(el, {navigationUI:'hide'});
  } catch(e){ istek = null; }

  if (istek && typeof istek.then === 'function'){
    istek.then(()=>{
      /* Native başarılı: yönelim kilidi denenebilir */
      try {
        if (screen.orientation && screen.orientation.lock)
          screen.orientation.lock('landscape').catch(()=>{});
      } catch(e){}
    }).catch(()=>{
      /* Native reddedildi — CSS katmanı zaten açık, sorun yok */
    });
  }
  setTimeout(()=>{ try{ View.resize(); }catch(e){} }, 260);
}

async function toggleFull(){
  const acik = isFullNow();
  if (acik){
    /* ── ÇIKIŞ ── */
    try {
      const fn = document.exitFullscreen || document.webkitExitFullscreen;
      if (fn && (document.fullscreenElement || document.webkitFullscreenElement))
        await fn.call(document);
    } catch(e){}
    fauxFullOff();
    setTimeout(()=>View.resize(), 260);
    return;
  }

  /* ── GİRİŞ: önce native ── */
  let native = false;
  try{
    const el = document.documentElement;
    const fn = el.requestFullscreen || el.webkitRequestFullscreen;
    if (fn){
      await fn.call(el, {navigationUI:'hide'});
      native = !!(document.fullscreenElement || document.webkitFullscreenElement);
    }
    if (native && screen.orientation && screen.orientation.lock){
      try { await screen.orientation.lock('landscape'); } catch(e){}
    }
  } catch(e){ native = false; }

  /* ── Native reddedildiyse CSS yedeği ── */
  if (!native) fauxFullOn();
  setTimeout(()=>View.resize(), 260);
}

/* ---------- kayıt ---------- */
/* Depolama katmanı — ortama göre otomatik seçim:
   1) window.storage  : Claude artifact ortamı
   2) localStorage    : dosya tarayıcıda tek başına açıldığında
   3) bellek          : ikisi de yoksa (en azından oturum içinde çalışır)
   Ayrıca metin olarak dışa/içe aktarma her ortamda çalışır.        */
let MEM_SAVE = null;
let LAST_SAVE_RESULT = {persistent:false,session:false,backend:null};
const MEM_PREFS = new Map();
/* FAZ 18: danışman tercihi — kalıcı depoda saklanır */
let ADVISOR_OFF = false;
/* FAZ 19: ses tercihi. Ses ancak kullanıcı etkileşiminde başlar
   (tarayıcı otomatik oynatma politikası), tercih kalıcı saklanır. */
let AUDIO_OFF = false;
/* FAZ 46: arka plan (yıldız tozu + bulutsu) açma/kapama */
let BG_OFF = false;
/* ═══════════════════════════════════════════════════════════════════
   FAZ 47 — HARİTA MODLARI
   'siyasi'    → imparatorluk sınır renkleri (varsayılan)
   'diplomasi' → oyuncuya göre ilişki renkleri
   'askeri'    → istihbarata göre kademeli filo rota vektörleri
   ═══════════════════════════════════════════════════════════════════ */
/* FAZ 63: 'savas' (husumet ağı) modu eklendi.
   FAZ 65: 'gemi' modu listeden ÇIKARILDI — artık bağımsız bir
   katman (RADAR_ON). Zemin haritası hangi modda olursa olsun
   filo hareketleri üstüne bindirilebiliyor. Birbirini dışlayan
   bir seçim olması stratejik olarak yanlıştı: oyuncu savaş
   ağını görürken filoları da görmek istiyor. */
let MAP_MODE = 'siyasi';
let RADAR_ON = false;
let FED_LINKS_ON=false, ALLY_LINKS_ON=false, DIPLO_LINKS_REV=0;
let WAR_LINKS_ON = false, WAR_LINKS_REV = 0;
let WAR_PAUSE_ON = true, WAR_PAUSE_REV = 0;
/* ═══ FAZ 86C.4H-R2: LOJİSTİK BAĞIMSIZ KATMAN ═══
   ÖLÇÜLEN KUSUR: lojistik düğmesi `MAP_MODE='askeri'` yapıyor,
   ikinci basış `MAP_MODE='siyasi'` yapıyordu. Yani lojistik bir
   ANA MOD gibi davranıyor, açıldığında Siyasi/Diplomatik/Savaş
   zeminini SİLİYOR, kapandığında da kullanıcıyı Siyasi'ye
   zorluyordu — bağımsız katman DEĞİLDİ.
   Artık RADAR_ON ile aynı desende bağımsız: üç ana moddan biri
   + Radar aç/kapat + Lojistik aç/kapat serbestçe birleşir. */
let LOGI_ON = false;
// 91D.1: filo aidiyeti, zemin ve diğer katmanlardan bağımsızdır.
let FLEET_NAMES_ON = false, FLEET_NAMES_REV = 0;
let RELAY_LINKS_ON = true, RELAY_LINKS_REV = 0;   // TEKNİK-KABUL.0 B11: aktif hiper röle hatları (cihazda; Save8 / ayna dışı; varsayılan açık)
let BIG_EMBLEMS_ON = false, BIG_EMBLEMS_REV = 0;   // BETA-RIVAL-BLOCS.0: isteğe bağlı büyük bölge armaları (cihazda; Save8/ayna dışı)
/* FAZ 47: küçük olayları otomatik çöz (ekonomi + minör anomali) */
let AUTO_EVENT = false;

/* Diplomatik moda göre bir devletin rengi */
function diploColor(o){
  const e = G.p;
  /* FAZ 63: savaş modunda herhangi bir savaşın içindeki devlet
     kırmızıya döner — barıştakiler soluk gri kalır. */
  if (MAP_MODE === 'savas'){
    if (!o) return '#3a4356';
    if (o.wild || o.crisisSide) return '#5a2d8f';
    const savasta=knownWarPairs(e).some(p=>p.a===o.id||p.b===o.id);
    if (!savasta) return '#3a4356';
    if (e.war[o.id] || o.id === e.id) return '#ff5f6d';   // bizimki parlak
    return '#a83a44';                                      // başkalarınınki koyu
  }
  if (!o || !e || o.id === e.id) return '#6ff2c8';
  if (o.wild) return '#7a8596';
  if (o.crisisSide) return '#5a2d8f';
  if (typeof isPariah === 'function' && isPariah(o)) return '#5a2d8f';
  if (e.war[o.id]) return '#ff5f6d';
  if (e.ally && e.ally[o.id]) return '#65e08a';
  if (typeof isVassal === 'function' && isVassal(o) && o.overlord === e.id) return '#65e08a';
  if ((e.pact && e.pact[o.id]) || (e.passage && e.passage[o.id])) return '#4fd8c4';
  return '#f2d452';
}
/* FAZ 46: arka plan tercihi kalıcı */
/* FAZ 47: otomatik olay tercihi kalıcı */
async function loadAutoEventPref(){
  try { const v = await storeGet('yh_autoev'); AUTO_EVENT = (v === 'on'); } catch(e){}
}
/* FAZ 65: radar katmanı tercihi kalıcı */
async function loadRadarPref(){
  try {
    const v = await storeGet('yh_radar');
    RADAR_ON = (v === 'on');
    const rb = document.getElementById('radarBtn');
    if (rb) rb.className = 'tool radarBtn' + (RADAR_ON ? ' on' : '');
  } catch(e){}
}
/* FAZ 86C.4H-R2: lojistik katman tercihi kalıcı (radar deseniyle
   aynı; yeni depolama anahtarı EKLENMEDİ — mevcut yh_radar anahtarı
   gibi ayrı bir anahtar yerine tercih tek yerde tutulur). */
async function loadLogiPref(){
  try {
    const v = await storeGet('yh_logi');
    LOGI_ON = (v === 'on');
    const lb = document.getElementById('logiBtn');
    if (lb) lb.className = 'tool logiBtn' + (LOGI_ON ? ' on' : '');
  } catch(e){}
}
async function loadWarViewPrefs(){
  const lr=WAR_LINKS_REV,pr=WAR_PAUSE_REV,dr=DIPLO_LINKS_REV;
  try{
    const links=await storeGet('yh_warlinks'),pause=await storeGet('yh_warpause');
    const layers=await storeGet('yh_diplolayers');
    if(dr===DIPLO_LINKS_REV&&layers){try{const p=JSON.parse(layers);FED_LINKS_ON=p.federations===true;ALLY_LINKS_ON=p.alliances===true;}catch(ignore){}}
    refreshIdentityLayerButtons();
    if(lr===WAR_LINKS_REV)WAR_LINKS_ON=links==='on';
    if(pr===WAR_PAUSE_REV)WAR_PAUSE_ON=pause!=='off';
    const b=document.getElementById('warLinksBtn');
    if(b){b.className='tool warLinksBtn'+(WAR_LINKS_ON?' on':'');b.setAttribute('aria-pressed',String(WAR_LINKS_ON));}
  }catch(e){}
}
async function loadBgPref(){
  try {
    const v = await storeGet('yh_bg');
    BG_OFF = (v === 'off');
  } catch(e){}
}
async function loadFleetNamesPref(){
  const rev=FLEET_NAMES_REV;
  try {
    const v=await storeGet('yh_fleetnames');
    if(rev!==FLEET_NAMES_REV)return; // geç dönen okuma kullanıcının yeni seçimini ezmesin
    FLEET_NAMES_ON=(v==='on');
    const b=document.getElementById('fleetNamesBtn');
    if(b){b.className='tool fleetNamesBtn'+(FLEET_NAMES_ON?' on':'');
      b.setAttribute('aria-pressed',String(FLEET_NAMES_ON));}
  } catch(e){}
}
async function loadRelayLinksPref(){   // TEKNİK-KABUL.0 B11
  const rev=RELAY_LINKS_REV;
  try {
    const v=await storeGet('stars:relayLinks');
    if(rev!==RELAY_LINKS_REV)return;
    RELAY_LINKS_ON=(v!=='off');
    const b=document.getElementById('relayLinksBtn');
    if(b){b.className='tool relayLinksBtn'+(RELAY_LINKS_ON?' on':'');b.setAttribute('aria-pressed',String(RELAY_LINKS_ON));}
  } catch(e){}
}
async function loadBigEmblemsPref(){
  const rev=BIG_EMBLEMS_REV;
  try {
    const v=await storeGet('stars:bigEmblems');
    if(rev!==BIG_EMBLEMS_REV)return;
    BIG_EMBLEMS_ON=(v==='on');
    const b=document.getElementById('bigEmblemsBtn');
    if(b){b.className='tool bigEmblemsBtn'+(BIG_EMBLEMS_ON?' on':'');b.setAttribute('aria-pressed',String(BIG_EMBLEMS_ON));}
  } catch(e){}
}
async function loadAudioPref(){
  try {
    const v = await storeGet('yh_audio');
    AUDIO_OFF = (v === 'off');
    if (typeof AUDIO !== 'undefined'){ AUDIO.setMuted(AUDIO_OFF); await AUDIO.loadSettings(); }
  } catch(err){ AUDIO_OFF = false; }
}
async function loadAdvisorPref(){
  try { const v = await storeGet('yh_advisor'); ADVISOR_OFF = (v === 'off'); }
  catch(err){ ADVISOR_OFF = false; }
}
function hasHostStore(){
  return !!(typeof window !== 'undefined' && window.storage &&
            typeof window.storage.set === 'function' &&
            typeof window.storage.get === 'function');
}
let _localOK = null;
function hasLocalStore(){
  if (_localOK !== null) return _localOK;
  _localOK = false;
  try {
    const ls = window.localStorage;
    if (ls){ ls.setItem('__yh_probe','1'); ls.removeItem('__yh_probe'); _localOK = true; }
  } catch(e){ _localOK = false; }
  return _localOK;
}
function storageKind(){
  if (hasHostStore()) return 'uygulama belleği';
  if (hasLocalStore()) return 'tarayıcı belleği';
  return 'yalnızca oturum';
}
async function storeSet(k,v){
  if (k === 'yildiz:save') MEM_SAVE = v;
  else MEM_PREFS.set(k, v);
  let ok = false;
  let backend=null;
  if (hasHostStore()){
    try { const result=await window.storage.set(k, v);ok=result!==false&&result?.ok!==false;if(ok)backend='host'; } catch(e){}
  }
  if (!ok && hasLocalStore()){
    try { window.localStorage.setItem(k, v);ok=window.localStorage.getItem(k)===v;if(ok)backend='localStorage'; } catch(e){}
  }
  if(k==='yildiz:save')LAST_SAVE_RESULT={persistent:ok,session:true,backend};
  return ok;
}
async function storeGet(k){
  if (hasHostStore()){
    try { const r = await window.storage.get(k); if (r && r.value) return r.value; } catch(e){}
  }
  if (hasLocalStore()){
    try { const v = window.localStorage.getItem(k); if (v) return v; } catch(e){}
  }
  return k === 'yildiz:save' ? MEM_SAVE : (MEM_PREFS.has(k) ? MEM_PREFS.get(k) : null);
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 85A — POLİTİK DÜNYA DURUMU KAYDET/YÜKLE BÜTÜNLÜĞÜ

   KÖK NEDEN: v3 kayıt yükü yalnız cfg/tarih/sistem/imparatorluk/filo
   tutuyordu. Diplomatik dünyanın küresel durumu (Konsey, federasyonlar,
   isyan ittifakı, sınır sürtüşmesi, mega-yapı gözlemi, sandbox ve
   ay sayaçları) `G` üzerinde yaşıyor ve HİÇ kaydedilmiyordu. Sonuç:
   yüklemede Konsey ve federasyonlar yok oluyor, zaman damgaları
   yanlış yaşlanıyor ve aynı oturumda başka kayıt açılırsa ESKİ oyunun
   politik verisi yeni yüke sızıyordu.

   Bu üç yardımcı tek bir `world` alt nesnesini yönetir. Kriz, korsan,
   ticaret, pazar ve olay kuyruğu KASTEN kapsam dışıdır (Faz 85B).
   ═══════════════════════════════════════════════════════════════════ */

/* Politik küresel alanların yeni-oyun/temiz varsayılanları.
   Tek kaynak: hem setupGame hem de v3 göçü buradan beslenir. */
function politicalWorldDefaults(){
  return {memAge:0, cncAge:0, council:null, feds:[], fedUid:0,
          friction:{}, rebelAlliance:null, megaWatch:[], sandbox:false};
}

/* JSON ile güvenle taşınabilir derin kopya. Fonksiyon, DOM düğümü,
   Canvas ve türetilmiş önbellekler JSON.stringify tarafından zaten
   düşürülür; döngüsel yapı gelirse sessizce varsayılana düşeriz. */
function jsonSafeClone(v, yedek){
  try {
    const t = JSON.stringify(v);
    return t === undefined ? yedek : JSON.parse(t);
  } catch(e){ return yedek; }
}

/* --- KAYIT TARAFI --- */
function serializePoliticalWorld(){
  const d = politicalWorldDefaults();
  return {
    memAge: (typeof G.memAge === 'number') ? G.memAge : d.memAge,
    cncAge: (typeof G.cncAge === 'number') ? G.cncAge : d.cncAge,
    council: G.council ? jsonSafeClone(G.council, null) : null,
    feds: jsonSafeClone(G.feds || [], []),
    ...(G.fedFounding?{fedFounding:jsonSafeClone(G.fedFounding,null)}:{}),
    ...(G.cncCalls?.length?{cncCalls:jsonSafeClone(G.cncCalls,null)}:{}),
    fedUid: (typeof G.fedUid === 'number') ? G.fedUid : d.fedUid,
    friction: jsonSafeClone(G.friction || {}, {}),
    rebelAlliance: G.rebelAlliance ? jsonSafeClone(G.rebelAlliance, null) : null,
    megaWatch: jsonSafeClone(G.megaWatch || [], []),
    /* sandbox gerçek bir boolean: false ile undefined ayrı anlam taşır */
    sandbox: G.sandbox === true
  };
}

/* --- SIFIRLAMA --- */
/* Yeni oyunda ve politik veri taşımayan kayıtlarda çağrılır. Amaç:
   önceki oyunun Konseyi, federasyonları, isyan ittifakı, fedUid'i ve
   sandbox durumu YENİ duruma sızmasın. */
function resetPoliticalRuntimeState(){
  const d = politicalWorldDefaults();
  G.memAge = d.memAge; G.cncAge = d.cncAge;
  delete G.fedFounding;
  delete G.cncCalls;
  G.council = d.council; G.feds = d.feds; G.fedUid = d.fedUid;
  G.friction = d.friction; G.rebelAlliance = d.rebelAlliance;
  G.megaWatch = d.megaWatch; G.sandbox = d.sandbox;
}

/* --- YÜKLEME TARAFI --- */
/* `data` v4 kaydındaki world nesnesi; v3'te YOKTUR.
   `sv` kaydın sürümü (v3 kayıtlarda 3 veya undefined).

   Kurallar:
   · Geçerli 0 / false / null değerleri `||` ile ezilmez —
     alan varlığı hasOwnProperty ile sorulur.
   · v3'te politik veri KURTARILAMAZ; uydurmak yerine dürüstçe
     varsayılana düşülür. Yalnız ay sayaçları kayıt tarihinden
     deterministik olarak türetilir (global RNG TÜKETİLMEZ). */
function restorePoliticalWorld(data, sv){
  const has = (o,k) => o && Object.prototype.hasOwnProperty.call(o, k);
  /* Her yükleme önce temiz zemine oturur: önceki oturumun politik
     verisi hiçbir koşulda sızmaz. */
  resetPoliticalRuntimeState();

  if (!data || typeof data !== 'object'){
    /* ── V3 GÖÇÜ ──
       Konsey/federasyon/isyan bilgisi kayıtta hiç yok: varsayılan
       kalır. Saatler sıfırlanmaz — mevcut zaman modeliyle uyumlu,
       deterministik bir ay sayısına göç edilir (bir ay ≈ 30 gün). */
    const ay = Math.max(0, Math.floor((G.day || 0) / 30));
    G.memAge = ay;
    G.cncAge = ay;
    return {migrated:true, from:(sv || 3), months:ay};
  }

  if (has(data,'memAge') && typeof data.memAge === 'number') G.memAge = data.memAge;
  if (has(data,'cncAge') && typeof data.cncAge === 'number') G.cncAge = data.cncAge;
  if (has(data,'council'))  G.council = data.council ? jsonSafeClone(data.council, null) : null;
  if (has(data,'feds') && Array.isArray(data.feds)) G.feds = jsonSafeClone(data.feds, []);
  /* BETA-FED-FLEET.0: eski 'Ortak Filo' hazinesi (f.treasury, tüketicisi yoktu) yüklemede BİR KEZ ortak fona aktarılır; alan 0 kalır,
     ikinci yüklemede aktarılacak bir şey yoktur (toplam kaynak değişmez). Katkı kaydı geçersizse atılır (dağılmada eşit pay kuralı). */
  let fedTreasuryMoved = 0;
  for (const f of G.feds){
    if (!f || typeof f !== 'object') continue;
    const t = Number.isFinite(f.treasury) && f.treasury > 0 ? f.treasury : 0;
    if (t > 0){ f.fund = (f.fund && typeof f.fund === 'object') ? f.fund : {ala:0, ene:0}; f.fund.ala = (Number.isFinite(f.fund.ala) ? f.fund.ala : 0) + t; f.treasury = 0; fedTreasuryMoved += t; }
    if (f.contrib !== undefined && !(f.contrib && typeof f.contrib === 'object' && !Array.isArray(f.contrib) && Object.entries(f.contrib).every(([k, v]) => /^\d+$/.test(k) && v && typeof v === 'object' && ['ala','ene'].every(r => v[r] === undefined || Number.isFinite(v[r]) && v[r] >= 0)))) delete f.contrib;
  }
  if (has(data,'fedFounding')){const x=fedFoundRestore(data.fedFounding);if(x)G.fedFounding=x;}
  if (has(data,'cncCalls') && !councilExists()){const x=councilCallsRestore(data.cncCalls);if(x)G.cncCalls=x;}
  if (has(data,'fedUid') && typeof data.fedUid === 'number') G.fedUid = data.fedUid;
  if (has(data,'friction') && data.friction && typeof data.friction === 'object')
    G.friction = jsonSafeClone(data.friction, {});
  if (has(data,'rebelAlliance'))
    G.rebelAlliance = data.rebelAlliance ? jsonSafeClone(data.rebelAlliance, null) : null;
  if (has(data,'megaWatch') && Array.isArray(data.megaWatch))
    G.megaWatch = jsonSafeClone(data.megaWatch, []);
  if (has(data,'sandbox')) G.sandbox = (data.sandbox === true);

  /* BÜTÜNLÜK: fedUid mevcut en yüksek federasyon ID'sinden küçük
     kalırsa yeni federasyon ÇAKIŞAN id alır. Yalnız bozuk durumda
     düzeltiriz; geçerli veriyi "onarım" adına değiştirmeyiz. */
  let enBuyuk = 0, onarim = null;
  for (const f of G.feds) if (f && typeof f.id === 'number' && f.id > enBuyuk) enBuyuk = f.id;
  if (G.fedUid < enBuyuk){
    onarim = 'fedUid ' + G.fedUid + ' → ' + enBuyuk;
    G.fedUid = enBuyuk;
  }
  return {migrated:false, from:(sv || 4), repair:onarim, ...(fedTreasuryMoved > 0 ? {fedTreasuryMoved} : {})};
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 85C — OYUN SONU KRİZİ KAYDET/YÜKLE SÜREKLİLİĞİ

   KÖK NEDEN: v4 yükü G.crisis ve G.crisisId'yi hiç taşımıyordu.
   ÖLÇÜLEN SONUÇLAR (düzeltmeden önce):
     · Aktif kriz yüklemede tamamen kayboluyordu (stage/timer/kills/
       need/contrib/warned/over ve crisisId), ama crisisSide devleti
       ve filoları emps/fl içinde ÖKSÜZ kalıyordu.
     · Çözülmüş kriz (over=true) de kayboluyordu.
     · Bekleyen krizde mevcut oturumun ZEHİRLİ G.crisis'i olduğu gibi
       kalıyordu — kayıttaki değer geri gelmiyordu.
     · G.crisisId aynı sayfada yeni oyuna SIZIYORDU. Sızan kimlik yeni
       oyunda mevcut bir indekse denk gelirse ensureCrisisEmpire()
       o SIRADAN devleti kriz devleti sanıp geri döndürüyordu.

   TASARIM NOTU — null yasağı (FAZ 85D'de düzeltilen açıklama):
   `G.emps[null]` JavaScript'te "null" ADLI özelliği arar ve normalde
   undefined döner — doğrudan 0. indekse ÇÖZÜLMEZ. 0'a dönüşme yalnız
   sayısal bağlamda olur (`+null === 0`, `G.emps[+null] === G.emps[0]`).
   Yine de crisisId çalışma zamanında ASLA null bırakılmaz: mevcut kod
   `G.crisisId !== undefined` ile varlık sınar ve null bu sınavı GEÇER,
   yani null bir kimlik "tanımlı" sayılır. Bu yüzden ya sayıdır ya da
   yoktur (delete). Kayıt yükünde null yalnız "kimlik yok" işaretidir.
   ═══════════════════════════════════════════════════════════════════ */
function crisisWorldDefaults(){
  return {crisis:null, crisisId:null};
}

/* Kayıtta gerçek crisisSide devletlerini deterministik olarak bulur
   (id sırasına göre). Yükleme sırasında RNG TÜKETMEZ. */
function crisisSideCandidates(){
  const a = [];
  for (const e of G.emps)
    if (e && !e.dead && e.crisisSide === true && typeof e.id === 'number') a.push(e.id);
  a.sort((x,y) => x - y);
  return a;
}

/* --- KAYIT TARAFI --- */
function serializeCrisisWorld(){
  return {
    crisis: G.crisis ? jsonSafeClone(G.crisis, null) : null,
    /* Kimlik yoksa kayıtta null; çalışma zamanında ASLA null olmaz. */
    crisisId: (typeof G.crisisId === 'number') ? G.crisisId : null
  };
}

/* --- SIFIRLAMA --- */
function resetCrisisRuntimeState(){
  G.crisis = null;
  delete G.crisisId;          // null DEĞİL — G.emps[null] tuzağı
}

/* --- YÜKLEME TARAFI --- */
/* `data` v5 kaydındaki threats nesnesi; v4 ve öncesinde YOKTUR. */
function restoreCrisisWorld(data, sv){
  const has = (o,k) => o && Object.prototype.hasOwnProperty.call(o, k);
  /* Her yükleme temiz zemine oturur: önceki oturumun krizi sızmaz. */
  resetCrisisRuntimeState();
  const aday = crisisSideCandidates();
  const bilgi = {migrated:false, from:(sv || 5), repair:null, note:null};

  if (!data || typeof data !== 'object'){
    return migrateCrisisFromLegacy(aday, sv, bilgi);
  }

  if (has(data,'crisis'))
    G.crisis = data.crisis ? jsonSafeClone(data.crisis, null) : null;

  const kayitliId = has(data,'crisisId') ? data.crisisId : null;
  if (typeof kayitliId === 'number' &&
      G.emps[kayitliId] && G.emps[kayitliId].crisisSide === true){
    /* Geçerli kayıt — "onarım" adına DEĞİŞTİRİLMEZ. */
    G.crisisId = kayitliId;
  } else if (aday.length === 1){
    G.crisisId = aday[0];
    if (kayitliId !== null && kayitliId !== undefined)
      bilgi.repair = 'crisisId ' + kayitliId + ' geçersiz → ' + aday[0];
  } else if (aday.length > 1){
    /* Deterministik seçim: en küçük id. */
    G.crisisId = aday[0];
    bilgi.repair = 'birden çok crisisSide adayı [' + aday.join(',') +
                   '] → en küçük id ' + aday[0] + ' seçildi';
  } else {
    /* Aday YOK: sıradan bir devleti ASLA kriz tarafı yapma. */
    if (kayitliId !== null && kayitliId !== undefined)
      bilgi.repair = 'crisisId ' + kayitliId +
                     ' geçersiz ve crisisSide adayı yok — bağlanmadı';
    if (G.crisis && G.crisis.stage > 0 && !G.crisis.over){
      /* Aktif kriz tarafsız yürüyemez: normal devleti ele geçirmek
         yerine krizi güvenle sonlandırılmış say. */
      G.crisis.over = true;
      bilgi.note = 'aktif kriz tarafsız kaldı — güvenli biçimde devre dışı';
    }
  }
  return bilgi;
}

/* --- V4 VE ÖNCESİ GÖÇÜ ---
   Kesin bilgi geri UYDURULMAZ. RNG tüketilmez; gereken her yerde
   G.seed'den yerel, saf bir hash kullanılır. */
function crisisSeedHash(tuz){
  /* Küçük deterministik hash — global rnd()/RND_STATE'e DOKUNMAZ. */
  let h = 2166136261 ^ (((G.seed || 0) | 0) >>> 0);
  const s = String(tuz);
  for (let i = 0; i < s.length; i++){
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function migrateCrisisFromLegacy(aday, sv, bilgi){
  bilgi.migrated = true;
  bilgi.from = (sv || 4);
  const key = (G.cfg && G.cfg.crisis) || 'normal';

  /* 1) Kriz kapalıysa: hiçbir şey kurma. */
  if (key === 'kapali' || (typeof crisisYear === 'function' && !crisisYear())){
    G.crisis = null;
    bilgi.note = 'cfg krizi kapalı — kriz kurulmadı';
    return bilgi;
  }

  const ay = Math.max(0, Math.floor((G.day || 0) / 30));

  /* 2) Kayıtta crisisSide devleti YOK → bekleyen zamanlayıcı. */
  if (!aday.length){
    const w = (typeof CRISIS_WINDOW !== 'undefined' && CRISIS_WINDOW[key])
              ? CRISIS_WINDOW[key]
              : (typeof CRISIS_WINDOW !== 'undefined' ? CRISIS_WINDOW.normal : [150,200]);
    /* Deterministik: seed hash'i pencere içine düşürülür. */
    const atMonth = w[0] + (crisisSeedHash('crisis:' + key) % (w[1] - w[0] + 1));
    G.crisis = {stage:0, at: 2210 + Math.round(atMonth / 12), atMonth,
                age: ay, kills:0, need:0, over:false, warned:false, contrib:{}};
    bilgi.note = 'v4: kriz tarafı yok → bekleyen zamanlayıcı seed-hash ile ' +
                 'kuruldu (özgün rastgele tarih KURTARILAMAZ), age=gün/30';
    return bilgi;
  }

  /* Kriz tarafı var: öksüz bırakma, gerçek devlete bağla. */
  G.crisisId = aday[0];
  if (aday.length > 1)
    bilgi.repair = 'v4: birden çok crisisSide adayı [' + aday.join(',') +
                   '] → en küçük id ' + aday[0];
  const canli = G.fleets.filter(f => f.e === G.crisisId &&
                                     f.ships && f.ships.length).length;

  if (canli > 0){
    /* 3) Kriz tarafı VE yaşayan filo var → aktif kriz.
       Filo sayısı aşamayı GÜVENİLİR biçimde vermez (dalgalar ölür,
       swarmCap birleştirir), bu yüzden aşama uydurulmaz: en düşük
       aktif aşama ile devam edilir. */
    G.crisis = {stage:1, at: (G.year || 2210), atMonth: ay, age: ay,
                kills:0, need:0, over:false, warned:true, contrib:{},
                timer:0};
    bilgi.note = 'v4: aktif kriz tarafı+filo bulundu → crisisId bağlandı; ' +
                 'stage/timer/kills/need/contrib KURTARILAMADI, dürüst ' +
                 'varsayılan (stage=1) kullanıldı';
  } else {
    /* 4) Kriz tarafı var ama filo yok → büyük olasılıkla ÇÖZÜLMÜŞ.
       Krizi yeniden başlatıp galaksiyi ikinci kez cezalandırma. */
    G.crisis = {stage:3, at: (G.year || 2210), atMonth: ay, age: ay,
                kills:0, need:0, over:true, warned:true, contrib:{}, timer:0};
    bilgi.note = 'v4: kriz tarafı var ama yaşayan kriz filosu yok → ' +
                 'çözülmüş kabul edildi (over=true), kriz YENİDEN başlatılmadı';
  }
  return bilgi;
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 85D — KONUMSAL OLMAYAN KAMPANYA DURUMU

   ÖLÇÜLEN KÖK NEDEN (v5 kaydında yedi alanın HİÇBİRİ yoktu):
     upheaval · upAge · upLast · market · chainQueue · fallStats · sabStats
   Yükleme sonrası bu alanlar kayıttan gelmiyor, mevcut oturumun
   değerleri olduğu gibi kalıyordu; aynı sayfada başka kayıt açmak
   eski kampanyanın çalkantısını ve piyasa fiyatlarını yeni yüke
   taşıyordu. setupGame ise chainQueue/fallStats/sabStats'ı
   sıfırlarken upheaval/upAge/upLast/market'ı hiç temizlemiyordu.
   ═══════════════════════════════════════════════════════════════════ */

/* ── TEK KANONİK İSTATİSTİK VARSAYILANLARI ──
   setupGame, göç, restore, recordFall ve recordSabotage AYNI kaynağı
   kullanır. Böylece bir sayaç eklendiğinde tek yerde eklenir. */
function fallStatsDefaults(){
  return {uzay:0, teslim:0, katastrof:0, temiz:0, colossus:0,
          yutuldu:0, ayrilik:0};
}
/* ÖLÇÜM: recordSabotage('yardSabo') ve ('supplyHack') çağrıları
   kaynakta MEVCUTTU, ama varsayılan nesnede bu anahtarlar olmadığı
   için `G.sabStats[tur] !== undefined` koşulu false dönüyor ve
   sayaçlar SESSİZCE artmıyordu. Kanonik küme tamamlandı. */
function sabStatsDefaults(){
  return {basari:0, ifsa:0, sessiz:0, cift:0, tech:0, kiskirt:0,
          falseflag:0, yardSabo:0, supplyHack:0};
}

/* Sayaç nesnesini kanonik kümeye normalize eder: eksik anahtar 0,
   negatif/NaN/yanlış tip 0, geçerli değer AYNEN korunur. */
function normalizeStats(kaynak, varsayilan){
  const out = varsayilan;
  if (kaynak && typeof kaynak === 'object'){
    for (const k in out){
      const v = kaynak[k];
      if (typeof v === 'number' && isFinite(v) && v >= 0) out[k] = v;
    }
  }
  return out;
}

function campaignWorldDefaults(){
  return {upheaval:null, upAge:0, upLast:null, market:null,
          chainQueue:[], fallStats:fallStatsDefaults(),
          sabStats:sabStatsDefaults()};
}

/* --- KAYIT TARAFI --- */
function serializeCampaignWorld(){
  return {
    upheaval: G.upheaval ? jsonSafeClone(G.upheaval, null) : null,
    upAge: (typeof G.upAge === 'number' && isFinite(G.upAge)) ? G.upAge : 0,
    /* Çalışma zamanında "geçmiş çalkantı yok" = undefined.
       Kayıtta bu durum null ile temsil edilir. upLast === 0 GEÇERLİDİR. */
    upLast: (typeof G.upLast === 'number' && isFinite(G.upLast)) ? G.upLast : null,
    market: G.market ? jsonSafeClone(G.market, null) : null,
    chainQueue: jsonSafeClone(G.chainQueue || [], []),
    fallStats: jsonSafeClone(G.fallStats || fallStatsDefaults(), fallStatsDefaults()),
    sabStats: jsonSafeClone(G.sabStats || sabStatsDefaults(), sabStatsDefaults())
  };
}

/* --- SIFIRLAMA --- */
function resetCampaignRuntimeState(){
  const d = campaignWorldDefaults();
  G.upheaval = d.upheaval;
  G.upAge = d.upAge;
  delete G.upLast;              // null DEĞİL: upheavalTick `!== undefined` bakar
  G.market = d.market;
  G.chainQueue = d.chainQueue;
  G.fallStats = d.fallStats;
  G.sabStats = d.sabStats;
}

/* --- DOĞRULAYICILAR --- */
function validUpheaval(u){
  if (!u || typeof u !== 'object') return null;
  if (typeof UPHEAVALS === 'undefined' || !UPHEAVALS[u.k]) return null;
  const say = x => (typeof x === 'number' && isFinite(x)) ? x : null;
  const left = say(u.left), total = say(u.total), at = say(u.at);
  if (left === null || total === null || at === null) return null;
  if (left <= 0 || total <= 0) return null;
  return {k:u.k, left, total, at};
}
function validMarket(m){
  if (!m || typeof m !== 'object') return null;
  const say = x => (typeof x === 'number' && isFinite(x) && x > 0) ? x : 1;
  const mul = (m.mul && typeof m.mul === 'object') ? m.mul : {};
  const hist = [];
  if (Array.isArray(m.hist)){
    for (const h of m.hist){
      if (!h || typeof h !== 'object') continue;
      const row = {t: (typeof h.t === 'number' && isFinite(h.t)) ? h.t : 0,
                   ene: say(h.ene), min: say(h.min), ala: say(h.ala)};
      for (const k of ['yiy','tuk']) if (Number.isFinite(h[k]) && h[k] > 0) row[k] = h[k];
      hist.push(row);
    }
  }
  /* Mevcut 40 kayıt sınırı korunur — en yeniler tutulur. */
  const kirp = hist.length > 40 ? hist.slice(hist.length - 40) : hist;
  const out = {mul:{ene:say(mul.ene), min:say(mul.min), ala:say(mul.ala)},
          hist:kirp,
          acildi:(typeof m.acildi === 'number' && isFinite(m.acildi)) ? m.acildi : 0};
  /* İsteğe bağlı Save8 alanları yalnız geçerli değeri varsa korunur. Kayıttaki yazım sırası da korunur. */
  for (const k of Object.keys(mul))
    if ((k === 'yiy' || k === 'tuk') && Number.isFinite(mul[k]) && mul[k] > 0) out.mul[k] = mul[k];
  for (const k of Object.keys(m)) {
    if (k === 'instantSeq' && Number.isSafeInteger(m.instantSeq) && m.instantSeq > 0) out.instantSeq = m.instantSeq;
    if (k === 'board' && typeof Commerce !== 'undefined') {
      const b = Commerce.boardRestore(m.board);
      if (b) out.board = b;
    }
  }
  return out;
}
/* chainQueue yalnız sade {id, at} girdileri taşır. Geçerli aynı-id
   girdileri KÖRLEMESİNE tekilleştirilmez; sıra ve içerik korunur. */
function validChainQueue(q){
  const out = [], bad = [];
  if (Array.isArray(q)){
    for (const e of q){
      if (e && typeof e === 'object' &&
          typeof e.id === 'string' && e.id &&
          typeof e.at === 'number' && isFinite(e.at)){
        out.push({id:e.id, at:e.at});
      } else bad.push(e);
    }
  }
  return {list:out, atilan:bad.length};
}

/* --- YÜKLEME TARAFI --- */
function restoreCampaignWorld(data, sv){
  const has = (o,k) => o && Object.prototype.hasOwnProperty.call(o, k);
  resetCampaignRuntimeState();
  const bilgi = {migrated:false, from:(sv || 6), repair:null,
                 droppedChain:0, note:null};

  if (!data || typeof data !== 'object'){
    /* ── V5 VE ÖNCESİ GÖÇÜ ──
       Aktif çalkantı, piyasa geçmişi, bekleyen zincir ve istatistikler
       eski kayıtta HİÇ YOK: uydurulmaz, temiz zemin korunur.
       Yalnız upAge kayıt gününden deterministik türetilir. */
    bilgi.migrated = true;
    bilgi.from = (sv || 5);
    G.upAge = Math.max(0, Math.floor((G.day || 0) / 30));
    bilgi.note = 'v5 göçü: upAge=gün/30 türetildi; çalkantı, piyasa ' +
                 'geçmişi, bekleyen zincirler ve istatistikler eski ' +
                 'kayıtta bulunmadığı için KURTARILAMADI (uydurulmadı)';
    return bilgi;
  }

  if (has(data,'upAge') && typeof data.upAge === 'number' && isFinite(data.upAge))
    G.upAge = data.upAge;

  /* upLast: 0 GEÇERLİ bir değerdir; null ise çalışma zamanında YOK. */
  if (has(data,'upLast') && typeof data.upLast === 'number' && isFinite(data.upLast))
    G.upLast = data.upLast;
  /* aksi hâlde resetCampaignRuntimeState zaten sildi */

  if (has(data,'upheaval')){
    const u = validUpheaval(data.upheaval);
    G.upheaval = u;
    if (data.upheaval && !u){
      /* Bozuk çalkantı sıradan bir çalkantıya UYDURULMAZ. */
      bilgi.repair = 'geçersiz upheaval (' +
        (data.upheaval && data.upheaval.k) + ') → null';
    }
  }

  if (has(data,'market')){
    const m = validMarket(data.market);
    G.market = m;
    if (data.market && !m) bilgi.repair =
      (bilgi.repair ? bilgi.repair + ' · ' : '') + 'geçersiz market → null';
  }

  if (has(data,'chainQueue')){
    const q = validChainQueue(data.chainQueue);
    G.chainQueue = q.list;
    bilgi.droppedChain = q.atilan;
  }

  if (has(data,'fallStats'))
    G.fallStats = normalizeStats(data.fallStats, fallStatsDefaults());
  if (has(data,'sabStats'))
    G.sabStats = normalizeStats(data.sabStats, sabStatsDefaults());

  return bilgi;
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 85E — BİLDİRİM/KARAR KUYRUĞU SÜREKLİLİĞİ

   ÖLÇÜLEN KÖK NEDEN: G.inbox, G.inboxUid ve G.seenChains v6 kaydında
   HİÇ yoktu; yükleme sonrası oturumun zehirli değerleri kalıyordu.
   Ham JSON ile kaydetmek de mümkün değildi: `event` bildirimi TAM
   EVENTS nesnesini (seçenek fonksiyonlarıyla), `anomaly` ise tam
   anomaly + sys nesnesini data içinde taşıyor.

   ÇÖZÜM: beyaz listeli bir codec. Kayda yalnız kararlı kimlikler ve
   ilkel alanlar girer; yüklemede referanslar EVENTS / ANOMALIES /
   G.sys / G.emps üzerinden YENİDEN KURULUR. Çözülemeyen referans
   sessizce düşürülür ve onarım sayısına yazılır.
   ═══════════════════════════════════════════════════════════════════ */

/* Kayda giren tek alan kümesi. Bunun dışındaki her şey (fonksiyon,
   DOM düğümü, hook, tam nesne, modal HTML) KASTEN dışarıda kalır. */
const NOTE_FIELDS = ['uid','kind','ico','cls','pause','title','sub','key','born'];

function eventsWorldDefaults(){
  return {inbox:[], inboxUid:0, seenChains:{}};
}

const _num = v => (typeof v === 'number' && isFinite(v)) ? v : null;
const _str = v => (typeof v === 'string' && v) ? v : null;

/* ── PAYLOAD CODEC ──
   encode: runtime data → JSON-güvenli kararlı biçim
   decode: kayıt biçimi → runtime data (referanslar yeniden kurulur)
   Her ikisi de çözemezse null döner ve bildirim düşürülür. */
function warNoticeData(d){
  if(!d||!['attacker','defender','rootAttacker','rootDefender','front','campaign','year','month'].every(k=>Number.isSafeInteger(d[k])&&d[k]>=0)||
    !Number.isFinite(d.day)||d.day<0||!G.emps[d.attacker]||!G.emps[d.defender]||!G.emps[d.rootAttacker]||!G.emps[d.rootDefender]||
    d.attacker===d.defender||!['declaration','federation','overlord','vassal','promise','independence','independenceSupport','event'].includes(d.reason))return null;
  const out={};for(const k of ['attacker','defender','rootAttacker','rootDefender','front','campaign','day','year','month','reason'])out[k]=d[k];
  out.sponsor=Number.isInteger(d.sponsor)&&G.emps[d.sponsor]?d.sponsor:null;
  return out;
}
const NOTE_CODEC = {
  warstart: {
    enc:d=>warNoticeData(d), dec:d=>warNoticeData(d)
  },
  /* Tam EVENTS nesnesi yerine kararlı event kimliği */
  event: {
    enc: d => (d && _str(d.id)) ? {evId:d.id} : null,
    dec: d => {
      const id = d && _str(d.evId);
      if (!id || typeof EVENTS === 'undefined') return null;
      /* Katalogdaki GERÇEK nesne — seçenek fonksiyonları oradan gelir */
      return EVENTS.find(e => e.id === id) || null;
    }
  },
  /* Tam anomaly + sys nesnesi yerine {anId, sysId} */
  anomaly: {
    enc: d => (d && d.a && _str(d.a.id) && d.sys && _num(d.sys.id) !== null)
              ? {anId:d.a.id, sysId:d.sys.id} : null,
    dec: d => {
      const aid = d && _str(d.anId), sid = d ? _num(d.sysId) : null;
      if (!aid || sid === null || typeof ANOMALIES === 'undefined') return null;
      const a = ANOMALIES.find(x => x.id === aid);
      const sys = G.sys && G.sys[sid];
      return (a && sys) ? {a, sys} : null;
    }
  },
  /* Zaten kararlı zincir kimliği */
  chain: {
    enc: d => _str(d), dec: d => {
      const id = _str(d);
      return (id && typeof CHAINS !== 'undefined' && CHAINS[id]) ? id : null;
    }
  },
  /* FAZ 85E: teklifin TAMAMI bildirimin kendi data'sında taşınır —
     artık tekil UI.pendingOffer doğruluğun kaynağı değildir. */
  aideal: {
    enc: d => encodeOffer(d),
    dec: d => { const o = encodeOffer(d); return (o && G.emps[o.from]) ? o : null; }
  },
  pact:   {enc: d => (d && _num(d.from)!==null && _str(d.tur)) ? {from:d.from, tur:d.tur} : null,
           dec: d => (d && _num(d.from)!==null && _str(d.tur) && G.emps[d.from])
                     ? {from:d.from, tur:d.tur} : null},
  submit: {enc: d => (d && _num(d.from)!==null && _num(d.tehdit)!==null)
                     ? {from:d.from, tehdit:d.tehdit} : null,
           dec: d => (d && _num(d.from)!==null && G.emps[d.from])
                     ? {from:d.from, tehdit:d.tehdit} : null},
  border: {enc: d => (d && _num(d.id)!==null && _num(d.len)!==null) ? {id:d.id, len:d.len} : null,
           dec: d => (d && _num(d.id)!==null && G.emps[d.id]) ? {id:d.id, len:d.len} : null}
};
/* Kimliği bir imparatorluğa bağlı, sade sayısal payload'lar */
const NOTE_EMP_KINDS  = ['peace','cncnew','wardec','sqOffer'];
/* Serbest sayısal payload (imparatorluk referansı DEĞİL) */
const NOTE_NUM_KINDS  = ['fedagenda','fedfound','fedfoundResult','crisis','criswarn','fedvote','crisend','transit','borsa'];   // TİCARET-SON-EKSİKLER.0: +transit · P59: +borsa (ilan kimliği)
/* Sade dize payload */
const NOTE_STR_KINDS  = ['kultur','sozlesme','cncvote','facdem','faccoup'];

/* AI teklifini JSON-güvenli, ilkel alanlara indirger. */
function encodeOffer(o){
  if (!o || typeof o !== 'object') return null;
  const from = _num(o.from), to = _num(o.to);
  if (from === null) return null;
  const kalem = liste => {
    if (!Array.isArray(liste)) return null;
    const out = [];
    for (const it of liste){
      if (!it || typeof it !== 'object') return null;
      const t = _str(it.t); if (!t) return null;
      /* dealLabel()'ın gerçekten okuduğu alanlar: t · r · v · id · k ·
         target. `v` (miktar) ve `target` beyaz listede olmazsa teklif
         tutarı ve savaş/barış hedefi kayıtta KAYBOLURDU. */
      const e = {t};
      if(t==='warJoin'){
        if(Number.isSafeInteger(it.front))e.front=it.front;
        if(Number.isSafeInteger(it.plan))e.plan=it.plan;
        if(Object.hasOwn(it,'breakAlly')){if(it.breakAlly!==true)return null;e.breakAlly=true;}
        if(!warNapFieldsValid(it))return null;if(it.breakNap){e.breakNap=true;if(it.nap!==undefined)e.nap=it.nap;}   /* SAVAŞ-DAVET-PAKT.0 */
        if(it.roster!==undefined){if(!e.front||e.plan||!warRosterFieldValid(it.roster))return null;e.roster=it.roster;}
      }
      if(t==='freight')for(const k of ['source','every','months'])if(_num(it[k])!==null)e[k]=it[k];
      if(t==='cargo'&&_num(it.source)!==null)e.source=it.source;   /* LİMAN-HARİTA-SEÇİM.0: açık kargo limanı kayıtta / karşı teklifte korunur */
      if(t==='cargo'&&it.dim===true)e.dim=true;   /* KÜLTÜR-V3-BOYUTSAL.1 */
      if((t==='cargo'||t==='freight')&&it.por===true)e.por=true;   /* KÜLTÜR-V3-BOYUTSAL.3 D */
      if(t==='vassal'){if(_str(it.type)!==null)e.type=it.type;if(_str(it.war)!==null)e.war=it.war;}   // BETA-WAR-GOALS.0
      if(t==='landPromise'){if(Number.isSafeInteger(it.sys))e.sys=it.sys;if(Number.isSafeInteger(it.front))e.front=it.front;}   // BETA-WAR-GOALS.0
      if(t==='warOn'&&Number.isSafeInteger(it.until))e.until=it.until;   /* MP-WARON.0: son tarihli söz kartta / karşı teklifte korunur */
      if(t==='tech'&&_str(it.id)!==null&&typeof TECHS!=='undefined'&&Object.hasOwn(TECHS,it.id))e.id=it.id;   /* MP-TECHLUX.0: teknoloji kimliği metindir (_num atıyordu → kart "✦ ?", karşı teklifte madde kayıp) */
      if (_str(it.r) !== null) e.r = it.r;
      if (_num(it.v) !== null) e.v = it.v;
      if (_num(it.n) !== null) e.n = it.n;
      if (_num(it.id) !== null) e.id = it.id;
      if (_str(it.k) !== null) e.k = it.k;
      if (_num(it.target) !== null) e.target = it.target;
      out.push(e);
    }
    return out;
  };
  const give = kalem(o.give), want = kalem(o.want);
  if (!give || !want) return null;
  /* FAZ 86B: teklif ömrü alanları codec'te KAYBOLMAZ. */
  const out = {from, to:(to === null ? 0 : to), give, want};
  const bn = _num(o.born), ex = _num(o.expires);
  if (bn !== null) out.born = bn;
  if (ex !== null) out.expires = ex;
  return out;
}
/* Aynı devletten gelen ŞARTLARI FARKLI iki teklif ayrı kalmalı:
   imza şartları da içerir, yalnız göndereni değil. */
function offerSignature(o){
  const e = encodeOffer(o);
  if (!e) return null;
  const p = l => l.map(x => (['freight','warJoin'].includes(x.t)||x.dim||x.por?JSON.stringify(x):x.t + ':' + (x.r || x.k || x.id || x.target || '') +
                            ':' + (x.v !== undefined ? x.v : (x.n || 0)))).join('+');
  return e.from + '|' + p(e.give) + '>' + p(e.want);
}

/* Tek bildirimi kayda hazırlar. Çözülemezse null. */
function encodeNote(it){
  if (!it || typeof it !== 'object') return null;
  const kind = _str(it.kind); if (!kind) return null;
  const out = {};
  for (const f of NOTE_FIELDS){
    const v = it[f];
    if (v === undefined || v === null) continue;
    if (typeof v === 'function' || typeof v === 'object') continue;  // güvenlik
    out[f] = v;
  }
  if (_num(out.uid) === null) return null;
  let data;
  if (NOTE_CODEC[kind]) data = NOTE_CODEC[kind].enc(it.data);
  else if (NOTE_EMP_KINDS.includes(kind) || NOTE_NUM_KINDS.includes(kind)) data = _num(it.data);
  else if (NOTE_STR_KINDS.includes(kind)) data = _str(it.data);
  else return null;                                   // bilinmeyen kind
  if (data === null || data === undefined) return null;
  out.data = data;
  /* SON-DÜZELTME-UYARI1 B: kaydırılarak gizlenen borsa bilgi kartı yüklemede görünür dönmez (☰ listesinde kalır, canlı davranışla aynı) */
  if(['event','anomaly','chain','borsa'].includes(kind)&&it.hidden===true)out.hidden=true;
  return out;
}
/* Kayıttaki bildirimi runtime biçimine döndürür. Çözülemezse null. */
function decodeNote(rec){
  if (!rec || typeof rec !== 'object') return null;
  const kind = _str(rec.kind); if (!kind) return null;
  if (kind==='kultur' && String(rec.key).startsWith('culture-eligible:')) return null;   /* SAHA-UX-ACİL.0: eski kaydın "seçilebilir" kartı geri gelmez (sayaç Kültür düğmesinde) */
  const out = {};
  for (const f of NOTE_FIELDS){
    const v = rec[f];
    if (v === undefined || v === null) continue;
    if (typeof v === 'object' || typeof v === 'function') continue;
    out[f] = v;
  }
  if (_num(out.uid) === null) return null;
  let data;
  if (NOTE_CODEC[kind]) data = NOTE_CODEC[kind].dec(rec.data);
  else if (NOTE_EMP_KINDS.includes(kind)){
    data = _num(rec.data);
    if (data === null || !G.emps[data]) return null;   // devlet artık yok
  }
  else if (NOTE_NUM_KINDS.includes(kind)) data = _num(rec.data);
  else if (NOTE_STR_KINDS.includes(kind)) data = _str(rec.data);
  else return null;
  if (data === null || data === undefined) return null;
  out.data = data;
  if(['event','anomaly','chain','borsa'].includes(kind)&&rec.hidden===true)out.hidden=true;
  return out;
}

/* --- KAYIT TARAFI --- */
function serializeEventsWorld(){
  const kutu = [];
  const gorulen = Array.isArray(G.inbox) ? G.inbox.slice() : [];
  /* Kayıt anında AÇIK olan bildirim kaybolmasın: runtime state
     DEĞİŞTİRİLMEDEN anlık görüntüye eklenir (UI._openNote okunur,
     yazılmaz). Aynı UID zaten kutudaysa kopyalanmaz. */
  if (typeof UI !== 'undefined' && UI && UI._openNote &&
      !gorulen.some(x => x && x.uid === UI._openNote.uid))
    gorulen.push(UI._openNote);
  let enBuyuk = 0;
  for (const it of gorulen){
    const rec = encodeNote(it);
    if (!rec) continue;
    if (rec.uid > enBuyuk) enBuyuk = rec.uid;
    kutu.push(rec);
  }
  const uid = _num(G.inboxUid);
  const seen = {};
  if (G.seenChains && typeof G.seenChains === 'object')
    for (const k in G.seenChains) if (G.seenChains[k]) seen[k] = true;
  return {inbox:kutu,
          minimized:kutu.some(n=>n.uid===G.minNote)?G.minNote:null,
          inboxUid: Math.max(uid === null ? 0 : uid, enBuyuk),
          seenChains: seen};
}

/* --- SIFIRLAMA --- */
function resetEventsRuntimeState(){
  const d = eventsWorldDefaults();
  G.inbox = d.inbox; G.inboxUid = d.inboxUid; G.seenChains = d.seenChains;
  G.dismissedBattleReports={};
  delete G.minNote; delete G.minRaw;          // ham modal HTML asla taşınmaz
  if (!_loadTxActive && typeof UI !== 'undefined' && UI){
    UI._openNote = null;
    UI.pendingOffer = null;
  }
}

/* --- YÜKLEME TARAFI --- */
function restoreEventsWorld(data, sv){
  const has = (o,k) => o && Object.prototype.hasOwnProperty.call(o, k);
  resetEventsRuntimeState();
  const bilgi = {migrated:false, from:(sv || 7), dropped:0, note:null};

  if (!data || typeof data !== 'object'){
    /* ── V6 VE ÖNCESİ GÖÇÜ ── bilgi kayıtta yok; uydurulmaz. */
    bilgi.migrated = true;
    bilgi.from = (sv || 6);
    bilgi.note = 'v6 göçü: inbox/inboxUid/seenChains eski kayıtta ' +
                 'bulunmadığı için boş kuruldu (KURTARILAMADI, uydurulmadı)';
    return bilgi;
  }

  if (has(data,'seenChains') && data.seenChains &&
      typeof data.seenChains === 'object'){
    const seen = {};
    for (const k in data.seenChains) if (data.seenChains[k]) seen[k] = true;
    G.seenChains = seen;
  }

  let enBuyuk = 0;
  if (has(data,'inbox') && Array.isArray(data.inbox)){
    const kutu = [];
    for (const rec of data.inbox){
      const it = decodeNote(rec);
      if (!it){ bilgi.dropped++; continue; }
      if (kutu.some(x => x.uid === it.uid)) continue;   // aynı UID kopyalanmaz
      if (it.uid > enBuyuk) enBuyuk = it.uid;
      kutu.push(it);                                    // SIRA korunur
    }
    /* Six visible cards; pending authored event decisions survive overflow. */
    while (kutu.filter(n=>!n.hidden).length > 6){
      const i = kutu.findIndex(x => !x.hidden&&!x.pause&&x.uid!==data.minimized);
      const fallback=kutu.findIndex(x=>!x.hidden&&x.uid!==data.minimized),chosen=i>=0?i:fallback;
      if(['event','anomaly','chain'].includes(kutu[chosen].kind))kutu[chosen].hidden=true;else kutu.splice(chosen,1);
    }
    G.inbox = kutu;
    if(Number.isSafeInteger(data.minimized)&&kutu.some(n=>n.uid===data.minimized))G.minNote=data.minimized;
  }
  /* UID en büyük yüklenen kimlikten küçük kalırsa yeni bildirim
     mevcut biriyle ÇAKIŞIRDI — güvenle yükseltilir. */
  const uid = has(data,'inboxUid') ? _num(data.inboxUid) : null;
  G.inboxUid = Math.max(uid === null ? 0 : uid, enBuyuk);
  return bilgi;
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 85F — KONUMSAL SİMÜLASYON DURUMU

   ÖLÇÜLEN KÖK NEDEN: kompakt `sys` beyaz listesi nest/ruin/cr/
   orbitHeld/supplyHackBy alanlarını hiç taşımıyordu; G.wildId,
   G.nests, G.ruins, G.raids, G.monsterAt ve G._firstTech ise
   tamamen kayıt dışıydı. Yükleme sonrası zehirli oturum değerleri
   kalıyordu — ölçümde G.wildId=0 (OYUNCU) hayatta kaldı.

   Kayıt adı → runtime alanı eşlemesi (seyrek `systems` listesi):
     i  → sys.id          ne → sys.nest {hp,timer}
     np → sys.nestPow     ru → sys.ruin {hp,max,rw,awake}
     oh → sys.orbitHeld   cr → sys.cr
     sb → sys.supplyHackBy
   ═══════════════════════════════════════════════════════════════════ */
function simulationWorldDefaults(){
  return {wildId:null, nests:[], ruins:[], raids:{},
          monsterAt:0, firstTech:{}, systems:[]};
}

/* --- ALAN DOĞRULAMA --- */
function validNest(n){
  if (!n || typeof n !== 'object') return null;
  const hp = _num(n.hp), tm = _num(n.timer);
  if (hp === null || tm === null) return null;
  return {hp, timer:tm};
}
function validRuin(r){
  if (!r || typeof r !== 'object') return null;
  const hp = _num(r.hp), mx = _num(r.max), rw = _str(r.rw);
  if (hp === null || mx === null || !rw) return null;
  /* Ödül anahtarı katalogda BULUNMALI. Geçersizse kalıntı düşürülür;
     rastgele yeni ödül SEÇİLMEZ ve RNG tüketilmez. */
  if (typeof RUIN_REWARDS === 'undefined' ||
      !RUIN_REWARDS.some(x => x.k === rw)) return null;
  return {hp, max:mx, rw, awake: r.awake === true};
}
/* Yaşayan, geçerli bir imparatorluk kimliği mi? */
function validEmpId(v){
  const id = _num(v);
  if (id === null) return null;
  const e = G.emps && G.emps[id];
  return (e && !e.dead) ? id : null;
}
/* ═══ FAZ 85F.1: KANONİK TİCARET ROTASI ANAHTARI ═══
   HOTFIX. Gerçek üretim anahtarı economy.js/tradeLinks() içinde
   `start+'_'+l` (küçük id önce) biçiminde üretilir — örn. "44_58".
   Faz 85F restore'u ise anahtarı `split(':')` ile ayrıştırıyordu ve
   GERÇEK üretim anahtarını "geçersiz" sayıp düşürüyordu; yağmalanmış
   rota yüklemede erken yeniden açılıyordu. Artık serialize ve restore
   AYNI saf yardımcıyı kullanır; hiçbir taraf biçim varsaymaz.

   Kural: tam iki sonlu tam sayı · ikisi de G.sys'te · aynı sistem
   olamaz · daima küçük id önce. RNG tüketmez, oyun durumunu
   ilerletmez. Savunmalı uyumluluk: 85F'in kısa ömürlü ":" biçimi de
   okunur ama çıktı DAİMA kanonik "_" biçimidir. */
function canonRouteKey(k){
  if (typeof k !== 'string' && typeof k !== 'number') return null;
  const s = String(k);
  const par = s.indexOf('_') >= 0 ? s.split('_')
            : (s.indexOf(':') >= 0 ? s.split(':') : null);
  if (!par || par.length !== 2) return null;
  const a = Number(par[0]), b = Number(par[1]);
  if (!isFinite(a) || !isFinite(b)) return null;
  if (!Number.isInteger(a) || !Number.isInteger(b)) return null;
  if (a === b) return null;
  if (!G.sys || !G.sys[a] || !G.sys[b]) return null;
  return (a < b) ? (a + '_' + b) : (b + '_' + a);
}
/* Ham raids sözlüğünü kanonik biçime indirger.
   Aynı kanonik anahtara düşen iki kayıt varsa EN GEÇ bitiş günü
   deterministik olarak korunur. */
function canonRaids(ham, rapor){
  const out = {};
  for (const k in (ham || {})){
    const g = _num(ham[k]);
    const ck = canonRouteKey(k);
    if (ck === null || g === null){
      if (rapor) rapor.push('raid rotası "' + k + '" geçersiz -> düşürüldü');
      continue;
    }
    if (out[ck] === undefined) out[ck] = g;
    else {
      const eski = out[ck];
      out[ck] = Math.max(eski, g);
      if (rapor) rapor.push('raid rotası "' + k + '" -> "' + ck +
        '" ile birleşti (en geç bitiş ' + out[ck] + ')');
    }
  }
  return out;
}
function validRange(v){
  const c = _num(v);
  if (c === null) return null;
  if (c === 0) return 0;
  return (typeof RANGE_NAMES !== 'undefined' && RANGE_NAMES[c]) ? c : null;
}
function validBattleReport(v){
  if (!v || typeof v!=='object') return null;
  const a=validEmpId(v.a), b=validEmpId(v.b);
  if (a===null || b===null || a===b) return null;
  const nums=(x,len,lo,hi)=>{
    if (!Array.isArray(x) || x.length!==len) return null;
    const out=[];
    for (const raw of x){const n=_num(raw);if(n===null || n<lo || n>hi)return null;out.push(n);}
    return out;
  };
  const loss=nums(v.loss,2,0,100000), retreat=nums(v.retreat,2,0,100000);
  if (!loss || !retreat) return null;
  const rounds=_num(v.rounds), band=validRange(v.band), at=_num(v.at);
  if (rounds===null || rounds<0 || at===null || band===null || band===0) return null;
  const out={a,b,at,rounds:Math.floor(rounds),band,loss,retreat,
    done:v.done===true,winner:null,last:null};
  const winner=validEmpId(v.winner);
  if (winner!==null && (winner===a || winner===b)) out.winner=winner;
  const ended=_num(v.ended); if (ended!==null) out.ended=ended;
  const lossValue=nums(v.lossValue,2,0,1e12);if(lossValue)out.lossValue=lossValue;
  if (v.last && typeof v.last==='object'){
    const ships=nums(v.last.ships,2,0,100000), ready=nums(v.last.ready,2,0,100000);
    const dealt=nums(v.last.dealt,2,0,1e12), supply=nums(v.last.supply,2,0,1);
    // Eski raporda tur öncesi pay / tur sonrası payda karışmışsa ayrıntıyı düşür.
    if (ships && ready && dealt && supply && ready.every((n,i)=>n<=ships[i])){
      out.last={ships,ready,dealt,supply};
      const orbitHit=nums(v.last.orbitHit,2,0,1e12),orbitLeft=nums(v.last.orbitLeft,2,0,1e12);
      if(orbitHit&&orbitLeft)Object.assign(out.last,{orbitHit,orbitLeft});
      const absorbed=nums(v.last.absorbed,2,0,1e12);if(absorbed)out.last.absorbed=absorbed;
    }
  }
  return out;
}

function validOrbitDamage(s, raw){
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
  const entries=[];
  for(const key of Object.keys(raw).sort()){
    if(!Object.hasOwn(STRUCTS,key)||!STRUCTS[key].def)continue;
    const damage=raw[key], hull=orbitalStructPower(s,key)*.5;
    if(Number.isFinite(damage)&&damage>0&&damage<hull)entries.push([key,damage]);
  }
  return entries.length ? Object.fromEntries(entries) : null;
}

function restoreLegacyNeutron(s){
  const owner=s.built?.notron_kale;
  if(!Number.isInteger(owner)||!G.emps[owner]||s.owner!==owner||!G.cfg.strategic)return;
  if(!s.neutron){
    const oldHull=180,newHull=STRUCTS.notron_kale.def*.5,damage=s.orbitDamage?.notron_kale;
    const ratio=Number.isFinite(damage)&&damage>0&&damage<oldHull?damage/oldHull:0;
    s.neutron={next:2,units:[{id:1,damage:newHull*ratio}]};
  }
  delete s.built.notron_kale;
  if(s.orbitDamage){
    delete s.orbitDamage.notron_kale;
    if(!Object.keys(s.orbitDamage).length)delete s.orbitDamage;
  }
}
function restoreNeutronField(s, raw){
  if(raw===undefined)return;
  if(!raw||!Number.isSafeInteger(raw.next)||raw.next<1||raw.next>=Number.MAX_SAFE_INTEGER||
      !Array.isArray(raw.units)||raw.units.length>NEUTRON_RECORD_LIMIT||
      raw.units.length&&(!G.cfg.strategic||s.owner<0||!G.emps[s.owner]))throw Error('Bozuk savunma kaydı');
  let previous=0;
  const hull=STRUCTS.notron_kale.def*.5;
  for(const unit of raw.units){
    if(!unit||!Number.isSafeInteger(unit.id)||unit.id<=previous||unit.id>=raw.next||
      !Number.isFinite(unit.damage)||unit.damage<0||unit.damage>=hull)throw Error('Bozuk savunma platformu');
    previous=unit.id;
  }
  s.neutron={next:raw.next,units:raw.units.map(unit=>({id:unit.id,damage:unit.damage}))};
}

/* --- KAYIT TARAFI --- */
function serializeSimulationWorld(){
  const sistemler = [];
  for (const s of (G.sys || [])){
    if (!s) continue;
    const rec = {};
    const ne = validNest(s.nest);           if (ne) rec.ne = ne;
    const np = _num(s.nestPow);             if (np !== null) rec.np = np;
    const ru = validRuin(s.ruin);           if (ru) rec.ru = ru;
    const oh = validEmpId(s.orbitHeld);     if (oh !== null) rec.oh = oh;
    const cr = validRange(s.cr);            if (cr !== null && cr !== 0) rec.cr = cr;
    const sb = validEmpId(s.supplyHackBy);  if (sb !== null) rec.sb = sb;
    const br = validBattleReport(s.battleReport); if (br) rec.br = br;
    const od = validOrbitDamage(s,s.orbitDamage); if(od)rec.od=od;
    if (Object.keys(rec).length){ rec.i = s.id; sistemler.push(rec); }
  }
  /* Baskınlar: KANONİK rota anahtarı → bitiş günü.
     serialize ve restore aynı yardımcıyı kullanır (FAZ 85F.1). */
  const raids = canonRaids(G.raids, null);
  /* İlk keşfeden: teknoloji katalogda, devlet listede olmalı */
  const ft = {};
  for (const t in (G._firstTech || {})){
    if (typeof TECHS !== 'undefined' && !TECHS[t]) continue;
    const id = _num(G._firstTech[t]);
    if (id === null || !G.emps[id]) continue;
    ft[t] = id;
  }
  return {
    wildId: (typeof G.wildId === 'number' && isFinite(G.wildId)) ? G.wildId : null,
    nests: (G.nests || []).filter(x => _num(x) !== null),
    ruins: (G.ruins || []).filter(x => _num(x) !== null),
    raids, monsterAt: (_num(G.monsterAt) === null ? 0 : _num(G.monsterAt)),
    firstTech: ft, systems: sistemler
  };
}

/* --- SIFIRLAMA --- */
function resetSimulationRuntimeState(){
  const d = simulationWorldDefaults();
  delete G.wildId;                        // null DEĞİL: `!== undefined` sınanıyor
  G.nests = d.nests; G.ruins = d.ruins; G.raids = d.raids;
  G.monsterAt = d.monsterAt; G._firstTech = d.firstTech;
  /* Yeni oyunun sistemlerinde önceki oyundan kalmış olabilecek
     simulation alanları temizlenir. */
  for (const s of (G.sys || [])){
    if (!s) continue;
    delete s.nest; delete s.nestPow; delete s.ruin;
    delete s.orbitHeld; delete s.cr; delete s.supplyHackBy; delete s.battleReport;
    delete s.orbitDamage; delete s._battleExchanges;
  }
}

/* wildId: yalnız yaşayan, wild, crisisSide OLMAYAN devlet geçerli. */
function validWildId(v){
  const id = _num(v);
  if (id === null) return null;
  const e = G.emps && G.emps[id];
  if (!e || e.dead || e.wild !== true || e.crisisSide === true) return null;
  return id;
}
function wildCandidates(){
  const a = [];
  for (const e of (G.emps || []))
    if (e && !e.dead && e.wild === true && e.crisisSide !== true &&
        typeof e.id === 'number') a.push(e.id);
  a.sort((x,y) => x - y);
  return a;
}

/* Kayıttaki sırayı KORUYARAK indeksi uzlaştırır. */
function reconcileIndex(kayitli, alan){
  const out = [], gorulen = {};
  let temizlenen = 0;
  for (const raw of (Array.isArray(kayitli) ? kayitli : [])){
    const id = _num(raw);
    if (id === null || gorulen[id] || !G.sys[id] || !G.sys[id][alan]){
      temizlenen++; continue;
    }
    gorulen[id] = true; out.push(id);
  }
  /* Sistemde yapı var ama indekste eksikse deterministik (id sırası) ekle */
  let eklenen = 0;
  for (const s of (G.sys || [])){
    if (s && s[alan] && !gorulen[s.id]){ out.push(s.id); gorulen[s.id] = true; eklenen++; }
  }
  return {list:out, temizlenen, eklenen};
}

/* --- YÜKLEME TARAFI --- */
function restoreSimulationWorld(data, sv){
  const has = (o,k) => o && Object.prototype.hasOwnProperty.call(o, k);
  resetSimulationRuntimeState();
  const bilgi = {migrated:false, from:(sv || 8), repair:[],
                 droppedSystems:0, note:null};

  if (!data || typeof data !== 'object'){
    /* ── V7 VE ÖNCESİ GÖÇÜ ──
       nest/ruin/cr/orbitHeld/supplyHackBy ve indeksler v7 kaydında
       BULUNMUYOR: uydurulmaz, boş bırakılır. Yalnız wildId mevcut
       imparatorluk listesinden deterministik olarak geri bulunur. */
    bilgi.migrated = true;
    bilgi.from = (sv || 7);
    const aday = wildCandidates();
    if (aday.length){
      G.wildId = aday[0];
      if (aday.length > 1)
        bilgi.repair.push('v7: birden çok wild adayı [' + aday.join(',') +
                          '] -> en küçük id ' + aday[0]);
    }
    G.monsterAt = 0;
    bilgi.note = 'v7 göçü: wildId yaşayan wild devletten geri bulundu; ' +
                 'nests/ruins/sistem alanları/raids/firstTech eski kayıtta ' +
                 'bulunmadığı için KURTARILAMADI (uydurulmadı)';
    return bilgi;
  }

  /* 1) Sistem alanları — indeks uzlaştırmasından ÖNCE kurulmalı */
  if (has(data,'systems') && Array.isArray(data.systems)){
    for (const rec of data.systems){
      const id = rec ? _num(rec.i) : null;
      const s = (id !== null) ? G.sys[id] : null;
      if (!s){ bilgi.droppedSystems++; continue; }
      const ne = validNest(rec.ne);          if (ne) s.nest = ne;
      const np = _num(rec.np);               if (np !== null) s.nestPow = np;
      const ru = validRuin(rec.ru);
      if (ru) s.ruin = ru;
      else if (rec.ru) bilgi.repair.push('sys#' + id + ' geçersiz ruin ödülü -> düşürüldü');
      const oh = validEmpId(rec.oh);
      if (oh !== null) s.orbitHeld = oh;
      else if (rec.oh !== undefined) bilgi.repair.push('sys#' + id + ' geçersiz orbitHeld -> temizlendi');
      const cr = validRange(rec.cr);         if (cr !== null && cr !== 0) s.cr = cr;
      const sb = validEmpId(rec.sb);
      if (sb !== null) s.supplyHackBy = sb;
      else if (rec.sb !== undefined)
        /* Aktif sabotajın kendisi (sys.supplyHack) korunur; yalnız
           atıf temizlenir — rastgele başka devlete BAĞLANMAZ. */
        bilgi.repair.push('sys#' + id + ' geçersiz supplyHackBy -> atıf temizlendi');
      const br = validBattleReport(rec.br);
      if (br) s.battleReport = br;
      else if (rec.br !== undefined)
        bilgi.repair.push('sys#' + id + ' geçersiz battleReport -> temizlendi');
      const od=validOrbitDamage(s,rec.od);
      if(od)s.orbitDamage=od;
    }
  }

  /* 2) İndeksler — kayıttaki SIRA korunur (wildTurn RNG sırasını etkiler) */
  const n = reconcileIndex(has(data,'nests') ? data.nests : [], 'nest');
  G.nests = n.list;
  if (n.temizlenen || n.eklenen)
    bilgi.repair.push('nests: ' + n.temizlenen + ' geçersiz/tekrar temizlendi, ' +
                      n.eklenen + ' eksik eklendi');
  const r = reconcileIndex(has(data,'ruins') ? data.ruins : [], 'ruin');
  G.ruins = r.list;
  if (r.temizlenen || r.eklenen)
    bilgi.repair.push('ruins: ' + r.temizlenen + ' geçersiz/tekrar temizlendi, ' +
                      r.eklenen + ' eksik eklendi');

  /* 3) wildId guard */
  const kayitliW = has(data,'wildId') ? data.wildId : null;
  const gecerli = validWildId(kayitliW);
  if (gecerli !== null) G.wildId = gecerli;
  else {
    const aday = wildCandidates();
    if (aday.length){
      G.wildId = aday[0];
      if (kayitliW !== null && kayitliW !== undefined)
        bilgi.repair.push('wildId ' + kayitliW + ' geçersiz -> ' + aday[0]);
      else if (aday.length > 1)
        bilgi.repair.push('birden çok wild adayı -> en küçük id ' + aday[0]);
    } else if (kayitliW !== null && kayitliW !== undefined){
      /* Aday YOK: sıradan devleti ASLA korsan yapma, yeni devlet üretme. */
      bilgi.repair.push('wildId ' + kayitliW + ' geçersiz ve wild aday yok — bağlanmadı');
    }
  }

  /* 4) Baskınlar — yükleme raidTick ÇALIŞTIRMAZ, süresi geçmişi silmez */
  if (has(data,'raids') && data.raids && typeof data.raids === 'object'){
    /* FAZ 85F.1: gerçek üretim biçimi "a_b"; ":" yalnız savunmalı
       uyumluluk için okunur ve kanonik biçime dönüştürülür. */
    G.raids = canonRaids(data.raids, bilgi.repair);
  }
  if (has(data,'monsterAt')){
    const m = _num(data.monsterAt);
    G.monsterAt = (m === null ? 0 : m);
  }
  if (has(data,'firstTech') && data.firstTech &&
      typeof data.firstTech === 'object'){
    const ft = {};
    for (const t in data.firstTech){
      if (typeof TECHS !== 'undefined' && !TECHS[t]) continue;
      const id = _num(data.firstTech[t]);
      /* Devlet ölmüş olabilir — tarihsel kayıt korunur; yalnız
         imparatorluk listesinde BULUNMASI aranır. */
      if (id === null || !G.emps[id]) continue;
      ft[t] = id;
    }
    G._firstTech = ft;
  }
  return bilgi;
}

function serialize(){
  return JSON.stringify({
    v:8, cfg:G.cfg, day:G.day, year:G.year, month:G.month, seed:G.seed, log:G.log, rs:RND_STATE,
    /* FAZ 86C.4H-R2: DÜNYA SINIRLARI KAYDA GİRİYOR.
       ÖLÇÜLEN HATA: G.W/G.H yalnız setupGame'de kuruluyordu ve
       kayda HİÇ yazılmıyordu. Küçük dünyalı bir oturumda büyük
       bir kayıt açılınca G.W önceki oyundan kalıyordu (ölçüm:
       ULU kayıt 6881 olmalıyken 4912'de kaldı) ve clampCam üst
       sınırı 5212'ye düşüp 30 sistemi ERİŞİLEMEZ yapıyordu.
       v8 KALIR — ek alan, okunamadığında deterministik olarak
       yeniden türetilir. */
    W:G.W, H:G.H, ...(G.fleetJournal?.length?{fleetJournal:G.fleetJournal}:{}), ...(G.portals?.length?{portals:G.portals}:{}), warLedger:G.warLedger, settlements:G.settlements, jointOps:G.jointOps,
    viewPrefs:{federations:FED_LINKS_ON,alliances:ALLY_LINKS_ON,wars:WAR_LINKS_ON,dismissedBattles:cleanBattleDismissals(G.dismissedBattleReports)},
    /* FAZ 85A: politik küresel durum tek alt nesnede */
    world: serializePoliticalWorld(),
    /* FAZ 85C: oyun sonu krizi */
    threats: serializeCrisisWorld(),
    /* FAZ 85D: konumsal olmayan kampanya durumu */
    campaign: serializeCampaignWorld(),
    /* FAZ 85F: konumsal simülasyon durumu */
    simulation: serializeSimulationWorld(),
    /* FAZ 85E: bildirim/karar kuyruğu (JSON-güvenli codec) */
    events: serializeEventsWorld(),
    news: typeof GalacticNews!=='undefined'?GalacticNews.state():undefined,
    diplomaticInbox: typeof DiplomaticInbox!=='undefined'?DiplomaticInbox.state():undefined,
    construction: typeof RemoteConstruction!=='undefined'?RemoteConstruction.state():undefined,
    commerce: typeof Commerce!=='undefined'?Commerce.state():undefined,
    economyHistory: typeof EconomyLedger!=='undefined'?EconomyLedger.state():undefined,
    /* ═══ FAZ 77E: KAYIT KAPSAMI GENİŞLETİLDİ ═══
       KÖK NEDEN: uzay yapıları (built), süren inşaatlar (work),
       ralli noktaları ve coğrafya bayrakları HİÇ kaydedilmiyordu.
       Yüklemeden sonra tersaneler, karakollar ve geçitler yok
       oluyordu — sınır/hakimiyet çizimi de bunlara dayandığı için
       harita yarım görünüyordu. */
    sys: G.sys.map(s=>({i:s.id, x:s.x, y:s.y, n:s.name, st:STARS.indexOf(s.star),
      p:s.planets, l:s.lanes, o:s.owner, sv:s.surv, se:s.seen, nc:s.nativeChart?.length?s.nativeChart:undefined, q:s.queue,
      an:s.anom, ak:s.anomK, d:s.def, sr:s.shareRev,
      b:s.built, w:s.work, ry:s.rally, lb:s.loopBuild, br:s._reach,
      nd:s.neutron, es:s.orbitalShieldOn||undefined, dp:s.defensePlan,
      pu:s.pulsar, nb:s.nebulaS, wd:s.wander, wf:s.wanderFrom,
      yl:s.yardLock, co:s.cOff, sh:s.supplyHack, rd:s.radiation})),
    // Elenen devletin keşif görevi yüklemede zaten kapanır. Aynı kuralı kayıt
    // görünümünde uygula, simülasyon nesnelerine ve yaşayan görevlere dokunma.
    emps: G.emps, fl: G.fleets.map(f=>f.explore&&G.emps[f.e]?.dead?{...f,explore:undefined}:f), nf: G.nextFleet
  });
}
/* ═══════════════════════════════════════════════════════════════════
   FAZ 83 — YÜKLEME SONRASI TÜRETİLMİŞ DURUM
   Modlar, yapı indeksi, sınır ve görüş bu sırayla kurulur.
   Sınırın uygulanmış değerini giriş, ikmal ve karakol izinleri okur.
   Eski kayıt, geçersiz alan veya misafir aynasında güncel girdilerden
   türetilir. Yeni tam kayıtta ay içine ait uygulanmış değer korunur.
   ═══════════════════════════════════════════════════════════════════ */
let LOAD_VIEW_ONLY=false;   // SAVE8-GENEL-ONARIM.0: kayıt yüklemesi sırasında görüş yalnız görünüm (applySaveData kurar)
function rebuildDerivedStateAfterLoad(deferRender,savedSystems){
  const viewOnly=LOAD_VIEW_ONLY;
  normalizeIdentities(true);
  if(typeof restoreAIStrategicPlans==='function')restoreAIStrategicPlans();
  if(typeof fedNormalize==='function')for(const f of G.feds||[]){fedNormalize(f);fedRestoreAgenda(f);}
  /* 1. İmparatorluk geçici önbellekleri */
  for (const x of G.emps){
    x._prof = null;
    x._powAt = -1; x._supAt = -1; x._gateAt = -1;
    x._trAt = -1; x._trCache = null;
    if (typeof recalcMods === 'function') recalcMods(x);
  }
  /* 2. Uzay yapıları indeksi (reach ve gelir buna bakar) */
  if (typeof rebuildStructIndex === 'function') rebuildStructIndex();
  /* 3. Sınır yarıçapları — _reach burada doğuyor */
  if (typeof refreshReach === 'function') refreshReach();
  if (savedSystems){
    const maxReach = Math.hypot(G.W,G.H);
    for (const s of G.sys){
      const saved = savedSystems[s.id].br;
      if (Number.isFinite(saved) && saved >= 0 && saved <= maxReach) s._reach = saved;
    }
  }
  /* 4. Görüş */
  if (typeof updateVision === 'function') updateVision(!viewOnly);   // SAVE8-GENEL-ONARIM.0: kayıt yüklemesinde yalnız görünüm
  /* 5. Görsel önbellekler — eski dokular atılsın */
  if (!deferRender && typeof View !== 'undefined' && View.invalidateRenderCaches)
    View.invalidateRenderCaches('load');      // FAZ 83.1: merkezî
  /* 6. Filo başına türetilmiş lojistik/menzil önbellekleri */
  for (const f of G.fleets){
    delete f._opAt; delete f._opList; delete f._opR;
    delete f._logiAt; delete f._logiNet; delete f._logiPort;
  }
}

/* ═══ SAVE8-GENEL-ONARIM.0: UYGULANMIŞ EKONOMİ YÜKLEMEDE KORUNUR ═══
   Kesintisiz oyunda gelir, modlar, lüks ve ticaret ağı yalnız aylık
   economyTick'te (ve kendi olay yollarında) yeniden hesaplanır; ay içinde
   uygulanmış değer sürer. Yükleme ise bunları ay ortasında güncel siyasi
   durumdan yeniden kuruyordu (ör. lüks hakkı erken düşüyor, kalkan / enerji
   çarpanı değişiyordu). Bu alanlar Save8 v8'de ZATEN var: doğrulanırlarsa
   yükleme sonunda kayıttaki değere geri konur. Yeni alan yok, RNG yok.
   Siyasi kapılar (ambargo, savaş, liman) her çağrıda güncel durumdan okunur;
   korunan değer yalnız uygulanmış iktisadi etkidir. Doğrulanmayan devlet ve
   misafir aynası (mpVisible) eski yeniden hesap yolunda kalır. */
const LOAD_KEEP_FIELDS=['inc','mods','cap','luxury','luxOwn','luxImport','trade','fleetUp','fleetAlloyUp',
  'adminCost','foodNeed','cgNeed','structs','_prof','_powC','_powAt','_press','_pressAt','_supAt','_gateAt',
  '_trAt','_trCache','_trSig'];
const LOAD_KEEP_DEAD=['mods','cap','_prof','_powAt','_pressAt','_supAt','_gateAt','_trAt','_trCache','_pers','_persAt'];   /* ÖZEL-MATERYAL-EKONOMİSİ.0: elenmiş devletin mizaç damgası da (yükleme personaOf ile yeniden damgalıyordu) */
const LOAD_KEEP_MODS=['minMul','eneMul','yiyMul','alaMul','araMul','etkFlat','eneFlat','dmgMul','shMul','hullMul',
  'spdMul','growMul','upMul','buildMul','sensor','capFlat','tradeMul','stab'];
function loadKeepValid(e,n,day){
  const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),fin=x=>typeof x==='number'&&Number.isFinite(x);
  const opt=x=>x===undefined||fin(x),stamp=x=>x===undefined||x===null||fin(x)&&x>=-1&&x<=day;
  const lux=x=>rec(x)&&Object.keys(x).every(k=>Object.hasOwn(LUXURY,k)&&x[k]===true);
  const sysId=id=>Number.isInteger(id)&&id>=0&&id<G.sys.length;
  // Draw and cached tradeInfo both consume these links after loading.
  const link=l=>rec(l)&&sysId(l.a)&&sysId(l.b)&&(l.path==null||Array.isArray(l.path)&&l.path.every(sysId));
  const trade=x=>rec(x)&&Array.isArray(x.links)&&x.links.every(link)&&fin(x.mul)&&x.mul>=0&&x.mul<=TRADE_CAP&&fin(x.n);
  if(!rec(e.mods)||!LOAD_KEEP_MODS.every(k=>fin(e.mods[k]))||!Object.values(e.mods).every(v=>fin(v)&&Math.abs(v)<=1e6))return false;
  if(!rec(e.inc)||!['min','ene','yiy','ala','ara','etk','tuk'].every(k=>fin(e.inc[k])))return false;
  if(!fin(e.cap)||e.cap<0||!lux(e.luxury)||!lux(e.luxOwn)||!rec(e.luxImport))return false;
  if(!Object.entries(e.luxImport).every(([k,v])=>Object.hasOwn(LUXURY,k)&&Number.isInteger(v)&&v>=0&&v<n&&v!==e.id&&G.emps[v]))return false;   /* veren ay ortasında elenmiş olabilir: kesintisiz oyunda ay sonuna kadar sürer */
  if(!Object.keys(e.luxury).every(k=>e.luxOwn[k]===true||Object.hasOwn(e.luxImport,k)))return false;
  if(!trade(e.trade)||!(e._trCache===undefined||e._trCache===null||trade(e._trCache)))return false;
  if(!['fleetUp','fleetAlloyUp','adminCost','foodNeed','cgNeed','_powC','_press'].every(k=>opt(e[k])))return false;
  if(!['_powAt','_pressAt','_supAt','_gateAt','_trAt'].every(k=>stamp(e[k])))return false;
  if(!(e._trSig===undefined||typeof e._trSig==='string'))return false;
  if(!(e._prof===undefined||e._prof===null||rec(e._prof)&&Object.values(e._prof).every(fin)))return false;
  /* Lüks hakkı: motor yalnız geçerli mal + başka, var olan devlet yazar. Geçersiz kayıt (eski / elle bozulmuş) → eski yol (temizlik + yeniden hesap). */
  if(!(e.luxGrant===undefined||rec(e.luxGrant)&&Object.entries(e.luxGrant).every(([k,g])=>Object.hasOwn(LUXURY,k)&&Number.isInteger(g)&&g>=0&&g<n&&g!==e.id)))return false;
  if(!(e.luxGrantLog===undefined||Array.isArray(e.luxGrantLog)))return false;
  return e.structs===undefined||rec(e.structs);
}
/* Kayıtlı mod / kapasite, KAYITTAKİ durumla (kayıtlı lüks seti dahil) yeniden hesaplanan değerle tutarlı olmalı. Kesintisiz oyunda
   ay içi sapma yalnız zamana bağlı etkilerden gelir (ölçülen en büyük: çarpan 0,03, istikrar 0,19); tolerans 0,3 + %5.
   Sahte büyük değer (ör. kalkan 1e6) ya da eksik / fazla anahtar → o devlet eski yeniden hesap yolunda. recalcMods RNG çekmez;
   devletin kendi alanları çağrıdan sonra aynen geri konur (yükleyici hemen ardından kendi recalcMods'unu zaten yapar). */
function loadKeepModsMatch(e){
  const own=Object.keys(e),ds=own.map(k=>[k,Object.getOwnPropertyDescriptor(e,k)]);let ok=false;
  try{const m=e.mods,cap=e.cap;recalcMods(e);const x=e.mods,tol=v=>.3+.05*Math.abs(v);
    // Askerî Kurulun ay içindeki moral olayları bir sonraki mod hesabına kadar uygulanmamış olabilir.
    const military=e.factions?.find(f=>f.k==='asker');
    let capAllowance=0;
    if(military&&Number.isFinite(military.pow)&&Array.isArray(military.log)){
      const monthStart=G.day-G.day%30;
      const moodSwing=military.log.reduce((sum,row)=>
        row?.d>=monthStart&&row.d<=G.day&&Number.isFinite(row.v)?sum+Math.abs(row.v)+.5:sum,0);
      capAllowance=Math.min(1,moodSwing/40)*FACTIONS.asker.good.capFlat*facPowerMul(e)*clamp(military.pow,0,100)/100;
    }
    ok=Object.keys(m).length===Object.keys(x).length&&
      Object.keys(x).every(k=>Object.hasOwn(m,k)&&Math.abs(m[k]-x[k])<=tol(x[k])+(k==='capFlat'?capAllowance:0))&&
      Math.abs(cap-e.cap)<=tol(e.cap)+capAllowance*Math.abs(1+m.capMul);}
  catch(err){ok=false;}
  for(const k of Object.keys(e))if(!own.includes(k))delete e[k];for(const [k,dd] of ds)Object.defineProperty(e,k,dd);
  return ok;
}
let LOAD_KEEP_LAST=null;   // tanı (kayda girmez): son yüklemede korunan / eski yola düşen devlet sayısı
function loadKeepCapture(d){
  LOAD_KEEP_LAST=null;if(Array.isArray(d.mpVisible))return null;
  const keep=[];let rejected=0;keep.dead=[];
  for(const e of G.emps){
    if(e&&e.dead){
      /* Elenmiş devletin önbellekleri ve mod / kapasitesi kesintisiz oyunda ölüm anındaki değerde donar (memTick / aiTurn / economyTick ölüyü atlar); yükleme bunları
         sıfırlıyordu → yükle → kaydet farkı. Biçimi geçerliyse kayıttaki değer geri konur (ölü devletin ekonomisi okunmaz). */
      const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),ok=x=>x===undefined||x===null||typeof x==='number'&&!Number.isNaN(x);
      if((e._prof===undefined||e._prof===null||rec(e._prof)&&Object.values(e._prof).every(v=>typeof v==='number'&&Number.isFinite(v)))
        &&(e._trCache===undefined||e._trCache===null||rec(e._trCache)&&Array.isArray(e._trCache.links))&&['_powAt','_pressAt','_supAt','_gateAt','_trAt'].every(k=>ok(e[k]))
        &&rec(e.mods)&&Object.values(e.mods).every(v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=1e6)&&(e.cap===undefined||typeof e.cap==='number'&&Number.isFinite(e.cap))
        &&(e._pers===undefined||Object.hasOwn(PERSONAS,e._pers))&&(e._persAt===undefined||Number.isInteger(e._persAt)&&e._persAt>=0&&e._persAt<=(G.memAge||0)))
        keep.dead.push([e,LOAD_KEEP_DEAD.map(k=>Object.getOwnPropertyDescriptor(e,k))]);
      continue;
    }
    if(!e)continue;
    if(!loadKeepValid(e,G.emps.length,G.day)||!loadKeepModsMatch(e)){rejected++;continue;}
    const pers=Object.hasOwn(PERSONAS,e._pers)&&Number.isInteger(e._persAt)&&e._persAt>=0&&e._persAt<=(G.memAge||0)?[e._pers,e._persAt]:!Object.hasOwn(e,'_pers')&&!Object.hasOwn(e,'_persAt')?'yok':null;
    /* luxGrant / luxGrantLog: yüklemedeki economyTick(true) → luxGrantApply ay ortasında biten hakkı (ör. veren elendi) silip günlüğe
       yükleme gününü yazıyordu; kesintisiz oyunda bu ay sonunda olur. Kayıttaki hâl kopya olarak geri konur. */
    const lg=['luxGrant','luxGrantLog'].map(k=>Object.hasOwn(e,k)?JSON.stringify(e[k]):null);
    keep.push([e,LOAD_KEEP_FIELDS.map(k=>Object.getOwnPropertyDescriptor(e,k)),pers,lg]);
  }
  LOAD_KEEP_LAST={kept:keep.length,rejected,dead:keep.dead.length};
  return keep;
}
function loadKeepRestore(keep){
  if(!keep)return;
  for(const [e,ds] of keep.dead)LOAD_KEEP_DEAD.forEach((k,i)=>{if(ds[i])Object.defineProperty(e,k,ds[i]);else delete e[k];});
  for(const [e,ds,pers,lg] of keep){
    LOAD_KEEP_FIELDS.forEach((k,i)=>{if(ds[i])Object.defineProperty(e,k,ds[i]);else delete e[k];});
    ['luxGrant','luxGrantLog'].forEach((k,i)=>{if(lg[i]===null)delete e[k];else e[k]=JSON.parse(lg[i]);});
    /* Mizaç önbelleği (_pers/_persAt): yükleme personaOf'u ay içinde yeniden damgalıyordu (N'de ay başına kadar eski damga).
       Değer aynı anahtarsa ya da yüklemede hiç hesaplanmadıysa kayıttaki damga geri konur; kayıtta hiç yoksa silinir
       (gerektiğinde RNG'siz yeniden hesaplanır); değer değiştiyse taze kalır. */
    if(pers==='yok'){delete e._pers;delete e._persAt;}
    else if(pers&&(e._pers===undefined||e._pers===pers[0])){e._pers=pers[0];e._persAt=pers[1];}
  }
}

/* ═══ FAZ 86C.4H-R2: DÜNYA SINIRLARININ DETERMİNİSTİK KURULUMU ═══ */
function worldBoundsFrom(d){
  const say = (d && Array.isArray(d.sys)) ? d.sys.length : 0;
  /* 1) Kayıttaki değer — sonlu ve makul ise. */
  const gecerli = v => (typeof v === 'number' && isFinite(v) &&
                        v >= 500 && v <= 200000);
  let w = gecerli(d && d.W) ? d.W : null;
  let h = gecerli(d && d.H) ? d.H : null;
  /* 2) cfg.size katalog değeri (eski v8 kayıtları). */
  if (w === null || h === null){
    /* ⚠ SIZES[sz].n İSİMdir ('ULU'); sistem sayısı `.sys` alanıdır.
       İsim kullanılırsa galaxyScale NaN üretir ve G.W NaN kalır
       (ölçüldü: eski kayıtta ve bozuk girdide W null/NaN). */
    let n = say;
    const sz = d && d.cfg && d.cfg.size;
    if (sz && typeof SIZES !== 'undefined' && SIZES[sz] &&
        isFinite(SIZES[sz].sys)) n = SIZES[sz].sys;
    if (!isFinite(n) || n <= 0) n = Math.max(30, say);
    const g = galaxyScale(Math.max(30, n));
    if (w === null) w = g;
    if (h === null) h = g;
  }
  /* 3) Gerçek koordinatları KAPSA — dünya asla küçültülmez. */
  let mx = 0, my = 0;
  for (const s of (d && d.sys) || []){
    if (s && isFinite(s.x) && s.x > mx) mx = s.x;
    if (s && isFinite(s.y) && s.y > my) my = s.y;
  }
  if (mx > w) w = Math.ceil(mx);
  if (my > h) h = Math.ceil(my);
  /* Son emniyet: hiçbir yol sonlu değer üretemediyse kanonik taban. */
  if (!isFinite(w) || w < 500) w = galaxyScale(Math.max(30, say));
  if (!isFinite(h) || h < 500) h = galaxyScale(Math.max(30, say));
  return {W:w, H:h};
}
function restoreWorldBounds(d){
  const b = worldBoundsFrom(d);
  G.W = b.W; G.H = b.H;
  return b;
}

/* MP-P0-DESYNC1: son yükleme reddinin nedeni — aşama (json / envelope / apply / busy), kısa kod ve gerekirse alan yolu.
   Yalnız yapı ve alan adı tutulur: kayıttaki değer, ad, oturum jetonu ya da oda anahtarı tanıya girmez. Kayıt sonucu (true/false)
   ve doğrulama kuralları değişmez; misafir bunu "Galaksi verisi kurulamadı" satırında ve kopyalanabilir tanıda gösterir. */
let SAVE_LOAD_REJECT = null;
function saveLoadReject(){ return SAVE_LOAD_REJECT ? {...SAVE_LOAD_REJECT} : null; }
function loadReject(stage, code, path){ SAVE_LOAD_REJECT = {stage, code, path:path || ''}; return false; }
function validSaveEnvelope(d){
  /* JSON sözdizimi doğru olsa bile eksik bir zarf, atamalar başladıktan
     sonra hata verip çalışan dünyayı yarım değiştirebiliyordu. Burada yalnız
     deserialize'ın doğrudan kullandığı temel kökleri ve kimlikleri sınarız. */
  const record = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  if (!record(d) || !Array.isArray(d.sys) || !d.sys.length ||
      !Array.isArray(d.emps) || !d.emps.length || !Array.isArray(d.fl) ||
      !record(d.cfg)) return loadReject('envelope', 'root', '');
  /* 90RC.1: temel zarfın içindeki bozuk değerler de atamalardan önce
     reddedilir. Eski negatif stoklar burada düzeltilmez veya silinmez. */
  if (!Number.isFinite(d.day) || d.day < 0) return loadReject('envelope', 'day', 'day');
  if(d.cfg.strategic!==undefined&&typeof d.cfg.strategic!=='boolean')return loadReject('envelope','strategic','cfg.strategic');
  if (!Number.isInteger(d.year) ||
      !Number.isInteger(d.month) || d.month < 1 || d.month > 12) return loadReject('envelope', 'date', 'year/month');
  const badSys = d.sys.findIndex((s,i) => !(s && Number.isInteger(s.i) && s.i === i &&
      Number.isFinite(s.x) && Number.isFinite(s.y) &&
      Array.isArray(s.p) && s.p.every(record) && Array.isArray(s.l) &&
      /* SAVE8-GENEL-ONARIM.0: sistem sahibi -1 ya da var olan devlet (kesintisiz oyunda hep böyle; 156 kayıt / 43.675 sistem).
         Sahte sahip (ör. 999) eskiden kabul edilip ilk AI turunda çöküyordu (wildTurn G.emps[owner].wild). */
      (s.o === undefined || Number.isInteger(s.o) && s.o >= -1 && s.o < d.emps.length)));
  if (badSys >= 0) return loadReject('envelope', 'system', 'sys[' + badSys + ']');
  const badEmp = d.emps.findIndex((e,i) => !(e && Number.isInteger(e.id) && e.id === i &&
      record(e.res) && BASE_RESOURCE_IDS.every(k => Number.isFinite(e.res[k])) &&
      STRATEGIC_IDS.every(k=>!Object.hasOwn(e.res,k)||(d.cfg.strategic===true&&Number.isFinite(e.res[k])&&e.res[k]>=0&&e.res[k]<=Number.MAX_SAFE_INTEGER)) &&
      Array.isArray(e.colonies)));
  if (badEmp >= 0) return loadReject('envelope', 'empire', 'emps[' + badEmp + ']');
  if (!validInternalWarnings(d)) return loadReject('envelope', 'internalWarning', '');
  for (const s of d.sys) for (let j = 0; j < s.p.length; j++){
    const deposit=s.p[j].strategic;
    if(deposit!==undefined&&(!isStrategicResource(deposit)||d.cfg.strategic!==true))
      return loadReject('envelope','strategicDeposit','sys['+s.i+'].p['+j+']');
    const issue = internalPolicyIssue(s.p[j].col?.crisisPolicy, d.emps.length);
    if (issue) return loadReject('envelope', 'crisisPolicy.' + issue, 'sys[' + s.i + '].p[' + j + '].col.crisisPolicy');
  }
  const fleetIds = new Set();
  const badFleet = d.fl.findIndex(f => {
    if (!record(f) || !Number.isInteger(f.id) || fleetIds.has(f.id) ||
        !Number.isInteger(f.e) || !d.emps[f.e] || !Array.isArray(f.ships) ||
        !f.ships.every(sh => record(sh) && typeof sh.c === 'string')) return true;
    fleetIds.add(f.id);
    return false;
  });
  if (badFleet >= 0) return loadReject('envelope', 'fleet', 'fl[' + badFleet + ']');
  const culture = cultureEnvelopeIssue(d);
  return !culture || loadReject('envelope', 'culture', culture);
}
/* 90RC.2: yükleme onay ekranı kayıt metnini dünyaya dokunmadan tanır.
   Ayrıntılı uygulama kapısı yine deserialize/validSaveEnvelope'dur. */
function inspectSaveText(txt){
  try {
    const d = JSON.parse(txt);
    if (!validSaveEnvelope(d)) return {ok:false, why:'invalid'};
    return {ok:true, year:d.year, month:d.month,
      name:(d.emps[0] && typeof d.emps[0].name === 'string' && d.emps[0].name)
        ? d.emps[0].name : 'Hanedan'};
  } catch(e){ return {ok:false, why:'invalid'}; }
}
/* 90RC.3: bütün G grafiği özgün referanslarıyla geri alınır. G.nebula
   yalnız değiştirilen bir çizim yüzeyidir; piksel belleği günlüğe alınmaz.
   View/DOM/pointer ve UI bildirim seçimi commit öncesi DEĞİŞMEZ. */
let _loadTxActive = false;
function loadCheckpoint(stage){
  if (typeof G._loadFailInject === 'function') G._loadFailInject(stage);
}
function deserialize(txt){
  SAVE_LOAD_REJECT = null;
  if (_loadTxActive || G._sideBuf || (typeof _dealTxActive !== 'undefined' && _dealTxActive)) return loadReject('busy', 'transaction', '');
  let tx = null, selection, buf = [], stage = 'json';
  _loadTxActive = true;
  try {
    const d = JSON.parse(txt);
    stage = 'apply';
    if (!validSaveEnvelope(d)) return false;
    selection = {sys:View.selSys && View.selSys.id, fleet:View.sel && View.sel.id};
    tx = {records:txCaptureGraph([G], new Set([G.nebula])), rng:RND_STATE,
      side:Object.getOwnPropertyDescriptor(G,'_sideBuf')};
    G._sideBuf = buf;
    loadCheckpoint('before:apply');
    applySaveData(d);
    loadCheckpoint('after:economy');
    commitSideBuffer(buf);
    loadCheckpoint('before:commit');
    if (tx.side) Object.defineProperty(G,'_sideBuf',tx.side); else delete G._sideBuf;
  } catch(e){
    if (tx){ txRestoreGraph(tx.records); RND_STATE = tx.rng; }
    try { logDiag('load', 'Kayıt uygulanamadı: ' + String(e && e.message || e)); } catch(ignore){}
    return loadReject(stage, stage === 'json' ? 'syntax' : 'exception', String(e && e.message || e).replace(/[\u0000-\u001f]/g, ' ').slice(0, 80));
  } finally { _loadTxActive = false; }
  // Geri alınamaz tarayıcı etkileri ancak dünya başarıyla kurulduktan sonra.
  finishSaveLoad(selection);
  flushSideBuffer(buf);
  return true;
}
function applySaveData(d){
  G.cfg = d.cfg; G.day = d.day; G.year = d.year; G.month = d.month;
  G._defenseMirror=Array.isArray(d.mpVisible);
  G.seed = d.seed; G.log = d.log || [];G._newsSetup=false;G._95eFaults={};
  if (typeof d.rs === 'number') rndSeed(d.rs);
  G.sys = d.sys.map(s=>({
    id:s.i, x:s.x, y:s.y, name:s.n, star:STARS[s.st]||STARS[0], planets:s.p,
    lanes:s.l, owner:s.o, surv:s.sv, seen:s.se, queue:s.q, anom:s.an,
    ...(Array.isArray(s.nc)?{nativeChart:[...new Set(s.nc.filter(id=>Number.isInteger(id)&&id>=0&&id<d.emps.length&&s.se.includes(id)))]}:{}),
    anomK:s.ak || 'sinyal', def:s.d||0, shareRev:s.sr,
    /* FAZ 77E: geri yüklenen alanlar */
    built:s.b, work:s.w, rally:s.ry, loopBuild:s.lb,
    pulsar:s.pu, nebulaS:s.nb, wander:s.wd, wanderFrom:s.wf,
    yardLock:s.yl, supplyHack:s.sh, radiation:s.rd
  }));

  /* ═══ FAZ 86C.4H-R2: TEK KANONİK DÜNYA SINIRI ═══
     G.sys kurulduktan HEMEN SONRA, clampCam / boyuta bağlı çizim
     önbellekleri / türetilmiş durum HESAPLANMADAN ÖNCE çalışır.
     Öncelik sırası:
       1) kayıttaki W/H (yeni kayıtlar)
       2) cfg.size katalog değeri üzerinden galaxyScale
       3) sistem sayısı üzerinden galaxyScale
     Her durumda gerçek sistem koordinatlarını KAPSAYACAK şekilde
     genişletilir — dünya asla kayda uydurulup küçültülmez ve
     koordinatlar yeniden üretilmez. */
  restoreWorldBounds(d);
  G.emps = d.emps;
  G.emps.forEach(restoreHumanDecisions);
  for(const e of G.emps){e.ethics=e.ethics||{};if(!Number.isFinite(e.ethics.ahl))e.ethics.ahl=0;} G.fleets = d.fl; G.nextFleet = d.nf;
  G.p = G.emps[0];
  G._identityViewPrefs=d.viewPrefs;
  restoreShipments();
  restoreFleetReferences();
  restoreFleetTemplates();
  for(const f of G.fleets){
    const d=f.defenseOrder;
    if(d===undefined)continue;
    if(!d||typeof d.active!=='boolean'||!Number.isFinite(d.next)||d.next<0||
      !Array.isArray(d.targets)||!d.targets.length||d.targets.length>DEFENSE_TARGET_LIMIT||
      d.targets.some((id,i)=>!Number.isInteger(id)||!G.sys[id]||i>0&&id<=d.targets[i-1])||
      !['waiting','ownership','holding','supply','blocked','travel','paused'].includes(d.state)||
      d.target!==undefined&&!d.targets.includes(d.target)||
      d.eta!==undefined&&(!Number.isFinite(d.eta)||d.eta<0))throw Error('Bozuk savunma görevi');
  }
  restoreExploration();
  restoreResearch();
  loadCheckpoint('after:roots');
  /* 86G: Eski v8 kayıtlarında savaşla birlikte kalmış NAP/pakt/ittifak
     alanlarını deterministik olarak kapat. Kayıt sürümü değişmez. */
  G._loadTreatyInfo = (typeof normalizeWarTreaties === 'function')
    ? normalizeWarTreaties() : {pairs:0,nap:0,pact:0,ally:0};
  normalizeEnvoys(); // 86D: kayıt göçü; ay ilerletmez, RNG tüketmez
  loadCheckpoint('after:treaties');
  /* ═══ FAZ 85A: POLİTİK DÜNYA ═══
     Sıra önemli: G.day ve G.emps yerine oturduktan SONRA çağrılır
     (v3 göçü G.day'e bakar, referans kontrolü G.emps'e bakar) ama
     rebuildDerivedStateAfterLoad/economyTick'ten ÖNCE — türetilmiş
     durum yasaları ve federasyonları okuyabilsin. */
  G._loadWorldInfo = restorePoliticalWorld(d.world, d.v);
  restoreWarLedger(d.warLedger);
  restoreSettlements(d.settlements);
  restoreJoint(d.jointOps);
  if(typeof restoreVassalContracts==='function')restoreVassalContracts();
  normalizeDiplomaticBindings(); // 94D: no RNG, time or relationship score changes
  loadCheckpoint('after:world');
  /* FAZ 85C: kriz dünyası — politik world'den SONRA (kriz konsey/
     federasyon durumuna bakabilsin), rebuildDerivedStateAfterLoad
     ve economyTick(true) çağrılarından ÖNCE. */
  G._loadCrisisInfo = restoreCrisisWorld(d.threats, d.v);
  loadCheckpoint('after:crisis');
  /* FAZ 85D: kampanya durumu — kriz dünyasından SONRA,
     rebuildDerivedStateAfterLoad/economyTick(true) ÖNCESİNDE, ki
     çalkantı modları türetilmiş duruma hemen yansısın. */
  G._loadCampaignInfo = restoreCampaignWorld(d.campaign, d.v);
  loadCheckpoint('after:campaign');
  /* FAZ 85E: bildirim kuyruğu — kampanyadan SONRA (zincir/olay
     referansları çözülebilsin), türetilmiş durumdan ÖNCE. */
  /* FAZ 85F: konumsal simülasyon — campaign'den SONRA, events'ten
     ÖNCE (bildirim payload'ları sistem/devlet referansı çözebilsin),
     her ikisi de türetilmiş durumdan ve gerçek tikten ÖNCE. */
  G.fleetJournal=cleanFleetJournal(d.fleetJournal);
  if(d.portals)G.portals=d.portals.map(p=>({...p}));else delete G.portals;
  G._loadSimInfo = restoreSimulationWorld(d.simulation, d.v);
  for(const s of G.sys){
    const row=d.sys[s.id],legacy=s.built?.notron_kale!==undefined;
    restoreNeutronField(s,row.nd);
    restoreLegacyNeutron(s);
    if(row.co)s.cOff=row.co;
    if(row.es===true&&s.owner>=0&&s.built?.yorunge_kalkani===s.owner)s.orbitalShieldOn=true;
    if(Array.isArray(d.mpVisible)&&row.di)s.defenseIntel=row.di;
    if(row.dp!==undefined){
      const p=row.dp;
      if(!p||s.owner<0||!['repair','rebuild'].includes(p.mode)||!Number.isFinite(p.next)||p.next<0||
        !Number.isInteger(p.neutron)||p.neutron<0||p.neutron>NEUTRON_RECORD_LIMIT||
        typeof p.platform!=='boolean'||typeof p.shield!=='boolean')throw Error('Bozuk savunma bakım planı');
      s.defensePlan={mode:p.mode,next:p.next,neutron:p.neutron,platform:p.platform,shield:p.shield};
    }
    for(const w of s.work||[])if(w.repair!==undefined&&(
      !['platform','yorunge_kalkani','notron_kale'].includes(w.key)||!Number.isInteger(w.repair)||
      (w.key==='notron_kale'?w.repair<1:w.repair!==0)||!Number.isSafeInteger(w.builder)||!G.emps[w.e]||
      !Number.isFinite(w.damage)||w.damage<=0||w.damage>=STRUCTS[w.key].def*.5||
      !Number.isFinite(w.left)||w.left<=0||!Number.isFinite(w.tot)||w.tot<w.left))
      throw Error('Bozuk savunma onarım işi');
    if(legacy&&s.neutron)s.def=sysDefense(s);
  }
  loadCheckpoint('after:simulation');
  G._loadEventsInfo = restoreEventsWorld(d.events, d.v);
  if(typeof GalacticNews!=='undefined')GalacticNews.restore(d.news);
  if(typeof DiplomaticInbox!=='undefined')DiplomaticInbox.restore(d.diplomaticInbox);
  if(typeof RemoteConstruction!=='undefined')RemoteConstruction.restore(d.construction);
  if(typeof Commerce!=='undefined')Commerce.restore(d.commerce);
  repairDisabledPirates();
  if(typeof EconomyLedger!=='undefined')EconomyLedger.restore(d.economyHistory);
  if(typeof CommerceUI!=='undefined'){CommerceUI.selected=null;CommerceUI.hits=[];}
  loadCheckpoint('after:events');
  /* Geçici yetkilendirme alanları kayıttan taşınmaz ve
     önceki oturumdan sarkmamalı. */
  G._warAuth = null; G._warWhy = null; G._dealAuth = false;
  /* FAZ 86C.4H: seçim KOŞULSUZ silinmek yerine kimlikle saklanır;
     aşağıda güncel oyun nesnesi üzerinden yeniden çözümlenir.
     Çözülemezse temizlenir (eski davranışla aynı sonuç). */
  G.over = null; G.speed = 0;
  G.nebula = ART.nebula(G.seed, 128, 128);
  const keep = loadKeepCapture(d);   // SAVE8-GENEL-ONARIM.0
  G.emps.forEach(x=>{
    x._prof = null;
    /* ═══ FAZ 77E: BAYAT ÖNBELLEKLERİ TEMİZLE ═══
       Günlük önbellekler G.day'e bağlı ve kayıttan dönen G.day
       eski değerlerle uyuşabiliyor — hakimiyet, tedarik ve geçit
       hesapları bayat kalıp sınır çizimini bozuyordu. */
    x._powAt = -1; x._supAt = -1; x._gateAt = -1;
    x._trAt = -1; x._trCache = null;
    recalcMods(x);
  });
  loadCheckpoint('after:mods');
  const savedReach=keep&&d.sys.some(s=>s.br!==undefined)?d.sys:null;
  LOAD_VIEW_ONLY = !!keep;
  try { rebuildDerivedStateAfterLoad(true,savedReach); } finally { LOAD_VIEW_ONLY = false; }
  loadCheckpoint('after:derived');
  economyTick(true,!!savedReach);
  loadKeepRestore(keep);   // SAVE8-GENEL-ONARIM.0: kayıttaki uygulanmış ekonomi
}
function finishSaveLoad(selection){
  const _selSysId = selection.sys, _selFleetId = selection.fleet;
  // Her sunum adımı ayrı korunur: hata yüklenmiş dünyayı reddedilmiş göstermez.
  const present = (name, fn) => {
    try { fn(); } catch(e){
      try { logDiag('load-view', name + ': ' + String(e && e.message || e)); } catch(ignore){}
    }
  };
  present('identity-prefs', ()=>{restoreIdentityViewPrefs(G._identityViewPrefs);delete G._identityViewPrefs;});
  present('events', ()=>{ UI._openNote = null; UI.pendingOffer = null; });
  present('selection', ()=>{
    if(!G._defenseMirror){View.defenseHistory=new Map();View.defensePick=null;}
    View.selSys = G.sys.find(s=>s.id === _selSysId) || null;
    View.sel = G.fleets.find(f=>f.id === _selFleetId) || null;
    View.route = false; View.routed = false;
  });
  /* ═══ FAZ 86C.4H: YÜKLEME SONRASI HARİTA GİRDİSİ ═══
     Eski jest durumu (takılı pointer, yarım pinch) yeni oyun
     verisiyle taşınmamalı; geçersiz seçim temizlenmeli. Harita hem
     çizilebilir hem ETKİLEŞİLEBİLİR bırakılır. */
  present('gesture', ()=>{ if (View.resetGesture) View.resetGesture(); });
  present('caches', ()=>{
    if (typeof View !== 'undefined'){
      View.bcache = null; View.bkey = null;   // çizim önbelleği yenilensin
      if (View.invalidateRenderCaches) View.invalidateRenderCaches('load');
    }
  });
  /* Çizim katmanının önbellekleri de tazelensin */
  present('frustum', ()=>{ if (typeof View !== 'undefined'){
    View._bolgeAt = -1;
    if (View.updateFrustum) View.updateFrustum();
  }});
}
/* --- kaydı gerçek dosya olarak indir (her ortamda çalışır) --- */
function downloadSave(){
  try {
    const txt = serialize();
    const blob = new Blob([txt], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    /* FAZ 83.2: yeni kayıtlar 'stars-' önekiyle iner. ESKİ
       'yildiz-hanedani-*.sav' dosyaları yüklenmeye devam eder —
       yükleyici uzantıya göre çalışıyor, isim kontrolü yok. */
    a.download = 'stars-' + G.year + '-' + String(G.month).padStart(2,'0') + '.sav';
    document.body.appendChild(a);
    a.click();
    setTimeout(()=>{ try{ URL.revokeObjectURL(url); a.remove(); }catch(e){} }, 1500);
    return true;
  } catch(e){ return false; }
}
/* --- dosyadan yükle --- */
function uploadSave(cb){
  let inp = null, bitti = false;
  const bitir = (txt, durum) => {
    if (bitti) return;
    bitti = true;
    try { if (inp) inp.remove(); } catch(e){}
    cb(txt, durum);
  };
  try {
    inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = '.sav,.json,.txt,application/json,text/plain';
    inp.style.display = 'none';
    inp.addEventListener('change', ()=>{
      const f = inp.files && inp.files[0];
      if (!f){ bitir(null, 'cancel'); return; }
      try {
        const r = new FileReader();
        r.onload = ()=> bitir(String(r.result === undefined || r.result === null
          ? '' : r.result), 'ok');
        r.onerror = ()=> bitir(null, 'read-error');
        r.onabort = ()=> bitir(null, 'cancel');
        r.readAsText(f);
      } catch(e){ bitir(null, 'read-error'); }
    });
    /* Android Chrome dahil modern tarayıcılar seçim penceresi kapatılıp
       dosya seçilmediğinde change yerine cancel gönderebilir. */
    inp.addEventListener('cancel', ()=> bitir(null, 'cancel'));
    document.body.appendChild(inp);
    inp.click();
  } catch(e){ bitir(null, 'open-error'); }
}
/* --- depolamanın gerçekten çalışıp çalışmadığını sına --- */
async function storageDiag(){
  const out = {host:false, local:false, why:''};
  if (hasHostStore()){
    try {
      await window.storage.set('__yh_diag', 'x');
      const r = await window.storage.get('__yh_diag');
      out.host = !!(r && r.value === 'x');
    } catch(e){ out.why = 'uygulama deposu reddetti'; }
  }
  try {
    window.localStorage.setItem('__yh_diag','x');
    out.local = window.localStorage.getItem('__yh_diag') === 'x';
    window.localStorage.removeItem('__yh_diag');
  } catch(e){
    out.why = out.why || 'tarayıcı deposu kapalı (dosya content:// adresinden açılmış olabilir)';
  }
  return out;
}

async function saveGame(){
  try { return await storeSet('yildiz:save', serialize()); }
  catch(e){ return false; }
}
let LAST_LOAD_STATUS = 'idle';
async function loadGame(){
  try {
    const t = await storeGet('yildiz:save');
    if (!t){ LAST_LOAD_STATUS = 'missing'; return false; }
    const ok = deserialize(t);
    LAST_LOAD_STATUS = ok ? 'ok' : 'invalid';
    return ok;
  } catch(e){ LAST_LOAD_STATUS = 'invalid'; return false; }
}

/* ---------- oyunu başlat ---------- */
function startGame(){
  const error=setupConfigError(CFG);if(error){UI.setupError=error;safeRenderSetup();return;}UI.setupError='';
  /* BETA-GALAXY.0: Görünüş sekmesinde önizlenen arma oyundakiyle aynı olsun — seçilmemişse önizleme varsayılanı sabitlenir */
  if(!CFG.emblem||typeof CFG.emblem!=='object')CFG.emblem=normalizeEmblem(undefined,CFG.color||RACES[CFG.race].col,'setup');
  try { setupGame({...CFG}); }
  catch (e){ if (e && e.galaxyRoute){ UI.setupError = e.message; UI.setupRegen = true; safeRenderSetup(); return; } throw e; }
  UI.setupRegen = false;
  if (CFG.mizac) applyChosenPersona(G.p, CFG.mizac);   // seçilen mizacı sabitle
  enterGame();
}
function enterGame(fromSave){
  $('menu').classList.add('hidden');
  $('game').classList.remove('hidden');
  View.init();
  View.fit();
  UI.boot();
  UI.setSpeed(2);
  View.selSys = G.sys[G.p.home];
  UI.refresh();
  /* FAZ 77E: kayıttan dönüşte sınırlar ilk karede çizilmiyordu —
     çizim döngüsü ancak değişiklikte kare basıyor. Zorla tazele. */
  if (typeof forceRedraw === 'function') forceRedraw('enterGame');
  /* FAZ 81: kayıttan dönen liderlerin portreleri yeniden basılsın */
  if (typeof repaintPortraits === 'function') repaintPortraits();
  UI.checkOrient();
  if (!fromSave) say('Yıl ' + G.year + ' — ' + G.p.name + ' yıldızlara açılıyor', 'win');
  /* FAZ 18: ilk turda danışman. Oyunu duraklatır ama kilitlemez —
     küçültülebilir, kapatılabilir, kalıcı susturulabilir. */
  /* Kayıttan girişte danışman açılmaz — oyuncu zaten oyunu biliyor */
  if (!ADVISOR_OFF && !fromSave && G.day < 1){
    setTimeout(()=>{ try { UI.advisorOpen(); } catch(err){} }, 420);
  }
  if (!LOOP.on){ LOOP.on = true; requestAnimationFrame(frame); }
}

/* ---------- ana döngü ---------- */
const LOOP = {on:false, last:0, acc:0, uiAcc:0, panAcc:0, touch:0, aiIdx:0};
/* ═══════════════════════════════════════════════════════════════════
   FAZ 17 — DOKUNMATİK ARAÇ İPUCU
   Fare olmayan cihazlarda hover çalışmaz. Basılı tutunca (450 ms)
   title metni balon olarak açılır, bırakınca kapanır. Mevcut
   pointer olay zincirine eklenir — yeni dinleyici katmanı kurulmaz. */
(function(){
  let hintEl = null, hintTimer = null;
  let fedHeld=null,fedBlock=null,fedPoint=null;
  const kapat = () => {
    if (hintTimer){ clearTimeout(hintTimer); hintTimer = null; }
    if (hintEl){ hintEl.classList.remove('hint', 'hintL'); hintEl = null; }
    if(fedHeld){fedHeld=null;UI.showFedHelp(null);}
    fedPoint=null;
  };
  document.addEventListener('pointerdown', ev => {
    fedBlock=null;
    const fed=ev.target?.closest?.('[data-fed-help]');
    if(fed){
      fedPoint=[ev.clientX,ev.clientY];
      hintTimer=setTimeout(()=>{if(fed.isConnected){fedHeld=fed;fedBlock=fed;UI.showFedHelp(fed);}},450);
      return;
    }
    /* Yalnızca dokunmatikte; farede zaten hover var */
    if (ev.pointerType === 'mouse') return;
    const t = ev.target && ev.target.closest ? ev.target.closest('[title]') : null;
    if (!t || !t.getAttribute('title')) return;
    hintTimer = setTimeout(() => {
      hintEl = t;
      /* Ekranın sağ yarısındaysa balon sola açılsın — taşmasın */
      const r = t.getBoundingClientRect();
      if (r.left > window.innerWidth * .55) t.classList.add('hintL');
      t.classList.add('hint');
    }, 450);
  }, {passive:true});
  document.addEventListener('pointermove',ev=>{if(fedPoint&&Math.hypot(ev.clientX-fedPoint[0],ev.clientY-fedPoint[1])>10)kapat();},{passive:true});
  document.addEventListener('click',ev=>{
    if(fedBlock&&ev.detail&&fedBlock.contains(ev.target)){fedBlock=null;ev.preventDefault();ev.stopImmediatePropagation();}
  },true);
  document.addEventListener('focusin',ev=>{if(ev.target?.matches?.('[data-fed-help]:focus-visible'))UI.showFedHelp(ev.target);});
  document.addEventListener('focusout',ev=>{if(ev.target?.matches?.('[data-fed-help]'))UI.showFedHelp(null);});
  ['pointerup','pointercancel','pointerleave','scroll'].forEach(ev =>
    document.addEventListener(ev, kapat, {passive:true, capture:true}));
})();

/* ═══════════════════════════════════════════════════════════════════
   FAZ 19 — TARAYICI OTOMATİK OYNATMA POLİTİKASI
   AudioContext yalnızca gerçek bir kullanıcı jestiyle başlatılabilir.
   İlk dokunuş/tıklama/tuş bunu tetikler ve dinleyici kendini söker.
   Kurulum menüsündeki ilk tıklama da buna dahil — yani oyuncu daha
   Danışman'ı görmeden ses hazır olur. */
(function(){
  const uyandir = () => {
    if (typeof AUDIO === 'undefined') return;
    try { if (!AUDIO_OFF) AUDIO.start(); else AUDIO.setMuted(true); } catch(e){}
    ['pointerdown','keydown','touchstart'].forEach(ev =>
      document.removeEventListener(ev, uyandir, true));
  };
  ['pointerdown','keydown','touchstart'].forEach(ev =>
    document.addEventListener(ev, uyandir, true));
})();

/* Sekme arkaplandayken sesi askıya al — pil ve CPU tasarrufu */
document.addEventListener('visibilitychange', ()=>{
  izOlay('vis');
  if (typeof AUDIO !== 'undefined'){
    try { document.hidden ? AUDIO.suspend() : AUDIO.resume(); } catch(e){}
  }
  /* ═══════════════════════════════════════════════════════════════
     FAZ 60 — CONTEXT LOSS ONARIMI
     Mobil tarayıcılar arka plandaki sekmenin WebGL/2D bağlamını
     bellek için serbest bırakabiliyor. Oyuncu geri döndüğünde
     tuval boş kalıyordu, çünkü çizim döngüsü yalnız DEĞİŞİKLİK
     olduğunda kare basıyor — dönüşte çizilecek bir şey yoktu.
     Dönüşte tuval ölçüleri yeniden kurulup bir kare ZORLANIYOR.
     İki aşamalı: hemen bir kare, sonra yerleşim oturunca bir tane
     daha (bazı cihazlarda ilk karede boyut henüz 0 geliyor). */
  if (!document.hidden){
    /* FAZ 70: arka planda rAF durduğu için LOOP.last bayat kalıyor.
       Tazelenmezse dönüşteki ilk dt hesabı çöp değer üretir. */
    LOOP.last = (typeof performance !== 'undefined') ? performance.now() : 0;
    LOOP.acc = 0; LOOP.uiAcc = 0; LOOP.panAcc = 0;
    if (typeof camSane === 'function') camSane();
    scheduleRecovery('visible');      // FAZ 83: tek yol
  }
});

/* ═══════════════════════════════════════════════════════════════════
   FAZ 81 — PORTRE KURTARMA
   Canvas'lar bir kez boyanınca dataset.done ile işaretleniyor;
   bu bayrak DOM'da yaşıyor. Kayıttan dönüşte ya da bağlam
   kaybından sonra canvas bellekleri boşalıyor ama bayrak duruyor
   — bu yüzden portreler siyah kutu olarak kalıyordu.
   Bayrakları temizlemek yeniden boyanmalarını sağlıyor; ART.cache
   sayesinde sprite yeniden ÜRETİLMİYOR, yalnız yeniden basılıyor.
   ═══════════════════════════════════════════════════════════════════ */
function repaintPortraits(){
  try {
    /* FAZ 82: kapsam genişletildi — sağ panel vali portresi
       (chipPort), bildirim portresi ve devlet paneli ana portresi
       de listede. Eksik kalan her sınıf siyah kutu demekti. */
    const seciciler = ['canvas.ldrPort', 'canvas.dpPort', 'canvas.pspr',
                       'canvas.setPort', 'canvas.chipPort', 'canvas.notifPort',
                       '#empPortrait'];
    for (const sec of seciciler){
      const list = document.querySelectorAll(sec);
      for (const cv of list) if (cv.dataset) delete cv.dataset.done;
    }
    if (typeof UI !== 'undefined' && UI.paintSprites) UI.paintSprites();
  } catch(e){ console.warn('repaintPortraits:', e); }
}

/* Tuval gerçekten çizilebilir durumda mı? Tek kontrol noktası. */
function ensureContext(){
  const cv = document.getElementById('map');
  if (!cv) return {ok:false, why:'canvas yok'};
  if (!cv.width || !cv.height){
    cv.width = Math.max(1, cv.clientWidth || 1);
    cv.height = Math.max(1, cv.clientHeight || 1);
  }
  let g = null;
  try { g = cv.getContext('2d'); } catch(e){}
  if (!g) return {ok:false, why:'2d context alınamadı'};
  /* FAZ 83.1: hem context hem element referansı tazelensin —
     verifyRenderHealth View.cv'ye bakıyor. */
  if (typeof View !== 'undefined'){ View.g = g; View.cv = cv; }
  return {ok:true, g, cv};
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 83.4 — forceRedraw ARTIK İNCE BİR SARMALAYICI
   ESKİ DAVRANIŞ: ciz() üç ayrı yoldan tetikleniyordu (doğrudan +
   setTimeout 120ms + rAF) ve her biri View.resize + View.draw +
   UI.refresh + repaintPortraits çalıştırıyordu. Yani tek bir
   forceRedraw çağrısı ÜÇ tam çizim üretiyordu.

   O üçlü yol, Faz 83.1'den önce kurtarma diye bir kavram yokken
   "bir tanesi tutar" mantığıyla yazılmıştı. Artık kanonik yol var:
   scheduleRecovery → runRecovery, içinde ensureContext, tek
   resize, tek draw, sağlık testi, tek retry, generation koruması
   ve DIAG kaydı.

   forceRedraw ikinci bir kurtarma sistemi olmayı bırakıp o yola
   delege ediyor. `hemen=true` ile 16 ms'lik kısa debounce
   kullanılıyor: ardışık çağrılar tek kurtarmada birleşiyor ama
   kullanıcı gecikmeyi hissetmiyor.
   ═══════════════════════════════════════════════════════════════════ */
function forceRedraw(sebep){
  scheduleRecovery('force:' + (sebep || 'bilinmeyen'), true);
}

/* Bazı cihazlar sekme dönüşünde visibilitychange yerine
   pageshow/focus üretiyor — üçünü de dinliyoruz. */
/* ═══════════════════════════════════════════════════════════════════
   FAZ 83 — TEK KURTARMA YOLU
   Beş ayrı olay (visibilitychange, pageshow, resize,
   orientationchange, focus) her biri kendi başına forceRedraw
   çağırıyordu. Ekran döndürmede üçü birden ateşlenip arka arkaya
   dört-beş tam yeniden çizim üretiyordu.

   Hepsi scheduleRecovery(sebep) üzerinden geçiyor: 70 ms
   pencerede biriken çağrılar TEK kurtarmaya iniyor, sebep
   tanılama tamponuna yazılıyor. requestAnimationFrame döngüsü
   ÇOĞALTILMIYOR — yalnız mevcut döngüye bir kare zorlanıyor.
   ═══════════════════════════════════════════════════════════════════ */
/* ═══════════════════════════════════════════════════════════════════
   FAZ 83.1 — SAĞLIK KONTROLLÜ KURTARMA
   DENETİM BULGUSU: Faz 83'ün forceRedraw'ı bcache/bkey'e HİÇ
   dokunmuyordu ve refreshReach çağırmıyordu. Bu yüzden arka
   plandan dönüşte sınırlar kaybolduğunda geri gelmiyordu —
   kullanıcının "mod değiştirmek düzeltmiyor" bulgusu tam olarak
   buydu. Ayrıca ciz() üç kez çalışıp üç tam çizim üretiyordu.

   Yeni akış generation korumalı: geç gelen eski kurtarma
   sessizce düşüyor, ağır iş bir kez yapılıyor, sağlık testi
   başarısızsa YALNIZ BİR retry var — sonsuz döngü imkânsız.
   ═══════════════════════════════════════════════════════════════════ */
/* ═══ FAZ 83: TANILAMA HALKA TAMPONU ═══
   Son 40 olay/hata. Üretim ekranını kaplamaz; Ayarlar → 🩺
   Tanılama'dan görülür. runRecovery'den ÖNCE tanımlı olmalı. */
/* FAZ 86C.4H-R4: çalışan sürüm kimliği — tanı raporunun başında. */
const BUILD_ID = '96h10p58m2sb1';
const DIAG_MAX = 40;
const DIAG = [];
function logDiag(tur, mesaj){
  DIAG.push({t: Date.now(), tur, m: String(mesaj || '').slice(0, 220)});
  if (DIAG.length > DIAG_MAX) DIAG.shift();
}
if (typeof window !== 'undefined'){
  window.addEventListener('error', ev => {
    logDiag('error', (ev && ev.message) + ' @' +
      ((ev && ev.filename) || '').split('/').pop() + ':' + (ev && ev.lineno));
  });
  window.addEventListener('unhandledrejection', ev => {
    logDiag('reject', ev && ev.reason && (ev.reason.message || ev.reason));
  });
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 83.3 — MERKEZÎ RESIZE YÖNETİCİSİ
   Faz 83.2 denetiminde dört bağımsız window.resize dinleyicisi
   bulunmuştu. DÜZELTME: o raporda fit() ile View.resize()'ı
   "işlevsel olarak örtüşüyor" demiştim — yanlıştı. Kodu okuyunca
   FARKLI canvas'lar oldukları görüldü:
     · main.js fit()      → #menuStars (ana menü arka planı)
     · map.js View.resize → #map (harita)
     · ui.js _onResize    → menü yıldız alanı
   Yani gereksiz tekrar yoktu; ama DÖRT AYRI dinleyici vardı ve
   her fiziksel olayda dördü bağımsız ateşleniyordu.

   Artık tek dinleyici var. İki katman:
     1. ANLIK layout — hafif, her olayda bir kez (ölçü/DPR)
     2. DEBOUNCE ağır kurtarma — scheduleRecovery üzerinden
   Alt bileşenler dinleyici kurmuyor; yönetici onları çağırıyor. */
const RESIZE_ABONE = [];
function onResize(ad, fn){
  if (typeof fn === 'function') RESIZE_ABONE.push({ad, fn});
}
function resizeLayoutPass(){
  for (const a of RESIZE_ABONE){
    try { a.fn(); }
    catch(e){ logDiag('resize', a.ad + ': ' + (e && e.message)); }
  }
}
window.addEventListener('resize', () => {
  resizeLayoutPass();                 // 1. anlık, tek geçiş
  scheduleRecovery('resize');         // 2. debounce'lu ağır iş
});

let _recT = null, _recSebep = [], _recGen = 0, _recCalisiyor = false;

/* ═══ FAZ 86C.4H-R2: SINIRLI TANI ÖZETİ ═══
   Kurtarma kaydına hata anını açıklayacak kadar bilgi ekler; her
   karede pahalı tarama YAPMAZ ve tamponu tekrarlı kayıtla doldurmaz. */
/* ═══════════════════════════════════════════════════════════════════
   FAZ 86C.4H-R4 — HEDEFLİ TANI

   Amaç: beyaz ekranın HANGİ dalda oluştuğunu ayırmak.
     · çizim hiç başlamıyor mu            → drawStage yok / 'basladi'
     · belirli aşamada hata mı veriyor    → drawStage + cizHata
     · çizimden SONRA resize mi boşaltıyor → lastResize > drawEnd
     · yanlış/eski yüzeye mi çiziliyor    → drawCv !== DOM canvas
     · çizim tamam ama piksel boş mu      → stage 'tamam' + alpha 0
     · piksel dolu ama görünmüyor mu      → alpha>0 + kullanıcı beyaz
   Her karede çalışmaz; yalnız dönüş/hata/kurtarma anında toplanır. */
const OLAY_IZI = [];
function izOlay(ad){
  OLAY_IZI.push({t: Date.now(), a: ad});
  if (OLAY_IZI.length > 12) OLAY_IZI.shift();
}
let _lastResizeAt = 0, _opSeq = 0, _lastResizeSeq = 0;
function nextSeq(){ return ++_opSeq; }
function markResize(){
  izOlay('resize');
  _lastResizeAt = (typeof performance !== 'undefined')
                  ? performance.now() : Date.now();
  /* Zaman damgası aynı milisaniyeye düşebiliyor; sıra sayacı
     "çizimden SONRA resize" ayrımını KESİN yapar. */
  _lastResizeSeq = nextSeq();
}
/* İLK başarısızlık kaydı korunur: ardışık retry'lar asıl izi
   tamponun dışına itmesin. */
let ILK_HATA = null, ONCEKI_HATA = null, SON_GIRIS = null;
let _diagLoadPromise = null;
/* Keep diagnostic persistence independent of preference and save fallbacks.
   R4 used storeSet here, overwriting MEM_SAVE with a diagnostic report. */
async function persistRenderFailure(rapor){
  const txt = JSON.stringify(rapor);
  try { if (hasLocalStore()) window.localStorage.setItem('yh_lastfail', txt); } catch(e){}
  try { if (hasHostStore()) await window.storage.set('yh_lastfail', txt); } catch(e){}
}
function loadLastRenderFailure(){
  if (_diagLoadPromise) return _diagLoadPromise;
  _diagLoadPromise = (async () => {
    let txt = null;
    try { if (hasLocalStore()) txt = window.localStorage.getItem('yh_lastfail'); } catch(e){}
    if (!txt){
      try { if (hasHostStore()){
        const r = await window.storage.get('yh_lastfail'); txt = r && r.value;
      } } catch(e){}
    }
    try {
      if (typeof txt !== 'string' || txt.length > 65536) return null;
      const r = JSON.parse(txt);
      if (!r || typeof r !== 'object' || typeof r.build !== 'string' ||
          !Number.isFinite(r.t)) return null;
      // A late storage response cannot replace this session's first failure.
      if (!ILK_HATA || r.t !== ILK_HATA.t || r.sebep !== ILK_HATA.sebep)
        ONCEKI_HATA = r;
    } catch(e){}
    return ONCEKI_HATA;
  })();
  return _diagLoadPromise;
}
function ilkHataKaydet(rapor){
  if (ILK_HATA) return;
  try {
    ILK_HATA = JSON.parse(JSON.stringify(rapor));
    persistRenderFailure(ILK_HATA).catch(() => {});
  } catch(e){ logDiag('render', 'ilk hata saklanamadı: ' + (e && e.message)); }
}
function renderReport(sebep, ek, sample){
  const R = {sebep: sebep || '?', t: Date.now(), build: BUILD_ID};
  try {
    const domCv = document.getElementById('map');
    const V = (typeof View !== 'undefined') ? View : null;
    R.olaylar = OLAY_IZI.map(o => o.a).join('>');
    R.events = OLAY_IZI.map(o => ({t:o.t, a:o.a}));
    R.visibility = document.visibilityState;
    R.fullscreen = !!document.fullscreenElement;
    R.viewport = {w:window.innerWidth, h:window.innerHeight, dpr:window.devicePixelRatio || 1};
    if (window.visualViewport) R.visualViewport = {
      w:window.visualViewport.width, h:window.visualViewport.height,
      scale:window.visualViewport.scale, x:window.visualViewport.offsetLeft,
      y:window.visualViewport.offsetTop};
    R.surfGen = (typeof _surfGen !== 'undefined') ? _surfGen : -1;
    R.bindTok = V ? (V._bindToken || 0) : -1;
    /* Yüzey eşleşmesi — yanlış/eski yüzeye çizim tespiti */
    R.cvEsles = !!(V && domCv && V.cv === domCv);
    R.gEsles   = !!(V && V.g && V.g.canvas === V.cv);
    R.drawCvEsles = !!(V && V._drawCv && V._drawCv === V.cv);
    if (domCv){
      R.cvPx = domCv.width + 'x' + domCv.height;
      R.cvCss = (domCv.clientWidth || '?') + 'x' + (domCv.clientHeight || '?');
      const b = domCv.getBoundingClientRect();
      R.rect = {x:b.left, y:b.top, w:b.width, h:b.height};
      if (typeof window.getComputedStyle === 'function'){
        const css = window.getComputedStyle(domCv);
        R.css = {display:css.display, visibility:css.visibility, opacity:css.opacity};
      }
    }
    R.vw = V ? V.vw : '?'; R.vh = V ? V.vh : '?';
    R.dpr = V ? (V.dpr || 1) : '?';
    /* Context kayıp durumu — YALNIZ destekleniyorsa */
    try {
      R.ctxLost = (V && V.g && typeof V.g.isContextLost === 'function')
                  ? V.g.isContextLost() : 'yok';
    } catch(e){ R.ctxLost = 'hata'; }
    /* Transform / alpha / composite */
    try {
      if (V && V.g && typeof V.g.getTransform === 'function'){
        const m = V.g.getTransform();
        R.tf = [m.a, m.b, m.c, m.d, m.e, m.f].map(n => Math.round(n*100)/100).join(',');
      } else R.tf = 'yok';
      R.alpha = (V && V.g) ? V.g.globalAlpha : '?';
      R.comp  = (V && V.g) ? V.g.globalCompositeOperation : '?';
    } catch(e){ R.tf = 'hata'; }
    /* Çizim aşaması ve zaman ilişkisi */
    R.stage = V ? (V._drawStage || 'hic') : 'hic';
    R.completedStage = V ? (V._drawCompleted || 'hic') : 'hic';
    R.drawError = V ? (V._drawError || null) : null;
    R.drawN = V ? (V._drawN || 0) : 0;
    R.drawStart = V ? Math.round(V._drawStart || 0) : 0;
    R.drawEnd   = V ? Math.round(V._drawEnd || 0) : 0;
    R.lastResize = Math.round(_lastResizeAt || 0);
    /* Çizimden SONRA resize tuvali boşaltmış olabilir mi? */
    R.drawSeq = V ? (V._drawSeq || 0) : 0;
    R.resizeSeq = _lastResizeSeq;
    R.resizeAfterDraw = (_lastResizeSeq > 0 && R.drawSeq > 0 &&
                         _lastResizeSeq > R.drawSeq);
    R.camera = V && V.cam ? {x:V.cam.x, y:V.cam.y, z:V.cam.z} : null;
    R.mode = MAP_MODE; R.radar = RADAR_ON; R.logistics = LOGI_ON;
    if (sample) R.health = sample === 'entry'
      ? verifyRenderHealth(true, 1, false) : verifyRenderHealth(true);
    if (ek) R.ek = ek;
  } catch(e){ R.hata = e && e.message; }
  return R;
}
function renderReportText(R){
  const p = [];
  for (const k in R) p.push(k + '=' +
    (R[k] && typeof R[k] === 'object' ? JSON.stringify(R[k]) : R[k]));
  return p.join(' · ');
}
function canvasTani(){
  try {
    const cv = (typeof View !== 'undefined' && View.cv) ||
               document.getElementById('map');
    if (!cv) return 'cv:yok';
    const d = (typeof View !== 'undefined' && View.dpr) || 1;
    return 'cv:' + cv.width + 'x' + cv.height +
           ' css:' + (cv.clientWidth || '?') + 'x' + (cv.clientHeight || '?') +
           ' dpr:' + d +
           ' ctx:' + ((typeof View !== 'undefined' && View.g) ? 'var' : 'yok') +
           ' gen:' + (_surfGen || 0);
  } catch(e){ return 'tani-hata'; }
}
/* ═══ FAZ 86C.4H-R2: ÇİZİM YÜZEYİNİ YENİDEN KUR ═══
   Aynı elementten context almak işe yaramadığında yüzeyi baştan
   kurar. Oyun durumu, kamera, seçim ve harita tercihleri KORUNUR;
   yalnız DOM yüzeyi ve ona bağlı dinleyiciler yenilenir. */
let _surfGen = 0;
function rebuildCanvasSurface(sebep){
  try {
    const eski = document.getElementById('map');
    if (!eski || !eski.parentNode) return false;
    /* 1) Eski yüzeyin jest durumu ve dinleyicileri bırakılsın. */
    if (typeof View !== 'undefined' && View.resetGesture) View.resetGesture();
    /* 2) Korunacaklar: kamera, seçim, harita tercihleri. */
    const kam = (typeof View !== 'undefined' && View.cam)
      ? {x:View.cam.x, y:View.cam.y, z:View.cam.z} : null;
    const secF = (typeof View !== 'undefined') ? View.sel : null;
    const secS = (typeof View !== 'undefined') ? View.selSys : null;
    /* 3) Yeni element — aynı id, aynı sınıf, aynı konum. */
    const yeni = document.createElement('canvas');
    yeni.id = eski.id;
    yeni.className = eski.className || '';
    if (eski.getAttribute && eski.getAttribute('style'))
      yeni.setAttribute('style', eski.getAttribute('style'));
    /* ═══ FAZ 86C.4H-R3: ÖNCE HAZIRLA, SONRA DEĞİŞTİR ═══
       ÖLÇÜLEN HATA: element ÖNCE DOM'dan çıkarılıyor, context sonra
       alınıyordu. Yeni context null gelirse eski element gitmiş,
       View.cv yeniyi, View.g eskiyi gösteriyordu (View.g.canvas !==
       View.cv) — yarım geçiş. Artık context ÖNCE hazırlanır;
       hazırlanamazsa DOM'a hiç dokunulmaz ve eski yüzey aynen kalır. */
    let g = null;
    try { g = yeni.getContext('2d'); } catch(e){}
    if (!g){
      logDiag('recovery', 'yüzey hazırlanamadı (yeni context yok) — ' +
              'eski yüzey korundu (' + sebep + ')');
      return false;
    }
    const eskiCv = (typeof View !== 'undefined') ? View.cv : null;
    const eskiG  = (typeof View !== 'undefined') ? View.g  : null;
    eski.parentNode.replaceChild(yeni, eski);
    _surfGen++;
    /* 4) View yeni yüzeye bağlanır; bind() `_boundCv` sayesinde
          yalnız YENİ element için bir kez çalışır (listener birikmez). */
    if (typeof View !== 'undefined'){
      View.cv = yeni;
      View.g = g;
      /* Hazırlık adımları da geri alınabilir olmalı. */
      try {
        if (View.resize) View.resize();
        if (View.bind) View.bind();
      } catch(hz){
        /* ═══ FAZ 86C.4H-R4 — A: GERİ ALMA TEK GİRİŞ BIRAKIR ═══
           Kısmi YENİ bağlama da sökülür; ardından eski yüzeye
           yeniden bağlanılır. Böylece geri alma sonunda TEK etkin
           giriş yolu kalır (eskiden iki bağlama üst üste biniyordu). */
        try { yeni.parentNode.replaceChild(eski, yeni); } catch(e2){}
        if (View.unbindSurface) View.unbindSurface();   // kısmi yeni bağlama
        View.cv = eskiCv; View.g = eskiG;
        if (View.bind && eskiCv) View.bind();
        logDiag('recovery', 'yüzey hazırlığı başarısız, geri alındı: ' +
                (hz && hz.message));
        return false;
      }
      if (kam && View.cam){ View.cam.x = kam.x; View.cam.y = kam.y; View.cam.z = kam.z; }
      View.sel = secF; View.selSys = secS;
      View.bcache = null; View.bkey = '';
      if (View.invalidateRenderCaches) View.invalidateRenderCaches('surface');
    }
    logDiag('recovery', 'yüzey yeniden kuruldu (' + sebep + ') ' + canvasTani());
    return true;
  } catch(e){
    logDiag('recovery', 'yüzey yeniden kurulamadı: ' + (e && e.message));
    return false;
  }
}

function scheduleRecovery(sebep, hemen){
  _recSebep.push(sebep);
  /* 1. Bekleyen zamanlayıcıyı iptal et */
  if (_recT){ clearTimeout(_recT); _recT = null; }
  /* 2. Yeni generation */
  const gen = ++_recGen;
  /* 3. Yerleşimin oturması için bekle (manuel çağrıda kısa) */
  const surfGen = _surfGen;
  _recT = setTimeout(() => {
    _recT = null;
    /* 4. Eski generation ise çık */
    if (gen !== _recGen) return;
    /* ═══ FAZ 86C.4H-R3: YÜZEY NESLİ GERÇEK KARAR NOKTASINDA ═══
       ÖLÇÜLEN HATA: `_surfGen` yalnız artırılıp tanıya yazılıyordu;
       hiçbir karşılaştırmada kullanılmıyordu. Emekli yüzeyin
       contextrestored işleyicisi YENİ bir kurtarma planlayabiliyordu.
       Artık plan yapıldığı andaki yüzey nesli değiştiyse bu iş
       emeklidir ve çalıştırılmaz. */
    if (surfGen !== _surfGen){
      logDiag('recovery', 'emekli yüzey işi atlandı (gen ' + surfGen +
              '→' + _surfGen + ')');
      return;
    }
    const sebepler = _recSebep.join(',');
    _recSebep = [];
    runRecovery(sebepler, 0);
  }, hemen ? 16 : 120);
}

/* ═══ FAZ 86C.4H-R1: TEK KANONİK AKTİF DÜNYA TESTİ ═══
   ÖLÇÜLEN HATA: runRecovery aktif dünya kontrolü OLMADAN UI.refresh
   çağırıyordu. Ana menüde / geçişte G.p null iken UI.topbar →
   `G.p.res` zinciri "Cannot read properties of null (reading 'res')"
   üretebiliyordu. Artık render eden hiçbir adım (UI.refresh,
   View.draw, refreshReach, sağlık testi) dünya hazır değilken
   çalışmaz; açık `skip` tanısı bırakılır ve bu ASLA "healthy"
   sayılmaz. */
function activeWorldState(){
  if (typeof G === 'undefined' || !G) return {ok:false, why:'no-G'};
  if (!G.p) return {ok:false, why:'no-player'};
  if (!Array.isArray(G.sys) || !G.sys.length) return {ok:false, why:'no-systems'};
  if (!Array.isArray(G.emps) || !G.emps.length) return {ok:false, why:'no-empires'};
  /* Dünya VAR ama yapısal olarak bozuksa bu `skip` değildir. */
  if (typeof G.p.id !== 'number' || !G.emps[G.p.id])
    return {ok:false, bozuk:true, why:'player-not-in-empires'};
  if (!G.p.res || typeof G.p.res !== 'object')
    return {ok:false, bozuk:true, why:'player-res-missing'};
  return {ok:true};
}
function runRecovery(sebep, deneme){
  if (_recCalisiyor && deneme === 0) return;    // eşzamanlı giriş yok
  _recCalisiyor = true;
  try {
    /* 0. AKTİF DÜNYA KAPISI — render eden hiçbir adım öncesinde */
    const aw = activeWorldState();
    if (!aw.ok){
      if (aw.bozuk)
        logDiag('recovery', 'BAŞARISIZ ' + sebep + ': bozuk dünya (' + aw.why + ')');
      else
        logDiag('recovery', 'recovery skip:no-active-world:' + aw.why +
                ' (' + sebep + ')');
      return;                                   // finally _recCalisiyor'u indirir
    }
    // Capture the incoming surface BEFORE ensureContext/resize erase evidence.
    if (deneme === 0){
      SON_GIRIS = renderReport(sebep, {phase:'before-recovery', attempt:deneme}, 'entry');
      if (SON_GIRIS.ctxLost === true || SON_GIRIS.drawError ||
          (SON_GIRIS.drawN > 0 && !SON_GIRIS.resizeAfterDraw &&
           SON_GIRIS.health && !SON_GIRIS.health.ok)) ilkHataKaydet(SON_GIRIS);
    }
    /* 5-6-7. Canvas ve context — ensureContext ikisini de yapar */
    const ec = ensureContext();
    if (!ec.ok){
      ilkHataKaydet(renderReport(sebep, {phase:'context', attempt:deneme, why:ec.why}, true));
      /* ═══ FAZ 86C.4H-R3: CONTEXT YOKSA SON BASAMAĞA GEÇ ═══
         ÖLÇÜLEN HATA: mevcut canvas getContext('2d') null döndüğünde
         yalnız kaydedilip DÖNÜLÜYORDU; yüzey yeniden kurma sayısı 0
         kalıyordu. Oysa kurtarmanın en çok gerektiği durum tam da
         budur. Artık aynı elementten context alınamıyorsa yüzey
         yeniden kurulur ve kurtarma bir kez daha denenir. */
      logDiag('recovery', 'BAŞARISIZ ' + sebep + ': ' + ec.why);
      if (deneme < 2 && rebuildCanvasSurface(sebep + '+noctx')){
        _recCalisiyor = false;
        runRecovery(sebep + '+surface', 2);
      }
      return;                                   // finally _recCalisiyor'u indirir
    }
    /* ═══ FAZ 86C.4H-R4 — C BULGUSU: HAZIRLIK HATASI KURTARMAYI KESMESİN ═══
       ÖLÇÜLEN HATA: mevcut context'in setTransform'u hata verince
       View.resize istisnası dış try/catch'e düşüyor, yalnız
       'istisna: …' kaydedilip çıkılıyordu; yüzey yeniden kurma
       sayısı 0 kalıyordu. Oysa tuval hazırlığı bozuksa kurtarmanın
       tam da gerekli olduğu an budur. */
    if (typeof View !== 'undefined' && View.resize){
      try { View.resize(); }                                   // TEK kez
      catch(rz){
        ilkHataKaydet(renderReport(sebep, {phase:'resize', attempt:deneme,
          why:String(rz && rz.message || rz)}, true));
        logDiag('recovery', 'resize hatası (' + sebep + '): ' +
                (rz && rz.message));
        if (deneme < 2 && rebuildCanvasSurface(sebep + '+resize')){
          _recCalisiyor = false;
          runRecovery(sebep + '+surface', 2);
        }
        return;                                 // finally bayrağı indirir
      }
    }
    /* 8. Kamera doğrula */
    if (typeof camSane === 'function') camSane();
    /* 9. Türetilmiş sınır yarıçapları — SAVE8-GENEL-ONARIM.0: yalnız EKSİKSE.
       _reach kesintisiz motorun aylık (ve kendi olay yollarındaki) uygulanmış
       değeridir; ikmal, silahlı geçiş ve yapı izni onu okur. Sekme / arka plan
       dönüşündeki çizim kurtarması onu yenilerse simülasyon görünümden
       etkileniyordu. Sınır çizimi aynı uygulanmış değeri gösterir. */
    if (typeof refreshReach === 'function' && G.sys.some(s => s._reach === undefined)) refreshReach();
    /* 10. Arka planda kaybolan Canvas piksellerini kaynakta da yenile. */
    if(/visible|pageshow|focus|context|surface/i.test(sebep))ART.invalidateSprites?.();
    if (typeof View !== 'undefined' && View.invalidateRenderCaches)
      View.invalidateRenderCaches(sebep);
    /* 11. TEK zorunlu çizim */
    let cizHata = null;
    try {
      if (G && G.sys && G.sys.length) View.draw(performance.now());
    } catch(e){
      cizHata = String(e && e.message || e);
      View._drawError = {message:cizHata, stack:String(e && e.stack || '').slice(0,1500)};
    }
    /* 12. UI ve portreler */
    try {
      if (typeof UI !== 'undefined' && UI.refresh) UI.refresh();
      if (typeof repaintPortraits === 'function') repaintPortraits();
      paintEmblems();
      /* BETA-GALAXY.0: panel gezegen küreleri (CSS) için katman yeniden rasterleme dürtmesi — dönüşte bazı mobil
         derleyiciler eski / boş katmanı tutabiliyor. Yalnız görsel; DOM yapısı ve oyun durumu değişmez. */
      if(/visible|pageshow|focus|context|surface/i.test(sebep))for(const o of document.querySelectorAll('.pOrb')){o.style.transform='translateZ(0)';requestAnimationFrame(()=>{o.style.transform='';});}
    } catch(e){ logDiag('recovery', 'ui: ' + (e && e.message)); }
    /* 13. Sağlık testi — YALNIZ kurtarma çiziminden SONRA */
    // One incoming pixel + four post-draw pixels + one border-cache check:
    // retain the existing six-read budget for a successful recovery.
    const h = verifyRenderHealth(true, 4);

    /* Sınır dokusu canlılığı da burada sınanıyor; bozuksa bir
       sonraki buildBorders yeniden üretsin diye cache düşürülüyor.
       (FAZ 83.3: bu kontrol artık kare döngüsünde DEĞİL.) */
    if (h.kod === 'blank-borders' && typeof View !== 'undefined'){
      View.bcache = null; View.bkey = '';
    }

    /* ═══ FAZ 86C.4H-R3: ÇİZİM HATASI BELİRSİZLİKTEN ÖNCELİKLİ ═══
       ÖLÇÜLEN HATA: gerçek View.draw içinde fillRect hata attığında
       `cizHata` doluyordu; ama viewport'ta güvenilir örnek yoksa
       `h.belirsiz` dalı ÖNCE çalışıp "ok(belirsiz)" yazarak erken
       dönüyordu. Yüzey yeniden kurma sayısı 0 kalıyordu — BİLİNEN
       bir çizim hatası, örnekleme belirsizliği yüzünden maskeleniyordu.
       Artık çizim hatası varsa belirsizlik onu ASLA "ok" yapmaz.
       Sağlıklı ve gerçekten boş uzay görünümü ise (cizHata yok)
       eskisi gibi gereksiz kurtarma başlatmaz. */
    if (h.belirsiz && !cizHata){
      logDiag('health', 'belirsiz: ' + h.why);
      logDiag('recovery', 'ok(belirsiz):' + sebep);
      return;                                   // finally bayrağı indirir
    }
    if (h.belirsiz && cizHata)
      logDiag('health', 'belirsiz ama ÇİZİM HATASI var: ' + cizHata);
    /* FAZ 86C.4H-R4: başarısızlık anında AYRINTILI rapor — bir kez. */
    if (!h.ok || cizHata){
      const R = renderReport(sebep, {cizHata: cizHata || null,
        saglik: h.kod || null, why: h.why || null, attempt:deneme});
      R.health = h;
      R.entry = SON_GIRIS;
      ilkHataKaydet(R);
      logDiag('render', renderReportText(R).slice(0, 210));
    }
    if ((!h.ok || cizHata) && deneme === 0){
      logDiag('health', (h.kod || 'draw-error') + ': ' + (cizHata || h.why));
      logDiag('recovery', 'tek yeniden kurma denemesi başlatıldı');
      if (typeof View !== 'undefined'){
        View.bcache = null; View.bkey = '';
        try { View.resize && View.resize(); } catch(e){}
      }
      _recCalisiyor = false;
      runRecovery(sebep + '+retry', 1);
      return;
    }
    if (!h.ok || cizHata){
      /* ═══ FAZ 86C.4H-R2: SON BASAMAK — YÜZEYİ YENİDEN KUR ═══
         Hafif kurtarma (önbellek + resize + retry) yetmediyse aynı
         #map elementinden getContext almayı sürdürmenin anlamı yok.
         Bu basamak canvas ELEMENTİNİ güvenli biçimde yeniden kurar.
         Dünya ÜRETMEZ, kayıt yüklemez, RNG tüketmez, tik oynatmaz. */
      logDiag('health', 'retry sonrası hâlâ sağlıksız: ' +
              (cizHata || (h.kod + ' — ' + h.why)));
      if (deneme === 1 && rebuildCanvasSurface(sebep)){
        _recCalisiyor = false;
        runRecovery(sebep + '+surface', 2);
        return;
      }
    }
    else
      logDiag('recovery', (deneme ? 'retry başarılı:' : 'ok:') + sebep +
              ' [' + (h.kod || '?') + '] ' + canvasTani());
  } catch(err){
    ilkHataKaydet(renderReport(sebep, {phase:'recovery-exception', attempt:deneme,
      why:String(err && err.message || err)}, true));
    logDiag('recovery', 'istisna: ' + (err && err.message));
  } finally {
    /* ═══ FAZ 86C.4H-R1: BAYRAK HER YOLDA SERBEST ═══
       ÖLÇÜLEN HATA: eski hâlde `_recCalisiyor = false;` try/catch
       bloğunun DIŞINDA, düz akışta duruyordu. try içindeki her
       `return` (ensureContext başarısızlığı ve yeni aktif dünya
       kapısı) bu satırı ATLIYOR, bayrak takılı kalıyor ve sonraki
       BÜTÜN recovery çağrıları giriş guard'ında sessizce
       düşüyordu. finally ile erken dönüş ve istisna yollarında da
       kesin olarak eski durumuna döner. */
    _recCalisiyor = false;
  }
}

/* ═══════════════════════════════════════════════════════════════════
   FAZ 83.1 — CANVAS SAĞLIK TESTİ
   Yalnız kurtarma sonrası çalışır; her karede DEĞİL.
   ═══════════════════════════════════════════════════════════════════ */
/* ═══════════════════════════════════════════════════════════════════
   FAZ 83.3 — GERÇEK BOŞ CANVAS KONTROLÜ
   ESKİ SORUN: getImageData(0,0,1,1) dönen pikseli HİÇ İNCELEMİYORDU
   — yalnız çağrının hata atmadığını sınıyordu. Tamamen şeffaf bir
   tuval "sağlıklı" görünüyordu (Faz 83.2 denetiminde kanıtlandı).

   YENİ: en fazla 5 adet 1×1 örnek. Tam tuval okuması YOK.
   Örnek önceliği:
     1. Viewport içindeki görünür + SAHİPLİ sistemin ekran noktası
        (en güvenilir: orada mutlaka bir şey çizili olmalı)
     2. Yoksa viewport içindeki herhangi bir görünür sistem
     3. Ek olarak merkez + 3 dağıtılmış sabit nokta
   Hiçbir GÜVENİLİR nokta (1 veya 2) yoksa sonuç "belirsiz" —
   boş kararı verilmez, retry başlatılmaz.

   Bu, "boş tuval" ile "karanlık uzaya bakan geçerli tuval"i
   ayırt etmenin anahtarı: karar yalnız üzerinde bir şey OLMASI
   GEREKEN noktalara bakılarak veriliyor.
   ═══════════════════════════════════════════════════════════════════ */
const HEALTH_MAX_SAMPLES = 5;

function verifyRenderHealth(detail, limit, checkBorders){
  const samples = [];
  const result = r => detail ? Object.assign(r, {samples}) : r;
  if (typeof View === 'undefined') return {ok:false, kod:'no-view', why:'View yok'};
  const cv = View.cv || document.getElementById('map');
  if (!cv) return {ok:false, kod:'no-canvas', why:'canvas elementi yok'};
  if (!View.g) return {ok:false, kod:'no-ctx', why:'2d context yok'};
  if (typeof View.g.isContextLost === 'function' && View.g.isContextLost())
    return result({ok:false, kod:'context-lost', why:'2d context kayıp'});
  if (!(cv.width > 0 && cv.height > 0))
    return {ok:false, kod:'zero-size',
            why:'canvas ölçüsü sıfır (' + cv.width + '×' + cv.height + ')'};
  if (!(View.vw > 0 && View.vh > 0))
    return {ok:false, kod:'zero-viewport',
            why:'viewport sıfır (' + View.vw + '×' + View.vh + ')'};
  const c = View.cam || {};
  if (!isFinite(c.x) || !isFinite(c.y) || !isFinite(c.z) || c.z <= 0)
    return {ok:false, kod:'bad-cam', why:'kamera geçersiz'};

  /* ── Örnek noktalarını topla ── */
  const guvenilir = [];      // üzerinde mutlaka bir şey olmalı
  const yedek = [];          // genel dağıtım
  const icinde = (p) => p && p.x >= 2 && p.y >= 2 &&
                        p.x < View.vw - 2 && p.y < View.vh - 2;
  try {
    if (typeof G !== 'undefined' && G.sys && View.w2s){
      /* 1. öncelik: görünür + sahipli */
      for (const sy of G.sys){
        if (guvenilir.length >= 2) break;
        if (sy.owner < 0) continue;
        if (typeof pSeen === 'function' && !pSeen(sy)) continue;
        const p = View.w2s(sy.x, sy.y);
        if (icinde(p)) guvenilir.push({x:p.x|0, y:p.y|0, tur:'sahipli'});
      }
      /* 2. öncelik: görünür herhangi bir sistem */
      if (!guvenilir.length){
        for (const sy of G.sys){
          if (guvenilir.length >= 1) break;
          if (typeof pSeen === 'function' && !pSeen(sy)) continue;
          const p = View.w2s(sy.x, sy.y);
          if (icinde(p)) guvenilir.push({x:p.x|0, y:p.y|0, tur:'görünür'});
        }
      }
    }
  } catch(e){ /* w2s hatası — güvenilir örnek yok sayılır */ }

  /* Merkez + 3 dağıtılmış sabit nokta (yalnız bilgi amaçlı) */
  yedek.push({x:(View.vw/2)|0,     y:(View.vh/2)|0,     tur:'merkez'});
  yedek.push({x:(View.vw*0.25)|0,  y:(View.vh*0.30)|0,  tur:'sol-üst'});
  yedek.push({x:(View.vw*0.75)|0,  y:(View.vh*0.30)|0,  tur:'sağ-üst'});
  yedek.push({x:(View.vw*0.50)|0,  y:(View.vh*0.75)|0,  tur:'alt'});

  const maxSamples = Number.isFinite(limit)
    ? Math.max(1, Math.min(HEALTH_MAX_SAMPLES, limit)) : HEALTH_MAX_SAMPLES;
  const ornekler = guvenilir.concat(yedek).slice(0, maxSamples);

  /* ── Örnekle ── */
  /* ═══ FAZ 86C.4H-R2: DPR DÖNÜŞÜMÜ ═══
     ÖLÇÜLEN HATA: örnek noktaları EKRAN (CSS) koordinatındaydı ama
     getImageData TUVAL PİKSEL (backing-store) koordinatı ister.
     View.resize tuvali `vw*dpr × vh*dpr` yapıyor; DPR=2'de bütün
     örnekler tuvalin sol-üst ÇEYREĞİNDEN okunuyordu. Dolu olması
     gereken noktalar ıskalanıp alpha=0 görülebiliyor, bu da SAHTE
     'blank-canvas' tanısı ve sonuçsuz retry döngüsü üretiyordu.
     (Cihaz tanısındaki "5 örneğin hepsi alpha=0" tablosuyla
     uyumlu güçlü bir aday; tek başına kesin neden İDDİA EDİLMİYOR.) */
  const _dpr = (View.dpr && isFinite(View.dpr) && View.dpr > 0) ? View.dpr : 1;
  const _maxX = cv.width - 1, _maxY = cv.height - 1;
  let doluGuvenilir = 0, doluToplam = 0, okunan = 0;
  for (const o of ornekler){
    let d;
    const px = Math.min(_maxX, Math.max(0, Math.round(o.x * _dpr)));
    const py = Math.min(_maxY, Math.max(0, Math.round(o.y * _dpr)));
    try { d = View.g.getImageData(px, py, 1, 1).data; }
    catch(e){
      if (detail) samples.push({css:{x:o.x,y:o.y}, px, py, tur:o.tur,
        error:String(e && e.message || e)});
      return result({ok:false, kod:'ctx-unreadable',
              why:'getImageData hatası: ' + (e && e.message)});
    }
    if (detail) samples.push({css:{x:o.x,y:o.y}, px, py, tur:o.tur,
      rgba:Array.from(d).slice(0,4)});
    okunan++;
    if (d[3] > 0){
      doluToplam++;
      if (o.tur === 'sahipli' || o.tur === 'görünür') doluGuvenilir++;
    }
  }

  /* ── Karar ── */
  if (!guvenilir.length){
    /* Güvenilir referans yok — boş kararı VERME, retry BAŞLATMA */
    return result({ok:true, belirsiz:true, kod:'inconclusive',
            why:'örnekleme için viewport içinde güvenilir sistem yok (' +
                okunan + ' genel örnek okundu, ' + doluToplam + ' dolu)'});
  }
  if (doluGuvenilir === 0 && doluToplam === 0)
    return result({ok:false, kod:'blank-canvas',
            why:'ana canvas boş — ' + okunan + ' örneğin hepsi alpha=0 (' +
                guvenilir.length + ' güvenilir nokta dahil)'});
  if (doluGuvenilir === 0)
    return result({ok:false, kod:'blank-canvas',
            why:'güvenilir noktaların hepsi boş (' + guvenilir.length +
                ' sistem noktası alpha=0)'});

  /* ── Sınır dokusu ayrı bir kontrol ── */
  if (checkBorders !== false && View.borderCacheAlive && View.bcache){
    const b = View.borderCacheAlive();
    if (!b.ok) return result({ok:false, kod:'blank-borders', why:'sınır cache: ' + b.why});
  }
  return result({ok:true, kod:'healthy',
          why:doluGuvenilir + '/' + guvenilir.length + ' güvenilir nokta dolu'});
}


window.addEventListener('pageshow', ()=>{
  izOlay('pageshow');
  scheduleRecovery('pageshow');
});
document.addEventListener('fullscreenchange', ()=>{
  izOlay('fullscreen');
  scheduleRecovery('fullscreen');
});
/* FAZ 83.3: resize artık yukarıdaki merkezî yöneticide —
   bu satır kaldırıldı (çift kayıt olurdu). */
window.addEventListener('orientationchange', ()=>{
  izOlay('orient');
  scheduleRecovery('orient');
  setTimeout(()=> scheduleRecovery('orient2'), 300);   // dönüş bitince
});
window.addEventListener('focus', ()=>{
  izOlay('focus');
  if (!document.hidden) scheduleRecovery('focus');
});

/* ═══ FAZ 86C.4H-R4 — B BULGUSU: BAŞLANGIÇ IIFE'Sİ KALDIRILDI ═══
   ÖLÇÜLEN HATA: bu IIFE #map üzerine contextlost/contextrestored
   bağlıyordu; R3'te View.bind() de aynı olayları bağlayınca İLK
   canvas'ta her olaydan 2 adet oluştu. Emekli edilen ilk canvas'ta
   IIFE'nin bağladığı kopya SÖKÜLEMİYORDU (yüzey kaydında yok) ve
   eski contextrestored hâlâ kurtarma planlıyordu.
   Context olaylarının TEK sahibi artık yüzey yaşam döngüsüdür
   (map.js `_ekle('contextlost'/'contextrestored')`): ilk yüzey de
   sonrakiler de aynı kurallarla bağlanır ve sökülür. */

/* BETA-GALAXY.0: panel / portre / arma DOM tuvalleri bağlam kaybından dönünce yeniden boyanır. contextrestored kabarcıklanmaz;
   belge yakalama aşaması yeterli. Harita yüzeyi (#map) map.js yüzey yaşam döngüsünde kalır; burada yalnız küçük DOM tuvalleri. */
document.addEventListener('contextrestored', ev=>{
  const cv=ev.target;if(!cv||cv.tagName!=='CANVAS'||cv.id==='map')return;
  if(cv.dataset)delete cv.dataset.done;
  try{ if(typeof ART!=='undefined')ART.invalidateSprites?.(); if(typeof UI!=='undefined'&&UI.paintSprites)UI.paintSprites(); paintEmblems(); }
  catch(e){ if(typeof logDiag==='function')logDiag('recovery','canvas restored: '+(e&&e.message)); }
}, true);
document.addEventListener('pointerdown', ()=>{ LOOP.touch = performance.now(); }, true);

/* ═══════════════════════════════════════════════════════════════════
   FAZ 17 — DOKUNMATİK ARAÇ İPUCU
   Fare yoksa hover çalışmaz; araç çubuğu butonlarının ne işe
   yaradığı mobilde görünmüyordu. Basılı tutunca ipucu belirir,
   bırakınca kaybolur. Fareli cihazlarda bu kod hiç devreye girmez.
   ═══════════════════════════════════════════════════════════════════ */
(function(){
  let tipTimer = null, tipEl = null;
  const kapat = () => {
    if (tipTimer){ clearTimeout(tipTimer); tipTimer = null; }
    if (tipEl){ tipEl.classList.remove('tipOn'); tipEl = null; }
  };
  document.addEventListener('pointerdown', ev => {
    /* Yalnızca dokunmatik girişte ve yalnızca title'ı olan araçlarda */
    if (ev.pointerType === 'mouse') return;
    const t = ev.target && ev.target.closest ? ev.target.closest('.tool[title]') : null;
    if (!t) return;
    kapat();
    tipEl = t;
    tipTimer = setTimeout(() => { if (tipEl) tipEl.classList.add('tipOn'); }, 380);
  }, true);
  ['pointerup','pointercancel','pointerleave','scroll'].forEach(ev =>
    document.addEventListener(ev, kapat, true));
})();
/* ═══════════════════════════════════════════════════════════════════
   FAZ 70 — ÖLÜMSÜZ OYUN DÖNGÜSÜ
   KÖK NEDEN: eski frame() gövdesi korumasızdı ve requestAnimationFrame
   EN SONDA çağrılıyordu. View.draw() bir kez hata atarsa (arka
   plandan dönüşte tuval bağlamı kaybolmuşsa g null olabiliyor)
   o satıra HİÇ ULAŞILMIYOR — döngü kalıcı olarak ölüyordu.
   Ekran son karede donuyor, harita beyaza dönüyor, yalnız statik
   arayüz kalıyordu. Tek bir istisna tüm oyunu kilitliyordu.

   ÇÖZÜM: gövde try/catch içinde, rAF finally'de. Artık hangi
   hata olursa olsun bir sonraki kare mutlaka isteniyor.
   Ayrıca kamera değerleri her karede NaN/Infinity'ye karşı
   denetleniyor — bozulursa son sağlam değere dönülüyor.
   ═══════════════════════════════════════════════════════════════════ */
function camSane(){
  const c = View.cam;
  if (!c) return;
  delete c.a; delete c.tilt; // 94D: obsolete view preferences
  const iyi = v => typeof v === 'number' && isFinite(v);
  if (!iyi(c.x) || !iyi(c.y) || !iyi(c.z)){
    console.warn('Kamera bozuldu, sıfırlanıyor:', c.x, c.y, c.z);
    const h = (G.p && G.sys[G.p.home]) ? G.sys[G.p.home] : null;
    c.x = h ? h.x : (G.W || 2000) / 2;
    c.y = h ? h.y : (G.H || 2000) / 2;
    c.z = .40;
    View._pan = null;                  // bozuk animasyonu da iptal et
  } else {
    c.z = clamp(c.z, .035, 1.9);       // güvenli aralıkta tut
    View._camOk = {x: c.x, y: c.y, z: c.z};
  }
}

let _frameHata = 0;

function frame(t){
  let frameStage = 'tick';
  try {
    /* dt tavanı: arka planda geçen uzun süre devasa adım
       üretmesin (Faz 70 öncesinde de vardı, korunuyor). */
    const dt = Math.min(.06, (t - LOOP.last)/1000) || 0;
    LOOP.last = t;

    if (G.speed > 0 && !G.over){
      const days = SPEEDS[G.speed] * dt;
      const prevMonth = Math.floor(G.day/30);
      G.day += days;
      dailyTick(days);
      structTick(days);
      colonyBuildTick(days);          // FAZ 13: gezegen inşaat kuyruğu
      autoExploreTick();
      if (Math.floor(G.day/30) > prevMonth) monthTick();
    }

    camSane();
    frameStage = 'map';
    View.draw(t);
    frameStage = 'ui';
    UI.paintSprites();

    if (View.sel && G.fleets.indexOf(View.sel) < 0) View.sel = null;

    LOOP.uiAcc += dt; LOOP.panAcc += dt;
    if (!$('game').classList.contains('hidden')){
      if (LOOP.uiAcc > .40){ LOOP.uiAcc = 0; UI.tick(); }
      if (LOOP.panAcc > 2.2 && performance.now() - LOOP.touch > 1600){
        LOOP.panAcc = 0; UI.keepScroll = true; UI.refresh();
      }
    }
    _frameHata = 0;                    // sağlıklı kare: sayacı sıfırla
  } catch(err){
    _frameHata++;
    if (frameStage === 'map'){
      View._drawError = {message:String(err && err.message || err),
        stack:String(err && err.stack || '').slice(0,1500)};
      if (_frameHata === 1){
        ilkHataKaydet(renderReport('frame', {phase:frameStage}, true));
        logDiag('render', 'frame/' + View._drawStage + ': ' + View._drawError.message);
      }
    }
    if (_frameHata < 4) console.warn('frame hatası (' + _frameHata + '):', err);
    /* Arka arkaya hata: tuval bağlamı gitmiş olabilir, yeniden kur */
    if (_frameHata === 4 && frameStage === 'map'){
      console.warn('Ardışık kare hatası — tuval yeniden kuruluyor');
      scheduleRecovery('frame-error', true);
    }
  } finally {
    /* ═══ HER KOŞULDA bir sonraki kare ═══ */
    requestAnimationFrame(frame);
  }
}

function monthTick(){
  try { return monthTick0(); } finally { visionSync(); }   /* SON-DÜZELTME-SAVE0 P1: aylık adım sonu */
}
function monthTick0(){
  G.month++;
  if (G.month > 12){ G.month = 1; G.year++; }
  economyTick(false);
  raidTick();
  envoyTick();
  /* FAZ 27: işgal dokunulmazlığı sayacı. Tek geçiş, çok ucuz. */
  for (const sy of G.sys)
    for (const pl of sy.planets){
      if (pl.recent_conquest > 0) pl.recent_conquest--;
      if (pl.martial_law > 0) pl.martial_law--;      // FAZ 29
    }
  attritionTick();                // ikmal hattı yıpranması
  upheavalTick();                 // galaktik çalkantılar
  diploTick();                    // hafıza + ittifak gözden geçirme + savaş meclisi
  spyTick();
  fakeTick();
  facTick();
  councilTick();
  crisisTick();
  warExhTick();
  planetCharTick();
  tributeTick();
  if(typeof warPledgeTick==='function')warPledgeTick();   /* MP-WARON.0 */
  tradeFlowTick();
  fedTick();
  borderFriction();
  updateVision();
  // yapay zekâ — her ay bir imparatorluk (yük dağıtımı)
  const ais = G.emps.filter(e=>e.ai && !e.dead);
  cultureMonth();
  for (const e of ais) aiTurn(e);
  // Kapalı rastgele olaylar daha önceki hikâye bölümlerini de göstermez.
  if (G.cfg && G.cfg.randomEvents === false && G.chainQueue && G.chainQueue.length)
    G.chainQueue.length = 0;
  // bekleyen hikâye bölümleri zamanı gelince bildirilir
  if (G.chainQueue && G.chainQueue.length){
    for (let i = G.chainQueue.length - 1; i >= 0; i--){
      if (G.day >= G.chainQueue[i].at){
        const q = G.chainQueue.splice(i, 1)[0];
        UI.chain(q.id);
      }
    }
  }
  if (G.month % 2 === 0) maybeEvent();
  if(typeof EconomyLedger!=='undefined')EconomyLedger.closeMonth();
  if (G.month === 1 && G.autoSave !== false && G.year > 2210){
    warLedgerSync();
    settlementTick();
    saveGame().then(ok => { if (ok) say('Otomatik kayıt — ' + G.year);else say('Otomatik kalıcı kayıt başarısız; Dosyaya kaydet ile yedek al.','war'); });
  }
  /* HOTFIX 23.1 — KORSAN KORUMASI
     Korsanlar ve Yırtıcılar TANIM GEREĞİ gezegensiz doğar; koloni
     sayısına bakan silme kuralı onları daha ilk aylarda yok ediyor
     ve haritada öksüz filolar bırakıyordu. Kriz tarafı (Hiçlik
     Sürüsü) de aynı sebeple korunmalı. */
  /* ═══ FAZ 24: KORSAN FİLO TAVANI ═══
     Hotfix 23.1'de korsanlar ölmekten kurtuldu ve bir tohumda
     278 filoya kadar çıktılar — bellek ve tik maliyeti şişiyordu.
     Katı tavan: en zayıf filolar dağıtılır, korsanlık sürer. */
  if (typeof WILD_FLEET_CAP !== 'undefined'){
    for (const w of G.emps){
      if (!w.wild || w.dead) continue;
      const mine = G.fleets.filter(f => f.e === w.id && f.ships.length);
      if (mine.length <= WILD_FLEET_CAP) continue;
      mine.sort((a, b) => fleetPower(a) - fleetPower(b));
      const kes = mine.length - WILD_FLEET_CAP;
      const dagit = new Set(mine.slice(0, kes));
      for(const f of dagit)fleetLost(f,'rule','Korsan filo tavanı');
      G.fleets = G.fleets.filter(f => !dagit.has(f));
    }
  }

  for (const e of G.emps){
    if (e.dead || e.id === 0) continue;
    if (e.wild || e.crisisSide) continue;        // gezegensiz yaşarlar
    if (e.colonies.length) continue;
    e.dead = true;
    say(e.name + ' tarih sahnesinden silindi', 'war');
    /* Ölen imparatorluğun arkasında öksüz veri bırakma */
    if (typeof purgeEmpire === 'function') purgeEmpire(e);
  }
  internalWarningTick();
  if (!G.p.colonies.length && !G.over){
    G.over = {e:G.p, txt:'Son kolonin de düştü. Hanedanın sona erdi.', win:false};
    UI.gameOver();
    return;                 // FAZ 53: oyun bitti, AI taramasına gerek yok
  }
  /* ═══ FAZ 51: AI ZAFERLERİ ═══
     ÖLÇÜM (100 yıl, tohum 4242): üç AI zafer eşiğini aşmıştı
     (HEGEMONYA %105, KONSEY %129, BİLİM %100) ama winHold hep
     0/18 kalıyordu — checkVictory YALNIZ OYUNCU için çağrılıyordu.
     AI'lar hiçbir zaman kazanamıyordu; oyun 100 yıl boyunca
     sonuçsuz sürüyordu. Artık herkes yarışta. */
  checkVictory(G.p, 'tick');
  warLedgerSync();
  settlementTick();
  settlementAgendaTick();
  if (!G.over) for (const x of G.emps){
    if (x.dead || x.wild || x.crisisSide || x.id === 0) continue;
    checkVictory(x, 'tick');
    if (G.over) break;
  }
}

/* ---------- açılış ---------- */
window.addEventListener('pagehide', ()=>{
  try {
    if (G.p && G.sys.length && G.autoSave !== false){
      const txt = serialize();
      MEM_SAVE = txt;
      if (!hasHostStore() && hasLocalStore()) window.localStorage.setItem('yildiz:save', txt);
    }
  } catch(e){}
});
document.addEventListener('visibilitychange', ()=>{
  if (document.visibilityState === 'hidden' && G.p && G.sys.length && G.autoSave !== false){
    try { saveGame(); } catch(e){}
  }
});

window.addEventListener('load', ()=>{
  loadLastRenderFailure();
  loadAdvisorPref();               // FAZ 18: danışman tercihini oku
  loadAudioPref();
  loadBgPref();                 // FAZ 19: ses tercihini oku
  loadAutoEventPref();          // FAZ 47: otomatik olay tercihi
  loadRadarPref();              // FAZ 65: radar katmanı
  loadLogiPref();               // FAZ 86C.4H-R2: lojistik katmanı
  loadWarViewPrefs();
  loadFleetNamesPref();         // 91D.1: görünür filoların devlet adları
  loadBigEmblemsPref();         // BETA-RIVAL-BLOCS.0
  loadRelayLinksPref();         // TEKNİK-KABUL.0 B11
  try{View.defenseLayer=localStorage.getItem('stars:defenseLayer')==='on';}catch{}
  loadTemplates().then(()=>{    // FAZ 61: kurulum şablonları
    try { if (SETUP_STEP && $('menu') && !$('menu').classList.contains('hidden'))
      safeRenderSetup(); } catch(e){}
  });
  /* FAZ 20: önce ANA MENÜ. Kurulum ekranı arkada hazır bekler. */
  $('menu').classList.add('hidden');
  TITLE.start();
  refreshContinueBtn();
  // Fullscreen and orientation use the recovery owner above. No late resize
  // may clear a repaired frame without scheduling its redraw.
});

/* ═══════════════════════════════════════════════════════════════════
   FAZ 10 — DİNAMİK GALAKTİK ÇALKANTILAR
   Mevcut kriz altyapısını (G.crisis / crisisTick) taklit etmez, onun
   YANINDA çalışır: Hiçlik Sürüsü tek ve nihai tehdittir; çalkantılar
   ise orta oyunu canlı tutan, geçici ve galaksi çapında olaylardır.
   Her biri belli bir süre yürürlükte kalır ve recalcMods üzerinden
   ekonomiyi, göç yoluyla nüfusu ya da diplomasiyi büker.
   ═══════════════════════════════════════════════════════════════════ */

const UPHEAVALS = {
  goc:{
    n:'Büyük Göç Dalgası', ico:'🚀', sure:[36, 72],
    d:'Sınır bölgelerinden kaçan milyonlar yerleşik dünyalara akıyor. ' +
      'Nüfus hızla artıyor ama istikrar sarsılıyor.',
    mods:{ stab:-8 },
    /* Her ay küçük nüfus artışı — göç, koloni büyümesini hızlandırır */
    tick(e){
      for (const c of e.colonies){
        const pl = G.sys[c.s] && G.sys[c.s].planets[c.p];
        if (!pl || !pl.col) continue;
        /* col.cap mevcut nüfus tavanı — economy.js'in kullandığı alan */
        if (pl.col.pop < pl.col.cap) pl.col.pop += 0.055;
      }
    }
  },
  cokus:{
    n:'Galaktik Ekonomik Çöküş', ico:'📉', sure:[30, 60],
    d:'Ticaret ağları çöktü, krediler dondu. Tüm galakside enerji ve ' +
      'tüketim malı üretimi düştü; kervanlar yollarda bekliyor.',
    mods:{ eneMul:-.22, minMul:-.10, araMul:-.08 }
  },
  salgin:{
    n:'Yıldızlararası Salgın', ico:'☣', sure:[24, 48],
    d:'Yeni bir patojen gemi rotalarını izleyerek yayılıyor. ' +
      'Yiyecek üretimi ve nüfus artışı sekteye uğradı.',
    mods:{ yiyMul:-.25, stab:-6 },
    tick(e){
      /* Kalabalık koloniler daha çok kaybeder */
      for (const c of e.colonies){
        const pl = G.sys[c.s] && G.sys[c.s].planets[c.p];
        if (!pl || !pl.col || pl.col.pop < 4) continue;
        if (rnd() < .04) pl.col.pop = Math.max(1, pl.col.pop - 0.35);
      }
    }
  },
  altincag:{
    n:'Bilimsel Altın Çağ', ico:'✦', sure:[36, 60],
    d:'Paylaşılan bir keşif galaksiyi ateşledi. Araştırma çıktısı ' +
      'her yerde arttı; laboratuvarlar gece gündüz çalışıyor.',
    mods:{ araMul:.30, etkFlat:1 }
  },
  madenpat:{
    n:'Mineral Patlaması', ico:'⛏', sure:[30, 54],
    d:'Yeni damar tespit yöntemi yayıldı; madenler beklenenin ' +
      'çok üstünde veriyor. Alaşım tersaneleri dolup taşıyor.',
    mods:{ minMul:.28, alaMul:.15 }
  },
  korsanCagi:{
    n:'Korsan Çağı', ico:'☠', sure:[36, 66],
    d:'Merkezî otoritenin zayıfladığı yerlerde korsanlık patladı. ' +
      'Ticaret kervanları çok daha sık yağmalanıyor.',
    mods:{ eneMul:-.12 },
    /* Korsan yuvaları güçlenir; mevcut raid sistemine bağlanır */
    onStart(){
      for (const sy of G.sys){
        if (sy.nest && rnd() < .5) sy.nestPow = (sy.nestPow || 1) * 1.6;
      }
    }
  },
  dinicoskus:{
    n:'Ruhani Uyanış', ico:'✧', sure:[30, 54],
    d:'Galaksi çapında bir inanç dalgası yayılıyor. İstikrar yükseldi, ' +
      'ama materyalist devletler huzursuz.',
    mods:{ stab:10, etkFlat:2 }
  }
};

/* Çalkantı ne zaman başlayabilir? Orta oyun ve sonrası. */
const UPHEAVAL_FIRST = 90;      // ilk çalkantı için en erken tur
const UPHEAVAL_GAP   = 48;      // iki çalkantı arasında en az bu kadar tur

function upheavalActive(){ return !!(G.upheaval && G.upheaval.left > 0); }
function upheavalInfo(){
  if (G.cfg && G.cfg.randomEvents === false) return null;
  return upheavalActive() ? UPHEAVALS[G.upheaval.k] : null;
}

/* recalcMods buradan besleniyor — mevcut modifier boru hattına girer */
function upheavalMods(e){
  const U = upheavalInfo();
  if (!U || !U.mods) return {};
  const out = {};
  for (const k in U.mods) out[k] = U.mods[k];

  /* Mizaç, çalkantıyı farklı yaşar — aynı olay herkese aynı gelmez */
  if (typeof personaOf === 'function'){
    const P = personaOf(e);
    if (G.upheaval.k === 'cokus'){
      /* Tüccar krizde daha çok kaybeder, izolasyonist daha az */
      if (P.n === 'Tüccar')            out.eneMul = (out.eneMul || 0) - .08;
      else if (P.n === 'İzolasyonist') out.eneMul = (out.eneMul || 0) + .12;
    }
    if (G.upheaval.k === 'goc'){
      /* Açık sınırlı devletler göçten kazanır, kapalılar zorlanır */
      if (P.n === 'İzolasyonist') out.stab = (out.stab || 0) - 5;
      else if (P.n === 'Tüccar')   out.stab = (out.stab || 0) + 4;
    }
    if (G.upheaval.k === 'dinicoskus' && P.n === 'Tüccar')
      out.stab = (out.stab || 0) - 6;
  }
  return out;
}

/* Aylık çalkantı tiki — monthTick çağırır */
function upheavalTick(){
  if (G.cfg && G.cfg.randomEvents === false) return;
  G.upAge = (G.upAge || 0) + 1;

  /* Yürürlükteki çalkantı */
  if (upheavalActive()){
    const U = UPHEAVALS[G.upheaval.k];
    if (U && U.tick){
      for (const e of G.emps){
        if (e.dead || e.wild) continue;
        U.tick(e);
      }
    }
    G.upheaval.left--;
    if (G.upheaval.left <= 0){
      const bitti = UPHEAVALS[G.upheaval.k];
      G.upheaval = null;
      G.upLast = G.upAge;
      G.emps.forEach(x => { if (!x.dead) recalcMods(x); });
      say((bitti ? bitti.ico + ' ' + bitti.n : 'Çalkantı') + ' sona erdi — galaksi normale dönüyor');
    }
    return;
  }

  /* Yeni çalkantı doğabilir mi? */
  if (G.upAge < UPHEAVAL_FIRST) return;
  if (G.upLast !== undefined && G.upAge - G.upLast < UPHEAVAL_GAP) return;
  /* Hiçlik Sürüsü sahnedeyken galaksinin başka derdi olmaz */
  if (typeof crisisActive === 'function' && crisisActive()) return;
  if (rnd() > .035) return;                       // ayda ~%3,5

  const keys = Object.keys(UPHEAVALS).filter(k=>G.cfg.pirates!==false||k!=='korsanCagi');
  const k = keys[Math.floor(rnd() * keys.length)];
  const U = UPHEAVALS[k];
  const sure = U.sure[0] + Math.floor(rnd() * (U.sure[1] - U.sure[0] + 1));
  G.upheaval = {k, left: sure, total: sure, at: G.upAge};
  if (U.onStart) U.onStart();
  G.emps.forEach(x => { if (!x.dead) recalcMods(x); });
  say(U.ico + ' ' + U.n.toUpperCase() + ' — ' + U.d, 'win');
}


/* ═══════════════════════════════════════════════════════════════════
   FAZ 20 — SİNEMATİK ANA MENÜ
   Arka planda gerçek bir galaksi ağı yavaşça döner. Oyunun asıl
   render motoru KULLANILMAZ (o UI'a bağımlı); menüye özel, hafif
   ve tek seferlik üretilen bir yıldız ağı çizilir.

   PERFORMANS: 4GB RAM'li cihaz gözetildi.
     · Yıldız ve bağlantılar BİR KEZ üretilir, her karede yeniden
       hesaplanmaz — yalnızca döndürme matrisi uygulanır.
     · Kare hızı 30 FPS'e sınırlandı (menüde 60 FPS gereksiz).
     · Menü kapanınca döngü DURUR (rAF iptal edilir) ve tampon
       serbest bırakılır.
     · Sekme arka plandayken çizim atlanır.
   ═══════════════════════════════════════════════════════════════════ */
/* FAZ 74: TITLE → ui.js taşındı */

/* Kayıt var mı? Ana menü açılırken bir kez sorulur ve sonuç
   saklanır — buton her karede depoyu yoklamaz. */
async function refreshContinueBtn(forcedStatus){
  const btn = $('tContBtn'), sub = $('tContSub');
  if (!btn) return false;
  let bilgi = null, durum = forcedStatus === 'invalid' ? 'invalid' : 'missing';
  try {
    const t = forcedStatus === 'invalid' ? null : await storeGet('yildiz:save');
    if (t){
      /* Kaydı ÇÖZMEDEN başlığını oku — hızlı ve güvenli */
      const q = inspectSaveText(t);
      if (q.ok){ bilgi = {yil:q.year, ad:q.name}; durum = 'ok'; }
      else durum = 'invalid';
    }
  } catch(e){ bilgi = null; durum = 'invalid'; }
  if (bilgi){
    btn.disabled = false;
    if (sub) sub.textContent = bilgi.ad + ' · yıl ' + bilgi.yil;
  } else {
    btn.disabled = true;
    if (sub) sub.textContent = durum === 'invalid'
      ? 'Kayıt bozuk veya uyumsuz' : 'Kayıtlı oyun bulunamadı';
  }
  return !!bilgi;
}

/* Ana menüyü kapat ve hedef ekrana geç */
/* Oyundan ana menüye dön — TITLE yeniden kurulur */
function backToTitle(){
  if (typeof TITLE === 'undefined') return;
  $('game').classList.add('hidden');
  $('menu').classList.add('hidden');
  const el = $('title');
  if (el) el.classList.remove('hidden');
  TITLE.start();
  refreshContinueBtn();
}

function leaveTitle(hedef){
  TITLE.stop();
  const el = $('title');
  if (el) el.classList.add('hidden');
  if (hedef === 'setup'){
    $('menu').classList.remove('hidden');
    $('game').classList.add('hidden');
    safeRenderSetup();
    menuStars();
  }
}

/* FAZ 95D — identity parameters use a private hash stream, never game RNG. */
const EMBLEM_SHAPES={shield:'Kalkan',circle:'Daire',hex:'Altıgen',diamond:'Elmas',star:'Yıldız',ring:'Halka'};
const LEGACY_EMBLEM_SYMBOLS={star:'Yıldız',sun:'Güneş',planet:'Gezegen',wing:'Kanat',sword:'Kılıç',crystal:'Kristal',gear:'Mekanik',orbit:'Yörünge'};
const EMBLEM_SYMBOLS={...LEGACY_EMBLEM_SYMBOLS,eye:'Göz',crown:'Taç',anchor:'Çapa',spiral:'Sarmal',flame:'Alev',mountain:'Dağ'};
const EMBLEM_PATTERNS={plain:'Düz',stripe:'Şerit',split:'Bölünmüş',ring:'İç halka',corners:'Köşeler',rays:'Işınlar'};
const EMBLEM_COLORS=['#f5665c','#f5c25c','#b2f55c','#5cf5d6','#5c9ef5','#d65cf5','#16304d','#492453','#ece9d5','#202537'];
function identityHash(text){let h=2166136261;for(const c of String(text)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function identityNameKey(name){return String(name).normalize('NFKC').toLocaleLowerCase('tr-TR').trim().replace(/\s+/g,' ');}
function uniqueIdentityName(base,used){const keys=new Set(Object.keys(used).map(identityNameKey));let name=base,n=2;while(keys.has(identityNameKey(name)))name=base+' · '+n++;used[name]=1;return name;}
function makeEmblem(seed,primary,federation=false,expanded=false){
 const rand=mulberry32(identityHash(seed)),take=a=>a[Math.floor(rand()*a.length)];
 return {v:1,shape:take(Object.keys(EMBLEM_SHAPES)),symbol:take(Object.keys(expanded?EMBLEM_SYMBOLS:LEGACY_EMBLEM_SYMBOLS)),pattern:take(Object.keys(EMBLEM_PATTERNS)),primary:/^#[0-9a-f]{6}$/i.test(primary)?primary:'#5c9ef5',secondary:take(EMBLEM_COLORS),federation:!!federation};
}
function normalizeEmblem(value,col,seed,fed=false){const d=makeEmblem(seed,col,fed),v=value&&typeof value==='object'?value:{};
 for(const [k,pool] of [['shape',EMBLEM_SHAPES],['symbol',EMBLEM_SYMBOLS],['pattern',EMBLEM_PATTERNS]])if(Object.hasOwn(pool,v[k]))d[k]=v[k];
 d.primary=/^#[0-9a-f]{6}$/i.test(col)?col:d.primary;if(/^#[0-9a-f]{6}$/i.test(v.secondary))d.secondary=v.secondary;
 if(d.secondary.toLowerCase()===d.primary.toLowerCase())d.secondary='#202537'===d.primary.toLowerCase()?'#ece9d5':'#202537';return d;
}
function emblemKey(e){return JSON.stringify([e.shape,e.symbol,e.pattern,e.primary,e.secondary,e.federation]);}
function uniqueEmblem(value,col,others,seed,fed=false){const used=new Set(others.filter(Boolean).map(emblemKey));let e=normalizeEmblem(value,col,seed,fed),n=0;while(used.has(emblemKey(e))&&n<10000)e=normalizeEmblem(makeEmblem(seed+':'+(++n),col,fed),col,seed,fed);return e;}
const STATE_EMBLEM_CACHE=new WeakMap();
function stateEmblem(e){const cached=STATE_EMBLEM_CACHE.get(e);if(cached&&cached.source===e.emblem&&cached.col===e.col)return cached.value;const value=normalizeEmblem(e.emblem,e.col,'state:'+G.seed+':'+e.id);STATE_EMBLEM_CACHE.set(e,{source:e.emblem,col:e.col,value});return value;}
function federationIdentity(f){
 if(f.emblem&&Object.hasOwn(FED_TYPES,f.identityType)&&f.emblem.federation===true&&Object.hasOwn(EMBLEM_SHAPES,f.emblem.shape)&&Object.hasOwn(EMBLEM_SYMBOLS,f.emblem.symbol)&&Object.hasOwn(EMBLEM_PATTERNS,f.emblem.pattern)&&/^#[0-9a-f]{6}$/i.test(f.emblem.primary)&&/^#[0-9a-f]{6}$/i.test(f.emblem.secondary))return;
 f.identityType=f.identityType||f.type||'askeri';
 const colors={askeri:'#f5c25c',bilimsel:'#5cf5d6',ticaret:'#b2f55c',yagmaci:'#ef7658'},col=colors[f.identityType]||'#f5c25c';
 const base=makeEmblem('federation:'+G.seed+':'+f.id,col,true);
 base.symbol=f.identityType==='bilimsel'?'orbit':f.identityType==='ticaret'?'planet':'sword';
 f.emblem=uniqueEmblem(f.emblem||base,col,(G.feds||[]).filter(x=>x!==f).map(x=>x.emblem),'federation:'+G.seed+':'+f.id,true);
}
function normalizeIdentities(load=false){const seen=[];for(const e of G.emps){const n=uniqueEmblem(e.emblem,e.col,seen,'state:'+G.seed+':'+e.id);if(!(load&&emblemLoadKeep(e.emblem,n)))e.emblem=n;seen.push(n);}for(const f of G.feds||[])federationIdentity(f);}
/* SAVE8-GENEL-ONARIM.0: sonradan doğan devlette (ayrılıkçı / ardıl / kriz) col makeEmpire'dan SONRA değişir; kesintisiz oyunda
   kayıtlı arma.primary eski renkte kalır. Gösterim zaten stateEmblem (primary = col) ile çizilir. Yüklemede, normalize edilmiş
   biçimle yalnız primary'si ayrışan (ve onun da geçerli renk olduğu) kayıtlı arma aynen korunur → yükle → kaydet bayt eşit,
   görünüm ve benzersizlik denetimi (seen = normalize biçim) aynı. Başka her fark eskisi gibi normalize edilir. */
function emblemLoadKeep(v,n){
 if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).join()!==Object.keys(n).join())return false;
 return Object.keys(n).every(k=>k==='primary'?/^#[0-9a-f]{6}$/i.test(v.primary):v[k]===n[k]);
}
let EMBLEM_ROLL=0;
function randomizeSetupEmblem(){
 const old=normalizeEmblem(CFG.emblem,CFG.color||RACES[CFG.race].col,'setup');
 const next=makeEmblem('setup-roll:'+Date.now()+':'+(++EMBLEM_ROLL),old.primary,false,true);
 // A press always changes every requested component, including both colors.
 for(const [key,pool] of [['shape',Object.keys(EMBLEM_SHAPES)],['symbol',Object.keys(EMBLEM_SYMBOLS)],['pattern',Object.keys(EMBLEM_PATTERNS)],['primary',EMBLEM_COLORS],['secondary',EMBLEM_COLORS]])if(next[key]===old[key])next[key]=pool[(pool.indexOf(old[key])+1)%pool.length];
 if(next.primary===next.secondary||next.secondary===old.secondary)next.secondary=EMBLEM_COLORS.find(c=>c!==next.primary&&c!==old.secondary);
 CFG.color=next.primary;CFG.emblem=next;return next;
}
function refreshIdentityLayerButtons(){for(const [id,on,cls] of [['fedLinksBtn',FED_LINKS_ON,'tool'],['allyLinksBtn',ALLY_LINKS_ON,'tool'],['warLinksBtn',WAR_LINKS_ON,'tool warLinksBtn']]){const b=$(id);if(b){b.className=cls+(on?' on':'');b.setAttribute('aria-pressed',String(on));}}}
function restoreIdentityViewPrefs(p){G.dismissedBattleReports=cleanBattleDismissals(p?.dismissedBattles);if(!p||typeof p!=='object')return;DIPLO_LINKS_REV++;WAR_LINKS_REV++;if(typeof p.federations==='boolean')FED_LINKS_ON=p.federations;if(typeof p.alliances==='boolean')ALLY_LINKS_ON=p.alliances;if(typeof p.wars==='boolean')WAR_LINKS_ON=p.wars;refreshIdentityLayerButtons();}

/* Preserve the pre-95D structural RNG consumption of AI naming. Expanded
   identity text has its own stream, so starting homes/luxuries stay stable. */
function legacyEmpireIdentityName(random,e){
 const et=e.ethics||{},axes=[];for(const [key,pos,neg] of [['aut','aut','lib'],['mil','mil','pac'],['mat','mat','spi']]){if((et[key]||0)>0)axes.push(pos);if((et[key]||0)<0)axes.push(neg);}if(!axes.length)axes.push('none');
 const used=G._legacyIdentityNames||(G._legacyIdentityNames={});let legacy='';
 for(let i=0;i<40;i++){
  const k1=axes[Math.floor(random()*axes.length)],k2=axes[Math.floor(random()*axes.length)];
  const prefix=NAME_PREFIX[k1][Math.floor(random()*NAME_PREFIX[k1].length)],root=NAME_ROOT[Math.floor(random()*NAME_ROOT.length)],suffix=NAME_SUFFIX[k2][Math.floor(random()*NAME_SUFFIX[k2].length)];
  legacy=random()<.25?root+' '+suffix:prefix+' '+root+' '+suffix;
  if(!used[legacy]){used[legacy]=1;break;}
  if(i===39)legacy=NAME_ROOT[Math.floor(random()*NAME_ROOT.length)]+' '+NAME_SUFFIX.none[Math.floor(random()*NAME_SUFFIX.none.length)];
 }
 return empireName(mulberry32(identityHash('name:'+G.seed+':'+e.id+':'+legacy)),et,G._adlar,e);
}
