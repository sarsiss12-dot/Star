'use strict';
// TİCARET-SAHA-MP-TAMAMLAMA.0 Kapı D açık bulgu — misafir aynası istihbaratla TANINAN ama GÖRÜLMEYEN yabancı limanı taşımıyor (salt okunur tanı).
// node misafir-liman-tani.cjs [kök] [çıkış.json]
// Fikstür: tests/ticaret_saha_mp_borsa_test.js mpWorld (B intel[Z]=2, Z limanı B'nin sensör menzili dışında). Host: Commerce.identifiedPort(B,zp,Z)
// (motorun kargo / hediye / borsa hedef listesi bunu kullanır) ↔ B'ye giden gerçek TAM ayna (mp-core sendMirror → research/mp6/mirror.js).
const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'../..'));const OUT=process.argv[3];
const src=fs.readFileSync(path.resolve(__dirname,'../../tests/ticaret_saha_mp_borsa_test.js'),'utf8');
const mpWorld=eval('('+src.slice(src.indexOf('function mpWorld'),src.indexOf('function cmd('))+')');   /* aynı fikstür (ROOT kökünden) */
const h=mpWorld();h.run(`MP.onMessage('B',JSON.stringify({v:1,type:'ui',mode:'stars'}))`);
const m=h.sb.out.map(([c,t])=>[c,JSON.parse(t)]).filter(([c,x])=>c==='B'&&x.type==='mirror').pop()[1];
const fx=JSON.parse(h.run('JSON.stringify({...FX,b:B.id,ident:Commerce.identifiedPort(B,G.sys[FX.zp],Z),visible:aiView(B).ctx.visible.has(FX.zp),intel:B.intel[Z.id],hostSys:{owner:G.sys[FX.zp].owner,planets:G.sys[FX.zp].planets.length,liman:G.sys[FX.zp].planets[0].col.b.liman}})'));
const ms=m.full.sys[fx.zp];
const r={root:ROOT,host:fx,mirror:{sys:ms,owner:ms.o,planets:ms.p.length,seen:ms.se},
  sonuc:'host identifiedPort='+fx.ident+' (intel '+fx.intel+', görünür '+fx.visible+'); aynada sahip '+ms.o+', gezegen '+ms.p.length+' → misafirin yerel hedef listesi bu limanı bilemez'};
console.log(JSON.stringify(r));if(OUT)fs.writeFileSync(OUT,JSON.stringify(r,null,1)+'\n');
assert.equal(fx.ident,true);assert.equal(fx.visible,false);assert.equal(ms.p.length,0);
