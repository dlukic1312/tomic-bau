# Gehweg im Strassenfoto perspektivisch pflastern. Liefert q-fotopf.png (fertig gepflastert) und q-arbeit.png (offene Bettung, dahinter noch Asphalt).
# Kamera wie in hinten.py: x=0, 7,5 m vor der Schnittebene, 1,75 m hoch. Der Gehweg liegt 10 cm ueber der Strasse.
import cv2,numpy as np
P,XL,ZO,D,HK=230,-2.5,5.4,7.5,1.75
f=cv2.imread('q-foto16.png')
m=np.zeros(f.shape[:2],np.uint8);m[620:660,2580:2618]=255;f=cv2.inpaint(f,m,4,cv2.INPAINT_TELEA)
# Umriss im Foto, abgelesen (Ausschnitt ab x=-1, z=1,5)
bord=[(1640,362),(1560,338),(1370,287),(1200,237),(1050,200),(900,158),(800,125),(700,92),(650,68),(620,48),(622,40)]
wand=[(2230,372),(2140,349),(2010,318),(1850,286),(1700,252),(1590,233),(1545,227),(1440,208),(1335,190),(1180,162),(1085,137),(1030,132),(970,120),(900,102),(800,79),(745,58),(733,42)]
U=lambda l:np.array([(x+1.5*P,y+int(3.9*P)) for x,y in l],np.float32)
b,w=U(bord),U(wand)
# Bordstein im Foto so ausrichten, dass er an der Schnittebene den Bordstein im Schnitt trifft (Innenkante x=6,35 bei z=0,1)
def randlinie(l,yy):o=np.argsort(l[:,1]);return np.interp(yy,l[o,1],l[o,0])
YO,YU=(ZO-.81)*P,(ZO-.1)*P;SOLL=(6.35-XL)*P;V=SOLL-randlinie(b,YU)
versatz=lambda yy:np.clip((yy-YO)/(YU-YO),0,1.25)*V
h_,w_=f.shape[:2];gx,gy=np.meshgrid(np.arange(w_,dtype=np.float32),np.arange(h_,dtype=np.float32));zk=gy[:,0]
k0=randlinie(b,zk);kw=np.maximum(randlinie(w,zk),k0+40);k1=np.minimum(k0+versatz(zk),kw-30);kl=k0-5*P
qx=gx.copy()
for y in range(int(YO),h_):qx[y]=np.interp(gx[y],[0,max(kl[y],1),k1[y],kw[y],w_+400],[0,max(kl[y],1),k0[y],kw[y],w_+400])
f=cv2.remap(f,qx,gy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);b[:,0]=np.minimum(b[:,0]+versatz(b[:,1]),randlinie(w,b[:,1])-30)
SS=4;X0,X1,Y0,Y1=int(b[:,0].min())-4,int((8.3+2.5)*P),int(min(b[:,1].min(),w[:,1].min()))-3,min(f.shape[0],int(5.45*P))
xs=(np.arange((X1-X0)*SS)+.5)/SS+X0;ys=(np.arange((Y1-Y0)*SS)+.5)/SS+Y0;xx,yy=np.meshgrid(xs.astype(np.float32),ys.astype(np.float32));x=xx/P+XL;z=ZO-yy/P
def boden(h):t=(HK-h)/(HK-z);return x*t,D*(t-1)
def welt(p,h=.1):X,Z=p[:,0]/P+XL,ZO-p[:,1]/P;t=(HK-h)/(HK-Z);return X*t,D*(t-1)
mask=np.zeros(xx.shape,np.uint8);poly=np.vstack([b,w[::-1]]);cv2.fillPoly(mask,[np.round((poly-[X0,Y0])*SS*16).astype(np.int32)],255,shift=4)
# Laternenmast freihalten
mast=(np.abs(xx-(1012+1.5*P))<8)&(yy<128+3.9*P);mask[mast]=0
X,Y=boden(.1);bx,by=welt(b);o=np.argsort(by);kx=np.interp(Y,by[o],bx[o]).astype(np.float32);q=X-kx   # q: Abstand vom Bordstein
rng=np.random.default_rng(4)
def pflaster(q,Y):
    r=np.floor(Y/.1).astype(int);v=Y/.1-r;u=(q+(r%2)*.1)/.2;c=np.floor(u).astype(int);u=u-c
    h=((r*7919+c*104729)%997).astype(int);ton=rng.permutation(997)/997.;k=ton[h]
    fx=np.minimum(u,1-u)*.2;fy=np.minimum(v,1-v)*.1;d=np.minimum(fx,fy)
    fuge=np.clip((d-.002)/.0015,0,1);fase=np.clip((d-.002)/.007,0,1);hell=.80+.36*k+.04*(1-fase)
    n=cv2.resize(rng.normal(0,1,(q.shape[0]//2+1,q.shape[1]//2+1)).astype(np.float32),(q.shape[1],q.shape[0]))*.025
    a=(hell+n)[...,None]*np.array([1.0,.985,.965]) ;return a*(.34+.66*fuge[...,None])*(.90+.10*fase[...,None])
ph=f[Y0:Y1,X0:X1].astype(np.float32)/255
licht=cv2.GaussianBlur(ph.mean(2),(0,0),9);mk=(cv2.resize(mask,(X1-X0,Y1-Y0),interpolation=cv2.INTER_AREA)/255.).astype(np.float32)
# Licht nur aus dem Gehweg selbst mitteln, damit Zaun und Mauer nicht einstrahlen
g=cv2.GaussianBlur(ph.mean(2)*mk,(0,0),14)/np.maximum(cv2.GaussianBlur(mk,(0,0),14),1e-3);fein=cv2.GaussianBlur(ph.mean(2),(0,0),1.2)/np.maximum(g,1e-3);g=g*(.55+.45*np.clip(fein,.4,1.3));gm=g[mk>.9].mean();g=.3*g+.7*gm*np.clip(g/gm,.8,1.15)
klein=lambda a:cv2.resize(a.astype(np.float32),(X1-X0,Y1-Y0),interpolation=cv2.INTER_AREA)
st=klein(pflaster(q,Y))*g[...,None]*1.40*np.array([1.07,.965,1.0])
fertig=ph*(1-mk[...,None])+np.clip(st,0,1)*mk[...,None]
out=f.copy();out[Y0:Y1,X0:X1]=(np.clip(fertig,0,1)*255).astype(np.uint8);cv2.imwrite('q-fotopf.png',out)
# Arbeitsstand: bis y=A gepflastert, bis E offene Bettung, dahinter alter Asphalt
A,E=1.6,4.1
stufe=A+.1*np.floor(np.clip(q,0,3)/.55%2)*2   # verzahnte Vorderkante
offen=(Y>stufe)&(Y<E);X2,Y2=boden(.02);unten=(Y2<E)&(Y2>stufe-.1)
s=cv2.imread('../ph/tex/dense_sand_d.jpg').astype(np.float32)/255;s=cv2.resize(s,(1024,1024),interpolation=cv2.INTER_AREA);sh,sw=s.shape[:2]
sand=cv2.remap(s,((X2/1.1%1)*(sw-1)).astype(np.float32),((Y2/1.1%1)*(sh-1)).astype(np.float32),cv2.INTER_LINEAR);sand=sand/sand.mean();sand=(.38*sand+.62*sand.mean(2,keepdims=True))*np.array([1.0,.97,1.04])
zug=1+.05*np.sin(Y2*2*np.pi/.9+q)   # Abziehspuren
sand=sand*zug[...,None]*1.32;kante=np.ones_like(sand)*np.array([.62,.60,.60])
schatten=np.clip((E-Y2)/.12,0,1)*.35+.65
lage=np.where(unten[...,None],sand*schatten[...,None],kante)
ar=klein(lage)*g[...,None];om=klein((offen&(mask>0)).astype(np.float32));al=klein(((Y>=E)&(mask>0)).astype(np.float32))
rgb=(np.clip(ar,0,1)*om[...,None]+ph*al[...,None])/np.maximum(om+al,1e-4)[...,None];a=np.clip(om+al,0,1)
o4=np.zeros((*f.shape[:2],4),np.uint8);o4[Y0:Y1,X0:X1,:3]=(np.clip(rgb,0,1)*255).astype(np.uint8);o4[Y0:Y1,X0:X1,3]=(a*255).astype(np.uint8);cv2.imwrite('q-arbeit.png',o4)

# Frischer Asphalt nur auf der Fahrbahn: Streifen 1,36 m tief ab der Schnittebene, bis an die Aussenkante des Bordsteins
xx,yy=np.meshgrid(np.arange(w_)+.5,np.arange(h_)+.5);X=xx/P+XL;Z=ZO-yy/P;tt=HK/(HK-np.minimum(Z,1.7));Yg=D*(tt-1);Xg=X*tt
aussen=randlinie(b,yy)-.15*P/((HK)/(HK-np.minimum(Z,1.7)))
weich=lambda v,b_:np.clip(v/b_,0,1)
a=weich(aussen-xx,2)*weich(1.36-Yg,.05)*(Z>=0)*weich(Xg-2.2,.03)
neu=np.dstack([np.clip(cv2.GaussianBlur(out,(0,0),1).astype(np.float32)*.35+out.astype(np.float32)*.37,0,255),a*255]).astype(np.uint8);cv2.imwrite('q-asphalt.png',neu)
