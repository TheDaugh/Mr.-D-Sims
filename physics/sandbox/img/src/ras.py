import struct,numpy as np
from PIL import Image
def load(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[80:84])[0]
    a=np.frombuffer(b[84:84+50*n],dtype=np.dtype([('n','<f4',3),('v','<f4',(3,3)),('a','<u2')]))
    return a['v'].astype(np.float64)
def render(tris,view,colorfn,H=640,ss=3,pad=0.05,bounds=None,ret=False):
    zmin,zmax=tris[...,2].min(),tris[...,2].max()
    th=np.radians({'front':0,'side':90}.get(view,view)); fwd=np.array([-np.sin(th),np.cos(th),0.]); right=np.array([np.cos(th),np.sin(th),0.])
    up=np.array([0,0,1.])
    sx=tris@right; sy=tris@up; dp=tris@fwd
    xmin,xmax=sx.min()-pad,sx.max()+pad; ymin,ymax=zmin,zmax
    if bounds: xmin,xmax,ymin,ymax=bounds
    scale=H*ss/(ymax-ymin+pad)
    W=int((xmax-xmin)*scale)+2; Hh=int((ymax-ymin+pad)*scale)+2
    img=np.zeros((Hh,W,4),np.float64); zb=np.full((Hh,W),1e9)
    light=np.array([-0.4,-0.6,0.7]); light/=np.linalg.norm(light)
    for t in range(len(tris)):
        P=tris[t]; px=(sx[t]-xmin)*scale; py=(ymax-sy[t])*scale+pad*scale*0.5; d=dp[t]
        n=np.cross(P[1]-P[0],P[2]-P[0]); ln=np.linalg.norm(n)
        if ln<1e-12: continue
        n/=ln
        if n@fwd>0: n=-n  # make normal face camera for shading regardless of winding
        x0,x1=int(max(0,np.floor(px.min()))),int(min(W-1,np.ceil(px.max())))
        y0,y1=int(max(0,np.floor(py.min()))),int(min(Hh-1,np.ceil(py.max())))
        if x1<x0 or y1<y0: continue
        X,Y=np.meshgrid(np.arange(x0,x1+1)+0.5,np.arange(y0,y1+1)+0.5)
        den=(py[1]-py[2])*(px[0]-px[2])+(px[2]-px[1])*(py[0]-py[2])
        if abs(den)<1e-9: continue
        l0=((py[1]-py[2])*(X-px[2])+(px[2]-px[1])*(Y-py[2]))/den
        l1=((py[2]-py[0])*(X-px[2])+(px[0]-px[2])*(Y-py[2]))/den
        l2=1-l0-l1
        m=(l0>=-1e-6)&(l1>=-1e-6)&(l2>=-1e-6)
        if not m.any(): continue
        dd=l0*d[0]+l1*d[1]+l2*d[2]
        sub=zb[y0:y1+1,x0:x1+1]; ok=m&(dd<sub)
        if not ok.any(): continue
        pos=(l0[...,None]*P[0]+l1[...,None]*P[1]+l2[...,None]*P[2])[ok]
        col=colorfn(pos,n)
        shade=0.55+0.45*max(0,n@light)
        rgb=np.clip(col*shade,0,255)
        sub[ok]=dd[ok]
        tgt=img[y0:y1+1,x0:x1+1]; tgt[ok,:3]=rgb; tgt[ok,3]=255
    im=Image.fromarray(img.astype(np.uint8),'RGBA').resize((W//ss,Hh//ss),Image.LANCZOS)
    if ret: return im,dict(xmin=xmin,ymax=ymax,ppm=scale/ss,pad=pad)
    return im

def proj_bounds(tris,view,pad=0.05):
    th=np.radians({'front':0,'side':90}.get(view,view)); right=np.array([np.cos(th),np.sin(th),0.])
    sx=tris@right; return sx.min()-pad,sx.max()+pad,tris[...,2].min(),tris[...,2].max()
def rightvec(view):
    th=np.radians(view); return np.array([np.cos(th),np.sin(th),0.]),np.array([-np.sin(th),np.cos(th),0.])
