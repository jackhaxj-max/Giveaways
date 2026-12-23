// Read gz1..gz9.html in WORKDIR and write their data arrays as d1..d9.json
import fs from 'fs';import vm from 'vm';import zlib from 'zlib';
const W=process.argv[2];
for(const n of [1,2,3,4,5,6,7,8,9]){
 const s=fs.readFileSync(`${W}/gz${n}.html`,'utf8');const G={};
 for(const name of ['MOCKS','META','PASSAGES','TESTS','CHAPS','CATS','SECS','SECTIONS','GROUPS','PRE','EN','HI','ASSETS','TOPICS','EXAMS','FOLDERS']){
  const m=new RegExp('(?:const|let|var)\\s+'+name+'\\s*=\\s*(?=[\\[{])').exec(s);if(!m)continue;
  // bracket-match
  let i=m.index+m[0].length,d=0,q=0,st=i;
  for(;i<s.length;i++){const c=s[i];if(q){if(c==='\\')i++;else if(c===q)q=0}else if(c==='"'||c==="'"||c==='`')q=c;else if(c==='['||c==='{')d++;else if(c===']'||c==='}'){if(--d===0)break}}
  try{G[name]=vm.runInNewContext('('+s.slice(st,i+1)+')')}catch(e){console.log(n,name,'ERR',e.message.slice(0,100))}
 }
 if(n===3){G.MOCKS=[];for(const t of G.TESTS){const m=s.match(new RegExp(`id="b${t.b}">([^<]*)<`));if(!m){console.log('no b',t.b);G.MOCKS.push([]);continue}
   let d=zlib.inflateSync(Buffer.from(m[1],'base64')).toString();G.MOCKS.push(d)}
  console.log('b0',G.MOCKS[0].slice(0,900));try{G.MOCKS=G.MOCKS.map(x=>JSON.parse(x))}catch(e){console.log('ERR3',e.message)}}
 if(n===4){G.IMG={};for(const m of s.matchAll(/id="i(\d+)"[^>]*data-t="([^"]+)"[^>]*>([^<]*)</g))G.IMG[m[1]]=[m[2],m[3].length]}
 fs.writeFileSync(`${W}/d${n}.json`,JSON.stringify(G));
 console.log('##',n,Object.entries(G).map(([k,v])=>k+':'+(Array.isArray(v)?v.length:'obj '+Object.keys(v).slice(0,12))).join(' | '),'Q',G.MOCKS?G.MOCKS.reduce((a,b)=>a+(b.length||0),0):'');
 if(G.META)console.log(' META',JSON.stringify(G.META[0]).slice(0,300));
 for(const k of ['CATS','SECS','SECTIONS','GROUPS','TOPICS','EXAMS'])if(G[k])console.log(' ',k,JSON.stringify(G[k]).slice(0,900));
 if(G.MOCKS&&G.MOCKS[0]){const K={};for(const t of G.MOCKS)for(const q of (Array.isArray(t)?t:[])){for(const k in q)K[k]=(K[k]||0)+1;if(q.en)for(const k in q.en)K['en.'+k]=(K['en.'+k]||0)+1;if(q.en&&q.en.p&&q.en.p.length)K.withimg=(K.withimg||0)+1}console.log(' keys',JSON.stringify(K))}
}
