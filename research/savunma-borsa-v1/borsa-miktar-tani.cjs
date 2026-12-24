'use strict';
/* Salt gözlem: AI borsa taslağının istediği miktar → hat kapasitesi → yayımlanan miktar; ayrıca devletlerin aylık net / fazla / açık ölçeği.
   STARS_ROOT=<kök> [STARS_FORCE_BORSA=1] node borsa-miktar-tani.cjs <kayıt[.gz]> <ay> */
const fs=require('node:fs'),path=require('node:path'),{gunzipSync}=require('node:zlib');
const root=process.env.STARS_ROOT||path.resolve(__dirname,'../..');const {runtime}=require(path.join(root,'tests/helpers/runtime'));
const f=process.argv[2],raw=fs.readFileSync(f),h=runtime({root,processGlobal:true});
globalThis.__s=(f.endsWith('.gz')?gunzipSync(raw):raw).toString();globalThis.__n=+process.argv[3]||2;
if(!h.run('deserialize(__s)'))throw Error('yükleme');
if(process.env.STARS_FORCE_BORSA==='1')h.run('G.council.laws.borsaKur=true');
h.run(`G.autoSave=false;G.speed=0;var out={olcek:[],taslak:[],teklif:[]},R=x=>Math.round(x*10)/10;
 for(const e of G.emps)if(e.ai&&!e.dead&&!e.wild&&tradeHubs(e).length){const A=Commerce.aiBalance(e);out.olcek.push([e.id,Object.fromEntries(Object.entries(A).map(([r,x])=>[r,[R(x.stock),R(x.net),R(x.export),R(x.need)]])),'liman',tradeHubs(e).length,'enGenis',Commerce.boardOnceCap(e)]);}
 var ff=Commerce.boardAiFeasible;Commerce.boardAiFeasible=function(a,spec,b){const v=spec.v;neden=[];const x=ff.call(this,a,spec,b);if(!x)neden.unshift('rota bütçesi '+(b?.routes??'-'));out.taslak.push([Math.floor(G.day),a.id,spec.tag,spec.r,v,'→',x?x.v:null,x?.eta??null,spec.price?spec.price.r+spec.price.v:'?',x?0:neden.join(' | ')]);return x;};
 var neden=[],ri=Commerce.boardRouteInfo;Commerce.boardRouteInfo=function(L,b,p,o){const q=ri.apply(this,arguments);neden.push(b+':'+L.v+'/'+p?.r+p?.v+' '+(q.why||'ETA '+q.eta+' kap '+q.cap));return q;};
 var bb=Commerce.boardBid;Commerce.boardBid=function(a,id,pay){const r=bb.apply(this,arguments),L=this.boardGet(id);out.teklif.push([Math.floor(G.day),a.id,L.mode,L.side,L.r+L.v,pay.r+pay.v,r.ok||r.why]);return r;};
 var d0=G.day;for(let i=1;i<=__n*60;i++){const m=Math.floor(G.day/30);G.day=d0+i*.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();}`);
const o=JSON.parse(h.run('JSON.stringify(out)'));for(const k in o){process.stdout.write('## '+k+'\n');for(const r of o[k])process.stdout.write(JSON.stringify(r)+'\n');}
