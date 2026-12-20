// Physical coordinates in each plot are mapped onto an SVG viewBox. No network or canvas dependencies.
const advanced = (() => {
 const {PI,sqrt,exp,cos,sin,log,min,max}=Math
 const teal='#00776c',rust='#bc4921',ink='#173f55',soft='#97b7b6',grid='#cfdfdc'
 const C=(3/(2*PI))**1.5,c=2-2**(2/3)
 const fmt=(n,d=3)=>Number(n.toFixed(d))
 const controls=[
 ['最高模式 p',1,12,1,3],['尺寸 q',.4,1.9,.01,.9],['周期数 n',1,5,1,2],
 ['波数 kRɡ',.1,8,.1,2],['反馈强度 a',0,10,.1,4],['上限 u / N',0,1,.01,.25],
 ['初始 u',.02,.7,.01,.12],['ε = 4 − d',0,1,.01,1],['宽度比',1,3,.05,2],
 ['作用区间起点',-1,2,.05,.65],['测试链 / 基体 L / N',0,2,.05,1],['长度比 u / s',.2,2,.05,1.4],
 ['χN',0,1.8,.02,1.3],['χN',0,1.98,.01,1.7],['长度比 x',1.01,64,.01,8],
 ['链长 N',1000,8000,100,3000],['ln S',.5,10,.05,6],['表面代价 a',1,15,.1,6],
 ['第二段起点',0,.75,.01,.52],['每维网格数',10,400,10,80]
 ]
 // Complex logarithm of sin(X)/X with unwrapped phase at X=(1+i)y.
 // Trapezoidal inversion over positive frequencies, Δρ=.1, ρ ≤ 100.
 const spectrum=Array.from({length:1001},(_,j)=>{
  if(!j)return [.5,0]
  const y=sqrt(.2*j),a=1-exp(-2*y)*cos(2*y),b=-exp(-2*y)*sin(2*y)
  const modulus=exp(y)*Math.hypot(a,b)/(2*sqrt(2)*y)
  return [(j===1000?.5:1)*modulus**(-1.5),-1.5*(PI/4-y+Math.atan2(b,a))]
 })
 const memo=new Map()
 function density(t){
  const key=t.toFixed(7)
  if(!memo.has(key)){
   let f=0
   for(let j=0;j<spectrum.length;j++)f+=spectrum[j][0]*cos(spectrum[j][1]-.1*j*t)
   if(memo.size>2000)memo.clear()
   memo.set(key,max(0,f/(10*PI)))
  }
  return memo.get(key)
 }
 const debye=x=>x<1e-5?1-x/3:2*(Math.expm1(-x)+x)/(x*x)
 const overlap=(x,u,s=1)=>max(0,min(s,x+u)-max(0,x))
 const mix=x=>(1-x)/(1-x/2)
 const blend=x=>-2*C*x*(1+2*x/15)/3 // percent when sqrt(Nbar)=100
 const nu=x=>1/3+.38/(6*(Math.cbrt(x)-.38))
 // A20. Evaluate the connected difference before integrating. This also
 // avoids subtracting two separately divergent integrals.
 const integrals=new Map()
 function secondOrder(n){
  if(integrals.has(n))return integrals.get(n)
  const step=PI/(2*n)
  const grid=Array.from({length:n},(_,i)=>{
   const angle=(i+.5)*step
   return [sin(angle)**2,sin(2*angle)*step]
  })
  let nested=0,crossed=0
  for(const [b,db] of grid){
   const w=1-b
   nested+=db*w*b**(-1.5)*(w**(-1.5)-1-b)
   for(const [x,dx] of grid){
    const a=w*x,c=w*(1-x),u=a+b,v=b+c,D=a*b+b*c+c*a
    crossed+=db*dx*w*(u*v*(a+c)/D**2.5-(u+v)/(u*v)**1.5)
   }
  }
  const value={nested,crossed,total:-(nested+crossed)/2}
  integrals.set(n,value)
  return value
 }
 function model(i,v){
  switch(i){
   case 1:return Array.from({length:v},(_,p)=>6/((p+1)*PI)**2).reduce((a,b)=>a+b,0)
   case 2:return [density(v*v),2*v*density(v*v)]
   case 3:return (PI*v)**2/2/1.125
   case 4:return debye(v*v)
   case 5:{
    let a=0,b=1
    for(let n=0;n<50;n++){
     const p=(a+b)/2
     if(2/(2+exp(v*(2*p-1)))>p)a=p
     else b=p
    }
    return (a+b)/2
   }
   case 6:return (3-v)*sqrt(v)/2
   case 7:return t=>1/(32/PI**2+(1/v-32/PI**2)*exp(-t/4))
   case 8:return .5+v/16+15*v*v/512
   case 9:return (v*v-1)/2
   case 10:return overlap(v,1,2)
   case 11:return 4*v/3-5
   case 12:return min(v,1)**2*(max(v,1)-min(v,1)/3)
   case 13:return mix(v)
   case 14:return [1/sqrt(12*(1-v/2)),blend(v)]
   case 15:return nu(v)
   case 16:return log(.24)-1.93*.08**(4/3)*v**(2/3)
   case 17:return m=>12*(m**(2/3)-1)-(m-1)*v
   case 18:return 3/(4*PI*Math.expm1(c*v))
   case 19:return (1-overlap(v-.2,.25,.45)**2/(.45*.25))**(-1.5)
   case 20:return secondOrder(v)
  }
 }
 function pen(w,h){
  let s=''
  const xy=(x,y)=>fmt(x,2)+','+fmt(y,2)
  function path(pts,color=teal,width=2.5,dash='',fill='none'){
   s+='<path d="M'+pts.map(p=>xy(...p)).join('L')+'" stroke="'+color+'" fill="'+fill+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+dash+'"/>'
  }
  const line=(x,y,X,Y,...styles)=>path([[x,y],[X,Y]],...styles)
  function dot(x,y,r=4,color=rust){
   s+='<circle cx="'+fmt(x)+'" cy="'+fmt(y)+'" r="'+fmt(r)+'" fill="'+color+'"/>'
  }
  function label(x,y,t,color=ink,size=14,anchor='middle'){
   s+='<text x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'" text-anchor="'+anchor+'">'+t+'</text>'
  }
  function chart(left,right,bottom,top,x0,x1,y0,y1){
   const X=x=>left+(right-left)*(x-x0)/(x1-x0),Y=y=>bottom-(bottom-top)*(y-y0)/(y1-y0)
   const points=(f,a,b,n=150)=>Array.from({length:n+1},(_,j)=>{const x=a+(b-a)*j/n;return [X(x),Y(f(x))]})
   const curve=(f,col=teal,dash='',a=x0,b=x1)=>path(points(f,a,b),col,2.5,dash)
   const shade=(f,a,b)=>path([[X(a),Y(0)],...points(f,a,b),[X(b),Y(0)]],'none',0,'','#f5c8a9')
   const mark=(x,y,col=rust)=>dot(X(x),Y(y),4,col)
   return {X,Y,curve,shade,mark}
  }
  function panel(side,title,x0,x1,y0,y1,xt,yt){
   const l=side===1?338:49,r=side===0?259:550
   const a=chart(l,r,153,33,x0,x1,y0,y1),{X,Y}=a
   label((l+r)/2,19,title,ink,15)
   for(const y of yt){
    line(l,Y(y),r,Y(y),y===0?soft:grid,1)
    label(l-6,Y(y)+4,y,ink,12,'end')
   }
   line(l,33,l,153,soft,1);line(l,153,r,153,soft,1)
   for(const x of xt)label(X(x),171,x,ink,12)
   return a
  }
  return {line,path,dot,label,chart,panel,svg:()=>'<svg aria-hidden="true" viewBox="0 0 '+w+' '+h+'">'+s+'</svg>'}
 }
 function draw(i,v){
  const {line,dot,path,label,panel,svg}=pen(580,180),z=model(i,v)
  let a,b,out
  switch(i){
   case 1:
    a=panel(0,'第 p 模式 · 沿链位置 u',0,1,-1,1,[0,.5,1],[-1,0,1])
    a.curve(x=>cos(PI*x*v))
    b=panel(1,'累计占比 · 模式数',0,13,0,1,[1,4,8,12],[0,.5,1])
    for(let n=1;n<=12;n++)line(b.X(n),153,b.X(n),b.Y(model(1,n)),n===v?rust:teal,10)
    out='前 '+v+' 个模式占平均平方尺寸的 '+fmt(100*z,2)+'%'
    break
   case 2:
    a=panel(0,'密度 · 平方尺寸 t',0,4,0,1.4,[0,1,2,3,4],[0,.7,1.4])
    b=panel(1,'密度 · 长度 q',0,2,0,2.4,[0,.5,1,1.5,2],[0,1.2,2.4])
    a.curve(density);b.curve(x=>2*x*density(x*x))
    a.mark(v*v,z[0]);b.mark(v,z[1])
    out='t = '+fmt(v*v,4)+'　·　两密度 '+fmt(z[0],4)+' 与 '+fmt(z[1],4)+'　·　比值 2q = '+fmt(2*v)
    break
   case 3:
    a=panel(2,'密度与平方根 · 位置 x',0,1,0,2.1,[0,.25,.5,.75,1],[0,1,2])
    a.curve(x=>(1+.5*cos(2*PI*v*x))**2/1.125)
    a.curve(x=>(1+.5*cos(2*PI*v*x))/sqrt(1.125),rust,'5 4')
    out='平方根梯度的平方积分 = '+fmt(z)+'　·　相对单周期为 '+v*v+' 倍'
    break
   case 4:
    a=panel(0,'外场 U / A · x / Rɡ',-1,1,-1,1,[-1,0,1],[-1,0,1])
    a.curve(x=>cos(x*v))
    b=panel(1,'响应比 · kRɡ',0,8,0,1,[0,2,4,6,8],[0,.5,1])
    b.curve(x=>debye(x*x));b.mark(v,z)
    out='自由能降低量 / 长波极限 = '+fmt(z)
    break
   case 5:
    a=panel(0,'左格新占比 · 猜测 p',0,1,0,1,[0,.5,1],[0,.5,1])
    a.curve(x=>x,soft,'4 4');a.curve(x=>2/(2+exp(v*(2*x-1))));a.mark(z,z)
    label(431,24,'自洽占比')
    for(const [x,p,t] of [[380,z,'左格'],[485,1-z,'右格']]){
     line(x,131,x,131-120*p,teal,30);label(x,162,t+' '+fmt(p))
    }
    out='解 p = '+fmt(z,4)+'　·　左格减右格的场强 = '+fmt(v*(2*z-1))
    break
   case 6:
    a=panel(2,'累计贡献比例 · 间隔上限 u / N',0,1,0,1,[0,.25,.5,.75,1],[0,.5,1])
    a.curve(x=>model(6,x));a.mark(v,z)
    line(a.X(v),153,a.X(v),a.Y(z),rust,1.7,'5 4')
    out='这些间隔贡献 '+fmt(100*z,1)+'%　·　对应 z 的系数 '+fmt(4*z/3)
    break
   case 7:
    a=panel(2,'有效排斥 u · ln s',0,20,0,.7,[0,5,10,15,20],[0,.35,.7])
    a.curve(()=>PI**2/32,rust,'5 4');a.curve(z);a.mark(0,v)
    out='ln s = 20 时 u = '+fmt(z(20),4)+'　·　固定点 '+fmt(PI**2/32,4)
    break
   case 8:
    a=panel(2,'尺寸指数 ν · ε',0,1,.49,.6,[0,.25,.5,.75,1],[.5,.55,.6])
    a.curve(x=>.5+x/16,rust,'5 4');a.curve(x=>model(8,x))
    a.mark(v,z,teal);a.mark(1,.587597,ink)
    out='一阶 '+fmt(.5+v/16,5)+'　·　二阶 '+fmt(z,5)+'　·　三维数值参考 0.5876'
    break
   case 9:
    a=panel(0,'两核之差 · 位置 x',-6,6,-.15,.3,[-6,-3,0,3,6],[-.15,0,.3])
    a.curve(x=>(exp(-x*x/2)-exp(-x*x/(2*v*v))/v)/sqrt(2*PI))
    b=panel(1,'核的变换 · k',0,3,0,1,[0,1,2,3],[0,.5,1])
    b.curve(x=>exp(-x*x/2)-exp(-x*x*v*v/2))
    b.curve(x=>z*x*x,rust,'4 4',0,min(3,1/sqrt(z)))
    out='零波数值 0　·　低波数 k² 的系数 '+fmt(z)
    break
   case 10:{
    const X=x=>94+52*x
    label(142,21,'沿链区间 · 被测长度 2')
    line(42,61,250,61,grid);line(42,110,250,110,grid)
    line(X(0),61,X(2),61,teal,7);line(X(v),110,X(v+1),110,ink,7)
    if(z>0)for(const y of [61,110])line(X(max(0,v)),y,X(min(2,v+1)),y,rust,7)
    for(const x of [-1,0,1,2,3])label(X(x),149,x)
    b=panel(1,'重叠平方 · 起点',-1,2,0,1,[-1,0,1,2],[0,.5,1])
    b.curve(x=>model(10,x)**2);b.mark(v,z*z)
    out='作用区间长 1　·　重叠 '+fmt(z)+'　·　重叠平方 '+fmt(z*z)
    break
   }
   case 11:
    a=panel(2,'修正系数 · L / N',0,2,-5,3,[0,.5,1,1.5,2],[-5,-3,0,3])
    a.curve(x=>4*x/3,rust,'5 4');a.curve(()=>-5,ink,'3 5');a.curve(x=>model(11,x));a.mark(v,z)
    out='接触 '+fmt(4*v/3)+'　·　梯度 −5　·　合计 '+fmt(z)
    break
   case 12:
    a=panel(2,'重叠长度及其平方 · 作用区间起点 x / s',-2,1,0,1,[-2,-1,0,1],[0,.5,1])
    a.shade(x=>overlap(x,v)**2,-v,1);a.curve(x=>overlap(x,v));a.curve(x=>overlap(x,v)**2,rust,'4 4')
    out='重叠平方的面积 J / s³ = '+fmt(z,4)
    break
   case 13:{
    label(143,20,'密度扰动 · 以 t 为单位')
    const y=108,scale=10,p=1/(2-v)
    line(24,y,260,y,soft,1)
    for(const [j,k] of [1,p-1,-p].entries()){
     const x=63+j*83
     line(x,y,x,y-k*scale,j?teal:rust,19);label(x,41,fmt(k,2));label(x,171,['测试 A','背景 A','背景 B'][j])
    }
    b=panel(1,'长波核 ρNG · χN',0,1.8,-8,1,[0,.6,1.2,1.8],[-8,-4,0,1])
    b.curve(mix);b.mark(v,z)
    out='三项之和为 0　·　长波核 ρNG = '+fmt(z)
    break
   }
   case 14:
    a=panel(0,'λ / (b√N) · χN',0,2,0,3,[0,1,2],[0,1,2,3])
    a.curve(x=>model(14,x)[0],teal,'',0,1.98);a.mark(v,z[0])
    b=panel(1,'均方距变化 % · χN',0,2,-.6,0,[0,1,2],[-.6,-.3,0])
    b.curve(x=>-2*C*x/3,rust,'4 3');b.curve(blend);b.mark(v,z[1])
    out='相对集体长度 '+fmt(z[0])+'　·　均方距变动 '+fmt(z[1])+'%'
    break
   case 15:
    a=panel(0,'互不套连概率 · r / Rɡ',0,2,0,1,[0,1,2],[0,.5,1])
    a.curve(x=>1-.8*exp(-x*x*x))
    b=panel(1,'局部指数 · log₂ x',0,6,.32,.45,[0,2,4,6],[.33,.39,.45])
    b.curve(x=>nu(2**x));b.curve(()=>1/3,rust,'4 4');b.mark(Math.log2(v),z)
    out='长环分支的局部斜率 '+fmt(z,4)+'　·　渐近值 1/3'
    break
   case 16:
    label(146,20,'等密度单球 · 半径比')
    dot(73,90,26,soft);dot(196,90,26*Math.cbrt(v/1000),teal)
    label(73,163,'N = 1000');label(196,163,'N = '+v)
    b=panel(1,'ln φ₁ᶜᵒ · N / 1000',1,8,-30,0,[1,4,8],[-30,-15,0])
    b.curve(x=>model(16,x*1000));b.mark(v/1000,z)
    out='半径比 '+fmt(Math.cbrt(v/1000))+'　·　估计溶解度 '+exp(z).toExponential(2)
    break
   case 17:{
    const m=Array.from({length:8},(_,k)=>z(k+1))
    const low=Math.floor(min(-1,...m)),high=Math.ceil(max(1,...m))
    a=panel(2,'相对代价 / kBT · 球数 m',1,8,low,high,[1,2,3,4,5,6,7,8],[low,0,high])
    path(m.map((p,k)=>[a.X(k+1),a.Y(p)]),soft,1.3,'3 4')
    m.forEach((p,k)=>a.mark(k+1,p,k===1?rust:teal))
    out='第一步增量 '+fmt(z(2))+' kBT　·　近似阈值 ln S = '+fmt(12*(1-c))
    break
   }
   case 18:
    a=panel(0,'βU · r / Rɡ',0,2,-7,0,[0,1,2],[-7,-3.5,0])
    path([[49,a.Y(-c*v)],[a.X(1),a.Y(-c*v)],[a.X(1),33],[259,33]])
    b=panel(1,'βΠ / ρ* · ρₚ / ρ*',0,2,0,.55,[0,1,2],[0,.25,.5])
    b.curve(x=>x-x*x/2,teal,'',0,1);b.curve(x=>x-x*x/2,rust,'4 3',1,2);b.mark(1,.5)
    out='阱深 '+fmt(c*v)+' kBT　·　斜率为零时 ρ* Rɡ³ = '+fmt(z,5)
    break
   case 19:{
    label(142,20,'接触区间 · 归一化步数')
    const X=x=>32+218*x
    for(const [y,l,r,col] of [[63,.2,.65,teal],[108,v,v+.25,rust]]){
     line(32,y,250,y,soft,1)
     line(X(l),y,X(r),y,col,5)
     dot(X(l),y,5,ink);dot(X(r),y,5,ink)
    }
    for(const x of [0,.5,1])label(X(x),149,x)
    b=panel(1,'联合 / 独立 · 第二段起点',0,.75,0,3.5,[0,.25,.5,.75],[0,1,2,3])
    b.curve(x=>model(19,x));b.mark(v,z)
    out='共用长度 '+fmt(overlap(v-.2,.25,.45))+'　·　联合密度为独立估计的 '+fmt(z)+' 倍'
    break
   }
   case 20:{
    for(const [j,l,r] of [[0,0,3],[1,1,2],[2,0,2],[3,1,3]]){
     const y=[32,62,114,144][j]
     if(!(j%2))label(48,y+18,j?'交叉':'嵌套')
     for(let t=0;t<4;t++)dot(97+49*t,y,3,soft)
     line(97+l*49,y,97+r*49,y,j%2?rust:teal,4)
     for(const t of [l,r])dot(97+t*49,y,5,ink)
    }
    b=panel(1,'二阶系数 · 网格数',0,400,-2.082,-2.074,[0,100,200,300,400],[-2.082,-2.078,-2.074])
    b.curve(()=>-2.075,rust,'5 4')
    path([10,20,30,40,60,80,100,150,200,300,400].map(n=>[b.X(n),b.Y(secondOrder(n).total)]))
    b.mark(v,z.total)
    out='嵌套 '+fmt(z.nested,5)+'　·　交叉 '+fmt(z.crossed,5)+'　·　系数 '+fmt(z.total,6)
    break
   }
  }
  return svg()+'<output aria-live="polite">'+out+'</output>'
 }
 return {controls,model,draw,pen,density,overlap}
})()
if(typeof module!=='undefined')module.exports=advanced
