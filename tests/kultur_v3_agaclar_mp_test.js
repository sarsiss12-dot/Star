'use strict';
/* KÜLTÜR-V3-AĞAÇLAR — MP (Node, gerçek mp-core + mirror; Chromium değil).
   A1 tek komut kapısı: biçim, düğüm, aktör, tekrar iletim, tek ödeme; A2 ayna: işler yalnız sahibinde, hedef devlet yeniden numaralı;
   A3 insana karşı tesis aksatma: mağdur sonucu görür, faili görmez; A4 paket gidiş-dönüş ve bozuk iş reddi; A5 kapalı dünya. */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');const {runtime}=require('./helpers/runtime');
const ROOT=path.resolve(__dirname,'..');let pass=0,fail=0;
function test(n,fn){try{fn();pass++;console.log('✓ '+n);}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.stack||e).slice(0,700));}}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
function world(culture){const h=runtime({root:ROOT});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
  for(const f of ['mp0/mp-core.js','mp6/mirror.js'])h.run(fs.readFileSync(path.join(ROOT,'research',f),'utf8'));
  h.run(`var MP=StarsMP.createHost({roomId:'kv3',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){const {culture:_c,...d}=CFG;setupGame({...d,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);
    var CFGR=MP.configure({size:'orta',aiCount:5,seed:22${culture?',culture:true':''}});
    for(const [c,e]of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
    if(!CFGR.ok||!MP.start().ok)throw Error('start');var seq={},B=G.emps[1],C=G.emps[3];
    function chain(e,id){const c=CULTURE_BY_ID.get(id);for(const r of c.req)chain(e,r);const s=cultureState(e);if(s.done.includes(id))return;s.in+=c.k;s.out+=c.k;s.done.push(id);}
    var mir=i=>StarsMirror.build(i,{cosmeticSeed:1,log:[],news:[]});`);return h;}
function cmd(h,c,x,again){const n=h.sb.out.length;if(!again){const s=h.run(`seq['${c}']=(seq['${c}']||0)+1`);h.sb.message=JSON.stringify({v:1,type:'cmd',seq:s,cid:'kva'+c+String(s).padStart(6,'0'),cmd:x});}h.run(`MP.onMessage('${c}',message)`);
  return h.sb.out.slice(n).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='result');}
const err=r=>r.status==='ok'?'ok':(r.code||'')+(r.detail?.length?'|'+r.detail.join(' '):'');
const op=(h,c,o,...args)=>err(cmd(h,c,{kind:'cultureOp',op:o,args}));
const sha=t=>crypto.createHash('sha256').update(t).digest('hex'),canon=o=>o===null||typeof o!=='object'?JSON.stringify(o):Array.isArray(o)?'['+o.map(canon).join(',')+']':'{'+Object.keys(o).sort().filter(k=>o[k]!==undefined).map(k=>JSON.stringify(k)+':'+canon(o[k])).join(',')+'}';
const h=world(true);
h.run(`for(const id of ['EF3','E1'])chain(B,id);for(const e of [B,C])Object.assign(e.res,{min:9000,ene:9000,ala:9000,etk:900});var BS=G.sys[B.home],CS=G.sys[C.home];(BS.built||(BS.built={})).aku=1;`);

test('A1 cultureOp: bozuk biçim, bilinmeyen komut, benimsenmemiş düğüm ve başkasının tesisi reddedilir; bedel bir kez, aynı cid tek etki',()=>{
  const s=h.run('BS.id'),c0=h.run('serialize()');
  for(const x of [{op:'yok',args:[]},{op:'rezerv'},{op:'rezerv',args:'1'},{op:'rezerv',args:[-1,60]},{op:'rezerv',args:[1.5]},{op:'rezerv',args:['<b>']},{op:'rezerv',args:Array(9).fill(1)},{op:'rezerv',args:[s,60],empire:3},{op:'constructor',args:[]}])assert.equal(err(cmd(h,'B',{kind:'cultureOp',...x})),'bad-params',JSON.stringify(x));
  assert.match(op(h,'C','rezerv',s,60),/engine\|Gereken kültür/);h.run("chain(C,'EF3')");assert.match(op(h,'C','rezerv',s,60),/Akümülatör/);assert.match(op(h,'B','rezerv',s,61),/Miktar/);assert.match(op(h,'B','rezerv',9999,60),/Akümülatör/);assert.match(op(h,'B','incele',s),/Gereken kültür/);
  h.run('delete C.culture');assert.equal(h.run('B.res.ene'),9000);
  assert.equal(op(h,'B','rezerv',s,60),'ok');assert.equal(h.run('B.res.ene'),8940);cmd(h,'B',null,true);assert.equal(h.run('B.res.ene+":"+B.culture.ops.length+":"+B.culture.ops[0].v'),'8940:1:60');
  assert.equal(op(h,'B','rezerv',s,60),'ok');assert.match(op(h,'B','rezerv',s,30),/en çok 0/);assert.equal(h.run('B.res.ene'),8880);assert.equal(op(h,'B','rezerv_coz',s),'ok');assert.equal(h.run('B.res.ene'),9000);assert.ok(c0);});

test('A2 ayna: işler ve olay defteri yalnız sahibinde; hedef devlet kimliği misafirin sırasına çevrilir; duran tesis yalnız sahibine',()=>{
  h.run(`for(const id of ['SM1'])chain(B,id);B.contact[3]=C.contact[1]=B.contact[0]=G.emps[0].contact[1]=true;B.spy={3:1};cultureOpAdd(B,{t:'ag',e:3});cultureOpAdd(B,{t:'ag_plan',e:0,left:30});CS.cOff={liman:G.day+45};if(!CS.seen.includes(1))CS.seen.push(1);`);
  const m=J(h,'[1,3].map(i=>{const m=mir(i);return {ops:m.emps[0].culture?.ops||null,names:(m.emps[0].culture?.ops||[]).filter(w=>w.e!==undefined).map(w=>m.emps[w.e].name),others:m.emps.slice(1).some(e=>e&&e.culture),co:m.sys[CS.id].co||null};})');
  assert.equal(m[0].ops.length,3);assert.deepEqual(m[0].names,J(h,'[C.name,G.emps[0].name]'));assert.equal(m[1].ops,null);assert.equal(m[0].others||m[1].others,false);assert.equal(m[0].co,null,'fail bile kaydın kendisini görmez');assert.ok(m[1].co.liman);
  const g=runtime({root:ROOT});g.sb.S=h.run('JSON.stringify(mir(1))');assert.equal(g.run('deserialize(S)'),true,JSON.stringify(g.run('saveLoadReject()')));assert.equal(g.run('cultureOps(G.p).length'),3);
  h.run('delete CS.cOff;B.culture.ops=B.culture.ops.filter(w=>w.t!=="ag_plan")');});

test('A3 insan mağdur: limanı 45 gün durur, kendi bildiriminde fail yok; B sonucu kendi listesinde görür; host kartına düşmez',()=>{
  h.run(`var cp=CS.planets.find(p=>p.col&&p.owner===3);cp.col.b.liman=1;cultureOpAdd(B,{t:'kayit',s:CS.id,d:Math.floor(G.day),x:['liman']});OPS.sabotaj.risk=0;`);
  assert.equal(op(h,'B','aksat',h.run('CS.id'),'liman'),'ok');h.run('cultureTick(90)');assert.equal(h.run('Commerce.port(C,CS.id)'),false);
  const n=J(h,'MP.snapshot().pkg.session.notes'),b=JSON.stringify(n[1]||[]),c=JSON.stringify(n[3]||[]);assert.match(b,/Tesis durdu/);assert.match(c,/Tesis aksadı/);assert.match(c,/Fail bilinmiyor/);assert.ok(!c.includes(h.run('B.name')));
  assert.equal(h.run(`(G.inbox||[]).filter(x=>x.kind==='kultur').length`),0);assert.equal(h.run('C.hitLog.at(-1).known'),false);assert.ok(!('by' in J(h,'mir(3).emps[0].hitLog.at(-1)')));});

test('A4 paket gidiş-dönüş: işler, duran tesis ve ödül defteri birebir; iki dünya aynı sürer; bozuk iş reddedilir',()=>{
  h.run("cultureAward(B,'tek:fiz:2');cultureCommand(B,'rezerv',[BS.id,60]);");
  const snap=J(h,'MP.snapshot()');assert.equal(snap.ok,true);const g=runtime({root:ROOT});g.run(fs.readFileSync(path.join(ROOT,'research/mp0/mp-core.js'),'utf8'));g.sb.pk=JSON.stringify(snap.pkg);
  assert.equal(g.run(`(()=>{const p=JSON.parse(pk),v=StarsMP.validatePackage(p);if(!v.ok)return JSON.stringify(v);StarsMP.loadWorld(p);return 'ok';})()`),'ok');
  const see='JSON.stringify([G.emps.map(e=>e.culture),G.sys.map(s=>s.cOff)])';assert.equal(g.run(see),h.run(see));
  const run='for(let i=0;i<120;i++){G.day+=.5;cultureTick(.5);if(i%60===59)cultureMonth();}'+see;assert.equal(g.run(run),h.run(run));
  for(const f of [e=>{e.culture.ops[0].t='hile';},e=>{e.culture.ops.push({t:'ag',e:1});},e=>{e.culture.ops.push({t:'aksat',e:3,s:0,k:'maden',left:5});}]){const p=JSON.parse(JSON.stringify(snap.pkg)),d=JSON.parse(p.save8);f(d.emps[1]);p.save8=JSON.stringify(d);const {integrity,save8,...body}=p,h8=sha(save8);p.integrity={alg:'SHA-256',save8:h8,body:sha(canon({...body,save8:h8}))};g.sb.bad=JSON.stringify(p);
   const r=J(g,'(()=>{const p=JSON.parse(bad),v=StarsMP.validatePackage(p);if(!v.ok)return v;try{return StarsMP.loadWorld(p)||{ok:true};}catch(e){return {ok:false,code:String(e.message)};}})()');assert.equal(r.ok,false,JSON.stringify(r));assert.ok(!/integrity|bütün/.test(JSON.stringify(r)),JSON.stringify(r));
   g.sb.S=JSON.stringify(d);assert.equal(g.run('deserialize(S)'),false);}});

test('A5 kapalı dünya: komut reddedilir, Save8 ve RNG değişmez',()=>{
  const k=world(false),a=k.run('serialize()+RND_STATE');assert.match(op(k,'B','rezerv',0,60),/kapalı/);assert.equal(k.run('serialize()+RND_STATE'),a);});
console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
