from paths_io import *
from PIL import Image,ImageDraw,ImageFont
import math,sys,subprocess,functools
S=2
W,H=1600,900
paper='#F1F4F6'; ink='#152D40';muted='#516778'; teal='#007F81';red='#D65323'
cols=['#007F81','#4C56AC','#A04A70']
@functools.lru_cache(None)
def font(sz,f):
    name,i=[('STHeiti Medium',1),('Avenir Next',2),('Menlo',0),('Avenir Next',0)][f]
    return ImageFont.truetype('/System/Library/Fonts/'+name+'.ttc',sz*S,index=i)
def txt(x,y,t,sz=20,c=ink,f=0,a='lm'):
    draw.text((int(x*S),int(y*S)),t,font=font(sz,f),fill=c,anchor=a)
def line(v,c,w=1):
    draw.line([(int(x*S),int(y*S)) for x,y in v],fill=c,width=round(w*S),joint='curve')
def dot(x,y,c,r=5,outline='white'):
    draw.ellipse(tuple(round(v*S) for v in (x-r,y-r,x+r,y+r)),fill=c,outline=outline,width=round(1.6*S))
def box(x,y,x2,y2,c='white',radius=16):
    draw.rounded_rectangle(tuple(v*S for v in (x,y,x2,y2)),radius=radius*S,fill=c)
def project(x,phi):
    v=x.astype(float).T.copy()
    def rot(i,j,t):
        v[i],v[j]=v[i]*math.cos(t)-v[j]*math.sin(t),v[i]*math.sin(t)+v[j]*math.cos(t)
    if len(v)==4: rot(0,3,phi+.67);rot(1,3,-.47)
    if len(v)>=3: rot(0,2,.72+(phi if len(v)==3 else 0));rot(1,2,-.51)
    v[1]*=-1
    return v[:2].T
raw=[read_paths(d,512)[1] for d in range(2,5)]
dis=[np.linalg.norm(p[:,-1],axis=1) for p in raw]
frame=next(i for i in range(240) if all(.75<dd[i]/np.median(dd)<1.4 for dd in dis))
pal=np.array([[0,144,139],[29,110,184],[87,75,174],[186,64,116],[235,101,31]])
colors=[tuple(int(np.interp(j/511,np.linspace(0,1,5),pal[:,k])) for k in range(3)) for j in range(512)]
limits=[max(np.ptp(project(x,0),axis=0).max() for x in p) for p in raw]
def render(t):
    global draw
    im=Image.new('RGB',(W*S,H*S),paper);draw=ImageDraw.Draw(im)
    part=0 if t<8 else (1 if t<16 else 2)
    idx=min(239,int((t-16)*8)) if part==2 else frame
    k=min(512,1+int(t/7*512))
    phi=(t-8)*math.pi/4 if part==1 else 0
    txt(42,42,'自回避行走的空间轨迹',36)
    txt(44,88,['沿链从起点逐步描出同一个构象','保持构象不变，旋转三维与四维的观察方向','每隔 50 次枢轴尝试取一帧，构象直接切换'][part],22,muted)
    txt(1555,38,['01    /    逐段描绘','02    /    旋转视角','03    /    构象采样'][part],25,teal,0,'rm')
    txt(1555,86,f'N = 512     '+(f'链段  {k} / 512' if part==0 else f'采样尝试  {(idx+1)*50:,}'),21,ink,0,'rm')
    box(40,119,1560,194)
    txt(62,157,'1D',28,ink,3);txt(127,157,'一维直链',21)
    line([(260,157),(1282,157)],'#DEE6EF',2)
    for j in range(k):line([(260+j*2,157),(262+j*2,157)],colors[j],5)
    dot(260,157,teal,7);dot(260+2*k,157,red,7)
    txt(1534,157,'末端距  '+str(k),21,ink,0,'rm')
    for m,d in enumerate((2,3,4)):
        left=40+512*m;mid=left+248;C=cols[m]
        box(left,210,left+496,802)
        txt(left+20,248,str(d)+'D',29,C,3)
        txt(left+85,248,['二维平面','三维正交投影','四维正交投影'][m],22)
        x=raw[m][idx]
        r=np.linalg.norm(x[k])
        txt(left+475,248,'末端距  %.1f'%r,19,C,0,'rm')
        a=project(x,phi)
        f=min(427,370)/((np.ptp(a,axis=0).max()*1.01) if part!=2 else limits[m])
        pos=(a-(a.max(axis=0)+a.min(axis=0))*.5)*f+np.array([mid,465])
        line([pos[0],pos[k]],'#A9BAC7',1.25)
        for j in range(k):
            line(pos[j:j+2],colors[j],2.6 if m else 2.35)
        dot(*pos[0],teal,7);dot(*pos[k],red,7)
        if part==2:
            txt(left+22,687,'末端距随采样变化',17,muted)
            txt(left+475,687,'0 – 12,000 次',16,muted,0,'rm')
            seq=dis[m]
            xx=np.linspace(left+23,left+473,240);yy=778-63*seq/seq.max()
            line([(left+22,778),(left+474,778)],'#DAE3EB')
            line(list(zip(xx,yy)),'#D7E0E8',1.4)
            line(list(zip(xx[:idx+1],yy[:idx+1])),C,2)
            dot(xx[idx],yy[idx],C,5)
        else:
            text=[('平面格点，路径不重访同一格点','二维构象保持原始方向'),('三维空间中的路径可从不同角度观察','在 XZ 平面旋转，投影可能重叠'),('保留四个坐标计算真实末端距','在 XW 平面旋转后投影至屏幕')][m]
            line([(left+23,678),(left+473,678)],'#DAE3EB')
            txt(left+24,716,text[0],19,ink);txt(left+24,757,text[1],18,muted)
    dot(50,838,teal,7);txt(66,839,'起点',18);dot(147,838,red,7);txt(163,839,'当前末端',18)
    line([(284,839),(335,839)],'#94A8B8',1.5);txt(352,839,'端到端连线',18,muted)
    txt(1555,839,'各维度独立缩放，距离以格距为单位。蒙特卡洛采样步数不代表物理时间。',18,muted,0,'rm')
    line([(42,878),(1558,878)],'#DAE2E9',3);line([(42,878),(43+1515*t/46,878)],teal,3)
    return im.resize((W,H),Image.Resampling.BILINEAR).convert('RGBA')
if __name__=='__main__':
    if len(sys.argv)==1:
        for time in (7.5,31):
            render(time).save('preview'+str(int(time))+'.png')
    else:
        enc=subprocess.Popen([sys.argv[1],str(W),str(H),'16',sys.argv[2]],stdin=subprocess.PIPE)
        for i in range(46*16):
            enc.stdin.write(render(i/16).tobytes('raw','BGRA'))
        enc.stdin.close()
        if enc.wait(): raise RuntimeError('Video encoder failed')
