import os
import sys, numpy as np
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); os.chdir(HERE)
from ras import load, render, proj_bounds
PHOTO=os.environ.get('MRD_PHOTO') or sys.exit('set MRD_PHOTO=/path/to/headshot.jpg')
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
# ---- procedural doge and chungus
dogeHead=np.concatenate([box(0,-0.28,0.62,0.22,0.22,0.22),box(0,-0.42,0.58,0.12,0.14,0.1),box(-0.08,-0.24,0.76,0.06,0.05,0.12),box(0.08,-0.24,0.76,0.06,0.05,0.12)])
dogeBody=np.concatenate([box(0,0.1,0.4,0.28,0.55,0.28),box(0,0.42,0.55,0.06,0.12,0.06)]+[box(sx*0.09,sy,0.14,0.07,0.07,0.28) for sx in(-1,1) for sy in(-0.08,0.28)])
doge=np.concatenate([dogeBody,dogeHead])
models['doge']=(doge,paint([
 (lambda p,n:(y(p)<-0.47)&(z(p)>0.55)&(z(p)<0.62)&(abs(x(p))<0.03),'#111111'),
 (lambda p,n:(y(p)<-0.37)&(z(p)>0.64)&(z(p)<0.7)&(abs(x(p))>0.035)&(abs(x(p))<0.085),'#111111'),
 (lambda p,n:(y(p)<-0.34)&(z(p)<0.7)&(z(p)>0.5),'#fbeccb'),
 (lambda p,n:(y(p)<-0.1)&(z(p)<0.5)&(z(p)>0.28)&(abs(x(p))<0.12),'#fbeccb'),
 ],'#d9a24a'))
chBody=np.concatenate([ell((0,0,0.75),(0.55,0.5,0.75)),box(-0.25,-0.1,0.05,0.22,0.35,0.1),box(0.25,-0.1,0.05,0.22,0.35,0.1)])
chHead=ell((0,-0.05,1.45),(0.3,0.28,0.3))
chEarL=ell((-0.14,0,1.95),(0.07,0.05,0.28),10,6)
chEarR=ell((0.14,0,1.95),(0.07,0.05,0.28),10,6)
chung=np.concatenate([chBody,chHead,chEarL,chEarR])
models['chungus']=(chung,paint([
 (lambda p,n:(y(p)<-0.2)&(z(p)>1.45)&(z(p)<1.58)&(abs(x(p))>0.06)&(abs(x(p))<0.15)&(n[1]<-0.3),'#111111'),
 (lambda p,n:(y(p)<-0.28)&(z(p)>1.33)&(z(p)<1.4)&(abs(x(p))<0.05)&(n[1]<-0.3),'#e87a90'),
 (lambda p,n:(z(p)>1.65)&(abs(x(p))<0.04),'#e8a5b5'),
 (lambda p,n:(z(p)<0.12),'#868e96'),
 (lambda p,n:(y(p)<-0.15)&(z(p)<1.2)&(z(p)>0.2)&(abs(x(p))<0.4)&(n[1]<-0.2),'#f1f3f5'),
 ],'#adb5bd'))

# ---------- components ----------
def comps(t):
    n=len(t); parent=list(range(n))
    def f(a):
        while parent[a]!=a: parent[a]=parent[parent[a]]; a=parent[a]
        return a
    seen={}
    for i in range(n):
        for v in t[i]:
            k=tuple(np.round(v,3))
            if k in seen: parent[f(i)]=f(seen[k])
            else: seen[k]=i
    cid=np.array([f(i) for i in range(n)]); out={}
    for c in set(cid):
        m=cid==c; v=t[m].reshape(-1,3); out[c]=dict(mask=m,n=int(m.sum()),x0=v[:,0].min(),x1=v[:,0].max(),y0=v[:,1].min(),y1=v[:,1].max(),z0=v[:,2].min(),z1=v[:,2].max(),cx=(v[:,0].min()+v[:,0].max())/2,cz=(v[:,2].min()+v[:,2].max())/2)
    return out
def pick(t,fn):
    cs=comps(t); m=np.zeros(len(t),bool)
    for c in cs.values():
        if fn(c): m|=c['mask']
    return m
# ---------- mrd: bobble head from the head component ----------
tm=load('mrd.stl').copy(); cs=comps(tm)
hm=pick(tm,lambda c:c['z0']>=1.43 and c['n']>100)
for i in np.where(hm)[0]: tm[i]=(tm[i]-[0,0,1.44])*1.8+[0,0,1.44]
hv=tm[hm].reshape(-1,3); hw=abs(hv[:,0]).max(); hz0=hv[:,2].min(); hz1=hv[:,2].max()
def mrd_f2(pos,n):
    out=np.tile(C('#e8b98a'),(len(pos),1)); done=np.zeros(len(pos),bool)
    head=z(pos)>1.43
    m=head&(n[1]<-0.35); out[m]=face_tex(hw,hz0,hz1)(pos[m],n); done|=m
    m=head&~done&(z(pos)>hz0+0.62*(hz1-hz0)); out[m]=C('#a88b57'); done|=m
    m=head&~done; out[m]=C('#d9a77f'); done|=m
    rules=[(z(pos)<0.09,'#5b3a1e'),(z(pos)<0.80,'#3a3f4d'),
     ((z(pos)>0.95)&(z(pos)<1.45)&(abs(x(pos))<0.05)&(y(pos)<0)&(n[1]<-0.2),'#1f2f5c'),
     ((z(pos)<0.88)&(abs(x(pos))>0.25),SKIN),(z(pos)<1.43,'#5aa0e6')]
    for cond,col in rules:
        m=cond&~done; out[m]=C(col); done|=m
    return out
models['mrd']=(tm,mrd_f2)
LEGS=lambda c:c['z1']<0.92
def side(sg): return lambda c:(c['cx']*sg>0.0)
# ---------- skeleton specs: (name, select, a(x,y,z), b(x,y,z), parent, t, mass-fraction, limit(to, min, max)) ----------
def human(zneck,ztop,zhip,zsh,xsh,zhand,xleg,xhand=None,head_z0=None,arm_sel=None,leg_sel=None,torso_sel=None,head_sel=None,arm_ax=None):
    xhand=xsh if xhand is None else xhand
    sp=[('torso',torso_sel,(0,0,zneck),(0,0,zhip),None,0,.45,None),
        ('head',head_sel,(0,0,zneck),(0,0,ztop),'torso',0,.08,('torso.B',.55,1.02))]
    for nm,sg in (('armL',-1),('armR',1)):
        sp.append((nm,arm_sel(sg),(sg*xsh,0,zsh),(sg*xhand,0,zhand),'torso',(zneck-zsh)/(zneck-zhip),.06,('torso.A',.12,1.03)))
    for nm,sg in (('legL',-1),('legR',1)):
        sp.append((nm,leg_sel(sg),(sg*xleg,0,zhip),(sg*xleg,0,0.03),'torso',1,.17,('torso.A',.55,1.0)))
    return sp
armsel=lambda zmin:(lambda sg:(lambda c:abs(c['cx'])>0.15 and c['z0']>zmin and c['cx']*sg>0))
legsel=lambda sg:(lambda c:c['z1']<0.92 and c['cx']*sg>0)
SK={}
SK['mrd']=human(1.44,hz1,0.85,1.40,0.245,0.84,0.105,arm_sel=armsel(0.8),leg_sel=legsel,
  head_sel=lambda c:c['z0']>=1.43 and c['n']>100,torso_sel=lambda c:c['z0']>=0.8 and abs(c['cx'])<0.2 and not(c['z0']>=1.43 and c['n']>100))
SK['chad']=human(1.56,1.87,0.88,1.42,0.37,0.97,0.14,xhand=0.30,arm_sel=armsel(0.9),leg_sel=legsel,
  head_sel=lambda c:c['z0']>=1.56,torso_sel=lambda c:c['z0']>=0.8 and c['z0']<1.56 and abs(c['cx'])<0.2)
SK['megamind']=human(1.54,2.40,0.95,1.46,0.2,0.98,0.11,arm_sel=armsel(0.9),leg_sel=legsel,
  head_sel=lambda c:c['z0']>=1.45,torso_sel=lambda c:c['z0']>=0.8 and c['z0']<1.45 and abs(c['cx'])<0.15)
SK['tpose']=human(1.33,1.63,0.78,1.275,0.17,1.275,0.105,xhand=0.78,arm_sel=lambda sg:(lambda c:abs(c['cx'])>0.3 and c['cx']*sg>0),leg_sel=legsel,
  head_sel=lambda c:c['z0']>=1.33,torso_sel=lambda c:c['z0']>=0.7 and c['z0']<1.3 and abs(c['cx'])<0.2)
SK['toilet']=[('body',lambda c:not(c['z0']>=0.68 and abs(c['cx'])<0.15 and c['y0']<0.0 and c['z1']>0.8) and not(c['z0']>=0.68 and abs(c['cx'])<0.15 and c['n']>100),(0,0,0.72),(0,0,0.1),None,0,.8,None),
  ('head',lambda c:(c['z0']>=0.68 and abs(c['cx'])<0.15 and c['y0']<0.0 and c['z1']>0.8) or (c['z0']>=0.68 and abs(c['cx'])<0.15 and c['n']>100),(0,0,0.72),(0,0,1.04),'body',0,.2,('body.B',.5,1.02))]
SK['bean']=[('body',lambda c:c['z0']>=0.2 or c['n']>100,(0,0,1.4),(0,0,0.45),None,0,.82,None),
  ('legL',lambda c:c['z1']<0.45 and c['cx']<0 and c['n']<100,(-0.18,0,0.42),(-0.18,0,0.02),'body',1,.09,('body.A',.45,1.02)),
  ('legR',lambda c:c['z1']<0.45 and c['cx']>0 and c['n']<100,(0.18,0,0.42),(0.18,0,0.02),'body',1,.09,('body.A',.45,1.02))]
def arr(t): return t
PARTS={}   # explicit tri arrays for generated models
PARTS['doge']={'body':dogeBody,'head':dogeHead}
SK['doge']=[('body',None,(0,-0.1,0.5),(0,0.45,0.5),None,0,.8,None),('head',None,(0,-0.2,0.6),(0,-0.5,0.58),'body',0,.2,('body.B',.55,1.1))]
PARTS['chungus']={'body':chBody,'head':chHead,'earL':chEarL,'earR':chEarR}
SK['chungus']=[('body',None,(0,0,1.3),(0,0,0.1),None,0,.72,None),('head',None,(0,0,1.28),(0,0,1.72),'body',0,.18,('body.B',.55,1.02)),
  ('earL',None,(-0.14,0,1.72),(-0.14,0,2.2),'head',0.9,.05,('head.A',.3,1.03)),('earR',None,(0.14,0,1.72),(0.14,0,2.2),'head',0.9,.05,('head.A',.3,1.03))]
import json
VIEWS={'f':0,'q':55}
MAN={}
os.makedirs('out',exist_ok=True)
for k,(tri,fn) in models.items():
    spec=SK[k]; sel={}
    if k in PARTS: sel={n:PARTS[k][n] for n in PARTS[k]}
    else:
        cs=comps(tri); used=np.zeros(len(tri),bool)
        for (nm,sf,a,b,par,tt,mm,lim) in spec:
            m=np.zeros(len(tri),bool)
            for c in cs.values():
                if sf(c) and not (c['mask']&used).any(): m|=c['mask']
            used|=m; sel[nm]=tri[m]
        left=tri[~used]
        if len(left): 
            # leftovers go to the first (root) part
            sel[spec[0][0]]=np.concatenate([sel[spec[0][0]],left])
    h=float(tri[...,2].max()); MAN[k]={'h':round(h,3),'skel':[],'views':{}}
    for (nm,sf,a,b,par,tt,mm,lim) in spec:
        d={'n':nm,'parent':par,'t':tt,'m':mm,'lim':lim}
        for vn,ang in VIEWS.items():
            r=np.array([np.cos(np.radians(ang)),np.sin(np.radians(ang)),0])
            d['a_'+vn]=[round(float(np.dot(a,r)),4),a[2]]; d['b_'+vn]=[round(float(np.dot(b,r)),4),b[2]]
        MAN[k]['skel'].append(d)
    for vn,ang in VIEWS.items():
        bnds=proj_bounds(tri,ang); fwd=np.array([-np.sin(np.radians(ang)),np.cos(np.radians(ang)),0])
        order=sorted(sel.keys(),key=lambda n:-float((sel[n].mean((0,1))@fwd)))
        plist=[]
        for nm in order:
            if len(sel[nm])==0: continue
            im,info=render(sel[nm],ang,fn,H=520,ss=3,bounds=bnds,ret=True)
            bb=im.getbbox()
            if not bb: continue
            ppm=info['ppm']; im=im.crop(bb); fn_=f'{k}_{nm}_{vn}.png'; im.save('out/'+fn_)
            sd=[d for d in MAN[k]['skel'] if d['n']==nm][0]
            def px(p): return [round((p[0]-info['xmin'])*ppm-bb[0],1), round((info['ymax']-p[1])*ppm+info['pad']*ppm*0.5-bb[1],1)]
            plist.append({'n':nm,'img':fn_,'w':im.width,'h':im.height,'a':px(sd['a_'+vn]),'b':px(sd['b_'+vn])})
        MAN[k]['views'][vn]={'ppm':round(ppm,3),'parts':plist}
json.dump(MAN,open('out2/parts.json','w'),separators=(',',':'))
print({k:(v['h'],[p['n'] for p in v['views']['q']['parts']]) for k,v in MAN.items()})
