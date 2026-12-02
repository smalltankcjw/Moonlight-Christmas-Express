from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageFilter
from pathlib import Path
import math, random, struct, wave, io
import numpy as np

W,H=800,560
S=(W,H)
L,T,R,B=60,116,740,518
A=(R-L,B-T)
fps=16
total=124
gold='#e9c780'
cream='#fff2ce'
root=Path(__file__).resolve().parent
base=root/'assets'
output=root/'outputs'
output.mkdir(exist_ok=True)
art=ImageOps.fit(Image.open(base/'village.png').convert('RGB'),A,centering=(.5,.62))
deer=Image.open(base/'santa-and-rudolph.png').convert('RGBA')
print(deer.size,deer.getchannel('A').getextrema(),flush=True)
deer=deer.crop(deer.getchannel('A').point(lambda p:255 if p>25 else 0).getbbox())
deer.thumbnail((320,166),Image.Resampling.LANCZOS)
def font(n,face='BASKVILL.TTF'):
    return ImageFont.truetype('C:/Windows/Fonts/'+face,n)
def star(d,x,y,r,c):
    d.polygon([(x+math.cos(k*math.pi/4)*(r if k%2==0 else r*.23),y+math.sin(k*math.pi/4)*(r if k%2==0 else r*.23)) for k in range(8)],fill=c)
rng=random.Random(910)
paper=Image.new('RGB',S)
pix=paper.load()
for y in range(H):
    for x in range(W):
        glow=max(0,1-math.hypot((x-400)/530,(y-260)/390))
        g=rng.randrange(0,4)
        pix[x,y]=(int(8+12*glow)+g,int(15+30*glow)+g,int(25+31*glow)+g)
d=ImageDraw.Draw(paper)
for i in range(95):
    x,y=rng.randrange(15,785),rng.randrange(18,548)
    star(d,x,y,rng.choice((1,1,2,3)),'#567777')
shadow=Image.new('RGBA',S)
ImageDraw.Draw(shadow).rounded_rectangle((52,124,748,535),radius=10,fill=(0,0,0,190))
paper.paste(shadow,(0,0),shadow.filter(ImageFilter.GaussianBlur(13)))
cover=Image.new('RGB',A)
pix=cover.load()
for y in range(A[1]):
    for x in range(A[0]):
        u=max(0,1-math.hypot((x-340)/390,(y-170)/294))
        n=rng.randrange(4)
        pix[x,y]=(int(61+56*u)+n,int(14+14*u)+n,int(32+17*u)+n)
d=ImageDraw.Draw(cover)
d.rectangle((12,12,667,389),outline=gold,width=2)
d.rectangle((20,20,659,381),outline='#a37653')
for x,y in [(32,32),(648,32),(32,370),(648,370),(340,61),(340,344)]:
    star(d,x,y,12,gold)
for x,y,r in [(298,63,4),(382,63,4),(287,343,5),(393,343,5),(102,157,7),(579,157,7)]:
    star(d,x,y,r,gold)
d.text((340,154),'Merry Christmas',font=font(70),fill=cream,anchor='mm')
d.line((252,203,428,203),fill=gold,width=1)
star(d,340,203,6,gold)
d.text((340,257),'and Happy New Year~',font=font(43,'georgiai.ttf'),fill=gold,anchor='mm')
for x in [42,638]:
    for y in [105,302]:
        star(d,x,y,4,'#cb9d6e')
twinkles=[(rng.randrange(14,665),rng.randrange(13,218),rng.random()*6.28) for _ in range(31)]
caption=Image.new('RGBA',(416,92))
d=ImageDraw.Draw(caption)
d.rounded_rectangle((2,1,413,76),radius=16,fill=(20,30,58,237),outline=gold,width=2)
d.polygon([(69,75),(82,90),(105,75)],fill=(20,30,58,255))
d.line([(69,75),(82,90),(105,75)],fill=gold,width=2)
d.text((208,24),'Merry Christmas',font=font(32),fill=cream,anchor='mm')
d.text((208,54),'and Happy New Year~',font=font(24,'georgiai.ttf'),fill=gold,anchor='mm')
def smooth(u):
    u=max(0,min(1,u))
    return u*u*(3-2*u)
def frame(i):
    t=i/fps
    img=paper.copy()
    scene=art.copy()
    d=ImageDraw.Draw(scene)
    for x,y,p in twinkles:
        val=(1+math.sin(t*3+p))/2
        if val>.35:
            star(d,x,y,1+val*2.6,(int(148+100*val),int(156+79*val),int(173+60*val)))
    u=(t-1.68)/5.8
    if u>0:
        x=int(-340+1043*u)
        y=int(129-55*math.sin(u*math.pi)+8*math.sin(u*math.pi*7))
        turn=3*math.sin(u*math.pi*7)-3
        sprite=deer.rotate(turn,Image.Resampling.BICUBIC,expand=True)
        for j in range(24):
            q=(j*7+t*65)%137
            xx=x-q+50
            yy=y+sprite.height*.61+math.sin(j*2+t*4)*q*.14
            star(d,xx,yy,1+(1-q/137)*3,(250,int(176+55*(1-q/137)),124))
        scene.paste(sprite,(x,y),sprite)
        opacity=smooth((t-3.21)/.36)*smooth((6.85-t)/.54)
        if opacity>0:
            cx=max(14,min(250,x-5))
            scene.paste(caption,(cx,max(4,y-82)),caption.getchannel('A').point(lambda p:round(p*opacity)))
    img.paste(scene,(L,T))
    d=ImageDraw.Draw(img)
    d.rectangle((L-2,T-2,R+1,B+1),outline=gold,width=2)
    angle=math.pi/2*smooth((t-.81)/1.17)
    height=max(3,round(A[1]*math.cos(angle)))
    img.paste(cover.resize((A[0],height),Image.Resampling.LANCZOS),(L,T))
    if height>4:
        d.line((L,T+height-1,R-1,T+height-1),fill=gold,width=2)
    if t>6.96:
        img=Image.blend(img,paper_closed,smooth((t-6.96)/.68))
    return img
paper_closed=frame(0)
frames=[frame(i) for i in range(total)]
sample=Image.new('RGB',(W*4,H))
for j,i in enumerate((0,23,65,97)):
    sample.paste(frames[i],(W*j,0))
pal=sample.quantize(colors=256)
indexed=[im.quantize(palette=pal,dither=Image.Dither.ORDERED) for im in frames]
indexed[0].save(output/'christmas-card.gif',save_all=True,append_images=indexed[1:],duration=[60 if i%4!=3 else 70 for i in range(total)],loop=0,optimize=False)
def pack(fmt,*v):
    return struct.pack('<'+fmt,*v)
def chunk(tag,payload):
    return tag+pack('I',len(payload))+payload+(b'\0' if len(payload)%2 else b'')
def listing(tag,payload):
    return chunk(b'LIST',tag+payload)
with wave.open(str(base/'voice.wav'),'rb') as voice:
    source=np.frombuffer(voice.readframes(voice.getnframes()),dtype='<i2').astype(float)
    sr=voice.getframerate()
source=np.interp(np.arange(0,len(source)-1,sr/24000),np.arange(len(source)),source)
sr=24000
samples=np.zeros(sr*total//fps,dtype='<i2')
# Lower the narration pitch slightly and add a quiet tail of room reverberation.
voice=np.interp(np.arange(0,len(source)-1,.89),np.arange(len(source)),source)
offset=round(3.26*sr)
track=np.zeros(len(samples))
for delay,gain in [(0,1),(.10,.13),(.19,.05)]:
    start=offset+round(sr*delay)
    count=min(len(voice),len(track)-start)
    track[start:start+count]+=voice[:count]*gain
samples[:]=np.clip(track,-32768,32767).astype('<i2')
def stream(kind,handler,scale,rate,length,suggested,size,area):
    return chunk(b'strh',pack('4s4sIHHIIIIIIIIhhhh',kind,handler,0,0,0,0,scale,rate,0,length,suggested,0xffffffff,size,*area))
step=sr//fps
jpeg=[]
for im in frames:
    buf=io.BytesIO()
    im.save(buf,'JPEG',quality=88,subsampling=0)
    jpeg.append(buf.getvalue())
largest=max(map(len,jpeg))
avih=chunk(b'avih',pack('14I',round(1e6/fps),largest*fps+2*sr,0,0x110,total,0,2,largest,W,H,0,0,0,0))
video=stream(b'vids',b'MJPG',1,fps,total,largest,0,(0,0,W,H))
video+=chunk(b'strf',pack('IiiHH4sIiiII',40,W,H,1,24,b'MJPG',W*H*3,0,0,0,0))
sound=stream(b'auds',b'\0'*4,2,sr*2,len(samples),step*2,2,(0,0,0,0))
sound+=chunk(b'strf',pack('HHIIHH',1,1,sr,2*sr,2,16))
headers=listing(b'hdrl',avih+listing(b'strl',video)+listing(b'strl',sound))
movi=bytearray()
ix=bytearray()
for i,jpg in enumerate(jpeg):
    for tag,payload in [(b'00dc',jpg),(b'01wb',samples[i*step:(i+1)*step].tobytes())]:
        ix.extend(pack('4sIII',tag,0x10,4+len(movi),len(payload)))
        movi.extend(chunk(tag,payload))
body=b'AVI '+headers+listing(b'movi',movi)+chunk(b'idx1',ix)
(output/'christmas-card-with-voice.avi').write_bytes(b'RIFF'+pack('I',len(body))+body)
with Image.open(output/'christmas-card.gif') as gif:
    print('GIF',gif.size,gif.n_frames,sum(gif.seek(i) or gif.info['duration'] for i in range(gif.n_frames)),flush=True)
print('AVI',len(jpeg),'frames',len(samples)/sr,'seconds',int(np.max(np.abs(samples))),flush=True)
