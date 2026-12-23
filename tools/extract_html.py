"""Convert the SSC fieldbook / most-repeated / Blitz / prediction HTML sources to jakassc/data."""
import re,json,base64,os,glob,html,collections,subprocess
from html.parser import HTMLParser
G='google_drive/';OUT='jakassc/data/t/';I='jakassc/img/'
for d in('m','gs'):os.makedirs(I+d,exist_ok=True)
CAT=[]
def bank(s,i):
    m=re.search(r'<script[^>]*id="%s"[^>]*>(.*?)</script>'%i,s,re.S);return json.loads(m[1]) if m else None
def rd(f):return open(G+f,encoding='utf8').read()
def E(t):
    t=html.escape(str(t),quote=False)
    return t.replace('‹','<b>').replace('›','</b>').replace('«','<u>').replace('»','</u>')
def P(t):
    out=[];ul=0
    for l in str(t).split('\n'):
        l=l.strip()
        if not l:continue
        m=re.match(r'^[•●▪]\s*(.*)',l)
        if m:
            if not ul:out.append('<ul>');ul=1
            out.append('<li>'+E(m[1])+'</li>')
        else:
            if ul:out.append('</ul>');ul=0
            out.append('<p>'+E(l)+'</p>')
    if ul:out.append('</ul>')
    return ''.join(out)
def tab(rows,head=False):return '<table>'+''.join('<tr>'+''.join(('<th>%s</th>' if head and i==0 else '<td>%s</td>')%E(c) for c in r)+'</tr>' for i,r in enumerate(rows))+'</table>'
def save(id,qs,groups=None):
    o={'q':qs}
    if groups:o['g']=groups
    json.dump(o,open(OUT+id+'.json','w'),ensure_ascii=False,separators=(',',':'))
def base(q):
    r={'s':P(q['s']),'o':[E(x) for x in q['o']],'a':q['a']}
    if q.get('e'):r['e']=P(q['e'])
    for k in('te','note','d'):
        if q.get(k):r[k]=E(q[k])
    if q.get('studyOnly'):r['x']=1
    return r
def groups(t):return [('<h4>%s</h4>'%E(g['title']) if g.get('title') else '')+P(g.get('text','')) for g in t.get('groups',[])]
def add(id,g,title,n,mins,**k):CAT.append({'id':id,'g':g,'t':title,'n':n,'m':mins,**k})
# English
for i,t in enumerate(bank(rd('CGL-2026-English-Full-Topic-Tests.html'),'question-bank')):
    qs=[]
    for q in t['qs']:
        r=base(q)
        if q.get('g'):r['g']=q['g']-1
        qs.append(r)
    id=f'en-{i+1:02d}';save(id,qs,groups(t));add(id,'m-english',t['title'],len(qs),t['mins'],tip=t['tip'],te=t['te'])
# GS
s=rd('CGL-2026-GS-Full-Topic-Tests.html');d=bank(s,'question-bank');pl=bank(s,'source-plates')
sub={x['sid']:x['title'] for x in d['subjects']}
for i,t in enumerate(d['topics']):
    qs=[]
    for q in t['qs']:
        r=base(q)
        if q.get('grid'):r['s']+=tab(q['grid'],True)
        if q.get('etable') and r.get('e'):r['e']=r['e'].replace('<p>{TABLE}</p>',tab(q['etable']))
        if q.get('nt') is not None:r['te']=E(d['notes'][q['nt']])
        if q.get('ref'):r['r']=[[x[0],x[-1]] for x in q['ref']]
        if q.get('plate'):
            r['pl']=[]
            for k,u in enumerate(pl.get(str(q['gid']),[])):
                fn=f"gs/{q['gid']}-{k}.webp";open(I+fn,'wb').write(base64.b64decode(u.split(',',1)[1]));r['pl'].append(fn)
        qs.append(r)
    id=f'gs-{i+1:03d}';save(id,qs);add(id,'m-gs',t['title'],len(qs),t['mins'],sub=sub[t['sid']],tip=t['tip'],te=t['te'])
# Maths + Reasoning
s=rd('CGL-2026-Maths-and-Reasoning-Full-Topic-Tests.html');d=bank(s,'question-bank');px=bank(s,'plate-index')
im={m[1]:m[2] for m in re.finditer(r'<script[^>]*id="p-([mr]\d+)"[^>]*>([^<]*)</script>',s)}
print('plates',len(im),str(list(px.items()))[:0],{k:len(v) for k,v in px.items()})
used=set()
def blocks(v,k,alt):
    o=''
    for b in v if isinstance(v,list) else [v]:
        if isinstance(b,int):
            key=f'{k}{b}';raw=im[key].strip();raw=raw.split(',',1)[1] if raw.startswith('data:') else raw
            if key not in used:open(I+f'm/{key}.webp','wb').write(base64.b64decode(raw));used.add(key)
            z=px[k][b-SH] if isinstance(px[k],list) else px[k][str(b)];sc=(z[2] if len(z)>2 else 2.7)/1.5
            o+=f'<img src="img/m/{key}.webp" width="{round(z[0]/sc)}" height="{round(z[1]/sc)}" alt="{alt}" loading="lazy">'
        else:o+=P(b)
    return o
SH=0 if 'm0' in im else 1
rep={}
for t in d['topics']:
    qs=[]
    for q in t['qs']:
        k=t['k'];r=base(q)
        if q.get('vs'):r['s']=blocks(q['vs'],k,'Question figure')
        if q.get('vo'):
            r['o']=[blocks(v,k,'Option '+'ABCD'[j]) if v else r['o'][j] for j,v in enumerate(q['vo'])]
        if q.get('ve'):r['e']=blocks(q['ve'],k,'Solution')
        if q.get('reminder') and isinstance(q['reminder'],str):r['tip']=E(q['reminder'])
        if q.get('rep') is not None and isinstance(q['rep'],int):
            z=d['reps'][q['rep']];r['e']=r.get('e','')+'<p><b>Repeated idea: '+E(z['h'])+'</b></p>'+P(z['work'])
        qs.append(r)
    id=t['code'].lower();save(id,qs);add('%s'%id,'m-maths' if t['k']=='m' else 'm-reasoning',t['title'],len(qs),t['mins'],tip=t.get('tip'),te=t.get('te'))
print('used',len(used))
# Most repeated
for i,t in enumerate(bank(rd('SSC-Most-Repeated-English-and-GS.html'),'question-bank')):
    qs=[]
    for q in t['qs']:
        c=t['cards'][q['ci']] if q.get('ci') is not None and q['ci']<len(t['cards']) else {}
        q=dict(q);q['e']=q.get('why') or c.get('e','');q['te']=q.get('bt') or c.get('te','');q['d']=' / '.join(q['refs'])
        r=base(q)
        if q.get('g'):r['g']=q['g']-1
        if q['tag'] not in('QUESTION',):r['tag']=q['tag'].title()
        qs.append(r)
    id=f"mr-{t['k']}-{i+1:02d}";save(id,qs,groups(t));add(id,'rep-'+t['k'],t['title'],len(qs),t.get('mins') or round(len(qs)*.6),tip=t['tip'],te=t['te'])
# Blitz
class C(HTMLParser):
    K={'p','br','b','strong','i','em','u','sup','sub','table','tr','td','th','ul','ol','li','math','mrow','mi','mo','mn','mfrac','msup','msub','msqrt','mroot','mtext','mfenced','mstyle'}
    def __init__(s):super().__init__(convert_charrefs=True);s.o=[];s.skip=0
    def handle_starttag(s,t,a):
        a=dict(a)
        if t in('style','script','title'):s.skip+=1;return
        if t=='img':
            u=a.get('src','');st=a.get('style','') or '';w=a.get('width') or (re.search(r'width:\s*([\d.]+)',st) or [0,''])[1];h=a.get('height') or (re.search(r'height:\s*([\d.]+)',st) or [0,''])[1]
            num=lambda v:re.sub(r'[^\d.]','',str(v)).split('.')[0]
            URL.add(u);dim=(f' width="{num(w)}"' if num(w) else '')+(f' height="{num(h)}"' if num(h) else '')
            s.o.append(f'<img data-b="{html.escape(u.split("/")[-1])}"{dim} alt="figure">');return
        if t in s.K:s.o.append('<%s%s>'%(t,''.join(f' {k}="{a[k]}"' for k in('colspan','rowspan') if a.get(k))))
        elif t=='div':s.o.append('<br>')
    def handle_endtag(s,t):
        if t in('style','script','title'):s.skip=max(0,s.skip-1);return
        if t in s.K and t!='br':s.o.append(f'</{t}>')
    def handle_data(s,x):
        if not s.skip:s.o.append(html.escape(re.sub(r'\s+',' ',x),quote=False))
URL=set()
def clean(h,opt=False):
    c=C();c.feed(h);t=''.join(c.o).replace('\u200b','')
    for _ in range(4):t=re.sub(r'<(p|b|strong|i|em|u|sup|sub)>(\s|<br>)*</\1>','',t)
    t=re.sub(r'^(\s|<br>)+|(\s|<br>)+$','',t);t=re.sub(r'(<br>\s*){2,}','<br>',t)
    if opt:t=re.sub(r'</?p>',' ',t).strip()
    return re.sub(r'\\\(.*?68\^.*?\\\)','(2 sin 68°)/(cos 22°) − (2 cot 15°)/(5 tan 75°) − (3 tan 45° tan 20° tan 40° tan 50° tan 70°)/5',t)
for f in sorted(glob.glob(G+'TEST-*.html'),key=lambda f:int(re.search(r'\d+',f.split('/')[-1])[0])):
    s=open(f,encoding='utf8').read();i=s.index('const QUESTIONS = [');Q,_=json.JSONDecoder().raw_decode(s[i+18:]);n=int(re.search(r'\d+',f.split('/')[-1])[0])
    qs=[{'s':clean(q['question']),'o':[clean(q[f'option_{j}'],True) for j in(1,2,3,4)],'a':int(q['answer'])-1} for q in Q]
    for q in qs:
        if all(re.match(r'\(?%s\)\s*'%c,x,re.I) for c,x in zip('abcd',q['o'])):q['o']=[re.sub(r'^\(?[a-dA-D]\)\s*','',x) for x in q['o']]
        assert all(q['o']) and q['s'],(f,q)
    id=f'bz-{n:02d}';save(id,qs);add(id,'blitz',f'Blitz Maths Test {n}',len(qs),30,neg=0)
assert len({u.split('/')[-1] for u in URL})==len(URL)
json.dump({'base':'https://static-appxdb-v2.akamai.net.in/website/bulk_uploader_images/','files':sorted(u.split('/')[-1] for u in URL)},open('jakassc/data/blitz-images.json','w'))
print('blitz imgs',len(URL),{u.rsplit('/',1)[0] for u in URL})
# Prediction paper
s=rd('NTPC Graduate 2026 — Prediction Paper.html');i=s.index('const DATA = [');j=s.index('\n];',i)
js=s[i:j+3]+';console.log(JSON.stringify(DATA))';open('google_drive/pp.js','w').write(js)
D=json.loads(subprocess.check_output(['node','google_drive/pp.js']));by=collections.OrderedDict()
for q in D:by.setdefault(q['s'],[]).append({'s':P(q['q']),'o':[E(x) for x in q['o']],'a':q['a'],'e':P(q['e']),'tag':E(q.get('st') or q['t'])})
allq=[]
for k,v in by.items():
    for z,q in enumerate(v):
        if z==0:q['sec']=k
        allq.append(q)
save('pred-1',allq);add('pred-1','prediction','NTPC Graduate 2026 · Prediction Paper',len(allq),90,neg=1/3);print({k:len(v) for k,v in by.items()})
json.dump(CAT,open('google_drive/cat-h.json','w'),ensure_ascii=False)
print(collections.Counter(c['g'] for c in CAT))
