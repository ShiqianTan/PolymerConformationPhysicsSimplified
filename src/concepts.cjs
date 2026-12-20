// Compact, original reference illustrations. Positions are in a fixed planar example.
// Captions state the quantity plotted, or what can and cannot be inferred from the sketch.
const {pen}=require('./advanced.js')
const {sqrt,exp,cos,sin,PI,log,max}=Math
const sea='#00776c',fire='#bb4a22',ink='#173f55',soft='#99bdb9'
const captions=[
 '平面例子，青线沿链走，橙线连两端',
 '橙点是质心，虚线连接质心和各节点',
 '同为 12 步，仅示连接方式，不比较平均尺寸',
 '三维蠕虫链的平均切向相关',
 '控制变量为 L / ℓₚ，纵轴除以 L²',
 '三维密度的径向截线，按中心值归一',
 '径向密度的峰，长度以单轴 σ 为单位',
 '中间尺度的 1/r 规律，靠近起点失效',
 '沿波矢投影，横轴是典型相位差',
 '连续高斯链的归一化散射强度',
 '弱力线性响应，仅画小力区',
 '自由连接链趋近全伸长',
 '拉伸团块沿力排列，团内仍有起伏',
 '狭缝截面示意，两板间距为 D',
 '上为硬链偏转，下为柔性链团块',
 '双对数斜率示意，截距为比较而对齐',
 '团内近似理想，团间有效排斥',
 '球形截面，R 为几何半径，外圈为界面',
 '从稀到重叠，圆表示线团范围，并非硬球',
 '小波数插值，长波排斥受屏蔽',
 '两环质心距增大时的示例有效势',
 '等格溶液的无量纲自由能示例',
 '长链溶液临界体积分数降低',
 '对称双井示意，圆点共存，短线失稳',
 '连续液滴模型，峰顶对应临界团簇',
 '一维高斯，阴影为全轴积分的一部分',
 '同一权重乘余弦，正负面积抵消',
 '单位面积窄峰逼近 δ，峰高随宽度变',
 '相同端点，虚线试探曲线代价更高',
 '相同端点的几条路径，线条未编码权重'
]
// Each edge is a unit bond in the drawing. The same coordinates drive both measurements.
function conformation(index){
 const steps=[
  [[0,-1],[1,0],[0,-1],[1,0],[1,0],[0,1],[1,0],[0,-1],[1,0],[1,0],[0,1],[0,1]],
  [[0,-1],[1,0],[1,0],[1,0],[0,-1],[1,0],[1,0],[0,1],[1,0],[1,0],[1,0],[0,1]],
  [[0,-1],[1,0],[0,-1],[-1,0],[0,-1],[1,0],[1,0],[1,0],[0,1],[0,1],[-1,0],[0,1]]
 ][index]
 const points=[[0,0]]
 for(const [dx,dy] of steps){
  const [x,y]=points.at(-1)
  points.push([x+dx,y+dy])
 }
 const mean=[0,1].map(k=>points.reduce((s,p)=>s+p[k],0)/points.length)
 const R=Math.hypot(...points.at(-1))
 const rg=sqrt(points.reduce((s,[x,y])=>s+(x-mean[0])**2+(y-mean[1])**2,0)/points.length)
 const map=([x,y])=>[132+22*(x-[3,4,1.5][index]),[80,80,91][index]+22*y]
 return {points:points.map(map),mean:map(mean),R,rg}
}
function sample(i,j){
 const {dot,line,label,path,svg}=pen(264,128)
 const {points,mean,R,rg}=conformation(j)
 if(i===2)for(const p of points)line(...mean,...p,fire,1.3,'3 3')
 path(points,sea,2.8)
 for(const p of points)dot(...p,3.4,ink)
 if(i===1){
  line(...points[0],...points.at(-1),fire,2.4,'5 3')
  for(const p of [points[0],points.at(-1)])dot(...p,4.3,fire)
  label(132,16,'L = 12b',sea)
 }else{
  dot(...mean,4.8,fire)
  label(132,16,'13 个等质量节点',ink)
 }
 label(132,119,'R ≈ '+Number(R.toFixed(2))+' b     ·     Rɡ ≈ '+rg.toFixed(2)+' b',fire)
 return svg()
}


module.exports=function concept(i){
 if(i<=2){
  const states=[0,1,2].map(j=>'<div class="snapshot"'+(j?' hidden':'')+'>'+sample(i,j)+'</div>').join('')
  return '<div class="concept shared"><div aria-live="polite">'+states+'</div><div>'+captions[i-1]+'</div><button type="button" class="screen swap">两图同步换构象 · 1/3</button></div>'
 }
 const {dot,line,label,path,svg,chart}=pen(264,128)
 const text=(x,y,t,col=ink,size=14)=>label(x,y,t,col,size)
 const chain=(pts,beads=true,col=sea)=>{
  path(pts,col,2.8)
  if(beads)for(const p of pts)dot(...p,3.6,ink)
 }
 const ring=(x,y,r,col=soft,dashed=true)=>{
  path(Array.from({length:65},(_,j)=>[x+r*cos(j*PI/32),y+r*sin(j*PI/32)]),col,1.7,dashed?'3 3':'')
 }
 const graph=(name,axis,x0,x1,y0,y1)=>{
  const a=chart(28,246,98,27,x0,x1,y0,y1)
  line(28,25,28,98,soft,1.5);line(28,98,247,98,soft,1.5)
  label(27,17,name,ink,14,'start')
  if(y1===1){text(14,31,'1');text(14,101,'0')}
  text(139,119,axis);text(28,119,x0);text(244,119,x1)
  return a
 }
 let a
 switch(i){
  case 3:
   for(let j=0;j<3;j++){
    const pts=[[65,64]]
    for(const k of [-.25,.24,-.12,.18]){
     const t=j*2*PI/3-PI/2+k
     pts.push([pts.at(-1)[0]+14*cos(t),pts.at(-1)[1]+14*sin(t)])
    }
    chain(pts)
   }
   dot(65,64,5,fire);text(65,116,'3 × 4 步')
   chain(Array.from({length:13},(_,j)=>[197+7*cos(j*PI/6)/sin(PI/12),55+7*sin(j*PI/6)/sin(PI/12)]))
   text(197,116,'12 步闭合')
   break
  case 4:
   a=graph('⟨t(0)·t(s)⟩','s / ℓₚ',0,4,0,1)
   a.curve(x=>exp(-x));a.mark(1,exp(-1));text(112,65,'1/e',fire)
   break
  case 5:
   a=graph('⟨R²⟩ / L²','L / ℓₚ',0,12,0,1)
   a.curve(x=>x===0?1:2*(x+Math.expm1(-x))/x**2)
   text(63,37,'棒状');text(191,67,'线团')
   break
  case 6:
   a=graph('p(R) / p(0)','R / σ',0,4,0,1)
   a.curve(x=>exp(-x*x/2));a.mark(0,1);text(142,44,'原点最大',fire)
   break
  case 7:
   a=graph('σ P(R)','R / σ',0,4,0,.65)
   a.curve(x=>sqrt(2/PI)*x*x*exp(-x*x/2))
   a.mark(sqrt(2),2*sqrt(2/PI)/Math.E);text(153,37,'√2',fire)
   break
  case 8:
   a=graph('c₁(r) / c₁(r₀)','r / r₀',1,8,0,1)
   a.curve(x=>1/x);text(165,47,'b ≪ r₀ ≪ Rₑₑ')
   break
  case 9:
   a=graph('⟨cos(kx)⟩','kσ',0,4,0,1);a.curve(x=>exp(-x*x/2))
   a.mark(3,exp(-4.5));text(184,70,'约 1.1%',fire)
   break
  case 10:
   a=graph('P(k)','x',0,10,0,1);a.curve(x=>x?2*(Math.expm1(-x)+x)/x**2:1)
   a.curve(x=>1-x/3,fire,'4 3',0,2)
   text(172,42,'初始斜率 −1/3',fire)
   break
  case 11:
   a=graph('X / R₀','fR₀ / kBT',0,.15,0,.05);a.curve(x=>x/3)
   text(90,54,'斜率 1/3')
   break
  case 12:
   a=graph('X / L','fb / kBT',0,10,0,1);a.curve(x=>x?1/Math.tanh(x)-1/x:0)
   a.curve(()=>1,fire,'4 3');text(75,47,'上限 1',fire)
   break
  case 13:case 15:case 17:{
   if(i===15){
    for(const y of [12,48,60,112])line(18,y,246,y,ink,1.7)
    path(Array.from({length:101},(_,j)=>[18+2.28*j,30+13*cos(j*.07)]))
   }
   const spacing=i===17?50:46
   const centers=Array.from({length:5},(_,n)=>[38+n*spacing,i===15?86:i===17?[84,45,72,43,83][n]:70])
   for(const [j,[x,y]] of centers.entries()){
    ring(x,y,22)
    const pts=[[-21,0],[-9,-12],[4,13],[-11,8],[8,-10],[21,0]].map(([a,b])=>[x+a,y+b*(j%2?-1:1)])
    path(pts,sea,2)
    if(j)line(centers[j-1][0]+21,centers[j-1][1],x-21,y,sea,2)
   }
   if(i===13){text(130,31,'← f       ξf       f →',fire);line(108,42,152,42,fire,1.7)}
   if(i===17)text(28,53,'ξT',fire)
   break
  }
  case 14:
   for(const y of [23,104])line(16,y,248,y,ink,3)
   chain([[22,57],[51,83],[76,41],[91,88],[128,48],[107,35],[106,68],[153,88],[184,38],[202,83]],false)
   line(219,25,219,102,fire,2);text(236,69,'D',fire)
   break
  case 16:
   a=graph('ln R + 常数','ln N',0,8,0,5)
   for(const [m,col] of [[.6,sea],[.5,ink],[1/3,fire]])a.curve(x=>m*x,col)
   for(const [x,m,col] of [[118,'3/5',sea],[170,'1/2',ink],[222,'1/3',fire]]){
    line(x-14,13,x-2,13,col,2.6)
    text(x+15,17,m,col,13)
   }
   break
  case 18:
   dot(119,63,54,'#c4dfdb');dot(119,63,46,'#78b6ab')
   ring(119,63,50,sea,false);line(119,63,169,63,fire,2);dot(119,63,3)
   text(144,56,'R');text(205,34,'界面');line(166,40,189,31,ink,1)
   break
  case 19:
   for(const x of [35,98,164,196,222])ring(x,55,26,sea)
   text(68,109,'c < c*');text(194,109,'c ≳ c*')
   break
  case 20:
   a=graph('Vₑff / v','k²Nb² / 12',0,6,0,1)
   a.curve(x=>(1+x)/(1+x+3));text(110,42,'vcN = 3')
   break
  case 21:
   a=graph('U / kBT','r / Rɡ',0,2,0,1.7)
   a.curve(x=>-log(1-.8*exp(-x*x*x)));text(177,43,'B = 0.8，α = 1')
   break
  case 22:
   a=graph('g','φ',0,1,-.26,.001)
   a.curve(x=>x===0||x===1?0:x*log(x)/4+(1-x)*log(1-x)+x*(1-x))
   text(168,20,'N = 4，χ = 1');text(14,31,'0')
   break
  case 23:
   a=graph('φc','N',1,100,0,.5);a.curve(x=>1/(1+sqrt(x)));a.mark(100,1/11)
   text(159,57,'N = 100 时约 0.091')
   break
  case 24:{
   a=graph('自由能示意','φ',0,1,-.15,1.3)
   const f=x=>(((x-.5)/.35)**2-1)**2
   a.curve(f);a.curve(()=>0,fire,'5 3',.15,.85)
   for(const sign of [-1,1]){
    const x=.5+sign*.35/sqrt(3)
    a.mark(.5+sign*.35,0)
    line(a.X(x),a.Y(f(x))-7,a.X(x),a.Y(f(x))+7,ink,3)
   }
   break
  }
  case 25:
   a=graph('ΔG / ΔG*','m / m*',0,3,0,1.25);a.curve(x=>3*x**(2/3)-2*x)
   a.mark(1,1);text(147,32,'峰顶',fire)
   break
  case 26:
   a=graph('exp(−x²)','x',-3,3,0,1)
   a.shade(x=>exp(-x*x),-1,1);a.curve(x=>exp(-x*x))
   break
  case 27:{
   a=graph('p(x) cos(kx) × σ','x / σ',-3,3,-.4,.4)
   const f=x=>exp(-x*x/2)*cos(4*x)/sqrt(2*PI)
   a.curve(()=>0,soft)
   for(const s of [-1,1])a.curve(x=>s*max(0,s*f(x)),s===1?sea:fire)
   text(215,18,'kσ = 4')
   break
  }
  case 28:
   a=graph('单位面积峰','x',-2,2,0,2.1)
   for(const w of [.6,.2])a.curve(x=>exp(-x*x/(2*w*w))/(w*sqrt(2*PI)),w===.6?sea:fire)
   break
  case 29:case 30:
   a=graph('投影 x / X','s / N',0,1,-.1,1.2)
   if(i===29){a.curve(x=>x);a.curve(x=>x+.5*sin(PI*x),fire,'4 3')}
   else for(const k of [1,2,3,4])a.curve(x=>x+.18*sin(k*PI*x)+.07*sin(2*k*PI*x),k%2?sea:fire)
   a.mark(0,0);a.mark(1,1)
 }
 return '<div class="concept" role="img" aria-label="'+captions[i-1]+'">'+svg()+'<div>'+captions[i-1]+'</div></div>'
}

module.exports.conformation=conformation
