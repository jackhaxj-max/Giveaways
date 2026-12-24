"""Read one-liners, shortcuts, functions and full forms from the RBE Computer 3.0 book. Writes WORKDIR/notes.json.
Run: python tools/computer_notes.py FILE.pdf WORKDIR"""
import sys,re,json,pymupdf
d=pymupdf.open(sys.argv[1]);W=sys.argv[2]
# page, x start, x split, x end, key on the left?, topic, section
C=[(20,100,220,560,1,'short','Common shortcuts'),(40,100,205,560,1,'full','Full forms'),(41,100,205,560,1,'full','Full forms'),
(47,30,None,590,1,'short','Windows key shortcuts'),(48,36,130,316,1,'short','MS Word shortcuts'),(48,316,410,590,1,'short','MS Word shortcuts'),(49,36,130,316,1,'short','MS Word shortcuts'),(49,316,410,590,1,'short','MS Word shortcuts'),
(54,120,203,560,1,'fn','Excel functions'),(56,36,152,590,1,'short','MS Excel shortcuts'),(57,36,152,590,1,'short','MS Excel shortcuts'),(58,36,152,590,1,'short','MS Excel shortcuts'),(59,36,152,590,1,'short','MS Excel shortcuts'),
(61,150,234,560,1,'short','PowerPoint shortcuts'),(62,30,None,590,0,'short','MS Word shortcuts'),(63,30,None,590,0,'short','MS Word shortcuts'),(64,36,300,590,0,'short','MS Word shortcuts'),
(66,36,180,590,0,'short','MS Excel shortcuts'),(67,36,380,590,0,'short','MS Excel shortcuts'),(70,310,380,590,1,'dom','Domain names'),(70,30,None,310,1,'dom','Domain names'),(71,36,95,590,1,'proto','Protocols')]
C+=[(p,a,b,c,1,'full','Full forms') for p in(123,124,125,126) for a,b,c in((36,102,316),(316,380,590))]
out=[];facts={'word':[],'excel':[]}
HEAD=r'^(Shortcut Key|Function|Description|To [Dd]o [Tt]his|Press|Name|Used for|Domain|Purpose|Abbr\.?|Full Forms?|Shortcut|Windows - Shortcut|Keyboard Shortcuts|Some Protocols)$'
last=None
for p,x0,xs,x1,left,topic,sec in C:
    pg=d[p-1];ws=[w for w in pg.get_text('words')]
    for tb in pg.find_tables().tables:
        for row in tb.rows:
            cs=[c for c in row.cells if c]
            if not cs:continue
            y0=min(c[1] for c in cs);y1=max(c[3] for c in cs)
            if y1-y0>75:continue
            r=[w for w in ws if y0<=(w[1]+w[3])/2<y1 and x0<=w[0]<x1]
            if not r:continue
            s=xs
            if s is None:
                xx=sorted({round(c[0]) for c in cs});g=sorted(w[0] for w in r);cand=[]
                rowline=sorted(r,key=lambda w:(round((w[1]+w[3])/6),w[0]))
                gaps=[(b[0]-a[2],b[0]) for a,b in zip(rowline,rowline[1:]) if abs(a[1]-b[1])<4]
                s=max(gaps)[1]-2 if gaps and max(gaps)[0]>7 else None
                if s is None:continue
            j=lambda a:' '.join(w[4] for w in sorted(a,key=lambda w:(round(w[3]/4),w[0])))
            a,b=j([w for w in r if w[0]<s]),j([w for w in r if w[0]>=s])
            if re.match(HEAD,a) or re.match(HEAD,b):continue
            if not a and b and last and last[0]==(topic,sec,x0):out[-1][3 if left else 2]+=' '+b;continue
            if not a or not b:continue
            out.append([topic,sec,a if left else b,b if left else a,p]);last=((topic,sec,x0),)
def lines(p,x0,ya,yb):
    ls={}
    for b in d[p-1].get_text('dict')['blocks']:
        for l in b.get('lines',[]):
            for s in l['spans']:
                y=(s['bbox'][1]+s['bbox'][3])/2
                if ya<y<yb and s['text'].strip():
                    k=next((k for k in ls if abs(k-y)<4),y);ls.setdefault(k,[]).append((s['bbox'][0],s['text'],s['color'],'Bold' in s['font']))
    return [sorted(ls[k]) for k in sorted(ls)]
for l in lines(48,41,78,260):facts['word'].append(''.join(f'<b>{t.strip()}</b> ' if b else t for _,t,c,b in l))
cur=None
for p,a,b in((54,0,0),(55,36,790),(56,36,112)):
    if p==54:
        y=[w for w in d[53].get_text('words') if w[4]=='S.No.'][0];a,b=y[3],790
    for l in lines(p,41,a,b):
        t=''.join(x[1] for x in l).strip()
        m=re.match(r'^(\d+)\s*(.*)',t) if l[0][0]<60 else None
        if m:facts['excel'].append(m[2].strip())
        elif facts['excel']:facts['excel'][-1]+=' '+t
json.dump({'rows':out,'facts':facts},open(W+'/notes.json','w'),ensure_ascii=False,indent=0)
import collections;print(len(out),collections.Counter((r[4],r[1]) for r in out),{k:len(v) for k,v in facts.items()})
