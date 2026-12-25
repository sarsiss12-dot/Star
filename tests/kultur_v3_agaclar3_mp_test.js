'use strict';
/* KÜLTÜR-V3-AĞAÇLAR-3 — MP (Node, gerçek mp-core + mirror + misafir dünyası).
   M1 masa: insan üç taraf, misafir numaralandırması, yetkisiz yanıt; M2 gizlilik: öneri / paylaşım / iz yalnız yetkilisine; M3 paket: bekleyen öneri ve teminat yeni host'ta aynı sonucu verir. */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');const {runtime}=require('./helpers/runtime');
const ROOT=path.resolve(__dirname,'..');let pass=0,fail=0;
function test(n,fn){try{fn();pass++;console.log('✓ '+n);}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.stack||e).slice(0,900));}}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')')),read=f=>fs.readFileSync(path.join(ROOT,'research',f),'utf8');
const h=runtime({root:ROOT});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
for(const f of ['mp0/mp-core.js','mp6/mirror.js'])h.run(read(f));
h.run(`var MP=StarsMP.createHost({roomId:'kv5',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){const {culture:_c,...d}=CFG;setupGame({...d,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);
  var CFGR=MP.configure({size:'orta',aiCount:5,seed:22,culture:true});for(const [c,e]of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
  if(!CFGR.ok||!MP.start().ok)throw Error('start');var seq={},H=G.emps[0],B=G.emps[1],C=G.emps[3];
  for(const e of [H,B,C]){const s=cultureState(e);for(const id of ['D0','D1','S0','S1','SM0','SM1','SM2','DA0','DA1']){const x=CULTURE_BY_ID.get(id);if(!s.done.includes(id)){s.done.push(id);s.in+=x.k;s.out+=x.k;}}e.res.etk=500;for(const o of G.emps)if(o!==e){e.contact[o.id]=o.contact[e.id]=true;e.rel[o.id]=o.rel[e.id]=60;}}
  function days(n){for(let i=0;i<n;i++){G.day++;cultureTick(1);}}
  var mir=i=>StarsMirror.build(i,{cosmeticSeed:1,log:[],news:[]});`);
function cmd(c,x){const k=h.sb.out.length,s=h.run(`seq['${c}']=(seq['${c}']||0)+1`);h.sb.message=JSON.stringify({v:1,type:'cmd',seq:s,cid:'kv5'+c+String(s).padStart(6,'0'),cmd:x});h.run(`MP.onMessage('${c}',message)`);
  return h.sb.out.slice(k).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='result');}
const err=r=>r.status==='ok'?'ok':(r.code||'')+(r.detail?.length?'|'+r.detail.join(' '):'');
const op=(c,name,...args)=>err(cmd(c,{kind:'cultureOp',op:name,args}));
const ret=(f,re)=>{const a=h.run('serialize()+RND_STATE'),r=f();assert.match(r,re);assert.equal(h.run('serialize()+RND_STATE')===a,true,'ret iz bıraktı: '+r);};
/* gerçek misafir dünyası: ayna deserialize edilir; misafir kipi açılır */
function guest(i){const g=runtime({root:ROOT});g.sb.S=h.run(`JSON.stringify(mir(${i}))`);assert.equal(g.run('deserialize(S)'),true,JSON.stringify(g.run('saveLoadReject()')));g.run('var MP6Stars={S:{on:true}}');return g;}
test('M1 · misafir önerir, host ve öteki misafir ayrı ayrı yanıtlar; yetkisiz ve bozuk emir iz bırakmaz; antlaşma üç çiftte birlikte doğar',()=>{
  ret(()=>op('B','gundem','nap',1,3),/engine|Tanıdığın/);ret(()=>op('B','yanit',0,5,1),/açık değil/);ret(()=>op('B','gundem','nap','x!'),/bad-params/);
  assert.equal(op('B','gundem','nap',0,3),'ok');const u=h.run('B.culture.ops[0].u');
  const g=guest(3),q=J(g,'cultureAsks(G.p)');assert.equal(q.length,1);const real=v=>v===0?3:v===3?0:v;assert.equal(real(q[0].by),1);assert.equal(q[0].u,u);assert.match(g.run('UI.cultureAsksHtml()'),/data-x="yanit:1:/);
  assert.equal(op('C','yanit',1,u,1),'ok');ret(()=>op('C','yanit',1,u,1),/açık değil/);assert.equal(h.run('!!B.nap?.[3]'),false);
  assert.equal(h.run(`cultureAsks(H).length`),1);assert.equal(h.run(`cultureCommand(H,'yanit',[1,${u},1]).ok`),true);assert.equal(h.run('B.nap[3]>G.day&&B.nap[0]>G.day&&H.nap[3]>G.day'),true);
});
test('M2 · gizlilik: bekleyen öneri, paylaşılan inceleme ve sahte iz yalnız yetkili oyuncunun aynasında; misafir numarası doğru',()=>{
  assert.equal(op('B','guvence_oner',1,0),'ok');h.run("cultureOpAdd(B,{t:'kayit',s:5,d:Math.floor(G.day),x:[]});G.sys[5].owner=2;B.hitLog=[{t:0,k:'sabotaj',by:4,framed:3,caught:false,known:true}];");
  assert.equal(op('B','paylas',5,3),'ok');const c=J(h,'mir(3)').emps[0],b=J(h,'mir(1)').emps[0];
  assert.equal(c.mpCultureAsk,undefined);assert.equal(c.mpCultureShared.length,1);assert.deepEqual(c.mpCultureTrail,[{a:1,b:4,t:0}]);assert.equal(b.mpCultureTrail,undefined);assert.equal(JSON.stringify(b.hitLog).includes('framed'),false);assert.equal(b.mpCultureShared,undefined);
  h.run("cultureOpAdd(B,{t:'kargo',s:0,p:[1,0],left:5})");assert.deepEqual(J(h,'mir(1)').emps[0].culture.ops.find(w=>w.t==='kargo').p,[1,0]);h.run("cultureOpEnd(B,B.culture.ops.find(w=>w.t==='kargo'))");   /* A1: p sistem yoludur, numara değişmez */
  for(const i of [1,3]){const g=guest(i),raw=JSON.stringify(J(h,`mir(${i})`).emps.slice(1));assert.equal(/culture|kayit|guvence/.test(raw),false);assert.equal(g.run('G.emps.slice(1).some(e=>e&&e.culture)'),false);}
  assert.equal(op('C','hipotez',1,4,0),'ok');const w=J(h,'mir(3)').emps[0].culture.ops.find(w=>w.t==='hipotez');assert.deepEqual([w.e,w.vic,w.p.includes(3)],[4,1,true]);assert.equal(h.run("C.culture.ops.find(w=>w.t==='hipotez').p.includes(0)"),true);
});
test('M3 · paket: bekleyen öneri, teminat ve hipotez yeni host\'ta aynı biter; Save8 ve RNG eşit; toplam Etki korunur',()=>{
  const u=h.run("B.culture.ops.find(w=>w.t==='guvence_oner').u");assert.equal(h.run(`cultureCommand(H,'yanit',[1,${u},1]).ok`),true);assert.equal(h.run("cultureOps(B,'guvence')[0].h.join()"),'30,30');
  const snap=J(h,'MP.snapshot()');assert.equal(snap.ok,true);const g=runtime({root:ROOT});g.run(read('mp0/mp-core.js'));g.sb.pk=JSON.stringify(snap.pkg);assert.equal(J(g,'(()=>{const p=JSON.parse(pk),v=StarsMP.validatePackage(p);if(!v.ok)return v;StarsMP.loadWorld(p);return {ok:true};})()').ok,true);
  const see="JSON.stringify([G.emps.map(e=>[e.res.etk,e.rel,e.culture]),RND_STATE])";assert.equal(g.run(see),h.run(see));
  const go="for(let i=0;i<181;i++){G.day++;cultureTick(1);}"+see;assert.equal(g.run(go),h.run(go));assert.equal(h.run("G.emps.some(e=>cultureOps(e).some(w=>['guvence','hipotez'].includes(w.t)))"),false);
});
test('M4 · warp: misafir emri host kuralından geçer, misafir bedeli host ile aynı; yoldaki filoyu yalnız en yakın sistemi gören görür, uçları ve hedefi öğrenemez',()=>{
  h.run(`delete B.culture;{const s=cultureState(B);for(const id of ['B0','B1','BB0']){const x=CULTURE_BY_ID.get(id);s.done.push(id);s.in+=x.k;s.out+=x.k;}}B.techs.f_sensor=1;var K=B.home;G.sys[K].owner=1;(G.sys[K].built||(G.sys[K].built={})).nav_merkez=1;G._structAt=-1;cultureOpAdd(B,{t:'warp_tek',k:'warp'});B.res.ene=5000;
    var F=newFleet(B,K,[{c:'kru'}],'Sefer'),T=G.sys.filter(s=>s.id!==K&&s.owner<0&&!s.nest&&!s.ruin&&dist(G.sys[K],s)<=1.9*cultureWarpUnit(B)).sort((a,b)=>dist(G.sys[K],b)-dist(G.sys[K],a)||a.id-b.id)[0];newFleet(B,T.id,[{c:'bil'}],'Göz');`);
  const [f,t]=J(h,'[F.id,T.id]');const g=guest(1);assert.equal(g.run('G.p.mpCultureD'),h.run('cultureWarpUnit(B)'));
  assert.deepEqual(J(g,`cultureOpQuote(G.p,'warp',[${f},0,${t}])`),J(h,`cultureOpQuote(B,'warp',[${f},0,${t}])`));assert.equal(J(g,`cultureOpQuote(G.p,'warp',[${f},0,${t}])`).why,'');
  ret(()=>op('B','warp',f,1,t),/profil/);ret(()=>op('C','warp',f,0,t),/engine/);assert.equal(op('B','warp',f,0,t),'ok');ret(()=>op('B','warp',f,0,t),/Boşta/);
  h.run('for(let i=0;i<8;i++){G.day+=.5;stepFleets(.5);}');
  const o=J(h,`(()=>{const N=G.sys[cultureWarpNear(F)],own=mir(1).fl.find(x=>x.id===F.id),out={own:own.mv.warp>0};
    const eye=newFleet(C,N.id,[{c:'bil'}],'Göz C');const a=mir(3).fl.find(x=>x.id===F.id);out.gor=a&&[a.sys,a.x===N.x,a.y===N.y,a.mv.from===N.id&&a.mv.to===N.id&&a.mv.t===0,'warpT' in a];
    const w=F.mv;for(const [from,to] of [[w.from,w.to]]){eye.sys=[from,to].find(i=>i!==N.id)??-1;const v=humanVisionContext(C).visible.has(N.id);out.uc=v?'atla':!mir(3).fl.some(x=>x.id===F.id);}
    G.fleets=G.fleets.filter(x=>x!==eye);return out;})()`);
  assert.equal(o.own,true);assert.deepEqual(o.gor,[-1,true,true,true,false]);assert.ok(o.uc===true||o.uc==='atla',String(o.uc));const c=guest(3);assert.equal(c.run('G.emps.every(e=>!e||e.mpCultureD===undefined)'),true);return o.uc;
});
test('M5 · sessiz filo: algılamayan oyuncunun aynasında, MP görünümünde ve host haritasında hiç yok; açılınca görünür; röle kaydında temassız devlet gizli; olmayan ve görülmeyen filo aynı yanıtı alır',()=>{
  h.run(`G.fleets=G.fleets.filter(f=>f.e!==1&&f.e!==3&&f.e!==0);delete B.culture;{const s=cultureState(B);for(const id of ['S0','S1','SH0','SH1']){const x=CULTURE_BY_ID.get(id);s.done.push(id);s.in+=x.k;s.out+=x.k;}}
    var ring=(s,n)=>{let r=[s],a=new Set(r);while(n--){r=r.flatMap(i=>G.sys[i].lanes).filter(i=>!a.has(i)&&a.add(i));}return [r,a];};
    /* C ve host için: sahip sistemden tam üç sıçrama uzakta, sensör menzilinde */
    var Y=null;for(const s of G.sys){if(s.owner>=0||s.nebulaS)continue;const [,two]=ring(s.id,2),[tri]=ring(s.id,3);if([...two].some(i=>[0,3].includes(G.sys[i].owner)))continue;const x=tri.find(i=>!G.sys[i].nebulaS&&G.sys[i].owner<0);if(x!==undefined){Y=[s.id,x];break;}}
    C.mods.sensor=H.mods.sensor=4;var Q=newFleet(B,Y[0],[{c:'szm'}],'Gölge');newFleet(C,Y[1],[{c:'bil'}],'Göz C');newFleet(H,Y[1],[{c:'bil'}],'Göz H');updateVision();`);
  const see=()=>J(h,`[mir(3).fl.some(f=>f.id===Q.id),View.fleetVisible(Q),humanVisionContext(C).visible.has(Y[0]),pVis(G.sys[Y[0]]),mir(1).fl.some(f=>f.id===Q.id)]`);
  assert.deepEqual(see(),[true,true,true,true,true]);const id=h.run('Q.id');ret(()=>op('C','sessiz',id),/Gereken kültür|engine/);assert.equal(op('B','sessiz',id),'ok');assert.deepEqual(see(),[false,false,true,true,true]);
  h.sb.out.length=0;h.run('MP.publish?.()');const leak=h.sb.out.filter(([c])=>c==='C').map(x=>x[1]).join('\n');assert.equal(new RegExp('"id":'+id+'[,}]').test(leak),false);assert.equal(JSON.stringify(J(h,'mir(3)')).includes('Gölge'),false);assert.equal(JSON.stringify(J(h,'mir(3)').emps).includes('sessiz'),false);
  h.run(`{const s=cultureState(C);delete C.culture;const n=cultureState(C);for(const k of ['A0','A1','AK0','AK1']){const x=CULTURE_BY_ID.get(k);n.done.push(k);n.in+=x.k;n.out+=x.k;}}(G.sys[C.home].built||(G.sys[C.home].built={})).yildiz_topu=3;G.sys[C.home].owner=3;C.war[1]=B.war[3]=true;`);
  const a=op('C','top',h.run('C.home'),id),b=op('C','top',h.run('C.home'),999999);assert.match(a,/canlı görüşünde/);assert.equal(a,b);
  h.run(`cultureOpAdd(B,{t:'role',s:Y[0],left:45,r:[[Math.floor(G.day),0,2],[Math.floor(G.day),4,3]]});delete B.contact[4];`);const w=J(h,'mir(1)').emps[0].culture.ops.find(w=>w.t==='role');assert.deepEqual(w.r.map(r=>r[1]),[1,-1]);const g=guest(1);assert.match(g.run("CULTURE_JOBS.role.text(G.p,G.p.culture.ops.find(w=>w.t==='role'))"),/Bilinmeyen filo 3 gemi/);
  assert.equal(op('B','sessiz_kapat',id),'ok');assert.deepEqual(see().slice(0,2),[true,true]);
});
console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
