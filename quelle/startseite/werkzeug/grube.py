# Fotorealistische Baugrube, perspektivisch passend zum Straßenfoto (Poly Haven "stuttgart_suburbs", CC0).
import bpy,math,random,sys,numpy as np,cv2
from mathutils import Vector,Matrix,noise
sys.path.insert(0,'.');import platte
K,STUFE,BR,SPP=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]),int(sys.argv[4]);TEX='../ph/tex/'
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;R=random.Random(7);ob=S.collection.objects
HK=1.75;X0,X1,Y0,Y1=1.5,7.2,1.7,4.75
def img(n,c=False):
    i=bpy.data.images.load(f'/home/claude/work/ph/tex/{n}.jpg',check_existing=True)
    if not c:i.colorspace_settings.name='Non-Color'
    return i
def mat(n,groesse,hell=1,satt=1,bump=1,rau=None,farbe=None,nass=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;p=next(x for x in N if x.type=='BSDF_PRINCIPLED')
    g=N.new('ShaderNodeNewGeometry');mp=N.new('ShaderNodeVectorMath');mp.operation='SCALE';mp.inputs['Scale'].default_value=1/groesse;L.new(g.outputs['Position'],mp.inputs[0])
    def t(s,c=False):
        q=N.new('ShaderNodeTexImage');q.image=img(f'{n.split("#")[0]}_{s}',c);q.projection='BOX';q.projection_blend=.25;L.new(mp.outputs[0],q.inputs[0]);return q
    d=t('d',True);h=N.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=satt;h.inputs['Value'].default_value=hell;L.new(d.outputs[0],h.inputs['Color'])
    ns=N.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=1.3;ns.inputs['Detail'].default_value=5;L.new(g.outputs['Position'],ns.inputs['Vector'])
    rr=N.new('ShaderNodeMapRange');rr.inputs['To Min'].default_value=.62;rr.inputs['To Max'].default_value=1.3;L.new(ns.outputs[0],rr.inputs[0])
    mu=N.new('ShaderNodeVectorMath');mu.operation='SCALE';L.new(h.outputs[0],mu.inputs[0]);L.new(rr.outputs[0],mu.inputs['Scale']);L.new(mu.outputs[0],p.inputs['Base Color'])
    if rau is None:L.new(t('r').outputs[0],p.inputs['Roughness'])
    else:p.inputs['Roughness'].default_value=rau
    b=N.new('ShaderNodeBump');b.inputs['Strength'].default_value=min(1,bump);b.inputs['Distance'].default_value=.02*groesse*bump;L.new(t('h').outputs[0],b.inputs['Height']);L.new(b.outputs[0],p.inputs['Normal']);return m
def glatt(n,c,rau,metall=0,dreck=.25):
    m=bpy.data.materials.new(n);m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;p=next(x for x in N if x.type=='BSDF_PRINCIPLED');p.inputs['Metallic'].default_value=metall
    g=N.new('ShaderNodeNewGeometry');t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=5;t.inputs['Detail'].default_value=9;t.inputs['Roughness'].default_value=.68;L.new(g.outputs['Position'],t.inputs['Vector'])
    r=N.new('ShaderNodeMapRange');r.inputs['From Min'].default_value=.5;r.inputs['From Max'].default_value=.72;r.inputs['To Max'].default_value=dreck*2;L.new(t.outputs[0],r.inputs[0])
    # Staub liegt oben auf
    s=N.new('ShaderNodeSeparateXYZ');L.new(g.outputs['Normal'],s.inputs[0]);u=N.new('ShaderNodeMath');u.operation='MULTIPLY_ADD';u.inputs[1].default_value=dreck*.8;u.use_clamp=True;L.new(s.outputs[2],u.inputs[0]);L.new(r.outputs[0],u.inputs[2])
    x=N.new('ShaderNodeMixRGB');x.inputs[1].default_value=(*c,1);x.inputs[2].default_value=(.27,.19,.11,1);L.new(u.outputs[0],x.inputs[0]);L.new(x.outputs[0],p.inputs['Base Color'])
    q=N.new('ShaderNodeMapRange');q.inputs['To Min'].default_value=rau;q.inputs['To Max'].default_value=.95;L.new(u.outputs[0],q.inputs[0]);L.new(q.outputs[0],p.inputs['Roughness']);return m
H={}
def hoehe(n,a,b,groesse):
    if n not in H:H[n]=cv2.GaussianBlur(cv2.imread(TEX+n+'_h.jpg',0),(0,0),2).astype(np.float32)/255
    h=H[n];s=h.shape[0];return h[(np.floor(b/groesse*s).astype(int))%s,(np.floor(a/groesse*s).astype(int))%s]-.5
def flaeche(m,o,u,v,n,lu,lv,schritt,ht=None,hg=1,hs=0,grob=0,frei=None):
    """Gitter ab Punkt o entlang u,v; Auslenkung entlang n aus Hoehenbild und Rauschen."""
    nu,nv=max(2,int(lu/schritt)),max(2,int(lv/schritt));a=np.linspace(0,lu,nu+1);b=np.linspace(0,lv,nv+1);A,B=np.meshgrid(a,b)
    d=np.zeros_like(A)
    if ht:d+=hoehe(ht,A+o[0]*.7,B+o[1]*.3+o[2],hg)*hs
    if grob:
        G=np.array([[noise.fractal(Vector((x*1.5+o[1]*3,y*1.5+o[2]*5,o[0])),1,2,5) for x in a[::4]] for y in b[::4]],np.float32);d+=cv2.resize(G,(nu+1,nv+1),interpolation=cv2.INTER_CUBIC)*grob
    o,u,v,n=[np.array(q,float) for q in(o,u,v,n)];P=(o+A[...,None]*u+B[...,None]*v+d[...,None]*n).reshape(-1,3)
    i=np.arange((nu+1)*(nv+1)).reshape(nv+1,nu+1);F=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
    me=bpy.data.meshes.new('f');me.from_pydata(P.tolist(),[],F.tolist());me.materials.append(m);me.shade_smooth();q=bpy.data.objects.new('f',me);ob.link(q);return lambda x,y:float(P[np.argmin((P[:,0]-x)**2+(P[:,1]-y)**2),2])
def waende(m,x0,x1,y0,y1,zo,zu,sch,**k):
    h=zo-zu
    flaeche(m,(x0,y1,zu),(1,0,0),(0,0,1),(0,-1,0),x1-x0,h,sch,**k);flaeche(m,(x1,y0,zu),(0,1,0),(0,0,1),(-1,0,0),y1-y0,h,sch,**k)
    flaeche(m,(x0,y0,zu),(0,1,0),(0,0,1),(1,0,0),y1-y0,h,sch,**k);flaeche(m,(x0,y0,zu),(1,0,0),(0,0,1),(0,1,0),x1-x0,h,sch,**k)
deck=mat('gravel_stones#deck',1.1,.55,.6,.9);bind=mat('gravel_stones#bind',1.9,1.05,.7,1.2)
schot=mat('gravel_floor_02',1.4,.4,.8,1.2);erde=mat('excavated_soil_wall',2.2,.95,.78,1.3);erde2=mat('dry_ground_rocks',1.7,.72,.8,1.2)
sand=mat('dense_sand',1.6,1.0,1.1,1.2);beton=mat('concrete_layers',1.3,1.0,.4,1.2);beton2=mat('granular_concrete',.7,1.0,.4,1.2)
STM=[mat(f'river_small_rocks#{i}',.5,h,s,.7) for i,(h,s) in enumerate([(.72,.6),(.95,.45),(.55,.6),(1.25,.35)])]
SM=[]
for k in range(16):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=1);o=bpy.context.object
    pl=[(Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1))).normalized(),R.uniform(.55,.85)) for _ in range(13)]
    for v in o.data.vertices:
        for n_,d in pl:
            t=v.co.dot(n_)
            if t>d:v.co-=n_*(t-d)
        v.co*=1+.07*noise.noise(v.co*3+Vector((k*9,0,0)))
    SM.append(o.data);bpy.data.objects.remove(o)
for me in SM:me.materials.append(None)
def stein(x,y,z,g):
    o=bpy.data.objects.new('s',R.choice(SM));o.location=(x,y,z);o.rotation_euler=[R.random()*6.3 for _ in range(3)];o.scale=[g*R.uniform(.8,1.3),g*R.uniform(.75,1.2),g*R.uniform(.6,.95)];o.material_slots[0].link='OBJECT';o.material_slots[0].material=R.choice(STM);ob.link(o)
def rohr(m,mi,pkt,r,wand=.1,seg=48):
    P=[Vector(p) for p in pkt];V=[];F=[]
    for q in(r,r*(1-wand)):
        for i,p in enumerate(P):
            t=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized();a=t.cross(Vector((0,0,1))).normalized();b=a.cross(t)
            V+=[p+(a*math.cos(j/seg*math.tau)+b*math.sin(j/seg*math.tau))*q for j in range(seg)]
    n=len(P)
    for w in(0,1):
        for i in range(n-1):
            for j in range(seg):
                k=w*n*seg;f=(k+i*seg+j,k+i*seg+(j+1)%seg,k+(i+1)*seg+(j+1)%seg,k+(i+1)*seg+j);F.append(f if w==0 else f[::-1])
    for i in(0,n-1):
        for j in range(seg):F.append((i*seg+j,n*seg+i*seg+j,n*seg+i*seg+(j+1)%seg,i*seg+(j+1)%seg))
    me=bpy.data.meshes.new('r');me.from_pydata(V,[],F);me.materials.append(m);me.materials.append(mi);me.shade_smooth()
    for i,p in enumerate(me.polygons):p.material_index=1 if (n-1)*seg<=i<2*(n-1)*seg else 0
    o=bpy.data.objects.new('r',me);ob.link(o)
def zyl(m,x,y,z0,z1,r,ri=None,seg=96):
    V=[];F=[];pr=[(r,z0),(r,z1-.012),(r-.012,z1)]+([(ri+.012,z1),(ri,z1-.012),(ri,z0)] if ri else [(0.001,z1)])
    for q,z in pr:V+=[(x+math.cos(j/seg*math.tau)*q,y+math.sin(j/seg*math.tau)*q,z) for j in range(seg)]
    for i in range(len(pr)-1):
        for j in range(seg):F.append((i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j))
    me=bpy.data.meshes.new('z');me.from_pydata(V,[],F);me.materials.append(m);o=bpy.data.objects.new('z',me);ob.link(o)
schwarz=glatt('pe',(.012,.013,.014),.3,0,.055);innen=glatt('in',(.004,.004,.004),.7,0,.05);orange=glatt('or',(.85,.17,.008),.34,0,.05);blau=glatt('bl',(.012,.09,.52),.27,0,.09);gelb=glatt('ge',(.85,.55,.01),.45,0,.08)
grau=glatt('gr',(.12,.12,.12),.5,.6)
def schotterband(zo,zu):
    for w in range(2):
        for y,rr in(((Y1-.012,(X0,X1)),) if w==0 else ((X1-.012,(Y0,Y1)),)):
            n=int((rr[1]-rr[0])*(zo-zu)*1500)
            for _ in range(n):
                a=R.uniform(*rr);z=R.uniform(zu,zo-.012);g=min(.04,R.lognormvariate(-4.05,.42))
                stein(a,y+g*.25,z,g) if w==0 else stein(y+g*.25,a,z,g)
waende(deck,X0,X1,Y0,Y1,0,-.045,.02,grob=.004);waende(bind,X0+.004,X1-.004,Y0+.004,Y1-.004,-.045,-.16,.02,grob=.008)
if STUFE==1:
    zb=-.2;flaeche(schot,(X0-.1,Y0-.1,zb),(1,0,0),(0,1,0),(0,0,1),X1-X0+.2,Y1-Y0+.2,.03,grob=.02)
    x=X0
    while x<X1:
        y=Y0
        while y<Y1:
            g=min(.042,R.lognormvariate(-4.0,.4));stein(x+R.uniform(-.02,.02),y+R.uniform(-.02,.02),zb+g*.3+.018*noise.noise(Vector((x*1.5,y*1.5,3))),g);y+=.036
        x+=.036
if STUFE>=2:
    waende(schot,X0-.03,X1+.03,Y0-.03,Y1+.03,-.16,-.5,.03,grob=.01);schotterband(-.16,-.5)
    YL=3.2 if STUFE==3 else Y1;ZB=-.78;ZT=-1.38
    waende(erde,X0,X1,Y0,Y1,-.5,(ZB if STUFE==2 else ZT)-.08,.012,ht='excavated_soil_wall',hg=2.2,hs=.16,grob=.07)
    bo=flaeche(sand,(X0-.1,Y0-.1,ZB),(1,0,0),(0,1,0),(0,0,1),X1-X0+.2,YL-Y0+.1,.012,ht='dense_sand',hg=1.6,hs=.035,grob=.035)
    for i in range(4):
        for j in range(2):
            y=2.46+i*.128;rohr(schwarz,innen,[(X0-.05+q*(X1-X0+.4)/30,y+.006*math.sin(q*.7+i),ZB+.05+j*.124+.004*math.sin(q*.5+i*2)) for q in range(31)],.057)
    for x in(2.3,3.9,5.5):
        for z in(.112,):
            me=bpy.ops.mesh.primitive_cube_add(size=1,location=(x,2.652,ZB+z));o=bpy.context.object;o.scale=(.05,.56,.02);o.data.materials.append(schwarz)
    for i in range(3):
        rohr(orange,innen,[(X0-.05+q*(X1-X0+.4)/40,2.70+i*.056+.03*math.sin(q*.22)+.006*math.sin(q*.5+i),ZB+.258+.003*math.sin(q*.3+i)) for q in range(41)],.026)
    n=260;V=[];F=[]
    if STUFE==2:
        for q in range(n+1):
            a=q/n;x=X0+.1+a*(X1-X0-.3);y=3.95+.12*math.sin(a*5)+.05*math.sin(a*13);z=ZB+.045+.02*abs(math.sin(a*19))+.012*math.sin(a*41);w=.055+.012*math.sin(a*17)
            V+=[(x,y-w,z+.012*math.sin(a*23)),(x+.01,y+w,z-.01*math.sin(a*29))]
            if q<n:F.append((2*q,2*q+2,2*q+3,2*q+1))
        me=bpy.data.meshes.new('t');me.from_pydata(V,[],F);me.materials.append(gelb);me.shade_smooth();ob.link(bpy.data.objects.new('t',me))
    for _ in range(190):
        g=min(.05,R.lognormvariate(-4.2,.55));x,y=R.uniform(X0,X1),R.uniform(2.85 if STUFE==2 else 1.7,YL);stein(x,y,bo(x,y)+g*.25,g)
    for _ in range(420):
        g=min(.07,R.lognormvariate(-3.9,.5));z=R.uniform((ZB if STUFE==2 else ZT)+.05,-.54)
        if R.random()<.68:stein(R.uniform(X0,X1),Y1-.02+R.uniform(-.03,.03),z,g)
        else:stein(X1-.02+R.uniform(-.03,.03),R.uniform(Y0,Y1),z,g)
if STUFE==3:
    flaeche(erde,(X0,YL,ZT-.1),(1,0,0),(0,0,1),(0,1,0),X1-X0,ZB-ZT+.11,.012,ht='excavated_soil_wall',hg=2.2,hs=.06,grob=.03)
    b2=flaeche(erde2,(X0-.1,YL-.1,ZT),(1,0,0),(0,1,0),(0,0,1),X1-X0+.2,Y1-YL+.2,.012,ht='dry_ground_rocks',hg=1.7,hs=.05,grob=.05)
    rohr(blau,innen,[(X0-.1,3.62,ZT+.2),(X1+.3,3.62,ZT+.2)],.17,.09,96)
    for x in(3.1,):zylr=[rohr(schwarz,innen,[(x-.13,3.62,ZT+.2),(x+.13,3.62,ZT+.2)],.196,.12,96)];[rohr(grau,innen,[(x+s*.13-.012,3.62,ZT+.2),(x+s*.13+.012,3.62,ZT+.2)],.225,.2,96) for s in(-1,1)]
    SX,SY=5.6,4.3
    for i,(a,b) in enumerate([(-1.5,-1.06),(-1.05,-.6)]):zyl(beton,SX,SY,a,b,.42,.34)
    zyl(beton,SX,SY,-.59,-.40,.37,.29);zyl(beton2,SX,SY,-.39,-.28,.35,.28);zyl(grau,SX,SY,-.30,-.262,.33,None)
    for i in range(-3,4):
        for j in range(-3,4):
            if math.hypot(i,j)<3.3:bpy.ops.mesh.primitive_cube_add(size=1,location=(SX+i*.078,SY+j*.078,-.258));o=bpy.context.object;o.scale=(.05,.05,.014);o.data.materials.append(grau)
    for _ in range(240):
        g=min(.08,R.lognormvariate(-3.8,.6));x,y=R.uniform(X0,X1),R.uniform(YL,Y1);stein(x,y,b2(x,y)+g*.3,g)
# Boden rundum: für die Kamera ausgestanzt, wirft aber Schatten und Licht zurück
hm=bpy.data.materials.new('h');hm.use_nodes=True;N=hm.node_tree.nodes;L=hm.node_tree.links;N.clear();o_=N.new('ShaderNodeOutputMaterial');mx=N.new('ShaderNodeMixShader');lp=N.new('ShaderNodeLightPath');df=N.new('ShaderNodeBsdfDiffuse');df.inputs[0].default_value=(.06,.06,.065,1);ho=N.new('ShaderNodeHoldout');L.new(lp.outputs['Is Camera Ray'],mx.inputs[0]);L.new(df.outputs[0],mx.inputs[1]);L.new(ho.outputs[0],mx.inputs[2]);L.new(mx.outputs[0],o_.inputs[0])
W_=40
for a,b,c,d in((-W_,X0,-W_,W_),(X1,W_,-W_,W_),(X0,X1,-W_,Y0),(X0,X1,Y1,W_)):
    me=bpy.data.meshes.new('b');me.from_pydata([(a,c,0),(b,c,0),(b,d,0),(a,d,0)],[],[(0,1,2,3)]);me.materials.append(hm);ob.link(bpy.data.objects.new('b',me))
# Kamera und Licht aus dem Panorama
W,Hh,u,p,fov=platte.BILD[K];tr=(.5-.89)*2*math.pi;f,r,o=platte.basis(u,p);D=Matrix.Rotation(-tr,3,'Z');f,r,o=[D@Vector(q) for q in(f,r,o)]
cam=bpy.data.objects.new('k',bpy.data.cameras.new('k'));ob.link(cam);S.camera=cam;cam.matrix_world=Matrix((r,o,-f)).transposed().to_4x4();cam.location=(0,0,HK);cam.data.sensor_fit='HORIZONTAL';cam.data.angle=math.radians(fov);cam.data.clip_start=.05
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;N=w.node_tree.nodes;L=w.node_tree.links;bg=next(n for n in N if n.type=='BACKGROUND');e=N.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load('/home/claude/work/ph/tex/stuttgart.hdr');tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,0,tr);L.new(tc.outputs['Generated'],mp.inputs[0]);L.new(mp.outputs[0],e.inputs[0]);L.new(e.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1
def lampe(x,y,z,zx,zy,zz,watt,gr,c=(1,.72,.42)):
    l=bpy.data.lights.new('l','AREA');l.energy=watt;l.size=gr;l.color=c;q=bpy.data.objects.new('l',l);q.location=(x,y,z);q.rotation_euler=(Vector((zx,zy,zz))-Vector((x,y,z))).to_track_quat('-Z','Y').to_euler();ob.link(q);q.visible_camera=False;q.visible_glossy=False
import os
EN=float(os.environ.get('LAMPE','1'))
if STUFE>=2:
    t=ZB if STUFE==2 else ZT
    lampe(X0+.25,Y0+.35,-.12,X1-1,Y1-.3,t+.2,58*EN,.35);lampe(X0+2.6,Y0+.12,-.1,X0+3.6,Y1,t+.3,36*EN,.5);lampe(X1-.5,Y0+.3,-.12,X0+3,Y1-.6,t,22*EN,.3,(1,.8,.58))
else:lampe(X0+.2,Y0+.3,.9,X1-1.5,Y1-.6,-.2,22*EN,.5)
S.render.engine='CYCLES';c=S.cycles;c.samples=SPP;c.use_denoising=True;c.max_bounces=6;c.use_adaptive_sampling=True;c.adaptive_threshold=.02;S.render.film_transparent=True;S.view_settings.view_transform='Standard';S.view_settings.exposure=float(os.environ.get('EXP','0'))
S.render.resolution_x=int(W*BR);S.render.resolution_y=int(Hh*BR);S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA'
S.render.filepath=f'./g-{K}{STUFE}.png';bpy.ops.render.render(write_still=True)
if len(sys.argv)>5:
    for q in list(ob):
        if q.type!='CAMERA':q.hide_render=True
    S.render.film_transparent=False;c.samples=4;S.render.resolution_x=480;S.render.resolution_y=int(480*Hh/W);S.render.filepath=f'./env-{K}.png';bpy.ops.render.render(write_still=True)
