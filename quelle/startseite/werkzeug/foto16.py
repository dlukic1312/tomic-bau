import os;os.environ['OPENCV_IO_MAX_IMAGE_PIXELS']='1000000000'
import cv2,numpy as np,hinten,gc
j=cv2.imread('../ph/tex/stuttgart.jpg');h=cv2.imread('../ph/tex/stuttgart.hdr',-1)
# Kurve HDR -> freigegebenes JPG je Kanal aus den 8k-Paaren
sl=(slice(1500,2900,3),slice(None,None,3));kurve=[]
for c in range(3):
    a=np.log2(h[sl][...,c].ravel()+1e-4);b=j[sl][...,c].ravel().astype(np.float32);bins=np.linspace(-9,5,113);i=np.digitize(a,bins);m=np.array([np.median(b[i==k]) if (i==k).sum()>60 else np.nan for k in range(1,113)]);x=(bins[:-1]+bins[1:])/2;ok=~np.isnan(m);kurve.append((x[ok],np.maximum.accumulate(m[ok])))
del h,j;gc.collect()
g=cv2.imread('../ph/tex/st16.hdr',-1);print(g.shape);P=230
f=hinten.hinten(P,g);del g;gc.collect()
o=np.zeros(f.shape,np.uint8)
for c in range(3):o[...,c]=np.clip(np.interp(np.log2(np.maximum(f[...,c],0)+1e-4),*kurve[c]),0,255)
cv2.imwrite('q-foto16.png',o);print(o.shape)
