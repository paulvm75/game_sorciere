import sys,json,math,pickle,numpy as np,shapely;sys.path.insert(0,'/home/claude/game_sorciere/v2/tools')
from lm2 import *
from shapely.geometry import shape,Point,LineString
from frame import *
from ground import GY
WAT=pickle.load(open('raw/wat.pkl','rb'));_n=dict(viad=(1237,578),rouelle=(-4743,2642));NM={k:ll(*v) for k,v in dict(alex=(48.86390,2.31355),neufN=(48.85790,2.34180),neufS=(48.85660,2.34130),arts=(48.85834,2.33750),bir=(48.85563,2.28755),debilly=(48.86260,2.29690),senghor=(48.86175,2.32480),beauvoir=(48.83560,2.37810),tournelle=(48.85085,2.35490),aust=(48.84440,2.36820),bird=(48.8,2.2),mirabeau=(48.84660,2.27570)).items()}
NM.pop('aust');NM['aust']=(1237,578);NM['rouelle']=(-4743,2642);O={}
def out(m,x,z):o=O.setdefault((int(x//1400),int(z//1400)),M());n=len(o.V);o.V+=m.V;o.C+=m.C;o.F+=[tuple(i+n for i in f) for f in m.F]
AS=(.10,.10,.115,.30);PV=(.30,.27,.23,.40)
def lampp(m,x,y,z,h=4.6,c=GR,g=LIT,n=1):
    m.lathe(x,y,z,[(.26,0),(.16,.5),(.11,h)],6,c)
    for i in range(n):
        q=(i-(n-1)/2)*.95;m.lathe(x+q,y+h-(.35 if n>1 and i!=n//2 else 0),z,[(0,0),(.40,.25),(.40,.95),(0,1.35)],7,g)
rep=[];SP=[];cr=lambda a,b:a[0]*b[1]-a[1]*b[0]
for q in json.load(open('raw/construction_surfacique.json')):
    if q['p']['nature']!='Pont':continue
    g=T(shape(q['g']).buffer(0))
    if g.intersection(WAT).area<900 or g.length>1500:continue
    R=np.asarray(shapely.oriented_envelope(g).exterior.coords);a,b=R[1]-R[0],R[2]-R[1];la,lb=np.hypot(*a),np.hypot(*b);u,L,W=(a/la,la,lb) if la>lb else(b/lb,lb,la);SP.append((((R[0]+R[2])/2)[:2],u,L,min(W,g.area/L*1.04),g))
LW={'Pont Notre-Dame':20,'Pont Marie':22,'Pont Louis-Philippe':15,'Pont Mirabeau':20,"Viaduc d'Austerlitz":9,'Pont du Garigliano':24,'Pont Saint-Louis':14,'Pont de Sully':20,'Pont de la Tournelle':22,"Pont d'Arcole":20,'Pont des Invalides':20,'Passerelle Léopold Sédar Senghor':12,'Pont des Arts':11,'Pont de Tolbiac':22,"Pont de l'Archevêché":15,'Passerelle Debilly':8}
LS=[]
for q in json.load(open('raw/construction_lineaire.json')):
    if q['p']['nature']!='Pont':continue
    g=T(shape(q['g']));
    if g.intersection(WAT).length<22 or any(g.distance(p[4])<6 for p in SP):continue
    p=np.asarray(g.coords)[:,:2];LS.append([p[0],p[-1],LW.get(q['p'].get('toponyme'),4 if q['p'].get('nature_detaillee')=='Passerelle' else 0)])
i=0
while i<len(LS):                                            # halves of one bridge meet on its middle pier, or run side by side
    j=i+1
    while j<len(LS):
        A,B_,w=LS[i];C_,D_,v=LS[j];d=(B_-A)/np.hypot(*(B_-A));e=(D_-C_)/np.hypot(*(D_-C_));pts=[A,B_,C_,D_];off=max(abs(cr(d,C_-A)),abs(cr(d,D_-A)));gap=min(np.hypot(*(p-q)) for p in(A,B_) for q in(C_,D_))
        if abs(d@e)>.96 and off<16 and gap<45:t=[(p-A)@d for p in pts];LS[i]=[A+d*min(t),A+d*max(t),max(w,v)];LS.pop(j);j=i+1
        else:j+=1
    i+=1
for A,B_,w in LS:
    L=np.hypot(*(B_-A));c=(A+B_)/2
    if not w:w=10
    if abs(c[0]+4743)<30:w=10
    SP.append((c,(B_-A)/L,L,w,None))
for c0,u,L,W,g in SP:
    c0=np.asarray(c0,float);c=Point(*c0);ln=LineString([c0-u*L/2,c0+u*L/2]).intersection(WAT)
    if ln.is_empty or ln.length<14:continue
    if ln.length>L-10:c0=c0;L+=14
    if L>420:rep.append(('long',round(c.x),round(c.y),round(L)));continue
    # square bridges: the crossing is the way that meets land at both ends
    name=min(NM,key=lambda k:math.hypot(NM[k][0]-c.x,NM[k][1]-c.y));dd=math.hypot(NM[name][0]-c.x,NM[name][1]-c.y);kind=name if dd<75 else ''
    ln=LineString([c0-u*L/2,c0+u*L/2]).intersection(WAT);an=math.atan2(u[0],u[1]);m=M();y0,y1=GY(*(c0-u*L/2)),GY(*(c0+u*L/2));y0,y1=max(y0,.2),max(y1,.2)
    S=[(LineString([c0-u*L/2,c0+u*L/2]).project(Point(*p.coords[0])),LineString([c0-u*L/2,c0+u*L/2]).project(Point(*p.coords[-1]))) for p in(ln.geoms if hasattr(ln,'geoms') else[ln]) if p.length>10];rise=1.6+min(2.4,L*.012)
    Y=lambda t:y0+(y1-y0)*t/L+rise*math.sin(math.pi*min(1,max(0,t/L)))+.15        # t along, 0..L; local frame: z = t-L/2
    foot_=kind in('arts','debilly','senghor','beauvoir');iron=kind in('alex','bir','aust','arts','debilly','senghor','beauvoir','mirabeau','rouelle');dc=IR if False else((.34,.52,.46,.42) if kind in('bir','mirabeau','debilly') else(.58,.56,.50,.42) if kind in('alex',) else(.42,.44,.48,.4) if iron else(.58,.52,.43,.36))
    n=max(8,int(L/5));zz=[i/n*L for i in range(n+1)]
    for t0_,t1_ in zip(zz,zz[1:]):
        Z0,Z1,h0,h1=t0_-L/2,t1_-L/2,Y(t0_),Y(t1_);sw=min(3.2,W*.18);Q=lambda x0,x1,e,col:m.quad((x0,h0+e,Z0),(x0,h1+e,Z1),(x1,h1+e,Z1),(x1,h0+e,Z0),col)
        if foot_:Q(-W/2,W/2,.0,(.34,.24,.15,.42))
        else:Q(-W/2+sw,W/2-sw,0,AS);Q(-W/2,-W/2+sw,.16,PV);Q(W/2-sw,W/2,.16,PV);[Q(x-.09,x+.09,.03,(.8,.8,.75,.5)) for x in(0,) if int(t0_/5)%2==0]
        for s in(-1,1):
            m.beam((s*W/2,h0+1.1,Z0),(s*W/2,h1+1.1,Z1),.34,SH if not iron else dc);m.quad(*(((s*W/2,h0-1.2,Z0),(s*W/2,h1-1.2,Z1),(s*W/2,h1+.3,Z1),(s*W/2,h0+.3,Z0))[::s]),dc)
            for k in range(3):t=(k+.5)/3;z=Z0+(Z1-Z0)*t;y=h0+(h1-h0)*t;m.beam((s*W/2,y+.1,z),(s*W/2,y+1.1,z),.22,SH if not iron else dc)
    for a_,b_ in S:
        ns={'alex':1,'neufN':7,'neufS':5,'senghor':1,'debilly':1,'beauvoir':2,'aust':1}.get(kind) or max(1,round((b_-a_)/(20 if not iron else 24)));s=(b_-a_)/ns
        for k in range(ns):
            q0=a_+k*s;pr=None
            for i in range(13):
                t=i/12;zt=q0+s*t;z=zt-L/2;sp=Y(zt)-1.0;y=-6+(sp-(-6)-.5)*math.sqrt(max(0,1-((t-.5)*2)**2)) if not iron else -4+(sp+3.4)*(1-((t-.5)*2)**2);y=min(y,sp)
                if pr:
                    for x in(-W/2,W/2):
                        if iron:
                            m.beam((x*.98,pr[1],pr[0]),(x*.98,y,z),.75,dc);m.beam((x*.98,y,z),(x*.98,sp,z),.32,dc);m.beam((x*.98,pr[1],pr[0]),(x*.98,sp,z),.2,dc)
                            if W>12 and i%2==0:m.beam((0,pr[1],pr[0]),(0,y,z),.7,dc)
                        else:
                            f=((x,pr[1],pr[0]),(x,y,z),(x,Y(zt)-.6,z),(x,Y(q0+s*(i-1)/12)-.6,pr[0]));m.quad(*(f if x>0 else f[::-1]),dc)
                    if not iron:m.quad((-W/2,y,z),(-W/2,pr[1],pr[0]),(W/2,pr[1],pr[0]),(W/2,y,z),(.95,.55,.26,.55))
                pr=(z,y)
        for k in range(ns+1):
            zt=a_+k*s;z=zt-L/2
            if iron and kind not in('bir','mirabeau','arts') and 0<k<ns:continue
            m.box(0,-7.5,z,W+(2.4 if not iron else 1.2),Y(zt)+7-(0 if not iron else 1),3.2 if not iron else 2.4,ST if not foot_ else SD)
            if kind.startswith('neuf'):
                for x in(-1,1):m.lathe(x*(W/2+.6),-7,z,[(2.9,0,ST),(2.9,7+Y(zt),ST),(3.2,7.3+Y(zt),SH),(3.2,8.4+Y(zt),SH),(2.7,8.4+Y(zt),SH),(2.7,7.6+Y(zt),PV),(0,7.61+Y(zt),PV)],14,ST);lampp(m,x*(W/2+.6),Y(zt)+.6,z,5.4,GR,LIT,3)
            elif not iron and 0<=k<=ns:
                for x in(-1,1):m.lathe(x*(W/2+1),-7,z,[(1.7,0),(1.7,4.6),(0,6.6)],8,ST)
    if not kind.startswith('neuf'):
        k=max(2,int(L/(17 if kind!='alex' else 11)))
        for i in range(k+1):
            t=2+(L-4)*i/k
            for x in(-1,1):lampp(m,x*(W/2-.4),Y(t),t-L/2,4.6 if not foot_ else 3.2,(.40,.30,.12,.5) if kind=='alex' else GR,LIT,3 if kind=='alex' else 1)
    if kind=='alex':                                        # four pillars, four golden horses, garlands of gold
        for x in(-1,1):
            for zt in(S[0][0]-8,S[0][1]+8):z=zt-L/2;y=Y(zt)-.2;X=x*(W/2+.5);m.box(X,y-6,z,5.6,8.6,5.6,ST);m.box(X,y+2.6,z,4.4,11,4.4,ST);[m.lathe(X+a*2.1,y+2.6,z+b*2.1,[(.6,0),(.5,9.6),(.8,10.6)],8,WH) for a in(-1,1) for b in(-1,1)];m.box(X,y+13.4,z,5.6,1.4,5.6,SH);horse(m,X,y+14.8,z,1.5,GO,0 if zt>L/2 else pi,0);figure(m,X+1.4,y+14.8,z,4.8,GO);figure(m,X,y+2.4,z+3.6,3.4,WH,0)
        for i in range(24):
            t=S[0][0]+(S[0][1]-S[0][0])*(i+.5)/24
            for x in(-1,1):m.lathe(x*(W/2+.25),Y(t)-.9,t-L/2,[(0,0),(.7,.5),(0,1.1)],6,GO)
    if kind=='tournelle':x=W/2+.6;zt=S[0][1]*.7+S[0][0]*.3;m.box(x,-6,zt-L/2,4,8+Y(zt),6,ST);m.box(x,2+Y(zt),zt-L/2,2.6,11,2.6,WH,.7);figure(m,x,13+Y(zt),zt-L/2,4.6,WH,0)
    if kind in('bir','aust'):                               # the metro crosses over the heads of everybody
        H_=6.4 if kind=='bir' else 1.0
        if kind=='bir':
            for i in range(int(L/7)):z=-L/2+3.5+i*7;y=Y(z+L/2);[m.beam((x,y,z),(x,y+H_-.4,z),.34,dc) for x in(-3,3)];m.beam((-4,y+H_-.4,z),(4,y+H_-.4,z),.4,dc);lampp(m,0,y,z,3.2,dc)
            for t0_,t1_ in zip(zz,zz[1:]):
                a,b=Y(t0_)+H_,Y(t1_)+H_;m.quad((-4.2,a,t0_-L/2),(-4.2,b,t1_-L/2),(4.2,b,t1_-L/2),(4.2,a,t0_-L/2),D0);[m.beam((x,a+.1,t0_-L/2),(x,b+.1,t1_-L/2),.9,dc) for x in(-4.2,4.2)]
        for i in range(5):
            z=-34+i*15.4+ (8 if kind=='aust' else 0);y=Y(z+L/2)+H_+.4;m.box(1.9,y,z,2.5,2.9,14.8,(.55,.75,.62,.5));m.box(1.9,y+2.9,z,2.2,.3,14.6,(.6,.6,.6,.3))
            for s in(-1,1):[m.win(1.9+s*1.25,y+1.15,z-6+k*2.4,1.8,1.2,s,0,(1,.92,.70,1)) for k in range(6)]
    s,co=math.sin(an),math.cos(an);cx,cz=c0;m.V=[(cx+p[0]*co+p[2]*s,p[1],cz-p[0]*s+p[2]*co) for p in m.V];out(m,cx,cz);rep.append((kind,round(cx),round(cz),round(L),round(W)))
print(len(rep),rep)
# ---- the lines that run over the boulevards on iron legs
VI=(.30,.42,.40,.34);nv=0;PL=[]
for q in json.load(open('raw/troncon_de_voie_ferree.json')):
    p=q['p']
    if p['nature']!='Métro' or p['position_par_rapport_au_sol'] not in('1','2'):continue
    g=T(shape(q['g']).simplify(1.5));L=g.length
    if L<40 or g.buffer(6).intersection(WAT).area>600:continue
    n=max(2,int(L/14));pt=[g.interpolate(i/n,normalized=True) for i in range(n+1)];m=M();yb=[GY(a.x,a.y) for a in pt];y=[0]*len(yb)
    for i in range(len(yb)):j=yb[max(0,i-4):i+5];y[i]=max(sum(j)/len(j),yb[i]-1)+6.2
    for i in range(n):
        a,b=pt[i],pt[i+1];d=np.array((b.x-a.x,b.y-a.y));l=np.hypot(*d);d/=l;o=np.array((d[1],-d[0]));P=lambda e,h,k:((a,b)[k].x+o[0]*e,(y[i],y[i+1])[k]+h,(a,b)[k].y+o[1]*e)
        m.quad(P(-4,0,0),P(-4,0,1),P(4,0,1),P(4,0,0),(.10,.10,.10,.12));m.quad(P(-4,-1,0),P(4,-1,0),P(4,-1,1),P(-4,-1,1),(.42,.28,.16,.4))
        for e in(-4,4):m.beam(P(e,-.5,0),P(e,-.5,1),1.1,VI);m.beam(P(e,1,0),P(e,1,1),.14,VI);m.beam(P(e,1,0),P(e,0,0),.14,VI)
        for e in(-2.6,-1.2,1.2,2.6):m.beam(P(e,.12,0),P(e,.12,1),.10,(.6,.6,.65,.4))
        for e in(-3,3):q0=P(e,0,0);m.lathe(q0[0],yb[i]-1,q0[2],[(.7,0),(.7,1.6),(.42,1.9),(.42,y[i]-yb[i]-1),(.9,y[i]-yb[i]+.4)],8,(.52,.48,.40,.4))
        if nv%3==1 and 2<=i<min(n,7) and l>8:
            an=math.atan2(*d);cx,cz=(a.x+b.x)/2+o[0]*1.9,(a.y+b.y)/2+o[1]*1.9;yy=(y[i]+y[i+1])/2+.3;m.box(cx,yy,cz,2.5,3,l-.7,(.55,.78,.64,.5),ang=an)
            for s in(-1,1):
                nx,nz=s*math.cos(an),-s*math.sin(an);[m.win(cx+nx*1.25+d[0]*k,yy+1.15,cz+nz*1.25+d[1]*k,1.6,1.2,nx,nz,(1,.92,.70,1)) for k in(-4.6,-2.3,0,2.3,4.6)]
        PL.append((a.x,a.y,b.x,b.y,(y[i]+y[i+1])/2+4))
    nv+=1;out(m,g.centroid.x,g.centroid.y)
print('viaducts',nv)
import bpy;bpy.ops.wm.read_factory_settings(use_empty=True);tot=0
for(i,j),m in O.items():
    me=bpy.data.meshes.new(f'br_{i}_{j}');ox,oz=(i+.5)*1400,(j+.5)*1400;me.from_pydata([(p[0]-ox,-(p[2]-oz),p[1]) for p in m.V],[],m.F);me.update();ca=me.color_attributes.new('COL','FLOAT_COLOR','POINT');ca.data.foreach_set('color',np.array([[max(0,min(1,q)) for q in(tuple(c)+(.3,))[:4]] for c in m.C],'f4').ravel());ob=bpy.data.objects.new(me.name,me);ob.location=(ox,-oz,0);bpy.context.collection.objects.link(ob);mt=bpy.data.materials.get('BR') or bpy.data.materials.new('BR');mt.use_nodes=True;me.materials.append(mt)
    if not any(x.type=='VERTEX_COLOR' for x in mt.node_tree.nodes):nt=mt.node_tree;at=nt.nodes.new('ShaderNodeVertexColor');at.layer_name='COL';bs=[x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'][0];nt.links.new(at.outputs[0],bs.inputs['Base Color']);nt.links.new(at.outputs[1],bs.inputs['Alpha'])
    tot+=sum(len(f)-2 for f in m.F)
bpy.ops.export_scene.gltf(filepath='/home/claude/art/m/lm_bridges_r.glb',export_format='GLB',export_yup=True,export_animations=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False);print('tris',tot,len(O))
