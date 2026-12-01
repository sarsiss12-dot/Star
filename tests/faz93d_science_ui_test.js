'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path');
const {fresh}=require('./helpers/dispatch-fixture');
let pass=0,fail=0;const eq=(a,b=true)=>assert.equal(a,b);
function test(n,fn){try{fn();pass++;console.log('✓ '+n);}catch(e){fail++;console.log('✗ '+n+' — '+e.stack);}}
function setup(){const h=fresh();h.run(`E.techs={};E.rq={fiz:null,top:null,muh:null};E.rp={fiz:0,top:0,muh:0};delete E.research;E.res.ara=0;`);return h;}
const pilotTechs=['f_aether','f_hiperkalkan','m_aether','m_nullit'];
test('all 58 original nodes and four pilot nodes appear exactly once across the three trees',()=>{
 const h=setup();
 const ids=JSON.parse(h.run(`JSON.stringify(Object.keys(BRANCH).flatMap(b=>{UI.scienceState().tab=b;return [...UI.p_bilim().matchAll(/data-tech="([^"]+)"/g)].map(m=>m[1]);}).sort())`));
 eq(ids.length,58+pilotTechs.length);
 assert.deepEqual(ids,JSON.parse(h.run('JSON.stringify(Object.keys(TECHS).sort())')));
 assert.deepEqual(pilotTechs,JSON.parse(h.run('JSON.stringify(Object.keys(TECHS).filter(k=>TECHS[k].strategic).sort())')));
 eq(h.run('Object.keys(BRANCH).length'),3);
 for(const id of pilotTechs){
  h.sb.pilotTech=id;
  eq(h.run(`!researchAccess(E,pilotTech).ok&&UI.scienceStatus(pilotTech,researchPlan(E))[0]==='locked'`));
 }
});
test('every same-branch prerequisite is drawn and placed before its child',()=>{const h=setup();eq(h.run(`Object.keys(BRANCH).every(b=>{var l=UI.scienceLayout(b);return Object.entries(l.nodes).every(([id,p])=>(TECHS[id].r||[]).filter(k=>TECHS[k].b===b).every(k=>l.nodes[k].x<p.x));})`));eq(h.run(`Object.keys(BRANCH).every(b=>{UI.scienceState().tab=b;return (UI.p_bilim().match(/<path /g)||[]).length===Object.keys(TECHS).filter(id=>TECHS[id].b===b).reduce((n,id)=>n+(TECHS[id].r||[]).filter(k=>TECHS[k].b===b).length,0)})`));});
test('global science action opens dedicated tree screen with history tab',()=>{const h=setup();h.run(`UI.openGlobal('bilim')`);eq(h.run(`$('diploPane').innerHTML.includes('scienceBox')`));eq(h.run(`$('diploPane').innerHTML.includes('data-x="history"')`));eq(h.run(`$('diploPane').classList.contains('show')`));});
test('node click selects remote target, shows detail and toggles it off',()=>{const h=setup();h.run(`UI.act('scienceNode','m_zirhli')`);eq(h.run('E.research.targets[0]'),'m_zirhli');eq(h.run('UI.scienceState().focus'),'m_zirhli');eq(h.run(`UI.p_bilim().includes('1 · +4')`));h.run(`UI.act('scienceNode','m_zirhli')`);eq(h.run('E.research.targets.length'),0);});
test('queue focus changes tree without removing target',()=>{const h=setup();h.run(`researchTarget(E,'m_zirhli');UI.scienceState().tab='fiz';UI.act('scienceFocus','m_zirhli')`);eq(h.run('UI.scienceState().tab'),'muh');eq(h.run('E.research.targets.length'),1);});
test('queue controls reorder and remove targets and renumber display',()=>{const h=setup();h.run(`researchTarget(E,'m_zirhli');researchTarget(E,'f_zaman');UI.act('scienceMove','f_zaman:-1')`);eq(h.run('E.research.targets[0]'),'f_zaman');h.run(`UI.act('scienceRemove','f_zaman')`);eq(h.run('researchPlan(E).goals[0].number'),1);eq(h.run('E.research.targets[0]'),'m_zirhli');});
test('collapsed queue retains goals and reopens',()=>{const h=setup();h.run(`researchTarget(E,'m_zirhli');UI.act('scienceQueue')`);eq(h.run(`UI.p_bilim().includes('scQueueTrack')`),false);eq(h.run('E.research.targets.length'),1);h.run(`UI.act('scienceQueue')`);eq(h.run(`UI.p_bilim().includes('scQueueTrack')`));});
test('route panel lists implicit prerequisites without main goal numbers',()=>{const h=setup();h.run(`UI.act('scienceNode','m_zirhli');UI.act('scienceRoute')`);eq(h.run(`UI.p_bilim().includes('scRoute')`));eq(h.run(`(UI.p_bilim().match(/<li>/g)||[]).length`),5);eq(h.run('E.research.targets.length'),1);});
test('completed node opens information without becoming a goal',()=>{const h=setup();h.run(`E.techs.m_robot=true;UI.act('scienceNode','m_robot')`);eq(h.run('UI.scienceState().focus'),'m_robot');eq(h.run('(E.research&&E.research.targets||[]).length'),0);});
test('history renders unknown dates, real benefits and filters',()=>{const h=setup();h.run(`E.techs.f_lazer1=true;grantResearchTech(E,'m_muhrip','trade');UI.act('scienceTab','history');var all=UI.p_bilim();UI.act('scienceFilter','muh');var filtered=UI.p_bilim()`);eq(h.run(`all.includes('Tarih bilinmiyor')`));eq(h.run(`all.includes('Gemi: Muhrip')`));eq(h.run(`filtered.includes('Teknoloji takası')`));eq(h.run(`filtered.includes('Lazer Bataryaları')`),false);eq(h.run(`filtered.includes('scViewport')`),false);});
test('locked, planned, active and completed states are distinct',()=>{const h=setup();h.run(`E.techs.m_robot=true;researchTarget(E,'m_zirhli');UI.scienceState().tab='muh';var html=UI.p_bilim()`);for(const cls of ['done','active','planned','locked'])eq(h.run(`html.includes('scNode ${cls}')`));});
test('branch links and special origin condition can be inspected',()=>{const h=setup();h.run(`TECHS.m_zirhli.r=['f_sensor'];TECHS.m_zirhli.origin={kind:'species',label:'Makine',condition:'Makine uygarlığı'};UI.act('scienceNode','m_zirhli');var html=UI.p_bilim()`);eq(h.run(`html.includes('↗ FİZİK')`));eq(h.run(`html.includes('Makine uygarlığı')`));eq(h.run(`html.includes('data-a="scienceFocus" data-x="f_sensor"')`));});
test('bad catalog routes render an error rather than hanging the screen',()=>{const h=setup();h.run(`researchTarget(E,'m_zirhli');TECHS.m_zirhli.r={bad:1};UI.scienceState().tab='muh';UI.scienceState().focus='m_zirhli';UI.scienceState().route=true`);eq(h.run(`UI.p_bilim().includes('Geçersiz ön koşul listesi')`));});
test('tree, history and route rendering do not mutate save or random state',()=>{const h=setup();h.run(`researchTarget(E,'m_zirhli');var before=serialize(),rng=RND_STATE;for(const b of [...Object.keys(BRANCH),'history']){UI.scienceState().tab=b;UI.p_bilim();researchPlan(E);researchHistory(E);}`);eq(h.run('serialize()===before&&RND_STATE===rng'));});
test('zoom buttons enforce bounds without touching galaxy camera or research',()=>{const h=setup();h.run(`var cam=JSON.stringify(View.cam),before=serialize();UI.scienceApplyZoom(20)`);eq(h.run('UI.scienceState().zoom'),1.6);h.run(`UI.scienceApplyZoom(.01)`);eq(h.run('UI.scienceState().zoom'),.7);eq(h.run('JSON.stringify(View.cam)===cam&&serialize()===before'));});
test('touch scroll suppresses selection; pinch changes only tree zoom',()=>{const h=setup();
 const pane=h.doc.getElementById('diploPane'),v=h.doc.createElement('div'),scene=h.doc.createElement('div'),extent=h.doc.createElement('div');v.scrollLeft=0;v.scrollTop=0;
 pane.querySelector=sel=>sel==='.scViewport'?v:null;v.querySelector=sel=>sel==='.scScene'?scene:sel==='.scExtent'?extent:null;
 h.run('UI.openScience()');let blocked=0;
 v.emit('touchstart',{touches:[{clientX:0,clientY:0}]});v.emit('touchmove',{touches:[{clientX:30,clientY:0}]});v.emit('click',{stopPropagation(){blocked++;}});eq(blocked,1);
 v.emit('touchstart',{touches:[{clientX:0,clientY:0},{clientX:100,clientY:0}]});let prevented=0;
 v.emit('touchmove',{touches:[{clientX:0,clientY:0},{clientX:130,clientY:0}],preventDefault(){prevented++;}});eq(prevented,1);eq(h.run('UI.scienceState().zoom'),1.3);eq(scene.style.transform,'scale(1.3)');
});
test('unchanged monthly refresh does not rebuild science DOM',()=>{const h=setup();const pane=h.doc.getElementById('diploPane');h.run('UI.openScience()');pane.querySelector=sel=>sel==='.scienceRoot'?{}:null;h.run(`var rebuilt=0,open=UI.openScience;UI.openScience=function(){rebuilt++;return open.apply(this,arguments)};for(let i=0;i<100;i++)UI.refreshScience()`);eq(h.run('rebuilt'),0);h.run('E.rp.fiz+=1;UI.refreshScience()');eq(h.run('rebuilt'),1);});
test('mobile CSS scopes 44px targets, native scroll and compact landscape layout',()=>{const css=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');for(const x of ['.scienceRoot button','min-height:44px','touch-action:pan-x pan-y','.scQueueTrack','@media(max-height:500px)','#diploPane .scienceBox'])assert.ok(css.includes(x));});
test('planning and rendering the original and pilot nodes has bounded runtime; no catalog growth',()=>{const h=setup();h.run(`researchTarget(E,'m_gaia');researchTarget(E,'f_zaman');researchTarget(E,'t_galaktik')`);const start=performance.now();h.run(`for(let i=0;i<300;i++){UI.scienceState().tab=['fiz','top','muh'][i%3];UI.p_bilim();}`);const ms=performance.now()-start;console.log('PERF 300 science renders: '+Math.round(ms)+' ms (Node host, not Android FPS)');assert.ok(ms<5000);eq(h.run('Object.keys(TECHS).length'),58+pilotTechs.length);});
test('preservation guard rejects edits to both original UI and new science CSS',()=>{const source=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),guard=require('./helpers/ui-preservation').isReviewedUI;
 eq(guard(source));eq(guard(source.replace('.fedBox .mini{font-size:11px','.fedBox .mini{font-size:20px')),false);eq(guard(source.replace('touch-action:pan-x pan-y','touch-action:none')),false);eq(guard(source.replace('<title>','<title>altered')),false);
});
console.log(`GEÇEN: ${pass} KALAN: ${fail}`);process.exitCode=fail?1:0;
