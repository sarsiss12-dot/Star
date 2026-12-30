'use strict';
/* 95E — task orchestration only. startStruct/structTick remain the sole payer
   and builder. No escrow/refund ledger, no second movement or camera engine. */
const RemoteConstruction = {
  queueLimit:16, historyLimit:128, retryLimit:4, routeBudget:4, poolLimit:32, poolBudget:8,
  labels:{queued:'Sırada',travel:'Yolda',waiting:'Bekliyor',building:'İnşa ediliyor',done:'Tamamlandı',failed:'Başarısız',cancelled:'İptal edildi',lost:'Gemi kaybedildi'},
  empty(){return {v:1,next:1,queues:{},history:[],metrics:{ordered:0,started:0,completed:0,failed:0,aiOrdered:0,aiStarted:0,aiCompleted:0,routeSearches:0},aiBuilders:[]};},
  state(){return G.construction||(G.construction=this.empty());},
  tasks(f){return this.state().queues[f.id]||[];},
  /* SAHA-UX-ACİL.0 — gemisiz bekleme sırası: `pool` (yalnız insan devletin tek dokunuşlu işleri, fleet:-1; boşken alan yazılmaz).
     İş, boşalan ilk uygun gemiye verilince olağan gemi kuyruğuna geçer; ödeme yine yalnız startStruct'ta. */
  pool(e){return (this.state().pool||[]).filter(t=>t.empire===e.id);},
  jobs(e){const st=this.state();return [...Object.values(st.queues).flat().filter(t=>t.empire===e.id),...this.pool(e)];},
  builders(e){return G.fleets.filter(f=>f.e===e.id&&f.ships.some(sh=>sh.c==='ins'));},
  /* KÜLTÜR-V3-KALİTE.3 — şirket işi: görev `firm` (şirket no) taşır, `key` bedel / süre tabanıdır. Yer kapısı ve ödeme economy.js cultureFirm*'da; gemi, rota ve
     sıra kuralları olağan işle aynıdır. İlerleme şirket kaydındadır: başlamış tesis gemi kaybında da sürer. */
  issue(e,s,key,firm){return firm===undefined?structPlacementIssue(e,s,key):cultureFirmBuildIssue(e,firm);},
  cost:(e,key,firm)=>firm===undefined?structCost(e,key):cultureFirmCost(e),
  same:(t,e,sid,key,firm)=>t.system===sid&&t.key===key&&t.firm===firm&&(firm===undefined||t.empire===e.id),
  name(t){return t.firm===undefined?STRUCTS[t.key].n:CULTURE_FIRM.n;},
  firmTask(e,u){return this.jobs(e).find(t=>t.firm===u);},
  firmBusy(f){const t=this.tasks(f)[0];return !!t&&t.firm!==undefined&&t.state==='building';},
  free(f,sid){if(!f||f.building!==sid)return;delete f.building;for(const s of f.ships)if(s.busy===sid)delete s.busy;},
  firmEnd(e,u,state,why){
    const t=this.firmTask(e,u);if(!t)return;const f=t.fleet<0?null:G.fleets.find(f=>f.id===t.fleet);
    if(t.state==='building')this.free(f,t.system);else if(f&&t.state==='travel'&&this.tasks(f)[0]===t)f.path=f.mv?[f.mv.to]:[];
    this.finish(f,t,state,why);
  },
  firmDone(e,u){this.firmEnd(e,u,'done','Tesis kuruldu; ay sonunda uygun çalışma süresi işlenir');},
  firmDrop(e,u,why){const t=this.firmTask(e,u);this.firmEnd(e,u,'cancelled',why+(t?.state==='building'?'; ödenen bedel geri gelmez':'; kaynak harcanmadı'));},
  firmPause(e,u,why){const t=this.firmTask(e,u);if(t?.state==='building')this.firmEnd(e,u,'cancelled',why+'; gemi serbest, ödenmiş inşaat izin açılınca kaldığı yerden sürer');},
  known(e,s){return s&&(e.id===0?pSeen(s):s.seen.includes(e.id));},
  route(e,f,s,from){
    const ctx=explorationContext(e);
    // Construction orders never use the unexplored frontier.
    ctx.frontier=new Set(ctx.known);const probe={...f,sys:from,mv:null};
    return explorationPath(explorationGraph(e,probe,ctx),s.id);
  },
  gate(f,sid,key,{route=true,from,firm}={}){
    const e=f&&G.emps[f.e],s=G.sys[sid],info=firm===undefined&&STRUCTS[key]?.deposit&&typeof strategicStructInfo==='function'?strategicStructInfo(e,key):null,no=why=>({ok:false,why,...(info?{info}:{})});
    if(!f||!G.fleets.includes(f)||!e||e.dead||!f.ships.some(sh=>sh.c==='ins'))return no('Geçerli inşaat gemisi yok');
    if(!this.known(e,s))return no('Hedef keşfedilmedi');
    const placement=this.issue(e,s,key,firm);
    if(placement)return no(placement);
    if(key!=='notron_kale'&&(Object.values(this.state().queues).flat().some(t=>this.same(t,e,sid,key,firm)&&t.state!=='building')||this.pool(e).some(t=>this.same(t,e,sid,key,firm))))return no('Bu yapı için zaten bir görev var');
    const cost=cultureProjectCost(this.cost(e,key,firm),f),afford=Object.keys(cost).every(k=>(e.res[k]||0)>=cost[k]);
    if(!afford)return no('Kaynaklar yetersiz');
    const start=from??(f.mv?f.mv.to:f.sys),path=route?this.route(e,f,s,start):null;
    if(route&&!path)return no('Güvenli, ikmalli ve erişilebilir rota yok');
    const plan=route&&firm===undefined&&cultureFeasibility(e,f,s,key,path),note=[info,plan].filter(Boolean).join(' · ');
    return {ok:true,cost,path,why:'Kaynaklar varışta, inşaat başladığında harcanır',...(note?{info:note}:{})};
  },
  enqueue(f,sid,key,firm){
    const st=this.state(),list=this.tasks(f);if(list.length>=this.queueLimit)return {ok:false,why:'Gemi başına en çok 16 görev'};
    const last=list.at(-1),from=last?.system??(f.mv?f.mv.to:f.sys),q=this.gate(f,sid,key,{from,firm});if(!q.ok)return q;
    const t={id:st.next++,fleet:f.id,empire:f.e,system:sid,systemName:String(G.sys[sid].name).slice(0,120),key,state:'queued',born:G.day,attempts:0,next:G.day,why:'Sırada; kaynaklar henüz harcanmadı'};
    (st.queues[f.id]||(st.queues[f.id]=[])).push(t);st.metrics.ordered++;if(G.emps[f.e].ai){st.metrics.aiOrdered++;if(!st.aiBuilders.includes(f.id))st.aiBuilders.push(f.id);if(st.aiBuilders.length>1024)st.aiBuilders.shift();}
    return {ok:true,task:t};
  },
  detach(t){
    const st=this.state(),list=t.fleet<0?st.pool||[]:st.queues[t.fleet]||[],i=list.indexOf(t);if(i>=0)list.splice(i,1);
    if(!list.length){if(t.fleet<0)delete st.pool;else delete st.queues[t.fleet];}
  },
  /* Gemisini yitiren / engellenen otomatik iş kaybolmaz: kaynak harcanmadan bekleme sırasına döner */
  release(t,why,wait=0){this.detach(t);const st=this.state();t.fleet=-1;t.state='queued';t.attempts=0;t.next=G.day+wait;t.why=why;delete t.eta;(st.pool||(st.pool=[])).push(t);},
  finish(f,t,state,why){
    const st=this.state();t.state=state;t.why=why;t.finished=G.day;
    this.detach(t);
    st.history.push(t);if(st.history.length>this.historyLimit)st.history.shift();
    if(state==='done'){st.metrics.completed++;if(G.emps[t.empire]?.ai)st.metrics.aiCompleted++;}
    if(state==='failed'||state==='lost')st.metrics.failed++;
    if(G.emps[t.empire]?.ai===false){if(t.empire===0)say('İnşaat görevi · '+this.name(t)+' · '+t.systemName+' — '+why,state==='done'?'win':'');
      recordNews({category:'construction',scope:'player',empires:[t.empire],system:t.system,key:'construction:'+t.id,title:this.name(t)+' — '+this.labels[state],text:why});}
  },
  completed(sys,w){
    const st=this.state(),t=Object.values(st.queues).flat().find(t=>t.id===w.remoteTask),f=t&&G.fleets.find(f=>f.id===t.fleet);
    if(t){this.finish(f,t,'done','Yapı tamamlandı');return;}
    const old=st.history.find(t=>t.id===w.remoteTask);if(old?.state==='done')return;
    st.metrics.completed++;if(G.emps[w.e]?.ai)st.metrics.aiCompleted++;
    if(old){if(old.state==='lost')st.metrics.failed=Math.max(0,st.metrics.failed-1);old.state='done';old.finished=G.day;old.why='Gemi kaybından sonra mevcut yapı motorunda tamamlandı';}
  },
  cancel(f,id){const t=this.tasks(f).find(t=>t.id===+id);if(!t)return {ok:false,why:'Görev yok'};if(t.state==='building')return {ok:false,why:'İnşaat başladı; maliyet ödendi ve mevcut yapı motorunda tamamlanacak'};
    if(this.tasks(f)[0]===t&&t.state==='travel')f.path=f.mv?[f.mv.to]:[];this.finish(f,t,'cancelled','İptal edildi; kaynak harcanmadı');return {ok:true};},
  cancelJob(e,id){
    const t=this.jobs(e).find(t=>t.id===+id);if(!t)return {ok:false,why:'Görev yok'};
    if(t.fleet<0){this.finish(null,t,'cancelled','İptal edildi; kaynak harcanmadı');return {ok:true};}
    return this.cancel(G.fleets.find(f=>f.id===t.fleet)||{id:t.fleet,path:[]},id);
  },
  /* BETA-RIVAL-BLOCS.0 — koloni panelinden otomatik gemi seçimi. Yalnız mevcut gate/enqueue/tick/startStruct yolunu kullanır;
     yeni ödeme, hareket ya da kamera motoru yok. Rota SÜRESİ = explorationGraph maliyeti (uzaklık / hız, ikmal cezalı;
     güvensiz / kapalı / ikmalsiz düğüm elenir). Süren işi kesmez: yalnız boştaki gemi seçilir. `queue` verilirse
     boşta gemi yokken istek bekleme sırasına (`pool`) alınır. */
  idle(f){return !cultureWorkAt(G.emps[f.e],f.sys)&&!this.tasks(f).length&&!f.mv&&!f.path.length&&!f.combat&&f.building===undefined&&!f.ships.some(s=>s.busy!==undefined);},
  eta(e,f,sid,from){const ctx=explorationContext(e);ctx.frontier=new Set(ctx.known);const c=explorationGraph(e,{...f,sys:from,mv:null},ctx).cost[sid];return Number.isFinite(c)?c:null;},
  nearest(e,sid,key,ships,firm){
    let best=null,blocked=0,first='';
    for(const f of ships){
      const q=this.gate(f,sid,key,{firm});if(!q.ok){blocked++;first=first||q.why;continue;}
      const eta=f.sys===sid?0:this.eta(e,f,sid,f.sys);if(eta===null){blocked++;continue;}
      if(!best||eta<best.eta||eta===best.eta&&f.id<best.fleet.id)best={fleet:f,eta,cost:q.cost,hops:q.path.length,...(q.info?{info:q.info}:{})};
    }
    return {best,blocked,why:first||'Güvenli, ikmalli ve erişilebilir rota yok'};
  },
  autoPick(e,sid,key,{queue=false,firm}={}){
    const no=(why,x={})=>({ok:false,why,...x}),s=G.sys[sid];
    if(!e||e.dead||!this.known(e,s))return no('Hedef keşfedilmedi');
    const placement=this.issue(e,s,key,firm);
    if(placement)return no(placement);
    if(key!=='notron_kale'&&this.jobs(e).some(t=>this.same(t,e,sid,key,firm)))return no('Bu yapı için zaten bir görev veya süren inşaat var');
    const ships=this.builders(e),idle=ships.filter(f=>this.idle(f)),busy=ships.length-idle.length;
    if(!ships.length&&!queue)return no('İnşaat gemisi gerekli',{noShips:true});
    const {best,blocked,why}=this.nearest(e,sid,key,idle,firm);
    if(best)return {ok:true,...best,queued:false,busy,blocked};
    if(ships.length&&!busy&&firm===undefined)return no(why,{busy,blocked,canQueue:false});
    if(!queue)return no(blocked?why:'Bütün inşaat gemileri meşgul — istersen kuyruğa ekle',{busy,blocked,canQueue:true});
    const cost=this.cost(e,key,firm),short=missingStock(e,cost);
    if(short)return no(RES[short].n+' yetersiz',{busy,blocked});
    if(this.pool(e).length>=this.poolLimit)return no('En çok '+this.poolLimit+' iş sırada bekleyebilir',{busy,blocked});
    return {ok:true,fleet:null,eta:null,cost,queued:true,busy,blocked,noShips:!ships.length,...(firm!==undefined&&blocked&&!busy?{wait:why}:{})};
  },
  waitWhy(e){return this.builders(e).length?'Boş inşaat gemisi bekleniyor; kaynak harcanmadı':'İnşaat gemisi yok — tersanede İNŞ üret; iş sırada bekler';},
  autoOrder(e,sid,key,opts={}){
    const p=this.autoPick(e,sid,key,opts);if(!p.ok)return p;
    if(!p.fleet){
      const st=this.state(),t={id:st.next++,fleet:-1,empire:e.id,system:sid,systemName:String(G.sys[sid].name).slice(0,120),key,state:'queued',born:G.day,attempts:0,next:G.day,why:p.wait?p.wait+'; sırada bekliyor':this.waitWhy(e),auto:true,...(opts.firm===undefined?{}:{firm:opts.firm})};
      (st.pool||(st.pool=[])).push(t);st.metrics.ordered++;return {ok:true,task:t,fleet:-1,eta:null,queued:true,cost:p.cost};
    }
    const r=this.enqueue(p.fleet,sid,key,opts.firm);if(!r.ok)return r;
    r.task.auto=true;if(opts.firm!==undefined)r.task.firm=opts.firm;   /* alan sırası restore() ile aynı */
    if(Number.isFinite(p.eta))r.task.eta=Math.round(p.eta*10)/10;
    return {ok:true,task:r.task,fleet:p.fleet.id,eta:p.eta,queued:false,cost:p.cost};
  },
  /* Bekleyen işler sırayla dener: her iş en erken varacak boş gemiye gider; engelli iş nedenini yazar ve sonraki uygun işin önünü kesmez. */
  poolTick(){
    const st=this.state();let budget=this.poolBudget;const idle=new Map();
    for(const t of st.pool.slice()){
      const e=G.emps[t.empire],s=G.sys[t.system];
      if(!e||e.dead||e.ai){this.finish(null,t,'cancelled','Devlet artık bu işi yürütmüyor; kaynak harcanmadı');continue;}
      if(t.firm!==undefined?!cultureFirm(e,t.firm):t.key!=='notron_kale'&&(s.built?.[t.key]!==undefined||s.work?.some(w=>w.key===t.key))||s.owner>=0&&s.owner!==e.id){this.finish(null,t,'failed',this.issue(e,s,t.key,t.firm)||'Hedef koşulları değişti');continue;}
      if(!idle.has(e.id))idle.set(e.id,this.builders(e).filter(f=>this.idle(f)));
      const ships=idle.get(e.id);
      if(!ships.length){t.why=this.waitWhy(e);continue;}
      if(t.next>G.day||budget<=0)continue;
      const at=st.pool.indexOf(t);st.pool.splice(at,1);   // kendi kaydı "zaten görev var" sayılmaz
      budget-=ships.length;const {best,why}=this.nearest(e,t.system,t.key,ships,t.firm);
      if(!best){st.pool.splice(at,0,t);t.why=why+'; sırada bekliyor';t.next=G.day+5;continue;}
      const f=best.fleet;ships.splice(ships.indexOf(f),1);
      t.fleet=f.id;t.next=G.day;t.attempts=0;t.eta=Math.round(best.eta*10)/10;t.why='Gemi atandı; kaynaklar henüz harcanmadı';
      (st.queues[f.id]||(st.queues[f.id]=[])).push(t);
    }
    if(st.pool&&!st.pool.length)delete st.pool;
  },
  manual(f){for(const t of this.tasks(f).slice())if(t.state!=='building')if(t.auto)this.release(t,'Gemi elle yönlendirildi; iş yeniden sırada');else this.finish(f,t,'cancelled','Manuel hareket emri görevin yerini aldı; kaynak harcanmadı');},
  retry(f,t,why){t.attempts++;if(t.auto&&t.attempts>=this.retryLimit){this.release(t,why+'; sırada bekliyor',5);return;}if(t.attempts>=this.retryLimit){this.finish(f,t,'failed',why+'; dört sınırlı denemeden sonra durduruldu');return;}t.state='waiting';t.why=why;t.next=G.day+[5,10,20][t.attempts-1];},
  tick(){
    const st=this.state();let budget=this.routeBudget;
    if(st.pool)this.poolTick();
    for(const fid of Object.keys(st.queues)){
      const list=st.queues[fid],f=G.fleets.find(f=>f.id===+fid),t=list[0];if(!t)continue;
      if(!f||!f.ships.some(s=>s.c==='ins')){for(const x of list.slice())if(x.auto&&x.state!=='building')this.release(x,'Gemi kaybedildi; iş yeniden sırada');else this.finish(null,x,'lost','Gemi kaybedildi; başlanmış yapı mevcut motorla devam eder');continue;}
      const e=G.emps[f.e],s=G.sys[t.system];
      for(const x of list.slice(1))if(x.auto)this.release(x,this.waitWhy(e));   // eski kayıt: meşgul geminin arkasında bekleyen otomatik iş serbest gemiye açılır
      if(t.state==='building'){
        if(t.firm!==undefined?cultureFirm(e,t.firm)?.st===1:s?.work?.some(w=>w.remoteTask===t.id&&w.e===f.e))continue;
        if(t.firm!==undefined){this.free(f,t.system);this.finish(f,t,'failed','Başlanmış yapı artık mevcut değil');continue;}
        this.finish(f,t,s?.built?.[t.key]===f.e?'done':'failed',s?.built?.[t.key]===f.e?'Yapı tamamlandı':'Başlanmış yapı artık mevcut değil');continue;
      }
      if(f.combat||f.building!==undefined||f.ships.some(s=>s.busy!==undefined)){t.why='Gemi savaşta veya mevcut inşaatla meşgul';continue;}
      if(t.next>G.day)continue;
      if(!s||!this.known(e,s)||this.issue(e,s,t.key,t.firm)){if(t.auto&&s){if(t.state==='travel')f.path=f.mv?[f.mv.to]:[];this.release(t,this.issue(e,s,t.key,t.firm)||'Hedef koşulları değişti',5);continue;}this.finish(f,t,'failed','Hedef, sahiplik, araştırma veya yapı koşulları değişti; kaynak harcanmadı');continue;}
      if(t.state==='travel'&&(f.path.length||f.mv)){
        // Validate known threats before every next leg. Active legs cannot teleport.
        const ctx=explorationContext(e);let from=f.mv?f.mv.to:f.sys;
        const unsafe=f.path.filter(id=>!f.mv||id!==f.mv.to).some(id=>{const bad=!ctx.known.has(id)||explorationBlock(e,f,id,ctx,from);from=id;return bad;});
        if(unsafe){f.path=f.mv?[f.mv.to]:[];this.retry(f,t,'Rotada yeni tehdit, erişim veya ikmal engeli');}continue;
      }
      if(f.mv||f.path.length){t.why='Önce mevcut manuel rota tamamlanacak';continue;}
      if(f.sys===t.system){
        if(!(t.firm===undefined?startStruct(e,s,t.key,f):cultureFirmStart(e,t.firm,f))){this.retry(f,t,'Varışta kaynak veya inşaat koşulları sağlanamadı');continue;}
        if(t.firm===undefined)s.work.at(-1).remoteTask=t.id;t.state='building';t.why='Maliyet bir kez ödendi; mevcut yapı motoru çalışıyor';st.metrics.started++;if(e.ai)st.metrics.aiStarted++;continue;
      }
      if(budget<=0)continue;budget--;st.metrics.routeSearches++;
      const path=this.route(e,f,s,f.sys);
      if(!path||!orderMove(f,s.id,false,true,path)){this.retry(f,t,'Güvenli, ikmalli ve erişilebilir rota yok');continue;}
      t.state='travel';t.why='Güvenli rota · '+path.length+' atlama';
    }
  },
  restore(raw){
    const st=this.empty(),ids=new Set(),parse=t=>{
      if(!t||!Number.isSafeInteger(t.id)||t.id<1||ids.has(t.id)||!Number.isInteger(t.fleet)||!Number.isInteger(t.empire)||!Number.isInteger(t.system)||!G.sys[t.system]||!Object.hasOwn(STRUCTS,t.key)||!Object.hasOwn(this.labels,t.state))return null;
      ids.add(t.id);return {id:t.id,fleet:t.fleet,empire:t.empire,system:t.system,systemName:String(t.systemName||G.sys[t.system].name).slice(0,120),key:t.key,state:t.state,born:Number.isFinite(t.born)?t.born:G.day,attempts:Math.min(4,Math.max(0,t.attempts|0)),next:Number.isFinite(t.next)?Math.min(t.next,G.day+20):G.day,why:String(t.why||'').slice(0,300),...(Number.isFinite(t.finished)?{finished:t.finished}:{}),...(t.auto===true?{auto:true}:{}),...(Number.isSafeInteger(t.firm)&&t.firm>=0?{firm:t.firm}:{}),...(Number.isFinite(t.eta)&&t.eta>=0?{eta:Math.min(1e5,t.eta)}:{})};
    };
    if(raw?.v===1){
      for(const [fid,list] of Object.entries(raw.queues||{}).slice(0,1024)){
        if(!/^\d+$/.test(fid)||!Array.isArray(list))continue;const tasks=list.slice(0,this.queueLimit).map(parse).filter(t=>t&&String(t.fleet)===fid&&['queued','travel','waiting','building'].includes(t.state));if(tasks.length)st.queues[fid]=tasks;
      }
      const pool=(Array.isArray(raw.pool)?raw.pool:[]).slice(0,1024).map(parse).filter(t=>t&&t.fleet===-1&&t.state==='queued'&&t.auto&&G.emps[t.empire]);if(pool.length)st.pool=pool;
      st.history=(Array.isArray(raw.history)?raw.history:[]).slice(-this.historyLimit).map(parse).filter(t=>t&&!['queued','travel','waiting','building'].includes(t.state));
      for(const k of Object.keys(st.metrics))if(Number.isSafeInteger(raw.metrics?.[k])&&raw.metrics[k]>=0)st.metrics[k]=raw.metrics[k];
      st.aiBuilders=(Array.isArray(raw.aiBuilders)?raw.aiBuilders:[]).filter(Number.isSafeInteger).slice(-1024);
    }
    st.next=Math.max(1,Number.isSafeInteger(raw?.next)?raw.next:1,...[...ids].map(id=>id+1));G.construction=st;
  }
};
