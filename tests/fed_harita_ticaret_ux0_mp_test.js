'use strict';
/* FED-HARITA-TICARET-UX.0 (Paket 2) — çok oyunculu Node sınaması (mp-core + mirror, gerçek runtime).
   C36: misafirin borsa satırına host'un kanonik Commerce.boardRouteInfo sonucu mevcut 'mkt' görünümünde yetkili 'route' alanı olarak gelir
   (yeni ağ komutu yok): değer doğrudan çağrıyla aynı; yalnız ilanı gören ve taraf olan izleyiciye; gerekçede temassız devletin adı geçmez;
   5 gün önbellek, yayın başına sınırlı hesap; host Save8 / RNG değişmez. */
const assert=require('assert/strict'),{world,cmd,J}=require('./helpers/beta-fed-found0-mp-world.cjs');
let pass=0,fail=0;const test=(n,f)=>{try{f();pass++;console.log('PASS '+n);}catch(e){fail++;console.log('FAIL '+n+'\n'+(e&&e.stack||e));}};
/* B=1 (teklifçi), C=3 (ilan sahibi; limanı B başkentinin komşusunda), D=4 (C ile temassız) */
const fixture=()=>{const h=world();h.run(`(function(){
 G.council={name:councilName(),founder:0,members:G.emps.filter(e=>!e.dead&&!e.wild).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{},voteIn:12,vote:null,dead:false,pariahs:{}};
 marketInit();Commerce.state();
 for(const id of [1,3]){const e=G.emps[id],col=G.sys[e.home].planets.find(p=>p.col&&p.owner===id).col;col.b.liman=1;col.pop=Math.max(col.pop,120);for(const k of ['min','ene','ala'])e.res[k]=3000;}
 const hb=G.sys[G.emps[1].home],bcol=hb.planets.find(p=>p.col&&p.owner===1).col,n=hb.lanes.map(i=>G.sys[i]).find(s=>s.owner<0&&s.planets.length&&!s.planets.some(p=>p.col));
 const pl=n.planets[0];pl.owner=3;pl.col=JSON.parse(JSON.stringify(bcol));pl.col.e=3;pl.col.b={liman:1};pl.col.pop=120;pl.col.q=[];G.emps[3].colonies.push({s:n.id,p:0});n.owner=3;
 for(const s of G.sys)for(const id of [1,3])if(!s.seen.includes(id))s.seen.push(id);
 G.emps[4].contact[3]=false;G.emps[3].contact[4]=false;updateVision();
 const r=Commerce.boardPost(G.emps[3],{side:'sell',r:'min',v:40,mode:'once',price:null});if(!r.ok)throw Error(r.why);})()`);return h;};
const L=h=>J(h,'(({id,rev,by})=>({id,rev,by}))(Commerce.boardState().list.at(-1))');
const canon=(h,bidder,pay)=>J(h,`(i=>i.why?{why:i.why}:{eta:i.eta,hops:i.hops})(Commerce.boardRouteInfo(Commerce.boardState().list.at(-1),${bidder},${JSON.stringify(pay)}))`);
const view=(h,c)=>{const n=h.sb.out.length;h.sb.message=JSON.stringify({v:1,type:'resync'});h.run(`MP.onMessage('${c}',message)`);
 const m=h.sb.out.slice(n).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to===c&&m.type==='snapshot');if(!m)throw Error('snapshot yok');return m.view.mkt;};
const row=(h,c,id)=>(view(h,c).board||[]).find(L=>L.id===id);
const state=h=>require('crypto').createHash('sha256').update(h.run('serialize()+"|"+RND_STATE')).digest('hex');

test('C36-1 teklifçi B: görünüm satırında host kanonik rota / ETA, doğrudan çağrıyla aynı; yalnız rev / gün / karşılık / eta / hops; host Save8 / RNG değişmez',()=>{
 const h=fixture(),l=L(h),s0=state(h),r=row(h,'B',l.id);
 assert.equal(state(h),s0,'görünüm host dünyasını değiştirdi');
 const c=canon(h,1,{r:'etk',v:1});assert.ok(c.eta>0,'fikstürde rota yok '+JSON.stringify(c));
 assert.ok(r&&r.route,'route alanı yok');assert.deepEqual({eta:r.route.eta,hops:r.route.hops},c);
 assert.deepEqual(Object.keys(r.route).sort(),['day','eta','hops','r','rev','v'],'fazladan alan (plan / kapasite) gitmemeli');
 assert.deepEqual([r.route.rev,r.route.r,r.route.v],[l.rev,'etk',1]);
});
test('C36-2 görüş ve taraf: temassız D ilanı ve rotayı görmez; C (sahip) teklif yokken rota almaz, B teklif verince B\'nin karşılığıyla alır; B\'nin satırı kendi teklifine geçer',()=>{
 const h=fixture(),l=L(h);
 assert.equal(row(h,'D',l.id),undefined,'temassız D ilanı gördü');
 const c0=row(h,'C',l.id);assert.ok(c0,'sahip kendi ilanını görmeli');assert.equal(c0.route,undefined,'sahibin kendi ilanında teklifçi rotası');
 const b=cmd(h,'B',{kind:'board',op:'bid',id:l.id,rev:l.rev,offer:{r:'etk',v:5}});assert.equal(b.status,'ok',JSON.stringify(b));
 const l2=L(h),cr=row(h,'C',l2.id),bid=cr.bids.find(B=>B.by===1);
 assert.ok(bid&&bid.route,'sahip teklifçinin rotasını görmüyor');assert.deepEqual({eta:bid.route.eta,hops:bid.route.hops},canon(h,1,{r:'etk',v:5}));assert.deepEqual([bid.route.r,bid.route.v],['etk',5]);
 const br=row(h,'B',l2.id);assert.deepEqual([br.route.r,br.route.v,br.route.rev],['etk',5,l2.rev],'B satırı kendi teklifinin karşılığıyla');
 assert.ok(br.bids.every(B=>B.by===1),'B başkasının teklifini görüyor');
});
test('C36-3 gerekçe süzgeci ve önbellek: temassız ad genel metne döner; 5 gün içinde yeniden hesap yok, 5. günde yeniden; yayın başına en çok 8 hesap',()=>{
 const h=fixture(),l=L(h);
 h.run(`window.__ri=Commerce.boardRouteInfo;window.__n=0;Commerce.boardRouteInfo=function(){window.__n++;return {why:'Transit izni gerekli: '+G.emps[5].name};};G.emps[1].contact[5]=false;`);
 const r1=row(h,'B',l.id),name=J(h,'G.emps[5].name');
 assert.ok(!r1.route.why.includes(name),'temassız ad sızdı');assert.match(r1.route.why,/ayrıntı bilinmeyen/);assert.equal(r1.route.eta,undefined);
 const n1=J(h,'window.__n');row(h,'B',l.id);assert.equal(J(h,'window.__n'),n1,'önbellek içinde yeniden hesap');
 h.run('G.emps[1].contact[5]=true;G.day+=5;');const r2=row(h,'B',l.id);assert.equal(r2.route.why,'Transit izni gerekli: '+name);assert.ok(J(h,'window.__n')>n1);
 h.run(`{const st=Commerce.boardState();for(let i=0;i<12;i++)st.list.push({...JSON.parse(JSON.stringify(st.list[0])),id:st.next++,v:20+i});}window.__n=0;G.day+=5;`);   /* yalnız bütçe ölçümü: ilan sınırı (4) aşılmış yapay defter */
 const v=view(h,'B');assert.ok(J(h,'window.__n')<=8,'yayın başına '+J(h,'window.__n')+' hesap');assert.ok(v.board.filter(L=>L.route&&L.route.day===J(h,'Math.floor(G.day)')).length<=8);
 h.run('Commerce.boardRouteInfo=window.__ri;');
});
test('C36-4 misafir metni (ui.js boardRouteHtml): SP baytları K0 ile aynı; misafir durumları bilinmiyor / tahmini / yeniden hesaplanıyor',()=>{
 const h=fixture(),q=(i,m)=>J(h,`UI.boardRouteHtml(${JSON.stringify(i)},${JSON.stringify(m)})`);
 assert.equal(q({eta:24,hops:1},null),'<span class="mini mktEta" data-ok="1">Rota uygun · ≈24 gün · 1 sıçrama</span>');
 assert.equal(q({why:'Yok'},null),'<span class="mini mktEta" data-ok="0" style="color:#ff9f6d">Teslim yolu yok: Yok</span>');
 assert.match(q(null,{online:false}),/data-state="offline".*Rota bilinmiyor · host bağlı değil/);
 assert.match(q(null,{online:true}),/data-state="pending".*Rota bilinmiyor · host hesaplıyor/);
 assert.match(q(null,{online:true,err:true}),/data-state="error".*host yanıtı alınamadı/);
 assert.match(q({eta:24,hops:1},{online:true,age:0}),/data-state="host".*tahmini ≈24 gün · 1 sıçrama · host hesabı</);
 assert.match(q({eta:24,hops:1},{online:true,busy:true,age:6}),/data-state="refresh".*tahmini ≈24 gün.*yeniden hesaplanıyor/);
});
console.log(`GEÇEN: ${pass} KALAN: ${fail}`);process.exitCode=fail?1:0;
