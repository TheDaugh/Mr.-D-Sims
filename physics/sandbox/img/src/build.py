import os, sys, numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ras import load, render
PHOTO=os.environ.get('MRD_PHOTO','mrd-photo.jpg')
def C(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16) for i in (0,2,4)],float)
def paint(rules,default):
    def f(pos,n):
        out=np.tile(C(default),(len(pos),1)); done=np.zeros(len(pos),bool)
        for cond,col in rules:
            m=cond(pos,n)&~done
            if m.any():
                out[m]=col(pos[m],n) if callable(col) else C(col); done|=m
        return out
    return f
x=lambda p:p[:,0]; y=lambda p:p[:,1]; z=lambda p:p[:,2]
def box(cx,cy,cz,sx,sy,sz):
    v=np.array([[a,b,c] for a in(-1,1) for b in(-1,1) for c in(-1,1)],float)*np.array([sx,sy,sz])/2+[cx,cy,cz]
    f=[(0,1,3),(0,3,2),(4,6,7),(4,7,5),(0,4,5),(0,5,1),(2,3,7),(2,7,6),(0,2,6),(0,6,4),(1,5,7),(1,7,3)]
    return np.array([[v[i] for i in t] for t in f])
def ell(c,r,nu=18,nv=10):
    T=[]
    def P(a,b): return np.array([c[0]+r[0]*np.sin(b)*np.cos(a),c[1]+r[1]*np.sin(b)*np.sin(a),c[2]+r[2]*np.cos(b)])
    for i in range(nu):
        for j in range(nv):
            a0,a1=2*np.pi*i/nu,2*np.pi*(i+1)/nu; b0,b1=np.pi*j/nv,np.pi*(j+1)/nv
            T.append([P(a0,b0),P(a1,b0),P(a1,b1)]); T.append([P(a0,b0),P(a1,b1),P(a0,b1)])
    return np.array(T)
SKIN='#e8b98a'; 
photo=np.array(Image.open(PHOTO).convert('RGB').crop((335,130,1140,1225)))
def face_tex(hw,z0,z1):
    H,W,_=photo.shape
    def f(pos,n):
        u=np.clip(((pos[:,0]/hw)+1)/2,0,.999); v=np.clip(1-(pos[:,2]-z0)/(z1-z0),0,.999)
        return photo[(v*H).astype(int),(u*W).astype(int)].astype(float)
    return f
models={}
# ---- STL models, painted
t=load('bean.stl')
models['bean']=(t,paint([
 (lambda p,n:(z(p)<0.42),'#9b1c1c'),
 (lambda p,n:(y(p)>0.28),'#8c1d1d'),
 (lambda p,n:(y(p)<-0.28)&(z(p)>0.85)&(z(p)<1.3)&(abs(x(p))<0.3),'#9be3f2'),
 ],'#e03131'))
t=load('chad.stl')
models['chad']=(t,paint([
 (lambda p,n:(z(p)<0.09),'#f1f3f5'),
 (lambda p,n:(z(p)<0.92),'#27408b'),
 (lambda p,n:(z(p)>1.80),'#2a1d12'),
 (lambda p,n:(z(p)>1.66)&(z(p)<1.74)&(y(p)<0)&(n[1]<-0.3),'#111111'),
 (lambda p,n:(z(p)>1.52),SKIN),
 (lambda p,n:(abs(x(p))>0.3)&(z(p)>0.85),SKIN),
 (lambda p,n:(z(p)>0.92),'#161616'),
 ],SKIN))
t=load('megamind.stl')
models['megamind']=(t,paint([
 (lambda p,n:(z(p)<0.09),'#ffffff'),
 (lambda p,n:(z(p)>1.62)&(z(p)<1.92)&(y(p)<-0.1)&(n[1]<-0.4)&(abs(x(p))<0.09)&(abs(x(p))>0.03),'#ffffff'),
 (lambda p,n:(z(p)>1.62),'#3f7be0'),
 (lambda p,n:(abs(x(p))>0.19)&(z(p)<1.0)&(z(p)>0.8),'#ffffff'),
 (lambda p,n:(z(p)>1.0)&(z(p)<1.5)&(abs(x(p))<0.07)&(y(p)<0)&(n[1]<-0.3),'#c92a2a'),
 ],'#16181d'))
t=load('toilet.stl')
models['toilet']=(t,paint([
 (lambda p,n:(z(p)>0.66)&(y(p)<-0.12)&(n[1]<-0.3)&(z(p)>0.72)&(z(p)<0.8)&(abs(x(p))<0.1),'#7a1414'),
 (lambda p,n:(z(p)>0.82)&(z(p)<0.9)&(y(p)<-0.1)&(n[1]<-0.3)&(abs(x(p))>0.04)&(abs(x(p))<0.13),'#111111'),
 (lambda p,n:(x(p)**2+(y(p)+0.04)**2+(z(p)-0.86)**2<0.17**2),SKIN),
 (lambda p,n:(y(p)>0.12),'#c8cdd3'),
 (lambda p,n:(z(p)<0.3),'#dfe3e8'),
 (lambda p,n:(z(p)>0.3)&(z(p)<0.7)&(n[2]>0.5),'#6fb4e8'),
 ],'#f4f6f8'))
t=load('tpose.stl')
models['tpose']=(t,paint([
 (lambda p,n:(z(p)<0.08),'#f1f3f5'),
 (lambda p,n:(z(p)<0.82),'#2b4a7a'),
 (lambda p,n:(z(p)>1.38)&(z(p)<1.62)&(abs(x(p))<0.14)&(y(p)<-0.02)&(n[1]<-0.3)&((abs(abs(x(p))-0.045)<0.022)&(z(p)>1.46)&(z(p)<1.5)),'#111111'),
 (lambda p,n:(z(p)>1.58),'#3a2a1a'),
 (lambda p,n:(z(p)>1.38),SKIN),
 (lambda p,n:(abs(x(p))>0.62),SKIN),
 ],'#8d99ae'))
# ---- Mr D: bobble head with the photo on the front
t=load('mrd.stl').copy()
hm=t[...,2]>1.49
for i in range(len(t)):
    if (t[i][:,2]>1.49).all():
        t[i]=(t[i]-[0,0,1.49])*1.8+[0,0,1.49]
hz0=1.49; hz1=(load('mrd.stl')[...,2].max()-1.49)*1.8+1.49; hw=0.29/2*1.8*1.0
hw=max(abs(t[(t[...,2]>1.49)][:,0]))
def mrd_f(pos,n):
    out=np.tile(C('#e8b98a'),(len(pos),1)); done=np.zeros(len(pos),bool)
    head=z(pos)>1.49
    front=head&(n[1]<-0.35)
    ft=face_tex(hw,hz0,hz1)
    m=front; out[m]=ft(pos[m],n)
    done|=m
    m=head&~done&(z(pos)>hz0+0.62*(hz1-hz0)); out[m]=C('#a88b57'); done|=m
    m=head&~done; out[m]=C('#d9a77f'); done|=m
    rules=[
     (z(pos)<0.09,'#5b3a1e'),(z(pos)<0.80,'#3a3f4d'),
     ((z(pos)>0.95)&(z(pos)<1.45)&(abs(x(pos))<0.05)&(y(pos)<0)&(n[1]<-0.2),'#1f2f5c'),
     ((z(pos)<0.88)&(abs(x(pos))>0.25),SKIN),
     (z(pos)<1.49,'#5aa0e6')]
    for cond,col in rules:
        m=cond&~done; out[m]=C(col); done|=m
    return out
models['mrd']=(t,mrd_f)
# ---- procedural doge and chungus
doge=np.concatenate([box(0,0.1,0.4,0.28,0.55,0.28),box(0,-0.28,0.62,0.22,0.22,0.22),box(0,-0.42,0.58,0.12,0.14,0.1),box(-0.08,-0.24,0.76,0.06,0.05,0.12),box(0.08,-0.24,0.76,0.06,0.05,0.12),box(0,0.42,0.55,0.06,0.12,0.06)]+[box(sx*0.09,sy,0.14,0.07,0.07,0.28) for sx in(-1,1) for sy in(-0.08,0.28)])
models['doge']=(doge,paint([
 (lambda p,n:(y(p)<-0.47)&(z(p)>0.55)&(z(p)<0.62)&(abs(x(p))<0.03),'#111111'),
 (lambda p,n:(y(p)<-0.37)&(z(p)>0.64)&(z(p)<0.7)&(abs(x(p))>0.035)&(abs(x(p))<0.085),'#111111'),
 (lambda p,n:(y(p)<-0.34)&(z(p)<0.7)&(z(p)>0.5),'#fbeccb'),
 (lambda p,n:(y(p)<-0.1)&(z(p)<0.5)&(z(p)>0.28)&(abs(x(p))<0.12),'#fbeccb'),
 ],'#d9a24a'))
chung=np.concatenate([ell((0,0,0.75),(0.55,0.5,0.75)),ell((0,-0.05,1.45),(0.3,0.28,0.3)),ell((-0.14,0,1.95),(0.07,0.05,0.28),10,6),ell((0.14,0,1.95),(0.07,0.05,0.28),10,6),box(-0.25,-0.1,0.05,0.22,0.35,0.1),box(0.25,-0.1,0.05,0.22,0.35,0.1)])
models['chungus']=(chung,paint([
 (lambda p,n:(y(p)<-0.2)&(z(p)>1.45)&(z(p)<1.58)&(abs(x(p))>0.06)&(abs(x(p))<0.15)&(n[1]<-0.3),'#111111'),
 (lambda p,n:(y(p)<-0.28)&(z(p)>1.33)&(z(p)<1.4)&(abs(x(p))<0.05)&(n[1]<-0.3),'#e87a90'),
 (lambda p,n:(z(p)>1.65)&(abs(x(p))<0.04),'#e8a5b5'),
 (lambda p,n:(z(p)<0.12),'#868e96'),
 (lambda p,n:(y(p)<-0.15)&(z(p)<1.2)&(z(p)>0.2)&(abs(x(p))<0.4)&(n[1]<-0.2),'#f1f3f5'),
 ],'#adb5bd'))
HM={}
for k,(tri,fn) in models.items():
    for v in(0,55):
        im=render(tri,v,fn,H=520,ss=3)
        bb=im.getbbox(); im=im.crop(bb); im.save(f'out/{k}{"" if v==0 else "_side"}.png')
    HM[k]=round(float(tri[...,2].max()),2)
print(HM)
