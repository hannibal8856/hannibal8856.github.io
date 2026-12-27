# 寫入 360 立體標記 (st3d/sv3d 與 V1 uuid). 用法: inject360.py in.mp4 out.mp4
import sys,struct,uuid
b=open(sys.argv[1],'rb').read()
def box(t,p):return struct.pack('>I4s',8+len(p),t)+p
def kids(d,s,e):
    o=[]
    while s+8<=e:
        n,t=struct.unpack('>I4s',d[s:s+8]);h=8
        if n==1:n=struct.unpack('>Q',d[s+8:s+16])[0];h=16
        if n==0:n=e-s
        o.append((t,s,s+n,h));s+=n
    return o
top=kids(b,0,len(b));mv=[x for x in top if x[0]==b'moov'][0];md=[x for x in top if x[0]==b'mdat'][0]
xml=b'<?xml version="1.0"?><rdf:SphericalVideo xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns:GSpherical="http://ns.google.com/videos/1.0/spherical/"><GSpherical:Spherical>true</GSpherical:Spherical><GSpherical:Stitched>true</GSpherical:Stitched><GSpherical:StitchingSoftware>custom</GSpherical:StitchingSoftware><GSpherical:ProjectionType>equirectangular</GSpherical:ProjectionType><GSpherical:StereoMode>top-bottom</GSpherical:StereoMode></rdf:SphericalVideo>'
U=box(b'uuid',uuid.UUID('ffcc8263-f855-4a93-8814-587a02521fdd').bytes+xml)
fb=lambda t,p:box(t,b'\0\0\0\0'+p)
S=fb(b'st3d',b'\x01')+box(b'sv3d',fb(b'svhd',b'custom\0')+box(b'proj',fb(b'prhd',b'\0'*12)+fb(b'equi',b'\0'*16)))
CONT={b'moov',b'trak',b'mdia',b'minf',b'stbl'}
def video(d,s,e):return b'vide' in d[s:e] and b'vmhd' in d[s:e]
def rb(d,x,isv=False):
    t,s,e,h=x
    if t in CONT:
        v=isv or(t==b'trak' and video(d,s,e));p=b''.join(rb(d,k,v) for k in kids(d,s+h,e))
        if t==b'trak' and v:p+=U
        return box(t,p)
    if t==b'stsd' and isv:
        q=s+h;c=kids(d,q+8,e)[0];return box(t,d[q:q+8]+box(c[0],d[c[1]+8:c[2]]+S))
    return d[s:e]
nm=rb(b,mv);dl=len(nm)-(mv[2]-mv[1]) if mv[1]<md[1] else 0
def fix(d):
    d=bytearray(d)
    def w(s,e):
        for t,a,z,h in kids(d,s,e):
            if t in CONT:w(a+h,z)
            elif t in(b'stco',b'co64'):
                n=struct.unpack('>I',d[a+h+4:a+h+8])[0];f,k=('>I',4) if t==b'stco' else('>Q',8)
                for i in range(n):
                    o=a+h+8+i*k;struct.pack_into(f,d,o,struct.unpack_from(f,d,o)[0]+dl)
    w(0,len(d));return bytes(d)
open(sys.argv[2],'wb').write(b[:mv[1]]+fix(nm)+b[mv[2]:])
