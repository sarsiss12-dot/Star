'use strict';

// Host dünyasında sınırları ayrılmış beş sistem. İzin, temas ve ticaret kendi motorlarından geçer.
function sharedTradeWorld({a,b,c}){
  const [seeker,provider,recipient]=[G.emps[a],G.emps[b],G.emps[c]];
  const systems=G.sys.filter(s=>s.owner<0&&!s.nest&&!s.ruin&&s.planets.length&&!s.planets.some(p=>p.col)).slice(0,5);
  if(systems.length!==5)throw Error('Temas koridoru kurulamadı');
  const template=G.sys.flatMap(s=>s.planets).find(p=>p.col).col;
  const ids=new Set(systems.map(s=>s.id));
  for(const s of G.sys)s.lanes=s.lanes.filter(id=>!ids.has(id));
  for(const [i,s] of systems.entries()){
    s.x=100+i*52;s.y=100;s.cr=0;s.nebulaS=false;s.lanes=[];s.seen=[];s.surv=[];delete s.nativeChart;
    if(i>0){systems[i-1].lanes.push(s.id);s.lanes.push(systems[i-1].id);}
  }
  function port(e,s){
    const p=s.planets[0];
    p.owner=s.owner=e.id;p.col=JSON.parse(JSON.stringify(template));
    p.col.e=e.id;p.col.b={liman:1};p.col.pop=90;p.col.q=[];
    e.colonies.push({s:s.id,p:0});s.seen=[e.id];s.surv=[e.id];
  }
  port(seeker,systems[0]);port(provider,systems[3]);port(recipient,systems[4]);
  G.fleets=G.fleets.filter(f=>f.e!==a);
  const fleet=newFleet(seeker,systems[0].id,[{c:'bil'}],'Temas Koridoru');
  newFleet(provider,systems[1].id,[{c:'bil'}],'Koridor Görüşü');
  seeker.contact={[b]:true};provider.contact[a]=provider.contact[c]=recipient.contact[b]=true;
  delete recipient.contact[a];delete seeker.pact?.[c];delete recipient.pact?.[a];
  seeker.ally[b]=provider.ally[a]=true;
  for(const [x,y] of [[seeker,provider],[provider,recipient],[seeker,recipient]]){
    x.war[y.id]=y.war[x.id]=false;x.rel[y.id]=y.rel[x.id]=70;
  }
  seeker.visionFrom={[b]:true};recipient.visionFrom={[b]:true};
  seeker.res.ene=850;seeker.res.min=62;seeker.inc={ene:30,min:-8};
  recipient.res.ene=90;recipient.res.min=850;
  for(const e of [seeker,recipient]){
    const offer={from:b,to:e.id,give:[{t:'portTransit'}],want:[]};
    if(!executeDeal(offer))throw Error(dealQuote(offer).reasons.join(', '));
  }
  seeker.aiTalk={['commerce:'+b]:{until:G.day+2000}};
  const before=Commerce.pairGate(seeker,recipient);
  // Keep the consent and freight regression tied to a genuine physical arrival.
  // Strategic auto-scout choice is evaluated independently on its pinned campaign.
  visionTick();
  const target=systems[4].id;
  const path=explorationRoute(seeker,fleet,G.sys[target]);
  if(!path||!orderMove(fleet,target,false,false,path))throw Error('Paylaşılan haritada güvenli keşif rotası yok');
  const planned=fleet.path.at(-1);
  for(let i=0;i<120&&!seeker.contact[c];i++){
    G.day+=.5;stepFleets(.5);
  }
  // Ordinary commerce needs recognized ports. The consent fixture starts that
  // phase with legitimate bilateral intelligence after the physical contact.
  if(seeker.contact[c]&&recipient.contact[a]){
    (seeker.intel||={})[c]=(recipient.intel||={})[a]=2;seeker.intel[b]=2;
  }
  return {before,planned,target:systems[4].id,contact:!!seeker.contact[c]&&!!recipient.contact[a],arrival:G.day,explore:fleet.explore};
}

function sharedTradeMonth({a,day}){
  G.day=day;visionTick();
  const month=Math.floor(day/30);
  for(const e of G.emps)if(e.id!==a)Commerce.state().aiAt[e.id]=month;
  Commerce.aiTick();
}

module.exports={sharedTradeWorld,sharedTradeMonth};
