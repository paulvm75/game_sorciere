# drawn sheets: iron work card, shop signs, lit interiors, posters, palette
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import math,random,glob,subprocess,os
O='/home/claude/game_sorciere/v2/a/'
random.seed(4)
f=glob.glob('/tmp/t3/node_modules/@fontsource/forum/files/forum-latin-400-normal.woff2')+glob.glob('/tmp/t3/node_modules/@fontsource/forum/files/forum-latin-400-normal.woff')
from fontTools.ttLib import TTFont
t=TTFont(f[-1]);t.flavor=None;t.save('/home/claude/art/forum.ttf')
F=lambda s:ImageFont.truetype('/home/claude/art/forum.ttf',s)
# iron railing card, 2 m x 1 m, tiles in x
S=4;W,H=1024,512;im=Image.new('L',(W*2,H*2),0);d=ImageDraw.Draw(im);w=9*2
def ln(p,wd=w):d.line([(x*2,y*2) for x,y in p],fill=255,width=wd,joint='curve')
def sp(cx,cy,r,a0,a1,k,wd=w):
    pts=[]
    for i in range(60):
        t=i/59;a=a0+(a1-a0)*t;q=r*(1-t*k);pts.append((cx+math.cos(a)*q,cy+math.sin(a)*q))
    ln(pts,wd)
for y in(14,498):ln([(0,y),(W,y)],16*2)
ln([(0,80),(W,80)],7*2);ln([(0,440),(W,440)],7*2)
for c in range(4):
    x=c*256+128;ln([(x-128,14),(x-128,498)],12*2);ln([(x,80),(x,440)],8*2)
    for sx in(-1,1):
        sp(x+sx*58,180,52,math.pi/2,math.pi/2+sx*2.2*math.pi,.8);sp(x+sx*58,340,52,-math.pi/2,-math.pi/2-sx*2.2*math.pi,.8)
        ln([(x+sx*58,232),(x+sx*20,260),(x+sx*58,288)],8*2);ln([(x+sx*100,80),(x+sx*112,260),(x+sx*100,440)],6*2)
    d.ellipse([(x-18)*2,(242)*2,(x+18)*2,(278)*2],fill=255)
    for i in range(4):cx=x-96+i*64;d.ellipse([(cx-13)*2,34*2,(cx+13)*2,60*2],outline=255,width=12)
    for i in range(4):cx=x-96+i*64;d.ellipse([(cx-13)*2,456*2,(cx+13)*2,482*2],outline=255,width=12)
im=im.resize((W,H),Image.LANCZOS);rgb=Image.new('RGB',(W,H),(22,24,28));rgb.putalpha(im);rgb.save(O+'iron.webp',quality=90)
# shop signs: 8 rows, 1024x128 each
names=['HORLOGERIE','BOULANGERIE','LIBRAIRIE ANCIENNE','CAFÉ DE LA LUNE','FLEURS','PHARMACIE','ANTIQUITÉS','TABAC']
cols=[(20,40,36),(74,28,22),(24,32,58),(18,22,26),(38,64,44),(30,60,64),(60,40,22),(66,20,26)]
im=Image.new('RGB',(1024,1024));d=ImageDraw.Draw(im)
for i,(n,c) in enumerate(zip(names,cols)):
    y=i*128;d.rectangle([0,y,1024,y+128],fill=c)
    for k in range(500):
        x=random.randint(0,1024);yy=y+random.randint(0,127);a=random.randint(-7,7);d.line([x,yy,x+random.randint(20,120),yy],fill=tuple(max(0,min(255,q+a)) for q in c))
    d.rectangle([10,y+8,1013,y+119],outline=(190,146,74),width=3);ft=F(86);tw=d.textlength(n,font=ft);sp=min(16,(900-tw)/max(1,len(n)-1));tot=tw+sp*(len(n)-1);x=512-tot/2
    for ch in n:
        for o,cc in(((4,5),(8,8,10)),((0,-1),(255,226,160)),((0,1),(214,164,84))):d.text((x+o[0],y+12+o[1]),ch,font=ft,fill=cc)
        x+=d.textlength(ch,font=ft)+sp
im.save(O+'signs.webp',quality=90)
# lit interiors: 4x4 cells, 256 px
im=Image.new('RGB',(1024,1024))
for k in range(16):
    c=Image.new('RGB',(256,256));p=c.load();warm=random.choice([(255,196,110),(255,178,92),(255,214,150),(250,166,96)]);lx=random.randint(70,186);ly=random.randint(40,120)
    for y in range(256):
        for x in range(256):
            r=math.hypot(x-lx,(y-ly)*.9)/210;b=max(.16,1.05-r*.95)*(.92+.08*math.sin(y*.6));p[x,y]=tuple(int(min(255,q*b)) for q in warm)
    d=ImageDraw.Draw(c)
    dk=lambda a:tuple(int(q*a) for q in warm)
    kind=k%8
    if kind in(0,3,6):# shelves
        for yy in range(60,256,48):
            d.rectangle([14,yy,242,yy+5],fill=dk(.22));x=18
            while x<236:
                ww=random.randint(6,16);hh=random.randint(20,38)
                if random.random()<.8:d.rectangle([x,yy-hh,x+ww-2,yy],fill=tuple(int(q*random.uniform(.18,.5)) for q in random.choice([(255,150,90),(200,170,110),(150,120,90),(220,90,60)])))
                x+=ww
    if kind in(1,5):# lamp and plant
        d.line([lx,0,lx,ly-16],fill=dk(.2),width=3);d.polygon([(lx-26,ly+8),(lx+26,ly+8),(lx+12,ly-18),(lx-12,ly-18)],fill=(255,244,214))
        for a in range(-5,6):d.line([200,250,200+a*13,170+abs(a)*7],fill=dk(.16),width=6)
    if kind in(2,):# someone at the window
        d.ellipse([112,96,150,142],fill=dk(.13));d.polygon([(78,256),(98,160),(131,140),(164,160),(186,256)],fill=dk(.13))
    if kind in(4,7):
        d.rectangle([30,40,96,120],outline=dk(.3),width=6);d.rectangle([150,30,214,90],outline=dk(.3),width=6);d.rectangle([0,196,256,256],fill=dk(.24))
    # curtains
    if k%3!=1:
        for sd in(0,1):
            for i in range(9):
                x=i*7;q=.35+.25*math.sin(i*1.9);xx=x if sd==0 else 255-x;d.rectangle([min(xx,xx+6),0,max(xx,xx+6),256],fill=tuple(int(a*q) for a in((255,190,140) if k%2 else (235,120,90))))
    c=c.filter(ImageFilter.GaussianBlur(1.3));im.paste(c,((k%4)*256,(k//4)*256))
im.save(O+'rooms.webp',quality=88)
# posters for the Morris column: 4 across
im=Image.new('RGB',(2048,1024),(30,44,38));d=ImageDraw.Draw(im)
P=[((196,60,44),(250,226,178),'LE CHAT','NOIR','CE SOIR'),((26,50,84),(244,206,120),'GRAND','BAL','DE MINUIT'),((222,170,72),(48,24,30),'CIRQUE','MÉDRANO','13 LIONS'),((38,84,74),(246,232,200),'ABSINTHE','VERTE','LA FÉE')]
for i,(bg,fg,a,b,cx) in enumerate(P):
    x0=i*512+18;d.rectangle([x0,26,x0+476,998],fill=bg);d.rectangle([x0+16,42,x0+460,982],outline=fg,width=5)
    if i==0:# cat
        d.ellipse([x0+140,420,x0+336,760],fill=(20,16,20));d.ellipse([x0+170,300,x0+306,440],fill=(20,16,20));d.polygon([(x0+176,340),(x0+180,260),(x0+226,310)],fill=(20,16,20));d.polygon([(x0+300,340),(x0+296,260),(x0+250,310)],fill=(20,16,20))
        for e in(206,254):d.ellipse([x0+e,356,x0+e+22,378],fill=(250,210,80))
    elif i==1:
        d.ellipse([x0+110,300,x0+366,556],fill=fg);d.ellipse([x0+170,280,x0+410,520],fill=bg);[d.polygon([(x0+q,yy-12),(x0+q+4,yy-4),(x0+q+12,yy),(x0+q+4,yy+4),(x0+q,yy+12),(x0+q-4,yy+4),(x0+q-12,yy),(x0+q-4,yy-4)],fill=fg) for q,yy in((90,340),(400,620),(130,680),(330,700),(400,330))]
    elif i==2:
        for r in range(12):a0=r*30;d.pieslice([x0+70,330,x0+406,666],a0,a0+15,fill=(196,60,44))
        d.ellipse([x0+168,428,x0+308,568],fill=(48,24,30))
    else:
        d.polygon([(x0+170,360),(x0+306,360),(x0+252,560),(x0+252,700),(x0+320,730),(x0+156,730),(x0+224,700),(x0+224,560)],fill=(180,220,140))
    for txt,y,s in((a,80,96),(b,176,96),(cx,850,74)):
        ft=F(s)
        while d.textlength(txt,font=ft)>420:s-=4;ft=F(s)
        d.text((x0+238-d.textlength(txt,font=ft)/2,y),txt,font=ft,fill=fg)
im=im.filter(ImageFilter.GaussianBlur(.6));im.save(O+'posters.webp',quality=86)
import sys;sys.path.insert(0,'/home/claude/art/bl')
PAL=['0d0f12','23443a','4a1720','1c2c4a','5c4526','d8d2c4','b0803a','7a3326','2b2622','8a8578','36403c','c9b48a','14252b','6b1d1d','e8c67a','3a3a40']
im=Image.new('RGB',(64,4))
for i,c in enumerate(PAL):
    for x in range(4):
        for y in range(4):im.putpixel((i*4+x,y),tuple(int(c[j:j+2],16) for j in(0,2,4)))
im.save(O+'pal.png')
