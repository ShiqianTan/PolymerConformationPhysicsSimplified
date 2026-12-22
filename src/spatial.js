// Shared coordinates for the embedded reader, print plates and regression tests.
// Distances are measured before any camera transformation.
const polymer3D=(()=>{
 const {sin,cos,PI,sqrt,log,exp,abs,max,min}=Math
 const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,k)=>a.map(x=>x*k)
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),len=a=>Math.hypot(...a),unit=a=>mul(a,1/len(a))
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
 const dist=(a,b)=>len(sub(a,b)),origin=[0,0,0],list=(n,f)=>Array.from({length:n},(_,i)=>f(i))
 const mean=p=>mul(p.reduce(add,origin),1/p.length)
 const rg=(p,c=mean(p))=>sqrt(p.reduce((t,x)=>t+dist(x,c)**2,0)/p.length)
 const integrate=(steps,start=origin)=>{
  const p=[start]
  for(const d of steps)p.push(add(p.at(-1),d))
  return p
 }
 const color={sea:'#12867d',ink:'#18486a',fire:'#dc632d',gold:'#eead35',light:'#74bbc4',pink:'#a94b70',grey:'#66848e'}
 const {sea,ink,fire,gold,light,pink,grey}=color
 const fixed=(n,k=2)=>Number(n.toFixed(k)).toString()
 const b=n=>fixed(n)+' b'
 function sampler(seed){
  let state=seed>>>0
  const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0))/4294967296
  const normal=()=>sqrt(-2*log(1-rand()))*cos(2*PI*rand())
  const gaussian=()=>list(3,()=>normal()/sqrt(3))
  // cos(theta) has density proportional to exp(k cos(theta)), relative to a chosen axis.
  function direction(k=0,axis=[0,0,1],projection){
   const a=rand()*2*PI,r=rand(),u=projection??(k===0?2*r-1:1+log(r+(1-r)*exp(-2*k))/k)
   const transverse=sqrt(max(0,1-u*u)),x=transverse*cos(a),y=transverse*sin(a)
   if(!k&&axis[2]===1)return [x,y,u]
   const e=unit(cross(abs(axis[2])<.85?[0,0,1]:[0,1,0],axis))
   return add(mul(axis,u),add(mul(e,x),mul(cross(axis,e),y)))
  }
  return {rand,normal,gaussian,direction}
 }
 // Symmetric Jacobi rotations of the 3×3 gyration tensor. Eigenvalues are mean squares.
 function principal(p){
  const c=mean(p),d=p.map(x=>sub(x,c))
  const A=list(3,i=>list(3,j=>d.reduce((s,v)=>s+v[i]*v[j],0)/p.length))
  const E=list(3,i=>list(3,j=>Number(i===j)))
  for(let sweep=0;sweep<12;sweep++)for(const [i,j] of [[0,1],[0,2],[1,2]]){
   if(abs(A[i][j])<1e-13)continue
   const t=.5*Math.atan2(2*A[i][j],A[i][i]-A[j][j])
   const rotate=(u,v)=>[add(mul(u,cos(t)),mul(v,sin(t))),sub(mul(v,cos(t)),mul(u,sin(t)))]
   ;[A[i],A[j]]=rotate(A[i],A[j])
   for(const row of A)[row[i],row[j]]=[row[i]*cos(t)+row[j]*sin(t),row[j]*cos(t)-row[i]*sin(t)]
   ;[E[i],E[j]]=rotate(E[i],E[j])
  }
  return E.map((e,i)=>({e,value:max(0,A[i][i])})).sort((a,b)=>b.value-a.value)
 }
 function model(id,v,seed=0){
  const offset={center:932,shape:571,star:239,slit:107,memory:43,phase:67,wall:164,contacts:76}
  const {rand,normal,gaussian,direction}=sampler(1058+(offset[id]||0)+67*seed)
  const m={id,v,seed,labels:[],chains:[],rods:[],dots:[],guides:[],stats:[],unit:'b',radius:.105}
  const chain=(p,col=sea,r=m.radius)=>{
   m.chains.push(p)
   p.forEach((x,j)=>{
    const paint=typeof col==='function'?col(j):col
    if(j)m.rods.push([p[j-1],x,r,paint])
    m.dots.push([x,r*1.32,paint])
   })
   return p
  }
  const dotAt=(p,col=fire,r=m.radius*2)=>m.dots.push([p,r,col])
  const tag=(p,text,col=ink)=>m.labels.push([p,text,col])
  const guide=(a,b,col=grey,dash=true)=>m.guides.push([a,b,col,dash])
  const ends=p=>{
   dotAt(p[0],ink);dotAt(p.at(-1),fire);guide(p[0],p.at(-1),fire)
  }
  const axis=[1,0,0]
  const walk=(n,k=0)=>integrate(list(n,()=>direction(k,(id==='pull'||id==='shape')?axis:undefined)))
  const gauss=n=>integrate(list(n,gaussian))
  const bridge=(n,target=origin)=>{
   const p=gauss(n),offset=sub(target,p.at(-1))
   return p.map((x,i)=>add(x,mul(offset,i/n)))
  }
  const plane=(z,w,cx=0,cy=0)=>{
   for(let j=-3;j<=3;j++){
    const t=w*j/3
    guide([cx+t,cy-w,z],[cx+t,cy+w,z],light,false)
    guide([cx-w,cy+t,z],[cx+w,cy+t,z],light,false)
   }
  }
  const loop=(f,col=grey,n=60)=>{
   for(let j=0;j<n;j++)guide(f(2*PI*j/n),f(2*PI*(j+1)/n),col,false)
  }
  const principalRadius=(p)=>b(rg(p))
  const stats=(...rows)=>{m.stats=rows}
  const langevin=x=>x===0?0:1/Math.tanh(x)-1/x
  if(id==='walk'){
   const p=chain(walk(v))
   tag(p[0],'起点');tag(p[v],'末端',fire)
   ends(p)
   stats(['轮廓长 L',b(v)],['本次 R',dist(p[0],p[v]).toFixed(2)+' b'],['理论 √⟨R²⟩',b(sqrt(v))])
  }else if(id==='center'){
   const p=chain(walk(60)),c=mean(p)
   for(let j=0;j<=60;j+=5)guide(c,p[j],grey)
   tag(c,'质心',fire);tag(p[v],'第 '+v+' 点',ink)
   dotAt(c,fire,.23);dotAt(p[v],gold,.205);guide(c,p[v],fire,false)
   stats(['节点到质心',b(dist(p[v],c))],['本次 Rɡ',principalRadius(p)],['本次 R',b(len(p[60]))])
  }else if(id==='shape'){
   const p=chain(walk(64,v)),c=mean(p),axes=principal(p)
   m.axes=axes
   const sizes=axes.map(({value})=>sqrt(value))
   axes.forEach(({e,value},j)=>{
    const u=mul(e,sqrt(value)),col=[fire,ink,gold][j]
    tag(add(c,u),['长轴','中轴','短轴'][j],col)
    m.rods.push([sub(c,u),add(c,u),.065,col])
    for(const sign of [-1,1])dotAt(add(c,mul(u,sign)),col,.15)
   })
   dotAt(c,ink)
   const [x,y,z]=axes.map(a=>a.value)
   stats(['半轴 / b',sizes.map(t=>fixed(t,2)).join(' · ')],['本次 Rɡ',principalRadius(p)],['本次不对称度',fixed(((x-y)**2+(x-z)**2+(y-z)**2)/(2*(x+y+z)**2),3)])
  }else if(id==='star'){
   const arms=[2,3,4,5,6,10][v],p=[origin]
   for(let j=0;j<arms;j++) {
    const a=chain(walk(60/arms),[sea,ink,fire,light,pink,gold][j%6])
    p.push(...a.slice(1))
   }
   dotAt(origin,gold,.26);tag(origin,'分支点')
   stats(['臂数 f',arms],['每臂步数',60/arms],['本次 Rɡ',principalRadius(p)]);m.arms=arms;m.setting=arms
  }else if(id==='shell'){
   m.unit='σ'
   const p=list(800,()=>list(3,normal)),inside=x=>abs(len(x)-v)<=.15
   for(const x of p)dotAt(x,inside(x)?fire:light,inside(x)?.067:.03)
   for(const j of [0,1,2])for(const r of [v-.15,v+.15])loop(t=>{
    const x=[r*cos(t),r*sin(t)];x.splice(j,0,0);return x
   },grey)
   dotAt(origin,ink,.068)
   let prob=0
   for(let j=0;j<100;j++){const r=v-.15+.003*(j+.5);prob+=.003*sqrt(2/PI)*r*r*exp(-r*r/2)}
   stats(['壳内端点',p.filter(inside).length+' / 800'],['理论概率',fixed(100*prob,1)+'%'],['壳厚','0.30 σ'])
  }else if(id==='bridge'||id==='ring'){
   const ring=id==='ring',n=60,d=ring?0:6,p=chain(bridge(n,[d,0,0]),j=>j<=v?sea:fire)
   const mu=[d*v/n,0,0]
   dotAt(p[0],ink);dotAt(p[v],gold);dotAt(mu,ink,.17);guide(mu,p[v],ink)
   tag(mu,ring?'闭合处':'条件均值');tag(p[v],'第 '+v+' 点',fire)
   if(!ring){dotAt(p[n],fire);guide(origin,p[n],ink)}
   stats(['两段步数',v+' + '+(n-v)],['距条件均值',b(dist(mu,p[v]))],['理论偏移均方根',b(sqrt(v*(1-v/n)))])
  }else if(id==='fixedAngle'){
   const q=cos(v*PI/180),d=[direction()]
   while(d.length<60)d.push(direction(0,d.at(-1),q))
   const p=chain(integrate(d),j=>j<=2?fire:sea)
   ends(p)
   const ratio=1+2*list(59,j=>(1-(j+1)/60)*q**(j+1)).reduce((a,b)=>a+b,0)
   stats(['相邻方向点积',fixed(q,3)],['本次末端距',b(len(p.at(-1)))],['理论均方根',b(sqrt(60*ratio))])
  }else if(id==='memory'){
   const d=[direction()]
   for(let i=1;i<60;i++)d.push(direction(v,d.at(-1)))
   const p=chain(integrate(d),j=>j<=5?fire:sea)
   const g=langevin(v)
   stats(['相邻平均点积',fixed(g,3)],['相关长度 ℓₚ',b(-1/log(g))],['本次 R / L',fixed(len(p[60])/60,3)])
  }else if(id==='phase'){
   const p=gauss(39)
   const phases=p.map(x=>v*x[0])
   chain(p,j=>cos(phases[j])>=0?sea:fire,.077)
   for(const x of p)dotAt(x,cos(v*x[0])>=0?sea:fire,.145)
   const re=phases.reduce((s,t)=>s+cos(t),0),im=phases.reduce((s,t)=>s+sin(t),0)
   let all=40
   for(let u=1;u<40;u++)all+=2*(40-u)*exp(-u*v*v/6)
   stats(['单次 |A|² / 40²',fixed((re*re+im*im)/1600,4)],['理论平均 P',fixed(all/1600,4)],['波矢方向','+x'])
  }else if(id==='pull'){
   const p=chain(walk(36,v)),r=p.at(-1),proj=[r[0],0,0]
   tag(r,'末端',fire);tag(proj,'投影');dotAt(origin,ink);dotAt(r,fire);guide(r,proj,grey)
   guide([-1,0,0],[max(5,r[0]+1),0,0],ink,false);dotAt(proj,gold,.21)
   stats(['本次 X / L',fixed(r[0]/36,3)],['理论平均 X / L',fixed(langevin(v),3)],['拉力方向','+x'])
  }else if(id==='slit'){
   // Reject an entire walk. Resampling only the offending step biases the path law.
   let p
   for(let tries=1;tries<=20000;tries++){
    p=walk(32)
    if(p.every(x=>abs(x[2])<v/2)){m.tries=tries;break}
   }
   if(!m.tries)throw Error('No admissible walk')
   chain(p);ends(p)
   const heights=p.map(x=>x[2]),xs=p.map(x=>x[0]),ys=p.map(x=>x[1])
   const w=max(max(...xs)-min(...xs),max(...ys)-min(...ys))/2+.4
   for(const z of [-v/2,v/2])plane(z,w,(min(...xs)+max(...xs))/2,(min(...ys)+max(...ys))/2)
   tag(p[0],'起点');tag(p.at(-1),'末端',fire)
   stats(['板间距',b(v)],['本次高度跨度',b(max(...heights)-min(...heights))],['最近壁距',b(v/2-max(...heights.map(abs)))])
  }else if(id==='self'||id==='tube'){
   const tube=id==='tube',n=24
   if(!tube)m.setting=v?'禁止重访':'允许重访'
   // Non-reversing proposals have constant weight. Rejecting the entire
   // proposal on a revisit gives equal weights on admissible self-avoiding walks.
   let p,seen
   for(let tries=1;tries<100000;tries++){
    p=[origin];seen=new Set(['0,0,0'])
    while(p.length<=n){
     const step=[0,0,0];step[Math.floor(3*rand())]=rand()>.5?1:-1
     const next=add(p.at(-1),step),key=next.join(',')
     if((tube||v)&&p.length>1&&dist(next,p.at(-2))===0)continue
     if((tube||v)&&seen.has(key))break
     if(tube&&Math.hypot(next[1],next[2])>=v/2)break
     seen.add(key);p.push(next)
    }
    if(p.length===n+1)break
   }
   if(p.length!==n+1)throw Error('No valid lattice walk')
   chain(p);ends(p)
   if(tube){
    const lo=min(...p.map(x=>x[0]))-.8,hi=max(...p.map(x=>x[0]))+.8
    for(const x of [lo,hi])loop(t=>[x,v*cos(t)/2,v*sin(t)/2],light)
    for(let j=0;j<8;j++){
     const y=v*cos(j*PI/4)/2,z=v*sin(j*PI/4)/2
     guide([lo,y,z],[hi,y,z],light,false)
    }
    stats(['管径',b(v)],['沿管跨度',b(hi-lo-1.6)],['本次 Rɡ',principalRadius(p)])
   }else stats(['允许重访',v?'否':'是'],['重复落点次数',p.length-seen.size],['本次 Rɡ',principalRadius(p)])
  }else if(id==='links'){
   m.setting=v?'分离':'套连';const d=v?2.6:1
   m.unit='a';m.radius=.028
   chain(list(81,i=>[cos(i*PI/40),sin(i*PI/40),0]))
   chain(list(81,i=>[d+cos(i*PI/40),0,sin(i*PI/40)]),fire)
   const count=[d-1,d+1].filter(x=>abs(x)<1).length
   stats(['构型',count?'套连':'分离'],['圆心距',d+' a'],['穿过青色圆盘',count+' 次'])
  }else if(id==='wall'){
   m.unit='σ'
   const p=bridge(96).map(x=>add(mul(x,1/sqrt(32)),[0,0,v]))
   chain(p,j=>p[j][2]<=0||(j&&p[j-1][2]<=0)?fire:sea,.021)
   plane(0,max(1.25,...p.map(x=>max(abs(x[0]),abs(x[1])))))
   dotAt(p[0],ink,.065)
   const h=min(...p.map(x=>x[2]))
   stats(['最低采样高度',fixed(h)+' σ'],['节点检查',h<=0?'越界':'通过'],['连续模型通过率',fixed(100*-Math.expm1(-2*v*v),1)+'%'])
  }else if(id==='overlap'){
   const p=walk(46),q=walk(46),center=(pts,d)=>{const offset=sub([d,0,0],mean(pts));return pts.map(x=>add(x,offset))}
   const a=chain(center(p,0)),c=chain(center(q,v),ink)
   let count=0
   for(const x of a)for(const y of c)if(dist(x,y)<1){count++;dotAt(x,fire,.15);dotAt(y,gold,.15)}
   guide(origin,[v,0,0],fire)
   stats(['质心间距',b(v)],['异链近邻对',count],['判据','距离 < b'])
  }else if(id==='compact'){
   // A serpentine Hamiltonian path, used only for geometry, not a thermal sample.
   const plane=list(v,j=>list(v,i=>[j%2?v-i-1:i,j])).flat()
   const p=chain(list(v,z=>(z%2?plane.slice().reverse():plane).map(([x,y])=>[x,y,z])).flat(),j=>Math.floor(j/(v*v))%2?ink:sea,.16)
   ends(p)
   stats(['格点数 M',p.length],['表层比例',fixed(100*(1-(1-2/v)**3),1)+'%'],['本次 Rɡ',principalRadius(p)])
  }else if(id==='internal'){
   const p=chain(walk(80),j=>j>40-v&&j<=40?sea:j>40&&j<=40+v?fire:light,.08)
   const a=p[40-v],c=p[40],d=p[40+v]
   for(const x of [a,c,d])dotAt(x,ink,.19)
   tag(a,'起点');tag(c,'切点',sea);tag(d,'终点',fire)
   guide(a,c,sea);guide(c,d,fire);guide(a,d,ink)
   stats(['第一段末端距',b(dist(a,c))],['第二段末端距',b(dist(c,d))],['两位移点积 / b²',fixed(dot(sub(c,a),sub(d,c)))])
  }else if(id==='modes'){
   const coeff=list(v,j=>mul(gaussian(),sqrt(2*60)/(PI*(j+1))))
   const p=chain(list(241,j=>coeff.reduce((s,a,k)=>add(s,mul(a,cos(PI*(k+1)*j/240))),origin)),sea,.056)
   dotAt(origin,fire,.145);tag(origin,'质心',fire)
   for(let j=0;j<240;j+=20)guide(origin,p[j])
   const g=coeff.reduce((s,x)=>s+dot(x,x)/2,0)
   stats(['本次 Q² / b²',fixed(g)],['截断平均 / b²',fixed(coeff.reduce((s,x,i)=>s+60/(PI*(i+1))**2,0))],['无限模式平均',10+' b²'])
  }else if(id==='contacts'){
   const a=12,b0=48,c=v,d=v+20
   const steps=list(72,gaussian),total=(i,j)=>steps.slice(i,j).reduce(add,origin)
   const U=b0-a,V=d-c,l=max(0,min(b0,d)-max(a,c)),det=U*V-l*l
   const first=total(a,b0),second=total(c,d)
   const alpha=mul(sub(mul(first,V),mul(second,l)),1/det)
   const beta=mul(sub(mul(second,U),mul(first,l)),1/det)
   const p=integrate(steps.map((x,j)=>sub(sub(x,j>=a&&j<b0?alpha:origin),j>=c&&j<d?beta:origin)))
   chain(p,j=>j>a&&j<=b0?j>c&&j<=d?pink:sea:j>c&&j<=d?fire:light,.077)
   dotAt(p[a],ink,.21);dotAt(p[c],gold,.21)
   tag(p[a],'接触 1');tag(p[c],'接触 2',fire)
   stats(['两段共用步数',l],['条件均方距 / b²',fixed(72-U*V*(U+V-2*l)/det)],['本次 R',b(len(p[72]))])
  }else if(id==='drop'){
   m.unit='r₁'
   const radius=Math.cbrt(v)
   dotAt([0,0,0],sea,1);dotAt([2+radius,0,0],fire,radius)
   stats(['球体积比',v],['半径比',fixed(radius,3)],['表面积比',fixed(radius**2,3)])
  }else if(id==='cloud'){
   const p=chain(walk(80))
   const nearby=p.slice(1).filter(x=>len(x)<v)
   for(const x of nearby)dotAt(x,gold,.155)
   for(let j=0;j<3;j++)loop(t=>{const x=[v*cos(t),v*sin(t)];x.splice(j,0,0);return x},grey)
   dotAt(origin,ink,.23);tag(origin,'固定端')
   stats(['探测半径',b(v)],['球内节点数',nearby.length],['计数范围','第 1–80 步'])
  }else if(id==='bend'){
   const theta=v*PI/180
   const p=chain([[-1,0,0],origin,[cos(theta),sin(theta),0]])
   dotAt(origin,gold);guide(origin,[1,0,0],ink)
   for(let j=0;j<40;j++){
    const arc=k=>[.52*cos(theta*k/40),.52*sin(theta*k/40),0]
    guide(arc(j),arc(j+1),fire,false)
   }
   stats(['相邻点积 / b²',fixed(cos(theta),3)],['弯曲代价 / κᵈ',fixed(1-cos(theta),3)],['两步末端距',b(dist(p[0],p[2]))])
  }else if(id==='field'){
   const p=gauss(48),u=p.map(x=>cos(v*x[0]))
   chain(p,j=>u[j]<0?sea:fire)
   for(let j=0;j<p.length;j++)dotAt(p[j],u[j]<0?sea:fire,.11+.09*abs(u[j]))
   const a=u.reduce((s,x)=>s+x,0),s=p.reduce((t,x)=>t+sin(v*x[0]),0)
   stats(['本次 W / A',fixed(a)],['平移平均 W / A',0],['平移方差 / A²',fixed((a*a+s*s)/2)])
  }else if(id==='coarse'){
   const g=[1,2,4,5,8,10,16,20][v]
   const p=chain(walk(80),light,.063)
   m.setting=g
   const q=p.filter((_,j)=>j%g===0)
   chain(q,sea,.084)
   ends(p)
   const contour=q.slice(1).reduce((s,x,i)=>s+dist(x,q[i]),0)
   stats(['粗分段数',q.length-1],['折线总长',b(contour)],['末端距',b(len(p.at(-1)))])
  }else if(id==='tug'){
   // Unconditional biased product measure conditioned on self avoidance.
   // The path probability is exp(y X/b)/Z^N, so full-path rejection preserves the force ensemble.
   const n=18,weights=[exp(v),exp(-v),1,1,1,1]
   const norm=weights.reduce((x,y)=>x+y,0)
   let p
   for(let trial=0;trial<50000;trial++){
    p=[origin]
    const seen=new Set(['0,0,0'])
    while(p.length<=n){
     let r=rand()*norm,k=0
     while(k<5&&r>=weights[k])r-=weights[k++]
     const x=p.at(-1).slice()
     x[Math.floor(k/2)]+=k%2?-1:1
     if(seen.has(x.join(',')))break
     seen.add(x.join(','));p.push(x)
    }
    if(p.length>n)break
   }
   if(p.length!==n+1)throw Error('No admissible stretched walk')
   chain(p)
   const end=p.at(-1),proj=[end[0],0,0]
   dotAt(origin,ink);dotAt(end,fire);guide(end,proj);guide(origin,proj,fire,false)
   tag(end,'末端',fire)
   stats(['沿力伸长',b(end[0])],['轮廓长',b(n)],['热能尺度 kBT / f',v?b(1/v):'∞（零力）'])
  }else if(id==='blend'){
   m.unit='格'
   const counts=[]
   // Opposite layers have complementary counts. The sum of A and B is fixed exactly.
   for(let i=0;i<12;i++){
    const count=18+Math.round(v*cos(PI*(i+.5)/6))
    counts.push(count)
    const order=list(36,j=>j)
    for(let j=35;j>0;j--){
     const k=Math.floor(rand()*(j+1)),a=order[j]
     order[j]=order[k];order[k]=a
    }
    for(let j=0;j<36;j++)dotAt([i,order[j]%6,Math.floor(order[j]/6)],j<count?sea:fire,.28)
   }
   m.counts=counts
   stats(['A / B 总格数','216 / 216'],['最富 A 层',max(...counts)+' / 36'],['最贫 A 层',min(...counts)+' / 36'])
  }else if(id==='states'){
   // Two geometric examples, equal chord length and radius. Vary the axial
   // advance per step to reproduce the two prescribed radii of gyration.
   const target=v?6:2,r=1.6
   m.unit='nm'
   const helix=h=>{
    const delta=2*Math.asin(sqrt(.8**2-h*h)/(2*r))
    return list(61,j=>[j*h,r*cos(delta*j),r*sin(delta*j)])
   }
   let lo=0,hi=.7
   for(let n=0;n<48;n++){
    const mid=(lo+hi)/2
    if(rg(helix(mid))>target)hi=mid
    else lo=mid
   }
   const p=chain(helix((lo+hi)/2))
   m.setting=v?'松散':'紧凑'
   dotAt(mean(p),fire,.19);tag(mean(p),'质心',fire)
   stats(['Rɡ',fixed(rg(p))+' nm'],['轮廓长','48 nm'],['末端距',fixed(dist(p[0],p[60]))+' nm'])
  }else throw Error('Unknown scene '+id)
  return m
 }
 return {model,add,sub,mul,mean,rg,dist,len,dot,principal,color,sampler}
})()
if(typeof module!=='undefined')module.exports=polymer3D
