const fs = require('node:fs')
const assert = require('node:assert/strict')
const { controls, draw } = require('./figures.js')

const html = fs.readFileSync('docs/index.html', 'utf8')
const source = fs.readFileSync('src/讲义.md', 'utf8')
const chapters = source.split('\n## ').slice(1)
const {ids:anchors,noteId,heading}=require('./outline.cjs')
assert.equal(chapters.length,17)
assert.equal(anchors.length,chapters.length+1)
assert.equal(controls.length, chapters.length + 1)
assert.equal((html.match(/<details>/g) || []).length, chapters.length)
assert.equal((html.match(/<figure data-i=/g) || []).length, chapters.length)
assert(!/katex-error|\/Users\/|file:\/\/|<script src=|url\(fonts\//.test(html))
assert(fs.readFileSync('docs/book.pdf').subarray(0, 5).equals(Buffer.from('%PDF-')))
for (const [, id] of html.matchAll(/href="#([\w-]+)"/g)) {
  assert(html.includes('id="' + id + '"'), 'Missing anchor ' + id)
}
chapters.forEach((chapter, j) => {
  const i=Number(chapter.match(/<!-- fig:(\d+) -->/)[1])
  assert(html.includes('id="'+anchors[j+1]+'"'))
  assert.equal(heading(anchors[j+1]),'第 '+(j+1)+' 讲')
  const [, min, max, step, initial] = controls[i]
  assert(min <= initial && initial <= max && step > 0)
  for (const value of [min, initial, max]) {
    const diagram = draw(i, value)
    assert(diagram.includes('<svg') && diagram.includes('<output>'))
    assert(!/NaN|Infinity|undefined/.test(diagram), 'Invalid diagram ' + i)
  }
})
assert(draw(1, 100).includes('10.00 b'))
assert(draw(6, 0).includes('0.0%'))
assert(draw(4, 2).includes('100 nm') && draw(4, 2).includes('0.753'))
for (const d of [10, 20]) {
  const cost = Math.PI**2 * 10000 / (6*d*d)
  assert(draw(7, d).includes(cost.toFixed(1)+' kBT'))
  assert(draw(7, d).includes((2*cost/d).toFixed(2)+' kBT / b'))
}
assert(draw(14, 100).includes('0.605'))
console.log('Verified 17 chapters, 51 diagram states, self-tests, links and PDF header.')

const notes = fs.readFileSync('src/推导.md', 'utf8').split('\n## ').slice(1)
const { cases } = require('./plots.cjs')
const overview = fs.readFileSync('原文对照.md', 'utf8')
const count = Array(18).fill(0)
assert.equal(notes.length,57)
assert.equal((html.match(/class="sheet dive"/g)||[]).length, notes.length)
assert.equal((html.match(/class="plot"/g)||[]).length, Object.keys(cases).length)
for (const note of notes) {
  const i = Number(note.split(' | ')[0])
  const id=noteId(i,++count[i])
  assert.equal(heading(id),'推导 '+i+'.'+count[i])
  assert(html.includes('id="'+id+'"'), id)
  assert(overview.includes('/#'+id+')'), 'Missing in 原文对照.md: '+id)
  assert(note.includes('$$') && note.includes('> **'), id)
}
assert(count.slice(1).every(n => n > 0))
for (const [id,plot] of Object.entries(cases)) {
  assert(html.includes('id="'+id+'"'))
  const [,min,...ticks]=plot.x
  for(const [,f] of plot.lines) {
    for(let j=0;j<=100;j++){
      const v=f(min+(ticks.at(-1)-min)*j/100)
      assert(Number.isFinite(v) && v>=plot.y[1]-1e-8 && v<=plot.y.at(-1)+1e-8,id)
    }
  }
}
const approx = (a,b) => assert(Math.abs(a-b)<1e-9)
// Count ordered pairs independently of the separation formula in 02.1.
assert(html.includes('id="ch2-1-cont"'))
for (const n of [1,2,4,10,100]) {
  let total=0
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++)total+=Math.abs(j-i)
  const rg2=total/(2*(n+1)**2)
  approx(rg2,n*(n+2)/(6*(n+1)))
  approx(rg2/n,(1+1/(n+1))/6)
  if(n===4)approx(rg2,0.8)
}
// 03.1: integrate the shell density in units of the rms end-to-end distance.
assert(html.includes('id="ch3-1-cont"'))
const shellDensity = x => 4*Math.PI*x*x*(3/(2*Math.PI))**1.5*Math.exp(-1.5*x*x)
const mode = Math.sqrt(2/3)
assert(shellDensity(mode) > Math.max(shellDensity(mode-.001),shellDensity(mode+.001)))
const moments = [0,0,0]
for (let j=0; j<6000; j++) {
  const x=(j+.5)/1000
  for (let k=0;k<3;k++) moments[k]+=x**k*shellDensity(x)/1000
}
approx(moments[0],1)
approx(moments[1],Math.sqrt(8/(3*Math.PI)))
approx(moments[2],1)
approx(cases['ch2-2'].lines[0][1](.5), .25)
approx(cases['ch8-2'].lines[0][1](0), 1)
approx(cases['ch11-2'].lines[0][1](0), .01)
approx(cases['ch14-2'].lines[0][1](.2), Math.log(4)/.6)
approx(cases['ch14-2'].lines[1][1](.2), 3.125)
console.log('Verified 57 derivations, references, 6 comparative plots and numerical examples.')

const labs=require('./labs.js')
assert.equal(labs.controls.length,12)
assert.equal((html.match(/<figure data-lab=/g)||[]).length,12)
assert.equal((html.match(/<details class="exercise">/g)||[]).length,42)
assert.equal((html.match(/class="entry"/g)||[]).length,30)
assert.equal((html.match(/class="sheet sheetRef"/g)||[]).length,6)
const ids=Array.from(html.matchAll(/ id="([\w-]+)"/g),m=>m[1])
assert.equal(new Set(ids).size,ids.length,'Duplicate anchors')
for(const [index,[,lo,hi,step,v]] of labs.controls.entries()){
 const i=index+1
 assert(lo<=v&&v<=hi&&step>0)
 for(const x of [lo,v,hi]){
  const svg=labs.draw(i,x)
  assert(svg.includes('<svg')&&svg.includes('<output'))
  assert(!/NaN|Infinity|undefined/.test(svg),'Invalid lab '+i)
 }
}
const {compute}=labs
approx(compute(1,0).prob,1-Math.exp(-.045))
approx(compute(2,-1).mu,-1)
approx(compute(3,Math.sqrt(2*Math.log(2))).H,.5)
approx(compute(4,0).value,1)
approx(compute(4,100).value,1/40)
for(const width of [.08,.32,.9]){
 const {density}=compute(5,width)
 let area=0
 for(let j=-12000;j<12000;j++)area+=density(j/1000)/1000
 approx(area,6)
}
approx(compute(6,.5).sd,.5)
approx(compute(7,0).ratio,1)
approx(compute(8,1).ratio,2.5)
assert.deepEqual([-6,-4,-2,0,2,4,6].map(compute(9,0).count),[1,6,15,20,15,6,1])
const bridge=compute(10,.5)
approx(bridge.prob,1-Math.exp(-.5))
assert(bridge.tracks.every(t=>t.length===97&&t[0]===.5&&t.at(-1)===.5))
assert(compute(10,1).survivors>=bridge.survivors)
assert.notDeepEqual(bridge.tracks[0],compute(10,.5,1).tracks[0])
const fit=compute(11,3)
approx(fit.coeff[0],(Math.SQRT2+1)/2)
approx(fit.coeff[1],.5)
approx(fit.coeff[2],(Math.SQRT2-1)/2)
approx(fit.error,0)
assert(compute(11,1).error>compute(11,2).error)
for(const a of [.02,.1,.5,1.5]){
 const {density,Q,Q1}=compute(12,a)
 approx(density(0),0)
 approx(density(1),0)
 approx(Q1,8*Math.exp(-a)/Math.PI**2)
 let area=0
 for(let i=0;i<=1000;i++)area+=(i===0||i===1000?1:i%2?4:2)*density(i/1000)/3000
 approx(area,Q)
 assert(Q>Q1&&Q<1)
}
assert.equal(labs.csv(11,3).split('\r\n').length,4)
assert.equal(labs.csv(12,.5).split('\r\n').length,102)
console.log('Verified 12 mathematical labs, numerical limits, 30 reference entries and unique anchors.')

const advanced=require('./advanced.js'),concept=require('./concepts.cjs')
const advancedText=fs.readFileSync('src/进阶专题.md','utf8').trim().split('\n## ').slice(1)
assert.equal(advancedText.length,20)
assert.equal(advanced.controls.length,20)
assert.equal((html.match(/<figure data-deep=/g)||[]).length,20)
assert.equal((html.match(/class="concept(?: shared)?"/g)||[]).length,30)
for(const [j,[label,min,max,step,initial]] of advanced.controls.entries()){
 const i=j+1
 assert(min<=initial&&initial<=max&&step>0)
 const lines=advancedText[j].split('\n')
 assert.equal(lines.filter(l=>l.startsWith('@ ')).length,1)
 assert.equal(lines.filter(l=>l.startsWith('? ')).length,1)
 assert(lines.some(l=>l.startsWith('> **')))
 assert(overview.includes('/#adv'+i+')'))
 for(const x of [min,initial,max]){
  const result=advanced.draw(i,x)
  assert(result.includes('<svg')&&result.includes('<output'))
  assert(!/NaN|Infinity|undefined/.test(result),label)
 }
}
for(let i=1;i<=30;i++)assert(!/NaN|Infinity|undefined/.test(concept(i)))
for(let i=0;i<3;i++){
 const {points,mean,R,rg}=concept.conformation(i)
 assert.equal(points.length,13)
 const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])/22
 for(let j=1;j<points.length;j++)approx(dist(points[j],points[j-1]),1)
 for(const axis of [0,1])approx(points.reduce((s,p)=>s+p[axis]-mean[axis],0),0)
 approx(R,dist(points[0],points.at(-1)))
 // Independent pair-distance definition, including self-pairs.
 approx(rg**2,points.reduce((s,p)=>s+points.reduce((t,q)=>t+dist(p,q)**2,0),0)/(2*13**2))
}
const {model,density}=advanced
let area=0,meanT=0,second=0
for(let j=0;j<1200;j++){
 const t=(j+.5)/100,prob=density(t)/100
 area+=prob;meanT+=t*prob;second+=t*t*prob
}
assert(Math.abs(area-1)<1e-6&&Math.abs(meanT-1)<1e-6&&Math.abs(second-19/15)<1e-5)
approx(model(3,2)/model(3,1),4)
approx(model(4,0),1)
approx(model(5,0),2/3)
approx(model(6,1),1)
approx(model(7,.12)(200),Math.PI**2/32)
approx(model(8,1),.591796875)
approx(model(9,1),0)
approx(model(10,-1),0)
approx(model(11,1),-11/3)
for(const u of [.25,1,1.6]){
 let integral=0
 for(let j=0;j<20000;j++)integral+=advanced.overlap((j+.5)*(1+u)/20000-u,u)**2
 assert(Math.abs(integral*(1+u)/20000-model(12,u))<1e-7)
}
approx(model(13,1),0)
approx(model(14,0)[1],0)
approx(model(15,8),1/3+.19/(6*.81))
approx(model(16,8000)-Math.log(.24),4*(model(16,1000)-Math.log(.24)))
approx(model(17,12*(2**(2/3)-1))(2),0)
approx(model(18,4)*4*Math.PI*Math.expm1(4*(2-2**(2/3))),3)
approx(model(19,.75),1)
const result=model(20,400)
approx(result.nested,8/3)
assert(Math.abs(result.total+2.07539)<1e-5)
assert.equal(result.total.toFixed(3),'-2.075')
console.log('Verified 20 advanced topics, 30 illustrations, chain geometry, distribution moments and two-contact quadrature.')
require('./check-views.cjs')

const l4=require('./lecture4.js')
const lessons=fs.readFileSync('src/课堂专题.md','utf8').trim().split(/\n## /).slice(1)
assert.equal(lessons.length,10)
assert.equal(l4.controls.length,lessons.length)
assert.equal((html.match(/<figure data-lecture=/g)||[]).length,lessons.length)
for(const [i,lesson] of lessons.entries()){
 const slug=lesson.split(' | ')[0]
 assert(html.includes('id="l4-'+slug+'"'))
 assert.equal((lesson.match(/^@ /gm)||[]).length,1)
 assert.equal((lesson.match(/^\? /gm)||[]).length,1)
 assert(/^! .* \| https:\/\//m.test(lesson))
 const [,lo,hi,step,v]=l4.controls[i]
 assert(step>0&&lo<=v&&v<=hi)
 for(const x of [lo,v,hi]){
  const svg=l4.draw(i+1,x)
  assert(svg.includes('<svg')&&svg.includes('<output'))
  assert(!/undefined|Infinity|NaN/.test(svg),slug)
 }
}
const [confinement,stretch,scatter,ions,screen,gaussian,solvent,salt,manning,charge]=l4.models
approx(confinement(10)[0]**4,2)
approx(confinement(10)[1]**3,4)
approx(stretch(32)[0]/stretch(4)[0],4)
for(const nu of [.5,.6]){
 approx(l4.form(0,nu),1)
 approx(l4.form(2e6,nu)/l4.form(1e6,nu),2**(-1/nu))
}
assert(scatter(10)[0]>scatter(10)[1])
assert.deepEqual(ions(50),[150,50])
approx(screen(10)[0],3.04)
approx(screen(10)[0]/screen(10)[1],Math.sqrt(3))
const [steps,diameter,countBlobs]=gaussian(8)
approx(steps,625);approx(diameter,17.85);approx(countBlobs,16)
for(const u of [.05,.1,.2]){
 const cross=l4.blob(u**1.5,u)
 approx(cross.g,u**-2);approx(cross.size,1/u)
 for(const p of [.004,.008,.064]){
  const {size,g}=l4.blob(p,u)
  approx((p*g)**2/size,1)
  approx(size,Math.max(Math.sqrt(g),u**.2*g**.6))
 }
}
approx(solvent(1000*.1**1.5)[0],10)
assert.equal(Math.round(l4.blob(.008,.1).g),712)
const crossover=1000*(.304/diameter)**2
approx(salt(crossover)[0],salt(crossover)[1])
approx(salt(1)[0]/salt(10)[0],Math.sqrt(10))
approx(manning(.8)[1],.8);approx(manning(4.2)[1],1)
approx(charge(0)[0],.5);approx(charge(1/Math.LN10)[1],.5)
for(const d of [-3,-1,0,1,3]){
 const [free,a]=charge(d)
 assert(a>0&&a<free&&free<1)
 approx(Math.log(a/(1-a))+2*a,d*Math.LN10)
}
console.log('Verified 10 Lecture 4 labs, scaling laws, crossovers, screening and ionization.')
