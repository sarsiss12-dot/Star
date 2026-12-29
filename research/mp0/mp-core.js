'use strict';
/* ═══ STARS MP.0 — HOST YETKİLİ ÇEKİRDEK (izole prototip) ═══
   Bu dosya 19 runtime dosyasından biri DEĞİLDİR; yalnız MP.0 host sayfasına
   (research/mp0/server/dev-relay.js → /mp/host) ve testlere yüklenir.
   Gerçek STARS motorunun global durumunu (G) ve kurallarını kullanır:
   queueBuilding, setFocus, cancelBuild, explorationContext, txCaptureGraph.

   İlkeler
   - Tek kanonik simülasyon host'tadır; istemci dünya yürütmez.
   - Oyuncu (playerId) ≠ devlet (empireId). Eşleme yalnız host API'siyle
     (assign/release) değişir; ağdan gelen "empire" alanı güvenilmez.
   - Ağdan gelen tür adı fonksiyon adı olarak çağrılmaz: sabit, prototipsiz
     HANDLERS / COMMANDS tabloları.
   - Her komut gerçek oyun kuralından geçer; başarısızlıkta motorun kendi
     txCaptureGraph/txRestoreGraph ilkeliyle kısmi değişiklik kalmaz.
   - Komut kimliği ilk sıra numarasına bağlıdır. Sonuç silinse bile kayıtlı lastSeq ikinci uygulamayı önler.
   - İstemciye tam serialize() gitmez; yalnız o devletin bildiği/gördüğü
     veriden kurulan filtreli görünüm (snapshot + delta) gider.
   - Bu katman oyun RNG'sini tüketmez ve okuma dışında dünya durumuna
     dokunmaz (yalnız komut uygulaması ve devlet devri). */
(function(root){
const PROTOCOL=1;
const MAX_IN=4096;
const RESULT_CACHE=128;
const LEGACY_COMMAND_LIMIT=512;
const COMMAND_ID=/^[A-Za-z0-9_-]{8,40}$/;
const ORDERED_COMMAND_ID=/^j1_([1-9][0-9]{0,9})_[a-z0-9]{8,16}$/;
const UNKNOWN_COMMAND='command-unconfirmed';
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
/* sıradan nesne: dizi/sınıf örneği değil; prototipi bir alemin Object.prototype'ı (vm/iframe güvenli) */
const plain=o=>{if(o===null||typeof o!=='object'||Array.isArray(o))return false;const pr=Object.getPrototypeOf(o);return pr===null||Object.getPrototypeOf(pr)===null;};
const int=(x,lo,hi)=>Number.isInteger(x)&&x>=lo&&x<=hi;
const onlyKeys=(o,keys)=>Object.keys(o).every(k=>keys.includes(k));
const RIVAL_KEYS=['min','max'];
function validRivals(range, aiCount){
  return int(aiCount,1,48)&&plain(range)&&has(range,'min')&&has(range,'max')&&
    onlyKeys(range,RIVAL_KEYS)&&int(range.min,0,aiCount)&&int(range.max,range.min,aiCount);
}
function copyRivals(settings){
  return settings.aiRivals===undefined?{}:{aiRivals:{min:settings.aiRivals.min,max:settings.aiRivals.max}};
}
function worldAI(cfg){
  return aiCountFor(cfg)-(Array.isArray(cfg.humans)?cfg.humans.length:0);
}
function publicGalaxy(settings){
  const result={size:settings.size,aiCount:settings.aiCount};
  for(const key of ['shape','planetMul','tension','anomalies'])if(settings[key]!==undefined)result[key]=settings[key];   /* SAHA-ENTEGRE.0: anomalies (yalnız normal dışıyken) */
  if(settings.strategic===false)result.strategic=false;
  if(settings.culture===true)result.culture=true;   /* KÜLTÜR-V3-ÇEKİRDEK: yalnız açıkken yazılır */
  if(cultureMulOf(settings)!==1)result.cultureMul=settings.cultureMul;   /* KÜLTÜR-V3-KALİTE.2A: yalnız 1 dışında */
  return {...result,...copyRivals(settings)};
}
function galaxyFromWorld(cfg){
  const ai=worldAI(cfg);
  if(typeof cfg.size!=='string'||!int(ai,1,48))return null;
  const settings=publicGalaxy({...cfg,aiCount:ai});
  if(settings.planetMul===1)delete settings.planetMul;
  if(settings.tension==='dengeli')delete settings.tension;
  if(settings.anomalies==='normal')delete settings.anomalies;
  if(cfg.strategic!==true)settings.strategic=false;   // alansız eski dünya, motor gibi kapalı
  return settings;
}
function rivalLabel(settings){
  const {aiRivals:range,aiCount}=settings||{};
  if(!range)return 'Doğal';
  const preset=[['az','Az'],['orta','Orta'],['cok','Çok']].find(([key])=>{
    const candidate=rivalPreset(key,aiCount);
    return range.min===candidate.min&&range.max===candidate.max;
  });
  return (preset?.[1]||'Özel')+' · '+(range.min===range.max?range.min:range.min+'–'+range.max)+' AI';
}

const r1=x=>Math.round((+x||0)*10)/10;
function table(o){const t=Object.create(null);for(const k of Object.keys(o))t[k]=o[k];return Object.freeze(t);}
/* Bütünlük bağı için küçük FNV-1a (kriptografik değil; Save8 ↔ meta eşleşmesi). */
/* MP.1 — insan aktör: motorun kendi bayrağı. Tek oyunculu oyunda yalnız devlet 0
   ai:false'tur (makeEmpire çağrılarının tamamı AI ile kuruluyor, e.ai çalışma
   sırasında değişmiyor); MP devri e.ai=false yapar ve Save8'de kalıcıdır.
   id===0 karşılaştırmasına dayanmaz. */
function isHumanActor(e){return !!e&&e.ai===false&&!e.wild&&!e.crisisSide;}
/* MP.1 — aktör-genel görüş: updateVision'ın (main.js) BFS'inin birebir kopyası,
   G.p yerine verilen devlet için. Seed 11/23/42/99/404 × 120 ayda G.p için G.vis ile
   aynı küme (tests/mp1_lobby_core_test.js). Yalnız okur. */
function actorVision(e){
  if(hasCivic(e,'panopt'))return new Set(G.sys.map(s=>s.id));
  const sensor=1+(e.mods.sensor|0),q=[],arrays=[];
  for(const s of G.sys){if(s.owner===e.id)q.push({id:s.id,d:0});if(typeof sensorStructSeed==='function'&&sensorStructSeed(e,s))arrays.push(s.id);}
  for(const f of G.fleets)if(f.e===e.id&&f.sys>=0)q.push({id:f.sys,d:0});
  /* HABITAT-KÜLTÜR-HAZIRLIK.0 B4: Sensör Dizisi varsa motorun kanonik çok kaynaklı görüşü (updateVision ile aynı); yoksa eski BFS aynen */
  if(arrays.length)return sensorRangeVision(q.map(x=>[x.id,sensor]).concat(arrays.map(id=>[id,sensor+(typeof SENSOR_ARRAY_BONUS==='number'?SENSOR_ARRAY_BONUS:1)])));   /* TEKNİK-KABUL.0 B12: motorun tek sabiti */
  const seen=new Set();
  while(q.length){const {id,d}=q.shift();if(seen.has(id)&&d>0)continue;seen.add(id);
    if(d<sensor&&!G.sys[id].nebulaS)for(const l of G.sys[id].lanes)if(!seen.has(l))q.push({id:l,d:d+1});}
  return seen;
}
const TABS=['lobi','doktrin','gorunus','fizyoloji','etik','civic','koken','galaksi','oyun'];
const PALETTE=['#6ff2c8','#ff9b3d','#8b7bff','#f2d452','#ff5f6d','#4aa8d8','#e069c0','#96b13a'];
function fnv(text){let a=0x811c9dc5,b=0x01000193^0x5bd1e995;for(let i=0;i<text.length;i++){const c=text.charCodeAt(i);a=Math.imul(a^c,0x01000193)>>>0;b=Math.imul(b^c,0x5bd1e995)>>>0;}return ('0000000'+a.toString(16)).slice(-8)+('0000000'+b.toString(16)).slice(-8);}

/* ═══ MP.4 — çok oyunculu kayıt paketi (Save8 değişmez; yanına sürümlü oturum + teklif deposu) ═══
   Bütünlük: SHA-256 (save8 ve gövdenin kanonik JSON'u) bozulma/yanlış dosyayı yakalar. Kimlik: kayıtta jeton YOK; her
   misafir için tuzlu SHA-256 özeti tutulur, yeniden katılırken misafirin cihazındaki jeton bu özetle doğrulanır.
   Host zaten oyunun otoritesidir; kayıt dosyasının kendisi bir imza değildir (belgede açıkça). */
const PKG_FORMAT='stars-mp-save',PKG_VERSION=5,MAX_PKG=32e6,MAX_SAVE8=30e6;
const K256=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
  0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
  0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
  0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
/* FIPS 180-4 SHA-256, UTF-8 metin girdisi; eşzamanlı (motor ve çekirdek eşzamanlı çalışır). Test vektörleriyle denetlenir. */
function sha256(str){
  str=String(str);const buf=new Uint8Array(str.length*3+72);let n=0;
  for(let i=0;i<str.length;i++){let c=str.charCodeAt(i);
    if(c<0x80)buf[n++]=c;
    else if(c<0x800){buf[n++]=0xc0|c>>6;buf[n++]=0x80|c&63;}
    else if(c>=0xd800&&c<0xdc00&&i+1<str.length&&str.charCodeAt(i+1)>=0xdc00&&str.charCodeAt(i+1)<0xe000){c=0x10000+((c-0xd800)<<10)+(str.charCodeAt(++i)-0xdc00);
      buf[n++]=0xf0|c>>18;buf[n++]=0x80|c>>12&63;buf[n++]=0x80|c>>6&63;buf[n++]=0x80|c&63;}
    else if(c>=0xd800&&c<0xe000){buf[n++]=0xef;buf[n++]=0xbf;buf[n++]=0xbd;}
    else{buf[n++]=0xe0|c>>12;buf[n++]=0x80|c>>6&63;buf[n++]=0x80|c&63;}}
  const bytes=n,hi=Math.floor(bytes/0x20000000),lo=(bytes*8)>>>0;buf[n++]=0x80;while(n%64!==56)n++;
  buf[n++]=hi>>>24&255;buf[n++]=hi>>>16&255;buf[n++]=hi>>>8&255;buf[n++]=hi&255;buf[n++]=lo>>>24&255;buf[n++]=lo>>>16&255;buf[n++]=lo>>>8&255;buf[n++]=lo&255;
  const W=new Int32Array(64),ror=(x,k)=>(x>>>k)|(x<<(32-k));
  let h0=0x6a09e667,h1=0xbb67ae85,h2=0x3c6ef372,h3=0xa54ff53a,h4=0x510e527f,h5=0x9b05688c,h6=0x1f83d9ab,h7=0x5be0cd19;
  for(let o=0;o<n;o+=64){
    for(let t=0;t<16;t++)W[t]=buf[o+4*t]<<24|buf[o+4*t+1]<<16|buf[o+4*t+2]<<8|buf[o+4*t+3];
    for(let t=16;t<64;t++){const a=W[t-15],b=W[t-2];W[t]=(W[t-16]+(ror(a,7)^ror(a,18)^(a>>>3))+W[t-7]+(ror(b,17)^ror(b,19)^(b>>>10)))|0;}
    let a=h0,b=h1,c=h2,d=h3,e=h4,f=h5,g=h6,h=h7;
    for(let t=0;t<64;t++){const t1=(h+(ror(e,6)^ror(e,11)^ror(e,25))+((e&f)^(~e&g))+K256[t]+W[t])|0,t2=((ror(a,2)^ror(a,13)^ror(a,22))+((a&b)^(a&c)^(b&c)))|0;
      h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0;}
    h0=(h0+a)|0;h1=(h1+b)|0;h2=(h2+c)|0;h3=(h3+d)|0;h4=(h4+e)|0;h5=(h5+f)|0;h6=(h6+g)|0;h7=(h7+h)|0;}
  return [h0,h1,h2,h3,h4,h5,h6,h7].map(x=>('0000000'+(x>>>0).toString(16)).slice(-8)).join('');
}
/* sıralı anahtarlı JSON (bütünlük özeti için; undefined alanlar JSON'daki gibi düşer) */
function canon(v){if(Array.isArray(v))return '['+v.map(x=>x===undefined?'null':canon(x)).join(',')+']';
  if(v&&typeof v==='object')return '{'+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}';return JSON.stringify(v);}
const HEX=(s,n)=>typeof s==='string'&&s.length===n&&/^[a-f0-9]+$/.test(s);
const ITEM_T=['res','cargo','peace','nap','pact','ally','intel','spynet','passage','portTransit','tech','sys','lux','freight','tribute','warOn','peaceWith','warJoin','vassal','landPromise','fedPeace'];   // BETA-WAR-GOALS.0: +teslim, +toprak vaadi
const WAR_VTYPE=['haracguzar','bekci','akademik'],WAR_VWAR=['none','defense','all'];
const warItemOk=it=>it.t==='fedPeace'?onlyKeys(it,['t']):it.t==='vassal'?onlyKeys(it,['t','type','war'])&&WAR_VTYPE.includes(it.type)&&WAR_VWAR.includes(it.war):it.t==='landPromise'?onlyKeys(it,['t','sys','front'])&&int(it.sys,0,4095)&&int(it.front,1,2147483647):true;
const warGoalOpts=c=>Array.isArray(c.targets)?{targets:c.targets.slice()}:typeof c.vtype==='string'?{vtype:c.vtype,war:c.war}:null;
const warGoalArgs=c=>(c.targets===undefined||warFetihTargetsValid(c.targets)&&c.targets.every(n=>int(n,0,4095)))&&(c.vtype===undefined||WAR_VTYPE.includes(c.vtype))&&(c.war===undefined||c.vtype!==undefined&&WAR_VWAR.includes(c.war))&&!(c.targets!==undefined&&c.vtype!==undefined);
const transitItemOk=it=>onlyKeys(it,['t','term'])&&(!has(it,'term')||it.term==='five'||it.term==='permanent');
const RES_K=['min','ene','yiy','ala','tuk','ara','etk'];
const strategicCargoId=r=>typeof isStrategicResource==='function'?isStrategicResource(r):['nul','aet'].includes(r);
/* LİMAN-HARİTA-SEÇİM.0: fiziksel kargoda isteğe bağlı açık liman çifti; ikisi birlikte ya da hiç (gerçek sistem kimliği, dönüştürülmez) */
const cargoPortsOk=it=>!has(it,'source')&&!has(it,'target')||int(it.source,0,100000)&&int(it.target,0,100000)&&it.source!==it.target;
const CARGO_KEYS=['t','r','v','source','target','dim','por'];   /* KÜLTÜR-V3-BOYUTSAL.1: dim yalnız true ve açık liman çiftiyle */
const cargoDimOk=it=>!has(it,'dim')||it.dim===true&&has(it,'source');
const porOk=it=>!has(it,'por')||it.por===true&&!it.dim;   /* KÜLTÜR-V3-BOYUTSAL.3 D: portal tercihi yalnız true */
function pkgItem(it){if(!plain(it)||!ITEM_T.includes(it.t)||Object.keys(it).length>8)return 'items';
  for(const [k,v] of Object.entries(it))if(!['number','string','boolean'].includes(typeof v)||typeof v==='number'&&!Number.isFinite(v)||typeof v==='string'&&v.length>40)return 'items';
  if(!warItemOk(it))return 'items';
  if(it.t==='portTransit'&&!transitItemOk(it))return 'items';
  if(it.t==='warJoin'&&(!onlyKeys(it,['t','target','front','plan','breakAlly','roster','breakNap','nap'])||!warNapFieldsValid(it)||has(it,'breakAlly')&&(it.breakAlly!==true||!has(it,'plan'))||
    has(it,'roster')&&(!has(it,'front')||typeof it.roster!=='string'||!/^c[0-9a-z]+-[0-9a-z]+-[0-9a-z]+$/.test(it.roster)||it.roster.length>32)||
    !int(it.target,0,63)||!((int(it.front,1,2147483647)&&!has(it,'plan'))||(int(it.plan,1,2147483647)&&!has(it,'front')))))return 'items';
  if(it.t==='cargo'&&!(cargoPortsOk(it)&&cargoDimOk(it)))return 'items';
  if(it.t==='cargo'&&strategicCargoId(it.r))return onlyKeys(it,CARGO_KEYS)&&int(it.v,1,12)?null:'amount';
  if((it.t==='res'||it.t==='cargo')&&(!RES_K.includes(it.r)||!Number.isFinite(it.v)||it.v<=0||it.v>1e7))return 'amount';return null;}
/* Paketi doğrula (yan etkisiz). Metin ya da nesne alır. Önce boyut ve bütünlük, sonra şema. */
const SQ_LIFE=180;   // MP.6.2 statüko teklifinin ömrü (gün)
function validatePackage(input,o={}){
  const fail=(why,detail)=>({ok:false,why,...(detail?{detail}:{})});let pkg=input;
  if(typeof input==='string'){if(input.length>MAX_PKG)return fail('too-big');try{pkg=JSON.parse(input);}catch{return fail('json');}}
  if(!plain(pkg))return fail('json');
  if(pkg.mpMeta===1)return fail('legacy');
  /* MP-P0: oyun içi "dosyaya kaydet" düz Save8 (.sav) üretir; çok oyunculu paket değildir. Eskiden bu dosya 'fields' ("Kayıt eksik ya da
     bozuk") ile reddediliyordu: dosya bozuk değil, TÜRÜ farklı. Artık tür ayırt edilir ve kullanıcıya doğru neden söylenir. */
  if(pkg.v===8&&Array.isArray(pkg.emps)&&Array.isArray(pkg.sys))return fail('save8-'+save8Kind(pkg));
  const KEYS=['format','mpVersion','build','createdAt','saveId','session','diplomacy','display','save8','integrity'];
  if(!onlyKeys(pkg,KEYS)||KEYS.some(k=>!has(pkg,k)))return fail('fields');
  if(pkg.format!==PKG_FORMAT)return fail('format');
  // MP4 incl. the V2 roster extension is readable; only MP5 is exported.
  if(pkg.mpVersion!==4&&pkg.mpVersion!==PKG_VERSION)return fail('version');
  const build=has(o,'build')?o.build:(typeof BUILD_ID==='string'?BUILD_ID:null);
  const materialBuild=['96h10p58m2','96h10p58m2kf1','96h10p58m2tk1','96h10p58m2sb1'].includes(build)&&typeof pkg.build==='string'&&/^96h10p(?:[6-9]|[1-4][0-9]|5[0-8]|25u1|27s1|58m2)$/.test(pkg.build);
  const technicalSave=build==='96h10p58m2tk1'&&pkg.build==='96h10p58m2kf1'||
    build==='96h10p58m2sb1'&&['96h10p58m2kf1','96h10p58m2tk1'].includes(pkg.build);
  const sameSaveFormat=technicalSave||materialBuild||['96h10p41','96h10p42','96h10p43','96h10p44','96h10p45','96h10p46','96h10p47','96h10p48','96h10p49','96h10p50','96h10p51','96h10p52','96h10p53','96h10p54','96h10p55','96h10p56','96h10p57','96h10p58'].includes(build)&&typeof pkg.build==='string'&&(
    /^96h10p(?:[6-9]|[1-3][0-9]|40)$/.test(pkg.build)||['96h10p25u1','96h10p27s1'].includes(pkg.build)||
    build==='96h10p43'&&['96h10p41','96h10p42'].includes(pkg.build)||
    build==='96h10p44'&&['96h10p41','96h10p42','96h10p43'].includes(pkg.build)||
    build==='96h10p45'&&['96h10p41','96h10p42','96h10p43','96h10p44'].includes(pkg.build)||
    build==='96h10p46'&&['96h10p41','96h10p42','96h10p43','96h10p44','96h10p45'].includes(pkg.build)||
    build==='96h10p47'&&['96h10p41','96h10p42','96h10p43','96h10p44','96h10p45','96h10p46'].includes(pkg.build)||
    build==='96h10p48'&&['96h10p41','96h10p42','96h10p43','96h10p44','96h10p45','96h10p46','96h10p47'].includes(pkg.build)||
    build==='96h10p49'&&['96h10p41','96h10p42','96h10p43','96h10p44','96h10p45','96h10p46','96h10p47','96h10p48'].includes(pkg.build)||
    build==='96h10p50'&&['96h10p41','96h10p42','96h10p43','96h10p44','96h10p45','96h10p46','96h10p47','96h10p48','96h10p49'].includes(pkg.build)||
    build==='96h10p51'&&['96h10p41','96h10p42','96h10p43','96h10p44','96h10p45','96h10p46','96h10p47','96h10p48','96h10p49','96h10p50'].includes(pkg.build)||
    build==='96h10p52'&&['96h10p41','96h10p42','96h10p43','96h10p44','96h10p45','96h10p46','96h10p47','96h10p48','96h10p49','96h10p50','96h10p51'].includes(pkg.build)||
    build==='96h10p53'&&['96h10p41','96h10p42','96h10p43','96h10p44','96h10p45','96h10p46','96h10p47','96h10p48','96h10p49','96h10p50','96h10p51','96h10p52'].includes(pkg.build)||
    build==='96h10p54'&&['96h10p41','96h10p42','96h10p43','96h10p44','96h10p45','96h10p46','96h10p47','96h10p48','96h10p49','96h10p50','96h10p51','96h10p52','96h10p53'].includes(pkg.build)||
    build==='96h10p55'&&['96h10p41','96h10p42','96h10p43','96h10p44','96h10p45','96h10p46','96h10p47','96h10p48','96h10p49','96h10p50','96h10p51','96h10p52','96h10p53','96h10p54'].includes(pkg.build)||
    build==='96h10p56'&&['96h10p41','96h10p42','96h10p43','96h10p44','96h10p45','96h10p46','96h10p47','96h10p48','96h10p49','96h10p50','96h10p51','96h10p52','96h10p53','96h10p54','96h10p55'].includes(pkg.build)||
    build==='96h10p57'&&['96h10p41','96h10p42','96h10p43','96h10p44','96h10p45','96h10p46','96h10p47','96h10p48','96h10p49','96h10p50','96h10p51','96h10p52','96h10p53','96h10p54','96h10p55','96h10p56'].includes(pkg.build)||
    build==='96h10p58'&&['96h10p41','96h10p42','96h10p43','96h10p44','96h10p45','96h10p46','96h10p47','96h10p48','96h10p49','96h10p50','96h10p51','96h10p52','96h10p53','96h10p54','96h10p55','96h10p56','96h10p57'].includes(pkg.build)
  );
  if(pkg.build!==build&&!(build==='96h10p42'&&pkg.build==='96h10p41')&&!sameSaveFormat&&!((build==='96h10p7'&&pkg.build==='96h10p6')||(build==='96h10p8'&&['96h10p6','96h10p7'].includes(pkg.build))||(build==='96h10p9'&&['96h10p6','96h10p7','96h10p8'].includes(pkg.build))||(build==='96h10p10'&&['96h10p6','96h10p7','96h10p8','96h10p9'].includes(pkg.build))||(build==='96h10p11'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10'].includes(pkg.build))||(build==='96h10p12'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11'].includes(pkg.build))||(build==='96h10p13'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12'].includes(pkg.build))||(build==='96h10p14'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13'].includes(pkg.build))||(build==='96h10p15'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14'].includes(pkg.build))||(build==='96h10p16'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15'].includes(pkg.build))||(build==='96h10p17'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16'].includes(pkg.build))||(build==='96h10p18'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17'].includes(pkg.build))||(build==='96h10p19'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17','96h10p18'].includes(pkg.build))||(build==='96h10p20'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17','96h10p18','96h10p19'].includes(pkg.build))||(build==='96h10p21'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17','96h10p18','96h10p19','96h10p20'].includes(pkg.build))||(build==='96h10p22'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17','96h10p18','96h10p19','96h10p20','96h10p21'].includes(pkg.build))||(build==='96h10p23'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17','96h10p18','96h10p19','96h10p20','96h10p21','96h10p22'].includes(pkg.build))||(build==='96h10p24'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17','96h10p18','96h10p19','96h10p20','96h10p21','96h10p22','96h10p23'].includes(pkg.build))||(build==='96h10p25'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17','96h10p18','96h10p19','96h10p20','96h10p21','96h10p22','96h10p23','96h10p24'].includes(pkg.build))||(build==='96h10p26'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17','96h10p18','96h10p19','96h10p20','96h10p21','96h10p22','96h10p23','96h10p24','96h10p25'].includes(pkg.build))||(build==='96h10p27'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17','96h10p18','96h10p19','96h10p20','96h10p21','96h10p22','96h10p23','96h10p24','96h10p25','96h10p25u1','96h10p26'].includes(pkg.build))||(build==='96h10p28'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17','96h10p18','96h10p19','96h10p20','96h10p21','96h10p22','96h10p23','96h10p24','96h10p25','96h10p25u1','96h10p26','96h10p27'].includes(pkg.build))||(build==='96h10p29'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17','96h10p18','96h10p19','96h10p20','96h10p21','96h10p22','96h10p23','96h10p24','96h10p25','96h10p25u1','96h10p26','96h10p27','96h10p28','96h10p27s1'].includes(pkg.build))||(build==='96h10p30'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17','96h10p18','96h10p19','96h10p20','96h10p21','96h10p22','96h10p23','96h10p24','96h10p25','96h10p25u1','96h10p26','96h10p27','96h10p28','96h10p27s1','96h10p29'].includes(pkg.build))||(build==='96h10p31'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17','96h10p18','96h10p19','96h10p20','96h10p21','96h10p22','96h10p23','96h10p24','96h10p25','96h10p25u1','96h10p26','96h10p27','96h10p28','96h10p27s1','96h10p29','96h10p30'].includes(pkg.build))||(build==='96h10p32'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17','96h10p18','96h10p19','96h10p20','96h10p21','96h10p22','96h10p23','96h10p24','96h10p25','96h10p25u1','96h10p26','96h10p27','96h10p28','96h10p27s1','96h10p29','96h10p30','96h10p31'].includes(pkg.build))||(build==='96h10p33'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17','96h10p18','96h10p19','96h10p20','96h10p21','96h10p22','96h10p23','96h10p24','96h10p25','96h10p25u1','96h10p26','96h10p27','96h10p28','96h10p27s1','96h10p29','96h10p30','96h10p31','96h10p32'].includes(pkg.build))||(build==='96h10p34'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17','96h10p18','96h10p19','96h10p20','96h10p21','96h10p22','96h10p23','96h10p24','96h10p25','96h10p25u1','96h10p26','96h10p27','96h10p28','96h10p27s1','96h10p29','96h10p30','96h10p31','96h10p32','96h10p33'].includes(pkg.build))||(build==='96h10p35'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17','96h10p18','96h10p19','96h10p20','96h10p21','96h10p22','96h10p23','96h10p24','96h10p25','96h10p25u1','96h10p26','96h10p27','96h10p28','96h10p27s1','96h10p29','96h10p30','96h10p31','96h10p32','96h10p33','96h10p34'].includes(pkg.build))||(build==='96h10p36'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17','96h10p18','96h10p19','96h10p20','96h10p21','96h10p22','96h10p23','96h10p24','96h10p25','96h10p25u1','96h10p26','96h10p27','96h10p28','96h10p27s1','96h10p29','96h10p30','96h10p31','96h10p32','96h10p33','96h10p34','96h10p35'].includes(pkg.build))||(build==='96h10p37'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17','96h10p18','96h10p19','96h10p20','96h10p21','96h10p22','96h10p23','96h10p24','96h10p25','96h10p25u1','96h10p26','96h10p27','96h10p28','96h10p27s1','96h10p29','96h10p30','96h10p31','96h10p32','96h10p33','96h10p34','96h10p35','96h10p36'].includes(pkg.build))||(build==='96h10p38'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17','96h10p18','96h10p19','96h10p20','96h10p21','96h10p22','96h10p23','96h10p24','96h10p25','96h10p25u1','96h10p26','96h10p27','96h10p28','96h10p27s1','96h10p29','96h10p30','96h10p31','96h10p32','96h10p33','96h10p34','96h10p35','96h10p36','96h10p37'].includes(pkg.build))||(build==='96h10p39'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17','96h10p18','96h10p19','96h10p20','96h10p21','96h10p22','96h10p23','96h10p24','96h10p25','96h10p25u1','96h10p26','96h10p27','96h10p28','96h10p27s1','96h10p29','96h10p30','96h10p31','96h10p32','96h10p33','96h10p34','96h10p35','96h10p36','96h10p37','96h10p38'].includes(pkg.build))||(build==='96h10p40'&&['96h10p6','96h10p7','96h10p8','96h10p9','96h10p10','96h10p11','96h10p12','96h10p13','96h10p14','96h10p15','96h10p16','96h10p17','96h10p18','96h10p19','96h10p20','96h10p21','96h10p22','96h10p23','96h10p24','96h10p25','96h10p25u1','96h10p26','96h10p27','96h10p28','96h10p27s1','96h10p29','96h10p30','96h10p31','96h10p32','96h10p33','96h10p34','96h10p35','96h10p36','96h10p37','96h10p38','96h10p39'].includes(pkg.build))))return fail('build'); // BETA-P0.1: explicit v8/package4 compatibility, all remaining checks still mandatory
  if(typeof pkg.save8!=='string')return fail('fields');if(pkg.save8.length>MAX_SAVE8)return fail('too-big');
  if(!Number.isFinite(pkg.createdAt)||typeof pkg.saveId!=='string'||!/^s-[a-f0-9]{16}$/.test(pkg.saveId))return fail('fields');
  const I=pkg.integrity;if(!plain(I)||!onlyKeys(I,['alg','save8','body'])||I.alg!=='SHA-256'||!HEX(I.save8,64)||!HEX(I.body,64))return fail('integrity');
  if(sha256(pkg.save8)!==I.save8)return fail('integrity-save8');
  const body={};for(const k of KEYS)if(k!=='integrity')body[k]=pkg[k];body.save8=I.save8;
  if(sha256(canon(body))!==I.body)return fail('integrity-body');
  let d;try{d=JSON.parse(pkg.save8);}catch{return fail('save8-json');}
  if(!plain(d))return fail('save8-json');if(d.v!==8)return fail('save-version');
  const ss=pkg.session;
  if(!plain(ss)||!onlyKeys(ss,['roomId','worldRevision','hostEmpireId','speed','capacity','settings','players','notes']))return fail('session');
  if(!int(ss.worldRevision,0,2147483647)||!int(ss.hostEmpireId,0,63)||!int(ss.speed,0,16)||!int(ss.capacity,2,8)||typeof ss.roomId!=='string'||ss.roomId.length>40)return fail('session');
  if(ss.settings!==null&&(!plain(ss.settings)||!onlyKeys(ss.settings,['size','aiCount','shape','aiGuard','planetMul','tension','aiRivals','anomalies','strategic','culture','cultureMul'])||has(ss.settings,'cultureMul')&&cultureMulOf(ss.settings)===1||has(ss.settings,'strategic')&&ss.settings.strategic!==false||has(ss.settings,'culture')&&ss.settings.culture!==true||ss.settings.tension!==undefined&&!['sakin','calkantili'].includes(ss.settings.tension)||ss.settings.anomalies!==undefined&&!['kapali','seyrek','az','yogun'].includes(ss.settings.anomalies)||typeof ss.settings.size!=='string'||!int(ss.settings.aiCount,1,48)||(ss.settings.planetMul!==undefined&&!(typeof PLANET_MULS!=='undefined'&&PLANET_MULS.includes(ss.settings.planetMul)&&ss.settings.planetMul!==1))||ss.settings.aiGuard!==undefined&&ss.settings.aiGuard!==true))return fail('session');   // MP-P0-DESYNC2: aiGuard yalnız açıkken yazılır
  if(ss.settings?.strategic===false&&d.cfg?.strategic===true)return fail('strategic-mismatch');
  if(ss.settings&&(ss.settings.culture===true)!==(d.cfg?.culture===true)||ss.settings&&cultureMulOf(ss.settings)!==cultureMulOf(d.cfg))return fail('culture-mismatch');
  const worldRange=d.cfg?.aiRivals, sessionRange=ss.settings?.aiRivals;
  if(worldRange!==undefined&&!validRivals(worldRange,worldAI(d.cfg))||
    sessionRange!==undefined&&!validRivals(sessionRange,ss.settings.aiCount))return fail('rival-range');
  if(sessionRange!==undefined&&(!worldRange||sessionRange.min!==worldRange.min||sessionRange.max!==worldRange.max))return fail('rival-mismatch');
  if(!Array.isArray(ss.players)||ss.players.length<1||ss.players.length>8)return fail('session');
  if(ss.players.filter(x=>plain(x)&&x.playerId==='host').length!==1)return fail('host');
  const pids=new Set(),eids=new Set();let hosts=0;
  for(const x of ss.players){
    if(!plain(x)||!onlyKeys(x,['playerId','name','empireId','seat','color','lastSeq','wasAI','takeover','auth','legacyCommands']))return fail('session');
    if(typeof x.name!=='string'||x.name.length>24||!int(x.seat,0,64)||typeof x.color!=='string'||x.color.length>16||!int(x.lastSeq,0,2147483647))return fail('session');
    if(has(x,'legacyCommands')&&(x.playerId==='host'||!validLegacyCommands(x.legacyCommands,x.lastSeq)))return fail('session');
    if(!int(x.empireId,0,63))return fail('bad-empire');
    if(pids.has(x.playerId))return fail('dup-player');pids.add(x.playerId);
    if(eids.has(x.empireId))return fail('dup-empire');eids.add(x.empireId);
    if(x.playerId==='host'){hosts++;if(x.empireId!==ss.hostEmpireId||has(x,'auth'))return fail('host');continue;}
    if(typeof x.playerId!=='string'||!/^p-[a-f0-9]{12}$/.test(x.playerId))return fail('session');
    if(x.empireId===ss.hostEmpireId)return fail('dup-empire');
    if(!plain(x.auth)||!onlyKeys(x.auth,['salt','hash'])||!HEX(x.auth.salt,32)||!HEX(x.auth.hash,64))return fail('auth');
    if(typeof x.wasAI!=='boolean')return fail('session');
    if(x.takeover!==null&&(!plain(x.takeover)||!onlyKeys(x.takeover,['ai','auto'])||typeof x.takeover.ai!=='boolean'||!plain(x.takeover.auto)||
      Object.entries(x.takeover.auto).some(([k,v])=>!/^\d{1,4}:\d{1,2}$/.test(k)||typeof v!=='boolean')))return fail('session');
  }
  if(hosts!==1)return fail('host');if(ss.players.length>ss.capacity)return fail('session');
  if(!plain(ss.notes))return fail('session');
  for(const [k,v] of Object.entries(ss.notes))if(!/^\d{1,2}$/.test(k)||!Array.isArray(v)||v.length>12||v.some(x=>!plain(x)||!onlyKeys(x,['d','m','c'])||!Number.isFinite(x.d)||typeof x.m!=='string'||x.m.length>160||typeof x.c!=='string'||x.c.length>12))return fail('session');
  const dp=pkg.diplomacy;
  if(!plain(dp)||!onlyKeys(dp,['next','offers','sq'])||!int(dp.next,1,2147483647)||!Array.isArray(dp.offers)||dp.offers.length>400)return fail('offers');
  /* MP.6.3: statüko teklifleri (isteğe bağlı alan; MP.6.2 ve öncesi kayıtlarda yok → aynen yüklenir). Süre mutlak oyun günüdür:
     kayıt bekleyen teklifi uzatmaz (expires = born + 180). */
  if(has(dp,'sq')){if(!Array.isArray(dp.sq)||dp.sq.length>100)return fail('offers');
    for(const q of dp.sq)if(!plain(q)||!onlyKeys(q,['from','to','born','expires','status'])||!int(q.from,0,63)||!int(q.to,0,63)||q.from===q.to||!int(q.born,0,1e7)||q.expires!==q.born+SQ_LIFE||
      !['pending','accepted','rejected','expired'].includes(q.status))return fail('offers');
    if(new Set(dp.sq.filter(q=>q.status==='pending').map(q=>q.from+'>'+q.to)).size!==dp.sq.filter(q=>q.status==='pending').length)return fail('offers');}
  const ids=new Map();
  for(const r of dp.offers){
    if(!plain(r)||!onlyKeys(r,['id','from','to','give','want','born','expires','round','prev','status','why','by','cost','finished','med','link']))return fail('offers');
    if(has(r,'med')&&(!plain(r.med)||!onlyKeys(r.med,['giver','t','front','link'])||!int(r.med.giver,0,63)||!int(r.med.t,0,63)||!int(r.med.front,0,2147483647)||!int(r.med.link,1,2147483647)))return fail('offers');   /* MP-DIPLO5 NF-6 */
    if(has(r,'link')&&!int(r.link,1,2147483647)||r.status==='mediating'&&!has(r,'med'))return fail('offers');
    if(!int(r.id,1,dp.next-1)||ids.has(r.id)||!int(r.from,0,63)||!int(r.to,0,63)||r.from===r.to)return fail('offers');
    if(!Array.isArray(r.give)||!Array.isArray(r.want)||r.give.length+r.want.length<1||r.give.length+r.want.length>12)return fail('offers');
    for(const it of r.give.concat(r.want)){const e=pkgItem(it);if(e)return fail(e);}
    if(!Number.isFinite(r.born)||!Number.isFinite(r.expires)||r.expires<r.born||!int(r.round,1,6)||!(r.prev===null||int(r.prev,1,2147483647)))return fail('offers');
    if(!['pending','accepted','rejected','countered','expired','invalid','mediating'].includes(r.status)||typeof r.why!=='string'||r.why.length>240||!['human','ai'].includes(r.by)||
      !Number.isFinite(r.cost)||r.cost<0||(has(r,'finished')&&!Number.isFinite(r.finished)))return fail('offers');
    if(r.round===1&&r.prev!==null||r.round>1&&r.prev===null)return fail('round');
    ids.set(r.id,r);}
  for(const r of dp.offers)if(r.prev!==null&&ids.has(r.prev)){const q=ids.get(r.prev);if(q.round!==r.round-1||q.status!=='countered'||!(q.from===r.to&&q.to===r.from))return fail('round');}
  const ds=pkg.display;
  if(!plain(ds)||typeof ds.name!=='string'||ds.name.length>40||!int(ds.year,0,99999)||!int(ds.month,0,12)||!int(ds.day,0,1e7)||!int(ds.systems,1,1000)||!Array.isArray(ds.humans)||ds.humans.length>8)return fail('display');
  return {ok:true,pkg,display:ds};
}
/* MP-P0 — düz Save8'in türü (yalnız okur):
   'guest'  : misafirin ayna dünyasından alınmış kayıt (öteki devletlerin kaynağı/teknolojisi yok, hepsi ai:true; settlements.__mp).
              Kanonik dünya DEĞİLDİR; çok oyunculu oyunu sürdüremez ve asla host kaydına çevrilmez.
   'host'   : tasarım kipi MP oyununda HOST'un oyun içi kaydı (cfg.humans = öteki insanların taslakları; devlet 0..k insan).
              Kanonik dünyadır; oturum bilgisi (koltuk kimlikleri, teklif deposu) yoktur → packageFromSave8 ile devam lobisine alınır.
   'single' : tek oyunculu kayıt (ya da insanları ayırt edilemeyen eski devralma kipi kaydı). */
function save8Kind(d){
  const es=Array.isArray(d.emps)?d.emps:[],hs=d.cfg&&Array.isArray(d.cfg.humans)?d.cfg.humans:[],others=es.slice(1).filter(e=>plain(e)&&!e.dead&&!e.wild);
  const blank=e=>plain(e.res)&&Object.values(e.res).every(v=>v===0)&&(!plain(e.techs)||!Object.keys(e.techs).length);
  if((plain(d.settlements)&&d.settlements.__mp===1)||Array.isArray(d.mpVisible)||(hs.length&&others.length&&others.every(e=>e.ai===true&&blank(e))))return 'guest';
  if(hs.length>=1&&hs.length<=7&&es.length>hs.length&&plain(es[0])&&es[0].ai===false&&hs.every((_,i)=>plain(es[i+1])&&es[i+1].ai===false&&!blank(es[i+1])))return 'host';
  return 'single';
}
/* MP-P0 — host'un oyun içi Save8'inden devam paketi. Dünya (Save8) baytı baytına aynen girer; oturum YENİDEN kurulur:
   host = devlet 0, misafir koltukları = devlet 1..k (tasarım kipinin atama sırası). Kimlik özeti dosyada olmadığından her koltuğa
   kimsenin bilmediği rastgele bir özet yazılır: hiçbir cihaz kendiliğinden koltuk alamaz; arkadaşlar yeni kodla "ziyaretçi" olarak
   bağlanır ve HOST onları koltuklarına atar (mevcut KİMLİĞİ KURTAR akışı; güvenlik denetimi gevşemez). Teklif deposu ve oyuncu
   notları oturumda yaşadığı için boş başlar (dünyadaki antlaşmalar/savaşlar Save8'dedir, korunur). */
function packageFromSave8(text,o={}){
  if(typeof text!=='string')return {ok:false,why:'json'};if(text.length>MAX_SAVE8)return {ok:false,why:'too-big'};
  let d;try{d=JSON.parse(text);}catch{return {ok:false,why:'json'};}
  if(!plain(d)||d.v!==8||!Array.isArray(d.emps)||!Array.isArray(d.sys))return {ok:false,why:'save-version'};
  const kind=save8Kind(d);
  // Açık doktrinli SP dünyası yalnız kendi host koltuğuyla devam eder.
  const single=kind==='single'&&d.cfg?.aiRivals!==undefined&&!d.cfg.humans&&d.emps.filter(isHumanActor).length===1&&isHumanActor(d.emps[0]);
  if(kind!=='host'&&!single)return {ok:false,why:'save8-'+kind};
  if(d.cfg.aiRivals!==undefined&&!validRivals(d.cfg.aiRivals,worldAI(d.cfg)))return {ok:false,why:'rival-range'};
  const random=o.random;if(typeof random!=='function')return {ok:false,why:'fields'};
  const hs=d.cfg.humans||[],nm=(e,f)=>String(e&&e.name||f).replace(/[\u0000-\u001f<>]/g,'').slice(0,24)||f;
  const players=[{playerId:'host',name:'Host',empireId:0,seat:0,color:'',lastSeq:0}];
  hs.forEach((_,i)=>{const salt=random(16);players.push({playerId:'p-'+random(6),name:nm(d.emps[i+1],'Oyuncu '+(i+1)),empireId:i+1,seat:i+1,color:'',lastSeq:0,wasAI:false,takeover:null,auth:{salt,hash:sha256(salt+':'+random(16))}});});
  const settings=galaxyFromWorld(d.cfg),size=settings?.size||null;
  const body={format:PKG_FORMAT,mpVersion:PKG_VERSION,build:has(o,'build')?o.build:(typeof BUILD_ID==='string'?BUILD_ID:null),createdAt:Number(o.now?o.now():Date.now()),saveId:'s-'+random(8),
    session:{roomId:'',worldRevision:0,hostEmpireId:0,speed:0,capacity:Math.max(2,players.length),settings,players,notes:{}},
    diplomacy:{next:1,offers:[]},
    display:{name:String(d.emps[0].name||'Galaksi').replace(/[\u0000-\u001f<>]/g,'').slice(0,40),year:d.year|0,month:d.month|0,day:Math.floor(d.day||0),size,systems:d.sys.length,
      humans:players.map(x=>({name:x.name,empire:x.playerId==='host'?String(d.emps[0].name||'?'):String(d.emps[x.empireId].name||'?'),host:x.playerId==='host'?1:0}))}};
  const h8=sha256(text),pkg={...body,save8:text,integrity:{alg:'SHA-256',save8:h8,body:sha256(canon({...body,save8:h8}))}};
  const v=validatePackage(pkg,has(o,'build')?{build:o.build}:{});return v.ok?{...v,imported:'save8-host'}:v;
}
/* Doğrulanmış paketin dünyasını yükle: motorun kendi deserialize'ı (kendi işlemiyle geri alır). Oturumdaki her insan
   devleti yüklenen dünyada insan (ai:false) değilse önceki dünya geri yüklenir. */
function loadWorld(pkg){
  let prev=null;try{if(typeof G!=='undefined'&&G&&Array.isArray(G.emps)&&G.emps.length&&Array.isArray(G.sys)&&G.sys.length)prev=serialize();}catch{prev=null;}
  let ok=false;try{ok=deserialize(pkg.save8);}catch{ok=false;}
  if(!ok)return {ok:false,why:'save8-apply'};
  const bad=pkg.session.players.some(x=>{const e=G.emps[x.empireId];return !e||e.ai!==false;});
  if(bad){if(prev){try{deserialize(prev);}catch{}}return {ok:false,why:'slot-state'};}
  return {ok:true};
}
/* Eski MP.0 meta (mpMeta:1; jeton açık, FNV özeti) → MP.4 paketi: FNV ile eşleşme denetlenir, jetonlar tuzlu özete çevrilir,
   teklif deposu boş başlar (MP.0'da yoktu). FNV kriptografik değildir; yalnız eşleşme denetimi. */
function upgradeLegacy(m,saveText,o={}){
  if(!plain(m)||m.mpMeta!==1||m.saveVersion!==8||typeof saveText!=='string')return {ok:false,why:'legacy'};
  if(m.saveHash!==fnv(saveText))return {ok:false,why:'legacy-hash'};
  const random=o.random;if(typeof random!=='function')return {ok:false,why:'legacy'};
  let d;try{d=JSON.parse(saveText);}catch{return {ok:false,why:'save8-json'};}
  const ps=(m.players||[]).filter(x=>x&&(x.playerId==='host'||x.empireId!==null));
  const players=ps.map((x,i)=>{const y={playerId:x.playerId,name:String(x.name||'Oyuncu').slice(0,24),empireId:x.empireId,seat:x.playerId==='host'?0:i,color:'',lastSeq:x.lastSeq|0};
    if(x.playerId!=='host'){const salt=random(16);y.wasAI=!!x.wasAI;y.takeover=x.takeover||null;y.auth={salt,hash:sha256(salt+':'+String(x.token||''))};}return y;});
  const body={format:PKG_FORMAT,mpVersion:PKG_VERSION,build:m.build,createdAt:Number(o.now?o.now():0),saveId:/^s-[a-f0-9]{16}$/.test(m.saveId)?m.saveId:'s-'+random(8),
    session:{roomId:String(m.roomId||'').slice(0,40),worldRevision:m.worldRevision|0,hostEmpireId:0,speed:m.speed|0,capacity:Math.max(2,players.length),settings:null,players,notes:{}},
    diplomacy:{next:1,offers:[]},display:{name:'Eski MP.0 kaydı',year:d.year|0,month:d.month|0,day:Math.floor(d.day||0),size:null,systems:Array.isArray(d.sys)?d.sys.length:1,humans:players.map(x=>({name:x.name,empire:'?',host:x.playerId==='host'?1:0}))}};
  const h8=sha256(saveText),pkg={...body,save8:saveText,integrity:{alg:'SHA-256',save8:h8,body:sha256(canon({...body,save8:h8}))}};
  return validatePackage(pkg,{build:m.build});
}
function validLegacyCommands(ids,lastSeq){
  return ids===null||Array.isArray(ids)&&ids.length<=Math.min(LEGACY_COMMAND_LIMIT,lastSeq)&&
    ids.every(id=>typeof id==='string'&&COMMAND_ID.test(id)&&!id.startsWith('j1_'))&&new Set(ids).size===ids.length;
}

function restoreLegacyCommands(player){
  if(player.legacyCommands===null||!has(player,'legacyCommands')&&player.lastSeq>0)return null;
  return new Set(player.legacyCommands||[]);
}

function createHost(opts){
    const send=opts.send,kick=opts.kick||(()=>{}),random=opts.random,now=opts.now||(()=>Date.now());
  const hostEmpireId=Number.isInteger(opts.hostEmpireId)?opts.hostEmpireId:0;
  const S={roomId:opts.roomId,saveId:opts.saveId||('s-'+random(8)),worldRevision:0,hostId:'host',access:'private',
    players:new Map(),conns:new Map(),slots:new Map(),paused:false,journal:[]};   // journal: uygulanan kanonik eylemler (yeniden oynatma/denetim)
  const stats={in:0,out:0,bytesIn:0,bytesOut:0,rejected:0,applied:0,duplicate:0,stale:0,unauthorized:0,
    blockedAI:0,snapshots:0,deltas:0,snapshotBytes:[],deltaBytes:[],publishMs:[],commandMs:[]};
  /* host'un kendi oyuncusu: yerel arayüz, ağ bağlantısı yok */
  S.players.set('host',{playerId:'host',name:opts.hostName||'Host',token:null,empireId:hostEmpireId,conn:null,lastSeq:0,
    results:new Map(),lastView:null,lastRev:0,wasAI:false,takeover:null,lastSeen:now()});
  S.slots.set(hostEmpireId,'host');

  const notes=new Map();                                               // MP.2: empireId → son 12 kişisel bildirim
  function note(id,m,c){const a=notes.get(id)||[];a.push({d:Math.floor(G.day),m:String(m).replace(/<[^>]*>/g,'').slice(0,160),c:c||''});if(a.length>12)a.shift();notes.set(id,a);}
  function out(conn,obj){const text=JSON.stringify(obj);stats.out++;stats.bytesOut+=text.length;send(conn,text);return text.length;}
  function playerOf(conn){const id=S.conns.get(conn);return id?S.players.get(id):null;}
  function humanEmpire(e){return !!e&&S.slots.has(e.id);}
  function remoteHuman(e){return isHumanActor(e)&&e.id!==hostEmpireId;}
  function terraformCanFor(e,sys,pl){return pl.shattered||typeof canColonyTerraform!=='function'?canTerraform(e,sys,pl):canColonyTerraform(e,sys,pl);}
  /* ---------- MP.1 lobi durumu (opts.lobby verilmezse MP.0 davranışı) ---------- */
  const L=opts.lobby?{phase:'created',capacity:2,settings:null,galaxyRev:0,banned:new Set(),seatNext:1,rev:0,starts:0,guard:false,
    /* MP.7: 'design' — her oyuncu kendi devletini tek oyunculu kurulum ekranında tasarlar, galaksi OYUN BAŞLARKEN bu taslaklarla
       kurulur (setupGame cfg.humans). 'claim' — MP.1 davranışı (galaksideki AI devletini devralma; eski testler/araçlar). */
    mode:opts.lobby.design?'design':'claim'}:null;
  if(L){const h=S.players.get('host');h.seat=0;h.ready=true;h.tab='lobi';h.claim=hostEmpireId;h.color=PALETTE[0];}

  /* ---------- filtreli görünüm (yalnız okuma) ---------- */
  /* MP.2: temas kurulmamış devletin kimliği misafire gitmez (-2 = "bilinmeyen devlet"). */
  function maskOwner(e,id){return id<0||id===e.id||(e.contact&&e.contact[id])?id:-2;}
  function viewFor(e){
    const ctx=ecOf(e),known=ctx.known,visible=ctx.visible;
    const sys={},lanes=[];
    for(const s of G.sys){
      const v={i:s.id,x:Math.round(s.x),y:Math.round(s.y)};                // kamu coğrafyası: tek oyunculu haritadaki soluk nokta
      if(known.has(s.id)){
        v.k=1;v.n=s.name;v.st=STARS.indexOf(s.star);
        if(s.surv.includes(e.id)){v.sv=1;v.pl=s.planets.map(p=>{const o={i:p.i,t:p.t,sz:p.sz};if(visible.has(s.id)&&p.owner>=0)o.o=maskOwner(e,p.owner);return o;});}
        if(visible.has(s.id)){v.vis=1;v.o=maskOwner(e,s.owner);}
      }
      sys[s.id]=v;
      for(const l of s.lanes)if(s.id<l&&(known.has(s.id)||known.has(l)))lanes.push([s.id,l]);
    }
    const cols={};
    for(const c of e.colonies){const s=G.sys[c.s],pl=s&&s.planets[c.p];if(!pl||!pl.col||pl.owner!==e.id)continue;
      const col=pl.col;
      cols[c.s+':'+c.p]={s:c.s,p:c.p,n:col.name||pl.name,pop:r1(col.pop),cap:col.cap,stab:Math.round(col.stab||0),f:col.f||null,fcd:col.fcd||0,
        b:Object.fromEntries(Object.entries(col.b).filter(([,n])=>n>0)),q:(col.q||[]).map(w=>({k:w.key,l:Math.ceil(w.left),t:w.tot,d:w.dem?1:0})),
        sl:colonySlots(col,e,pl),us:colonyUsed(col)};
    }
    const fleets={};
    for(const f of G.fleets){if(!f.ships.length)continue;
      if(f.e===e.id){const sh={};for(const x of f.ships)sh[x.c]=(sh[x.c]||0)+1;
        /* MP.2: yalnız KENDİ filon için ad, rota, hareket bacağı, güç ve durum (filo paneli + harita). */
        const st=fleetStatus(f);
        fleets[f.id]={id:f.id,own:1,s:f.sys,to:f.path.length?f.path[f.path.length-1]:(f.mv?f.mv.to:f.sys),sh,
          nm:String(f.name||('Filo '+f.id)),pa:f.path.slice(0,24),mv:f.mv?[f.mv.from,f.mv.to,Math.round(f.mv.t*100)/100]:null,
          pw:Math.round(fleetPower(f)),st:st.t,au:explorationEnabled(f)?1:0};continue;}
      if(!cultureDetects(e,f))continue;   /* SH0 */
      const warp=f.mv?.warp?G.sys[cultureWarpNear(f)].id:-1,seen=f.sys>=0?visible.has(f.sys):warp>=0?visible.has(warp):!!(f.mv&&(visible.has(f.mv.from)||visible.has(f.mv.to)));
      /* Yabancı filo: yalnız görünür sistemde; yoldaysa görünür uçtaki sistemde gösterilir (rota/hedef gitmez).
         Temas yoksa devlet kimliği gitmez (e:null). */
      if(seen)fleets[f.id]={id:f.id,e:maskOwner(e,f.e)===-2?null:f.e,s:f.sys>=0?(visible.has(f.sys)?f.sys:-1):warp>=0?warp:(visible.has(f.mv.from)?f.mv.from:f.mv.to),n:f.ships.length};
    }
    const emps={};
    for(const o of G.emps)if(o!==e&&!o.dead&&e.contact[o.id])emps[o.id]={id:o.id,n:o.name,col:o.col,war:!!e.war[o.id],rel:Math.round(e.rel[o.id]||0)};
    const me={id:e.id,n:e.name,col:e.col,dead:!!e.dead,home:e.home,res:Object.fromEntries(Object.entries(e.res).map(([k,v])=>[k,r1(v)])),
      inc:Object.fromEntries(Object.entries(e.inc||{}).map(([k,v])=>[k,r1(v)])),tech:Object.keys(e.techs).length,rq:{...e.rq}};
    const catalog={b:{}};
    for(const [k,B] of Object.entries(BUILDINGS))catalog.b[k]={n:B.n,c:buildingCost(e,k),max:B.max,ok:!B.tech||!!e.techs[B.tech]};
    catalog.f=Object.fromEntries(Object.entries(FOCUS).map(([k,F])=>[k,F.n]));
    /* MP.2 bilim: yalnız kendi devletin araştırma durumu (aktif dal, ilerleme, hedefler, plan). */
    const plan=researchPlan(e),sci={mode:researchMode(e),ara:r1(e.inc&&e.inc.ara),rq:{},rp:{},rc:{},targets:(e.research&&e.research.targets||[]).slice(),
      plan:plan.goals.map(g=>({id:g.id,ok:g.ok?1:0,x:g.extra,why:g.ok?'':g.why}))};
    for(const b of Object.keys(BRANCH)){sci.rq[b]=e.rq[b]||null;sci.rp[b]=Math.round(e.rp[b]||0);sci.rc[b]=e.rq[b]?Math.round(techCost(e,e.rq[b])):0;}
    const tech={};
    for(const [id,T] of Object.entries(TECHS)){if(!researchValidTech(id))continue;
      let st,why='';
      if(e.techs[id])st='d';else{const a=researchAccess(e,id);if(!a.ok){st='x';why=a.why;}else if(researchReady(e,id))st='r';else{const rt=researchRoute(e,id);st=rt.ok?'l':'x';why=rt.ok?'':rt.why;}}
      tech[id]={n:T.n,b:T.b,t:T.t,r:(T.r||[]).slice(),d:T.d||'',c:Math.round(techCost(e,id)),s:st,...(why?{w:why}:{})};}
    return {me,sys,lanes,cols,fleets,emps,catalog,sci,tech,log:(notes.get(e.id)||[]).slice(),dip:dipView(e),pol:polView(e),settle:settleView(e),mkt:mktView(e,ctx),joint:jointMpView(e)};
  }
  function clock(){return {day:Math.floor(G.day),y:G.year,m:G.month,spd:G.speed|0};}
  const KEYED=['sys','cols','fleets','emps','tech'];
  function diff(a,b){
    const ops={};
    for(const sec of KEYED){const up={},rm=[];
      for(const k of Object.keys(b[sec]))if(!has(a[sec],k)||JSON.stringify(a[sec][k])!==JSON.stringify(b[sec][k]))up[k]=b[sec][k];
      for(const k of Object.keys(a[sec]))if(!has(b[sec],k))rm.push(k);
      if(Object.keys(up).length)(ops.up||(ops.up={}))[sec]=up;
      if(rm.length)(ops.rm||(ops.rm={}))[sec]=rm;}
    for(const sec of ['me','lanes','catalog','sci','log','dip','pol','settle','mkt','joint'])if(JSON.stringify(a[sec])!==JSON.stringify(b[sec]))(ops.set||(ops.set={}))[sec]=b[sec];
    return ops;
  }
  /* MP.2: görünüm salt okunur olmalı. explorationContext → borderPressure/totalPower gibi motor yolları
     günlük önbellek alanları (_powAt, _pressAt…) yazar ve bunlar Save8'e girer; yayın zamanına bağlı bir
     damga oyunun sonraki kararlarını değiştirebilirdi. aiWarBudget'ın (ai.js) yaptığı gibi bütün "_" önekli
     önbellek alanları çağrıdan önce alınır, sonra aynen geri konur. */
  function pure(fn){
    const objs=[G,...G.emps,...G.fleets,...G.sys],saved=objs.map(o=>{const d={};for(const k of Object.keys(o))if(k[0]==='_')d[k]=Object.getOwnPropertyDescriptor(o,k);return d;});
    try{return fn();}finally{objs.forEach((o,i)=>{const d=saved[i];for(const k of Object.keys(o))if(k[0]==='_'&&!has(d,k))delete o[k];for(const k in d)Object.defineProperty(o,k,d[k]);});}
  }
  /* MP-P0: yayın zinciri hata yalıtımı. Eskiden publish() içindeki tek bir istisna (bir süpürme, bir oyuncunun görünümü ya da aynası)
     bütün yayını kesiyordu: komut ACK'i ve hız iletileri gitmeye devam ederken hiçbir misafire dünya güncellemesi gitmiyor, host da
     bunu görmüyordu. Artık her aşama ve her oyuncu ayrı korunur; hata sayılır (stats.publishErrors / lastPublishError: yalnız aşama adı
     ve kısa ileti — oyun verisi, jeton yok) ve o oyuncunun bir sonraki yayını TAM veriyle (snapshot / mirror) yeniden kurulur. */
  function pubErr(stage,err,p){stats.publishErrors=(stats.publishErrors|0)+1;
    stats.lastPublishError={stage,msg:String(err&&err.message||err).replace(/[\u0000-\u001f]/g,' ').slice(0,120),day:Math.floor(G.day),at:now(),...(p?{seat:p.seat|0}:{})};
    if(typeof opts.onPublishError==='function')try{opts.onPublishError(stats.lastPublishError);}catch{}}
  const guarded=(stage,fn,p)=>{try{fn();return true;}catch(err){pubErr(stage,err,p);return false;}};
  function publishTo(p,rev){return ecScope(()=>publishTo0(p,rev));}
  function publishTo0(p,rev){
    if(!p.conn||p.empireId===null)return;
    const okView=guarded('view',()=>{
      const e=G.emps[p.empireId],t0=now(),view=pure(()=>viewFor(e));let n;
      if(!p.lastView){n=out(p.conn,{v:PROTOCOL,type:'snapshot',rev,t:clock(),you:{playerId:p.playerId,empireId:p.empireId},view});stats.snapshots++;stats.snapshotBytes.push(n);}
      else{n=out(p.conn,{v:PROTOCOL,type:'delta',rev,base:p.lastRev,t:clock(),ops:diff(p.lastView,view)});stats.deltas++;stats.deltaBytes.push(n);}
      p.lastView=view;p.lastRev=rev;stats.publishMs.push(now()-t0);},p);
    if(!okView)p.lastView=null;
    if(p.ui==='stars'){if(guarded('mirror',()=>sendMirror(p),p))p.mirrorFail=0;else{p.lastMirror=null;p.mirrorFail=1;}}
  }
  /* MP.6: gerçek STARS arayüzünü kullanan misafire "ayna dünya" (research/mp6/mirror.js): yetkiye göre süzülmüş, misafiri 0 numara
     yapan Save8 biçimi. İlk kez tam, sonra fark; en sık opts.mirrorMs'de bir (son durum ertelenmiş gönderimle mutlaka gider). */
  const mirrorMs=Number.isFinite(opts.mirrorMs)?opts.mirrorMs:700,cosmetic=parseInt(fnv(String(opts.roomId||'r')).slice(0,7),16)%2147483646+1;
  function sendMirror(p){
    if(!p.conn||p.empireId===null||!root.StarsMirror)return;
    const t=now();if(p.lastMirror&&mirrorMs>0&&t-(p.mirrorAt||0)<mirrorMs){if(!p.mirrorTimer&&typeof setTimeout==='function')p.mirrorTimer=setTimeout(()=>{p.mirrorTimer=null;if(!guarded('mirror',()=>sendMirror(p),p))p.lastMirror=null;},mirrorMs-(t-(p.mirrorAt||0)));return;}
    const m=pure(()=>root.StarsMirror.build(p.empireId,{cosmeticSeed:cosmetic,log:notes.get(p.empireId)||[],news:(newsBy.get(p.empireId)||{records:[]}).records}));
    const rev=(p.mirrorRev||0)+1;let n;
    if(!p.lastMirror){n=out(p.conn,{v:PROTOCOL,type:'mirror',rev,worldRev:S.worldRevision,full:m});p.fullRev=rev;p.fullConn=p.conn;p.fullAt=t;}   // MP-P0-DESYNC2: iade yalnız bu bağlantıya giden bu TAM aynanın uygulanmasıyla
    else{const ops=root.StarsMirror.diff(p.lastMirror,m);if(!Object.keys(ops).length){p.mirrorAt=t;return;}n=out(p.conn,{v:PROTOCOL,type:'mirrorDelta',rev,worldRev:S.worldRevision,base:p.mirrorRev,ops});}
    p.lastMirror=m;p.mirrorRev=rev;p.mirrorAt=t;stats.mirrors=(stats.mirrors||0)+1;(stats.mirrorBytes||(stats.mirrorBytes=[])).push(n);if(stats.mirrorBytes.length>200)stats.mirrorBytes.shift();
  }
  /* MP.6.2: uzak insanın savaş bildirimleri. Motor savaş başlangıcını yalnız devlet 0'a bildiriyor (warStartNotice, fedDefend,
     overlordDefend); uzak insan, örneğin federasyon savunma yükümlülüğüyle savaşa girdiğinde bunu kendi listesinde görür.
     Yalnız okur; ilk geçişte sessizce tohumlanır. Temassız devletin adı gitmez. */
  const warSeen=new Map();
  function warSweep(){
    for(const [eid] of S.slots){const e=G.emps[eid];if(!remoteHuman(e)||e.dead)continue;
      const prev=warSeen.get(eid),cur=new Map(G.emps.filter(o=>o!==e&&!o.dead&&e.war[o.id]).map(o=>[o.id,warLedgerFind(eid,o.id)?.id||e.warSince?.[o.id]||0])),nm=id=>e.contact&&e.contact[id]?G.emps[id].name:'Bilinmeyen devlet';
      if(prev){for(const [id,front] of cur)if(!prev.has(id)||prev.get(id)!==front){const d=e.warDefense&&e.warDefense[id],why=e.warCause&&e.warCause[id];
          note(eid,'SAVAŞ BAŞLADI — '+nm(id)+(d&&d.defensive?' (savunma)':'')+(why?' · '+why:''),'war');}
        for(const [id] of prev)if(!cur.has(id))note(eid,'Savaş sona erdi — '+nm(id)+(cur.size?' · Diğer aktif cepheler ('+cur.size+'): '+[...cur.keys()].map(nm).join(', '):' · Aktif savaş kalmadı'),'win');}
      warSeen.set(eid,cur);}
  }
  /* ═══ MP.6.3 — ortak savaş paylaşımı: görünüm (yalnız katılımcıya), taslak özeti, bildirim taraması ═══
     Görünür olmayan toprak satırının sistem/gezegen kimliği gitmez (h<n> anahtarı; host gerçek satıra çevirir). Damga (sefer
     kaydının tamamı, devletlerin mizacı) gitmez; yalnız özeti. Kimlikler gerçek; misafir aynasına π ile çevirir. */
  /* MP.6.4 casusluk: host'un tek oyunculu onay ekranında gösterilen değerleri (maliyet, ifşa riski yüzdesi, seviye, uygunluk) —
     hedefin teknoloji/stok/koloni ayrıntısı opQuote'ta zaten gizli (viableDesc yalnız seviye yeterse). Kesin risk değeri yerine yüzde. */
  function spyQuoteOut(e,t){const ops={};
    for(const k of Object.keys(OPS)){const q=opQuote(e,t,k);ops[k]={ok:!!q.ok,why:String(q.why||'').slice(0,200),cost:q.cost||{},riskPct:q.riskPct|0,lvlHave:q.lvlHave|0,lvlNeed:q.lvlNeed|0,afford:!!q.afford,viable:!!q.viable,viableDesc:String(q.viableDesc||'').slice(0,200)};}
    const sabo={};for(const tur of ['yard','supply']){const g=canSabotage(e,t,tur);sabo[tur]={ok:!!g.ok,why:String(g.why||'').slice(0,160),targets:g.ok?(g.hedefler||[]).map(s=>s&&s.id!==undefined?s.id:s).filter(Number.isInteger).slice(0,40):[]};}
    const ic=typeof canIncite==='function'?canIncite(e,t):{ok:false,why:'—'};
    return {target:t.id,lvl:intelOf(e,t.id),ops,sabo,incite:{ok:!!ic.ok,why:String(ic.why||'').slice(0,160)}};}
  /* MP.6.4 casusluk bildirimleri: motor yalnız devlet 0'a söylüyordu (istihbarat artışı, casus yakalanması, mağdur ipucu / ifşa).
     Uzak insana kendi listesinde, motorun kendi kayıtlarından (e.intel, e.spy, hitLog) ve motorun metinleriyle; faili bilinmeyen
     operasyonda fail adı gitmez. İlk geçişte sessizce tohumlanır. */
  const spyIntelSeen=new Map(),spyNetSeen=new Map(),spyHitSeen=new WeakSet();let spyPrimed=false;
  function spyMark(e){spyNetSeen.set(e.id,new Set(Object.keys(e.spy||{}).filter(k=>e.spy[k]).map(Number)));}
  function spySweep(){
    if(typeof intelOf!=='function')return;
    for(const [eid] of S.slots){const e=G.emps[eid];if(!remoteHuman(e)||e.dead)continue;const nm=id=>e.contact&&e.contact[id]&&G.emps[id]?G.emps[id].name:'Bilinmeyen devlet';
      const lv={};for(const o of G.emps)if(o!==e&&!o.dead&&!o.wild)lv[o.id]=intelOf(e,o.id);
      const pl=spyIntelSeen.get(eid);if(spyPrimed&&pl)for(const id in lv)if(lv[id]>(pl[id]||0)&&typeof INTEL_LEVELS!=='undefined'&&INTEL_LEVELS[lv[id]])note(eid,'İstihbarat seviyesi arttı — '+nm(+id)+' ('+INTEL_LEVELS[lv[id]].n+')','sci');
      spyIntelSeen.set(eid,lv);
      const net=new Set(Object.keys(e.spy||{}).filter(k=>e.spy[k]).map(Number)),pn=spyNetSeen.get(eid);
      if(spyPrimed&&pn)for(const id of pn)if(!net.has(id))note(eid,'CASUSUN YAKALANDI — '+nm(id)+' (ilişki −25)','war');
      spyNetSeen.set(eid,net);
      for(const h of e.hitLog||[]){if(spyHitSeen.has(h))continue;spyHitSeen.add(h);if(!spyPrimed)continue;
        const OPn=OPS[h.k]?OPS[h.k].n:h.k;
        if(h.known&&Number.isInteger(h.by))note(eid,'CASUSLUK YAKALANDI — '+nm(h.by)+' sana "'+OPn+'" operasyonu çekti','war');
        else note(eid,typeof opVictimHint==='function'?opVictimHint(h.k):'Şüpheli bir istihbarat faaliyeti tespit edildi — fail bilinmiyor','war');}}
    if(!spyPrimed){for(const e of G.emps)for(const h of e.hitLog||[])spyHitSeen.add(h);}
    spyPrimed=true;
  }
  /* MP.6.4: borsa durumu (herkese açık fiyat çarpanları ve komisyon; kimin ne takas ettiği yok) */
  /* TİCARET-SAHA-MP-TAMAMLAMA.0: tek seferlik ilan sınırı = Commerce.boardOnceCap(e) (tanınan liman çiftlerinin en yüksek routeVolume'u), yayında
     EK GÖRÜŞ HESABI OLMADAN. boardOnceCap uzak insan için identifiedPort → aiView(e).ctx.visible kullanır; soğuk önbellekte bu explorationContext
     demektir (500/16 geç oyunda yayın başına ~4–7 ms ölçüldü). viewFor aynı çağrıda explorationContext(e)'yi zaten hesaplar: aiView'in geçerli
     önbellek girdisi varsa (aiView ile aynı anahtar: gün, aiIntel, fleets kimliği / sayısı) onun görüş kümesi, yoksa viewFor'un taze ctx'i —
     aiView'in o anda döndüreceğiyle aynı küme. aiView çağrılmaz, önbelleğe yazılmaz. Sıra tembel: adaylar hacme göre azalan, identifiedPort'un
     ucuz koşulları önce. Eşitlik: tests/ticaret_saha_mp_borsa_test.js B8 + research/ticaret-saha-mp-tamamlama0/cap-esitlik.cjs (gerçek kayıtlar). */
  function boardCapOf(e,ctx){const S=tradeHubs(e);if(!S.length)return 0;const C=[];
    for(const o of G.emps)if(o!==e&&!o.dead&&!o.wild&&e.contact?.[o.id]&&o.contact?.[e.id])for(const t of tradeHubs(o)){let v=0;for(const s of S)v=Math.max(v,routeVolume(e,s,t));C.push([v,t,o]);}
    C.sort((a,b)=>b[0]-a[0]);let vis=null;
    const seen=()=>{const old=typeof AI_VIEW_CACHE!=='undefined'?AI_VIEW_CACHE.get(e):null;
      if(old&&old.day===G.day&&old.intel===e.aiIntel&&old.fleets===G.fleets&&old.count===G.fleets.length)return old.ctx.visible;
      return (ctx||explorationContext(e)).visible;};
    for(const [v,t,o] of C){const sy=G.sys[t];if(!Commerce.known(e,sy))continue;if(intelOf(e,o.id)>=2)return v;
      if(e===G.p){if(pVis(sy))return v;continue;}if(!vis)vis=seen();if(vis.has(t))return v;}
    return 0;}
  /* FED-HARITA-TICARET-UX.0 (36): misafirin borsa satırındaki rota / ETA mevcut 'mkt' görünümünde yetkili alan olarak (yeni ağ komutu yok):
     host'un kanonik Commerce.boardRouteInfo'su (SP / host paneliyle aynı hesap, pure() içinde). Yalnız boardView'in izleyiciye verdiği satırlar:
     açık yabancı ilanda izleyici teklifçi (karşılık = kendi canlı teklifi, sabit fiyat ya da boardProbePay — ui.js boardHtml ile aynı), kendi açık
     ilanında canlı (pending / agreed) teklifçiler. Alan {rev,day,r,v,eta,hops} ya da {rev,day,r,v,why}: plan / kapasite / bacak gitmez; gerekçede
     izleyicinin temas kurmadığı devletin adı geçerse genel metin. Oturumluk önbellek (Save8 / paket dışı): aynı izleyici + ilan + rev + teklifçi +
     karşılık 5 oyun günü yeniden hesaplanmaz; yayın başına izleyici için en çok 8 yeni hesap (kalan satırda eski değer yaşıyla ya da alan yok →
     misafirde "bilinmiyor / yeniden hesaplanıyor"). Kare başına rota sorgusu yok. */
  const BOARD_ROUTE=new Map(),BOARD_ROUTE_MAX=2048;
  function boardRouteFor(e,L,bidder,pay,budget){
    const C=Commerce,k=e.id+'|'+L.id+'|'+(L.rev|0)+'|'+bidder+'|'+pay.r+':'+pay.v,d=Math.floor(G.day),c=BOARD_ROUTE.get(k);
    if(c&&d-c.day<5)return c.x;
    const old=c?c.x:null;if(budget.n<=0)return old;budget.n--;
    const L0=(C.boardState()?.list||[]).find(x=>x.id===L.id);if(!L0)return old;
    const i=C.boardRouteInfo(L0,bidder,pay)||{why:'Rota hesaplanamadı'};
    let why=i.why?String(i.why):null;
    if(why&&G.emps.some(o=>o!==e&&!o.wild&&o.name&&!(e.contact&&e.contact[o.id])&&why.includes(o.name)))why='Teslim yolu bulunamadı (ayrıntı bilinmeyen bir devlete bağlı)';
    const x={rev:L0.rev|0,day:d,r:pay.r,v:pay.v,...(why?{why}:{eta:i.eta|0,hops:i.hops|0})};
    BOARD_ROUTE.delete(k);BOARD_ROUTE.set(k,{day:d,x});while(BOARD_ROUTE.size>BOARD_ROUTE_MAX)BOARD_ROUTE.delete(BOARD_ROUTE.keys().next().value);
    return x;}
  /* SON-DÜZELTME-ROTA0 P2: yayın ömürlü keşif bağlamı. Borsa rota / ETA maliyetinin %90'ı rota araması değil, Commerce.identifiedPort'un
     uzak izleyici için aiView(x) önbellek kaçırmasında yeniden kurulan explorationContext(x)'ti; viewFor aynı yayında aynı izleyicinin
     bağlamını zaten kuruyordu. Bir publish() oyuncu döngüsü (ya da tek publishTo) süresince explorationContext(x) bir kez hesaplanır ve
     yalnız iki tüketiciye verilir: viewFor ve boardRoutes içindeki çağrılar (aiView kaçırması dahil). Döngüde dünya değişmez (görünüm ve
     ayna pure() içinde, süpürmeler döngüden önce); bağlam nesnesini tüketiciler değiştirmez. Kapsam bitince atılır: Save8 / paket dışı,
     yayınlar arası taşınmaz, RNG yok. aiView yine yalnız K0'da çağrıldığı yerde çağrılır ve önbelleğe aynı içeriği yazar. */
  let EC_MEMO=null;
  function ecOf(x,ec){let c=EC_MEMO?EC_MEMO.get(x):null;if(!c){c=(ec||explorationContext)(x);if(EC_MEMO)EC_MEMO.set(x,c);}return c;}
  function ecScope(fn){if(EC_MEMO)return fn();EC_MEMO=new Map();try{return fn();}finally{EC_MEMO=null;}}
  function boardRoutes(e,board){if(!EC_MEMO)return boardRoutes0(e,board);const ec=explorationContext;
    explorationContext=function(x){return arguments.length===1&&x&&typeof x==='object'?ecOf(x,ec):ec.apply(this,arguments);};
    try{return boardRoutes0(e,board);}finally{explorationContext=ec;}}
  function boardRoutes0(e,board){const C=Commerce,budget={n:8},live=['pending','countered','agreed'];
    for(const L of board){if(L.st!=='open')continue;
      if(L.by!==e.id){const mine=L.bids.find(B=>B.by===e.id&&live.includes(B.st)),pay=mine?{r:mine.r,v:mine.v}:(L.price||C.boardProbePay(L));
        const x=boardRouteFor(e,L,e.id,{r:pay.r,v:pay.v},budget);if(x)L.route=x;}
      else for(const B of L.bids)if(['pending','agreed'].includes(B.st)){const pay=B.ctr&&B.st==='agreed'?B.ctr:{r:B.r,v:B.v};
        const x=boardRouteFor(e,L,B.by,{r:pay.r,v:pay.v},budget);if(x)B.route=x;}}
    return board;}
  function mktView(e,ctx){if(typeof marketOpen!=='function')return {open:0};const open=marketOpen();
    /* P59: ilan defteri izleyicinin bakışıyla (Commerce.boardView: ilanlar temaslı devletlere, teklifler yalnız ilan sahibine / teklif verene) */
    const board=e&&typeof Commerce!=='undefined'&&Commerce.boardView&&G.market&&G.market.board?boardRoutes(e,Commerce.boardView(e)):null;
    /* TİCARET-SAHA-MP-TAMAMLAMA.0: tek seferlik ilan sınırı yalnız izleyicinin kendisi için, host'un kanonik hesabıyla (boardSpecIssue ile aynı).
       Misafir aynası görünmeyen yabancı limanı (istihbaratla tanınan) taşımadığından yerel tahmin yanlış "Uygun rota yok" diyordu. Yalnız sayı;
       liman / rota / sahip listesi gitmez. Borsa kapalıyken hesaplanmaz. */
    const cap=e&&open&&typeof Commerce!=='undefined'&&Commerce.boardOpen&&Commerce.boardOpen()&&Commerce.boardOnceCap?boardCapOf(e,ctx):null;
    return {open:open?1:0,fee:typeof marketFeeNow==='function'?marketFeeNow():null,mul:open&&G.market?{...G.market.mul}:null,...(e&&open?{instantSeq:G.market?.instantSeq||0,instantLeft:marketVolumeLeft(e)}:{}),...(board?{board}:{}),...(Number.isFinite(cap)?{cap}:{})};}
  /* MP.6.4 oyuncuya özel haberler: motorun GalacticNews.visibility kuralının adımları, devlet 0 / host görüşü yerine o oyuncunun
     kendi teması, keşfi (s.seen) ve görüşüyle (actorVision). Paylaşılan sensörün "keşif" yolu dahil edilmez (daha az gösterir,
     asla daha fazla değil). Bilgi olay anında donar (motor gibi). Oturumda tutulur, oyuncu başına en çok NEWS_MAX kayıt. */
  const NEWS_MAX=80,newsBy=new Map(),newsVisCache=new Map();
  function newsVisionOf(h){const c=newsVisCache.get(h.id);if(c&&c.day===Math.floor(G.day))return c.v;const v=actorVision(h);newsVisCache.set(h.id,{day:Math.floor(G.day),v});return v;}
  function newsVis(h,ev){
    const ids=ev.empires||[],self=ids.includes(h.id);if(!ids.every(id=>id===h.id||!!(h.contact&&h.contact[id])))return '';
    if(ev.system!==undefined){const s=G.sys[ev.system];if(!s||!s.seen.includes(h.id))return '';if(!self&&!newsVisionOf(h).has(s.id))return '';}
    if(ev.scope==='player')return self?'Doğrudan katılım':'';
    if(ev.scope==='public')return 'Öğrenilmiş galaktik duyuru';
    if(ev.federation){const f=ev.federation;if(!(ev.bonds||f.members).every(id=>knownFederationBond(h,f,id)))return '';return 'Bilinen federasyon ilişkileri';}
    if(self)return 'Doğrudan katılım';
    if(ev.system!==undefined)return 'Görüş / sensör gözlemi';
    return ids.length&&ids.some(id=>intelOf(h,id)>=3)?'Diplomatik istihbarat (seviye 3)':'';}
  function newsFan(ev,stamp=null,only=null){
    if(!ev||typeof GalacticNews==='undefined'||!Object.hasOwn(GalacticNews.categories,ev.category))return;
    if(typeof _loadTxActive!=='undefined'&&_loadTxActive||G._newsSetup)return;
    const key=String(ev.key||[ev.category,G.day,ev.empires,ev.system,ev.planet,ev.title].join('|')).slice(0,240),text=v=>String(v||'').slice(0,800);
    for(const [eid] of S.slots){const h=G.emps[eid];if(only!==null&&eid!==only||!remoteHuman(h)||h.dead)continue;const knowledge=newsVis(h,ev);if(!knowledge)continue;
      const st=newsBy.get(eid)||{next:1,records:[]};if(st.records.some(r=>r.key===key))continue;
      const r={id:st.next++,key,day:stamp?stamp.day:G.day,year:stamp?stamp.year:G.year,month:stamp?stamp.month:G.month,category:ev.category,title:text(ev.title).slice(0,180),text:text(ev.text),important:!!ev.important,read:false,pinned:false,knowledge,
        empires:[...new Set(ev.empires||[])].filter(id=>Number.isInteger(id)&&G.emps[id]).slice(0,16).map(id=>({id,name:text(G.emps[id].name).slice(0,120)}))};
      if(Number.isInteger(ev.system)&&G.sys[ev.system]){r.system={id:ev.system,name:text(G.sys[ev.system].name).slice(0,120)};const pl=G.sys[ev.system].planets.find(p=>p.i===ev.planet);if(pl)r.planet={id:pl.i,name:text(pl.name).slice(0,120)};}
      if(ev.federation)r.federation={id:ev.federation.id,name:text(ev.federation.name).slice(0,120)};
      st.records.push(r);while(st.records.length>NEWS_MAX)st.records.shift();newsBy.set(eid,st);}
  }
  /* Cold rooms reconstruct only the player's own recorded fronts, not the
     host's private archive or retrospective third-party intelligence. No new
     Save8/package field; existing NEWS_MAX bounds the private projection. */
  function recoverWarNews(){
    const entry={declaration:'Savaş ilanı',federation:'Federasyon yükümlülüğü',overlord:'Senyörlük koruması',vassal:'Vasal çağrısı',promise:'Savaş taahhüdü',independence:'Bağımsızlık',independenceSupport:'Bağımsızlık desteği',event:'Gözlenen oyun olayı'};
    for(const [eid] of S.slots){const e=G.emps[eid];if(!remoteHuman(e)||e.dead)continue;const rows=[];
      for(const f of G.warLedger?.fronts||[]){if(!f.sides.includes(eid)||f.legacy&&f.entryKind!=='event')continue;
        const names=f.sides.map(id=>G.emps[id]?.name||'Bilinmeyen devlet').join(' ↔ ');
        rows.push({day:f.opened,key:'war-front:'+f.id,category:'war',empires:f.sides,title:f.legacy?'Önceki savaş gözlemi':'Savaş kaydı',text:names+' · '+(entry[f.entryKind]||'Katılım nedeni kayıtta belirtilmemiş')+(f.legacy?' · Kesin başlangıç tarihi bilinmiyor':'')});
        if(f.ended!==null)rows.push({day:f.ended,key:'war-end:'+f.id,category:'peace',empires:f.sides,title:'Savaş sona erdi',text:names+' · '+(WAR_END_REASONS[String(f.endReason||'').split('|')[0]]||'Bitiş nedeni kayıtta belirtilmemiş')});
      }
      // Crisis declares against everyone. Reuse an actual saved start record
      // only while this player really is a party; never invent an old date.
      for(const r of G.news?.records||[]){const m=/^crisis-war:(\d+):0$/.exec(r.key||''),c=m&&G.emps[+m[1]];
        if(c?.crisisSide&&e.war[c.id])rows.push({day:r.day,key:'crisis-war:'+c.id+':'+eid,category:'war',empires:[eid,c.id],title:'Galaktik kriz savaşı',text:c.name+' sana saldırdı · Galaktik kriz'});
      }
      rows.sort((a,b)=>a.day-b.day); // stable source order for events on the same paused day
      for(const r of rows.slice(-NEWS_MAX))newsFan({...r,scope:'player',important:true},{day:r.day,year:2210+Math.floor(r.day/360),month:Math.floor(r.day%360/30)+1},eid);
    }
  }
  function fedMotionOpts(c){const o={};for(const k of ['target','sponsor','type','field','value','targetFed','goal','vtype','war'])if(c[k]!==undefined)o[k]=c[k];if(Array.isArray(c.targets))o.targets=c.targets.slice();return o;}   // BETA-WAR-GOALS.0
  const settleSide=(e,c)=>(G.warLedger&&G.warLedger.fronts||[]).some(f=>f.campaign===c&&f.sides.includes(e.id));
  function settleMember(e,id){const o=typeof settlementOffer==='function'&&settlementOffer(id);return o&&o.members.includes(e.id)?{o}:{err:'no-offer'};}
  function settleAssignOk(a){return a===null||plain(a)&&Object.keys(a).length<=64&&Object.entries(a).every(([k,v])=>typeof k==='string'&&k.length<=24&&int(v,0,63));}
  function settleRows(e,rows){return rows.map((r,i)=>settlementVisible(e,r)?{key:r.key,sys:r.sys,planet:r.planet,from:r.from,to:r.to,value:r.value,claims:r.claims.slice(),why:String(r.why||'').slice(0,200),vis:1}
    :{key:'h'+i,sys:-1,planet:null,from:r.from,to:r.to,value:r.value,claims:[],why:'',vis:0});}
  const settleShares=l=>l.map(s=>({id:s.id,points:s.points,target:Math.round(s.target*1000)/1000,held:s.held,allocated:s.allocated,delta:s.delta}));
  function settleQ(e,c,assign){
    const base=settlementPreview(e,c);if(!base.ok)return {ok:false,why:base.why};
    let a=null;if(assign){a={};for(const [k,v] of Object.entries(assign)){const key=/^h\d+$/.test(k)?(base.rows[+k.slice(1)]||{}).key:k;if(!key)return {ok:false,why:'Geçersiz toprak satırı'};a[key]=v;}}
    const q=a?settlementPreview(e,c,a):base;if(!q.ok)return {ok:false,why:q.why};
    return {ok:true,q,out:{ok:true,campaign:c,role:q.role,members:q.members.slice(),rows:settleRows(e,q.rows),shares:settleShares(q.shares),total:q.total,stamp:fnv(q.stamp)}};
  }
  function settleOut(e,o){const st=settlementState(o),ap=st.state==='approved'?settlementApplyQuote(e,o.id):null;
    return {id:o.id,campaign:o.campaign,role:o.role,proposer:o.proposer,created:o.created,expires:o.expires,rows:settleRows(e,o.rows),shares:settleShares(o.shares),total:o.total,
      members:o.members.slice(),state:st.state,why:String(st.why||o.why||'').slice(0,200),votes:o.votes.map(v=>({by:v.by,yes:!!v.yes,why:String(v.why||'').slice(0,120)})),
      ...(o.receipt?{receipt:{at:o.receipt.at,n:o.receipt.transfers.length}}:{}),...(ap?{apply:{ok:!!ap.ok,why:ap.ok?'':String(ap.why||'')}}:{})};}
  /* MP.7.2: ortak askerî koordinasyon paneli için yalnız bu oyuncunun bakışı: destek bağı olan AI müttefikler, aynı geçerli seferde
     olup olmadıkları (motorun jointContext'i) ve motorun kendi süzgeçli jointView(e) planları. Savaş defteri ve başkalarının planları gitmez. */
  function jointMpView(e){
    if(!e||e.dead||typeof jointBinding!=='function')return {allies:[],plans:[]};
    const fronts=(G.warLedger&&G.warLedger.fronts||[]).filter(f=>f.ended===null&&f.sides.includes(e.id)&&warLedgerPair(...f.sides));
    const allies=G.emps.filter(o=>o.id!==e.id&&o.ai&&!o.dead&&e.contact[o.id]&&jointBinding(e,o)).map(o=>({id:o.id,shared:fronts.some(f=>{const c=jointContext(f.campaign,f.roles[f.sides.indexOf(e.id)],e.id,f.sides.find(id=>id!==e.id));return !!(c&&c.members.includes(o.id));})?1:0}));
    const plans=G.jointOps&&G.jointOps.plans.some(p=>p.members.includes(e.id))?jointView(e):[];
    return {allies,plans};
  }
  function settleView(e){
    if(typeof settlementState!=='function')return {offers:[],drafts:[]};
    const latest=new Map();for(const o of G.settlements&&G.settlements.offers||[])if(o.members.includes(e.id))latest.set(o.campaign,o);   // arayüz gibi: sefer başına son teklif
    const offers=[...latest.values()].slice(-12).map(o=>settleOut(e,o));
    const camps=[...new Set((G.warLedger&&G.warLedger.fronts||[]).filter(f=>f.sides.includes(e.id)).map(f=>f.campaign))];
    const drafts=camps.filter(c=>{const o=offers.find(x=>x.campaign===c);return (!o||!['pending','approved','applied'].includes(o.state))&&settlementContext(e,c).ok;});
    return {offers,drafts};
  }
  /* katılımcıya özel sonuç bildirimi: uzak insana kendi listesinde, host'a host bildirimiyle (motor host'a yalnız AI gündemini ve
     uygulamayı söyler). İlk geçişte sessizce tohumlanır (kayıttan devam bildirim yağdırmaz). */
  const settleSeen=new Map();let settlePrimed=false;
  const SETTLE_TXT={approved:'oybirliğiyle onaylandı — bir ortak UYGULA ile devri yapar',rejected:'reddedildi',expired:'180 günlük süresi doldu',invalid:'koşullar değişti; teklif geçersiz',withdrawn:'öneren geri çekti'};
  function settleSweep(){
    if(typeof settlementState!=='function')return;
    for(const o of G.settlements&&G.settlements.offers||[]){const st=settlementState(o).state,prev=settleSeen.get(o.id);settleSeen.set(o.id,st);
      if(!settlePrimed||prev===st)continue;
      for(const id of o.members){const m=G.emps[id],rh=remoteHuman(m),host=id===hostEmpireId;if(!m||!rh&&!host)continue;
        let t=null;
        if(prev===undefined&&st==='pending'){if(id!==o.proposer)t='Ortak savaş paylaşımı önerildi (sefer '+o.campaign+') — Diplomasi merkezi › Ortak savaş paylaşımları; oyunu yalnız sen verirsin';}
        else if(st==='applied'){if(rh)t='Ortak savaş paylaşımı tamamlandı — '+(o.receipt?o.receipt.transfers.length:0)+' devir';}   // host'a motor söyler
        else if(SETTLE_TXT[st])t='Ortak savaş paylaşımı (sefer '+o.campaign+') '+SETTLE_TXT[st];
        if(!t)continue;if(rh)note(id,t,st==='applied'?'win':st==='pending'||st==='approved'?'dip':'war');else if(opts.hostNotify)opts.hostNotify(t,'dip');}}
    settlePrimed=true;
  }
  /* MP.7.3: konsey oylaması açılınca oy hakkı olan uzak insan üyeye bildirim (oyunu Konsey ekranından verir) */
  const cncSeen=new Map();
  function councilSweep(){
    const c=cncOpen();if(!c||!c.vote||c.vote.done)return;const tok=cncTok(c)+':'+(c.vote.opened||'');
    for(const [eid] of S.slots){const e=G.emps[eid];if(!remoteHuman(e)||e.dead||!c.members.includes(eid)||cncSilent(e)||c.vote.yes.includes(eid)||c.vote.no.includes(eid))continue;
      if(cncSeen.get(eid)===tok)continue;cncSeen.set(eid,tok);const R=RESOLUTIONS[c.vote.key];note(eid,'KONSEY OYLAMASI — '+(R?R.n:c.vote.key)+' · oyunu Konsey ekranından ver','sci');}
  }
  function publish(){guarded('dip',dipSweep);guarded('pol',()=>pure(polSweep));guarded('war',()=>pure(warSweep));guarded('settle',()=>pure(settleSweep));guarded('spy',()=>pure(spySweep));guarded('council',()=>pure(councilSweep));
    const rev=++S.worldRevision;ecScope(()=>{for(const p of S.players.values())publishTo(p,rev);});return rev;}
  /* MP-P0: nabız. Misafir "bağlantı açık ama dünya gelmiyor" durumunu kendi başına ayırt edemiyordu (hız iletileri ayrı yoldan gelir).
     Host birkaç saniyede bir her bağlı koltuğa yalnız sayaç gönderir: dünya revizyonu, o oyuncuya gönderilen son ayna revizyonu, tam gün,
     ortak hız ve yayın hatası var mı. Oyun verisi / başka oyuncu bilgisi içermez. Misafir bununla eksik aynayı (mrev > elindeki) ve
     host'un yayın hatasını (rev ilerliyor, mrev ilerlemiyor) kesin olarak görür ve TAM ayna ister. */
  function pulse(){guarded('guard',guardTick);let n=0;for(const p of S.players.values()){if(!p.conn||p.empireId===null||p.playerId==='host')continue;
      out(p.conn,{v:PROTOCOL,type:'pulse',rev:S.worldRevision,mrev:p.mirrorRev||0,day:Math.floor(G.day),spd:G.speed|0,perr:stats.publishErrors|0,...(p.mirrorFail?{mfail:1}:{})});n++;}return n;}

  /* ---------- komutlar: yalnız bu tablo ---------- */
  function locate(e,c){
    if(!int(c.sys,0,G.sys.length-1)||!int(c.planet,0,63))return {err:'bad-target'};
    const sys=G.sys[c.sys],pl=sys.planets.find(p=>p.i===c.planet);
    if(!pl||!pl.col)return {err:'bad-target'};
    if(pl.owner!==e.id)return {err:'not-owner'};
    return {sys,pl};
  }
  /* MP.6.1: başkasının ya da olmayan filo aynı kodu alır (filo kimliği yoklanamaz) */
  function ownFleet(e,c){const f=G.fleets.find(x=>x.id===c.fleet);return f&&f.e===e.id&&f.ships&&f.ships.length?{f}:{err:'not-owner'};}
  /* MP.6.2: hedef devlet — yaşıyor, kendisi değil, temaslı (temassız hedef "yok" ile aynı kodu alır) */
  function warTarget(e,c){const o=G.emps[c.target];return o&&o!==e&&!o.dead&&e.contact&&e.contact[o.id]?o:null;}
  function diploTarget(e,c){const o=warTarget(e,c);return o&&!o.wild?o:null;}
  /* LİMAN-HARİTA-SEÇİM.0: hediye kargosu maddesi; source/port verilmişse açık liman çifti (yoksa eski otomatik seçim) */
  function giftItem(c){return {t:'cargo',r:c.r,v:c.v,...(c.source!==undefined?{source:c.source,target:c.port,...(c.dim?{dim:true}:{})}:{}),...(c.por?{por:true}:{})};}
  /* MP.6.2 statüko teklifleri (oturum; Save8'e ve MP.4 paketine girmez): insan alıcı kendisi karar verir. Host'un devleti alıcıysa
     motorun tek oyunculu bildirimi (sqOffer) kullanılır, ama oyunu herkes için duraklatmaz (pause:false). */
  const SQ=[];
  function sqOffer(a,b){
    if(b.id===hostEmpireId&&typeof UI!=='undefined'&&UI.notify){UI.notify({kind:'sqOffer',data:a.id,ico:'🤝',cls:'sci',pause:false,title:'STATÜKO BARIŞI TEKLİFİ',sub:a.name+' sınırların donmasını öneriyor',key:'sq:'+a.id});return true;}
    if(SQ.some(q=>q.status==='pending'&&q.from===a.id&&q.to===b.id))return true;
    SQ.push({from:a.id,to:b.id,born:Math.floor(G.day),expires:Math.floor(G.day)+SQ_LIFE,status:'pending'});if(SQ.length>100)SQ.splice(0,SQ.length-100);
    dipNotify(b.id,'Statüko barışı teklifi — '+a.name,'sci');return true;}
  /* tek oyunculu mergeFleets: aynı sistemde, sevkiyatsız, aynı gruptan (savaş / sivil) kendi filoları */
  function mergeMates(e,f){const g=fleetGroup(f),k=typeof fleetFedKey==='function'?fleetFedKey:()=>'own';return G.fleets.filter(x=>x!==f&&x.e===e.id&&x.sys===f.sys&&x.ships.length&&!hasShipment(x)&&fleetGroup(x)===g&&k(x)===k(f));}
  /* ═══ MP.6.1 ortak oyun hızı ═══
     Tek yetkili kaynak host'un G.speed'idir. Bir oyuncunun hız komutu (ya da host'un kendi hız düğmesi, host.local) motorun
     hız işlevini çağırır ve herkese 'speed' iletisi gider. Host'un kendi iç duraklatmaları (pencere, arka plan, ağ)
     speedSync ile yayınlanır. Spam koruması: oyuncu başına en az SPEED_GAP ms ara, SPEED_WINDOW içinde en çok SPEED_BURST. */
  const SPEED_MAX=4,SPEED_GAP=700,SPEED_WINDOW=20000,SPEED_BURST=8,speedRate=new Map();let curActor=null,lastSpeed=null;
  const setSpeed=v=>{if(opts.setSpeed)opts.setSpeed(v);else G.speed=v;};
  /* MP.6.3: host sayfası akıllı duraklatma politikası verirse (opts.speedInfo → {want,reason}) ortak hız = son AÇIK seçim (want);
     uygulanan G.speed geçici nedenlerle (karar penceresi, arka plan, ağ) daha düşük olabilir. Politika yoksa MP.6.1 davranışı aynen. */
  const sharedSpeed=()=>{const i=opts.speedInfo&&opts.speedInfo();return i&&Number.isInteger(i.want)?i:{want:G.speed|0,reason:null};};
  let speedSeq=0;const nextSeq=()=>(speedSeq=Math.max(speedSeq+1,Date.now()));   // eski hız iletisi yenisini ezmesin (misafir küçük n'yi yok sayar)
  function speedExtra(){const i=sharedSpeed(),spd=G.speed|0;return i.want!==spd?{want:i.want,...(i.reason?{hold:i.reason}:{})}:{};}
  /* Hızı değiştirenin adı alıcının bakışından: kendi devleti ya da temaslı devletse devlet adı, değilse lobideki oyuncu adı
     (lobi adları herkese açıktır; temas kurulmamış devletin adı gitmez). Ad istemciden değil oturumdan gelir. */
  function speedWho(viewerEmp,byEmp,byPlayer){
    if(byEmp===null||byEmp===undefined)return null;const o=G.emps[byEmp],v=G.emps[viewerEmp];
    if(o&&(viewerEmp===byEmp||v&&v.contact&&v.contact[byEmp]))return String(o.name).slice(0,60);
    if(byPlayer==='host')return 'Host';   // host'un lobi adı devlet adıdır (CFG.name): temassız misafire gitmez
    const p=byPlayer&&S.players.get(byPlayer);return p?String(p.name).slice(0,24):'Bir oyuncu';}
  /* iç duraklatmada (auto) misafire ad gitmez; açık değişiklikte alıcının bakışından ad */
  function speedOut(byEmp,byPlayer,auto,reason){
    const spd=G.speed|0,x=speedExtra(),n=nextSeq();lastSpeed=spd;stats.speedChanges=(stats.speedChanges||0)+1;
    for(const p of S.players.values()){if(p.playerId==='host'){if(opts.onSpeed)opts.onSpeed({spd,who:speedWho(hostEmpireId,byEmp,byPlayer),auto:!!auto,self:byEmp===hostEmpireId&&!auto,reason:reason||null,host:1,n,...x});continue;}
      if(!p.conn)continue;out(p.conn,{v:PROTOCOL,type:'speed',spd,who:auto?null:speedWho(p.empireId,byEmp,byPlayer),auto:auto?1:0,self:byEmp===p.empireId&&!auto?1:0,...(reason?{reason}:{}),n,...x});}
  }
  /* host'un iç hız değişiklikleri (pencere açınca duraklatma, arka plan, ağ, kayıttan devam): değiştiyse yayınla */
  function speedSync(reason){if(lastSpeed===null){lastSpeed=G.speed|0;return false;}if((G.speed|0)===lastSpeed)return false;speedOut(hostEmpireId,'host',true,reason);return true;}
  const COMMANDS=table({
    build:{keys:['kind','sys','planet','key'],
      check:c=>typeof c.key==='string'&&/^[a-z_]{2,16}$/.test(c.key)&&has(BUILDINGS,c.key),
      why(e,{sys,pl},c){const B=BUILDINGS[c.key],col=pl.col;
        if(B.tech&&!e.techs[B.tech])return 'tech';
        if(B.deposit&&pl.strategic!==B.deposit)return {code:'access',detail:['Bu konumda gerekli stratejik yatak yok']};
        {const lock=B.deposit&&typeof strategicBuildingIssue==='function'?strategicBuildingIssue(e,pl,c.key):null;if(lock)return {code:'access',detail:[lock]};}
        if((col.b[c.key]||0)+colonyQueuedOf(col,c.key)>=B.max)return 'max';
        if(colonyUsed(col)+colonyQueued(col)>=colonySlots(col,e,pl))return 'slots';
        const r=missingStock(e,buildingCost(e,c.key));return r?(isStrategicResource(r)?{code:'access',detail:[RES[r].n+' yetersiz']}: 'resources'):null;},
      roots:(e,{pl})=>[e.res,pl.col],
      apply:(e,{sys,pl},c)=>queueBuilding(e,sys,pl,c.key)},
    focus:{keys:['kind','sys','planet','key'],
      check:c=>typeof c.key==='string'&&has(FOCUS,c.key),
      why(e,{pl},c){if((pl.col.fcd||0)>0)return 'cooldown';if(pl.col.f===c.key)return 'same';if(hasCivic(e,'oneparty')&&pl.col.fSet)return 'oneparty';return null;},
      roots:(e,{sys,pl})=>[pl.col,sys],
      apply:(e,{sys,pl},c)=>setFocus(e,sys,pl,c.key)},
    cancel:{keys:['kind','sys','planet','index'],
      check:c=>int(c.index,0,15),
      why:(e,{pl},c)=>pl.col.q&&pl.col.q[c.index]?null:'no-job',
      roots:(e,{pl})=>[e.res,pl.col],
      apply:(e,{sys,pl},c)=>cancelBuild(e,sys,pl,c.index)},
    /* MP.2 — filo hareketi: motorun orderMove'u (rota, sınır izni, kapı ağı, sevkiyat/keşif devri).
       İstemciden rota alınmaz; yol host'ta findPath/findPathAllowed ile kurulur. Başkasının ya da
       olmayan filo aynı kodu alır (filo kimliği yoklanamaz). Tek oyunculu "sendhere" ile aynı: f.ord temizlenir. */
    move:{keys:['kind','fleet','to'],
      check:c=>int(c.fleet,0,2147483647)&&int(c.to,0,G.sys.length-1),
      locate(e,c){const f=G.fleets.find(x=>x.id===c.fleet);if(!f||f.e!==e.id||!f.ships||!f.ships.length)return {err:'not-owner'};return {f};},
      why(e,{f},c){const from=f.mv?f.mv.to:f.sys;if(!(from>=0))return 'no-position';
        if(from===c.to&&!f.path.length)return 'same';
        const p=findPath(from,c.to,e,undefined,f);if(!p)return 'no-route';
        if(!pathAllowed(e,f,p,from)&&!findPathAllowed(e,f,from,c.to))return 'passage';return null;},
      roots:(e,{f})=>[f,...(G.construction?[G.construction]:[])],
      apply:(e,{f},c)=>{const ok=orderMove(f,c.to,false);if(ok)f.ord=null;return ok;}},
    /* MP.2 — araştırma hedefi: motorun researchTarget'ı (erişim koşulu, ön koşul rotası, plan, dal ataması). */
    research:{keys:['kind','tech','action','position'],
      check:c=>typeof c.tech==='string'&&/^[a-z0-9_]{1,32}$/.test(c.tech)&&researchValidTech(c.tech)&&
        (c.action===undefined||c.action==='toggle'||(c.action==='move'&&int(c.position,0,63)))&&(c.action==='move'||c.position===undefined),
      locate:()=>({}),
      why(e,at,c){if(e.techs[c.tech])return 'done';const tg=(e.research&&e.research.targets)||[],i=tg.indexOf(c.tech),act=c.action||'toggle';   // salt okuma
        if(act==='move'&&(i<0||c.position>=tg.length))return 'bad-position';
        if(act==='toggle'&&i>=0)return null;                         // hedeften çıkarmak her zaman serbest
        if(!researchAccess(e,c.tech).ok)return 'access';if(!researchRoute(e,c.tech).ok)return 'route';return null;},
      roots:e=>[e.research||{},e.rq,e.rp],
      apply:(e,at,c)=>researchTarget(e,c.tech,c.action||'toggle',c.position).ok},
    researchMode:{keys:['kind','mode'],
      check:c=>['manual','semi','auto'].includes(c.mode),
      locate:()=>({}),
      why:(e,at,c)=>researchMode(e)===c.mode?'same':null,
      roots:e=>[e.research||{},e.rq,e.rp],
      apply:(e,at,c)=>setResearchMode(e,c.mode)},
    /* ═══ MP.6.1 — gerçek STARS filo/koloni düğmelerinin host tarafı. Her komut tek oyunculu düğmenin çağırdığı motor
       işlevini (queueShip, queueDemolish, splitType, newFleet, cancelExploration, shipmentAction, doColonize, claimColony,
       orderMove) ya da aynı satırları, YALNIZ komutu verenin kendi devleti için yürütür. Kimlik bağlantıdan gelir. */
    ship:{say:'actor',keys:['kind','sys','key'],
      check:c=>int(c.sys,0,G.sys.length-1)&&typeof c.key==='string'&&/^[a-z_]{2,16}$/.test(c.key)&&has(SHIPS,c.key),
      locate(e,c){const sys=G.sys[c.sys];return shipyardOwner(sys)===e.id?{sys}:{err:'not-owner'};},
      why(e,{sys},c){const a=shipBuildAccess(e,c.key);if(!a.ok)return {code:'access',detail:[String(a.why||'').slice(0,160)]};
        if(!hasYard(sys))return 'no-yard';if(sys.yardLock&&sys.yardLock>(G.memAge||0))return 'yard-locked';
        const r=missingStock(e,shipCost(e,c.key));return r?(isStrategicResource(r)?{code:'access',detail:[RES[r].n+' yetersiz']}: 'resources'):null;},
      roots:(e,{sys})=>[e.res,sys],
      apply:(e,{sys},c)=>queueShip(e,sys,c.key)},
    demolish:{say:'actor',keys:['kind','sys','planet','key'],
      check:c=>typeof c.key==='string'&&/^[a-z_]{2,16}$/.test(c.key)&&has(BUILDINGS,c.key),
      why(e,{pl},c){const col=pl.col,n=(col.b[c.key]||0)-(col.q||[]).filter(w=>w.dem&&w.key===c.key).length;return n<=0||c.key==='santral'&&n<=1?'none':null;},
      roots:(e,{pl})=>[pl.col],
      apply:(e,{sys,pl},c)=>queueDemolish(e,sys,pl,c.key)},
    stop:{say:'actor',keys:['kind','fleet'],check:c=>int(c.fleet,0,2147483647),locate:ownFleet,why:()=>null,
      roots:(e,{f})=>[f,...(G.construction?[G.construction]:[])],
      apply(e,{f}){cancelExploration(f);if(hasShipment(f)){if(!shipmentAction(e,f,'cancel').ok)return false;}else f.path=[];f.ord=null;pauseFleetDefense(f);return true;}},
    fleetDefense:{keys:['kind','fleet','targets','action'],
      check:c=>int(c.fleet,0,2147483647)&&['start','pause','cancel'].includes(c.action)&&Array.isArray(c.targets)&&
        c.targets.length<=DEFENSE_TARGET_LIMIT&&c.targets.every(id=>int(id,0,G.sys.length-1)),locate:ownFleet,
      why:()=>null,roots:(e,{f})=>[f],apply:(e,{f},c)=>setFleetDefense(e,f,c.targets,c.action)},
    stance:{say:'actor',keys:['kind','fleet'],check:c=>int(c.fleet,0,2147483647),locate:ownFleet,why:()=>null,roots:(e,{f})=>[f],
      apply(e,{f}){f.stance=f.stance==='agresif'?'savunma':'agresif';return true;}},
    merge:{say:'actor',keys:['kind','fleet'],check:c=>int(c.fleet,0,2147483647),locate:ownFleet,
      why(e,{f}){if(f.sys<0)return 'no-position';if(hasShipment(f))return 'shipment';return mergeMates(e,f).length?null:'none';},
      roots:(e,{f})=>[f],
      apply(e,{f}){return mergeFleetInto(e,f,mergeMates(e,f));}},
    split:{say:'actor',keys:['kind','fleet'],check:c=>int(c.fleet,0,2147483647),locate:ownFleet,
      why:(e,{f})=>f.sys<0?'no-position':f.ships.length<2?'too-small':null,roots:(e,{f})=>[f],
      apply(e,{f}){const half=f.ships.splice(0,Math.floor(f.ships.length/2)),nf=newFleet(e,f.sys,half.map(s=>({c:s.c})));if(typeof fleetFederalCopy==='function')fleetFederalCopy(f,nf);half.forEach((s,i)=>nf.ships[i].h=s.h);return true;}},
    splitType:{say:'actor',keys:['kind','fleet','cls','all'],check:c=>int(c.fleet,0,2147483647)&&typeof c.cls==='string'&&has(SHIPS,c.cls)&&typeof c.all==='boolean',locate:ownFleet,
      why:(e,{f},c)=>f.sys<0?'no-position':f.ships.some(s=>s.c===c.cls)?null:'none',roots:(e,{f})=>[f],
      apply:(e,{f},c)=>!!splitType(e,f,c.cls,c.all?f.ships.filter(s=>s.c===c.cls).length:1)},
    /* otomatik keşif: tek oyunculu 'autoex' / 'autoAll' satırları (bilim gemisi) */
    explore:{say:'actor',keys:['kind','fleet'],check:c=>int(c.fleet,0,2147483647),locate:ownFleet,why:(e,{f})=>fleetHasRole(f,'bilim')?null:'role',roots:(e,{f})=>[f],
      apply(e,{f}){delete f.explore;f.auto=!f.auto;if(!f.auto){f.path=[];delete f.stalled;delete f._stallSaid;}return true;}},
    exploreAll:{say:'actor',keys:['kind'],check:()=>true,locate:()=>({}),why:e=>G.fleets.some(f=>f.e===e.id&&fleetHasRole(f,'bilim'))?null:'none',roots:()=>[],
      apply(e){const sci=G.fleets.filter(f=>f.e===e.id&&fleetHasRole(f,'bilim')),allOn=sci.every(f=>f.auto);
        for(const f of sci){delete f.explore;f.auto=!allOn;if(allOn){f.path=[];delete f.stalled;delete f._stallSaid;if(f.ord&&f.ord.t!=='kol')f.ord=null;}}return true;}},
    /* kolonileştir: tek oyunculu doColonizeOrder (seçili / oradaki / en yakın koloni gemisi; hedef kilidi; tek gemi harcanır) */
    colonize:{say:'actor',keys:['kind','sys','planet','fleet'],check:c=>int(c.sys,0,G.sys.length-1)&&int(c.planet,0,63)&&(c.fleet===undefined||int(c.fleet,0,2147483647)),
      locate(e,c){const sys=G.sys[c.sys],pl=sys.planets.find(p=>p.i===c.planet);if(!pl)return {err:'bad-target'};
        const pool=G.fleets.filter(f=>f.e===e.id&&f.ships.length&&fleetHasRole(f,'koloni'));let f=c.fleet!==undefined?pool.find(x=>x.id===c.fleet)||null:null;
        if(!f)f=pool.find(x=>x.sys===sys.id)||null;
        if(!f&&pool.length)f=pool.slice().sort((a,b)=>dist(a.sys>=0?G.sys[a.sys]:{x:a.x,y:a.y},sys)-dist(b.sys>=0?G.sys[b.sys]:{x:b.x,y:b.y},sys))[0];
        return f?{sys,pl,f}:{err:'no-colony-ship'};},
      why(e,{sys,pl,f}){if(f.sys===sys.id)return canColonize(e,sys,pl)?null:'cannot';if(colonyClaimedBy(pl,f.id))return 'claimed';
        const from=f.mv?f.mv.to:f.sys;return from>=0&&findPath(from,sys.id,e,undefined,f)?null:'no-route';},
      roots:(e,{sys,pl,f})=>[f,pl,sys,e],
      apply(e,{sys,pl,f}){
        if(f.sys===sys.id){doColonize(e,sys,pl);const k=f.ships.findIndex(s=>s.c==='kol');if(k>=0){if(f.ships.length===1)fleetLost(f,'colonization');f.ships.splice(k,1);}if(!f.ships.length)G.fleets=G.fleets.filter(x=>x!==f);return true;}
        claimColony(f,sys,pl.i);if(!orderMove(f,sys.id))return false;f.ord={t:'kol',s:sys.id,p:pl.i};return true;}},
    /* MP.6.1 — ortak oyun hızı: tek yetkili host. Değişiklik herkese yayınlanır (speedOut); aynı hız 'same' (bildirim yok). */
    speed:{keys:['kind','value'],check:c=>int(c.value,0,SPEED_MAX),locate:()=>({}),
      why(e,at,c){if(sharedSpeed().want===c.value&&!sharedSpeed().reason)return 'same';const t=now(),a=(speedRate.get(e.id)||[]).filter(x=>t-x<SPEED_WINDOW);
        if(a.length>=SPEED_BURST||a.length&&t-a[a.length-1]<SPEED_GAP)return 'rate-limited';return null;},
      roots:()=>[],
      apply(e,at,c){const t=now();speedRate.set(e.id,[...(speedRate.get(e.id)||[]).filter(x=>t-x<SPEED_WINDOW),t]);setSpeed(c.value);speedOut(e.id,curActor,false);return true;}},
    /* ═══ MP.6.2 — savaş ve ikili siyaset. Yeni motor yok: tek oyunculu son onayın (warFinalConfirm) zinciri —
       warDeclarationPreview → warDeclarationAccess → declareWar → setWarGoal — yalnız komutu verenin devleti için.
       Önizleme (warQuote) motorun kendi bilgisini kullanır: yalnız ilan edenin temaslı olduğu devletler, bilinen federasyon
       bağları, istihbarat ≥3. Konsey yasağında motor yalnız devlet 0'a "bilerek çiğne" yolunu açıyor, diğerlerine AI zarı
       (rnd < .75 → vazgeç) atıyor: insan için devlet 0 dalı aynen uygulanır (ceza + savaş), AI zarı ve RNG çekimi yok. */
    warQuote:{keys:['kind','target','goal','targets','vtype','war'],ro:true,check:c=>int(c.target,0,63)&&typeof c.goal==='string'&&has(WAR_GOALS,c.goal)&&warGoalArgs(c),locate:(e,c)=>{const o=warTarget(e,c);return o?{o}:{err:'no-target'};},
      why:(e,at,c)=>warTarget(e,c)?null:'no-target',roots:()=>[],
      apply:(e,at,c)=>({ok:true,extra:warDeclarationPreview(e,G.emps[c.target],c.goal,warGoalOpts(c))})},
    war:{keys:['kind','target','goal','targets','vtype','war','stamp'],check:c=>int(c.target,0,63)&&typeof c.goal==='string'&&has(WAR_GOALS,c.goal)&&warGoalArgs(c)&&warRosterFieldValid(c.stamp),/* BETA-WAR-GOALS.0: +hedef seçenekleri (eski anahtarlar protokolde kabul; gerçek arayüz yalnız iki hedef sunar) */locate:(e,c)=>{const o=warTarget(e,c);return o?{o}:{err:'no-target'};},
      why(e,at,c){const o=warTarget(e,c);if(!o)return 'no-target';const p=warDeclarationPreview(e,o,c.goal,warGoalOpts(c));if(!p.ok)return {code:'war',detail:p.blockers.slice(0,4).map(String)};
        return (c.stamp!==undefined||c.targets?.length>WAR_FETIH_MAX)&&p.stamp!==c.stamp?{code:'war',detail:['Koşullar değişti. Güncel savaş önizlemesini yeniden onayla.']}:null;},
      roots:()=>[],
      apply(e,at,c){const o=G.emps[c.target];if(!warDeclarationAccess(e,o).ok)return false;
        const council=typeof councilBlocksWar==='function'&&councilBlocksWar(e,o),cb0=council?councilBlocksWar:null;
        const own=(m,cl)=>{if(remoteHuman(e))note(e.id,m,cl);};   // ilan edene özel iletiler; motorun kamu iletileri (gerekçesiz savaş…) host günlüğüne motorun yazdığı gibi
        const open=()=>{
          if(council){councilPunish(e);councilBlocksWar=()=>false;}
          try{return declareWar(e,o);}finally{if(council)councilBlocksWar=cb0;}
        };
        const opts=warGoalOpts(c),custom=c.goal==='fetih'&&opts?.targets;
        const ok=custom?warDeclareFetih(e,o,opts,warDeclarationPreview(e,o,c.goal,opts),open):open();
        if(!ok)return false;
        if(council)own('KONSEY YASAĞI: '+o.name+' korunuyor. Konsey cezası uygulandı.','war');
        if(custom||setWarGoal(e,o,c.goal,opts))own('Savaş hedefi: '+WAR_GOALS[c.goal].n,'war');
        return {ok:true,extra:{front:warLedgerFind(e.id,o.id)?.id||0}};}},
    /* ittifakı sonlandır (canEndAlliance / endAlliance), ticaret anlaşmasını feshet (tek oyunculu unpactYes satırları),
       ambargo (setEmbargo), hediye (tek oyunculu giftDo satırları) */
    endAlliance:{say:'actor',keys:['kind','target'],check:c=>int(c.target,0,63),locate:(e,c)=>{const o=diploTarget(e,c);return o?{o}:{err:'no-target'};},
      why(e,at,c){const o=diploTarget(e,c);if(!o)return 'no-target';const g=canEndAlliance(e,o);return g.ok?null:{code:'diplo',detail:[String(g.why||'').slice(0,200)]};},
      roots:()=>[],apply:(e,at,c)=>endAlliance(e,G.emps[c.target])},
    unpact:{say:'actor',keys:['kind','target'],check:c=>int(c.target,0,63),locate:(e,c)=>{const o=diploTarget(e,c);return o?{o}:{err:'no-target'};},
      why(e,at,c){const o=diploTarget(e,c);if(!o)return 'no-target';return e.pact&&e.pact[o.id]?null:'no-pact';},
      roots:(e,{o})=>[e.pact,e.rel,o.pact],
      apply(e,at,c){const o=G.emps[c.target];breakPact(e,o);e.rel[o.id]=clamp(e.rel[o.id]-10,-100,100);say('Ticaret anlaşması feshedildi');return true;}},
    cargoPreview:{ro:true,keys:['kind','target','source','port','volA','volB','every','por'],check:c=>porOk(c)&&int(c.target,0,63)&&int(c.source,0,4095)&&int(c.port,0,4095)&&
      (c.volA===undefined&&c.volB===undefined&&c.every===undefined||Commerce.previewVolumes(c.volA,c.volB)&&Commerce.previewInterval(c.every??30)),
      locate:()=>({}),why:(e,at,c)=>diploTarget(e,c)?null:'no-target',roots:()=>[],
      apply:(e,at,c)=>({ok:true,extra:pure(()=>Commerce.preview(e,G.emps[c.target],c.source,c.port,c.volA,c.volB,c.every,c.por))})},
    cancelCargo:{say:'actor',keys:['kind','id'],check:c=>int(c.id,1,2147483647),locate:()=>({}),
      why:(e,at,c)=>Commerce.state().contracts.some(k=>k.id===c.id&&[k.a,k.b].includes(e.id)&&!Commerce.closed(k))?null:'no-contract',
      roots:()=>[],apply:(e,at,c)=>Commerce.cancel(c.id,e)},
    /* KÜLTÜR-V3-BOYUTSAL.3 D: kendi bacağının portal tercihi; karşı tarafın seçimi değişmez */
    cargoPortal:{say:'actor',keys:['kind','id','on'],check:c=>int(c.id,1,2147483647)&&int(c.on,0,1),locate:()=>({}),
      why:(e,at,c)=>{const no=Commerce.portalIssue(c.id,e,c.on===1);return no?{code:'engine',detail:[no]}:null;},
      roots:()=>[],apply:(e,at,c)=>Commerce.setPortal(c.id,e,c.on===1)},
    revokePortTransit:{say:'actor',keys:['kind','target'],check:c=>int(c.target,0,63),
      locate:(e,c)=>diploTarget(e,c)?{o:G.emps[c.target]}:{err:'no-target'},
      why:(e,{o})=>e.portTransit?.[o.id]>G.day?null:'no-permission',roots:e=>[e.portTransit],
      apply:(e,{o})=>revokePortTransit(e,o)},
    /* TİCARET-SON-EKSİKLER.0: çok taraflı transit onayı. Karar veren devlet her zaman oturum koltuğunun devletidir (istemci kimliği
       gönderemez); talep kimliği yalnız taraf olunan kayıtta geçerlidir. Tekrar edilen cid sonuç önbelleğinden döner; aynı devletin
       ikinci oyu motorda reddedilir (oy 'pending' değil). Uygulama motorun transitVote / transitCommit yolundadır (tek işlem). */
    /* KÜLTÜR-V3-BOYUTSAL.1 (BB2): kendi limanından boyutsal sevkiyat önizlemesi; mesafe, süre, bedel, kapasite ve olağan hat kıyası host hesabı */
    hdQuote:{ro:true,keys:['kind','target','source','port','r','v'],check:c=>int(c.target,0,63)&&int(c.source,0,4095)&&int(c.port,0,4095)&&c.source!==c.port&&Commerce.cargoResource(c.r)&&int(c.v,1,isStrategicResource(c.r)?12:1000),
      locate:(e,c)=>{const o=diploTarget(e,c);return o?{o}:{err:'no-target'};},why:(e,{o},c)=>!cultureHas(e,'BB2')||!Commerce.port(e,c.source)||!Commerce.knownTerminals(e,o).includes(c.port)?'no-target':null,roots:()=>[],
      apply:(e,{o},c)=>({ok:true,extra:pure(()=>cultureHdView(e,o,c.source,c.port,c.r,c.v))})},
    transitVote:{say:'actor',keys:['kind','id','yes'],check:c=>int(c.id,1,2147483647)&&typeof c.yes==='boolean',locate:()=>({}),
      why(e,at,c){const t=Commerce.transitGet(c.id);if(!t||!(t.by===e.id||Commerce.transitParties(t).includes(e.id)))return 'no-transit';
        if(t.st!=='pending')return {code:'transit',detail:['Talep sonuçlandı: '+Commerce.transitStates[t.st]]};
        return t.votes[e.id]==='pending'?null:{code:'transit',detail:[t.votes[e.id]?'Bu talepte kararın zaten kayıtlı':'Bu talepte karar yetkin yok']};},
      roots:()=>[],apply:(e,at,c)=>{const r=Commerce.transitVote(e,c.id,c.yes);return r.ok?{ok:true,extra:{st:r.st}}:r;}},
    transitCancel:{say:'actor',keys:['kind','id'],check:c=>int(c.id,1,2147483647),locate:()=>({}),
      why:(e,at,c)=>{const t=Commerce.transitGet(c.id);return t&&t.by===e.id&&t.st==='pending'?null:'no-transit';},
      roots:()=>[],apply:(e,at,c)=>{const r=Commerce.transitCancel(e,c.id);return r.ok?{ok:true,extra:{st:r.st}}:r;}},
    transitAsk:{say:'actor',keys:['kind','target','source','port','term','volA','volB','every','stamp'],check:c=>int(c.target,0,63)&&int(c.source,0,4095)&&int(c.port,0,4095)&&
      (c.term===undefined&&c.volA===undefined&&c.volB===undefined&&c.every===undefined&&c.stamp===undefined||
       portTransitTerm(c.term)&&Commerce.previewVolumes(c.volA,c.volB)&&Commerce.previewInterval(c.every??30)&&typeof c.stamp==='string'&&c.stamp.length<=4096),
      locate:(e,c)=>diploTarget(e,c)?{o:G.emps[c.target]}:{err:'no-target'},why:()=>null,
      roots:()=>[],apply:(e,{o},c)=>{const r=Commerce.transitAsk(e,o,c.source,c.port,c.term===undefined?undefined:c);return r.ok?{ok:true,extra:{id:r.id,st:r.st}}:r;}},
    transitRenewBatch:{say:'actor',keys:['kind','owners','term'],check:c=>portTransitTerm(c.term)&&Array.isArray(c.owners)&&c.owners.length>=1&&c.owners.length<=16&&
      new Set(c.owners).size===c.owners.length&&c.owners.every(id=>int(id,0,63)),locate:()=>({}),why:()=>null,roots:()=>[],
      apply:(e,at,c)=>{const r=Commerce.renewPermits(e,c.owners,c.term);return r.ok?{ok:true,extra:{results:r.results}}:r;}},
    embargo:{say:'actor',keys:['kind','target','on'],check:c=>int(c.target,0,63)&&typeof c.on==='boolean',locate:(e,c)=>{const o=diploTarget(e,c);return o?{o}:{err:'no-target'};},
      why(e,at,c){const o=diploTarget(e,c);if(!o)return 'no-target';return !!(e.embargo&&e.embargo[o.id])===c.on?'same':null;},
      roots:()=>[],
      apply(e,at,c){if(!setEmbargo(e,G.emps[c.target],c.on,c.on?'kararın':undefined))return false;G.emps.forEach(z=>{if(!z.dead)recalcMods(z);});return true;}},
    gift:{say:'actor',keys:['kind','target','r','v','source','port','dim','por'],check:c=>int(c.target,0,63)&&porOk(c)&&(c.dim===undefined||c.dim===true&&c.source!==undefined)&&Commerce.cargoResource(c.r)&&int(c.v,1,isStrategicResource(c.r)?12:1000)&&(c.source===undefined&&c.port===undefined||int(c.source,0,100000)&&int(c.port,0,100000)&&c.source!==c.port),locate:(e,c)=>{const o=diploTarget(e,c);return o?{o}:{err:'no-target'};},
      /* P59-BORSA-İLAN.0 R1: hediye tek yönlü fiziksel kargo (Commerce; ilişki varışta), anlık aktarım yok */
      why(e,at,c){const o=diploTarget(e,c);if(!o)return 'no-target';if((e.res[c.r]||0)<c.v)return 'resources';const q=dealQuote({from:e.id,to:o.id,give:[giftItem(c)],want:[]});return q.ok?null:{code:'rules',detail:[String(q.reasons[0]||'route')]};},
      roots:()=>[],
      apply(e,at,c){const o=G.emps[c.target],ok=Commerce.sendGift(e,o,c.r,c.v,c.source!==undefined?{source:c.source,target:c.port,dim:c.dim}:undefined,c.por).ok;if(!ok)return false;
        say('🎁 '+c.v+' '+RES[c.r].n+' hediye kargosu yola çıkacak · ilişki varışta','win');
        if(remoteHuman(o))note(o.id,'Hediye kargosu — '+e.name+': '+c.v+' '+RES[c.r].n+' (varışta)','win');return true;}},
    /* statüko barışı: AI hedefe tek oyunculu 'statuko' gibi doğrudan (canStatusQuo kapısı); İNSAN hedefe teklif olur ve
       kararı o insan verir (statusQuoReply). AI'nın uzak insana teklifi de buraya düşer (installGuards). */
    statusQuo:{say:'actor',keys:['kind','target'],check:c=>int(c.target,0,63),locate:(e,c)=>{const o=diploTarget(e,c);return o?{o}:{err:'no-target'};},
      why(e,at,c){const o=diploTarget(e,c);if(!o)return 'no-target';if(!e.war[o.id])return 'no-war';
        if(isHumanActor(o)&&o.id!==e.id){return SQ.some(q=>q.status==='pending'&&q.from===e.id&&q.to===o.id)?'duplicate':null;}
        const g=canStatusQuo(e,o);return g.ok?null:{code:'diplo',detail:[String(g.why||'').slice(0,200)]};},
      roots:()=>[],
      apply(e,at,c){const o=G.emps[c.target];if(isHumanActor(o))return sqOffer(e,o);const r=statusQuoPeace(e,o);return r&&r.ok?true:{ok:false,why:(r&&r.why)||'Barış uygulanamadı'};}},
    statusQuoReply:{say:'actor',keys:['kind','from','accept'],check:c=>int(c.from,0,63)&&typeof c.accept==='boolean',locate(e,c){const q=SQ.find(x=>x.status==='pending'&&x.from===c.from&&x.to===e.id);return q?{q}:{err:'no-offer'};},
      why(e,{q},c){if(G.day>=q.expires)return 'expired';const o=G.emps[q.from];if(!o||o.dead||!e.war[o.id])return 'closed';if(!c.accept)return null;const g=canStatusQuo(e,o);return g.ok?null:{code:'diplo',detail:[String(g.why||'').slice(0,200)]};},
      roots:()=>[],
      apply(e,{q},c){const o=G.emps[q.from];if(!c.accept){q.status='rejected';dipNotify(o.id,'Statüko teklifi reddedildi — '+e.name,'war');return true;}
        const r=statusQuoPeace(e,o);if(!(r&&r.ok))return {ok:false,why:(r&&r.why)||'Barış uygulanamadı'};q.status='accepted';dipNotify(o.id,'Statüko barışı imzalandı — '+e.name,'win');return true;}},
    /* ═══ MP.3 — diplomasi. Yeni motor yok: dealQuote / executeDeal / aiRespond. Teklif kaydı Save8 dışında,
       oturumdadır (dipView yalnız taraflara gönderir). Taraf olmayan teklif kimliği "yok" ile aynı kodu alır. */
    warPrepare:{keys:['kind','target','goal','targets','vtype','war'],check:c=>int(c.target,0,63)&&typeof c.goal==='string'&&has(WAR_GOALS,c.goal)&&coalOptsOk(c),locate:()=>({}),why:()=>null,roots:()=>[],apply(e,at,c){const r=warPrepareCreate(e,c.target,c.goal,coalOptsOf(c));return r.ok?{ok:true,extra:{id:r.id}}:r;}},
    warLaunch:{keys:['kind','id','stamp','mode'],check:c=>int(c.id,1,2147483647)&&typeof c.stamp==='string'&&c.stamp.length<=20000&&(c.mode===undefined||c.mode==='partial'),locate:()=>({}),why:()=>null,roots:()=>[],apply(e,at,c){const r=warPrepareLaunch(e,c.id,c.stamp,c.mode==='partial'?'partial':null);if(r.ok)coalCloseOffers(c.id,'Savaş ilan edildi; ilan öncesi teklif kapandı');return r.ok?{ok:true,extra:{front:r.front}}:r;}},
    /* ═══ WAR-COALITION.0 — savaş ilanında koalisyon. Host: motorun warCoalitionCommand'ı (aynı hazırlık kaydı). İnsan alıcıya davet MP teklif
       deposundan (dipSend) gider ve gerçek gelen kutusu kartı olur; kabulü executeDeal → warPrepareAccept. Görünüm yalnız hazırlığın sahibine. */
    warCoalition:{ro:true,keys:['kind','target','goal','targets','vtype','war'],check:c=>int(c.target,0,63)&&(c.goal===undefined||WAR_GOAL_MAIN.includes(c.goal))&&coalOptsOk(c),locate:()=>({}),
      why:(e,at,c)=>{const t=G.emps[c.target];return !t||t===e||!e.contact[t.id]?'no-target':null;},roots:()=>[],apply(e,at,c){return pure(()=>warCoalitionCommand(e,{...c,kind:'warCoalition'}));}},
    warInvite:{keys:['kind','target','goal','targets','vtype','war','list','pack'],check:c=>int(c.target,0,63)&&WAR_GOAL_MAIN.includes(c.goal)&&coalOptsOk(c)&&(c.list===undefined||c.pack===undefined)&&coalListOk(coalListOf(c)),locate:()=>({}),
      why:(e,at,c)=>{const t=G.emps[c.target];return !t||t===e||!e.contact[t.id]?'no-target':null;},roots:()=>[],
      apply(e,at,c0){const {pack,...rest}=c0,c={...rest,list:coalListOf(c0)};return warCoalitionCommand(e,c,{human:(m,o0)=>{const o=warTermsPublic(o0);if(D.offers.filter(r=>r.status==='pending'&&r.from===e.id).length>=DIP_PENDING_OUT)return {ok:false,why:'Bekleyen teklif sınırı'};const r=dipSend(e,m,dipItems(o.give),dipItems(o.want),null);return r&&r.ok?{ok:true,offer:r.extra&&r.extra.offer}:{ok:false,why:'Teklif gönderilemedi'};}});}},
    /* KÜLTÜR-V3-BOYUTSAL.3 A: süren cepheye toplu destek — tek salt okuma + tek komut; her aday mevcut 'offer' denetiminden ve dipSend'den geçer */
    warFrontSupport:{ro:true,keys:['kind','front'],check:c=>int(c.front,1,2147483647),locate:()=>({}),
      why:(e,at,c)=>!warCenterIndex(e).some(f=>f.id===c.front&&f.mine&&f.ended===null)?'no-target':null,roots:()=>[],
      apply:(e,at,c)=>({ok:true,extra:{rows:pure(()=>warFrontSupportRows(e,c.front))}})},
    warSupportInvite:{keys:['kind','front','target','give','members','nap'],
      check:c=>{const ids=l=>Array.isArray(l)&&l.length<=64&&l.every(x=>int(x,0,63))&&new Set(l).size===l.length;return int(c.front,1,2147483647)&&int(c.target,0,63)&&coalTermsOk(c.give)&&ids(c.members)&&c.members.length>0&&ids(c.nap)&&c.nap.every(x=>c.members.includes(x));},
      locate:()=>({}),why:()=>null,roots:()=>[],
      apply(e,at,c){const pledged={};for(const o of D.offers)if(o.status==='pending'&&o.from===e.id)for(const i of o.give)if(i.t==='res')pledged[i.r]=(pledged[i.r]||0)+i.v;
        const r=warSupportInviteAll(e,{...c,pledged},(m,give,want)=>{const o={kind:'offer',to:m.id,give,want},w=dipCheck(o)?COMMANDS.offer.why(e,{},o):'bad-params';
          if(w)return {ok:false,why:(w.detail&&w.detail.join(' · '))||(w==='too-many'?'Bekleyen teklif sınırı':w==='duplicate'?'Aynı teklif zaten bekliyor':'Teklif gönderilemedi')};
          const s=dipSend(e,m,dipItems(give),dipItems(want),null);return s&&s.ok?{ok:true,offer:s.extra.offer,...(s.extra.ai?{ai:s.extra.ai,why:String(D.offers.find(x=>x.id===s.extra.offer)?.why||'').slice(0,200)}:{})}:{ok:false,why:'Teklif gönderilemedi'};});
        return r.ok?{ok:true,extra:{results:r.results}}:r;}},
    warInviteReply:{keys:['kind','id','member','action'],check:c=>int(c.id,1,2147483647)&&int(c.member,0,63)&&['accept','reject'].includes(c.action),locate:()=>({}),why:()=>null,roots:()=>[],apply:(e,at,c)=>warCoalitionCommand(e,c)},
    warInviteFederation:{keys:['kind','fid','front','target','goal','targets','vtype','war'],check:c=>int(c.fid,0,2147483647)&&
      (c.front!==undefined?int(c.front,1,2147483647)&&c.target===undefined&&c.goal===undefined&&c.targets===undefined&&c.vtype===undefined&&c.war===undefined:int(c.target,0,63)&&WAR_GOAL_MAIN.includes(c.goal)&&coalOptsOk(c)),
      locate:()=>({}),why:()=>null,roots:()=>[],apply:(e,at,c)=>warCoalitionCommand(e,c)},
    warCenterFedList:{ro:true,keys:['kind','front'],check:c=>int(c.front,1,2147483647),locate:()=>({}),
      why:(e,at,c)=>!warCenterIndex(e).some(f=>f.id===c.front&&f.mine&&f.ended===null)?'no-target':null,roots:()=>[],
      apply:(e,at,c)=>({ok:true,extra:{rows:pure(()=>fedExternalWarRows(e,{front:c.front}))}})},
    /* MP-FIELD-FIX.0: müzakere masası "Savaşa Destek İste" — karşı tarafın katılabileceği belirli savaşlar (motorun warSupportOptions'ı; aynı warSupportGate) */
    /* MP-TECHLUX.0: müzakere masası "İstiyorum" listesi — karşı tarafın teknoloji ve lüks malları yalnız İZLENİYOR (≥2) istihbaratla (tek oyunculu
       masa kuralı); altında liste DÖNMEZ (gizli ağaç / varlık sızmaz). Teknoloji satırı isteyenin kendi erişim koşulunu da söyler. */
    dealAssets:{ro:true,keys:['kind','to'],check:c=>int(c.to,0,63),locate:()=>({}),why:(e,at,c)=>{const o=G.emps[c.to];return !o||o===e||o.dead||!e.contact[o.id]?'no-target':null;},roots:()=>[],
      apply(e,at,c){const o=G.emps[c.to];if(intelOf(e,o.id)<2)return {ok:true,extra:{intel:false,why:'İZLENİYOR istihbaratı gerekir'}};
        return {ok:true,extra:{intel:true,tech:Object.keys(o.techs||{}).filter(t=>TECHS[t]&&!(e.techs&&e.techs[t])).map(t=>{const ra=researchAccess(e,t);return {id:t,n:String(TECHS[t].n),ok:!!ra.ok,why:ra.ok?'':String(ra.why).slice(0,160)};}),
          lux:Object.keys(o.luxOwn||{}).filter(k=>LUXURY[k]).map(k=>({k,n:String(LUXURY[k].n),ico:String(LUXURY[k].ico||'')}))}};}},
    /* MP-DIPLO5 NF-6: Barıştırma seçimi — `side:'give'` isteyenin kendi savaşları, `'want'` karşı tarafın İSTEYENİN BİLDİĞİ savaşları (knownWarPairs) */
    peaceWithList:{ro:true,keys:['kind','to','side'],check:c=>int(c.to,0,63)&&['give','want'].includes(c.side),locate:()=>({}),why:(e,at,c)=>{const o=G.emps[c.to];return !o||o===e||!e.contact[o.id]?'no-target':null;},roots:()=>[],
      apply(e,at,c){const o=G.emps[c.to],giver=c.side==='give'?e:o,other=c.side==='give'?o:e;return {ok:true,extra:{rows:pure(()=>peaceWithChoices(e,giver)).filter(x=>x.target!==other.id)}};}},
    warSupportList:{ro:true,keys:['kind','to','dir'],check:c=>int(c.to,0,63)&&(c.dir===undefined||c.dir==='offer'),locate:()=>({}),why:(e,at,c)=>{const o=G.emps[c.to];return !o||o===e||!e.contact[o.id]?'no-target':null;},roots:()=>[],apply(e,at,c){return {ok:true,extra:{rows:pure(()=>c.dir==='offer'?warHelpOptions(e,G.emps[c.to]):warSupportOptions(e,G.emps[c.to]))}};}},   /* SAHA-ENTEGRE.0: dir:'offer' = Savaşa Yardım Teklif Et */
    warDealRead:{ro:true,keys:['kind','to'],check:c=>int(c.to,0,63),locate:()=>({}),why:(e,at,c)=>{const o=G.emps[c.to];return !o||o===e||!e.contact[o.id]?'no-target':null;},roots:()=>[],apply(e,at,c){return {ok:true,extra:pure(()=>warDealLedger(e,G.emps[c.to]))};}},
    warPrepareGoal:{keys:['kind','id','goal','targets','vtype','war'],check:c=>int(c.id,1,2147483647)&&WAR_GOAL_MAIN.includes(c.goal)&&coalOptsOk(c),locate:()=>({}),why:()=>null,roots:()=>[],apply(e,at,c){const r=warCoalitionCommand(e,c);if(r.ok)coalCloseOffers(c.id,'Savaş hedefi değişti; güncel şartlarla yeniden davet gerekir');return r;}},
    warPrepareWithdraw:{keys:['kind','id','member'],check:c=>int(c.id,1,2147483647)&&(c.member===null||int(c.member,0,63)),locate:()=>({}),why:()=>null,roots:()=>[],apply(e,at,c){const r=warPrepareWithdraw(e,c.id,c.member);if(r&&r.ok&&c.member===null)coalCloseOffers(c.id,'Hazırlık iptal edildi');return r;}},
    warCenterRead:{ro:true,keys:['kind','front'],check:c=>int(c.front,0,2147483647),locate:()=>({}),why:(e,at,c)=>c.front&&!warCenterIndex(e).some(x=>x.id===c.front)?'no-target':null,roots:()=>[],apply(e,at,c){return {ok:true,extra:pure(()=>c.front?{report:warNewsReport(e,c.front)}:{index:warCenterIndex(e),preparations:warPrepareView(e)})};}},
    offer:{keys:['kind','to','give','want'],
      check:c=>int(c.to,0,63)&&dipCheck(c),
      locate:()=>({}),
      why(e,at,c){const B=G.emps[c.to];if(!B||B===e||!dipParty(B)||!e.contact[B.id]||!B.contact[e.id])return 'no-target';
        if(D.offers.filter(r=>r.status==='pending'&&r.from===e.id).length>=DIP_PENDING_OUT)return 'too-many';
        const o=dipNew(e,B,dipItems(c.give),dipItems(c.want));
        if(D.offers.some(r=>r.status==='pending'&&r.from===e.id&&r.to===B.id&&offerSignature(dipOffer(r))===offerSignature(o)))return 'duplicate';
        return dipGate(dq(o),e,B);},
      roots:()=>[],
      apply:(e,at,c)=>dipSend(e,G.emps[c.to],dipItems(c.give),dipItems(c.want),null)},
    /* Gönderim öncesi önizleme (salt okuma: işlem, dergi, revizyon, yayın yok). Gösterilen Etki maliyeti ve engeller
       host'un dealQuote'undan gelir; istemcide maliyet formülü yok. İnsan alıcıda karşı tarafın stoğu yine gizli. */
    quote:{keys:['kind','to','give','want'],ro:true,
      check:c=>int(c.to,0,63)&&dipCheck(c),
      locate:()=>({}),
      why(e,at,c){const B=G.emps[c.to];return !B||B===e||!dipParty(B)||!e.contact[B.id]||!B.contact[e.id]?'no-target':null;},
      roots:()=>[],
      apply(e,at,c){const B=G.emps[c.to],q=dq(dipNew(e,B,dipItems(c.give),dipItems(c.want))),g=dipGate(q,e,B);
        return {ok:true,extra:{ok:!g,cost:Math.round(q.cost||0),etk:Math.floor(e.res.etk||0),life:dipLife(),reasons:g?g.detail:[]}};}},
    respond:{keys:['kind','offer','action'],
      check:c=>int(c.offer,1,2147483647)&&['accept','reject'].includes(c.action),
      locate(e,c){const r=dipFind(e,c.offer);return r?{r}:{err:'no-offer'};},
      why(e,{r},c){if(r.to!==e.id)return 'not-recipient';if(r.status!=='pending')return 'closed';if(G.day>r.expires)return 'expired';
        const A=G.emps[r.from];if(!dipParty(A)||!dipParty(e))return 'invalid';
        if(r.link&&c.action==='accept'){const O=D.offers.find(x=>x.id===r.link);if(!O||O.status!=='mediating')return 'closed';const m=O.med;   /* MP-DIPLO5 NF-6: ikinci aşama — diğer savaşanın onayı */
          const g=peaceWithFinalGate(O);if(!g.ok)return {code:'quote',detail:[PW_PUBLIC]};return null;}   /* MP-SYNC-FED.0 S1: aynı kapı; D'ye genel neden */
        if(c.action==='accept'){{const sw=warSupportStaleWhy(r);if(sw)return {code:'quote',detail:[sw]};}const q=dq(dipOffer(r));if(!q.ok)return {code:'quote',detail:dipReasons(q,A)};
          const pv=r.prev&&D.offers.find(x=>x.id===r.prev),ag=dipAssetGate({want:r.want},A,e,new Set(pv&&pv.from===e.id?pv.give.map(i=>dealItemKey(i)):[]));if(ag)return ag;}return null;},   /* MP-TECHLUX.0: istihbarat şartı kabulde de */
      roots:()=>[],
      apply(e,{r},c){const A=G.emps[r.from];
        if(r.link)return peaceWithLinkReply(e,r,c.action);   /* MP-DIPLO5 NF-6 */
        if(c.action==='reject'){r.status='rejected';r.finished=G.day;r.why='Reddedildi';coalMark(r,'rejected','Reddetti');dipNotify(A.id,'Teklif reddedildi — '+e.name,'war');return true;}
        {const pw=peaceWithHumanItems(dipOffer(r));if(pw.length)return peaceWithStart(r,pw[0],A,e);}   /* MP-DIPLO5 NF-6: insan diğer savaşan → iki aşamalı işlem */
        if(!executeDeal(dipOffer(r),'deal:mp71:'+r.id))return false;                       // motorun kendi işlemi: başarısızlıkta kendisi geri alır
        r.status='accepted';r.finished=G.day;stats.deals=(stats.deals||0)+1;
        dipNotify(A.id,'Teklif kabul edildi — '+e.name,'win');dipNotify(e.id,'Anlaşma imzalandı — '+A.name,'win');return true;}},
    counter:{keys:['kind','offer','give','want'],
      check:c=>int(c.offer,1,2147483647)&&dipCheck(c),
      locate(e,c){const r=dipFind(e,c.offer);return r?{r}:{err:'no-offer'};},
      why(e,{r},c){if(r.to!==e.id)return 'not-recipient';if(r.status!=='pending')return 'closed';if(G.day>r.expires)return 'expired';
        if(r.round>=DIP_ROUNDS)return 'round-limit';
        const B=G.emps[r.from];if(!dipParty(B)||!dipParty(e)||!e.contact[B.id]||!B.contact[e.id])return 'invalid';
        if(r.link)return {code:'quote',detail:['Barıştırma onayı: yalnız kabul ya da ret']};   /* MP-DIPLO5 NF-6 */
        return dipGate(dq(dipNew(e,B,dipItems(c.give),dipItems(c.want))),e,B,new Set((r.give||[]).filter(i=>i.t==='sys').map(i=>i.id)),new Set((r.give||[]).map(i=>dealItemKey(i))));},   /* MP-TECHLUX.0: shownKeys */
      roots:()=>[],
      apply(e,{r},c){const x=dipSend(e,G.emps[r.from],dipItems(c.give),dipItems(c.want),r);if(x&&x.ok&&isHumanActor(e)){const nr=D.offers.find(o=>o.id===x.extra.offer);if(nr)coalMark(nr,'countered','Karşı teklif verdi',true);}return x;}},
    withdraw:{keys:['kind','offer'],
      check:c=>int(c.offer,1,2147483647),
      locate(e,c){const r=dipFind(e,c.offer);return r?{r}:{err:'no-offer'};},
      why:(e,{r})=>r.from!==e.id?'not-sender':r.status!=='pending'&&r.status!=='mediating'?'closed':null,
      roots:()=>[],
      apply(e,{r}){const med=r.status==='mediating';r.status='invalid';r.why='Gönderen geri çekti';r.finished=G.day;coalMark(r,'closed','Davet geri çekildi');dipNotify(r.to,'Teklif geri çekildi — '+e.name);if(med)peaceWithClose(r,'Aracı teklifi geri çekti');return true;}},
    /* ═══ MP.3.1 — federasyon ve vasallık. Yeni siyasi motor yok: her komut motorun kendi işlevini çağırır
       (requestFederation, proposeFedMotion, acceptFedInvite / rejectFedInvite, castFedVote, leaveFederation, proposeFedLaw,
       foundFederation, vassalOffer, vassalReply). Bu işlevlerin kendi işlemi (fedChange / vassalTransaction) vardır; ikinci
       bir işlem katmanı açılmaz (roots boş). Kayıtlar kanonik G'dedir (Save8); MP deposuna kopyalanmaz. */
    fedRequest:{keys:['kind','via'],check:c=>int(c.via,0,63),locate:()=>({}),
      why(e,at,c){const o=G.emps[c.via];if(!o||o===e||!e.contact[o.id]||!polParty(o))return 'no-target';const q=canRequestFederation(e,o);return q.ok?null:polWhy(q);},
      roots:()=>[],apply:(e,at,c)=>requestFederation(e,G.emps[c.via])},
    fedInvite:{keys:['kind','target'],check:c=>int(c.target,0,63),locate:()=>({}),
      why(e,at,c){const o=G.emps[c.target];if(!o||o===e||!e.contact[o.id]||!polParty(o))return 'no-target';if(!findFed(e))return 'no-fed';const q=canFedMotion(e,'admit',{target:o.id});return q.ok?null:polWhy(q);},
      roots:()=>[],apply:(e,at,c)=>proposeFedMotion(e,'admit',{target:c.target})},
    fedReply:{keys:['kind','fed','action'],check:c=>int(c.fed,0,2147483647)&&['accept','reject'].includes(c.action),
      locate(e,c){const f=fedOf(c.fed),inv=f&&f.invites&&f.invites[e.id];return inv?{f,inv}:{err:'no-invite'};},   // davet edilmeyene davet "yok"
      why(e,{f,inv},c){if(inv.expires<=G.day)return 'expired';if(c.action==='reject')return null;if(inv.terms!==fedCharterKey(f))return 'changed';const g=fedAdmissionGate(f,e,inv.admission==='vote');return g.ok?null:polWhy(g);},
      roots:()=>[],apply:(e,{f},c)=>c.action==='accept'?acceptFedInvite(e,f.id):rejectFedInvite(e,f.id)},
    fedVote:{keys:['kind','fed','token','yes'],check:c=>int(c.fed,0,2147483647)&&typeof c.token==='string'&&c.token.length<=40&&typeof c.yes==='boolean',
      locate(e,c){const f=fedOf(c.fed);return f&&f.members.includes(e.id)?{f}:{err:'no-fed'};},       // üye olmayana federasyon "yok"
      why(e,{f},c){const v=f.vote;if(!v)return 'no-vote';if(fedVoteToken(v)!==c.token)return 'stale';if(Number.isFinite(v.expires)&&G.day>=v.expires)return 'expired';
        return fedVoteCounts(f).waiting.includes(e.id)?null:'voted';},
      roots:()=>[],apply:(e,{f},c)=>castFedVote(e,f.id,c.token,c.yes)},
    fedAgendaWithdraw:{keys:['kind','fed','id'],check:c=>int(c.fed,0,2147483647)&&int(c.id,1,2147483647),locate:()=>({}),why:()=>null,roots:()=>[],apply:(e,at,c)=>withdrawFedAgenda(e,c.fed,c.id)},
    fedLeave:{keys:['kind'],check:()=>true,locate:()=>({}),why:e=>findFed(e)?null:'no-fed',roots:()=>[],apply:e=>leaveFederation(e)},
    fedLaw:{keys:['kind','law','repeal'],check:c=>typeof c.law==='string'&&(Object.hasOwn(FED_LAWS,c.law)||Object.hasOwn(FED_INNER_LAWS,c.law))&&(c.repeal===undefined||typeof c.repeal==='boolean'),
      locate:()=>({}),why(e,at,c){if(!findFed(e))return 'no-fed';const q=canFedLaw(e,c.law,!!c.repeal);return q.ok?null:polWhy(q);},
      roots:()=>[],apply:(e,at,c)=>proposeFedLaw(e,c.law,!!c.repeal)},
    fedFoundStart:{keys:['kind','type','ballot','members'],check:c=>Object.hasOwn(FED_TYPES,c.type)&&Object.hasOwn(FED_BALLOTS,c.ballot)&&c.ballot!=='weighted'&&Array.isArray(c.members)&&c.members.length<=48&&c.members.every(id=>int(id,0,63))&&new Set(c.members).size===c.members.length,locate:()=>({}),why:()=>null,roots:()=>[],apply(e,at,c){const q=fedFoundPropose(e,c.type,c.ballot,c.members);return q.ok?{ok:true,extra:{id:q.id}}:q;}},
    eventChoice:{keys:['kind','id','choice'],check:c=>int(c.id,1,2147483647)&&int(c.choice,0,32),locate:()=>({}),why:()=>null,roots:()=>[],say:'actor',apply:(e,at,c)=>resolveHumanDecision(e,c.id,c.choice)},
    fedFoundReply:{keys:['kind','id','accept','revision'],check:c=>int(c.id,1,2147483647)&&typeof c.accept==='boolean'&&(c.revision===undefined||int(c.revision,0,12)),locate:()=>({}),why:()=>null,roots:()=>[],apply:(e,at,c)=>fedFoundReply(e,c.id,c.accept,c.revision||0)},
    fedFoundUpdate:{keys:['kind','id','revision','type','ballot','members'],check:c=>int(c.id,1,2147483647)&&int(c.revision,0,12)&&Object.hasOwn(FED_TYPES,c.type)&&Object.hasOwn(FED_BALLOTS,c.ballot)&&c.ballot!=='weighted'&&Array.isArray(c.members)&&c.members.length<=48&&c.members.every(id=>int(id,0,63))&&new Set(c.members).size===c.members.length,locate:()=>({}),why:()=>null,roots:()=>[],apply:(e,at,c)=>fedFoundUpdate(e,c.id,c.revision,c.type,c.ballot,c.members)},
    fedFoundCancel:{keys:['kind','id'],check:c=>int(c.id,1,2147483647),locate:()=>({}),why:()=>null,roots:()=>[],apply:(e,at,c)=>fedFoundCancel(e,c.id)},
    fedFoundFinish:{keys:['kind','id','revision'],check:c=>int(c.id,1,2147483647)&&(c.revision===undefined||int(c.revision,0,12)),locate:()=>({}),why:()=>null,roots:()=>[],apply:(e,at,c)=>fedFoundFinish(e,c.id,c.revision||0)},
    fedFoundPlan:{keys:['kind','type','ballot','members'],ro:true,check:c=>Object.hasOwn(FED_TYPES,c.type)&&Object.hasOwn(FED_BALLOTS,c.ballot)&&Array.isArray(c.members)&&c.members.length<=48&&c.members.every(id=>int(id,0,63)),locate:()=>({}),why:()=>null,roots:()=>[],apply(e,at,c){const q=fedFoundQuote(e,c.type,c.ballot,c.members);return {ok:true,extra:{ok:q.ok,why:q.why,reasons:q.reasons,cost:q.cost,min:q.min,candidates:q.candidates.map(x=>({...x,n:polName(e,x.id)}))}};}},
    fedFound:{keys:['kind','type','ballot'],check:c=>Object.hasOwn(FED_TYPES,c.type)&&Object.hasOwn(FED_BALLOTS,c.ballot),locate:()=>({}),
      why(e,at,c){if(fedFoundHuman(e))return {code:'fed',detail:['Açık kuruluş daveti, ortak rızaları ve son onay gerekli']};const q=canFoundFed(e,c.type,c.ballot);return q.ok?null:{code:'fed',detail:(q.reasons||[q.why]).slice(0,4).map(String)};},
      roots:()=>[],apply:(e,at,c)=>foundFederation(e,c.type,c.ballot)},
    fedFoundQuote:{keys:['kind','type','ballot'],ro:true,check:c=>Object.hasOwn(FED_TYPES,c.type)&&Object.hasOwn(FED_BALLOTS,c.ballot),locate:()=>({}),why:()=>null,roots:()=>[],
      apply(e,at,c){const q=canFoundFed(e,c.type,c.ballot);return {ok:true,extra:{ok:!!q.ok,cost:q.cost,reasons:(q.reasons||[]).slice(0,6).map(String),
        candidates:(q.candidates||[]).map(x=>({id:x.id,n:polName(e,x.id),h:isHumanActor(G.emps[x.id])?1:0,ok:!!x.ok,why:String(x.why||'').slice(0,160)}))}};}},
    /* Vasallık: to = karşı taraf; mode demand (ben senyör), seek (ben vasal), renew (mevcut sözleşme), release (vasal bağımsızlık ister). */
    vassalOffer:{keys:['kind','to','mode','type','terms'],check:c=>int(c.to,0,63)&&['demand','seek','renew','release'].includes(c.mode)&&Object.hasOwn(VASSAL_TYPES,c.type)&&vasTermsShape(c.terms),
      locate:()=>({}),
      why(e,at,c){const o=G.emps[c.to];if(!o||o===e||!polParty(o)||!e.contact[o.id]&&!(o.overlord===e.id||e.overlord===o.id))return 'no-target';
        if(['renew','release'].includes(c.mode)&&!(e.overlord===o.id||o.overlord===e.id))return 'no-contract';return vassalTerms(c.type,c.terms)?null:'terms';},
      roots:()=>[],apply(e,at,c){const r=vassalOffer(e,G.emps[c.to],c.mode,c.type,c.terms);return r.ok?{ok:true,extra:{karar:r.karar,round:r.round}}:r;}},
    vassalQuote:{keys:['kind','to','mode','type','terms'],ro:true,check:c=>int(c.to,0,63)&&['demand','seek','renew','release'].includes(c.mode)&&Object.hasOwn(VASSAL_TYPES,c.type)&&vasTermsShape(c.terms),
      locate:()=>({}),why(e,at,c){const o=G.emps[c.to];return !o||o===e||!polParty(o)||!e.contact[o.id]&&!(o.overlord===e.id||e.overlord===o.id)?'no-target':null;},
      roots:()=>[],apply:(e,at,c)=>({ok:true,extra:vasQuote(e,G.emps[c.to],c.mode,c.type,c.terms)})},
    vassalReply:{keys:['kind','sub','id','round','action','terms'],check:c=>int(c.sub,0,63)&&typeof c.id==='string'&&c.id.length<=64&&int(c.round,1,3)&&['accept','reject','counter'].includes(c.action)&&
        (c.action==='counter'?vasTermsShape(c.terms):c.terms===undefined),
      locate(e,c){const s=G.emps[c.sub],q=s&&s.vassalTalk;return q&&(q.lord===e.id||q.sub===e.id)?{q}:{err:'no-offer'};},   // taraf olmayana müzakere "yok"
      why(e,{q},c){if(q.status!=='pending')return 'closed';if(q.to!==e.id)return 'not-recipient';if(q.id!==c.id||q.round!==c.round)return 'stale';if(G.day>=q.expires)return 'expired';
        if(c.action==='counter'&&!vassalTerms(q.type,c.terms))return 'terms';return null;},
      roots:()=>[],apply:(e,{q},c)=>vassalReply(e,c.sub,c.id,c.round,c.action,c.action==='counter'?c.terms:null)},
    /* ═══ MP.6.4 — casusluk: motorun kendi kapıları (spyAssignQuote/assignSpy, opQuote/runOp, canSabotage/doSabotage,
       canIncite/inciteRebellion, deepInvestigate, canFalseFlag/falseFlagOp, stealTech). Yeni casusluk motoru yok. Başarı ve ifşa
       zarları yalnız host motorunda (rnd); istemciye gizli iç değer, RNG durumu ya da hedefin gizli verisi gitmez. Kimlik oturumdan. */
    internalQuote:{keys:['kind','sys','planet','policy'],ro:true,check:c=>int(c.sys,0,1999)&&int(c.planet,0,63)&&Object.hasOwn(INTERNAL_POLICIES,c.policy),locate:(e,c)=>G.sys[c.sys]?.planets[c.planet]?.owner===e.id?{}:{err:'not-owner'},why:()=>null,roots:()=>[],apply:(e,at,c)=>({ok:true,extra:internalPolicyQuote(e,G.sys[c.sys],G.sys[c.sys].planets[c.planet],c.policy)})},
    internalPolicy:{keys:['kind','sys','planet','policy','stamp'],check:c=>int(c.sys,0,1999)&&int(c.planet,0,63)&&Object.hasOwn(INTERNAL_POLICIES,c.policy)&&typeof c.stamp==='string'&&c.stamp.length<=1500,locate:(e,c)=>G.sys[c.sys]?.planets[c.planet]?.owner===e.id?{}:{err:'not-owner'},why:()=>null,roots:()=>[],apply(e,at,c){const r=applyInternalPolicy(e,G.sys[c.sys],G.sys[c.sys].planets[c.planet],c.policy,c.stamp);return r.ok?{ok:true,extra:r}:r;}},
    spyAssign:{keys:['kind','target'],check:c=>int(c.target,0,63),locate:(e,c)=>G.emps[c.target]&&(e.contact[c.target]||e.spy&&e.spy[c.target])?{}:{err:'no-target'},
      why(e,at,c){const q=spyAssignQuote(e,c.target);return q.ok?null:{code:'spy',detail:[String(q.why||'').slice(0,200)]};},roots:()=>[],
      apply(e,at,c){const q=spyAssignQuote(e,c.target);if(!assignSpy(e,c.target))return false;spyMark(e);
        if(remoteHuman(e))note(e.id,(q.withdraw?'Casus geri çekildi — ':'Casus yerleştirildi — ')+G.emps[c.target].name,'sci');return true;}},
    spyQuote:{keys:['kind','target'],ro:true,check:c=>int(c.target,0,63),locate:(e,c)=>G.emps[c.target]&&e.contact[c.target]?{}:{err:'no-target'},why:()=>null,roots:()=>[],
      apply:(e,at,c)=>({ok:true,extra:spyQuoteOut(e,G.emps[c.target])})},
    spyOp:{keys:['kind','target','op','cost','riskPct'],check:c=>int(c.target,0,63)&&typeof c.op==='string'&&Object.prototype.hasOwnProperty.call(OPS,c.op)&&typeof c.cost==='string'&&c.cost.length<=120&&int(c.riskPct,0,100),
      locate:(e,c)=>G.emps[c.target]&&e.contact[c.target]?{}:{err:'no-target'},
      why(e,at,c){const q=opQuote(e,G.emps[c.target],c.op);if(!q.ok)return {code:'spy',detail:[String(q.why||'').slice(0,200)]};
        return JSON.stringify(q.cost)===c.cost&&q.riskPct===c.riskPct?null:'stale';},   // tek oyunculu onay ekranı gibi: maliyet ya da risk değiştiyse yeniden onay
      roots:()=>[],apply(e,at,c){const r=runOp(e,G.emps[c.target],c.op);if(!r||!r.ok)return r;return {ok:true,extra:{msg:String(r.msg||'').slice(0,240),caught:!!r.caught,op:c.op,target:c.target}};}},
    spySpecial:{keys:['kind','op','target','patsy','tur','sys'],
      check:c=>['sabotage','incite','deepInv','falseFlag','stealTech'].includes(c.op)&&[c.target,c.patsy].every(x=>x===undefined||int(x,0,63))&&(c.tur===undefined||typeof c.tur==='string'&&c.tur.length<=16)&&(c.sys===undefined||int(c.sys,0,4095)),
      locate(e,c){if(c.op==='deepInv')return {};const t=G.emps[c.target];if(!t||!e.contact[t.id])return {err:'no-target'};if(c.op==='falseFlag'&&(!G.emps[c.patsy]||!e.contact[c.patsy]))return {err:'no-target'};return {};},
      why(e,at,c){if(c.op==='sabotage'&&!['yard','supply'].includes(c.tur))return 'bad-op';if(c.op==='sabotage'&&c.sys===undefined)return 'bad-op';return null;},roots:()=>[],
      apply(e,at,c){const t=G.emps[c.target],r=c.op==='sabotage'?doSabotage(e,t,c.tur,c.sys):c.op==='incite'?inciteRebellion(e,t):c.op==='deepInv'?deepInvestigate(e):
          c.op==='falseFlag'?falseFlagOp(e,t,G.emps[c.patsy],c.tur):stealTech(e,t);
        if(!r||!r.ok)return r||false;
        const x={msg:String(r.msg||'').slice(0,240),caught:!!r.caught};for(const k of ['basarili','cozuldu','savas'])if(r[k]!==undefined)x[k]=!!r[k];
        if(r.tech!==undefined&&TECHS[r.tech])x.tech=r.tech;   // gerçekten edinilen teknoloji
        if(remoteHuman(e)&&x.msg)note(e.id,x.msg,x.caught?'war':'sci');return {ok:true,extra:x};}},
    /* ═══ MP.6.4 — kalan filo / koloni işlemleri: tek oyunculu düğmenin motor işlevi, yalnız komutu verenin devletinde.
       reinforce (reinforceFleet), shipment (shipmentAction), shipCancel (cancelShipOrders: oyuncunun o sistemdeki kendi
       siparişlerinin sırası), rally (setRally), terraform (startTerraform; olası "uyuyan" zarı motorda), habitat (buildHabitat),
       leader (recruitLeader / assignLeader / görevden alma). loop / repair / görevden alma motor işlevi olmayan tek oyunculu
       arayüz kuralıdır: aynı kural, aynı alanlar, yalnız kendi nesnesinde. */
    reinforce:{say:'actor',keys:['kind','fleet'],check:c=>int(c.fleet,0,2147483647),locate:ownFleet,why:()=>null,roots:()=>[],apply:(e,{f})=>reinforceFleet(e,f)},
    shipment:{say:'actor',keys:['kind','fleet','action','target'],check:c=>int(c.fleet,0,2147483647)&&['cancel','retarget','retry'].includes(c.action)&&
        (c.target===undefined||plain(c.target)&&onlyKeys(c.target,['fleet','sys'])&&Object.keys(c.target).length===1&&Object.values(c.target).every(v=>int(v,0,2147483647))),
      locate(e,c){const f=G.fleets.find(x=>x.id===c.fleet);return f&&f.e===e.id?{f}:{err:'not-owner'};},
      why(e,at,c){if(c.target&&c.target.fleet!==undefined){const t=G.fleets.find(x=>x.id===c.target.fleet);if(!t||t.e!==e.id)return 'not-owner';}return null;},roots:()=>[],
      apply:(e,{f},c)=>shipmentAction(e,f,c.action,c.target?{...c.target}:undefined)},
    /* FIELD-WAR-SIEGE.0 — Bekleyenleri Yeniden Dene: yalnız komutu verenin kendi sevkiyatları; durum host'ta yeniden sınıflanır. */
    shipmentRetryAll:{say:'actor',keys:['kind'],check:()=>true,locate:()=>({}),why:e=>shipmentRetryList(e).some(r=>r.cls==='retry')?null:{code:'nothing-to-retry',detail:['Yeniden denenecek bekleyen sevkiyat yok']},roots:()=>[],
      apply(e){const r=shipmentRetryAll(e);return r.ok?{ok:true,extra:{counts:r.counts,text:r.text}}:r;}},
    fleetRecovery:{say:'actor',keys:['kind','id','action','target','stamp'],check:c=>int(c.id,0,2147483647)&&['retarget','hold','merge'].includes(c.action)&&typeof c.stamp==='string'&&/^[0-9a-f]{1,8}$/.test(c.stamp)&&
        (c.target===undefined||plain(c.target)&&onlyKeys(c.target,['fleet','sys'])&&Object.keys(c.target).length===1&&Object.values(c.target).every(v=>int(v,0,2147483647))),
      locate:()=>({}),why:()=>null,roots:()=>[],apply(e,at,c){const r=fleetRecoveryAction(e,c.id,c.action,c.target,c.stamp);if(!r.ok)return r;const g=fleetRecoveryGroups(e).find(g=>g.id===c.id);return {ok:true,extra:{group:c.id,afterStamp:g?fleetRecoveryStamp(g):null}};}},
    shipCancel:{say:'actor',keys:['kind','sys','orders','all'],check:c=>int(c.sys,0,G.sys.length-1)&&Array.isArray(c.orders)&&c.orders.length>=1&&c.orders.length<=64&&
        c.orders.every(t=>typeof t==='string'&&/^order:[0-9a-z]{1,16}$/.test(t))&&new Set(c.orders).size===c.orders.length&&typeof c.all==='boolean',
      locate(e,c){const sys=G.sys[c.sys],mineQ=(sys.queue||[]).filter(q=>q.e===e.id);if(!mineQ.length)return {err:'not-owner'};
        const orders=c.orders.map(token=>mineQ.find(q=>shipOrderToken(q)===token));return orders.every(Boolean)?{sys,orders}:{err:'stale'};},why:()=>null,roots:()=>[],
      apply:(e,{sys,orders},c)=>cancelShipOrders(e,sys,orders,c.all)},
    rally:{say:'actor',keys:['kind','sys','target'],check:c=>int(c.sys,0,G.sys.length-1)&&(c.target===null||int(c.target,0,G.sys.length-1)),
      locate(e,c){const sys=G.sys[c.sys];return shipyardOwner(sys)===e.id?{sys}:{err:'not-owner'};},why:()=>null,roots:()=>[],apply:(e,{sys},c)=>setRally(e,sys,c.target)},
    loop:{say:'actor',keys:['kind','sys','cls'],check:c=>int(c.sys,0,G.sys.length-1)&&(c.cls===null||typeof c.cls==='string'&&has(SHIPS,c.cls)),
      locate(e,c){const sys=G.sys[c.sys];return shipyardOwner(sys)===e.id?{sys}:{err:'not-owner'};},
      why(e,{sys},c){if(c.cls===null)return null;if(!hasYard(sys))return 'no-yard';const a=shipBuildAccess(e,c.cls);return a.ok?null:{code:'access',detail:[String(a.why||'').slice(0,160)]};},
      roots:(e,{sys})=>[sys],apply(e,{sys},c){if(c.cls===null){delete sys.loopBuild;delete sys._loopWarn;say('⏹ '+sys.name+' üretim döngüsü durduruldu');}
        else{sys.loopBuild=c.cls;delete sys._loopWarn;say('🔁 '+sys.name+' sürekli '+SHIPS[c.cls].n+' üretecek','win');}return true;}},
    repair:{say:'actor',keys:['kind','fleet'],check:c=>int(c.fleet,0,2147483647),locate:ownFleet,why:()=>null,roots:(e,{f})=>[f],
      apply(e,{f}){f.repairOff=!f.repairOff;say(f.repairOff?'Onarım durduruldu — kaynak harcanmayacak':'Onarım başlatıldı');return true;}},
    terraform:{say:'actor',keys:['kind','sys','planet'],check:c=>int(c.sys,0,G.sys.length-1)&&int(c.planet,0,31),
      locate(e,c){const sys=G.sys[c.sys],pl=sys.planets[c.planet];return pl?{sys,pl}:{err:'no-planet'};},
      /* ÇIKARIM-TERRAFORM.0: aynı komut, aynı anahtarlar; ölü dünya → Gaia, kendi kolonisi → koloni terraformu (geriye uyumlu dağıtım) */
      why(e,{sys,pl}){const q=terraformCanFor(e,sys,pl);return q.ok?null:{code:'colony',detail:[String(q.why||'').slice(0,160)]};},roots:(e,{pl})=>[e.res,pl],
      apply:(e,{sys,pl})=>pl.shattered||typeof startColonyTerraform!=='function'?startTerraform(e,sys,pl):startColonyTerraform(e,sys,pl)},
    habitat:{say:'actor',keys:['kind','sys','planet'],check:c=>int(c.sys,0,G.sys.length-1)&&int(c.planet,0,31),
      locate(e,c){const sys=G.sys[c.sys],pl=sys.planets[c.planet];return pl?{sys,pl}:{err:'no-planet'};},
      why(e,{sys,pl}){if(cultureOn()){const w=cultureHabitatIssue(e,sys,pl);return w?{code:'colony',detail:[w]}:null;}   /* KÜLTÜR-V3-ÇEKİRDEK: yerinde, süreli proje */
        if(!canHabitat(e,sys,pl))return {code:'colony',detail:[typeof habitatSiteOk==='function'&&habitatSiteOk(e,sys,pl)&&!canBuildNewHabitat(e)?'Yeni habitat: '+habitatAccess(e).why:'Habitat bu gezegene kurulamaz']};const c=BUILDINGS.habitat.c;
        for(const r in c)if((e.res[r]||0)<c[r])return {code:'colony',detail:['Habitat kurulamadı — kaynak yetersiz']};return null;},roots:()=>[],apply:(e,{sys,pl})=>buildHabitat(e,sys,pl)},
    /* KÜLTÜR-V3-ÇEKİRDEK: karar motorun cultureAdopt / cultureModuleLoad / cultureSurvey yolunda; rev bayat ekranı, cid tekrar iletimi ayıklar */
    culture:{keys:['kind','node','rev'],check:c=>typeof c.node==='string'&&CULTURE_BY_ID.has(c.node)&&int(c.rev,0,2147483647),locate:()=>({}),why:()=>null,
      roots:e=>[e.res,...(e.culture?[e.culture]:[])],apply:(e,at,c)=>cultureAdopt(e,c.node,c.rev)},
    cultureModule:{keys:['kind','fleet'],check:c=>int(c.fleet,0,2147483647),locate:ownFleet,why:()=>null,roots:(e,{f})=>[e.res,f.ships],apply:(e,{f})=>cultureModuleLoad(e,f)},
    /* KÜLTÜR-V3-AĞAÇLAR: bütün düğüm komutları tek kapıdan; kural, bedel ve hedef uygulama anında motorda */
    cultureOp:{keys:['kind','op','args'],check:c=>typeof c.op==='string'&&Object.hasOwn(CULTURE_OPS,c.op)&&Array.isArray(c.args)&&c.args.length<=8&&
        c.args.every(v=>int(v,0,2147483647)||typeof v==='string'&&/^[a-z_]{1,24}$/.test(v)),
      locate:()=>({}),why:()=>null,roots:e=>[e.res,...(e.culture?[e.culture]:[])],apply(e,at,c){const r=cultureCommand(e,c.op,c.args);return r.ok&&r.note?{ok:true,extra:{note:r.note}}:r;}},   /* imza son adımda bozulduysa yanıtlayan bunu öğrenir */
    cultureSurvey:{keys:['kind','sys','planet'],check:c=>int(c.sys,0,G.sys.length-1)&&int(c.planet,0,31),
      locate(e,c){const sys=G.sys[c.sys],pl=sys.planets[c.planet];return pl?{sys,pl}:{err:'no-planet'};},
      why:()=>null,roots:e=>[e.res,...(e.culture?[e.culture]:[])],apply:(e,{sys,pl})=>cultureSurvey(e,sys,pl)},
    leader:{say:'actor',keys:['kind','action','tip','leader','target'],check:c=>['hire','assign','unassign'].includes(c.action)&&(c.tip===undefined||['amiral','vali'].includes(c.tip))&&
        (c.leader===undefined||int(c.leader,0,2147483647))&&(c.target===undefined||typeof c.target==='string'&&/^\d{1,10}(:\d{1,3})?$/.test(c.target)),
      locate(e,c){if(c.action==='hire')return c.tip?{}:{err:'bad-params'};const L=leaderPool(e).find(x=>x.id===c.leader);return L?{L}:{err:'not-owner'};},
      why(e,at,c){if(c.action==='assign'&&(!c.tip||c.target===undefined))return 'bad-params';
        if(c.action==='assign'&&c.tip==='amiral'){const f=G.fleets.find(x=>x.id===+c.target);if(!f||f.e!==e.id)return 'not-owner';}
        if(c.action==='assign'&&c.tip==='vali'){const [si,pi]=c.target.split(':').map(Number),pl=G.sys[si]&&G.sys[si].planets[pi];if(!pl||pl.owner!==e.id||!pl.col)return 'not-owner';}return null;},
      roots:()=>[],   // işe alma / atama motorda kendi denetimiyle; görevden alma her zaman başarılı
      apply(e,at,c){if(c.action==='hire')return recruitLeader(e,c.tip);
        if(c.action==='assign'){const r=assignLeader(e,c.leader,c.tip,c.tip==='amiral'?+c.target:c.target);if(r.ok)say('👤 '+r.leader.name+' göreve başladı','win');return r;}
        const L=at.L;if(L.tip==='amiral'){const f2=G.fleets.find(q=>q.id===L.post);if(f2&&f2.e===e.id)delete f2.leader;}
        else if(L.post!==undefined){const [si,pi2]=String(L.post).split(':').map(Number),sy2=G.sys[si],pl2=sy2&&sy2.planets[pi2];if(pl2&&pl2.col&&pl2.owner===e.id)delete pl2.col.leader;}
        delete L.post;say('👤 '+L.name+' görevden alındı');return true;}},
    /* ═══ MP.6.4 — Galaktik Borsa: motorun anlık takası (marketTrade). Motor bekleyen emir tutmaz: emir yönetimi/iptali yok.
       Fiyat host'ta, işlem anında; misafirin gördüğü sonuç (expect) host'unkinden farklıysa 'stale' + güncel teklif (yeniden onay).
       Eşzamanlı istekler host'un sırasıyla; her işlem kendi anındaki fiyatla ve motorun bakiye denetimiyle → çoğaltma yok. */
    /* P59-BORSA-İLAN.0: Galaktik Borsa ilan defteri. Karar veren devlet her zaman oturum koltuğunun devletidir; ilan / teklif kimlikleri
       genel (devlet kimliği değil). Motorun Commerce.board* işlevleri bütün kuralları uygulama anında yeniden denetler (rev ile eski
       görünüm 'stale'); tekrar edilen cid sonuç önbelleğinden döner, aynı kabulün ikincisi motorda reddedilir (ilan sonuçlandı). */
    board:{say:'actor',keys:['kind','op','id','bid','rev','spec','offer','answer'],
      check:c=>['post','bid','counter','reply','withdraw','reject','accept','cancel'].includes(c.op)&&(c.op==='post'?c.spec&&typeof c.spec==='object'&&!Array.isArray(c.spec)&&
          Object.keys(c.spec).every(k=>['side','r','v','mode','every','months','days','price'].includes(k))&&(c.spec.price===null||c.spec.price===undefined||c.spec.price&&typeof c.spec.price==='object'&&onlyKeys(c.spec.price,['r','v'])):int(c.id,1,2147483647))&&
        (c.bid===undefined||int(c.bid,1,2147483647))&&(c.rev===undefined||int(c.rev,0,2147483647))&&
        (c.offer===undefined||c.offer===null||typeof c.offer==='object'&&onlyKeys(c.offer,['r','v']))&&(c.answer===undefined||['accept','reject'].includes(c.answer)||typeof c.answer==='object'&&c.answer&&onlyKeys(c.answer,['r','v'])),
      locate:()=>({}),why:()=>null,roots:()=>[],
      apply(e,at,c){const C=Commerce;switch(c.op){
        case 'post':return C.boardPost(e,c.spec);case 'bid':return C.boardBid(e,c.id,c.offer||null,c.rev);case 'counter':return C.boardCounter(e,c.id,c.bid,c.offer,c.rev);
        case 'reply':return C.boardReply(e,c.id,c.bid,c.answer,c.rev);case 'withdraw':return C.boardWithdraw(e,c.id,c.bid);case 'reject':return C.boardReject(e,c.id,c.bid,c.rev);
        case 'accept':{const r=C.boardAccept(e,c.id,c.bid,c.rev);return r.ok?{ok:true,extra:{contract:r.contract}}:r;}case 'cancel':return C.boardCancel(e,c.id);}return false;}},
    market:{keys:['kind','sat','al','amount','expect'],check:c=>MARKET_RES.includes(c.sat)&&MARKET_RES.includes(c.al)&&c.sat!==c.al&&
        int(c.amount,1,MARKET_INSTANT_MAX)&&typeof c.expect==='string'&&c.expect.length>0&&c.expect.length<=160,locate:()=>({}),
      why:()=>null,roots:()=>[],apply(e,at,c){
        const r=marketTrade(e,c.sat,c.al,c.amount,c.expect);
        return r.ok?{ok:true,extra:{alinan:r.alinan}}:{ok:false,code:r.code||'market',why:r.why};}},
    /* ═══ MP.6.3 — federasyonun kalan kararları: motorun kendi önerge yolu (canFedMotion / proposeFedMotion) ihraç, reform,
       anayasa/oy rejimi, başkan seçimi, mevcut savaşa katılma ve ortak savaş izni için; oylama ve kabul kuralları federasyonun
       anayasasından (motor). Kabul edilen savaş kararını yalnız önerici ya da başkan uygular (executeFedDecision). Acil hibe
       (canGrantFed / grantFed) yalnız üyenin kendi kaynağından. Kimlikler gerçek; seçenekler yalnız motorun beklediği alanlar. */
    fedMotion:{keys:['kind','motion','target','sponsor','type','field','value','targetFed','goal','targets','vtype','war'],   // BETA-WAR-GOALS.0: +fedWar alanları
      check:c=>typeof c.motion==='string'&&Object.hasOwn(FED_MOTIONS,c.motion)&&c.motion!=='admit'&&[c.target,c.sponsor].every(x=>x===undefined||int(x,0,63))&&
        [c.type,c.field,c.value].every(x=>x===undefined||typeof x==='string'&&x.length<=24)&&(c.targetFed===undefined||int(c.targetFed,0,2147483647))&&(c.goal===undefined||['fetih','boyun'].includes(c.goal))&&warGoalArgs(c),
      locate:()=>({}),why(e,at,c){if(!findFed(e))return 'no-fed';if(c.target!==undefined&&!e.contact[c.target]&&!findFed(e).members.includes(c.target))return 'no-target';
        const q=canFedMotion(e,c.motion,fedMotionOpts(c));return q.ok?null:polWhy(q);},
      roots:()=>[],apply:(e,at,c)=>proposeFedMotion(e,c.motion,fedMotionOpts(c))},
    fedExecute:{keys:['kind','fed','id'],check:c=>int(c.fed,0,2147483647)&&typeof c.id==='string'&&c.id.length<=80,
      locate(e,c){const f=findFed(e);return f&&f.id===c.fed&&f.decisions&&f.decisions[c.id]?{f}:{err:'no-offer'};},why:()=>null,roots:()=>[],
      apply(e,at,c){const r=executeFedDecision(e,c.fed,c.id);if(r.ok&&remoteHuman(e))note(e.id,'Federasyon savaş kararı uygulandı — '+(r.joined||[]).length+' üye savaşa katıldı','war');return r;}},
    /* BETA-FED-FLEET.0 — federal sipariş: motorun fedShipQuote / orderFederalShip yolu (tek oyunculu ve AI başkanla aynı). Başkanlık, üyelik,
       tersane, sınıf, kapasite, aylık sınır ve fon/rezerv İŞLEMİN UYGULANDIĞI anda yeniden denetlenir; bedel bir kez ortak fondan düşer. */
    fedShip:{say:'actor',keys:['kind','sys','key'],check:c=>int(c.sys,0,G.sys.length-1)&&typeof c.key==='string'&&c.key.length<=12&&has(SHIPS,c.key),
      locate(e,c){const sys=G.sys[c.sys];if(!findFed(e))return {err:'no-fed'};return sys.owner===e.id?{sys,f:findFed(e)}:{err:'not-owner'};},
      why(e,{sys},c){const q=fedShipQuote(e,sys.id,c.key);return q.ok?null:{code:'fed',detail:[String(q.why||'').slice(0,200)]};},
      roots:(e,{sys,f})=>[sys,f],
      apply(e,{sys},c){const r=orderFederalShip(e,sys.id,c.key);return r.ok?{ok:true,extra:{cost:r.cost,days:r.days}}:r;}},
    fedGrant:{keys:['kind'],check:()=>true,locate:()=>({}),why(e){if(!findFed(e))return 'no-fed';const q=canGrantFed(e);return q.ok?null:polWhy(q);},roots:()=>[],
      apply(e){const r=grantFed(e);if(r.ok&&remoteHuman(e))note(e.id,'🏛 ACİL HİBE — federal fona '+GRANT_ALA+' alaşım, '+GRANT_ENE+' enerji aktarıldı','win');return r;}},
    /* MP.6.3 — vasalın bağımsızlığına destek sözü (canSupportIndep / supportIndep). Motor yalnız devlet 0'a bildiriyordu:
       uzak insan söz veren kendi sonucunu, uzak insan senyör sızan görüşmeyi kendi listesinde görür (motorun metniyle). */
    supIndep:{keys:['kind','sub'],check:c=>int(c.sub,0,63),locate:()=>({}),
      why(e,at,c){const s=G.emps[c.sub];if(!s||s===e||!polParty(s)||!e.contact[s.id])return 'no-target';const q=canSupportIndep(e,s);return q.ok?null:polWhy(q);},
      roots:()=>[],apply(e,at,c){const s=G.emps[c.sub],lord=overlordOf(s),r0=lord?lord.rel[e.id]||0:0,r=supportIndep(e,s);if(!r||!r.ok)return r;
        const sp=lord&&(lord.rel[e.id]||0)<r0;   // motor sızıntıda senyörün ilişkisini düşürür (RNG motorda)
        if(remoteHuman(e))note(e.id,sp?'⚠ Destek sözün sızdı — '+(e.contact[lord.id]?lord.name:'senyör')+' öfkeli':'🕯 '+s.name+' bağımsızlık sözünü aldı — isyan ederlerse yanlarında savaşacaksın',sp?'war':'sci');
        if(sp&&remoteHuman(lord))note(lord.id,'🕯 '+(lord.contact[e.id]?e.name:'Bir devlet')+' vasalın '+s.name+' ile gizli görüşmeler yapıyor','war');
        return r;}},
    /* ═══ MP.6.3 — ortak savaş ganimeti paylaşımı: motorun 92B–92D işlevleri (settlementPreview / Submit / Vote / Apply /
       Withdraw). Yeni dağıtım yok; 180 günlük süre ve oybirliği motorda. Kimlik oturumdan (e): kimse başkası adına oy veremez,
       aynı oy iki kez verilemez (motor), onaylı içerik değişmez (settlementTerms), aynı devir iki kez uygulanmaz ('applied').
       Sefere katılmayana teklif ve taslak "yok" (no-offer). Taslak damgası istemciye özet olarak gider (fnv): eski taslak
       host'ta yeniden türetilip denetlenir ('stale'). Motor işlemleri kendi dealTx geri almasıyla atomiktir. */
    settleQuote:{keys:['kind','campaign','assign'],ro:true,check:c=>int(c.campaign,0,2147483647)&&settleAssignOk(c.assign),
      locate:(e,c)=>settleSide(e,c.campaign)?{}:{err:'no-offer'},why:()=>null,roots:()=>[],
      apply(e,at,c){const r=settleQ(e,c.campaign,c.assign);return {ok:true,extra:r.ok?r.out:{ok:false,why:r.why}};}},
    settleSubmit:{keys:['kind','campaign','stamp','assign'],check:c=>int(c.campaign,0,2147483647)&&typeof c.stamp==='string'&&c.stamp.length<=40&&settleAssignOk(c.assign),
      locate:(e,c)=>settleSide(e,c.campaign)?{}:{err:'no-offer'},
      why(e,at,c){const r=settleQ(e,c.campaign,c.assign);if(!r.ok)return {code:'engine',detail:[String(r.why).slice(0,200)]};return r.out.stamp===c.stamp?null:'stale';},
      roots:()=>[],apply(e,at,c){const r=settleQ(e,c.campaign,c.assign);return settlementSubmit(e,c.campaign,r.q.stamp,Object.fromEntries(r.q.rows.map(x=>[x.key,x.to])));}},
    settleVote:{keys:['kind','offer','yes'],check:c=>int(c.offer,1,2147483647)&&typeof c.yes==='boolean',locate:(e,c)=>settleMember(e,c.offer),why:()=>null,roots:()=>[],
      apply:(e,at,c)=>settlementVote(e,c.offer,c.yes)},
    settleApply:{keys:['kind','offer'],check:c=>int(c.offer,1,2147483647),locate:(e,c)=>settleMember(e,c.offer),why:()=>null,roots:()=>[],apply:(e,at,c)=>settlementApply(e,c.offer)},
    settleWithdraw:{keys:['kind','offer'],check:c=>int(c.offer,1,2147483647),locate:(e,c)=>settleMember(e,c.offer),why:()=>null,roots:()=>[],apply:(e,at,c)=>settlementWithdraw(e,c.offer)},
    /* ═══ MP.7.2 — eksik oynanış işlevleri. Her komut gerçek STARS düğmesinin çağırdığı MOTOR işlevini oyuncunun KENDİ devletiyle
       yürütür (yeni kural yok); temas kurulmamış / başkasına ait hedef "yok" ile aynı kodu alır. ═══ */
    envoy:{say:'actor',keys:['kind','target','task'],check:c=>int(c.target,0,63)&&(c.task===null||typeof c.task==='string'&&has(ENVOY_TASKS,c.task)),
      locate(e,c){const o=G.emps[c.target];return o&&o!==e&&(e.contact[o.id]||envoyRecord(e,o.id))?{o}:{err:'no-target'};},
      why(e,{o},c){if(c.task===null)return envoyRecord(e,o.id)?null:{code:'envoy',detail:['Bu devlette elçin yok']};const g=envoyGate(e,o.id);return g.ok?null:{code:'envoy',detail:[String(g.why).slice(0,160)]};},
      roots:()=>[],apply:(e,{o},c)=>c.task===null?recallEnvoy(e,o.id):setEnvoyTask(e,o.id,c.task)},
    composition:{say:'actor',keys:['kind','fleet','counts','auto'],check:c=>int(c.fleet,0,2147483647)&&plain(c.counts)&&validFleetTemplate(c.counts)&&typeof c.auto==='boolean',
      locate:ownFleet,why:()=>null,roots:()=>[],apply:(e,{f},c)=>setFleetTemplate(e,f,{...c.counts},c.auto)},
    /* SAHA-UX-ACİL.0: fleet:-1 = tek katalog önizlemesi (gemiyi host seçer; boşta gemi yoksa bekleme sırası) */
    remoteQuote:{ro:true,keys:['kind','fleet','sys','key'],check:c=>int(c.fleet,-1,2147483647)&&int(c.sys,0,G.sys.length-1)&&typeof c.key==='string'&&has(STRUCTS,c.key),locate:(e,c)=>c.fleet<0?{}:ownFleet(e,c),why:()=>null,roots:()=>[],apply(e,{f},c){const q=pure(()=>f?RemoteConstruction.gate(f,c.sys,c.key,{from:RemoteConstruction.tasks(f).at(-1)?.system}):RemoteConstruction.autoPick(e,c.sys,c.key,{queue:true}));return {ok:true,extra:{ok:q.ok,why:q.why,cost:q.ok?q.cost:null,hops:q.ok?q.path?.length??q.hops??null:null,...(f||!q.ok?{}:{fleet:q.fleet?.id??-1,eta:Number.isFinite(q.eta)?Math.round(q.eta):null}),info:typeof q.info==='string'?q.info.slice(0,240):null}};}},
    remoteBuild:{keys:['kind','fleet','sys','key'],check:c=>int(c.fleet,0,2147483647)&&int(c.sys,0,G.sys.length-1)&&typeof c.key==='string'&&has(STRUCTS,c.key),locate:ownFleet,why:()=>null,roots:()=>[],apply(e,{f},c){const r=RemoteConstruction.enqueue(f,c.sys,c.key);return r.ok?{ok:true,extra:{id:r.task.id}}:r;}},
    /* BETA-RIVAL-BLOCS.0: koloni panelinden otomatik gemi — host en erken varacak boş uygun gemiyi seçer (aynı gate/enqueue) */
    remoteAuto:{keys:['kind','sys','key','queue'],check:c=>int(c.sys,0,G.sys.length-1)&&typeof c.key==='string'&&has(STRUCTS,c.key)&&typeof c.queue==='boolean',locate:()=>({}),why:()=>null,roots:()=>[],
      apply(e,at,c){const r=RemoteConstruction.autoOrder(e,c.sys,c.key,{queue:c.queue});return r.ok?{ok:true,extra:{id:r.task.id,fleet:r.fleet,eta:Number.isFinite(r.eta)?Math.round(r.eta):null,queued:!!r.queued}}:r;}},
    remoteCancel:{keys:['kind','fleet','id'],check:c=>int(c.fleet,-1,2147483647)&&int(c.id,1,2147483647),locate:(e,c)=>c.fleet<0?{}:ownFleet(e,c),why:()=>null,roots:()=>[],apply:(e,at,c)=>RemoteConstruction.cancelJob(e,c.id)},
    struct:{say:'actor',keys:['kind','sys','key','fleet'],check:c=>int(c.sys,0,G.sys.length-1)&&typeof c.key==='string'&&has(STRUCTS,c.key)&&(c.fleet===null||int(c.fleet,0,2147483647)),
      locate(e,c){const sys=G.sys[c.sys];if(!sys.seen.includes(e.id))return {err:'no-target'};const f=c.fleet===null?null:G.fleets.find(x=>x.id===c.fleet);
        return c.fleet!==null&&(!f||f.e!==e.id)?{err:'not-owner'}:{sys,f};},
      why:()=>null,roots:()=>[],apply:(e,{sys,f},c)=>startStruct(e,sys,c.key,f)?true:{ok:false,why:'İnşaat başlatılamadı — kaynak veya konum uygun değil'}},
    orbitalShield:{keys:['kind','sys','on'],check:c=>int(c.sys,0,G.sys.length-1)&&typeof c.on==='boolean',
      locate:(e,c)=>G.sys[c.sys].owner===e.id?{sys:G.sys[c.sys]}:{err:'not-owner'},
      why:()=>null,roots:()=>[],apply:(e,{sys},c)=>setOrbitalShield(e,sys,c.on)},
    defenseRepair:{keys:['kind','sys','key','id'],check:c=>int(c.sys,0,G.sys.length-1)&&
      ['platform','yorunge_kalkani','notron_kale'].includes(c.key)&&Number.isSafeInteger(c.id)&&c.id>=0,
      locate:(e,c)=>G.sys[c.sys].owner===e.id?{sys:G.sys[c.sys]}:{err:'not-owner'},
      why:()=>null,roots:()=>[],apply:(e,{sys},c)=>startDefenseRepair(e,sys,c.key,c.id)},
    defensePlan:{keys:['kind','sys','mode'],check:c=>int(c.sys,0,G.sys.length-1)&&['off','repair','rebuild'].includes(c.mode),
      locate:(e,c)=>G.sys[c.sys].owner===e.id?{sys:G.sys[c.sys]}:{err:'not-owner'},
      why:()=>null,roots:()=>[],apply:(e,{sys},c)=>setDefensePlan(e,sys,c.mode)},
    /* HABITAT-KÜLTÜR-HAZIRLIK.0 A1: dar yörünge çıkarıcısı sökümü. Yalnız STRUCTS.deposit anahtarları; sahiplik / sistem / abluka /
       yatak belirsizliği motorun orbitalDismantleIssue kapısında, uygulama dismantleOrbitalStruct (iade yok). Gezegen binası
       'demolish' komutundan ayrı (o yalnız BUILDINGS); eski istemci bu komutu göndermez, eski host bilinmeyen tür olarak reddeder. */
    structDismantle:{say:'actor',keys:['kind','sys','key'],check:c=>int(c.sys,0,G.sys.length-1)&&typeof c.key==='string'&&/^[a-z_]{2,24}$/.test(c.key)&&has(STRUCTS,c.key)&&!!STRUCTS[c.key].deposit,
      locate:(e,c)=>({sys:G.sys[c.sys]}),
      why(e,{sys},c){if(!sys.built||sys.built[c.key]===undefined)return 'none';const w=orbitalDismantleIssue(e,sys,c.key);return w?{code:'access',detail:[String(w).slice(0,160)]}:null;},
      roots:(e,{sys})=>[sys.built],
      apply:(e,{sys},c)=>{const r=dismantleOrbitalStruct(e,sys,c.key);return r.ok?true:r;}},
    colAuto:{say:'actor',keys:['kind','sys','planet'],check:c=>int(c.sys,0,G.sys.length-1)&&int(c.planet,0,63),
      locate(e,c){const pl=G.sys[c.sys].planets[c.planet];return pl&&pl.col&&pl.owner===e.id?{pl}:{err:'not-owner'};},why:()=>null,roots:()=>[],
      apply(e,{pl}){pl.col.auto=!pl.col.auto;delete pl.col._dirWarn;   // tek oyunculu 'dirTog' düğmesinin işlemi (motorda ayrı işlevi yok)
        say(pl.col.auto?'🏗 '+(pl.col.name||pl.name)+' otomatik inşa açıldı':'⏹ '+(pl.col.name||pl.name)+' otomasyonu kapatıldı',pl.col.auto?'win':'');return true;}},
    bombMode:{say:'actor',keys:['kind','fleet','mode'],check:c=>int(c.fleet,0,2147483647)&&['hassas','yikici'].includes(c.mode),locate:ownFleet,why:()=>null,roots:()=>[],
      apply(e,{f},c){f.bombMode=c.mode;   // tek oyunculu 'bombMode' düğmesinin işlemi
        say(c.mode==='yikici'?'💥 Yıkıcı bombardıman — tahkimat hızla erir, binalar yıkılır':'🎯 Hassas vuruş — yavaş ama gezegen sağlam kalır',c.mode==='yikici'?'war':'sci');return true;}},
    /* ortak askerî destek talebi: alıcı yalnız AI müttefik (motor böyle; insanın filoları hiçbir ortak planda kullanılmaz — jointSelect) */
    jointRequest:{say:'actor',keys:['kind','ally','type','target'],check:c=>int(c.ally,0,63)&&['follow','capture','defend'].includes(c.type)&&int(c.target,0,2147483647),
      locate(e,c){const o=G.emps[c.ally];return o&&o!==e&&e.contact[o.id]?{o}:{err:'no-target'};},why:()=>null,roots:()=>[],
      apply(e,{o},c){const r=jointRequest(e,o.id,c.type,c.target);return r&&r.ok?{ok:true,extra:{why:String(r.why||'').slice(0,200)}}:r;}},
    jointCancel:{say:'actor',keys:['kind','plan'],check:c=>int(c.plan,0,2147483647),locate:()=>({}),why:()=>null,roots:()=>[],apply:(e,at,c)=>jointCancel(e,c.plan)},
    fedWar:{keys:['kind','target'],check:c=>int(c.target,0,63),locate(e,c){const o=G.emps[c.target];return o&&o!==e&&e.contact[o.id]?{o}:{err:'no-target'};},
      why(e,{o}){const g=canFedWarRequest(e,o);return g.ok?null:polWhy(g);},roots:()=>[],apply:(e,{o})=>proposeFedWar(e,o)},
    /* ültimatom / himaye: hedefin kararı motorda zarla verilir (AI davranışı) → yalnız AI hedef; insan adına AI karar vermez */
    ultimatum:{say:'actor',keys:['kind','target'],check:c=>int(c.target,0,63),locate(e,c){const o=G.emps[c.target];return o&&o!==e&&e.contact[o.id]?{o}:{err:'no-target'};},
      why(e,{o}){if(isHumanActor(o))return {code:'human',detail:[HUMAN_DICE]};const g=canUltimatum(e,o);return g.ok?null:{code:'diplo',detail:[String(g.why||'').slice(0,160)]};},
      roots:()=>[],apply(e,{o}){const r=sendUltimatum(e,o);return r&&r.ok?{ok:true,extra:{kabul:!!r.kabul,msg:String(r.msg||'').slice(0,200)}}:r;}},
    patronage:{say:'actor',keys:['kind','target'],check:c=>int(c.target,0,63),locate(e,c){const o=G.emps[c.target];return o&&o!==e&&e.contact[o.id]?{o}:{err:'no-target'};},
      why(e,{o}){if(isHumanActor(o))return {code:'human',detail:[HUMAN_DICE]};const g=canOfferPatronage(e,o);return g.ok?null:{code:'diplo',detail:[String(g.why||'').slice(0,160)]};},
      roots:()=>[],apply(e,{o}){const r=offerPatronage(e,o);return r&&r.ok?{ok:true,extra:{kabul:!!r.kabul,msg:String(r.msg||'').slice(0,200)}}:r;}},
    /* ═══ MP.7.3 — Galaktik Konsey, siyasi entrikalar, yıkıcı savaş (yardımcılar tablonun altında) ═══ */
    councilFound:{say:'actor',keys:['kind'],check:()=>true,locate:()=>({}),why(e){const q=canFoundCouncil(e);return q.ok?null:{code:'council',detail:[String(q.why||'').slice(0,160)]};},roots:()=>[],apply:e=>foundCouncil(e)},
    /* KÜLTÜR-V3-KALİTE.1A: kurucu üyelik çağrısı / geri çekme / yanıt; kural ve bedel yalnız host'ta */
    councilInvite:{keys:['kind'],check:()=>true,locate:()=>({}),why:()=>null,roots:()=>[],apply:e=>councilInvite(e)},
    councilInviteCancel:{keys:['kind'],check:()=>true,locate:()=>({}),why:()=>null,roots:()=>[],apply:e=>councilInviteCancel(e)},
    councilReply:{keys:['kind','by','no','accept'],check:c=>int(c.by,-1,63)&&int(c.no,0,Number.MAX_SAFE_INTEGER)&&typeof c.accept==='boolean',locate:()=>({}),why:()=>null,roots:()=>[],apply:(e,at,c)=>councilInviteReply(e,c.by,c.accept,c.no)},
    councilJoin:{say:'actor',keys:['kind'],check:()=>true,locate:()=>({}),why:()=>null,roots:()=>[],apply:e=>joinCouncil(e)?true:{ok:false,why:'Konseye katılamadın'}},
    councilLeave:{say:'actor',keys:['kind'],check:()=>true,locate:()=>({}),why:e=>cncOpen()&&inCouncil(e)?null:'no-council',roots:()=>[],apply:e=>leaveCouncil(e)?true:{ok:false,why:'Konsey üyesi değilsin'}},
    bill:{say:'actor',keys:['kind','key','target'],check:c=>typeof c.key==='string'&&has(RESOLUTIONS,c.key)&&(c.target===null||int(c.target,0,63)),
      locate(e,c){if(c.target===null)return {};return empT(e,c.target)||c.target===e.id?{}:{err:'no-target'};},
      why(e){const q=canProposeBill(e);return q.ok?null:{code:'council',detail:[String(q.why||'').slice(0,160)]};},roots:()=>[],apply:(e,at,c)=>proposeBill(e,c.key,c.target===null?undefined:c.target)},
    councilVote:{keys:['kind','token','yes'],check:c=>typeof c.token==='string'&&c.token.length<=64&&typeof c.yes==='boolean',
      locate(e){const c=cncOpen();return c&&c.members.includes(e.id)?{c}:{err:'no-council'};},   // üye olmayana oylama "yok"
      why(e,{c},x){if(!c.vote||c.vote.done)return 'no-vote';if(cncTok(c)!==x.token)return 'stale';if(cncSilent(e))return 'vassal';
        return c.vote.yes.includes(e.id)||c.vote.no.includes(e.id)?'voted':null;},
      roots:()=>[],apply(e,{c},x){return castCouncilVote(e,x.yes,x.token);}},   // tek oyunculu cncYes / cncNo ile aynı işlem
    veto:{say:'actor',keys:['kind','law'],check:c=>typeof c.law==='string'&&has(RESOLUTIONS,c.law),locate:()=>({}),why:()=>null,roots:()=>[],apply:(e,at,c)=>guardianVeto(e,c.law)},
    permanent:{say:'actor',keys:['kind'],check:()=>true,locate:()=>({}),why(e){const c=cncOpen();if(c&&c.members.some(id=>id!==e.id&&isHumanActor(G.emps[id])&&!G.emps[id].dead))return {code:'human',detail:[PERM_HUMANS]};
        const q=canClaimPermanent(e);return q.ok?null:{code:'council',detail:[String(q.why||'').slice(0,160)]};},roots:()=>[],
      apply(e){const r=claimPermanent(e);return r&&r.ok?{ok:true,extra:{gecti:!!r.gecti}}:r;}},
    throne:{say:'actor',keys:['kind','sys'],check:c=>int(c.sys,0,G.sys.length-1),locate(e,c){const sys=G.sys[c.sys];return sys.seen.includes(e.id)?{sys}:{err:'no-target'};},
      why:()=>null,roots:()=>[],apply:(e,{sys})=>rebuildThrone(e,sys)},
    reform:{say:'actor',keys:['kind','axis','dir'],check:c=>['mil','aut','mat'].includes(c.axis)&&(c.dir===1||c.dir===-1),locate:()=>({}),why:()=>null,roots:()=>[],apply:(e,at,c)=>doReform(e,c.axis,c.dir)},
    bribe:{say:'actor',keys:['kind','target','yon'],check:c=>int(c.target,0,63)&&['yes','no'].includes(c.yon),locate(e,c){const o=empT(e,c.target);return o?{o}:{err:'no-target'};},
      why:(e,{o})=>isHumanActor(o)?{code:'human',detail:[HUMAN_VOTE]}:null,roots:()=>[],apply:(e,{o},c)=>bribeVote(e,o,200,c.yon)},
    blackmail:{say:'actor',keys:['kind','target','yon'],check:c=>int(c.target,0,63)&&['yes','no'].includes(c.yon),locate(e,c){const o=empT(e,c.target);return o?{o}:{err:'no-target'};},
      why:(e,{o})=>isHumanActor(o)?{code:'human',detail:[HUMAN_VOTE]}:null,roots:()=>[],
      apply(e,{o},c){const r=blackmailVote(e,o,c.yon);return r&&r.ok?{ok:true,extra:{caught:!!r.caught,msg:String(r.msg||'').slice(0,200)}}:r;}},
    /* siyasi entrikalar (motorun parametreli işlevleri; playerRevolt / playerWhisper aktör parametresiyle — installGuards) */
    bmLeader:{say:'actor',keys:['kind','target','leader'],check:c=>int(c.target,0,63)&&int(c.leader,0,2147483647),locate(e,c){const o=empT(e,c.target);return o?{o}:{err:'no-target'};},
      why:()=>null,roots:()=>[],apply(e,{o},c){const r=blackmailLeader(e,o,c.leader);return r&&r.ok?{ok:true,extra:{basarili:!!r.basarili,ifsa:!!r.ifsa}}:r;}},
    fundSep:{say:'actor',keys:['kind','target'],check:c=>int(c.target,0,63),locate(e,c){const o=empT(e,c.target);return o?{o}:{err:'no-target'};},why:()=>null,roots:()=>[],apply:(e,{o})=>fundSeparatists(e,o)},
    panopt:{say:'actor',keys:['kind','from','to'],check:c=>int(c.from,0,G.sys.length-1)&&int(c.to,0,G.sys.length-1),locate(e,c){return G.sys[c.to].seen.includes(e.id)?{}:{err:'no-target'};},
      why:()=>null,roots:()=>[],apply:(e,at,c)=>panopticonLock(e,c.from,c.to)},
    revolt:{say:'actor',keys:['kind'],check:()=>true,locate:()=>({}),why:e=>isVassal(e)?null:'not-vassal',roots:()=>[],apply:e=>playerRevolt(e)},
    whisper:{say:'actor',keys:['kind','a','b','blame'],check:c=>int(c.a,0,63)&&int(c.b,0,63)&&c.a!==c.b&&(c.blame===null||int(c.blame,0,63)),
      locate(e,c){const a=empT(e,c.a),b=empT(e,c.b),bl=c.blame===null?null:empT(e,c.blame);return a&&b&&(c.blame===null||bl)?{a,b,bl}:{err:'no-target'};},
      why:()=>null,roots:()=>[],apply(e,{a,b,bl}){const r=playerWhisper(a,b,bl,e);return r&&r.ok?{ok:true,extra:{basari:!!r.basari,ifsa:!!r.ifsa}}:r;}},
    /* yıkıcı savaş: yalnız onay sonrası son çağrı; host aynı motor koşullarını yeniden denetler, ikinci onay ikinci yıkım yapamaz */
    devour:{say:'actor',keys:['kind','sys','planet'],check:c=>int(c.sys,0,G.sys.length-1)&&int(c.planet,0,63),
      locate(e,c){const sys=G.sys[c.sys],pl=sys.planets.find(p=>p.i===c.planet);return pl&&sys.seen.includes(e.id)?{sys,pl}:{err:'no-target'};},
      why:()=>null,roots:()=>[],apply:(e,{sys,pl})=>devourPlanet(e,sys,pl)},
    colFire:{say:'actor',keys:['kind','fleet','mod'],check:c=>int(c.fleet,0,2147483647)&&['catlat','notron'].includes(c.mod),locate:ownFleet,
      why:(e,{f})=>colossusTarget(f)?null:{code:'war',detail:['Ateşleme koşulları sağlanmıyor']},roots:()=>[],
      apply:(e,{f},c)=>colossusFire(f,colossusTarget(f),c.mod)?true:{ok:false,why:'Ateşleme koşulları sağlanmıyor'}}
  });
  const HUMAN_DICE='İnsan oyuncunun kararını zar veremez; bu işlem çok oyunculuda yalnız AI devlete yapılır.';
  /* ═══ MP.7.3 — Galaktik Konsey, siyasi entrikalar, yıkıcı savaş. Her komut gerçek STARS düğmesinin motor işlevini oyuncunun KENDİ
     devletiyle yürütür. İnsan oyları: AI vermez (installGuards), oylama bütün insan üyeler oy verince (ya da motorun 24 ay sınırında) kapanır. ═══ */
  const cncOpen=()=>typeof councilExists==='function'&&councilExists()?G.council:null;
  const cncSilent=e=>typeof isVassal==='function'&&isVassal(e)&&G.council.members.includes(e.overlord);   // motor: vasal senyörü adına susar
  const cncTok=c=>councilVoteToken(c.vote);
  const empT=(e,id)=>{const o=G.emps[id];return o&&o!==e&&!o.dead&&(e.contact[o.id]||(cncOpen()&&G.council.members.includes(o.id)))?o:null;};
  const HUMAN_VOTE='İnsan oyuncunun konsey oyunu kendisi verir; rüşvet / şantaj çok oyunculuda yalnız AI üyeye yapılır.';
  const PERM_HUMANS='Daimi hükümdarlık oylamasında üyelerin oyu motorda zarla belirlenir; başka insan üye varken çok oyunculuda talep edilemez.';
  /* ═══ MP.3 diplomasi durumu (oturum; Save8'e girmez — kalıcılık MP.4) ═══ */
  const DIP_ROUNDS=6,DIP_PENDING_OUT=8,DIP_KEEP=160,DIP_RES=['min','ene','yiy','ala','tuk','ara','etk'];
  /* MP.6.2: parametresiz antlaşma maddeleri — saldırmazlık, ticaret, ittifak, sensör paylaşımı, sınır geçişi; MP-DIPLO5 NF-3: + casusluk ağı */
  const DIP_TREATY=['peace','nap','pact','ally','intel','passage','portTransit','spynet'];
  const D={next:1,offers:[]};
  const dipLife=()=>typeof DEAL_OFFER_LIFE==='number'?DEAL_OFFER_LIFE:540;   // tek oyunculuyla aynı ömür (oyun günü)
  /* insanın kurabileceği maddeler: kaynak, barış ve MP.6.2 antlaşmaları (kanonik motorun desteklediği; kaynak kataloğu RES) */
  function dipItems(list){
    if(!Array.isArray(list)||list.length>8)return null;const out=[];
    for(const it of list){if(!plain(it))return null;
      if(it.t==='res'&&onlyKeys(it,['t','r','v'])&&DIP_RES.includes(it.r)&&int(it.v,1,10000000))out.push({t:'res',r:it.r,v:it.v});
      else if(it.t==='cargo'&&onlyKeys(it,CARGO_KEYS)&&cargoPortsOk(it)&&cargoDimOk(it)&&porOk(it)&&Commerce.cargoResource(it.r)&&int(it.v,1,strategicCargoId(it.r)?12:10000000))out.push({t:'cargo',r:it.r,v:it.v,...(has(it,'source')?{source:it.source,target:it.target,...(it.dim?{dim:true}:{})}:{}),...(it.por?{por:true}:{})});   /* LİMAN-HARİTA-SEÇİM.0: açık liman çifti host'ta dealQuote / executeDeal ile denetlenir */
      else if(it.t==='warJoin'&&onlyKeys(it,['t','target','front','plan','breakAlly','breakNap'])&&(!has(it,'breakNap')||it.breakNap===true)&&(!has(it,'breakAlly')||it.breakAlly===true&&has(it,'plan'))&&int(it.target,0,63)&&((int(it.front,1,2147483647)&&!has(it,'plan'))||(int(it.plan,1,2147483647)&&!has(it,'front'))))out.push({t:'warJoin',target:it.target,...(it.plan?{plan:it.plan}:{front:it.front}),...(it.breakAlly?{breakAlly:true}:{}),...(it.breakNap?{breakNap:true}:{})});
      else if(it.t==='freight'&&onlyKeys(it,['t','r','v','source','target','every','months','por'])&&porOk(it)&&Commerce.cargoResource(it.r)&&int(it.v,1,isStrategicResource(it.r)?12:1000)&&int(it.source,0,100000)&&int(it.target,0,100000)&&int(it.every,30,180)&&int(it.months,3,120))out.push({...it});
      else if(it.t==='portTransit'&&transitItemOk(it))out.push({...it});
      else if(DIP_TREATY.includes(it.t)&&onlyKeys(it,['t']))out.push({t:it.t});   // MP.6.2: barış + antlaşmalar (motorun dealQuote / executeDeal'i)
      else if((it.t==='vassal'||it.t==='landPromise'||it.t==='fedPeace')&&warItemOk(it))out.push({...it});   // BETA-WAR-GOALS.0
      else if(it.t==='sys'&&onlyKeys(it,['t','id'])&&int(it.id,0,100000))out.push({t:'sys',id:it.id});   /* MP-DEAL-SYS.0: Sistem Devri (motorun 'sys' maddesi) */
      else if(it.t==='tribute'&&onlyKeys(it,['t','r','v'])&&DIP_RES.includes(it.r)&&int(it.v,1,100000))out.push({t:'tribute',r:it.r,v:it.v});   /* MP-DEAL-SYS.0: Haraç (aylık, 10 yıl) */
      else if(it.t==='tech'&&onlyKeys(it,['t','id'])&&typeof it.id==='string'&&it.id.length<=64&&typeof TECHS!=='undefined'&&has(TECHS,it.id))out.push({t:'tech',id:it.id});   /* MP-TECHLUX.0: teknoloji paylaşımı (motorun 'tech' maddesi) */
      else if(it.t==='lux'&&onlyKeys(it,['t','k'])&&typeof it.k==='string'&&typeof LUXURY!=='undefined'&&has(LUXURY,it.k))out.push({t:'lux',k:it.k});   /* MP-TECHLUX.0: lüks mal erişimi (motorun 'lux' maddesi) */
      else if(it.t==='peaceWith'&&onlyKeys(it,['t','target','front'])&&int(it.target,0,63)&&int(it.front,1,2147483647))out.push({t:'peaceWith',target:it.target,front:it.front});   /* MP-DIPLO5 NF-6: Barıştırma (cephe kimliğiyle) */
      else if(it.t==='warOn'&&onlyKeys(it,['t','target','until'])&&int(it.target,0,63)&&(!has(it,'until')||int(it.until,0,100000000)))out.push({t:'warOn',target:it.target,...(has(it,'until')?{until:it.until}:{})});   /* MP-WARON.0: Genel Savaş Sözü (insan veren: son tarihli) */
      else return null;}
    return out;
  }
  /* WAR-COALITION.0 yardımcıları: hedef seçenekleri, şart maddeleri, MP teklifi ↔ hazırlık daveti */
  function coalOptsOk(c){return (c.targets===undefined||warFetihTargetsValid(c.targets)&&c.targets.every(id=>int(id,0,4095)))&&(c.vtype===undefined||typeof c.vtype==='string'&&has(VASSAL_TYPES,c.vtype))&&(c.war===undefined||['none','defense','all'].includes(c.war));}
  function coalOptsOf(c){return c.goal==='fetih'&&Array.isArray(c.targets)?{targets:c.targets.slice()}:c.goal==='boyun'&&c.vtype?{vtype:c.vtype,war:c.war}:null;}
  function coalListOf(c){return c.pack===undefined?c.list:warInviteUnpack(c.pack);}
  function coalListOk(l){return Array.isArray(l)&&l.length>=1&&l.length<=64&&l.every(x=>plain(x)&&onlyKeys(x,['member','give','want','breakAlly','breakNap'])&&(x.breakAlly===undefined||x.breakAlly===true)&&(x.breakNap===undefined||x.breakNap===true)&&int(x.member,0,63)&&(x.give===undefined||coalTermsOk(x.give))&&(x.want===undefined||coalTermsOk(x.want)));}
  function coalTermsOk(l){return Array.isArray(l)&&l.length<=6&&l.every(i=>plain(i)&&(i.t==='passage'&&onlyKeys(i,['t'])||i.t==='res'&&onlyKeys(i,['t','r','v'])&&DIP_RES.includes(i.r)&&int(i.v,1,10000000)));}
  function coalPlanOf(r){const o=dipOffer(r),j=(o.give||[]).concat(o.want||[]).find(i=>i.t==='warJoin'&&i.plan);return j?warPreparation(j.plan):null;}
  function coalMark(r,state,why,counter){const p=coalPlanOf(r);if(!p||!p.invites)return;const member=r.from===p.owner?r.to:r.from;const v=(p.invites||[]).filter(x=>x.member===member).slice(-1)[0];if(!v)return;
    v.state=state;v.at=G.day;v.why=why;if(counter){v.counter=encodeOffer(dipOffer(r));v.offer=r.id;v.human=true;}else delete v.counter;}
  function coalCloseOffers(plan,why){for(const r of D.offers)if(r.status==='pending'){const p=coalPlanOf(r);if(p&&p.id===plan){r.status='invalid';r.why=why;r.finished=G.day;dipNotify(r.to,'Davet kapandı — '+why);}}}
  function dipCheck(c){const g=dipItems(c.give),w=dipItems(c.want);return !!g&&!!w&&g.length+w.length>0&&g.length+w.length<=8;}
  const dipNew=(A,B,give,want)=>sealWarSupportOffer({from:A.id,to:B.id,give,want,born:G.day,expires:G.day+dipLife()});
  const dipOffer=r=>({from:r.from,to:r.to,give:r.give.map(x=>({...x})),want:r.want.map(x=>({...x})),born:r.born,expires:r.expires});
  const dipParty=o=>!!o&&!o.dead&&!o.wild&&!o.crisisSide;
  function dipFind(e,id){const r=D.offers.find(x=>x.id===id);return r&&(r.from===e.id||r.to===e.id)?r:null;}
  /* Gerekçeleri izleyicinin bakışına indir: karşı tarafın stok/teslim satırları (adıyla başlar) gönderilmez. */
  function dipReasons(q,other){const pre=String(other.name)+' → ',all=(q.reasons||[]).map(String),own=all.filter(x=>!x.startsWith(pre));
    if(own.length<all.length)own.push('Karşı taraf bu şartları şu an karşılayamıyor');return own.slice(0,4).map(x=>x.slice(0,160));}
  /* Gönderim kapısı: insan alıcıda yalnız GÖNDERENİN kendi yükümlülükleri denetlenir (karşı tarafın stoğu gizli kalır,
     kabulde dealQuote tam denetler); AI alıcıda tek oyunculu dealSend gibi tam quote. */
  /* MP-DEAL-SYS.0: insan gönderen karşı tarafın sistemini yalnız BİLDİĞİ sahiplikle isteyebilir (Fetih aday kuralı: warGoalSees + oyuncu
     gözlemi); gizli sahiplik gerekçede görünmez. Kendi verdiği sistemin çakışmaları (vaat / Fetih / işgal) gönderene açık yazılır. */
  function dipSysGate(norm,A,B,shown){
    for(const it of norm.want||[])if(it.t==='sys'){const s=G.sys[it.id],known=!!s&&(!!(shown&&shown.has(it.id)&&s.owner===B.id)||!isHumanActor(A)||warGoalSees(A,s,B,A===G.p?null:warHumanKnownOwners(A)));if(!known)return {code:'quote',detail:['Sistem Devri: bu sistemin '+B.name+' devletine ait olduğu bilinmiyor; yalnız sahipliği bilinen sistemler istenebilir']};}
    for(const it of norm.give||[])if(it.t==='sys'){const x=dealSysIssues(A,B,it.id);if(x.length)return {code:'quote',detail:x.slice(0,3).map(m=>'Sistem Devri: '+m)};}
    return null;
  }
  /* MP-TECHLUX.0: karşı taraftan teknoloji / lüks mal istemek İZLENİYOR (istihbarat ≥2) ister (tek oyunculu masa kuralı); karşı teklifte
     karşı tarafın önceki teklifinde açıkça sunduğu madde (shownKeys) bu şart olmadan istenebilir. Gerekçe karşı tarafın varlığını söylemez. */
  function dipAssetGate(norm,A,B,shownKeys){
    if(!isHumanActor(A))return null;
    for(const it of norm.want||[])if((it.t==='tech'||it.t==='lux')&&!(shownKeys&&shownKeys.has(dealItemKey(it)))&&intelOf(A,B.id)<2)
      return {code:'quote',detail:[(it.t==='tech'?'Teknoloji':'Lüks mal')+' istemek için '+B.name+' hakkında İZLENİYOR istihbaratı gerekir']};
    return null;
  }
  /* MP-DIPLO5 NF-6: insan diğer savaşanın onayı ayrı aşamada alınır; teklif / karşı teklif / kabul öncesi quote bu onayı "bekliyor" sayar */
  const dq=o=>typeof peaceWithDefer==='function'?peaceWithDefer(()=>dealQuote(o)):dealQuote(o);
  function dipPeaceWithGate(norm,A,B,shownKeys){
    const items=[...(norm.give||[]).map(it=>[A,B,it]),...(norm.want||[]).map(it=>[B,A,it])].filter(([,,it])=>it.t==='peaceWith');if(!items.length)return null;
    for(const [giver,taker,it] of items){
      if(it.front===undefined)return {code:'quote',detail:['Barıştırma: savaş (cephe) seçilmeli']};
      if(it.target===taker.id)return {code:'quote',detail:['Barıştırma: aracının kendi savaşı için Barış maddesini kullan']};
      if(isHumanActor(A)&&!(shownKeys&&shownKeys.has(dealItemKey(it)))&&!peaceWithChoices(A,giver).some(c=>c.target===it.target&&c.front===it.front))
        return {code:'quote',detail:['Barıştırma: bu savaş bilinmiyor ya da artık sürmüyor']};}   /* gerekçe savaşın varlığını söylemez */
    const hum=items.filter(([giver,taker,it])=>{const t=G.emps[it.target];return t&&t.ai===false&&t.id!==taker.id;});
    if(hum.length>1)return {code:'quote',detail:['Barıştırma: bir teklifte en çok bir insan onayı beklenebilir']};
    return null;
  }
  function dipGate(q,A,B,shown,shownKeys){
    if((q.norm?.want||[]).some(it=>it.dim&&!shownKeys?.has(dealItemKey(it))))return {code:'quote',detail:['Boyutsal sevkiyatı yalnız yükü gönderen seçer']};   /* karşı tarafın kültürü yoklanamaz */
    {const ag=dipAssetGate(q.norm||{},A,B,shownKeys);if(ag)return ag;}
    {const pg=dipPeaceWithGate(q.norm||{},A,B,shownKeys);if(pg)return pg;}   /* MP-DIPLO5 NF-6 */
    /* MP-WARON.0: çok oyunculuda insan veren Genel Savaş Sözü son tarih taşır (kabulde savaş ilan edilmez; savaşı kendi onayıyla açar) */
    for(const [g,list] of [[A,(q.norm||{}).give||[]],[B,(q.norm||{}).want||[]]])for(const it of list)if(it.t==='warOn'&&it.until===undefined&&isHumanActor(g))return {code:'quote',detail:['Genel Savaş Sözü: çok oyunculuda insan oyuncu son tarihli söz verir; kabulde savaş ilan edilmez, savaşı kendi onayıyla açar']};
    {const sg=dipSysGate(q.norm||{},A,B,shown);if(sg)return sg;}   /* shown: karşı teklifte, karşı tarafın önceki teklifinde kendisinin açıkça sunduğu sistemler */
    for(const it of q.norm.give||[])if(it.t==='warJoin'){const known=it.front&&(warCenterIndex(A).some(f=>f.id===it.front)||typeof warHelpOptions==='function'&&warHelpOptions(A,B).some(r=>r.front===it.front)),invited=D.offers.some(r=>r.from===B.id&&r.to===A.id&&r.expires>G.day&&r.give.concat(r.want).some(x=>x.t==='warJoin'&&x.target===it.target&&(it.plan?x.plan===it.plan:x.front===it.front)));if(!known&&!invited)return {code:'no-target',detail:['Bu savaş için bilinen kayıt veya sana gönderilmiş davet gerekli']};}
    if(isHumanActor(B)){const pre=String(B.name)+' → ',bad=(q.reasons||[]).map(String).filter(x=>!x.startsWith(pre)||x.endsWith(WAR_NAP_NEEDS));return bad.length?{code:'quote',detail:bad.slice(0,4)}:null;}
    return q.ok?null:{code:'quote',detail:(q.reasons||[]).slice(0,4).map(String)};
  }
  /* MP-TECHLUX.0: bekleyen teklifte teknoloji / lüks mal maddesinin şu anki uygunluğu (motorun dealQuote kuralları; metin maddeyi adıyla söyler) */
  function dipAssetIssue(giver,taker,it){
    if(it.t==='tech'){const T=TECHS[it.id],n=T?T.n:'teknoloji';if(!giver.techs||!giver.techs[it.id])return n+': veren artık bu teknolojiye sahip değil';if(taker.techs&&taker.techs[it.id])return n+': alıcı bu teknolojiye zaten sahip';const ra=researchAccess(taker,it.id);if(!ra.ok)return n+': alıcı erişemiyor ('+ra.why+')';}
    else if(it.t==='lux'){const L=LUXURY[it.k],n=L?L.n:'lüks mal';if(!giver.luxOwn||!giver.luxOwn[it.k])return n+': veren artık bu lüks malın kaynağına sahip değil';}
    return null;
  }
  function dipNotify(id,m,c){const o=G.emps[id];if(!o)return;if(remoteHuman(o))note(id,m,c);else if(id===hostEmpireId&&opts.hostNotify)opts.hostNotify(m,c);}
  function dipTrim(){const done=D.offers.filter(r=>r.status!=='pending'&&r.status!=='mediating');if(done.length>DIP_KEEP){const drop=new Set(done.slice(0,done.length-DIP_KEEP).map(r=>r.id));D.offers=D.offers.filter(r=>!drop.has(r.id));}}
  /* ═══ MP-DIPLO5 NF-6 — Barıştırma iki aşamalı işlem ═══
     1) Aracı teklifi kabul edilir → kayıt `mediating` (dünya DEĞİŞMEZ, karşılık ödenmez), diğer savaşana (insan) bağlı onay kaydı
        `link` (veren → diğer savaşan, give:[peace]). 2) Diğer savaşan kabul eder → asıl teklif onun onayıyla executeDeal (barış +
        karşılık birlikte, tek işlem); reddeder / süre dolar / savaş başka yolla biter / cephe değişir → ikisi de gerekçeyle kapanır. */
  function peaceWithStart(r,m,A,B){
    const giver=G.emps[m.giver],t=G.emps[m.t],taker=G.emps[m.taker];if(!giver||!t||!taker)return false;
    const L=dipRecord(giver,t,{give:[{t:'peace'}],want:[],born:G.day,expires:G.day+dipLife()},null,isHumanActor(giver)?'human':'ai','pending');L.link=r.id;
    r.status='mediating';r.why='Barıştırma: '+t.name+' onayı bekleniyor';r.med={giver:m.giver,t:m.t,front:m.front,link:L.id};
    dipNotify(t.id,'Barıştırma onayı — '+taker.name+' aracılığıyla '+giver.name+' barış öneriyor (Cephe #'+m.front+')','sci');
    for(const id of [A.id,B.id])dipNotify(id,'Barıştırma: '+t.name+' onayı bekleniyor; onaylarsa barış ve karşılık birlikte uygulanır','sci');
    return true;
  }
  /* MP-SYNC-FED.0 S1: diğer savaşana yalnız genel neden — aracının istihbaratı ve pazarlık maddeleri (asıl teklifin gerekçeleri) gitmez */
  const PW_PUBLIC='Barıştırma koşulları değişti; hiçbir şey uygulanmadı';
  function peaceWithClose(O,why,pub){
    if(!O||!O.med)return;const L=D.offers.find(x=>x.id===O.med.link),pw=pub||PW_PUBLIC;
    if(L&&L.status==='pending'){L.status='invalid';L.finished=G.day;L.why=pw;dipNotify(L.to,'Barıştırma onayı kapandı — '+pw,'war');}
    if(O.status==='mediating'){O.status='invalid';O.finished=G.day;O.why=why;}
    for(const id of [O.from,O.to])dipNotify(id,'Barıştırma kapandı — '+why+' (hiçbir şey uygulanmadı)','war');
  }
  /* MP-SYNC-FED.0 S1: son onay kapısı — asıl teklif (gönderen, alıcı, maddeler) için normal MP kabulüyle AYNI denetimler: dealQuote (diğer
     savaşanın onay yetkisiyle) + dipAssetGate (İstiyorum teknoloji / lüks için İZLENİYOR; karşı tarafın önceki teklifte açıkça sunduğu madde
     istisnası `r.prev` ile, paketle birlikte kalıcı). p38'de son onay yalnız dealQuote çağırıyordu. Dönen `why` yalnız asıl teklifin tarafları içindir. */
  function peaceWithFinalGate(O){
    const m=O.med,A=G.emps[O.from],B=G.emps[O.to];if(!A||!B)return {ok:false,why:'Taraflardan biri artık yok'};
    const q=peaceWithAuthorize([m.giver+'>'+m.t],()=>dealQuote(dipOffer(O)));if(!q.ok)return {ok:false,why:'teklif artık uygulanamıyor ('+String((q.reasons||[])[0]||'koşullar değişti').slice(0,120)+')'};
    const pv=O.prev&&D.offers.find(x=>x.id===O.prev),ag=dipAssetGate({want:O.want},A,B,new Set(pv&&pv.from===B.id?pv.give.map(i=>dealItemKey(i)):[]));
    if(ag)return {ok:false,why:String((ag.detail||[])[0]||'istihbarat şartı artık karşılanmıyor').slice(0,160)};
    return {ok:true};
  }
  function peaceWithLinkReply(e,L,action){
    const O=D.offers.find(x=>x.id===L.link);if(!O||O.status!=='mediating')return false;const m=O.med;
    if(action==='reject'){L.status='rejected';L.finished=G.day;L.why='Reddedildi';peaceWithClose(O,e.name+' barışı reddetti');return true;}
    {const g=peaceWithFinalGate(O);if(!g.ok){L.status='invalid';L.finished=G.day;peaceWithClose(O,g.why);return false;}}   /* MP-SYNC-FED.0 S1 */
    if(!peaceWithAuthorize([m.giver+'>'+m.t],()=>executeDeal(dipOffer(O),'deal:mp71:'+O.id)))return false;
    L.status='accepted';L.finished=G.day;O.status='accepted';O.finished=G.day;O.why='Barıştırma tamamlandı';stats.deals=(stats.deals||0)+1;
    for(const id of [O.from,O.to,L.to])dipNotify(id,'Barıştırma tamamlandı — '+G.emps[m.giver].name+' ile '+G.emps[m.t].name+' barıştı','win');
    return true;
  }
  function dipRecord(A,B,o,prev,by,status,why){
    if(status==='pending')o=sealWarSupportOffer(o);
    const rec={id:D.next++,from:A.id,to:B.id,give:o.give.map(x=>({...x})),want:o.want.map(x=>({...x})),born:o.born,expires:o.expires,
      round:prev?prev.round+1:1,prev:prev?prev.id:null,status,why:why||'',by,cost:dealQuote(o).cost};
    if(status!=='pending')rec.finished=G.day;D.offers.push(rec);dipTrim();return rec;
  }
  /* Teklif/karşı teklif gönder. İnsan alıcı: bekleyen kayıt. AI alıcı: tek oyunculu UI.dealSend ile aynı yol —
     aiRespond → kabulde executeDeal, karşı teklifte AI'nın ayrı kartı (dealQuote ile denetli), retde hiçbir değişiklik. */
  function dipSend(A,B,give,want,prev){
    const o=dipNew(A,B,give,want);
    if(isHumanActor(B)){
      if(prev){prev.status='countered';prev.finished=G.day;}
      const rec=dipRecord(A,B,o,prev,'human','pending');
      dipNotify(B.id,(prev?'Karşı teklif — ':'Yeni teklif — ')+A.name,'sci');return {ok:true,extra:{offer:rec.id}};
    }
    const q=dq(o),r=typeof peaceWithDefer==='function'?peaceWithDefer(()=>aiRespond(B,q.norm)):aiRespond(B,q.norm);
    if(r.v==='kabul'){
      {const pw=peaceWithHumanItems(q.norm);if(pw.length){if(prev){prev.status='countered';prev.finished=G.day;}const rec=dipRecord(A,B,o,prev,'human','pending');return peaceWithStart(rec,pw[0],A,B)?{ok:true,extra:{offer:rec.id,ai:'kabul',mediating:true}}:false;}}   /* MP-DIPLO5 NF-6 */
      if(!executeDeal(q.norm))return false;                              // dünya değişmedi; MP kaydı da yazılmaz
      if(prev){prev.status='countered';prev.finished=G.day;}
      const rec=dipRecord(A,B,o,prev,'human','accepted','Kabul edildi');stats.deals=(stats.deals||0)+1;
      dipNotify(A.id,'Anlaşma imzalandı — '+B.name,'win');return {ok:true,extra:{offer:rec.id,ai:'kabul'}};
    }
    if(prev){prev.status='countered';prev.finished=G.day;}
    if(r.v==='karsi'&&Array.isArray(r.add)&&r.add.length){
      const c={from:B.id,to:A.id,give:o.want.map(x=>({...x})),want:o.give.concat(r.add).map(x=>({...x})),born:G.day,expires:G.day+dipLife()};
      if(dealQuote(c).ok){const rec=dipRecord(A,B,o,prev,'human','countered',String(r.why||'').slice(0,240));
        const cr=dipRecord(B,A,c,rec,'ai','pending');dipNotify(A.id,'Karşı teklif — '+B.name,'sci');return {ok:true,extra:{offer:rec.id,ai:'karsi',counter:cr.id}};}
      const rec=dipRecord(A,B,o,prev,'human','rejected','Karşı teklif uygulanamıyor');return {ok:true,extra:{offer:rec.id,ai:'red'}};
    }
    const rec=dipRecord(A,B,o,prev,'human','rejected',String(r.why||'Reddedildi').slice(0,240));return {ok:true,extra:{offer:rec.id,ai:'red'}};
  }
  /* AI → uzak insan: AI'nın kendi kararıyla çağırdığı aiNegotiate burada insan kutusuna yönlendirilir; AI insan adına karar vermez. */
  function aiToHuman(a,b,give,want){
    const none={tur:0,karar:null,uygulandi:false,why:'',karsi:null};
    stats.blockedAI++;                                                    // AI'nın insan adına kararı yine engellendi; karar insana yönlendirildi
    if(!dipParty(a)||!dipParty(b)||!a.ai)return none;
    const o=dipNew(a,b,(give||[]).map(x=>({...x})),(want||[]).map(x=>({...x})));
    const q=dealQuote(o);if(!q.ok)return {...none,karar:'gecersiz',why:(q.reasons&&q.reasons[0])||''};
    const terms=x=>canon([x.give.map(canon).sort(),x.want.map(canon).sort()]),sig=terms(o),pend=D.offers.filter(r=>r.status==='pending'&&r.from===a.id&&r.to===b.id);
    if(pend.some(r=>terms(dipOffer(r))===sig)||pend.length>=3)return {...none,karar:'bekle',why:'İnsan oyuncuda bekleyen teklif var'};
    // Only AI-origin rejections use the existing SP refusal window. Human
    // negotiations remain unrestricted; terms/order, not timestamps, identify a repeat.
    if(D.offers.some(r=>r.by==='ai'&&r.status==='rejected'&&r.from===a.id&&r.to===b.id&&
      G.day<(r.finished??r.born)+PLAYER_OFFER_REFUSAL_DAYS&&terms(dipOffer(r))===sig))
      return {...none,karar:'bekle',why:'Reddedilen aynı AI önerisi yeniden değerlendirme bekliyor'};
    dipRecord(a,b,o,null,'ai','pending');stats.aiOffers=(stats.aiOffers||0)+1;dipNotify(b.id,'Yeni teklif — '+a.name,'sci');
    return {tur:1,karar:'bekle',uygulandi:false,why:'İnsan oyuncunun kararı bekleniyor',karsi:null};
  }
  /* oyun zamanıyla ömür ve geçerlilik süpürmesi (her yayında) */
  function dipSweep(){
    for(const q of SQ)if(q.status==='pending'&&G.day>=q.expires)q.status='expired';   // MP.6.2 statüko teklifleri
    for(const O of D.offers){if(O.status!=='mediating'||!O.med)continue;const m=O.med,L=D.offers.find(x=>x.id===m.link),g=G.emps[m.giver],t=G.emps[m.t];   /* MP-DIPLO5 NF-6 */
      if(!g||!t||g.dead||t.dead)peaceWithClose(O,'Savaşan taraflardan biri artık yok');
      else if(peaceWithFront(g,t)!==m.front)peaceWithClose(O,'Savaş başka yolla bitti ya da cephe değişti');
      else if(!L||L.status!=='pending'||G.day>L.expires)peaceWithClose(O,'Barış onayı alınamadı (süre doldu)');
      else{const g=peaceWithFinalGate(O);if(!g.ok)peaceWithClose(O,g.why);}}   /* MP-SYNC-FED.0 S1 */
    for(const r of D.offers){if(r.status!=='pending')continue;const a=G.emps[r.from],b=G.emps[r.to];
      if(G.day>r.expires){r.status='expired';r.finished=G.day;r.why='Süre doldu';dipNotify(r.from,'Teklif süresi doldu — '+(b?b.name:''));dipNotify(r.to,'Teklif süresi doldu — '+(a?a.name:''));}
      else if(!dipParty(a)||!dipParty(b)||!a.contact[b.id]||!b.contact[a.id]){r.status='invalid';r.finished=G.day;r.why='Taraflardan biri artık anlaşma yapamaz';
        dipNotify(r.from,'Teklif geçersizleşti');dipNotify(r.to,'Teklif geçersizleşti');}
      else if(typeof dealInstantGoodsIssue==='function'&&dealInstantGoodsIssue(r.give.concat(r.want))){r.status='invalid';r.finished=G.day;r.why=dealInstantGoodsIssue(r.give.concat(r.want));   /* P59-BORSA-İLAN.0 R1: eski paketteki anlık normal mal / ticari haraç */
        dipNotify(r.from,'Teklif geçersizleşti — '+r.why,'war');dipNotify(r.to,'Teklif geçersizleşti — '+r.why,'war');}
      else if([[a,b,r.give],[b,a,r.want]].some(([giver,taker,items])=>items.some(it=>it.t==='warJoin'&&!warSupportGate(giver,taker,it).ok))){r.status='invalid';r.finished=G.day;r.why='Hedef savaş veya katılım koşulları değişti';dipNotify(r.from,r.why);dipNotify(r.to,r.why);}
      else if([[a,b,r.give],[b,a,r.want]].some(([giver,taker,items])=>items.some(it=>it.t==='sys'&&dealSysIssues(giver,taker,it.id).length))){r.status='invalid';r.finished=G.day;r.why='Sistem Devri artık uygulanamıyor (devredilecek sistemin durumu değişti)';   /* MP-DEAL-SYS.0 */
        for(const [giver,taker,items] of [[a,b,r.give],[b,a,r.want]])for(const it of items)if(it.t==='sys'){const x=dealSysIssues(giver,taker,it.id);if(x.length){dipNotify(giver.id,'Teklif geçersizleşti — Sistem Devri: '+x[0],'war');dipNotify(taker.id,'Teklif geçersizleşti — '+r.why,'war');}}}
else if([[a,b,r.give],[b,a,r.want]].some(([giver,taker,items])=>items.some(it=>dipAssetIssue(giver,taker,it)))){r.status='invalid';r.finished=G.day;r.why='Teknoloji / lüks mal koşulu değişti';   /* MP-TECHLUX.0 */
        for(const [giver,taker,items] of [[a,b,r.give],[b,a,r.want]])for(const it of items){const x=dipAssetIssue(giver,taker,it);if(x){dipNotify(giver.id,'Teklif geçersizleşti — '+x,'war');dipNotify(taker.id,'Teklif geçersizleşti — '+x,'war');}}}
else if([[a,b,r.give],[b,a,r.want]].some(([giver,taker,items])=>items.some(it=>it.t==='warOn'&&it.until!==undefined&&giver.ai===false&&!warPledgeGate(giver,taker,it).ok))){r.status='invalid';r.finished=G.day;r.why='Genel Savaş Sözü artık uygulanamıyor';   /* MP-WARON.0 */
        for(const [giver,taker,items] of [[a,b,r.give],[b,a,r.want]])for(const it of items)if(it.t==='warOn'&&it.until!==undefined&&giver.ai===false){const g=warPledgeGate(giver,taker,it);if(!g.ok){dipNotify(giver.id,'Teklif geçersizleşti — Savaş sözü: '+g.why,'war');dipNotify(taker.id,'Teklif geçersizleşti — '+r.why+': '+g.why,'war');}}}
else if([[a,b,r.give],[b,a,r.want]].some(([giver,taker,items])=>items.some(it=>it.t==='peaceWith'&&it.front!==undefined&&peaceWithFront(giver,G.emps[it.target])!==it.front))){r.status='invalid';r.finished=G.day;r.why='Barıştırma: savaş başka yolla bitti';   /* MP-DIPLO5 NF-6 */
        dipNotify(r.from,'Teklif geçersizleşti — '+r.why,'war');dipNotify(r.to,'Teklif geçersizleşti — '+r.why,'war');}
else if(warSupportOfferStale(r)){r.status='invalid';r.finished=G.day;r.why=warSupportStaleWhy(r);
        dipNotify(r.from,r.why,'war');dipNotify(r.to,r.why,'war');}
else if(r.give.concat(r.want).some(it=>it.t!=='res'&&treatyAlreadyActive(a,b,it))){r.status='invalid';r.finished=G.day;r.why='Bu anlaşma artık yürürlükte';   // ör. barış başka teklifle imzalandı
        dipNotify(r.from,'Teklif geçersizleşti — anlaşma zaten yürürlükte');dipNotify(r.to,'Teklif geçersizleşti — anlaşma zaten yürürlükte');}}
  }
  /* Oyuncuya özel diplomasi görünümü: yalnız tarafı olduğu teklifler ve temas kurduğu devletler. */
  function dipView(e){
    const nm=id=>G.emps[id]?String(G.emps[id].name):'?',lb=({roster,nap,...it})=>({...it,l:String(dealLabel(it,e)).replace(/<[^>]*>/g,'').slice(0,it.t==='warJoin'?260:90)});
    const offers=D.offers.filter(r=>r.from===e.id||r.to===e.id).slice(-40).map(r=>({id:r.id,from:r.from,to:r.to,fn:nm(r.from),tn:nm(r.to),give:r.give.map(lb),want:r.want.map(lb),
      born:Math.floor(r.born),expires:Math.floor(r.expires),round:r.round,prev:r.prev,status:r.status,why:r.why,by:r.by,cost:r.cost,
      ...(r.link?{link:1,mn:(()=>{const O=D.offers.find(x=>x.id===r.link);return O?nm(O.med&&O.med.giver===O.from?O.to:O.from):'';})()}:{}),...(r.med?{med:{t:r.med.t,tn:nm(r.med.t),front:r.med.front}}:{})}));   /* MP-DIPLO5 NF-6 */
    const contacts=G.emps.filter(o=>o!==e&&dipParty(o)&&e.contact[o.id]).map(o=>{const sq=e.war[o.id]?canStatusQuo(e,o):null;   // MP.6.2: statüko kapısı host'ta (misafirin işgal verisi eksik)
      return {id:o.id,n:nm(o.id),col:o.col,h:isHumanActor(o)?1:0,rel:Math.round(e.rel[o.id]||0),bl:diploBlocked(e,o)?1:0,war:e.war[o.id]?1:0,peace:e.war[o.id]&&canPeace(e,o)?1:0,
        ...(sq?{sq:sq.ok?1:0,sqw:sq.ok?'':String(sq.why||'').slice(0,160)}:{})};});
    const sq=SQ.filter(q=>q.from===e.id||q.to===e.id).slice(-20).map(q=>({...q,fn:nm(q.from),tn:nm(q.to)}));   // MP.6.2: yalnız taraflara
    return {offers,contacts,life:dipLife(),rounds:DIP_ROUNDS,sq};   // gün: clock.day (her gün dip bölümünü yeniden göndermemek için)
  }

  /* ═══ MP.3.1 federasyon / vasallık: görünüm, önizleme, bildirim ═══ */
  const polParty=o=>!!o&&!o.dead&&!o.wild&&!o.crisisSide;
  const polWhy=q=>({code:'fed',detail:[String(q.why||'').slice(0,200)]});
  const polName=(e,id)=>id===e.id||(e.contact&&e.contact[id])?String(G.emps[id]?.name||'?'):null;   // temassız devlet adı gitmez
  const VAS_KEYS=['tax','science','defense','war','autonomy','duration','renegotiate','sensors'];
  function vasTermsShape(t){
    if(!plain(t)||!onlyKeys(t,VAS_KEYS))return false;
    if(t.tax!==undefined&&(!plain(t.tax)||!onlyKeys(t.tax,['ene','min','ala','yiy','tuk'])||Object.values(t.tax).some(x=>typeof x!=='number'||!Number.isFinite(x))))return false;
    for(const k of ['science'])if(t[k]!==undefined&&(typeof t[k]!=='number'||!Number.isFinite(t[k])))return false;
    for(const k of ['defense','sensors'])if(t[k]!==undefined&&typeof t[k]!=='boolean')return false;
    for(const k of ['war','autonomy'])if(t[k]!==undefined&&typeof t[k]!=='string')return false;
    for(const k of ['duration','renegotiate'])if(t[k]!==undefined&&!Number.isSafeInteger(t[k]))return false;
    return true;
  }
  /* Arayüzün sunduğu seçenekler: küçük bir ızgara, her değer motorun vassalTerms'ünden geçenlerle süzülür (yeni sınır icat edilmez). */
  let vasLimCache=null;
  function vasLimits(){
    if(vasLimCache)return vasLimCache;const grid=[0,.05,.1,.15,.2,.25,.3],out={};
    for(const [k,T] of Object.entries(VASSAL_TYPES)){const d=vassalDefaultTerms(k),ok=t=>!!vassalTerms(k,t);
      out[k]={n:T.n,d:T.d,def:d,tax:grid.filter(x=>ok({...d,tax:{...d.tax,ene:x}})),science:grid.filter(x=>ok({...d,science:x})),
        war:['none','defense','all'].filter(w=>ok({...d,war:w})),autonomy:['free','consent'].filter(a=>ok({...d,autonomy:a})),
        duration:[0,12,24,60,120,240].filter(n=>ok({...d,duration:n})),renegotiate:[12,24,60].filter(n=>ok({...d,renegotiate:n}))};}
    return vasLimCache=out;
  }
  function vasCtr(e,c,sub){if(!c)return null;const lord=G.emps[c.lord];
    return {lord:c.lord,ln:polName(e,c.lord),sub:sub.id,sn:polName(e,sub.id),type:c.type,tn:VASSAL_TYPES[c.type]?.n||c.type,terms:c.terms,started:Math.floor(c.started),
      expires:c.expires===null?null:Math.floor(c.expires),reneg:Math.floor(c.started+c.terms.renegotiate*30),rev:c.revision||0,legacy:!!c.legacy,
      est:Object.fromEntries(Object.entries(vassalEstimate(sub,c.terms)).map(([k,v])=>[k,r1(v)])),lh:isHumanActor(lord)?1:0,sh:isHumanActor(sub)?1:0};}
  function vasTalk(e,q){
    return {id:q.id,lord:q.lord,sub:q.sub,ln:polName(e,q.lord),sn:polName(e,q.sub),kind:q.kind,mode:q.mode,type:q.type,tn:VASSAL_TYPES[q.type]?.n||q.type,terms:q.terms,
      from:q.from,to:q.to,born:Math.floor(q.born),expires:Math.floor(q.expires),round:q.round,status:q.status,why:String(q.why||'').slice(0,240),
      hist:(q.history||[]).map(h=>({day:Math.floor(h.day),by:h.by,action:h.action,why:String(h.why||'').slice(0,240),...(h.terms?{terms:h.terms}:{})})),paid:q.paid||{}};
  }
  /* Vasallık önizlemesi: yalnız motorun saf denetimleri (vassalTerms, canDemandVassal / canSeekProtection, bekleme, Etki) ve motor sabitleri.
     Son karar gönderimde vassalOffer'dadır. Karşı tarafın geliri gizlidir: tahmin yalnız vasal kendisiyse verilir. */
  function vasQuote(e,o,mode,type,raw){
    const existing=mode==='renew'||mode==='release',sub=existing?(e.overlord===o.id?e:o.overlord===e.id?o:null):mode==='demand'?o:e;
    const terms=vassalTerms(type,raw),cost=mode==='demand'?VASSAL_DEMAND_COST:mode==='seek'?VASSAL_SEEK_COST:mode==='release'?40:60,reasons=[];
    if(!terms)reasons.push('Bu vasal türü için hükümler geçersiz');
    if(existing&&!sub)reasons.push('Geçerli sözleşme yok');
    if(mode==='release'&&sub!==e)reasons.push('Barışçıl bağımsızlığı vasal talep eder');
    const c=existing&&sub?vassalContractOf(sub):null;
    if(mode==='renew'&&c&&G.day<c.started+c.terms.renegotiate*30)reasons.push('Yeniden müzakere tarihi gelmedi (gün '+Math.floor(c.started+c.terms.renegotiate*30)+')');
    if(!existing){const g=mode==='demand'?canDemandVassal(e,o):canSeekProtection(e,o);if(!g.ok)reasons.push(String(g.why));}
    else if(e.war[o.id]||isPurifier(e)||isPurifier(o))reasons.push('Savaş veya doktrin müzakereye engel');
    if(sub&&sub.vassalTalk&&sub.vassalTalk.status==='pending'&&G.day<sub.vassalTalk.expires)reasons.push('Bu vasal için zaten bekleyen müzakere var');
    if(sub&&(sub._vassalTalkAfter||0)>G.day)reasons.push('Müzakere soğuma süresi devam ediyor');
    if((e.res.etk||0)<cost)reasons.push(cost+' Etki gerekir');
    return {ok:!reasons.length,reasons:[...new Set(reasons)].slice(0,6),cost,etk:Math.floor(e.res.etk||0),terms,life:180,rounds:3,
      est:sub===e&&terms?Object.fromEntries(Object.entries(vassalEstimate(e,terms)).map(([k,v])=>[k,r1(v)])):null};
  }
  function fedVoteView(e,f){
    const v=f.vote;if(!v)return null;const c=fedVoteCounts(f),L=fedVoteLaw(v)||{n:String(v.law),d:''};
    return {token:fedVoteToken(v),n:L.n,d:L.d||'',kind:v.kind,motion:v.motion||null,repeal:!!v.repeal,target:v.target??null,tn:v.target!==undefined?polName(e,v.target):null,
      proposer:v.proposer,pn:v.proposer!==null?polName(e,v.proposer):null,opened:Math.floor(v.opened),expires:Math.floor(v.expires),
      yes:c.eligible.filter(id=>v.yes.includes(id)),no:c.eligible.filter(id=>v.no.includes(id)),waiting:c.waiting,eligible:c.eligible,w:c.weights,
      cy:c.yes,cn:c.no,total:Math.round(c.total*1000)/1000,rule:fedVoteRule(f,c),mode:v.ballotSnapshot?.mode||fedBallot(f),
      mine:c.waiting.includes(e.id)?'wait':v.yes.includes(e.id)?'yes':v.no.includes(e.id)?'no':'none'};
  }
  function polView(e){
    if(e.dead)return null;const f=findFed(e),lawName=k=>(FED_LAWS[k]||FED_INNER_LAWS[k]||{}).n||k,B=k=>({k,n:FED_BALLOTS[k]?.n||k,d:FED_BALLOTS[k]?.d||''});
    let fed=null;
    if(f){const w=f.vote?fedVoteCounts(f).weights:fedLiveWeights(f),lv=f.lastVote;
      fed={id:f.id,n:f.name,type:{k:f.type,n:fedType(f).n,d:fedType(f).d},leader:f.leader,founder:f.founder,ballot:B(fedBallot(f)),duty:fedDutyText(f),
        cohesion:Math.round(fedCohesion(f)),charter:fedCharter(f),founded:Math.floor(f.founded||0),
        members:f.members.map(id=>({id,n:polName(e,id)||'?',col:G.emps[id]?.col,h:isHumanActor(G.emps[id])?1:0,w:w[id]||1})),
        laws:Object.keys(f.laws||{}).filter(k=>f.laws[k]).map(k=>({k,n:lawName(k)})),
        lawsOpen:[...Object.keys(FED_LAWS),...Object.keys(FED_INNER_LAWS)].map(k=>{const on=!!(f.laws&&f.laws[k]),q=canFedLaw(e,k,on);return {k,n:lawName(k),d:String((FED_LAWS[k]||FED_INNER_LAWS[k]).d||'').slice(0,200),on:on?1:0,cost:fedLawCost(k,on),ok:q.ok?1:0,why:q.ok?'':String(q.why||'').slice(0,160)};}),
        vote:fedVoteView(e,f),
        last:lv?{id:lv.id,n:(fedVoteLaw(lv)||{n:String(lv.law)}).n,passed:!!lv.passed,yes:lv.yes,no:lv.no,abstain:lv.abstain,day:Math.floor(lv.day),why:String(lv.why||'').slice(0,200),rule:String(lv.rule||'').slice(0,200)}:null,
        invites:Object.entries(f.invites||{}).map(([id,inv])=>({id:+id,n:polName(e,+id),expires:Math.floor(inv.expires),by:inv.by})),
        /* MP.6.2: üye kabul önergesi kapısı host'ta (adayın ittifak bağları misafirin aynasında yok) */
        admit:G.emps.filter(o=>o!==e&&!o.dead&&!o.wild&&e.contact[o.id]&&!f.members.includes(o.id)).map(o=>{const q=canFedMotion(e,'admit',{target:o.id});return {id:o.id,ok:q.ok?1:0,why:q.ok?'':String(q.why||'').slice(0,160)};}),
        /* MP-SYNC-FED.1 NF-9: savunma çağrıları host'ta aynı işlevle (misafirin aynasında diğer üyelerin savaşları yok) */
        defCalls:typeof fedDefenseCalls==='function'?fedDefenseCalls(e).slice(0,24):[],
        leaveWait:720};
    }
    const invites=(G.feds||[]).filter(x=>x.invites&&x.invites[e.id]).map(x=>{const inv=x.invites[e.id],g=fedAdmissionGate(x,e);
      return {fid:x.id,n:x.name,type:fedType(x).n,ballot:B(fedBallot(x)),duty:fedDutyText(x),size:x.members.length,members:x.members.map(id=>polName(e,id)).filter(Boolean),
        expires:Math.floor(inv.expires),by:inv.by,bn:polName(e,inv.by),valid:inv.terms===fedCharterKey(x)&&inv.expires>G.day?1:0,gate:g.ok?'':String(g.why)};});
    const apps=[];for(const x of G.feds||[])for(const [tok,row] of Object.entries(x.admissionResults||{}))if(row.target===e.id)apps.push({fid:x.id,n:x.name,token:tok,status:row.status,why:String(row.why||'').slice(0,240),day:Math.floor(row.updated||0)});
    const others=f?[]:(G.feds||[]).map(x=>{const vias=x.members.filter(id=>id!==e.id&&e.contact[id]&&G.emps[id]&&!G.emps[id].dead);if(!vias.length)return null;
      return {fid:x.id,n:x.name,type:fedType(x).n,ballot:B(fedBallot(x)),size:x.members.length,
        vias:vias.map(id=>{const q=canRequestFederation(e,G.emps[id]);return {id,n:polName(e,id),ok:q.ok?1:0,why:q.ok?'':String(q.why||'').slice(0,160)};})};}).filter(Boolean);
    const lord=overlordOf(e);
    const talks=G.emps.filter(s=>s.vassalTalk&&(s.vassalTalk.lord===e.id||s.vassalTalk.sub===e.id)).map(s=>vasTalk(e,s.vassalTalk));
    const vas={lord:lord?vasCtr(e,vassalContractOf(e),e):null,subs:vassalsOf(e).map(s=>vasCtr(e,vassalContractOf(s),s)),talks,
      cand:G.emps.filter(o=>o!==e&&polParty(o)&&e.contact[o.id]).map(o=>{const d=canDemandVassal(e,o),k=canSeekProtection(e,o);
        return {id:o.id,n:o.name,h:isHumanActor(o)?1:0,demand:d.ok?'':String(d.why).slice(0,160),seek:k.ok?'':String(k.why).slice(0,160)};}),
      costs:{demand:VASSAL_DEMAND_COST,seek:VASSAL_SEEK_COST,renew:60,release:40,counter:20},lim:vasLimits(),free:Math.max(0,Math.floor(((e.freeUntil||0)-(G.memAge||0))))};
    return {fed,invites,apps,others,canFound:!f&&!isVassal(e)?{cost:fedFoundCost(e),types:Object.entries(FED_TYPES).map(([k,t])=>({k,n:t.n,d:t.d})),ballots:Object.keys(FED_BALLOTS).filter(k=>k!=='weighted').map(B)}:null,vas};
  }
  /* Kişisel siyasi bildirimler: yalnız uzak insanlar (host'unkiler motorun kendi arayüzünde). Yalnız okur; ilk geçişte sessizce tohumlanır. */
  const polSeen=new Map();
  function polSweep(){
    for(const [eid] of S.slots){const e=G.emps[eid];if(!remoteHuman(e)||e.dead)continue;
      let seen=polSeen.get(eid),first=false;if(!seen){seen=new Set();polSeen.set(eid,seen);first=true;}
      const say2=(k,m,c)=>{if(seen.has(k))return;seen.add(k);if(!first)note(eid,m,c);};
      const f=findFed(e);say2('fed:'+(f?f.id:'none')+':'+(e._fedLeaveUntil||0),f?'Federasyon üyeliği — '+f.name:'Federasyon üyeliğin yok','sci');
      if(f){const v=f.vote;if(v&&fedVoteCounts(f).waiting.includes(eid))say2('v:'+f.id+':'+fedVoteToken(v),'Federasyon oylaması başladı — '+((fedVoteLaw(v)||{}).n||v.law)+' · oyunu ver','sci');
        const lv=f.lastVote;if(lv)say2('r:'+f.id+':'+lv.id+':'+lv.day,'Oylama sonucu — '+((fedVoteLaw(lv)||{}).n||lv.law)+': '+(lv.passed?'KABUL':'RED')+' ('+lv.yes+' evet / '+lv.no+' hayır)',lv.passed?'win':'');}
      for(const x of G.feds||[]){const inv=x.invites&&x.invites[eid];if(inv)say2('i:'+x.id+':'+inv.expires,'Federasyon daveti — '+x.name,'sci');
        for(const [tok,row] of Object.entries(x.admissionResults||{}))if(row.target===eid)say2('a:'+x.id+':'+tok+':'+row.status,'Üyelik başvurusu — '+x.name+': '+row.why,row.status==='accepted'?'win':'');}
      for(const s of G.emps){const q=s.vassalTalk;if(!q||(q.lord!==eid&&q.sub!==eid))continue;const other=G.emps[q.lord===eid?q.sub:q.lord];
        if(q.status==='pending'&&q.to===eid)say2('t:'+q.id+':'+q.round,(q.kind==='release'?'Bağımsızlık talebi':q.round>1?'Vasallık karşı teklifi':'Vasallık teklifi')+' — '+(other?other.name:''),'sci');
        if(q.status!=='pending')say2('tf:'+q.id+':'+q.status,'Vasallık müzakeresi: '+({accepted:'kabul edildi',rejected:'reddedildi',expired:'süresi doldu',invalid:'geçersizleşti'}[q.status]||q.status)+' — '+(other?other.name:''),q.status==='accepted'?'win':'');}
      const lord=overlordOf(e),vc=e.vassalContract;say2('lord:'+(lord?lord.id:'none')+':'+(vc?vc.revision+':'+vc.status:''),lord?'Vasallık başladı — senyör '+lord.name:'Bağımsızsın','sci');
    }
  }

  function result(p,conn,msg,status,code,extra){
    const r={v:PROTOCOL,type:'result',seq:msg.seq,cid:msg.cid,status,code:code||null,rev:S.worldRevision,...(extra||{})};
    if(p&&typeof msg.cid==='string'){p.results.set(msg.cid,r);if(p.results.size>RESULT_CACHE)p.results.delete(p.results.keys().next().value);}
    if(status!=='ok'){stats.rejected++;if(['not-owner','forged-empire','no-empire','not-joined'].includes(code))stats.unauthorized++;}
    out(conn,r);return r;
  }
  function runCommand(conn,msg){
    const t0=now(),p=playerOf(conn);
    if(!p)return result(null,conn,msg,'rejected','not-joined');
    if(p.results.has(msg.cid)){stats.duplicate++;const old=p.results.get(msg.cid);out(conn,{...old,dup:1});return old;}
    const ordered=ORDERED_COMMAND_ID.exec(msg.cid);
    if(msg.cid.startsWith('j1_')&&(!ordered||Number(ordered[1])!==msg.seq||msg.seq<=p.lastSeq)){
      return result(null,conn,msg,'rejected',UNKNOWN_COMMAND);
    }
    const legacy=p.legacyCommands;
    const definition=typeof msg.cmd?.kind==='string'?COMMANDS[msg.cmd.kind]:null;
    const legacyMutation=!ordered&&definition&&!definition.ro;
    // Eski istemcilerin kimliğinde ilk sıra yok. Bilinen tekrarları ve kimliği doğrulanamayan eski kayıtları kapalı tut.
    if(legacy?.has(msg.cid)||legacyMutation&&(legacy===null||legacy?.size>=LEGACY_COMMAND_LIMIT)){
      return result(null,conn,msg,'rejected',UNKNOWN_COMMAND);
    }
    if(msg.seq<=p.lastSeq){stats.stale++;return result(null,conn,msg,'rejected','stale-seq');}   // önbelleğe girmez: cid eskisini ezmesin
    p.lastSeq=msg.seq;p.lastSeen=now();
    if(L&&!['ingame','paused'].includes(L.phase))return result(p,conn,msg,'rejected','not-started');   // duraklatmada 'paused' (aşağıda) döner
    if(p.empireId===null)return result(p,conn,msg,'rejected','no-empire');
    if(has(msg,'empire')&&msg.empire!==p.empireId)return result(p,conn,msg,'rejected','forged-empire');
    if(S.paused)return result(p,conn,msg,'rejected','paused');
    if(p.guard&&!(plain(msg.cmd)&&(msg.cmd.kind==='speed'||COMMANDS[msg.cmd.kind]&&COMMANDS[msg.cmd.kind].ro)))return result(p,conn,msg,'rejected','guard-active');   // MP-P0-DESYNC2: koruma sürerken tek denetleyici host'un geri çekilmesidir
    if(legacyMutation)legacy.add(msg.cid);
    const x=execute(p.playerId,p.empireId,msg.cmd);
    if(!x.ok)return result(p,conn,msg,'rejected',x.code,x.detail?{detail:x.detail}:undefined);
    const r=result(p,conn,msg,'ok',null,x.extra?{extra:x.extra}:undefined);if(x.ro)return r;stats.commandMs.push(now()-t0);
    publish();                                   // sonuç herkese kendi filtresiyle yansır
    return r;
  }
  /* Ortak komut yürütücü: ağdan gelen misafir (runCommand) ve host'un yerel paneli (local) AYNI yoldan geçer.
     MP.3: why() {code,detail} dönebilir (oyuncuya kendi bakışından gerekçe); apply() {ok,extra} dönebilir. */
  function execute(playerId,empireId,c){
    if(!plain(c)||typeof c.kind!=='string'||!(c.kind in COMMANDS))return {ok:false,code:'unknown-kind'};
    const def=COMMANDS[c.kind];
    if(!onlyKeys(c,def.keys)||!def.check(c))return {ok:false,code:'bad-params'};
    const e=G.emps[empireId];
    if(!e||e.dead)return {ok:false,code:'empire-dead'};
    const at=def.locate?def.locate(e,c):locate(e,c);if(at.err)return {ok:false,code:at.err};
    const why=def.why(e,at,c);if(why)return {ok:false,code:'rules:'+(why.code||why),detail:why.detail};
    if(def.ro)return {ok:true,ro:true,extra:def.apply(e,at,c).extra};   // salt okuma: durum değişmez, dergiye girmez
    const records=txCaptureGraph(def.roots(e,at)),rng=RND_STATE;let res;
    /* MP.6.1: motorun "oyuncu" bildirimleri (ör. doColonize → say, !e.ai) uzak insanın komutunda host günlüğüne değil o
       oyuncunun kendi bildirim listesine gider (MP.2 researchTick korumasıyla aynı yol). */
    const s0=typeof say==='function'?say:null,routeSay=s0&&def.say==='actor'&&remoteHuman(e);curActor=playerId;   // yalnız MP.6.1 komutları: eski komutların Save8 baytları aynı kalır
    if(routeSay)say=function(m,cl){note(e.id,m,cl);};
    /* MP.7.3: motorun oyuncuya yönelik olay penceresi (UI.eventArt; ör. !e.ai) uzak insanın komutunda host ekranında açılmaz, o oyuncunun listesine gider */
    const ea0=routeSay&&typeof UI!=='undefined'&&typeof UI.eventArt==='function'?UI.eventArt:null;if(ea0)UI.eventArt=function(art,title,text,cl){note(e.id,String(title||'')+' — '+String(text||'').replace(/<[^>]*>/g,'').slice(0,200),cl);};
    try{res=def.apply(e,at,c);}catch(err){txRestoreGraph(records);rndSeed(rng);return {ok:false,code:'error'};}
    finally{if(routeSay)say=s0;if(ea0)UI.eventArt=ea0;curActor=null;}
    if(!(res===true||(res&&res.ok))){txRestoreGraph(records);rndSeed(rng);   // MP.3.1: motorun kendi gerekçesi (ör. vassalOffer) ayrıntı olarak döner
      return res&&typeof res.why==='string'?{ok:false,code:'rules:engine',detail:[res.why.slice(0,200)]}:{ok:false,code:'rules'};}
    stats.applied++;S.worldRevision++;S.journal.push({rev:S.worldRevision,day:G.day,playerId,empireId,cmd:JSON.parse(JSON.stringify(c))});
    return {ok:true,extra:res&&res.extra};
  }
  /* MP.3: host'un kendi devleti için yerel komut (host paneli). Ağ kimliği yok; aynı kurallar, aynı denetimler. */
  function local(c){
    if(L&&!['ingame','paused'].includes(L.phase))return {ok:false,code:'not-started'};
    if(S.paused)return {ok:false,code:'paused'};
    const x=execute('host',hostEmpireId,c);if(x.ok&&!x.ro)publish();return x;
  }

  /* ---------- ağ mesajları: yalnız bu tablo ---------- */
  const HANDLERS=table({
    hello(conn,m){
      if(!onlyKeys(m,['v','type','name','token'])||typeof m.name!=='string'||(m.token!==undefined&&(typeof m.token!=='string'||!/^[a-f0-9]{32}$/.test(m.token))))
        return out(conn,{v:PROTOCOL,type:'error',code:'bad-hello'});
      const name=m.name.replace(/[\u0000-\u001f<>]/g,'').slice(0,24)||'Oyuncu';
      let p=m.token?[...S.players.values()].find(x=>x.token&&x.token===m.token):null;
      /* MP.4: kayıttan dönen oyuncu. Kayıtta jeton yok, yalnız tuzlu SHA-256 özeti var; eşleşirse yeni jeton verilir. */
      if(!p&&m.token&&(!L||!L.banned.has(m.token))){p=[...S.players.values()].find(x=>x.auth&&x.auth.hash===sha256(x.auth.salt+':'+m.token))||null;
        if(p){p.token=random(16);p.auth=null;p.verified='token';}}
      if(L){
        const deny=code=>{out(conn,{v:PROTOCOL,type:'error',code});kick(conn,code);};
        if(L.phase==='closed')return deny('room-closed');
        if(m.token&&L.banned.has(m.token))return deny('kicked');
        if(!p&&['starting','ingame','paused'].includes(L.phase)){
          /* MP.4: kayıttan sürüyor ve dönmeyen koltuk var — jetonsuz ilk selamda oyuncu kaydı açılmaz, yalnız kayıt kimliği sorulur;
             cihazdaki jetonla gelen ikinci selam doğrulanır, doğrulanamayan selam reddedilir. */
          if(!m.token&&[...S.players.values()].some(x=>x.auth&&!x.conn))return out(conn,{v:PROTOCOL,type:'resume',saveId:S.saveId});
          return deny('game-started');}
        if(!p&&L.phase==='resume'){if(guests().filter(x=>x.visitor).length>=4)return deny('room-full');}
        else if(!p&&guests().length>=L.capacity-1){
          /* MP.7.4: oyun başlamadan önce bağlantısı kopmuş misafir kaydı (ör. çift KATIL'ın ilk soketi, jetonu kaydedilmeden kapanan sekme) koltuğu
             tutmaz: oda doluysa en eski bağsız kayıt yeni gelene yer açar. Devlet henüz kurulmadığı için kaybedilen yalnız lobi kaydıdır;
             bağlı oyunculara ve oyun başladıktan sonraki koltuklara dokunulmaz. */
          const ghost=guests().filter(x=>!x.conn&&!x.visitor).sort((a,b)=>(a.lastSeen||0)-(b.lastSeen||0))[0];
          if(!ghost)return deny('room-full');S.players.delete(ghost.playerId);stats.ghostSeats=(stats.ghostSeats|0)+1;}
      }
      if(p){if(p.conn&&p.conn!==conn){S.conns.delete(p.conn);kick(p.conn,'replaced');}}
      else{p={playerId:'p-'+random(6),name,token:random(16),empireId:null,conn:null,lastSeq:0,results:new Map(),legacyCommands:new Set(),lastView:null,lastRev:0,wasAI:null,takeover:null,lastSeen:now()};
        if(L){p.seat=L.seatNext++;p.ready=false;p.tab='lobi';p.claim=null;p.color=PALETTE[p.seat%PALETTE.length];p.rate=[];if(L.phase==='resume')p.visitor=true;}
        S.players.set(p.playerId,p);}
      const prev=playerOf(conn);if(prev&&prev!==p){prev.conn=null;prev.lastView=null;if(prev.visitor)S.players.delete(prev.playerId);}   // aynı bağlantı başka kimliğe geçerse eskisi bağsız kalır (MP.4: doğrulanan ziyaretçi kaydı silinir)
      p.conn=conn;p.lastView=null;p.lastMirror=null;p.lastSeen=now();p.sync=null;S.conns.set(conn,p.playerId);   // MP-P0-DESYNC2: önceki oturumun eşitleme bildirimi yeni bağlantıda geçersiz
      out(conn,{v:PROTOCOL,type:'assign',room:S.roomId,saveId:S.saveId,hostId:S.hostId,playerId:p.playerId,token:p.token,empireId:p.empireId,lastSeq:p.lastSeq,rev:S.worldRevision});
      if(p.empireId!==null)publishTo(p,S.worldRevision);
      if(!L||['ingame','paused'].includes(L.phase))out(conn,{v:PROTOCOL,type:'speed',spd:G.speed|0,silent:1,n:nextSeq(),...speedExtra()});   // MP.6.1: dönen oyuncu güncel ortak hızı alır (bildirimsiz)
      if(p.visitor)out(conn,{v:PROTOCOL,type:'resume',saveId:S.saveId});   // MP.4: cihazında bu kayıt için jeton varsa misafir onu gönderir
      if(L)broadcastLobby();
      if(opts.onPlayer)opts.onPlayer(p.playerId,'hello');
    },
    cmd(conn,m){
      if(!onlyKeys(m,['v','type','seq','cid','cmd','empire','base'])||!int(m.seq,1,2147483647)||typeof m.cid!=='string'||!COMMAND_ID.test(m.cid))
        return out(conn,{v:PROTOCOL,type:'error',code:'bad-cmd'});
      runCommand(conn,m);
    },
    /* MP-P0-DESYNC2: misafirin eşitleme durumu (yalnız oda seçeneği açıkken gönderilir): son BAŞARIYLA kurduğu ayna revizyonu, bunun bu
       bağlantıya giden TAM ayna olup olmadığı ve "dünya güncel değil" durumu. Bağlantıya bağlıdır; başka oturumun bildirimi sayılmaz. */
    synced(conn,m){const p=playerOf(conn);if(!onlyKeys(m,['v','type','rev','full','stale'])||!int(m.rev,0,2147483647)||typeof m.full!=='boolean'||typeof m.stale!=='boolean')return out(conn,{v:PROTOCOL,type:'error',code:'bad-synced'});
      if(!p||p.empireId===null||p.playerId==='host'||p.conn!==conn)return;const t=now();p.syncRate=(p.syncRate||[]).filter(x=>t-x<10000);if(p.syncRate.length>=20)return;p.syncRate.push(t);
      p.sync={rev:m.rev,full:m.full,stale:m.stale,at:t,conn};guarded('guard',()=>guardSynced(p),p);},
    resync(conn,m){const p=playerOf(conn);if(!p||p.empireId===null)return out(conn,{v:PROTOCOL,type:'error',code:'no-empire'});p.lastView=null;p.lastMirror=null;publishTo(p,S.worldRevision);},
    /* MP.6: misafir gerçek STARS arayüzünü açtı → ayna dünya istenir (yalnız kendi devleti için; görünüm kuralları aynadadır) */
    ui(conn,m){const p=playerOf(conn);if(!onlyKeys(m,['v','type','mode'])||m.mode!=='stars')return out(conn,{v:PROTOCOL,type:'error',code:'bad-ui'});
      if(!p||p.empireId===null)return out(conn,{v:PROTOCOL,type:'error',code:'no-empire'});p.ui='stars';p.lastMirror=null;if(L&&!['ingame','paused'].includes(L.phase))return;sendMirror(p);},
    ping(conn,m){if(!int(m.t,0,Number.MAX_SAFE_INTEGER))return;out(conn,{v:PROTOCOL,type:'pong',t:m.t,day:Math.floor(G.day)});},
    /* MP.1 lobi: yalnız bağlı oyuncunun KENDİ alanları değişir; kimlik bağlantıdan */
    presence(conn,m){const p=lobbyActor(conn,m,['v','type','tab'],'presence');if(!p)return;
      if(typeof m.tab!=='string'||!TABS.includes(m.tab))return lres(conn,'presence',false,'bad-tab');
      if(p.tab!==m.tab){p.tab=m.tab;broadcastLobby();}},
    claim(conn,m){const p=lobbyActor(conn,m,['v','type','empire'],'claim');if(!p)return;
      if(!['waiting','ready'].includes(L.phase))return lres(conn,'claim',false,'phase');   // önce aşama (devam lobisi/oyun: eski yanıt aynen)
      if(L.mode==='design')return lres(conn,'claim',false,'mode');
      const r=setClaim(p,m.empire);lres(conn,'claim',r.ok,r.why);},
    ready(conn,m){const p=lobbyActor(conn,m,['v','type','value'],'ready');if(!p)return;
      if(typeof m.value!=='boolean')return lres(conn,'ready',false,'bad-value');
      if(!['waiting','ready'].includes(L.phase))return lres(conn,'ready',false,'phase');
      if(m.value&&L.mode==='design'&&!p.draft)return lres(conn,'ready',false,'no-draft');
      if(m.value&&L.mode!=='design'&&p.claim===null)return lres(conn,'ready',false,'no-claim');
      const changed=p.ready!==m.value;p.ready=m.value;lres(conn,'ready',true,null);if(changed)broadcastLobby();},
    /* MP.7: oyuncunun KENDİ devlet taslağı (kimlik bağlantıdan; başka oyuncunun taslağına yol yok). rev artan sayı: eski/yeniden
       gönderilen taslak yenisini ezmez. Kurallar motorun kendi normalleştiricileri (draftCheck); değişen taslak hazırı sıfırlar. */
    draft(conn,m){const p=lobbyActor(conn,m,['v','type','rev','draft'],'draft');if(!p)return;
      if(L.mode!=='design')return lres(conn,'draft',false,'mode');
      if(!['waiting','ready'].includes(L.phase))return lres(conn,'draft',false,'phase');
      if(!int(m.rev,1,2147483647))return lres(conn,'draft',false,'bad-rev');
      if(m.rev<=(p.draftRev||0))return lres(conn,'draft',false,'stale');
      const c=draftCheck(m.draft);if(!c.ok)return lres(conn,'draft',false,'draft:'+c.why);
      const same=p.draft&&canon(p.draft)===canon(c.draft);p.draft=c.draft;p.draftRev=m.rev;
      if(!same&&p.ready)p.ready=false;lres(conn,'draft',true,null);broadcastLobby();},
    leave(conn,m){const p=lobbyActor(conn,m,['v','type'],'leave');if(!p)return;
      if(['starting','ingame','paused'].includes(L.phase)||L.phase==='resume'&&!p.visitor)return lres(conn,'leave',false,'phase');
      S.players.delete(p.playerId);S.conns.delete(conn);lres(conn,'leave',true,null);kick(conn,'left');broadcastLobby();}
  });
  function lres(conn,action,ok,code){out(conn,{v:PROTOCOL,type:'lresult',action,ok:!!ok,code:code||null});}
  function lobbyActor(conn,m,keys,action){
    if(!L){out(conn,{v:PROTOCOL,type:'error',code:'no-lobby'});return null;}
    if(!onlyKeys(m,keys)){out(conn,{v:PROTOCOL,type:'error',code:'bad-'+action});return null;}
    const p=playerOf(conn);if(!p){lres(conn,action,false,'not-joined');return null;}
    const t=now();p.rate=(p.rate||[]).filter(x=>t-x<10000);if(p.rate.length>=30){lres(conn,action,false,'rate-limited');return null;}p.rate.push(t);
    return p;
  }
  function guests(){return [...S.players.values()].filter(p=>p.playerId!=='host');}
  function claimable(id){const e=G.emps&&G.emps[id];return !!e&&e.id!==hostEmpireId&&e.ai===true&&!e.dead&&!e.wild&&!e.crisisSide;}
  function setClaim(p,empire){
    if(empire!==null&&!Number.isInteger(empire))return {ok:false,why:'bad-empire'};
    if(empire===hostEmpireId)return {ok:false,why:'host-empire'};
    if(empire!==null&&!claimable(empire))return {ok:false,why:'not-claimable'};
    if(empire!==null&&guests().some(x=>x!==p&&x.claim===empire))return {ok:false,why:'taken'};
    if(p.claim!==empire){p.claim=empire;if(p.ready)p.ready=false;broadcastLobby();}   // devlet değişince hazır sıfırlanır
    return {ok:true};
  }
  function phaseNow(){if(!L)return 'ingame';if(L.phase==='waiting'&&canStart().ok)return 'ready';return L.phase;}
  function canStart(){
    if(!L)return {ok:false,why:'no-lobby'};
    if(L.phase==='resume')return {ok:false,why:'resume'};
    if(!['waiting','ready'].includes(L.phase))return {ok:false,why:L.phase==='created'?'no-galaxy':'already-started'};
    const gs=guests();
    if(!gs.length)return {ok:false,why:'no-guests'};
    if(L.mode==='design'){
      if(!L.settings)return {ok:false,why:'no-galaxy'};
      if(L.settings.aiCount+gs.length>48)return {ok:false,why:'too-many-states'};
      if(!hostDraftNow().ok)return {ok:false,why:'host-draft'};
      for(const p of gs){if(!p.conn)return {ok:false,why:'guest-offline'};if(!p.draft)return {ok:false,why:'guest-no-draft'};if(!p.ready)return {ok:false,why:'guest-not-ready'};}
      return {ok:true};
    }
    for(const p of gs){if(!p.conn)return {ok:false,why:'guest-offline'};if(p.claim===null)return {ok:false,why:'guest-no-empire'};if(!p.ready)return {ok:false,why:'guest-not-ready'};if(!claimable(p.claim))return {ok:false,why:'not-claimable'};}
    return {ok:true};
  }
  function empireCard(e){return {id:e.id,n:e.name,race:RACES[e.race]?RACES[e.race].n:e.race,doc:PERSONAS[e._pers||e.mizac]?PERSONAS[e._pers||e.mizac].n:null,col:e.col};}
  function prepCard(e){return {doktrin:PERSONAS[e._pers||e.mizac]?.n||null,gorunus:LOOKS[e.look]?.n||null,fizyoloji:PHYSIO[e.physio]?.n||null,etik:{...e.ethics},
    civic:(e.civics||[]).map(c=>CIVICS[c]?.n||c),koken:ORIGINS[e.origin]?.n||null,irk:RACES[e.race]?.n||null};}
  /* ---------- MP.7: devlet taslağı doğrulaması ----------
     Beyaz liste + tür denetimi; kuralların kendisi motorun: normalizeNewEthics (bütçe/sınır), normalizeNewCivics (yuva, radikal,
     uyumsuzluk), normalizeNewTraits (bütçe, çakışma, işe yararlık), originCompatible. Motor taslakta herhangi bir seçimi
     değiştirecekse taslak geçersizdir (sessiz düzeltme yok: oyuncu gördüğüyle başlar). Kopya kural yazılmaz. */
  const DRAFT_KEYS=['name','race','mizac','physio','look','portraitVariant','color','ethics','civics','traits','origin','sigil','monoRes','emblem'];
  const EMBLEM_KEYS=['shape','symbol','pattern','primary','secondary'];
  function draftCheck(d){
    if(!plain(d)||!onlyKeys(d,DRAFT_KEYS))return {ok:false,why:'keys'};
    const str=(v,n)=>typeof v==='string'&&v.length>0&&v.length<=n;
    if(!str(d.name,40))return {ok:false,why:'name'};
    const name=d.name.replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,40);if(!name)return {ok:false,why:'name'};
    if(!str(d.race,24)||!has(RACES,d.race))return {ok:false,why:'race'};
    if(!str(d.mizac,24)||typeof PERSONAS==='undefined'||!has(PERSONAS,d.mizac))return {ok:false,why:'mizac'};
    if(!str(d.physio,24)||!has(PHYSIO,d.physio))return {ok:false,why:'physio'};
    if(!str(d.look,24)||!has(LOOKS,d.look))return {ok:false,why:'look'};
    if(!str(d.origin,24)||!has(ORIGINS,d.origin))return {ok:false,why:'origin'};
    if(!str(d.sigil,24)||!has(SIGILS,d.sigil))return {ok:false,why:'sigil'};
    if(d.monoRes!==undefined&&d.monoRes!==null&&!['min','ene','yiy'].includes(d.monoRes))return {ok:false,why:'monoRes'};
    if(d.portraitVariant!==undefined&&!int(d.portraitVariant,0,255))return {ok:false,why:'portraitVariant'};
    if(d.color!==undefined&&d.color!==null&&!(typeof d.color==='string'&&/^#[0-9a-fA-F]{6}$/.test(d.color)))return {ok:false,why:'color'};
    if(d.emblem!==undefined&&d.emblem!==null&&(!plain(d.emblem)||!onlyKeys(d.emblem,EMBLEM_KEYS)||Object.values(d.emblem).some(v=>!str(v,24))))return {ok:false,why:'emblem'};
    if(!plain(d.ethics)||!onlyKeys(d.ethics,Object.keys(ETHICS))||Object.values(d.ethics).some(v=>!Number.isInteger(v)))return {ok:false,why:'ethics'};
    if(!Array.isArray(d.civics)||d.civics.length>6||d.civics.some(k=>!str(k,24)))return {ok:false,why:'civics'};
    if(!Array.isArray(d.traits)||d.traits.length>8||d.traits.some(k=>!str(k,24)))return {ok:false,why:'traits'};
    const ethics=normalizeNewEthics(d.ethics);
    if(Object.keys(ETHICS).some(k=>(d.ethics[k]||0)!==ethics[k]))return {ok:false,why:'ethics'};
    const id={race:d.race,physio:d.physio,mizac:d.mizac,_pers:d.mizac,ethics,civics:[],origin:d.origin,look:d.look};
    const civics=normalizeNewCivics(d.civics,id);if(civics.length!==d.civics.length||civics.some((k,i)=>k!==d.civics[i]))return {ok:false,why:'civics'};
    id.civics=civics;
    const traits=normalizeNewTraits(d.traits,id);if(traits.length!==new Set(d.traits).size||d.traits.length!==traits.length||d.traits.some(k=>!traits.includes(k)))return {ok:false,why:'traits'};
    if(!originCompatible(id,d.origin))return {ok:false,why:'origin'};
    const out={name,race:d.race,mizac:d.mizac,physio:d.physio,look:d.look,origin:d.origin,sigil:d.sigil,ethics,civics,traits:[...d.traits],
      monoRes:d.monoRes||'min',portraitVariant:d.portraitVariant|0,color:d.color||null,...(d.emblem?{emblem:{...d.emblem}}:{})};
    return {ok:true,draft:out};
  }
  /* host'un taslağı host sayfasının kurulum durumundan (tek oyunculu CFG) gelir; aynı denetimden geçer */
  function hostDraftNow(){const d=opts.lobby&&opts.lobby.hostDraft?opts.lobby.hostDraft():null;return d?draftCheck(d):{ok:false,why:'none'};}
  function draftCard(d){return d?{n:d.name,race:RACES[d.race]?.n||d.race,doc:PERSONAS[d.mizac]?.n||null,org:ORIGINS[d.origin]?.n||null,ph:PHYSIO[d.physio]?.n||null,col:d.color||null}:null;}
  function lobbyView(viewer){
    const gs=[...S.players.values()].sort((a,b)=>a.seat-b.seat);
    /* Oyun başlayınca AI devlet listesi gitmez (temas kurulmamış devletler gizli); yalnız insanların devletleri kalır. */
    const started=['starting','ingame','paused','resume'].includes(L.phase);
    const empires=L.galaxyRev&&(L.mode!=='design'||started)&&G.emps?G.emps.filter(e=>e.id!==hostEmpireId&&!e.wild&&!e.crisisSide&&!e.dead).map(e=>({...empireCard(e),seat:(gs.find(p=>p.playerId!=='host'&&(p.claim===e.id||p.empireId===e.id))||{}).seat??null})).filter(e=>!started||e.seat!==null):[];
    /* Tohum yalnız host'ta: tohum + açık motor kodu tüm galaksiyi (konumlar, AI devletleri) yeniden kurdurur. */
    const settings=L.settings&&(viewer&&viewer.playerId==='host'?{...L.settings,...copyRivals(L.settings)}:publicGalaxy(L.settings));
    const mine=viewer&&viewer.claim!==null&&G.emps&&G.emps[viewer.claim]?{empire:viewer.claim,...prepCard(G.emps[viewer.claim])}:null;
    const design=L.mode==='design',hd=design?hostDraftNow():null;
    return {v:PROTOCOL,type:'lobby',rev:L.rev,mode:L.mode,phase:phaseNow(),pause:L.pause||null,capacity:L.capacity,settings,rivalLabel:rivalLabel(settings),galaxyRev:L.galaxyRev,
      you:viewer?{seat:viewer.seat,...(design?{draftRev:viewer.draftRev||0,draft:!!viewer.draft}:{})}:null,canStart:canStart().ok,
      ...(design?{designs:gs.map(p=>({seat:p.seat,card:p.playerId==='host'?(hd.ok?draftCard(hd.draft):null):draftCard(p.draft)}))}:{}),
      players:gs.map(p=>({seat:p.seat,name:p.name,color:p.color,host:p.playerId==='host',online:p.playerId==='host'||!!p.conn,claim:p.empireId!==null?p.empireId:p.claim,ready:!!p.ready,tab:p.tab,...(p.visitor?{visitor:1}:{}),...(p.guard?{guarded:1}:{})})),
      ...(L.guard?{guard:true}:{}),
      empires,mine,...(L.resume?{resume:{name:L.resume.name,year:L.resume.year,month:L.resume.month,size:L.resume.size,you:viewer&&viewer.empireId!==null&&G.emps[viewer.empireId]?G.emps[viewer.empireId].name:null}}:{})};
  }
  function broadcastLobby(){if(!L)return;L.rev++;for(const p of S.players.values())if(p.conn)out(p.conn,lobbyView(p));if(opts.onLobby)opts.onLobby(lobbyView(S.players.get('host')));}
  function onMessage(conn,text){
    stats.in++;stats.bytesIn+=text.length;
    if(text.length>MAX_IN){stats.rejected++;return out(conn,{v:PROTOCOL,type:'error',code:'too-big'});}
    let m;try{m=JSON.parse(text);}catch{stats.rejected++;return out(conn,{v:PROTOCOL,type:'error',code:'bad-json'});}
    if(!plain(m)||m.v!==PROTOCOL||typeof m.type!=='string'||!(m.type in HANDLERS)){stats.rejected++;return out(conn,{v:PROTOCOL,type:'error',code:'bad-message'});}
    HANDLERS[m.type](conn,m);
  }
  function onLeave(conn){const p=playerOf(conn);S.conns.delete(conn);if(p&&p.conn===conn){p.conn=null;p.lastView=null;p.lastSeen=now();p.sync=null;if(L&&['waiting','ready'].includes(L.phase)&&p.ready)p.ready=false;if(opts.onPlayer)opts.onPlayer(p.playerId,'leave');if(L)broadcastLobby();}}

  /* ---------- devlet sahipliği (yalnız host API) ---------- */
  function assign(playerId,empireId){
    const p=S.players.get(playerId),e=G.emps[empireId];
    if(!p||playerId==='host')return {ok:false,why:'player'};
    if(!e||e.dead||e.wild||e.crisisSide)return {ok:false,why:'empire'};
    if(empireId===hostEmpireId)return {ok:false,why:'host-empire'};
    if(S.slots.has(empireId)&&S.slots.get(empireId)!==playerId)return {ok:false,why:'taken'};
    if(p.empireId!==null&&p.empireId!==empireId)return {ok:false,why:'player-has-empire'};
    if(p.empireId===empireId)return {ok:true};
    /* AI karar döngüsünden çıkış: motorun kendi bayrağı. aiTurn, aiDirectiveTick,
       ordu/terhis/ticaret AI döngüleri e.ai ister. Devralınan otomasyon kapanır,
       eski değerler AI'ya iade için saklanır. */
    p.takeover={ai:e.ai,auto:{}};
    for(const c of e.colonies){const pl=G.sys[c.s]?.planets[c.p];if(pl&&pl.col&&pl.owner===e.id){p.takeover.auto[c.s+':'+c.p]=pl.col.auto;pl.col.auto=false;}}
    p.wasAI=!!e.ai;e.ai=false;p.empireId=empireId;S.slots.set(empireId,playerId);S.journal.push({rev:S.worldRevision,day:G.day,playerId,empireId,assign:1});
    if(typeof AI_VIEW_CACHE!=='undefined')AI_VIEW_CACHE.delete(e);
    if(p.conn){p.lastView=null;out(p.conn,{v:PROTOCOL,type:'assign',room:S.roomId,saveId:S.saveId,hostId:S.hostId,playerId:p.playerId,token:p.token,empireId,lastSeq:p.lastSeq,rev:S.worldRevision});publishTo(p,S.worldRevision);}
    return {ok:true};
  }
  function release(empireId,toAI=true){
    const pid=S.slots.get(empireId),p=pid&&S.players.get(pid);if(!p||pid==='host')return {ok:false};
    const e=G.emps[empireId];S.slots.delete(empireId);p.empireId=null;p.lastView=null;
    if(toAI&&e){e.ai=true;for(const [k,v] of Object.entries(p.takeover?.auto||{})){const [s,i]=k.split(':').map(Number),pl=G.sys[s]?.planets[i];if(pl&&pl.col&&pl.owner===e.id)pl.col.auto=v;}}
    p.takeover=null;if(p.conn)out(p.conn,{v:PROTOCOL,type:'assign',room:S.roomId,saveId:S.saveId,hostId:S.hostId,playerId:p.playerId,token:p.token,empireId:null,lastSeq:p.lastSeq,rev:S.worldRevision});
    return {ok:true};
  }

  /* ---------- AI'nın insan adına karar vermesini engelleyen koruma ----------
     aiNegotiate, AI kaynaklı bütün anlaşmaların tek kapısıdır ve oyuncu (id 0)
     için zaten boş sonuç döndürür; aynı sonuç uzak insan devletine de uygulanır.
     aiRespond doğrudan çağrıldığında (host arayüzünden uzak insana teklif) karar
     verilmez. Gerçek insan gelen kutusu MP.2 kapsamıdır. */
  function installGuards(){
    /* MP.4: aynı sayfada yeni oda ya da yüklenen kayıt yeni bir host örneği kurar. Korumalar bir kez sarılır ama
       her çağrıda ETKİN host'a yönlenir (eski odanın oyuncu tablosu kullanılmaz). */
    root.__mpCur={remoteHuman,aiToHuman,note,stats,sqOffer,newsFan,notes};
    root.__mpHumanVoter=id=>root.__mpCur.remoteHuman(G.emps[id]);
    if(root.__mp0Guards)return;root.__mp0Guards=true;
    /* MP.6.4: galaktik haberler — motor bilgiyi olay anında YALNIZ host'un bakışıyla donduruyor (GalacticNews.visibility, G.p).
       Her olay ayrıca her uzak insanın bakışıyla değerlendirilir (newsFan); host'un listesi misafire gitmez. */
    if(typeof GalacticNews!=='undefined'&&typeof GalacticNews.emit==='function'){const emit0=GalacticNews.emit;
      GalacticNews.emit=function(ev){const r=emit0.apply(this,arguments);try{root.__mpCur.newsFan(ev);}catch{}return r;};}
    const cur=()=>root.__mpCur,RH=e=>cur().remoteHuman(e),NOTE=(id,m,c)=>cur().note(id,m,c),ATH=(...a)=>cur().aiToHuman(...a),ST={get blockedAI(){return cur().stats.blockedAI;},set blockedAI(v){cur().stats.blockedAI=v;}};
    const vision0=updateVision;
    /* SON-DÜZELTME-MP-KESIF0 P3: motorun mark argümanı (varsayılan true; false = kayıt yüklemesinde yalnız görünüm) burada da geçerli.
       Eskiden sarmalayıcı mark'ı yok sayıyordu: aynı sayfada önceki odanın koruması kuruluyken yüklenen kayıtta (loadWorld → deserialize →
       updateVision(false)) uzak insanların seen / nativeChart / mapHabitats / mapOwners kaydı yükleme anındaki durumdan büyüyordu (temiz
       sayfada yükleme eşitti). Gerçek gözlem (aylık adım, kurulum, mark true / argümansız) aynen. */
    updateVision=function(mark){const result=vision0.apply(this,arguments);if(mark===undefined||mark)for(const e of G.emps)if(RH(e)){
      const ctx=humanVisionContext(e,true),k=humanMapKnowledge(e,ctx);for(const id of ctx.known)if(!G.sys[id].seen.includes(e.id))G.sys[id].seen.push(e.id);
      e.mapHabitats=k.habitats;e.mapOwners=k.owners;
    }return result;};
    const month0=monthTick;monthTick=function(){const r=month0.apply(this,arguments);for(const e of G.emps)if(RH(e)&&!e.dead)remoteDecisionTick(e);return r;};
    /* MP-DEAL-SYS.0: haraç eksik ödeme / sona erme bildirimi uzak insan tarafa da (motorun metniyle; tek oyunculu oyuncu yolu aynen) */
    /* MP-WARON.0: savaş sözü bildirimleri uzak insan taraflara (motorun metniyle) */
    /* TİCARET-SON-EKSİKLER.0: transit onayı / izin süresi bildirimleri uzak insan taraflara (motorun metniyle; oturumda, dünyaya yazmaz) */
    /* FED-HARITA-TICARET-UX.0 (39): yeni dünyada (kayıttan yeni oda / sayfa yenileme) borsa uyarı penceresi uzak insanların mevcut oturum
       notlarından (MP paketi session.notes: gün + metin) yeniden kurulur; yalnız bu dünyada uzak insan olan devletler. Yeni alan / ileti yok. */
    if(typeof Commerce!=='undefined'&&typeof Commerce.boardNoticeSeed==='function'&&!Commerce.boardNoticeSeed.__mp){const f0=Commerce.boardNoticeSeed,w=function(extra){
      const rows=[...(extra||[])];for(const [id,a] of cur().notes||[]){const x=G.emps[id];if(!x||!RH(x))continue;
        for(const n of a){const m=n&&n.c==='war'&&/^💱 İlan #(\d+)/.exec(n.m);if(m)rows.push({owner:+id,id:+m[1],text:n.m,day:n.d});}}
      return f0.call(this,rows);};w.__mp=true;Commerce.boardNoticeSeed=w;}
    if(typeof root.boardNote==='function'&&!root.boardNote.__mp){const f0=root.boardNote,w=function(ids,text,cls){const m=f0.apply(this,arguments);for(const id of ids||[]){const x=G.emps[id];if(x&&RH(x))NOTE(x.id,m,cls||'sci');}return m;};w.__mp=true;root.boardNote=w;}   /* P59 */
    if(typeof root.transitNote==='function'&&!root.transitNote.__mp){const f0=root.transitNote,w=function(ids,text,cls){const m=f0.apply(this,arguments);for(const id of ids||[]){const x=G.emps[id];if(x&&RH(x))NOTE(x.id,m,cls||'sci');}return m;};w.__mp=true;root.transitNote=w;}
    if(typeof root.cultureNote==='function'&&!root.cultureNote.__mp){const f0=root.cultureNote,w=function(e,key,title,sub){const m=f0.apply(this,arguments);if(RH(e))NOTE(e.id,'❂ '+title+(sub?' — '+sub:''),'sci');return m;};w.__mp=true;root.cultureNote=w;}
    if(typeof root.warPledgeNote==='function'&&!root.warPledgeNote.__mp){const f0=root.warPledgeNote,w=function(ids,text,cls){const m=f0.apply(this,arguments);for(const id of ids||[]){const x=G.emps[id];if(x&&RH(x))NOTE(x.id,m,cls||'war');}return m;};w.__mp=true;root.warPledgeNote=w;}
    /* SAHA-GÜVENCE.1: muharebe sonucu (ZAFER / YENİLGİ, kayıplar) motor yalnız devlet 0'a söylüyordu; uzak insan taraf filosunu sessizce kaybediyordu.
       Aynı metin o oyuncunun bildirim listesine; eskortsuz silahsız gemi imhası açıkça. Dünyaya yazmaz (NOTE oturumda), RNG yok. */
    if(typeof root.battleReportFinish==='function'&&!root.battleReportFinish.__mp){const f0=root.battleReportFinish,w=function(r,winner){const out=f0.apply(this,arguments);
      try{if(r&&Array.isArray(r.loss))for(const i of [0,1]){const id=i?r.b:r.a,x=G.emps[id];if(!x||!RH(x))continue;const sys=G.sys.find(s=>s.battleReport===r);if(!sys)continue;
        const we=winner===id,ux=typeof root.battleUnarmedLost==='function'?root.battleUnarmedText(root.battleUnarmedLost(sys,id,r)):'';
        NOTE(id,(winner===null||winner===undefined?'SONUÇSUZ':we?'ZAFER':'YENİLGİ')+' — '+sys.name+' muharebesi · kayıp '+(r.loss[i]||0)+' / düşman '+(r.loss[1-i]||0)+(ux?' · '+ux:''),we?'win':'war');}}catch(err){}
      return out;};w.__mp=true;root.battleReportFinish=w;}
    for(const nm of ['tributeShortNote','tributeEndNote'])if(typeof root[nm]==='function'&&!root[nm].__mp){const f0=root[nm],w=function(giver,b){const m=f0.apply(this,arguments);
      const taker=nm==='tributeEndNote'?G.emps[b&&b.to]:b;for(const x of [giver,taker])if(x&&RH(x))NOTE(x.id,m,nm==='tributeEndNote'?'sci':'war');return m;};w.__mp=true;root[nm]=w;}
    /* ÇIKARIM-TERRAFORM.0: terraform başlangıç / bitiş / uyuyan kraliçe bildirimi sahibi uzak insansa onun listesine (host günlüğüne değil) */
    if(typeof root.terraformNote==='function'&&!root.terraformNote.__mp){const f0=root.terraformNote,w=function(e,m,c){if(e&&RH(e)){NOTE(e.id,m,c);return;}return f0.apply(this,arguments);};w.__mp=true;root.terraformNote=w;}
    const neg=aiNegotiate,resp=aiRespond;
    /* MP.2: uzak insanın araştırma bildirimleri (researchTick içindeki say) host günlüğüne değil o oyuncunun
       kendi bildirim listesine gider. Yalnız uzak insan için; tek oyunculu ve AI yolu aynen çalışır. */
    const rtick=researchTick;
    researchTick=function(e){if(!RH(e))return rtick.apply(this,arguments);
      const s0=say;say=function(m,c){NOTE(e.id,m,c);};try{return rtick.apply(this,arguments);}finally{say=s0;}};
    /* MP.3: AI'nın uzak insana kendi kararıyla yaptığı teklif (NAP, ticaret, ittifak, stratejik…) insan kutusuna gider;
       insan adına AI karar vermez. Uzak insanın teklif eden olduğu aiNegotiate çağrısı yok sayılır (MP.0 koruması). */
    aiNegotiate=function(a,b,give,want){if(RH(b)&&a&&a.ai)return ATH(a,b,give,want);
      if(RH(a)||RH(b)){ST.blockedAI++;return {tur:0,karar:null,uygulandi:false,why:'İnsan oyuncu adına AI karar vermez',karsi:null};}return neg.apply(this,arguments);};
    aiRespond=function(ai){if(RH(ai)){ST.blockedAI++;return {v:'bekle',why:'İnsan oyuncu kararı kendi gelen kutusunda verir'};}return resp.apply(this,arguments);};
    /* MP.3.1: federasyon oylamasında motor yalnız devlet 0'ın oyunu AI değerlendirmesinden ayırıyordu; uzak insanın oyu
       aiFedVoteAssessment ile veriliyor ve rezerve RNG çekiliyordu. Motorun kendi fedOpenVote / startFedVote metni tek
       koşulla genişletilir: uzak insan seçmen, devlet 0 gibi atlanır (değerlendirme, öneri oyu ve RNG çekimi yok).
       Uzak insan yokken __mpHumanVoter hep false: davranış ve RNG birebir aynı. Metin beklenen biçimde değilse kurulum durur. */
    fedOpenVote=patchEngine(fedOpenVote,'if (id === 0) continue;','if (id === 0 || __mpHumanVoter(id)) continue;');
    startFedVote=patchEngine(startFedVote,'if(id!==0&&G.emps[id]&&!G.emps[id].dead)rnd();','if(id!==0&&!__mpHumanVoter(id)&&G.emps[id]&&!G.emps[id].dead)rnd();');
    /* Kurucu adayı: motor devlet 0 için "oyuncunun açık onayı gerekli" diyor, diğerlerine aiFedWilling uyguluyordu.
       Uzak insan da AI eğilimiyle kurucu yazılamaz. */
    const founder=fedFounderCandidate;
    fedFounderCandidate=function(e,o){if(o&&o!==e&&RH(o)){ST.blockedAI++;const why='Oyuncunun açık üyelik onayı gerekli';return {ok:false,reasons:[why],why};}return founder.apply(this,arguments);};
    /* MP.6.2: AI'nın barış ve statüko kararları. Motor yalnız devlet 0'a "teklif et, karar onun" diyordu:
       - aiTurn barış adımı insan hedefe UI.peaceOffer(e) çağırıyordu → teklif HOST'un gelen kutusuna düşüyordu;
       - aiStatusQuoTick devlet 0 dışındaki her hedefle statusQuoPeace'i AI kararıyla imzalıyordu (uzak insan adına).
       Uzak insan hedefte teklif o insanın kendi kutusuna gider (MP.3 'peace' maddesi / MP.6.2 statüko teklifi); kararı o verir.
       Uzak insan yokken __mpHumanVoter hep false: davranış ve RNG birebir aynı. Metin beklenen biçimde değilse kurulum durur. */
    root.__mpPeaceOffer=(a,b)=>cur().aiToHuman(a,b,[{t:'peace'}],[]);
    root.__mpSqOffer=(a,b)=>{ST.blockedAI++;return cur().sqOffer(a,b);};
    /* aiTurn EconomyLedger sarmalayıcısının içinde (metni yamalanamaz). Barış adımı UI.peaceOffer(e)'den hemen önce
       e.lastOffer[o.id]=G.day yazar ve hedefleri sırayla dolaşır: o gün teklif yazılmış, henüz işlenmemiş ilk AI-olmayan
       hedef bu çağrının hedefidir (deterministik; RNG yok). Uzak insansa teklif onun kutusuna, değilse (host) motorun yolu. */
    if(typeof UI!=='undefined'&&typeof UI.peaceOffer==='function'){const po=UI.peaceOffer,done=new Map();
      UI.peaceOffer=function(e){const day=G.day,d=done.get(e&&e.id);const seen=d&&d.day===day?d.ids:new Set();
        const o=e&&e.lastOffer?G.emps.find(x=>x&&x!==e&&!x.ai&&e.war&&e.war[x.id]&&e.lastOffer[x.id]===day&&!seen.has(x.id)):null;
        if(o){seen.add(o.id);done.set(e.id,{day,ids:seen});if(RH(o))return root.__mpPeaceOffer(e,o);}
        return po.apply(this,arguments);};}
    /* MP.6.3: settlementSubmit önerenden ve devlet 0'dan başka her ortağın oyunu settlementOpinion (AI değerlendirmesi) ile yazıyordu:
       uzak insan adına otomatik EVET/HAYIR. Uzak insan da devlet 0 gibi atlanır; oyunu kendi 'settleVote' komutuyla verir.
       settlementOpinion RNG tüketmez; uzak insan yokken davranış ve Save8 birebir aynı. */
    settlementSubmit=patchEngine(settlementSubmit,'if(id===e.id||id===0)continue;','if(id===e.id||id===0||__mpHumanVoter(id))continue;');
    /* MP.7.2: ortak askerî destek talebi ve iptali motorda yalnız devlet 0 içindi (e!==G.p). Uzak insan da kendi talebini verir /
       iptal eder; oyuncunun talebi AI'nın kendi planını değiştirebilir (devlet 0 dalı). Uzak insan yokken __mpHumanVoter hep false:
       davranış ve RNG birebir aynı. Metin beklenen biçimde değilse kurulum durur. */
    jointRequest=patchEngine(jointRequest,"if(e!==G.p||!other","if(e!==G.p&&!__mpHumanVoter(e.id)||!other");
    jointCancel=patchEngine(jointCancel,"if(!p||e!==G.p||","if(!p||e!==G.p&&!__mpHumanVoter(e.id)||");
    jointAnchorPower=patchEngine(patchEngine(patchEngine(jointAnchorPower,"f.e===0&&f.ships.length","(f.e===0||__mpHumanVoter(f.e))&&f.ships.length"),
      "fleetSupply(G.p,f)","fleetSupply(G.emps[f.e],f)"),"aiKnownRoute(G.p,f,","aiKnownRoute(G.emps[f.e],f,");   // desteklenen filonun gücü sahibinin bakışıyla (devlet 0'da G.emps[0]===G.p)
    jointCreate=patchEngine(jointCreate,"!(options.requester===0&&previous.requester===null)","!((options.requester===0||__mpHumanVoter(options.requester))&&previous.requester===null)");
    /* MP.7.3: Galaktik Konsey. Motor yalnız devlet 0'ı oyuncu sayıyordu; uzak insanın adına AI gündeme yasa ekliyor (agendaTick),
       onu sponsor yapıp "evet" yazıyor ve oyunu hesaplıyor (startCouncilVote), zarla konseye katıyordu (councilTick). Uzak insan da devlet 0
       gibi atlanır; oylama bütün insan üyeler oy verince ya da motorun 24 ay sınırında kapanır (finishCouncilVote). Uzak insan yokken
       __mpHumanVoter hep false: davranış ve RNG birebir aynı. Metin beklenen biçimde değilse kurulum durur. */
    agendaTick=patchEngine(agendaTick,"!G.emps[m].wild && m !== 0 &&","!G.emps[m].wild && m !== 0 && !__mpHumanVoter(m) &&");
    startCouncilVote=patchEngine(patchEngine(patchEngine(startCouncilVote,
      "if (sponsor && (sponsor.dead || sponsor.id === 0)) sponsor = null;","if (sponsor && (sponsor.dead || sponsor.id === 0 || __mpHumanVoter(sponsor.id))) sponsor = null;"),
      "if (b === 0 || (sponsor","if (b === 0 || __mpHumanVoter(b) || (sponsor"),
      "    if (id === 0) continue;","    if (id === 0 || __mpHumanVoter(id)) continue;");
    /* councilTick başka bir runtime katmanınca sarılı (metni yamalanamaz): ayın konsey adımı sırasında AI'nın "ara ara katılır" zarı
       uzak insanı konseye YAZAMAZ (zar aynı sırada çekilir; uzak insan yokken birebir aynı). İnsanın kendi katılımı 'councilJoin' komutuyla. */
    let inCncTick=0;const ct0=councilTick,jc0=joinCouncil;
    councilTick=function(){inCncTick++;try{return ct0.apply(this,arguments);}finally{inCncTick--;}};
    joinCouncil=function(e){if(inCncTick&&RH(e)){ST.blockedAI++;return false;}return jc0.apply(this,arguments);};
    const fcv=finishCouncilVote;
    finishCouncilVote=function(){const c=G.council;
      if(c&&c.vote&&!c.vote.done&&(c.vote.age||0)<=24&&c.members.some(id=>{const o=G.emps[id];return o&&!o.dead&&(id===0||RH(o))&&!(typeof isVassal==='function'&&isVassal(o)&&c.members.includes(o.overlord))&&
        !c.vote.yes.includes(id)&&!c.vote.no.includes(id);})&&c.members.some(id=>RH(G.emps[id])))return;   // insan üyelerin oyu bekleniyor
      return fcv.apply(this,arguments);};
    const perm=claimPermanent;
    claimPermanent=function(e){const c=G.council;if(c&&e&&c.members.some(id=>id!==e.id&&RH(G.emps[id])||id!==e.id&&id===0&&RH(e))){ST.blockedAI++;
        return {ok:false,why:'Daimi hükümdarlık oylamasında üyelerin oyu motorda zarla belirlenir; başka insan üye varken çok oyunculuda talep edilemez.'};}return perm.apply(this,arguments);};
    for(const [nm,fn] of [['bribeVote',bribeVote],['blackmailVote',blackmailVote]]){const f0=fn;
      const w=function(e,target){if(e&&!e.ai&&target&&isHumanActor(target)&&(RH(target)||RH(e))){ST.blockedAI++;return {ok:false,why:'İnsan oyuncunun konsey oyunu kendisi verir; rüşvet / şantaj çok oyunculuda yalnız AI üyeye yapılır.'};}
        const r=f0.apply(this,arguments);if(nm==='bribeVote'&&r&&r.ok&&e&&e.ai&&target&&RH(target))NOTE(target.id,e.name+' senato oyun için '+r.miktar+' mineral teklif etti (oyunu yine sen verirsin)','sci');return r;};
      if(nm==='bribeVote')bribeVote=w;else blackmailVote=w;}
    /* MP.7.3: bağımsızlık savaşı ve fısıltı işlemi motorda yalnız G.p içindi (const e = G.p); aktör parametresi eklenir (parametresiz çağrı aynen) */
    playerRevolt=patchEngine(playerRevolt,"const e = G.p;","const e = arguments[0] || G.p;");
    playerWhisper=patchEngine(playerWhisper,"const e = G.p;","const e = arguments[3] || G.p;");
    /* MP.7.2: ültimatomda hedefin "boyun eğme" kararı zarla verilir (AI davranışı). Host'un kendi STARS arayüzünden bir insana
       ültimatom → insan adına zar. Çok oyunculuda insan hedefe yapılmaz (misafir komutu da aynı kuralla reddedilir). */
    const ult=sendUltimatum;
    sendUltimatum=function(e,target){if(target&&isHumanActor(target)&&(RH(target)||RH(e))){ST.blockedAI++;return {ok:false,why:'İnsan oyuncunun kararını zar veremez; ültimatom çok oyunculuda yalnız AI devlete verilir.'};}return ult.apply(this,arguments);};
    aiStatusQuoTick=patchEngine(aiStatusQuoTick,'if (o.id === 0){\n        /* Oyuncuya teklif edilir','if (__mpHumanVoter(o.id)){__mpSqOffer(e,o);e._sqCd=(G.memAge||0)+24;continue;}\n      if (o.id === 0){\n        /* Oyuncuya teklif edilir');
  }
  function patchEngine(fn,from,to){
    const src=String(fn);if(src.split(from).length!==2)throw Error('MP.3.1: motor metni beklenen biçimde değil — '+from);
    return (0,eval)('('+src.replace(from,to)+')');   // global kapsamda: motorun genel adlarını aynen görür
  }

  /* ═══ MP-P0-DESYNC2 — bağlantı kaybında GEÇİCİ AI KORUMASI (oda seçeneği, varsayılan kapalı) ═══
     Kapalıyken hiçbir şey yapılmaz (koltuk ve eşitleme davranışı P26 ile aynı). Açıkken host, bir misafir koltuğunda doğrulanmış kopma
     (relay ayrılışı: p.conn yok) ya da misafirin bildirdiği kalıcı "dünya güncel değil" durumu OYUN AKARKEN 30 gerçek saniye sürerse
     korumayı başlatır. Duraklatmada / hız 0'da sayaç ilerlemez; kısa gecikme ve hareketsizlik tetik değildir. Koruma sırasında devlet ve
     koltuk oyuncuda kalır (e.ai değişmez, tam devlet AI'sı yok); host yalnız MEVCUT savaştaki görünür düşmanın kendi gücünden üstün olduğu
     sistemdeki kendi filolarını mevcut 'move' komut yolundan (aynı why/apply kuralları) güvenli dost sisteme çeker. Harcama, üretim, savaş,
     diplomasi ve oy oyuncuya kalır. İade: aynı koltuğun ŞU ANKİ bağlantısına koruma başladıktan sonra giden TAM aynanın tam o
     revizyonunun uygulandığı bildirilince; önce koruma kapanır, sonra oyuncu emirleri kabul edilir. Durum Save8'e / pakete girmez. */
  const GUARD_MS=Number.isFinite(opts.guardMs)?opts.guardMs:30000,GUARD_MAX_ORDERS=4;let guardEpoch=0,guardAt=null;
  function setGuard(v){if(!L||!['created','waiting','ready','resume'].includes(L.phase))return {ok:false,why:'phase'};if(typeof v!=='boolean')return {ok:false,why:'bad-value'};if(L.guard!==v){L.guard=v;broadcastLobby();}return {ok:true};}
  function guardRunning(){return !!L&&L.phase==='ingame'&&!S.paused&&(G.speed|0)>0;}
  function guardProblem(p){if(!p.conn)return 'offline';const y=p.sync;return y&&y.conn===p.conn&&y.stale&&now()-y.at<15000?'sync':null;}
  function guardTick(){
    const t=now(),dt=guardAt===null?0:Math.max(0,Math.min(5000,t-guardAt));guardAt=t;if(!L)return;const run=guardRunning();let moved=0;
    for(const p of guests()){if(p.empireId===null||p.visitor)continue;const e=G.emps[p.empireId];if(!e||e.dead){p.guardWait=0;continue;}
      if(p.guard){if(run)moved+=guardAct(p,e);continue;}
      if(!L.guard){p.guardWait=0;p.guardSeen=false;continue;}
      const why=guardProblem(p);if(!why){p.guardWait=0;p.guardSeen=false;continue;}
      /* sorunun İLK görüldüğü (ya da duraklatmadan dönülen) nabız sayılmaz: süre her zaman ≥ GUARD_MS gerçek ve akan oyun süresidir */
      if(run){if(p.guardSeen)p.guardWait=(p.guardWait||0)+dt;p.guardSeen=true;}else p.guardSeen=false;
      if(p.guardWait>=GUARD_MS)guardStart(p,why);}
    if(moved)publish();
  }
  function guardNote(p,on,extra){const name=String(p.name).slice(0,24);for(const o of guests())if(o!==p&&o.conn)out(o.conn,{v:PROTOCOL,type:'guardNote',on,name});
    broadcastLobby();if(opts.onGuard)try{opts.onGuard({on,playerId:p.playerId,name,empireId:p.empireId,...extra});}catch{}}
  function guardStart(p,why){
    p.guard={epoch:++guardEpoch,since:now(),day:G.day,reason:why,actions:[],orders:new Map()};p.guardWait=0;p.guardSeen=false;stats.guards=(stats.guards|0)+1;
    S.journal.push({rev:S.worldRevision,day:G.day,playerId:p.playerId,empireId:p.empireId,guard:'on',reason:why});
    if(p.conn){p.lastMirror=null;out(p.conn,{v:PROTOCOL,type:'guard',on:true,epoch:p.guard.epoch,reason:why});}   // bağlıysa bir sonraki ayna TAM gider
    guardNote(p,true,{reason:why});
  }
  function guardEnd(p){
    const g=p.guard;p.guard=null;p.guardWait=0;p.guardSeen=false;const secs=Math.round((now()-g.since)/1000),actions=g.actions.slice(-12);p.guardLast={epoch:g.epoch,secs,actions};
    S.journal.push({rev:S.worldRevision,day:G.day,playerId:p.playerId,empireId:p.empireId,guard:'off',orders:g.actions.length});
    if(p.conn)out(p.conn,{v:PROTOCOL,type:'guard',on:false,epoch:g.epoch,secs,orders:g.actions.length,actions});
    guardNote(p,false,{secs,orders:g.actions.length});
  }
  function guardSynced(p){
    const g=p.guard,y=p.sync;if(!g||!y||y.conn!==p.conn||y.stale)return;
    if(y.full&&p.fullConn===p.conn&&(p.fullAt||0)>=g.since&&y.rev===p.fullRev)return guardEnd(p);
    const t=now();if(t-(g.askAt||0)>5000){g.askAt=t;p.lastMirror=null;publishTo(p,S.worldRevision);}   // kurulan dünya bu oturumun TAM aynası değil: bir TAM ayna gönderilir
  }
  /* görünür düşman gücü (yalnız mevcut savaş, yalnız oyuncunun gördüğü) — RNG yok, motor durumu yazılmaz */
  function guardThreat(e,vis,id){let w=0;for(const f of G.fleets){if(f.e===e.id||!f.ships.length||!isArmed(f)||!e.war[f.e])continue;const at=f.mv?f.mv.to:f.sys;if(at===id&&vis.has(at))w+=fleetPower(f);}return w;}
  function guardAct(p,e){
    /* plan salt okumadır (pure: motorun _ önbellekleri değişmez); emirler ayrıca mevcut 'move' komutuyla yürütülür */
    const g=p.guard,plan=pure(()=>{const vis=actorVision(e),out=[];
      for(const f of G.fleets){if(out.length>=GUARD_MAX_ORDERS)break;if(f.e!==e.id||!f.ships.length||f.mv||!(f.sys>=0))continue;
        const o=g.orders.get(f.id);if(o!==undefined&&(f.path.length||f.sys!==o))continue;   // verilmiş geri çekilme sürüyor
        if(o===undefined&&(f.path.length||f.ord||f.explore||f.auto))continue;   // oyuncunun kabul edilmiş emri / görevi olduğu gibi yürür
        const here=guardThreat(e,vis,f.sys);if(here<=0)continue;let mine=0;for(const x of G.fleets)if(x.e===e.id&&x.sys===f.sys&&!x.mv&&x.ships.length&&isArmed(x))mine+=fleetPower(x);if(here<=mine)continue;
        /* en yakın (sıçrama) güvenli dost sistem: kendi sistemi ve orada görünür düşman yok; önce (terk edilen sistem dışında) komşusunda da düşman olmayanlar */
        const seen=new Set([f.sys]),q=[[f.sys,0]],calm=[],open=[];
        while(q.length){const [id,d]=q.shift();if(d>=6)continue;for(const nb of G.sys[id].lanes){if(seen.has(nb))continue;seen.add(nb);q.push([nb,d+1]);
          const s=G.sys[nb];if(s.owner!==e.id||guardThreat(e,vis,nb)>0)continue;(s.lanes.some(x=>x!==f.sys&&guardThreat(e,vis,x)>0)?open:calm).push(nb);}}
        if(calm.length||open.length)out.push({f,cands:calm.concat(open)});}
      return out;});
    let n=0;
    for(const {f,cands} of plan)for(const to of cands){const from=f.sys,x=execute('guard:'+p.playerId,e.id,{kind:'move',fleet:f.id,to});
      if(x.ok){g.orders.set(f.id,to);g.actions.push({fleet:String(f.name||'Filo').slice(0,48),from:String(G.sys[from].name).slice(0,32),to:String(G.sys[to].name).slice(0,32),day:Math.floor(G.day)});if(g.actions.length>64)g.actions.shift();n++;stats.guardOrders=(stats.guardOrders|0)+1;break;}}
    return n;
  }
  /* ═══ MP.4 — çok oyunculu kayıt paketi: Save8 + oturum + MP.3 teklif deposu. Jeton kayda girmez (tuzlu özet). ═══ */
  function snapshot(o={}){
    if(G._sideBuf||(typeof _dealTxActive!=='undefined'&&_dealTxActive)||(typeof _loadTxActive!=='undefined'&&_loadTxActive))return {ok:false,why:'busy'};   // yarım işlem kayda girmez
    if(L&&!['ingame','paused'].includes(L.phase))return {ok:false,why:'phase'};
    const save8=serialize(),gs=[...S.players.values()].filter(p=>p.playerId==='host'||p.empireId!==null);
    const players=gs.map(p=>{const x={playerId:p.playerId,name:String(p.name).slice(0,24),empireId:p.empireId,seat:p.seat|0,color:String(p.color||''),lastSeq:p.lastSeq|0};
      if(p.playerId!=='host'){x.wasAI=!!p.wasAI;x.takeover=p.takeover?JSON.parse(JSON.stringify(p.takeover)):null;
        x.legacyCommands=p.legacyCommands===null?null:[...p.legacyCommands];
        if(p.token){const salt=random(16);x.auth={salt,hash:sha256(salt+':'+p.token)};}else x.auth=p.auth?{...p.auth}:null;}
      return x;});
    const hostE=G.emps[hostEmpireId],name=String(o.name||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,40)||(hostE?String(hostE.name).slice(0,40):'Galaksi');   // tarih ayrı alanlarda (year/month)
    const body={format:PKG_FORMAT,mpVersion:PKG_VERSION,build:typeof BUILD_ID==='string'?BUILD_ID:null,createdAt:now(),saveId:S.saveId,
      session:{roomId:S.roomId,worldRevision:S.worldRevision,hostEmpireId,speed:sharedSpeed().want,capacity:L?L.capacity:Math.max(2,players.length),settings:L&&L.settings?{...publicGalaxy(L.settings),...(L.guard?{aiGuard:true}:{})}:null,
        players,notes:Object.fromEntries([...notes].map(([k,v])=>[k,v.slice(-12)]))},
      diplomacy:{next:D.next,offers:JSON.parse(JSON.stringify(D.offers)),...(SQ.length?{sq:SQ.map(q=>({from:q.from,to:q.to,born:q.born,expires:q.expires,status:q.status}))}:{})},   // MP.6.3: statüko teklifleri
      display:{name,year:G.year,month:G.month,day:Math.floor(G.day),size:L&&L.settings?L.settings.size:null,systems:G.sys.length,
        humans:gs.map(p=>({name:String(p.name).slice(0,24),empire:G.emps[p.empireId]?String(G.emps[p.empireId].name):'?',host:p.playerId==='host'?1:0}))}};
    const h8=sha256(save8);
    return {ok:true,pkg:{...body,save8,integrity:{alg:'SHA-256',save8:h8,body:sha256(canon({...body,save8:h8}))}}};
  }
  /* Yüklenen kayıttan oturum: oyuncular bağlantısız ve doğrulanmamış (yalnız özet), devletleri ayrılmış, teklif deposu geri. */
  function restoreSession(pkg){
    const ss=pkg.session;S.saveId=pkg.saveId;S.worldRevision=ss.worldRevision;S.players.clear();S.slots.clear();S.conns.clear();
    for(const x of ss.players){const p={...x,token:null,conn:null,results:new Map(),legacyCommands:restoreLegacyCommands(x),lastView:null,lastRev:0,lastSeen:now(),ready:true,tab:'oyun',claim:x.empireId,rate:[]};
      if(x.playerId==='host'){p.token=null;delete p.auth;}S.players.set(p.playerId,p);if(x.empireId!==null)S.slots.set(x.empireId,x.playerId);}
    D.next=pkg.diplomacy.next;D.offers=JSON.parse(JSON.stringify(pkg.diplomacy.offers));
    SQ.length=0;for(const q of pkg.diplomacy.sq||[])SQ.push({...q,...(q.status==='pending'&&G.day>=q.expires?{status:'expired'}:{})});   // MP.6.3: süresi dolan yapay uzatılmaz
    notes.clear();for(const [k,v] of Object.entries(ss.notes||{}))notes.set(+k,v.slice(-12));
    newsBy.clear();newsVisCache.clear();warSeen.clear();recoverWarNews();
    if(L){L.phase='resume';L.capacity=ss.capacity;L.guard=ss.settings?.aiGuard===true;
      const input=ss.settings?publicGalaxy(ss.settings):null, worldSettings=G.cfg&&galaxyFromWorld(G.cfg);
      L.settings=worldSettings?.aiRivals?{...(input||worldSettings),aiCount:worldSettings.aiCount,...copyRivals(worldSettings)}:input;
      if(worldSettings?.strategic===false)L.settings={...(L.settings||worldSettings),strategic:false};
      if(worldSettings?.culture===true)L.settings={...(L.settings||worldSettings),culture:true,...(worldSettings.cultureMul?{cultureMul:worldSettings.cultureMul}:{})};
      L.galaxyRev=1;L.seatNext=Math.max(1,...ss.players.map(x=>(x.seat|0)+1));
      L.resume={name:pkg.display.name,year:pkg.display.year,month:pkg.display.month,size:pkg.display.size,createdAt:pkg.createdAt};}
  }
  /* Devam: host açıkça başlatır. Kimliği doğrulanmamış ziyaretçiler çıkar; bekleyen koltuklar ayrılmış kalır (AI yönetmez). */
  function resumeStart(){
    if(!L||L.phase!=='resume')return {ok:false,why:'phase'};
    for(const p of guests())if(p.visitor){if(p.conn){out(p.conn,{v:PROTOCOL,type:'error',code:'game-started'});kick(p.conn,'game-started');S.conns.delete(p.conn);}S.players.delete(p.playerId);}
    L.phase='ingame';delete L.resume;broadcastLobby();publish();return {ok:true};
  }
  /* Kimlik kurtarma: yalnız host, yalnız bağlı olmayan koltuk ve bağlı bir ziyaretçi için (başka oyuncunun aktif devleti devralınamaz). */
  function recoverSeat(visitorPid,seatPid){
    const v=S.players.get(visitorPid),p=S.players.get(seatPid);
    if(!L||!['resume','ingame','paused'].includes(L.phase))return {ok:false,why:'phase'};
    if(!v||!v.visitor||!v.conn)return {ok:false,why:'visitor'};
    if(!p||seatPid==='host'||p.visitor||p.empireId===null)return {ok:false,why:'seat'};
    if(p.conn)return {ok:false,why:'seat-online'};
    const conn=v.conn;S.players.delete(visitorPid);p.conn=conn;p.token=random(16);p.auth=null;p.verified='host-recovery';p.lastView=null;p.lastSeen=now();S.conns.set(conn,p.playerId);
    S.journal.push({rev:S.worldRevision,day:G.day,playerId:seatPid,empireId:p.empireId,recover:1});
    out(conn,{v:PROTOCOL,type:'assign',room:S.roomId,saveId:S.saveId,hostId:S.hostId,playerId:p.playerId,token:p.token,empireId:p.empireId,lastSeq:p.lastSeq,rev:S.worldRevision});
    if(L.phase!=='resume')publishTo(p,S.worldRevision);broadcastLobby();return {ok:true};
  }
  /* ---------- oturum metadatası (Save8'den ayrı, sürümlü) ---------- */
  function meta(saveText){
    return {mpMeta:1,saveId:S.saveId,roomId:S.roomId,worldRevision:S.worldRevision,hostId:S.hostId,
      build:typeof BUILD_ID==='string'?BUILD_ID:null,saveVersion:8,seed:G.seed,day:G.day,speed:sharedSpeed().want,access:S.access,
      saveHash:typeof saveText==='string'?fnv(saveText):null,
      players:[...S.players.values()].map(p=>({playerId:p.playerId,name:p.name,token:p.token,empireId:p.empireId,lastSeq:p.lastSeq,wasAI:p.wasAI,takeover:p.takeover,lastSeen:p.lastSeen,
        ...(p.playerId==='host'?{}:{legacyCommands:p.legacyCommands===null?null:[...p.legacyCommands]})}))};
  }
  function restore(m,saveText){
    if(!plain(m)||m.mpMeta!==1||m.saveVersion!==8||m.roomId!==S.roomId)return {ok:false,why:'meta'};
    if(m.saveHash!==fnv(saveText))return {ok:false,why:'save-mismatch'};
    if(typeof BUILD_ID==='string'&&m.build!==BUILD_ID)return {ok:false,why:'build'};
    for(const x of m.players)if(x.playerId!=='host'&&x.empireId!==null){const e=G.emps[x.empireId];if(!e||e.ai!==false)return {ok:false,why:'slot-state'};}
    S.saveId=m.saveId;S.worldRevision=m.worldRevision;S.players.clear();S.slots.clear();S.conns.clear();
    for(const x of m.players){S.players.set(x.playerId,{...x,conn:null,results:new Map(),legacyCommands:restoreLegacyCommands(x),lastView:null,lastRev:0});if(x.empireId!==null)S.slots.set(x.empireId,x.playerId);}
    return {ok:true};
  }
  /* MP.1 — uzak insanların keşif belleği: oyuncu için updateVision'ın yaptığını
     (görülen sisteme s.seen'e kimlik yazmak) aynı kuralla yapar. Yalnız uzak insan
     devletleri; tek oyunculu oyunda ve insan yoksa hiçbir şey yazmaz. RNG yok. */
  function observeHumans(){let n=0;
    for(const e of G.emps){if(!remoteHuman(e)||e.dead)continue;
      const panopt=hasCivic(e,'panopt');
      for(const id of actorVision(e)){const s=G.sys[id];if(!s)continue;
        if(!s.seen.includes(e.id))n++;
        if(!panopt)rememberNativeChart(s,e.id);else if(!s.seen.includes(e.id))s.seen.push(e.id);
      }
      if(typeof AI_VIEW_CACHE!=='undefined')AI_VIEW_CACHE.delete(e);}
    return n;}
  /* ---------- MP.1 lobi host API'si (ağdan erişilemez) ---------- */
  const SETTINGS_KEYS=['size','shape','aiCount','seed','planetMul','tension','aiRivals','anomalies','strategic','culture','cultureMul'];
  function configure(set){
    if(!L)return {ok:false,why:'no-lobby'};
    if(!['created','waiting','ready'].includes(L.phase))return {ok:false,why:'phase'};
    if(!plain(set)||!onlyKeys(set,SETTINGS_KEYS)||has(set,'strategic')&&typeof set.strategic!=='boolean'||has(set,'culture')&&set.culture!==true||has(set,'cultureMul')&&cultureMulOf(set)===1||has(set,'aiRivals')&&!validRivals(set.aiRivals,set.aiCount))return {ok:false,why:'bad-settings'};
    if(!has(SIZES,set.size)||SIZES[set.size].available===false||(set.shape!==undefined&&!has(SHAPES,set.shape))||(set.planetMul!==undefined&&!(PLANET_MULS.includes(set.planetMul)&&set.planetMul!==1))||(set.tension!==undefined&&!['sakin','calkantili'].includes(set.tension))||(set.anomalies!==undefined&&!['kapali','seyrek','az','yogun'].includes(set.anomalies))||!int(set.aiCount,1,48)||!int(set.seed,1,2147483647))return {ok:false,why:'bad-settings'};
    if(set.aiCount+(L.mode==='design'?L.capacity:1)>SIZES[set.size].sys)return {ok:false,why:'galaxy-too-small'};
    if(L.mode==='design'){
      /* MP.7: galaksi OYUN BAŞLARKEN taslaklarla kurulur; burada yalnız ayar doğrulanır. AI + insan ≤ 49 (ID 0–63 için özel taraf payı korunur). */
      if(set.aiCount+(L.capacity-1)>48)return {ok:false,why:'too-many-states'};
      if(set.aiCount>SCALE_ACCEPTANCE.maxAI)return {ok:false,why:'unverified-scale'};
      L.settings={...set,...copyRivals(set)};L.galaxyRev++;L.phase='waiting';
      for(const p of guests()){if(p.draft&&!draftCheck(p.draft).ok)p.draft=null;p.ready=false;}   // ayar değişti: hazırlar sıfır, taslaklar yeniden denetlenir
      broadcastLobby();return {ok:true};
    }
    if(set.aiCount<L.capacity-1)return {ok:false,why:'ai-below-capacity'};
    if(set.aiCount>SCALE_ACCEPTANCE.maxAI)return {ok:false,why:'unverified-scale'};
    const r=opts.lobby.generate({...set,...copyRivals(set)});if(!r||!r.ok)return {ok:false,why:'generate'};
    L.settings={...set,...copyRivals(set)};L.galaxyRev++;L.phase='waiting';
    for(const p of guests()){p.claim=null;p.ready=false;}          // ayar değişti: seçim ve hazırlar sıfır
    broadcastLobby();return {ok:true};
  }
  function setCapacity(n){
    if(!L||!['created','waiting','ready'].includes(L.phase))return {ok:false,why:'phase'};
    if(!int(n,2,4))return {ok:false,why:'bad-capacity'};
    if(guests().length>n-1)return {ok:false,why:'too-many'};
    if(L.mode==='design'){if(L.settings&&L.settings.aiCount+n-1>48)return {ok:false,why:'too-many-states'};if(L.settings&&L.settings.aiCount+n>SIZES[L.settings.size].sys)return {ok:false,why:'galaxy-too-small'};}
    else if(L.settings&&L.settings.aiCount<n-1)return {ok:false,why:'ai-below-capacity'};
    L.capacity=n;broadcastLobby();return {ok:true};
  }
  function claimFor(pid,empire){const p=S.players.get(pid);if(!L||!p||pid==='host')return {ok:false,why:'player'};
    if(!['waiting','ready'].includes(L.phase))return {ok:false,why:'phase'};return setClaim(p,empire);}
  function setHostTab(tab){if(!L||!TABS.includes(tab))return {ok:false};const h=S.players.get('host');if(h.tab!==tab){h.tab=tab;broadcastLobby();}return {ok:true};}
  function start(){
    const c=canStart();if(!c.ok){if(L&&c.why==='already-started')L.starts++;return c;}
    L.phase='starting';L.starts++;
    if(L.mode==='design'){
      /* MP.7: bütün taslaklar son kez motorun kurallarıyla denetlenir; galaksi host'un ayarları + host taslağı (CFG) + misafir
         taslaklarıyla (koltuk sırasıyla id 1..k) gerçek setupGame'le kurulur. Başarısızlıkta lobiye dönülür, dünya değişmez sayılır. */
      const gs=guests().sort((a,b)=>a.seat-b.seat),drafts=[];
      for(const p of gs){const c=draftCheck(p.draft);if(!c.ok){p.draft=null;p.ready=false;L.phase='waiting';broadcastLobby();return {ok:false,why:'guest-draft'};}drafts.push(c.draft);}
      const hd=hostDraftNow();if(!hd.ok){L.phase='waiting';broadcastLobby();return {ok:false,why:'host-draft'};}
      let r;try{r=opts.lobby.generate({...L.settings,...copyRivals(L.settings),aiCount:L.settings.aiCount+drafts.length,humans:drafts,host:hd.draft});}catch(e){r={ok:false,why:String(e&&e.message||e)};}
      if(!r||!r.ok){L.phase='waiting';broadcastLobby();return {ok:false,why:'generate',detail:r&&r.why};}
      for(let i=0;i<gs.length;i++){const a=assign(gs[i].playerId,i+1);if(!a.ok){L.phase='waiting';broadcastLobby();return {ok:false,why:'assign:'+a.why};}}
      observeHumans();L.phase='ingame';broadcastLobby();publish();return {ok:true};
    }
    const done=[];
    for(const p of guests()){const r=assign(p.playerId,p.claim);if(!r.ok){for(const d of done)release(d,true);L.phase='waiting';broadcastLobby();return {ok:false,why:'assign:'+r.why};}done.push(p.claim);}
    observeHumans();
    L.phase='ingame';broadcastLobby();publish();return {ok:true};
  }
  function kickPlayer(pid,toAI=false){
    const p=S.players.get(pid);if(!p||pid==='host')return {ok:false};
    if(p.token&&L)L.banned.add(p.token);
    if(p.empireId!==null){const eid=p.empireId;if(toAI)release(eid,true);else{S.slots.delete(eid);p.empireId=null;}}
    if(p.conn){out(p.conn,{v:PROTOCOL,type:'error',code:'kicked'});kick(p.conn,'kicked');S.conns.delete(p.conn);}
    S.players.delete(pid);broadcastLobby();return {ok:true};
  }
  function closeRoom(){if(!L)return {ok:false};L.phase='closed';broadcastLobby();for(const p of guests())if(p.conn){kick(p.conn,'room-closed');S.conns.delete(p.conn);p.conn=null;}return {ok:true};}
  if(opts.resume){if(!L)throw Error('MP.4: kayıttan devam lobi kipi ister');restoreSession(opts.resume);}
  const newsOf=id=>JSON.parse(JSON.stringify((newsBy.get(id)||{records:[]}).records));
  return {newsOf,onMessage,onLeave,onJoin(){},publish,pulse,publishTo,speedSync,assign,release,installGuards,meta,restore,viewFor,local,dip:D,dipView,polView:e=>pure(()=>polView(e)),
    snapshot,resumeStart,recoverSeat,setGuard,guardTick,guardState:pid=>{const p=S.players.get(pid);return p?{active:!!p.guard,wait:p.guardWait|0,reason:p.guard?p.guard.reason:null,actions:p.guard?p.guard.actions.slice():[],last:p.guardLast||null}:null;},
    isHuman:humanEmpire,isRemoteHuman:remoteHuman,state:S,stats,COMMANDS,HANDLERS,clock,fnv,observeHumans,
    configure,setCapacity,claimFor,setHostTab,start,canStart,draftCheck,kick:kickPlayer,close:closeRoom,lobbyView:()=>L&&lobbyView(S.players.get('host')),lobby:L,
    /* MP.1.1: duraklatma nedeni (host-offline / host-background) misafire lobide 'pause' olarak gider; MP.0 çağrısı nedensiz kalır. */
    setPaused(v,why){S.paused=!!v;if(L&&['ingame','paused'].includes(L.phase)){const ph=v?'paused':'ingame',pw=v?(why||'host'):null;if(L.phase!==ph||L.pause!==pw){L.phase=ph;L.pause=pw;broadcastLobby();}}}};
}
root.StarsMP={PROTOCOL,createHost,fnv,isHumanActor,actorVision,TABS,sha256,canon,validatePackage,loadWorld,upgradeLegacy,save8Kind,packageFromSave8,PKG_FORMAT,PKG_VERSION};
})(typeof globalThis!=='undefined'?globalThis:this);
