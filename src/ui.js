
const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q))
for(let f of all('figure')){
 let i=+f.dataset.i,alt=0,slider=f.querySelector('input'),button=f.querySelector('button')
 function update(){
  f.querySelector('b').textContent=slider.value
  f.querySelector('.diagram').innerHTML=draw(i,+slider.value,alt)
 }
 slider.oninput=update
 if(button)button.onclick=()=>{alt++;update()}
}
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
 current=Math.max(0,pages.findIndex(p=>p.id===id))
 document.body.classList.add('reading')
 pages.forEach((p,i)=>{
  p.classList.toggle('current',i===current)
  links[i].classList.toggle('active',i===current)
  if(i===current)links[i].setAttribute('aria-current','page')
  else links[i].removeAttribute('aria-current')
 })
 if(current)store('last',current)
 const last=Number(store('last'))
 if(pages[last]&&last){
  $('#read').textContent='继续读第 '+last+' 讲　→'
  $('#read').href='#ch'+last
 }
 document.title=pages[current].querySelector('h1,h2').textContent+' · 高分子构象物理'
 setMenu(false)
 const active=links[current]
 if(active.offsetTop<menu.scrollTop||active.offsetTop+active.offsetHeight>menu.scrollTop+menu.clientHeight)
   menu.scrollTop=active.offsetTop-menu.clientHeight/2
 window.scrollTo(0,0)
 progress()
}
history.scrollRestoration='manual'
show()
window.addEventListener('hashchange',show)
window.addEventListener('scroll',progress,{passive:true})
window.addEventListener('resize',progress)
const terms=['','random walk FJC freely jointed chain','radius of gyration','Gaussian distribution','Kuhn length wormlike chain persistence length WLC','Debye scattering structure factor','Langevin entropic elasticity','confinement','Flory excluded volume','theta coil globule collapse','Pincus blob','semidilute overlap concentration','melt correlation hole','ring topology','Flory Huggins critical spinodal','nucleation','molecular individualism']
const records=pages.slice(1).map((p,j)=>{
 const node=p.querySelector('.inner').cloneNode(true)
 node.querySelectorAll('figure,.pager,.narrow').forEach(e=>e.remove())
 node.querySelectorAll('.katex').forEach(e=>e.replaceWith(' '+e.querySelector('annotation').textContent+' '))
 return {id:p.id,title:links[j+1].textContent.slice(0,2)+'　'+p.querySelector('h2').textContent,
  text:node.textContent.replace(/\s+/g,' ').trim()+' '+terms[j+1]}
})
function results(){
 const q=query.value.trim().toLowerCase()
 const hits=$('#hits')
 hits.replaceChildren()
 for(const ch of records){
  const i=ch.text.toLowerCase().indexOf(q)
  if(i<0)continue
  const a=document.createElement('a')
  a.href='#'+ch.id
  a.textContent=ch.title
  if(q){
   const excerpt=document.createElement('small'),mark=document.createElement('mark')
   mark.textContent=ch.text.slice(i,i+q.length)
   excerpt.append(ch.text.slice(Math.max(0,i-18),i),mark,ch.text.slice(i+q.length,i+q.length+36))
   a.append(excerpt)
  }
  a.onclick=()=>searchBox.close()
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

