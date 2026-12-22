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
 // The examples use dimensionless parameters unless a unit is shown.
 const weighted=w=>sqrt(w*(1-w))
 const smallBall=u=>sqrt(2/Math.PI)*u**3/3
 function capture(u){
  const h=u/96
  let sum=u*u*exp(-u*u/2)
  for(let i=1;i<96;i++){
   const x=i*h
   sum+=(i%2?4:2)*x*x*exp(-x*x/2)
  }
  return sqrt(2/Math.PI)*sum*h/3
 }
 const kuhn=x=>x===0?0:1+Math.expm1(-x)/x
 const debye=x=>x<1e-4?1-x/3+x*x/12:2*(Math.expm1(-x)+x)/(x*x)
 function discrete(y){
  const h=y?Math.sin(y)/y:1
  let sum=11
  for(let s=1;s<=10;s++)sum+=2*(11-s)*h**s
  return sum/121
 }
 const junction=u=>sqrt(400*u*(1-u)/3)
 function plates(a){
  let top=0,bottom=0
  for(let p=1;p<=41;p+=2){
   const term=exp(-(p*p-1)*a)
   top+=term;bottom+=term/(p*p)
  }
  return 2*a*top/bottom
 }
 const thermal=x=>2**(max(x,0)/5)
 const hollow=a=>a===1?1:sqrt(.6*(1-a**5)/(1-a**3))
 const stretchWindow=x=>x<=0?x:x<5?2*x/3:x-5/3
 const osmotic=h=>h**2.25
 const local=u=>.5+u/(4*(1-u))
 const secant=u=>.5+log((1-u/2)/(1-u))/(2*log(4))
 const ringRatio=n=>1-1/n**2
 const lever=x=>(x-.2)/.6
 const energy=(m,h)=>3*(m**(2/3)-1)-h*(m-1)
 function peak(h){
  const c=(2/h)**3,lo=max(1,Math.floor(c)),hi=lo+1
  return energy(lo,h)>=energy(hi,h)?lo:hi
 }
 const relaxation=(t,r)=>-.2*Math.expm1(-r*t)
 const gaussianProjection=u=>sqrt(3/(2*Math.PI))*exp(-1.5*u*u)
 const characteristic=m=>3-4*(1-.5**m)/m // Freely rotating chain, cos θ = 1/2.
 const examples={gaussianProjection,characteristic,weighted,smallBall,capture,kuhn,debye,discrete,junction,plates,thermal,hollow,stretchWindow,osmotic,local,secant,ringRatio,lever,energy,peak,relaxation}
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
  // The solid curve, cursor and values use the same model function.
  function trace(title,xlabel,xt,yt,fn,ref){
   const p=axes(title,xlabel,xt,yt)
   p.curve(fn,sea)
   if(ref)p.curve(ref,rust,'6 4')
   p.cursor(v,fn(v),navy)
   return p
  }
  const quarters=[0,.25,.5,.75,1]
  if(id==='finiteFrc'){
   const limit=q=>(1+q)/(1-q)
   const ratio=q=>limit(q)-2*q*(1-q**10)/(10*(1-q)**2)
   trace('特征比','平均投影 q',[-.8,-.4,0,.4,.8],[0,2,4,6,8,10],ratio,limit)
   rows(['十步 C₁₀',f(ratio(v))],['长链 C∞',f(limit(v))],['差值 C₁₀ − C∞',f(ratio(v)-limit(v))])
  }else if(id==='bondProjection'){
   const p=trace('单轴概率密度','单步投影 u = z / b',[-1.6,-1,-.5,0,.5,1,1.6],[0,.2,.4,.6,.8],gaussianProjection)
   for(const [lo,hi,y] of [[-1.6,-1,0],[-1,1,.5],[1,1.6,0]])p.curve(()=>y,rust,'6 4',lo,hi)
   for(const x of [-1,1])line(p.X(x),p.Y(0),p.X(x),p.Y(.5),rust,1.5,'4 4')
   const fixed=abs(v)<=1?.5:0
   p.mark(v,fixed,rust)
   rows(['高斯键密度',f(gaussianProjection(v),4)],['定长键密度',fixed],['两者的方差','1/3'])
  }else if(id==='superbond'){
   const p=axes('Flory 特征比 Cₘ','每组键数 m',[1,5,10,20,30,40],[1,1.5,2,2.5,3])
   p.curve(()=>3,rust,'6 4')
   for(let m=1;m<=40;m++)dot(p.X(m),p.Y(characteristic(m)),2.8,sea)
   const c=characteristic(v)
   p.cursor(v,c,navy)
   rows(['特征比 Cₘ',f(c)],['均方根长度 / b₀',f(sqrt(v*c))],['均方尺寸低估',f(100*(1-c/3),2)+'%'])
  }else if(id==='weights'){
   trace('半径 / b','右端质量占比 w',quarters,[0,.1,.2,.3,.4,.5],weighted,()=>.5)
   rows(['质心位置 / b',f(v)],['回转半径 / b',f(weighted(v))],['包围球半径 / b',.5])
  }else if(id==='capture'){
   const p=trace('球内概率','捕获半径 a / σ',[0,1,2,3,4],quarters,capture)
   p.curve(smallBall,rust,'6 4',0,(1/smallBall(1))**(1/3))
   rows(['积分概率',f(100*capture(v),2)+'%'],['小球首项',f(100*smallBall(v),2)+'%'],['高估 / 百分点',f(100*(smallBall(v)-capture(v)),2)])
  }else if(id==='kuhn'){
   trace('表观步长 / 2ℓₚ','轮廓长 L / ℓₚ',[0,10,20,30,40],quarters,kuhn,()=>1)
   rows(['表观步长 / ℓₚ',f(2*kuhn(v))],['相对差',f(100*(1-kuhn(v)),2)+'%'],['有效步数',f(v/(2*kuhn(v)))])
  }else if(id==='guinier'){
   const p=trace('ln P','x = k²⟨Rɡ²⟩',[0,1,2,3,4],[-1.4,-1,-.5,0],x=>log(debye(x)),x=>-x/3)
   const m=log(debye(v))/v
   line(p.X(0),p.Y(0),p.X(v),p.Y(m*v),navy,2)
   rows(['P(x)',f(debye(v),4)],['割线斜率',f(m,4)],['拟合半径比',f(sqrt(-3*m),4)])
  }else if(id==='discrete'){
   const ref=y=>debye(10*y*y/6)
   const p=trace('归一化散射强度','波矢 kb',[0,2,4,6,8],quarters,discrete,ref)
   line(56,p.Y(1/11),418,p.Y(1/11),grey,1.3,'3 4')
   rows(['离散链',f(discrete(v),4)],['连续链',f(ref(v),4)],['自项',f(1/11,4)])
  }else if(id==='series'){
   const p=trace('接头位置 / nm','第一段占比 u',quarters,[-4,0,4,8,12],u=>8*u)
   for(const sign of [-1,1])p.curve(u=>8*u+sign*junction(u),rust,'5 4')
   rows(['第一段伸长 / nm',f(8*v)],['第二段伸长 / nm',f(8*(1-v))],['标准差 / nm',f(junction(v))])
  }else if(id==='plates'){
   trace('构象力 × 板距 / kBT','限域参数 a',[.05,.25,.5,.75,1],[0,.5,1,1.5,2.1],plates,x=>2*x)
   rows(['模式求和',f(plates(v),4)],['最低模式',f(2*v)],['相对低估',f(100*(1-2*v/plates(v)),2)+'%'])
  }else if(id==='thermal'){
   trace('尺寸比 R / R₀','log₂ z',[-2,-1,0,1,2,3,4,5],[.75,1,1.25,1.5,1.75,2],thermal)
   rows(['z',f(2**v)],['估算团数',f(4**v)],['尺寸比',f(thermal(v))])
  }else if(id==='hollow'){
   trace('回转半径 / 外半径','内外半径比 a',quarters,[.75,.8,.85,.9,.95,1],hollow,()=>sqrt(.6))
   rows(['回转半径比',f(hollow(v),4)],['剩余体积',f(100*(1-v**3),2)+'%'],['壳厚 / 外半径',f(1-v)])
  }else if(id==='window'){
   const p=trace('log₂ (X / R₀)','log₂ y',[-2,0,2,4,5,7],[-2,0,2,4,6],stretchWindow)
   for(const x of [0,5])line(p.X(x),47,p.X(x),229,grey,1.5,'4 4')
   rows(['拉力 y',f(2**v)],['伸长 X / R₀',f(2**stretchWindow(v))],['局部斜率',v===0||v===5?'交叉点':v>0&&v<5?'2/3':'1'])
  }else if(id==='osmotic'){
   trace('渗透模量 K / K₀','浓度比 c / c₀',[1,2,3,4],[0,6,12,18,24],osmotic,x=>x)
   rows(['模量比',f(osmotic(v))],['压缩率比',f(1/osmotic(v),4)],['K / Π',2.25])
  }else if(id==='slope'){
   const u=x=>10**(-x/2)
   trace('有效指数','log₁₀ s',[2,3,4,5],[.5,.51,.52,.53],x=>local(u(x)),x=>secant(u(x)))
   rows(['步数 s',f(10**v,1)],['局部指数',f(local(u(v)),5)],['两点指数',f(secant(u(v)),5)])
  }else if(id==='ringSteps'){
   const p=axes('离散值 / 连续值','环上步数 N',[3,6,12,18,24],[.88,.92,.96,1])
   p.curve(()=>1,rust,'6 4')
   for(let n=3;n<=24;n++)dot(p.X(n),p.Y(ringRatio(n)),n===v?5:2.6,n===v?rust:sea)
   rows(['步间点积 / b²',f(-1/v,4)],['⟨Rɡ²⟩ / b²',f(v*ringRatio(v)/12,4)],['均方尺寸比',f(ringRatio(v),4)])
  }else if(id==='lever'){
   trace('所占比例','总体组成',[.2,.35,.5,.65,.8],quarters,lever,x=>.8*lever(x)/x)
   const percent=x=>f(100*x,2)+'%'
   rows(['富相体积',percent(lever(v))],['贫相体积',percent(1-lever(v))],['富相中的 A / 全部 A',percent(.8*lever(v)/v)])
  }else if(id==='integer'){
   const m=peak(v),p=axes('相对单球的自由能 / kBT','团簇链数 m',[1,2,4,6,8,10],[-7,-5,-3,-1,0,1,2.5])
   p.curve(x=>energy(x,v))
   for(let n=1;n<=10;n++)dot(p.X(n),p.Y(energy(n,v)),n===m?5:3,n===m?rust:navy)
   rows(['连续峰位',f((2/v)**3)],['整数峰位',m],['势垒 / kBT',f(energy(m,v),4)])
  }else if(id==='switchRate'){
   const p=axes('松散态概率','时间 / s',[0,1,2,3,4,5],[0,.05,.1,.15,.2])
   p.curve(t=>relaxation(t,v));p.curve(()=>.2,rust,'6 4');p.cursor(1,relaxation(1,v))
   rows(['弛豫时间 / s',f(1/v)],['1 秒时 B 占比',f(100*relaxation(1,v),2)+'%'],['此时 ⟨Rɡ²⟩ / nm²',f(4+32*relaxation(1,v))])
  }else if(id==='lattice'){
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
 return {model,lang,variance,phase,lattice,shared,examples}
})()
if(typeof module!=='undefined')module.exports=visualMath
