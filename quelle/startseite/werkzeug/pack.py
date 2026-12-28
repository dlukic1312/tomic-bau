import cv2,numpy as np
from PIL import Image
Z='/home/claude/tomic-bau/assets/start/'
def ab(n,img,q,alpha=True):
    # Pillow statt ImageMagick: dort blieb die Qualitätsstufe ohne Wirkung
    if img.shape[2]==4 and alpha:p=Image.fromarray(cv2.cvtColor(img,cv2.COLOR_BGRA2RGBA))
    else:p=Image.fromarray(cv2.cvtColor(img[...,:3],cv2.COLOR_BGR2RGB))
    p.save(Z+n+'.webp',quality=q,alpha_quality=85,method=6)
    p.resize((round(p.width*.68),round(p.height*.68)),Image.LANCZOS).save(Z+n+'-s.webp',quality=q-4,alpha_quality=80,method=6)
import gehweg # pflastert den Gehweg: q-fotopf.png und q-arbeit.png
f=cv2.imread('q-fotopf.png')
f=f[:1242];ab('foto',f,52,False)
# Abend: abdunkeln, warmes Fensterlicht und Strassenlaterne
g=f.astype(np.float32)/255;b_,g_,r_=cv2.split(g);h,w=r_.shape;warm=np.clip((r_-b_-.13)*5,0,1)*(r_>.3);warm[int(h*.72):]=0;warm[:int(h*.45)]=0;dach=np.zeros_like(warm);warm[:,int(w*.05):int(w*.17)]*=1;warm=cv2.GaussianBlur(warm,(0,0),2)
n=(g**1.3)*np.array([.86,.66,.60])+warm[...,None]*np.array([.2,.6,1.0])*(.5+r_[...,None])
lam=np.zeros_like(warm);lx,ly=int(430/1400*w),int(113/433*h);cv2.ellipse(lam,(lx,ly),(26,7),6,0,360,1,-1)
for s,a in((3,1.6),(14,1.8),(60,3.5),(190,11)):n+=cv2.GaussianBlur(lam,(0,0),s)[...,None]*np.array([.45,.78,1.0])*a
for s,a in((10,.5),(40,1.0),(120,1.4)):n+=cv2.GaussianBlur(warm,(0,0),s)[...,None]*np.array([.12,.4,.8])*a
ab('abend',np.clip(n*255,0,255).astype(np.uint8),45,False)
for p,n in(('A','grund'),('B','offen'),('C','zu'),('H','haus'),('L','licht'),('decke','decke'),('loeffel','loeffel'),('walze','walze'),('schacht','schacht'),('erdkante','erdkante')):
    i=cv2.imread(f'q-{p}.png',-1);c=i[...,:3].astype(np.float32)/255;c=np.clip(c**.92*1.1,0,1);c=c*c*(3-2*c)*.3+c*.7;
    if p in('A','decke'): # Schnittflaeche der Pflastersteine an die Oberseite im Foto angleichen
        x0,zo=(-2.5,1.6) if p=='A' else (2.18,.55);k=230 if p=='A' else 200;q=(slice(round((zo-.103)*k),round((zo-.018)*k)),slice(round((6.352-x0)*k),round((7.80-x0)*k)));c[q]*=np.array([.62,.60,.60])
    if p=='decke':
        # Oberseite durch den Asphalt aus dem Foto ersetzen, Schachtdeckel und Schnittkante bleiben
        n0=cv2.imread('q-asphalt.png',-1);hh,ww=i.shape[:2];n0=n0[round((5.4-.55)*230):round((5.4+.2)*230),round((2.18+2.5)*230):round((7.85+2.5)*230)];n0=cv2.copyMakeBorder(n0,0,max(0,round(.75*230)-n0.shape[0]),0,0,cv2.BORDER_CONSTANT);n0=cv2.resize(n0,(ww,hh),interpolation=cv2.INTER_AREA).astype(np.float32)/255
        zz=.55-(np.arange(hh)+.5)/200;xx=2.18+(np.arange(ww)+.5)/200;oben=((zz>.006)[:,None]&(xx<6.2)[None])
        deckel=oben&(((xx[None]-3.385)/.37)**2+((zz[:,None]-.14)/.084)**2<1)
        c=np.where((oben&~deckel)[...,None],n0[...,:3],c);i[...,3]=np.where(oben&~deckel,(n0[...,3]*255).astype(np.uint8),i[...,3])
        c[deckel]*=.6
    i[...,:3]=(c*255).astype(np.uint8);print(n,i.shape);ab(n,i,38 if n in('grund','zu','offen') else 58)
# Baustelle: Wand (q-bau), Material (q-geh) und offener Gehweg (q-arbeit) zu einer Ebene, an das Abendlicht im Foto angeglichen
def abend(i):
    c=i[...,:3].astype(np.float32)/255;c=np.clip(c**1.12*np.array([.76,.76,.80]),0,1);gr=np.clip((c[...,1:2]-np.maximum(c[...,0:1],c[...,2:3]))*30,0,1);return np.clip(c*(1+gr*np.array([.35,.75,.6])),0,1),i[...,3:].astype(np.float32)/255
BX0,BX1,BZ0,BZ1=-2.5,8.0,-.05,2.1;hb,wb=round((BZ1-BZ0)*230),round((BX1-BX0)*230);rgb=np.zeros((hb,wb,3),np.float32);al=np.zeros((hb,wb,1),np.float32)
def auf(c,a,x):
    global rgb,al
    h=min(hb,c.shape[0]);w=min(c.shape[1],wb-x);c,a=c[:h,:w],a[:h,:w];s=(slice(0,h),slice(x,x+w));n=a+al[s]*(1-a);rgb[s]=(c*a+rgb[s]*al[s]*(1-a))/np.maximum(n,1e-4);al[s]=n
o=cv2.imread('q-arbeit.png',-1)[round((5.4-BZ1)*230):][:hb,:wb];auf(o[...,:3].astype(np.float32)/255,o[...,3:].astype(np.float32)/255,0)
auf(*abend(cv2.imread('q-bau.png',-1)),0);auf(*abend(cv2.imread('q-geh.png',-1)),round((1.2-BX0)*230))
ab('bau',(np.dstack([rgb,al])*255).astype(np.uint8),62)
# Himmel ueber dem Strassenfoto
import hinten;hinten.ZO=11.5;s_=hinten.hinten(110,cv2.imread('../ph/tex/stuttgart.jpg'))[:int(6.12*110)];ab('himmel',s_,45,False)
# Weiterer Boden unter der Sohle: unterste Schicht gespiegelt gestapelt, nach unten dunkler
a=cv2.imread('q-A.png',-1)[...,:3];h=cv2.imread('q-H.png',-1)[...,:3];h=cv2.resize(h,None,fx=230/190,fy=230/190)
u=int(.62*230);r=int(.08*230);A=a[-u-r:-r,:int(12.4*230)];B=h[-u-r:-r];Hm=np.hstack([A,B]);Hm=cv2.resize(Hm,(1750,62),interpolation=cv2.INTER_AREA)
st=np.vstack([Hm[::-1] if i%2==0 else Hm for i in range(9)]).astype(np.float32)[:540];st*=np.linspace(1,.25,st.shape[0])[:,None,None];ab('tief',st.astype(np.uint8),35,False)
