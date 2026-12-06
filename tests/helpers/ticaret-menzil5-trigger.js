'use strict';
/* TİCARET-MENZİL-3TEN5E.0 — eski eşdeğerlik testleri için menzil tetiği ve türetilmiş ticaret alanı adaptörü (Claude).
   Eski fazların eşdeğerlik testleri (p59, p60, stratejik talep, son eksikler…) kontrol kökünü 3 sıçramalık eski koda karşı koşar. Aday
   5 sıçrama kuralıyla, PR #96'nın hiç üretemeyeceği bir ticari yapı ilk kez oluştuğunda ayrışabilir. Bu yardımcı yalnız o yapıyı izler:
   (a) bir devletin tradeLinks ağında hopDist > 3 olan liman bağı (4–5 sıçrama),
   (b) Commerce.route sonucunda ikmalsiz > 3 sıçramalık etap (başlangıç sayacı initialHops dahil).
   Tetik, testin kendi T(k) işleviyle ve 'menzil5:…' anahtarıyla yazılır; testin eski tetikleri aynen kalır. Adaptör yalnız aday
   Commerce.hopLimit ≥ 5 iken ve MENZIL5_GEOMETRY ≠ 0 iken etkindir (ham sonuç: MENZIL5_GEOMETRY=0). */
const ON=()=>process.env.MENZIL5_GEOMETRY!=='0';
/* Aday runtime'ına eklenecek kaynak: T(k) tanımlı olmalı. */
const TRIG_SRC=`if((Commerce.hopLimit||3)>=5){
 {const f=tradeLinks;tradeLinks=function(e){const r=f.apply(this,arguments);if(Array.isArray(r)&&r.some(l=>hopDist(l.a,l.b,5)>3))T('menzil5:tradeLinks');return r;};}
 {const f=Commerce.route;Commerce.route=function(a,b,source,target,o){const p=f.apply(this,arguments);
   if(Array.isArray(p)){let run=o&&o.initialHops||0;for(let i=1;i<p.length;i++){run++;if(run>3){T('menzil5:route');break;}
     if(i<p.length-1&&Commerce.relay(a,G.sys[p[i]],o&&o.grants,!!(o&&o.extended)))run=0;}}
   return p;};}
}`;
function trigSrc(){return ON()?TRIG_SRC:'';}
/* Yüklenmiş aday dünyada 4–5 sıçramalık ağ bağı var mı (yükleme anında tradeLinks yeniden hesaplanır). */
function farLinks(h){return ON()&&h.run('(Commerce.hopLimit||3)>=5&&G.emps.some(e=>!e.dead&&!e.wild&&tradeLinks(e).some(l=>hopDist(l.a,l.b,5)>3))');}
/* Yalnız türetilmiş ticaret ağı alanları (e.inc, e._trCache, e.trade) ayıklanır; G.commerce ve diğer her alan karşılaştırmada kalır. */
function stripDerivedTrade(s){const o=JSON.parse(s);for(const e of o.emps||[]){delete e.inc;delete e._trCache;delete e.trade;}return JSON.stringify(o);}
module.exports={trigSrc,farLinks,stripDerivedTrade,TRIG_SRC};
