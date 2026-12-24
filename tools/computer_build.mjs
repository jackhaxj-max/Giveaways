// Builds the Computer sections from WORKDIR/pyq.json, WORKDIR/notes.json and WORKDIR/fig.
// Run from the repository root: node tools/computer_build.mjs WORKDIR   (safe to run again)
import fs from 'fs';
const W=process.argv[2],D='jakassc/data/',T=D+'t/',P=JSON.parse(fs.readFileSync(W+'/pyq.json')),R=JSON.parse(fs.readFileSync(W+'/notes.json'));
const norm=s=>String(s||'').replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').toLowerCase().replace(/[^a-z0-9+=<>^*\/%$#@]/g,'');
const TOP=['','Computer Fundamentals and History','Hardware and I/O Devices','Memory and Storage','Software, Programming and Number System','Operating System and Windows','MS Word','MS Excel','PowerPoint and Other Office Tools','Internet, Browsers and E-mail','Networking and Cyber Security'];
const w=(f,o)=>{fs.mkdirSync(f.replace(/\/[^/]+$/,''),{recursive:true});fs.writeFileSync(f,JSON.stringify(o))};
/* ---- questions ---- */
fs.rmSync('jakassc/img/pc',{recursive:true,force:true});fs.mkdirSync('jakassc/img/pc',{recursive:true});
const FIG={};for(const q of P)for(const f of q.fig)FIG[f[0]]=f;
const pic=h=>h.replace(/\x02([^\x02]+)\x02/g,(_,n)=>{const f=FIG[n];fs.copyFileSync(`${W}/fig/${n}.webp`,`jakassc/img/pc/${n}.webp`);return `<p><img src="img/pc/${n}.webp" width="${Math.round(f[1]*.72)}" height="${Math.round(f[2]*.72)}" loading="lazy" alt="${f[3].trim()?'Diagram: '+f[3].replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;'):'Diagram'}"></p>`});
const PATCH={699:e=>e.replace('<p>✓</p>',''),1240:e=>e.replace(/<p><b>IPv4<\/b><\/p>.*$/s,''),921:e=>e.replace('<li>In ordinary maths, 4<sup>2</sup><sup>3</sup></li></ul><p>would be 4<sup>8</sup> = 65,536, but Excel does not work right-to-left.</p><ul>','<li>In ordinary maths this would be 4<sup>8</sup> = 65,536, but Excel does not work right to left.</li>')};
const tags=x=>x.split(/(?<=\))\s+(?=(?:SSC|RRB|NTPC|Delhi|DP|CDS|RPF)\b[^()]*\d)/).map(s=>{const m=s.match(/^(.*?)\((?!Minist|UG\))(.*)\)$/);return m?{e:m[1].trim(),d:m[2].replace(/\s*\(Shift-0?(\d)\)/,' Shift $1').replace(/,(?=\s*\d{4})/,'')}:{e:s,d:''}});
const Q=P.map(p=>{let e=p.e;if(PATCH[p.page]&&e.includes(p.page===699?'<p>✓':p.page===1240?'<b>IPv4</b></p>':'<sup>2</sup><sup>3'))e=PATCH[p.page](e);
 const t=tags(p.x);const q={s:pic(p.s),o:p.o.map(pic),a:p.a,d:t.map(y=>y.d?`${y.e} · ${y.d}`:y.e).join('<br>'),e:pic(e)};
 return{q,p,t,ssc:t.some(y=>/^(SSC|Delhi|DP )/.test(y.e)),ntpc:t.some(y=>/NTPC/.test(y.e))}});
const cat=JSON.parse(fs.readFileSync(D+'catalog.json'));
const OLD=/^(sct|scp|scm|nct|ncr)-/;cat.tests=cat.tests.filter(t=>!OLD.test(t.id));for(const f of fs.readdirSync(T))if(OLD.test(f))fs.rmSync(T+f,{recursive:true});
const add=(id,g,t,a,x={})=>{const n=a.length;if(!n)throw id;for(let i=0;i*25<n;i++)w(`${T}${id}/${i+1}.json`,{q:a.slice(i*25,i*25+25).map(z=>z.q)});cat.tests.push({id,g,t,n,m:Math.max(3,Math.ceil(n*(x.r||.75))),p:1,...(x.sub?{sub:x.sub}:{}),mk:x.mk})};
const S3=[3,1],DP=[1,.25],NT=[1,1/3];
const rank=z=>/CGL/.test(z.p.x)?0:/CHSL/.test(z.p.x)?1:2;
for(let k=1;k<=10;k++){const a=Q.filter(z=>z.p.topic===k);
 add('sct-'+String(k).padStart(2,'0'),'sc-topic',TOP[k],a.filter(z=>z.ssc).sort((x,y)=>rank(x)-rank(y)),{mk:S3});
 add('nct-'+String(k).padStart(2,'0'),'nc-topic',TOP[k],a.filter(z=>z.ntpc),{mk:NT})}
/* exam-wise: [title, group heading, label test, marking] */
const E=[['CGL 2025 Tier 2','CGL',/CGL 2025 Tier-02/,S3],['CGL 2024 Tier 2','CGL',/CGL Tier-02 2024/,S3],['CGL 2023 Tier 2','CGL',/CGL Tier-02 Paper-01 2023/,S3],['CGL 2022 Tier 2','CGL',/CGL Tier-02 2022/,S3],['CGL 2022 Tier 1','CGL',/CGL Tier-01 2022/,[2,.5]],
['CHSL 2024 Tier 2','CHSL',/CHSL Tier-02 2024/,S3],['CHSL 2023 Tier 2','CHSL',/CHSL Tier-02 2023/,S3],['CHSL 2022 Tier 2','CHSL',/CHSL Tier-02 2022/,S3],['CHSL 2024 Tier 1','CHSL',/CHSL Tier-01 2024/,[2,.5]],['CHSL 2022 Tier 1','CHSL',/CHSL Tier-01 2022/,[2,.5]],
['Constable 2025','Delhi Police Constable',/Delhi Police Constable 2025/,DP],['Constable 2023','Delhi Police Constable',/DP Constable Exam 2023/,DP],['Constable 2020','Delhi Police Constable',/DP Constable Exam 2020/,DP],
['Head Constable 2025','Delhi Police Head Constable',/DP HC \(Ministerial\) Exam-2025/,DP],['Head Constable 2022','Delhi Police Head Constable',/DP HC \(Ministerial\) Exam 2022/,DP],
['AWO and TPO 2025','Delhi Police AWO and TPO',/^DP AWO TPO Exam 2025/,DP],['AWO and TPO 2022','Delhi Police AWO and TPO',/^Delhi Police AWO TPO Exam 2022/,DP],
['GD, MTS, Steno and other papers','Other SSC exams',/^SSC (GD|STENO|MTS|Previous)/i,[2,.5]]];
const MON={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};
const when=d=>{let m=d.match(/(\d+)\/(\d+)\/(\d{4})/),y,mo,da;if(m)[,da,mo,y]=m;else{m=d.match(/(\d*)\w*\s*([A-Za-z]{3})[a-z]*\s+(\d+)?.*?(\d{4})?/)||[];y=(d.match(/20\d\d/)||[0])[0];mo=MON[(d.match(/[A-Za-z]{3}/)||[''])[0].toLowerCase()]||0;da=(d.match(/^(\d+)/)||[0,0])[1]}return y*1e5+mo*1e3+da*10+ +((d.match(/Shift (\d)/)||[0,0])[1])};
const used=new Set();E.forEach(([t,sub,re,mk],i)=>{const a=[];for(const z of Q){const y=z.t.find(y=>re.test(y.e));if(y){a.push([when(y.d),z]);used.add(z)}}
 a.sort((x,y)=>x[0]-y[0]);add('scp-'+String(i+1).padStart(2,'0'),'sc-pyq',t,a.map(x=>x[1]),{sub,mk})});
const lost=Q.filter(z=>z.ssc&&!used.has(z));if(lost.length)throw Error('no exam for '+lost.map(z=>z.p.x).slice(0,5));
/* mixed practice sets of 20: every set gets CGL questions and a fair share of each topic */
let seed=7;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648,shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pool=Q.filter(z=>z.ssc||/^(CDS|Practice)/.test(z.p.x)),str={};for(const z of pool)(str[rank(z)?z.p.topic:'cgl']??=[]).push(z);
const mix=Object.values(str).flatMap(a=>shuf(a).map((z,i)=>[(i+.5)/a.length,z])).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const sets=Math.round(mix.length/20);let at=0;for(let i=0;i<sets;i++){const n=Math.round((i+1)*mix.length/sets);add('scm-'+String(i+1).padStart(3,'0'),'sc-mix','Computer Mix '+(i+1),shuf(mix.slice(at,n)),{mk:S3});at=n}
const rl=Q.filter(z=>!z.ssc&&!z.ntpc&&/^(RRB|RPF)/.test(z.p.x));
[['Technician Grade 1',/Technician/],['ALP CBT 2',/ALP/],['Group D and RPF Constable',/Group-D|RPF/]].forEach(([t,re],i)=>add('ncr-0'+(i+1),'nc-rail',t,rl.filter(z=>re.test(z.p.x)),{mk:NT}));
const cover=new Set([...Q.filter(z=>z.ssc||z.ntpc),...pool,...rl]);console.log('placed',cover.size,'of',Q.length,'| SSC',Q.filter(z=>z.ssc).length,'NTPC',Q.filter(z=>z.ntpc).length,'other railway',rl.length,'mix',mix.length,'sets',sets);
/* explanations for questions already on the site that had none */
const by={};for(const z of Q){const s=norm(z.q.s);if(s.length>24)(by[s]??=[]).push(z)}
let gave=0,left=0;const files=[];(function walk(d){for(const f of fs.readdirSync(d,{withFileTypes:true})){if(f.isDirectory())walk(d+f.name+'/');else if(f.name.endsWith('.json')&&!OLD.test((d+f.name).slice(T.length)))files.push(d+f.name)}})(T);
const have={};for(const f of files){const j=JSON.parse(fs.readFileSync(f));if(!j.q)continue;let ch=0;for(const q of j.q){if(!q.o||q.e||q.a==null)continue;const z=(by[norm(q.s)]||[]).find(z=>[...z.q.o].map(norm).sort().join()===[...q.o].map(norm).sort().join()&&norm(z.q.o[z.q.a])===norm(q.o[q.a]));if(z&&!/option\s*\(?[a-d]\b|\([a-d]\)/i.test(z.q.e)){q.e=z.q.e;ch++}}if(ch){fs.writeFileSync(f,JSON.stringify(j));gave+=ch}}
/* two questions where the shift paper key and this book differ, and both answers can be defended */
for(const [re,old] of [[/Which power mode uses the least electricity while maintaining an open/,'Sleep'],[/Physically, a CPU is placed on one or more microchips known as/,'Microprocessors']]){
 const z=Q.find(z=>re.test(z.q.s)&&z.ntpc),mine=z.q.o[z.q.a];for(const f of files){const j=JSON.parse(fs.readFileSync(f));let ch=0;for(const q of j.q||[])if(re.test(q.s)&&!/two answers/.test(q.e||'')&&norm(q.o[q.a])===norm(old)){q.e=`<p>Sources give two answers. The shift paper key says <b>${old}</b>. The Selection Way book says <b>${mine}</b>.</p>`+z.q.e;ch=1}if(ch)fs.writeFileSync(f,JSON.stringify(j))}
 for(const d of fs.readdirSync(T).filter(f=>/^nct-/.test(f)))for(const f of fs.readdirSync(T+d)){const j=JSON.parse(fs.readFileSync(T+d+'/'+f));let ch=0;for(const q of j.q)if(re.test(q.s)&&!/two answers/.test(q.e)){q.e+=`<p>Sources give two answers. This book says <b>${mine}</b>. The key of the shift paper says <b>${old}</b>.</p>`;ch=1}if(ch)fs.writeFileSync(T+d+'/'+f,JSON.stringify(j))}}
/* the older computer collection: take what is still missing from the F64 chapters */
const f6={};for(const f of files.filter(f=>/\/ng-08[3-8]\//.test(f)))for(const q of JSON.parse(fs.readFileSync(f)).q)if(q.e)(f6[norm(q.s)]??=[]).push(q);
for(const f of files.filter(f=>/\/comp-\d/.test(f))){const j=JSON.parse(fs.readFileSync(f));for(const q of j.q)if(!q.e){const z=(f6[norm(q.s)]||[]).find(z=>norm(z.o[z.a])===norm(q.o[q.a]));if(z){q.e=z.e.replace(/^<p>\([A-D]\)\s*/,'<p>');gave++}else left++}fs.writeFileSync(f,JSON.stringify(j))}
console.log('older collection still without explanation',left);
console.log('explanations added to earlier questions',gave);
/* ---- one-liners ---- */
const strip=s=>s.replace(/<\/?b>/g,'').replace(/\s+/g,' ').trim(),big=s=>s&&s[0].toUpperCase()+s.slice(1);
const O={},ix=[];const put=(id,t,secs)=>{const n=secs.reduce((a,s)=>a+s.l.length,0);w(`${D}one/${id}.json`,secs);ix.push({id,t,n})};
const words=s=>new Set(norm(s.replace(/\s/g,'zz'))&&s.toLowerCase().replace(/<[^>]+>/g,'').split(/[^a-z0-9+]+/).filter(x=>x.length>2));
const facts=(a,drop)=>a.map(s=>s.trim()).filter(s=>!drop.test(s)).map(s=>{s=strip(s).replace(/\s+\.$/,'.').replace('For sub-script in MS-Word, we use Ctrl + +','For sub-script in MS-Word, we use Ctrl + =').replace('Joint Photo Graphic','Joint Photographic').replace('AVJ =','AVI =').replace(/&(?!\w+;)/g,'&amp;');
 let m=/(ROUND|EVEN|ODD|FLOOR|CEILING|LEN|Minimum worksheets|Shortcut keys)\b/.test(s)?null:s.match(/^(.{8,}?) (?:[-–=]) ([^=–]{2,60})$/)||s.match(/^(.{12,}?(?:used is|use is|key to close MS-Word 2010 document is|cells is|dialog box is|we use,?|maximum of)) (.{1,30})$/);return m?[m[1].replace(/[\s-–]+$/,''),m[2].replace(/\.$/,'')]:[s]});
let dup=0;for(let k=1;k<=10;k++){const l=[],seen={};for(const z of Q.filter(z=>z.p.topic===k))for(const o of z.p.one){const s=o.replace(/^\d+\.\s*/,'');let m=s.match(/^(.*) [–-] ?(<b>.*)$/)||s.match(/^(.*?) – (.*)$/)||s.match(/^(.*) - (.*)$/);let a=m?strip(m[1]):strip(s),b=m?strip(m[2]):'';if(!m)console.log('no split',s);
  const key=norm(b)||norm(a),x=words(a);if((seen[key]??=[]).some(y=>{let c=0;for(const v of x)if(y.has(v))c++;return c/Math.max(1,x.size+y.size-c)>=.6})){dup++;continue}seen[key].push(x);l.push(b?[big(a),b]:[big(a)])}
 const secs=[{t:'From previous papers',l}];
 if(k===6)secs.push({t:'MS Word facts',l:facts(R.facts.word,/browser tab/)});if(k===7)secs.push({t:'MS Excel facts',l:facts(R.facts.excel,/rename a table|manually = 1638|automatic = 72|LEN \(1236\)$|Aa feature|PowerPoint|\.docx|\.html|\.bmp|\.png|JPEG|AVJ|Gutter|paragraph formatting/)});
 put('c'+String(k).padStart(2,'0'),TOP[k],secs)}
const row={};for(const [,s,a,b,p] of R.rows)(row[s]??=[]).push([a,b,p]);const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const nk=k=>k.replace(/\s*\+\s*/g,'+').replace(/^(.*)\+\+$/,'$1+plus').toLowerCase(),fk=k=>k.replace(/([^\s+])\+(?=[^\s])/g,'$1 + ');
const keys=(s,bad=()=>0)=>{const seen=new Set();return (row[s]||[]).filter(([a,b,p])=>!bad(a,b,p)&&!seen.has(nk(a))&&seen.add(nk(a))).map(([a,b])=>[esc(big(b.replace(/\.$/,'').replace('sub- document','sub-document').replace('form the','from the').replace(' cell. cell',' cell').replace('current date','current data'))),esc(fk(a.replace('Ctrl + Mouse','Ctrl + Mouse wheel')))])};
const win=[['Capture the screen','Windows + Print Screen'],['Open system configuration','Windows + Pause/Break'],['Open My Computer','Windows + E'],['Switch user mode','Windows + L'],['Minimise all active windows','Windows + M'],['Show the desktop','Windows + D'],['Show active windows one by one','Windows + 1, 2, 3, 4, 5'],['Open the Run dialog box','Windows + R'],['Maximise a window','Alt + Space + X'],['Restore a window','Alt + Space + R'],['Minimise a window','Alt + Space + N']];
put('shortcuts','Keyboard Shortcuts',[{t:'Common shortcuts',l:keys('Common shortcuts')},{t:'Windows',l:[...win,...keys('Windows key shortcuts',a=>/logo key \+ [LD]$|Ctrl \+ [KLS]$/.test(a))]},{t:'MS Word',l:keys('MS Word shortcuts',(a,b,p)=>/^Type the/.test(a)||/ctrl\+(left|right) bracket|angle bracket/i.test(a))},{t:'MS Excel',l:keys('MS Excel shortcuts',(a,b,p)=>/^(67|68|Down$)/.test(a)||p===66&&/ (Alt\+|text|on the)/.test(a)||p===66&&/Windows Menu/.test(a)||p===67&&/^(down|up|key|sign)$/.test(a)||p===67&&/column$|row of the$|\(lower-$|lock is$/.test(b)||/Page Down$/.test(a)&&/visible screen/.test(b)||/^Ctrl \+ Shift \+ Page Up$/.test(a))},{t:'PowerPoint',l:keys('PowerPoint shortcuts')}]);
put('functions','Excel Functions',[{t:'What each function does',l:keys('Excel functions').map(x=>x)}]);
/* full forms: page tables overlap, so keep the reading whose initials fit the short form best */
const fit=(a,b)=>{const L=a.toUpperCase().replace(/[^A-Z0-9]/g,''),I=b.split(/[\s\/-]+/).filter(Boolean);let i=0;for(const v of b.replace(/[^A-Za-z ]/g,' ').split(/\s+/))if(L[i]&&v&&v[0].toUpperCase()===L[i])i++;return i/L.length-.12*Math.max(0,I.length-L.length)-.05*Math.max(0,L.length-I.length)};
const ff={};for(const [a0,b0,p] of [...row['Full forms'].filter(r=>r[2]>100),...row['Full forms'].filter(r=>r[2]<100)]){let a=a0.replace('E- Commerce','E-Commerce'),b=b0.replace('Cathod ','Cathode ');if(/\s/.test(a)&&!/^Win/.test(a)||/^(Win|Alt|CAT-Scan|Commerce|LDU|FXP|TIN)/.test(a))continue;const k=a.toUpperCase().replace(/-/g,'');const s=fit(a,b);if(!ff[k]||p>100&&s>ff[k].s+1e-9)ff[k]={a,b,s}}
Object.assign(ff['DVDRW'],{b:'DVD-Rewritable'});ff.IP.b='Internet Protocol';ff.WWW.b='World Wide Web';ff.WIMAX.b='Worldwide Interoperability for Microwave Access';
const FL=Object.values(ff).sort((x,y)=>x.a.toLowerCase()<y.a.toLowerCase()?-1:1);fs.writeFileSync(W+'/ff.txt',FL.map(f=>`${f.a}=${f.b} ${f.s.toFixed(2)}`).join('\n'));
put('fullforms','Full Forms',[...['A to D','E to K','L to R','S to Z'].map(t=>({t,l:FL.filter(f=>{let c=f.a[0].toUpperCase();if(c==='2')c='T';return c>=t[0]&&c<=t[5]}).map(f=>[esc(f.a),esc(big(f.b))])}))]);
put('protocols','Protocols and Domain Names',[{t:'Protocols',l:keys('Protocols',a=>/^(file|news)$/.test(a)).map(([a,b])=>[b,a.replace('User Datagram Packet','User Datagram Protocol').replace(/( for data delivery)(\.? .*)?$/,'$1')])},{t:'Domain names',l:[['.net','Network centres'],['.co.in','Commercial in India'],...keys('Domain names',a=>!/^\.\w+$/.test(a)).map(([a,b])=>[b,a])]}]);
w(D+'one/index.json',ix);console.log('one-liners',ix.map(x=>x.id+' '+x.n).join(', '),'total',ix.reduce((a,x)=>a+x.n,0),'repeats removed',dup);
fs.writeFileSync(D+'catalog.json',JSON.stringify(cat));
const c=['sc-topic','sc-pyq','sc-mix','nc-topic','nc-rail'].map(g=>g+' '+cat.tests.filter(t=>t.g===g).length+'/'+cat.tests.filter(t=>t.g===g).reduce((a,t)=>a+t.n,0));console.log(c.join(' | '),'all',cat.tests.length,cat.tests.reduce((a,t)=>a+t.n,0));
