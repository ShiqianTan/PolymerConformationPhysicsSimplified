from movie import project,read_paths,np,ImageDraw,Image,ink,paper,muted,cols,colors,teal,red
import movie as m
from movie import line,txt,dot,box
W=2360;H=2050
out=Image.new('RGB',(2*W,2*H),paper);m.draw=ImageDraw.Draw(out)
txt(60,72,'自回避行走的空间构象',53)
txt(62,133,'从 128 到 32,768 步，每幅图展示一条独立采样的链。各图单独缩放，末端距在投影前计算。',27,muted)
txt(2298,69,'1D  –  4D',46,teal,3,'rm')
txt(2298,131,'格点模型    /    枢轴蒙特卡洛',24,muted,0,'rm')
box(58,181,2302,277)
txt(86,230,'1D',34,ink,3);txt(162,231,'直链',27)
for i in range(512):line([(282+2.94*i,230),(282+2.94*(i+1),230)],colors[i],7)
dot(282,230,teal,9);dot(282+2.94*512,230,red,9)
txt(2268,231,'任意链长的末端距都等于 N',26,ink,0,'rm')
for c,n in enumerate([128,512,4096,32768]):
    l=58+565*c;cx=l+274
    txt(cx,328,'N = '+format(n,','),33,ink,3,'mm')
    for j,d in enumerate((2,3,4)):
        y=368+j*531
        box(l,y,l+548,y+513)
        st,data=read_paths(d,n)
        idx=6 if n==512 else 0
        v=data[idx];p=project(v,0)
        xy=(p-(p.min(axis=0)+p.max(axis=0))/2)*min(482/np.ptp(p[:,0]),390/np.ptp(p[:,1]))+[cx,y+285]
        txt(l+23,y+41,str(d)+'D',32,cols[j],3)
        txt(l+524,y+41,'末端距  %.1f'%np.linalg.norm(v[-1]),23,muted,0,'rm')
        for k in range(min(512,n)):
            a=k*n//min(n,512);b=(k+1)*n//min(n,512)
            line(xy[a:b+1],colors[a*512//n],(3.3,2.9,1.9,1.25)[c])
        dot(*xy[0],teal,7);dot(*xy[-1],red,7)
dot(73,1996,teal,9);txt(95,1998,'起点',24)
dot(207,1996,red,9);txt(230,1998,'末端',24)
txt(2299,1998,'颜色沿链段顺序变化。三维和四维采用正交投影，投影交叉不代表链在原空间自交。',25,muted,0,'rm')
out.resize((W*3//2,H*3//2),Image.Resampling.LANCZOS).save('SAW_atlas.png')
