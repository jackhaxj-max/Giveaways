"""Extract RRB NTPC papers (PDF answer keys / chapter books) to jakassc/data/t/*.json."""
import pymupdf as fitz, re, json, sys, collections, io, os
from PIL import Image, ImageChops, ImageDraw
SRC='google_drive/'; OUT='jakassc/data/t/'; IMG='jakassc/img/q/'
os.makedirs(IMG,exist_ok=True)
WHITE=0xf0f0f0
def esc(t): return t.replace('\xa0',' ').replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')
def light(c): return min(c>>16&255,c>>8&255,c&255)>235
def spans_of(page):
    L=[]
    for b in page.get_text('dict',flags=fitz.TEXT_PRESERVE_WHITESPACE)['blocks']:
        for l in b.get('lines',[]):
            sp=[s for s in l['spans'] if s['text'] and not light(s['color'])]
            if abs(l['dir'][0]-1)>.01: continue
            k=next((i for i,s in enumerate(sp) if re.search(r'Correct Ans',s['text'])),None)
            if k and ''.join(s['text'] for s in sp[:k]).strip():
                for part in (sp[:k],sp[k:]):
                    L.append(((min(s['bbox'][0] for s in part),l['bbox'][1],max(s['bbox'][2] for s in part),l['bbox'][3]),part))
            elif sp: L.append((l['bbox'],sp))
    return L
def rich(lines):
    """lines -> html text with sup/sub"""
    out=[];prev=None
    for bb,sp in lines:
        cc=collections.Counter()
        for x in sp: cc[round(x['size'],1)]+=len(x['text'].strip())
        base=cc.most_common(1)[0][0]
        if max(cc)<=base*1.35: base=max(cc) if max(cc)*.85>base and cc[max(cc)]>2 else base
        t=''
        big=[s for s in sp if s['size']>=base*.86] or sp
        cy=sum(s['origin'][1] for s in big)/len(big)
        for s in sp:
            x=esc(s['text'])
            if s['size']<base*.86 and x.strip():
                if s['flags']&1 or s['origin'][1]<cy-1.5: x='<sup>%s</sup>'%x.strip()
                elif s['origin'][1]>cy+.7: x='<sub>%s</sub>'%x.strip()
            t+=x
        out.append((bb,t))
    txt='';
    for bb,t in out:
        if prev is not None:
            same=abs((bb[1]+bb[3])/2-(prev[1]+prev[3])/2)<6
            txt+=' ' if same else '\n'
        txt+=t; prev=bb
    return txt
def reflow(t):
    ls=[l.strip() for l in t.split('\n')]; o=''
    for i,l in enumerate(ls):
        if not l: continue
        if not o: o=l; continue
        p=ls[i-1] if i else ''
        # keep breaks for list-like / short lines, join wrapped prose
        brk=len(p)<58 or re.match(r'(\(?[IVX]+[).:]|\(?[ivx]+\)|\d+[.)]\s|Statement|Conclusion|Assertion|Reason|Note|\(Note|\(नोट|Select|कथन|निष्कर्ष|I+\.)',l)
        o+=('\n' if brk else ' ')+l
    return re.sub(r'[ \t]+',' ',o).replace('</sup> <sup>','').strip()
def fixhi(t):
    t=re.sub(r'([\u093e-\u094c\u0902])\1+',r'\1',t)
    return t
CROPN=0
def crop(doc,regs,masks,name):
    ims=[]
    for p,x0,y0,x1,y1 in regs:
        if y1-y0<4: continue
        z=2.0
        px=doc[p].get_pixmap(matrix=fitz.Matrix(z,z),clip=fitz.Rect(x0,y0,x1,y1),alpha=False)
        im=Image.frombytes('RGB',(px.width,px.height),px.samples); lo=im.convert('L').point(lambda v:255 if v>205 else 0); im.paste('white',mask=lo); d=ImageDraw.Draw(im)
        for mp,b in masks:
            if mp==p: d.rectangle([(b[0]-x0)*z-3,(b[1]-y0)*z-2,(b[2]-x0)*z+3,(b[3]-y0)*z+2],fill='white')
        # drop box borders
        g=im.convert('L').point(lambda v:0 if v>225 else 255); bb=g.getbbox()
        if bb: ims.append(im.crop((max(0,bb[0]-6),max(0,bb[1]-6),min(im.width,bb[2]+6),min(im.height,bb[3]+6))))
    if not ims: return None
    W=max(i.width for i in ims);H=sum(i.height for i in ims);o=Image.new('RGB',(W,H),'white');y=0
    for i in ims:o.paste(i,(0,y));y+=i.height
    o.save(IMG+name+'.webp',quality=58,method=6)
    return ['q/'+name+'.webp',round(W/2),round(H/2)]
def parse(doc,p0,p1,pid,qre,ansre,book=False,wm=()):
    """returns questions between pages p0..p1 (exclusive)"""
    qs=[];cur=None;pend=None
    for pn in range(p0,p1):
        page=doc[pn]; L=spans_of(page); W=page.rect.width
        marks=[];nb={}
        for bb,sp in L:
            t=''.join(s['text'] for s in sp).strip()
            m=re.match(qre,t)
            if m and bb[0]<60 and (not book or sp[0]['color']==0xef4444): marks.append((bb[1],int(m[1]),bb));nb[bb[1]]=sp[0]['bbox']
        marks.sort()
        imgs=[i for i in page.get_image_info(xrefs=True) if i['xref'] not in wm and i['bbox'][2]-i['bbox'][0]>5 and i['bbox'][3]-i['bbox'][1]>5]
        foot=page.rect.height-(0 if not book else 24)
        bounds=[]
        if cur and (not marks or marks[0][0]>30) and pn>p0: bounds.append((cur,20 if not book else 60,marks[0][0]-4 if marks else foot,None))
        for i,(y,n,bb) in enumerate(marks):
            cur={'n':n,'nb':nb[y],'mark':(pn,y),'lines':[],'img':[],'regs':[]}; qs.append(cur)
            bounds.append((cur,y-3,marks[i+1][0]-3 if i+1<len(marks) else foot,bb))
        secs=[(l['bbox'][1],m[1].strip()) for b in page.get_text('dict')['blocks'] for l in b.get('lines',[]) for m in [re.search(r'Section :\s*(.*)',''.join(x['text'] for x in l['spans']))] if m]
        for q in [q for q in qs if q['mark'][0]==pn]:
            while secs and secs[0][0]<q['mark'][1]: pend=secs.pop(0)[1]
            if pend: q['sec']=pend; pend=None
        if secs: pend=secs[-1][1]
        for q,y0,y1,mb in bounds:
            ll=[]
            for bb,sp in L:
                c=(bb[1]+bb[3])/2
                if y0<=c<y1:
                    t=''.join(s['text'] for s in sp).strip()
                    if t in('Gagan Pratap Sir','Selection Way') : continue
                    ll.append((bb,sp))
            if q.get('done'):
                ll=[l for l in ll if not re.search(ansre,''.join(s['text'] for s in l[1]))]
                has=[1 for i in imgs if y0<=(i['bbox'][1]+i['bbox'][3])/2<y1]
                if not ll and not has: continue
                if not has and not any(re.match(r'\s*(Ans|[A-D]\)|\S)',''.join(s['text'] for s in l[1])) for l in ll): continue
            endy=y1
            for bb,sp in ll:
                t=''.join(s['text'] for s in sp)
                m=re.search(ansre,t)
                if m: q['a']=m[1]; q['ab']=(pn,bb); q['done']=1; endy=min(y1,bb[3]+3); q['lines'].append((pn,None,None)) if 0 else None
            for bb,sp in ll:
                t=''.join(s['text'] for s in sp)
                if re.search(ansre,t): continue
                q['lines'].append((pn,bb,sp))
            for i in imgs:
                c=(i['bbox'][1]+i['bbox'][3])/2
                if y0<=c<y1: q['img'].append((pn,i['bbox']))
            if q.get('a'):
                bot=[bb[3] for bb,sp in ll]+[i['bbox'][3] for i in imgs if y0<=(i['bbox'][1]+i['bbox'][3])/2<y1]
                endy=min(y1,max(bot)+3)
            q['regs'].append((pn,mb[2]+1 if mb and not book else 14,y0,W-23,endy))
            q.setdefault('mb',mb)
    return qs
def build(doc,qs,pid,qre,book=False,hindi=False):
    out=[];st=collections.Counter()
    for q in qs:
        L=q['lines']; date=None
        if book:
            L2=[]
            for l in L:
                t=''.join(s['text'] for s in l[2])
                m=re.match(r'\s*(\d\d/\d\d/\d{4}) (.*M)\s*$',t)
                if m: date=m[1]+' '+m[2]; q['dm']=(l[0],l[1])
                else: L2.append(l)
            L=L2
        # locate option A
        ai=None
        for i,(p,bb,sp) in enumerate(L):
            t=''.join(s['text'] for s in sp)
            if book:
                if sp[0]['text'].strip()=='A)' and bb[0]<60: ai=i;break
            elif re.match(r'\s*Ans\b',t): ai=i;break
        if ai is None: st['noans']+=1; stem=L;opt=[]
        else: stem=L[:ai];opt=L[ai:]
        s=rich([(bb,sp) for _,bb,sp in stem]); s=re.sub(qre,'',s.strip(),count=1); s=reflow(s)
        ot=rich([(bb,sp) for _,bb,sp in opt]).replace('\n',' ')
        ot=re.sub(r'^\s*Ans','',ot)
        o=None
        m=None
        for r in ([r'^\s*A\)\.?(.*?)B\)\.?(.*?)C\)\.?(.*?)D\)\.?(.*)$',r'^\s*A\.(.*?)\sB\.(.*?)\sC\.(.*?)\sD\.(.*)$'] if not re.match(r'\s*A\. ',ot) else [r'^\s*A\.(.*?)\sB\. (.*?)\sC\. (.*?)\sD\. (.*)$']):
            m=re.match(r,ot,re.S)
            if m: break
        if m:
            o=[re.sub(r'\s+',' ',x).strip() for x in m.groups()]
            if not book: o=[re.sub(r'^([A-D])\)\.(?=\d)',lambda k:str(ord(k[1])-64)+'.',x) for x in o]
        a='ABCD'.find(q.get('a','?')[0])
        if a<0: st['nokey']+=1; continue
        oy=(opt[0][0],opt[0][1][1]) if opt else None
        fonts={sp['font'] for l in L for sp in l[2]}
        weird=any('Type3' in f or 'Math' in f for f in fonts) or '\ufffd' in s+ot or re.search('[\ue000-\uf8ff\U0001d400-\U0001d7ff]',s+ot)
        optimg=[i for i in q['img'] if oy and (i[0]>oy[0] or (i[0]==oy[0] and (i[1][1]+i[1][3])/2>oy[1]-2))]
        badopt=not o or any(not x for x in o) or optimg or (weird)
        stemimg=[i for i in q['img'] if i not in optimg]
        r={'n':q['n'],'s':s,'o':o or ['','','',''],'a':a}
        if date: r['d']=date
        rows=collections.Counter((p,round(bb[1]/4)) for p,bb,sp in stem if bb[0]>60 and ''.join(x['text'] for x in sp).strip()); tab=any(v>=3 for v in rows.values())
        masks=[q['ab']]+([q['dm']] if q.get('dm') else [])
        if stem and book or (q.get('mb') and book): masks.append((q['regs'][0][0],q['nb']))
        if badopt:
            R=[]
            for p,x0,y0,x1,y1 in q['regs']:
                if oy and p==oy[0] and not book: R+=[(p,x0,y0,x1,oy[1]-3),(p,17,oy[1]-3,x1,y1)]
                else: R.append((p,x0 if not oy or p<oy[0] else (14 if book else 17),y0,x1,y1))
            im=crop(doc,R,masks,f"{pid}-{len(out)+1}")
            if o and all(o) and not optimg: st['textopt']+=1
            if im: r['i']=im; r['io']=1; st['cropall']+=1;st['x%d'%(o is None)]+=1
            else: st['lost']+=1; continue
        elif stemimg or tab or len(re.sub('<[^>]+>|\\W','',s))<6:
            regs=[]
            for p,x0,y0,x1,y1 in q['regs']:
                if p>oy[0]: continue
                regs.append((p,x0,y0,x1,min(y1,oy[1]-1) if p==oy[0] else y1))
            im=crop(doc,regs,masks,f"{pid}-{len(out)+1}")
            if im: r['i']=im; st['cropstem']+=1
            else: st['lost']+=1; continue
        if hindi: r['s']=fixhi(r['s']); r['o']=[fixhi(x) for x in r['o']]
        if q.get('sec'): r['sec']=q['sec']
        out.append(r)
    return out,st
def watermark(doc):
    c=collections.Counter(im[0] for p in doc for im in p.get_images()); return {x for x in c if c[x]>8}
def wipe(doc,wm):
    for x in wm:
        for p in doc:
            if any(i[0]==x for i in p.get_images()): 
                try:p.delete_image(x)
                except Exception as e:print('wm',e)
                break
CAT=[]
AK=r'Correct Answer:\s*([A-D])'; Q1=r'^Q\.\s?(\d+)'
def shifts(f,prefix,label,group):
    doc=fitz.open(SRC+f); wm=watermark(doc); wipe(doc,wm); toc=[t for t in doc.get_toc() if re.search(r'\d\d/\d\d/\d{4}',t[1])]
    seen={}
    if prefix=='gc1': pass
    for i,(l,t,p) in enumerate(toc):
        d,tm=re.search(r'(\d\d/\d\d/\d{4}).*?(\d+:\d\d)',t).groups()
        e=toc[i+1][2]-1 if i+1<len(toc) else len(doc)
        qs=parse(doc,p-1,e,'',Q1,AK,wm=wm); pid=f'{prefix}-{i+1:02d}'
        out,st=build(doc,qs,pid,Q1)
        sh={'9':'Shift 1','1':'Shift 2','4':'Shift 3'}[tm[0]]
        json.dump(out,open(OUT+pid+'.json','w'),ensure_ascii=False,separators=(',',':'))
        CAT.append({'id':pid,'g':group,'t':f'{label} · {d} · {sh}','n':len(out),'dt':d,'sh':sh})
        print(pid,d,sh,len(qs),len(out),dict(st),flush=True)
def single(f,pid,title,group):
    doc=fitz.open(SRC+f); wm=watermark(doc); wipe(doc,wm)
    qs=parse(doc,0,len(doc),'',Q1,AK,wm=wm)
    # several papers in one file: split when numbering restarts
    parts=[];
    for q in qs:
        if q['n']==1 or not parts: parts.append([])
        parts[-1].append(q)
    for k,part in enumerate(parts):
        i=pid+(f'-{k+1}' if len(parts)>1 else ''); out,st=build(doc,part,i,Q1)
        json.dump(out,open(OUT+i+'.json','w'),ensure_ascii=False,separators=(',',':'))
        CAT.append({'id':i,'g':group,'t':title+(f' (Paper {k+1})' if len(parts)>1 else ''),'n':len(out)}); print(i,len(part),len(out),dict(st))
def bookf(f,prefix,group,hindi):
    doc=fitz.open(SRC+f); wm=watermark(doc); wipe(doc,wm); toc=doc.get_toc()
    for i,(l,t,p) in enumerate(toc):
        e=toc[i+1][2]-1 if i+1<len(toc) else len(doc)
        t,n=re.match(r'(.*) \(Q-(\d+)\)',t).groups(); pid=f'{prefix}-{i+1:02d}'; Q=r'^Q(\d+)\)'
        qs=parse(doc,p-1,e,'',Q,r'Correct Ans:\s*([A-D])',True,wm); out,st=build(doc,qs,pid,Q,True,hindi)
        json.dump(out,open(OUT+pid+'.json','w'),ensure_ascii=False,separators=(',',':'))
        CAT.append({'id':pid,'g':group,'t':t,'n':len(out),'hi':hindi}); print(pid,t,n,len(qs),len(out),dict(st),flush=True)
fitz.TOOLS.mupdf_display_errors(False)
which=sys.argv[1]
if which=='g': shifts('RRB_NTPC_2025_Graduation_Level_Answer_Key_Compilation_All_24_Shifts.pdf','gc1','Graduate CBT 1','grad-cbt1')
if which=='u': shifts('RRB_NTPC_UG_2025_AnswerKey_Compilation_english.pdf','ug25','UG CBT 1','ug-cbt1-2025')
if which=='v': shifts('NTPC_UG_CBT01_Exam_AnswerKey_English.pdf','ug26','UG CBT 1','ug-cbt1-2026')
if which=='s':
    single('RRB_NTPC_CBT_02_G_Eng.pdf','gc2a','Graduate CBT 2 · 10/07/2026','grad-cbt2')
    single('RRB NTPC CBT-2 Answer Key Compilation in English .pdf','gc2b','Graduate CBT 2 · 13/10/2025','grad-cbt2')
    single('RRB NTPC Undergraduate Level CBT-2 Answer key in English.pdf','uc2a','UG CBT 2 · 17/09/2026','ug-cbt2')
    single('RRB NTPC CBT-2 2024-25 (Undergraduate level)  English File .pdf','uc2b','UG CBT 2 · 20/12/2025','ug-cbt2')
if which=='b':
    bookf('RRB_NTPC_2025_Graduate_Level_Maths_Complete_PYQ_Book_Chapterwise.pdf','rm','ch-maths',False)
    bookf('RRB_NTPC_2025_Graduate_Level_Reasoning_Complete_PYQ_Book_Chapterwise.pdf','rr','ch-reasoning',True)
    bookf('RRB_NTPC_2025_Graduate_Level_General_Awareness_Complete_PYQ_Book.pdf','rg','ch-ga',True)
json.dump(CAT,open(f'google_drive/cat-{which}.json','w'),ensure_ascii=False)
