// Turn the parsed F64 arrays (d1..d9.json, gz5/gz10.html, img.json in WORKDIR) into jakassc tests.
// usage: node --max-old-space-size=6000 tools/f64_extract.mjs WORKDIR
import fs from 'fs';import crypto from 'crypto';
const W=process.argv[2],D='jakassc/data/',J=n=>JSON.parse(fs.readFileSync(`${W}/d${n}.json`,'utf8'));
const IMG=JSON.parse(fs.readFileSync(W+'/img.json','utf8'));
const md5=s=>crypto.createHash('md5').update(s).digest('hex');
const PER=25,out=[],log={};const bump=(k,n=1)=>log[k]=(log[k]||0)+n;

/* ---------- text ---------- */
const ents={amp:'&',lt:'<',gt:'>',quot:'"',nbsp:' ','#x27':"'",'#39':"'"};
const tex=s=>s.replace(/\\text\{([^}]*)\}/g,'$1').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g,'[[$1|$2]]').replace(/\^\\circ/g,'°').replace(/\\(cdot|times|propto|mu|rho|Omega|pm|beta|triangle|approx|Rightarrow|implies|pi|theta|div|le|ge)(?![a-z])/g,(_,k)=>({cdot:'·',times:'×',propto:'∝',mu:'μ',rho:'ρ',Omega:'Ω',pm:'±',beta:'β',triangle:'△',approx:'≈',Rightarrow:'⇒',implies:'⇒',pi:'π',theta:'θ',div:'÷',le:'≤',ge:'≥'})[k]).replace(/\\(sin|cos|tan)/g,'$1').replace(/\\sqrt\{([^{}]*)\}/g,'√($1)').replace(/\\overline\{([^{}]*)\}/g,'‹ov›$1‹/ov›').replace(/\\(left|right)/g,'').replace(/\\ /g,' ').replace(/([_^])(?:\{([^{}]*)\}|([\w-]))/g,(_,k,a,b)=>k==='^'?`‹sup›${a??b}‹/sup›`:`‹sub›${a??b}‹/sub›`);
function clean(s){s=String(s??'').replace(/&(\w+|#x?\w+);/g,(m,k)=>ents[k]??(/^sub\d$/.test(k)?`‹sub›${k[3]}‹/sub›`:m));
 s=s.replace(/\s*WH You Play Store Links In TG/g,'').replace(/[^.?!¦\n]{0,60}Revise smartly\.[\s\S]*F64STUDYSS/g,'').replace(/\$([^$\n]{1,400})\$/g,(m,b)=>/\\[a-z]{2}|^[A-Z]\w?_|^[A-Z][a-z]?\w*_\d|^\d\^\d|^[A-Z]' ?=|^F = |^R = /.test(b)?tex(b):/^[A-Z]$/.test(b)?b:m);
 s=s.replace(/\*\*(?=_)/g,'');if(/\\(sqrt|overline)\{/.test(s))s=tex(s.replace(/\\\(|\$/g,''));
 return s.replace(/[^\n]*the verified official answer is[^\n]*\n*/g,'').trim()}
function inl(s){let t=clean(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/⟦([\s\S]*?)⟧/g,'<u>$1</u>').replace(/⟪([\s\S]*?)⟫/g,'<b>$1</b>').replace(/⟬([\s\S]*?)⟭/g,'<i>$1</i>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/‹(\/?su[bp])›/g,'<$1>').replace(/‹ov›/g,'<span class="ov">').replace(/‹\/ov›/g,'</span>').replace(/[⟪⟫⟦⟧⟬⟭]/g,'');
 let p;do{p=t;t=t.replace(/\[\[([^\[\]|]*)\|([^\[\]]*?)\]\]/g,'<span class="fr"><span>$1</span><span>$2</span></span>')}while(p!==t);
 return t.replace(/([A-Za-z0-9)⁾₀])\^\(([^()]{1,20})\)/g,'$1<sup>$2</sup>')}
const over=t=>t.replace(/([√∛])\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g,'$1<span class="ov">$2</span>');
const block=s=>{s=clean(s);if(!s)return'';return s.split('\n').filter(l=>l.trim()).map(l=>`<p>${inl(l)}</p>`).join('')};
const norm=s=>String(s||'').replace(/<[^>]+>/g,'').replace(/&\w+;/g,'').toLowerCase().replace(/[^a-z0-9|]/g,'');

/* ---------- official keys already on the site, for the A/B/C/D scheme questions ---------- */
const KEY=new Map;for(const t of JSON.parse(fs.readFileSync(D+'catalog.json')).tests.filter(t=>/cbt/.test(t.g)))for(const q of JSON.parse(fs.readFileSync(D+`t/${t.id}.json`)).q)if(!q.x)KEY.set(norm(q.s),q.o.map(norm)[q.a]);

/* ---------- lost underlines ---------- */
const tail=t=>norm(t.replace(/^Q\d+\.\s*/,'').replace(/\nExam:.*/,'').replace(/[⟦⟧]/g,'')).slice(-45),UL=new Map;
const HAND=["drag their foot","for all intends and purposes","got burns on their fingers","in letter and in spirit","is a mute point","is not laughing matter","is not small feat","were both clear indicators of and great contributors to","the auditors failed","has been owning","and he also","more akin to Jupiter's than Saturn","would arrive","is slower than the lowland squirrel","fastidious","superfluous","plethora","fickle","poltroon","prolific","irregardless","erudite","evacuate","candid","placate","erratic"];
const wrap=(t,w)=>{const flat=t.replace(/[’‘]/g,"'"),i=flat.toLowerCase().lastIndexOf(w.replace(/[’‘]/g,"'").toLowerCase());return i<0?null:t.slice(0,i)+'⟦'+t.slice(i,i+w.length)+'⟧'+t.slice(i+w.length)};
function under(t,q){if(!/underlined/i.test(t)||/⟦/.test(t+(q.en.o||[]).join())||q.img||q.g?.length)return t;const w=UL.get(tail(t));let r=w&&wrap(t,w);if(!r)for(const h of HAND){if((r=wrap(t,h)))break}bump(r?'underline restored':'underline still missing');return r||t}

/* ---------- question ---------- */
function conv(q,{n,d,math}){
 const im=[],pic=(x,alt,w)=>{let b=IMG[md5(x.split(',').pop())];if(!b)b=x.split(',').pop();let i=im.indexOf(b);if(i<0)i=im.push(b)-1;return `<img data-i="${i}" alt="${alt}"${w?` width="${w}"`:''}>`};
 const M=math?over:x=>x,A='ABCD',e=q.en;
 const pics=[].concat(q.img||[],q.g||[]).map(x=>pic(x,'Question figure',q.qw)).join('');
 const opt=(o,i)=>{const p=q.oi&&q.oi[i]?[].concat(q.oi[i]):[];return p.map(x=>pic(x,'Option '+A[i])).join('')+(o?(p.length?' ':'')+M(inl(o)):'')};
 let st=under(String(e.q||'').replace(/^Q\d+\.\s*/,'').replace(/\nExam:\s*(.*)$/,(_,x)=>{d=d||x;return''}),q);
 const r={s:M(block(st))+pics,o:e.o.map(opt),a:q.a};
 const ex=(x,s)=>{let t=clean(x.e||x.ex||'');const bare=norm(t).replace(/^(the)?correct(answer|option)(is)?/,'').replace(/^[a-d](?=.)/,'');const m=norm(x.o?.[q.a]??e.o[q.a]);if(bare===m||norm(t).replace(/^(the)?correct(answer|option)(is)?/,'')===m)t='';
  return M(block(t))+((x.p||[]).filter(y=>!/RC Strategy|Key Evidence|Cloze Strategy/.test(y)).length?`<ul>${x.p.filter(y=>!/RC Strategy|Key Evidence|Cloze Strategy/.test(y)).map(y=>`<li>${M(inl(y))}</li>`).join('')}</ul>`:'')+(s||'')};
 const sol=q.simg||q.si,sp=sol?pic(sol,'Worked solution'):'';
 const E=ex(e,sp);if(E)r.e=E;
 const h=q.hi;if(h&&/[\u0900-\u097f]/.test([h.q,h.e,...(h.o||[])].join())){const hs=h.q?M(block(h.q))+(q.h?'':pics):'',ho=h.o?.some(Boolean)?h.o.map(opt):null,he=ex({...h,o:h.o||e.o},sp);const o={};if(hs&&hs!==r.s)o.s=hs;if(ho&&ho.join()!==r.o.join())o.o=ho;if(he&&he!==E)o.e=he;if(Object.keys(o).length)r.h=o}
 if(d)r.d=clean(d).replace(/ [•·] /g,', ').replace(/&/g,'&amp;').replace(/</g,'&lt;');
 if(q.psg!=null)r.g=q.psg;
 if(im.length)r.im=im;
 /* repairs */
 if(n!==5&&/official answer is/.test(e.e||'')){r.x=1;bump('disputed, not scored')}
 if(n===5&&e.o.join('')==='ABCD'){const k=KEY.get(norm(e.q));if(!e.q||!/\(D\)/.test(e.q)){bump('dropped: no options');return null}if(k&&'abcd'.includes(k)){r.a='abcd'.indexOf(k);delete r.e;delete r.h;bump('scheme key from official paper')}else r.x=1}
 if(n===5&&/^Time SOLUTION\nAnswer \(D\)/.test(e.e||'')){r.a=3;bump('key fixed')}
 if(!norm(r.s)&&!pics){bump('dropped: no question text');return null}
 if(r.o.some(o=>!o)&&!pics){bump('dropped: option missing');return null}
 return r}
const dedupe=l=>{const S=new Set;return l.filter(q=>{const k=norm(q.s)+'|'+q.o.map(norm).sort().join('|')+(q.im||[]).map(md5).join();if(S.has(k)){bump('duplicates removed');return false}S.add(k);return true})};

/* ---------- write ---------- */
function put(meta,qs,pass=[]){qs=qs.filter(Boolean);if(!qs.length)return;const t={...meta,n:qs.length,p:1};if(qs.some(q=>q.h))t.bi=1;fs.mkdirSync(D+'t/'+t.id,{recursive:true});
 for(let k=0;k*PER<qs.length;k++){const g=[],part=qs.slice(k*PER,k*PER+PER).map(q=>{q={...q};if(q.g!=null){const p=pass[q.g];if(p){let i=g.indexOf(p);if(i<0)i=g.push(p)-1;q.g=i}else delete q.g}return q});fs.writeFileSync(D+`t/${t.id}/${k+1}.json`,JSON.stringify(g.length?{g,q:part}:{q:part}))}
 out.push(t)}
const passages=P=>(P||[]).map(p=>block(p.x));
const id=(p,i)=>p+String(i+1).padStart(3,'0');
const NUM={'0':'Reasoning','1':'General Awareness','2':'Quantitative Aptitude','3':'English'};
const strip=s=>s.replace(/^[^A-Za-z]+/,'');
const all={};for(const n of [1,2,3,4,5,7,8,9])all[n]=J(n);
for(const q of [...all[1].MOCKS.flat(),...all[3].MOCKS.flatMap(m=>m.q)]){const m=(q.en.q||'').match(/⟦([^⟧]+)⟧/);if(m)UL.set(tail(q.en.q),m[1])}
/* some chapterwise reasoning questions lost their English options; the same question sits in the CGL paper of that shift */
{const tk=s=>new Set((s||'').toLowerCase().match(/[\u0900-\u097f]{2,}|[a-z]{3,}|\d+/g)||[]),sim=(a,b)=>{let c=0;for(const x of a)if(b.has(x))c++;return c/Math.max(12,Math.min(a.size,b.size))},key=q=>[tk(q.hi?.q),tk((q.hi?.o||[]).join(' ')),tk(q.en.e)],src=all[1].MOCKS.flat().map(q=>({q,k:key(q)}));
 for(const q of all[3].MOCKS.flatMap(m=>m.q)){if(q.oi||!q.hi?.o?.every(Boolean)||q.en.o.every(Boolean))continue;const k=key(q);let b,s=0;for(const x of src){const v=k.reduce((n,y,i)=>n+sim(y,x.k[i]),0);if(v>s){s=v;b=x.q}}if(s>2.3&&b.a===q.a){q.en.q=b.en.q;q.en.o=b.en.o;if(!b.img)delete q.g;bump('English options recovered')}else bump('English options missing')}}
const paper=(n,g,pre,name,m)=>{const x=all[n],P=passages(x.PASSAGES);x.MOCKS.forEach((t,i)=>{let s=-1;const e=x.META[i].en,qs=t.map(q=>{const r=conv(q,{n,math:n===9});if(r&&n!==9&&q.s!==s){s=q.s;r.sec=NUM[s]}return r});put({id:id(pre,i),g,t:name(e),m},qs,P)})};
paper(1,'cgl1','cg26-',e=>`CGL 2026 · ${e.d.replace(' Mock','')} · ${e.s.replace(' · ',', ')}`,60);
paper(2,'cpo1','cp26-',e=>`CPO 2026 · ${e.d.replace(' Mock','')} · ${e.s}`,60);
paper(9,'alp','alp26-',e=>`ALP 2026 · ${e.s.split(' · ')[0]} · ${e.d.split(' · ')[1]}`,60);
{const x=all[3],P=passages(x.PASSAGES),G=['cw-reasoning','cw-gs','cw-maths','cw-english'],K=['cwr-','cwg-','cwm-','cwe-'],c=[0,0,0,0];
 x.CHAPS.forEach((C,i)=>{const l=[];x.TESTS.forEach((T,j)=>{if(T.c===i)for(const q of x.MOCKS[j].q)l.push(conv(q,{n:3,d:q.t}))});const u=dedupe(l.filter(Boolean));put({id:id(K[C.s],c[C.s]++),g:G[C.s],t:C.n,sub:C.g,m:Math.max(1,Math.ceil(u.length*.6))},u,P)})}
{const x=all[4],N={};x.MOCKS.forEach((t,i)=>{const k=x.META[i].en.d.split(' · ')[0];(N[k]??=[]).push(...t.map(q=>conv(q,{n:4})))});Object.entries(N).forEach(([k,l],i)=>{const u=dedupe(l.filter(Boolean));put({id:id('vo-',i),g:'vocab',t:k,m:Math.ceil(u.length*.6)},u)})}
{const x=all[5],s=fs.readFileSync(W+'/gz5.html','utf8'),SER=JSON.parse(s.match(/const SER = (\[[\d, ]+\])/)[1]),NM=JSON.parse(s.match(/SERIES = (\["[^\n]*?"\])/)[1]),P=passages(x.PASSAGES),c={};
 NM.forEach((nm,i)=>{const [a,b]=nm.split(' › '),k=/Quant/.test(a)?'maths':/Reasoning/.test(a)?'reasoning':'ga',l=[];x.MOCKS.forEach((t,j)=>{if(SER[j]===i)for(const q of t)l.push(conv(q,{n:5,d:q.d,math:1}))});const u=dedupe(l.filter(Boolean));c[k]=(c[k]||0);put({id:id('n'+k[0]+'-',c[k]++),g:'np-'+k,t:b,...(k==='ga'?{sub:a.split('GK: ')[1]}:{}),m:Math.ceil(u.length*.9)},u,P)})}
{const x=all[7],SB=[['Prehistory','History'],['Making of the','Polity'],['Universe','Geography'],['Basic Concepts','Economics'],['Units','Physics'],['Matter and','Chemistry'],['Cell','Biology'],['Ecology','Environment'],['Space','Science & Technology']],N={};x.MOCKS.forEach((t,i)=>{const k=x.META[i].en.d;if(k.startsWith('★'))return;(N[k.replace(/ — Set \d+$/,'')]??=[]).push(...t.map(q=>conv(q,{n:7,d:q.tg})))});let sub;Object.entries(N).forEach(([k,l],i)=>{sub=SB.find(([p])=>k.startsWith(p))?.[1]||sub;const u=dedupe(l.filter(Boolean));put({id:id('gk-',i),g:'gk5',t:k,sub,m:Math.ceil(u.length*.6)},u)})}
{const x=all[8],s=fs.readFileSync(W+'/gz8.html','utf8'),SER=JSON.parse(s.match(/const SER = (\[[\d, ]+\])/)[1]),SU=JSON.parse(s.match(/const SUBJ = (\[[^\]]+\])/)[1]),N={};x.MOCKS.forEach((t,j)=>{for(const q of t){let c=q.en.c,b=SU[SER[j]];if(c==='Other Topics'||b==='General Science')c=b==='General Science'?'Mixed science':b+': other topics';(N[(b==='General Science'?'Mixed':b)+'|'+c]??=[]).push(conv(q,{n:8,d:q.d}))}});
 const O=['Physics','Chemistry','Biology','Mixed'];Object.entries(N).sort((a,b)=>O.indexOf(a[0].split('|')[0])-O.indexOf(b[0].split('|')[0])).forEach(([k,l],i)=>{const [sub,t]=k.split('|'),u=dedupe(l.filter(Boolean));put({id:id('gd-',i),g:'gd',t,sub,m:Math.ceil(u.length*.9)},u)})}
{const u=JSON.parse(fs.readFileSync(W+'/gz10.html','utf8').match(/id="data">([\s\S]*?)<\/script>/)[1]);Object.keys(u).sort((a,b)=>b-a).forEach(y=>put({id:'up-'+y,g:'upsc',t:`UPSC Prelims ${y} · GS Paper 1`,m:120},u[y].map((q,i)=>conv({a:q[5],en:{q:y==='2025'&&i>0&&i<4?q[0].slice(q[0].search(new RegExp(`(^|\\n)${i===1?2:i+1}\\. (With|In the|Consider)`))).replace(/^\n?\d\. /,''):q[0],o:q.slice(1,5),e:q[6]}},{n:10}))))}
/* typing */
{const P=J(6).PRE,G={'CGL Mains - The Hindu (25)':'CGL Mains practice','CGL PYQ - DEST (6)':'CGL previous papers','CHSL Mains - The Hindu (20)':'CHSL Mains practice','CHSL PYQ (8)':'CHSL previous papers'};
 const asc=s=>s.replace(/[‘’`´]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/…/g,'...').replace(/\s+/g,' ').trim();
 const l=P.map((p,i)=>({id:'f'+(i+1),s:G[p.g]||p.g,t:(G[p.g]||p.g)+' '+p.y.replace(/\D+/g,''),p:asc(p.t)}));fs.writeFileSync('jakassc/passages2.js','window.PASSAGES.push(...'+JSON.stringify(l,null,0).replace(/\},\{/g,'},\n{')+');\n');console.log('typing',l.length,'odd chars',[...new Set(l.map(x=>x.p).join('').replace(/[\x20-\x7e]/g,''))].join(' '))}
/* catalogue */
const C=JSON.parse(fs.readFileSync(D+'catalog.json')),mine=new Set(out.map(t=>t.g));C.tests=[...C.tests.filter(t=>!mine.has(t.g)),...out];fs.writeFileSync(D+'catalog.json',JSON.stringify(C));
const by={};for(const t of out){(by[t.g]??=[0,0]);by[t.g][0]++;by[t.g][1]+=t.n}console.log(by,log,C.tests.length,C.tests.reduce((a,t)=>a+t.n,0));
