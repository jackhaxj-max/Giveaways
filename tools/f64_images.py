"""Unpack the F64 page (10 gzip apps) and recompress its images.
usage: python f64_images.py unpack F64.html WORKDIR   ->  gz1..gz10.html
       python f64_images.py images WORKDIR            ->  img.json {md5 of base64: smaller webp base64}
Run f64_parse.mjs between the two, then f64_extract.mjs."""
import sys,re,json,base64,gzip,io,hashlib
from multiprocessing import Pool
def small(s):
    from PIL import Image
    b=base64.b64decode(s);h=hashlib.md5(s.encode()).hexdigest()
    try:
        im=Image.open(io.BytesIO(b));im=im.convert('RGBA');bg=Image.new('RGB',im.size,'white');bg.paste(im,mask=im.split()[3])
        if bg.width>900:bg=bg.resize((900,round(bg.height*900/bg.width)),Image.LANCZOS)
        f=io.BytesIO();bg.save(f,'webp',quality=40,method=6);n=f.getvalue()
        if len(n)<len(b):b=n
    except Exception as e:print('bad image',h,e)
    return h,base64.b64encode(b).decode()
if __name__=='__main__':
    if sys.argv[1]=='unpack':
        t=open(sys.argv[2],encoding='utf8').read()
        for m in re.finditer(r'<script[^>]*id="gz(\d+)"[^>]*>([^<]+)<',t):open(f'{sys.argv[3]}/gz{m[1]}.html','wb').write(gzip.decompress(base64.b64decode(m[2])))
    else:
        w=sys.argv[2];S=set()
        def add(x):
            if isinstance(x,str) and len(x)>100:S.add(x.split(',')[-1])
            elif isinstance(x,(list,dict)):
                for y in (x.values() if isinstance(x,dict) else x):add(y)
        for n in (1,2,3,5,9):
            for t in json.load(open(f'{w}/d{n}.json'))['MOCKS']:
                for q in (t['q'] if n==3 else t):
                    for k in('img','simg','si','g','oi'):add(q.get(k))
        with Pool() as p:r=dict(p.imap_unordered(small,S,50))
        json.dump(r,open(f'{w}/img.json','w'));print(len(r),'images',round(sum(map(len,S))*.75e-6,1),'MB ->',round(sum(map(len,r.values()))*.75e-6,1),'MB')
