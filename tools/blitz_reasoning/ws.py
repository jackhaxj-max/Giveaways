import pymupdf,re,json,html,collections
from ext import group,rows,DEV
from parse import E,para,crop,hit
def fx(t):return t
from parse import cluster
clus=lambda F:cluster(F,2)
TB={}
A={}
for k in('ana','cla','cod','ser'):
    TB.clear();d=pymupdf.open(k+'.pdf');key={};R=[];warn=[]
    ic=collections.Counter((i['width'],i['height']) for p in d for i in p.get_image_info())
    for p in d:
        t=p.get_text()
        if 'Answer key' in t or key and re.search(r'\d+\. ?[A-D]\b',t) and 'Q' not in t:
            t=t[t.find('Answer key'):] if 'Answer key' in t else t
            for m in re.finditer(r'(\d+)\s*\.\s*([A-D])\b',t):key[int(m[1])]=m[2]
            kt=min((b[1] for b in p.get_text('words') if b[4]=='Answer'),default=105)
        else:kt=770
        S=[s for s in rows(p) if 105<s[0][1]<min(kt,770)]
        W=p.rect.width/2
        ex=[i['bbox'] for i in p.get_image_info() if ic[(i['width'],i['height'])]<5]+[tuple(g['rect']) for g in p.get_drawings() if g['rect'].y0>110 and g['rect'].y1<770 and g['rect'].width<250]
        for c in(0,1):
            for r in group([s for s in S if (s[0][0]>W-3)==bool(c)]):r['p']=p;r['c0']=c;R.append(r)
            e=[b for b in ex if (b[0]>W-3)==bool(c)]
            tb=[b for b in e if b[2]-b[0]>5 or b[3]-b[1]<100]
            TB[p.number,c]=[b for b in clus(tb) if b[3]-b[1]>20 and b[2]-b[0]>60]
            if 0:R[-1:]=[R[-1]];print(k,p.number+1,'col',c,'fig',len(e),[round(f(b[i] for b in e)) for i,f in enumerate((min,min,max,max))])
    qs=[];cur=None
    for r in R:
        m=re.match(r'Q\s?(\d+)\s*\.\s*(.*)',r['t'])
        if m and int(m[1])==len(qs)+1:cur=[];qs.append(cur);r['t']=m[2]
        elif m:warn.append(('seq',r['t'][:40],len(qs)))
        if cur is not None and r['t']:cur.append(r)
    T=[]
    for n,rs in enumerate(qs,1):
        z=next((i for i,r in enumerate(rs) if re.match(r'A\s?\.',r['t'])),None)
        if z is None:warn.append((n,'noA',[r['t'] for r in rs][-5:]));continue
        body,op=rs[:z],rs[z:];im=''
        for b0 in body:
            for b in TB.get((b0['p'].number,b0['c0']),[]):
                if b[1]-2<b0['c']<b[3]+2:
                    b0['tb']=1
                    if not im:im='<p>'+crop(b0['p'],b,f'w-{k}-{n}',2)%'Question table'+'</p>';warn.append((n,'table',[round(v) for v in b]))
        body=[r for r in body if 'tb' not in r]

        h=next((i for i,r in enumerate(body) if DEV.search(r['t'])),len(body))
        en,hi=body[:h],body[h:]
        flat=''.join(r['t'] for r in en).replace(' ','')
        add=[r for r in hi if not DEV.search(r['t']) and r['t'].replace(' ','') not in flat and len(r['t'])>2]
        mg=lambda r:(max(s[0][2] for s in r['s']))
        rt=max(mg(r) for r in rs) if rs else 0;lf=min(r['s'][0][0][0] for r in body) if body else 0
        s=''.join('<p>'+E(x)+'</p>' for x in para(en,285 if en and en[0]['c0']==0 else 555,75 if en and en[0]['c0']==0 else 345))
        if add:warn.append((n,'add',[r['t'] for r in add]))
        if n in(() if k=='ana' else (14,26,44) if k=='cod' else ()):s+='<p>'+E(' '.join(r['t'] for r in add))+'</p>'
        s+=im
        t='\n'.join(r['t'] for r in op);o=re.split(r'(?:^|\s)([A-D])\s?\.(?=\s|\S)',t);ops=[re.sub(r'\s+',' ',x).strip() for x in o[2::2]];lab=''.join(o[1::2])
        if 'irection' in ops[-1]:
            ops[-1],y=re.split(r'\s*Directions?\s*:',ops[-1],maxsplit=1);warn.append((n,'DIR',y[:200]))
        ops=[re.sub(r'\s*[(/]\s*[^()A-Za-z]*[\u0900-\u097f][^()]*\)?\s*','',x).strip() if DEV.search(x) else x for x in ops]
        if k=='cla' and n in(98,99):ops[-1]=re.sub(r'\s*(Arts & Culture|Polity)$','',ops[-1])
        if lab!='ABCD':warn.append((n,'lab',lab,ops))
        if any(not x or DEV.search(x) for x in ops) or len(set(ops))<4:warn.append((n,'ops',ops))
        if DEV.search(s) or len(s)<30:warn.append((n,'stem',s[:100]))
        if n not in key:warn.append((n,'nokey'))
        T.append({'n':n,'s':s,'o':[E(x) for x in ops],'a':'ABCD'.find(key.get(n,'?'))})
    A[k]=T;print(k,len(qs),len(T),len(key));[print('  ',w) for w in warn]
json.dump(A,open('ws.json','w'),ensure_ascii=False)
