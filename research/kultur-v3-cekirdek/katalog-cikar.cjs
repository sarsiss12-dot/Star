'use strict';
/* KÜLTÜR-V3-ÇEKİRDEK — onaylı tasarım belgelerinden (4c3bdc27) düğüm / sentez kataloğunu makineyle çıkarır ve sayar.
   Kullanım: node katalog-cikar.cjs [commit] [--js]   (--js: çalışma zamanı satırlarını basar) */
const {execFileSync}=require('node:child_process');
const REV=process.argv[2]&&!process.argv[2].startsWith('--')?process.argv[2]:'4c3bdc2737e3a58f39b45f7586d8bbcd0dc6790b';
const DIR='reports/codex/kultur-medeniyet-v3/',show=f=>execFileSync('git',['show',REV+':'+DIR+f],{encoding:'utf8',maxBuffer:1e8});
const TREES=[['01-EKONOMI-AGACI.md','ekonomi','E','Ekonomi'],['02-ASKERI-AGACI.md','askeri','A','Askerî'],['03-BILIM-AGACI.md','bilim','B','Bilim'],
 ['04-INSAAT-AGACI.md','insaat','I','İnşaat'],['05-DIPLOMASI-AGACI.md','diplomasi','D','Diplomasi'],['06-ISTIHBARAT-AGACI.md','istihbarat','S','İstihbarat']];
const plain=s=>s.replace(/\*\*/g,'').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/`/g,'').trim();
const brief=s=>{const t=plain(s).split(/(?<=[.!?])\s+/);let o='';for(const x of t){if(o&&(o+' '+x).length>190)break;o=o?o+' '+x:x;}return o.length>230?o.slice(0,o.lastIndexOf(' ',226))+'…':o;};
const nodes=[],specs=[];
for(const [file,tree,root] of TREES){
 let head='';
 for(const line of show(file).split('\n')){
  const h=line.match(/^##\s+(.*)/);if(h){head=h[1];continue;}
  const c=line.split('|').map(x=>x.trim());
  const m=c[1]&&c[1].match(/^([A-Z]{1,2})(\d) (.+?) · (\d+)\/(\d+) · (.+)$/);if(!m||c.length<6)continue;
  const [,pre,no,name,k,ay,icon]=m,cond=plain(c[2]);
  const kind=/^Yol/.test(cond)?'giris':/^Ortak/.test(cond)?'ortak':/^Uzmanlık/.test(cond)?'uzmanlik':/^Zorunlu/.test(cond)?'zorunlu':/^İsteğe/.test(cond)?'istege':/^Nihai/.test(cond)?'nihai':'?';
  const own=pre+no,refs=[...cond.replace(/[A-Z0-9\/]+ kilitlenir/,'').matchAll(/\b([A-Z]{1,2}\d)\b/g)].map(x=>x[1]);
  const lock=(cond.match(/([A-Z0-9\/]+) kilitlenir/)||[])[1];
  const u=[...new Set([...plain(c[4]).matchAll(/\bU([123])\b/g)].map(x=>+x[1]))].sort();
  nodes.push({id:own,tree,spec:pre===root?null:pre,kind,n:name,k:+k,ay:+ay,icon,req:refs,lock:lock?lock.split('/'):[],u,d:brief(c[3]),cond});
  if(kind==='uzmanlik')specs.push({id:pre,tree,n:head,root:own});
 }
}
const X=[];const T7=show('07-KULTUR-SENTEZLERI.md').split('\n');const byName=Object.fromEntries(TREES.map(t=>[t[3],t[1]]));
T7.forEach((line,i)=>{const m=line.match(/^### (X\d\d) · (\S+) \+ (\S+) — (.+?) · ikon (.+)$/);if(m)X.push({id:m[1],trees:[byName[m[2]],byName[m[3]]],n:m[4],icon:m[5],k:360,ay:24,d:brief(T7.slice(i+1).find(l=>l.trim())||'')});});
const sum={agac:new Set(nodes.map(n=>n.tree)).size,uzmanlik:specs.length,dugum:nodes.length,sentez:X.length,nihai:nodes.filter(n=>n.kind==='nihai').length};
if(module===require.main){
 if(process.argv.includes('--js')){const q=JSON.stringify;
  for(const n of nodes)console.log(' '+q([n.id,n.tree,n.spec,n.kind,n.n,n.k,n.ay,n.req,n.u,n.icon,n.d])+',');
  console.log('--');for(const x of X)console.log(' '+q([x.id,x.trees,x.n,x.k,x.ay,x.icon,x.d])+',');
 }else{console.log(JSON.stringify(sum));for(const n of nodes)console.log([n.id,n.kind,n.k+'/'+n.ay,'<'+n.req.join(','),n.lock.join('+'),'U'+n.u.join(''),n.n].join(' · '));for(const x of X)console.log(x.id,x.trees.join('+'),x.n);console.log(specs.map(s=>s.id+':'+s.n).join(' | '));}
}
module.exports={nodes,specs,X,sum,REV,DIR};
