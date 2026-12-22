const assert=require('node:assert/strict')
const fs=require('node:fs')
const {catalog}=require('./atlas.cjs')
const {model,dist,len,dot,sub,rg,mean}=require('./spatial.js')
const charts=require('./visual-math.js')
const close=(x,y,tol=1e-9)=>assert(Math.abs(x-y)<tol,x+' ≠ '+y)
const items=catalog(fs.readFileSync('src/图谱.md','utf8'))
const html=fs.readFileSync('docs/index.html','utf8')
assert.equal(items.length,66)
assert.equal(items.filter(t=>t.kind==='3D').length,29)
const targets=items.flatMap(t=>t.places)
assert.equal(new Set(targets).size,targets.length)
const embeds=[...html.matchAll(/<article class="sheet (base|dive|lesson deep)"[^>]*>(.*?)<\/article>/gs)]
assert.equal(embeds.length,17+57+20)
for(const [,kind,body] of embeds){
 assert.equal((body.match(/class="instrument screen"/g)||[]).length,1)
 if(kind==='base')assert(body.includes('<canvas'))
 assert(body.includes('图 S'))
}
for(const {id,lo,hi,step,v,kind,anchor} of items){
 assert(html.includes('id="'+anchor+'"'))
 assert(step>0&&lo<=v&&v<=hi)
 for(const value of [lo,v,hi]){
  const data=kind==='3D'?model(id,value):charts.model(id,value)
  assert.equal(data.stats.length,3)
  assert(!/undefined|Infinity|NaN/.test(JSON.stringify(data.stats)),id)
  if(kind!=='3D'){
   assert(data.svg.includes('<svg')&&!/undefined|NaN|Infinity/.test(data.svg),id)
   continue
  }
  for(const [p,r] of data.dots)assert(r>0&&p.every(Number.isFinite),id)
  for(const [x,y] of data.guides)assert(x.concat(y).every(Number.isFinite),id)
 }
}
// Verify the teaching examples independently of the chart traces (S47–S64).
const ex=charts.examples
for(let m=1;m<=40;m++){
 let sum=m
 for(let s=1;s<m;s++)sum+=2*(m-s)*.5**s
 close(ex.characteristic(m),sum/m)
}
let probability=0,secondMoment=0
for(let i=-5000;i<5000;i++){
 const u=(i+.5)/1000,w=ex.gaussianProjection(u)/1000
 probability+=w
 secondMoment+=u*u*w
}
close(probability,1)
close(secondMoment,1/3)
assert.equal(charts.model('bondProjection',1.2).stats[1][1],0)
for(let j=1;j<100;j++){
 const w=j/100
 close(ex.weighted(w)**2,(1-w)*w*w+w*(1-w)**2)
 close(ex.lever(.2+.6*w),w)
 const k1=3/(400*w),k2=3/(400*(1-w))
 close(ex.junction(w)**2,1/(k1+k2))
}
close(ex.capture(0),0)
close(ex.capture(1),.198748043098799,1e-8)
close(ex.capture(4),.998866015710215,1e-7)
close(ex.smallBall(1),4*Math.PI/3/(2*Math.PI)**1.5)
close(ex.kuhn(10),.900004539992976)
close(ex.debye(0),1)
close(ex.debye(1),2/Math.E)
close(ex.discrete(0),1)
close(ex.discrete(Math.PI),1/11)
for(const y of [.1,.5,1,3.14,6,8]){
 let sum=0
 for(let i=0;i<=10;i++)for(let j=0;j<=10;j++)sum+=(Math.sin(y)/y)**Math.abs(i-j)
 close(ex.discrete(y),sum/121)
}
// Differentiate the log survival probability with respect to log plate spacing.
function logQ(a){
 let q=0
 for(let p=1;p<80;p+=2)q+=8*Math.exp(-a*p*p)/(Math.PI*p)**2
 return Math.log(q)
}
for(const a of [.05,.25,1]){
 const h=1e-5
 close(ex.plates(a),(logQ(a*Math.exp(-2*h))-logQ(a*Math.exp(2*h)))/(2*h),1e-8)
}
close(ex.thermal(-1),1)
close(ex.thermal(Math.log2(10)),10**.2)
close(ex.hollow(0),Math.sqrt(.6))
close(ex.hollow(.5)**2,93/140)
close(ex.hollow(1),1)
close(ex.stretchWindow(3),2)
close(ex.stretchWindow(5),10/3)
close(ex.osmotic(2),4.75682846001)
for(const s of [100,1000,10000]){
 const B=t=>t-Math.sqrt(t),u=1/Math.sqrt(s),h=.001
 close(ex.local(u),s*(B(s+h)-B(s-h))/(4*h*B(s)),1e-8)
 close(ex.secant(u),Math.log(B(4*s)/B(s))/(2*Math.log(4)))
}
for(let n=3;n<=24;n++){
 let sum=0
 for(let s=0;s<n;s++)sum+=s*(1-s/n)
 close(ex.ringRatio(n)*n/12,sum/(2*n))
}
for(let j=100;j<=190;j++){
 const h=j/100,top=ex.energy(ex.peak(h),h)
 for(let m=1;m<=32;m++)assert(top>=ex.energy(m,h)-1e-12)
}
close(ex.peak(1.2),5)
close(ex.relaxation(0,1),0)
close(ex.relaxation(1,1),.2*(1-1/Math.E))
close(ex.relaxation(10,.2),ex.relaxation(1,2))
for(const item of items.slice(46)){
 const {lo,hi,step,id,anchor,places:[dest]}=item
 assert(html.includes('href="#'+dest+'"')&&html.includes('href="#'+anchor+'"'))
 for(let i=0;i<=Math.round((hi-lo)/step);i++){
  const data=(item.kind==='3D'?model:charts.model)(id,lo+i*step)
  assert(!/NaN|Infinity|undefined/.test(JSON.stringify(data)),id)
 }
}
console.log('Verified 18 additional models, exact limits, finite differences and all slider positions.')
// Cross-check binomial weights by propagating probabilities from both neighbours.
let walkProb=new Map([[0,1]])
for(let n=1;n<=24;n++){
 const next=new Map()
 for(const [m,p] of walkProb)for(const x of [m-1,m+1])next.set(x,(next.get(x)||0)+p/2)
 walkProb=next
 const points=charts.lattice(n)
 assert.deepEqual(points,[...walkProb])
 close(points.reduce((sum,[m,p])=>sum+m*m*p,0),n)
 if(n>=2)assert.equal(charts.model('lattice',n).stats[1][1],Number(((next.get(0)||0)*100).toFixed(2))+'%')
}
// Average over all 2^6 one-dimensional walks, not just their endpoints.
const walks=Array.from({length:64},(_,mask)=>{
 const pos=[0]
 for(let k=0;k<6;k++)pos.push(pos[k]+((mask>>k)&1?1:-1))
 return pos
})
for(let i=0;i<=6;i++)for(let j=0;j<=6;j++){
 const [product,gap]=charts.shared(i,j)
 close(product,walks.reduce((sum,r)=>sum+r[i]*r[j],0)/walks.length)
 close(gap,walks.reduce((sum,r)=>sum+(r[i]-r[j])**2,0)/walks.length)
}
function checkSteps(p,b=1){
 for(let i=1;i<p.length;i++)close(dist(p[i],p[i-1]),b)
}
for(let seed=0;seed<12;seed++){
 for(const theta of [15,60,90,120,165]){
  const p=model('fixedAngle',theta,seed).chains[0]
  checkSteps(p)
  const q=Math.cos(theta*Math.PI/180)
  for(let j=1;j<60;j++)close(dot(sub(p[j],p[j-1]),sub(p[j+1],p[j])),q)
 }
 const walk=model('walk',100,seed).chains[0]
 checkSteps(walk)
 assert.deepEqual(walk.slice(0,21),model('walk',20,seed).chains[0])
 assert(require('./figures.js').draw(1,100,seed).includes('R = '+len(walk[100]).toFixed(2)+' b'))
 for(const x of [0,1,3]){
  const {chains:[p],axes}=model('shape',x,seed)
  const c=mean(p)
  checkSteps(p)
  close(axes.reduce((s,a)=>s+a.value,0),rg(p)**2)
  for(let j=0;j<3;j++){
   const {e,value}=axes[j]
   close(dot(e,e),1)
   close(dot(e,axes[(j+1)%3].e),0)
   close(p.reduce((s,q)=>s+dot(sub(q,c),e)**2,0)/p.length,value)
  }
 }
 for(let v=0;v<6;v++){
  const {chains,arms}=model('star',v,seed)
  assert.equal(chains.length,arms)
  chains.forEach(p=>{checkSteps(p);close(len(p[0]),0);assert.equal(arms*(p.length-1),60)})
 }
 for(const v of [3,6,10]){
  const p=model('slit',v,seed).chains[0]
  checkSteps(p);assert(p.every(x=>Math.abs(x[2])<v/2))
 }
 for(const [id,v] of [['tube',4],['self',1],['tug',0],['tug',1],['compact',5]]){
  const p=model(id,v,seed).chains[0]
  checkSteps(p)
  assert.equal(new Set(p.map(x=>x.toString())).size,p.length)
  if(id==='tube')assert(p.every(([,y,z])=>Math.hypot(y,z)<v/2))
 }
 close(len(model('ring',20,seed).chains[0].at(-1)),0)
 close(dist(model('bridge',25,seed).chains[0].at(-1),[6,0,0]),0)
 const wall=model('wall',.5,seed).chains[0]
 close(dist(wall[0],wall.at(-1)),0)
 for(const j of [0,12,19,28,36,48,52]){
  const p=model('contacts',j,seed).chains[0]
  close(dist(p[12],p[48]),0)
  close(dist(p[j],p[j+20]),0)
 }
 const [a,b]=model('coarse',4,seed).chains
 b.forEach((x,j)=>close(dist(a[j*8],x),0))
}
for(const count of [0,12,18]){
 const {counts}=model('blend',count)
 assert.equal(counts.reduce((a,b)=>a+b),216)
 assert(counts.every(x=>x>=0&&x<=36))
}
for(const j of [0,1]){
 const p=model('states',j).chains[0]
 checkSteps(p,.8);close(rg(p),j?6:2)
 const [a,b]=model('links',j).chains
 for(const ring of [a,b])close(dist(ring[0],ring.at(-1)),0)
 assert(a.every(x=>b.every(y=>dist(x,y)>.59)))
}
for(const x of [.1,1,4])close((charts.lang(x+.00001)-charts.lang(x-.00001))/.00002,charts.variance(x),1e-7)
let free=0,ring=0,pull=0,memory=0
for(let seed=0;seed<1000;seed++){
 free+=len(model('walk',100,seed).chains[0].at(-1))**2
 ring+=len(model('ring',30,seed).chains[0][30])**2
 pull+=model('pull',1,seed).chains[0].at(-1)[0]/36
 const p=model('memory',4,seed).chains[0]
 for(let j=1;j<60;j++)memory+=dot(sub(p[j],p[j-1]),sub(p[j+1],p[j]))/59
}
close(free/1000,100,7)
close(ring/1000,15,1.2)
close(pull/1000,charts.lang(1),.012)
close(memory/1000,charts.lang(4),.01)
console.log('Checked 66 atlas modules, 94 chapter placements, 3D constraints and 1000-sample ensemble means', {free:free/1000,ring:ring/1000,pull:pull/1000,memory:memory/1000})
