# Querschnitt durch Strasse, Gehweg, Vorgarten und Haus. Aufruf: python3 schnitt.py PASS PIXEL_PRO_METER SAMPLES
# Kamera liegt genau im Aufnahmepunkt des Panoramas (Poly Haven "stuttgart_suburbs", CC0), Schnittebene 7,5 m davor.
import bpy,math,random,sys,os,glob,numpy as np,cv2
from mathutils import Vector,Matrix,noise
PASS,PPM,SPP=sys.argv[1],float(sys.argv[2]),int(sys.argv[3])
q=open('./grube.py').read();a=q.index('def img(');z=q.index('def schotterband')
TEX='/home/claude/work/ph/tex/'
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;R=random.Random(7);ob=S.collection.objects;X0=0;Y0=0
exec(q[a:z])
XL,XR,ZO,ZU,D,HK=-2.5,15.0,5.4,-4.0,7.5,1.75;CX=10.9 if PASS in('H','L') else 0 if PASS=='bau' else 4.4
W=XR-XL;H_=ZO-ZU
kies=mat('gravel_floor_03',1.3,1.3,.8,1.2);lehm=mat('brown_mud_02',1.6,1.5,.8,1.2);unten=mat('dry_ground_rocks#u',1.9,.62,.7,1.2)
putz=mat('white_plaster_02',2.2,1.15,.5,.5);putzin=mat('white_plaster_rough_01',2.5,2.3,.35,.2);diele=mat('laminate_floor_02',1.8,1.1,1,.4);keller=mat('concrete_block_wall',2.2,1.7,.3,.6);ziegel=mat('brick_wall_10',1.5,1.1,.9,.8)
rost=mat('rusty_metal_02',2.6,.42,.75,.6);mauer=mat('rustic_stone_wall',1.6,1.15,.9,1.2);estrich=mat('concrete_layers#e',1.7,1.2,.3,.5);rasen=mat('grass_path_2',1.6,.9,1.1,1)
kg=glatt('kg',(.42,.09,.018),.4,0,.1);chrom=glatt('chr',(.6,.6,.6),.18,1,.02);weiss=glatt('we',(.72,.72,.7),.35,0,.02);gelbl=glatt('gl',(.62,.27,.008),.36,0,.2);stahl=mat('rusty_metal_02#s',.9,.62,.35,.5,rau=.5);messing=glatt('me',(.55,.33,.1),.3,1,.05);rot=glatt('ro',(.5,.02,.015),.35,0,.06);dunkelg=glatt('dg',(.03,.032,.035),.45,0,.12)
def leucht(n,c,s):
    m=bpy.data.materials.new(n);m.use_nodes=True;p=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED');p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=s;p.inputs['Base Color'].default_value=(*c,1);return m
def front(m,x0,x1,z0,z1,y=0,sch=.02,**k):return flaeche(m,(x0,y,z0),(1,0,0),(0,0,1),(0,-1,0),x1-x0,z1-z0,sch,**k)
def kasten(m,x0,x1,y0,y1,z0,z1,bev=.006):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));o=bpy.context.object;o.scale=(x1-x0,y1-y0,z1-z0);bpy.ops.object.transform_apply(scale=True,location=False);o.data.materials.append(m)
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=2
    return o
def steine(n,x0,x1,z0,z1,y,g0=-3.9,sp=.5,mx=.08):
    for _ in range(int(n*(x1-x0)*(z1-z0))):
        g=min(mx,R.lognormvariate(g0,sp));stein(R.uniform(x0,x1),y+g*.2,R.uniform(z0+g*.6,z1-g*.7),g)
def schichten(x0,x1,oben,folge,y):
    """folge: (Material, Unterkante, Steine je m2, Steingroesse, Unruhe)"""
    z=oben
    for i,(m,zu_,n,g0,gr) in enumerate(folge):
        front(m,x0,x1,zu_-.05,z,y-.012*(len(folge)-i),.02 if gr<.03 else .015,grob=gr);
        if n:steine(n,x0,x1,zu_,z,y-.012*(len(folge)-i),g0)
        z=zu_
STR=[(deck,-.045,0,0,.003),(bind,-.16,0,0,.006),(schot,-.58,950,-4.0,.012),(lehm,-1.35,120,-3.7,.03),(erde,-2.5,60,-3.4,.04),(unten,-4.1,170,-3.1,.04)]
GEH=[(deck,.05,0,0,.003),(schot,-.28,950,-4.1,.012),(lehm,-1.35,120,-3.7,.03),(erde,-2.5,60,-3.4,.04),(unten,-4.1,170,-3.1,.04)]
GAR=[(lehm,-.05,60,-4.2,.03),(erde,-2.4,70,-3.5,.045),(unten,-4.1,170,-3.1,.04)]
def halme(x0,x1,y0,y1,z,n,h=.09):
    V=[];F=[];mg=[bpy.data.materials.new(f'g{i}') for i in range(3)]
    for m,c in zip(mg,((.045,.10,.012),(.075,.15,.02),(.12,.16,.035))):m.use_nodes=True;p=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=.6
    for _ in range(n):
        x,y=R.uniform(x0,x1),y0+(y1-y0)*R.random()**1.6;a=R.random()*6.28;l=h*R.uniform(.5,1.7);w=.0035;dx,dy=math.cos(a)*l*.5,math.sin(a)*l*.5;i=len(V)
        V+=[(x-w,y,z),(x+w,y,z),(x-w*.7+dx*.35,y+dy*.35,z+l*.6),(x+w*.7+dx*.35,y+dy*.35,z+l*.6),(x+dx,y+dy,z+l)];F+=[(i,i+1,i+3,i+2),(i+2,i+3,i+4)]
    me=bpy.data.meshes.new('g');me.from_pydata(V,[],F)
    for m in mg:me.materials.append(m)
    for i,p in enumerate(me.polygons):p.material_index=(i//2*7)%3
    ob.link(bpy.data.objects.new('g',me))
def modell(n,x,y,z,rot=0,sk=1,nur=None):
    with bpy.data.libraries.load(f'/home/claude/work/ph/mod/{n}/{n}.blend') as (a,b):b.objects=[o for o in a.objects if not nur or nur in o]
    e=bpy.data.objects.new(n,None);e.location=(x,y,z);e.rotation_euler=(0,0,math.radians(rot));e.scale=(sk,)*3;ob.link(e)
    for o in b.objects:
        if o.type not in('MESH','EMPTY') or ('LOD' in o.name and 'LOD0' not in o.name):continue
        ob.link(o)
        if o.parent is None:o.parent=e
def busch(n,x,y,z,sk,rot):
    with bpy.data.libraries.load(f'/home/claude/work/ph/mod/{n}/{n}.blend') as (a,b):b.objects=[R.choice([o for o in a.objects if 'LOD0' in o])]
    o=b.objects[0];o.location=(x,y,z);o.rotation_euler=(0,0,math.radians(rot));o.scale=(sk,)*3;ob.link(o)
G0,G1,GB=2.2,5.7,1.3   # Baugrube
def boden():
    front(lehm,-2.7,10.05,-4.2,-.12,.09,.05,grob=.01)
    schichten(-2.7,.86,0,[(lehm,-.35,60,-4.2,.03),(erde,-2.5,60,-3.4,.04),(unten,-4.1,170,-3.1,.04)],0);halme(-2.6,.78,-.02,.12,-.01,1500,.1)
    kasten(beton2,.8,.93,-.08,.05,-.3,.03,.012)
    schichten(.88,6.26,0,STR,0);kasten(beton2,6.2,6.35,-.09,.06,-.3,.105,.012);schichten(6.3,7.86,.1,GEH,0)
    kasten(mauer,7.8,8.12,-.09,.12,-.55,.62,.02);kasten(beton2,7.76,8.16,-.11,.13,.62,.69,.012)
    schichten(8.05,10.02,.42,GAR,0);garten()
def garten():
    flaeche(rasen,(8.12,-.02,.42),(1,0,0),(0,1,0),(0,0,1),1.88,3.2,.04,grob=.03);halme(8.14,9.98,-.05,2.6,.41,9000,.09)
    for i in range(26):busch(R.choice(['shrub_04','shrub_01']),R.uniform(8.2,9.8),R.uniform(.5,2.9),.41,R.uniform(1.3,2.6),R.random()*360)
def ende(m,mi,x,z,r,w,y=-.10):rohr(m,mi,[(x,y,z),(x,1.6,z)],r,w,72)
def bestand():
    ende(beton2,innen,3.3,-2.85,.3,.2);ende(blau,innen,4.9,-1.45,.11,.12)
    for i,c in enumerate((rot,schwarz,rot,schwarz)):ende(c,messing,7.05+.075*(i%2),-.82+.075*(i//2),.032,.45)
    ende(schwarz,innen,6.72,-.62,.062,.12)
    for a in range(7):
        r=.034 if a else 0;ende(orange,innen,6.72+math.cos(a*1.047)*r,-.62+math.sin(a*1.047)*r,.0155,.25,-.105)
    rohr(kg,innen,[(3.62,.02,-2.66),(9.9,.02,-2.28),(10.12,.02,-2.2)],.082,.1,48)
def haus(licht):
    front(unten,9.9,21,-4.2,-2.3,-.02,.02,grob=.03);steine(170,10,21,-4.1,-2.42,-.02,-3.1)
    kasten(putz,10,10.02,0,3.4,.35,6,0);kasten(dunkelg,9.985,10,0,3.4,-2.3,.45,0);kasten(ziegel,10.02,10.3,.0,3.4,-2.35,9,0)
    for zu_,zo in((-2.35,-2.05),(.5,.75),(3.3,3.58)):kasten(beton2,10.3,21,0,3.4,zu_,zo,0)
    kasten(keller,10.3,21,1.5,1.6,-2.05,.5,0);kasten(estrich,10.3,21,0,1.5,-2.06,-2.03,0)
    kasten(putzin,10.3,21,3.3,3.4,.75,9,0);kasten(diele,10.3,21,-.004,3.3,.752,.772,0);kasten(diele,10.3,21,-.004,3.3,3.582,3.6,0);kasten(weiss,10.3,21,3.27,3.3,.77,.86,.004)
    kasten(putzin,10.3,21,0,3.3,3.285,3.299,0)
    f=leucht('fe',(1,.62,.3),2.2) if licht else leucht('fe',(.12,.16,.22),.12)
    kasten(f,9.985,10.005,1.1,2.2,1.6,2.85,0)
    for y0,y1,z0,z1 in((1.03,1.1,1.53,2.92),(2.2,2.27,1.53,2.92),(1.03,2.27,1.53,1.6),(1.03,2.27,2.85,2.92),(1.62,1.68,1.6,2.85)):kasten(weiss,9.96,10.02,y0,y1,z0,z1,.004)
    kasten(beton2,9.93,10.02,1.0,2.3,1.49,1.53,.004)
    modell('sofa_03',12.35,2.7,.77,0,.95);modell('modern_coffee_table_01',12.0,1.5,.77,4);modell('hanging_picture_frame_01',12.5,3.28,2.35,0,1.3);modell('modern_ceiling_lamp_01',11.9,1.7,2.12)
    modell('potted_plant_01',10.75,2.75,.77,30,1.05);modell('potted_plant_04',11.7,1.52,1.16,0,.9);modell('wooden_bookshelf_worn',14.35,2.9,.77,0);modell('side_table_01',13.35,2.2,.77,0,.9)
    modell('steel_frame_shelves_01',13.1,1.18,-2.03,0,.95)
    for i,(x,z) in enumerate(((12.8,-2.0),(13.3,-2.0),(12.85,-1.36),(13.3,-1.36))):modell(('plastic_crate_01','plastic_jerrycan','metal_toolbox','plastic_crate_01')[i],x,1.05,z+.08,90 if i%3==0 else 0)
    modell('ladder_sectioned_01',14.3,1.3,-2.03,0)
    kasten(weiss,11.55,11.95,1.36,1.5,-1.0,-.35,.012);kasten(dunkelg,11.6,11.9,1.352,1.362,-.75,-.45,.004)
    rohr(kg,innen,[(10.12,.03,-2.2),(10.42,.1,-2.12),(10.55,.4,-1.9),(10.55,1.36,-1.75),(10.55,1.4,-1.2),(10.55,1.4,.5)],.055,.1,32)
def wasser(innen_=None):
    innen_=PASS=='L'
    kasten(dunkelg,4.79,5.01,.12,.46,-1.59,-1.31,.03);rohr(messing,innen,[(4.9,.3,-1.36),(4.9,.3,-1.2),(4.96,.3,-1.12),(5.05,.3,-1.1)],.035,.2,24)
    rohr(blau,innen,[(5.05,.3,-1.1),(5.3,.3,-1.14),(5.6,.3,-1.32),(6.0,.3,-1.4),(9.7,.3,-1.38),(10.3,.3,-1.36)],.042,.15,32)
    rohr(dunkelg,innen,[(9.93,.3,-1.37),(10.36,.3,-1.36)],.075,.3,32)
    if not innen_:return
    rohr(blau,innen,[(10.3,.3,-1.36),(10.75,.35,-1.36),(10.86,.6,-1.36),(10.9,1.36,-1.36)],.028,.2,24);rohr(messing,innen,[(10.85,1.38,-1.36),(11.45,1.38,-1.36)],.024,.2,24)
    kasten(messing,11.0,11.05,1.33,1.43,-1.43,-1.29,.01);zylx(messing,11.18,1.34,-1.33,.062,.07);zylx(weiss,11.18,1.30,-1.33,.052,.02);kasten(rot,10.99,11.06,1.29,1.33,-1.30,-1.285,.004);rohr(messing,innen,[(11.45,1.38,-1.36),(11.45,1.38,.5)],.018,.2,20)
def zylx(m,x,y,z,r,t):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=t,location=(x,y,z),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(m)
def glas():
    wl=lambda x:.012*math.sin(x*2.3)
    rohr(orange,innen,[(6.72,.0,-.62),(6.72,.16,-.6),(6.8,.3,-.6)]+[(x/10,.3+wl(x/10)*.6,-.6+wl(x/10+1)) for x in range(70,104,2)]+[(10.45,.34,-.6),(10.7,.7,-.6),(10.85,1.36,-.6)],.024,.2,32)
    rohr(dunkelg,innen,[(9.93,.3,-.6),(10.36,.32,-.6)],.06,.3,32)
    if PASS!='L':return
    kasten(weiss,10.82,11.12,1.38,1.5,-.72,-.42,.014);kasten(leucht('led',(.1,1,.25),6),10.87,10.885,1.372,1.38,-.68,-.665,0)
    g=glatt('lwl',(.95,.62,.02),.4,0,0);rohr(g,innen,[(10.97,1.4,-.42),(10.97,1.42,.5),(10.97,1.42,.8),(11.0,1.6,.79),(11.05,2.6,.79),(11.1,3.18,.8),(11.12,3.25,1.1)],.011,.2,16)
    kasten(weiss,11.02,11.24,3.2,3.3,1.05,1.3,.01);kasten(leucht('l2',(.15,1,.35),8),11.1,11.16,3.19,3.2,1.24,1.25,0)
def schacht():
    for a,b in((-3.02,-2.42),(-2.41,-1.81),(-1.80,-1.20)):zyl(beton,3.3,.62,a,b,.56,.46)
    zyl(beton,3.3,.62,-1.19,-.62,.50,.4);zyl(beton2,3.3,.62,-.61,-.42,.40,.31);zyl(beton2,3.3,.62,-.41,-.17,.40,.31);pass
    for z in(-2.41,-1.80,-1.19):zyl(dunkelg,3.3,.62,z-.012,z+.004,.563,.45)
def offen():
    # Rueckwand mit Kanaldielen, Graben zum Haus
    schichten(G0,G1,0,STR,GB);
    x=G0
    while x<G1-.02:
        for dx,dy in((0,.0),(.17,.055)):
            kasten(rost,x+dx,x+dx+.155,GB-.13-dy,GB-.10-dy,-3.3,-.36+R.uniform(-.015,.015),.004)
        for dx in(.15,.32):kasten(rost,x+dx,x+dx+.022,GB-.185,GB-.10,-3.3,-.36,.003)
        x+=.34
    for z in(-.95,-2.1):
        kasten(gelbl,G0,G1,GB-.34,GB-.19,z-.09,z+.09,.012)
        for xx in(2.45,4.25,5.5):rohr(gelbl,innen,[(xx,GB-.3,z),(xx,-.05,z)],.055,.15,32);rohr(chrom,innen,[(xx,GB-.32,z),(xx,GB-.55,z)],.075,.2,32)
    flaeche(unten,(G0-.05,-.02,-3.05),(1,0,0),(0,1,0),(0,0,1),G1-G0+.1,GB+.1,.012,ht='dry_ground_rocks',hg=1.7,hs=.05,grob=.05)
    for _ in range(160):g=min(.09,R.lognormvariate(-3.6,.6));stein(R.uniform(G0,G1),R.uniform(0,GB-.2),-3.04+g*.3,g)
    front(unten,G0-.05,G1+.05,-4.1,-3.05,-.02,.02,grob=.02);steine(170,G0,G1,-4,-3.08,-.02,-3.1)
    flaeche(erde,(G1,0,-3.05),(0,1,0),(0,0,1),(-1,0,0),GB,1.42,.015,ht='excavated_soil_wall',hg=2.2,hs=.08,grob=.04)
    schichten(G1,6.2,0,STR,GB-.3);schichten(6.2,7.8,.1,GEH,GB-.3);schichten(7.8,10,.42,GAR,GB-.3)
    flaeche(sand,(G1-.02,-.02,-1.62),(1,0,0),(0,1,0),(0,0,1),10-G1,GB,.014,ht='dense_sand',hg=1.6,hs=.03,grob=.03)
    front(erde,G1,10.0,-2.5,-1.6,-.02,.015,grob=.04);front(unten,G1,10.0,-4.1,-2.45,-.01,.02,grob=.04);steine(80,G1,10,-2.5,-1.68,-.02,-3.4);steine(170,G1,10,-4,-2.5,-.01,-3.1)
    kasten(dunkelg,9.96,10.0,0,GB,-1.62,.4,0)
def zu():
    y=.1
    front(kies,G0,G1,-3.1,-2.85,y,.02,grob=.02);front(lehm,G0,G1,-2.9,-1.66,y-.01,.015,grob=.03);steine(110,G0,G1,-2.8,-1.7,y-.01,-3.7)
    front(unten,G0-.05,G1+.05,-4.1,-3.05,-.02,.02,grob=.02);steine(170,G0,G1,-4,-3.08,-.02,-3.1)
    front(sand,G0,10,-1.68,-1.16,y-.02,.014,ht='dense_sand',hg=1.6,hs=.02,grob=.025);front(lehm,G0,10,-1.2,-.78,y-.03,.015,grob=.03);steine(130,G0,10,-1.16,-.82,y-.03,-3.7)
    front(sand,G1,10,-.8,-.4,y-.04,.014,ht='dense_sand',hg=1.6,hs=.02,grob=.025);front(lehm,8.12,10,-.45,.42,y-.05,.015,grob=.03)
    front(schot,G0,G1,-.8,-.15,y-.045,.02,grob=.012);steine(950,G0,G1,-.78,-.17,y-.045,-4.0);front(schot,G1,7.8,-.42,.03,y-.05,.02,grob=.012);steine(950,G1,7.8,-.4,.0,y-.05,-4.0)
    front(erde,G1,10.0,-2.5,-1.6,-.02,.015,grob=.04);front(unten,G1,10.0,-4.1,-2.45,-.01,.02,grob=.04);steine(80,G1,10,-2.5,-1.68,-.02,-3.4);steine(170,G1,10,-4,-2.5,-.01,-3.1)
    kasten(gelb,G1+1.0,9.98,.0,.12,-.335,-.328,0)
    kasten(mauer,7.8,8.12,-.03,.12,-.55,.62,.02);kasten(beton2,7.76,8.16,-.05,.13,.62,.69,.012);kasten(beton2,6.2,6.35,-.01,.06,-.3,.105,.012);garten()
def sicht_leitungen(dy):
    pass
def decke():
    zyl(beton2,3.3,.62,0,.012,.40,None);zyl(stahl,3.3,.62,0,.02,.33,None)
    front(bind,G0,6.2,-.165,-.04,.02,.015,grob=.005);front(deck,G0,6.2,-.045,.004,.012,.015,grob=.002);flaeche(deck,(G0,.012,.004),(1,0,0),(0,1,0),(0,0,1),6.2-G0,GB+.06,.05)
    front(deck,6.35,7.78,.02,.104,.012,.015,grob=.003);flaeche(deck,(6.35,.012,.104),(1,0,0),(0,1,0),(0,0,1),1.43,GB-.2,.05)
def loeffel(cx=4.0,cz=-.5):
    P=[(.12,.06),(-.2,.1),(-.44,-.08),(-.55,-.36),(-.48,-.66),(-.22,-.86),(.1,-.9),(.36,-.84)]
    def cat(p,n=9):
        o=[]
        for i in range(len(p)-1):
            a,b,c,d=[Vector(p[max(0,min(len(p)-1,j))]) for j in(i-1,i,i+1,i+2)]
            for k in range(n):t=k/n;o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
        return o+[Vector(p[-1])]
    C=cat(P);B0,B1=.05,.95;n=len(C);T=.028;V=[];F=[]
    N=[Vector((-(C[min(i+1,n-1)]-C[max(i-1,0)]).y,(C[min(i+1,n-1)]-C[max(i-1,0)]).x)).normalized() for i in range(n)]
    for off in(0,T):
        for y in(B0,B1):V+=[(cx+C[i].x+N[i].x*off,y,cz+C[i].y+N[i].y*off) for i in range(n)]
    for i in range(n-1):F+=[(i,i+1,n+i+1,n+i),(2*n+i,3*n+i,3*n+i+1,2*n+i+1),(i,2*n+i,2*n+i+1,i+1),(n+i,n+i+1,3*n+i+1,3*n+i)]
    F+=[(0,n,3*n,2*n),(n-1,3*n-1,4*n-1,2*n-1)]
    me=bpy.data.meshes.new('l');me.from_pydata(V,[],F);me.materials.append(stahl);ob.link(bpy.data.objects.new('l',me))
    for y in(B0-.02,B1):
        v=[(cx+c.x,y+d,cz+c.y) for d in(0,.022) for c in C];f=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,n+i,n+(i+1)%n,(i+1)%n) for i in range(n)]
        me=bpy.data.meshes.new('s');me.from_pydata(v,[],f);me.materials.append(stahl);ob.link(bpy.data.objects.new('s',me))
    for i in range(5):
        y=B0+.06+i*.195;o=kasten(stahl,-.12,.12,-.035,.035,-.028,.028,.01);o.location=(cx+.42,y+.03,cz-.835);o.rotation_euler=(0,math.radians(-10),0)
        for v in o.data.vertices:
            if v.co.x>0:v.co.z*=.3
    # Fuellung
    for _ in range(420):
        t=R.random();x=-.42+t*.72;top=-.12-.42*t+.06*math.sin(t*9);g=min(.075,R.lognormvariate(-3.7,.5));stein(cx+x,R.uniform(.08,.92),cz+top-R.random()*.05,g)
    flaeche(erde,(cx-.46,.06,cz-.13),(.86,0,-.5),(0,1,0),(.5,0,.86),.92,.88,.02,ht='excavated_soil_wall',hg=2.2,hs=.1,grob=.09)
    for y in(.3,.66):kasten(stahl,cx-.2,cx+.16,y,y+.045,cz+.02,cz+.3,.02)
    def balken(m,a,b,w0,w1,y0,y1):
        a,b=Vector(a),Vector(b);d=(b-a).normalized();nn=Vector((-d.y,d.x));v=[(p.x+nn.x*s*w,y,p.y+nn.y*s*w) for y in(y0,y1) for p,w in((a,w0),(b,w1)) for s in(-1,1)]
        me=bpy.data.meshes.new('b');me.from_pydata(v,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]);me.materials.append(m);o=bpy.data.objects.new('b',me);ob.link(o);e=o.modifiers.new('b','BEVEL');e.width=.02;e.segments=3
    A=(cx+.08,cz+.2);balken(gelbl,A,(cx+1.75,cz+7),.12,.24,.36,.65)
    zylx(stahl,A[0],.5,A[1],.075,.5);zylx(chrom,A[0],.5,A[1],.04,.54);zylx(stahl,cx-.13,.5,cz+.22,.06,.46)
    L=(cx+.02,cz+.62);balken(stahl,(cx-.13,cz+.22),L,.045,.045,.33,.38);balken(stahl,(cx-.13,cz+.22),L,.045,.045,.63,.68);balken(stahl,L,(cx+.26,cz+.72),.045,.045,.33,.38);balken(stahl,L,(cx+.26,cz+.72),.045,.045,.63,.68);zylx(stahl,L[0],.5,L[1],.06,.42)
    p=lambda t:(L[0]+t*.30,.5,L[1]+t*1.55);rohr(chrom,innen,[p(0),p(.9)],.036,.2,32);rohr(gelbl,innen,[p(.85),p(2.2)],.066,.2,32);rohr(stahl,innen,[p(.83),p(.9)],.074,.2,32)
    for k in(.30,.72):rohr(schwarz,innen,[(cx+.4+j*.22+.05*math.sin(j*1.1),k,cz+1.1+j*.8) for j in range(9)],.014,.2,12)
def walze(cx=4.0):
    for x in(-.36,.36):
        bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=.27,depth=.85,location=(cx+x,.55,.275),rotation=(math.pi/2,0,0));o=bpy.context.object;o.data.materials.append(stahl);o.data.shade_smooth();b=o.modifiers.new('b','BEVEL');b.width=.015;b.segments=2;b.limit_method='ANGLE'
        zylx(dunkelg,cx+x,.118,.275,.2,.02);zylx(gelbl,cx+x,.105,.275,.085,.05)
        for a in range(6):zylx(chrom,cx+x+.06*math.cos(a*1.047),.075,.275+.06*math.sin(a*1.047),.01,.02)
    o=kasten(gelbl,cx-.62,cx+.62,.13,.97,.5,.62,.03);o=kasten(gelbl,cx-.5,cx+.42,.18,.92,.6,.96,.09);kasten(dunkelg,cx-.36,cx+.1,.168,.185,.68,.88,.02)
    for i in range(6):kasten(innen,cx-.34+i*.072,cx-.3+i*.072,.16,.17,.70,.86,.004)
    for x in(-.36,.36):kasten(gelbl,cx+x-.05,cx+x+.05,.085,.115,.26,.56,.012)
    kasten(dunkelg,cx+.12,cx+.34,.3,.8,.95,1.02,.03);rohr(chrom,innen,[(cx-.36,.4,.95),(cx-.36,.4,1.12),(cx-.42,.4,1.16)],.025,.2,24)
    rohr(schwarz,innen,[(cx+.5,.25,.62),(cx+.85,.25,.75),(cx+1.45,.25,1.02),(cx+1.6,.25,1.06)],.019,.2,20);rohr(schwarz,innen,[(cx+.5,.85,.62),(cx+.85,.85,.75),(cx+1.45,.85,1.02),(cx+1.6,.85,1.06)],.019,.2,20);rohr(schwarz,innen,[(cx+1.5,.25,1.03),(cx+1.5,.85,1.03)],.019,.2,20)
def rohrbund():
    for i in range(2):
        for j in range(2):rohr(schwarz,innen,[(6.0,.2+i*.13,-.66+j*.125),(9.93,.2+i*.13,-.66+j*.125)],.055,.12,40)
def kante(m,g0,n,hoehe,x0,x1,z):
    flaeche(m,(x0,-.03,z),(1,0,0),(0,.93,.36),(0,-.36,.93),x1-x0,.5,.015,ht='excavated_soil_wall',hg=1.6,hs=.09,grob=.07);front(m,x0,x1,z-.14,z+.01,-.03,.015,grob=.05)
    for _ in range(int(n*(x1-x0))):
        g=min(.1,R.lognormvariate(g0,.55));y=R.random();stein(R.uniform(x0,x1),-.05+y*.45,z-.05+y*.2+R.uniform(-.03,.06),g)
def stab(m,a,b,r,n=10):
    a,b=Vector(a),Vector(b);bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=(b-a).length,location=(a+b)/2);o=bpy.context.object;o.rotation_mode='QUATERNION';o.rotation_quaternion=(b-a).to_track_quat('Z','Y');o.data.materials.append(m);o.data.shade_smooth();return o
def stein_(m,x,y,z,l,b,h,rot=0):
    o=kasten(m,-l/2,l/2,-b/2,b/2,-h/2,h/2,.006);o.location=(x,y,z);o.rotation_euler=(0,0,rot);return o
def bau():
    holz=glatt('holz',(.36,.23,.12),.75,0,.35);eisen=glatt('eisen',(.17,.075,.035),.7,.35,.5);band=glatt('band',(.02,.02,.022),.4,0,.05)
    pf=[glatt(f'pf{i}',c,.88,0,.35) for i,c in enumerate(((.30,.295,.28),(.24,.235,.225),(.34,.33,.31),(.19,.19,.19)))]
    # Schattenfaenger = Asphalt im Foto
    bpy.ops.mesh.primitive_plane_add(size=1,location=(3,6,0));p=bpy.context.object;p.scale=(30,24,1);p.is_shadow_catcher=True
    # Pflasterflaeche im Verband, rechts noch offenes Splittbett
    x0,x1,y0,y1=2.35,4.75,.35,2.35;flaeche(sand,(x0-.06,y0-.05,.004),(1,0,0),(0,1,0),(0,0,1),x1-x0+.5,y1-y0+.1,.02,ht='dense_sand',hg=1.6,hs=.012,grob=.006)
    r=0;y=y0
    while y<y1:
        ende_=x1-.25-.42*((y-y0)/.6%1)+(.2 if r%2 else 0)
        x=x0+(.1 if r%2 else 0)
        if r%2:stein_(R.choice(pf),x0+.05,y+.05,.012,.095,.096,.06)
        while x+.2<ende_:stein_(R.choice(pf),x+.1,y+.05,.012+R.uniform(-.0015,.0015),.196,.096,.06);x+=.2
        y+=.1;r+=1
    for x,y,a in((4.72,.62,.4),(4.95,.95,-.5),(4.86,.78,1.2)):stein_(R.choice(pf),x,y,.035,.196,.096,.07,a)
    # Gummihammer
    stab(holz,(4.2,.75,.06),(4.5,.95,.075),.014);stab(band,(4.15,.80,.085),(4.25,.66,.085),.036,24)
    # Palette mit Pflastersteinen
    X,Y=5.05,2.15;ro=[]
    for j in range(3):
        for i in range(3):kasten(holz,X+.52*i-.0,X+.52*i+.12,Y+.33*j,Y+.33*j+.1,.02,.10,.004)
        kasten(holz,X,X+1.16,Y+.33*j,Y+.33*j+.1,0,.02,.003)
    for i in range(7):kasten(holz,X+.17*i,X+.17*i+.12,Y,Y+.78,.10,.125,.003)
    for l in range(8):
        for i in range(5):
            for j in range(7):
                if l==7 and (i+j)>4+R.random()*2:continue
                stein_(R.choice(pf),X+.09+.205*i+.1*(0),Y+.05+.105*j,.165+.082*l,.198,.1,.078,R.uniform(-.012,.012))
    for xx in(X+.3,X+.75):kasten(band,xx,xx+.016,Y-.006,Y-.002,.12,.70,0)
    # Bewehrungskorb auf Kanthoelzern, daneben Stabbuendel und Matten
    bx,by=1.45,3.0;L_=2.45
    for xx in(bx+.4,bx+2.2):kasten(holz,xx,xx+.1,by-.25,by+1.0,0,.09,.006)
    B_,H2=.5,.62;z=.1
    for yy in(by,by+B_/2,by+B_):
        for zz in(z,z+H2):stab(eisen,(bx-.1,yy,zz+.01),(bx+L_+.12,yy,zz+.01),.0125)
    for yy in(by,by+B_):stab(eisen,(bx-.05,yy,z+H2/2),(bx+L_+.05,yy,z+H2/2),.01)
    for i in range(15):
        xx=bx+.04+i*(L_-.08)/14;e=[(xx,by-.015,z-.005),(xx,by+B_+.015,z-.005),(xx,by+B_+.015,z+H2+.025),(xx,by-.015,z+H2+.025)]
        for a in range(4):stab(eisen,e[a],e[(a+1)%4],.0085)
    for i in range(16):stab(eisen,(bx-.35+R.uniform(-.08,.08),by-.52+.034*(i%6)+R.uniform(-.006,.006),.105+.026*(i//6)),(bx+2.55+R.uniform(-.1,.1),by-.52+.034*(i%6),.105+.026*(i//6)),.0115)
    # Stuetzwand aus Winkelsteinen, dahinter aufgefuellte Boeschung
    wy=2.15;wh=1.0;xr=.72;wb=[glatt(f'wb{i}',(c,c*.985,c*.95),.9,0,.22) for i,c in enumerate((.36,.40,.34,.38))]
    for i in range(4):
        xa=xr-1.0*(i+1);kasten(wb[i],xa+.006,xa+.994,wy,wy+.12,-.02,wh+R.uniform(-.004,.004),.012);kasten(beton2,xa+.006,xa+.994,wy+.1,wy+.7,-.02,.1,.01)
        for xx in(xa+.25,xa+.75):zylx(dunkelg,xx,wy-.001,wh-.16,.014,.006)
    kasten(erde,xr-4.2,xr-.05,wy+.12,wy+4.5,0,wh-.07,0)
    flaeche(rasen,(xr-4.2,wy+.115,wh-.06),(1,0,0),(0,1,0),(0,0,1),4.12,4.4,.05,grob=.03);halme(xr-4.2,xr-.06,wy+.13,wy+4.2,wh-.05,26000,.085)
    flaeche(schot,(xr-4.2,wy-.32,.012),(1,0,0),(0,1,0),(0,0,1),4.35,.34,.02,ht='gravel_floor_03',hg=1.3,hs=.02,grob=.012)
    for _ in range(420):g=min(.03,R.lognormvariate(-4.3,.4));stein(R.uniform(xr-4.1,xr+.15),wy-R.uniform(.02,.34),.015+g*.3,g)
    # Absperrschranke mit Warnleuchten
    ax,ay=4.05,5.6;ws=glatt('ws',(.75,.75,.73),.4,0,.05)
    for x in(ax+.15,ax+2.05):kasten(band,x-.1,x+.1,ay-.35,ay+.35,0,.09,.01);kasten(chrom,x-.02,x+.02,ay-.02,ay+.02,.05,1.02,.003)
    for z in(.88,.42):
        kasten(ws,ax,ax+2.2,ay-.05,ay-.03,z-.1,z+.1,.004)
        for i in range(5):
            v=[(ax+.44*i+a,ay-.053,z+b) for a,b in((.0,-.1),(.22,-.1),(.35 if i<4 else .35,.1),(.13,.1))];me=bpy.data.meshes.new('st');me.from_pydata(v,[],[(0,1,2,3)]);me.materials.append(rot);ob.link(bpy.data.objects.new('st',me))
    lt=leucht('lt',(1,.36,.01),.9)
    for x in(ax+.15,ax+2.05):
        bpy.ops.mesh.primitive_cylinder_add(vertices=40,radius=.09,depth=.05,location=(x,ay-.02,1.13),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(lt);kasten(gelbl,x-.06,x+.06,ay-.03,ay+.04,.98,1.05,.006)
RAND={'bau':(-2.5,6.3,-.05,2.1),'A':(XL,10.02,ZU,1.6),'H':(9.99,XR,ZU,ZO),'B':(G0-.05,10.0,ZU,.95),'C':(G0-.05,10.0,ZU,1.6),'L':(9.99,XR,ZU,ZO),'schacht':(2.5,4.1,-3.3,.35),'wasser':(4.7,10.0,-1.7,-.9),'glas':(6.6,10.0,-.8,-.4),'decke':(G0-.02,7.85,-.2,.55),'loeffel':(3.2,5.9,-1.55,5.4),'walze':(3.2,5.75,-.05,1.45),'erdkante':(G0,G1,-.2,.45),'sandkante':(G0,10,-.2,.45)}
LEIT=True
if PASS=='A':boden();bestand()
elif PASS=='bau':bau()
elif PASS=='H':haus(False)
elif PASS=='B':
    offen();ende(beton2,innen,3.3,-2.85,.3,.2);ende(blau,innen,4.9,-1.45,.11,.12)
    for i,c in enumerate((rot,schwarz,rot,schwarz)):ende(c,messing,7.05+.075*(i%2),-.82+.075*(i//2),.032,.45)
    ende(schwarz,innen,6.72,-.62,.062,.12);rohr(kg,innen,[(3.62,.02,-2.66),(9.9,.02,-2.28),(10.12,.02,-2.2)],.082,.1,48)
    for a in range(7):
        r=.034 if a else 0;ende(orange,innen,6.72+math.cos(a*1.047)*r,-.62+math.sin(a*1.047)*r,.0155,.25,-.034)
elif PASS=='C':
    # Leitungen liegen im fertigen Zustand halb in der Schnittebene
    n0=len(ob);zu();bestand()
    vor=set(ob);wasser();glas();schacht()
    for o in set(ob)-vor:o.location.y-=.275 if o.name[0]=='r' or o.name.startswith('Cu') else 0
    for o in set(ob)-vor:
        if o.name[0]=='z':o.location.y-=.12
elif PASS=='L':haus(True);glas();wasser()
elif PASS in('schacht','wasser','glas','decke','loeffel','walze'):globals()[PASS]()
elif PASS=='erdkante':kante(erde,-3.6,190,.2,G0,G1,0)
elif PASS=='sandkante':kante(sand,-4.4,60,.1,G0,10,0)
# Kamera
cam=bpy.data.objects.new('k',bpy.data.cameras.new('k'));ob.link(cam);S.camera=cam;cam.location=(CX,-D,HK);cam.rotation_euler=(math.pi/2,0,0);cam.data.sensor_fit='HORIZONTAL';cam.data.angle=2*math.atan(W/2/D);cam.data.shift_x=((XL+XR)/2-CX)/W;cam.data.shift_y=((ZO+ZU)/2-HK)/W;cam.data.clip_start=.05
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;N=w.node_tree.nodes;L=w.node_tree.links;bg=next(n for n in N if n.type=='BACKGROUND');e=N.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(TEX+'stuttgart.hdr');tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,0,(.5-.89)*2*math.pi-math.pi/2);L.new(tc.outputs['Generated'],mp.inputs[0]);L.new(mp.outputs[0],e.inputs[0]);L.new(e.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1.15
def lampe(x,y,z,zx,zy,zz,watt,gr,c=(1,.74,.46)):
    l=bpy.data.lights.new('l','AREA');l.energy=watt;l.size=gr;l.color=c;q=bpy.data.objects.new('l',l);q.location=(x,y,z);q.rotation_euler=(Vector((zx,zy,zz))-Vector((x,y,z))).to_track_quat('-Z','Y').to_euler();ob.link(q);q.visible_camera=False;q.visible_glossy=False
# Baustrahler vor der Schnittebene, damit Erde und Leitungen plastisch wirken
if PASS!='bau':lampe(-2.5,-3.2,2.6,3.6,.3,-2.0,300,.7);lampe(11,-4.4,2.2,7.5,.2,-1.5,170,.9,(1,.86,.7))
if PASS=='B':
    for x in(2.9,4.8):lampe(x,.25,-.35,x+.4,1.1,-2.9,13,.3)
    lampe(7.6,.2,.3,8,1,-1.6,9,.3)
if PASS=='L':
    lampe(11.9,1.5,2.95,11.9,1.9,.8,70,.4,(1,.66,.36));lampe(13.4,.4,3.1,12.6,2.8,1.4,55,.6,(1,.7,.42));lampe(12.4,.3,.42,12.2,1.2,-2,40,.9,(1,.82,.62));lampe(12.3,.6,5.4,12,2.5,3.6,30,.8,(1,.7,.4))
if PASS=='H':lampe(12.0,.3,.42,12.2,1.2,-2,7,.8,(.8,.88,1))
S.render.engine='CYCLES';c=S.cycles;c.samples=SPP;c.use_denoising=True;c.max_bounces=5;c.use_adaptive_sampling=True;c.adaptive_threshold=.025;S.render.film_transparent=True;S.view_settings.view_transform='Standard'
S.render.resolution_x=int(W*PPM);S.render.resolution_y=int(H_*PPM);S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA'
x0,x1,z0,z1=RAND[PASS];S.render.use_border=True;S.render.use_crop_to_border=True;S.render.border_min_x=(x0-XL)/W;S.render.border_max_x=(x1-XL)/W;S.render.border_min_y=(z0-ZU)/H_;S.render.border_max_y=(z1-ZU)/H_
S.render.filepath=f'./q-{PASS}.png';bpy.ops.render.render(write_still=True);print('GUT',PASS,flush=True)
