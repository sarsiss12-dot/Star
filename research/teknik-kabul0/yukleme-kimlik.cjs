// TEKNİK-KABUL.0 A3: yükle → kaydet kimliği her yarım günde (ilk farkta alan yolları). node yukleme-kimlik.cjs <kök> <kayıt.sav.gz> <yarımGün>
const fs=require('fs'),zlib=require('zlib'),path=require('path');const {runtime}=require(require('path').resolve(__dirname,'../../tests/helpers/runtime'));
const [root,file,at]=process.argv.slice(2);
const HALF=`(function(){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()`;
const open=raw=>{const h=runtime({root:path.resolve(root)});h.sb.S=raw;if(h.run('deserialize(S)')!==true)throw Error('y');h.run('G.autoSave=false;G.speed=0;');return h;};
const N=open(zlib.gunzipSync(fs.readFileSync(file)).toString());
const diff=(a,b,p='')=>{if(a===b)return [];if(typeof a!==typeof b||a===null||b===null||typeof a!=='object')return [p+'='+JSON.stringify(a)+' | '+JSON.stringify(b)];const ks=new Set([...Object.keys(a),...Object.keys(b)]);let o=[];for(const k of ks)o=o.concat(diff(a[k],b[k],p+'.'+k));return o;};
for(let i=0;i<+at;i++){N.run(HALF);const s=N.run('serialize()');const R=open(s);const s2=R.run('serialize()');if(s!==s2){console.log('yükleme kimlik değil: yarım gün',i+1,'gün',N.run('G.day'));console.log(diff(JSON.parse(s),JSON.parse(s2)).slice(0,30).join('\n'));
 console.log(N.run(`JSON.stringify({e12:G.emps[12]?{name:G.emps[12].name,dead:G.emps[12].dead,ai:G.emps[12].ai,cols:(G.emps[12].colonies||[]).length,sund:G.emps[12].sundered}:null,ally0:G.emps[0].ally[12],pact1:G.emps[1].pact[12],e6threat:G.emps[6].threat,e6crisis:G.emps[6].crisis})`));process.exit(0);}}
console.log('eşit');
