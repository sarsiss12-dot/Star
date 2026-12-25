'use strict';
/* KÜLTÜR-V3-AĞAÇLAR-2 — MP (Node, gerçek mp-core + mirror). Bütün alımlar misafirin 'culture' komutuyla ve yalnız gerçek açık düğümlerle.
   L1 iki yol ve kardeş dal; L2 aynı anda gelen emirler; L3 kötü / geçersiz emirler; L4 misafir dünyası aynı kararı verir; L5 paket: bekleyen seçim, sahte seçim, MP4 okuma. */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');const {runtime}=require('./helpers/runtime');
const ROOT=path.resolve(__dirname,'..');let pass=0,fail=0;
function test(n,fn){try{fn();pass++;console.log('✓ '+n);}catch(e){fail++;console.log('✗ '+n+' — '+String(e&&e.stack||e).slice(0,700));}}
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const h=runtime({root:ROOT});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
for(const f of ['mp0/mp-core.js','mp6/mirror.js'])h.run(fs.readFileSync(path.join(ROOT,'research',f),'utf8'));
h.run(`var MP=StarsMP.createHost({roomId:'kv4',random:rand,send:(c,t)=>out.push([c,t]),kick(){},lobby:{generate(s){const {culture:_c,...d}=CFG;setupGame({...d,...s});G.autoSave=false;return {ok:true}}}});MP.installGuards();MP.setCapacity(4);
  var CFGR=MP.configure({size:'orta',aiCount:5,seed:22,culture:true});for(const [c,e]of [['B',1],['C',3]]){MP.onMessage(c,JSON.stringify({v:1,type:'hello',name:c}));MP.onMessage(c,JSON.stringify({v:1,type:'claim',empire:e}));MP.onMessage(c,JSON.stringify({v:1,type:'ready',value:true}));}
  if(!CFGR.ok||!MP.start().ok)throw Error('start');var seq={},B=G.emps[1],C=G.emps[3];function give(e,k){const s=cultureState(e);s.k+=k;s.in+=k;}
  function bitir(e){while(e.culture.jobs.length){G.day=Math.max(G.day,Math.min(...e.culture.jobs.map(j=>j.due))/2);cultureTick(.5);}}
  var mir=i=>StarsMirror.build(i,{cosmeticSeed:1,log:[],news:[]});`);
let last={};
function cmd(c,x,again){const k=h.sb.out.length;if(!again){const s=h.run(`seq['${c}']=(seq['${c}']||0)+1`);last[c]=JSON.stringify({v:1,type:'cmd',seq:s,cid:'kvb'+c+String(s).padStart(6,'0'),cmd:x});}h.sb.message=last[c];h.run(`MP.onMessage('${c}',message)`);
  return h.sb.out.slice(k).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='result');}
const err=r=>r.status==='ok'?'ok':(r.code||'')+(r.detail?.length?'|'+r.detail.join(' '):'');
const buy=(c,node,rev=h.run(`cultureView(${c}).rev`))=>err(cmd(c,{kind:'culture',node,rev}));
/* ret: Save8, RNG ve bütün puanlar aynı */
const ret=(f,re)=>{const a=h.run('serialize()+RND_STATE'),r=f();assert.match(r,re);assert.equal(h.run('serialize()+RND_STATE')===a,true,'ret iz bıraktı: '+r);return r;};
const nodes=J(h,'[...CULTURE_BY_ID.values()].map(x=>({id:x.id,tree:x.tree,spec:x.spec}))');

test('L1 gerçek emirle iki yol: ikinci giriş ödenince öteki dört yolun 48 düğümü, uzmanlaşma ödenince kardeş dallar kapanır; benimseme bitince de aynı',()=>{
  h.run('give(B,3000);give(C,3000)');assert.equal(buy('B','B0'),'ok');assert.equal(buy('B','A0'),'ok');
  const other=nodes.filter(x=>x.tree&&!['bilim','askeri'].includes(x.tree)).map(x=>x.id);for(const id of other)ret(()=>buy('B',id),/Kalıcı kapalı: iki ana yolun/);
  h.run('bitir(B)');assert.equal(buy('B','B1'),'ok');h.run('bitir(B)');assert.equal(buy('B','BS0'),'ok');const sib=nodes.filter(x=>x.tree==='bilim'&&x.spec&&x.spec!=='BS').map(x=>x.id);assert.equal(sib.length,10);
  for(const id of sib)ret(()=>buy('B',id),/Kalıcı kapalı: bu yolda Sentetik Zekâ uzmanlaşması seçildi/);h.run('bitir(B)');for(const id of [...sib.slice(0,2),'E0','D0'])ret(()=>buy('B',id),/Kalıcı kapalı/);
  assert.equal(h.run('C.culture.jobs.length+C.culture.done.length'),0);assert.equal(h.run('B.culture.k'),3000-40-40-60-90);console.log('  ↳ '+other.length+' yol + '+sib.length+' kardeş ret');});
test('L2 aynı anda gelen emirler: gün ilerlemeden art arda iki emir; ilki kabul, ikincisi iz bırakmaz; tekrar iletilen kabul bir kez öder; oyuncular birbirini etkilemez',()=>{
  const day=h.run('G.day'),rev=h.run('C.culture.rev');assert.equal(buy('C','S0',rev),'ok');cmd('C',null,true);assert.equal(h.run('C.culture.k'),2960);ret(()=>buy('C','I0',rev),/değişti/);assert.equal(buy('C','I0'),'ok');ret(()=>buy('C','E0'),/Kalıcı kapalı/);assert.equal(h.run('G.day'),day);
  h.run('bitir(C)');assert.equal(buy('C','I1'),'ok');h.run('bitir(C)');const r=h.run('C.culture.rev'),k=h.run('C.culture.k');assert.equal(buy('C','IM0',r),'ok');ret(()=>buy('C','IY0',r),/Kalıcı kapalı: bu yolda Mega/);ret(()=>buy('C','IY0'),/Kalıcı kapalı: bu yolda Mega/);ret(()=>buy('C','IM0'),/Benimseniyor/);assert.equal(h.run('C.culture.k'),k-90);
  assert.equal(h.run('B.culture.jobs.length'),0);ret(()=>buy('B','S0'),/iki ana yolun (Bilim ve Askerî|Askerî ve Bilim)/);});
test('L3 kötü emirler: bilinmeyen düğüm, eksik / bozuk sürüm, başka devlet, sentez ve ek alan reddedilir',()=>{
  for(const x of [{node:'ZZ9',rev:1},{node:'B2',rev:1},{node:'A1'},{node:'A1',rev:-1},{node:'A1',rev:'1'},{node:['A1'],rev:1},{node:'__proto__',rev:1},{node:'A1',rev:1,empire:3},{node:'A1',rev:1,tree:'askeri'}])ret(()=>err(cmd('B',{kind:'culture',...x})),/^bad-params/);
  ret(()=>buy('B','X06'),/Hazır değil|Gerekli/);ret(()=>buy('B','X07'),/Kalıcı kapalı: seçtiğin ana yollar/);ret(()=>buy('B','A1',99),/değişti/);ret(()=>buy('B','AK1'),/Hazır değil: Uzak silah/);});
test('L4 misafirin kendi dünyası her düğümde host ile aynı kararı ve nedeni verir; başka oyuncunun seçimi gitmez',()=>{
  for(const [i,e] of [[1,'B'],[3,'C']]){const g=runtime({root:ROOT});g.sb.S=h.run(`JSON.stringify(mir(${i}))`);assert.equal(g.run('deserialize(S)'),true,JSON.stringify(g.run('saveLoadReject()')));
    const q=x=>`[...CULTURE_BY_ID.keys()].map(id=>[id,cultureQuote(${x},id).blockers])`;assert.deepEqual(J(g,q('G.p')),J(h,q(e)));assert.equal(g.run('G.emps.slice(1).some(e=>e&&e.culture)'),false);}});
const sha=t=>crypto.createHash('sha256').update(t).digest('hex'),canon=o=>o===null||typeof o!=='object'?JSON.stringify(o):Array.isArray(o)?'['+o.map(canon).join(',')+']':'{'+Object.keys(o).sort().filter(k=>o[k]!==undefined).map(k=>JSON.stringify(k)+':'+canon(o[k])).join(',')+'}';
test('L5 paket: bekleyen uzmanlaşma yeni host\'ta kilidi korur ve aynı gün biter; bütünlüğü yeniden hesaplanmış üç yollu / iki uzmanlaşmalı paket reddedilir',()=>{
  const snap=J(h,'MP.snapshot()');assert.equal(snap.ok,true);const load=()=>{const g=runtime({root:ROOT});g.run(fs.readFileSync(path.join(ROOT,'research/mp0/mp-core.js'),'utf8'));return g;};
  const open=(g,p)=>{g.sb.pk=JSON.stringify(p);return J(g,'(()=>{const p=JSON.parse(pk),v=StarsMP.validatePackage(p);if(!v.ok)return v;try{return StarsMP.loadWorld(p)||{ok:true};}catch(e){return {ok:false,code:String(e.message)};}})()');};
  const g=load();assert.notEqual(open(g,snap.pkg).ok,false);const see='JSON.stringify(G.emps[3].culture)';assert.equal(g.run(see),h.run(see));
  const q='JSON.stringify([cultureAdopt(G.emps[3],"IY0"),cultureAdopt(G.emps[3],"E0"),cultureAdopt(G.emps[1],"BE0")])';assert.equal(g.run(q),h.run(q));assert.match(g.run(q),/Mega Endüstri/);
  const fin='G.day=G.emps[3].culture.jobs[0].due/2;cultureTick(.5);'+see;assert.equal(g.run(fin),h.run(fin));
  for(const f of [c=>add(c,'E0'),c=>add(c,'IY0'),c=>add(c,'IM1','IM2','IM4')]){const p=JSON.parse(JSON.stringify(snap.pkg)),d=JSON.parse(p.save8);f(d.emps[3].culture);p.save8=JSON.stringify(d);const {integrity,save8,...body}=p,h8=sha(save8);p.integrity={alg:'SHA-256',save8:h8,body:sha(canon({...body,save8:h8}))};
    const x=load(),r=open(x,p);assert.equal(r.ok,false,JSON.stringify(r));assert.ok(!/integrity|bütün/.test(JSON.stringify(r)),JSON.stringify(r));}
  function add(c,...ids){for(const id of ids){const k=h.run(`CULTURE_BY_ID.get('${id}').k`);c.in+=k;c.out+=k;c.done.push(id);}}});
console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
