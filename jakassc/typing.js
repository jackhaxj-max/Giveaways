/* Typing tests in the SSC CGL, SSC CHSL and RRB NTPC formats. Uses shell(), store, dialog() and exHead() from app.js. */
let T=null;
/* ---------- marking ---------- */
const coreW=w=>w.normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]/gu,'');
function lev(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return p[b.length]}
/* What kind of mistake is typed word t against passage word r? null means correct. */
function kindOf(t,r,vocab){
 if(t.normalize('NFC')===r.normalize('NFC'))return null;const a=coreW(t),b=coreW(r);
 if(a===b)return'punct';const x=a.toLowerCase(),y=b.toLowerCase();if(x===y)return'caps';
 if(!x||!y||/\p{N}/u.test(x+y))return'wrong';
 if(x.length===y.length&&x.length>1){let i=0;while(x[i]===y[i])i++;if(x[i]===y[i+1]&&x[i+1]===y[i]&&x.slice(i+2)===y.slice(i+2))return'swap'}
 const max=Math.max(1,Math.floor(y.length/3));return y.length>1&&!vocab.has(x)&&lev(x,y,max)<=max?'spell':'wrong'}
/* mode 'ssc': spelling and swapped letters are half mistakes. mode 'rrb': they are full mistakes.
   tail true: words after the last typed word are not counted (the passage repeats, or practice stops early). */
const HALF={ssc:['space','spell','caps','punct','swap'],rrb:['space','caps','punct']};
function markTyping(raw,ref,{mode='ssc',tail=false,vocab=new Set()}={}){
 const typed=raw.trim().split(/\s+/).filter(Boolean),n=typed.length,m=tail?Math.min(ref.length,n+60):ref.length,half=new Set(HALF[mode]),price=k=>!k?0:half.has(k)?.5:1,memo=new Map();
 const kind=(i,j)=>{const k=typed[i]+'\n'+ref[j];let v=memo.get(k);if(v===undefined)memo.set(k,v=kindOf(typed[i],ref[j],vocab));return v};
 const lc=w=>coreW(w).toLowerCase(),tl=typed.map(lc),rl=ref.map(lc),gone=j=>rl[j]?1:.5,more=i=>tl[i]?1:.5;
 let p2=null,p1=[0];const back=[new Uint8Array(m+1)];for(let j=1;j<=m;j++){p1[j]=p1[j-1]+gone(j-1);back[0][j]=2}
 for(let i=1;i<=n;i++){const c=[p1[0]+more(i-1)],b=new Uint8Array(m+1);b[0]=1;
  for(let j=1;j<=m;j++){let v=p1[j-1]+price(kind(i-1,j-1)),k=0,z=p1[j]+more(i-1);if(z<v){v=z;k=1}z=c[j-1]+gone(j-1);if(z<v){v=z;k=2}
   if(j>1&&rl[j-2]&&rl[j-1]&&tl[i-1]===rl[j-2]+rl[j-1]&&(z=p1[j-2]+.5)<v){v=z;k=3}
   if(i>1&&tl[i-2]&&tl[i-1]&&tl[i-2]+tl[i-1]===rl[j-1]&&(z=p2[j-1]+.5)<v){v=z;k=4}
   c[j]=v;b[j]=k}
  back.push(b);p2=p1;p1=c}
 let j=m;if(tail){j=0;for(let k=1;k<=m;k++)if(p1[k]<p1[j]||p1[k]===p1[j]&&Math.abs(k-n)<Math.abs(j-n))j=k}
 const at=j;let i=n;const ops=[];
 while(i>0||j>0){const b=i===0?2:j===0?1:back[i][j];
  if(b===0){ops.push([kind(i-1,j-1)||'ok',typed[i-1],ref[j-1]]);i--;j--}
  else if(b===1){ops.push([tl[i-1]?'extra':'punct',typed[--i],''])}
  else if(b===2){ops.push([rl[j-1]?'omit':'punct','',ref[--j]])}
  else if(b===3){ops.push(['space',typed[i-1],ref[j-2]+' '+ref[j-1]]);i--;j-=2}
  else{ops.push(['space',typed[i-2]+' '+typed[i-1],ref[j-1]]);i-=2;j--}}
 ops.reverse();const c={omit:0,wrong:0,extra:0,space:0,spell:0,caps:0,punct:0,swap:0};for(const o of ops)if(o[0]!=='ok')c[o[0]]++;
 c.space+=(raw.trim().match(/\s{2,}/g)||[]).length;
 let full=0,hf=0;for(const k in c)half.has(k)?hf+=c[k]:full+=c[k];
 return{c,full,half:hf,mist:full+hf/2,ops,typed:tl.filter(Boolean).length,total:rl.filter(Boolean).length,end:at}}
/* SSC: mistakes as a share of the words in the passage. RRB: 5% of typed words free, then 10 words off for each mistake. */
const sscErr=r=>r.total?r.mist/r.total*100:0;
function rrbNet(r,min=10){const free=r.typed*.05,pen=Math.max(0,r.mist-free);return{free,pen,cut:pen*10,net:Math.max(0,(r.typed-pen*10)/min)}}

/* ---------- Hindi keyboards ---------- */
const INS={'`':'ॊ','~':'ऒ','!':'ऍ','@':'ॅ','#':'्र','$':'र्','%':'ज्ञ','^':'त्र','&':'क्ष','*':'श्र','_':'ः','=':'ृ','+':'ऋ',q:'ौ',Q:'औ',w:'ै',W:'ऐ',e:'ा',E:'आ',r:'ी',R:'ई',t:'ू',T:'ऊ',y:'ब',Y:'भ',u:'ह',U:'ङ',i:'ग',I:'घ',o:'द',O:'ध',p:'ज',P:'झ','[':'ड','{':'ढ',']':'़','}':'ञ','\\':'ॉ','|':'ऑ',a:'ो',A:'ओ',s:'े',S:'ए',d:'्',D:'अ',f:'ि',F:'इ',g:'ु',G:'उ',h:'प',H:'फ',j:'र',J:'ऱ',k:'क',K:'ख',l:'त',L:'थ',';':'च',':':'छ',"'":'ट','"':'ठ',z:'ॆ',Z:'ऎ',x:'ं',X:'ँ',c:'म',C:'ण',v:'न',V:'ऩ',b:'व',n:'ल',N:'ळ',m:'स',M:'श','<':'ष','>':'।','/':'य','?':'य़'};
const KH={D:'क','[':'ख',X:'ग','?':'घ',P:'च',T:'ज','.':'ण',R:'त',F:'थ','/':'ध',U:'न',I:'प','¶':'फ',C:'ब',H:'भ',E:'म',Y:'ल',O:'व',"'":'श','"':'ष',L:'स','º':'ह','Ù':'त त','{':'क ष'};
const KF={d:'क',x:'ग',p:'च',N:'छ',t:'ज','>':'झ',V:'ट',B:'ठ',M:'ड','<':'ढ',r:'त',n:'द',u:'न',i:'प',Q:'फ',c:'ब',e:'म',';':'य',j:'र',y:'ल',G:'ळ',o:'व',l:'स',g:'ह','=':'त र',J:'श र',K:'ज ञ','|':'द य','}':'द व',')':'द ध','Ø':'क र','Ý':'फ र','ç':'प र','æ':'द र','é':'न न','ê':'ट ट','í':'द द','à':'ह न',v:'अ',b:'इ',m:'उ','Å':'ऊ',',':'ए',_:'ऋ','#':'रु',':':'रू','Ñ':'कृ'};
const KM={h:'ी',q:'ु',w:'ू','`':'ृ',s:'े',S:'ै',a:'ं','¡':'ँ',W:'ॅ','%':'ः','‚':'ॉ'};
const KP={A:'।',']':',','-':'.','&':'-','(':';','@':'/','^':'‘','*':'’','\\':'?','¼':'(','½':')','$':'+'};
/* Kruti Dev stores what each key looks like, so ि is typed before its letter and र् after it. This turns the keys into Unicode. */
function kruti(raw){const S=[];let wait=false;const L=()=>S[S.length-1],lay=()=>{if(wait&&L()?.c&&!L().open){L().m='ि'+L().m;wait=false}};
 for(const ch of raw){const l=L(),ok=l&&l.c;
  if(KH[ch]){if(ok&&l.open)l.c.push(...KH[ch].split(' '));else S.push({c:KH[ch].split(' '),open:true,m:'',p:''})}
  else if(KF[ch]){if(ok&&l.open){l.c.push(...KF[ch].split(' '));l.open=false}else S.push({c:KF[ch].split(' '),open:false,m:'',p:''});lay()}
  else if(ch==='k'){if(ok&&l.open){l.open=false;lay()}else if(ok)l.m+='ा';else S.push({t:'ा'})}
  else if(ch==='f')wait=true;
  else if((ch==='z'||ch==='ª')&&ok){l.c.push('र')}
  else if(ch==='~'&&ok){l.open=true;if(l.m[0]==='ि'){l.m=l.m.slice(1);wait=true}}
  else if(ch==='+'&&ok)l.c[l.c.length-1]+='़';
  else if((ch==='Z'||ch==='±')&&ok){if(l.c[0]==='इ')l.c[0]='ई';else l.p='र्'+l.p;if(ch==='±')l.m+='ं'}
  else if(KM[ch]&&ok)l.m+=KM[ch];
  else S.push({t:KP[ch]??KM[ch]??ch})}
 return S.map(s=>s.t??s.p+s.c.join('्')+(s.open?'्':'')+s.m).join('').replace(/ाे/g,'ो').replace(/ाै/g,'ौ').replace(/ाॅ/g,'ॉ').replace(/अा/g,'आ').replace(/आे/g,'ओ').replace(/आै/g,'औ').replace(/अो/g,'ओ').replace(/अौ/g,'औ').replace(/आॅ|अॉ/g,'ऑ').replace(/एे/g,'ऐ')+(wait?'ि':'')}
const LAY=[['inscript','Inscript (Mangal)','Built in. Type on any keyboard, one key for each Hindi letter.'],['kruti','Kruti Dev 010 (Remington)','Built in. Uses the Kruti Dev key positions and shows the result in Hindi.'],['own','My own Hindi keyboard','Use this if your computer or phone already types Hindi. Pick this for Mangal Remington GAIL too.']];

/* ---------- formats ---------- */
const CATS=[['ur','UR'],['obc','OBC / EWS'],['sc','SC / ST / ESM / PwD']];
const LOW={ur:5,obc:7,sc:10},STD={ur:20,obc:25,sc:30};
const SSCFLOW=k=>['Session I runs for 2 hours 15 minutes: Maths, Reasoning, English, General Awareness and Computer.','A short break follows.','A keyboard check comes next. Press every key, including Shift, Backspace, Spacebar and punctuation. Ask for a new keyboard if one sticks.',k];
const FMT={
 cgl:{ex:'SSC CGL',t:'CGL Tier 2 typing (DEST)',s:'Data Entry Speed Test, English',b:'ssc',min:15,extra:5,wpm:27,lang:'en',mark:'ssc',std:1,keys:'about 2,000',goal:'About 2,000 key depressions (about 400 words) in 15 minutes',
  flow:SSCFLOW('The live test runs for 15 minutes. The passage is in the top half and your typing box is in the bottom half. It submits itself when time ends.'),
  rules:['The test is only in English.','Auto-correct, spell-check and smart quotes are off.','Backspace works. Heavy use of it costs time.','Use one space after a full stop. Extra spaces are mistakes.','The test is qualifying. Its marks are not added to your merit score.']},
 'chsl-ldc':{ex:'SSC CHSL',t:'CHSL LDC and JSA typing, English',s:'Typing Test',b:'ssc',min:10,extra:5,wpm:35,lang:'en',mark:'ssc',keys:'about 1,750',goal:'35 WPM, about 1,750 key depressions in 10 minutes',
  flow:SSCFLOW('The live test runs for 10 minutes and submits itself when time ends.'),rules:['You choose English or Hindi in your application form.','Backspace works. At 35 WPM there is little time left for fixing words.','Auto-correct and spell-check are off.','The test is qualifying. Its marks are not added to your merit score.']},
 'chsl-hi':{ex:'SSC CHSL',t:'CHSL LDC and JSA typing, Hindi',s:'Typing Test',b:'ssc',min:10,extra:5,wpm:30,lang:'hi',mark:'ssc',keys:'about 1,500',goal:'30 WPM, about 1,500 key depressions in 10 minutes',
  flow:SSCFLOW('The live test runs for 10 minutes and submits itself when time ends.'),rules:['Use the font and layout you chose in your application form, usually Kruti Dev 010 or Mangal.','Backspace works.','The test is qualifying. Its marks are not added to your merit score.']},
 'chsl-deo':{ex:'SSC CHSL',t:'CHSL DEO skill test',s:'Skill Test, English',b:'ssc',min:15,extra:5,wpm:27,lang:'en',mark:'ssc',keys:'2,000 to 2,200',goal:'8,000 key depressions an hour: 2,000 to 2,200 in 15 minutes',
  flow:SSCFLOW('The live test runs for 15 minutes and submits itself when time ends.'),rules:['For Data Entry Operator posts such as the Department of Consumer Affairs.','The test is only in English.','Backspace works. Auto-correct and spell-check are off.','The test is qualifying. Its marks are not added to your merit score.']},
 'chsl-deoa':{ex:'SSC CHSL',t:'CHSL DEO Grade A skill test',s:'Skill Test, English',b:'ssc',min:15,extra:5,wpm:50,lang:'en',mark:'ssc',keys:'3,700 to 4,000',goal:'15,000 key depressions an hour: 3,700 to 4,000 in 15 minutes',
  flow:SSCFLOW('The live test runs for 15 minutes and submits itself when time ends.'),rules:['For DEO Grade A posts in CAG and other ministries.','The test is only in English.','Backspace works. Auto-correct and spell-check are off.','The test is qualifying. Its marks are not added to your merit score.']},
 'ntpc':{ex:'RRB NTPC',t:'NTPC typing (CBTST), English',s:'Computer Based Typing Skill Test',b:'rrb',min:10,wpm:30,need:300,lang:'en',mark:'rrb',lock:1,keys:'about 1,500',goal:'30 WPM net, at least 300 words in 10 minutes'},
 'ntpc-hi':{ex:'RRB NTPC',t:'NTPC typing (CBTST), Hindi',s:'Computer Based Typing Skill Test',b:'rrb',min:10,wpm:25,need:250,lang:'hi',mark:'rrb',lock:1,keys:'about 1,250',goal:'25 WPM net, at least 250 words in 10 minutes'}};
for(const k of['ntpc','ntpc-hi'])Object.assign(FMT[k],{flow:['Typing practice for 1 minute. This is not marked.','A break of 30 seconds.','The live test for 10 minutes. It starts and submits by itself.'],rules:['Backspace, Delete, arrow keys and mouse editing are locked. You cannot go back to fix a word.',`Type at least ${FMT[k].need} words, or your test is not evaluated.`,'Type the whole passage at least once. If you finish early, start it again from the beginning.','The same standard applies to every category.','The test is qualifying. Its marks are not added to your merit score.']});
const BR={ssc:'SSC',rrb:'RRB'};

/* ---------- passages ---------- */
const cutTo=(p,lo,hi,size)=>{if(size(p)<=hi)return size(p)>=lo?p:null;let best=null;for(const m of p.matchAll(/[.!?।]["')]?(?=\s)/g)){const s=p.slice(0,m.index+m[0].length),n=size(s);if(n>=lo&&n<=hi)best=s;if(n>=lo&&size===wc)break}return best};
const wc=p=>p.split(/\s+/).length,kc=p=>p.length;
const POOL={};
function pool(id){if(POOL[id])return POOL[id];const P=PASSAGES,S=x=>P.filter(p=>(p.s||'').startsWith(x)),own=P.filter(p=>!p.s),ch=[...S('CHSL previous'),...S('CHSL Mains')],cg=[...S('CGL previous'),...S('CGL Mains')];let a=[];
 const mk=(l,lo,hi,size=kc)=>l.map(p=>({...p,p:cutTo(p.p,lo,hi,size)})).filter(p=>p.p);
 if(id==='cgl')a=[...mk(cg,1850,2170),...mk(own,1850,2170)];
 else if(id==='chsl-ldc')a=[...mk(ch,1640,1860),...mk(S('CGL Mains').filter(p=>kc(p.p)<1850),1640,1860)];
 else if(id==='chsl-deo')a=mk([...ch,...cg],1990,2210);
 else if(id==='chsl-deoa'){const l=mk([...S('CHSL Mains'),...S('CHSL previous')],1750,2210),u=new Set();for(const x of l){if(u.has(x.id))continue;const y=l.find(y=>y!==x&&!u.has(y.id)&&kc(x.p)+kc(y.p)>=3700&&kc(x.p)+kc(y.p)<=4000);if(y){u.add(x.id);u.add(y.id);a.push({id:x.id+'+'+y.id,t:x.t+' and '+y.t.replace(/^.*?(\d+)$/,y.s===x.s?'$1':y.t),p:x.p+' '+y.p,s:'Long passages'})}}}
 else if(id==='ntpc')a=mk([...own,...cg,...ch],300,315,wc);
 else if(id==='chsl-hi')a=PASSAGES_HI.map(p=>({...p}));
 else if(id==='ntpc-hi')a=mk(PASSAGES_HI,250,268,wc);
 else a=[...own,...cg,...ch];
 return POOL[id]=a.map(p=>({...p,s:p.s||(/hi$/.test(id)?'Hindi passages':'General passages')}))}
let VOC=null;const vocab=()=>VOC||=new Set([...PASSAGES,...PASSAGES_HI].flatMap(p=>p.p.split(/\s+/)).map(w=>coreW(w).toLowerCase()));
const typeTitle=h=>{const f=FMT[h.f],p=(h.f?pool(h.f):PASSAGES).find(x=>x.id===h.key);return (f?f.ex+' typing: ':'Typing: ')+(p?.t||'')};
const typeBest=(f,id)=>hist().filter(h=>h.kind==='typing'&&(h.f||'free')===f&&h.key===id);

/* ---------- pages ---------- */
const TC=[['Typing','typing']];
function typing(rail){const card=k=>{const f=FMT[k];return `<a class="tile ty-t ${f.b==='rrb'?'rail-t':''}" href="#/typing/${k}">${ic('key')}<h3>${f.t}</h3><span class="mute small num">${f.min} min, ${f.wpm} WPM, ${pool(k).length} passages</span></a>`};
 const ssc=`<section><div class="head"><h2>SSC</h2><span class="mute small">Backspace allowed, marked by error percentage</span></div><div class="tiles wide">${['cgl','chsl-ldc','chsl-hi','chsl-deo','chsl-deoa'].map(card).join('')}</div></section>`,rrb=`<section><div class="head"><h2>RRB NTPC</h2><span class="mute small">Backspace locked, marked by net speed</span></div><div class="tiles wide">${['ntpc','ntpc-hi'].map(card).join('')}</div></section>`;
 shell(`${pageHead([['Home',''],...(rail?[['RRB','rrb']]:[]),['Typing']],'Typing tests','Each test copies the exam: its time limit, passage length, keyboard rules and marking.')}${rail?rrb+ssc:ssc+rrb}
 <section><div class="head"><h2>Free practice</h2></div><div class="tiles wide">${tile('typing/free','repeat','Practise any passage',`1 to 15 minutes, ${PASSAGES.length} passages`)}</div></section>
 <section><div class="head"><h2>The formats side by side</h2></div>${cmpTable()}</section>`,rail?'rrb':'typing','Typing')}
const tbl=(h,r)=>`<div class="tw"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(x=>`<tr>${x.map((y,i)=>i?`<td>${y}</td>`:`<th scope="row">${y}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const cmpTable=()=>tbl(['Test','Time','Speed','Length','Backspace','To qualify'],Object.values(FMT).map(f=>[f.t,f.min+' min',f.wpm+' WPM',f.need?`at least ${f.need} words`:f.keys+' keys',f.lock?'Locked':'Allowed',f.b==='rrb'?`${f.wpm} WPM net`:f.std?'20 / 25 / 30% errors, or 5 / 7 / 10% for some posts':'5 / 7 / 10% errors']));
const chipset=(name,cur,list)=>`<div class="chips" role="group">${list.map(([v,l])=>`<button class="chip" data-set="${name}" data-v="${v}" aria-pressed="${String(v)===String(cur)}">${l}</button>`).join('')}</div>`;
const pref=()=>({cat:store.get('ty:cat','ur'),std:store.get('ty:std','std'),pwd:store.get('ty:pwd','no'),lay:store.get('ty:lay','inscript')});
const limitOf=(f,o)=>(f.std&&o.std==='std'?STD:LOW)[o.cat];
const mins=(f,o)=>f.min+(f.extra&&o.cat==='sc'&&o.pwd==='yes'?f.extra:0);
const markRows={ssc:[['Word or figure left out','Full'],['Wrong word or figure','Full'],['Extra word or figure','Full'],['Spelling mistake inside a word','Half'],['Two letters swapped, such as teh','Half'],['Missing or extra space, such as inthe','Half'],['Capital or small letter wrong','Half'],['Punctuation missing or wrong','Half']],rrb:[['Word or figure left out','Full'],['Wrong word or figure','Full'],['Extra word or figure','Full'],['Spelling mistake inside a word, including swapped letters','Full'],['Missing or extra space','Half'],['Capital or small letter wrong','Half'],['Punctuation missing or wrong','Half']]};
const postInfo={
 cgl:`<h3>Which limit applies to your post</h3>${tbl(['Posts','UR','OBC / EWS','SC / ST / ESM / PwD'],[['Most posts: ASO in IB and Railways, Inspector of Income Tax, Sub-Inspector in CBI, Auditor, Accountant','20%','25%','30%'],['Tax Assistant (CBDT, CBIC), UDC / SSA, Executive Assistant (CBIC), Assistant / ASO in CSS, MEA, AFHQ, Inspector (Central Excise, Preventive Officer, Examiner)','5%','7%','10%']])}<p class="mute">PwD candidates who are allowed extra time get 20 minutes. Candidates with both arms affected, visual handicap or cerebral palsy are exempt with a medical certificate.</p>`,
 chsl:`<h3>Error limits</h3>${tbl(['Category','Most errors allowed','Accuracy needed'],[['UR','5%','95%'],['OBC / EWS','7%','93%'],['SC / ST / ESM / PwD','10%','90%']])}<p class="mute">PwD candidates who are allowed extra time get about 5 more minutes. Candidates with both arms affected, visual handicap or cerebral palsy are exempt with a medical certificate.</p>`,
 ntpc:`<h3>Which graduate posts need typing</h3>${tbl(['Post','Stage after CBT 2'],[['Senior Clerk cum Typist (Level 5)','Typing test'],['Junior Account Assistant cum Typist (Level 5)','Typing test'],['Station Master, Traffic Assistant (Level 6)','CBAT, no typing'],['Goods Train Manager (Level 5)','None'],['Chief Commercial cum Ticket Supervisor (Level 6)','None']])}<p class="mute">Candidates are called at 8 times the vacancies. Blindness or low vision, cerebral palsy and a disability affecting both arms are exempt with a certificate.</p>`};
function formula(f){return f.b==='ssc'?`<p class="fml">Error % = (full mistakes + half mistakes × 0.5) ÷ words in the passage × 100</p><p>Words you do not reach count as left out, so an unfinished passage raises your error percentage. A skipped line costs one full mistake for every word in it. Aim to finish 2 minutes early and look for skipped lines.</p>`
 :`<p class="fml">Total mistakes = full + half × 0.5<br>Counted mistakes = total mistakes − 5% of words typed<br>Net WPM = (words typed − counted mistakes × 10) ÷ 10</p><p>Example: 400 words with 30 mistakes. 5% of 400 is 20, so 10 mistakes count and 100 words come off. (400 − 100) ÷ 10 = 30 WPM.</p><p>Typing 380 to 420 words gives you room for 19 to 21 free mistakes.</p>`}
function typeFmt(id){if(id==='free')return typeFree();const f=FMT[id];if(!f)return lost();const o=pref(),P=pool(id);
 const draw=()=>{const o=pref(),L=limitOf(f,o);
 shell(`${pageHead([['Home',''],...TC,[f.t]],f.t,f.s+'. '+f.goal+'.')}
 <section class="panel pad kv num"><div><b>${mins(f,o)} min</b>Time</div><div><b>${f.wpm} WPM</b>${f.need?'Net speed':'Speed needed'}</div><div><b>${f.need?f.need+' words':f.keys}</b>${f.need?'Minimum to type':'Key depressions'}</div><div><b>${f.need?'5%':L+'%'}</b>${f.need?'Mistakes ignored':'Error limit for you'}</div><div><b>${f.lock?'Locked':'Allowed'}</b>Backspace</div></section>
 ${f.b==='ssc'||f.lang==='hi'?`<section class="panel pad tset">${f.b==='ssc'?`<div><h3>Your category</h3>${chipset('cat',o.cat,CATS)}</div>`:''}${f.std?`<div><h3>Your post</h3>${chipset('std',o.std,[['std','Most posts'],['strict','Posts with the strict limit']])}</div>`:''}${f.extra&&o.cat==='sc'?`<div><h3>Extra time for eligible PwD</h3>${chipset('pwd',o.pwd,[['no','No'],['yes',`Yes, ${f.min+f.extra} minutes`]])}</div>`:''}${f.lang==='hi'?`<div><h3>Hindi keyboard</h3>${chipset('lay',o.lay,LAY)}<p class="mute small" style="margin-top:.5rem">${LAY.find(l=>l[0]===o.lay)[2]}${o.lay==='own'?'':' <button class="lk" data-chart>See the keys</button>'}</p></div>`:''}</section>`:''}
 ${f.b==='rrb'?`<section class="tip"><h3>Check your notification first</h3><p>The 2026 notices (CEN 06/2026 and 07/2026) dropped this typing test. Typing is assessed after joining instead. This format follows the earlier notices, where the test was held.</p></section>`:''}
 <section><div class="head"><h2>Passages</h2><span class="mute small num">${P.length}</span></div>${[...new Set(P.map(p=>p.s))].map(S=>`<h3 class="gh">${S}</h3><div class="rows">${P.filter(p=>p.s===S).map(p=>{const b=typeBest(id,p.id),q=b.filter(h=>h.pass).length;return `<div class="row"><div><h3 ${f.lang==='hi'?'lang="hi"':''}>${esc(p.t)}</h3><div class="meta num"><span>${N(wc(p.p))} words</span><span>${N(kc(p.p))} keys</span>${b.length?`<span class="${q?'score':''}">${q?'Qualified':'Tried'} ${f.b==='rrb'?'· best '+r2(Math.max(...b.map(h=>h.net)))+' WPM':'· lowest error '+r2(Math.min(...b.map(h=>h.err)))+'%'}</span>`:''}</div></div><span class="rb">${anBtn(p.id,p.t,id)}<button class="btn sm pri" data-type="${p.id}" aria-label="Start ${esc(p.t)}">Start</button></span></div>`}).join('')}</div>`).join('')}</section>
 <section class="info"><div class="panel pad"><h2>On exam day</h2><ol>${f.flow.map(x=>`<li>${x}</li>`).join('')}</ol></div><div class="panel pad"><h2>Rules</h2><ul>${f.rules.map(x=>`<li>${x}</li>`).join('')}</ul></div></section>
 <section class="panel pad info1"><h2>How mistakes are counted</h2>${tbl(['Mistake','Counts as'],markRows[f.mark])}${formula(f)}<p class="mute">A misspelt word that turns into another real word, such as their for there, counts as a wrong word. This site decides that with a word list, so the exam checker can differ on a few words.</p></section>
 <section class="panel pad info1">${postInfo[id==='cgl'?'cgl':f.b==='rrb'?'ntpc':'chsl']}<p class="mute">Check your own notification before the exam, because posts and limits can change.</p></section>`,'typing',f.t);
 $('main').onclick=e=>{const c=e.target.closest('[data-set]');if(c){const y=scrollY,k=c.dataset.set,v=c.dataset.v;store.set('ty:'+k,v);draw();scrollTo(0,y);$(`[data-set="${k}"][data-v="${v}"]`)?.focus({preventScroll:true});return}if(e.target.closest('[data-chart]'))return chart(pref().lay);const s=e.target.closest('[data-type]');if(s){fsEnter();begin(id,P.find(p=>p.id===s.dataset.type))}}};draw()}
function chart(l){const rows=['`1234567890-=','qwertyuiop[]\\',"asdfghjkl;'",'zxcvbnm,./'],up='~!@#$%^&*()_+QWERTYUIOP{}|ASDFGHJKL:"ZXCVBNM<>?',lo=rows.join(''),g=c=>l==='inscript'?INS[c]||(/[\d(),.-]/.test(c)?c:''):KH[c]?KH[c].replace(' ','्')+'्':KF[c]?KF[c].replace(' ','्'):c==='k'?'ा':c==='f'?'ि':c==='z'?'्र':c==='Z'?'र्':c==='~'?'्':c==='+'?'़':KM[c]||KP[c]||(/\d/.test(c)?c:'');
 dialog(`<h2>${LAY.find(x=>x[0]===l)[1]}</h2><p class="mute">Large letter: the key alone. Small letter above it: with Shift.${l==='kruti'?' Type ि before its letter and र् after it. A half letter becomes full with the k key.':''}</p><div class="kbd" lang="hi">${rows.map(r=>`<div>${[...r].map(c=>`<span><i>${esc(c)}</i><small>${esc(g(up[lo.indexOf(c)]))}</small><b>${esc(g(c))}</b></span>`).join('')}</div>`).join('')}</div>${l==='kruti'?'<p class="mute">Alt codes work on Windows too: Alt+0161 for ँ and Alt+0197 for ऊ.</p>':''}<div class="acts"><button class="btn pri" data-close="">Close</button></div>`,true)}
const MIN=[1,2,5,10,15];
function typeFree(){const m=store.get('tmin',10),P=pool('free');shell(`${pageHead([['Home',''],...TC,['Free practice']],'Free typing practice','The clock starts with your first key. If you finish the passage early, it repeats.')}
 <section class="panel pad tset"><div><h3>Time</h3><div class="chips">${MIN.map(x=>`<button class="chip num" data-min="${x}" aria-pressed="${x===m}">${x} min</button>`).join('')}</div></div><div class="chips" style="gap:1.4rem"><label class="ck"><input type="checkbox" id="hl" ${store.get('thl',true)?'checked':''}><span>Highlight the current word</span></label><label class="ck"><input type="checkbox" id="bs" ${store.get('tbs',true)?'checked':''}><span>Allow Backspace</span></label></div></section>
 ${[...new Set(P.map(p=>p.s))].map(S=>`<section><h2 style="margin-bottom:.7rem">${S}</h2><div class="rows">${P.filter(p=>p.s===S).map(p=>{const b=typeBest('free',p.id).sort((a,b)=>b.net-a.net)[0];return `<div class="row"><div><h3>${p.t}</h3><div class="meta num"><span>${N(p.p.length)} keys</span>${b?`<span class="score">Best ${r2(b.net)} WPM</span>`:''}</div></div><span class="rb">${anBtn(p.id,p.t,'free')}<button class="btn sm pri" data-type="${p.id}" aria-label="Start ${p.t}">Start</button></span></div>`}).join('')}</div></section>`).join('')}`,'typing','Free typing practice');
 $('main').onclick=e=>{const c=e.target.closest('[data-min]');if(c){store.set('tmin',+c.dataset.min);$$('[data-min]').forEach(x=>x.setAttribute('aria-pressed',x===c))}const s=e.target.closest('[data-type]');if(s){fsEnter();live('free',P.find(p=>p.id===s.dataset.type))}};
 $('#hl').onchange=e=>store.set('thl',e.target.checked);$('#bs').onchange=e=>store.set('tbs',e.target.checked)}

/* ---------- before the live test ---------- */
const leave=async id=>{if(T)clearInterval(T.iv);T=null;await fsExit();typeFmt(id)};
function begin(id,p){const f=FMT[id];if(f.b==='rrb')warm(id,p);else keyCheck(id,p)}
const clockBox=(l,v)=>`<div class="clock"><small>${l}</small><span id="clk" role="timer">${fmt(v)}</span></div>`;
/* seconds left, by the real clock */
function countdown(sec,tick,end){const t=T,till=Date.now()+sec*1e3;t.iv=setInterval(()=>{const l=(till-Date.now())/1e3;t.left=l;const c=$('#clk');if(c)c.textContent=fmt(Math.ceil(l));$('.clock')?.classList.toggle('low',l<=30);tick?.(l);if(l<=0){clearInterval(t.iv);end()}},200)}
const KB=[['Backquote:`','Digit1:1','Digit2:2','Digit3:3','Digit4:4','Digit5:5','Digit6:6','Digit7:7','Digit8:8','Digit9:9','Digit0:0','Minus:-','Equal:=','Backspace:Backspace:w'],['KeyQ:Q','KeyW:W','KeyE:E','KeyR:R','KeyT:T','KeyY:Y','KeyU:U','KeyI:I','KeyO:O','KeyP:P','BracketLeft:[','BracketRight:]','Backslash:\\'],['KeyA:A','KeyS:S','KeyD:D','KeyF:F','KeyG:G','KeyH:H','KeyJ:J','KeyK:K','KeyL:L','Semicolon:;',"Quote:'",'Enter:Enter:w'],['ShiftLeft:Shift:w','KeyZ:Z','KeyX:X','KeyC:C','KeyV:V','KeyB:B','KeyN:N','KeyM:M','Comma:,','Period:.','Slash:/','ShiftRight:Shift:w'],['Space:Spacebar:s']];
function keyCheck(id,p){const f=FMT[id],o=pref();T={iv:0};document.body.className='exam';document.title='Keyboard check · freepsc';const all=KB.flat().length,seen=new Set();
 app.innerHTML=`<div class="ex">${exHead('Keyboard check',f.t,'')}<div class="exs"><span class="mute">Step 1 of 2. This part is not marked.</span><span class="sp"></span><button class="lk" data-t="exit">Exit</button></div><div class="ins"><div class="panel"><p>Press every key once. Each key turns green when it works.</p><div class="kbd chk" aria-hidden="true">${KB.map(r=>`<div>${r.map(k=>{const m=k.match(/^(\w+):(.+?)(?::(w|s))?$/);return `<span data-k="${m[1]}" class="${m[3]||''}">${esc(m[2])}</span>`}).join('')}</div>`).join('')}</div><p class="num" role="status" id="kc">0 of ${all} keys checked</p><textarea id="inp" rows="3" aria-label="Try typing here" placeholder="Try typing here" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off"></textarea>
 <ul><li>The clock starts as soon as you press Start the test. You have ${mins(f,o)} minutes.</li><li>You will be marked as ${CATS.find(c=>c[0]===o.cat)[1]}, with up to ${limitOf(f,o)}% errors allowed.</li><li>Backspace works. Pasting does not.</li></ul></div></div><footer class="exf"><span class="sp"></span><button class="btn go" data-t="go">Start the test</button></footer></div>`;
 const i=$('#inp');i.focus();i.onpaste=i.ondrop=e=>e.preventDefault();if(f.lang==='hi')hindi(i,o.lay,false);
 $('.ex').addEventListener('keydown',e=>{if(e.code==='Tab')return;const k=$(`[data-k="${e.code}"]`);if(!k)return;k.classList.add('on');seen.add(e.code);$('#kc').textContent=seen.size===all?`All ${all} keys work`:`${seen.size} of ${all} keys checked`},true);
 $('.ex').addEventListener('click',e=>{const b=e.target.closest('[data-t]')?.dataset.t;if(b==='exit')leave(id);else if(b==='go')live(id,p)})}
function warm(id,p){const f=FMT[id],o=pref(),txt=f.lang==='hi'?'यह अभ्यास का समय है। इस भाग की जांच नहीं होगी। सभी कुंजियों को दबाकर देखें और उंगलियों को सही स्थान पर रखें। मुख्य परीक्षा में गलती सुधारने की सुविधा नहीं मिलेगी।':'This is the practice minute. Nothing you type here is marked. Check that every key works, find your finger positions and settle into a steady rhythm. In the live test you cannot correct a word after you type it.';
 T={iv:0};document.body.className='exam';document.title='Practice minute · freepsc';
 app.innerHTML=`<div class="ex">${exHead('Practice minute',f.t,clockBox('Practice left',60))}<div class="exs"><span class="mute">Part 1 of 3. This part is not marked.</span><span class="sp"></span><button class="lk" data-t="exit">Exit</button></div><div class="ty"><div id="src" tabindex="0" ${f.lang==='hi'?'lang="hi"':''}>${txt}</div><textarea id="inp" aria-label="Practise here" placeholder="Practise here" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off"></textarea></div><footer class="exf"><span class="mute">Backspace is already locked, as it will be in the live test.</span><span class="sp"></span><button class="btn" data-t="skip">Skip to the break</button></footer></div>`;
 const i=$('#inp');i.focus();lock(i,o,f);countdown(60,null,()=>rest(id,p));
 $('.ex').addEventListener('click',e=>{const b=e.target.closest('[data-t]')?.dataset.t;if(b==='exit')leave(id);else if(b==='skip'){clearInterval(T.iv);rest(id,p)}})}
function rest(id,p){const f=FMT[id];T={iv:0};app.innerHTML=`<div class="ex">${exHead('Break',f.t,clockBox('Starts in',30))}<div class="exs"><span class="mute">Part 2 of 3</span><span class="sp"></span><button class="lk" data-t="exit">Exit</button></div><div class="ins"><div class="panel"><h2>The live test starts when this clock reaches zero</h2><ul><li>10 minutes, and at least ${f.need} words.</li><li>Backspace, Delete, arrow keys and the mouse are locked.</li><li>If you finish the passage, start it again from the beginning.</li><li>If you make a mistake, keep typing.</li></ul></div></div><footer class="exf"><span class="sp"></span><button class="btn go" data-t="go">Start now</button></footer></div>`;
 $('[data-t=go]').focus();countdown(30,null,()=>live(id,p));$('.ex').addEventListener('click',e=>{const b=e.target.closest('[data-t]')?.dataset.t;if(b==='exit')leave(id);else if(b==='go'){clearInterval(T.iv);live(id,p)}})}

/* ---------- typing box ---------- */
/* Hindi keys. Kruti Dev keeps the raw keys, so it only edits at the end of the text. */
function hindi(i,lay,locked){if(lay==='own')return;let raw='';const end=()=>i.setSelectionRange(i.value.length,i.value.length);
 i.addEventListener('beforeinput',e=>{if(lay==='inscript'){if(e.inputType!=='insertText'||!e.data||!/^[\x20-\x7e]+$/.test(e.data))return;e.preventDefault();const s=[...e.data].map(c=>INS[c]??c).join('');i.setRangeText(s,i.selectionStart,i.selectionEnd,'end');i.dispatchEvent(new Event('input'));return}
  e.preventDefault();if(e.inputType==='insertText'&&e.data)raw+=e.data;else if(/insertLineBreak|insertParagraph/.test(e.inputType))raw+=' ';else if(/^delete/.test(e.inputType)&&!locked){if(/Word/.test(e.inputType))raw=raw.replace(/\S*\s*$/,'');else if(i.selectionStart===0&&i.selectionEnd===i.value.length&&i.value)raw='';else raw=raw.slice(0,-1)}else return;
  i.value=kruti(raw);end();i.scrollTop=i.scrollHeight;i.dispatchEvent(new Event('input'))});
 if(lay==='kruti'){i.addEventListener('keydown',e=>{if(/^(Arrow|Home|End|Page)/.test(e.key))e.preventDefault()});i.addEventListener('mouseup',()=>i.selectionStart===i.selectionEnd&&end())}}
/* RRB rule: no editing keys, no moving the cursor, nothing removed */
function lock(i,o,f){let last='',ime=false;const end=()=>i.setSelectionRange(i.value.length,i.value.length);
 i.addEventListener('keydown',e=>{if(/^(Backspace|Delete|Arrow|Home|End|Page|Insert)/.test(e.key)||(e.ctrlKey||e.metaKey)&&!e.altKey)e.preventDefault()});
 i.addEventListener('beforeinput',e=>{if(/^(delete|history|insertFrom|insertReplacement)/.test(e.inputType)){e.preventDefault();e.stopImmediatePropagation();return}if(!ime&&(i.selectionStart!==i.value.length||i.selectionEnd!==i.value.length))end()});
 for(const n of['mousedown','dblclick','contextmenu','dragstart'])i.addEventListener(n,e=>{e.preventDefault();i.focus();end()});
 i.addEventListener('compositionstart',()=>ime=true);i.addEventListener('compositionend',()=>{ime=false;last=i.value});
 i.addEventListener('select',()=>{if(!ime&&i.selectionStart!==i.selectionEnd)end()});i.addEventListener('focus',end);
 i.onpaste=i.ondrop=i.oncut=e=>e.preventDefault();if(f?.lang==='hi')hindi(i,o.lay,true);
 /* phone keyboards can delete without asking first; put the text back */
 i.addEventListener('input',()=>{if(!ime&&i.value.length<last.length&&!(f?.lang==='hi'&&o.lay==='kruti')){i.value=last;end()}else if(!ime)last=i.value})}
function live(id,p){const free=id==='free',f=free?{t:'Free practice',lang:'en',mark:'ssc'}:FMT[id],o=pref(),min=free?store.get('tmin',10):mins(f,o),locked=free?!store.get('tbs',true):!!f.lock,hl=free&&store.get('thl',true),again=free||f.b==='rrb';
 if(T)clearInterval(T.iv);const base=p.p.split(/\s+/),reps=again?Math.max(2,Math.ceil(min*140/base.length)):1,words=again?Array(reps).fill(base).flat():base;
 T={iv:0,id,p,f,o,min,total:min*60,left:min*60,words,base:base.length,again};document.body.className='exam';document.title='Typing · freepsc';
 const shown=free?words:base;
 app.innerHTML=`<div class="ex">${exHead(p.t,free?'Free practice':f.t,clockBox('Time left',T.left))}<div class="exs num"><span class="mute" id="ts">${free?'Start typing to begin the clock':locked?'Editing keys are locked':'Backspace is allowed'}</span><span class="sp"></span><button class="lk" data-t="exit">Exit</button></div><div class="ty"><div id="src" aria-label="Passage" tabindex="0" ${f.lang==='hi'?'lang="hi"':''}>${hl?shown.map((w,i)=>`<span data-w="${i}">${esc(w)}</span>`).join(' '):esc(shown.join(' '))}</div><textarea id="inp" ${f.lang==='hi'?'lang="hi"':''} aria-label="Type the passage here" placeholder="Type here" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" data-gramm="false"></textarea></div><footer class="exf">${free?'<button class="btn" data-t="again">Restart</button>':`<span class="mute small foot-n">${f.b==='rrb'?'Finished the passage? Start it again from the beginning.':'Submits by itself when time ends.'}</span>`}<span class="sp"></span><button class="btn go" data-t="done">Submit</button></footer></div>`;
 const inp=$('#inp'),src=$('#src'),t=T;let prev=0;inp.focus();
 if(locked)lock(inp,o,f);else{inp.onpaste=inp.ondrop=e=>e.preventDefault();if(f.lang==='hi')hindi(inp,o.lay,false)}
 const upd=()=>{const v=inp.value,k=v.split(/\s+/),i=v.trim()?k.length-1:0;if(hl){for(let j=Math.max(0,Math.min(i,prev)-1);j<=Math.max(i,prev)&&j<src.children.length;j++)src.children[j].className=j<i?([-1,0,1].some(x=>k[j+x]===words[j])?'done':'bad'):j===i?'cur':'';prev=i;const el=src.children[i];if(el){const y=el.offsetTop-src.offsetTop;if(y>src.scrollTop+src.clientHeight*.55||y<src.scrollTop)src.scrollTop=y-30}}};upd();
 const go=()=>countdown(t.total,l=>{if(free){const m=(t.total-l)/60;$('#ts').textContent=`${Math.round(inp.value.length/5/Math.max(m,.05))} WPM, ${inp.value.length} keys`}},()=>typeEnd(true));
 inp.addEventListener('input',()=>{if(T!==t)return;if(free&&!t.on){t.on=1;go()}upd()});if(!free)go();
 $('.ex').addEventListener('click',async e=>{const b=e.target.closest('[data-t]')?.dataset.t;if(!b)return;
  if(b==='again'){clearInterval(t.iv);live(id,p)}
  else if(b==='exit'){if(!inp.value.trim()||await dialog('<h2>Leave this test?</h2><p>What you typed will not be marked.</p><div class="acts"><button class="btn" data-close="">Keep typing</button><button class="btn pri" data-close="y">Leave</button></div>')==='y'){if(T===t)leave(id)}else inp.focus()}
  else if(!inp.value.trim())toast('Type something before you submit.');
  else if(free||await dialog(`<h2>Submit now?</h2><p>In the exam the test submits itself when time ends.${f.b==='rrb'?` Typing more words raises your net speed.`:' Words you have not typed count as left out.'}</p><div class="acts"><button class="btn" data-close="">Keep typing</button><button class="btn pri" data-close="y">Submit</button></div>`)==='y'){if(T===t)typeEnd(false)}else inp.focus()})}
async function typeEnd(timeUp){if(!T)return;const t=T;T=null;clearInterval(t.iv);$$('dialog').forEach(d=>d.close());let raw=$('#inp').value;
 /* a word cut off by the clock is dropped where the passage repeats */
 if(timeUp&&t.again&&raw&&!/\s$/.test(raw)){const w=raw.split(/\s+/),l=w.at(-1),n=w.length-1;if(n>0&&!t.words.slice(Math.max(0,n-8),n+9).includes(l)&&t.words.slice(Math.max(0,n-8),n+9).some(x=>x.startsWith(l)))raw=raw.slice(0,raw.length-l.length)}
 const r=markTyping(raw,t.words,{mode:t.f.mark,tail:t.again,vocab:vocab()}),used=Math.max(1,t.total-Math.max(0,t.left)),chars=raw.trim().length,gross=chars/5/(used/60);
 const h={id:Date.now().toString(36),key:t.p.id,kind:'typing',at:Date.now(),used:Math.round(used),min:t.min,chars,words:r.typed,gross:Math.round(gross*10)/10,full:r.full,half:r.half,c:r.c,tot:r.total};
 if(t.id!=='free')h.f=t.id;
 if(t.f.b==='rrb'){const x=rrbNet(r);Object.assign(h,{net:Math.round(x.net*100)/100,err:r.typed?r.mist/r.typed*100:0,whole:r.end>=t.base,pass:r.typed>=t.f.need&&r.end>=t.base&&x.net+1e-9>=t.f.wpm})}
 else if(t.id==='free')Object.assign(h,{net:Math.max(0,Math.round((chars/5-r.mist)/(used/60)*10)/10),err:r.typed?Math.min(100,r.mist/r.typed*100):0});
 else{const err=sscErr(r);Object.assign(h,{net:Math.max(0,Math.round((chars/5-r.mist)/(used/60)*10)/10),err,cat:t.o.cat,std:t.f.std?t.o.std:null,lim:limitOf(t.f,t.o),plen:t.p.p.length,pass:err<=limitOf(t.f,t.o)+1e-9})}
 addHist(h);
 const keep=[h.id,...store.get('ty:tr',[])];for(const x of keep.splice(60))store.del('tr:'+x);store.set('ty:tr',keep);store.set('tr:'+h.id,r.ops.map(x=>x[0]==='ok'?x[2]:x));
 await fsExit();location.hash='#/result/'+h.id}

/* ---------- result ---------- */
const KIND={omit:'Left out',wrong:'Wrong word',extra:'Extra word',spell:'Spelling',swap:'Letters swapped',space:'Spacing',caps:'Capital or small letter',punct:'Punctuation'};
function typeResult(h){const f=FMT[h.f],p=(h.f?pool(h.f):PASSAGES).find(x=>x.id===h.key)||{t:'Typing'},back='typing/'+(h.f||'free'),ops=store.get('tr:'+h.id),mist=h.full+h.half/2,rrb=f?.b==='rrb',mode=f?.mark||'ssc';
 const head=pageHead([['Home',''],...TC,...(f?[[f.t,back]]:[['Free practice','typing/free']]),['Result']],esc(p.t),f?f.t:'Free practice')+attBox(h);
 const kv=a=>`<div class="kv num">${a.map(([v,l])=>`<div><b>${v}</b>${l}</div>`).join('')}</div>`;
 let top;
 if(rrb){const free=h.words*.05,pen=Math.max(0,mist-free),why=h.words<f.need?`You typed ${h.words} words. At least ${f.need} are needed, so this test would not be evaluated.`:!h.whole?'You did not type the whole passage once, so this test would be disqualified.':h.pass?`Net speed is ${r2(h.net)} WPM. You needed ${f.wpm}.`:`Net speed is ${r2(h.net)} WPM. You needed ${f.wpm}.`;
  top=`<section class="panel pad vd ${h.pass?'ok':'no'}"><div><h2>${h.pass?'Qualified':'Not qualified'}</h2><p>${why}</p></div>${kv([[r2(h.net)+' WPM','Net speed'],[N(h.words),'Words typed'],[r2(mist),'Total mistakes'],[fmt(h.used),'Time used']])}</section>
  <section class="panel pad info1"><h2>How this was worked out</h2>${tbl(['Step','Result'],[['Words typed',`${N(h.words)} (minimum ${f.need})`],['Total mistakes',`${h.full} full + ${h.half} half × 0.5 = ${r2(mist)}`],['Free allowance, 5% of words typed',r2(free)],['Mistakes counted',`${r2(mist)} − ${r2(free)} = ${r2(pen)}`],['Words taken off, 10 for each',r2(pen*10)],['Net speed',`(${N(h.words)} − ${r2(pen*10)}) ÷ 10 = ${r2(h.net)} WPM`]])}</section>`}
 else if(f){const c=CATS.find(c=>c[0]===h.cat)[1];top=`<section class="panel pad vd ${h.pass?'ok':'no'}"><div><h2>${h.pass?'Qualified':'Not qualified'}</h2><p>Your error is ${r2(h.err)}%. The limit for ${c}${h.std?h.std==='std'?', most posts,':', strict-limit posts,':''} is ${h.lim}%.</p></div>${kv([[r2(h.err)+'%','Error'],[r2(h.gross)+' WPM','Typing speed'],[`${N(h.chars)} / ${N(h.plen)}`,'Keys typed'],[fmt(h.used),'Time used']])}</section>
  <section class="panel pad info1"><h2>How this was worked out</h2><p class="fml num">(${h.full} full + ${h.half} half × 0.5) ÷ ${N(h.tot)} words × 100 = ${r2(h.err)}%</p>${tbl([f.std?'Posts':'Limit',...CATS.map(c=>c[1])],(f.std?[['Most posts',STD],['Strict-limit posts',LOW]]:[['All posts',LOW]]).map(([n,L])=>[n,...CATS.map(([k])=>`<span class="tag ${h.err<=L[k]?'ok':'no'}">${L[k]}%: ${h.err<=L[k]?'qualified':'not qualified'}</span>`)]))}</section>`}
 else top=`<section class="panel pad">${kv([[r2(h.net)+' WPM','Net speed'],[r2(h.gross)+' WPM','Gross speed'],[r2(h.err)+'%','Mistakes'],[N(h.chars),'Keys'],[fmt(h.used),'Time used']])}</section>`;
 const c=h.c||{wrong:h.parts?.[0]||0,omit:h.parts?.[1]||0,extra:h.parts?.[2]||0,punct:h.half};
 let runs=[],cur=[];if(ops){const O=ops.map(x=>typeof x==='string'?['ok']:x);for(let i=0;i<=O.length;i++){if(O[i]?.[0]==='omit')cur.push(O[i][2]);else{if(cur.length>3)runs.push([cur,i>=O.length]);cur=[]}}}
 shell(`${head}${top}
 ${runs.length?`<section class="tip"><h3>${runs.some(r=>!r[1])?'Skipped text':'Unfinished passage'}</h3>${runs.map(([w,end])=>`<p>${end?`The last ${w.length} words were not typed`:`${w.length} words in a row were left out`}: “${esc(w.slice(0,8).join(' '))}${w.length>8?' ...':''}”</p>`).join('')}</section>`:''}
 <section><h2 style="margin-bottom:.7rem">Mistakes by type</h2><div class="rows">${Object.keys(KIND).filter(k=>c[k]!=null).map(k=>`<div class="row"><div><h3>${KIND[k]}</h3><div class="meta"><span>${HALF[mode].includes(k)?'Half mistake':'Full mistake'}</span></div></div><b class="num">${c[k]}</b></div>`).join('')}</div></section>
 ${ops?`<section><h2 style="margin-bottom:.7rem">Your text against the passage</h2><p class="mute" style="margin-bottom:.7rem">Red is what you typed or left out. Green is the passage.</p><div class="panel pad trn" ${f?.lang==='hi'?'lang="hi"':''}>${ops.map(x=>typeof x==='string'?esc(x):`<span title="${KIND[x[0]]}">${x[1]?`<del>${esc(x[1])}</del>`:''}${x[2]?x[0]==='omit'?`<del class="om">${esc(x[2])}</del>`:` <ins>${esc(x[2])}</ins>`:''}</span>`).join(' ')}</div></section>`:h.bad?.length?`<section><h2 style="margin-bottom:.7rem">Words to fix</h2><div class="chips">${h.bad.map(([a,b])=>`<span class="tag no">${a?esc(a):'missed'} ${b?'→ '+esc(b):'(extra)'}</span>`).join('')}</div></section>`:''}
 <div class="chips"><button class="btn pri" id="re">Type this again</button><a class="btn" href="#/${back}">All passages</a></div>`,'typing','Typing result');
 $('#re').onclick=()=>{const q=pool(h.f||'free').find(x=>x.id===h.key);if(!q)return;fsEnter();h.f?begin(h.f,q):live('free',q)}}
if(typeof module!=='undefined')module.exports={markTyping,rrbNet,sscErr,kruti,INS,KH,KF,KM,KP,kindOf,pool,FMT};
