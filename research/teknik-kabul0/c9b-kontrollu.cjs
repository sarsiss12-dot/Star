/* TEKNİK-KABUL.0 C9b kontrollü yoklama: tek kalmış kapı + Dyson uygun sistemler; aiPickStruct ve aiConstructionCandidate seçimi. node c9b-kontrollu.cjs <kök> */
const path=require('path');const {fresh}=require(path.resolve(__dirname,'../../tests/helpers/dispatch-fixture'));
const root=process.argv[2];const h=fresh(0,root);
console.log(h.run(`(()=>{G.fleets=[];E.ai=true;G.cfg.gates=true;E.megaWill=true;for(const k of Object.keys(TECHS))E.techs[k]=1;recalcMods(E);
 for(let i=5;i<9;i++)link(i,i+1);for(const s of G.sys){delete s.nebulaS;delete s.radiation;s.cr=0;}
 for(let i=0;i<10;i++)Object.assign(G.sys[i].built,{bilim_ist:E.id,maden_ist:E.id,tic_ist:E.id,sensor:E.id,derin_goz:E.id,tersane_h:E.id});
 const c7=G.sys[7].planets[0];c7.col=null;doColonize(E,G.sys[7],c7);
 G.sys[0].built.kapi=E.id;E.inc.ene=500;E.res.ene=1e6;
 G._structAt=-1;E.structs=structBonus(E);const plan=aiEconomyPlan(E);
 const picks=[0,1,2,3,4,5,6,7,8].map(i=>i+':'+aiPickStruct(E,G.sys[i],plan));
 const f=newFleet(E,0,[{c:'ins'}]);const r0=RND_STATE,s0=serialize();const c=aiConstructionCandidate(E,f);
 return JSON.stringify({urg:plan.rows.ene.urgency,picks,cand:c&&{sy:c.sy.id,key:c.key},pure:RND_STATE===r0&&serialize()===s0});})()`));
