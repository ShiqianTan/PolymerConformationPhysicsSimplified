from movie import *
import movie as m
# Short inline preview. A single, verified MC state remains fixed throughout.
frames=[]
for i in range(140):
    im=Image.new('RGB',(1920,860),paper);m.draw=ImageDraw.Draw(im)
    txt(15,26,'512 步自回避行走',23)
    txt(942,26,'按顺序描绘链段' if i<60 else '固定构象，旋转三维和四维视角',17,muted,0,'rm')
    k=min(512,1+int(i*512/55))
    angle=max(0,(i-60)/80*2*math.pi)
    line([(17,70),(95,70)],paper,3);txt(16,69,'1D',20,ink,3)
    line([(76,69),(942,69)],'#d2dee5',3)
    for z in range(k):line([(76+866*z/512,69),(76+866*(z+1)/512,69)],colors[z],4)
    dot(76,69,teal,6);dot(76+866*k/512,69,red,6)
    for j in range(3):
        x=12+j*315
        box(x,94,x+305,392)
        txt(x+16,119,str(j+2)+'D',21,cols[j],3)
        txt(x+289,119,['平面','三维投影','四维投影'][j],15,muted,0,'rm')
        v=raw[j][frame]
        xy=project(v,angle)
        cent=(xy.min(axis=0)+xy.max(axis=0))/2
        f=227/np.ptp(xy,axis=0).max()
        xy=(xy-cent)*f+[x+152,262]
        for z in range(k):
            line(xy[z:z+2],colors[z],1.95)
        dot(*xy[0],teal,5);dot(*xy[k],red,5)
    txt(17,413,'各图独立缩放，颜色沿链从蓝绿过渡到橙色。',14,muted)
    txt(942,413,'链段   '+str(k)+' / 512',14,ink,0,'rm')
    sm=im.resize((960,430),Image.Resampling.BILINEAR)
    if i==0:
        palette=[]
        for c in [paper,ink,muted,teal,red,'#ffffff','#d2dee5',*cols]:palette+=list(bytes.fromhex(c[1:]))
        for z in range(0,512,10):
            for a in (1,.75,.48,.22):palette+=[int(v*a+255*(1-a)) for v in colors[z]]
        for a in range(0,256,10):palette+=[int(v*a/255+255-a) for v in (21,45,64)]
        pal=Image.new('P',(1,1));pal.putpalette(palette)
    frames.append(sm.quantize(palette=pal,dither=Image.Dither.NONE))
frames[0].save('SAW_preview.gif',save_all=True,loop=0,append_images=frames[1:],duration=[80]*139+[1200],optimize=False,disposal=1)
