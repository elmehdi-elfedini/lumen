"""Rasterize Lumen's metallic shell, visor and antenna without external fonts or libraries."""
import struct, zlib, math, pathlib
def chunk(tag, data):
    return struct.pack('>I',len(data))+tag+data+struct.pack('>I',zlib.crc32(tag+data))
def mix(a,b,k):
    k=max(0,min(1,k))
    return tuple(round(x+(y-x)*k) for x,y in zip(a,b))
def pixel(x,y):
    u=abs(x)
    c=None
    if u<.04 and -.78<y<-.44:c=(159,155,235)
    if math.hypot(x,y+.79)<.126:c=(83,249,255)
    r=math.hypot(x/.818,(y-.13)/.733)
    if r<=1:
        c=mix((73,52,167),(205,215,255),.56-y*.75-x*.37)
        c=mix(c,(151,255,255) if x<0 else (239,153,255),max(0,r-.85)*5)
        c=mix(c,(245,255,255),math.exp(-((x+.31)**2+(y+.48)**2)*80))
    if math.hypot(max(u-.393,0),max(abs(y-.12)-.14,0))<.3:
        c=mix((11,8,36),(51,49,108),.25-y-.38*x)
        eye=math.hypot(u-.25,max(abs(y-.094)-.094,0))
        c=mix(c,(33,199,255),.7*math.exp(-eye*12))
        if eye<.076:c=(107,253,255)
        if math.hypot((u-.25)+.017,y+.012)<.033:c=(249,255,255)
        if math.hypot(u-.44,(y-.266)*2)<.075:c=(253,137,210)
        if y>.238 and abs(math.hypot(x,y-.22)-.104)<.022:c=(118,250,255)
    return bytes((*c,255)) if c else bytes(4)
n=512
data=b''.join(b'\0'+b''.join(pixel((2*i+1)/n-1,(2*j+1)/n-1) for i in range(n)) for j in range(n))
pathlib.Path(__file__).with_name('lumen.png').write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',n,n,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(data))+chunk(b'IEND',b''))
