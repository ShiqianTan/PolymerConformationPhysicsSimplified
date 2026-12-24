import movie as m
from movie import Image,ImageDraw,ink,paper,muted,cols,teal,txt,dot,box,line,np
im=Image.new('RGB',(3200,1920),paper);m.draw=ImageDraw.Draw(im)
txt(52,58,'链长增加 128 倍后，实际尺寸偏离 Flory 预测多少？',38)
txt(53,112,'以 128 步的均方根末端距为共同起点，各维度分别按 Flory 主幂外推。零线表示增长幅度与预测一致。',23,muted)
box(49,163,1550,845)
txt(75,206,'模拟尺寸相对预测的偏差',23)
r=np.genfromtxt('summary.csv',delimiter=',',names=True)
X=np.linspace(158,1225,8);Y=lambda v:625-v*30
for v in [-4,-2,0,2,4,6,8,10,12]:
    txt(133,Y(v),('%+d'%v if v else '0')+'%',20,muted,1,'rm')
    line([(158,Y(v)),(1485,Y(v))],'#9EAEB9' if not v else '#DFE7EC',2 if not v else 1)
for i,x in enumerate(X):
    txt(x,792,format(128*2**i,','),21,ink,1,'mm')
txt(1472,792,'链长 N',21,muted,0,'rm')
for d,nu in [(4,.5),(3,.6),(2,.75)]:
    q=r[r['d']==d]
    y=np.sqrt(q['Re2'])/q['N']**nu
    yy=100*(y/y[0]-1)
    c=cols[d-2]
    line(list(zip(X,Y(yy))),c,3.5)
    for x,z in zip(X,yy):dot(x,Y(z),c,6.6)
    txt(1265,Y(yy[-1]),f'{d}D     {yy[-1]:+.2f}%',24,c,3)
txt(53,890,'一维始终在零线上。二维与预测接近，三维增长较慢，四维则受对数修正影响。',22,ink)
txt(53,930,'每个点来自 24 条独立链。纵轴表示尺寸的相对差，非指数的相对差。图中未绘出统计误差。',19,muted)
im.resize((2400,1440),Image.Resampling.LANCZOS).save('growth.png')
