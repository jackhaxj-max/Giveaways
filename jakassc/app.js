'use strict';
/* jakassc: static SSC / RRB practice site. Routes live in the hash, progress in localStorage. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store={get(k,d){try{return JSON.parse(localStorage.getItem('jk:'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('jk:'+k,JSON.stringify(v))}catch(e){toast('Browser storage is full, so progress was not saved.')}},del(k){try{localStorage.removeItem('jk:'+k)}catch(e){}}};
const IC={home:'M4 11 12 4l8 7v9h-5v-6H9v6H4z',ssc:'M4 20h16M6 20v-9M10 20v-9M14 20v-9M18 20v-9M3 11l9-6 9 6z',rail:'M7 4h10a2 2 0 0 1 2 2v8a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6a2 2 0 0 1 2-2zM5 11h14M9 14h.01M15 14h.01M8 17l-2 3M16 17l2 3M12 4v7',key:'M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M7 14h10',star:'M12 4l2.5 5.2 5.5.7-4 3.9 1 5.6-5-2.8-5 2.8 1-5.6-4-3.9 5.5-.7z',chart:'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6',search:'M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM16 16l4 4',sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4',moon:'M20 14A8 8 0 1 1 10 4a6.500 6.500 0 0 0 10 10z',eye:'M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',math:'M5 8h6M8 5v6M14 8h5M5 17l5-3M5 14l5 3M14 15h5M14 18h5',brain:'M9 5a3 3 0 0 0-3 3 3 3 0 0 0-1 5 3 3 0 0 0 3 5 2 2 0 0 0 4 0V6a2 2 0 0 0-3-1zM15 5a3 3 0 0 1 3 3 3 3 0 0 1 1 5 3 3 0 0 1-3 5 2 2 0 0 1-4 0',globe:'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM4 12h16M12 4c5 5 5 11 0 16M12 4c-5 5-5 11 0 16',book:'M12 7c-2-2-5-2-8-2v13c3 0 6 0 8 2 2-2 5-2 8-2V5c-3 0-6 0-8 2zM12 7v13',pc:'M4 5h16v11H4zM9 20h6M12 16v4',bolt:'M13 3 5 14h6l-1 7 8-11h-6z',repeat:'M5 11V9a3 3 0 0 1 3-3h11M16 3l3 3-3 3M19 13v2a3 3 0 0 1-3 3H5M8 21l-3-3 3-3',file:'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5',check:'M5 12l5 5 9-10',win:'M4 5h16v14H4zM4 9h16',full:'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',grid:'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z',clock:'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2',go:'M9 6l6 6-6 6'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const fmt=s=>{s=Math.max(0,Math.round(s));const h=s/3600|0,m=(s%3600)/60|0,x=s%60;return (h?h+':':'')+String(m).padStart(2,'0')+':'+String(x).padStart(2,'0')};
const N=n=>Number(n).toLocaleString('en-IN');
const r2=n=>(Math.round(n*100)/100).toString();
let toastT;function toast(m){$('.toast')?.remove();const d=document.createElement('div');d.className='toast';d.setAttribute('role','status');d.textContent=m;document.body.append(d);clearTimeout(toastT);toastT=setTimeout(()=>d.remove(),2600)}
function dialog(html,wide){const d=document.createElement('dialog');if(wide)d.className='wide';d.innerHTML=`<div class="in">${html}</div>`;document.body.append(d);d.addEventListener('close',()=>d.remove());d.addEventListener('click',e=>{const b=e.target.closest('[data-close]');if(b||e.target===d)d.close(b?.dataset.close||'')});d.showModal();return new Promise(r=>d.addEventListener('close',()=>r(d.returnValue)))}

/* ---------- display mode: light, dark, eye ---------- */
const MODES={light:['sun','Light'],dark:['moon','Dark'],eye:['eye','Eye protection']};
const mode=()=>document.documentElement.dataset.mode||'light';
const modeBtn=()=>`<button class="btn" data-act="mode" aria-label="Display mode: ${MODES[mode()][1]}. Tap to change" title="Light, dark, eye protection">${ic(MODES[mode()][0])}<span class="modet">${MODES[mode()][1]}</span></button>`;
function setMode(m){document.documentElement.dataset.mode=m;store.set('mode',m);$('meta[name=theme-color]').content=getComputedStyle(document.documentElement).getPropertyValue('--card').trim();$$('[data-act=mode]').forEach(b=>{b.outerHTML=modeBtn()})}
if(!MODES[mode()])document.documentElement.dataset.mode='light';

/* ---------- catalogue ---------- */
let TESTS=[],BY={},OLX=[];
const G={
 'm-maths':['Maths','ssc/mains/maths','math','SSC'],'m-reasoning':['Reasoning','ssc/mains/reasoning','brain','SSC'],'m-gs':['General Studies','ssc/mains/gs','globe','SSC'],'m-english':['English','ssc/mains/english','book','SSC'],'sc-topic':['Computer topic tests','ssc/mains/computer/topics','pc','SSC'],'sc-pyq':['Computer PYQs','ssc/mains/computer/pyqs','file','SSC'],'sc-mix':['Computer practice','ssc/mains/computer/practice','repeat','SSC'],
 'nc-topic':['Computer topic tests','rrb/computer/tests','pc','RRB'],'nc-rail':['Other railway computer papers','rrb/computer/railway','file','RRB'],'m-computer':['Computer from shift papers','rrb/computer/more','pc','RRB'],
 'blitz':['Blitz','ssc/blitz','bolt','SSC'],'rep-en':['Most repeated: English','ssc/repeated','repeat','SSC'],'rep-gs':['Most repeated: GS','ssc/repeated','repeat','SSC'],
 'grad-cbt1':['Graduate CBT 1','rrb/grad-cbt1','file','RRB'],'ug-cbt1-2026':['Undergraduate CBT 1, 2026','rrb/ug-cbt1-2026','file','RRB'],'ug-cbt1-2025':['Undergraduate CBT 1, 2025','rrb/ug-cbt1-2025','file','RRB'],'grad-cbt2':['Graduate CBT 2','rrb/cbt2','file','RRB'],'ug-cbt2':['Undergraduate CBT 2','rrb/cbt2','file','RRB'],
 'cgl1':['CGL 2026 Tier 1','ssc/cgl-2026','file','SSC'],'cpo1':['CPO 2026 Paper 1','ssc/cpo-2026','file','SSC'],'cw-maths':['Chapterwise Maths','ssc/chapters/maths','math','SSC'],'cw-reasoning':['Chapterwise Reasoning','ssc/chapters/reasoning','brain','SSC'],'cw-gs':['Chapterwise GS','ssc/chapters/gs','globe','SSC'],'cw-english':['Chapterwise English','ssc/chapters/english','book','SSC'],'vocab':['Vocabulary','ssc/vocab','book','SSC'],'upsc':['UPSC Prelims GS','ssc/upsc','globe','SSC'],
 'np-maths':['NTPC 2026 Maths','rrb/ntpc-2026/maths','math','RRB'],'np-reasoning':['NTPC 2026 Reasoning','rrb/ntpc-2026/reasoning','brain','RRB'],'np-ga':['NTPC 2026 General Awareness','rrb/ntpc-2026/ga','globe','RRB'],'gk5':['Railway GK','rrb/gk','globe','RRB'],'gd':['Group D Science','rrb/group-d','star','RRB'],'alp':['ALP 2026 CBT 1','rrb/alp-2026','file','RRB'],
 'ch-maths':['Chapterwise Maths','rrb/maths','math','RRB'],'ch-reasoning':['Chapterwise Reasoning','rrb/reasoning','brain','RRB'],'ch-ga':['Chapterwise General Awareness','rrb/ga','globe','RRB'],'prediction':['Prediction paper','rrb/prediction','star','RRB']};
const inG=(...g)=>TESTS.filter(t=>g.includes(t.g));
const sum=a=>a.reduce((n,t)=>n+t.n,0);
const isPaper=t=>/cbt|blitz|cgl1|cpo1|alp|upsc/.test(t.g);
const scheme=t=>t.mk?t.mk:t.g==='blitz'?[1,0]:t.g==='cpo1'?[1,.25]:t.g==='upsc'?[2,2/3]:/cbt|ch-|np-|m-comp|gk5|gd|alp|prediction/.test(t.g)?[1,1/3]:[2,.5];
const SET=25;
const setCount=t=>isPaper(t)||t.n<=30?0:Math.ceil(t.n/SET);
/* key: testId or testId~setNumber */
function part(key){const [id,s]=key.split('~');const t=BY[id];if(!t)return null;const k=+s||0;if(!k||k>setCount(t))return{key:id,t,from:0,n:t.n,mins:t.m,title:t.t,set:0};const from=(k-1)*SET,n=Math.min(SET,t.n-from);return{key:id+'~'+k,t,from,n,mins:Math.max(3,Math.ceil(t.m*n/t.n)),title:`${t.t} · Set ${k}`,set:k}}
const cache={};const getj=async u=>{const r=await fetch(u);if(!r.ok)throw Error('load');return r.json()};
/* t.p tests are stored 25 questions to a file, so a set needs one request. Pictures sit in q.im. */
const pics=(q,h)=>typeof h==='string'?h.replace(/<img data-i="(\d+)"/g,(_,i)=>`<img src="data:image/webp;base64,${q.im[i]}"`):h;
async function chunk(t,k){const u=`${t.id}/${k}`;if(cache[u])return cache[u];const d=await getj(`data/t/${u}.json`);
 for(const q of d.q)if(q.im){const f=x=>{x.s=pics(q,x.s);x.e=pics(q,x.e);x.o=x.o&&x.o.map(o=>pics(q,o))};f(q);if(q.h)f(q.h);delete q.im}
 return cache[u]=d}
async function load(p){const t=p.t,id=t.id;
 if(t.p){const a=Math.floor(p.from/SET),b=Math.ceil(Math.min(t.n,p.from+p.n)/SET),l=await Promise.all(Array.from({length:b-a},(_,i)=>chunk(t,a+i+1))),g=[],q=[];for(const d of l){const at=g.length;g.push(...(d.g||[]));q.push(...d.q.map(x=>x.g!=null?{...x,g:x.g+at}:x))}const o=p.from-a*SET;return{q:q.slice(o,o+p.n),g}}
 if(!cache[id])cache[id]=await getj(`data/t/${id}.json`);return{q:cache[id].q.slice(p.from,p.from+p.n),g:cache[id].g||[]}}
/* second language: q.h carries only the Hindi parts that differ */
const hin=()=>store.get('lang','en')==='hi';
const inL=q=>hin()&&q.h?{...q,s:q.h.s??q.s,o:q.h.o??q.o,e:q.h.e??q.e}:q;
const langBtn=()=>`<button class="btn sm" data-act="lang" aria-label="${hin()?'Show questions in English':'Show questions in Hindi'}">${hin()?'English':'<span lang="hi">हिन्दी</span>'}</button>`;
const hist=()=>store.get('hist',[]);
const best=key=>hist().filter(h=>h.key===key&&h.kind!=='practice').sort((a,b)=>b.score/b.max-a.score/a.max)[0];
const marks=n=>n===1/3?'1/3':n===2/3?'2/3':r2(n);

/* ---------- shell ---------- */
const NAV=[['','home','Home'],['ssc','ssc','SSC'],['rrb','rail','RRB'],['saved','star','Saved'],['progress','chart','Progress']];
function shell(body,active,title){
 document.body.className='';document.title=(title?title+' · ':'')+'jakassc';
 const nav=(extra)=>NAV.map(([h,i,l],k)=>`<a href="#/${h}" ${active===h?'aria-current="page"':''}>${ic(i)}${l}</a>${extra&&k===2?`<hr><a href="#/ssc/mains/typing" ${active==='typing'?'aria-current="page"':''}>${ic('key')}Typing</a><a href="#/ssc/blitz" ${active==='blitz'?'aria-current="page"':''}>${ic('bolt')}Blitz</a><hr>`:''}`).join('');
 app.innerHTML=`<a class="skip" href="#main" data-act="skip">Skip to content</a><header class="top"><a class="logo" href="#/" aria-label="jakassc home"><b>J</b><span>jakassc</span></a><div class="search">${ic('search')}<input type="search" id="find" placeholder="Search topics and papers" aria-label="Search topics and papers" autocomplete="off"><div class="hits" id="hits" hidden></div></div>${modeBtn()}</header>
 <div class="shell"><nav class="side" aria-label="Main">${nav(true)}</nav><main id="main" tabindex="-1">${body}</main></div><nav class="tabs" aria-label="Main">${nav(false)}</nav>`;
}
const crumb=a=>`<nav class="crumb" aria-label="Breadcrumb">${a.map(([l,h])=>h!=null?`<a href="#/${h}">${l}</a><span>/</span>`:`<span>${l}</span>`).join('')}</nav>`;
const pageHead=(cr,h,p)=>`<div>${crumb(cr)}<h1>${h}</h1>${p?`<p class="mute" style="margin-top:.4rem;max-width:68ch">${p}</p>`:''}</div>`;
function testRow(t,p=part(t.id)){
 const sc=setCount(t),b=best(p.key),live=store.get('att:'+p.key),href=sc&&!p.set?`#/topic/${t.id}`:`#/start/${p.key}`;
 return `<div class="row"><div><h3><a href="${isPaper(t)?href:'#/topic/'+t.id}">${esc(p.set?p.title:t.t)}</a></h3><div class="meta num"><span>${N(p.n)} questions</span><span>${p.mins} min</span>${t.hi?'<span>Hindi</span>':t.bi?'<span>English, Hindi</span>':''}${sc&&!p.set?`<span>${sc} sets</span>`:''}${b?`<span class="score">Best ${r2(b.score)}/${r2(b.max)}</span>`:''}</div></div><span class="rb">${isPaper(t)||(sc&&!p.set)?'':`<button class="btn sm lg" data-prac="${p.key}" aria-label="Practice ${esc(p.title)}">Practice</button>`}<a class="btn sm ${sc&&!p.set?'':'pri'}" href="${href}" aria-label="${(live?'Resume ':sc&&!p.set?'Open ':'Start ')+esc(p.title)}">${live?'Resume':sc&&!p.set?'Open':'Start'}</a></span></div>`}
const rows=a=>a.length?`<div class="rows">${a.map(t=>testRow(t)).join('')}</div>`:'<div class="rows empty">Nothing matches this filter.</div>';
const tile=(h,i,t,s,c='')=>`<a class="tile ${c}" href="#/${h}">${ic(i)}<h3>${t}</h3><span class="mute small num">${s}</span></a>`;

/* ---------- pages ---------- */
const dayKey=(d=new Date())=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
function dayPicks(){const n=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);const pick=(g,k)=>{const a=inG(g).filter(t=>t.n>=15),t=a[(n*k)%a.length],s=setCount(t);return part(s?t.id+'~'+(1+n%s):t.id)};return [pick('m-maths',5),pick('m-reasoning',7),pick('m-gs',11),pick('m-english',4)]}
function home(){
 const dp=dayPicks(),today=hist().filter(h=>dayKey(new Date(h.at))===dayKey()),did=k=>today.some(h=>h.key===k);
 const live=Object.keys(localStorage).filter(k=>k.startsWith('jk:att:')).map(k=>[k.slice(7),store.get(k.slice(3))]).filter(([k,a])=>a&&part(k)).sort((a,b)=>b[1].at-a[1].at)[0];
 const ty=today.filter(h=>h.kind==='typing').reduce((n,h)=>n+h.used,0)>=600;
 const tg=[[`Daily Maths set`,dp[0].key,did(dp[0].key)],[`Daily GS set`,dp[2].key,did(dp[2].key)],['10 minutes of typing',null,ty]];
 const latest=inG('ug-cbt1-2026')[0],bz=inG('blitz').find(t=>!best(t.id))||inG('blitz')[0];
 shell(`<section class="intro"><div><h1>SSC and Railway practice, sorted by exam and subject</h1><p class="mute">Pick a level, open a subject and start a timed test in the exam screen.</p><div class="facts num"><span><b>${N(sum(TESTS.filter(t=>!/^sc-(pyq|mix)/.test(t.g))))}</b> questions</span><span><b>${N(TESTS.filter(t=>/cbt|cgl1|cpo1|alp/.test(t.g)).length)}</b> shift papers</span><span><b>${PASSAGES.length}</b> typing passages</span></div>
 ${live?`<div style="margin-top:.4rem"><a class="btn go" href="#/start/${live[0]}">Resume ${esc(part(live[0]).title)}</a></div>`:''}</div>
 <div class="panel pad target"><div class="head" style="margin:0"><h2>Today's target</h2><span class="mute num">${tg.filter(x=>x[2]).length}/3 done</span></div><ul>${tg.map(([l,k,d])=>`<li><span class="tick ${d?'on':''}">${d?ic('check'):''}</span><a href="#/${k?'start/'+k:'ssc/mains/typing'}" style="flex:1;font-weight:600">${l}</a><span class="mute small">${d?'Done':'Start'}</span></li>`).join('')}</ul></div></section>
 <section class="two" aria-label="Exam levels"><div class="level"><a class="big" href="#/ssc">${ic('ssc')}<div><h2>SSC</h2><span class="mute">CGL, CHSL, MTS, CPO</span></div></a><div class="links"><a href="#/ssc/mains">Mains <span>Maths, Reasoning, GS, English, Computer, Typing</span></a><a href="#/ssc/blitz">Blitz <span>${inG('blitz').length} maths speed tests</span></a><a href="#/ssc/cgl-2026">CGL 2026 Tier 1 <span>${inG('cgl1').length} shifts</span></a><a href="#/ssc/chapters">Chapterwise <span>${N(sum(inG(...CW)))} questions</span></a></div></div>
 <div class="level rail"><a class="big" href="#/rrb">${ic('rail')}<div><h2>RRB</h2><span class="mute">NTPC, Group D, ALP</span></div></a><div class="links"><a href="#/rrb/grad-cbt1">Graduate CBT 1 <span>${inG('grad-cbt1').length} shifts</span></a><a href="#/rrb/ug-cbt1-2026">Undergraduate CBT 1 <span>${inG('ug-cbt1-2026','ug-cbt1-2025').length} shifts</span></a><a href="#/rrb">NTPC chapterwise <span>${N(sum(inG('np-maths','np-reasoning','np-ga')))} questions</span></a><a href="#/rrb/group-d">Group D <span>${N(sum(inG('gd')))} science questions</span></a></div></div></section>
 <section><div class="head"><h2>Daily quiz</h2><span class="mute small">New sets every day</span></div><div class="rows">${dp.map(p=>testRow(p.t,p)).join('')}</div></section>
 <section><div class="head"><h2>Subjects</h2><a href="#/ssc/mains">All Mains</a></div><div class="tiles">${mainsTiles()}</div></section>
 <section><div class="head"><h2>Full papers to try next</h2><a href="#/ssc/cgl-2026">All CGL papers</a></div>${rows([inG('cgl1').at(-1),latest,inG('grad-cbt1')[0],inG('alp').at(-1),bz])}</section>`,'','')}
const CW=['cw-maths','cw-reasoning','cw-gs','cw-english'];
const gt=(g,l,u,c)=>tile(G[g][1],G[g][2],l,`${N(inG(g).length)} ${u}, ${N(sum(inG(g)))} Q`,c);
const cwTiles=()=>CW.map(g=>gt(g,G[g][0].replace('Chapterwise ',''),'chapters')).join('')+gt('vocab','Vocabulary','topics');
const ssPapers=()=>gt('cgl1','CGL 2026 Tier 1','shifts')+gt('cpo1','CPO 2026 Paper 1','shifts');
const mainsTiles=()=>['m-maths','m-reasoning','m-gs','m-english'].map(g=>tile(G[g][1],G[g][2],G[g][0],`${inG(g).length} topics, ${N(sum(inG(g)))} Q`)).join('')+tile('ssc/mains/computer','pc','Computer',`One-liners, tests, PYQs, ${N(sum(inG('sc-topic')))} Q`)+tile('ssc/mains/typing','key','Typing',`${PASSAGES.length} passages, timed`);
function ssc(){shell(`${pageHead([['Home',''],['SSC']],'SSC')}
 <section><div class="head"><h2>Mains</h2><a href="#/ssc/mains">Open Mains</a></div><div class="tiles">${mainsTiles()}</div></section>
 <section><div class="head"><h2>Full papers</h2></div><div class="tiles">${ssPapers()}</div></section>
 <section><div class="head"><h2>Chapterwise previous questions</h2><a href="#/ssc/chapters">Open chapters</a></div><div class="tiles">${cwTiles()}</div></section>
 <section><div class="head"><h2>Blitz</h2><a href="#/ssc/blitz">All ${inG('blitz').length} tests</a></div>${rows(inG('blitz').slice(0,4))}</section>
 <section><div class="head"><h2>Most repeated</h2><a href="#/ssc/repeated">See all</a></div><div class="tiles">${inG('rep-en','rep-gs').sort((a,b)=>b.n-a.n).slice(0,6).map(t=>tile('topic/'+t.id,'repeat',t.t,N(t.n)+' Q')).join('')}</div></section>
 <section><div class="head"><h2>Extra GS</h2></div><div class="tiles">${gt('upsc','UPSC Prelims GS','papers')}</div></section>`,'ssc','SSC')}
function chapters(){shell(`${pageHead([['Home',''],['SSC','ssc'],['Chapterwise']],'SSC chapterwise questions','Previous questions from CGL, CHSL, MTS, CPO, Steno and other exams, sorted by chapter. Each question shows where it was asked.')}<div class="tiles">${cwTiles()}</div>`,'ssc','SSC chapterwise')}
function mains(){shell(`${pageHead([['Home',''],['SSC','ssc'],['Mains']],'SSC Mains','Choose a subject. Longer topics are split into sets of 25, and you can still take the whole topic at once.')}<div class="tiles">${mainsTiles()}</div>`,'ssc','SSC Mains')}
/* ---------- computer ---------- */
const CS=[['SSC','ssc'],['Mains','ssc/mains'],['Computer','ssc/mains/computer']],CR=[['RRB','rrb'],['Computer','rrb/computer']];
const olN=()=>OLX.reduce((a,x)=>a+x.n,0);
function compSSC(){shell(`${pageHead([['Home',''],...CS.slice(0,2),['Computer']],'SSC Computer','Topic tests and PYQs use SSC questions only. Every question has an explanation after the test.')}
 <div class="tiles four">${tile('ssc/mains/computer/one-liners','book','One-liners',`${OLX.length} topics, ${N(olN())} lines to revise`)}${tile(G['sc-topic'][1],'pc','Topic tests',`${inG('sc-topic').length} topics, ${N(sum(inG('sc-topic')))} Q`)}${tile(G['sc-pyq'][1],'file','PYQs by exam','CGL, CHSL, Delhi Police and others')}${tile(G['sc-mix'][1],'repeat','CGL practice',`${inG('sc-mix').length} mixed sets, 15 min each`)}</div>
 <section><div class="head"><h2>CGL papers</h2><a href="#/ssc/mains/computer/pyqs">All exams</a></div>${rows(inG('sc-pyq').filter(t=>t.sub==='CGL'))}</section>`,'ssc','SSC Computer')}
function compRRB(){shell(`${pageHead([['Home',''],...CR.slice(0,1),['Computer']],'NTPC Computer','Computer questions from NTPC shift papers, sorted by topic. Each one has an explanation after the test.')}
 <div class="tiles four">${tile(G['nc-topic'][1],'pc','Tests',`${inG('nc-topic').length} topics, ${N(sum(inG('nc-topic')))} Q`,'rail-t')}${tile('rrb/computer/one-liners','book','One-liners',`${OLX.length} topics, ${N(olN())} lines to revise`,'rail-t')}${tile(G['nc-rail'][1],'file','Other railway exams',`Technician, ALP, Group D, ${N(sum(inG('nc-rail')))} Q`,'rail-t')}${tile(G['m-computer'][1],'repeat','More NTPC sets',`${N(sum(ncMore()))} Q, some repeat`,'rail-t')}</div>
 <section><div class="head"><h2>Topic tests</h2><a href="#/rrb/computer/tests">Open tests</a></div>${rows(inG('nc-topic'))}</section>`,'rrb','NTPC Computer')}
const ncMore=()=>[...inG('m-computer'),...TESTS.filter(t=>t.g==='np-ga'&&t.sub==='Computer')];
function compMore(){shell(`${pageHead([['Home',''],...CR,['More NTPC sets']],'More NTPC computer sets','Two earlier collections. Many of these questions also appear in the topic tests.')}<section><h2 style="margin-bottom:.7rem">From the 2025 and 2026 shift papers</h2>${rows(inG('m-computer'))}</section><section><h2 style="margin-bottom:.7rem">NTPC 2026 chapters, English and Hindi</h2>${rows(ncMore().filter(t=>t.g==='np-ga'))}</section>`,'rrb','More NTPC computer sets')}
function olHome(rail){const b=rail?'rrb/computer/one-liners':'ssc/mains/computer/one-liners';
 shell(`${pageHead([['Home',''],...(rail?CR:CS),['One-liners']],'Computer one-liners','Read the clue, say the answer, then tap to check. These are for revision and are not scored.')}<div class="tiles">${OLX.map(x=>tile(b+'/'+x.id,/^c/.test(x.id)?'pc':x.id==='shortcuts'?'key':'book',x.t,`${N(x.n)} lines`,rail?'rail-t':'')).join('')}</div>`,rail?'rrb':'ssc','Computer one-liners')}
const OLP=50;
async function oneLiners(id,rail){const x=OLX.find(x=>x.id===id);if(!x)return lost();const here=location.hash;let secs;
 try{secs=cache['one/'+id]||=await getj(`data/one/${id}.json`)}catch(e){return shell('<div class="empty"><h1>These one-liners did not load</h1><p>Check your connection, then reload the page.</p></div>',rail?'rrb':'ssc','One-liners')}
 if(location.hash!==here)return;
 const at=store.get('ol:'+id,{s:0,p:0});let s=Math.min(at.s,secs.length-1),p=at.p,all=false,find='';
 const b=rail?'rrb/computer/one-liners':'ssc/mains/computer/one-liners';
 shell(`${pageHead([['Home',''],...(rail?CR:CS),['One-liners',b],[x.t]],x.t,`${N(x.n)} one-liners. Tap a line to see its answer.`)}
 ${secs.length>1?`<div class="chips" role="group" aria-label="Choose a part">${secs.map((c,i)=>`<button class="chip" data-os="${i}" aria-pressed="${i===s}">${c.t} <span class="num">${N(c.l.length)}</span></button>`).join('')}</div>`:''}
 <div class="olbar"><input type="search" id="olq" placeholder="Search in this topic" aria-label="Search in this topic" autocomplete="off"><button class="btn" data-oa aria-pressed="false">Show all answers</button></div><div id="ol"></div>`,rail?'rrb':'ssc',x.t+' one-liners');
 const plain=t=>String(t||'').replace(/<[^>]+>/g,'').toLowerCase();
 const draw=()=>{const w=plain(find).split(/\s+/).filter(Boolean),l=find?secs.flatMap(c=>c.l).filter(a=>{const t=plain(a.join(' '));return w.every(v=>t.includes(v))}):secs[s].l,n=Math.max(1,Math.ceil(l.length/OLP));p=Math.min(p,n-1);if(!find)store.set('ol:'+id,{s,p});
  const nav=n>1?`<div class="olnav"><button class="btn sm" data-op="-1" ${p?'':'disabled'}>Previous</button><span class="num mute">Page ${p+1} of ${n}</span><button class="btn sm" data-op="1" ${p<n-1?'':'disabled'}>Next</button></div>`:'';
  $('#ol').innerHTML=l.length?`<ol class="ol" start="${p*OLP+1}">${l.slice(p*OLP,p*OLP+OLP).map(([q,a],i)=>`<li>${a?`<button data-ol aria-expanded="${all}"><span class="num n">${p*OLP+i+1}</span><span>${q}</span><b class="a" ${all?'':'hidden'}>${a}</b></button>`:`<div><span class="num n">${p*OLP+i+1}</span><span>${q}</span></div>`}</li>`).join('')}</ol>${nav}`:'<div class="rows empty">No line matches this search.</div>'};draw();
 $('#olq').oninput=e=>{find=e.target.value.trim();p=0;$$('[data-os]').forEach(c=>c.setAttribute('aria-pressed',!find&&+c.dataset.os===s));draw()};
 $('main').onclick=e=>{const t=e.target.closest('button');if(!t)return;
  if('ol' in t.dataset){const o=t.getAttribute('aria-expanded')!=='true';t.setAttribute('aria-expanded',o);$('.a',t).hidden=!o}
  else if('oa' in t.dataset){all=!all;t.setAttribute('aria-pressed',all);t.textContent=all?'Hide all answers':'Show all answers';draw()}
  else if(t.dataset.os){s=+t.dataset.os;p=0;find='';$('#olq').value='';$$('[data-os]').forEach(c=>c.setAttribute('aria-pressed',+c.dataset.os===s));draw()}
  else if(t.dataset.op){p+=+t.dataset.op;draw();$('.olbar').scrollIntoView({block:'start'});$('main').focus({preventScroll:true})}}}
function subject(g,cr,active,note){
 const all=inG(...[].concat(g)),subs=[...new Set(all.map(t=>t.sub).filter(Boolean))];
 const title=cr[cr.length-1][0];let f='';
 const draw=()=>{const a=f?all.filter(t=>t.sub===f):all;$('#list').innerHTML=f||!subs.length?rows(a):subs.map(s=>`<section style="margin-bottom:1.6rem"><h2 style="margin-bottom:.7rem">${s}</h2>${rows(all.filter(t=>t.sub===s))}</section>`).join('')};
 shell(`${pageHead([['Home',''],...cr],title,note||`${all.length} topics, ${N(sum(all))} questions.`)}${subs.length?`<div class="chips" role="group" aria-label="Filter by subject"><button class="chip" aria-pressed="true" data-f="">All</button>${subs.map(s=>`<button class="chip" aria-pressed="false" data-f="${esc(s)}">${s}</button>`).join('')}</div>`:''}<div id="list"></div>`,active,title);draw();
 $('main').onclick=e=>{const c=e.target.closest('[data-f]');if(!c)return;f=c.dataset.f;$$('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x===c));draw()}}
function repeated(){shell(`${pageHead([['Home',''],['SSC','ssc'],['Most repeated']],'Most repeated questions','Questions that came back across CGL, CHSL, CPO, MTS and Steno shifts. Each one lists where it was asked.')}<section><h2 style="margin-bottom:.7rem">English</h2>${rows(inG('rep-en'))}</section><section><h2 style="margin-bottom:.7rem">General Studies</h2>${rows(inG('rep-gs'))}</section>`,'ssc','Most repeated')}
function rrb(){shell(`${pageHead([['Home',''],['RRB']],'RRB','Shift papers with answer keys, then chapterwise questions for NTPC and Group D.')}
 <section><div class="head"><h2>Full papers</h2></div><div class="tiles">${[['grad-cbt1','Graduate CBT 1'],['ug-cbt1-2026','UG CBT 1, 2026'],['ug-cbt1-2025','UG CBT 1, 2025']].map(([g,l])=>tile(G[g][1],'file',l,`${inG(g).length} shifts, ${N(sum(inG(g)))} Q`,'rail-t')).join('')}${gt('alp','ALP 2026 CBT 1','shifts','rail-t')}${tile('rrb/cbt2','file','CBT 2',`${inG('grad-cbt2','ug-cbt2').length} papers, 120 Q each`,'rail-t')}${tile('topic/pred-1','star','Prediction paper',`${BY['pred-1'].n} Q with solutions`,'rail-t')}</div></section>
 <section><div class="head"><h2>NTPC chapterwise</h2></div><div class="tiles">${gt('np-maths','Maths','chapters','rail-t')}${gt('np-reasoning','Reasoning','chapters','rail-t')}${gt('np-ga','General Awareness','chapters','rail-t')}${tile('rrb/computer','pc','Computer',`${N(sum(inG('nc-topic')))} Q, tests and one-liners`,'rail-t')}</div></section>
 <section><div class="head"><h2>Group D and Railway GK</h2></div><div class="tiles">${gt('gd','Group D Science','chapters','rail-t')}${gt('gk5','Railway GK','chapters','rail-t')}</div></section>
 <section><div class="head"><h2>More NTPC chapters</h2></div><div class="tiles">${['ch-maths','ch-reasoning','ch-ga'].map(g=>tile(G[g][1],G[g][2],G[g][0].replace('Chapterwise ',''),`${inG(g).length} chapters, ${N(sum(inG(g)))} Q${g==='ch-maths'?'':', Hindi'}`,'rail-t')).join('')}</div></section>
 <section><div class="head"><h2>Latest shifts</h2><a href="#/rrb/ug-cbt1-2026">All shifts</a></div>${rows([...inG('ug-cbt1-2026').slice(0,3),...inG('grad-cbt1').slice(0,3)])}</section>`,'rrb','RRB')}
function topic(id){const t=BY[id];if(!t)return lost();const g=G[t.g],n=setCount(t);
 const cr=g[3]==='SSC'?[['SSC','ssc'],...(/^sc-/.test(t.g)?CS.slice(1):t.g[1]==='-'?[['Mains','ssc/mains']]:/^cw-/.test(t.g)?[['Chapterwise','ssc/chapters']]:[])]:/^nc-|m-comp/.test(t.g)?[...CR]:[['RRB','rrb']];if(t.id!=='pred-1')cr.push([/^(sc|nc)-|m-comp/.test(t.g)?({'sc-topic':'Topic tests','sc-pyq':'PYQs','sc-mix':'CGL practice','nc-topic':'Tests','nc-rail':'Other railway exams','m-computer':'More NTPC sets'})[t.g]:g[0],g[1]]);
 const card=p=>{const b=best(p.key),l=store.get('att:'+p.key);return `<div class="panel setc"><div><h3>${p.set?'Set '+p.set:'Full topic'}</h3><div class="meta num"><span>Q ${p.from+1} to ${p.from+p.n}</span><span>${p.mins} min</span>${b?`<span class="score">Best ${r2(b.score)}/${r2(b.max)}</span>`:''}</div></div><div class="btns"><a class="btn sm pri" href="#/start/${p.key}">${l?'Resume':'Start test'}</a><button class="btn sm" data-prac="${p.key}">Practice</button></div></div>`};
 shell(`${pageHead([['Home',''],...cr,[esc(t.t)]],esc(t.t),`${N(t.n)} questions. A test is timed; practice shows the answer as soon as you choose.`)}${t.tip?`<div class="tip"><p>${esc(t.tip)}</p>${t.te?`<p class="mute" lang="te-Latn">${esc(t.te)}</p>`:''}</div>`:''}<div class="setgrid">${n?Array.from({length:n},(_,i)=>card(part(id+'~'+(i+1)))).join(''):''}${n&&t.n>300?'':card(part(id))}</div>`,g[3].toLowerCase(),t.t)}
const lost=()=>shell(`<div class="empty"><h1>This page does not exist</h1><p style="margin:1rem">The link may be old. Every test is listed under SSC or RRB.</p><a class="btn pri" href="#/">Go home</a></div>`,'x','Not found');

/* ---------- question markup ---------- */
let bimg='';
/* Blitz figures: local copy first, original host if the copy is missing */
document.addEventListener('error',e=>{const i=e.target;if(i.tagName==='IMG'&&i.dataset.b&&!i.dataset.tried){i.dataset.tried=1;i.referrerPolicy='no-referrer';i.src=bimg+i.dataset.b}else if(i.tagName==='IMG'&&i.dataset.b){const s=document.createElement('span');s.className='tag no';s.textContent='Image unavailable';i.replaceWith(s)}},true);
const rt=h=>String(h||'').replace(/<img data-b="([^"]+)"/g,'<img src="img/blitz/$1" data-b="$1"');
const L='ABCDE';
const optText=(q,j)=>q.o[j]?rt(q.o[j]):`<span class="mute">Option ${L[j]} is shown in the image above</span>`;
function explain(q){const p=[];if(q.x)p.push('<p><span class="tag">Not scored</span> The printed answer to this question is disputed.</p>');if(q.note)p.push(`<p><b>Correction:</b> ${q.note}</p>`);if(q.e)p.push(`<div class="rt">${rt(q.e)}</div>`);if(q.te)p.push(`<p class="mute" lang="te-Latn">${q.te}</p>`);if(q.pl?.length)p.push(`<details><summary>Printed solution</summary><div class="rt">${q.pl.map(s=>`<img src="img/${s}" alt="Printed solution page" loading="lazy">`).join('')}</div></details>`);if(q.r)p.push(`<p class="small">${q.r.map(([a,u])=>/^https?:/.test(u)?`<a href="${esc(u)}" target="_blank" rel="noopener" style="text-decoration:underline">${esc(a)}</a>`:esc(a)).join(', ')}</p>`);if(q.d)p.push(`<p class="small mute">Asked: ${q.d}</p>`);return p.join('')||'<p class="mute">No worked solution came with this question.</p>'}

/* ---------- fullscreen ---------- */
const fsOn=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
const fsCan=()=>!!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen);
async function fsEnter(){const e=document.documentElement;try{await (e.requestFullscreen?e.requestFullscreen({navigationUI:'hide'}):e.webkitRequestFullscreen?.())}catch(x){}}
async function fsExit(){try{if(fsOn())await (document.exitFullscreen?document.exitFullscreen():document.webkitExitFullscreen())}catch(x){}}
const fsBtn=()=>fsCan()?`<button class="btn sm" data-act="fs">${ic(fsOn()?'win':'full')}<span>${fsOn()?'Windowed<span class="lg"> mode</span>':'Full screen'}</span></button>`:'';
for(const ev of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(ev,()=>$$('[data-act=fs]').forEach(b=>b.outerHTML=fsBtn()));

/* ---------- exam ---------- */
const me=()=>store.get('name','')||'Candidate';
let qz=store.get('qz',1);document.documentElement.style.setProperty('--qz',qz);
const sizer=()=>`<div class="seg" role="group" aria-label="Text size">${[['1.3','A+','Large text'],['1.12','A','Medium text'],['1','A-','Normal text']].map(([v,l,a])=>`<button data-qz="${v}" aria-label="${a}" aria-pressed="${qz==v}">${l}</button>`).join('')}</div>`;
const exHead=(title,sub,clock)=>`<header class="exh"><div class="logo"><b>J</b></div><div class="ttl"><h1>${esc(title)}</h1><div class="mute small sub">${esc(sub)}</div></div>${clock}${sizer()}${fsBtn()}${modeBtn()}<div class="who"><i>${esc(me()[0].toUpperCase())}</i><span>${esc(me())}</span></div></header>`;
let X=null;/* running exam */
const LEG=[['v','You have not visited the question yet.'],['n','You have not answered the question.'],['a','You have answered the question.'],['m','You have marked the question for review without answering.'],['ma','Answered and marked for review. It will be counted.']];
async function start(key){
 const p=part(key);if(!p)return lost();const [pl,mi]=scheme(p.t),old=store.get('att:'+p.key);
 let d;try{d=await load(p)}catch(e){return fail()}
 const secs=sections(d.q,p);document.title=p.title+' · jakassc';document.body.className='exam';
 app.innerHTML=`<div class="ex">${exHead(p.title,G[p.t.g][3]+' · '+G[p.t.g][0],`<div class="clock"><small>Time</small>${fmt(p.mins*60)}</div>`)}<div></div><div class="ins"><div class="panel"><div><h2 style="font-size:1.4rem">Instructions</h2><p class="mute">Read these once, then begin.</p></div>
 <table><thead><tr><th>Section</th><th>Questions</th><th>Marks</th><th>Correct</th><th>Wrong</th></tr></thead><tbody class="num">${secs.map(s=>`<tr><td>${esc(s.name)}</td><td>${s.n}</td><td>${s.n*pl}</td><td>+${pl}</td><td>${mi?'-'+marks(mi):'0'}</td></tr>`).join('')}</tbody></table>
 <ol><li>You have ${p.mins} minutes for ${p.n} questions. The test submits itself when time ends.</li><li>Save &amp; Next stores your answer and moves on. Clear Response removes it.</li><li>Use the number panel to jump to any question, and the section tabs to change section.</li><li>The test opens in full screen. Use Windowed mode at the top if you want your window back.</li></ol>
 <div class="leg">${LEG.map(([c,t],i)=>`<div><span class="sq ${c}">${i+1}</span><span>${t}</span></div>`).join('')}</div>
 <label class="field">Your name on the exam screen<input id="nm" maxlength="30" value="${esc(store.get('name',''))}" placeholder="Candidate" autocomplete="name"></label>
 <label class="ck"><input type="checkbox" id="strict" ${store.get('strict',true)?'checked':''}><span><b>Real exam rule.</b> Submit stays locked until the last 5 minutes. Untick to submit whenever you want.</span></label>
 <label class="ck"><input type="checkbox" id="agree" ${old?'checked':''}><span>I have read and understood the instructions.</span></label></div></div>
 <footer class="exf"><a class="btn" href="${backTo(p)}">Back</a><span class="sp"></span>${old?`<button class="btn" id="fresh">Start again</button><button class="btn go" id="go">Resume, ${fmt(old.left)} left</button>`:`<button class="btn go" id="go" disabled>I am ready to begin</button>`}</footer></div>`;
 $('#agree').onchange=e=>{$('#go').disabled=!e.target.checked};
 const begin=o=>{store.set('name',$('#nm').value.trim());store.set('strict',$('#strict').checked);fsEnter();run(p,d,o,'test')};
 $('#go').onclick=()=>begin(old);if(old)$('#fresh').onclick=()=>begin(null)}
const backTo=p=>setCount(p.t)?'#/topic/'+p.t.id:'#/'+G[p.t.g][1];
function sections(q,p){const s=[];q.forEach((x,i)=>{if(x.sec||!s.length)s.push({name:x.sec||(p.set||!isPaper(p.t)?p.t.t:'All questions'),from:i,n:0});s[s.length-1].n++});return s}
const fail=()=>{shell(`<div class="empty"><h1>This test did not load</h1><p style="margin:1rem">Check your connection and try again.</p><button class="btn pri" onclick="location.reload()">Reload</button></div>`,'x','Error')};
function run(p,d,old,kind,only){
 stop();const n=d.q.length;
 X={p,d,kind,only,secs:sections(d.q,p),ans:old?.ans||Array(n).fill(-1),mark:old?.mark||Array(n).fill(0),seen:old?.seen||Array(n).fill(0),t:old?.t||Array(n).fill(0),cur:old?.cur||0,total:p.mins*60,strict:kind==='test'&&store.get('strict',true)};
 X.sel=X.ans.slice();X.left=old?.left??X.total;X.last=Date.now();X.seen[X.cur]=1;
 document.body.className='exam';drawExam();X.iv=setInterval(tick,250);history.replaceState(null,'','#/start/'+p.key)}
function stop(){if(X){clearInterval(X.iv);X=null}}
function saveAtt(){if(X&&X.kind==='test')store.set('att:'+X.p.key,{ans:X.ans,mark:X.mark,seen:X.seen,t:X.t.map(v=>Math.round(v)),cur:X.cur,left:Math.round(X.left),at:Date.now()})}
function tick(){if(!X)return;const now=Date.now(),dt=(now-X.last)/1000;X.last=now;X.t[X.cur]+=dt;
 if(X.kind==='practice'){X.used=(X.used||0)+dt;$('#clk').textContent=fmt(X.used);return}
 X.left-=dt;const c=$('#clk');if(c)c.textContent=fmt(X.left);$('.clock')?.classList.toggle('low',X.left<=300);
 const s=$('#submit');if(s){const lock=X.strict&&X.left>300;if(s.disabled!==lock){s.disabled=lock;$('#subnote').textContent=lock?'Opens in the last 5 minutes':''}}
 if(!X.sv||now-X.sv>4000){X.sv=now;saveAtt()}
 if(X.left<=0){toast('Time is up. Your test was submitted.');finish()}}
const st=i=>X.kind==='practice'?(X.ans[i]<0?'v':X.ans[i]===X.d.q[i].a?'a':'n'):X.mark[i]?(X.ans[i]>=0?'ma':'m'):X.ans[i]>=0?'a':X.seen[i]?'n':'v';
const secOf=i=>X.secs.findLast(s=>s.from<=i);
function drawExam(){const p=X.p,prac=X.kind==='practice';
 app.innerHTML=`<div class="ex">${exHead(p.title,G[p.t.g][3]+' · '+G[p.t.g][0],`<div class="clock"><small>${prac?'Time spent':'Time left'}</small><span id="clk" role="timer">${fmt(prac?0:X.left)}</span></div>`)}
 <div class="exs" id="secs"></div><div class="exb"><section class="qc" id="qc" aria-label="Question"></section><aside class="pal" id="pal" aria-label="Question panel"><div class="sum" id="sum"></div><div class="grid5" id="grid"></div><div class="foot">${prac?'<button class="btn pri" data-x="end">Finish practice</button>':`<button class="btn go" id="submit" data-x="submit" ${X.strict&&X.left>300?'disabled':''}>Submit exam</button><span class="small mute" id="subnote">${X.strict&&X.left>300?'Opens in the last 5 minutes':''}</span>`}<button class="btn sm palbtn" data-x="pal">Close panel</button></div></aside></div>
 <footer class="exf"><button class="btn" data-x="prev">Previous</button><button class="btn" data-x="clear"><span>Clear<span class="lg"> Response</span></span></button>${prac?'':'<button class="btn" data-x="mark"><span>Mark<span class="lg"> for Review</span> &amp; Next</span></button>'}<span class="sp"></span><button class="btn go" data-x="next">${prac?'Next':'Save &amp; Next'}</button></footer></div>`;
 drawQ()}
function drawQ(){const i=X.cur,q=inL(X.d.q[i]),prac=X.kind==='practice',[pl,mi]=scheme(X.p.t),sec=secOf(i),done=prac&&X.ans[i]>=0;
 $('#qc').innerHTML=`<div class="qh"><span class="num" style="white-space:nowrap"><span class="lg">Question </span>${i+1} of ${X.d.q.length}</span><span style="display:flex;gap:.6rem;align-items:center"><span class="mk">+${pl}${mi?` / -${marks(mi)}`:' / 0'}</span>${X.d.q.some(q=>q.h)?langBtn():''}${starBtn(X.p.t.id,X.p.from+i)}<button class="btn sm palbtn" data-x="pal">${ic('grid')}Panel</button></span></div><div class="qb">${q.g!=null&&X.d.g[q.g]?`<div class="stem scr rt" tabindex="0" aria-label="Passage">${rt(X.d.g[q.g])}</div>`:''}<div class="stem rt">${rt(q.s)}</div><div class="opts" role="radiogroup" aria-label="Options">${q.o.map((_,j)=>{const on=X.sel[i]===j;return `<button class="opt ${done?(j===q.a?'ok':on?'no':''):''}" role="radio" aria-checked="${on}" data-o="${j}" ${done?'disabled':''}><span class="r"></span><b>(${L[j]})</b><span class="rt">${optText(q,j)}</span></button>`}).join('')}</div>${done?`<div class="expl"><p><b>${X.ans[i]===q.a?'Correct.':'Not correct.'}</b> Answer: ${L[q.a]}</p>${explain(q)}</div>`:''}</div>`;
 $('#qc').scrollTop=0;
 $('#secs').innerHTML=X.secs.map(s=>`<button class="sec num" data-s="${s.from}" aria-pressed="${s===sec}">${esc(s.name)} (${X.ans.slice(s.from,s.from+s.n).filter(v=>v>=0).length}/${s.n})</button>`).join('')+`<span class="sp"></span><button class="lk" data-x="ins">Instructions</button><button class="lk" data-x="paper">Question Paper View</button><button class="lk" data-x="exit">Save &amp; exit</button>`;
 pal()}
function pal(){const s=secOf(X.cur),c={a:0,n:0,m:0,ma:0,v:0};for(let i=s.from;i<s.from+s.n;i++)c[st(i)]++;
 $('#sum').innerHTML=(X.kind==='practice'?[['a','Correct'],['n','Wrong'],['v','Not answered']]:[['a','Answered'],['n','Not answered'],['m','Marked'],['v','Not visited'],['ma','Answered and marked','wide']]).map(([k,l,w])=>`<span class="${w||''}"><i class="sq ${k}" style="font-style:normal">${c[k]}</i>${l}</span>`).join('');
 $('#grid').innerHTML=Array.from({length:s.n},(_,k)=>{const i=s.from+k,z=st(i);return `<button class="sq ${z}" data-q="${i}" ${i===X.cur?'aria-current="true"':''} aria-label="Question ${i+1}, ${(X.kind==='practice'?{a:'correct',n:'wrong',v:'not answered'}:{a:'answered',n:'not answered',m:'marked',ma:'answered and marked',v:'not visited'})[z]}">${i+1}</button>`}).join('')}
function goQ(i){tick();if(!X)return;X.sel=X.ans.slice();X.cur=Math.max(0,Math.min(X.d.q.length-1,i));X.seen[X.cur]=1;saveAtt();$('#pal').classList.remove('open');drawQ();$('#grid [aria-current]')?.scrollIntoView({block:'nearest'})}
async function finish(){if(!X)return;const e=X,[pl,mi]=scheme(e.p.t);clearInterval(e.iv);
 let ok=0,no=0,max=0;e.d.q.forEach((q,i)=>{if(q.x)return;max+=pl;if(e.ans[i]<0)return;e.ans[i]===q.a?ok++:no++});
 const h={id:Date.now().toString(36),key:e.p.key,kind:e.kind,at:Date.now(),score:ok*pl-no*mi,max,ok,no,n:e.d.q.length,used:e.kind==='practice'?Math.round(e.used||0):Math.round(e.total-Math.max(0,e.left)),ans:e.ans,t:e.t.map(v=>Math.round(v))};
 const list=hist();list.unshift(h);list.forEach((x,i)=>{if(i>40){delete x.ans;delete x.t}});store.set('hist',list.slice(0,300));store.del('att:'+e.p.key);X=null;$$('dialog').forEach(d=>d.close());await fsExit();location.hash='#/result/'+h.id}
async function exam(e){const b=e.target.closest('button');if(!b)return;const i=X.cur;
 if(b.dataset.o!=null){const j=+b.dataset.o;X.sel[i]=j;if(X.kind==='practice'){X.ans[i]=j;drawQ();return}$$('.opt').forEach((o,k)=>o.setAttribute('aria-checked',k===j));return}
 if(b.dataset.q!=null)return goQ(+b.dataset.q);if(b.dataset.s!=null)return goQ(+b.dataset.s);
 const last=i===X.d.q.length-1;
 switch(b.dataset.x){
 case'prev':return goQ(i-1);
 case'next':X.ans[i]=X.sel[i];if(X.kind==='test')X.mark[i]=0;if(last){goQ(i);toast('This is the last question.')}else goQ(i+1);return;
 case'mark':X.ans[i]=X.sel[i];X.mark[i]=1;return last?goQ(i):goQ(i+1);
 case'clear':X.ans[i]=X.sel[i]=-1;X.mark[i]=0;return goQ(i);
 case'pal':return $('#pal').classList.toggle('open');
 case'ins':return dialog(`<h2>Instructions</h2><div class="leg">${LEG.map(([c,t],k)=>`<div><span class="sq ${c}">${k+1}</span><span>${t}</span></div>`).join('')}</div><p>An answer counts only after Save &amp; Next or Mark for Review &amp; Next.</p><div class="acts"><button class="btn pri" data-close="">Back to test</button></div>`);
 case'paper':return dialog(`<h2>Question paper</h2><div class="rt" style="display:grid;gap:1rem">${X.d.q.map(inL).map((q,k)=>`<div><b>${k+1}.</b> ${rt(q.s)}<div class="mute">${q.o.map((o,j)=>`(${L[j]}) ${o?rt(o):'see image'}`).join(' &nbsp; ')}</div></div>`).join('')}</div><div class="acts"><button class="btn pri" data-close="">Close</button></div>`,true);
 case'exit':{const p=X.p,pr=X.kind==='practice';if(!pr)saveAtt();if(await dialog(`<h2>${pr?'Leave practice?':'Leave this test?'}</h2><p>${pr?'Practice answers are not kept unless you finish.':'Your answers and remaining time are saved on this device. The clock stops while you are away.'}</p><div class="acts"><button class="btn" data-close="">Stay</button><button class="btn pri" data-close="y">Leave</button></div>`)&&X){saveAtt();stop();await fsExit();location.hash=backTo(p)}return}
 case'submit':case'end':{const a=X.ans.filter(v=>v>=0).length,m=X.mark.filter(Boolean).length,un=X.d.q.length-a;if(X.kind==='test'&&X.sel[i]!==X.ans[i])toast('The option on this question is not saved yet.');if(await dialog(`<h2>${X.kind==='practice'?'Finish practice?':'Submit exam?'}</h2><div class="kv num"><div><b>${a}</b>Answered</div><div><b>${un}</b>Unanswered</div><div><b>${m}</b>Marked</div></div><p>You cannot change answers after this.</p><div class="acts"><button class="btn" data-close="">Go back</button><button class="btn go" data-close="y">${X.kind==='practice'?'Finish':'Submit'}</button></div>`)&&X)finish()}}}
async function practice(key){const p=part(key);try{run(p,await load(p),null,'practice')}catch(e){fail()}}

/* ---------- saved questions ---------- */
const saved=()=>store.get('saved',[]);
const starBtn=(id,i)=>{const k=id+':'+i,on=saved().includes(k);return `<button class="star" data-star="${k}" aria-pressed="${on}" aria-label="Save question" title="Save question">${ic('star')}</button>`};
async function solList(items){/* [{q,i,ans,t,id,at,g}] */
 return items.map(x=>({...x,q:inL(x.q)})).map(({q,label,ans,t,id,i,g})=>`<article class="sol"><div style="display:flex;gap:.6rem;align-items:center;flex-wrap:wrap"><h3 class="num">${label}</h3>${ans===undefined?'':ans<0?'<span class="tag">Skipped</span>':q.x?'<span class="tag">Not scored</span>':ans===q.a?'<span class="tag ok">Correct</span>':'<span class="tag no">Wrong</span>'}${t!=null?`<span class="mute small num">${fmt(t)}</span>`:''}<span style="flex:1"></span>${starBtn(id,i)}</div>${g?`<details><summary>Passage</summary><div class="rt">${rt(g)}</div></details>`:''}<div class="stem rt">${rt(q.s)}</div><div class="opts">${q.o.map((o,j)=>`<div class="opt ${j===q.a?'ok':j===ans?'no':''}" style="cursor:default"><span></span><b>(${L[j]})</b><span class="rt">${optText(q,j)}${j===q.a?' <span class="small mute">Answer</span>':j===ans?' <span class="small mute">You chose this</span>':''}</span></div>`).join('')}</div><div class="expl">${explain(q)}</div></article>`).join('')}
async function savedPage(){const s=saved();if(!s.length)return shell(`<div><h1>Saved questions</h1></div><div class="rows empty"><p>No saved questions yet. Tap the star on any question to keep it here.</p></div>`,'saved','Saved');
 shell(`<div><h1>Saved questions</h1><p class="mute">Loading</p></div>`,'saved','Saved');const out=[];
 for(const k of s.slice(0,100)){const [id,i]=k.split(':');const t=BY[id];if(!t)continue;try{const c=t.p?{t,from:Math.floor(i/SET)*SET,n:SET}:part(id),d=await load(c),q=d.q[i-c.from];if(q)out.push({q,label:esc(t.t)+', Q'+(+i+1),id,i:+i,g:q.g!=null&&d.g[q.g]})}catch(e){}}
 if(location.hash!=='#/saved')return;const h=await solList(out);shell(`<div><h1>Saved questions</h1><p class="mute">${s.length} on this device.</p></div><div class="panel">${h}</div>`,'saved','Saved')}

/* ---------- result and progress ---------- */
async function result(id){const h=hist().find(x=>x.id===id);if(!h)return lost();if(h.kind==='typing')return typeResult(h);const p=part(h.key);if(!p)return lost();let d;try{d=await load(p)}catch(e){return fail()}
 const att=h.ok+h.no,acc=att?Math.round(h.ok/att*100):0,[pl,mi]=scheme(p.t),secs=sections(d.q,p);
 shell(`${pageHead([['Home',''],[G[p.t.g][0],G[p.t.g][1]],['Result']],esc(p.title))}
 <section class="panel pad res"><div class="ring" style="--p:${Math.max(0,h.score/h.max*100)}"><div class="num"><b>${r2(h.score)}</b><div class="mute">of ${r2(h.max)}</div></div></div><div class="kv num"><div><b>${h.ok}</b>Correct</div><div><b>${h.no}</b>Wrong</div><div><b>${h.n-att}</b>${d.q.some(q=>q.x)?'Skipped or not scored':'Skipped'}</div><div><b>${acc}%</b>Accuracy</div><div><b>${fmt(h.used)}</b>Time used</div></div></section>
 <div class="chips"><a class="btn pri" href="#/start/${p.key}">Take it again</a><a class="btn" href="${backTo(p)}">More tests</a></div>
 ${h.ans&&secs.length>1?`<section><h2 style="margin-bottom:.7rem">By section</h2><div class="rows">${secs.map(s=>{let o=0,w=0,t=0;for(let i=s.from;i<s.from+s.n;i++){t+=h.t[i]||0;if(h.ans[i]>=0&&!d.q[i].x)h.ans[i]===d.q[i].a?o++:w++}return `<div class="row"><div><h3>${esc(s.name)}</h3><div class="meta num"><span>${o} correct</span><span>${w} wrong</span><span>${fmt(t)}</span></div><div class="bar" style="margin-top:.5rem"><i style="width:${o/s.n*100}%"></i></div></div><b class="num">${r2(o*pl-w*mi)}/${s.n*pl}</b></div>`}).join('')}</div></section>`:''}
 ${h.ans?`<section><div class="head"><h2>Solutions</h2>${d.q.some(q=>q.h)?langBtn():''}</div><div class="chips" style="margin-bottom:.8rem">${[['all','All'],['no','Wrong'],['sk','Skipped'],['ok','Correct']].map(([k,l],i)=>`<button class="chip" data-rf="${k}" aria-pressed="${!i}">${l}</button>`).join('')}</div><div class="panel" id="sols"></div></section>`:'<p class="mute">Answers for older attempts are removed to save space. The score is kept.</p>'}`,'progress','Result');
 if(!h.ans)return;const draw=async f=>{const it=d.q.map((q,i)=>({q,i:p.from+i,id:p.t.id,label:'Q'+(i+1),ans:h.ans[i],t:h.t[i],g:q.g!=null&&d.g[q.g]})).filter(x=>f==='all'||(f==='sk'?x.ans<0:x.ans>=0&&(x.ans===x.q.a)===(f==='ok')));$('#sols').innerHTML=await solList(it)||'<div class="empty">None in this group.</div>'};draw('all');
 let cur='all';$('main').onclick=e=>{if(e.target.closest('[data-act=lang]')){setTimeout(()=>draw(cur));return}const c=e.target.closest('[data-rf]');if(!c)return;cur=c.dataset.rf;$$('[data-rf]').forEach(x=>x.setAttribute('aria-pressed',x===c));draw(c.dataset.rf)}}
function progress(){const a=hist(),t=a.filter(h=>h.kind!=='typing'&&part(h.key)),by={};t.forEach(h=>{const g=part(h.key).t.g;(by[g]??=[0,0]);by[g][0]+=h.ok;by[g][1]+=h.no});const ok=t.reduce((n,h)=>n+h.ok,0),no=t.reduce((n,h)=>n+h.no,0),ty=a.filter(h=>h.kind==='typing');
 shell(`<div><h1>Progress</h1><p class="mute">Kept on this device only.</p></div>${a.length?`<section class="panel pad kv num"><div><b>${t.length}</b>Tests and sets</div><div><b>${N(ok+no)}</b>Questions answered</div><div><b>${ok+no?Math.round(ok/(ok+no)*100):0}%</b>Accuracy</div><div><b>${ty.length?Math.max(...ty.map(h=>h.net))+' wpm':'None'}</b>Best typing</div></section>
 ${Object.keys(by).length?`<section><h2 style="margin-bottom:.7rem">Accuracy by subject</h2><div class="rows">${Object.entries(by).filter(([,v])=>v[0]+v[1]).map(([g,[o,n]])=>`<div class="row"><div><h3>${G[g][0]}</h3><div class="bar" style="margin-top:.5rem"><i style="width:${o/(o+n)*100}%"></i></div></div><b class="num">${Math.round(o/(o+n)*100)}%</b></div>`).join('')}</div></section>`:''}
 <section><h2 style="margin-bottom:.7rem">Attempts</h2><div class="rows">${a.slice(0,60).map(h=>{const p=h.kind==='typing'?null:part(h.key);const ti=h.kind==='typing'?'Typing: '+(PASSAGES.find(x=>x.id===h.key)?.t||''):p?p.title:null;return ti?`<div class="row"><div><h3><a href="#/result/${h.id}">${esc(ti)}</a></h3><div class="meta num"><span>${new Date(h.at).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</span>${h.kind==='practice'?'<span>Practice</span>':''}<span>${fmt(h.used)}</span></div></div><b class="num">${h.kind==='typing'?h.net+' wpm':r2(h.score)+'/'+r2(h.max)}</b></div>`:''}).join('')}</div></section>`:'<div class="rows empty"><p>Finish a test and your scores will appear here.</p><p style="margin-top:1rem"><a class="btn pri" href="#/ssc/mains">Choose a subject</a></p></div>'}`,'progress','Progress')}

/* ---------- typing ---------- */
const MIN=[1,2,5,10,15];
function typing(){const m=store.get('tmin',10);shell(`${pageHead([['Home',''],['SSC','ssc'],['Mains','ssc/mains'],['Typing']],'Typing','The clock starts with your first key and stops on its own. If you finish the passage early, it repeats.')}
 <section class="panel pad" style="display:grid;gap:1rem"><div><h3 style="margin-bottom:.5rem">Time</h3><div class="chips">${MIN.map(x=>`<button class="chip num" data-min="${x}" aria-pressed="${x===m}">${x} min</button>`).join('')}</div></div><div class="chips" style="gap:1.4rem"><label class="ck"><input type="checkbox" id="hl" ${store.get('thl',true)?'checked':''}><span>Highlight the current word</span></label><label class="ck"><input type="checkbox" id="bs" ${store.get('tbs',true)?'checked':''}><span>Allow Backspace</span></label></div></section>
 ${[...new Set(PASSAGES.map(p=>p.s||'Practice passages'))].map(S=>`<section><h2 style="margin-bottom:.7rem">${S}</h2><div class="rows">${PASSAGES.filter(p=>(p.s||'Practice passages')===S).map(p=>{const b=hist().filter(h=>h.kind==='typing'&&h.key===p.id).sort((a,b)=>b.net-a.net)[0];return `<div class="row"><div><h3>${p.t}</h3><div class="meta num"><span>${N(p.p.length)} keystrokes</span>${b?`<span class="score">Best ${b.net} wpm</span>`:''}</div></div><button class="btn sm pri" data-type="${p.id}" aria-label="Start ${p.t}">Start</button></div>`}).join('')}</div></section>`).join('')}
 <div class="tip"><h3>How it is marked</h3><p>Five keystrokes count as one word. A wrong, missing or extra word is a full mistake. A word that differs only in capitals or punctuation is half a mistake.</p><p class="mute">Net speed removes the mistakes. Check your own exam notification for its speed and error limits.</p></div>`,'typing','Typing');
 $('main').onclick=e=>{const c=e.target.closest('[data-min]');if(c){store.set('tmin',+c.dataset.min);$$('[data-min]').forEach(x=>x.setAttribute('aria-pressed',x===c))}const s=e.target.closest('[data-type]');if(s){fsEnter();typeRun(PASSAGES.find(p=>p.id===s.dataset.type),store.get('tmin',10))}};
 $('#hl').onchange=e=>store.set('thl',e.target.checked);$('#bs').onchange=e=>store.set('tbs',e.target.checked)}
let T=null;
function typeRun(p,min){document.body.className='exam';document.title='Typing · jakassc';const hl=store.get('thl',true),bs=store.get('tbs',true),reps=Math.max(1,Math.ceil(min*700/p.p.length)),words=Array(reps).fill(p.p).join(' ').split(' ');
 T={p,min,total:min*60,left:min*60,keys:0,words};
 app.innerHTML=`<div class="ex">${exHead(p.t,'SSC · Mains · Typing',`<div class="clock"><small>Time left</small><span id="clk" role="timer">${fmt(T.left)}</span></div>`)}<div class="exs num"><span class="mute" id="ts">Start typing to begin the clock</span><span class="sp"></span><button class="lk" data-t="exit">Exit</button></div><div class="ty"><div id="src" aria-label="Passage" tabindex="0">${words.map((w,i)=>`<span data-w="${i}">${w}</span>`).join(' ')}</div><textarea id="inp" aria-label="Type the passage here" placeholder="Type here" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off"></textarea></div><footer class="exf"><button class="btn" data-t="again">Restart</button><span class="sp"></span><button class="btn go" data-t="done">Submit</button></footer></div>`;
 const inp=$('#inp'),src=$('#src');let prev=0;inp.focus();
 const upd=()=>{const v=inp.value,k=v.split(/\s+/),i=v.trim()?k.length-1:0;const el=src.children[i];if(hl){for(let j=Math.max(0,Math.min(i,prev)-1);j<=Math.max(i,prev)&&j<src.children.length;j++){const s=src.children[j];s.className=j<i?([-1,0,1].some(o=>k[j+o]===words[j])?'done':'bad'):j===i?'cur':''}}prev=i;if(el){const y=el.offsetTop-src.offsetTop;if(y>src.scrollTop+src.clientHeight*.55||y<src.scrollTop)src.scrollTop=y-30}};
 upd();
 inp.onkeydown=e=>{if(!bs&&(e.key==='Backspace'||e.key==='Delete'))e.preventDefault()};inp.onpaste=inp.ondrop=e=>e.preventDefault();
 inp.oninput=()=>{if(!T)return;T.keys++;if(!T.iv){T.last=Date.now();T.iv=setInterval(()=>{const n=Date.now();T.left-=(n-T.last)/1000;T.last=n;$('#clk').textContent=fmt(T.left);$('.clock').classList.toggle('low',T.left<=30);const m=(T.total-T.left)/60;$('#ts').textContent=`${Math.round(inp.value.length/5/Math.max(m,.05))} wpm, ${inp.value.length} characters`;if(T.left<=0)typeEnd()},250)}upd()};
 $('.ex').addEventListener('click',async e=>{const b=e.target.closest('[data-t]');if(!b)return;if(b.dataset.t==='done'){if(!inp.value.trim())return toast('Type something before you submit.');typeEnd()}else if(b.dataset.t==='again'){clearInterval(T.iv);typeRun(p,min)}else{clearInterval(T.iv);T=null;await fsExit();typing()}})}
/* word alignment by edit distance, banded; returns full and half mistakes */
function markTyping(typed,ref){const norm=w=>w.toLowerCase().replace(/[^a-z0-9]/g,''),n=typed.length,m=Math.min(ref.length,n+40);const cost=(a,b)=>a===b?0:norm(a)===norm(b)?.5:1;let prev=Array.from({length:m+1},(_,j)=>j),back=[Uint8Array.from({length:m+1},()=>2)];
 for(let i=1;i<=n;i++){const cur=[i],bk=new Uint8Array(m+1);bk[0]=1;for(let j=1;j<=m;j++){const d=prev[j-1]+cost(typed[i-1],ref[j-1]),u=prev[j]+1,l=cur[j-1]+1;const v=Math.min(d,u,l);cur[j]=v;bk[j]=v===d?0:v===u?1:2}back.push(bk);prev=cur}
 let j=0;for(let k=1;k<=m;k++)if(prev[k]<prev[j]||(prev[k]===prev[j]&&Math.abs(k-n)<Math.abs(j-n)))j=k;let i=n,wrong=0,half=0,extra=0,miss=0;const bad=[];
 while(i>0||j>0){const b=i===0?2:j===0?1:back[i][j];if(b===0){const c=cost(typed[i-1],ref[j-1]);if(c===1){wrong++;bad.push([typed[i-1],ref[j-1]])}else if(c){half++;bad.push([typed[i-1],ref[j-1]])}i--;j--}else if(b===1){extra++;bad.push([typed[i-1],'']);i--}else{miss++;bad.push(['',ref[j-1]]);j--}}
 return{wrong,half,extra,miss,bad:bad.reverse()}}
async function typeEnd(){if(!T)return;const t=T;T=null;clearInterval(t.iv);const raw=$('#inp').value,open=!/\s$/.test(raw);let typed=raw.trim().split(/\s+/).filter(Boolean);
 /* the clock can cut the last word short; do not punish that */
 if(t.left<=0&&open&&typed.length>1&&t.words[typed.length-1]!==typed.at(-1)&&t.words.slice(typed.length-3,typed.length+3).some(w=>w.startsWith(typed.at(-1))))typed.pop();
 const used=Math.max(1,t.total-Math.max(0,t.left)),r=markTyping(typed,t.words),full=r.wrong+r.extra+r.miss,mist=full+r.half/2,chars=typed.join(' ').length,gross=chars/5/(used/60),net=Math.max(0,(chars/5-mist)/(used/60));
 const h={id:Date.now().toString(36),key:t.p.id,kind:'typing',at:Date.now(),used:Math.round(used),min:t.min,chars,words:typed.length,gross:Math.round(gross),net:Math.round(net),full,half:r.half,parts:[r.wrong,r.miss,r.extra],err:typed.length?Math.min(100,mist/typed.length*100):0,bad:r.bad.slice(0,60)};
 const l=hist();l.unshift(h);store.set('hist',l.slice(0,300));await fsExit();location.hash='#/result/'+h.id}
function typeResult(h){const p=PASSAGES.find(x=>x.id===h.key)||{t:'Typing'};shell(`${pageHead([['Home',''],['Typing','ssc/mains/typing'],['Result']],esc(p.t))}<section class="panel pad kv num"><div><b>${h.net} wpm</b>Net speed</div><div><b>${h.gross} wpm</b>Gross speed</div><div><b>${r2(h.err)}%</b>Mistakes</div><div><b>${N(h.chars)}</b>Keystrokes</div><div><b>${fmt(h.used)}</b>Time used</div></section>
 <section class="rows"><div class="row"><h3>Wrong words</h3><b class="num">${h.parts[0]}</b></div><div class="row"><h3>Missed words</h3><b class="num">${h.parts[1]}</b></div><div class="row"><h3>Extra words</h3><b class="num">${h.parts[2]}</b></div><div class="row"><h3>Half mistakes (capitals, punctuation)</h3><b class="num">${h.half}</b></div></section>
 ${h.bad.length?`<section><h2 style="margin-bottom:.7rem">Words to fix</h2><div class="chips">${h.bad.map(([a,b])=>`<span class="tag no">${a?esc(a):'missed'} ${b?'→ '+esc(b):'(extra)'}</span>`).join('')}</div></section>`:''}<div class="chips"><a class="btn pri" href="#/ssc/mains/typing">Type again</a></div>`,'typing','Typing result')}

/* ---------- routing ---------- */
const CBTN='Each paper keeps its original question order and official key. +1 for correct, -1/3 for wrong, 90 minutes.';
function route(){const h=decodeURIComponent(location.hash.replace(/^#\/?/,'')).split('/');
 if(X&&h[0]==='start'&&h[1]===X.p.key)return;if(X)saveAtt();stop();if(T){clearInterval(T.iv);T=null}$$('dialog').forEach(d=>d.close());if(!['start'].includes(h[0]))fsExit();window.scrollTo(0,0);
 const S=['SSC','ssc'],M=['Mains','ssc/mains'],R=['RRB','rrb'];
 const k=h.join('/');
 const map={'':home,'ssc':ssc,'ssc/mains':mains,'ssc/repeated':repeated,'ssc/mains/typing':typing,'rrb':rrb,'saved':savedPage,'progress':progress,
 'ssc/blitz':()=>subject('blitz',[S,['Blitz']],'blitz','Maths speed tests for CGL Mains. 30 questions in 30 minutes, one mark each, nothing lost for a wrong answer.'),
 'ssc/mains/maths':()=>subject('m-maths',[S,M,['Maths']],'ssc'),'ssc/mains/reasoning':()=>subject('m-reasoning',[S,M,['Reasoning']],'ssc'),'ssc/mains/gs':()=>subject('m-gs',[S,M,['General Studies']],'ssc'),'ssc/mains/english':()=>subject('m-english',[S,M,['English']],'ssc'),'ssc/mains/computer':compSSC,'ssc/mains/computer/one-liners':()=>olHome(false),'ssc/mains/computer/topics':()=>subject('sc-topic',[...CS,['Topic tests']],'ssc','Computer questions from SSC exams only, topic by topic. CGL questions come first, then CHSL and Delhi Police. +3 for correct, -1 for wrong.'),
 'ssc/mains/computer/pyqs':()=>subject('sc-pyq',[...CS,['PYQs']],'ssc','Computer questions sorted by the exam and year they were asked in.'),'ssc/mains/computer/practice':()=>subject('sc-mix',[...CS,['CGL practice']],'ssc','About 20 questions in 15 minutes, +3 for correct and -1 for wrong. Every set mixes topics and includes CGL questions. 52 questions come from CDS papers or are marked Practice Question in the book.'),
 'rrb/computer':compRRB,'rrb/computer/tests':()=>subject('nc-topic',[...CR,['Tests']],'rrb','NTPC computer questions, topic by topic. +1 for correct, -1/3 for wrong.'),'rrb/computer/one-liners':()=>olHome(true),'rrb/computer/railway':()=>subject('nc-rail',[...CR,['Other railway exams']],'rrb','Computer questions from Technician, ALP, Group D and RPF papers.'),'rrb/computer/more':compMore,
 'rrb/grad-cbt1':()=>subject('grad-cbt1',[R,['Graduate CBT 1']],'rrb',CBTN),'rrb/ug-cbt1-2026':()=>subject('ug-cbt1-2026',[R,['Undergraduate CBT 1, 2026']],'rrb',CBTN),'rrb/ug-cbt1-2025':()=>subject('ug-cbt1-2025',[R,['Undergraduate CBT 1, 2025']],'rrb',CBTN),'rrb/cbt2':()=>subject(['grad-cbt2','ug-cbt2'],[R,['CBT 2']],'rrb','120 questions in 90 minutes. +1 for correct, -1/3 for wrong.'),
 'rrb/maths':()=>subject('ch-maths',[R,['Chapterwise Maths']],'rrb'),'rrb/reasoning':()=>subject('ch-reasoning',[R,['Chapterwise Reasoning']],'rrb','These chapters are in Hindi. The Graduate CBT 1 papers carry the same exam in English.'),'rrb/ga':()=>subject('ch-ga',[R,['Chapterwise General Awareness']],'rrb','These chapters are in Hindi. The Graduate CBT 1 papers carry the same exam in English.'),'rrb/prediction':()=>topic('pred-1'),
 'ssc/chapters':chapters,'ssc/cgl-2026':()=>subject('cgl1',[S,['CGL 2026 Tier 1']],'ssc','100 questions in 60 minutes. +2 for correct, -0.5 for wrong. Questions and solutions in English and Hindi.'),'ssc/cpo-2026':()=>subject('cpo1',[S,['CPO 2026 Paper 1']],'ssc','100 questions in 60 minutes. +1 for correct, -0.25 for wrong. Questions and solutions in English and Hindi.'),
 'ssc/vocab':()=>subject('vocab',[S,['Vocabulary']],'ssc'),'ssc/upsc':()=>subject('upsc',[S,['UPSC Prelims GS']],'ssc','UPSC GS Paper 1 from 2011 to 2026, for harder GS practice. 120 minutes, +2 for correct, -2/3 for wrong.'),
 ...Object.fromEntries(CW.map(g=>[G[g][1],()=>subject(g,[S,['Chapterwise','ssc/chapters'],[G[g][0].replace('Chapterwise ','')]],'ssc')])),
 ...Object.fromEntries(['np-maths','np-reasoning','np-ga','gk5'].map(g=>[G[g][1],()=>subject(g,[R,[G[g][0]]],'rrb')])),
 'rrb/group-d':()=>subject('gd',[R,['Group D Science']],'rrb','Science questions from the Group D 2025 and 2026 exams. Most of these have an answer key only, without a worked solution.'),'rrb/alp-2026':()=>subject('alp',[R,['ALP 2026 CBT 1']],'rrb','75 questions in 60 minutes. +1 for correct, -1/3 for wrong.')};
 if(map[k])map[k]();else if(/^(ssc\/mains|rrb)\/computer\/one-liners\/./.test(k))oneLiners(h.at(-1),h[0]==='rrb');else if(h[0]==='topic')topic(h[1]);else if(h[0]==='start')start(h[1]);else if(h[0]==='result')result(h[1]);else lost()}
app.addEventListener('click',e=>{const a=e.target.closest('[data-act]');
 if(a?.dataset.act==='mode'){const k=Object.keys(MODES),m=k[(k.indexOf(mode())+1)%3];setMode(m);$('[data-act=mode]')?.focus();return}
 if(a?.dataset.act==='lang'){store.set('lang',hin()?'en':'hi');if(X){const y=$('#qc').scrollTop;drawQ();$('#qc').scrollTop=y;$('[data-act=lang]')?.focus()}else a.outerHTML=langBtn();return}
 if(a?.dataset.act==='fs'){fsOn()?fsExit():fsEnter();return}
 if(a?.dataset.act==='skip'){e.preventDefault();$('#main').focus();return}
 const z=e.target.closest('[data-qz]');if(z){qz=+z.dataset.qz;store.set('qz',qz);document.documentElement.style.setProperty('--qz',qz);$$('[data-qz]').forEach(b=>b.setAttribute('aria-pressed',b===z));return}
 const s=e.target.closest('[data-star]');if(s){const k=s.dataset.star,l=saved(),i=l.indexOf(k);i<0?l.unshift(k):l.splice(i,1);store.set('saved',l);s.setAttribute('aria-pressed',i<0);toast(i<0?'Question saved.':'Removed from saved.');return}
 const pr=e.target.closest('[data-prac]');if(pr)return practice(pr.dataset.prac);
 if(e.target.closest('.search a')){$('#hits').hidden=true}
 if(X)exam(e)});
app.addEventListener('input',e=>{if(e.target.id!=='find')return;const w=e.target.value.toLowerCase().trim().split(/\s+/).filter(Boolean),b=$('#hits');if(!w.length){b.hidden=true;return}
 const r=TESTS.filter(t=>{const s=(t.t+' '+(t.sub||'')+' '+G[t.g].join(' ')).toLowerCase();return w.every(x=>s.includes(x))}).slice(0,12);b.hidden=false;b.innerHTML=r.map(t=>`<a href="#/${setCount(t)?'topic':'start'}/${t.id}"><b>${esc(t.t)}</b><div class="mute small">${G[t.g][3]} · ${esc(t.sub||G[t.g][0])}</div></a>`).join('')||'<div class="empty">No topic or paper matches.</div>'});
document.addEventListener('click',e=>{if(!e.target.closest('.search'))$('#hits')?.setAttribute('hidden','')});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#hits')?.setAttribute('hidden','');if(!X||$('dialog')||e.ctrlKey||e.metaKey||e.altKey)return;const j='abcde'.indexOf(e.key.toLowerCase());if(e.key.length===1&&j>=0)$$('.opt')[j]?.click();else if(e.key==='ArrowRight')goQ(X.cur+1);else if(e.key==='ArrowLeft')goQ(X.cur-1);else if((e.key==='ArrowDown'||e.key==='ArrowUp')&&e.target.closest('.opt')){e.preventDefault();const o=$$('.opt');o[(o.indexOf(e.target.closest('.opt'))+(e.key==='ArrowDown'?1:3))%o.length]?.focus()}});
addEventListener('beforeunload',saveAtt);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveAtt()});
Promise.all([fetch('data/catalog.json').then(r=>r.json()),fetch('data/blitz-images.json').then(r=>r.json()),fetch('data/one/index.json').then(r=>r.json())]).then(([c,b,o])=>{OLX=o;TESTS=c.tests;TESTS.forEach(t=>BY[t.id]=t);bimg=b.base;addEventListener('hashchange',route);route()}).catch(()=>{app.innerHTML='<div class="empty"><h1>jakassc could not load</h1><p>Check your connection, then reload the page.</p></div>'});
