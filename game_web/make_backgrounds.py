from PIL import Image, ImageDraw, ImageFilter
import math, random, os
random.seed(12)
W,H=1920,540
out='assets'
os.makedirs(out,exist_ok=True)
def gradient(top,bottom):
 im=Image.new('RGB',(W,H)); p=im.load()
 for y in range(H):
  t=y/(H-1); c=tuple(int(top[i]*(1-t)+bottom[i]*t) for i in range(3))
  for x in range(W): p[x,y]=c
 return im

def cloud(d,x,y,s=1,col=(255,255,255,170)):
 layer=Image.new('RGBA',(W,H),(0,0,0,0)); q=ImageDraw.Draw(layer)
 q.ellipse((x,y+20*s,x+110*s,y+85*s),fill=col);q.ellipse((x+35*s,y,x+125*s,y+90*s),fill=col);q.ellipse((x+85*s,y+22*s,x+190*s,y+88*s),fill=col);q.rounded_rectangle((x+22*s,y+38*s,x+175*s,y+88*s),radius=int(25*s),fill=col)
 return layer
# 1. Bright sky / green floating valley
im=gradient((50,174,235),(203,244,255)).convert('RGBA');d=ImageDraw.Draw(im,'RGBA')
d.ellipse((1460,45,1590,175),fill=(255,239,142,255));d.ellipse((1440,25,1610,195),outline=(255,245,190,90),width=12)
for x,y,s in [(90,95,.8),(420,45,.65),(900,110,1),(1270,55,.7),(1730,150,.8)]: im=Image.alpha_composite(im,cloud(d,x,y,s))
d=ImageDraw.Draw(im,'RGBA')
# distant mountain ridges
for pts,col in [([(0,390),(180,220),(350,370),(540,210),(760,390),(970,240),(1180,390),(1400,205),(1620,380),(1810,230),(1920,330),(1920,540),(0,540)],(93,170,191,150)), ([(0,445),(250,315),(470,440),(720,290),(940,450),(1190,300),(1440,440),(1660,300),(1920,440),(1920,540),(0,540)],(54,143,160,190))]:d.polygon(pts,fill=col)
# green floating hills and waterfall-like river
d.polygon([(0,470),(260,410),(520,465),(780,390),(1040,460),(1300,390),(1580,455),(1800,390),(1920,430),(1920,540),(0,540)],fill=(45,177,142,230))
d.polygon([(0,510),(300,455),(560,510),(820,440),(1080,510),(1360,445),(1640,510),(1920,455),(1920,540),(0,540)],fill=(22,130,115,245))
for x in range(60,1900,170):
 d.ellipse((x,420+random.randint(-15,35),x+90,505+random.randint(-5,20)),fill=(27,112,100,210))
im.convert('RGB').save(f'{out}/bg_1.png',quality=94)
# 2 sunset desert / warm clouds
im=gradient((245,116,78),(255,210,130)).convert('RGBA');d=ImageDraw.Draw(im,'RGBA')
d.ellipse((1430,65,1600,235),fill=(255,233,160,255));d.ellipse((1405,40,1625,260),outline=(255,241,190,80),width=16)
for x,y,s in [(120,100,.8),(520,60,.9),(980,135,.65),(1660,80,.9)]: im=Image.alpha_composite(im,cloud(d,x,y,s,(255,224,190,120)))
d=ImageDraw.Draw(im,'RGBA')
d.polygon([(0,390),(230,250),(420,390),(690,220),(900,400),(1150,245),(1380,395),(1630,230),(1920,400),(1920,540),(0,540)],fill=(170,92,91,160))
d.polygon([(0,455),(250,365),(480,440),(760,335),(1030,455),(1300,350),(1570,455),(1780,350),(1920,410),(1920,540),(0,540)],fill=(190,94,74,220))
d.polygon([(0,505),(280,430),(560,490),(820,420),(1110,510),(1400,425),(1680,500),(1920,440),(1920,540),(0,540)],fill=(122,65,70,255))
# distant palms silhouettes
for x,y in [(250,425),(1530,410),(1780,425)]:
 d.line((x,y,x-8,y-85),fill=(84,62,66,230),width=9)
 for a in range(5):
  ang=math.pi+a*math.pi/4; ex=x+math.cos(ang)*65;ey=y-85+math.sin(ang)*35;d.line((x-8,y-85,ex,ey),fill=(84,62,66,230),width=8)
im.convert('RGB').save(f'{out}/bg_2.png',quality=94)
# 3 magical lavender cloud kingdom
im=gradient((92,75,174),(246,174,221)).convert('RGBA');d=ImageDraw.Draw(im,'RGBA')
d.ellipse((1480,55,1600,175),fill=(255,220,246,210));
for x,y,s in [(60,100,1.2),(360,45,.8),(760,130,1.1),(1160,40,.9),(1650,120,1.1)]: im=Image.alpha_composite(im,cloud(d,x,y,s,(255,230,255,145)))
d=ImageDraw.Draw(im,'RGBA')
# crystal spires
for x,h in [(180,180),(360,120),(620,210),(970,150),(1250,220),(1600,160),(1810,230)]:
 base=460;d.polygon([(x-85,base),(x-20,base-h),(x+15,base-h-40),(x+70,base),(x+25,base+20)],fill=(104,80,173,220),outline=(224,194,255,200));d.polygon([(x-20,base-h),(x+15,base-h-40),(x+25,base),(x-4,base)],fill=(198,153,232,210))
d.polygon([(0,475),(240,410),(480,460),(740,390),(990,470),(1240,400),(1500,470),(1730,405),(1920,450),(1920,540),(0,540)],fill=(102,76,160,230))
d.polygon([(0,520),(320,455),(600,515),(900,455),(1200,515),(1500,455),(1780,520),(1920,475),(1920,540),(0,540)],fill=(65,55,130,255))
for i in range(70):
 x=random.randint(0,W);y=random.randint(20,420);r=random.choice([1,2,3]);d.ellipse((x-r,y-r,x+r,y+r),fill=(255,240,255,random.randint(80,180)))
im.convert('RGB').save(f'{out}/bg_3.png',quality=94)
# 4 outer space
im=gradient((3,9,42),(10,42,100)).convert('RGBA');d=ImageDraw.Draw(im,'RGBA')
# nebula soft blobs
neb=Image.new('RGBA',(W,H),(0,0,0,0));nd=ImageDraw.Draw(neb)
for x,y,r,c in [(420,220,260,(70,35,150,75)),(1020,180,300,(0,140,190,65)),(1540,280,280,(110,30,130,75))]: nd.ellipse((x-r,y-r,x+r,y+r),fill=c)
neb=neb.filter(ImageFilter.GaussianBlur(65));im=Image.alpha_composite(im,neb);d=ImageDraw.Draw(im,'RGBA')
# stars
for i in range(260):
 x=random.randrange(W);y=random.randrange(H);r=random.choice([1,1,2,2,3]);a=random.randint(90,240);d.ellipse((x-r,y-r,x+r,y+r),fill=(210,235,255,a))
# planet with rings
d.ellipse((1450,70,1760,380),fill=(58,100,174,255),outline=(160,206,255,210),width=5);d.arc((1390,125,1830,325),190,350,fill=(196,151,255,230),width=13);d.arc((1390,125,1830,325),10,170,fill=(196,151,255,190),width=10)
d.ellipse((1495,115,1595,205),fill=(105,151,212,100));d.ellipse((1630,245,1710,315),fill=(30,62,130,140))
# distant planet
d.ellipse((230,330,370,470),fill=(65,180,185,230),outline=(145,230,240,190),width=4)
# small satellite
d.line((950,130,990,150),fill=(205,220,255,230),width=5);d.rounded_rectangle((930,115,980,155),8,fill=(190,205,225,255),outline=(255,255,255,230),width=3);d.rectangle((875,125,925,145),fill=(63,119,220,220));d.rectangle((985,125,1035,145),fill=(63,119,220,220))
im.convert('RGB').save(f'{out}/bg_4.png',quality=94)
print('Generated 4 themed backgrounds')
