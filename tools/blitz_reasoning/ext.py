import pymupdf,re,json,sys,os
from ink import clean
DEV=re.compile('[\u0900-\u097f]')
def rows(p):
    """merge spans into visual rows, English only"""
    S=[]
    for b in p.get_text('dict')['blocks']:
        for l in b.get('lines',[]):
            for s in l['spans']:
                if s['text'].strip():S.append((s['bbox'],s['text'],s['color'],s['size'],s['font'],s['flags']))
    return S
def group(S):
    S=sorted(S,key=lambda s:((s[0][1]+s[0][3])/2,s[0][0]));R=[]
    for s in S:
        c=(s[0][1]+s[0][3])/2
        for r in R[-3:]:
            if abs(r['c']-c)<5:r['s'].append(s);break
        else:R.append({'c':c,'s':[s]})
    for r in R:
        r['s'].sort(key=lambda s:s[0][0]);t='';px=None
        for s in r['s']:
            if px is not None and s[0][0]-px>1.5 and not t.endswith(' ') and not s[1].startswith(' '):t+=' '
            t+=s[1];px=s[0][2]
        r['t']=re.sub(r'\s+',' ',t).strip();r['y0']=min(s[0][1] for s in r['s']);r['y1']=max(s[0][3] for s in r['s'])
    return R
def figs(p):
    W,H=p.rect.width,p.rect.height;F=[]
    for i in p.get_image_info():
        w,h=i['width'],i['height'];b=i['bbox']
        if w in(675,901) or b[1]>H*.9 or (b[1]<5 and b[0]<20):continue
        F.append(b)
    for g in p.get_drawings():
        b=tuple(g['rect'])
        if b[2]-b[0]>W*.95 or b[1]>H*.93 or (b[0]<10 and b[1]<10):continue
        if b[2]-b[0]<.1 and b[3]-b[1]<.1:continue
        F.append(b)
    return F
if __name__=='__main__':
    tot=0
    for k in ['b%02d'%i for i in range(1,21)]:
        d=pymupdf.open(k+'.pdf');[clean(d,p) for p in d];d.save('c_'+k+'.pdf');d=pymupdf.open('c_'+k+'.pdf')
        o=[]
        for p in d:
            S=rows(p);q=next((int(re.search(r'\d+',s[1])[0]) for s in S if s[0][1]<30 and s[0][0]<30 and re.match(r'\s*Q\.',s[1])),None)
            if q is None:continue
            F=figs(p)
            if F:
                bb=[round(f(x[i] for x in F)) for i,f in enumerate((min,min,max,max))]
                o.append((p.number+1,q,len(F),bb,len(p.get_image_info())))
        print(k,o);tot+=len(o)
    print(tot)
