const {runtime}=require('/home/user/Star/tests/helpers/runtime');
const root=process.argv[2]||'/home/user/Star';
const h=runtime({root});
h.run(`setupGame({...CFG,seed:11,size:'ulu',aiCount:9,strategic:true});G.autoSave=false;
for(const members of [[0,1,2],[3,7]]){const leader=members[0];const f={id:++G.fedUid,name:'Sınama Birliği '+leader,type:'askeri',members,leader,founder:leader,laws:{savasOnay:true,filo:true},charter:fedDefaultCharter('askeri'),nextVote:G.day+900,vote:null,treasury:0,fund:{ala:4000,ene:4000},founded:G.day,typeSince:G.day,cohesion:100};
 for(const id of members)for(const o of G.emps){if(id===o.id)continue;const e=G.emps[id];(e.contact||={})[o.id]=true;(e.intel||={})[o.id]=3;e.rel[o.id]=70;if(members.includes(o.id))(e.ally||={})[o.id]=true;}
 G.feds.push(f);fedNormalize(f);fedRefreshRepresentation(f,true);}
G.p.res.etk=500;G.p.res.ala=900;G.p.res.ene=2000;G.emps[1].war[6]=true;G.emps[6].war[1]=true;
const f=G.feds[0];f.decisions={k1:{id:'k1',kind:'newWar',target:5,by:0,approved:[0,1],state:'ready',expires:G.day+100},k2:{id:'k2',kind:'joinWar',target:6,sponsor:1,by:1,approved:[1],state:'ready',expires:G.day-1}};`);
const out=[];
function scan(where,html){for(const m of html.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/g)){const tag=m[0];const a=(tag.match(/data-a="([^"]+)"/)||[])[1];if(!a)continue;const x=(tag.match(/data-x="([^"]+)"/)||[])[1]||'';const help=(tag.match(/data-fed-help="([^"]*)"/)||[])[1];
 out.push({where,a,x,dis:/\sdisabled(?=[\s>])/.test(tag),aria:/aria-disabled="true"/.test(tag),label:m[1].replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim().slice(0,36),help:help||null});}}
for(const t of ['general','members','votes','laws','military','manage'])scan('fed:'+t,h.run(`UI.openFed();UI.fedTab=${JSON.stringify(t)};UI.openFed();document.getElementById('diploPane').innerHTML`));
scan('fedOrder',h.run(`UI.fedOrderHtml(G.sys[G.p.home])`));
scan('coal',h.run(`WarCoal.fedRows([{id:2,name:'X',ok:true,why:''},{id:3,name:'Y',ok:false,why:'Federasyon gündemi dolu'}],'coalFedInvite',null)`));
scan('wcAsk',h.run(`WarCoal.fedRows([{id:2,name:'X',ok:false,why:'Yeni davet için bekleme süresi'}],'warCenterAskFed',4)`));
scan('diplo5',h.run(`UI.act('diploPick','5');UI.act('diploNav','relation');document.getElementById('diploPane').innerHTML`));
const seen=new Set();for(const r of out){const k=r.where.split(':')[0]+r.a+(r.x.split(':')[0])+r.dis+r.aria+(!r.help);if(seen.has(k))continue;seen.add(k);
 console.log([r.where,r.a,r.x.slice(0,16),r.label,r.dis?'DISABLED':r.aria?'aria-dis':'',r.help===null?'YARDIM YOK':/Bu düğme seçilen federasyon işlemini/.test(r.help)?'GENEL':'özel',(r.help||'').slice(0,110)].join(' | '));}
