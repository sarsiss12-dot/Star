'use strict';
/* KÜLTÜR-V3-KALİTE.3 — yabancı sistemde şirket: izin, saha, inşaat, mülkiyet ve muhasebe (tek oyunculu motor, gerçek runtime).
   STARS_CONTROL_ROOT=<#150 kökü> verilirse eski sürümün yeni kaydı açıkça reddettiği de sınanır. */
const {assert,J,suite}=require('./helpers/kultur-v3-fixture'),{firma}=require('./helpers/kultur-v3-kalite3-fixture'),path=require('path');
const S=suite(),test=S.test,CTL=process.env.STARS_CONTROL_ROOT;
const M='maden_ist';

test('Ş1 · izin hakkı ödenmiş ET2 iledir; tedarik hakkı aynen durur; ret ve şart hataları iz bırakmaz; olağan yabancı inşaat kapısı kapalı kalır',()=>{
 const h=firma(['ET0']);assert.match(h.run("same(()=>op('sirket_izin',3,X,40,20,5))"),/Galaktik Tedarik Ağı/);
 const g=firma();const o=J(g,`(()=>{const w=(...a)=>same(()=>op('sirket_izin',...a)),out={};
  out.tedarik=[!!CULTURE_OPS.tedarik_agi,CULTURE_OPS.tedarik_agi.node];out.koloni=w(3,1,40,20,5);out.bos=w(1,0,40,20,5);out.kendi=w(0,1,40,20,5);out.ucret=w(3,X,41,20,5);out.sure=w(3,X,40,20,7);out.yok=w(3,99,40,20,5);
  const s=S3.surv;S3.surv=s.filter(i=>i);out.tarama=w(3,X,40,20,5);S3.surv=s;E.war[1]=A.war[0]=true;out.savas=w(3,X,40,20,5);E.war[1]=A.war[0]=false;E.embargo={1:true};out.ambargo=w(3,X,40,20,5);E.embargo={};
  E.res.etk=30;out.para=w(3,X,40,20,5);E.res.etk=500;out.olagan=structPlacementIssue(E,S3,K);const f=ins(3);out.baslat=[startStruct(E,S3,K,f),RC.autoOrder(E,3,K,{queue:true}).ok];return out;})()`);
 assert.deepEqual(o.tedarik,[true,'ET2']);assert.match(o.koloni,/asteroit/);assert.match(o.bos,/Sahipsiz/);assert.match(o.kendi,/Kendi sistemin/);assert.match(o.ucret,/ücret/);assert.match(o.sure,/ücret/);assert.ok(o.yok);assert.match(o.tarama,/Taradığın/);assert.match(o.savas,/savaş/i);assert.match(o.ambargo,/Ambargo/i);assert.match(o.para,/Etki/);
 assert.ok(o.olagan);assert.deepEqual(o.baslat,[false,false]);
});
test('Ş2 · insan ev sahibi: başvuru ücreti ayırır, imza bir kez öder; ret, geri çekme, süre ve şart değişimi bir kez iade eder; eski ve yinelenen yanıt geçmez; onaydan önce ne şirket ne iş vardır',()=>{
 const o=J(firma(),`(()=>{const out={},t=et(),m=()=>[E.res.etk,A.res.etk],yan=(...a)=>cultureCommand(A,'yanit',a);let u=basvur();out.ayrik=[...m(),cultureFirms(E).length,RC.jobs(E).length];out.iki=same(()=>op('sirket_izin',3,X,20,20,5));
  out.metin=cultureAsks(A)[0].x;yan(0,u,0);out.ret=[...m(),cultureSlips(E).at(-1).s];u=basvur();must('geri_cek',u);out.geri=m();u=basvur();gun(61);out.sure=[...m(),cultureOps(E).length];
  u=basvur();must('revize',u,0,3,X,60,30,10);out.rev=m();out.eski=same(()=>yan(0,u,1));out.imza=yan(0,u,1,1).ok;out.son=m();out.tekrar=same(()=>yan(0,u,1,1));out.kayit=cultureFirms(E)[0];out.top=et()-t;out.kisa=cultureOps(A).length;out.kayitli=!!S3.built?.[K];round();return out;})()`);
 assert.deepEqual(o.ayrik,[460,500,0,0]);assert.match(o.iki,/başvurun açık/);assert.match(o.metin,/izin ücreti 40 Etki/);assert.match(o.metin,/ayni Mineral payı %20/);assert.match(o.metin,/Geçiş ya da filo hakkı vermez/);assert.match(o.metin,/kendi deposunda birikir/);
 assert.deepEqual(o.ret,[500,500,'ret']);assert.deepEqual(o.geri,[500,500]);assert.deepEqual(o.sure,[500,500,0]);assert.deepEqual(o.rev,[440,500]);assert.match(o.eski,/Şartlar değişti/);assert.equal(o.imza,true);assert.deepEqual(o.son,[440,560]);assert.ok(o.tekrar);assert.equal(o.top,0);assert.equal(o.kisa,0);assert.equal(o.kayitli,false);
 const k=o.kayit;assert.deepEqual([k.e,k.s,k.k,k.st,k.m,k.r,k.left,k.rev],[1,3,'maden',0,60,30,3600,1]);
});
test('Ş3 · aynı saha: iki yatırımcının açık başvurusunda ilk geçerli imza kazanır, ötekinin ücreti bir kez döner; imzalı saha yeni başvuruya, olağan istasyona ve habitata kapalıdır; olağan istasyon da son cismi şirkete kapatır',()=>{
 const o=J(firma(),`(()=>{const out={},t=et();for(const id of ['ET0','ET2']){const s=cultureState(C),x=CULTURE_BY_ID.get(id);if(!s.done.includes(id)){s.done.push(id);s.in+=x.k;s.out+=x.k;}}
  const c=(k,...a)=>cultureCommand(C,k,a),u=basvur();out.c=c('sirket_izin',3,X,60,20,5);const v=cultureOps(C,'sirket_izin')[0].u;out.ilk=cultureCommand(A,'yanit',[2,v,1]).ok;const r=cultureCommand(A,'yanit',[0,u,1]);out.ikinci=[r.ok,r.why||r.text];gun(1);
  out.para=[E.res.etk,A.res.etk,C.res.etk,et()-t,cultureOps(E,'sirket_izin').length,cultureFirms(E).length,cultureFirms(C).length];out.dolu=same(()=>op('sirket_izin',3,X,20,20,5));
  out.olagan1=structPlacementIssue(A,S3,K);const y=izin(X2);out.olagan2=structPlacementIssue(A,S3,K);out.is=[startStruct(A,S3,K,null),!!S3.work?.length];out.hab=habitatSiteOk(A,S3,S3.planets[X]);must('sirket_kapat',y);out.olagan3=structPlacementIssue(A,S3,K);S3.built={maden_ist:1};out.son=same(()=>op('sirket_izin',3,X2,20,20,5));S3.built={};S3.work=[{key:K,e:1,left:10,tot:10}];out.son2=same(()=>op('sirket_izin',3,X2,20,20,5));return out;})()`);
 assert.equal(o.c.ok,true);assert.equal(o.ilk,true);assert.equal(o.ikinci[0]&&!/düştü|kapan|İmzalanamadı/i.test(o.ikinci[1]),false,JSON.stringify(o.ikinci));assert.deepEqual(o.para,[500,560,440,0,0,0,1]);assert.match(o.dolu,/başka bir şirket/);
 assert.equal(o.olagan1,null);assert.match(o.olagan2,/şirket sahası/);assert.deepEqual(o.is,[false,false]);assert.equal(o.hab,false);assert.equal(o.olagan3,null);assert.match(o.son,/olağan/);assert.match(o.son2,/olağan/);
});
test('Ş4 · ortak sıra: tek gemi olağan işi ve şirket işini art arda yapar, iki gemi paralel gider; bedel yalnız inşaat başlarken bir kez; tesis yatırımcının, sistem ve olağan yapı kaydı ev sahibinin kalır',()=>{
 const o=J(firma(),`(()=>{const out={};E.colonies.length;G.sys[0].built={};const u=izin(),f=ins(0),k0=E.res.min,n=RC.autoOrder(E,0,'sensor',{queue:true});out.n=n.ok;out.kur=op('sirket_kur',u);out.iki=same(()=>op('sirket_kur',u));out.is=RC.jobs(E).map(t=>[t.key,t.firm??null,t.fleet]);out.para=k0-E.res.min;
  let sira=null;const nb=structCost(E,'sensor').min||0,fb=cultureFirmCost(E).min;for(let i=0;i<1500&&fir(u).st<2;i++){gun(1);if(fir(u).st===1&&!sira)sira=[G.sys[0].built.sensor===0,k0-E.res.min===nb+fb];}
  out.sira=sira;out.son=[fir(u).st,k0-E.res.min===nb+fb,fir(u).c.min===fb,f.building===undefined&&RC.idle(f),RC.jobs(E).length,S3.owner,S3.built?.[K]===undefined];out.arsiv=RC.state().history.map(t=>[RC.name(t),t.state]);
  const g=ins(3,'İkinci'),v=izin(X2);G.sys[0].built={};f.sys=0;f.x=G.sys[0].x;f.y=G.sys[0].y;RC.autoOrder(E,0,'sensor',{queue:true});must('sirket_kur',v);gun(3);out.par=[fir(v).st,G.sys[0].work.length,RC.jobs(E).map(t=>t.fleet).sort().join()===[f.id,g.id].sort().join()];round();return out;})()`);
 assert.equal(o.n,true);assert.equal(o.kur.ok,true);assert.match(o.iki,/zaten var/);assert.equal(o.is.length,2);assert.equal(o.is[0][2],o.is[1][2]===-1?o.is[0][2]:o.is[1][2]);assert.ok(o.is.some(t=>t[0]===M&&t[1]!==null));assert.equal(o.para,0);
 assert.deepEqual(o.sira,[true,true]);assert.deepEqual(o.son,[2,true,true,true,0,1,true]);assert.deepEqual(o.arsiv.map(x=>x[1]),['done','done']);assert.ok(o.arsiv.some(x=>x[0]==='Şirket Madeni'));assert.deepEqual(o.par,[1,1,true]);
});
test('Ş5 · gemi kaybı, elle yönlendirme, kesilen rota ve yetmeyen kaynak: iş ödemesiz bekler, nedeni yazılır; başlamış tesis gemisiz de sürer ve ikinci kez ödenmez',()=>{
 const o=J(firma(),`(()=>{const out={},u=izin(),b=cultureFirmCost(E).min;let k=E.res.min;must('sirket_kur',u);gun(2);out.yok=[RC.jobs(E)[0].fleet,RC.jobs(E)[0].why,k-E.res.min];const f=ins(0,'İlk');gun(2);out.al=RC.jobs(E)[0].fleet===f.id;G.fleets=G.fleets.filter(x=>x!==f);gun(1);out.kayip=[RC.jobs(E).length,RC.jobs(E)[0]?.fleet,fir(u).st,k-E.res.min];
  const l=G.sys.map(s=>s.lanes);const g=ins(0,'İkinci');for(const s of [2,3])G.sys[s].lanes=G.sys[s].lanes.filter(x=>x!==(s===2?3:2));if(typeof TRADE_PATHS!=='undefined')TRADE_PATHS.clear?.();gun(12);out.rota=[RC.jobs(E).length,RC.jobs(E)[0]?.why,fir(u).st];G.sys.forEach((s,i)=>s.lanes=l[i]);TRADE_PATHS.clear?.();
  E.res.min=10;gun(40);out.az=[RC.jobs(E).length,RC.jobs(E)[0]?.why,fir(u).st,E.res.min];E.res.min=5000;gun(30);out.bas=[fir(u).st,5000-E.res.min===b];G.fleets=G.fleets.filter(x=>x!==g);gun(2);out.gemisiz=[RC.jobs(E).filter(t=>t.fleet>=0).length,fir(u).st];gun(260);out.son=[fir(u).st,5000-E.res.min===b,RC.jobs(E).length];
  const v=izin(X2),q=ins(0,'Üçüncü');must('sirket_kur',v);gun(1);const m0=E.res.min;orderMove(q,1);RC.manual?.(q);gun(3);out.elle=[RC.jobs(E).length,fir(v).st===0||fir(v).st===1,m0-E.res.min===0||m0-E.res.min===b];round();return out;})()`);
 assert.equal(o.yok[0],-1);assert.match(o.yok[1],/gemi/i);assert.equal(o.yok[2],0);assert.equal(o.al,true);assert.deepEqual(o.kayip,[1,-1,0,0]);assert.equal(o.rota[0],1);assert.match(o.rota[1],/rota|yol/i);assert.equal(o.rota[2],0);
 assert.equal(o.az[0],1);assert.equal(o.az[2],0);assert.equal(o.az[3],10);assert.match(o.az[1],/Mineral|kaynak|yetersiz/i);assert.deepEqual(o.bas,[1,true]);assert.deepEqual(o.gemisiz,[0,1]);assert.deepEqual(o.son,[2,true,0]);assert.ok(o.elle[1]&&o.elle[2]);
});
test('Ş6 · izin geçiş vermez: silahlı filo yine giremez, geçiş ve liman izinleri değişmez; yalnız o saha ve o tesis kurulabilir',()=>{
 const o=J(firma(),`(()=>{A.civics=(A.civics||[]).filter(c=>c!=='acik_sinir');A.passage={};E.ally={};const x=()=>JSON.stringify([A.passage,A.portTransit,E.passage,A.pact,E.pact]),a=x(),u=izin(),w=newFleet(E,2,[{c:'kor',h:1}],'Savaş'),out={};out.gir=[canEnter(E,S3),pathAllowed(E,w,[3],2),orderMove(w,3)];out.izin=a===x();ins(3);must('sirket_kur',u);gun(5);out.sonra=[canEnter(E,S3),pathAllowed(E,w,[3],2),a===x()];
  out.baska=Object.keys(STRUCTS).filter(k=>!structPlacementIssue(E,S3,k)).length;return out;})()`);
 assert.deepEqual(o.gir,[false,false,false]);assert.equal(o.izin,true);assert.deepEqual(o.sonra,[false,false,true]);assert.equal(o.baska,0);
});
test('Ş7 · savaş ve ambargo izni askıya alır (inşaat durur, gemi serbest kalır), bitince kaldığı yerden bedelsiz sürer; her geçiş bir kez bildirilir',()=>{
 const o=J(firma(),`(()=>{const out={},u=izin(),f=ins(3);must('sirket_kur',u);gun(20);const m=E.res.min,kal=fir(u).kal;G.inbox=[];E.war[1]=A.war[0]=true;gun(1);out.savas=[fir(u).h,fir(u).st,f.building===undefined,RC.jobs(E).length,kartlar()];gun(30);out.durur=fir(u).kal===kal;out.kart=kartlar().length;E.war[1]=A.war[0]=false;gun(1);out.acik=[fir(u).h??null,kal-fir(u).kal];
  E.embargo={1:true};gun(1);out.ambargo=fir(u).h;round();E.embargo={};gun(260);out.son=[fir(u).st,m===E.res.min];
  const v=izin(X2);E.war[1]=A.war[0]=true;gun(1);out.bekle=[fir(v).st,fir(v).h,same(()=>op('sirket_kur',v))];return out;})()`);
 assert.deepEqual(o.savas.slice(0,4),['savas',1,true,0]);assert.equal(o.savas[4].length,1);assert.match(o.savas[4][0],/askıda/);assert.equal(o.durur,true);assert.equal(o.kart,1);assert.deepEqual(o.acik,[null,1]);assert.equal(o.ambargo,'ambargo');assert.deepEqual(o.son,[2,true]);assert.deepEqual(o.bekle.slice(0,2),[0,'savas']);assert.match(o.bekle[2],/askıda/);
});
test('Ş8 · fetih şirketi devretmez: başlamamış izin düşer, kurulu tesis yatırımcıda askıda kalır; yeni egemenle yeniden imza açar, eski izin yeni egemende geçmez; yatırımcının kendi fethi izni gereksiz kılar',()=>{
 const o=J(firma(),`(()=>{const out={},y2=G.sys[4];y2.owner=1;y2.planets[0].col=JSON.parse(JSON.stringify(S3.planets[0].col));y2.planets[0].owner=1;A.colonies.push({s:4,p:0});const u=kurulu(),v=izin(X2),e0=E.res.etk;const al=o=>captureSystem(S3,o.id);
  try{al(C);}catch(e){out.hata=String(e);}out.sahip=S3.owner;gun(1);out.k=[fir(u).st,fir(u).h,fir(u).e,fir(v).st,fir(v).w,E.res.etk===e0,S3.built?.[K]===undefined,cultureFirms(C,true).length];
  E.contact[2]=C.contact[0]=true;for(const x of ['war','embargo'])for(const [a,b] of [[E,2],[C,0]])if(a[x])delete a[x][b];const c0=C.res.etk;must('sirket_izin',3,X,20,30,10);const n=cultureOps(E,'sirket_izin')[0];out.c=[n.c===u,n.p];out.y=cultureCommand(C,'yanit',[0,n.u,1]).ok;gun(1);out.yeni=[fir(u).st,fir(u).e,fir(u).h??null,fir(u).m,fir(u).r,fir(u).i===n.u,C.res.etk-c0,cultureFirms(E).length];round();
  al(E);gun(1);const l=fir(u).left;gun(50);out.kendi=[S3.owner,fir(u).h??null,fir(u).left===l];return out;})()`);
 assert.equal(o.hata,undefined);assert.equal(o.sahip,2);assert.deepEqual(o.k,[2,'el',1,3,'el',true,true,0]);assert.deepEqual(o.c,[true,[2]]);assert.equal(o.y,true);assert.deepEqual(o.yeni,[2,2,null,60,30,true,20,1]);assert.deepEqual(o.kendi,[0,null,true]);
});
test('Ş9 · kapanış: süre dolumu, iptal (önce / inşaatta / kurulu), saha yıkımı, ev sahibi ve yatırımcı elenmesi; ücret ve başlamış bedel dönmez, iş ve gemi serbest kalır, saha yeniden açılır',()=>{
 const o=J(firma(),`(()=>{const out={},ac=()=>same(()=>op('sirket_izin',3,X,41,20,5)),t=et();let u=izin();must('sirket_kapat',u);out.once=[fir(u).st,fir(u).w,fir(u).c??null,et()-t];out.bos=/ücret/.test(ac());
  u=izin();const f=ins(3);must('sirket_kur',u);const m0=E.res.min;gun(10);const od=m0-E.res.min;must('sirket_kapat',u);out.ara=[fir(u).st,od>0,m0-E.res.min===od,f.building===undefined,f.ships[0].busy===undefined,RC.jobs(E).length,fir(u).c.min===od];
  u=izin();fir(u).left=3;gun(4);out.sure=[fir(u).st,fir(u).w];u=izin();S3.planets[X].shattered=true;gun(1);out.saha=[fir(u).st,fir(u).w];S3.planets[X].shattered=false;out.arsiv=cultureFirms(E,true).length;gun(361);out.temiz=cultureFirms(E,true).length;round();
  E.res.etk=5000;for(let i=0;i<12;i++)must('sirket_kapat',izin());out.sinir=cultureFirms(E,true).length;return out;})()`);
 assert.deepEqual(o.once,[3,'iptal',null,0]);assert.equal(o.bos,true);assert.deepEqual(o.ara,[3,true,true,true,true,0,true]);assert.deepEqual(o.sure,[3,'sure']);assert.deepEqual(o.saha,[3,'saha']);assert.deepEqual([o.arsiv,o.temiz,o.sinir],[4,0,8]);
 const q=J(firma(),`(()=>{const out={},u=kurulu(),v=izin(X2);A.dead=true;S3.owner=-1;A.colonies=[];gun(2);out.ev=[fir(u).st,fir(u).h,fir(v).st,fir(v).w];round();return out;})()`);assert.deepEqual(q.ev,[2,'bos',3,'taraf']);
 const r=J(firma(),`(()=>{const out={},u=izin(),t=[A.res.etk];const v=(must('sirket_izin',3,X2,20,20,5),0);out.once=cultureFirmAt(3,X)!==null;E.dead=true;gun(1);out.yat=[cultureOps(E).length,cultureFirmAt(3,X)??null,A.res.etk-t[0],structPlacementIssue(A,S3,K)];return out;})()`);assert.equal(r.once,true);assert.deepEqual(r.yat,[0,null,0,null]);
});
test('Ş10 · üretim önizlemesi: kurulu şirket empireIncome ve structBonus’a girmez; olağan istasyon ayrı hesaplanır',()=>{
 const o=J(firma(),`(()=>{const gel=()=>JSON.stringify([E,A,C].map(o=>{recalcMods(o);const x=empireIncome(o);return x;})),yap=()=>JSON.stringify([E,A].map(o=>structBonus(o))),a=[gel(),yap()],u=kurulu();const b=[gel(),yap()];const out={gelir:a[0]===b[0],yapi:a[1]===b[1]};
  S3.built={...(S3.built||{}),maden_ist:1};rebuildStructIndex?.();const c=JSON.stringify(structBonus(A));out.olagan=c!==JSON.stringify(JSON.parse(a[1])[1]);out.metin=UI.firmHtml().match(/Ana stoğa teslim edilen/g).length;return out;})()`);
 assert.deepEqual([o.gelir,o.yapi,o.olagan],[true,true,true]);assert.ok(o.metin>=1);
});
test('Ş11 · AI ev sahibi kendi sınırıyla karar verir: düşük ücret ve kötü ilişki reddedilir (bir iade), yeterli ücret imzalanır; insan ev sahibi yerine AI yanıt vermez',()=>{
 const o=J(firma(),`(()=>{const out={},t=et();const dene=(m,y,rel)=>{A.ai=true;A.rel[0]=rel;const r=op('sirket_izin',3,X,m,20,y),n=cultureOps(E,'sirket_izin').length;gun(10);const x=[r.ok,cultureFirms(E).length,cultureSlips(E).at(-1)?.s];for(const f of cultureFirms(E).slice())cultureCommand(E,'sirket_kapat',[f.u]);for(const q of cultureOps(E,'sirket_izin').slice())cultureCommand(E,'geri_cek',[q.u]);return x;};
  /* KALİTE.4B: pay yalnız mal taşınabildiği sürece işler; limansız yatırımcının ucuz uzun izni reddedilir */const liman=G.sys[0].planets[0].col.b.liman;G.sys[0].planets[0].col.b.liman=0;out.dusuk=dene(20,10,20);G.sys[0].planets[0].col.b.liman=liman;gun(10);out.acik=dene(20,10,20);out.iyi=dene(60,5,20);out.kotu=dene(60,5,-40);out.top=et()-t;A.ai=false;A.rel[0]=20;basvur();gun(5);out.insan=[cultureOps(E,'sirket_izin').length,cultureFirms(E).length];return out;})()`);
 assert.deepEqual(o.dusuk.slice(1),[0,'ret']);assert.deepEqual(o.acik,[true,1,'imza']);assert.deepEqual(o.iyi,[true,1,'imza']);assert.deepEqual(o.kotu.slice(1),[0,'ret']);assert.equal(o.top,0);assert.deepEqual(o.insan,[1,0]);
});
test('Ş12 · kayıt: bekleyen, imzalı, sıradaki, yoldaki, inşaattaki, askıdaki, kurulu ve kapanmış durum yükle → kaydet ile bayt bayt aynı ve aynı sonuca ilerler; bozuk kayıt reddedilir; eski sürüm açıkça reddeder',()=>{
 const h=firma(),o=J(h,`(()=>{/* biten otomatik işin alan sırası (finished / auto) #150'de de yüklemede değişir; yalnız o sıra eşlenir */const duz=s=>{const d=JSON.parse(s);for(const t of d.construction?.history||[])for(const k of ['firm','auto','eta','finished'])if(k in t){const v=t[k];delete t[k];t[k]=v;}return JSON.stringify(d);};const out={},tur=k=>{const a=round(),r=RND_STATE;if(!deserialize(a))throw Error(k+' '+JSON.stringify(saveLoadReject()));E=G.p;A=G.emps[1];C=G.emps[2];S3=G.sys[3];out[k]=duz(serialize())===duz(a);};
  round();deserialize(serialize());E=G.p;A=G.emps[1];C=G.emps[2];S3=G.sys[3];basvur();tur('bekleyen');cultureCommand(A,'yanit',[0,cultureOps(E,'sirket_izin')[0].u,1]);tur('imzali');const u=cultureFirms(E)[0].u;must('sirket_kur',u);tur('sirada');ins(0);gun(2);out.yol=RC.jobs(E)[0].state;tur('yolda');gun(30);out.st=fir(u).st;tur('insaat');out.gemi=G.fleets.find(f=>f.e===0).building===3;E.war[1]=A.war[0]=true;deserialize(serialize());E=G.p;A=G.emps[1];C=G.emps[2];S3=G.sys[3];gun(1);tur('aski');out.askida=fir(u).h;makePeace(E,A,{force:true,quiet:true});gun(300);out.son=[fir(u).st,RC.jobs(E).length];tur('kurulu');must('sirket_kapat',u);tur('kapali');return out;})()`);
 for(const k of ['bekleyen','imzali','sirada','yolda','insaat','aski','kurulu','kapali'])assert.equal(o[k],true,k);assert.equal(o.askida,'savas');assert.equal(o.yol,'travel');assert.equal(o.st,1);assert.equal(o.gemi,true);assert.deepEqual(o.son,[2,0]);
 const g=firma(),b=J(g,`(()=>{const u=kurulu(),a=serialize(),out=[];for(const [k,v] of [['st',7],['k','fabrika'],['e',99],['b',99],['m',-5],['r',50],['h','x'],['left',0],['c',{zz:1}],['kal',5]]){const d=JSON.parse(a);d.emps[0].culture.ops.find(w=>w.t==='sirket')[k]=v;out.push(!!cultureEnvelopeIssue(d));}return out;})()`);assert.deepEqual(b,Array(10).fill(true));
 if(CTL){const k=require(path.join(CTL,'tests/helpers/runtime.js')).runtime({root:CTL});const yaz=(f)=>{const x=firma();x.run(f);k.sb.S=x.run('serialize()');return [k.run('deserialize(S)'),J(k,'saveLoadReject()')?.path];};const r=[yaz('basvur()'),yaz('kurulu()'),yaz('must("sirket_kapat",kurulu());gun(1)')];for(const x of r)assert.equal(x[0],false,JSON.stringify(r));return {eskiSurum:r.map(x=>x[1])};}
});
test('Ş13 · görünürlük: ev sahibi izin şartlarını, üçüncü devlet yalnız gördüğü inşaatı / tesisi görür; başvuru, ücret, süre ve gemi işi sızmaz; imza kamu haberi olmaz',()=>{
 const o=J(firma(),`(()=>{const out={},hab=()=>JSON.stringify([G.log,GalacticNews?.state?.()||null]);const u=izin();out.uc0=cultureFirmRows(C,()=>true);out.ev0=cultureFirmRows(A,()=>true).length;ins(3);must('sirket_kur',u);gun(10);out.uc=cultureFirmRows(C,()=>true);out.kor=cultureFirmRows(C,()=>false);out.ev=cultureFirmRows(A,()=>false);S3.surv=S3.surv.filter(i=>i!==2);out.tara=cultureFirmRows(C,()=>true);out.log=/Şirket/.test(hab());return out;})()`);
 assert.deepEqual(o.uc0,[]);assert.equal(o.ev0,1);assert.equal(o.uc.length,1);assert.deepEqual(Object.keys(o.uc[0]).sort(),['b','by','k','s','st']);assert.deepEqual(o.kor,[]);assert.deepEqual(Object.keys(o.ev[0]).sort(),['b','by','end','k','m','r','s','st','u']);assert.deepEqual(o.tara,[]);assert.equal(o.log,false);
});
test('Ş14 · Ekonomi Defteri: ayrılan ücret, ödeme ve inşaat bedeli aynı sözleşme numarasını taşır; toplam gerçek stok farkına eşit',()=>{
 const o=J(firma(),`(()=>{EconomyLedger.sync();const bas=G.economyHistory.next,s=[E,A].map(o=>({...o.res})),u=izin();ins(3);must('sirket_kur',u);gun(5);EconomyLedger.sync();const l=[0,1].map(i=>(G.economyHistory.empires[i]?.events||[]).filter(e=>e.id>=bas)),b=cultureFirmCost(E);
  const top=(i,r)=>l[i].reduce((n,e)=>n+(e.changes[r]||0),0);return {satir:l.map((x,i)=>x.filter(e=>e.link?.soz?.[1]===u).map(e=>e.label+' '+JSON.stringify(e.changes))),fark:[top(0,'etk')-(E.res.etk-s[0].etk),top(1,'etk')-(A.res.etk-s[1].etk),top(0,'min')-(E.res.min-s[0].min)],b};})()`);
 assert.ok(o.satir[0].some(x=>/rezerv/.test(x)&&/-40/.test(x)),JSON.stringify(o.satir));assert.ok(o.satir[0].some(x=>/inşaatı/.test(x)&&x.includes('"min":-'+o.b.min)));assert.ok(o.satir[1].some(x=>/"etk":40/.test(x)));assert.ok(o.fark.every(x=>Math.abs(x)<1e-9),JSON.stringify(o.fark));
});
test('Ş15 · imza kapsamı: şirket izni yalnız iki tarafa, günlüğe ve ekonomi geçmişine yazar; hata olursa hiçbir iz kalmaz',()=>{
 const o=J(firma(),`(()=>{const out={},T=CULTURE_TABLES.sirket_izin,sign=T.sign,strip=()=>{const d=JSON.parse(serialize());for(const k of ['log','economyHistory'])delete d[k];d.emps[0]=d.emps[1]=0;return JSON.stringify(d);};T.sign=(e,w)=>{const a=strip(),r=RND_STATE,why=sign(e,w);out.ok=!why&&strip()===a&&r===RND_STATE;return why;};izin();T.sign=sign;
  const u=basvur(X2);T.sign=(e,w)=>{sign(e,w);throw Error('x');};const a=[E.res.etk,A.res.etk],r=cultureCommand(A,'yanit',[0,u,1]);T.sign=sign;out.hata=[r.text||r.why,E.res.etk-a[0],A.res.etk-a[1],cultureFirms(E).length,cultureOps(E,'sirket_izin').length];return out;})()`);
 assert.equal(o.ok,true);assert.match(o.hata[0],/İmzalanamadı/);assert.deepEqual(o.hata.slice(1),[40,0,1,0]);
});
test('Ş16 · başvuru formu ulaşılamayan sahayı ücretten önce söyler; ulaşılan sahada uyarı yok, form dünyaya yazmaz',()=>{
 const o=J(firma(),`(()=>{const oku=()=>{const a=serialize(),r=RND_STATE;UI.firmState().s=S3.id;UI.firmState().b=X;const h=UI.firmFormHtml(E);if(serialize()!==a||r!==RND_STATE)throw Error('yazdı');return (h.match(/data-firm-reach="1">([^<]*)/)||[])[1]||null;};const E0=E.id===0;ins(S3.id);const var1=oku();RemoteConstruction.route=()=>null;for(const f of G.fleets)if(f.e===E.id&&f.sys===S3.id)f.sys=E.home;const yok=oku();G.fleets=G.fleets.filter(f=>f.e!==E.id);return [var1,yok,oku()];})()`);
 assert.equal(o[0],null);assert.match(o[1],/rotası yok.*geri gelmez/);assert.match(o[2],/İnşaat gemin yok/);
});
S.end();
