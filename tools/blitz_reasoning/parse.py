import unicodedata,pymupdf,re,json,os,html
from ext import rows,group,figs,DEV
from PIL import Image
OUT='/tmp/r/img';os.makedirs(OUT,exist_ok=True)
E=lambda t:re.sub(r'\s*⟦','<sup>',html.escape(t,quote=False)).replace('⟧','</sup>')
def crop(p,b,name,pad=3):
    r=pymupdf.Rect(b)+(-pad,-pad,pad,pad);r&=p.rect
    x=p.get_pixmap(matrix=pymupdf.Matrix(2.6,2.6),clip=r);i=Image.frombytes('RGB',(x.width,x.height),x.samples)
    import numpy as np;a=np.array(i).astype(int);m=(a[...,0]-a[...,1]>25)&(a[...,0]-a[...,2]>25);a[m]=255;i=Image.fromarray(a.astype('uint8'))
    i.save(f'{OUT}/{name}.webp',quality=82,method=6)
    z=1.8 if name[0]=='w' else 1.25;return f'<img src="img/bz/{name}.webp" width="{round(r.width*z)}" height="{round(r.height*z)}" alt="%s" loading="lazy">'
def hit(a,b,m=1):return a[0]<b[2]-m and a[2]>b[0]+m and a[1]<b[3]-m and a[3]>b[1]+m
def cluster(F,gap=4):
    F=[list(f) for f in F];ch=1
    while ch:
        ch=0
        for i in range(len(F)):
            for j in range(i+1,len(F)):
                if hit([F[i][0]-gap,F[i][1]-gap,F[i][2]+gap,F[i][3]+gap],F[j],0):
                    a,b=F[i],F[j];F[i]=[min(a[0],b[0]),min(a[1],b[1]),max(a[2],b[2]),max(a[3],b[3])];del F[j];ch=1;break
            if ch:break
    return F
OPT=re.compile(r'(?:(?<=\s)|^)([a-d])\s?\)\s*')
def para(R,right,left):
    out=[];prev=None
    for r in R:
        t=r['t'];x1=max(s[0][2] for s in r['s']);x0=r['s'][0][0][0]
        new=prev is None or prev[1]<right-(right-left)*.24 or (re.search(r'[.:?!]\W?$',prev[0]) and prev[1]<right-14) or re.match(r"(\(?(I{1,3}|IV|V|VI|\d)[.)]\s|(Statements?|Conclusions?|Question|Arguments?|Assumptions?|Note|NOTE|Input|Step|Cause|Effects?|Courses? of|Set|Assertion|Reason)\b.{0,14}:|\(NOTE|\(Note|'?[A-Z] ?[+\-×÷*@#&%$] ?[A-Z]'? means|[•●])",t) or r['c']-prev[2]>24
        if new:out.append(t)
        else:out[-1]+=' '+t
        prev=(t,x1,r['c'])
    return [re.sub(r'\s+',' ',x) for x in out]
if __name__=='__main__':
    ALL={};warn=[]
    for i in range(1,21):
        k='b%02d'%i;d=pymupdf.open('c_'+k+'.pdf');Q={};K={}
        o=pymupdf.open(k+'.pdf')
        for p in d:
            S=rows(p);q=next((int(re.search(r'\d+',s[1])[0]) for s in S if s[0][1]<30 and s[0][0]<30 and re.match(r'\s*Q\.',s[1])),None)
            if q is None:continue
            a=[s[1].strip().upper() for s in S if s[0][1]>355 and s[0][0]<120 and re.fullmatch(r'\s*[a-dA-D]\s*',s[1])]
            if a:K[q]=a[0]
            B=[s for s in S if s[0][1]>=0 and not(s[0][0]<100 and s[0][1]<30) and s[0][1]<366 and not(s[0][1]>353 and s[0][0]<120) and s[4]!='Calibri']
            en=[s for s in B if s[2]!=0xff0000 and not DEV.search(s[1]) and not re.fullmatch(r'[\s/।]*',s[1])]
            en=[(s[0],'⟦'+s[1].strip()+'⟧') +s[2:] if s[5]&1 and s[3]<10.5 else (s[0],unicodedata.normalize('NFKC',s[1]).replace('∶',':').replace('∗','*') if 'Math' in s[4] else s[1])+s[2:] for s in en]
            Q.setdefault(q,[]).append((p,en,B))
        T=[]
        for q in range(1,31):
            pg=Q[q];tag=f'{k[1:]}-{q}';fi=[];st=[];rr=[];figp=None
            for p,en,B in pg:
                F=[f for f in figs(p) if not(f[0]<5 and f[2]<140)]
                R=group(en)
                if F and not figp:
                    figp=p;C=cluster(F);im=[x for x in p.get_image_info() if x['width'] not in(675,901) and not(x['bbox'][0]<5)]
                    fi=[C,len(im),B]
                    lab=[s for s in en]
                rr.append((p,R))
            R=[r for p,x in rr for r in x]
            for z,r in enumerate(R):r['i']=z
            fig=None;oi=None;fr=None
            if fi:
                C,n,B=fi;tb=cluster(C,30) if n<4 else None
                if n>=4 and len(C)>=5 or n==5:
                    C.sort(key=lambda c:c[1]);im=sorted([list(x['bbox']) for x in figp.get_image_info() if x['width'] not in(675,901) and not(x['bbox'][0]<5)],key=lambda c:(c[1]+c[3])/2)
                    if len(im)==5:
                        lo=sorted(im[1:3],key=lambda c:c[0])+sorted(im[3:5],key=lambda c:c[0])
                        if (im[1][1]+im[1][3])/2+15>(im[4][1]+im[4][3])/2:lo=sorted(im[1:],key=lambda c:c[0])
                        fig=im[0];oi=lo
                    else:warn.append((tag,'imgs',len(im)))
                else:
                    if tag in('10-19','17-21'):C=[max(cluster(C,1),key=lambda c:((c[2]-c[0])*(c[3]-c[1])>2000,-c[1]))];print(tag,C)
                    fig=[min(c[0] for c in C),min(c[1] for c in C),max(c[2] for c in C),max(c[3] for c in C)]
                if tag=='05-13':fig[1]+=11
                if tag=='11-29':fig[1]+=9;fig[3]-=9
                if fig:
                    # include labels touching figure
                    nr=[]
                    for r in R:
                        ins=[s for s in r['s'] if hit(s[0],fig,2)];
                        if any(r is y for p,x in rr if p is figp for y in x) and len(ins)>=max(1,len(r['s'])*.6):fr=r['i'];continue
                        nr.append(r)
                    if fr is None:fr=next((r['i'] for r in R if any(r is y for p,x in rr if p is figp for y in x) and r['y0']>fig[1]),999)-.5
                    R=nr
            ops=['']*4;cur=None;L=[r for r in R]
            # last row starting with a)
            st=[z for z,r in enumerate(L) if re.match(r'a\s?\)',r['t'])]
            if not st:warn.append((tag,'no a)',[r['t'] for r in L][-6:]));continue
            z0=st[0];body=L[:z0];xs={}
            for r in L[z0:]:
                t='';
                seg=[]
                for s in r['s']:
                    m=list(OPT.finditer(s[1]))
                    if m and (m[0].start()==0 or m[0].start()>0):
                        pos=0
                        if m[0].start()>0 and s[1][:m[0].start()].strip():seg.append([None,s[0][0],s[1][:m[0].start()]])
                        for j,y in enumerate(m):
                            seg.append([y[1],s[0][0]+(s[0][2]-s[0][0])*y.start()/len(s[1]),s[1][y.end():m[j+1].start() if j+1<len(m) else None]])
                    else:
                        if seg and (s[0][0]-pe<40):seg[-1][2]+=(' ' if s[0][0]-pe>1.5 else '')+s[1]
                        else:seg.append([None,s[0][0],s[1]])
                    pe=s[0][2]
                for l,x,t in seg:
                    if l:
                        cur='abcd'.index(l);xs[cur]=x
                        if ops[cur]:warn.append((tag,'dup option',l))
                        ops[cur]=t.strip()
                    elif cur is not None:
                        c=max((c for c in xs if xs[c]<=x+8),key=lambda c:(c//2 if len({round(v/60) for v in xs.values()})>1 else c,xs[c]),default=cur) if len({round(v/60) for v in xs.values()})>1 else cur
                        ops[c]+=' '+t.strip()
            ops=[re.sub(r'\s*/\s*$','',re.sub(r'\s+',' ',x)).strip() for x in ops]
            allx=[s[0] for r in body for s in r['s']]
            right=max(x[2] for x in allx);left=min(x[0] for x in allx)
            if fig:
                a=[r for r in body if r['i']<fr];b=[r for r in body if r['i']>fr]
            else:a,b=body,[]
            TX=lambda t:re.sub(r'^:\s*','',re.sub(r'(\w)\s*\( \)',r'\1',re.sub(r'\s*/\s*$','',t.replace('\u200b',''))))
            f=lambda R:''.join('<p>'+E(TX(x))+'</p>' for x in para(R,right,left)) if R else ''
            s=f(a)
            if fig and tag!='06-11':s+='<p>'+crop(figp,fig,f'{tag}')%'Question figure'+'</p>'
            s+=f(b)
            if oi:ops=[crop(figp,c,f'{tag}{l}',1)%f'Option {l.upper()}' for c,l in zip(oi,'abcd')]
            else:ops=[E(x) for x in ops]
            if tag=='02-22':ops=['K28T','C118K','R58Q','P238E']
            if tag=='06-11':
                g=sorted([x['bbox'] for x in figp.get_image_info() if x['width']==328],key=lambda c:(round(c[1]),c[0]));s=f([r for r in body if r['i']<fr]);ops=[crop(figp,c,f'{tag}{l}',1)%f'Option {l.upper()}' for c,l in zip(g,'abcd')]
            if any(not x for x in ops):warn.append((tag,'empty option',ops))
            if len(set(ops))<4:warn.append((tag,'same option',ops))
            if len(s)<40:warn.append((tag,'short',s))
            s=s.replace('<p>?</p><p><img','<p><img').replace('(e.g., A Z, B Y, etc.)','(e.g., A ↔ Z, B ↔ Y, etc.)')
            T.append({'n':q,'s':s,'o':ops,'a':'ABCD'.index(K[q]),'fig':bool(fig)})
        ALL[k]=T
    json.dump(ALL,open('all.json','w'),ensure_ascii=False,indent=0)
    print(sum(map(len,ALL.values())),sum(q['fig'] for t in ALL.values() for q in t))
    for w in warn:print(w)
