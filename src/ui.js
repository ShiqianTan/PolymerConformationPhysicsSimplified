
const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q))
for(let f of all('figure[data-i]')){
 let i=+f.dataset.i,alt=0,slider=f.querySelector('input'),button=f.querySelector('button')
 function update(){
  f.querySelector('b').textContent=slider.value
  f.querySelector('.diagram').innerHTML=draw(i,+slider.value,alt)
 }
 slider.oninput=update
 if(button)button.onclick=()=>{alt++;update()}
}
for(const f of all('figure[data-lab],figure[data-deep],figure[data-lecture]')){
 const source=f.dataset.lecture?lecture4:f.dataset.deep?advanced:mathLabs
 const i=Number(f.dataset.lecture||f.dataset.deep||f.dataset.lab),slider=f.querySelector('input')
 const download=f.closest('article').querySelector('.csv')
 function syncCsv(){
  if(download)download.href='data:text/csv;charset=utf-8,'+encodeURIComponent(mathLabs.csv(i,+slider.value))
 }
 syncCsv()
 let seed=0
 function update(){
  syncCsv()
  f.querySelector('b').textContent=slider.value
  f.querySelector('.diagram').innerHTML=source.draw(i,+slider.value,seed)
 }
 slider.oninput=update
 f.querySelector('button').onclick=()=>{
  if(source===mathLabs&&i===10)seed++
  else slider.value=slider.defaultValue
  update()
 }
}
let orientation=0
for(const b of all('.swap'))b.onclick=()=>{
 orientation=(orientation+1)%3
 for(const group of all('.shared')){
  group.querySelectorAll('.snapshot').forEach((el,i)=>el.hidden=i!==orientation)
  group.querySelector('.swap').textContent='两图同步换构象 · '+(orientation+1)+'/3'
 }
}
const filter=$('#filter')
const refs=all('.entry').map(el=>{
 const copy=el.cloneNode(true)
 copy.querySelectorAll('.katex').forEach(k=>k.replaceWith(' '+k.querySelector('annotation').textContent+' '+k.querySelector('.katex-html').textContent))
 return {el,terms:(copy.textContent+' '+el.closest('article').querySelector('h2').textContent).toLowerCase()}
})
function filterRefs(){
 const words=filter.value.toLowerCase().trim().split(/\s+/)
 let count=0
 for(const {el,terms} of refs){
  const match=words.every(w=>terms.includes(w))
  el.classList.toggle('filtered',!match)
  if(match)count++
 }
 all('.sheetRef').forEach(section=>section.classList.toggle('filtered',!section.querySelector('.entry:not(.filtered)')))
 $('#matches').textContent=count?'找到 '+count+' / '+refs.length+' 条':'没有匹配的条目。试试更短的关键词，或用顶部的全书搜索。'
 progress()
}
filter.oninput=filterRefs
$('#quick').addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(a && a.hash===location.hash)show()
})
const pages=all('main section:not(.paper)'), links=all('#menu a')
const searchBox=$('#search'),query=$('#query'),menu=$('#menu'),toggle=$('#toggle')
const store=(key,value)=>{
 try{
  if(value===undefined)return localStorage.getItem('polymer-book:'+key)
  localStorage.setItem('polymer-book:'+key,value)
 }catch{} // The offline copy can run with browser storage disabled.
}
if(location.protocol==='file:'){
 all('.pdf').forEach(a=>a.href='https://shiqiantan.github.io/PolymerConformationPhysicsSimplified/book.pdf')
 $('.offline').hidden=true
}
function setMenu(open){
 menu.classList.toggle('show',open)
 toggle.setAttribute('aria-expanded',String(open))
}
toggle.onclick=()=>setMenu(!menu.classList.contains('show'))
document.addEventListener('click',e=>{if(e.target!==toggle)setMenu(false)})
function font(step){
 document.body.dataset.size=String(step)
 store('size',step)
}
font(Number(store('size'))||0)
$('#size').onclick=()=>font((Number(document.body.dataset.size)+1)%3)
let current=0
function progress(){
 const total=document.documentElement.scrollHeight-innerHeight
 $('header i').style.width=(total>0?100*Math.max(0,scrollY)/total:0)+'%'
}
function show(){
 const id=location.hash.slice(1)
 const target=document.getElementById(id)
 const page=target?.closest('section')
 current=Math.max(0,pages.indexOf(page))
 document.body.classList.add('reading')
 pages.forEach((p,i)=>{
  p.classList.toggle('current',i===current)
  links[i].classList.toggle('active',i===current)
  if(i===current)links[i].setAttribute('aria-current','page')
  else links[i].removeAttribute('aria-current')
 })
 if(page?.id==='quick'){filter.value='';filterRefs()}
 if(current){
  store('last',current)
  store('anchor',target?.matches('.dive,.lesson,.sheetRef,.plate,.instrument')?id:page.id)
 }
 const saved=document.getElementById(store('anchor'))
 const last=saved?pages.indexOf(saved.closest('section')):Number(store('last'))
 if(pages[last]&&last){
  $('#read').textContent=last>17?'继续读 · '+links[last].lastChild.textContent+' →':'继续读第 '+last+' 讲　→'
  $('#read').href='#'+(saved?.closest('section')===pages[last]?saved.id:pages[last].id)
 }
 document.title=pages[current].querySelector('h1,h2').textContent+' · 高分子构象物理'
 setMenu(false)
 const active=links[current]
 if(active.offsetTop<menu.scrollTop||active.offsetTop+active.offsetHeight>menu.scrollTop+menu.clientHeight)
   menu.scrollTop=active.offsetTop-menu.clientHeight/2
 if(target?.matches('.dive,.lesson,.sheetRef,.plate,.instrument,#outline'))target.scrollIntoView()
 else window.scrollTo(0,0)
 progress()
}
history.scrollRestoration='manual'
show()
bindViews()
window.addEventListener('hashchange',show)
window.addEventListener('scroll',progress,{passive:true})
window.addEventListener('resize',progress)
const terms=['','random walk FJC freely jointed chain','freely rotating chain FRC fixed angle Flory','Gaussian distribution','Kuhn length wormlike chain persistence length WLC','radius of gyration','Debye scattering structure factor','Langevin entropic elasticity','confinement','Flory excluded volume','theta coil globule collapse','Pincus blob','semidilute overlap concentration','melt correlation hole','ring topology','Flory Huggins critical spinodal','nucleation','molecular individualism']
const glossary={
 'frc-1':'freely rotating chain FRC characteristic ratio',
 'ch1-2':'random walk lattice binomial return probability 随机步行 漂移 偏置',
 'ch1-3':'random walk covariance mean squared displacement MSD diffusion 位置相关 均方位移',
 'ch2-1':'Rg radius of gyration', 'ch2-1-cont':'Rg radius of gyration 1/6',
 'ch2-2':'center of mass segment distribution', 'ch2-3':'asphericity anisotropy',
 'ch3-1':'central limit theorem CLT Gaussian', 'ch3-1-cont':'Maxwell radial distribution P(R)',
 'ch2-4':'star polymer', 'ch3-2':'propagator diffusion equation Green function',
 'ch3-3':'segment density erfc', 'ch4-2':'bending stiffness Odijk',
 'ch3-5':'Lecture 2 equivalent Gaussian model bond vector Gaussian spring',
 'ch4-4':'Lecture 2 Flory characteristic ratio C∞ C_N superlink super bond',
 'ch4-3':'Lecture 2 worm-like chain worm like chain double stranded DNA dsDNA',
 'ch6-1':'Lecture 2 ideal chain under tension force extension',
 'ch7-3':'Lecture 2 ideal chain in confinement slit force',
 'ch6-2':'fluctuation response', 'ch6-3':'Marko Siggia',
 'ch7-2':'de Gennes tube', 'ch8-3':'renormalization group RG 重整化群',
 'ch11-2':'screening RPA random phase approximation', 'ch11-3':'solvent molecular weight',
 'ch13-2':'ring closure topology', 'ch14-2':'common tangent binodal spinodal',
 'ch14-3':'correlation length'
}
const records=pages.slice(1).flatMap((page,j)=>Array.from(page.querySelectorAll('article'),p=>{
 const node=p.querySelector('.body').cloneNode(true)
 node.querySelector('.subnav')?.remove()
 node.querySelectorAll('.instrument.screen,.camera,.instCommands,figure,.pager,.narrow,.mathJump,.connections,.back').forEach(e=>e.remove())
 node.querySelectorAll('.katex').forEach(e=>e.replaceWith(' '+e.querySelector('annotation').textContent+' '))
 const ref=page.classList.contains('addition')&&!p.classList.contains('deep')?'':p.querySelector('.meta span').textContent
 const numbers=[...ref.matchAll(/(\d+)\.(\d+)–\1\.(\d+)/g)].flatMap(([,ch,a,b])=>
   Array.from({length:Number(b)-Number(a)+1},(_,n)=>ch+'.'+(n+Number(a))))
 return {id:p.id||page.id, equations:[...(ref.match(/\d+\.\d+/g)||[]),...numbers],title:links[j+1].querySelector('b').textContent+'　'+p.querySelector('h2').textContent,
  text:node.textContent.replace(/\s+/g,' ').trim()+' '+(p.id?(glossary[p.id]||''):(terms[j+1]||''))+' '+numbers.join(' ')}
}))
function results(){
 const q=query.value.trim().toLowerCase().replace(/^式\s*(?=\d)/,'')
 const hits=$('#hits')
 hits.replaceChildren()
 const titleHit=ch=>Number(ch.title.toLowerCase().includes(q))
 const ordered=q?[...records].sort((a,b)=>titleHit(b)-titleHit(a)):records
 for(const ch of ordered){
  const isNumber=/^\d+\.\d+$/.test(q)
  if(isNumber&&!ch.equations.includes(q))continue
  const i=ch.text.toLowerCase().indexOf(q)
  if(i<0)continue
  const a=document.createElement('a')
  a.href='#'+ch.id
  a.textContent=ch.title
  if(q&&!isNumber){
   const excerpt=document.createElement('small'),mark=document.createElement('mark')
   mark.textContent=ch.text.slice(i,i+q.length)
   excerpt.append(ch.text.slice(Math.max(0,i-18),i),mark,ch.text.slice(i+q.length,i+q.length+36))
   a.append(excerpt)
  }
  a.onclick=()=>{searchBox.close();if(location.hash===a.hash)show()}
  hits.append(a)
 }
 if(!hits.childElementCount)hits.textContent='没有匹配的章节。试试「回转半径」或「Flory」。'
 hits.scrollTop=0
}
query.oninput=results
query.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#hits a')?.click()}
$('#close').onclick=()=>searchBox.close()
$('#find').onclick=()=>{results();searchBox.showModal();query.focus();query.select()}
document.addEventListener('keydown',e=>{
 if(searchBox.open||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
 if(e.key==='Escape')setMenu(false)
 if(e.target.tagName==='INPUT')return
 if(e.key==='/'){e.preventDefault();$('#find').click()}
 const dir=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0
 if(dir&&pages[current+dir])location.hash=pages[current+dir].id
})
window.onbeforeprint=()=>all('details').forEach(d=>{d.dataset.was=d.open;d.open=true})
window.onafterprint=()=>all('details').forEach(d=>d.open=d.dataset.was==='true')

