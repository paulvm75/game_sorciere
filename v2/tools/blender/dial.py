from PIL import Image,ImageDraw,ImageFont,ImageFilter
import math,random
random.seed(3);F=lambda s:ImageFont.truetype('/home/claude/art/forum.ttf',s);S=1024
im=Image.new('RGB',(S*2,S*2));R=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']
for k,(bg,ink,rim) in enumerate([((236,226,200),(38,28,24),(150,110,54)),((24,36,40),(222,186,110),(150,110,54)),((214,196,158),(70,24,20),(90,60,34)),((240,236,222),(20,28,52),(170,130,70))]):
    c=Image.new('RGB',(S,S),rim);d=ImageDraw.Draw(c);d.ellipse([14,14,S-14,S-14],fill=bg)
    for i in range(900):
        a=random.random()*6.28;r=random.random()**.4*490;x=512+math.cos(a)*r;y=512+math.sin(a)*r;q=random.randint(-9,5);w=random.randint(4,26);d.ellipse([x-w,y-w*.5,x+w,y+w*.5],fill=tuple(max(0,min(255,b+q)) for b in bg))
    c=c.filter(ImageFilter.GaussianBlur(5));d=ImageDraw.Draw(c)
    d.ellipse([22,22,S-22,S-22],outline=ink,width=5);d.ellipse([58,58,S-58,S-58],outline=ink,width=4);d.ellipse([250,250,S-250,S-250],outline=ink,width=4)
    for i in range(60):
        a=i*math.pi/30;r0=490;r1=456;d.line([512+math.sin(a)*r0,512-math.cos(a)*r0,512+math.sin(a)*r1,512-math.cos(a)*r1],fill=ink,width=12 if i%5==0 else 4)
    for i,t in enumerate(R):
        g=Image.new('L',(300,190),0);gd=ImageDraw.Draw(g);f=F(150);w=gd.textlength(t,font=f);gd.text((150-w/2,10),t,font=f,fill=255);g=g.rotate(-i*30 if not 3<i<9 else -i*30,expand=True,resample=Image.BICUBIC);a=i*math.pi/6;x=512+math.sin(a)*358;y=512-math.cos(a)*358;c.paste(Image.new('RGB',g.size,ink),(int(x-g.width/2),int(y-g.height/2)),g)
    d=ImageDraw.Draw(c)
    if k==1:# moon and stars in the centre
        d.ellipse([400,400,624,624],fill=(222,186,110));d.ellipse([440,384,648,592],fill=bg)
    f=F(44);t='MALMBORG · PARIS';w=d.textlength(t,font=f)
    if k!=1:d.text((512-w/2,640),t,font=f,fill=ink)
    im.paste(c,((k%2)*S,(k//2)*S))
im.resize((1024,1024),Image.LANCZOS).save('/home/claude/game_sorciere/v2/a/dials.webp',quality=90)
