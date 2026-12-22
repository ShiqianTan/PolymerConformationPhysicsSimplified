// Both the initial static figure and the interactive version call the same SVG functions.
// Accumulate a reproducible ensemble once. Each trial has independent isotropic steps.
let ensemble
function rms(n){
 if(!ensemble){
  const random=rng(7331)
  ensemble=new Float64Array(401)
  for(let trial=0;trial<2000;trial++){
   let x=0,y=0,z=0
   for(let j=1;j<=400;j++){
    const h=2*random()-1,a=tau*random(),l=sqrt(1-h*h)
    x+=l*cos(a);y+=l*sin(a);z+=h
    ensemble[j]+=x*x+y*y+z*z
   }
  }
 }
 return sqrt(ensemble[n]/2000)
}
const controls=[
 null,['步数 N',10,400,10,100],['弯曲程度 · 圆周占比 (%)',10,100,1,76],['距离 R / Rₑₑ',0,2.4,.01,.82],['链长 L / ℓₚ',.1,7,.1,2],
 ['波矢 kRɡ',0,12,.1,3],['拉力 fb / kBT',0,8,.1,2],['间距 D / b',5,24,1,14],['排除体积 v / b³',.2,2,.05,1],['链长倍数',1,100,1,16],
 ['拉力 fR₀ / kBT',3,6,.1,4],['浓度 c / c*',1,16,.5,4],['间隔 s',10,1000,10,100],['弧长比例 s / N',.02,.98,.01,.3],['每条链的格数 N',1,400,1,100],['过饱和度 S',2,6,.1,3],['自由能差 d',-5,5,.1,0],['前进方向夹角 θ / °',15,165,5,60]]
function rng(seed){return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)}
const teal='#007871',rust='#c44e26',ink='#183854',grey='#607782',pale='#bdd4cf'
const {exp,log,sqrt,cos,sin,PI,abs,pow}=Math,tau=2*PI
function draw(id,v,alt=0){
 let s='',stat='',rand=rng(1058+alt*67)
 const n=(a,d=2)=>Number(a).toFixed(d),pt=(x,y)=>n(x)+','+n(y)
 const path=(a,c=teal,w=2.6,d='')=>s+='<path d="'+a+'" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+d+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
 const line=(x,y,X,Y,c=grey,w=1,d='')=>path('M'+pt(x,y)+'L'+pt(X,Y),c,w,d)
 const dot=(x,y,r=4,c=rust,f='#fff',w=1.5)=>s+='<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+n(r)+'" fill="'+c+'" stroke="'+f+'" stroke-width="'+w+'"/>'
 const label=(x,y,t,c=ink,a='middle',z=16)=>s+='<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="'+a+'" font-size="'+z+'">'+t+'</text>'
 const series=(count,fn)=>Array.from({length:count+1},(_,i)=>fn(i/count,i))
 const curve=(fn,c,w,d,N=180)=>path('M'+series(N,(t,i)=>pt(...fn(t,i))).join('L'),c,w,d)
 const mark=(x,y)=>{line(x,164,x,y,rust,1.2,'4 4');dot(x,y,5)}
 function plot(xmax,ymax,xt,yt,yname,xname,min=0){
  const X=x=>52+480*(x-min)/(xmax-min),Y=y=>164-128*(y-yt[0])/(ymax-yt[0])
  yt.forEach(y=>{line(52,Y(y),532,Y(y),'#dbe6e2');label(42,Y(y)+5,y,grey,'end',13)})
  line(52,30,52,164);line(52,164,532,164)
  xt.forEach(x=>{line(X(x),164,X(x),169);label(X(x),184,x,grey,'middle',13)})
  label(48,18,yname,ink,'start',16);label(532,18,xname+' →',ink,'end',16)
  return {X,Y,F:(fn,c,w,d)=>curve(t=>{let x=min+t*(xmax-min);return [X(x),Math.max(-400,Y(fn(x)))]},c,w,d,id===14?1500:180),M:(x,y)=>mark(X(x),Y(y))}
 }
 function blob(x,y,r,i){
  dot(x,y,r,'#85c7b81a','#80bdb4',1.3)
  let a=rand()*tau
  curve(t=>[x+r*(2*t-1+.26*sin(t*4*tau+a)*sin(PI*t)),y+r*.67*sin(t*2*tau+a)*sin(PI*t)],teal,1.8,'',55)
 }
 if(id===1 || id===0){
  let N=id?v:180,x=0,y=0,z=0,P=[[0,0]]
  for(let i=0;i<N;i++){
   let a=rand()*tau,h=2*rand()-1,l=sqrt(1-h*h)
   x+=l*cos(a);y+=l*sin(a);z+=h;P.push([x,y])
  }
  let range=j=>{let a=P.map(p=>p[j]),m=Math.min(...a),M=Math.max(...a);return [(M+m)/2,M-m]}
  let [cx,w]=range(0),[cy,h]=range(1),k=Math.min(345/w,150/h)
  P=P.map(([x,y])=>[310+k*(x-cx),95+k*(y-cy)])
  path('M'+P.map(p=>pt(...p)).join('L'),teal,id?2:2.5)
  const [a,b]=P[0],[c,d]=P[N];line(a,b,c,d,rust,2,'5 4')
  dot(a,b,5,ink);dot(c,d,5);label(75,85,'● 起点',ink);label(75,112,'● 终点',rust)
  stat='这一次 R = '+n(Math.hypot(x,y,z))+' b　·　2,000 条链的均方根 '+n(rms(N))+' b　·　理论值 '+n(sqrt(N))+' b'
 }else if(id===2){
  let a=t=>PI+tau*v/100*(t-.5),r=10.2/(2*sin(PI*v/1600)),p=t=>[280+r*(cos(a(t))+.5+.5*cos(PI*v/100)),95+r*sin(a(t))],P=series(16,p),x=P.reduce((s,p)=>s+p[0]/17,0),y=95
  let g=sqrt(P.reduce((s,[u,w])=>s+((u-x)**2+(w-y)**2)/17,0))
  dot(x,y,g,'#00787109',pale)
  P.forEach(([u,w])=>{line(x,y,u,w,pale);dot(u,w,3,teal)})
  path('M'+P.map(p=>pt(...p)).join('L'),teal,2)
  dot(x,y,5,ink);line(...P[0],...P[16],rust,2,'3 3')
  label(88,91,'● 质心');label(88,115,'○ 回转半径',teal);label(448,102,'末端距',rust)
  let step=2*r*sin(PI*v/1600)
  stat='以每步为单位　R = '+n(2*r*sin(PI*v/100)/step)+' b　·　Rɡ = '+n(g/step)+' b'
 }else if(id===3){
  let {F,M}=plot(2.4,1,[0,.4,.8,1.2,1.6,2,2.4],[0,.5,1],'相对峰高','R / Rₑₑ')
  let p=x=>exp(-1.5*x*x),q=x=>1.5*x*x*Math.E*p(x)
  F(p);F(q,rust);M(v,q(v));label(382,61,'小盒子',teal);label(465,61,'薄球壳',rust)
  stat='小盒子 '+n(p(v)*100,1)+'%　·　球壳 '+n(q(v)*100,1)+'%　（各自峰值的百分比）'
 }else if(id===4){
  let {F,M,X,Y}=plot(7,1,[0,1,2,3,4,5,6,7],[0,.5,1],'切向相关','s / ℓₚ')
  F(x=>exp(-x));M(v,exp(-v));line(X(1),164,X(1),Y(exp(-1)),grey,1,'3 3');label(152,100,'1/e',grey)
  stat='弧长 '+n(v*50,0)+' nm　·　两端切向相关 '+n(exp(-v),3)+'　·　Rₑₑ / L = '+n(sqrt(2*(v-1+exp(-v)))/v,3)
 }else if(id===5){
  let f=x=>x<.001?1:2*(Math.expm1(-x*x)+x*x)/x**4,h=x=>f(x)*(alt%2?x*x:1)
  let {F,M}=plot(12,alt%2?2:1,[0,2,4,6,8,10,12],alt%2?[0,1,2]:[0,.5,1],alt%2?'(kRɡ)² P(k)':'P(k)','kRɡ')
  F(h);M(v,h(v));stat='P(k) = '+n(f(v),3)+'　·　(kRɡ)² P(k) = '+n(v*v*f(v),3)
 }else if(id===6){
  let {F,M,X,Y}=plot(8,1,[0,2,4,6,8],[0,.5,1],'伸长比例','fb / (kBT)')
  let h=x=>x===0?0:1/Math.tanh(x)-1/x
  line(X(0),Y(0),X(3),Y(1),rust,2,'5 4');F(h);M(v,h(v))
  stat='自由连接链 '+n(h(v)*100,1)+'%　·　线性外推 '+n(v/3*100,1)+'%'
 }else if(id===7){
  let r=v*2.8
  for(let y of [94-r,94+r])line(42,y,507,y,ink,3)
  let m=Math.floor(465/(2*r))
  for(let i=0;i<m;i++)blob(275+(2*i-m+1)*r,94,r,i)
  line(523,94-r,523,94+r,rust,1.6);label(539,99,'D',rust)
  const cost=PI**2*10000/(6*v*v)
  stat='每团约 '+v*v+' 步　·　ΔF ≈ '+n(cost,1)+' kBT　·　推力 ≈ '+n(2*cost/v)+' kBT / b'
 }else if(id===8){
  let {F,M}=plot(110,14,[30,50,70,90,110],[0,7,14],'F / (kBT)','R / b',30)
  let a=x=>x*x/1000,b=x=>v*1e6/x**3,f=x=>a(x)+b(x),x=(1.5e9*v)**.2
  F(a,grey,1.6,'5 4');F(b,rust,1.6,'5 4');F(f);M(x,f(x));label(238,52,'接触',rust);label(374,52,'拉伸',grey);label(306,52,'总和',teal)
  stat='本图的最低点　R / b = '+n(x,1)+'　·　理想链参照 √N = 31.6'
 }else if(id===9){
  let {F,X,Y}=plot(100,16,[1,20,40,60,80,100],[0,4,8,12,16],'尺寸倍数','链长倍数',1)
  let val=[.6,.5,1/3].map((p,i)=>{let c=[teal,ink,rust][i];F(x=>x**p,c);dot(X(v),Y(v**p),4.5,c);return n(v**p)})
  label(101,49,'好溶剂',teal);label(186,49,'Θ',ink);label(264,49,'差溶剂',rust);stat='好溶剂（Flory） '+val[0]+'　·　Θ '+val[1]+'　·　差溶剂 '+val[2]
 }else if(id===10){
  let m=Math.round(v**(5/3)),r=60/v,l=m*r
  for(let i=0;i<m;i++)blob(280-l+(i*2+1)*r,94,r,i)
  for(let a of [-1,1]){
   let x=280+a*(l+42)
   line(x-a*42,94,x,94,rust,2);path('M'+pt(x-a*8,89)+'L'+pt(x,94)+'L'+pt(x-a*8,99),rust,2)
  }
  label(280,39,'团块数 ≈ '+m,ink);label(280,161,'每团直径 ≈ '+n(1/v)+' R₀',teal)
  stat='伸长 ≈ '+n(v**(2/3))+' R₀　·　团块数按最近整数绘制'
 }else if(id===11){
  for(let i=0;i<Math.round(3*v);i++){
   let x=62+rand()*267,y=62+rand()*67
   dot(x,y,52,'#0078710c','#00787135',1)
   curve(t=>[x+32*sin(t*12+i)+8*cos(23*t),y+32*cos(t*9+i)+7*sin(25*t+i)],i?'#00787159':rust,1.1)
  }
  let r=60*v**(-.75)
  path('M'+pt(464-r,92-r)+'h'+2*r+'v'+2*r+'h-'+2*r+'Z',rust,1.8,'4 4')
  label(464,176,'ξ',rust)
  stat='ξ / R₀ ≈ '+n(v**(-.75))+'　·　R / R₀ ≈ '+n(v**(-.125))
 }else if(id===12){
  let {F,M,X,Y}=plot(3,1.05,[1,2,3],[0,.5,1],'B(s) / (s bR²)','log₁₀ s',1)
  line(X(1),Y(1),X(3),Y(1),rust,1.7,'5 4');F(x=>1-10**(-x/2));M(Math.log10(v),1-1/sqrt(v))
  stat='距离平台还差 '+n(100/sqrt(v),1)+'%　·　s = '+v+' 步'
 }else if(id===13){
  let p=t=>[280+74*sin(t*tau),95-74*cos(t*tau)]
  curve(p,teal,4);curve(t=>p(t*v),rust,4);line(...p(0),...p(v),ink,1.5,'4 4')
  dot(...p(0),5,ink);dot(...p(v),5,ink)
  label(91,99,'N − s 步',teal);label(465,99,'s 步',rust)
  stat='⟨r²⟩ / (Nb²) = '+n(v*(1-v),4)+'　·　两段交换，结果不变'
 }else if(id===14){
  let {F,M}=plot(1,3,[0,.2,.4,.6,.8,1],[0,1,2,3],'χ　局部失稳边界','聚合物体积分数 φ')
  let f=x=>.5*(1/(v*Math.max(x,1e-8))+1/Math.max(1e-8,1-x)),x=1/(sqrt(v)+1)
  F(f);M(x,f(x));stat='临界点　φc = '+n(x,3)+'　·　χc = '+n(f(x),3)
 }else if(id===15){
  let m=(4/log(v))**3,g=x=>6*x**(2/3)-x*log(v),top=Math.ceil(g(m)*1.18),max=Math.ceil(m*3)
  let {F,M}=plot(max,top,[0,Math.floor(m),Math.floor(2*m),max],[0,top/2,top],'ΔG / (kBT)','链数 m')
  F(g);M(m,g(m));stat='临界链数 ≈ '+n(m,1)+'　·　势垒 ≈ '+n(g(m),1)+' kBT'
 }else if(id===17){
  const q=cos(v*PI/180),{X,Y}=plot(10,1,[0,2,4,6,8,10],[-1,-.5,0,.5,1],'平均方向点积','间隔 s',0)
  for(let j=0;j<=10;j++){
   const t=q**j,c=t<0?rust:teal
   line(X(j),Y(0),X(j),Y(t),c,3);dot(X(j),Y(t),4,c)
  }
  const ratio=(1+q)/(1-q)-2*q*(1-q**60)/(60*(1-q)**2)
  stat='q = '+n(q,3)+'　·　C₆₀ = '+n(ratio,3)+'　·　C∞ = '+n((1+q)/(1-q),3)
 }else if(id===16){
  let p=1/(1+exp(v)),r=sqrt(4+32*p)
  let {X,Y}=plot(8,1,[0,2,4,6,8],[0,.5,1],'概率','Rɡ / nm')
  for(let [x,y] of [[2,1-p],[6,p]])s+='<rect x="'+(X(x)-16)+'" y="'+Y(y)+'" width="32" height="'+(164-Y(y))+'" fill="'+teal+'"/>'
  line(X(r),36,X(r),164,rust,2,'5 3');stat='松散态 '+n(100*p,1)+'%　·　均方根半径 '+n(r)+' nm'
 }
 return '<svg viewBox="0 0 560 196" aria-hidden="true"><defs><clipPath id="cut'+id+'"><rect x="0" y="30" width="560" height="135"/></clipPath></defs>'+s.replace(/<path d="M[^>]+>/g,a=>[8,14].includes(id)?a.replace('<path ','<path clip-path="url(#cut'+id+')" '):a)+'</svg><output>'+stat+'</output>'
}
module.exports={draw,controls}
