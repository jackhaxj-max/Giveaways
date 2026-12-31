import pymupdf,re
def clean(d,p):
    """drop pen ink: fill-only marked-content blocks clipped to the full page after the last text"""
    c=p.read_contents();n=0
    def f(m):
        nonlocal n
        b=m[0]
        if b'Tj' in b or b'TJ' in b or b' Do' in b:return b
        W=re.search(rb'(-?[\d.]+) (-?[\d.]+) ([\d.]+) ([\d.]+) re\s+W\*? n',b[:400])
        full=W and float(W[3])>p.rect.width-2 and float(W[4])>p.rect.height-2
        if full and b.count(b' l')>8: n+=1;return b' EMC '
        return b
    c=re.sub(rb'/P <</MCID \d+>> BDC.*?EMC ',lambda m:(b'/P BMC'+b' EMC ' if f(m)!=m[0] else m[0]),c,flags=re.S)
    x=d.get_new_xref();d.update_object(x,'<<>>');d.update_stream(x,c);p.set_contents(x)
    return n
if __name__=='__main__':
    from sheet import sheet
    for k in('b17','b01','b20','set1'):
        d=pymupdf.open(k+'.pdf');print(k,[clean(d,p) for p in d]);d.save('c_'+k+'.pdf')
    sheet('c_b17',range(1,25),6,330,'a.png');sheet('c_b20',range(1,40),7,280,'b.png')
