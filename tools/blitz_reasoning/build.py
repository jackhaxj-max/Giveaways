import json,re,os,shutil,glob,html
src=open('tools/extract_html.py').read();i=src.index('# Blitz\n');j=src.index("for f in sorted(glob.glob(G+'TEST-*.html')")
import collections;from html.parser import HTMLParser
ns=dict(re=re,html=html,HTMLParser=HTMLParser,json=json);exec(src[i:j],ns);clean=ns['clean'];OUT='jakassc/data/t/'
cat=json.load(open('jakassc/data/catalog.json'));T=[t for t in cat['tests'] if not re.match(r'(bz-(18|19|20)|br-|bw-)',t['id'])]
new={'blitz':[],'blitz-r':[],'rz-ws':[]}
def save(id,g,t,qs,m,**k):
    for q in qs:assert len(q['o'])==4 and all(q['o']) and q['s'] and 0<=q['a']<4,(id,q)
    for q in qs:q['s']=re.sub(r'(?<=[a-z])- (?=[a-z])','-',q['s']);q['o']=[re.sub(r'(?<=[a-z])- (?=[a-z])','-',o) for o in q['o']]
    json.dump({'q':qs},open(OUT+id+'.json','w'),ensure_ascii=False,separators=(',',':'));new[g].append({'id':id,'g':g,'t':t,'n':len(qs),'m':m,**k})
for n in(18,19,20):
    s=open(f'google_drive/TEST- {n}.html',encoding='utf8').read();i=s.index('const QUESTIONS = [');Q,_=json.JSONDecoder().raw_decode(s[i+18:])
    print(n,len(Q),Q[0].keys());qs=[{'s':clean(q['question']),'o':[clean(q[f'option_{j}'],True) for j in(1,2,3,4)],'a':int(q['answer'])-1} for q in Q]
    for q in qs:
        if all(re.match(r'\(?%s\)\s*'%c,x,re.I) for c,x in zip('abcd',q['o'])):q['o']=[re.sub(r'^\(?[a-dA-D]\)\s*','',x) for x in q['o']]
    save(f'bz-{n}','blitz',f'Blitz Maths Test {n}',qs,30,neg=0)
b=json.load(open('jakassc/data/blitz-images.json'));u={x.rsplit('/',1)[0]+'/' for x in ns['URL']};print(u,len(ns['URL']));assert u<={b['base']}
b['files']=sorted(set(b['files'])|{x.split('/')[-1] for x in ns['URL']});json.dump(b,open('jakassc/data/blitz-images.json','w'))
f=lambda L:[{'s':q['s'],'o':q['o'],'a':q['a']} for q in L]
A=json.load(open('/tmp/r/all.json'))
for n in range(1,21):save(f'br-{n:02d}','blitz-r',f'Blitz Reasoning Test {n}',f(A['b%02d'%n]),30,neg=0)
W=json.load(open('/tmp/r/ws.json'))
for k,t in(('ana','Analogy'),('cla','Classification'),('cod','Coding-Decoding'),('ser','Series')):save('bw-'+k,'rz-ws',t+' · Previous year worksheet',f(W[k]),100)
save('bw-set10','rz-ws','CGL Mains Practice Set 10',f(json.load(open('/tmp/r/set.json'))['set']),30)
z=max(i for i,t in enumerate(T) if t['g']=='blitz')+1;T[z:z]=new['blitz']+new['blitz-r']+new['rz-ws'];cat['tests']=T
raw=open('jakassc/data/catalog.json').read();json.dump(cat,open('jakassc/data/catalog.json','w'),ensure_ascii=False,separators=(',',':') if '": ' not in raw[:200] else None)
shutil.rmtree('jakassc/img/bz',ignore_errors=True);os.makedirs('jakassc/img/bz')
used=set(re.findall(r'img/bz/([^"\\]+)',''.join(open(x).read() for x in glob.glob(OUT+'b[rw]-*.json'))))
for x in used:shutil.copy('/tmp/r/img/'+x,'jakassc/img/bz/'+x)
print(len(used),len(T),sum(t['n'] for t in T))
