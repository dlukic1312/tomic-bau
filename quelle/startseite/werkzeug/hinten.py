# Strassenfoto als exakte Fortsetzung hinter der Schnittebene, gespiegelt (Haus rechts)
import cv2,numpy as np,math,sys,os
XL,XR,ZO,D,HK=-2.5,15.0,5.4,7.5,1.75
def hinten(ppm,src):
    w,h=int((XR-XL)*ppm),int((ZO+.02)*ppm);x=XL+(np.arange(w)+.5)/ppm;z=ZO-(np.arange(h)+.5)/ppm;X,Z=np.meshgrid(x,z)
    ar=(.5-.89)*2*math.pi;aq=ar+math.pi/2;d=[X*math.cos(aq)+D*math.cos(ar),X*math.sin(aq)+D*math.sin(ar)];r=np.sqrt(X*X+D*D)
    H,W=src.shape[:2];U=((.5-np.arctan2(d[1],d[0])/(2*math.pi))%1)*W-.5;V=(.5-np.arctan2(Z-HK,r)/math.pi)*H-.5
    return cv2.remap(src,U.astype(np.float32),V.astype(np.float32),cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_WRAP)
if __name__=='__main__':cv2.imwrite('q-foto.png',hinten(float(sys.argv[1]),cv2.imread('../ph/tex/stuttgart.jpg')))
