'use strict';
/* BİLİM-PANEL-YENİLEME.0 — Node (vm) birim testleri. Gerçek Chromium davranışı tests/browser-bilim-panel-yenileme0-sp.cjs ve MP8_SCEN=BP'de.
   N1–N4 scienceState: misafir aynası yeniden kurulumunda (aynı dünya yüzeyi, aynı devlet kimliği, yeni G.p nesnesi) sekme / odak / zoom / konum
         korunur; başka devlet, başka dünya (kayıt yükleme / yeni oyun), başka yüzey sıfırlar.
   N5 scienceBind görünüm başına bir kez; pinch o anki durumun zoom'unu kullanır.
   N6 refreshScience parmak / kaydırma sürerken çizmez, imzayı güncellemez; bırakınca çizer.
   N7 scienceMorph (küçük sahte DOM): anahtarlı düğümler aynı nesne kalır, yer değiştirir, <details> open dokunulmaz, data-sc farkı görünümü yeniler.
   N8 p_bilim görünüm anahtarları (data-sc, ayrıntı data-tech); çizim dünyaya / RNG'ye yazmaz.
   N9 index.html kuyruk hedefi CSS bloğu tam metinle çıkarılınca PR #101 HTML'i döner (ui-preservation). */
const assert=require('assert/strict'),fs=require('fs'),path=require('path');
const {fresh}=require('./helpers/dispatch-fixture');
let pass=0,fail=0;const eq=(a,b=true)=>assert.equal(a,b);
function test(n,fn){try{fn();pass++;console.log('✓ '+n);}catch(e){fail++;console.log('✗ '+n+' — '+e.stack);}}
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):undefined;   /* STARS_ROOT=<K0 kökü> negatif kontrol */
function setup(){const h=fresh(0,ROOT);h.run(`E.techs={};E.rq={fiz:null,top:null,muh:null};E.rp={fiz:0,top:0,muh:0};delete E.research;E.res.ara=0;`);return h;}
/* misafir aynası gibi: aynı devletin YENİ nesnesi + yeni G.emps; açık bilim yüzeyi yeni dünyaya taşınır (guest-stars rebuild0) */
const mirrorRebuild=(h,carrySurface=true,id)=>h.run(`(function(){var pane=$('diploPane'),old=G.emps,n=JSON.parse(JSON.stringify(G.p));${id!==undefined?'n.id='+id+';':''}
  var emps=old.slice();emps[n.id]=n;G.emps=emps;G.p=n;if(${carrySurface}&&pane._surfaceWorld===old)pane._surfaceWorld=G.emps;return true;})()`);
const openSci=h=>{h.run(`UI.openScience();var S=UI.scienceState();S.tab='muh';S.zoom=1.3;S.focus='m_zirhli';S.positions.muh={x:137,y:41};S.detailOpen=true;`);};
const state=h=>JSON.parse(h.run(`JSON.stringify((function(){var s=UI.scienceState();return {tab:s.tab,zoom:s.zoom,focus:s.focus,pos:s.positions.muh||null};})())`));
test('N1 misafir aynası yeniden kurulumu: aynı devlet + taşınan yüzey → sekme / zoom / odak / konum korunur',()=>{
 const h=setup();openSci(h);eq(h.run(`$('diploPane')._surfaceKey`),'science');mirrorRebuild(h);eq(h.run('UI._scienceWorld!==G.p'));
 assert.deepEqual(state(h),{tab:'muh',zoom:1.3,focus:'m_zirhli',pos:{x:137,y:41}});eq(h.run('UI._scienceWorld===G.p'));});
test('N2 başka devlet kimliği → sıfırlanır (başka devletin durumu sızmaz)',()=>{
 const h=setup();openSci(h);const other=h.run('G.emps.find(e=>e!==G.p).id');mirrorRebuild(h,true,other);
 assert.deepEqual(state(h),{tab:'fiz',zoom:1,focus:null,pos:null});});
test('N3 yeni dünya (kayıt yükleme / yeni oyun: yüzey eski dünyada) → sıfırlanır',()=>{
 const h=setup();openSci(h);mirrorRebuild(h,false);assert.deepEqual(state(h),{tab:'fiz',zoom:1,focus:null,pos:null});});
test('N4 açık yüzey bilim değil (ör. Konsey) → sıfırlanır; ilk açılışta varsayılan',()=>{
 const h=setup();openSci(h);h.run(`$('diploPane')._surfaceKey='council'`);mirrorRebuild(h);assert.deepEqual(state(h),{tab:'fiz',zoom:1,focus:null,pos:null});
 const h2=setup();assert.deepEqual(state(h2),{tab:'fiz',zoom:1,focus:null,pos:null});});
test('N5 dokunma dinleyicileri görünüm başına bir kez; pinch o anki zoom\'dan başlar',()=>{
 const h=setup();const pane=h.doc.getElementById('diploPane'),v=h.doc.createElement('div'),scene=h.doc.createElement('div'),extent=h.doc.createElement('div');v.scrollLeft=0;v.scrollTop=0;
 let adds=0;const ael=v.addEventListener.bind(v);v.addEventListener=function(...a){adds++;return ael(...a);};
 pane.querySelector=sel=>sel==='.scViewport'?v:null;v.querySelector=sel=>sel==='.scScene'?scene:sel==='.scExtent'?extent:null;
 h.run('UI.openScience()');eq(adds,5);h.run('UI.scienceBind($("diploPane").querySelector(".scViewport"))');h.sb.V=v;h.run('UI.scienceBind(V)');eq(adds,5);
 h.run('UI.scienceState().zoom=1.2');
 v.emit('touchstart',{touches:[{clientX:0,clientY:0},{clientX:100,clientY:0}]});v.emit('touchmove',{touches:[{clientX:0,clientY:0},{clientX:125,clientY:0}],preventDefault(){}});
 eq(Math.round(h.run('UI.scienceState().zoom')*100),150);});
test('N6 refreshScience parmak / kaydırma sürerken çizmez, imza bekler; bırakınca çizer',()=>{
 const h=setup();const pane=h.doc.getElementById('diploPane');h.run('UI.openScience()');pane.querySelector=sel=>sel==='.scienceRoot'?{}:null;
 h.run(`var drawn=0,open=UI.openScience;UI.openScience=function(){drawn++;return open.apply(this,arguments)};UI._surfacePointers=new Set([7]);E.rp.fiz+=3;UI.refreshScience();`);
 eq(h.run('drawn'),0);eq(h.run('UI._scienceSig!==UI.scienceSignature()'));
 h.run(`UI._surfacePointers.clear();UI._surfaceUntil=Date.now()+5000;UI.refreshScience();`);eq(h.run('drawn'),0);
 h.run(`UI._surfaceUntil=0;UI.refreshScience();`);eq(h.run('drawn'),1);eq(h.run('UI._scienceSig===UI.scienceSignature()'));
 h.run('UI.refreshScience()');eq(h.run('drawn'),1);});
/* --- N7: küçük sahte DOM (scienceMorph yalnız nodeType / nodeName / öznitelik / çocuk listesi kullanır) --- */
class N{constructor(t,attrs={},kids=[]){if(t==='#text'){this.nodeType=3;this.nodeName='#text';this.nodeValue=attrs;this.parentNode=null;return;}
  this.nodeType=1;this.nodeName=t.toUpperCase();this._a=new Map(Object.entries(attrs));this.parentNode=null;this._k=[];for(const k of kids)this.appendChild(k);}
 get attributes(){return [...(this._a||new Map())].map(([name,value])=>({name,value}));}
 getAttribute(k){return this._a.has(k)?this._a.get(k):null;}setAttribute(k,v){this._a.set(k,String(v));}removeAttribute(k){this._a.delete(k);}hasAttribute(k){return this._a.has(k);}
 get childNodes(){return this._k||[];}get firstChild(){return (this._k||[])[0]||null;}
 get nextSibling(){const p=this.parentNode;if(!p)return null;const i=p._k.indexOf(this);return p._k[i+1]||null;}
 appendChild(c){return this.insertBefore(c,null);}
 insertBefore(c,ref){if(c.parentNode)c.parentNode._k.splice(c.parentNode._k.indexOf(c),1);const i=ref?this._k.indexOf(ref):this._k.length;this._k.splice(i<0?this._k.length:i,0,c);c.parentNode=this;return c;}
 remove(){if(this.parentNode){this.parentNode._k.splice(this.parentNode._k.indexOf(this),1);this.parentNode=null;}}}
const T=s=>new N('#text',s);
const tree=(tab,order,{open=false,txt='a'}={})=>new N('div',{class:'scienceRoot'},[
 new N('details',{class:'scSummary'},[new N('summary',{},[T('Araştırmalar '+txt)])]),
 new N('div',{class:'scViewport','data-sc':tab},order.map(id=>new N('button',{class:'scNode ready','data-a':'scienceNode','data-x':id,'data-tech':id},[T(id+':'+txt)]))),
 new N('details',open?{class:'scDetail','data-tech':'x',open:''}:{class:'scDetail','data-tech':'x'},[new N('summary',{},[T('d '+txt)])])]);
test('N7 scienceMorph: anahtarlı düğümler aynı nesne, yer değiştirir, metin güncellenir, <details> open korunur, data-sc farkı yalnız görünümü yeniler',()=>{
 const h=setup();const a=tree('muh',['m1','m2','m3']);const sum=a._k[0],vp=a._k[1],[n1,n2,n3]=vp._k,det=a._k[2];sum.setAttribute('open','');
 h.sb.A=a;h.sb.B=tree('muh',['m3','m1','m2'],{open:true,txt:'b'});h.run('UI.scienceMorph(A,B)');
 eq(a._k[0],sum);eq(a._k[1],vp);eq(a._k[2],det);assert.deepEqual(vp._k,[n3,n1,n2]);eq(n1._k[0].nodeValue,'m1:b');eq(sum._k[0]._k[0].nodeValue,'Araştırmalar b');
 eq(sum.hasAttribute('open'),true,'kullanıcının açtığı özet açık kalır');eq(det.hasAttribute('open'),false,'var olan ayrıntının open durumu şablondan yazılmaz');
 n2.setAttribute('class','scNode ready focused');h.sb.B=tree('muh',['m3','m1','m2'],{txt:'c'});h.run('UI.scienceMorph(A,B)');eq(n2.getAttribute('class'),'scNode ready');
 h.sb.B=tree('top',['t1'],{txt:'d'});h.run('UI.scienceMorph(A,B)');eq(a._k[0],sum);assert.notEqual(a._k[1],vp);eq(a._k[1].getAttribute('data-sc'),'top');eq(a._k[1]._k.length,1);eq(a._k.length,3);
 h.sb.B=new N('div',{class:'scienceRoot'},[new N('details',{class:'scSummary'},[new N('summary',{},[T('x')])])]);h.run('UI.scienceMorph(A,B)');eq(a._k.length,1);eq(a._k[0],sum);});
test('N8 p_bilim: görünüm data-sc, ayrıntı data-tech; çizim / durum taşıma dünyaya ve RNG\'ye yazmaz',()=>{
 const h=setup();h.run(`researchTarget(E,'m_zirhli');UI.scienceState().tab='muh';UI.scienceState().focus='m_zirhli'`);
 eq(h.run(`UI.p_bilim().includes('class="scViewport" data-sc="muh"')`));eq(h.run(`UI.p_bilim().includes('class="scDetail" data-tech="m_zirhli"')`));
 h.run(`var before=serialize(),rng=RND_STATE;UI.openScience();UI.scienceRender();UI.refreshScience();UI.scienceState();UI.p_bilim();`);eq(h.run('serialize()===before&&RND_STATE===rng'));});
test('N9 kuyruk hedefi CSS bloğu tam metin hash\'iyle çıkarılır (PR #101 HTML), değiştirilmiş blok reddedilir',()=>{
 const src=fs.readFileSync(path.join(ROOT||path.join(__dirname,'..'),'index.html'),'utf8'),guard=require('./helpers/ui-preservation').isReviewedUI;
 eq(src.includes('.scGoal:focus-within .scGoalFocus{visibility:visible}'));eq(guard(src));
 eq(guard(src.replace('.scGoal:focus-within .scGoalFocus{visibility:visible}','.scGoal:focus-within .scGoalFocus{visibility:hidden}')),false);});
console.log(`GEÇEN: ${pass} KALAN: ${fail}`);process.exitCode=fail?1:0;
