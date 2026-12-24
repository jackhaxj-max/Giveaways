"""Read the Selection Way computer PYQ PDF and write WORKDIR/pyq.json and WORKDIR/fig/*.webp.
Run: python tools/computer_pyq.py FILE.pdf WORKDIR   (needs pymupdf and pillow)"""
import sys,re,json,os,html,collections
import pymupdf
from PIL import Image
SRC,W=sys.argv[1:3];os.makedirs(W+'/fig',exist_ok=True);d=pymupdf.open(SRC)
BOLD={'7','43','49','87','89','90','91'};TOPICS=[]
def info(s):
    m=re.match(r'Type3 \((\d+)',s['font']);n=m[1] if m else ''
    return n,(n in BOLD or 'Bold' in s['font']),bool(m)
def rich(l,bold=True):
    base=max(s['size'] for s in l['spans']);y=max(s['origin'][1] for s in l['spans'] if s['size']>base*.9);o=''
    for s in l['spans']:
        t=html.escape(s['text'],quote=False).replace('\u00a0',' ')
        if s['size']<base*.85 and t.strip():
            dy=s['origin'][1]-y
            t=f'<sup>{t}</sup>' if dy<-1 else f'<sub>{t}</sub>' if dy>0.5 else t
        if bold and info(s)[1] and t.strip():t=re.sub(r'^(\s*)(.*?)(\s*)$',r'\1<b>\2</b>\3',t,flags=re.S)
        o+=t
    return o
plain=lambda l:''.join(s['text'] for s in l['spans']).replace('\u00a0',' ').strip()
class Para:
    """joins wrapped lines, keeps real line breaks"""
    def __init__(s):s.p=[];s.last=None
    def add(s,t,l,right=566,new=False,soft=False):
        t=t.strip();fw=len(re.sub('<[^>]+>','',t).split(' ')[0]) if t else 0
        if s.p and not new and isinstance(s.p[-1],list) and s.last and s.last+fw*5.6+(40 if soft else 12)>=right:s.p[-1][0]+=' '+t
        else:s.p.append([t])
        s.last=l['bbox'][2]
Q=[];cur=None;topic=0;st=None;log=collections.Counter()
def figs(page,pn,items,lines,cur,st):pass
for pn,page in enumerate(d):
    blocks=page.get_text('dict')['blocks'];lines=[];art=[]
    for b in blocks:
        if b['type']==1:
            r=b['bbox']
            if r[2]-r[0]<560:art.append(('img',r))
            continue
        for l in b['lines']:
            if not plain(l):continue
            if l['bbox'][1]>824:continue
            fs=[info(s) for s in l['spans'] if s['text'].strip()]
            sz=max(s['size'] for s in l['spans'])
            lines.append((l,any(f[2] for f in fs) and not all(f[0] in('49','50') for f in fs if f[2]),sz))
    # arrows and symbols that sit on the row of a text line belong to that line
    txt=[l for l,t,_ in lines if t]
    dr=None;seq=[]
    for l,t,sz in lines:
        if t:seq.append(('t',l))
        else:
            cy=(l['bbox'][1]+l['bbox'][3])/2
            same=[x for x in txt if x['bbox'][1]<cy<x['bbox'][3]]
            if same and not any(abs(cy-(z['bbox'][1]+z['bbox'][3])/2)<3 and z is not l for z,q,_ in lines if not q):log['stray symbol on a text row']+=1;seq.append(('t',l))
            else:seq.append(('f',l['bbox']))
    for k,r in art:seq.append(('f',r))
    tl=sorted(x[1]['bbox'][1] for x in seq if x[0]=='t')
    # place figures by height
    order=[x for x in seq if x[0]=='t'];F=[x[1] for x in seq if x[0]=='f'];groups={}
    for r in F:
        cy=(r[1]+r[3])/2
        prev=max([x[1]['bbox'][3] for x in order if x[1]['bbox'][3]<=cy+2] or [13]);nxt=min([x[1]['bbox'][1] for x in order if x[1]['bbox'][1]>=cy-2] or [819])
        groups.setdefault((round(prev,1),round(nxt,1)),[]).append(r)
    ev=[('t',x[1]) for x in order]
    for (a,b),rs in groups.items():
        i=next((i for i,x in enumerate(ev) if x[0]=='t' and x[1]['bbox'][1]>=b-1),len(ev));ev.insert(i,('f',(a,b,rs)))
    for kind,v in ev:
        if kind=='f':
            if cur is None or st in(None,'done'):continue
            a,b,rs=v
            if dr is None:dr=[x['rect'] for x in page.get_drawings()]
            box=pymupdf.Rect(rs[0])
            for r in rs:box|=pymupdf.Rect(r)
            for r in dr:
                if r.y0>=a-1 and r.y1<=b+1 and r.height<b-a+2 and r.width<545 and r.x0>=15 and r.x1<=580 and not(r.width<3 and r.height<3) and not(r.x0<32 and r.width<4):box|=r
            box=pymupdf.Rect(max(24,box.x0-5),max(a,box.y0-5),min(575,box.x1+5),min(b,box.y1+5))
            if box.height<6 or box.width<6:log['tiny figure']+=1;continue
            n=f'{cur["n"]:04d}-{len(cur["fig"])+1}';m=page.get_pixmap(clip=box,dpi=150);Image.frombytes('RGB',(m.width,m.height),m.samples).save(f'{W}/fig/{n}.webp',quality=72,method=6)
            tx=' '.join(plain(l) for l,t,_ in lines if not t and box.contains(pymupdf.Rect(l['bbox']).tl))
            cur['fig'].append([n,m.width,m.height,tx[:160]]);tag=('F',n,st)
            if st=='opt' and cur['o']:cur['o'][-1].p.append(tag)
            elif st=='stem':cur['s'].p.append(tag)
            elif st=='one':cur['e'].p.append(tag)
            else:cur['e'].p.append(tag)
            continue
        l=v;t=plain(l);x=l['bbox'][0]
        m=re.fullmatch(r'TOPIC\s+(\d+)',t)
        if m:topic=int(m[1]);st=None;cur=None;continue
        m=re.fullmatch(r'Q\.\s*(\d+)',t)
        if m and info(l['spans'][0])[0]=='87':
            cur={'n':len(Q)+1,'num':int(m[1]),'topic':topic,'page':pn+1,'x':'','s':Para(),'o':[],'a':None,'ca':'','e':Para(),'one':[],'fig':[]};Q.append(cur);st='tag';continue
        if cur is None:continue
        f0=info(l['spans'][0])[0]
        if st=='tag' and f0=='88' or f0=='88' and st=='stem' and not cur['s'].p:cur['x']+=(' ' if cur['x'] else '')+t;st='tag';continue
        if t.endswith('✔') and len(t)>1 and st=='opt':
            cur['a']=len(cur['o'])-1;l['spans']=[x for x in l['spans'] if '✔' not in x['text']] or l['spans']
            for x in l['spans']:x['text']=x['text'].replace('✔','')
            t=plain(l)
            if not t:continue
        if t=='✔':cur['a']=len(cur['o'])-1;continue
        m=re.fullmatch(r'\(([a-e])\)',t)
        if m and f0=='90':
            if ord(m[1])-97!=len(cur['o']):log['option order']+=1
            cur['o'].append(Para());st='opt';cur['ox']=x;
            continue
        if t.startswith('Correct Answer:'):cur['ca']=t[15:].strip();st='ca';continue
        if t.startswith('Explanation:'):st='e';cur['e'].add(rich(l).replace('<b>Explanation:</b>','').replace('<b>Explanation: ','<b>'),l,new=True);continue
        if t.startswith('Exam One-Liner'):st='one';continue
        if st in('tag','stem'):st='stem';cur['s'].add(rich(l,False),l);continue
        if st=='opt':
            cur['o'][-1].add(rich(l,False),l,right=(300 if cur['ox']<200 and any(True for _ in [0]) else 566));continue
        if st=='ca':cur['ca']+=' '+t;continue
        if st=='e':
            bul=x>44 and x<60;p=cur['e'].p
            newb=bul and not(p and p[-1] is not None and isinstance(p[-1],list) and p[-1][0].startswith('\x01') and cur['e'].last>520)
            cur['e'].add(('\x01' if newb else '')+rich(l).strip(),l,new=newb or (not bul and bool(p) and isinstance(p[-1],list) and p[-1][0].startswith('\x01')),soft=True);continue
        if st=='one':
            m=re.match(r'(\d+)\.\s*',t)
            if m and x<46:cur['one'].append(rich(l).strip())
            elif cur['one']:cur['one'][-1]+=' '+rich(l).strip()
            continue
fg=lambda n:f'\x02{n}\x02'
def out(P):
    r='';ul=False
    for x in P.p:
        if isinstance(x,tuple):r+=('</ul>' if ul else '')+fg(x[1]);ul=False;continue
        t=re.sub(r'\s+',' ',x[0]).replace('</b> <b>',' ').replace('</b><b>','').strip()
        if t.startswith('\x01'):r+=('' if ul else '<ul>')+f'<li>{t[1:].strip()}</li>';ul=True
        elif t:r+=('</ul>' if ul else '')+f'<p>{t}</p>';ul=False
    return r+('</ul>' if ul else '')
def unfold(stem,o,ca):
    """options printed as bare letters: put the real text from the question into the options"""
    if sorted(re.sub('<[^>]+>','',x) for x in o)!=list('ABCD'):return stem,o
    m=re.search(r'<p>A[.)]\s*(.+?)</p><p>B[.)]\s*(.+?)</p><p>C[.)]\s*(.+?)</p><p>D[.)]\s*(.+?)</p>$',stem)
    if not m:print('LETTERS?',stem[-300:]);return stem,o
    return stem[:m.start()],[m['ABCD'.index(x)+1].replace('</p><p>',' ') for x in o]
R=[]
for q in Q:
    o=[re.sub(r'^<p>|</p>$','',out(x)).replace('</p><p>',' ') for x in q['o']]
    stem=out(q['s'])
    if not o and '<sup>(a)</sup>' in stem:
        x=re.split(r'<p><sup>\([a-d]\)</sup>',stem);stem=x[0];o=[y.replace('</p>','').strip() for y in x[1:]]
    stem,o=unfold(stem,o,q['ca'])
    m=re.match(r'\(([a-e])\)',q['ca']);a=q['a'];b=ord(m[1])-97 if m else None
    if a!=b:log['tick and key differ']+=1;print('KEY?',q['page'],q['num'],a,q['ca'][:80])
    if len(o)!=4 or not all(o):log['options not 4']+=1;print('OPT?',q['page'],q['num'],[x[:30] for x in o])
    if not q['s'].p or not q['e'].p:log['no stem or solution']+=1;print('EMPTY?',q['page'],q['num'],bool(q['s'].p),bool(q['e'].p))
    R.append({'n':q['n'],'topic':q['topic'],'page':q['page'],'x':q['x'],'s':stem,'o':o,'a':b if b is not None else a,'ca':q['ca'],'e':out(q['e']),'one':[re.sub(r'\s+',' ',x).replace('</b> <b>',' ').replace('</b><b>','') for x in q['one']],'fig':q['fig']})
json.dump(R,open(W+'/pyq.json','w'),ensure_ascii=False)
print(len(R),dict(log),'figures',sum(len(q['fig']) for q in R),'one-liners',sum(len(q['one']) for q in R),collections.Counter(q['topic'] for q in R))
