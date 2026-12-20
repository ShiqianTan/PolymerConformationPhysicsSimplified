const fs = require('node:fs')
const assert = require('node:assert/strict')
const { controls, draw } = require('./figures.js')

const html = fs.readFileSync('docs/index.html', 'utf8')
const source = fs.readFileSync('src/讲义.md', 'utf8')
const chapters = source.split('\n## ').slice(1)
assert.equal(chapters.length, 16)
assert.equal(controls.length, chapters.length + 1)
assert.equal((html.match(/<details>/g) || []).length, chapters.length)
assert.equal((html.match(/<figure data-i=/g) || []).length, chapters.length)
assert(!/katex-error|\/Users\/|file:\/\/|<script src=|url\(fonts\//.test(html))
assert(fs.readFileSync('docs/book.pdf').subarray(0, 5).equals(Buffer.from('%PDF-')))
for (const [, id] of html.matchAll(/href="#([\w-]+)"/g)) {
  assert(html.includes('id="' + id + '"'), 'Missing anchor ' + id)
}
chapters.forEach((chapter, j) => {
  const i = j + 1
  assert(chapter.includes('<!-- fig:' + i + ' -->'))
  assert(html.includes('id="ch' + i + '"'))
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
assert(draw(14, 100).includes('0.605'))
console.log('Verified 16 chapters, 48 diagram states, self-tests, links and PDF header.')

const notes = fs.readFileSync('src/推导.md', 'utf8').split('\n## ').slice(1)
const { cases } = require('./plots.cjs')
const overview = fs.readFileSync('原文对照.md', 'utf8')
const count = Array(17).fill(0)
assert.equal(notes.length,36)
assert.equal((html.match(/class="sheet dive"/g)||[]).length, notes.length)
assert.equal((html.match(/class="plot"/g)||[]).length, Object.keys(cases).length)
for (const note of notes) {
  const i = Number(note.split(' | ')[0])
  const id = 'ch'+i+'-'+(++count[i])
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
approx(cases['ch2-2'].lines[0][1](.5), .25)
approx(cases['ch8-2'].lines[0][1](0), 1)
approx(cases['ch11-2'].lines[0][1](0), .01)
approx(cases['ch14-2'].lines[0][1](.2), Math.log(4)/.6)
approx(cases['ch14-2'].lines[1][1](.2), 3.125)
console.log('Verified 36 derivations, references, 6 comparative plots and numerical examples.')

const labs=require('./labs.js')
assert.equal(labs.controls.length,10)
assert.equal((html.match(/<figure data-lab=/g)||[]).length,10)
assert.equal((html.match(/<details class="exercise">/g)||[]).length,10)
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
console.log('Verified 10 mathematical labs, numerical limits, 30 reference entries and unique anchors.')
