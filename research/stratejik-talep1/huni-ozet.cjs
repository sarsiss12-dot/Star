const f=process.argv[2];const d=require(f);
const by={};for(const r of d.stt){(by[r.id]||=[]).push(r);}
console.log('==',f.split('/').pop(),'aylar',d.months.length,'deals',d.deals.length);
// üreticiler
for(const key of ['nul','aet']){
 const prod=Object.entries(by).filter(([id,rs])=>rs.some(r=>r.k[key].mines>0));
 console.log(key,'üretici',prod.map(([id,rs])=>id+'@m'+Math.round(rs.find(r=>r.k[key].mines>0).d/30)+'(stok max '+Math.max(...rs.map(r=>r.k[key].stock)).toFixed(1)+')').join(' '));
 const ap=Object.entries(by).filter(([id,rs])=>rs.some(r=>r.k[key].ap));
 console.log(key,'uygulama araştırmış',ap.map(([id,rs])=>id+'@m'+Math.round(rs.find(r=>r.k[key].ap).d/30)).join(' ')||'yok');
 const ex=Object.entries(by).filter(([id,rs])=>rs.some(r=>r.k[key].ex));
 console.log(key,'çıkarma araştırmış',ex.map(([id,rs])=>id+'@m'+Math.round(rs.find(r=>r.k[key].ex).d/30)).join(' ')||'yok');
 const kn=Object.entries(by).filter(([id,rs])=>rs.some(r=>r.k[key].known>0));
 console.log(key,'yatak bilen',kn.length,'/',Object.keys(by).length);
}
// son ay eksik zincir maliyeti / ara
const last=Object.values(by).map(rs=>rs.at(-1));
for(const key of ['nul','aet']){
 console.log(key,'son ay eksik (adet/maliyet/ay≈maliyet/ara):',last.map(r=>r.id+':'+r.k[key].miss+'/'+r.k[key].cost+'/'+(r.ara>0?Math.round(r.k[key].cost/r.ara):'∞')).join(' '));
}
console.log('ara geliri son ay',last.map(r=>r.id+':'+r.ara).join(' '));
// çift sınıfları
const cls={},uniq={};for(const p of d.sttPairs){cls[p.cls]=(cls[p.cls]||0)+1;(uniq[p.cls]||=new Set()).add(p.key+p.s+'>'+p.b);}
console.log('çift-ay sınıfları',JSON.stringify(cls),'tekil çift',JSON.stringify(Object.fromEntries(Object.entries(uniq).map(([k,v])=>[k,v.size]))));
const t7=d.sttPairs.filter(p=>p.cls==='7-teknoloji');
console.log('7-teknoloji: eksik önkoşul dağılımı',JSON.stringify(t7.reduce((o,p)=>(o[p.key+':'+p.miss]=(o[p.key+':'+p.miss]||0)+1,o),{})),'ekonomi hazır',t7.filter(p=>p.ready).length);
const ad=d.sttPairs.filter(p=>p.cls==='aday');console.log('aday',ad.length,JSON.stringify(ad.slice(0,5)));
const notes=d.notes.filter(n=>/strategic/.test(n[3]));console.log('strategic notes',notes.length,JSON.stringify(notes.slice(0,3)));
