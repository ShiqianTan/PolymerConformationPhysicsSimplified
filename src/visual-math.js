// Dimensionless companion experiments. Use the same functions for curves and readouts.
const visualMath=(()=>{
 const library=typeof module!=='undefined'?require('./advanced.js'):advanced
 const {exp,log,sqrt,min,max,tanh,abs}=Math
 const sea='#00766c',rust='#c85221',navy='#284968',grey='#829d9e'
 const f=(x,d=3)=>Number(x.toFixed(d))
 const bisect=(fn,lo,hi)=>{
  for(let n=0;n<60;n++){
   const mid=(lo+hi)/2
   if(fn(mid)>0)hi=mid
   else lo=mid
  }
  return (lo+hi)/2
 }
 const lang=x=>abs(x)<.001?x/3-x**3/45:1/tanh(x)-1/x
 const variance=x=>abs(x)<.001?1/3-x*x/15:1/x**2-1/Math.sinh(x)**2
 const wlc=x=>2*x+.5/(1-x)**2-.5
 const alpha=z=>bisect(a=>a**5-a-sqrt(3)*z,1,4)
 const phase=(x,X)=>x*log(x)+(1-x)*Math.log1p(-x)+X*x*(1-x)
 // Index k counts right steps. Successive binomial weights avoid factorials.
 function lattice(n){
  let prob=2**(-n)
  return Array.from({length:n+1},(_,k)=>{
   if(k)prob=prob*(n-k+1)/k
   return [2*k-n,prob]
  })
 }
 const shared=(i,j)=>[min(i,j),abs(i-j)]
 function model(id,v){
  const {chart,label,line,path,dot,svg}=library.pen(440,285)
  let stats,plot
  function axes(title,xlabel,xt,yt){
   const x0=xt[0],x1=xt.at(-1),y0=yt[0],y1=yt.at(-1)
   plot=chart(56,418,229,47,x0,x1,y0,y1)
   const {X,Y}=plot
   label(56,26,title,navy,15,'start');label(240,277,xlabel,navy,15)
   for(const y of yt){
    line(56,Y(y),418,Y(y),y===0?grey:'#d3e1df',1)
    label(48,Y(y)+5,y,navy,13,'end')
   }
   for(const x of xt)label(X(x),250,x,navy,13)
   line(56,47,56,229,grey,1);line(56,229,418,229,grey,1)
   plot.cursor=(x,y,col=rust)=>{line(X(x),229,X(x),Y(y),col,1.5,'3 4');plot.mark(x,y,col)}
   return plot
  }
  const rows=(...values)=>{stats=values}
  if(id==='lattice'){
   const points=lattice(v),origin=v%2?0:points[v/2][1]
   const p=axes('终点概率','终点格数 m = X / b',[-25,-20,-10,0,10,20,25],[0,.1,.2,.3,.4,.5,.6])
   for(const [m,prob] of points)line(p.X(m),p.Y(0),p.X(m),p.Y(prob),m===0?rust:sea,8)
   p.curve(x=>sqrt(2/(Math.PI*v))*exp(-x*x/(2*v)),navy,'4 3')
   if(v%2)p.mark(0,0,rust)
   rows(['可达格点数',points.length],['回到原点',f(origin*100,2)+'%'],['均方根位移 / b',f(sqrt(v))])
  }else if(id==='shared'){
   const ticks=[0,10,20,30,40,50,60]
   const p=axes('点积平均与均方距离 / b²','节点编号 j',ticks,ticks)
   const [overlap,gap]=shared(v,40)
   line(p.X(40),p.Y(0),p.X(40),p.Y(60),grey,1.6,'4 4')
   for(const [k,col] of [sea,rust].entries()){
    path([0,v,60].map(j=>[p.X(j),p.Y(shared(v,j)[k])]),col,2.8,k?'6 3':'')
    p.mark(40,shared(v,40)[k],col)
   }
   rows(['点积平均 / b²',overlap],['均方距离 / b²',gap],['均方根距离 / b',f(sqrt(gap))])
  }else if(id==='fluct'){
   const p=axes('每步平均投影 / b','外力 y = fb / kBT',[0,1,2,3,4,5],[0,.25,.5,.75,1])
   p.curve(lang)
   const a=max(0,v-.8),b=min(5,v+.8)
   p.curve(x=>lang(v)+variance(v)*(x-v),rust,'6 3',a,b);p.cursor(v,lang(v))
   rows(['平均投影 / b',f(lang(v))],['切线斜率',f(variance(v),4)],['投影方差 / b²',f(variance(v),4)])
  }else if(id==='stretch'){
   const p=axes('相同伸长所需的力 fb / kBT','伸长比例 X / L',[0,.2,.4,.6,.8,.9],[0,10,20,30,40,50,55])
   const inv=x=>bisect(y=>lang(y)-x,0,20)
   p.curve(inv);p.curve(wlc,rust)
   p.cursor(v,wlc(v));p.mark(v,inv(v),sea)
   rows(['自由连接链',f(inv(v))],['蠕虫链插值',f(wlc(v))],['力之比',f(wlc(v)/inv(v))])
  }else if(id==='cost'){
   const p=axes('平衡方程的两边','尺寸比 α',[1,1.2,1.4,1.6,1.8],[0,4,8,12,16,18])
   const y=sqrt(3)*v,x=alpha(v)
   p.curve(a=>a**5-a);p.curve(()=>y,rust,'5 4');p.cursor(x,y)
   rows(['交点 α',f(x)],['强溶胀估计',f(y**.2)],['右边 √3 z',f(y)])
  }else if(id==='flow'){
   const p=axes('排斥扰动相对初始值','链长倍数 N / N₀',[1,4,8,12,16],[0,1,2,3,4])
   p.curve(()=>1,grey,'5 5')
   p.curve(x=>x**((4-v)/2));p.cursor(16,16**((4-v)/2))
   rows(['增长指数',f((4-v)/2)],['16 倍后',f(16**((4-v)/2))+' 倍'],['幂次趋势',v===4?'边缘':v<4?'增长':'衰减'])
  }else if(id==='virial'){
   const p=axes('每段相互作用自由能 / kBT','段体积分数 φ',[0,.05,.1,.15,.2,.25,.3],[-.004,0,.005,.01,.015,.02])
   const F=x=>(.5-v)*x+x*x/6,x0=max(0,3*(v-.5))
   p.curve(F);p.cursor(x0,F(x0))
   rows(['两体系数 v / vₘ',f(1-2*v)],['最低点 φ',f(x0)],['最低值',f(F(x0),5)])
  }else if(id==='interface'){
   const p=axes('单位面积代价 / √(AB)','相对界面厚度 Δ / √(A/B)',[.25,1,2,3,4],[0,1,2,3,4,5])
   p.curve(x=>x,grey,'3 4');p.curve(x=>1/x,rust,'5 3');p.curve(x=>x+1/x)
   p.cursor(v,v+1/v)
   rows(['梯度项',f(1/v)],['体积项',f(v)],['总和',f(v+1/v)])
  }else if(id==='theta'){
   const p=axes('与 Θ 条件的距离','链长的常用对数 log₁₀ N',[2,3,4,5,6],[0,.025,.05,.075,.1,.125])
   const chi=t=>10**(-t/2)+.5*10**(-t)
   p.curve(chi);p.curve(t=>1/(1+10**(t/2)),rust,'5 4');p.cursor(v,chi(v))
   rows(['链长 N',Math.round(10**v)],['临界 χ',f(.5+chi(v),5)],['临界 φ',f(1/(1+10**(v/2)),5)])
  }else if(id==='work'){
   const p=axes('相对力 fR₀ / kBT','相对伸长 X / R₀',[1,1.5,2,2.5,3],[0,1,2,3,4,5,6])
   p.shade(x=>x**1.5,1,v);p.curve(x=>x**1.5);p.cursor(v,v**1.5)
   rows(['末态相对力',f(v**1.5)],['积分功 / kBT',f(.4*(v**2.5-1))],['末力 × 位移 / kBT',f(v**1.5*(v-1))])
  }else if(id==='mesh'||id==='rings'){
   const mesh=id==='mesh',a=mesh?-.75:2/5,b=mesh?-.125:1/3
   const p=axes(mesh?'相对尺寸':'相对环尺寸',mesh?'浓度比 c / c*':'链长倍数',[1,4,8,12,16],mesh?[0,.25,.5,.75,1]:[1,1.5,2,2.5,3,3.5])
   p.curve(x=>x**a);p.curve(x=>x**b,rust,'6 3')
   p.cursor(v,v**a,sea);p.mark(v,v**b,rust)
   rows([mesh?'相关长度比':'2/5 模型',f(v**a)],[mesh?'整链尺寸比':'1/3 极限',f(v**b)],[mesh?'团内步数比':'两者之比',f(v**(mesh?-1.25:a-b))])
  }else if(id==='screen'){
   const p=axes('有效排斥 / 裸排斥','相对波数 kb√(N/12)',[0,1,2,3,4,5,6],[0,.25,.5,.75,1])
   const V=x=>(1+x*x)/(1+v+x*x)
   p.curve(V);p.cursor(0,V(0));p.mark(6,V(6))
   rows(['长波 V / v',f(V(0))],['右端 V / v',f(V(6))],['ξ / (b√N)',f(1/sqrt(12*(1+v)))])
  }else if(id==='bath'){
   const p=axes('接触代价 log₁₀ z','短链长度 log₁₀ Nₛ',[1,1.5,2,2.5,3],[-1,-.5,0,.5,1])
   p.curve(x=>2-x);p.cursor(v,2-v)
   rows(['基体步数',Math.round(10**v)],['试探 z',f(10**(2-v))],['交叉值 Nₛ',100])
  }else if(id==='pressure'){
   const p=axes('渗透压 / 理想项','标记链比例 φ',[0,.1,.2,.3,.4,.5],[1,1.1,1.2,1.3,1.4])
   const exact=x=>x?-Math.log1p(-x)/x:1
   p.curve(exact);p.curve(x=>1+x/2,rust,'6 4')
   p.cursor(v,exact(v));p.mark(v,1+v/2,navy)
   rows(['理想混合全式',f(exact(v))],['保留第二维里项',f(1+v/2)],['相对低估',f(100*(1-(1+v/2)/exact(v)),1)+'%'])
  }else if(id==='mix'){
   const p=axes('每链混合自由能 Ng','体积分数 φ',[0,.2,.4,.6,.8,1],[-.25,-.15,-.05,0,.1,.2])
   const fn=x=>x<=0||x>=1?0:phase(x,v)
   p.curve(fn)
   const x=v<=2?.5:bisect(x=>log(x/(1-x))+v*(1-2*x),1e-7,.5-1e-9)
   const s=v>2?.5*(1-sqrt(1-2/v)):.5
   if(v>2){
    p.curve(()=>fn(x),rust,'5 3',x,1-x)
    for(const a of [s,1-s])p.mark(a,fn(a),navy)
   }
   for(const a of [x,1-x])p.mark(a,fn(a))
   rows(['中心曲率',f(4-2*v)],['左共存组成',v>2?f(x):'未分相'],['左失稳组成',v>2?f(s):'无失稳区'])
  }else if(id==='corr'){
   const p=axes('归一化长波响应','波数 kb√(N/12)',[0,.5,1,1.5,2],[0,.25,.5,.75,1])
   const gap=1-v/2
   p.curve(x=>gap/(gap+x*x));p.cursor(sqrt(gap),.5)
   rows(['零波数增强',f(1/gap)+' 倍'],['半高波数',f(sqrt(gap))],['λ / (b√N)',f(1/sqrt(12*gap))])
  }else if(id==='two'){
   const p=axes('概率 · 给定相同的平均 X','X = Rɡ² / nm²',[0,4,12,20,28,36,40],[0,.25,.5,.75,1])
   for(const [x,prob] of [[4,v/2],[20,1-v],[36,v/2]])if(prob>0)line(p.X(x),p.Y(0),p.X(x),p.Y(prob),x===20?sea:rust,13)
   rows(['平均 X',20+' nm²'],['方差',f(256*v,1)+' nm⁴'],['两侧总概率',f(v*100)+'%'])
  }else throw Error('Unknown chart '+id)
  // The ends of the probability bars must coincide with the tick values.
  return {svg:(id==='two'||id==='lattice')?svg().replaceAll('stroke-linecap="round"','stroke-linecap="butt"'):svg(),stats}
 }
 return {model,lang,variance,phase,lattice,shared}
})()
if(typeof module!=='undefined')module.exports=visualMath
