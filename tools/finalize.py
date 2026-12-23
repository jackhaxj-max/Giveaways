"""Normalise PDF output, build computer sets and catalog.json."""
import json,glob,re,collections,os
T='jakassc/data/t/';cat=[]
for k in 'hguvsb':cat+=json.load(open(f'google_drive/cat-{k}.json'))
def P(s):return ''.join('<p>%s</p>'%l.strip() for l in s.split('\n') if l.strip())
secs=collections.Counter()
for c in cat:
    f=T+c['id']+'.json';d=json.load(open(f))
    if isinstance(d,dict):continue
    out=[]
    for q in d:
        s=P(q['s'])
        if q.get('i'):
            alt=re.sub('<[^>]+>','',q['s']).replace('"','&quot;').replace('\n',' ')[:300]
            s=f'<img src="img/{q["i"][0]}" width="{round(q["i"][1]*1.7)}" height="{round(q["i"][2]*1.7)}" alt="{alt or "Question figure"}">'
        r={'s':s,'o':['']*4 if q.get('io') else q['o'],'a':q['a']}
        for k in('sec','d'):
            if q.get(k):r[k]=q[k]
        out.append(r)
    ss=[q['sec'] for q in out if 'sec' in q]
    if len(ss)<2:
        for q in out:q.pop('sec',None)
        ss=[]
    secs[(c['g'],tuple(ss),len(out))]+=1
    json.dump({'q':out},open(f,'w'),ensure_ascii=False,separators=(',',':'))
for k,v in secs.items():
    if not k[0].startswith('ch-'):print(k,v)
for c in cat:
    g=c['g']
    if g.endswith('cbt1') or 'cbt1-' in g:c['m']=90;c['neg']=1/3
    elif g.endswith('cbt2'):c['m']=90;c['neg']=1/3
    elif g.startswith('ch-'):c['m']=max(10,round(c['n']*.9));c['neg']=1/3
    elif g=='prediction':c['m']=180
# computer questions from English NTPC papers
R=[('MS Office & Shortcuts',r'\b(MS[- ]?(Word|Excel|PowerPoint|Office|Access|Paint)|Microsoft (Word|Excel|PowerPoint|Office|365)|spreadsheet|Ctrl ?\+|shortcut key|keyboard shortcut|PowerPoint|slide show|mail merge|worksheet|word processor|function key)\b'),
('Internet, Networking & Security',r'\b(e-?mail|web ?browser|internet|URL|IP address|LAN|WAN|PAN|MAN|network topology|topology|computer network|HTTPS?|HTML|router|modem|Wi-?Fi|DNS|TCP|protocol|search engine|cloud (computing|storage)|hyperlink|website|web page|Bluetooth|networking)\b'),
('Internet, Networking & Security',r'\b(malware|computer virus|antivirus|phishing|firewall|ransomware|spyware|trojan|cyber ?(security|attack|crime)|two-factor|encryption|keylogger|hacker)\b'),
('Operating System & Software',r'\b(operating system|Windows (10|11|XP|7)|Linux|Unix|Android|system software|application software|utility software|open[- ]source software|file extension|recycle bin|control panel|taskbar|device driver|programming language|compiler|software|DBMS|database)\b'),
('Fundamentals, Hardware & Memory',r'\b(CPU|ALU|RAM|ROM|cache memory|computer|motherboard|hard disk|SSD|pen drive|input device|output device|printer|scanner|mouse|keyboard|megabytes?|gigabytes?|terabytes?|kilobytes?|ASCII|Unicode|supercomputer|joystick|USB|OCR|OMR|MICR|barcode reader|primary memory|secondary (memory|storage))\b')]
bad=re.compile(r'decibel|₹|cost price|days|marks obtained|sold|price|seated|sits|related to|profit|km|triangle|ratio|coded|Statements?:|Conclusions?|persons|row|shelf|boxes|letter-|given series|compiler of the book|pattern|20(24|25|26)|launched|Google Beam|hosted|platform|same way',re.I)
seen=set();B=collections.OrderedDict((k,[]) for k,_ in R)
for c in cat:
    if c['g'] not in('grad-cbt1','ug-cbt1-2025','ug-cbt1-2026','grad-cbt2','ug-cbt2'):continue
    for i,q in enumerate(json.load(open(T+c['id']+'.json'))['q']):
        if '<img' in q['s'] or not all(q['o']):continue
        t=re.sub('<[^>]+>',' ',q['s']);opt=' '.join(q['o'])
        if bad.search(t):continue
        k=re.sub(r'\W','',t.lower())+re.sub(r'\W','',''.join(sorted(q['o'])).lower())
        if k in seen:continue
        for name,r in R:
            if re.search(r,t) or (len(re.findall(r,opt))>=2):
                seen.add(k);x={z:q[z] for z in('s','o','a')};x['d']=c['t'];B[name].append(x);break
i=0
for name in ['Fundamentals, Hardware & Memory','Operating System & Software','MS Office & Shortcuts','Internet, Networking & Security']:
    i+=1;id=f'comp-{i}';json.dump({'q':B[name]},open(T+id+'.json','w'),ensure_ascii=False,separators=(',',':'))
    cat.append({'id':id,'g':'m-computer','t':name,'n':len(B[name]),'m':max(5,round(len(B[name])*.6))})
    print(name,len(B[name]));
# newest first for shifts
def key(c):
    d,m,y=c['dt'].split('/');return (y,m,d,c['sh'])
sh=[c for c in cat if c.get('dt')];rest=[c for c in cat if not c.get('dt')]
sh.sort(key=lambda c:key(c)[:3],reverse=True)
json.dump({'tests':rest+sh},open('jakassc/data/catalog.json','w'),ensure_ascii=False,separators=(',',':'))
n=0;bad=0
for c in rest+sh:
    d=json.load(open(T+c['id']+'.json'));assert len(d['q'])==c['n'],c;n+=c['n']
    for q in d['q']:
        if not(0<=q['a']<4 and len(q['o'])==4):print('OPT',c['id'],q)
        for m in re.findall(r'src="([^"]+)"',q['s']+''.join(q['o'])+q.get('e','')):assert os.path.exists('jakassc/'+m),m
        if not q['s']:bad+=1
print(len(cat),'tests',n,'questions; empty stems',bad)
